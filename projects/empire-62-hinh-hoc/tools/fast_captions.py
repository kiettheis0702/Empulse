"""Keep all unchanged captions of the 5:13 cut. Cue the revised phrases by the aligned word in each shot."""
import json
from pathlib import Path
import re
import argparse

ROOT=Path(__file__).resolve().parents[3]
SLUG='empire-62-hinh-hoc-giong-1-nhanh'
work=ROOT/'work'/SLUG

REVISED={
 'luu10':[(0,'10 hình đầu, chung mấy công thức mẹ?'),(8,'Chỉ một thôi, diện tích tam giác.'),(15,'Xem một lần không nhớ hết đâu,\nlưu lại để ôn trước ngày thi nhé.')],
 'p20':[(0,'Hai parabol cắt nhau tại hai điểm,\nthay a bằng a₁ − a₂.')],
 'l1':[(0,'Xong hình phẳng, 22 trên 62.'),(10,'Đố bạn, khối chóp và khối cầu\ncó gì chung?')],
 'p24':[(0,'Lăng trụ có thể tích V = Bh.')],
 'p32':[(0,'Thể tích khối trụ bằng diện tích đáy\nnhân chiều cao, tức πr²h.')],
 'p33':[(0,'Thể tích nón bằng ⅓ thể tích trụ\ncùng đáy, cùng chiều cao.')],
 'p34':[(0,'Nón cụt, nhớ hai bán kính.'),(6,'Lấy πh/3 nhân với tổng của R²,'),(19,'tích hai bán kính Rr và r².')],
 'p35':[(0,'Nón đáy elip có diện tích đáy πab.')],
 'p48':[(0,'Trụ cắt xiên, lấy trung bình cộng\nhai chiều cao,'),(10,'rồi nhân với diện tích đáy.')],
 'p52':[(0,'Giao ba khối trụ, lấy 2 − √2,'),(9,'rồi nhân 8 và nhân r³.')],
 'p55':[(0,'Giọt nước, πa²h/20.')]
}

def stamp(ms):
    h,rem=divmod(ms,3600000)
    m,rem=divmod(rem,60000)
    s,u=divmod(rem,1000)
    return f'{h:02d}:{m:02d}:{s:02d},{u:03d}'

def ticks(s):
    a,b,c,d=map(int,re.split(r'[:,]',s))
    return ((a*60+b)*60+c)*1000+d

def export(base,dest):
    inputs=[]
    for block in re.split(r'\n\n+',base.read_text(encoding='utf-8-sig').strip()):
        i,range_,text=block.split('\n',2)
        t0,t1=[ticks(z) for z in range_.split(' --> ')]
        inputs.append((t0,t1,text))
    timeline=json.loads((work/'build.json').read_text(encoding='utf8'))['scenes']
    output=[]
    for s in timeline:
        name=s['id']
        lo=round(s['start']*1000)
        hi=round((s['start']+s['duration'])*1000)
        if name not in REVISED:
            keep=[r for r in inputs if lo<=r[0]<hi]
            assert keep,name
            output.extend(keep)
            continue
        html=(work/'scenes'/(name+'.html')).read_text(encoding='utf8')
        words=json.JSONDecoder().raw_decode(html.split('window.__TIMING=',1)[1])[0]['words']
        cues=[(lo+round(words[i]['t0']*1000),text) for i,text in REVISED[name]]
        for i,(start,text) in enumerate(cues):
            end=cues[i+1][0]-15 if i+1<len(cues) else hi-25
            output.append((start,end,text))
    for i,(a,b,text) in enumerate(output):
        assert b>a and (i==0 or a>=output[i-1][1]) and b<=313367,(a,b,text)
        assert max(map(len,text.splitlines()))<=40,text
    content='\n\n'.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{text}' for i,(a,b,text) in enumerate(output,1))+'\n'
    assert content.count('V-ACT')==3 and 'Tương truyền' not in content
    dest.write_text(content,encoding='utf8')
    print(len(output), 'captions, min hold', min(b-a for a,b,_ in output))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('dest',type=Path)
    args=parser.parse_args()
    export(args.source,args.dest)
