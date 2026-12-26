// TỆP SINH TỰ ĐỘNG bởi kz.py. Sửa trong src/, không sửa ở đây.
(()=>{
// ==== kit/00-core.js
// KZ kit: bộ vẽ Canvas 2D 1920×1080 cho kênh giải thích. Mọi hình là hàm thuần của thời gian.
// Tệp film.js của từng video = kit/*.js + src/*.js, do kz.py ghép lại. KHÔNG sửa film.js bằng tay.
'use strict';
const W=1920,H=1080,PI=Math.PI,TAU=PI*2,{cos,sin,abs,pow,sqrt,min,max,floor,atan2,hypot,exp,round}=Math;
let g=null,T=0;                       // g = context đang vẽ, T = thời gian toàn phim (giây)
const KZ=window.KZ={texts:[],errors:[],check:false,scenes:{},trans:{},order:[]};
// ---------- số học ----------
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,frac=x=>x-floor(x);
const rand=i=>frac(sin(i*127.1+311.7)*43758.5453);              // ngẫu nhiên cố định theo số hạt giống
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const outCubic=x=>1-pow(1-clamp(x),3),inCubic=x=>pow(clamp(x),3),inOut=x=>(x=clamp(x),x<.5?4*x*x*x:1-pow(-2*x+2,3)/2);
const outBack=x=>{x=clamp(x)-1;return x<=-1?0:max(0,1+2.2*x*x*x+1.2*x*x)};      // vượt nhẹ rồi về
const elastic=x=>x<=0?0:x>=1?1:pow(2,-9*x)*sin((x*8-.75)*TAU/3)+1;
const seg=(t,a,b,e=smooth)=>e((t-a)/(b-a));                     // 0→1 khi t đi từ a tới b
const bump=(t,a,b,c,d)=>seg(t,a,b)-seg(t,c,d);                  // lên ở a-b, xuống ở c-d
const wob=(t,f=1,p=0)=>sin(t*f*TAU+p);
const mix=(a,b,k)=>{const p=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
  const A=p(a),B=p(b);k=clamp(k);return'#'+A.map((v,i)=>round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
const _hex6=c=>c.length<6?'#'+[...c.slice(1,4)].map(x=>x+x).join(''):c.slice(0,7);
const alpha=(c,a)=>_hex6(c)+round(clamp(a)*255).toString(16).padStart(2,'0');
const dark=(c,k=.3)=>mix(c,'#12062e',k),lite=(c,k=.3)=>mix(c,'#ffffff',k);
// ---------- khung vẽ ----------
const save=()=>g.save(),done=()=>g.restore(),fade=a=>{g.globalAlpha*=clamp(a)};
function at(x,y,r=0,sx=1,sy=sx){g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(sx||1e-4,sy||1e-4)}   // nhớ done()
function camera(x,y,k=1,r=0){g.save();g.translate(W/2,H/2);if(r)g.rotate(r);g.scale(k,k);g.translate(-x,-y)}   // nhìn vào (x,y), phóng k; nhớ done()
const shake=(a,t=T)=>[a*(sin(t*47)+sin(t*31.7+1))*.5,a*(cos(t*41)+sin(t*29.3+2))*.5];
function clip(pathFn,drawFn){g.save();g.beginPath();pathFn();g.clip();drawFn();g.restore()}
// ---------- màu ----------
const stops=(p,c)=>{c.forEach((s,i)=>Array.isArray(s)?p.addColorStop(s[0],s[1]):p.addColorStop(c.length<2?0:i/(c.length-1),s));return p};
const vgrad=(y0,y1,...c)=>stops(g.createLinearGradient(0,y0,0,y1),c),hgrad=(x0,x1,...c)=>stops(g.createLinearGradient(x0,0,x1,0),c);
const lgrad=(x0,y0,x1,y1,...c)=>stops(g.createLinearGradient(x0,y0,x1,y1),c),rgrad=(x,y,r0,r1,...c)=>stops(g.createRadialGradient(x,y,max(0,r0),x,y,max(.01,r1)),c);
// ---------- hình cơ bản (c = màu tô hoặc gradient) ----------
const fill=c=>{g.fillStyle=c;g.fill()},pen=(c,w=4)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const bg=(...c)=>{g.fillStyle=c.length>1?vgrad(0,H,...c):c[0];g.fillRect(-W,-H,W*3,H*3)};
function box(x,y,w,h,c,r=0){if(!r){g.fillStyle=c;g.fillRect(x,y,w,h)}else{g.beginPath();g.roundRect(x,y,w,h,r);fill(c)}}
function dot(x,y,r,c){if(r<=0)return;g.beginPath();g.arc(x,y,r,0,TAU);fill(c)}
function oval(x,y,a,b,c,r=0){if(a<=0||b<=0)return;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);fill(c)}
function ring(x,y,r,c,w=4,a=0,b=TAU){if(r<=0)return;g.beginPath();g.arc(x,y,r,a,b);pen(c,w)}
function line(x,y,u,v,c,w=4){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);pen(c,w)}
function curve(x,y,i,j,u,v,c,w=4){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(i,j,u,v);pen(c,w)}
function poly(pts,c,w=0,close=true){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();w?pen(c,w):fill(c)}
const _paths=new Map(),P=d=>{if(_paths.size>3000)_paths.clear();if(!_paths.has(d))_paths.set(d,new Path2D(d));return _paths.get(d)};
function path(d,c,w=0){if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(P(d))}else{g.fillStyle=c;g.fill(P(d))}}   // d = chuỗi path SVG
function smoothPts(pts,close=true){const n=pts.length;g.beginPath();if(close){let a=pts[n-1],b=pts[0];g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);
  for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.closePath()}
  else{g.moveTo(...pts[0]);for(let i=1;i<n-1;i++){const p=pts[i],q=pts[i+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.lineTo(...pts[n-1])}}
function blobPts(x,y,r,{n=12,amp=.08,seed=1,t=T,sp=.6,sy=1}={}){const o=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=r*(1+amp*sin(a*2+seed+t*sp*TAU*.5)+amp*.7*sin(a*3+seed*2.3-t*sp*TAU*.35)+amp*.6*(rand(seed*13+i)-.5));o.push([x+cos(a)*k,y+sin(a)*k*sy])}return o}
function blob(x,y,r,c,o={}){smoothPts(blobPts(x,y,r,o));fill(c)}                                   // khối mềm nhúc nhích
function glow(x,y,r,c,a=1){if(r<=0||a<=0)return;dot(x,y,r,rgrad(x,y,0,r,alpha(c,a),alpha(c,a*.42),alpha(c,0)))}   // quầng sáng
function softShadow(x,y,rx,ry,a=.3){g.save();g.translate(x,y);g.scale(1,ry/rx);dot(0,0,rx,rgrad(0,0,0,rx,alpha('#0b0322',a),alpha('#0b0322',a*.6),alpha('#0b0322',0)));g.restore()}
function shine(x,y,r,a=.5){g.save();fade(a);oval(x-r*.36,y-r*.46,r*.24,r*.14,'#ffffff',-.6);dot(x-r*.62,y-r*.12,r*.07,'#ffffff');g.restore()}
function quad(a,b,c,p){const q=1-p;return[q*q*a[0]+2*q*p*b[0]+p*p*c[0],q*q*a[1]+2*q*p*b[1]+p*p*c[1]]}                 // điểm trên đường cong
// ---------- lớp tĩnh lưu sẵn: chỉ vẽ một lần, dùng lại mỗi khung. Dùng cho nền nhiều chi tiết ----------
const _layers=new Map();
function layer(key,w,h,draw){if(!_layers.has(key)){const c=document.createElement('canvas');c.width=w;c.height=h;const keep=g,ck=KZ.check;g=c.getContext('2d');g.lineCap=g.lineJoin='round';KZ.check=false;draw();g=keep;KZ.check=ck;_layers.set(key,c)}return _layers.get(key)}
const stamp=(key,x,y,w,h,draw,s=1)=>g.drawImage(layer(key,w,h,draw),x,y,w*s,h*s);
// ---------- chữ. MỌI chữ phải đi qua text() để bộ kiểm thấy được ----------
// chữ viết thẳng bằng ngôn ngữ gốc; dựng bản khác thì tra KZ.tr (chu.<tiếng>.json), thiếu thì giữ nguyên
const _tr=s=>{if(!KZ.tr)return s;const k=String(s);if(k in KZ.tr)return KZ.tr[k];if(KZ.check&&/\p{L}{2}/u.test(k)){KZ.trv=KZ.trv||new Set(Object.values(KZ.tr));if(!KZ.trv.has(k))_err(`chưa dịch chữ trên hình: "${k}"`)}return s};
function text(x,y,s,size=48,o={}){
  s=_tr(s);
  const {c='#ffffff',w=800,align='center',max:mw=1700,line:lh=1.2,qa=true,outline=0,oc='#1b0b3a'}=typeof o==='string'?{c:o}:o;
  const lines=String(s).split('\n');g.font=`${w} ${size}px "Be Vietnam Pro"`;g.textBaseline='middle';g.textAlign=align;
  let ww=0;lines.forEach((l,i)=>{const yy=y+(i-(lines.length-1)/2)*size*lh;if(outline){g.strokeStyle=oc;g.lineWidth=outline;g.lineJoin='round';g.strokeText(l,x,yy,mw)}g.fillStyle=c;g.fillText(l,x,yy,mw);ww=max(ww,min(mw,g.measureText(l).width))});
  if(qa&&KZ.check){const hh=size*(lh*(lines.length-1)+1.02),x0=align==='center'?x-ww/2:align==='right'||align==='end'?x-ww:x,m=g.getTransform();
    const q=[[x0,y-hh/2],[x0+ww,y-hh/2],[x0+ww,y+hh/2],[x0,y+hh/2]].map(([a,b])=>[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f]),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
    const r={s:lines.join(' '),a:g.globalAlpha,px:size*hypot(m.a,m.b),x0:min(...xs),x1:max(...xs),y0:min(...ys),y1:max(...ys)};
    if(r.a>.5&&g.canvas===KZ.canvas){const X=max(0,floor(r.x0)),Y=max(0,floor(r.y0)),w2=min(W,round(r.x1))-X,h2=min(H,round(r.y1))-Y;if(w2>4&&h2>4){r.box=[X,Y,w2,h2];r.img=g.getImageData(X,Y,w2,h2).data}}
    KZ.texts.push(r)}
  return ww}
const measure=(s,size,w=800)=>{s=_tr(s);g.font=`${w} ${size}px "Be Vietnam Pro"`;return max(...String(s).split('\n').map(l=>g.measureText(l).width))};
// ---------- phim ----------
// KZ.film({ id_canh(s){...}, ... }) — mỗi cảnh một hàm. s = {t,d,p,id,at,on,off,hit,T}
//   s.t giây trong cảnh · s.d độ dài cảnh · s.p = t/d
//   s.at('cụm từ')            → giây (trong cảnh) khi lời đọc tới cụm đó
//   s.on('cụm từ',len=.5,lead=.15,ease) → 0→1 bắt đầu sớm hơn từ đó `lead` giây
//   s.off('cụm từ',len)       → 1→0
//   s.hit('cụm từ')           → số giây đã qua kể từ cụm từ (âm = chưa tới)
// KZ.enter({ id: {type:'cut|fade|iris|push|wipe|zoom|flash', len:.6, x,y, dir:'left|right|up|down', c:'#fff'} }) — cách cảnh đó đi VÀO
KZ.film=o=>Object.assign(KZ.scenes,o);KZ.enter=o=>Object.assign(KZ.trans,o);
const _norm=s=>String(s).normalize('NFC').toLowerCase().replace(/<[^>]+>/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean);
function _err(m){if(!KZ.errors.includes(m))KZ.errors.push(m)}
function _ctx(sc,globalT){const t=globalT-sc.start,s={t,d:sc.duration,p:clamp(t/sc.duration),id:sc.id,T:globalT};
  s.at=(ph,n=1)=>{const k=ph+'|'+n;sc._c=sc._c||{};if(k in sc._c)return sc._c[k];const q=_norm(ph);let seen=0;
    for(let i=0;i+q.length<=sc._w.length;i++)if(q.every((x,j)=>sc._w[i+j][0]===x)&&++seen===n)return sc._c[k]=sc._w[i][1];
    _err(`cảnh ${sc.id}: không có cụm "${ph}" trong lời đọc`);return sc._c[k]=0};
  s.on=(ph,len=.5,lead=.15,e=smooth)=>{const a=s.at(ph)-lead;return e(clamp((t-a)/len))};s.off=(ph,len=.4,lead=.1)=>1-smooth((t-s.at(ph)+lead)/len);s.hit=ph=>t-s.at(ph);return s}
function _draw(sc,time){const f=KZ.scenes[sc.id];if(!f){_err(`chưa có hàm vẽ cho cảnh ${sc.id}`);bg('#331155');text(960,540,'[chưa vẽ] '+sc.id,60);return}
  g.save();try{f(_ctx(sc,time))}catch(e){_err(`cảnh ${sc.id}: ${e.message} @${(e.stack||'').split('\n')[1]||''}`)}
  while(KZ.depthGuard&&KZ.depth>1)g.restore();g.restore()}
KZ.paint=time=>{T=time;KZ.texts=[];const all=KZ.order;let i=all.findIndex(s=>time<s.end);if(i<0)i=all.length-1;const sc=all[i],tr=KZ.trans[sc.id],lt=time-sc.start;
  const reset=()=>{for(let k=0;k<60;k++)g.restore();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.lineCap=g.lineJoin='round';g.setLineDash([])};
  reset();const len=tr?(tr.len||.6):0;KZ.inTransition=!!(tr&&tr.type!=='cut'&&lt<len&&i>0);
  if(!KZ.inTransition){_draw(sc,time);reset();return}
  const k=inOut(lt/len),prev=all[i-1],ck=KZ.check;
  const L={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[tr.dir||'left'];
  if(tr.type==='push'){g.save();g.translate(L[0]*W*k,L[1]*H*k);g.beginPath();g.rect(0,0,W,H);g.clip();_draw(prev,time);reset();g.save();g.translate(L[0]*W*(k-1),L[1]*H*(k-1));g.beginPath();g.rect(0,0,W,H);g.clip();_draw(sc,time)}
  else if(tr.type==='zoom'){const x=tr.x??960,y=tr.y??540,z=1+4*k*k;g.save();g.translate(x,y);g.scale(z,z);g.translate(-x,-y);_draw(prev,time);reset();const a=smooth((k-.3)/.45);if(a>0){KZ.buf=KZ.buf||Object.assign(document.createElement('canvas'),{width:W,height:H});const keep=g;g=KZ.buf.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.lineCap=g.lineJoin='round';_draw(sc,time);g=keep;g.save();g.globalAlpha=a;const q=lerp(1.16,1,k);g.translate(960,540);g.scale(q,q);g.translate(-960,-540);g.drawImage(KZ.buf,0,0)}}
  else if(tr.type==='fade'||tr.type==='flash'){k<.5?_draw(prev,time):_draw(sc,time);reset();g.save();g.globalAlpha=1-abs(k-.5)*2;g.fillStyle=tr.c||(tr.type==='flash'?'#ffffff':'#0d0524');g.fillRect(0,0,W,H)}
  else{_draw(prev,time);reset();g.save();g.beginPath();
    if(tr.type==='wipe'){const e=k*1.35;if(L[0])L[0]<0?poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]]):poly2([[0,0],[W*e,0],[W*e-W*.3,H],[0,H]]);else L[1]<0?g.rect(0,H*(1-k),W,H*k):g.rect(0,0,W,H*k)}
    else{const x=tr.x??960,y=tr.y??540;g.arc(x,y,max(.01,k*hypot(max(x,W-x),max(y,H-y))),0,TAU)}
    g.clip();_draw(sc,time)}
  reset()};
const poly2=p=>{p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
BF.film({stage:{topbar:false,theme:{layers:[],customCss:'#vg-subs{display:none!important}'}},
 build(F,stage){for(const w of [400,500,600,700,800,900])document.fonts.load(w+' 60px "Be Vietnam Pro"','Tiếng Việt đầy đủ dấu ữệộẫ');
  const c=document.createElement('canvas');c.width=W;c.height=H;c.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%';stage.root.appendChild(c);KZ.canvas=c;
  KZ.main=g=c.getContext('2d',{alpha:false,willReadFrequently:/kzcheck/.test(location.hash)});
  KZ.order=F.scenes;F.scenes.forEach(s=>{s._w=[];(s.words||[]).forEach(w=>_norm(w.text).forEach(x=>s._w.push([x,+w.t0])))});return{}},
 frame(F,st,GT){g=KZ.main;KZ.paint(GT)}});
// bộ kiểm gọi hàm này: vẽ khung, trả về lỗi chữ
KZ.probe=time=>{KZ.check=true;g=KZ.main;KZ.paint(time);const out={errors:KZ.errors.slice(),trans:KZ.inTransition,texts:[],hits:[]};
  const L=KZ.texts.filter(t=>t.a>.35);for(const t of L){const o={s:t.s,px:round(t.px),x0:round(t.x0),y0:round(t.y0),x1:round(t.x1),y1:round(t.y1),a:+t.a.toFixed(2)};
   if(t.img&&!KZ.inTransition){const n=KZ.main.getImageData(...t.box).data;let d=0,lo=255,hi=0,cnt=0;const lum=[];for(let i=0;i<n.length;i+=16){cnt++;if(abs(n[i]-t.img[i])+abs(n[i+1]-t.img[i+1])+abs(n[i+2]-t.img[i+2])>110)d++;lum.push(.3*n[i]+.59*n[i+1]+.11*n[i+2])}lum.sort((a,b)=>a-b);o.covered=+(d/cnt).toFixed(3);o.contrast=round(lum[floor(cnt*.97)]-lum[floor(cnt*.03)])}
   out.texts.push(o)}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],w=min(a.x1,b.x1)-max(a.x0,b.x0),h=min(a.y1,b.y1)-max(a.y0,b.y0);if(w>6&&h>6)out.hits.push([a.s,b.s])}
  KZ.check=false;const s=document.createElement('canvas');s.width=96;s.height=54;const q=s.getContext('2d');q.drawImage(KZ.canvas,0,0,96,54);const p=q.getImageData(0,0,96,54).data;out.thumb=[];for(let i=0;i<p.length;i+=4)out.thumb.push(round(.3*p[i]+.59*p[i+1]+.11*p[i+2]));return out};
KZ.at=time=>{KZ.check=false;g=KZ.main;KZ.paint(time)};

// ==== kit/10-info.js
// ---------- chữ và số liệu trong cảnh. Phim ngang: tối đa 3 cụm chữ một lúc, mỗi cụm ≤ 6 từ ----------
function tag(x,y,s,o={}){s=_tr(s);                       // nhãn hộp hơi nghiêng. p = 0..1 độ hiện
  const {p=1,size=40,c='#ffffff',b='#f2245f',r=-.03,pad=26,align='center'}=o;if(p<=0)return;const w=measure(s,size)+pad*2,h=size*1.2*String(s).split('\n').length+pad*.9,k=outBack(p);
  const cx=align==='left'?x+w/2:align==='right'?x-w/2:x;g.save();g.translate(cx,y);g.rotate(r);g.scale(max(.01,k),max(.01,lerp(.6,1,k)));fade(p*3);
  box(-w/2+6,-h/2+9,w,h,'#0d052455',8);box(-w/2,-h/2,w,h,b,8);text(0,size*.03,s,size,{c});g.restore();return w}
function callout(x,y,tx,ty,s,o={}){             // nhãn có dây chỉ tới vật (tx,ty)
  const {p=1,c='#ffffff',size=38,b='#1b0b3a',lw=4}=o;if(p<=0)return;const k=outCubic(p*1.6);const mx=lerp(tx,x,k),my=lerp(ty,y,k);
  g.save();line(tx,ty,mx,my,c,lw);dot(tx,ty,9*outBack(p*2),c);g.restore();if(p>.35)tag(x,y,s,{p:(p-.35)/.65,size,c:o.tc||'#ffffff',b,r:0})}
const vn=(n,d=0)=>{const s=abs(n).toFixed(d).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return(n<0?'−':'')+s.join(',')};   // 12.345,6
const enNum=(n,d=0)=>{const s=abs(n).toFixed(d).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return(n<0?'−':'')+s.join('.')};   // 12,345.6 cho phim tiếng Anh
function bigNumber(x,y,s,unit,o={}){const {p=1,size=170,c='#ffffff',uc='#ffd84d'}=o;if(p<=0)return;g.save();g.translate(x,y);const k=outBack(p);g.scale(k||.01,k||.01);fade(p*3);text(0,0,s,size,{c,w:900});if(unit)text(0,size*.72,unit,size*.3,{c:uc,w:700});g.restore()}
function bar(x,y,w,h,p,o={}){const {c='#ffd84d',b='#00000033',r=h/2}=o;box(x,y,w,h,b,r);if(p>0){g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();box(x,y,w*clamp(p),h,c,r);box(x,y,w*clamp(p),h*.35,'#ffffff30');g.restore()}}
function ruler(x,y,w,label,o={}){const {p=1,c='#ffffff',size=36,up=true}=o;if(p<=0)return;const k=outCubic(p)*w/2,cx=x+w/2;line(cx-k,y,cx+k,y,c,5);line(cx-k,y-16,cx-k,y+16,c,5);line(cx+k,y-16,cx+k,y+16,c,5);if(p>.4){g.save();fade((p-.4)*3);text(cx,y+(up?-1:1)*size,label,size,{c});g.restore()}}
function arrow(x,y,u,v,c='#ffffff',w=12,p=1){if(p<=0)return;const a=atan2(v-y,u-x),L=hypot(u-x,v-y)*outCubic(p),X=x+cos(a)*L,Y=y+sin(a)*L,h=w*2.6;line(x,y,X-cos(a)*h*.7,Y-sin(a)*h*.7,c,w);g.save();g.translate(X,Y);g.rotate(a);poly([[0,0],[-h,-h*.62],[-h,h*.62]],c);g.restore()}
function chapter(s,title,o={}){                 // bìa chương: gọi cuối hàm cảnh, tự biến mất sau `hold` giây
  const {hold=2.2,c='#ffffff',b='#f2245f',y=540,sub=''}=o,k=bump(s.t,.15,.55,hold,hold+.35);if(k<=0)return;tag(960,y,title,{p:k,size:86,c,b,r:-.025,pad:44});if(sub&&k>.6)text(960,y+112,sub,40,{c,w:600})}
function split(n,draws,o={}){                   // chia khung n dải nghiêng, mỗi dải một cảnh nhỏ: draws[i](cx) ; p điều khiển lần lượt vào
  const {p=1,gap=14,slant=90,line:lc='#ffffff'}=o;for(let i=0;i<n;i++){const k=outCubic(p*n-i);if(k<=0)continue;const w=W/n,x0=i*w,x1=(i+1)*w,dy=(1-k)*H*(i%2?1:-1);g.save();g.translate(0,dy);g.beginPath();
    const a=i?slant/2:-60,b=i<n-1?slant/2:60;poly2([[x0+(i?a:0)+gap/2*(i>0)-(i?0:60),0],[x1+(i<n-1?b:60)-gap/2,0],[x1-(i<n-1?b:-60)-gap/2,H],[x0-(i?a:60)+gap/2*(i>0),H]]);g.clip();draws[i]((x0+x1)/2);g.restore()}}

// ==== kit/20-fx.js
// ---------- hạt, nổ, khí quyển ----------
function motes(n,o={}){const {c='#ffffff',r=5,seed=1,dx=.01,dy=-.012,a=.5,x0=-60,y0=-60,w=W+120,h=H+120,t=T}=o;for(let i=0;i<n;i++){const k=rand(seed+i*3.1),z=.35+.65*k,x=x0+frac(rand(seed+i)+t*dx*z+.02*sin(t*.7+i))*w,y=y0+frac(rand(seed+i*1.7+9)+t*dy*z)*h;g.save();fade(a*(.45+.55*sin(t*1.3+i*2)**2));dot(x,y,r*z,Array.isArray(c)?c[i%c.length]:c);g.restore()}}   // bụi lơ lửng
function burst(x,y,t,o={}){const {n=26,r=320,c=['#fff7c2','#ffc93d','#ff6a3d'],size=16,dur=.9,seed=3,grav=0}=o;if(t<0||t>dur)return;const k=t/dur;for(let i=0;i<n;i++){const a=rand(seed+i)*TAU,d=r*(.35+.65*rand(seed+i*2.3))*outCubic(k),s=size*(.4+.8*rand(seed+i*5))*(1-k);dot(x+cos(a)*d,y+sin(a)*d+grav*k*k,s,Array.isArray(c)?c[i%c.length]:c)}}
function shock(x,y,t,o={}){const {r=600,c='#ffffff',dur=.8,w=40}=o;if(t<0||t>dur)return;const k=t/dur;g.save();fade(1-k);ring(x,y,r*outCubic(k)+2,c,w*(1-k)+1);g.restore()}
function puff(x,y,t,o={}){const {n=9,r=120,c='#ffffff',dur=1.2,seed=5,rise=60}=o;if(t<0||t>dur)return;const k=t/dur;g.save();fade(1-k*k);for(let i=0;i<n;i++){const a=i/n*TAU+rand(seed+i),d=r*outCubic(k)*(.5+.6*rand(seed+i*3));dot(x+cos(a)*d,y+sin(a)*d*.7-rise*k,r*.33*(1-k*.4)*(.6+.6*rand(seed+i)),c)}g.restore()}
function smoke(x,y,o={}){const {n=12,h=420,w=60,c='#5b4a86',t=T,sp=.22,grow=2.6,lean=40}=o;for(let i=0;i<n;i++){const k=frac(i/n+t*sp);g.save();fade(.75*sin(k*PI));dot(x+lean*k*k+w*.35*sin(i*2.1+t),y-h*k,w*(.35+grow*.35*k),c);g.restore()}}
function flame(x,y,s,o={}){const {c=['#ff4b1f','#ffa526','#fff0a0'],t=T,seed=0}=o;for(let j=0;j<3;j++){const k=1-j*.3,q=sin(t*11+seed+j)*8,hh=(130+14*sin(t*13+seed*2))*k;at(x,y,0,s);g.beginPath();g.moveTo(-44*k,0);g.bezierCurveTo(-60*k,-50*k,-14*k+q,-70*k,q*1.6,-hh);g.bezierCurveTo(20*k+q,-66*k,58*k,-46*k,44*k,0);g.quadraticCurveTo(0,26*k,-44*k,0);fill(c[j]);done()}}
function speedLines(o={}){const {n=30,c='#ffffff',a=.35,sp=2,ang=0,t=T,len=300,seed=2}=o;g.save();g.translate(960,540);g.rotate(ang);fade(a);for(let i=0;i<n;i++){const y=(rand(seed+i)-.5)*2200,x=(frac(rand(seed+i*7)-t*sp*(.6+.6*rand(i)))-.5)*3000,l=len*(.4+rand(i*3));box(x,y,l,3+4*rand(i*9),c,3)}g.restore()}
function rays(x,y,o={}){const {n=14,r=1500,c='#ffffff',a=.12,sp=.03,t=T}=o;g.save();g.translate(x,y);g.rotate(t*sp*TAU);fade(a);for(let i=0;i<n;i++){const b=i/n*TAU,q=PI/n*.95;poly([[0,0],[cos(b)*r,sin(b)*r],[cos(b+q)*r,sin(b+q)*r]],c)}g.restore()}
function lightShafts(o={}){const {n=6,c='#ffffff',a=.13,y=-40,h=900,t=T,lean=260,seed=4}=o;for(let i=0;i<n;i++){const x=W*(i+.5)/n+60*sin(t*.3+i*2),w=60+90*rand(seed+i);g.save();fade(a*(.6+.4*sin(t*.8+i*1.7)));poly([[x-w*.4,y],[x+w*.4,y],[x+w+lean,y+h],[x-w+lean,y+h]],vgrad(y,y+h,c,alpha(c,0)));g.restore()}}
function vignette(a=.35,c='#0b0322'){dot(960,540,1300,rgrad(960,540,560,1300,alpha(c,0),alpha(c,a)))}
function dim(a,c='#0d0524'){if(a>0){g.save();fade(a);g.fillStyle=c;g.fillRect(-W,-H,W*3,H*3);g.restore()}}
// ---------- vũ trụ ----------
function stars(o={}){const {n=170,seed=1,dx=0,dy=0,c=['#ffffff','#ffe9b8','#b9d8ff'],a=1,t=T}=o;for(let i=0;i<n;i++){const z=.25+.75*rand(seed+i*4.7),x=frac(rand(seed+i)+dx*z/W)*(W+40)-20,y=frac(rand(seed+i*2.9+5)+dy*z/H)*(H+40)-20,k=.45+.55*sin(t*(1+2*rand(i))+i)**2;g.save();fade(a*k*(.4+.6*z));if(i%23===0)spark(x,y,9*z+4,c[i%c.length]);else dot(x,y,1.2+2.1*z,c[i%c.length]);g.restore()}}
function spark(x,y,r,c='#ffffff',rot=0){at(x,y,rot,r/10);path('M0-12Q1.4-1.4 12 0Q1.4 1.4 0 12Q-1.4 1.4-12 0Q-1.4-1.4 0-12',c);done()}
function nebula(cs=['#5a1f9c','#b32b8f','#1c4fb8'],o={}){const {seed=2,a=.5,t=T,n=9}=o;for(let i=0;i<n;i++){const x=W*rand(seed+i*3)+40*sin(t*.12+i),y=H*rand(seed+i*5+1)+30*cos(t*.1+i);glow(x,y,300+420*rand(seed+i),cs[i%cs.length],a*(.35+.4*rand(i+seed)))}}
function space(o={}){const {c=['#0c0730','#1d0f52','#2a1466'],neb,seed=1,dx=0,dy=0}=o;bg(...c);if(neb!==false)nebula(neb,{seed});stars({seed,dx,dy})}
function sphere(x,y,r,c,o={}){                  // quả cầu phẳng kiểu vector: mảng tối, mảng sáng, viền
  const {ang=-2.3,sh=dark(c,.42),li=lite(c,.28),rim=lite(c,.55),draw,shade=1,atmo}=o;if(r<=0)return;if(atmo)glow(x,y,r*1.35,atmo,.55);
  clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x,y,r,c);if(draw){g.save();g.translate(x,y);draw(r);g.restore()}
    if(shade){const lx=x+cos(ang)*r*.42,ly=y+sin(ang)*r*.42;g.save();fade(.62*shade);g.beginPath();g.rect(x-r,y-r,2*r,2*r);g.arc(lx,ly,r*1.12,0,TAU,true);fill(sh);g.restore();g.save();fade(.35*shade);g.beginPath();g.rect(x-r,y-r,2*r,2*r);g.arc(x+cos(ang)*r*.24,y+sin(ang)*r*.24,r*1.06,0,TAU,true);fill(sh);g.restore();
    g.save();fade(.35);dot(x+cos(ang)*r*.62,y+sin(ang)*r*.62,r*.5,rgrad(x+cos(ang)*r*.62,y+sin(ang)*r*.62,0,r*.5,li,alpha(li,0)));g.restore()}
    ring(x,y,r-r*.02,alpha(rim,.65),r*.035,ang-1.05,ang+1.05)})}
const _LAND=['M-60-70C-20-96 30-80 34-52C38-30 8-34 2-10C-4 14 22 20 18 50C14 78-10 86-20 60C-30 34-52 36-66 8C-80-22-88-52-60-70','M60-60C96-76 140-60 150-30C158-4 128 4 118 26C108 50 84 44 78 18C72-8 40-44 60-60','M170 30C196 18 226 34 220 58C214 78 178 78 168 60Z','M-160-20C-136-44-110-30-112-6C-114 18-150 26-164 8Z'];
function earth(x,y,r,o={}){const {spin=T*.03,clouds=1,ang=-2.3,sea='#1f7fe0',land='#45c46a',burn=0}=o;const S=mix(sea,'#5a1210',burn),L=mix(land,'#3a1410',burn);
  sphere(x,y,r,S,{ang,atmo:o.atmo===null?null:(o.atmo||mix('#6fd0ff','#ff6a2a',burn)),draw(R){const k=R/100,w=430;for(let c=-1;c<=1;c++)for(let i=0;i<4;i++){g.save();g.scale(k,k);g.translate(frac(spin)*w-w*.5+c*w,0);path(_LAND[i],L);g.save();fade(.35);g.translate(-3,-4);path(_LAND[i],lite(L,.35));g.restore();g.restore()}
    if(clouds)for(let i=0;i<9;i++){const yy=(rand(i+7)-.5)*1.7*R,xx=(frac(rand(i)+spin*1.5)-.5)*3*R;g.save();fade(.8*clouds*(1-burn));box(xx,yy,R*(.3+.4*rand(i+3)),R*.07,'#ffffff',R*.04);box(xx+R*.1,yy+R*.06,R*.3,R*.06,'#ffffff',R*.03);g.restore()}
    if(burn>0)for(let i=0;i<16;i++){const a=rand(i)*TAU,q=R*sqrt(rand(i+50));glow(cos(a)*q,sin(a)*q,R*.16,'#ff8a2a',burn*(.5+.4*sin(T*4+i)))}}})}
function moon(x,y,r,o={}){sphere(x,y,r,o.c||'#c9c3dc',{ang:o.ang??-2.3,draw(R){for(let i=0;i<14;i++){const a=rand(i+3)*TAU,q=R*.88*sqrt(rand(i+31)),k=R*(.06+.13*rand(i+77));dot(cos(a)*q,sin(a)*q,k,'#a29abd');ring(cos(a)*q,sin(a)*q,k,'#e4dff0',R*.014,.3,2.4)}}})}
function sun(x,y,r,o={}){const {c='#ffc531',hot='#fff3a6',edge='#ff7a1f',t=T,halo=2.2,n=26}=o;glow(x,y,r*halo,edge,.7);glow(x,y,r*1.5,c,.7);smoothPts(Array.from({length:n*2},(_,i)=>{const a=i/(n*2)*TAU,k=r*(1.03+.035*sin(i*2.7+t*2)+.025*sin(i*1.3-t*3));return[x+cos(a)*k,y+sin(a)*k]}));fill(edge);dot(x,y,r*.98,rgrad(x-r*.2,y-r*.25,0,r*1.2,hot,c,edge));
  clip(()=>g.arc(x,y,r*.98,0,TAU),()=>{for(let i=0;i<16;i++){const a=rand(i+5)*TAU+t*.03,q=r*.9*sqrt(rand(i+19));g.save();fade(.28);oval(x+cos(a)*q,y+sin(a)*q,r*(.07+.12*rand(i)),r*.045,i%3?edge:hot,a);g.restore()}})}
function rock(x,y,r,o={}){const {c='#8a6a8e',seed=1,rot=0}=o;at(x,y,rot);const pts=Array.from({length:11},(_,i)=>{const a=i/11*TAU,k=r*(.8+.32*rand(seed*7+i));return[cos(a)*k,sin(a)*k]});poly(pts,c);clip(()=>poly2(pts),()=>{dot(r*.35,r*.4,r*.95,dark(c,.3));dot(-r*.25,-r*.3,r*.75,c);for(let i=0;i<5;i++){const a=rand(seed+i)*TAU,q=r*.6*rand(seed+i*3);dot(cos(a)*q,sin(a)*q,r*.13*(.5+rand(i+seed)),dark(c,.22))}oval(-r*.5,-r*.55,r*.3,r*.12,lite(c,.3),-.7)});done()}
function rocket(x,y,s,rot=0,o={}){const {c='#ffffff',a='#f2245f',fire=1,t=T}=o;at(x,y,rot,s);if(fire){at(0,92,PI,.9,.9*fire+.1*sin(t*30));flame(0,0,.8,{t});done()}path('M-34 60L-70 104L-34 92Z',a);path('M34 60L70 104L34 92Z',dark(a,.25));path('M0-130C46-88 44 20 34 92H-34C-44 20-46-88 0-130Z',c);path('M0-130C46-88 44 20 34 92H8C18 20 18-88 0-130Z',dark(c,.18));path('M0-130C18-114 27-95 32-74H-32C-27-95-18-114 0-130Z',a);dot(0,-30,20,'#2a1a5e');dot(0,-30,14,'#6fe3ff');dot(-5,-35,4,'#fff');done()}

// ==== kit/30-nature.js
// ---------- phong cảnh ----------
function hills(y,c,o={}){const {amp=60,seed=1,dx=0,n=9,base=H+400}=o;const pts=[[-300,y]];for(let i=0;i<=n;i++)pts.push([-200+i*(W+400)/n-(dx%((W+400)/n)),y+amp*(rand(seed+i+floor(dx/((W+400)/n)))-.5)*2]);pts.push([W+400,y]);g.beginPath();g.moveTo(-500,base);g.lineTo(-500,y);pts.forEach((p,i)=>{const q=pts[i+1]||p;g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)});g.lineTo(W+500,base);g.closePath();fill(c)}
function peaks(y,c,o={}){const {n=6,h=300,seed=2,snow='#ffffff',dx=0,sh=dark(c,.2)}=o;for(let i=-1;i<=n;i++){const w=(W/n)*(1.3+.6*rand(seed+i)),hh=h*(.6+.6*rand(seed+i*3+9)),x=(i+.5)*W/n-dx;poly([[x-w/2,y],[x,y-hh],[x+w/2,y]],c);poly([[x,y-hh],[x+w/2,y],[x+w*.08,y]],sh);if(snow){const k=.26;poly([[x-w/2*k,y-hh*(1-k)],[x,y-hh],[x+w/2*k,y-hh*(1-k)],[x+w*.05,y-hh*(1-k*1.35)],[x-w*.03,y-hh*(1-k*.8)]],snow)}}}
function cloud(x,y,s,c='#ffffff',o={}){at(x,y,0,s);const b=o.b||dark(c,.12);box(-150,-8,300,46,b,23);dot(-70,-10,48,c);dot(0,-34,66,c);dot(72,-12,46,c);box(-150,-20,300,46,c,23);done()}
function clouds(n=6,o={}){const {c='#ffffff',y0=80,y1=380,sp=.006,s=1,seed=4,a=.9,t=T}=o;for(let i=0;i<n;i++){g.save();fade(a);cloud(frac(rand(seed+i)+t*sp*(.6+rand(i)))*(W+700)-350,lerp(y0,y1,rand(seed+i*3)),s*(.6+.8*rand(seed+i*5)),c);g.restore()}}
function tree(x,y,s,o={}){const {c='#2fbf71',tr='#6b3f5c',sway=.02,seed=1,t=T,kind='round'}=o;at(x,y,sway*sin(t*1.1+seed),s);path('M-16 0L-9-170H9L16 0Z',tr);curve(0,-90,30,-120,46,-160,tr,9);if(kind==='pine')for(let i=0;i<4;i++)poly([[-100+i*18,-90-i*62],[0,-230-i*62],[100-i*18,-90-i*62]],i%2?c:dark(c,.12));else{dot(-58,-200,70,dark(c,.2));dot(60,-190,64,dark(c,.28));dot(0,-250,92,c);dot(-30,-280,46,lite(c,.22))}done()}
function grass(y,c,o={}){const {n=60,h=60,seed=1,t=T,w=14}=o;for(let i=0;i<n;i++){const x=(i+rand(seed+i))*(W+80)/n-40,hh=h*(.5+.8*rand(seed+i*3)),b=14*sin(t*1.4+i*.5);g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x+b*.3,y-hh*.6,x+b,y-hh);g.quadraticCurveTo(x+w*.4+b*.3,y-hh*.5,x+w/2,y);fill(i%3?c:lite(c,.14))}}
function leafy(x,y,s,rot=0,o={}){const {a='#0f2f55',b='#167a6e',n=7,t=T}=o;at(x,y,rot,s);for(let i=0;i<n;i++){const k=-1.25+i*2.5/(n-1)+.04*sin(t*1.2+i);at(0,0,k,.8+.35*rand(i+3));path('M0 0Q-96-116 0-290Q96-116 0 0',i%2?a:b);path('M0-14L0-262',alpha('#ffffff',.13),5);done()}done()}     // bụi lá tiền cảnh, đặt mép khung
function water(y,c,o={}){const {t=T,amp=10,n=26,line:lc='#ffffff',a=1,h=H+300}=o;g.beginPath();g.moveTo(-100,h);for(let i=0;i<=n;i++)g.lineTo(-100+i*(W+200)/n,y+amp*sin(i*.9+t*1.7)+amp*.5*sin(i*1.7-t*1.1));g.lineTo(W+100,h);g.closePath();g.save();fade(a);fill(c);g.restore();g.save();fade(.45);for(let i=0;i<16;i++){const yy=y+24+i*i*2.1,x=frac(rand(i)+t*.012*(1+i%3))*(W+300)-150;box(x,yy,60+130*rand(i+4),5,lc,3)}g.restore()}
function bubbles(n=20,o={}){const {c='#ffffff',sp=.08,seed=1,x0=0,w=W,r=14,t=T,a=.55}=o;for(let i=0;i<n;i++){const k=frac(rand(seed+i)+t*sp*(.5+rand(i+2))),x=x0+rand(seed+i*3)*w+18*sin(t*2+i),y=H+40-k*(H+120),q=r*(.3+.8*rand(seed+i*7));g.save();fade(a);ring(x,y,q,c,3);dot(x-q*.35,y-q*.35,q*.22,c);g.restore()}}
function fish(x,y,s,o={}){const {c='#ff8a3d',f='#ffd34d',dir=1,t=T,seed=0}=o,w=sin(t*7+seed);at(x,y,0,s*dir,s);g.save();g.translate(-58,0);g.scale(1,1);g.rotate(.25*w);path('M0 0Q-34-46-58-34Q-44 0-58 34Q-34 46 0 0',f);g.restore();path('M-64 0C-30-46 40-44 74 0C40 44-30 46-64 0Z',c);path('M-64 0C-30 46 40 44 74 0C40 18-30 20-64 0Z',dark(c,.2));path('M-10-32Q6-64 34-54Q30-38 26-28Z',f);eye(42,-8,11,{look:[.4,0]});done()}
function city(y,o={}){const {c='#3b2a7a',win='#ffd978',n=16,h=360,seed=1,dx=0,lit=.6,t=T}=o;for(let i=-1;i<=n;i++){const w=W/n*(.8+.5*rand(seed+i)),x=i*W/n-dx,hh=h*(.35+.75*rand(seed+i*3+2)),k=i%2?c:dark(c,.13);box(x,y-hh,w,hh+500,k,6);box(x+w*.78,y-hh,w*.22,hh+500,dark(c,.28));if(i%4===0)line(x+w/2,y-hh,x+w/2,y-hh-60,k,6);const cols=max(2,floor(w/34));for(let r=0;r<hh/44-1;r++)for(let q=0;q<cols;q++)if(rand(seed+i*91+r*17+q*5)<lit)box(x+12+q*(w-18)/cols,y-hh+22+r*44,14,20,rand(i+r*3+q)<.8?win:lite(win,.4),2)}}

// ==== kit/40-actors.js
// ---------- mắt, miệng: gắn vào bất cứ vật gì để nó thành nhân vật ----------
const blink=(t=T,seed=0)=>{const k=frac((t+seed*1.7)/3.7)*3.7;return k<.16?1-abs(k-.08)/.08:0};
function eye(x,y,r,o={}){const {look=[0,0],shut=blink(T,x*.01+y*.02),lid=0,c='#ffffff',iris='#1b0b3a',mood=0}=o;at(x,y,0,1,1);clip(()=>g.ellipse(0,0,r,max(.6,r*(1-shut*.95)),0,0,TAU),()=>{dot(0,0,r,c);const px=look[0]*r*.38,py=look[1]*r*.38;dot(px,py,r*.62,iris);dot(px-r*.2,py-r*.24,r*.2,'#fff');dot(px+r*.18,py+r*.18,r*.09,'#ffffffaa');if(lid)box(-r*1.2,-r*1.3,r*2.4,r*(.35+lid),o.lidc||'#1b0b3a')});if(shut>.8)curve(-r*.8,0,0,r*.4,r*.8,0,iris,r*.22);done()}
function eyes(x,y,r,o={}){const {gap=2.5,mood=0,brow}=o;for(const d of[-1,1]){eye(x+d*r*gap/2,y,r,{...o,shut:o.shut??blink(T,o.seed??x*.01+y*.007)});if(brow!=null||mood)curve(x+d*r*gap/2-r*.8,y-r*1.45-(mood<0?-d*-mood*r*.0:0)+(d>0?-1:1)*0+(mood<0?(d<0?-r*.35:r*.35):(d<0?r*.2:-0))*abs(mood),x+d*r*gap/2,y-r*1.7,x+d*r*gap/2+r*.8,y-r*1.45+(mood<0?(d<0?r*.35:-r*.35):(d<0?0:r*.2))*abs(mood),o.bc||'#1b0b3a',r*.26)}}   // mood <0 giận, >0 lo
function mouth(x,y,w,o={}){const {smile=.7,open=0,c='#1b0b3a',tongue='#ff6b81',lw=w*.13}=o;if(open>.05){at(x,y,0,w/50);g.beginPath();g.moveTo(-25,-3);g.quadraticCurveTo(0,4*smile,25,-3);g.quadraticCurveTo(24,30*open+6,0,32*open+6);g.quadraticCurveTo(-24,30*open+6,-25,-3);fill(c);if(open>.3)oval(0,26*open,12,6*open+2,tongue);done()}else curve(x-w/2,y,x,y+w*.55*smile,x+w/2,y,c,lw)}
const talk=(t=T,on=1)=>on*(.25+.6*abs(sin(t*9.3)*sin(t*5.1+1)));
function limb(x,y,u,v,L1,L2,bend,c,w){          // tay/chân hai khúc, điểm (u,v) luôn đúng chỗ chạm
  const d=min(hypot(u-x,v-y),L1+L2-.5),a=atan2(v-y,u-x),k=clamp((L1*L1+d*d-L2*L2)/(2*L1*d||1),-1,1),b=a+bend*Math.acos(k),ex=x+cos(b)*L1,ey=y+sin(b)*L1;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.lineTo(x+cos(a)*d,y+sin(a)*d);const lj=g.lineJoin;g.lineJoin='round';pen(c,w);g.lineJoin=lj;return[x+cos(a)*d,y+sin(a)*d]}
// ĐOM: đom đóm dẫn chuyện của kênh (đề xuất). Bụng phát sáng = hiểu ra điều gì đó.
function dom(x,y,s=1,o={}){const {t=T,dir=1,look=[.3,0],smile=.8,open=0,mood=0,glow:gl=.7,fly=1,lh,rh,hat,shut}=o,b=8*sin(t*2.6)*fly;at(x,y+b,.04*sin(t*1.7)*fly,s*dir,s);
  glow(-6,86,190*(.8+.2*sin(t*3)),'#ffe04a',gl*.75);
  for(const d of[-1,1]){at(d*22,-6,d*(.55+.28*sin(t*(fly?34:3))),1);oval(d*62,-26,74,30,'#bff6ff99',-d*.35);curve(d*6,-4,d*56,-34,d*112,-42,'#ffffff88',3);done()}
  path('M-46 22C-60 110-30 150 0 152C30 150 60 110 46 22Z',mix('#7a5a1c','#ffd42e',.35+.65*gl));path('M-52 66Q0 88 52 66L50 84Q0 106-50 84Z',mix('#5a3c14','#ff9f1c',.3+.7*gl));path('M-46 108Q0 128 46 108L38 124Q0 142-38 124Z',mix('#5a3c14','#ff9f1c',.3+.7*gl));
  path('M-54 30C-58-6 58-6 54 30C52 60-52 60-54 30Z','#1c4e80');path('M10 6C40 4 56 14 54 30C53 46 34 54 10 54Z','#143a66');
  const L=lh||[-86,50+8*sin(t*2)],R=rh||[86,50+8*sin(t*2+1)];limb(-46,26,L[0],L[1],38,38,1,'#1c4e80',13);limb(46,26,R[0],R[1],38,38,-1,'#143a66',13);dot(L[0],L[1],11,'#ffd9a0');dot(R[0],R[1],11,'#ffd9a0');
  for(const d of[-1,1]){curve(d*24,-108,d*30,-160,d*(58+6*sin(t*2.2)),-168+6*sin(t*2.9+d),'#12315c',7);dot(d*(58+6*sin(t*2.2)),-168+6*sin(t*2.9+d),11,'#ffd42e')}
  path('M-82-50C-84-122 84-122 82-50C80 12-80 12-82-50Z','#2467a6');path('M20-103C62-98 83-80 82-50C80-6 40-2 6-4C52-20 58-78 20-103Z','#1c4e80');oval(-34,-88,24,10,'#5ca4de',-.35);
  oval(-52,-22,13,8,'#ff7d8a99');oval(52,-22,13,8,'#ff7d8a99');eyes(0,-52,23,{gap:2.7,look,mood,shut:shut??blink(t),bc:'#0d2347'});mouth(0,-18,30,{smile,open,c:'#0d2347'});if(hat)hat();done()}
// NGƯỜI toàn thân, dáng tròn. pose: 'stand','walk','run','sit' · lh, rh = điểm tay chạm (tọa độ riêng của người, vai ở y=-150)
const FOLK=[{skin:'#ffb27d',hair:'#2a1746',top:'#19b8a6',leg:'#25407f'},{skin:'#b9694c',hair:'#1c123b',top:'#ff9640',leg:'#4a2670'},{skin:'#ffd0a1',hair:'#7a2d4d',top:'#7a6cf0',leg:'#2c2260'},{skin:'#8b5148',hair:'#24123f',top:'#f2557c',leg:'#2a3b80'},{skin:'#f39a72',hair:'#40245c',top:'#36a5f5',leg:'#3a2560'}];
function folk(i,x,y,s=1,o={}){const f={...FOLK[i%FOLK.length],...(o.c||{})},{t=T,dir=1,pose='stand',look=[.4,0],smile=.7,open=0,mood=0,lean=0,sp=1.6,bun=i%2===0}=o;const w=t*sp*TAU,wk=pose==='walk'||pose==='run',A=pose==='run'?46:30,bob=wk?abs(sin(w))*8:3*sin(t*2+i);
  at(x,y,0,s*dir,s);softShadow(0,4,80,16,.35);const hip=pose==='sit'?-60:-92-bob;
  for(const d of[1,-1]){const q=wk?w+(d>0?PI:0):0,fx=pose==='sit'?64+d*8:wk?A*cos(q):d*20,fy=pose==='sit'?-6:wk?-max(0,sin(q))*26-6:-6;limb(d*14,hip,fx,fy,46,48,pose==='sit'?-1:-1,d>0?dark(f.leg,.2):f.leg,26);path(`M${fx-14} ${fy+8}h34q8-2 6-10q-6-10-20-10h-20z`,'#1b0b3a')}
  at(0,hip,lean);path('M-46 8C-56-60-44-104 0-106C44-104 56-60 46 8Q0 22-46 8Z',f.top);path('M12-105C46-100 55-58 46 8Q30 14 14 15C34-30 34-76 12-105Z',dark(f.top,.2));
  const sw=wk?A*.9*sin(w):0,L=o.lh||[-54+sw*.6,-6-abs(sw)*.2],R=o.rh||[54-sw*.6,-6-abs(sw)*.2];
  const lh=limb(-36,-84,L[0],L[1],44,44,1,dark(f.top,.2),22);dot(lh[0],lh[1],13,f.skin);
  box(-14,-122,28,30,dark(f.skin,.2),10);if(bun)dot(-26,-222,26,f.hair);oval(0,-176,62,60,f.hair);oval(4,-164,54,50,f.skin);clip(()=>g.ellipse(4,-164,55,51,0,0,TAU),()=>{path('M-60-170C-30-172-6-196 4-214C24-190 44-186 66-184L60-230H-64Z',f.hair)});dot(-46,-160,11,f.skin);
  oval(38,-146,10,6,'#ff6f6f66');eyes(18,-166,8.5,{gap:4,look,mood,c:o.white||'#ffffff',bc:f.hair,shut:o.shut});mouth(20,-142,20,{smile,open});if(o.hat)o.hat();
  const rh=limb(36,-84,R[0],R[1],44,44,-1,f.top,22);dot(rh[0],rh[1],13,f.skin);if(o.hold){g.save();g.translate(rh[0],rh[1]);o.hold();g.restore()}done();done()}
// ---------- sinh học ----------
function cell(x,y,r,o={}){const {c='#ff8fb0',nuc='#a8326f',seed=1,face,a=1,t=T}=o;g.save();fade(a);blob(x,y,r,dark(c,.25),{seed,t,amp:.05});blob(x-r*.03,y-r*.04,r*.92,c,{seed,t,amp:.05});blob(x-r*.12,y-r*.16,r*.66,lite(c,.16),{seed:seed+2,t,amp:.06});if(nuc){dot(x+r*.12,y+r*.1,r*.34,nuc);dot(x+r*.05,y+r*.02,r*.15,lite(nuc,.25))}shine(x,y,r,.5);if(face)face(x,y,r);g.restore()}
function redCell(x,y,s,rot=0){at(x,y,rot,s);oval(4,8,72,46,'#8e1238');oval(0,0,72,46,'#ef3355');oval(0,2,40,22,'#c01f46');curve(-52,-18,-20,-40,20,-38,'#ff8299',7);done()}
function bacteria(x,y,s,o={}){const {c='#7bd84a',rot=0,t=T,seed=0,face=true,mood=-.6,len=80,open=.3}=o;at(x,y,rot,s);for(let i=0;i<9;i++){const d=i%2?1:-1,q=-len+i*len/4;curve(q,d*38,q+9*sin(t*6+i+seed),d*62,q+16*sin(t*6+i+seed),d*76,dark(c,.25),6)}for(let k=0;k<2;k++){g.beginPath();g.moveTo(-len-36,k*18-9);for(let i=1;i<9;i++)g.lineTo(-len-36-i*13,k*18-9+13*sin(i*1.1-t*12+seed+k));pen(dark(c,.3),6)}box(-len-40,-40,2*len+80,84,dark(c,.28),42);box(-len-40,-44,2*len+80,78,c,39);box(-len-14,-34,2*len+10,16,lite(c,.4),8);for(let i=0;i<5;i++)dot(-len*.8+i*len*.36,12+9*sin(i*2),6+3*(i%2),dark(c,.2));if(face){eyes(len*.62,-8,15,{gap:2.4,mood,look:[.5,.1]});mouth(len*.62,16,26,{smile:-.2,open})}done()}

// ==== src/00-vat.js
// ===== VẬT VÀ NHÂN VẬT RIÊNG CỦA "BA CÁI KẾT" =====
const cap=(x)=>clamp(x);
// ---------- thiên hà: thân xoắn vẽ sẵn một lần, mặt và mũ vẽ sống ----------
const TH={hong:['#5c1a63','#d4488e','#ff9fc0','#fff0dc'],lam:['#17356e','#3d8de0','#a5e2ff','#fdfbe6'],cam:['#7a2540','#f0713f','#ffc06b','#fff3cf'],ngoc:['#0d4a55','#27a893','#a6f0cf','#fffbe0'],tim:['#35206e','#8a5ce6','#d2b4ff','#fff1e6'],vang:['#7d3f16','#e79a28','#ffe07a','#fffbe6'],bac:['#36405f','#8496bd','#dbe6f7','#ffffff'],bong:['#1a0614','#34101f','#4f1a2c','#64243a']};
function canhXoan(a0,th,r0,b,wm,c,N=46){const A=[],B=[];for(let i=0;i<=N;i++){const k=i/N,q=a0+k*th,r=r0*exp(b*k*th),w=wm*pow(sin(PI*pow(k,.62)),.8)*(.45+.75*k);A.push([cos(q)*(r+w/2),sin(q)*(r+w/2)]);B.push([cos(q)*(r-w/2),sin(q)*(r-w/2)])}poly([...A,...B.reverse()],c)}
function xoan(m,sao=1){return layer('xoan-'+m+sao,640,640,()=>{const c=TH[m];g.translate(320,320);dot(0,0,300,rgrad(0,0,40,300,alpha(c[1],.55),alpha(c[0],.5),alpha(c[0],0)));
  for(let j=0;j<2;j++){const a=j*PI;canhXoan(a,5.1,58,.31,104,c[0]);canhXoan(a+.12,4.9,58,.31,70,c[1]);canhXoan(a+.22,4.5,58,.31,30,c[2]);canhXoan(a+1.45,3.1,74,.36,34,alpha(c[1],.8));canhXoan(a+1.55,2.8,74,.36,13,alpha(c[2],.9))}
  if(sao)for(let i=0;i<120;i++){const j=i%2,k=pow(rand(i+3),.7),q=j*PI+k*5+.35*(rand(i*3)-.4),r=58*exp(.31*k*5)+50*(rand(i*7)-.5);dot(cos(q)*r,sin(q)*r,1.5+3.4*rand(i*5),i%4?c[3]:c[2])}
  dot(0,0,104,rgrad(0,0,20,104,c[3],alpha(c[2],.85),alpha(c[1],0)))})}
function dia(x,y,r,m,o={}){const {rot=0,ng=0,sy=.62,a=1,sao=1}=o;if(r<=0||a<=0)return;at(x,y,ng);g.scale(1,sy);g.rotate(rot);fade(a);g.drawImage(xoan(m,sao),-r*1.02,-r*1.02,r*2.04,r*2.04);done()}
function muTH(k,r){const L='#ffd166',D='#8c1230';
  if(k==='chop'){at(0,-r*.42,-.08,r/100);oval(0,0,78,16,'#22123d');path('M-50 0L-44-98Q0-112 44-98L50 0Q0 14-50 0Z','#2d1a52');path('M-49-20Q0-6 49-20L50-2Q0 13-50-2Z','#e8425a');path('M18-104Q34-102 44-98L50 0Q36 7 24 9Z','#1c0f38');done()}
  else if(k==='hoa'){at(0,-r*.4,.06,r/100);oval(0,4,104,22,'#d9a441');oval(0,-2,100,18,'#ffd98a');path('M-56-4Q-50-60 0-62Q50-60 56-4Q0 12-56-4Z','#ffcf6e');path('M-56-6Q0 10 56-6L54-22Q0-6-54-22Z','#e8425a');for(let i=0;i<5;i++){const a=i/5*TAU;dot(46+cos(a)*13,-22+sin(a)*13,10,'#ff9fc0')}dot(46,-22,8,'#fff3cf');done()}
  else if(k==='len'){at(0,-r*.36,0,r/100);path('M-62 0Q-60-76 0-78Q60-76 62 0Z','#2aa79b');for(let i=-2;i<3;i++)curve(i*22,-4,i*20,-50,i*8,-74,'#1c7f78',5);box(-68,-12,136,26,'#ffe3a8',13);dot(0,-84,17,'#ffe3a8');done()}
  else if(k==='no'){at(-r*.3,-r*.5,-.3,r/100);path('M0 0Q-54-40-58 0Q-54 40 0 0Q54-40 58 0Q54 40 0 0Z','#ff4f79');dot(0,0,13,'#c7224d');done()}
  else if(k==='kinh'){at(0,-r*.04,0,r/100);box(-58,-20,50,36,'#ffffff',8);box(8,-20,50,36,'#ffffff',8);box(-52,-14,38,25,'#ff3b55',5);box(14,-14,38,25,'#24c8e8',5);box(-9,-10,18,8,'#ffffff');done()}
  else if(k==='kinhtron'){at(0,-r*.04,0,r/100);ring(-29,0,26,'#3b1d2e',6);ring(29,0,26,'#3b1d2e',6);line(-4,-3,4,-3,'#3b1d2e',6);done()}
  else if(k==='chuong'){at(0,-r*.42,.1,r/100);path('M-60 0Q-56-66 0-68Q56-66 60 0Z','#ff8a3d');box(-78,-8,156,16,'#d9622a',8);done()}}
// nhân vật thiên hà. r = bán kính đĩa. tay: [[x,y],[x,y]] tọa độ riêng (đơn vị r=100)
function thienHa(x,y,r,m='hong',o={}){const {t=T,rot=t*.18,ng=-.18,look=[0,0],smile=.6,open=0,mood=0,brow,mu,mu2,tay,shut,sy=.6,quang=.35,a=1,nuoc=0,mieng=1,ngu=0,tilt=0,c=TH[m]}=o;if(r<=0||a<=0)return;at(x,y,tilt);fade(a);if(quang)glow(0,0,r*1.5,c[1],quang);dia(0,0,r,m,{rot,ng,sy});
  const f=r*.4;if(tay)tay.forEach((q,i)=>{const d=i?1:-1;limb(d*r*.52,r*.1,q[0]*r/100,q[1]*r/100,r*.42,r*.42,-d*.9,c[1],r*.085);dot(q[0]*r/100,q[1]*r/100,r*.085,c[2])});
  dot(0,0,f*1.12,alpha(c[1],.55));dot(0,0,f,rgrad(-f*.3,-f*.35,0,f*1.3,c[3],c[2],mix(c[2],c[1],.6)));oval(-f*.62,f*.26,f*.17,f*.1,alpha('#ff5b7d',.5));oval(f*.62,f*.26,f*.17,f*.1,alpha('#ff5b7d',.5));
  const sh=ngu?1:(shut??blink(t,x*.013+y*.007+r));eyes(0,-f*.1,f*.25,{gap:2.5,look,mood,brow,shut:sh,iris:'#2a0f35',bc:'#2a0f35'});if(mieng)mouth(0,f*.36,f*.52,{smile,open,c:'#4a1230'});
  if(nuoc){const q=frac(t*.7);for(const d of[-1,1]){g.save();fade(nuoc*(1-q));oval(d*f*.36,f*.1+q*f*.9,f*.09,f*.14,'#8fe3ff');g.restore()}}
  if(mu)muTH(mu,r);if(mu2)muTH(mu2,r);if(ngu)for(let i=0;i<2;i++){const q=frac(t*.4+i/2);g.save();fade(sin(q*PI));path(`M${r*.5+q*r*.3} ${-r*.5-q*r*.5}h${r*.16}l${-r*.16} ${r*.18}h${r*.16}`,'#ffffff',r*.035);g.restore()}done()}
// ---------- bỏng ngô ----------
function bongHoa(x,y,r,seed=1,rot=0,c=['#fff6dc','#ffe3a0','#f2b84b']){at(x,y,rot+rand(seed)*6,r/50);dot(4,8,38,c[2]);for(let i=0;i<5;i++){const a=i/5*TAU+rand(seed+i);dot(cos(a)*26,sin(a)*24,21+7*rand(seed+i*3),i%2?c[0]:c[1])}dot(0,-2,22,c[0]);dot(-10,-14,12,'#fffdf4');oval(7,9,8,6,c[2]);done()}
function hopBong(x,y,s,o={}){const {rot=0,day=1,t=T,nhin=0}=o;at(x,y,rot,s);softShadow(0,150,130,22,.3);
  if(day>0)for(let i=0;i<22;i++){const u=i%8,v=floor(i/8);bongHoa(-98+u*28+(v%2)*13,-128-v*26*day+8*sin(i*2),25,i+4)}
  const T0=[[-118,-128],[118,-128],[88,150],[-88,150]];poly(T0,'#fff4e2');clip(()=>poly2(T0),()=>{for(let i=0;i<4;i++){const a=-118+i*2*33.7+16,b=a+33.7,q=.745;poly([[a,-130],[b,-130],[b*q,152],[a*q,152]],'#e23a4e')}poly([[40,-130],[130,-130],[130,152],[24,152]],'#7a0f3830');box(-130,-130,260,18,'#ffffff55')});
  g.beginPath();g.moveTo(-122,-128);for(let i=0;i<7;i++){const a=-122+i*34.86;g.quadraticCurveTo(a+17.4,-160,a+34.86,-128)}g.lineTo(118,-108);g.lineTo(-118,-108);g.closePath();fill('#ffffff');dot(0,14,46,'#ffd166');dot(0,14,36,'#fff4e2');spark(0,14,24,'#e23a4e');done()}
// ---------- HẠT BẮP: diễn viên đóng thế trong cả ba phim. gốc ở giữa thân, cao khoảng 200 ----------
function hatBap(x,y,s,o={}){const {t=T,rot=0,look=[0,0],smile=.5,open=0,mood=0,shut,do:nong=0,phong=0,mu,lh,rh,lf,rf,chan=1,gian=0,moHoi=0,kinh,khan,sx=1}=o;at(x,y,rot,s*(1+phong*.12)*sx,s*(1+phong*.08));
  const C=mix('#ffc22e','#ff7a2a',nong),D=mix('#e08a12','#c9371d',nong),L=mix('#ffe27a','#ffc27a',nong);
  if(chan){const a=lf||[-34,132],b=rf||[34,132];limb(-26,74,a[0],a[1],34,34,.6,'#7a3b12',11);limb(26,74,b[0],b[1],34,34,-.6,'#7a3b12',11);for(const q of[a,b])oval(q[0]+6,q[1]+2,17,9,'#3b1d2e')}
  const l=lh||[-104,30+6*sin(t*2)],r=rh||[104,30+6*sin(t*2+1)];limb(-62,14,l[0],l[1],36,36,.9,'#c9760f',11);
  if(khan)path(`M52 52Q${110+10*sin(t*2)} ${50+12*sin(t*1.6)} ${150+14*sin(t*2)} ${84+16*sin(t*1.6)}L${138+14*sin(t*2)} ${112+16*sin(t*1.6)}Q96 84 46 80Z`,dark(khan,.15));
  path('M0-104C40-92 84-30 84 26C84 72 48 96 0 96C-48 96-84 72-84 26C-84-30-40-92 0-104Z',D);path('M-6-100C32-88 70-28 70 22C70 64 40 84-4 84C-48 84-80 64-80 22C-80-28-42-90-6-100Z',C);path('M-30-62C-54-34-66-6-64 22C-62 36-52 36-50 22C-48-6-36-32-18-54Z',L);path('M-32 80Q0 50 32 80Q18 96 0 96Q-18 96-32 80Z','#fff0c4');
  if(gian)for(let i=0;i<3;i++)curve(-20+i*20,60,-10+i*14,20,-24+i*24,-20,alpha('#b85a10',gian),4);
  oval(-46,24,12,8,'#ff5b5b77');oval(40,24,12,8,'#ff5b5b77');eyes(-3,-4,19,{gap:2.7,look,mood,shut:shut??blink(t,3),bc:'#5a2a10',iris:'#3b1408'});mouth(-3,32,32,{smile,open,c:'#5a1a10'});
  if(moHoi)for(let i=0;i<4;i++){const q=frac(t*.8+i/4);g.save();fade(moHoi*sin(q*PI));path(`M${[-60,52,-30,66][i]} ${-40+q*70+i*8}q-10 16 0 20q10-4 0-20z`,'#a8ecff');g.restore()}
  if(kinh)at(-3,-6+kinh*0,0),box(-52,-18,46,32,'#1b1030',11),box(4,-18,46,32,'#1b1030',11),box(-10,-12,18,8,'#1b1030'),poly([[-44,-12],[-28,-12],[-40,8],[-48,4]],'#ffffff44'),poly([[12,-12],[28,-12],[16,8],[8,4]],'#ffffff44'),done();
  if(khan){path('M-76 44Q0 84 76 44L78 66Q0 108-74 68Z',khan);path('M-76 44Q0 84 76 44L77 52Q0 92-76 52Z',lite(khan,.25))}
  if(mu==='baohiem'){path('M-74-30C-76-108-34-134 0-134C34-134 74-108 72-30Q0-58-74-30Z','#e23a4e');path('M14-133C48-126 74-100 72-30Q56-37 40-41C44-80 36-116 14-133Z','#a81f3a');path('M-20-134Q0-138 18-134L22-48Q0-51-22-48Z','#ffffff');box(-82,-40,164,14,'#7a1230',7)}
  if(mu==='den'){path('M-60-48C-60-112-30-128 0-128C30-128 60-112 60-48Q0-66-60-48Z','#ffb52e');box(-70,-58,140,14,'#e08a12',7);dot(0,-90,18,'#fff7c9');glow(0,-90,70,'#fff0a0',.6)}
  limb(62,14,r[0],r[1],36,36,-.9,'#e09018',11);dot(l[0],l[1],11,'#ffe27a');dot(r[0],r[1],11,'#ffe27a');done()}
// ---------- "BẠN": áo vàng, tóc xù ----------
const BAN={skin:'#d98a5f',hair:'#2a1746',top:'#ffb52e',leg:'#2d4a8a'};
const ban=(x,y,s,o={})=>folk(1,x,y,s,{...o,c:BAN,bun:false});
// tay của bạn nhìn từ mắt bạn: gốc ở cổ tay, bàn tay hướng lên. nam = ngón cái khép
function tayBan(x,y,s,rot=0,o={}){const {dir=1,nam=1,truoc=0,tro=0,S='#d98a5f',D='#b8694a',L='#eda77c',ao='#ffb52e',aoT='#dd8a1c'}=o;at(x,y,rot,s*dir,s);if(tro&&!truoc){box(-22,-232,38,160,S,19);box(-22,-232,17,160,L,9);box(-14,-226,20,26,'#ffd3b0',9)}
  if(!truoc){path('M-74 430L-60 60Q0 30 62 60L84 430Z',ao);path('M10 44Q40 46 62 60L84 430H20Z',aoT);box(-72,36,146,44,'#fff0c4',20);path('M-56 44C-72-20-70-70-40-104C0-124 46-112 60-70C70-30 64 10 56 44Z',S);path('M10 48C50 20 60-50 40-104C70-86 74-30 56 44Z',D)}
  else for(let i=0;i<4;i++){const y0=-112+i*36;box(-86+i*4,y0,96-i*5,33,i%2?S:L,17);box(-80+i*4,y0+5,24,15,'#ffd3b0',8)}
  done()}
// ---------- CÁI NÚM. v: -1 kéo · 0 giữ nguyên · 1 đẩy hết cỡ ----------
function num(x,y,r,v,o={}){const {t=T,c=['#7b4a14','#d9942c','#ffd37a'],sang=1}=o;at(x,y,0,r/100);const A=-PI/2;
  for(let i=-8;i<=8;i++){const a=A+i*.27,on=v>0?i>=0&&i<=v*8:i<=0&&i>=v*8;const cc=i===0?'#fff6d5':i>0?'#ff7a3d':'#4fd8ff';line(cos(a)*128,sin(a)*128,cos(a)*(i%4?146:158),sin(a)*(i%4?146:158),on?cc:'#ffffff3a',i%4?7:11);if(on&&i&&sang)glow(cos(a)*146,sin(a)*146,24,cc,.6)}
  dot(6,12,112,'#00000055');dot(0,0,112,c[0]);dot(-3,-4,106,c[1]);for(let i=0;i<30;i++){const a=i/30*TAU+v*1.9;line(cos(a)*96,sin(a)*96,cos(a)*108,sin(a)*108,c[0],6)}dot(0,0,88,lgrad(-60,-70,60,70,c[2],c[1],c[0]));dot(0,0,78,lgrad(60,70,-60,-70,c[2],c[1],mix(c[1],c[0],.4)));
  at(0,0,v*2.16);box(-10,-80,20,64,'#7a1230',10);box(-6,-78,7,56,'#ff5a6e',4);done();oval(-34,-46,26,11,'#ffffff66',-.7);done()}
// ---------- dải phim ----------
function daiPhim(x,y,w,n,ve,o={}){const {h=w*.62,c='#1c0f22',cuon=0,le=.17}=o;const H1=h*(1+le*2),W1=w*n;g.save();g.translate(x,y);box(0,0,W1,H1,c);for(let i=0;i<n;i++){g.save();g.translate(i*w+w*.04,h*le);g.beginPath();g.roundRect(0,0,w*.92,h,w*.03);g.clip();ve(i,w*.92,h);g.restore();for(let j=0;j<4;j++){const X=i*w+(j+.5)*w/4-w*.045;box(X,h*le*.26,w*.09,h*le*.46,'#ffeccb',w*.018);box(X,H1-h*le*.72,w*.09,h*le*.46,'#ffeccb',w*.018)}}g.restore()}
// ---------- CÁI MÁY (tưởng là máy chiếu). gốc ở tâm thân máy, ống kính quay sang phải ----------
function may(x,y,s,o={}){const {t=T,quay=t*1.2,den=1,rot=0,cuon=1,than='#23635a'}=o;at(x,y,rot,s);const D=dark(than,.3),L=lite(than,.2);
  path('M-60 120L-150 420H-110L-10 130Z','#3d1b2c');path('M60 120L150 420H110L10 130Z','#2c1220');path('M-18 120V420H18V120Z','#4d2438');
  for(const[X,Y,R,d]of[[-104,-196,112,1],[104,-212,124,1]]){dot(X+5,Y+8,R,'#00000040');dot(X,Y,R,'#241026');if(cuon)dot(X,Y,R*.8,'#6e3a4c');for(let i=0;i<18;i++)ring(X,Y,R*(.34+.46*i/18),'#3a1a2e',1.5);at(X,Y,quay*d);for(let i=0;i<5;i++){at(0,0,i/5*TAU);oval(0,-R*.55,R*.17,R*.25,'#120716');done()}done();ring(X,Y,R*.97,'#d9942c',R*.09);dot(X,Y,R*.2,'#ffd37a');dot(X,Y,R*.09,'#7b4a14')}
  box(-190,-96,380,226,D,26);box(-190,-100,368,214,than,26);box(-176,-88,340,22,L,11);for(let i=0;i<6;i++)box(-160+i*18,40,9,52,D,4);
  box(178,-56,70,112,'#d9942c',10);box(178,-56,70,28,'#ffd37a',10);path('M248-70L318-92V92L248 70Z','#2a1230');path('M248-70L318-92V-40L248-30Z','#4a2350');oval(320,0,30,94,'#120716');oval(322,0,24,78,'#2b6f9e');oval(324,-6,17,58,'#7fe0ff');oval(328,-26,7,16,'#ffffff');
  dot(-128,-34,24,'#120716');const b=den*(.55+.45*sin(t*5));dot(-128,-34,17,mix('#5a0f1e','#ff2b43',b));glow(-128,-34,70,'#ff2b43',.7*b);done()}
// chấm đèn đỏ nhỏ của máy ở cuối rạp: manh mối
const denDo=(x,y,r=7)=>{const b=.5+.5*sin(T*5);dot(x,y,r*1.5,'#1a0610');dot(x,y,r,mix('#7a1026','#ff2b43',b));glow(x,y,r*7,'#ff2b43',.65*b)};
// ---------- NGÔI NHÀ: gốc giữa chân nhà ----------
function boNgBan(x,y,s,c='#5a2a3a',quay=0){at(x,y,0,s);path('M-46 60Q-44 6 0 4Q44 6 46 60Z',c);dot(0,-24,27,c);path('M-30-22C-34-58-8-64 8-58C30-58 34-34 28-16L20-30Q-6-34-22-28Z',c);path('M4-56Q16-72 28-66Q18-62 18-50Z',c);if(quay){oval(0,-20,20,22,'#d98a5f');eyes(0,-22,5,{gap:3,look:[0,-.2]});mouth(0,-10,13,{smile:.9})}
  poly([[8,20],[46,16],[42,60],[14,60]],'#fff4e2');poly([[17,19],[27,18],[27,60],[20,60]],'#e23a4e');poly([[36,17],[46,16],[42,60],[35,60]],'#e23a4e');for(let i=0;i<4;i++)dot(13+i*10,14-4*(i%2),7,'#fff0c4');done()}
function nha(x,y,s,o={}){const {rot=0,p={},sang=1,t=T,khoi=1,quay=0,ban:cb=1,re=0}=o,{tuong='#f3d9b8',tuongT='#d0a684',mai='#a8323f',maiT='#7a1f33',go='#6b3a3a',cua='#ffd65c'}=p;at(x,y,rot,s);
  if(khoi)for(let i=0;i<6;i++){const q=frac(i/6+t*.14);g.save();fade(.5*sin(q*PI));dot(66+q*90+12*sin(i*2+t),-300-q*170,14+30*q,p.khoi||'#ffffff');g.restore()}
  box(48,-306,38,90,maiT,4);box(42,-314,50,18,go,5);
  poly([[-112,6],[-106,-176],[100,-182],[112,6]],tuong);poly([[44,-181],[100,-182],[112,6],[52,6]],tuongT);poly([[-110,-60],[-106,-176],[100,-182],[102,-158]],alpha(maiT,.28));
  path('M-150-150Q-92-176-44-284Q4-304 66-288Q96-190 154-156Q142-142 126-146Q0-186-126-140Q-142-138-150-150Z',mai);path('M22-296Q48-294 66-288Q96-190 154-156Q142-142 126-146Q84-160 46-166Q44-240 22-296Z',maiT);for(let r=0;r<3;r++)for(let i=0;i<5-r*0;i++){const yy=-190-r*32,ww=92-r*20;if(i<4)curve(-ww+i*ww*.42,yy+(3-r),-ww+i*ww*.42+ww*.2,yy+16,-ww+i*ww*.42+ww*.42,yy,lite(mai,.18),4)}
  // cửa ra vào
  path('M62 6V-74Q62-96 80-96Q99-96 99-74V6Z',go);dot(70,-36,4,'#ffd65c');box(56,4,56,12,dark(go,.2),4);
  // ô cửa sổ sáng, có bạn trong đó
  if(sang>0)glow(-26,-94,210,cua,.5*sang);box(-84,-150,116,112,go,8);box(-76,-142,100,96,mix(dark(tuongT,.55),cua,sang),4);if(sang>.1){box(-76,-142,100,40,alpha('#fff6c9',.5*sang),4);if(cb)clip(()=>g.rect(-76,-142,100,96),()=>boNgBan(-26,-92,.78,p.bong||'#6e2f3d',quay))}box(-29,-142,5,96,alpha(go,.8));box(-94,-42,136,13,lite(go,.18),5);
  box(-82,-30,112,18,dark(mai,.1),5);for(let i=0;i<6;i++){dot(-74+i*19,-34,9,i%2?'#ffb3c4':'#ff6f7f');dot(-66+i*18,-28,7,'#3f8f6a')}
  if(re)for(let i=0;i<7;i++)curve(-90+i*30,6,-100+i*32,34,-84+i*30+8*sin(i),60+14*rand(i),go,7);done()}
// ---------- CẢNH NGỌN ĐỒI: cảnh mở đầu dùng chung cho cả ba phim ----------
const doiY=x=>880-262*exp(-pow((x-1190)/560,2))+26*sin(x*.0042);
const MAU_DOI={
 cam:{troi:['#0c3a4a','#1f6f74','#f08a3c','#ffc16b'],xa:['#1c5c66','#17485a'],doi:'#123a48',doiT:'#0c2a3a',sangDoi:'#e8843a',co:'#081e2c',cay:'#0f4250',cayS:'#c96a35',duong:'#2b5a60'},
 hong:{troi:['#4a0818','#a81226','#ef3b36','#ff9a7a'],xa:['#8a1428','#6b0f22'],doi:'#4e0a1c',doiT:'#360614',sangDoi:'#ff6a5a',co:'#24040e',cay:'#7a1228',cayS:'#ff5a4a',duong:'#8f2a36'},
 lam:{troi:['#101b2c','#22384f','#54718a','#a9c0cc'],xa:['#3b566d','#2c4359'],doi:'#1d3044',doiT:'#132233',sangDoi:'#8fb0c2',co:'#0b1624',cay:'#24394e',cayS:'#6f8fa3',duong:'#3a556b'},
 that:{troi:['#0b1240','#1c2a78','#4a3f9c','#c9699a'],xa:['#27307c','#1c2566'],doi:'#1a3a52',doiT:'#102840',sangDoi:'#5fb08c',co:'#081a30',cay:'#1f5a5c',cayS:'#6fc79a',duong:'#5a6f8c'}};
function cayGio(x,y,s,p,gio=0){at(x,y,.02*sin(T*1.6)+gio*.12,s);path('M-14 4Q-2-70-16-140Q-30-180-60-200L-52-208Q-20-196-4-168Q0-206 26-232L34-226Q12-196 10-150Q8-60 18 4Z',p.co);const w=T*(1+gio*3);for(const[a,b,r,c]of[[-70,-220,56,p.cay],[54,-250,64,p.cay],[-10,-276,78,p.cay],[-34,-262,44,p.cayS],[36,-286,34,p.cayS]])blob(a+gio*24*(1-b/-200*.2),b,r,c,{seed:a,amp:.09,sp:.5+gio,t:w});done()}
function ngonDoi(k,o={}){const p=MAU_DOI[k],{gio=0,ve,nhaO={},co=1,xaDx=0,hang=1,matDat}=o;bg(...p.troi);if(ve)ve();
  hills(720,p.xa[0],{amp:46,seed:3,dx:xaDx});hills(800,p.xa[1],{amp:52,seed:8,dx:xaDx*1.5});
  const D=[];for(let x=-300;x<=2300;x+=40)D.push([x,doiY(x)]);cayGio(800,doiY(800)+12,1.05,p,gio);
  poly([[-300,1500],...D,[2300,1500]],p.doi);g.beginPath();D.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));pen(p.sangDoi,9);
  if(matDat)matDat();path(`M1262 ${doiY(1262)+4}C1300 760 1080 770 1010 820C900 900 1060 960 860 1140H620C760 980 860 900 930 830C1010 760 1220 740 1238 ${doiY(1238)+4}Z`,p.duong);poly([[-300,1500],[-300,1010],[200,950],[700,1010],[1300,1020],[2300,930],[2300,1500]],p.doiT);
  if(hang)for(let i=0;i<11;i++){const x=120+i*62,y=doiY(x)+6;at(x,y,.05*sin(i*3));box(-5,-52,10,60,p.co,3);done();if(i<10){const u=x+62,v=doiY(u)+6;line(x,y-38,u,v-38,p.co,6);line(x,y-20,u,v-20,p.co,6)}}
  nha(1190,doiY(1190)+8,1.18,nhaO);if(co){grass(1100,p.co,{n:46,h:150,seed:4,w:22,t:T*(1+gio*2)});grass(1110,p.doiT,{n:30,h:90,seed:9,w:20,t:T*(1+gio*2)})}}
const CUA=[1190-26*1.18,0];CUA[1]=880-262+26*sin(1190*.0042)+8-94*1.18;       // tâm ô cửa sổ trong khung ngọn đồi
// ---------- RẠP: nhìn từ sau hàng ghế cuối ----------
const MAN=[330,96,1260,709];
function ghe(x,y,s,c='#5a1024'){at(x,y,0,s);box(-96,-150,192,420,c,46);box(-84,-140,168,400,lite(c,.09),38);for(let i=0;i<3;i++)for(let j=0;j<2;j++)dot(-42+i*42,-84+j*56,5,c);done()}
function dauKhan(x,y,s,i,sang='#ffd9a8',o={}){const {ng=0,muO=1}=o;at(x,y,.05*sin(T*.8+i*2)+ng,s);const cao=-190-26*rand(i);{const m=['hong','lam','cam','ngoc','tim','vang'][i%6];dot(0,cao,58,dark(TH[m][1],.35));dia(0,cao,126,m,{rot:T*.12+i,sy:.74,ng:.22*sin(i*1.7)});dia(0,cao,128,'bong',{rot:T*.12+i,sy:.74,ng:.22*sin(i*1.7),sao:0,a:.5})}ring(0,cao,101,alpha(sang,.75),6,-PI+.35,-.35);
  if(muO){const k=['chop','','len','no','','hoa','chuong'][i%7];if(k){g.save();g.translate(0,cao+4);muTH(k,96);g.restore()}}done();ghe(x,y,s)}
function khanPhong(ve,o={}){const {tat=1,sang='#ffcf9a',bui=1,hang=3,dau=0}=o;bg('#2a0614','#4a0d22','#1c0410');
  // tường, đèn vách, rèm hai bên
  for(let i=0;i<5;i++){poly([[-40+i*66,-40],[26+i*66,-40],[60+i*58,900],[-40+i*58,900]],i%2?'#6b1230':'#84183a');poly([[1960-i*66,-40],[1894-i*66,-40],[1860-i*58,900],[1960-i*58,900]],i%2?'#6b1230':'#84183a')}
  path('M-20-20H1940V60Q1700 150 1440 70Q1200 150 960 74Q720 150 480 70Q220 150-20 60Z','#a01f40');path('M-20 56Q220 146 480 66Q720 146 960 70Q1200 146 1440 66Q1700 146 1940 56V74Q1700 164 1440 84Q1200 164 960 88Q720 164 480 84Q220 164-20 74Z','#ffc857');
  const[X,Y,Wd,Hd]=MAN;glow(960,450,1000,sang,.3*tat);box(X-22,Y-22,Wd+44,Hd+44,'#ffc857',10);box(X-10,Y-10,Wd+20,Hd+20,'#1a0610',6);
  g.save();g.beginPath();g.rect(X,Y,Wd,Hd);g.clip();g.translate(X,Y);g.scale(Wd/W,Hd/H);ve();g.restore();if(tat<1){box(X,Y,Wd,Hd,alpha('#f4dcc0',(1-tat)*1))}
  // luồng sáng: chụm về phía máy ở cuối rạp, bụi trôi VỀ PHÍA MÁY (manh mối)
  if(bui&&tat>0){g.save();fade(.16*tat);poly([[X,Y],[X+Wd,Y],[X+Wd,Y+Hd],[1040,1300],[880,1300],[X,Y+Hd]],vgrad(Y,1200,alpha(sang,.1),sang));g.restore();for(let i=0;i<34;i++){const q=frac(rand(i)+T*.05*(.6+rand(i+9))),x=lerp(X+rand(i*3)*Wd,960,q),y=lerp(Y+rand(i*5)*Hd,1250,q);g.save();fade(tat*.7*sin(q*PI));dot(x,y,2+4*q,'#fff2d6');g.restore()}}
  for(let r=0;r<hang;r++){const s=[.62,.86,1.24][r],y=[880,1010,1210][r],st=[190,262,384][r],n=ceil2(W/st)+2;for(let i=0;i<n;i++)dauKhan((i-.5+(r%2)*.5)*st-60+dau*st,y+6*sin(T*1.1+i*3+r),s,i*3+r*5+2,sang)}}
const ceil2=x=>Math.ceil(x);
// ---------- áp phích ba phim ----------
function apPhich(k,x,y,w,o={}){const {rot=0,sang=1,ten=0}=o,h=w*1.42;at(x,y,rot,w/200);const hh=284;box(-108,-hh/2-8,216,hh+16,'#ffc857',8);const C=[['#0e4452','#f0772b','#ffc16b'],['#8a1024','#3f7fe0','#eaf6ff'],['#12202f','#4d6c84','#cfe2ea']][k];
  clip(()=>g.rect(-100,-hh/2,200,hh),()=>{box(-100,-hh/2,200,hh,vgrad(-hh/2,hh/2,C[0],C[1],C[2]));
   if(k===0){for(let i=0;i<7;i++){const a=i/7*TAU+.3;at(cos(a)*34,-10+sin(a)*34,a);poly([[0,-26],[46,-18],[60,14],[10,28]],i%2?'#123a48':'#1f6f74');done()}glow(0,-10,60,'#fff2c0',1);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*84,-10+sin(a)*84,cos(a)*130,-10+sin(a)*130,'#fff2c0',5)}}
   if(k===1){for(let i=5;i>0;i--)ring(0,-4,i*26+6*sin(T*2+i),['#ffffff','#a5dcff','#4a8cf0','#d43a5a','#a81226'][i-1],9);dot(0,-4,19,'#fffbe0');for(let i=0;i<8;i++){const a=i/8*TAU;arrow(cos(a)*128,-4+sin(a)*128,cos(a)*76,-4+sin(a)*76,'#ffffff',6)}}
   if(k===2){dot(0,20,60,'#8fb0c2');dot(0,20,52,'#cfe2ea');for(let i=0;i<6;i++){at(0,20,i/6*TAU);line(0,0,0,-46,'#4d6c84',5);line(0,-28,-12,-42,'#4d6c84',5);line(0,-28,12,-42,'#4d6c84',5);done()}box(-100,96,200,60,'#12202f')}
   if(ten)text(0,hh/2-28,['THE RIP','THE CRUNCH','THE FREEZE'][k],k?29:36,{c:'#ffffff',w:900,max:184})});
  if(sang<1){g.save();fade(1-sang);box(-108,-hh/2-8,216,hh+16,'#12060f',8);g.restore()}done()}
// lớp phim cũ: xước và bụi, chỉ dùng trong phim
function xuoc(a=.5,seed=1){const f=max(0,floor(T*12));g.save();fade(a);for(let i=0;i<3;i++)if(rand(f+i*7+seed)>.55){const x=rand(f*3+i+seed)*W;box(x,-10,2.5,H+20,'#fff4d8')}for(let i=0;i<5;i++)dot(rand(f*5+i*3+seed)*W,rand(f*7+i+seed)*H,2+5*rand(f+i),i%2?'#fff4d8':'#0a0612');g.restore()}
const traiDatAnh=(k='xanh')=>layer('td-'+k,900,900,()=>earth(450,450,400,{spin:.18,atmo:null,...(k==='toi'?{sea:'#1a5a78',land:'#2f8f78'}:{})}));

// ==== src/10-rap.js
// ===== MỞ: trời rách, rạp, lá phiếu =====
function troiRach(s,t){const mo=.25+.75*smooth(t/2.2),k=1+.0*t,[qx,qy]=shake(9);bg('#071a33','#0f3d5c','#1f6a78','#e8854a');
  g.save();g.translate(qx,qy);
  // khe nứt chéo trời, trong khe là lửa
  const C=[];const n=17,JG=[0,-46,58,20,-70,34,92,-30,16,-88,40,-14,74,-52,26,-60,30,0];for(let i=0;i<=n;i++){const q=i/n;C.push([lerp(-60,1990,q+.022*sin(i*2.7)),lerp(470,60,q)+110*sin(q*PI)+JG[i]*1.05])}
  const lan=clamp(.35+t/2.4),wd=i=>max(2,(230*mo*pow(sin(PI*clamp((i+.5)/(n*lan+1))),.75))*(.62+.76*rand(i*7+2))*(1+.05*sin(t*7+i)));for(let j=0;j<4;j++){const z=[1.75,1.4,1.08,.66][j];poly([...C.map(([x,y],i)=>[x,y-wd(i)*z*(.8+.4*rand(i+j))]),...C.map(([x,y],i)=>[x,y+wd(i)*z*(.8+.4*rand(i*3+j))]).reverse()],['#ff6a2a55','#ff8a35','#ffc95a','#fff6d0'][j])}
  for(let i=0;i<16;i++){const q=frac(rand(i)+t*.35),a=C[i%n],b=[a[0]+(rand(i*5)-.5)*500,a[1]+(rand(i*3)-.5)*760];const d=8+30*rand(i*9);at(lerp(a[0],b[0],q),lerp(a[1],b[1],q),t*2+i,1);poly([[-d,-d*.4],[d*.3,-d*.8],[d,d*.3],[-d*.2,d*.7]],i%2?'#ffb04a':'#0c2c48');done()}
  // sao trượt vào khe
  for(let i=0;i<70;i++){const x0=rand(i)*2100-90,y0=rand(i*3+1)*700-60,c=C[clamp(floor((x0+80)/118),0,n)],st=1.0+3.6*rand(i*7),q=pow(clamp((t-st)/1.5),2.2),x=lerp(x0,c[0]+30,q),y=lerp(y0,c[1],q);if(q>=1)continue;if(q>.02){line(x,y,lerp(x0,c[0]+30,max(0,q-.18)),lerp(y0,c[1],max(0,q-.18)),'#fff0c088',5)}spark(x,y,10+12*rand(i),'#fff6d8',q*4)}
  city(930,{c:'#123a55',n:13,h:430,seed:5,lit:.45});done();
  // phố nhìn từ dưới: hai dãy nhà lớn cắt mép, dây đèn, người chỉ tay
  for(const d of[-1,1]){at(960+d*960,0,0,d,1);poly([[30,-40],[-330,190],[-330,1200],[30,1200]],'#0a2238');for(let r=0;r<6;r++)for(let q=0;q<3;q++){const x=-290+q*100,y=250+r*140+(q*-52);poly([[x,y],[x+56,y-32],[x+56,y+44],[x,y+72]],rand(r*5+q+(d>0?9:0))+.12*sin(t*9+r*q)>.42?'#ffc95a':'#16415c')}poly([[30,-40],[-330,190],[-330,214],[30,-8]],'#ff8a35');done()}
  box(-20,980,1960,140,'#071728');for(let i=0;i<7;i++){const x=470+i*165;folk(i+2,x,1010+16*(i%2),.92,{lh:[-52,-190-10*sin(t*6+i)],rh:[56,-176+12*sin(t*5+i)],mood:.8,smile:-.4,open:.5,look:[0,-1]})}
  for(let i=0;i<14;i++){const q=frac(rand(i*4)+t*.22);g.save();fade(sin(q*PI));dot(rand(i)*W,1000-q*900,4+5*rand(i),'#ffb04a');g.restore()}g.restore();for(let k=0;k<0;k++);}
KZ.enter({'la-phieu':{type:'zoom',x:960,y:640,len:.6},'hang-ghe':{type:'push',dir:'up',len:.6},'den-tat':{type:'fade',len:.5}});
KZ.film({
'troi-rach'(s){const k=s.on('right behind you',1.1,.35,inOut),t=s.t+.35;
  if(k<=0){camera(960,lerp(430,520,smooth(s.t/3)),lerp(1.24,1.04,smooth(s.t/3.4)),-.02+.02*s.p);troiRach(s,t);done();vignette(.3);return}
  // lùi ra: khung phim thành màn ảnh
  const z=lerp(W/MAN[2],1,k),cx=lerp(MAN[0]+MAN[2]/2,960,k),cy=lerp(MAN[1]+MAN[3]/2,540,k);camera(cx,cy,z);khanPhong(()=>{g.save();g.translate(960,540);g.scale(1.04,1.04);g.translate(-960,-520);troiRach(s,t);g.restore()},{sang:'#ffb46a'});done();
  // bàn tay lông lá của thiên hà to thò vào hộp bỏng ngay cạnh ống kính
  const e=s.on('eating popcorn',.6,.5),n=s.hit('eating');const X=lerp(2300,1560,e),Y=940;if(e>0){thienHa(X+230,Y-60,330,'hong',{rot:T*.1,look:[-.9,-.5],mu:'hoa',open:.25+.35*abs(sin(s.t*8)),smile:.4,quang:0,sy:.8});hopBong(X-170,Y+60,1.25,{rot:-.08});const u=frac(s.t*.9);const hx=lerp(X-170,X+150,smooth(u*1.4)),hy=lerp(Y-160,Y-20,smooth(u*1.4))-90*sin(PI*clamp(u*1.4));limb(X+60,Y+150,hx,hy,190,190,-.8,'#d4488e',46);dot(hx,hy,40,'#ff9fc0');if(u<.72)bongHoa(hx-10,hy-32,30,floor(max(0,s.t*.9)));for(let i=0;i<5;i++){const q=frac(s.t*.9+i*.2);bongHoa(X-170+(i-2)*46+q*30*(i-2),Y-190-170*sin(q*PI)+q*60,18,i,q*4)}}
  vignette(.35)},
'rap-phim'(s){const b=s.on('showing three',.7,.2),e=s.on('universe ends',.8,.2),k=inOut(s.t/s.d);bg('#1d0a3a','#5a1450','#c23a55','#ff9a5c');stars({n:130,seed:7,a:1-.75*e});for(let i=0;i<5;i++)dia(200+i*420,130+90*sin(i*2.3),[90,54,70,46,84][i],['lam','cam','tim','ngoc','hong'][i],{rot:s.t*.1+i,ng:.4*i,a:.9-.5*e});
  camera(960,lerp(430,560,k),lerp(1.32,1,k),lerp(.075,-.03,k));
  // hòn đá
  g.save();smoothPts(blobPts(960,1210,880,{n:18,amp:.05,seed:4,t:0,sy:.5}));fill('#3b1238');g.restore();smoothPts(blobPts(960,1194,866,{n:18,amp:.05,seed:4,t:0,sy:.49}));fill('#6b2350');for(let i=0;i<9;i++){oval(300+i*165,900+40*sin(i*2),44+20*rand(i),14,'#4d1742')}
  matTien(960,840,1,s,{b,e});
  // hàng khán giả thiên hà
  const L=[['cam','chop',92],['ngoc','len',74],['hong','hoa',110],['lam','kinhtron',84]];L.forEach(([m,u,r],i)=>{const x=230+i*150-(i>1?0:0),y=850-r*.5+7*sin(s.t*2.4+i*1.4);if(i<3)thienHa(x-60,y,r,m,{mu:u,look:[.8,-.4],smile:.8,quang:.2,rot:s.t*.25+i})});thienHa(1690,812+6*sin(s.t*2),88,'lam',{mu:'kinhtron',look:[-.9,-.3],smile:.7,rot:s.t*.2});thienHa(1830,850+6*sin(s.t*2+1),58,'vang',{mu:'no',look:[-.9,-.4],open:.3,smile:.9,rot:s.t*.3});
  done();for(let i=0;i<3;i++)rock([80,1880,1700][i],[980,960,1090][i],[120,150,90][i],{c:'#5a1c48',seed:i+3,rot:s.t*.05*(i+1)});vignette(.3)},
'la-phieu'(s){const a=s.on('box of popcorn',.5,.25,outBack),b=s.on('a pencil',.45,.2,outBack),c=s.on('a ballot',.5,.2,outBack),d=s.on('Three movies',1,.2,inOut);
  // sảnh rạp
  bg('#5a0f2a','#8c1b3a','#c23a45');for(let i=0;i<9;i++)box(i*240-60,-40,120,760,'#7a1533');box(-40,640,2000,460,'#3b0a22');camera(lerp(960,1190,d),lerp(540,600,d),lerp(1,1.32,d));for(let r=0;r<4;r++)for(let i=0;i<12;i++){const y=700+r*r*26+r*50,x=(i-5.5)*(150+r*46)+960+(r%2)*80;at(x,y,PI/4,1,1);box(-20-r*5,-20-r*5,40+r*10,40+r*10,r%2?'#a8283f':'#6b1530',5);done()}
  for(const x of[230,1690]){line(x,-40,x,120,'#ffc857',8);glow(x,190,270,'#ffd98a',.8);path(`M${x-78} 200Q${x} 70 ${x+78} 200Z`,'#ffc857');dot(x,204,30,'#fff6d0')}
  // máy nổ bỏng phía sau
  box(1290,250,360,420,'#ffc857',20);box(1312,280,316,250,'#fff0d2',12);for(let i=0;i<34;i++){const q=frac(s.t*.8+rand(i));bongHoa(1330+rand(i*3)*280,515-(i%5===0?170*sin(q*PI):rand(i)*70),19,i)}box(1312,280,316,40,'#e23a4e');for(let i=0;i<5;i++)box(1312+i*64,280,32,250,'#e23a4e22');box(1290,560,360,110,'#e23a4e',12);
  const ph=c>.6?0:1;const bay=outCubic(s.t/1.5);dom(lerp(2150,820,bay)+12*sin(s.t),lerp(140,390,bay)-60*sin(bay*PI),1.75,{dir:1,look:[lerp(-.9,.1,bay),.9],smile:.9,open:.12+.2*abs(sin(s.t*7)),glow:1,rh:c<1?[lerp(120,150,c),lerp(20,70,c)]:[96,30],lh:a<1?[-110,60]:[-90,40],hat:muVe});
  // hai tay bạn
  const hy=lerp(1420,1010,outBack(clamp((s.t-1.1)/.9)))+8*sin(s.t*1.3);tayBan(560,hy,1.55,.16,{dir:-1});if(a>0){hopBong(lerp(760,585,a),lerp(520,760,a),1.45*lerp(.5,1,clamp(a)),{rot:.05-.3*(1-a)})}tayBan(560,hy,1.55,.16,{dir:-1,truoc:1});
  const PX=1310,PY=770;tayBan(1400,hy+30,1.5,-.2,{dir:1});if(c>0)laPhieu(lerp(960,PX,c),lerp(420,PY-40,c),lerp(.4,1.02,clamp(c)),-.06+.4*(1-c),{o:d});if(b>0)butChi(lerp(1000,lerp(1500,PX+118,c),b),lerp(420,lerp(860,PY-30,c),b),1.15,lerp(.3,.12,c));tayBan(1400,hy+30,1.5,-.2,{dir:1,truoc:1});
  done();vignette(.32)},
'luat'(s){const a=s.on('vote for the ending',.5),n=s.on('sit down',.7,.1,inOut),c=s.on('blocking a galaxy',.5,.1),k=inOut(s.t/3.2);bg('#1c0410','#4a0d22','#7a1a34');camera(lerp(960,980,k),lerp(470,540,k),lerp(1.18,1,k)+.05*c);
  // tường cuối rạp: ô kính buồng máy, đèn đỏ
  for(let i=0;i<14;i++)box(i*150-60,-60,74,560,i%2?'#5a1028':'#6b1532');box(740,20,440,150,'#2a0614',16);box(758,36,404,118,'#ffcf7a22',12);dot(960,95,46,'#120716');dot(960,95,36,'#2b6f9e');dot(955,90,24,'#8fe8ff');dot(948,82,8,'#fff');denDo(1052,66,9);
  for(let i=0;i<3;i++){const x=[300,1620,0][i];if(x){glow(x,220,230,'#ffc857',.55);path(`M${x-50} 250Q${x} 150 ${x+50} 250Z`,'#ffc857')}}
  g.save();fade(.12);poly([[930,95],[990,95],[2100,1200],[-180,1200]],'#ffe7bd');g.restore();
  const M=['cam','lam','ngoc','tim','vang','hong','bac'],U=['kinh','chop','','kinhtron','hoa','len','kinh','no','chuong'];
  for(let r=0;r<3;r++){const y=[390,600,870][r],R=[72,98,142][r],st=[212,290,420][r],n0=ceil2(W/st)+1;for(let i=0;i<n0;i++){const x=(i+(r%2)*.5)*st-20,id=i+r*4;box(x-R*1.15,y-R*.5,R*2.3,R*2.9,['#6e1430','#8c1b3a','#a8233f'][r],R*.42);box(x-R*1.0,y-R*.36,R*2.0,R*2.7,['#84183a','#a82343','#c42f4a'][r],R*.36);const beCon=r===1&&i===3;
      if(beCon)continue;thienHa(x,y+4*sin(s.t*1.7+id),R,M[(id*3+r)%7],{mu:U[(id*2+r)%9]||undefined,look:[clamp((960-x)/900,-1,1),a>0&&(id%3===0)?-.6:.6],smile:.7,open:a*(id%2?.4:0),quang:.1,rot:s.t*.1+id,ng:0,tilt:.06*sin(s.t*1.1+id)});
      if(a>0&&id%3===1){const h=a*(1-.4*c);limb(x+R*.5,y+R*.1,x+R*.9,y-R*(.4+h*.7),R*.6,R*.6,-.7,TH[M[(id*3+r)%7]][1],R*.1);at(x+R*.95,y-R*(.55+h*.8),.1,R/110);box(-30,-40,60,78,'#fff4e2',6);done()}}
    if(r===1){const bx=(3+.5)*290-20;const ng=sin(s.t*2.6)*(1-c);thienHa(bx+ng*76,600-28-12*c,82,'vang',{mu:'no',look:[-ng*.6,.8],smile:lerp(-.3,1,c),open:.5*c,brow:.6,quang:.2+.5*c,rot:s.t*.3,tilt:ng*.25})}
    if(r===2){}}
  // bạn đứng ở hàng đầu, che bé thiên hà; ngồi xuống thì bé hiện ra
  const Y=lerp(1010,1400,n);ban(985,Y,2.35,{look:[lerp(.2,.7,s.on('Now please',.4)),-.2],smile:.4,mood:.5,lh:[-30,-34],rh:[34,-34],hold(){hopBong(-30,6,.3)}});
  done();vignette(.35)},
});
// mũ soát vé của Đom, gốc theo tọa độ đầu Đom
function muVe(){at(6,-106,.06);path('M-54 0L-46-50Q0-62 46-50L54 0Q0 16-54 0Z','#c21f3c');path('M10-57Q34-55 46-50L54 0Q34 8 18 10Z','#8c1230');path('M-53-12Q0 4 53-12L54 0Q0 16-54 0Z','#ffc857');dot(0,-28,9,'#ffc857');done()}
function butChi(x,y,s,rot){at(x,y,rot,s);box(-15,-150,30,200,'#2aa79b');box(-15,-150,10,200,'#4fd0c2');box(-15,-176,30,30,'#ff8fa3',8);box(-17,-154,34,14,'#d9942c');poly([[-15,50],[15,50],[0,98]],'#ffe3b8');poly([[-5,82],[5,82],[0,98]],'#2a1230');done()}
// lá phiếu: ba dòng, mỗi dòng một hình phim và một ô trống
function laPhieu(x,y,s,rot,o={}){const {o:hien=1,chon=-1,sang=0}=o;at(x,y,rot,s);if(sang)glow(0,0,330,'#fff0b0',sang);box(-138,-184,290,384,'#00000030',10);box(-145,-195,290,384,'#fff4e2',10);box(-145,-195,290,52,'#c21f3c',10);box(-145,-160,290,17,'#c21f3c');for(let i=0;i<5;i++)spark(-100+i*50,-170,13,'#ffc857');
  for(let i=0;i<3;i++){const Y=-82+i*98;if(i)line(-120,Y-50,120,Y-50,'#e6cfae',4);at(-74,Y,0,.31);bieuTuong(i);done();const p=1+.12*max(0,sin(T*5-i*1.1))*hien;at(66,Y,0,p);box(-34,-34,68,68,'#2a1230',10);box(-27,-27,54,54,'#ffffff',6);done()}done()}
function bieuTuong(k){if(k===0){dot(0,0,100,'#0e4452');for(const d of[-1,1])for(let i=0;i<3;i++)arrow(d*14,(i-1)*36,d*82,(i-1)*46,'#ff8a35',13);line(0,-84,0,84,'#fff2c0',9)}
  if(k===1){dot(0,0,100,'#b3182c');for(let i=0;i<6;i++){const a=i/6*TAU;arrow(cos(a)*92,sin(a)*92,cos(a)*34,sin(a)*34,'#bfe4ff',12)}dot(0,0,16,'#ffffff')}
  if(k===2){dot(0,0,100,'#22384f');for(let i=0;i<6;i++){at(0,0,i/6*TAU);line(0,0,0,-74,'#cfe2ea',10);line(0,-44,-20,-64,'#cfe2ea',9);line(0,-44,20,-64,'#cfe2ea',9);done()}}}
// mặt tiền rạp. gốc: giữa chân nhà
function matTien(x,y,s,sc,o={}){const {b=0,e=0,bien='COMING SOON'}=o,t=sc.t;at(x,y,0,s);
  box(-470,-470,940,480,'#a8283f');box(-470,-470,940,34,'#ffc857');for(let i=0;i<8;i++)box(-450+i*120,-436,56,446,'#8c1b3a');path('M-300-460V-640Q-300-760 0-770Q300-760 300-640V-460Z','#c93a48');path('M100-767Q300-752 300-640V-460H150V-640Q150-720 100-767Z','#9c2440');path('M-300-460V-640Q-300-760 0-770Q300-760 300-640V-460H276V-634Q276-736 0-746Q-276-736-276-634V-460Z','#ffc857');
  // mặt trời trang trí và quạt
  for(let i=0;i<9;i++){const a=-PI+i/8*PI;poly([[0,-500],[cos(a-.12)*190,-500+sin(a-.12)*190],[cos(a+.12)*190,-500+sin(a+.12)*190]],i%2?'#ffd98a':'#ff8a5c')}dot(0,-500,64,'#ffc857');dia(0,-506,60,'hong',{rot:t*.4,sy:1});
  // biển hộp đèn, bóng đèn chạy
  box(-420,-476,840,150,'#2a0e24',18);box(-396,-454,792,106,mix('#fff2cf','#c9a07a',e*.6*(.5+.5*sin(t*14))),8);text(0,-399,bien,82,{c:'#2a0e24',w:900});for(let i=0;i<30;i++){const X=-406+i*28,on=(i+max(0,floor(t*7)))%3===0;for(const Y of[-465,-337]){dot(X,Y,8,on?'#fff6c9':'#d9942c');if(on)glow(X,Y,26,'#ffd98a',.6)}}
  // ba tủ áp phích, cửa
  box(-90,-296,180,306,'#5a1028',14);box(-78,-284,74,290,'#ffcf7a',6);box(4,-284,74,290,'#ffcf7a',6);dot(-14,-140,7,'#8c1230');dot(14,-140,7,'#8c1230');glow(0,-120,230,'#ffd98a',.45);
  for(let i=0;i<3;i++)apPhich(i,[-350,-200,275][i],-160,i===2?150:124,{sang:clamp(.25+b*3-i),ten:0});done()}

// ==== src/12-gian.js
// ===== RẠP NỞ RA, VŨ TRỤ GIÃN, CÁI NÚM =====
// lưới không gian phối cảnh: chiếu (X,Z) trên mặt phẳng y=cao
function chieu(X,Z,o){const z=max(.12,Z),f=o.f||900;return[o.cx+(X-(o.x||0))*f/z/1,o.cy+(o.cao||1.1)*f/z,f/z]}
function luoiPC(o){const {c='#ffffff',buoc=1,a=.6,n=16,xa=16,w=4,song}=o;g.save();for(let j=0;j<=n*2;j++){const X=(j-n)*buoc;g.beginPath();let d=0;for(let k=0;k<=26;k++){const Z=.35+k*k*xa/676,p=chieu(X,Z,o),h=song?song(X,Z)*p[2]:0;d++?g.lineTo(p[0],p[1]+h):g.moveTo(p[0],p[1]+h)}g.globalAlpha=a*.75;pen(c,w*.6)}
  const M=floor(xa/buoc);for(let k=0;k<=M;k++){const Z=(k+1-frac(o.z||0))*buoc;if(Z<.35)continue;g.beginPath();let d=0;for(let j=0;j<=40;j++){const X=(j-20)*n*buoc/20,p=chieu(X,Z,o),h=song?song(X,Z)*p[2]:0;d++?g.lineTo(p[0],p[1]+h):g.moveTo(p[0],p[1]+h)}g.globalAlpha=a*clamp(1.3-Z/xa);pen(c,clamp(w*2.6/Z,1.2,w*2))}g.restore()}
// ghế nhung nhìn thẳng, để thiên hà ngồi
function gheNgoi(x,y,s){at(x,y,0,s);softShadow(0,92,120,20,.4);box(-96,-92,192,170,'#7a1533',44);box(-84,-80,168,140,'#c42f4a',36);for(let i=0;i<3;i++)dot(-44+i*44,-34,6,'#7a1533');box(-104,22,208,60,'#a8233f',26);box(-104,18,208,40,'#d9445a',20);box(-118,-16,34,98,'#8c1b3a',16);box(84,-16,34,98,'#6e1430',16);done()}
function daiThienVan(x,y,s,o={}){const {huong=-1,mo=1,c='#e8eef7',nguoi=0}=o;at(x,y,0,s);box(-120,-90,240,120,dark(c,.22),6);box(-120,-90,120,120,c,6);box(-132,-104,264,22,'#ff8a5c',8);g.save();g.beginPath();g.arc(0,-104,118,PI,0);g.closePath();fill(c);g.clip();dot(56,-90,120,alpha('#33436e',.35));at(0,-104,huong*.62);box(-26*mo,-130,52*mo,140,'#1b2350');done();g.restore();at(0,-126,huong*.62);box(-19,-150,38,130,'#33436e',8);box(-24,-168,48,34,'#ffc857',8);oval(0,-168,24,8,'#9fe6ff');done();for(let i=0;i<3;i++)box(-90+i*34,-56,18,28,'#ffd98a',4);box(48,-50,34,80,'#33436e',4);done()}
KZ.enter({'nang-luong-toi':{type:'iris',x:960,y:470,len:.7}});
KZ.film({
// nhìn thẳng từ trên xuống: thảm đỏ giãn như bột
'hang-ghe'(s){const n=s.on('floor is growing',5.6,.1,x=>smooth(x)),w=s.on('Nobody walks',.5),e=s.on('every other row',2,.6),k=1+1.25*n;bg('#0a2236','#0f3b52','#14566a');stars({n:120,seed:11});camera(960,540,lerp(1.22,.98,smooth(s.p)),lerp(-.16,.05,smooth(s.p)));
  // thảm: từng dải theo hàng, khe hở lộ trời
  const G=236*k,off=540;for(let r=-3;r<=3;r++){const y=off+r*G,h=214+60*n;for(let j=0;j<1;j++){const wv=i=>7*sin(i*1.3+r*2+s.t*.8);g.beginPath();g.moveTo(-500,y-h/2);for(let i=0;i<=20;i++)g.lineTo(-500+i*150,y-h/2+wv(i)*(1+n*2));for(let i=20;i>=0;i--)g.lineTo(-500+i*150,y+h/2+wv(i+7)*(1+n*2));g.closePath();fill('#8c1230');box(-500,y-h/2+22,3000,10,'#ffc857');box(-500,y+h/2-32,3000,10,'#ffc857')}
    for(let i=0;i<16;i++){at((i-1)*170,y,PI/4);box(-30,-30,60,60,'#a8233f',6);box(-14,-14,28,28,'#c94a4a',4);done()}
    // sợi thảm kéo dài giữa các hàng
    if(n>.02&&r<3)for(let i=0;i<34;i++){const x=-420+i*82+30*rand(i+r*9),a=y+h/2-4,b=y+G-h/2+4;if(b>a+3){const m=(a+b)/2,th=lerp(16,3,n);g.save();fade(lerp(1,.75,n));curve(x,a,x+14*sin(i+r),m,x+10*rand(i),b,i%3?'#8c1230':'#c94a4a',th);g.restore()}}
    const nn=8;for(let i=0;i<nn;i++){const x=960+(i-(nn-1)/2+((r+9)%2?.0:.5))*248*lerp(1,1.16,n),M=['cam','lam','hong','ngoc','tim','vang','bac'][(i*3+r+21)%7];at(x,y,0);box(-88,-74,176,150,'#5a1024',34);box(-80,-70,160,124,'#c42f4a',30);box(-88,46,176,34,'#7a1533',16);box(-98,-50,24,112,'#7a1533',12);box(74,-50,24,112,'#7a1533',12);done();dia(x,y-6,82,M,{rot:s.t*.3+i,sy:1});dot(x,y-6,26,TH[M][3]);if((i+r+20)%3===0)at(x,y-6,i),muTren((i+r+20)%4),done()}}
  // người soát vé đứng yên làm mốc, không ai đi: dấu chân mờ gạch chéo
  if(e>0)for(const d of[-1,1])for(const x of[300,1620]){const y=540+d*lerp(60,G*.5-50,e);g.save();fade(e*.95);arrow(x,540+d*24,x,y+d*70*e,'#fff2cf',18,e);g.restore()}
  done();vignette(.35)},
'vu-tru-gian'(s){const a=s.on('running away',.5),n=s.on('is stretching',3.8,.3,x=>smooth(x)),e=s.on('almost fourteen',1.4,.2),b=lerp(1.05,2.25,n)+.02*s.t;bg('#04222e','#0a4a55','#138077','#5fd0a4');stars({n:110,seed:21,a:.8});for(let i=0;i<4;i++)glow(300+i*460,330+60*sin(i),340,i%2?'#1fae96':'#0d6b86',.4);const vao=inOut((s.t-.6)/3.4);[[250,250,170,'hong'],[1660,200,210,'lam'],[960,130,110,'vang'],[620,90,60,'tim'],[1290,300,54,'cam']].forEach(([x,y,r,m],i)=>dia(lerp(960,x,lerp(.82,1.18,n)),y+lerp(60,0,n),r*lerp(1,.8,n),m,{rot:s.t*.08+i,ng:.5*i,a:.55}));camera(lerp(960,960,vao),lerp(790,540,vao),lerp(1.95,1,vao),lerp(-.07,0,vao));
  const o={cx:960,cy:lerp(330,380,n),cao:1.25,f:860,c:'#a8ffe0',buoc:b,a:.75,n:14,xa:15,z:0,x:.25*sin(s.t*.3)};luoiPC(o);
  const L=[[-2,5,'tim','chop'],[2,5,'cam',''],[0,5,'ngoc','no'],[-1,3.0,'lam','kinhtron'],[1,3.0,'hong','hoa'],[-2,3.0,'vang','len'],[2,3,'tim',''],[0,1.72,'cam','kinh']];
  L.forEach(([i,z,m,u],j)=>{const p=chieu(i*b*.98,z*lerp(1,1.12,n),o),sc=p[2]/218*(z<2?.72:1);gheNgoi(p[0],p[1]-60*sc,sc*.92);thienHa(p[0],p[1]-128*sc,96*sc,m,{mu:u||undefined,look:a>0?[clamp(-i*.7,-1,1)*(1-n)+clamp(i,-1,1)*n*.6,.1]:[0,.2],smile:lerp(.7,-.1,n),open:.2*n,brow:n>.3?.6*n:undefined,rot:s.t*.2+j,quang:.15,ng:-.1})});
  // vạch thước giữa hai ghế giãn theo
  const p=chieu(-b*.98,3.0*lerp(1,1.12,n),o),q=chieu(b*.98,3*lerp(1,1.12,n),o);if(n>.02){g.save();fade(n*2);const y=p[1]+58;line(p[0],y,q[0],y,'#fff6cf',7);for(const x of[p[0],q[0]])line(x,y-22,x,y+22,'#fff6cf',7);g.restore()}
  if(e>0)tag(960,150,'13.8 billion years',{p:e,size:64,b:'#0c3a48',r:-.015});done();vignette(.3)},
'dang-le'(s){const p=s.on('slowing down',.6),k=s.on('pulls on',.8,.3,outBack),x=s.on('all that distance',2,.3),g0=300+110*s.p+120*x+26*sin(s.t*2.2)*k;bg('#7a2a16','#d9702b','#ffb84a','#ffe08a');rays(960,560,{n:18,c:'#fff3c0',a:.16});for(let i=0;i<5;i++)dia([150,520,1130,1500,1800][i],[150,100,130,90,230][i],[70,40,48,56,84][i],['hong','bac','tim','lam','ngoc'][i],{rot:s.t*.1+i,a:.75});
  camera(960,560,lerp(1.18,1,smooth(s.p*1.3)),.045*sin(s.t*.6));
  // mặt đất lưới cong đang kéo hai người ra
  g.save();fade(.55);for(let i=-9;i<=9;i++){const u=960+i*(110+34*s.p);curve(u,860,960+(u-960)*1.5,960,960+(u-960)*2.4,1200,'#8c3416',6)}for(let j=0;j<5;j++)line(-300,870+j*j*18+j*24,2300,870+j*j*18+j*24,'#8c3416',5+j);g.restore();
  const y=600,cx=960,L=cx-g0,R=cx+g0;const run=8*sin(s.t*22)*k;
  // dây chun xoắn
  const ds=(yy,c,w)=>{const am=lerp(26,5,k);g.beginPath();for(let i=0;i<=40;i++){const q=i/40,X=lerp(L+150,R-150,q),Y=yy+lerp(70,0,k)*sin(q*PI)+am*sin(q*26+s.t*3)*sin(q*PI);i?g.lineTo(X,Y):g.moveTo(X,Y)}pen(c,w)};ds(y+20,'#5a1430',26);ds(y+14,'#ff5a7a',17);ds(y+9,'#ffb0c0',5);
  const gang=k>0?1:0;for(const d of[-1,1]){const X=d<0?L:R;thienHa(X+d*0,y+run*.3,200,d<0?'lam':'hong',{mu:d<0?'chop':'hoa',tilt:d*.2*k,look:[-d,.1],smile:gang?-.25:.3,open:gang*.25,brow:k*.9,mood:-.5*k,tay:d<0?[[40,72],[78,8]]:[[-78,8],[-40,72]],rot:s.t*.3*d,quang:.3});
    for(const f of[-1,1]){const fx=X+f*52-d*40*k,fy=870;limb(X+f*40,y+92,fx,fy,96,96,-d*.8,TH[d<0?'lam':'hong'][1],24);oval(fx-d*8,fy+6,36,15,'#5a1430')}
    if(k>.5)for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);g.save();fade((1-q)*k);dot(X-d*(70+q*150),884-q*50*rand(i+3),17*(1-q)+5,'#ffe9b0');g.restore()}}
  done();if(p>0&&x<.6){}vignette(.22,'#4a1408')},
'nam-1998'(s){const a=s.on('distant exploding stars',.6,.2),z=s.on('how fast it was slowing',1,.1,inOut),n1=s.on('It was not slowing',.5),u=s.on('It was speeding up',1.6,.1,inOut);
  if(z<1){camera(lerp(960,1180,z),lerp(560,250,z),lerp(1,3.4,z*z));bg('#0f2f6b','#3a63b8','#ff9f8a','#ffe0b0');stars({n:120,seed:5,a:.9});const nx=1180,ny=235,h=s.hit('distant exploding');dia(nx-90,ny+44,150,'bac',{ng:-.5,rot:1+s.t*.05,a:.85});if(h>0){glow(nx,ny,260*outBack(clamp(h/.5))*(1+.08*sin(s.t*9)),'#fff3c0',1);spark(nx,ny,150*outBack(clamp(h/.5)),'#ffffff',.2);shock(nx,ny,h,{r:420,c:'#fff3c0',w:26});burst(nx,ny,h,{r:300,n:30,size:12})}else dot(nx,ny,5,'#fff');
    peaks(840,'#5a5aa8',{n:5,h:260,seed:4,dx:40});peaks(960,'#33407f',{n:4,h:330,seed:9,dx:-60,snow:'#dfe8ff'});
    box(-200,955,2400,300,vgrad(955,1090,'#2b3a78','#1a2350'));for(let i=0;i<9;i++)poly([[i*240-80,1100],[i*240+20,960-50*rand(i)],[i*240+130,1100]],'#22306a');path('M-60 1140L90 880Q330 740 560 880L760 1140Z','#1d2858');path('M1130 1140L1320 850Q1560 720 1760 850L2000 1140Z','#1d2858');path('M90 880Q330 740 560 880L520 900Q330 790 130 900Z','#ffb29a');path('M1320 850Q1560 720 1760 850L1720 872Q1560 770 1360 872Z','#ffb29a');
    const xoay=outBack(clamp((s.t-.7)/1.6)),xoay2=outBack(clamp((s.t-1.3)/1.6));if(s.t<4)for(let i=0;i<3;i++){const q=(s.t-.5-i*.9)/.7;if(q>0&&q<1){g.save();fade(sin(q*PI));line(500+i*420+q*260,120+i*60+q*90,400+i*420+q*260,85+i*60+q*90,'#fff',5);g.restore()}}daiThienVan(330,826,1.35,{mo:xoay,huong:lerp(-.7,.95,xoay),c:'#fff1dc'});daiThienVan(1560,804,1.35,{mo:xoay2,huong:lerp(.6,-.75,xoay2),c:'#d8ecff'});
    for(const[i,X,Y,d]of[[0,520,892,1],[2,600,924,1],[3,1360,868,-1],[4,1290,908,-1]])folk(i,X,Y,.72,{dir:d,look:[.7,-.8],rh:a>0?[70,-150]:[50,-20],open:a*.5,smile:.6});if(a>0){g.save();fade(.35*a);line(400,640,nx,ny,'#fff3c0',5);line(1500,620,nx,ny,'#fff3c0',5);g.restore()}
    const t9=bump(s.t,.4,.9,3.4,3.9);if(t9>0)tag(960,960,'1998',{p:t9,size:76,b:'#e8425a'});done();if(z>.8)dim((z-.8)*3.4,'#fff3c0');return}
  // đồng hồ tốc độ của vũ trụ
  bg('#ffe9b8','#ffb27a','#e8596a');rays(960,760,{n:20,c:'#ffffff',a:.2,sp:.02+.0*u});const [qx,qy]=shake(16*u);camera(960-qx,540-qy,lerp(1.1,1,u));const CX=960,CY=800,R=600;dot(CX,CY,R+44,'#7a1f4d');dot(CX,CY,R+18,'#ffc857');dot(CX,CY,R,'#2a1040');clip(()=>g.arc(CX,CY,R,0,TAU),()=>{for(let i=0;i<9;i++)dia(CX+(rand(i)-.5)*1000*(1+u*.6),CY-150-rand(i*3)*380,50+50*rand(i*5),['lam','hong','cam','ngoc'][i%4],{rot:s.t*(.1+u)+i,a:.35})});
  for(let i=0;i<=20;i++){const q=PI+i/20*PI,b=i%5===0;line(CX+cos(q)*(R-24),CY+sin(q)*(R-24),CX+cos(q)*(R-(b?104:66)),CY+sin(q)*(R-(b?104:66)),i>14?'#ff5a6e':'#ffe9b8',b?16:8)}
  const g1=PI*1.32,hu=bump(s.t,s.at('how fast')+.5,s.at('how fast')+1.3,s.at('It was not')-.1,s.at('It was not')+.35),A=lerp(PI*1.5-.26*hu+.05*sin(s.t*14)*n1*(1-u),PI*1.86,u)+.02*sin(s.t*30)*u;
  // kim dự đoán (nét đứt) đi xuống
  g.save();g.setLineDash([26,20]);line(CX,CY,CX+cos(lerp(PI*1.5,g1,smooth((s.t-s.at('how fast'))/1.6)))*430,CY+sin(lerp(PI*1.5,g1,smooth((s.t-s.at('how fast'))/1.6)))*430,'#ffffff88',14);g.restore();
  poly([[CX+cos(A)*500,CY+sin(A)*500],[CX+cos(A+PI/2)*26,CY+sin(A+PI/2)*26],[CX+cos(A-PI/2)*26,CY+sin(A-PI/2)*26]],'#ff5a6e');dot(CX,CY,62,'#ffc857');dot(CX,CY,34,'#7a1f4d');if(u>0)speedLines({n:26,a:.35*u,sp:2.4,c:'#ffffff'});
  for(const[i,X,d]of[[0,210,1],[3,1720,-1]])folk(i,X,1120,1.9,{dir:d,look:[.8,-.5],mood:.8,open:.2+.5*u,smile:.1,lh:[-52,-150*u-20],rh:[60,-160*u-20]});done();vignette(.2,'#7a1f4d')},
'nang-luong-toi'(s){const h=s.on('something is pushing',.9,.1),c=s.on('about seventy percent',1.5,.15,inOut),z=s.on('It is about',.8,.2,inOut),q=s.on('nobody knows',.7,.1);
  bg('#120526','#2c0b52','#571a7a');motes(40,{c:['#c99bff','#ff9fd0'],a:.5});
  if(z<1){camera(960,540,1+z*1.6);const P=230+240*h+18*sin(s.t*3);
    // sóng tối căng phồng giữa đám thiên hà
    for(let j=5;j>=0;j--)blob(960,540,P*(1.1+.2*j)-20,['#1a0636','#2a0c55','#3b1470','#4c1d8a','#5e279f','#7434b8'][j],{seed:j+2,n:14,amp:.09,sp:1.1});blob(960,540,P*.9,'#0b0218',{seed:4,n:14,amp:.1,sp:1.3});if(h>.4){const m=(h-.4)/.6;for(const d of[-1,1])oval(960+d*64,520,24*m,(blink(s.t,1)>.5?3:32)*m,'#e9d2ff')}
    for(let i=0;i<8;i++){const a=i/8*TAU+.3+s.t*.03,R=P*1.35+190+40*sin(i*3);const X=960+cos(a)*R*1.45,Y=540+sin(a)*R*.86;thienHa(X,Y,104+20*rand(i),['cam','lam','ngoc','hong','vang','tim','bac','cam'][i],{look:[-cos(a),-sin(a)],smile:-.2*h,open:.3*h,brow:.8*h,tilt:.2*sin(s.t*3+i)*h,rot:s.t*.2+i});if(h>.3){g.save();fade((h-.3));arrow(960+cos(a)*P*1.25,540+sin(a)*P*.95,960+cos(a)*P*1.75,540+sin(a)*P*1.25,'#e9b8ff',13);g.restore()}}done()}
  if(z>.35){g.save();fade((z-.35)/.65);const X=880,Y=520,R=390;bg('#1b0838','#4a1a78','#b04a9a');for(let i=0;i<5;i++)oval(960,1010,900-i*120,120-i*14,i%2?'#3b1260':'#2f0d50');
    glow(X,Y,640,'#c26bff',.5);dot(X,Y,R+16,'#ffffff30');dot(X,Y,R,'#2a0d4a');clip(()=>g.arc(X,Y,R,0,TAU),()=>{const yy=Y+R-2*R*.66*c;for(let i=0;i<8;i++)thienHa(X-250+i*76,Y-170-100*rand(i*3)*1,50,['cam','lam','ngoc','hong','vang','bac','cam','hong'][i],{quang:.1,rot:s.t*.3+i,look:[0,.8],mood:.5});water(yy,'#0b0218',{amp:16,line:'#8d5cff',a:1});g.save();fade(.6);water(yy+40,'#1d0a3c',{amp:12,line:'#c26bff'});g.restore();if(c>.6)for(const d of[-1,1])oval(X+d*56+40*sin(s.t*.8)*q,Y+110,20,blink(s.t,2)>.5?3:27,'#e9d2ff')});ring(X,Y,R,'#e9d2ff',14);shine(X,Y,R,.55);path(`M${X-170} ${Y+R-20}Q${X} ${Y+R+40} ${X+170} ${Y+R-20}L${X+220} ${Y+R+80}H${X-220}Z`,'#ffc857');
    if(c>.1)bigNumber(1560,430,'70%','',{p:c*1.4,size:230,c:'#ffd37a'});ban(1560,1040,1.5,{dir:-1,look:[.9,-.3],lh:[-52,-20],rh:[74,-120],smile:.1-.4*q,open:.1*q,mood:.8,hold(){at(0,0,.0,1);box(-6,-10,12,60,'#7a1533',5);dot(0,-46,42,'#ffc857');dot(0,-46,33,'#bfeaff88');done()}});
    if(q>0)for(let i=0;i<3;i++){g.save();fade(q);text([1330,1770,1830][i],[660,630,800][i]+14*sin(s.t*2+i),'?',lerp(70,120,q)*[.9,1,.75][i],{c:'#ffb8e6',w:900});g.restore()}g.restore()}vignette(.3)},
'num-van'(s){const a=s.on('one knob',.6,.3),u=s.on('Turn it up',.7,.1,outBack),d=s.on('Turn it below zero',.8,.1,inOut),n=s.on('Or never touch it',.6,.05),v=u*(1-d)+(-1)*d*(1-n)+0*n,k=inOut((s.t-.5)/1.5);
  bg('#0c3d38','#14574d','#1d7462');for(let i=0;i<8;i++)for(let j=0;j<5;j++){dot(120+i*240,90+j*240,9,'#0a302c');dot(118+i*240,87+j*240,6,'#5fc7a4')}for(let i=0;i<9;i++)line(i*240,-50,i*240,1200,'#0f4a42',8);
  camera(lerp(960,960,k),lerp(700,540,k),lerp(2.3,1,k),lerp(.1,0,k));
  // ba áp phích trên tường máy
  const nh=i=>.95*bump(s.t,s.at('three movies')-.2+i*.28,s.at('three movies')+.1+i*.28,s.at('The knob')-.2+i*.1,s.at('The knob')+.4+i*.1),W3=[clamp(max(u*(1-d),.12,nh(0))),clamp(max(d*(1-n),.12,nh(1))),clamp(max(n,.12,nh(2)))];
  [[1,0],[-1,1],[0,2]].forEach(([_,i],j)=>{const X=[1640,280,960][i],Y=[400,400,175][i],z=W3[i];if(z>.3)glow(X,Y,430,['#ff8a35','#ff4f9a','#9fd6ee'][i],.6*z);apPhich(i,X,Y,i===2?210:290+40*z,{sang:z,rot:i===2?0:(i?-.05:.05)})});
  // ống dẫn từ núm tới áp phích
  for(const[i,x0,y0,x1,y1]of[[0,1240,700,1640,650],[1,680,700,280,650]]){curve(x0,y0,(x0+x1)/2,y0+90,x1,y1,'#0a302c',34);curve(x0,y0-4,(x0+x1)/2,y0+84,x1,y1,W3[i]>.3?['#ff8a35','#ff4f9a'][i]:'#2f8f7a',18)}
  dot(960,740,330,'#0a302c');dot(960,732,318,'#22806c');dot(960,732,300,'#14574d');num(960,740,176,v,{});
  if(a>0&&n<1){const an=v*2.16-PI/2,hx=960+cos(an)*150,hy=740+sin(an)*150;const o=(1-n);tayBan(hx+80*(1-o)+110,hy+230+500*(1-a)+500*n,1.3,-.35+v*.2,{dir:1});tayBan(hx+80*(1-o)+110,hy+230+500*(1-a)+500*n,1.3,-.35+v*.2,{dir:1,truoc:1})}
  done();vignette(.35,'#04201c')},
'den-tat'(s){const a=s.on('all the way up',.5,.1),t=s.on('Lights',.9,.05),e=s.hit('Lights');const [qx,qy]=e>.25&&e<.9?shake(26*(1-(e-.25)/.65)):[0,0];camera(960+qx,lerp(500,540,s.p)+qy,lerp(1.02,1.16,inOut(s.p)));khanPhong(()=>{const c=clamp((e-.2)/.25);bg(...(e>0?['#0c3a4a','#f0772b','#ffc16b']:['#0f4650','#1b7a7c']));if(e>0){glow(960,540,900,'#fff0c0',1);for(let i=0;i<14;i++){const a=i/14*TAU+.2,r=lerp(100,560,outCubic(c));at(960+cos(a)*r*1.5,540+sin(a)*r,a+i);const d=170;poly([[-d,-d*.5],[d*.4,-d*.8],[d,d*.3],[-d*.1,d*.8]],i%2?'#0c3a4a':'#1f6f74');done()}if(c>0){at(960,560,-.03,lerp(2.6,1,outCubic(c)));text(0,0,'THE RIP',330,{c:'#fff6dc',w:900,outline:40,oc:'#7a1b12'});done()}xuoc(.6)}else{num(960,520,260,.2+.8*a)}},{tat:e>0?1:.9,sang:e>0?'#ffb46a':'#ffe2b0',dau:.0});done();
  // đèn trần tắt từng dãy
  for(let i=0;i<4;i++){const o=1-clamp((e+.1-i*.14)/.1);if(o>0){g.save();fade(o);for(const d of[-1,1]){const x=960+d*(330+i*190),y=70+i*26;glow(x,y,340,'#ffd98a',.55);dot(x,y,26,'#fff6d0');path(`M${x-46} ${y}Q${x} ${y-70} ${x+46} ${y}Z`,'#ffc857')}g.restore()}}dim(.5*clamp(e/.12)*(1-clamp((e-.16)/.1)),'#10020a');vignette(.4)},
});
function muTren(k){const C=['#2d1a52','#ffd98a','#2aa79b','#ff8a3d'][k];oval(0,0,48,44,C);oval(-3,-4,30,27,lite(C,.18));if(k===1)ring(0,0,30,'#e8425a',7);if(k===2)dot(0,0,11,'#ffe3a8')}

// ==== src/20-xe-toac.js
// ===== PHIM MỘT: THE RIP. Máy cầm tay, cam và lục lam, đếm ngược =====
const tayMay=(k=1)=>[k*(6*sin(T*2.1)+3*sin(T*5.3+1)),k*(5*sin(T*1.7+2)+3*sin(T*4.6)),k*(.006*sin(T*1.9)+.003*sin(T*4.1))];
function cam1(x,y,z,k=1,r=0){const m=tayMay(k);camera(x+m[0],y+m[1],z,r+m[2])}
function manhMay(x,y,s,c,seed,toac=0){at(x,y,0,s);for(let i=0;i<5;i++){const d=(i-2)*(64+toac*70);blob(d,18*sin(i*2+seed),52+16*rand(seed+i),c,{seed:seed+i,amp:.12,sp:.4,sy:.62})}for(let i=0;i<4;i++)if(toac>0){const d=(i-1.5)*(64+toac*70);curve(d,-10,d+20*toac,20,d,40,alpha(c,.8),9*(1-toac)+2)}done()}
// hộp nhỏ in hình trên trang kịch bản
function trang(x,y,w,rot,k,chu,o={}){const {p=1,so=5}=o;at(x,y,rot,w/260*p);box(-124,-160,260,330,'#00000040',6);box(-130,-168,260,330,'#fff4e2',6);box(-130,-168,260,18,'#e8743a');for(let i=0;i<3;i++)dot(-108,-110+i*110,9,'#1f4a55');
  at(8,-46,0,1);dot(0,0,88,'#0e4452');if(k===0){for(let i=0;i<5;i++){const a=i*1.26,z=outBack(so-i);if(z>0)dia(cos(a)*48,sin(a)*42,34*z,['cam','lam','hong','ngoc','vang'][i],{rot:i+T*.5})}}if(k===1)dia(0,0,86,'cam',{rot:1,sy:.8});if(k===2){dot(0,0,20,'#ffc95a');for(let i=1;i<4;i++)ring(0,0,18+i*20,'#7fd0c8',4,i*.7,i*.7+4.6);dot(44,-26,9,'#5cc4ff')}if(k===3){g.drawImage(traiDatAnh(),-72,-72,144,144);line(-40,-70,10,-10,'#ff7a2a',10);line(10,-10,-14,20,'#ff7a2a',10);line(-14,20,40,72,'#ff7a2a',10)}if(k===4){for(let i=0;i<3;i++){at(0,0,i*PI/3);g.beginPath();g.ellipse(0,0,74,26,0,.4*i,TAU*.82+.4*i);pen('#7fd0c8',6);done()}dot(0,0,15,'#ff8a35')}done();
  if(chu)text(8,96,chu,40,{c:'#1a2f3a',w:900,max:230});else for(let i=0;i<2;i++)box(-70,84+i*28,156-i*40,12,'#d8c4a8',6);done()}
// Trái Đất tách mảng: các múi có hạt giống, tách theo k
const MANH=[];(()=>{const R0=[0,.44,.76,1.04],n=[5,9,12];let id=0;for(let v=0;v<3;v++)for(let i=0;i<n[v];i++){const a0=(i+(v*.37))/n[v]*TAU,a1=a0+TAU/n[v],r0=R0[v],r1=R0[v+1],pts=[];const j=(q,r)=>{const h=rand(floor(q*50+.5)+r*91);return[cos(q)*r*(1+(r>1?0:.09*(h-.5))),sin(q)*r*(1+(r>1?0:.09*(h-.5)))]};for(let q=0;q<=4;q++)pts.push(j(lerp(a0,a1,q/4),r1));if(r0)for(let q=4;q>=0;q--)pts.push(j(lerp(a0,a1,q/4),r0));else pts.push([0,0]);MANH.push({pts,a:(a0+a1)/2,r:(r0+r1)/2,v,id:id++})}})();
function traiDatVo(x,y,R,k,o={}){const {rung=0,loi=1}=o,im=traiDatAnh(),S=R/400;if(loi)glow(x,y,R*(1.1+k*1.1),'#ff8a35',.35+.5*clamp(k*4)),dot(x,y,R*.99*(1-clamp(k*.6)),rgrad(x,y,0,R,'#fffbe0','#ffc95a','#ff6a2a'));
  for(const m of MANH){const d=k*R*(.55+m.r*1.5)*(.8+.5*rand(m.id)),ro=k*(rand(m.id+5)-.5)*2.4,q=[(rand(m.id*3+floor(max(0,T*30)))-.5)*rung,(rand(m.id*5+floor(max(0,T*30)))-.5)*rung],cx=cos(m.a)*m.r*R,cy=sin(m.a)*m.r*R;g.save();g.translate(x+cos(m.a)*d+q[0]+cx,y+sin(m.a)*d+q[1]+cy);g.rotate(ro);const P2=m.pts.map(([u,v])=>[u*R-cx,v*R-cy]);
    if(k>.004){const th=R*.075*clamp(k*8);poly(P2.map(([u,v])=>[u*.985+th*.5,v*.985+th]),'#7a2412');poly(P2.map(([u,v])=>[u*.99+th*.25,v*.99+th*.5]),'#ff7a2a')}
    g.save();g.beginPath();poly2(P2);g.clip();g.drawImage(im,-450*S-cx,-450*S-cy,900*S,900*S);g.restore();if(k>.002)poly(P2,alpha('#ffd98a',.8*clamp(k*12)),3);g.restore()}}
function veTinh(x,y,s,rot=0){at(x,y,rot,s);poly([[-150,60],[150,60],[110,110],[-110,110]],'#2b4f86');poly([[-176,30],[176,30],[150,66],[-150,66]],'#3d6fb4');for(let i=-3;i<4;i++)line(i*44,32,i*38,64,'#1e3a68',4);path('M-120 26L-92-66Q0-116 92-66L120 26Z','#d9dfe8');path('M20 26L24-98Q64-92 92-66L120 26Z','#a4afc4');path('M-78-60Q0-104 78-60Q0-20-78-60Z','#33415f');at(-6,-86,-.25);oval(0,0,74,34,'#ffd37a');oval(0,-3,62,26,'#fff1c4');line(0,-4,0,-66,'#8a97b0',7);dot(0,-68,12,'#ff6a4a');done();box(-24,108,48,44,'#d9942c',6);done()}
KZ.enter({'phim1-mo':{type:'zoom',x:960,y:430,len:.7},'kich-ban-2003':{type:'wipe',dir:'left',len:.5},'ngan-ha':{type:'cut'},'mat-troi-nho':{type:'fade',len:.5,c:'#0a2230'},'nguyen-tu':{type:'zoom',x:900,y:540,len:.7},'cat-mot':{type:'flash',len:.35},'xa-lam':{type:'wipe',dir:'up',len:.6},'phim-hai':{type:'iris',x:960,y:540,len:.6}});
KZ.film({
'phim1-mo'(s){const w=s.on('One lit window',1.3,.3,inOut),u=s.on('above the clouds',1.6,.2,inOut),gio=lerp(.15,1,u),z=lerp(lerp(1.12,1.75,w),1.02,u);
  cam1(lerp(lerp(930,1180,w),960,u),lerp(lerp(600,640,w),lerp(500,470,u),u),z,1.2);
  ngonDoi('cam',{gio:gio*.8,xaDx:s.t*4,ve(){stars({n:80,seed:3,a:.8});glow(300,700,620,'#ffdf9a',.9);dot(300,690,120,'#fff0c0');
    // mây bị xé dạt sang hai bên, lộ khoảng tối kéo căng
    if(u>0){g.save();fade(u);for(let j=4;j>0;j--)oval(980,190,(150+j*120)*u,(36+j*30)*u,['#fff2c4','#ffb04a','#1f8f94','#0c4a5c'][j-1]+(j>2?'aa':''),-.08);oval(980,190,170*u,38*u,'#fffbe6',-.08);g.restore()}
    for(let i=0;i<9;i++){const x0=120+i*215,d=(x0-980>0?1:-1);manhMay(x0+d*u*(240+60*rand(i))+20*sin(s.t*.5+i),150+130*rand(i*3)+u*20,.95+.4*rand(i),i%2?'#ffd29a':'#f2955a',i+2,u*.9)}},
   matDat(){for(let i=0;i<7;i++){const q=(s.t*.13+i*.035),x=-120+q*2500,y=430+40*sin(i*2)-q*160+(u>0?-u*160:0),f=14*sin(s.t*9+i);curve(x-26,y-f,x-10,y-10,x,y,'#0a2836',6);curve(x,y,x+10,y-10,x+26,y-f,'#0a2836',6)}if(u>0)for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.5);g.save();fade(u*sin(q*PI));at(-100+q*2200,560+rand(i*3)*420-120*q,s.t*5+i);oval(0,0,13,6,i%2?'#ffb04a':'#c94a2a');done();g.restore()}}});
  done();xuoc(.45);vignette(.4,'#04141c')},
'kich-ban-2003'(s){const p=s.on('push grow forever',.7,.2),c=s.on('push grow forever',2.6,-.3),y3=bump(s.t,s.at('two thousand')-.1,s.at('two thousand')+.3,s.at('push grow')-.5,s.at('push grow')-.1);const mo=inOut(s.t/2.6),ve5=clamp((s.t-.1)/3)*5;cam1(lerp(1010,960,mo),lerp(500,540,mo)-20*s.p,lerp(1.95,1.02,mo),.8,lerp(-.13,-.03,mo));
  bg('#0f4650','#13606a','#0f4650');for(let i=-1;i<9;i++)box(-200,i*150,2500,8,'#0b3842');dot(960,520,900,rgrad(960,520,60,900,'#ffcf7aee','#ff9a4a88','#ff9a4a00'));
  // ba bóng người đổ lên bàn, ba cánh tay
  g.save();fade(.45);for(const[X,Y,a]of[[150,1090,.5],[960,1130,0],[1780,1090,-.5]]){at(X,Y,a,2.5);path('M-90 60Q-80-60 0-64Q80-60 90 60Z','#06222a');dot(0,-104,48,'#06222a');done()}g.restore();for(const[X,Y,a,ao,aT,S]of[[330,1010,.5,'#e8743a','#b8501f','#8b5148'],[1700,960,-.62,'#d9e4ea','#a9bcc8','#ffd0a1']]){const m=24*sin(s.t*1.6+X)*(1-c);tayBan(X+m,Y+300*c,1.1,a,{dir:X<900?-1:1,ao,aoT:aT,S,D:dark(S,.2),L:lite(S,.15),tro:X>900});tayBan(X+m,Y+300*c,1.1,a,{dir:X<900?-1:1,truoc:1,S,L:lite(S,.15)})}
  // cốc cà phê, thước, compa
  dot(236,250,92,'#00000033');dot(226,240,88,'#fff4e2');dot(226,240,68,'#5a2a1a');for(let i=0;i<2;i++){const q=frac(s.t*.3+i/2);g.save();fade(.5*sin(q*PI));curve(210+i*30,240,240+i*30,190-q*60,206+i*30,150-q*70,'#fff',10);g.restore()}at(1710,300,.5);box(-160,-22,320,44,'#ffc857',5);for(let i=0;i<14;i++)line(-148+i*23,-22,-148+i*23,i%2?-8:2,'#7b4a14',4);done();
  // trang kịch bản: chồng giữa bàn rồi bị gió lùa thành bậc thang
  const X=[330,650,970,1290,1610],Y=[760,640,520,410,310];for(let i=4;i>=0;i--){const q=outBack(clamp(c*1.9-(i)*.22)),pp=p*(1-clamp(q)),fx=960+16*sin(i*3)+pp*30*sin(s.t*20+i),fy=540-i*7-pp*24*abs(sin(s.t*17+i));trang(lerp(fx,X[i],q),lerp(fy,Y[i],q)+6*sin(s.t*2+i)*q,lerp(430,280,clamp(q)),lerp(.05*(i-2),.05*sin(i*2),q)+pp*.04*sin(s.t*23+i),i,null,{so:ve5})}
  // tờ nháp bay vào bàn từ hai phía
  for(const[i,t0,x0,y0,x1,y1,r]of[[0,.5,2300,200,1500,560,.5],[1,1.2,-300,300,420,560,-.35],[2,2,2300,1200,1400,850,.9]]){const q=outCubic((s.t-t0)/.9)*(1-c);if(q>0){at(lerp(x0,x1,q),lerp(y0,y1,q),r+2*(1-q));box(-108,-138,230,290,'#00000030',5);box(-115,-145,230,290,'#ffe9cc',5);for(let j=0;j<4;j++)curve(-80,-90+j*56,0,-120+j*56+30*sin(j+i),84,-86+j*56,'#c98a5a',7);done()}}
  if(c<.15){const gi=min(4,floor(max(0,ve5))),ga=gi*1.26,gp=min(4,gi+1)*1.26,gq=smooth(frac(ve5)*2-1),dang=ve5<5?1:0,hx=lerp(1130+30*sin(s.t*7),lerp(960+(8+cos(ga)*48)*1.65,960+(8+cos(gp)*48)*1.65,gq)+28+16*sin(s.t*24),dang),hy=lerp(690+20*sin(s.t*11),lerp(540+(-46+sin(ga)*42)*1.65,540+(-46+sin(gp)*42)*1.65,gq)-86+14*cos(s.t*27),dang);tayBan(hx+60,hy+220+900*c,1.15,-.5,{dir:1,ao:'#7a6cf0',aoT:'#5346bd',S:'#ffb27d',L:'#ffcfa5'});butChi(hx-28,hy+6+900*c,.8,.5);tayBan(hx+60,hy+220+900*c,1.15,-.5,{dir:1,truoc:1,S:'#ffb27d',L:'#ffcfa5'})}
  if(y3>0)tag(960,170,'2003',{p:y3,size:84,b:'#e8425a'});if(c>.6){g.save();fade((c-.6)*2.5);arrow(230,1010,1700,560,'#fff2cf',14,clamp((c-.6)*2.5));g.restore()}
  if(p>0&&c<.5)for(let i=0;i<8;i++){const q=frac(s.t*1.3+i/8);g.save();fade(p*(1-c*2)*sin(q*PI));curve(-100+q*2100,200+i*110,100+q*2100,160+i*110,300+q*2100,220+i*110,'#fff2cf',6);g.restore()}done();xuoc(.4);vignette(.45,'#04141c')},
'cum-thien-ha'(s){const b=s.hit('break up'),k=b>0?.13*outCubic(b/.5)+.87*smooth((b-.3)/4.6):0,g2=s.on('lose their grip',1,.1),a=s.on('suddenly alone',1.2,.4,inOut);bg('#06222e','#0d4a55','#f0772b');glow(960,1080,1100,'#ff8a35',.8);for(let i=0;i<60;i++){const an=rand(i)*TAU,r0=120+rand(i*3)*900,r=r0*(1+k*1.6+b*.0);dia(960+cos(an)*r*1.3,540+sin(an)*r*.8,14+20*rand(i*7),['cam','bac','ngoc','vang'][i%4],{rot:s.t*.3+i,a:.7,ng:i})}
  const [qx,qy]=b>0&&b<1.2?shake(34*(1-b/1.2)):[0,0];cam1(960+qx,540+qy,lerp(1.2,1.0,smooth(s.t/1.6)),1.4,.05*sin(s.t*.7));if(b>0)shock(960,540,b,{r:1200,c:'#fff2c4',w:60,dur:.9});
  const L=[[-560,-230,170,'lam','chop'],[-180,-310,140,'vang','no'],[230,-290,160,'hong','hoa'],[610,-190,150,'tim','kinhtron'],[-660,170,150,'ngoc','len'],[-270,60,200,'cam','chuong'],[210,80,190,'bac',''],[620,210,170,'cam','kinh'],[-60,330,150,'lam','']];
  const pos=L.map(([x,y],i)=>{const an=atan2(y,x),d=(i===1?.25:1)*(k*(190+120*rand(i))+g2*50+a*160);return[960+x*lerp(.92,1,smooth(s.t/2))+cos(an)*d*1.25+(1-k)*8*sin(s.t*9+i)*smooth((s.t-.8)/1.6),540+y+sin(an)*d]});
  // tay nắm tay: dây sáng nối, căng rồi đứt
  if(b<3)for(const[i,j]of[[0,1],[1,2],[2,3],[0,5],[4,5],[5,6],[6,7],[3,7],[5,8],[6,8],[4,0],[1,5],[2,6]]){const A=pos[i],B=pos[j],dut=b-(i*7+j*3)%9*.16,qd=clamp(dut/.5);if(qd>=1)continue;if(qd>0){const X1=(A[0]+B[0])/2,Y1=(A[1]+B[1])/2;for(const[P0,mm]of[[A,L[i][3]],[B,L[j][3]]])line(P0[0],P0[1],lerp(X1,P0[0],outCubic(qd)),lerp(Y1,P0[1],outCubic(qd)),TH[mm][1],17);burst(X1,Y1,dut,{r:110,n:9,dur:.5,size:12});continue}g.save();fade(1);line(A[0],A[1],(A[0]+B[0])/2,(A[1]+B[1])/2,TH[L[i][3]][1],17);line(B[0],B[1],(A[0]+B[0])/2,(A[1]+B[1])/2,TH[L[j][3]][1],17);dot((A[0]+B[0])/2,(A[1]+B[1])/2,17,'#fff2c4');g.restore()}
  L.forEach(([x,y,r,m,u],i)=>i===1&&a>0||thienHa(pos[i][0],pos[i][1],r*(1-.5*k-.25*a),m,{mu:u||undefined,look:k>.05?[-sin(i),.3]:[sin(i*2),.2],smile:k>.05?-.6:-.1,open:k>.05?.7:.1,brow:.9,tilt:k*(rand(i)-.5)*2,rot:s.t*.3+i,quang:.2}));
  if(a>0){const q=s.t-s.at('suddenly alone')+.4;thienHa(lerp(pos[1][0],1050,a)-q*30,lerp(pos[1][1],580,a),lerp(140*(1-.5*k),340,a)*(1-.05*q),'vang',{mu:'no',look:[-.5+.9*sin(s.t*2.4),0],smile:-.8,open:0,brow:1,rot:s.t*.2,quang:.6,nuoc:.8})}
  done();xuoc(.4);vignette(.45,'#04141c')},
'ngan-ha'(s){const k=pow(clamp((s.t-s.at('comes undone')+.3)/4.6),.85),c=s.on('it reaches ours',.8,.4);bg('#04141f','#0b3440','#7a3418');glow(960,600,1000,'#ff8a35',.35+.3*k);stars({n:70,seed:31,a:.5});
  cam1(960,lerp(560,540,s.p),lerp(.92,1.16,s.p),1.2,lerp(-.25,.12,s.p));const X=960,Y=540;
  // đĩa: ánh sáng nền tan, sao thành tàn lửa
  at(X,Y,-.22,1,.56);glow(0,0,820,'#ffb04a',.5*(1-k*.7));for(let j=0;j<4;j++){g.save();fade(clamp(1.1-k*1.5));canhXoan(j*PI/2+s.t*.12,4.4,120,.42,170,j%2?'#e8743a':'#c9502a');canhXoan(j*PI/2+.14+s.t*.12,4.1,120,.42,80,j%2?'#ffc06b':'#ff9a4a');g.restore()}done();
  for(let i=0;i<520;i++){const arm=i%4,u=pow(rand(i+2),.7),q=arm*PI/2+u*4.5+s.t*.12+.3*(rand(i*3)-.5),r=(130*exp(.42*u*4.2)+70*(rand(i*5)-.5))*(1+k*(1.1+1.6*rand(i*7))),x0=cos(q)*r,y0=sin(q)*r*.56,ca=cos(-.22),sa=sin(-.22),x=X+x0*ca-y0*sa+k*40*sin(s.t*2+i),y=Y+x0*sa+y0*ca-k*260*rand(i*11)*(.3+.7*k),z=2.4+4.6*rand(i*13)+k*4*rand(i);if(x<-200||x>2120||y<-200||y>1280)continue;g.save();fade(.6+.4*sin(s.t*6+i));dot(x,y,z,i%5===0?'#fffbe0':i%3?'#ffc95a':'#ff8a35');if(k>.1&&i%4===0){const d=hypot(x-X,y-Y)||1;line(x,y,x-(x-X)/d*34*k,y-(y-Y)/d*34*k,'#ff8a3588',z*.8)}g.restore()}
  dot(X,Y,130*(1-k*.75),rgrad(X,Y,0,130,'#fffbe0','#ffc95a',alpha('#ff8a35',.1)));
  // nhãn: ta ở đây
  const me=bump(s.t,s.at('it reaches ours')-.1,s.at('it reaches ours')+.4,s.at('comes undone')+.5,s.at('comes undone')+1);if(me>0){const x=X+330,y=Y+120;ring(x,y,34+6*sin(s.t*6),'#ffffff',6);line(x+36,y+24,x+130,y+92,'#ffffff',5);nha(x+190,y+190,.55*me,{khoi:0,p:{}})}
  // tàn lửa lớn sát ống kính
  if(k>0)for(let i=0;i<12;i++){const q=frac(rand(i)+s.t*.3),an=rand(i*3)*TAU,r=200+q*1300;g.save();fade(k*sin(q*PI)*.9);glow(960+cos(an)*r,540+sin(an)*r,26+80*q,'#ffb04a',.8);dot(960+cos(an)*r,540+sin(an)*r,5+12*q,'#fff2c4');g.restore()}
  done();xuoc(.4);vignette(.4,'#04141c')},
'ba-thang'(s){const st=s.on('beats the Sun',.6,.1),o=s.on('The outer planets',1.6,.2),e=s.hit('our turn'),eT=s.hit('Tonight'),k=eT>.1?pow(clamp((eT-.1)/1.55),2.2):0,z=s.on('Tonight',.9,.5,inOut);bg('#04202c','#0a3a46','#0e5560');stars({n:120,seed:17});cam1(lerp(lerp(1060,930,smooth(s.t/5)),1120,z),lerp(540,560,z),lerp(lerp(1.5,1.12,smooth((s.t-1.2)/2.6)),1.2,z),1,.1*sin(s.t*.4)-.1);
  const X=960,Y=540,Rr=[120,180,262,340,480,610,750,880],C=['#c9b8a8','#ffd08a','#45a8ff','#ff7a4a','#f0b07a','#ffe0a0','#8fe8e0','#5a8cff'],sz=[13,20,30,17,62,52,36,34];sun(X,Y,74-8*st,{halo:2.6});
  if(st>0)for(let i=0;i<10;i++){const a=i/10*TAU+s.t*.1,q=frac(s.t*.7+i/10);g.save();fade(st*sin(q*PI));arrow(X+cos(a)*(150+q*160),Y+sin(a)*(150+q*160)*.8,X+cos(a)*(230+q*160),Y+sin(a)*(230+q*160)*.8,'#ff8a35',12);g.restore()}
  for(let i=0;i<8;i++){const di=i>=4,bk=di?1:i===2?clamp(k*3):0;const a0=[1,3.9,.35,2.4,4.6,2.7,5.6,1.7][i]+s.t*(.5/(1+i*.6));g.beginPath();if(bk<1)g.ellipse(X,Y,Rr[i],Rr[i]*.8,0,0,TAU);else for(let j=0;j<3;j++){const b=j*2.1+i;g.moveTo(X+cos(b)*Rr[i],Y+sin(b)*Rr[i]*.8);for(let m=1;m<=10;m++){const w=b+m*.13;g.lineTo(X+cos(w)*Rr[i]*(1+.012*m*m*.3),Y+sin(w)*Rr[i]*.8*(1+.012*m*m*.3))}}pen(di?'#ffffff26':'#ffffff66',di?4:5);
    if(i===2)continue;let x=X+cos(a0)*Rr[i],y=Y+sin(a0)*Rr[i]*.8;if(di){const q=o+(.35+.0*i),f=1+q*(.55+.18*i);x=X+cos(a0)*Rr[i]*f;y=Y+sin(a0)*Rr[i]*.8*f;line(x,y,X+cos(a0)*Rr[i]*(f-.35),Y+sin(a0)*Rr[i]*.8*(f-.35),alpha(C[i],.35),sz[i]*.9)}sphere(x,y,sz[i],C[i]);if(i===5){g.beginPath();g.ellipse(x,y,sz[i]*1.9,sz[i]*.5,-.3,0,TAU);pen('#fff0c4',8)}}
  // Trái Đất tuột ray lao vào ống kính
  const ae=.35+min(s.t,s.at('Tonight')+.1)*.23,ex=X+cos(ae)*Rr[2],ey=Y+sin(ae)*Rr[2]*.8,x=lerp(ex,1290,k),y=lerp(ey,620,k),r=lerp(34,520,k);if(k>0)line(ex,ey,x,y,'#ffffff44',r*.5);if(z>0&&k<=0){ring(ex,ey,60+8*sin(s.t*6),'#fff2c4',6)}at(x,y,k*1.2);g.drawImage(traiDatAnh(),-r*1.125,-r*1.125,r*2.25,r*2.25);done();
  if(k>.25){eyes(x-20*k,y-40*k,r*.13,{gap:2.7,look:[-.8,-.2],mood:.9});mouth(x-20*k,y+r*.2,r*.3,{smile:-.9,open:0})}
  const t3=bump(s.t,.15,.5,s.at('The outer')-.3,s.at('The outer')+.1);done();if(t3>0)tag(960,930,'3 months left',{p:t3,size:70,b:'#e8425a'});xuoc(.4);vignette(.45,'#04141c')},
'mat-troi-nho'(s){const d=s.on('First a plate',.5,.2,outBack),c=s.on('Then a coin',.5,.2,outBack),n=s.on('Then you can not',.8,.2),k=clamp(s.t/s.at('Then you can not')),R=lerp(250,16,pow(k,.7))*(1-.6*n),toi=clamp(k*.75+n*.25);
  const X=1010,Y=400;cam1(lerp(1000,960,s.p),lerp(470,540,smooth(s.t/2)),lerp(1.2,1,smooth(s.t/2)),1);
  // ngoài cửa: trời nguội dần
  bg(mix('#1f7f88','#04121e',toi),mix('#ffb04a','#0b2a3a',toi),mix('#ffd98a','#12384a',toi));stars({n:26,seed:8,a:n*.9});glow(X,Y,R*3.4,'#ffdf9a',.9);dot(X,Y,R,'#fff3c4');if(n>0){for(const[x,y]of[[700,250],[1260,300],[860,560],[1180,520]])dot(x,y,7,'#fff3c4')}hills(760,mix('#1c5c66','#0a2230',toi),{amp:40,seed:3});hills(830,mix('#17485a','#081a28',toi),{amp:50,seed:9});for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*.12);g.save();fade(toi*.9);dot(560+rand(i*3)*900+20*sin(s.t+i),130+q*700,3+4*rand(i),'#eafaff');g.restore()}
  // khung cửa trong nhà
  const V=mix('#b5553a','#1a3442',toi*.85),V2=mix('#8c3a2c','#10242f',toi*.85);g.save();g.beginPath();g.rect(-600,-600,3200,2300);g.rect(470,90,1080,750);g.fillStyle=V;g.fill('evenodd');g.restore();for(let i=0;i<7;i++)for(let j=0;j<5;j++){const x=i*330-60+(j%2)*165,y=60+j*230;if(x>380&&x<1640&&y<900)continue;dot(x,y,16,V2)}
  for(const[a,b,w,h]of[[440,60,1140,34],[440,60,34,800],[1546,60,34,800],[1000,90,22,750],[470,450,1080,18]])box(a,b,w,h,mix('#ffe3b8','#5c7a88',toi),6);box(400,826,1220,56,mix('#fff0d2','#6b8896',toi),10);box(400,866,1220,18,mix('#d9a878','#3d5866',toi),6);
  // rèm, chậu cây héo, băng bò lên kính
  for(const e of[-1,1]){const x=960+e*690;path(`M${x} 20Q${x-e*220} 200 ${x-e*70} 480Q${x+e*10} 700 ${x-e*40} 900L${x+e*170} 900L${x+e*170} 20Z`,mix('#e8425a','#4a2844',toi));path(`M${x+e*60} 20Q${x-e*40} 260 ${x+e*50} 520Q${x+e*80} 720 ${x+e*50} 900L${x+e*170} 900L${x+e*170} 20Z`,mix('#b82848','#341a34',toi))}box(180,2,1560,30,'#d9942c',14);
  g.save();fade(toi);for(let i=0;i<26;i++){const e=i%4,L=(60+130*rand(i))*toi,x=e===0?474+rand(i)*1070:e===1?474+rand(i)*1070:e===2?474:1546,y=e===0?826:e===1?92:92+rand(i)*730,a=e===0?-PI/2:e===1?PI/2:e===2?0:PI;at(x,y,a+(rand(i*3)-.5)*.8);line(0,0,L,0,'#dff6ff',5);for(let m=1;m<4;m++){line(L*m/4,0,L*m/4+L*.16,L*.16,'#dff6ff',4);line(L*m/4,0,L*m/4+L*.16,-L*.16,'#dff6ff',4)}done()}g.restore();
  at(1420,826,0,1);box(-50,-86,100,88,'#e8743a',10);box(-58,-94,116,24,'#ff9a5a',8);for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.42+(i-2)*.5*toi,L=150-20*abs(i-2);const x=cos(a)*L,y=-90+sin(a)*L+110*toi*abs(i-2)*.4;curve(0,-92,x*.4,-90-L*.8*(1-toi*.4),x,y,mix('#3fae6a','#5a6b4a',toi),12);oval(x,y,30,15,mix('#5fd08a','#6b7a52',toi),a+toi)}done();
  // tay giơ đĩa rồi giơ đồng xu che Mặt Trời
  const du=d*(1-s.on('Then a coin',.35,.35)),cu=c*(1-n);const hold=(q,ve,r)=>{if(q<=0)return;const hx=X+30,hy=Y+lerp(900,r*.86+150,clamp(q));tayBan(hx,hy+20,1.25,.08,{dir:1});ve(X,hy-150-r*.86);tayBan(hx,hy+20,1.25,.08,{dir:1,truoc:1})};
  hold(du,(x,y)=>{dot(x,y,R*1.12,'#fff4e2');ring(x,y,R*.82,'#e8743a',9);ring(x,y,R*.62,'#1f6f74',5)},R*1.12);hold(cu,(x,y)=>{dot(x,y,66,'#d9942c');dot(x,y,56,'#ffd37a');dot(x,y,44,'#d9942c');spark(x,y,34,'#fff3c4')},66);
  if(n>0){const f=s.hit('Then you can not')-.3,D=[[700,250],[1260,300],[860,560],[1180,520]],m=clamp(f/.62,0,3),i=min(2,floor(m)),q=smooth((m-i)*1.6),px=lerp(D[i][0],D[i+1][0],q)+(f>1.9?14*sin(f*14):0),py=lerp(D[i][1],D[i+1][1],q);if(f>-.3){const y=py+290+700*(1-outCubic(clamp((f+.3)/.5)));tayBan(px+6,y,1.2,.02,{tro:1});tayBan(px+6,y,1.2,.02,{truoc:1});ring(px,py,28,'#ffd98a',6)}}
  done();xuoc(.35);vignette(.35+.2*toi,'#04141c')},
});

// ==== src/24-xe-toac.js
KZ.film({
'nua-gio'(s){const g1=s.on('Gravity was the only',1.2,.2),l=s.hit('gravity is losing'),k=clamp(s.t/s.d),L=l>0?outCubic(l/1.6):0,nh=.12+.5*g1*0+.35*smooth((s.t-1)/3)+.9*L;const [qx,qy]=shake(5+22*(L>0?1-L*.6:0)+6*k);cam1(960+qx,lerp(640,560,L)+qy,lerp(1.22,1,smooth(s.t/2.4)),1.2,-.07+.03*s.p);
  bg('#0b2e3a','#8c3a1e','#ff8a35','#ffd98a');glow(1350,560,900,'#ffe0a0',.8);for(let i=0;i<7;i++)poly([[i*330-200,640],[i*330-60,430-90*rand(i)-60*L*rand(i*3)],[i*330+90,650]],i%2?'#7a3420':'#9c4526');
  // nhà nghiêng trên nền đang nứt
  at(1440,640-70*L,.05*sin(s.t*9)*k+.12*L);nha(0,0,1.0,{re:L>.1,khoi:0});done();
  // mặt đất sát ống kính, lớp đất đá
  const gy=x=>690+26*sin(x*.006)+14*sin(x*.017);const P1=[];for(let x=-300;x<=2300;x+=50)P1.push([x,gy(x)]);poly([[-300,1500],...P1,[2300,1500]],'#143c46');g.beginPath();P1.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));pen('#3f9c86',26);for(let i=0;i<4;i++){const y=830+i*80;curve(-300,y,900,y+60*sin(i*2),2300,y-20,['#1d525c','#0f3038','#1d525c','#0b2630'][i],22)}
  for(let i=0;i<20;i++)blob(rand(i)*2200-140,800+rand(i*3)*330,22+34*rand(i*5),i%2?'#2a6a70':'#0f3038',{seed:i,t:0,amp:.2});
  // vết nứt sáng chạy tới
  const cr=clamp((s.t-.8)/3.4),C=[[-80,1120],[210,960],[330,1010],[560,850],[700,900],[900,770],[1060,820],[1240,700],[1400,700]];const N=cr*(C.length-1),Q=[];for(let i=0;i<=floor(N);i++)Q.push(C[i]);if(N%1&&floor(N)<C.length-1){const a=C[floor(N)],b=C[floor(N)+1];Q.push([lerp(a[0],b[0],N%1),lerp(a[1],b[1],N%1)])}
  const ve=(w,c)=>{if(Q.length>1){const A=Q.map(([x,y],i)=>[x,y-w*(1-i/(C.length))]),B=Q.map(([x,y],i)=>[x+6,y+w*(1-i/C.length)]).reverse();poly([...A,...B],c)}};ve(44+100*L,'#ff6a2a');ve(28+72*L,'#ffb04a');ve(12+44*L,'#fff6d0');if(Q.length>1)for(let i=1;i<Q.length;i++)glow(Q[i][0],Q[i][1],150,'#ff8a35',.5);
  // hàng rào bay từng thanh
  for(let i=0;i<9;i++){const t0=1.6+i*.42,q=clamp((s.t-t0)/3),x=150+i*120,y=gy(x)-10;at(x+q*90*sin(i),y-q*(520+160*rand(i))-L*240*rand(i),q*(rand(i)-.5)*6);box(-13,-110,26,130,'#f3d9b8',5);poly([[-13,-108],[0,-134],[13,-108]],'#f3d9b8');box(3,-110,10,130,'#c9a07e');done()}
  // sỏi rung rồi nhấc lên
  for(let i=0;i<46;i++){const x=rand(i)*2100-80,t0=.2+rand(i*3)*3,q=max(0,s.t-t0),up=q>0?(30*q*q*(1-.0)+min(q*30,60))*(.4+rand(i*7))*(1+2*L):0,y=gy(x)+rand(i*5)*260-20-up,r=9+30*rand(i*9);if(y<-100)continue;rock(x+6*sin(s.t*30+i)*(q>0&&q<.6?1:.2),y,r,{c:i%3?'#5a7f80':'#c96a35',seed:i,rot:q*(rand(i)-.5)*3})}
  hatBap(560+40*L,560-130*L-26*abs(sin(s.t*5))*(1-L),.95,{mu:'baohiem',look:[.7,L>0?.6:-.2],smile:-.2,open:.25+.4*L,mood:1,rot:.5*L*sin(s.t*3),lh:[-100,-40-50*L],rh:[104,-30-60*L]});
  const t3=bump(s.t,.1,.45,s.at('Gravity')+.7,s.at('Gravity')+1.1);if(t3>0)tag(1380,330,'30 minutes left',{p:t3,size:66,b:'#e8425a'});done();xuoc(.4);vignette(.45,'#1a0a08')},
'trai-dat-vo'(s){const m=s.on('mountains lift',.8,.2),o=s.on('oceans lift',.8,.2),e=s.hit('planet opens'),k=e>-.25?pow(clamp((e+.25)/4.2),.72):0,w=clamp((s.t)/2);const [qx,qy]=e>0&&e<2?shake(44*(1-e/2)):shake(6);bg('#03111a','#08303c','#6b2c16');stars({n:120,seed:41});glow(960,540,1200,'#ff8a35',.25+.5*k);
  if(k<=0){// sát đường chân trời hành tinh: núi rồi biển nhấc khỏi mặt cong
    cam1(960+qx,lerp(470,540,w)+qy,lerp(1.12,1,w),1);const CX=960,CY=1760,R=1240;glow(CX,CY,R*1.14,'#7fe0ff',.6);dot(CX,CY,R,'#1f7fa8');clip(()=>g.arc(CX,CY,R,0,TAU),()=>{for(let i=0;i<9;i++)blob(CX-1000+i*250,CY-R+170+60*sin(i*2),150,i%2?'#3fae86':'#2f9478',{seed:i,t:0,amp:.2,sy:.5});for(let i=0;i<13;i++){const a=-PI/2+(i-6)*.09;line(CX+cos(a)*(R-10),CY+sin(a)*(R-10),CX+cos(a+.03)*(R-260),CY+sin(a+.03)*(R-260),alpha('#ffb04a',max(m,o)),14)}});
    for(let i=0;i<11;i++){const a=-PI/2+(i-5)*.115,L=m*(90+130*rand(i))+o*120,ro=(rand(i)-.5)*.7*m,x=CX+cos(a)*(R+L),y=CY+sin(a)*(R+L),h=110+90*rand(i*3);if(i%3===1){// một khối biển
        const Lo=o*(120+120*rand(i*5));at(CX+cos(a)*(R+Lo),CY+sin(a)*(R+Lo),a+PI/2+ro);blob(0,10,74+30*o,'#2f9fd8',{seed:i,amp:.12,sp:2,sy:.6});blob(-8,2,56+24*o,'#5cc4f0',{seed:i,amp:.12,sp:2,sy:.5});for(let j=0;j<5;j++)dot((j-2)*40+10*sin(s.t*3+j),70+30*sin(s.t*2+j)*o,9*o,'#8fe0ff');if(i===4){path('M-34-34H34L22-14H-24Z','#e23a4e');line(0,-34,0,-84,'#fff4e2',5);poly([[4,-82],[36,-46],[4,-46]],'#fff4e2')}done();continue}
      at(x,y,a+PI/2+ro);poly([[-86,30],[0,-h],[86,30]],i%2?'#5a7f80':'#7a9a94');poly([[0,-h],[86,30],[18,30]],'#2f5560');poly([[-86*.3,-h*.62],[0,-h],[86*.3,-h*.62],[8,-h*.52],[-10,-h*.6]],'#fff4e2');poly([[-86,28],[86,28],[30,92*m+28],[-22,70*m+28]],'#6b3a2a');done()}
    done()}
  else{cam1(960+qx,540+qy,lerp(1.0,1.42,pow(clamp(e/3.6),1.5)),1,.18*k);for(let i=0;i<34;i++){const a=rand(i+60)*TAU,r=k*(60+640*pow(rand(i*3+60),.8)),q=(80+60*rand(i*5+60))*(1-k*.55);glow(960+cos(a)*r,540+sin(a)*r,q*1.7,'#ff8a35',.5);blob(960+cos(a)*r,540+sin(a)*r,q,['#ffc95a','#ff9a3a','#fff0a8'][i%3],{seed:i,amp:.14,sp:1.5})}traiDatVo(960,540,lerp(400,440,k),k*.72,{rung:e<.6?16:4,loi:k<.1});shock(960,540,e,{r:1300,c:'#fff2c4',w:80,dur:1.1});burst(960,540,e,{r:900,n:60,size:20,dur:1.6});for(let i=0;i<50;i++){const a=rand(i)*TAU,r=k*(300+1100*rand(i*3));rock(960+cos(a)*r,540+sin(a)*r,5+16*rand(i*5),{c:i%3?'#7a4a34':'#ff9a4a',seed:i,rot:s.t*2+i})}done()}
  xuoc(.4);vignette(.4,'#04141c')},
'hat-bap'(s){const v=s.on('A corn kernel',1,.6,inOut),h=s.on('It is held',.6,.1),e=s.on('far stronger',.6,.2,outBack),kx=s.on('not held together',.7,.1);bg('#051c28','#0e4a55','#f0772b');glow(300,1000,900,'#ff8a35',.7);stars({n:90,seed:44,dx:-s.t*60});
  // mảnh vỡ Trái Đất bay qua nhiều lớp
  const M=(i,x,y,r,sp)=>{const X=((x-s.t*sp)%2600+2600)%2600-340;at(X,y+16*sin(s.t+i),s.t*.25*(i%2?1:-1)+i);const p=Array.from({length:9},(_,j)=>{const a=j/9*TAU,q=r*(.75+.4*rand(i*9+j));return[cos(a)*q,sin(a)*q*.8]});poly(p.map(([a,b])=>[a+8,b+r*.22]),'#6b2412');poly(p.map(([a,b])=>[a+4,b+r*.12]),'#ff8a35');clip(()=>poly2(p),()=>{g.drawImage(traiDatAnh(),-500+90*sin(i),-430+80*cos(i),900,900)});done()};
  for(let i=0;i<7;i++)M(i,i*390+100,140+rand(i*3)*720,60+50*rand(i),110);
  cam1(960,lerp(520,540,v),lerp(.95,1.2,v),1.3,.04*sin(s.t*1.3));const Y=560+16*sin(s.t*2.2),ro=.09*sin(s.t*1.7),gd=kx*(1-e);
  // tấm ván: một mảnh vỏ đất có bụi cỏ
  at(960,Y+300,ro);const bp=[[-520,-30],[-300,-66],[0,-54],[280,-70],[520,-26],[420,70],[150,130],[-160,120],[-430,60]];poly(bp.map(([a,b])=>[a+10,b+44]),'#6b2412');poly(bp.map(([a,b])=>[a+4,b+22]),'#ff8a35');poly(bp,'#7a4a34');poly([[-520,-30],[-300,-66],[0,-54],[280,-70],[520,-26],[440,10],[200,-14],[-120,6],[-420,14]],'#3fae86');for(let i=0;i<9;i++)curve(-420+i*100,-50,-420+i*100+16*sin(s.t*8+i)-20,-84,-440+i*100+18*sin(s.t*8+i),-104,'#5fd0a0',9);done();
  // dây kéo hai đầu không đứt, tia điện quanh hạt
  const D=90*gd;for(const d of[-1,1]){const x=960+d*(190+D);if(kx>0){g.save();fade(kx);arrow(x+d*50,Y+20,x+d*(190+30*sin(s.t*8)),Y+20,'#ff8a35',26);g.restore()}}
  if(h>0){g.save();fade(h);for(let i=0;i<7;i++){const f=max(0,floor(s.t*6)),a=i/7*TAU+s.t*.4,R1=190+26*rand(f+i),R2=R1+60+70*e;g.beginPath();for(let j=0;j<6;j++){const q=a+j*.13,r=(j%2?R1:R2)+30*rand(f*3+i+j);j?g.lineTo(960+cos(q)*r,Y+sin(q)*r):g.moveTo(960+cos(q)*r,Y+sin(q)*r)}pen('#8ff0ff',9);pen('#ffffff',3)}glow(960,Y,360,'#5fe0ff',.45);g.restore()}
  hatBap(960,Y+16,lerp(1.5,1.62,e),{mu:'baohiem',sx:1+.32*gd+.02*sin(s.t*30)*gd,rot:ro+.05*sin(s.t*3),look:[lerp(.8,.1,h),-.1],smile:lerp(-.1,1,e),open:gd>0?.35*gd:.45*e,mood:.8*gd,lh:[-108-40*gd,lerp(40,-70,e)],rh:[108+40*gd,lerp(40,-84,e)],lf:[-60,130],rf:[56,132]});
  for(let i=7;i<10;i++)M(i,i*900,i%2?80:1010,130,420);done();xuoc(.35);vignette(.4,'#04141c')},
'nguyen-tu'(s){const l=s.on('last tenth',2.2,.1,inOut),e=s.hit('atoms are pulled'),k=e>-.2?outCubic((e+.2)/1.7):0;bg('#3a0f10','#a83a1a','#ff9a3a');const [qx,qy]=shake(4+14*l*(1-k)+20*(k>0&&k<.5?1:0));glow(960,540,1100,'#ffd98a',.55);
  camera(960+qx,540+qy,lerp(lerp(.95,1.35,smooth(s.t/2.6)),2.5,l)*(1-.34*k),s.t*.03);const ct=1+.1*l+1.9*k,st=n=>n*250*ct;
  // lưới nguyên tử: liên kết là lò xo
  const A=[];for(let r=-2;r<=2;r++)for(let c=-3;c<=3;c++)A.push([960+st(c)+(abs(r)%2?125*ct:0),540+st(r)*.86,r*9+c]);
  if(k<.6)for(const[a,b,i]of A)for(const[dx,dy]of[[250,0],[125,215],[-125,215]]){g.save();fade(1-k*1.8);const n=14;g.beginPath();for(let j=0;j<=n;j++){const q=j/n,am=(j%2?1:-1)*lerp(15,5,l)*(j>0&&j<n?1:0),L=hypot(dx,dy),x=a+dx*ct*q-dy/L*am,y=b+dy*ct*q+dx/L*am;j?g.lineTo(x,y):g.moveTo(x,y)}pen('#ffe3a8',9);g.restore()}
  for(const[x,y,i]of A){const R=84+4*sin(s.t*5+i);// mây electron nở bung
    g.save();fade(1-.5*k);dot(x,y,R*(1+k*.9),alpha('#ffcf6b',.45*(1-k*.7)));g.restore();for(let j=0;j<3;j++){at(x,y,j*PI/3+s.t*.5+i);const mo=k*2.6;g.beginPath();g.ellipse(0,0,R*(1+k*(1+j*.5)),R*.42*(1+k*1.5),0,mo,TAU);pen(alpha('#fff2c4',.95-k*.3),7);const q=s.t*(4+j)+i,ex=cos(q)*R*(1+k*(1.2+j)),ey=sin(q)*R*.42*(1+k*2.4);dot(ex,ey,11,'#8ff0ff');done()}
    for(let j=0;j<7;j++){const a=j/7*TAU+i,d=(j?19:0)*(1+0*k);dot(x+cos(a)*d,y+sin(a)*d,15,j%2?'#e23a4e':'#ffe08a')}if(rand(i+40)>.45||k>0){eyes(x,y-6,9,{gap:2.5,mood:.9,look:[0,0],shut:0,iris:'#3b0a10'});mouth(x,y+14,14,{smile:-.6,open:.2+.6*k,c:'#3b0a10'})}}
  if(k>0){burst(960,540,e,{r:1000,n:46,size:14,dur:1.4,c:['#8ff0ff','#ffffff','#ffe08a']});shock(960,540,e,{r:1300,w:50,dur:1})}done();
  // sát hạt nhân: electron lần lượt trượt khỏi khung, hạt nhân nứt thành từng hạt
  if(k>0){const q=clamp(e/.8),z=clamp((e-.35)/1.6),n=pow(z,1.4);dim(.72*q,'#3a0812');glow(960,540,620+500*n,'#ff8a3a',.75*q);const [ax,ay]=shake(5+26*bump(e,.5,.8,1,1.7));at(960+ax,540+ay,.05*sin(e*2),lerp(.35,1.15,outCubic(q))+.35*n);fade(q*2);
    for(let j=0;j<4;j++){const u=clamp((e-.35-j*.3)/1.25),r0=330+j*60,A=j*1.7+min(e,.35+j*.3)*5,R1=r0+1900*u*u,a=A+u*2.2,mo=u*2.2;at(0,0,j*.8);g.beginPath();g.ellipse(0,0,r0*(1+u),r0*.42*(1+u),0,A+mo,A+TAU-mo*.6);pen(alpha('#ffe3a8',.75*(1-u)),9);const x=cos(a)*R1,y=sin(a)*R1*.46;for(let m=7;m>0;m--){const uu=max(0,u-m*.035),aa=A+uu*2.2-(u<=0?m*.07:0),rr=r0+1900*uu*uu;dot(cos(aa)*rr,sin(aa)*rr*.46,24*(1-m/9),alpha('#6fe6ff',.5*(1-m/8)))}glow(x,y,90,'#6fe6ff',.8);dot(x,y,30,'#8ff0ff');dot(x-8,y-9,10,'#ffffff');done()}
    const B=[[0,0],...Array.from({length:7},(_,j)=>[cos(j/7*TAU+.3)*108,sin(j/7*TAU+.3)*104])];
    B.forEach(([x,y],j)=>{const d=1+n*(1.1+.8*rand(j+3)),X=x*d+(j?0:-14*n),Y=y*d,ru=(1-n)*5*sin(s.t*40+j)*z;if(j&&z>0&&z<.8)for(let m=0;m<2;m++)line(x*.35*d+m*9,y*.35*d-m*7,X*.8,Y*.8,alpha('#fff6c4',1-z*1.2),16*(1-z));dot(X+6+ru,Y+10,70,'#4a0a14');dot(X+ru,Y,68,j%2?'#e23a4e':'#ffcf6b');dot(X-12+ru,Y-14,44,j%2?'#ff6a72':'#ffe7a0');oval(X-24+ru,Y-30,16,10,'#ffffff99',-.6);
      if(j===0||j===2||j===5){eyes(X+ru,Y-6,17,{gap:2.6,mood:.9,look:[0,j?0:.2],iris:'#3b0a10',bc:'#3b0a10',shut:0});mouth(X+ru,Y+26,30,{smile:-.8,open:.2+.6*z,c:'#3b0a10'})}
      if(z>.05){const l=min(1,z*3);poly([[X-6,Y-66*l],[X+14,Y-30*l],[X-4,Y-8*l],[X+20,Y+30*l],[X-10,Y-4*l],[X+2,Y-30*l]],alpha('#fff6c4',.95*clamp(2.4-z*2.4)))}});done()}
  vignette(.4,'#2a0508')},
'cat-mot'(s){const c=s.hit('just stops'),x=s.on('last frame',.6,.2),b=s.on('Our physics breaks',.6,.1),zb=s.on('Nobody has',1.1,.1,inOut),v=c<0?s.t*900:s.at('just stops')*900+260*outBack(clamp(c/.35)),[qx,qy]=c>0&&c<.5?shake(40*(1-c*2)):[0,0];bg('#0d3b46','#0a2a36','#071c26');for(let i=0;i<9;i++)for(let j=0;j<5;j++)dot(i*240+60,j*240+60,7,'#174f5a');glow(960,520,900,'#ffcf9a',.55);const vb=s.hit('Our physics breaks'),rb=vb>0&&vb<.7?shake(24*(1-vb/.7)):[0,0];camera(lerp(960,1090,zb)-110*b+qx+rb[0],lerp(540,470,zb)+30*b+qy+rb[1],lerp(1.1,1.62,zb)-.5*b,-.045+.03*zb);
  // bánh răng cuốn phim
  for(const[X,Y,d]of[[190,40,1],[1740,1050,-1],[1040,1130,1]]){if(X===190&&vb>0){const q=clamp(vb/2.2);at(X+520*q,Y-300*sin(q*PI*.8)+1300*q*q,q*5);dot(0,0,176,'#d9942c');dot(0,0,150,'#ffd37a');dot(0,0,120,'#d9942c');for(let i=0;i<5;i++)dot(cos(i*1.257)*70,sin(i*1.257)*70,28,'#7b4a14');for(let i=0;i<14;i+=2){at(0,0,i/14*TAU);box(-19,-218,38,60,'#7b4a14',8);done()}done();continue}at(X,Y,c<0?d*s.t*4:d*s.at('just stops')*4+.1*sin(c*20)*exp(-c*2));for(let i=0;i<14;i++){at(0,0,i/14*TAU);box(-19,-218,38,60,'#7b4a14',8);done()}dot(0,0,176,'#d9942c');dot(0,0,150,'#ffd37a');dot(0,0,120,'#d9942c');for(let i=0;i<5;i++){const a=i/5*TAU;dot(cos(a)*70,sin(a)*70,28,'#7b4a14')}dot(0,0,24,'#fff4e2');done()}
  // dải phim: khung có hình dần hết, khung cuối trắng trơn
  const w=560,stop=s.at('just stops')*900+260,last=9;const x0=960-w*.5-last*w+(stop-v),r=b>0?.06:0;const ve=(i,W1,H1)=>{const d=last-i;if(d<=0){box(0,0,W1,H1,'#fff4e2');box(0,0,W1,H1*.5,'#ffffff');return}const k=clamp(d/6);box(0,0,W1,H1,vgrad(0,H1,'#a83a1a','#ff9a3a'));for(let j=0;j<9;j++){const a=j*.7+i,q=lerp(330,40,k)*(.5+rand(j+i));dot(W1/2+cos(a)*q,H1/2+sin(a)*q*.7,d<2?7:14,j%2?'#8ff0ff':'#ffe08a')}for(let j=0;j<3;j++){at(W1/2,H1/2,j*PI/3+i*.3);g.beginPath();g.ellipse(0,0,120+(7-min(7,d))*22,44+(7-min(7,d))*14,0,(1-k)*2.8,TAU);pen('#fff2c4',7);done()}for(let j=0;j<5;j++)dot(W1/2+cos(j*1.3+i)*(8+(1-k)*60),H1/2+sin(j*1.3+i)*(8+(1-k)*40),17,j%2?'#e23a4e':'#ffe08a')};
  g.save();g.translate(0,250);const i0=max(0,floor((-x0-400)/w)),n=6;g.translate(x0+i0*w,0);daiPhim(0,0,w,min(n,last-i0+1),(i,a,h)=>ve(i+i0,a,h),{});g.restore();
  // mép rách sau khung trắng
  const ex=x0+(last+1)*w;if(ex<2300){const H1=w*.62*1.34;const Z=[];for(let i=0;i<=12;i++)Z.push([ex+(i%2?44:0)+18*rand(i),250+i*H1/12]);poly([[ex-30,250],...Z,[ex-30,250+H1]],'#1c0f22')}
  // dấu hỏi, hạt bắp treo trên mép phim
  if(c>.2){const go=zb>.8&&b<=0?max(0,sin(s.t*13)):0;hatBap(lerp(2200,1385,outBack(clamp((c-.2)/.6))),470,1.12,{mu:'baohiem',look:[-1,b>0?-.8:.1],smile:b>0?-.5:-.05,open:.12+.4*b,mood:.7,rot:-.06+.05*sin(s.t*2),lh:[-118-22*go,6],rh:[92,-50-20*sin(s.t*3)]})};if(b>0)for(let i=0;i<12;i++){const q=clamp(vb/1.8),a=-PI*rand(i),x=360+cos(a)*700*q+260*q,y=160+sin(a)*420*q+1100*q*q;at(x,y,q*9+i);if(i%3)box(-22,-8,44,16,'#ffd37a',5);else{ring(0,0,20,'#d9942c',9)}done()}
  done();vignette(.4,'#04141c')},
'kiem-mot'(s){const q=s.on('Only if',.7,.1),m=s.on('best measurements',1.5,.6,inOut),y=s.on('very close to steady',.8,.1),k=inOut(s.t/3);bg('#07303c','#0f5a62','#7fcfb4');stars({n:90,seed:52});
  // bản đồ ánh sáng cổ hình bầu dục choán nền
  const B=s.hit('Only if')>-.1,C=s.hit('In two thousand')>-.15,zc=s.on('very close to steady',1.5,.3,inOut);if(!B)camera(960+420*sin(s.t*.75-1.1),lerp(250,300,s.t/2),lerp(2.1,1.75,s.t/2),.06);else if(!C)camera(lerp(1090,1230,smooth(s.hit('Only if')/2.4)),lerp(850,900,s.p),lerp(1.75,2.15,smooth(s.hit('Only if')/2.4)),.1);else camera(960,lerp(540,745,zc),lerp(1,3.3,zc),lerp(-.02,0,zc));const im=layer('bando',1200,620,()=>{clip(()=>g.ellipse(600,310,590,300,0,0,TAU),()=>{box(0,0,1200,620,'#2f8f94');for(let i=0;i<620;i++){const x=rand(i)*1200,y=rand(i*3)*620,r=10+34*pow(rand(i*7),2);oval(x,y,r*1.4,r,['#ffb04a','#ff8a35','#1f6f8c','#8fe0c8','#ffe3a8','#18506e'][i%6]+'cc',rand(i)*3)}})});glow(960,330,900,'#ffcf7a',.35);g.drawImage(im,260,20,1400,724);g.beginPath();g.ellipse(960,382,690,350,0,0,TAU);pen('#fff2cf',10);
  // vệt quét của vệ tinh
  const sx=960+640*sin(s.t*.75-1.1),sy=235-40*sin(s.t);g.save();fade(.35);poly([[sx,sy+60],[sx-130,690],[sx+130,690]],'#fff6cf');g.restore();veTinh(sx,sy-40,1.05,.12*sin(s.t*.9));
  // đồng hồ kim dưới: giữa là "đứng yên"
  const CX=960,CY=1190,R=520,A=-PI/2+lerp(q*(.5+.42*sin(s.t*2.6-1)),-.045+.012*sin(s.t*5),m);dot(CX,CY,R+36,'#0a2a36');dot(CX,CY,R+14,'#ffc857');dot(CX,CY,R,'#fff4e2');g.beginPath();g.moveTo(CX,CY);g.arc(CX,CY,R-30,-PI/2-.075,-PI/2+.075);g.closePath();fill('#7fcfb4');g.beginPath();g.moveTo(CX,CY);g.arc(CX,CY,R-30,-PI/2+.5,-PI/2+1.5);g.closePath();fill('#ffb59a');for(let i=-12;i<=12;i++){const a=-PI/2+i*.12;line(CX+cos(a)*(R-14),CY+sin(a)*(R-14),CX+cos(a)*(R-(i%4?46:76)),CY+sin(a)*(R-(i%4?46:76)),i===0?'#1f6f74':i>3?'#e8425a':'#2a4a54',i===0?16:7)}
  at(CX+cos(-PI/2+.78)*330,CY+sin(-PI/2+.78)*330,.78,.9);bieuTuong(0);done();poly([[CX+cos(A)*(R-60),CY+sin(A)*(R-60)],[CX+24*cos(A+PI/2),CY+24*sin(A+PI/2)],[CX-24*cos(A+PI/2),CY-24*sin(A+PI/2)]],'#e8425a');dot(CX,CY,70,'#2a4a54');if(y>0){ring(CX+cos(A)*(R-60),CY+sin(A)*(R-60),lerp(120,46,y),'#1f6f74',10);const t=bump(s.t,s.at('two thousand')-.1,s.at('two thousand')+.4,99,100);}
  const t8=s.on('In two thousand',.4,.1);done();if(t8>0)tag(260,960,'2018',{p:t8,size:76,b:'#1f6f74'});vignette(.35,'#04141c')},
'xa-lam'(s){const f=s.on('about a hundred billion',1.4,.3,inOut),e=s.on('finish your popcorn',.6,.2),k=inOut(s.t/3);bg('#0a2a4a','#1f6f8c','#ffb27a','#ffe0a8');stars({n:140,seed:61,a:.9});for(let i=0;i<5;i++)dia([260,620,1300,1680,1010][i],[180,330,150,360,90][i],[90,50,110,60,44][i],['tim','lam','cam','ngoc','hong'][i],{rot:s.t*.08+i,ng:i,a:.85});
  camera(lerp(620,960,k),lerp(760,540,k)-20*smooth((s.t-4)/5),lerp(1.7,1,k)+.12*smooth((s.t-4)/5));if(s.t>4.5){const q=(s.t-4.5)/2.2;if(q<1){const x=lerp(-100,1500,q),y=lerp(330,60,q);poly([[x,y-9],[x-330,y+66],[x-300,y+84],[x,y+9]],lgrad(x-320,y+80,x,y,'#fff2c400','#fff2c4aa'));dot(x,y,14,'#fffbe6')}}
  // con đường ngoằn ngoèo ra chân trời, cột mốc nhỏ dần
  const DP=q=>{const z=pow(q,1.7);return[lerp(560,1490,smooth(q))+300*sin(q*7.2)*(1-q*.75),lerp(1120,395,1-pow(1-q,2.1)),lerp(260,5,1-pow(1-q,1.7))]};const L=[],Rr=[];for(let i=0;i<=60;i++){const[x,y,w]=DP(i/60);L.push([x-w,y]);Rr.push([x+w,y])}hills(900,'#2f7f94',{amp:90,seed:5});poly([...L.map(([x,y])=>[x-10,y+14]),...Rr.map(([x,y])=>[x+10,y+14]).reverse()],'#7a3a3a');poly([...L,...Rr.reverse()],'#ffcf8a');for(let i=0;i<34;i++){const a=DP(i/34),b=DP((i+.5)/34);line(a[0],a[1],b[0],b[1],'#e8743a',max(1.5,a[2]*.09))}
  for(let i=1;i<9;i++){const[x,y,w]=DP(i/9);const h=w*1.1;box(x+w*1.12,y-h,w*.2,h,'#fff4e2',w*.05);box(x+w*1.12,y-h,w*.2,h*.25,'#e8425a',w*.05)}
  const E=DP(1),fl=f*(1+.15*sin(s.t*9));glow(E[0],E[1]-10,240*fl+40,'#ff6a2a',.9);if(f>0){at(E[0],E[1]+4,0,1.1*f);flame(0,0,.9,{});done();callout(1420,190,E[0],E[1]-100,'100 billion years',{p:f,size:54,b:'#7a1b2a'})}
  // bạn ngồi trên cột mốc hôm nay
  const gx=430,gy=900;at(gx,gy);softShadow(0,150,210,30,.35);box(-130,0,260,170,'#fff4e2',18);box(-130,0,260,48,'#e8425a',18);box(40,48,90,122,'#e6cfae',12);done();const u=frac(s.t*.8);ban(gx-10,gy+58,1.72,{pose:'sit',look:e>.2?[.1,-.3]:[.9,-.5],smile:.9,open:e*(u>.5?.4:.05),lh:[-6,-32],rh:[lerp(40,24,smooth(u*2)),lerp(-58,-132,smooth(u*2)*(u<.5?1:max(0,2-u*2)))],hold(){if(u<.6)bongHoa(0,-8,11,3)}});hopBong(gx-6,gy-46,.42,{});
  done();vignette(.25,'#0a2030')},
});

// ==== src/30-co-sap.js
// ===== PHIM HAI: THE CRUNCH. Đỏ → lam → trắng, dựng nhanh dần, máy lao vào =====
function banhRang(x,y,R,n,rot,c=['#5e0c1c','#d43040','#ffb09a']){at(x,y,rot);for(let i=0;i<n;i++){at(0,0,i/n*TAU);poly([[-R*.13,-R*.92],[R*.13,-R*.92],[R*.085,-R*1.16],[-R*.085,-R*1.16]],c[0]);done()}dot(0,0,R,c[0]);dot(-R*.02,-R*.02,R*.93,c[1]);ring(0,0,R*.74,c[2],R*.05);for(let i=0;i<6;i++){at(0,0,i/6*TAU);oval(0,-R*.47,R*.13,R*.18,c[0]);done()}dot(0,0,R*.2,c[2]);dot(0,0,R*.1,c[0]);done()}
// sóng ánh sáng dạng dải: từ (x,y) tới (u,v), bước sóng lam, biên độ am
function song(x,y,u,v,lam,am,c,w,ph=0,a=1){const L=hypot(u-x,v-y),q=atan2(v-y,u-x),n=clamp(ceil2(L/lam*14),20,260);at(x,y,q);fade(a);g.beginPath();for(let i=0;i<=n;i++){const X=i/n*L,k=sin(PI*i/n);g[i?'lineTo':'moveTo'](X,am*pow(k,.35)*sin(X/lam*TAU-ph))}pen(c,w);done()}
// mũi tên tua nhanh
const tuaNhanh=(x,y,s,c)=>{at(x,y,0,s);for(const d of[0,54])poly([[-50+d,-46],[8+d,0],[-50+d,46]],c);done()};
KZ.enter({'phim-hai':{type:'iris',x:960,y:540,len:.6},'canh-cu':{type:'cut'},'dung-lai':{type:'wipe',dir:'left',len:.45},'xanh-dan':{type:'fade',len:.4,c:'#5a0a1c'},'chat-cho':{type:'push',dir:'left',len:.4}});
KZ.film({
'phim-hai'(s){const t1=s.on('goes the other way',.9,.2,inOut),ti=s.on('gets tired',1.6,.1),st=s.on('fades to nothing',.6,.1),r=s.on('turns into a pull',.8,.2,x=>x*x),a0=s.at('goes the other'),w=min(s.t,a0)*1.4+max(0,min(s.t,s.at('fades to nothing'))-a0)*.55*(1-.5*ti)-max(0,s.hit('turns into a pull')+.1)*3.2;
  bg('#2a040e','#7a0c20','#e23238','#ff9a80');const k=inOut(s.t/3);camera(lerp(760,960,k),lerp(420,540,k),lerp(1.45,1,k),lerp(-.12,0,k)-.05*r);for(let i=0;i<8;i++)curve(-100,120+i*150,900,60+i*150+60*sin(i),2100,160+i*140,'#9a1428',20);
  const A=['#3e0614','#7a1024','#b8283c'],B=['#7a4a40','#ffe0cc','#ffffff'],C=['#5e0c1c','#ff5a50','#ffc4ac'];banhRang(330,300,300,16,w,A);banhRang(1740,1080,300,18,-w*.9+.1,A);banhRang(790,120,170,10,-w*1.7,B);banhRang(1590,560,215,13,w*1.25,C);banhRang(370,900,250,14,-w*1.2+.2,B);
  const tx=s.on('turns into a pull',.7,-.1);
  if(tx<1)num(960,560,250*(1-tx),lerp(.1,-1,t1),{c:['#5e0c1c','#e0404a','#ffc4ac']});
  hatBap(lerp(1590,1330,tx),lerp(560-250-126,300,tx)+8*abs(sin(s.t*9))*(1-st),.95,{kinh:1,look:[0,.2],smile:lerp(.5,-.3,ti),open:.3*ti,moHoi:ti*(1-r),rot:-.3*r,lf:[-34+34*sin(w*6)*(1-st),130-14*max(0,cos(w*6))],rf:[34-34*sin(w*6)*(1-st),130-14*max(0,-cos(w*6))]});
  if(tx>0){glow(960,560,900*tx,'#ff8a70',.8);for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.9),a=rand(i*3)*TAU+q*1.4,R=lerp(1250,120,q*q);g.save();fade(tx*sin(q*PI));line(960+cos(a)*R,560+sin(a)*R*.7,960+cos(a+.06)*(R+130),560+sin(a+.06)*(R+130)*.7,i%2?'#ffffff':'#ffb0a0',12);g.restore()}
    at(960,560,.03*sin(s.t*2),outBack(tx)*(1-.05*sin(s.t*6)*tx));text(0,0,'THE CRUNCH',240,{c:'#fff4ee',w:900,outline:36,oc:'#5e0c1c'});done()}
  done();vignette(.4,'#1a0208')},
// đúng khung mở của phim một, rồi lùi ra: hạt bắp đang lăn sơn đỏ lên chính cảnh cũ
'canh-cu'(s){const o=s.on('You start to think',1.5,.15,inOut),m=smooth(s.t/6),X=lerp(1800,2130,clamp((s.t-s.at('You start')+.2)/3.4)),lan=sin(s.t*3.4);
  bg('#1c0208','#4a0816','#2a040e');camera(lerp(930+30*m,1190,o),lerp(600-12*m,560,o),lerp(1.12+.05*m,.7,o),lerp(0,.02,o));
  if(o>0){for(let i=0;i<14;i++)box(-700+i*230,-700,110,2100,'#360612');box(-900,1130,3800,900,'#6b0f22');for(let i=0;i<9;i++)line(-900+i*420,1130,-1300+i*520,2000,'#4e0a1c',10);for(const x of[60,1900])poly([[x,1000],[x+40,1000],[x+190,1330],[x+140,1330]],'#9a5a3a');box(-300,-160,2660,1310,'#c98a5a',10)}
  clip(()=>g.rect(-262,-122,2584,1236),()=>{ngonDoi('hong',{gio:.12,xaDx:s.t*6,ve(){glow(300,700,620,'#ff9a7a',.9);dot(300,690,120,'#ffe6da');for(let i=0;i<8;i++)manhMay((i*330+s.t*46)%2700-300,170+130*rand(i*3),.9+.4*rand(i),i%2?'#ff9a84':'#c92a3a',i+2)},matDat(){for(let i=0;i<5;i++){const x=1900-frac(s.t*.05+i*.06)*2300,y=360+40*sin(i*2),f=14*sin(s.t*9+i);curve(x-26,y-f,x-10,y-10,x,y,'#24040e',6);curve(x,y,x+10,y-10,x+26,y-f,'#24040e',6)}}});
    if(o>0)clip(()=>g.rect(X,-122,700,1236),()=>{ngonDoi('cam',{gio:.15,ve(){stars({n:20,seed:3});for(let i=0;i<9;i++)manhMay(120+i*280,150+130*rand(i*3),1,i%2?'#ffd29a':'#f2955a',i+2)}})})});
  if(o>0){// mép sơn ướt, thang, con lăn
    for(let i=0;i<13;i++){const y=-110+i*98,l=20+50*rand(i*3);box(X-30,y,46+18*sin(i*2),70,'#c8202e',24);if(i%3===0)box(X-4,y+30,13,l+40*frac(s.t*.2+i*.3),'#e8323a',7)}
    for(const d of[0,150])line(X+170+d,420,X+110+d*1.4,1290,'#ffd0a0',18);for(let i=0;i<8;i++)line(X+166-i*7,520+i*98,X+320+i*1,520+i*98,'#e0a070',13);
    const ry=lerp(330,640,.5+.5*lan);box(X-46,ry-90,58,180,'#ffe0cc',16);box(X-46,ry-90,58,60,'#ff5a50',16);curve(X+12,ry,X+70,ry,X+92,ry+74,'#8a95a8',12);hatBap(X+250,600,1.35,{kinh:1,look:[-.8,lan*.5],smile:.7,rot:.05*lan,lh:[-112,lerp(-60,70,.5+.5*lan)],rh:[92,70],lf:[-30,132],rf:[40,132]});
    box(X+470,1090,170,150,'#d9dfe8',12);oval(X+555,1092,85,24,'#ff4a4a')}
  done();vignette(.35,'#1a0208')},
'tua-nhanh'(s){const h=s.hit('leans on'),c1=s.at('A million')-.15,c2=s.at('The Sun gets old')-.12;
  if(s.t<c1){// cùi chỏ đè lên nút tua
    const p=outBack(clamp((h+.1)/.35)),[qx,qy]=h>0&&h<.4?shake(20*(1-h/.4)):[0,0];bg('#7a0c20','#c81e30','#ff6a58');rays(1000,900,{n:16,c:'#ffb09a',a:.18});camera(960+qx,540+qy,lerp(1.25,1,smooth(s.t/1.6)),-.05);
    poly([[-200,1300],[260,690],[1700,640],[2200,1300]],'#3e0614');poly([[250,700],[1705,650],[1735,692],[235,744]],'#6b1024');for(let i=0;i<3;i++){const x=430+i*150;oval(x,840+20*i*0,54,30,'#24030b');oval(x,828,54,30,i===2?'#ffc4ac':'#a8283c')}
    const d=34*p;oval(1080,880,250,104,'#24030b');box(840,826+d-10,480,60-d*.5,'#8a1024');oval(1080,820+d,240,96,'#ff4a44');oval(1070,808+d,214,78,'#ff7a6a');at(1080,812+d,0,1.5,.72);tuaNhanh(0,0,1,'#fff4ee');done();
    const y=lerp(330,430,p);thienHa(1300,y,330,'cam',{mu:'chuong',look:[.8,-.5],smile:.5,open:.15+.4*abs(sin(s.t*9)),tilt:-.22*p,rot:s.t*.3,quang:.2,tay:[[-66,lerp(70,104,p)],[92,40+10*sin(s.t*9)]]});hopBong(1720,560,.95,{rot:.1});done();if(p>.3)speedLines({n:34,c:'#ffe0cc',a:.55*p,sp:2.4});vignette(.35,'#1a0208');return}
  if(s.t<c2){// triệu hoàng hôn thành một dải: rừng và núi thở, không chớp sáng
    const q=s.t-c1,k=q/(c2-c1);camera(lerp(1100,900,k),lerp(500,600,k),lerp(1.35,.98,smooth(k*1.6)),lerp(.04,-.03,k));bg('#3a0614','#b01c2c','#ff6a4a','#ffc09a');
    for(let j=0;j<4;j++){g.beginPath();g.ellipse(760,900,1050,760,0,PI,TAU);pen(['#ff8a5a55','#ffb07a','#ffe0b0','#fffaf0'][j],[190,120,64,20][j])}for(let i=0;i<26;i++){const a=PI+frac(i/26+q*.34)*PI,b=a-.05;const X=760+cos(a)*1050,Y=900+sin(a)*760;oval(X,Y,66,46,'#ffffff99',a+PI/2);}
    for(let i=0;i<14;i++){const x=2300-frac(rand(i)+q*(.9+rand(i*3)))*3000;oval(x,130+rand(i*5)*330,360,20+26*rand(i*7),i%2?'#ff9a84aa':'#d9303caa')}
    hills(700+20*sin(q*3),'#8a1428',{amp:60+20*sin(q*2),seed:3,dx:q*160});hills(790,'#6b0f22',{amp:54,seed:8,dx:q*240});const D=[];for(let x=-300;x<=2300;x+=50)D.push([x,doiY(x)+30*sin(q*2+x*.004)]);poly([[-300,1500],...D,[2300,1500]],'#4e0a1c');
    for(let i=0;i<24;i++){const x=-100+i*92+30*rand(i),u=.5+.5*sin(q*5.2+i*1.1);if(x>1010&&x<1400)continue;tree(x,doiY(x)+34,(.35+.9*u)*(.7+.5*rand(i)),{c:i%3?'#8f1a30':'#c23038',tr:'#24040e',kind:i%4===0?'pine':'round',seed:i})}
    nha(1190,doiY(1190)+8+30*sin(q*2+4.8),1.18,{});done();speedLines({n:40,c:'#fff0e0',a:.4,sp:3});vignette(.35,'#1a0208');return}
  // giữa hai miếng bỏng, Mặt Trời già đi
  const q=s.t-c2,k=smooth(q/2.6),R=lerp(170,560,k),mau=mix('#ffd98a','#c81e24',k),X=780,Y=lerp(560,470,k),u=clamp(q/.75),u2=clamp((q-2.35)/.6);bg(mix('#ff8a5a','#3a0614',k),mix('#ffb88a','#8a1020',k),mix('#ffe0b8','#e23a30',k));camera(960,540,lerp(1,1.05,k));
  sun(X,Y,R,{c:mau,hot:mix('#fff6d0','#ff8a5a',k),edge:mix('#ff9a3a','#8a0c1c',k),halo:1.5});eyes(X,Y-R*.08,R*.17,{gap:3,look:[.6,.35],shut:lerp(blink(s.t),.45,k),iris:'#3e0614',bc:'#ffffff'});for(const d of[-1,1])if(k>.3)path(`M${X+d*R*.1} ${Y-R*.34}Q${X+d*R*.3} ${Y-R*.5} ${X+d*R*.48} ${Y-R*.28}Q${X+d*R*.3} ${Y-R*.36} ${X+d*R*.1} ${Y-R*.34}Z`,alpha('#ffffff',(k-.3)*2));mouth(X,Y+R*.3,R*.4,{smile:lerp(.8,-.1,k),c:'#5e0c1c'});if(k>.4)for(const d of[-1,1])for(let i=0;i<2;i++)curve(X+d*R*(.5+i*.08),Y+R*(.02+i*.1),X+d*R*.6,Y+R*(.08+i*.1),X+d*R*(.62+i*.04),Y+R*(.2+i*.1),alpha('#8a0c1c',(k-.4)*1.6),R*.022);
  hills(960,'#4e0a1c',{amp:40,seed:3});done();
  const mieng=q<1?u:u2,hx=lerp(1500,1880,smooth(mieng)),hy=lerp(700,560,smooth(mieng))-120*sin(PI*mieng);hopBong(1420,900,1.6,{rot:-.06});tayBan(hx+30,hy+150,1.35,-.35,{dir:1});bongHoa(hx-40,hy-6,46,3);tayBan(hx+30,hy+150,1.35,-.35,{dir:1,truoc:1});vignette(.35,'#1a0208')},
'dung-lai'(s){const st=s.hit('it stops'),t1=min(s.t,s.at('it stops')),g0=x=>1-exp(-x*.42),k=g0(t1)/g0(s.at('it stops')),R=lerp(250,425,k),ph=14*(1-exp(-t1*.33))*2.6,py=st>0?.05:.5+.5*sin(ph),b=s.on('eleven billion',.4,.1)*(1-s.on('Then at',.3,0)),c=s.on('one point seven',.5,.1);
  bg('#4a0614','#a8142a','#e84a44');rays(700,560,{n:22,c:'#ff9a84',a:.12});const v=inOut((s.t-.9)/2.2),z=st>-.4?inOut((st+.4)/1):0,[qx,qy]=st>0&&st<.7?shake(16*(1-st/.7)):[0,0];camera(lerp(lerp(1290,960,v),900,z)+qx,lerp(lerp(700,540,v),480,z)+qy,lerp(lerp(1.7,1,v),1.22,z),lerp(.05,-.02,v));
  box(-400,940,2900,700,'#3e0614');box(-400,940,2900,16,'#ff7a6a');for(let i=0;i<12;i++)oval(-100+i*200,1010+20*(i%3),60,10,'#5e0c1c');
  // quả bóng không gian: lưới kinh vĩ và thiên hà bên trong
  const X=690,Y=935-R*1.01,ry=st>0?1+.012*sin(st*22)*exp(-st):1;softShadow(X,950,R*.8,30,.5);curve(1335,880,1080,1010,X+R*.35,925,'#24030b',30);curve(1335,872,1080,1002,X+R*.35,917,'#8a95a8',12);
  at(X,Y,0,ry,2-ry);dot(0,0,R,rgrad(-R*.3,-R*.4,0,R*1.4,'#ff9a84','#c81e34','#5a0a28'));clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(0,0,abs(i)*R*.31+1,R,0,0,TAU);pen('#ffd0c455',5);g.beginPath();g.ellipse(0,i*R*.29,R*sqrt(max(0,1-i*i*.084)),R*.1,0,0,TAU);pen('#ffd0c455',5)}
    for(let i=0;i<9;i++){const a=i*2.4+.3,q=R*.27*sqrt(i);thienHa(cos(a)*q,sin(a)*q,62+16*rand(i),['vang','cam','hong','bac','tim','ngoc','lam','vang','cam'][i],{rot:s.t*.3+i,quang:.1,smile:lerp(.7,-.1,k),look:[cos(a)*.6,sin(a)*.6]})}});ring(0,0,R-8,'#ffe0d4aa',9);shine(0,0,R,.55);done();
  // vòng "hôm nay" ở lại để so
  g.save();g.setLineDash([26,18]);ring(X,935-250*1.01,250,'#fff4ee',7);g.restore();
  // bơm tay
  box(1300,690,70,230,'#8a95a8',12);box(1300,690,24,230,'#c4ccd9',12);box(1262,905,146,34,'#24030b',10);const hy=lerp(690,560,py);line(1335,hy,1335,700,'#d9dfe8',14);box(1262,hy-18,146,30,'#ff5a50',14);
  const met=clamp(k*1.3-.3);hatBap(1475,st>0?838:770-40*py,1.25,{kinh:1,look:[-.6,.2],moHoi:met,smile:lerp(.6,-.4,met),open:.35*met*abs(sin(s.t*3)),lh:st>.1?[-96,64]:[-(1475-1370)/1.25,(hy-(770-40*py))/1.25+4],rh:[96,60],lf:st>.1?[-88,82]:[-34,135+24*py],rf:st>.1?[80,84]:[44,135+24*py],rot:st>.1?.06*sin(s.t*2):-.08+.12*py});
  done();if(b>0)tag(1430,200,'+11 billion years',{p:b,size:66,b:'#5e0c1c'});if(c>0)tag(1430,220,'1.7×',{p:c,size:130,b:'#5e0c1c'});vignette(.35,'#1a0208')},
// thời gian đứng: máy lượn quanh, mọi thứ treo lơ lửng; rồi tất cả ngoái lại
'quay-dau'(s){const h=s.hit('every galaxy turns'),q=h>-.1?h+.1:0,r=pow(clamp((h-1.2)/2.4),2.2),dx=lerp(-300,300,smooth(s.t/s.d)),t0=s.t*.02;bg('#4a0614','#c01c34','#ff8a78');glow(960,520,1000,'#ffd0c0',.55);const Z=(x,z)=>960+(x-dx)*z;
  stars({n:120,seed:9,c:['#ffe0d4','#ffffff'],t:1,dx:dx*.4});
  camera(960,540,lerp(1.08,1,s.p)+.35*r,.03*sin(s.t*.5));const L=[[-760,190,.55,'tim','no'],[-260,150,.5,'bac',''],[330,170,.52,'ngoc','len'],[820,240,.56,'vang','kinhtron'],[-560,520,.8,'cam','chuong'],[640,560,.82,'lam','chop'],[-1080,760,.9,'hong','hoa'],[60,860,1.1,'vang','no'],[1120,820,1,'cam','kinh'],[-420,900,1.25,'lam','kinhtron']];
  L.forEach(([x,y,z,m,u],i)=>{const v=clamp((q-(i*7%10)*.07)/.5),X=lerp(Z(x,z),960+(Z(x,z)-960)*.74,r),Y=lerp(y,540+(y-540)*.86,r),R=210*z,lat=cos(v*PI);// v: 0 lưng, 1 mặt
    if(q<=0||lat>0){at(X,Y,0,q>0?max(.08,lat):1,1);dia(0,0,R,m,{rot:i+t0,ng:-.18});dot(0,0,R*.42,rgrad(0,0,0,R*.44,TH[m][3],TH[m][2]));if(u&&u!=='kinh'&&u!=='kinhtron')muTH(u,R);done()}
    else{at(X,Y,0,max(.08,-lat),1);thienHa(0,0,R,m,{mu:u||undefined,rot:i-q*2.4,look:[clamp((960-X)/700,-1,1)*.4,.1],smile:-.1,open:.25+.2*r,brow:.8,quang:.2});done()}});
  // hạt bắp và bỏng treo giữa trời
  const y=530+(q>0?-14*sin(q*9)*exp(-q):0),X=Z(-10,.95);for(let i=0;i<9;i++){const a=i*.7,d=150+40*rand(i);bongHoa(X-120+cos(a)*d*1.3-40*(i%3),y-120+sin(a)*d+q*q*70*(1-r),24,i,t0*9)}at(X-190,y+20,.9,1);hopBong(0,0,.62);done();
  hatBap(X,y,1.25,{t:q>0?s.t:1,kinh:1,rot:.35-.35*clamp(q*2),lf:[-70,96],rf:[74,110],lh:[-110,-30],rh:[112,-60],open:.35,smile:0,look:[.5,0],shut:0});
  if(r>0)for(let i=0;i<30;i++){const u=frac(rand(i)+s.t*1.1),a=rand(i*3)*TAU,R=lerp(1300,260,u);g.save();fade(r*sin(u*PI)*.8);line(960+cos(a)*R,540+sin(a)*R*.7,960+cos(a)*(R+150),540+sin(a)*(R+150)*.7,'#fff4ee',9);g.restore()}
  done();vignette(.4,'#2a040e')},
'xanh-dan'(s){const b=s.on('Now it arrives',1.8,.1,inOut),t0=s.at('Light from'),m=.06+.94*b,H0=640;const c1=mix('#4a0614','#06184a',m),c2=mix('#c01c34','#1c5ad0',m),c3=mix('#ff8a78','#9adcff',m);camera(lerp(1040,900,s.p),lerp(470,560,smooth(s.t/2.5)),lerp(1.3,1.04,smooth(s.t/3)),0);
  const lam=lerp(185,46,b),mau=mix('#ff3a44','#5ac8ff',b),am=lerp(44,30,b);const troi=()=>{box(-400,-500,2800,H0+500,vgrad(-100,H0,c1,c2,c3));stars({n:90,seed:12,a:.9});// vệt màu mới lan từ xa tới
     if(b>0&&b<1)for(let i=0;i<3;i++)ring(1330,250,(b*2200-i*90),alpha('#bfe8ff',.4*(1-b)),46);
     [[420,190,150,'cam','hoa'],[1330,230,210,'hong','chop'],[1740,420,110,'vang','no']].forEach(([x,y,r,mm,u],i)=>{const go=clamp((s.t-t0-i*.35)/1.4+(i===1?.35:0)),X2=lerp(x,[760,900,1060][i],go),Y2=lerp(y,H0+10,go);if(go>0)song(x,y,X2,Y2,lam,am,alpha(mau,.35),44,s.t*(b>.5?9:5)),song(x,y,X2,Y2,lam,am,mau,20,s.t*(b>.5?9:5)),song(x,y,X2,Y2,lam,am,lite(mau,.55),6,s.t*(b>.5?9:5));thienHa(x+60*b*(960-x)/900,y+20*b,r*(1+.15*b),mm,{mu:u,rot:s.t*.25+i,look:[(900-x)/900,.8],smile:lerp(.6,-.1,b),quang:.35})})};
  troi();peaks(H0+4,mix('#6b0f22','#123a86',m),{n:8,h:150,seed:5,snow:mix('#ff9a84','#cfefff',m)});
  // mặt hồ soi lại bầu trời
  clip(()=>g.rect(-400,H0,2800,1200),()=>{at(0,H0*2,0,1,-1);troi();done();box(-400,H0,2800,900,vgrad(H0,1100,alpha(c2,.45),alpha(c1,.9)));for(let i=0;i<26;i++){const y=H0+12+i*i*.75,x=frac(rand(i)+s.t*.02*(1+i%3))*2500-300,w=120+260*rand(i*3);box(x,y,w,3+i*.22,alpha(lite(c3,.4),.5),4)}});
  // thuyền nhỏ
  const by=900+8*sin(s.t*1.6),bx=560+60*s.p;at(bx,by,.03*sin(s.t*1.3));folk(1,30,-6,1.35,{c:BAN,bun:false,pose:'sit',look:[.8,-.9],open:.3*b,smile:.5,lh:[-10,-30],rh:[lerp(40,74,s.on('Now it arrives',.5)),lerp(-30,-130,s.on('Now it arrives',.5))]});hopBong(-110,-50,.5,{});path('M-280-40Q0 6 300-52Q250 78 170 84H-160Q-240 70-280-40Z',mix('#8a2a2a','#1a3f8c',m*.6));path('M-280-40Q0 6 300-52L292-30Q0 30-272-20Z','#ffc4ac');done();for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3);g.save();fade((1-q)*.6);g.beginPath();g.ellipse(bx,by+78,320+q*260,20+q*40,0,0,TAU);pen(lite(c3,.5),5);g.restore()}
  done();vignette(.35,'#06081e')},
'chat-cho'(s){const mx=s.on('they mix',1.4,.1,inOut),ct=s.on('at last there is',1.5,.1,inOut),bp=s.hit('They bump');bg('#06184a','#1240a8','#3a8af0');
  if(ct<1){const [qx,qy]=bp>0&&mx<1?shake(9*(1-mx)):[0,0];camera(lerp(1180,880,smooth(s.p*1.6))+qx,540+qy,lerp(1.22,1,smooth(s.t/2.4))+.5*ct,lerp(-.07,.05,s.p)+.5*mx);
    const M=['hong','cam','vang','tim','ngoc','bac','lam'],U=['chop','hoa','len','no','kinhtron','chuong','kinh',''];const D=[];for(let r=0;r<4;r++)for(let c=0;c<8;c++){const i=r*8+c;D.push([(c+(r%2)*.5)*285-60,150+r*262,i])}
    for(const[x,y,i]of D){const ep=smooth(s.t/2.6),x1=x+(x-960)*.5*(1-ep)+26*sin(s.t*7+i*2.1)*ep*(1-mx),y1=y+(y-540)*.6*(1-ep)+20*cos(s.t*6+i*1.3)*ep*(1-mx),a=mx*1.3+.2,X=960+(x1-960)*cos(mx*.9)-(y1-540)*sin(mx*.9)*1,Y=540+(x1-960)*sin(mx*.9)*.6+(y1-540)*cos(mx*.9);
      if(mx<.6)thienHa(X,Y,205,M[i%7],{mu:U[(i*3)%8]||undefined,rot:s.t*.5+i,tilt:.22*sin(s.t*5+i*3)*ep,smile:-.4,open:.2+.3*abs(sin(s.t*5+i)),brow:.8,look:[sin(i*2+s.t*2),cos(i)],quang:.12,a:1-mx/.6});if(mx>0)dia(X,Y,205*(1+1.5*mx),M[i%7],{rot:s.t*.5+i+mx*4,a:mx*.75})}
    for(let i=0;i<8;i++){const q=s.t-1.2-i*.35;if(q>0&&q<1.6){at(300+i*200,560-420*q+330*q*q,q*5+i);muTH(['chop','hoa','chuong','len'][i%4],110);done()}}done()}
  // thành phố sao vô tận: phố xếp bằng sao, máy bay thấp
  if(ct>0){g.save();fade(ct);bg('#030d2c','#0c2f8a','#7cc4ff','#1c52b8','#0c2f8a');const hz=430;glow(960,hz,900,'#dff4ff',.7);const z0=s.t*1.5;poly([[940,hz],[980,hz],[1700,1200],[220,1200]],'#a8d4ff');for(let i=0;i<60;i++){const u=frac(rand(i)+s.t*.35),v=u*u;dot(960+(rand(i*3)-.5)*lerp(20,1200,v),hz+v*680,2+9*v,i%3?'#ffffff':'#ffe9c4')}for(let k=20;k>0;k--){const z=(k-frac(z0))*.62+.5,f=620/z;if(z<.95)continue;for(let i=-11;i<=11;i++){if(i===0)continue;const id=(k+floor(z0))*31+i*7+400,X=960+i*f*.86,h=f*(.55+1.35*rand(id*3)),Y=hz+f*.82,w=f*.52;if(X<-300||X>2220)continue;const c=['#ffffff','#bfe8ff','#ffe9c4','#ffd0e4'][floor(rand(id*5)*4)],a=clamp(1.3-z/13);g.save();fade(a);box(X-w/2,Y-h,w,h+f*1.6,mix('#16308f','#5f9cf0',clamp(z/11)),f*.03);box(X+(i<0?w*.2:-w/2),Y-h,w*.3,h+f*1.6,mix('#0c1f66','#4a86e0',clamp(z/11)),f*.03);const n=max(2,floor(h/f*6)),nn=n+floor(1.4*f/(h/n)),m=z<6?3:2;for(let r=0;r<nn;r++)for(let q=0;q<m;q++){const x=X-w/2+w*(q+.5)/m,y=Y-h+h*(r+.55)/n,R=f*(.03+.022*rand(id+r*5+q));if(z<3.4)spark(x,y,R*1.25,c,s.t*.6+r+q);else dot(x,y,R*.8,c)}if(rand(id*9)>.55){glow(X,Y-h,f*.3,c,.7);spark(X,Y-h-f*.06,f*.13,'#ffffff',s.t+id)}g.restore()}}done()}
  vignette(.35,'#040c2a')},
});

// ==== src/34-nong.js
// ===== PHIM HAI, NỬA SAU: nền trời nóng dần, lam sẫm → lam sáng → trắng =====
// nền ánh sáng cổ: đốm loang (vẽ sẵn một lần)
const anhCu=()=>layer('anhcu',1400,800,()=>{box(0,0,1400,800,'#20308f');for(let i=0;i<900;i++){const x=rand(i+2)*1400,y=rand(i*3+1)*800,r=12+44*pow(rand(i*7),2);oval(x,y,r*1.5,r,['#4a5ae0','#6a48c8','#2a3aa8','#8f7af0','#3f7ae8','#1a2470'][i%6]+'bb',rand(i)*3)}});
function nhietKe(x,y,s,k,o={}){const {rot=0,c='#5ac8ff',bang=0}=o;at(x,y,rot,s);box(-44,-330,88,560,'#0a1440',44);dot(0,250,86,'#0a1440');box(-32,-318,64,540,'#eaf6ff',32);dot(0,250,72,'#eaf6ff');box(-15,200-480*clamp(k),30,480*clamp(k)+60,c,15);dot(0,250,54,c);dot(-18,232,14,'#ffffff99');for(let i=0;i<9;i++)line(32,-270+i*52,i%2?14:2,-270+i*52,'#3a5a9c',6);if(bang>0){g.save();fade(bang);for(let i=0;i<16;i++){const a=rand(i)*TAU,R=60+30*rand(i*3);at(i<9?(i%2?-46:46):cos(a)*82,i<9?-300+i*62:250+sin(a)*82,i<9?(i%2?PI:0):a);poly([[0,-12],[R*.9,0],[0,12]],'#d4f0ff');done()}g.restore()}done()}
// sao có mặt, thân sôi được
function saoMat(x,y,r,c,o={}){const {look=[0,0],smile=.6,open=0,mood=0,soi=0,shut,tan=0,gan=1,tay}=o,L=lite(c,.45),D=dark(c,.35);glow(x,y,r*1.9,c,.55);if(tay)tay.forEach((q,i)=>{const d=i?1:-1;limb(x+d*r*.86,y+r*.15,q[0],q[1],r*.7,r*.7,-d*.9,D,r*.12);dot(q[0],q[1],r*.13,L)});
  smoothPts(Array.from({length:30},(_,i)=>{const a=i/30*TAU,k=r*(1.02+.03*sin(i*2.7+T*2)+soi*.09*max(0,sin(i*3.1+T*6)));return[x+cos(a)*k,y+sin(a)*k+tan*r*.5*max(0,sin(a))*(.6+.4*sin(i*1.7))]}));fill(D);dot(x,y,r*.95,rgrad(x-r*.3,y-r*.35,0,r*1.3,L,c,D));for(let i=0;i<9;i++){const a=rand(i+4)*TAU,q=r*(.62+.22*rand(i+9)),z=r*(.05+.09*rand(i))*(1+soi*.5*sin(T*5+i));if(gan&&abs(cos(a)*q)<r*.55&&sin(a)*q>-r*.4)continue;g.save();fade(.35);dot(x+cos(a)*q,y+sin(a)*q,z,i%2?L:D);g.restore()}
  if(gan){eyes(x,y-r*.12,r*.17,{gap:2.9,look,mood,shut,iris:'#2a0a20',bc:'#2a0a20'});mouth(x,y+r*.26,r*.36,{smile,open,c:'#2a0a20'})}}
KZ.enter({'nen-lai':{type:'push',dir:'up',len:.35},'dem-he':{type:'fade',len:.4,c:'#0c1a5a'},'trua-bong':{type:'wipe',dir:'right',len:.4},'het-cho-tham':{type:'fade',len:.35,c:'#eaf6ff'},'trang-xoa':{type:'zoom',x:1200,y:560,len:.5},'hai-muoi-ti':{type:'wipe',dir:'left',len:.5}});
KZ.film({
'anh-cu'(s){const d=s.at('It is the dark'),w=s.at('All of space'),n=s.on('at minus two hundred',.7,.5,inOut);bg('#020822','#050f3a','#0a1c5c');
  const k=smooth((s.t-d+.8)/2.2);camera(lerp(lerp(700,960,k),1010,n),540,lerp(lerp(1,1.35,k),1.2,n),lerp(-.03,.02,s.p));
  // khoảng tối giữa hai ngôi sao; tay quệt tới đâu, lớp sáng cổ hiện tới đó
  stars({n:50,seed:3,a:.35});const q=clamp((s.t-w+.35)/3),P=j=>{const u=j/60;return[lerp(560,1420,.5+.5*sin(u*PI*5-PI/2)),lerp(210,860,u)]},N=floor(q*60);
  if(q>0){clip(()=>{for(let j=0;j<=N;j++){const[x,y]=P(j);const R=110+12*sin(j*2)+900*n;g.moveTo(x+R,y);g.arc(x,y,R,0,TAU)}},()=>{g.drawImage(anhCu(),-60,-90,2240,1280);box(0,0,1920,1080,alpha('#8fb0ff',.12+.1*sin(s.t*2)));for(let i=0;i<30;i++)glow(500+rand(i)*960,160+rand(i*3)*760,50+30*sin(s.t*1.5+i),'#a8b8ff',.3)})}
  saoMat(lerp(130,-60,k),620,lerp(330,430,k),'#ffb060',{look:[.8,-.2],smile:.5,mood:k*.6});saoMat(lerp(1830,2010,k),380,lerp(230,300,k),'#7cc0ff',{look:[-.8,.4],smile:.3});
  if(s.t>d-.1&&n<1){const v=outBack((s.t-d+.1)/.5),[x,y0]=P(q*60),y=y0+700*(1-v);tayBan(x+30,y+130+900*n,1.5,-.25+.18*sin(q*30),{dir:1,S:'#ffffff',D:'#b8c8e8',L:'#ffffff',ao:'#2a4ab8',aoT:'#1c358c'});tayBan(x+30,y+130+900*n,1.5,-.25+.18*sin(q*30),{dir:1,truoc:1,S:'#eef4ff',L:'#ffffff'})}
  // bụi tối bị quệt rơi xuống
  if(q>0&&q<1)for(let i=0;i<14;i++){const u=frac(s.t*.9+i/14),[x,y]=P(max(0,q*60-u*8));dot(x+(rand(i)-.5)*220,y+90+u*300,7*(1-u)+2,'#0a1440')}
  if(n>0)nhietKe(lerp(2300,1180,outBack(n)),500,1.25,.05+.01*sin(s.t*8),{rot:.08+.02*sin(s.t*14),bang:n});done();
  if(n>.5)tag(640,560,'−270 °C',{p:(n-.5)*2,size:130,b:'#0a1c5c'});vignette(.45,'#01041a')},
// bên trong khối không gian: sáu vách ép vào từng nấc
'nen-lai'(s){const h=s.at('Half the size'),c=s.at('And the squeeze'),st=[.5,1.2,h,h+.9,c,c+.55,c+1.05,c+1.5,c+1.9];let ep=0,rung=0;st.forEach((t,i)=>{ep+=outBack((s.t-t)/.28)/st.length;const u=s.t-t;if(u>0&&u<.3)rung=1-u/.3});const [qx,qy]=shake(16*rung),R=lerp(1,.42,ep),nong=ep;
  const A=mix('#0a1a6a','#5ab4ff',nong),B=mix('#142a9c','#a8e0ff',nong),C=mix('#081044','#2a7ae8',nong);bg(C);camera(960+qx,540+qy,lerp(1.18,1,smooth(s.t/2)),.05*sin(s.t*.8));const X=940*R+150,Y=560*R+90,x2=X*.42,y2=Y*.42;
  const V=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]],U=[[-x2,-y2],[x2,-y2],[x2,y2],[-x2,y2]].map(([a,b])=>[a,b]),pt=([a,b])=>[960+a,540+b];for(let i=0;i<4;i++){const a=V[i],b=V[(i+1)%4],e=U[i],f=U[(i+1)%4],ra=([x,y])=>[960+x*3,540+y*3];poly([ra(a),ra(b),pt(f),pt(e)],[B,A,mix(A,C,.35),A][i]);for(let j=0;j<=6;j++){const q=j/6;const p1=[lerp(a[0],b[0],q)*3,lerp(a[1],b[1],q)*3],p2=[lerp(e[0],f[0],q),lerp(e[1],f[1],q)];line(960+p1[0],540+p1[1],960+p2[0],540+p2[1],'#ffffff55',5)}for(let j=1;j<5;j++){const q=pow(j/5,.6),z=lerp(3,1,q),m=([x,y],[u,v])=>[960+lerp(x*3,u,q),540+lerp(y*3,v,q)],p=m(a,e),r=m(b,f);line(p[0],p[1],r[0],r[1],'#ffffff44',lerp(9,4,q))}}
  poly(U.map(pt),mix('#1c3ac0','#e0f6ff',nong));glow(960,540,700*R+250,mix('#6a7aff','#ffffff',nong),.75);
  // ánh sáng nảy giữa hai vách: sóng ngắn dần
  for(let i=0;i<4;i++)song(960-x2*1.9,540-y2*1.2+i*y2*.8,960+x2*1.9,540-y2*1.2+i*y2*.8,lerp(260,46,nong),lerp(34,20,nong),mix(['#7a6aff','#4a8aff'][i%2],'#ffffff',nong*.7),13,s.t*9,.8);
  // hạt bắp chống vách
  const hx=lerp(620,205,ep),w=min(134,hx/1.5);for(const d of[-1,1]){const x=960+d*(hx+34);box(x-34,250,68,620,mix('#1c2f9c','#e8f6ff',nong),16);box(x-34,250,22,620,'#ffffff55',11);box(d<0?-900:x+34,470,d<0?x-34+900:1900,150,mix('#101c6a','#8fc8ff',nong),0);box(d<0?-900:x+34,480,d<0?x-34+900:1900,30,'#ffffff44');for(let i=0;i<4;i++)dot(x,300+i*170,11,mix('#0a1450','#4a90f0',nong))}hatBap(960,560,1.5,{kinh:1,smile:-.5,open:.25+.3*rung,moHoi:nong,rot:.05*sin(s.t*9)*nong,lh:[-w,-30],rh:[w,-30],lf:[-70-20*rung,128],rf:[70+20*rung,128],sx:lerp(1.08,.86,ep)});
  const hv=s.on('Half the size',.35,.05)*s.off('And the squeeze',.3,.1),tv=s.on('twice the temperature',.35,.05)*s.off('And the squeeze',.3,.1);done();if(hv>0)tag(360,220,'½',{p:hv,size:150,b:'#0a1a6a'});if(tv>0){tag(1560,220,'2×',{p:tv,size:150,b:'#ff4a44'})}
  vignette(.3+.15*rung,'#040a30')},
// ghế bố giữa chân không
'dem-he'(s){const e=s.on('Everywhere',1.6,.2,inOut),b=s.on('Even between the stars',1.2,.2,inOut),m=smooth(s.t/3.4);bg('#0c1a6a','#1c48c0','#5aa0f0','#b8e0ff');for(let i=0;i<340;i++){const x=rand(i)*2100-90,y=rand(i*3)*1180-50,r=2.5+7*pow(rand(i*7),3);g.save();fade(.55+.45*sin(s.t*(1+rand(i)*2)+i));dot(x,y,r,i%3?'#ffffff':i%2?'#ffe9c4':'#bfe8ff');g.restore()}glow(960,1100,1000,'#eaf6ff',.6);
  camera(lerp(lerp(820,900,m),960,e),lerp(lerp(620,560,m),540,e),lerp(lerp(1.75,1.3,m),.78,e),lerp(-.05,.02,e));
  const ghe2=(x,y,sc,ve,d=1)=>{at(x,y+9*sin(s.t*1.1+x),.03*sin(s.t*.8+x),sc*d,sc);line(-210,150,-130,40,'#8a5a3a',14);line(200,150,120,40,'#8a5a3a',14);line(-150,150,-210,40,'#a8704a',14);poly([[-230,40],[190,70],[190,96],[-230,66]],'#a8704a');for(let i=0;i<6;i++)poly([[-226+i*70,32+i*5],[-191+i*70,34+i*5],[-191+i*70,58+i*5],[-226+i*70,56+i*5]],i%2?'#ff5a6a':'#ffffff');at(-206,58,-.52);line(-24,10,-24,-206,'#8a5a3a',14);for(let i=0;i<5;i++)box(-20,-42*(i+1),34,42,i%2?'#ffffff':'#ff5a6a');done();ve();done()};
  // dù và cây đồng hồ chỉ nửa đêm
  at(760,560,-.12+.03*sin(s.t));line(0,-380,0,330,'#fff4e2',15);for(let i=0;i<6;i++)poly([[0,-400],[-330+i*110,-210-34*sin((i)/6*PI)],[-220+i*110,-210-34*sin((i+1)/6*PI)]],i%2?'#ffffff':'#ff5a6a');dot(0,-402,14,'#ffd166');done();
  at(1370,470,.05*sin(s.t*1.3));box(-9,90,18,330,'#0c1a6a');dot(0,0,108,'#0c1a6a');dot(0,0,92,'#fff4e2');for(let i=0;i<12;i++)line(cos(i*PI/6)*74,sin(i*PI/6)*74,cos(i*PI/6)*86,sin(i*PI/6)*86,'#0c1a6a',7);line(0,0,0,-46,'#0c1a6a',12);line(0,0,0,-72,'#ff5a6a',7);dot(0,0,10,'#0c1a6a');done();
  ghe2(960,650,1.15,()=>{hatBap(-70,-46,.98,{kinh:1,rot:-.95,smile:.9,open:.1,lh:[-60,-90],rh:[104,-10+10*sin(s.t*2)],lf:[-20,150],rf:[24,140]});at(84,-52,.12);poly([[-26,-46],[26,-46],[16,30],[-16,30]],'#ffd166');box(-23,-24,46,10,'#ff9a4a');line(4,-40,22,-86,'#ff5a6a',6);done()});
  // khắp nơi cũng vậy
  [[250,170,.5,'cam','chuong'],[1720,820,.62,'hong','hoa'],[120,930,.7,'lam','kinh'],[1790,190,.42,'vang','no'],[960,60,.36,'tim',''],[-250,480,.55,'ngoc','len'],[2150,480,.55,'bac','kinhtron']].forEach(([x,y,z,mm,u],i)=>{const p=outBack(clamp(e*1.8-i*.12));if(p>0)ghe2(x,y,z*p,()=>thienHa(-60,-40,150,mm,{mu:u||undefined,ngu:i%2,smile:.9,tilt:-.5,rot:s.t*.2}),i%2?1:-1)});
  done();const t=s.on('a warm afternoon',.5,.1)*(1-e);if(t>0)tag(1560,190,'27 °C',{p:t,size:110,b:'#ff5a4a'});vignette(.25,'#0a1450')},
'trua-bong'(s){const d=s.on('it is a hundred and ninety',.6,.1),h=s.at('The night sky'),k=clamp(s.t/s.d),n=s.on('hot enough to make popcorn',1.2,.6);
  const X=1120,Y=600,bong=s.t>h;bg(mix('#1c48c0','#3a9cff',k),mix('#4a90f0','#a8e4ff',k),mix('#a8d8ff','#ffffff',k));const [qx,qy]=shake(5*k+8*n);camera(lerp(1060,960,smooth(s.t/2.4))+qx,lerp(560,540,s.p)+qy,lerp(1.5,1,smooth(s.t/2.4))-.34*inOut((s.t-h)/.9),-.04+.05*s.p);
  for(let i=0;i<180;i++){const x=rand(i)*2100-90,y=rand(i*3)*1180-50;g.save();fade(.6+.4*sin(s.t*3+i));dot(x,y,3+8*pow(rand(i*7),3),'#ffffff');g.restore()}for(let i=0;i<7;i++){const y=140+i*150;g.beginPath();for(let j=0;j<=40;j++){const x=-100+j*55;g[j?'lineTo':'moveTo'](x,y+16*sin(j*.7+s.t*5+i))}pen('#ffffff33',14)}
  // chảo trời: bỏng ngô nổ lác đác phía sau
  if(bong)for(let i=0;i<34;i++){const t0=h+.35+i*.1,q=s.t-t0;if(q<=0)continue;const x=-430+rand(i*3)*2800,y=1250-rand(i)*1420,z=outBack(q/.22);if(abs(x-X)<390&&y>150)continue;bongHoa(x,y-90*min(1,q*2)+30*q,(70+50*rand(i*9))*z,i,q);if(q<.3)burst(x,y-60,q,{r:140,n:8,dur:.3,size:12,c:['#ffffff','#ffe3a0']})}
  // mặt hạt bắp khổng lồ, kính râm chảy
  const S=3.15;hatBap(X,Y,S,{chan:0,smile:lerp(.2,-.6,k),open:.1+.5*n*abs(sin(s.t*7)),mood:.9,do:k*.8,phong:.5*n*(.6+.4*sin(s.t*16)),moHoi:1,gian:n,look:[-.4,-.7],lh:[-100,-20],rh:[100,-24],rot:.02*sin(s.t*22)*k});
  const ch=smooth((s.t-.8)/6);at(X-9,Y-13+40*ch,.05*ch,S);for(const q of[-1,1]){const w=46,x0=q<0?-52:6;path(`M${x0} -18H${x0+w}V${8+20*ch}Q${x0+w-8} ${20+46*ch} ${x0+w*.62} ${14+20*ch}Q${x0+w*.42} ${22+70*ch*(q<0?1:.7)} ${x0+w*.26} ${14+24*ch}Q${x0+6} ${14+36*ch} ${x0} ${6+14*ch}Z`,'#1b1030');poly([[x0+8,-12],[x0+22,-12],[x0+12,6],[x0+4,2]],'#ffffff55')}box(-10,-12,18,8,'#1b1030');for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);if(ch>.3){g.save();fade((1-q)*ch);oval(-34+i*30,40+q*70,4,8,'#1b1030');g.restore()}}done();
  done();if(d>0)tag(360,300,'190 °C',{p:d,size:128,b:'#ff4a30'});vignette(.2,'#0a3a8c')},
'no-het'(s){const h=s.at('All of it')+.05,q=s.t-h,k=clamp(q/1.1);bg('#3a9cff','#a8e4ff','#ffffff');const [qx,qy]=q>0?shake(34*exp(-q*2.2)):[0,0];camera(960+qx,540+qy,lerp(1.12,1,outCubic(s.t/2))-.0,0);glow(1500,200,500,'#ffffff',.9);
  // cánh đồng ngô trên lưng một hành tinh
  dot(960,2540,1900,'#2f8a4a');dot(960,2556,1896,'#3fae5e');
  for(let r=0;r<6;r++){const y=660+r*r*13+r*22,sc=.34+r*.14,n=17-r*2;for(let i=0;i<n;i++){const x=960+(i-(n-1)/2)*(150+r*44),yy=y+pow((x-960)/1000,2)*150,id=r*20+i,t0=rand(id)*.7,u=q-t0;at(x,yy,.05*sin(s.t*2+id),sc);path('M-9 20L-6-250H6L9 20Z','#2f7a3a');for(const d of[-1,1]){curve(0,-60,d*70,-150,d*100,-70,'#4fc06a',20);curve(0,-130,d*60,-210,d*96,-150,'#5fd07a',16)}
        if(u<=0){oval(20,-190,30,74,'#ffc22e',.18);for(let j=0;j<8;j++)dot(8+(j%2)*22,-236+j*14,8,'#ffe27a');path('M-8-130Q10-190-4-240Q-34-180-8-130Z','#6fd88a')}else bongHoa(20,-200-30*sin(min(1,u*3)*PI),lerp(40,104,outBack(u/.25)),id);done();
        if(u>0)for(let j=0;j<2;j++){const v=u-.05*j,vx=(rand(id*3+j)-.5)*620,vy=-(620+520*rand(id*5+j));const X=x+vx*v,Y=yy-120*sc+vy*v+520*v*v;if(Y<1150)bongHoa(X,Y,(26+24*rand(id+j))*(sc+.5),id+j,v*3)}}}
  // mưa bỏng ngập khung, hạt của ta vẫn nguyên vỏ
  if(q>.8)for(let i=0;i<70;i++){const v=q-.8-rand(i)*2.4;if(v>0){const yE=1010-150*pow(rand(i*7),2)*clamp(q-1.4),y=min(yE,-80+v*(300+200*rand(i*3)));bongHoa(rand(i*5)*2000-40+20*sin(v*3+i)*(y<yE?1:0),y,44+38*rand(i*9),i,y<yE?v*1.4:i)}}
  const y0=800;hatBap(960,y0,1.5,{do:.7,moHoi:.8,look:q>1.8?[0,.1]:[sin(s.t*6)*.9,-.6],smile:q>1.8?-.35:-.1,open:q>1.8?0:.35,mood:.9,lh:q>1.8?[-96,-6]:[-110,-70],rh:q>1.8?[96,-6]:[110,-70],shut:q>2.2&&q<2.4?1:undefined});if(q>1)for(let i=0;i<9;i++)bongHoa(960+(i-4)*150,1040+20*sin(i*2),84,i+90,i);
  done();vignette(.15,'#1a5ab8')},
'het-cho-tham'(s){const t1=s.at('has to throw')+.1,t2=s.at('Now there is')-.2,ph=(t0,L)=>clamp((s.t-t0)/L),a=ph(t1,.8),b=ph(t1+.9,.5),c=ph(t2,.6),d=ph(t2+.6,.45),bat=s.t>t2+.5;bg('#5ab4ff','#b8e8ff','#ffffff');camera(lerp(760,960,smooth(s.t/2.4)),lerp(700,540,smooth(s.t/2.4)),lerp(1.45,1,smooth(s.t/2.4)),0);
  // trời nóng như một bức tường sáng, gợn khi bị ném trúng
  for(let j=0;j<5;j++){g.beginPath();g.moveTo(2300,-300);for(let i=0;i<=24;i++){const y=-300+i*75,hit=(s.t-t1-.8>0?exp(-(s.t-t1-.8)*4)*90*sin((s.t-t1-.8)*22):0)+(s.t-t2-.6>0?exp(-(s.t-t2-.6)*4)*90*sin((s.t-t2-.6)*22):0);g.lineTo(1330+j*120+26*sin(i*.8+s.t*2+j)+hit*exp(-pow((y-330)/260,2)),y)}g.lineTo(2300,1500);g.closePath();fill(['#8fd4ff','#a8e0ff','#c4ecff','#e0f6ff','#ffffff'][j])}rays(1900,300,{n:18,c:'#ffffff',a:.35,r:1700});
  const nong=clamp(s.p*1.2),X=620,Y=850,R=390,V0=[X+R*.95,Y-R*.95],V1=[1420,330];let q=null,ang=0;if(a>0&&a<1)q=quad(V0,[1100,60],V1,a);else if(a>=1&&b<1)q=quad(V1,[1100,200],V0,b);else if(c>0&&c<1)q=quad(V0,[1100,-40],V1,c);else if(c>=1&&d<1)q=quad(V1,[1050,100],[X+90,Y-R*.42],d);else if(s.t<=t1)q=[V0[0],V0[1]-10*sin(s.t*5)];else if(b>=1&&c<=0)q=V0;
  const dau=d>=1;saoMat(X,Y,R,mix('#ff5a3a','#ff8a4a',nong),{look:q?[clamp((q[0]-X)/600,-1,1),clamp((q[1]-Y)/500,-1,1)]:[0,-.6],smile:dau?-.7:s.t<t1?.1:b>0?-.5:.3,open:dau?.5:.12+.3*(b>0?1:0),mood:b>0?.9:.2,soi:nong,tay:[[X-R*1.18,Y-R*(.35+.14*sin(s.t*8))],q&&(s.t<=t1||(b>=1&&c<=0))?[V0[0]-10,V0[1]+50]:[X+R*1.32,Y-R*(.5+.3*(a>0&&a<.4||c>0&&c<.4?1:0))]]});
  // quạt giấy
  at(X-R*1.2,Y-R*(.42+.14*sin(s.t*8)),-.5+.5*sin(s.t*8));for(let i=0;i<7;i++){const w=-PI/2+(i-3)*.24;poly([[0,0],[cos(w-.12)*190,sin(w-.12)*190],[cos(w+.12)*190,sin(w+.12)*190]],i%2?'#ffffff':'#2a6ae8')}done();
  const cau=(x,y,r)=>{glow(x,y,r*2.4,'#ff8a3a',.8);dot(x,y,r,'#ff7a2a');dot(x-r*.15,y-r*.15,r*.72,'#ffd36a');flame(x,y+r*.3,r/85,{seed:3})};if(q)cau(q[0],q[1],64);if(dau){const v=s.t-t2-1.05;burst(X+90,Y-R*.42,v,{r:330,n:26,size:24});for(let i=0;i<4;i++){const w=s.t*2.6+i*PI/2;spark(X+cos(w)*250,Y-R*.98+sin(w)*46,30,'#fff4c4')}}
  for(let i=0;i<16;i++){const u=frac(rand(i)+s.t*.35);g.save();fade(.8*sin(u*PI));at(lerp(1500,500,u),120+rand(i*3)*820+20*sin(s.t*4+i),PI);poly([[34,0],[-16,-18],[-16,18]],'#ff9a5a');done();g.restore()}
  done();vignette(.15,'#1a5ab8')},
// bốn cú cắt nhanh dần
'nau-sao'(s){const A=s.at('They swell')-.1,B=s.at('and they melt')-.1,C=s.at('In the classic')-.1;if(s.t<A){// mặt sao sôi như cháo
    const q=s.t;bg('#ffffff','#d4f0ff','#ffd9a8');camera(960+60*q,lerp(420,520,smooth(q/A)),lerp(1.35,1.05,smooth(q/A)),.04);glow(960,0,1300,'#ffffff',.9);const y0=x=>470+60*sin(x*.0022)+12*sin(x*.02+q*4),P=[];for(let x=-300;x<=2500;x+=40)P.push([x,y0(x)]);poly([[-300,1700],...P,[2500,1700]],vgrad(430,1100,'#fff6d0','#ffb84a','#f0632a','#a82a30'));for(let i=0;i<34;i++){const u=frac(rand(i)+q*(.35+.3*rand(i*3))),x=rand(i*7)*2500-200,d=60+520*rand(i*5),y=y0(x)+d*(1-u)-6,r=(24+70*rand(i*9))*(.4+.7*u);if(u<.93){dot(x,y,r,alpha('#ffe08a',.85));dot(x-r*.15,y-r*.15,r*.72,alpha('#ffc04a',.9));oval(x-r*.35,y-r*.4,r*.2,r*.12,'#ffffff',-.6)}else{const v=(u-.93)/.07;ring(x,y0(x),r*(1+v),'#fff6d0',10*(1-v)+2);for(let j=0;j<5;j++)dot(x+(j-2)*r*.7*(1+v),y0(x)-r*(1+v*1.4)*(1-abs(j-2)*.25),12*(1-v)+3,'#ffe08a')}}
    for(let i=0;i<10;i++){const u=frac(q*.8+i/10);g.save();fade(sin(u*PI));arrow(200+i*190,40+u*190,200+i*190,140+u*230,'#ff6a3a',16);g.restore()}done();vignette(.15,'#a84a1a');return}
  if(s.t<B){const q=s.t-A,k=outBack(q/1.2);bg('#8fd4ff','#d4f0ff','#ffffff');rays(960,560,{n:20,c:'#ffffff',a:.5});camera(960,540,lerp(.95,1.12,q/(B-A)),.05*sin(q*6));for(let j=3;j>0;j--)ring(960,560,(380+j*70)*k+10*sin(q*9+j),alpha('#ffb84a',.5-j*.1),60);saoMat(960,560,lerp(230,400,k),'#ff9a3a',{look:[sin(q*8)*.5,-.3],smile:-.6,open:.55,mood:1,soi:1.6});for(let i=0;i<16;i++){const u=frac(q*1.3+rand(i)),a=rand(i*3)*TAU;dot(960+cos(a)*(400*k+u*300),560+sin(a)*(400*k+u*300),34*(1-u),'#ffc04a')}done();vignette(.15,'#1a5ab8');return}
  if(s.t<C){const q=s.t-B,k=smooth(q/1.3);bg('#a8e0ff','#ffffff','#fff0d4');camera(960,540,lerp(1.3,1.02,k),-.05);for(let i=0;i<6;i++){const x=180+i*330,y=300+260*(i%2)+90*q,r=130-20*(i%3);saoMat(x,y,r*(1-.25*k),['#ffb84a','#7cc0ff','#ff8a4a','#ffd98a','#a8d8ff','#ff7a4a'][i],{soi:2,tan:k*1.6,smile:-.3,shut:.5,open:.2,mood:.6});for(let j=0;j<5;j++){const u=frac(q*.9+j/5+i*.2);oval(x+(j-2)*r*.35,y+r*.7+u*420,18*(1-u)+7,34*(1-u)+10,alpha('#ffc870',1-u))}}for(let i=0;i<7;i++)oval(i*330,1010+20*sin(q*3+i),330,110,'#ffe3a8');done();vignette(.12,'#1a5ab8');return}
  // sao đỏ nhỏ tan trước, sao lớn nhìn theo
  const q=s.t-C,k=smooth((q-1)/2.6);bg('#c4ecff','#ffffff','#ffeccc');camera(lerp(800,900,s.p),lerp(600,560,k),lerp(1.35,1.1,smooth(q/3)),.02);glow(960,0,1100,'#ffffff',1);for(let i=0;i<9;i++)oval(i*260-60,1050+16*sin(s.t*3+i),260,96,'#ffd98a');
  saoMat(1470,430,270,'#5aa8ff',{look:[-.8,.5],smile:-.3,mood:.9,soi:.6,open:.2});saoMat(960,640,180,'#ffc04a',{look:[-.8,.4],smile:-.4,mood:.9,soi:1});const x=520,y=lerp(720,860,k),r=lerp(125,88,k);oval(x,970,lerp(60,330,k),lerp(8,56,k),'#ff6a4a');at(x,y,0,lerp(1,1.35,k),lerp(1,.62,k));saoMat(0,0,r,'#f0432e',{look:[.2,-.7],smile:lerp(.2,.4,k),mood:.7,soi:1.4,tan:k,shut:lerp(0,.7,k)});done();for(let i=0;i<6;i++){const u=frac(s.t*.5+i/6);g.save();fade(.7*sin(u*PI)*(.3+k));curve(x-100+i*40,y-90-u*230,x-70+i*40+30*sin(s.t*2+i),y-150-u*230,x-100+i*40,y-210-u*230,'#ff9a7a',14);g.restore()}
  done();vignette(.15,'#1a5ab8')},
// đường hầm khung phim: mỗi khung một cảnh cũ, nhanh dần, cháy dần sang trắng
'trang-xoa'(s){const k=clamp(s.t/s.at('Only light')),L=s.on('Only light',1,.1),u=s.t*1.1+pow(s.t,2.3)*.16;bg(mix('#3a7ae8','#ffffff',k),mix('#a8d8ff','#ffffff',k));camera(960,540,1,s.t*.05+.12*sin(s.t*.6));
  const V=[(w,h)=>{at(0,0,0,w/W,h/H);ngonDoi('hong',{co:0,hang:0});done()},(w,h)=>{box(0,0,w,h,vgrad(0,h,'#06184a','#5aa0f0'));for(let i=0;i<8;i++)dia(w*rand(i),h*rand(i*3),w*.11,['cam','hong','vang','lam'][i%4],{rot:s.t+i})},(w,h)=>{box(0,0,w,h,'#ffd98a');sun(w*.5,h*.55,h*.3,{});},(w,h)=>{box(0,0,w,h,'#3fae5e');for(let i=0;i<14;i++)bongHoa(w*rand(i),h*rand(i*3),w*.06,i)},(w,h)=>{box(0,0,w,h,'#0c1a6a');stars({n:30,seed:5});for(let i=0;i<3;i++){at(w*(.25+i*.25),h*.5,i+s.t);g.beginPath();g.ellipse(0,0,w*.12,w*.045,0,0,TAU);pen('#8ff0ff',w*.008);dot(0,0,w*.02,'#ff6a5a');done()}}];
  const n=8,f0=floor(u),fr=u-f0;for(let j=0;j<n;j++){const z=(n-j)-fr;if(z<=.18)continue;const w=1500/z,h=w*.5625,id=f0+n-j,a=clamp((n-z)*.8);if(w>7000)continue;const X=960+70*sin(id*.9)/z*2,Y=540+50*cos(id*1.3)/z*2;g.save();fade(a);const b=w*.045;// khung rỗng ở giữa: chỉ vẽ dải viền phim và bốn mảng cảnh quanh mép
      g.beginPath();g.rect(X-w/2,Y-h/2,w,h);const iw=w*.62,ih=h*.62;g.rect(X-iw/2,Y-ih/2,iw,ih);g.save();g.clip('evenodd');g.save();g.translate(X-w/2,Y-h/2);g.beginPath();g.rect(0,0,w,h);g.clip();V[id%5](w,h);g.restore();g.fillStyle=alpha('#ffffff',clamp(k*1.05-.08));g.fillRect(X-w/2,Y-h/2,w,h);g.restore();
      for(const[o,m]of[[1,1],[.62,.62]]){g.beginPath();g.rect(X-w*o/2,Y-h*o/2,w*o,h*o);pen(mix('#1c0f22','#d4ecff',k*.96),b*.5*m)}for(let i=0;i<9;i++)for(const d of[-1,1])box(X-w/2+w*(i+.3)/9,Y+d*h*.5-b*.2,w*.045,b*.4,mix('#ffeccb','#ffffff',k),w*.008);g.restore()}
  glow(960,540,520+500*k,'#ffffff',.9);done();
  // hạt bắp bị cuốn vào vùng sáng, chỉ còn cặp kính
  const R=lerp(1.1,.62,k);hatBap(960+40*sin(s.t*2),540+30*cos(s.t*1.7),R,{kinh:1,rot:s.t*(1.2+k),lh:[-104,-60],rh:[104,-60],lf:[-60,120],rf:[60,120],open:.5,smile:-.2,moHoi:1-k});if(L>0){g.save();fade(L*.72);dot(960,540,260,rgrad(960,540,0,260,'#ffffff','#ffffff',alpha('#ffffff',0)));g.restore();at(960+40*sin(s.t*2),540+30*cos(s.t*1.7),s.t*(1.2+k),R);box(-55,-24,46,32,'#1b1030',11);box(1,-24,46,32,'#1b1030',11);box(-13,-18,18,8,'#1b1030');done()}
  speedLines({n:26,c:'#8fc8ff',a:.3,sp:3,ang:s.t*.1});vignette(.18*(1-k)+.1,'#3a7ae8')},
'cat-hai'(s){const x=s.hit('the film stops'),c=s.at('Again')-.2;if(s.t<c){// màn trắng, dải phim đứt ngang khung thứ hai
    const [qx,qy]=x>0&&x<.5?shake(26*(1-x*2)):[0,0],k=smooth(s.t/c);camera(lerp(960,1010,k)+qx,lerp(430,470,k)+qy,lerp(1.5,1.12,outCubic(s.t/1.2)));khanPhong(()=>{bg('#ffffff','#eaf6ff');const w=760,X0=960-w*.5-3*w+(x<0?-x*2600:0);daiPhim(X0,190,w,4,(i,W1,H1)=>{if(i===3){box(0,0,W1,H1,'#ffffff');box(0,H1*.5,W1,H1*.5,'#f4faff')}else{box(0,0,W1,H1,vgrad(0,H1,'#8fd4ff','#ffffff'));for(let j=0;j<9;j++)glow(W1*rand(i*9+j),H1*rand(i*5+j*3),90,'#ffffff',.9);hatBap(W1/2,H1/2,.8-.2*i,{kinh:1,rot:i*2,open:.4})}});const E=X0+4*w,Z=[];for(let i=0;i<=10;i++)Z.push([E-30+(i%2?52:4),190+i*w*.62*1.34/10]);poly([[E-60,190],...Z,[E-60,190+w*.62*1.34]],'#1c0f22');if(x>.2){const q=min(1,(x-.2)/.7);hatBap(E+130,480-300*sin(q*PI)*0+lerp(-560,0,outBack(q)),1.7,{kinh:1,look:[0,.6],smile:-.5,lh:[-96,50],rh:[96,50],lf:[-34,132],rf:[34,132]})}},{sang:'#eaf6ff'});done();vignette(.4,'#1a0208');return}
  // nhìn từ buồng máy: từng hàng quay đầu lại, ngước lên
  const q=s.t-c,m=s.hit('Somebody should');bg('#14030c','#3a0a1c','#5a1028');camera(960,lerp(560,520,smooth(q/4)),lerp(1.02,1.16,smooth(q/4)),.03);poly([[640,-60],[1280,-60],[1210,170],[710,170]],'#eaf6ff');glow(960,100,900,'#d4ecff',.55);
  const M=['cam','lam','ngoc','tim','vang','hong','bac'],U=['kinh','chop','','kinhtron','hoa','len','no','chuong'];for(let r=0;r<4;r++){const y=[250,400,600,860][r],R=[56,80,118,168][r],st=[150,212,310,440][r],n=ceil2(W/st)+2;for(let i=0;i<n;i++){const id=r*7+i,X=(i-.5+(r%2)*.5)*st-40,v=clamp((q-.15-r*.16-rand(id)*.35)/.35),lat=cos(v*PI);box(X-R*1.1,y+R*.1,R*2.2,R*1.7,['#6e1430','#84183a','#9c2042','#b32a4a'][r],R*.36);const f=max(.08,abs(lat));if(lat>0){at(X,y,0,f,1);dia(0,0,R,M[(id*3)%7],{rot:s.t*.2+id});dot(0,0,R*.42,dark(TH[M[(id*3)%7]][1],.2));if(U[id%8]&&!/kinh/.test(U[id%8]))muTH(U[id%8],R);done()}else{at(X,y-6*sin(s.t*5+id)*(m>0?1:0),0,f,1);thienHa(0,0,R,M[(id*3)%7],{mu:U[id%8]||undefined,rot:s.t*.2+id,look:[(960-X)/1100,-.7],smile:-.7,mood:-.9,brow:.2,open:m>0&&id%3===0?.4*abs(sin(s.t*8+id)):0,quang:.12,tay:id%5===2&&m>0?[[-70,60],[80,-84-12*sin(s.t*9)]]:undefined});done()}}}
  done();// mép buồng máy: ống kính và chấm đèn đỏ
  const p=outCubic(q/.8);poly([[-40,1120],[-40,lerp(1200,900,p)],[260,lerp(1200,860,p)],[760,1120]],'#12060f');poly([[1960,1120],[1960,lerp(1200,820,p)],[1500,lerp(1200,900,p)],[1240,1120]],'#12060f');if(p>.6)denDo(1700,960,17);vignette(.45,'#0a0208')},
'hai-muoi-ti'(s){const y=s.on('about twenty billion',.6,.1),b=s.at('But only if'),t=s.on('The authors say',.8,.2,outBack),i0=s.on('if the measurements',.5,.2);const rx=smooth(s.t/s.d);bg('#12308c','#4a9af0','#c4ecff','#ffffff');glow(1650,260,800,'#ffffff',1);clouds(6,{c:'#ffffff',y0:120,y1:560,s:1.1,a:.55});
  const bb=s.t>b-.15,q=clamp((s.t-b+.15)/3);if(!bb)camera(lerp(760,1040,smooth(s.t/3.6)),lerp(600,480,smooth(s.t/3.6)),lerp(1.35,1.02,smooth(s.t/3.6)),-.03);else camera(lerp(600,900,smooth(q)),lerp(760,545,smooth(q)),lerp(1.7,1.04,smooth(q)),.04);
  hills(800,'#5aa0e8',{amp:36,seed:4});water(812,'#2a68cc',{line:'#d4f0ff'});
  // cầu thời gian nhìn từ chân cọc, chạy vào vùng trắng
  const Dp=u=>{const z=pow(u,.8);return[lerp(-240,1660,z),lerp(420,262,z),lerp(64,8,z)]};
  const C=['#ffffff','#ff5a5a','#ffffff','#ff5a5a','#ffc04a'];for(let i=0;i<9;i++){const[X,Y,H1]=Dp(i/9+.03),w=H1*1.15,lung=i%3===1&&bb?.05*sin(s.t*7+i):0;at(X,1090-30*i,lung);g.save();fade(.4);oval(0,30*i*0+4,w*1.1,w*.22,'#0a2a7a');g.restore();const cao=1090-30*i-Y;for(let j=0;j<7;j++){const h=cao/7;box(-w/2+((j*7+i)%3-1)*w*.1,-h*(j+1),w,h-3,C[(i+j)%5],w*.12);for(let m=0;m<4;m++)line(-w*.4,-h*(j+.2+m*.2),-w*.4+w*(m%2?.3:.5),-h*(j+.2+m*.2),'#12308c55',max(2,w*.05))}done()}
  const TT=[],DD=[];for(let i=0;i<=30;i++){const[X,Y,H1]=Dp(i/30);TT.push([X,Y-H1*.5]);DD.push([X,Y+H1*.35])}poly([...TT,...DD.reverse()],'#8a1a30');poly([...TT,...TT.map(([x,yy],i)=>[x,yy+Dp(i/30)[2]*.22]).reverse()],'#ff5a5a');for(let i=0;i<26;i++){const[X,Y,H1]=Dp(i/26);line(X,Y-H1*.5,X,Y-H1*1.3,'#ffe0cc',max(2,H1*.1))}for(let i=0;i<26;i++){const a=Dp(i/26),c=Dp((i+1)/26);line(a[0],a[1]-a[2]*1.3,c[0],c[1]-c[2]*1.3,'#ffe0cc',max(2,a[2]*.12))}glow(1680,250,300+20*sin(s.t*2),'#ffffff',1);
  // ba tác giả cúi xuống từ lan can
  if(t>0)for(let i=0;i<3;i++){const[X,Y,H1]=Dp(.27+i*.1);clip(()=>g.rect(X-160,-200,320,Y-H1*.4+200),()=>folk([0,3,2][i],X,Y+90-60*t+30,.92-.08*i,{look:[-.2,.9],smile:.2,open:.3*abs(sin(s.t*7+i*2)),lean:.12,rh:[50,-60+20*sin(s.t*4+i)],lh:[-50,-40],hat(){path('M-60-196C-58-250 62-250 64-196Z','#ffc04a');box(-72,-200,146,13,'#e08a12',6)}}))}
  // người soát vé đo từng cọc
  if(bb){const k=clamp((s.t-b)/1),X=lerp(300,690,smooth((s.t-b-1.2)/1.4)),Y=700;dom(X,Y,1.0,{hat:muVe,look:[.8,.2],smile:.2,mood:.6,rh:[104,10],lh:[-80,60]});at(X+118,Y-70,.0);box(-8,-90,16,250*outCubic(k),'#ffe04a');for(let i=0;i<8;i++)if(i*30<250*k)line(-8,-80+i*30,i%2?2:8,-80+i*30,'#2a1a5e',4);box(-26,-120,52,44,'#2a1a5e',10);done()}
  done();if(y>0&&!bb)tag(600,170,'20 billion years',{p:y,size:84,b:'#8a1a30'});if(i0>0)tag(1560,860,'IF',{p:i0*(1-.0),size:150,b:'#ff5a5a'});vignette(.25,'#0a1c5c')},
});

// ==== src/40-nguoi-dan.js
// ===== PHIM BA: THE FREEZE. Khung hẹp, gần đen trắng, rất chậm; mỗi khung có đúng một thứ đang sống =====
const BA=136;                                     // bề dày dải đen trên và dưới
const khungBa=(k=1)=>{const h=BA*k;g.fillStyle='#05070c';g.fillRect(-10,-10,W+20,h+10);g.fillRect(-10,H-h,W+20,h+10)};
// lớp thở: sương loang trôi ngang, để khung tĩnh vẫn có không khí
function suong(o={}){const {c='#cfe2ea',a=.1,y=540,n=6,sp=26,r=420}=o;for(let i=0;i<n;i++){const x=(((i*470+T*sp*(.7+.5*rand(i)))%2820)+2820)%2820-450;glow(x,y+150*sin(i*2.1)+20*sin(T*.5+i),r*(.7+.6*rand(i*3)),c,a*(.7+.3*sin(T*.6+i*2)))}}
function tuyet(n,o={}){const {c='#ffffff',a=.7,v=34,r=4}=o;for(let i=0;i<n;i++){const z=.4+.6*rand(i*3),x=frac(rand(i)+T*.008*z)*2100-90+22*sin(T*.7+i),y=frac(rand(i*7)+T*v*z/1200)*1240-80;g.save();fade(a*z);dot(x,y,r*z,c);g.restore()}}
function congNghe(x,y,s,o={}){// nhà thiên văn tương lai: áo choàng xanh khói, tóc bạc, đèn bấc
  folk(2,x,y,s,{bun:true,c:{skin:'#9fb4c4',hair:'#e4edf2',top:'#4a657c',leg:'#2c4054'},...o})}
KZ.enter({'phim-ba':{type:'fade',len:.45,c:'#dfe9ee'},'hai-thien-ha':{type:'fade',len:.4,c:'#22384f'},'mat-troi-gia':{type:'fade',len:.4,c:'#0b1624'},'qua-vach':{type:'fade',len:.4,c:'#7f98a6'},'mot-minh':{type:'fade',len:.35,c:'#05070c'},'sao-bang':{type:'fade',len:.4,c:'#1a0608'}});
KZ.film({
// tường trống xám nhạt, một cái núm nhỏ, một con nhện
'phim-ba'(s){const n=s.at('Nobody touches'),f=s.at('It is a slow'),tn=s.on('Some people',1.5,.4),m=smooth(s.t/s.d);bg('#c4d2da','#dfe9ee','#b4c4ce');box(-300,860,2600,500,'#93a8b5');box(-300,860,2600,9,'#7f96a4');
  camera(lerp(900,980,m),lerp(560,530,m),lerp(1.16,1,m));suong({c:'#ffffff',a:.22,y:420});// nắng xiên di chuyển rất chậm trên tường
  g.save();fade(.35);const L=-200+s.t*34;poly([[L,-60],[L+430,-60],[L+900,860],[L+420,860]],'#ffffff');g.restore();
  const X=520,Y=560;softShadow(X+20,Y+26,150,140,.22);num(X,Y,112,0,{c:['#4d6c84','#8fa6b4','#e4edf2'],sang:0});
  // mạng nhện giăng dần từ núm lên góc
  const k=smooth((s.t-.6)/7),A=[[X-70,Y-86],[X-300,140],[X-40,60],[X+190,120],[X+80,Y-80]];g.save();fade(.85);for(let i=0;i<5;i++){const c=[X-40,300];const q=clamp(k*3-i*.3);line(c[0],c[1],lerp(c[0],A[i][0],q),lerp(c[1],A[i][1],q),'#ffffff',3)}for(let r=1;r<6;r++){const q=clamp(k*6-r);if(q<=0)continue;g.beginPath();for(let i=0;i<=5*q;i++){const a=A[min(4,i)],c=[X-40,300],x=lerp(c[0],a[0],r*.15),y=lerp(c[1],a[1],r*.15);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#ffffff',3)}g.restore();
  const sy=lerp(210,430,.5-.5*cos(s.t*.55)),sx=X-262+14*sin(s.t*.8);line(sx,-50,sx,sy,'#ffffff',3);at(sx,sy,.12*sin(s.t*1.1));for(let i=0;i<4;i++)for(const d of[-1,1])curve(0,4,d*(26+i*5),-22+i*14+5*sin(s.t*2+i),d*(36+i*3),8+i*13+5*sin(s.t*2+i+d),'#22384f',4);dot(0,8,21,'#22384f');dot(0,-14,13,'#22384f');eyes(0,-15,6,{gap:2.2,look:[.6,.4],iris:'#101b2c'});done();
  // một khán giả gật gù
  const gx=1690,gy=820;thienHa(gx,gy,120,'bac',{ngu:tn>.3,shut:tn>.3?1:blink(s.t),look:[-.8,-.2],smile:.2,tilt:.06+.14*sin(s.t*.9),rot:s.t*.1,quang:0});at(gx,gy,.06+.14*sin(s.t*.9));oval(-10,-50,66,22,'#22384f',-.12);dot(-2,-74,6,'#22384f');done();
  done();if(tn>0){g.save();fade(smooth(tn*1.6));text(1190,480+14*(1-tn),'THE FREEZE',168,{c:'#22384f',w:500});g.restore();line(700,590,lerp(700,1680,tn),590,'#22384f',4)}
  khungBa(smooth((s.t-.5)/3.2))},
// đúng khuôn mở, mực lam xám, chỉ ô cửa còn ấm
'canh-cu-ba'(s){const c=s.on('Of course',2.4,0,inOut);camera(930+22*s.p,600-6*s.p,1.12+.03*s.p);ngonDoi('lam',{gio:.05,nhaO:{p:{tuong:'#a9bcc8',tuongT:'#7f96a4',mai:'#3a5268',maiT:'#263a4c',go:'#2c4054',cua:'#ffd65c'}},ve(){glow(300,700,620,'#dfe9ee',.55);dot(300,690,120,'#e9f1f4');for(let i=0;i<7;i++)manhMay(((i*340+s.t*16)%2700)-260,175+120*rand(i*3),.95+.4*rand(i),i%2?'#8fa9b8':'#5d7a90',i+2)}});glow(CUA[0],CUA[1],330,'#ffd65c',.4+.08*sin(s.t*2));
  const q=s.t/s.d,x=lerp(860,1080,q)+70*sin(q*9),y=lerp(330,900,q);at(x,y,1.1*sin(q*9)+.4);path('M0-26C20-16 22 10 0 30C-22 10-20-16 0-26Z','#e4edf2');line(0,-24,0,38,'#54718a',4);done();done();vignette(.3+.1*c,'#05070c');khungBa()},
// sàn băng mênh mông nhìn từ trên; hai vệt trượt vòng quanh nhau
'hai-thien-ha'(s){const w=s.at('Will they fall'),e=s.at('The odds'),a=s.t*.42+.6,n=smooth((s.t-w)/2.6);if(s.t<e-.15){const z=lerp(.92,1.5,smooth((s.t-1)/6));bg('#8fa9b8','#c9d8e0','#a3b9c6');camera(960+20*s.p,540,z,.16*s.p);
    for(let i=0;i<15;i++){const x=-300+rand(i)*2500,y=-200+rand(i*3)*1500;g.beginPath();g.moveTo(x,y);for(let j=1;j<5;j++)g.lineTo(x+j*(60+60*rand(i+j)),y+j*30*(rand(i*5+j)-.5)*2);pen('#ffffff66',4)}suong({c:'#ffffff',a:.2,y:540});
    const P=(t,d)=>{const A=t*.42+.6,r=lerp(430,175,smooth((t-1)/8))*(1+.12*sin(t*1.3));return[960+cos(A+d)*r*1.35,540+sin(A+d)*r*.6]};
    for(const d of[0,PI]){for(let w2=0;w2<2;w2++){g.beginPath();for(let i=0;i<=70;i++){const t=s.t-i*.13;const[x,y]=P(max(-6,t),d);i?g.lineTo(x+w2*16,y+w2*10):g.moveTo(x+w2*16,y+w2*10)}pen(w2?'#ffffffaa':'#5d7a90aa',6)}const[x,y]=P(s.t,d);softShadow(x+18,y+70,105,40,.28);dia(x,y,125,d?'lam':'bac',{rot:s.t*.5,sy:.92,a:1});
      const[u,v]=P(s.t,d+PI),L=hypot(u-x,v-y),tay=n*min(1,150/L)*.62;if(n>0){const hx=x+(u-x)*tay,hy=y+(v-y)*tay;line(lerp(x,u,.1),lerp(y,v,.1),hx,hy,TH[d?'lam':'bac'][1],20);dot(hx,hy,16,'#ffffff')}thienHa(x,y,125,d?'lam':'bac',{look:[(u-x)/300,(v-y)/300],smile:.15,open:.1,quang:0,rot:s.t*.5,sy:.92,mu:d?'len':undefined})}
    // nhà của ta: một chấm vàng trên cánh thiên hà bên này
    const[hx,hy]=P(s.t,0);glow(hx+66,hy+44,30,'#ffd65c',.95);dot(hx+66,hy+44,6,'#fff4c4');done()}
  else{// đồng xu quay trên băng, chưa chịu ngã
    const q=s.t-e;bg('#22384f','#54718a','#a9c0cc');camera(960,540,lerp(1.05,1.22,smooth(q/3)));for(let i=0;i<30;i++){const x=rand(i)*2000,y=170+rand(i*3)*330;dot(x,y,2+2*sin(q*1.4+i)**2,'#ffffff')}box(-200,690,2400,600,'#c9d8e0');box(-200,690,2400,6,'#ffffff');suong({c:'#ffffff',a:.25,y:700});for(const[x,m]of[[420,'bac'],[1500,'lam']])dia(x,500,190,m,{rot:s.t*.2,a:.9,sy:.7});
    const nga=.10*sin(q*3.1),f=cos(q*5.2),X=960+40*sin(q*.9);at(X,690,nga);softShadow(0,6,130,16,.35);oval(9*(f>0?1:-1),-120,118*abs(f)+8,118,'#7f6a3a');oval(0,-120,118*abs(f)+5,118,'#e8d9a0');if(abs(f)>.25){at(0,-120,0,abs(f),1);ring(0,0,98,'#a89560',7);dia(0,0,76,f>0?'bac':'lam',{rot:1});done()}done();g.save();fade(.22);at(X,692,-nga,1,-.55);oval(0,-120,118*abs(f)+5,118,'#ffffff');done();g.restore();done()}
  vignette(.25,'#05070c');khungBa()},
'mat-troi-gia'(s){const w=s.on('the Sun swells',4.6,.2,inOut),b=s.at('Whoever lives'),u=smooth((s.t-b+.3)/3.6),y0=lerp(800,540,w),R=lerp(270,1050,w);bg('#0b1624',mix('#22384f','#5a2a26',w),mix('#54718a','#a8523c',w));stars({n:60,seed:6,a:1-w*.8});camera(960,540,lerp(1.14,1,smooth(s.t/5)));
  glow(820,y0+R*.6,R*1.5,'#c8674a',.7);dot(820,y0+R*.62,R,rgrad(820,y0+R*.62,R*.5,R,'#d9805a','#c05a42','#8a3a34'));clip(()=>g.arc(820,y0+R*.62,R,0,TAU),()=>{for(let i=0;i<46;i++){const a=-PI+rand(i)*PI+s.t*.01,q=R*(.35+.6*rand(i*3)),z=R*(.03+.06*rand(i*7))*(1+.12*sin(s.t*.9+i));oval(820+cos(a)*q,y0+R*.62+sin(a)*q,z*1.7,z*.5,i%2?'#e8a07a33':'#6a282a38',a+PI/2)}});for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.32,h=R*(.02+.012*sin(s.t*.8+i*2));curve(820+cos(a-.05)*R,y0+R*.62+sin(a-.05)*R,820+cos(a)*(R+h*3),y0+R*.62+sin(a)*(R+h*3),820+cos(a+.05)*R,y0+R*.62+sin(a+.05)*R,'#d9805a',10)}
  // chỏm đất cháy sém; nhà bật rễ bay lên
  const C=[];for(let x=-300;x<=2300;x+=60)C.push([x,900+90*pow((x-1240)/1000,2)+10*sin(x*.01)]);poly([[-300,1500],...C,[2300,1500]],'#16202c');g.beginPath();C.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));pen(mix('#54718a','#d9805a',w),6);for(let i=0;i<8;i++){const x=200+i*240;if(x>1050&&x<1450)continue;path(`M${x} 910q6-50-4-90l-24-26m24 26l28-34`,'#0b1118',9)}
  const X=1240+90*u*u,Y=905-430*u*u-30*u;if(u>0){for(let i=0;i<9;i++){const q=frac(s.t*.45+i/9);g.save();fade((1-q)*.5*min(1,u*3));dot(1240+(i-4)*50*(.4+q)+X*0,905+20*q,26+50*q,'#8fa0ac');g.restore()}for(const d of[-84,-30,30,84]){at(X+d*.95,Y+22,PI,1,1);flame(0,0,.62+.1*sin(s.t*9+d),{c:['#ff8a4a','#ffd9a0','#ffffff'],seed:d});done()}}
  at(X,Y,.04*sin(s.t*1.4)*u);if(u>0)for(const d of[-84,-30,30,84])box(d-10,0,20,18,'#54718a',4);nha(0,0,.95,{p:{tuong:'#a9bcc8',tuongT:'#7f96a4',mai:'#3a5268',maiT:'#263a4c',go:'#2c4054',cua:'#ffd65c'},re:u>0&&u<.5?1:0,khoi:u<=0?1:0});done();done();vignette(.35,'#05070c');khungBa()},
// bến sương: từng thiên hà xách đèn bước qua một vạch, đèn đỏ dần rồi khuất
'qua-vach'(s){const c=s.at('They cross a line');bg('#5d7a90','#a9bfca','#c9d8e0','#8fa6b4');suong({c:'#ffffff',a:.35,y:430,n:8});const hz=520;box(-300,hz,2600,900,vgrad(hz,1080,'#a3b9c6','#54718a'));for(let i=0;i<14;i++){const y=hz+8+i*i*3;box(frac(rand(i)+s.t*.006*(i+1))*2400-300,y,200+200*rand(i*3),2+i*.5,'#ffffff55',2)}camera(lerp(1000,930,s.p),lerp(560,530,s.p),lerp(1.02,1.2,smooth(s.p)));
  line(-300,hz+34,2300,hz+34,'#ffffff',7);glow(960,hz+30,700,'#ffffff',.3+.1*sin(s.t));// vạch
  const M=[['cam','chuong'],['tim','no'],['ngoc','len'],['hong','hoa'],['vang',''],['lam','kinhtron']];for(let i=0;i<6;i++){const q=(s.t+2.6-i*1.55)/7.4;if(q>1.25)continue;const qq=clamp(q,-.2,1.25),z=1/(1+qq*3.4),x=960+(i%2?1:-1)*(560-20*i)*z+(i%2?1:-1)*20,y=hz+430*z-30,R=190*z*1.25,qua=clamp((qq-.82)/.3);g.save();fade(1-qua);
      const lat=i===3&&s.t>5.2;at(x,y+5*sin(s.t*4+i)*z*1.6);softShadow(0,R*.8,R*.8,R*.12,.25);for(const d of[-1,1])limb(d*R*.22,R*.36,d*R*.22+R*.16*sin(s.t*4+i+(d>0?PI:0)),R*.8,R*.26,R*.26,.4,'#3a5268',R*.09);if(lat)thienHa(0,0,R,M[i][0],{mu:M[i][1]||undefined,smile:.3,look:[-.2,.2],quang:0,tay:[[-60,60],[80,-70-18*sin(s.t*5)]]});else{dia(0,0,R,M[i][0],{rot:s.t*.15+i,sy:.86});dot(0,0,R*.4,TH[M[i][0]][1]);dot(0,-2,R*.36,TH[M[i][0]][2]);if(M[i][1]&&!/kinh/.test(M[i][1]))muTH(M[i][1],R)}
      // va li và đèn lồng: xa dần thì đỏ dần
      box(-R*.95,R*.25,R*.5,R*.36,'#3a5268',R*.05);box(-R*.8,R*.16,R*.2,R*.1,'#22384f',R*.03);const red=mix('#ffe9a0','#c0392b',clamp(qq*1.25));line(R*.62,R*.1,R*.62,R*.34,'#22384f',R*.03);glow(R*.62,R*.46,R*(.75+.08*sin(s.t*3+i)),red,.8);box(R*.5,R*.33,R*.24,R*.28,red,R*.06);box(R*.46,R*.3,R*.32,R*.05,'#22384f',R*.02);done();g.restore()}
  suong({c:'#e9f1f4',a:.18+.1*clamp((s.t-c)/3),y:hz-30,n:6,r:300});done();vignette(.3,'#0b1624');khungBa()},
'mot-minh'(s){const a=s.at('An astronomer'),v=s.at('and around it'),q=s.t>v-.2?1:0;if(!q){bg('#05070c','#0a111c','#16222f');const k=smooth(s.t/6);camera(960,lerp(420,560,k),lerp(1,1.12,k));// một dải sao độc nhất
    g.save();g.translate(960,330);g.rotate(-.2);for(let i=0;i<5;i++)oval(0,0,1200-i*170,120-i*22,alpha('#8fa9b8',.07));for(let i=0;i<420;i++){const u=(rand(i)-.5)*2,x=u*1250,y=(rand(i*3)+rand(i*5)-1)*150*(1-u*u*.7);g.save();fade(.35+.65*sin(s.t*(.6+rand(i))+i)**2);dot(x,y,1.4+2.8*rand(i*7),i%9?'#dfe9ee':'#ffd9a0');g.restore()}g.restore();
    hills(880,'#0b1118',{amp:26,seed:3});daiThienVan(1340,900,1.0,{huong:.9*sin(s.t*.7),c:'#7f96a4'});const p=outCubic((s.t-a+.3)/1.2);g.save();fade(p);congNghe(1130,905,.62,{dir:-1,look:[.2,-.9],rh:[60,-60],lh:[-46,-20],hold(){glow(0,16,120+10*sin(s.t*5),'#ffd65c',.9);box(-9,2,18,26,'#ffe9a0',5)}});g.restore();
    done()}
  else{// nhìn qua ống kính: đen, đen, chỉ một con thiêu thân
    const u=s.t-v;bg('#05070c');const ox=960+150*sin(u*.8),oy=540+40*sin(u*1.1);dot(ox,oy,372,'#54718a');dot(ox,oy,356,'#070c14');clip(()=>g.arc(ox,oy,356,0,TAU),()=>{suong({c:'#3a5268',a:.28,y:540,r:260});line(ox-356,oy,ox+356,oy,'#54718a',2);line(ox,oy-356,ox,oy+356,'#54718a',2);for(let i=-6;i<7;i++)line(ox+i*50,oy-9,ox+i*50,oy+9,'#54718a',2);
      const x=960+190*sin(u*1.3+.5)+30*sin(u*6),y=560+120*sin(u*2.1),f=.35+.65*abs(sin(u*17));for(const d of[-1,1]){at(x,y,.3*sin(u*2),d*f,1);path('M0 0Q30-46 60-30Q56 4 6 10Q40 14 34 38Q14 40 0 12Z','#c9d8e0');dot(36,-14,7,'#7f96a4');done()}oval(x,y+4,7,20,'#7f96a4',.3*sin(u*2))});ring(ox,oy,364,'#a9bfca',12);oval(ox-190,oy-230,60,22,'#ffffff33',-.7)}
  vignette(.35,'#000000');khungBa()},
'mau-giay'(s){const b=s.at('Unless somebody'),m=smooth((s.t-b+.25)/1.1),k=smooth(s.t/s.d);if(s.t<b-.25){// kính thiên văn khổng lồ, cô bé tí trên giàn
    bg('#0a111c','#16222f','#2c3e4f');camera(lerp(900,1000,k),lerp(480,580,k),lerp(1,1.22,k));stars({n:26,seed:3,a:.35});suong({c:'#8fa9b8',a:.14,y:800});at(1000,700,lerp(-1.02,-.38,smooth(s.t/5.4)));box(-120,-620,240,820,'#54718a',18);box(-120,-620,80,820,'#7f96a4',18);for(let i=0;i<6;i++)box(-134,-560+i*140,268,18,'#3a5268',6);box(-160,-690,320,90,'#a9bfca',20);oval(0,-690,150,34,'#0a111c');oval(0,-690,120,24,'#3a5268');box(-60,190,120,130,'#3a5268',14);done();poly([[820,1100],[960,760],[1060,760],[1240,1100]],'#22323f');for(let i=0;i<7;i++)line(1180+i*0,820+i*40,1420,820+i*40,'#3a5268',7);line(1180,790,1180,1100,'#3a5268',10);line(1420,790,1420,1100,'#3a5268',10);box(1150,806,310,16,'#54718a');congNghe(1310,806,.72,{dir:-1,look:[.5,-.7],rh:[70,-90+8*sin(s.t*1.4)],lh:[-40,-20],smile:.1});glow(1390,770,130,'#ffd65c',.7);box(1380,748,20,30,'#ffe9a0',5);done()}
  else{// tay phủi bụi hộp bỏng cũ, trong đó là bức vẽ bầu trời đầy thiên hà
    const q=s.t-b+.25,o=smooth((q-1)/1.2);bg('#16222f','#22323f','#2c3e4f');camera(960,lerp(600,520,o),lerp(1.05,1.24,smooth(q/4)),-.03);for(let i=0;i<5;i++)line(-200,300+i*190,2200,260+i*200,'#0f1a25',10);softShadow(960,860,420,70,.5);
    at(700,640,-.1);g.save();g.filter='none';hopBong(0,0,1.7,{day:0});poly([[-190,-190],[190,-190],[140,240],[-140,240]],alpha('#5d7a90',.5*(1-.5*clamp(q)))),g.restore();done();
    const X=lerp(760,1130,o),Y=lerp(560,540,o),S=lerp(.35,1,o);at(X,Y,lerp(-.5,.05,o),S);glow(0,0,520,'#ffd9a0',.5*o);box(-290,-220,590,450,'#00000055',8);box(-300,-230,600,460,'#f3e6cc',8);clip(()=>g.rect(-276,-206,552,412),()=>{box(-276,-206,552,412,'#141d4a');[[-180,-110,80,'cam'],[-20,-140,58,'lam'],[150,-90,92,'hong'],[-110,40,100,'ngoc'],[80,60,78,'vang'],[210,110,60,'tim'],[-220,140,56,'bac'],[0,150,50,'cam']].forEach(([x,y,r,mm],i)=>dia(x,y,r*(1+.04*sin(s.t*2+i)),mm,{rot:s.t*.35+i,ng:i}));for(let i=0;i<40;i++)dot(-270+rand(i)*540,-200+rand(i*3)*400,2.4,'#ffffff')});for(let i=0;i<2;i++)line(-300,-76+i*152,300,-76+i*152,'#00000022',4);done();
    for(let i=0;i<18;i++){const u=frac(rand(i)+s.t*.2);g.save();fade(.6*sin(u*PI));dot(560+rand(i*3)*700+80*u,620-300*u+60*rand(i),5,'#c9d8e0');g.restore()}
    const hx=lerp(620,1420,o)+(o<.1?90*sin(q*6):0),hy=lerp(560,830,o);tayBan(hx,hy+150,1.6,-.3,{dir:1,S:'#9fb4c4',D:'#7f96a4',L:'#c4d4de',ao:'#4a657c',aoT:'#3a5268'});tayBan(hx,hy+150,1.6,-.3,{dir:1,truoc:1,S:'#9fb4c4',L:'#c4d4de'});done()}
  vignette(.35,'#05070c');khungBa()},
// bay sát một ngôi sao nguội: mây băng, bụi tuyết đậu lên đầu ngón tay
'sao-bang'(s){const a=s.at('clouds of ice'),t=s.on('You could almost',1.6,.3,inOut),k=s.t*46;bg('#0a0408','#1c090c','#3a1210');camera(960,lerp(500,560,s.p),lerp(1,1.16,s.p),.03);stars({n:24,seed:9,a:.4});
  glow(960,1500,1300,'#8a2a20',.8);dot(960,2300,1560,vgrad(740,1100,'#7a261f','#4a1614'));clip(()=>g.arc(960,2300,1560,0,TAU),()=>{for(let i=0;i<12;i++){const y=770+i*36,x=((i*330-k*(1+i*.12))%2800+2800)%2800-450;oval(x,y,330+120*rand(i),12+i*2,i%2?'#a03a2a66':'#2c0c0e88')}});
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){const z=[.6,.95,1.5][j],x=((i*640+j*270-k*z*1.6)%3300+3300)%3300-600,y=[640,770,960][j]+36*sin(i*2);g.save();fade([.35,.5,.62][j]);for(let m=0;m<6;m++)oval(x+(m-2.5)*92*z,y+18*sin(m*2+i),100*z,34*z*(1-.12*abs(m-2.5)),['#a9bfca','#c9d8e0','#eef4f7'][j]);g.restore()}
  // tinh thể băng to, xoay chậm
  for(let i=0;i<15;i++){const z=.5+rand(i*3),x=((rand(i)*2400-k*z*1.9)%2400+2400)%2400-240,y=230+rand(i*7)*620+16*sin(s.t+i);g.save();fade(.85*clamp((s.t-a+2.4)/1.2));at(x,y,s.t*.5*(i%2?1:-1)+i,z);for(let m=0;m<6;m++){at(0,0,m*PI/3);line(0,0,0,-34,'#eef4f7',4);line(0,-20,-9,-30,'#eef4f7',3);line(0,-20,9,-30,'#eef4f7',3);done()}done();g.restore()}
  // hạt bắp đi khinh khí cầu bằng hộp bỏng
  {const x=lerp(560,840,smooth(s.p)),y=560+22*sin(s.t*.8),r=.05*sin(s.t*.7);at(x,y,r,1.02);for(const d of[-1,1])line(d*62,86,d*104,-96,'#a9bfca',5);path('M0-330C130-330 176-230 150-150C130-100 70-80 0-78C-70-80-130-100-150-150C-176-230-130-330 0-330Z','#c9d8e0');path('M0-330C60-330 84-230 70-150C60-100 30-80 0-78C-30-80-60-100-70-150C-84-230-60-330 0-330Z','#eef4f7');path('M96-302C176-256 170-170 150-150C130-100 70-80 30-79C90-110 130-200 96-302Z','#8fa9b8');hatBap(0,22,.66,{khan:'#c8674a',look:[.7,.7],smile:.5,lh:[-96,-10],rh:[lerp(96,128,t),lerp(0,20,t)],chan:0});hopBong(0,170,.62,{day:0});for(let i=0;i<4;i++)dot(-24+i*16,-46-4*abs(i-1.5)+6*abs(i-1.5),7,'#ffffff');done()}
  if(t>0){const x=1330,y=lerp(1500,850,t);tayBan(x,y,1.5,-.2,{dir:1,tro:1,S:'#e4edf2',D:'#a9bfca',L:'#ffffff',ao:'#54718a',aoT:'#3a5268'});tayBan(x,y,1.5,-.2,{truoc:1,S:'#e4edf2',L:'#ffffff'});const q=smooth((s.t-s.at('You could')-1)/1.2);at(lerp(1150,1258,q),lerp(230,500,q)+y-850,s.t*.6,1.35);for(let m=0;m<6;m++){at(0,0,m*PI/3);line(0,0,0,-34,'#ffffff',5);line(0,-20,-10,-31,'#ffffff',4);line(0,-20,10,-31,'#ffffff',4);done()}done()}
  done();vignette(.4,'#050203');khungBa()},
});

// ==== src/44-tan.js
// ===== PHIM BA, NỬA SAU: tắt dần, rồi đêm dài =====
KZ.enter({'ngu-gat':{type:'cut'},'sao-cuoi':{type:'fade',len:.4,c:'#05070c'},'va-nhau':{type:'fade',len:.4,c:'#05070c'},'cho-proton':{type:'fade',len:.4,c:'#1a1408'},'mot-tram-so':{type:'fade',len:.4,c:'#05070c'},'khong-het':{type:'fade',len:.4,c:'#05070c'}});
KZ.film({
// từ trần rạp chéo xuống: ba khán giả ngủ, người soát vé phủ chăn
'ngu-gat'(s){const b=s.at('The usher'),k=smooth(s.t/s.d);bg('#0a0a1c','#1a1430','#2c1a3c');camera(lerp(1040,900,k),lerp(500,560,k),lerp(1.05,1.22,k),lerp(-.2,-.13,k));poly([[-500,-500],[2500,-900],[2500,60],[-500,260]],'#54718a33');
  const M=['cam','lam','ngoc','tim','vang','hong','bac'],U=['','chop','no','kinhtron','hoa','len',''];for(let r=0;r<5;r++){const y=70+r*240;box(-500,y+66,3200,170,r%2?'#4a1636':'#561a3c',40);box(-500,y+66,3200,18,'#8a3a5a');for(let i=0;i<10;i++){const x=-120+i*250+(r%2)*125,id=r*3+i,ngu=r===2&&i>=3&&i<=5;box(x-92,y-34,184,150,r%2?'#6a2048':'#74244e',40);if(ngu){const j=i-3,q=clamp((s.t-b-.1-j*.62)/.5),ho=sin(s.t*1.5+j);thienHa(x+[8,0,-12][j],y+8*ho,112,['cam','ngoc','tim'][j],{mu:['chuong','len','no'][j],ngu:1,smile:.2,open:.1+.12*ho,tilt:[.3,-.12,-.34][j],rot:s.t*.08,quang:.12});
        if(q>0){const w=outBack(q),yy=y+44-180*(1-w)+5*ho;path(`M${x-100} ${yy}Q${x-50} ${yy-16} ${x} ${yy+2}Q${x+50} ${yy+16} ${x+100} ${yy-4}L${x+112} ${yy+110}Q${x} ${yy+136} ${x-112} ${yy+110}Z`,['#4fae9a','#e0a84a','#c8506a'][j]);for(let m=0;m<3;m++)curve(x-104,yy+26+m*30,x,yy+42+m*30,x+104,yy+22+m*30,'#ffffff55',8)}}
      else thienHa(x,y,104,M[id%7],{mu:U[(id*2)%7]||undefined,look:[.5,-.8],shut:id%4===0?.55:undefined,smile:.05,quang:.08,rot:s.t*.08+id,mieng:1})}}
  const f=clamp((s.t-b+.7)/2.6),x=lerp(260,1290,smooth(f)),y=300+20*sin(s.t*3);dom(x,y,1.05,{hat:muVe,look:[.3,.9],smile:.6,glow:.8,lh:[-70,70],rh:[84,64]});if(s.t<b+1.5)for(let i=0;i<max(1,3-floor(clamp((s.t-b)/.62,0,2)));i++)box(x-60,y+66-i*20,150,18,['#c8506a','#e0a84a','#4fae9a'][i],8);
  done();dim(.12,'#0a1430');vignette(.5,'#04050f')},
// chấm đỏ cuối cùng ở góc thấp; hạt bắp quàng khăn đứng nhìn
'sao-cuoi'(s){const o=s.at('goes out'),q=s.t-o,ch=q<-.9?1:q<0?.45+.55*pow(abs(cos((q+.9)*3.5)),1.5):exp(-q*2.6),k=smooth(s.t/s.d);bg('#05070c','#090d16','#0e1520');camera(960,540,lerp(1,1.1,k));suong({c:'#54718a',a:.11,y:420,sp:34});for(let i=0;i<9;i++)dot(200+rand(i)*1600,180+rand(i*3)*420,2,alpha('#7f96a4',.5*(.5+.5*sin(s.t+i))));
  const X=520,Y=700;glow(X,Y,460*ch+30,'#c0392b',.55*ch);glow(X,Y,120*ch+14,'#ff6a4a',.9*ch);dot(X,Y,20,mix('#1c1a22','#ff8a6a',ch));dot(X-4,Y-4,9*ch,'#ffe0cc');if(q>0)for(let i=0;i<4;i++){const u=clamp(q/3.5-i*.12);g.save();fade(.5*sin(u*PI));dot(X+18*sin(q*1.3+i)+i*3,Y-24-u*150,8+20*u,'#54718a');g.restore()}
  // hòn đá nhỏ, hạt bắp nhìn sao: viền đỏ nhạt dần thành viền lam
  const rx=1330,ry=850;smoothPts(blobPts(rx,ry+130,330,{n:14,amp:.05,seed:4,t:0,sy:.42}));fill('#16202c');curve(rx-300,ry+70,rx-150,ry-16,rx+40,ry-10,mix('#3a5268','#c0392b',ch*.8),7);
  at(rx,ry-128,.02*sin(s.t*.9));glow(0,0,170,mix('#54718a','#c8674a',ch),.35);hatBap(0,0,1.0,{khan:'#c8674a',look:[-.9,q>0&&q<2.2?.25:.05],smile:q>1?-.15:.05,rot:0,lh:[-98,q>1.6?-26:58],rh:[94,60],shut:q>.7&&q<.95?1:undefined});dim(0);done();
  {const u=frac(s.t*.42);g.save();fade(.5*sin(u*PI));dot(rx-70-70*u,ry-104-30*u,9+20*u,'#c9d8e0');dot(rx-92-84*u,ry-112-34*u,6+14*u,'#c9d8e0');g.restore()}
  g.save();fade(.6*(1-ch));dot(rx,ry-60,460,rgrad(rx,ry-60,0,460,'#05070caa','#05070c66','#05070c00'));g.restore();done();vignette(.45,'#000000');khungBa()},
'va-nhau'(s){const h=s.at('bump into'),l=s.at('A new light'),q=s.t-h,m=smooth((q-.1)/2.2),li=smooth((s.t-l+.25)/1.6),k=smooth(s.t/h);bg(mix('#05070c','#2a0f0e',li),mix('#0a111c','#5a1c16',li),mix('#0e1520','#8a3222',li));const [qx,qy]=q>0&&q<.5?shake(18*(1-q*2)):[0,0];camera(960+qx,540+qy,lerp(lerp(.95,1.25,k),1.02,smooth((q-.6)/3)),.04*sin(s.t*.3));
  // đám bụi chỉ hiện ra khi có đèn
  for(let i=0;i<22;i++){const a=rand(i)*TAU,r=430+520*rand(i*3);g.save();fade(.1+.62*li);oval(960+cos(a+s.t*.03)*r*1.25,540+sin(a+s.t*.03)*r*.62,130+90*rand(i*5),40+30*rand(i*7),li>0?mix('#16202c',['#c8674a','#8a3a34','#e8a07a'][i%3],li):'#16202c',a+PI/2);g.restore()}suong({c:'#8fa9b8',a:.1,y:540});tuyet(26,{c:mix('#7f96a4','#ffd9a0',li),a:.6,v:14});
  const D=q<0?lerp(560,176,pow(k,1.6)):lerp(176,0,m),R=190,C=mix('#4a3a3a','#e0482e',li),C2=mix('#5a4a44','#f0643a',li);glow(960,540,1100*li,'#ff8a5a',.75*li);
  if(m<1){if(q>0){g.save();fade(min(1,q*3));smoothPts([[960-D,540-R*.8],[960,540-R*lerp(.5,.98,m)],[960+D,540-R*.8],[960+D,540+R*.8],[960,540+R*lerp(.5,.98,m)],[960-D,540+R*.8]]);fill(mix(C,C2,.4));g.restore()}
    for(const d of[-1,1]){const sq=q>0?1-.2*bump(q,0,.18,.3,.9):1;at(960+d*D,540+d*20*(1-m),d*.1*sin(s.t*.8),sq,2-sq);sphere(0,0,R,d<0?C:C2,{draw(r){for(let i=0;i<6;i++){const y=(i-2.5)*r*.34;box(-r,y+6*sin(s.t+i),2*r,r*.13,i%2?'#00000026':'#ffffff18')}}});done()}
    for(const d of[-1,1]){eyes(960+d*(D+12*(1-m)),500,20,{gap:2.6,look:[-d*.9,.1],shut:q>0&&q<.35?1:undefined,mood:q>0?.7:0,iris:'#1c1a22'});if(m<.6)mouth(960+d*(D+12),556,30,{smile:q>0?-.2:.05,open:q>0&&q<.8?.5:0,c:'#1c1a22'})}}
  if(m>.55||li>0){const z=1+.05*sin(s.t*2.4);g.save();fade(max(li,smooth((m-.55)/.35)));saoMat(960,540,R*1.16*z,mix('#5a3a34','#f0502e',li),{look:[.7*sin(s.t*1.2),-.1],smile:lerp(-.1,.9,li),open:.25*li,soi:.2*li});g.restore()}
  if(q>0&&q<1)for(let i=0;i<12;i++){const a=(i%2?PI/2:-PI/2)+(rand(i)-.5)*1.1;rock(960+cos(a)*(60+420*q),540+sin(a)*(150+420*q),(10+10*rand(i*3))*(1-q),{c:'#7a6a60',seed:i,rot:q*4})}
  done();vignette(.45,'#05070c');khungBa()},
// bể nước trong lòng núi: vách đầy mắt đèn, xuồng nhỏ, một proton đang ngáp
'cho-proton'(s){const j=s.at('In Japan'),w=s.at('waits for one'),n=s.at('So far');const den=(cx,cy,R0,z0,k)=>{for(let r=0;r<9;r++){const y=cy-430+r*108;for(let i=0;i<=22;i++){const a=PI+i/22*PI,x=cx+cos(a)*R0,yy=y+sin(a)*-70*(1-(y-300)/900)*-1,sq=max(.25,abs(sin(a)));at(x,yy,0,sq,1);dot(0,0,40,'#6b5a34');dot(0,0,34,'#c9ac6a');dot(-8,-10,14,'#fff0c4');done()}}};
  if(s.t<j-.2){// vật chất cũng mòn: chiếc cốc bể thành cát thành hạt
    const q=s.t,k=smooth((q-.4)/3);bg('#0a111c','#16222f','#3a5268');camera(960,560,lerp(1,1.12,k));suong({c:'#8fa9b8',a:.13,y:500});box(-300,770,2600,600,'#1d2b39');box(-300,770,2600,6,'#54718a');at(960,770);softShadow(0,8,220,24,.5);path('M-130-250H130L112 0H-112Z','#a9bfca');path('M40-250H130L112 0H36Z','#7f96a4');ring(150,-140,62,'#a9bfca',24,-1.5,1.5);oval(0,-250,130,26,'#dfe9ee');oval(0,-248,112,19,'#2c3e4f');done();
    for(let i=0;i<150;i++){const t0=.5+rand(i)*2.6,u=q-t0;if(u<=0)continue;const x0=960+(rand(i*3)-.5)*250,y0=530+rand(i*5)*230,x=x0+u*(60+90*rand(i*7)),y=y0-u*(20+50*rand(i*9))+10*sin(u*3+i);box(x0-13,y0-13,26,26,'#22323f');g.save();fade(clamp(2.4-u));box(x-7,y-7,14,14,i%4?'#a9bfca':'#ffd65c');g.restore()}done()}
  else if(s.t<w-.1){// toàn cảnh bể, nước trong, xuồng
    const q=s.t-j+.2;bg('#1a1408','#5a4826','#2c2412');camera(960+20*q,lerp(470,540,smooth(q/3)),lerp(1.24,1.02,smooth(q/3.2)));for(let r=0;r<8;r++)for(let i=0;i<26;i++){const u=(i-12.5)/12.5,x=960+u*1050,dy=-u*u*150,y=70+r*96-dy*(r<5?.6:.3),z=.62+.5*u*u;at(x,y,u*.12,z*(1-.0*abs(u)),z);dot(0,0,46,'#4a3a1c');dot(0,0,39,'#c9ac6a');dot(-10,-12,15,mix('#fff0c4','#ffffff',.5+.5*sin(s.t*.8+i+r)));done()}
    glow(960,200,900,'#fff0c4',.25);water(690,'#2f5560',{a:.92,amp:5,line:'#fff0c4'});for(let i=0;i<13;i++){g.save();fade(.22);oval(300+i*110,780+30*(i%3),34,12,'#ffe9a0');g.restore()}
    const x=lerp(620,860,smooth(q/5)),y=716+7*sin(s.t*1.4);at(x,y,.02*sin(s.t*1.1));folk(0,-80,-20,.92,{pose:'sit',look:[.8,.5],lh:[-30,-20],rh:[70,-30],c:{top:'#e9f1f4',leg:'#54718a'},hat(){path('M-60-196C-58-250 62-250 64-196Z','#dfe9ee');box(-72,-200,146,13,'#a9bfca',6)}});folk(3,110,-20,.92,{pose:'sit',dir:-1,look:[.3,.8],c:{top:'#e9f1f4',leg:'#54718a'},rh:[50,-60],lh:[-40,-20],hat(){path('M-60-196C-58-250 62-250 64-196Z','#dfe9ee');box(-72,-200,146,13,'#a9bfca',6)},hold(){box(-6,-14,12,40,'#22384f',4);glow(0,-16,70,'#fff0c4',.8)}});path('M-260-40Q0 10 260-40Q300-40 288 0Q240 60 0 60T-288 0Q-300-40-260-40Z','#d9a441');path('M-262-40Q0 10 262-40L258-20Q0 32-258-20Z','#f0c870');done();line(x-150,y+10,x-260,y+110,'#c9ac6a',9);done()}
  else{// sát một proton: ai cũng nhìn, nó ngáp
    const q=s.t-w+.1,ng=bump(q,1.5,2,2.7,3.3),z=smooth(q/3);bg('#22444e','#2f5560','#1a3038');camera(960,540,lerp(1.02,1.18,z));for(let i=0;i<40;i++){const a=i/40*TAU,r=690+60*(i%2);at(960+cos(a)*r*1.35,540+sin(a)*r*.72,a);dot(0,0,72,'#4a3a1c');dot(0,0,62,'#c9ac6a');dot(-14-10*cos(a),0,24,'#fff0c4');done()}for(let i=0;i<5;i++){const u=frac(s.t*.16+i/5);g.save();fade(.28*(1-u));ring(960,540,160+u*620,'#c9e4ea',5);g.restore()}bubbles(14,{c:'#c9e4ea',a:.4,r:12});
    const y=540+18*sin(s.t*.9);glow(960,y,340,'#ffb09a',.5);at(960,y,.06*sin(s.t*.7),1+.05*ng,1+.08*ng);dot(6,10,150,'#7a2a24');dot(0,0,148,'#e05a4a');dot(-22,-28,104,'#f07a66');shine(0,0,148,.5);eyes(0,-26,25,{gap:2.9,look:[.5*sin(s.t*.8),.1],shut:ng>.3?1:clamp(.42+blink(s.t)),iris:'#2c1412',bc:'#7a2a24'});mouth(0,46,54,{smile:.2,open:.95*ng+.02,c:'#2c1412'});line(-20,92,20,92,'#ffffff00',1);done();
    for(const d of[-1,1])folk(d<0?0:3,960+d*560,1080+30*(1-z),1.25,{dir:-d,look:[.8,-.5+.2*ng],c:{top:'#e9f1f4',leg:'#54718a'},open:.15,brow:.6,lh:[-46,-30],rh:[62,-70],hat(){path('M-60-196C-58-250 62-250 64-196Z','#dfe9ee');box(-72,-200,146,13,'#a9bfca',6)}});if(s.t>n)for(let i=0;i<3;i++){const u=frac((s.t-n)*.35+i/3);g.save();fade(sin(u*PI)*.8);ring(1130+u*90,y-120-u*150,12+10*i*u,'#e9f1f4',5);g.restore()}done()}
  vignette(.4,'#05070c');khungBa()},
// các số không nối nhau thành đường ray, chạy qua hố đen đang rỉ dần
'mot-tram-so'(s){const c=s.at('Count those'),k=s.t<c?smooth(s.t/c):1,z=clamp((s.t-c+.2)/4.2),e=inOut(z);bg('#05070c','#0a111c','#131d29');stars({n:36,seed:4,a:.35});suong({c:'#54718a',a:.12,y:560});
  if(s.t<c-.2){const R=lerp(250,205,k);const ri=s.on('slowly leak away',2,.5,inOut);camera(lerp(lerp(900,1010,k),1235,ri),lerp(540,430,ri),lerp(lerp(1.25,1.05,k),2.7,ri),.03+.12*ri);const X=1080,Y=540;glow(X,Y,R*2.6,'#cfe2ea',.25);for(let i=0;i<5;i++){g.beginPath();g.ellipse(X,Y,R*(1.35+i*.17),R*(.34+i*.045),-.16,0,TAU);pen(alpha(['#ffe9c4','#dfe9ee','#a9bfca','#7f96a4','#54718a'][i],.75-.12*i),13-i*2)}dot(X,Y,R*1.06,'#e9f1f4');dot(X,Y,R,'#020308');g.beginPath();g.ellipse(X,Y,R*1.35,R*.34,-.16,.1,PI-.1);pen('#ffe9c4',15);
    // từng hạt sáng rỉ ra, rất chậm
    for(let i=0;i<34;i++){const u=frac(rand(i)+s.t*.11),a=rand(i*3)*TAU+u*.5,r=R*(1.04+u*2.6);g.save();fade(sin(u*PI)*.9);dot(X+cos(a)*r,Y+sin(a)*r*.8,3+5*(1-u),'#ffe9c4');g.restore()}eyes(X,Y-24,17,{gap:3,look:[-.5,.2],shut:.45,c:'#dfe9ee',iris:'#0a111c'});
    done()}
  else{// 1 rồi một trăm số 0 lùi về chân trời
    const N=100,u0=lerp(0,1,e);camera(960,540,1,.02*sin(s.t*.5));const P=i=>{const f=i/N,cam=lerp(1.5,16,e),zz=.55+i*.42/ (1+0*f)*lerp(1,.62,e),p=1/zz;return[lerp(250,1560,1-1/(1+i*.07*lerp(.6,1.6,e)))+70*sin(i*.28)*(1-min(1,i/70)),300+470/(1+i*.085*lerp(.5,1.35,e)),clamp(1/(1+i*.075*lerp(.5,1.4,e)),.035,1)]};
    const A=[],B=[];for(let i=0;i<=N;i++){const[x,y,q]=P(i);A.push([x-20*q,y+92*q]);B.push([x-20*q,y+116*q])}poly([...A,...B.reverse()],'#54718a');const hien=clamp((s.t-c+.2)/2.6)*N;const hb=P(N);glow(hb[0],hb[1]-24,130+20*sin(s.t*1.4),'#ffe9c4',.8);dot(hb[0],hb[1]-24,26,'#020308');ring(hb[0],hb[1]-24,28,'#ffe9c4',5);
    for(let i=N;i>=0;i--){const[x,y,q]=P(i);if(i>hien)continue;const w=q*76,h=q*98,nh=1+.06*sin(s.t*2.4-i*.35);const cc=i===0?'#ffd65c':mix('#e9f1f4','#54718a',min(1,i/N*1.1));if(i===0){poly([[x-14*q,y-h*.9],[x+16*q,y-h],[x+16*q,y+h*.9],[x-14*q,y+h*.9],[x-14*q,y-h*.55],[x-44*q,y-h*.4],[x-44*q,y-h*.62]],cc);continue}g.beginPath();g.ellipse(x,y,w*.62*nh,h*nh*.92,0,0,TAU);pen(cc,max(1.6,26*q))}
    // hạt bắp nhỏ đi dọc đường ray mà đếm
    const j=2.4+z*9,[x,y,q]=P(j),b=P(ceil2(j));hatBap(x,y-190*q,lerp(.95,.6,z)*max(.5,q*1.25),{khan:'#c8674a',look:[.8,-.1],smile:.2,lf:[-34+26*sin(s.t*5),130-10*max(0,cos(s.t*5))],rf:[34-26*sin(s.t*5),130-10*max(0,-cos(s.t*5))],rh:[112,-26]});done()}
  vignette(.4,'#000000');khungBa()},
// ba đốm sáng rời nhau; dải đen mở thành rạp; một thiên hà già vỗ tay
'khong-het'(s){const m=s.on('Someone claps',1.3,.35,inOut),k=s.t/s.d,phim=()=>{bg('#05070c','#080c14','#0b111b');suong({c:'#3a5268',a:.14,y:540,sp:34});for(const[i,a]of[[0,-2.5],[1,-.35],[2,1.5]]){const d=60+430*smooth(s.t/8),x=960+cos(a)*d*1.45,y=540+sin(a)*d*.62;for(let j=1;j<9;j++)dot(960+cos(a)*(d-j*24)*1.45,540+sin(a)*(d-j*24)*.62,3,alpha('#ffe9c4',max(0,.4-j*.05)*(d-j*24>0?1:0)));glow(x,y,90+14*sin(s.t*1.7+i*2),'#ffe9c4',.65);dot(x,y,9+2*sin(s.t*1.7+i*2),'#fff6dc')}khungBa()};
  if(m<=0){phim();return}camera(lerp(960,1010,m),lerp(451,600,m),lerp(1.524,1.12,m));khanPhong(phim,{sang:'#7f96a4',tat:1,hang:2});
  // khán giả già hàng đầu vỗ tay chậm
  const t=s.t-s.at('Someone claps'),v=abs(sin(t*4.4)),X=1180,Y=900;thienHa(X,Y,215,'bac',{mu:'chop',look:[-.4,-.8],smile:.8,shut:.35,nuoc:.8,rot:s.t*.1,quang:.3,tay:[[-34-30*v,30-6*v],[34+30*v,30-6*v]]});for(const d of[-1,1])curve(X+d*20,Y+44,X+d*56,Y+62,X+d*84,Y+38,'#ffffff',15);if(v<.3)for(let i=0;i<3;i++)line(X-20+i*20,Y+20,X-34+i*34,Y-22,'#ffe9c4',6);
  done();vignette(.45,'#05030c')},
});

// ==== src/50-phieu.js
// ===== PHÒNG PHIẾU: các thiên hà bầu bằng ánh sáng. Chàm sẫm và vàng ấm =====
// lá phiếu sáng: giấy phát sáng, trên giấy là một nét sóng. gian 0..1 = đã giãn tới đâu
const MAUGIAN=k=>k<.5?mix('#3f8cff','#ffd65c',k*2):mix('#ffd65c','#ff4a3a',k*2-1);
function phieuSang(x,y,s,rot,o={}){const {gian=.7,a=1,ph=0,sang=.7,ve=1}=o;at(x,y,rot,s);fade(a);if(sang)glow(0,0,150,'#ffe9a0',sang);box(-62,-42,124,84,'#fff6d5',9);box(-62,-42,124,15,'#ffc857',8);if(ve){const c=MAUGIAN(gian),L=lerp(16,58,gian);g.beginPath();for(let i=0;i<=40;i++){const X=-50+i*2.5;g[i?'lineTo':'moveTo'](X,10+15*sin(X/L*TAU+ph))}pen(c,7)}done()}
const phieuNho=(x,y,s,rot,c='#fff6d5')=>{at(x,y,rot,s);glow(0,0,70,'#ffe9a0',.45);box(-26,-18,52,36,c,5);box(-26,-18,52,8,'#ffc857',4);done()};
// bóng đèn đếm độ chắc chắn: sang 0..1
function bongDen(x,y,s,sang,o={}){const {day=400,vo=0,rot=0}=o;at(x,y,rot,s);line(0,-day,0,-96,'#120a2e',9);if(sang>0)glow(0,0,330*(.6+.4*sang),'#ffd65c',.85*sang);box(-30,-100,60,46,'#8a6a3a',8);for(let i=0;i<3;i++)box(-34,-94+i*14,68,6,'#c9a45a',3);path('M-28-56C-40-24-78-8-78 34C-78 78-42 106 0 106C42 106 78 78 78 34C78-8 40-24 28-56Z',mix('#3a3560','#ffe9a0',sang));path('M-16-52C-22-14-56 6-56 38',alpha('#ffffff',.25+.5*sang),9);path('M-20-50L-14 30L0 8L14 30L20-50',mix('#6a6490','#ff8a2a',sang),6);if(vo)path('M20-40L4-8L30 14L2 44L22 78','#0d0726',6);done()}
function hangDen(y,mucs,o={}){const {x0=300,dx=330,s=1,lac=.03}=o;line(-300,y-300*s,2300,y-300*s,'#120a2e',16);mucs.forEach((m,i)=>bongDen(x0+i*dx,y,s,m,{day:300,rot:lac*sin(T*1.1+i)}))}
// xúc xắc: "may rủi", kẻ giỏi lừa
function xucXac(x,y,s,o={}){const {rot=0,look=[0,-.4],smile=.7,open=0,mood=0,lh=[-96,20],rh=[96,20],lf=[-34,120],rf=[34,120],mat=5}=o;at(x,y,rot,s);limb(-30,60,lf[0],lf[1],34,34,.5,'#2a1a5e',12);limb(30,60,rf[0],rf[1],34,34,-.5,'#2a1a5e',12);for(const q of[lf,rf])oval(q[0]+5,q[1]+2,18,9,'#120a2e');limb(-62,4,lh[0],lh[1],40,40,.8,'#b83a52',13);limb(62,4,rh[0],rh[1],40,40,-.8,'#b83a52',13);poly([[-70,-60],[-40,-88],[92,-88],[62,-60]],'#ff8a98');poly([[62,-60],[92,-88],[92,36],[62,64]],'#a82a44');box(-70,-60,134,126,'#e8425a',18);for(const[a,b]of[[-46,-36],[40,-36],[-46,46],[40,46]])dot(a,b,10,'#fff4e2');for(const[a,b]of[[10,-76],[40,-72]])oval(a,b,9,4,'#fff4e2');eyes(-3,-6,17,{gap:2.5,look,mood,bc:'#5a0f2a'});mouth(-3,24,34,{smile,open,c:'#5a0f2a'});dot(lh[0],lh[1],12,'#ff8a98');dot(rh[0],rh[1],12,'#ff8a98');done()}
// kỹ thuật viên phòng phiếu, đèn trên trán
const demPhieu=(i,x,y,s,o={})=>folk(i,x,y,s,{hat(){path('M-60-196C-58-248 62-248 64-196Z','#f0c040');box(-64,-204,132,12,'#c9902a',5);dot(44,-212,13,'#ffffff');glow(44,-212,60,'#fff6d5',.8)},...o});
const PHO=['#140b36','#2a1a5e','#4a2f86'];
KZ.enter({'bo-phieu':{type:'cut'},'phieu-anh-sang':{type:'zoom',x:960,y:430,len:.55},'nui-arizona':{type:'fade',len:.4,c:'#1a1040'},'dem-lan-mot':{type:'wipe',dir:'down',len:.5},'can-lai':{type:'cut'},'thang-bay':{type:'push',dir:'left',len:.45},'hom-con-mo':{type:'fade',len:.4,c:'#120a2e'}});
KZ.film({
'bo-phieu'(s){const h=s.at('and the usher'),n=s.at('Not you'),c=s.at('Them')-.12;if(s.t<c){const k=smooth(s.t/h),ch=outBack((s.t-h)/.4),qx=s.t>n?14*sin((s.t-n)*16)*exp(-(s.t-n)*3):0;bg('#5a0f2a','#8c1b3a','#3b0a22');for(let i=0;i<8;i++)box(i*260-60,-60,130,1300,'#7a1533');glow(900,520,900,'#ffd98a',.4);camera(lerp(lerp(1010,930,k),960,ch)+qx,lerp(500,540,k),lerp(1.25,1.02,ch)*(1+.04*k),-.04);
    laPhieu(800,560,2.05,-.05,{o:1});const px=lerp(1240,960,k),py=lerp(60,150,k)+6*sin(s.t*9)*(1-ch);const lx=ch*200,ly=ch*470+10*sin(s.t*2.2);tayBan(px+190+lx,py+330+ly,1.55,-.5,{dir:1});butChi(px+30+lx,py+40+ly,1.9,.42);tayBan(px+190+lx,py+330+ly,1.55,-.5,{dir:1,truoc:1});
    if(s.t>h-.1){const X=lerp(2300,1500,ch);dom(X,700,2.3,{hat:muVe,look:[-.7,s.t>n?-.6:-.1],smile:s.t>n?.7:.1,mood:.6,open:s.t>s.at('Sorry')?.3*abs(sin(s.t*9)):0,lh:[-70,60],rh:[90,60+16*sin(s.t*4)]});const hx=lerp(1500,940,ch),hy=404+8*sin(s.t*5)*ch;limb(X-105,760,hx+20,hy+96,330,330,.35,'#1c4e80',36);at(hx,hy,-.12+.05*sin(s.t*5));for(const[a,l,r]of[[-54,104,-.12],[-18,124,-.03],[18,122,.05],[54,98,.14]]){at(a,-20,r);box(-19,-l,38,l+30,'#8c1230',19);box(-19,-l,30,l+26,'#e23a4e',16);done()}at(-66,34,-.95);box(-18,-74,36,96,'#c93048',18);done();box(-76,-34,152,126,'#e23a4e',48);path('M-40 34Q0 62 44 30','#8c1230',7);box(-60,78,130,34,'#ffc857',14);done()}
    done();vignette(.35);return}
  // quay ngoắt ra: cả khán phòng giơ phiếu bằng ánh sáng
  const q=s.t-c,v=outCubic(q/.45),up=i=>outBack(clamp((q-.25-i*.04)/.4));bg('#120726','#3a1240','#7a1f4a');camera(960+1500*(1-v),lerp(560,520,smooth(q/2)),lerp(1.1,1,v),.1*(1-v));const M=['cam','lam','ngoc','tim','vang','hong','bac'],U=['','chop','','kinhtron','hoa','len','','no','chuong'];
  for(let r=0;r<4;r++){const y=[330,500,710,960][r],R=[62,86,122,170][r],st=[180,250,350,480][r],N=ceil2(W/st)+2;for(let i=0;i<N;i++){const id=r*5+i,x=(i-.5+(r%2)*.5)*st-40,p=up(r*3+(i*7)%9);box(x-R*1.1,y-R*.3,R*2.2,R*2.4,['#5a1236','#701840','#8a1e4a','#a82754'][r],R*.4);const hx=.72,hy=-1.32*p-.1;thienHa(x,y,R,M[(id*3)%7],{mu:U[(id*2)%9]||undefined,look:[clamp((960-x)/900,-1,1)*.4,-.5*p],smile:.8,open:.25*p,quang:.15+.35*p,rot:s.t*.2+id,tay:[[-66,50],[hx*100,hy*100]]});if(p>.1)phieuSang(x+hx*R,y+hy*R-R*.3,R/118*p,.12*sin(s.t*2+id),{gian:rand(id*3),ph:s.t*3,sang:.7})}}
  done();if(v<1)speedLines({n:40,c:'#ffe9c4',a:.5*(1-v),sp:4});vignette(.35,'#0a0418')},
// bay cùng một lá phiếu: nét sóng giãn dần từ lam sang đỏ
'phieu-anh-sang'(s){const e=s.at('Each ballot'),w=s.at('It says how'),k=clamp((s.t-1.7)/(s.d-2.6)),gi=smooth(k);bg('#0b0a30','#1c1a66','#4a2f96','#8a4aa8');for(let i=0;i<4;i++)glow(300+i*500,300+90*sin(i*2),380,i%2?'#3a5ae0':'#a03aa8',.28);stars({n:130,seed:14,dx:-s.t*170});
  if(s.t<1.9){// thiên hà trẻ dán phiếu rồi ném
    const q=s.t,t=outBack(clamp((q-1.05)/.35));camera(lerp(700,860,smooth(q/1.9)),540,lerp(1.4,1.12,smooth(q/1.9)),-.03);thienHa(640,590,330,'lam',{mu:'len',look:[.7,-.2],smile:.9,open:.2+.3*t,tilt:-.14+.4*t,rot:s.t*.6,tay:[[-60,60],[lerp(66,118,t),lerp(10,-46,t)]]});const f=clamp((q-1.25)/.65);phieuSang(lerp(640+lerp(66,118,t)*3.3,2100,f*f),lerp(590+lerp(10,-46,t)*3.3-40,330,f),lerp(1.5,2.1,f),-.1+.3*t,{gian:0,ph:s.t*6});for(let i=0;i<5;i++)dia(1300+i*170,200+170*(i%4),80+20*i,['cam','hong','ngoc','vang','tim'][i],{rot:s.t*.3+i});done();vignette(.3);return}
  const mac=inOut((s.t-w+.3)/1.3),X=960-330*sin((s.t-1.9)*1.05)*(1-mac),Y=lerp(430,540,mac)-70*cos((s.t-1.9)*1.4)*(1-mac)+24*sin(s.t*1.3);camera(lerp(960,X+190,mac),lerp(540,Y,mac),lerp(1,1.75,mac),.05*sin(s.t*.5));
  // sàn không gian trôi ngược và giãn ô
  const o={cx:960,cy:600,cao:1.2,f:900,buoc:lerp(.55,1.5,gi),z:s.t*2.2,x:0};luoiPC({...o,c:'#a89aff',a:.6,n:16,xa:14,song:(a,b)=>.05*sin(a*1.3+b+s.t)});
  for(let i=0;i<9;i++){const u=frac(rand(i)+s.t*(.10+.05*rand(i*3))),z=u*u,d=i%2?1:-1,x=960+d*lerp(120,1500,z)*(.6+.7*rand(i*5)),y=lerp(470,60+900*rand(i*7),z);dia(x,y,lerp(14,210,z),['cam','hong','ngoc','vang','tim','bac'][i%6],{rot:s.t*.4+i,a:clamp(u*4)*clamp((1-u)*5)})}
  for(let i=0;i<18;i++){const u=frac(rand(i)+s.t*.8);dot(X+(rand(i*3)-.5)*260-u*60,Y+60+u*260,9*(1-u),'#ffe9a0')}phieuSang(X,Y,2.5+.06*sin(s.t*3),-.08+.07*sin(s.t*1.7),{gian:gi,ph:-s.t*2.4,sang:.95});speedLines({n:18,c:'#fff6d5',a:.28*(1-mac),sp:1.7});done();
  const t=bump(s.t,s.at('eleven billion')-.1,s.at('eleven billion')+.3,e+.4,e+.8);if(t>0)tag(960,150,'11 billion years ago',{p:t,size:66,b:'#2a1a5e'});vignette(.35,'#080420')},
// núi Kitt Peak: mái vòm mở, rồi chui vào mặt kính đầy mắt rô bốt
'nui-arizona'(s){const c=s.at('with five thousand')-.1,q=s.t-c;if(q<0){const m=smooth((s.t-.5)/1.8);bg('#1a1040','#5a2a7a','#e0605a','#ffb86a');stars({n:120,seed:8,a:.9});camera(lerp(1080,980,m),lerp(620,500,m),lerp(1.4,1.02,m),0);for(let i=0;i<4;i++){const a=-.9+i*.25;}peaks(800,'#7a3a78',{n:5,h:240,seed:3,snow:null});peaks(900,'#4a2460',{n:4,h:260,seed:7,dx:90,snow:null});box(-700,985,3400,800,'#2c1648');path('M200 1300L520 900Q760 760 960 740L1120 742Q1300 770 1500 900L1900 1300Z','#2c1648');
    daiThienVan(1040,746,1.75,{huong:lerp(-.6,.35,m),mo:m,c:'#f0e6dc'});for(const[x,y,z]of[[260,1010,1.5],[1640,1000,1.7],[1430,900,.7],[620,930,.75]]){at(x,y,0,z);path('M-16 60V-120Q-16-142 0-142Q16-142 16-120V60Z','#1c3a34');path('M-16-20H-50Q-66-20-66-40V-84Q-66-96-56-96Q-46-96-46-84V-46H-16Z','#1c3a34');path('M16-44H46V-100Q46-112 56-112Q66-112 66-100V-34Q66-18 50-18H16Z','#234a40');done()}
    for(let i=0;i<18;i++){const u=frac(rand(i)+s.t*.3),x0=1500-rand(i*3)*1300-200,y0=-200;const x=lerp(x0+300,1075,u),y=lerp(y0,440,u);phieuNho(x,y,lerp(1.1,.4,u),u*2+i)}done();vignette(.35,'#0a0418');return}
  // tổ ong mắt rô bốt nhìn từ trên xuống, phiếu sáng rơi vào từng mắt
  const k=smooth(q/5),m=s.on('forty seven million',.5,.1);bg('#0a0820','#141038','#1c1650');camera(lerp(1010,940,k),lerp(500,560,k),lerp(2.3,1,smooth(q/3.4)),.12-.16*k);dot(960,540,1180,'#1c1a4a');const R=66;for(let r=-9;r<=9;r++)for(let i=-12;i<=12;i++){const x=960+(i+(abs(r)%2)*.5)*R*1.76,y=540+r*R*1.52,id=(r+9)*25+i+12;if(hypot(x-960,y-540)>1120)continue;const t0=rand(id)*3.4,ch=frac((s.t+t0)/3.4),bat=ch<.22?1:ch<.5?1-(ch-.22)/.28:0,a=lerp(rand(id*3)*TAU,rand(id*5)*TAU,smooth(sin(s.t*.8+id)*.5+.5));
      dot(x,y,R*.82,'#0d0b2e');dot(x,y,R*.74,'#3a3a86');dot(x+cos(a)*R*.16,y+sin(a)*R*.16,R*.52,'#e4e8ff');const ex=x+cos(a)*R*.3,ey=y+sin(a)*R*.3;dot(ex,ey,R*.27,mix('#141038','#ff8a2a',bat));dot(ex-5,ey-6,R*.08,'#ffffff');if(bat>0)glow(ex,ey,R*1.5,'#ffd65c',.8*bat);const u=(ch-.78)/.22;if(u>0&&id%2===0)phieuNho(lerp(x+90,ex,u),lerp(y-320,ey,u),lerp(1.9,.5,u),u*3+id)}
  done();const n5=bump(q,.05,.45,s.at('By April')-c-.2,s.at('By April')-c+.1);if(n5>0)tag(960,170,'5,000 robot eyes',{p:n5,size:74,b:'#e0605a'});if(m>0){const v=min(47,floor(47*outCubic((s.t-s.at('forty seven million')+.1)/1.2)));tag(960,540,`${max(1,v)} million`,{p:m,size:150,b:'#e0605a'})}vignette(.45,'#05031a')},
// lòng hòm phiếu nhìn lên → ba luồng sáng chụm lại, cái bóng của núm hạ xuống một chút
'dem-lan-mot'(s){const a=s.at('Together with'),b=s.at('it hinted'),y=s.on('It may be getting',2.2,.1,inOut);if(s.t<a-.15){const k=smooth(s.t/a);bg('#0d0726','#1c1048','#2a1a5e');camera(960,540,lerp(1.02,1.2,k),.05*sin(s.t*.5));const V=[[-300,-220],[300,-220],[300,60],[-300,60]];for(let i=0;i<4;i++){const p=V[i],r=V[(i+1)%4];poly([[960+p[0]*6,400+p[1]*6],[960+r[0]*6,400+r[1]*6],[960+r[0],400+r[1]],[960+p[0],400+p[1]]],['#3a2574','#2a1a5e','#1c1048','#2a1a5e'][i])}for(let i=0;i<5;i++)for(const d of[-1,1])line(960+d*300,400-220+i*70,960+d*1800,400-1320+i*420,'#1c1048',7);box(660,180,600,280,'#4a3290');box(730,290,460,60,'#fff6d5',14);glow(960,320,560,'#ffe9a0',.9);poly([[740,320],[1180,320],[2100,1400],[-180,1400]],alpha('#ffe9a0',.16));
    const g1=s.hit('surprised');for(let i=0;i<46;i++){const u=frac(rand(i)+s.t*(.24+.1*rand(i*3))),z=u*u,x=960+(rand(i*5)-.5)*lerp(380,2600,z),yy=lerp(320,1250,z);phieuSang(x,yy,lerp(.25,1.9,z),i+s.t*(rand(i)-.5)*4,{gian:rand(i*7),ph:s.t*3,sang:.4})}
    // hai người đếm phiếu ngước nhìn từ đáy hòm
    for(const d of[-1,1])demPhieu(d<0?1:4,960+d*620,1180,1.7,{dir:-d,look:[.4,-.9],open:g1>-.1?.55:.1,smile:.2,mood:.6,lh:g1>-.1?[-60,-130]:[-46,-40],rh:g1>-.1?[66,-130]:[50,-50]});done();vignette(.4,'#05031a');return}
  // phòng đếm: ba đèn chiếu cùng một bức tường
  const q=s.t-a+.15,h=s.t>b-.1?smooth((s.t-b+.1)/.8):0;bg('#120a2e','#2a1a5e','#3a2574');box(-300,840,2600,500,'#1c1048');box(-300,840,2600,9,'#6a4fb0');camera(lerp(lerp(900,980,smooth(q/4)),1010,h),lerp(560,428,h),lerp(lerp(1.08,1,smooth(q/3)),1.42,h)+.14*y,.0);const X=1010,Y=430,V=-.2*y+.012*sin(s.t*7);
  dot(X,Y,330,'#4a3290');const L=[[250,760,'#ffd65c'],[960,1010,'#8fd4ff'],[1700,760,'#ff9ac0']];L.forEach(([x,yy,c],i)=>{const p=smooth((q-.1-i*.95)/.5);if(p<=0)return;for(let j=0;j<9;j++){const u=frac(rand(j+i*9)+s.t*.45);glow(lerp(x,X,u),lerp(yy-40,Y,u)+(rand(j)-.5)*120*u,30,c,.8*p*sin(u*PI))}g.save();fade(.42*p);poly([[x,yy-40],[X-318,Y-60],[X,Y-330],[X+318,Y+60]].slice(0,4),c);g.restore();g.save();fade(.26*p);dot(X,Y,322,c);g.restore()});
  if(q>.6)num(X,Y,178*outBack(clamp((q-.6)/.4)),V,{c:['#3a2574','#e0a83a','#fff0b8']});
  // nấc "đứng yên" cũ còn mờ ở trên để thấy kim đã lệch
  if(y>0){const A=-PI/2+V*2.16;g.beginPath();g.arc(X,Y,262,min(A,-PI/2-.01),-PI/2);pen('#8fe0ff',26);at(X+cos(A)*262,Y+sin(A)*262,A);poly([[-40,2],[0,-46],[40,2]],'#8fe0ff');done();line(X+cos(A)*140,Y+sin(A)*140,X+cos(A)*236,Y+sin(A)*236,'#ff5a6e',13)}
  // ba nguồn: hòm phiếu, tấm bản đồ ánh sáng cổ, ngôi sao nổ
  at(250,770);box(-130,-20,260,170,'#c9902a',14);box(-130,-20,260,40,'#ffc857',12);box(-70,-10,140,14,'#3a2574',6);for(let i=0;i<4;i++)phieuNho(-60+i*40,-44-10*sin(s.t*2+i),1,.2*i-.3);done();at(960,1030);oval(0,-30,150,72,'#8fd4ff');clip(()=>g.ellipse(0,-30,140,63,0,0,TAU),()=>g.drawImage(anhCu(),-150,-110,300,170));done();at(1700,770);box(-90,60,180,90,'#8a2a6a',14);const no=1+.12*sin(s.t*3);spark(0,-10,92*no,'#ff9ac0',s.t*.2);spark(0,-10,56*no,'#ffffff',-s.t*.2);done();
  demPhieu(3,560,1010,1.15,{look:[.8,-.6],smile:.1,open:.4*h,mood:.6,rh:[70,-70]});demPhieu(2,1400,1010,1.15,{dir:-1,look:[.6,-.6],smile:.1,open:.3*h,mood:.6,lh:[-46,-30]});done();vignette(.35,'#05031a')},
'bao-nhieu-sigma'(s){const t=s.at('That measures'),f=s.at('A discovery'),m=s.at('and many threes');bg('#0d0726','#24155a','#4a2f86');for(let i=0;i<10;i++)box(-200+i*260,-60,120,1300,'#1c1048');
  if(s.t<t-.1){const k=smooth(s.t/2.6),muc=[1,1,1,1,.16].map((v,i)=>v*clamp((s.t-.25-i*.3)/.35));camera(lerp(700,960,k),lerp(420,500,k),lerp(1.35,1,k),lerp(-.06,0,k));hangDen(430,muc,{});for(let i=0;i<16;i++){const u=frac(rand(i)+s.t*.4);phieuNho(300+rand(i*3)*1050,lerp(1100,520,u),1.1*(1-u*.6),u*4+i)}demPhieu(0,420,1080,1.3,{look:[.7,-.9],rh:[60,-120],smile:.6});demPhieu(3,1500,1080,1.3,{dir:-1,look:[.7,-.9],open:.3,smile:.5});done();const p=s.on('Up to four',.5,0);if(p>0)tag(960,790,'4.2σ',{p,size:170,b:'#e0605a'})}
  else if(s.t<f-.1){// may rủi trèo lên thắp đèn: bóng càng cao càng trơn
    const q=s.t-t+.1,D=f-t,u=q<D*.62?smooth(q/(D*.62))*3.1:3.1-3.4*pow((q-D*.62)/(D*.38),2),nga=q>D*.62;camera(960,lerp(700,430,clamp(u/3)),1.12,.02*sin(q*3));const TX=i=>430+i*250,TY=i=>880-i*170;for(let i=0;i<5;i++){box(TX(i)-120,TY(i)+122,240,900,i%2?'#3a2574':'#33206a',10);box(TX(i)-128,TY(i)+112,256,26,'#8a6ad0',10);bongDen(TX(i)+60,TY(i)-190,.62,i<=u+.2&&!nga?.95:i<4?.35:.0,{day:900,rot:.06*sin(s.t*2+i)})}
    const i0=floor(max(0,u)),fr=max(0,u)-i0,x=lerp(TX(i0),TX(i0+1),smooth(fr))-40,yy=lerp(TY(i0),TY(i0+1),smooth(fr))-150*sin(PI*fr)*(nga?.3:1);xucXac(x,yy,1.05,{rot:nga?-(q-D*.62)*5:.12*sin(q*9),look:[.7,-.6],smile:nga?-.6:.8,open:nga?.7:.1,mood:nga?1:0,lh:nga?[-100,-70]:[-80,40],rh:nga?[100,-80]:[104,-40]});if(!nga){flame(x+110,yy-46,.3,{});line(x+110,yy-44,x+108,yy-10,'#ffe0b0',7)}done()}
  else if(s.t<m-.1){const q=s.t-f+.1,k=smooth(q/1.6);camera(lerp(1290,1500,k)+20*sin(s.t),lerp(470,460,k),lerp(1.15,1.7,k),.03);hangDen(430,[1,1,1,1,.12+.05*sin(s.t*7)],{});xucXac(1290,700+10*abs(sin(s.t*6)),.85,{look:[.9,-.7],smile:-.4,mood:.8});done();const p=s.on('needs five',.4,.1);if(p>0)tag(1500,850,'5σ',{p,size:190,b:'#e0605a'})}
  else{// những bóng số ba cũ lần lượt tắt
    const q=s.t-m+.1;camera(960,lerp(600,540,smooth(q/2)),lerp(1.2,1,smooth(q/2)),-.03);for(let r=0;r<3;r++)for(let i=0;i<7;i++){const id=r*7+i,t0=.45+rand(id*3)*1.7,o=id%5===2?1:1-smooth((q-t0)/.35),x=150+i*280+(r%2)*110,y=250+r*300;bongDen(x,y,.74,o,{day:900,vo:o<.5,rot:.05*sin(s.t+id)});if(o<1&&q-t0<1.2)puff(x,y-60,q-t0-.1,{r:60,c:'#b8a8e0',dur:1})}done();const p=s.on('many threes',.4,.05);if(p>0)tag(960,560,'3σ',{p,size:190,b:'#e0605a'})}
  vignette(.4,'#05031a')},
'can-lai'(s){const m=s.at('It measured its'),r=s.at('dropped to'),w=smooth((s.t-m)/2.6),d=smooth((s.t-r+.05)/.7);bg('#140b36','#33206a','#5a3a9a');const k=smooth(s.t/3),e=inOut((s.t-m+.2)/1.1),z=inOut((s.t-r+.7)/.9);camera(lerp(lerp(900,960,k),lerp(1180,960,z),e),lerp(540,lerp(700,470,z),e),lerp(lerp(1.05,1.16,k),lerp(2.0,1,z),e),.02*sin(s.t*.6));
  hangDen(200,[1,1,1,lerp(1,.2,d),lerp(.16,.02,d)],{s:.72,x0:320,dx:320});box(-300,900,2600,500,'#1c1048');box(-300,900,2600,12,'#8a6ad0');
  // cân đồng: hai đĩa sao nổ, con ốc chỉnh ở chân
  const ng=lerp(.16,-.02,w)+.012*sin(s.t*3),X=960,Y=420;path(`M${X-24} 860L${X-10} ${Y}H${X+10}L${X+24} 860Z`,'#c9902a');box(X-170,852,340,50,'#e0a83a',14);box(X-170,852,340,14,'#fff0b8',7);dot(X,Y,34,'#ffc857');at(X,Y,ng);box(-430,-13,860,26,'#e0a83a',13);box(-430,-13,860,9,'#fff0b8',5);done();for(const sd of[-1,1]){const x=X+sd*430*cos(ng),y=Y+sd*430*sin(ng);line(x,y,x-130,y+270,'#ffe9a0',5);line(x,y,x+130,y+270,'#ffe9a0',5);for(let i=0;i<(sd<0?3:4);i++){const sx=x-80+i*(sd<0?80:54),sy=y+232-(i%2)*36,z1=44+7*sin(s.t*3+i);glow(sx,sy,90,'#ff9ac0',.5);spark(sx,sy,z1,sd<0?'#ffd65c':'#ff9ac0',i);spark(sx,sy,z1*.55,'#ffffff',-i)}path(`M${x-160} ${y+262}Q${x} ${y+362} ${x+160} ${y+262}Z`,'#e0a83a');box(x-168,y+254,336,16,'#fff0b8',8)}
  // ốc chỉnh và bàn tay
  const ox=1210,oy=800,vx=(s.t>m-.1&&s.t<r+.2)?s.t*1.7:m*1.7;box(1110,785,100,30,'#c9902a',6);at(ox,oy,vx);for(let i=0;i<8;i++){at(0,0,i/8*TAU);box(-12,-64,24,24,'#8a6a3a',5);done()}dot(0,0,50,'#e0a83a');dot(0,0,36,'#fff0b8');box(-28,-5,56,10,'#8a6a3a',4);done();const tx=lerp(2200,ox+66,outCubic((s.t-m+.5)/.7)*(1-smooth((s.t-r-.3)/.6)));const la=.25*sin(s.t*5);tayBan(tx+70,oy+130,1.15,-.72+la,{dir:1,S:'#8b5148',D:'#6a3a34',L:'#a86a5a',ao:'#e8e4ff',aoT:'#b8b0e0'});tayBan(tx+70,oy+130,1.15,-.72+la,{dir:1,truoc:1,S:'#8b5148',L:'#a86a5a'});
  // người đeo kính lúp ở bàn
  if(e<.05||z>.5)demPhieu(4,330,1100,1.45,{look:[.8,-.2],smile:d>.5?-.1:.3,mood:.5,rh:[84,-90],hold(){ring(16,-30,38,'#ffc857',10);dot(16,-30,34,'#bfeaff55')}});done();
  const p1=bump(s.t,s.at('and four point two')-.1,s.at('and four point two')+.25,r-.05,r+.12),p2=s.on('dropped to',.4,-.15);if(p1>0)tag(225,330,'4.2σ',{p:p1,size:130,b:'#e0605a'});else if(p2>0)tag(960,960,'3.2σ',{p:p2,size:150,b:'#5a6ae0'});vignette(.4,'#05031a')},
// các đám khí lên tiếng: tia sáng xuyên qua từng màn, mỗi màn giữ lại một vạch
'thang-bay'(s){const h=s.at('had their say'),f=s.at('They fit'),t=s.at('The hint now');const may2=(x,y,z,c,o={})=>{const {noi=0,look=[0,0],a=1}=o;g.save();fade(a);for(let i=0;i<6;i++)blob(x+(i-2.5)*78*z,y+22*sin(i*2.2+s.t*.7)*z,(92+22*sin(i*1.9))*z,c,{seed:i,amp:.09,sp:.5});for(let i=0;i<4;i++)blob(x+(i-1.5)*78*z,y-26*z+14*sin(i*2+s.t)*z,60*z,lite(c,.22),{seed:i+9,amp:.1,sp:.5});g.restore();if(noi>=0){eyes(x,y-8*z,21*z,{gap:3,look,iris:'#1c1048',seed:x*.01});mouth(x,y+34*z,42*z,{smile:.6,open:noi*(.2+.5*abs(sin(s.t*8+x))),c:'#1c1048'})}};
  const C=['#5a8ae0','#8a6ad0','#4ab0c0','#b86ac0','#6a7ae8'];if(s.t<h-.1){// bay xuyên
    const q=s.t,k=smooth(q/h);bg('#0b0a30','#1c1a66','#3a2f96');stars({n:120,seed:5,dx:-q*120});camera(lerp(1040,930,k),540,lerp(1.02,1.12,k),-.04);dia(1810,300,150,'vang',{rot:s.t*.5});glow(1810,300,260,'#ffe9a0',.8);const B=x=>lerp(330,760,(1810-x)/1900),N=4,X=i=>1480-i*430;
    for(let i=-1;i<N;i++){const a=i<0?1790:X(i),b=i===N-1?-300:X(i+1);const go=clamp((q-.15-(i+1)*.42)/.42);if(go<=0)continue;const e=lerp(a,b,go);poly([[a,B(a)-62],[e,B(e)-62],[e,B(e)+62],[a,B(a)+62]],'#fff6d5');for(let j=0;j<=i;j++){const y=-36+j*24;line(a,B(a)+y,e,B(e)+y,C[j],13)}}
    for(let i=0;i<N;i++)may2(X(i),B(X(i))+14*sin(s.t+i),.7,C[i],{a:.86,look:[.8,-.2]});for(let i=0;i<26;i++){const u=frac(rand(i)+s.t*.35);dot(1700-u*1900,B(1700-u*1900)+(rand(i*3)-.5)*70,7,'#ffffff')}done()}
  else if(s.t<t-.12){// ba đám khí bỏ phiếu: "đều đặn"
    const q=s.t-h+.1;bg('#140b36','#2a1a5e','#4a2f86');for(let i=0;i<10;i++)box(-200+i*260,-60,120,1300,'#1c1048');camera(lerp(900,980,smooth(q/3)),lerp(520,560,smooth(q/3)),lerp(1.22,1.02,smooth(q/2.6)),.02);box(-300,900,2600,500,'#1c1048');box(-300,900,2600,12,'#8a6ad0');
    for(let i=0;i<4;i++)may2([330,760,1240,1660][i],400+26*sin(s.t*1.2+i*2)+(i%2)*90,.76,C[i],{noi:q>.2+i*.25?1:0,look:[(960-[330,760,1240,1660][i])/900,.6]});at(990,820);box(-230,-60,460,300,'#c9902a',20);box(-230,-60,460,70,'#ffc857',18);box(-130,-42,260,24,'#1c1048',10);at(0,120,0,.62);bieuTuong(2);done();done();for(let i=0;i<4;i++){const u=clamp((s.t-f+.5-i*.35)/.8);if(u>0&&u<1){const p=quad([[330,760,1240,1660][i],520],[990,260],[990,770],u);at(p[0],p[1],u*4+i,1.15);glow(0,0,110,'#ffe9a0',.6);box(-44,-32,88,64,'#fff6d5',8);at(0,0,0,.25);bieuTuong(2);done();done()}}demPhieu(1,480,1110,1.3,{look:[.7,-.5],smile:.7,rh:[80,-60]});done()}
  else{const q=s.t-t+.12,b=s.at('and three point five'),v=lerp(.72,1,s.on('and three point five',.6,.2));bg('#0d0726','#24155a','#4a2f86');for(let i=0;i<10;i++)box(-200+i*260,-60,120,1300,'#1c1048');camera(lerp(1080,940,smooth(q/3)),lerp(450,520,smooth(q/3)),lerp(1.4,1.05,smooth(q/2.6)),-.05+.05*smooth(q/3));hangDen(430,[1,1,.7+.3*(v>.9?1:0)+.06*sin(s.t*5),.04+.46*clamp((v-.8)*5)+.05*sin(s.t*4),0],{});for(let i=0;i<3;i++)may2(300+i*640,990+18*sin(s.t+i),.88,C[i],{look:[.1,-.9]});done();const p1=bump(s.t,s.at('two point seven')-.1,s.at('two point seven')+.25,b+.1,b+.3),p2=s.on('three point five',.4,.0);if(p1>0&&p2<=0)tag(960,800,'2.7σ',{p:p1,size:170,b:'#5a6ae0'});else if(p2>0)tag(960,800,'3.5σ',{p:p2,size:170,b:'#5a6ae0'})}
  vignette(.4,'#05031a')},
'chua-phai'(s){const a=s.at('And a weaker'),b=s.at('For movie two'),n=s.at('Nobody has');if(s.t<a-.12){// tấm áp phích phim chậm sáng lại
    const k=smooth(s.t/a),v=outBack(clamp((s.t-.7)/.5));bg('#2a0a24','#5a1236','#8a1e4a');for(let i=0;i<9;i++)box(i*240-60,-60,120,1200,'#4a0f30');camera(lerp(1100,1010,k),540,lerp(1.05,1.25,k),.02);apPhich(0,420,520,330,{sang:.35,rot:-.03});apPhich(1,960,520,330,{sang:.35});apPhich(2,1500,520,330,{sang:.35+.65*v,rot:.03});glow(1500,520,520*v,'#dff4ff',.55);for(let i=0;i<9;i++){const x=1500+(i-4)*52;dot(x,240,9,v>.5?'#fff6c9':'#8a6a3a')}thienHa(1190,900,150,'bac',{mu:'chop',look:[.8,-.8],smile:.9,open:.3*v,rot:s.t*.2,tay:[[-50,60],[90,-50-20*sin(s.t*9)*v]]});done()}
  else{// cái núm khổng lồ: kim lệch xuống một chút, vạch số không còn ở tít dưới, sau đó là sương
    const q=s.t-a+.12,e=inOut((s.t-b+.2)/1.4);bg('#140b36','#2a1a5e','#4a2f86');const nn=smooth((s.t-n)/3);camera(lerp(lerp(1040,560,e),500,nn),lerp(lerp(400,690,e),760,nn),lerp(lerp(1.15,1.55,e),1.85,nn),.03*sin(s.t*.4));const X=1040,Y=600,R=330,V=-.2+.01*sin(s.t*6);dot(X,Y,560,'#1c1048');for(let i=0;i<40;i++){const w=PI*.55+i/39*PI*1.35;if(w>-PI/2+TAU+.4)continue;}g.beginPath();g.arc(X,Y,500,PI*.98,PI*1.5);pen('#8fe0ff',34);g.beginPath();g.arc(X,Y,500,PI*.62,PI*.98);pen('#e03a4a',34);
    num(X,Y,R*.86,V,{c:['#3a2574','#e0a83a','#fff0b8']});// vạch 0
    const za=PI*.98;line(X+cos(za)*440,Y+sin(za)*440,X+cos(za)*570,Y+sin(za)*570,'#ffffff',18);
    // hạt bắp chờ dài cổ ở vùng dưới không, đèn phim đã bật sẵn
    const hx=360,hy=905;box(150,hy+122,420,300,'#5e0c1c',16);box(150,hy+122,420,18,'#ff5a50',8);hatBap(hx,hy,.98,{kinh:nn<.3?1:0,look:nn<.3?[.8,-.8]:[.1,.1],smile:nn<.3?-.1:.2,open:nn>.3?.2*abs(sin(s.t*3)):0,rot:.04*sin(s.t),lh:nn<.3?[-70,70]:[-116,-6+12*sin(s.t*3)],rh:nn>=.3?[116,-6+12*sin(s.t*3)]:[lerp(96,50,.5+.5*sin(s.t*1.2)),lerp(50,-20,.5+.5*sin(s.t*1.2))]});for(let i=0;i<9;i++){const x=80+i*90+30*sin(s.t*.4+i),y=1010+30*sin(i*2);g.save();fade(.5);blob(x,y,90,'#b8a8e0',{seed:i,amp:.12,sp:.5,sy:.55});g.restore()}for(let i=0;i<6;i++){g.save();fade(.32*(1-.5*0));blob(60+i*120+24*sin(s.t*.5+i*2),770+60*sin(i*1.7),100,'#d4c8f0',{seed:i+20,amp:.12,sp:.5,sy:.5});g.restore()}
    if(s.t>b){const p=s.on('below zero',.4,.3);if(p>0)tag(395,618,'0',{p,size:104,b:'#e0605a'})}done()}
  vignette(.4,'#05031a')},
// sa mạc đêm, hòm phiếu mở nắp, từng lá vẫn rơi
'hom-con-mo'(s){const k=smooth(s.t/s.d),b=s.at('Until then');bg('#0b0a30','#1c1a66','#5a3a96','#c0608a');stars({n:220,seed:31});g.save();g.translate(960,330);g.rotate(-.5);for(let i=0;i<4;i++)oval(0,0,1500,150-i*32,'#cfc4ff0f');g.restore();camera(lerp(1180,900,k),lerp(420,600,k),lerp(1,1.3,k));for(let i=0;i<3;i++)hills(820+i*70,['#3a2470','#2a1a56','#1c1040'][i],{amp:40,seed:i+3});
  daiThienVan(1500,800,.6,{huong:-.3,c:'#b8a8e0'});for(const[x,y,z]of[[260,960,1.3],[1740,980,1.6]]){at(x,y,0,z);path('M-16 60V-120Q-16-142 0-142Q16-142 16-120V60Z','#141038');path('M-16-20H-50Q-66-20-66-40V-84Q-66-96-56-96Q-46-96-46-84V-46H-16Z','#141038');path('M16-44H46V-100Q46-112 56-112Q66-112 66-100V-34Q66-18 50-18H16Z','#1c1650');done()}
  const X=880,Y=880;glow(X,Y-120,520+30*sin(s.t*2),'#ffe9a0',.6);poly([[X-120,Y-130],[X+120,Y-130],[X+420,-400],[X-420,-400]],alpha('#ffe9a0',.13));at(X,Y);softShadow(0,96,230,26,.5);at(-160,-130,-1.0);box(0,-22,320,24,'#e0a83a',8);done();box(-160,-130,320,220,'#c9902a',16);box(-160,-130,320,34,'#ffc857',12);box(-120,-124,240,20,'#fff6d5',8);at(0,0,0,.72);bieuTuong(2);done();at(-104,20,0,.34);bieuTuong(0);done();at(104,20,0,.34);bieuTuong(1);done();done();
  for(let i=0;i<14;i++){const u=frac(rand(i)+s.t*(.16+.06*rand(i*3))),x=lerp(X+(rand(i*5)-.5)*1500,X+(rand(i)-.5)*180,smooth(u)),y=lerp(-260,Y-116,u);phieuSang(x+30*sin(s.t*1.5+i),y,lerp(.95,.42,u),.5*sin(s.t*1.8+i),{gian:rand(i*7),ph:s.t*3,a:clamp((1-u)*14),sang:.6})}
  // con cáo sa mạc ngồi canh
  at(1190,Y+72,0,.95);path('M-60 20Q-120 10-140-30Q-96-18-66-30Q-50-84 0-90Q44-84 50 20Z','#e08a4a');path('M-140-30Q-132-52-112-58Q-104-34-96-20Z','#fff4e2');path('M-44-100L-62-186L-16-146H26L66-190L52-100Q30-60 4-56Q-26-62-44-100Z','#f0a05a');path('M-46-118L-58-172L-26-142Z','#5a2a4a');path('M50-118L62-174L34-142Z','#5a2a4a');path('M-24-86Q4-100 30-86Q20-56 4-54Q-12-56-24-86Z','#fff4e2');eyes(2,-108,11,{gap:4,look:[-.5,-.8]});dot(3,-72,7,'#2a1a3a');done();
  done();const p=s.on('twenty twenty seven',.5,.1);if(p>0&&s.t<b+1.4)tag(960,170,'2027',{p:p*s.off('ballot box',.4,.1),size:130,b:'#e0605a'});vignette(.4,'#05031a')},
});

// ==== src/60-may.js
// ===== CÁI MÁY, TẤM BIỂN, Ô CỬA SỔ, HẠT CUỐI =====
// mống mắt ống kính. mo 0..1
function mongMat(x,y,r,mo){const n=8,q=r*lerp(.12,.92,mo);g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();for(let i=0;i<n;i++){const a=i/n*TAU+mo*.9,b=a+TAU/n;poly([[x+cos(a)*q,y+sin(a)*q],[x+cos(a)*r*1.6,y+sin(a)*r*1.6],[x+cos(b+.5)*r*1.9,y+sin(b+.5)*r*1.9],[x+cos(b)*q,y+sin(b)*q]],i%2?'#24344e':'#31465f')}for(let i=0;i<n;i++){const a=i/n*TAU+mo*.9;line(x+cos(a)*q,y+sin(a)*q,x+cos(a+.5)*r*1.5,y+sin(a+.5)*r*1.5,'#152036',5)}g.restore()}
// bức tường sau lưng khán phòng: chép đúng bố cục cảnh "luat"
function tuongSau(den=0){for(let i=0;i<14;i++)box(i*150-60,-300,74,800,i%2?'#5a1028':'#6b1532');box(740,20,440,150,'#2a0614',16);box(758,36,404,118,'#ffcf7a22',12);dot(960,95,46,'#120716');dot(960,95,36,'#2b6f9e');dot(955,90,24,'#8fe8ff');dot(948,82,8,'#fff');denDo(1052,66,9);if(den>0){ring(1052,66,24+6*sin(T*4),alpha('#ff2b43',den),4);glow(1052,66,130,'#ff2b43',.6*den)}for(const x of[300,1620]){glow(x,220,230,'#ffc857',.55);path(`M${x-50} 250Q${x} 150 ${x+50} 250Z`,'#ffc857')}}
// những khung hình đã quay trên cuộn phim duy nhất
function khungDoi(i,w,h){at(0,0,0,w/400,h/248);if(i===0){box(0,0,400,248,'#1a0a30');glow(200,124,190,'#ffd98a',1);spark(200,124,110,'#fff6d5',T*.3)}
  else if(i===1){box(0,0,400,248,'#1c2a78');dia(200,124,120,'hong',{rot:T*.4})}
  else if(i===2){box(0,0,400,248,'#0b1240');sun(200,124,62,{});}
  else if(i===3){box(0,0,400,248,'#0f3d5c');g.drawImage(traiDatAnh(),88,12,224,224)}
  else if(i===4){box(0,0,400,248,vgrad(0,248,'#ffb86a','#ffe0a0'));box(0,190,400,60,'#3f8f5a');path('M60 200Q90 130 170 128Q230 124 262 86Q282 24 330 30Q356 36 350 54Q318 54 306 80Q288 150 246 178L244 214H222L218 184H150L146 214H124L118 178Q84 176 40 206Z','#2f7f58');dot(330,42,5,'#ffffff')}
  else if(i===5){box(0,0,400,248,vgrad(0,248,'#1c2a78','#c9699a'));for(let j=0;j<8;j++){const H=60+100*rand(j*3+1);box(j*52-4,248-H,48,H,'#101a48');for(let q=0;q<4;q++)for(let e=0;e<2;e++)if(rand(j*9+q*3+e)>.4)box(j*52+4+e*20,258-H+q*22,10,12,'#ffd65c')}}
  else if(i===6){at(0,0,0,400/W,248/H);nenDoi('that');done()}
  else{box(0,0,400,248,'#f3f0ff');box(0,0,400,30,'#ffffff')}done()}
function nenDoi(k,o={}){camera(930,600,1.12);ngonDoi(k,{co:0,hang:0,nhaO:{khoi:0},...o});done()}
const TROIDEM=()=>{stars({n:200,seed:3});at(480,260);dot(0,0,74,'#fff4d6');dot(28,-16,62,'#2a2f86');glow(0,0,240,'#fff4d6',.25);done()};
// khung ngắm máy quay
function khungNgam(p=1,m=60){const c=alpha('#ffffff',.9*p);for(const a of[-1,1])for(const b of[-1,1]){const x=960+a*(960-m),y=540+b*(540-m);line(x,y,x-a*120,y,c,9);line(x,y,x,y-b*120,c,9)}const q=.5+.5*sin(T*5);dot(W-m-70,m+66,24,alpha('#ff2b43',p*(.35+.65*q)));glow(W-m-70,m+66,110,'#ff2b43',.6*p*q)}
// băng phim trải thành con đường tới chân trời
function duongPhim(o,k0,k1,mau){const w=1.0;for(let k=k1;k>=k0;k--){const z0=k-o.z,z1=k+1-o.z;if(z1<.2)continue;const P=(X,z)=>{const p=chieu(X,max(.2,z),o);return[p[0],p[1]]};poly([P(-w*1.36,z0),P(w*1.36,z0),P(w*1.36,z1),P(-w*1.36,z1)],'#1c0f22');poly([P(-w,z0+.07),P(w,z0+.07),P(w,z1-.07),P(-w,z1-.07)],mau(k));for(let j=0;j<3;j++)for(const d of[-1,1]){const a=z0+(j+.25)/3,b=a+.17;if(a<.2)continue;poly([P(d*w*1.1,a),P(d*w*1.25,a),P(d*w*1.25,b),P(d*w*1.1,b)],'#ffeccb')}}}
function caVoi(x,y,s,o={}){const {t=T}=o,d=16*sin(t*1.6);at(x,y,.05*sin(t*.9),s);path(`M-300 10C-260-120 20-170 200-70C270-34 330-20 380 ${-40+d}C400 ${-90+d} 450 ${-120+d} 500 ${-112+d}C480 ${-70+d} 460 ${-40+d} 440 ${-16+d}C470 ${4+d} 490 ${30+d} 496 ${64+d}C440 ${66+d} 400 ${40+d} 376 ${8+d}C280 70 120 120-60 116C-200 112-300 80-300 10Z`,'#2f6fb8');path('M-298 24C-180 60 40 70 200 40C120 96 20 118-60 116C-200 112-292 80-298 24Z','#dff0ff');for(let i=0;i<5;i++)curve(-270+i*34,48+i*5,-200+i*34,84,-100+i*36,92-i*2,'#a5c8e8',5);path(`M-90 70Q-60 ${160+d} 40 ${190+d}Q30 120 0 70Z`,'#235a9a');eye(-190,6,15,{look:[-.4,.1]});done()}
KZ.enter({'mot-cuon':{type:'push',dir:'left',len:.45},'may-quay':{type:'cut'},'bien-hieu':{type:'wipe',dir:'left',len:.45},'mot-phim':{type:'cut'},'giay-dau':{type:'wipe',dir:'up',len:.5},'mot-giay':{type:'push',dir:'up',len:.5},'hat-cuoi':{type:'fade',len:.5,c:'#12061c'}});
KZ.film({
// ngoái lại → cầu thang xoáy nhìn từ trên → cánh cửa hé
'len-gac'(s){const a=s.at('So you climb')-.1,b=s.at('to look at')-.1;if(s.t<a){const k=smooth(s.t/a);bg('#1c0410','#4a0d22','#7a1a34');camera(lerp(900,1010,k),lerp(560,520,k),lerp(1.05,1.22,k),.03);for(let i=0;i<14;i++)box(i*150-60,-100,74,1000,i%2?'#5a1028':'#6b1532');denDo(1500,250,16);glow(1500,250,300,'#ff2b43',.3);for(let i=0;i<6;i++)ghe(120+i*340,1010,1.6,'#5a1024');ban(900,1330,4.1,{look:[lerp(-.5,.95,smooth((s.t-.25)/.5)),lerp(.2,-.7,smooth((s.t-.25)/.5))],smile:.1,mood:.4,lh:[-30,-34],rh:[34,-34],hold(){hopBong(-30,6,.3)}});done();vignette(.45);return}
  if(s.t<b){const q=s.t-a,D=b-a;bg('#12061c','#1c0a2a','#2a0f35');const w=-q*.95;camera(960,540,lerp(1.18,1,smooth(q/D)),w);const N=18;for(let v=3;v>=0;v--){const R1=[1330,400,190,90][v],R0=[400,190,90,40][v];for(let i=0;i<N;i++){const a0=i/N*TAU+v*.3,a1=a0+TAU/N*1.02,l=(i/N),c=mix(['#6a3a5a','#4a2446','#331634','#200c26'][v],['#c97a5a','#7a3a56','#4a2040','#2a1030'][v],l);poly([[960+cos(a0)*R0,540+sin(a0)*R0],[960+cos(a0)*R1,540+sin(a0)*R1],[960+cos(a1)*R1,540+sin(a1)*R1],[960+cos(a1)*R0,540+sin(a1)*R0]],c);line(960+cos(a0)*R0,540+sin(a0)*R0,960+cos(a0)*R1,540+sin(a0)*R1,alpha('#12061c',.7),v?5:14);if(v===0)line(960+cos(a0+.025)*R0,540+sin(a0+.025)*R0,960+cos(a0+.025)*R1,540+sin(a0+.025)*R1,alpha('#ffd98a',.5),6)}ring(960,540,R0,'#d9942c',v?7:20)}dot(960,540,42,'#0a0312');
    // bạn nhìn từ đỉnh đầu
    const A=PI-.42+.3*q-w,R=lerp(560,620,q/D),X=960+cos(A)*R,Y=540+sin(A)*R;at(X,Y,A+PI+.08*sin(q*9),1.35);oval(14,20,120,70,'#00000044');for(const d of[-1,1])oval(d*36,40*sin(q*9)*d-10,20,32,'#1b0b3a');oval(0,0,98,52,'#ffb52e');oval(30,6,60,42,'#dd8a1c');dot(0,-6,52,'#2a1746');for(let i=0;i<9;i++)dot(cos(i/9*TAU)*42,-6+sin(i/9*TAU)*42,16,'#2a1746');curve(-24,-24,0,-40,24,-24,'#4a2a6e',8);dot(0,-92,48,'#e23a4e');for(let i=0;i<9;i++)bongHoa(cos(i*2.4)*28,-92+sin(i*2.4)*28,15,i);dot(-46,-62,15,'#d98a5f');dot(46,-62,15,'#d98a5f');done();for(let i=0;i<5;i++){const u=i*.32+frac(q)*.0;bongHoa(960+cos(A-.35-u)*R+20*sin(i*4),540+sin(A-.35-u)*R,13,i)}done();glow(960,540,420,'#ff2b43',.16+.12*sin(s.t*5));vignette(.45,'#08020e');return}
  const q=s.t-b,k=smooth(q/2.2),m=smooth((q-.45)/1.1);bg('#12061c','#2a0f35','#3a1238');camera(lerp(860,1010,k),lerp(600,520,k),lerp(1,1.45,k),-.03);for(let i=0;i<12;i++)box(-200+i*200,-200,190,900,i%2?'#331438':'#3a1840');for(let i=0;i<7;i++)box(-300+i*30,1080-i*52,2600,60,mix('#2a0f35','#6a3a5a',i/7));box(830,150,380,570,'#120716',12);box(850,170,340,550,mix('#5a1024','#ff5a5a',.6+.2*sin(s.t*5)),6);if(m>0){at(1010,440);may(20,70,.62,{den:1});done()}poly([[850,170],[lerp(1190,960,m),lerp(170,130,m)],[lerp(1190,960,m),lerp(720,780,m)],[850,720]],'#7a3b2a');poly([[880,210],[lerp(1160,945,m),lerp(210,180,m)],[lerp(1160,945,m),lerp(420,440,m)],[880,420]],'#96503a');dot(lerp(1150,940,m),470,15,'#ffc857');glow(1010,440,620*m+60,'#ff5a5a',.4);
    ban(lerp(500,680,smooth(q/1)),770,1.75,{pose:q<1?'walk':'stand',look:[.9,-.1],open:.4*m,smile:.2,mood:.5,rh:[lerp(50,120,m),-30],lh:[-20,-34],hold(){hopBong(-34,6,.3)}});done();vignette(.45,'#08020e')},
// kệ trống → một cuộn duy nhất → kéo ra: phần có hình ngắn ngủn, còn lại trắng
'mot-cuon'(s){const a=s.at('There is only')-.1,b=s.at('A few turns')-.15,c=s.at('All the rest')-.1;const cuon=(x,y,R,w,c1='#6e3a4c')=>{dot(x+8,y+12,R,'#00000055');dot(x,y,R,'#241026');dot(x,y,R*.86,c1);for(let i=0;i<14;i++)ring(x,y,R*(.3+.54*i/14),alpha('#1c0f22',.45),3);at(x,y,w);for(let i=0;i<5;i++){at(0,0,i/5*TAU);oval(0,-R*.56,R*.16,R*.23,'#120716');done()}done();ring(x,y,R*.97,'#d9942c',R*.07);dot(x,y,R*.18,'#ffd37a');dot(x,y,R*.07,'#7b4a14')};
  if(s.t<a){const k=smooth(s.t/a);bg('#1c0a2a','#3a1840','#5a2446');camera(lerp(520,1240,k),540,1.12,.02);for(let r=0;r<2;r++){for(let i=0;i<5;i++){const x=60+i*420,y=120+r*430;box(x,y,390,390,'#1a0820',14);box(x+14,y+14,362,362,'#2a1030',10);curve(x+30,y+30,x+60,y+60,x+30,y+110,'#ffffff33',3);curve(x+30,y+30,x+80,y+50,x+120,y+30,'#ffffff33',3);line(x+30,y+30,x+90,y+90,'#ffffff33',3);if(r===1&&i===3)cuon(x+195,y+205,160,s.t*.3)}box(0,520+r*430,2200,26,'#c97a5a',6)}const bx=lerp(560,900,k);ban(bx,1260,2.6,{look:[.9,-.4],pose:'walk',smile:-.1,open:.25,mood:.7,rh:[90,-120]});glow(1515,755,300,'#ffd98a',.35);done();vignette(.45,'#08020e');return}
  if(s.t<b){const q=s.t-a;bg('#2a0f35','#5a1f4a','#a8404a');camera(1000,540,lerp(1.25,1.08,smooth(q/1.4)),-.04);glow(1000,540,900,'#ffb86a',.35);cuon(1000,540,410,q*.8);for(const d of[-1,1])tayBan(1000+d*480,820,1.7,-d*.55,{dir:d});for(const d of[-1,1])tayBan(1000+d*480,820,1.7,-d*.55,{dir:d,truoc:1});done();vignette(.4);return}
  const q=s.t-b,k=inOut(q/(c-b+.35)),z=inOut((s.t-c+.15)/1.9),FW=520;bg('#1c0a2a','#4a1a4a','#8a3a5a');const S0=lerp(1.1,.37,z);camera(lerp(lerp(760,3050,k),5750,z)+(z>=1?60*(s.t-c-1.75):0),lerp(620,520,z),S0,lerp(-.05,.0,z));for(let i=0;i<9;i++)glow(i*1100-600,300+500*(i%2),700,i%2?'#c9699a':'#6a3a9a',.25);
  cuon(-260,560,460,q*1.4);const LE=16;daiPhim(120,372,FW,LE,(i,w,h)=>khungDoi(min(7,i),w,h));cuon(120+FW*LE+620,560,900,q*.7,'#f3f0ff');glow(120+FW*10,560,1500,'#ffffff',.25*z);
  // hạt bắp chạy dọc cuộn phim xem hình
  const hx=lerp(lerp(560,3250,k),5600,z);hatBap(hx,250-40*abs(sin(s.t*7)),lerp(.85,1.7,z),{look:[.7,.5],open:.3+.3*z,smile:lerp(.8,-.1,z),mood:z,lf:[-34+26*sin(s.t*14),128],rf:[34-26*sin(s.t*14),128]});done();vignette(.35)},
// buồng máy nhìn ngang, bụi sáng chui VÀO ống kính → bức tường đã thấy ở cảnh luật → ống kính mở mống mắt
'may-quay'(s){const g0=s.at('It is going in')-.05,b=s.at('That was never')-.1,c=s.at('It is a camera')-.12;
  if(s.t<b){const k=smooth(s.t/2.4),v=smooth((s.t-g0)/.6);bg('#1c0a2a','#3a1238','#5a1f3a');camera(lerp(960,lerp(1040,1260,v),k),lerp(560,520,v),lerp(1.0,lerp(1.12,1.5,v),k),-.02);for(let i=0;i<13;i++)box(-300+i*200,-200,190,1100,i%2?'#331438':'#3a1840');box(-400,900,2900,500,'#1c0a20');box(-400,900,2900,14,'#6a3a5a');box(1660,-200,900,1100,'#4a1530');box(1660,220,900,520,'#c97a5a',10);box(1690,250,900,460,'#7a1a34');box(1690,250,900,30,'#4a0d22');glow(1980,480,560,'#ffcf9a',.8);
    const sang=(a)=>{g.save();fade(a);poly([[1120,430],[1120,530],[2700,1000],[2700,-60]],'#ffe7bd');g.restore()};sang(.34);
    may(720,490,1.22,{quay:s.t*1.4});// dòng bụi và mảnh hình trôi từ phải sang ống kính
    for(let i=0;i<46;i++){const u=frac(rand(i)+s.t*(.34+.16*rand(i*3))),x=lerp(2300,1115,u),sp=lerp(400,34,u),y=480+(rand(i*5)-.5)*2*sp;if(i%5===0)dia(x,y,lerp(110,14,u),['cam','hong','ngoc','vang','tim'][i%5],{rot:s.t*2+i});else{dot(x,y,lerp(9,3,u),'#fffbe6');line(x,y,x+lerp(60,16,u),y+(rand(i*5)-.5)*lerp(24,3,u),alpha('#fff2c0',.5),4)}}
    if(v>0)for(let i=0;i<3;i++){const u=frac(s.t*.9+i/3);g.save();fade(v*sin(u*PI));at(lerp(1800,1220,u),480);poly([[-46,0],[14,-46],[14,46]],'#ff5a6e');done();g.restore()}
    ban(330,1130,2.3,{look:[.9,-.6],open:.25+.3*v,smile:-.1,mood:.8,rh:[80,-90],lh:[-26,-30],hold(){hopBong(-34,6,.3)}});done();vignette(.42,'#08020e');return}
  if(s.t<c){const q=s.t-b,k=inOut((q-.35)/1.5);bg('#1c0410','#4a0d22','#7a1a34');camera(lerp(980,1000,k),lerp(540,100,k),lerp(1,3.1,k));tuongSau(smooth((q-.3)/.5));g.save();fade(.12);poly([[930,95],[990,95],[2100,1200],[-180,1200]],'#ffe7bd');g.restore();for(let i=0;i<22;i++){const u=frac(rand(i)+s.t*.4);dot(lerp(960+(rand(i*3)-.5)*1800,960,u),lerp(1100,95,u),lerp(6,2,u),'#fff6d5')}for(let i=0;i<8;i++)thienHa(80+i*262,640+5*sin(s.t*2+i),98,['cam','lam','ngoc','tim','vang','hong','bac','cam'][i],{mu:['kinh','chop','hoa','len','no','kinhtron','chuong','len'][i],look:[(960-80-i*262)/900,-1],open:.4,smile:.1,rot:s.t*.1+i,quang:.1});done();vignette(.4);return}
  const q=s.t-c,o=outBack(clamp(q/.6));bg('#0a0312','#1c0a2a','#3a1238');camera(960,540,lerp(1.35,1.05,smooth(q/2))+.02*q,.06*(1-smooth(q/1.4)));box(-100,-60,2120,1200,'#23635a',60);box(-100,-60,2120,150,'#3a8276');for(let i=0;i<8;i++)box(1560,560+i*46,260,22,'#143d38',8);box(110,150,250,120,'#143d38',20);dot(170,210,14,'#ffc857');dot(300,210,14,'#ffc857');
  dot(972,560,500,'#00000055');dot(960,540,490,'#d9942c');dot(960,540,462,'#ffd37a');dot(960,540,440,'#1a0f28');for(let i=0;i<48;i++){const a=i/48*TAU;line(960+cos(a)*404,540+sin(a)*404,960+cos(a)*434,540+sin(a)*434,'#5a4a6e',i%4?4:9)}dot(960,540,390,'#0d0820');
  // hình bạn phản chiếu trong kính
  g.save();g.beginPath();g.arc(960,540,372,0,TAU);g.clip();box(560,140,800,800,vgrad(140,940,'#123a5a','#2b6f9e','#c94a5a'));for(let i=0;i<7;i++)thienHa(650+i*105,790+30*sin(i),62,['cam','hong','ngoc','vang','tim','bac','lam'][i],{look:[0,-.8],open:.4,rot:s.t*.2+i,quang:0});ban(960,1330+8*sin(s.t*2),3.4,{look:[0,-.1],open:.55*o,smile:0,mood:.9,lh:[-96,-150-14*sin(s.t*6)],rh:[34,-34],hold(){hopBong(-34,6,.3)}});g.restore();mongMat(960,540,374,clamp(o)*(.96+.04*sin(s.t*3)));oval(800,350,120,56,'#ffffff55',-.75);oval(1130,770,60,24,'#ffffff33',-.75);ring(960,540,374,'#0a0416',14);
  const dn=.55+.45*sin(s.t*5);dot(1630,270,86,'#120716');dot(1630,270,64,mix('#7a1026','#ff2b43',dn));oval(1610,246,20,12,'#ffffff88',-.6);glow(1630,270,380,'#ff2b43',.7*dn);done();vignette(.35)},
// chạy ra ngoài, ngước nhìn tấm biển → ba áp phích rụng như lá
'bien-hieu'(s){const a=s.at('It has been')-.15,b=s.at('Those were not')-.1;if(s.t<a){const k=smooth(s.t/a);bg('#1d0a3a','#5a1450','#c23a55','#ff9a5c');stars({n:110,seed:7});camera(lerp(960,960,k),lerp(730,600,k),lerp(1.48,1.05,k),lerp(.05,-.03,k));smoothPts(blobPts(960,1330,1300,{n:18,amp:.04,seed:4,t:0,sy:.4}));fill('#6b2350');matTien(960,900,1.12,s,{b:1,e:0});const q=s.t;ban(lerp(960,1560,smooth(q/1.6)),lerp(890,1100,smooth(q/1.6)),lerp(.8,2.1,smooth(q/1.6)),{pose:q<1.55?'run':'stand',look:[q<1.7?.6:-.6,q<1.7?.1:-1],open:.35,smile:.1,mood:.8,lh:[-34,-34],hold(){hopBong(-40,6,.28)}});for(let i=0;i<8;i++){const u=clamp((q-.2-i*.17)/.9);if(u>0&&u<1)bongHoa(990+i*50-60*u,lerp(850,1060,smooth((.2+i*.17)/1.6))-120*sin(u*PI),14+i,i,u*6)}done();vignette(.35);return}
  if(s.t<b){// nhìn hất từ dưới: biển to, bóng đèn chạy
    const q=s.t-a,k=smooth(q/(b-a));bg('#1d0a3a','#5a1450','#8a2450');stars({n:120,seed:9});camera(lerp(1010,930,k),lerp(560,520,k),lerp(1,1.09,k),lerp(-.05,.02,k));matTien(960,1175,1.86,s,{b:1,e:0});const c=s.hit('Coming soon');if(c>0)glow(960,900,700,'#fff2cf',.45*exp(-c*1.5));ban(400,1640,3.4,{look:[.5,-1],open:.2+.35*smooth(c*3),smile:.1,mood:.9,lh:[-40,-60],rh:[60,-90]});for(let i=0;i<8;i++){const u=s.t*1.1+i*.8;dot(960+cos(u)*(300+i*60),800+sin(u*1.7)*130,7,'#ffe9a0')}done();vignette(.35);return}
  const q=s.t-b,L=s.at('three trailers')-b;bg('#1d0a3a','#5a1450','#c23a55','#ff9a5c');stars({n:150,seed:12});camera(960,540,lerp(1.12,1,smooth(q/2)),.02*sin(q));smoothPts(blobPts(1420,1160,520,{n:16,amp:.05,seed:4,t:0,sy:.4}));fill('#6b2350');matTien(1420,985,.5,s,{b:0,e:0,bien:''});for(let i=0;i<3;i++)rock([200,1800,960][i],[930,240,1040][i],[110,70,80][i],{c:'#5a1c48',seed:i+3,rot:s.t*.1*(i+1)});
  for(let i=0;i<3;i++){const u=clamp((q-i*.28)/.8),e=outCubic(u),w=q*1.3+i*2,X=lerp(1420+(i-1)*90,430+i*460,e)-40*max(0,q-1.2)*(i-1+.2),Y=lerp(900,[430,560,400][i],e)+70*sin(w)-30*max(0,q-1.5);if(u>0)apPhich(i,X,Y,lerp(40,290,e),{rot:.32*sin(w+.8)+(1-e)*4,ten:0})}
  for(let i=0;i<26;i++){const u=frac(rand(i)+s.t*.28);at(2100-u*2400,1100*rand(i*3)+80*sin(s.t+i),s.t*2+i);box(-12,-7,24,14,['#ffc857','#ff8a5c','#fff4e2'][i%3],3);done()}
  ban(150,1240,2.5,{look:[.8,-.8],open:.4,smile:.7,mood:.6,rh:[100,-180-10*sin(s.t*7)],lh:[-40,-40]});done();vignette(.3)},
// ba bản của cùng một cảnh nhập làm một
'mot-phim'(s){const a=s.at('and it is still')-.1,b=s.at('That is why')-.1,c=s.at('It is the newest')-.1,o={gio:.15+.1*sin(s.t)};
  if(s.t<b){const m=inOut((s.t-.35)/(a-.1)),r=smooth((s.t-a+.1)/.8);nenDoi('that',{gio:o.gio,ve:TROIDEM,co:1,hang:1});if(m<1)['cam','hong','lam'].forEach((k,i)=>{const L=i*640,R=L+640,cx=lerp(0,[-1,0,1][i]*760,m),thu=i===1?m:0;g.save();g.beginPath();const x0=L+cx+thu*320,x1=R+cx-thu*320;poly2([[x0+50,0],[x1+50,0],[x1-50,H],[x0-50,H]]);g.clip();nenDoi(k,{gio:o.gio,co:1,hang:1});g.restore();line(x0+50,0,x0-50,H,'#fff4e2',16);line(x1+50,0,x1-50,H,'#fff4e2',16)});if(r>0)khungNgam(r);vignette(.3);return}
  if(s.t<c){// ba bản lần lượt, đúng cùng một khung
    const q=(s.t-b)/(c-b)*3,i=clamp(floor(q),0,2),f=q-i,K=['cam','hong','lam'],e=smooth(f/.28);const ve=(k)=>{at(960,540,0,.9);g.translate(-960,-540);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();nenDoi(k,{gio:o.gio,co:1,hang:1});g.restore();done()};bg('#120716');const dy=H*1.0;at(0,-dy*e);if(i>0&&e<1)ve(K[i-1]);done();at(0,i>0?dy*(1-e):0);ve(K[i]);done();for(let j=-1;j<12;j++){const y=j*110-frac(s.t*2)*110*(e<1?1:.0)-((i*47)%110);for(const x of[22,W-74])box(x,y,52,60,'#ffeccb',12)}return}
  const q=s.t-c,k=smooth(q/2.6);camera(lerp(930,1150,k),lerp(600,650,k),lerp(1.12,1.75,k));ngonDoi('that',{gio:o.gio,ve(){TROIDEM();for(let i=0;i<14;i++)glow(200+i*130+30*sin(s.t+i),900+60*sin(s.t*1.4+i*2),16,'#d8ff9a',.6)}});done();khungNgam(1);vignette(.35)},
// đồi, nhà, ô cửa sổ; người trong cửa sổ quay lại
'cua-so'(s){const h=s.at('The house')-.1,w=s.at('One lit')-.1,t=s.at('It is tonight')-.1,m=s.at('And the one')-.15,u=s.at('is you')-.2;
  if(s.t<t){const p=s.t<h?0:s.t<w?1:2,q=s.t-[0,h,w][p],V=[[860,520,1.0,-.0],[1130,560,1.9,.02],[CUA[0],CUA[1],4.6,-.02]][p];camera(V[0]+18*q,V[1]-10*q,V[2]*(1+.05*q),V[3]);ngonDoi('that',{gio:.15,ve:TROIDEM,nhaO:{quay:0}});done();vignette(.4,'#05051c');return}
  if(s.t<m){// đêm nay: trời đầy sao trên mái nhà
    const q=s.t-t,k=smooth(q/(m-t));bg('#070b2c','#141c5c','#3a3490','#8a5aa8');camera(960,lerp(640,460,k),1.06,.02);stars({n:320,seed:5});g.save();g.translate(960,340);g.rotate(-.42);for(let i=0;i<5;i++)oval(0,0,1500,220-i*40,'#cfc4ff12');for(let i=0;i<160;i++)dot((rand(i)-.5)*2700,(rand(i*3)-.5)*220*(rand(i*7)),1.5+3*rand(i*5),'#fff6e0');g.restore();const v=frac(q*.55);line(1500-v*900,100+v*340,1500-v*900+150,100+v*340-56,alpha('#ffffff',sin(v*PI)),6);hills(980,'#141d52',{amp:40,seed:3});poly([[-200,1300],[-200,1060],[600,990],[1300,980],[2200,1070],[2200,1300]],'#0c1638');nha(1000,992,.78,{p:{},quay:0});done();vignette(.3,'#05051c');return}
  // sát ô cửa sổ, người quay lại nhìn ta
  const q=s.t-m,k=smooth(q/2.4),r=smooth((s.t-u)/.45);bg('#2a1746');camera(lerp(900,960,k),lerp(560,530,k),lerp(1.0,1.13,k),.01);box(-200,-200,2400,1500,'#6a4a6e');for(let i=0;i<9;i++)box(-200,i*160-60,2400,8,'#573a5e');box(330,60,1260,900,'#6b3a3a',20);box(376,104,1168,812,vgrad(104,916,'#ffe08a','#ffb85a'));clip(()=>g.rect(376,104,1168,812),()=>{box(1130,200,230,300,'#c97a3a',10);box(1150,220,190,260,'#fff0c4',6);dia(1245,350,80,'tim',{rot:s.t*.2});line(620,104,620,230,'#7b4a14',8);path('M530 320Q620 190 710 320Z','#e23a4e');glow(620,340,340,'#fff6c9',.8);box(420,700,230,240,'#a8323f',20);for(let i=0;i<4;i++)box(450+i*44,560+(i%2)*20,34,140,['#2aa79b','#e0605a','#5a6ae0','#ffc857'][i],4);
    ban(960,1300,3.7,{dir:r<.5?-1:1,look:[lerp(-.9,0,r)*(r<.5?-1:1),lerp(-.6,0,r)],smile:lerp(.2,1,r),open:.35*r,mood:.2,lh:r>.5?[-110,-140+22*sin(s.t*8)]:[-34,-34],rh:[34,-30],hold(){hopBong(-30,10,.32)}})});box(944,104,26,812*(1-r)*0,'#6b3a3a');for(const d of[-1,1]){path(`M${960+d*600} 90Q${960+d*(470-20*sin(s.t))} 400 ${960+d*590} 700L${960+d*640} 700V90Z`,'#e8425a');path(`M${960+d*600} 90Q${960+d*540} 400 ${960+d*620} 700L${960+d*640} 700V90Z`,'#a82a44')}box(290,930,1340,46,'#8a5050',12);box(340,976,1240,90,'#a8323f',10);for(let i=0;i<14;i++){dot(380+i*92,972+8*(i%2),30,i%2?'#ffb3c4':'#ff6f7f');dot(424+i*92,990,20,'#3f8f6a')}done();vignette(.35,'#1a0a2a')},
// con đường phim tới chân trời; chỉ khung đầu tiên là có màu
'giay-dau'(s){const a=s.at('If the whole')-.1,e=s.at('everything so far')-.1;const mau=k=>k<=0?mix('#ffb52e','#ffd65c',.5+.5*sin(s.t*2)):mix('#e8e0ff','#8a78d8',clamp(k/26));const troi=()=>{bg('#0b0a30','#241a6e','#6a3fa8','#f08aa0');stars({n:170,seed:17})};
  if(s.t<a){const k=smooth(s.t/a);troi();camera(lerp(1010,940,k),lerp(520,560,k),lerp(1.35,1.15,k),-.03);hills(930,'#1c1850',{amp:40,seed:3});ban(620,1180,2.9,{look:[.8,-.8],open:.35,smile:-.2,mood:.9,rh:[34,-30],lh:[-100,-130+14*sin(s.t*5)],hold(){hopBong(-36,6,.32)}});done();at(0,0);for(let i=0;i<9;i++){const X=1020+i*130-s.t*70,Y=560-i*68;at(X,Y,-.48,.5+.09*i);box(-160,-110,320,220,'#1c0f22');box(-140,-76,280,152,i?'#e8e0ff':'#ffc857');for(let j=0;j<4;j++)for(const d of[-1,1])box(-140+j*74,d*92-10,42,20,'#ffeccb',5);done()}done();vignette(.35);return}
  const f=s.t<e,q=s.t-(f?a:e),D=e-a,Z=f?lerp(0,30,smooth(q/D)):0,k=smooth(q/2.6);troi();for(let i=0;i<5;i++)dia(180+i*400,180+70*sin(i*2),[80,50,96,56,74][i],['lam','cam','tim','ngoc','hong'][i],{rot:s.t*.2+i,a:.85});
  if(f)camera(960+60*sin(q*.9),540,1.04,.07*sin(q*1.1));else camera(lerp(960,960,k),lerp(640,560,k),lerp(1.35,1,k),0);const o={cx:960,cy:420,cao:f?.75:.95,f:760,x:0,z:f?Z-1:-1.05};poly([[-600,424],[2500,424],[2500,1500],[-600,1500]],'#1a1450');for(let i=0;i<9;i++)oval(960+(i-4)*420,430,300,26+10*sin(i*3),'#2a2070');duongPhim(o,f?floor(Z):0,(f?floor(Z):0)+32,mau);
  if(!f){const p=chieu(0,1.35,o);glow(p[0],p[1],520,'#ffd65c',.6);ban(p[0]-10,p[1]+20,1.6,{look:[.4,-.9],open:.25,smile:.6,mood:.5,lh:[-100,-140+10*sin(s.t*4)],rh:[34,-30],hold(){hopBong(-34,6,.3)}})}else hatBap(960+140*sin(q*2),800-60*abs(sin(q*6)),.9,{look:[0,-.8],smile:.7,open:.3,lf:[-34+26*sin(s.t*16),128],rf:[34-26*sin(s.t*16),128],khan:'#e8425a'});
  done();const p1=bump(s.t,s.at('two hour')-.1,s.at('two hour')+.3,e-.4,e-.1),p2=s.on('first second',.4,.1);if(p1>0)tag(960,190,'2 hours',{p:p1,size:120,b:'#e0605a'});if(p2>0)tag(1430,800,'1 second',{p:p2,size:110,b:'#e0605a'});vignette(.35,'#080420')},
// từng khung phim chạy lên: sao, biển, bài hát, rồi khung mở màn
'mot-giay'(s){const B=[0,s.at('Every ocean')-.25,s.at('Every song')-.25,s.at('You did not')-.25,s.at('You came in')-.2];let n=0;for(let i=1;i<5;i++)if(s.t>=B[i])n=i;const q=s.t-B[n],e=n?inOut(q/.5):1;
  const V=[()=>{bg('#070b2c','#1c2a78','#5a3f9c','#e08a9a');stars({n:300,seed:41});const k=1+.03*s.t;at(1180,360,-.3,k);dia(0,0,420,'hong',{rot:s.t*.12,sy:.5});done();for(let i=0;i<7;i++){const x=200+i*240,y=170+150*rand(i*3);spark(x,y,34+12*sin(s.t*3+i),'#fff6d5',s.t*.3+i)}hills(900,'#141d52',{amp:60,seed:3});hills(980,'#0c1638',{amp:40,seed:8});for(let i=0;i<4;i++)folk(i+2,330+i*120,1010+10*(i%2),1.0+.15*(i%2),{look:[.7,-1],rh:i===2?[70,-190]:[34,-10],open:.3,smile:.8})},
   ()=>{const t=s.t-B[1];bg('#7fe0e8','#2aa0c8','#0f5a9a','#0a2f6a');lightShafts({});for(let i=0;i<9;i++)fish(300+i*190+40*sin(s.t+i),260+90*(i%4)+20*sin(s.t*2+i),.6,{});bubbles(26,{});caVoi(1000-60*t,600-30*t,1.5);caVoi(1500-90*t,860-20*t,.55);path('M-60 1140Q200 930 480 1010Q800 920 1100 1030Q1500 930 2000 1020V1200H-60Z','#0a2450')},
   ()=>{bg('#2a1046','#7a1f5a','#e0605a','#ffb86a');for(let r=0;r<2;r++){curve(-60,150+r*110,960,430+r*70,1980,130+r*110,'#3a1238',6);for(let i=1;i<12;i++){const u=i/12,p=quad([-60,150+r*110],[960,430+r*70],[1980,130+r*110],u);glow(p[0],p[1]+30,90,['#ffd65c','#ff8a9a','#8fe8ff'][i%3],.6);oval(p[0],p[1]+34,24,32,['#ffd65c','#ff8a9a','#8fe8ff'][i%3])}}for(let i=0;i<9;i++)folk(i,90+i*225,1130,1.75,{look:[(4-i)*.2,-.5],open:.5*abs(sin(s.t*7+i)),smile:.9,lh:[-60,-150-30*sin(s.t*6+i)],rh:[60,-150+30*sin(s.t*6+i)]});ban(960,890,2.2,{look:[.2,-.2],open:.35+.35*abs(sin(s.t*7)),smile:.9,lean:.05*sin(s.t*7),lh:[-88,-44],rh:[26+12*sin(s.t*14),-24],hold(){}});at(980,640,-.35+.05*sin(s.t*7),1.15);box(-250,-14,210,28,'#7b4a14',6);box(-290,-22,52,44,'#5a3010',8);dot(20,0,80,'#d9762c');dot(-50,0,62,'#d9762c');dot(20,0,64,'#f0a05a');dot(-20,0,26,'#3a1a10');for(let i=0;i<4;i++)line(-270,-9+i*6,60,-9+i*6,'#fff4e2',2);done();for(let i=0;i<8;i++){const u=frac(rand(i)+s.t*.35),x=960+(rand(i*3)-.5)*1300,y=760-u*640;g.save();fade(sin(u*PI));at(x+30*sin(s.t*3+i),y,.2*sin(s.t*3+i),1.3);oval(0,0,20,15,'#fff6d5',-.3);line(17,-4,17,-70,'#fff6d5',7);path('M17-70Q50-60 44-26Q38-46 17-46Z','#fff6d5');done();g.restore()}},
   ()=>{// cả rạp cúi xuống nhìn đồng hồ, không ai về: màn hình tối kết, bạn quay lưng
     const t=s.t-B[3],k=smooth(t/2);camera(lerp(860,960,k),540,lerp(1.25,1.08,k),-.02);bg('#1c0410','#4a0d22','#7a1a34');for(let i=0;i<14;i++)box(i*150-60,-100,74,900,i%2?'#5a1028':'#6b1532');const c=1-smooth((t-.5)/.8);box(1200,150,420,650,'#120716',14);box(1222,172,376,628,vgrad(172,800,'#0a0416','#1c1030'));if(c<1){poly([[1222,172],[lerp(1222,1598,1-c),lerp(130,172,1-c)],[lerp(1222,1598,1-c),lerp(860,800,1-c)],[1222,800]],'#8a3a2a');dot(lerp(1240,1560,1-c),500,14,'#ffc857')}box(-100,800,2200,500,'#3b0a22');ban(800,1040,3,{look:[lerp(.9,-.2,k),lerp(0,-.3,k)],smile:lerp(-.3,.8,k),mood:.5,rh:[lerp(150,40,k),lerp(-60,-34,k)],lh:[-34,-34],hold(){hopBong(-36,6,.32)}});done()},
   ()=>{const t=s.t-B[4],k=smooth(t/2.4);camera(960,lerp(620,520,k),lerp(1.3,1.02,k));bg('#1c2a78','#a83f7a','#ff9a5c','#ffe9a0');stars({n:80,seed:4,a:.6*(1-k)});const Y=lerp(860,520,k);rays(960,Y,{});glow(960,Y,900,'#fff2c0',.9);dot(960,Y,200,'#fff6d5');for(let i=0;i<8;i++){const u=frac(i/8+s.t*.1),x=-200+u*2400,f=20*sin(s.t*8+i);curve(x-40,300+50*sin(i*3)-f,x-14,290+50*sin(i*3),x,300+50*sin(i*3),'#7a2a5a',8);curve(x,300+50*sin(i*3),x+14,290+50*sin(i*3),x+40,300+50*sin(i*3)-f,'#7a2a5a',8)}hills(830,'#a83f6a',{amp:50,seed:3});hills(920,'#6a2458',{amp:46,seed:8});poly([[-200,1300],[-200,1060],[960,960],[2200,1060],[2200,1300]],'#3a1444');ban(960,990,1.9,{look:[0,-.4],smile:1,open:.4,lh:[-100,-190+12*sin(s.t*6)],rh:[34,-30],hold(){hopBong(-36,6,.3)}});for(let i=0;i<4;i++)thienHa([330,600,1330,1610][i],[930,900,900,940][i]+8*sin(s.t*3+i),[100,74,80,110][i],['cam','lam','ngoc','hong'][i],{mu:['chop','len','no','hoa'][i],look:[(1.5-i)*.4,-.4],smile:1,open:.3,rot:s.t*.2+i});done()}];
  const khung=(i,dy)=>{g.save();g.translate(0,dy);g.save();g.beginPath();g.rect(120,34,1680,1012);g.clip();V[i]();g.restore();g.restore()};bg('#120716');const KH=1080;if(n&&e<1){khung(n-1,-KH*e);khung(n,KH*(1-e))}else khung(n,0);const ch=(n+(n?e:1))*KH;for(const x of[34,1826])for(let j=-1;j<11;j++)box(x,j*120+24-(ch+s.t*14)%120,60,70,'#ffeccb',14);vignette(.25)},
// đáy hộp, một hạt chưa nở. im. rồi nổ thành cả bầu trời
'hat-cuoi'(s){const L=s.at('Listen'),P=min(L+1.75,s.d-1.75),r=clamp((s.t-P+.75)/.75),q=s.t-P;if(q<0){const k=smooth(s.t/(L+.2)),im=s.t>L+.35&&r<=0;bg('#2a0a18','#5a1224','#3a0c1c');camera(lerp(900,960,k),lerp(470,585,k),lerp(1.0,1.62,k),lerp(.05,0,k));
    // lòng hộp: bốn vách sọc chụm xuống đáy
    const T0=[[-200,-300],[2120,-300],[2120,1380],[-200,1380]],D=[[560,430],[1360,430],[1480,860],[440,860]];for(let i=0;i<4;i++){const a=T0[i],b=T0[(i+1)%4],c=D[(i+1)%4],d=D[i];for(let j=0;j<8;j++){const u=j/8,v=(j+1)/8;poly([[lerp(a[0],b[0],u),lerp(a[1],b[1],u)],[lerp(a[0],b[0],v),lerp(a[1],b[1],v)],[lerp(d[0],c[0],v),lerp(d[1],c[1],v)],[lerp(d[0],c[0],u),lerp(d[1],c[1],u)]],j%2?['#c94a5a','#a8303f','#c94a5a','#9a2838'][i]:['#f0dcc4','#d9bfa4','#f0dcc4','#c9ab90'][i])}}poly(D,'#e6cfae');poly([D[0],D[1],[1330,480],[590,480]],'#c9ab90');glow(960,640,620,'#ffe9a0',.55);g.save();fade(.18);poly([[760,-300],[1160,-300],[1330,860],[590,860]],'#fff6d5');g.restore();
    for(let i=0;i<15;i++){const a=rand(i)*TAU,d=250+110*rand(i*3);bongHoa(960+cos(a)*d*1.15,690+sin(a)*d*.42,13+9*rand(i*5),i)}for(let i=0;i<24;i++)dot(620+rand(i)*680,520+rand(i*3)*300,4,'#ffffff');
    if(!im)for(let i=0;i<12;i++){const u=frac(rand(i)+s.t*.12);g.save();fade(.7*sin(u*PI)*(s.t>L?max(0,1-(s.t-L)*3):1));dot(700+rand(i*3)*520,100+u*560,5,'#fff6d5');g.restore()}
    const tr=r>0?(5+13*r)*sin(s.t*46):0;oval(960,752,96,20,'#7a4a3a66');glow(960,650,260+240*r,'#ffb52e',.35+.6*r);hatBap(960+tr,654-10*r,.98+.13*r,{chan:0,lh:[-78,60],rh:s.t>s.at('one kernel')&&s.t<s.at('one kernel')+1.7?[98,-60+22*sin(s.t*11)]:[78,60],rot:s.t<L?.05*sin(s.t*2.2):0,look:r>0?[0,-.6]:s.t<1.3?[-.7,-.3]:s.t<2.4?[.7,-.3]:[0,s.t<L?.1:-.2],shut:r>0?.0:(s.t>L+.5&&s.t<L+.95?1:undefined),smile:r>.3?.8:.25,open:r*.7,mood:r>0?.6:.3,do:.55*r,phong:.9*r,gian:r});done();vignette(.5,'#12030a');return}
  // nở: bỏng thành thiên hà, bay lên trời trên ngọn đồi
  const u=outCubic(q/1.5);bg('#070b2c','#141c5c','#3a3490','#c0709a');stars({n:260,seed:5});const no=outBack(clamp(q/.35)),X=960,Y=lerp(600,360,u),R=lerp(700,330,u)*no;
  g.save();fade(smooth((q-.25)/.7));at(0,lerp(420,0,u));hills(880,'#1c2566',{amp:46,seed:3});poly([[-200,1300],[-200,1010],[500,960],[1350,930],[2200,1010],[2200,1300]],'#0c1638');nha(1330,948,.62,{});at(400,985,0,.44);matTien(0,0,1,s,{b:1,e:0,bien:'NOW SHOWING'});done();done();g.restore();
  glow(X,Y,R*2.6,'#ffd98a',.75);at(X,Y,-.22,1,.66);g.rotate(s.t*.4);dia(0,0,R*2.1,'vang',{sy:1,rot:.5});for(let v=0;v<3;v++)for(let j=0;j<2;j++)for(let i=0;i<26;i++){const k=i/26,id=i+j*30+v*80,a=j*PI+k*3.9+(rand(id)-.5)*.42,d=R*(.42+1.45*k)*(1+(rand(id*3)-.5)*.2);bongHoa(cos(a)*d,sin(a)*d,R*lerp(.17,.05,k)*(.65+.6*rand(id*5)),id,k*5)}for(let i=0;i<110;i++){const a=rand(i)*TAU,d=R*(.3+1.9*rand(i*3));dot(cos(a)*d,sin(a)*d,2+4*rand(i*5),'#fff6d5')}done();bongHoa(X,Y,R*.5,3,.1*sin(s.t));eyes(X-R*.02,Y-R*.06,R*.09,{gap:2.7,look:[0,.1],bc:'#5a2a10',iris:'#3b1408'});mouth(X,Y+R*.14,R*.18,{smile:1,open:.5,c:'#5a1a10'});
  for(let i=0;i<20;i++){const a=i/20*TAU+rand(i),d=outCubic(q/1.8)*(700+500*rand(i*3));bongHoa(X+cos(a)*d,Y+sin(a)*d+90*q*q,20*(1-clamp(q/2.2)*.6),i,q*4+i)}if(q<.22){g.save();fade(.8*(1-q/.22));box(0,0,W,H,'#fff6d5');g.restore()}vignette(.3,'#05051c')},
});

})();
