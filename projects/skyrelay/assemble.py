"""Render the animated insert, then assemble the two Colab shots without TTS."""
from pathlib import Path
import sys
import subprocess
import argparse
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sys.path.insert(0,str(ROOT))
from vidgen.assets import MediaAsset
from vidgen.spec import load_project
from vidgen.compose import compose_scene
from vidgen.timing import SceneTiming
from vidgen.render import Renderer

P=load_project(HERE/'project.json')
W=ROOT/'work'/P.slug
parser=argparse.ArgumentParser()
parser.add_argument('mode',choices=['insert','full','board','cloud'])
parser.add_argument('--render',choices=['wan-local','colab','hybrid'],default='wan-local')
args=parser.parse_args()
def make_scene(source,dur,kind):
    timing=SceneTiming(P.scenes[0].id,0,dur,0,0)
    path=W/'scenes'/'pass.html'
    path.parent.mkdir(exist_ok=True,parents=True)
    return compose_scene(P,P.scenes[0],timing,MediaAsset(source,None,'path',kind),dur,path)
if args.mode=='insert':
    page=make_scene(HERE/'frames'/'eye.png',1.5,'image')
    with Renderer(P.width,P.height,24,log=print) as renderer:
        renderer.render_scene(page,W/'spin.mp4',1.5,force=True)
elif args.mode=='cloud':
    plate=W/'moving-sky.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-threads','1','-framerate','24','-i',str(W/'local'/'master'/'sky-v2'/'%04d.png'),'-vf','setsar=1','-pix_fmt','yuv420p','-c:v','libx264','-threads','1','-preset','veryfast','-crf','12','-g','1',str(plate)],check=True)
    page=make_scene(plate,1.5,'video')
    with Renderer(P.width,P.height,24,log=print) as renderer:
        renderer.render_scene(page,W/'spin-motion.mp4',1.5,force=True)
elif args.mode=='board':
    images=[MediaAsset(HERE/'frames'/(n+'.png'),None,'path','image') for n in ('throw','release','eye','chase','dive','catch')]
    page=compose_scene(P,P.scenes[0],SceneTiming('pass',0,10,0,0),images[2],10,W/'scenes'/'pass.html',gallery=images)
    with Renderer(P.width,P.height,24,log=print) as renderer:
        renderer.render_scene(page,W/'board.mp4',10,force=True)
    final=ROOT/'output'/'skyrelay.storyboard.preview.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(W/'board.mp4'),'-i',str(W/'mix.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-t','10',str(final)],check=True)
    print(final)
else:
    page=make_scene(W/'edit.mp4',10,'video')
    final=ROOT/'output'/f'skyrelay.{args.render}.preview.mp4'
    sound=W/('mix-'+args.render+'.wav')
    if not sound.is_file():
        sound=W/'mix.wav'
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-y','-i',str(W/'edit.mp4'),'-i',str(sound),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-t','10',str(final)],check=True)
    print(final)
