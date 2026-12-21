"""Offline tests. The live protocol test uses loopback and synthetic audio only."""
import base64
import contextlib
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
from unittest.mock import patch

import openai_voice as voice

P = Path(__file__).resolve().parent


class VoiceHarness(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.plan = voice.build_plan(P / 'story.json', 'sample')

    def tearDown(self): self.temp.cleanup()

    def run_paid(self, **overrides):
        args = dict(approved_sha=self.plan['sha256'], max_cost_usd=1.0, key='test-secret',
                    connect_factory=lambda *a, **kw: self.fail('Network must not be used in this test'))
        args.update(overrides)
        return voice.run_plan(self.plan, self.root / 'runs', **args)


class VoiceTests(VoiceHarness):
    def test_prepare_keeps_exact_script_and_is_bounded(self):
        story = json.loads((P / 'story.json').read_text(encoding='utf-8'))
        self.assertEqual(self.plan['model'], 'gpt-realtime-2.1-mini')
        self.assertEqual(self.plan['voice'], 'marin')
        self.assertEqual(len(self.plan['chunks']), 1)
        self.assertEqual(self.plan['chunks'][0]['text'], ' '.join(s['narration'] for s in story['scenes'][:2]))
        self.assertEqual(self.plan['chunks'][0]['max_output_tokens'], 2048)
        self.assertEqual(self.plan['sha256'], voice.plan_hash(self.plan))
        self.assertEqual(self.plan['sha256'], voice.build_plan(P / 'story.json', 'sample')['sha256'])

    def test_full_plan_covers_every_scene_once_in_order(self):
        plan = voice.build_plan(P / 'story.json', 'full')
        story = json.loads((P / 'story.json').read_text(encoding='utf-8'))
        self.assertEqual([i for c in plan['chunks'] for i in c['scene_ids']], [s['id'] for s in story['scenes']])
        self.assertEqual(len(plan['chunks']), 6)
        self.assertTrue(all(c['max_output_tokens'] <= 4096 for c in plan['chunks']))

    def test_mutated_plan_is_rejected_before_connect(self):
        self.plan['chunks'][0]['text'] += ' extra'
        with self.assertRaises(voice.VoiceError): self.run_paid()
        self.assertFalse((self.root / 'runs').exists())

    def test_no_approval_no_key_and_low_budget_cannot_connect(self):
        for kwargs in [{'approved_sha': ''}, {'key': ''}, {'max_cost_usd': .00001}]:
            with self.subTest(kwargs=kwargs), self.assertRaises(voice.VoiceError):
                self.run_paid(**kwargs)

    def test_usage_cost_accounts_for_cached_text_and_audio(self):
        usage = {'input_tokens': 100, 'output_tokens': 210,
                 'input_token_details': {'text_tokens': 100, 'audio_tokens': 0, 'image_tokens': 0,
                    'cached_tokens_details': {'text_tokens': 40, 'audio_tokens': 0, 'image_tokens': 0}},
                 'output_token_details': {'text_tokens': 10, 'audio_tokens': 200}}
        self.assertAlmostEqual(voice.usage_cost(usage), (60*.6 + 40*.06 + 10*2.4 + 200*20)/1e6)
        self.assertIsNone(voice.usage_cost({}))

    def test_literal_transcript_check_ignores_punctuation_but_not_words(self):
        self.assertTrue(voice.transcript_matches("I don't know. Tiếng Việt!", "I don’t know, tiếng Việt."))
        self.assertFalse(voice.transcript_matches('Bạn nên học.', 'Bạn phải học.'))


class LoopbackTests(VoiceHarness):
    def protocol(self, mode='success'):
        from websockets.sync.client import connect
        from websockets.sync.server import serve
        from websockets.exceptions import ConnectionClosed
        accepted, messages, observations = [], [], []
        test = self

        def handler(ws):
            accepted.append(True)
            chunk = test.plan['chunks'][len(accepted)-1]
            ws.send(json.dumps({'type': 'session.created', 'session': {'id': 'sess_local', 'model': test.plan['model']}}))
            config = json.loads(ws.recv(timeout=2)); messages.append(config)
            if mode == 'before_response': return
            session = config['session'] | {'id': 'sess_local', 'model': test.plan['model']}
            if mode == 'wrong_voice': session = copy.deepcopy(session); session['audio']['output']['voice'] = 'cedar'
            ws.send(json.dumps({'type': 'session.updated', 'session': session}))
            if mode == 'wrong_voice': return
            request = json.loads(ws.recv(timeout=2)); messages.append(request)
            if mode == 'api_error':
                ws.send(json.dumps({'type': 'error', 'error': {'type': 'invalid_request_error', 'code': 'model_not_found', 'message': 'test-secret should not reach logs'}})); return
            ws.send(json.dumps({'type': 'response.created', 'response': {'id': 'resp_local'}}))
            if mode == 'timeout':
                try: messages.append(json.loads(ws.recv(timeout=2)))
                except Exception: pass
                return
            if mode == 'server_unknown_event':
                ws.send(json.dumps({'type':'response.output_item.added','response_id':'resp_local','item':{'type':'function_call'}})); return
            pcm = b''.join(struct.pack('<h', int(3000*math.sin(i*.1))) for i in range(24000))
            if mode == 'malformed': audio = 'not base64!'
            elif mode == 'silent': audio = base64.b64encode(b'\0'*48000).decode()
            else: audio = base64.b64encode(pcm).decode()
            ws.send(json.dumps({'type':'response.output_audio.delta','response_id':'resp_local','delta':audio}))
            if mode == 'disconnect': return
            if mode == 'malformed':
                # Client must cancel/close after the deliberately invalid base64.
                try: ws.recv(timeout=2)
                except ConnectionClosed: pass
                return
            spoken = chunk['text'] if mode != 'changed_text' else 'Wrong narration'
            ws.send(json.dumps({'type':'response.output_audio_transcript.done','response_id':'resp_local','transcript':spoken}))
            # Observe the durable ID before completing the simulated response.
            until=time.monotonic()+1
            while time.monotonic()<until:
                receipts=list((test.root / 'runs').rglob('receipt.json'))
                observations.extend(json.loads(p.read_text()) for p in receipts)
                if any(o.get('response_id')=='resp_local' for o in observations): break
                time.sleep(.01)
            usage={'input_tokens':100,'output_tokens':30,'input_token_details':{'text_tokens':100,'audio_tokens':0,'image_tokens':0},'output_token_details':{'text_tokens':10,'audio_tokens':20}}
            if mode == 'missing_usage': usage = None
            response={'id':'resp_local','status':'completed' if mode!='incomplete' else 'incomplete',
                      'output':[{'type':'message','content':[{'type':'output_audio','transcript':spoken}]}], 'usage':usage}
            ws.send(json.dumps({'type':'response.done','response':response}))

        with serve(handler, '127.0.0.1', 0, close_timeout=.2) as server:
            worker = threading.Thread(target=server.serve_forever, daemon=True); worker.start()
            uri = f'ws://127.0.0.1:{server.socket.getsockname()[1]}'
            @contextlib.contextmanager
            def local_connect(url, **kwargs):
                self.assertEqual(url, 'wss://api.openai.com/v1/realtime?model=gpt-realtime-2.1-mini')
                with connect(uri, **kwargs) as ws: yield ws
            try:
                result = self.run_paid(connect_factory=local_connect, idle_timeout=.25, total_timeout=3)
                failure = None
            except voice.VoiceError as exc:
                result, failure = None, exc
            finally:
                server.shutdown(); worker.join(timeout=2)
        return result, failure, accepted, messages, observations

    def test_loopback_success_wav_ids_usage_and_duplicate_guard(self):
        result, failure, accepted, messages, observations = self.protocol()
        self.assertIsNone(failure)
        self.assertEqual(len(accepted), 1)
        self.assertEqual([m['type'] for m in messages], ['session.update', 'response.create'])
        self.assertEqual(messages[1]['response']['conversation'], 'none')
        self.assertTrue(any(o.get('response_id') == 'resp_local' for o in observations))
        self.assertEqual(result['status'], 'completed')
        with wave.open(str(Path(result['output']) / '01-sample' / 'audio.wav')) as wav:
            self.assertEqual((wav.getnchannels(), wav.getsampwidth(), wav.getframerate(), wav.getnframes()), (1,2,24000,24000))
        with self.assertRaises(voice.VoiceError): self.run_paid()

    def test_disconnect_keeps_partial_and_never_retries(self):
        result, failure, accepted, messages, _ = self.protocol('disconnect')
        self.assertIsNotNone(failure)
        self.assertEqual(len(accepted),1)
        self.assertEqual(sum(m['type']=='response.create' for m in messages),1)
        receipts=list((self.root/'runs').rglob('receipt.json'))
        self.assertEqual(json.loads(receipts[0].read_text())['response_id'],'resp_local')
        self.assertTrue(list((self.root/'runs').rglob('audio.partial.wav')))
        with self.assertRaises(voice.VoiceError): self.run_paid()

    def test_full_plan_runs_serially_and_joins_six_wavs(self):
        self.plan = voice.build_plan(P / 'story.json', 'full')
        result, failure, accepted, messages, _ = self.protocol()
        self.assertIsNone(failure)
        self.assertEqual(len(accepted), 6)
        self.assertEqual(sum(m['type']=='response.create' for m in messages), 6)
        self.assertEqual(len(result['completed_chunks']), 6)
        with wave.open(str(Path(result['output']) / 'narration.wav')) as wav:
            self.assertEqual(wav.getnframes(), 6*24000)

    def test_full_plan_stops_after_first_incomplete_response(self):
        self.plan = voice.build_plan(P / 'story.json', 'full')
        _, failure, accepted, _, _ = self.protocol('incomplete')
        self.assertIsNotNone(failure)
        self.assertEqual(len(accepted), 1)

    def test_all_failure_modes_stop_without_final_wav_or_secret_leak(self):
        for mode in ['timeout','api_error','wrong_voice','incomplete','changed_text','malformed','silent','before_response','server_unknown_event','missing_usage']:
            with self.subTest(mode=mode), tempfile.TemporaryDirectory() as folder:
                original=self.root;self.root=Path(folder)
                try:
                    _, failure, accepted, messages, _ = self.protocol(mode)
                    self.assertIsNotNone(failure,mode)
                    self.assertEqual(len(accepted),1)
                    self.assertLessEqual(sum(m['type']=='response.create' for m in messages),1)
                    if mode == 'timeout':
                        self.assertTrue(any(m['type']=='response.cancel' for m in messages))
                    self.assertFalse(list((self.root/'runs').rglob('audio.wav')))
                    self.assertNotIn('test-secret',str(failure))
                    for p in (self.root/'runs').rglob('*.json'):
                        self.assertNotIn('test-secret',p.read_text(encoding='utf-8'))
                finally: self.root=original


if __name__ == '__main__': unittest.main(verbosity=2)
