"""Apply anime-specific super-resolution to the generated motion footage, then scale to 1080p."""
from pathlib import Path
import os
import sys
import hashlib
import ctypes
os.environ.update(OMP_NUM_THREADS='1',MKL_NUM_THREADS='1',OPENBLAS_NUM_THREADS='1')
import torch
import numpy as np
from spandrel import ModelLoader
import cv2
torch.set_num_threads(1)
cv2.setNumThreads(1)
work=Path(__file__).resolve().parents[2]/'work'/'skyrelay'/'local'
model=work/'animevideov3.pth'
assert hashlib.sha256(model.read_bytes()).hexdigest()=='b8a8376811077954d82ca3fcf476f1ac3da3e8a68a4f4d71363008000a18b75d'
memory=(ctypes.c_ulonglong*8)()
memory[0]=64
assert ctypes.windll.kernel32.GlobalMemoryStatusEx(memory) and memory[2]>=8*2**30
weights=torch.load(model,map_location='cpu',weights_only=True)
network=ModelLoader().load_from_state_dict(weights['params']).eval().cuda().half()

@torch.inference_mode()
def process(src,out):
    image=cv2.imread(str(src),cv2.IMREAD_COLOR)
    h,w=image.shape[:2]
    tensor=torch.from_numpy(np.ascontiguousarray(image[:,:,::-1])).permute(2,0,1).unsqueeze(0).cuda().half()/255
    output=network(tensor)[0].permute(1,2,0).float().clamp_(0,1).mul_(255).round_().byte().cpu().numpy()
    crop=round(w*9/16)
    top=(4*h-crop*4)//2
    sr=cv2.resize(output[top:top+crop*4,:,::-1],(1920,1080),interpolation=cv2.INTER_AREA)
    source=cv2.resize(image[(h-crop)//2:(h-crop)//2+crop],(1920,1080),interpolation=cv2.INTER_LANCZOS4)
    final=cv2.addWeighted(sr,.76,source,.24,0)
    assert cv2.imwrite(str(out),final,[cv2.IMWRITE_PNG_COMPRESSION,1])

for name in sys.argv[1:]:
    inputs=sorted((work/'output'/name).glob('raw*.png'))
    assert inputs, name
    dest=work/'master'/name
    dest.mkdir(exist_ok=True,parents=True)
    for i,path in enumerate(inputs):
        out=dest/('%04d.png'%i)
        if not out.is_file(): process(path,out)
    print('Done',name,len(inputs),flush=True)
