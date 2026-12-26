/* Bộ khung chung cho 3 video HSA 2027. Mọi thứ là hàm của t (giây) để kết xuất lặp lại được. Hướng dẫn: README.md */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const E3=k=>1-(1-k)**3,EB=k=>k<=0?0:k>=1?1:1+2.2*(k-1)**3+1.2*(k-1)**2,EIO=k=>k<.5?4*k**3:1-(-2*k+2)**3/2;
const P=(t,a,d=.4,e=E3)=>e(cl((t-a)/d));                                   // tiến độ 0..1 từ giây a, kéo dài d
const win=(t,a,b,d=.25)=>Math.min(P(t,a,d),1-P(t,b,d));                    // bật ở a, tắt ở b
let TL={};const nz=w=>w.toLowerCase().replace(/[.,!?:;]/g,'');
const L=id=>TL[id]||(()=>{throw Error('không có dòng '+id)})();
/* at('L04','tuần',1,-.1): lúc giọng đọc tới từ thứ n; bỏ từ = đầu dòng. 'hai mươi' = cụm từ */
function at(id,w,n=1,off=0){const l=L(id);if(!w)return l.start+off;const k=w.split(' ').map(nz),W=l.words;for(let i=0;i+k.length<=W.length;i++)if(k.every((x,j)=>nz(W[i+j].w)==x)&&--n==0)return W[i].start+off;throw Error(`không thấy "${w}" trong ${id}`)}
const end=id=>L(id).end;
let F,SC=[],END=0,SFX=[];const sfx=(t,id,g=.5)=>SFX.push({t:+t.toFixed(3),id,g});
const FILM=f=>{F=f};
const st=(e,o)=>{for(const k in o){if(k[0]=='-')e.style.setProperty(k,o[k]);else e.style[k]=o[k]}};
function rise(e,k,dy=26){st(e,{opacity:cl(k*1.4),transform:`translateY(${(1-k)*dy}px)`})}
function H(tag,cls,html,p){const e=document.createElement(tag);e.className=cls;e.innerHTML=html||'';p&&p.append(e);return e}
async function BOOT(){
  for(const l of TIMING.lines)TL[l.id]=l;
  await Promise.all(['800 60px Phudu','700 30px Mont','800 30px Mont'].map(f=>document.fonts.load(f,'ĐỢT Ứ')));
  const S=F.scenes();const last=TIMING.lines.at(-1).end;END=Math.max(last+.9,F.end||0);
  S.forEach((s,i)=>{s.a=i?s.from-.16:0;s.b=i<S.length-1?S[i+1].from-.16:END+1;const r=s.el=H('div','sc '+(s.cls||''),'',$('#stage'));r.id=s.id;
    if(s.kicker)s.k=H('div','kick',`<i></i>${s.kicker}<i></i>`,r);
    if(s.title)s.t=H('div','tit',`<b>${s.title[0]}</b>${s.title[1]||''}`,r);
    if(s.card){const c=s.card;s.c=H('div','card '+(c.tone||'paper'),'',r);s.in=H('div','in',(c.head?`<div class="hd"><b>${c.head}</b><span>${c.note||''}</span></div>`:'')+c.html+(c.foot?`<div class="ft">${c.foot}</div>`:''),s.c);s.bar=H('div','','',s.c);st(s.bar,{position:'absolute',top:0,bottom:0,width:'10px',background:'var(--vang)',zIndex:3});
      s.cr=H('div','crown','',r);st(s.cr,{height:'78px',left:'62px',top:'486px',zIndex:4,filter:'drop-shadow(0 6px 12px rgba(0,0,0,.55))'})}
    s.L=(s.items||[]).map((it,j)=>{const e=H('div','li',it.html,r);e.dataset.n=j+1+'.';e.style.top=(s.liTop||1146)+j*(s.liGap||72)+'px';if(!it.im)sfx(it.at,'pop-organic',.32);return[e,it.at]});
    if(s.html)r.insertAdjacentHTML('beforeend',s.html);
    if(s.build)s.build(r,s);
    if(i){sfx(s.a-.16,'NHIEU',.5);sfx(s.a+.05,'whoosh-fast',.35)}
  });SC=S;
  await Promise.all($$('img').map(i=>i.decode()));await document.fonts.ready;window.ready=true;renderAt(+new URLSearchParams(location.search).get('t')||0);
}
function renderAt(t){
  grid(t,SC.find(s=>t>=s.a&&t<s.b));let nm=0;
  SC.forEach((s,i)=>{const on=t>=s.a&&t<s.b;s.el.style.visibility=on?'visible':'hidden';if(i){const d=t-s.a;nm=Math.max(nm,d<0?cl(1+d/.18):cl(1-d/.34))}
    if(!on)return;const u=t-s.a,first=i==0;
    if(s.k)st(s.k,{opacity:first?1:P(u,.02,.2)});
    if(s.t)st(s.t,{opacity:first?1:P(u,.02,.2),transform:`scale(${first?1:lerp(1.06,1,P(u,0,.45))})`});
    if(s.c){const k=first?1:P(u,.1,.42,EIO),x=(1-k)*886;st(s.in,{clipPath:`inset(0 0 0 ${x}px)`});st(s.bar,{left:x-10+'px',opacity:k<1?1:0});const c=P(u,.38,.5,EB);st(s.cr,{transform:`rotate(${-14+ (1-c)*-50}deg) scale(${c})`,opacity:cl(c*3)})}
    for(const[e,a]of s.L){const k=P(t,a,.32);rise(e,k,22);e.style.setProperty('--g',win(t,a+.08,a+1.1,.3).toFixed(3))}
    for(const h of s.hi||[])for(const e of $$(h[0],s.el)){const g=s.hi.filter(q=>$$(q[0],s.el).includes(e));e.style.setProperty('--h',Math.max(...g.map(q=>win(t,q[1],q[2]??1e9,.22))).toFixed(3))}
    if(s.tick)s.tick(t,s.el,s);
  });noise(t,nm)}
