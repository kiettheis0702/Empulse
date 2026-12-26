"""python tach.py ten[:x0,y0,x1,y1][>ra] ... — tách nền raw/<ten>.jpg (cắt vùng trước nếu có) -> raw/cut_<ra>.png"""
import sys,onnxruntime as ort
from PIL import Image
from rembg import new_session,remove
o=ort.SessionOptions();o.intra_op_num_threads=6
s=new_session('isnet-general-use' if sys.argv[1]=='isnet' else 'birefnet-general-lite',sess_opts=o,providers=['CPUExecutionProvider'])
for a in sys.argv[2:]:
    a,_,ra=a.partition('>');n,_,b=a.partition(':');im=Image.open(f'raw/{n}.jpg').convert('RGB')
    if b:q=[float(v) for v in b.split(',')];w,h=im.size;im=im.crop((int(q[0]*w),int(q[1]*h),int(q[2]*w),int(q[3]*h)))
    remove(im,session=s).save(f'raw/cut_{ra or n}.png');print(ra or n,im.size,flush=True)
