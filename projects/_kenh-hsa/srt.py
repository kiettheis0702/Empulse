"""python srt.py <slug> <giọng> ra.srt"""
import json,sys,pathlib
R=pathlib.Path(__file__).resolve().parents[1]/sys.argv[1];D=json.loads((R/f'timing-{sys.argv[2]}.js').read_text('utf8')[len('window.TIMING='):-1]);S=json.loads((R/'show.json').read_text('utf8'));n=0;o=[]
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
for l in D['lines']:
    P=S[l['id']];tot=sum(map(len,P));t=l['start'];d0=l['end']-t
    for x in P:n+=1;d=d0*len(x)/tot;o.append(f'{n}\n{f(t)} --> {f(t+d)}\n{x}\n');t+=d
open(sys.argv[3],'w',encoding='utf8').write('\n'.join(o))
