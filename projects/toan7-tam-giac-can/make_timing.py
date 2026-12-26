"""Sinh web/timing.js. Có voice/<giọng>.timing.json thì dùng, không thì ước lượng theo số từ."""
import json,sys,pathlib
R=pathlib.Path(__file__).parent; v=sys.argv[1] if len(sys.argv)>1 else None
if v: d=json.loads((R/f'voice/{v}.timing.json').read_text('utf8'))
else:
    t=.12;out=[]
    for l in json.loads((R/'lines.json').read_text('utf8')):
        ws=[];s=t
        for w in l['say'].split():
            k=.205; ws.append({'w':w,'start':round(t,3),'end':round(t+k,3)}); t+=k+(.18 if w[-1] in ',:' else 0)
        out.append({'id':l['id'],'start':s,'end':round(t,3),'words':ws}); t+=.32 if l['say'][-1] in '.?!' else .05
    d={'voice':None,'duration':t,'lines':out}
(R/('web/timing-'+(v or 'nhap')+'.js')).write_text('window.TIMING='+json.dumps(d,ensure_ascii=False)+';','utf8'); print(d['duration'],d['voice'])
