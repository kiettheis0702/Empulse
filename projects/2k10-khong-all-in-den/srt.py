import json,re,sys
i=json.load(open(sys.argv[2],encoding='utf8'));c=i['cues'];f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
open(sys.argv[1],'w',encoding='utf8').write('\n'.join(f"{k+1}\n{f(t)} --> {f((c[k+1][0] if k+1<len(c) else i['end'])-.02)}\n{re.sub('[*_]','',s).lstrip('!').replace('|',chr(10))}\n" for k,(t,s) in enumerate(c) if s))
