"""python srt.py ra.srt info.json — phụ đề đi kèm, cùng câu chữ với video"""
import json,sys
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000);c=json.load(open(sys.argv[2],encoding='utf8'))['cues']
open(sys.argv[1],'w',encoding='utf8').write('\n'.join(f"{i+1}\n{f(max(0,q['t0']))} --> {f(q['t1'])}\n{q['s'].replace('*','').replace('|',chr(10))}\n" for i,q in enumerate(c)))
