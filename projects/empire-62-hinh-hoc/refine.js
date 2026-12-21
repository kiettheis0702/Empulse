// Extra cues only on the selected scenes of the existing fast mix.
(() => {
  if (VG.project.slug !== 'empire-62-hinh-hoc-giong-1-nhanh') return;
  const id = VG.scene.id, root = document.getElementById('root');
  root.classList.add('focused', 's-' + id);
  const one = q => root.querySelector(q);
  const els = q => [...root.querySelectorAll(q)];
  const at = (s, fallback) => VG.timeOf(s) ?? fallback;
  const ease = (t,a,b) => ST.inout((t-a)/(b-a));
  const show = (element, amount) => {element.style.opacity=ST.clamp(amount).toFixed(3)};
  const add = (parent, tag, attrs) => {
    const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
    parent.appendChild(e);return e;
  };
  const helper = (parent, cls, html) => {
    const e=VG.el('div',cls);e.innerHTML=html;parent.appendChild(e);return e;
  };
  const draw = (parent,d,style={}) => add(parent,'path',{d,fill:'none',stroke:'#ffbd51','stroke-width':1.6,class:'proof-path',...style});
  const step = (s,delay) => {
    const e=VG.el('p','math-step'); e.innerHTML=ST.tex(s);
    one('.pci').appendChild(e); e.style.animation='fade-in .25s ease '+delay+'s both';
  };
  const afterFit = fn => {
    const base=window.__setup;
    window.__setup=async()=>{ await base();fn(); };
  };

  if (id==='hook'){
    const wall=one('.wall');
    const header=one('.h1');
    header.innerHTML='HỌC THUỘC <em>TỪNG CÁI?</em>';
    header.style.fontSize='7.65rem';
    const lead=helper(root,'lead62','<strong>62</strong><div>CÔNG THỨC HÌNH HỌC</div>');
    const key=helper(root,'lead-answer','<b>5</b> CÔNG THỨC MẸ <b>→ 56</b> HÌNH<small>6 dạng còn lại học riêng</small>');
    const pivot=at('Học thuộc',2.8), hit=at('Sai cách',4);
    // Keep the original wall and stamp. The wall comes into focus on the question.
    VG.addSeek(t=>{
      const exit=ease(t,pivot-.42,pivot+.05),fall=ease(t,hit-.26,hit);
      const settle=1.10-.10*ST.ease(t/.42);
      lead.style.transform='scale('+(settle+.14*exit)+')';
      show(lead,1-exit);
      show(key,ease(t,.48,.8)*(1-ease(t,pivot-.62,pivot-.35)));
      show(wall,.14+.86*ease(t,pivot-.05,pivot+.17)-.78*fall);
    });
  }

  if (id==='twist'){
    one('.h1').innerHTML='<em>56</em> HÌNH TỪ <em>5</em> CÔNG THỨC MẸ';
    one('.h1').style.fontSize='6.45rem';
    one('.rest').innerHTML='<b>+6</b> dạng đặc biệt học riêng';
    // The tiles have already been introduced in the previous shot.
    one('.wall').setAttribute('data-qa-pass','1');
    els('.mom').forEach((e,i)=>{
      e.querySelector('.lb').textContent=['Tam giác','Hình quạt','Parabol','Simpson','Lát cắt'][i];
    });
  }

  if (id==='m1'||id==='m3'||id==='m5'){
    // Use the extra width of the original figure slot until the list arrives.
    const fig=one('.mfig svg'),kids=one('.kids');
    const times={m1:at('Mười công thức',3.5),m3:at('Năm công thức',4.9),m5:at('Mười khối',4.7)};
    const hold=Math.min(times[id]-.75,VG.duration-2.65);
    kids.style.animation='none';
    els('.kc').forEach((e,i)=>{e.style.animation='up-in .28s ease '+(hold+.047*i)+'s both'});
    VG.addSeek(t=>{
      const k=ease(t,hold-.55,hold);
      fig.style.transform='translateY('+(12*(1-k))+'rem) scale('+(1.91-.91*k)+')';
      show(kids,ease(t,hold-.04,hold+.2));
    });
  }

  if(id==='m3'||id==='p18'){
    const svg=one(id==='m3'?'.mfig svg':'.pf svg');
    const box=draw(svg,'M51.5 846.8V723.8H258.3V846.8',{stroke:'var(--fs)','stroke-dasharray':'4 4','stroke-width':'1.35'});
    const shade=draw(svg,FIGS['17'].items[0].d,{fill:'#F5A524',stroke:'none'});
    svg.insertBefore(shade,svg.querySelector('g'));
    const moment=id==='m3'?at('hai phần ba',3):.3;
    VG.addSeek(t=>{
      show(box,.85*ease(t,.03,.48));
      show(shade,.39*ease(t,moment-.22,moment+.35));
    });
    if(id==='p18')step('S=\\tfrac{2}{3}\\,S_{\\text{chữ nhật}}',.63);
  }

  if(id==='m5'){
    const svg=one('.mfig svg');
    const cuts=add(svg,'g',{});
    const edgeLabel=[...svg.querySelectorAll('text')].find(e=>e.textContent==='s(x)');
    if(edgeLabel) VG.addSeek(t=>{edgeLabel.style.display=t>1.45&&t<4.36?'none':''});
    for(let i=0;i<14;i++){
      const k=(i+1)/15,x=659.9+153.1*k,y=625.6-9.7*k,h=63.9+31.7*k,s=h*.506;
      draw(cuts,'M'+x+' '+y+'v-'+h+'l'+s+' '+(-s*.6)+'v'+h+'Z',
        {stroke:'#9EEBFF','stroke-width':.85,fill:'rgba(83,180,255,.08)'});
    }
    svg.insertBefore(cuts,svg.querySelector('g:nth-last-child(4)'));
    VG.addSeek(t=>[...cuts.children].forEach((e,i)=>{
      show(e,.7*ease(t,1.55+i*.073,1.72+i*.073)*(1-ease(t,3.7,4.35)))
    }));
  }

  if(id==='m4'){
    const rootList=one('.kl'),cells=els('.kc');
    // Two successive groups of twelve in the same panel, in numerical order.
    const pages=[rootList,rootList.cloneNode(false)];
    rootList.parentElement.appendChild(pages[1]);
    pages[1].style.cssText='position:absolute;left:3rem;right:3rem;bottom:2.6rem;';
    const mark=helper(one('.kt'),'page-mark','');
    cells.forEach((e,i)=>{
      pages[Math.floor(i/12)].appendChild(e);
      e.style.animation='none';
      const s=e.querySelector('span');
      const name=s.textContent.replace(/^Khối /,'').replace('Đa diện hai đáy song song','Đa diện hai đáy');
      s.textContent=name[0].toUpperCase()+name.slice(1);
    });
    one('.kt').prepend(mark);
    one('.kids').style.animation='none';
    const cut=at('đáy trên',4.4);
    VG.addSeek(t=>{
      const swap=ease(t,cut-.17,cut+.15);
      show(pages[0],1-ease(t,cut-.24,cut-.04));
      show(pages[1],ease(t,cut-.03,cut+.19));
      mark.textContent=swap<.5?'23 – 34':'35 – 46';
    });
    const svg=one('.mfig svg');
    const faces=[1,5,2].map((ix,i)=>{
      const path=i===2?'M59.6 338.6L205.7 338.6L249.4 304.7L103.3 304.7Z':FIGS['35'].items[ix].d;
      const e=draw(svg,path,{fill:'#FFB22E',stroke:'#FFCB61','stroke-width':2});
      svg.insertBefore(e,svg.querySelector('g'));return e;
    });
    const bottom=at('đáy dưới',2.25),mid=at('bốn lần',3.12),top=at('đáy trên',4.3);
    VG.addSeek(t=>{
      for(const [i,a,b] of [[2,bottom,mid],[1,mid,top],[0,top,top+.92]]){
        show(faces[i],.76*ease(t,a-.06,a+.16)*(1-ease(t,b-.09,b+.08)))
      }
    });
  }

  if(id==='p01'){
    // Group equivalent areas rather than squeezing three fractions onto one line.
    const area=one('.pr.hl'),original=area.innerHTML;
    const simple=ST.tex('\\textcolor{#F5A524}{S=\\tfrac12 ab\\sin C}');
    area.innerHTML=simple;
    const variants=VG.el('p','variants');variants.innerHTML=original;
    area.after(variants);
    one('.pr').innerHTML=ST.tex('S=\\tfrac{ah_a}{2}=\\tfrac{bh_b}{2}=\\tfrac{ch_c}{2}');
    one('.pnote').textContent='r, R là bán kính nội tiếp và ngoại tiếp.';
  }

  if(id==='p04'){
    const svg=one('.pf svg');
    const outline=svg.querySelectorAll('g');
    const base=draw(svg,'M690.9 809.3L794.3 809.3L729.6 738.2Z',{fill:'#2DD4BF55',stroke:'var(--fs)','stroke-width':1.8});
    const copy=draw(svg,base.getAttribute('d'),{fill:'#FFB22E66',stroke:'#FFBC56','stroke-width':1.8});
    const seam=draw(svg,'M794.3 809.3L729.6 738.2',{'stroke-dasharray':'3 3',stroke:'#FDE6B4'});
    const hinge=add(svg,'circle',{cx:761.95,cy:773.75,r:2.3,fill:'#FFF2CF'});
    const turn=at('hai tam giác',1.1);
    // The shared diagonal's midpoint is the centre of an exact half turn.
    VG.addSeek(t=>{
      const f=ease(t,.26,turn+.48),done=ease(t,turn+.47,turn+.78);
      copy.setAttribute('transform','rotate('+(180*f)+' 761.95 773.75)');
      show(copy,ease(t,.22,.42)*(1-.65*done));
      show(base,1-.86*done);show(hinge,1-done);show(seam,done);
      outline.forEach(g=>show(g,done));
    });
    step('2\\times\\dfrac{ah}{2}=ah',turn+.25);
  }

  if(id==='p12'){
    const svg=one('.pf svg'),start=-Math.atan2(38.7,51.7);
    const wedge=draw(svg,'',{stroke:'var(--fs)',fill:'#9675FD66','stroke-width':1.6});
    const ray=draw(svg,'',{stroke:'#FFBD48','stroke-width':2.1});
    const children=[...svg.querySelectorAll('g')];
    const end=at('hình tròn',1.8)+.12;
    VG.addSeek(t=>{
      const k=ease(t,.06,end),angle=Math.PI*(.45+1.54999*k);
      const tip=a=>[154.9+64.6*Math.cos(a),1368.9+64.6*Math.sin(a)].join(' ');
      const p=tip(start+angle);
      wedge.setAttribute('d','M154.9 1368.9 L'+tip(start)+' A64.6 64.6 0 '+(angle>Math.PI?1:0)+' 1 '+p+'Z');
      ray.setAttribute('d','M154.9 1368.9 L'+p);
      const showCircle=ease(t,end-.08,end+.17);
      children.forEach(g=>{g.style.visibility=showCircle>.04?'visible':'hidden';show(g,showCircle)});show(wedge,1-showCircle);show(ray,1-showCircle);
    });
    one('.pfrom').innerHTML=ST.md('Một vòng tròn · $\\alpha=2\\pi$');
  }


  if(id==='p27'){
    const svg=one('.pf svg');
    const cross=draw(svg,FIGS['30'].items[2].d,{fill:'#FFB22E73',stroke:'#FFBD49','stroke-width':3.4});
    // A section halfway up is similar to the base, with sides halved.
    const a=at('mặt cắt',1.8), b=at('một phần tư',2.5);
    const labels=[...svg.querySelectorAll('text')];
    for(const label of labels) if(label.textContent==='h'){label.setAttribute('x','734');label.setAttribute('y','921');}
    VG.addSeek(t=>{
      for(const label of labels) label.style.display=t<b+.14?'none':'';
      const s=1-.5*ease(t,a-.18,b+.13);
      cross.setAttribute('transform','translate(761.5 831.9) scale('+s+') translate(-761.5 -831.9)');
      show(cross,ease(t,.29,.62))
    });
    step('M=\\left(\\frac12\\right)^2 B=\\frac B4',b-.37);
  }
  if(id==='p36'){
    const svg=one('.pf svg'),mid=at('mặt cắt',1.44);
    const radius=svg.querySelector('text');
    radius.setAttribute('y','511');
    VG.addSeek(t=>{radius.style.display=t<mid+.77?'none':''});
    const plane=add(svg,'ellipse',{cx:154.9,fill:'#FFB22E55',stroke:'#FFBD49','stroke-width':1.4});
    svg.insertBefore(plane,svg.querySelector('g:nth-last-child(3)'));
    VG.addSeek(t=>{
      const y=76.7*(1-ease(t,.34,mid+.75)), r=Math.sqrt(77.4**2-y**2);
      plane.setAttribute('cy',539.8-y);plane.setAttribute('rx',r);plane.setAttribute('ry',r*.158);
      show(plane,ease(t,.2,.46)*(1-.5*ease(t,3.8,4.28)));
    });
    step('V=\\dfrac{2R}{6}\\cdot 4\\pi R^2',at('h bằng',2.8)-.22);
  }
  if(id==='p39'){
    const svg=one('.pf svg');
    const h=at('chiều cao',2.6);
    const gauge=svg.querySelector('.mark');
    if(gauge)VG.addSeek(t=>{
      const k=ease(t,h-.28,h+.11)*(1-ease(t,h+.65,h+1));
      gauge.style.strokeWidth=(2+2.1*k)+'px';
      gauge.style.filter='drop-shadow(0 0 '+(2*k)+'px #ffb22e)';
    });
    one('.pfrom').textContent='Hai lỗ khoan khác nhau, cùng h thì sao?';
    step('\\text{Cùng } h\\quad\\Longrightarrow\\quad V_1=V_2',h+.18);
  }
  if(id==='p59'){
    const cells=els('.g4c');
    const times=['mười hai mặt đều','hai mươi mặt','bát diện','mười hai mặt hình'].map((s,i)=>at(s,[1.1,2,2.9,3.8][i]));
    VG.addSeek(t=>cells.forEach((e,i)=>{
      e.classList.toggle('active',t>=times[i]-.1 && t<(i===3?at('Chỉ cần tra',5.1):times[i+1]-.1))
    }));
    // The original symbols use inline fractions. A little extra space is needed at 320 px.
    afterFit(()=>cells.forEach(e=>{
      const fx=e.querySelector('.g4x .katex');ST.fitText(fx,e.clientWidth-2.4*ST.remPx());
    }));
  }
  if(id==='luu10'){
    const cards=els('.cbig');
    const first=cards[0];
    first.querySelectorAll('.cl').forEach((e,i)=>{e.innerHTML=['<em>10 HÌNH</em> ĐẦU','CHUNG MẤY','CÔNG THỨC MẸ?'][i]});
    first.querySelector('.cs').innerHTML='Đều bắt đầu từ <b>diện tích tam giác</b>.';
    const ans=first.querySelector('.cs');
    VG.addSeek(t=>show(ans,ease(t,1.57,1.92)));
  }
  if(id==='l1'){
    const last=els('.cbig').at(-1);
    last.querySelectorAll('.cl').forEach((e,i)=>{e.innerHTML=['<em>KHỐI CHÓP</em>','VÀ KHỐI CẦU','CÓ GÌ CHUNG?'][i]});
    last.querySelector('.cs').textContent='Thử đoán trước khi sang công thức mẹ số 4.';
    const e=one('.cic');e.replaceChildren();e.classList.add('duo');
    const p=ST.figure(e,'30','mfig',[250,245,1.3]);
    const r=ST.figure(e,'37','mfig',[245,245,1.4]);
    for(const f of [p,r]){
      f.gLab.replaceChildren();
      Object.assign(f.wrap.style,{position:'static',width:'26rem',height:'26rem'});
      ST.drawFigure(f,.02,.76);
    }
  }
  if(id==='dacbiet'){
    const more=one('.cbig .cs');
    more.innerHTML='Bạn nhớ được <b>mấy dạng</b>?';
    const next=helper(root,'prompt','Dừng hình để <b>tự kiểm tra</b> trước khi xem đáp án.');
    VG.addSeek(t=>show(next,ease(t,1.02,1.32)));
  }
})();