const G=$('#bg').getContext('2d'),VX=482;
function grid(t,s){G.fillStyle='#000';G.fillRect(0,0,1080,1920);
  if(s&&s.glow){const g=G.createRadialGradient(VX,680,40,VX,680,760);g.addColorStop(0,`rgba(120,70,15,${.3*s.glow})`);g.addColorStop(1,'rgba(0,0,0,0)');G.fillStyle=g;G.fillRect(0,0,1080,1920)}
  const hz=545,dr=((t*3.1)%346);G.lineWidth=2.4;
  for(const sd of[0,1]){const Y=y=>sd?1920-y:y,gr=G.createLinearGradient(0,Y(0),0,Y(425));gr.addColorStop(0,'rgba(196,196,200,.5)');gr.addColorStop(.45,'rgba(150,150,158,.3)');gr.addColorStop(1,'rgba(90,90,110,0)');G.strokeStyle=gr;
    for(let i=-9;i<=9;i++){const x=VX+i*346+173-dr;G.beginPath();G.moveTo(x,Y(0));G.lineTo(VX+(x-VX)*(hz-425)/hz,Y(425));G.stroke()}
    const ph=(t*.16)%1;for(let k=0;k<9;k++){const y=hz-hz*Math.pow(1.27,-(k-ph)-0);if(y<0||y>425)continue;G.beginPath();G.moveTo(0,Y(y));G.lineTo(1080,Y(y));G.stroke()}}
}
const NC=$('#noise').getContext('2d'),nb=document.createElement('canvas');nb.width=270;nb.height=640;const nx=nb.getContext('2d');
function noise(t,m){NC.clearRect(0,0,1080,1920);if(m<=.01)return;let r=(Math.round(t*60)*7919+13)>>>0;const rnd=()=>(r=(r*1664525+1013904223)>>>0)/4294967296;
  const d=nx.createImageData(270,640);for(let y=0;y<640;y++){const row=.45+.55*rnd();for(let x=0;x<270;x++){const i=(y*270+x)*4,v=rnd()*235*row;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}}nx.putImageData(d,0,0);
  NC.globalAlpha=.62*m;NC.imageSmoothingEnabled=false;NC.drawImage(nb,0,0,1080,1920);
  const y=600+rnd()*500;NC.globalAlpha=.5*m;NC.fillStyle='#fff';NC.fillRect(0,y,1080,10+rnd()*70*m);NC.globalAlpha=1}
