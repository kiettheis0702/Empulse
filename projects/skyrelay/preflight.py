"""Read only public weight headers; no model inference or Colab access."""
import hashlib, json, os, subprocess, sys
from pathlib import Path
from PIL import Image
import torch
from accelerate import init_empty_weights
from diffusers import WanTransformer3DModel, AutoencoderKLWan, UniPCMultistepScheduler
from diffusers.loaders.single_file_utils import convert_wan_transformer_to_diffusers
from transformers import T5TokenizerFast

torch.set_num_threads(1)
base = Path(__file__).resolve().parent
os.chdir(base.parents[1]/'work'/'skyrelay')
def get(url,output,head=False):
    output.parent.mkdir(exist_ok=True,parents=True)
    subprocess.run(['curl.exe','--fail','-sSL','--max-time','40','--retry','2']+(['-r','0-399999','--max-filesize','450000'] if head else [])+['-o',str(output),url],check=True)

def tensors(out):
    raw = out.read_bytes()
    size=int.from_bytes(raw[:8],'little')
    table=json.loads(raw[8:8+size])
    return {k:torch.empty(v['shape'],device='meta') for k,v in table.items() if k!='__metadata__'}

for item in json.loads((base/'support.json').read_text('utf-8-sig')):
    name=item['rfilename']
    f=Path('preflight') / name
    if item['size']<30e6:
        get('https://huggingface.co/Wan-AI/Wan2.2-I2V-A14B-Diffusers/resolve/596658fd9ca6b7b71d5057529bbf319ecbc61d74/'+name,f)
        assert f.stat().st_size==item['size'], name
        assert not item['sha256'] or hashlib.sha256(f.read_bytes()).hexdigest()==item['sha256']
tok=T5TokenizerFast.from_pretrained('preflight/tokenizer',local_files_only=True)
shots=json.loads((base/'shotlist.json').read_text(encoding='utf8'))['shots']
for shot in shots:
    with Image.open(base / 'frames' / (shot['name']+'.png')) as im:
        print(shot['name'],im.size,len(tok(shot['prompt']).input_ids))
        im.verify()
scheduler=UniPCMultistepScheduler.from_pretrained('preflight/scheduler',flow_shift=5.0,local_files_only=True)
scheduler.set_timesteps(40)
print('timesteps',len(scheduler.timesteps),int((scheduler.timesteps>=900).sum()))
for part in ('high','low'):
    with init_empty_weights():
        model=WanTransformer3DModel.from_config(json.loads(Path('preflight/transformer/config.json').read_text()))
    f=Path('preflight')/(part+'.header')
    get('https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/5df3a4a3ed0628002308022198249dbbbd045d09/split_files/diffusion_models/wan2.2_i2v_'+part+'_noise_14B_fp16.safetensors',f,True)
    data=convert_wan_transformer_to_diffusers(tensors(f))
    print(part,len(data),model.load_state_dict(data,assign=True,strict=True))
print('OK')
