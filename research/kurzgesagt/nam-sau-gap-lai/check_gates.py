"""Hide only drawn gates 2 and 3 in memory. Keep the same camera, scene and clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import numpy as np
import json
root=Path(__file__).resolve().parents[3]
src=(root/'projects/nam-sau-gap-lai/film.js').read_text(encoding='utf8')
mark='let u=S(37.28+j*.31,37.66+j*.31),x=gates[j];'
assert src.count(mark)==1
modified=src.replace(mark,'if(window.hideTwo && j>0)continue;'+mark)
entry=(root/'work/nam-sau-gap-lai/scenes/wish.html').as_uri()
times=[n/60 for n in range(2220,2341)]
def render(b,code):
    page=b.new_page(viewport={'width':1920,'height':1080})
    page.goto(entry)
    doc=(root/'work/nam-sau-gap-lai/scenes/wish.html').read_text(encoding='utf-8')
    uri=(root/'projects/nam-sau-gap-lai/film.js').as_uri()
    tag='<script src='+chr(34)+uri+chr(34)+'></script>'
    assert tag in doc
    page.set_content(doc.replace(tag,'<script>'+code+'</script>'))
    page.wait_for_function('window.__vgReady===true')
    page.evaluate('async()=>await document.fonts.ready')
    return page
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,channel='chrome',args=['--disable-accelerated-2d-canvas'])
    page=render(b,modified)
    counts=page.evaluate("""times=>{
      const ctx=document.querySelector('canvas').getContext('2d');
      function snapshot(t,hide){
        window.hideTwo=hide; window.redraw(t);
        return new Uint32Array(ctx.getImageData(240,570,1440,320).data.buffer);
      }
      return times.map(t=>{
        const a=snapshot(t,false),b=snapshot(t,true),a2=snapshot(t,false);
        let inside=0,other=0,output=0,control=0;
        for(let i=0;i<a.length;i++){
          if(a[i]!==a2[i])control++;
          if(a[i]===b[i])continue;
          const x=i%1440+240;
          if(Math.abs(x-974)<64||Math.abs(x-1318)<64)inside++;
          else other++;
          if(x>=1400)output++;
        }
        return [inside,other,output,control];
      })
    }""",times)
    b.close()
counts=np.array(counts)
report=dict(control_frames_with_difference=int((counts[:,3]>0).sum()),first_s=times[0],last_s=times[-1],n=len(times),track_rect_xywh=[240,570,1440,320],gate_centres_x=[974,1318],exclude_if_abs_dx_lt=64,output_from_x=1400,frames_with_gate_difference=int((counts[:,0]>0).sum()),frames_with_difference_elsewhere=int((counts[:,1]>0).sum()),frames_with_difference_at_output=int((counts[:,2]>0).sum()))
print(report)
Path(__file__).with_name('check_gates.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
assert (counts[:,0]>0).all() and not counts[:,1:].any()
