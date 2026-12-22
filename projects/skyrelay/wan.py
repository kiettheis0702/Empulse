# Colab only. Single allocation, no automatic generation retries.
import base64, sys, os, subprocess, time, threading, shutil, json, hashlib
from pathlib import Path
from google.colab import runtime, files
from IPython.display import Video, display
from datetime import datetime, timezone
if 'skyrelay_started' in globals():
    raise RuntimeError('Session already initialized. Do not start another run.')
skyrelay_started = time.monotonic()
deadline = skyrelay_started + 115*60
def elapsed():
    return time.monotonic() - skyrelay_started
def info(*data):
    print('SR %4ds'%elapsed(), *data, flush=True)
def shutdown_in(seconds):
    global deadline
    deadline = min(deadline, time.monotonic()+seconds)
def release():
    while True:
        if time.monotonic() >= deadline:
            try:
                runtime.unassign()
                return
            except Exception as error:
                print(type(error).__name__, flush=True)
        time.sleep(4)
threading.Thread(target=release, daemon=True).start()
guard_code = """import time
from google.colab import runtime
time.sleep(115*60)
for i in range(6):
    try:
        runtime.unassign()
        break
    except Exception:
        time.sleep(4)
"""
guard = subprocess.Popen([sys.executable,'-c',guard_code],start_new_session=True,
                         stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    gpu = subprocess.check_output(['nvidia-smi','--query-gpu=name,memory.total','--format=csv,noheader,nounits'], text=True).strip()
    space = shutil.disk_usage('/content').free / 1e9
    info('Start UTC', datetime.now(timezone.utc).isoformat(), 'GPU', gpu, 'disk GB',round(space))
    requested_gpu = "A100"
    adequate = (('A100' in gpu or 'PRO 6000' in gpu)
                and int(gpu.split(',')[-1]) > 76000 and space > 75)
    if not adequate:
        raise RuntimeError('Requested GPU unavailable (or insufficient disk). Auto-release active.')
    os.environ.update(OMP_NUM_THREADS='1', MKL_NUM_THREADS='1', OPENBLAS_NUM_THREADS='1', TOKENIZERS_PARALLELISM='false', HF_HUB_DISABLE_TELEMETRY='1', HF_HUB_DISABLE_PROGRESS_BARS='1', USE_TF='0', USE_FLAX='0', PYTORCH_CUDA_ALLOC_CONF='expandable_segments:True')
    Path('/content/skyrelay').mkdir(exist_ok=True)
    os.chdir('/content/skyrelay')
    active_skyrelay = True
    info('Guard active. Cutoff in 115 minutes.')
except Exception:
    shutdown_in(5)
    raise
# %%
if not globals().get('active_skyrelay'):
    raise RuntimeError('Stopped before loading weights. Wrong GPU.')
def fetch(url, path, size, sha):
    import requests
    path.parent.mkdir(exist_ok=True, parents=True)
    if path.is_file() and path.stat().st_size == size:
        return
    tmp = path.with_suffix(path.suffix + '.part')
    for attempt in range(3):
        try:
            offset = tmp.stat().st_size if tmp.exists() else 0
            headers = {'Range':f'bytes={offset}-'} if offset else {}
            with requests.get(url, headers=headers, stream=True, timeout=(12,75)) as r:
                if r.status_code not in [200,206]:
                    raise IOError('HTTP '+str(r.status_code)+' '+path.name)
                if r.status_code == 200:
                    offset = 0
                with tmp.open('ab' if offset else 'wb') as fp:
                    for chunk in r.iter_content(4*1024*1024):
                        fp.write(chunk)
                        if fp.tell()//(4*1024**3) > (fp.tell()-len(chunk))//(4*1024**3):
                            info('Received', round(fp.tell()/1e9,1),'GB',path.name)
            if tmp.stat().st_size != size:
                raise IOError('Truncated download '+path.name)
            if sha:
                with tmp.open('rb') as fp:
                    if hashlib.file_digest(fp, 'sha256').hexdigest() != sha:
                        tmp.unlink()
                        raise IOError('Hash mismatch '+path.name)
            tmp.replace(path)
            if size > 100000000:
                info('Verified', path.name, size)
            return
        except Exception as issue:
            if attempt == 2:
                raise
            info('Resume asset',path.name,type(issue).__name__)
            time.sleep(2*(attempt+1))

def load_pipeline():
    target = Path('packages').resolve()
    subprocess.run([sys.executable,'-m','pip','install','-q','--disable-pip-version-check','--no-deps','--target',str(target),
           'diffusers==0.36.0','transformers==4.57.6','huggingface-hub==0.36.0','accelerate==1.12.0',
           'tokenizers==0.22.2','ftfy==6.3.1','sentencepiece==0.2.1','safetensors==0.6.2'],check=True)
    sys.path.insert(0,str(target))
    for module in list(sys.modules):
        if module.split('.')[0] in ('transformers','huggingface_hub','accelerate','tokenizers','diffusers','safetensors'):
            del sys.modules[module]
    import torch
    from transformers import UMT5EncoderModel, T5TokenizerFast
    from diffusers import WanImageToVideoPipeline, WanTransformer3DModel, AutoencoderKLWan, UniPCMultistepScheduler
    from safetensors.torch import load_file
    from diffusers.loaders.single_file_utils import convert_wan_transformer_to_diffusers
    from accelerate import init_empty_weights
    torch.set_num_threads(1)
    info('Diffusers loaded', torch.__version__, torch.cuda.get_device_name())
    src = 'https://huggingface.co/Wan-AI/Wan2.2-I2V-A14B-Diffusers/resolve/596658fd9ca6b7b71d5057529bbf319ecbc61d74/'
    for entry in support:
        name = entry['rfilename']
        fetch(src+name,Path('wan')/name,entry['size'],entry['sha256'])
    info('Text and VAE')
    text = UMT5EncoderModel.from_pretrained('wan/text_encoder',local_files_only=True,torch_dtype=torch.bfloat16)
    tokenizer = T5TokenizerFast.from_pretrained('wan/tokenizer',local_files_only=True)
    vae = AutoencoderKLWan.from_pretrained('wan/vae',local_files_only=True,torch_dtype=torch.float32)
    vae.enable_tiling()
    scheduler = UniPCMultistepScheduler.from_pretrained('wan/scheduler',flow_shift=5.0,local_files_only=True)
    base = 'https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/5df3a4a3ed0628002308022198249dbbbd045d09/split_files/diffusion_models/'
    models=[]
    for k,sha in [('high','c21c21efa368d529a982a7d89dd11d86608b5937cae9a125d0ffe5491918a100'),('low','edb89340c8a6fbf1a70e76a839ae01eaf7d289f05ea1ebd6b1a3fc6f533826e9')]:
        name = f'wan2.2_i2v_{k}_noise_14B_fp16.safetensors'
        info('Retrieving', name)
        fetch(base+name, Path(name),28577914792,sha)
        with init_empty_weights():
            net = WanTransformer3DModel.from_config(json.loads(Path('wan/transformer/config.json').read_text()))
        weights = convert_wan_transformer_to_diffusers(load_file(name,device='cpu'))
        net.load_state_dict(weights,strict=True,assign=True)
        del weights
        net.eval().requires_grad_(False).to(dtype=torch.bfloat16)
        models.append(net)
        info('Loaded',k)
    pipe = WanImageToVideoPipeline(tokenizer=tokenizer,text_encoder=text,vae=vae,transformer=models[0],transformer_2=models[1],scheduler=scheduler,boundary_ratio=0.9)
    pipe.enable_model_cpu_offload()
    pipe.set_progress_bar_config(disable=True)
    return pipe

def render(index):
    import torch
    from PIL import Image
    shot=settings['shots'][index]
    name = shot['name']
    out=Path('skyrelay-'+name+'.mp4')
    start = time.monotonic()
    def progress(pipe,step,timestep,kw):
        if step%4 == 0 or step==39:
            torch.cuda.synchronize()
            info(name,step+1,'of 40', 'avg %.2fs'%((time.monotonic()-start)/(step+1)))
        return kw
    try:
        Path(name+'.started').touch(exist_ok=False)
        info('Start scene',name)
        with torch.inference_mode():
            frames = pipeline(image=Image.open(name+'.jpg').convert('RGB'),last_image=Image.open(shot['last']+'.jpg').convert('RGB'),
                              prompt=shot['prompt'],negative_prompt=settings['negative'],height=720,width=1280,
                              num_frames=81,num_inference_steps=40,guidance_scale=3.5,guidance_scale_2=3.5,
                              generator=torch.Generator(device='cuda').manual_seed(shot['seed']),
                              callback_on_step_end=progress,output_type='pil').frames[0]
        assert len(frames)==81
        with subprocess.Popen(['ffmpeg','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','16','-i','pipe:0','-an','-c:v','libx264','-threads','1','-pix_fmt','yuv420p','-preset','veryfast','-crf','13','-movflags','+faststart',str(out)],stdin=subprocess.PIPE) as encoder:
            for frame in frames:
                encoder.stdin.write(frame.tobytes())
            encoder.stdin.close()
            assert encoder.wait()==0
        info('EXPORTED',out, out.stat().st_size, hashlib.sha256(out.read_bytes()).hexdigest())
        display(Video(str(out),embed=True,width=512))
        try:
            files.download(str(out))
        except Exception as err:
            info('Use embedded MP4',type(err).__name__)
    except Exception:
        shutdown_in(150)
        raise
try:
    pipeline = load_pipeline()
    info('READY')
except Exception:
    shutdown_in(150)
    raise
