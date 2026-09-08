"""Review immutable saved renders; no rebuild and no missing/changed-file substitution."""
import argparse
import copy
import json
import sys
import time
from datetime import datetime,timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT))
sys.stdout.reconfigure(encoding='utf-8');sys.stderr.reconfigure(encoding='utf-8')
from vidgen import bench,judge
ap=argparse.ArgumentParser();ap.add_argument('--model',required=True);ap.add_argument('--templates',nargs='*');ap.add_argument('--pause',type=float,default=30);ap.add_argument('--compact',action='store_true');args=ap.parse_args()
index_path=bench.BENCH_DIR/'results.json'
snapshot=json.loads(index_path.read_text(encoding='utf-8'))
names=args.templates or [name for name,row in snapshot.items() if row.get('score') is None]
run_id=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
dest=bench.BENCH_DIR/'reviews'/run_id;dest.mkdir(parents=True)
report={'run_id':run_id,'model':args.model,'compact':args.compact,'prompt':bench.VISUAL_PROMPT,'results':{}}
for i,name in enumerate(names):
    original=copy.deepcopy(snapshot[name]);video=Path(original['mp4']);ref=bench.REF_DIR/(original['reference']+'.mp4')
    for path,expected in [(video,original.get('mp4_sha256')),(ref,original.get('reference_sha256'))]:
        if not expected or bench._sha256(path)!=expected: raise SystemExit(f'Artifact changed or fingerprint missing: {path.name}')
    for rel,expected in original['template_inputs'].items():
        if bench._sha256(ROOT/rel)!=expected: raise SystemExit(f'Render is stale: {name}: {rel}; rebuild before judging')
    print(f'[{i+1}/{len(names)}] {name} ({args.model})',flush=True)
    ref_input=judge.shrink(ref) if args.compact else ref
    video_input=judge.shrink(video) if args.compact else video
    try:
        answer=judge.ask([{'text':bench.VISUAL_PROMPT},{'text':'File 1 (chuẩn):'},judge._part(ref_input),
                          {'text':'File 2 (cần chấm):'},judge._part(video_input)],model=args.model)
    except judge.JudgeError as exc:
        report['error']=str(exc);bench._write_json(dest/'manifest.json',report);print(str(exc),flush=True);raise SystemExit(2)
    score=bench.parse_score(answer)
    entry={**original,'score':score,'judge_model':getattr(answer,'model',args.model),'review_id':run_id,
           'status':'scored' if score is not None else 'unparsed_score','notes':str(answer),
           'judge_inputs':{'compact':args.compact,'reference_sha256':bench._sha256(ref_input),'video_sha256':bench._sha256(video_input)}}
    report['results'][name]=entry
    text=f'# {name}\n\nRender run: {original["run_id"]}\nReview: {run_id}\nModel: {entry["judge_model"]}\n\n{answer}\n'
    (dest/(name.replace('/','-')+'.md')).write_text(text,encoding='utf-8')
    bench._write_json(dest/'manifest.json',report)
    index=json.loads(index_path.read_text(encoding='utf-8'))
    if index.get(name,{}).get('mp4_sha256')==original['mp4_sha256']:
        index[name]=entry;bench._write_json(index_path,index)
        (bench.BENCH_DIR/(name.replace('/','-')+'.md')).write_text(text,encoding='utf-8')
    print(f'  SCORE: {score}/10',flush=True)
    if i+1<len(names):time.sleep(args.pause)
