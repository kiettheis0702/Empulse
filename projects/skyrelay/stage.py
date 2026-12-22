"""Prepare Sky Relay's Colab notebook locally. Does not allocate compute."""
import base64
import argparse
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--gpu',choices=['A100','G4'],default='A100')
gpu=parser.parse_args().gpu
description='A100 80 GB' if gpu=='A100' else 'G4 96 GB'
OUT = HERE.parents[1] / 'work' / 'skyrelay' / 'colab'
OUT.mkdir(parents=True, exist_ok=True)
shots = json.loads((HERE/'shotlist.json').read_text('utf8'))
shots.pop('art')
movement=json.loads((HERE/'motion.json').read_text('utf8'))
for shot, action in zip(shots['shots'], ('throw','catch')):
    shot.update(prompt=movement[action]['prompt'],last=movement[action]['end'])
support = json.loads((HERE/'support.json').read_text('utf-8-sig'))
code = (HERE/'wan.py').read_text('utf8')
code = code.replace('requested_gpu = "A100"',f'requested_gpu = "{gpu}"')
cells = []

def cell(name, source, md=False, folded=False):
    d = dict(cell_type='markdown' if md else 'code', metadata={'id': name}, source=source.splitlines(keepends=True))
    if not md:
        compile(source, name, 'exec')
        d.update(outputs=[], execution_count=None)
        if folded:
            d['metadata']['cellView'] = 'form'
    cells.append(d)

cell('intro', f'# Mảnh nắng • 10 giây\nHai cảnh 720p trên {description}. Chạy một lần có giám sát. Chỉ dùng cho lần chạy đã được duyệt. Không gắn Google Drive. Tự ngắt khi hết thời gian.', md=True)
cell('guard', code.split('# %%')[0])
for key in ['throw','release-clean','dive','catch']:
    encoded = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(HERE / 'frames' / (key+'.png')),'-frames:v','1','-pix_fmt','yuvj444p','-q:v','1','-c:v','mjpeg','-threads','1','-f','image2pipe','pipe:1'])
    blob = base64.b64encode(encoded).decode('ascii')
    block = '\n'.join(repr(blob[i:i+240]) for i in range(0,len(blob),240))
    cell('img'+key, f"# @title {key}.jpg · Khung hình gốc\nPath('{key}.jpg').write_bytes(base64.b64decode(\n{block}\n))\nprint('{key}.jpg ready')",folded=True)
cell('load', '# @title Wan 2.2 I2V A14B · 40 bước · 720p\nsettings = '+repr(shots)+'\nsupport = '+repr(support)+'\n'+code.split('# %%')[1],folded=True)
cell('first',"render(0)")
cell('second',"render(1)")
cell('end',"assert all(Path('skyrelay-'+name+'.mp4').exists() for name in ['throw','dive'])\nprint('SKYRELAY COMPLETE. Automatic release in 180 s.', flush=True)\nshutdown_in(180)")
profile={'gpuType':gpu,'provenance':[]}
if gpu=='A100':
    profile['machine_shape']='hm'
doc = dict(nbformat=4,nbformat_minor=0,metadata=dict(accelerator="GPU",colab=profile,kernelspec={"name":"python3","display_name":"Python 3"}),cells=cells)
file = OUT / f'Skyrelay-{gpu}-CU30.ipynb'
file.write_text(json.dumps(doc,ensure_ascii=False), encoding='utf8')
print(file)