/* cảnh kết: thẻ kênh TikTok. o={id,from,title:[dòng trắng,dòng vàng],follow: giây bấm Follow, tag, note} */
const KENH={ten:'Luyện thi ĐGNL - Empire Team',id:'@dgnl.empireteam',so:[['18','Đã follow'],['101K','Follower'],['1,1Tr','Thích']]};
function CTA(o){sfx(o.follow+.28,'click-mouse-1',.5);sfx(o.follow+.42,'confirm-bright',.3);return{id:o.id||'cta',from:o.from,glow:1,html:`
 <div class="crown gc" style="height:112px;left:473px;top:214px"></div>
 <div class="tit t2" style="top:346px;font-size:86px;line-height:96px">${o.title[0]}<b>${o.title[1]}</b></div>
 <div class="kenh"><div class="t">${KENH.ten}</div><div class="h">${KENH.id}</div>${KENH.so.map((s,i)=>`<div class="s" style="left:${36+i*188}px">${s[0]}<small>${s[1]}</small></div>`).join('')}
 <div class="dau"><div class="crown" style="height:96px;filter:brightness(0) invert(1)"></div></div>
 <div class="nut fl" style="left:36px;width:340px;background:#FE2C55;color:#fff"><span>Follow</span></div><div class="nut" style="left:394px;width:340px;background:#F1F1F2">Tin nhắn</div><div class="nut" style="left:752px;width:92px;background:#F1F1F2">+</div></div>
 <div class="tag mo" style="left:0;width:1080px;top:1050px;text-align:center"><span style="background:var(--vang);color:#141008;border-radius:12px;padding:12px 28px;font:800 42px/52px Mont;display:inline-block">${KENH.id}</span></div>
 <div class="nt mo" style="left:0;width:1080px;top:1146px;text-align:center;font:700 34px/44px Mont">${o.note||''}</div>
 <svg class="tay" viewBox="0 0 64 80" style="width:104px;left:0;top:0;z-index:5;filter:drop-shadow(0 8px 10px rgba(0,0,0,.4))"><path d="M22 4c4 0 7 3 7 7v24l22 5c6 1 9 5 8 11l-4 18c-1 5-4 7-9 7H29c-4 0-7-2-9-5L6 50c-3-5 3-10 8-6l1 1V11c0-4 3-7 7-7z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg>`,
 tick(t,el){const a=this.a,f=o.follow;st($('.gc',el),{transform:`scale(${P(t,a+.15,.5,EB)}) rotate(${Math.sin(t*2)*3}deg)`});rise($('.t2',el),P(t,a+.05,.35));const k=P(t,a+.15,.5);st($('.kenh',el),{opacity:cl(k*2),transform:`translateY(${(1-k)*60}px)`});
  const pr=win(t,f+.25,f+.36,.1),dn=P(t,f+.36,.25),b=$('.fl',el);st(b,{transform:`scale(${1-pr*.07+.04*win(t,f+.4,f+.7,.2)})`,background:dn>.5?'#F1F1F2':'#FE2C55',color:dn>.5?'#111':'#fff'});$('span',b).textContent=dn>.5?'✓ Đã follow':'Follow';
  const m=P(t,f-.45,.7,EIO),q=P(t,f+.75,.4);st($('.tay',el),{opacity:Math.min(m*3,1-q),transform:`translate(${lerp(560,150,m)}px,${lerp(1330,948,m)+q*80}px) scale(${1-pr*.12})`});
  st($('.tag',el),{opacity:P(t,a+.5,.3),transform:`scale(${P(t,a+.5,.45,EB)})`});rise($('.nt',el),P(t,a+.75,.35));if(o.tick)o.tick(t,el)}}}
const INFO=()=>({end:END,sfx:SFX,scenes:SC.map(s=>[s.id,s.a])});
/* mọi cụm chữ đang thấy: [x0,y0,x1,y1,chữ,cảnh,kiểu] để soi.py kiểm */
function HITS(t){renderAt(t);const o=[];for(const s of SC){if(s.el.style.visibility!='visible')continue;const w=document.createTreeWalker(s.el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.data.trim())continue;let e=n.parentElement,op=1,skip=false,clip=null;for(let q=e;q&&q!=document.body;q=q.parentElement){const c=getComputedStyle(q);op*=+c.opacity;if(c.visibility=='hidden'||c.display=='none')skip=true;if(q.dataset.qa=='bo')skip=true}
   if(skip||op<.45)continue;const g=document.createRange();g.selectNodeContents(n);const R=[...g.getClientRects()].filter(r=>r.width>1&&r.height>1);if(!R.length)continue;const x0=Math.min(...R.map(r=>r.left)),x1=Math.max(...R.map(r=>r.right)),y0=Math.min(...R.map(r=>r.top)),y1=Math.max(...R.map(r=>r.bottom)),fs=parseFloat(getComputedStyle(e).fontSize),h=(y1-y0),pad=R.length>1?0:h*.18;
   const box=e.closest('.o,.card,.kenh,.hop');let tr=0;if(box&&box!==e){const b=box.getBoundingClientRect();if(x0<b.left-1||x1>b.right+1||y0+pad<b.top-1||y1-pad>b.bottom+1)tr=1}
   o.push([x0,y0+pad,x1,y1-pad,n.data.trim().slice(0,40),s.id,tr,Math.round(fs*.902)])}}return o}
