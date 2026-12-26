"""python make_timing.py <slug> [giọng]: sinh projects/<slug>/timing-<giọng|nhap>.js. Không có giọng thì ước lượng."""
import json,sys,pathlib
R=pathlib.Path(__file__).resolve().parents[1]/sys.argv[1];v=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='nhap' else None;say=json.loads((R/'lines.json').read_text('utf8'))
if v:
    d=json.loads((R/f'voice/{v}.timing.json').read_text('utf8'))
    for a,b in zip(say,d['lines'],strict=True): assert a['id']==b['id'] and a['say'].split()==[w['w'] for w in b['words']],a['id']
else:
    t=.06;out=[]
    for i,l in enumerate(say):
        if i and (l['say'].startswith('Thứ ') or i==len(say)-1):t+=.33
        ws=[];s=t
        for w in l['say'].split(): ws.append({'w':w,'start':round(t,3),'end':round(t+.2,3)});t+=.2+(.16 if w[-1] in ',:' else .28 if w[-1] in '.!?' and w!=l['say'].split()[-1] else 0)
        out.append({'id':l['id'],'start':s,'end':round(t,3),'words':ws});t+=.28
    d={'voice':None,'duration':t,'lines':out}
(R/f'timing-{v or "nhap"}.js').write_text('window.TIMING='+json.dumps(d,ensure_ascii=False)+';','utf8');print(R.name,round(d['duration'],1),'s',v or 'ước lượng')
