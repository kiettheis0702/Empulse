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
// ===== BẢNG MÀU: đồng, ngọc, đỏ san hô
const DONG='#f28b3b',DONG2='#a8431c',DONG3='#ffca86',NGOC='#1db997',NGOC2='#0d7a78',NGOC3='#0a4657',NGOC4='#93f5d6',SAN='#ff5a52',SAN2='#c92c47',SAN3='#7c1641',SAN4='#ffa48f',KEM='#fff0cf',VANG='#ffd04d',MAN='#431650',MAN2='#260a35',CAM='#ff9d3c',TIMK='#8f6bff';
const NHIEU=[SAN,'#ffb03a','#7a6cf0','#22c1a4','#ff7fa8','#3f9be8'];
// lấy mẫu an toàn (không âm)
const lay=(a,i)=>a[max(0,floor(i))%a.length];
// ---------- ĐỒNG XU (nhân vật chính). Tâm mặt xu ở (x,y), bán kính 100*s, chân ở y+172*s.
// b = số hạt trên đầu (3 mới, 2 đã tiêu) · sh = độ bóng 0..1 · turn = xoay quanh trục đứng
function hatXu(i,{t=T,seed=0,ng=0}={}){let x=2,y=-96,a=-PI/2+.16+ng;const q=.07*sin(t*2.4+seed)+ng*.35;for(let k=0;k<=i;k++){const L=k?52:30;x+=cos(a)*L;y+=sin(a)*L;a+=.24+q}return[x,y]}
function xu(x,y,s=1,o={}){
  const {b=3,sh=1,look=[0,0],smile=.6,open=0,mood=0,lid=0,rot=0,turn=0,pose='stand',t=T,dir=1,lh,rh,chan=1,tay=1,seed=0,shut,bong=false,ng=0,lung=0,rang=0,khoe=0}=o;
  const mx=o.c||DONG,A=mix('#8b8d80',mx,sh),B=mix('#4f524c',o.c?dark(mx,.42):DONG2,sh),C=mix('#b4b7a6',o.c?lite(mx,.5):DONG3,sh),D=mix('#73776b',o.c?dark(mx,.12):'#df6c27',sh),chi='#5b2147',kx=cos(turn);
  at(x,y,rot,s*dir,s);if(bong)softShadow(0,174,96,17,.4);
  const w=t*TAU*1.9;
  if(chan)for(const d of[-1,1]){let fx=d*36,fy=158;if(pose==='run'){const q=w+(d>0?PI:0);fx=6+62*cos(q);fy=158-max(0,sin(q))*50}else if(pose==='sit'){fx=d*34+52;fy=104}else if(pose==='fall'){fx=d*52+12*sin(t*9+d);fy=136+16*sin(t*11+d*2)}
    limb(d*34,74,fx,fy,46,50,pose==='sit'?1:-1,d>0?chi:dark(chi,.2),17);path(`M${fx-15} ${fy-14}h26q22 6 26 20q0 8-8 8h-44q-8 0-8-10z`,d>0?NGOC2:NGOC)}
  const L=lh||(pose==='run'?[-120-34*cos(w),30+30*sin(w)]:pose==='fall'?[-150,-60+24*sin(t*10)]:[-124,78+5*sin(t*2.2+seed)]),R=rh||(pose==='run'?[120+34*cos(w),30-30*sin(w)]:pose==='fall'?[150,-70+24*sin(t*10+2)]:[124,78+5*sin(t*2.2+1+seed)]);
  let HL,HR;if(tay){HL=limb(-78*max(.4,kx),26,L[0],L[1],60,62,1,dark(chi,.2),16);if(!rh||R[0]>60)HR=limb(78*max(.4,kx),26,R[0],R[1],60,62,-1,chi,16)}
  // hạt trên đầu
  if(b>0){g.beginPath();g.moveTo(2*kx,-90);for(let i=0;i<b;i++){const p=hatXu(i,{t,seed,ng});g.lineTo(p[0]*(kx<0?-1:1),p[1])}pen(B,15);if(sh>.6&&b>2){const p=hatXu(b-1,{t,seed,ng});glow(p[0],p[1],92,'#ffb36b',.55*sh)}
    for(let i=0;i<b;i++){const p=hatXu(i,{t,seed,ng}),X=p[0]*(kx<0?-1:1),kh=khoe>i?outBack(khoe-i):0,r=29+7*kh,c=mix('#9a7276',SAN,.25+.75*sh);if(kh>0)glow(X,p[1],r*2.4,VANG,.7*kh);dot(X+3,p[1]+4,r,dark(c,.42));dot(X,p[1],r,c);dot(X-3,p[1]-4,r*.72,lite(c,.16));shine(X,p[1],r,.75)}}
  // mặt xu: cạnh dày, vành, lòng
  g.save();g.scale(max(.12,abs(kx)),1);const ex=9+16*abs(sin(turn));dot(ex,7,100,dark(B,.25));g.save();g.setLineDash([7,8]);g.lineCap='butt';ring(ex,7,94,alpha(C,.55),11,-1.2,1.9);g.restore();
  dot(0,0,100,A);clip(()=>g.arc(0,0,100,0,TAU),()=>{dot(16,22,104,alpha(B,.35));dot(-10,-12,100,A)});ring(0,0,93,C,8,2.5,5.6);ring(0,0,93,B,6,-.5,2.3);dot(0,0,80,D);dot(-3,-4,77,mix(A,C,.18));
  for(let i=0;i<18;i++){const a=i/18*TAU+.17;dot(cos(a)*87,sin(a)*87,3.2,i>4&&i<13?C:B)}
  if(sh<.6){for(const[p,q,r]of[[-52,44,17],[50,-46,13],[34,62,11],[-64,-24,9]]){g.save();fade((.6-sh)*1.5);dot(p,q,r,'#4f9c84');dot(p-3,q-3,r*.55,'#6fbd9f');g.restore()}}
  clip(()=>g.arc(0,0,96,0,TAU),()=>{const q=frac(t*.16+seed*.37)*3.2-1.1;g.save();fade(.34*sh);poly([[q*150-34,-110],[q*150+18,-110],[q*150-62,110],[q*150-114,110]],'#fff6dc');poly([[q*150+30,-110],[q*150+42,-110],[q*150-38,110],[q*150-50,110]],'#fff6dc');g.restore()});
  if(lung||kx<0){ring(0,0,44,B,7);for(let i=0;i<3;i++){const a=i/3*TAU-PI/2;dot(cos(a)*24,sin(a)*24,9,C)}line(-24,60,24,60,B,7)}
  else{oval(-52,18,12,8,alpha(SAN,.38*sh+.08));oval(52,18,12,8,alpha(SAN,.38*sh+.08));eyes(0,-14,21,{gap:2.55,look,mood,lid,lidc:mix(A,B,.35),seed,shut,bc:MAN2});mouth(0,30,40,{smile,open,c:MAN2});
    if(rang)for(let i=0;i<4;i++)oval(66+7*sin(i*1.2),-44+i*19,8,8,B)}
  g.restore();
  if(tay){if(HL)dot(HL[0],HL[1],16,KEM);if(HR)dot(HR[0],HR[1],16,KEM);else if(rh){const h=limb(78*max(.4,kx),26,R[0],R[1],60,62,-1,chi,16);dot(h[0],h[1],16,KEM)}}
  done();return{L:HL,R:HR}}
// xu nhỏ vẽ sẵn, dùng cho đám đông. r = bán kính, kx = độ xoay ngang
function xn(x,y,r,b=3,sh=1,rot=0,kx=1,mat=1){const q=sh>.75?1:sh>.3?.5:0,k=r/100,d=layer(`xn${b}${q}${mat}`,250,400,()=>{at(112,290,0,1);xu(0,0,1,{b,sh:q,chan:0,tay:0,t:1.3,shut:q?0:.45,lung:!mat,smile:q?.6:-.4,mood:q?0:.8});done()});at(x,y,rot,k*(abs(kx)<.1?.1:kx),k);g.drawImage(d,-112,-290);done()}
// ---------- BÀN TAY ENZYME: hai ngón chụm tại (0,0) khi mo=0, cánh tay đi về hướng +x
function tayEn(x,y,s=1,rot=0,o={}){const {mo=0,c=SAN,dai=1500}=o,c2=dark(c,.3),c3=lite(c,.25);at(x,y,rot,s);
  const ngon=(d,cc)=>{const tx=6,ty=d*(20+mo*78),kx=120+mo*20,ky=d*(112+mo*46);g.beginPath();g.moveTo(290,d*36);g.quadraticCurveTo(kx+90,ky*1.25,kx,ky);g.quadraticCurveTo(kx-60,ky*.92,tx,ty);pen(dark(cc,.28),88);g.beginPath();g.moveTo(290,d*36-6);g.quadraticCurveTo(kx+90,ky*1.25-7,kx,ky-7);g.quadraticCurveTo(kx-60,ky*.92-7,tx,ty-5);pen(cc,70);for(const p of[.25,.62]){const q=quad([290,d*36],[kx+60,ky*1.3],[kx-30,ky*.9],p);curve(q[0]-16,q[1]-24*d,q[0],q[1]-34*d,q[0]+18,q[1]-28*d,alpha(c3,.8),8)}dot(tx+4,ty-6,20,c3)};
  ngon(1,c2);
  g.beginPath();g.moveTo(330,-105);g.bezierCurveTo(600,-150,dai*.7,-90,dai,-120);g.lineTo(dai,140);g.bezierCurveTo(dai*.7,110,600,150,330,110);g.closePath();fill(c2);
  g.beginPath();g.moveTo(330,-112);g.bezierCurveTo(600,-158,dai*.7,-98,dai,-128);g.lineTo(dai,70);g.bezierCurveTo(dai*.7,50,600,96,330,60);g.closePath();fill(c);
  for(let i=0;i<9;i++)dot(470+i*110,-40+42*sin(i*2.3),30+12*rand(i),i%2?alpha(c3,.5):alpha(c2,.55));
  dot(336,6,128,c2);dot(330,-4,118,c);dot(296,-44,52,alpha(c3,.7));dot(380,44,34,alpha(c2,.6));ngon(-1,c);done()}
// ---------- DÂN PROTEIN: chân ở (x,y). Sáu dáng
const DANG=['M-60-40C-96-150-46-224 20-208C82-192 92-110 58-66C40-26-42-8-60-40Z','M-80-50C-92-120-40-130-38-182C-36-228 40-228 42-182C44-130 92-120 80-50C60-10-60-10-80-50Z','M-70-60C-104-110-50-140-62-172C-66-218 0-232 10-192C40-228 92-192 64-150C104-110 82-40 40-36C0-20-50-20-70-60Z','M-46-30C-62-120-52-250 0-256C52-250 62-120 46-30C20-14-20-14-46-30Z','M-100-50C-112-130-50-162 0-160C50-162 112-130 100-50C70-10-70-10-100-50Z','M-76-44C-112-90-82-142-50-142C-62-204-10-228 10-192C50-218 82-172 58-142C104-130 102-70 74-44C40-10-40-10-76-44Z'],DMAT=[-140,-168,-118,-192,-98,-108];
function dan(i,x,y,s=1,o={}){const k=(o.k??i)%6,{c=NHIEU[(i*5+3)%6],look=[.3,0],smile=.6,open=0,mood=0,t=T,dir=1,di=0,lh,rh,rot=0,tay=1,shut,lid=0,mu}=o,w=t*TAU*1.5+i,y0=di?-abs(sin(w))*7:0,no=1+.018*sin(t*2.6+i*1.7);
  at(x,y,rot,s*dir,s);softShadow(0,4,84,14,.32);for(const d of[-1,1]){const q=w+(d>0?PI:0),fx=d*26+(di?26*cos(q):0),fy=di?-max(0,sin(q))*18:0;line(d*24,-34,fx,fy-6,dark(c,.45),17);oval(fx+7,fy-3,20,10,dark(c,.62))}
  const L=lh||[-96,-74+6*sin(t*2+i)],R=rh||[96,-74+6*sin(t*2+i+1)];let q1;if(tay){q1=limb(-52,-92,L[0],L[1],58,58,1,dark(c,.36),19);dot(q1[0],q1[1],14,dark(c,.2))}
  g.save();g.translate(0,y0);g.scale(1/no,no);path(DANG[k],c);clip(()=>g.rect(-140,-280,280,290),()=>{g.save();g.clip(P(DANG[k]));g.save();g.translate(26,20);path(DANG[k],alpha(dark(c,.4),.42));g.restore();g.save();g.translate(-20,-14);path(DANG[k],alpha(c,.95));g.restore();g.save();fade(.4);oval(-30,DMAT[k]-52,26,12,lite(c,.7),-.5);g.restore();for(let j=0;j<5;j++)dot(-60+rand(i+j)*120,-36-rand(i*3+j)*50,5+6*rand(j+i),alpha(dark(c,.35),.45));g.restore()});
  eyes(4,DMAT[k],15,{gap:2.5,look,mood,lid,lidc:dark(c,.2),seed:i*1.3,shut,bc:MAN2});mouth(6,DMAT[k]+32,28,{smile,open,c:MAN2});if(mu)mu(DMAT[k]);g.restore();
  if(tay){const h=limb(52,-92,R[0],R[1],58,58,-1,dark(c,.12),19);dot(h[0],h[1],14,lite(c,.12));if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}}done()}
// ---------- KHU CHỢ
function mai(x,y,w,h,c1,c2,n=8,loe=28){for(let i=0;i<n;i++){const a=x-w/2+loe+i*(w-2*loe)/n,b=a+(w-2*loe)/n,p=x-w/2+i*w/n,q=p+w/n,c=i%2?c1:c2;poly([[a,y],[b+.6,y],[q+.6,y+h],[p,y+h]],c);g.beginPath();g.arc((p+q)/2,y+h,w/n/2+.4,0,PI);fill(dark(c,.12))}box(x-w/2+loe-6,y-10,w-2*loe+12,16,dark(c1,.35),7)}
function denLong(x,y,r,c=VANG,bat=1){if(bat>0)glow(x,y,r*3.4,c,.42*bat);const m=mix('#5d6f74',c,bat);line(x,y-r*1.7,x,y-r*.8,MAN2,4);oval(x,y,r*.92,r,dark(m,.18));oval(x-r*.1,y-r*.06,r*.74,r*.86,m);oval(x-r*.26,y-r*.3,r*.24,r*.3,lite(m,.6));box(x-r*.42,y-r*1.12,r*.84,r*.26,MAN,4);box(x-r*.34,y+r*.86,r*.68,r*.2,MAN,4)}
function day(x,y,u,v,vong,c,w=6,n=0,bat=1){const mx=(x+u)/2,my=(y+v)/2+vong;curve(x,y,mx,my,u,v,c,w);for(let i=1;i<=n;i++){const p=quad([x,y],[mx,my],[u,v],i/(n+1));denLong(p[0],p[1]+26,15,lay([VANG,SAN4,NGOC4],i),bat)}}
function quay(x,y,s,o={}){const {c1=SAN,c2=KEM,mat=NGOC2,w=460,hang,sau,bat=1,seed=1}=o;at(x,y,0,s);softShadow(0,4,w*.56,22,.4);box(-w/2+16,-330,18,330,'#6b2a4a',6);box(w/2-34,-330,18,330,'#4e1c3c',6);box(-w/2+30,-300,w-60,190,'#2a1040dd');for(let i=0;i<7;i++)box(-w/2+44+i*(w-88)/7,-286,(w-88)/7-12,26+34*rand(seed+i),lay(NHIEU,seed+i),6);box(-w/2+34,-222,w-68,9,'#6b2a4a');if(sau)sau();
  box(-w/2,-128,w,128,mat,12);box(-w/2,-128,w,22,lite(mat,.28),10);box(-w/2,-30,w,30,dark(mat,.3),8);for(let i=0;i<5;i++){const a=-w/2+28+i*(w-56)/5;box(a,-94,(w-56)/5-14,54,dark(mat,.18),10);dot(a+(w-56)/10-7,-67,9,lite(mat,.2))}if(hang)hang();mai(0,-420,w+70,92,c1,c2,9);denLong(-w/2+4,-272,19,VANG,bat);done()}
function loTien(x,y,s,day_=.6,sh=1){at(x,y,0,s);box(-38,-92,76,92,'#ffffff30',16);clip(()=>g.roundRect(-34,-88,68,84,13),()=>{for(let i=0;i<14*day_;i++)xn(-22+(i%4)*15+4*rand(i),-12-floor(i/4)*15,11,3,sh,rand(i)*1.2-.6)});box(-38,-92,76,92,'#ffffff18',16);box(-30,-84,9,62,'#ffffff66',5);box(-42,-102,84,15,'#7c1641',7);done()}
// thành phố xa: hai lớp vẽ sẵn, dx = cuộn ngang
function thap(x,y,w,h,c,i){box(x-w/2,y-h,w,h+400,c,w*.3);dot(x,y-h+w*.14,w*.5,c);if(i%3===0){dot(x,y-h-w*.34,w*.17,c);line(x,y-h-w*.5,x,y-h-w*.95,c,6)}clip(()=>{g.roundRect(x-w/2,y-h-w*.4,w,h+400,w*.3)},()=>{box(x+w*.16,y-h-60,w*.4,h+460,alpha(MAN2,.17))});for(let r=0;r<h/56-1;r++)for(let q=0;q<2+floor(w/90);q++)if(rand(i*17+r*5+q)<.62){const X=x-w*.3+q*44;g.beginPath();g.roundRect(X,y-h+44+r*56,19,27,[10,10,3,3]);fill(rand(i+r+q)<.75?'#ffdf8f':SAN4)}}
function phoXa(dx=0,y=620,o={}){const {c1='#2aa394',c2='#127a7c',k=1,a=1}=o,ve=(key,c,n,h0,sd)=>layer(key,2600,900,()=>{for(let i=0;i<n;i++)thap((i+.5)*2600/n+40*(rand(sd+i)-.5),760,110+80*rand(sd+i*3),h0*(.55+.75*rand(sd+i*7)),mix(c,NGOC3,.18*rand(i+sd)),i+sd)});
  g.save();fade(a);for(const[key,c,n,h0,sd,z,dy]of[['px1'+c1,c1,17,440,3,.35,0],['px2'+c2,c2,13,330,41,.7,120]]){const m=ve(key,c,n,h0,sd),X=-((dx*z)%2600+2600)%2600;for(let j=0;j<2;j++)g.drawImage(m,X+j*2600,y-760+dy)}g.restore()}
function troiCho(o={}){const {c=['#0a4f63','#1a9a93','#7fe0bd','#ffd9a3'],y=700,bot=1}=o;stamp('troi'+c.join(''),-240,-200,1200,740,()=>{g.fillStyle=vgrad(0,740,...c);g.fillRect(0,0,1200,740)},2);glow(960,y,900,'#ffe2a6',.42);if(bot)for(let i=0;i<12;i++){const x=frac(rand(i+5)+T*.004*(1+i%3))*(W+360)-180,yy=90+rand(i*3+1)*430+14*sin(T*.8+i),r=22+46*rand(i+9);g.save();fade(.4);dot(x,yy,r,i%3?'#c6fff0':'#ffe39a');dot(x-r*.12,yy-r*.12,r*.78,i%3?'#8fe9d6':'#fff0bf');oval(x-r*.36,yy-r*.4,r*.24,r*.14,'#ffffff',-.6);g.restore()}}
function datCho(y,o={}){const {c='#0d6a70',c2='#0a3f52',dx=0}=o;box(-300,y,W+600,900,vgrad(y,y+420,c,c2));const m=layer('dat'+c,2600,420,()=>{for(let r=0;r<9;r++){const yy=8+r*r*5.4,hh=5+r*4.2,n=max(10,46-r*4);for(let i=0;i<n;i++)oval((i+.5*(r%2)+.12*rand(i+r*9))*2600/n,yy+hh*.4,2600/n*.45,hh*.62,alpha(rand(i*3+r)<.5?lite(c,.13):dark(c,.16),.75))}});const X=-((dx%2600)+2600)%2600;for(let j=0;j<2;j++)g.drawImage(m,X+j*2600-60,y)}
// ---------- ION, PROTON, MÀNG
function ion(x,y,r,k,chu=1){const c=k==='Na'?CAM:TIMK;dot(x+r*.07,y+r*.09,r,dark(c,.4));dot(x,y,r,c);dot(x-r*.1,y-r*.12,r*.78,lite(c,.16));shine(x,y,r,.65);if(chu&&r>34)text(x,y+r*.04,k==='Na'?'Na⁺':'K⁺',r*.72,{c:MAN2,w:900})}
function pro(x,y,r=14){const m=layer('pro',96,96,()=>{glow(48,48,46,'#ffd34d',.75);dot(49.5,50,20,'#c96a10');dot(48,48,20,'#ffc531');dot(45,44,14,'#ffe27a');box(37,45.5,22,5,'#a24a08',2);box(45.5,37,5,22,'#a24a08',2)}),q=r/20;g.drawImage(m,x-48*q,y-48*q,96*q,96*q)}
// màng lipid nằm ngang, tâm y, dày 2h. ho = [[x0,x1]…] các khoảng hở
function mang(y,h=70,o={}){const {c=SAN,c2=SAN2,ho=[],x0=-120,x1=W+120,r=22}=o,B=r*2.05;for(let x=x0,i=0;x<=x1;x+=B,i++){if(ho.some(a=>x>a[0]&&x<a[1]))continue;for(const d of[-1,1]){for(const e of[-1,1]){g.beginPath();g.moveTo(x+e*r*.4,y+d*(h-r));g.quadraticCurveTo(x+e*r*.4+6*sin(i*1.9+e+T*1.4),y+d*h*.45,x+e*r*.3,y+d*5);pen(d<0?alpha(c2,.95):alpha(dark(c2,.2),.95),r*.36)}dot(x,y+d*(h-r*.4),r,d<0?c:dark(c,.12));dot(x-r*.25,y+d*(h-r*.4)-r*.28,r*.4,lite(c,.35))}}}
// ---------- TUA BIN ATP SYNTHASE. Gốc (x,y) = tâm bánh xe nằm trong màng; đầu treo phía dưới. rot = góc quay (rad)
function banhXe(rot,o={}){const {R=118,h=210,nap=[],c1=SAN,c2='#ff8a5c'}=o,L=[];for(let k=0;k<8;k++){const a=rot+k*TAU/8;L.push([sin(a),cos(a),k])}L.sort((a,b)=>a[0]-b[0]);oval(0,-h/2+6,R+18,30,dark(c1,.55));
  for(const[z,cx,k]of L){const X=cx*R,ww=64*(.74+.26*(z+1)/2)*(.42+.58*sqrt(max(0,1-cx*cx*.72))),sang=(z+1)/2,c=mix(dark(k%2?c1:c2,.55),k%2?c1:c2,.25+.75*sang),yy=z*13;g.save();g.translate(X,yy);box(-ww/2,-h/2,ww,h,dark(c,.25),ww*.48);box(-ww/2,-h/2,ww*.82,h,c,ww*.42);if(z>-.2){box(-ww*.32,-h/2+16,ww*.17,h-40,lite(c,.35),6);dot(0,6,ww*.27,dark(c,.6));if(nap.includes(k)||nap==='het')pro(0,6,ww*.24)}g.restore()}}
function trucXoan(rot,y0,y1,o={}){const {w=34,c='#ffd07a',lech=16}=o,n=14;for(let i=0;i<n;i++){const p=i/n,y=lerp(y0,y1,p),X=lech*sin(p*PI)*cos(rot),ww=w*(1+.12*sin(p*9)),hh=(y1-y0)/n+1.5;box(X-ww/2,y,ww,hh,dark(c,.34));box(X-ww/2,y,ww*.72,hh,c);const q=cos(rot+p*5);if(sin(rot+p*5)>0)box(X+q*ww*.34-5,y,10,hh,'#fff4cf')}}
const CANH='M0 0C46 6 82 62 78 138C74 206 38 238 0 240C-38 238-74 206-78 138C-82 62-46 6 0 0Z';
function tuabin(x,y,s,rot,o={}){const {dau=1,nap=[],mo=-1,bong=1}=o;at(x,y,0,s);if(bong)glow(0,330,430,'#ffb469',.35);
  // cánh sau của đầu
  if(dau)for(const[k,d]of[[0,-1],[1,1]]){at(d*134,232,-d*.16,.92);path(CANH,k?dark(NGOC2,.25):dark(SAN2,.25));done()}
  if(dau){at(0,222,0,.95);path(CANH,dark(NGOC3,.1));done()}
  // tay giữ bên hông
  path('M-196-104C-226-60-222 60-214 190C-208 270-190 320-150 340L-128 312C-164 292-176 240-180 180C-186 60-186-40-160-96Z',NGOC3);path('M-196-104C-222-60-216 60-208 190C-203 262-186 306-150 326L-146 318C-176 300-192 250-196 184C-202 60-206-40-176-100Z',NGOC);for(let i=0;i<4;i++)dot(-202+i*3,-50+i*88,13,NGOC4);
  trucXoan(rot,92,430);banhXe(rot,{nap});oval(0,108,66,20,'#ffe0a0');oval(0,104,58,15,'#c98a3a');
  // cánh trước, hé khe giữa để thấy trục
  if(dau){for(const d of[-1,1]){const hh=mo===(d<0?0:1)?.16:0;at(d*(70+hh*120),250,-d*(.1+hh),1);path(CANH,d<0?SAN:NGOC);g.save();g.clip(P(CANH));dot(d*-30+34,150,104,alpha(d<0?SAN2:NGOC2,.55));dot(-28,70,50,alpha('#ffffff',.17));g.restore();path('M-20 60C-40 90-44 140-34 180',alpha('#ffffff',.4),9);done()}
    oval(0,484,54,24,dark(DONG2,.2));oval(0,478,48,18,DONG)}
  done()}
// ---------- MẮT KHỔNG LỒ (mở và kết). dong = 0 mở, 1 nhắm
function bez(a,b,c,d,p){const q=1-p;return[q*q*q*a[0]+3*q*q*p*b[0]+3*q*p*p*c[0]+p*p*p*d[0],q*q*q*a[1]+3*q*q*p*b[1]+3*q*p*p*c[1]+p*p*p*d[1]]}
function matTo(x,y,s,o={}){const {dong=0,look=[0,0],co=0}=o,yu=lerp(-560,360,dong),yl=430,A=[-860,60],D=[860,30],U1=[-470,yu],U2=[430,yu-20];
  bg('#e8705a','#f79a6e','#ffbf86');at(x,y,0,s);for(let i=0;i<5;i++)curve(-1000,-300-i*92,0,-900-i*96,1000,-330-i*92,alpha('#c94f52',.32-.05*i),26);for(let i=0;i<3;i++)curve(-820,330+i*70,0,560+i*96,840,320+i*70,alpha('#c94f52',.3-.08*i),20);
  const khe=()=>{g.moveTo(...A);g.bezierCurveTo(...U1,...U2,...D);g.bezierCurveTo(430,yl,-450,yl,...A);g.closePath()};
  clip(khe,()=>{g.fillStyle='#fff3e2';g.fillRect(-900,-500,1800,1000);dot(-840,60,120,'#ffb9a0');const X=look[0]*150,Y=-10+look[1]*90;for(let i=0;i<7;i++){const d=i%2?1:-1,yy=-120+i*48;curve(d*860,yy*.5,d*620,yy,d*(430+40*rand(i)),yy*1.1+20,alpha('#ff7d74',.45),6)}
    dot(X,Y,352,NGOC3);dot(X,Y,336,NGOC2);for(let i=0;i<54;i++){const a=i/54*TAU,r1=150+20*rand(i),r2=300+26*rand(i+9);line(X+cos(a)*r1,Y+sin(a)*r1,X+cos(a+.05)*r2,Y+sin(a+.05)*r2,i%3?NGOC:lay([NGOC4,VANG,'#38d6ad'],i),i%3?15:8)}ring(X,Y,176,VANG,16);const pr=150-26*co;dot(X,Y,pr,MAN2);dot(X-118,Y-128,62,'#ffffff');dot(X+112,Y+118,27,'#ffffffcc');
    g.beginPath();g.moveTo(-860,yu-220);g.lineTo(860,yu-220);g.lineTo(...D);g.bezierCurveTo(430,yu+120,-470,yu+130,...A);g.closePath();fill(alpha('#7c2a55',.3))});
  // mí và lông mi
  g.beginPath();g.moveTo(...A);g.bezierCurveTo(...U1,...U2,...D);pen(MAN2,40);for(let i=0;i<19;i++){const p=.05+i*.05,q=bez(A,U1,U2,D,p),dx=(p-.5)*1.5,up=lerp(-1,.95,smooth(dong*1.05)),L=112+44*sin(p*PI);g.beginPath();g.moveTo(q[0]-17,q[1]);g.quadraticCurveTo(q[0]+dx*30,q[1]+up*L*.6,q[0]+dx*150,q[1]+up*L);g.quadraticCurveTo(q[0]+dx*60+14,q[1]+up*L*.4,q[0]+17,q[1]);fill(MAN2)}
  g.beginPath();g.moveTo(...A);g.bezierCurveTo(-450,yl,430,yl,...D);pen('#a83a55',16);for(let i=0;i<13;i++){const p=.12+i*.063,q=bez(A,[-450,yl],[430,yl],D,p);line(q[0],q[1],q[0]+(p-.5)*70,q[1]+44,MAN2,8)}
  done();return p=>{const q=bez(A,U1,U2,D,p);return[x+q[0]*s,y+q[1]*s]}}
// ---------- vật nhỏ
function cayBui(x,y,s,c=NGOC2){leafy(x,y,s,0,{a:dark(c,.35),b:c})}
function giot(x,y,r,o={}){const {c='#5cc8ff',mat=1,rot=0,look=[0,0]}=o;at(x,y,rot,r/40);path('M0-62C14-34 42-14 42 14C42 38 22 52 0 52C-22 52-42 38-42 14C-42-14-14-34 0-62Z',dark(c,.2));path('M-3-54C10-30 34-12 34 12C34 34 16 44-3 44C-22 44-38 32-38 10C-38-14-14-32-3-54Z',c);oval(-20,-2,7,14,'#ffffffcc',.3);if(mat){eyes(0,8,8,{gap:2.7,look});mouth(0,24,16,{smile:.8})}done()}

// ==== src/05-vat2.js
// ===== VẬT CHO NỬA SAU
KZ.enter({'nep-gap':{type:'zoom',x:960,y:500,len:.6},'bua-sang':{type:'fade',len:.4,c:'#fff0cf'},'cau-thang':{type:'push',dir:'left',len:.5},'con-dap':{type:'wipe',dir:'up',len:.5},'duc-lai':{type:'zoom',x:960,y:760,len:.6},'moi-tinh':{type:'flash',len:.3,c:'#fff6d0'},'que-sang':{type:'iris',x:960,y:540,len:.6}});
// đốm xu: chỉ là một chấm sáng, không mặt mũi
function cham(x,y,r=10,sh=1){const m=layer('cham'+(sh>.5?1:0),120,120,()=>{const k=sh>.5;glow(60,60,58,k?'#ffb84d':'#8b8d80',k?.8:.25);dot(61,62,22,k?DONG2:'#4f524c');dot(60,60,21,k?DONG:'#8b8d80');dot(56,55,12,k?'#ffd79a':'#a9ab9c')}),q=r/21;g.drawImage(m,x-60*q,y-60*q,120*q,120*q)}
// ê-lếch-trôn: đốm xanh có dấu trừ
function dien(x,y,r=14){const m=layer('dien',120,120,()=>{glow(60,60,58,'#57d8ff',.8);dot(61,62,22,'#0d5fa8');dot(60,60,21,'#2fb4f5');dot(55,54,13,'#9beaff');box(50,57.5,20,5,'#083a6e',2)}),q=r/21;g.drawImage(m,x-60*q,y-60*q,120*q,120*q)}
// tua bin vẽ sẵn ở vài góc quay, dùng cho đám đông
function tuaNho(x,y,s,rot,xoay=0){const n=6,k=floor(frac(rot/(TAU/4))*n),d=layer('tua'+k,640,1000,()=>{at(330,200);tuabin(0,0,1.2,k/n*TAU/4,{nap:'het',bong:0});done()});at(x,y,xoay,s/1.2);g.drawImage(d,-330,-200);done()}
// người xem ("you"): cùng một người suốt phim
const ban=(x,y,s,o={})=>folk(2,x,y,s,o);
// xe buýt nhìn ngang: gốc giữa gầm
function xeBuyt(x,y,s,o={}){const {t=T,sang=0,mo=0,trong}=o;at(x,y,0,s);const n=3*sin(t*13);softShadow(0,8,620,34,.45);g.save();g.translate(0,n);box(-600,-360,1200,330,SAN3,60);box(-600,-368,1190,322,SAN,60);box(-600,-150,1190,46,KEM,0);box(-600,-104,1190,58,SAN2,0);box(-560,-404,900,44,SAN2,18);
  for(let i=0;i<6;i++){const X=-560+i*160;box(X,-326,140,160,MAN2,20);box(X+6,-320,128,148,sang?'#ffd98f':'#8fdcd8',16);clip(()=>g.roundRect(X+6,-320,128,148,16),()=>{if(trong)trong(i,X+70,-172);poly([[X+20,-330],[X+60,-330],[X,-160],[X-40,-160]],'#ffffff44')})}
  box(420,-330,140,270,MAN2,16);box(428,-322,60,254,sang?'#ffe6b0':'#a9ebe6',10);box(492,-322,60,254,sang?'#ffe6b0':'#a9ebe6',10);if(mo>0)box(428,-322,124*mo,254,'#5b2147',10);dot(574,-86,20,VANG);if(sang)glow(620,-86,160,'#fff0b8',.7);dot(-586,-86,14,'#ff2f3f');g.restore();
  for(const X of[-380,330]){dot(X,-26,78,MAN2);dot(X,-26,46,'#8b8d9f');at(X,-26,t*9);for(let i=0;i<5;i++)dot(26*cos(i*TAU/5),26*sin(i*TAU/5),7,MAN2);done()}done()}
function star5(x,y,r,c){poly(Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,k=i%2?r*.45:r;return[x+cos(a)*k,y+sin(a)*k]}),c)}

// ==== src/10-mo.js
// ===== 1. BỊ TIÊU (cảnh 1–9)
KZ.enter({'ngon-tay':{type:'fade',len:.4,c:'#5a1f3a'},'ba-hat':{type:'wipe',dir:'left',len:.5},'len-can':{type:'iris',x:960,y:540,len:.55},'ket-rong':{type:'cut'},'mot-phut':{type:'push',dir:'left',len:.55}});
// bàn tay người nằm nghiêng, ngón trỏ chỉ sang trái. n = độ nhấc ngón (0..1). Trả về đầu ngón
function tayNguoi(x,y,s,n,o={}){const c='#c9805a',c2='#a85f48',c3='#e6a57c';let tip;at(x,y,0,s);
  // cẳng tay
  path('M430-150C760-190 1100-150 1500-190V260C1100 220 760 200 430 190Z',c2);path('M430-156C760-196 1100-156 1500-196V170C1100 140 760 130 430 110Z',c);
  // các ngón gập phía sau
  for(let i=2;i>=0;i--){const X=170-i*18,Y=92+i*38;g.beginPath();g.moveTo(420,Y-10);g.quadraticCurveTo(X-60,Y-44,X-70,Y+16);g.quadraticCurveTo(X-60,Y+60,X+70,Y+50);pen(i%2?c2:dark(c,.12),84)}
  // ngón trỏ
  const a=PI-.05+n*.52,kx=170,ky=-70,L=[230,190],ex=kx+cos(a)*L[0],ey=ky+sin(a)*L[0]-0,b=a-n*.34,tx=ex+cos(b)*L[1],ty=ey+sin(b)*L[1];
  g.beginPath();g.moveTo(300,-70);g.lineTo(kx,ky);g.lineTo(ex,ey);g.lineTo(tx,ty);pen(c2,128);g.beginPath();g.moveTo(300,-76);g.lineTo(kx,ky-6);g.lineTo(ex,ey-6);g.lineTo(tx,ty-6);pen(c,114);
  for(const[X,Y]of[[ex,ey]])for(let i=-1;i<2;i++)curve(X+i*17,Y-50,X+i*17+7,Y-36,X+i*17,Y-20,c2,6);
  at(tx,ty,b-PI);oval(-22,-34,50,23,'#ffd6bd',-.05);oval(-28,-38,34,11,'#ffeadd',-.05);done();
  path('M196-90C230-190 440-216 570-150C640-60 620 150 480 200C330 240 140 180 118 60C126 0 170-40 196-90Z',c);path('M150 70C240 160 430 190 520 130C500 190 420 220 330 214C240 206 160 160 150 70Z',alpha(c2,.7));for(let i=0;i<3;i++)curve(180+i*8,24+i*52,230,30+i*52,262,52+i*46,alpha(c2,.8),7);curve(300,-160,420,-172,520,-132,c3,12);
  path('M800-200C1000-216 1200-226 1600-236V330C1200 300 1000 280 800 250Q770 20 800-200Z',SAN2);path('M800-206C1000-222 1200-232 1600-242V230C1200 210 1000 200 800 180Q774 0 800-206Z',SAN);for(let i=0;i<4;i++)curve(880+i*150,-200,850+i*150,20,884+i*150,220,SAN4,20);box(772,-222,66,480,KEM,30);
  // xu chạy trong ngón khi nhấc
  if(n>.05){g.save();fade(n);g.beginPath();g.moveTo(420,-60);g.lineTo(kx,ky);g.lineTo(ex,ey);g.lineTo(tx,ty);pen('#ffd98a66',62);for(let i=0;i<9;i++){const p=frac(i/9+T*.55),q=p<.36?[lerp(430,kx,p/.36),lerp(-58,ky,p/.36)]:p<.7?[lerp(kx,ex,(p-.36)/.34),lerp(ky,ey,(p-.36)/.34)]:[lerp(ex,tx,(p-.7)/.3),lerp(ey,ty,(p-.7)/.3)];xn(q[0],q[1],21,3,1,T*2+i,1,1)}g.restore()}
  tip=[x+tx*s,y+(ty-60)*s];done();return tip}
KZ.film({
'chop-mat'(s){const m=s.hit('spent me'),ag=s.hit('Again'),lui=s.on('And all',1.5,.55,inOut),ch=s.hit('one blink'),dong=ch<-.05?0:seg(ch,-.12,.24)-(seg(ch,.8,1.25)*.8);
  const sh=shake(m>0&&m<.45?26*(1-m/.45):0),k=lerp(1.5,.99,lui);
  camera(960+lerp(150,0,lui)-sh[0],540+lerp(60,0,lui)-sh[1],k);const look=lui<.3?[.2,.5]:[lerp(.2,-.5,lui),lerp(.5,.62,lui)];const lid=matTo(960,560,1,{dong,look,co:.4*sin(s.t*1.5)});
  // đội kéo mi
  const keo=clamp((ch+.5)/.5);if(lui>0){for(let i=0;i<9;i++){const X=250+i*190,p=.14+i*.09,q=lid(p),up=lerp(1360,1108,outBack(lui*1.2-i*.02));curve(q[0],q[1],lerp(q[0],X,.5)+22*sin(T*3+i)*(1-keo),lerp(q[1],up,.5)+30*(1-keo),X+20,up-150,MAN2,9);dan(i,X,up+(keo?16*abs(sin(T*9+i)):0),1.02,{k:[0,3,1,5,4,2][i%6],look:[.1,-1],open:keo*.7,mood:-.5*keo,smile:.2,lh:[-14,-196],rh:[34,-206+keo*46]})}}
  done();
  // đồng xu trong tay san hô, tách lớp riêng
  const roi=ag>0?ag:0,q=lui,z=lerp(3.05,.86,q),X=lerp(690,330,q)+sh[0]*1.4,Y=lerp(760,790,q)+sh[1]+(ag>0&&q<.5?-30*sin(clamp(ag/.5)*PI):0);
  const het=m>0,hx=hatXu(2,{t:s.t,ng:het?0:.05});const rt=het?.16*sin(m*13)*exp(-m*2.2)+lerp(0,-.12,q):-.05+.02*sin(s.t*9);
  if(q>.6)softShadow(X,Y+172*z,130,22,.35);
  xu(X,Y,z,{b:het?2:3,sh:1-.92*clamp(m/.35),look:het?(q>.6?[.6,-.6]:[.75,-.7]):[.7,-.8],open:het&&m<1?.9:q>.6?.0:.25,smile:het?-.4:-.1,mood:1,rot:rt,t:s.t,ng:het?0:.05,lh:q>.5?[-112,120]:[-150,10],rh:q>.5?[112,110]:het?[150,-90+20*sin(m*18)]:[126,-128]});
  const hw=[X+hx[0]*z*cos(rt)-hx[1]*z*sin(rt),Y+hx[1]*z*cos(rt)+hx[0]*z*sin(rt)],di=het?outCubic(m/.55):0,tx=hw[0]+di*330+lui*900,ty=hw[1]-di*170-lui*500;
  if(lui<.9){if(het){glow(tx,ty,190,VANG,.6);dot(tx,ty,30*2.9,dark(SAN,.4));dot(tx-5,ty-7,86,SAN);shine(tx,ty,84,.8)}tayEn(tx+(het?0:26),ty,1.12,-.42-di*.2,{mo:het?.55:.62+.1*sin(s.t*11)})}
  if(m>0){burst(hw[0],hw[1],m,{n:24,r:520,size:26,dur:.6,c:[VANG,KEM,SAN4]});shock(hw[0],hw[1],m,{r:560,dur:.5,w:34,c:KEM})}
  if(q>.7){box(X-150,Y+172*z-4,300,16,MAN,8);line(X-120,Y+172*z+6,X-190,1150,MAN,18);line(X+120,Y+172*z+6,X+190,1150,MAN,18)}},
'ngon-tay'(s){const n=s.on('lift a finger',.7,.1,outBack)-.35*s.on('without me',.6,-.2),v=s.p;const lg=smooth(clamp((s.t-s.at('You have never')+.2)/1.1)),nx=s.on('without me',.9,.45,inOut);camera(lerp(lerp(930,1010,lg),880,nx),lerp(lerp(500,560,lg),690,nx),lerp(lerp(2.05,1.0,lg),1.42,nx),lerp(lerp(-.05,0,lg),.06,nx));
  // phòng sáng sớm
  bg('#ff9f7a','#ffc48f','#ffe1ab');for(let i=0;i<9;i++)box(-100+i*250,-100,120,1000,'#ffffff12');
  box(330,20,760,640,'#fff2d6',26);box(356,46,708,588,vgrad(46,634,'#5cc7d8','#ffd9a0','#ff9b6e'),14);clip(()=>g.rect(356,46,708,588),()=>{sun(830,560-60*v,76);hills(560,'#2aa08e',{amp:26,seed:4,n:7,base:700});hills(606,'#14736f',{amp:18,seed:9,n:8,base:700});clouds(3,{y0:120,y1:240,s:.6,a:.8})});box(700,40,22,600,'#fff2d6');box(350,330,720,20,'#fff2d6');box(300,650,820,34,'#e9b98a',10);
  for(const[X,d]of[[250,1],[1170,-1]]){path(`M${X-110} -60C${X-60} 200 ${X+d*70} 420 ${X-60*d} 700H${X-d*190}V-60Z`,NGOC);for(let i=0;i<3;i++)curve(X-d*(30+i*44),-60,X-d*(20+i*44)+18,320,X-d*(70+i*40),700,NGOC2,10)}
  at(1500,650,0,1.1);box(-70,-110,140,120,SAN,18);box(-82,-122,164,32,SAN2,12);for(let i=0;i<5;i++){at(0,-110,(i-2)*.42+.04*sin(T+i),.62);path('M0 0Q-60-130 0-260Q60-130 0 0',i%2?NGOC2:'#23a77c');done()}done();
  box(-100,660,2200,40,'#c97b5e');box(-100,700,2200,60,'#a85c50');for(let i=0;i<4;i++)poly([[380+i*190,700],[520+i*190,700],[380+i*190-260,1200],[180+i*190-260,1200]],'#fff3c71c');
  // nệm và chăn
  g.beginPath();g.moveTo(-200,860);g.bezierCurveTo(300,770,700,880,1100,820);g.bezierCurveTo(1500,770,1800,830,2200,800);g.lineTo(2200,1300);g.lineTo(-200,1300);g.closePath();fill(vgrad(800,1100,'#74dcc4','#2a9f9a'));for(let i=0;i<7;i++)curve(-100+i*330,900+20*(i%2),80+i*330,840+40*(i%3),260+i*330,950,'#c9fff022',22);for(let i=0;i<5;i++)curve(60+i*420,1000,220+i*420,930,420+i*420,1040,'#15777a66',16);
  softShadow(1080,884,620,44,.35);const p=tayNguoi(900,800,1,n);
  // xu đứng trên đầu ngón tay
  const nh=s.hit('lift a finger'),b=nh>0?.12*sin(nh*9)*exp(-nh*1.6):0;xu(p[0]+4,p[1]-150*.98-8+2,.98,{b:3,look:nh>-.3&&nh<1?[0,.8]:[.1,.1],smile:.8,open:s.t<2.2?.25*abs(sin(s.t*7)):nh>0&&nh<.8?.7:.1*abs(sin(s.t*8)),rot:b+.03*sin(s.t*2),lh:nh>0&&nh<1.6?[-150,-30+40*sin(nh*12)]:[-116,66],rh:nh>0&&nh<1.6?[150,-30-40*sin(nh*12)]:s.t<2?[130,-70+16*sin(s.t*8)]:[116,66],seed:2});
  motes(16,{c:'#fff6d8',r:6,a:.5});done();for(let i=0;i<3;i++)cayBui(-30+i*80,1130,.9-.15*i,'#1c8f86');vignette(.22,'#5a1f3a')},
'bang-ten'(s){const nf=s.hit('never fits'),A=s.hit('A T P'),gay=clamp(nf/.75),vo=nf>.15;camera(960,540,1.02+.03*s.p);troiCho({y:760,c:['#15697a','#3fb3a2','#ffd9a3','#ffb98a']});phoXa(260+s.t*10,800,{c1:'#ee9a78',c2:'#16808a'});datCho(900);
  // hiệu nhỏ xíu so với biển
  quay(960,962,1.24,{c1:'#ffb03a',c2:KEM,mat:SAN2,seed:3,hang(){loTien(150,-128,.8,.6);for(let i=0;i<4;i++)xn(-150+i*46,-146,21,3,1,.1*i)}});
  dan(2,300,975,1.2,{look:[.3,-1],mood:nf>0?1:.2,open:nf>0&&nf<1?.8:.1,lh:[-70,-190],rh:[30,-210],dir:1});dan(4,1640,975,1.15,{k:3,look:[-.6,-1],mood:nf>0?1:0,open:nf>0&&nf<1?.8:0,lh:[-40,-262],rh:[60,-250],dir:-1});
  const lac=.022*sin(s.t*3.1)+.012*sin(s.t*5.3),yb=356+8*sin(s.t*2.2),vao=outBack(clamp(s.t/.5+.55));
  if(!vo){for(const x of[330,1600])line(x,-60,x,yb-50,MAN2,9);at(960,yb-(1-vao)*330,lac);box(-846,-84,1692,176,MAN2,24);box(-846,-92,1692,170,'#fff0cf',24);box(-826,-74,1652,134,SAN,16);text(0,-4,'ADENOSINE TRIPHOSPHATE',104,{c:'#fff6dc',w:900});for(const x of[-800,800])dot(x,-8,12,VANG);done()}
  else{const f=nf-.15;for(const d of[-1,1]){at(960+d*(430+f*330),yb+f*f*1500-f*180,d*(.12+f*1.3));clip(()=>g.rect(-430,-120,860,240),()=>{box(d<0?-416:-1276,-92,1692,170,'#fff0cf',24);box(d<0?-396:-1256,-74,1652,134,SAN,16);text(d<0?430:-430,-4,'ADENOSINE TRIPHOSPHATE',104,{c:'#fff6dc',w:900,qa:false})});done()}burst(960,yb,f,{n:22,r:520,size:20,dur:.7,c:[KEM,'#c98a5a',VANG],grav:200});puff(960,960,f-.55,{n:12,r:360,c:'#ffe3bb',dur:1})}
  // đồng xu
  const cam=A>-.25,k=outBack(clamp((A+.25)/.35));xu(cam||nf>.6?960:690,cam||nf>.6?600-(cam?0:0):812,cam||nf>.6?1.02:.9,{b:3,look:cam?[0,.2]:[.3,-.9],smile:cam?.9:.1,mood:nf>0&&!cam?1:.1,open:cam?.35*abs(sin(s.t*9)):nf>0?.8:.15*abs(sin(s.t*8)),lh:cam?[-118,150]:[-130,-40],rh:cam?[118,150]:[130,-40],seed:4});
  if(cam){at(960,770,.03*sin(s.t*4),k);box(-196,-84,392,176,MAN2,26);box(-196,-92,392,170,KEM,26);box(-178,-75,356,136,SAN,18);text(0,-4,'ATP',128,{c:'#fff6dc',w:900});done();for(const d of[-1,1])dot(960+d*122,752,19,KEM)}
  done();vignette(.24,'#0a2a3a')},
'ba-hat'(s){const h1=s.hit('Three beads'),h2=s.hit('Take one away'),mv=s.hit('something in you'),f=s.hit('I am finished'),A=s.on('something in you',.7,.55,inOut),B=s.on('and I am finished',.7,.35,inOut),cx=lerp(lerp(790,2620,A),790,B),cy=lerp(lerp(500,520,A),lerp(520,760,1),B),kk=lerp(1,.8,B);
  camera(cx,cy,kk*(1+.03*sin(s.t*.5)));const toi=clamp(f+.4);
  bg('#0b4a5e','#138a86',mix('#ffb27c','#3a7a80',toi*.7));for(let i=0;i<26;i++){const x=-300+i*150+60*rand(i),yy=120+760*rand(i+4),r=40+90*rand(i+8);g.save();fade(.3);dot(x,yy,r,lay([VANG,SAN4,NGOC4,'#ffb03a'],i));fade(.6);dot(x,yy,r*.62,lay(['#fff1c4','#ffd0c2','#d8fff2'],i));g.restore()}
  for(let j=0;j<2;j++)day(-300+j*1700,120+j*40,1500+j*1700,90,120,MAN2,9,7);
  const khoe=h1>-.1?clamp((h1+.1)/1.15)*3.4:0,het=h2>.12;
  const X=700,Y=1010,Z=3.5,t=s.t;xu(X,Y,Z,{b:het?2:3,sh:1-.9*clamp((f+.35)/.4),khoe:h2<-.2?khoe:max(0,3-(h2+.2)*6),look:B>.4?[.2,.1]:[.1,-1],mood:h2>-.2?1:0,smile:B>.4?-.5:.5,lid:B>.4?.45:0,chan:0,tay:0,t,seed:5});
  const hx=hatXu(2,{t,seed:5}),px=X+hx[0]*Z,py=Y+hx[1]*Z,vt=clamp((h2+.75)/.6),di=het?inOut(clamp((h2-.12)/1.0)):0;
  // hạt đi sang phải, lăn vào phễu
  const bx=lerp(px,2210,di),by=lerp(py,300,di)-140*sin(di*PI);if(het&&di<1){glow(bx,by,170,VANG,.7);dot(bx+4,by+8,100,dark(SAN,.4));dot(bx,by,100,SAN);shine(bx,by,98,.8)}
  if(h2>-.75&&A<.98)tayEn(lerp(px+760,bx+18,het?1:outCubic(vt)),lerp(py-460,by,het?1:outCubic(vt)),1.15,-.55+.25*di,{mo:het?.55:lerp(1.1,.6,clamp((h2+.2)/.3))});
  if(h2>.1)burst(px,py,h2-.1,{n:18,r:330,size:20,dur:.55,c:[VANG,KEM]});
  // bộ máy: phễu, bánh răng, cánh tay đòn nhấc quả tạ
  if(A>0&&B<1){const w=clamp((mv-.25)/.7),up=outBack(w);box(1500,930,2600,500,NGOC3);box(1500,930,2600,16,NGOC);for(let i=0;i<9;i++)box(1560+i*250,960,180,60,'#0d5566',14);
    path('M2060 330H2360L2262 470V600H2158V470Z',DONG2);path('M2070 322H2350L2250 462V592H2166V462Z',DONG);box(2050,302,320,34,DONG3,12);for(const[x,y,r,d,n]of[[2300,690,120,1,12],[2478,592,84,-1.43,9]]){at(x,y,d*w*2.4);for(let i=0;i<n;i++){g.save();g.rotate(i*TAU/n);box(-17,-r-20,34,40,'#ffb03a',7);g.restore()}dot(0,0,r,'#ffb03a');dot(-4,-5,r*.8,VANG);dot(0,0,r*.3,MAN);for(let i=0;i<4;i++){g.save();g.rotate(i*TAU/4+.4);box(-9,r*.34,18,r*.34,'#c9782a',8);g.restore()}done()}
    box(2430,700,560,240,SAN2,26);box(2430,690,560,220,SAN,26);for(let i=0;i<4;i++)dot(2490+i*146,740,13,VANG);const sx=2600,sy=690,ex=lerp(2830,2770,up),ey=lerp(600,360,up),hx2=lerp(3010,3050,up),hy2=lerp(850,440,up);
    limb(sx,sy,hx2,hy2,300,280,-1,dark(SAN4,.3),104);limb(sx,sy-6,hx2,hy2-6,300,280,-1,'#ff8f78',82);dot(sx,sy,66,SAN2);dot(sx-5,sy-6,46,VANG);
    at(hx2,hy2+6,.05*sin(s.t*5));box(-160,-22,320,44,'#6a7f95',14);for(const d of[-1,1]){box(d*170-46,-104,92,208,MAN2,20);box(d*170-46,-108,78,200,'#5a2a78',18)}done();dot(hx2,hy2,52,'#ff8f78');for(let i=0;i<4;i++)dot(hx2-36+i*24,hy2-34,17,'#ffb09c');
    if(w>0&&w<1)speedLines({n:8,a:.25,ang:-PI/2});shock(hx2,hy2,mv-.95,{r:300,dur:.5,w:18})}
  done();if(B>.5)for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(.5*sin(u*PI)*B);dot(500+i*420,300-u*160,34*(1-u*.4),'#8fa8a4');g.restore()}vignette(.3)},
'nghin-lan'(s){const th=s.on('a thousand',.5,.1,outBack),v=.62+.25*s.p,k=lerp(1.16,1,smooth(s.t/1.6));camera(960,540,k,.05*sin(s.t*.4)-.02);bg('#3a1348','#2b0c3c');
  // mặt bàn nhìn từ trên: đường đua số tám
  for(let i=0;i<30;i++)for(let j=0;j<14;j++){const kq=(i*7+j*3)%5===0;const x=40+i*66,y=40+j*78;if(hypot((x-500)/1,(y-540)/1)<400||hypot(x-1420,y-540)<400)continue;const n=(floor(s.t*9)+i*3+j)%5;g.save();fade(.34);for(let q=0;q<4;q++)line(x+q*11,y-20,x+q*11,y+20,'#ff9c86',5);if(n>1)line(x-8,y+14,x+42,y-14,'#ff9c86',5);g.restore()}
  const C=p=>{const a=p*TAU,d=1+sin(a)**2*.32;return[960+690*cos(a)/d*1.0,540+ (430*sin(a)*cos(a)*1.72)/d]};
  for(const[w,c]of[[176,'#15061f'],[158,'#7a2a55'],[128,'#a83e5e']]){g.beginPath();for(let i=0;i<=90;i++){const q=C(i/90);i?g.lineTo(...q):g.moveTo(...q)}pen(c,w)}g.save();g.setLineDash([26,30]);g.lineDashOffset=-s.t*160;g.beginPath();for(let i=0;i<=90;i++){const q=C(i/90);i?g.lineTo(...q):g.moveTo(...q)}pen('#ffb79c88',7);g.restore();
  // hai cổng: trái = tiêu (san hô), phải = đúc lại (ngọc)
  const xs=[];for(let i=0;i<26;i++){const p=frac(i/26+s.t*v*.24),q=C(p),fresh=p<.5;xs.push([q,p,fresh,i])}
  for(const[q,p,fr,i]of xs){if(i%26===0)continue;const q2=C(p+.004),a=atan2(q2[1]-q[1],q2[0]-q[0]);xn(q[0],q[1],33,fr?3:2,fr?1:0,.2*sin(s.t*8+i),1,1)}
  const pm=frac(s.t*v*.24+.02),qm=C(pm),fr=pm<.5;for(let i=5;i>0;i--){const q=C(pm-i*.012);g.save();fade(.13);dot(q[0],q[1],70-6*i,fr?VANG:'#b8c4b4');g.restore()}xu(qm[0],qm[1]+6,.86,{b:fr?3:2,sh:fr?1:.05,chan:1,pose:'run',look:[cos(pm*TAU+2),sin(pm*TAU+2)],open:.5,smile:fr?.8:-.3,mood:fr?0:1,t:s.t*1.4});
  for(const[x,c,c2,d]of[[270,SAN,SAN2,-1],[1650,NGOC,NGOC2,1]]){const gan=clamp(1-hypot(qm[0]-x,qm[1]-540)/190);glow(x,540,230,c,.35+.5*gan);box(x-34,420,68,240,c2,20);box(x-34,412,68,232,c,20);for(let i=0;i<4;i++)dot(x,446+i*56,12,VANG);if(d<0)tayEn(x-8,392,.42,-PI/2-.3+.1*sin(s.t*12),{mo:.4+.4*sin(s.t*12)});else{box(x-70,330-14*gan,140,70,DONG2,14);box(x-70,322-14*gan,140,64,DONG,14);box(x-16,250-14*gan,32,80,'#6b2a4a',8)}}
  // bộ đếm
  const n=th>0?1000:floor(min(999,(s.t/max(.1,s.at('a thousand')))**1.6*940)+7);if(th>0)shock(960,540,s.hit('a thousand'),{r:520,c:VANG,dur:.7});at(960,540,0,1+.1*th);box(-256,-84,512,168,'#15061f',26);box(-248,-78,496,152,KEM,22);text(0,2,th>.3?'1,000+':enNum(n),th>.3?96:112,{c:SAN2,w:900});done();
  done();for(const[x,y,r]of[[-10,-10,.5],[1930,1090,PI+.5]])cayBui(x,y,.8,'#8a2f5c');vignette(.4,'#14041e')},
'len-can'(s){const e=s.on('an egg',.5,.3,outBack),a=s.on('a big apple',.55,.3,outBack),d=clamp((s.hit('every one of us')+.3)/1.9),kim=d*.62+.03*sin(s.t*7)*(1-d)+.25*0;const gn=s.on('together',.8,.5,inOut)*(1-s.on('an egg',.7,.45,inOut));camera(lerp(960+30*s.p,880,gn),lerp(560-10*s.p,520,gn),lerp(1.05-.03*s.p,1.62,gn));
  // bếp
  bg('#0f8b86','#24b39c');for(let i=0;i<17;i++)for(let j=0;j<7;j++)box(-20+i*122,-10+j*112,112,102,(i*3+j*5)%7===0?'#8af2d2':(i+j)%2?'#4fd0b6':'#5ad9bf',10);for(let i=0;i<17;i++)box(-20+i*122,-10,112,740,'#0b6f7010');
  box(1290,60,520,430,KEM,20);box(1312,82,476,386,vgrad(82,468,'#ffcf7d','#ff9e78'),12);clip(()=>g.rect(1312,82,476,386),()=>{sun(1660,200,52);hills(420,'#e0663f',{amp:22,seed:3,n:6,base:600})});box(1540,76,18,396,KEM);box(60,300,560,24,'#a8431c',8);for(let i=0;i<5;i++){const x=110+i*108;box(x-36,204-14*(i%2),72,98+14*(i%2),lay([SAN,VANG,'#7a6cf0',KEM,NGOC2],i),14);box(x-40,190-14*(i%2),80,20,MAN,6)}for(let i=0;i<3;i++){line(150+i*170,324,150+i*170,372,MAN,6);lay([()=>{ring(150,420,46,DONG2,20)},()=>{path('M296 372h50v120q-25 30-50 0z',SAN2)},()=>{oval(490,430,34,56,'#ffb03a')}],i)()}
  box(-200,800,2400,60,'#ffdba6');box(-200,850,2400,400,'#d98a55');for(let i=0;i<9;i++)curve(-100+i*260,900+18*(i%3),40+i*260,886+20*(i%2),200+i*260,910,'#b9683f',8);
  // cân
  softShadow(880,806,360,26,.4);path('M640 800L700 560H1060L1120 800Q1120 812 1106 812H654Q640 812 640 800Z',SAN2);path('M640 792L700 552H1060L1120 792Z',SAN);path('M700 552H1060L1072 600H688Z',SAN4);dot(880,686,112,MAN2);dot(880,680,106,KEM);for(let i=0;i<=10;i++){const q=-2.3+i*.46-PI/2;line(880+cos(q)*82,680+sin(q)*82,880+cos(q)*98,680+sin(q)*98,MAN2,i%5?5:10)}at(880,680,-2.3+kim*4.6);path('M-8 12L0-84L8 12Z',SAN2);done();dot(880,680,15,MAN2);
  const lun=10*d;box(852,480+lun,56,80,'#8a93b5');path(`M560 ${452+lun}H1200Q1170 ${506+lun} 1060 ${506+lun}H700Q590 ${506+lun} 560 ${452+lun}Z`,'#aeb8d8');box(546,440+lun,668,20,'#dfe6fb',10);
  // xu rơi thành đống
  const N=34;for(let i=0;i<N;i++){const r=i<13?0:i<23?1:i<30?2:3,n=[13,10,7,4][r],j=i-[0,13,23,30][r],tx=880+(j-(n-1)/2)*43,ty=424+lun-r*38,t0=i/N*1.7,q=s.hit('every one of us')+.35-t0;if(q<0)continue;const f=clamp(q/.42),y=lerp(-90,ty,f*f)-(q>.42?16*sin(clamp((q-.42)/.2)*PI):0);xn(tx+6*(rand(i)-.5),y,27,3,1,(rand(i+3)-.5)*.6+(1-f)*4,1,1)}
  if(s.t<.9)xu(880,300+lun+130-240*sin(clamp(s.t/.9)*PI)*0,.72,{look:[0,.8],pose:'sit',smile:.6,seed:3});else xu(880,424+lun-4*38+(-62),.6,{pose:'sit',look:e>0&&a<=0?[-.9,.3]:a>0?[.9,.2]:[0,-.6],smile:.7,open:d<1?.5:.1,lh:[-130,-20+20*sin(s.t*9)],rh:[130,-20-20*sin(s.t*9)],seed:3});
  // trứng và táo
  if(e>0){const x=lerp(100,400,e),hop=-70*abs(sin(clamp(s.hit('an egg')/.8)*TAU))*(s.hit('an egg')<.8?1:0);softShadow(x,806,84,14,.35);at(x,800+hop,.05*sin(s.t*3),1.12);path('M0-206C70-206 98-106 84-58C70-12 34 0 0 0C-34 0-70-12-84-58C-98-106-70-206 0-206Z','#e9b083');path('M-6-200C54-200 78-108 66-62C56-20 28-8-4-8C-36-8-66-20-76-60C-88-108-62-200-6-200Z','#ffd2a6');oval(-34,-140,16,32,'#ffeed8',.3);eyes(2,-104,14,{gap:2.6,look:[.8,-.2]});mouth(4,-70,28,{smile:.7});done()}
  if(a>0){const x=lerp(1900,1420,a);softShadow(x,806,150,20,.35);at(x,800,-.04*sin(s.t*2.6),1.36);path('M0-190C50-230 150-210 150-110C150-30 90 6 46 0C20-6-20-6-46 0C-90 6-150-30-150-110C-150-210-50-230 0-190Z','#a81f3c');path('M-6-182C44-222 134-204 134-112C134-40 84-6 40-12C18-16-22-16-48-12C-88-6-138-40-138-112C-138-204-50-222-6-182Z','#ef3b45');oval(-84,-150,20,36,'#ff9d92',.5);curve(0,-186,6,-230,34,-252,'#6b3f2c',12);path('M22-226C50-272 110-262 122-240C96-214 50-206 22-226Z',NGOC);eyes(0,-104,19,{gap:2.6,look:[-.7,-.3]});mouth(0,-60,38,{smile:.8,open:.2});done()}
  done();if(a>.6)tag(420,112,'50–250 g',{size:66,p:clamp((a-.6)*2.5),b:MAN,r:-.02});vignette(.2)},
'bap-benh'(s){const th=clamp((s.hit('you spend')+.7)/1.9),cb=s.on('body weight',.7,.45,inOut),nghi=lerp(.235,0,cb)+.02*sin(s.t*4)*cb*exp(-max(0,s.hit('body weight'))*1.5);camera(960+40*(1-s.p),lerp(500,540,s.p),lerp(1.12,1,smooth(s.p*1.4)));
  bg('#2f8fd0','#7fd3df','#ffe6b6');rays(1500,250,{a:.16,c:'#fff3c4'});sun(1500,250,96);clouds(7,{y0:90,y1:470,s:1.15});hills(840,'#5ac8a0',{amp:50,seed:7,n:7});hills(910,'#28a083',{amp:36,seed:12,n:8});for(let i=0;i<6;i++)tree(120+i*340,900+16*(i%2),.62,{c:lay(['#1f9b78','#f2784f','#2fb88a'],i),seed:i});hills(970,'#157a68',{amp:14,seed:21,n:9});
  // bập bênh
  const px=960,py=640,L=690,l=[px-cos(nghi)*L,py-sin(nghi)*-L*-1],Lx=px-cos(nghi)*L,Ly=py-sin(nghi)*L,Rx=px+cos(nghi)*L,Ry=py+sin(nghi)*L;
  path('M960 610L1100 992H820Z',SAN2);path('M960 610L1062 992H820Z',SAN);line(870,870,1056,870,SAN4,16);
  at(px,py,nghi);box(-760,-20,1520,44,DONG2,18);box(-760,-28,1520,38,DONG,18);for(let i=0;i<14;i++)line(-690+i*106,-24,-690+i*106,6,DONG2,5);done();dot(px,py,34,MAN);dot(px-4,py-5,17,VANG);
  // chậu xu bên trái (Lx,Ly)
  at(Lx+20,Ly-24,nghi);const N=66;for(let i=0;i<N;i++){const r=i<15?0:i<28?1:i<39?2:i<48?3:i<56?4:i<62?5:6,n=[15,13,11,9,8,6,4][r],j=i-[0,15,28,39,48,56,62][r],q=th*N*1.05-i;if(q<0)continue;xn(70+(j-(n-1)/2)*37,-28-r*35,25,3,1,(rand(i)-.5)*.7,1,1)}done();
  for(let i=0;i<54;i++){const q=(s.t*1.7+rand(i))%1;if(th<=0||cb>=.9)break;const x=Lx+90+(rand(i*3)-.5)*330;g.save();fade((1-cb)*1.2);xn(x,-60+q*(Ly-120),23,3,1,q*9+i,cos(q*12+i),1);g.restore()}
  // người ngồi bên phải
  const nhun=max(0,s.hit('body weight'))<.8&&cb>.5?-14*sin(max(0,s.hit('body weight'))*8):0;at(Rx-60,Ly*0+Ry-26+nhun,nghi);folk(2,0,-2,1.95,{pose:'sit',dir:-1,look:[.9,cb>.4?-.1:-.9],open:cb<.4?.6:.2,mood:cb<.5?.8:0,smile:.7,lh:[-40,-30],rh:[70,-20]});done();
  const tx=Lx+100,ty=Ly-24-(6*37+100)*clamp(th*1.1)-60;xu(tx,ty,.72,{pose:'sit',rot:nghi*.5,look:[.9,cb>.4?0:.5],smile:.9,open:th<1?.6:.2,lh:[-140,-60+20*sin(s.t*9)],rh:[140,-60-20*sin(s.t*9)],seed:8});
  done();grass(1096,'#0f6b5e',{n:70,h:130,w:22});grass(1110,'#0a4f55',{n:46,h:170,w:28,seed:4});if(cb>.2)shock(960,540,s.hit('body weight'),{r:700,c:KEM,dur:.6,w:20})},
'ket-rong'(s){const mo=smooth((s.t+.2)/1.5),w=s.hit('no savings'),d=s.on('why does your body',.9,.2,inOut);const gz=s.on('almost no savings',1.1,.35,inOut),k=lerp(lerp(1.0,1.06,s.p),1.5,gz);camera(lerp(960,1180,gz),lerp(540,720,gz),k,.012*sin(s.t));bg('#120722','#1d0b33');
  // lòng két: tường, kệ hội tụ về tâm cửa
  const R=lerp(236,330,smooth(s.p));for(let i=0;i<8;i++){const a=i/8*TAU+PI/8;const q=lerp(.3,1,mo);poly([[960+cos(a)*250,480+sin(a)*250],[960+cos(a+TAU/8)*250,480+sin(a+TAU/8)*250],[960+cos(a+TAU/8)*1500,480+sin(a+TAU/8)*1300],[960+cos(a)*1500,480+sin(a)*1300]],mix(i%2?'#2a1248':'#331757',i<3?'#8a3f5a':'#1a6a70',.42*q))}
  for(const c of[[440,.18],[700,.11],[1060,.07]])ring(960,480,c[0],alpha('#ffcf8f',c[1]),14);
  for(const dd of[-1,1])for(let j=0;j<4;j++){const y0=300+j*122,y1=60+j*330;poly([[960+dd*300,y0],[960+dd*300,y0+9],[960+dd*1080,y1+44],[960+dd*1080,y1]],'#5a2a66');poly([[960+dd*300,y0+9],[960+dd*300,y0+16],[960+dd*1080,y1+72],[960+dd*1080,y1+44]],'#321242');for(let q=0;q<5;q++){const u=.12+q*.19,X=960+dd*lerp(300,1080,u),Y=lerp(y0,y1,u),z=lerp(.35,1.25,u);path(`M${X-34*z} ${Y+2}a${34*z} ${13*z} 0 0 0 ${68*z} 0z`,'#20092e');line(X-36*z,Y+3*z,X+36*z,Y+3*z,'#8a5a9e',5*z)}}
  // ánh sáng tràn vào
  for(let i=0;i<3;i++)poly([[960-210*mo,480],[960+210*mo,480],[960+(620+i*140)*mo,1200],[960-(620+i*140)*mo,1200]],alpha('#ffd98f',.13));
  dot(960,480,246,MAN2);dot(960,480,232,'#7b5a8f');dot(960,480,216,'#4a2a62');clip(()=>g.arc(960,480,206,0,TAU),()=>{bg('#ffe9b0','#ffbf7a');glow(960,470,300,'#ffffff',.8);for(let i=0;i<5;i++)thap(790+i*88,600,66,110+50*(i%2),'#f0935e',i);
    // xu đứng ở cửa
    xu(960,506,.86,{lung:0,look:[0,.2],open:s.t<2?.35*abs(sin(s.t*8)):.1,mood:d>0?1:0,smile:.2,rh:s.t<2.1?[136,-30+16*sin(s.t*6)]:[100,90],seed:6,sh:1});
    // cánh cửa tròn đang mở
    const ox=lerp(0,470,mo);dot(960+ox,480,206,'#5d3a78');dot(960+ox-8,474,186,'#8661a6');ring(960+ox,480,120,'#c3a1dd',14);for(let i=0;i<5;i++){at(960+ox,480,i*TAU/5+mo*5);box(-11,-150,22,150,'#ffcf6a',10);dot(0,-150,22,'#ffb03a');done()}});ring(960,480,222,alpha('#ffe7b8',.75),9);for(let i=0;i<16;i++){const a=i/16*TAU;dot(960+cos(a)*239,480+sin(a)*239,7,VANG)}
  // sàn két, một đồng xu duy nhất, mạng nhện
  const lx=lerp(1900,1400,outCubic(d)),ly=420+30*sin(s.t*2);if(d>0){const G=(x,y)=>glow(x,y,520,'#ffe46a',.42*d);G(lx,ly+80)}
  const net=(x,y,r,f)=>{at(x,y,0,f,1);for(let i=0;i<6;i++){const a=i/5*PI/2;line(0,0,cos(a)*r,sin(a)*r,'#e8dcff77',3)}for(let j=1;j<6;j++){g.beginPath();for(let i=0;i<6;i++){const a=i/5*PI/2,q=r*j/6;i?g.quadraticCurveTo(cos(a-.157)*q*.9,sin(a-.157)*q*.9,cos(a)*q,sin(a)*q):g.moveTo(q,0)}pen('#e8dcff66',3)}done()};net(-10,-10,460,1);net(1930,-10,400,-1);
  const yt=lerp(-60,240,outBack(clamp(s.t/1.6)))+14*sin(s.t*2);line(1690,-20,1690,yt,'#e8dcff88',3);dot(1690,yt+24,26,'#1b0b2e');for(const e of[-1,1])for(let i=0;i<4;i++)curve(1690,yt+24,1690+e*(40+i*4),yt-6+i*14,1690+e*(56),yt+30+i*13,'#1b0b2e',5);eyes(1690,yt+26,8,{gap:2.3,look:[-.6,.6]});
  if(d>0){dom(lx,ly,1.12,{dir:-1,glow:1,look:[.4,.9],mood:.8,smile:-.2,open:w>0?.5:.1,lh:[-80,60],rh:[100,96]});}
  softShadow(1130,958,70,12,.6);xn(1130,914,44,3,1,.12+.03*sin(s.t*3));if(w>0){glow(1130,910,170,VANG,.5);for(let i=0;i<3;i++)spark(1064+i*66,820-26*(i%2),13*outBack(clamp(w*3-i*.4)),KEM,s.t)}
  for(let i=0;i<7;i++){const u=frac(rand(i)+s.t*.05);g.save();fade(.35*sin(u*PI));dot(300+i*210,1000-u*700,5,'#ffe9b0');g.restore()}
  done();vignette(.5,'#0a0318')},
'mot-phut'(s){const h=s.hit('hurry'),go=s.hit('starts now'),nh=clamp((go+.15)/1.35),zoom=smooth(nh),mm=s.on('gets spent',.7,.2,inOut);const k=lerp(lerp(1,1.12,mm),1.9,zoom*zoom),cx=lerp(960,1180,zoom),cy=lerp(540,690,zoom);camera(cx,cy,k,.05*zoom);
  bg('#0b2f56','#0c6a7e','#1aa79b');for(let i=0;i<30;i++){const x=W*rand(i),y=430*rand(i+4);g.save();fade(.45);dot(x+20*sin(T*.4+i),y,4+10*rand(i+7),i%3?'#8df0dc':SAN4);g.restore()}
  for(let i=0;i<5;i++){g.save();fade(.38);blob(180+i*420,150+70*(i%2),120+40*rand(i),lay(['#0e8a90','#d8576a','#0e7a8a'],i),{seed:i});done()}
  // tế bào như hành tinh phía dưới
  const X=1180,Y=1240,Rr=880;glow(X,Y,Rr*1.36,'#7ff0cf',.4);dot(X,Y,Rr+16,NGOC2);for(let i=0;i<150;i++){const a=-PI*1.02+i/149*PI*1.04,r=Rr+20+15*sin(i*2.3+T*2);line(X+cos(a)*(Rr-6),Y+sin(a)*(Rr-6),X+cos(a+.006*sin(T*2+i))*(r+24),Y+sin(a)*(r+24),i%2?'#5fe0c2':'#39c4a8',9);dot(X+cos(a)*(r+26),Y+sin(a)*(r+26),8,i%2?'#a9ffe5':SAN4)}
  dot(X,Y,Rr,vgrad(Y-Rr,Y-Rr*.2,'#48d7b8','#129a94','#0a5a6e'));clip(()=>g.arc(X,Y,Rr-14,0,TAU),()=>{for(let i=0;i<30;i++){const a=-PI*rand(i),q=Rr*(.35+.6*rand(i+3)),x=X+cos(a)*q,y=Y+sin(a)*q*.96;if(i%4===0){at(x,y,rand(i)*3);oval(4,6,82,38,SAN2);oval(0,0,82,38,SAN);for(let j=0;j<5;j++)curve(-54+j*26,-24,-42+j*26,0,-56+j*26,22,SAN4,7);done()}else{dot(x,y,12+20*rand(i+5),i%3?'#8af2d255':'#ffd04d99')}}glow(1390,760,300,'#ffb27c',.5);dot(1500,860,190,'#c4457a');dot(1484,842,174,'#e0608c');dot(1450,810,90,'#f58aa6')});
  // miệng cổng trên tế bào
  oval(1180,Y-Rr+4,130,34,MAN2);oval(1180,Y-Rr+1,110,25,VANG);glow(1180,Y-Rr,240,VANG,.6);
  // vách đá + ván nhảy
  path('M-200 700C40 640 220 690 470 668C560 662 590 700 560 740C520 800 470 940 480 1300H-200Z',SAN3);path('M-200 690C40 630 220 680 470 658C540 654 570 680 556 706C400 730 120 720-200 780Z',SAN);for(let i=0;i<6;i++)dot(-40+i*92,720+12*(i%2),15,SAN4);box(330,640,440,26,DONG2,10);box(330,632,440,24,DONG,10);
  // xu nhìn từ sau vai rồi quay lại
  const quay_=h>-.3&&go<-.6?1:0,jx=lerp(560,1180,inOut(nh)),jy=nh>0?lerp(462,330,nh)-210*sin(nh*PI)*(1-nh*.35):462;
  if(nh<1){const z=nh>0?lerp(1,.16,nh):1;xu(jx,nh>0?jy:462-(go>-.55&&go<-.15?-14:0),z,{lung:!quay_&&s.t>1.0&&nh<=0?1:0,look:quay_?[-.2,.5]:[.8,.6],pose:nh>0?'fall':s.t<.8?'run':'stand',open:nh>0?.9:.35*abs(sin(s.t*8)),mood:.4,smile:.7,rh:nh>0?undefined:mm>.4?[132,-60]:[120,-8],seed:4,rot:nh*TAU*1})}
  // đồng hồ bấm
  if(nh<=0){const wx=lerp(712,1080,mm),wy=lerp(424,330,mm),wz=lerp(.6,1.9,mm);at(wx,wy,.05*sin(s.t*8),wz);box(-15,-124,30,30,DONG2,6);dot(0,0,100,MAN2);dot(0,-3,96,DONG);dot(0,-3,80,KEM);const p=frac(max(0,s.t-s.at('hurry'))/2.6);g.beginPath();g.moveTo(0,-3);g.arc(0,-3,72,-PI/2,-PI/2+TAU*(1-p));g.closePath();fill(p>.7?SAN:NGOC);dot(0,-3,42,KEM);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*66,-3+sin(a)*66,cos(a)*76,-3+sin(a)*76,MAN2,5)}at(0,-3,p*TAU);path('M-6 8L0-64L6 8Z',MAN2);done();dot(0,-3,9,MAN2);done()}
  done();if(nh>0)speedLines({n:26,a:.3*sin(nh*PI),ang:PI/2-.2,sp:3});cayBui(1960,1100,.9,'#0b4f63');vignette(.35,'#062033')},
});

// ==== src/20-cho.js
// ===== 2. KHU CHỢ (cảnh 10–17)
KZ.enter({'khu-cho':{type:'iris',x:1330,y:330,len:.7},'cong-bom':{type:'wipe',dir:'right',len:.5},'nam-khong':{type:'iris',x:760,y:560,len:.6},'thanh-rac':{type:'push',dir:'up',len:.45}});
// ---------- phu khuân vác kinesin: hai bàn chân trên dây ở y; pha = số bước đã đi (thực), bao ở trên
function chanBuoc(pha,L){const n=floor(pha),f=pha-n,q=inOut(clamp(f/.72));return n%2?[[(n+1)*L,0],[(n)*L+2*L*q,-62*sin(q*PI)]]:[[(n)*L+2*L*q,-62*sin(q*PI)],[(n+1)*L,0]]}
function dayBuoc(y,x0,x1,L,o={}){const {h=46,c='#2fc3a7',c2='#ffcf8a'}=o;box(x0,y+4,x1-x0,h*1.9,dark(c,.5),20);for(let i=floor(x0/L)-1;i*L<x1+L;i++){for(let r=0;r<2;r++){const X=i*L+r*L/2;dot(X,y+h*.62,h*.6,r?dark(c2,.12):c);dot(X-7,y+h*.46,h*.38,lite(r?c2:c,.22));dot(X+L*.25,y+h*1.36,h*.52,dark(r?c:c2,.32))}}}
function cuuVan(x,y,s,pha,o={}){const {L=150,bao=1,look=[.6,.1]}=o,F=chanBuoc(pha,L),gx=pha*L+L*.75;at(x-gx*s,y,0,s);const bob=-12*abs(sin(pha*PI)),hx=gx,hy=-300+bob;
  F.forEach(([fx,fy],i)=>{const c=i?'#7a6cf0':'#5a49c8';limb(hx+(i?14:-14),hy+20,fx,fy-34,150,150,-1,c,34);path(`M${fx-44} ${fy}c-6-40 20-62 50-58c40 4 66 30 66 52q0 10-10 10h-94q-10 0-12-4z`,i?SAN:SAN2);box(fx-44,fy-12,118,12,MAN2,6)});
  line(hx,hy,hx,hy-260,'#5a49c8',44);line(hx-6,hy,hx-6,hy-260,'#8f80ff',22);
  if(bao){const by=hy-560;for(const d of[-1,1])limb(hx,hy-200,hx+d*170,by+170,130,140,d,'#7a6cf0',30);blob(hx+8,by+14,330,'#a8431c',{amp:.035,seed:2,sp:.8});blob(hx,by,322,'#e88a44',{amp:.035,seed:2,sp:.8});g.save();g.beginPath();smoothPts(blobPts(hx,by,322,{amp:.035,seed:2,sp:.8}));g.clip();for(let i=0;i<4;i++)curve(hx-330,by-190+i*130,hx,by-110+i*130,hx+330,by-190+i*130,'#c96a2c',16);dot(hx+120,by+130,300,'#a8431c44');box(hx-150,by-40,130,120,NGOC,16);for(let i=0;i<4;i++){line(hx-160+i*42,by-50,hx-150+i*42,by-24,KEM,7);line(hx-160+i*42,by+66,hx-150+i*42,by+92,KEM,7)}g.restore();oval(hx-110,by-190,70,34,'#ffc994',-.5);path(`M${hx-50} ${by-312}q50-60 100 0l34-60q-84-40-168 0z`,'#a8431c')}
  blob(hx+6,hy-90,92,'#4a3ab0',{amp:.03,seed:5});blob(hx,hy-96,88,'#8f80ff',{amp:.03,seed:5});eyes(hx+22,hy-112,20,{gap:2.4,look,lid:.28,lidc:'#6d5de0'});mouth(hx+26,hy-66,34,{smile:.25});done()}
// ---------- bác bơm gác cổng. mo = -1 mở vào trong (trái), 0 đóng, 1 mở ra ngoài (phải)
function bacBom(x,y,s,mo,o={}){const {look=[0,0],open=.1,mood=-.4,lh,rh}=o;at(x,y,0,s);const c='#ff9a3d',c2='#c2561c';
  for(const d of[-1,1]){at(d*92,0,d*(mo===0?0:mo*d>0?.2:-.06)*abs(mo));g.beginPath();g.roundRect(d>0?-62:-78,-340,140,680,64);fill(dark(d>0?NGOC2:NGOC,.35));g.beginPath();g.roundRect(d>0?-62:-78,-348,132,676,64);fill(d>0?'#16a08e':NGOC);for(let i=0;i<5;i++)dot(d*30,-240+i*120,18,alpha(NGOC4,.45));done()}
  path('M-250-560C-280-420-230-330-120-326H120C230-330 280-420 250-560C230-690-230-690-250-560Z',c2);path('M-250-566C-276-430-230-346-120-340H100C200-346 246-430 236-566C216-690-230-690-250-566Z',c);oval(-120,-600,60,24,'#ffd09a',-.35);path('M-262-590C-250-740 250-740 262-590Q0-640-262-590Z',SAN2);box(-286,-612,572,34,SAN3,16);dot(0,-668,24,VANG);
  eyes(0,-490,36,{gap:2.7,look,mood,bc:MAN2,lid:.12,lidc:'#e07a28'});path('M-112-420Q0-476 112-420Q60-392 0-410Q-60-392-112-420Z',MAN);if(open>.1)mouth(0,-396,70,{open,smile:.5});done();
  const L=lh||[x-330*s,y-260*s],R=rh||[x+330*s,y-260*s];const a=limb(x-230*s,y-440*s,L[0],L[1],230*s,240*s,1,c2,58*s),b=limb(x+230*s,y-440*s,R[0],R[1],230*s,240*s,-1,c2,58*s);for(const q of[a,b]){dot(q[0],q[1],46*s,c);dot(q[0]-6,q[1]-8,28*s,'#ffc07a')}}
// ---------- phố chợ nhiều tầng nhìn từ trên cao
function choTang(cam,o={}){const {bat=1}=o,R=[[556,.32,12,.3],[690,.52,9,.5],[912,.86,6,.8]];R.forEach(([y,z,n,p],r)=>{const dy=(1-cam)*(120+r*210)*p,Y=y+dy;hills(Y-60*z,lay(['#f0b98a','#e08a72','#a8486a'],r),{amp:16,seed:31+r*7,n:10});
    // ngõ xu chảy
    const bx=t=>[lerp(-80,W+80,t),Y+58*z+20*z*sin(t*7+r*2)];g.beginPath();for(let i=0;i<=30;i++){const q=bx(i/30);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}pen(alpha('#fff0c0',.4),62*z);
    for(let i=0;i<n;i++){const X=(i+.5+(r%2)*.35-.2)*W/n+30*(rand(i+r*5)-.5),c=lay([SAN,'#ffb03a','#8b7cf5','#ff7fa8',NGOC],i*2+r);quay(X,Y-8*z,z*.62,{c1:c,c2:KEM,mat:lay([SAN2,NGOC2,'#5a3f9e'],i+r),seed:i+r*3,bat});if(r>0&&i%2===0)dan(i+r*3,X+190*z,Y+8*z,z*.62,{di:1,dir:i%4?1:-1})}
    if(bat)for(let i=0;i<34-r*5;i++){const q=bx(frac(i/(34-r*5)+T*.03*(r%2?-1:1)));xn(q[0],q[1]-6*z,(9+22*z)*(.9+.2*rand(i)),i%7?3:2,i%7?1:0,.2*sin(T*7+i),1,z>.4?1:0)}
    if(r<2)day(-60,Y-330*z,W*.52,Y-300*z,130*z,MAN2,4,7,bat);if(r<2)day(W*.5,Y-310*z,W+60,Y-340*z,130*z,MAN2,4,7,bat)})}
KZ.film({
'khu-cho'(s){const c=smooth(s.t/s.d*1.15),b=s.on('a billion of us',.8,.3,inOut);camera(960,lerp(470,560,c),lerp(1.22,1,c)+.10*b);troiCho({y:560,c:['#0f6476','#37b3a4','#ffe0a6','#ffc08c']});glow(1420,300,420,'#fff0b8',.6);phoXa(200+s.t*14,560,{c1:'#f4ad84',c2:'#259c98'});
  // dây cáp lớn vắt ngang trời, có phu vác đi
  g.save();curve(-200,330,700,130,2200,300,dark(NGOC2,.2),34);curve(-200,322,700,122,2200,292,'#58d3b8',14);g.restore();for(let i=0;i<4;i++){const u=frac(i/4+s.t*.02),q=quad([-200,322],[700,122],[2200,292],u);cuuVan(q[0],q[1]-6,.15,s.t*1.4+i*.6,{})}
  choTang(c);const z=1.0;at(330,880+(1-c)*430,.03*sin(s.t*2));path('M-420 190Q0 120 460 200V600H-420Z',SAN3);path('M-420 178Q0 108 460 190L450 214Q0 140-420 206Z',SAN);xu(0,-10,1.1,{look:[.8,-.5],smile:1,open:.4*abs(sin(s.t*7)),rh:[128,-70+18*sin(s.t*5)],seed:3});done();
  done();// tiền cảnh
  at(1700,-30+40*(1-c),0,1.35);mai(0,0,820,150,SAN,KEM,8,40);done();for(let i=0;i<3;i++)denLong(1430+i*250,230+18*sin(s.t*1.3+i)+30*(1-c),36,VANG);vignette(.25,'#062f3d')},
'quay-hang'(s){const b=s.on('At that one',.9,.4,inOut),e=s.on('Everything has a price',1.0,.3,inOut),j=s.on('almost everyone',1.0,.2,inOut),cx=lerp(lerp(lerp(760,2050,b),1390,e),2330,j),k=lerp(lerp(1.28,.84,e),1.75,j);camera(cx,lerp(lerp(560,500,e),640,j),k);
  bg('#0c5a6e','#1fa197','#ffd39a','#ffc089');at(0,0);phoXa(cx*.35,860,{c1:'#f0a37c',c2:'#1b8a8c'});done();for(let i=-1;i<3;i++){day(i*1000-100,-40,i*1000+1000,-60,260,MAN2,7,9)}g.save();g.translate(cx*.12-160,0);datCho(884,{});g.translate(1600,0);datCho(884,{});g.restore();box(-900,1250,4600,500,'#0a3f52');
  // quầy 1: ri-bô-xôm ráp prô-tê-in
  quay(760,960,1.62,{c1:SAN,c2:KEM,mat:'#a83e5e',w:560,seed:1,hang(){loTien(-218,-128,.9,.35+.5*e)},sau(){}});
  {const n=floor(3+s.t*2.6),X=820,Y=770;blob(X+8,Y-190+8,168,'#5a3f9e',{seed:3,amp:.04});blob(X,Y-190,164,'#8b7cf5',{seed:3,amp:.04});blob(X+10,Y-30,124,'#5a3f9e',{seed:8,amp:.04});blob(X,Y-38,120,'#a698ff',{seed:8,amp:.04});oval(X-70,Y-268,46,20,'#d5cdff',-.5);eyes(X-10,Y-206,24,{gap:2.6,look:[-.8,.5]});mouth(X-10,Y-150,40,{smile:.8,open:.2});
   for(let i=min(n,15);i>=0;i--){const p=i+frac(s.t*2.6),q=[X-120-p*38,Y-74+46*sin(p*.75)+p*5];dot(q[0]+3,q[1]+4,24,'#00000033');dot(q[0],q[1],24,lay([SAN,VANG,NGOC,'#ff7fa8','#3f9be8'],n-i+20));dot(q[0]-6,q[1]-7,8,'#ffffff99')}
   limb(X-110,Y-60,X-150,Y-80+10*sin(s.t*16),70,60,1,'#5a3f9e',26);limb(X+110,Y-60,X+210,Y-10+14*sin(s.t*8),70,70,-1,'#5a3f9e',26);dot(X-150,Y-80+10*sin(s.t*16),20,'#d5cdff');dot(X+210,Y-10+14*sin(s.t*8),20,'#d5cdff')}
  box(760-453,753,906,207,'#a83e5e',18);box(760-453,753,906,36,'#c9607c',14);for(let i=0;i<5;i++){box(350+i*166,810,140,90,'#8a2f50',14);dot(420+i*166,855,14,'#c9607c')}loTien(420,756,1.6,.5+.4*e,1);
  mai(760,280,1024,150,SAN,KEM,9,46);
  // quầy 2: chép tin
  quay(2050,960,1.62,{c1:'#ffb03a',c2:KEM,mat:NGOC2,w:560,seed:5,hang(){loTien(218,-128,.9,.35+.5*e)}});
  {const X=2010,Y=700;box(X-190,Y-170,300,190,NGOC3,30);box(X-190,Y-178,290,184,'#17b39a',30);box(X-150,Y-140,130,60,MAN2,12);for(let i=0;i<3;i++)dot(X+10+i*32,Y-108,11,lay([SAN,VANG,KEM],i+floor(s.t*4)));const cuon=s.t*130;
    // dải chữ chạy ra bên phải
    for(let i=0;i<13;i++){const u=i*58+(cuon%58),x=X+100+u,y=Y-60+26*sin(u*.012+s.t*2)-u*.32,a=.12;if(u>690)continue;at(x,y,a*cos(u*.012+s.t*2)*2);box(-30,-40,61,80,'#fff6dc');const c=lay([SAN,NGOC,VANG,'#7a6cf0'],floor(rand(floor(cuon/58)-i+90)*4));box(-20,-28,40,56,c,9);box(-20,-28,40,14,'#ffffff55',7);done()}
    dan(3,X-40,Y+110,1.55,{k:1,c:'#ff7fa8',look:[.7,.2],lh:[-60,-60],rh:[70,-116+10*sin(s.t*12)],dir:1,open:.2,mu(y){path(`M-52 ${y-34}Q0 ${y-96} 52 ${y-34}Z`,KEM);box(-60,y-40,120,14,SAN2,6)}})}
  box(2050-453,960-207,906,207,NGOC2,18);box(2050-453,960-207,906,36,lite(NGOC2,.28),14);for(let i=0;i<5;i++)box(1640+i*166,810,140,90,dark(NGOC2,.18),14);
  loTien(2380,756,1.7,.9,1);mai(2050,280,1024,150,'#ffb03a',KEM,9,46);
  // xu trả tiền ở cả hai quầy
  for(const[jx,sx,ph]of[[400,130,0],[2380,2700,.5]])for(let i=0;i<4;i++){const u=frac(s.t*.8+i/4+ph),x=lerp(sx,jx,u),y=lerp(940,590,u)-280*sin(u*PI);xn(x,y,30,u<.9?3:2,u<.9?1:.2,u*7,1,1)}
  dan(1,190,1030,1.35,{k:5,look:[.8,-.2],open:.3,rh:[110,-150]});dan(2,1300,1040,1.4,{k:0,c:'#3f9be8',look:[e>.4?.6:.8,-.3],di:1});dan(5,2740,1036,1.35,{k:4,look:[-.8,-.2],dir:1,lh:[-120,-140]});
  xu(lerp(1080,1560,b),880,1.0,{pose:b>0&&b<1?'run':'stand',look:[b<.5?-.7:.7,-.3],smile:.8,open:.35*abs(sin(s.t*7)),lh:b<.5?[-140,-20]:undefined,rh:b>.6&&e<.5?[140,-20]:undefined,seed:6,bong:true});
  done();vignette(.22,'#0a2a3a')},
'phu-khuan-vac'(s){const pha=.5+s.t*1.05,L=330,e=s.on('every single step',.8,.4,inOut);const xa=s.on('He walks along',1.1,.35,inOut);camera(lerp(960,1010,e),lerp(lerp(250,520,xa),800,e),lerp(lerp(1.7,.94,xa),1.75,e),lerp(lerp(.07,-.05,xa),.04,e));
  // ngước nhìn trời từ đáy phố
  bg('#ffe0a6','#ffb380','#d9617a','#5a2a70');rays(960,1230,{a:.13,c:'#fff2c8',n:18});for(const d of[-1,1])for(let i=0;i<5;i++){const w=200-i*20,x=960+d*(980-i*70),h=960-i*165;poly([[x-w,1400],[x+w,1400],[x+w*.62-d*40,1080-h],[x-w*.62-d*40,1080-h]],mix('#0c4f66','#c4607c',i*.16));dot(x-d*40,1080-h,w*.62,mix('#0c4f66','#c4607c',i*.16));for(let r=0;r<h/130;r++)for(let q=-1;q<2;q++)if(rand(i*7+r+q+9)<.6)box(x-d*(20+r*3)+q*50-12,1040-r*110-(1100-1080),24,34,'#ffd98f',10)}
  clouds(4,{y0:80,y1:360,c:'#ffe9cd',a:.45,s:1.2});for(let i=0;i<5;i++)denLong(180+i*400+20*sin(s.t+i),130+60*(i%2),24,lay([VANG,SAN4],i));
  hills(1050,'#3a1450',{amp:18,seed:2,n:9});
  // dây rất mảnh so với bao, cuộn theo bước
  const y=838,ox=pha*L*.5;curve(-200,y-150,960,y-120,2200,y-160,alpha(MAN2,.35),8);g.save();g.translate(-(pha*L*.62%L)-L,0);dayBuoc(y,0,W+L*3,L*.62/1,{h:30});g.restore();
  // bao to gần kín trời: phu đứng giữa khung, dây trôi
  const m=.62;cuuVan(960+150*m*0,y,1.0*m*1.42,pha,{L:L*.62/(m*1.42),look:[.6,.5]});
  // mỗi bước một xu cũ rơi xuống, một xu mới bay vào
  for(let k=0;k<3;k++){const n=floor(pha)-k,q=(pha-n-0)/1.05-.35;if(q>0&&q<2.2&&n>=0){xn(960+60*m-q*230,y+30+q*q*420-q*120,40,2,0,q*4,cos(q*5),1);burst(1010,y-4,q,{n:9,r:130,size:11,dur:.4,seed:n+3,c:[VANG,KEM]})}}
  {const f=frac(pha),n=clamp(f/.6);xn(lerp(1750,1130,n),lerp(1100,y-20,n)-260*sin(n*PI),38,3,1,n*6,1,1)}
  dan(4,330,1100,1.4,{k:1,look:[.6,-1],open:.4,mood:.6});dan(1,1610,1110,1.35,{k:4,look:[-.6,-1],open:.3});xu(540,950,.95,{look:[.6,-1],smile:.7,open:.3*abs(sin(s.t*8)),rh:[110,-90],chan:0,seed:2});
  done();vignette(.25,'#2a0a35')},
'tam-na-no'(s){const st=s.at('He does not complain'),pha0=(s.t*.62)+.34,L=760,pha=pha0,F=chanBuoc(pha,L),cam=pha*L+L*.72,do_=s.on('One step',.7,-.1,outCubic)*s.off('He just takes',.4);
  bg('#5a2a70','#c4526f','#ffb380');for(let i=0;i<16;i++){const x=frac(rand(i)-cam*.0001)*2300-150;g.save();fade(.35);dot(x,120+500*rand(i+5),60+90*rand(i+2),lay(['#ffd0a0','#ff8f7a','#7a3a80'],i));g.restore()}
  g.save();g.translate(-((cam*.35)%700),0);for(let i=-1;i<5;i++){thap(200+i*700,900,210,430,'#5b3a72',i+3);thap(520+i*700,900,150,300,'#8a4a78',i+8)}g.restore();
  camera(cam,540,1);const y=800;dayBuoc(y,cam-1300,cam+1300,L,{h:150,c:'#23b79b',c2:'#ffbf78'});
  // xu đỡ dưới gót: đang được tiêu
  const n=floor(pha),f=pha-n;for(let k=-1;k<3;k++){const X=(n+k)*L+L,het=k<0||(k===0)||(k===1&&f>.72);if(k>=0||true){at(X-150,y-34,0);const d=(n+k+20)%1;done()}}
  // hai bàn chân khổng lồ
  F.map((q,i)=>[q,i]).sort((a,b)=>b[0][1]-a[0][1]).forEach(([[fx,fy],i])=>{const Y=y-20+fy*3.6,c=i?SAN:'#ff8a5c',c2=i?SAN2:'#c9502c';softShadow(fx+20,y-8,240*(1+fy/140),24,.4);const hx=cam+(i?40:-40);limb(hx,-560,fx-20,Y-160,640,640,-1,'#4a3ab0',118);limb(hx-10,-560,fx-32,Y-166,640,640,-1,'#8f80ff',84);
    path(`M${fx-190} ${Y-10}C${fx-220} ${Y-160} ${fx-120} ${Y-260} ${fx+10} ${Y-236}C${fx+110} ${Y-220} ${fx+150} ${Y-150} ${fx+240} ${Y-112}C${fx+300} ${Y-80} ${fx+300} ${Y-10} ${fx+270} ${Y-4}Z`,c2);path(`M${fx-190} ${Y-24}C${fx-216} ${Y-170} ${fx-124} ${Y-264} ${fx+2} ${Y-244}C${fx+100} ${Y-226} ${fx+140} ${Y-160} ${fx+226} ${Y-122}C${fx+270} ${Y-96} ${fx+280} ${Y-40} ${fx+262} ${Y-30}Z`,c);box(fx-196,Y-34,476,40,MAN,18);for(let j=0;j<4;j++){box(fx+10+j*38,Y-206+j*20,14,58,KEM,7)}oval(fx-90,Y-190,46,20,lite(c,.4),-.6);
    // hộc trả tiền ở gót
    box(fx-150,Y-122,112,66,MAN2,16)});
  const w=clamp((f)/.5),fx=F[n%2?0:1][0],Yx=y-20-88;xn(fx-94,Yx,27,f>.62?2:3,f>.62?0:1,.1*sin(s.t*20),1,1);{const q=f/.6;if(q<1){const mv=F[n%2?1:0];xn(mv[0]-94,y-108+mv[1]*3.6,27,3,1,.2*sin(s.t*9),1,1)}else{const mv=F[n%2?1:0];xn(mv[0]-94-(f-.6)*500,y-108-240*sin((f-.6)*4)+(f-.6)*300,27,2,0,f*9,1,1)}}
  if(f>.72)shock((n+2)*L,y-20,(f-.72)/.62,{r:420,c:KEM,dur:.5,w:16});
  done();
  // thước đo giữa hai dấu chân
  if(do_>0){g.save();fade(do_);const x0=960-L/2,yy=968;box(x0-30,yy-40,L+60,92,KEM,14);for(let i=0;i<=16;i++)line(x0+i*L/16,yy-38,x0+i*L/16,yy-38+(i%2?18:32),SAN2,5);text(960,yy+18,'8 nm',50,{c:SAN2,w:900});g.restore()}
  xu(1690,300+10*sin(s.t*2),.95,{look:[-.7,.8],smile:.5,open:.3*abs(sin(s.t*7)),mood:.3,lh:[-130,30],chan:1,pose:'sit',seed:9});box(1560,390,380,26,DONG2,12);box(1560,384,380,22,DONG,12);line(1900,384,1980,220,MAN2,8);vignette(.3,'#052a38')},
'cong-bom'(s){const o1=s.hit('Three sodium out'),i1=s.hit('two potassium in'),c1=s.hit('one coin'),xx=lerp(960,900,s.on('one coin',.7,.3,inOut)),kk=lerp(1.0,1.18,s.on('one coin',.7,.3,inOut));camera(xx,lerp(540,520,s.p),kk);
  // trái: chợ; phải: biển ngoài thành
  box(-200,-200,1260,1600,vgrad(0,1080,'#127a80','#2fb7a0','#ffcf96'));g.save();g.beginPath();g.rect(-200,-200,1200,1600);g.clip();phoXa(500,740,{c1:'#ef9f7a',c2:'#1b8a8c'});datCho(900);day(-100,60,900,20,160,MAN2,6,8);quay(190,930,.95,{c1:'#ffb03a',seed:4});g.restore();
  box(960,-200,1300,1600,vgrad(0,1080,'#1c2f7e','#3551b4','#2a2470'));g.save();g.beginPath();g.rect(960,-200,1300,1600);g.clip();for(let i=0;i<5;i++)curve(960,150+i*200,1400,90+i*200+30*sin(s.t+i),2100,170+i*200,'#6f8af022',44);bubbles(16,{x0:1000,w:900,c:'#a8c0ff'});for(let i=0;i<13;i++){const x=1330+rand(i)*560+20*sin(s.t*.8+i),y=80+rand(i+3)*930+16*sin(s.t+i*2);ion(x,y,24+10*rand(i+8),i%6?'Na':'K',0)}hills(1010,'#1a1a58',{amp:30,seed:5,n:9});g.restore();
  // tường màng dựng đứng
  g.save();g.translate(960,0);g.rotate(PI/2);mang(0,104,{c:SAN,c2:SAN2,x0:-140,x1:1240,r:25,ho:[[270,850]]});g.restore();
  // bóng muối
  const nem=(k,q)=>{const u=clamp(q/.55);return[lerp(1140,1530+k*92,outCubic(u)),lerp(520,240+k*190,u)-170*sin(u*PI)+14*sin(s.t+k)]},A=o1+.25;
  const tr=k=>A-k*.42;const rh=o1>-.6&&o1<1.35?[1290+60*cos(o1*7.4),430-90*sin(o1*7.4)]:i1>-.3&&i1<1.1?[lerp(1500,1220,clamp((i1)/.8)),430]:[1300,470],lh=o1<-.05?[680,600]:c1>-.4?[650,620+8*sin(s.t*6)]:i1>.4&&c1<-.4?[660,560]:[700,540];
  bacBom(960,636,.72,o1>-.3&&o1<1.4?1:i1>0&&i1<1.4?-1:0,{look:c1>-.4?[-.9,.5]:o1>-.4&&i1<0?[.9,-.1]:i1>=0?[.6,.2]:[-.6,.2],open:c1>-.2?.5:.1,mood:c1>-.4?0:-.5,lh,rh});
  for(let k=0;k<3;k++){const q=tr(k);if(q<0)ion(380+k*120,810-(k%2)*30-8*abs(sin(s.t*5+k)),54,'Na');else{const p=nem(k,q);ion(p[0],p[1],54,'Na',q>.55?1:0)}}
  for(let k=0;k<2;k++){const q=i1+.1-k*.4,u=inOut(clamp(q/.8));if(q>0)ion(lerp(1500+k*80,640+k*112,u),lerp(620+k*130,905-34*k,u)-(u>0&&u<1?120*sin(u*PI):0),58,'K');else if(o1>.9)ion(1500+k*80+10*sin(s.t*2),620+k*130,58,'K')}
  // đồng xu tới trả tiền
  const den=s.on('That will be',.6,.2,outCubic);xu(lerp(140,440,den),700,1.12,{pose:den>0&&den<1?'run':'stand',look:[.9,-.4],mood:c1>0?1:.3,open:c1>0?.4:.1,smile:c1>0?-.1:.6,rh:c1>-.3?[150,-10]:undefined,seed:4,bong:true});
  done();if(o1>0&&i1<.1)tag(1500,120,'3',{size:96,p:clamp(o1*3),b:'#d9661c'});if(i1>.1&&c1<.4)tag(420,150,'2',{size:96,p:clamp((i1-.1)*3),b:'#5a3fd0'});vignette(.2,'#0a1a3a')},
'nam-khong'(s){const q=s.hit('swallow'),z=s.on('these gates',.9,.3,inOut);camera(lerp(960,900,z),lerp(540,560,z),lerp(1,1.42,z),lerp(-.06,-.02,z)+.01*sin(s.t*.6));
  // phòng khách nhìn từ trần
  bg('#d98a5c');for(let i=0;i<13;i++){box(-300,-120+i*110,2500,104,i%2?'#e09a68':'#d48453');for(let j=0;j<4;j++)line(-200+j*640+(i%2)*300,-120+i*110,-200+j*640+(i%2)*300,-16+i*110,'#b86a42',5)}
  at(980,590,.05);box(-760,-420,1520,840,SAN3,40);box(-740,-404,1480,808,'#a83e5e',36);box(-690,-354,1380,708,SAN,30);for(let i=0;i<12;i++)for(const d of[-1,1])poly([[-660+i*115,d*330],[-602+i*115,d*280],[-544+i*115,d*330]],VANG);done();
  // ghế dài
  at(940,560,-.04);softShadow(20,40,760,330,.3);box(-720,-250,1440,500,NGOC3,90);box(-712,-262,1424,480,NGOC,86);box(-600,-150,1210,330,'#35cdb0',50);line(0,-150,0,180,NGOC2,8);box(-690,-240,130,440,NGOC2,60);box(560,-240,130,440,NGOC2,60);box(-560,-134,260,300,'#ffcf6a',46);box(-548,-126,236,276,VANG,40);
  // người nằm, nhìn từ trên
  const tho=1+.012*sin(s.t*2.2),lg='#5a49c8',ao='#fff0cf',da='#c9805a';limb(140,-20,500,-70,190,190,-1,lg,96);limb(140,70,520,86,190,200,1,'#7a6cf0',96);oval(560,-74,60,38,KEM,.3);oval(584,92,60,38,KEM,-.2);limb(-150,-60,-40,-206,120,120,1,da,54);limb(-140,100,20,190,120,130,-1,da,54);dot(-34,-210,32,da);dot(26,190,32,da);g.save();g.translate(0,16);g.scale(tho,tho);path('M-230-96C-120-150 80-136 190-104C230-60 230 70 190 116C70 144-120 156-230 104C-262 60-262-50-230-96Z',ao);path('M-230 60C-120 110 80 100 200 66C196 90 196 104 190 116C70 144-120 156-230 104Z','#e2c79a');g.restore();
  oval(-380,10,150,136,MAN);oval(-366,14,110,104,da);path('M-500-40C-470-150-330-150-276-60C-330-90-420-90-470 0Z',MAN);for(const d of[-1,1]){curve(-330,14+d*42-14,-318,14+d*42,-330,14+d*42+14,MAN2,7)}curve(-296,-2,-282,14,-296,30,MAN2,6);
  // đường xu trong người
  const D=[[-250,14],[-80,20],[120,8],[330,-30],[470,-60]];g.beginPath();D.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));pen('#ff9c8655',74);g.beginPath();g.moveTo(140,40);g.lineTo(340,86);g.lineTo(480,88);pen('#ff9c8655',60);
  for(let i=0;i<20;i++){const p=frac(i/20+s.t*.11)*4,k=min(3,floor(p)),f=p-k,x=lerp(D[k][0],D[k+1][0],f),y=lerp(D[k][1],D[k+1][1],f);xn(x,y,22,3,1,.3*sin(s.t*5+i),1,1)}for(let i=0;i<9;i++){const p=frac(i/9+s.t*.12);xn(lerp(140,480,p),lerp(40,92,p),20,3,1,.3*sin(s.t*5+i),1,1)}done();
  // bàn nhỏ, sách, mèo
  dot(1660,220,150,DONG2);dot(1654,212,144,DONG);dot(1620,190,44,KEM);dot(1620,190,34,'#7a3f22');at(1720,260,.4);box(-50,-36,100,72,SAN2,6);box(-44,-30,88,60,KEM,4);done();at(300,920,-.3+.03*sin(s.t*2));oval(0,0,120,86,'#3a2a5a');oval(-90,-40,56,50,'#3a2a5a');poly([[-130,-70],[-124,-116],[-96,-84]],'#3a2a5a');poly([[-76,-84],[-52,-116],[-50,-66]],'#3a2a5a');curve(80,40,170,60,150,-50+10*sin(s.t*3),'#3a2a5a',26);for(let i=0;i<3;i++)curve(-20+i*34,-60,-10+i*34,-20,-20+i*34,20,'#54407c',10);done();
  // kính phóng: cứ bốn đồng thì một đồng vào miệng cổng
  if(z>0){const R=236*outBack(clamp(z*1.2)),X=930,Y=560;dot(X+8,Y+14,R+26,'#2a0a3555');dot(X,Y,R+22,MAN);dot(X,Y,R+8,VANG);clip(()=>g.arc(X,Y,R,0,TAU),()=>{g.fillStyle=vgrad(Y-240,Y+240,'#0c5a6e','#27a99a');g.fillRect(X-300,Y-300,600,600);g.save();g.translate(X+0,Y+150);mang(0,44,{c:SAN,c2:SAN2,x0:-300,x1:300,r:15,ho:[[40,170]]});g.restore();const nh=frac(s.t*.9),mo=nh<.5?sin(nh*2*PI):0;at(X+105,Y+150,0,.23);path('M-230-300C-260 0-250 230-140 240H140C250 230 260 0 230-300Z','#c2561c');path('M-236-310C-256 0-240 214-140 224H120C220 214 236 0 220-310Z','#ff9a3d');oval(0,-310,228,74+46*mo,MAN2);oval(0,-300,190,50+40*mo,SAN2);eyes(0,-120,52,{gap:2.6,look:[0,-1]});mouth(0,0,100,{smile:.8});done();
      for(let i=0;i<5;i++){const u=(i+frac(s.t*.9/4))/4,k=((i-floor(s.t*.9/4))%4+4)%4===0,x=X-290+u*560,y=Y-40+8*sin(s.t*5+i),vao=k?clamp((x-(X+40))/90):0;xn(lerp(x,X+105,vao),y+vao*150,40*(1-.6*vao),3,k&&vao>.7?0:1,.15*sin(s.t*6+i),1,1)}});ring(X,Y,R+8,DONG2,5)}
  done();if(q>0)tag(1500,890,'≈ 1/4',{size:92,p:clamp(q*2.4),b:SAN2,r:-.04});vignette(.25,'#3a1030')},
'den-luot'(s){const h=s.hit('one bead'),d=s.hit('changes shape'),b=s.hit('flies out'),m=inOut(clamp((d+.1)/.75)),bay=max(0,b+.05);const sh=shake(d>0&&d<.5?14:0);camera(lerp(930,1040,m)+sh[0],540+sh[1],lerp(1.12,1,m),lerp(0,.03,m));
  // trong lòng cổng: trái là chợ, phải là biển ngoài
  bg('#b84f1e');box(-400,-300,1100,1700,hgrad(-300,500,'#8ff0d2','#1b9a92'));clip(()=>g.rect(-400,-300,1100,1700),()=>phoXa(400,840,{c1:'#ffc28f',c2:'#2aa79c'}));for(let i=0;i<9;i++)for(let j=0;j<8;j++){dot(740+i*66+(j%2)*33,150+j*96,46,(i+j)%2?'#c95a22':'#bd5320');dot(730+i*66+(j%2)*33,140+j*96,20,'#d96a2c')}box(1240,-300,1200,1700,hgrad(1240,1920,'#24308a','#4d6fdc'));for(let i=0;i<8;i++)ion(1560+rand(i)*400,60+i*140+14*sin(s.t+i),26+10*rand(i+3),i%4?'Na':'K',0);
  for(const x of[700,1240]){for(let j=0;j<9;j++)dot(x+22*sin(j*1.9),130+j*100,84,'#a8431c');for(let j=0;j<9;j++)dot(x-8+22*sin(j*1.9),124+j*100,68,j%2?'#e0722f':'#d0622a')}
  // hai vách
  const vach=(x,r,d,c)=>{at(x,540,r);const f=d>0?1:-1;path(`M${-190*f}-760C${-70*f}-520 ${-230*f}-330 ${-96*f}-150C${-30*f}-40 ${-150*f} 120 ${-90*f} 260C${-40*f} 440 ${-190*f} 560 ${-150*f} 800H${340*f}V-760Z`,dark(c,.35));path(`M${-150*f}-760C${-36*f}-520 ${-196*f}-330 ${-62*f}-150C${4*f}-40 ${-116*f} 120 ${-56*f} 260C${-6*f} 440 ${-156*f} 560 ${-116*f} 800H${340*f}V-760Z`,c);for(let i=0;i<9;i++)dot(f*(60+130*rand(i)),-620+i*150,26+26*rand(i+4),alpha(lite(c,.3),.5));done()};
  // vách trái khép dần, vách phải mở dần
  const lx=lerp(210,560,m),rx=lerp(1330,1640,m);
  box(-400,850,2900,700,'#a8431c');for(let i=0;i<13;i++)dot(60+i*160,872,92,i%2?'#e0722f':'#d0622a');for(let i=0;i<13;i++)dot(40+i*160,846,40,'#ffb072');
  box(-400,-500,2900,640,'#a8431c');for(let i=0;i<13;i++)dot(60+i*160,136,82,i%2?'#d0622a':'#e0722f');
  // xu trong khe + ba quả bóng muối
  for(let k=0;k<3;k++){const q=bay-(2-k)*.16,u=q>0?q:0;ion(1010+k*138+u*1500*(1+.1*k),(k%2?640:740)-u*(420-k*220),78,'Na',u>.02?0:1)}
  const X=760,Y=640+(h>0?6*sin(s.t*30)*exp(-h*3):0),het=h>0;xu(X,Y,1.45,{b:het?2:3,sh:1-.9*clamp(h/.4),look:h<-.6?[-.6,.1]:h<.7?[.1,-1]:[.9,-.2],mood:1,open:h>-.2&&h<.7?.9:het?0:.15,smile:het?-.6:.1,lh:[-128,-20],rh:[126,-10],seed:3,t:s.t});
  const hx=hatXu(2,{t:s.t,seed:3}),px=X+hx[0]*1.45,py=Y+hx[1]*1.45,v=clamp((h+.8)/.7),l=het?outCubic(h/.7):0;if(het&&l<1){glow(px,py-l*400,130,VANG,.7);dot(px,py-l*400,43,SAN);shine(px,py-l*400,42,.8)}if(h>-.8&&l<1)tayEn(lerp(px+40,px,v),lerp(py-620,py,outCubic(v))-l*400,.72,-PI/2+.06,{mo:het?.5:lerp(1.1,.55,v),c:'#ff9a3d'});burst(px,py,h,{n:20,r:320,size:18,dur:.6,c:[VANG,KEM]});
  vach(lx,lerp(.0,.26,m),-1,'#1cae98');vach(rx+90,lerp(-.24,.12,m),1,'#ffa04d');if(bay>0)speedLines({n:20,a:.3*clamp(1.4-bay),sp:-3});
  done();vignette(.4,'#2a0a18')},
'thanh-rac'(s){const n1=s.hit('No shine'),r=s.hit('garbage'),ch=s.t;const xa=s.on('One minute',1.0,.35,inOut),rc=s.on('already garbage',.8,.2,inOut);camera(lerp(lerp(1360,960,xa),1180,rc),lerp(lerp(700,540,xa),720,rc),lerp(lerp(2.0,1.0,xa),1.42,rc),lerp(lerp(.05,0,xa),-.06,rc));
  bg('#1d3f5a','#3d7480','#c98f7c');phoXa(900,560,{c1:'#7a6f8c',c2:'#33566e',a:.9});for(let i=0;i<4;i++)denLong(300+i*460,70+26*(i%2),24,VANG,.8);
  // tường màng bên phải, nhìn sát đất
  g.save();g.translate(1720,0);g.rotate(PI/2);mang(0,150,{c:'#c44a5c',c2:SAN3,x0:-140,x1:1000,r:38});g.restore();box(1870,-100,200,1300,'#141b4a');
  // dân và xu mới đi ngang phía sau
  for(let i=0;i<7;i++){const x=frac(i/7+s.t*.055*(i%2?1:-1)+.02*i)*2200-150;i%3?xu(x,640,.72,{pose:'run',dir:i%2?1:-1,look:[.6,.1],smile:.9,seed:i,t:s.t+i*.3}):dan(i,x,775,1,{di:1,dir:i%2?1:-1,look:[.5,0]})}
  datCho(790,{c:'#3a5f70',c2:'#1a2b48'});
  // rác: vỏ hộp, hạt rơi, giấy nhàu
  for(let i=0;i<9;i++){const x=1080+i*78+20*rand(i),y=930+34*rand(i+3);i%3===0?(at(x,y,rand(i)*2),box(-34,-26,68,52,'#8a7a5a',8),box(-34,-26,68,16,'#b09c72',6),done()):i%3===1?poly(Array.from({length:8},(_,k)=>[x+cos(k*.785)*(26+14*rand(k+i)),y+sin(k*.785)*(22+10*rand(k+i*2))]),'#d9cdb0'):xn(x,y,34,2,0,rand(i)*5,1,1)}
  // đồng xu xỉn ngồi bệt
  const X=1330,Y=745;softShadow(X+20,Y+190,220,26,.5);xu(X,Y+36+3*sin(s.t*2),1.75,{b:2,sh:0,pose:'sit',look:r>-.1?[-.9,-.1]:n1>0?[.2,.8]:[-.4,-.6],lid:r>-.1?0:.4,mood:1,smile:-.5,open:r>-.1?.5:s.t<4?.2*abs(sin(s.t*6)):0,lh:[-90,100],rh:n1>0&&r<0?[60,30]:[96,104],seed:2});
  // chổi khổng lồ quét tới
  const q=clamp((r+1.5)/1.5),cx=lerp(-420,960,inOut(q))+(r>0?26*sin(r*9)*exp(-r):0);at(cx,1010,.26-.12*sin(q*PI*2));box(-26,-1100,52,900,DONG2,22);box(-26,-1100,34,900,'#d9793a',18);path('M-150-230H150L230 40Q0 90-230 40Z',SAN2);path('M-150-236H140L200 24Q0 66-226 26Z',SAN);for(let i=0;i<11;i++)curve(-128+i*25,-220,-150+i*31,-90,-206+i*41,26,i%2?SAN2:SAN4,9);box(-164,-264,328,50,VANG,18);done();puff(cx+260,1000,r+.1,{n:10,r:220,c:'#c9b8a0',dur:1.1});if(q>0&&q<1)puff(cx+240,1010,frac(s.t*1.6)*1.1,{n:7,r:150,c:'#b5a894',dur:1.1});
  for(let i=0;i<4;i++){const u=frac(i/4+s.t*.3);g.save();fade(.5*sin(u*PI));curve(X-60+i*50,Y-240-u*70,X-44+i*50,Y-260-u*70,X-60+i*50,Y-290-u*70,'#b9d8c8',7);g.restore()}
  done();cayBui(80,1150,.8,'#173a55');vignette(.42,'#0a1330')},
});

// ==== src/30-gia.js
// ===== 3. GIÁ TRỊ CỦA TÔI (cảnh 18–22) và 4. XƯỞNG ĐÚC (23–27)
KZ.enter({'lo-xo':{type:'iris',x:1330,y:790,len:.6},'nuoc-om':{type:'wipe',dir:'down',len:.6},'day-lech':{type:'flash',len:.35,c:'#ffe7b0'},'xep-hang':{type:'fade',len:.5,c:'#1c0a2c'},'xuc-xich':{type:'zoom',x:1240,y:330,len:.8},'vi-khuan':{type:'wipe',dir:'right',len:.6},'cuon-so':{type:'push',dir:'left',len:.5}});
const xam=k=>{if(k<=0)return;g.save();g.globalCompositeOperation='saturation';g.globalAlpha=clamp(k);g.fillStyle='#7f7f7f';g.fillRect(-W,-H,W*3,H*3);g.globalCompositeOperation='multiply';g.globalAlpha=clamp(k)*.55;g.fillStyle='#6f7fa0';g.fillRect(-W,-H,W*3,H*3);g.restore()};
// lò xo: n vòng từ (0,0) lên cao h, nghiêng dần theo ng
function loXo(x,y,h,ng,o={}){const {n=9,r=70,c=VANG}=o,pt=u=>{const a=-PI/2+ng*u*1.6,X=(1-cos(ng*u*1.6))/(ng*1.6||1e-3)*h*(ng<0?1:1),Y=-sin(ng*u*1.6)/(ng*1.6||1e-3)*h;return[X,Y,a]};for(let l=0;l<2;l++){g.beginPath();for(let i=0;i<=n*14;i++){const u=i/(n*14),p=pt(u),s_=sin(i/14*TAU)*r;const nx=cos(p[2]+PI/2),ny=sin(p[2]+PI/2);const X=x+p[0]+nx*s_,Y=y+p[1]+ny*s_;i?g.lineTo(X,Y):g.moveTo(X,Y)}pen(l?c:dark(c,.45),l?13:22)}const e=pt(1);return[x+e[0],y+e[1],e[2]]}
// ---------- ty thể nhìn ngoài, mo = độ mở vỏ lộ nếp gấp
function tyThe(x,y,s,o={}){const {mo=1,rot=0,t=T,mat=0,c=SAN,c2=SAN2,ngu=0}=o;at(x,y,rot,s);const A=560,B=236,than=(a,b)=>{g.beginPath();const p=[];for(let i=0;i<40;i++){const q=i/40*TAU,n=pow(abs(cos(q)),.62)*Math.sign(cos(q)),m=pow(abs(sin(q)),.82)*Math.sign(sin(q));p.push([n*a*(1+.012*sin(q*3+t*1.6)),m*b*(1+.03*sin(q*2+t*1.3))+18*cos(q*2)*(a/A)])}p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath()};
  softShadow(30,B+70,A*.9,46,.35);than(A+16,B+16);fill(dark(c2,.45));than(A,B);fill(c2);than(A-10,B-12);g.save();g.translate(-8,-12);fill(c);g.restore();
  g.save();than(A-4,B-4);g.clip();for(let i=0;i<26;i++)dot(-A+rand(i)*2*A,-B+rand(i+7)*2*B,10+16*rand(i+3),alpha(i%2?SAN4:SAN2,.45));oval(-200,-B+44,250,22,'#ffd0c0aa',-.02);g.restore();
  if(mo>0){g.save();than((A-60)*(.35+.65*mo),(B-46)*mo);g.fillStyle=MAN;g.fill();g.clip();g.fillStyle=lgrad(-A,-B,A,B,'#7c1641','#4a1450');g.fillRect(-A,-B,2*A,2*B);glow(0,0,420,'#ff9a5a',.4);
    // nếp gấp như rèm
    for(let i=0;i<13;i++){const X=-500+i*82,d=i%2?1:-1,h=lerp(150,300,.5+.5*sin(i*1.7))*1.05,w=26,sw=14*sin(t*1.8+i*.8);for(const[ww,cc]of[[w+12,'#a01c40'],[w,'#ff8a72'],[w-15,'#ffc2a4']]){g.beginPath();g.moveTo(X,d*(B+20));g.bezierCurveTo(X+sw*.4,d*(B-h*.4),X-sw,d*(B-h*.7),X+sw,d*(B-h));pen(cc,ww*2)}}
    for(let i=0;i<20;i++){const u=frac(rand(i)+t*.05);dot(-480+rand(i*3)*960,-150+300*u,6+5*rand(i),alpha(VANG,.8*sin(u*PI)))}g.restore();than((A-60)*(.35+.65*mo),(B-46)*mo);pen('#ffb59c',15)}
  if(mat)mat();done()}
// vi khuẩn san hô (ty thể hồi còn tự do)
function viKhuan(x,y,s,o={}){const {t=T,rot=0,look=[.5,0],huyt=0,dir=1,smile=.6,open=0,mood=0,lid=.12,roi=1}=o;at(x,y,rot,s*dir,s);if(roi)for(let k=0;k<3;k++){g.beginPath();g.moveTo(-250,k*34-34);for(let i=1;i<13;i++)g.lineTo(-250-i*28,k*34-34+(6+i*3)*sin(i*.75-t*8+k*1.3)+k*i*2-i*2);pen(k%2?SAN2:'#e0485a',15-k*2)}
  for(let i=0;i<13;i++){const X=-200+i*34;for(const d of[-1,1])line(X,d*110,X+10*sin(t*6+i),d*(146+8*sin(t*5+i*2)),SAN2,9)}
  box(-266,-124,540,256,SAN3,126);box(-260,-126,524,244,SAN2,122);box(-260,-132,516,222,SAN,110);oval(-60,-94,160,18,'#ffd6c6bb',-.02);for(let i=0;i<9;i++)dot(-200+i*30,30+44*sin(i*2.2),11+6*rand(i),alpha(SAN2,.7));g.beginPath();g.moveTo(-196,-10);for(let i=0;i<8;i++)g.quadraticCurveTo(-180+i*32,i%2?42:-52,-164+i*32,-10);pen('#ffc2a4aa',13);
  eyes(152,-34,32,{gap:2.5,look,mood,lid,lidc:'#e0485a'});if(huyt){dot(170,44,17,MAN2);dot(170,42,8,'#ff9c86')}else mouth(156,30,52,{smile,open});done()}
KZ.film({
'lo-xo'(s){const hp=s.hit('spring in a box'),lv=s.hit('Lovely story'),nq=s.hit('Not quite'),bat=clamp(hp/.22),ru=hp>0?clamp(hp/1.7):0,z=s.on('Not quite',.7,.4,inOut);camera(lerp(960,1010,z),lerp(540,520,z),lerp(1.02,1.24,z));
  // sân khấu nhỏ giữa chợ, rèm san hô
  bg('#2b0f44','#7a2a5e','#d9647a');glow(960,460,760,'#ffcf8a',.45);rays(960,430,{a:.12,c:'#ffe2a0',n:16});for(let i=0;i<26;i++)spark(rand(i)*1920,rand(i+3)*620,6+8*rand(i+8)*abs(sin(s.t*2+i)),'#ffe9b8',.3);
  for(const d of[-1,1]){for(let i=0;i<5;i++)path(`M${960+d*(960-i*92)} -60C${960+d*(900-i*92)} 300 ${960+d*(930-i*80)} 700 ${960+d*(1000-i*92)} 980H${960+d*(1100-i*92)}V-60Z`,i%2?SAN2:SAN);}mai(960,-20,2100,120,SAN2,VANG,14,0);
  path('M-100 850H2020V1300H-100Z','#a8431c');for(let i=0;i<13;i++)poly([[960+(i-6.5)*120,850],[960+(i-5.5)*120-3,850],[960+(i-5.5)*230-6,1200],[960+(i-6.5)*230,1200]],i%2?'#d9793a':'#c76a30');box(-100,846,2120,18,DONG3);
  // hộp
  const X=1010,Y=930,rung=hp<0&&hp>-1.2?9*sin(s.t*44):0;softShadow(X,Y+6,330,34,.45);at(X+rung,Y,rung*.002);box(-240,-300,480,300,NGOC2,20);box(-240,-300,430,300,NGOC,20);box(-50,-300,100,300,VANG,0);box(-50,-300,86,300,'#ffe08a',0);for(let i=0;i<4;i++)for(const d of[-1,1])dot(d*(110+70*(i%2)),-240+i*66,15,'#8af2d2');done();
  // lò xo mềm
  if(hp>0){box(X-216,Y-318,432,40,MAN2,16);const h=lerp(120,560,outBack(clamp(hp/.35)))*(1-.28*ru),ng=lerp(.02,1.55,inOut(clamp((hp-.3)/1.3)))+.05*sin(s.t*6)*exp(-ru*2),e=loXo(X,Y-300,h,ng,{n:9,r:lerp(74,56,ru)});at(e[0],e[1],e[2]+PI/2);dot(0,-46,54,dark(SAN,.35));dot(-4,-50,50,SAN);shine(-4,-50,50,.7);eyes(0,-52,12,{gap:2.4,lid:.5*ru,lidc:SAN2,look:[0,.6],mood:ru});mouth(0,-26,22,{smile:ru>.5?-.6:.8});done();box(X-240,Y-300,480,46,NGOC2,10);box(X-50,Y-300,100,46,'#ffcf4d')}
  // nắp bật
  {const u=hp>0?outCubic(hp/.8):0,f=hp>0?hp:0;at(X+u*430+rung,Y-300-sin(clamp(f/1.0)*PI)*340+(f>1?0:0)+u*300,u*2.3);if(hp<=0||u<1||true){box(-262,-54,524,66,NGOC3,14);box(-262,-58,524,58,'#24c7a5',14);box(-52,-58,104,58,'#ffe08a');for(const d of[-1,1])oval(d*48,-86,52,28,SAN,d*.4);dot(0,-78,22,SAN2)}done()}
  if(hp>0){burst(X,Y-320,hp,{n:34,r:640,size:24,dur:.9,c:[VANG,KEM,SAN4,NGOC4],grav:180});shock(X,Y-320,hp,{r:560,dur:.5,c:KEM,w:26})}
  // khán giả thụp xuống rồi ló lên
  for(let i=0;i<7;i++){const nup=hp>-.05?clamp(hp/.15)-seg(hp,1.0,1.7):0,x=120+i*280;if(abs(x-520)<110)continue;dan(i,x,1230+130*nup+8*sin(s.t*3+i),1.5,{look:[x<1000?.5:-.5,-1],mood:hp>0?.8:0,open:hp>0&&hp<1.4?.8:.1})}
  const kc=nq>-.3;xu(470,820,1.25,{look:kc?[.1,.1]:hp>0&&lv<.4?[.9,-.6]:[.9,.1],smile:kc?-.1:.8,mood:kc?.6:0,lid:kc?.25:0,open:!kc&&hp>0&&hp<.8?.9:.3*abs(sin(s.t*7.5))*(hp<0?1:0),lh:kc?[-150,-26]:[-126,60],rh:kc?[150,-26]:hp<.2?[150,-20]:[126,60],rot:kc?.05*sin(s.t*3):0,seed:4,bong:true});
  done();vignette(.35,'#1a0628')},
'nuoc-om'(s){const k=s.hit('costs a little'),n=s.hit('water moves in'),y=s.hit('settle down'),tach=clamp((s.t-s.at('Pulling the bead'))/Math.max(.6,s.at('costs a little')+.5-s.at('Pulling the bead'))),roi=k>.45,ra=roi?outBack(clamp((k-.45)/.5)):0,om=clamp((n+.25)/1.1),yen=s.on('settle down',.9,.4,inOut),mn=lerp(330,300,yen);camera(960,lerp(560,520,yen),lerp(1.1,1,yen));
  // trời và mặt nước, nhìn nửa trên nửa dưới
  bg('#ffd6a0','#ffb58c');sun(1540,150,80);clouds(4,{y0:60,y1:200,s:.8});for(let i=0;i<7;i++)tree(60+i*320,322,.42,{c:i%2?'#f2784f':'#1f9b78',seed:i});hills(318,'#2aa08e',{amp:16,seed:4,n:8,base:420});
  water(mn,vgrad(mn,1080,'#3fc3e8','#1c86cf','#123f8f'),{amp:9,h:1400});lightShafts({y:mn,h:760,a:.14,n:7});g.save();g.beginPath();g.rect(-200,mn+20,2400,1200);g.clip();bubbles(18,{c:'#d5f6ff',a:.4});g.restore();for(let i=0;i<8;i++){at(80+i*260,1100,.08*sin(s.t+i),.8+.3*rand(i));path('M-16 0C-50-120 40-190-6-330C60-210 0-120 26 0Z',i%2?'#0f7a80':'#d8576a');done()}
  const X=640,Y=690,Z=1.7,t=s.t;
  // xu và hai hạt cùng dấu bị ép sát, rung bần bật
  const run=!roi?6*sin(s.t*38)*(.4+tach):0,px=X+run,py=Y+18*yen*sin(s.t*2)-30*yen;const goc=-.06*tach*(roi?0:1)-.05*yen;
  if(yen>0){oval(px,py+148,250*yen,66*yen,SAN2);oval(px,py+136,240*yen,58*yen,SAN);for(let i=0;i<6;i++)oval(px-190+i*76,py+142,19*yen,44*yen,KEM,.0)}
  xu(px,py,Z,{b:2,sh:1-.75*ra,look:roi?[.8,-.1]:[.6,-.9],mood:roi&&yen<.5?.2:yen>.5?0:1,lid:yen*.35,smile:roi?.7:-.3,open:!roi&&tach>.2?.5:0,rot:goc,lh:yen>.5?[-150,-40]:[-126,60],rh:yen>.5?[130,40]:[130,-40],pose:yen>.4?'sit':'stand',t,seed:7,ng:roi?-.05:.0});
  const h=hatXu(2,{t,seed:7}),bx0=px+h[0]*Z+tach*26,by0=py+h[1]*Z-tach*10,bx=lerp(bx0,1380,ra),by=lerp(by0,600,ra)+(roi?14*sin(s.t*2.2):0);
  if(!roi){for(let i=0;i<4;i++){const u=frac(s.t*2.2+i/4);g.save();fade(1-u);curve(bx0-34-u*30,by0+50+u*16,bx0+4,by0+64+u*26,bx0+44+u*30,by0+40+u*16,'#fff0a8',8);g.restore()}}
  // phao cho hạt
  const R=lerp(50,84,ra);if(yen>0){oval(bx,by+74,170*yen,46*yen,VANG);oval(bx,by+64,162*yen,40*yen,'#ffe48a');for(let i=0;i<5;i++)oval(bx-120+i*60,by+68,15*yen,32*yen,SAN)}
  dot(bx+4,by+6,R,dark(SAN,.4));dot(bx,by,R,SAN);dot(bx-6,by-8,R*.76,lite(SAN,.14));shine(bx,by,R,.7);if(ra>.2){if(yen>.55){for(const d of[-1,1])box(bx+d*30-24,by-26,48,32,MAN2,12);line(bx-10,by-14,bx+10,by-14,MAN2,7);curve(bx-44,by-20,bx-30,by-26,bx-18,by-20,'#ffffff66',4)}else eyes(bx,by-12,17,{gap:2.5,look:[-.6,.2],mood:.6});mouth(bx,by+30,34,{smile:.8})}
  // tay kéo
  if(!roi||k<1.4){const ru=roi?outCubic((k-.45)/.8):0;tayEn(bx0+30+ru*500,by0-6-ru*620,.95,-.62,{mo:roi?1:.62-.1*tach,c:'#ff9d3c'})}
  if(roi)burst(bx0,by0,k-.45,{n:18,r:260,size:16,dur:.6,c:['#d5f6ff',KEM]});
  // giọt nước ùa tới ôm lấy từng mảnh
  if(om>0)for(let i=0;i<18;i++){const o=i%2,cx=o?bx:px,cy=o?by:py-20,a=(floor(i/2)/9)*TAU+.3+.15*sin(s.t*1.4),r=(o?R+72:Z*100+74),u=outBack(clamp(om*1.5-i*.025)),fx=cx+cos(a)*1500,fy=cy+sin(a)*900,x=lerp(fx,cx+cos(a)*r,u),yy=lerp(fy,cy+sin(a)*r*.96,u);if(!o&&(a>4.2&&a<5.4))continue;giot(x,yy,(o?25:33),{look:[-cos(a),-sin(a)],rot:.2*sin(s.t*3+i),c:i%3?'#7ad6ff':'#a9e8ff'})}
  done();vignette(.25,'#062a5a')},
'cho-im'(s){const f0=s.on('Left alone',2.6,.0,inOut),im=s.hit('goes silent'),tat=x=>clamp(f0*1.6-x*.6),z=s.p;camera(960,lerp(560,540,z),lerp(1.32,1.0,smooth(z*1.05)),0);
  // phố chợ một điểm tụ (960,430)
  const VX=960,VY=430;bg('#0d5a6c','#2fb0a2','#ffd9a3');glow(VX,VY,560,'#ffe2a6',.6*(1-.8*f0));phoXa(500,470,{c1:'#ef9f7a',c2:'#1f8f90'});poly([[VX-60,VY+20],[VX+60,VY+20],[2700,1300],[-780,1300]],'#c97a68');for(let i=0;i<15;i++){const q=pow((i+frac(0))/15,2.2),yy=lerp(VY+20,1250,q),w=lerp(60,1740,q);line(VX-w,yy,VX+w,yy,'#a85a5e66',2+9*q)}for(let i=-5;i<6;i++)line(VX+i*10,VY+20,VX+i*330,1300,'#a85a5e55',5);
  for(let i=5;i>=0;i--){const q=pow(.80,i*1.55),zz=1.36*q,d=(i/5);for(const e of[-1,1]){const X=VX+e*(1010*q+20),Y=VY+590*q+20;const c=lay([SAN,'#ffb03a','#8b7cf5','#ff7fa8',NGOC],i+(e>0?2:0));quay(X,Y,zz,{c1:c,c2:KEM,mat:lay([SAN2,NGOC2,'#5a3f9e'],i),seed:i+(e>0?9:0),bat:1-tat(d)});dan(i+(e>0?3:0),X-e*330*zz,Y+20*zz,zz*.92,{dir:-e,look:[.5,.2],di:tat(d)<.5?1:0,lid:tat(d)*.7,smile:lerp(.7,-.5,tat(d)),mood:tat(d),t:tat(d)>.95?3:T})}}
  // xu giữa phố: đang chạy rồi lần lượt hết giá trị, nằm xuống
  for(let i=26;i>=0;i--){const q=.12+.88*frac(i/27*1.0+.0),p=pow(q,1.9),w=rand(i*3)*2-1,X=VX+w*lerp(30,620,p),Y=lerp(VY+30,1050,p),r=lerp(9,66,p),k=tat(1-q*.9),nhay=(1-k)*abs(sin(s.t*7+i))*r*.7;xn(X+(1-k)*sin(s.t*1.3+i)*r,Y-r*(1-.45*k)-nhay,r,k>.5?2:3,k>.5?0:1,k*(i%2?1.35:-1.35)+(1-k)*.12*sin(s.t*8+i),1,1)}
  // dây đèn
  for(let i=0;i<4;i++){const q=pow(.72,i),bt=1-tat(i/4);day(VX-1150*q,VY-430*q,VX+1150*q,VY-430*q,170*q,MAN2,max(2,8*q),7,bt)}
  done();xam(f0*.88);
  // xu kể chuyện vẫn còn chút màu, đứng nhìn quanh; đèn lồng đung đưa
  const l=.22*sin(s.t*2.1)*(im>0?1:.5);at(1540,-20,l);line(0,0,0,210,MAN2,7);denLong(0,262,52,VANG,im>.1?0:1-.55*f0);done();if(im<.1)glow(1540-262*sin(l),250,430,'#ffd98f',.3);
  xu(430,840,1.35,{b:f0>.8?2:3,sh:1-f0*.95,look:im>0?[.1,.2]:[cos(s.t*1.4),-.1],mood:1,smile:-.3,lid:.2*f0,open:im<0?.15*abs(sin(s.t*7)):0,seed:3,bong:true});
  vignette(.3+.3*f0,'#0a1026')},
'day-lech'(s){const t=s.hit('ten billion'),b=s.on('ten billion',.5,.15,outBack),day_=s.on('push the other way',1.2,.3,inOut),r=lerp(-.02,-.34,day_)+.012*sin(s.t*7);const sh=shake(t>0&&t<.5?18*(1-t*2):2.5);camera(lerp(1000,940,s.p)+sh[0],lerp(620,530,s.p)+sh[1],lerp(1.14,1,s.p),-.07);
  bg('#ff8a5c','#ffb870','#ffe3a4');rays(960,1150,{a:.2,c:'#fff3c8',n:20});clouds(5,{y0:80,y1:420,c:'#fff0d6',a:.8,s:1.1});g.save();g.translate(0,60);phoXa(900,980,{c1:'#e0685f',c2:'#a8365a'});g.restore();hills(1000,'#7c1641',{amp:20,seed:3,n:8});
  // trụ cân
  const px=1010,py=500;path(`M${px-46} ${py}L${px-130} 1300H${px+150}L${px+46} ${py}Z`,NGOC3);path(`M${px-46} ${py}L${px-130} 1300H${px+40}L${px+20} ${py}Z`,NGOC2);
  const L=720,E=d=>[px+d*cos(r)*L,py+d*sin(r)*L],a=E(1),c=E(-1);
  at(px,py,r);box(-760,-30,1520,60,'#6b2a4a',26);box(-760,-34,1520,46,'#a83e5e',22);for(let i=0;i<13;i++)dot(-690+i*115,-12,11,VANG);done();dot(px,py,72,DONG2);dot(px-5,py-6,62,DONG);dot(px-5,py-6,28,VANG);
  // đĩa phải: xu mới, cao vút
  const dia=(x,y,w,c1)=>{for(const d of[-1,1])line(x,y,x+d*w*.86,y+190,MAN,9);path(`M${x-w} ${y+186}H${x+w}Q${x+w*.7} ${y+276} ${x} ${y+280}Q${x-w*.7} ${y+276} ${x-w} ${y+186}Z`,dark(c1,.3));path(`M${x-w} ${y+180}H${x+w}Q${x+w*.7} ${y+262} ${x} ${y+264}Q${x-w*.7} ${y+262} ${x-w} ${y+180}Z`,c1)};
  // đĩa trái: vài xu xỉn, đáy thấp
  for(let i=0;i<4;i++)xn(c[0]-84+i*56,c[1]+158,34,2,0,(rand(i)-.5)*.9,1,1);dia(c[0],c[1],190,'#8a93a5');
  for(let i=0;i<30;i++){const q=i<9?0:i<17?1:i<24?2:3,n=[9,8,7,6][q],j=i-[0,9,17,24][q];xn(a[0]+(j-(n-1)/2)*50,a[1]+156-q*46+3*sin(s.t*9+i),32,3,1,(rand(i)-.5)*.5,1,1)}dia(a[0],a[1],250,SAN);
  // đội đẩy: chồng người đẩy đĩa phải lên
  const by=a[1]+272;const n=5;for(let i=0;i<n;i++){const X=a[0]-210+i*104,Y=min(1180,by+262*1.06+(i%2)*4);dan(i,X,Y,1.06,{k:[1,3,0,5,4][i],look:[.1,-1],mood:-.9,open:.45+.3*sin(s.t*12+i),lh:[-34,-205],rh:[40,-205],rot:.04*sin(s.t*14+i)});const u=frac(s.t*1.6+i*.3);giot(X+70+u*50,Y-220-60*sin(u*PI)+u*u*160,9*(1-u*.5),{mat:0})}
  for(let i=0;i<6;i++){const X=a[0]-260+i*104,Y=min(1180,by+278)+230;if(Y<1360)dan(i+2,X,Y,1.1,{look:[.1,-1],mood:-.9,open:.5+.3*sin(s.t*11+i*2),lh:[-34,-215],rh:[40,-215]})}
  xu(c[0]+300,900,1.2,{look:[.8,-.9],smile:.9,open:t>0?.8:.3*abs(sin(s.t*7)),rh:[140,-70+14*sin(s.t*7)],lh:[-126,40],seed:5});
  done();if(t>-.2){at(620,150,0,1);tag(0,0,'10,000,000,000 ×',{size:86,p:clamp((t+.2)*2.4),b:MAN,c:VANG});done()}if(day_>0&&day_<1)speedLines({n:14,a:.3,ang:PI/2,sp:-2.5});vignette(.22,'#5a1030')},
'can-thu'(s){const c=s.hit('Not the metal'),n=s.hit('Remember this'),l=s.hit('later'),z=s.on('Remember this',.7,.35,inOut),ngam=s.t<s.at('Not the metal')+.25,can=clamp((c+.6)/.35)-clamp((c-.25)/.4);const z2=s.on('We will need it',.9,.3,inOut);camera(lerp(lerp(960,1190,z),700,z2),lerp(lerp(540,560,z),600,z2),lerp(lerp(1,1.5,z),.86,z2),lerp(0,.045,z2));
  bg('#0b5064','#1d9a94','#8fe3c0');for(let j=0;j<3;j++)day(-640,60+j*110,2600,20+j*110,170,MAN2,7,17);for(let i=-2;i<9;i++){box(40+i*290,430+20*(i%2),230,210,dark(lay([SAN,VANG,'#7a6cf0',NGOC],i),.25),18);box(40+i*290,430+20*(i%2),230,60,lay([SAN,VANG,'#7a6cf0',NGOC],i),18)}
  // bà bán hàng khổng lồ bên trái
  const lac=can>0?6*sin(s.t*40)*can:0;at(560+lac,1330,.02*sin(s.t*2)+.05*can,4.0);path(DANG[1],'#b8406e');g.save();g.clip(P(DANG[1]));g.translate(-10,-8);path(DANG[1],'#ff7fa8');oval(-34,-196,22,10,'#ffd0dd',-.5);for(let i=0;i<7;i++)dot(-60+rand(i)*110,-30-rand(i+4)*60,6+5*rand(i),'#d9557f');g.restore();
    path('M-46-196Q2-262 50-196Q30-214 2-212Q-26-214-46-196Z',VANG);dot(2,-238,13,VANG);path('M-90-60Q0-16 92-62L98-8Q0 20-96-8Z',KEM);
    eyes(4,-160,14,{gap:2.6,look:can>0?[.6,.3]:c>.3?[.1,-.4]:[.8,.4],mood:c>.2?.9:-.3,lid:c>.2?.35:.1,lidc:'#d9557f'});ring(4-18.2,-160,18,DONG2,3);ring(4+18.2,-160,18,DONG2,3);line(0,-160,8,-160,DONG2,3);
    if(c>.5)path('M-14-116Q6-128 26-112',MAN2,5);else{const o=lerp(.35,1,clamp(1-can*.3));path(`M-22-128Q6-136 38-130Q40-${128-34*o} 8-${128-40*o}Q-22-${128-32*o}-22-128Z`,MAN2);for(let i=0;i<5;i++)box(-14+i*10,-131,8.6,9,KEM,2);if(can>.2)for(let i=0;i<4;i++)box(-10+i*10,-100,8.6,8,KEM,2)}done();
  // đồng xu
  const X=lerp(lerp(1190,800,clamp((s.t)/Math.max(.5,s.at('Not the metal')-.5))),1240,seg(c,.35,1.0,inOut)),Y=lerp(850,620,1-clamp(0))+(c>.35?0:0)-(c>.3&&c<1?100*sin((c-.3)/.7*PI):0);
  if(c<.4){limb(790,1240,X+100,Y+130,330,330,1,'#d9557f',96);}xu(X,Y,1.75,{look:n>-.2?[-.05,0]:c<.4?[-.9,-.1]:[-.8,-.2],mood:c<.6?1:.3,smile:n>-.2?.5:-.3,lid:n>0&&l<0?.2:0,open:can>.3?.95:n>-.1&&l<.3?.35*abs(sin(s.t*8)):.1,rang:c>.1?1:0,lh:n>0?[-126,64]:[-140,-40],rh:n>0&&n<1.8?[158,-118]:[130,30],pose:c<.35?'fall':'stand',seed:5,chan:1});
  if(c<.4){for(let i=0;i<3;i++)oval(X+86,Y+66+i*36,40,22,'#ff9fbd',.3)}
  if(c>-.1&&c<.7){burst(X-160,Y-60,c+.05,{n:14,r:240,size:16,dur:.5,c:[VANG,KEM]})}
  box(-900,1010,3800,500,'#6b2a4a');box(-900,1010,3800,40,'#a83e5e');for(let i=0;i<3;i++)loTien(1620+i*120,1012,1.2,.8-.2*i,1);done();vignette(.3,'#052a38')},
// ---------- 4
'xep-hang'(s){const z=s.on('To the mint',1.2,.4,inOut),ln=s.hit('always a line');camera(lerp(780,1130,z),lerp(640,470,z),lerp(1.24,1,z),lerp(.03,-.03,z));
  bg('#1a0b30','#3a1450','#8a2f5c');glow(1360,190,820,'#ff6a3a',.55);
  // khối phố tối nhìn chéo từ trên
  const nha=(x,y,w,h,i)=>{const c=lay(['#3b1a5a','#47205f','#2f1650','#5a2a66'],i);poly([[x,y],[x+w,y-w*.32],[x+w,y-w*.32-h],[x,y-h]],c);poly([[x,y],[x-w*.7,y-w*.26],[x-w*.7,y-w*.26-h],[x,y-h]],dark(c,.35));poly([[x,y-h],[x+w,y-w*.32-h],[x+w*.3,y-w*.58-h],[x-w*.7,y-w*.26-h]],lite(c,.14));for(let a=0;a<3;a++)for(let b=0;b<h/54-1;b++)if(rand(i*9+a*5+b)<.5){const X=x+w*(.16+a*.27);path(`M${X} ${y-X*0-(X-x)*.32-30-b*50}l22-7v-28l-22 7z`,rand(i+a+b)<.6?'#ffcf6a':'#ff8f7a')}};
  const PT=[[-60,1130],[330,960],[760,1010],[1030,860],[760,690],[1010,560],[1290,560],[1390,420]],Q=u=>{const n=PT.length-1,k=min(n-1,floor(u*n)),f=u*n-k,a=PT[max(0,k-1)],b=PT[k],c=PT[k+1],d=PT[min(n,k+2)],h=i=>.5*(2*b[i]+(c[i]-a[i])*f+(2*a[i]-5*b[i]+4*c[i]-d[i])*f*f+(3*b[i]-a[i]-3*c[i]+d[i])*f*f*f);return[h(0),h(1)]};
  for(const[w,c]of[[150,'#5a2560'],[124,'#8a3f74']]){g.beginPath();for(let i=0;i<=80;i++){const q=Q(i/80);i?g.lineTo(...q):g.moveTo(...q)}pen(c,w)}
  [[180,790,150,190],[470,850,130,150],[980,1050,190,120],[1420,960,200,190],[1700,800,190,240],[560,620,150,170],[300,560,170,200],[120,430,160,230],[620,420,150,190],[880,400,140,190],[1660,520,170,200],[1880,1010,190,200],[1240,790,150,130]].sort((a,b)=>a[1]-b[1]).forEach((b,i)=>nha(...b,i));
  // xưởng đúc: khối san hô rực ở cuối phố
  glow(1420,250,430,'#ff9a4a',.6);tyThe(1430,250,.62,{mo:.55,rot:-.12});path('M1330 440C1330 330 1470 320 1480 430L1480 480H1330Z',MAN2);path('M1346 440C1346 350 1458 344 1464 430L1464 474H1346Z',VANG);for(let i=0;i<3;i++)smoke(1230+i*190,110,{n:6,h:180,w:30,c:'#ff9c86',sp:.3,t:T+i});
  // hàng xu xỉn nhích từng bước
  const buoc=floor(s.t*1.5)+inOut(clamp(frac(s.t*1.5)/.4));for(let i=30;i>=0;i--){const u=(i+frac(buoc))/31;if(u>.97)continue;const q=Q(u),z2=lerp(1.35,.62,u),n=frac(s.t*1.5)<.4?6*sin(frac(s.t*1.5)/.4*PI):0;softShadow(q[0],q[1]+4,30*z2,8*z2,.5);xn(q[0],q[1]-38*z2-n,33*z2,2,0,.08*sin(i*2+s.t*3),1,i%3?1:1)}
  if(ln>-.2)dan(4,1560,560,.62,{c:VANG,look:[-.5,.3],rh:[96,-150+12*sin(s.t*8)],open:.4});
  done();xu(250,850,1.6,{b:2,sh:0,lung:z>.1&&ln<.1?1:0,look:ln>0?[.1,-.1]:[.8,-.5],lid:ln>0?.45:.1,mood:ln>0?.7:.2,smile:-.3,open:z<=.1?.3*abs(sin(s.t*7)):0,seed:3});vignette(.45,'#0d0418')},
'xuc-xich'(s){const m=s.on('swallowed a curtain',.9,.35,outBack),v=s.p;bg('#0a3c52','#0f7079','#1aa394');camera(960,540,lerp(1.12,1.0,smooth(v)),.02*sin(s.t*.7));for(let i=0;i<9;i++)curve(-200,100+i*130,900,-60+i*150+40*sin(i),2200,180+i*110,alpha(i%2?'#5fe0c2':'#08303f',.22),18+10*(i%3));for(let i=0;i<20;i++){const x=frac(rand(i)-s.t*.012)*2200-120,y=rand(i+3)*1080;g.save();fade(.5);dot(x,y,14+30*rand(i+6),i%4?'#7fe8d0':VANG);g.restore()}
  tyThe(1640,170,.36,{mo:.0,rot:.5,c:'#c4457a',c2:'#8a2a5c'});tyThe(210,250,.3,{mo:.0,rot:-.6,c:'#c4457a',c2:'#8a2a5c'});
  tyThe(1010,520,lerp(1.5,1.42,v),{mo:clamp(m),rot:-.09+.05*sin(s.t*.9)});
  // đồng xu tí hon cạnh khối khổng lồ
  const bay=12*sin(s.t*3);at(300,880+bay);oval(0,120,210,44,'#0a4a5a');oval(0,108,204,40,NGOC);done();xu(300,820+bay,.95,{b:2,sh:0,look:[.7,-.9],smile:.2,open:m<=0?.35*abs(sin(s.t*7)):m<1?.8:.2,mood:.6,rh:[126,-60],seed:2});done();cayBui(1880,1130,1.0,'#0a5468');cayBui(1700,1160,.7,'#0d6a78');vignette(.3,'#042430')},
'vi-khuan'(s){const n=s.on('More than a billion',.7,.3,inOut),b=s.hit('minding its own'),z=s.on('minding its own',.8,.3,inOut);camera(lerp(960,900,z),lerp(540,560,z),lerp(lerp(1.0,1.02,n),1.26,z));
  // biển cổ xưa
  bg('#d6e86a','#5fc97a','#148a72','#0a4a5c');lightShafts({c:'#fbffb8',a:.22,n:8,h:1000});for(let l=0;l<3;l++){const c=lay(['#2fae82','#1a8a78','#0f6670'],l);hills(700+l*130,c,{amp:70,seed:11+l*5,n:8,dx:s.t*(14+l*22)});for(let i=0;i<4;i++){const x=((i*620+l*210-s.t*(14+l*22))%2480+2480)%2480-240,y=720+l*130;path(`M${x-70} ${y+120}L${x-34} ${y-150-30*l}Q${x} ${y-190-30*l} ${x+30} ${y-140-30*l}L${x+74} ${y+120}Z`,dark(c,.2));smoke(x,y-160-30*l,{n:7,h:260,w:26,c:lite(c,.15),t:T+i})}}
  for(let i=0;i<13;i++){const x=((rand(i)*2200-s.t*(40+60*rand(i+4)))%2300+2300)%2300-150,y=120+rand(i+9)*760;at(x,y,sin(s.t+i)*.4+i);i%3?oval(0,0,46,18,lay(['#7a6cf0','#ffd04d','#ff8fb0'],i)):dot(0,0,24,'#c9f27a');i%3?oval(-10,-5,24,6,'#ffffff66'):dot(-6,-7,8,'#ffffff88');done()}
  // bóng tế bào khổng lồ lướt sau lưng
  const gx=lerp(2700,1330,smooth(s.t/s.d*1.15)),gy=430;g.save();fade(.94);blob(gx,gy,520,'#0d5a66',{seed:4,amp:.05,n:16});blob(gx-10,gy-14,496,'#17808a',{seed:4,amp:.05,n:16});blob(gx-60,gy-90,330,'#2a9f9c',{seed:6,amp:.05});dot(gx+150,gy+110,150,'#0d4a5c');dot(gx+138,gy+96,120,'#125f70');g.restore();if(z>0)eyes(gx-230,gy-70,46*outBack(clamp(z*1.5)),{gap:2.7,look:[-1,.5],lid:.28,lidc:'#125f70'});
  const vx=lerp(620,690,s.p)+16*sin(s.t*1.4),vy=620+34*sin(s.t*2);viKhuan(vx,vy,1.18,{rot:.05*sin(s.t*2),huyt:1,look:[.6,-.5],lid:.3});
  for(let i=0;i<4;i++){const u=frac(s.t*.45+i/4),x=vx+190+u*60+40*sin(u*7+i),y=vy-120-u*330;g.save();fade(sin(u*PI));at(x,y,.2*sin(s.t*4+i),1.1);oval(0,0,19,14,KEM,-.3);line(17,-3,17,-70,KEM,8);if(i%2)curve(17,-70,40,-62,42,-38,KEM,8);else{line(17,-70,60,-80,KEM,9);line(60,-80,60,-14,KEM,8);oval(44,-10,19,14,KEM,-.3)}done();g.restore()}
  bubbles(16,{c:'#f4ffcf',a:.5});done();cayBui(60,1150,1,'#0a4a5c');if(n>0&&z<.6)tag(380,120,'> 1,000,000,000 years',{size:52,p:clamp(n*1.3)*clamp(2.5-z*5),b:'#0a4a5c'});vignette(.25,'#04303a')},
'don-vao'(s){const v=s.hit('inside a bigger cell'),k=s.hit('Nobody knows'),nha=s.on('exactly how',.7,.05,inOut),an=inOut(clamp((v+.9)/1.25));
  // pha 1: tế bào lớn ôm trọn vi khuẩn
  const A=()=>{const zz=s.on('Nobody knows',.8,.1,inOut);camera(lerp(960+40*s.p,1080,zz),lerp(540,430,zz),lerp(1.05,1.42,zz));bg('#0a4a5c','#148a72','#8fd46a');lightShafts({c:'#fbffb8',a:.16,n:7});bubbles(14,{c:'#f4ffcf',a:.4});hills(960,'#0a3f4f',{amp:36,seed:9,n:9});const X=1210-70*an,Y=520,mo=sin(an*PI)+(an<.5?.35*(1-an*2):0);for(const[cc,ww]of[['#0a4f5e',104],['#22a39c',84]])for(const d of[-1,1]){g.beginPath();g.moveTo(X-280,Y+d*340);g.quadraticCurveTo(X-400-220*mo,Y+d*(300-60*an),X-400-250*mo,Y+d*(170-150*an));pen(cc,ww)}
    blob(X+10,Y+16,470,'#0a4f5e',{seed:4,amp:.05,n:18});blob(X,Y,456,'#22a39c',{seed:4,amp:.05,n:18});blob(X-30,Y-40,330,'#37bfae',{seed:6,amp:.06});dot(X+190,Y+140,124,'#7a2a6a');dot(X+176,Y+124,106,'#a8407f');dot(X+150,Y+96,44,'#d06aa0');
    path(`M${X-470} ${Y-190*mo-20}Q${X-190} ${Y-120*mo} ${X-60} ${Y}Q${X-190} ${Y+120*mo} ${X-470} ${Y+190*mo+20}Z`,'#125f70');
    viKhuan(lerp(250,X-120,an),Y+20+16*sin(s.t*3),.82,{look:v>-.4?[.8,-.2]:[.6,-.4],huyt:v<-1,open:v>-1&&v<.5?.8:0,mood:v>-1?1:0,roi:v<.1?1:0,rot:.08*sin(s.t*4)});
    g.save();fade(.35*clamp(an*2-1));blob(X,Y,456,'#37bfae',{seed:4,amp:.05,n:18});g.restore();
    eyes(X-60,Y-280,48,{gap:2.7,look:k>.3?[.8*sin(s.t*2.4),-.5]:[-.6,.7],mood:v>-.3?.7:0,lid:.1,lidc:'#22a39c'});mouth(X-60,Y-196,70,{smile:v>0?.2:.5});if(k>0)for(let i=0;i<3;i++)text(X+230+i*96,250+60*i-26*abs(sin(s.t*4+i)),'?',110*outBack(clamp(k*2.4-i*.4))||1,{c:lay([VANG,KEM,SAN4],i),w:900,qa:false});done()};
  // pha 2: nhà riêng bên trong, đủ thứ đồ
  const B=()=>{const gn=s.on('It never moved out',1.4,-.25,inOut);camera(lerp(960,1010,gn),lerp(540,650,gn),lerp(lerp(1.14,1,nha),1.5,gn),lerp(0,-.03,gn));bg('#125f70','#1d8a8c');for(let i=0;i<12;i++)for(let j=0;j<8;j++){g.save();fade(.25);dot(60+i*170+(j%2)*85,50+j*110,24,'#37bfae');g.restore()}box(-100,850,2200,400,'#a8431c');for(let i=0;i<14;i++)line(-60+i*160,850,-180+i*190,1200,'#8a3516',6);box(-100,844,2200,20,DONG3);oval(960,960,640,92,SAN3);oval(960,952,600,80,'#a83e5e');oval(960,948,460,56,SAN2);
    // cửa sổ có rèm
    box(180,170,430,400,KEM,30);box(204,194,382,352,'#0d4a5c',20);clip(()=>g.rect(204,194,382,352),()=>{for(let i=0;i<7;i++)dot(230+i*60,300+80*sin(i*2+s.t*.7),20+12*rand(i),'#37bfae')});for(const d of[-1,1])path(`M${395+d*230} 150C${395+d*190} 330 ${395+d*150} 460 ${395+d*250} 590H${395+d*280}V150Z`,SAN);box(140,136,510,26,DONG,13);
    box(1360,250,360,26,DONG2,8);for(let i=0;i<6;i++)box(1376+i*48,150+14*(i%3),38,100-14*(i%3),lay([SAN,VANG,'#7a6cf0',NGOC4],i),6);at(1660,250,0,.52);path('M-50-90H50L36 0H-36Z',SAN2);for(let i=0;i<5;i++)oval((i-2)*28,-140,18,64,NGOC,(i-2)*.35);done();
    // đèn đứng, chậu cây
    line(1560,860,1560,470,MAN,16);path('M1450 480L1500 350H1620L1670 480Z',VANG);glow(1560,500,420,'#ffd98f',.5);softShadow(320,866,130,18,.4);path('M240 730H400L372 866H268Z',SAN);for(let i=0;i<7;i++){at(320,730,(i-3)*.36+.04*sin(s.t*1.5+i),.9);path('M0 0Q-50-130 0-260Q50-130 0 0',i%2?NGOC2:NGOC);done()}
    // ghế bành và vi khuẩn đi dép, đọc báo
    softShadow(960,880,460,40,.45);box(560,470,820,380,'#4a3ab0',90);box(560,460,800,360,'#7a6cf0',90);box(520,620,150,260,'#5a49c8',60);box(1250,620,150,260,'#5a49c8',60);viKhuan(960,640,1.12,{roi:0,look:[-.1,.1],lid:.35,smile:.9,rot:.012*sin(s.t*2)});box(620,740,680,120,'#8f80ff',50);
    const ly=s.on('It never moved out',.5,.1);limb(1160,740,1260,660-30*ly,100,100,-1,SAN2,30);at(1262,650-30*ly,-.15*ly);box(-34,-60,68,72,KEM,12);ring(42,-26,20,KEM,10,-1.6,1.6);done();for(let i=0;i<2;i++)curve(1250+i*24,560-30*ly,1264+i*24,530-30*ly,1250+i*24,500-30*ly,'#ffffff88',7);
    for(const d of[-1,1]){oval(960+d*70,892,66,26,SAN);oval(960+d*70-8,884,40,14,SAN4)}done()};
  if(nha<1)A();if(nha>0){g.save();g.beginPath();g.arc(1040,540,max(.01,1300*nha),0,TAU);g.clip();B();g.restore()}vignette(.28,'#04242e')},
'cuon-so'(s){const h=s.hit('Thirty-seven'),mo=inOut(clamp((s.t-.25)/1.1)),n=s.on('Thirty-seven',.7,.2,outBack),d=s.hit('its own DNA');camera(lerp(900,960,s.p),lerp(600,500,smooth(s.p*1.3)),lerp(1.3,1.02,smooth(s.p*1.3)),-.02);
  // mặt bàn nhìn chéo từ trên, đèn bàn ấm
  bg('#3a1512','#7a3226','#a8492e');for(let i=0;i<10;i++){box(-200,-60+i*124,2400,118,i%2?'#8a3b28':'#94432d');curve(-100,i*124,900,20+i*124+10*sin(i),2100,-6+i*124,'#6e2c1e',5)}glow(960,470,900,'#ffb860',.5);
  dot(1700,170,170,'#5a1f18');dot(1692,160,160,NGOC2);dot(1692,160,132,'#0a4657');dot(1692,160,120,'#7a3f22');oval(1660,130,46,20,'#a8683f',-.5);for(let i=0;i<3;i++){at(190+i*30,220+i*70,-.5+i*.24);box(-150,-14,300,28,lay([VANG,SAN,NGOC],i),8);poly([[150,-14],[196,0],[150,14]],KEM);done()}
  at(1640,900,.3);box(-150,-100,300,200,'#e8d5a8',10);for(let i=0;i<5;i++)line(-110,-60+i*30,90-20*(i%2),-60+i*30,'#b99a6a',6);done();
  // cuốn sổ: bìa rồi mở
  softShadow(960,800,620,60,.5);const X=960,Y=520,w=470,hh=330;box(X-w*mo-14,Y-hh-14,w*mo+w+28,hh*2+28,SAN3,26);box(X,Y-hh,w,hh*2,'#e8cf9c',12);for(let i=0;i<4;i++)box(X,Y-hh+4,w-6-i*6,hh*2-8,i%2?'#f2dfb4':KEM,12);
  if(mo<.5){const q=cos(mo*PI);g.save();g.translate(X,0);g.scale(max(.02,q),1);box(0,Y-hh-10,w+10,hh*2+20,SAN2,20);box(0,Y-hh-10,w,hh*2+20,SAN,20);box(40,Y-120,w-90,150,KEM,14);for(let i=0;i<3;i++)line(80,Y-80+i*36,w-100-40*i,Y-80+i*36,SAN2,8);g.restore()}else{const q=-cos(mo*PI);g.save();g.translate(X,0);g.scale(-max(.02,q),1);for(let i=0;i<4;i++)box(0,Y-hh+4,w-6-i*6,hh*2-8,i%2?'#f2dfb4':KEM,12);for(let r=0;r<9;r++)for(let c=0;c<9;c++){const cc=lay([SAN,NGOC,VANG,'#7a6cf0'],floor(rand(r*9+c)*4));box(40+c*43,Y-hh+50+r*64,34,40,alpha(cc,.75),7)}g.restore()}
  curve(X,Y-hh,X+16,Y,X,Y+hh,'#c9a56a',10);
  // vòng DNA khép kín nổi khỏi trang phải, 37 đoạn màu
  if(mo>.55){const u=outBack(clamp((mo-.55)/.45)),cx=lerp(X+236,X+236,n),cy=Y-6-24*u+8*sin(s.t*2),R=200*u,qq=s.t*.5;softShadow(cx+16,cy+R+34,R*.9,22,.25);for(let i=0;i<37;i++){const a=qq+i/37*TAU,on=h>-.1?clamp((h+.1)*37/1.3-i):0,c=on>0?lay([SAN,NGOC,VANG,'#7a6cf0','#ff7fa8'],i):'#c9b48a',r=26+8*bump(on,0,.5,.6,1);for(let j=0;j<5;j++){const b=a+j/5*TAU/37*.92,t1=16*sin(b*18.5*1),x1=cx+cos(b)*(R+t1),y1=cy+sin(b)*(R+t1),x2=cx+cos(b)*(R-t1),y2=cy+sin(b)*(R-t1);line(x1,y1,x2,y2,alpha(c,.85),7);dot(x1,y1,9*u,c);dot(x2,y2,9*u,dark(c,.25))}}
    if(n>0)text(cx,cy+4,'37',190*max(.01,n),{c:SAN2,w:900})}
  // tay lật sổ (vi khuẩn chủ nhà) và đồng xu ngó qua mép
  {const tx=X+(mo<1?cos(mo*PI)*w*.96:-w*.9),ty=Y+hh*.45-sin(mo*PI)*120;limb(60,1560,tx,ty,640,640,-1,SAN2,92);limb(54,1550,tx-4,ty-6,640,640,-1,SAN,70);dot(tx,ty,58,SAN2);dot(tx-5,ty-6,50,SAN);for(let i=0;i<3;i++)oval(tx+34,ty-34+i*32,34,15,SAN4,.1)}
  xu(1640,560,1.25,{b:2,sh:0,look:[-.9,n>0?-.1:.2],smile:.3,open:h>0&&h<.8?.7:.2*abs(sin(s.t*7)),lh:[-130,60],rh:[110,90],seed:6,bong:true});for(let i=0;i<12;i++){const u=frac(rand(i)+s.t*.07);g.save();fade(.5*sin(u*PI));dot(600+i*80,900-u*760,5,'#ffe2a6');g.restore()}
  done();vignette(.45,'#1a0508')},
});

// ==== src/40-xuong.js
// ===== 4. XƯỞNG ĐÚC (28–33)
KZ.film({
'cua-xoay'(s){const a=s.hit('One spent coin'),b=s.hit('one fresh coin'),z=s.on('Always a swap',.7,.3,inOut),q0=max(0,s.t-.2)*.62,rot=(floor(q0)+inOut(clamp(frac(q0)/.75)))*TAU/3;camera(960,lerp(560,540,z),lerp(1.0,1.55,z),lerp(-.05,.06,z));
  // nhìn thẳng từ trên: trái là phố tối, phải là sảnh đúc đỏ
  bg('#2b1450');for(let i=0;i<9;i++)for(let j=0;j<8;j++)box(-120+i*112+(j%2)*56,-140+j*170,104,160,(i+j)%3?'#371a62':'#3f1f6e',22);box(960,-400,1600,1900,'#a82e4a');for(let i=0;i<9;i++)for(let j=0;j<8;j++)dot(1080+i*130+(j%2)*65,-60+j*160,58,(i+j)%2?'#b93a50':'#c2454f');glow(1700,540,700,'#ffb45e',.5);
  // tường màng dọc giữa khung
  g.save();g.translate(960,0);g.rotate(PI/2);mang(0,120,{r:40,x0:-300,x1:1500,ho:[[190,890]]});g.restore();
  for(const d of[-1,1]){box(850,540+d*400-60,220,120,NGOC3,40);box(850,540+d*400-66,214,112,NGOC2,40)}
  // hàng đợi bên trái và đường ra phía dưới
  for(let i=0;i<7;i++){const u=i+frac(q0)*1;xn(620-u*0-i*118+inOut(clamp(frac(q0)/.75))*0-20,430-26*sin(i*1.3),46,2,0,.1*sin(s.t*3+i),1,1)}
  for(let i=0;i<8;i++){const u=frac(i/8+q0/8);xn(lerp(620,-260,u),700+36*sin(u*6),46,3,1,.14*sin(s.t*7+i),1,1)}
  for(let i=0;i<8;i++){const u=frac(i/8+q0/8);xn(lerp(1300,2200,u),420-60*u+30*sin(i),44,2,0,.1*sin(s.t*3+i),1,1)}
  for(let i=0;i<7;i++){const u=frac(i/7+q0/8);xn(lerp(2200,1300,u),690+30*sin(u*7),46,3,1,.14*sin(s.t*7+i),1,1)}
  // cửa xoay
  softShadow(976,566,350,350,.4);dot(960,540,338,NGOC3);dot(960,540,322,'#0f8f88');for(let i=0;i<24;i++){const t=i/24*TAU;dot(960+cos(t)*300,540+sin(t)*300,7,NGOC4)}dot(960,540,280,'#0b5a66');
  at(960,540,rot);for(let i=0;i<3;i++){at(0,0,i*TAU/3);box(0,-17,300,42,'#5e1431',18);box(0,-24,300,38,SAN,18);box(18,-20,260,10,SAN4,5);done()}
  for(let i=0;i<3;i++){const c=i*TAU/3+TAU/6,X=cos(c)*182,Y=sin(c)*182,g0=((c+rot)%TAU+TAU)%TAU,vao=g0>PI?1:0;at(X,Y,-rot);xn(0,14,58,vao?2:3,vao?0:1,0,1,1);done()}done();
  // bác gác cửa: trục giữa là khuôn mặt nghiêm nghị
  dot(966,550,118,SAN3);dot(960,540,112,'#ff9a3d');dot(950,528,96,'#ffb25e');eyes(960,520,27,{gap:2.6,mood:-.8,look:[a>0&&b<0?-.9:b>0&&z<.2?.9:-.2,.2],lid:.25,lidc:'#e0812c'});path('M900 572Q960 536 1020 572Q990 590 960 578Q930 590 900 572Z',MAN);path('M850 478C880 400 1040 400 1070 478Q960 440 850 478Z',SAN2);box(838,470,244,20,SAN3,10);
  // hai mũi tên đổi ngang
  if(z>0)for(const d of[-1,1]){g.save();g.translate(960,540);g.beginPath();g.arc(0,0,232,d<0?PI+.35:.35,(d<0?PI+.35:.35)+1.9*z);pen(VANG,18);const e=(d<0?PI+.35:.35)+1.9*z;at(cos(e)*232,sin(e)*232,e+PI/2);poly([[34,0],[-10,-30],[-10,30]],VANG);done();g.restore()}
  done();vignette(.42,'#170726')},
'nep-gap'(s){const n1=s.hit('folded, and folded'),m=s.on('More wall',.8,.3,inOut),v=s.t*.105+.02*sin(s.t),r=.10*sin(s.t*.9);
  // bay xuyên hẻm núi màng: các vách mọc so le từ hai bên
  bg('#ff9a55','#ffcf7a','#ff8a5c');glow(960,520,620,'#fff0b8',.95);camera(960+90*sin(s.t*.9),540+40*sin(s.t*1.3),1.05,r);const N=11,L=[];for(let i=0;i<N;i++)L.push([frac(i/N+v),i]);L.sort((a,b)=>a[0]-b[0]);
  for(const[q,i]of L){const z=.10*pow(26,q),d=i%2?1:-1,mo=clamp(q*8)*clamp((1.02-q)*9),c=mix('#ffb070',lay(['#d13f55','#b52d55','#c93650'],i),clamp(q*1.7)),x=960+d*(210+60*sin(i*2.1))*z*1.5,wv=16*z*sin(s.t*1.6+i);g.save();fade(mo);
    const vach=(o,cc)=>{g.beginPath();g.moveTo(960+d*3600,540-1500*z-900);g.lineTo(x+d*(300*z+o),540-1500*z-900);g.bezierCurveTo(x+d*(o-20*z)+wv,540-700*z,x+d*(o-60*z)-wv,540+200*z,x+d*(o+40*z),540+900*z);g.quadraticCurveTo(x+d*(120*z+o),540+1500*z+500,x+d*(500*z+o),540+1500*z+900);g.lineTo(960+d*3600,540+1500*z+900);g.closePath();fill(cc)};
    vach(0,dark(c,.35));vach(26*z,c);vach(120*z,mix(c,dark(c,.25),.5));
    // hàng hạt màng ở mép và các máy gắn trên vách, sáng dần
    for(let j=0;j<9;j++){const y=540+(j-4.2)*190*z+0;dot(x+d*(30*z)+wv*.5*sin(j),y,20*z,lite(c,.35))}
    if(z>.22)for(let j=0;j<4;j++){const b=max(j===i%4?.75:0,clamp(m*5-j*.7-(N-i)*.06)),y=540+(j-1.6)*330*z;if(b>0){const e=outBack(b);glow(x+d*260*z,y,230*z,'#ffd98f',.55*b);tuaNho(x+d*(52*z),y,.52*z*e,s.t*5+i+j,d>0?-PI/2:PI/2)}}g.restore()}
  for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*(.22+.1*rand(i+3))),z=pow(q,2.2)*1.6,a=rand(i*3)*TAU;g.save();fade(clamp(q*3));pro(960+cos(a)*(120+900*z),540+sin(a)*(70+620*z),4+20*z);g.restore()}
  done();vignette(.4,'#3a0a2e')},
'bua-sang'(s){const n=s.hit('Not the toast'),x=s.on('Just tiny carriers',.7,.35,inOut),ld=s.hit('electrons');
  const A=()=>{camera(lerp(980,930,s.p*2),lerp(560,600,s.p*2),lerp(1.1,1.25,clamp(s.p*2.4)));bg('#ffdf9e','#ffc48f');sun(1500,240,110);for(let i=0;i<4;i++){box(180+i*430,-60,34,640,'#fff2d6');}box(-200,300,2400,26,'#fff2d6');hills(520,'#53c3a8',{amp:30,seed:3});box(-200,560,2400,60,'#fff2d6');
    box(-200,620,2400,700,'#e27f57');for(let i=0;i<7;i++)for(let j=0;j<4;j++)if((i+j)%2)poly([[-100+i*330-j*60,620+j*j*40+j*60],[230+i*330-j*50,620+j*j*40+j*60],[230+i*345-j*90,760+j*j*60+j*80],[-130+i*345-j*110,760+j*j*60+j*80]],'#ee9668');
    // ly sữa, hũ mứt
    softShadow(1560,850,150,30,.3);path('M1450 480H1670L1640 850H1480Z','#ffffff');path('M1462 560H1658L1636 838H1484Z','#e8f3ff');box(280,560,220,280,'#d5304a',34);box(270,520,240,60,KEM,16);box(300,640,180,110,KEM,12);path('M392 660c-30-26-60 6 0 56c60-50 30-82 0-56Z',SAN);softShadow(390,850,150,26,.3);
    // đĩa, bánh mì, miếng bị cắn
    softShadow(980,930,470,60,.4);oval(980,890,470,96,'#d9e6ea');oval(980,876,450,84,'#ffffff');oval(980,876,330,54,'#e6f0f2');const nat=n>0?clamp(n/.9):0;g.save();fade(1-nat);const cat=clamp((s.t-.5)/.12);path('M690 860C650 640 640 560 700 520C760 470 1200 470 1260 520C1320 560 1310 640 1270 860Q980 900 690 860Z','#a8562a');path('M700 846C666 640 656 566 712 530C770 488 1190 488 1246 530C1300 566 1292 640 1260 846Q980 884 700 846Z','#f0b468');path('M750 800C724 640 720 600 760 574C820 540 1150 540 1200 574C1236 600 1232 640 1208 800Q980 830 750 800Z','#ffd896');path('M860 560q120-40 230 10q40 60-30 96q-60 22-120-6q-110-8-80-100Z','#ffe26a');if(cat>0)for(let i=0;i<4;i++)dot(1262+20*sin(i*2),548+i*62,56*outBack(cat),'#ffc48f');g.restore();
    if(n<0){eyes(960,690,26,{gap:2.6,look:[.2,-.5],mood:.7});mouth(960,750,44,{smile:-.2,open:s.t>.5?.5:0})}
    if(n>0)for(let i=0;i<90;i++){const u=clamp(n*1.1-.4*rand(i)),x0=720+rand(i*3)*520,y0=540+rand(i*7)*300;g.save();fade(1-inCubic(u*.9));if(i%3)dot(x0+u*(rand(i)*700-350),y0-u*u*620*rand(i+2)-u*40,14*(1-.5*u),lay(['#f0b468','#ffd896','#a8562a'],i));else dien(x0+u*(rand(i)*700-350),y0-u*380,15*clamp(u*4));g.restore()}
    done()};
  const B=()=>{const cn=s.on('loaded with',.8,.3,inOut)-s.on('the sugar and fat',.8,.1,inOut);camera(lerp(lerp(860,1040,s.p),1150,cn),lerp(540,660,cn),lerp(1.04,2.0,cn),lerp(-.02,.05,cn));bg('#4a1040','#a62c55','#ff9a5c');glow(1500,420,700,'#ffcf7a',.6);for(let i=0;i<6;i++){const X=100+i*360;path(`M${X-70} -80C${X-90} 200 ${X-40} 420 ${X-80} 700H${X+80}C${X+40} 420 ${X+90} 200 ${X+70}-80Z`,i%2?'#8c1f4c':'#c43a56')}
    mang(700,70,{r:26});box(-300,775,2600,600,'#5a1240');for(let i=0;i<16;i++)box(-200+i*150,790,130,20,'#7a1a48',8);
    // cỗ máy đầu tiên nhận hàng
    at(1560,770,0,1.25);path('M-190 0C-230-190-160-330 0-340C160-330 230-190 190 0Z','#4a3ab0');path('M-184-6C-220-190-156-318-6-328C130-316 196-190 160-6Z','#8b7cf5');path('M-190-120C-280-130-290-20-200-20Z','#5a49c8');oval(-196,-74,34,56,MAN2);eyes(-20,-210,30,{gap:2.6,look:[-1,.6]});mouth(-20,-140,60,{open:.35+.25*sin(s.t*6),smile:.8});for(let i=0;i<4;i++)dien(-70+i*52,-50+12*sin(s.t*5+i),16);done();
    // xe chở tí hon
    for(let i=0;i<6;i++){const u=frac(i/6+s.t*.075),X=lerp(-260,1270,u),Y=770-abs(sin(s.t*8+i*2))*6,c=lay(['#ffb03a',NGOC,'#ff7fa8'],i),day_=u<.96;at(X,Y,0,1.35);softShadow(0,2,80,12,.3);path('M-78-96H78L58-26H-58Z',dark(c,.3));path('M-78-100H70L52-32H-58Z',c);line(-78,-96,-116,-130,MAN2,9);for(const d of[-1,1]){dot(d*38,-14,17,MAN2);dot(d*38,-14,7,KEM)}if(day_)for(let j=0;j<5;j++)dien(-46+j*23,-112-((j%2)*20)+3*sin(s.t*9+j+i),17);eyes(0,-68,10,{gap:2.6,look:[1,-.2],seed:i});mouth(0,-50,16,{smile:.8});done()}
    for(let i=0;i<4;i++){const u=frac(s.t*.9+i/4);dien(lerp(1220,1330,u),lerp(620,690,u)-90*sin(u*PI),16)}cayBui(60,1150,.9,'#3a0a30');done()};
  if(x<1)A();if(x>0){g.save();g.beginPath();g.arc(980,700,1350*x+.01,0,TAU);g.clip();B();g.restore()}vignette(.28,'#3a0a2e')},
'cau-thang'(s){const st=s.hit('staircase'),th=s.hit('throw protons'),v=clamp(s.t/(s.d-.4)),cx=lerp(520,2250,smooth(v)),z=s.on('throw protons',.9,.3,inOut);
  const ST=[[420,470],[1080,640],[1740,810],[2400,980]],cy=lerp(420,900,smooth(v));camera(lerp(cx,1500,z*.6),lerp(cy,720,z*.7),lerp(1.16,.72,z),-.07);
  bg('#1d0f52','#4a1a62','#a62c55');for(let i=0;i<7;i++){const X=-300+i*560;path(`M${X} -900C${X+60} -200 ${X-60} 600 ${X+30} 2400H${X+190}C${X+110} 600 ${X+230}-200 ${X+170}-900Z`,i%2?'#5a1a5e':'#6d1f5c')}
  // dốc màng chạy xiên
  at(1410,560,.252);mang(0,90,{r:30,x0:-2400,x1:2400});done();
  // hồ prô-tông phía trên dốc
  for(let i=0;i<80;i++){const x=-500+rand(i)*3900,y=560+(x-1410)*.257-190-rand(i+5)*(120+260*v)+10*sin(s.t*2+i);if(rand(i*7)<.35+.65*v)pro(x,y,22)}
  // bốn cỗ máy bậc thang, máy thứ tư là chỗ ô-xy đứng đợi
  ST.forEach(([x,y],i)=>{const e=(smooth(v)*3.1-i),hit=e>-.1&&e<.35?sin((e+.1)/.45*PI):0,c=lay(['#8b7cf5','#22c1a4','#ffb03a','#ff7fa8'],i);at(x,y+90,.0,1);const sy=1-.14*hit;g.scale(1+.08*hit,sy);
    path('M-210 60C-250-140-150-300 0-300C150-300 250-140 210 60C120 120-120 120-210 60Z',dark(c,.42));path('M-204 50C-240-140-146-288-8-290C124-286 210-140 176 46C110 96-120 100-204 50Z',c);oval(-80,-222,54,26,lite(c,.55),-.5);box(-150,-318,300,46,dark(c,.25),23);box(-150,-324,292,40,lite(c,.15),20);eyes(0,-170,34,{gap:2.6,look:[hit>.2?0:-.6,hit>.2?-1:-.4],mood:hit>.2?-.5:.1});mouth(0,-92,64,{open:hit>.1?.9:.12,smile:.7});done();
    // hất prô-tông lên trên tường
    for(let k=0;k<4;k++){const f=e+.05-k*.07;if(f>0&&f<1.1&&i<3){const u=f/1.1,X=x+80+k*46+u*120,Y=y-150-620*sin(u*PI*.62)+k*20;pro(X,Y,26);g.save();fade(.4*(1-u));line(X-8,Y+80,X,Y+20,'#ffe27a',12);g.restore()}}});
  // chùm ê-lếch-trôn nảy theo bậc
  for(let k=0;k<5;k++){const e=max(0,smooth(v)*3.1-k*.07),i=min(2,floor(e)),f=min(1,e-i),a=ST[i],b=ST[i+1];const X=lerp(a[0],b[0],f),Y=lerp(a[1],b[1],f)-230-330*sin(f*PI)*(1-.2*f);dien(X-k*8,Y,34-k*3)}
  done();vignette(.38,'#160726')},
'o-xy'(s){const c=s.hit('It catches'),w=s.hit('becomes water'),b=s.on('That is why',.6,.35,inOut),hit=s.hit('you breathe');
  const A=()=>{camera(960,lerp(560,520,s.p),lerp(1.0,1.18,clamp(s.p*1.5)),.03*sin(s.t));bg('#3a0f5a','#7a2462','#e0603f');for(let i=0;i<8;i++){const a=(i-3.5)*.23;poly([[960+a*300,-100],[960+a*300+60,-100],[960+a*3400+320,1300],[960+a*3400-100,1300]],i%2?'#8c1f4c66':'#c43a5655')}glow(960,-40,560,'#7fdcff',.6);
    // nhìn từ dưới lên: bốn bậc thang mờ xa phía trên, ê-lếch-trôn rơi về phía ta
    for(let i=0;i<3;i++){const S=.35+.2*i,Y=60+i*70,X=700+i*170;at(X,Y,.1,S);path('M-210 60C-250-140-150-200 0-200C150-200 250-140 210 60C120 120-120 120-210 60Z',dark(lay(['#8b7cf5','#22c1a4','#ffb03a'],i),.35));done()}
    const X=960,Y=690,wt=w>-.1?outBack(clamp((w+.1)/.5)):0,sq=c>0&&c<.4?sin(c/.4*PI)*.12:0;
    for(let i=0;i<4;i++){const u=clamp((s.t-.3-i*.22)/Math.max(.6,s.at('It catches')-.3)),px=lerp(860+i*70,900+i*40,u),py=lerp(-60,Y-150,inCubic(u));if(wt<.5)dien(px,py,lerp(14,30,u))}
    if(wt<1){at(X,Y,.04*sin(s.t*3),(1-wt*.8)*(1+sq),(1-wt*.8)*(1-sq));softShadow(0,240,330,40,.4);for(const d of[1,-1]){dot(d*150+6,10,176,'#7c1230');dot(d*150,0,168,'#ff4a4a');dot(d*150-14,-18,134,'#ff7466');shine(d*150,0,160,.6)}
      eyes(0,-40,44,{gap:3.4,look:[0,c>0?.3:-1],mood:c>0?-.2:.4,lid:c<0?.2:0,lidc:'#e0404a'});mouth(0,56,80,{open:c>0?.8:.1,smile:.8});
      // tấm lưới giơ lên
      const h=c>0?-250+30*sin(min(1,c*5)*PI):-290+14*sin(s.t*4);limb(-290,-20,-260,h,170,170,1,'#c02a3c',44);limb(290,-20,260,h,170,170,-1,'#c02a3c',44);curve(-260,h,0,h+(c>0?190:110),260,h,KEM,12);for(let i=1;i<9;i++){const p=quad([-260,h],[0,h+(c>0?190:110)],[260,h],i/9);line(p[0],p[1],p[0]*.9,h-6,'#fff0cf77',5)}line(-260,h,260,h,KEM,9);dot(-260,h,30,'#ff7466');dot(260,h,30,'#ff7466');done()}
    if(wt>0){giot(X-190*0,Y-20,200*wt,{look:[0,.1],c:'#5cc8ff'});for(let i=0;i<7;i++){const u=frac(i/7+s.t*.5);giot(X+cos(i*2.4)*(260+240*u),Y+sin(i*2.4)*200+260*u*u,26*(1-u*.6),{mat:0})}burst(X,Y,w+.1,{n:30,r:620,size:22,c:['#bfeaff','#5cc8ff',KEM]});shock(X,Y,w+.1,{r:560,c:'#bfeaff'})}done()};
  const B=()=>{const hit_=clamp((hit+.35)/1.1),tho=smooth(hit_)-.6*smooth((hit-1.1)/.9);camera(lerp(1080,1010,s.p),lerp(520,560,s.p),1.03);bg('#4bb8d8','#ffd9a0','#ff9f7a');sun(520,560,120);clouds(5,{y0:80,y1:360,c:'#fff3dd',s:1.2});peaks(720,'#d9727a',{n:5,h:300,seed:6,snow:'#fff0dc'});hills(700,'#3aa894',{amp:50,seed:5});hills(810,'#1f8a80',{amp:40,seed:8,n:6});for(let i=0;i<7;i++)tree(60+i*150,840+20*(i%2),.5+.2*rand(i),{c:i%3?'#23a77c':'#f2784f',seed:i});
    path('M900 1300C980 960 1160 860 1400 850C1700 850 1900 960 2300 1000V1300Z','#0f6b66');path('M960 1300C1040 1000 1200 890 1420 880C1700 880 1900 990 2300 1030V1300Z','#0b5558');
    at(1420,872,0,1);g.scale(1+.02*tho,1);ban(0,0,2.1,{dir:-1,look:[.3,-.4],shut:hit>-.2&&hit<1.2?1:0,smile:.5,lh:[-60-10*tho,-30-24*tho],rh:[62+10*tho,-30-24*tho],lean:.05*tho,open:hit>-.35&&hit<.7?.35:0});done();
    // luồng khí uốn vào mũi
    for(let i=0;i<5;i++){const u=frac(s.t*.55+i/5);g.save();fade(.75*sin(u*PI));const Xx=lerp(300,1340,u),Yy=lerp(300+i*90,540,u)+40*sin(u*7+i);curve(Xx-180,Yy-30,Xx-80,Yy-50*cos(i),Xx,Yy,'#ffffff',12);g.restore()}
    for(let i=0;i<8;i++){const u=frac(s.t*.45+i/8),Xx=lerp(200,1345,u),Yy=lerp(260+rand(i)*420,545,u*u)+26*sin(u*8+i);for(const d of[-1,1])dot(Xx+d*13*(1-u*.4),Yy,16*(1-u*.4),'#ff5a52')}grass(1090,'#0a4657',{h:90});done()};
  if(b<1)A();if(b>0){clip(()=>{const x=lerp(-300,2300,b);g.moveTo(-200,-100);g.lineTo(x+200,-100);g.lineTo(x-200,1200);g.lineTo(-200,1200);g.closePath()},B)}vignette(.24,'#2a0a35')},
'con-dap'(s){const p1=s.hit('piling up'),w=s.on('Every one of them',.6,.35,inOut),q=s.hit('come back'),D=s.on('You have built',.9,.45,inOut),dm=s.hit('a dam');const sh=shake(q>0&&D<.2?7:dm>0&&dm<.6?18*(1-dm/.6):0);
  if(D<1){ // pha 1–2: đám đông vàng ép sát tường, rồi cận những gương mặt nhìn xuống
    camera(lerp(960,1120,w)+sh[0],lerp(500,560,w)+sh[1],lerp(1,1.9,w),lerp(0,.08,w));bg('#1b1050','#33208a','#5a2a9a');for(let i=0;i<5;i++)curve(-300,40+i*110,900,-20+i*110+30*sin(s.t+i),2200,70+i*110,'#8f80ff22',26);glow(960,560,900,'#ffb52e',.35+.3*s.p*2);
    const day_=lerp(3,9,clamp(s.t/Math.max(1,s.at('Every one of them'))));for(let r=9;r>=0;r--){if(r>day_)continue;const f=clamp(day_-r);for(let i=0;i<23;i++){const x=-130+i*98+(r%2)*49+5*sin(s.t*6+i*2+r),y=640-r*78-(1-outBack(f))*500+(r===0?6*abs(sin(s.t*9+i)):5*sin(s.t*7+i+r));pro(x,y,34);if((i*3+r)%4===0){dot(x,y-3,25,'#ffd34d');eyes(x,y-9,10.5,{gap:2.3,look:[.1,1],mood:-.9,seed:i+r});mouth(x,y+10,17,{smile:-.6,open:q>-.2?.4+.4*sin(s.t*13+i):0})}}}
    // tường phập phồng vì bị ép
    for(let j=0;j<1;j++){g.save();const ph=10+8*sin(s.t*5);box(-300,790,2600,900,vgrad(790,1100,'#4a1040','#2a0a30'));for(let i=0;i<50;i++){const x=-180+i*50,b=ph*sin(x*.004+1)+4*sin(s.t*8+i);for(const d of[-1,1]){for(const e of[-1,1])curve(x+e*9,760+d*62+b,x+e*9+5*sin(i),760+d*30+b,x+e*7,760+d*6+b,d<0?SAN2:'#a02350',9);dot(x,760+d*72+b,25,d<0?SAN:'#d8434f');dot(x-6,753+d*72+b,10,SAN4)}}g.restore()}
    for(let i=0;i<7;i++){const X=200+i*260;at(X,1090,0,1);dan(i,0,60,.9,{look:[.1,-1],mood:.9,open:.4,lh:[-40,-190],rh:[44,-190]});done()}done()}
  if(D>0){ // pha 3: lùi ra, bức tường hóa thành con đập khổng lồ giữa hẻm núi
    g.save();fade(clamp(D*2.2));camera(lerp(760,960,D)+sh[0],lerp(300,540,D)+sh[1],lerp(2.3,1,outCubic(D)));bg('#1a0d4a','#5a2a8a','#ff8a5c');rays(560,420,{a:.12,c:'#ffe27a',n:18});stars({n:60,a:.6});for(let i=0;i<4;i++)cloud(200+i*520+20*sin(s.t*.3+i),150+50*(i%2),1.1,'#7a4aa8');
    // vách núi xa
    peaks(640,'#4a1f6e',{n:5,h:420,seed:4,snow:null});
    // hồ vàng dâng cao bên trái
    const muc=300-10*sin(s.t*2);path(`M-400 ${muc}H1010V1400H-400Z`,'#c97a12');g.save();g.beginPath();g.rect(-400,muc-30,1400,1400);g.clip();g.fillStyle=vgrad(muc,1080,'#ffe27a','#ffb52e','#b85a14');g.fillRect(-400,muc,1420,1300);for(let i=0;i<120;i++){const x=-60+rand(i)*1040+10*sin(s.t*3+i),y=muc+14+rand(i*3)*760+8*sin(s.t*4+i*2);pro(x,y,17+9*rand(i+5));if(i%9===0)eyes(x,y-3,6.5,{gap:2.3,look:[1,.3],mood:-.9,seed:i})}for(let i=0;i<9;i++){const u=frac(i/9+s.t*.12);curve(u*1300-300,muc+4,u*1300-200,muc-18,u*1300-100,muc+4,'#fff6c0',12)}g.restore();
    // thân đập cong, lát bằng hạt màng
    const th=(o,c)=>{g.beginPath();g.moveTo(900+o,220);g.lineTo(1080-o,220);g.bezierCurveTo(1100-o,560,1180-o,900,1400-o,1300);g.lineTo(780+o,1300);g.bezierCurveTo(860+o,900,890+o,560,900+o,220);g.closePath();fill(c)};th(-14,'#4a0c2e');th(0,SAN2);th(26,'#b32347');for(let r=0;r<13;r++){const y=280+r*66,xl=lerp(900,826,r/13),xr=lerp(1084,1300,pow(r/13,1.8));for(const X of[xl+6,xr-2]){dot(X+4,y+5,32,'#5e0f35');dot(X,y,30,SAN);dot(X-8,y-9,12,SAN4)}for(let k=0;k<3;k++)curve(xl+34,y+(k-1)*14,(xl+xr)/2,y+(k-1)*14+7*sin(s.t*3+r+k),xr-32,y+(k-1)*14,'#ff8a72',7)}
    box(850,176,280,62,MAN2,16);box(850,170,280,52,'#a83e5e',16);for(let i=0;i<5;i++){line(870+i*60,170,870+i*60,120,MAN2,8);denLong(870+i*60,104,16,VANG,1)}
    // vết rỉ và thung lũng xưởng đúc tối phía dưới
    path('M1180 1300C1260 1010 1500 930 1900 940C2100 944 2300 960 2300 960V1400H1100Z','#2a0a35');for(let i=0;i<7;i++){const x=1420+i*90,h=60+50*rand(i);thap(x,1010+10*(i%2),70,h,'#3f1650',i)}tyThe(1660,985,.3,{mo:.6});for(const[y,k]of[[620,0],[760,.4]]){for(let i=0;i<5;i++){const u=frac(i/5+s.t*.9+k);pro(lerp(1130,1230,u)+30*k,y+u*u*340,10*(1-.4*u))}}
    // người dân bé xíu trên đỉnh
    dan(1,960,172,.42,{look:[-1,.4],mood:.8,open:.5});dan(3,1030,172,.42,{look:[-1,.4],mood:.8,lh:[-40,-190],rh:[40,-190],open:.7});
    path('M-400 1300V700C-260 720-140 860-120 1300Z','#1a0833');path('M2320 1300V240C2060 300 1960 500 1930 760C1910 900 1860 1000 1800 1300Z','#1a0833');done();g.restore()}
  vignette(.36,'#12062e')},
});

// ==== src/50-tuabin.js
// ===== CẢNH ĐINH (35–37): lối ra, tua bin, tám hạt đổi ba xu
KZ.enter({'loi-ra':{type:'fade',len:.45,c:'#1a0624'},'tua-bin':{type:'zoom',x:960,y:250,len:.7},'tam-ba':{type:'iris',x:960,y:470,len:.55}});
// sảnh trong ty thể: vách nếp gấp cao vút hai bên
function sanh(o={}){const {t=T,sang=1,y=0}=o;bg('#4a1040','#8c1f4c','#e0603f');glow(960,300,900,'#ffb45e',.55*sang);
  for(let l=0;l<3;l++)for(const d of[-1,1])for(let i=0;i<4-l;i++){const x=960+d*(520+l*150+i*230),w=78+l*20,h=1200,c=lay(['#a62c55','#c43a56','#7a1a48'],l),sw=16*sin(t*1.1+i+l*2);g.beginPath();g.moveTo(x-w,-300);g.bezierCurveTo(x-w+sw,200,x-w-sw,700,x-w*.8+sw,1300+l*40);g.lineTo(x+w*.8+sw,1300);g.bezierCurveTo(x+w-sw,700,x+w+sw,200,x+w,-300);g.closePath();fill(dark(c,.28));g.save();g.translate(-d*14,0);g.beginPath();g.moveTo(x-w*.66,-300);g.bezierCurveTo(x-w*.66+sw,200,x-w*.66-sw,700,x-w*.5+sw,1300);g.lineTo(x+w*.5+sw,1300);g.bezierCurveTo(x+w*.66-sw,700,x+w*.66+sw,200,x+w*.66,-300);g.closePath();fill(c);for(let j=0;j<9;j++)dot(x-d*w*.3+sw*.4,-60+j*140,11,alpha(lite(c,.4),.55));g.restore()}}
// tia sét zíc zắc từ (x,y) xuống (u,v)
function tiaSet(x,y,u,v,seed,w,k=1){const n=11,p=[];for(let i=0;i<=n;i++){const q=i/n;p.push([lerp(x,u,q)+(i&&i<n?(rand(seed*13+i)-.5)*210*(1-q*.4):0),lerp(y,v,q)+(i&&i<n?(rand(seed*7+i)-.5)*30:0)])}const m=max(1,floor(n*k+.99));for(const[c,l]of[['#7a6cf0',w*3.4],['#ffe27a',w*1.7],['#fffdf0',w*.8]]){g.save();if(c==='#7a6cf0')fade(.45);g.beginPath();for(let i=0;i<=m;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i]);g.lineJoin='round';pen(c,l);if(k>=1)for(const j of[3,6]){g.beginPath();g.moveTo(...p[j]);const d=j===3?-1:1;g.lineTo(p[j][0]+d*110,p[j][1]+70);g.lineTo(p[j][0]+d*150,p[j][1]+170);g.lineTo(p[j][0]+d*250,p[j][1]+230);pen(c,l*.5)}g.restore()}}
KZ.film({
'tia-set'(s){const n=s.hit('millimeter thin'),e=s.on('as strong as',.55,.35,inOut),b=s.hit('bolt of lightning'),dz=s.on('The electric field',.8,.2,inOut);
  // pha 1: cận cảnh bức tường mỏng, hạt vàng chen chúc phía trên, tĩnh điện nổ lách tách
  const A=()=>{camera(lerp(900,1020,s.p),540,lerp(1.22,1.02,dz),-.06);bg('#1b1050','#3a2a9a');box(-500,560,3000,1200,vgrad(560,1080,'#a8335a','#e8705a'));for(let i=0;i<6;i++)curve(-300,700+i*90,900,650+i*90,2300,720+i*90,alpha('#ffb59c',.16),20);
    for(let r=0;r<4;r++)for(let i=0;i<20;i++){const x=-160+i*118+(r%2)*58+7*sin(s.t*9+i*3+r),y=378-r*112+7*sin(s.t*11+i*2+r);pro(x,y,34);if((i+r)%4===1){eyes(x,y-6,11,{gap:2.3,look:[.1,1],mood:-.7})}}
    mang(560,136,{r:44,x0:-300,x1:2300});
    // thước đo bề dày
    if(n>-.9){const u=outBack(clamp((n+.9)/.5));at(1330,560,0,1);box(-44,-150*u,88,300*u,KEM,12);for(let i=0;i<11;i++)line(-40,-140*u+i*28*u,-40+(i%5?22:40),-140*u+i*28*u,SAN2,6);done();if(n>-.6&&e<.05)tag(1530,560,'5 nm',{size:80,p:clamp((n+.6)*3),b:KEM,c:SAN2})}
    xu(520,860,1.15,{b:2,sh:0,look:[.4,-1],mood:.8,smile:-.1,open:dz>0?.5:.15,lh:[-120,-90],rh:[124,-100],rot:.03*sin(s.t*13),seed:3});
    if(dz>0)for(let i=0;i<7;i++){const f=floor(s.t*8+i*1.7),on=rand(f*3+i)<.55;if(on){const x=120+rand(f+i*5)*1700;g.beginPath();g.moveTo(x,430);for(let j=1;j<6;j++)g.lineTo(x+(rand(f+j*3+i)-.5)*90,430+j*52);pen('#fff6c0',9)}}done()};
  // pha 2: đêm giông thật, đồng xu tí hon cầm ô dưới tia sét
  const B=()=>{camera(960,lerp(600,540,e),lerp(1.12,1,s.p));const fl=b>0?exp(-b*4)+(b>.5?.7*exp(-(b-.5)*5):0):0;bg(mix('#140d3a','#8f80ff',fl*.7),mix('#2c2470','#c9b8ff',fl*.7),mix('#5a3f8a','#ffe9c8',fl*.6));
    for(let l=0;l<3;l++)for(let i=0;i<9;i++){const x=((i*290+l*130+s.t*(12+l*10))%2500)-250;dot(x,40+l*74+22*sin(i*2),150-l*18,mix(lay(['#2a1f5e','#3a2f7e','#4a3f98'],2-l),'#d5c8ff',fl*.35))}
    if(b>-.08){const k=clamp((b+.08)/.12);if(b<.42||b>1.0&&b<1.25)tiaSet(1210,210,1320,850,3,15,k);if(b>.5&&b<.8)tiaSet(520,230,300,820,8,9,1);glow(1320,840,460,'#ffe9a0',.9*fl)}
    hills(800,mix('#2a2468','#6a5ab8',fl*.5),{amp:60,seed:7,n:8});for(let i=0;i<9;i++)tree(80+i*230,850+14*(i%2),.62+.2*rand(i),{c:mix('#1b3f5e','#5fb0a0',fl*.5),seed:i});hills(900,'#1a1448',{amp:30,seed:3,n:9});
    for(let i=0;i<90;i++){const u=frac(rand(i)+s.t*(1.5+rand(i+4))),x=rand(i*3)*2300-150-u*150;line(x,u*1200-80,x-12,u*1200-18,alpha('#b9c4ff',.45),4)}
    // ô san hô
    at(690,905,b>0?.05*sin(s.t*30)*exp(-b*1.5):0);xu(0,-70,.86,{b:2,sh:0,look:[.8,-.7],mood:1,open:b>0?.95:.1,smile:b>0?.6:-.4,rh:[104,-150],lh:[-116,30],seed:3});line(88,-120,88,-420,DONG2,11);path('M-90-380C-70-560 246-560 266-380Q236-404 206-380Q176-404 147-380Q118-404 88-380Q58-404 29-380Q0-404-30-380Q-60-404-90-380Z',SAN);path('M29-380C40-500 70-514 88-514C106-514 136-500 147-380Q118-404 88-380Q58-404 29-380Z',SAN2);done();done()};
  if(e<1)A();if(e>0){clip(()=>{const x=lerp(2200,-400,e);g.moveTo(x+260,-100);g.lineTo(3000,-100);g.lineTo(3000,1300);g.lineTo(x-200,1300);g.closePath()},B);if(e<1){const x=lerp(2200,-400,e);line(x+240,-100,x-185,1300,'#fff6c0',22)}}vignette(.34,'#0d0630')},
'loi-ra'(s){const a=s.hit('a way through'),mo=s.on('a way through',1.1,.35,inOut),l=s.on('it leads to',1.5,.2,inOut),y=s.hit('my favorite machine'),rot=s.t*.5+(y>0?y*y*1.3:0);
  // pha 1: sát lưng xu; pha 2: lùi và ngẩng lên thấy cỗ máy khổng lồ
  camera(lerp(720,960,l),lerp(850,540,l),lerp(2.0,1,l)*(1+.045*clamp((l-.98)*50)*s.on('my favorite machine',2.4,.2,smooth)),lerp(-.03,0,l));sanh({sang:.25+.75*mo});const nang=-330*(1-l);
  // chùm sáng từ khe trên trần
  g.save();fade(.5*mo);poly([[900,60],[1020,60],[1560,1300],[360,1300]],vgrad(60,1200,'#ffe9a8','#ffb45e00'));g.restore();
  // vách màng nằm ngang trên trần, tua bin treo xuống
  g.save();g.beginPath();g.rect(-400,-300,2800,440);g.clip();for(let i=0;i<46;i++){const u=frac(rand(i)+s.t*.05*(1+rand(i+4)));pro(rand(i*3+1)*2100-90,-60+30*sin(i+s.t*2)+u*70,15+6*rand(i))}g.restore();
  at(0,nang);mang(190,92,{ho:[[742,1178]],r:27,x0:-200,x1:2120});tuabin(960,192,1.12,rot,{nap:'het'});done();
  for(let i=0;i<7;i++){const u=frac(i/7+s.t*.5);if(mo>0){g.save();fade(mo*sin(u*PI));pro(960+(i%3-1)*150,lerp(-120,170,u),18);g.restore()}}
  // sàn, bậc đá và đồng xu nhìn từ lưng rồi quay lại
  path('M-300 1010Q400 930 960 985T2300 990V1500H-300Z','#5a1240');path('M-300 1050Q400 976 960 1026T2300 1030V1500H-300Z','#3a0a30');for(let i=0;i<13;i++)oval(80+i*160,1060+18*(i%2),34,9,'#6e1c4c');
  const q=y>0&&y<1.3?1:0;softShadow(700,1012,70,14,.5);xu(700,935,.62,{b:2,sh:0,lung:l<.5||y>1.3?1:0,look:[.6,-1],open:.7,mood:.8,smile:.6,lh:[-126,-70],rh:[130,-90+10*sin(s.t*8)],seed:3});
  if(y>0)for(let i=0;i<9;i++){const u=frac(rand(i)+s.t*.3);spark(960+(rand(i+2)-.5)*900,160+rand(i+5)*640,16*sin(u*PI),'#fff0b8',s.t)}
  done();vignette(.42,'#17041f')},
'tua-bin'(s){const r=s.hit('A real one'),w=s.hit('Protons rush'),h=s.hit('one hundred times'),z=s.on('A real one',.8,.2,inOut),z2=s.on('one hundred times',.7,.35,inOut),v0=max(0,s.t),vw=max(0,w),vh=max(0,h);
  // góc quay: thong thả, tăng khi hạt ùa vào, vù khi nói một trăm vòng
  const rot=v0*.9+vw*vw*.75+vh*vh*2.0,nh=clamp(vh/.9);const sh=shake(h>0?5*nh:0);camera(lerp(lerp(960,930,z),960,z2)+sh[0],lerp(lerp(560,430,z),600,z2)+sh[1],lerp(lerp(1.0,1.62+.05*max(0,r),z),1.06,z2),lerp(lerp(.02,-.13,z),.05,z2));
  // trên màng: hồ hạt vàng; dưới: sảnh ấm
  bg('#2b0f52','#6a1c5a','#b83a50','#ee7a48');box(-600,-600,3200,1010,vgrad(-300,400,'#150a3c','#3a2a9a'));for(let i=0;i<5;i++)curve(-300,-60+i*90,900,-110+i*90+30*sin(s.t+i),2200,-50+i*90,alpha('#8f80ff',.2),20);glow(960,760,820,'#ffb45e',.55);
  for(const d of[-1,1])for(let i=0;i<3;i++){const x=960+d*(620+i*210);path(`M${x-70} 470C${x-60} 800 ${x-90} 1000 ${x-50} 1400H${x+60}C${x+90} 1000 ${x+60} 800 ${x+70} 470Z`,lay(['#8f2450','#a62c55','#7a1a48'],i))}
  for(let i=0;i<70;i++){const x=rand(i*3)*2500-290+18*sin(s.t*1.6+i),y=(rand(i+5)*430-90)+14*sin(s.t*2.2+i*2);pro(x,y,16+7*rand(i+1))}
  mang(440,112,{ho:[[640,1280]],r:33,x0:-420,x1:2340});
  tuabin(960,430,1.36,rot,{nap:'het',bong:1});
  // kênh vào: hạt lao từ hồ xuống bánh xe, rồi vọt ra phía dưới bên kia
  const nap=s.t*(1.1+1.2*clamp(vw))+vw*.6;const sl=w>0?16:9;for(let i=0;i<sl;i++){const u=frac(i/sl+nap*.45);if(u<.42){const q=u/.42;pro(lerp(700,820,inOut(q)),lerp(70,410,q*q),21)}else if(u>.62){const q=(u-.62)/.38;pro(lerp(1120,1250,q),lerp(470,900,q)+60*q*q,21*(1-.4*q));g.save();fade(.35*(1-q));line(lerp(1120,1250,q)-10,lerp(470,900,q)-70,lerp(1120,1250,q),lerp(470,900,q),'#ffe27a',10);g.restore()}}
  // vệt gió khi quay nhanh
  if(nh>0)for(let i=0;i<9;i++){const a=rot*1.0+i*.7;g.save();fade(nh*.65);g.beginPath();g.ellipse(960,330+i*26,(190+8*(i%3)),40,0,a%TAU,a%TAU+1.1);pen(i%2?'#fff0b8':'#ffffff',7);g.restore()}
  // xu nhỏ bám mép màng xem, tóc hạt bay ngược
  xu(1480,300,.86,{b:2,sh:0,look:[-.9,.4],open:h>0?.95:r>0?.5:.3,smile:.8,mood:.8,lh:[-130,-60],rh:[120,-110],rot:h>0?.1+.05*sin(s.t*20):.03*sin(s.t*3),seed:4});
  // coin mới rơi ra dưới đáy khi máy chạy
  if(w>0)for(let i=0;i<4;i++){const u=frac(w*.55+i/4);if(w*.55+i/4<1&&i>0)continue;xn(960+(i%2?1:-1)*lerp(90,340,u),lerp(960,1040,u)-90*sin(u*PI)+u*u*260,38,3,1,u*6,1,1)}
  done();if(h>-.15){tag(1530,860,'100 × / s',{size:84,p:clamp((h+.15)*2.6),b:MAN,c:VANG})}vignette(.34,'#17041f')},
'tam-ba'(s){const n8=s.hit('eight protons'),f=s.hit('one full turn'),c3=s.hit('makes three'),t0=s.at('eight protons'),t1=s.at('one full turn')+.75,p1=clamp((s.t-t0+.1)/(t1-t0+.1)),p2=clamp((s.t-t1)/Math.max(.6,s.d-t1)),v=p1+p2*1.0,ang=v*TAU;
  // nhìn thẳng từ trên màng xuống, quanh trục
  const z=s.on('every full turn',.9,.3,inOut);camera(960,540,lerp(1.16,.98,z),.10*s.p-.05);bg('#7c1641');
  for(let r=11;r>=0;r--){const R=330+r*78,n=floor(R*TAU/80);for(let i=0;i<n;i++){const a=i/n*TAU+r*.37,x=960+cos(a)*R,y=540+sin(a)*R;if(x<-90||x>2010||y<-90||y>1170)continue;dot(x+5,y+7,36,'#5e0f35');dot(x,y,35,(i+r)%5?'#a02350':'#b93458');dot(x-8,y-9,18,(i+r)%5?'#c43f5c':'#e8705a')}}
  dot(960,540,318,'#4a0c2e');glow(960,540,460,'#ffb45e',.75);
  // ba khoang bên dưới, lộ quanh bánh xe
  for(let i=0;i<6;i++){const a=i/6*TAU+PI/6;at(960+cos(a)*150,540+sin(a)*150,a);oval(0,0,158,104,dark(i%2?NGOC2:SAN2,.3));oval(-6,-6,144,92,i%2?NGOC2:'#c23552');done()}
  // bánh xe 8 múi quay
  at(966,552,ang);for(let k=0;k<8;k++){const a=k/8*TAU-PI/2;dot(cos(a)*176,sin(a)*176,70,'#2a062080')}done();
  at(960,540,ang);for(let k=0;k<8;k++){const a=k/8*TAU-PI/2,c=k%2?SAN:'#ff8a5c';dot(cos(a)*176,sin(a)*176,72,dark(c,.4));dot(cos(a)*174,sin(a)*174,64,c);dot(cos(a)*170,sin(a)*170,40,dark(c,.35))}done();
  dot(960,540,126,dark(DONG2,.35));dot(958,537,116,DONG);at(960,540,ang);path('M-46-70Q60-92 70 0Q60 92-46 70Q-84 0-46-70Z','#ffd07a');path('M-34-46Q36-60 44 0Q36 60-34 46Q-56 0-34-46Z','#fff0c4');box(62,-13,58,26,'#c98a3a',10);done();
  // vách kênh đứng yên (stator)
  path('M1130 330C1230 250 1350 330 1370 470C1390 620 1330 760 1220 780C1180 740 1250 640 1242 540C1236 440 1170 400 1130 330Z',dark(NGOC2,.35));path('M1144 330C1232 262 1338 336 1356 470C1374 612 1320 744 1224 766C1196 730 1262 640 1254 540C1248 440 1184 396 1144 330Z',NGOC);for(let i=0;i<5;i++)dot(1290+14*sin(i),370+i*82,17,NGOC4);
  // hạt k nhảy vào múi k khi múi đi ngang cửa vào (góc 0), đi hết một vòng rồi ra
  const cua=-.42;for(let k=0;k<16;k++){const vao=k/8+.0,e=v-vao;if(e<-.16||e>1.05)continue;const goc=u=>cua+u*TAU;if(e<0){const q=clamp((e+.16)/.16);pro(lerp(1640,960+cos(cua)*176,inCubic(q)),lerp(250,540+sin(cua)*176,q)-40*sin(q*PI),34)}else if(e<.93){const a=goc(e);pro(960+cos(a)*176,540+sin(a)*176,33)}else{const q=(e-.93)/.12,a=goc(.93);g.save();fade(1-q);pro(960+cos(a)*lerp(176,120,q),540+sin(a)*lerp(176,120,q),33*(1-.7*q));g.restore()}}
  for(let i=0;i<10;i++)pro(1660+rand(i)*210+14*sin(s.t*2+i),90+rand(i+4)*340+14*cos(s.t*2.3+i),26);
  // bộ đếm 1..8
  if(n8>.02&&z<.45){const n=clamp(floor(p1*8-1e-6)+1,1,8),u=clamp((n8+.1)*4)*(1-z);at(330,540,0,outBack(u)||.01);dot(6,10,150,'#2a062099');dot(0,0,146,KEM);dot(0,0,126,VANG);text(0,6,String(p1>0?n:1),190,{c:SAN2,w:900});done()}
  // ba xu mới bật ra
  for(let i=0;i<3;i++){const e=c3-i*.26;if(e<0)continue;const a=[PI*.98,PI*.72,PI*1.24][i],q=outBack(clamp(e/.55)),R=lerp(120,[690,640,640][i],q);burst(960+cos(a)*400,540+sin(a)*400,e,{n:12,r:200,size:15,dur:.5,seed:i,c:[VANG,KEM]});glow(960+cos(a)*R,560+sin(a)*R*.86,250,'#ffd98f',.6);xu(960+cos(a)*R,560+sin(a)*R*.86,.95*clamp(e*5),{look:[.7,0],open:.8,smile:.9,mood:-.2,rot:(1-q)*4,lh:[-120,-100],rh:[120,-100],seed:i+2,t:s.t+i*.3})}
  if(f>0&&f<.9)shock(960,540,f,{r:420,c:VANG,dur:.6,w:18});done();vignette(.35,'#2a0620')},
});

// ==== src/51-duc.js
KZ.film({
'ba-buong'(s){const a=s.hit('One lets go'),b=s.hit('One grabs'),c=s.hit('One squeezes'),za=s.on('One lets go',.5,.25,inOut),zb=s.on('One grabs',.5,.25,inOut),zc=s.on('One squeezes',.5,.25,inOut);
  const q0=max(0,s.t)*.95,kk=a>-.4?floor(max(0,s.at('One lets go')-.4)*.95):0,q=a>-.4?kk+outBack(clamp((a+.4)/.4)):floor(q0)+inOut(clamp(frac(q0)/.45)),A=i=>-PI/2+i*TAU/3,rot=A(0)+q*TAU/3,mo0=kk+1;
  // khoang nào đang mở, chộp, ép ở thời điểm dừng
  const vt=i=>[960+cos(A(i))*300,560+sin(A(i))*300],[O,G,E]=[mo0%3,(mo0+2)%3,(mo0+1)%3],P1=vt(O),P2=vt(G),P3=vt(E);let cx=960,cy=560,k=.98;for(const[z,p]of[[za,P1],[zb,P2],[zc,P3]]){cx=lerp(cx,lerp(960,p[0],.62),z);cy=lerp(cy,lerp(560,p[1],.62),z);k=lerp(k,1.3,z)}
  camera(cx,cy,k,.04*sin(s.t*.8));bg('#3a0f38','#7a1f4a','#b8434a');for(let r=0;r<7;r++)ring(960,560,560+r*120,r%2?'#5e1840':'#8c2a4c',60);for(let i=0;i<24;i++){const t=i/24*TAU+.05*s.t;dot(960+cos(t)*740,560+sin(t)*740,26,SAN4+'55')}glow(960,560,560,'#ffb45e',.5);
  for(let i=0;i<3;i++){const d=((q-i)%3+3)%3,dd=min(d,3-d),mo=clamp(1-dd*1.05),ep=clamp(1-abs(d-2)*1.05),a0=A(i),lac=ep*4*sin(s.t*36),cc=lay(['#22c1a4','#ff7fa8','#7a6cf0'],i);at(960+cos(a0)*(330+18*mo)+lac,560+sin(a0)*(330+18*mo),a0+PI);
    // khoang tròn hai nửa, khe hướng vào trục: há khi nhả, khép khi ép
    const R=232,g0=.10+.62*mo+.22*(1-ep)*(1-mo);dot(8,14,R+12,dark(cc,.55));for(const j of[1,-1]){g.beginPath();g.moveTo(-10,0);g.arc(-10,0,R,j*g0,j*(PI+.02),j<0);g.closePath();fill(j>0?dark(cc,.22):cc);g.save();g.clip();g.beginPath();g.moveTo(-10,0);g.lineTo(-10+cos(j*g0)*R*1.1,sin(j*g0)*R*1.1);pen(dark(cc,.5),44);for(let n=0;n<7;n++)dot(-150+n*48,j*(70+66*(n%2)),19,alpha(lite(cc,.4),.45));g.restore()}
    done();
    // xu trong khoang
    const px=960+cos(a0)*236,py=560+sin(a0)*236;const nh=mo>.6&&d<.9?clamp((a+.05)/.9):0;
    if(ep>.5){xn(px+lac,py+16,62*(1-.12*ep),3,1,.1*sin(s.t*30)*ep,1,1);glow(px,py,150,VANG,.35*ep)}else if(mo>.5){const u=a>-.1?outCubic((a+.1)/1.2):0;xn(px+cos(a0+1.25)*u*380,py+16+sin(a0+1.25)*u*380,64,3,1,u*5,1,1)}else{const u=b>-.2?outBack(clamp((b+.2)/.5)):.0,w=1-u;xn(px+cos(a0+1.2)*w*330,py+16+sin(a0+1.2)*w*330,60,2,0,w*3,1,1);const bx=px+cos(a0-.9)*(70+w*240),by=py+sin(a0-.9)*(70+w*240);dot(bx+3,by+4,21,dark(SAN,.4));dot(bx,by,20,SAN);dot(bx-5,by-6,8,'#ffd0c4')}
    // mặt của từng khoang
    const fx=960+cos(a0)*440,fy=560+sin(a0)*400-14;eyes(fx,fy,30,{gap:2.6,look:[-cos(a0)*.9,-sin(a0)*.9],mood:ep>.5?-1:mo>.5?.3:-.2,shut:ep>.6&&c>0?.9:undefined,seed:i});mouth(fx,fy+56,54,{smile:ep>.5?-.6:.8,open:mo>.5?.7:ep>.5?0:.4})}
  // trục cong lệch tâm
  at(960,560,rot);dot(70,12,104,dark(DONG2,.4));dot(0,10,140,dark(DONG2,.4));path('M-128-60C-60-150 60-150 130-86C196-40 196 40 130 86C60 150-60 150-128 60C-156 20-156-20-128-60Z',DONG2);path('M-112-56C-50-132 56-132 120-76C176-36 176 32 116 68C54 124-54 128-114 52C-138 18-138-20-112-56Z','#ffd07a');path('M-60-40C-20-84 40-84 84-46C116-20 112 10 70 26C20 50-40 40-60 14Z','#fff0c4');dot(0,0,34,'#c98a3a');dot(0,0,18,DONG2);done();
  done();vignette(.42,'#17041f')},
'duc-lai'(s){const w=s.hit('The walls close'),x=s.hit('The axle comes'),v=s.hit('And'),dg=clamp((w+.15)/1.1),tr=clamp((x+.3)/1.5),tt=v>0?clamp(v/.7):0;const rg=x>0?8:w>0?4:0,sh=shake(rg);
  // nhìn từ mắt đồng xu: tay mình ở dưới, hai hạt xỉn của mình lủng lẳng phía trên
  camera(960+sh[0]+18*sin(s.t*2.1)*(1-dg),540+sh[1]+14*abs(sin(s.t*4.2))*(1-dg),lerp(1.24,1.0,clamp(s.t/1.6)),.03*sin(s.t*1.6));
  bg('#2a0a30');glow(960,520,900,'#ff9a5a',.95*(1-.55*dg));
  // lòng khoang: các vòm lùi sâu
  for(let i=0;i<7;i++){const k=1-i*.125,c=mix('#a62c55','#ffb27a',i/7);g.beginPath();g.ellipse(960,540-i*8,1180*k,760*k,0,0,TAU);fill(mix(dark(c,.3),'#2a0a30',dg*.55));g.beginPath();g.ellipse(960,540-i*8,1130*k,716*k,0,0,TAU);fill(mix(c,'#3a0f38',dg*.6));for(let j=0;j<16;j++){const a=j/16*TAU+i*.2;dot(960+cos(a)*1090*k,540-i*8+sin(a)*690*k,24*k,alpha(lite(c,.35),.6*(1-dg*.7)))}}
  // bên kia khe là ánh sáng xưởng; trục vàng quét ngang
  const gap=lerp(620,118,inOut(dg));g.save();g.beginPath();g.rect(960-gap-60,-300,gap*2+120,1700);g.clip();
  {const X=lerp(2300,1010,inOut(tr)),r=s.t*2.4;glow(X-160,520,760,'#ffd98f',.75*tr);g.beginPath();for(let i=0;i<=26;i++){const y=-300+i*66,xx=X+120*sin(y*.0052+r)+30*sin(y*.013-r);i?g.lineTo(xx,y):g.moveTo(xx,y)}g.lineTo(3000,1500);g.lineTo(3000,-300);g.closePath();fill(DONG2);g.beginPath();for(let i=0;i<=26;i++){const y=-300+i*66,xx=X+34+120*sin(y*.0052+r)+30*sin(y*.013-r);i?g.lineTo(xx,y):g.moveTo(xx,y)}g.lineTo(3000,1500);g.lineTo(3000,-300);g.closePath();fill('#ffd07a');for(let j=0;j<9;j++){const y=((j*200+s.t*330)%1800)-300,xx=X+70+120*sin(y*.0052+r);curve(xx,y,xx+260,y+60,xx+900,y-40,'#fff0c4',26)}}g.restore();
  // hai vách ép vào
  for(const d of[-1,1]){const E=y=>960+d*(gap+46*sin(y*.006+d+s.t*.8)+18*sin(y*.017+d*2)),ve=(o,c)=>{g.beginPath();g.moveTo(960+d*2200,-400);for(let i=0;i<=24;i++){const y=-400+i*80;g.lineTo(E(y)+d*o,y)}g.lineTo(960+d*2200,1520);g.closePath();fill(c)};const c=d<0?'#17907f':'#c4456f';ve(-26,mix(dark(c,.55),'#ffd98f',.35*tr));ve(0,mix(dark(c,.2),'#170726',.55*dg));ve(90,mix(c,'#2a0a30',.5*dg));for(let i=0;i<15;i++){const y=-60+i*86;dot(E(y)+d*(170+90*(i%3)),y,40+18*rand(i),alpha(mix(lite(c,.25),'#2a0a30',.55*dg),.7))}}
  // hạt thứ ba lăn tới chỗ của nó
  const bx=lerp(lerp(1500,1010,clamp(s.t/Math.max(1,s.at('The axle comes')))),968,tt),by=lerp(lerp(860,420,smooth(clamp(s.t/Math.max(1,s.at('The axle comes'))))),252,smooth(clamp(tr*.7+tt*.3)));glow(bx,by,230+50*sin(s.t*9),'#ff8a5c',.7);dot(bx+5,by+7,62,dark(SAN,.4));dot(bx,by,60,SAN);dot(bx-8,by-10,44,lite(SAN,.18));shine(bx,by,60,.8);
  if(tt>0)for(let i=0;i<5;i++){const a=rand(floor(s.t*16)+i)*50-25;g.beginPath();g.moveTo(bx,by-60);for(let j=1;j<5;j++)g.lineTo(bx+a*.5+(rand(j+i+floor(s.t*16))-.5)*56,by-60-j*13);pen('#fff6c0',7)}
  // tay mình
  const day_=w>0?1:0;for(const d of[-1,1]){const cl=max(0,sin(s.t*5+(d>0?PI:0)))*(1-day_),X=lerp(960+d*(330-70*cl),960+d*(gap-6),clamp((w+.1)/.4)),Y=lerp(900-90*cl,700+10*sin(s.t*21+d),clamp((w+.1)/.4));limb(960+d*250,1360,X,Y,330,340,-d,'#3a1230',84);limb(960+d*250-6,1350,X-5,Y-6,330,340,-d,'#5b2147',62);dot(X+4,Y+6,72,'#c9b38a');dot(X,Y,68,KEM);for(let i=0;i<3;i++)oval(X+(i-1)*34+d*8,Y-52,19,34,KEM,(i-1)*.25);oval(X-d*52,Y-6,18,32,KEM,d*.9);dot(X-14,Y-18,24,'#fffaf0')}
  // hai hạt xỉn của mình
  const sw=16*sin(s.t*2.6);curve(960,-120,960+sw,-30,970+sw,60,'#4f524c',34);for(const[y,r]of[[-40,92],[108,84]]){dot(972+sw+5,y+8,r,'#4a2f34');dot(972+sw,y,r,'#9a7276');dot(964+sw,y-10,r*.74,'#b08a8c');shine(972+sw,y,r,.5)}
  done();
  // mí mắt của chính mình: chớp lúc đầu, nheo lại khi vách ép
  const ch=max(blink(s.t,1.9),.14+.12*dg+.2*tt+.40*clamp((v-.75)/.3)),k=lerp(0,540,ch);for(const d of[-1,1]){g.beginPath();g.moveTo(-60,540+d*700);g.lineTo(-60,540+d*(430-k*.8));g.quadraticCurveTo(960,540+d*(1010-k*1.84),1980,540+d*(430-k*.8));g.lineTo(1980,540+d*700);g.closePath();fill('#1a0726')}vignette(.5+.3*dg,'#12031c')},
'moi-tinh'(s){const c=s.hit('Click'),b=s.on('Brand new',.45,.5,inOut),l=s.hit('It took'),dap=l>0?outBack(clamp(l/.35)):0;
  if(b<1){const sh=shake(c>=0&&c<.5?22*(1-c*2):0);camera(960+sh[0],520+sh[1],lerp(1.25,1.0,outCubic(clamp(s.t/.6))),-.05);bg('#ff7a4a','#ffb45e','#ffe39a');rays(960,520,{a:.35,c:'#fff6d0',n:22,sp:.06});for(const d of[-1,1])for(let i=0;i<3;i++){const X=960+d*(620+i*170+260*clamp(s.t*2));path(`M${X-120*d} -200C${X-40*d} 200 ${X-170*d} 700 ${X-60*d} 1400H${X+900*d}V-200Z`,lay(d<0?['#17907f','#0f7a72','#0a5a5e']:['#c4456f','#a8325c','#8c2450'],i))}
    burst(960,240,s.t,{n:44,r:900,size:30,dur:1.1});shock(960,240,s.t,{r:900,c:KEM});xu(960,770,3.0,{b:3,sh:1,look:[.1,-.8+.8*clamp(s.t-.5)],smile:1,open:.8,mood:-.2,khoe:3*clamp(s.t*2.4),lh:[-150,-50],rh:[150,-60+20*sin(s.t*9)],rot:.05*sin(s.t*9),seed:2});done()}
  if(b>0){g.save();g.beginPath();g.arc(960,540,1250*b,0,TAU);g.clip();const f=max(0,s.t-s.at('Brand new')),y0=f*900;
    camera(960,lerp(540,600,dap),lerp(1,1.12,dap),.05*(1-dap));bg('#5a1240','#c43a56','#ff9a5c');for(let l_=0;l_<3;l_++)for(let i=0;i<5;i++)for(const d of[-1,1]){const X=960+d*(560+l_*180),Y=((i*420-y0*(.5+l_*.35)*(1-dap))%2100+2100)%2100-420;path(`M${X-70} ${Y}C${X-110} ${Y+140} ${X-30} ${Y+280} ${X-70} ${Y+424}H${X+70}C${X+110} ${Y+280} ${X+30} ${Y+140} ${X+70} ${Y}Z`,lay(['#a62c55','#8c1f4c','#6d1642'],l_))}
    if(dap<1){g.save();fade(1-dap);speedLines({n:26,ang:PI/2,a:.4,sp:-3.4,c:'#fff0c4'});g.restore()}tuaNho(960,-120-f*160,1.1,s.t*6);
    for(let i=0;i<34;i++){const u=frac(rand(i)+s.t*(.5+.3*rand(i+3)));xn(160+rand(i*3)*1600,-120+u*1300,30+24*rand(i+5),3,1,s.t*(3+3*rand(i))*(i%2?1:-1),cos(s.t*5+i),1)}
    // đống xu mới ở cuối chỗ rơi
    const ny=lerp(1500,940,outCubic(clamp((l+.35)/.5)));for(let r=0;r<4;r++)for(let i=0;i<21;i++)xn(-20+i*98+(r%2)*49,ny+r*56+22*sin(i*.7),50,3,1,(rand(i+r*9)-.5)*1.4,1,1);
    const Y=l>0?ny-90-40*abs(sin(min(PI*2,l*7)))*exp(-l*2.4):lerp(380,600,clamp(f/1.2)),nga=l>0?0:.5*sin(s.t*5);xu(960,Y,1.35,{b:3,sh:1,pose:l>0?'sit':'fall',smile:1,open:l>0?.4:.95,mood:-.2,look:l>0?[.4,-.4]:[0,.8],rot:nga,seed:2});
    if(l>0){burst(960,ny-20,l,{n:26,r:460,size:22,grav:240,c:[VANG,DONG,KEM]});if(l>.25)tag(1440,330,'1/100 s',{size:110,p:clamp((l-.25)*3),b:MAN,c:VANG})}
    done();g.restore()}vignette(.3,'#2a0620')},
'que-sang'(s){const j=s.hit('In Japan'),k=s.on('glued a tiny',.7,.3,inOut),an=s.hit('fed it coins'),gn=s.hit('to this axle'),sp=s.hit('watched it spin'),z=s.on('watched it spin',.8,.3,inOut);
  const lab=()=>{camera(lerp(900,1120,s.p*1.6),lerp(560,520,s.p),lerp(1.05,1.3,clamp(s.p*2)));bg('#0b1838','#122a4e','#0d3a52');box(180,60,980,560,'#0a1230',18);clip(()=>g.roundRect(196,76,948,528,12),()=>{g.fillStyle=vgrad(76,604,'#1a1450','#5a2a7a','#e0705a');g.fillRect(196,76,948,528);stars({n:40,a:.7});city(604,{c:'#231a52',n:14,h:300,seed:5,lit:.45})});for(const X of[510,830])box(X,60,16,560,'#1a2f58');box(180,330,980,14,'#1a2f58');
    for(let r=0;r<2;r++){box(1260,150+r*210,700,18,'#1f4468');for(let i=0;i<9;i++){const h=60+50*rand(i+r*9);box(1280+i*72,150+r*210-h,48,h,lay(['#2a7a86','#6b4a9c','#3a5a9c','#a8506a'],i+r),10);box(1290+i*72,150+r*210-h-14,28,16,'#123050',4)}}
    box(-200,830,2400,500,'#0a2038');box(-200,822,2400,26,'#2a5a7a');glow(1130,560,420,'#57ffb0',.35);
    // kính hiển vi
    path('M940 830C940 780 1000 760 1080 760H1300V830Z','#0a1530');path('M1210 780C1330 700 1330 480 1220 400L1170 440C1250 520 1240 660 1150 740Z','#16365a');at(1130,520,-.42);box(-46,-230,92,330,'#1c4670',20);box(-60,-262,120,50,'#0f2c4a',14);box(-34,100,68,60,'#0f2c4a',8);done();box(990,690,260,22,'#2a6a8a',8);glow(1090,688,120,'#57ffb0',.9);box(1040,676,100,12,'#9bffd8',5);
    // hai bóng người
    const bong=(x,y,d,cui,h)=>{at(x,y,0,d*1.9,1.9);path('M-110 260C-120 90-80 10 0 0C80 10 96 110 100 260Z','#060d24');at(4,6,cui);box(-20,-40,40,60,'#060d24',14);oval(0,-88,60,66,'#060d24');if(h)path('M-64-90C-76-170 60-178 66-96C40-120-20-128-64-90Z','#050a1c');else path('M-66-80C-80-180 74-184 70-70C76-20 60 0 44 4C60-60 30-110-66-80Z','#050a1c');curve(52,-112,64,-88,50,-58,'#57ffb0',5);done();limb(70,60,150,190,80,90,-1,'#081230',44);done()};
    bong(780,520,1,.42+.03*sin(s.t),1);bong(1560,540,-1,.2+.04*sin(s.t*1.3),0);if(j>-.2&&k<=0)tag(400,720,'1997',{size:90,p:clamp((j+.2)*2.5),b:'#e0705a'});done()};
  const kinh=()=>{const R=lerp(500,760,z);bg('#04080f');camera(960,540,1);dot(960,540,R+34,'#0f1a2a');clip(()=>g.arc(960,540,R,0,TAU),()=>{g.fillStyle=rgrad(960,540,40,R,'#0d3a34','#06201f','#030d12');g.fillRect(0,-400,1920,1900);for(let i=0;i<70;i++)dot(960+(rand(i)-.5)*1700,540+(rand(i*3)-.5)*1500,2+3*rand(i+7),'#2f8a6a66');
      // các trục nằm trên mặt kính, mỗi trục một sợi sáng
      const n=5,PT=[[960,540,1.5],[600,300,.62],[1370,330,.7],[560,800,.7],[1330,820,.62]];for(let i=0;i<n;i++){const[X,Y,S]=PT[i],Z=lerp(1,1.35,z),xx=960+(X-960)*Z,yy=540+(Y-540)*Z,ch=an>0?max(0,an-.4-i*.25):0,rot=.4+i*1.1+(i===3?.12*sin(s.t*5):-(ch*ch*1.1/(1+ch*.28)))+.05*sin(s.t*9+i);at(xx,yy,0,S*Z);for(let k_=0;k_<6;k_++){const a=k_*TAU/6;dot(cos(a)*44,sin(a)*44,30,k_%2?'#0f5a54':'#5a1f3c')}dot(0,0,34,'#8a5a1c');const dn=1-outCubic(clamp((gn+1.1-i*.12)/1.1));if(gn>0&&gn<.6)burst(0,0,gn,{n:10,r:150,size:12,dur:.6,c:['#b6ffdc','#3dffab']});g.translate(dn*(240+60*i),-dn*(330-i*40));g.rotate(rot+dn*2.2);const L=290;for(const[w,c]of[[46,'#1fff9a22'],[26,'#3dffab66'],[12,'#b6ffdc']]){g.beginPath();g.moveTo(-10,0);for(let q=1;q<=10;q++)g.lineTo(q*L/10,9*sin(q*.8+s.t*6)*q/10*(ch>0?1.8:1));pen(c,w)}done()}
      // xu rải xuống như bụi vàng
      if(an>-.2)for(let i=0;i<46;i++){const u=clamp((an+.2-rand(i)*.9)/1.2);if(u<=0)continue;cham(960+(rand(i*3)-.5)*1200+16*sin(s.t*2+i),540+(rand(i*7)-.5)*900-(1-outCubic(u))*600,10+5*rand(i))}});
    ring(960,540,R+6,'#22384f',20);curve(960-R*.7,540-R*.66,960-R*.3,540-R*.98,960+R*.1,540-R*.96,'#ffffff22',18);done()};
  if(k<1)lab();if(k>0){g.save();g.beginPath();g.arc(lerp(1110,960,k),lerp(500,540,k),max(.01,1300*inCubic(k)+60*clamp(k*8)),0,TAU);g.clip();kinh();g.restore()}vignette(.3,'#02040a')},
});

// ==== src/60-ngay.js
// ===== 6. MỘT NGÀY CỦA BẠN (42–57)
KZ.enter({'lo-xe':{type:'flash',len:.25,c:'#ff5a52'},'bap-chan':{type:'zoom',x:1040,y:640,len:.5},'mot-giay':{type:'push',dir:'left',len:.4},'hat-du-phong':{type:'cut'},'lo-nhanh':{type:'wipe',dir:'left',len:.45},'ma-ra-tong':{type:'push',dir:'up',len:.5},'trai-tim':{type:'fade',len:.4,c:'#fff0cf'},'te-bao-nao':{type:'wipe',dir:'up',len:.5},'dom-dom':{type:'fade',len:.5,c:'#0a1236'},'em-be':{type:'iris',x:960,y:540,len:.6}});
// sợi mảnh (actin): hai dây hạt xoắn; sợi dày (myosin): trụ tím
function dayManh(y,x0,x1,dx=0,r=26){const B=r*1.5;for(let v=0;v<2;v++)for(let l=0;l<2;l++)for(let i=floor((x0-dx)/B)-1;i*B+dx<x1+B;i++){const X=i*B+dx,f=i*.42+l*PI;if((cos(f)<0)!==(v===0))continue;const c=((i%9)+9)%9===0?VANG:(((i+l)%2)+2)%2?SAN:'#ff7d66';dot(X+3,y+sin(f)*r*.62+4,r,dark(c,.4));dot(X,y+sin(f)*r*.62,r*.94,c);dot(X-r*.26,y+sin(f)*r*.62-r*.3,r*.36,lite(c,.4))}}
function dayDay(y,x0,x1,h,c='#5a49c8'){box(x0,y-h/2+8,x1-x0,h,dark(c,.45),h/2);box(x0,y-h/2,x1-x0,h,c,h/2);for(let i=0;i*90<x1-x0;i++)curve(x0+i*90,y-h*.42,x0+i*90+50,y,x0+i*90+10,y+h*.42,lite(c,.18),9)}
// một cánh tay cơ: gốc (x,y) trên sợi dày, bàn tay nắm ở (u,v). s = cỡ
function tayCo(x,y,u,v,s=1,o={}){const {c='#7a6cf0',mo=0,bend=1}=o;const a=limb(x,y,u,v,190*s,190*s,bend,dark(c,.35),62*s);limb(x-4*s,y-4*s,u-4*s,v-4*s,190*s,190*s,bend,c,46*s);dot(x,y,44*s,dark(c,.2));for(let i=0;i<4;i++)oval(a[0]+(i-1.5)*24*s,a[1]-(20+mo*20)*s-(i%2)*4*s,14*s,(30-mo*8)*s,lite(c,.2),(i-1.5)*(.1+mo*.35));dot(a[0],a[1]+8*s,42*s,c);dot(a[0]-10*s,a[1],22*s,lite(c,.22));return a}
// trái tim: gốc giữa thân
function tim(x,y,s,nh=0,o={}){const {mat=1,look=[0,0],lid=0,mood=0,smile=.6,open=0}=o;at(x,y,.06,s*(1+.07*nh),s*(1-.05*nh));path('M-70-230C-90-360 40-420 90-330C130-400 250-380 240-290L190-280C180-330 140-320 130-270V-200Z','#a8274f');path('M-60-230C-70-340 40-380 70-300V-200Z','#ff7d66');path('M-190-190C-240-260-230-330-190-340L-140-320C-160-290-150-240-120-200Z','#3f6fd8');path('M10 330C-150 250-290 100-280-60C-270-210-120-260-10-190C90-270 260-230 280-80C290 90 150 260 10 330Z','#8e1840');path('M0 312C-150 236-276 96-268-60C-258-196-118-244-14-176C80-250 236-216 252-80C262 70 130 240 0 312Z',SAN);g.save();g.clip(P('M0 312C-150 236-276 96-268-60C-258-196-118-244-14-176C80-250 236-216 252-80C262 70 130 240 0 312Z'));oval(150,140,170,260,alpha(SAN2,.45),.5);curve(-20,-180,60,-20,-20,290,SAN2,16);curve(20,-40,120,0,170,90,SAN2,11);curve(-4,70,-90,90,-150,60,SAN2,11);oval(-150,-140,70,34,'#ffb3a4',-.6);g.restore();if(mat){eyes(-20,-30,42,{gap:2.6,look,lid,lidc:'#e0404a',mood});mouth(-14,60,76,{smile,open})}done()}
const nhip=(t,f=1.2)=>{const q=frac(t*f);return exp(-q*9)*1.0+(q>.28?exp(-(q-.28)*11)*.55:0)};
KZ.film({
'lo-xe'(s){const h=s.hit('shouting'),b=s.on('You are late',.45,.3,inOut),x=s.hit('bus is leaving');
  const A=()=>{const sh=shake(s.t>s.at('the whole market')?8:0);camera(960+sh[0],560+sh[1],lerp(1.0,1.22,clamp(s.p*2)),.03*sin(s.t*5));bg('#5a0f2e','#b8283f','#ff7a4a');rays(960,300,{a:.25,c:'#ffd04d',n:10,sp:.35});phoXa(500,640,{c1:'#8c1f4c',c2:'#6d1642'});for(let i=0;i<3;i++){const X=330+i*630;line(X,-60,X,90,MAN2,12);glow(X,130,260+80*sin(s.t*12+i),'#ff2f3f',.7);box(X-46,86,92,70,'#ff2f3f',26);box(X-34,94,30,50,'#ffb3a4',12)}
    for(let r=0;r<3;r++)for(let i=0;i<8;i++){const X=60+i*270+(r%2)*120,Y=760+r*190+20*abs(sin(s.t*9+i*2+r))+(1-outBack(clamp((s.t-s.at('the whole market')+.1-.05*((i*3+r)%7))/.45)))*620,g0=r+i;if(r===2&&abs(X-960)<200)continue;dan(g0,X,Y,1.15+r*.28,{look:[(960-X)/900,.2],open:.75+.25*sin(s.t*14+g0),mood:-.8,lh:[-70,-215+14*sin(s.t*13+i)],rh:[74,-205+14*sin(s.t*11+i)]});if(r===1&&i%2===0){at(X+74*1.4,Y-250,-.4+.1*sin(s.t*12));path('M-10-16L80-50V50L-10 16Z',VANG);oval(80,0,16,50,DONG2);for(let k=0;k<3;k++)ring(90,0,40+k*30+20*frac(s.t*3),'#fff0c4',7,-.6,.6);done()}}
    {const so=s.t>s.at('the whole market')+.2;tyThe(960,430,.62,{mo:.3});path('M880 690C880 560 1040 560 1040 690Z',VANG);xu(960,840,1.5,{look:so?[.9*sin(s.t*6),-.4]:[.3,-.1],open:so?.9:.25*abs(sin(s.t*7)),mood:so?1:0,smile:so?-.2:.9,lh:so?[-150,-60]:undefined,rh:so?[150,-60]:[132,-80+14*sin(s.t*8)],rot:so?.06*sin(s.t*17):0,pose:so?'stand':'run',seed:4})};done()};
  const B=()=>{const v=max(0,s.t-s.at('You are late')+.3),dx=v*520;camera(960,540,1.04,-.02);bg('#5cc7d8','#ffe1ab','#ffb380');sun(420,330,90);clouds(4,{y0:70,y1:240,s:.9});city(720,{c:'#e08a72',n:11,h:420,seed:7,dx:(dx*.3)%175,lit:.4,win:'#fff0c4'});for(let i=0;i<9;i++){const X=((i*270-dx*.75)%2430+2430)%2430-250;tree(X,770,.62,{c:i%2?'#23a77c':'#f2784f',seed:i})}box(-200,770,2400,50,'#f0c79a');box(-200,812,2400,500,'#4a3560');for(let i=0;i<10;i++){const X=((i*260-dx*1.5)%2600+2600)%2600-300;box(X,950,150,18,'#ffe1ab',8)}
    const d=x>0?x*x*210:0;xeBuyt(1330+d+30*v,890,1.02,{trong:(i,X,Y)=>{if(i!==4&&i!==1){dot(X-6,Y-76,36,lay(['#2a1746','#7a2d4d','#1c123b'],i));dot(X+4,Y-62,29,lay(['#ffb27d','#8b5148','#f39a72'],i));box(X-34,Y-34,68,60,lay([NGOC,'#ffb03a','#7a6cf0'],i),24)}}});for(let i=0;i<4;i++)puff(720+d,860,frac(s.t*1.3+i/4)*1.2,{n:5,r:110,c:'#e8d5e8',seed:i});
    ban(lerp(300,430,s.p),1010,1.75,{pose:'run',look:[.9,0],open:.8,mood:.9,sp:2.3,lean:.14,rh:[92,-120+14*sin(s.t*14)]});for(let i=0;i<4;i++){const u=frac(s.t*1.8+i/4);giot(300-u*140,640+u*120-60*sin(u*PI),13*(1-u*.5),{mat:0,rot:1})}speedLines({n:14,a:.28,sp:-2.6});box(-200,1062,2400,60,'#33234a');done()};
  if(b<1)A();if(b>0){clip(()=>{const X=lerp(2100,-300,b);g.moveTo(X+160,-60);g.lineTo(2200,-60);g.lineTo(2200,1200);g.lineTo(X-160,1200);g.closePath()},B)}vignette(.26,'#2a0620')},
'bap-chan'(s){const r=s.hit('pulling on ropes'),bay=outCubic(clamp(s.t/1.6)),q0=max(0,s.t-.4)*1.05,cu=floor(q0)+inOut(clamp(frac(q0)/.42)),VY=lerp(300,430,bay);
  camera(960,540,lerp(1.35,1,bay),lerp(-.22,0,bay)+.015*sin(s.t));bg('#ffb27a','#d9485a','#6d1434');glow(960,VY,620,'#fff0c4',.95);const P3=(x,y,z)=>[960+x/z,VY+y/z],gan=2.1-1.35*bay;
  // vách hai bên hun hút
  for(let k=9;k>=0;k--){const z=.5*pow(1.42,k)+gan*.3;for(const d of[-1,1]){const p=P3(d*1500,-1500,z),q=P3(d*1500,1500,z),w=120/z;box(p[0]-w/2,p[1],w,q[1]-p[1],mix('#5a0f34','#ffb27a',clamp(k/9.5)),w*.3)}}
  // hai tầng chèo: tầng dưới tay vươn lên, tầng trên tay thõng xuống; dây chạy về phía ta
  const LAN=[-3,3,-2,2,-1,1,0],zN=k=>.62*pow(1.24,k);
  for(let k=13;k>=0;k--){const z=zN(k)+gan*.35,z2=zN(k+1)+gan*.35,mo=clamp(k/14);
    for(const tang of[1,-1])for(const l of LAN){const X=l*560+(tang<0?280:0),yD=tang>0?640:-760,yM=tang>0?250:-360,a=P3(X,yD,z),b=P3(X,yD,z2),m=P3(X,yM,z),n=P3(X,yM,z2);if(a[0]<-260||a[0]>2180)continue;
      const w=150/z,w2=150/z2,c=mix('#5a49c8','#ff9a7a',mo*.75);poly([[a[0]-w/2,a[1]],[a[0]+w/2,a[1]],[b[0]+w2/2,b[1]],[b[0]-w2/2,b[1]]],k%2?c:lite(c,.1));poly([[a[0]-w/2,a[1]],[a[0]+w/2,a[1]],[a[0]+w/2,a[1]+tang*w*.5],[a[0]-w/2,a[1]+tang*w*.5]],dark(c,.3));
      // dây: vài hạt giữa hai mốc sâu, trôi theo nhịp kéo
      for(let h=2;h>=0;h--){const zz=lerp(z,z2,(h+1-frac(cu*3))/3),p=P3(X,yM,zz),R=46/zz,cc=mix((h+k)%2?'#ff5a52':'#ff8a72','#ffc79a',mo*.7);dot(p[0]+R*.1,p[1]+R*.14,R,dark(cc,.35));dot(p[0],p[1],R*.95,cc);dot(p[0]-R*.28,p[1]-R*.3,R*.32,lite(cc,.5))}
      // tay
      const pu=clamp(sin((q0+k*.13+l*.21)*TAU*.5)**2),tx=X-70+150*pu,u=P3(tx,yM+tang*40,z),L=abs(m[1]-a[1])*.62+30/z,cT=mix(lay(['#8b7cf5','#7a6cf0','#9b8cff'],k+l+3),'#ffb08a',mo*.7);limb(a[0],a[1],u[0],u[1],L,L,tang,dark(cT,.3),62/z);limb(a[0]-3/z,a[1],u[0]-3/z,u[1],L,L,tang,cT,46/z);for(let f=0;f<3;f++)oval(u[0]+(f-1)*24/z,u[1]-tang*22/z,13/z,28/z,lite(cT,.22));dot(u[0],u[1],34/z,cT);if(pu>.75)cham(a[0],a[1]-tang*30/z,20/z)}}
  for(let i=0;i<22;i++){const u=pow(frac(rand(i)+s.t*.4),2.2),a=rand(i*3)*TAU;cham(960+cos(a)*1100*u,VY+sin(a)*800*u,3+18*u)}
  done();if(s.t<1.2)speedLines({n:22,ang:PI/2,a:.4*(1.2-s.t),sp:-3});vignette(.42,'#2a0414')},
'mot-keo'(s){const c=s.hit('one coin'),p=s.hit('one pull'),z=s.on('Far too small',.9,.2,inOut),n=s.hit('never pull alone'),k=p>0?inOut(clamp(p/.5)):0,rung=p>0&&p<.35?8:0,sh=shake(rung);
  camera(lerp(1000,960,z)+sh[0],lerp(520,540,z)+sh[1],lerp(1.06,1,z),lerp(-.05,0,z));bg('#5a0f34','#a62c4c','#ff8a5c');for(let i=0;i<8;i++)curve(-300,60+i*150,900,-10+i*150,2200,90+i*150,'#ffffff0c',50);for(let i=0;i<14;i++)cham(frac(rand(i)+s.t*.03)*2000,rand(i*3)*1000,7);
  if(z<1){g.save();fade(1-z);const dx=k*190;for(let i=0;i<5;i++){const X=1250+i*330;tayCo(X,980,X-120,390,1.0,{c:'#4a2a78'})}dayManh(300,-500,2600,-dx,46);
    // vai nó ở tiền cảnh, ta nhìn từ sau lưng
    const hx=lerp(1330,1140,k),hy=356;limb(330,980,hx,hy,560,540,1,'#33247a',190);limb(318,966,hx-10,hy-10,560,540,1,'#7a6cf0',150);for(let i=0;i<5;i++)dot(430+i*70,760-i*62,26,'#9b8cff66');
    // túi đựng xu ở cổ tay
    const cx=hx-190,cy=hy+230;dot(cx,cy,136,'#2a1a66');const u=clamp((c+.55)/.6);if(u>0)xu(lerp(1900,cx,outCubic(u)),lerp(1000,cy+6,outCubic(u))-260*sin(u*PI),1.02*(1-.0*k),{b:k>.4?2:3,sh:1-.9*k,chan:0,tay:u<1?1:0,look:[.4,-.8],open:p>-.1&&p<.6?.9:.1,mood:.6,rot:(1-u)*5,smile:.3,seed:3});ring(cx,cy,136,'#8b7cf5',22,.5,PI*2-.9);
    for(let i=0;i<4;i++){oval(hx-70+i*48,hy-86-6*(i%2),28,66,'#33247a',(i-1.5)*.08);oval(hx-75+i*48,hy-94-6*(i%2),24,60,'#9b8cff',(i-1.5)*.08)}dot(hx,hy+16,88,'#7a6cf0');dot(hx-22,hy-4,44,'#9b8cff');
    path('M-300 1300V900C-200 700 60 640 260 760C430 860 470 1060 460 1300Z','#2a1a66');path('M-300 1300V930C-190 740 50 690 230 800C390 890 420 1070 410 1300Z','#5a49c8');at(90,700,-.1);oval(0,0,150,160,'#33247a');oval(-6,-8,138,148,'#7a6cf0');oval(-50,-70,50,26,'#b6acff',-.5);path('M120-30q50-10 40 40q-10 26-44 14z','#7a6cf0');done();
    if(p>0){for(let i=0;i<3;i++)curve(hx+150+i*70,150-20*i,hx+110+i*70,230,hx+150+i*70,300,alpha(KEM,.8*clamp(1-p)),9);burst(cx,cy-120,p,{n:14,r:220,size:16,dur:.5})}g.restore()}
  if(z>0){g.save();fade(z);const T2=s.t-s.at('Far too small'),b=n>-.4?1:0,f=n>-.4?max(0,n+.4)*1.25:0,q=floor(f)+inOut(clamp(frac(f)/.45));for(let r=0;r<2;r++){const Y=300+r*470,dir=r?1:-1;dayDay(Y+190,-300,2300,74);dayManh(Y,-300,2300,dir*q*96,32);for(let i=0;i<13;i++){const X=-40+i*166,le=b?frac(f):frac(T2*.5+rand(i+r*5)),pu=le<.45?inOut(le/.45):1-inOut((le-.45)/.55);tayCo(X,Y+176,X-dir*60+dir*lerp(-30,66,pu),Y+38,.62,{c:lay(['#7a6cf0','#8b7cf5'],i),bend:-dir,mo:le>.5&&le<.9?1:0});if(le<.5)cham(X+4,Y+150,18)}}g.restore()}
  done();vignette(.38,'#2a0414')},
'buong-tay'(s){const h=s.hit('to hold on'),l=s.hit('to let go'),m=l>-.12?outBack(clamp((l+.12)/.35)):0,z=s.on('It needs me',.6,.3,inOut),roi=l>.25?clamp((l-.25)/.8):0;const gx=1-s.on('The arm does not',1.0,.2,inOut);camera(lerp(lerp(960,1010,z),1040,gx),lerp(lerp(560,470,z),330,gx),lerp(lerp(1.0,1.22,z),1.95,gx),lerp(lerp(.10,.04,z),-.05,gx));
  // nhìn từ dưới lên: sợi dây chạy chéo trên đầu
  bg('#ff9a5c','#c43a56','#4a1040');rays(1000,-200,{a:.16,c:'#ffe2a0',n:18});for(let i=0;i<5;i++){at(200+i*420,-120,.25);box(-26,-300,52,900,'#a62c55',26);done()}at(960,250,-.10);dayManh(0,-900,1000,0,64);done();
  // cánh tay to đùng bám cứng
  const X=1030,Y=300+roi*330+40*sin(roi*PI*2)*(1-roi),do_=1-m;limb(1560,1500,X+60,Y+150,700,640,-1,'#33247a',230);limb(1546,1490,X+48,Y+140,700,640,-1,mix('#7a6cf0','#d8456a',.55*do_),186);
  at(X,Y,roi*.5);dot(14,96,206,'#33247a');dot(0,84,196,mix('#7a6cf0','#ff5a52',.6*do_));dot(-50,30,96,mix('#9b8cff','#ff8a72',.6*do_));
  for(let i=0;i<4;i++){const o=clamp(m*1.5-i*.16),a=(i-1.5)*(.12+.34*o);at(-120+i*82,-26,a);box(-40,-150-60*o,86,200+50*o,'#33247a',42);box(-44,-158-60*o,78,196+50*o,mix('#9b8cff','#ff7466',.6*do_),39);if(o<.5)box(-34,-158,56,40,'#ffffff33',18);done()}
  const run=do_*4*sin(s.t*38);eyes(run,70,42,{gap:2.7,look:m>.5?[-.6,.4]:[-.5,.8],mood:m>.5?.2:-1,shut:m<.3&&l<-.6?.55:undefined,lid:m>.5?.3:0,lidc:'#6a5ce0'});if(m<.5){box(-52+run,140,104,34,MAN2,14);for(let i=0;i<5;i++)box(-46+i*20+run,144,16,26,KEM,4)}else mouth(0,150,80,{open:.5,smile:.9});
  for(let i=0;i<4;i++){const u=frac(s.t*.9+i/4);if(m<.5)giot((i%2?210:-220),-40+u*300,20*(1-u*.4),{mat:0})}done();
  if(l>0)burst(X-40,200,l,{n:18,r:360,size:18,dur:.7,c:[KEM,VANG]});
  // đồng xu: nhún vai trước, rồi rướn lên chạm
  const v=clamp((l+.6)/.5),cx=lerp(430,590,v),cy=lerp(820,640,outCubic(v))-(l>0?30*sin(min(PI,l*5)):0);oval(cx,cy+250,190,34,'#2a0a30');path(`M${cx-170} ${cy+244}H${cx+170}L${cx+120} 1400H${cx-120}Z`,'#5a1240');xu(cx,cy,1.35,{look:v>.2?[.9,-.7]:[.2,-.1],smile:h>-.6&&h<.6?-.2:.8,mood:h>-.6&&h<.6?.6:0,open:l>-.6&&l<.4?.6:.25*abs(sin(s.t*7)),lh:v<.2?[-150,-24]:[-126,40],rh:v<.2?[150,-24]:[lerp(130,190,v),lerp(-20,-86,v)],rot:v*.12,seed:6});
  done();vignette(.36,'#2a0620')},
});

// ==== src/61-ngay.js
// giày chạy nhìn từ mặt đường, mũi hướng về ta
function giayTo(x,y,s,o={}){const {c=SAN,de=0}=o;at(x,y,0,s);if(de>.25){const k=clamp(de);path('M-150 10C-170-150-120-250 0-250C120-250 170-150 150 10C120 60-120 60-150 10Z',MAN2);path('M-128 0C-146-140-100-226 0-226C100-226 146-140 128 0C100 40-100 40-128 0Z','#ff9a6a');for(let i=0;i<6;i++){g.beginPath();for(let k=0;k<=8;k++){const X=-96+k*24,Y=-190+i*36+(k%2)*16;k?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#c2561c',11)}}else{path('M-160 0C-190-120-120-240 0-250C120-240 190-120 160 0Z',dark(c,.25));path('M-152-6C-176-120-116-228-6-238C100-230 160-120 140-6Z',c);path('M-60-226C-40-150 40-150 60-226L46-300H-46Z',KEM);for(let i=0;i<3;i++)line(-48+i*4,-206+i*34,48-i*4,-206+i*34,'#ffffff',12);box(-172,-34,344,48,'#fff6e4',24);box(-172,-6,344,22,'#d9c3b0',11)}done()}
KZ.film({
'mot-giay'(s){const l=s.hit('The coins lying'),m=s.hit('about one second'),z=s.on('The coins lying',.6,.2,inOut),u=s.t*2.6,sh=shake(5+10*exp(-frac(u)*6));
  camera(960+sh[0],540+sh[1],1.02,.03*sin(s.t*TAU*1.3));bg('#4bb8d8','#ffd9a0','#ff9f7a');rays(960,620,{a:.2,c:'#fff3c8',n:16});for(const d of[-1,1])for(let i=0;i<4;i++){const q=frac(i/4+s.t*.5),w=60+520*q*q,x=960+d*(180+1500*q*q),h=300+1500*q*q;box(x-w/2,650-h,w,h+80,lay(['#e08a72','#c4607c','#f2a07a','#a8486a'],i),14);for(let r=0;r<5;r++)for(let k=0;k<2;k++)box(x-w*.32+k*w*.36,650-h+h*.1+r*h*.17,w*.24,h*.09,'#ffe1ab',6)}
  poly([[900,640],[1020,640],[2900,1300],[-980,1300]],'#4a3560');for(let i=0;i<6;i++){const q=frac(i/6+s.t*1.4),y=640+440*q*q,w=6+60*q*q;poly([[960-w/2,y],[960+w/2,y],[960+w*.8,y+90*q*q+3],[960-w*.8,y+90*q*q+3]],'#ffe1ab')}
  // người chạy lao vào ống kính, nhìn từ sát mặt đường
  const X=960,co=[0,1].map(i=>{const q=frac(u/2+i*.5);return q});const F=(i)=>{const q=co[i],d=i?1:-1;if(q<.5){const k=q/.5;return[X+d*lerp(120,250,k),lerp(860,1090,k),lerp(.75,1.5,k),0]}const k=(q-.5)/.5;return[X+d*lerp(250,120,k),lerp(1090,860,k)-330*sin(k*PI),lerp(1.5,.75,k)*(1+.25*sin(k*PI)),sin(k*PI)]};
  const by=360+16*abs(sin(u*PI));const ve=[0,1].sort((a,b)=>F(a)[2]-F(b)[2]);for(const i of ve){const f=F(i),d=i?1:-1;limb(X+d*70,by+120,f[0],f[1]-210*f[2],250,280,d*(f[3]>.2?1:.6),i?'#2c2260':'#3a2e7c',130)}
  path(`M${X-150} ${by+170}C${X-190} ${by-90} ${X-120} ${by-190} ${X} ${by-196}C${X+120} ${by-190} ${X+190} ${by-90} ${X+150} ${by+170}Q${X} ${by+210} ${X-150} ${by+170}Z`,'#7a6cf0');const w=sin(u*PI);for(const d of[-1,1]){limb(X+d*140,by-110,X+d*(230-60*w*d),by-20-120*max(0,w*d),130,120,d,'#5e50d0',64);dot(X+d*(230-60*w*d),by-20-120*max(0,w*d),40,'#ffd0a1')}
  dot(X-34,by-352,40,'#7a2d4d');oval(X,by-280,98,96,'#7a2d4d');oval(X,by-262,86,82,'#ffd0a1');path(`M${X-90} ${by-270}C${X-60} ${by-370} ${X+60} ${by-370} ${X+90} ${by-270}C${X+40} ${by-320} ${X-40} ${by-320} ${X-90} ${by-270}Z`,'#7a2d4d');eyes(X,by-262,16,{gap:3.2,look:[0,.2],mood:-.7});mouth(X,by-216,40,{open:.6,smile:.2});
  for(const i of ve){const f=F(i);if(f[3]<.1)softShadow(f[0],f[1]+10,190*f[2],30*f[2],.5);giayTo(f[0],f[1],f[2],{de:f[3]>.35?1:0,c:i?SAN2:SAN});if(f[3]===0&&co[i]>.40)puff(f[0],f[1],(co[i]-.40)*2,{n:7,r:160,c:'#d9c3d0',dur:.5})}
  done();
  // ống kính nhìn vào bắp chân: khay xu cạn vèo
  if(z>0){const R=270*outBack(z),cx=1500,cy=470,con=m>-.55?1-clamp((m+.55)/1.0):1;line(1130,760,cx-R*.7,cy+R*.6,KEM,12);dot(1130,760,24,KEM);dot(cx+10,cy+16,R+26,'#1a072855');dot(cx,cy,R+22,MAN);clip(()=>g.arc(cx,cy,max(1,R),0,TAU),()=>{box(cx-320,cy-320,640,640,'#8c1f40');for(let i=0;i<6;i++)box(cx-320,cy-300+i*110,640,56,i%2?'#a62c4c':'#b93a50');box(cx-230,cy-20,460,180,SAN3,26);box(cx-214,cy-6,428,150,'#4a0c2e',20);for(let i=0;i<21;i++){const v=(i+.5)/21;if(v>con)continue;xn(cx-180+(i%7)*60,cy+118-floor(i/7)*46,30,3,1,(rand(i)-.5)*.8,1,1)}for(let i=0;i<7;i++){const q=(1-con)*21-i*3;if(q>0&&q<5&&con>0)xn(cx-180+i*60,cy+60-q*70,30,q>2?2:3,q>2?0:1,q*2,1,1)}if(con<=0){xu(cx,cy+34,.72,{b:2,sh:0,look:[0,.7],mood:1,smile:-.5,chan:0})}});ring(cx,cy,R+4,'#ffffff33',10);ring(cx,cy,R+22,VANG,24,-PI/2,-PI/2+TAU*max(.001,con))}
  speedLines({n:12,a:.22,ang:PI/2,sp:2});vignette(.26,'#2a0a35')},
'hat-du-phong'(s){const h=s.hit('spare beads'),t10=s.hit('around ten'),v=s.p;const gi=s.on('with spare beads',.8,.3,inOut)*(1-s.on('around ten',.7,.75,inOut));camera(960+20*sin(s.t*7),lerp(540,760,gi)+12*abs(sin(s.t*7)),lerp(lerp(1.0,1.06,v),1.95,gi),.02*sin(s.t*3.5)-.06*gi);bg('#5a0f34','#a62c4c','#ff9a6a');glow(960,420,560,'#ffe1ab',.8);
  // hành lang giữa các sợi cơ, lùi về sau khi máy chạy giật lùi
  for(let k=9;k>=0;k--){const q=frac(1-(k/10)+0-s.t*.16+10),z=.14+1.9*q*q;}
  for(let i=0;i<9;i++){const q=pow(1-frac(i/9+s.t*.28),2);for(const d of[-1,1]){const X=960+d*(150+1050*q),w=30+190*q;g.save();fade(clamp((1-q)*6));box(X-w/2,-100,w,1300,mix('#ffb08a',i%2?'#7a1a48':'#8c2450',clamp(q*2)),w/2);box(X-w/2,-100,w*.4,1300,mix('#ffd0a8',i%2?'#a62c55':'#b93458',clamp(q*2)),w/4);g.restore()}}
  poly([[860,560],[1060,560],[2700,1300],[-780,1300]],'#7c1641');for(let i=0;i<8;i++){const q=pow(1-frac(i/8+s.t*.56),2),y=560+520*q;line(860-1640*q*.9,y,1060+1640*q*.9,y,'#a83e5e',2+14*q)}
  // xu xỉn hai bên đường, được ném hạt thì sáng lên
  for(let i=0;i<8;i++){const pp=frac(i/8+s.t*.2),q=pow(1-pp,2),d=i%2?1:-1,sang=pp>.12&&pp<.62&&h>-.6?1:0;if(q>.72)continue;const X=960+d*(230+900*q),Y=600+330*q,S=.24+.95*q;xu(X,Y,S,{b:sang?3:2,sh:sang?1:0,look:[-d*.8,-.1],open:sang?.8:.2,smile:sang?1:-.3,mood:sang?-.2:.8,lh:[-130,-90],rh:[130,-90],seed:i});if(sang&&pp<.2)burst(X,Y-150*S,(pp-.12)*5,{n:10,r:160*S,size:14,dur:.4,c:[VANG,KEM]})}
  // anh phụ việc ôm giỏ hạt chạy về phía ta
  const cx=960+30*sin(s.t*5),cy=1010-26*abs(sin(s.t*9)),con=lerp(1,.25,clamp((s.t-.8)/(s.d-1)));dan(5,cx,cy,2.35,{k:3,c:'#ffb03a',di:1,look:[sin(s.t*4.5)*.8,-.1],open:.6,smile:1,lh:[-70,-56],rh:sin(s.t*9)>0?[120,-170]:[70,-56],mu(y){path(`M-52 ${y-22}Q0 ${y-50} 52 ${y-22}L52 ${y-4}Q0 ${y-30}-52 ${y-4}Z`,SAN);path(`M46 ${y-16}l44-14l-6 22l12 20l-48-10z`,SAN2)}});
  at(cx,cy-150,.03*sin(s.t*9));path('M-190-20H190L140 130H-140Z',DONG2);path('M-190-26H180L132 116H-140Z','#d9793a');for(let i=0;i<4;i++)line(-170+i*8,10+i*28,166-i*10,10+i*28,DONG2,8);for(let i=0;i<22;i++){const u=i/22;if(u>con)continue;const X=-150+(i%8)*43+(floor(i/8)%2)*20,Y=-34-floor(i/8)*40;dot(X+3,Y+4,30,dark(SAN,.4));dot(X,Y,29,SAN);dot(X-8,Y-9,11,'#ffd0c4')}box(-204,-40,408,30,'#ffb873',15);done();
  for(let i=0;i<5;i++){const u=frac(s.t*1.1+i/5),d=i%2?1:-1,X=lerp(cx+d*120,960+d*820,u),Y=lerp(cy-300,560,u)-330*sin(u*PI),R=26+22*u;dot(X+3,Y+4,R,dark(SAN,.4));dot(X,Y,R*.96,SAN);dot(X-R*.28,Y-R*.3,R*.36,'#ffd0c4')}
  done();if(t10>-.2)tag(1560,170,'≈ 10 s',{size:92,p:clamp((t10+.2)*2.6),b:MAN,c:VANG});vignette(.34,'#2a0414')},
'lo-nhanh'(s){const w=s.hit('opens right'),c=s.hit('It splits'),o=s.hit('needs no oxygen'),f=s.hit('only a few'),mo=outBack(clamp((s.t-.15)/.7)),z1=s.on('It splits',.6,.3,inOut),z2=s.on('needs no oxygen',.6,.25,inOut),z3=s.on('makes only',.7,.2,inOut);
  camera(lerp(lerp(lerp(960,800,z1),1330,z2),960,z3),lerp(lerp(lerp(560,700,z1),610,z2),590,z3),lerp(lerp(lerp(1.0,1.75,z1),1.55,z2),1.08,z3),lerp(-.03,.02,z2));
  bg('#0f4f66','#2aa39a','#ffd39a');phoXa(300,780,{c1:'#ef9f7a',c2:'#1f8f90'});day(-100,60,2100,30,170,MAN2,8,11);datCho(840,{c:'#a85a5e',c2:'#5a1f3a'});for(let i=0;i<4;i++)xu(frac(i/4+s.t*.09)*2300-180,760,.62,{b:2,sh:0,pose:'run',look:[.9,.1],mood:.8,seed:i,t:s.t+i*.4});
  // quầy bung ra từ cái hộp
  at(960,1000,0,1,max(.02,mo));mai(0,-760,1180,130,'#ffb03a',SAN2,11,60);for(const d of[-1,1])box(d*520-13,-700,26,700,MAN2,8);box(-560,-250,1120,250,DONG2,18);box(-560,-250,1120,44,'#d9793a',16);for(let i=0;i<6;i++)box(-520+i*178,-180,150,120,'#8a3516',14);done();
  if(mo>.9){// lò lửa bên phải
    at(1330,752,0);path('M-150 0C-160-150-110-230 0-236C110-230 160-150 150 0Z',MAN);path('M-138-6C-148-146-100-216-6-222C92-216 140-146 128-6Z','#5b2147');path('M-86 0C-90-100-60-150 0-152C60-150 90-100 86 0Z','#2a0a1c');glow(0,-50,190,'#ff8a2a',.8);for(let i=0;i<3;i++)flame(-46+i*46,0,.8+.1*(i%2),{seed:i*2});box(-34,-330,60,110,MAN,10);smoke(0,-330,{n:8,h:240,w:36,c:'#8a6a8e'});done();
    // bình ô-xy bị gạt ra: dấu gạch trên đôi bóng đỏ
    if(o>-.4){const u=outBack(clamp((o+.4)/.4));at(1560,470,.08*sin(s.t*3),u);dot(6,10,104,'#1a072855');dot(0,0,100,KEM);for(const d of[-1,1]){dot(d*30,0,36,'#ff4a4a');dot(d*30-8,-10,13,'#ffb3a4')}ring(0,0,92,SAN2,20);line(-64,-64,64,64,SAN2,20);done()}
    // đầu bếp và khối đường sáu cạnh
    const ch=c>-.5?(c<.02?lerp(0,-1,clamp((c+.5)/.35))+(c>-.12?clamp((c+.12)/.14)*1.9:0):.9):-.5+.2*sin(s.t*6);dan(1,640,900,1.9,{k:0,c:'#7a6cf0',look:[.8,.4],mood:c>-.5&&c<.2?-1:-.1,open:c>0&&c<.6?.8:.15,lh:[-70,-60],tay:0,mu(y){path(`M-44 ${y-30}C-90 ${y-110} -30 ${y-140} 0 ${y-116}C40 ${y-146} 96 ${y-100} 48 ${y-30}Z`,KEM);box(-48,y-44,98,24,'#ffffff',8)}});box(400,750,1120,250,DONG2,18);for(let i=0;i<6;i++)box(440+i*178,820,150,120,'#8a3516',14);box(370,742,1180,40,'#ffb873',12);
    box(690,716,300,40,'#8a3516',12);const nu=c>0?clamp(c/.3):0,lg=(d)=>{at(840+d*(nu*70),666,d*nu*.35);g.save();g.beginPath();g.rect(d<0?-120:0,-140,120,280);g.clip();const H6=r=>Array.from({length:6},(_,i)=>[cos(i*PI/3)*r,sin(i*PI/3)*r]);poly(H6(86),'#c9dfe8');poly(H6(76),'#ffffff');poly([[0,0],[76,0],[38,66]],'#dcebf2');poly([[0,0],[-38,-66],[38,-66]],'#f3fbff');g.restore();done()};lg(-1);lg(1);if(nu<=0){eyes(840,656,12,{gap:2.6,look:[-.4,-1],mood:1});mouth(840,686,20,{smile:-.4,open:.3})}
    {const hx=790+40*min(0,ch),hy=590+ch*70;limb(700,640,hx,hy,120,120,-1,'#5a49c8',40);at(hx,hy,-.5+.5*clamp(ch));box(-14,-26,28,70,DONG2,8);path('M-20-30H190V60Q90 80-20 40Z','#c9d3df');path('M-20-30H190V-6H-20Z','#eef4fa');done();dot(hx,hy+8,28,'#8b7cf5')}
    if(c>0){burst(840,650,c,{n:26,r:420,size:20,c:['#ffffff','#dcebf2',KEM],grav:260});shock(840,650,c,{r:300,c:'#ffffff',dur:.5})}
    // chỉ hai đồng xu nảy ra khỏi lò
    for(let i=0;i<2;i++){const e=(c-1.1)-i*.45;if(e<0)continue;const u=clamp(e/.7);xn(lerp(1330,1080+i*90,u),lerp(690,716,u)-230*sin(u*PI),44,3,1,(1-u)*7,1,1)}}
  // hàng khách chờ nhìn đúng hai đồng
  if(z3>0)for(let i=0;i<6;i++){const X=230+i*300;if(i===3)continue;dan(i+1,X,1190+(1-outBack(z3))*300,1.35,{look:[(1120-X)/900,-.8],mood:.9,open:f>0&&f<1.2?.5:.05,smile:-.4})}
  done();vignette(.28,'#1a0a28')},
'tho-doc'(s){const h=s.hit('your heart races'),e=s.on('every wheel spins',.7,.35,inOut),p=clamp(s.t<s.at('So you breathe')-.2?.0:(s.t-s.at('So you breathe')+.2)/Math.max(.8,s.at('your heart races')+.35-s.at('So you breathe'))),toc=1+1.6*s.p;
  // nền: xưởng đúc thức giấc trước khi chia khung
  const xuong=(cx,k=1)=>{bg('#4a1040','#b83a50','#ffa05c');glow(cx,300,700,'#ffd98f',.6);for(let r=0;r<2;r++){const Y=190+r*500;mang(Y,58,{r:21,x0:-200,x1:2100,c:SAN,c2:SAN2});for(let i=0;i<7;i++){const X=60+i*300+(r%2)*150;tuaNho(X,Y,.6,s.t*(1.2+5*s.p+5*e)+i*.4+r);if(e>.3)for(let j=0;j<2;j++){const u=frac(s.t*1.4+i*.27+j*.5);cham(X+(j?1:-1)*(30+60*u),Y+300+240*u*u,15)}}for(let i=0;i<16;i++)pro(frac(rand(i+r*20)+s.t*.02)*2000,Y-90-60*rand(i+3)+8*sin(s.t*4+i),13)}};
  const tho=(cx)=>{bg('#5cc7d8','#ffe1ab');sun(cx-160,250,90);const q=.5+.5*sin(s.t*TAU*.62*toc);at(cx-190,1010-10*q,0,1);ban(0,350,4.6,{look:[.9,-.1],open:.25+.75*q,mood:.8,smile:.1,lean:.04*q,lh:[-60,-20],rh:[60,-20]});done();for(let i=0;i<5;i++){const u=frac(s.t*.9*toc+i/5);g.save();fade(.8*sin(u*PI));const X=cx+40+(1-u)*320,Y=560+(i-2)*50*(1-u);curve(X+90,Y,X+50,Y-24,X,Y,'#ffffff',12);g.restore()}for(let i=0;i<4;i++)giot(cx-230+i*60,360+frac(s.t*.8+i*.3)*200,14,{mat:0})};
  const timd=(cx)=>{const n=nhip(s.t,1.2*toc);bg('#5a0f2e','#b8283f','#ff7a5a');rays(cx,560,{a:.18,c:'#ffb3a4',n:12});ring(cx,560,330+120*frac(s.t*1.2*toc),alpha('#ffd0c4',.6*(1-frac(s.t*1.2*toc))),16);tim(cx,580,1.12,n,{look:[.3,-.3],open:.4+.5*n,mood:.5});};
  if(p<=0||p<1||e>0||true)xuong(960);if(e<1){g.save();fade(1);const w=[tho,timd,cx=>{g.save();xuong(960);g.restore()}];const k=1-e;if(p>0){if(e>0){g.save();g.beginPath();const x=lerp(1280,0,e);g.rect(0,0,x,1080);g.clip()}split(3,w,{p:max(.001,p),slant:110});if(e>0)g.restore()}g.restore()}
  vignette(.24,'#2a0620')},
'ma-ra-tong'(s){const o=s.hit('One marathon'),k=s.hit('sixty kilograms'),z=s.on('That is a whole',.9,.4,inOut),w=s.hit('made of coins'),chay=clamp((s.t-.2)/(s.at('That is a whole')-.2));
  const bay=smooth(chay);camera(lerp(lerp(700,1000,bay),1330,z),lerp(lerp(640,520,bay),500,z),lerp(lerp(1.35,.98,bay),1.7,z),lerp(-.08,.02,bay));
  // thành phố nhìn xiên từ trên cao, đường chạy uốn khúc
  bg('#8fe0c8','#59c0ae','#2f9a94');for(let i=0;i<12;i++)for(let j=0;j<9;j++)poly([[-300+i*230+j*60,-120+j*170],[-90+i*230+j*60,-170+j*170],[-60+i*230+j*60,-30+j*170],[-270+i*230+j*60,20+j*170]],(i*7+j)%3?'#7ad4bc':'#a5e8cf');
  path('M1500-300C1420 100 1750 300 1700 620C1650 900 1900 1000 2300 1100V-300Z','#3fa9e0');path('M1530-300C1450 100 1780 300 1730 620C1680 900 1930 1000 2300 1090V-300Z','#58c4f0');
  const PT=[[-120,980],[260,900],[520,1010],[800,860],[620,640],[330,520],[560,330],[900,420],[1120,620],[1400,560],[1330,330]],Q=u=>{u=clamp(u);const n=PT.length-1,i=min(n-1,floor(u*n)),f=u*n-i,a=PT[max(0,i-1)],b=PT[i],c=PT[i+1],d=PT[min(n,i+2)],h=j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f);return[h(0),h(1)]};
  for(const[ww,c]of[[124,'#3d2f58'],[108,'#5d4a7c']]){g.beginPath();for(let i=0;i<=110;i++){const q=Q(i/110);i?g.lineTo(...q):g.moveTo(...q)}pen(c,ww)}g.save();g.setLineDash([30,34]);g.beginPath();for(let i=0;i<=110;i++){const q=Q(i/110);i?g.lineTo(...q):g.moveTo(...q)}pen('#ffe1ab88',6);g.restore();
  // nhà khối
  [[120,760,110,150],[420,780,90,120],[960,1000,120,130],[1140,860,110,170],[700,520,80,130],[180,420,120,190],[430,230,110,150],[760,240,120,170],[1010,300,90,130],[1180,440,80,120],[980,700,80,110],[1450,1010,140,150],[60,1140,120,140],[340,1160,110,130],[680,1110,120,170],[1180,170,120,150]].sort((a,b)=>a[1]-b[1]).forEach(([x,y,a,h],i)=>{const c=lay(['#ffb03a','#ff7fa8','#ff8a5c','#8b7cf5','#fff0cf'],i);poly([[x,y],[x+a*.7,y-a*.3],[x+a*.7,y-a*.3-h],[x,y-h]],c);poly([[x,y],[x-a*.6,y-a*.24],[x-a*.6,y-a*.24-h],[x,y-h]],dark(c,.3));poly([[x,y-h],[x+a*.7,y-a*.3-h],[x+a*.1,y-a*.54-h],[x-a*.6,y-a*.24-h]],lite(c,.3));for(let r=0;r<h/44-1;r++)for(let q=0;q<2;q++){const X=x+12+q*30;path(`M${X} ${y-h+24+r*40-(X-x)*.43}l18-8v20l-18 8z`,'#4a2a5e88')}});
  for(let i=0;i<26;i++){const q=Q(rand(i*3)),d=(i%2?1:-1)*(96+30*rand(i));tree(q[0]+d,q[1]+d*.3,.2,{c:i%3?'#1f9b78':'#f2784f',seed:i})}
  // vệt xu rải sau lưng bóng người chạy
  const u=chay*.985,n=floor(u*170);for(let i=0;i<n;i++){const q=Q(i/170);cham(q[0]+(rand(i)-.5)*70,q[1]+(rand(i*3)-.5)*50,9+5*rand(i+2))}
  const r=Q(u);if(z<1||true){at(r[0],r[1],0,.62);const sw=s.t*TAU*2*(chay<1?1:0);softShadow(0,4,60,14,.5);const bg_='#1c0f33';for(const d of[1,-1]){const q=sw+(d>0?PI:0);limb(d*6,-92,48*cos(q),-6-max(0,sin(q))*34,48,50,-1,bg_,24)}path('M-34-84C-44-150-30-196 6-198C40-196 46-150 32-84Z',bg_);for(const d of[1,-1])limb(2,-176,d*44*cos(sw)+16,-120-20*sin(sw)*d,40,38,-1,bg_,18);dot(10,-232,34,bg_);done()}
  // vạch đích: xu đổ thành hình người bằng xu
  const F=[1500,560];line(F[0]-190,F[1]-20,F[0]-190,F[1]-250,MAN2,12);line(F[0]-60,F[1]+30,F[0]-60,F[1]-220,MAN2,12);for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(F[0]-190+i*16.5,F[1]-256+j*20+i*3.6,17,21,(i+j)%2?MAN2:'#ffffff');
  if(k>-.6){const PP=[];const tr=(x,y)=>hypot(x,y+330)<52||(abs(x)<56-abs(y+190)*.10&&y>-272&&y<-120)||(abs(abs(x)-(82+(y+260)*.16))<17&&y>-262&&y<-118)||(abs(abs(x)-30)<21&&y>=-122&&y<0);for(let r=0;r<30;r++)for(let c=0;c<17;c++){const x=(c-8)*14+(r%2)*7,y=-6-r*13;if(tr(x,y))PP.push([x,y])}softShadow(F[0]+190,F[1]+66,150,26,.4);oval(F[0]+190,F[1]+58,150,34,'#fff0cf');oval(F[0]+190,F[1]+50,140,28,'#ffffff');const g0=(k+.6)/1.5;PP.sort((a,b)=>b[1]-a[1]).forEach((p,i)=>{const v=clamp(g0*1.7-i/PP.length);if(v<=0)return;const e=outCubic(v);cham(lerp(F[0]-190,F[0]+190+p[0],e),lerp(F[1]-300,F[1]+52+p[1],e)-120*sin(e*PI),9.5)});if(w>0)for(let i=0;i<8;i++)spark(F[0]+190+(rand(i)-.5)*300,F[1]-340*rand(i+4),14*abs(sin(s.t*4+i)),'#fff6d0')}
  done();if(k>-.15&&z<.6)tag(1540,850,'60 kg',{size:120,p:clamp((k+.15)*2.4)*clamp(1-z*2),b:MAN,c:VANG});vignette(.24,'#0a2a3a')},
'trai-tim'(s){const v=s.on('Your heart gets',.7,.4,inOut),k6=s.hit('six kilograms'),k20=s.hit('twenty times'),n=nhip(s.t,1.15),ng=clamp((s.t-.25)/.35);
  if(v<1){ // trong xe: ngồi phịch xuống ghế
    camera(lerp(960,1010,s.t*.2),lerp(540,700,v),lerp(1,2.6,inCubic(v)),0);bg('#ffcf9a','#e8906a');box(-200,-100,2400,240,SAN2);box(-200,130,2400,14,SAN3);for(let i=0;i<4;i++){const X=80+i*480;box(X-14,170,428,390,SAN3,50);clip(()=>g.roundRect(X,184,400,362,40),()=>{g.fillStyle=vgrad(184,546,'#5cc7d8','#ffe1ab');g.fillRect(X,184,400,362);const d=s.t*420;for(let j=-1;j<4;j++){const x=X+((j*220-d)%880+880)%880-200;box(x,330-60*rand(j+2),150,400,lay(['#e08a72','#c4607c','#f2a07a'],j+1),8)}for(let j=0;j<3;j++)tree(X+((j*300-d*1.5)%900+900)%900-200,560,.5,{c:'#23a77c',seed:j})})}
    line(-200,110,2200,110,'#8b8d9f',14);for(let i=0;i<5;i++){at(200+i*400,110,.12*sin(s.t*2.4+i));line(0,0,0,70,MAN2,8);ring(0,96,28,VANG,10);done()}box(-200,900,2400,400,'#7c3a4a');box(-200,900,2400,16,'#a8586a');
    for(const X of[330,1010,1690]){box(X-190,480,300,330,'#4a3ab0',60);box(X-190,474,290,320,'#7a6cf0',60);box(X-200,770,360,90,'#5a49c8',36);box(X-200,764,350,66,'#8f80ff',32);box(X-150,850,24,70,MAN2,6);box(X+90,850,24,70,MAN2,6)}
    folk(3,300,850,2.0,{pose:'sit',look:[.7,-.1],smile:.3});ban(lerp(1250,1000,ng),850-lerp(150,0,inCubic(ng))+(ng>=1?16*exp(-(s.t-.6)*4)*sin((s.t-.6)*18):0),2.05,{pose:'sit',look:[-.1,-.6],open:.5+.3*sin(s.t*7),mood:.6,smile:.7,rh:[40,-70],lh:[-60,-30]});if(s.t>.6)puff(1000,800,s.t-.6,{n:8,r:170,c:'#fff0cf',dur:.7});glow(1010,640,110+60*n,'#ff5a52',.7);folk(1,1680,850,2.0,{pose:'sit',shut:1,smile:.2});done()}
  if(v>0){g.save();fade(v);const qq=s.on('at least',.9,.3,inOut),nui=clamp((k6+.5)/2.2);camera(960,lerp(600,540,s.p),lerp(1.12,1,v),0);bg('#4a0a26','#8c1a34','#d9484a');glow(960,520,800,'#ff9a6a',.6);
    // vòm xương sườn nhìn từ dưới lên như nhà thờ
    for(let i=0;i<6;i++){const y=40+i*190,w=980-i*36;for(const d of[-1,1]){curve(960+d*70,y-150,960+d*w*1.05,y-170,960+d*w,y+210,'#a88a86',64-i*3);curve(960+d*70,y-158,960+d*w*1.05,y-178,960+d*w,y+202,'#ffe9d0',48-i*3)}}box(916,-200,88,560,'#ffe9d0',40);for(let i=0;i<6;i++)box(910,-150+i*92,100,16,'#d9b8a8',8);
    // ống dẫn xu vào ra
    for(const d of[-1,1]){curve(960+d*160,640,960+d*620,700,960+d*1150,420+(d>0?300:0),d<0?'#3a4fae':'#a8274f',110);curve(960+d*160,632,960+d*620,692,960+d*1150,412+(d>0?300:0),d<0?'#5a7ae0':'#ff7d66',80);for(let i=0;i<13;i++){const u=frac(i/13+s.t*.35+n*.015),q=quad([960+d*1150,416+(d>0?300:0)],[960+d*620,696],[960+d*160,636],d<0?u:1-u);cham(q[0],q[1]+18*sin(i*2),20,d<0?1:0)}}
    const hx=lerp(960,430,qq),hy=lerp(590,800,qq);if(nui>0){const H0=lerp(0,190,nui)+lerp(0,560,qq);for(let r=15;r>=0;r--)for(let i=0;i<26;i++){const X=330+i*62+(r%2)*31,dinh=1130-H0*exp(-pow((X-lerp(960,1270,qq))/lerp(900,430,qq),2)),Y=dinh+r*46+8*sin(i*2.3);if(Y>1200)continue;cham(X,Y,27)}for(let i=0;i<9;i++){const u=frac(s.t*.9+i/9);cham(lerp(960,1270,qq)+(rand(i)-.5)*420,lerp(-60,1130-H0,u*u),22)}}tim(hx,hy,lerp(1.28,.52,qq),n,{look:[k20>-.4?.9:.2,k20>-.4?-.8:nui>0?.7:-.2],lid:.12,mood:qq>.5?.9:.2,open:qq>.5?.8:n*.5});
    if(k6>-.2)tag(420,250,'6 kg',{size:120,p:clamp((k6+.2)*2.6),b:MAN,c:VANG});if(k20>-.2){tag(780,560,'20 ×',{size:120,p:clamp((k20+.2)*2.6),b:MAN,c:VANG})}
    done();g.restore()}vignette(.32,'#2a0414')},
});

// ==== src/62-ngay.js
// nơ-ron: thân sao, nhánh đệ quy (vẽ sẵn), sang = 0..1
function noron(x,y,s,o={}){const {seed=1,sang=0,c='#5a49c8',mat=0,look=[0,0],lid=0,smile=.4,open=0,mood=0,shut}=o;const ve=(cc,k)=>()=>{g.lineCap='round';const nh=(x,y,a,L,w,d,q)=>{const b=a+(rand(q)-.5)*.7,u=x+cos(b)*L,v=y+sin(b)*L,m=[x+cos(a-.25)*L*.5,y+sin(a-.25)*L*.5];curve(x,y,m[0],m[1],u,v,cc,w);if(d>0){nh(u,v,b-.42-.2*rand(q+1),L*.74,w*.66,d-1,q*2.1+3);nh(u,v,b+.42+.2*rand(q+2),L*.70,w*.62,d-1,q*2.3+7)}else dot(u,v,w*.9,k)};for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.62;nh(600+cos(a)*70,640+sin(a)*60,a,150,34,3,seed*7+i*3.3)}nh(600,700,PI/2,170,40,1,seed*5+2);g.beginPath();for(let i=0;i<=16;i++){const a=i/16*TAU,r=112+18*sin(a*5+seed);i?g.lineTo(600+cos(a)*r,650+sin(a)*r):g.moveTo(600+cos(a)*r,650+sin(a)*r)}g.closePath();fill(cc)};
  const m=layer('nr'+seed+c,1200,1200,ve(c,lite(c,.35)));at(x,y,.02*sin(T*.9+seed),s);if(sang>0){glow(0,0,520,'#ffd98f',.75*sang)}g.drawImage(m,-600,-650);if(sang>0){const h=layer('nrs'+seed,1200,1200,ve('#ffc45a','#fff6d0'));g.save();fade(sang);g.drawImage(h,-600,-650);g.restore()}dot(-22,-26,64,alpha('#ffffff',.14));if(mat){eyes(0,-14,34,{gap:2.6,look,lid,lidc:dark(sang>.5?'#ffc45a':c,.2),mood,shut});mouth(0,46,50,{smile,open})}done()}
// con mèo nhà: ngồi nhìn thẳng, gốc ở chân
function meo(x,y,s,o={}){const {lid=0,look=[0,0],c='#4a3a78',shut=0,duoi=1}=o,c2=dark(c,.3);at(x,y,0,s);softShadow(0,4,170,22,.35);if(duoi){g.beginPath();g.moveTo(110,-30);g.bezierCurveTo(260,-10,270,-150+20*sin(T*1.8),200,-200+30*sin(T*1.8));pen(c2,38)}path('M-130 0C-170-150-110-290 0-290C110-290 170-150 130 0Z',c2);path('M-118 0C-150-140-104-276-6-278C90-276 140-140 108 0Z',c);path('M-50 0C-70-110-40-190 0-190C40-190 70-110 50 0Z',lite(c,.22));for(const d of[-1,1]){oval(d*52,-8,42,22,lite(c,.14))}
  at(0,-330,.03*sin(T*1.3));for(const d of[-1,1]){path(`M${d*40}-90L${d*128}-176L${d*132}-30Z`,c2);path(`M${d*62}-92L${d*114}-140L${d*116}-54Z`,'#ff9fb0')}path('M-140-10C-150-110-70-128 0-128C70-128 150-110 140-10C130 80 60 96 0 96C-60 96-130 80-140-10Z',c2);path('M-132-14C-140-106-68-122-4-122C64-122 136-106 126-14C116 68 54 84-2 84C-60 84-122 68-132-14Z',c);
  for(const d of[-1,1]){const h=max(.04,1-shut);clip(()=>g.ellipse(d*62,-24,46,48*h,0,0,TAU),()=>{dot(d*62,-24,50,'#ffd04d');dot(d*62,-24,40,'#ffe48a');oval(d*62+look[0]*12,-24+look[1]*12,20,36,'#1b0b3a');dot(d*62+look[0]*12-8,-38+look[1]*12,9,'#fff');if(lid)box(d*62-56,-80,112,100*lid,dark(c,.12))});if(shut>.8)curve(d*62-40,-24,d*62,0,d*62+40,-24,MAN2,9)}
  path('M-14 26H14L0 42Z','#ff9fb0');curve(0,42,-12,62,-32,56,MAN2,6);curve(0,42,12,62,32,56,MAN2,6);for(const d of[-1,1])for(let i=0;i<3;i++)line(d*60,34+i*12,d*170,18+i*24,'#ffffff77',4);done();done()}
// ghế của adenosine trên tế bào
function ghe(x,y,s,rot=0,c='#ffb03a'){at(x,y,rot,s);box(-52,-20,104,24,dark(c,.25),10);box(-52,-26,100,22,c,10);path('M-50-24C-60-110-30-130 0-130C30-130 60-110 50-24Z',dark(c,.3));path('M-42-24C-50-100-26-118-2-118C22-118 48-100 40-24Z',lite(c,.1));for(const d of[-1,1])box(d*36-7,0,14,50,dark(c,.4),5);done()}
// ca-phê-in: hai vòng dính nhau, kính râm
function cafe(x,y,s,o={}){const {rot=0,smile=.9,ngoi=0,t=T}=o;at(x,y,rot,s);for(const d of[-1,1])limb(d*34,60,d*50+(ngoi?34:0),ngoi?96:140,46,48,d>0?-1:-1,'#4a2418',15);const H6=r=>Array.from({length:6},(_,i)=>[-30+cos(i*PI/3+PI/6)*r,sin(i*PI/3+PI/6)*r]);for(const[a,b]of[[-120,-60],[-30,-128],[-120,62],[96,60]]){line(-20+a*.2,b*.3,a,b,'#6b3a22',14);dot(a,b,22,'#a86a3a');dot(a-5,b-6,9,'#e0a878')}poly([[40,-60],[104,-46],[126,8],[92,58],[40,50]],'#5a2c1a');poly([[40,-54],[98,-42],[116,6],[86,48],[40,42]],'#a8623a');poly(H6(100),'#5a2c1a');poly(H6(90),'#c47a48');poly(H6(66),'#d98f5c');
  box(-88,-34,56,38,MAN2,14);box(-22,-34,56,38,MAN2,14);line(-34,-22,-20,-22,MAN2,9);curve(-80,-26,-66,-32,-52,-28,'#ffffff88',5);curve(-14,-26,0,-32,14,-28,'#ffffff88',5);mouth(-26,34,40,{smile});limb(-104,20,-140,60+8*sin(t*3),40,40,1,'#4a2418',14);limb(104,20,138,54+8*sin(t*3+1),40,40,-1,'#4a2418',14);done()}
// áo choàng ngủ khoác lên đồng xu trọc
function aoNgu(x,y,s,rot=0){at(x,y,rot,s);path('M-104 8C-120 70-116 150-96 176H96C116 150 120 70 104 8C70 60 40 78 0 82C-40 78-70 60-104 8Z','#3a4fae');path('M-100 6C-112 60-108 130-90 160H70C92 130 100 60 96 4C66 56 38 74-4 76C-44 72-70 56-100 6Z','#5a7ae0');path('M-104 8C-70 60-40 78 0 82L-10 108C-50 100-92 70-112 30Z','#dfe7ff');path('M104 8C70 60 40 78 0 82L10 108C50 100 92 70 112 30Z','#c3cff5');box(-100,116,200,18,'#dfe7ff',9);path('M10 124l22 40l-14 4l-16-40zM-4 124l-20 38l14 4l16-38z','#c3cff5');done()}
const troc=(x,y,s,o={})=>{const r=xu(x,y,s,{b:0,sh:.12,...o});if(o.ao!==0)aoNgu(x,y,s,o.rot||0);return r};
KZ.film({
'vai-giay'(s){const a=s.hit('A few seconds'),z=s.on('So the mints',.9,.2,inOut),mo=inOut(clamp((s.t-.9)/.9)),n=nhip(s.t,1.15),cu=s.t*1.15,q=frac(cu);camera(960,lerp(lerp(560,600,clamp(s.t)),540,z),lerp(lerp(1.05,1.35,clamp((s.t-1)/2)),.98,z),.015*sin(s.t));
  // lòng quả tim: vách phập phồng
  bg('#5a0f2e','#a82a44','#d9525a');for(let i=0;i<9;i++){const X=-60+i*250;path(`M${X-80} -200C${X-120+20*n} 300 ${X-20-20*n} 700 ${X-90} 1300H${X+90}C${X+20+20*n} 700 ${X+120-20*n} 300 ${X+80}-200Z`,i%2?'#8e1840':'#b8283f')}for(let i=0;i<9;i++)curve(-200,120*i+20*n,960,120*i-60-30*n,2200,120*i+30*n,'#ffffff0d',22);
  if(z>0){g.save();fade(z);for(let i=0;i<8;i++){const X=130+i*238,Y=i%2?250:180;if(i===3||i===4)continue;tyThe(X,Y,.24,{mo:.7,rot:.1*sin(s.t+i)});glow(X,Y,190,'#ffb45e',.4);for(let j=0;j<4;j++){const u=frac(s.t*.8+j/4+i*.13);cham(lerp(X,960+(X-960)*.4,u),lerp(Y+50,590,u)-40*sin(u*PI),13)}}g.restore()}
  // tủ dự trữ: cánh cửa két rất dày, bên trong chỉ một hàng mỏng
  const X=960,Y=620;softShadow(X,Y+290,560,50,.5);box(X-470,Y-300,960,590,MAN2,46);box(X-480,Y-310,960,590,'#5b2147',46);box(X-420,Y-250,840,470,'#1a0726',26);for(let i=0;i<4;i++)box(X-420,Y-250+i*118,840,8,'#3a1540');
  // khay
  box(X-400,Y+120,800,70,'#a83e5e',18);box(X-400,Y+120,800,18,'#d9707f',9);const het=clamp(q*1.5),N=13;for(let i=0;i<N;i++){const con=q<.62?(i/N>het?1:0):clamp((q-.62)/.3*N-i);if(con<=0)continue;const roi=q<.62?0:1-outCubic(con);xn(X-354+i*59,Y+92-roi*330,34,3,1,(rand(i)-.5)*.5,1,1)}for(let i=0;i<N;i++){const e=het-i/N;if(e>0&&e<.28&&q<.62)xn(X-354+i*59+60*e,Y+92-e*900,30,2,0,e*14,1,1)}
  // cánh cửa mở ra
  if(mo<1){g.save();g.translate(X-480,0);g.scale(max(.02,1-mo*.98),1);box(0,Y-310,960,590,'#8a93a5',46);box(26,Y-284,908,538,'#a9b3c6',34);dot(480,Y-14,130,'#6d7689');dot(480,Y-14,110,'#c9d3df');at(480,Y-14,s.t*2.6);for(let i=0;i<3;i++){at(0,0,i*TAU/3);box(-14,-160,28,160,'#6d7689',14);dot(0,-160,26,VANG);done()}done();dot(480,Y-14,34,'#6d7689');g.restore()}else{box(X-560,Y-310,70,590,'#8a93a5',20);box(X-566,Y-310,44,590,'#a9b3c6',18)}
  xu(1560,650,1.15,{look:[-.9,a>0?.2:0],mood:a>-.2?.9:.1,open:a>0&&a<1?.7:.25*abs(sin(s.t*7)),smile:a>-.2?-.4:.5,lh:a>-.2?[-150,-60]:[-140,20],seed:5,bong:true});box(1400,848,340,400,'#7c1641',26);box(1400,848,340,26,'#b8405a',13);
  // đồng hồ cát chỉ vài hạt
  if(a>-.4){const u=outBack(clamp((a+.4)/.4));at(330,690,.0,1.25*u);box(-90,-170,180,26,DONG2,10);box(-90,144,180,26,DONG2,10);path('M-70-144H70C70-60 14-30 14 0C14 30 70 60 70 144H-70C-70 60-14 30-14 0C-14-30-70-60-70-144Z','#ffffff44');for(let i=0;i<7;i++){const f=clamp(a*.55*7-i),yy=f<=0?-60-floor(i/3)*30:lerp(-20,124-floor(i/4)*26,f*f);cham(f<=0||f>=1?-30+(i%3)*30:0,yy,14)}done()}
  if(z>.4){const bat=sin(s.t*9)>-.7?1:.5;at(960,190,-.02,outBack(clamp((z-.4)*2)));box(-210,-74,420,148,MAN2,26);box(-196,-60,392,120,'#2a0a35',20);ring(0,0,1,'#000');g.save();g.beginPath();g.roundRect(-186,-50,372,100,16);pen(alpha('#7dffce',bat),7);g.restore();text(0,4,'OPEN',84,{c:bat>.8?'#b6ffe2':'#6fc9aa',w:900});done()}
  done();vignette(.4,'#2a0414')},
'te-bao-nao'(s){const b=s.on('One single nerve cell',.7,.3,inOut),o=s.hit('nerve cell'),n5=s.hit('five billion'),e=s.on('Every second',.5,.1),w=s.hit('Wait');
  const A=()=>{const k=smooth((s.t-.2)/2.3),R=lerp(0,-PI/2,k),X=lerp(300,1020,min(1,k*1.4))+0,Y=lerp(690,690,0)-lerp(0,420,clamp(k*1.6-.6));camera(lerp(900,1000,k),lerp(600,480,k),lerp(1.05,1.2,k),.05);bg('#59c0ae');for(let i=0;i<13;i++)for(let j=0;j<8;j++)dot(-80+i*175+(j%2)*80,-60+j*170,46,(i+j)%3?'#4fb3a2':'#74d0bb');
    box(-400,560,2900,260,'#4a3560');box(890,-600,260,2000,'#4a3560');for(let i=0;i<20;i++){if(abs(-340+i*150-1000)>180)box(-340+i*150,684,80,12,'#ffe1ab',6);if(abs(-560+i*110-690)>180)box(1014,-560+i*110,12,64,'#ffe1ab',6)}for(let i=0;i<7;i++){box(850-240,574+i*36,0,0,'#fff');box(1170,574+i*34,70,18,'#f4e8ff',4);box(905+i*34,490,18,56,'#f4e8ff',4)}
    [[240,330,300,280],[560,330,240,300],[1420,300,330,330],[1780,330,250,260],[260,1060,320,300],[620,1080,260,320],[1400,1060,300,300],[1760,1050,280,300]].forEach(([x,y,a,h],i)=>{const c=lay(['#ffb03a','#ff8a5c','#ff7fa8','#8b7cf5'],i);box(x-a/2+18,y-h/2+22,a,h,'#1a405a55',26);box(x-a/2,y-h/2,a,h,dark(c,.12),26);box(x-a/2+18,y-h/2+18,a-36,h-36,c,16);box(x-30,y-40,70,60,dark(c,.25),8);dot(x+60,y+50,24,lite(c,.35))});for(let i=0;i<9;i++){dot(120+i*210,500,38,'#1f8f6f');dot(114+i*210,492,28,'#2fbf8f')}
    // xe buýt nhìn từ trên, đang rẽ trái
    at(X,Y,R);box(-206,-78,420,170,'#1a072844',40);box(-210,-90,420,170,SAN3,40);box(-210,-94,414,164,SAN,38);box(120,-80,70,136,'#8fdcd8',18);box(-170,-60,90,104,SAN2,14);box(-50,-60,120,104,SAN2,14);dot(204,-60,14,'#fff0b8');dot(204,40,14,'#fff0b8');if(sin(s.t*14)>0){glow(196,-86,70,VANG,.9);glow(-196,-86,70,VANG,.9);dot(196,-86,12,VANG);dot(-196,-86,12,VANG)}done();
    if(w>-.1)for(let i=0;i<3;i++){const u=outBack(clamp((w+.1)*2.6-i*.35));if(u>.05)text(X+120+i*120,Y-130-50*i-14*abs(sin(s.t*5+i)),'?',170*u,{c:lay([VANG,KEM,SAN4],i),w:900,qa:false})}done()};
  const B=()=>{const sg=clamp((o+.1)/.6);camera(lerp(960,1010,s.p),lerp(600,520,b),lerp(1.25,1.0,smooth(clamp((s.t-s.at('One single'))/4))),0);bg('#160a3c','#2a1a66','#5a2a78');for(let i=0;i<9;i++){const X=-60+i*250;noron(X,380+90*sin(i*2),.62,{seed:i%4+1,c:'#33247a'})}for(let i=0;i<60;i++)dot(rand(i)*1920,rand(i*3)*1000,2+3*rand(i+7),'#8b7cf566');for(let i=0;i<5;i++)noron(120+i*440,720+60*sin(i*3),.95,{seed:i+2,c:lay(['#5a49c8','#0f7a78'],i)});
    for(let i=0;i<5;i++){const u=frac(s.t*.35+i*.23);glow(120+i*440+200*cos(i),420+260*u,60,'#93f5d6',.5*sin(u*PI))}
    // một cây bừng sáng, xu tuôn như thác từ các đầu nhánh
    noron(1010,590,1.5,{seed:3,c:'#7a6cf0',sang:sg,mat:1,look:[-.2,-.3],mood:.9,open:n5>0?.6:.2,smile:-.1});if(sg>.5){const N=n5>-.2?130:44;for(let i=0;i<N;i++){const u=frac(rand(i)+s.t*(.45+.35*rand(i+3))),X=1010+(rand(i*7)-.5)*1450,Y0=260+360*pow(abs(X-1010)/760,1.6);cham(X+16*sin(u*9+i),Y0+u*u*1000,11+10*rand(i+2))}}
    if(n5>-.15){tag(560,180,'≈ 5,000,000,000',{size:92,p:clamp((n5+.15)*2.4),b:MAN,c:VANG});if(e>0)tag(1130,190,'/ s',{size:92,p:e,b:SAN2,c:KEM})}done();cayBui(40,1160,1.1,'#1a0f4a')};
  if(b<1)A();if(b>0){g.save();fade(clamp(b*1.2));B();g.restore()}vignette(.36,'#0a0424')},
'don-dep'(s){const e=s.hit('Every signal'),l=s.hit('lets salt in'),z=s.on('the pumps have to',.7,.3,inOut),o=s.hit('throw it out'),t=s.t;
  const xung=(t-s.at('Every signal'))*1.0,sx=xung>-.4?lerp(-300,2700,clamp((xung+.4)/1.5)):-900;const x0=smooth(clamp(s.t/1.6));camera(lerp(960,1010,z),lerp(lerp(500,540,x0),560,z),lerp(lerp(1.5,1.0,x0),1.45,z),lerp(lerp(-.08,.02,x0),-.03,z));
  bg('#0f1650','#26348e','#1a2470');for(let i=0;i<24;i++)dot(rand(i)*2100-90,rand(i*3)<.5?rand(i+4)*170:900+rand(i+4)*180,20+14*rand(i+7),'#4a62c8');
  // ống sợi thần kinh
  box(-300,235,2600,640,'#33126a');box(-300,235,2600,640,vgrad(235,875,'#4a1a7a','#7a2a7e','#c4556f'));for(let i=0;i<7;i++)curve(-300,330+i*80,960,310+i*80+18*sin(t+i),2300,340+i*80,'#ffffff10',14);const ho=[[300,460],[1000,1160],[1660,1820]];mang(230,64,{r:24,x0:-200,x1:2200,ho});mang(880,64,{r:24,x0:-200,x1:2200,ho:[[620,780],[1320,1480]]});
  // xung điện chạy qua
  if(sx>-400&&sx<2600){glow(sx,555,420,'#fff0b8',.95);for(let k=0;k<4;k++){g.beginPath();g.moveTo(sx-60+k*30,260);for(let i=1;i<9;i++)g.lineTo(sx-60+k*30+(rand(i+k*9+floor(t*18))-.5)*130,260+i*74);pen(k%2?'#fff6c0':VANG,14)}}
  // cổng mở, muối ào vào
  ho.forEach(([a,b],i)=>{const m=(a+b)/2,mo=sx>m?1:0;for(const d of[-1,1]){at(m+d*66,230,d*mo*.5);box(-26,-84,52,168,NGOC3,24);box(-26,-88,46,164,NGOC,22);done()}});
  const T0=max(0,l+.35),nem=max(0,o+.5);for(let i=0;i<42;i++){const h=ho[i%3],v=clamp(T0*1.3-rand(i)*1.3);if(v<=0)continue;const m=(h[0]+h[1])/2,X=lerp(m,m+(rand(i*5)-.5)*620,outCubic(v)),Y=lerp(60,790-74*floor(rand(i*7)*3),v*v)-abs(sin(v*PI*2))*40*(1-v),r_=clamp(nem*.9-rand(i*3)*2.2);if(r_>0){const u=r_;ion(X+(rand(i)-.5)*260*u,lerp(Y,-80,inOut(u)),30,'Na',0)}else ion(X,Y,30,'Na',0)}
  for(let i=0;i<30;i++){const u=T0>0?clamp(T0*.6-rand(i)*.3):0;if(u<=0)continue;at(rand(i*3)*1920,300+500*u*rand(i+2)+16*sin(t*3+i),t*2+i);box(-14,-6,28,12,lay([VANG,SAN,NGOC4,'#ff7fa8'],i),4);done()}
  // đội bơm: đội mũ, cầm chổi, càu nhàu
  for(let i=0;i<4;i++){const X=230+i*480,vao=outBack(clamp((l-.2-i*.12)/.5)),q=sin(t*8+i*1.4);const vs=s.at('Every signal')>s.t;if(vao<=0&&!vs)continue;if(vs){const ra=clamp((s.at('Every signal')-s.t)*4);dan(i,X+(1-ra)*200,822,1.45,{k:[0,3,5,1][i],c:'#ff9a3d',di:1,lid:.35,look:[.3,.7],mood:-.5,smile:-.3,lh:[-60,-90],rh:[96+16*q,-86],mu(y){path(`M-52 ${y-20}C-50 ${y-70} 50 ${y-70} 52 ${y-20}Z`,SAN2);box(-60,y-26,126,14,SAN3,7)}});at(X+150+22*q,702,.3+.12*q);box(-7,-150,14,220,'#d9793a',7);path('M-46 60H46L60 120H-60Z',VANG);done();continue}const Y=822+(1-vao)*260;dan(i,X,Y,1.45,{k:[0,3,5,1][i],c:'#ff9a3d',look:[z>.4?.1:.6,z>.4?-.8:.5],mood:-.9,open:.1+.3*max(0,sin(t*6+i*2)),smile:-.7,lh:z>.4?[-60,-190+30*q]:[-60,-90],rh:z>.4?[66,-190-30*q]:[96+16*q,-86],mu(y){path(`M-52 ${y-20}C-50 ${y-70} 50 ${y-70} 52 ${y-20}Z`,SAN2);box(-60,y-26,126,14,SAN3,7)}});if(z<=.4){at(X+150+22*q,Y-120,.3+.12*q);box(-7,-150,14,220,'#d9793a',7);path('M-46 60H46L62 130H-62Z',VANG);done()}
    if(z>.2){const u=frac(t*1.5+i*.31);ion(X+20+60*u,lerp(Y-300,-60,u),34,'Na',0);cham(X-70,Y-60,18)}}
  done();vignette(.34,'#0a0830')},
'dom-dom'(s){const f=s.hit('Something blinks'),b=s.on('A firefly',.6,.3,inOut),w=s.hit('switch on'),sg=clamp((w+.05)/.25);
  const canh=(k)=>{bg('#141a52','#4a2a7a','#e0705a','#ffb07a');stars({n:50,a:.7});hills(660,'#2a2468',{amp:60,seed:4,dx:s.t*30*k});hills(760,'#1c1a54',{amp:44,seed:9,dx:s.t*70*k})};
  const A=()=>{camera(lerp(960,1040,s.p*2),540,lerp(1.0,1.12,s.p*2));canh(1);for(let i=0;i<8;i++){const x=((i*300-s.t*260)%2400+2400)%2400-240;tree(x,840,.6,{c:'#1a2a5e',tr:'#141a40',seed:i})}box(-200,830,2400,500,'#12123e');
    const bl=max(0,sin((s.t-.2)*5.2))**2;if(f>-.6){const X=1240+40*sin(s.t*1.4),Y=430+30*sin(s.t*2.1);glow(X,Y,150+60*bl,'#ffe04a',.25+.75*bl);dom(X,Y,.3,{glow:bl,dir:-1})}
    // khung cửa sổ xe và người ngồi trong, nhìn từ sau vai
    g.beginPath();g.rect(-300,-300,2600,1700);g.roundRect(330,110,1420,740,90);g.fillStyle='#3a1236';g.fill('evenodd');g.beginPath();g.roundRect(330,110,1420,740,90);pen('#5e1f4a',34);g.beginPath();g.roundRect(330,110,1420,740,90);pen('#8a3558',12);poly([[620,130],[820,130],[560,830],[380,830]],'#ffffff10');poly([[900,130],[950,130],[690,830],[640,830]],'#ffffff10');box(-200,960,2400,300,'#2a0d2c');
    at(420,1140,0,3.4);path('M-110 60C-120-40-80-90 0-96C80-90 120-40 110 60Z','#5e50d0');dot(-30,-196,26,'#5a1f3c');oval(0,-150,64,62,'#7a2d4d');oval(26,-138,46,48,'#e0a884');path('M-60-140C-30-150 30-196 50-190C70-170 60-150 40-160C20-150-10-120-20-90C-50-90-66-110-60-140Z','#7a2d4d');dot(-6,-132,11,'#e0a884');eye(56,-146,8,{look:[.9,-.3]});done();done()};
  const B=()=>{camera(lerp(900,980,s.p),lerp(600,540,sg),lerp(1.12,1,sg));canh(0);for(let i=0;i<6;i++)tree(120+i*360,800,.8,{c:'#1a2a5e',tr:'#141a40',seed:i});at(lerp(1900,300,frac(s.t*.09)),745,0,.26);g.scale(-1,1);xeBuyt(0,0,1,{sang:1});done();
    box(-200,800,2400,600,'#10143e');for(let i=0;i<46;i++){const X=rand(i)*1920,Y=560+rand(i*3)*420,on=clamp((w-.3-rand(i*5)*1.3)*3),q=.5+.5*sin(s.t*(2+rand(i))+i*2);if(on>0){glow(X,Y,70*on,'#ffe04a',.75*q);dot(X,Y,6,'#fff6b0')}}
    grass(1010,'#0c2a4e',{n:70,h:210,w:18});
    // Đom ở cận cảnh, cầm một đốm xu đưa vào bụng
    const u=clamp((w+.9)/.85),X=1060,Y=430;if(sg>0)glow(X,Y+130,620*sg,'#ffe04a',.5+.12*sin(s.t*6));dom(X,Y,2.15,{glow:.05+.95*sg,look:sg>0?[-.2,-.1]:[-.3,.9],lid:0,open:sg>0&&w<.7?.7:0,smile:.9,fly:1,lh:[lerp(-110,-22,inOut(u)),lerp(-20,100,inOut(u))],dir:1});if(sg<1){const Yb=Y+8*sin(s.t*2.6);cham(X+lerp(-110,-22,inOut(u))*2.15,Yb+lerp(-20,100,inOut(u))*2.15,34)}if(w>0){shock(X,Y+200,w,{r:700,c:'#ffe04a',dur:.9,w:26});burst(X,Y+200,w,{n:22,r:420,size:14,c:['#fff6b0',VANG]})}
    grass(1100,'#081a3a',{n:46,h:330,w:30,seed:7});done()};
  if(b<1)A();if(b>0){g.save();g.beginPath();g.arc(1240,430,1500*b+.01,0,TAU);g.clip();B();g.restore()}vignette(.38,'#060824')},
'mo-toang'(s){const c=s.hit('cold air'),b=s.on('a dam is opened',.7,.6,inOut),x=s.hit('rush home'),n=s.hit('no coins'),h=s.hit('is heat'),nong=clamp((x+.2)/2.4);
  const A=()=>{const mo=inOut(clamp((s.t-.25)/.7)),lanh=clamp((s.t-.6)/1.2);camera(lerp(900,980,s.p*3),560,1.06);bg('#d98a6a','#a8586a');for(let i=0;i<2;i++){box(-80+i*420,150,360,380,SAN3,46);box(-66+i*420,164,332,352,'#1a1f5a',38);for(let k=0;k<6;k++)dot(-40+i*420+rand(k+i*7)*290,190+rand(k*3+i)*290,3,'#ffe9b8')}
    box(-200,900,2400,400,'#5e2a40');box(-200,900,2400,14,'#8a4458');
    box(1080,120,560,800,SAN3,26);box(1104,144,512,776,'#141a52',14);stars({n:0});for(let i=0;i<14;i++)dot(1130+rand(i)*460,180+rand(i*3)*400,3,'#cfe0ff');hills(0,'#000',{base:0,n:1});box(1104,760,512,160,'#1c2a6e');for(const d of[-1,1])box(d<0?1104-256*mo*.94:1360+256*mo*.94,144,256,776,'#ff8a6a',14),box(d<0?1140-256*mo*.94:1396+256*mo*.94,190,184,430,'#3a4a9e',14);box(840,120,250,800,'#c4556a');box(1628,120,500,800,'#c4556a');
    for(let i=0;i<11;i++){const u=frac(s.t*.75+i/11),Y=260+(i%6)*110;g.save();fade(lanh*.8*sin(u*PI));const X=lerp(1500,-100,u);g.beginPath();g.moveTo(X+260,Y);g.bezierCurveTo(X+160,Y-70,X+80,Y+60,X,Y);g.bezierCurveTo(X-60,Y-40,X-90,Y+20,X-40,Y+34);pen('#dff2ff',13);g.restore()}
    for(const[i,X]of[[4,190],[2,560],[0,850]]){box(X-130,560,220,260,'#4a3ab0',50);box(X-140,770,280,70,'#8f80ff',26);folk(i,X+4*sin(s.t*34+i)*lanh,850,1.9,{pose:'sit',look:[.9,-.2],mood:.9,smile:-.4,open:.2*lanh,lh:lanh>.4?[30,-50]:undefined,rh:lanh>.4?[-26,-56]:undefined})}g.save();fade(.26*lanh);g.fillStyle='#7fb8ff';g.fillRect(-300,-300,2600,1700);g.restore();done()};
  const B=()=>{const mo=clamp((x+1.1)/.7),sh=shake(x>0?9:0),rot=n>-.3?s.at('no coins')*2.6-.8+.5*(1-exp(-max(0,n+.3)*2)):s.t*2.6;camera(lerp(960,1090,mo)+sh[0],540+sh[1],lerp(1.0,1.08,mo),-.02);bg(mix('#3a1040','#ff6a2a',nong),mix('#7a1f4a','#ff8a3a',nong),mix('#a63a55','#ffd06a',nong));for(const d of[-1,1])for(let i=0;i<4;i++){const X=960+d*(420+i*230);path(`M${X-70} 200C${X-90} 600 ${X-40} 900 ${X-80} 1400H${X+80}C${X+40} 900 ${X+90} 600 ${X+70} 200Z`,mix(i%2?'#7a1a48':'#8c2450','#ff7a3a',nong*.8))}
    box(-400,-500,2800,730,vgrad(-200,230,'#c97a12','#ffc53a'));for(let i=0;i<90;i++){const X=rand(i)*2300-190,hut=clamp(1-abs(X-1370)/520)*mo;pro(lerp(X,1370,hut*frac(s.t*.9+rand(i))),rand(i*3)*200-30+10*sin(s.t*3+i),19)}
    mang(270,84,{r:28,x0:-300,x1:2200,ho:[[400,800],[1230,1510]]});tuabin(600,272,1.0,rot,{nap:mo<.6?'het':[]});eyes(600,560,30,{gap:2.6,look:[mo>.3?1:0,mo>.3?-.4:0],mood:mo>.3?.9:0});mouth(600,612,46,{smile:mo>.3?-.4:.6,open:n>0?.5:0});
    // cửa xả: hai cánh bật xuống, thác vàng ập xuống
    for(const d of[-1,1]){at(1370+d*142,272,d*mo*1.25);box(d>0?-140:0,-34,140,72,NGOC3,16);box(d>0?-140:0,-38,140,64,NGOC,16);for(let i=0;i<3;i++)dot((d>0?-1:1)*(30+i*40),-6,10,NGOC4);done()}
    if(mo>.2){const w=lerp(20,125,mo);path(`M${1370-w} 260C${1370-w} 600 ${1370-w-60} 800 ${1370-w-420} 1300H${1370+w+420}C${1370+w+60} 800 ${1370+w} 600 ${1370+w} 260Z`,vgrad(260,1200,'#ffe27a','#ffb52e','#ff7a1f'));for(let i=0;i<7;i++){const X=1370+(i-3)*w*.28;curve(X,280,X+(i-3)*8,700,X+(i-3)*120,1300,'#fff0b0aa',14)}for(let i=0;i<70;i++){const u=frac(rand(i)+s.t*(1.0+.6*rand(i+4))),k=(rand(i*3)-.5)*2;pro(1370+k*w*(1+3.4*pow(u,2.6)),270+u*u*1000,20+34*u*u)}}
    for(let i=0;i<6;i++){const u=frac(s.t*.5+i/6),Y=1060-u*620;g.save();fade(nong*.7*sin(u*PI));g.beginPath();for(let k=0;k<=14;k++){const X=80+(i%3)*330+k*14;const yy=Y-k*14+20*sin(k*.9+s.t*5);k?g.lineTo(80+(i%3)*330+24*sin(k*.8+s.t*4),Y-k*20):g.moveTo(80+(i%3)*330,Y)}pen('#fff0b8',14);g.restore()}
    for(let i=0;i<4;i++)dan(i,150+i*250,1080,1.15,{look:[.9,-.6],open:nong>.5?.7:.4,mood:nong>.6?-.1:.8,smile:nong>.6?.9:-.2,lh:nong>.5?[-90,-200]:undefined,rh:nong>.5?[90,-200]:undefined});if(h>-.2)glow(960,560,1300,'#ffb03a',.4*clamp(h+.3));done()};
  if(b<1)A();if(b>0){clip(()=>{const y=lerp(1200,-200,b);g.moveTo(-100,y+120);g.lineTo(2100,y-120);g.lineTo(2100,1300);g.lineTo(-100,1300);g.closePath()},B)}vignette(.3,'#2a0620')},
'em-be'(s){const m=s.hit('brown fat'),w=s.on('it helps keep',1.5,.3,inOut),k=clamp((m+.3)/.8);camera(lerp(960,940,s.p),lerp(560,530,s.p),lerp(1.34,1.0,smooth(s.p*1.2)),lerp(-.14,-.04,s.p));
  // nhìn từ trên: ghế xe, nôi xách tay, em bé nằm nghiêng ngủ
  bg('#3a4a9e','#4a5ab8');for(let i=0;i<9;i++)for(let j=0;j<6;j++){dot(60+i*230+(j%2)*115,60+j*200,30,'#5a6ccf');dot(60+i*230+(j%2)*115,60+j*200,14,'#8b9af0')}box(1480,-200,26,1500,'#2a3580');box(-40,-200,26,1500,'#2a3580');
  softShadow(980,600,640,400,.4);oval(960,560,620,390,DONG2);oval(950,548,604,376,'#d9793a');for(let i=0;i<40;i++){const a=i/40*TAU;oval(950+cos(a)*570,548+sin(a)*346,34,20,i%2?'#ffb873':'#e88a44',a+PI/2)}oval(950,548,524,304,'#fff0cf');oval(950,560,500,284,'#ffe1c4');box(520,360,330,370,'#ffffff',90);box(530,370,310,340,'#f3f0ff',84);
  curve(500,250,960,-90,1420,250,DONG2,40);curve(500,244,960,-98,1420,244,'#ffb873',22);
  // thân bé: lưng quay lên, đầu nằm trên gối
  const tho=1+.012*sin(s.t*2.2);at(950,560,0,tho);path('M-130-130C40-200 330-170 400-20C430 120 280 200 80 190C-60 186-150 130-160 40Z','#ffb48a');path('M-126-134C36-196 316-170 384-30C410 90 270 170 80 164C-60 160-146 110-156 30Z','#ffd0a8');
  // hai mảng mỡ nâu giữa bả vai ửng ấm
  if(k>0){const n=.75+.25*sin(s.t*3);glow(-30,10,330*k,'#ff7a1f',.75*n);for(const[x,y,a,b,r]of[[-54,-62,86,40,.5],[-54,76,86,40,-.5],[20,8,60,30,0]]){oval(x,y,a*k,b*k,'#c2561c',r);oval(x-6,y-6,a*.74*k,b*.66*k,'#ff9a3d',r)}for(let i=0;i<9;i++){const u=frac(s.t*.5+i/9),a=i*2.4;glow(-30+cos(a)*(80+240*u),10+sin(a)*(50+150*u),36,'#ffd98f',.8*sin(u*PI))}}
  path('M90-190C300-190 420-120 430 0C430 130 300 210 90 206C150 80 150-60 90-190Z',NGOC2);path('M100-186C300-186 410-116 418-6C416 116 300 190 104 192C160 76 160-56 100-186Z',NGOC);for(let i=0;i<9;i++)dot(210+(i%3)*80,-110+floor(i/3)*110+(i%2)*20,17,VANG);
  oval(-292,6,150,142,'#f0a27c');oval(-300,-2,144,136,'#ffd0a8');path('M-400-90C-330-160-210-150-170-70C-230-110-320-110-400-90Z','#a8623a');curve(-300,-130,-270,-190,-240,-150,'#a8623a',14);oval(-206,-6,24,34,'#ffb48a');curve(-392,-24,-370,-8,-348,-24,MAN2,9);curve(-392,56,-370,72,-348,56,MAN2,9);oval(-424,20,16,14,'#ffb48a');oval(-356,92,26,17,'#ff8a7a77');oval(-356,-62,26,17,'#ff8a7a77');curve(-444,8,-450,20,-444,34,'#c2564a',8);limb(-140,-120,-300,-176,90,90,-1,'#ffd0a8',56);dot(-304,-178,34,'#ffd0a8');done();
  // bàn tay người lớn kéo chăn
  {const q=w;limb(1700,1250,lerp(1560,1330,q),lerp(980,760,q),340,320,1,'#5e50d0',120);dot(lerp(1560,1330,q),lerp(980,760,q),66,'#b9694c');for(let i=0;i<4;i++)oval(lerp(1560,1330,q)-52,lerp(980,760,q)-40+i*27,40,16,'#c97a5c',.2)}
  // khí lạnh viền ngoài bị hơi ấm đẩy ra
  const R=lerp(520,1250,w);g.save();g.fillStyle=rgrad(930,560,R*.72,R*1.25,'#9fd0ff00','#9fd0ff88','#cfe6ffcc');g.fillRect(-500,-500,3000,2200);g.restore();for(let i=0;i<16;i++){const a=rand(i)*TAU,q=R*(1.0+.35*rand(i+3));at(930+cos(a)*q,560+sin(a)*q*.8,s.t*.4+i,.8);for(let j=0;j<3;j++){at(0,0,j*PI/3);line(-26,0,26,0,'#ffffffcc',6);done()}done()}
  done();vignette(.22,'#141a52')},
});

// ==== src/70-dem.js
// ===== ĐÊM: 58–63
KZ.enter({'dem-xuong':{type:'fade',len:.5,c:'#141a4a'},'tran-trui':{type:'wipe',dir:'left',len:.5},'dong-dan':{type:'push',dir:'up',len:.5},'thi-tham':{type:'zoom',x:960,y:430,len:.6},'ca-phe':{type:'wipe',dir:'right',len:.45},'ngu-day':{type:'fade',len:.6,c:'#0c0a2a'}});
// đầu người xem khi nằm: mặt hướng +x, xoay tùy ý. nham = 1 nhắm mắt
function dauBan(x,y,s,rot,o={}){const {nham=1,look=[.3,0],smile=.4,open=0,mood=0}=o;at(x,y,rot,s);dot(-30,-46,26,'#7a2d4d');oval(0,0,62,60,'#7a2d4d');oval(4,12,54,50,'#ffd0a1');clip(()=>g.ellipse(4,12,55,51,0,0,TAU),()=>path('M-60 6C-30 4-6-20 4-38C24-14 44-10 66-8L60-54H-64Z','#7a2d4d'));dot(-46,16,11,'#ffd0a1');oval(38,30,10,6,'#ff6f6f66');eyes(18,10,8.5,{gap:4,look,shut:nham,mood,bc:'#7a2d4d'});mouth(20,34,20,{smile,open});done()}
// giường có người nằm nhìn ngang; gốc giữa mép dưới nệm
function giuong(x,y,s,o={}){const {nham=1,tay=0,look,tho=T}=o;at(x,y,0,s);const h=6*sin(tho*1.6);softShadow(0,96,620,34,.45);for(const X of[-560,520])box(X,-10,44,110,'#5e2140',10);box(-620,-250,60,320,'#8a3a4e',26);box(-606,-240,26,300,'#b8566a',13);box(-580,-30,1160,70,'#8a3a4e',18);box(-566,-96,1130,80,'#fff0dc',34);box(-566,-60,1130,44,'#e8cbb8',22);path('M-540-104C-560-190-330-200-310-120C-300-90-520-80-540-104Z','#ffffff');
  dauBan(-392,-176+h*.4,1.25,-PI/2+.32,{nham,look});
  g.beginPath();g.moveTo(-318,-92);g.bezierCurveTo(-300,-190+h,-190,-226+h,-60,-214+h);g.bezierCurveTo(120,-214+h,180,-190,300,-250);g.bezierCurveTo(380,-280,420,-220,520,-190);g.quadraticCurveTo(580,-140,560,-50);g.lineTo(-300,-50);g.closePath();fill('#5a48c8');g.save();g.clip();for(let i=0;i<9;i++)curve(-260+i*100,-260,-220+i*100,-140,-280+i*104,-40,i%2?'#8f80ff':'#7566e8',34);curve(-318,-92,-250,-210+h,-60,-214+h,'#c9c0ff',26);g.restore();if(tay>0){const p=limb(-250,-170,lerp(-200,-470,tay),lerp(-150,-330,tay),110,110,1,'#7a6cf0',36);dot(p[0],p[1],21,'#ffd0a1')}done()}
KZ.film({
'dem-xuong'(s){const l=s.hit('switch off'),b=s.on('The market does not',1.5,.5,inOut),toi=clamp((l+.05)/.18);camera(lerp(820,960,b),lerp(330,1290,b),lerp(1.22,1.0,smooth(clamp(s.t/2)))+.0*b);
  // tầng dưới: khu chợ vẫn sáng
  at(0,740);troiCho({y:600,c:['#141a52','#3a3a9a','#c4609a','#ffb380']});phoXa(300+s.t*12,560,{c1:'#7a4a9e',c2:'#2a5a8e'});choTang(1);at(1500,980,0,1.0);done();at(330,1000,.03*sin(s.t*2));done();done();
  // tầng trên: phòng ngủ
  box(-600,-900,3200,1560,vgrad(-300,660,'#2c3488','#4a4aa8','#6a5ab8'));for(let i=0;i<14;i++)for(let j=0;j<8;j++)spark(-120+i*170+(j%2)*85,-260+j*120,9,'#8f8ae866');
  box(1180,-60,470,470,'#c9c0ff',235);clip(()=>g.arc(1415,175,212,0,TAU),()=>{g.fillStyle=vgrad(-60,400,'#10164a','#3a4ab0');g.fillRect(1180,-60,480,480);for(let i=0;i<22;i++)dot(1200+rand(i)*430,-40+rand(i*3)*420,2+2*rand(i),'#fff');moon(1460,130,66,{c:'#fff0cf'});hills(330,'#1c2470',{amp:20,seed:3,base:500})});box(1406,-40,18,430,'#c9c0ff');box(1200,166,430,18,'#c9c0ff');poly([[1230,400],[1600,400],[1360,660],[760,660]],'#c9d6ff1f');
  box(-600,650,3200,24,'#8a5a8e');const den=1-toi;
  // tủ đầu giường và đèn ngủ
  box(120,440,190,214,'#6b2a4a',14);box(136,470,158,70,'#8a3a5a',10);dot(215,505,9,VANG);if(den>0)glow(214,330,620*den,'#ffd98f',.75);line(214,440,214,350,MAN2,12);path('M140 356L176 236H252L288 356Z',mix('#6a6aa8',VANG,den));
  giuong(880,612,1.12,{nham:clamp((s.t-s.at('You lie down')-.5)/.3),tay:bump(l,-.7,-.1,.2,.8),look:[-.4,.2]});
  if(toi>0){g.save();fade(.34*toi*(1-.0*b));box(-600,-900,3200,1560,'#0a0c3a');g.restore();for(let i=0;i<3;i++){const u=frac(s.t*.32+i/3);g.save();fade(sin(u*PI)*toi);text(420+120*u+i*14,310-200*u,'z',60+50*u,{c:'#dfe4ff',w:900,qa:false});g.restore()}}
  // sàn nhà cắt ngang
  box(-600,662,3200,86,'#3a1840');box(-600,662,3200,18,'#b8566a');for(let i=0;i<22;i++)box(-560+i*150,692,120,40,i%2?'#5e2a50':'#4e2046',8);
  done();vignette(.35,'#080a2e')},
'tran-trui'(s){const r=s.hit('loses all'),b=s.on('Only the bare metal',.9,.3,inOut),n=s.hit('called adenosine'),mk=clamp((n+.15)/.5),co=s.hit('bare metal');
  camera(lerp(1050,860,b),lerp(610,600,b),lerp(1.9,1.22,b),lerp(.05,0,b));
  // mái chợ đêm, trăng to
  bg('#0c1046','#27308a','#6a4aa8','#c4708f');stars({n:90,a:.8});glow(1300,330,520,'#dfe6ff',.5);moon(1300,330,190,{c:'#f4ecd8'});phoXa(1300,900,{c1:'#3a3f94',c2:'#23296e'});for(let i=0;i<4;i++)cloud(200+i*560+14*s.t,470+60*(i%2),1,'#4a4a9e');
  for(let i=0;i<3;i++)day(-60+i*700,610+20*i,700+i*700,640,120,'#0a0c34',5,6,.7);
  // sống mái ngói
  box(-300,884,2600,500,'#2a1450');for(let r=0;r<4;r++)for(let i=0;i<24;i++){const X=-120+i*92+(r%2)*46,Y=890+r*62;dot(X,Y+20,50,dark('#7a2a5e',.1+r*.14));dot(X,Y+12,44,mix('#a83e6e','#4a1c56',r*.26))}
  const X=1010,Y=712,run=co>0?.05*sin(s.t*30)*exp(-max(0,co-.4)*.7):0;
  // ba hạt rời đầu, lăn xuống mái rồi tan thành bụi sáng
  const con=max(0,3-floor(max(0,(r+.45)/.38)+(r>-.45?1:0)));
  const ao=outBack(clamp((co-1.1)/.5));at(X,Y,run);xu(0,0,1,{b:con,sh:con===3?1:con?.5:.1,look:con?[.2,-.9]:ao>.5?[-.3,.1]:[0,.8],mood:1,smile:-.4,open:r>-.4&&con?.5:.05,lid:ao>.5?.2:0,lh:ao>.3?[-60,58]:co>-.1?[-40,40]:[-130,-60],rh:ao>.3?[60,58]:co>-.1?[40,52]:[130,-60],seed:3,bong:true});if(ao>0){g.save();fade(ao*2);g.translate(0,(1-ao)*-190);aoNgu(0,0,1);g.restore()}done();
  for(let k=0;k<3;k++){const u=r+.45-k*.38;if(u<0||u>1.7)continue;const p=hatXu(2-k,{t:s.t,seed:3}),d=k%2?1:-1,bx=X+p[0]+d*u*330,by=min(Y+p[1]-300*u+980*u*u,Y+130-90*abs(sin(u*7)));g.save();fade(1.7-u);dot(bx+3,by+4,30,dark(SAN,.4));dot(bx,by,29,SAN);shine(bx,by,29,.7);g.restore();burst(X+p[0],Y+p[1],u,{n:8,r:110,size:9,dur:.4,seed:k+3,c:[VANG,SAN4]})}
  if(co>.2)for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(.6*sin(u*PI)*b);curve(1180+u*120,640+i*60,1230+u*120,610+i*60,1290+u*120,640+i*60,'#dfe6ff',8);g.restore()}
  // thẻ tên thả xuống bằng dây
  if(mk>0){const y=lerp(-160,300,elastic(clamp((n+.15)/1.1)));at(480,120,.06*sin(s.t*2.2)*1);line(-200,-200,-200,y-60,'#0a0c34',7);line(200,-200,200,y-60,'#0a0c34',7);box(-330,y-70,660,150,dark(DONG2,.3),22);box(-336,y-80,660,150,'#a8683c',22);box(-318,y-62,624,114,'#c98a52',14);text(-6,y-3,'ADENOSINE',92,{c:MAN2,w:900});done()}
  done();vignette(.4,'#07082a')},
'dong-dan'(s){const g0=s.hit('slowly gather'),b=s.on('slowly gather',1.0,.4,inOut),q=s.on('The longer the cat',3.0,0,x=>x),m=s.hit('the more there was');camera(lerp(1150,960,b),lerp(600,500,b),lerp(.98,1.0,b));
  // cửa sổ đêm, trăng chạy một vòng
  bg('#2a2a78','#4a3f98','#7a5ab0');for(let i=0;i<16;i++)box(-200+i*160,-200,80,1100,'#ffffff08');
  const wx=960,ww=lerp(760,1200,b);box(wx-ww/2-40,60-90*b,ww+80,700+60*b,'#c9a0c8',30);box(wx-ww/2,100-90*b,ww,630+60*b,vgrad(100,720,mix('#0c1046','#3a2a7a',q),mix('#3a4ab0','#ff9a8a',q)),16);clip(()=>g.rect(wx-ww/2,100-90*b,ww,690),()=>{for(let i=0;i<50;i++)dot(wx-600+rand(i)*1200,20+rand(i*3)*560,2+2*rand(i+2),'#ffffffcc');const u=clamp(s.p*.35+q*.6);moon(wx-560+u*1150,420-330*sin(u*PI),74,{c:'#fff0cf'});phoXa(700,650,{c1:'#2c3484',c2:'#1c2264'})});box(wx-9,100-90*b,18,690,'#c9a0c8');
  box(-300,770,2600,60,'#d9b0c4');box(-300,820,2600,600,'#5a3f7a');for(let i=0;i<8;i++)box(-100+i*300,850,240,300,'#4a3368',16);
  // người ngủ say ở góc xa
  if(b<1){g.save();fade(1-b);at(330,1010,0,.9);giuong(0,0,1,{});done();g.restore()}
  // mèo: xa rồi cận, trong đầu lộ một góc não
  const k=lerp(1.0,2.75,b),X=lerp(1300,960,b),Y=lerp(778,1500,b),mt=clamp(q*1.1-.1);meo(X,Y,k,{look:b<.3?[-.9,.2]:[.15*sin(s.t*3),-.5+.3*mt],lid:.62*mt});
  if(b>.35){const hx=X,hy=Y-330*k,p=clamp((b-.35)/.4);g.save();fade(p);
    // vùng não trong suốt trên trán
    const na=()=>{g.moveTo(hx-250,hy-150);g.bezierCurveTo(hx-300,hy-330,hx-120,hy-400,hx,hy-360);g.bezierCurveTo(hx+120,hy-400,hx+300,hy-330,hx+250,hy-150);g.bezierCurveTo(hx+130,hy-104,hx-130,hy-104,hx-250,hy-150)};g.beginPath();na();fill('#ffb3c8');clip(na,()=>{g.fillStyle=vgrad(hy-400,hy-100,'#ffc9d6','#e07a9e');g.fillRect(hx-320,hy-420,640,340);for(let i=0;i<8;i++)curve(hx-270+i*74,hy-400,hx-230+i*70+(i%2?30:-30),hy-300,hx-270+i*78,hy-170,'#c4557f88',12);
      // một góc tối nơi xu trọc đọng lại như tuyết
      oval(hx+60,hy-150,176,120,'#6a2a6e');const N=floor(clamp((g0-.2)*.05,0,.12)*60+q*54);for(let i=0;i<N;i++){const f=clamp((N>=60?2:1)*0+ (g0*7-i*.7)),row=floor(sqrt(i*1.15)),X1=hx+60+(rand(i*3)-.5)*(290-row*18),Y1=hy-66-row*19;cham(X1,lerp(hy-420,Y1,outCubic(clamp(f+.0))),17,0)}});g.beginPath();na();pen('#fff0f4',9);g.restore();
    // đồng hồ chạy nhanh trên bệ cửa
    const cx=1630,cy=640,a=s.t*.4+q*TAU*1.5;dot(cx+8,cy+10,128,MAN2);dot(cx,cy,126,SAN);dot(cx,cy,104,KEM);for(let i=0;i<12;i++)line(cx+cos(i*TAU/12)*84,cy+sin(i*TAU/12)*84,cx+cos(i*TAU/12)*96,cy+sin(i*TAU/12)*96,MAN2,6);line(cx,cy,cx+cos(a/12-1)*52,cy+sin(a/12-1)*52,MAN2,13);line(cx,cy,cx+cos(a)*80,cy+sin(a)*80,SAN2,9);dot(cx,cy,11,MAN2);for(const d of[-1,1])line(cx+d*70,cy+100,cx+d*92,cy+134,MAN2,16)}
  done();vignette(.4,'#0a0830')},
'thi-tham'(s){const w=s.hit('whispers'),e=s.hit('enough for today'),b=s.on('Many scientists think',.5,.2,inOut),y=s.hit('you get sleepy');
  const A=()=>{const ng=outBack(clamp((s.t-.25)/.5)),mm=clamp((e+.2)/1.6);camera(lerp(1040,960,s.p*2),lerp(520,560,s.p*2),lerp(1.0,1.16,clamp(s.p*2)),-.03);bg('#160a3c','#2c1a6e','#5a2a7e');for(let i=0;i<7;i++)noron(-40+i*330,330+100*sin(i*2),.7,{seed:i%4+1,c:'#33247a'});motes(24,{c:'#b9a8ff',a:.5,r:5});
    // tế bào khổng lồ quay mặt nghe, cành cây to có hàng ghế
    noron(1470,470,2.15,{seed:2,c:'#6a58d8',sang:.55*(1-mm),mat:0});at(1420,440,0,1.0);eyes(0,0,74,{gap:2.7,look:[-.85,.35],lid:lerp(.05,.85,mm),lidc:mix('#e0a860','#5a49c8',mm),mood:.3,shut:mm>.98?1:undefined,bc:MAN2});mouth(-30,128,110,{smile:.5,open:e>.3&&e<1.3?.7*sin((e-.3)*PI):0});done();
    g.beginPath();g.moveTo(-200,1010);g.bezierCurveTo(300,900,800,900,1300,740);pen('#3a2a8a',150);g.beginPath();g.moveTo(-200,990);g.bezierCurveTo(300,880,800,880,1300,720);pen('#6a58d8',118);for(let i=0;i<9;i++)dot(20+i*140,940-i*20+(i>5?-(i-5)*22:0),16,'#8b7cf5');
    ghe(230,872,1.55,-.06);ghe(960,790,1.4,-.18);const Xc=590,Yc=lerp(480,700,ng);ghe(590,846,1.75,-.05);troc(Xc,Yc,1.16,{look:[.95,-.45],smile:.5,open:w>-.2?.2+.25*abs(sin(s.t*8)):0,pose:'sit',lid:.3,lh:[-108,96],rh:w>-.3?[96,-26]:[112,96],seed:4});
    // sóng thì thầm
    if(w>-.1)for(let i=0;i<5;i++){const u=frac((s.t-s.at('whispers'))*.7-i/5);if(w<i*.28)continue;const r=140+u*430;g.save();fade(.85*sin(u*PI));ring(690,650,r,'#ffe9b8',13,-.72,.12);g.restore()}cayBui(1840,1160,1.0,'#1a0f4a');done()};
  const B=()=>{const im=clamp((s.t-s.at('Many scientists think')-.1)/2.4);camera(960,lerp(520,560,b),lerp(1.25,.96,b));bg(mix('#1c1058','#0a0828',im),mix('#3a2288','#1a1450',im),mix('#7a3a9a','#2e1c5e',im));
    // rừng tế bào tắt dần từ xa tới gần
    for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const X=960+(i-(5-r)/2)*(330+r*110),Y=300+r*190+30*sin(i*2.3+r),d=clamp(im*2.6-((i*2+r*3)%7)/5);noron(X,Y,.5+r*.24,{seed:(i+r)%5+1,c:lay(['#5a49c8','#8b4fb8','#2a6a9e'],i+r),sang:.95*(1-d),mat:1,lid:d*.9,shut:d>.95?1:undefined,smile:.5,look:[0,.3]})}
    // người xem ngáp, phía trước
    const m=clamp((y+.7)/.5);if(m>0){const z=sin(clamp((y+.2)/1.3)*PI);at(960,lerp(1500,1130,outBack(m)),0,2.6);path('M-120 40C-130-40-80-70 0-74C80-70 130-40 120 40Z','#7a6cf0');box(-20,-100,40,40,'#e0a884',14);done();dauBan(945,lerp(1300,790,outBack(m))-10*z,2.7,-.05*z,{nham:clamp(.45+y),smile:.2,open:z,mood:.6});const h=limb(1190,1120,lerp(1240,1110,z),lerp(1080,930,z),170,170,-1,'#6a5ce0',70);dot(h[0],h[1],42,'#ffd0a1')}
    done()};
  if(b<1)A();if(b>0){g.save();fade(clamp(b*1.4));B();g.restore()}vignette(.42,'#0a0428')},
'ca-phe'(s){const c=s.hit('Caffeine just'),b=s.on('takes the same chairs',.8,.55,inOut),n=s.hit('nobody can deliver'),dl=s.hit('deliver the message');
  const A=()=>{camera(960,540,lerp(1.32,1.05,smooth(s.p*2.2)),lerp(-.2,.06,s.p*2));bg('#1f7f86');for(let i=0;i<9;i++){box(-400+i*330,-600,165,2300,'#2a9a98');box(-700,-500+i*330,3400,165,'#ffffff12')}
    // nhìn từ trên: tách, đĩa, bánh, tờ báo
    at(330,300,-.3);box(-220,-260,460,560,'#0f5a66',10);box(-230,-272,460,560,KEM,10);for(let i=0;i<9;i++)box(-196,-120+i*42,i%3===2?250:390,16,'#c9b89a',6);box(-196,-236,390,84,'#8a7ac8',6);done();
    softShadow(990,590,470,440,.4);dot(970,550,410,'#fff6e4');dot(970,550,380,'#ffe6c4');ring(970,550,300,SAN,20);box(1230,500,270,96,'#d8434f',48);box(1246,512,220,72,'#ff7a6a',36);dot(970,550,280,'#d8434f');dot(962,540,268,SAN);dot(970,550,232,'#3a1a14');dot(966,546,226,'#6b3520');
    for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<60;i++){const u=i/60,a=u*TAU*1.6+k*TAU/3+s.t*1.7,r=u*200;i?g.lineTo(966+cos(a)*r,546+sin(a)*r):g.moveTo(966+cos(a)*r,546+sin(a)*r)}pen(k%2?'#c98a5a':'#e8b98a',16)}
    for(let i=0;i<5;i++){at(1560+80*cos(i*2.2),860+60*sin(i*2.9),i*1.3);oval(4,5,38,26,'#1a0c14aa');oval(0,0,38,26,'#5a2c1a');curve(-34,0,0,10,34,0,'#2a120c',6);done()}
    // "không cho thêm xu": một xu bật ra rồi bị gạch
    const x0=s.hit('more coins');if(x0>-.6&&c<0){const u=clamp((x0+.6)/.4);xn(970,lerp(550,420,outBack(u)),110*u,3,1,.1*sin(s.t*6),1,1);if(x0>0){const v=outCubic(x0*4);line(840,290,lerp(840,1100,v),lerp(290,560,v),MAN2,40);line(840,290,lerp(840,1100,v),lerp(290,560,v),SAN2,26)}}
    // caffeine nhảy khỏi tách
    if(c>-.3)for(let i=0;i<5;i++){const u=clamp((c+.3-i*.12)/.75);if(u<=0)continue;const a=-2.7+i*.62,r=u*760;cafe(970+cos(a)*r,550+sin(a)*r*.8-120*sin(u*PI),(.6+.75*u),{rot:u*4*(i%2?1:-1)})}
    for(let i=0;i<4;i++){const u=frac(s.t*.35+i/4);g.save();fade(.35*sin(u*PI));blob(900+i*50,460-u*150,60+90*u,'#fff6e4',{seed:i,amp:.2});g.restore()}done()};
  const B=()=>{const sh=0;const zz=s.on('nobody can deliver',1.3,.2,inOut);camera(lerp(lerp(1040,900,smooth(clamp((s.t-s.at('takes the same chairs'))/2))),1420,zz),lerp(570,680,zz),lerp(1.04,1.7,zz),lerp(.02,-.05,zz));bg('#1a0c44','#3a2288','#8a4a9e');for(let i=0;i<6;i++)noron(80+i*380,250+70*sin(i*2),.75,{seed:i%4+1,c:'#4a379e'});glow(960,1000,900,'#ffd98f',.25);
    // lưng tế bào như ngọn đồi phát sáng, ba ghế
    path('M-300 1300C-200 860 400 800 960 800C1500 800 2100 880 2300 1300Z','#c98a2a');path('M-300 1310C-190 880 410 822 950 822C1480 822 2060 900 2240 1310Z','#ffc45a');for(let i=0;i<8;i++)curve(-100+i*300,1200,0+i*290,1010,-30+i*300,860+30*abs(i-3.5)*.6,'#ffe0a088',16);eyes(760,1000,62,{gap:2.8,look:[.7,-.8],mood:.4,shut:undefined});
    for(let i=0;i<3;i++){const X=420+i*330,Y=[800,776,772][i],k=clamp((s.t-s.at('takes the same chairs')+.1-i*.22)/.4);ghe(X,Y,1.9);if(k>0)cafe(X,lerp(Y-700,Y-134,outBack(k)),1.25,{ngoi:1,rot:.05*sin(s.t*5+i)})}
    // xu trọc cầm thư, không còn chỗ
    const X=lerp(2100,1570,outCubic(clamp((s.t-s.at('takes the same chairs')-.5)/.9)));troc(X,740,1.2,{look:n>0?[-.9,.1]:[-.8,-.2],mood:.9,smile:-.4,open:n>-.1&&n<.9?.5:0,lid:.15,dir:1,rot:dl>.3?.06:0,lh:[-140,dl>.2?70:-40],rh:[124,90],seed:2});at(X-168,dl>.2?838:706,-.2+.05*sin(s.t*3));box(-64,-44,128,88,'#c9b89a',8);box(-68,-50,128,88,KEM,8);poly([[-68,-46],[-4,8],[60,-46]],'#e8b98a');dot(-4,4,14,SAN);done();
    cayBui(60,1180,1.1,'#2a1450');done()};
  if(b<1)A();if(b>0){clip(()=>{const e=b*1.4;g.moveTo(W*(1-e),0);g.lineTo(W+9,0);g.lineTo(W+9,H);g.lineTo(W*(1-e)+W*.3,H);g.closePath()},B)}vignette(.3,'#14062e')},
'ngu-day'(s){const f=clamp((s.t-.5)/max(1,s.at('In rats')-.3)),b=s.on('In rats',1.5,.45,inOut),k=clamp((s.hit('gained fresh coins')+.5)/2.2);
  camera(lerp(960,980,b),lerp(lerp(1500,650,smooth(f)),560,b),lerp(1.35,1,b),0);
  // hang chuột tròn, trăng ngoài cửa hang
  if(b>0){bg('#2a1430','#4a2240');for(let i=0;i<60;i++)dot(rand(i)*2100-90,rand(i*3)*1200-60,14+26*rand(i+4),i%2?'#5e2c4a':'#3a1a38');dot(1600,240,230,'#141a52');clip(()=>g.arc(1600,240,214,0,TAU),()=>{g.fillStyle='#26308a';g.fillRect(1380,20,440,440);stars({n:140,a:.8});moon(1650,200,60,{c:'#fff0cf'});for(let i=0;i<14;i++)curve(1400+i*30,460,1410+i*30,390,1396+i*32+10*sin(s.t+i),340,'#0f5a5a',10)});
    for(let i=0;i<70;i++){const a=rand(i)*PI;line(960+cos(a)*860-120,900+130*rand(i+3),960+cos(a)*860+120,930+130*rand(i+8),lay(['#d9a05a','#b8783a','#f0c98a'],i),13)}
    // chuột cuộn tròn: thân, đuôi, tai, đầu to ở bên trái
    const h=1+.014*sin(s.t*1.7);at(1180,760,0,1.0,h);path('M-420 190C-520-60-360-330-20-340C360-350 560-120 520 90C500 230 300 250 0 250C-200 250-360 250-420 190Z','#5a4a78');path('M-400 170C-496-50-344-314-20-322C340-332 536-116 500 78C470 200 290 226 0 226C-190 226-340 226-400 170Z','#8a78ae');path('M-120-300C160-360 440-240 480-20C420-160 200-250-120-300Z','#a898cc');g.beginPath();g.moveTo(460,150);g.bezierCurveTo(560,330,60,330,-420,270);pen('#e88a9e',34);oval(330,200,90,50,'#6a5a8e');done()}
  else bg('#1c1048','#2e1a5e');
  // đầu chuột / lòng não: các kệ từng tầng sáng lên
  const dau=()=>{g.moveTo(170,900);g.bezierCurveTo(130,560,330,300,640,300);g.bezierCurveTo(980,300,1180,560,1150,800);g.bezierCurveTo(1130,960,900,1000,640,1000);g.bezierCurveTo(420,1000,220,1010,170,900)};
  const z=1-b,ke=(x0,y0,w,n,row,all)=>{for(let r=0;r<row;r++){const Y=y0-r*(all?200:94),on=clamp((all?f:.35+.65*k)*(row+.5)-r);if(on>0)glow(x0+w/2,Y-40,w*.5,'#ffb84d',.32*on);box(x0,Y,w,all?22:13,'#a8683c',6);box(x0,Y+(all?16:9),w,8,'#5e2a2a',4);for(let i=0;i<n;i++){const u=clamp(on*1.5-i/n*.7);if(u<=0)continue;const q=w/n;for(let j=0;j<2;j++)cham(x0+q*(i+.5)+(j?q*.25:-q*.1),Y-(all?26:15)-j*(all?34:20)-(1-outBack(u))*60,(all?23:13.5)*u)}}};
  if(b<1){g.save();fade(1-clamp(b*3-.25));for(let i=0;i<4;i++){box(120+i*560,-600,26,2900,'#7a3a3a',8)}for(let i=0;i<3;i++)ke(146+i*560,1960,534,9,10,1);for(let i=0;i<6;i++){const u=frac(s.t*.22+i/6);glow(300+i*280,1900-u*1500,90,'#ffd98f',.4*sin(u*PI))}g.restore()}
  if(b>0){g.save();fade(clamp(b*6));
    dot(520,330,150,'#5a4a78');dot(512,322,138,'#8a78ae');dot(516,330,92,'#e88a9e');dot(930,340,170,'#5a4a78');dot(922,330,156,'#a898cc');dot(926,340,106,'#ff9fb0');
    g.beginPath();dau();fill('#5a4a78');at(-8,-12);g.beginPath();dau();fill('#a898cc');done();
    // cửa sổ vào não ở phía sau đầu
    const no=()=>g.ellipse(790,560,300,196,.12,0,TAU);g.beginPath();no();fill('#2e1250');clip(no,()=>{g.fillStyle='#3a1a5e';g.fillRect(400,300,800,600);ke(480,700,300,9,4,0);ke(806,730,290,9,4,0);box(786,330,14,500,'#7a3a3a',5)});g.beginPath();no();pen('#ffe0c4',12);
    curve(330,800,390,836,450,800,MAN2,13);curve(300,776,316,790,328,804,MAN2,8);oval(166,872,40,32,'#ff8a9e');oval(156,862,14,9,'#ffd0d8');curve(210,930,270,960,330,936,MAN2,9);for(let i=0;i<4;i++)curve(230,890+i*9,60,860+i*34,-20+i*12,850+i*50+6*sin(s.t*2+i),'#ffffff88',5);oval(420,890,60,30,'#ff8a9e55');
    for(let i=0;i<3;i++){const u=frac(s.t*.3+i/3);g.save();fade(sin(u*PI));text(1190+150*u,400-240*u,'z',70+60*u,{c:'#dfe4ff',w:900,qa:false});g.restore()}g.restore()}
  done();vignette(.45,'#0a0424')}
});

// ==== src/72-ruong.js
// ===== CÁI RƯƠNG VÀ DÒNG SÔNG: 64–71
KZ.enter({'de-danh':{type:'iris',x:960,y:470,len:.6},'mot-tuan':{type:'push',dir:'left',len:.45},'cui-kho':{type:'wipe',dir:'left',len:.5},'khong-phai-kim-loai':{type:'fade',len:.4,c:'#1a0a10'},'ngung-day':{type:'cut'},'khong-binh-yen':{type:'fade',len:.8,c:'#22344e'},'dong-song':{type:'fade',len:.6,c:'#0a0a1e'},'hinh-giu':{type:'zoom',x:960,y:420,len:.6}});
// rương kho báu: gốc giữa đáy, mo = 0..1 nắp, day = 0..1 đầy xu
function ruong(x,y,s,o={}){const {mo=0,day=1,sau=1,c='#8a3f2a',sang=1}=o,c2=dark(c,.35);at(x,y,0,s);if(sau)softShadow(0,6,420,40,.45);
  const nap=mo*1.0;// nắp phía sau
  if(mo>.02){g.save();g.translate(0,-270);path(`M-330 0L-300 ${-250*nap}Q0 ${-330*nap} 300 ${-250*nap}L330 0Z`,c2);path(`M-296-6L-272 ${-222*nap}Q0 ${-296*nap} 272 ${-222*nap}L296-6Z`,'#4a1c30');for(const X of[-190,190])path(`M${X-22} 0L${X*.92-20} ${-262*nap}H${X*.92+20}L${X+22} 0Z`,VANG);g.restore();oval(0,-268,322,46,'#2a0c1e');
    if(day>0){glow(0,-330,520*sang,'#ffcf5a',.55*sang*mo);const N=floor(46*day);for(let i=0;i<N;i++){const r=floor(i/12),j=i%12;xn((j-5.5)*48*(1-r*.16)+10*rand(i),-262-r*30*day-10*rand(i+3),27,3,sang>.5?1:0,(rand(i*3)-.5)*1.6,1,1)}}}
  box(-330,-270,660,270,c2,22);box(-330,-270,640,258,c,20);for(let i=0;i<3;i++)box(-316,-196+i*66,612,7,c2,3);for(const X of[-210,170]){box(X,-270,46,262,dark(VANG,.25));box(X,-270,36,262,VANG);dot(X+18,-236,8,DONG2);dot(X+18,-40,8,DONG2)}
  if(mo<=.02){path('M-336-262C-336-420 336-420 336-262Z',c2);path('M-330-268C-326-412 316-412 316-268Z',lite(c,.1));for(const X of[-210,170])path(`M${X}-268Q${X+6}-370 ${X+18}-378Q${X+34}-370 ${X+36}-268Z`,VANG)}
  box(-46,-300,84,104,dark(VANG,.3),12);box(-46,-304,78,98,VANG,12);dot(-7,-262,13,MAN2);path('M-14-258H0L4-226H-18Z',MAN2);done()}
// bao xu có đốm sáng lấp ló
function baoXu(x,y,s,o={}){const {rot=0,mieng=1}=o;at(x,y,rot,s);softShadow(0,4,150,20,.35);path('M-150-10C-200-130-120-250-50-280H50C120-250 200-130 150-10Q0 22-150-10Z','#7a3a22');path('M-144-16C-190-130-116-244-50-274H30C96-244 172-130 130-20Q0 12-144-16Z','#c97a3c');curve(-110,-60,0,-20,100,-70,'#a85c28',11);curve(-120,-140,-90,-190,-60,-230,'#e8a868',14);if(mieng){for(let i=0;i<6;i++)cham(-44+i*18,-290-12*(i%2),17);path('M-60-268H60L74-300Q0-270-74-300Z','#a85c28')}box(-60,-278,120,20,SAN2,9);xn(0,-126,46,0,1,0,1,0);done()}
// đệm vẽ phụ: vẽ hình làm khuôn rồi đổ dòng chảy vào trong
const DEM={};function khuon(key,hinh,dong){const c=DEM[key]||(DEM[key]=Object.assign(document.createElement('canvas'),{width:W,height:H})),keep=g;g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.lineCap=g.lineJoin='round';g.save();hinh();g.restore();g.globalCompositeOperation='source-atop';g.save();dong();g.restore();g.globalCompositeOperation='source-over';g=keep;g.save();g.drawImage(c,0,0);g.restore()}
// dòng xu: nước vàng ngọc với vệt trôi và đốm xu, chảy theo hướng xuống
function dongXu(t,o={}){const {n=170,v=.35,r=13,x0=300,x1=1620}=o;g.fillStyle=vgrad(0,H,'#ffdf8a','#ff9a3d','#1db997','#0f8f9a');g.fillRect(0,0,W,H);for(let i=0;i<34;i++){const X=x0+(i+.5)*(x1-x0)/34;g.beginPath();for(let k=0;k<=18;k++){const Y=k*66-40,q=X+26*sin(k*.55+i*.9-t*2.4)+14*sin(k*1.2+i);k?g.lineTo(q,Y):g.moveTo(q,Y)}pen(i%3?alpha('#fff6c8',.3):alpha('#ff6a3d',.35),i%3?7:13)}for(let i=0;i<n;i++){const u=frac(rand(i)+t*v*(.7+.6*rand(i+7))),X=x0+rand(i*3)*(x1-x0);cham(X+26*sin(u*10+i),u*(H+80)-40,r*(.7+.7*rand(i+2)))}}
KZ.film({
'de-danh'(s){const m=s.hit('one minute'),b=s.on('Why not save up',.7,.2,inOut),h=s.hit('a big chest'),sh=shake(h>.15&&h<.6?22*(1-(h-.15)/.45):0);
  const A=()=>{camera(lerp(1000,960,s.p),540,lerp(1.0,1.1,s.p),.02);bg('#ffb27a','#ffd9a3');rays(960,560,{a:.22,c:'#fff3c8',n:16,sp:.02});for(let i=0;i<14;i++)for(let j=0;j<8;j++)dot(60+i*150+(j%2)*75,50+j*140,9,'#ff9a6a88');
    // xu ngồi trên đồng hồ cát khổng lồ, cát là chính các xu
    const X=1330;at(X,1010);softShadow(0,8,360,34,.35);box(-300,-60,600,70,DONG2,20);box(-300,-66,600,56,'#c9683c',20);path('M-230-70C-230-300-40-330-40-420C-40-510-230-540-230-770H230C230-540 40-510 40-420C40-330 230-300 230-70Z','#ffffff66');const u=clamp(s.t/7.4);path(`M${-206} -70Q0 ${-90-210*u} 206-70Z`,DONG);for(let i=0;i<34*u+4;i++){const a=(i*.618%1-.5)*2;cham(a*190*(1-i/60),-84-i*4.4*u,17)}path(`M${-190+130*u} ${-690+190*u}H${190-130*u}L36-440H-36Z`,DONG);for(let i=0;i<18*(1-u);i++)cham((rand(i)-.5)*250*(1-u*.5),-670+190*u+rand(i+3)*90,17);for(let i=0;i<7;i++)cham(4*sin(i),-430+frac(s.t*1.4+i/7)*330,13);path('M-196-90C-196-250-70-320-60-400','#ffffff99',14);box(-300,-830,600,70,DONG2,20);box(-300,-836,600,56,'#c9683c',20);done();
    const ng=.05*sin(s.t*2);xu(620,560,2.5,{look:m>-.4&&m<1.4?[.95,.1]:[.1,-.15],mood:.5,smile:.35,open:.35*abs(sin(s.t*7)),rot:ng,lh:[-70,44+6*sin(s.t*3)],rh:m>-.4?[150,-34]:[136,56],seed:4,ng:.05*sin(s.t*3)});for(let i=0;i<4;i++)cayBui(-40+i*110,1180,.8,'#c94f52');done()};
  const B=()=>{const roi=inCubic(clamp((h+.35)/.5)),mo=outBack(clamp((h-.75)/.5));camera(960+sh[0],lerp(640,560,b)+sh[1],1.0,-.02);
    // phòng khách nhìn từ sát sàn
    bg('#2a8f98','#5cc7b8');for(let i=0;i<12;i++)box(-150+i*190,-300,90,1300,'#ffffff12');box(170,40,430,400,KEM,20);box(194,64,382,352,vgrad(64,416,'#ff9f7a','#ffe1ab'),12);clip(()=>g.rect(194,64,382,352),()=>{sun(400,330,50);hills(370,'#2aa08e',{amp:14,seed:3,base:450})});box(1460,470,520,400,'#7c1641',60);box(1430,620,560,280,SAN2,50);box(1440,610,540,120,SAN,40);
    line(1330,860,1330,330,MAN2,14);path('M1230 350L1280 220H1380L1430 350Z',VANG);box(-300,860,2600,600,'#b8683c');box(-300,860,2600,16,'#e8a868');for(let i=0;i<12;i++)line(-200+i*220,870,-700+i*330,1400,'#8a4426',7);oval(960,980,900,110,'#7a2a5e');oval(960,974,860,96,'#a8407f');
    const Y=lerp(-500,990,roi);if(mo>.05)rays(960,560,{a:.3*mo,c:'#ffe27a',n:18,sp:.04});ruong(960,Y,1.75,{mo,day:1});if(h>.15)puff(700,1000,h-.15,{n:9,r:240,c:'#ffe1c4',dur:.9}),puff(1240,1000,h-.15,{n:9,r:240,c:'#ffe1c4',dur:.9,seed:8});
    const j=h>.15?-abs(sin(clamp((h-.15)/.5)*PI))*120:0;xu(250,880+j,.95,{look:[.9,-.6],smile:.9,open:h>0?.7:.2,mood:h>0&&h<.8?.8:0,lh:h>.15&&h<.7?[-140,-80]:undefined,rh:[136,-60+10*sin(s.t*7)],seed:4,bong:true});done()};
  if(b<1)A();if(b>0){clip(()=>g.rect(0,0,W,H*b),B)}vignette(.26,'#3a0f2a')},
'mot-tuan'(s){const d=s.hit('about as much'),b=s.on('Coins for one week',.6,.2,inOut),xe=s.hit('you will need a truck');
  const A=()=>{const len=clamp((d+.9)/.35),e=max(0,d+.55),r=(len<1?-.24:-.24*exp(-e*2.6)*cos(e*7));camera(960,lerp(560,540,s.p*2),lerp(1.12,1.0,s.p*2));bg('#5a48c8','#8b7cf5','#ffb0a0');for(let i=0;i<8;i++)dot(130+i*250,180+90*sin(i*2),80+30*(i%3),'#ffffff10');hills(900,'#3a2a8a',{amp:30,seed:5});box(-300,940,2600,500,'#2c1f6e');
    // bập bênh sân chơi
    const px=960,py=800,L=640;path(`M${px} ${py-26}L${px-120} 950H${px+120}Z`,SAN3);path(`M${px} ${py-26}L${px-100} 946H${px+60}Z`,SAN2);const E=k=>[px+k*L*cos(r),py+k*L*sin(r)-22];at(px,py,r);box(-720,-26,1440,46,dark(VANG,.3),22);box(-720,-30,1440,36,VANG,18);for(let i=0;i<9;i++)box(-660+i*160,-30,60,36,SAN,4);done();dot(px,py,34,MAN2);
    const a=E(-.86),c=E(.86);if(s.t>.1){at(c[0],lerp(-500,c[1],inCubic(clamp((s.t-.55)/.45))),r,2.1);baoXu(0,0,1);done()}at(a[0],a[1],r);ban(0,8,1.95,{pose:'sit',look:[.9,-.1],smile:.9,open:len>.5&&e<1?.7:.2,mood:e<1?.5:0,lh:len>.5?[-90,-170]:undefined,rh:len>.5?[86,-170]:undefined});done();done()};
  const B=()=>{const X=lerp(900,1010,s.p),n=clamp((s.t-s.at('Coins for one week')-.25)/1.5)*7,ch=xe>.25?pow(xe-.25,2)*170:0;camera(1000,560,1.0,.02);bg('#5cc7d8','#bfeede','#ffe1ab');sun(260,230,80);clouds(4,{y0:90,y1:260,s:.9});city(760,{c:'#58a8b4',n:12,h:360,seed:5,lit:.4,win:'#dff7ea',dx:ch*.1});box(-300,760,2700,60,'#8fd6b0');box(-300,810,2700,600,'#4a3f78');box(-300,810,2700,18,'#8a7ac0');for(let i=0;i<9;i++)box(-200+i*280-ch%280,980,160,18,'#ffe1ab',8);
    const xep=[[0,0],[1,0],[2,0],[3,0],[.5,1],[1.5,1],[2.5,1]],lun=min(7,n)*6;at(300+ch,900);softShadow(560,14,760,46,.5);
    // thùng xe
    box(-40,-250+lun,940,60,'#5e2140',10);box(-40,-256+lun,940,44,'#8a3a4e',10);xep.forEach(([i,r],k)=>{const u=clamp(n-k);if(u>0)baoXu(105+i*222,-250+lun-r*188-(1-inCubic(u))*900+(u>=1&&n-k<1.4?-14*sin((n-k-1)/.4*PI):0),.86,{rot:.04*sin(k*3)})});box(-46,-330+lun,22,130,'#5e2140',6);box(884,-330+lun,22,130,'#5e2140',6);
    // đầu xe
    path(`M930 ${-560+lun*.4}H1150Q1210 ${-560+lun*.4} 1230 ${-420+lun*.4}L1250 ${-340+lun*.4}Q1330 ${-330+lun*.4} 1330 ${-250+lun*.4}V${-110+lun*.4}H930Z`,NGOC2);path(`M930 ${-566+lun*.4}H1140Q1196 ${-566+lun*.4} 1214 ${-426+lun*.4}L1236 ${-350+lun*.4}Q1310 ${-340+lun*.4} 1314 ${-260+lun*.4}V${-126+lun*.4}H930Z`,NGOC);path(`M1010 ${-510+lun*.4}H1130Q1160 ${-510+lun*.4} 1174 ${-430+lun*.4}L1186 ${-370+lun*.4}H1010Z`,'#dff7ea');dauBan(1080,-430+lun*.4,1.05,0,{nham:0,look:[.8,0],smile:.9,open:xe>0?.5:0});dot(1306,-190+lun*.4,26,VANG);box(1240,-140+lun*.4,110,40,'#5b2147',10);
    for(const Q of[110,330,700,1130]){const bep=1-.05*min(7,n);at(Q,-86,0,1.04+.04*min(7,n)*.5,1);dot(0,16-(1-bep)*40,0,MAN2);oval(0,2+(1-bep)*70,96,88*bep,MAN2);oval(0,2+(1-bep)*70,52,50,'#8b8d9f');for(let i=0;i<5;i++){const a=i*TAU/5+ch*.012;dot(28*cos(a),2+(1-bep)*70+28*sin(a),8,MAN2)}done()}
    if(xe>.2)smoke(-60,-90,{n:9,h:120,w:44,c:'#d8cfe8',lean:-240,sp:.7});done();const kx=n<7?floor(n):7;if(n>0&&n<7&&frac(n)>.9)shock(300+105+xep[kx][0]*222,640,.05,{r:80,dur:.2});done()};
  if(b<1)A();if(b>0){g.save();g.translate(W*(1-b),0);g.beginPath();g.rect(0,0,W,H);g.clip();B();g.restore()}vignette(.24,'#1a0f4a')},
'cui-kho'(s){const f=s.hit('fat and sugar'),c=s.on('that is firewood',.8,.25,inOut),k=s.on('It still has to pass',1.0,.3,inOut),mt=s.hit('the mint');
  // một cú lia dài qua kho lạnh sang lò đỏ. thế giới rộng 5200
  const cx=lerp(lerp(900,1500,smooth(clamp(s.t/4.2))),4180,k),z=lerp(lerp(.92,1.3,c*(1-k)),1.0,k);const mo_=smooth(clamp((s.t-.9)/1.5));camera(lerp(960,cx+(c*(1-k))*260,mo_),lerp(250,lerp(560,620,c*(1-k)),mo_),lerp(2.3,z,mo_),lerp(-.05,0,mo_));
  bg('#134a5e','#1f7a86');for(let i=0;i<10;i++){box(-600+i*330,-400,40,1400,'#0d3a4e');box(-560+i*330,-400,12,1400,'#2f97a0')}for(let i=0;i<7;i++){line(-300+i*520,-300,-300+i*520,60,MAN2,7);path(`M${-370+i*520} 110L${-330+i*520} 50H${-270+i*520}L${-230+i*520} 110Z`,'#e8f4e0');glow(-300+i*520,170,360,'#eaffd8',.3)}
  box(-900,900,4300,700,'#0d3a4e');box(-900,900,4300,16,'#58d3b8');for(let i=0;i<24;i++)box(-880+i*180,930,150,10,'#ffffff14',5);
  // kệ cao: tảng mỡ vàng chanh và khối đường trắng
  for(let q=0;q<5;q++){const X=-420+q*560;for(const e of[0,480])box(X+e,120,26,790,'#7a3a4a',6);for(let r=0;r<4;r++){const Y=310+r*196;box(X,Y,506,20,'#a8566a',5);const sua=clamp((f+1.0-.12*q)*2.5),n=(r+q)%2;if(n)for(let i=0;i<3;i++){const x=X+34+i*150,h=132;box(x+8,Y-h+8,134,h-8,'#a8842a',34);box(x,Y-h,134,h,'#ffd968',34);box(x+12,Y-h+12,80,26,'#fff2b8',13);dot(x+98,Y-46,13,'#e8b23a');dot(x+44,Y-34,9,'#e8b23a');if((i+r+q)%3===0){eyes(x+66,Y-70,13,{gap:2.6,shut:1});mouth(x+66,Y-44,24,{smile:.4,c:'#7a4a1a'})}}
      else for(let i=0;i<9;i++){const x=X+30+(i%5)*88+(i>4?44:0),y=Y-78-(i>4?78:0);box(x+5,y+5,78,74,'#7ab8c0',10);box(x,y,78,74,'#ffffff',10);box(x+10,y+10,32,14,'#d8f0f4',7);box(x+62,y+6,12,62,'#d8f0f4',5)}}}
  // băng chuyền chạy sang lò
  box(1200,830,2700,40,'#3a1440',20);box(1200,820,2700,30,'#6b2a4a',15);for(let i=0;i<24;i++){const X=1240+i*112;dot(X,866,26,'#1a0a2a');at(X,866,s.t*4);box(-20,-4,40,8,'#8a7a9a',4);done()}
  for(let i=0;i<13;i++){const X=1180+((i*215+s.t*230)%2790);if(X>3860)continue;const h=clamp((X-3560)/260);if(i%2){box(X-66,820-126,132,126,mix('#ffd968','#ff6a2a',h*.8),34);box(X-54,820-114,76,24,mix('#fff2b8','#ffd04d',h),12)}else{for(let j=0;j<3;j++)box(X-62+(j%2)*64-(j>1?-32:0),820-64-(j>1?64:0),60,60,mix('#ffffff','#ffb36b',h),9)}}
  // anh quản kho gánh mỡ như gánh củi, dán nhãn củi
  {const X=lerp(900,1750,smooth(clamp((s.t-1)/5)));dan(3,X,1010,1.55,{k:2,c:'#7a6cf0',di:1,look:[.6,-.2],smile:.6,lh:[-60,-215],rh:[60,-215]});at(X,662,-.05+.03*sin(s.t*9));for(let i=0;i<4;i++){const x=-150+i*78;if(c<.5){box(x,-66,72,80,'#ffd968',20);box(x+8,-58,40,16,'#fff2b8',8)}else{box(x-20,-60+(i%2)*10,250,42,i%2?'#8a4a2a':'#a8602f',20);oval(x+226,-39+(i%2)*10,17,21,'#e8b98a');ring(x+226,-39+(i%2)*10,9,'#8a4a2a',4)}}box(-120,-86,14,110,SAN2,6);box(100,-86,14,110,SAN2,6);done();if(s.hit('that is firewood')>0)puff(X,650,s.hit('that is firewood'),{n:8,r:170,c:'#fff2b8',dur:.8})}
  // xưởng đúc đỏ rực bên phải
  if(k>0){box(3380,-600,2600,2300,vgrad(-300,1100,'#4a0f2e','#a82a3a','#ff7a3a'));for(let i=0;i<9;i++)path(`M${3700+i*230}-600C${3660+i*230} 100 ${3760+i*230} 500 ${3690+i*230} 1200H${3820+i*230}C${3880+i*230} 500 ${3780+i*230} 100 ${3830+i*230}-600Z`,i%2?'#7c1641aa':'#c43a4eaa');box(3380,900,2600,700,'#4a0f2e');box(3380,900,2600,16,'#ff8a5c');glow(4120,560,820,'#ffb04d',.55);
    at(4060,900,0,1);path('M-330 0V-420C-330-690 330-690 330-420V0Z',SAN3);path('M-316 0V-420C-312-672 300-672 304-420V0Z',SAN2);for(let r=0;r<6;r++)for(let i=0;i<5;i++)box(-300+i*122+(r%2)*50,-560+r*96,104,80,alpha(SAN,.35),14);path('M-210-20V-240C-210-400 190-400 190-240V-20Z','#2a0a1e');glow(-10,-140,260,'#ff8a2a',.9);for(let i=0;i<4;i++)flame(-130+i*84,-24,1.6+.4*(i%2),{seed:i});eyes(-10,-480,40,{gap:3,look:[-.6,.6],mood:.2});box(-60,-880,120,240,SAN3,14);smoke(0,-870,{c:'#ffb38a',h:300,w:60});done();
    // máng trượt nhả xu mới
    path('M4380 560L4980 800V850L4380 620Z','#ffd07a');for(let i=0;i<9;i++){const u=frac(s.t*.55+i/9);xn(lerp(4400,4980,u),lerp(520,762,u)-20*abs(sin(u*12)),40,3,1,u*9,1,1)}for(let i=0;i<14;i++)xn(4800+(i%7)*58-(i>6?-26:0),888-(i>6?52:0),34,3,1,(rand(i)-.5),1,1)}
  done();vignette(.32,'#0a1430')},
'khong-phai-kim-loai'(s){const n=s.hit('Remember'),b=s.on('My value was never',1.0,.35,inOut),p=s.hit('in the push'),dg=inOut(clamp((s.t-.5)/2.0));
  const A=()=>{const D=dg;camera(960,540,lerp(1.04,1.18,s.p*1.5),.06*sin(s.t*.8));bg('#1a0818');
    // nhìn từ đáy rương lên: bốn vách tụ về miệng rương, nắp sập dần
    const Q=[[520,250],[1400,250],[1400,690],[520,690]],O=[[-300,-300],[2220,-300],[2220,1380],[-300,1380]],cv=['#5e2a20','#7a3a2a','#8a4630','#6a3024'];for(let i=0;i<4;i++){const j=(i+1)%4;poly([O[i],O[j],Q[j],Q[i]],mix(cv[i],'#1a0818',D*.75));for(let k=1;k<5;k++){const u=k/5,a=[lerp(O[i][0],Q[i][0],u),lerp(O[i][1],Q[i][1],u)],c=[lerp(O[j][0],Q[j][0],u),lerp(O[j][1],Q[j][1],u)];line(a[0],a[1],c[0],c[1],'#1a081877',9)}}
    clip(()=>poly2(Q),()=>{g.fillStyle=vgrad(250,690,'#ffe9b0','#ffc88a');g.fillRect(500,230,920,480);box(560,230,40,480,'#ffffff44');line(960,250,960,420,MAN2,8);denLong(960,450,40,VANG);dan(1,770,790,1.3,{look:[.2,.8],mood:.7,open:.2});dan(4,1190,800,1.3,{k:5,look:[-.2,.8],smile:.7});const y=lerp(230,712,D);box(500,-300,920,300+y,'#3a1620');for(let i=0;i<5;i++)box(520+i*184,-300,160,280+y,'#5a2430',8);box(500,y-20,920,20,VANG)});poly(Q,'#ffd04d',14);
    if(D<1)poly([[520,250+440*D],[1400,250+440*D],[1900,1400],[20,1400]],alpha('#ffe9b0',.2*(1-D)));
    // vòng xu quanh đáy, xỉn dần khi tối
    for(let r=0;r<2;r++)for(let i=0;i<13-r*2;i++){const a=i/(13-r*2)*TAU+.2+r*.2,X=960+cos(a)*(r?1010:800),Y=560+sin(a)*(r?640:470),q=clamp(D*1.6-rand(i+r*5)*.6);if(Y<330&&!r)continue;xn(X,Y,(r?170:118),3,1-q,a+PI/2+PI+.1*sin(s.t*2+i),1,1)}dim(.5*D,'#0d0414');done()};
  const B=()=>{const q=clamp((p+.35)/.35),nv=p>-.35?q:0;const zb=smooth(clamp((s.t-s.at('My value was never')-1.0)/1.3));camera(lerp(620,960,zb),lerp(700,540,zb),lerp(1.75,1.0,zb),lerp(.04,0,zb));bg('#120a34','#2a1658','#4a1f5e');glow(960,900,900,'#7a3a8a',.35);hills(900,'#1c0f42',{amp:22,seed:6});
    // rương bổ đôi: đống kim loại xỉn, không ai nhúc nhích
    at(560,900,0,1.5);box(-300,-280,600,290,'#4a2430',20);box(-280,-262,560,256,'#1a0a1e',12);for(let i=0;i<33;i++){const r=floor(i/11);xn(-250+(i%11)*50,-34-r*54,29,3,0,(rand(i)-.5)*2.4,1,1)}path('M-310-276C-310-440 310-440 310-276Z','#5a2c38');box(-310,-292,620,24,'#8a7a5a',8);done();
    // bên phải: đồi dốc và một bàn tay đẩy xu lên đỉnh — giá trị nằm ở cú đẩy
    const pg=[1040,900],pt=[1720,380];path('M980 900Q1500 860 1720 380Q1800 360 1840 420L1980 1400H980Z',NGOC3);path('M980 900Q1500 860 1720 380Q1760 366 1790 400Q1700 800 1500 1400H980Z',NGOC2);curve(980,900,1500,860,1720,380,NGOC,18);const u=nv<=0?.12+.03*sin(s.t*5):lerp(.12,.96,outCubic(clamp((p+.3)/1.3))),P0=quad([980,900],[1500,860],[1720,380],u),P1=quad([980,900],[1500,860],[1720,380],u+.02),an=atan2(P1[1]-P0[1],P1[0]-P0[0]);if(nv>0)glow(P0[0],P0[1]-90,420*u+120,'#ffc23a',.8);at(P0[0],P0[1],an);xn(0,-78,74,3,nv>0?1:.0,u*9,1,1);limb(-520,-40,-74,-70,260,250,1,'#a82a44',74);limb(-520,-46,-78,-76,260,250,1,SAN,56);dot(-72,-74,48,SAN4);if(nv>0)for(let i=0;i<5;i++)line(-150-i*46,-150+i*30,-240-i*60,-150+i*30,'#ffe9b0aa',9);done();if(nv>0)burst(P0[0],P0[1]-80,p-.75,{n:24,r:360,size:15,c:[VANG,KEM,SAN4]});done()};
  if(b<1)A();if(b>0){clip(()=>{const e=b*1.35;g.moveTo(0,0);g.lineTo(W*e,0);g.lineTo(W*e-W*.3,H);g.lineTo(0,H)},B)}vignette(.4,'#08041a')},
'ngung-day'(s){const l=s.on('and the market slides',2.0,.1,inOut),b=s.on('and the market',1.3,.75,inOut),m=s.hit('The metal'),c=s.on('It just cannot',.7,.3,inOut),x=s.hit('buy anything');
  const st=s.at('Stop the mints'),rot=3.2*(1-exp(-max(0,s.t-st+.0)*1.15))*2.4,chet=clamp((s.t-st-.6)/2.6);
  const A=()=>{const kl=smooth(clamp((m+.3)/2.4));camera(lerp(lerp(1500,960,b),620,kl),lerp(lerp(640,540,b),640,kl),lerp(lerp(2.0,1,b),1.85,kl),lerp(lerp(.05,0,b),-.05,kl));bg(mix('#ff8a5c','#2c3a56',chet),mix('#ffb870','#4a5e78',chet),mix('#ffe3a4','#8a93a0',chet));sun(300,240,lerp(80,60,chet),{});if(chet>0){g.save();fade(chet);dot(300,240,200,'#4a5a74');dot(300,240,66,'#9aa3ae');g.restore()}phoXa(700,820,{c1:mix('#e0685f','#5a6478',chet),c2:mix('#a8365a','#3a4662',chet)});box(-300,950,2600,600,mix('#7c1641','#26304a',chet));
    // cả khu chợ là một tấm ván trên trụ, tua bin đẩy đầu bên phải lên
    const r=lerp(-.17,0,l)+.004*sin(s.t*9)*(1-chet),px=900,py=690;tuabin(1500,560+lerp(-60,40,l),.82,rot,{nap:chet>.5?[]:'het',bong:chet<.5?1:0});eyes(1500,560+lerp(-60,40,l)+240,20,{gap:2.6,lid:chet,shut:chet>.95?1:undefined,mood:.6,lidc:NGOC2});
    path(`M${px} ${py}L${px-110} 960H${px+110}Z`,NGOC3);at(px,py,r);box(-900,-6,1800,54,dark(DONG2,.3),16);box(-900,-14,1800,42,DONG2,14);box(-900,-14,1800,12,DONG,6);for(let i=0;i<5;i++)quay(-640+i*330-20,-14,.62,{c1:lay([SAN,'#ffb03a','#8b7cf5','#ff7fa8',NGOC],i),mat:lay([SAN2,NGOC2,'#5a3f9e'],i),seed:i,bat:1-chet});for(let i=0;i<4;i++)dan(i+1,-480+i*330,-12,.72,{di:chet<.7?1:0,dir:i%2?-1:1,lid:.7*chet,mood:chet,smile:.6-chet,t:chet>.8?3:T});
    // xu trượt về giữa rồi nằm im
    for(let i=0;i<34;i++){const hx=560+rand(i)*300,e=-860+i*51+20*rand(i+4),u=smooth(clamp(l*1.6-rand(i*3)*.6));cham(lerp(hx,e,u),-32-(1-u)*floor(i/9)*34,19,chet>.55+.3*rand(i)?0:1)}done();done();if(chet>0)xam(chet*.6)};
  const B=()=>{camera(lerp(900,980,s.p),560,1.0+.05*c,-.03);bg('#33415c','#566a82','#7a8796');for(let i=0;i<9;i++)box(-100+i*240,-200,200,900,i%2?'#3c4a66':'#455672',6);quay(1330,860,1.75,{c1:'#6f7886',c2:'#a8b0b8',mat:'#46556e',bat:0});dan(2,1330,760,1.7,{k:5,c:'#7d8a98',look:[-.8,.4],lid:.45,smile:-.6,mood:.5,rot:.04*sin(s.t*6)*(x>-.4?1:0),tay:1,lh:[-70,-90],rh:[80,-90]});at(1330,860,0,1.75);box(-230,-128,460,128,'#46556e',12);box(-230,-128,460,22,'#6a7a92',10);done();
    // khách chìa đồng xu xỉn, xu đổ kềnh trên quầy
    dan(0,420,1120,2.6,{k:0,c:'#8a97a4',look:[.9,-.1],lid:.3,smile:-.5,mood:.9,rh:[190,-130],lh:[-90,-70]});const e=clamp((x+.4)/.5);at(lerp(960,1040,e),lerp(610,596,e)+30*e,e*PI/2*.96);cham(0,0,74,0);ring(0,0,40,'#6a6c62',9);done();for(let i=0;i<26;i++)cham(40+rand(i)*1840,960+rand(i*3)*130,24+18*rand(i+5),0);done()};
  if(c<1)A();if(c>0){g.save();fade(c);B();g.restore()}vignette(.38,'#0a1226')},
'khong-binh-yen'(s){const p=s.hit('is not peace'),e=s.hit('It is the end'),tat=clamp((e+.1)/.9),z=smooth(s.p);camera(960,540,lerp(1.0,1.42,z));const mau=(a,b)=>mix(a,b,clamp(s.p*.7+tat*.5));
  // mặt nước phẳng tuyệt đối, đường chân trời đúng giữa khung
  bg(mau('#5fa8b8','#0a1226'),mau('#d8e4d8','#1c2844'));for(let i=0;i<40;i++){g.save();fade(tat*.9);dot(rand(i)*1920,rand(i*3)*500,1.5+2*rand(i+4),'#cfd8ea');g.restore()}
  const te=()=>{const a=1-.75*tat;glow(960,410,420,'#ffe0a0',.5*(1-tat));blob(960,410,150,mau('#3a7a8a','#1a2640'),{seed:3,amp:.015*(1-tat),sp:.3,n:16});blob(956,404,136,mau('#8fd0c8','#2c3c58'),{seed:3,amp:.015*(1-tat),sp:.3,n:16});blob(940,386,92,mau('#b8e4d6','#34466a'),{seed:5,amp:.015*(1-tat),sp:.3});dot(1000,450,44,mau('#c4688a','#3a3450'));dot(992,442,28,mau('#dc8aa6','#4a4260'));cham(916,440,20,tat<.5?1:0);if(tat<.5)glow(916,440,120*(1-tat*2),'#ffc23a',.9);curve(890,386,908,398,926,386,mau('#1b3a4a','#0a1226'),8);curve(976,386,994,398,1012,386,mau('#1b3a4a','#0a1226'),8);curve(930,420,951,430,972,420,mau('#1b3a4a','#0a1226'),7)};
  te();box(-600,560,3200,1200,vgrad(560,1080,mau('#7fb8bc','#101a34'),mau('#2f6a7e','#060a1a')));clip(()=>g.rect(-600,560,3200,1200),()=>{g.save();g.translate(0,1120);g.scale(1,-1);fade(.42);te();g.restore();for(let i=0;i<14;i++)box(-400+i*220,580+i*30,200+i*12,3,'#ffffff18',2)});line(-600,560,2500,560,mau('#e8f0e4','#4a5a7a'),3);
  // vài đốm xu xỉn nằm đều tăm tắp trên mặt nước, không cái nào nhích
  for(let i=-6;i<=6;i++){if(!i)continue;cham(960+i*150,566,12,0)}
  if(p>0&&p<1.4)ring(960,566,0,'#fff');done();dim(.35*tat,'#04060f');vignette(.4+.3*tat,'#04060f')},
'dong-song'(s){const n=s.on('Nobody in there',.9,.3,inOut),r=s.on('You are a river',1.3,.6,inOut),R=s.hit('a river');
  const A=()=>{const mo=outBack(clamp((s.t-.55)/.6));camera(960,lerp(600,560,s.p*3),lerp(1.05,1.18,s.p*3)*(1+5*pow(n,3)),0);bg('#0a0a1e','#1c1440','#3a1f4e');const a=clamp((s.t-.7)*1.4);if(a>0)poly([[760,-300],[1160,-300],[1400,900],[520,900]],alpha('#ffe9b0',.14*a));box(-300,860,2600,700,'#140c2e');oval(960,900,820,90,'#2a1a4a');ruong(960,920,1.6,{mo,day:0});
    if(mo>.5){glow(960,470,300,'#ffb84d',.5*n);const u=clamp((s.t-1.1)/1.6);for(let i=0;i<9;i++){const w=clamp(u*1.3-i*.03);g.save();fade(.6*(1-w)*sin(w*PI)*2);dot(960+(rand(i)-.5)*600,470-w*300*rand(i+3),12+20*w,'#8a7a9a');g.restore()}}motes(20,{c:'#ffe9b0',a:.4,r:4});done()};
  const B=()=>{ // bay sát mặt sông lúc bình minh
    const t=s.t*1.0,t0=s.at('Nobody in there'),ha=smooth(clamp((t-t0-.1)/2.1)),bank=lerp(.16,-.09,ha);camera(lerp(1080,930,ha),lerp(800,535,ha),lerp(1.95,1.08,ha),bank);bg('#ff8f6a','#ffc48a','#ffe9b8');sun(960,430,120);clouds(5,{y0:60,y1:300,c:'#ffd9b8',a:.9,s:1.2});peaks(500,'#a8567a',{n:6,h:220,seed:4,snow:'#ffe1c8'});box(-500,496,3000,1200,vgrad(496,1080,'#2fae8c','#0f7a74','#0a4f5a'));
    const xs=(q,w)=>960+q*w+260*sin(t*.9+2.2*(1-pow(abs(1),1)))*0;const sm=q=>{const d=1/(1-q*.985);return[960+190*sin(d*.12*3+t*1.3)*(1-q)*1.6-0,lerp(1180,500,q)]};
    const bo=(k)=>{const L=[],Rr=[];for(let i=0;i<=24;i++){const q=i/24,z=pow(1-q,1.7),y=500+z*700,c=960+240*sin(q*5-t*2.2)*z*(1-z*.6)*1.6,w=(26+900*z)*k;L.push([c-w,y]);Rr.push([c+w,y])}return L.concat(Rr.reverse())};poly(bo(1.1),'#0a4f5a');poly(bo(1),vgrad(500,1150,'#fff0b8','#ffb84d','#ff8a3d','#c4502a'));
    for(let i=0;i<150;i++){const v=frac(rand(i)+t*.42),z=pow(v,2.6),q=1-pow(z,1/1.7),c=960+240*sin(q*5-t*2.2)*z*(1-z*.6)*1.6,w=(26+900*z);const X=c+(rand(i*3)-.5)*1.9*w,Y=500+z*700;cham(X,Y,4+46*z*(.6+.5*rand(i+2)))}
    for(let i=0;i<9;i++){const v=frac(i/9+t*.42),z=pow(v,2.6),y=500+z*700;g.save();fade(.7*v);curve(960-900*z,y,960,y+40*z,960+900*z,y,'#fff6d0',3+16*z);g.restore()}
    for(let i=0;i<14;i++){const v=frac(i/14+t*.42),z=pow(v,2.6),d=i%2?1:-1,y=500+z*700;if(v<.05)continue;tree(960+d*(60+1330*z+90*z*rand(i)),y,.06+1.7*z,{c:lay(['#1f9f7a','#f2784f','#ffb03a'],i),seed:i})}for(let i=0;i<5;i++){const u=frac(t*.55+i*.2),k=.45+.35*rand(i),X=900+((i*2)%5-2)*105;if(u<.7){const v=u/.7,yy=760+90*rand(i+3)-260*k*sin(v*PI);xn(X+120*v,yy,52*k,3,1,v*7,1,0);for(let j=0;j<3;j++)dot(X+(j-1)*26,800+90*rand(i+3)-60*sin(clamp(v*2)*PI)*rand(j+i),7,'#fff6d0')}}speedLines({n:14,a:.18,sp:1.2,ang:PI/2});done()};
  const C=()=>{ // lùi lên cao: con sông mang hình một người đang bước đi giữa đất trời
    const z=lerp(2.6,1,outCubic(r)),bx=s.t*.95*TAU*.5,w=sin(bx),cx=lerp(1240,960,outCubic(r)),cy=lerp(150,540,outCubic(r));camera(cx,cy,z,lerp(-.12,0,outCubic(r)));
    g.drawImage(layer('dat-song',2400,1500,()=>{g.translate(240,200);bg('#0f5a5e','#0c4a56');
      // đồng ruộng nhỏ, tối, xếp theo từng thung lũng
      for(let i=0;i<150;i++){const X=rand(i)*2300-200,Y=rand(i*3+1)*1180-180,a=.9*sin(X*.002+Y*.003);at(X,Y,a);const q=60+70*rand(i+9);box(-q,-q*.55,q*2,q*1.1,lay(['#14706a','#1b8272','#2a9474','#176468','#3f9f6c','#8f8a4a'],floor(rand(i*7)*6)),20);for(let k=0;k<5;k++)line(-q*.8,-q*.4+k*q*.2,q*.8,-q*.4+k*q*.2,'#0c4a5655',4);done()}
      // dãy núi góc trên phải, nơi dòng sông sinh ra
      for(let i=0;i<15;i++){const X=1180+(i%8)*112+50*rand(i),Y=-60+floor(i/8)*110+40*rand(i+3),q=80+60*rand(i+6);poly([[X-q,Y+q*.7],[X,Y-q],[X+q,Y+q*.7]],'#5a3a78');poly([[X,Y-q],[X+q,Y+q*.7],[X+q*.1,Y+q*.7]],'#3c2660');poly([[X-q*.33,Y-q*.44],[X,Y-q],[X+q*.33,Y-q*.44],[X+q*.1,Y-q*.3],[X-q*.08,Y-q*.5]],'#ffe1d0')}
      // rừng
      for(let i=0;i<260;i++){const c=floor(rand(i)*11),X=[60,330,480,1400,1560,1760,150,1330,1700,1300,1850][c]+(rand(i*3)-.5)*260,Y=[180,420,60,560,300,640,640,820,230,190,200][c]+(rand(i*5)-.5)*190;dot(X+8,Y+11,22,'#07303c88');dot(X,Y,22,lay(['#0f6a58','#178060','#c4663f','#0c5a52'],i));dot(X-6,Y-7,10,'#ffffff22')}
      // làng nhỏ sáng đèn
      for(let i=0;i<34;i++){const c=i%4,X=[260,1500,420,1650][c]+(rand(i)-.5)*220,Y=[330,460,760,760][c]+(rand(i*3)-.5)*120;poly([[X-15,Y],[X,Y-15],[X+15,Y]],SAN);box(X-12,Y,24,18,'#ffe0a0');glow(X,Y+8,34,'#ffc45a',.5)}}),-240,-200);
    // biển ở mép dưới
    g.beginPath();g.moveTo(-400,1010);for(let i=0;i<=24;i++)g.lineTo(-400+i*118,985+18*sin(i*.8+1)+7*sin(s.t*1.6+i));g.lineTo(2500,1700);g.lineTo(-400,1700);g.closePath();fill(vgrad(970,1200,'#ffd98f','#1f8fa0','#0f5a7a'));for(let i=0;i<16;i++){const X=960+(rand(i)-.5)*1500+20*sin(s.t+i);box(X,1022+i%4*20,90+90*rand(i+3),5,'#ffe9b0aa',3)}
    glow(975,520,720,'#ffc45a',.42);
    const nguoi=(d)=>()=>{const q=(x,y,u,v,m,n,b,k)=>limb(x,y,u,v,m,n,b,'#fff',k+d*2);
      g.beginPath();g.moveTo(1700,-140);g.bezierCurveTo(1600,90,1330,-60,1230,70);g.bezierCurveTo(1170,150,1100,60,1030,130);pen('#fff',50+d*2);dot(990,196,112+d,'#fff');dot(892,122,46+d,'#fff');line(970,290,962,340,'#fff',84+d*2);
      g.beginPath();g.moveTo(966,386);g.quadraticCurveTo(930,490,952,600);pen('#fff',204+d*2);
      q(1024,356,1024-200*w,566+10*abs(w),156,156,-1,64);q(908,356,908+210*w,566+10*abs(w),156,156,-1,64);
      const f1=[955+220*w,950-max(0,cos(bx))*54],f2=[955-220*w,950-max(0,-cos(bx))*54];q(955,620,f1[0],f1[1],190,190,-1,94);q(945,620,f2[0],f2[1],190,190,-1,94);for(const f of[f1,f2])line(f[0],f[1]+10,f[0]+64,f[1]+14,'#fff',58+d*2)};
    khuon('bo',nguoi(20),()=>{g.fillStyle='#07303c';g.fillRect(0,0,W,H)});khuon('bo2',nguoi(9),()=>{g.fillStyle='#fff0c0';g.fillRect(0,0,W,H)});khuon('song',nguoi(0),()=>{g.fillStyle=vgrad(0,H,'#fff0b8','#ffb84d','#ff8a3d','#f0683f');g.fillRect(0,0,W,H);for(let i=0;i<40;i++){const X=560+i*24;g.beginPath();for(let k=0;k<=18;k++){const Y=k*66-40,q=X+24*sin(k*.55+i*.9-s.t*3)+12*sin(k*1.2+i);k?g.lineTo(q,Y):g.moveTo(q,Y)}pen(i%3?alpha('#fff6c8',.5):alpha('#e0502f',.4),i%3?6:11)}for(let i=0;i<330;i++){const u=frac(rand(i)+s.t*.5*(.7+.6*rand(i+7))),X=600+rand(i*3)*1100;cham(X+22*sin(u*10+i),u*1160-40,9+9*rand(i+2))}});
    // vòng sóng dưới bàn chân, mây trôi thấp, đàn chim
    for(const e of[-1,1])for(let k=0;k<2;k++){const u=frac(s.t*.8+k/2+(e>0?.25:0));g.save();fade(.7*(1-u));oval(0,0,0,0,'#fff');g.beginPath();g.ellipse(955+e*220*w+30,985,60+150*u,12+22*u,0,0,TAU);pen('#fff6d0',6);g.restore()}
    clouds(6,{y0:20,y1:900,c:'#ffe9d8',a:.5,s:.75,sp:.02,seed:8});for(let i=0;i<9;i++){const X=lerp(-100,2100,frac(s.t*.07+.3))-abs(i-4)*34,Y=300+(i-4)*30;curve(X-18,Y-6+6*sin(s.t*8+i),X-7,Y-13,X,Y,'#ffe9d8',5);curve(X+18,Y-6+6*sin(s.t*8+i),X+7,Y-13,X,Y,'#ffe9d8',5)}done()};
  if(n<1)A();if(n>0&&r<1){g.save();fade(smooth((n-.45)/.5));B();g.restore()}if(r>0){g.save();fade(clamp(r*2.2));C();g.restore()}if(R>-.1&&R<.5)glow(960,540,1200,'#fff0b8',.45*(1-clamp((R+.1)/.6)));vignette(.28,'#0a1a2e')},
'hinh-giu'(s){const x=s.hit('rush through'),h=s.on('hold still',.35,.05),a=s.hit('already spending'),z=s.on('And the moment',1.4,.2,inOut),dg=s.at('hold still'),tt=min(s.t,dg)+(s.t>dg?.12*(1-exp(-(s.t-dg)*8)):0);
  const zt=s.on('already spending',1.2,.35,inOut);camera(lerp(lerp(960,1190,z),1250,zt),lerp(lerp(540,470,z),440,zt),lerp(lerp(1.0,1.55,z),2.35,zt),.06*zt);
  // phố chạy vụt phía sau, rồi đứng khựng
  bg('#3a2a8a','#a8508f','#ff9a6a');glow(1500,300,500,'#ffd98f',.5);city(980,{c:'#4a2a7a',n:13,h:620,seed:3,dx:(tt*260)%148,lit:.45});for(let i=0;i<5;i++){const X=((i*520-tt*520)%2600+2600)%2600-300;line(X,1100,X,330,'#2a1450',18);curve(X,340,X+10,290,X+80,290,'#2a1450',14);glow(X+88,310,130,'#ffe9b0',.8);dot(X+88,306,22,'#ffe9b0')}
  for(let i=0;i<22;i++){const X=((rand(i)*2400-tt*(700+300*rand(i+2)))%2400+2400)%2400-200,Y=100+rand(i*3)*800;at(X,Y,tt*3+i);oval(0,0,20,9,lay([VANG,SAN4,'#ff7fa8'],i));done()}
  const bob=6*sin(tt*7);
  const than=(d)=>()=>{g.translate(0,bob);dot(760,330,168+d,'#fff');dot(596,250,62+d,'#fff');line(752,480,744,560,'#fff',120+d*2);g.beginPath();g.moveTo(560,700);g.quadraticCurveTo(560,600,700,590);g.lineTo(800,590);g.quadraticCurveTo(930,600,940,720);g.lineTo(960,1300);g.lineTo(540,1300);g.closePath();fill('#fff');pen('#fff',60+d*2);limb(905,680,1230,520,280,280,1,'#fff',104+d*2);const q=.05*sin(s.t*1.6);at(1236,500,-.25+q);oval(0,-20,74,84,'#fff');if(d){g.lineWidth=d*2}for(let i=0;i<4;i++){const an=-.42+i*.27;line(sin(an)*50,-70,sin(an)*165,-70-cos(an)*(116-14*abs(i-1.4)),'#fff',36+d*2)}line(-50,0,-122,-66,'#fff',38+d*2);done()};
  khuon('bo',than(15),()=>{g.fillStyle='#2a1450';g.fillRect(0,0,W,H)});khuon('song',than(0),()=>dongXu(s.t*1.25,{n:240,v:.5,r:15,x0:380,x1:1460}));
  // gương mặt: nhìn bàn tay mình
  g.save();g.translate(0,bob);eyes(836,330,30,{gap:3,look:[.9,.12],mood:.6,shut:h>.5?0:undefined});mouth(846,420,56,{smile:.45,open:a>-.3&&a<1?.5:.1});g.restore();
  if(h>0){g.save();fade(h*.3);g.fillStyle='#bcd0ff';g.globalCompositeOperation='soft-light';g.fillRect(-300,-300,2600,1700);g.restore();for(let i=0;i<8;i++){const u=frac((s.t-dg)*.9+i/8);cham(1240+(rand(i)-.5)*220+90*u*(rand(i+3)-.5),330-u*260,18*sin(u*PI))}}
  done();vignette(.32,'#1a0a3a')}
});

// ==== src/80-ket.js
// ===== KHÔNG CHỈ RIÊNG BẠN, VÀ KẾT: 72–81
KZ.enter({'ngoai-cua-so':{type:'wipe',dir:'left',len:.5},'ai-cung-vay':{type:'cut'},'chiec-la':{type:'zoom',x:960,y:420,len:.6},'bon-ti-nam':{type:'fade',len:.5,c:'#1a0f2a'},'vi-sao-toi':{type:'flash',len:.3,c:'#fff0cf'},'chu-a':{type:'push',dir:'left',len:.5},'nua-ky':{type:'iris',x:960,y:560,len:.6},'khong-hay':{type:'cut'},'lai-den-luot':{type:'fade',len:.4,c:'#3a0f2a'},'tra-tien':{type:'wipe',dir:'up',len:.45}});
const HO=['#4aa8f0','#a070f0','#3fc48a'];   // ba người họ hàng khác màu
KZ.film({
'ngoai-cua-so'(s){const k=smooth(clamp((s.t-s.at('Look out')+.2)/2.2)),x=s.on('Same coin',.9,.35,inOut),X=1080,Y=905;camera(lerp(880,1080,k),lerp(560,500,k),lerp(1.0,1.75,k),lerp(.02,0,k));
  bg('#7fd3e0','#ffe9b8','#ffd098');sun(560,250,80);clouds(5,{y0:90,y1:330,s:1});hills(700,'#8fd08a',{amp:40,seed:6});hills(780,'#4fb87a',{amp:30,seed:2});box(-300,860,2600,600,'#2f9f6c');grass(880,'#3fb87a',{n:70,h:60});for(let i=0;i<6;i++)dot(200+i*330,868+10*sin(i*3),12,lay([SAN,VANG,'#ff7fa8'],i));
  // cây lớn: thân, cành, tán lá nhiều cụm
  const than=()=>{g.beginPath();g.moveTo(X-86,Y);g.bezierCurveTo(X-40,Y-120,X-54,Y-260,X-60,Y-330);g.quadraticCurveTo(X-140,Y-430,X-230,Y-470);g.lineTo(X-206,Y-506);g.quadraticCurveTo(X-90,Y-470,X-26,Y-400);g.quadraticCurveTo(X-10,Y-520,X-20,Y-620);g.lineTo(X+30,Y-620);g.quadraticCurveTo(X+30,Y-500,X+44,Y-400);g.quadraticCurveTo(X+110,Y-470,X+210,Y-520);g.lineTo(X+232,Y-486);g.quadraticCurveTo(X+130,Y-420,X+66,Y-320);g.bezierCurveTo(X+54,Y-220,X+50,Y-120,X+100,Y);g.closePath()};
  const T1=[[-250,-520,120],[-120,-640,140],[40,-700,150],[190,-620,136],[270,-500,116],[-40,-540,130],[120,-500,120]],sw=6*sin(s.t*1.3);softShadow(X,Y+10,360,36,.35);T1.forEach(([a,b,r],i)=>dot(X+a+sw*(1+i%2)+16,Y+b+22,r,'#0f6a58'));g.beginPath();than();fill('#7a4636');
  T1.forEach(([a,b,r],i)=>{dot(X+a+sw*(1+i%2),Y+b,r,lay(['#1f9f6a','#2fb87a','#27a872'],i));dot(X+a+sw*(1+i%2)-r*.25,Y+b-r*.3,r*.55,lite('#2fb87a',.18))});for(let i=0;i<60;i++){const q=T1[i%7],a=rand(i)*TAU,r=q[2]*sqrt(rand(i+4))*.95;oval(X+q[0]+cos(a)*r+sw,Y+q[1]+sin(a)*r,15,8,i%2?'#5fd89a':'#157a5a',a)}
  if(x>0){ // thân cây trong suốt: xu chảy khắp cành lá
    g.save();fade(x);clip(than,()=>{g.fillStyle=vgrad(Y-620,Y,'#ffcf6a','#e8803a','#8a3a4a');g.fillRect(X-300,Y-700,600,720);for(let i=0;i<8;i++){g.beginPath();for(let j=0;j<16;j++){const y=Y-j*44,q=X-66+i*19+10*sin(j*.6+i);j?g.lineTo(q,y):g.moveTo(q,y)}pen('#ffe9b088',4)}});g.beginPath();than();pen('#ffe9b0',5);
    for(let i=0;i<120;i++){const u=frac(rand(i)+s.t*(.22+.15*rand(i+3)));if(i<44){const yy=Y-u*600;cham(X+(rand(i*3)-.5)*70+8*sin(u*14+i),yy,11)}else{const q=T1[i%7],a=rand(i)*TAU+s.t*.6,r=q[2]*.9*rand(i+4),nh=.6+.4*sin(s.t*3+i);glow(X+q[0]+cos(a)*r,Y+q[1]+sin(a)*r,40,'#ffd04d',.6*nh);cham(X+q[0]+cos(a)*r,Y+q[1]+sin(a)*r,12*nh)}}g.restore();glow(X,Y-460,520,'#ffd04d',.3*x)}
  // khung cửa sổ phòng khách, rèm, chậu cây, vai người xem
  const lo=1-k;g.beginPath();g.rect(-900,-700,3800,2600);g.roundRect(330,90,1500,830,30);g.fillStyle='#6a3a8a';g.fill('evenodd');g.beginPath();g.roundRect(330,90,1500,830,30);pen('#fff0dc',34);box(300,914,1560,40,'#ffe1c4',12);
  for(const[a,d]of[[260,1],[1900,-1]])for(let i=0;i<4;i++)path(`M${a-d*i*56+d*90} 20C${a-d*i*56+d*130} 400 ${a-d*i*56+d*40} 700 ${a-d*i*56+d*70} 960H${a-d*i*56-d*20}V20Z`,i%2?SAN2:SAN);
  if(k<1){at(250,1240+500*k,0,4.2);path('M-110 60C-120-40-80-90 0-96C80-90 120-40 110 60Z','#5e50d0');dot(-30,-196,26,'#5a1f3c');oval(0,-150,64,62,'#7a2d4d');oval(-8,-160,40,34,'#92405f');done()}
  done();vignette(.24,'#2a0f3a')},
'ai-cung-vay'(s){const m=[s.at('The mushroom')-.3,s.at('The mosquito')-.12,s.at('The whale')-.12,s.at('The mold')-.12,s.at('All of them')-.15],t=s.t,i0=t<m[1]?0:t<m[2]?1:t<m[3]?2:t<m[4]?3:4,u=t-max(0,m[i0]),pay=s.hit('pay with me');
  const F=[()=>{ // rừng, nhìn từ dưới gốc lên
    camera(960,540,1.0+.06*u,.05);bg('#0f5a4a','#2f9a62','#d8f08a');lightShafts({c:'#fbffc8',a:.3,n:8,lean:-200});for(let i=0;i<7;i++){const X=-60+i*340;path(`M${X} 1300L${X+90+20*(i%2)} -200H${X+150+20*(i%2)}L${X+230} 1300Z`,i%2?'#0c4a44':'#125a4c')}for(let i=0;i<9;i++)dot(120+i*230,60+50*sin(i*2),130,'#1f7f58aa');
    for(const[X,Y,k]of[[330,1060,.5],[1690,1080,.62]]){at(X,Y,.06*(X<900?-1:1),k);path('M-70 60C-40-200-50-400-40-560H60C60-400 60-200 100 60Z','#e8d8b8');path('M-330-500C-300-860 320-860 350-500Q0-420-330-500Z','#c93a4a');oval(10,-500,338,64,'#ffe9c8');done()}
    at(1000,1140,-.03+.012*sin(t*2));path('M-150 100C-90-240-110-460-80-700H120C110-460 130-240 210 100Z','#d9c49a');path('M-150 100C-90-240-110-460-80-700H70C60-460 60-240 110 100Z','#fff0d0');for(let i=0;i<26;i++){const q=frac(rand(i)+t*.45);cham(-50+rand(i*3)*150,90-q*800,17)}path('M-760-640C-690-1260 740-1260 790-640Q0-420-760-640Z','#c92c47');path('M-740-660C-670-1230 660-1230 730-690Q0-500-740-660Z',SAN);for(const[a,b,r]of[[-420,-880,64],[-100,-960,82],[250,-900,70],[480,-800,48],[-590,-740,40],[60,-780,44]])oval(a,b,r*1.15,r*.8,'#fff0d0');oval(14,-620,768,150,'#e8c890');oval(14,-612,740,136,'#fff0d0');for(let i=0;i<40;i++){const a=i/40*TAU;line(20+cos(a)*110,-606+sin(a)*24,14+cos(a)*730,-612+sin(a)*132,'#d8b888',7)}oval(20,-606,112,26,'#e8d0a0');dot(-2,-318,120,'#fff0d0');eyes(0,-350,46,{gap:2.5,look:[.1,.6]});mouth(0,-262,74,{smile:.7});done();for(let i=0;i<5;i++)leafy(60+i*460,1180,.9,.2*(i-2)*.4,{a:'#0a3a3a',b:'#0f6a4a'});done()},
   ()=>{ // muỗi, siêu cận trên da
    camera(1000,560,1.12-.04*u,-.05);bg('#ff9a7a','#ffc49a');glow(300,150,700,'#fff0c8',.6);for(let i=0;i<8;i++)dot(150+i*260,220+100*sin(i*2),90,'#ffffff18');path('M-300 860Q500 740 1100 800T2300 780V1500H-300Z','#e8906a');path('M-300 880Q500 760 1100 820T2300 800V1500H-300Z','#ffb48a');for(let i=0;i<20;i++){const X=rand(i)*2100-60,Y=880+rand(i*3)*200;oval(X,Y,24,9,'#e8906a');curve(X,Y,X+20,Y-120,X+80+10*sin(t*2+i),Y-190-60*rand(i),'#a85c48',9)}
    const b=8*sin(t*22);at(1040,480+b*.3,0,1.25);for(const d of[0,1]){g.save();fade(.5);at(60+d*40,-80,-.7-.25*d+.3*sin(t*60+d));oval(200,0,250,60,'#d8f4ff');for(let i=0;i<4;i++)line(0,0,430,-36+i*24,'#7ab8d0',4);done();g.restore()}
    for(let i=0;i<6;i++){const d=i%2,q=-60+floor(i/2)*110;g.beginPath();g.moveTo(q,60);g.lineTo(q+(floor(i/2)-1)*190-30,-120-20*d);g.lineTo(q+(floor(i/2)-1)*300+(d?40:0),300);pen(d?'#4a2458':'#6a3a78',15);for(let k=1;k<4;k++)dot(q+(floor(i/2)-1)*(190+k*28)-20,-120+k*100,10,KEM)}
    path('M60-30C240-60 480 40 560 150C420 200 200 170 60 90Z','#4a2458');for(let i=0;i<6;i++)path(`M${130+i*66} ${-24+i*14}q30 60 0 ${120-i*4}h26q30-60 0-${116-i*4}z`,i%2?KEM:'#8a5a98');glow(330,70,190,'#ffb84d',.7);for(let i=0;i<18;i++){const a=rand(i)*TAU+t*3;cham(330+cos(a)*130*rand(i+2),66+sin(a)*50*rand(i+5),12)}dot(0,10,128,'#6a3a78');dot(-20,-14,86,'#8a5a98');dot(-170,20,88,'#4a2458');dot(-196,6,62,SAN2);for(let i=0;i<19;i++){const a=i*2.4,r=12*sqrt(i);dot(-196+cos(a)*r,6+sin(a)*r,6,SAN4)}line(-236,60,-420,330,MAN2,15);line(-232,60,-414,330,'#8a5a98',7);curve(-220,-50,-330,-190,-440,-170,'#4a2458',8);curve(-200,-56,-280,-230,-400,-250,'#4a2458',8);for(let i=0;i<7;i++){line(-300-i*18,-150-i*5,-310-i*18,-200-i*3,'#4a2458',4)}done();done()},
   ()=>{ // cá voi, thật rộng
    camera(lerp(900,1010,clamp(u/1.2)),540,1.0);bg('#1f8fc0','#0d4f94','#071f52','#040c2a');lightShafts({c:'#bff4ff',a:.22,n:9,h:1000});bubbles(26,{a:.35,r:9});for(let i=0;i<40;i++){const a=i*1.1;at(1500+90*sin(a)+20*sin(t+i),820+50*cos(a*1.3),0,.22);path('M-64 0C-30-46 40-44 74 0C40 44-30 46-64 0Z','#8fd8f0');done()}
    const w=sin(t*1.3)*18;path(`M90 560C120 380 520 260 960 280C1340 296 1560 ${400+w*.4} 1720 ${470+w}C1800 ${440+w} 1850 ${350+w*2} 1930 ${330+w*2}C1920 ${430+w*2} 1880 ${490+w} 1850 ${520+w}C1890 ${560+w} 1900 ${620+w*2} 1880 ${690+w*2}C1810 ${650+w} 1760 ${590+w} 1700 ${566+w}C1480 640 1240 770 820 780C420 790 80 740 90 560Z`,'#123a78');path(`M100 550C130 384 520 270 960 290C1330 304 1550 ${410+w*.4} 1712 ${480+w}C1500 540 1000 600 560 600C300 600 110 620 100 550Z`,'#3a78b8');path('M110 610C200 760 460 780 820 772C1040 766 1220 720 1340 680C1000 700 500 640 110 610Z','#d8f0f4');for(let i=0;i<8;i++)curve(170+i*20,640+i*15,480+i*20,690+i*11,900+i*40,690+i*8,'#8ab8cc',6);path('M700 700C740 860 860 960 1000 980C1000 860 940 760 860 690Z','#0f2f68');eye(330,560,22,{look:[-.3,.2],lid:.2,lidc:'#3a78b8',c:'#eaf6ff'});curve(120,600,260,626,420,600,'#0f2f68',9);for(let i=0;i<9;i++)dot(500+i*110,340+20*sin(i*3),10+8*rand(i),'#8fc4e888');
    // xu chỉ là vài chấm sáng li ti trong thân khổng lồ
    for(let i=0;i<90;i++){const q=frac(rand(i)+t*.12);cham(240+q*1330,470+(rand(i*3)-.5)*230*sin(q*PI)+w*q*.5,6)}hills(1010,'#030818',{amp:40,seed:3});done()},
   ()=>{ // mốc trên bánh mì: khu rừng lạ
    camera(960,560,1.0+.07*u,.03);bg('#2a1040','#7a2a6e','#e8805a');moon(1560,190,90,{c:'#ffd9a0'});motes(50,{c:'#b8f4d8',a:.8,r:9,dy:-.05});path('M-300 800Q300 700 960 790T2300 760V1500H-300Z','#a85c28');path('M-300 830Q300 730 960 820T2300 790V1500H-300Z','#e8a85c');for(let i=0;i<30;i++){const X=rand(i)*2050-60,Y=870+rand(i*3)*220;oval(X,Y,34+40*rand(i+2),14+14*rand(i+2),'#a86a34');oval(X,Y+5,28+34*rand(i+2),10+10*rand(i+2),'#7a4420')}
    for(let r=0;r<3;r++)for(let i=0;i<9;i++){const X=60+i*235+(r%2)*110+30*(rand(i+r*9)-.5),h=(230+260*rand(i*3+r))*(.55+r*.38),yb=800+r*110,sw=14*sin(t*1.5+i+r),R=(28+20*rand(i+r))*(.6+r*.42);if(r===2&&i%2)continue;curve(X,yb,X+sw*.3,yb-h*.5,X+sw,yb-h,mix('#5a8a8a','#c8f0dc',r/2),9+r*5);if(r===2)for(let k=0;k<5;k++){const q=frac(k/5+t*.5);cham(X+sw*q,yb-h*q,10)}dot(X+sw+4,yb-h+5,R,'#0f3a4a');dot(X+sw,yb-h,R,mix('#2a6a78','#3fd0a8',r/2));dot(X+sw-R*.3,yb-h-R*.3,R*.45,'#c8ffe8aa');if(r===2)eyes(X+sw,yb-h,R*.3,{gap:2.6,look:[.2,.4],seed:i})}done()},
   ()=>{ // cả bốn cùng tới một quầy
    const sh=shake(pay>0&&pay<.4?16*(1-pay/.4):0);camera(960+sh[0],lerp(470,540,outCubic(u*1.2))+sh[1],lerp(1.12,1.0,outCubic(u)));bg('#0f6476','#37b3a4','#ffe0a6');rays(960,700,{a:.2,c:'#fff3c8',n:20});phoXa(400,560,{c1:'#f4ad84',c2:'#259c98'});
    // cá voi chiếm cả nền
    at(430,470+8*sin(t*2));path('M-700 460C-640-160 60-360 460-190C700-80 740 120 620 300C420 460-200 560-700 460Z','#123a78');path('M-700 420C-620-150 60-340 450-178C660-80 690 90 600 210C300 330-300 380-700 420Z','#3a78b8');path('M-700 440C-200 420 300 350 600 214C650 260 600 330 540 370C300 500-300 540-700 460Z','#d8f0f4');for(let i=0;i<6;i++)curve(-600,440+i*18,0,440+i*14,560-i*30,300+i*22,'#8ab8cc',6);eye(330,60,50,{look:[.4,.7],lid:.15,lidc:'#3a78b8'});curve(620,206,380,320,60,350,'#0f2f68',12);done();
    at(1090,900,.03*sin(t*4),.66);path('M-90 60C-60-200-70-360-60-440H100C100-360 110-200 150 60Z','#fff0d0');path('M-330-400C-300-820 360-820 380-400Q0-300-330-400Z',SAN);for(const[a,b,r]of[[-150,-560,44],[80,-640,54],[220,-500,34],[-40,-460,28]])oval(a,b,r*1.1,r*.8,'#fff0d0');eyes(24,-220,40,{gap:2.6,look:[-.1,.7]});mouth(24,-140,60,{smile:.8,open:pay>0?.6:0});done();
    at(1660,905,-.03*sin(t*4),.98);path('M-190 0V-330C-270-400-200-500-60-500H90C230-500 290-400 210-330V0Z','#a85c28');path('M-170-10V-320C-240-390-180-474-60-474H80C200-474 256-390 186-320V-10Z','#f4c88a');for(const[a,b,r]of[[-90,-360,64],[90,-400,46],[110,-190,70],[-110,-120,40]]){blob(a,b,r,'#2a8a78',{amp:.12,seed:r});blob(a-4,b-5,r*.7,'#5fd0a8',{amp:.12,seed:r});for(let k=0;k<5;k++){const e=k*1.26;line(a+cos(e)*r*.6,b+sin(e)*r*.6,a+cos(e)*r*1.15,b+sin(e)*r*1.15-10,'#c8f0dc',5);dot(a+cos(e)*r*1.15,b+sin(e)*r*1.15-10,8,'#2a8a78')}}eyes(0,-270,28,{gap:2.8,look:[-.5,.6]});mouth(0,-214,44,{smile:.6,open:pay>0?.6:0});done();
    at(1380,300+20*sin(t*5),.1,.6);for(const d of[0,1]){g.save();fade(.6);at(40+d*30,-60,-.8-.3*d+.35*sin(t*60+d));oval(170,0,210,54,'#eafaff');done();g.restore()}path('M40-20C200-40 360 60 420 150C300 180 140 130 40 70Z','#4a2458');for(let i=0;i<4;i++)path(`M${110+i*64} ${-4+i*20}q24 44 0 ${90-i*6}h22q24-44 0-${88-i*6}z`,KEM);for(let i=0;i<4;i++)curve(20+i*40,60,10+i*70,170,-20+i*80,260,'#4a2458',11);dot(0,10,92,'#6a3a78');dot(-120,10,74,'#4a2458');line(-180,40,-300,210,'#4a2458',11);eyes(-140,0,26,{gap:2.4,look:[-.2,.8],mood:.3});done();
    // quầy hàng, bốn đốm xu cùng rơi xuống
    box(-200,930,2400,400,NGOC3);box(-200,900,2400,60,dark(DONG,.1),12);box(-200,900,2400,18,DONG3,8);for(let i=0;i<9;i++)box(-60+i*240,990,200,120,NGOC2,18);[430,880,1330,1500].forEach((X,i)=>{const q=clamp((pay+.5-i*.03)/.5),y=lerp(420+i*30,850,q*q);if(pay>-.5){glow(X,y,170,'#ffc23a',.7);xn(X,y,60,3,1,(1-q)*5,1,0)}});if(pay>0)[430,880,1330,1500].forEach((X,i)=>burst(X,880,pay-i*.03,{n:14,r:220,size:12,seed:i+2,c:[VANG,KEM,SAN4]}));at(960,-40,0,1);mai(0,0,2300,120,SAN,KEM,16,30);done();done()}];
  F[i0]();vignette(.3,'#0a0a2a')},
'chiec-la'(s){const d=s.on('sunlight fills',1.0,.45,inOut),b=s.on('But at the bottom',1.5,.35,inOut),w=s.hit('turning');
  // pha 1: mặt lá trong nắng. pha 2: bên trong, đập đầy nắng. pha 3: hạ máy xuống bánh xe
  const A=()=>{camera(960,540,lerp(1.0,1.15,s.t)*(1+3*pow(d,3)),-.1);bg('#c8f07a','#5fc86a');path('M-600 540Q500-420 2300 300Q1700 1500-600 540Z','#1f9a5a');path('M-560 530Q500-370 2200 310Q1640 1400-560 530Z','#3fbf6a');curve(-560,530,800,480,2200,310,'#c8f49a',26);for(let i=0;i<13;i++){const x=-200+i*180,y=528-i*13;curve(x,y,x+120,y-160,x+320,y-330,'#a8e88a',10);curve(x,y,x+170,y+130,x+390,y+290,'#a8e88a',10)}for(let i=0;i<130;i++)dot(rand(i)*2000-40,120+rand(i*3)*860,13+9*rand(i+3),i%2?'#1f8f56':'#5fd87a');for(let i=0;i<3;i++)giot(520+i*430,300+i*150,44+i*14,{mat:0,rot:.4,c:'#8fe8ff'});rays(200,-100,{a:.35,c:'#fff6b0',n:18});done()};
  const B=()=>{const cy=lerp(250,680,b),q9=s.on('the same kind',1.2,.2,inOut);camera(960,cy,lerp(1.0,1.0,b)+.32*q9,.03*q9);bg('#0a3a34');box(-400,-700,2800,2600,vgrad(-300,1700,'#8fd86a','#1f8f5a','#0a4a44','#06302e'));
    // chồng đĩa xanh phía xa
    for(let c=0;c<5;c++)for(let i=0;i<5;i++){const X=120+c*430,Y=900+i*76;oval(X,Y+16,190,40,'#0a4a3a');oval(X,Y,190,40,i%2?'#1f8f5a':'#2fae68')}
    // hồ proton (trong lòng đĩa), nắng đổ xuống
    box(-400,-60,2800,520,vgrad(-60,460,'#fff0a0','#ffc53a','#e89a2a'));rays(960,-420,{a:.4,c:'#fffbe0',n:22,r:1300});const day_=clamp(.25+s.p*1.8);for(let i=0;i<150*day_;i++)pro(rand(i)*2200-140+10*sin(s.t*3+i),440-pow(rand(i*3),1.4)*400+8*sin(s.t*4+i),21);
    // mái: màng xanh hứng nắng, tia sáng đẩy proton vào
    mang(-90,70,{r:28,x0:-300,x1:2300,c:'#3fd07a',c2:'#1f8f56'});for(let i=0;i<4;i++){const X=240+i*480;blob(X,-90,96,'#0f6a48',{seed:i,amp:.05});blob(X-6,-96,84,'#5fe08a',{seed:i,amp:.05});glow(X,-96,150,'#f8ffb0',.7+.3*sin(s.t*6+i));eyes(X,-104,17,{gap:2.6,look:[0,-1],smile:1});const u=frac(s.t*.9+i*.3);g.beginPath();for(let k=0;k<=12;k++){const Y=-700+k*44+u*40;k?g.lineTo(X+(k%2?16:-16),Y):g.moveTo(X,Y)}pen('#fffbd0',12);pro(X+20*sin(u*9),-10+u*230,22)}
    // sàn đập xanh, tua bin cùng kiểu
    mang(480,78,{r:28,x0:-300,x1:2300,c:'#3fd07a',c2:'#1f8f56',ho:[[230,570],[790,1130],[1350,1690]]});const rot=s.t*4.4;for(const[X,k]of[[400,.8],[1520,.8],[960,1.14]]){glow(X,900,420,'#c8ff8a',.3);tuabin(X,482,k,rot+X,{nap:'het',bong:0})}
    for(let i=0;i<16;i++){const u=frac(s.t*.4+i/16),X=[400,960,1520][i%3];cham(X+(rand(i)-.5)*300*(.4+u)+60,1040+u*460,18)}for(let i=0;i<9;i++)oval(120+i*230+30*sin(s.t+i),1420+40*sin(i*2),80,18,'#5fe08a66');if(w>0)glow(960,860,700,'#ffe27a',.3*clamp(w*2));done()};
  if(d<1)A();if(d>0){g.save();fade(smooth((d-.45)/.5));B();g.restore()}vignette(.3,'#04201c')},
'bon-ti-nam'(s){const b=s.on('Life seems',.9,.35,inOut),e=s.hit('billion years');
  const A=()=>{const z=s.t*.34;camera(960,520,1.05,.012*sin(s.t));bg('#3a1a4a','#6a2a5e');const V=(q)=>1/(1+max(-.8,q)*1.35);
    for(let i=14;i>=0;i--){const q=i*.5-frac(z*2)*.5,k=V(q);box(960-1500*k,480-900*k,3000*k,1500*k,mix(i%2?'#7a3a6e':'#8a4678','#ffd9a0',clamp(.75-k*.9)))}
    glow(960,470,330,'#ffe9b0',.9);poly([[960-60,560],[960+60,560],[2900,1500],[-980,1500]],'#5a2450');for(let i=0;i<11;i++){const k=V(i*.6-frac(z*1.7)*.6);line(960-1500*k,480+620*k,960+1500*k,480+620*k,'#ffffff18',max(1,9*k))}poly([[930,560],[990,560],[1500,1400],[420,1400]],'#c93a56');
    // hai hàng bệ trưng bày tiền cũ: vỏ ốc, tiền lỗ vuông, đá đục lỗ, giấy, đồng bạc
    for(let i=9;i>=0;i--){const q=i*.66+.12-z*1.25,k=V(q);if(q<-.5)continue;for(const d of[-1,1]){const X=960+d*760*k,Y=480+590*k,n=(i*2+(d>0?1:0))%5,nat=clamp((s.t-.85-i*.28-(d>0?.12:0))*1.1);at(X,Y,0,k*1.75);softShadow(0,4,150,24,.4);box(-110,-260,220,264,'#2a0f36',8);box(-116,-274,232,34,'#a86a8a',8);box(-84,-200,168,60,'#ffffff14',6);const ve=()=>{if(n===0){oval(0,-346,92,62,'#e8b98a');oval(-6,-352,82,52,'#ffe9cf');oval(0,-340,12,44,'#a85c48');for(let j=0;j<5;j++)line(-14,-370+j*14,14,-370+j*14,'#a85c48',5)}else if(n===1){dot(0,-360,82,'#8a5a2a');dot(-4,-364,74,'#c98a3c');box(-24,-386,44,44,'#3a1a4a');ring(-4,-364,60,'#8a5a2a',6)}else if(n===2){dot(0,-374,104,'#6a6478');dot(-6,-380,94,'#a8a0b4');dot(-6,-380,28,'#4a2450')}else if(n===3){at(0,-350,-.08);box(-110,-54,220,108,'#2a7a6a',8);box(-102,-48,204,96,'#8fd0a8',6);ring(0,0,30,'#2a7a6a',7);box(-86,-34,34,18,'#2a7a6a',3);box(52,16,34,18,'#2a7a6a',3);done()}else{dot(0,-360,78,'#7a8296');dot(-4,-364,70,'#cfd8e4');star5(-4,-364,40,'#7a8296')}};
      if(nat<=0)ve();else{const N=6;for(let a=0;a<N;a++)for(let c=0;c<N;c++){const f=clamp(nat*1.7-(c/N)*.4-rand(a*7+c)*.4);if(f>=1)continue;g.save();g.translate((rand(a+c*3)-.5)*90*f,f*f*210);g.beginPath();g.rect(-120+a*40,-480+c*40,40.5,40.5);g.clip();fade(1-f);ve();g.restore()}for(let j=0;j<12;j++){const f=clamp(nat*1.4-rand(j)*.4);dot((rand(j)-.5)*180,-300+rand(j+3)*30-(1-f)*40,9*(f>0?1:0)*sin(f*PI),'#e8c8a0')}oval(0,-276,90*nat,14*nat,'#c9a88a')}done()}}done()};
  const B=()=>{ // vách đá phân tầng: tầng nào cũng có đúng một kiểu xu ấy, xuống tới tầng sâu nhất
    const u=smooth(clamp((s.t-s.at('Life seems')+.2)/max(1,s.d-s.at('Life seems')-.5))),cy=lerp(380,2860,u);camera(960,cy,lerp(1.0,1.15,u),0);const L=['#8fd07a','#c98a52','#e8b06a','#a85c5e','#7a4a78','#4a4a8a','#2f3a70','#1c2450'];bg('#101638');box(-300,-900,2600,1300,'#8fdcea');for(let i=0;i<4;i++)cloud(200+i*500,60+40*(i%2),1);tree(300,300,.9,{seed:2});tree(1500,310,1.1,{c:'#f2784f',seed:4});ban(700,306,.9,{look:[.2,.8]});
    L.forEach((c,i)=>{const y=300+i*380;g.beginPath();g.moveTo(-300,y);for(let k=0;k<=12;k++)g.lineTo(-300+k*220,y+26*sin(k*1.3+i*2));g.lineTo(2400,y+3000);g.lineTo(-300,y+3000);g.closePath();fill(c);for(let k=0;k<26;k++)oval(rand(k+i*30)*2100-60,y+70+rand(k*3+i)*280,30+50*rand(k),9+9*rand(k+1),alpha(k%2?dark(c,.3):lite(c,.25),.5));for(let k=0;k<2;k++){g.beginPath();for(let j=0;j<=12;j++){const q=[-300+j*220,y+130+k*110+22*sin(j*1.3+i*2+k)];j?g.lineTo(...q):g.moveTo(...q)}pen(alpha(dark(c,.4),.35),7)}});
    // hóa thạch thưa dần: xương, vỏ ốc, tảo, rồi chỉ còn vi khuẩn
    const F=(x,y,f)=>{at(x,y);g.strokeStyle='#fff0dc';f();done()};F(470,900,()=>{line(-190,0,170,0,'#fff0dc',14);for(let i=0;i<8;i++)curve(-150+i*38,0,-170+i*38,50,-140+i*38,84-abs(i-3)*9,'#fff0dc',9);path('M170-44C260-60 320-20 330 14L180 40Z','#fff0dc');dot(236,-10,11,'#c98a52')});F(1500,1280,()=>{for(let i=0;i<44;i++){const a=i*.36,r=8+i*2.6;dot(cos(a)*r,sin(a)*r,5+i*.34,i%2?'#fff0dc':'#f4d0a8')}});F(440,1690,()=>{oval(0,0,90,130,'#e8b8b8');for(let i=0;i<7;i++)curve(-80,-80+i*26,0,-64+i*26,80,-80+i*26,'#7a4a5e',7);line(0,-120,0,120,'#7a4a5e',8)});F(1480,2060,()=>{for(let i=0;i<6;i++)curve(0,110,(i-2.5)*30,0,(i-2.5)*60,-120+abs(i-2.5)*18,'#c8b0e8',13)});for(let i=0;i<7;i++)oval(330+i*56,2450+34*sin(i*2),26,13,'#8f9ae0',i);
    for(let i=0;i<8;i++){const y=490+i*380,X=960+90*sin(i*2.1);glow(X,y,230,'#ffc23a',.75);xn(X,y+8,84,3,1,.12*sin(i*3),1,0);ring(X,y-14,150,alpha('#ffe9b0',.35),5)}
    if(e>-.6)glow(960,3150,900,'#ff8a3a',.45);done()};
  if(b<1)A();if(b>0){clip(()=>g.rect(0,H*(1-b),W,H*b),B)}vignette(.4,'#12061e')},
'vi-sao-toi'(s){const n=s.hit('Nobody is sure'),l=s.on('In one lab',.8,.25,inOut),ir=s.hit('a little iron'),ch=s.hit('a simple chemical'),b=s.on('could add my third',.8,.35,inOut),k3=s.hit('third bead'),no=s.hit('but not my cousins');
  const COU=[null,...HO];
  const A=()=>{ // dàn hàng trước bức tường kẻ vạch
    const lia=smooth(clamp((s.t-s.at('and not some')+.2)/1.1)),ra=s.on('Nobody is sure',.9,.45,inOut);camera(lerp(lerp(330,1380,lia),960,ra),lerp(640,560,ra),lerp(2.0,1.0,ra),lerp(lerp(.03,-.03,lia),0,ra));bg('#e8b06a','#ffd9a0');for(let i=0;i<7;i++){box(-300,80+i*120,2600,7,'#c9803c66');box(-300,140+i*120,2600,3,'#c9803c44')}box(-300,900,2600,500,'#a85c48');box(-300,900,2600,16,'#ffb48a');
    [0,1,2,3].forEach(i=>{const X=330+i*420;poly([[X-60,-300],[X+60,-300],[X+230,930],[X-230,930]],'#fff6d02a');oval(X,926,230,34,'#fff0c466');xu(X,900-172*1.25,1.25,{c:COU[i],look:i?[-.8,.05]:[n>0?.8:.2,-.1],mood:i?-.2:.8,smile:i?.3:.2,open:!i&&n<0?.3*abs(sin(s.t*7)):0,lh:!i&&n>-.2?[-140,-40]:undefined,rh:!i&&n>-.2?[140,-40]:[124,78],lid:i?.25:0,seed:i*3+1,bong:true})});if(n>-.1)[0,1,2].forEach(i=>text(330+(i-1)*150,170-60*(i===1),'?',150*max(.01,outBack(clamp(n*2.4-i*.3))),{c:lay([SAN2,MAN,NGOC2],i),w:900,qa:false}));done()};
  const B=()=>{ // bàn thí nghiệm: bốn cốc, ống nhỏ giọt chạy ngang
    camera(960,lerp(600,560,l),lerp(1.15,1.0,l),-.03);bg('#1a4a6e','#2f8a98','#8fdcc8');for(let i=0;i<6;i++){box(-200+i*400,60,340,16,'#0f3a56');for(let j=0;j<4;j++){box(-170+i*400+j*78,60-70-20*(j%2),54,70+20*(j%2),lay([SAN,VANG,'#8b7cf5',NGOC4],i+j)+'aa',12)}}box(-300,860,2600,600,'#e8f0e8');box(-300,860,2600,22,'#ffffff');for(let i=0;i<14;i++)line(-200+i*190,884,-320+i*220,1300,'#a8c8c4',5);
    const dx=960+(ch>0?690*sin((ch)*1.9):0);[0,1,2,3].forEach(i=>{const X=300+i*440,mau=clamp((ir-.1-i*.12)/.6);softShadow(X,874,190,24,.35);path(`M${X-170} 420V820Q${X-170} 870 ${X-120} 870H${X+120}Q${X+170} 870 ${X+170} 820V420Z`,'#ffffff33');path(`M${X-158} ${560+5*sin(s.t*3+i)}Q${X} ${540} ${X+158} ${560-5*sin(s.t*3+i)}V816Q${X+158} 858 ${X+118} 858H${X-118}Q${X-158} 858 ${X-158} 816Z`,mix('#8fd8f0','#e8965a',mau*.75));xu(X,700+10*sin(s.t*2.4+i),.86,{c:COU[i],b:2,look:[(dx-X)/700,-.9],mood:.5,smile:.2,seed:i*3+1,chan:0});path(`M${X-158} 575V816Q${X-158} 858 ${X-118} 858H${X+118}Q${X+158} 858 ${X+158} 816V575Z`,alpha(mix('#8fd8f0','#e8965a',mau*.75),.32));for(let k=0;k<6;k++){const u=frac(s.t*.6+k/6+i*.1);dot(X-120+k*48,850-u*280,6+5*rand(k),'#ffffff88')}box(X-190,408,380,22,'#ffffffaa',11);box(X-140,450,16,330,'#ffffff66',8);
      if(ir>i*.12-.2)for(let k=0;k<7;k++){const u=clamp((ir+.2-i*.12-k*.05)/.6);if(u<=0||u>=1)continue;at(X-70+k*22,lerp(150,600,u*u),k+u*5);poly([[-13,-9],[9,-12],[14,6],[-6,13]],'#a8401c');poly([[-9,-6],[5,-8],[8,2]],'#ff8a4a');done()}});
    // ống nhỏ giọt
    at(dx,240,.04*sin(s.t*3));path('M-26 0V-160H26V0L9 110H-9Z','#ffffff88');path('M-18 0V-90H18V0L6 100H-6Z','#c8f4ff');blob(0,-206,56,SAN2,{amp:.04});blob(-6,-212,46,SAN,{amp:.04});done();for(let k=0;k<3;k++){const u=frac(s.t*1.6+k/3);if(ch>0&&ir<.3)giot(dx,lerp(360,570,u*u),17,{mat:0,c:'#c8f4ff'})}done()};
  const C=()=>{ // cận trong cốc: hạt thứ ba gắn chặt; họ hàng thì tuột
    camera(lerp(620,960,clamp((no+.5)/.6)),lerp(500,560,clamp((no+.5)/.6)),lerp(1.35,.96,smooth(clamp((no+.5)/.6))),.02);bg('#ffb27a','#e8804a','#a83e3a');lightShafts({c:'#fff6d0',a:.2,n:7});bubbles(24,{c:'#ffe9cf',a:.5});for(let i=0;i<9;i++){at(rand(i)*1900,frac(rand(i*3)+s.t*.06)*1100,i+s.t*.4);poly([[-26,-18],[18,-24],[28,12],[-12,26]],'#8a3416');poly([[-18,-12],[10,-16],[16,4]],'#ff9a5a');done()}
    const vao=clamp((k3+.5)/.45),co=vao>=1;xu(560,620,2.1,{b:co?3:2,look:co?[.1,.1]:[.3,-1],smile:.95,open:co&&k3<1.2?.8:.15,mood:co?0:.7,lh:[-140,co?-70:20],rh:[140,co?-70:20],seed:1,khoe:co&&k3<.8?3*(1-k3/.8)*.9:0});if(!co){const p=hatXu(2,{t:s.t,seed:1}),q=inCubic(vao);const X=lerp(1240,560+p[0]*2.1,q),Y=lerp(60,620+p[1]*2.1,q);glow(X,Y,150,VANG,.8);dot(X+5,Y+7,61,dark(SAN,.4));dot(X,Y,60,SAN);shine(X,Y,60,.7)}else{const p=hatXu(2,{t:s.t,seed:1});shock(560+p[0]*2.1,620+p[1]*2.1,k3+.05,{r:420,c:VANG,dur:.7,w:30})}
    [1,2,3].forEach(i=>{const X=1000+i*250,Y=520+(i%2)*200,u=clamp((no+.1-i*.12)/.9);if(no<-.7)return;xu(X,Y,.95,{c:COU[i],b:2,look:u>.4?[.4,.8]:[.1,-.9],mood:.9,smile:u>.4?-.5:.2,open:u>.2&&u<.7?.5:0,seed:i*3+1,lh:u>.3?[-140,-30]:undefined,rh:u>.3?[140,-30]:undefined});const p=hatXu(2,{t:s.t,seed:i*3+1}),hx=X+p[0]*.95,hy=Y+p[1]*.95,rr=27,q=clamp((u-.35)/.65),yy=u<.35?lerp(hy-420,hy-20,u/.35):hy-20-150*sin(q*PI)*.6+q*q*820,xx=hx+q*150;if(u>0&&q<1){dot(xx+3,yy+4,rr,dark(SAN,.4));dot(xx,yy,rr,SAN);shine(xx,yy,rr,.7)}});done()};
  if(l<1)A();if(l>0&&b<1){clip(()=>{const e=l*1.35;g.moveTo(W*(1-e),0);g.lineTo(W+9,0);g.lineTo(W+9,H);g.lineTo(W*(1-e)+W*.3,H)},B)}if(b>0){clip(()=>g.arc(300,640,1900*b+.01,0,TAU),C)}vignette(.26,'#3a0f1a')},
'chu-a'(s){const d=s.hit('drop two'),b=s.on('and become a letter',.8,.3,inOut),L=s.hit('letter A'),z=s.on('in a message',1.5,.1,inOut);
  const CH='GCUAGGCAUCGUUACGGAUCCUAGCA',MC={A:DONG,U:'#4aa8f0',G:'#3fc48a',C:'#a070f0'};
  camera(lerp(lerp(620,900,b),960,z),lerp(lerp(560,640,b),560,z),lerp(lerp(1.45,1.7,b),.92,z),lerp(.04,-.03,z));
  bg('#2a1a5e','#5a2a7e','#e0705a');glow(1500,200,700,'#ffb87a',.5);for(let i=0;i<12;i++)dot(rand(i)*1920,rand(i*3)*700,30+60*rand(i+2),'#ffffff0c');
  // máy viết: khối protein to phía phải nhả dải thư
  const pt=q=>[-560+q*2700,lerp(760,760,q)+130*sin(q*7.5+.7)-0],N=26,o=11;blob(1690,560,330,'#0a3f4f',{amp:.05,seed:3});blob(1680,548,312,NGOC2,{amp:.05,seed:3});blob(1640,490,200,NGOC,{amp:.06,seed:5});eyes(1620,470,40,{gap:2.7,look:[-.8,.6],lid:.2,lidc:NGOC2});ring(1580,470,52,VANG,8);ring(1688,470,52,VANG,8);mouth(1630,570,70,{smile:.5});
  g.beginPath();for(let i=0;i<=60;i++){const p=pt(i/60*.9);i?g.lineTo(p[0],p[1]+66):g.moveTo(p[0],p[1]+66)}pen('#7a2a4a',40);g.beginPath();for(let i=0;i<=60;i++){const p=pt(i/60*.9);i?g.lineTo(p[0],p[1]+60):g.moveTo(p[0],p[1]+60)}pen(SAN,28);
  for(let i=0;i<N;i++){const p=pt((i+.5)/N*.9),r=pt((i+.6)/N*.9),a=atan2(r[1]-p[1],r[0]-p[0]),c=CH[i];if(i===o)continue;at(p[0],p[1],a);line(0,30,0,64,'#7a2a4a',14);box(-40,-44,80,88,dark(MC[c],.4),18);box(-40,-48,80,84,MC[c],18);box(-32,-42,64,18,'#ffffff44',9);text(0,-2,c,58,{c:MAN2,w:900,qa:false});done()}
  // xu về hưu: mũ, vali; thả hai hạt rồi nằm vào ô trống
  const O=pt((o+.5)/N*.9),O2=pt((o+.6)/N*.9),ao=atan2(O2[1]-O[1],O2[0]-O[0]),q=inOut(clamp((L+.75)/.6));if(b<1||q<1){at(O[0],O[1],ao);g.setLineDash([12,10]);g.beginPath();g.roundRect(-42,-48,84,88,18);pen('#ffe9b0',6);g.setLineDash([]);done()}
  const con=d>.15?1:d>-.1?2:3,X=lerp(560,O[0],q),Y=lerp(500,O[1]-4,q)-190*sin(q*PI);if(q<1){const k=lerp(.92,.42,q);xu(X,Y,k,{b:con,look:q>0?[.6,.8]:d>-.2&&d<.8?[.2,-.9]:[.5,.1],smile:.8,lid:.25,open:q>0?.4:0,rot:lerp(0,ao+TAU,q),seed:4,lh:[-132,96],rh:[128,-60+8*sin(s.t*6)]});if(q<=0){at(X-122,Y+112,.03*sin(s.t*3));box(-64,-10,120,92,'#5e2a20',12);box(-64,-14,114,86,'#a85c38',12);box(-24,-34,40,22,'#5e2a20',8);box(-44,-14,12,86,VANG);box(22,-14,12,86,VANG);done();path(`M${X-116} ${Y-54}Q${X-6} ${Y-96} ${X+104} ${Y-54}Q${X-6} ${Y-34} ${X-116} ${Y-54}Z`,'#e8c07a');path(`M${X-66} ${Y-66}Q${X-60} ${Y-134} ${X-6} ${Y-128}Q${X+56} ${Y-134} ${X+58} ${Y-66}Q${X-6} ${Y-82} ${X-66} ${Y-66}Z`,'#ffe1a0');path(`M${X-66} ${Y-66}Q${X-6} ${Y-84} ${X+58} ${Y-66}L${X+58} ${Y-82}Q${X-6} ${Y-100} ${X-64} ${Y-82}Z`,SAN2)}}
  else{at(O[0],O[1],ao,1+.12*sin(clamp((L+.1)/.4)*PI));glow(0,0,150,VANG,.7);line(0,30,0,64,'#7a2a4a',14);box(-44,-48,88,96,DONG2,20);box(-44,-52,88,92,DONG,20);box(-36,-46,72,18,'#ffffff55',9);text(0,-4,'A',64,{c:MAN2,w:900,qa:z>=1});done();for(let i=0;i<3;i++){shock(O[0],O[1],L-.0-i*.12,{r:190,c:VANG,dur:.6,w:14})}}
  if(d>-.1)for(let k=0;k<2;k++){const u=d+.1-k*.25;if(u<0||u>1.6)continue;const bx=600+(k?-1:1)*u*260,by=290-260*u+760*u*u;dot(bx+3,by+4,27,dark(SAN,.4));dot(bx,by,26,SAN);shine(bx,by,26,.7)}
  done();vignette(.32,'#14062e')},
'nua-ky'(s){const r=s.hit('four hundred'),k=s.on('your body has remade',.9,.3,inOut),e=s.on('That is every coin',1.0,.3,inOut);
  const A=()=>{ // nhìn qua vai xuống màn hình điện thoại
    camera(960,560,lerp(1.0,1.14,s.t/2.2),-.04);bg('#3a2a8a','#6a4ab8');for(let i=0;i<9;i++)for(let j=0;j<6;j++)dot(60+i*230+(j%2)*115,60+j*200,22,'#ffffff0d');path('M-200 1300C-100 700 500 640 700 900L900 1300Z','#7a6cf0');path('M2100 1300C2060 760 1500 660 1260 900L1060 1300Z','#6a5ce0');at(980,520,.06);box(-300,-440,600,880,'#0d0524',60);box(-308,-450,600,880,'#2a1a5e',60);box(-280,-420,544,820,'#e8705a',40);clip(()=>g.roundRect(-280,-420,544,820,40),()=>{g.fillStyle=vgrad(-420,400,'#ff9f7a','#ffc48f','#e8705a');g.fillRect(-280,-420,544,820);rays(0,0,{a:.2,n:16});const m=layer('mt',900,560,()=>{at(450,250,0,.46);matTo(0,0,1,{look:[0,.1]});done()});g.save();g.translate(-8,-130);g.drawImage(m,0,0,900,560,-272,-170,544,340);g.restore();xu(-10,190,.72,{look:[.1,-.3],smile:.9,open:.3*abs(sin(s.t*7)),seed:3})});box(-250,350,480,14,'#ffffff66',7);box(-250,350,480*.965,14,VANG,7);dot(-250+480*.965,357,17,VANG);done();for(const[X,Y,a]of[[620,760,.5],[1330,700,-.45]]){at(X,Y,a);for(let i=0;i<4;i++)oval(X<900?90:-90,-80+i*62,86,30,i%2?'#ffc48f':'#ffd0a1');oval(0,60,110,170,'#ffd0a1');done()}done()};
  const B=()=>{const X=960;const hn=s.on('more than once',1.3,.2,inOut);camera(960,lerp(lerp(560,540,e),300,hn),lerp(1.12,1,k)*lerp(lerp(1,.94,e),1.55,hn),.05*hn);bg('#0f6476','#2fa89c','#ffe0a6');rays(X,470,{a:.16,c:'#fff3c8',n:22});for(let i=0;i<12;i++)box(-200+i*200,900,190,500,i%2?'#0d5a6a':'#0f6474');box(-300,890,2600,20,'#58d3b8');
    // cân đồng hồ lò xo khổng lồ, mặt cân có kim quay
    const w=clamp((s.t-s.at('your body has remade'))/max(.6,s.at('four hundred')-s.at('your body has remade')+.3)),lun=26*w;softShadow(X,900,360,40,.4);path(`M${X-250} 896L${X-190} 520H${X+190}L${X+250} 896Z`,SAN3);path(`M${X-250} 890L${X-190} 514H${X+170}L${X+226} 890Z`,SAN);dot(X-6,706,152,SAN3);dot(X-10,700,146,KEM);for(let i=0;i<11;i++){const a=-PI*1.25+i*PI*1.5/10;line(X-10+cos(a)*112,700+sin(a)*112,X-10+cos(a)*132,700+sin(a)*132,MAN2,i%5?5:10)}const a=-PI*1.25+PI*1.5*.8*w+.03*sin(s.t*18)*(w<1?1:0);line(X-10,700,X-10+cos(a)*104,700+sin(a)*104,SAN2,13);dot(X-10,700,18,MAN2);box(X-34,470+lun,68,60-lun,'#5e2140');path(`M${X-330} ${430+lun}H${X+330}Q${X+280} ${500+lun} ${X+150} ${500+lun}H${X-150}Q${X-280} ${500+lun} ${X-330} ${430+lun}Z`,'#a86a3a');path(`M${X-330} ${424+lun}H${X+330}Q${X+280} ${488+lun} ${X+150} ${488+lun}H${X-150}Q${X-280} ${488+lun} ${X-330} ${424+lun}Z`,VANG);
    // đống xu lớn dần; rồi vòng xoay một vòng và hơn nữa
    const n=floor(70*w),xoay=e;for(let i=0;i<n;i++){let q=0,j=i;while(j>=12-q){j-=12-q;q++}const hx=X+(j-(11-q)/2)*46,hy=396+lun-q*36,v=frac(i/70+s.t*.16),aa=v*TAU*1,ox=X+cos(aa)*760,oy=470+sin(aa)*360,pp=smooth(clamp(xoay*1.6-rand(i)*.6));xn(lerp(hx,ox,pp),lerp(hy,oy,pp)-90*sin(pp*PI),27+8*pp,3,1,(rand(i)-.5)*.5*(1-pp)+pp*(aa+PI/2),1,1)}if(w<1)for(let i=0;i<9;i++){const u=frac(s.t*1.1+i/9);xn(X+(rand(i)-.5)*420,lerp(-60,330,u*u),27,3,1,u*7,1,1)}
    if(e>0){ban(X,424+lun,1.15*max(.02,outBack(clamp(e*2.2-.5))),{look:[cos(s.t*1),-.4],smile:.9,open:.4,mood:.4,lh:[-86,-150+6*sin(s.t*5)],rh:[86,-150-6*sin(s.t*5)]});for(let i=0;i<2;i++){const a0=s.t*TAU*.16+i*PI;ring(X,0,0,'#fff')}}
    if(r>-.2)tag(1560,250,'≈ 400 g',{size:96,p:clamp((r+.2)*2.4)*clamp(1-(e-.35)*5),b:MAN,c:VANG,r:.03});done()};
  if(k<1)A();if(k>0){clip(()=>g.arc(970,560,1300*k+.01,0,TAU),B)}vignette(.28,'#0a1a3a')},
'khong-hay'(s){camera(lerp(1000,930,s.p),540,lerp(1.0,1.1,s.p),0);bg('#ffb48a','#ffd0a1');
  // nửa gương mặt sát khung, phía sau là phòng tối mờ
  g.save();g.beginPath();g.rect(-400,-300,2700,1700);g.clip();box(-400,-300,1000,1700,'#2a4a8a');for(let i=0;i<7;i++)dot(60+i*90,140+i*130,60+20*(i%3),alpha(lay([VANG,SAN4,NGOC4],i),.28));path('M560-300C470 60 380 260 400 470C404 560 330 640 300 710C290 750 350 770 372 780C350 830 380 850 372 890C364 950 420 1000 560 1010C640 1060 640 1200 640 1400H2400V-300Z','#ffd0a1');path('M640-300C560 60 480 260 500 470C540 640 470 700 480 760C560 900 520 960 700 1010C760 1100 760 1200 770 1400H2400V-300Z','#ffdcb8');path('M520-300C600-100 900 60 1300 40C1700 20 2000 200 2100 700V-300Z','#7a2d4d');for(let i=0;i<6;i++)curve(620+i*200,-300,900+i*170,-60,1500+i*120,60+i*46,'#92405f',22);
  oval(1190,800,230,120,'#ff8a7a44');curve(360,776,440,800,500,768,'#d8806a',11);curve(384,900,520,930,640,870,'#a83a4a',18);
  // mắt nghiêng to, xu soi trong con ngươi
  const X=860,Y=440;g.save();g.beginPath();g.moveTo(X-270,Y+10);g.bezierCurveTo(X-190,Y-230,X+180,Y-230,X+290,Y+30);g.bezierCurveTo(X+160,Y+180,X-160,Y+190,X-270,Y+10);g.clip();g.fillStyle='#fff6ea';g.fillRect(X-320,Y-260,680,520);const lx=X-24+16*sin(s.t*1.5);dot(lx,Y-16,176,NGOC3);dot(lx,Y-16,164,NGOC2);for(let i=0;i<36;i++){const a=i/36*TAU;line(lx+cos(a)*96,Y-16+sin(a)*96,lx+cos(a+.06)*150,Y-16+sin(a+.06)*150,i%3?NGOC:VANG,9)}dot(lx,Y-16,94,MAN2);xn(lx+4,Y+10,38,3,1,.14*sin(s.t*6),1,1);glow(lx,Y,90,'#ffb84d',.35);dot(lx-62,Y-84,34,'#ffffff');dot(lx+66,Y+56,15,'#ffffffcc');g.beginPath();g.moveTo(X-300,Y-260);g.lineTo(X+330,Y-260);g.lineTo(X+290,Y+30);g.bezierCurveTo(X+180,Y-150,X-190,Y-150,X-270,Y+10);g.closePath();fill(alpha('#7c2a55',.28));g.restore();
  g.beginPath();g.moveTo(X-270,Y+10);g.bezierCurveTo(X-190,Y-230,X+180,Y-230,X+290,Y+30);pen(MAN2,30);for(let i=0;i<9;i++){const p=.06+i*.11,q=bez([X-270,Y+10],[X-190,Y-230],[X+180,Y-230],[X+290,Y+30],p);curve(q[0],q[1],q[0]-20+(p-.5)*110,q[1]-50,q[0]-34+(p-.5)*220,q[1]-78+abs(p-.5)*50,MAN2,14)}curve(X-240,Y+40,X,Y+190,X+260,Y+60,'#d8806a',9);curve(X-250,Y-250-8*sin(s.t*2),X+20,Y-350-8*sin(s.t*2),X+330,Y-220,'#7a2d4d',44);g.restore();done();vignette(.26,'#3a0f2a')},
'lai-den-luot'(s){const u=s.hit('My minute is up'),h=s.hit('Three beads'),sn=s.hit('nice shine'),b=s.on('and somebody',.9,.25,inOut),v=s.hit('reaching for me');
  const A=()=>{camera(lerp(900,1000,s.p),lerp(520,560,s.p),lerp(1.12,1.0,s.p),.02);bg('#0f6476','#37b3a4','#ffe0a6','#ffc08c');phoXa(1500+s.t*10,620,{c1:'#f4ad84',c2:'#259c98'});for(let i=0;i<3;i++)day(-100+i*700,150,620+i*700,150,130,MAN2,6,6);datCho(860);quay(300,900,1.3,{c1:'#8b7cf5',mat:'#5a3f9e',seed:4});for(let i=0;i<4;i++){const x=frac(i/4+s.t*.05)*2300-180;dan(i+1,x,900,.95,{di:1,look:[.6,.1]})}
    const nh=u>0&&u<.5?-30*sin(u/.5*PI):0;xu(1130,660+nh,1.7,{look:h>-.1?[.1,-.05]:u>-.5?[-.8,.3]:[.1,0],smile:.7,open:.35*abs(sin(s.t*7)),lh:u>-.6&&h<-.1?[-120,-20]:[-128,70],rh:sn>-.1?[132,-70]:[126,60],khoe:h>-.1?min(3,(h+.1)*4):0,seed:3,bong:true,mood:.25});
    if(u>-.6&&h<-.1){at(1130-120*1.7,660-20*1.7+nh,.08*sin(s.t*8));line(0,0,0,40,VANG,6);dot(3,92,58,DONG2);dot(0,88,56,VANG);dot(0,88,44,KEM);const a=-PI/2+TAU*clamp((s.t)/max(.4,s.at('is up')));line(0,88,cos(a)*34,88+sin(a)*34,SAN2,7);if(u>0)for(let k=0;k<2;k++)ring(0,88,70+k*18+8*sin(s.t*40),'#ffe9b0',5,-1,.4);done()}
    if(sn>-.1&&sn<1)spark(1130+90,660-110,60*sin(clamp((sn+.1)/1)*PI),'#ffffff',sn*2);done()};
  const B=()=>{const q=inOut(clamp((v+1.0)/1.5));camera(lerp(1000,960,b),lerp(600,560,b),lerp(1.2,1.0,b)+.1*q,.06);bg('#b85c58');g.drawImage(layer('gach',2300,1500,()=>{bg('#a84e54');for(let r=0;r<17;r++)for(let i=0;i<20;i++){const c=['#c96a5e','#d97a66','#bf5f5a'][floor(rand(i*7+r*3)*3)];box(i*124+(r%2)*62-60,r*90,116,82,c,22);box(i*124+(r%2)*62-50,r*90+8,60,12,'#ffffff18',6)}}),-190,-200);
    // từ trên cao: xu bé tí ngửa mặt, bóng bàn tay phủ dần
    const X=760,Y=700;for(let i=0;i<9;i++){const a=i*2.3,x=X+cos(a)*(430+240*rand(i))+18*s.t*(rand(i+3)-.5),y=Y+sin(a)*(300+120*rand(i+5));oval(x+26,y+30,60,40,'#5a1f3a55');xn(x,y,42,i%4?3:2,i%4?1:0,a,1,1)}
    g.save();fade(.5*(.3+.7*q));oval(X+30,Y+40,lerp(560,230,q),lerp(420,190,q),'#2a0a2a',-.5);g.restore();oval(X+36,Y+48,112,80,'#3a0f2a66');xu(X,Y,1.05,{look:[.7,-.9],smile:.5,open:v>-.6?.55:.1,mood:.8,lh:[-130,-50],rh:[130,-60],seed:3,pose:'sit'});
    tayEn(lerp(1700,X+150,q),lerp(-160,Y-190,q),lerp(1.7,1.02,q),-.82,{mo:lerp(1.35,.55,q)});done()};
  if(b<1)A();if(b>0){clip(()=>{const e=b*1.4;g.moveTo(W*(1-e),0);g.lineTo(W+9,0);g.lineTo(W+9,H);g.lineTo(W*(1-e)+W*.3,H)},B)}vignette(.3,'#2a0a2e')},
'tra-tien'(s){const n=s.hit('Blink again'),p=s.hit('I will pay'),dong=smooth(clamp((p-.55)/.55)),k=smooth(s.p*1.3);camera(lerp(900,960,k),lerp(600,560,k),lerp(1.16,1.0,k)*(1+.05*dong));
  const lid=matTo(960,560,1,{dong,look:[lerp(-.35,-.62,k),.62],co:.5*k});
  // xu tự gỡ hạt trên cùng, đưa về phía mắt
  const up=inOut(clamp((p+.75)/.6)),X=400,Y=860,z=1.12,cho=p>-.75;const f=hatXu(2,{t:s.t,seed:2}),tx=lerp(X+f[0]*z,X+260,up),ty=lerp(Y+f[1]*z,Y-190,up)-60*sin(up*PI);
  if(dong>0){g.save();fade(dong*.55);g.fillStyle='#3a0f2e';g.fillRect(-300,-300,2600,1800);g.restore()}
  softShadow(X,Y+174*z,150,24,.4);glow(tx,ty,lerp(120,420,up)*(1+.4*dong),'#ffc23a',lerp(.2,.9,up));xu(X,Y,z,{b:cho?2:3,look:[.75,-.7],smile:.95,open:n<0?.25*abs(sin(s.t*7)):p>-.2&&p<.7?.5:0,mood:.2,lh:[-126,80],rh:cho?[(tx-X)/z-24,(ty-Y)/z+26]:[128,-40+10*sin(s.t*6)],rot:-.04+.05*up,seed:2});
  if(cho){dot(tx+4,ty+5,35,dark(SAN,.4));dot(tx,ty,34,SAN);dot(tx-4,ty-5,24,lite(SAN,.2));shine(tx,ty,34,.8);for(let i=0;i<8;i++){const a=i/8*TAU+s.t;line(tx+cos(a)*56,ty+sin(a)*56,tx+cos(a)*(78+10*sin(s.t*6+i)),ty+sin(a)*(78+10*sin(s.t*6+i)),'#ffe9b0',7)}}
  done();vignette(.28+.5*dong,'#1a0620')}
});

})();
