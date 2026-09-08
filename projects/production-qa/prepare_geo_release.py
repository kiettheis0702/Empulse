"""Prepare the updated geographic showcase without replacing the earlier deliverable."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
directory=ROOT/'projects'/'max-dia-ly-suez'
data=json.loads((directory/'project.json').read_text(encoding='utf-8'))
data['slug']='release-dia-ly-suez'
data['voice']={'provider':'gemini','name':'Charon','continuous':True,'pause':.7,'master':True,'align':True}
data['theme'].pop('css',None)
data['music']['volume']=.24
data['sfx']=False
(directory/'production-v2.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print(directory/'production-v2.json')
