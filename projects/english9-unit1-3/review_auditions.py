"""Blind audio quality review of four edited auditions. No retries/generation."""
import base64,json,sys,urllib.request,wave
from pathlib import Path
from create_voice_designs import NoRedirect
from openai_voice import utcnow,write_json
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
SOURCE=ROOT/'output/final/English9-Voice-4-mau-2026-11-03';OUT=HERE/'voice/audition-review-20261103'
def main():
    global OUT
    expressive='--expressive' in sys.argv
    names=['04b-bac-nhip-nhanh-dien-cam'] if expressive else ['01-nu-bac-ro-rang','02-nu-nam-tuoi-sang','03-nam-bac-am-ap','04-bac-nhip-nhanh']
    files=[SOURCE/(name+'.wav') for name in names]
    assert all(f.is_file() for f in files)
    if expressive:OUT=HERE/'voice/expressive-review-20261103'
    tokens=1000 if expressive else 700
    OUT.mkdir(parents=True,exist_ok=True)
    expected=json.loads((HERE/'voice/designs-20261103/plan.json').read_text(encoding='utf-8'))['common_script']
    prompt=('Listen critically to ONE Vietnamese/English educational narration audition. Do not identify the speaker or guess a voice preset. '
      'Return ONLY JSON in Vietnamese: Vietnamese_naturalness_1_to_5, English_clarity_1_to_5, '
      'energy_fit_for_cheerful_educational_short_1_to_5, accent_and_tone_observations, pace, '
      'audible_errors_with_short_examples, cut_or_repeated_words, noise_artifacts, voice_description, '
      'usable_for_publishing (yes/needs_fix/no), main_weakness, confidence. Do not flatter. '
      'Distinguish intelligibility from natural pronunciation: understandable speech can still have unnatural tones or rhythm. '
      'The text below is the EXPECTED script, not evidence of what was spoken; judge the audio itself. '
      'Quote only actual audible errors, or say none confirmed. Expected script: '+expected)
    write_json(OUT/'plan.json',{'model':'gpt-audio-1.5','requests':len(files),'files':[f.name for f in files],
      'max_completion_tokens_each':tokens,'estimated_usd':.015*len(files),'reserved_usd':.025*len(files),'retries':0,
      'approval':'User approved voice analysis and generation within a comfortable budget; projected round below USD 1'})
    if sys.argv[-1]!='run':print(f'Prepared {len(files)} audio reviews');return
    report={'status':'running','started_at':utcnow(),'records':[]}
    with (OUT/'batch.json').open('x',encoding='utf-8') as f:json.dump(report,f)
    sys.path.insert(0,str(ROOT));from vidgen.env import get
    key=get('OPENAI_API_KEY');assert key
    for audio in files:
        record={'file':audio.name,'status':'sent_or_uncertain'};report['records'].append(record);write_json(OUT/'batch.json',report)
        body={'model':'gpt-audio-1.5','modalities':['text'],'store':False,'stream':False,'max_completion_tokens':tokens,
          'messages':[{'role':'user','content':[{'type':'text','text':prompt},{'type':'input_audio','input_audio':{'format':'wav','data':base64.b64encode(audio.read_bytes()).decode()}}]}]}
        request=urllib.request.Request('https://api.openai.com/v1/chat/completions',method='POST',headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'},data=json.dumps(body).encode())
        try:
            with urllib.request.build_opener(NoRedirect).open(request,timeout=90) as r:
                record['request_id']=r.headers.get('x-request-id');write_json(OUT/'batch.json',report);response=json.load(r)
            write_json(OUT/(audio.stem+'.response.json'),response)
            text=response['choices'][0]['message']['content'];record['usage']=response['usage']
            try:record['assessment']=json.loads(text[text.index('{'):text.rindex('}')+1]);record['status']='completed'
            except (ValueError,KeyError):record.update(status='unusable_no_retry',text=text)
        except Exception as e:record.update(status='stopped_no_retry',error_class=type(e).__name__);report['status']='stopped_no_retry';write_json(OUT/'batch.json',report);break
        write_json(OUT/'batch.json',report);print(json.dumps({'file':audio.name,'status':record['status']}),flush=True)
    else:report['status']='completed'
    report['finished_at']=utcnow();write_json(OUT/'batch.json',report)
if __name__=='__main__':main()
