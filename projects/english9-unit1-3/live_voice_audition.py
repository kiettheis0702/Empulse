"""Three original voices -> local WAV auditions; prepare/status never use the API.

run needs exact-plan and per-run cost approval. No microphone, backend, retry,
alternate voice, or automatic regeneration. Local timers are not an API bill cap.
"""
from __future__ import annotations

import argparse
import array
import base64
import hashlib
import json
import math
import re
import sys
import time
import unicodedata
import wave
from pathlib import Path

from openai_voice import plan_hash, utcnow, write_json

HERE = Path(__file__).resolve().parent
DESIGNS = HERE / 'voice/designs-20261103'
PLAN = DESIGNS / 'audition-plan.json'
URL = 'wss://api.openai.com/v1/live/sessions'
RATE = 24000
PRICE = .05  # USD / minute of active session, official price checked 2026-11-03
RESERVE_PER_SESSION = .05  # 60 seconds incl. closure margin


class AuditionError(Exception):
    pass


def normalize(text):
    return ' '.join(re.findall(r"[^\W_]+", unicodedata.normalize('NFC', text).lower()))


def prepare_plan():
    designs = json.loads((DESIGNS / 'plan.json').read_text(encoding='utf-8'))
    result = json.loads((DESIGNS / 'creation-result.json').read_text(encoding='utf-8'))
    if result['status'] != 'voices_created_no_audio':
        raise AuditionError('Creation records are not ready.')
    records = {r['slug']: r for r in result['records']}
    text = designs['common_script']
    read_request = (
        'Immediately read the following narration exactly and in full, once. '
        'Speak Vietnamese naturally and pronounce the embedded English clearly. '
        'Use a cheerful, conversational teaching voice and moderate pace. '
        'Do not add greetings, explanations or closing words. Do not translate, '
        'paraphrase, skip or repeat any words. After the last sentence, stay silent. '
        'Narration:\n' + text
    )
    samples = []
    for design in designs['designs']:
        voice_id = records[design['slug']]['voice_id']
        samples.append({
            'slug': design['slug'], 'label': design['label'], 'voice_id': voice_id,
            'text': text,
            'cue_file': str(HERE / 'voice/start-cue.wav'),
            'cue_sha256': hashlib.sha256((HERE / 'voice/start-cue.wav').read_bytes()).hexdigest(),
            'start': {'type': 'session.start', 'event_id': 'start_1', 'session': {
                'model': 'gpt-live-1', 'store': False, 'delegation': {'type': 'client'},
                'input': [{'type': 'message', 'role': 'developer', 'content': [
                    {'type': 'input_text', 'text': read_request}]}],
                'instructions': 'You are a Vietnamese narration reader. When asked to start, '
                                'Read the provided script once, faithfully, then remain silent. '
                                'Do not greet, converse, delegate or call tools. '
                                + design['prompt'],
                'audio': {'format': {'type': 'audio/pcm', 'rate': RATE},
                          'output': {'voice': {'id': voice_id}}},
            }},
            'read': {'type': 'session.instructions.append', 'event_id': 'narration_1',
                     'delegation_id': None, 'content': read_request},
        })
    plan = {
        'schema': 'english9-live-audition-v1', 'model': 'gpt-live-1', 'endpoint': URL,
        'text': text, 'samples': samples, 'sessions': 3, 'concurrency': 1,
        'max_seconds_before_close': 45, 'close_grace_seconds': 10,
        'automatic_retries': 0, 'backend_requests': 0, 'microphone': False,
        'rate_usd_per_minute': PRICE, 'conservative_estimate_usd': .15,
        'proposed_approval_usd': .20, 'speech_approved': False,
        'cost_control': 'Local 45s timer + 10s close wait; 2s transport close timeout. '
                        'No provider hard USD cap; stop batch on unconfirmed closure or failure.',
        'sources': [
            'https://developers.openai.com/api/docs/models/gpt-live-1',
            'https://developers.openai.com/api/docs/guides/custom-voices',
            'https://developers.openai.com/api/docs/guides/voice-websockets?api=live',
            'https://developers.openai.com/api/docs/guides/live-conversations',
            'https://developers.openai.com/api/docs/guides/voice-latency-cost',
        ],
    }
    plan['sha256'] = plan_hash(plan)
    return plan


