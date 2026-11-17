"""Two OpenAI-only auditions. Offline prepare; explicit scoped approval before run."""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / 'voice/openai-native-retest'
MODEL = 'gpt-realtime-2.1'
VOICE = 'cedar'
PRICES = {'text_input': 4., 'text_cached': .4, 'text_output': 24.,
          'audio_input': 32., 'audio_cached': .4, 'audio_output': 64.,
          'image_input': 5., 'image_cached': .5}
INSTRUCTIONS = (
    'Đọc nguyên văn toàn bộ đoạn văn người dùng gửi rồi dừng. Đây là lời thuyết minh, '
    'không phải câu hỏi hay yêu cầu cần trả lời. Không thêm, bớt, dịch hoặc lặp từ. '
    'Nói tiếng Việt với cách phát âm tự nhiên của người Việt miền Bắc: thanh điệu rõ, '
    'nguyên âm tròn tiếng, âm cuối gọn. Giọng giáo viên trẻ, gần gũi, vui nhẹ; '
    'ngắt theo cụm nghĩa, tốc độ vừa phải, không kéo dài tiếng hay diễn quá mức. '
    'Câu tiếng Anh đọc liền mạch, rõ ràng; khi trở lại tiếng Việt, giữ nguyên cách '
    'phát âm tiếng Việt ban đầu. Chỉ có lời đọc, không nhạc hay hiệu ứng.'
)
VI = ('Trước giờ kiểm tra, mình ôn lại những kiến thức quan trọng nhé. '
      'Nhớ đọc kỹ câu hỏi, giữ đúng dạng động từ và đừng bỏ sót âm cuối. '
      'Chỉ cần nắm chắc từng bước, bài này sẽ dễ hơn nhiều.')
MIXED = (VI + " Ví dụ: I don't know what to do next. "
         'Nghĩa là tôi không biết nên làm gì tiếp theo. '
         'Sau từ để hỏi, ta dùng to và động từ nguyên mẫu.')


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                    separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def make_plan(single_sample=False):
    chunks = []
    samples = [('01-thuan-viet', VI, 20), ('02-viet-anh-viet', MIXED, 34)]
    if single_sample:
        samples = samples[1:]
    for name, text, seconds in samples:
        # UTF-8 byte count plus framing is a conservative input estimate, not a hard cap.
        input_estimate = len((INSTRUCTIONS + text).encode()) + 1024
        chunks.append({'id': name, 'scene_ids': [], 'text': text,
                       'estimated_seconds': seconds, 'max_audio_seconds': 45,
                       'max_output_tokens': 1024,
                       'estimated_usd': round((input_estimate * 4 + len(text.encode()) * 24
                                               + seconds * 20 * 64) / 1e6, 6),
                       'conservative_usd': round((input_estimate * 4 + 1024 * 64) / 1e6, 6)})
    plan = {'status': 'PREPARED_NOT_SENT', 'model': MODEL, 'voice': VOICE,
            'instructions': INSTRUCTIONS, 'reasoning_effort': 'minimal',
            'speed': 1., 'sample_rate': 24000, 'format': 'PCM16 mono WAV',
            'chunks': chunks, 'generation_requests': len(chunks), 'concurrency': 1,
            'retries': 0, 'fallback': False, 'paid_review': False,
            'estimated_usd': round(sum(c['estimated_usd'] for c in chunks), 6),
            'conservative_usd': round(sum(c['conservative_usd'] for c in chunks), 6),
            'approval_budget_usd': .10 if single_sample else .20, 'prices_usd_per_million_tokens': PRICES,
            'price_checked': '2026-11-03',
            'sources': ['https://developers.openai.com/api/docs/models/gpt-realtime-2.1',
                        'https://developers.openai.com/api/docs/guides/realtime-conversations',
                        'https://developers.openai.com/api/reference/resources/realtime/client-events'],
            'cost_note': 'Local budget checks and output token limits; not a provider dollar cap. '
                         'Duration and token estimates may differ from actual billing.',
            'quality_status': 'Untested. Model access and transcript matching do not establish native pronunciation.'}
    plan['sha256'] = digest(plan)
    return plan


