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
// ===== VẬT VÀ NHÂN VẬT RIÊNG CỦA yt-dyson =====
const VG='#ffc52e',VG2='#e89a12',CM='#ff7a1f',DO='#e8432e',MUC='#141a45',KEM='#fff2d4',CB='#1f4fd8',CB2='#12318f',PH='#9fd8ff',NG='#57cbae',NG2='#349a8b',THEP='#a9b9d6',THEP2='#6f7fa8';
const lp=(a,b,k)=>a+(b-a)*clamp(k),nhip=(t,a,b)=>clamp((t-a)/(b-a));
const mo=(a,f)=>{if(a<=.003)return;g.save();fade(a);f();g.restore()};
const trong=(x,y,r,s,f)=>{at(x,y,r,s);f();done()};
// ---------- nền ----------
function luoi(o={}){const {x0=-200,y0=-200,w=W+400,h=H+400,b=80,c='#ffffff',a=.1}=o;g.save();fade(a);g.beginPath();for(let x=x0;x<=x0+w;x+=b){g.moveTo(x,y0);g.lineTo(x,y0+h)}for(let y=y0;y<=y0+h;y+=b){g.moveTo(x0,y);g.lineTo(x0+w,y)}pen(c,2);g.beginPath();for(let x=x0;x<=x0+w;x+=b*4){g.moveTo(x,y0);g.lineTo(x,y0+h)}for(let y=y0;y<=y0+h;y+=b*4){g.moveTo(x0,y);g.lineTo(x0+w,y)}pen(c,4);g.restore()}
function vuTru(o={}){const {c=['#0b1a66','#143a9e','#1d56c4'],dx=0,dy=0,seed=1,am=0,ax=960,ay=540,l=.055,n=130}=o;bg(...c);if(am)glow(ax,ay,1500,'#ff8a2e',am);luoi({x0:-320-(((dx*.3)%320)+320)%320,y0:-320-(((dy*.3)%320)+320)%320,w:W+900,h:H+900,a:l,c:PH});stars({n,seed,dx,dy,a:.9})}
function banVe(o={}){const {c=['#1f4fd8','#173cae'],a=.16,dx=0}=o;bg(...c);luoi({x0:-320-dx%320,w:W+900,a,c:'#cfe8ff'});vignette(.28,'#07124a')}
const phan=(c='#e9f5ff',w=6)=>({c,w});
// ---------- Mặt Trời ----------
function mt(x,y,r,o={}){const {t=T,quang=1,mat=null,lua=1,smile=.6,open=0,mood=0,look=[.3,.2],ria=1}=o;
  if(quang){glow(x,y,r*2.5,'#ff8a2e',.5*quang);glow(x,y,r*1.55,'#ffd24a',.65*quang)}
  if(ria)for(let i=0;i<7;i++){const a=i/7*TAU+.35*sin(t*.2+i)+i*.4,h=r*(.16+.1*sin(t*.9+i*2)**2),w=r*(.12+.05*rand(i+2));at(x+cos(a)*r*.97,y+sin(a)*r*.97,a+PI/2);g.beginPath();g.ellipse(0,0,w,h*1.5,0,PI,TAU);pen('#ff6a1f',r*.05);g.beginPath();g.ellipse(0,0,w,h*1.5,0,PI,TAU);pen('#ffb52e',r*.022);done()}
  if(lua){const n=44;smoothPts(Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=r*(1.035+.03*sin(i*2.7+t*2.1)+.028*sin(i*1.37-t*2.9));return[x+cos(a)*k,y+sin(a)*k]}));fill('#ff6a1f')}
  dot(x,y,r,'#ff9a26');dot(x-r*.03,y-r*.04,r*.93,'#ffb52e');
  clip(()=>g.arc(x,y,r*.985,0,TAU),()=>{dot(x-r*.14,y-r*.16,r*.8,'#ffc93d');dot(x-r*.24,y-r*.26,r*.58,'#ffdc62');
    for(let i=0;i<34;i++){const a=rand(i+5)*TAU,q=r*.95*sqrt(rand(i+19)),dd=t*.02,u=x+cos(a+dd)*q,v=y+sin(a+dd)*q*.97,k=r*(.035+.06*rand(i+3))*(.8+.3*sin(t*1.3+i*2));mo(.5,()=>oval(u,v,k*1.5,k*.75,i%3?'#ff8a1f':'#fff0a0',a*.5))}
    for(let i=0;i<4;i++){const a=.8+i*1.7+t*.015,q=r*(.35+.4*rand(i+60));mo(.7,()=>{oval(x+cos(a)*q,y+sin(a)*q,r*.075,r*.05,'#e8551c',a);oval(x+cos(a)*q,y+sin(a)*q,r*.038,r*.026,'#a92f16',a)})}
    ring(x,y,r*.985,'#fff3b0',r*.03,-2.9,-1.2)});
  if(mat){oval(x-r*.46,y+r*.16,r*.13,r*.08,'#ff6a1faa');oval(x+r*.46,y+r*.16,r*.13,r*.08,'#ff6a1faa');eyes(x,y-r*.04,r*.13,{gap:3.7,look,mood,bc:'#8a3412',iris:'#5a1d10'});mouth(x,y+r*.17,r*.32,{smile,open,c:'#8a2a12'})}}
// mặt sàn Mặt Trời sát ống kính: y = mép trên ở giữa khung, R = bán kính
function sanLua(y,o={}){const {R=2600,x=960,t=T,cao=1,troi=0}=o,cy=y+R;glow(x,y+80,1500,'#ff9a2e',.6);
  for(let L=0;L<3;L++){const c=['#ff5a1a','#ff8a1f','#ffb52e'][L],n=54,pts=[];for(let i=0;i<=n;i++){const k=(i/n-.5)*1.25,q=R-L*46+cao*(30-L*7)*(sin(i*1.9+t*(1.7+L*.5)+L)+.8*sin(i*.83-t*1.3+L*2))+cao*(i%6===(L*2)%6?46:0)*(.6+.4*sin(t*2.3+i));pts.push([x+sin(k)*q,cy-cos(k)*q])}g.beginPath();g.moveTo(-600,H+900);g.lineTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.lineTo(...pts[n]);g.lineTo(W+600,H+900);g.closePath();fill(c)}
  for(let i=0;i<70;i++){const k=(frac(rand(i+3)+troi)-.5)*1.15,d=130+pow(rand(i*3+1),.8)*760,q=R-d,u=x+sin(k)*q,v=cy-cos(k)*q,s=24+d*.085,p=.75+.25*sin(t*1.1+i*2.1);if(v>H+90)continue;mo(.85,()=>{oval(u,v+s*.12,s*1.55*p,s*.62*p,'#ff8a1f',k);oval(u,v,s*1.3*p,s*.48*p,i%3?'#ffd04a':'#ffe788',k)})}}
// ---------- THƯỚC DÂY ----------
// thước theo đường cong bậc hai, có vạch, có móc thép ở đầu (u,v)
function thuoc(x,y,i,j,u,v,w=26,o={}){const {hook=1,troi=0,sang=1,b=w*1.1}=o,A=[x,y],B=[i,j],C=[u,v];
  curve(x,y,i,j,u,v,'#b8740c',w+7);curve(x,y,i,j,u,v,VG,w);g.save();g.lineCap='butt';
  let L=0,p0=A;const N=40;for(let k=1;k<=N;k++){const p=quad(A,B,C,k/N);L+=hypot(p[0]-p0[0],p[1]-p0[1]);p0=p}
  const n=min(240,floor(L/b));for(let k=0;k<n;k++){const q=(k+frac(troi))/n;if(q>.985)continue;const p=quad(A,B,C,q),p2=quad(A,B,C,min(1,q+.004)),a=atan2(p2[1]-p[1],p2[0]-p[0]),id=((k-floor(troi))%5+5)%5,l=id===0?w*.95:w*.42,nx=-sin(a),ny=cos(a);line(p[0]-nx*w*.5,p[1]-ny*w*.5,p[0]-nx*(w*.5-l),p[1]-ny*(w*.5-l),id===0?DO:MUC,w*.12)}g.restore();
  if(hook){const p=quad(A,B,C,.985),a=atan2(v-p[1],u-p[0]);at(u,v,a,w/26);box(-12,-19,22,38,'#dfe8f7',4);box(4,-19,9,52,'#9fb0cf',3);dot(-3,0,4,'#6f7fa8');done()}}
// ---------- CHỦ THẦU: ốc sên, vỏ là cuộn thước. Gốc (0,0) ở giữa bàn chân, mặt quay phải ----------
const KHE=[70,-104];
function sen(x,y,s,o={}){const {dir=1,rot=0,t=T,look=[.4,.1],mood=0,smile=.35,open=0,nhai=0,tay=null,giua=null,cam=null,cao=1,lac=1,lid=.12,bo=0,quay=0,mu=1,co=0,vo=1,lanh=0,troi=0,ngu=0}=o;
  const B=mix(NG,'#a9dcf2',lanh),B2=mix(NG2,'#6fa9d0',lanh),b=bo?6*sin(t*bo*TAU):0,ny=co*70;at(x,y,rot,s*dir,s);if(o.bong!==0)softShadow(-10,6,220,26,.32);
  // chân lượn
  g.beginPath();g.moveTo(-290-b,3);g.quadraticCurveTo(-190,-10,-128,-52);g.lineTo(70,-60);g.quadraticCurveTo(94,-80,98,-140+ny);g.quadraticCurveTo(102,-226+ny,168,-226+ny);g.quadraticCurveTo(238,-224+ny,238,-158+ny);g.quadraticCurveTo(236,-112+ny,206,-92+ny*.6);g.quadraticCurveTo(186,-60,206+b,-22);g.quadraticCurveTo(214+b,2,188+b,2);
  for(let i=0;i<9;i++){const q=188-i*47;g.quadraticCurveTo(q-12,(bo?8*sin(t*bo*TAU+i*1.3):3),q-47,2)}g.closePath();fill(B);
  clip(()=>{g.moveTo(-290,3);g.quadraticCurveTo(-190,-10,-128,-52);g.lineTo(70,-60);g.quadraticCurveTo(94,-80,98,-140+ny);g.quadraticCurveTo(102,-226+ny,168,-226+ny);g.quadraticCurveTo(238,-224+ny,238,-158+ny);g.quadraticCurveTo(236,-112+ny,206,-92+ny*.6);g.quadraticCurveTo(186,-60,206,-22);g.lineTo(214,20);g.lineTo(-300,20)},()=>{path('M-300 10Q-120-30 60-24Q160-20 230-26V30H-300Z',B2);path(`M98 ${-140+ny}Q92-60 60-50L130-40Q124-90 132 ${-150+ny}Z`,B2);for(let i=0;i<4;i++)oval(214-i*4,-118+i*24+ny*.6,20,7,lite(B,.35),-.1);oval(150,-206+ny,40,12,lite(B,.4),-.2)});
  // khăn quàng ca rô
  path(`M92 ${-120+ny}Q150 ${-88+ny} 218 ${-98+ny}L212 ${-72+ny}Q146 ${-60+ny} 90 ${-92+ny}Z`,DO);path(`M110 ${-94+ny}L82 ${-46+ny}L118 ${-52+ny}L128 ${-86+ny}Z`,dark(DO,.18));for(let i=0;i<5;i++)dot(112+i*22,-98+ny+[0,8,10,8,2][i],4.5,KEM);
  // vỏ = hộp thước dây
  if(vo){at(-58,-158,.05*sin(t*1.7)*lac);dot(6,10,142,'#0a103599');dot(0,0,142,VG2);dot(-3,-4,136,VG);for(let i=0;i<16;i++){const a=i/16*TAU+quay;at(cos(a)*128,sin(a)*128,a);box(-9,-9,18,18,'#c97d0c',5);done()}
  dot(0,0,108,MUC);dot(0,0,100,'#26306e');g.save();g.rotate(-quay*1.0);g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU*2.9,r=22+i/90*72;i?g.lineTo(cos(a)*r,sin(a)*r):g.moveTo(r,0)}pen('#b8740c',21);g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU*2.9,r=22+i/90*72;i?g.lineTo(cos(a)*r,sin(a)*r):g.moveTo(r,0)}pen('#ffd35a',16);for(let i=0;i<46;i++){const q=i/46,a=q*TAU*2.9,r=22+q*72;line(cos(a)*(r-7),sin(a)*(r-7),cos(a)*(r+(i%5?-1:7)),sin(a)*(r+(i%5?-1:7)),i%5?MUC:DO,3)}g.restore();
  dot(0,0,24,'#dfe8f7');dot(0,0,15,THEP);at(0,0,-quay);box(-12,-3,24,6,THEP2,2);done();ring(0,0,124,'#ffe28a',7,-2.7,-1.5);done();
  box(44,-122,46,36,'#c97d0c',9);box(66,-114,26,20,MUC,4)}
  // cuống mắt, mũ
  const m1=[118-10*cos(t*1.1),-322*cao+(1-cao)*-230+ny+5*sin(t*1.6)],m2=[214+8*sin(t*1.3),-330*cao+(1-cao)*-230+ny+5*sin(t*1.4+1)];
  curve(140,-206+ny,126,-260+ny,m1[0],m1[1]+14,B2,25);curve(196,-206+ny,206,-262+ny,m2[0],m2[1]+14,B,25);
  if(mu){path(`M104 ${-206+ny}Q106 ${-262+ny} 166 ${-262+ny}Q226 ${-260+ny} 232 ${-206+ny}Z`,CM);path(`M182 ${-261+ny}Q226 ${-256+ny} 232 ${-206+ny}H196Z`,dark(CM,.2));path(`M96 ${-210+ny}Q170 ${-228+ny} 268 ${-204+ny}Q272 ${-190+ny} 254 ${-190+ny}Q170 ${-206+ny} 100 ${-190+ny}Z`,'#d9560f');dot(166,-262+ny,8,'#d9560f');
    at(100,-214+ny,-.32);box(-70,-8,92,15,VG,3);poly([[-70,-8],[-92,-.5],[-70,7]],KEM);poly([[-84,-3],[-92,-.5],[-84,2]],MUC);box(14,-8,14,15,'#ff8fa0',4);done();
    curve(140,-216+ny,130,-262+ny,m1[0]+1,m1[1]+30,B2,24);curve(196,-216+ny,205,-264+ny,m2[0]-1,m2[1]+30,B,24)}
  for(const [i,m] of [m1,m2].entries()){dot(m[0],m[1],36,i?B:B2);eye(m[0]+3,m[1]+1,28,{look,lid:ngu?.9:lid,lidc:i?dark(B,.12):dark(B2,.12),iris:MUC,shut:ngu||blink(t,.3)>.45?1:0});const k=(i?1:-1)*mood*11;at(m[0]+2,m[1]-37,.12*(i?1:-1)-k*.03);path('M-30 6Q-26-14 0-13Q28-13 32 4Q14-3 0-1Q-14-2-30 6Z',KEM);done()}
  // miệng
  const nh=nhai?abs(sin(t*9))*.5*nhai:0;oval(196,-136+ny,12,7,'#ff7d7055');mouth(214,-152+ny,40,{smile,open:max(open,nh),c:'#16403f',lw:7});
  if(lanh>.2)for(let i=0;i<7;i++){const q=[[-150,-40],[-190,-250],[20,-290],[120,-60],[190,-210],[232,-120],[-80,-18]][i];mo(lanh,()=>poly([[q[0]-13,q[1]],[q[0]+13,q[1]],[q[0],q[1]+44+rand(i)*34]],'#e6f7ff'))}
  if(tay){const [u,v]=tay,[i,j]=giua||[lerp(KHE[0],u,.55),lerp(KHE[1],v,.4)+70];thuoc(KHE[0]+14,KHE[1],i,j,u,v,o.rong||22,{troi});if(cam){g.save();g.translate(u,v);cam();g.restore()}}
  done()}
// ---------- TỜ ĐƠN = CHIẾC LÁ. mat 0 = mặt trước, 1 = mặt sau; cong = cuộn về phía nắng; can = vết gặm ----------
const VIEN=(()=>{const p=[];const E=(a,b,c,d,n)=>{for(let i=0;i<n;i++){const k=i/n;p.push([lerp(a,c,k),lerp(b,d,k)]);p.push([lerp(a,c,k+.62/n)+(d-b)/n*.16,lerp(b,d,k+.62/n)-(c-a)/n*.16])}};E(-150,-196,150,-204,7);E(150,-204,162,190,9);E(162,190,-146,204,7);E(-146,204,-150,-196,9);return p})();
function don(x,y,s,rot=0,o={}){const {mat=0,cong=0,can=0,sang=0,chu=1,ve=1,rung=1,t=T,sx=1}=o,c=mat?'#4fae5b':'#a8dcae',c2=mat?'#2f8a4a':'#7cc290';at(x,y,rot+.02*sin(t*1.9)*rung,s*sx,s);
  const bien=([a,b])=>[a+cong*(b/200)*(b/200)*46*(b<0?1:.3),b-cong*(a/150)*(a/150)*40*(a>0?1:.4)];
  const P2=()=>{VIEN.map(bien).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  g.save();if(can>0)for(const [a,b,r] of[[160,-196,72],[104,-218,44],[186,-126,46]].map(([a,b,r])=>[mat?a:-a,b,r])){g.beginPath();g.rect(-400,-400,800,800);g.moveTo(a+r*can,b);g.arc(a,b,r*can,0,TAU,true);g.clip()}{g.save();g.translate(9,13);g.beginPath();P2();fill('#0a103544');g.restore();
   g.beginPath();P2();fill(c);clip(P2,()=>{
    mo(.55,()=>path('M-170-210Q-60-120-70 0Q-80 130-170 220Z',c2));mo(.5,()=>{poly([[60,-230],[200,-230],[200,230],[130,230]],lite(c,.4))});
    const k=mat?1:.15;mo(k,()=>{const v=sang?'#eaffb0':mat?'#d5f2a8':'#4f9a6a',w=mat?1:.7;curve(-4,215,10,0,2,-215,v,13*w);for(let i=0;i<6;i++){const yy=150-i*62;for(const d of[-1,1]){curve(2,yy,d*70,yy-24,d*170,yy-92,v,7*w);for(let j=1;j<4;j++){const p=quad([2,yy],[d*70,yy-24],[d*170,yy-92],j*.27);curve(p[0],p[1],p[0]+d*10,p[1]+22,p[0]+d*34,p[1]+34,v,3*w)}}}});
    if(!mat){if(ve){for(let i=0;i<10;i++){const a=i/10*TAU+.2;line(cos(a)*52,-70+sin(a)*52,cos(a)*70,-70+sin(a)*70,'#1f6a4c',7)}ring(0,-70,38,'#1f6a4c',8);const q=ve===1?1:ve-1;ring(0,-70,98,'#1f6a4c',8,-1.2,-1.2+TAU*1.04*clamp(q))}
      if(chu===1){text(-2,99,'SAME AGAIN,\nBUT BIGGER',38,{c:'#134a38',w:900,line:1.2})}else if(chu===2){for(const [yy,w] of[[72,200],[112,180]])box(-w/2,yy-8,w,16,'#1f6a4c',8)}}
    if(sang)mo(sang*.6,()=>glow(20,-20,260,'#f6ffb0',.8))})}g.restore();
  done()}
// ---------- cục than in hình dương xỉ ----------
function than(x,y,s,o={}){const {rot=0,xi=1,sang=0}=o;at(x,y,rot,s);softShadow(0,104,150,18,.4);const p=[[-140,40],[-118,-50],[-52,-104],[34,-112],[112,-70],[146,10],[120,80],[40,106],[-70,104]];poly(p,'#1b1e3a');clip(()=>poly2(p),()=>{poly([[-140,40],[-118,-50],[-52,-104],[-20,-30],[-66,50]],'#363b66');poly([[-52,-104],[34,-112],[60,-40],[-20,-30]],'#4d5488');poly([[34,-112],[112,-70],[146,10],[60,-40]],'#2a2e55');poly([[-20,-30],[60,-40],[78,60],[-66,50]],'#23274a');poly([[-52,-104],[-30,-106],[-6,-34],[-20,-30]],'#6b74ad');
    if(xi){mo(.85,()=>{g.beginPath();g.moveTo(-34,58);g.quadraticCurveTo(6,20,50,-32);pen('#8a93c9',5);for(let i=0;i<8;i++){const q=quad([-34,58],[6,20],[50,-32],.08+i*.12),l=34-i*3.3;for(const d of[-1,1]){at(q[0],q[1],-.9+d*1.0);oval(l*.55,0,l*.6,5.5,'#8a93c9');done()}}})}});if(sang)glow(0,0,220,'#ffd24a',sang);done()}
// ---------- xe tải của chủ thầu ----------
function xe(x,y,s,o={}){const {rot=0,lua=1,dir=1,t=T,ben=1,den=0,cua=1}=o;at(x,y+3*sin(t*13)*(lua?1:0),rot,s*dir,s);
  if(lua){at(-252,-58,-PI/2,1,1);trong(0,8,0,1,()=>flame(0,0,.95+.12*sin(t*21),{t}));done()}
  path('M-250-92L-214-86V-30L-250-24Z','#6f7fa8');path('M-250-92L-240-90V-26L-250-24Z',MUC);
  box(-218,-84,430,50,MUC,10);path('M-214-88V-172H40V-88Z',VG);path('M-214-88V-104H40V-88Z',VG2);for(let i=0;i<5;i++)box(-204+i*50,-164,10,72,'#d98e10',4);box(-222,-180,270,16,'#ffd968',6);
  path('M50-84V-206Q50-224 70-224H142Q160-224 170-206L206-140Q222-134 222-116V-84Z',CM);path('M50-84V-104H222V-84Z','#d9560f');path('M68-206H140Q150-206 154-198L184-142H68Z',cua?'#1a2560':'#8fe0ff');path('M68-206H104L82-142H68Z','#ffffff40');box(196,-122,22,20,'#fff3b0',6);if(den){mo(.5,()=>poly([[216,-112],[560,-190],[560,-10]],hgrad(216,560,'#fff3b0','#fff3b000')))}
  box(62,-128,30,7,'#8a3408',3);for(const q of[-140,132]){dot(q,-34,42,'#0d1238');dot(q,-34,30,'#36406f');dot(q,-34,13,THEP);for(let i=0;i<5;i++){const a=i/5*TAU+t*(lua?9:0);dot(q+cos(a)*21,-34+sin(a)*21,4,'#9fb0cf')}}
  if(ben){line(-200,-180,-200,-236,'#d9560f',9);dot(-200,-242,11,frac(t*1.3)<.5?'#ffef9a':'#ff9a26');if(frac(t*1.3)<.5)glow(-200,-242,60,'#ffd24a',.7)}done()}
// ---------- găng tay của người xem (góc nhìn thứ nhất). (x,y) = điểm nắm ----------
function gang(x,y,s,o={}){const {ben=1,rot=0,nam=1,c='#ff8a2e'}=o;at(x,y,rot,s*ben,s);path('M-30 60C-70 120-90 230-150 1000H190C150 460 110 180 92 60Z','#2f57d6');path('M40 60C74 180 96 460 130 1000H190C150 460 110 180 92 60Z','#2144ad');box(-58,54,164,44,KEM,18);box(56,54,50,44,'#e9d3a4',18);
  path('M-62 66C-92 10-84-52-40-74C10-96 86-84 104-36C118 6 110 46 98 66Z',c);path('M58-78C96-70 110-30 108 10Q106 44 98 66H60C84 20 82-38 58-78Z',dark(c,.18));if(nam)for(let i=0;i<4;i++){at(-46+i*42,-66+[8,-4,-2,8][i],-.06+i*.05);box(-20,-34,40,74,i%2?dark(c,.07):c,20);box(-13,-28,14,22,lite(c,.35),8);done()}else for(let i=0;i<4;i++){at(-46+i*42,-60,-.28+i*.19);box(-19,-104,38,130,i%2?dark(c,.07):c,19);box(-12,-98,12,30,lite(c,.35),7);done()}
  at(-70,2,nam?.5:-.7);box(-20,-74,40,96,dark(c,.1),20);done();done()}
// ---------- TẤM HỨNG NẮNG: cánh lục giác mỏng, khung vàng ----------
function tam(x,y,r,o={}){const {rot=0,ng=.55,xoay=0,sang=.5,mau=0,chan=1}=o;if(r<1.2)return;at(x,y,rot,1,1);const H6=k=>Array.from({length:6},(_,i)=>{const a=i/6*TAU+xoay;return[cos(a)*r*k,sin(a)*r*k*ng]}),A=H6(1);
  if(r<9){poly(A,sang>.5?'#ffe79a':'#7fb6ff');done();return}
  if(chan&&r>26){poly(H6(.34).map(([a,b])=>[a,b+r*.2]),MUC);for(let i=0;i<3;i++){const p=A[i*2];line(p[0]*.9,p[1]*.9,0,r*.26,'#8fa3cf',max(1.5,r*.022))}}
  const M=mau?['#ffd35a','#ffb52e','#ffe79a']:['#4f8dff','#2f63e6','#9fd0ff'];poly(A,M[0]);for(let i=0;i<6;i++){const p=A[i],q=A[(i+1)%6];poly([[0,0],p,q],mix(M[i%3===0?2:i%3===1?0:1],'#fff6c8',sang*(.75-.13*i)))}
  if(r>22)for(const k of[.36,.68])poly(H6(k),'#ffffff70',max(1,r*.018),true);poly(A,VG,max(1.5,r*.07));if(r>16){for(const p of A)dot(p[0],p[1],r*.065,CM);dot(0,0,r*.11,CM);dot(0,0,r*.055,KEM)}done()}
// bầy trên quỹ đạo nghiêng quanh (x,y); lop: 'sau' hoặc 'truoc' (so với Mặt Trời)
function bay(x,y,R,o={}){const {n=160,t=T,lop='truoc',r=13,p=1,ng=.34,sp=.05,vanh=5,ve=1}=o;for(let v=0;v<vanh;v++){const nghieng=-.9+v*1.8/max(1,vanh-1)+.18,RR=R*(1+.07*((v*2)%3)),dem=floor(n/vanh);at(x,y,nghieng);if(ve){g.beginPath();g.ellipse(0,0,RR,RR*ng,0,lop==='truoc'?0:PI,lop==='truoc'?PI:TAU);pen('#cfe8ff44',2.5)}
    for(let i=0;i<dem;i++){if(rand(i*3+v*17)>p)continue;const a=(i+.5*rand(i+v*9))/dem*TAU+t*sp*(1+.12*v)*TAU,z=sin(a);if((z>0)!==(lop==='truoc'))continue;tam(cos(a)*RR,z*RR*ng,r*(1+.34*z)*(.8+.4*rand(i+v)),{rot:-nghieng,ng:.75,xoay:i,sang:z>0?.25:.85,mau:z<0,chan:0})}done()}}
// ---------- VỎ THÉP: quả cầu ghép tấm. nua='trai'/'phai' để tách đôi; meo = nhăn; mo = độ mờ ----------
function voThep(x,y,r,o={}){const {xoay=0,meo=0,c=THEP,nua=0,t=0,day=0,do_=0}=o;at(x,y);const viền=()=>{const n=60;for(let i=0;i<=n;i++){const a=i/n*TAU,k=r*(1-meo*(.2*abs(sin(a*3.5+1))+.12*abs(sin(a*7+t*2))));i?g.lineTo(cos(a)*k,sin(a)*k):g.moveTo(cos(a)*k,sin(a)*k)}g.closePath()};
  clip(()=>{if(nua)g.rect(nua==='trai'?-r*1.4:0,-r*1.4,r*1.4,r*2.8);else g.rect(-r*1.5,-r*1.5,r*3,r*3)},()=>{g.beginPath();viền();fill(dark(c,.35));clip(viền,()=>{dot(-r*.1,-r*.12,r*.97,c);dot(-r*.26,-r*.3,r*.66,lite(c,.22));dot(-r*.38,-r*.42,r*.34,lite(c,.42));
    for(let i=-3;i<=3;i++){const yy=sin(i*.42)*r;g.beginPath();g.ellipse(0,yy,sqrt(max(0,r*r-yy*yy)),r*.1,0,0,PI);pen('#4d5d8c',r*.014)}
    for(let i=0;i<9;i++){const q=cos((i/9)*PI+frac(xoay)*PI/9);g.beginPath();g.ellipse(0,0,abs(q)*r,r,0,q>0?-PI/2:PI/2,q>0?PI/2:PI*1.5);pen('#4d5d8c',r*.014)}
    for(let i=0;i<40;i++){const a=rand(i)*TAU,q=r*.95*sqrt(rand(i+9));dot(cos(a)*q,sin(a)*q,r*.011,'#dfe8f7')}
    if(meo>0)for(let i=0;i<9;i++){const a=i/9*TAU+.4,q=r*.95;poly([[cos(a)*q,sin(a)*q],[cos(a+.16)*q*.62,sin(a+.16)*q*.62],[cos(a+.34)*q*.9,sin(a+.34)*q*.9]],alpha('#2a3566',.55*meo*2))}
    if(do_)mo(do_,()=>dot(o.dx||0,o.dy||0,r*.7,rgrad(o.dx||0,o.dy||0,0,r*.7,'#ff5a1a','#ff5a1a00')))});g.beginPath();viền();pen('#36457d',r*.025)});done()}
// mặt cắt vỏ: vành dày nhìn vào trong
function catVo(x,y,r,o={}){const {d=.07,meo=0,c=THEP,t=T}=o;const p=k=>Array.from({length:72},(_,i)=>{const a=i/72*TAU,q=r*k*(1-meo*(.16*abs(sin(a*3+.7))+.1*abs(sin(a*8+1))));return[x+cos(a)*q,y+sin(a)*q]});g.beginPath();poly2(p(1));poly2(p(1-d).reverse());fill(dark(c,.12));g.beginPath();poly2(p(1-d*.25));poly2(p(1-d*.62).reverse());fill(lite(c,.18));poly(p(1),'#36457d',5);poly(p(1-d),'#36457d',5);for(let i=0;i<36;i++){const q=p(1-d*.5)[i*2];dot(q[0],q[1],r*d*.14,'#e8f0ff');dot(q[0]+1,q[1]+2,r*d*.07,'#6f7fa8')}}
// ---------- SAO THỦY ----------
function saoThuy(x,y,r,o={}){const {ang=-2.3,mat=1,look=[0,0],ngu=0,mood=0,smile=.2,open=0,mui=0,t=T,xoay=0,day=0}=o;
  sphere(x,y,r,'#a493b8',{ang,sh:'#4a3c7a',li:'#e8d9d2',rim:'#ffe6b8',draw(R){for(let i=0;i<9;i++){const a=rand(i+40)*TAU,q=R*.85*sqrt(rand(i+61));mo(.4,()=>oval(cos(a)*q,sin(a)*q,R*(.16+.16*rand(i)),R*(.08+.1*rand(i+5)),i%2?'#8a78a6':'#bba9c6',a))}
    for(let i=0;i<26;i++){const a=rand(i+3)*TAU+xoay,q=R*.94*sqrt(rand(i+31)),k=R*(.03+.085*pow(rand(i+77),2)),u=cos(a)*q,v=sin(a)*q;if(mat&&abs(v+R*.05)<R*.26&&abs(u)<R*.5)continue;oval(u,v,k,k*.86,'#76659a',a);g.beginPath();g.ellipse(u,v,k,k*.86,a,.2,2.6);pen('#d8c8d4',R*.012);oval(u+k*.12,v+k*.16,k*.6,k*.5,'#8c7aa8',a)}
    for(const [u,v] of[[-.55,.52],[.62,-.55]])for(let i=0;i<11;i++){const a=i/11*TAU+rand(i);line(u*R+cos(a)*R*.05,v*R+sin(a)*R*.05,u*R+cos(a)*R*(.12+.14*rand(i+8)),v*R+sin(a)*R*(.12+.14*rand(i+8)),'#eadfe6aa',R*.012)}}});
  if(mui>0){const a0=-.05,b=lp(0,1.25,mui);clip(()=>{g.moveTo(x,y);g.arc(x,y,r*.995,a0-b/2,a0+b/2);g.closePath()},()=>{dot(x,y,r,'#6b4a4a');dot(x,y,r*.985,'#a4714f');for(let i=0;i<24;i++){const a=a0-.7+1.4*rand(i),q=r*(.87+.1*rand(i+4));dot(x+cos(a)*q,y+sin(a)*q,r*.012,'#c99468')}dot(x,y,r*.85,'#7d8fbf');dot(x,y,r*.82,'#c5d2ee');dot(x,y,r*.6,'#e4ecfb');dot(x,y,r*.36,'#ffe9b0');for(let i=0;i<10;i++){const a=a0-.55+1.1*rand(i+20),q=r*(.3+.48*rand(i+50));line(x+cos(a)*q,y+sin(a)*q,x+cos(a)*(q+r*.07),y+sin(a)*(q+r*.07),'#ffffffcc',r*.013)}});g.beginPath();g.moveTo(x+cos(a0-b/2)*r,y+sin(a0-b/2)*r);g.lineTo(x,y);g.lineTo(x+cos(a0+b/2)*r,y+sin(a0+b/2)*r);pen('#3d2f66',r*.014)}
  if(mat){const X=x-(mui?r*.42*mui:0);oval(X-r*.36,y+r*.2,r*.08,r*.045,'#e8849a88');oval(X+r*.36,y+r*.2,r*.08,r*.045,mui>.3?'#0000':'#e8849a88');eyes(X,y-r*.02,r*.105,{gap:3.4,look,mood,bc:'#3d2f66',iris:'#2a1f50',lid:ngu?.95:.1,lidc:'#8a78a6',shut:ngu||undefined});mouth(X,y+r*.2,r*.2,{smile,open,c:'#3d2f66'})}}
// ---------- hóa đơn cuộn dài ----------
function giay(x,y,w,h,o={}){const {rot=0,c=KEM,rang=1,dong=0}=o;at(x,y,rot);box(10,14,w,h,'#0a103544');const n=max(4,round(w/34));g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h);if(rang)for(let i=n;i>=0;i--){g.lineTo((i-.0)*w/n,h);if(i)g.lineTo((i-.5)*w/n,h+16)}else g.lineTo(0,h);g.closePath();fill(c);box(0,0,w*.06,h,'#ecd9ac');for(let i=0;i<dong;i++)box(w*.14,60+i*64,w*(.4+.3*rand(i)),12,'#cdb98c',6);if(o.ve)o.ve();done()}
// ---------- tiện ích dựng cảnh ----------
const pha=(s,...m)=>{let i=0;while(i<m.length&&s.t>=m[i])i++;const a=i?m[i-1]:0,b=i<m.length?m[i]:s.d;return{i,t:s.t-a,k:clamp((s.t-a)/max(.01,b-a)),d:b-a}};
function xeSen(x,y,s,o={}){const {rot=0,dir=1,nhun=1}=o;at(x,y,rot,s*dir,s);sen(-110,-92+(nhun?4*sin(T*11):0),.8,{bong:0,...(o.sen||{})});done();xe(x,y,s,{rot,dir,...o})}
// thước quấn ngang xích đạo quả cầu: p 0..1 chạy một vòng (nửa sau khuất sau lưng)
function quanh(x,y,R,ng,p,w=30){const f=clamp(p/.5),pts=[];const n=80;for(let i=0;i<=n*f;i++){const a=PI-i/n*PI;pts.push([x+cos(a)*R,y+sin(a)*R*ng])}if(pts.length>1){for(const [c,k] of[['#b8740c',w+8],[VG,w]]){g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));pen(c,k)}for(let i=0;i<pts.length;i++){const a=PI-i/n*PI,l=i%5?w*.42:w*.9;line(pts[i][0],pts[i][1]-w*.5,pts[i][0],pts[i][1]-w*.5+l*(.4+.6*sin(a)),i%5?MUC:DO,3.4)}const e=pts[pts.length-1];if(f<1){box(e[0]-10,e[1]-22,20,48,'#dfe8f7',4)}}
  if(p>=1){const e=[x-R,y];box(e[0]-16,e[1]-26,30,52,'#dfe8f7',5);dot(e[0],e[1],6,THEP2)}}
const tan=(x,y,t,o={})=>{for(let i=0;i<(o.n||14);i++){const k=frac(rand(i+3)+t*(.35+.3*rand(i))),a=-PI/2+(rand(i+9)-.5)*1.8;mo((1-k)*.9,()=>dot(x+cos(a)*k*(o.r||260)+18*sin(t*5+i),y+sin(a)*k*(o.r||260),(o.s||7)*(1-k*.6),i%3?'#ffb52e':'#ff5a1a'))}};      // tàn lửa bay lên
function mayBuoiSang(o={}){const {c=['#2aa6d6','#7fd6e4','#ffe9b0'],n=5}=o;bg(...c);clouds(n,{c:'#ffffff',y0:90,y1:420,seed:o.seed||4,s:1.1,a:.85})}

// ==== src/05-vat-2.js
// ===== VẬT VÀ PHÉP CHIẾU DÙNG CHO NỬA SAU =====
// chiếu 3D: máy bay vòng quanh gốc. c={yaw,pitch,D,f,cx,cy}; y dương là xuống dưới. Trả [x,y,độ sâu]
const P3=(c,X,Y,Z)=>{const a=cos(c.yaw||0),b=sin(c.yaw||0),x=X*a-Z*b,w=X*b+Z*a,p=cos(c.pitch||0),q=sin(c.pitch||0),y=Y*p-w*q,z=max(1,w*p+Y*q+c.D),f=(c.f||1100)/z;return[(c.cx??960)+x*f,(c.cy??540)+y*f,z,f]};
function doan3(c,A,B,col,w=3){let a=[...A],b=[...B];const dz=p=>{const q=P3({...c,D:c.D+1e5},...p);return q[2]-1e5},za=dz(a),zb=dz(b),N=30;if(za<N&&zb<N)return;const cat=(p,q,zp,zq)=>p.map((v,i)=>lerp(v,q[i],(N-zp)/(zq-zp)));if(za<N)a=cat(a,b,za,zb);if(zb<N)b=cat(b,a,zb,za);const u=P3(c,...a),v=P3(c,...b);line(u[0],u[1],v[0],v[1],col,clamp(w*(u[3]+v[3])/2,1,60))}
// mặt đất Sao Thủy theo phối cảnh, trôi được theo dz (tiến) và dx (ngang)
function matDat(o={}){const {hz=600,F=520,c=['#8d7ba6','#4f3f78'],mieng='#6a5890',vien='#d8c8d4',dz=0,dx=0,seed=1,n=34,cong=40}=o;g.beginPath();g.moveTo(-400,H+600);g.lineTo(-400,hz+cong);g.quadraticCurveTo(960,hz-cong,W+400,hz+cong);g.lineTo(W+400,H+600);g.closePath();fill(vgrad(hz-cong,H,...c));const L=11,q=[];for(let i=0;i<n;i++)q.push([.75+frac(rand(seed+i*3)-dz/L)*L,i]);q.sort((a,b)=>b[0]-a[0]);
  for(const [z,i] of q){const x=960+((rand(seed+i*7)-.5)*7600-dx)/z,y=hz+F/z,r=(110+190*rand(seed+i*5))/z,u=(x-960)/960,yy=y+cong*u*u*.9/z;if(x<-r*2||x>W+r*2)continue;mo(clamp((11-z)*.6),()=>{oval(x,yy,r*1.14,r*.34,vien);oval(x,yy+r*.03,r,r*.27,mieng);clip(()=>g.ellipse(x,yy+r*.03,r,r*.27,0,0,TAU),()=>oval(x+r*.12,yy+r*.14,r*.86,r*.22,lite(mieng,.16)))})}
  for(let i=0;i<40;i++){const z=.8+frac(rand(seed+i*11)-dz/L)*L,x=960+((rand(seed+i*13)-.5)*6000-dx)/z,y=hz+F/z+4;mo(.8,()=>poly([[x-26/z,y],[x-10/z,y-24/z],[x+16/z,y-18/z],[x+28/z,y]],i%2?dark(mieng,.12):lite(c[0],.12)))}}
// tấm hứng cắm trên mặt đất: p = độ nở, mặt nghiêng về phía nắng
function tamDat(x,y,s,p=1,o={}){const {ng=-.18,sang=.6,mau=1,rung=0}=o;at(x,y,rung,s);softShadow(10,4,130,16,.35);for(const d of[-1,0,1])line(0,-34,d*62,0,THEP2,11);line(0,-20,0,-170*min(1,p*1.6),THEP,17);line(-4,-20,-4,-170*min(1,p*1.6),'#e8f0ff',4);dot(0,-26,15,CM);const k=nhip(p,.35,1);if(k>0){at(0,-176,ng);tam(0,0,176*outBack(k),{ng:.3+.16*k,mau,sang,chan:0});done()}else dot(0,-170*min(1,p*1.6),18,VG);done()}
// thợ máy: thân bánh xích, một tay cẩu, hai mắt đèn. tay = điểm với tới (tọa độ riêng)
function thoMay(x,y,s,o={}){const {dir=1,tay=[150,-60],mood=0,smile=.5,rot=0,c=VG,lo=0,cam=null,net=0,tat=0}=o;at(x,y,rot,s*dir,s);if(net){g.save();g.setLineDash([12,9])}const P=(d,k)=>net?path(d,'#dff4ff',6):path(d,k);if(!net)softShadow(0,4,110,14,.35);P('M-92-4Q-104-46-74-48H74Q104-46 92-4Z',MUC);if(!net)for(let i=0;i<4;i++)dot(-60+i*40,-24,14,THEP2);P('M-66-50V-120Q-66-150-36-150H36Q66-150 66-120V-50Z',c);if(!net)path('M24-150H36Q66-150 66-120V-50H34Z',dark(c,.16));if(net)g.restore();
  const h=limb(40,-120,tay[0],tay[1],95,95,-1,net?'#dff4ff':THEP2,net?6:20);if(!net){dot(h[0],h[1],13,CM);path(`M${h[0]-6} ${h[1]}l26-16M${h[0]-6} ${h[1]}l28 12`,THEP,9)}else ring(h[0],h[1],12,'#dff4ff',5);if(cam){at(h[0],h[1]);cam();done()}
  if(net){for(const d of[-1,1])ring(d*24,-104,13,'#dff4ff',5);mouth(0,-76,30,{smile:.7,c:'#dff4ff'})}else{eyes(0,-104,17,{gap:2.7,mood,look:o.look||[.5,.2],iris:MUC,shut:tat?1:undefined});mouth(0,-74,30,{smile,c:MUC,open:o.open||0})}
  if(lo&&!net){line(-50,-150,-50,-188,THEP2,7);dot(-50,-192,9,frac(T*2)<.5?DO:'#7a1f1f')}done()}
// thiên hà bụi: mặt tròn béo nấp sau ngôi sao
function thienHa(x,y,s,o={}){const {rot=-.25,c='#e0503a',look=[0,0],mat=1,a=1,quay=T*.12,smile=.4,mood=.4}=o;mo(a,()=>{at(x,y,rot,s);glow(0,0,250,c,.6);for(let k=0;k<2;k++)for(let i=0;i<34;i++){const q=i/34,A=k*PI+q*4.4+quay,r=46+q*176;mo(.9-.45*q,()=>dot(cos(A)*r,sin(A)*r*.52,30*(1-q*.55),i%4===0?'#ffd9a0':i%2?c:dark(c,.28)))}oval(0,0,96,70,lite(c,.25));oval(-8,-8,70,48,'#ffd9b8');for(let i=0;i<26;i++){const A=rand(i)*TAU+quay,r=60+rand(i+4)*170;dot(cos(A)*r,sin(A)*r*.52,2.5+3*rand(i+8),'#fff3e0')}if(mat){at(0,0,-rot);eyes(0,-10,17,{gap:2.9,look,mood,iris:'#4a1220'});mouth(0,20,34,{smile,c:'#4a1220'});done()}done()})}
// phích và ổ cắm
function phich(x,y,r,s=1,c=CM){at(x,y,r,s);box(-46,-30,62,60,c,16);box(-46,-30,62,18,lite(c,.25),9);box(16,-20,34,10,THEP,3);box(16,10,34,10,THEP,3);done()}
const o_=(x,y,r,s=1,c=CB)=>{at(x,y,r,s);box(0,-34,70,68,c,16);box(0,-34,70,18,lite(c,.25),9);box(-4,-22,12,14,MUC,3);box(-4,8,12,14,MUC,3);done()};
const day=(pts,c=MUC,w=14,h='#ffffff33')=>{smoothPts(pts,false);pen(c,w);g.save();g.translate(-1,-w*.2);smoothPts(pts,false);pen(h,w*.25);g.restore()};

// ==== src/10-don-hang.js
// ===== CHƯƠNG 1: ĐƠN HÀNG =====
KZ.enter({'mot-vong':{type:'cut'},'to-don':{type:'wipe',dir:'up',len:.6},'nhu-cu':{type:'zoom',len:.55,x:930,y:640},'cuc-than':{type:'push',dir:'down',len:.5},'cham-ma-dung':{type:'wipe',dir:'left',len:.6}});
// sân nhà của chủ thầu: trời xanh, lán xưởng, cây (manh mối: chỗ nào có nắng là có lá)
function sanXuong(o={}){const {dx=0}=o;mayBuoiSang();glow(1560,170,520,'#fff3b0',.9);dot(1560,170,86,'#fff0a0');at(-dx*.3,0);hills(720,'#7fcf8a',{amp:50,seed:3});done();at(-dx*.6,0);for(let i=0;i<7;i++)tree(120+i*300+40*rand(i),850+20*rand(i+3),.75+.35*rand(i+7),{c:i%2?'#2fae74':'#54c46a',seed:i});hills(850,'#4fb36c',{amp:26,seed:8});done();
  at(-dx,0);box(1180,560,520,330,'#ff8a2e',8);for(let i=0;i<9;i++)box(1190+i*57,570,8,320,'#d9560f55',2);poly([[1130,570],[1440,430],[1750,570]],'#1f4fd8');poly([[1440,430],[1750,570],[1600,570]],'#173cae');box(1290,660,210,230,MUC,10);dot(1440,505,40,VG);dot(1440,505,26,MUC);dot(1440,505,8,VG);box(1560,650,90,80,'#bfeaff',8);box(1601,650,8,80,'#d9560f');done();box(-200,884,2600,400,'#e0b36a');for(let i=0;i<26;i++)oval(rand(i)*2100-60,910+rand(i+7)*170,40+40*rand(i+2),7,'#c99648')}
KZ.film({
'thuoc-chay'(s){const b=s.at("It's fine")-.35,c=s.at('That happens')-.1,[sx,sy]=shake(s.t<b?7:2.5);
  const k=inOut((s.t-b)/1.5),z=lerp(1.12,.9,k),cx=lerp(1010,-130,k),cy=lerp(560,640,k);
  vuTru({c:['#3a1746','#a8371f','#ff8a2e'],am:.7,ax:1700,ay:420,dx:cx*.12,l:.04});
  camera(cx+sx,cy+sy,z);
   mt(2370,420,1080,{quang:.7,ria:0});
   for(let i=0;i<5;i++){const a=PI+.42-i*.23,h=150+50*sin(T*1.6+i*2);at(2370+cos(a)*1070,420+sin(a)*1070,a+PI/2);g.beginPath();g.ellipse(0,0,52+14*i,h,0,PI,TAU);pen('#ff5a1a',34);g.beginPath();g.ellipse(0,0,52+14*i,h,0,PI,TAU);pen('#ffc93d',14);done()}
   const gx=790+8*sin(T*23),gy=640+7*sin(T*19),tip=[1275+10*sin(T*17),505+9*sin(T*21)];
   // chủ thầu ở đầu kia
   xeSen(-740,1010,1.6,{lua:0,sen:{look:[.9,.05],lid:.34,smile:.12,mood:-.2,quay:-T*2,tay:null}});
   thuoc(-790,735,0,1060,gx,gy,44,{hook:0,troi:-T*3});thuoc(gx,gy,(gx+tip[0])/2,gy-20,tip[0],tip[1],44,{});
   for(let i=0;i<6;i++){const q=i/5;flame(lerp(gx+190,tip[0]+14,q),lerp(gy-20,tip[1]+16,q)-4,(.8+1.0*q)*(1+.12*sin(T*17+i)),{seed:i*2})}
   tan(tip[0]-60,tip[1]-40,T,{n:22,r:460,s:11});
   gang(gx+40,gy+60,1.75,{rot:.16+.03*sin(T*21)});gang(gx-250,gy+150,1.75,{ben:-1,rot:-.1+.03*sin(T*18)});
   if(s.t<b)for(let i=0;i<6;i++){const q=frac(T*1.4+i/6);mo(1-q,()=>path(`M0-16Q12 4 0 12Q-12 4 0-16`,'#bfeaff'))}
  done();
  mo(.5,()=>speedLines({n:18,a:.25*(1-k),sp:1.5,ang:-.2,c:'#ffd24a'}));vignette(.32,'#3a0f2a')},
'mot-vong'(s){const b=s.at('Write that down')-.12,c=s.at('I do the worrying')-.12;
  if(s.t<b){const p=inOut((s.t+.35)/(b*.82)),z=1.1-.14*smooth(s.t/b);vuTru({am:.55,ay:520,seed:3,dx:T*8});camera(960,540,z,-.05+.03*s.t/b);mt(980,540,430,{});quanh(980,580,452,.3,p,46);
     const a=p<.5?PI-p*2*PI:0;if(p<.5||p>.93){const q=p<.5?[980+cos(a)*452,580+sin(a)*452*.3]:[lerp(500,528,nhip(p,.93,1)),lerp(560,580,nhip(p,.93,1))];xeSen(q[0]-(p<.5?-50:120),q[1]+(p<.5?14:70),.42,{rot:p<.5?.15*cos(a):0,sen:{look:[.6,.4]}})}
     done();if(p>=1){shock(528,585,s.t-b*.82+.35,{r:180,dur:.5,w:16})}
     tag(1480,200,'4.4 million km',{p:s.on('four point four',.4),size:74,b:MUC,c:VG,r:-.03})}
  else if(s.t<c){const t=s.t-b;bg('#ffb52e','#ff8a1f');for(let i=0;i<9;i++)mo(.35,()=>oval(rand(i)*1920,rand(i+5)*1080,220,60,i%2?'#ffd35a':'#ff7a1f',.3));
     // sổ tay của người xem, nhìn từ trên xuống
     const kk=outCubic(t/.5);at(960,lerp(900,640,kk),-.05);box(-420,-420,840,1100,'#0a103533',20);box(-440,-440,840,1100,KEM,20);box(-440,-440,840,70,CB,20);for(let i=0;i<11;i++){box(-400+i*76,-470,18,70,'#dfe8f7',9)}for(let i=0;i<7;i++)box(-390,-210+i*110,740,5,'#b9cdf0');
     const w=nhip(t,.35,1.7),cong=nhip(t,2,2.7),ng=nhip(t,1.7,2);g.save();g.beginPath();g.rect(-400,-340,50+w*720,140);g.clip();text(-20,-270,'4,400,000 km',96,{c:MUC,w:900,qa:ng>=1});g.restore();line(-330,60,-330+640*cong,60,CB,9);if(cong>.6){line(-380,0,-330,0,CM,10);line(-355,-25,-355,25,CM,10)}
     const px=lerp(-350+w*690,-330+640*cong,ng),py=lerp(-240+(w<1?14*sin(T*30):0),62,ng),pr=lerp(.35,1.2,ng);at(px,py,pr);poly([[0,0],[16,-44],[-16,-44]],KEM);poly([[0,0],[6,-16],[-6,-16]],MUC);box(-17,-300,34,258,VG,3);box(-17,-330,34,34,'#ff8fa0',8);done();gang(px+110*cos(pr-.35)+120*sin(pr-.35),py+110*sin(pr-.35)-120*cos(pr-.35),1.25,{rot:-.5+(pr-.35)*.5});done()}
  else{const t=s.t-c;vuTru({am:.9,ax:300,ay:900,seed:5});mt(120,1200,760,{ria:0});at(0,0,0);sen(880,1240,2.5,{look:[-.3+.8*sin(t*2.4),.2],mood:.9,smile:-.5,lid:.02,cao:1.02});const q=outCubic(t/.4);flame(1330,650,.95*q,{});tan(1330,560,T,{n:10,r:220});done();mo(.55*q,()=>smoke(1330,560,{n:8,h:420,w:36,c:'#8a5a6a'}));vignette(.3)}},
'to-don'(s){const b=s.at('One order form')-.55,m=s.at('No name')-.12,c=s.at('Just a drawing')-.2,t=s.t;
  if(t<b){const k=t/b;sanXuong({dx:60*k});const y=lerp(150,620,k*k*.5+k*.5),x=1000+240*sin(t*2.6),r=sin(t*2.6+.8)*.5;for(let i=1;i<9;i++)mo(.4-.04*i,()=>dot(1000+240*sin((t-i*.08)*2.6),y-i*26,9-i*.7,'#ffffff'));
     don(x,y,1.15,r,{sx:.35+.65*abs(cos(t*5.2)),chu:0,ve:0,cong:.6});
     sen(330,960,1.55,{look:[clamp((x-420)/500,-.2,1),clamp((y-500)/400,-1,.7)],mood:.6,smile:.1,open:.25,cao:1+.08*sin(t*2)});leafy(1880,1120,1.25,-.5,{a:'#1f8a5a',b:'#2fae74'})}
  else if(t<c){ // ngang tầm mặt bàn: tờ đơn đáp xuống, chủ thầu nhô mắt lên ngó, tìm người gửi
     const u=t-b,q=t-m,dap=nhip(u,0,.4),e=outCubic(nhip(u,.35,.8));sanXuong({dx:90});dim(.12,'#0d4a5a');camera(960,560,1.04+.05*u/(c-b),0);
     const nh=q<0?-.1:sin(q*3.4);sen(770+(q>0?70*nh:0),lerp(1500,1010,e),1.75,{look:[q<0?.5:nh,q<0?.9:-.05],mood:.8,smile:-.15,lid:.03,cao:1.05,bong:0});
     // mặt bàn nhìn thấp
     poly([[-200,790],[2120,790],[2500,1300],[-600,1300]],'#e99e35');for(let i=0;i<9;i++)line(960+(i-4)*250,790,960+(i-4)*560,1300,'#d08a28',6);box(-300,782,2600,16,'#ffc46a');poly([[1250,790],[1720,790],[1500,1300],[640,1300]],'#ffe9a044');
     trong(300,1000,0,1,()=>{softShadow(0,4,130,20,.4);path('M-92-190L-74 0H74L92-190Z',CB);path('M30-190H92L74 0H40Z',CB2);oval(0,-190,92,20,'#6fd3ff');curve(88,-150,170,-130,78,-50,CB,24)});
     const lat=u<.4?lerp(.9,.3,dap):.3+.12*(.5+.5*sin(u*2.3));if(u>.3)puff(1080,930,u-.32,{r:420,c:'#ffe9a0',dur:.8,rise:30});at(1080,lerp(420,930,inCubic(dap)),lerp(-.4,-.04,dap),1,lat);softShadow(0,40,360,330,.3);don(0,0,2.5,.05,{chu:2,ve:1e-9,cong:.5+.5*sin(u*2.3),rung:.2});done();
     if(q>0)for(let i=0;i<2;i++){const k=outBack(nhip(q,i*.75,i*.75+.3));trong(1500+i*170,430-i*90,0,k,()=>{dot(0,0,70,KEM);oval(-50,70,22,16,KEM);if(i){path('M0-34Q26-34 26-8Q26 10 0 36Q-26 10-26-8Q-26-34 0-34Z',DO);dot(0,-8,10,KEM)}else{dot(0,-14,18,CB);path('M-34 34Q-30 6 0 6Q30 6 34 34Z',CB)}line(-44,44,44,-44,MUC,11)})}
     done();vignette(.22,'#5a2a08')}
  else{const u=t-c,z=lerp(1.06,1.3,smooth(u/3));bg('#f0a63a','#e08a2a');camera(lerp(960,1000,(z-1)*3),lerp(540,480,(z-1)*3),z,-.05+.03*u/3);
     for(let i=0;i<7;i++){box(-200,i*190-40,2400,184,i%2?'#f2ad45':'#e99e35',6);for(let j=0;j<3;j++)curve(rand(i+j)*1500,i*190+40+j*40,rand(i)*1900,i*190+30+j*44,rand(i+j+5)*1900+300,i*190+50+j*40,'#d08a28',5)}
     for(const [x,y] of[[90,80],[1830,90],[80,1000],[1840,990]]){dot(x,y,26,THEP);dot(x,y,14,THEP2)}
     g.save();fade(.5);poly([[1500,-200],[2300,-200],[1200,1300],[300,1300]],'#ffe9a033');g.restore();
     trong(330,300,.2,1,()=>{softShadow(16,24,130,130,.3);dot(0,0,118,CB);dot(0,0,96,'#6fd3ff');dot(-20,-18,70,'#9fe6ff');box(104,-22,64,44,CB,16)});trong(300,800,-.4,1,()=>{poly([[-190,120],[190,120],[-190,-190]],'#ffd968');poly([[-130,80],[70,80],[-130,-90]],'#e99e35');for(let i=0;i<14;i++)line(-180+i*26,120,-180+i*26,104,MUC,4)});
     trong(1640,820,.7,1,()=>{box(-210,-18,420,36,CM,6);poly([[210,-18],[260,0],[210,18]],KEM);box(-230,-18,30,36,'#ff8fa0',8)});
     don(960,560,2.05,-.06,{chu:2,ve:1+s.on('with a circle',1.1,.1,x=>x)+1e-6,cong:.35+.2*sin(t*1.7),rung:.3});thuoc(2100,1150,1700,1000+60*sin(t),1290,300,52);
     done();vignette(.25,'#5a2a08')}},
'nhu-cu'(s){const b=s.at('Same as what')-.15,c=s.at('I chewed')-.2;
  if(s.t<b){const k=s.t/b;bg('#e99e35','#d98a26');camera(960+40*k,560,1.0+.12*k,.03-.05*k);don(960,120,5.1,-.03,{cong:.1,rung:.2,chu:1});done();thuoc(-60,1180,300,860,lerp(420,1490,s.on('Same again',1.5,.1)),lerp(850,870,k),70);vignette(.3,'#5a2a08')}
  else{const e=s.t<c?0:1,z=e?1.28:1.0;bg('#24c0b4','#12869c');rays(760,520,{n:16,a:.09,sp:.012});for(let i=0;i<6;i++){at(180+i*330,250+60*sin(i*2),i*.4+.05*sin(T+i));ring(0,0,70,'#ffffff30',10);for(let j=0;j<8;j++){const a=j/8*TAU;line(cos(a)*86,sin(a)*86,cos(a)*108,sin(a)*108,'#ffffff30',10)}done()}
     const l=smooth((s.t-c+.1)/.5);camera(lerp(960,1170,l),lerp(540,585,l),lerp(1,1.2,l));box(-600,960,3200,700,'#0e6f86');box(-600,960,3200,18,'#7fe6dc');
     const n=s.hit('I chewed'),can=clamp(n<0?0:floor(n*2.4)/3+.34,0,1),bom=s.hit('Good paper');
     sen(720,980,2.15,{look:s.t<c?[sin(s.t*2.1),-.6]:bom>0?[.9,.4]:[.3+.3*sin(s.t*2),-.75],mood:s.t<c?.7:-.1,nhai:n>.1&&bom<1.4?1:0,smile:bom>0?.9:.25,lid:bom>0?.3:.1,tay:[lerp(300,262,l),lerp(-70,-40,l)],giua:[150,40],cam:()=>{}});
     don(lerp(1480,1338,l),lerp(690,842,l),lerp(1.35,1.02,l),lerp(.12,.02,l)+(n>0?.03*sin(T*18)*(bom<0?1:0):0),{can,chu:1,cong:.35+.3*sin(T*1.2)});
     if(n>0&&bom<1)for(let i=0;i<9;i++){const q=frac(n*.9+i/9);mo(1-q,()=>{at(1190+120*(rand(i)-.35)*q*2,680+q*q*420,q*6+i);poly([[-12,-8],[13,-4],[4,11]],i%2?'#a8dcae':'#7cc290');done()})}
     if(s.t<c)for(let i=0;i<3;i++){const q=s.on('Same as what',.3,-.18*i);if(q>0)trong(1080+i*70,300-i*46+10*sin(T*2+i),0,outBack(q),()=>dot(0,0,18+i*9,KEM))}
     done();vignette(.22,'#063a4a')}},
'cuc-than'(s){const r=s.at('lump of coal')-.12,b=s.at('Strange money')-.15,c=s.at('so I wrote')-.2,t=s.t;
  bg('#5a2a7a','#c4456a','#ff9a4a');for(let i=0;i<5;i++)box(140+i*390,60,250,360,'#3d1f6655',10);box(-50,410,2100,26,'#3d1f66');for(let i=0;i<11;i++){const x=70+i*180,h=80+70*rand(i);box(x,410-h,90+40*rand(i+2),h,[CB,VG,'#2fae9a',CM][i%4],8);box(x+12,410-h+18,50,12,'#ffffff55',4)}
  lightShafts({n:3,c:'#ffd98a',a:.16,lean:500,h:1100});
  const l=smooth((t-c)/.6),z=lerp(1.02,1.1,smooth(t/s.d));camera(lerp(960,1110,l),lerp(560,600,l),z*lerp(1,1.12,l));
  const mt_=smooth((t+.3)/.6);sen(390,lerp(1300,1075,mt_),1.9,{look:t<r?[.75,lerp(-.95,.3,clamp(t/r))]:[.9,.35+.1*sin(t*2)],mood:t<b?.5:t<c?.9:-.2,smile:t<c?-.2:.4,bong:0,nhai:t>b+.6&&t<c?.4:0});
  box(-300,850,2700,600,'#a2492e');box(-300,850,2700,30,'#e07a45');for(let i=0;i<8;i++)curve(-200+i*320,930+30*(i%3),i*320,910+40*(i%2),160+i*320,950+20*(i%3),'#8a3a24',8);
  // cân đĩa
  const roi=t-r,nen=roi>0?exp(-roi*3.2)*sin(roi*16)*26+34:0;trong(1010,850,0,1,()=>{softShadow(0,6,330,26,.4);path('M-250 0L-200-190H200L250 0Z',CB);path('M90-190H200L250 0H130Z',CB2);dot(0,-92,82,KEM);ring(0,-92,82,VG,12);for(let i=0;i<=10;i++){const a=-PI*1.2+i*PI*.14;line(cos(a)*62,-92+sin(a)*62,cos(a)*72,-92+sin(a)*72,MUC,5)}const a=-PI*1.15+(roi>0?1.9+.5*exp(-roi*2.4)*sin(roi*14):0);line(0,-92,cos(a)*60,-92+sin(a)*60,DO,9);dot(0,-92,11,MUC);box(-22,-250+nen,44,70,THEP);path(`M-300 ${-262+nen}H300Q280 ${-222+nen} 210 ${-222+nen}H-210Q-280 ${-222+nen}-300 ${-262+nen}Z`,VG);box(-300,-266+nen,600,14,'#ffe28a',7)});
  const dk=clamp(t/max(.2,r)),ty=roi<0?(dk<.82?lerp(120,392,dk/.82):lerp(392,467,inCubic((dk-.82)/.18))):467+nen,la=roi<0&&dk<.82?0:t-r*.82;
  trong(1010+(la?la*260:0)+(roi<0&&dk<.82?26*sin(t*2.6):0),(la?392-la*150:ty)-168,.12*sin(t*2.6)+(la?la*.9:0),.72,()=>{path('M0 40C-60-10-230-40-330-150C-250-200-70-170 0 0C70-170 250-200 330-150C230-40 60-10 0 40Z','#6fcf7a');path('M0 0C70-170 250-200 330-150C230-120 90-60 0 40Z','#4fae5b');for(const d of[-1,1])for(let i=0;i<4;i++)curve(d*20,10,d*(90+i*20),-50-i*22,d*(280-i*34),-140-i*8,'#d5f2a8',4);if(!la){line(-26,20,-60,110,KEM,6);line(26,20,60,110,KEM,6)}});than(1010+(roi<0&&dk<.82?26*sin(t*2.6):0),ty,1.18,{rot:roi<0?.12*sin(t*2.6):.03});puff(1010,590,roi,{r:300,c:'#7a5a7a',dur:1.1});
  // biên nhận
  if(l>0){const y=lerp(1300,800,outCubic(l)),d=s.hit('receipt'),q=d<0?0:1;trong(1530,y,.07,1,()=>{giay(-170,-230,340,430,{dong:0});than(-70,-130,.42,{xi:0});box(0,-150,110,14,'#cdb98c',7);box(0,-116,70,14,'#cdb98c',7);line(-120,-50,120,-50,'#cdb98c',6);if(q){mo(.9,()=>{at(20,60,-.22);ring(0,0,84,DO,12);ring(0,0,64,DO,5);path('M-34 2L-10 28L40-30',DO,16);done()})}});
    const h=d<0?-190+30*sin(t*3):d<.12?0:-190*smooth((d-.12)/.4);const Y=y+60+h;thuoc(1980,300,1800,Y-420,1552,Y-110,46,{hook:0});trong(1552,Y,-.12,1,()=>{box(-26,-120,52,90,'#8a3a24',14);dot(0,-124,34,CM);box(-86,-40,172,38,MUC,8)});if(d>0)shock(1552,y+60,d,{r:200,dur:.4,w:18})}
  done();vignette(.32,'#2a0f3a')},
'cham-ma-dung'(s){const b=s.at('But I have')-.15,c=s.at("So let's price")-.1,t=s.t;
  if(t<b){const k=t/b;vuTru({c:['#0b1a66','#3a2a8a','#d9602a'],am:.6,ay:1300,seed:7,dx:t*10});mt(1180,1560,1080,{ria:1});const x=lerp(420,620,k);thuoc(-60,560,x-400,700,x-90,548,16,{hook:0});xeSen(x,640,.62,{lua:.5,sen:{lid:.25,smile:.1,look:[.8,0],mood:-.1}});smoke(x-170,610,{n:7,h:120,w:16,c:'#9f8fc0',lean:-160});
     // cái gì cũng vượt chủ thầu
     const q=(t/b)*1.5-.25;for(let i=0;i<3;i++){const u=q-i*.24,X=lerp(-300,2300,u*1.15),Y=300+i*150-60*u;at(X,Y,.1);glow(0,0,90,PH,.6);poly([[0,-26],[0,26],[-380,-6]],hgrad(-380,0,'#9fd8ff00','#dff4ff'));rock(0,0,40-i*6,{c:'#8fa8d8',seed:i+2,rot:T*(1+i)});done()}
     rock(1650,240,90,{seed:4,c:'#7a6ab0',rot:T*.2});vignette(.3)}
  else if(t<c){const u=t-b;vuTru({am:.8,ax:1500,ay:700,seed:9,dx:t*60});mt(1560,620,330);camera(960,540,1+.05*u);sen(820,1330,2.75,{look:[.95,.05],mood:-.75,smile:.15,lid:.3,cao:1});done();for(let i=0;i<2;i++){const q=frac(T*.6+i*.5);rock(lerp(2200,-300,q),1060+20*i,90+30*i,{seed:i+9,c:'#5a4f9a',rot:T+i})}vignette(.3)}
  else{const u=t-c,k=inCubic(clamp(u/1.9));vuTru({c:['#1c2f9a','#6a3aa0','#ff8a3a'],am:.5,ax:1500,ay:500,seed:11,dx:t*160});mt(1700,420,250,{});for(let i=0;i<7;i++)mo(.5,()=>{const x=frac(rand(i)-T*.5)*2400-200;box(x,rand(i+3)*1080,260,6,'#ffe9b0',3)});const x=lerp(620,1080,smooth(u/2.4)),[sx,sy]=shake(6);
     if(u<1.2)puff(x-560,700,u,{r:260,c:'#ffd9a0',dur:1.2});xeSen(x+sx,800+sy,1.5,{rot:-.1,lua:1.6+k,den:1,sen:{look:[1,-.1],mood:-.5,smile:.7,lid:.15}});trong(x-372+sx,752+sy,-PI/2-.1,2.4+k,()=>flame(0,0,1,{}));for(let i=0;i<3;i++)rock(lerp(2300,-300,frac(T*.9+i*.33)),980+40*i,90,{seed:i+3,c:'#4a3a8a',rot:T*2});speedLines({n:22,a:.3,sp:2.4,ang:-.1});vignette(.3)}}
});

// ==== src/20-mon-hang.js
// ===== CHƯƠNG 2: MÓN HÀNG =====
KZ.enter({'khong-ai-hinh-dung':{type:'flash',len:.5,c:'#ffe9a0'},'sau-tram-nghin-nam':{type:'cut'},'vut-qua':{type:'wipe',dir:'right',len:.6},'mot-gio-nang':{type:'iris',len:.6,x:960,y:560},'ai-chang-muon':{type:'push',dir:'up',len:.55}});
// lọ hứng nắng: day = mức nắng 0..1, nap = độ mở nắp
function lo(x,y,s,o={}){const {day=1,nap=0,rot=0,t=T,day2=0}=o;at(x,y,rot,s);softShadow(0,6,150,18,.35);if(day>0)glow(0,-150,360,'#ffd24a',.75*min(1,day*2));path('M-120-250Q-150-230-150-190V-40Q-150 0-110 0H110Q150 0 150-40V-190Q150-230 120-250Z','#dff4ff55');clip(()=>g.roundRect(-138,-242,276,232,36),()=>{const y0=-10-228*day;g.beginPath();g.moveTo(-160,20);for(let i=0;i<=12;i++)g.lineTo(-160+i*27,y0+7*sin(i*1.1+t*4));g.lineTo(170,20);g.closePath();fill(vgrad(-240,0,'#fff3a6','#ffb52e'));for(let i=0;i<12;i++){const q=frac(rand(i)+t*.35);if(-10-q*230>y0+8)dot(-120+rand(i+4)*240,-10-q*230,5+6*rand(i+8),'#ffffffaa')}if(day>.3){eyes(0,-104,17,{gap:3.2,look:[.2,0],iris:'#7a3a0a'});mouth(0,-72,34,{smile:.8,c:'#7a3a0a'})}});
  path('M-120-250Q-150-230-150-190V-40Q-150 0-110 0H110Q150 0 150-40V-190Q150-230 120-250Z','#ffffffcc',7);curve(-126,-190,-130,-110,-122,-50,'#ffffffaa',11);
  at(-120,-262,-nap*1.9);box(-14,-34,268,42,CM,10);box(-14,-34,268,14,'#ffa35a',7);for(let i=0;i<8;i++)box(i*32,-18,8,24,'#d9560f',3);done();if(day2)line(150,-30,260,-30,MUC,14);done()}
const xeCo=(x,y,s,c,o={})=>{at(x,y,0,s*(o.dir||1),s);if(o.den)poly([[90,-26],[330,-64],[330,16]],hgrad(90,330,'#fff3b0bb','#fff3b000'));path('M-100-14V-40Q-98-50-80-52L-50-84H34L70-52Q96-48 98-30V-14Z',c);path('M-44-54L-26-76H-4V-54ZM6-54V-76H28L52-54Z',o.den?'#fff3b0':'#24306e');for(const q of[-56,56]){dot(q,-12,18,'#0d1238');dot(q,-12,8,THEP)}done()};
KZ.film({
'khong-ai-hinh-dung'(s){const a=s.at('The Sun gives'),b=s.at('three hundred')-.1,c=s.at('Nobody can')-.15,t=s.t,k=smooth((t-b)/(c-b));
  bg('#4a0f3a','#b8371f','#ff9a3d');
  const z=t<c?1+.05*t/c:1.1;camera(960,540,z,t<c?.015*sin(t):0);sanLua(t<c?700:640,{cao:1.5,troi:t*.004});
  for(let i=0;i<4;i++){const q=frac(t*.16+i*.27),X=260+i*480;at(X,840,0);g.beginPath();g.ellipse(0,0,90+30*i%50,360*sin(q*PI),0,PI,TAU);pen('#ff5a1a',36);g.beginPath();g.ellipse(0,0,90+30*i%50,360*sin(q*PI),0,PI,TAU);pen('#ffc93d',15);done()}
  tan(960,900,t,{n:40,r:1100,s:9});done();
  // dải giấy chạy ngang, in số
  const dy=t<c?0:-90*smooth((t-c)/.5),p=nhip(t,.5,1.3);
  if(t<c+.01){const w=2300*outCubic(p);at(960,400+18*sin(t*1.7),-.045);if(p>0){box(-1150+10,-96+16,w,200,'#3a0f2a44');box(-1150,-100,w,200,KEM);for(let i=0;i<48;i++)if(-1130+i*48<-1150+w-20){dot(-1130+i*48,-82,8,'#d9a96a');dot(-1130+i*48,82,8,'#d9a96a')}
     if(t>b){const S='380,000,000,000,000,000,000,000,000 W';clip(()=>g.rect(-900,-100,1800*k,200),()=>text(0,4,S,84,{c:MUC,w:900,max:1760,qa:t>b+(c-b)*.95}));box(-900+1800*k,-120,26,240,DO,8)}}done();
     // số không rơi khỏi mép giấy
     if(t>b)for(let i=0;i<16;i++){const q=(t-b)*.9-i*.16;if(q>0&&q<1.5){at(1650-i*70+60*q,470+q*q*640,q*4+i);oval(0,0,30,40,MUC);oval(0,0,13,23,KEM);done()}}}
  else{const u=t-c;at(0,0);// giấy quấn quanh chủ thầu
     sen(900,1150,2.35,{look:[sin(u*5)*.9,cos(u*5)*.6],mood:1,smile:-.3,open:.3,lid:0});for(let i=0;i<4;i++){const q=outCubic(nhip(u,i*.12,.5+i*.12));at(890,960-i*120,-.1+(i%2)*.18);box(-476,-34,1010*q,68,i%2?'#f2dfae':KEM,4);for(let j=0;j<floor(17*q);j++){const X=-440+j*60;if(j%4===3)oval(X,18,7,13,MUC,.3);else{oval(X,0,17,23,MUC);oval(X,0,7,13,i%2?'#f2dfae':KEM)}}done()}done()}
  vignette(.3,'#3a0f2a')},
'hung-mot-giay'(s){const a=s.at('Catch everything')-.1,b=s.at('Then use it')-.2,t=s.t;
  if(t<b){const mo1=s.at('one second'),op=bump(t,a-.3,a+.1,mo1+.2,mo1+.45),day=smooth((t-a)/(mo1+.2-a));vuTru({c:['#3a1746','#8a2f5a','#ff8a2e'],am:.6,ax:1500,ay:240,seed:4,l:.04});mt(1560,200,430,{look:[-.8,.6],mat:1,mood:t>a?.6:0,smile:t>a?-.2:.6,open:t>a&&t<mo1?.4:0});
     if(op>0)mo(op,()=>{for(let i=0;i<4;i++)poly([[1270+i*20,330+i*70],[1500-i*70,560],[660+i*24,560+i*10],[560+i*26,540+i*8]],['#ffe79a55','#ffd35a66','#fff3b088','#ffffff99'][i]);for(let i=0;i<16;i++){const q=frac(t*1.6+i/16);dot(lerp(1330,620,q)+40*sin(i*3)*(1-q),lerp(420,560,q*q)+50*cos(i*5)*(1-q),16*(1-q*.5),'#fffbe0')}});
     at(0,0);path('M-100 1100V960Q400 860 1100 1100Z','#2a1a5e');done();lo(560,960,1.55,{day:t<a?0:day,nap:op,rot:op>.5?.02*sin(t*40):0});
     sen(1180,1010,1.25,{dir:-1,look:[.8,-.2],mood:op>.1?.8:.1,lid:op>.3?.45:.12,smile:.3,tay:[300,-330+170*(1-op)],giua:[250,-60]});
     // vòng đếm đúng một giây
     if(t>a){const q=clamp((t-a)/(mo1+.2-a));trong(1050,250,0,outBack(nhip(t,a,a+.3)),()=>{dot(0,0,118,MUC);dot(0,0,100,KEM);g.beginPath();g.moveTo(0,0);g.arc(0,0,86,-PI/2,-PI/2+TAU*q);g.closePath();fill(CM);line(0,0,cos(-PI/2+TAU*q)*84,sin(-PI/2+TAU*q)*84,MUC,10);dot(0,0,13,MUC);box(-16,-142,32,30,MUC,6)})}
     vignette(.28,'#2a0f3a')}
  else{const e1=s.on('Every car',.35),e2=s.on('every stove',.35),e3=s.on('every phone',.35),e0=s.on('whole human',1.6),nen=.16+.22*(e0+e1+e2+e3),u=t-b;bg(mix('#070d38','#2a3a9e',nen),mix('#101a5a','#c4567a',nen*.8));stars({n:70,seed:5,a:.8*(1-nen*.6)});const z=1.12-.12*smooth(u/3);camera(960,560,z);
     city(700,{c:'#25327f',n:15,h:430,seed:6,lit:.62*(e0*.45+.55*(e1+e2+e3)/3),win:'#ffd978'});city(860,{c:'#1a2466',n:11,h:330,seed:13,lit:.75*(e0*.4+.6*(e1+e2+e3)/3),win:'#ffe79a'});
     // cửa sổ bếp và người cầm điện thoại, ở tòa nhà gần
     box(1240,300,620,640,'#131b52',14);box(1240,300,620,24,'#2a3a9e',8);const cs=(x,y,on,f)=>{box(x-10,y-10,250,220,'#0b1140',12);box(x,y,230,200,on>0?mix('#1a2466','#ffcf6a',on):'#1a2466',8);clip(()=>g.rect(x,y,230,200),f);if(on)glow(x+115,y+100,190,'#ffd24a',.35*on)};
     cs(1285,370,e2,()=>{box(1285,520,230,50,'#c4456a');box(1330,470,120,50,CB,10);box(1318,466,144,12,CB2,6);if(e2)for(let i=0;i<4;i++){trong(1348+i*28,522,0,.24*e2,()=>flame(0,0,1,{c:['#2f8dff','#7fd0ff','#e6f7ff'],seed:i}))}if(e2)smoke(1390,462,{n:6,h:90,w:9,c:'#ffffff'})});
     cs(1580,370,e3,()=>{folk(2,1690,650,.95,{look:[.5,.6],rh:[70,-120],hold:()=>{box(-14,-36,30,50,e3?'#e6fbff':'#24306e',6);if(e3)glow(0,-10,80,'#9fe6ff',.8)}})});
     for(let r=0;r<2;r++)for(let i=0;i<2;i++)box(1290+i*295,630+r*160,225,120,rand(i+r*3)<.5&&e3?'#ffcf6a':'#1a2466',8);
     box(-200,880,2400,400,'#0d1440');box(-200,880,2400,12,'#3a4ab0');for(let i=0;i<14;i++)box(-100+i*170,985,90,9,'#5a6ad0',4);
     for(let i=0;i<4;i++){const d=i%2?1:-1,X=d>0?frac(rand(i)+T*.13*e1)*2500-300:2200-frac(rand(i)+T*.11*e1)*2500;if(e1<=0&&X<760)continue;xeCo(X,d>0?1050:960,1.15,[CM,VG,'#57cbae','#f2557c'][i],{dir:d,den:e1>0})}
     done();
     // lọ nắng cắm điện, ở tiền cảnh
     const kx=60*(1-outCubic(u/.5));curve(585,800,900,900,1240,690,'#0a0f38',22);curve(585,800,900,900,1240,690,VG,12);for(let i=0;i<5;i++){const q=frac(T*.9+i/5),p=quad([585,800],[900,900],[1240,690],q);if(e1+u>.6)dot(p[0],p[1],15,'#fffbe0')}lo(330-kx*8,1010,1.7,{day:.96});vignette(.25)}},
'sau-tram-nghin-nam'(s){const t=s.t,n=5,q=clamp(t/s.d*1.04)*n,i=min(n-1,floor(q)),f=q-i;
  const canh=(j,x)=>{g.save();g.beginPath();g.rect(x,0,W,H);g.clip();const C=[['#2a6ad8','#8fd0ff'],['#2aa6a0','#ffe9a0'],['#7f9fd8','#e6f4ff'],['#e8762e','#ffe0a0'],['#6a3ac4','#ff9ac0']][j];bg(...C);
     if(j===0){city(800,{c:'#3a4ab0',n:13,h:480,seed:6,lit:.7});box(-100,780,2200,400,'#4a5ad0')}
     if(j===1){city(820,{c:'#3f7a6a',n:11,h:420,seed:6,lit:0});for(let k=0;k<16;k++)tree(k*130+30*rand(k),850+40*rand(k+4),.9+.7*rand(k+2),{c:k%2?'#2f9a54':'#54c46a',seed:k});box(-100,840,2200,400,'#3a8a4a')}
     if(j===2){peaks(830,'#9fc4ee',{n:5,h:620,seed:4});box(-100,820,2200,400,'#e6f4ff');for(let k=0;k<60;k++)dot(frac(rand(k)+T*.05)*1920,frac(rand(k+9)+T*.22)*1080,4+5*rand(k+3),'#ffffff');for(let k=0;k<2;k++){at(1700+k*150,900,0,1.1-k*.35);dot(0,-60,70,'#f4f9ff');dot(0,-170,52,'#ffffff');eyes(0,-180,9,{gap:3.6,look:[-.6,0]});poly([[0,-168],[-46,-158],[0,-154]],CM);path('M-54-138Q0-112 54-138L50-116Q0-92-50-116Z',k?CB:DO);line(-60,-90,-120,-130,'#8a5a3a',8);line(60,-90,120,-120,'#8a5a3a',8);done()}}
     if(j===3){for(let k=0;k<3;k++)hills(640+k*90,['#f2a65a','#e08a3a','#c96a2a'][k],{amp:70,seed:k+3});dot(1500,240,90,'#fff3b0');for(let k=0;k<4;k++){const X=1000+k*250;box(X-14,660-60*(k%2),28,170+60*(k%2),'#3f9a5a',14);box(X-60,700,50,20,'#3f9a5a',10);box(X-64,650,20,70,'#3f9a5a',10)}}
     if(j===4){stars({n:60});for(let k=0;k<9;k++){const X=k*240,h2=300+360*rand(k+3);path(`M${X} 860V${860-h2}Q${X+80} ${760-h2} ${X+160} ${860-h2}V860Z`,k%2?'#3a2a9a':'#2a1f7a');for(let r=0;r<6;r++)oval(X+80,860-h2+60+r*70,40,9,'#ffd978')}box(-100,840,2200,400,'#24186a');ring(1560,260,150,'#ffffff88',10,2.6,5.8)}
     g.restore()};
  canh(i,0);const w=f>.72&&i<n-1?inOut((f-.72)/.28):0;if(w>0){canh(i+1,W*(1-w));box(W*(1-w)-10,0,20,H,'#ffffff')}
  box(-20,960,1960,200,'#141a45');box(-20,960,1960,16,VG);lo(560,968,2.35,{day:.94-.2*t/s.d});const num=[0,100000,250000,430000,600000];text(1330,560,(i===n-1?'600,000+':enNum(num[i]))+'',150,{c:'#ffffff',w:900,outline:26,oc:'#141a45'});text(1330,690,'years',70,{c:VG,w:800,outline:18,oc:'#141a45'});vignette(.2)},
'vut-qua'(s){const b=s.at('The rest')-.25,a=s.at('Earth catches')-.2,t=s.t,k=smooth((t-a)/1.2),m=smooth((t-b)/1.8),z=lerp(lerp(.62,1.25,k),.8,m),cx=lerp(lerp(800,1010,k),3300,m);
  bg(mix('#c9501f','#070d38',m),mix('#e8892e','#0d1650',m));mo(1-m*.96,()=>{g.fillStyle=hgrad(0,W,'#ffb52e','#e8762e','#5a2a7a');g.fillRect(0,0,W,H)});stars({n:120,seed:3,a:.2+.8*m,dx:-cx*.3});
  camera(cx,540,z);for(let i=0;i<54;i++){const y=(i-27)*66+20*sin(i*3),hit=abs(y-540)<150,L=520+300*rand(i),sp=1500*(.8+.4*rand(i+3)),x=frac(rand(i)+T*sp/6400)*6400-1600;if(hit&&x+L>850&&x<4200)continue;mo(lerp(.8,.75,m),()=>box(x,y,L*(1+m),9+13*rand(i+7),i%3?'#ffe79a':'#fffbe0',9))}
  mo(.75,()=>poly([[1010,400],[1010,680],[5200,610],[5200,470]],hgrad(1010,4600,'#141a45','#141a4500')));
  glow(880,540,260,'#fff3b0',.6);earth(1010,540,138,{ang:PI,atmo:'#ffe0a0'});for(let i=0;i<5;i++){const q=frac(T*1.4+i/5);box(lerp(300,870,q)-120,470+i*34,130,10,'#fffbe0',5)}moon(1330,330,34,{ang:PI});
  done();if(k>.5&&m<.4)tag(560,870,'1 / 2,000,000,000',{p:min(1,(k-.5)*2.4)*(1-m*2.5),size:66,b:MUC,c:VG,r:.02});
  if(m>.55)mo((m-.55)*2.2,()=>{trong(1380,700,.1,.95,()=>xeSen(0,0,1,{lua:.4,dir:1,sen:{look:[1,-.2],mood:.8,smile:-.3}}))});vignette(.35)},
'mot-gio-nang'(s){const t=s.t,a=s.at('In about')-.1,b=s.at('all of humanity')-.2,c=s.at('in a year'),k=smooth((t+.2)/2.6),h=smooth((t-a)/3.4),n=smooth((t-b)/(c+.3-b));
  bg(mix('#3a2a8a','#3aa6e0',k),mix('#ff8a6a','#ffe9b0',k));glow(960,lerp(820,300,k),900,'#fff0a0',.8);mt(960,lerp(860,250,k),130,{ria:0});clouds(5,{c:mix('#ff9a8a','#ffffff',k),y0:80,y1:330,seed:7});
  for(let L=0;L<3;L++)hills(640+L*80,mix(['#4a3a8a','#3f3478','#352c68'][L],['#8fd07a','#f2c84a','#e8a92e'][L],k),{amp:40,seed:L+4});
  for(let i=0;i<9;i++){const x0=i*240-60;poly([[960+(x0-960)*.3,800],[960+(x0+110-960)*.3,800],[960+(x0+150-960)*1.9,1100],[960+(x0-960)*1.9,1100]],mix('#2a245a',i%2?'#f7d768':'#dba02a',k))}
  // tháp đồng hồ: một giờ
  at(470,960);box(-130,-640,260,640,'#c4456a',10);box(60,-640,70,640,'#9a2f54',10);poly([[-160,-640],[0,-800],[160,-640]],CB);poly([[0,-800],[160,-640],[60,-640]],CB2);dot(0,-500,112,MUC);dot(0,-500,96,KEM);for(let i=0;i<12;i++){const q=i/12*TAU;line(cos(q)*76,-500+sin(q)*76,cos(q)*88,-500+sin(q)*88,MUC,7)}if(h>0){mo(.9,()=>{g.beginPath();g.moveTo(0,-500);g.arc(0,-500,70,-PI/2,-PI/2+TAU*h);g.closePath();fill('#ffb52e')})}const q1=-PI/2+TAU*h,q2=-PI/3+TAU/12*h;line(0,-500,cos(q1)*78,-500+sin(q1)*78,MUC,11);line(0,-500,cos(q2)*50,-500+sin(q2)*50,DO,13);dot(0,-500,12,MUC);box(-40,-190,80,190,MUC,40);box(-26,-340,52,90,mix('#2a245a','#ffe79a',h),26);done();
  // cuốn lịch: một năm
  at(1440,960);line(-120,0,-120,-300,'#8a5a3a',26);line(120,0,120,-300,'#8a5a3a',26);box(-190,-700,380,430,'#0a103533',16);box(-200,-712,380,430,KEM,16);box(-200,-712,380,92,DO,16);for(const x of[-110,90]){box(x-9,-745,18,70,THEP,9)}const con=floor(n*12);for(let i=0;i<12;i++){const X=-160+(i%4)*86,Y=-590+floor(i/4)*98;box(X,Y,66,74,i<con?'#ffb52e':'#e3cf9a',10);if(i<con)path(`M${X+15} ${Y+38}l14 16l24-32`,MUC,9)}
  for(let i=0;i<12;i++){const u=n*12-i;if(u>0&&u<3.2){at(-20-u*150*(.6+rand(i)),-560+u*u*70-60*u*rand(i+3),u*1.7+i);box(-60,-70,120,140,'#fff9e6',8);box(-60,-70,120,30,DO,8);done()}}done();
  const e=smooth((t-c-.15)/.4);if(e>0)trong(960,470,0,outBack(e),()=>{dot(0,0,104,MUC);box(-54,-32,108,20,VG,8);box(-54,14,108,20,VG,8)});
  dom(960+30*sin(t),lerp(760,700,k),.85,{look:[t<b?-.9:.9,-.3],glow:.8,open:e*.6});leafy(-10,1130,1.3,.5,{a:'#1f8a5a',b:'#54c46a'});vignette(.2)},
'ai-chang-muon'(s){const b=s.at('The question')-.2,t=s.t,v=1.35;
  if(t<v){ // bản vẽ trên nóc xe, rồi máy lao thẳng vào mặt giấy
     const k=outCubic((t+.3)/.7),z=1.02*pow(2.7,inCubic(nhip(t,.45,v)));bg('#0f6f8f','#0b4f78');for(let i=0;i<12;i++)box(i*180-40,-50,150,1200,i%2?'#12789a55':'#0b5f8055');
     camera(960,550,z,.02-.02*nhip(t,.45,v));at(960,540);const w=1560*k;box(-w/2+16,-428,w,900,'#06284a66');g.save();g.beginPath();g.rect(-w/2,-450,w,900);g.clip();box(-790,-460,1580,920,CB);luoi({x0:-800,y0:-470,w:1600,h:960,a:.2,b:80,c:'#cfe8ff'});const ch='#f2f8ff';ring(0,10,106,ch,9);for(let i=0;i<12;i++){const a=i/12*TAU+t*.15;line(cos(a)*130,10+sin(a)*130,cos(a)*158,10+sin(a)*158,ch,9)}eyes(0,0,16,{gap:3.3,c:ch,iris:CB2,look:[sin(t),.2]});mouth(0,44,44,{c:ch,smile:.7});for(let i=0;i<4;i++)line(-740,-380+i*34,-590+60*rand(i),-380+i*34,'#cfe8ff99',7);g.restore();
     box(-w/2-34,-470,68,940,'#e9f1ff',30);box(w/2-34,-470,68,940,'#cddcf5',30);done();don(1650,820,1.0,.1,{can:1,chu:2,cong:.3+1.1*bump(t,.2,.9,1.2,1.4)});done();gang(300-500*nhip(t,.5,1),1010,1.35,{ben:-1,rot:.25,nam:0});vignette(.3*(1-nhip(t,.8,v)))}
  else{ // trong bản vẽ: lưới thành sàn, Mặt Trời phấn treo lơ lửng, ba phương án mọc lên quanh nó
     const u=t-v,k=smooth(u/1.7),q=t-b+1.15,d=smooth((q-2.7)/1.5),c={yaw:.1+u*.34,pitch:lerp(PI/2,.2,k)-.05*d,D:lerp(430,1010,k)-790*d,cy:lerp(540,500,k),f:1100};bg(mix(CB,'#0d2a9a',k),mix('#1a45c2','#2f6af0',k));
     const san=330*k,ch='#f2f8ff';for(let i=-16;i<=16;i++){const a=i%4?'#cfe8ff44':'#cfe8ff88',w=i%4?2:3.4;g.lineCap='butt';for(let j=0;j<9;j++){const p=-1800+j*400,q=p+400;doan3(c,[i*110,san,p],[i*110,san,q],a,w);doan3(c,[p,san,i*110],[q,san,i*110],a,w)}g.lineCap='round'}
     if(k>.5)mo((k-.5)*1.2,()=>{g.fillStyle=vgrad(c.cy-260,c.cy+190,'#2458e000',[.45,'#2458e0'],'#2458e000');g.fillRect(-10,c.cy-260,1940,450)});
     const R=400,e1=smooth(q/.7),e2=smooth((q-1.25)/.8),e3=smooth((q-2.45)/.6),vong=(Y,r,p,col,w)=>{for(let i=0;i<48*p;i++){const a=i/48*TAU,a2=(i+1)/48*TAU;doan3(c,[cos(a)*r,Y,sin(a)*r],[cos(a2)*r,Y,sin(a2)*r],col,w)}};
     const mtP=()=>{const p=P3(c,0,0,0),r=106*p[3];glow(p[0],p[1],r*3,'#ffe79a',.35*k);dot(p[0],p[1],r,mix(CB,'#3a78ff',k));ring(p[0],p[1],r,ch,9);for(let i=0;i<12;i++){const a=i/12*TAU+t*.15;line(p[0]+cos(a)*r*1.23,p[1]+sin(a)*r*1.23,p[0]+cos(a)*r*1.5,p[1]+sin(a)*r*1.5,ch,9)}eyes(p[0],p[1]-r*.09,r*.15,{gap:3.3,c:ch,iris:CB2,look:[sin(t*1.4),-.1]});mouth(p[0],p[1]+r*.32,r*.42,{c:ch,smile:.6})};
     // tấm hứng: điểm trên cầu, vẽ theo độ sâu
     const Q=[];if(e3>0)for(let i=0;i<90;i++){const y=1-2*(i+.5)/90,r=sqrt(1-y*y),a=i*2.39996+t*.25,m=R*(1+.35*rand(i));const p=P3(c,cos(a)*r*m,y*m*.72,sin(a)*r*m);if(p[2]>60)Q.push([p,i])}Q.sort((a,b)=>b[0][2]-a[0][2]);const veQ=tr=>{for(const [p,i] of Q)if((p[2]<c.D)===tr)tam(p[0],p[1],min(700,46*p[3]*outBack(e3)),{ng:.4+.4*rand(i),rot:.6*sin(i),xoay:i+t*.3,mau:1,sang:.55,chan:0})};
     const mz=1-smooth((q-2.45)/.4),dai=(1-smooth((q-1.35)/.4));veQ(false);
     if(e1>0&&dai>0)mo(dai,()=>{for(let i=0;i<40*e1;i++){const a=i/40*TAU;doan3(c,[cos(a)*R,-60,sin(a)*R],[cos(a)*R,60,sin(a)*R],VG,6)}vong(-60,R,e1,VG,8);vong(60,R,e1,VG,8)});
     const ve2=(truoc)=>{if(e2<=0||mz<=0)return;mo(mz,()=>{for(let j=0;j<10;j++){const a=j/10*PI*2,z=P3(c,cos(a)*R,0,sin(a)*R)[2]<c.D;if(z!==truoc)continue;for(let i=0;i<16*e2;i++){const p=PI*(1-i/16)-PI/2,p2=PI*(1-(i+1)/16)-PI/2;doan3(c,[cos(a)*cos(p)*R,sin(p)*R*.86,sin(a)*cos(p)*R],[cos(a)*cos(p2)*R,sin(p2)*R*.86,sin(a)*cos(p2)*R],truoc?VG:'#b8a05a',6)}}if(truoc)for(let j=1;j<6;j++){const p=PI*(1-j/6)-PI/2;if(j/6<e2)vong(sin(p)*R*.86,cos(p)*R,1,'#ffd35a99',4)}})};
     ve2(false);mtP();ve2(true);veQ(true);vignette(.34,'#07124a')}}
});

// ==== src/30-vo-cung.js
// ===== CHƯƠNG 3: VỎ CỨNG =====
KZ.enter({'nang-vao-trong':{type:'wipe',dir:'left',len:.55},'nghin-lan':{type:'zoom',len:.5,x:1500,y:540},'day-hon':{type:'push',dir:'left',len:.55},'troi':{type:'iris',len:.6},'la-thu-1960':{type:'wipe',dir:'right',len:.55},'roi-ma-truot':{type:'cut'}});
const mui=(x,y,a,L,c=CM,w=22)=>{const u=x+cos(a)*L,v=y+sin(a)*L;arrow(x,y,u,v,c,w,1)};
// quang cảnh bên trong vỏ ốc của chủ thầu: xoáy tường, đèn, ghế
function trongVoOc(){bg('#1a2258');for(let i=9;i>=0;i--){const r=150+i*135;dot(1240,430,r,i%2?'#26306e':'#1f2860');ring(1240,430,r,VG2,i%2?12:26);if(i%2===0)for(let j=0;j<60;j++){const a=j/60*TAU;line(1240+cos(a)*(r-13),430+sin(a)*(r-13),1240+cos(a)*(r-(j%5?3:-13)),430+sin(a)*(r-(j%5?3:-13)),j%5?MUC:DO,4)}}}
KZ.film({
'toi-song-trong-vo'(s){const a=s.at('One solid ball')-.1,b=s.at('Well')-.1,c=s.at('Let me tell you')-.1,t=s.t;
  if(t<b){const k=inCubic(clamp((t-a)/.95)),dx=lerp(860-130*smooth(t/a),0,k),ket=t-a-.95;vuTru({am:.85*(1-.8*smooth(ket/.2)),seed:12});mt(960,540,300,{mat:1,look:[t<a?.4:sin(t*9)*.9,0],mood:t<a?.2:1,smile:t<a?.5:-.4,open:t<a?0:.4});
     const [sx,sy]=ket>0?shake(26*exp(-ket*5)):[0,0];voThep(960-dx+sx,540+sy,430,{nua:'trai',xoay:t*.05});voThep(960+dx+sx,540+sy,430,{nua:'phai',xoay:t*.05});if(k<1&&t>a)mo(.8,()=>poly([[960-dx,110],[960+dx,110],[960+dx,970],[960-dx,970]],'#ffe79a22'));
     if(ket>0){line(960+sx,112+sy,960+sx,968+sy,'#36457d',9);for(let i=0;i<9;i++)dot(960+sx,150+i*98+sy,12,'#dfe8f7');shock(960,540,ket,{r:1100,dur:.7,w:40});dim(.35*smooth(ket/.25))}
     if(t<a)for(const d of[-1,1])for(let i=0;i<5;i++)box(960+d*(dx-120)-(d>0?0:150),200+i*170,150,8,'#dff4ff66',4);vignette(.35)}
  else if(t<c){const u=t-b;const z=lerp(1.35,1.0,outCubic(u/.9));camera(1000,520,z,-.03+.03*u);trongVoOc();
     // cửa ra vào tràn nắng, đèn, ghế, ảnh gia đình
     glow(260,560,520,'#ffd98a',.7);path('M60 900V430Q60 260 220 260Q380 260 380 430V900Z','#ffe9a8');mo(.8,()=>poly([[60,900],[380,900],[900,1300],[-300,1300]],'#ffe9a044'));mt(220,520,70,{});
     box(-300,900,2700,500,'#a2492e');box(-300,900,2700,22,'#e07a45');line(1180,-200,1180,150+6*sin(t*1.5),MUC,8);at(1180,150,.05*sin(t*1.5));glow(0,70,420,'#ffd24a',.65);path('M-90 60Q-70-10 0-10Q70-10 90 60Z',CM);dot(0,62,26,'#fff3b0');done();
     trong(1620,900,0,1,()=>{box(-120,-330,240,330,'#8a3a24',12);for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(-104+j*42,-318+i*104,34,90,[CM,CB,VG,NG2,DO][(i*2+j)%5],4)});


     for(let i=0;i<3;i++){at(560+i*190,300+30*(i%2),.04*(i-1));box(-70,-86,140,172,VG2,8);box(-56,-72,112,144,'#dff4ff',4);trong(-20,50,0,.2+.05*i,()=>sen(0,0,1,{bong:0,t:3}));done()}
     sen(960,925,2.05,{vo:0,look:[.8,.1],smile:.7,lid:.2,mood:-.1});
     at(860,940);for(const x of[-240,190])box(x,-40,34,50,MUC,6);box(-300,-400,200,360,'#9a2f54',70);box(-280,-190,560,160,'#c4456a',46);box(150,-260,140,230,'#e8688a',56);box(-300,-250,120,220,'#e8688a',50);for(let i=0;i<3;i++)dot(-240+0*i,-340+i*44,9,'#7a1f3a');done();
     at(440,890);box(-95,-120,190,14,'#8a3a24',5);box(-70,-110,16,112,'#8a3a24');box(54,-110,16,112,'#8a3a24');box(-24,-182,58,62,KEM,10);ring(38,-152,18,KEM,9);for(let i=0;i<3;i++)mo(.5,()=>curve(-8+i*14,-190,-22+i*14+8*sin(t*3),-220,-6+i*14,-250,'#ffffff',6));done();done();vignette(.35)}
  else{const u=t-c;bg('#ffb52e','#ff7a1f');rays(560,560,{n:18,a:.16,sp:.01});const k=outBack(nhip(u,0,.5));camera(960,540,1+.03*u);
     // thò đầu ra khỏi vỏ, nhìn thẳng tới
     sen(560,1330,3.3,{co:lerp(2.1,.1,k),look:[.6,.3],lid:.32,mood:-.55,smile:.05,open:talk(t,u<1.6?.5:0),tay:[330,-250-30*sin(t*3)],giua:[190,30],rong:20});done();vignette(.22,'#7a2a08')}},
'nang-vao-trong'(s){const b=s.at('while the Sun')-.2,c=s.at('inward')-.15,t=s.t;
  if(t<b){vuTru({am:.35,seed:14,dx:t*6});const [sx,sy]=shake(1.5);
     // Trái Đất và Sao Hỏa lượn vòng, còn vỏ thì đứng im
     const veQ=(lop)=>{for(let i=0;i<2;i++){const R=690+i*190,a=t*(.9-.25*i)+i*2.4;g.beginPath();g.ellipse(960,560,R,R*.27,-.12,lop?0:PI,lop?PI:TAU);pen('#cfe8ff55',4);if((sin(a)>0)===lop){const q=cos(-.12),w=sin(-.12),X=cos(a)*R,Y=sin(a)*R*.27;const x=960+X*q-Y*w,y=560+X*w+Y*q;if(i)sphere(x,y,40,'#e0633a');else earth(x,y,58,{})}}};
     veQ(false);voThep(960+sx,540+sy,350,{});trong(960,540,0,1,()=>{eyes(0,-30,44,{gap:3,look:[sin(t*1.4),.2],mood:.6,lid:.2,lidc:'#8fa0c4',iris:MUC});mouth(0,90,110,{smile:-.25,c:MUC})});
     g.save();g.setLineDash([30,24]);ring(960,540,408,DO,9);g.restore();const e=outBack(nhip(t,.9,1.3));trong(1240,250,0,e,()=>{dot(0,0,62,DO);box(-38,-10,76,20,KEM,6)});veQ(true);vignette(.3)}
  else{const u=t-b,m=t>c?.5*smooth((t-c)/.8):0,[sx,sy]=shake(3+m*22);bg('#7a1f3a','#c4401f');glow(960,540,1100,'#ffb52e',.8);
     camera(960,540,lerp(1.25,1.0,outCubic(u/.8)));const R=700;for(let i=0;i<18;i++){const a=i/18*TAU;poly([[960+cos(a)*180,540+sin(a)*180],[960+cos(a-.05)*R,540+sin(a-.05)*R],[960+cos(a+.05)*R,540+sin(a+.05)*R]],'#ffd35a22')}
     catVo(960+sx,540+sy,R,{d:.2,meo:m*.42});
     mt(960,540,165,{mat:1,smile:.2,mood:.8,look:[sin(t*3),0],ria:0});
     for(let i=0;i<12;i++){const a=i/12*TAU+.13,q=frac(t*.75+i*.31),r=lerp(545,250,q)*(1-m*.12);mo(min(1,sin(q*PI)*1.7),()=>mui(960+cos(a)*r,540+sin(a)*r,a+PI,78+30*m,'#fff3b0',24))}
     // đinh tán bật ra
     if(t>c)for(let i=0;i<22;i++){const a=rand(i)*TAU,v=t-c-.4*rand(i+3);if(v>0){const r=590-v*560*(.5+rand(i+7));if(r>150)trong(960+cos(a)*r,540+sin(a)*r,v*9,1,()=>{box(-7,0,14,34,THEP2,3);oval(0,0,20,12,'#e8f0ff')})}}
     done();vignette(.4,'#3a0a1a')}},
'nghin-lan'(s){const b=s.at('more than')-.1,c=s.at('very strong')-.1,t=s.t,k=t<b?.12*smooth(t/b):.12+.88*outCubic((t-b)/1.6),[sx,sy]=shake(t>b?18*exp(-(t-b)*1.6)+2:1.2),h=lerp(1,.34,k);
  bg('#c4401f','#7a1f3a');for(let i=0;i<10;i++)box(-100+i*220,-50,110,1200,'#a8331f55');
  // cửa sổ nhìn ra cái vỏ đang nhăn
  dot(330,330,250,MUC);clip(()=>g.arc(330,330,222,0,TAU),()=>{g.fillStyle='#12318f';g.fillRect(0,0,700,700);stars({n:200,seed:3});glow(330,330,240,'#ffb52e',.5);voThep(330+sx*.3,330,165,{meo:k*.8,do_:k*.5})});ring(330,330,236,THEP,28);for(let i=0;i<12;i++)dot(330+cos(i/12*TAU)*236,330+sin(i/12*TAU)*236,9,THEP2);
  camera(960,540,1.0+.08*k);at(1090+sx,sy);
   box(-420,-100,130,1300,'#26306e');box(290,-100,130,1300,'#1a2258');box(-420,-100,40,1300,'#3a4690');box(-460,960,920,260,MUC,16);box(-460,960,920,30,'#3a4690',10);
   const y0=lerp(300,628,k);box(-90,-200,180,y0+60,THEP);box(-90,-200,50,y0+60,'#dfe8f7');box(30,-200,60,y0+60,THEP2);for(let i=0;i<12;i++)line(-90,i*60-140+y0*.4%60,90,i*60-140+y0*.4%60,'#8fa0c4',4);box(-260,y0-150,520,150,CM,16);box(-260,y0-150,520,44,'#ffa35a',16);for(let i=0;i<9;i++)poly([[-250+i*60,y0-20],[-220+i*60,y0-20],[-240+i*60,y0-2],[-256+i*60,y0-2]],MUC);
   // thanh thép: bị ép dúm như lon nước
   const n=7,L=[],Rr=[];for(let i=0;i<=n;i++){const y=960-(960-y0)*i/n,b2=k*96*(i%2?1:-.12);L.push([-120-b2,y]);Rr.push([120+b2,y])}poly([...L,...Rr.slice().reverse()],THEP);poly([...L,...L.map(([x,y])=>[x*.55,y]).reverse()],'#dfe8f7');poly([...Rr.map(([x,y])=>[x*.62,y]),...Rr.slice().reverse()],THEP2);for(let i=1;i<n;i++){line(L[i][0],L[i][1],Rr[i][0],Rr[i][1],i%2?'#8fa0c4':'#4d5d8c',6+6*k)}
   const cy=(y0+960)/2;eyes(0,cy-30*h,34,{gap:2.7,look:[sin(t*8)*k,-.6],mood:1,iris:MUC});mouth(0,cy+34*h,70,{smile:-.7,open:.5+.5*k,c:MUC});
   for(let i=0;i<5;i++){const u=t-b-i*.22;if(t>b)burst([-190,190][i%2],lerp(y0,960,rand(i+2)),u,{n:10,r:240,seed:i,size:10})}
  done();
  // đồng hồ lực
  trong(1610+sx*.4,540,0,1.12,()=>{dot(0,0,196,MUC);dot(0,0,172,KEM);g.beginPath();g.arc(0,0,146,PI*.75,PI*1.5);pen(NG,26);g.beginPath();g.arc(0,0,146,PI*1.5,PI*1.85);pen(VG,26);g.beginPath();g.arc(0,0,146,PI*1.85,PI*2.25);pen(DO,26);const q=PI*.75+(t<b?.2+.9*smooth(t/b):1.1+14*outCubic((t-b)/2.6)+.12*sin(t*40));line(-cos(q)*36,-sin(q)*36,cos(q)*132,sin(q)*132,DO,16);dot(0,0,24,MUC)});
  done();if(t>b+.25)tag(1590,900,'> 1,000×',{p:nhip(t,b+.25,b+.6),size:104,b:VG,c:MUC,r:-.05});vignette(.3,'#3a0a1a')},
'day-hon'(s){const b=s.at('Thicker is also')-.1,c=s.at('It crumples')-.05,d=s.at('I have explained')-.2,t=s.t;
  if(t<c){ // sát mép vỏ, từng lớp thép bay vào ốp chồng lên nhau, rồi cả khối bị kéo về phía Mặt Trời
     const n=4,tg=i=>.05+i*(b-.1)/n,nang=smooth((t-b)/.9),k=t/c;let rg=0;for(let i=1;i<=n;i++){const v=t-tg(i-1)-.32;if(v>0)rg+=16*exp(-v*9)}const [sx,sy]=shake(rg+nang*7);vuTru({c:['#5a1f4a','#b8371f','#ff8a2e'],am:.5,ax:960,ay:0,seed:16,l:.05});
     camera(960+sx,lerp(560,600,k)+sy,lerp(1.16,.96,k),-.02);const cy=-760-0,R=1300+ -nang*0;mt(960,-60,330,{mat:1,ria:1,look:[0,.9],mood:.4,smile:.1});
     const vo=(r,w,cc)=>{ring(960,cy,r,dark(cc,.3),w+10,.12*PI,.88*PI);ring(960,cy,r,cc,w,.12*PI,.88*PI);ring(960,cy,r-w*.3,lite(cc,.35),w*.16,.12*PI,.88*PI)};
     for(let i=n;i>=0;i--){const v=i?nhip(t,tg(i-1),tg(i-1)+.32):1;if(v<=0)continue;const r=1290+i*74+(1-inCubic(v))*620-nang*46;vo(r,64,[THEP,'#8fa3cf','#b9a4d6','#7fb6d0','#d0a48f'][i]);for(let j=0;j<25;j++){const a=PI*(.16+.68*j/24);dot(960+cos(a)*r,cy+sin(a)*r,9,'#36457d')}}
     for(let i=1;i<=n;i++){const v=t-tg(i-1)-.32;if(v>0&&v<.5)for(let j=0;j<7;j++){const a=PI*(.24+.52*j/6),r=1290+i*74-34;burst(960+cos(a)*r,cy+sin(a)*r,v,{n:7,r:150,seed:i*9+j,size:9,dur:.45})}}
     if(nang>0)for(let j=0;j<9;j++){const a=PI*(.24+.52*j/8),q=frac(t*1.5+j*.37),r=1190-q*170;mo(sin(q*PI)*nang,()=>mui(960+cos(a)*r,cy+sin(a)*r,a+PI,150,'#fff3b0',44))}
     for(let i=0;i<5;i++)rock(120+i*430,1290-90*rand(i),70,{seed:i,c:'#5a3a6a',rot:t*.3});done();vignette(.34,'#3a0a1a')}
  else if(t<d){const u=t-c,k=outBack(nhip(u,.05,.5)),e=smooth((u-.75)/.55),[sx,sy]=shake(26*exp(-u*3.4));vuTru({c:['#0b1a66','#2a3f9e','#6a3a8a'],am:.7,seed:17});camera(960+sx,540+sy,1.05-.05*smooth(u));
     // lớp dày bẹp; vỏ mỏng trượt tới, bẹp ra đúng hình đó
     dot(960,540,300,'#ff8a2e');catVo(960,540,430,{d:.34,meo:k*.95,c:'#9fb0d6'});mt(960,540,130,{mat:1,quang:0,ria:0,mood:1,smile:-.6,open:.5});for(let i=0;i<16;i++){const a=rand(i)*TAU,q=u*(420+300*rand(i+4));if(u<1.6)trong(960+cos(a)*(330+q),540+sin(a)*(330+q),u*7+i,1,()=>poly([[-20,-12],[22,-8],[12,16]],i%2?THEP:'#dfe8f7'))}
     if(e>0){at(lerp(-560,0,outBack(e)),0);const p=Array.from({length:72},(_,i)=>{const a=i/72*TAU,q=440*(1-.95*(.16*abs(sin(a*3+.7))+.1*abs(sin(a*8+1))));return[960+cos(a)*q,540+sin(a)*q]});poly(p,'#7a4a08',30,true);poly(p,VG,20,true);if(e>=1)mo(.6*(.5+.5*sin(t*9)),()=>poly(p,'#ffffff',8,true));done()}
     done();vignette(.3)}
  else{const u=t-d,px=u*60;bg('#ffc52e','#ff9a3d');glow(960,300,900,'#fff3b0',.7);for(let i=0;i<9;i++){const x=i*300-frac(px*.4/300)*300;box(x,120,190,500,'#ffb01f',14);box(x+24,150,142,200,'#ffe29a',10)}box(-20,900,1960,300,'#c4561f');box(-20,900,1960,20,'#ffd968');for(let i=0;i<16;i++)box(i*150-frac(px/150)*150,930,90,14,'#e8762e',6);
     // quầy của chủ thầu và hàng khách, ai cũng ôm một cái vỏ bẹp
     for(let i=7;i>=0;i--){const x=1080+i*235-px*.75,cc=['#f2557c','#6a4fd8','#2fae74','#e0633a'][i%4],h=300+100*rand(i+4),nh=7*sin(t*3+i*1.7);if(x>2150)continue;at(x,930+nh);softShadow(0,-4,110,16,.35);if(i%3===0){blob(0,-h*.55,h*.5,cc,{seed:i,sy:1.15});for(const q of[-1,1])curve(q*40,-h*1.02,q*70,-h*1.25,q*56,-h*1.35,cc,14)}else if(i%3===1)path(`M-90 0V${-h*.8}Q-90 ${-h*1.15} 0 ${-h*1.15}Q90 ${-h*1.15} 90 ${-h*.8}V0Q45-30 0 0Q-45-30-90 0Z`,cc);else{box(-86,-h,172,h,cc,44);line(0,-h,0,-h-50,cc,10);dot(0,-h-56,16,CB)}
       eyes(-6,-h*.72,20,{gap:2.6,look:[-.8,.1],mood:.6});mouth(-8,-h*.55,38,{smile:-.3});voThep(-40,-h*.26,72,{xoay:i*.3,meo:.75});curve(80,-h*.4,60,-h*.05,0,-h*.12,dark(cc,.2),20);done()}
     box(-60,700,620,420,CB,20);box(-60,700,620,40,'#4f7df0',20);sen(230,712,1.5,{look:[.9,.15],lid:.5,mood:-.2,smile:-.12,bong:0,open:talk(t,.5),tay:[330,-60-20*sin(t*4)],giua:[200,20]});vignette(.2,'#7a2a08')}},
'troi'(s){const b=s.at('Now problem two')-.1,c=s.at('the pulls cancel')-.15,d=s.at('Nothing keeps')-.1,t=s.t;
  bg('#083a5a','#0d6f7f','#3ac0a8');luoi({a:.08,c:'#ffffff'});stars({n:90,seed:21});
  const k=smooth(t/s.d),k3=smooth((t-d)/1.1),z=lerp(lerp(1.0,1.1,k),1.75,k3);camera(960,lerp(560,440,k3),z,.02*sin(t*.4));const R=560,cy=430,ng=.32,M='#ffd35a';
  // nửa cầu cắt ngang nhìn từ trên: thành trong, Mặt Trời, thành ngoài
  softShadow(960,1050,560,50,.35);g.beginPath();g.ellipse(960,cy,R+34,(R+34)*ng,0,0,TAU);fill('#e89a12');
  clip(()=>g.ellipse(960,cy,R,R*ng,0,0,TAU),()=>{g.fillStyle=vgrad(cy-R*ng,cy+R*ng,'#6a3a1a','#c97d0c');g.fillRect(300,100,1400,700);for(let i=0;i<9;i++){g.beginPath();g.ellipse(960,cy+30+i*30,R*(1-i*.035),R*ng*(1-i*.03),0,PI,TAU);pen('#ffe28a44',5)}});
  const dr=t>d?[34*sin((t-d)*1.7),-16*sin((t-d)*2.3)]:[0,0],sy=cy-40+10*sin(t*1.6);
  if(t>=b&&t<c+1.6)for(let i=0;i<8;i++){const j=i%4,off=smooth((t-c-.18*j)/.3),a=i/8*TAU+PI/8,q=.5+.5*sin(t*5+j),X=960+cos(a)*(330+20*q),Y=sy+sin(a)*(330+20*q)*.5;mo(1-off,()=>mui(X,Y,atan2(sin(a)*.5,cos(a)),118,i<4?'#fffbe0':'#9fe6ff',26));if(off>0&&off<1)burst(X,Y,off*.5,{n:8,r:90,seed:i,size:9,dur:.5})}
  mt(960+dr[0],sy+dr[1],150,{mat:1,ria:0,look:[t>d?sin(t*2):.2,.2],mood:t>d?.9:.1,smile:t>d?-.1:.6});
  clip(()=>{g.rect(0,cy,W,900)},()=>{g.beginPath();g.moveTo(960-R-34,cy);g.bezierCurveTo(960-R-34,cy+R*1.02,960+R+34,cy+R*1.02,960+R+34,cy);g.ellipse(960,cy,R,R*ng,0,0,PI);g.closePath();fill('#ffc52e');clip(()=>{g.moveTo(960-R-34,cy);g.bezierCurveTo(960-R-34,cy+R*1.02,960+R+34,cy+R*1.02,960+R+34,cy);g.ellipse(960,cy,R,R*ng,0,0,PI);g.closePath()},()=>{oval(760,cy+260,300,230,'#ffdf7a',-.3);path(`M1150 ${cy}Q1500 ${cy+200} 1100 1100H1700V${cy}Z`,'#e89a12');for(let i=1;i<4;i++){g.beginPath();g.ellipse(960,cy+i*95,R*(1.02-i*.1),R*ng*(1-i*.1),0,0,PI);pen('#b8740c66',6)}for(let i=-3;i<=3;i++)curve(960+i*170,cy+R*ng*sqrt(max(0,1-(i*.3)**2)),960+i*150,cy+330,960+i*50,cy+440,'#b8740c55',6);for(let i=0;i<3;i++){const q=frac(t*.25+i*.33);mo(sin(q*PI),()=>spark(560+i*260,cy+230+60*(i%2),40,'#ffffff',q))}})});
  g.beginPath();g.ellipse(960,cy,R+17,(R+17)*ng,0,0,PI);pen('#fff0b0',12);
  done();sen(230,1070,1.0,{look:[.9,-.6],mood:t<b?.7:-.2,lid:t<b?.05:.3,smile:.1});if(t<b)for(let i=0;i<7;i++)spark(500+i*160,860+60*sin(i*2),22+10*sin(t*6+i),'#ffffff',t);vignette(.28,'#04203a')},
'mot-cu-huych'(s){const b=s.at('bumps')-.02,c=s.at('and it starts')-.05,d=s.at('meets the Sun')+.05,t=s.t;
  if(t<c){const roi=t-b;vuTru({seed:23,am:.25,dx:t*120});const q=clamp(t/b),X=roi<0?lerp(60,730,q*q*.5+q*.5):730-roi*330,Y=roi<0?lerp(140,470,q):470-roi*160,[sx,sy]=roi>0?shake(18*exp(-roi*5)):[0,0];camera(lerp(900,1010,q),540,lerp(1.18,1,q));
     const dx=roi>0?26*(1-exp(-roi*3)):0;glow(1310,540,600,'#ffb52e',.25);voThep(1310+dx+sx,540+sy,470,{c:'#ffcf5a'});if(roi>0){for(let i=0;i<4;i++)shock(846,470,roi-i*.12,{r:420,dur:.8,w:22,c:'#fff3b0'})}
     at(X,Y,roi<0?.3:.3+roi*4);if(roi<0){for(let i=0;i<3;i++)poly([[0,-54+i*16],[0,54-i*16],[-760-i*120,-30+12*sin(t*9+i)]],hgrad(-820,0,'#9fe6ff00',['#4fb8ff','#9fe6ff','#ffffff'][i]))}glow(0,0,150,'#9fe6ff',.7);rock(0,0,62,{c:'#c9e6ff',seed:3});eyes(10,-8,14,{gap:2.6,look:[.9,.1],mood:roi>0?.9:-.5,iris:MUC});mouth(12,22,24,{smile:roi>0?-.4:.5});done();if(roi>0)burst(846,470,roi,{n:20,r:280,c:['#ffffff','#9fe6ff','#ffe79a']});done();vignette(.3)}
  else{const u=t-c,D=max(.6,d-c),q=clamp(u/D),X=lerp(960,960+412,q*q*.5+q*.5),cham=t-d;bg('#0d2a6a','#2a3f9e','#c4562f');stars({n:60,seed:2});const [sx,sy]=cham>0?shake(16*exp(-cham*2)):[0,0];camera(lerp(960,820,smooth(q)),540,lerp(1,1.22,smooth(q)));
     mt(700,540,150,{mat:1,mood:lerp(.2,1,q),smile:lerp(.3,-.6,q),open:q>.7?.5:0,look:[-lerp(.2,1,q),0]});at(X+sx,540+sy);catVo(0,0,590,{d:.07,c:'#ffcf5a'});done();
     // vách trái áp vào Mặt Trời: đỏ lên rồi thủng
     const nx=X-590+20;if(q>.55)glow(nx,540,260*(q-.55)*2.2,'#ff5a1a',.9);if(cham>0){for(let i=0;i<5;i++){at(nx-20,540+(i-2)*58,PI+(i-2)*.16);flame(0,0,.01);poly([[0,-26],[0,26],[-0+520*outCubic(cham/.4),-6*sin(t*30+i)]],['#ff5a1a','#ffb52e','#fff3b0','#ffb52e','#ff5a1a'][i]);done()}for(let i=0;i<12;i++){const w=frac(cham*1.1+rand(i));dot(nx-w*420,540+(rand(i+3)-.5)*340+w*w*220,20*(1-w)+4,i%2?'#ffc52e':'#ff6a1f')}}
     // vệt trôi
     for(let i=0;i<6;i++)mo(.35*(1-q)+.1,()=>box(X-620-i*30,240+i*120,-90-60*rand(i),6,'#ffffff'));done();vignette(.32)}},
'la-thu-1960'(s){const b=s.at('wrote the same')-.2,c=s.at('A solid shell')-.25,t=s.t;
  if(t<c){const k=smooth(t/c),z=lerp(1.0,1.42,k);bg('#24183f','#3a2450');camera(lerp(960,1000,k),lerp(540,690,k),z);
     box(-200,-100,2400,1000,'#3f2a55');for(let i=0;i<24;i++)box(-200+i*100,-100,4,1000,'#4a3363');
     box(1180,60,560,560,'#5a3f2a',10);clip(()=>g.rect(1204,84,512,512),()=>{g.fillStyle=vgrad(84,596,'#0d1650','#2a3f9e');g.fillRect(1200,80,520,520);for(let i=0;i<50;i++)dot(1204+rand(i)*512,84+rand(i+60)*512,1.5+2.5*rand(i+9)*(.6+.4*sin(t*2+i)),'#ffffff');moon(1580,200,54);for(let i=0;i<6;i++)tree(1220+i*100,640,.7+.4*rand(i),{c:'#1a2466',tr:'#121a4a',seed:i})});box(1452,84,16,512,'#5a3f2a');box(1204,330,512,14,'#5a3f2a');
     for(let r=0;r<3;r++){box(120,150+r*190,620,16,'#5a3f2a');for(let i=0;i<13;i++){const h=100+50*rand(i+r*9);box(140+i*45,150+r*190-h,32+8*rand(i),h,['#c4456a','#2f6a9a','#c98a2e','#3f7a6a','#7a5aa8'][(i+r)%5],3)}}
     // đèn bàn
     glow(620,640,640,'#ffd98a',.55);box(-200,860,2500,400,'#7a4a2a');box(-200,860,2500,22,'#a8683a');box(560,560,14,300,MUC);path('M480 590Q500 470 567 470Q634 470 654 590Z','#2fae74');oval(567,592,84,13,'#fff3b0');oval(567,862,80,14,MUC);
     // máy chữ + giấy, bóng lưng người
     const go=t>b?abs(sin(t*13)):0;box(760,770,440,110,'#1f2a4a',22);box(790,700,380,90,'#2f3d6a',18);box(850,520-60*smooth((t-b)/3),260,240,KEM,4);for(let i=0;i<5*smooth((t-b)/3)+1;i++)box(880,560-60*smooth((t-b)/3)+i*30,150+50*rand(i),9,'#b9a77a',4);for(let i=0;i<12;i++)dot(800+i*33,838+(i%3===floor(t*12)%3?6*go:0),11,'#dfe8f7');
     const S='#150d2a',ty=6*go;path('M700 1200C690 940 800 830 980 826C1160 830 1270 940 1260 1200Z',S);oval(980,690,104,126,S);path('M870 670Q880 540 980 540Q1080 540 1090 670Q1060 590 980 590Q900 590 870 670Z','#24183f');box(940,790,80,60,S);limb(770,960,830,850+ty,110,90,1,S,54);limb(1190,960,1130,850-ty+6,110,90,-1,S,54);curve(884,620,850,760,740,900,'#ffd98a66',7);
     done();tag(300,170,'1960',{p:nhip(t,s.at('nineteen')-.1,s.at('nineteen')+.3),size:90,b:KEM,c:MUC,r:-.05});vignette(.45,'#0d0820')}
  else{const u=t-c;bg('#e6cf9a');camera(960,540,1.04+.03*u,-.03);box(-200,-200,2400,1500,KEM);for(let i=0;i<22;i++)box(130,60+i*52,640+260*rand(i),0,'#0000');
     for(let i=0;i<5;i++)box(170,130+i*56,520-90*rand(i),13,'#cdb98c',6);for(let i=0;i<4;i++)box(170,760+i*56,480-120*rand(i+7),13,'#cdb98c',6);
     // hình vẽ mực: vỏ cầu quanh Mặt Trời, rồi bị gạch
     const X=1220,Y=430;dot(X,Y,70,'#24183f22');ring(X,Y,70,'#24305e',9);for(let i=0;i<10;i++){const a=i/10*TAU;line(X+cos(a)*88,Y+sin(a)*88,X+cos(a)*114,Y+sin(a)*114,'#24305e',8)}ring(X,Y,270,'#24305e',13);ring(X,Y,300,'#24305e',9);for(let i=0;i<24;i++){const a=i/24*TAU;line(X+cos(a)*270,Y+sin(a)*270,X+cos(a)*300,Y+sin(a)*300,'#24305e',6)}
     const g1=outCubic((u-.7)/.35),g2=outCubic((u-1.05)/.35);if(g1>0)line(X-300,Y-270,X-300+600*g1,Y-270+540*g1,DO,30);if(g2>0)line(X+300,Y-270,X+300-600*g2,Y-270+540*g2,DO,30);
     const S='mechanically impossible',n=floor(clamp((t-s.at('mechanically')+.1)/1.05)*S.length);if(n>0){box(700,830,1050,150,'#fffaf0',8);const cw=measure(S,76,700)*n/S.length;g.save();g.beginPath();g.rect(730,840,10+cw,130);g.clip();text(740,905,S,76,{c:MUC,w:700,align:'left',qa:n===S.length});g.restore();if(n<S.length)box(740+cw+8,865,34,80,MUC)}
     const hy=g2<1&&g1>0?[X-300+600*(g2>0?1-g2:g1),Y-270+540*(g2>0?g2:g1)]:[1720,300+20*sin(t*2)];at(hy[0],hy[1],.5);poly([[0,0],[18,-50],[-18,-50]],KEM);poly([[0,0],[8,-20],[-8,-20]],DO);box(-19,-420,38,372,DO,4);box(-19,-420,12,372,'#ff8a7a',4);done();
     done();vignette(.3,'#5a3a1a')}},
'bay'(s){const b=s.at('A huge crowd')-.15,t=s.t,v=s.at('swarm')-.1;
  if(t<b){const u=t-v,k=u<0?0:outCubic(u/1.5);vuTru({am:.55+.3*k,seed:31});if(u<0){const [sx,sy]=shake(3+8*clamp(t/v));camera(960,540,1+.1*t/v);voThep(960+sx,540+sy,400,{xoay:t*.05});for(let i=0;i<9*clamp(t/v);i++){const a=i*2.4,r1=40+rand(i)*160;g.beginPath();g.moveTo(960+cos(a)*r1,540+sin(a)*r1);for(let j=1;j<5;j++)g.lineTo(960+cos(a+.18*sin(j*3+i))*(r1+j*52),540+sin(a+.18*sin(j*3+i))*(r1+j*52));pen('#fff3b0',9)}done()}
     else{camera(960,540,1.1-.1*k);bay(960,540,430,{lop:'sau',n:170,p:k,r:20});mt(960,540,210,{ria:0});bay(960,540,430,{n:170,p:k,r:20});for(let i=0;i<120;i++){const a=rand(i)*TAU,q=.3+rand(i+9),r=(150+260*sqrt(rand(i+4)))*(1+k*2.4*q),X=960+cos(a)*r,Y=540+sin(a)*r*.9;mo(1-smooth((k-.75)/.25),()=>tam(X,Y,26+50*k*rand(i+2),{rot:a+u*2*(rand(i)-.5),ng:.35+.6*abs(sin(u*3+i)),mau:i%2,sang:.6,xoay:i,chan:0}))}shock(960,540,u,{r:1200,dur:.9,w:50});done()}vignette(.3)}
  else{const u=t-b;vuTru({am:.8,ax:1240,ay:430,seed:33,dx:u*260,dy:u*30});at(960,540,-.08+.03*u);g.translate(-960,-540);bay(1240,430,560,{lop:'sau',n:220,r:15,vanh:6});mt(1240,430,170,{});bay(1240,430,560,{n:220,r:17,vanh:6});
     // bay xuyên bầy: tấm lướt qua ống kính
     for(let i=0;i<16;i++){const q=frac(rand(i)+u*.19),z=pow(q,2.6),a=rand(i+5)*TAU,X=1100+cos(a)*(240+1500*z),Y=470+sin(a)*(170+1150*z);mo(min(1,q*4),()=>tam(X,Y,16+330*z,{rot:.3*sin(i)+u*.12,ng:.42+.3*rand(i+3),xoay:i+u*.3,mau:i%3===0,sang:.35+.5*(X>1240?0:1)}))}done();vignette(.36)}},
'roi-ma-truot'(s){const b=s.at('Each piece')-.2,c=s.at('Falling is free')-.2,t=s.t;
  if(t<b){vuTru({am:.8,ax:300,ay:200,seed:41,dx:-t*300});mt(260,180,240,{});for(let i=0;i<5;i++)tam(frac(rand(i)-t*.12)*2300-200,240+rand(i+2)*600,40+50*rand(i+4),{xoay:i,ng:.5,rot:-.2,mau:i%2});
     // tháo dầm, bu lông ném đi
     at(1000,740,-.12+.03*sin(t*2));tam(0,60,560,{ng:.3,sang:.6,mau:1});sen(60,60,1.35,{look:[.8,.1],smile:.5,lid:.2,bong:0,tay:[360,-190-40*sin(t*5)],giua:[260,-40]});done();
     for(let i=0;i<9;i++){const q=t*1.1-i*.13;if(q>0){at(1480+q*300+i*20,470-q*560+q*q*420,q*5+i);if(i%3===0){box(-110,-14,220,28,THEP,3);box(-110,-14,220,9,'#dfe8f7',3)}else{box(-9,0,18,46,THEP2,3);poly([[-24,-12],[-12,-24],[12,-24],[24,-12],[24,4],[-24,4]],THEP)}done()}}vignette(.3)}
  else if(t<c){const u=t-b,m=s.at('and keeps missing')-.1;vuTru({seed:43,am:.35});camera(960,540,1.0+.02*u);const X=960,Y=570,R=345,a=-2.5+u*1.25;mt(X,Y,150,{mat:1,look:[cos(a),sin(a)],smile:.5});
     ring(X,Y,R,'#cfe8ff33',5);ring(X,Y,R,VG,10,-2.5,a);const px=X+cos(a)*R,py=Y+sin(a)*R;
     // đường rơi thẳng (nét đứt) và đường trượt thật
     g.save();g.setLineDash([20,18]);line(px,py,X+cos(a)*160,Y+sin(a)*160,CM,9);g.restore();mui(px+(X-px)*.1,py+(Y-py)*.1,atan2(Y-py,X-px),120,CM,20);if(t>m-.2)mui(px,py,a+PI/2,190*outCubic((t-m+.2)/.4),VG,20);
     for(let i=0;i<26;i++){const q=i*2.4+t*.35,r=560+rand(i)*300;tam(X+cos(q)*r,Y+sin(q)*r*.9,18+16*rand(i+3),{xoay:i,ng:.6,rot:q,mau:i%2,chan:0})}
     at(px,py,a+PI/2,.6);tam(0,0,190,{ng:.34,mau:1,sang:.7});sen(10,0,.72,{bong:0,look:[1,0],smile:.8,lid:.1});done();done();vignette(.3)}
  else{const u=t-c;vuTru({c:['#1c3fb8','#6a3aa0','#ff8a3a'],am:.6,ax:300,ay:900,seed:45,dx:-t*600});mt(180,1000,330,{ria:0});speedLines({n:26,a:.35,sp:2.6,ang:.06,c:'#fff3b0'});for(let i=0;i<5;i++){const q=frac(t*.5+i*.2);tam(lerp(2200,-300,q),160+150*i,40+30*rand(i),{xoay:i,ng:.5,mau:i%2})}camera(960,540,1.02,-.05+.02*sin(u*2));sen(700,1160,2.35,{look:[.9,-.1],smile:1,open:.35,shut:undefined,lid:.35,mood:.1,cao:1.03});for(let i=0;i<3;i++){const q=sin(t*7+i)*16;curve(890-i*6,935+i*14,760,900+q+i*16,640-30*i,960+q*1.6+i*18,i%2?'#b8331f':DO,34)}tam(800,1300,900,{ng:.2,mau:1,sang:.8,chan:0});done();vignette(.28)}}
});

// ==== src/40-sao-thuy.js
// ===== CHƯƠNG 4: VẬT TƯ, SAO THỦY =====
KZ.enter({'tam-muoi-trieu':{type:'iris',len:.55,x:960,y:560},'khong-cho-noi':{type:'push',dir:'up',len:.55},'nha-cung-cap':{type:'wipe',dir:'left',len:.6}});
// viên gạch in bản đồ Trái Đất, dùng lát sàn
const gachDat=()=>layer('gach-dat',420,240,()=>{g.fillStyle='#1f7fe0';g.fillRect(0,0,420,240);for(let i=0;i<4;i++){g.save();g.translate(210+(i-1.5)*4,122);g.scale(1.05,1.1);path(_LAND[i],'#45c46a');g.translate(-3,-4);g.globalAlpha=.4;path(_LAND[i],'#a4ecb4');g.restore()}g.save();g.globalAlpha=.8;for(let i=0;i<7;i++)box(rand(i)*340,20+rand(i+9)*190,60+50*rand(i+3),11,'#ffffff',6);g.restore();g.strokeStyle='#0d3f8a';g.lineWidth=10;g.strokeRect(0,0,420,240)});
KZ.film({
'tam-muoi-trieu'(s){const b=s.at('you need')-.35,a=s.at('To catch')-.1,t=s.t;
  if(t<b){const k=smooth((t-.5)/(b-.7)),X=640,Y=520,R=300;vuTru({am:.5,ax:1700,ay:200,seed:51});mt(1760,170,170,{});
     // vỏ Trái Đất lột ra như vỏ cam, trải thành tấm phẳng
     dot(X,Y,R*.985,'#c4562f');dot(X-24,Y-24,R*.86,'#e8762e');dot(X-40,Y-40,R*.6,'#ffb52e');dot(X-46,Y-46,R*.3,'#fff0a0');
     clip(()=>{g.rect(X-R*1.5,Y-R*1.1+R*2.2*k,R*3,R*2.4)},()=>earth(X,Y,R,{}));const yy=Y-R*1.0+R*2.0*k;
     const n=6;for(let i=0;i<n;i++){const v=nhip(k,i/n,(i+1)/n);if(v<=0)continue;const y=180+i*122,w0=900*sin((i+.7)/(n+.4)*PI)*.45+440;at(1000+(1-v)*-160,y,(1-v)*.5);clip(()=>g.roundRect(0,0,w0*v,104,10),()=>{g.drawImage(gachDat(),0,i*22,420,104,0,0,w0,104)});box(0,0,w0*v,8,'#ffffff66',4);done();if(v<1)curve(X+R*.7,yy,900,y-60,1000+w0*v*.3,y+50,'#45c46a',46)}
     sen(560,1050,.62,{look:[.6,-.9],mood:.5,tay:[(X-60-560)/.62,(yy-1050)/.62],giua:[-220,-420],rong:26});vignette(.3)}
  else{const u=t-b,z0=u*230;bg('#0d1650','#5a3aa0','#ff9a4a');stars({n:80,seed:52,a:.8});glow(960,420,900,'#ffb52e',.7);mt(960,392,120+20*u,{});
     // sàn lát Trái Đất tới chân trời, vẽ theo phối cảnh
     const hz=430,f=620;g.fillStyle='#2a6ad8';g.fillRect(-10,hz,1940,700);for(let r=26;r>=0;r--){const d1=1.05+r*1.0-frac(z0/420),d0=d1+1.0,y1=hz+f/max(.3,d1),y0=hz+f/d0;const row=r+floor(z0/420),w1=640/max(.3,d1),w0=640/d0,nn=min(20,Math.ceil(1100/w0)+1);for(let c=-nn;c<=nn;c++){const xa=960+c*w0+(row%2?w0/2:0),xb=960+c*w1+(row%2?w1/2:0);if(max(xa+w0,xb+w1)<0||min(xa,xb)>1920)continue;const h=y1-y0;if(r<13){const M=r<3?30:r<6?14:6;for(let m=0;m<M;m++){const q0=m/M,q1=(m+1)/M,da=d0-q0*(d0-d1),db=d0-q1*(d0-d1);if(db<.45)break;const yy=hz+f/da,y2=hz+f/db,dm=(da+db)/2,ww=640/dm,xx=960+(c+(row%2?.5:0))*ww;g.drawImage(gachDat(),0,240*q0,420,240/M,xx,yy,ww+.6,y2-yy+1)}}else{poly([[xa,y0],[xa+w0,y0],[xb+w1,y1],[xb,y1]],(c+row)%2?'#2f8ad8':'#3fae78')}}}
     g.fillStyle=vgrad(hz,hz+190,'#ff9a4aee','#ff9a4a00');g.fillRect(-10,hz,1940,190);
     const e=s.on('eighty million',.5);sen(420,1010,1.15,{bo:1.8,quay:-u*2,look:[.9,-.1],mood:.8,smile:-.2,tay:[lerp(300,760,e),-20],giua:[380,40]});
     if(e>0){tag(1300,210,'80,000,000 ×',{p:e,size:92,b:MUC,c:VG,r:0});trong(1770,210,0,outBack(e),()=>earth(0,0,82,{}))}vignette(.28)}},
'khong-cho-noi'(s){const b=s.at('No')-.12,c=s.at('When a job')-.15,t=s.t;
  const ten=(x,y,k,o={})=>{at(x,y,0,k);box(-70,30,140,26,THEP2,4);rocket(0,-70,1,0,{fire:o.lua?1:0,c:'#fff7e4',a:o.a||CM});if(o.tam!==0){line(0,-196,0,-230,MUC,7);tam(0,-246,74,{ng:.5,mau:1,chan:0})}done()};
  if(t<b){const k=t/b;bg('#ff8a6a','#ffc46a','#ffe9b0');clouds(6,{c:'#fff3e0',y0:120,y1:560,seed:9});hills(960,'#c4608a',{amp:20,seed:4});camera(960,lerp(620,470,k),lerp(1.12,1,k));
     box(1420,-200,60,1400,DO);box(1560,-200,60,1400,dark(DO,.2));for(let i=0;i<11;i++){line(1440,-150+i*110,1600,-40+i*110,DO,14);line(1600,-150+i*110,1440,-40+i*110,dark(DO,.2),14)}box(1150,300,330,26,DO);box(1180,560,300,26,DO);box(-300,1010,2700,300,'#6a3a6a');box(-300,1010,2700,18,'#e08aa0');
     ten(960,960,2.9,{a:CM});smoke(820,1040,{n:9,h:200,w:44,c:'#ffffff',lean:-240});smoke(1100,1040,{n:9,h:200,w:44,c:'#ffffff',lean:240});sen(330,1030,1.05,{look:[.7,-1],mood:.6,smile:-.2,cao:1.08});done();vignette(.22,'#5a1f4a')}
  else{const u=t-b;bg('#5a2a7a','#e0607a','#ffc46a');mt(1500,560,120,{});clouds(5,{c:'#ffb0a0',y0:90,y1:360,seed:3});hills(640,'#8a3f7a',{amp:26,seed:6});box(-10,660,1940,500,'#6a3a6a');poly([[1240,650],[1300,650],[2300,1200],[-300,1200]],'#8a5a86');
     // hàng tên lửa dài tới chân trời
     for(let i=15;i>=0;i--){const d=1+i*.62-.25*smooth(u*.4),x=1270-1020/d,y=650+400/d,k=2.05/d;ten(x,y,k,{a:[CM,CB,NG2,DO][i%4]});if(d<4&&frac(u*.8+i*.37)<.45)trong(x+110*k,y-150*k,.1,k*.8,()=>{box(-46,-34,92,60,KEM,14);poly([[-30,22],[-4,22],[-40,46]],KEM);for(let j=0;j<3;j++)dot(-24+j*24,-4,8,DO)})}
     // xe chủ thầu quay đầu bỏ đi
     const v=smooth((t-c+.1)/2.6),X=lerp(1180,1720,v),k=lerp(1.25,.5,v),Y=lerp(1010,770,v);if(t<c)xeSen(X,Y,k,{dir:-1,lua:0,sen:{look:[.7,.1],lid:.45,smile:-.35,mood:-.2}});else{const q=nhip(t,c-.1,c+.35);xeSen(X,Y,k,{dir:q<.5?-1:1,lua:.8,den:1,sen:{look:[1,0],mood:-.4,smile:.4}});smoke(X-330*k,Y-20,{n:8,h:110,w:20*k+8,c:'#e8b0a8',lean:-200});}
     for(let i=0;i<3;i++)trong(150+i*640,1090,0,1.2,()=>{path('M-40 0L0-110L40 0Z',CM);box(-26,-52,52,16,KEM,3);box(-56,-6,112,18,'#d9560f',5)});vignette(.28,'#3a0f4a')}},
'nha-cung-cap'(s){const a=s.at('Mercury')-.15,b=s.at('and most of it')-.1,c=s.at('with a thin')-.1,t=s.t;
  const k=outCubic((t+.35)/1.3),m=smooth((t-b)/.9),e=outBack(nhip(t,s.at('one giant ball')-.2,s.at('one giant ball')+.7)),z=lerp(1,1.5,smooth((t-c)/1.2));
  vuTru({c:['#2a1a6a','#6a3a8a','#ff9a4a'],am:.7,ax:300,ay:180,seed:61,dx:t*10});mt(250,150,300,{});
  const cx=lerp(960,1330,smooth((t-c)/1.2)),cy=lerp(540,560,smooth((t-c)/1.2));camera(cx,cy,z);
   const X=lerp(1080,1040,m),Y=lerp(lerp(1500,1010,k),620,m),R=lerp(620,440,m),day=t>a;
   for(let i=0;i<3;i++){g.beginPath();g.ellipse(250,150,1150+i*30,900+i*26,.4,-.3,1.4);pen('#ffffff22',4)}
   saoThuy(X,Y,R,{ang:-2.5,mui:e,ngu:!day,look:[t<b?-.7:.9,t<b?-.7:.1],mood:t<b?.2:.8,smile:day?.6:.1,open:t>b&&t<b+1.6?.4:0});
   if(!day)for(let i=0;i<3;i++){const q=frac(t*.5+i*.33);mo(sin(q*PI),()=>{const u=30+20*i,x=X+230+q*120,y=Y-330-q*170;path(`M${x} ${y}h${u}l${-u} ${u}h${u}`,'#ffffff',9)})}
   // múi hành tinh bị thước kéo ra
   if(e>0){const D=R*(.35+.62*e),px=X+D*cos(-.05),py=Y+D*sin(-.05);at(px,py);clip(()=>{g.moveTo(0,0);g.arc(0,0,R*.995,-.05-.6,-.05+.6);g.closePath()},()=>{dot(0,0,R,'#8a78a6');for(let i=0;i<8;i++){const q=-.5+1.1*rand(i),r=R*(.35+.6*rand(i+9));oval(cos(q)*r,sin(q)*r,R*.07,R*.055,'#6a5890');g.beginPath();g.ellipse(cos(q)*r,sin(q)*r,R*.07,R*.055,0,.2,2.6);pen('#d8c8d4',5)}poly([[0,0],[R,-R*.75],[R,-R*.4],[0,0]],'#ffffff22')});g.beginPath();g.moveTo(R*cos(-.65),R*sin(-.65));g.lineTo(0,0);g.lineTo(R*cos(.55),R*sin(.55));pen('#3d2f66',7);done();thuoc(X+R*1.1,1400,px+R*1.25,Y+R*.7,px+R*.72,py+40,34)}
   if(t>b+.6)for(let i=0;i<5;i++)spark(X+R*(.25+.5*rand(i)),Y+R*(rand(i+4)-.5)*.6,20+16*sin(t*4+i*2),'#ffffff',t);
  if(t>c-.4){const q=outCubic((t-c+.4)/.8),a=-.05;thuoc(X,Y,X+R*.4*q,Y+4,X+cos(a)*R*.85*q,Y+sin(a)*R*.85*q,24)}
  done();
  if(t<b)sen(lerp(-200,260,outCubic((t-.2)/.9)),1060,1.15,{look:[.9,-.5],smile:.6,lid:.2,tay:[430,-250-30*sin(t*3)],giua:[260,-30]});
  if(t>a&&t<b)tag(1080,250,'MERCURY',{p:nhip(t,a,a+.35),size:92,b:MUC,c:'#ffffff',r:-.03});
  if(t>c)tag(420,900,'85% of the radius',{p:nhip(t,c+.1,c+.5),size:66,b:VG,c:MUC,r:-.03});vignette(.3,'#1a0f4a')}
});

// ==== src/41-sao-thuy-2.js
// ===== CHƯƠNG 4 (tiếp): THÁO SAO THỦY =====
KZ.enter({'khao-sat':{type:'push',dir:'up',len:.55},'mot-ky':{type:'wipe',dir:'left',len:.55},'ca-hanh-tinh':{type:'iris',len:.6,x:1300,y:400},'ba-ti-nam':{type:'push',dir:'left',len:.55},'bay-muoi-tam-phut':{type:'cut'},'can-bay-de-xay-bay':{type:'flash',len:.5,c:'#ffe9a0'}});
KZ.film({
'khao-sat'(s){const a=s.at('Four hundred')-.12,b=s.at('Minus one')-.15,c=s.at('I only have')-.15,t=s.t;
  const nen=(x,z)=>{ // nửa ngày trắng rực, nửa đêm chàm; x = vị trí đường ranh
     bg('#0b1036','#141a5a');stars({n:110,seed:71,a:1});g.save();g.beginPath();g.rect(-200,-200,x+200,1500);g.clip();glow(x-900,240,1300,'#ff8a2e',.75);mt(x-880,250,230,{ria:0});matDat({hz:640,c:['#ffe3b0','#ff9a4a'],mieng:'#e8762e',vien:'#fff3d8',seed:5,dx:z});g.restore();
     g.save();g.beginPath();g.rect(x,-200,3000,1500);g.clip();matDat({hz:640,c:['#5a68c4','#252a70'],mieng:'#2c3486',vien:'#a9c4ff',seed:5,dx:z});for(let i=0;i<14;i++)spark(x+60+rand(i)*900,700+rand(i+4)*330,12+8*sin(t*3+i),'#dff4ff');g.restore();g.fillStyle=hgrad(x-130,x+130,'#ff9a4a00','#1a205acc');g.fillRect(x-130,600,130,600)};
  if(t<a){const k=t/a;nen(2300,200*k);const x=lerp(-250,900,outCubic((t+.25)/(a*.9))),n=abs(sin(t*7))*8;for(let i=0;i<6;i++)mo(.5,()=>oval(x-380-i*70,1000-10*i,60-i*6,18,'#ffe9c0'));xeSen(x,1000-n,1.35,{lua:0,rot:.03*sin(t*7),sen:{look:[.9,.2],mood:.2}});const f=smooth((t-a*.62)/.4);if(f>0)trong(1560,960,0,outBack(f),()=>{line(0,60,0,-250,THEP2,14);poly([[0,-250],[210,-200],[0,-140]],CM);poly([[0,-250],[210,-200],[0,-215]],'#ffa35a')});vignette(.22,'#7a2a08')}
  else if(t<b){const u=t-a,nh=abs(sin(u*7.5)),X=560+u*70;nen(2300,300);camera(lerp(960,820,smooth(u)),lerp(540,640,smooth(u)),lerp(1.05,1.3,smooth(u)));mo(.4,()=>oval(X,985,230*(1-nh*.4),26,'#8a3408'));sen(X,980-nh*150,1.45,{rot:.1*sin(u*15),bong:0,look:[.6,.9],mood:1,smile:-.5,open:.7,lid:0,cao:1.1+.1*nh,lac:3});if(nh<.35)for(let i=0;i<8;i++)puff(X-260+i*70,985,.25+.1*rand(i),{r:50,n:4,c:'#fff3e0',dur:.8,rise:80});for(let i=0;i<6;i++)mo(.35,()=>curve(300+i*200,1060,330+i*200+26*sin(t*4+i),960,300+i*200,860,'#fff6d8',12));done();tag(1590,190,'430 °C',{p:nhip(u,.05,.4),size:120,b:DO,c:'#fff3b0',r:-.04});vignette(.22,'#8a2a08')}
  else if(t<c){const u=t-b,k=smooth(u/.5),l=smooth((u-.45)/.7);nen(lerp(1720,130,k),lerp(300,1000,k));const X=lerp(700,860,k),[sx]=shake(l>0&&l<1?6:0);sen(X+sx,1000,1.75,{lanh:l,look:[.8,-.1+.3*l],mood:.9,smile:-.6,open:l<.6?.5:0,lid:.02,cao:1-.12*l,lac:1-l,shut:0,t:l>.95?b+1.1:T});if(l>.5)for(let i=0;i<10;i++)spark(X-300+rand(i)*640,560+rand(i+3)*400,18*(l-.5)*2*(.6+.4*sin(t*3+i)),'#ffffff',i);tag(1430,240,'−180 °C',{p:nhip(u,.25,.6),size:120,b:'#dff4ff',c:CB2,r:.03});for(let i=0;i<30;i++)dot(frac(rand(i)-t*.03)*1920,frac(rand(i+7)+t*.05)*1080,3+3*rand(i),'#dff4ffaa');vignette(.35,'#060a30')}
  else{const u=t-c;nen(980,650);camera(990,690,1.08+.03*u);// đứng vắt ngang ranh giới: đuôi cháy, đầu đóng băng
     const X=1010,Y=1000;sen(X,Y,1.95,{lanh:0,look:[.2+.5*sin(u*2),.7],lid:.45,mood:.4,smile:-.3,shut:0});g.save();g.beginPath();g.rect(985,0,1200,1300);g.clip();sen(X,Y,1.95,{lanh:1,look:[.2+.5*sin(u*2),.7],lid:.45,mood:.4,smile:-.3,shut:0,bong:0});g.restore();smoke(560,950,{n:9,h:320,w:30,c:'#fff0d8',lean:-60});flame(470,985,.5+.1*sin(t*9),{});flame(640,995,.36+.1*sin(t*11),{seed:3});for(let i=0;i<8;i++)spark(1150+rand(i)*320,420+rand(i+5)*520,14+8*sin(t*3+i),'#ffffff');done();vignette(.3)}},
'duong-ray'(s){const a=s.at('Nothing slows')-.1,b=s.at("So you don't")-.15,c=s.at('You build')-.1,d=s.at('and you throw')-.1,t=s.t;
  if(t<b){ // cái dù vô dụng: không có không khí để đỡ
     const u=t+.35,f=u*u*200,Y=min(690,150+f),cham=Y>=690;bg('#070a2c','#141a5a');stars({n:150,seed:73});mt(330,230,170,{ria:0});at(0,0);matDat({hz:700,seed:9,c:['#b9a4c6','#5a4686']});done();const tc=sqrt(540/200)-.35,v=t-tc,[sx,sy]=cham?shake(14*exp(-v*4)):[0,0];camera(1000+sx,560+sy,1.06);
     const X=1080,by=Y+130;const dl=cham?smooth(v/.7):0;for(let i=0;i<5;i++)curve(X-50+i*25,by-90,X-60+i*30+14*sin(t*8+i),by-190,X-120+i*60+dl*160,by-300+dl*(280-20*abs(i-2)),'#dfe8f7',4);at(X+dl*180,by-300+dl*270,dl*.5,1,lerp(1,.36,dl));path('M-190 40Q-170-110 0-120Q170-110 190 40Q150 0 120 44Q90 4 60 46Q30 6 0 48Q-30 6-60 46Q-90 4-120 44Q-150 0-190 40Z',CM);path('M-62 46Q-80-90 0-120Q80-90 60 46Q30 6 0 48Q-30 6-62 46Z',KEM);done();
     box(X-85,by-95,170,150,VG,12);box(X-85,by-95,170,34,'#ffe28a',12);box(X-12,by-95,24,150,CM);if(cham){puff(X,by+60,v,{r:330,c:'#cbb8d8',dur:1.1,n:12});shock(X,by+50,v,{r:260,dur:.5,w:16})}
     // nhát ném thử: viên đá bay thẳng băng, không chậm lại
     if(t>a){const q=(t-a)*.7;for(let i=0;i<3;i++){const x=-200+(q-i*.22)*2700;if(x>-200&&x<2200){mo(.8,()=>poly([[x,420+i*70-12],[x,420+i*70+12],[x-420,420+i*70]],hgrad(x-420,x,'#ffffff00','#ffe9a0')));rock(x,420+i*70,34,{seed:i+4,c:'#b9a4c6',rot:t*4})}}}
     done();vignette(.34)}
  else if(t<c){const u=t-b;bg('#070a2c','#1c2068');stars({n:90,seed:74});const k=outBack(nhip(u,.4,.75));at(960,560,-.04);glow(0,0,700,'#ff8a2e',.3);rocket(0,60,3.1,.1,{fire:.6+.2*sin(t*20),c:'#fff7e4',a:CM});done();smoke(900,1010,{n:10,h:200,w:60,c:'#8a78b6',lean:-300});matDat({hz:930,F:300,seed:4});if(k>0){at(960,540,.2,k);line(-330,-330,330,330,DO,70);line(330,-330,-330,330,DO,70);line(-330,-330,330,330,'#ff8a7a',16);done()}vignette(.35)}
  else{ // ngồi trên đường ray, vòng nam châm dựng lên tới chân trời rồi lao đi
     const u=t-c,v=t-d,go=max(0,v),qd=go*go*5.2,nhac=smooth((v-1.0)/.9),hz=lerp(560,1180,nhac);bg('#05071f','#121650',mix('#3a2a6a','#1a1650',nhac));stars({n:180,seed:75,dy:nhac*500});mt(960,lerp(330,420,nhac),110+30*nhac,{ria:0});const [sx,sy]=shake(min(9,go*7)*(1-nhac));camera(960+sx,540+sy,1);
     matDat({hz,dz:qd,seed:13,F:480,c:['#a08cb6','#4a3a78'],n:40});if(nhac<1)mo(1-nhac,()=>{const F=480,X=x=>x;for(const d2 of[-1,1]){poly([[960+d2*4,hz+20],[960+d2*9,hz+20],[960+d2*330,1200],[960+d2*250,1200]],THEP);poly([[960+d2*4,hz+20],[960+d2*6,hz+20],[960+d2*272,1200],[960+d2*250,1200]],'#f2f6ff')}
        const L=7,N=9;for(let i=N;i>=0;i--){const z=.55+((i*L/N-qd*1.6)%L+L)%L,e=outBack(nhip(u,.1+z*.13,.35+z*.13));if(e<=0)continue;const y=hz+F*.98/z,w=300/z;box(960-w,y-9/z,w*2,24/z,'#3a2f66',4);const R=330/z*e;g.beginPath();g.arc(960,y,R,PI,TAU);pen('#7a3a08',58/z);g.beginPath();g.arc(960,y,R,PI,TAU);pen(CM,46/z);g.beginPath();g.arc(960,y,R+12/z,PI*1.08,PI*1.6);pen('#ffd0a0',9/z);if(frac(t*2-i*.17)<.35)for(let j=0;j<7;j++){const a=PI+PI*(j+.5)/7;dot(960+cos(a)*R,y+sin(a)*R,12/z,'#fffbe0')}}});
     // khối kim loại phóng vọt qua đầu
     for(let i=0;i<5;i++){const q=v*.9-i*.32+.25;if(q>0&&q<1.7){const z=.4+q*q*5,x=960,y=lerp(hz+300/z,430-i*30,smooth(q/1.4)),k=2.3/z;at(x,y,.0,k);glow(0,0,150,'#ffd24a',.6);poly([[-74,-16],[-46,-60],[46,-60],[74,-16],[74,52],[-74,52]],THEP);poly([[-74,-16],[-46,-60],[46,-60],[74,-16]],'#eef4ff');box(-20,-60,40,112,VG);done()}}
     if(v>.1)speedLines({n:26,a:.22*(1-nhac),sp:2.2,ang:PI/2,c:'#dfe8ff'});done();vignette(.4)}},
'mot-ky'(s){const b=s.at('takes about')-.15,m=s.at('twenty')-.15,c=s.at('to a boil')-.05,d=s.at("That's cheap")-.15,t=s.t;
  const thoi=(x,y,k,r=0,o={})=>{at(x,y,r,k);poly([[-130,-30],[-92,-92],[92,-92],[130,-30],[130,70],[-130,70]],'#8fa3cf');poly([[-130,-30],[-92,-92],[92,-92],[130,-30]],'#eef4ff');poly([[92,-92],[130,-30],[130,70],[100,70],[84,-30]],THEP2);text(-8,22,'1 kg',58,{c:MUC,w:900,qa:!o.im});eyes(-6,-60,14,{gap:3,look:o.look||[0,-.8],mood:o.mood||.5,iris:MUC});done()};
  if(t<b){ // thỏi kim loại nhảy lên lại bị kéo về
     const u=t*1.05,n=floor(u/.95),q=frac(u/.95),h=4*q*(1-q)*(150+n*80);vuTru({c:['#0b1040','#2a1f6a','#5a3a8a'],seed:76,am:.4,ax:1600,ay:200});mt(1650,170,150,{});camera(960,560,1.12-.06*t/b);saoThuy(960,1610,980,{mat:0,ang:-1.2});for(let i=0;i<5;i++)mo(.5*(q<.5?1-q*2:0),()=>box(760+i*100,560-h*.5+i%2*20,8,110,'#ffffff',4));mo(.5,()=>oval(960,656,150*(1-h/700),20,'#2a1f5088'));if(q<.2)puff(960,660,q*.95,{r:200,c:'#cbb8d8',dur:.5,n:7});thoi(960,590-h,1.35,.05*sin(t*5),{look:[0,-.9]});for(let i=0;i<4;i++)mui(620+(i%2)*120+(i>1?560:0),400+60*(i%2)+30*sin(t*4+i),PI/2,90,'#b9a4d6',18);done();vignette(.34)}
  else if(t<d){ // nồi hai mươi bảy lít sôi, hơi nước bắn thỏi kim loại đi
     const u=t-b,soi=smooth((t-m)/(c-m)),ban=t-c-.2;bg('#0f1a5c','#3a2a86','#c4567a');stars({n:80,seed:77});const [sx,sy]=ban>0?shake(20*exp(-ban*3)):shake(soi*4);camera(lerp(900,1010,smooth(u/3))+sx,540+sy,1.02);matDat({hz:820,F:300,seed:21});
     // bếp + nồi
     box(330,880,560,50,MUC,12);for(let i=0;i<5;i++)flame(420+i*95,890,.62+.3*soi+.06*sin(t*12+i),{seed:i*2});at(610,800+(soi>.6?3*sin(t*40):0));path('M-290-400H290V-60Q290 0 230 0H-230Q-290 0-290-60Z',CB);path('M150-400H290V-60Q290 0 230 0H110Q150-40 150-100Z',CB2);box(-250,-360,40,290,'#7fa8ff',20);box(-330,-300,50,90,CB2,14);box(280,-300,50,90,CB2,14);box(-310,-430,620,46,'#4f7df0',14);const nap=soi>.3?abs(sin(t*21))*26*soi:0;at(0,-430-nap,.03*sin(t*17)*soi);path('M-300 0Q-280-84 0-90Q280-84 300 0Z',DO);box(-34,-122,68,36,MUC,12);done();if(soi>.2)for(let i=0;i<6;i++){const q=frac(t*1.5+i/6);mo((1-q)*soi,()=>dot((i%2?1:-1)*(300+q*120),-430-q*90,24+q*30,'#ffffff'))}tag(0,-210,'27 L',{p:s.on('twenty',.4,.15),size:140,b:KEM,c:MUC,r:-.03});done();
     // ống hơi và nòng phóng
     g.beginPath();g.moveTo(890,520);g.bezierCurveTo(1010,520,1010,860,1180,850);pen('#5a68a0',58);g.beginPath();g.moveTo(890,520);g.bezierCurveTo(1010,520,1010,860,1180,850);pen(THEP,40);if(soi>.3)for(let i=0;i<4;i++){const q=frac(t*1.8+i/4);dot(lerp(890,1180,q),lerp(520,850,smooth(q)),17,'#ffffffcc')}
     at(1300,860,-.95);box(-130,-95,460,190,'#26306e',26);box(-130,-95,460,60,'#4a5ab0',26);box(300,-112,60,224,CM,14);done();dot(1300,870,78,MUC);dot(1300,870,34,VG);
     if(ban<0)thoi(1498,592,.8,-.95+PI/2,{look:[.5,-.8],mood:1});else{const q=ban*1500;for(let i=0;i<9;i++)mo(.8*max(0,1-ban*.7),()=>dot(1520+i*46*min(1,ban*3),570-i*62*min(1,ban*3),60-i*4+30*ban,'#ffffff'));thoi(1498+q*.58,592-q*.81,.8,-.4+ban*3,{im:1})}
     done();vignette(.3)}
  else{ // bay thoát khỏi hành tinh
     const u=t-d;vuTru({c:['#0b1a66','#3a2a8a','#ff8a4a'],seed:78,am:.6,ax:300,ay:900,dx:u*400,dy:-u*200});saoThuy(lerp(380,240,smooth(u)),lerp(860,980,smooth(u)),lerp(430,330,smooth(u)),{look:[.8,-.8],mood:.6,smile:.1,open:.3});for(let i=0;i<3;i++)poly([[1190,400+i*14],[1190,520-i*14],[420+i*150,860-i*30]],['#ffffff22','#ffe9a044','#ffffff66'][i]);thoi(1260,430,1.75,.25+.1*sin(u*3),{look:[.6,-.3],mood:-.4});for(let i=0;i<8;i++)spark(1000+rand(i)*800,120+rand(i+3)*700,18+12*sin(t*4+i),'#fff3b0');speedLines({n:18,a:.25,sp:1.8,ang:-.55});vignette(.3)}},
'ca-hanh-tinh'(s){const a=s.at('So I priced')-.15,b=s.at('Every rock')-.15,c=s.at('lifted off')-.1,t=s.t;
  // mỏ xoắn ốc: các bậc thang tròn khoét vào hành tinh
  const mo_=(x,y,r,p)=>{for(let i=0;i<8*p;i++){const k=1-i*.115;oval(x,y+i*r*.05,r*k*1.03,r*.42*k*1.03,'#d8c8d4');oval(x,y+i*r*.05+3,r*k,r*.42*k,i%2?'#76659a':'#8c7aa8');}if(p>=1)oval(x,y+8*r*.05,r*.1,r*.045,'#ff9a4a')};
  const dong=(x,y,u,v,n,sp,r0)=>{for(let i=0;i<n;i++){const q=frac(rand(i)+t*sp),p=quad([x,y],[lerp(x,u,.3),lerp(y,v,.8)],[u,v],q),w=(60*q+14)*(rand(i+5)-.5)*2;rock(p[0]+w,p[1]+w*.6,r0*(.5+rand(i+9))*(1-.4*q),{seed:i%7,c:['#a493b8','#8a78a6','#c99468','#9fb0cf'][i%4],rot:t+i})}};
  if(t<b){const k=smooth((t-a)/1.6),z=lerp(1.35,1,smooth(t/a));vuTru({seed:81,am:.55,ax:200,ay:120,dx:t*14});camera(lerp(960,960,k),lerp(640,540,k),z);mt(170,120,190,{});const R=430,X=900,Y=690;for(let i=0;i<4;i++){g.save();g.translate(1500,210);g.rotate(-.5);g.beginPath();g.ellipse(0,0,520+i*36,120+i*12,0,0,TAU);pen(['#c99468','#9fb0cf','#a493b8','#ffd9a0'][i]+'66',12);g.restore()}
     saoThuy(X,Y,R,{ang:-2.4,look:[.2,-.95],mood:1,smile:-.2,open:.25});clip(()=>g.arc(X,Y,R,0,TAU),()=>mo_(X+60,Y-R*.68,R*.52,clamp(.35+k*.8)));dong(X+60,Y-R*.66,1640,120,46,.32,26);dong(X+40,Y-R*.66,1250,60,26,.36,20);
     for(let i=0;i<4;i++){const a2=-1.9+i*.5+(i>1?.5:0);at(X+cos(a2)*R,Y+sin(a2)*R,a2+PI/2,.5);line(-40,0,-10,-190,CM,18);line(40,0,-10,-190,'#d9560f',18);line(-10,-190,170*(i>1?-1:1),-230,VG,16);line(170*(i>1?-1:1),-230,170*(i>1?-1:1),-130+40*sin(t*3+i),MUC,6);done()}done();vignette(.32)}
  else if(t<c){ // sát mặt đất: từng tảng đá nhổ lên
     const u=t-b;bg('#0a0d38','#3a2a7a','#c4567a');stars({n:80,seed:82});glow(1500,200,700,'#ffb52e',.55);mt(1560,190,130,{ria:0});camera(960,540,1.08);matDat({hz:690,seed:31,F:360});for(let L=0;L<3;L++)for(let i=0;i<5;i++){const j=L*5+i,w0=u*.5-.32*frac(j*.37)+(L<2?0:.1),q=w0<0?0:smooth(frac(w0)),x=(i+.5+.4*(rand(j)-.5))*430-60,y0=[760,880,1050][L],r=[70,120,200][L]*(.75+.4*rand(j+3)),y=y0-q*q*(700+200*L);if(q>0)oval(x,y0+r*.4,r*1.1,r*.3,'#3a2f66');rock(x,y-r*.2,r,{seed:j%8+1,c:['#a493b8','#8a78a6','#b98a78'][j%3],rot:q*(j%2?.7:-.7)});if(q>.02)for(let m=0;m<4;m++){const w=frac(t*1.4+m*.27+rand(j));mo(1-w,()=>dot(x+(rand(m+j)-.5)*r,y+r*.7+w*160,r*.09,'#cbb8d8'))}}done();vignette(.35)}
  else{const u=t-c,k=smooth(u/2.4),R=lerp(330,110,k);vuTru({seed:83,am:.6,ax:300,ay:200});mt(260,200,210,{});at(760,600);for(let i=0;i<240;i++){const a=rand(i)*TAU+t*.12,r=lerp(260,360+640*rand(i+2),k),z=sin(a);if(z>0)continue;rock(cos(a)*r,z*r*.3,(5+15*rand(i+7))*(.5+k),{seed:i%5,c:i%3?'#a493b8':'#c99468'})}saoThuy(0,0,R,{ang:-2.4,look:[0,.95],mood:1,smile:-.5,open:.2+.2*k});for(let i=0;i<7*k;i++){const a=i*2.3+.6;oval(cos(a)*R*.86,sin(a)*R*.86,R*.26,R*.2,'#241f5a',a)}for(let i=0;i<240;i++){const a=rand(i)*TAU+t*.12,r=lerp(260,360+640*rand(i+2),k),z=sin(a);if(z<=0)continue;rock(cos(a)*r,z*r*.3,(6+17*rand(i+7))*(.5+k),{seed:i%5,c:i%3?'#b9a8c9':'#c99468'})}done();vignette(.34)}},
'ba-ti-nam'(s){const a=s.at('taking Mercury')-.1,b=s.at('would need')-.1,n=s.at('three billion')-.15,t=s.t,k=smooth((t-b)/(s.d-b-.1));
  // máy xúc tí hon cắm điện từ Trái Đất, gãi mãi vào Sao Thủy
  const R=520,X=1330,Y=800,z=t<a?lerp(1,1.04,t/a):lerp(1.04,1,smooth((t-a)/.5));vuTru({c:[mix('#0b1a66','#1a0f4a',k),mix('#143a9e','#5a2a7a',k),mix('#1d56c4','#c4562f',k)],seed:85,dx:t*20+k*3000,am:.3+.4*k,ax:1750,ay:120});const zz=smooth((t-a+.35)/1.1);camera(lerp(1130,960,zz),lerp(330,540,zz),lerp(2.5,z,zz));mt(1760,130,lerp(130,190,k),{});
  const ngay=k*46;earth(330,330,lerp(200,190,k),{spin:.1+t*.03+k*9,land:mix('#45c46a','#c9a05a',k)});if(t>b)for(let i=0;i<3;i++){const a2=ngay*2+i*2.1;dot(330+cos(a2)*290,330+sin(a2)*100,9,'#dfe8f7')}
  day([[330,520],[350,760],[700,980],[930,620],[1040,420],[1180,330]],MUC,26,'#5a6ad0');for(let i=0;i<9;i++){const q=frac(t*.6+i/9),P=[[330,520],[420,850],[760,860],[960,560],[1180,330]],j=min(3,floor(q*4)),f=q*4-j;dot(lerp(P[j][0],P[j+1][0],f),lerp(P[j][1],P[j+1][1],f),0,'#fffbe0')}
  saoThuy(X,Y,R,{ang:-2.4,look:[-.35,-.95],mood:lerp(.2,-.3,k),smile:.1,ngu:k>.72,open:0});
  // vết đào: chỉ một hố nhỏ, dù trời đất đã đổi
  const w=lerp(.05,.14,k),pa=-1.72;clip(()=>g.arc(X,Y,R+4,0,TAU),()=>{oval(X+cos(pa)*R,Y+sin(pa)*R,R*w*1.25,R*w,'#1d1a4e');oval(X+cos(pa)*R,Y+sin(pa)*R-8,R*w,R*w*.7,'#3a2f66')});
  const xu=t*(t<b?1:3.2);at(X+cos(pa+.02)*R+90,Y+sin(pa+.02)*R+4,pa+PI/2+.12);if(k>.3)for(let i=0;i<7;i++)oval(-60+i*20,-8,16*(k-.3)*1.6,12*(k-.3)*1.6,i%2?'#3f9a5a':'#6fcf7a');thoMay(0,0,.62,{dir:-1,tay:[150+20*sin(xu*5),-10+60*abs(sin(xu*5))],c:mix(VG,'#a86a3a',k),mood:lerp(-.2,.9,k),smile:lerp(.5,-.4,k),lo:1,tat:k>.85});for(let i=0;i<4;i++){const q=frac(xu*.8+i/4);mo(1-q,()=>rock(-90-q*130,-60-120*sin(q*PI),9,{seed:i,c:'#a493b8'}))}done();
  // mạng nhện và rêu phủ dây
  if(k>.4)for(let i=0;i<8;i++){const p=quad([350,720],[620,1040],[960,560],i/8);oval(p[0],p[1]-10,24*(k-.4)*1.6,13*(k-.4)*1.6,i%2?'#3f9a5a':'#6fcf7a')}
  done();tag(620,900,'3,000,000,000 years',{p:nhip(t,n,n+.4),size:84,b:MUC,c:VG,r:-.02});vignette(.32)},
'bay-muoi-tam-phut'(s){const a=s.at('With all the power')+.5,b=s.at('it would need')-.15,n=s.at('seventy')-.2,t=s.t,[sx,sy]=shake(t>.7&&t<n+.6?9:2);
  if(t<b){const k=smooth(t/b);vuTru({c:['#2a0f4a','#8a2f3a','#ff8a2e'],seed:87,am:.8,ax:500,ay:540});camera(960+sx,540+sy,1.08-.08*k);
     // mọi tia nắng bị bẻ cong gom về một chùm
     const X=560,Y=540;for(let i=0;i<22;i++){const a2=.5+(i/22)*(TAU-1),r=520-170*sin(i*3)**2,q=outCubic(nhip(t,.1+.02*i,.8+.02*i));g.beginPath();g.moveTo(X+cos(a2)*300,Y+sin(a2)*300);g.bezierCurveTo(X+cos(a2)*r,Y+sin(a2)*r,X+300,Y+sin(a2)*r*1.0,lerp(X+320,1420,q),lerp(Y+sin(a2)*r*.8,Y,q));pen(i%2?'#ffe79a88':'#ffc52e77',14)}
     const w=smooth((t-.7)/.5);if(w>0){poly([[900,Y-70*w],[1300,Y-34*w],[1300,Y+34*w],[900,Y+70*w]],'#ffb52e');poly([[900,Y-40*w],[1300,Y-20*w],[1300,Y+20*w],[900,Y+40*w]],'#fffbe0')}mt(X,Y,300,{mat:1,look:[.9,0],mood:-1,smile:-.2,open:.3});
     saoThuy(1560,540,250,{ang:PI,look:[-1,0],mood:1,smile:-.5,open:.7});if(w>0){glow(1320,540,330*w,'#fff3b0',.95);for(let i=0;i<22;i++){const q=frac(t*2+rand(i)),a2=PI+(rand(i+4)-.5)*2.2;dot(1320+cos(a2)*q*420,540+sin(a2)*q*420,15*(1-q),i%2?'#ffc52e':'#fffbe0')}}done();vignette(.32,'#2a0f2a')}
  else{ // tan như viên sủi
     const u=t-b,k=outCubic(u/2.3),X=1120,Y=560;vuTru({c:['#1a1f6a','#6a3a8a','#ff9a4a'],seed:88,am:.7,ax:100,ay:540});camera(960+sx*.6,540+sy*.6,1.1-.1*k);mt(-120,540,420,{});mo(1-smooth((t-n-.4)/.4),()=>{for(const [w,c] of[[120,'#ffb52e88'],[70,'#ffe79a'],[34,'#ffffff']])poly([[250,Y-w],[X,Y-w*.7],[X,Y+w*.7],[250,Y+w]],c)});
     for(let i=0;i<9;i++)glow(X+cos(i*.7)*k*420,Y+sin(i*.7)*k*260,280+260*k,i%2?'#ffb08a':'#d8b8e8',.34);if(k<.8){const p=blobPts(X,Y,330*(1-k*.75),{n:22,amp:.06+.22*k,seed:4,sp:3});smoothPts(p);fill('#a493b8');clip(()=>smoothPts(p),()=>{dot(X-70,Y-60,250*(1-k*.6),'#c4b2d2');for(let i=0;i<12;i++)oval(X+(rand(i)-.5)*520,Y+(rand(i+4)-.5)*520,40,30,'#76659a');glow(X-300,Y,330,'#fff3b0',.9)});if(k<.55){eyes(X+20,Y-20,40*(1-k*.6),{gap:3,look:[-.9,0],mood:1,iris:'#2a1f50'});mouth(X+20,Y+70*(1-k*.6),70,{open:.8,smile:-.3,c:'#3d2f66'})}}
     for(let i=0;i<150;i++){const q=frac(rand(i)+u*.55),a2=rand(i+3)*TAU,r=(200+720*q)*(.4+.6*k),x=X+cos(a2)*r*1.25,y=Y+sin(a2)*r*.8;mo(1-q,()=>i%3?dot(x,y,(5+16*rand(i+8))*(1-.4*q),['#ffffff','#ffd9b8','#c4b2d2'][i%3]):rock(x,y,20*rand(i+2)+8,{seed:i%6,c:'#a493b8',rot:t+i}))}
     done();const e=outBack(nhip(t,n-.1,n+.3)),rg=t>n+.55?12*sin(t*60)*exp(-(t-n-.55)*1.2):0;if(e>0)trong(420+rg,810,rg*.006,e,()=>{softShadow(10,190,210,26,.4);for(const d of[-1,1]){at(d*110,-190,d*.5);oval(0,0,64,46,VG2);done()}dot(0,0,200,DO);dot(-6,-8,184,'#ff6a4a');dot(0,0,150,KEM);for(let i=0;i<12;i++){const q=i/12*TAU;line(cos(q)*128,sin(q)*128,cos(q)*144,sin(q)*144,MUC,8)}text(0,6,'78 min',62,{c:MUC,w:900});for(const d of[-1,1])line(d*110,170,d*140,215,MUC,24)});vignette(.3,'#2a0f3a')}},
'can-bay-de-xay-bay'(s){const b=s.at('To build')-.2,c=s.at('you need the swarm')-.15,t=s.t;
  if(t<b){ // chủ thầu cầm phích điện, lần theo sợi dây
     const k=smooth(t/b),px=lerp(0,380,k);bg('#0a0d38','#3a2a7a','#ff9a5a');stars({n:70,seed:91});at(-px*.2,0);mt(1500,330,150,{ria:0});done();matDat({hz:620,seed:33,dx:px*1.4,F:420});at(-px,0);thoMay(1690,890,1.5,{dir:-1,tat:1,tay:[120,-20],mood:.5,smile:-.2});day([[1610,860],[1400,960],[1180,1010],[960,960],[760,1000],[700,780]],MUC,24,'#5a6ad0');sen(420,1000,1.75,{look:[lerp(.2,1,k),.4],mood:.7,smile:-.2,tay:[250,-190],giua:[170,20],cam:()=>phich(20,0,-.2,1.1)});done();vignette(.3)}
  else{ // nhìn từ trên: máy đào → lò đúc → khung tấm → dây điện → máy đào. Vòng kín, không ai có điện
     const u=t-b,q=t-c;bg('#8d7ba6','#6a5890');for(let i=0;i<26;i++){const x=rand(i)*2100-90,y=rand(i+5)*1200-60,r=30+90*rand(i+9);oval(x,y,r*1.08,r,'#c9b8d0');oval(x+4,y+5,r*.96,r*.88,'#5f4f86')}camera(960,540,lerp(1.2,.98,outCubic(u/1)),.05*sin(u*.6));const X=960,Y=545,R=350;ring(X,Y,R+14,'#2a1f5066',60);ring(X,Y,R,MUC,30);ring(X,Y-5,R,'#5a6ad0',8);for(let i=0;i<6;i++){const a=i/6*TAU+t*.5,r=R;at(X+cos(a)*r,Y+sin(a)*r,a+PI/2);poly([[-26,-34],[34,0],[-26,34]],CM);done()}
     const mang=(a,f)=>{const x=X+cos(a)*R,y=Y+sin(a)*R;softShadow(x+10,y+20,200,180,.45);at(x,y);f();done()};
     mang(-PI/2,()=>{tam(0,0,190,{ng:.92,sang:.05,mau:0,chan:0,xoay:.3});g.save();g.setLineDash([22,16]);const p=Array.from({length:6},(_,i)=>[cos(i/6*TAU+.3)*190,sin(i/6*TAU+.3)*175]);poly(p,'#ffffff',8,true);g.restore()});
     mang(PI*.17,()=>{box(-130,-110,260,220,DO,24);box(-130,-110,260,60,'#ff7a5a',24);dot(0,20,72,MUC);dot(0,20,52,'#2a2f66');for(let i=0;i<3;i++)box(-90+i*70,-92,40,24,MUC,8);eyes(0,10,20,{gap:2.6,lid:.5,lidc:'#1a1f50',iris:MUC,look:[-.4,-.5]})});
     mang(PI*.83,()=>{box(-120,-150,60,300,MUC,24);box(60,-150,60,300,MUC,24);box(-84,-110,168,220,VG,26);box(-84,-110,168,70,'#ffe28a',26);box(-22,-250,44,170,THEP2,14);path('M-70-300H70L50-220H-50Z',CM);eyes(0,20,22,{gap:2.6,lid:.5,lidc:VG2,iris:MUC,look:[.4,-.5]})});
     // ốc sên chạy vòng vòng theo dây, chóng mặt
     const a=-PI*.2+u*2.6+max(0,q)*1.4;at(X+cos(a)*120,Y+sin(a)*120,a+PI/2);sen(0,40,.6,{look:[cos(t*11),sin(t*11)],mood:1,smile:-.4,lid:0,quay:-t*3,bo:3});done();for(let i=0;i<4;i++){const w=t*5+i*PI/2;spark(X+cos(a)*150+cos(w)*110,Y+sin(a)*150-70+sin(w)*40,20,VG)}
     done();vignette(.3,'#241a50')}}
});

// ==== src/50-nhan-doi.js
// ===== CHƯƠNG 5: NHÂN ĐÔI =====
KZ.enter({'mot-tam':{type:'wipe',dir:'up',len:.6},'nam-muoi-lam':{type:'push',dir:'down',len:.55},'chan-lam':{type:'wipe',dir:'left',len:.55},'lan-cuoi':{type:'cut'},'ba-mot-nam':{type:'wipe',dir:'left',len:.55},'mong-nhu-xu':{type:'zoom',len:.6,x:960,y:540}});
// hai chiếc ghế xếp trước Mặt Trời: dùng chung cho chan-lam và lan-cuoi
function gheXep(x,y,s,c,r=0){at(x,y,r,s);line(-90,0,70,-150,'#8a5a3a',13);line(90,0,-70,-150,'#8a5a3a',13);line(70,-150,130,-290,'#8a5a3a',13);path('M-84-150Q-10-96 78-146L138-292Q84-270 60-216Q0-170-84-150Z',c);for(let i=0;i<3;i++)curve(-60+i*44,-146+[0,8,2][i],10+i*36,-176-i*10,34+i*32,-216-i*22,'#ffffff55',11);done()}
KZ.film({
'mot-tam'(s){const b=s.at('Its power')-.15,c=s.at('for a second')-.15,x0=s.at('sitting on')-.35,t=s.t;
  if(t<x0){ // từ dưới đất ngước lên: tấm hứng mở ra như hoa
     const k=smooth(t/x0);bg('#0a0d38','#3a2a7a','#ff9a5a');stars({n:130,seed:100});glow(1500,260,800,'#ffb52e',.5);mt(1540,240,170,{ria:0});camera(960,lerp(660,500,k),lerp(1.15,1,k));matDat({hz:960,seed:44,F:220});const X=820,Y=1010,p=nhip(t,.15,x0-.5),m=outBack(nhip(p,.35,1));line(X-20,Y,X,Y-420*min(1,p*2.4),THEP2,60);line(X-32,Y,X-12,Y-420*min(1,p*2.4),'#e8f0ff',12);
     // sáu cánh xếp lại rồi xòe ra
     at(X,Y-440*min(1,p*2.4),.1);for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*lerp(.1,TAU/6,m),L=lerp(380,470,m),w=lerp(.12,.5,m);const q=(r,d)=>[cos(a+d)*r,sin(a+d)*r*lerp(1,.62,m)];poly([[0,0],q(L*.94,-w),q(L,0),q(L*.94,w)],i%2?'#ffd35a':'#ffb52e');poly([[0,0],q(L,0),q(L*.94,w)],i%2?'#ffe79a':'#ffc93d');line(0,0,...q(L,0),'#fff6c8',7);poly([[0,0],q(L*.94,-w),q(L,0),q(L*.94,w)],CM,8,true)}dot(0,0,54,CM);dot(-6,-8,34,KEM);done();if(m>.9)for(let i=0;i<5;i++)spark(X-340+i*170,Y-640+90*(i%2),34*sin(clamp((t-x0+.6)/.6)*PI),'#ffffff');done();vignette(.32);return}
  if(t<b){ // từ quỹ đạo: cả hành tinh, một chấm vàng
     const u=t-x0,k=smooth(u/(b-x0));vuTru({seed:103,am:.6,ax:1700,ay:150,dx:u*20});mt(1770,140,190,{});camera(960,540,lerp(1.5,1,outCubic(u/1.1)),-.05*k);saoThuy(860,760,620,{look:[.25,-1],mood:.4,smile:.4});const X=960,Y=330;glow(X,Y,60+14*sin(t*5),'#ffe79a',.9);tam(X,Y,15,{ng:.6,mau:1,sang:1,chan:0});for(let i=0;i<2;i++){const q=frac(u*.9+i*.5);mo(1-q,()=>ring(X,Y,24+q*110,'#fff3b0',7))}done();vignette(.34);return}
  const dx=lerp(0,240,smooth((t-b)/2)),n=1,z=lerp(1.2,1.02,smooth((t-b)/1.2));
  bg('#0a0d38','#3a2a7a','#ff9a5a');stars({n:110,seed:101});at(-dx*.15,0);mt(1500,300,150,{ria:0});done();for(let i=0;i<4;i++)poly([[1500-dx*.15,300],[620+i*40,1100],[500+i*40-120,1100]],'#ffe79a0c');camera(960,lerp(620,540,smooth((t-b)/1.2)),z);matDat({hz:640,seed:41,dx:dx*.6,F:440,c:['#a48fb8','#4a3a78']});
  at(-dx,0);const X=760,Y=900,p=outCubic(n);tamDat(X,Y,1.75,p,{ng:.12,sang:.85});if(n>.95)for(let i=0;i<4;i++)spark(X-190+i*130,Y-330-20*(i%2),24+14*sin(t*5+i),'#ffffff');
  // nắng rơi vào tấm, điện chạy ra dây
  if(t>1.2)for(let i=0;i<7;i++){const q=frac(t*.9+i/7);mo(sin(q*PI),()=>dot(lerp(1500,X+150*(rand(i)-.5)*2,q),lerp(330,Y-320,q),11,'#fff3b0'))}
  const cd=[[X+30,Y-20],[X+150,Y+70],[X+330,Y+80],[X+430,Y-40]];if(t>b-.4){day(cd,MUC,16,'#5a6ad0');for(let i=0;i<4;i++){const q=frac(t*1.4+i/4),p2=quad(cd[0],[X+240,Y+130],cd[3],q);dot(p2[0],p2[1]-4,10,'#fffbe0')}
    const e=outBack(nhip(t,b-.4,b)),dao=t<c;const xx=X+500+(dao?0:60*smooth((t-c)/.5));thoMay(xx,Y,1.25*e,{tay:dao?[130+20*sin(t*7),-20+50*abs(sin(t*7))]:[lerp(130,175,nhip(t,c,c+.4)),lerp(-20,-120,nhip(t,c,c+.4))],mood:-.2,look:[.8,.4]});
    if(dao)for(let i=0;i<6;i++){const q=frac(t*1.7+i/6);mo(1-q,()=>rock(xx+190+90*q*(rand(i)*2-1),Y-20-150*sin(q*PI),17,{seed:i,c:i%2?'#c99468':'#9fb0cf',rot:t*5}))}oval(xx+190,Y+12,90,20,'#3a2f66')}
  if(t>c){const q=nhip(t,c,s.d-.3);tamDat(X+900,Y,1.75,q,{ng:.12,sang:.85});if(q>=1)shock(X+900,Y-300,t-s.d+.3,{r:300,dur:.6,w:18})}
  done();done();vignette(.3)},
'hai-bon-tam'(s){const T4=s.at('Two make')-.1,T8=s.at('Four make')-.1,T16=s.at('Every new')-.1,t=s.t;
  // nhìn thẳng từ trên xuống, mỗi nhịp gấp đôi thì máy lùi một nấc
  const moc=[-1,T4+.35,T8+.35,T16,T16+.55,T16+1.05,T16+1.5,T16+1.9,T16+2.25,T16+2.6,T16+2.9,T16+3.2];let k=0;while(k<moc.length-1&&t>=moc[k+1])k++;const f=k?outCubic(nhip(t,moc[k],moc[k]+.4)):1,lv=k+f,N=pow(2,k+1),N0=pow(2,k),z=1.5*pow(2,-(lv-1)*.4);
  bg('#8d7ba6','#75639a');camera(960,540,1);for(let L=0;L<5;L++){const zz=z*pow(3,L);if(zz<.12||zz>3.4)continue;mo(L?clamp(1.6-zz*.45):1,()=>{for(let i=0;i<34;i++){const x=(rand(i+L*50)-.5)*3400/pow(3,L)*2.2,y=(rand(i+L*50+7)-.5)*2000/pow(3,L)*2.2,r=(40+110*rand(i+L*9))*(L?.7/pow(2.2,L):1);const X=960+x*zz,Y=540+y*zz;if(X<-300||X>2220||Y<-300||Y>1380)continue;oval(X,Y,r*zz*1.08,r*zz,'#c9b8d0');oval(X+3,Y+4,r*zz*.95,r*zz*.86,'#5f4f86')}})}
  // xếp tấm theo xoắn hoa hướng dương: gọi trước cú lật
  const D=205*z,ve=min(N,2048);for(let i=ve-1;i>=0;i--){const e=i<N0?1:outBack(clamp(f*1.35-.35*rand(i)));if(e<=0)continue;const r=sqrt(i+.35)*D*.98,a=i*2.39996,x=960+cos(a)*r,y=540+sin(a)*r;if(x<-120||x>2040||y<-120||y>1200)continue;const R=D*.86*e;if(R>18){if(R>34)oval(x+R*.12,y+R*.16,R,R*.9,'#2a1f5055');tam(x,y,R,{ng:.94,rot:a,mau:1,sang:i<N0?.45:.95,chan:0})}else dot(x,y,max(1.6,R*.8),i%2?'#ffd35a':'#ffb52e')}
  if(k<4)for(let i=0;i<N;i++){const r=sqrt(i+.35)*D*.98,a=i*2.39996,x=960+cos(a)*r,y=540+sin(a)*r;at(x+cos(a+1.2)*D*1.05,y+sin(a+1.2)*D*1.05,a+t*2,D/205*.55);box(-60,-46,120,92,MUC,18);box(-46,-36,92,72,VG,14);line(0,0,90,0,THEP2,18);dot(90,0,16,CM);done()}
  if(k&&f<1)mo(1-f,()=>ring(960,540,sqrt(N0)*D*(.6+f),'#ffffff',18));done();vignette(.28,'#241a50')},
'nam-muoi-lam'(s){const a=s.at('to all the light')-.1,b=s.at('you only need')-.1,c=s.at('fifty')-.2,t=s.t;
  // thước dựng từ mặt đất lên tới Mặt Trời; máy leo theo, mỗi vạch là một lần gấp đôi
  const p=smooth(nhip(t,.5,c+.35)),n=min(55,floor(p*55.99)),H0=9200,cy=lerp(560,-H0+640,p),v=abs(sin(p*PI));bg(mix('#3a2a7a','#1d56c4',p),mix('#ff9a5a','#143a9e',min(1,p*2.4)));stars({n:150,seed:111,dy:-cy*.35,a:.4+.6*p});
  camera(960,cy,1);if(cy>-900){at(0,0);mt(1560,250,120,{ria:0});matDat({hz:640,seed:47,F:400});done()}
  glow(960,-H0,1500,'#ffb52e',.7);mt(960,-H0,430,{mat:1,look:[0,.8],smile:.7,mood:.2});
  // tấm hứng hai bên: càng lên càng đông, càng nhỏ
  for(let i=0;i<=55;i++){const y=760-i*(H0-60)/55-0;if(y<cy-760||y>cy+760||i>n+10)continue;const e=clamp(p*55.99-i+.6+9*smooth(p*5));if(e<=0)continue;const m=min(46,1+floor(i*i*.045+i*.5)),r=lerp(74,17,min(1,i/34));for(const d of[-1,1])for(let j=0;j<m;j++){const X=960+d*(150+90*rand(i*7+j)+(j/max(1,m))*760),Y=y+(rand(i*3+j*5)-.5)*150;if(i<3){tamDat(960+d*(230+j*150),850-i*12,.8,e,{sang:.8});continue}tam(X,Y,r*(.7+.6*rand(j+i))*outBack(e),{ng:.5+.3*rand(j),rot:.5*sin(i+j),xoay:j+t*.4,mau:(i+j)%3?1:0,sang:.6,chan:0})}}
  // thước
  const y0=960,y1=-H0+440;box(960-58,max(y1,cy-700),116,min(y0,cy+700)-max(y1,cy-700),'#b8740c');box(960-50,max(y1,cy-700),100,min(y0,cy+700)-max(y1,cy-700),VG);const st=(H0-60)/55/5;for(let j=floor((760-cy-700)/st);j<(760-cy+720)/st;j++){const y=760-j*st;if(y>y0||y<y1)continue;const m=j%5===0;box(910,y-3,m?100:42,m?8:5,m?DO:MUC)}if(cy<y1+900){box(890,y1-26,140,40,'#dfe8f7',8);box(1000,y1-26,30,90,THEP,6)}
  if(v>.2)for(let i=0;i<16;i++)mo(.3*v,()=>{const y=cy-540+frac(rand(i)+t*2.2)*1300-100;box(rand(i+4)*1920,y,6,260,'#ffffff',3)});done();
  const q=t-c,nay=q>0&&q<.5?1+.18*sin(q/.5*PI):1;trong(1500,880,-.03,nay,()=>{box(-172,-112,360,240,'#0a103555',30);box(-180,-120,360,240,MUC,30);ring(0,0,0,VG,1);text(0,6,String(n),190,{c:VG,w:900,qa:p>=1||n<2})});if(q>.25)burst(1500,880,q-.25,{n:22,r:420});vignette(.3)},
'chan-lam'(s){const b=s.at('After forty')-.15,c=s.at("you've covered")-.1,t=s.t,k=smooth((t-c)/.9),n=t<b?floor(lerp(1,30,nhip(t,.3,b))):floor(lerp(30,45,nhip(t,b,c)));
  vuTru({c:['#2a1f6a','#8a3a5a','#ff9a3d'],am:.9,ax:1080,ay:420,seed:113,l:.04});const z=lerp(1,2.5,k),cx=lerp(960,1190,k),cy=lerp(540,330,k);camera(cx,cy,z);mt(1080,430,370,{ria:1,mat:0});
  // đúng một vết bụi li ti lướt qua mặt Mặt Trời
  const px=lerp(860,1260,t/s.d),py=330+14*sin(t);for(let i=0;i<16;i++)dot(px+(rand(i)-.5)*36,py+(rand(i+4)-.5)*20,3.2,MUC);if(k>.3)mo((k-.3)*1.4,()=>{ring(px,py,46,'#ffffff',7);line(px+33,py+33,px+74,py+74,'#ffffff',12)});
  // nền đất, ghế xếp, hai khán giả
  path('M-200 1200V930Q500 860 1000 930Q1500 990 2200 900V1200Z','#2a1a5e');path('M-200 1200V990Q600 930 1100 1000Q1600 1040 2200 960V1200Z','#1d1248');gheXep(430,1000,1.25,CB);gheXep(760,1010,1.0,DO);at(410,912,-.1);sen(0,0,.95,{look:[.8,-.6],lid:t>b?.5:.25,smile:-.05,mood:0,bong:0,cao:.98});done();
  const ngu=smooth((t-1.6)/.8)*(1-smooth((t-b)/.3))+smooth((t-c+.4)/.5);dom(770,870,.72,{fly:0,look:[.7,-.6],glow:.45-.3*ngu,open:t>.9&&t<1.6?.9:0,shut:ngu>.5?1:0,smile:.2});if(ngu>.6)for(let i=0;i<3;i++){const q=frac(t*.5+i*.33);mo(sin(q*PI),()=>{const x=830+q*70,y=790-q*130,u=16+12*i;path(`M${x|0} ${y|0}h${u}l${-u} ${u}h${u}`,'#ffffff',6)})}
  box(1500,960,16,90,'#8a5a3a');box(560,980,60,50,KEM,8);for(let i=0;i<7;i++)dot(566+rand(i)*50,972-rand(i+3)*16,11,'#ffe79a');done();
  // bảng đếm lật số
  if(k<.6)mo(1-k*1.6,()=>trong(1620,850,.03,1,()=>{line(-90,70,-110,240,'#8a5a3a',16);line(90,70,110,240,'#8a5a3a',16);box(-160,-110,330,210,'#0a103555',22);box(-166,-116,330,210,MUC,22);for(const d of[-1,1])box(d*74-68,-94,136,166,'#26306e',12);const S=String(n).padStart(2,'0');text(0,-8,S,150,{c:VG,w:900,qa:n===45});box(-150,-14,300,5,'#0d1238')}));vignette(.32)},
'lan-cuoi'(s){const b=s.at('The very last')-.15,t=s.t,gio=smooth((t-.4)/1.2);
  // cùng góc ngồi: mảng tối nuốt Mặt Trời theo từng nhịp gấp đôi
  const N=[.004,.015,.06,.125,.25,.5],m=nhip(t,.15,b-.1)*(N.length-1),j=min(N.length-2,floor(m)),ph=t<b?lerp(N[j],N[j+1],inOut(clamp((m-j)*1.5))):lerp(.5,1,inOut(nhip(t,b+.15,b+1.5))),[sx,sy]=shake(3*gio+(t>b?7:0)),toi=smooth((ph-.3)/.7);
  vuTru({c:[mix('#2a1f6a','#070a2c',toi),mix('#8a3a5a','#1a1650',toi),mix('#ff9a3d','#3a2a7a',toi)],am:.9*(1-toi*.8),ax:1080,ay:420,seed:113,l:.04});camera(960+sx,540+sy,1.0+.03*t/s.d);const X=1080,Y=430,R=370;mt(X,Y,R,{ria:0,quang:1-toi*.75});
  // từng ô lục giác đóng lại; nửa cuối lấp trong một lần
  const Q=[];const h=46;for(let r=-9;r<=9;r++)for(let q=-9;q<=9;q++){const x=(q+(r&1)/2)*h*1.75,y=r*h*1.52;if(hypot(x,y)<R*1.13)Q.push([x,y,(x+y*.35)/R*.35+.5+.16*(rand(r*19+q)-.5)])}Q.sort((a,b)=>a[2]-b[2]);const n=Q.length*ph;Q.forEach(([x,y],i)=>{const e=clamp((n-i)/5+.0);if(e>0){const H6=k=>Array.from({length:6},(_,j)=>{const a=j/6*TAU+PI/6;return[X+x+cos(a)*h*k*outBack(e),Y+y+sin(a)*h*k*outBack(e)]});poly(H6(1.02),'#16307a');poly(H6(.9),mix('#2a4fc4','#1d3a9a',rand(i)));poly(H6(.45),'#3f6fe6');if(e<1)glow(X+x,Y+y,60,'#ffffff',.7)}});if(ph>.98)for(let i=0;i<14;i++){const a=i/14*TAU+t*.05;poly([[X+cos(a)*R*1.12,Y+sin(a)*R*1.12],[X+cos(a-.012)*1900,Y+sin(a-.012)*1900],[X+cos(a+.012)*1900,Y+sin(a+.012)*1900]],'#ffe79a55')}
  path('M-200 1200V930Q500 860 1000 930Q1500 990 2200 900V1200Z',mix('#2a1a5e','#120c38',toi));path('M-200 1200V990Q600 930 1100 1000Q1600 1040 2200 960V1200Z',mix('#1d1248','#0a0726',toi));
  // gió thổi bay ghế; chủ thầu bám thước; Đom bật dậy, bụng sáng dần
  const bay_=smooth((t-b)/1.3);gheXep(760-bay_*900,1010-bay_*520,1.0,DO,-bay_*5);gheXep(430-120*bay_,1000,1.25,CB,-.14*gio-1.2*bay_);sen(420-20*gio,lerp(925,1040,bay_),.95+.35*bay_,{rot:-.1*gio,look:[.9,-.7],mood:1,lid:0,smile:-.5,open:.4+.5*bay_,cao:1.12,lac:3});dom(800+110*bay_+30*sin(t*7),lerp(860,800,gio),.75,{look:[.7,-.7],mood:1,open:.7,smile:-.1,glow:.5+.5*toi,shut:0});
  // cả đàn tấm bay sượt qua ống kính
  for(let i=0;i<16;i++){const q=frac(rand(i)+t*(.45+.25*gio)),z2=pow(q,1.7),x=lerp(-200,X+(rand(i+3)-.5)*600,1-z2*1.15),y=lerp(1000-900*rand(i+5),Y+(rand(i+8)-.5)*500,1-z2);if(rand(i+20)<gio*1.1&&ph<.99)tam(x,y,16+170*z2,{rot:t*2+i,ng:.5,xoay:i,mau:i%2,chan:0})}
  done();speedLines({n:22,a:.25*gio*(1-smooth((t-s.d+.6)/.4)),sp:2,ang:.15});vignette(.34+.12*toi)},
'ba-mot-nam'(s){const n=s.at('thirty')-.15,b=s.at('With robots')-.15,c=s.at('I have never')-.15,t=s.t;
  const day_=(net,x0,w,hu)=>{ // dây chuyền: băng tải + ba thợ
     const C=net?'#dff4ff':MUC;if(net){g.save();g.setLineDash([22,16]);line(x0,880,x0+w,880,C,7);line(x0,940,x0+w,940,C,7);g.restore()}else{box(x0,872,w,76,MUC,16);box(x0,872,w,16,'#3a4690',8)}for(let i=0;i<w/90;i++){const x=x0+40+i*90;net?ring(x,910,20,C,5):dot(x,910,20,THEP2)}
     for(let i=0;i<5;i++){const q=frac(t*(net?.16:.1)+i/5),x=x0+q*w;if(net){at(x,800);g.save();g.setLineDash([14,9]);poly(Array.from({length:6},(_,j)=>[cos(j/6*TAU)*70,sin(j/6*TAU)*40]),C,6,true);g.restore();done()}else if(hu)tam(x,812+(i%2?-20:0),74,{ng:.5,rot:i%2?2.6:.5*sin(i*3),mau:1,sang:.4})}};
  if(t<n-.25){ // phòng học ban đêm: hai bóng người, một tấm bảng đen
     const k=smooth(t/(n-.2)),z=lerp(1,2.1,k*k);bg('#2a1a3f','#4a2a4a');camera(lerp(960,1010,k),lerp(560,430,k),z);for(let i=0;i<9;i++)box(-100+i*250,-100,130,1300,'#3a2350');box(500,130,1020,600,'#7a4a2a',12);box(524,154,972,552,'#1f3f8f');clip(()=>g.rect(524,154,972,552),()=>{luoi({a:.1,c:'#cfe8ff'});const ch='#f2f8ff';ring(1010,430,64,ch,8);for(let i=0;i<10;i++){const a=i/10*TAU;line(1010+cos(a)*80,430+sin(a)*80,1010+cos(a)*102,430+sin(a)*102,ch,7)}for(let i=0;i<26*nhip(t,.2,n-.8);i++){const a=i*2.4,r=150+70*rand(i);poly(Array.from({length:6},(_,j)=>[1010+cos(a)*r*1.5+cos(j/6*TAU)*20,430+sin(a)*r+sin(j/6*TAU)*13]),'#ffe79a',5,true)}});
     for(const d of[0,1]){const x=d?210:1700;path(`M${x-70} 620V200Q${x-70} 90 ${x} 60Q${x+70} 90 ${x+70} 200V620Z`,'#141a5a');line(x,70,x,620,'#5a3f2a',10);line(x-70,340,x+70,340,'#5a3f2a',10);for(let i=0;i<9;i++)dot(x-60+rand(i+d*9)*120,120+rand(i+4)*440,3,'#ffffff')}glow(1010,430,640,'#ffd98a',.22);
     const S='#120a24';for(const [x,d,h] of[[640,1,1],[1400,-1,.94]]){at(x,1100,0,d*1.55*h,1.55*h);path('M-120 60C-130-120-80-210 0-214C80-210 130-120 120 60Z',S);oval(4,-282,62,72,S);d>0?path('M-62-290Q-66-368 6-366Q74-362 66-300Q20-330-62-290Z','#24183f'):path('M-66-240Q-84-370 4-366Q84-364 68-240Q60-320 0-322Q-54-320-66-240Z','#24183f');limb(70,-170,170,-300-30*sin(t*6+x),95,95,-1,S,40);done();}
     box(1200,1000,700,200,'#5a3423',10);done();vignette(.45,'#120820');if(t>n-.55)dim((t-n+.55)/.3*.6,'#1f3f8f')}
  else if(t<c){ // bản kế hoạch nét đứt: mọi thứ hoàn hảo
     const z=lerp(1.3,1,smooth((t-n+.25)/1.1));bg('#1a45c2','#12318f');luoi({a:.13,x0:-320-t*30%320,w:W+900,c:'#cfe8ff'});const xx=smooth((t-b)/(c-b));camera(lerp(960,1180,xx),lerp(560,610,xx),z*lerp(1,1.5,xx));g.save();g.setLineDash([26,18]);ring(960,150,250,'#dff4ff',7,.1,PI-.1);g.restore();for(let i=0;i<3;i++){const x=330+i*630;at(x,600);const w=sin(t*4);thoMay(0,150,1.5,{net:1,tay:[90,50+34*w]});done()}day_(1,-100,2150);
     for(let i=0;i<7;i++){const q=frac(t*.16+i/7);at(lerp(1700,900,q),lerp(700,140,q));g.save();g.setLineDash([12,8]);poly(Array.from({length:6},(_,j)=>[cos(j/6*TAU)*60*(1-.5*q),sin(j/6*TAU)*34*(1-.5*q)]),'#ffe79a',6,true);g.restore();done()}
     if(t>b){const k=s.on('no mistakes',.3);if(k>0)trong(1480,400,-.12,outBack(k),()=>{ring(0,0,130,'#ffe79a',14);path('M-62 4L-14 54L72-52','#ffe79a',24)})}
     done();if(t<b+.6)tag(960,330,'31 years',{p:nhip(t,n,n+.4)*(1-nhip(t,b+.25,b+.6)),size:150,b:VG,c:MUC,r:-.03});vignette(.32,'#07124a')}
  else{ // ngoài đời: mọi thứ hỏng cùng lúc
     const u=t-c,[sx,sy]=shake(3+9*exp(-abs(u-1.5)*5));bg('#0a0d38','#4a2a7a','#ff9a5a');stars({n:80,seed:117});mt(1640,220,130,{ria:0});camera(960+sx,560+sy,1.06-.04*u/3);matDat({hz:640,seed:53,F:400});day_(0,-100,2150,1);
     // thợ 1 lắp ngược tấm, thợ 2 đuổi theo cái đầu vít, thợ 3 đổ như cây
     thoMay(330,860,1.5,{tay:[150,-200+10*sin(t*9)],mood:.6,smile:.4,look:[.7,-.5],cam:()=>tam(30,-30,120,{ng:.55,rot:PI+.2*sin(t*8),mau:1})});for(let i=0;i<5;i++){const q=frac(u*1.1+i/5);trong(560+q*160,560+q*q*420,q*7+i,1,()=>{box(-8,0,16,36,THEP2,3);poly([[-20,-10],[-10,-20],[10,-20],[20,-10],[20,4],[-20,4]],THEP)})}
     const x2=960+90*sin(u*3.4);thoMay(x2,1040,1.45,{dir:cos(u*3.4)>0?1:-1,tay:[120,40],mood:1,smile:-.4,open:.4,look:[.5,.9],c:CM});flame(x2+(cos(u*3.4)>0?-60:60),820,.6+.1*sin(t*15),{});smoke(x2,790,{n:7,h:300,w:24,c:'#4a3a6a',lean:-90});
     const nga=inCubic(nhip(u,.4,1.5));at(1560,866,nga*1.5);thoMay(0,0,1.5,{tay:[60,-230],mood:1,smile:-.5,open:nga*.8,c:NG});done();if(u>1.5)puff(1720,880,u-1.5,{r:360,c:'#cbb8d8',dur:1});for(let i=0;i<6;i++){const q=u-1.5-i*.05;if(q>0)trong(1560+(rand(i)-.3)*900*q,840-520*q*(.6+rand(i+3))+900*q*q,q*8+i,1,()=>dot(0,0,20,i%2?THEP2:MUC))}
     done();vignette(.32)}},
'mong-nhu-xu'(s){const b=s.at('Roll all')-.1,c=s.at('spread it around')-.1,d=s.at("it's one and a half")-.3,e=s.at('About like a coin')-.3,t=s.t;
  // chỗ lặng: ít vật, chuyển động chậm, không ai đứng bên cạnh
  if(t<c){const k=smooth((t-b)/(c-b+.2));bg('#0a0f3a','#141c5c');stars({n:150,seed:121,a:.8});glow(-200,540,1200,'#ff9a3d',.45);camera(960,lerp(520,540,smooth(t/b)),lerp(2.3,1.02,smooth(t/b)));const R=lerp(250,120,k);
     // Sao Thủy duỗi dần thành dải kim loại
     if(k>0){const w=2300*k,h=lerp(200,34,k);g.beginPath();for(let i=0;i<=40;i++)g.lineTo(960+w*i/40,540-h/2+26*sin(i*.25+t*.6)*k);for(let i=40;i>=0;i--)g.lineTo(960+w*i/40,540+h/2+26*sin(i*.25+t*.6)*k);g.closePath();fill(hgrad(960,1900,'#8a78a6','#c5d2ee','#eef4ff'));g.beginPath();for(let i=0;i<=40;i++)g.lineTo(960+w*i/40,540-h/2+26*sin(i*.25+t*.6)*k);pen('#ffffff',5)}
     saoThuy(960,540,R,{ang:PI,look:[-.5,.1],mood:.5,smile:-.05,xoay:-k*3});done();vignette(.42,'#05081f')}
  else if(t<d){const u=t-c,k=smooth(u/(d-c-.15));bg('#0a0f3a','#141c5c');stars({n:170,seed:122,a:.8});camera(960,540,1.12-.14*k);glow(960,540,900,'#ff9a3d',.5);const N=120,m=floor(N*k),dai=(tr)=>{for(let i=0;i<m;i++){const a=-PI*.5+i/N*TAU,a2=-PI*.5+(i+1.15)/N*TAU;if((sin((a+a2)/2)>0)!==tr)continue;const x=960+cos(a)*760,y=540+sin(a)*210,x2=960+cos(a2)*760,y2=540+sin(a2)*210,h=74;poly([[x,y-h],[x2,y2-h],[x2,y2+h],[x,y+h]],mix('#7d8fbf','#eef4ff',.5+.5*sin(a*2+t*.3)*(tr?1:.4)-(tr?0:.25)));line(x,y-h,x2,y2-h,'#ffffff',3)}};dai(false);mt(960,540,170,{ria:0,mat:0});dai(true);done();vignette(.42,'#05081f')}
  else{ // mép tấm kim loại, phóng cực gần; đồng xu dựng cạnh
     const u=t-d,v=t-e,k=smooth(u/1.6);bg('#0a0f3a','#1a2468');glow(1500,300,900,'#ff9a3d',.35);camera(960,560,lerp(1.18,1,k));for(let i=0;i<18;i++)mo(.3,()=>dot(rand(i)*1920,rand(i+4)*1000+20*sin(t*.4+i),3+5*rand(i+8),'#dfe8f7'));
     const hp=smooth((t-s.at('A whole planet'))/.8);if(hp>0)mo(hp*.8,()=>{g.save();g.setLineDash([16,20]);ring(1010,540,390,'#c4b2d2',5);g.restore();mo(.16,()=>dot(1010,540,390,'#a493b8'));for(let i=0;i<7;i++){const a=i*2.4;ring(1010+cos(a)*230,540+sin(a)*230,30+20*rand(i),'#c4b2d288',4)}});
     poly([[-300,520],[1180,520],[1330,470],[-300,470]],hgrad(-300,1330,'#7d8fbf','#c5d2ee','#ffffff'));box(-300,520,1480,86,'#8fa3cf');box(-300,520,1480,12,'#ffffff');poly([[1180,520],[1330,470],[1330,556],[1180,606]],'#5a6aa0');line(1180,520,1330,470,'#ffffff',5);softShadow(500,900,900,60,.35);
     const lx=-400+frac(u*.16)*2000;clip(()=>poly2([[-300,520],[1180,520],[1330,470],[-300,470]]),()=>poly([[lx,440],[lx+160,440],[lx+80,620],[lx-80,620]],'#ffffffaa'));const m=outCubic(nhip(u,.35,1.1));if(m>0){line(330,506,330,506-150*m,VG,8);line(330,620,330,620+150*m,VG,8);poly([[330,512],[306,466],[354,466]],VG);poly([[330,614],[306,660],[354,660]],VG)}
     if(m>.8)text(600,760,'1.5 mm',130,{c:KEM,w:900});
     if(v>0){const q=outCubic(v/.9);at(lerp(2300,1560,q),563,0);softShadow(0,300,60,14,.4);oval(66,0,150,290,'#a86a14');box(0,-290,66,580,'#a86a14');for(let i=-13;i<=13;i++){const y=i*21,x=150*sqrt(max(0,1-(y/290)**2));line(x+4,y,x+62,y,'#e8a92e',6)}oval(0,0,150,290,'#e8a92e');oval(-4,0,132,264,'#ffd35a');g.beginPath();g.ellipse(-4,0,104,218,0,0,TAU);pen('#d9921f',9);path('M-60 60Q-40-10 0-130Q36-10 50 60Q0 100-60 60Z','#e8a92e');done()}
     done();vignette(.45,'#05081f')}}
});

// ==== src/60-ai-da-lam.js
// ===== CHƯƠNG 6: AI ĐÃ LÀM VIỆC NÀY RỒI? =====
KZ.enter({'di-hoi-tham':{type:'iris',len:.6,x:1560,y:560},'khong-giau-duoc':{type:'iris',len:.55},'nam-trieu-sao':{type:'push',dir:'up',len:.55},'nguoi-nap-sau':{type:'wipe',dir:'left',len:.55},'con-hai':{type:'zoom',len:.55,x:1050,y:540},'sao-tabby':{type:'flash',len:.45,c:'#fff6dc'},'phep-thu-mau':{type:'push',dir:'left',len:.55},'chua-ai-lam':{type:'iris',len:.6,x:960,y:520}});
const nganHa=(o={})=>{const {dx=0,a=1}=o;stamp('ngan-ha',-140-dx*.12,-160,2300,1400,()=>{for(let i=0;i<46;i++){const x=i*52-20,y=1050-i*20+70*(rand(i)-.5);glow(x,y,190+150*rand(i+3),['#6a4ac4','#c4567a','#3a6ad8','#ffb08a'][i%4],.17)}for(let i=0;i<1100;i++){const x=rand(i)*2300,q=(rand(i+7)+rand(i+13)+rand(i+29))/3-.5,y=1050-x*.385+q*760;g.globalAlpha=.35+.65*rand(i+5);dot(x,y,1+2.4*pow(rand(i+17),3),['#ffffff','#ffe9b8','#b9d8ff'][i%3])}g.globalAlpha=1;for(let i=0;i<14;i++){const x=200+i*150;oval(x,1050-x*.385+60*sin(i*2),150,28,'#14103f66',-.38)}})};
const saoXa=(x,y,r,c='#dff0ff',o={})=>{glow(x,y,r*3.2,c,.5*(o.a??1));glow(x,y,r*1.6,c,.8*(o.a??1));dot(x,y,r,c);dot(x-r*.15,y-r*.15,r*.8,lite(c,.5));if(o.mat){eyes(x,y-r*.05,r*.13,{gap:3.4,look:o.look||[0,0],mood:o.mood||0,iris:MUC});mouth(x,y+r*.2,r*.3,{smile:o.smile??.5,c:MUC})}};
KZ.film({
'di-hoi-tham'(s){const b=s.at('Same again')-.15,c=s.at('So maybe')-.15,t=s.t;
  if(t<b){const k=smooth(t/b),e=outCubic(nhip(t,b*.45,b*.9));bg('#0a0b34','#1b1660','#3a2a7a');stars({n:140,seed:131});nganHa({dx:t*40});camera(lerp(960,900,k),lerp(560,590,k),lerp(1,1.12,k));
     path('M-200 1300V840Q200 800 620 840Q900 868 1010 930Q1060 1010 990 1300Z','#241a5a');path('M-200 1300V868Q220 836 620 872Q860 896 960 960L930 1300Z','#1a1246');for(let i=0;i<6;i++)oval(60+i*150,900+14*sin(i*2),50,10,'#2f2370');xeSen(560,852,.92,{lua:0,den:1,sen:{look:[.9,-.4],mood:.4,smile:.2,cao:1+.75*e}});done();vignette(.4,'#05051f')}
  else if(t<c){ // chủ thầu đọc lại đơn, một mắt dài ngoằng nhìn ra xa
     const u=t-b;bg('#141050','#3a2a86');nganHa({dx:300+u*30});camera(960,540,1.03+.03*u);don(1440,575,2.2,.1,{can:1,chu:1,cong:.25+.2*sin(t*1.4)});const e=s.on('Same again',.8,0);line(1220,930,1220+260*e,956,DO,0);sen(390,1230,2.3,{look:[.8,.1],mood:.6,lid:.2,smile:.05,open:talk(t,.6),tay:[300,-150],giua:[190,20]});done();vignette(.34,'#07052a')}
  else{ // nhìn qua ống nhòm mắt ốc: các vì sao như cửa sổ nhà hàng xóm
     const u=t-c,q=u/(s.d-c),dx=lerp(0,1500,smooth(q*1.05));bg('#0a0b34','#241a6a');nganHa({dx:dx*1.4});for(let i=0;i<9;i++){const x=260+i*410-dx+60*(rand(i)-.5),y=330+430*rand(i+4),k=.8+.5*rand(i+8),c1=['#ffd98a','#dff0ff','#ff9a7a','#fff3c0'][i%4];if(x<-300||x>2300)continue;trong(x,y,.05*sin(i),k,()=>{box(-118,-138,236,276,'#2f2478',14);clip(()=>g.roundRect(-98,-118,196,236,8),()=>{g.fillStyle=mix('#0d0b3a',c1,.18);g.fillRect(-100,-120,200,240);saoXa(0,10,40,c1);if(i===5||i===2){const h=60+20*sin(t);path(`M-98-118H${-98+h}Q${-70+h*.5} 0 ${-90+h*.4} 118H-98Z`,'#c4456a');path(`M98-118H${98-h}Q${70-h*.5} 0 ${90-h*.4} 118H98Z`,'#c4456a')}});box(-6,-118,12,236,'#2f2478');box(-98,-6,196,12,'#2f2478');box(-130,130,260,24,'#4a3aa0',8)})}
     // vành mắt: hai vòng tròn tối
     const mx=960+30*sin(t*2.1),my=540+16*sin(t*1.7);g.beginPath();g.rect(-20,-20,1960,1120);const vien=()=>{g.arc(mx-330,my,520,.883,TAU-.883);g.arc(mx+330,my,520,PI+.883,3*PI-.883);g.closePath()};g.moveTo(mx,my+402);vien();g.fillStyle='#07052a';g.fill('evenodd');g.beginPath();vien();pen('#349a8b',30);if(blink(t,.4)>.5)dim(.6,'#0f3f3a')}},
'khong-giau-duoc'(s){const a=s.at('It soaks up')-.1,b=s.at('it warms up')-.15,c=s.at('and then it has')-.1,d=s.at('In infrared')-.25,t=s.t;
  if(t<b){const k=smooth(t/1.6),z=lerp(1,1.2,t/b);bg('#070a2c','#141a5a');stars({n:150,seed:135});camera(1000,540,z);const Q=(tr)=>{for(let i=0;i<140;i++){const y=1-2*(i+.5)/140,r=sqrt(1-y*y),an=i*2.39996+t*.25,z2=sin(an)*r;if((z2>0)!==tr||rand(i)>k*1.05)continue;tam(1000+cos(an)*r*330,540+y*330,34*(1+.25*z2),{ng:.45+.45*abs(z2),rot:y*.6*cos(an),xoay:i,mau:0,sang:tr?.12:.9,chan:0})}};
     Q(false);saoXa(1000,540,170,'#cfe6ff',{a:1-k*.45});Q(true);if(t>a)for(let i=0;i<16;i++){const an=rand(i)*TAU,q=frac(t*.9+rand(i+4));dot(1000+cos(an)*lerp(175,320,q),540+sin(an)*lerp(175,320,q),12*(1-q*.4),'#ffffff')}done();mo(k*.5,()=>glow(1000,540,900,'#070a2c',1));vignette(.42,'#04061c')}
  else if(t<c+.9){ // sát một tấm: nó uống sáng, nóng dần, đỏ lên
     const u=t-b,k=smooth(u/(c+.5-b));bg('#141a5a',mix('#1d2a7a','#7a1f3a',k));stars({n:60,seed:136});glow(300,140,900,'#cfe6ff',.55);saoXa(230,110,190,'#dff0ff');camera(1050,600,1.05+.05*u);for(let i=0;i<4;i++)tam(1650+i*90-u*30,260+i*230,90,{ng:.5,xoay:i,rot:-.4,sang:.3,chan:0});at(1050,640,-.32+.03*sin(t));tam(0,0,520,{ng:.5,xoay:.25,sang:.4*(1-k),mau:0});const H6=Array.from({length:6},(_,i)=>{const a2=i/6*TAU+.25;return[cos(a2)*505,sin(a2)*252]});mo(k*.92,()=>{poly(H6,'#e8331f');clip(()=>poly2(H6),()=>{glow(0,0,430,'#ffb52e',.95);for(let i=0;i<6;i++)line(0,0,H6[i][0],H6[i][1],'#ff8a5a',8)});poly(H6,'#ffd98a',16,true)});eyes(-10,-40,44,{gap:3,look:[-.6,-.6],mood:k,lid:k*.3,lidc:'#e8331f',iris:MUC});mouth(-10,50,90,{smile:.4-k,open:k*.6,c:MUC});done();for(let i=0;i<14;i++){const q=frac(t*1.1+i/14);dot(lerp(330,1050+300*(rand(i)-.5),q),lerp(200,620+90*(rand(i+3)-.5),q),13,'#ffffff')}
     if(k>.35)for(let i=0;i<7;i++)mo((k-.35)*1.2,()=>{g.beginPath();for(let j=0;j<=10;j++)g.lineTo(720+i*120+22*sin(j*.9-t*6+i),420-j*32);pen('#ff7a4a',13)});done();vignette(.35,'#1a0a2a')}
  else{ // kính hồng ngoại kéo ngang qua: bên trong kính cả quả cầu rực đỏ
     const u=t-c-.9,k=t<d?.1*smooth(u/.8):lerp(.1,1,inOut((t-d)/.9)),canh=(ir)=>{if(ir){bg('#1a0426','#5a0f3a','#a81f3a');for(let i=0;i<70;i++)dot(rand(i)*1920,rand(i+9)*1080,3+3*rand(i+3),'#ff8a7a');glow(960,540,1000,'#ff3a2a',.75);dot(960,540,348,'#ff5a2a');dot(930,510,300,'#ff8a3a');dot(900,480,220,'#ffc46a');dot(880,460,120,'#fff0c0');for(let i=0;i<120;i++){const y=1-2*(i+.5)/120,r=sqrt(1-y*y),an=i*2.4+t*.25;if(sin(an)<0)continue;at(960+cos(an)*r*335,540+y*335,i);poly(Array.from({length:6},(_,j)=>[cos(j/6*TAU)*21,sin(j/6*TAU)*21*(.4+.6*abs(sin(an)*r))]),'#ffe2a0aa',4,true);done()}for(let i=0;i<4;i++){const q=frac(t*.45+i/4);mo(1-q,()=>ring(960,540,360+q*520,'#ff9a6a',16*(1-q)+3))}}
        else{bg('#070a2c','#141050');nganHa({dx:900+u*30});stars({n:120,seed:135,a:.9});dot(960,540,346,'#04051a');mo(.35,()=>ring(960,540,346,'#4a5ab0',4));for(let i=0;i<9;i++){const a2=i*2.4;dot(960+cos(a2)*300*rand(i),540+sin(a2)*300*rand(i+3),3,'#5a6ad0')}}};
     canh(0);if(t<d+.35){ // soi bằng kính lúp thường: vẫn tối om
       const q=smooth(u/(d-c-.9)),lx=960+330*sin(q*PI*1.6-.8),ly=540+150*cos(q*4),ra=1-smooth((t-d)/.35);at(lx,ly+(1-ra)*900,0,1);dot(0,0,190,'#0b0d3a');clip(()=>g.arc(0,0,190,0,TAU),()=>{for(let i=0;i<9;i++)dot((rand(i)-.5)*380-lx*.12+100,(rand(i+4)-.5)*380,5,'#5a6ad0');oval(-70,-90,90,40,'#ffffff18',-.6)});ring(0,0,196,VG,26);ring(0,0,184,'#fff0b0',5);at(140,140,.78);box(40,-22,250,44,'#8a3a24',18);done();gang(360,330,1.35,{rot:-.7});done()}
     const X=lerp(-560,1920+250,k),w=lerp(560,2600,smooth((k-.25)/.75)),x0=X-w;clip(()=>g.roundRect(x0,60,w,960,60),()=>canh(1));g.beginPath();g.roundRect(x0,60,w,960,60);pen(CM,44);g.beginPath();g.roundRect(x0+24,84,w-48,912,40);pen('#ffd0a088',7);if(k<.95)gang(X+20,860,1.5,{rot:-.5});vignette(.32,'#0a0212')}},
'nam-trieu-sao'(s){const a=s.at('five million')-.15,b=s.at('Seven looked')-.2,c=s.at('Later')-.15,t=s.t,lac=t<b?44*sin(t*9):0,k=smooth((t-b+.3)/1),z=lerp(1.02,1.42,k);
  bg('#1a1458','#3a2a86');nganHa({dx:lac*3});camera(960+lac*.12,560,z);const X=960+lac,Y=560+12*cos(t*9)*(t<b),R=440;
  // sao lọt sàng rơi xuống dưới
  if(t<b+.8)for(let i=0;i<150;i++){const q=frac(rand(i)+t*.8),a2=rand(i+4)*TAU,r=R*sqrt(rand(i+7));if(t-q/.8>b-.3)continue;mo((1-q)*.9,()=>dot(X+cos(a2)*r*(1-q*.5),Y+sin(a2)*r*(1-q*.5)+q*60,6*(1-q*.8),i%3?'#fff3c0':'#b9d8ff'))}
  dot(X+14,Y+22,R+46,'#0a083055');dot(X,Y,R,'#241a6a99');clip(()=>g.arc(X,Y,R,0,TAU),()=>{for(let i=-14;i<=14;i++){line(X+i*34,Y-R,X+i*34,Y+R,'#9fb0d6aa',5);line(X-R,Y+i*34,X+R,Y+i*34,'#7f90baaa',5)}
     const con=1-smooth((t-.7)/(b-.9));for(let i=0;i<620;i++){if(rand(i+90)>con)continue;const a2=rand(i)*TAU,r=R*.97*sqrt(rand(i+40)),q=t*9+rand(i)*2;dot(X+cos(a2)*r-lac*.55*rand(i+3)+5*sin(q*2),Y+sin(a2)*r+5*cos(q*2.3),5+8*rand(i+8),['#fff3c0','#ffffff','#b9d8ff','#ffd98a','#ffb08a'][i%5])}});
  // bảy hạt đỏ còn lại, rồi thêm ba
  for(let i=0;i<10;i++){const a2=i*2.39996+.5,r=(i<7?70+i*38:120+(i-7)*95),x=X+cos(a2)*r,y=Y+sin(a2)*r,e=i<7?smooth((t-.8)/(b-1)):outBack(nhip(t,c+.2+(i-7)*.28,c+.55+(i-7)*.28));if(e<=0)continue;const roi=i<7?0:(1-min(1,e))*-500;at(x,y+roi,0,(i<7?.5+.5*e:1)*(1+.07*sin(t*5+i)));glow(0,0,90,'#ff5a3a',.75*k+.1);dot(0,0,27,'#ff5a3a');dot(-5,-6,18,'#ff9a6a');if(k>.5){eyes(0,-2,7,{gap:2.9,look:[sin(t*1.3+i),0],iris:'#3a0a1a'});if(t<b+2&&i<7)ring(0,0,48+5*sin(t*6),'#fff3c0',5)}done()}
  ring(X,Y,R+16,'#8a5a2a',50);ring(X,Y,R+6,'#d99a4a',16);ring(X,Y,R+34,'#5a3a1a',8);gang(X-R-50,Y+130,1.35,{ben:-1,rot:.75});gang(X+R+50,Y+130,1.35,{rot:-.75});done();
  if(t<b+.3)tag(960,150,'5,000,000',{p:nhip(t,a,a+.4)*(1-nhip(t,b,b+.3)),size:120,b:MUC,c:VG,r:-.02});vignette(.34,'#0a0730')},
'nguoi-nap-sau'(s){const a=s.at('took a closer')-.2,b=s.at('Behind each')-.2,c=s.at('was a dusty')-.25,t=s.t;
  const guong=(x,y,k)=>{const h=118*k;for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(abs(q+r)>2||(!q&&!r))continue;const X=x+(q+r/2)*h*1.76,Y=y+r*h*1.53,P_=Array.from({length:6},(_,i)=>{const w=i/6*TAU+PI/6;return[X+cos(w)*h*.97,Y+sin(w)*h*.97]});poly(P_,'#e8a92e');clip(()=>poly2(P_),()=>{poly([[X-h,Y+h*.3],[X+h*.2,Y-h],[X+h,Y-h],[X-h*.4,Y+h]],'#ffd35a');poly([[X-h*.2,Y+h],[X+h,Y-h*.5],[X+h,Y-h*.1],[X+h*.2,Y+h]],'#fff0a8')});poly(P_,'#8a5a14',5*k,true)}};
  if(t<b){const m=smooth((t-a)/(b-a)),z=lerp(1,1.12,smooth(t/a))*lerp(1,2.6,inCubic(m));bg('#070a2c','#1b1660');stars({n:170,seed:141,dx:t*20});nganHa({dx:t*30});camera(lerp(960,960,m),lerp(560,420,m),z,-.06+.04*t/b);
     // tấm chắn nắng nhiều lớp, gương vàng, tháp gương phụ
     for(let i=0;i<4;i++)poly([[200+i*20,840+i*24],[960,730+i*24],[1720-i*20,840+i*24],[960,1010+i*24]],['#b9a4e8','#d8c8f8','#a08cd8','#efe6ff'][i]);box(900,700,120,110,THEP2,10);guong(960,420,1);for(const d of[-1,1])line(960+d*330,640,960,150,MUC,13);line(960,-40,960,160,MUC,13);dot(960,150,50,'#2a2a5a');dot(960,150,32,'#ffd35a');if(m>.2)glow(960,420,520,'#ff6a4a',m*.7);done();vignette(.38)}
  else{ // lọt vào ảnh: sao lùn đỏ đứng che, thiên hà bụi thò ra
     const u=t-b,k=smooth((t-c)/1.1),v=t-c-1.35;bg('#12062e','#3a0f3a');for(let i=0;i<60;i++)dot(rand(i)*1920,rand(i+9)*1080,2+3*rand(i+3),['#ffffff','#ffb08a','#b9d8ff'][i%3]);glow(960,540,1000,'#c4322a',.4);
     const hai=smooth(v/.6),x1=lerp(960,600,hai),s1=lerp(1,.74,hai),ve=(x,y,k2,s2,i)=>{at(x,y,0,s2);thienHa(lerp(0,250,k2)+8*sin(t*2+i),lerp(0,-150,k2),lerp(1.25,1.7,k2),{rot:-.35+i*.5,look:[-.7,.5],c:i?'#d8603a':'#e0503a',smile:.5,mood:.6});if(k2>.5){const w=.5*sin(t*8);at(lerp(0,250,k2)+300,-330,w);line(-40,120,0,0,dark('#e0503a',.2),24);for(let j=0;j<4;j++)line(0,0,-24+j*18,-48+abs(j-1.5)*8,'#ff9a7a',15);dot(0,0,22,'#ff9a7a');done()}
        glow(0,30,360,'#ff4a2a',.5*(1-k2*.5));saoXa(0,40,175,'#ff6a4a',{mat:1,look:[k2>.4?.8:0,k2>.4?-.6:.1],mood:.5+.4*k2,smile:k2>.4?-.3:.3});done()};
     camera(960,540,lerp(1.75,1,smooth((t-c+.3)/1.3))+.05*u*(1-k));ve(x1,560,max(k,.2*smooth((u-.7)/.5)*(1-.6*abs(sin(u*2.2)))),s1,0);if(hai>0){at(lerp(2500,1420,outBack(hai)),0);ve(0,560,outBack(nhip(v,.5,1.1)),.74,1);done()}done();vignette(.36,'#0a0212')}},
'con-hai'(s){const a=s.at('a background galaxy')-.2,b=s.at('A few are')-.15,c=s.at('Open means')-.15,d=s.at("It doesn't")-.2,t=s.t;
  // mười ô cửa trên tường đêm: sáu ô sáng hẳn, hai ô còn khép rèm, hai ô tối
  const cua=(i,x,y,k,o={})=>{const mo2=[0,1,3,4,6,9].indexOf(i),he=i===2||i===7,e=mo2>=0?outBack(nhip(t,a+mo2*.2,a+.35+mo2*.2)):0,den=mo2>=0?clamp(e):he?.35*smooth((t-a-1.2)/.5):0;trong(x,y,0,k,()=>{box(-150,-170,300,340,'#3a2f86',12);clip(()=>g.roundRect(-126,-146,252,292,6),()=>{g.fillStyle=mix('#0a0830','#ffb08a',den*.75);g.fillRect(-130,-150,260,300);if(mo2>=0&&e>0)thienHa(0,lerp(160,34,e),.62,{rot:-.2,look:[.2,.2],c:i%2?'#e0503a':'#c4456a',smile:.6});if(he){mo(.8*den*2,()=>thienHa(34,50,.5,{rot:-.2,mat:0,c:'#7a3a6a'}));path('M-130-150H30Q-6 0 20 150H-130Z','#8a2f5a');for(let j=0;j<4;j++)curve(-108+j*34,-150,-118+j*34,0,-106+j*34,150,'#a8426f',9)}if(o.trong)o.trong();dot(0,-110,15,'#ff5a3a');glow(0,-110,46,'#ff5a3a',.6)});box(-7,-146,14,292,'#3a2f86');box(-126,-8,252,14,'#3a2f86');box(-166,164,332,28,'#5a4ab0',8)})};
  const k=smooth((t-b)/.9),z=lerp(1.0,2.35,k),cx=lerp(960,1270,k),cy=lerp(540,740,k);bg('#0a0830','#1b1454');stars({n:80,seed:145});camera(lerp(lerp(860,1000,t/b),cx,k),cy,z);box(-300,60,2600,1200,'#241c66');for(let r=0;r<17;r++)for(let i=0;i<17;i++)if(rand(r*17+i)<.3)box(-300+i*150+(r%2)*75,70+r*70,130,54,'#2a2274',4);box(-320,20,2640,56,'#4a3aa0',8);
  for(let i=0;i<10;i++){if(i===8||i===5)continue;cua(i,240+(i%5)*360,330+floor(i/5)*410,1)}
  // hai ô tối: bóng "người ngoài hành tinh" chỉ là cây xương rồng đội nón
  cua(5,240,740,1);const X=240+3*360,Y=740,den2=smooth((t-c)/.4),m=smooth((t-d-.35)/.5);cua(8,X,Y,1,{trong:()=>{g.fillStyle=mix('#0a0830','#4a4a9a',den2*.6);g.fillRect(-130,-150,260,300);const bong=1-m;at(0,40);const C=m>.02?'#3f9a5a':'#0a0830';if(m>.02){path('M-34 110V-30Q-34-66 0-66Q34-66 34-30V110Z',m>.5?'#3f9a5a':'#0d0b3a');curve(-30,40,-74,40,-74,-10,m>.5?'#2f8a4a':'#0d0b3a',26);curve(30,56,74,56,74,6,m>.5?'#2f8a4a':'#0d0b3a',26);oval(0,-58,62,42,m>.5?'#d99a4a':'#0d0b3a');box(-78,-54,156,16,m>.5?'#b87a2a':'#0d0b3a',8);if(m<=.5){oval(-20,-52,14,21,'#9fe6a0',.4);oval(20,-52,14,21,'#9fe6a0',-.4)}else{for(let j=0;j<9;j++)line(-18+(j%3)*18,-14+floor(j/3)*34,-14+(j%3)*18,-24+floor(j/3)*34,'#dff4d8',4);box(-44,86,88,60,'#c4562f',8)}}done();
     const mr=lerp(0,120,m);mo(.72,()=>{path(`M-130-150H${-mr}V150H-130Z`,'#6a5ac4');path(`M130-150H${mr}V150H130Z`,'#6a5ac4');for(let j=0;j<4;j++)for(const d of[-1,1])if(mr<118-j*30)line(d*(122-j*30),-150,d*(122-j*30),150,'#5a4ab0',7)});if(den2>0&&m<.6)mo(den2*(1-m*1.7),()=>{glow(0,0,170,'#fff3b0',.75);const S='#1a1448';oval(0,-40,58,66,S);oval(0,-4,34,40,S);box(-13,20,26,40,S,8);path('M-60 150Q-62 56 0 54Q62 56 60 150Z',S);curve(-24,-96,-44,-128,-62,-126,S,8);curve(24,-96,44,-128,62,-126,S,8);dot(-62,-126,10,S);dot(62,-126,10,S);oval(-23,-40,12,20,'#fff3b0',.35);oval(23,-40,12,20,'#fff3b0',-.35)})}});
  // đèn pin của người xem
  if(k>.5){const lx=lerp(X-160,X,smooth((t-c+.2)/.6)),ly=Y+20;mo(.34*k,()=>{g.beginPath();g.moveTo(1548,968);g.lineTo(1512,1000);g.lineTo(lx-104,ly+92);g.lineTo(lx+104,ly-92);g.closePath();g.moveTo(lx+cos(-.72)*139,ly+sin(-.72)*139);g.ellipse(lx,ly,139,150,-.72,0,TAU);fill('#fff3b0')});at(1530,990,-2.4);box(-70,-22,96,44,MUC,10);box(20,-32,36,64,VG,8);done();gang(1580,1030,.62,{rot:-.6})}
  done();vignette(.36,'#05041c')},
'sao-tabby'(s){const a=s.at('Something kept')-.2,b=s.at('For a while')-.15,m=s.at('megastructure')-.4,t=s.t;
  if(t<b){const u=t-a,k=smooth(t/b);bg('#1c1a5a','#4a3a9a','#c48a5a');stars({n:90,seed:151});camera(960,lerp(520,560,k),lerp(1.1,1,k));const den=outCubic(nhip(t,-.2,a+.3)),X=960,Y=430,R=lerp(46,360,den);
     // các vật che đi qua lúc thưa lúc dày, không theo nhịp nào
     const vat=[[.35,.9,190,0],[1.55,.55,110,1],[2.35,1.0,250,2],[3.5,.45,90,1],[4.2,.8,215,0]],che=tt=>{let v=0;for(const [m0,w,r] of vat){const q=(tt-m0)/w;if(q>-.6&&q<1.6)v+=pow(r/R,2)*.42*exp(-pow((q-.5)*2.6,2))}return v};const toi=che(u);glow(X,Y,980,'#fff0c8',.7-toi);glow(X,Y,620,'#fffbe8',.8-toi);dot(X,Y,R,'#ffeec0');dot(X-20,Y-24,R*.88,'#fff8e0');dot(X-60,Y-70,R*.5,'#ffffff');
     clip(()=>g.arc(X,Y,R*1.0,0,TAU),()=>{for(const [m0,w,r,i] of vat){const q=(u-m0)/w,x=X-R*1.5+q*R*3;if(q<-.6||q>1.6)continue;mo(.94,()=>{if(i===0){smoothPts(blobPts(x,Y+30,r,{n:9,amp:.3,seed:r}));fill('#2a1f5a')}else if(i===1){at(x,Y-90,.5);for(let j=-2;j<=2;j++)poly([[j*46-20,-r],[j*46+20,-r],[j*46+20,r],[j*46-20,r]],'#2a1f5a');done()}else{smoothPts(blobPts(x,Y+60,r*.8,{n:11,amp:.4,seed:8}));fill('#2a1f5a');for(let j=0;j<9;j++)dot(x-120-j*40,Y+40+50*sin(j*2),34-j*3,'#2a1f5a')}})}});
     // đường sáng dưới đáy khung, ghi từng hố tụt
     box(-200,850,2400,400,'#0d0f40');box(-200,850,2400,10,'#4a5ab0');for(let i=0;i<13;i++)line(i*160,860,i*160,1100,'#24308066',4);const px=lerp(180,1700,clamp(t/b));g.beginPath();for(let x=60;x<=px;x+=6){const tt=(x-180)/1520*b-a;const y=910+che(tt)*620+3*sin(x*.9);x===60?g.moveTo(x,y):g.lineTo(x,y)}pen(VG,13);dot(px,910+toi*620,18,'#fffbe0');glow(px,910+toi*620,70,'#ffd24a',.8);done();vignette(.3)}
  else{ // đài quan sát ban đêm, ai cũng ngước lên; trên trời hiện khung giàn tưởng tượng
     const u=t-b,k=smooth((u-.9)/2.4),z=lerp(1.32,1.02,smooth(u/3));bg('#0a0b34','#1f1a66','#5a3a8a');nganHa({dx:500});camera(960,lerp(640,540,smooth(u/2)),z);const X=1090,Y=330;saoXa(X,Y,60,'#fff3c8');if(k>0){for(let i=0;i<7;i++){const a2=i/7*PI+t*.08;g.beginPath();g.ellipse(X,Y,250*abs(cos(a2))+4,250,0,-PI/2,-PI/2+TAU*k);pen('#ffd98acc',9)}for(let i=-2;i<=2;i++){const h=i*92,w=sqrt(250*250-h*h);g.beginPath();g.ellipse(X,Y+h,w,w*.2,0,0,TAU*k);pen('#ffd98acc',8)}for(let i=0;i<24;i++){const a2=i*2.4,r=250*sqrt(rand(i));if(rand(i+3)<k)tam(X+cos(a2)*r,Y+sin(a2)*r,26,{rot:a2,xoay:i,ng:.7,mau:0,sang:.2,chan:0})}}
     path('M-200 1200V830Q300 720 760 800Q1300 880 2200 760V1200Z','#1a1348');at(520,820);box(-190,-190,380,230,'#dfe0f5',10);box(60,-190,130,230,'#a9a8d8',10);path('M-210-190Q-200-420 0-420Q200-420 210-190Z','#f4f4ff');path('M60-410Q206-370 210-190H96Q120-310 60-410Z','#b9b8e4');at(20,-300,-.62);box(-46,-190,92,250,MUC,14);box(-58,-220,116,44,CM,10);dot(0,-222,34,'#9fe6ff');done();box(-50,-90,86,130,MUC,8);done();for(let i=0;i<4;i++){const x=1050+i*190,y=905+18*(i%2);trong(x,y,0,.95,()=>folk(i,0,0,1,{dir:i%2?-1:1,look:[.1,-.9],open:k>.3?.6:0,mood:.6,c:{white:'#fff'},rh:i%2?[80,-190+10*sin(t*4)]:undefined}))}path('M-200 1200V960Q500 900 1000 960Q1500 1010 2200 920V1200Z','#120c36');done();vignette(.36,'#05041c')}},
'phep-thu-mau'(s){const a=s.at('A solid panel')-.15,b=s.at("This star's")-.15,c=s.at('Fine dust')-.15,t=s.t;
  // ba hạt sáng màu chạy thi. tấm đặc: cả ba dội lại; bụi mịn: lam bị hất ra, đỏ đi qua
  const hat=(x,y,k,c1,o={})=>{at(x,y,o.rot||0,k);glow(0,0,150,c1,.6);for(let i=0;i<3;i++)mo(.5-.14*i,()=>dot((o.v||-1)*(46+i*38),0,46-i*10,c1));dot(0,0,62,c1);dot(-10,-14,42,lite(c1,.3));eyes(8,-8,17,{gap:2.7,look:[.7,0],mood:o.mood||0,iris:MUC});mouth(8,24,32,{smile:o.smile??.7,open:o.open||0,c:MUC});done()},M=['#ff4a3a','#ffd23a','#3a8aff'];
  if(t<b){const t0=a-1.1,vg=x=>x<0?x:x%2.15,u=vg(t-t0)-1.0;bg('#12104a','#2f2480');stars({n:90,seed:155});saoXa(-60,540,330,'#fff3c8');const [sx,sy]=u>0?shake(16*exp(-u*5)):[0,0];camera(lerp(860,1010,smooth(t/2.5))+sx,540+sy,1.06);at(1430,540);poly([[-40,-430],[70,-470],[70,470],[-40,430]],'#1a3f9e');poly([[70,-470],[120,-440],[120,440],[70,470]],MUC);for(let i=0;i<7;i++)line(-40,-430+i*143,70,-470+i*157,'#4f8dff',9);poly([[-40,-430],[70,-470],[70,470],[-40,430]],VG,14,true);done();
     for(let i=0;i<3;i++){const y=300+i*240,q=vg(t-t0-.06*i);let x,rot=0,o={};if(q<0){x=430+20*sin(t*6+i*2);o={smile:.8}}else if(q<1){x=lerp(430,1315,inCubic(q));o={open:.3,mood:-.6}}else{const w=q-1;x=1315-560*outCubic(w/1.1);rot=-w*7*(w<1.1);o={v:1,mood:1,smile:-.5,open:.4}}hat(x,y,1.15,M[i],{...o,rot});if(q>1)burst(1370,y,q-1,{n:16,r:240,c:[M[i],'#ffffff'],seed:i*4})}done();vignette(.34)}
  else if(t<c){const u=t-b;bg('#1f1450','#5a2f6a','#a85a5a');stars({n:60,seed:156});camera(960,540,1.04);const dam=(tr)=>{for(let i=0;i<60;i++){if((i%2===0)!==tr)continue;const x=1080+(rand(i)-.5)*760+14*sin(t*.8+i),y=540+(rand(i+5)-.5)*980,r=60+110*rand(i+9);mo(tr?.42:.75,()=>dot(x,y,r,['#c98a5a','#a86a4a','#e0a870','#8a5a5a'][i%4]))}};saoXa(-90,540,330,'#fff3c8');dam(false);
     for(let i=0;i<3;i++){const q=(u-.15*i-.1)/2.6,y0=300+i*240;if(i===0)hat(lerp(330,2060,clamp(q*1.1)),y0+16*sin(t*5),1.15,M[0],{smile:.9});else if(i===1)hat(q<.42?lerp(330,1050,q/.42):lerp(1050,1700,(q-.42)/.9),y0+(q>.42?50*sin(q*16):0),1.1,M[1],{smile:.1,mood:.5});else{const h=[[330,780],[860,780],[980,560],[830,360],[1020,230],[760,130],[560,-160]],m=clamp(q*1.05)*6,j=min(5,floor(m)),f=m-j;hat(lerp(h[j][0],h[j+1][0],f),lerp(h[j][1],h[j+1][1],f),1.15,M[2],{mood:1,open:.6,smile:-.4,rot:t*(j>0?6:0)});if(j>0&&f<.4)burst(h[j][0],h[j][1],f*.8,{n:9,r:150,c:['#3a8aff','#ffffff'],seed:j})}}dam(true);done();vignette(.32,'#1a0a2a')}
  else{ // phóng vào từng hạt bụi: lam bật lung tung, đỏ lướt qua
     const u=t-c;bg('#3a1f4a','#8a4a5a');for(let i=0;i<26;i++)mo(.35,()=>dot(rand(i)*1920+30*sin(t+i),rand(i+3)*1080,30+60*rand(i+7),'#c98a6a'));camera(960,540,1.12-.03*u);for(let i=0;i<9;i++)rock(180+i*215,230+620*rand(i+2)+18*sin(t*1.3+i),70+50*rand(i+8),{seed:i+2,c:['#c98a5a','#a86a4a','#e0a870'][i%3],rot:t*.4+i});for(let i=0;i<4;i++){const q=frac(u*.5+i/4);g.beginPath();for(let j=0;j<=30;j++)g.lineTo(-100+q*2400-j*16,200+i*230+34*sin(j*.42+t*3));pen('#ff4a3a',16)}for(let i=0;i<7;i++){const q=frac(u*1.1+i/7),a2=rand(i+floor(u*1.1+i/7)*7)*TAU,x=420+i*190,y=300+500*rand(i+2);mo(1-q,()=>{g.beginPath();for(let j=0;j<=14;j++){const r=70+q*340-j*7;g.lineTo(x+cos(a2)*r+cos(a2+PI/2)*13*sin(j*1.3),y+sin(a2)*r+sin(a2+PI/2)*13*sin(j*1.3))}pen('#5aa0ff',14)})}done();vignette(.32,'#1a0a2a')}},
'chua-ai-lam'(s){const b=s.at("But it isn't")-.15,c=s.at('So far')-.2,t=s.t;
  if(t<b){const k=t/b;bg('#1c1450','#6a3a6a','#d88a5a');stars({n:90,seed:161});camera(960,540,1.12-.1*k,.05-.03*k);const V=(tr)=>{for(let i=0;i<150;i++){const a2=rand(i)*TAU+t*.18*(1+.5*rand(i+2)),r=460+380*rand(i+6),z=sin(a2);if((z>0)!==tr)continue;mo(tr?.6:.45,()=>dot(960+cos(a2)*r*1.25,520+z*r*.24+22*sin(i),(26+60*rand(i+9))*(1+.4*z),['#c98a5a','#a86a4a','#e0a870','#8a5a6a'][i%4]))}};V(false);saoXa(960,520,230,'#fff3c8',{mat:1,look:[sin(t*1.2),.6],mood:.6,smile:-.1});V(true);for(let i=0;i<3;i++){const q=outBack(nhip(t,.8+i*.3,1.1+i*.3));if(q>.35)trong(560+i*400,225-20*(i%2),.12*(i-1),q,()=>text(0,0,'?',130,{c:'#fff3c8',w:900}))}done();vignette(.36,'#1a0a2a')}
  else if(t<c){ // trong buồng lái, nhìn ra trước; tờ đơn trên ghế phụ cứ quay về đốm sáng xa
     const u=t-b;bg('#070a2c','#1b1660');stars({n:170,seed:162,dx:u*30});nganHa({dx:700+u*60});const X=1240,Y=330;glow(X,Y,240,'#ffc52e',.7);dot(X,Y,17,'#fff3b0');camera(960,540,1.02+.02*u,.012*sin(t*3));g.save();g.beginPath();g.rect(-400,-400,2800,2000);g.moveTo(230,120);g.lineTo(170,660);g.quadraticCurveTo(960,730,1750,660);g.lineTo(1690,120);g.quadraticCurveTo(960,50,230,120);g.closePath();g.fillStyle='#c4501a';g.fill('evenodd');g.restore();path('M230 120L170 660Q960 730 1750 660L1690 120Q960 50 230 120Z','#7a2f10',18);path('M-300 700Q960 790 2200 700V1300H-300Z','#8a3414');path('M-300 700Q960 790 2200 700V740Q960 830-300 740Z','#e0702a');for(let i=0;i<4;i++){dot(720+i*110,880,38,MUC);dot(720+i*110,880,28,[NG,VG,DO,PH][i]);line(720+i*110,880,720+i*110+20*cos(t+i),880-20*abs(sin(t+i)),MUC,6)}
     trong(1330,850,.1+.1*sin(t*1.2),1.35,()=>don(0,0,1,0,{can:1,chu:2,cong:.9+.2*sin(t*1.6)}));path('M1080 1200Q1090 1010 1340 1010Q1600 1010 1610 1200Z','#5a1f3a');sen(400,1240,1.9,{look:[.7,-.35],lid:.42,mood:.3,smile:-.2,bong:0});done();vignette(.34,'#05041c')}
  else{const u=t-c,k=u/(s.d-c);bg('#05061f','#0d1040');stars({n:260,seed:163,dx:u*8});nganHa({dx:200+u*20});const x=lerp(760,1180,smooth(k)),y=lerp(700,560,smooth(k)),r=lerp(.62,.2,smooth(k));for(let i=0;i<12;i++)mo(.35*(1-i/12),()=>dot(x-60*r-i*26,y+i*9,15*r+2,'#ffb08a'));xeSen(x,y,r,{rot:-.28,lua:.5,sen:{look:[1,0],lid:.4}});glow(x-150*r,y+10*r,120*r,'#ff3a2a',.8);glow(1500,430,220,'#ffc52e',.75);dot(1500,430,13,'#fff3b0');vignette(.5,'#02031a')}}
});

// ==== src/70-hoa-don.js
// ===== CHƯƠNG 7: HÓA ĐƠN =====
KZ.enter({'dong-khong-thich':{type:'wipe',dir:'right',len:.6},'mot-hanh-tinh':{type:'cut'},'mieng-ho-nghe-si':{type:'wipe',dir:'up',len:.6},'nha-minh-nong-len':{type:'push',dir:'left',len:.6}});
const nhacNot=(x,y,s,c)=>{at(x,y,0,s);oval(-34,40,26,19,c,-.35);oval(44,24,26,19,c,-.35);line(-11,34,-11,-62,c,9);line(67,18,67,-78,c,9);poly([[-15,-70],[71,-86],[71,-58],[-15,-42]],c);done()};
const coVe=(x,y,s,c)=>{at(x,y,.6,s);box(-8,-20,16,110,c,8);path('M-15-24H15L11-56H-11Z',c);path('M-13-60Q-20-92 0-120Q20-92 13-60Z',c);done()};
const butLong=(x,y,s,c)=>{at(x,y,0,s);path('M-54 70Q-30-50 60-96Q58-10-14 34Z',c);curve(-66,92,-34,20,40,-66,'#6a5890',5);done()};
KZ.film({
'dong-khong-thich'(s){const b=s.at('Metal')-.2,b2=s.at('power')-.15,b3=s.at('time')-.15,c=s.at('Those are')-.15,d=s.at('Then I got')-.15,t=s.t;
  const but=(x,y,r=.4)=>{at(x,y,r);poly([[0,0],[18,-50],[-18,-50]],KEM);poly([[0,0],[7,-18],[-7,-18]],MUC);box(-19,-420,38,372,VG,4);box(-19,-420,12,372,'#ffe28a',4);box(-19,-462,38,46,'#ff8fa0',8);done()};
  if(t<c||t>=d){const u=t<c?t:t-d,cuoi=t>=d,z=cuoi?lerp(1.35,1.75,smooth(u/(s.d-d))):lerp(1.16,1.04,smooth(u/2));bg('#4a2410','#7a3a1a');for(let i=0;i<8;i++){box(-200,i*170-60,2400,164,i%2?'#6a3216':'#5f2c13',6);curve(rand(i)*1400,i*170+30,rand(i+3)*1900,i*170+10,rand(i+5)*1900+300,i*170+40,'#4a2410',6)}camera(960,cuoi?760:540,z,-.04);glow(960,cuoi?700:480,980,'#ffd98a',.62);
     // hóa đơn: mỗi dòng một biểu tượng, không cần chữ
     at(960,0,.02);box(-346,-86,720,1330,'#2a120855',8);box(-360,-100,720,1330,KEM,8);box(-360,-100,720,120,CB);tam(-240,-40,48,{ng:.7,mau:1,chan:0});box(-150,-52,330,22,'#9fc0ff',11);
     const D=[[150,b],[350,b2],[550,b3]];for(const [i,[y,t0]] of D.entries()){box(-310,y+92,620,5,'#dcc79a');const k=cuoi?1:nhip(t,t0,t0+.55);if(k>0){at(-220,y,0,outBack(clamp(k*1.8)));if(i===0){poly([[-62,-16],[-40,-46],[40,-46],[62,-16],[62,40],[-62,40]],THEP);poly([[-62,-16],[-40,-46],[40,-46],[62,-16]],'#eef4ff')}if(i===1)path('M12-62L-46 12H-6L-18 62L46-16H6Z',CM);if(i===2){for(const q of[-1,1])box(-46,q*52-7,92,14,MUC,6);path('M-38-44H38Q34-10 6 0Q34 10 38 44H-38Q-34 10-6 0Q-34-10-38-44Z','#9fd8ff');path('M-24-24H24Q16-6 0 0Q-16-6-24-24ZM0 14Q24 24 30 42H-30Q-24 24 0 14Z',VG)}done();for(let j=0;j<floor(9*k);j++){const w=[0,2,5].includes(j);box(-110+j*44,y-26+(w?0:6),30,w?52:40,MUC,12);box(-101+j*44,y-14,12,w?28:20,KEM,6)}line(290,y-30,290,y+30,'#dcc79a',5)}}
     // dòng cuối: biểu tượng một hành tinh, ô số để trống
     if(cuoi){const e=outCubic(nhip(u,.1,.7));sphere(-220,770,62*e,'#a493b8',{sh:'#4a3c7a',draw(R){for(let i=0;i<7;i++)dot(cos(i*2.4)*R*.6,sin(i*2.4)*R*.6,R*.14,'#76659a')}});g.save();g.setLineDash([22,16]);g.beginPath();g.roundRect(-110,710,400,120,18);pen('#c4a878',7);g.restore();box(-310,870,620,5,'#dcc79a')}done();
     const act=!cuoi&&t>b?(t<b2?0:t<b3?1:2):0,ky=!cuoi?clamp((t-D[act][1])/.55):0;if(cuoi){const q=nhip(u,.7,1.4);but(lerp(1500,900+3*sin(t*31),smooth(q)),lerp(420,770+3*sin(t*27),smooth(q)),.5)}else but(t<b?1420:lerp(860,1250,ky),t<b?300+14*sin(t*3):D[act][0]+10*sin(t*34)*(ky<1),.4);done();vignette(.55,'#1a0a05')}
  else{ // trong buồng lái tối, một ngọn đèn: chủ thầu ngừng viết
     const u=t-c;bg('#141040','#2a1a5a');camera(960,540,1.04+.03*u);for(let i=0;i<60;i++)dot(140+rand(i)*700,60+rand(i+4)*480,2+3*rand(i+9),'#ffffff');path('M-200-200H2200V1300H-200ZM90 20V600Q480 650 880 600V20Q480-20 90 20Z','#3a1a3a');glow(1420,240,820,'#ffd98a',.55);line(1420,-60,1420,110,MUC,10);path('M1290 210Q1310 110 1420 110Q1530 110 1550 210Z',CM);dot(1420,212,32,'#fff3b0');sen(700,1260,2.6,{look:[.75,.75-.5*smooth((u-.9)/.6)],lid:.42,mood:.55,smile:-.22,bong:0,tay:[330,-40],giua:[210,40],rong:22,cam:()=>{g.rotate(.5);but(20,70,.2)}});box(-200,1010,2400,200,'#7a3a1a');box(-200,1010,2400,16,'#c4702a');done();vignette(.45,'#0a0620')}},
'mot-hanh-tinh'(s){const b=s.at('Used up')-.1,c=s.at("Can't be")-.15,t=s.t;
  // im lặng: một hành tinh, khoảng trống, rồi chỉ còn đường viền
  const k=smooth((t-b)/1.5),z=1+.08*t/s.d;bg('#05061f','#0b0f3a');stars({n:120,seed:171,a:.75,dx:t*6});glow(-260,540,900,'#ff9a3d',.35);camera(960,540,z);const X=960,Y=540,R=170;if(k<1){mo(1-k,()=>saoThuy(X,Y,R,{ang:PI,look:[0,0],mood:.45,smile:.02}))}
  if(k>0)for(let i=0;i<170;i++){const a=rand(i)*TAU,r=R*sqrt(rand(i+4)),q=clamp((t-b-.7*rand(i+8))/2.4);if(q<=0||q>=1)continue;mo(sin(q*PI)*.9,()=>dot(X+cos(a)*r+q*(60+260*rand(i+2)),Y+sin(a)*r-q*50*(rand(i+6)-.3),3.5*(1-q*.6)+1,i%3?'#c4b2d2':'#ffe6c8'))}
  if(k>0)mo(k*.8,()=>{g.save();g.setLineDash([13,17]);ring(X,Y,R,'#cfc2e0',4);g.restore()});done();vignette(.5,'#03041a')},
'mieng-ho-nghe-si'(s){const b=s.at('Painters')-.3,c=s.at('And some of')-.2,d=s.at('waiting to be')-.2,t=s.t;
  if(t<b){const k=t/b;bg('#070a2c','#1b1660','#5a3a7a');stars({n:120,seed:173});mt(1500,250,100,{ria:0});camera(960,540,1.04,.03*sin(t));matDat({hz:470,F:640,dz:t*2.2,seed:61,n:46,c:['#c4b2d2','#5a4686']});done();vignette(.36)}
  else if(t<c){ // nhìn thẳng xuống ba miệng hố, trong mỗi hố là một nét phấn
     const u=t-b,m=[s.at('Painters')-.15,s.at('poets')-.15,s.at('musicians')-.15],cx=lerp(600,1280,smooth(u/(c-b)));bg('#a493b8','#8d7ba6');camera(cx,540,1.12);for(let i=0;i<40;i++){const x=rand(i)*2700-300,y=rand(i+5)*1300-100,r=16+46*rand(i+9);oval(x,y,r*1.1,r,'#cfc0d6');oval(x+3,y+4,r*.95,r*.85,'#76659a')}
     for(let i=0;i<3;i++){const x=300+i*640,y=540+[-40,60,-30][i],r=[290,300,285][i],e=outBack(nhip(t,m[i],m[i]+.45));for(let j=0;j<16;j++){const a=j/16*TAU+i;line(x+cos(a)*r,y+sin(a)*r,x+cos(a)*r*(1.25+.3*rand(j+i)),y+sin(a)*r*(1.25+.3*rand(j+i)),'#cfc0d688',12)}dot(x,y,r*1.06,'#e0d4e4');dot(x+6,y+8,r*.96,'#5f4f86');dot(x+18,y+22,r*.84,'#76659a');if(e>0)[coVe,butLong,nhacNot][i](x+6,y+(i===0?10:0),1.55*e,'#fff3d8')}done();vignette(.32,'#2a1f50')}
  else{ // vách đất cắt ngang: từng lớp như trang sách, lật ra
     const u=t-c,k=smooth((t-d)/1.4),z=lerp(1.0,1.16,smooth(u/(s.d-c)));bg('#0a0d38','#2a1f6a');stars({n:100,seed:175});camera(960,lerp(520,600,smooth(u/3)),z);const C=['#c4b2d2','#a89ab8','#d8c4b0','#9a86a8','#c9a48a','#8a7698','#e0cdb8','#a08aa4'];matDat({hz:300,F:150,seed:63,c:['#b9a4c6','#a493b8'],n:20});
     for(let i=7;i>=0;i--){const y=420+i*84,mk=i<4?k*(1-i*.2):0,L=[];for(let j=0;j<=24;j++)L.push([-100+j*90,y+10*sin(j*.8+i*2)-mk*150*pow(clamp((j-10)/14),1.6)]);g.beginPath();L.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));for(let j=24;j>=0;j--)g.lineTo(L[j][0],y+100+10*sin(j*.8+i*2+2)-mk*150*pow(clamp((j-10)/14),1.6)*.86);g.closePath();fill(C[i]);smoothPts(L,false);pen(lite(C[i],.45),7);for(let j=0;j<16;j++){const x=30+j*120+40*rand(j+i*7),q=mk*150*pow(clamp((x/90-9)/14),1.6);mo(.55,()=>box(x,y+34+16*rand(j+i),40+50*rand(j+i*3),9,dark(C[i],.28),5))}}
     for(let i=0;i<3;i++)rock(300+i*240,860+60*(i%2),46,{seed:i+2,c:'#7a6890'});if(k>.3)for(let i=0;i<9;i++){const q=frac(t*.4+i/9);mo(sin(q*PI)*k,()=>dot(1300+rand(i)*560,470-q*280,6+4*rand(i+3),'#fff3b0'))}done();vignette(.38,'#1a1040')}},
'vua-toi-noi'(s){const b=s.at('a pair of')-.2,c=s.at('Their main work')-.2,t=s.t;
  const mpo=(x,y,k,r=0)=>{at(x,y,r,k);box(-78,-86,156,172,'#e9ecf7',10);box(24,-86,54,172,'#b4bcd8',10);box(-60,-66,64,56,'#ffcf5a',6);dot(-26,40,24,MUC);dot(-26,40,14,'#9fe6ff');line(78,0,140,0,THEP2,12);for(let i=0;i<4;i++){box(140+i*92,-58,86,116,'#2f63e6',5);line(183+i*92,-58,183+i*92,58,'#9fd0ff',4);line(140+i*92,0,226+i*92,0,'#9fd0ff',4)}line(-78,-30,-150,-80,THEP2,9);at(-168,-92,-.6);g.beginPath();g.ellipse(0,0,24,62,0,0,TAU);fill('#f4f6ff');g.beginPath();g.ellipse(-8,0,15,50,0,0,TAU);fill('#b4bcd8');done();done()},mio=(x,y,k)=>{at(x,y,.12,k);const w=70;for(let i=0;i<5;i++){const a=(i/5+frac(t*.35)/5-.5)*PI;const a2=((i+1)/5+frac(t*.35)/5-.5)*PI;const x0=sin(max(-PI/2,a))*w,x1=sin(min(PI/2,a2))*w;if(x1>x0)box(x0,-44,x1-x0,88,i%2?'#e9ecf7':'#7a8ac0')}oval(0,-44,w,17,'#ffffff');oval(0,44,w,15,'#b4bcd8');line(0,-58,0,-128,THEP2,7);dot(0,-132,9,CM);for(const d of[-1,1])line(d*70,0,d*(210),20*d*sin(t*2),'#dfe8f7',4);done()};
  if(t<b){ // từ mặt đất nhìn lên: hai chấm sáng mọc
     const k=smooth(t/b);bg('#04051c','#0f1248','#2a1f6a');stars({n:220,seed:177});camera(960,lerp(620,500,k),lerp(1.12,1,k));for(const d of[0,1]){const q=clamp((t+.4-d*.35)/(b+.8)),x=lerp(-60,1240,q)-d*90,y=720-sin(q*2.2)*500+d*50;for(let i=0;i<14;i++)mo(.3*(1-i/14),()=>dot(x-i*20,y+i*10*cos(q*2.4),5,'#fff3c0'));spark(x,y,30+6*sin(t*6+d),'#ffffff',t);glow(x,y,80,'#fff3c0',.7)}matDat({hz:760,F:330,seed:65,c:['#8d7ba6','#3a2a6a']});for(let i=0;i<4;i++)rock(120+i*560,1010+30*(i%2),70+30*rand(i),{seed:i+3,c:'#4a3a78'});done();vignette(.4,'#03041a')}
  else if(t<c){const u=t-b;bg('#0b1040','#1f1a66');stars({n:140,seed:178,dx:u*160});glow(1900,120,900,'#ff9a3d',.55);saoThuy(960,1900,1350,{mat:0,ang:-1.0,xoay:u*.04});camera(960,540,1.0+.03*u,-.03+.02*u);mpo(lerp(520,760,smooth(u/(c-b))),480+12*sin(t*1.3),1.5,-.12+.03*sin(t));mio(lerp(1360,1400,u/5),330+14*sin(t*1.6),1.35);done();vignette(.34,'#04051c')}
  else{ // bắt đầu việc chính: chùm đo quét trên mặt đất, ánh mắt hành tinh nhìn lên
     const u=t-c,k=smooth(u/1.4);bg('#0b1040','#241a6a');stars({n:130,seed:179});camera(960,lerp(480,540,k),lerp(1.12,1,k));saoThuy(960,1010,600,{ang:-1.9,look:[.6*sin(t*.9),-.95],mood:.2,smile:.6,xoay:u*.03});const x=960+420*sin(t*.9),y=230-40*abs(sin(t*.9));mo(.5,()=>poly([[x-20,y+60],[x+20,y+60],[x+190,650],[x-190,650]],vgrad(y,660,'#9fe6ff','#9fe6ff00')));for(let i=0;i<3;i++){const q=frac(t*.9+i/3);mo((1-q)*.8,()=>{g.beginPath();g.ellipse(x,lerp(y+70,610,q),30+150*q,8+22*q,0,0,TAU);pen('#dff8ff',6)})}mpo(x,y,.62,.06*sin(t));mio(960-460*sin(t*.9+.7),130,.6);done();tag(1540,880,'APRIL 2027',{p:s.on('April',.45,.1),size:78,b:VG,c:MUC,r:-.03});vignette(.34,'#04051c')}},
'nha-minh-nong-len'(s){const a=s.at('A swarm gives')-.15,b=s.at('One study')-.2,c=s.at('would warm Earth')-.2,n=s.at('three degrees')-.25,t=s.t;
  const nongT=(x,y,k,ph=0)=>{for(let i=0;i<3;i++){g.beginPath();for(let j=0;j<=8;j++)g.lineTo(x-40+i*40+12*sin(j*.9-t*6+i+ph),y-j*18*k);pen('#ff8a5a',8*k)}};
  if(t<b){const k=smooth((t-a)/(b-a)),z=lerp(1.08,1,smooth(t/2));bg('#ffb98a','#ff9a6a');camera(960,540,z);
     // trời đầy tấm hứng, nhìn qua cửa sổ bếp
     box(420,60,1080,640,'#f7e6c8',16);clip(()=>g.rect(456,96,1008,568),()=>{g.fillStyle=vgrad(96,664,mix('#2a7ad8','#c4567a',k),mix('#9fe0ff','#ffb06a',k));g.fillRect(450,90,1020,580);mt(1180,250,70,{ria:0});for(let i=0;i<26;i++){const x=440+rand(i)*1060+30*sin(t*.4+i),y=110+rand(i+4)*330;tam(x,y,24+34*rand(i+7),{ng:.4+.3*rand(i),rot:sin(i),xoay:i,mau:0,sang:.15,chan:0});if(i%4===0)mo(k,()=>nongT(x,y+70,.55,i))}at(0,-180);hills(790,'#5fae6a',{amp:24,seed:9});done();for(let i=0;i<4;i++)tree(540+i*280,690,.7,{seed:i,c:mix('#2fae74','#c9a04a',k*.6)})});box(950,96,20,568,'#f7e6c8');box(456,370,1008,16,'#f7e6c8');for(const d of[-1,1])path(d<0?'M400 40H560Q600 360 440 720H400Z':'M1520 40H1360Q1320 360 1480 720H1520Z','#e8433a');
     box(-200,790,2400,500,'#a85a34');box(-200,790,2400,26,'#d98a52');
     // cây kem tan, cục bơ chảy, nhiệt kế leo
     trong(640,790,0,1,()=>{box(-130,-20,260,20,'#ffffff',10);const m=k;path(`M${-70-40*m} -18Q${-70-20*m} ${-90+50*m} 0 ${-94+50*m}Q${70+20*m} ${-90+50*m} ${70+40*m} -18Z`,'#ffe27a');oval(60*m,-12,90*m,12,'#ffd23a')});
     trong(1000,790,.05*sin(t*2),1.2,()=>{path('M-40-120L0 0L40-120Z','#d99a4a');for(let i=0;i<3;i++)line(-26+i*18,-116,-8+i*10,-40,'#b87a2a',5);dot(0,-146+22*k,60*(1-.22*k),'#ff9ac0');dot(-14,-160+22*k,34*(1-.22*k),'#ffc4dc');for(let i=0;i<3;i++){const q=clamp(k*1.4-i*.15);box(-36+i*30,-130+20*k,15,20+90*q,'#ff9ac0',8)}});
     trong(1390,790,0,1.3,()=>{box(-34,-330,68,300,'#ffffff',34);dot(0,-34,52,'#ffffff');dot(0,-34,38,DO);box(-14,-60-210*lerp(.25,1,k),28,40+210*lerp(.25,1,k),DO,14);for(let i=0;i<7;i++)line(14,-300+i*34,30,-300+i*34,MUC,5)});done();vignette(.24,'#7a2a1a')}
  else{ // Trái Đất ngồi giữa các tấm hứng tỏa nhiệt như lò sưởi
     const u=t-b,k=.42*smooth((u-1.3)/2)+.58*smooth((t-c)/2),z=lerp(1.18,1,smooth(u/1.6));vuTru({c:[mix('#0b1a66','#4a1640',k),mix('#143a9e','#a83a3a',k),mix('#1d56c4','#ff8a4a',k)],seed:185,am:.4,ax:300,ay:200});camera(960,540,z,.02*sin(t*.5));mt(230,190,190,{});
     for(let i=0;i<34;i++){const a=rand(i)*TAU+t*.05,r=600+420*rand(i+4)+1300*(1-outCubic((u+.35-.07*i)/.9)),x=960+cos(a)*r,y=560+sin(a)*r*.62;if(hypot(x-960,y-560)<420)continue;tam(x,y,50+70*rand(i+7),{ng:.5+.3*rand(i),rot:a+PI/2,xoay:i,mau:0,sang:.1,chan:0});mo(.2+.8*k,()=>{glow(x,y,130,'#ff6a3a',.45)});if(i%3===0)mo(k,()=>nongT(x,y-20,.8,i))}
     const R=300;earth(960,560,R,{spin:.1+t*.02,sea:mix('#1f7fe0','#3a8ac0',k),land:mix('#45c46a','#c9b04a',k),atmo:mix('#6fd0ff','#ff8a5a',k)});clip(()=>g.arc(960,560,R,0,TAU),()=>{const h=lerp(74,26,k);oval(960,560-R,230*lerp(1,.62,k),h,'#ffffff');for(let i=0;i<4;i++){const q=frac(t*.7+i/4);mo(k*(1-q),()=>path(`M${830+i*85} ${560-R+h+q*120}q-13 22 0 28q13-6 0-28`,'#dff4ff'))}});eyes(960,540,36,{gap:3,look:[.3*sin(t*1.5),-.2],mood:.4+.6*k,iris:'#0d2347',bc:'#0d2347'});mouth(960,632,76,{smile:.2-.7*k,open:.4*k,c:'#0d2347'});for(let i=0;i<3;i++){const q=frac(t*.6+i*.33);mo(k*sin(q*PI),()=>trong(960+[-250,240,190][i],440+[0,-40,90][i]+q*110,0,1.3,()=>path('M0-26Q20 4 0 18Q-20 4 0-26','#9fe6ff')))}
     done();tag(1520,900,'< 3 °C',{p:nhip(t,n,n+.4),size:120,b:DO,c:'#fff3b0',r:-.04});vignette(.34,'#2a0a1a')}}
});

// ==== src/80-khach-hang.js
// ===== CHƯƠNG 8: KHÁCH ĐẶT HÀNG =====
KZ.enter({'lat-to-don':{type:'wipe',dir:'left',len:.6},'gan-la':{type:'cut'},'doc-lai-don':{type:'zoom',len:.6,x:960,y:420},'nhu-cu-la-the':{type:'cut'},'tien-coc-la-nang':{type:'push',dir:'down',len:.6},'bua-sang-cua-ban':{type:'wipe',dir:'up',len:.6},'tam-tren-mai':{type:'fade',len:.5,c:'#ffe9b0'},'khong-can-sao-thuy':{type:'push',dir:'up',len:.6},'bao-gia':{type:'iris',len:.6},'ca-doi-quay-mat':{type:'wipe',dir:'right',len:.6}});
// lá thật, vẽ sẵn; gốc cuống ở (0,0), ngọn hướng lên
const MLA=[['#6fcf4a','#eaffb0'],['#3fae5a','#a8e88a'],['#2a8a52','#7fd09a'],['#b8e85a','#ffffd0'],['#14503f','#2f7a5a'],['#d9a23a','#ffe9a0']];
const laAnh=i=>layer('la-that-'+i,300,460,()=>{const [c,v]=MLA[i],D='M150 452Q-8 316 34 176Q66 66 150 8Q234 66 266 176Q308 316 150 452Z';path(D,c);g.save();g.clip(new Path2D(D));path('M150 452Q308 316 266 176Q234 66 150 8Z',dark(c,.14));for(let k=0;k<7;k++)for(const d of[-1,1]){const y=400-k*54;curve(150,y,150+d*60,y-22,150+d*150,y-84,v,5);for(let j=1;j<3;j++){const p=quad([150,y],[150+d*60,y-22],[150+d*150,y-84],j*.3);curve(p[0],p[1],p[0]+d*10,p[1]+16,p[0]+d*28,p[1]+24,v,2.4)}}g.restore();curve(150,460,154,230,150,24,v,9)});
const la=(x,y,s,rot,i=0,sx=1)=>{at(x,y,rot,s*sx,s);g.drawImage(laAnh(i),-150,-452);done()};
// hướng dương non: nụ mới hé, nhụy còn xanh; k = -1 quay trái, 1 quay phải về phía nắng; n = độ sáng trời (0 đêm, 1 ngày)
function huongDuong(x,y,s,k,o={}){const {seed=1,n=1}=o,sw=.02*sin(T*1.3+seed),A=abs(k),W=1-.46*A,M=(a,b)=>mix(a,b,n);at(x,y,sw,s);const hx=58*k,hy=-330-14*(1-A);curve(0,0,-26*k,-190,hx-16*k,hy+26,M('#17503f','#2f8a4a'),19);for(const [yy,d,l] of[[-90,-1,.5],[-130,1,.56],[-205,-1,.44],[-240,1,.4]]){la(-6*k,yy,l*.62,d*(1.15-.16*k*d)+.05*sin(T*1.7+seed+yy),4);if(n>.02)mo(n,()=>la(-6*k,yy,l*.62,d*(1.15-.16*k*d)+.05*sin(T*1.7+seed+yy),yy<-180?1:2))}
  at(hx,hy,.42*k);const X=(a,r)=>cos(a)*r*W,x1=M('#17503f','#3f9a4a'),x2=M('#1d6148','#5fb85a'),p1=M('#7a5a3a','#ffc52e'),p2=M('#8a6a3f','#ffdf5a');
  oval(-24*k,0,50*W+10*A,54,x1); // đài hoa phía sau
  for(let i=0;i<13;i++){const a=i/13*TAU;at(X(a,50)-12*k,sin(a)*54,atan2(sin(a),cos(a)*W)+PI/2);path('M-17 14Q-10-34 0-52Q10-34 17 14Z',i%2?x1:x2);done()}
  for(let i=0;i<16;i++){const a=i/16*TAU+.2;at(X(a,44)+6*k,sin(a)*48,atan2(sin(a),cos(a)*W)+PI/2);path('M-11 8Q-11-20 0-32Q11-20 11 8Z',i%2?p1:p2);done()}
  oval(12*k,0,45*W,48,M('#33503a','#7fa83a'));oval(16*k,-3,33*W,36,M('#3f5a3f','#b8cf4a'));for(let i=0;i<14;i++){const r=sqrt(i+.5)*8.4,a=i*2.4;dot(16*k+cos(a)*r*W,-3+sin(a)*r,3.2,M('#4a684a','#eaf08a'))}done();done()}
const nhaPin=(x,y,s,c,p,o={})=>{at(x,y,0,s);box(-120,-150,240,150,c);box(40,-150,80,150,dark(c,.14));box(-84,-100,54,54,'#ffe9a0');box(-60,-100,6,54,'#ffffff');box(60,-86,44,86,'#7a3a2a');poly([[-150,-144],[-104,-250],[104,-250],[150,-144]],o.mai||'#c4502f');poly([[-150,-144],[-104,-250],[-92,-250],[-134,-144]],lite(o.mai||'#c4502f',.2));if(p>0)for(let r=0;r<2;r++)for(let i=0;i<4;i++){const e=clamp(p*2.2-(i+r*2)*.22);if(e<=0)continue;const y0=-236+r*44,x0=-88+i*46-r*8+(r?-3:0);at(x0+20,y0+38,0,1,outBack(e));poly([[-20,0],[-17,-38],[21,-38],[22,0]],'#1d3a9a');poly([[-20,0],[-17,-38],[0,-38],[-8,0]],'#4f8dff');line(-18,-19,21,-19,'#bfe0ff',2);done()}done()};
KZ.film({
'lat-to-don'(s){const b=s.at('I picked up')-.2,c=s.at('to write my')-.2,d=s.at('And I turned')-.15,t=s.t;
  // buồng lái, nắng thấp xiên qua kính trước
  const k=smooth((t-b)/1.2),f=clamp((t-d)/2.1),q=smooth(f),z=lerp(1,1.24,smooth((t-c)/3));bg('#2a1a5a','#a8506a','#ffb06a');stars({n:50,seed:201,a:.5});camera(lerp(960,1090,smooth((t-c)/3)),lerp(540,500,smooth((t-c)/3)),z);mt(1540,300,120,{ria:0});path('M-200-300H2300V1300H-300ZM150 60L90 760Q960 850 1840 760L1780 60Q960-20 150 60Z','#7a3416');path('M150 60L90 760Q960 850 1840 760L1780 60Q960-20 150 60Z','#c4602a',20);for(let i=0;i<3;i++)mo(.17,()=>poly([[1500+i*50,300],[1560+i*50,300],[700+i*210,1300],[420+i*210,1300]],'#ffe9a0'));path('M-300 800Q960 900 2300 800V1300H-300Z','#8a3a18');path('M-300 800Q960 900 2300 800V834Q960 936-300 834Z','#e0803a');
   // tờ đơn: đứng yên → rút bút → lật thật chậm → dừng lại một nhịp ở mặt sau
   const mat=q>.5?1:0,sx=max(.03,abs(cos(q*PI))),X=lerp(1330,1150,k),Y=lerp(860,470,k)+6*sin(t*1.1)*(1-f),sang=q>.5?.25*smooth((q-.5)/.5):0;
   if(mat)glow(X,Y,520,'#eaffb0',.35*sang*4);don(X,Y,lerp(1.1,1.85,k),lerp(.5,-.05,k)+.1*sin(q*PI),{sx,mat,can:1,chu:2,cong:.55,sang,rung:.4*(1-f)});
   if(f<1){const px=t<c?2300:lerp(2300,X+190,smooth((t-c)/.7));const roi=t>d?pow(t-d,2)*900:0;at(px+20*sin(t*5)*(t<d),Y-20+roi,.55+(t>d?(t-d)*2:0));poly([[0,0],[18,-50],[-18,-50]],KEM);poly([[0,0],[7,-18],[-7,-18]],MUC);box(-19,-330,38,282,VG,4);box(-19,-370,38,44,'#ff8fa0',8);done()}
   // chủ thầu nhìn từ sau lưng, qua vai
   sen(330,1290,2.25,{look:[.85,lerp(.2,-.35,k)],lid:lerp(.42,.05,smooth((q-.4)/.3)),mood:.4+.4*q,smile:lerp(-.25,-.05,q),bong:0,tay:[(X-150*max(.2,sx)-330)/2.25,(Y+130-1290)/2.25],giua:[200,-120],rong:24});done();vignette(.38,'#1a0a2a')},
'gan-la'(s){const b=s.at("It's a leaf")-.12,c=max(s.at('been eating')-.05,b+1.5),t=s.t;
  if(t<b){ // sát mặt lá, nắng xuyên qua: chỉ có gân
     bg('#5fae2a','#a8dc4a','#5fae2a');glow(1180,430,900,'#fdffc0',.95);camera(960,540,1.04+.025*t,-.32);const V='#f6ffc8';line(-300,620,2300,470,'#4a8a2499',74);line(-300,612,2300,462,V,52);for(let i=0;i<8;i++){const x=-120+i*320,y=lerp(612,462,(x+300)/2600);for(const d of[-1,1]){curve(x,y,x+170,y+d*210,x+430,y+d*760,'#4a8a2466',34);curve(x,y,x+170,y+d*210,x+430,y+d*760,V,21);for(let j=1;j<7;j++){const p=quad([x,y],[x+170,y+d*210],[x+430,y+d*760],j*.14),u=140+20*rand(i+j);curve(p[0],p[1],p[0]+u*.6,p[1]+d*10,p[0]+u,p[1]+d*(50+30*rand(j)),V,9);curve(p[0],p[1],p[0]-u*.3,p[1]+d*60,p[0]-u*.1,p[1]+d*120,V,7)}}}
     for(let i=0;i<90;i++){const x=rand(i)*2300-200,y=rand(i+7)*1300-100;mo(.35,()=>poly(Array.from({length:6},(_,j)=>[x+cos(j/6*TAU)*34,y+sin(j/6*TAU)*30]),'#eaffb0',3,true))}done();vignette(.34,'#1f4a12')}
  else if(t<c){const u=t-b,k=outCubic(u/.8);bg('#1f6a4a','#7fbf4a','#ffe9a0');glow(960,480,1000,'#ffffd0',.95);rays(960,480,{n:16,a:.16,sp:.01,c:'#ffffff'});camera(960,540,lerp(3.2,1,k),lerp(-.32,0,k));don(960,530,2.35,-.06,{mat:1,can:1,sang:1,cong:.4,rung:.4});done();for(let i=0;i<12;i++){const q=frac(t*.25+rand(i));mo(sin(q*PI)*.9,()=>dot(rand(i+4)*1920,1000-q*900,6+5*rand(i),'#ffffd8'))}vignette(.26,'#12402a')}
  else{ // mặt chủ thầu: mép còn dính mẩu lá, thôi nhai
     const u=t-c,e=s.at('eating')-.1,n=t<e?1:0,im=smooth((t-e)/.3);bg('#2f9a6a','#a8dc7a');glow(1500,200,900,'#ffffc0',.7);camera(lerp(960,1010,smooth(u/2)),lerp(540,520,smooth(u/2)),lerp(1,1.13,smooth(u/2)));sen(620,1390,3.35,{look:[lerp(.5,.05,im),lerp(.5,.0,im)],lid:lerp(.2,0,im),mood:lerp(0,1,im),smile:lerp(.2,-.35,im),nhai:n*.9,open:0,shut:im>.5?0:undefined,cao:1.02,lac:0,bong:0,tay:[322,-150],giua:[270,60],cam:()=>{at(0,0,0,.31);don(150,-60,1.35,.16,{mat:1,can:1,sang:.4,cong:.4});done()}});at(1345,905,.7);poly([[-46,-30],[34,-38],[58,6],[20,40],[-30,30]],'#4fae5b');line(-40,0,52,2,'#d5f2a8',7);done();if(t>e&&t<e+1.2)for(let i=0;i<3;i++){const q=t-e;dot(1330+i*30-q*50*(i-1),940+q*q*500+i*20,12,'#4fae5b')}done();vignette(.28,'#0f402a')}},
'doc-lai-don'(s){const b=s.at('A huge crowd')-.3,c=s.at('Each one')-.2,d=s.at('and uses it')-.15,t=s.t;
  if(t<c){ // cùng một thế trận: bầy tấm hứng hóa thành tán lá nhìn từ dưới lên
     const X=960,Y=500,w=smooth((t-b)/1.6);bg(mix('#12318f','#8fdcf0',w),mix('#1d56c4','#d9f6d0',w));if(w<1)mo(1-w,()=>stars({n:100,seed:203}));camera(960,540,1.12-.1*t/c,.05*t);glow(X,Y,1100,'#fff3b0',.95);if(w<1)mo(1-w,()=>mt(X,Y,120,{ria:0}));mo(w,()=>{dot(X,Y,105,'#fffbe0');rays(X,Y,{n:18,a:.2,sp:.008})});
     const Q=[];for(let i=0;i<96;i++){const r=190+sqrt(i+.5)*98,a=i*2.39996;Q.push([r,a,i])}
     for(const [r,a,i] of Q){const x=X+cos(a)*r*1.12,y=Y+sin(a)*r*.86,f=smooth((t-b-.9*(r-200)/900)/.55),sz=.32+r/1500,sw=.06*sin(t*1.3+i);if(f<.5)tam(x,y,r*.115+14,{ng:.75*max(.05,1-f*2),rot:a,xoay:i,mau:i%2,sang:.7,chan:0});else la(x-cos(a)*150*sz,y-sin(a)*150*sz,sz*.95,a+PI/2+sw,[0,1,3,1,2][i%5],max(.05,f*2-1))}
     for(let i=0;i<4;i++){const a=.6+i*1.6;curve(X+cos(a)*1300,Y+sin(a)*1300,X+cos(a+.2)*700,Y+sin(a+.2)*700,X+cos(a)*430*lerp(3,1,w),Y+sin(a)*400*lerp(3,1,w),'#5a3f2a',26)}done();vignette(.3,'#0a3a2a')}
  else{ // thân non: hạt nắng rơi lên lá, lá bơm xuống thân, thân nở thêm lá mới
     const u=t-c,v=t-d,cao=lerp(0,520,smooth(v/2.6));bg('#5fd0e0','#c4f0c8','#ffe9a0');mt(1560,210+cao*.12,130,{ria:0});for(let i=0;i<9;i++)mo(.4,()=>dot(rand(i)*1920,rand(i+3)*1080+cao*.2,60+90*rand(i+5),'#ffffff55'));camera(960,540-cao*.75,1.02);for(let i=0;i<9;i++)tree(i*250-60,1180,1.1+.4*rand(i),{seed:i,c:i%2?'#3f9a5a':'#2f8a52'});
     curve(960,1300,930,800,960,520-cao*1.05,'#2f8a4a',44);curve(950,1300,920,800,952,520-cao*1.05,'#6fcf4a',12);
     const L=[[860,-1,1.7,-9],[790,1,1.75,-9],[560,-1,1.25,-9],[500,1,1.1,-9],[290,-1,1.05,.1],[190,1,1.0,.65],[10,-1,.85,1.2],[-80,1,.75,1.7]];for(const [i,[y,dr,sz,t0]] of L.entries()){const e=t0<0?1:outBack((v-t0)/.7);if(e<=0)continue;la(944+dr*8,y,sz*e,dr*(1.12+.08*sin(t*1.4+i))*lerp(.25,1,min(1,e)),i<4?i%2:3)}
     for(let i=0;i<22;i++){const q=frac(t*.8+rand(i)),[y,dr,sz]=L[i%4],tx=944+dr*(200+180*rand(i+3))*sz*.8,ty=y-90*sz-60*rand(i+6);mo(sin(q*PI),()=>dot(lerp(1560,tx,q),lerp(200,ty,q),13,'#fffbe0'));if(q>.9)glow(tx,ty,70,'#ffffd0',.8)}for(let i=0;i<8;i++){const q=frac(t*.7+i/8);dot(952,lerp(880,520-cao,q),11,'#ffffa0')}
     done();vignette(.22,'#0f5a3a')}},
'nhu-cu-la-the'(s){const b=s.at('Living things')-.4,n=s.at('at least')-.1,c=s.at('The first ones')-.25,t=s.t;
  if(t<b){ // lao vào giọt nước đọng trên lá
     const k=inCubic(t/b),z=lerp(1,5.2,k);bg('#3fae5a','#2a8a52');camera(lerp(960,1120,smooth(t/b)),lerp(540,560,smooth(t/b)),z);for(let i=0;i<7;i++)for(const d of[-1,1])curve(i*330-300,560,i*330-120,560+d*160,i*330+140,560+d*620,'#a8e88a',13);line(-300,560,2300,560,'#c8f4a8',34);for(const [x,y,r] of[[420,300,70],[1560,820,96],[640,860,54],[1120,560,180]]){softShadow(x+r*.2,y+r*.5,r*1.1,r*.6,.4);dot(x,y,r,'#5ac48a');dot(x-r*.05,y-r*.05,r*.94,'#8fe0b8');dot(x+r*.18,y+r*.22,r*.66,'#c4ffd8');shine(x,y,r,.9)}for(let i=0;i<7;i++)dot(1120+(rand(i)-.5)*180,560+(rand(i+3)-.5)*180,7,'#2a8a52');done();mo(k*k*.8,()=>bg('#8fe0b8'));vignette(.3,'#0a3a22')}
  else if(t<c){ // vi khuẩn lam gấp đôi, đúng thế xếp của những tấm hứng ở cảnh "hai thành bốn"
     const u=t-b,D0=[0,.8,1.6,2.35,3.05,3.7,4.3,4.85,5.4];let k=0;while(k<D0.length-1&&u>=D0[k+1])k++;const f=k?outCubic(clamp((u-D0[k])/.45)):1,N=pow(2,k),N0=k?pow(2,k-1):1,lv=k-1+f,z=1.55*pow(2,-lv*.4);bg('#0f6a6a','#2aa68a','#a8e8b0');lightShafts({n:5,c:'#ffffd0',a:.2,h:1200});bubbles(16,{c:'#dfffe8',a:.4});const D=190*z;
     for(let i=N-1;i>=0;i--){const e=i<N0?1:outBack(f),ch=i<N0?i:i-N0,P0=j=>{const r=sqrt(j+.35)*D,a=j*2.39996;return[960+cos(a)*r+7*sin(t*1.3+j),540+sin(a)*r+7*cos(t*1.1+j)]},p1=P0(i),p0=P0(ch),x=lerp(p0[0],p1[0],i<N0?1:f),y=lerp(p0[1],p1[1],i<N0?1:f),R=D*.88*(i<N0?1:lerp(.6,1,f));if(R>22){dot(x+R*.05,y+R*.07,R,'#1a6a4a');dot(x,y,R*.96,'#4fc46a');mo(.8,()=>{for(let q=0;q<4;q++)ring(x-R*.04,y-R*.04,R*(.82-q*.15),'#2f9a52',R*.045)});dot(x-R*.06,y-R*.06,R*.3,'#c4f48a');oval(x-R*.42,y-R*.5,R*.2,R*.11,'#eaffd8',-.6);if(R>60){eyes(x,y-R*.06,R*.13,{gap:2.9,look:[.2*sin(t+i),-.5],iris:'#0f3f2a'});mouth(x,y+R*.2,R*.28,{smile:.9,c:'#0f3f2a'})}}else{dot(x,y,R*.95,i%3?'#4fc46a':'#7fdc6a');dot(x-R*.2,y-R*.2,R*.35,'#d8ffa8')}}
     tag(960,930,'1,750,000,000 years',{p:nhip(t,n,n+.4),size:84,b:'#0f3f3a',c:'#eaffb0',r:-.02});vignette(.34,'#04302a')}
  else{ // bờ biển cổ: chưa có cây cỏ nào, chỉ nước hơi ngả xanh
     const u=t-c,k=smooth(u/(s.d-c));bg('#e8865a','#ffc48a','#ffe9b8');mt(1450,330,100,{ria:0});dot(420,230,84,'#fff3e0');dot(440,220,84,'#f6b07a');camera(960,lerp(660,540,k),lerp(1.35,1,k));peaks(620,'#8a4a4a',{n:5,h:330,seed:6,snow:null});poly([[1180,560],[1240,300],[1310,300],[1390,560]],'#6a3a42');smoke(1275,300,{n:9,h:240,w:26,c:'#b98a8a',lean:160});water(600,'#3a9a9a',{amp:6,a:1});glow(760,860,760,'#7fdc6a',.6);for(let i=0;i<11;i++){const x=80+i*185+40*(rand(i)-.5),y=790+150*rand(i+4),r=60+50*rand(i+8);oval(x,y+r*.35,r*1.5,r*.35,'#2a7a7a');path(`M${x-r} ${y+r*.3}Q${x-r*1.05} ${y-r*.8} ${x} ${y-r*.8}Q${x+r*1.05} ${y-r*.8} ${x+r} ${y+r*.3}Z`,'#8a6a5a');curve(x-r*.8,y-r*.4,x,y-r*1.05,x+r*.8,y-r*.4,'#7fbf5a',r*.2)}for(let i=0;i<50;i++)mo(.35+.45*sin(t*2+i)**2,()=>dot(rand(i)*2000,720+340*rand(i+3),3.5,'#eaffa0'));done();vignette(.3,'#5a1f2a')}},
'la-cung-bay'(s){const b=s.at('Every leaf')-.1,c=s.at('Together')-.35,t=s.t;
  if(t<c){ // một lần lùi máy liền mạch: lá → cây → rừng → lục địa → Trái Đất → quỹ đạo
     const Z=clamp(t/(c-.7))*5.0+0,B=4.6,sc=i=>pow(B,i-Z),vis=i=>{const k=sc(i),lo=i===4?.05:.24;return k<lo||k>B*1.7?0:clamp((k-lo)/(i===4?.12:.3))*(i===5?1:clamp((B*1.7-k)/3))};
     bg('#0a0f3a','#12318f');
     const lop=[()=>{la(960,980,2.05,.03*sin(t*2),0);for(let i=0;i<4;i++)dot(880+i*56,560+60*sin(i*2),12,'#eaffd8')},
      ()=>{g.fillStyle='#1d5a3f';g.fillRect(-2600,-2600,7200,6200);for(let i=0;i<46;i++){const a=i*2.4,r=1000+sqrt(i)*210;dot(960+cos(a)*r,540+sin(a)*r*.8,330,['#2a7a4a','#2f8a4a','#256e45'][i%3])}for(let i=259;i>=0;i--){const a=i*2.4,r=sqrt(i)*43;la(960+cos(a)*r,540+sin(a)*r,.36,a+PI/2+.1*sin(t*2+i),i<90?[0,1,0,3][i%4]:[1,2,1,0][i%4])}},
      ()=>{g.fillStyle='#2f8a4a';g.fillRect(-2000,-2000,5900,5000);for(let i=0;i<340;i++){const x=(rand(i)-.5)*3400+960,y=(rand(i+500)-.5)*2300+540,r=90+70*rand(i+9);dot(x+18,y+24,r,'#1d6a3f');dot(x,y,r,['#3fae5a','#54c46a','#2f9a52','#6fcf4a'][i%4]);dot(x-r*.25,y-r*.28,r*.5,'#ffffff22')}dot(960,540,150,'#3fae5a');dot(935,510,80,'#7fdc6a')},
      ()=>{g.fillStyle='#1f7fe0';g.fillRect(-3000,-3000,8000,7000);smoothPts(blobPts(960,540,1250,{n:18,amp:.2,seed:4,t:0,sy:.75}));fill('#e8d08a');smoothPts(blobPts(960,540,1190,{n:18,amp:.2,seed:4,t:0,sy:.75}));fill('#54b85a');for(let i=0;i<50;i++){const a=i*2.4,r=sqrt(i)*150;smoothPts(blobPts(960+cos(a)*r,540+sin(a)*r*.7,110+70*rand(i),{seed:i,t:0,amp:.2}));fill(i%4===3?'#c9b85a':i%2?'#2f8a4a':'#3fa052')}g.beginPath();g.moveTo(200,-200);g.bezierCurveTo(500,300,700,400,1100,700);g.bezierCurveTo(1300,860,1350,1000,1700,1400);pen('#3a9af0',22);for(let i=0;i<7;i++)cloud(200+i*330+t*20,260+500*rand(i),1.5,'#ffffff')},
      ()=>{glow(960,540,900,'#6fd0ff',.35);earth(960,540,430,{spin:.5+t*.012,ang:-.4})},
      ()=>{const x0=960,y0=540,X=x0-1900,Y=y0+90;g.beginPath();g.ellipse(X,Y,1905,700,0,0,TAU);pen('#cfe8ff88',9);for(let i=0;i<40;i++){const a=-.04-i*.035;mo(1-i/40,()=>dot(X+cos(a)*1905,Y+sin(a)*700,20*(1-i/60),'#7fdc6a'))}mt(X,Y,520,{ria:1});earth(x0,y0,95,{spin:.5+t*.012,ang:PI})}];
     const cuoi=smooth((Z-4.35)/.65);if(Z>3.2)stars({n:150,seed:211,a:smooth((Z-3.2)/.8)});for(let i=5;i>=0;i--){const v=vis(i),k=sc(i);if(v<=0)continue;mo(v,()=>{const cx=lerp(960,1650,i===5?cuoi:Z>4?smooth((Z-4.35)/.65):0);g.save();g.translate(cx,540);g.scale(k,k);g.rotate(.12*(i-Z));g.translate(-960,-540);lop[i]();g.restore()})}vignette(.3)}
  else{ // nắng rơi: rừng và biển xanh hứng nhiều hạt, thành phố chỉ một
     const u=t-c,m=s.at('several times')-.3;bg('#5fc8f0','#c4f0e0','#ffe9b0');mt(960,120,110,{ria:0});clouds(5,{y0:80,y1:300,seed:8});camera(960,540,1.14-.12*smooth(u/(s.d-c)));for(let L=0;L<3;L++)hills(620+L*70,['#7fcf8a','#5fbf6a','#3fa052'][L],{amp:46,seed:L+12});
     for(let i=0;i<26;i++){const x=-60+(i%13)*88+30*rand(i),y=800+floor(i/13)*150;tree(x,y,.95+.35*rand(i+3),{seed:i,c:['#2fae74','#54c46a','#3fae5a'][i%3]})}at(1190,0);city(930,{c:'#5a5ac4',n:9,h:340,seed:5,lit:.6,dx:0});done();box(1150,925,1100,300,'#4a4aa0');box(-300,945,1460,300,'#2f8a4a');
     for(let i=0;i<7;i++){const cua=i>0,t0=.15+i*.5,q=clamp((u-t0)/.9),x1=cua?-40+i*165:1560,y1=cua?610+50*(i%2):520;if(q<=0)continue;const x=lerp(960,x1,smooth(q)),y=lerp(150,y1,inCubic(q))+(q>=1?8*sin(t*3+i):0);glow(x,y,150,'#fff3b0',.85);dot(x,y,56,'#ffc52e');dot(x-9,y-10,40,'#fff0a0');eyes(x,y-6,9,{gap:3,look:[0,.3],iris:'#7a3a0a'});mouth(x,y+13,20,{smile:.8,c:'#7a3a0a'});if(q>=1)shock(x,y,u-t0-.9,{r:170,dur:.5,w:14})}
     leafy(-20,1130,1.4,.5,{a:'#1f8a5a',b:'#54c46a'});done();vignette(.2)}},
'tien-coc-la-nang'(s){const b=s.at('Coal is old')-.15,m=s.at('Sunlight, caught')-.2,p=s.at('and put away')-.25,c=s.at("We've been spending")-.2,t=s.t;
  if(t<b){const k=t/b;bg('#ff9a4a','#c4456a');rays(960,540,{n:16,a:.12,c:'#ffffff',sp:.01});camera(960,540,1+.12*k);than(960,590,3.1,{rot:.06*sin(t*2)});gang(500,820,1.8,{ben:-1,rot:.5});gang(1420,820,1.8,{rot:-.5});done();vignette(.3,'#4a0f2a')}
  else if(t<c){ // bên trong cục than: đầm lầy cổ, rồi đất phủ xuống từng lớp
     const u=t-b,mo_=outCubic(u/.8),v=smooth((t-p+1)/2.1),r=lerp(120,1500,mo_);bg('#1b1e3a');clip(()=>{const P0=[[-1,.3],[-.85,-.4],[-.35,-.8],[.25,-.85],[.8,-.5],[1,.1],[.85,.6],[.3,.8],[-.5,.78]];poly2(P0.map(([x,y])=>[960+x*r*1.1,560+y*r]))},()=>{const dy=-v*330;g.fillStyle=vgrad(0,900+dy,'#ffd98a','#c4e87a','#5fae5a');g.fillRect(-10,-10,1940,1100);at(0,dy);mt(1380,220,120,{ria:0});lightShafts({n:6,c:'#ffffd0',a:.32,h:1100});
       for(let i=0;i<9;i++){const x=60+i*230,h=620+160*rand(i);box(x-20,860-h,40,h,'#6a4a3a',12);for(let j=0;j<9;j++)line(x-20,860-h+j*70,x+20,840-h+j*70,'#8a6a4a',5);for(let j=0;j<9;j++){const a=-PI/2+(j-4)*.36;at(x,868-h,a+PI/2+.05*sin(t*1.5+i+j));for(let q=0;q<7;q++)for(const d of[-1,1]){at(0,-30-q*26,d*1.05);oval(0,-26+q*2,8,28-q*2.6,j%2?'#2f9a52':'#54b85a');done()}line(0,0,0,-215,'#2a7a42',7);done()}}
       for(let i=0;i<7;i++)trong(140+i*290,890,0,1.2+.4*rand(i),()=>{for(let j=0;j<7;j++)la(0,0,.42,(j-3)*.42+.05*sin(t+i),j%2?1:0)});
       for(let i=0;i<18;i++){const q=frac(t*.45+rand(i));mo(sin(q*PI),()=>dot(rand(i+4)*1920,160+q*640,13,'#fffbe0'))}water(890,'#3f8a6a',{amp:7,a:.95});trong(lerp(2150,-350,clamp((u-.5)/2.8)),430+60*sin(u*3),-.12+.08*sin(u*4),1.5,()=>{for(const d of[-1,1])for(const e of[0,1]){at(-20+e*46,0,d*(.18+.3*abs(sin(t*30+e)))-(d>0?0:0));oval(0,d*-120,24,120,'#e6fbffbb');curve(0,0,2,d*-120,0,d*-230,'#8fc4c4',4);done()}for(let i=0;i<8;i++)oval(40+i*30,2+i*2,20,12-i*.7,i%2?'#1f7a8a':'#2fa0a8');oval(-8,0,46,24,'#1f6a7a');dot(-56,0,24,'#2fa0a8');dot(-64,-10,14,'#c4456a');dot(-60,10,12,'#c4456a')});
       // trên nóc là đất đá phủ xuống, dưới là vỉa than sáng âm ỉ
       done();if(v>0){for(let i=0;i<4;i++){const e=smooth(v*4.4-i*.8);if(e<=0)continue;const y=lerp(-420,460-i*150,e);path(`M-20 -900H1940V${y}Q1500 ${y+26} 960 ${y}Q400 ${y-24}-20 ${y}Z`,['#4a3a5a','#7a5a5a','#a87a5a','#c99a6a'][i]);for(let j=0;j<12;j++)oval(80+j*160+60*rand(i+j),y-90+50*rand(j+i*5),30,9,'#00000022')}const y=lerp(1200,500,smooth(v*1.2));if(v>.55)mo((v-.55)*7,()=>{at(0,lerp(260,0,smooth((v-.55)/.45)));box(-20,470,1960,220,'#15182f');for(let j=0;j<26;j++)poly([[j*80-20,480],[j*80+30,480+40*rand(j)],[j*80+60,690],[j*80,690]],j%2?'#262b52':'#1d2145');for(let j=0;j<11;j++)glow(100+j*180,580,90,'#ffc52e',.55+.25*sin(t*2+j));box(-20,690,1960,700,'#3a2a4a');for(let j=0;j<14;j++)oval(60+j*150,760+230*rand(j),34,10,'#2a1f3a');done()})}});
     if(mo_<1)for(let i=0;i<14;i++){const a=i/14*TAU,q=u*1200;trong(960+cos(a)*(150+q),560+sin(a)*(120+q),u*5+i,1.6,()=>poly([[-40,-26],[34,-34],[46,20],[-20,36]],i%2?'#363b66':'#1b1e3a'))}vignette(.32,'#14122a')}
  else{ // xúc than vào lò: nắng cũ bung ra thành điện
     const u=t-c,k=smooth(u/1.8);bg('#1a1448','#5a2a5a','#ff8a4a');stars({n:60,seed:215});camera(lerp(960,1040,k),lerp(650,630,k),lerp(1.42,1.26,k));at(960,0);city(760,{c:'#2a2266',n:12,h:360,seed:22,lit:.75*k+.1,dx:200});done();for(let i=0;i<3;i++){const x=1240+i*230;path(`M${x-46} 780L${x-30} 330H${x+30}L${x+46} 780Z`,'#3a2a5a');box(x-34,350,68,34,DO);smoke(x,326,{n:11,h:330,w:40,c:'#6a5a7a',lean:150})}box(-200,760,2500,400,'#241a4a');
     box(1050,560,560,360,'#4a3a6a',14);box(1100,650,250,220,'#ff8a2e',20);glow(1225,760,420,'#ffb52e',.9);for(let i=0;i<4;i++)flame(1140+i*56,860,.95+.15*sin(t*11+i),{seed:i});for(let i=0;i<5;i++)box(1104+i*56,650,12,220,'#2a1f4a');
     path('M-200 1200V900Q160 700 560 860Q700 930 760 1200Z','#15182f');for(let i=0;i<30;i++){const x=rand(i)*740-40,y=870+260*rand(i+3);poly([[x-34,y],[x-10,y-30],[x+30,y-18],[x+36,y+16],[x-8,y+28]],i%3?'#262b52':'#363b66')}
     const q=frac(u*.72),px=q<.45?lerp(620,900,smooth(q/.45)):lerp(900,620,smooth((q-.45)/.55)),py=q<.45?lerp(900,700,smooth(q/.45)):lerp(700,900,smooth((q-.45)/.55));at(px,py,-.3+(q<.45?.3:0));box(-420,-16,360,32,'#a86a3a',12);path('M-80-70H90Q130 0 90 70H-80Q-60 0-80-70Z',THEP);if(q<.42)than(10,-60,.55,{xi:1});done();gang(px-290,py+60,1.3,{ben:-1,rot:.9});if(q>.4)for(let i=0;i<9;i++){const w=(q-.4)*1.6;dot(1225+(rand(i)-.5)*500*w,740-w*520*rand(i+3),16*(1-w),'#fff3b0')}
     done();vignette(.34,'#0f0a2a')}},
'bua-sang-cua-ban'(s){const b=s.at('Whatever you')-.1,c=s.at('started as')-.3,d=s.at('This customer')-.2,t=s.t,da='#c98a5a';
  const banh=(x,y,k,r=0,can=0)=>{at(x,y,r,k);path('M-130 90V-40Q-170-60-150-110Q-120-150 0-146Q120-150 150-110Q170-60 130-40V90Q130 110 110 110H-110Q-130 110-130 90Z','#b8702a');path('M-112 84V-46Q-146-66-130-102Q-104-130 0-128Q104-130 130-102Q146-66 112-46V84Q112 94 100 94H-100Q-112 94-112 84Z','#ffe2a8');for(let i=0;i<16;i++)oval((rand(i)-.5)*190,(rand(i+3)-.5)*170-8,7+6*rand(i),5,'#e8bf7a');if(can)for(const [x1,y1,r1] of[[132,-104,42],[96,-140,34]])dot(x1,y1,r1,'#e8b27a');done()};
  const ban=()=>{box(-200,-200,2400,1500,'#ffcf8a');for(let i=0;i<14;i++)for(let j=0;j<8;j++)if((i+j)%2)box(i*150-100,j*150-60,150,150,'#ffbe6a')};
  if(t<c){ // góc nhìn của bạn: bàn ăn sáng, găng tay đã tháo
     const k=smooth(t/.8);ban();camera(960,540,1.05-.04*t/c);poly([[1500,-200],[2300,-200],[1100,1300],[200,1300]],'#ffffff33');const dia=(x,y,r,c1)=>{softShadow(x+14,y+24,r*1.1,r*1.05,.3);dot(x,y,r,'#ffffff');dot(x,y,r*.78,c1||'#eef4ff')};
     trong(240,170,-.3,1,()=>{gangPhang(0,0)});dia(470,420,190);oval(450,410,96,86,'#ffffff');dot(450,404,46,'#ffb52e');oval(540,470,60,34,'#ff7a4a',.5);dia(1460,360,170);for(let i=0;i<5;i++)dot(1410+(i%3)*56,330+floor(i/3)*60,34,['#e8433a','#f2557c'][i%2]);for(let i=0;i<5;i++)la(1410+(i%3)*56,306+floor(i/3)*60,.09,i,1);dot(1640,760,120,CB);dot(1640,760,98,'#6a3a1f');mo(.5,()=>curve(1600,730,1640,700,1690,740,'#ffffff',9));
     const y=lerp(1000,650,k)+6*sin(t*2);banh(960,y,1.75,.04*sin(t*1.6),t>b?1:0);gang(670,y+170,1.55,{ben:-1,rot:.35,c:da});gang(1250,y+170,1.55,{rot:-.35,c:da});done();vignette(.22,'#8a4a0f')}
  else if(t<d){ // tua ngược: bánh → bột → hạt → lúa xanh → nắng
     const u=(t-c)/(d-c),j=min(3,floor(u*4)),f=u*4-j;bg(['#ffcf8a','#ffe2b0','#f2c84a','#8fdcf0'][j],['#ffb06a','#f7c88a','#d9a23a','#5fb84a'][j]);const z=1+.12*f;camera(960,540,z);rays(960,540,{n:18,a:.14,sp:-.12});
     if(j===0){for(let i=0;i<9;i++){const a=i/9*TAU;banh(960+cos(a)*60*f*5,560+sin(a)*60*f*4,1.9*(1-.75*f),a*f*2)}}
     if(j===1){for(let i=0;i<70;i++){const a=rand(i)*TAU,r=(1-f*.6)*520*sqrt(rand(i+4));mo(.85,()=>dot(960+cos(a)*r*1.4,560+sin(a)*r,40+70*rand(i+7),i%3?'#ffffff':'#fff0d0'))}for(let i=0;i<40;i++){const a=rand(i+30)*TAU,r=lerp(900,160,f)*rand(i+9);at(960+cos(a)*r,560+sin(a)*r,a);oval(0,0,30,15,'#d99a3a');line(-24,0,24,0,'#a86a1f',4);done()}}
     if(j>=2){const xanh=j===3?1:f;if(j===3){mt(960,240,150,{ria:0})}for(let L=0;L<3;L++)for(let i=0;i<20;i++){const x=i*110-60+40*rand(i+L*9),y=1120+L*40,h=(520+150*rand(i+L))*(.75+L*.14),sw=22*sin(t*2+i*.6),C=mix(['#c48a2a','#e0a93a','#f2c84a'][L],['#2f8a4a','#3fae5a','#6fcf4a'][L],xanh);curve(x,y,x,y-h*.6,x+sw,y-h,C,13);for(let q=0;q<6;q++)for(const d1 of[-1,1]){at(x+sw*(1-q*.03),y-h+q*30,d1*.5);oval(d1*13,0,11,24,q%2?C:lite(C,.2));done()}curve(x,y-h*.35,x+70,y-h*.6,x+130,y-h*.42,C,12)}if(j===3)for(let i=0;i<26;i++){const q=frac(t*1.1+rand(i));mo(sin(q*PI),()=>dot(lerp(960,rand(i+4)*1920,q),lerp(250,760,q),15,'#fffbe0'))}}
     done();if(f<.16)dim((.16-f)*2.5,'#ffffff');vignette(.24,'#5a3a0f')}
  else{ // bên kia bàn: chủ thầu với đĩa rau, chưa dám nhai
     const u=t-d,z=lerp(1.12,1,smooth(u/1.5)),day_=smooth((u-1.5)/1.1);bg('#ffd98a','#ffb06a');camera(960,540,z);box(330,50,1260,600,'#fff3d8',16);clip(()=>g.rect(364,84,1192,532),()=>{bg('#7fd6f0','#d9f6e0');mt(1300,220,70,{ria:0});at(0,-160);hills(720,'#6fcf7a',{amp:30,seed:4});done();for(let i=0;i<7;i++)tree(420+i*190,640,.95+.2*rand(i),{seed:i,c:i%2?'#2fae74':'#54c46a'})});box(950,84,20,532,'#fff3d8');
     sen(700,985,1.95,{look:[sin(u*1.1)>.3?.8:.25,sin(u*1.1)>.3?-.5:.65],mood:.95,smile:-.18,lid:.05,bong:0,lac:.3,...(day_>0?{tay:[(900-700)/1.95+20*day_,(905+60*day_-985)/1.95],giua:[70,60]}:{})});box(-200,850,2400,500,'#e8a04a');box(-200,850,2400,26,'#ffcf8a');for(let i=0;i<9;i++)line(960+(i-4)*220,876,960+(i-4)*520,1300,'#d08a38',6);
     at(1080,915+75*day_,0,1+.32*day_);at(-1080,-915);softShadow(1080,930,240,34,.4);oval(1080,915,230,44,'#ffffff');oval(1080,908,180,30,'#e6f0ff');for(let i=0;i<9;i++)la(1080+(i-4)*22,915,.36+.1*rand(i),(i-4)*.3+.03*sin(t*2+i),[0,3,1][i%3]);done();done();line(1390,960,1390,760,THEP,12);for(let i=0;i<3;i++)line(1376+i*14,760,1376+i*14,700,THEP,6);banh(420,1010,.95,.1,1);done();vignette(.22,'#8a4a0f')}},
'tam-tren-mai'(s){const b=s.at('A solar panel')-.2,y1=s.at('in about a year')-.15,c=s.at('Then it can')-.2,t=s.t;
  if(t<b||t>=c){const u=t<c?t:t-c,hai=t>=c,k=smooth(u/2.4);bg('#4fc0f0','#c4f0e8','#ffe9b0');mt(1500,190,110,{ria:0});clouds(5,{y0:60,y1:260,seed:3});camera(lerp(900,1010,k),hai?lerp(600,540,k):lerp(480,560,k),hai?lerp(1.45,1.02,k):lerp(1.02,1.12,k),-.03);for(let L=0;L<2;L++)hills(430+L*50,['#8fd8a0','#6fcf7a'][L],{amp:36,seed:L+7});
     for(let r=0;r<5;r++){const y=560+r*150,sc=.62+r*.24;box(-300,y-40*sc,2600,400,['#7fcf7a','#6fc46a','#5fb85a','#4fa84f','#3f984a'][r]);for(let i=0;i<9;i++){const x=(i-4)*330*sc+960+(r%2?160*sc:0),j=i+r*9;if((i*2+r)%3===0){tree(x,y+30*sc,sc*.85,{seed:j,c:['#2fae74','#54c46a','#3fae5a'][j%3]})}else{const kc=hypot(x-960,(y-760)*1.4)/1000;const p=hai?clamp((u-kc*2.0+.25)*1.6):(j%5===1?clamp((u-.5-.18*(i%4))*1.5):0);nhaPin(x,y+34*sc,sc,['#ffe0b0','#ffb08a','#bfe0ff','#ffd0dc'][j%4],p,{mai:['#c4502f','#a8433a','#d9703a'][j%3]});if(p>.98&&frac(t*.5+j*.31)<.12)spark(x+40*sc,y-190*sc,40*sc,'#ffffff')}}}
     done();vignette(.2)}
  else{ // một tấm, một năm: bốn mùa trôi qua, vòng năng lượng đầy
     const u=t-b,q=clamp(u/(y1+.75-b)),m=min(3.999,q*4),j=floor(m),f=smooth((m-j-.7)/.3),SK=[['#7fd6f0','#d9f6c8'],['#4fb8f0','#ffe9a0'],['#e89a5a','#ffe0a0'],['#9fb8e0','#eef4ff']],mx=(a)=>mix(SK[j][a],SK[(j+1)%4][a],f);bg(mx(0),mx(1));const sx=lerp(-200,2100,frac(q*8*.999));mt(lerp(300,1600,frac(m)),260-90*sin(frac(m)*PI),100,{ria:0});camera(960,540,1.04);hills(760,mix(['#6fcf7a','#4fae5b','#d99a3a','#eef4ff'][j],['#4fae5b','#d99a3a','#eef4ff','#6fcf7a'][j],f),{amp:30,seed:5});for(let i=0;i<5;i++)tree(120+i*430,890,1.1,{seed:i,c:mix(['#54c46a','#2fae74','#e0803a','#dfe8f7'][j],['#2fae74','#e0803a','#dfe8f7','#54c46a'][j],f)});
     if(j===3||(j===2&&f>.4))for(let i=0;i<50;i++)dot(frac(rand(i)+t*.05)*1920,frac(rand(i+5)+t*.3)*1000,5+4*rand(i),'#ffffff');if(j===2)for(let i=0;i<16;i++)la(frac(rand(i)+t*.1)*1920,frac(rand(i+5)+t*.32)*1000,.12,t*2+i,5);
     poly([[330,1200],[520,640],[1500,640],[1700,1200]],'#c4502f');for(let r=0;r<5;r++)line(500-r*40,700+r*100,1520+r*36,700+r*100,'#a8433a',10);poly([[560,980],[660,560],[1290,560],[1370,980]],'#0d1f6a');poly([[580,964],[674,576],[1276,576],[1350,964]],'#2f63e6');for(let i=1;i<6;i++)line(674+i*100,576,580+i*128,964,'#bfe0ff',6);for(let i=1;i<4;i++){const h=576+i*97,w=i*23;line(674-w,h,1276+w*.8,h,'#bfe0ff',6)}poly([[674,576],[880,576],[760,964],[580,964]],'#ffffff22');for(let i=0;i<9;i++){const e=frac(t*1.2+rand(i));mo(1-e,()=>dot(700+rand(i+3)*520,300+e*340,12,'#fffbe0'))}
     trong(1610,430,0,1,()=>{dot(8,12,190,'#0a103544');dot(0,0,186,MUC);ring(0,0,150,'#2a3270',44);ring(0,0,150,VG,44,-PI/2,-PI/2+TAU*q);path('M16-84L-60 16H-8L-22 84L60-20H8Z',q>=1?'#fff3b0':VG);if(q>=1){glow(0,0,260,'#ffd24a',.5);shock(0,0,t-y1-.75,{r:340,dur:.6,w:24})}});done();vignette(.2)}},
'khong-can-sao-thuy'(s){const a=s.at('about a nine')-.2,b=s.at('Nobody has')-.2,t=s.t;
  if(t<b){ // đĩa Trái Đất ban ngày; ô vuông đúng một phần chín nghìn diện tích đĩa
     const k=smooth((t-a)/1.1),R=430,ca=R*sqrt(PI/9000),z=lerp(1,2.6,k)*lerp(1,1.75,smooth((t-a-.9)/(b-a-.9))),x0=1090,y0=430;vuTru({seed:221,am:.35,ax:200,ay:100,dx:t*10});camera(lerp(960,x0+36,k),lerp(540,y0-8,k),z);earth(960,560,R,{spin:.42+t*.008,ang:-2.3});for(let i=0;i<22;i++){const q=frac(t*.7+rand(i)),a2=rand(i+4)*TAU,r=R*.9*sqrt(rand(i+8)),x=960+cos(a2)*r,y=560+sin(a2)*r;mo(sin(q*PI)*(1-k*.6),()=>dot(lerp(x-700,x,q),lerp(y-560,y,q),8,'#fffbe0'))}
     const e=outBack(nhip(t,a,a+.4));if(e>0){box(x0-ca/2*e,y0-ca/2*e,ca*e,ca*e,'#ffd21f');for(let i=0;i<2;i++){const q=frac(t*.8+i*.5);mo(1-q,()=>ring(x0,y0,9+q*34,'#ffffff',1.6))}line(x0+8,y0-8,x0+44,y0-44,'#ffffff',2)}done();if(k>.35)tag(1420,250,'1/9,000',{p:nhip(k,.35,.8),size:108,b:MUC,c:VG,r:-.02});vignette(.3)}
  else{ // Sao Thủy được trả lại sự yên tĩnh
     const u=t-b,k=smooth(u/2.4);vuTru({c:['#120f4a','#3a2a7a','#8a4a7a'],seed:223,am:.5,ax:1800,ay:100,dx:u*12});mt(1800,60,190,{});camera(960,540,1.1-.08*k);const X=860,Y=640,R=360;saoThuy(X,Y,R,{ang:-.9,look:[.2,-.7],mood:.1,smile:.7,ngu:u>1.5});
     // công trường dọn đi: cọc rào, thợ máy bay về
     for(let i=0;i<5;i++){const a2=-2.3+i*.38,q=clamp((u-.15*i)*1.1);at(X+cos(a2)*(R+q*q*900),Y+sin(a2)*(R+q*q*700),a2+PI/2+q);line(0,0,0,-90,CM,14);box(-46,-84,92,26,i%2?DO:KEM,5);done()}const q=smooth((u-.5)/2);thoMay(lerp(980,1650,q),lerp(290,150,q),lerp(.8,.25,q),{tay:[90,-190+20*sin(t*7)],smile:.9});if(q>0&&q<1)for(let i=0;i<5;i++)dot(lerp(980,1650,q)-30-i*24,lerp(290,150,q)+20+i*7,11-i*1.7,'#ffd98a');
     if(u>1.6)for(let i=0;i<3;i++){const w=frac(t*.45+i*.33);mo(sin(w*PI),()=>{const x=X+250+w*130,y=Y-300-w*150,l=26+18*i;path(`M${x|0} ${y|0}h${l}l${-l} ${l}h${l}`,'#ffffff',8)})}done();vignette(.34)}},
'bao-gia'(s){const b=s.at('The whole Sun')-.25,n1=s.at('Not with')-.1,c=s.at('A little bigger')-.35,d=s.at("You've already")-.2,t=s.t;
  // bệ cửa sổ trước lúc mặt trời mọc: trả lại hình vẽ Mặt Trời, rồi cắm tờ đơn vào chậu cây con
  const kb=smooth((t-b)/.9)*(1-smooth((t-c)/1)),k=smooth((t-c)/1.1),k2=smooth((t-d)/1.2);bg('#ffc49a','#f79a7a');const w=smooth(t/2.2),cx=lerp(lerp(lerp(1010,960,w),800,kb),1330,k),cy=lerp(lerp(540,455,kb),590,k),z=lerp(lerp(lerp(1.12,1,w),1.6,kb),1.85,k)*lerp(1,1.12,k2);camera(cx,cy,z);box(260,-60,1400,820,'#fff3d8',18);clip(()=>g.rect(300,-20,1320,740),()=>{g.fillStyle=vgrad(-20,720,'#2a2a7a','#c4567a','#ffb06a');g.fillRect(290,-30,1340,760);for(let i=0;i<34;i++)mo(.35+.4*sin(t*2+i)**2,()=>dot(300+rand(i)*1320,rand(i+3)*330,2.5+2*rand(i+6),'#fff3e0'));glow(1240,690,720,'#ffd98a',.85);for(let i=0;i<4;i++)oval(480+i*330+t*6,300+60*rand(i),170,13,'#e8788a');at(0,-40);hills(700,'#4a6a7a',{amp:34,seed:4});done();hills(720,'#2f5a5f',{amp:20,seed:9})});box(950,-20,20,740,'#fff3d8');box(-200,760,2400,60,'#fffaf0');box(-200,820,2400,400,'#e08a62');box(-200,820,2400,16,'#c0704a');
   const X=1330,Y=760,lon=lerp(.2,1,smooth((t-c-.3)/2.4));softShadow(X,Y+6,170,20,.4);curve(X,Y-150,X-8,Y-260,X,Y-330-40*lon,'#3f9a4a',17);la(X-4,Y-240,.32,-1.05+.05*sin(t*1.4),1);la(X+2,Y-280,.3,1.0+.05*sin(t*1.6),0);la(X,Y-330-36*lon,.33*lon,.18-.1*lon+.04*sin(t*2),3);la(X,Y-326-36*lon,.24*lon,-.62*lon,3);path(`M${X-110} ${Y-150}H${X+110}L${X+80} ${Y}H${X-80}Z`,CM);path(`M${X+40} ${Y-150}H${X+110}L${X+80} ${Y}H${X+30}Z`,'#d9560f');box(X-126,Y-176,252,40,'#ffa35a',10);oval(X,Y-172,104,12,'#5a3a2a');
   const f=clamp((t-b)/.5)-clamp((t-c+.45)/.45),sx=max(.05,abs(cos(f*PI))),mat=f>.5?0:1,lac=t>n1&&t<c-.4?sin((t-n1)*11)*exp(-(t-n1)*.8):0,dx=lerp(1010,X-190,k),dy=lerp(400,Y-292,k);
   if(!mat)glow(dx,dy,330,'#ffe79a',.6);don(dx,dy,lerp(1.12,.48,k),lerp(-.04,-.5,k)+.12*lac,{sx,mat,can:1,chu:2,sang:mat?.6:.15,cong:.3,rung:.5});if(k>.5)line(X-143,Y-206,X-30,Y-170,'#3f9a4a',9);
   sen(560,778,1.35,{look:t<b?[.8,.1]:t<c?[lerp(.9,.55,clamp(t-n1))+.25*lac,-.1]:[1,-.15+.3*k2],mood:t<c?.35:-.3,smile:t<n1?.05:t<c?-.2:.85,lid:t<c?.32:.18,bong:0,open:talk(t,t<c?.45:.2),tay:[(dx-lerp(110,60,k)-560)/1.35,(dy+lerp(150,110,k)-778)/1.35],giua:[lerp(230,340,k),lerp(-30,-50,k)],rong:20});
   if(t>c+.6){const h=400*lon+90;const q=outCubic((t-c-.6)/.9);thuoc(X+180,Y-10,X+188,Y-h*.5*q,X+176,Y-10-h*q,20)}if(k2>0)for(let i=0;i<4;i++)spark(X-90+i*70,Y-430-40*(i%2),16*(.5+.5*sin(t*5+i*2)),'#ffffff');done();vignette(.26,'#4a1a3a')},
'ca-doi-quay-mat'(s){const a=s.at("The Sun's")-.15,b=s.at('Look at them')-.15,c=s.at('and the whole crew')-.25,t=s.t;
  if(t<a+.25){ // lặp lại góc mở đầu: găng tay cầm đầu thước trước Mặt Trời, lần này thì buông
     const k=smooth((t-.45)/.9),q=max(0,t-.55);vuTru({c:['#3a1746','#a8371f','#ff8a2e'],am:.7,ax:1700,ay:420,l:.04});camera(1010-60*t,560,1.12);mt(2370,420,1080,{quang:.7,ria:0});for(let i=0;i<5;i++){const a2=PI+.42-i*.23,h=150+50*sin(T*1.6+i*2);at(2370+cos(a2)*1070,420+sin(a2)*1070,a2+PI/2);g.beginPath();g.ellipse(0,0,52+14*i,h,0,PI,TAU);pen('#ff5a1a',34);g.beginPath();g.ellipse(0,0,52+14*i,h,0,PI,TAU);pen('#ffc93d',14);done()}
     const bx=-q*q*2600;thuoc(-790+bx*.2,735,0+bx*.6,980+80*sin(t*9)*(q>0),1200+bx,520+60*sin(q*16),44,{troi:-q*20});gang(830,700-30*k,1.75,{rot:.16,nam:q>0?0:1});gang(540,790-30*k,1.75,{ben:-1,rot:-.1,nam:q>0?0:1});done();vignette(.32,'#3a0f2a');return}
  // cánh đồng hướng dương non lúc trời rạng; nắng lên bên phải
  const u=t-a-.25,len=outCubic((t-a-.2)/(s.d-a-.8))*.9+.1*clamp((t-a)/(s.d-a)),rong=smooth((t-c)/2.2),SX=1420,SY=lerp(605,300,len),am=smooth(len*1.12);
  bg(mix('#1f1f6a','#6a6ae0',am),mix('#8a3f7a','#ff9a9a',am),mix('#ff9a5a','#ffe48a',am));stars({n:90,seed:231,a:.8*(1-am)});glow(SX,SY,1500,'#ffcf6a',.6+.35*am);glow(SX,SY,620,'#fff3b0',.3+.5*am);rays(SX,SY,{n:22,a:.05+.1*am,sp:.004,c:'#fff3c0'});for(let i=0;i<9;i++){const x=frac(rand(i)+t*.004)*2300-200,y=90+350*rand(i+4);mo(.85,()=>{oval(x,y,230+130*rand(i+7),20+12*rand(i),mix('#a8507a','#ffe0c0',am));oval(x+80,y+16,160,13,mix('#ff9a7a','#fff6e0',am))})}
  mt(SX,SY,lerp(110,138,len),{ria:0});const z=lerp(1.42,1,rong);camera(lerp(880,960,rong),lerp(690,540,rong),z);
  hills(600,mix('#3a2a6a','#8fc48a',am),{amp:44,seed:14});hills(640,mix('#2f2560','#6fb47a',am),{amp:30,seed:17});for(let i=0;i<20;i++)tree(-80+i*108+40*rand(i),672+10*rand(i+4),.42+.16*rand(i+2),{seed:i,c:mix('#2a2a5a',['#3f9a5a','#54ae5a'][i%2],am),tr:mix('#1f1a4a','#6b3f3c',am)});for(let i=0;i<4;i++)nhaPin(250+i*170+(i>1?60:0),690+6*(i%2),.52,mix('#4a3a6a',['#ffe0b0','#ffb08a','#bfe0ff','#ffd0dc'][i],am),1,{mai:mix('#3a2a4a','#c4502f',am)});
  box(-400,684,2800,900,mix('#2a2a5a','#6fb84a',am));for(let i=-9;i<10;i++)mo(.16+.1*am,()=>poly([[1420+i*46,684],[1420+i*46+22,684],[1420+i*430+200,1400],[1420+i*430,1400]],mix('#1a1a4a','#2f8a4a',am)));mo(am*.5,()=>{const G=g.createLinearGradient(0,684,0,900);G.addColorStop(0,'#ffe48a');G.addColorStop(1,'#ffe48a00');g.fillStyle=G;g.fillRect(-400,684,2800,220)});for(let i=0;i<3;i++)mo(am*.13,()=>poly([[1420-50-i*30,684],[1420+50+i*30,684],[1560+i*170,1300],[900-i*210,1300]],'#fff3b0'));
  // làn sóng quay đầu: hàng gần nắng quay trước
  const H=[];for(let r=0;r<6;r++){const d=pow(1.52,r),n=max(5,round(15/ (.55+r*.32)));for(let i=0;i<=n;i++)H.push([r,(i-n/2)*(2300/n)*(1+.08*r)+960+(r%2?60:0)+30*(rand(i+r*9)-.5),712+r*r*13+r*32,.13*d+.045])}
  for(const [r,x,y,k] of H){const j=r*31+floor(x/40),tr=(1920-x)/1920*.95+rand(j)*.35,q=smooth((t-b-tr)/1.05),h0=-.55-.45*rand(j+3),kk=lerp(h0,1,outBack(q));huongDuong(x,y+(r>3?70:0),k,clamp(kk,-1,1.05),{seed:j,n:clamp(am*1.5)});if(q>.4&&q<.9&&r>1)glow(x+50*k,y-330*k+(r>3?70:0),90*k,'#fff3b0',.6)}
  // chủ thầu ở góc trái, cuối cùng cũng quay mặt
  const qs=smooth((t-c-.7)/.8);if(rong>.02)trong(330,lerp(1500,1085,rong),0,1.18,()=>sen(0,0,1,{look:[lerp(-.5,1,qs),lerp(.4,-.45,qs)],lid:lerp(.35,.12,qs),smile:lerp(.1,.8,qs),mood:-.1,quay:-2}));
  for(let i=0;i<20;i++){const q=frac(t*.09+rand(i));mo(sin(q*PI)*am,()=>dot(rand(i+4)*1920+40*sin(t*.6+i),1000-q*600,5+4*rand(i+2),'#fffbe0'))}done();if(u<.35&&u>=0)dim((.35-u)/.35*.0);vignette(.26*(1-.4*am),'#2a0f3a')}
});
// đôi găng cam đặt xuống bàn
function gangPhang(){for(const d of[0,1]){at(d*90,d*30,.3+d*.35);box(-46,-30,92,120,'#ff8a2e',30);for(let i=0;i<4;i++)box(-46+i*24,-96+[10,0,0,12][i],21,86,i%2?'#e8761f':'#ff8a2e',11);box(-52,78,104,34,KEM,12);done()}}

})();
