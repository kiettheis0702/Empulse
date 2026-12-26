"""python srt.py ra.srt <giọng> — phụ đề theo câu, dùng tên điểm A, B, C, M thay cho phiên âm"""
import json,sys,re,pathlib
R=pathlib.Path(__file__).parent;D=json.loads((R/f'web/timing-{sys.argv[2]}.js').read_text('utf8')[len('window.TIMING='):-1])
SHOW=json.loads((R/'show.json').read_text('utf8'));f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000);n=0;o=[]
for l in D['lines']:
    P=SHOW[l['id']];tot=sum(len(x) for x in P);t=l['start'];L=l['end']-t
    for x in P:n+=1;d=L*len(x)/tot;o.append(f'{n}\n{f(t)} --> {f(t+d)}\n{x}\n');t+=d
open(sys.argv[1],'w',encoding='utf8').write('\n'.join(o))
