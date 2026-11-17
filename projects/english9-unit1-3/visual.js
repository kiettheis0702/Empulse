/* English grammar film. Every visual state is a pure function of scene and time. */
(() => {
  'use strict';
  const D = window.ENGLISH_DATA;
  if (!D || !D.scenes.length) throw new Error('Thiếu dữ liệu storyboard');
  const base = new URL('.', document.currentScript.src);
  const film = document.getElementById('film');
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = (t, a = 0, d = .6) => {const p = clamp((t-a)/d);return p*p*(3-2*p);};
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const e = (tag, cls, html, parent = film, text = false) => {
    const n = document.createElement(tag); n.className = cls;
    n.innerHTML = html; if(text)n.dataset.text = '1'; parent.appendChild(n); return n;
  };
  const show = (n,p) => n.style.opacity = clamp(p).toFixed(4);
  const reveal = (n,t,a=.1,d=.55,dy=22) => {const p=smooth(t,a,d);show(n,p);n.style.transform=`translateY(${dy*(1-p)}px)`;};
  const emphasis = (text, terms) => {
    let out=esc(text);
    for (const term of [...terms].sort((a,b)=>b.length-a.length)) {
      const safe=esc(term).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      out=out.replace(new RegExp(`(${safe})`,'gi'),'<mark>$1</mark>');
    }return out;
  };
  e('div','backdrop','');
  const grid=e('div','grid','');e('div','orb','');
  e('div','brand',`<svg viewBox="102 765 294 246" aria-hidden="true">${D.crownPaths.map(d=>`<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`).join('')}</svg><span data-text="1">EMPIRE</span>`);
  e('div','edition','ÔN GỌN',film,true);
  const track=e('div','chapter-track',D.chapters.map(()=>'<span><i></i></span>').join(''));
  const root=e('section','scene','');
  const safe=e('div','safe-overlay','');
  let current=-1, state=null;
  let cursor=0;
  D.scenes.forEach(s=>{s.start=cursor;cursor+=s.duration;});
  const duration=cursor;

  function sticker(key, mode) {
    const a=D.assets[key];if(!a)throw new Error(`Sticker missing: ${key}`);
    const [x0,y0,x1,y1]=a.box, [iw,ih]=a.size;
    let w=key==='desk'?185:key==='score'?150:key==='study'?185:100;
    let x=700, bottom=1295;
    if(mode==='hook'){w=300;x=340;bottom=1280;}
    if(mode==='outro'){w=150;x=667;bottom=1290;}
    const scale=w/(x1-x0),h=(y1-y0)*scale;
    const box=e('div','sticker','',root);box.dataset.art='sticker';
    Object.assign(box.style,{left:`${x}px`,top:`${bottom-h}px`,width:`${w}px`,height:`${h}px`});
    const img=document.createElement('img');img.src=new URL(a.path,base).href;img.alt='';img.decoding='sync';
    Object.assign(img.style,{left:`${-x0*scale}px`,top:`${-y0*scale}px`,width:`${iw*scale}px`,height:`${ih*scale}px`});
    box.appendChild(img);return box;
  }

  function diagram(kind) {
    const sv = inner => `<svg viewBox="0 0 400 180" fill="none" stroke="#c9f46b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
    const scenes={
      look:'<rect x="170" y="18" width="190" height="120" rx="8" fill="#164c39"/><path d="M190 47h95M190 74h143M190 101h70" stroke="#a9c9b9"/><path d="M15 80Q70 10 125 80Q70 150 15 80Z"/><circle class="pupil" cx="74" cy="80" r="15" fill="#c9f46b"/><path class="beam" d="M125 80L175 80" stroke-dasharray="5 12"/>',
      clock:'<circle cx="112" cy="90" r="65" fill="#164c39"/><path d="M72 14l-20 20M152 14l20 20M72 148l-12 15M152 148l12 15"/><g class="hands"><path d="M112 90V50M112 90h35"/></g><g class="sun"><circle cx="285" cy="87" r="31" fill="#c9f46b"/><path d="M285 27v-10M285 147v10M225 87h-10M345 87h10M244 46l-8-8M326 46l8-8"/></g>',
      speaker:'<path d="M35 65h40l55-38v126l-55-38H35Z" fill="#164c39"/><g class="waves"><path d="M160 57q30 33 0 66M191 31q52 59 0 118M222 12q75 78 0 156"/></g><path d="M320 30v110M295 115l25 25 25-25" stroke="#a9c9b9"/>',
      car:'<g class="car-body"><path d="M30 115V75l50-8 30-36h110l40 36 60 15v33Z" fill="#164c39"/><path d="M100 67h128l-23-22h-85Z"/><circle cx="90" cy="119" r="25" fill="#0b2f24"/><circle cx="260" cy="119" r="25" fill="#0b2f24"/></g><g class="break-mark" stroke="#ffc29e"><path d="M350 28v42"/><circle cx="350" cy="87" r="2" fill="#ffc29e"/></g>',
      steps:'<path d="M25 150h75v-35h75V80h75V45h95" stroke="#a9c9b9"/><path class="climb" d="M32 125L320 15"/><path d="M288 13l32 2-22 27"/>',
      health:'<path d="M135 118V35a22 22 0 0 1 44 0v83a38 38 0 1 1-44 0Z" fill="#164c39"/><path class="mercury" d="M157 140V60" stroke="#ffc29e" stroke-width="14"/><circle cx="157" cy="142" r="18" fill="#ffc29e" stroke="#ffc29e"/><path d="M250 60h70M285 25v70" stroke="#a9c9b9"/>',
      friends:'<circle cx="90" cy="47" r="25" fill="#164c39"/><path d="M40 151v-40q0-35 50-35t50 35v40"/><circle cx="280" cy="47" r="25" fill="#164c39"/><path d="M230 151v-40q0-35 50-35t50 35v40"/><path class="friend-line" d="M145 104Q186 140 226 104" stroke="#a9c9b9"/>',
      sugar:'<g class="sugar-a"><path d="M35 50l45-24 45 24v58l-45 24-45-24Z" fill="#164c39"/><path d="M35 50l45 25 45-25M80 75v57"/></g><g class="sugar-b"><path d="M145 50l45-24 45 24v58l-45 24-45-24Z" fill="#164c39"/><path d="M145 50l45 25 45-25M190 75v57"/></g><g class="sugar-c"><path d="M255 50l45-24 45 24v58l-45 24-45-24Z" fill="#164c39"/><path d="M255 50l45 25 45-25M300 75v57"/></g>'
    };
    const box=e('div','diagram',sv(scenes[kind]||scenes.look),root);box.dataset.art='illustration';return box;
  }

  function mount(i) {
    current=i;root.replaceChildren();
    const s=D.scenes[i];const st={s,items:[]};
    st.eyebrow=e('div','eyebrow',esc(s.eyebrow),root,true);
    const titleLines=s.title.split('\n');
    st.title=e('h1',`title ${s.type==='hook'?'hook-title':''}`,titleLines.map((l,j)=>`<span class="${j===titleLines.length-1?'accent':''}">${esc(l)}</span>`).join('<br>'),root,true);
    if(s.type==='phrasal' && s.title.length>14)st.title.style.fontSize='64px';
    st.sticker=sticker(s.sticker,s.type);
    st.caption=e('p','caption',esc(s.caption),root,true);
    if(s.type==='hook'){
      st.unit=e('p','hook-unit','UNIT 1–3',root,true);
      st.list=e('div','hook-list',D.chapters.map((c,j)=>`<span data-text="1">${String(j+1).padStart(2,'0')} ${esc(c)}</span>`).join(''),root);
      st.items=[...st.list.children];
    }else if(s.type==='wh'){
      const c=e('div','content','',root);st.prefix=e('p','prefix',esc(s.prefix),c,true);
      const row=e('div','word-row','',c);
      st.tokens=s.tokens.map((w,j)=>{const slot=e('div','word-slot','',row);return {word:e('div','word',esc(w),slot,true),label:e('div','word-label',esc(s.labels[j]),slot,true)};});
      st.suffix=e('p','suffix',esc(s.suffix),c,true);
      st.translation=e('p','translation',esc(s.translation),root,true);
      st.takeaway=e('p','takeaway',esc(s.takeaway),root,true);
    }else if(s.type==='toolkit'){
      st.toolLabel=e('p','tool-label','TỪ ĐỂ HỎI',root,true);
      st.q=e('div','chips',s.questions.map(w=>`<div class="chip" data-text="1">${esc(w)}</div>`).join(''),root);
      st.v=e('div','chips',s.verbs.map(w=>`<div class="chip" data-text="1">${esc(w)}</div>`).join(''),root);
      st.note=e('p','formula-note','S + V + (O) + wh-word + to V',root,true);
    }else if(s.type==='warning'){
      st.bad=e('div',`bad ${s.bad.length>18?'long':''}`,esc(s.bad),root,true);
      st.strike=e('div','strike','',root);
      st.strike.style.width=(s.bad.length>18?730:400)+'px';
      st.good=e('div','good',esc(s.good),root,true);
      st.takeaway=e('p','takeaway',esc(s.takeaway),root,true);
    }else if(s.type==='double'){
      const c=e('div','content','',root);
      st.items=s.lines.map(l=>e('p','double-line',emphasis(l,s.highlights),c,true));
      st.bars=e('div','bars','<div><i></i></div><div><i></i></div>',root);
      st.translation=e('p','translation',esc(s.translation),root,true);
      st.takeaway=e('p','takeaway','Càng… càng…',root,true);
    }else if(s.type==='pairs'){
      const c=e('div','pairs','',root);st.items=s.pairs.map(pair=>e('div','pair',`<span data-text="1">${esc(pair[0])}</span><i aria-hidden="true">→</i><span data-text="1">${esc(pair[1])}</span>`,c));
      st.takeaway=e('p','takeaway','Không thêm er\ncho các từ này'.replace('\n','<br>'),root,true);
    }else if(s.type==='phrasal'){
      st.meaning=e('p','meaning',esc(s.meaning),root,true);
      const phrase={'pv-break-down':'broke down','pv-come-down':'came down with','pv-turn-down':'turned down','pv-hang-out':'hang out'}[s.id]||s.title;
      st.example=e('p','example phrasal-example',emphasis(s.example,[phrase]),root,true);
      st.translation=e('p','translation phrasal-translation',esc(s.translation),root,true);
      st.diagram=diagram(s.illustration);
    }else if(['conditional','unless','order'].includes(s.type)){
      st.a=e('p','clause clause-a','',root,true);st.b=e('p','clause clause-b','',root,true);
      st.arrow=e('div','bridge-arrow','↓',root);
      st.label=e('p','clause-label','',root,true);
      if(s.type==='conditional'){
        st.a.innerHTML=emphasis(s.clauses[0],['rains']);st.b.innerHTML=emphasis(s.clauses[1],['will stay']);
        st.label.innerHTML='ĐIỀU KIỆN <span style="color:#c9f46b">→</span> KẾT QUẢ<br>Hiện tại đơn <span style="color:#c9f46b">→</span> modal + V';
      }else if(s.type==='unless'){
        st.label.innerHTML='Unless = If… not';
      }else{
        st.a.innerHTML='If it rains<span class="comma">,</span>';st.b.innerHTML='we will stay at home.';
        st.label.innerHTML='If đứng sau → bỏ dấu phẩy';
      }
    }else if(s.type==='modal'){
      st.meaning=e('p','meaning',esc(s.meaning),root,true);
      st.usage=e('p','usage',esc(s.usage),root,true);
      st.example=e('p','example modal-example',emphasis(s.example,[s.highlight]),root,true);
      st.rail=e('div','modal-rail',['will','can','must','may','should','might'].map(v=>`<span class="${v===s.title?'active':''}" data-text="1">${v}</span>`).join(''),root);
    }else if(s.type==='recap'||s.type==='outro'){
      const c=e('div',`recap-list ${s.type==='outro'?'outro-list':''}`,'',root);
      st.items=s.items.map(([num,title,note])=>e('div','recap-row',`<div class="recap-num" data-text="1">${esc(num)}</div><div><h2 data-text="1">${esc(title)}</h2><p data-text="1">${esc(note)}</p></div>`,c));
    }else{
      st.fallback=e('p','example',esc(s.narration),root,true);
    }
    state=st;
  }

  function frame(i,t,actualDuration=null,timing=null) {
    if(current!==i)mount(i);
    const st=state,s=st.s;
    const dur=actualDuration||s.duration;
    const u=clamp(t/dur), q=u*s.duration;
    const end=1-smooth(t,dur-.22,.22);
    show(root,end);
    grid.style.transform=`translateY(${Math.sin((s.start+t)*.1)*18}px)`;
    [...track.querySelectorAll('i')].forEach((n,j)=>n.style.width=`${s.chapter===0?100:j<s.chapter-1?100:j===s.chapter-1?u*100:0}%`);
    if(s.type==='hook'){show(st.title,1);st.title.style.transform='none';}else reveal(st.title,t,0,.45,15);
    reveal(st.eyebrow,t,0,.4,8);
    const pin=s.type==='hook'?.65:.25, entrance=smooth(t,pin,.65);
    const bob=Math.sin((s.start+t)*1.7)*2.2;
    show(st.sticker,entrance);st.sticker.style.transform=`translateY(${(1-entrance)*26+bob}px) rotate(${Math.sin((s.start+t)*.8)*.65}deg) scale(${.97+.03*entrance})`;
    reveal(st.caption,t,.25,.5,8);
    if(timing?.cues?.length){const c=timing.cues.find(c=>t>=c.t0&&t<c.t1);st.caption.textContent=c?c.words.map(w=>w.text).join(' '):'';}
    if(s.type==='hook'){
      reveal(st.unit,q,.1,.55,12);st.items.forEach((n,j)=>reveal(n,q,.3+j*.13,.6,18));
    }else if(s.type==='wh'){
      reveal(st.prefix,q,.25,.65,18);
      st.tokens.forEach(({word,label},j)=>{
        const p=smooth(q,1+j*.6,.8);show(word,p);
        const join=smooth(q,3.6,1.0);
        word.style.transform=`translate(${(1-join)*(2-j)*15}px,${-30*(1-p)}px) scale(${.92+.08*p})`;
        reveal(label,q,4.3+j*.15,.55,10);
      });
      reveal(st.suffix,q,3.0,.7,14);reveal(st.translation,q,5.0,.65,14);reveal(st.takeaway,q,s.duration*.56,.6,12);
    }else if(s.type==='toolkit'){
      const flip=s.duration*.43, a=1-smooth(q,flip-.3,.3),b=smooth(q,flip,.4);
      show(st.q,a);show(st.v,b);st.toolLabel.textContent=q<flip?'TỪ ĐỂ HỎI':'ĐỘNG TỪ THƯỜNG ĐI TRƯỚC';
      [...st.q.children].forEach((n,j)=>reveal(n,q,.4+j*.16,.55,16));
      [...st.v.children].forEach((n,j)=>reveal(n,q,flip+.1+j*.09,.4,12));
      reveal(st.note,q,.7,.6,10);
    }else if(s.type==='warning'){
      reveal(st.bad,q,.1,.6,16);show(st.strike,smooth(q,1.1,.5));st.strike.style.transform=`scaleX(${smooth(q,1.1,.6)})`;
      reveal(st.good,q,2.0,.7,20);reveal(st.takeaway,q,3,.6,12);
    }else if(s.type==='double'){
      st.items.forEach((n,j)=>reveal(n,q,.3+j*.7,.65,16));
      [...st.bars.querySelectorAll('i')].forEach((n,j)=>n.style.width=`${22+72*smooth(q,2+j*.3,4)}%`);
      reveal(st.translation,q,4.4,.7,12);reveal(st.takeaway,q,6,.6,10);
    }else if(s.type==='pairs'){
      st.items.forEach((n,j)=>{reveal(n,q,.3+j*1.35,.6,18);const dest=n.lastElementChild;show(dest,smooth(q,.9+j*1.35,.5));});
      reveal(st.takeaway,q,6.7,.6,14);
    }else if(s.type==='phrasal'){
      reveal(st.meaning,q,.15,.6,15);reveal(st.example,q,1.0,.75,20);reveal(st.translation,q,2.2,.65,10);reveal(st.diagram,q,.4,.6,10);
      const svg=st.diagram;
      const set=(sel,attr,value)=>{const n=svg.querySelector(sel);if(n)n.setAttribute(attr,value);};
      set('.pupil','cx',70+12*smooth(q,.5,2));
      set('.hands','transform',`rotate(${25*(1-smooth(q,.8,2))} 112 90)`);
      set('.sun','transform',`translate(0 ${25*(1-smooth(q,.5,2))})`);
      set('.waves','opacity',1-.85*smooth(q,1.2,2));
      set('.car-body','transform',`translate(${Math.sin(q*20)*(1-smooth(q,2,1))*3} 0)`);
      set('.break-mark','opacity',smooth(q,.8,.5));
      set('.climb','stroke-dasharray','310');set('.climb','stroke-dashoffset',310*(1-smooth(q,.3,3)));
      set('.mercury','d',`M157 140V${120-65*smooth(q,.5,2)}`);
      set('.friend-line','opacity',smooth(q,.5,1));
      set('.sugar-b','opacity',1-.9*smooth(q,1,1));set('.sugar-c','opacity',1-.9*smooth(q,2,1));
    }else if(s.type==='conditional'){
      reveal(st.a,q,.2,.7,12);reveal(st.arrow,q,1.1,.6,12);reveal(st.b,q,2,.7,12);reveal(st.label,q,4,.7,10);
    }else if(s.type==='unless'){
      const second=q>=s.duration*.5;st.a.innerHTML=emphasis((second?s.rewrite:s.clauses)[0],[second?"don't":'Unless']);st.b.textContent=s.clauses[1];
      reveal(st.a,q,.2,.7,12);reveal(st.b,q,1,.7,12);show(st.arrow,1);reveal(st.label,q,3,.7,10);
    }else if(s.type==='order'){
      const p=smooth(q,2,1.8), swapped=p>=.5, visibility=swapped?smooth(p,.58,.42):1-smooth(p,0,.42);
      show(st.a,visibility);show(st.b,visibility);st.a.style.transform=`translate(${(swapped?1-p:-p)*65}px,${swapped?176:0}px)`;st.b.style.transform=`translate(${(swapped?1-p:-p)*65}px,${swapped?-176:0}px)`;
      st.a.innerHTML=swapped?'if it rains.':'If it rains<span class="comma">,</span>';st.b.textContent=swapped?'We will stay at home':'we will stay at home.';
      const comma=st.a.querySelector('.comma');if(comma)show(comma,1-p);
      show(st.arrow,1-p);reveal(st.label,q,4,.6,12);
    }else if(s.type==='modal'){
      reveal(st.meaning,q,.1,.6,12);reveal(st.usage,q,.5,.6,12);reveal(st.example,q,1.1,.7,18);reveal(st.rail,q,2.0,.6,10);
    }else if(s.type==='recap'||s.type==='outro'){
      st.items.forEach((n,j)=>reveal(n,q,.2+j*.6,.65,16));
    }
    film.dataset.scene=s.id;film.dataset.time=t.toFixed(3);
  }

  function indexAt(t){return Math.max(0,D.scenes.findIndex(s=>t<s.start+s.duration));}
  function seek(t){t=Math.max(0,Math.min(duration-.0001,t));const i=indexAt(t);frame(i,t-D.scenes[i].start);return {id:D.scenes[i].id,index:i,time:t};}
  function audit(){
    const scale=film.getBoundingClientRect().width/1080;
    const fb=film.getBoundingClientRect();
    const visible=n=>{for(let p=n;p&&p!==film;p=p.parentElement){const cs=getComputedStyle(p);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.06)return false;}return true;};
    const box=n=>{const r=n.getBoundingClientRect();return {x:(r.left-fb.left)/scale,y:(r.top-fb.top)/scale,r:(r.right-fb.left)/scale,b:(r.bottom-fb.top)/scale};};
    const texts=[...film.querySelectorAll('[data-text]')].filter(n=>visible(n)&&n.textContent.trim()).map(n=>({kind:'text',text:n.textContent.slice(0,90),...box(n)}));
    const arts=[...film.querySelectorAll('[data-art]')].filter(visible).map(n=>({kind:'art',text:n.dataset.art,...box(n)}));
    const issues=[];
    for(const b of [...texts,...arts])if(b.x<95||b.y<199||b.r>901||b.b>1441)issues.push({type:'safezone',...b});
    const overlap=(a,b)=>Math.min(a.r,b.r)-Math.max(a.x,b.x)>2&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>2;
    for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++)if(overlap(texts[i],texts[j]))issues.push({type:'text-text',a:texts[i].text,b:texts[j].text});
    for(const a of texts)for(const b of arts)if(overlap(a,b))issues.push({type:'text-art',a:a.text,b:b.text});
    return {scene:film.dataset.scene,time:film.dataset.time,issues,texts,arts};
  }
  const ready=Promise.all([400,600,700,800,900].map(w=>document.fonts.load(`${w} 32px EnglishReview`))).then(()=>document.fonts.ready).then(async()=>{
    await Promise.all(Object.values(D.assets).map(a=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=()=>reject(new Error('Missing '+a.path));img.src=new URL(a.path,base).href;})));
    if(!window.VG){seek(0);window.__vgReady=true;}return true;
  });
  window.EnglishFilm={data:D,duration,seek,frame,indexAt,audit,ready};
  if(!window.VG)window.__seek=seek;
  if(window.VG){
    window.__setup=()=>ready;
    VG.subtitles=false;const i=D.scenes.findIndex(s=>s.id===VG.scene.id);if(i<0)throw new Error('Unknown scene '+VG.scene.id);
    VG.addSeek(t=>frame(i,t,VG.duration,VG.timing));
  }else seek(0);
})();
