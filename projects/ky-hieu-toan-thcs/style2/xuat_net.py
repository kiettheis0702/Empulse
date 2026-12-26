"""Lấy đường viền chữ/ký hiệu từ font thành net.js cho khối 3D."""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.basePen import BasePen
class P(BasePen):
    def __init__(s,g):super().__init__(g);s.o=[]
    def _moveTo(s,p):s.o.append(['M',*p])
    def _lineTo(s,p):s.o.append(['L',*p])
    def _curveToOne(s,a,b,c):s.o.append(['C',*a,*b,*c])
    def _closePath(s):s.o.append(['Z'])
def get(f,chs):
    gs=f.getGlyphSet();cm=f.getBestCmap();u=f['head'].unitsPerEm;r={}
    for c in chs:
        p=P(gs);gs[cm[ord(c)]].draw(p);r[c]=[[q[0]]+[round(v/u,4) for v in q[1:]] for q in p.o]
    return r
d=get(TTFont('style2/fonts/LeteSansMath-Bold.otf'),'∪∩∅∈≥≠√π∞±×÷Δ⊥≈')
f=TTFont('style2/fonts/Phudu.ttf');f=inst(f,{'wght':900});d.update(get(f,'40'))
open('style2/net.js','w').write('export const NET='+json.dumps(d,ensure_ascii=True,separators=(',',':')))