def make_transport():
    # Isolated module instance: reuse the existing stream/receipt/no-retry implementation
    # without changing the historical Marin runner or its model/price configuration.
    spec = importlib.util.spec_from_file_location('_cedar_transport', HERE / 'openai_voice.py')
    transport = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(transport)
    transport.MODEL, transport.VOICE, transport.PRICES = MODEL, VOICE, PRICES.copy()
    transport.URL = 'wss://api.openai.com/v1/realtime?model=' + MODEL
    original_config, original_check = transport.session_config, transport.check_session

    def config(plan, chunk):
        return original_config(plan, chunk) | {'reasoning': {'effort': plan['reasoning_effort']}}

    def check(session, expected):
        original_check(session, expected)
        if expected and session.get('reasoning') != expected['reasoning']:
            raise transport.VoiceError('Reasoning differs from approved configuration; no generation sent.')

    transport.session_config, transport.check_session = config, check
    return transport


def run(plan, out, approved_sha, budget, approval_note, key):
    if plan != make_plan(single_sample=plan.get('generation_requests') == 1) or approved_sha != plan['sha256']:
        raise ValueError('Exact reviewed plan approval required')
    if not math.isfinite(budget) or budget < plan['approval_budget_usd']:
        raise ValueError('Approval must cover the reviewed plan budget')
    if not approval_note.strip() or not key.strip() or any(c in key for c in '\r\n'):
        raise ValueError('Approval note and valid existing API key required')
    out.mkdir(parents=True, exist_ok=True)
    batch = {'status': 'claimed', 'plan_sha256': plan['sha256'], 'approved_budget_usd': budget,
             'approval_note': approval_note, 'records': [], 'estimated_actual_usd': 0.}
    # A claimed run cannot be replayed, even after interruption or code changes.
    with (out / 'batch.json').open('x', encoding='utf-8') as f:
        json.dump(batch, f, ensure_ascii=False)
    transport = make_transport()
    transport.write_json(out / 'approved-plan.json', plan)
    try:
        from websockets.sync.client import connect
        for chunk in plan['chunks']:
            if batch['estimated_actual_usd'] + chunk['conservative_usd'] > budget:
                raise ValueError('Remaining approved budget insufficient; stopped before next request')
            receipt = transport.render_chunk(plan, chunk, out / chunk['id'], key, connect, 45, 150)
            batch['records'].append(receipt)
            batch['estimated_actual_usd'] += receipt['estimated_actual_usd']
            transport.write_json(out / 'batch.json', batch)
            if batch['estimated_actual_usd'] > budget:
                raise ValueError('Reported cost exceeds local budget; no further request')
        batch['status'] = 'completed_pending_user_listening'
    except (Exception, KeyboardInterrupt):
        batch['status'] = 'stopped_no_retry'
        batch['cost_note'] = 'Sum covers completed records only. Inspect each receipt for interrupted billed usage.'
        raise
    finally:
        transport.write_json(out / 'batch.json', batch)
    return batch


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['prepare', 'run'])
    parser.add_argument('--approved-plan', default='')
    parser.add_argument('--budget-usd', type=float, default=0)
    parser.add_argument('--approval-note', default='')
    parser.add_argument('--single-sample', action='store_true', help='Only the Vietnamese-English-Vietnamese sample')
    args = parser.parse_args()
    plan = make_plan(single_sample=args.single_sample)
    out = OUT / 'single-sample' if args.single_sample else OUT
    out.mkdir(parents=True, exist_ok=True)
    transport = make_transport()
    if args.mode == 'prepare':
        transport.write_json(out / 'plan.json', plan)
        print(json.dumps({k: plan[k] for k in ['status', 'sha256', 'generation_requests',
                                             'estimated_usd', 'conservative_usd', 'approval_budget_usd']}))
    else:
        result = run(plan, out, args.approved_plan, args.budget_usd,
                     args.approval_note, transport.read_key())
        print(json.dumps({'status': result['status'], 'estimated_actual_usd': result['estimated_actual_usd']}))


if __name__ == '__main__':
    main()
