"""Free, local Wan2.2 motion studies. Never submit to a remote endpoint."""
import argparse
import ctypes
import json
from pathlib import Path
import re
import shutil
import time
import urllib.error
import urllib.request
import uuid
import subprocess
import sys

HERE=Path(__file__).resolve().parent
W=HERE.parents[1]/'work'/'skyrelay'/'local'
URL='http://127.0.0.1:17941'
def http(path,obj=None):
    req=urllib.request.Request(URL+path, data=(json.dumps(obj).encode() if obj is not None else None),
                               headers={'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=35) as r:
            return json.load(r)
    except urllib.error.HTTPError as error:
        print(error.read().decode('utf8',errors='replace')[:1300])
        raise

def free_ram():
    mem=(ctypes.c_ulonglong*8)()
    mem[0]=64
    if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(mem)):
        raise OSError('RAM unavailable')
    return mem[2]/2**30

def graph(cut,tag,steps,width,height,distill):
    workflow={}
    def node(k,op,**kw):
        workflow[str(k)]={'class_type':op,'inputs':kw}
        return [str(k),0]
    vae=node(1,'VAELoader',vae_name='wan_2.1_vae.safetensors')
    text=node(2,'CLIPLoader',clip_name='umt5_xxl_fp8_e4m3fn_scaled.safetensors',type='wan',device='default')
    pos=node(3,'CLIPTextEncode',clip=text,text=cut['prompt'])
    neg=node(4,'CLIPTextEncode',clip=text,text=json.loads((HERE/'shotlist.json').read_text('utf8'))['negative'])
    kwargs={}
    for index,role in enumerate(('start','end')):
        if not cut.get(role): continue
        frame=cut[role]+'.png'
        shutil.copyfile(HERE/'frames'/frame, W/'input'/frame)
        kwargs[role+'_image']=node(index+5,'LoadImage',image=frame)
    node(7, 'WanFirstLastFrameToVideo' if cut.get('end') else 'WanImageToVideo',
         positive=pos,negative=neg,vae=vae,width=width,height=height,length=cut['frames'],batch_size=1,**kwargs)
    samples=['7',2]
    for idx,stage in enumerate(['high','low']):
        k=8+idx*4
        model=node(k,'UNETLoader',unet_name=f'wan2.2_i2v_{stage}_noise_14B_fp8_scaled.safetensors', weight_dtype='default')
        if distill:
            model=node(k+1,'LoraLoaderModelOnly',model=model,lora_name=f'wan2.2_i2v_lightx2v_4steps_lora_v1_{stage}_noise.safetensors',strength_model=distill)
        shifted=node(k+2,'ModelSamplingSD3',model=model,shift=5.0)
        samples=node(k+3,'KSamplerAdvanced',model=shifted,positive=['7',0],negative=['7',1],
                     latent_image=samples,noise_seed=cut['seed'] if not idx else 0,add_noise='disable' if idx else 'enable',
                     steps=steps,cfg=1.0 if distill else 3.5,sampler_name='euler',scheduler='simple',
                     start_at_step=steps//2 if idx else 0,end_at_step=steps if idx else steps//2,
                     return_with_leftover_noise='disable' if idx else 'enable')
    images=node(16,'VAEDecodeTiled',samples=samples,vae=vae,tile_size=512,overlap=64,temporal_size=48,temporal_overlap=8)
    node(17,'SaveImage',images=images,filename_prefix=f'{tag}/raw')
    return workflow

def run_scene(tag,cut,opts):
    assert re.fullmatch('[A-Za-z0-9_-]+',tag)
    assert cut['frames']%4==1 and opts.steps%2==0 and opts.steps>=4
    p=W/(tag+'.json')
    if not p.is_file():
        start=time.time()
        g=graph(cut,tag,opts.steps,opts.width,opts.height,opts.lora)
        while free_ram()<8:
            print('Waiting for RAM',flush=True)
            time.sleep(25)
        q=http('/queue')
        if q['queue_running'] or q['queue_pending']:
            raise RuntimeError('Occupied local renderer')
        print('Submitting',tag,cut['frames'],opts.width,opts.height,round(free_ram(),2),'GiB free',flush=True)
        job=http('/prompt',{'prompt':g,'client_id':str(uuid.uuid4())})
        state={'job':job['prompt_id'],'start':start,'workflow':g}
        p.write_text(json.dumps(state,ensure_ascii=False,indent=1),encoding='utf8')
    state=json.loads(p.read_text('utf8'))
    uid=state['job']
    print(uid,flush=True)
    while True:
        status=http('/history/'+uid).get(uid)
        if status:
            if not status['status']['completed']:
                for kind,data in status['status']['messages']:
                    if kind=='execution_error': print(str(data['exception_message'])[:600],flush=True)
                raise RuntimeError(status['status']['status_str'])
            break
        q=http('/queue')
        if not any(it[1]==uid for it in q['queue_running']+q['queue_pending']):
            if (W/'output'/tag).is_dir() and len(list((W/'output'/tag).glob('raw*.png')))==cut['frames']:break
            if not http('/history/'+uid):
                raise RuntimeError('Missing job, will not resubmit')
        time.sleep(5)
    outputs=sorted((W/'output'/tag).glob('raw*.png'))
    assert len(outputs)==cut['frames'],len(outputs)
    print(tag,len(outputs),'frames',round(time.time()-state['start'],2),'s',flush=True)
    subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-framerate','16','-i',str(outputs[0].with_name('raw_%05d_.png')),
                    '-vf',r'select=not(mod(n\,5)),scale=296:-2,tile=4x4','-frames:v','1','-q:v','2',str(W/(tag+'.jpg'))],check=True)
if __name__=='__main__':
    scenes=json.loads((HERE/'motion.json').read_text('utf8'))
    ap=argparse.ArgumentParser()
    ap.add_argument('shots',nargs='+',choices=list(scenes))
    ap.add_argument('--width',type=int,default=960)
    ap.add_argument('--height',type=int,default=544)
    ap.add_argument('--steps',type=int,default=4)
    ap.add_argument('--lora',type=float,default=1.)
    ap.add_argument('--label',default='v1')
    ap.add_argument('--seed',type=int)
    ap.add_argument('--frames',type=int)
    ap.add_argument('--open-end',action='store_true')
    cfg=ap.parse_args()
    for scene in cfg.shots:
        detail=scenes[scene].copy()
        if cfg.seed is not None:detail['seed']=cfg.seed
        if cfg.frames:detail['frames']=cfg.frames
        if cfg.open_end:detail.pop('end',None)
        run_scene(scene+'-'+cfg.label,detail,cfg)
