"""Produce a fixed 60 fps review copy and optional Vietnamese captions."""
from pathlib import Path
import subprocess as sp
import json, shutil
here=Path(__file__).resolve().parent
root=here.parents[1]
work=root/'work'/here.name
out=root/'exports'/here.name
out.mkdir(exist_ok=True,parents=True)
build=json.loads((work/'build.json').read_text(encoding='utf8'))
assert not build['preview'] and build['music'] and abs(build['total']-62.45)<.001
# Real text for display. Separate from the phonetic narration cues for TTS.
cues=[
 (0.19,2.74,"Sinh nhật năm sau, vẫn quán này nhé?"),
 (3.72,5.67,"Một lời hẹn thật đơn giản."),
 (6.16,7.92,"Nhưng đã có lúc, rất nhiều người"),
 (7.92,9.99,"không biết mình có thể giữ lời hay không."),
 (10.54,13.58,"Từ đầu đại dịch đến hết năm 2024,"),
 (13.65,15.87,"ước tính khoảng 44 triệu người trên thế giới"),
 (15.87,18.16,"đã mất vì các bệnh liên quan đến AIDS."),
 (18.52,20.35,"Giữa nỗi sợ và sự kỳ thị,"),
 (20.35,23.17,"chính những người sống chung với HIV đã lên tiếng."),
 (23.9,26.19,"Họ xuống đường, đòi quyền tiếp cận thuốc,"),
 (26.19,29.04,"và đòi được ngồi vào bàn cùng những người làm nghiên cứu."),
 (29.72,31.94,"Rồi năm 1996,"),
 (32.01,33.52,"một bước ngoặt xuất hiện."),
 (34.13,35.74,"Thay vì chỉ dùng một loại thuốc,"),
 (35.74,37.42,"các bác sĩ phối hợp ba loại,"),
 (37.42,39.65,"để chặn vi rút ở nhiều khâu khác nhau."),
 (40.38,42.65,"HIV vẫn còn trong cơ thể."),
 (43.06,44.9,"Nhưng khi vi rút bị kìm hãm,"),
 (44.9,46.82,"hệ miễn dịch có cơ hội hồi phục."),
 (47.24,49.53,"Ngày nay, nếu được điều trị hiệu quả,"),
 (49.54,52.85,"người sống chung với HIV có thể sống lâu và khỏe mạnh."),
 (53.4,55.83,"Và câu trả lời cho lời hẹn năm ấy?"),
 (56.37,57.94,"Ừ. Vẫn quán này."),
 (58.19,60.92,"Mà lần này, đến lượt cậu mua bánh đấy!")]
def stamp(t):
    s,ms=divmod(round(1000*t),1000)
    return f'00:{s//60:02}:{s%60:02},{ms:03}'
blocks=[]
for i,(a,b,txt) in enumerate(cues):
    assert a<b and (not i or a>=cues[i-1][1])
    blocks.append(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{txt}\n')
srt=out/'nam-sau-gap-lai.srt'
srt.write_text('\n'.join(blocks),encoding='utf8')
def frames(p):
    return int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',str(p)]).strip().strip(b','))
offset=0
drop=[]
for s in build['scenes']:
    n=frames(work/'video'/(s['id']+'.mp4'))
    good=round(s['duration']*60)
    assert 0<=n-good<=1
    drop.extend(range(offset+good,offset+n))
    offset+=n
assert offset-len(drop)==round(build['total']*60)
filt=('select=not('+'+'.join('eq(n\\,%d)'%i for i in drop)+'),' if drop else '')+'setpts=N/(60*TB)'
mp4=out/'nam-sau-gap-lai.mp4'
sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','1','-filter_threads','1',
        '-i',str(work/'video/all.mp4'),'-i',str(work/'audio/master.wav'),'-i',str(srt),
        '-map','0:v:0','-map','1:a:0','-map','2:s:0','-vf',filt,'-r','60',
        '-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-cq','19','-b:v','5100k','-maxrate','11500k','-bufsize','12500k',
        '-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','192k','-c:s','mov_text','-disposition:s:0','0',
        '-metadata:s:s:0','language=vie','-metadata:s:a:0','language=vie','-movflags','+faststart',
        '-metadata','title=Năm sau, vẫn quán này nhé?',str(mp4)],check=True)
assert frames(mp4)==round(build['total']*60)
print(mp4,mp4.stat().st_size)
