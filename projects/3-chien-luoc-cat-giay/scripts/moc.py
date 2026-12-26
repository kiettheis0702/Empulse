"""python moc.py info.json phần — giữa câu và sát cuối câu, chia 3 phần"""
import json,sys;d=json.load(open(sys.argv[1],encoding='utf8'));L=[t for c in d['cues'] for t in((c['t0']*.35+c['t1']*.65),c['t1']-.1)];k=int(sys.argv[2]);n=-(-len(L)//4);print(','.join(f'{t:.2f}' for t in L[k*n:k*n+n]))
