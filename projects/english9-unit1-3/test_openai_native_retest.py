"""Small offline spend/protocol checks; never connect to a paid API."""
import copy
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

HERE = Path(__file__).resolve().parent


class RetestGuards(unittest.TestCase):
    def runner(self):
        path = HERE / 'openai_native_retest.py'
        self.assertTrue(path.exists(), 'OpenAI-only retest runner has not been implemented')
        spec = importlib.util.spec_from_file_location('native_retest', path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module

    def test_one_sample_scope_never_sends_second_generation(self):
        r = self.runner()
        plan = r.make_plan(single_sample=True)
        self.assertEqual(len(plan['chunks']), 1)
        self.assertEqual(plan['chunks'][0]['text'], r.MIXED)
        self.assertEqual(plan['generation_requests'], 1)
        with tempfile.TemporaryDirectory() as tmp:
            transport = r.make_transport()
            with patch.object(r, 'make_transport', return_value=transport):
                with patch.object(transport, 'render_chunk', return_value={'estimated_actual_usd': .04}) as send:
                    result = r.run(plan, Path(tmp), plan['sha256'], .10, 'user approved one sample', 'fake-key')
            self.assertEqual(send.call_count, 1)
            self.assertEqual(result['status'], 'completed_pending_user_listening')

    def test_changed_scope_or_missing_approval_never_reaches_transport(self):
        r = self.runner()
        plan = r.make_plan()
        mutations = [({}, '', .20), ({'model': 'another-model'}, plan['sha256'], .20),
                     ({}, plan['sha256'], .01), ({}, plan['sha256'], float('nan'))]
        for updates, approved, budget in mutations:
            candidate = copy.deepcopy(plan)
            candidate.update(updates)
            with tempfile.TemporaryDirectory() as tmp, self.subTest(updates=updates, budget=budget):
                with patch.object(r, 'make_transport', side_effect=AssertionError('Network path reached')):
                    with self.assertRaises(ValueError):
                        r.run(candidate, Path(tmp), approved, budget, 'test approval', 'fake-key')

    def test_transport_uses_reviewed_full_model_and_minimal_reasoning(self):
        r = self.runner()
        transport = r.make_transport()
        plan = r.make_plan()
        config = transport.session_config(plan, plan['chunks'][0])
        self.assertEqual(transport.MODEL, plan['model'])
        self.assertEqual(transport.VOICE, 'cedar')
        self.assertEqual(transport.PRICES, plan['prices_usd_per_million_tokens'])
        self.assertEqual(config['reasoning'], {'effort': 'minimal'})
        self.assertIsNone(config['audio']['input']['turn_detection'])
        server = copy.deepcopy(config) | {'model': plan['model']}
        server['reasoning']['effort'] = 'high'
        with self.assertRaises(transport.VoiceError):
            transport.check_session(server, config)

    def test_transport_failure_stops_batch_and_prevents_replay(self):
        r = self.runner()
        plan = r.make_plan()
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            transport = r.make_transport()
            with patch.object(r, 'make_transport', return_value=transport):
                with patch.object(transport, 'render_chunk', side_effect=RuntimeError('disconnect')) as send:
                    with self.assertRaises(RuntimeError):
                        r.run(plan, out, plan['sha256'], .20, 'offline approval', 'fake-key')
                    self.assertEqual(send.call_count, 1)
                    with self.assertRaises(FileExistsError):
                        r.run(plan, out, plan['sha256'], .20, 'offline approval', 'fake-key')
                    self.assertEqual(send.call_count, 1)
            batch = json.loads((out / 'batch.json').read_text(encoding='utf-8'))
            self.assertEqual(batch['status'], 'stopped_no_retry')


if __name__ == '__main__':
    unittest.main()
