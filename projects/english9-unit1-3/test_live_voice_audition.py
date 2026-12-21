"""Offline tests; real loopback WebSockets, synthetic PCM, no OpenAI traffic."""
import base64
import copy
import json
import math
import struct
import tempfile
import threading
import time
import unittest
import wave
from pathlib import Path

import live_voice_audition as live
from websockets.sync.client import connect
from websockets.sync.server import serve


class AuditionTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.plan = live.prepare_plan()

    def tearDown(self):
        self.tmp.cleanup()

    def test_approval_tamper_budget_and_key_guards_precede_network(self):
        def forbidden(*a, **k):
            self.fail('Network must not run')
        common = dict(approved_sha=self.plan['sha256'], max_cost_usd=.20,
                      key='test-secret', connector=forbidden)
        for change in ({'approved_sha': ''}, {'max_cost_usd': .01},
                       {'max_cost_usd': float('nan')}, {'key': ''}):
            with self.subTest(change=change), self.assertRaises(live.AuditionError):
                live.run_plan(self.plan, self.root, **(common | change))
        damaged = copy.deepcopy(self.plan)
        damaged['samples'][0]['start']['session']['model'] = 'another-model'
        with self.assertRaises(live.AuditionError):
            live.run_plan(damaged, self.root, **common)
        self.assertEqual(list(self.root.iterdir()), [])

    def test_failed_connection_does_not_retry_and_blocks_duplicate_run(self):
        calls = []
        def fail(*a, **k):
            calls.append(1)
            raise OSError('test-secret must not be logged')
        options = dict(approved_sha=self.plan['sha256'], max_cost_usd=.20,
                       key='test-secret', connector=fail)
        report = live.run_plan(self.plan, self.root, **options)
        self.assertEqual(len(calls), 1)
        self.assertEqual(report['status'], 'stopped_no_retry')
        self.assertNotIn('test-secret', json.dumps(report))
        with self.assertRaises(live.AuditionError):
            live.run_plan(self.plan, self.root, **options)
        self.assertEqual(len(calls), 1)

    def socket_session(self, mode):
        observations = []
        sample = self.plan['samples'][0]
        pcm = b''.join(struct.pack('<h', int(3000 * math.sin(i / 12))) for i in range(2400))
        folder = self.root / mode
        folder.mkdir()
        def handler(ws):
            try:
                first = json.loads(ws.recv())
                observations.append(first)
                ws.send(json.dumps({'type': 'session.started', 'session': {
                    'id': 'sess_local', 'model': 'gpt-live-1', 'delegation': None}}))
                observations.append(json.loads(ws.recv()))
                if mode == 'lost':
                    return
                ws.send(json.dumps({'type': 'session.usage.updated', 'usage': {'seconds': 2}}))
                ws.send(json.dumps({'type': 'session.usage.updated', 'usage': {'seconds': 3}}))
                if mode == 'delegation':
                    ws.send(json.dumps({'type': 'session.delegation.requested'}))
                elif mode != 'silent':
                    ws.send(json.dumps({'type': 'session.output_transcript.delta',
                                        'delta': self.plan['text'], 'start_ms': 0, 'end_ms': 100}))
                    ws.send(json.dumps({'type': 'session.output_audio.delta',
                                        'delta': base64.b64encode(pcm).decode()}))
                    ws.send(json.dumps({'type': 'session.output_audio.delta',
                                        'delta': base64.b64encode(bytes(24000 * 2 * 2)).decode()}))
                while True:
                    event = json.loads(ws.recv())
                    observations.append(event)
                    if event['type'] == 'session.close':
                        # IDs/usage must already be durable before closing.
                        stored = json.loads((folder / 'receipt.json').read_text())
                        self.assertEqual(stored['session_id'], 'sess_local')
                        self.assertEqual(stored['usage_seconds'], 3)
                        ws.send(json.dumps({'type': 'session.closed', 'usage': {'seconds': 'invalid' if mode == 'bad_usage' else 4},
                                            'reason': 'close_requested', 'session': {'id': 'sess_local'}}))
                        return
            except Exception as exc:
                observations.append({'server_error': type(exc).__name__})
        with serve(handler, '127.0.0.1', 0) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            url = 'ws://127.0.0.1:' + str(server.socket.getsockname()[1])
            def local_connect(_url, **kwargs):
                return connect(url, **kwargs)
            result = live.run_session(sample, folder, key='test-secret',
                                      connector=local_connect, max_seconds=1.5 if mode == 'silent' else 5, close_seconds=1)
            server.shutdown()
            thread.join(timeout=2)
        self.assertFalse(any('server_error' in x for x in observations), observations)
        return result, observations, folder

    def test_audio_usage_and_finalization_on_real_socket(self):
        report, events, folder = self.socket_session('ok')
        self.assertEqual(report['status'], 'completed_for_listening')
        self.assertEqual(report['usage_seconds'], 4)  # cumulative, not 2+3+4
        self.assertTrue(report['final_usage_confirmed'])
        self.assertTrue(report['transcript_matches'])
        self.assertEqual(events[0]['type'], 'session.start')
        self.assertEqual(events[1]['type'], 'session.instructions.append')
        self.assertEqual(sum(e['type'] == 'session.instructions.append' for e in events), 1)
        with wave.open(str(folder / 'audio.wav')) as wav:
            self.assertEqual(wav.getframerate(), 24000)
            self.assertEqual(wav.getnchannels(), 1)
            self.assertGreater(wav.getnframes(), 2400)

    def test_connection_loss_retains_session_without_claiming_final_usage(self):
        report, _, _ = self.socket_session('lost')
        self.assertEqual(report['session_id'], 'sess_local')
        self.assertFalse(report['final_usage_confirmed'])
        self.assertEqual(report['status'], 'stopped_no_retry')

    def test_invalid_final_usage_does_not_overwrite_last_valid_usage(self):
        report, _, _ = self.socket_session('bad_usage')
        self.assertFalse(report['final_usage_confirmed'])
        self.assertEqual(report['usage_seconds'], 3)
        self.assertEqual(report['status'], 'stopped_no_retry')

    def test_silent_session_is_closed_at_local_deadline(self):
        start = time.monotonic()
        report, events, _ = self.socket_session('silent')
        self.assertLess(time.monotonic() - start, 4)
        self.assertEqual(report['stop_reason'], 'local_deadline')
        self.assertTrue(report['final_usage_confirmed'])
        self.assertEqual(report['status'], 'stopped_no_retry')
        self.assertEqual(sum(e['type'] == 'session.close' for e in events), 1)

    def test_delegation_stops_without_backend_call(self):
        report, events, _ = self.socket_session('delegation')
        self.assertEqual(report['stop_reason'], 'unexpected_backend_request')
        self.assertEqual(report['status'], 'stopped_no_retry')
        self.assertFalse(any(e['type'].startswith('response.') for e in events))


if __name__ == '__main__':
    unittest.main()