def run_session(sample, folder, *, key, connector, max_seconds=45, close_seconds=10):
    folder.mkdir(parents=True, exist_ok=True)
    receipt = {'voice_id': sample['voice_id'], 'started_at': utcnow(),
               'status': 'sent_or_uncertain', 'session_id': None, 'request_id': None,
               'usage_seconds': None, 'final_usage_confirmed': False,
               'stop_reason': None, 'transcript_matches': False}
    path = folder / 'receipt.json'
    def save():
        write_json(path, receipt)
    save()  # durable record before any possible billable connection
    started_at = time.monotonic()
    closing_at = None
    pcm = bytearray()
    transcript = ''
    fragments = []
    cue = b''
    cue_position = 0
    if sample.get('cue_file'):
        cue_path = Path(sample['cue_file'])
        if hashlib.sha256(cue_path.read_bytes()).hexdigest() != sample['cue_sha256']:
            raise AuditionError('Input cue changed')
        with wave.open(str(cue_path)) as wav:
            if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) != (RATE, 1, 2):
                raise AuditionError('Unexpected cue audio format')
            cue = wav.readframes(wav.getnframes())
    receipt['event_counts'] = {}
    last_loud = -1
    first_loud = None
    next_silence = 0.
    silence = base64.b64encode(bytes(RATE // 10 * 2)).decode()
    try:
        with connector(URL, additional_headers={'Authorization': 'Bearer ' + key},
                       open_timeout=10, close_timeout=2, max_size=4 * 1024 * 1024) as ws:
            response = getattr(ws, 'response', None)
            if response is not None:
                receipt['request_id'] = response.headers.get('x-request-id')
                save()
            def send(event):
                ws.send(json.dumps(event, ensure_ascii=False))
            send(sample['start'])
            while True:
                now = time.monotonic()
                if closing_at is None:
                    reason = receipt['stop_reason']
                    if now - started_at >= max_seconds:
                        reason = reason or 'local_deadline'
                    if first_loud is None and now - started_at >= 18:
                        reason = reason or 'no_speech_deadline'
                    tail_seconds = (len(pcm) // 2 - 1 - last_loud) / RATE
                    ending = normalize(sample['text']).split()[-6:]
                    if (last_loud >= 0 and ' '.join(ending) in normalize(transcript)
                            and tail_seconds >= 1.2):
                        reason = reason or 'script_finished'
                    if reason:
                        receipt['stop_reason'] = reason
                        closing_at = now
                        save()
                        if not receipt['session_id']:
                            break
                        send({'type': 'session.close', 'event_id': 'close_1'})
                    elif receipt['session_id'] and now >= next_silence:
                        chunk = cue[cue_position:cue_position + RATE // 10 * 2]
                        cue_position += len(chunk)
                        send({'type': 'session.input_audio.append', 'audio': base64.b64encode(chunk).decode() if chunk else silence})
                        next_silence = now + .1  # paced PCM silence, never a microphone
                elif now - closing_at >= close_seconds:
                    receipt['close_timeout'] = True
                    break
                try:
                    event = json.loads(ws.recv(timeout=.05))
                except TimeoutError:
                    continue
                kind = event.get('type', '')
                receipt['event_counts'][kind] = receipt['event_counts'].get(kind, 0) + 1
                if kind == 'session.started':
                    if receipt['session_id']:
                        raise AuditionError('Unexpected second session.started')
                    session = event['session']
                    receipt['session_id'] = session['id']
                    save()  # save ID immediately on acceptance
                    delegation = session.get('delegation')
                    if session.get('model') != 'gpt-live-1' or (
                            delegation and delegation.get('type') != 'client'):
                        receipt['stop_reason'] = 'unexpected_resolved_configuration'
                    else:
                        send(sample['read'])
                elif kind == 'session.output_audio.delta':
                    chunk = base64.b64decode(event['delta'], validate=True)
                    if len(chunk) % 2:
                        raise AuditionError('Unaligned PCM output')
                    offset = len(pcm) // 2
                    values = array.array('h', chunk)
                    if sys.byteorder != 'little':
                        values.byteswap()
                    loud = [i for i, value in enumerate(values) if abs(value) > 100]
                    if loud:
                        if first_loud is None:
                            first_loud = offset + loud[0]
                        last_loud = offset + loud[-1]
                    pcm.extend(chunk)
                    if len(pcm) > RATE * 2 * (max_seconds + close_seconds + 10):
                        receipt['stop_reason'] = 'audio_limit'
                elif kind == 'session.output_transcript.delta':
                    transcript += event['delta']
                    fragments.append({k: event[k] for k in ('delta', 'start_ms', 'end_ms') if k in event})
                elif kind in ('session.usage.updated', 'session.closed'):
                    seconds = event.get('usage', {}).get('seconds')
                    valid_usage = (type(seconds) in (int, float)
                                   and math.isfinite(seconds) and seconds >= 0)
                    if valid_usage:
                        receipt['usage_seconds'] = seconds  # cumulative; never sum updates
                    if kind == 'session.closed':
                        receipt['final_usage_confirmed'] = valid_usage
                        receipt['server_close_reason'] = event.get('reason')
                        receipt['closed_event_received'] = True
                        save()
                        break
                    save()
                elif kind == 'error':
                    error = event.get('error', {})
                    receipt['error_type'] = error.get('type', 'api_error')
                    for field in ('code', 'param', 'message'):
                        if field in error:
                            value = str(error[field]).replace(key, '[redacted]')
                            receipt['error_' + field] = re.sub(r'sk-[A-Za-z0-9_-]+', '[redacted]', value)[:1200]
                    receipt['stop_reason'] = 'api_error'
                    save()
                elif 'delegation.request' in kind or kind == 'response.event':
                    receipt['stop_reason'] = 'unexpected_backend_request'
                    save()
    except Exception as exc:
        # Raw exceptions may include headers. Preserve only the safe class name.
        receipt['error_class'] = type(exc).__name__
        receipt['stop_reason'] = receipt['stop_reason'] or 'transport_or_protocol_error'
    finally:
        (folder / 'transcript.txt').write_text(transcript, encoding='utf-8')
        write_json(folder / 'transcript-fragments.json', fragments)
        receipt['transcript_matches'] = normalize(transcript) == normalize(sample['text'])
        receipt['raw_audio_seconds'] = len(pcm) / (RATE * 2)
        if first_loud is not None:
            for name, data in (
                    ('audio.raw.wav', pcm),
                    ('audio.wav', pcm[max(0, first_loud - int(.15 * RATE)) * 2:
                                      min(len(pcm) // 2, last_loud + 1 + int(.3 * RATE)) * 2])):
                with wave.open(str(folder / name), 'wb') as wav:
                    wav.setnchannels(1); wav.setsampwidth(2); wav.setframerate(RATE)
                    wav.writeframes(data)
        receipt['status'] = ('completed_for_listening' if
                             receipt['stop_reason'] == 'script_finished'
                             and receipt['final_usage_confirmed']
                             and receipt.get('server_close_reason') == 'close_requested'
                             and first_loud is not None and not receipt.get('error_class')
                             else 'stopped_no_retry')
        seconds = receipt['usage_seconds']
        receipt['observed_cost_usd'] = None if seconds is None else round(seconds / 60 * PRICE, 6)
        receipt['finished_at'] = utcnow()
        save()
    return receipt


def run_plan(plan, root, *, approved_sha, max_cost_usd, key, connector=None):
    if plan_hash(plan) != plan.get('sha256') or approved_sha != plan['sha256']:
        raise AuditionError('Exact current plan approval is required.')
    if plan != prepare_plan():
        raise AuditionError('Plan differs from prepared voices and fixed configuration.')
    if not math.isfinite(max_cost_usd) or max_cost_usd < plan['conservative_estimate_usd']:
        raise AuditionError('Explicit finite budget of at least USD 0.15 is required.')
    if not key:
        raise AuditionError('OPENAI_API_KEY is missing.')
    run_dir = Path(root) / plan['sha256']
    try:
        run_dir.mkdir(parents=True, exist_ok=False)
    except FileExistsError:
        raise AuditionError('This plan already has a run record; no automatic retry.') from None
    report = {'status': 'running', 'plan_sha256': plan['sha256'], 'started_at': utcnow(),
              'approved_budget_usd': max_cost_usd, 'records': [], 'automatic_retries': 0}
    write_json(run_dir / 'result.json', report)
    if connector is None:
        from websockets.sync.client import connect
        connector = connect
    for sample in plan['samples']:
        observed = sum(r.get('observed_cost_usd') or 0 for r in report['records'])
        if observed + RESERVE_PER_SESSION > max_cost_usd:
            report['status'] = 'stopped_budget_guard'
            break
        receipt = run_session(sample, run_dir / sample['slug'], key=key, connector=connector,
                              max_seconds=plan['max_seconds_before_close'],
                              close_seconds=plan['close_grace_seconds'])
        report['records'].append(receipt)
        write_json(run_dir / 'result.json', report)
        if receipt['status'] != 'completed_for_listening':
            report['status'] = 'stopped_no_retry'
            break
    else:
        report['status'] = 'three_auditions_ready_for_user_listening'
    report['finished_at'] = utcnow()
    write_json(run_dir / 'result.json', report)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('prepare', 'status', 'run'))
    parser.add_argument('--approved-sha', default='')
    parser.add_argument('--max-cost-usd', type=float, default=0)
    args = parser.parse_args()
    plan = prepare_plan()
    if args.command == 'prepare':
        write_json(PLAN, plan)
        for sample in plan['samples']:
            write_json(DESIGNS / (sample['slug'] + '.session.json'),
                       {'start': sample['start'], 'after_session_started': sample['read']})
    if args.command in ('prepare', 'status'):
        print(json.dumps({'status': 'prepared_not_run', 'sha256': plan['sha256'],
                          'sessions': 3, 'conservative_usd': .15, 'speech_approved': False}))
        return
    sys.path.insert(0, str(HERE.parents[1]))
    from vidgen.env import get
    result = run_plan(plan, HERE.parents[1] / 'work/english9-live-voice',
                      approved_sha=args.approved_sha, max_cost_usd=args.max_cost_usd,
                      key=get('OPENAI_API_KEY'))
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except AuditionError as exc:
        raise SystemExit(str(exc)) from None
