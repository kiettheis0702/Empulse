"""One explicit performance revision; same saved fourth voice and same text."""
import copy,json,sys
from pathlib import Path
from live_voice_audition import prepare_plan,run_session
from openai_voice import plan_hash,write_json,utcnow
HERE=Path(__file__).resolve().parent;OUT=HERE/'voice/tiktok-style-20261103/expressive'
def prepare():
    base=HERE/'voice/tiktok-style-20261103';sample=copy.deepcopy(prepare_plan()['samples'][0])
    voice=json.loads((base/'voice.json').read_text(encoding='utf-8'))
    description=json.loads((base/'request.json').read_text(encoding='utf-8'))['prompt']
    performance=('Speak Vietnamese like an energetic, friendly local teacher talking to one student, '
      'with an audible light smile and playful confidence. Use a brisk, varied conversational rhythm, '
      'short purposeful pauses and natural pitch movement. Give lively emphasis to "năm phần", '
      '"Lưu lại", "Đầu tiên", "Nhìn nhé", "what" and "giữ nguyên mẫu". '
      'Make the English example clear and connected. Keep Vietnamese lexical tones and final consonants precise. '
      'Avoid a flat announcement cadence, slow dramatic delivery, shouting, singing and artificial giggling. '
      'Keep every word of the script exactly once.')
    instruction='Wait until the user finishes the spoken request to start. Then read the following narration exactly once, with no greeting or additions. '+performance+'\nNarration:\n'+sample['text']
    sample.update(slug='04b-bac-nhip-nhanh-dien-cam',label='Bắc · nhịp ôn nhanh, bản diễn cảm',voice_id=voice['id'])
    session=sample['start']['session'];session['audio']['output']['voice']={'id':voice['id']}
    session['instructions']='You are recording a Vietnamese educational voice-over. Wait for the user start cue, then speak once and stay silent. Do not greet or delegate. '+description+' '+performance
    session['input']=[{'type':'message','role':'developer','content':[{'type':'input_text','text':instruction}]}]
    sample['read']['content']=instruction
    plan={'sample':sample,'model':'gpt-live-1','sessions':1,'max_seconds':40,'close_seconds':10,'reserved_usd':.05,'retries':0,
          'approval':'Explicit user authorization to analyze and run the voice work with comfortable budget; projected total below USD 1'}
    plan['sha256']=plan_hash(plan);return plan
def main():
    plan=prepare();OUT.mkdir(parents=True,exist_ok=True);write_json(OUT/'plan.json',plan)
    if sys.argv[-1]!='run':print(json.dumps({'status':'prepared','sha':plan['sha256']}));return
    folder=OUT/'audition';folder.mkdir(exist_ok=False);write_json(folder/'approval.json',{'at':utcnow(),'plan_sha256':plan['sha256']})
    sys.path.insert(0,str(HERE.parents[1]));from vidgen.env import get
    from websockets.sync.client import connect
    print(json.dumps(run_session(plan['sample'],folder,key=get('OPENAI_API_KEY'),connector=connect,max_seconds=40,close_seconds=10)))
if __name__=='__main__':main()
