"""One bounded audition of the fourth original voice, with durable receipts."""
import copy,json,sys
from pathlib import Path
from live_voice_audition import prepare_plan,run_session
from openai_voice import plan_hash,write_json,utcnow
HERE=Path(__file__).resolve().parent
OUT=HERE/'voice/tiktok-style-20261103'
def main():
    sample=copy.deepcopy(prepare_plan()['samples'][0])
    voice=json.loads((OUT/'voice.json').read_text(encoding='utf-8'))
    description=json.loads((OUT/'request.json').read_text(encoding='utf-8'))['prompt']
    sample.update(slug='04-bac-nhip-nhanh',label='Bắc · nhịp video ôn nhanh',voice_id=voice['id'])
    sample['start']['session']['audio']['output']['voice']={'id':voice['id']}
    sample['start']['session']['instructions']='You are a Vietnamese narration reader. When asked to start, read the supplied narration exactly once, then remain silent. Do not greet, paraphrase, explain or call tools. '+description
    plan={'sample':sample,'model':'gpt-live-1','sessions':1,'max_seconds':45,'close_seconds':10,
          'reserved_usd':.05,'retries':0,'approval':'User authorized voice analysis and generation with comfortable budget'}
    plan['sha256']=plan_hash(plan);write_json(OUT/'audition-plan.json',plan)
    if sys.argv[-1]!='run':print(json.dumps({'status':'prepared','sha':plan['sha256'],'reserved_usd':.05}));return
    folder=OUT/'audition';folder.mkdir(exist_ok=False)
    write_json(folder/'approval.json',{'plan_sha256':plan['sha256'],'at':utcnow(),'reserved_usd':.05})
    sys.path.insert(0,str(HERE.parents[1]));from vidgen.env import get
    from websockets.sync.client import connect
    result=run_session(sample,folder,key=get('OPENAI_API_KEY'),connector=connect,max_seconds=45,close_seconds=10)
    print(json.dumps(result))
if __name__=='__main__':main()
