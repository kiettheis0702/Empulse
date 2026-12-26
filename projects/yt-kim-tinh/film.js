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
// ===== Vật chủ đạo của phim Sao Kim =====
const K={kem:'#fff6d8',vang:'#ffd34a',luu:'#f2b230',nghe:'#d98a22',nau:'#8a4a1c',man:'#4a1f2b',dem:'#0a2233',xanh:'#17a8c4',xanhD:'#0d7391',xanhN:'#8fe6f0',mo:'#0f5f78',trang:'#f7fbf6',thep:'#c9d6d2',thepD:'#7d9492',do:'#ef3b3b',doD:'#a81d33',vach:'#1c8dff',dong:'#d9874a'};
// ---------- nền ----------
function troiVu(o={}){const {seed=3,dx=0,dy=0,c=['#041622','#0a2f40','#17525a'],neb=['#0f6a78','#c98a24','#0c4a6a'],a=.5}=o;bg(...c);nebula(neb,{seed,a});stars({seed,dx,dy,c:['#ffffff','#ffe9a8','#a8f0ff']})}
// một hàng mây cuộn, viền sáng phía trên, phủ xuống tới base
function hangMay(y,c,o={}){const {r=90,n=13,seed=1,dx=0,base=H+500,rim=lite(c,.35),am=.35,up=1}=o,st=(W+600)/n;
  for(let q=0;q<2;q++){g.beginPath();g.rect(-400,up>0?y:y-(base-H)-H,W+800,up>0?base-y:(base-H)+H);const oy=q?0:-9*up;for(let i=-1;i<=n+1;i++){const id=i+floor(dx/st),x=-300+i*st-(dx-floor(dx/st)*st)+st*.5,k=r*(.62+.75*rand(seed+id*1.7));const yy=y+oy+r*am*(rand(seed+id*3.1)-.5)*2;g.moveTo(x+k,yy);g.arc(x,yy,k,0,TAU)}fill(q?c:rim)}}
const MAY_NGAY=['#fff3c4','#ffe08a','#ffc94f','#f0ab35','#d98a2a'];
function bienMay(y,o={}){const {c=MAY_NGAY,dx=0,seed=2,gap=92,r=100}=o;c.forEach((q,i)=>hangMay(y+i*gap+12*sin(T*.5+i),q,{r:r*(.8+i*.16),seed:seed+i*7,dx:dx*(.35+i*.3),n:14-i}))}
// núi lửa khiên dẹt, đúng kiểu Sao Kim
function nuiKhien(x,y,w,h,c,o={}){const {sang=0,lua='#ff7a2a'}=o;if(sang>0)glow(x,y-h,w*.38,lua,sang);g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.16,y-h*.5,x-w*.075,y-h);g.quadraticCurveTo(x,y-h*.86,x+w*.075,y-h);g.quadraticCurveTo(x+w*.16,y-h*.5,x+w/2,y);g.closePath();fill(c);g.beginPath();g.moveTo(x+w*.075,y-h);g.quadraticCurveTo(x+w*.16,y-h*.5,x+w/2,y);g.lineTo(x+w*.1,y);g.quadraticCurveTo(x+w*.09,y-h*.6,x+w*.02,y-h*.92);g.closePath();fill(dark(c,.22));oval(x,y-h*.965,w*.073,h*.06,sang>0?mix(dark(c,.4),lua,sang):dark(c,.35))}
// bảng màu mặt đất
const DAT={ngay:{sky:['#ffcf6a','#f79a35','#d96224'],far:'#c65a24',mid:'#9c3f22',da:'#7c3324',mep:'#3b1520',sun:'#fff0b8'},dem:{sky:['#5a1420','#a82a24','#ee5a24'],far:'#8a2026',mid:'#5d1826',da:'#4b1a2a',mep:'#ff6a2a',sun:null},cham:{sky:['#07121f','#12303f','#2a5560'],far:'#1c4350',mid:'#163440',da:'#24434c',mep:'#081820',sun:null}};
const pha=(a,b,k)=>k<=0?a:k>=1?b:{sky:a.sky.map((c,i)=>mix(c,b.sky[i],k)),far:mix(a.far,b.far,k),mid:mix(a.mid,b.mid,k),da:mix(a.da,b.da,k),mep:mix(a.mep,b.mep,k),sun:a.sun};
// đồng đá phiến nứt theo phối cảnh. y0 = chân trời
function phienDa(y0,P0,o={}){const {seed=5,rows=6,dx=0,far=36,k=1.62}=o;box(-W,y0,W*3,H*2,P0.mep);let y=y0,h=far*.5;for(let j=0;j<rows;j++){const n=h*4.6,sh=(j%2)*n*.5;for(let i=-1;i<=W/n+2;i++){const id=seed+j*31+(i+floor(dx*(.2+j*.2)/n))*2.3,x=i*n+sh-n-frac(dx*(.2+j*.2)/n)*n,a=h*.12;const p=[[x+a+h*.5*rand(id),y+h*.08+h*.12*rand(id+1)],[x+n-a-h*.4*rand(id+2),y+h*.06+h*.14*rand(id+3)],[x+n-a*.6,y+h*(.62+.2*rand(id+4))],[x+n*.55,y+h*(.86+.08*rand(id+5))],[x+a*.6,y+h*(.66+.2*rand(id+6))]];const c=mix(P0.da,rand(id+7)>.5?lite(P0.da,.16):dark(P0.da,.2),rand(id+8));poly(p.map(([u,v])=>[u,v+h*.13]),dark(c,.45));poly(p,c);poly([p[0],p[1],[p[1][0]-h*.1,p[1][1]+h*.07],[p[0][0]+h*.1,p[0][1]+h*.07]],lite(c,.22))}y+=h*.94;h*=k}}
function matDat(P0,o={}){const {y=640,dx=0,seed=5,nui=true,sang=0,kho=1}=o;bg(...P0.sky);if(P0.sun)glow(o.sx??1350,o.sy??210,520,P0.sun,.75);
  for(let i=0;i<5;i++){g.save();fade(.22);const yy=90+i*105;box(-300+((T*9*(i+1)+i*400-dx*.05)%2600+2600)%2600-500,yy,760+160*i,26+8*i,P0.sun||lite(P0.sky[2],.25),30);g.restore()}
  if(nui){nuiKhien(420-dx*.08,y+8,980,210,P0.far,{sang:sang*.8});nuiKhien(1560-dx*.1,y+8,1240,290,mix(P0.far,P0.mid,.35),{sang})}hills(y+2,P0.mid,{amp:18,seed,dx:dx*.12,n:10});
  phienDa(y+26,P0,{seed,dx});g.save();fade(.55*kho);box(-W,y-130,W*3,250,vgrad(y-130,y+120,alpha(P0.sky[2],0),P0.sky[2],alpha(P0.sky[2],0)));g.restore()}
function daGan(P0,o={}){const {seed=1,y=1000}=o,c=dark(P0.da,.45);poly([[-80,1140],[-80,y-70],[90,y-120],[260,y-60],[400,y+30],[470,1140]],c);poly([[-80,y-70],[90,y-120],[260,y-60],[210,y-34],[60,y-84]],lite(c,.16));poly([[1430,1140],[1530,y+10],[1690,y-50],[1870,y-100],[2010,y-40],[2010,1140]],c);poly([[1530,y+10],[1690,y-50],[1870,y-100],[1850,y-66],[1700,y-20]],lite(c,.16))}
const reoNong=(n=5,c='#fff0b8',a=.12)=>{for(let i=0;i<n;i++){const y=300+i*140,ph=T*2.4+i;g.beginPath();for(let x=-40;x<=W+40;x+=80)g.lineTo(x,y+14*sin(x*.008+ph)+6*sin(x*.021-ph));g.save();fade(a);pen(c,10+4*i);g.restore()}};
// ---------- NHIỆT KẾ: vật dẫn của cả phim. gốc = giữa thân, bầu ở dưới. t độ C ----------
const nkY=t=>360-(clamp(t,-20,540)+20)*1.65;
function nhietKe(x,y,s,rot,o={}){const {t=20,nut=0,mo=1,so=false,vach=1,vdo=0}=o;at(x,y,rot,s);const top=nkY(t),q=vdo;
  // nắp thép và khoen treo
  ring(0,-690,38,K.thepD,16);ring(-3,-693,38,K.thep,9);path('M-58-650Q-58-672-34-672H34Q58-672 58-650V-590H-58Z',K.thep);path('M12-672H34Q58-672 58-650V-590H12Z',K.thepD);box(-66,-604,132,26,'#eef6f2',10);
  // thân kính
  g.save();fade(mo);box(-64,-584,128,1010,mix('#dff6f4','#ffb27a',q*.6),58);box(-64,-584,34,1010,'#ffffff66',30);box(34,-584,30,1010,mix('#8fc4c8','#d9663a',q*.6),30);g.restore();
  box(-44,-560,88,930,mix('#fbfff8','#ffd9a8',q*.5),40);
  for(let d=-20;d<=520;d+=10){const Y=nkY(d),L=d%100===0?34:d%50===0?25:14;box(40-L,Y-2,L,d%100===0?6:3.5,d%100===0?'#24434c':'#7b989a',2)}
  if(so)for(let d=100;d<=500;d+=100)text(74,nkY(d),String(d),44,{c:'#ffffff',align:'left',w:800,outline:10,oc:'#12303f',qa:so!=='mo'});
  box(-26,-548,30,950,'#d5e6e2',15);box(-26,-548,9,900,'#ffffff',5);
  // bầu và cột đỏ
  dot(0,470,104,mix('#dff6f4','#ffb27a',q*.6));dot(0,470,104,'#ffffff44');dot(0,470,84,K.do);dot(20,488,62,K.doD+'66');box(-26,top,30,470-top,K.do,min(15,(470-top)/2));box(-6,top+8,10,460-top,K.doD,5);oval(-34,432,20,30,'#ffb1a8',.5);box(-21,top+16,6,max(0,330-top),'#ff9a92',3);oval(-11,top+2,15,7,'#ff8d86');
  // vạch xanh sơn tay
  if(vach>0){const Y=nkY(15);g.save();fade(vach);path(`M-70 ${Y-9}Q-20 ${Y-15} 22 ${Y-9}Q50 ${Y-12} 72 ${Y-6}L70 ${Y+11}Q30 ${Y+6}-4 ${Y+12}Q-46 ${Y+7}-69 ${Y+12}Z`,K.vach);path(`M-66 ${Y-6}Q-20 ${Y-11} 20 ${Y-6}L18 ${Y-1}Q-20 ${Y-6}-64 ${Y}Z`,'#8ccbff');path(`M50 ${Y+8}q3 22 0 34q-7 6-10-2q3-18-2-31z`,K.vach);g.restore()}
  g.save();fade(.75);box(-54,-540,12,780,'#ffffff',6);box(-54,270,12,80,'#ffffff',6);g.restore();
  if(nut>0){g.save();const R=[[[-60,-120],[-20,-90],[-34,-40],[14,-6],[-8,46],[40,80],[62,70]],[[62,-260],[20,-230],[30,-180],[-24,-150],[-10,-110],[-62,-70]],[[-62,190],[-16,170],[8,214],[36,196],[62,236]],[[-60,-380],[-10,-360],[6,-400],[62,-372]]];R.forEach((r,i)=>{const k=clamp(nut*4-i);if(k<=0)return;g.beginPath();r.slice(0,max(2,Math.ceil(r.length*k))).forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));pen('#ffffff',9);pen('#2a5560',3.5)});g.restore()}
  done()}
// nhiệt kế bị bóp vỡ: hai nửa tách nhau, mẩu kính văng. k = 0..1
function nhietKeVo(x,y,s,rot,k,o={}){const cut=[[-300,-60],[-70,-40],[-30,-96],[10,-30],[34,-84],[80,-20],[300,-50]];
  at(x,y,rot,s);for(const u of[1,-1]){g.save();g.translate(u*46*k,u>0?-90*k:120*k);g.rotate(u*.34*k);g.scale(1-.22*k,1);g.beginPath();cut.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));if(u>0){g.lineTo(300,-900);g.lineTo(-300,-900)}else{g.lineTo(300,800);g.lineTo(-300,800)}g.closePath();g.clip();nhietKe(0,0,1,0,{t:470,nut:1,vdo:1});g.restore()}
  for(let i=0;i<30;i++){const a=rand(i+3)*TAU,d=(110+620*rand(i*2.7))*outCubic(k);at(cos(a)*d,-40+sin(a)*d*.8+180*k*k,a*3+k*5*(rand(i)-.5),.5+rand(i*5));poly([[-22,-14],[16,-24],[26,10],[-6,24]],i%4?'#dff8f6cc':K.do);poly([[-22,-14],[16,-24],[2,-6]],'#ffffffcc');done()}done()}
// ---------- SAO KIM có mặt. st: 'sot' | màu khác qua o.c ----------
const DA_SOT=['#f5b93a','#ffdc78','#e08f2c','#fff0b4','#cf6f28'],DA_TOI=['#3a4c5e','#4f6b78','#2a3a4e','#6b8a92','#24304a'],DA_BANG=['#9adfe6','#d8f8f6','#6fc0d4','#ffffff','#57a6c4'];
const phaDa=(a,b,k)=>k<=0?a:a.map((c,i)=>mix(c,b[i],k));
function daiMay(R,c,ph){for(let j=0;j<11;j++){const y=(-1+j*.2)*R,h=R*(.07+.07*rand(j+4)),col=c[1+(j*3)%4],sgn=j<5.5?1:-1;g.save();fade(.62);const p=[];for(let i=0;i<=12;i++){const u=-1.1+i*.183,yy=y+sgn*R*.13*(u*u)+R*.035*sin(u*5+ph*TAU+j*1.7);p.push([u*R,yy-h*(.6+.4*sin(u*3.1+j+ph*TAU))])}for(let i=12;i>=0;i--){const u=-1.1+i*.183;p.push([u*R,y+sgn*R*.13*(u*u)+R*.035*sin(u*5+ph*TAU+j*1.7)+h*(.5+.4*sin(u*2.3-j-ph*TAU))])}smoothPts(p);fill(col);g.restore()}
  for(let i=0;i<9;i++){const u=(frac(rand(i+20)+ph)*2.6-1.3)*R,v=(rand(i+40)-.5)*1.5*R;g.save();fade(.5);oval(u,v,R*(.12+.12*rand(i)),R*.03,c[i%2?3:1],-.12);g.restore()}}
function kim(x,y,r,o={}){const {c=DA_SOT,ph=T*.04,ang=-2.3,mat='met',look=[0,.2],face=1,ho=0,open,quang=.55,mk=1}=o;if(quang>0)glow(x,y,r*1.42,c[0],quang);sphere(x,y,r,c[0],{ang,sh:dark(c[4],.4),li:c[3],rim:'#fff6d0',draw:R=>daiMay(R,c,ph)});
  if(!face)return;at(x,y+r*.05,.03*sin(T*.9),r/100);const met=mat==='met';if(ho>0){g.save();fade(ho);oval(-47,14,17,11,'#f0502e88');oval(47,14,17,11,'#f0502e88');for(const d of[-1,1])for(let i=0;i<3;i++)line(d*(39+i*7),17,d*(43+i*7),9,'#c9301f',2.4);g.restore()}
  eyes(0,-10,14.5*mk,{gap:3.5,look,lid:met?.5+.1*sin(T*.8):mat==='ngu'?1.7:mat==='to'?0:.2,lidc:mix(c[0],c[4],.45),mood:mat==='gian'?-.9:met?.9:mat==='lo'?.8:0,bc:dark(c[4],.35),iris:'#3b1520',seed:.3,shut:mat==='ngu'?1:undefined});
  if(open!=null)mouth(0,24,22,{smile:.1,open,c:'#5a1a24'});else if(met){g.beginPath();for(let i=0;i<=8;i++)g.lineTo(-14+i*3.5,29+3*sin(i*1.6+T*3));pen('#5a1a24',3.6)}else mouth(0,24,24,{smile:mat==='gian'||mat==='lo'?-.4:.6,c:'#5a1a24'});done()}
function giotMoHoi(x,y,s,c='#fff2a8',rot=0){at(x,y,rot,s);path('M0-26C10-8 17 2 17 12A17 17 0 0 1-17 12C-17 2-10-8 0-26Z',c);oval(-6,10,4,7,'#ffffffcc',.3);done()}
// TRÁI ĐẤT: cô em, có mặt
function emGai(x,y,r,o={}){const {look=[-.4,0],open=0,spin=T*.012,smile=.9,face=1}=o;earth(x,y,r,{spin,sea:'#1f86e8',land:'#4bc86c'});if(!face)return;at(x,y+r*.05,.03*sin(T*1.1),r/100);oval(-45,14,14,8,'#ff8fa488');oval(45,14,14,8,'#ff8fa488');eyes(0,-10,15.5,{gap:3.5,look,seed:.8,mood:.2,bc:'#0d3a66'});mouth(0,17,26,{smile,open,c:'#0d2f57'});done()}
// ---------- găng tay mổ cỡ lớn (góc nhìn của bạn hoặc tay khoang) ----------
const ngon=(p,c,w)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));const j=g.lineJoin;g.lineJoin='round';pen(c,w);g.lineJoin=j};
function gang(x,y,s,rot=0,o={}){const {kieu='cam',tay='#f3f7f2',c=K.xanh,lat=1}=o,d=dark(c,.25),l=lite(c,.35);at(x,y,rot,s*lat,s);
  path('M-78 150L-120 900H130L84 150Z',tay);path('M30 150L60 900H130L84 150Z',dark(tay,.14));path('M-92 84Q0 108 92 84L96 176Q0 204-96 176Z',d);path('M-92 84Q0 108 92 84L93 112Q0 136-93 112Z',c);
  const F=kieu==='chi'?[[[-46,-30],[-50,-250]],[[-8,-40],[4,-110],[-10,-60]],[[30,-32],[44,-92],[26,-44]],[[62,-10],[74,-60],[58,-22]]]:kieu==='xoe'?[[[-54,-20],[-96,-196]],[[-16,-40],[-26,-236]],[[24,-40],[42,-226]],[[60,-14],[104,-172]]]:kieu==='nem'?[[[-46,-30],[-34,-130],[-4,-196]],[[-10,-40],[14,-130],[14,-196]],[[28,-34],[58,-110],[42,-168]],[[60,-10],[92,-70],[76,-120]]]:[[[-50,-20],[-62,-118],[-22,-150]],[[-14,-34],[-18,-136],[24,-160]],[[24,-32],[28,-128],[64,-146]],[[58,-8],[72,-92],[100,-104]]];
  F.forEach(f=>{ngon(f.map(([a,b])=>[a+7,b+7]),d,54)});path('M-84 96C-104 20-92-52-40-62C20-72 88-60 92 10C96 54 92 78 90 96Q0 122-84 96Z',c);F.forEach(f=>{ngon(f,c,48);const e=f[f.length-1];g.save();fade(.6);dot(e[0]-9,e[1]-9,9,l);g.restore()});
  const th=kieu==='chi'?[[-70,34],[-86,-20],[-30,-34]]:kieu==='nem'?[[-74,40],[-112,-60],[-52,-170]]:kieu==='xoe'?[[-72,40],[-160,-50]]:[[-72,40],[-118,-40],[-84,-92]];ngon(th.map(([a,b])=>[a+6,b+8]),d,58);ngon(th,c,52);curve(-40,60,0,74,44,56,d,6);done()}
// ---------- BA BÁC SĨ trong khoang bay. 0 phẫu thuật · 1 đá · 2 mây ----------
const BS=[{c:'#17b3a3',skin:'#a8653f',ten:'mổ'},{c:'#f0683c',skin:'#f2b48a',ten:'đá'},{c:'#8f6bea',skin:'#7a4433',ten:'mây'}];
function mauBS(i,o){const b=BS[i],{look=[.3,0],open=0,mood=0,gia=0}=o;
  if(i===0){oval(0,-6,50,56,mix('#6d5a66','#e8e4ea',gia));oval(0,4,43,49,b.skin);path('M-50-14C-54-74 54-74 50-14Q0-38-50-14Z',b.c);path('M10-58C40-52 54-36 50-14Q36-22 20-25Z',dark(b.c,.22));path('M-50-14Q0-38 50-14L50-5Q0-28-50-5Z',lite(b.c,.4));curve(-34,24,-28,30,-22,31,dark(b.skin,.3),2.5);curve(34,24,28,30,22,31,dark(b.skin,.3),2.5)}
  else if(i===1){oval(0,4,52,48,b.skin);path('M-54 4C-60 74-22 86 0 86C22 86 60 74 54 4C40 26 24 22 0 22C-24 22-40 26-54 4Z','#c8502a');path('M8 84C34 84 60 66 54 4C46 18 38 22 28 23C40 52 26 74 8 84Z','#96341f');for(let k=0;k<4;k++)curve(-30+k*18,40,-26+k*18,58,-30+k*19,70,'#e87a48',4);path('M-54-6C-50-66 50-66 54-6Q0-32-54-6Z',b.c);path('M12-50C40-44 52-28 54-6Q38-16 22-19Z',dark(b.c,.22))}
  else{for(const[u,v,r]of[[-46,-22,28],[-52,12,22],[46,-22,28],[52,12,22],[-22,-50,30],[20,-52,31],[0,-58,28]])dot(u,v,r,'#f4f0ff');for(const[u,v,r]of[[50,16,15],[34,-40,16],[-44,18,13]])dot(u,v,r,'#cfc3f4');oval(0,4,42,47,b.skin);path('M-44-12Q0-40 44-12L44-26Q0-56-44-26Z',b.c)}
  oval(-26,20,9,6,'#ff7a6a55');oval(26,20,9,6,'#ff7a6a55');eyes(0,2,10.5,{gap:3.5,look,mood,brow:1,bc:i===2?'#2a1a2e':i===1?'#96341f':mix('#4a3844','#d9d2dc',gia),seed:i*1.3+.2});
  if(i===1){for(const d of[-1,1]){ring(d*18.5,2,16,'#4a2a22',4)}line(-3,2,3,2,'#4a2a22',4)}mouth(0,i===1?29:25,19,{smile:mood<0?-.3:.6,open})}
function khoang(i,x,y,s,o={}){const {rot=0,lh,rh,lua=1,mo=0,dir=1,rk='cam'}=o,b=BS[i],bob=o.bob===0?0:7*sin(T*2+i*2);at(x,y+bob,rot+.02*sin(T*1.6+i),s*dir,s);
  if(lua>0)for(const d of[-1,1]){at(d*52,122,PI+d*.12,.42,.42*lua*(.85+.25*sin(T*31+i+d)));flame(0,0,1,{c:['#17a8c4','#8fe6f0','#ffffff'],seed:i+d});done()}
  const L=lh||[-168,40+10*sin(T*1.8+i)],R=rh||[168,40+10*sin(T*1.8+i+1)];
  const tay=(sx,p,bend)=>{const e=limb(sx*104,34,p[0],p[1],84,84,bend,'#8fa8a8',26);limb(sx*104,34,p[0],p[1],84,84,bend,'#dbe7e3',16);dot(sx*104,34,20,b.c);at(e[0],e[1],atan2(e[1]-34,e[0]-sx*104)+PI/2,.23);const c=K.xanh;path('M-70 60Q0 80 70 60L60 100Q0 118-60 100Z',dark(c,.3));path('M-72 64C-92 0-76-62-30-66C30-70 80-54 78 10Q78 48 70 66Q0 88-72 64Z',c);for(let k=0;k<4;k++)ngon([[-46+k*32,-30],[-58+k*38,-104-10*sin(k*1.1)]],c,30);ngon([[-60,30],[-112,-26]],c,32);done()};
  if(!o.sau)tay(-1,L,1);
  path('M-56 96L-74 130H-30L-34 104Z',K.thepD);path('M56 96L74 130H30L34 104Z',K.thepD);dot(0,0,126,'#a9c0be');dot(-3,-5,122,K.trang);path('M-122 22Q0 66 122 22C114 84 62 122 0 122C-62 122-114 84-122 22Z',b.c);path('M44 46Q92 38 122 22C114 84 62 122 0 122Q44 96 44 46Z',dark(b.c,.22));
  g.beginPath();[[-34,86],[-16,86],[-8,70],[4,102],[14,86],[34,86]].forEach(([u,v],k)=>k?g.lineTo(u,v):g.moveTo(u,v));pen('#ffffff',7);
  oval(0,-16,96,82,'#7d9492');oval(0,-16,89,75,mix('#0f4458','#1a6a7c',.5));clip(()=>g.ellipse(0,-16,89,75,0,0,TAU),()=>{g.save();fade(.5);oval(-10,-70,80,40,'#2f93a4');g.restore();at(0,100,0,1);path('M-74 0C-70-54-40-66 0-66C40-66 70-54 74 0Z','#f7fbf6');path('M-20-64L0-36L20-64L12-68H-12Z',b.c);done();at(0,-4+3*sin(T*1.7+i),o.nghieng||0,.86);mauBS(i,o);done()});
  g.save();fade(.35);path('M-78-46Q-56-86-14-88L-34-70Q-60-62-68-36Z','#ffffff');g.restore();oval(-60,-88,7,7,'#ffffff');line(0,-122,0,-150,K.thepD,6);dot(0,-156,9+2*sin(T*6+i),b.c);
  if(o.sau)tay(-1,L,1);tay(1,R,-1);done()}
// ---------- BỆNH ÁN: tờ theo dõi sốt treo cuối giường ----------
function benhAn(x,y,s,rot=0,o={}){const {hoi=0,sot=1,ph=1}=o;at(x,y,rot,s);box(-306,-210,628,440,'#06202c66',30);box(-320,-230,640,450,K.mo,30);box(-320,-230,640,60,K.xanh,30);box(-320,-196,640,30,K.xanh);box(-110,-262,220,60,K.thepD,18);box(-110,-268,220,54,K.thep,18);dot(0,-242,12,K.mo);box(-290,-160,580,360,'#fbfdf3',12);path('M290 130V188Q290 200 278 200H220Z','#d5e2d8');path('M220 200L228 138L290 130Z','#ffffff');
  kim(-206,-72,62,{quang:0,ho:1});for(let i=0;i<3;i++)box(-120,-124+i*36,[230,170,200][i],14,'#c6d8d4',7);for(let i=0;i<7;i++)line(-270,22+i*26,200,22+i*26,'#dcebe6',3);for(let i=0;i<13;i++)line(-270+i*39,22,-270+i*39,178,'#dcebe6',3);
  const n=11,pt=i=>[-262+i*44,48+10*sin(i*2.1)+(i%3)*5];g.beginPath();for(let i=0;i<=floor(n*sot);i++)g.lineTo(...pt(i));pen(K.do,8);if(sot>.02){const e=pt(floor(n*sot));dot(e[0],e[1],11,K.do)}line(-270,172,200,172,K.vach,5);
  if(hoi>0){at(200,-66,.08,1.3*outBack(hoi));path('M-34-38C-34-92 44-92 42-36C40 2 4 0 4 34','#0d7391',17);dot(4,68,12,'#0d7391');done()}done()}

// ==== src/01-tau.js
// ===== Họ tàu Venera, Magellan, và các vật phụ =====
// Venera đời sau: đứng trên vành đế răng cưa. gốc = tâm quả cầu; chân đất ở y = 196
function venera(x,y,s,o={}){const {rot=0,look=[0,0],nap=0,nong=0,nham=0,mat=1,bay=0,sau=0,c='#cfd8d3',ho=0}=o;at(x,y,rot,s);const C=mix(c,'#ff7a3a',nong*.6),D=dark(C,.3),L=lite(C,.45);if(!bay)softShadow(0,204,250,34,.5);if(nong>0)glow(0,0,330,'#ff5a1f',.5*nong);
  // vành đế và răng
  if(!bay)for(let i=0;i<13;i++){const u=-168+i*28;poly([[u-13,176],[u+13,176],[u,210]],i%2?dark(D,.25):D)}
  oval(0,158,196,40,dark(D,.35));oval(0,146,196,40,D);oval(0,140,184,33,C);oval(0,140,150,24,dark(D,.45));
  for(const d of[-1,1]){line(d*150,140,d*82,44,dark(D,.2),17);line(d*150,140,d*82,44,C,8);line(d*62,152,d*46,70,D,14)}
  // ống đỡ và đĩa hãm
  dot(0,16,118,D);dot(-5,10,113,C);clip(()=>g.arc(-5,10,113,0,TAU),()=>{box(-130,-14,260,12,D);box(-130,50,260,8,D);dot(70,70,110,alpha(dark(D,.3),.45));for(let i=0;i<8;i++)dot(-96+i*27,-8,4,dark(D,.4))});shine(-10,0,100,.55);
  path('M-50-88L-62-132H62L50-88Z',D);oval(0,-134,176,30,dark(D,.25));box(-176,-160,352,26,C);path('M60-160H176V-134H60Z',D);oval(0,-160,176,30,L);oval(0,-160,140,21,C);
  box(-62,-262,124,102,C);box(20,-262,42,102,D);oval(0,-160,62,12,D);oval(0,-262,62,12,L);for(let i=0;i<5;i++)curve(-62,-244+i*20,0,-230+i*20,62,-244+i*20,K.dong,7);line(0,-262,0,-330,D,7);dot(0,-334,9,K.do);
  path('M-150 124L-118 96L-92 128L-124 154Z',K.dong);
  if(mat){// mắt máy ảnh
    dot(6,14,58,dark(D,.45));dot(2,10,52,K.dong);dot(2,10,42,'#12242c');if(ho>0){g.save();fade(ho);glow(2,10,70,'#ff8a3a',.8);g.restore()}eye(2,10,39,{look,iris:'#123a4a',lid:nong*.7+nham,lidc:dark(C,.3),shut:sau?0:undefined,c:'#f4fff8'});
    if(nap>0){at(2,10,0,1);dot(5,6,55,'#5d3a1e');dot(0,0,54,'#b9713a');dot(0,0,42,'#d9904f');ring(0,0,30,'#a05f2c',5);line(-14,0,14,0,'#7a4420',8);oval(-20,-24,14,7,'#f6c088',-.6);done()}}
  done()}
function napRoi(x,y,s,rot=0,lat=0){at(x,y,rot,s,s*(1-lat*.62));dot(6,10,56,'#4a2a18');dot(0,0,54,'#b9713a');dot(0,0,42,'#d9904f');ring(0,0,30,'#a05f2c',5);line(-14,0,14,0,'#7a4420',8);oval(-20,-24,14,7,'#f6c088',-.6);done()}
// Venera đời đầu: quả trứng. bep 0..1 = bị bóp
function trung(x,y,s,o={}){const {rot=0,bep=0,look=[0,.3],du=0,mood=.6,shut,nong=0}=o;at(x,y,rot,s);
  if(du>0){const w=1+.05*sin(T*3+x);for(const d of[-1,-.4,.4,1])curve(d*30,-86,d*70,-230,d*190*w,-372,'#f6ead0',5);path(`M${-210*w}-360Q${-190*w}-540 0-548Q${190*w}-540 ${210*w}-360Q${150*w}-396 ${100*w}-360Q${50*w}-396 0-360Q${-50*w}-396 ${-100*w}-360Q${-150*w}-396 ${-210*w}-360Z`,'#f4f0e0');path(`M0-548Q${60*w}-470 ${100*w}-360Q${50*w}-396 0-360Q${-50*w}-396 ${-100*w}-360Q${-60*w}-470 0-548Z`,K.do);path(`M0-548Q${190*w}-540 ${210*w}-360Q${150*w}-396 ${100*w}-360Q${60*w}-470 0-548Z`,'#d6d0c0')}
  const b=bep,P2=[[0,-100],[62-26*b,-78+18*b],[92-58*b,-20],[84-20*b,34],[60-34*b,70],[0,92-20*b],[-60+22*b,72],[-86+48*b,30],[-90+20*b,-22],[-62+40*b,-80+10*b]],c=mix('#d6ded8','#ff8a4a',nong*.5);smoothPts(P2.map(([u,v])=>[u+5,v+7]));fill(dark(c,.4));smoothPts(P2);fill(c);clip(()=>smoothPts(P2),()=>{box(-120,30,240,90,K.dong);box(-120,24,240,10,dark(K.dong,.35));path('M20-120H130V120H30Q60 0 20-120Z','#12062e33');if(b>.1){g.save();fade(b);line(-60,-60,-10,-10,'#5d7472',7);line(-10,-10,-40,40,'#5d7472',7);line(70,-50,20,0,'#5d7472',7);line(20,0,56,60,'#5d7472',7);line(-10,-10,20,0,'#5d7472',7);g.restore()}});
  line(0,-98+18*b,18*b,-140+34*b,'#7d9492',7);dot(18*b,-144+34*b,9,K.do);eyes(0,-22,15*(1-.25*b),{gap:3,look,mood,bc:'#24434c',seed:x*.01,shut:shut??(b>.7?1:undefined)});if(b<.7)mouth(0,10,20,{smile:-.2,open:.3+.3*abs(sin(T*8+x))*(1-b),c:'#24434c'});done()}
function songRa(x,y,p,o={}){const {c='#fff0b8',n=3,r=260,a0=-.7,a1=.7,w=8}=o;for(let i=0;i<n;i++){const k=frac(p+i/n);g.save();fade(sin(k*PI));ring(x,y,30+r*k,c,w*(1-k*.5),a0,a1);g.restore()}}
function magellan(x,y,s,rot=0){at(x,y,rot,s);
  for(const d of[-1,1]){line(d*70,30,d*170,30,K.thepD,14);at(d*286,30,d*.04);box(-120,-110,240,220,'#0a3345',8);box(-112,-102,224,204,'#15639a',6);for(let i=1;i<5;i++)line(-112+i*45,-102,-112+i*45,102,'#0a3345',5);for(let i=1;i<4;i++)line(-112,-102+i*51,112,-102+i*51,'#0a3345',5);poly([[-112,-102],[-20,-102],[-80,102],[-112,102]],'#ffffff22');done()}
  box(-84,-20,168,160,'#23343c',10);box(-84,-20,60,160,'#3d525a',10);for(let i=0;i<3;i++)box(-70,0+i*44,34,30,'#c9a04a',4);path('M-60 140L-80 210H80L60 140Z','#c9a04a');path('M10 140L20 210H80L60 140Z','#8f6a24');
  oval(6,-56,176,74,'#6f8886');oval(0,-66,176,74,K.trang);oval(0,-62,150,58,'#d3dfdb');oval(-14,-70,120,44,'#eef5f1');for(const d of[-1,0,1])line(d*110,-62,0,-150,'#8fa8a8',6);dot(0,-152,17,K.do);dot(-5,-157,5,'#ffb1a8');done()}
// Phân tử: O=C=O và phosphine
function co2(x,y,r,rot=0,o={}){at(x,y,rot);line(-r*1.7,0,r*1.7,0,'#5a2a18',r*.5);for(const d of[-1,1]){dot(d*r*1.75+3,4,r*.86,'#a82a24');dot(d*r*1.75,0,r*.84,'#f0563c');dot(d*r*1.75-r*.25,-r*.28,r*.2,'#ffc0a8')}dot(3,4,r,'#2a1a24');dot(0,0,r*.97,'#5b4050');if(o.mat!==0){eyes(0,-r*.1,r*.27,{gap:2.7,look:o.look||[0,0],mood:-.5,bc:'#1b0b14',seed:x*.003+r});mouth(0,r*.42,r*.5,{smile:.5,c:'#1b0b14'})}done()}
function phosphine(x,y,r,rot=0,o={}){at(x,y,rot);for(const a of[2.55,1.57,.59])line(0,0,cos(a)*r*1.62,sin(a)*r*1.62,'#5b3a8a',r*.34);for(const a of[2.55,1.57,.59]){const u=cos(a)*r*1.68,v=sin(a)*r*1.68;dot(u+4,v+5,r*.52,'#a9c0be');dot(u,v,r*.5,'#ffffff');dot(u-r*.15,v-r*.17,r*.1,'#d5e6e2')}dot(5,7,r,'#4a2a86');dot(0,0,r,'#8f6bea');dot(-r*.2,-r*.24,r*.66,'#a78af2');shine(0,0,r,.6);if(o.mat!==0){eyes(0,-r*.05,r*.24,{gap:2.8,look:o.look||[.2,.1],mood:.3,bc:'#2c1a5a',seed:.4});mouth(0,r*.38,r*.38,{smile:.8,c:'#2c1a5a'})}done()}
function tauNgam(x,y,s,dir=1){at(x,y,0,s*dir,s);glow(230,0,240,'#fff0a0',.5);path('M-190 0C-190-70-120-84-20-84H70C160-84 200-40 200 0C200 44 160 80 70 80H-20C-120 80-190 66-190 0Z','#ffb52e');path('M-190 0C-190 66-120 80-20 80H70C160 80 200 44 200 0C150 40-110 44-190 0Z','#d97f1e');box(-50,-140,100,64,'#ffb52e',18);box(10,-140,40,64,'#d97f1e',14);dot(120,-6,48,'#a85a12');dot(120,-6,38,'#8fe6f0');dot(106,-20,10,'#fff');for(let i=0;i<3;i++){dot(-110+i*70,-10,20,'#a85a12');dot(-110+i*70,-10,14,'#8fe6f0')}for(let i=0;i<3;i++){const a=T*9+i*2.1;oval(-206,34*sin(a),9,24,'#c9d6d2')}done()}

// ==== src/02-mo.js
// ===== Vật và bảng màu của ca mổ: nguội dần cam → tím → chàm → băng → bình minh =====
DAT.tim={sky:['#160d2e','#43235c','#92496a'],far:'#3a2250',mid:'#2c1a42',da:'#43305a',mep:'#140a22',sun:null};
DAT.lam={sky:['#081230','#1a3462','#4d80a4'],far:'#24406a',mid:'#1b3156',da:'#2f5076',mep:'#0a1630',sun:null};
DAT.bang={sky:['#0f2744','#3a7298','#b4e2f0'],far:'#7fb4d0',mid:'#a4d2e4',da:'#cdeaf4',mep:'#5a98bc',sun:null};
DAT.sang={sky:['#8ccbd8','#fbdcc8','#fff0dc'],far:'#8f93b8',mid:'#7d7c9e',da:'#94879a',mep:'#50486a',sun:'#fff6dc'};
const DA_TIM=['#6a4a86','#8a68a4','#4f3570','#a88ac0','#33225a'],DA_BIEN=['#4fa3c0','#e8f6f2','#3585a8','#ffffff','#2a6a92'];
// TẤM CHE NẮNG: nón nhỏ ở giữa và các nan gương hình vành (theo bản vẽ của Birch). k = độ bung, bep = độ dẹt khi nhìn nghiêng
function oChe(x,y,R,k,o={}){const {bep=.42,rot=0,thua=0,mat=0}=o;at(x,y,rot);const n=7;line(0,0,0,R*.62,'#24434c',R*.035);
  for(let i=n;i>=1;i--){const r=R*(i/n)*max(.08,k),w=R/n*k*(thua?.42:.8);if(w<1)continue;g.beginPath();g.ellipse(0,0,r,r*bep,0,0,TAU);g.ellipse(0,0,max(1,r-w),max(1,(r-w)*bep),0,0,TAU,true);fill(i%2?'#d9e6ea':'#aebfca');g.save();g.clip();g.beginPath();g.moveTo(0,0);g.arc(0,0,R*1.1,-2.5,-1.5);g.closePath();fill('#fff3c0');g.beginPath();g.moveTo(0,0);g.arc(0,0,R*1.1,.5,1.5);g.closePath();fill('#7f94a4');g.restore()}
  for(let i=0;i<12;i++){const a=i/12*TAU;line(0,0,cos(a)*R*k,sin(a)*R*k*bep,'#5d7472',R*.012+1)}const q=R*.13;poly([[-q,q*bep*.6],[0,-q*1.1],[q,q*bep*.6]],'#ffe08a');poly([[0,-q*1.1],[q,q*bep*.6],[q*.2,q*bep*.9]],'#d9a24a');if(mat){eyes(0,-q*.1,q*.26,{gap:2.6,look:[.6,.3]})}done()}
// tháp cao nhất thế giới (828 m) làm thước đo độ sâu. h = chiều cao vẽ
function thap(x,y,h,c='#c9d6e4'){at(x,y,0,h/828);for(const[w,a,b]of[[150,0,130],[120,130,280],[92,280,420],[66,420,560],[40,560,680],[14,680,828]]){box(-w/2,-b,w,b-a+2,c);box(w*.12,-b,w*.38,b-a+2,dark(c,.24));if(w>20)for(let q=a+20;q<b-12;q+=26)for(let u=-w/2+10;u<w/2-10;u+=20)box(u,-q-10,10,12,rand(q*3+u)>.45?'#ffe08a':'#5d7f98')}done()}
// vách băng khô: lớp ngang, vân nứt
function vachBang(x,y,w,h,o={}){const {seed=1}=o;clip(()=>g.rect(x,y,w,h),()=>{g.fillStyle=vgrad(y,y+h,'#f4fcff','#b4e0f0','#6fb0d0','#3f7fa8');g.fillRect(x,y,w,h);for(let i=0;i<9;i++){g.beginPath();g.moveTo(x,y+h*(i+.6)/9);for(let u=0;u<=w;u+=70)g.lineTo(x+u,y+h*(i+.6)/9+16*sin(u*.006+i*2+seed)+7*sin(u*.021+i));pen(i%2?'#ffffff77':'#2f6a9255',i%2?9:14)}for(let i=0;i<14;i++){let a=x+rand(i+seed)*w,b=y+rand(i*3+seed)*h*.8;g.beginPath();g.moveTo(a,b);for(let j=0;j<5;j++){a+=(rand(i*5+j)-.5)*90;b+=30+50*rand(i*7+j);g.lineTo(a,b)}pen('#ffffffaa',4)}for(let i=0;i<40;i++)ring(x+rand(i*2+seed)*w,y+rand(i*5+seed)*h,4+12*rand(i),'#ffffff88',3)})}
function bienLang(y,c,o={}){const {a=8,v=1,sang='#ffffff'}=o;for(let j=0;j<5;j++){g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2220;x+=40)g.lineTo(x,y+j*j*24+j*20+a*(1+j*.5)*sin(x*(.012-.0015*j)+T*v*(1+.2*j)+j*2));g.lineTo(2220,1500);g.closePath();fill(mix(c[0],c[1],j/4))}for(let i=0;i<26;i++){const q=rand(i),yy=y+18+q*q*360,w=(40+130*rand(i*3))*(.4+q);g.save();fade(.35+.25*sin(T*1.5+i));box(((rand(i*7)*2100+T*12*(1+q))%2200)-140,yy,w,3+6*q,sang,4);g.restore()}}
function quaTuyet(x,y,R,rot,o={}){const {mat=1,look=[-.6,-.3]}=o;glow(x,y,R*1.25,'#bfeaf8',.35);dot(x+R*.03,y+R*.04,R,'#5a98bc');dot(x,y,R,'#eaf8fd');clip(()=>g.arc(x,y,R,0,TAU),()=>{dot(x+R*.42,y+R*.45,R*1.02,'#b4dcec');dot(x-R*.12,y-R*.14,R*.98,'#eef9fd');g.save();g.translate(x,y);g.rotate(rot);for(let i=0;i<22;i++){const a=rand(i+4)*TAU,d=R*.92*sqrt(rand(i+40)),r=R*(.04+.09*rand(i*3));dot(cos(a)*d,sin(a)*d,r,'#c3e2ee');ring(cos(a)*d,sin(a)*d,r,'#ffffff',R*.016,.6,2.8)}for(let i=0;i<7;i++){const a=i/7*TAU;curve(cos(a)*R*.2,sin(a)*R*.2,cos(a+.5)*R*.6,sin(a+.5)*R*.6,cos(a+.4)*R,sin(a+.4)*R,'#a4d2e4',R*.014)}g.restore()});if(mat){at(x,y,0,R/100);eyes(0,-8,15,{gap:3.2,look,mood:.5,bc:'#4a7a94',seed:.7});mouth(0,24,14,{smile:-.1,open:.3,c:'#2a5a78'});done()}}
function kimTuThap(x,y,s,rot=0,o={}){at(x,y,rot,s);poly([[-120,60],[0,-110],[34,74]],'#e9f8fd');poly([[0,-110],[34,74],[124,40]],'#8cc4dc');for(let i=1;i<6;i++){const k=i/6;line(lerp(0,-120,k),lerp(-110,60,k),lerp(0,34,k),lerp(-110,74,k),'#bfe2ee',3);line(lerp(0,34,k),lerp(-110,74,k),lerp(0,124,k),lerp(-110,40,k),'#6fa8c4',3)}if(o.mat){eyes(-28,10,9,{gap:2.6,look:[.8,-.3]});mouth(-28,32,16,{smile:.6,open:.4})}done()}
function saoChoi(x,y,s,a,o={}){at(x,y,a,s);for(let i=5;i>=1;i--){g.save();fade(.16);path(`M0-${18+i*4}Q-${160+i*90}-${10+i*7}-${300+i*120} 0Q-${160+i*90} ${10+i*7} 0 ${18+i*4}Z`,i%2?'#bfeaff':'#ffffff');g.restore()}glow(0,0,90,'#dff6ff',.9);blob(0,0,32,'#f4fcff',{seed:x*.01,amp:.12,sp:.2});blob(5,6,22,'#b4d8e8',{seed:3,amp:.12,sp:.2});done()}

// ==== src/10-nhap-vien.js
// ===== A. Nhập viện =====
KZ.enter({'sot-cao':{type:'zoom',x:960,y:520,len:.6},'can-do':{type:'wipe',dir:'left',len:.55},'da-vang':{type:'zoom',x:1180,y:520,len:.6},'mua-khong-toi':{type:'push',dir:'up',len:.5},'de-nang':{type:'push',dir:'up',len:.5}});
// mây lao vun vút lên trên khi máy rơi xuống. v = quãng rơi tích lũy (px)
const mau3=(a,b,c,k)=>k<.5?mix(a,b,k*2):mix(b,c,k*2-1);
function roiMay(v,c,o={}){const {n=12,seed=3,z0=.5,z1=1.6,a=1,mep=0}=o;for(let i=0;i<n;i++){const z=lerp(z0,z1,i/n),L=1900,y=1500-frac(rand(seed+i)+v*z/L)*L*1.05,x=mep?(i%2?-60+300*rand(seed+i*3.3):1640+330*rand(seed+i*3.3)):rand(seed+i*3.3)*2300-190;g.save();fade(a);cloud(x,y,z*1.5,c[i%c.length],{b:dark(c[i%c.length],.16)});g.restore()}}
KZ.film({
'nhiet-ke-vo'(s){const a=s.on('Forty',.5,.35),b=s.on('Two hundred',.7,.25),c=s.on('Four hundred',.9,.3),e=s.on('And then',.9,.1),h=s.hit('crushes it'),vo=clamp((h+.05)/.75);
  const t=lerp(lerp(lerp(8,40,max(a,.4*seg(s.t,0,1))),200,b),460,c),sau=clamp(.12*seg(s.t,0,2)+.4*b+.48*c);
  const v=(s.t+max(0,s.t-1)*.4)*1500*(h>0?0:1)+(h>0?s.at('crushes it')*2100:0),[sx,sy]=shake(h>-.9?18*clamp(1+h)*(1-clamp(h-.6)):4);
  bg(mix(mix('#fff0b8','#f7a83a',sau*1.6),'#5a1420',max(0,sau*1.7-.7)),mix(mix('#ffc94f','#d95a24',sau*1.6),'#8f2222',max(0,sau*1.7-.7)),mix('#e79a30','#3a0f1c',sau));
  camera(960-sx,540-sy,1+.05*s.p);roiMay(v*.5,[mau3('#ffe9a8','#f08a35','#b8401f',sau),mau3('#ffd970','#d9682a','#8f2a22',sau)],{n:7,seed:21,z0:.4,z1:.8,a:.7});
  if(h<0){g.save();speedLines({n:26,c:mix('#fffbe0','#ffb25a',sau),a:.42,sp:1.7,ang:-PI/2,len:460});g.restore()}
  const vao=outCubic(seg(s.t+.35,0,1.1,x=>x)),y0=lerp(60,370,vao)+140*b+20*c,rot=.17+.035*sin(s.t*2.2),k=lerp(1.2,.98,c);
  if(sau>.4)glow(960,560,820,'#ff6a2a',(sau-.4)*.8);
  let nhan;if(vo<=0){nhietKe(880,y0,k*(1-.12*e*max(0,sin(s.t*17))),rot,{t,vdo:sau*.9,so:b>0?'mo':true,nut:e*.95});
    // con số bám đúng đầu cột đỏ
    const Y=nkY(t),u=[880+cos(rot)*(-74*k)-sin(rot)*Y*k,y0+sin(rot)*(-74*k)+cos(rot)*Y*k];nhan=[u[0]-230,max(120,u[1]-6)]}
  else{glow(880,y0,560,'#ffd9a0',.7*(1-vo));nhietKeVo(880,y0,k,rot,outCubic(vo)*.9+.1*clamp(h/3))}
  // không khí ép vào từ hai bên
  if(e>0&&h<.5)for(const d of[-1,1])for(let i=0;i<4;i++){const q=frac(s.t*1.5+i/4),X=880+d*lerp(900,150,q);g.save();fade(e*sin(q*PI)*.8);g.beginPath();g.moveTo(X+d*50,120);g.quadraticCurveTo(X-d*60,520,X+d*50,920);pen('#ffd98a',16);g.restore()}
  shock(880,y0,h,{r:1100,c:'#fff0c8',w:70});roiMay(v,[mau3('#fff6d8','#e0702f','#6a1a22',sau),mau3('#ffe08a','#c2501f','#4a1220',sau)],{n:6,seed:8,z0:1.5,z1:2.3,a:.92,mep:1});if(nhan&&a>0)tag(nhan[0],nhan[1],`${round(t)}°C`,{p:a,size:84,b:K.doD,r:-.04});done();if(sau>.5)dim((sau-.5)*.25,'#2a0814');vignette(.32,'#3a0f1c')},
'sot-cao'(s){const v=s.on('Its name',1.6,.6,inOut),n=s.on('at least hundreds',3.2,.4,inOut);
  // sao kéo vệt tròn: thời gian trôi rất lâu
  bg('#04131f','#0a2f40','#1b5a5c');nebula(['#0f6a78','#c98a24','#0c4a6a'],{seed:4,a:.5});const X=lerp(960,1190,v),Y=lerp(760,560,v),R=lerp(860,400,v);
  g.save();g.translate(X,Y);for(let i=0;i<90;i++){const r=300+1500*rand(i+1),a=rand(i*2.7)*TAU+n*(1.6+.4*rand(i)),w=.012+n*(1-n)*2.2;g.save();fade(.35+.55*rand(i*3));g.beginPath();g.arc(0,0,r,a-w,a);pen(i%4?'#dff6f4':'#ffe08a',2+3*rand(i*5));g.restore()}g.restore();
  rays(X,Y,{n:18,r:1500,c:'#ffb52e',a:.1*v});for(let i=0;i<4;i++){const k=frac(s.t*.32+i/4);g.save();fade(.32*(1-k));ring(X,Y,R*(1.02+.34*k),'#ffb04a',22*(1-k)+3);g.restore()}
  const nh=.012*sin(s.t*5);camera(960,540,1,nh*.3);
  // nhiệt kế ngậm lệch, đầu trên đã gãy
  kim(X,Y,R*(1+.008*sin(s.t*3.2)),{ho:1,look:[lerp(0,-.55,v),lerp(-.2,.15,v)],ph:s.t*.02+n*.9,open:.32});
  const mx=X-R*.05,my=Y+R*.4;at(mx,my,1.02-.05*sin(s.t*1.6),R/470);g.beginPath();[[-120,0],[-120,640],[-46,700],[-14,628],[22,716],[60,640],[120,690],[120,0]].forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();nhietKe(0,430,1,PI,{t:470,vdo:.35,nut:0});done();
  // môi dưới che đầu ngậm
  at(X,Y+R*.05,.03*sin(T*.9),R/100);curve(-15,33,-2,45,14,33,'#d98a22',7);curve(-15,31,-2,42,14,31,'#5a1a24',3);done();
  for(let i=0;i<9;i++){const k=frac(s.t*.55+rand(i)),a=-2.7+i*.29+.1*rand(i*3),d=R*(1.0+.75*k);giotMoHoi(X+cos(a)*d,Y+sin(a)*d+240*k*k,(.7+.7*rand(i*7))*(1-k*.7)*R/360,'#ffe98a',a+PI/2+k)}
  done();
  if(v>.75)tag(430,300,'VENUS',{p:(v-.75)*4,size:92,b:K.xanhD,r:-.04});
  for(let i=0;i<5;i++){const k=frac(s.t*.12+i*.23);at(lerp(-140,2060,k),160+190*i+60*sin(i*3),k*9+i,.8+rand(i));poly([[-22,-14],[16,-24],[26,10],[-6,24]],'#dff8f6aa');poly([[-22,-14],[16,-24],[2,-6]],'#ffffffaa');done()}vignette(.3,'#020c14')},
'ba-bac-si'(s){const vao=i=>outCubic(clamp((s.t+.55-i*.28)/1.15)),q=s.on('A surgeon',.55,.25,inOut),k2=s.on('a rock doctor',.55,.3,inOut),k3=s.on('and a cloud doctor',.6,.3,inOut),b=s.on('You hold',.55,.25,inOut);
  if(q<1){// ba khoang lao tới từ ba phía, dừng quanh trán bệnh nhân
    camera(960+18*sin(s.t*.6),540,1.03+.02*s.p);troiVu({seed:9,dx:-s.t*30});kim(980,1050,640,{look:[.7*sin(s.t*2.2),-1],ho:1,ph:s.t*.012,quang:.7});const D=[[330,400,1.62],[960,250,1.36],[1590,400,1.62]];D.forEach(([x,y,z],i)=>{const u=vao(i),x0=[-500,960,2500][i],y0=[-200,-520,-260][i],X=lerp(x0,x,u),Y=lerp(y0,y,u);if(u<1){g.save();fade(1-u);line(X,Y,lerp(X,x0,.35),lerp(Y,y0,.35),'#8fe6f0',60*(1-u));g.restore()}khoang(i,X,Y,z,{rot:(1-u)*[.5,0,-.5][i],look:[[.9,.1],[.9*sin(s.t*3),.2],[-.9,.1]][i],mood:u>.9?-.6:0,open:u>.9?talk(s.t*1.3+i*2):0,rh:i===0&&u>.9?[150,-60+34*sin(s.t*10)]:undefined,lh:i===2&&u>.9?[-150,-60+34*sin(s.t*11)]:undefined,lua:1+2*(1-u)})});done()}
  if(q>0&&b<1){// góc sát, nghiêng: ba người giằng một tờ bệnh án
    g.save();g.beginPath();g.rect(W*(1-q),0,W,H);g.clip();const n1=1-k2,n2=k2*(1-k3),jx=lerp(-95,95,k2)*(1-k3)+30*sin(s.t*13),jy=-60*k3+16*sin(s.t*17);camera(lerp(lerp(640,1290,k2),960,k3),lerp(560,430,k3),lerp(1.42,1.2,k3),lerp(lerp(-.09,.09,k2),0,k3));bg('#7a2f1c','#d9682a','#ffb84a');rays(960,600,{n:18,r:1700,c:'#ffe08a',a:.22,sp:.02});hangMay(980,'#ffd970',{r:130,n:9,seed:4,dx:s.t*120});
    khoang(2,960+jx*.3,150+jy,1.55,{look:[k3>.5?0:.2,.9],mood:-.8,open:k3*talk(s.t),lh:[-72,136],rh:[72,136],lua:.4+2*k3});khoang(0,410+jx*.6,600,1.95,{rot:-.12*n1,look:[.9,0],mood:-.8,open:n1*talk(s.t),rh:[136,24],lh:[60,96],lua:.4+2*n1});khoang(1,1510+jx*.6,600,1.95,{rot:.12*n2,look:[-.9,0],mood:-.8,open:n2*talk(s.t),lh:[-136,24],rh:[-60,96],lua:.4+2*n2});benhAn(960+jx,610+jy,.86,.05*sin(s.t*9)+jx*.0008,{sot:1});
    for(let i=0;i<4;i++){const u=frac(s.t*1.7+i/4),e=[[640,430],[1290,430],[700,820],[1240,820]][i];g.save();fade(1-u);line(e[0]+(i%2?60:-60)*u,e[1]-40*u,e[0]+(i%2?120:-120)*u,e[1]-90*u,'#fff6d8',11);g.restore()}done();g.restore()}
  if(b>0){// tuột tay: bệnh án rơi vào tay bạn, ba người ngoái nhìn
    g.save();fade(b);khungDay();const h=max(0,s.hit('You hold')+.1),y=lerp(-420,690,h<.42?pow(h/.42,2):1)-(h>.42?70*exp(-(h-.42)*6)*sin((h-.42)*14):0);camera(960,540,1.05);troiVu({seed:9,dx:-s.t*30});kim(980,1250,700,{look:[0,-1],ho:1,ph:s.t*.012,quang:.7});[[300,250,1.05],[1610,230,1.05],[1120,120,.7]].forEach(([x,yy,z],i)=>khoang(i===2?2:i,x,yy,z,{look:[i?-.8:.8,.8],mood:.7,open:.5,rh:[150,-90],lh:[-150,-90]}));benhAn(960,y,1.32,-.03+.012*sin(s.t*2),{sot:1});gang(530,930,1.45,.42,{lat:-1});gang(1400,920,1.45,-.42);done();g.restore()}vignette(.28,'#020c14')},
'vach-xanh'(s){const x=s.on('Near the bottom',1.9,.5,inOut),m=s.hit('blue mark'),e=s.on('Everybody sees it',1.1,.2,inOut),q=s.on('Nobody explains',.7,.0,inOut);
  const z=lerp(lerp(2.5,3.3,x),1.42,e),cy=lerp(lerp(nkY(500),nkY(35),x),nkY(110),e),cx=lerp(lerp(90,120,x),420,e);
  bg('#ffd76a','#f2a93a','#c4702a');g.save();g.translate(0,-(cy)*.22);bienMay(560,{dx:s.t*40,r:130,gap:130});g.restore();lightShafts({c:'#fffbe0',a:.16,n:5});
  camera(cx,cy,z,-.05*(1-e));
  if(e>0)[[700,-20,1],[1010,90,.94],[760,330,.9]].forEach(([X,Y,k],i)=>khoang(i,X-120+lerp(500,0,outBack(e)),Y,k,{dir:1,look:q>.4?[[.9,-.8],[.2,-1],[.9,.7]][i]:[-1,[.8,.4,-.1][i]],mood:q>.4?.6:0,rot:q*.1*[1,-1,1][i],lh:q>.4?[-120,-70]:[-168,44]}));
  nhietKe(0,0,1,0,{t:460+3*sin(s.t*3),so:x>0&&x<1?'mo':true});
  if(m>-.25){const p=clamp((m+.25)/.5);glow(0,nkY(15),lerp(60,190,p),'#8fd0ff',.4*p*(.8+.2*sin(s.t*4)));nhietKeVach(p);const dx=lerp(330,190,outCubic(p));if(p>0){dom(dx,nkY(15)+34,.62,{dir:-1,look:q>.4?[-.3,-.6]:[.8,-.2],glow:1,lh:[-92,40],rh:[100+8*sin(s.t*5),-6],mood:q*.5,smile:.6-q*.5})}}
  done();vignette(.3,'#5a2a10')},
'can-do'(s){const w=s.on('Weight',.6,.25,inOut),o=s.on('Address',.9,.25,inOut),f=s.on('On paper',.9,.15,inOut);
  if(w<1){const h=s.on('Height',.8,.3,outBack);bg('#0f6a78','#128a98','#0a4a5c');for(let i=0;i<22;i++){const y=80+i*46;box(0,y,W,i%5?3:7,i%5?'#ffffff1c':'#ffffff44')}for(let i=0;i<9;i++)box(120+i*220,0,3,H,'#ffffff14');
    path('M0 900H1920V1080H0Z','#083746');path('M0 900H1920V922H0Z',K.xanh);
    const R=330,r=R*.95,sq=1+.03*sin(s.t*6)*(1-h);softShadow(600,914,300,26,.45);softShadow(1290,914,290,26,.45);earth(600,900-R,R,{spin:s.t*.03});kim(1290,900-r*sq,r*sq,{look:[-.8,-.5],ho:.8,quang:.2});
    // thanh đo hạ xuống đầu
    const yE=900-2*R,yV=900-2*r;box(250,lerp(-60,yE-26,clamp(h)),720,26,'#f7fbf6',8);box(250,lerp(-60,yE-6,clamp(h)),720,10,K.xanhD,4);const yb=lerp(-120,yV-26,outCubic(s.on('ninety five',.6,.35)));box(990,yb,700,26,K.vang,8);box(990,yb+20,700,10,K.nghe,4);
    for(let i=0;i<34;i++)box(1720,130+i*23,i%5?34:70,5,'#ffffffcc',2);line(1754,130,1754,900,'#ffffffcc',6);if(s.hit('ninety five')>0)tag(1590,yV-110,'95%',{p:s.on('ninety five',.4,0),size:84,b:K.doD})}
  if(w>0&&o<1){g.save();g.beginPath();g.rect(0,H*(1-w),W,H*w);g.clip();const can=s.on('Weight',1.3,-.35,elastic)*.13;bg('#ffcf62','#f5a53a','#c96a2c');rays(960,300,{n:18,c:'#fff3c4',a:.2,sp:.01});hangMay(930,'#a84f24',{r:120,n:9,seed:4});
    path('M900 1080L940 300H980L1020 1080Z',K.mo);path('M960 300H980L1020 1080H960Z','#083746');at(960,330,-can);box(-640,-16,1280,32,K.thep,16);box(-640,2,1280,14,K.thepD,8);dot(0,0,44,K.xanh);dot(0,0,18,'#fff');
    for(const d of[-1,1]){at(d*600,0,can);line(0,0,-170,270,K.thepD,7);line(0,0,170,270,K.thepD,7);path('M-230 270H230Q200 350 0 350Q-200 350-230 270Z',K.xanhD);path('M-230 270H230L226 290H-226Z',K.xanhN);if(d<0)earth(0,96,176,{spin:s.t*.03});else kim(0,104,167,{look:[-.9,.6],ho:.7,quang:.1});done()}done();
    tag(1500,850,'81%',{p:s.on('eighty one',.45,.05)*clamp(1-4*o),size:96,b:K.doD});g.restore()}
  if(o>0){g.save();fade(o);const z=lerp(1.35,1,o)*lerp(1,2.1,f);khungDay();camera(lerp(960,1395,f),lerp(540,500,f),z);troiVu({seed:14});const SX=130,SY=1010;for(const[r,c]of[[640,'#ffd98a'],[1190,'#ffd34a'],[1560,'#6fd0ff']]){g.save();fade(.5);g.setLineDash([22,18]);ring(SX,SY,r,c,5);g.restore()}
    sun(SX,SY,250);const u0=min(s.t,s.at('On paper'))-s.at('Address'),a1=-.42-.02*u0,a2=-.33-.012*u0;dot(SX+cos(-.9)*640,SY+sin(-.9)*640,26,'#b9a090');const V=[SX+cos(a1)*1190,SY+sin(a1)*1190],E=[SX+cos(a2)*1560,SY+sin(a2)*1560];kim(V[0],V[1],96,{look:[.9,.1],ho:.6,quang:.3});earth(E[0],E[1],101,{spin:s.t*.03});
    const h=s.on('one planet closer',.6,0);if(h>0&&f<.5)arrow(E[0]-110,E[1]-30,V[0]+112,V[1]+18,'#ffffff',12,h);
    if(f>0){// khung ảnh gia đình
      const cx=(V[0]+E[0])/2,cy=(V[1]+E[1])/2,u=outBack(f);at(cx,cy,-.03,u);g.save();g.beginPath();g.rect(-430,-250,860,500);g.rect(-372,-194,744,388);g.fillStyle='#d9a044';g.fill('evenodd');g.restore();g.lineWidth=6;g.strokeStyle='#ffe0a0';g.strokeRect(-372,-194,744,388);g.strokeRect(-424,-244,848,488);done()}
    done();g.restore()}vignette(.22,'#04131f')},
'da-vang'(s){const v=s.on('wrapped around',1.3,.3,inOut),a=s.on('and made of',.9,.2,inOut);
  if(a<1&&v<1||v>0&&v<1){}
  if(v<1){const k=seg(s.t,.2,2.2,inOut);camera(960+260*v,540-120*v,1.06+.35*v);bg('#fff3cf','#ffd45e','#f0a030');glow(420,140,520,'#ffffff',.6);bienMay(520,{dx:s.t*50,seed:5});
    // mép mây bị vén lên như chăn
    const X=lerp(1500,1010,k),Y=lerp(900,330,k);g.beginPath();g.moveTo(1980,560);g.quadraticCurveTo(1700,lerp(640,220,k),X,Y);g.quadraticCurveTo(lerp(1420,1240,k),lerp(960,620,k),1300,1100);g.lineTo(1980,1100);g.closePath();fill('#c97a22');clip(()=>{g.moveTo(1980,560);g.quadraticCurveTo(1700,lerp(640,220,k),X,Y);g.quadraticCurveTo(lerp(1420,1240,k),lerp(960,620,k),1300,1100);g.lineTo(1980,1100);g.closePath()},()=>{for(let i=0;i<7;i++){g.save();fade(.55);curve(X-20,Y+i*60,1500,700+i*50,1960,620+i*90,'#e39a3a',20);g.restore()}});
    for(let i=0;i<9;i++){const q=i/8,p=quad([1960,560],[1700,lerp(640,220,k)],[X,Y],q);dot(p[0],p[1]+6,72-20*q,'#fff0b4');dot(p[0]+10,p[1]+24,60-18*q,'#ffd65c')}
    gang(X+26,Y-20,1.3,lerp(-.5,-.9,k)+.02*sin(s.t*4),{kieu:'cam'});hangMay(1000,'#ffe49a',{r:120,n:9,seed:31,dx:s.t*90});done()}
  if(v>0&&a<1){g.save();fade(v);khungDay();camera(960,540,lerp(1.5,1.02,v));troiVu({seed:20,dx:s.t*20});const R=440;kim(760,600,R,{face:0,ph:s.t*.09,quang:.8});
    // dải mây quấn quanh như quấn băng
    for(let i=0;i<5;i++){const q=clamp(s.hit('wrapped around')*1.0-i*.28);if(q<=0)continue;const y=600-320+i*150,w=sqrt(max(0,R*R-(y-600)**2))*1.07;g.save();clip(()=>g.rect(760-w-40,y-130,(2*w+80)*q,300),()=>{path(`M${760-w} ${y-34}Q760 ${y+70} ${760+w} ${y-34}L${760+w} ${y+34}Q760 ${y+140} ${760-w} ${y+34}Z`,i%2?'#ffe79c':'#ffd25a');curve(760-w,y-32,760,y+72,760+w,y-32,'#fff8dc',9);for(let j=0;j<4;j++)curve(760-w*.6+j*w*.35,y+18+20*(1-abs(j-1.5)/2),760-w*.5+j*w*.35,y+40,760-w*.4+j*w*.35,y+26+20*(1-abs(j-1.5)/2),'#e8a63a',8)});g.restore()}
    khoang(0,1520,430+20*sin(s.t),1.25,{look:[-.9,.3],mood:.5,lh:[-150,-60],open:.3});khoang(2,1660,820,.8,{look:[-.9,-.2]});done();g.restore()}
  if(a>0){g.save();fade(a);khungDay();const k=s.hit('sulfuric acid');camera(960,540,1.03+.02*s.t*.3);bg('#ffe07a','#f5b030','#b8641e');bienMay(690,{dx:s.t*70,seed:12,r:120});
    // giọt axit bám đầu ngón, găng thủng
    gang(1060,560,2.5,-.62,{kieu:'chi'});const T0=[[-40,-250],[-62,-196],[-30,-170]];at(1060,560,-.62,2.5);T0.forEach(([u,w],i)=>{const q=clamp((k+.3-i*.2)/1.1);if(q>0){dot(u,w,17*q,'#8a5a1a');dot(u,w,12*q,'#f5b030');ring(u,w,15*q,'#fff6a0',3)}});done();
    const P1=[1060+2.5*(cos(-.62)*-50-sin(-.62)*-250),560+2.5*(sin(-.62)*-50+cos(-.62)*-250)];smoke(P1[0],P1[1]+20,{n:10,h:420,w:44,c:'#fffbe4',sp:.35,lean:140});for(let i=0;i<4;i++){const q=frac(s.t*.7+i/4);giotMoHoi(P1[0]-160+i*130,lerp(-60,1140,q),1.5,'#fff27a')}
    tag(430,330,'H₂SO₄',{p:s.on('sulfuric acid',.5,.1),size:110,b:'#a8571a'});hangMay(1010,'#fff0b8',{r:130,n:8,seed:44,dx:s.t*120});done();g.restore()}vignette(.2,'#5a2a10')},
'mua-khong-toi'(s){const n=s.on('but never lands',.6,.1),k=s.on('so hot',1.5,.3),x=s.hit('vanish'),r=s.on('vanish',1,-.25,inOut),sau=clamp(s.t/s.at('vanish'));
  if(r<1){bg(mix('#ffe48a','#f0702a',sau),mix('#ffc04a','#c23a24',sau),mix('#e08f2c','#7a1a22',sau));const v=s.t*1300;roiMay(v*.4,[mix('#fff0b8','#d95a2a',sau),mix('#ffd970','#b8401f',sau)],{n:7,seed:4,z0:.4,z1:.9,a:.75});
    // mưa quanh ta, cùng rơi nên trôi chậm
    for(let i=0;i<34;i++){const z=.4+rand(i)*.9,y=frac(rand(i*3)+s.t*(.12+.2*(rand(i*7)-.5)))*1300-110,X=rand(i*2.3+1)*2000-40,m=clamp(1.15-k*1.25-rand(i)*.2);if(m>0)giotMoHoi(X+(X-900)*.05,y,z*1.5*m,'#fff3a0')}
    speedLines({n:18,c:'#fff6cf',a:.3,sp:1.4,ang:-PI/2,len:300});const m=max(.0,1-.72*k)*(x>0?max(0,1-x*4):1),Y=520+24*sin(s.t*3);reoNong(6,'#ffd08a',.2*k);
    if(m>0){at(900,Y,.06*sin(s.t*5));g.save();g.scale(8.4*m,8.4*m*(1+.05*sin(s.t*13)));g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(10,-8,17,2,17,12);g.arc(0,12,17,0,PI);g.bezierCurveTo(-17,2,-10,-8,0,-26);fill('#ffe45a');path('M0-26C10-8 17 2 17 12A17 17 0 0 1 2 29C16 12 8-6 0-26Z','#e8b52a');oval(-8,8,3,6,'#ffffffcc',.3);g.restore();eyes(0,78*m,27*m,{gap:2.7,look:[0,k>.3?1:-.4],mood:k>.3?.9:0,seed:.2,bc:'#8a4a1c'});mouth(0,140*m,46*m,{smile:k>.3?-.4:.9,open:k>.3?.5:.1,c:'#7a3a14'});done();
      if(k>.1)for(let i=0;i<7;i++){const q=frac(s.t*.9+i/7);g.save();fade(k*sin(q*PI)*.8);dot(900+(i-3)*44*m+20*sin(q*6+i),Y-150*m-q*300,26*q+8,'#fff3cf');g.restore()}}
    puff(900,Y+30,x,{n:12,r:240,c:'#fff3cf',dur:1.1,rise:220});roiMay(v,[mix('#fff6d8','#a8301f',sau)],{n:3,seed:13,z0:1.7,z1:2.2,a:.85})}
  if(r>0){g.save();fade(r);khungDay();camera(960,540,1.12-.1*r);matDat(DAT.ngay,{y:830,seed:9,sx:300,sy:640});g.save();g.scale(1,1);['#d98a2a','#f0ab35','#ffd25a','#ffe9a0'].forEach((c,i)=>hangMay(330-i*78,c,{r:110,n:11,seed:5+i,dx:s.t*20*(i+1),up:-1,base:H+900}));g.restore();
    for(let i=0;i<70;i++){const X=(i+.5)*28+10*sin(i*9),L=150+170*rand(i),q=frac(rand(i*3)+s.t*.8);g.save();line(X,360,X-10,360+L,lgradV(360,360+L),7);g.restore();giotMoHoi(X-6*q,360+L*q*.8,.55*(1-q),'#fff3a0')}
    venera(1450,850,.34,{look:[-.2,-1],nong:.2});done();g.restore()}vignette(.24,'#4a1420')},
'mach-dap'(s){const a=s.on('The ground takes',.9,.3,inOut),b=s.hit('race around'),bk=s.on('The clouds',1,.3,inOut);const cx=960,cy=lerp(560,600,bk),R=lerp(560,400,bk);
  bg('#06202c','#0c4552','#0a3040');stars({seed:31,c:['#fff','#a8f0ff']});const gz=seg(s.t,.5,s.at('The ground takes')+.6,inOut);camera(lerp(1010,960,gz),lerp(120,540,gz),(lerp(3.1,1,gz))+.012*sin(s.t*7)*(b<0?1:.3),lerp(-.16,0,gz));glow(cx,cy,R*2,'#f2b230',.55);
  // vành mây chạy nhanh: 4 ngày một vòng; đất: 243 ngày. Tỉ lệ góc giữ đúng khoảng 60 lần
  const sp=lerp(.9,2.6,bk),ph=s.t*sp;if(true){for(let j=0;j<4;j++){const rr=R*(1.72-j*.17);g.save();g.translate(cx,cy);g.rotate(-(ph*(1-j*.09)));for(let i=0;i<11;i++){const a0=i/11*TAU+j,l=.32+.2*rand(i+j*7);g.beginPath();g.arc(0,0,rr,a0,a0+l);pen([ '#c9772a','#f0a838','#ffcf5a','#fff0b8'][j],R*.15*(1-.25*rand(i*3+j)))}g.restore()}}
  // đĩa đất nhìn từ trên cực
  dot(cx,cy,R*1.03,'#3b1520');dot(cx,cy,R,'#a8482a');g.save();g.translate(cx,cy);g.rotate(-ph/60);clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=0;i<26;i++){const q=rand(i+3)*TAU,d=R*sqrt(rand(i+9));blob(cos(q)*d,sin(q)*d,R*(.08+.12*rand(i)),i%3?'#8f3823':'#c45f33',{seed:i,t:0})}for(let i=0;i<9;i++){const q=i/9*TAU;curve(cos(q)*R*.15,sin(q)*R*.15,cos(q+.3)*R*.6,sin(q+.3)*R*.6,cos(q+.1)*R,sin(q+.1)*R,'#6b2620',7)}for(let i=0;i<7;i++){const q=rand(i+60)*TAU,d=R*.75*sqrt(rand(i+70));dot(cos(q)*d,sin(q)*d,R*.07,'#d9743c');dot(cos(q)*d,sin(q)*d,R*.03,'#5a1a1e')}});
  const u=[cos(-PI/2)*R*.8,sin(-PI/2)*R*.8];line(0,0,u[0],u[1],'#ffe08a',9);at(u[0],u[1],ph/60);softShadow(0,6,40,10,.5);line(0,0,0,-130,'#f7fbf6',10);path('M4-130L104-98L4-66Z',K.do);done();g.restore();dot(cx,cy,24,'#ffe08a');
  // Đom cưỡi mây
  if(bk>0){const A=-ph*1.0+1.2,rr=R*1.5,X=cx+cos(A)*rr,Y=cy+sin(A)*rr*1;at(X,Y,0,outBack(bk));for(let i=1;i<6;i++){g.save();fade(.5-i*.08);dot(cos(A+PI/2)*0-(cos(A+i*.09)-cos(A))*-rr,(sin(A+i*.09)-sin(A))*rr,46-6*i,'#fff6d8');g.restore()}cloud(0,60,.75,'#fffbe8');dom(0,-38,.62,{look:[.9*sin(s.t*9),.9*cos(s.t*9)],mood:.8,open:.7,fly:0,lh:[-80,-40],rh:[80,-40]});done()}
  done();if(a>0)tag(350,250,'243 days',{p:a,size:74,b:'#8f3823'});if(b>-.1)tag(1590,870,'~4 days',{p:clamp((b+.1)*2.4),size:74,b:'#b8741a'});
  // nhịp tim chạy mép dưới
  g.beginPath();for(let x=0;x<=W;x+=12){const q=frac(x/520-s.t*.55),y=1010+(q>.4&&q<.46?-70*(q-.4)/.06:q>=.46&&q<.52?-70+150*(q-.46)/.06:q>=.52&&q<.58?80-80*(q-.52)/.06:0)*(1-bk*.2);x?g.lineTo(x,y):g.moveTo(x,y)}pen('#ff6a5a',9);vignette(.3,'#020c14')},
'de-nang'(s){const k=seg(s.t,.1,s.at('At the bottom')+.7,inOut),b=s.on('At the bottom',.7,.05),m=s.on('like nine hundred',.9,.2,inOut),D=2900,cy=540+D*k;
  const xg=lerp(1960,1000,outCubic(m));camera(960,cy,1);
  // trời Sao Kim theo chiều cao
  g.fillStyle=vgrad(0,D+1080,'#ffe58a','#ffb43a','#f07a2a','#c2401f','#7a1a22');g.fillRect(-W,-H,W*3,D+3*H);for(let j=0;j<9;j++)hangMay(260+j*150,mix('#fff0b8','#f0a038',j/9),{r:90+j*6,n:12,seed:j*5,dx:s.t*40*(j%2?1:-1),base:260+j*150+130,rim:'#fff8dc'});
  for(let j=0;j<14;j++){const y=1700+j*140;g.save();fade(.2);box(((j*430+s.t*60)%2600)-500,y,700+80*j%500,34,'#ffd08a',17);g.restore()}
  g.save();g.translate(0,D);const y0=870;hills(y0-10,'#8a2f22',{amp:16,seed:3});nuiKhien(500,y0,900,190,'#7a2420');phienDa(y0,DAT.ngay,{seed:3,rows:4});g.restore();
  // khoang lặn: vỏ móp dần, mũi tên khí ép
  const ep=clamp(k*1.1),X=lerp(960,520,m),Y=cy+lerp(-60,120,b)+10*sin(s.t*2),q=1-.16*ep*b;at(X,Y,.02*sin(s.t*20)*ep,1,1);g.scale(1.75*(1+.10*b),1.75*q);khoang(1,0,0,1,{bob:0,look:[.1,b?.2:.9],mood:.5+ep,open:.2+.6*ep,lua:1-ep,lh:[lerp(-168,-120,ep),lerp(40,-110,ep)],rh:[lerp(168,120,ep),lerp(40,-110,ep)]});
  if(b>0){g.save();fade(b);for(const[a,c,d,e]of[[-104,-70,-70,-40],[-70,-40,-96,-4],[100,-60,72,-26],[72,-26,98,12],[-60,96,-20,76],[60,98,24,78]])line(a,c,d,e,'#6f8886',6);g.restore()}done();
  for(let i=0;i<10;i++){const a=i/10*TAU+.3,u=frac(s.t*1.1+i*.13),d=lerp(520,270,u);g.save();fade(ep*sin(u*PI));at(X+cos(a)*d,Y+sin(a)*d*.82,a+PI);path('M-60-14H8V-38L58 0L8 38V14H-60Z','#fff0b8');done();g.restore()}
  // bên kia: biển Trái Đất
  if(m>0){g.save();g.beginPath();poly2([[xg+60,cy-560],[W+80,cy-560],[W+80,cy+560],[xg-60,cy+560]]);g.clip();g.fillStyle=vgrad(cy-540,cy+540,'#0d5a86','#08304e','#04182a');g.fillRect(0,cy-560,W+100,1130);g.save();g.translate(0,cy-540);bubbles(16,{x0:xg,w:W-xg,c:'#8fe6f0',r:12});lightShafts({n:5,a:.1,c:'#8fe6f0'});hills(960,'#0a2238',{amp:30,seed:8});for(let i=0;i<8;i++){const u=xg+60+i*120;curve(u,980,u+26*sin(s.t+i),900,u+10*sin(s.t*1.3+i),830-60*rand(i),'#0f4a5a',18)}g.restore();
    tauNgam(lerp(2300,1480,outCubic(m))+20*sin(s.t),cy+30+14*sin(s.t*1.4),1.12,-1);fish(1200+30*s.t,cy-330,.8,{c:'#6fb4e8',f:'#a8e0f0'});fish(1330+30*s.t,cy-280,.55,{c:'#6fb4e8',f:'#a8e0f0',seed:2});g.restore();line(xg+60,cy-560,xg-60,cy+560,'#ffffff',14);
    tag(1470,cy+330,'900 m',{p:(m-.4)*2,size:80,b:'#0d5a86'})}
  if(b>0)tag(lerp(1420,420,m),cy+lerp(-300,-380,m),'×92',{p:s.on('ninety two',.45,.05),size:120,b:K.doD});done();vignette(.26,'#2a0814')},
'chi-chay'(s){const m=s.on('melts',2.2,.15,inOut),d=s.on('And this is',1.0,.2,inOut),w=s.on('Midnight here',1.4,.2,inOut),P0=pha(DAT.ngay,DAT.dem,d);
  camera(960-30*s.p,lerp(560,520,d)-20*w,lerp(1.05,1.0,w));matDat(P0,{y:560,seed:12,sang:.6*d,sx:1500,sy:230});reoNong(5,'#ffd08a',.16);
  const tha=s.t<.42?-520*(1-(s.t/.42)**2):0,X=900,Y=900,sq=s.t>.42&&s.t<.75?.12*sin((s.t-.42)/.33*PI):0;
  // vũng và cục chì
  softShadow(X,Y+10,330+240*m,40,.45);if(m>0){blob(X,Y,lerp(150,470,m),'#5f7078',{amp:.05,seed:2,sp:.3,sy:.2,n:14});blob(X-8,Y-8,lerp(140,446,m),'#a9bcc2',{amp:.05,seed:2,sp:.3,sy:.18,n:14});oval(X-160*m,Y-26*m,120*m,13*m,'#eef8fa',-.03);oval(X+190*m,Y+14*m,60*m,8*m,'#dfeef2')}
  if(m<.98){at(X,Y+tha,0,(1+sq)*(1+.25*m),(1-sq)*(1-.93*m));path('M-150 0L-104-300H104L150 0Q0 26-150 0Z','#7b8d95');path('M20-300H104L150 0Q90 14 40 14Z','#56666e');path('M-104-300H104L112-256H-112Z','#a9bcc2');oval(0,-300,104,20,'#c3d2d6');ring(0,-344,44,'#56666e',22);ring(-3,-347,44,'#a9bcc2',12);text(0,-66,'Pb',92,{c:'#eef8fa',w:900,qa:m<.02&&tha===0});done()}
  for(let i=0;i<5;i++){const q=clamp(m*1.5-i*.1);if(q>0&&m<.95){const u=X-120+i*60;oval(u,Y-8-150*(1-m)*(1-q*.3),18,54*(1-m),'#a9bcc2')}}
  const my=lerp(Y-190+tha,Y-10,m);eyes(X,my,lerp(34,30,m),{gap:lerp(2.6,3.6,m),look:[m>.3?0:.3,m>.3?-.8:.2],mood:m>.05&&m<.8?.9:0,bc:'#24343c',seed:.6});mouth(X,my+lerp(60,34,m),lerp(54,70,m),{smile:m>.6?.7:m>.05?-.5:.3,open:m>.05&&m<.7?.6:0,c:'#24343c'});
  smoke(X+60,Y-30,{n:7,h:420,w:30,c:P0.sky[2],sp:.22,lean:160});
  // nửa đêm: chăn mây kín, không trăng sao; khoang bác sĩ cầm quạt giấy
  if(d>0){const e=outBack(d);khoang(2,lerp(2300,1530,e),430,1.35,{look:[-.7,.7],mood:.7,open:.3,rh:[150,-60],lh:[-140+20*sin(s.t*9),-70]});at(lerp(2300,1530,e)-150+26*sin(s.t*9),430-150,-.5+.5*sin(s.t*9),1.1);for(let i=0;i<7;i++)poly([[0,60],[-90+i*26,-80],[-64+i*26,-86]],i%2?'#8fe6f0':'#f7fbf6');done();
    if(d>.5)dongHo(330,280,1.05,lerp(9,12,outCubic((d-.5)*2)))}
  daGan(P0,{seed:4,y:1030});done();vignette(.28,'#2a0814')}
});
function dongHo(x,y,s,gio,o={}){at(x,y,.03*sin(T*2),s);dot(8,12,150,'#0004');dot(0,0,150,K.mo);dot(0,0,130,'#f7fbf6');for(let i=0;i<12;i++){at(0,0,i/12*TAU);box(-5,-122,10,i%3?16:30,K.mo,4);done()}at(0,0,gio/12*TAU);box(-9,-78,18,92,'#12303f',9);done();at(0,0,gio*TAU);box(-6,-112,12,126,K.do,6);done();dot(0,0,14,'#12303f');done()}
function nhietKeVach(p){const Y=nkY(15);g.save();fade(p);ring(0,Y,lerp(150,96,p),'#ffffff',7);g.restore()}
const khungDay=()=>{g.beginPath();g.rect(0,0,W,H);g.clip()},lgradV=(a,b)=>vgrad(a,b,'#fff3a0ee','#fff3a000');

// ==== src/20-kham.js
// ===== B. Khám: họ Venera, ra đa, cái mùi =====
KZ.enter({'que-tham':{type:'iris',x:960,y:420,len:.7},'thi-tham':{type:'wipe',dir:'down',len:.5},'nap-che':{type:'push',dir:'left',len:.5},'chup-ra-da':{type:'wipe',dir:'up',len:.6},'dung-nham-moi':{type:'zoom',x:1180,y:520,len:.6},'dau-hoi':{type:'push',dir:'left',len:.5}});
KZ.film({
'que-tham'(s){const x=s.on('The Soviet Union',.8,.25,inOut),h=s.on('hard to kill',.6,.1);
  if(x<1){const u=seg(s.t,-.2,3.6,inOut),[sx,sy]=shake(5*u);camera(960+sx,540+sy,1.04+.1*u,.04*sin(s.t*.8));
    // vẽ từ xa tới gần: trời sáng ở cuống họng, rồi từng vòng mây
    bg('#fff6d8');glow(960,430,620,'#ffffff',.9);const V=[[250,'#ffe9a0'],[345,'#ffcf5a'],[470,'#f0a338'],[640,'#cf7428'],[850,'#96401f'],[1120,'#4f1a1f']];V.forEach(([r,c],j)=>{const X=960+16*sin(s.t*.7+j)*(j*.4),Y=430+j*20,m=15;g.beginPath();g.rect(-W,-H,3*W,3*H);for(let q=1;q>=0;q--){g.beginPath();g.rect(-W,-H,3*W,3*H);const p=[];for(let i=0;i<m*6;i++){const a=-i/(m*6)*TAU,b=abs(sin(a*m/2+j*1.3+s.t*.12)),z=r*(1+(q?-.035:0)-.16*b);p.push([X+cos(a)*z,Y+sin(a)*z*.86])}poly2(p);fill(q?lite(c,.35):c)}
      if(j===2){at(960+20*sin(s.t),lerp(-420,300,u),.05*sin(s.t*2),.5+.25*u);line(0,-1500,0,-330,'#d5e2d8',26);line(-6,-1500,-6,-330,'#ffffff',9);done();venera(960+20*sin(s.t),lerp(-420,330,u),lerp(.5,1.02,u),{bay:1,rot:.05*sin(s.t*2),look:[.2*sin(s.t*2),.7],nong:.35*h})}});
    for(let i=0;i<4;i++){const k=frac(s.t*.5+i/4);giotMoHoi(300+i*440,lerp(-80,1150,k),1.2,'#ffe98a')}done()}
  if(x>0){g.save();g.beginPath();g.rect(0,H*(1-x),W,H*x);g.clip();const c=s.on('called Venera',.6,.1);troiVu({seed:33,dx:-s.t*90});kim(1700,980,640,{look:[-1,-.6],mat:'to',ho:.6,ph:s.t*.02});
    // cả họ bay thành đội hình, tàu đầu đàn sát ống kính
    for(let i=5;i>=0;i--){const z=[1.18,.78,.6,.46,.36,.28][i],X=[620,1010,330,1230,140,860][i]+14*sin(s.t*1.3+i)+(1-outCubic(x))*-600*(i+1)*.3,Y=[640,330,300,560,560,150][i]+12*cos(s.t*1.1+i*2);for(let q=1;q<4;q++){g.save();fade(.3/q);line(X-120*z,Y,X-(260+130*q)*z,Y+30*q*z-30*z,'#8fe6f0',34*z/q);g.restore()}if(i%2&&i>2)trung(X,Y,z*1.1,{look:[.8,.2],rot:.1,mood:0});else venera(X,Y,z,{bay:1,rot:.09+.03*sin(s.t*2+i),look:[.8,.25]})}
    if(c>0)tag(330,950,'VENERA',{p:c,size:96,b:K.doD,r:-.03});g.restore()}vignette(.3,'#2a0814')},
'ba-que-dau'(s){const D=1500,k=seg(s.t,.1,s.at('until the air')+.4,inOut),cy=540+D*k,c=s.hit('crushed them');camera(960,cy,1);
  g.fillStyle=vgrad(0,D+1080,'#ffe9a0','#ffc04a','#ee7f2c','#b03a20','#5a141c');g.fillRect(-W,-H,3*W,D+3*H);for(let j=0;j<6;j++)hangMay(170+j*120,mix('#fff3c8','#ee9a34',j/6),{r:100,n:11,seed:j*3+2,dx:s.t*50*(j%2?1:-1),base:170+j*120+150});
  for(let j=0;j<12;j++){g.save();fade(.18);box(((j*510+s.t*70)%2700)-600,1000+j*140,800,38,'#ffc07a',19);g.restore()}
  // ba quả treo dù, sâu dần, bẹp lần lượt
  [[400,-190,1.02,0,-170],[960,130,1.2,.28,60],[1540,430,1.36,.56,270]].forEach(([X,off,z,d,cuoi],i)=>{const b=outBack(clamp((c+.15-d)/.32)),Y=cy+lerp(off,cuoi,k)+14*sin(s.t*1.7+i*2)+(c>d?(c-d)*60:0),sw=.09*sin(s.t*1.6+i*2);trung(X+20*sin(s.t+i),Y,z*1.15,{rot:sw+(b>.5?.3*(b-.5):0),bep:clamp(b),du:1,look:[.3*sin(s.t*2+i),.7],nong:.3+.2*i});
    if(b<.4){songRa(X+20,Y-160*z,s.t*.9+i*.3,{n:3,r:230,a0:-2.4,a1:-.75,c:'#fffbe0',w:12})}
    if(b>.02&&b<1){for(const q of[-1,1])for(let e=0;e<3;e++)line(X+q*(150+e*40),Y-60+e*50,X+q*(110+e*40),Y-50+e*44,'#fff0b8',10)}burst(X,Y,c-d,{n:16,r:300,c:['#fff0b8','#ffb04a','#c9d6d2'],size:12})});
  // số họ gọi về, biến mất khi im tiếng
  const S0=[['33°',s.on('calling out',.4,.05)],['150°',s.on('calling out',.4,-.35)],['262°',s.on('calling out',.4,-.75)]];S0.forEach(([w,p],i)=>{const d=[0,.28,.56][i],q=p*(1-clamp((c+.1-d)*5)),X=[400,960,1540][i]+[215,-245,-275][i],Y=cy+lerp([-190,130,430][i],[-170,60,270][i],k)-40;if(q>0)tag(X,Y,w,{p:q,size:62,b:K.xanhD})});
  done();const m=['#fff0c0','#c2501f'];for(let i=0;i<2;i++){const y=1500-frac(k*1.1+i*.5)*2200;cloud(i?1960:-60,y,1.7,mix(m[0],m[1],k))}vignette(.32,'#2a0814')},
'thi-tham'(s){const h=s.hit('hit the ground'),w=s.on('Weeks later',.6,.25,inOut),q=s.on('It had been',.9,.2,inOut),HG=s.at('hit the ground');
  if(w<1||q>0){const xa=q>0;const P0=pha(DAT.dem,DAT.ngay,.28);g.save();if(xa){fade(q);khungDay()}
    const [sx,sy]=shake(h>0&&h<.6?34*(1-h/.6):0);camera(xa?lerp(960,1010,q):960+sx,xa?lerp(560,640,s.p):540+sy,xa?lerp(1.05,1.5,s.p*q):1);matDat(P0,{y:560,seed:22,sang:.7});
    const f=clamp((s.t+.25)/(HG+.25)),Y=h<0&&!xa?lerp(40,820,f*f):826,im=xa?1:clamp(h*1.4-.3);
    if(!xa&&h<0){// dù rách bay lại phía sau
      at(980-160*f,Y-430,-.3+.2*sin(s.t*8));path('M-190 40Q-160-130 0-134Q150-120 200 30Q140-10 96 40L60-20L20 44Q-40 6-96 46Q-150 10-190 40Z','#f4f0e0');path('M0-134Q60-60 60-20L20 44Q-40 6-96 46Q-60-60 0-134Z',K.do);done();for(const d of[-1,.2,1])curve(1000,Y-90,980-80*f+d*60,Y-260,980-160*f+d*150,Y-400,'#f6ead0',5);speedLines({n:14,ang:-PI/2,a:.3,c:'#ffd9a0',len:360})}
    if(!xa)puff(1000,870,h,{n:14,r:420,c:'#d9743c',dur:1.8,rise:90});if(!xa)burst(1000,860,h,{n:24,r:520,c:['#3b1520','#8a2f22','#ffb04a'],size:22,grav:260});softShadow(1010,912,190,30,h>0||xa?.5:0);
    trung(1000,Y,1.42,{rot:h>0||xa?1.15*outBack(clamp(h/.35+(xa?1:0))):.1,look:xa?[-.6,-.3]:[0,.9],shut:h>0&&!xa?1:xa?.25+.15*sin(s.t*2):0,mood:.7,nong:.35});
    if(xa){for(let i=0;i<5;i++){const e=frac(s.t*.45+i/5);g.save();fade(.85*sin(e*PI));ring(1160,790,30+520*e,'#8fe6f0',7*(1-e)+2,-1.25,.1);g.restore()}tag(1390,470,'23 min',{p:s.on('twenty three',.5,.1),size:88,b:K.xanhD})}
    else if(im>0)dim(.38*im,'#12060f');daGan(P0,{seed:6,y:1040});done();g.restore()}
  if(w>0&&q<1){g.save();g.beginPath();g.rect(0,0,W*w,H);g.clip();const e=s.hit('Weeks later'),nghe=s.on('checked the tapes',1.2,-.2);bg('#123f3a','#0d5a52','#0a2f33');
    // phòng nghe băng: máy băng cối cỡ lớn, cửa sổ tuyết
    for(let i=0;i<6;i++)box(i*330,0,318,700,i%2?'#14544c':'#114a44');box(1330,70,460,400,'#083230',14);box(1352,92,416,356,'#1d3f6a',8);for(let i=0;i<26;i++){const y=frac(rand(i)+s.t*.12)*356;dot(1352+rand(i*3)*416,92+y,4+4*rand(i*5),'#ffffff')}box(1552,92,14,356,'#083230');box(-20,820,1960,300,'#6a3f22');box(-20,820,1960,26,'#a8703c');
    box(150,150,1080,690,'#c3b48f',34);box(150,150,1080,690,'#00000018',34);box(180,180,1020,630,'#e6d9b4',24);
    for(const[X,rr,v]of[[440,220,1],[940,170,1.35]]){dot(X+8,410+10,232,'#0003');dot(X,410,228,'#4a3a2a');dot(X,410,rr,'#6b3a22');for(let i=0;i<5;i++)ring(X,410,rr-14-i*13,'#58301d',3);at(X,410,s.t*2.6*v);for(let i=0;i<3;i++){at(0,0,i/3*TAU);path('M-34-40Q0-190 34-40Z','#e6d9b4');done()}dot(0,0,54,'#f7fbf6');dot(0,0,18,'#4a3a2a');done()}
    curve(560,600,690,740,820,560,'#6b3a22',11);box(620,610,140,92,'#4a3a2a',10);
    // màn sóng: nhiễu tan, còn nhịp thở nhỏ
    box(210,700,960,96,'#0a2f33',12);g.beginPath();for(let x=0;x<=930;x+=6){const ph=x/930*9-s.t*2.2,pu=exp(-(((frac(ph/3)-.5)*9)**2)),n=(rand(floor(x/6)+floor(s.t*24)*13)-.5)*70*(1-nghe*.93),y=748+n+pu*28*sin(ph*18)*nghe;x?g.lineTo(225+x,y):g.moveTo(225,y)}pen(mix('#5a8f86','#8ff0d0',nghe),5);
    const u=outBack(clamp(e*1.5));dom(1470,lerp(1200,690,u),1.7,{dir:-1,look:[.7,nghe>.5?.4:-.1],shut:nghe>.5?0:undefined,open:nghe>.7?.5:0,mood:nghe>.7?.5:0,glow:.5+.5*nghe,rh:[88,-46],lh:[-88,-46],fly:.3,hat:()=>{g.beginPath();g.arc(0,-56,92,-PI*.98,-PI*.02);pen('#1b2f3a',15);for(const d of[-1,1]){box(d*88-20,-84,40,70,K.do,16);box(d*88-(d<0?20:2),-84,22,70,K.doD,12)}}});curve(1330,770,1250,900,1160,800,'#1b2f3a',9);g.restore()}
  vignette(.3,'#12060f')},
'buc-anh'(s){const r=s.on('Flat',1.2,.35,inOut),q=clamp((s.t+1.1)/(s.at('Flat')+.5));
  const anh=()=>{// chính bức ảnh: máy sát đất, trời thấp như nắp
    const P0=DAT.ngay;bg('#ffd98a','#f2a040','#d5762c');nuiKhien(1500,470,1100,90,'#c2602a');hills(474,'#a84c24',{amp:10,seed:7});phienDa(488,P0,{seed:41,rows:6,far:46,k:1.5});for(let i=0;i<26;i++){const y=560+430*rand(i)**.7,z=(y-440)/600;at(rand(i*3)*1920,y,.2*(rand(i*5)-.5),z);poly([[-90,10],[-60,-46],[40,-58],[104,-10],[70,26],[-40,30]],'#5d2a22');poly([[-90,10],[-60,-46],[40,-58],[14,-14]],'#b8653a');done()}};
  const den=()=>{anh();g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,W,H);g.restore()};
  if(r<1){bg('#0a2f40','#0f5f68','#0a2f40');for(let i=0;i<20;i++)box(i*100,0,3,H,'#ffffff0c');for(let i=0;i<11;i++)box(0,i*100,W,3,'#ffffff0c');const [sx,sy]=shake(2);
    // tấm toàn cảnh in ra từng dải dọc trên trống máy
    const w=1660,h=640,X=130,Y=200;camera(960+sx+lerp(-150,150,q)*(1-r),540+sy,lerp(1.18,1.05,q)*(1+.5*r));box(X-60,Y-70,w+120,h+150,'#083746',26);box(X-60,Y-70,w+120,34,K.thepD,17);box(X-60,Y+h+44,w+120,34,K.thepD,17);box(X-16,Y-16,w+32,h+32,'#f7fbf6',8);box(X,Y,w,h,'#d5e2d8');
    const c=floor(q*50)/50;g.save();g.beginPath();g.rect(X,Y,w*clamp(c),h);g.clip();g.translate(X,Y);g.scale(w/W,h/H*1.45);g.translate(0,-250);den();g.restore();for(let i=0;i<50*c;i+=1){g.save();fade(.10*rand(i));box(X+i*w/50,Y,w/50,h,i%2?'#000':'#fff');g.restore()}
    if(q<1){const px=X+w*q;box(px-9,Y-54,18,h+108,'#8ff0d0',9);glow(px,Y+h/2,260,'#8ff0d0',.5);box(px-46,Y-86,92,50,K.do,12);box(px-46,Y+h+36,92,50,K.do,12)}
    gang(1640,1010,1.25,-.25,{kieu:'nem'});done()}
  if(r>0){g.save();const z=lerp(.62,1.04,r)+.05*max(0,s.p-.6);g.beginPath();g.rect(lerp(130,0,r),lerp(200,0,r),lerp(1660,W,r),lerp(640,H,r));g.clip();camera(960,560-20*s.p,max(1,z));anh();const m=s.on('under a sky',1.3,.2,inOut);
    // bầu trời hạ xuống như nắp đậy
    if(m>0){for(let i=0;i<4;i++)hangMay(lerp(-260,250-i*78,m),['#c9702a','#e0893a','#f0a850','#ffc772'][i],{r:110,n:10,seed:60+i,dx:s.t*26*(i+1),up:-1,base:H+900})}
    // đế răng cưa của tàu ở mép dưới
    for(let i=0;i<15;i++){const a=lerp(-.62,.62,i/14),X=960+sin(a)*1500,Y=2280-cos(a)*1290;at(X,Y,a);poly([[-54,40],[-30,-62],[30,-62],[54,40]],'#7d9492');poly([[-54,40],[-30,-62],[-4,-62],[-16,40]],'#d5e2d8');done()}g.beginPath();g.arc(960,2280,1262,0,TAU);fill('#93a8a4');g.beginPath();g.arc(960,2284,1232,0,TAU);fill('#5d7472');done();g.restore()}
  vignette(.26,'#2a0814')},
'nap-che'(s){const t2=s.on('Two of them',.7,.15,inOut),k=s.hit('inside of a lid'),r=s.hit('refused');
  if(t2<1){const P0=pha(DAT.ngay,DAT.dem,.35);camera(lerp(900,1020,s.p*1.6),540,1.06);matDat(P0,{y:520,seed:31});
    [[210,650,.62],[640,700,.82],[1130,760,1.02],[1730,820,1.3]].forEach(([X,Y,z],i)=>{const j=r>-.3?6*sin(s.t*40+i)*(1-clamp(r)):0,g2=.05*sin(s.t*30+i*2)*(r>-.3?1-clamp(r-.3):0);venera(X+j,Y,z,{rot:g2,nap:1,nong:.15});if(r>-.2&&r<.9){for(let e=0;e<3;e++){const a=-1.1+e*.5;line(X+cos(a)*80*z,Y+sin(a)*80*z,X+cos(a)*125*z,Y+sin(a)*125*z,'#fff0b8',9*z)}}});daGan(P0,{seed:2,y:1060});done()}
  if(t2>0){// trong lòng ống kính: chỉ thấy mặt trong cái nắp
    g.save();const rr=1300*t2;g.beginPath();g.arc(1130,770,rr,0,TAU);g.clip();camera(960,540+8*sin(s.t*1.3),1.02+.02*sin(s.t),.015*sin(s.t*.7));bg('#03090c');for(let i=0;i<5;i++)dot(960,540,780-i*52,['#0b1a20','#12272f','#0b1a20','#183540','#0a171c'][i]);for(let i=0;i<40;i++){at(960,540,i/40*TAU);box(562,-5,34,10,'#2a4a54',5);done()}
    dot(960,540,520,'#5d3418');dot(960,540,505,'#7a4420');for(let i=0;i<6;i++)ring(960,540,470-i*62,i%2?'#6b3a1c':'#8a5028',10);for(let i=0;i<60;i++){const a=rand(i)*TAU,d=480*sqrt(rand(i*3));curve(960+cos(a)*d,540+sin(a)*d,960+cos(a+.1)*d,540+sin(a+.1)*d,960+cos(a+.2)*d,540+sin(a+.2)*d,'#93582c',3)}
    for(const[u,v]of[[-300,-180],[300,-180],[0,350]]){dot(960+u+5,540+v+7,46,'#3b1f0e');dot(960+u,540+v,44,'#c9d6d2');at(960+u,540+v,.6+u*.01);box(-34,-7,68,14,'#5d7472',5);done()}
    dot(966,550,86,'#3b1f0e');dot(960,540,82,'#a8683a');dot(960,540,54,'#7a4420');
    // khe sáng mảnh quanh nắp: thế giới bên ngoài ở ngay đó
    g.save();g.translate(960,540);g.rotate(s.t*.12);ring(0,0,513,'#ff9a3a',6,0,1.2+.3*sin(s.t*2));ring(0,0,513,'#ffd98a',6,2.5,3.2);ring(0,0,513,'#ff9a3a',6,4.2,4.9);g.restore();for(let i=0;i<3;i++){const a=.6+i*2.2+s.t*.12;glow(960+cos(a)*513,540+sin(a)*513,120,'#ff9a3a',.5)}
    // mắt tàu phản trong kính, chớp một cái
    g.save();fade(.62);for(const d of[-1,1]){}eyes(960,540,150,{gap:3.4,look:[.5*sin(s.t*1.4),k>.2?.9:-.2],shut:k>.35&&k<.6?1:0,mood:.7,c:'#d9f4f4',iris:'#0b1a20',bc:'#d9f4f4',lid:.12,lidc:'#4a2a18'});g.restore();
    // bóng kính cong
    g.save();fade(.16);path('M330 260Q520 40 860 30Q560 160 440 420Z','#ffffff');g.restore();done();g.restore()}vignette(.36,'#03090c')},
'an-nham'(s){const p=s.hit('popped off'),v=s.on('reached out',1.5,.1,inOut),h=s.hit('on the cap'),P0=DAT.ngay;
  const z=lerp(1.0,1.38,s.on('It came down',.9,.3,inOut)),[sx,sy]=shake(h>0&&h<.35?12*(1-h/.35):0);camera(lerp(960,1010,(z-1)/.38)+sx,lerp(540,660,(z-1)/.38)+sy,z);matDat(P0,{y:500,seed:52});
  const X=560,Y=590,bay=clamp((p+.05)/.95),NX=1330,NY=884;
  venera(X,Y,1.42,{nap:p<-.05?1:0,look:h>0?[.7,.95]:v>.2?[.95,.5]:p>-.05?[.95,-.2+.9*bay]:[0,0],nham:h>.5?.25:0,nong:.12});
  // nắp bung, nảy, lăn rồi nằm ngửa
  if(p>=-.05){const q=bay,x=lerp(X+3,NX,q),y=q<.6?lerp(Y+14,NY,q/.6)-430*sin(q/.6*PI):NY-90*abs(sin((q-.6)/.4*PI)),tr=h>0?6*max(0,1-h*4):0;softShadow(x,NY+14,84,14,.45*q);napRoi(x,y+tr,1.42,q<1?q*9:.1,smooth(q))}
  // cánh tay lò xo: gốc ở vành đế, đầu gõ
  if(v>0){const treo=1-inCubic(clamp((h+.22)/.22)),a0=[X+262,Y+190],tx=lerp(a0[0]+60,NX,outBack(v)),ty=lerp(a0[1]-120,NY-32-190*treo-(h>0?26*exp(-h*6)*abs(sin(h*22)):0),v);const e=limb(a0[0],a0[1],tx,ty,330,380,-1,'#5d7472',46);limb(a0[0],a0[1],tx,ty,330,380,-1,'#c9d6d2',26);dot(a0[0],a0[1],34,K.do);dot(a0[0],a0[1],14,'#fff');at(e[0],e[1],0);for(let i=0;i<5;i++)line(-20,-52+i*14,20,-46+i*14,K.dong,8);path('M-30 6H30L16 40H-16Z',K.do);box(-34,-64,68,16,K.thepD,6);done()}
  if(h>0&&h<.5)for(let i=0;i<7;i++){const a=-PI+i*PI/6,d=90+190*outCubic(h/.5);g.save();fade(1-h*2);line(NX+cos(a)*d*.7,NY-20+sin(a)*d*.6,NX+cos(a)*d,NY-20+sin(a)*d*.85,'#fff6d8',12);g.restore()}
  daGan(P0,{seed:9,y:1070});done();vignette(.24,'#2a0814')},
'ky-luc'(s){const w=s.on('it worked for',1.0,.2,inOut),x=s.on('before the heat',1.6,.3,inOut),b=s.on('Built to last',.5,.1),P0=pha(DAT.ngay,DAT.dem,.25+.6*w);
  camera(960,560-20*s.p,1.03+.05*s.p,-.035);matDat(P0,{y:860,seed:61,sang:.4+.4*w,sx:1560,sy:300});reoNong(6,'#ffb06a',.1+.12*w);
  // máy sát đất nhìn ngước: tàu sừng sững, vỏ cắt mở thấy lõi lạnh teo dần
  const X=640,Y=520,z=2.25,lanh=clamp(1-.62*w-.38*x);venera(X,Y,z,{mat:0,nong:.35+.65*max(w*.7,x)});const R=92*z;
  clip(()=>g.arc(X-6,Y+22,R,0,TAU),()=>{dot(X-6,Y+22,R,mix('#c2401f','#ff7a2a',.5+.5*sin(s.t*5)));for(let i=0;i<4;i++)ring(X-6,Y+22,R-14-i*20,['#8a2f22','#d9743c','#f2b230','#8a2f22'][i],13);const r=lerp(0,R*.74,lanh);glow(X-6,Y+22,r*1.5,'#8fe6f0',.8);dot(X-6,Y+22,r,'#17a8c4');dot(X-12,Y+14,r*.9,'#5fd6e4');for(let i=0;i<6;i++){const a=i/6*TAU+.3;line(X-6+cos(a)*r*.3,Y+22+sin(a)*r*.3,X-6+cos(a)*r*.86,Y+22+sin(a)*r*.86,'#dffafa',6)}
    for(let i=0;i<16;i++){const a=rand(i)*TAU+s.t*.3,q=frac(s.t*.6+rand(i*3)),d=lerp(R,r,q);dot(X-6+cos(a)*d,Y+22+sin(a)*d,9*(1-q*.5),'#fff0a0')}});ring(X-6,Y+22,R,'#5d7472',16);
  eyes(X-6,Y+10,lerp(30,40,lanh),{gap:2.6,look:[.6,-.2],mood:.5+x*.4,shut:x>.72?1:0,lid:.2+.5*x,lidc:'#0d7391',bc:'#0a3345'});mouth(X-6,Y+72,46,{smile:x>.3?-.2:.4,c:'#0a3345'});
  // đồng hồ phút: vạch 32 phút dự kiến, kim chạy tới 127
  const cx=1450,cy=430,r=250,m=lerp(32*b,127,w);dot(cx+10,cy+14,r+34,'#0005');dot(cx,cy,r+34,K.mo);dot(cx,cy,r+6,'#0a2f40');const A=v=>-PI/2+v/140*TAU;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r-14,A(0),A(max(.1,m)));g.closePath();fill(K.nghe);g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r-14,A(0),A(min(32,max(.1,m))));g.closePath();fill(K.xanh);for(let i=0;i<28;i++){const a=A(i*5);line(cx+cos(a)*(r-4),cy+sin(a)*(r-4),cx+cos(a)*(r-(i%2?22:40)),cy+sin(a)*(r-(i%2?22:40)),'#f7fbf6',i%2?4:7)}dot(cx,cy,136,'#f7fbf6');text(cx,cy-26,String(round(m)),104,{c:'#0a2f40',w:900});text(cx,cy+72,'min',46,{c:'#0d7391',w:700});const a=A(m);line(cx+cos(a)*140,cy+sin(a)*140,cx+cos(a)*(r+20),cy+sin(a)*(r+20),K.do,14);
  if(x>.6)smoke(X-6,Y-170*z*.6,{n:8,h:360,w:44,c:'#3b1520',sp:.3});daGan(P0,{seed:14,y:1110});done();vignette(.3,'#2a0814')},
'chup-ra-da'(s){const q=s.on('used radar',.8,.2,inOut),m=s.on('and mapped',1.8,.2,inOut),k=clamp((s.t-s.at('used radar'))/(s.d-s.at('used radar')));
  camera(960+30*sin(s.t*.4),540,1.04-.03*s.p);bg('#04131f','#0a2f40','#17525a');stars({seed:71,dx:-s.t*40});const X=930,Y=1500,R=1130;
  // hành tinh cỡ lớn bên dưới, dải ra đa bóc lớp mây
  glow(X,Y,R*1.25,'#f2b230',.6);kim(X,Y,R,{face:0,ph:s.t*.02,quang:0});const w=lerp(0,2.4,k)*q;clip(()=>{g.moveTo(X,Y);g.arc(X,Y,R*.997,-PI/2-w*.5-.08*0,-PI/2+w*.5);g.closePath()},()=>{dot(X,Y,R,'#0a3a34');g.save();g.translate(X,Y);g.rotate(-s.t*.02);for(let i=0;i<64;i++){const a=-PI/2+(rand(i)-.5)*2.6,d=R*(.62+.36*rand(i*3)),z=18+70*rand(i*5);blob(cos(a)*d,sin(a)*d,z,i%3?'#17695a':'#2fae86',{seed:i,t:0,sy:.5});if(i%4===0){ring(cos(a)*d,sin(a)*d*1,z*.6,'#8ff0d0',5);dot(cos(a)*d,sin(a)*d,z*.2,'#d9fff0')}}for(let i=0;i<14;i++){const a=-PI/2+(i-7)*.17;curve(cos(a)*R*.6,sin(a)*R*.6,cos(a+.05)*R*.8,sin(a+.09)*R*.8,cos(a-.03)*R,sin(a-.03)*R,'#5fd6a8',5)}g.restore();for(let i=0;i<16;i++)ring(X,Y,R*(.6+i*.027),'#8ff0d022',4)});
  g.save();fade(q);const mx=1430,my=300;for(const d of[-1,1]){const a=-PI/2+d*w*.5;line(X+cos(a)*R*.6,Y+sin(a)*R*.6,X+cos(a)*R,Y+sin(a)*R,'#8ff0d0',12)}poly([[mx-90,my+60],[X+cos(-PI/2-w*.5)*R*.995,Y+sin(-PI/2-w*.5)*R*.995],[X+cos(-PI/2+w*.5)*R*.995,Y+sin(-PI/2+w*.5)*R*.995],[mx-50,my+70]],alpha('#8ff0d0',.2));for(let i=0;i<5;i++){const u=frac(s.t*1.1+i/5),px=lerp(mx-70,X,u),py=lerp(my+60,Y-R,u);g.save();fade(sin(u*PI)*.9);line(px-w*300*u,py+30*u,px+w*300*u,py+30*u,'#d9fff0',9);g.restore()}g.restore();
  magellan(mx+20*sin(s.t*.8),my+10*sin(s.t*1.3),1.35,2.65+.03*sin(s.t));
  // bác sĩ thôi sờ, giơ hai tay lùi lại
  const e=1-s.on('The Magellan',.8,.2,inOut);if(e>0){khoang(0,lerp(-300,330,e),440,1.4,{look:[.5,.8],lh:[-150,-90],rh:[150,-90],mood:.4,open:.4});khoang(1,lerp(-500,800,e),270,.95,{look:[.3,1],lh:[-150,-90],rh:[150,-90],mood:.5})}
  if(m>0)tag(400,280,'98%',{p:m*2,size:130,b:'#17695a'});done();vignette(.3,'#020c14')},
'mieng-nui'(s){const k=s.on('Then two',1.0,.3,inOut),d=s.on('had doubled',1.1,.15,inOut),h=s.hit('had doubled');
  // hộp đèn nhìn thẳng từ trên xuống
  bg('#0a2622');camera(lerp(960,1130,d),lerp(540,520,d),lerp(1,1.55,d)*(1+.03*sin(s.t*.5)));box(-300,-200,2600,1500,'#10352f');for(let i=0;i<12;i++)for(let j=0;j<7;j++)dot(60+i*170,60+j*170,5,'#1d564c');
  const phim=(x,y,r,to,ten)=>{at(x,y,r);box(-330,-330,684,684,'#00000055',16);box(-342,-342,684,684,'#0b1f1d',14);box(-300,-300,600,600,'#cfeee0',6);clip(()=>g.rect(-300,-300,600,600),()=>{for(let i=0;i<60;i++){const u=(rand(i+1)-.5)*640,v=(rand(i*3+1)-.5)*640;blob(u,v,26+70*rand(i*7),['#8fc4ae','#b5dcc8','#6fa892','#e2f7ec'][i%4],{seed:i,t:0,n:9})}for(let i=0;i<10;i++){const a=i/10*TAU;curve(cos(a)*70,sin(a)*70,cos(a+.2)*190,sin(a+.2)*190,cos(a)*420,sin(a)*420,'#4d8672',7)}
      ring(0,0,to?128:92,'#e9fff4',to?16:20);if(to){blob(14,6,130,'#2c5a4c',{seed:4,t:0,amp:.2,n:9});blob(14,6,112,'#123a31',{seed:4,t:0,amp:.2,n:9})}else{dot(0,0,84,'#2c5a4c');dot(0,0,70,'#123a31')}});for(let i=0;i<9;i++)for(const q of[-1,1])box(-322+i*74,q*321-9,26,18,'#cfeee0',4);done()};
  const nho=k;phim(lerp(600,560,nho),540,-.05,0);phim(lerp(1690,1300,nho),lerp(440,530,nho),lerp(.3,.04,nho),1);
  // lửa bừng sau lỗ phim mới
  if(d>0){glow(1310,536,380*d,'#ff7a2a',.55*d);blob(1314,536,112*d,'#ff7a2a',{seed:4,amp:.2,n:9});blob(1310,530,78*d,'#ffd34a',{seed:7,amp:.2,n:9})}
  // tay cầm kính lúp soi từng tấm; bụi thời gian bị thổi đi
  if(k<1)for(let i=0;i<60;i++){const u=clamp(s.t*.9-rand(i)*.7-1.6);dot(300+1300*rand(i*3)+700*u,140+800*rand(i*7)-160*u,(8+16*rand(i))*(1-u),'#9fb8ac')}
  const lx=lerp(lerp(600,560,k),1310,d>0?d:seg(s.t,s.at('by eye')-.1,s.at('by eye')+.9,inOut)),ly=lerp(560,535,d);if(k>0){at(lx+lerp(900,0,outCubic(k)),ly);ring(8,12,196,'#0006',34);ring(0,0,196,K.thepD,34);ring(-3,-3,196,K.thep,18);g.save();fade(.14);dot(0,0,180,'#ffffff');g.restore();path('M-120-110Q-60-160 10-160Q-70-120-104-60Z','#ffffff88');line(146,146,330,330,K.thepD,44);line(143,143,326,326,K.nau,30);gang(370,410,1.05,-.72,{kieu:'nem'});done()}
  if(h>-.1)tag(1310,250,'×2',{p:clamp(h*2+.2),size:96,b:K.doD});
  done();vignette(.34,'#03100e')},
'dung-nham-moi'(s){const l=s.on('fresh rock',2.4,.9,inOut),w=s.on('while the probe',1.0,.2,inOut),b=s.on('The patient',1.0,.25,inOut);
  if(b<1){const P0=pha(DAT.dem,DAT.ngay,.8);camera(960,540-20*s.p,1.02+.05*s.p);bg('#4a1420','#8f2626','#e0522a');nuiKhien(1180,520,1300,300,'#5d1a26',{sang:1});nuiKhien(260,520,700,130,'#7a2028');phienDa(500,P0,{seed:77,rows:6,far:44,k:1.55});
    // hai dòng dung nham bò về phía máy
    const song=(p,w0,w1,k,sd)=>{const L=[],Rr=[];for(let i=0;i<=16;i++){const u=i/16*k,q=quad(p[0],p[1],p[2],u),ww=lerp(w0,w1,u*u)*(1+.1*sin(i*1.4+sd));L.push([q[0]-ww+18*sin(i*1.1+sd),q[1]]);Rr.unshift([q[0]+ww+18*sin(i*1.3+sd),q[1]])}const e=quad(p[0],p[1],p[2],k),we=lerp(w0,w1,k*k);const T0=[[e[0]-we*.6,e[1]+we*.3],[e[0],e[1]+we*.46],[e[0]+we*.6,e[1]+we*.3]];const all=[...L,...T0,...Rr];const sc=(f,c)=>{smoothPts(all.map(([x,y],i)=>{const cx0=quad(p[0],p[1],p[2],clamp((y-p[0][1])/(p[2][1]-p[0][1])))[0];return[cx0+(x-cx0)*f,y-(1-f)*30]}));fill(c)};glow(e[0],e[1],we*2,'#ff7a2a',.7);sc(1.12,'#2a0c14');sc(1,'#c2301c');sc(.78,'#ff6a2a');sc(.46,'#ffc23a');for(let i=0;i<9;i++){const u=frac(s.t*.09+i/9)*k,q=quad(p[0],p[1],p[2],u),ww=lerp(w0,w1,u*u);at(q[0]+(rand(i+sd)-.5)*ww,q[1],rand(i)*3,ww/130);poly([[-40,-12],[10,-22],[44,4],[6,20],[-34,14]],'#4a1420');done()}};
    if(l>0){song([[1180,250],[900,560],[1060,1180]],10,260,max(.03,l),1);song([[1240,250],[1560,520],[1800,900]],8,130,max(.03,l*.9),5)}for(let i=0;i<14;i++){const u=frac(s.t*.8+rand(i));dot(1180+(rand(i*3)-.5)*380*u,236-300*sin(u*PI)*rand(i*5),9*(1-u)+2,'#ffd34a')}smoke(1190,240,{n:9,h:330,w:70,c:'#3b1520',lean:-220});
    // vạch quét của tàu lướt qua khi dung nham còn đang chảy
    if(w>0&&w<1){const x=lerp(-200,2100,w);poly([[x-40,0],[x+40,0],[x+190,H],[x-190,H]],'#8ff0d055');line(x,0,x,H,'#d9fff0',8)}magellan(lerp(-300,330,outCubic(clamp(s.hit('while the probe')+.4))),150,.62,2.7);done()}
  if(b>0){g.save();const X=960,Y=560,R=430;g.beginPath();g.arc(1180,520,1500*b,0,TAU);g.clip();troiVu({seed:81,dx:s.t*15});const dap=.5+.5*sin(s.t*5.2)**3;camera(960,540,1.04);kim(X,Y,R*(1+.008*dap),{face:0,ph:s.t*.02});
    // mặt cắt một phần tư: lòng còn nóng
    clip(()=>{g.moveTo(X-20,Y+30);g.arc(X-20,Y+30,R*1.05,-.75,.95);g.closePath()},()=>{dot(X,Y,R*.985,'#5d1a26');dot(X-6,Y+10,R*.93,'#a8301f');dot(X-10,Y+18,R*.8,'#e0522a');dot(X-14,Y+24,R*(.56+.03*dap),'#ff9a2a');dot(X-18,Y+28,R*(.33+.04*dap),'#ffe07a');for(let i=0;i<4;i++){const a=-.55+i*.42,u=frac(s.t*.35+i*.27);blob(X+cos(a)*R*lerp(.5,.88,u),Y+sin(a)*R*lerp(.5,.88,u),34*sin(u*PI)+6,'#ffc23a',{seed:i})}});
    for(const a of[-.75,.95])line(X-20,Y+30,X+cos(a)*R*.99,Y+sin(a)*R*.99,'#fff0b8',7);for(let i=0;i<2;i++){const a=[-.3,.42][i];glow(X+cos(a)*R,Y+sin(a)*R,120,'#ff7a2a',.8);for(let j=0;j<4;j++){const u=frac(s.t*.7+j/4);dot(X+cos(a)*(R+130*u),Y+sin(a)*(R+130*u),14*(1-u),'#ffc23a')}}
    at(X-R*.4,Y,0,R/115);eyes(0,-10,13,{gap:3.2,look:[1,.1],mood:.5,mat:0,seed:.3,bc:'#7a3a14',lid:.25,lidc:'#e08f2c'});mouth(0,22,20,{open:.35,smile:.2,c:'#5a1a24'});done();khoang(1,1610,480,1.35,{look:[-.9,.1],open:talk(s.t,.7),mood:.3,lh:[-160,-20]});khoang(0,280,760,1.05,{look:[.9,-.3],rh:[150,-80]});done();g.restore()}vignette(.3,'#2a0814')},
'mui-la'(s){const e=s.on('On Earth',.8,.2,inOut),n=s.on('one team',.9,.3,inOut),p=s.on('phosphine',.8,.15,outBack);
  const nen=()=>{bg('#fff3c4','#ffd76a','#f0a63a');glow(1450,200,600,'#ffffff',.6);bienMay(620,{dx:s.t*60,seed:91,r:130,gap:110});for(let i=0;i<5;i++){const q=frac(s.t*.16+i*.21);g.save();fade(.55*sin(q*PI));const x=lerp(-100,1500,q),y=420+100*sin(i*2);g.beginPath();for(let j=0;j<=14;j++)g.lineTo(x+j*26,y+26*sin(j*.7+s.t*3+i));pen('#a78af2',14);g.restore()}};
  if(e<1){camera(960,540,1.03+.03*s.p);nen();const z=lerp(.25,1,n);// hít: phân tử bị hút lại gần vòi
    const X=lerp(1750,1240,n),Y=lerp(300,470,n)+22*sin(s.t*1.5);glow(X,Y,460*z,'#8f6bea',.4);phosphine(X,Y,200*z,.2*sin(s.t*.9),{look:[-.7,.2]});for(let i=0;i<6;i++){const q=frac(s.t*.25+i/6);phosphine(1980-1500*q,260+110*i%620+30*sin(s.t+i),26+14*rand(i),s.t+i,{mat:0})}
    khoang(2,430,560,2.1,{look:[.9,-.1],mood:n<.5?.3:.6,open:n>.6?.5:0,rh:[158,-58+10*sin(s.t*6)]});at(760,440+10*sin(s.t*6),-.15);path('M-10-30H120L170-86V90L120 34H-10Z',K.thep);path('M-10 2H120L170 2V90L120 34H-10Z',K.thepD);oval(170,2,24,88,'#24434c');done();for(let i=0;i<4;i++){const q=frac(-s.t*.9+i/4);g.save();fade(.6*(1-q));curve(940+190*q,380-40*q,960+200*q,440,940+190*q,500+40*q,'#ffffff',9);g.restore()}
    hangMay(1010,'#fff0b8',{r:120,n:9,seed:95,dx:s.t*130});if(p>0&&e<.25)tag(1240,840,'PH₃',{p:p*(1-4*e),size:104,b:'#6a48c4'});done()}
  if(e>0){// hai nguồn trên Trái Đất: ống khói và vi khuẩn
    g.save();fade(e);khungDay();split(2,[cx=>{bg('#8fd0e8','#d9eef0','#f7e9c8');clouds(4,{y0:60,y1:240});city(860,{c:'#2a5a78',n:14,h:260,seed:7});box(-40,850,1000,300,'#3a7a5a');for(const[x,h]of[[220,420],[430,540],[640,380]]){path(`M${x-58} 900L${x-36} ${900-h}H${x+36}L${x+58} 900Z`,'#c9604a');path(`M${x+8} ${900-h}H${x+36}L${x+58} 900H${x+18}Z`,'#8f3a34');box(x-44,900-h-8,88,34,'#f7fbf6',6);smoke(x,900-h-10,{n:10,h:340,w:46,c:'#8f7ab8',lean:170,sp:.25})}box(90,780,720,160,'#8a96a8',8);for(let i=0;i<6;i++)box(130+i*112,820,64,50,'#ffe08a',6);phosphine(610,230,60,s.t*.5,{look:[-.2,.6]})},
      cx=>{bg('#1a4a2a','#2f7a3a','#0f3320');for(let i=0;i<12;i++)blob(1000+rand(i)*960,rand(i*3)*1080,60+120*rand(i*5),i%2?'#256a34':'#3a8f45',{seed:i,sp:.2});for(let i=0;i<5;i++)bacteria([1180,1580,1260,1700,1450][i]+14*sin(s.t+i),[330,250,720,650,930][i],[1.15,.9,1.3,1.05,.8][i],{rot:[.2,-.3,-.1,.3,0][i],seed:i,c:['#c8e04a','#8fd84a','#e0c84a','#7bd8a0','#c8e04a'][i],mood:.2,open:.4+.3*sin(s.t*5+i)});for(let i=0;i<7;i++){const q=frac(s.t*.22+i/7);phosphine(1080+i*120,1130-1200*q,30,s.t+i,{mat:0})}bubbles(12,{x0:1000,w:900,c:'#d9ffd0'})}],{p:clamp(s.hit('On Earth')*.7+.75)});g.restore()}vignette(.22,'#2a1440')},
'dau-hoi'(s){const h=s.on('found nothing',.6,.15,inOut),r=s.on('The first team',.7,.2,inOut),c=s.on('The chart',.7,.2,inOut);
  // cùng một dải tín hiệu: soi bằng kính lúp, rồi hai bên kéo co
  const dai=(x0,y0,x1,y1,sag,o={})=>{const {w=84,lom=1,rung=0}=o,n=64,P0=[],Q=[],tr=[];for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+sag*4*u*(1-u)+rung*sin(u*14+s.t*22)*sin(u*PI);P0.push([x,y-w]);Q.unshift([x,y+w]);tr.push([x,y+(rand(i*3+1)-.5)*w*.34+lom*w*.72*exp(-(((u-.5)*11)**2))])}poly([...P0.map(([a,b])=>[a+8,b+16]),...Q.map(([a,b])=>[a+8,b+16])],'#02101a66');poly([...P0,...Q],'#fbf6e4');for(let k=1;k<6;k++){g.beginPath();P0.forEach(([a,b],i)=>i?g.lineTo(a,b+k*w/3):g.moveTo(a,b+k*w/3));pen('#c9dcd8',3)}g.beginPath();tr.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));pen('#6a48c4',9)};
  if(r<1){bg('#071a33','#123a5a','#2f6a78');camera(960,540,1.04+.03*s.p);const X=lerp(420,960,seg(s.t,0,s.at('found nothing')-.2,inOut)),k=s.on('found nothing',.5,.1);for(let i=0;i<7;i++)curve(-100,120+i*150,960,60+i*160,2020,130+i*150,'#ffffff10',26);dai(-300,600,2220,520,40,{w:120,lom:1});
    // tròng kính: phóng to, và càng soi càng chỉ thấy nhiễu
    const Y=570;softShadow(X+20,Y+290,250,40,.4);dot(X,Y,268,'#24434c');dot(X,Y,246,'#fbf6e4');clip(()=>g.arc(X,Y,240,0,TAU),()=>{for(let j=-4;j<5;j++)line(X-250,Y+j*56,X+250,Y+j*56,'#c9dcd8',5);g.beginPath();for(let i=0;i<=60;i++){const u=i/60,wx=X-250+u*500,e=(wx-960)/150;g.lineTo(wx,Y+(rand(i+floor(X/14)*0+floor(s.t*7)*61)-.5)*76+130*(1-k)*exp(-e*e))}pen('#6a48c4',17);g.save();fade(.35);oval(X-90,Y-120,90,46,'#ffffff',-.6);g.restore()});ring(X,Y,256,'#93a8a4',18);line(X+190,Y+190,X+330,Y+330,'#24434c',50);gang(X+400,Y+390,1.35,-.75);if(k>0){at(X,Y,-.06,outBack(k)*1.15);dot(0,0,96,K.doD);line(-38,-38,38,38,'#fff',22);line(38,-38,-38,38,'#fff',22);done()}done()}
  if(r>0&&c<1){g.save();fade(r);khungDay();const h=s.hit('The first team'),lac=70*sin(h*3.4)+16*sin(h*15);camera(960,540,1.05);bg('#0a2038','#1f5068','#c98a4a');stars({seed:101,n:90});kim(960,1240,560,{ho:.7,look:[sin(h*3.4)>0?.9:-.9,-.9],quang:.6,ph:s.t*.02});
    khoang(2,330+lac,470,1.75,{rot:-.3,look:[.9,.1],mood:-.7,open:talk(s.t),rh:[128,6],lh:[108,58],lua:2.2});khoang(1,1590+lac,470,1.75,{rot:.3,look:[-.9,.1],mood:-.7,open:talk(s.t+2),lh:[-128,6],rh:[-108,58],lua:2.2});khoang(0,1880+lac*.8,560,1.25,{rot:.34,look:[-.9,.1],mood:-.5,lh:[-140,-10],rh:[-60,90],lua:2});dai(560+lac,500,1360+lac,500,20,{w:88,lom:1,rung:7});
    for(const[x,d]of[[560,-1],[1360,1]])for(let i=0;i<3;i++){const u=frac(s.t*2+i/3);g.save();fade(1-u);line(x+lac+d*20,390-60*u-i*8,x+lac+d*(50+20*i),350-90*u,'#fff6d8',9);g.restore()}
    // mốc giữa như dây kéo co
    path(`M${960+lac-26} 590H${960+lac+26}L${960+lac} 668Z`,K.do);line(960,700,960,790,'#fff6d8',9);done();g.restore()}
  if(c>0){g.save();g.translate(0,(1-c)*1100);khungDay();camera(990,520,1.05+.08*s.p);bg('#ffd76a','#f0a338','#c9702a');bienMay(500,{dx:s.t*50,seed:15});const q=s.on('question mark',.9,.3);benhAn(980,560,1.62,-.05,{sot:1,hoi:q});gang(330,820,1.7,.5,{lat:-1});
    // bút viết dấu hỏi
    const px=1372+22*sin(q*7),py=lerp(350,585,q);at(px,py,.5);path('M0 0L-16-50L-18-330H18L16-50Z','#f7fbf6');path('M2 0L16-50L18-330H4Z','#c3d2d6');path('M0 0L-16-50H16Z','#0d7391');box(-18,-300,36,40,K.xanh);done();gang(px+290,py-120,1.35,-.8,{kieu:'nem'});done();g.restore()}vignette(.3,'#04131f')}
});

// ==== src/30-chan-doan.js
// ===== C. Chẩn đoán: không phải Mặt Trời, mà là cái chăn =====
KZ.enter({'nghi-mat-troi':{type:'zoom',x:1240,y:420,len:.6},'ao-guong':{type:'wipe',dir:'up',len:.5},'sau-tram-xe':{type:'push',dir:'up',len:.5},'chi-em':{type:'iris',x:760,y:470,len:.7}});
// Mặt Trời nghi can: có mặt, có tay áo bằng lửa
function ngheCan(x,y,r,o={}){const {look=[.5,0],mood=.5,open,smile=.2,lid=.2,rot=0,fx=0}=o;sun(x,y,r);at(x+fx,y,rot+.02*sin(T),r/100);eyes(0,-14,15,{gap:3.3,look,mood,lid,lidc:'#f59a1e',bc:'#a8400f',iris:'#5a1a08',seed:.6});mouth(0,22,26,{smile,open,c:'#8f2a0c'});done()}
// xô hứng nắng
function xoNang(x,y,s,muc,o={}){const {c=K.thep}=o;at(x,y,0,s);ring(0,-116,118,K.thepD,9,PI,TAU);path('M-130-116L-96 130H96L130-116Z','#24434c');clip(()=>poly2([[-126,-116],[-94,128],[94,128],[126,-116]]),()=>{const Y=128-236*muc;box(-140,Y,280,400,'#ffc23a');box(-140,Y,280,16,'#fff3a6');for(let i=0;i<7;i++){const q=frac(T*.4+i/7);dot(-90+rand(i)*180,lerp(128,Y+20,q),8,'#fff3a6')}});g.save();fade(.32);path('M-130-116L-96 130H-40L-60-116Z','#ffffff');g.restore();path('M-130-116L-96 130H96L130-116H112L82 114H-82L-112-116Z',c);path('M70 114H82L112-116H130L96 130H60Z',K.thepD);oval(0,-116,130,20,'#0000');g.beginPath();g.ellipse(0,-116,121,17,0,0,TAU);pen(c,13);done()}
// lát cắt một phần tư hành tinh: vỏ, lớp giữa, lõi — hai chị em giống hệt
function latCat(x,y,R,k,vo){if(k<=0)return;const a0=.42-.62*k,a1=.42+.72*k,ax=x+R*.36,ay=y+R*.1;clip(()=>{g.moveTo(ax,ay);g.arc(x,y,R*1.02,a0,a1);g.closePath()},()=>{dot(x,y,R*1.01,vo);dot(x,y,R*.93,'#8f2f22');dot(x,y,R*.9,'#c9502a');dot(x,y,R*.72,'#dd6d30');dot(x,y,R*.52,'#ffb02e');dot(x,y,R*.3,'#ffe88a')});for(const a of[a0,a1])line(ax,ay,x+cos(a)*R,y+sin(a)*R,'#fff6d0',6*k)}
function xe(x,y,s,c,o={}){const {rot=0,dir=1,look=[0,.4],mat=0}=o;at(x,y,rot,s*dir,s);path('M-150-26Q-150-58-112-62L-74-108Q-66-118-50-118H44Q58-118 68-108L104-64Q150-58 152-26V-8H-150Z',c);path('M-150-26H152V-8H-150Z',dark(c,.28));path('M-88-64L-58-102H-10V-64Z','#bff0f4');path('M4-64V-102H42L78-64Z','#8fd6e4');path('M-88-64L-58-102H-40L-66-64Z','#ffffffaa');box(-146,-46,20,14,'#fff3a6',5);box(134,-46,16,14,K.do,5);for(const d of[-92,92]){dot(d,-10,29,'#16262e');dot(d,-10,14,'#c9d6d2')}done()}
function banTra(x,y,s,run=0){at(x+run*3*sin(T*46),y,run*.012*sin(T*37),s);for(const d of[-1,1]){path(`M${d*150} 0L${d*(172+run*26)} 128H${d*(146+run*26)}L${d*118} 0Z`,d<0?'#a8703c':'#7a4a26')}box(-190,-26,380,34,'#c98a4a',12);box(-190,-4,380,14,'#8f5a2c',7);eyes(0,50,17,{gap:3,look:[0,-.8],mood:.9,bc:'#5a3418'});mouth(0,90,40,{smile:-.6,open:.3+.3*run,c:'#5a3418'});box(-60,-26,120,34,'#0000');done()}
KZ.film({
'nghi-mat-troi'(s){const n=s.on('the Sun',.7,.25,inOut),c=s.on('sits closer',.8,.2,inOut),b=s.on('almost twice',.8,.25,inOut);
  if(b<1){camera(lerp(1010,960,n),540,lerp(1.22,1.02,n));troiVu({seed:110,neb:['#a8481a','#c98a24','#0c4a6a'],a:.7});const SX=lerp(-300,60,n),R=640;rays(SX,560,{n:22,r:2600,c:'#ffd25a',a:.16*n});
    // tia nắng chạy tới hai hành tinh
    for(let i=0;i<34;i++){const a=(rand(i)-.5)*1.25,q=frac(s.t*.34+rand(i*3)),d=lerp(R,2100,q);g.save();fade(n*sin(q*PI)*.8);line(SX+cos(a)*d,560+sin(a)*d,SX+cos(a)*(d+80),560+sin(a)*(d+80),'#fff3a6',9);g.restore()}
    ngheCan(SX,560,R,{fx:lerp(60,230,n),look:n<1?[.9,0]:[.9,-.05+.2*sin(s.t*.9)],mood:n>.6?.6:.1,lid:.15,smile:-.1});
    const X=lerp(1240,1130,c),Y=600;for(let i=0;i<7;i++){const q=frac(s.t*.55+i/7),a=-2.6+i*.36;giotMoHoi(X+cos(a)*(215+130*q),Y+sin(a)*(215+130*q)+90*q*q,2.1*(1-q*.6),'#ffe98a',a+PI/2)}
    kim(X,Y,205,{look:n>.4?[-.9,-.1]:[0,0],ho:.9});emGai(1700,300,96,{look:[-.9,.3],smile:.9});
    // cặp kính râm của cô em
    for(const d of[-1,1])path(`M${1700+d*25-19} 284H${1700+d*25+19}Q${1700+d*25+19} 308 ${1700+d*25} 308Q${1700+d*25-19} 308 ${1700+d*25-19} 284Z`,'#0a2530');line(1690,288,1710,288,'#0a2530',6);
    // quạt giấy do găng mổ cầm
    const w=.36*sin(s.t*9);at(X+330,Y+150,-.55+w);for(let i=0;i<9;i++){at(0,0,-.72+i*.18);poly([[0,0],[-21,-190],[21,-190]],i%2?'#8fe6f0':'#f7fbf6');done()}done();gang(X+345,Y+185,.72,.25+w*.6,{kieu:'nem',lat:-1});for(let i=0;i<3;i++){const q=frac(s.t*2+i/3);g.save();fade(.7*sin(q*PI));curve(X+250-60*q,Y+20-i*40,X+215-60*q,Y+45-i*40,X+240-60*q,Y+75-i*40,'#ffffff',7);g.restore()}
    khoang(0,1010,190,.86,{look:[-.9,.4],lh:[-170,30+8*sin(s.t*8)],mood:-.4,open:n>.1&&n<1?.6:0});done()}
  if(b>0){// hai cái xô cùng cỡ treo trong nắng
    g.save();fade(b);khungDay();bg('#7a2a14','#d9742a','#ffd25a');camera(960,560,1.03+.03*s.p);const h=max(0,s.hit('almost twice'));rays(960,-420,{n:26,r:2600,c:'#fff3a6',a:.26});ngheCan(960,-330,560,{look:[0,.9],mood:.4,lid:0});
    for(const[X,k,p]of[[520,1,0],[1400,1/1.91,1]]){const m=clamp(h/2.1)*.9*k,cnt=p?7:14;for(let i=0;i<cnt;i++){const q=frac(s.t*1.1+i/cnt),x=X+(rand(i+p*40)-.5)*250;g.save();fade(.95);line(x,lerp(180,760,q),x,lerp(180,760,q)+56,'#fff9d0',12);g.restore()}
      line(X,400,X,570,'#5a1a10',8);xoNang(X,770,1.42,m);}
    kim(250,830,120,{ho:.8,look:[.8,-.3],quang:.2});emGai(1690,830,126,{look:[-.8,-.3]});tag(960,640,'×1.9',{p:clamp((h-1)*2),size:120,b:K.doD});done();g.restore()}vignette(.28,'#2a0814')},
'ao-guong'(s){const b=s.hit('straight back'),m=s.on('Venus actually',.7,.25,inOut),q0=s.on('The suspect',.6,.2,inOut);
  if(m<1){camera(960,540-10*s.p,1.04,-.05);bg('#0a3345','#1d6a78','#ffd76a');glow(300,40,620,'#ffd25a',.7);stars({seed:114,a:.5});bienMay(600,{dx:s.t*45,seed:117,r:140,gap:120,c:['#fffbe6','#fff0b8','#ffdc78','#f4b640','#d98a2a']});
    // bốn mũi tên nắng: ba nảy ngược, một chui vào
    const TX=[520,900,1280,1660];for(let r=0;r<4;r++)TX.forEach((x,i)=>{const t=s.t+.25-i*.18-r*1.7,T1=.7;if(t<0)return;const p=clamp(t/T1),x0=x-430,y0=-150,y1=640+20*sin(i*2);const ve=(ax,ay,bx,by,al)=>{g.save();fade(al);const L=hypot(bx-ax,by-ay);if(L>6)arrow(ax,ay,bx,by,'#fff3a6',26);g.restore()};
      if(i!==2){const k=clamp((t-T1)/.75);if(t<T1)ve(lerp(x0,x,max(0,p-.45)),lerp(y0,y1,max(0,p-.45)),lerp(x0,x,p),lerp(y0,y1,p),1);else if(k<1){ve(lerp(x,x+430,max(0,k-.45)),lerp(y1,y0,max(0,k-.45)),lerp(x,x+430,max(.08,k)),lerp(y1,y0,max(.08,k)),1);burst(x,y1,t-T1,{n:9,r:150,c:['#ffffff','#fff3a6'],size:11})}}
      else{const k=clamp((t-T1)/1.3);if(t<T1)ve(lerp(x0,x,max(0,p-.45)),lerp(y0,y1,max(0,p-.45)),lerp(x0,x,p),lerp(y0,y1,p),1);else if(k<1){glow(x+80*k,y1+320*k,240*(1-k)+80,'#ff9a2a',.8*(1-k));ve(x+40*k,y1+90*k,x+150*k+40,y1+330*k+60,1-k)}}});
    khoang(2,250,440,1.15,{look:[.9,.1],rh:[156,-90+12*sin(s.t*6)],open:b>0&&b<1.2?.7:.1,mood:-.2});hangMay(1010,'#fffbe6',{r:150,n:8,seed:121,dx:s.t*150});if(b>-.3)tag(1700,190,'75%',{p:clamp((b+.3)*2.5),size:120,b:'#b8741a'});done()}
  if(m>0){// hai quả cầu thủy tinh hứng nắng: mức thấm vào
    g.save();const w=W*m;g.beginPath();g.rect(0,0,w,H);g.clip();troiVu({seed:125});const h=max(0,s.hit('Venus actually')-.05),dd=q0;camera(960,540,1.04);
    for(const[X,k,C,i]of[[600,156/240,'#f2b230',0],[1330,1,'#1f86e8',1]]){const R=270,Y=520,mu=clamp(h/1.5)*k*.82;glow(X,Y,R*1.4,C,.5);dot(X,Y,R,'#0a2530');clip(()=>g.arc(X,Y,R-10,0,TAU),()=>{const yy=Y+R-2*R*mu;g.beginPath();g.moveTo(X-R,Y+R);for(let u=-R;u<=R;u+=20)g.lineTo(X+u,yy+9*sin(u*.03+s.t*4+i));g.lineTo(X+R,Y+R);g.closePath();fill('#ff9a2a');g.beginPath();g.moveTo(X-R,Y+R);for(let u=-R;u<=R;u+=20)g.lineTo(X+u,yy+26+9*sin(u*.03+s.t*4+i+1));g.lineTo(X+R,Y+R);g.closePath();fill('#ffc23a');for(let j=0;j<9;j++){const e=frac(s.t*.35+j/9);dot(X+(rand(j+i*9)-.5)*R*1.3,lerp(Y+R,yy+30,e),9,'#fff3a6')}});ring(X,Y,R,C,20);ring(X,Y,R-3,lite(C,.5),6);shine(X,Y,R,.6);
      at(X,Y-10,0,R/100);eyes(0,-10,14,{gap:3.4,look:i?[-.7,0]:[.7,0],mood:i?.1:.8,bc:i?'#7a3a14':'#ffffff',seed:i*.4});mouth(0,20,22,{smile:i?.8:.1,c:'#7a3a14'});done();
      for(let j=0;j<5;j++){const e=frac(s.t*.8+j/5);g.save();fade(sin(e*PI));line(X-80+j*40,lerp(-20,230,e),X-80+j*40,lerp(-20,230,e)+44,'#fff3a6',10);g.restore()}
      tag(X,900,i?'240 W/m²':'156 W/m²',{p:clamp(h*1.4-.7-i*.25)*(1-s.on('The suspect',.2,.45)),size:72,b:i?'#0d5a86':'#b8741a'})}
    // nghi can nhún vai, lăn khỏi khung
    if(dd>0){const e=max(0,s.hit('The suspect'));const x=lerp(2500,980,outCubic(clamp(e/.7)))-(e>1?1900*((e-1)/1.1)**2:0);dim(.55*dd,'#041622');ngheCan(x,560,390,{rot:e>1?-2.1*(e-1)**2:.05*sin(e*9),look:e>1?[-.8,-.2]:[0,.1],smile:.8,mood:.2,lid:.3,open:.2})}done();g.restore()}vignette(.28,'#04131f')},
'cai-chan'(s){const h=s.hit('blanket'),u=s.on('The air is',.7,.25,inOut),q=s.on('hardly find',.6,.2);
  if(u<1){camera(960,560,lerp(1.05,1.32,s.on('The air is',1.1,.8,inOut)));troiVu({seed:131});const X=960,Y=500,R=330;for(let i=0;i<6;i++){const e=frac(s.t*.5+i/6),a=-2.75+i*.47;giotMoHoi(X+cos(a)*(R+20+130*e),Y+sin(a)*(R+20+130*e)+80*e*e,2.6*(1-.6*e),'#ffe98a',a+PI/2)}kim(X,Y,R,{ho:1,look:h>-.7?[0,.9]:[-.9,0]});
    // chăn trần bông trùm từ dưới lên tới cằm, ô vuông khâu chỉ
    const b=outBack(clamp((h+1)/.75)),y0=lerp(1300,Y+R*.42,b),bay=1+.02*sin(s.t*2.4);const mep=x=>y0-70*cos((x-X)/640*PI)+10*sin(x*.02+s.t*2);
    const ve=(dy,c)=>{g.beginPath();g.moveTo(X-690*bay,1400);for(let x=-690;x<=690;x+=30)g.lineTo(X+x*bay,mep(X+x)+dy+(abs(x)>430?(abs(x)-430)**2*.006:0));g.lineTo(X+690*bay,1400);g.closePath();fill(c)};ve(12,'#6a2a14');ve(0,'#e07b2c');g.save();g.beginPath();g.moveTo(X-690*bay,1400);for(let x=-690;x<=690;x+=30)g.lineTo(X+x*bay,mep(X+x)+(abs(x)>430?(abs(x)-430)**2*.006:0));g.lineTo(X+690*bay,1400);g.closePath();g.clip();for(let j=0;j<7;j++)for(let i=-7;i<=7;i++){const xx=X+i*112+(j%2)*56,yy=y0-60+j*104+(i*i)*3.2;blob(xx,yy+50,58,(i+j)%3===0?'#ffc75a':(i+j)%3===1?'#f09a38':'#d9652a',{seed:i*3+j,t:0,amp:.05});dot(xx-56,yy,8,'#fff0b8')}g.restore();
    g.beginPath();for(let x=-690;x<=690;x+=30)g.lineTo(X+x*bay,mep(X+x)+(abs(x)>430?(abs(x)-430)**2*.006:0));pen('#fff0b8',34);
    // hai găng kéo mép chăn
    for(const d of[-1,1])gang(X+d*470,y0+95,.95,d*-.35,{lat:d});done()}
  if(u>0){g.save();g.beginPath();g.arc(960,800,1350*u,0,TAU);g.clip();khungDay();const P0=pha(DAT.ngay,DAT.dem,.6);camera(960,540,1.03+.04*s.p);matDat(P0,{y:830,seed:137,nui:true});hangMay(70,'#e0893a',{r:120,n:10,seed:138,up:-1,base:H+900,dx:s.t*30});
    // mạng phân tử chuyền nhau đốm nhiệt; nó lên rồi lại bị ném xuống
    const N=[[420,700],[760,470],[1130,640],[1420,380],[1090,250],[700,300],[960,820],[1600,640],[300,420]],D=[0,1,2,3,4,5,1,2,6],e=max(0,s.t-s.at('The air is')+.4)*2.1,i0=floor(e)%D.length,i1=(i0+1)%D.length,k=frac(e);
    N.forEach(([x,y],i)=>{const hot=D[i1]===i?k:D[i0]===i?1-k:0;if(hot>0)glow(x,y,190,'#ff5a1f',.7*hot);co2(x+8*sin(s.t*2+i*2),y+8*cos(s.t*1.7+i),52+7*hot,.3*sin(s.t*(1.2+.2*i)+i*2)+hot*.4,{look:[clamp((N[D[i1]][0]-x)/400,-1,1),clamp((N[D[i1]][1]-y)/300,-1,1)]})});
    const a=N[D[i0]],b2=N[D[i1]],hx=lerp(a[0],b2[0],k),hy=lerp(a[1],b2[1],k)-150*sin(k*PI);for(let j=1;j<6;j++){const kk=max(0,k-j*.055),tx=lerp(a[0],b2[0],kk),ty=lerp(a[1],b2[1],kk)-150*sin(kk*PI);g.save();fade(.35/j);dot(tx,ty,46-j*4,'#ff7a2a');g.restore()}
    glow(hx,hy,170,'#ff7a2a',.9);blob(hx,hy,60,'#e23a22',{seed:3,amp:.1,sp:2});blob(hx-3,hy-4,48,'#ff7a3a',{seed:5,amp:.1,sp:2});eyes(hx,hy-6,14,{gap:2.7,look:[0,-.8],mood:.9,bc:'#7a140c'});mouth(hx,hy+24,20,{smile:-.4,open:.6,c:'#7a140c'});
    for(let i=0;i<8;i++){const w=frac(s.t*.3+i/8);g.save();fade(.7*sin(w*PI));const x=180+i*225;for(let j=0;j<1;j++)curve(x,850-110*w,x+26,820-110*w,x,790-110*w,'#ff9a5a',9);g.restore()}
    tag(1560,190,'96% CO₂',{p:s.on('ninety six percent',.5,.05),size:92,b:'#a82a24'});daGan(P0,{seed:9,y:1090});done();g.restore()}vignette(.28,'#2a0814')},
'sau-tram-xe'(s){const p=s.on('Picture',.6,.2,inOut),h=s.hit('six hundred'),v=s.on('parked on',.55,.2,inOut),b=s.hit('parked on');const P0=DAT.ngay;const M=[K.do,'#17a8c4','#f7fbf6','#8f6bea','#ffc23a','#3fbf7a','#f0683c'];
  // cột xe: chiếc i nằm ở cao độ -i*118
  const cot=(X,Y,n,z,rung)=>{for(let i=0;i<n;i++)xe(X+rung*4*sin(s.t*31+i)+10*sin(i*2.3)*z,Y-i*112*z,z,M[(i*3)%7],{dir:i%2?1:-1,rot:.03*sin(i*1.7)})};
  if(p<1){// một ô vuông mặt đất và cột khí đè lên
    camera(960,540-14*s.p,1.06);matDat(P0,{y:700,seed:141});const X=960,gg=outCubic(clamp((s.t+.2)/1.2)),rung=s.on('a thousand tons',.5,.1);poly([[X-190,900],[X+190,900],[X+240,980],[X-240,980]],'#fff6d0');poly([[X-168,912],[X+168,912],[X+206,968],[X-206,968]],mix('#e08f2c','#c2301c',rung));
    const top=lerp(700,-200,gg);g.save();fade(.86);poly([[X-190,900],[X-240,980],[X-240,top+30],[X-190,top]],'#e58a2c');poly([[X-240,980],[X+240,980],[X+240,top+30],[X-240,top+30]],'#ffb84a');g.restore();clip(()=>g.rect(X-240,top+30,480,950-top),()=>{for(let i=0;i<34;i++){const y=lerp(980,top,frac(rand(i)-s.t*.16));co2(X+(rand(i*3)-.5)*420,y,17+9*rand(i*5)*1,rand(i)*6+s.t,{mat:0})}});for(const d of[-1,1])line(X+d*240,980,X+d*240,top,'#fff0b8',7);
    for(let i=0;i<4;i++){const q=frac(s.t*.8+i/4);g.save();fade(sin(q*PI));arrow(X-330,lerp(200,700,q),X-330,lerp(200,700,q)+150,K.do,26);arrow(X+330,lerp(200,700,q),X+330,lerp(200,700,q)+150,K.do,26);g.restore()}
    if(p<.25)tag(1570,330,'1,000 t',{p:rung*(1-4*p),size:104,b:K.doD});daGan(P0,{seed:5,y:1080});done()}
  if(p>0&&v<1){// máy bay dọc chồng xe lên trời, không thấy nóc
    g.save();fade(p);khungDay();const len=clamp((h+.5)/2.2),cy=lerp(420,-3000,len*len*(3-2*len));g.fillStyle='#ffb84a';g.fillRect(0,0,W,H);camera(960,cy,1.02,.05);g.fillStyle=vgrad(-3800,1000,'#fff3c4','#ffcf6a','#f79a35','#d96224');g.fillRect(-W,-4600,3*W,5800);for(let j=0;j<9;j++)cloud(j%2?330:1600,200-j*430,2+.5*(j%3),j<4?'#f9b45a':'#fff0c0');phienDa(900,P0,{seed:143});cot(960,900,44,1.5*1,1);for(let j=0;j<4;j++)cloud(j%2?1500:420,-300-j*800,2.6,'#fff6d6');done();g.restore()}
  if(v>0){// rơi xuống: cái bàn trà bé tí ở đáy
    g.save();const [sx,sy]=shake(b<.9?16*(1-clamp(b/.9)):4);g.translate(0,-(1-v)*H);khungDay();camera(960+sx,540+sy,1.05+.05*s.p);matDat(P0,{y:720,seed:145});softShadow(960,968,330,34,.6);const Y=836;cot(960,Y-30,9,1.05,1);banTra(960,Y,1.12,1);for(let i=0;i<5;i++){const a=rand(i)*3-2.4;line(960+cos(a)*300,900+sin(a)*60,960+cos(a)*340,900+sin(a)*76,'#fff0b8',8)}
    dom(1420,790,1.35,{dir:-1,look:[.8,.2],mood:.8,open:.5,lh:[-60,-70],rh:[92,-34]});daGan(P0,{seed:7,y:1090});done();g.restore()}vignette(.26,'#2a0814')},
'chi-em'(s){const e=s.on('has a sister',.8,.3,inOut),z=s.on('Almost the same',.8,.25,inOut),l=s.on('the same stuff',.9,.2,inOut),f=s.on('And she',.7,.2,inOut);
  troiVu({seed:151,neb:['#0f6a78','#1f86e8','#c98a24']});camera(960,540,1.03+.03*s.p);
  if(z<1){g.save();fade(1-z);// qua vai chị
    const X=lerp(1130,760,e);glow(X,440,420,'#8fe6f0',.4*e);emGai(X,440,lerp(130,250,e),{look:[.8,.5],open:e>.5?.5+.3*sin(s.t*7):0});
    // cánh tay mây của cô em vẫy
    const R=lerp(130,250,e),w=.5*sin(s.t*7);at(X+R*.86,440-R*.5,.6+w*.5,R/250);for(let i=0;i<5;i++)dot(18+i*5,-i*34,36+(i===4?26:0),'#d6ecf4');for(let i=0;i<5;i++)dot(12+i*5,-6-i*34,32+(i===4?26:0),'#ffffff');done();
    kim(1640,1010,690,{look:[-1,-.8],ho:.9,ph:s.t*.02,mk:.8});for(let i=0;i<4;i++){const q=frac(s.t*.45+i/4),a=-2.75+i*.3;giotMoHoi(1640+cos(a)*(700+110*q),1010+sin(a)*(700+110*q)+60*q*q,3*(1-.6*q),'#ffe98a',a+PI/2)}g.restore()}
  if(z>0&&f<1){g.save();fade(z);const sp=outBack(z);for(const[X,i]of[[lerp(300,560,sp),0],[lerp(1620,1360,sp),1]]){const R=i?315:299;i?emGai(X,520,R,{look:[-.8,.1]}):kim(X,520,R,{look:[.8,.1],ho:.8});latCat(X,520+0,R,l,i?'#1f86e8':'#f2b230')
      ring(X,520,340+6*sin(s.t*3),'#fff6d0',7,-s.t*.3,-s.t*.3+TAU*.82*z)}
    // nét nối: cùng một bàn tay đo hai cô
    line(560,890,1360,890,'#fff6d0',8);for(const x of[560,1360])line(x,862,x,918,'#fff6d0',8);tag(960,890,'95%',{p:s.on('Almost the same',.4,-.6)*(1-s.on('And she',.2,.45)),size:84,b:K.xanhD});g.restore()}
  if(f>0){// cô em khoẻ re: mặt đất mát, biển, cá voi
    g.save();fade(f);khungDay();camera(960,540,1.12-.07*s.p);bg('#5fc0f0','#a8e4f4','#fff3d0');glow(1500,190,420,'#fff3a6',.8);dot(1500,190,74,'#fff0a0');clouds(5,{y0:90,y1:300});hills(610,'#3a9a6a',{amp:46,seed:5});hills(660,'#2f8a55',{amp:30,seed:9});for(let i=0;i<17;i++)tree(-20+i*122+40*rand(i),700-6*rand(i*3),.62+.3*rand(i*5),{c:['#2fbf71','#1f9a5c','#57c96a'][i%3],kind:i%4===1?'pine':'round',seed:i});box(-W,690,3*W,900,'#1f86e8');for(let i=0;i<9;i++){const x=(i*260+s.t*(70+20*(i%3)))%2300-160,y=250+190*rand(i)+16*sin(s.t*2+i),v=16+15*sin(s.t*9+i*2),z=.8+.7*rand(i*3);curve(x-46*z,y-v*z,x-18*z,y-14*z,x,y,'#24435f',8*z);curve(x,y,x+18*z,y-14*z,x+46*z,y-v*z,'#24435f',8*z)}for(let j=0;j<5;j++){g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2200;x+=40)g.lineTo(x,710+j*78+12*sin(x*.011+s.t*(1.4+j*.2)+j*2));g.lineTo(2200,1500);g.closePath();fill(['#3aa0f0','#2b90e4','#1f7ed4','#176cc0','#125aa6'][j]);g.save();fade(.85);for(let i=0;i<6+j;i++){const x=((i*410+j*170+s.t*(50+16*j))%2400)-220,y=x=>710+j*78+12*sin(x*.011+s.t*(1.4+j*.2)+j*2),l=(46+60*rand(i+j*5))*(.8+j*.16);g.beginPath();for(let q=0;q<=8;q++)g.lineTo(x+q*l/4,y(x+q*l/4)+3);pen('#ffffff',6+2.4*j);for(let q=0;q<4;q++)dot(x+q*l/2.2,y(x+q*l/2.2)+16+3*j,3+j,'#ffffff')}g.restore();
        if(j===1){const q=s.hit('And she')+.1,u=clamp(q/1.9),x=lerp(560,1240,u),y=930-520*sin(u*PI),a=lerp(-.8,.8,u);at(x,y,a,1.5);path('M-170 10C-120-70 60-90 150-30C180-8 180 26 150 40C60 78-90 70-170 10Z','#17405f');path('M-60 44C20 74 110 66 160 30C120 24 20 26-60 44Z','#e8f4f4');path('M-160 8C-200-10-230-50-262-46C-250-16-236 4-206 14C-236 26-250 50-256 74C-222 70-196 40-160 22Z','#17405f');path('M20 40C10 80-20 100-46 104C-40 76-30 56-14 40Z','#0f2f48');eyes(112,-2,9,{gap:.01,look:[.3,.2]});done();for(let i=0;i<12;i++){const w=frac(s.t*.9+rand(i)),b=u<.5?600:1200;dot(b+(rand(i*3)-.5)*330,820-190*sin(w*PI)*rand(i*7),11*(1-w)+3,'#ffffff')}}}
    done();g.restore()}done();vignette(.24,'#04131f')}
});

// ==== src/40-cai-nhau.js
// ===== D. Ba bác sĩ cãi nhau: viên thuốc, cú đấm, gọt vỏ, dọn lên mây =====
KZ.enter({'vien-tao':{type:'iris',x:1100,y:470,len:.6},'cu-dam':{type:'zoom',x:960,y:420,len:.6},'dung-mo':{type:'push',dir:'up',len:.5},'phong-khach':{type:'zoom',x:1200,y:480,len:.6},'khong-chua':{type:'wipe',dir:'up',len:.55}});
// tảo nhỏ: chuỗi hạt xanh có mặt ở hạt đầu. heo = héo
function tao(x,y,s,o={}){const {rot=0,n=4,heo=0,an=0,seed=0}=o;at(x,y,rot,s);const c=mix('#4fc05a','#7a6a3a',heo),d=dark(c,.28);for(let i=n-1;i>=0;i--){const u=-i*46,v=9*sin(T*4+i*.9+seed)*(1-heo);dot(u+4,v+6,33-i*2,d);dot(u,v,32-i*2,c);dot(u-9,v-10,8,lite(c,.5))}const v=9*sin(T*4+seed)*(1-heo);eyes(3,v-7,9.5,{gap:2.5,look:[.7,0],mood:heo?.9:0,seed,shut:heo>.6?1:undefined});mouth(5,v+12,17,{smile:heo?-.5:.7,open:an*(.4+.5*abs(sin(T*10+seed))),c:'#123a1a'});done()}
// viên con nhộng. mo = độ tách hai nửa
function vienNhong(x,y,s,rot,mo=0){at(x,y,rot,s);for(const d of[-1,1]){at(d*mo*190,-mo*60,d*mo*.5);const c=d<0?'#4fc05a':'#fbf3dc';g.beginPath();g.moveTo(0,-110);g.lineTo(d*170,-110);g.arc(d*170,0,110,-PI/2,PI/2,d<0);g.lineTo(0,110);g.closePath();fill(dark(c,.2));g.beginPath();g.moveTo(0,-110);g.lineTo(d*170,-110);g.arc(d*170,-6,104,-PI/2,PI/2,d<0);g.lineTo(0,84);g.closePath();fill(c);box(d<0?-190:20,-78,170,22,'#ffffffaa',11);if(mo>.05)oval(0,0,26,108,dark(c,.4));done()}done()}
function tangDa(x,y,s,rot,o={}){at(x,y,rot,s);const p=Array.from({length:15},(_,i)=>{const a=i/15*TAU,k=300*(.86+.24*rand(i*3.7));return[cos(a)*k,sin(a)*k*.86]});poly(p,'#4a3a52');clip(()=>poly2(p),()=>{dot(-70,-90,300,'#7a6478');dot(-110,-130,220,'#97808f');for(let i=0;i<13;i++){const a=rand(i+2)*TAU,d=250*sqrt(rand(i+30)),r=18+42*rand(i*5);dot(cos(a)*d,sin(a)*d*.85,r,'#5d4a62');ring(cos(a)*d,sin(a)*d*.85,r,'#b09aa8',5,.4,2.4)}});done()}
// quả bóng sống: vỏ trong, bên dưới treo gì thì tùy
function bongTrang(x,y,s,o={}){const {rot=0,face=1,seed=0,gio=1}=o;at(x,y,rot,s);dot(6,9,130,'#a8b8c4');dot(0,0,130,'#f4f8f6');clip(()=>g.arc(0,0,130,0,TAU),()=>{for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(0,0,abs(i)*42+2,130,0,0,TAU);pen('#c9d6da',4)}dot(70,60,120,'#8fa8b433')});shine(0,0,130,.8);if(face){eyes(0,-5,17,{gap:3,look:[.8,.1],seed,bc:'#4a6470'});mouth(0,36,26,{smile:.8,open:.3,c:'#24434c'})}path('M-26 124H26L14 150H-14Z','#7d9492');if(!gio){done();return}line(0,150,18*sin(T*2+seed),420,'#e9f0ee',5);at(18*sin(T*2+seed),420,.05*sin(T*2+seed));box(-46,0,92,60,'#d9a24a',8);box(-46,0,92,14,'#f2c86a',6);box(-34,66,68,72,'#c9d6d2',8);box(10,66,24,72,'#93a8a4',8);line(46,30,86,10,'#7d9492',6);dot(88,8,10,K.do);box(-30,144,60,46,'#5d7472',6);done();done()}
KZ.film({
'vien-tao'(s){const y61=s.on('nineteen sixty one',.5,.1),m=s.on('seeding the clouds',.9,.3,inOut),e=s.on("They'd eat",.8,.3,inOut),h=s.hit('seeding the clouds');
  if(e<1){const zz=seg(s.t,.2,s.at('Carl Sagan')+.4,inOut);camera(lerp(760,960,zz),lerp(470,540,zz),lerp(1.75,1.05,zz)+.04*s.p,lerp(-.16,-.03,zz));bg('#fff3c8','#ffdc84','#f0a83e');glow(1500,160,600,'#ffffff',.7);bienMay(690,{dx:s.t*50,seed:161,r:140,gap:110});
    const v=outBack(clamp((s.t+.45)/.8)),X=1000,Y=lerp(-260,430,v)+16*sin(s.t*2);softShadow(X,900,420,40,.25);if(m>0)glow(X,Y,560,'#7be06a',.5*m);
    if(m>0)for(let i=0;i<30;i++){const q=clamp(max(0,h+.3)*.55-rand(i)*.7),a=rand(i*3)*PI+0;if(q>0)tao(X+cos(a)*q*(300+640*rand(i*7)),Y+40+q*(140+420*rand(i*5))-160*sin(q*PI),.42+.5*rand(i*9),{rot:cos(a)*.6+sin(s.t*2+i)*.3,n:3,seed:i})}
    vienNhong(X,Y,1.55,-.32+.05*sin(s.t*1.6),m);if(m<.4){gang(X+470,Y-250,1.35,2.25,{kieu:'nem',lat:-1})}
    hangMay(1030,'#fff6dc',{r:140,n:8,seed:166,dx:s.t*140});if(y61>0&&m<.3)tag(330,240,'1961',{p:y61*zz*(1-m*3.3),size:104,b:'#2f8a4a'});done()}
  if(e>0){// trong mây, ngang tầm một con tảo
    g.save();g.beginPath();g.arc(1000,560,1400*e,0,TAU);g.clip();bg('#e2f0a8','#b8d86a','#6fb04a');camera(960+40*sin(s.t*.5),540,1.05);for(let i=0;i<9;i++)blob(i*250-40,200+500*rand(i*3),190+90*rand(i),i%2?'#d2e88a55':'#8cc45a55',{seed:i,sp:.2});bubbles(20,{c:'#ffffff',r:26,sp:.12,a:.8});
    const E=max(0,s.hit("They'd eat"));for(let j=0;j<4;j++){const X=[620,1290,360,1560][j]+30*sin(s.t*.9+j*2),Y=[470,680,850,250][j]+24*sin(s.t*1.2+j),z=[2.6,1.9,1.25,1.1][j];for(let i=0;i<3;i++){const q=frac(E*.55+i/3+j*.13),sx=X+lerp(620,50,q)*z*.7,sy=Y+sin(q*5+i)*40*(1-q);if(q<.93)co2(sx,sy,(20+4*i)*z*.75*(1-.45*max(0,q-.6)/.4),s.t+i,{look:[-.8,0]})}
      tao(X,Y,z,{an:1,seed:j,rot:.12*sin(s.t*1.3+j)});for(let i=0;i<4;i++){const q=frac(E*.7+i/4+j*.2);g.save();fade(sin(q*PI));const bx=X-150*z-40*q+20*sin(q*8+i),by=Y-60*z-340*q;dot(bx,by,26,'#ffffff88');dot(bx-16,by,17,'#3aa8e8');dot(bx+14,by,17,'#5fc0f4');dot(bx-21,by-6,5,'#fff');g.restore()}}
    done();g.restore()}vignette(.24,'#1a3a14')},
'tao-chay'(s){const x=s.on('crossed it out',.6,.1,inOut),d=s.on('The air is far',.6,.2,inOut),c=s.on('would pile up',2.2,.4),b=s.hit('burn');
  if(d<1){// tờ giấy vẽ viên thuốc, bút đỏ gạch hai nét
    bg('#0f3a3a','#155050','#0a2a2e');camera(960,540,1.06+.08*s.p,-.06+.02*s.p);for(let i=0;i<14;i++)box(-300,i*100-100,2600,2,'#ffffff0d');box(330,60,1300,980,'#0005',10);box(300,30,1300,980,'#fbf3dc',10);for(let i=0;i<9;i++)line(350,130+i*100,1550,130+i*100,'#e2d8b8',3);
    vienNhong(700,430,1.05,-.3,.0);arrow(960,430,1100,430,'#8a7a5a',14);tao(1330,410,2,{n:3});tao(1290,580,1.3,{n:3,seed:2});for(let i=0;i<3;i++)co2(620+i*160,790,38,.2*i,{mat:0});arrow(1080,790,1190,790,'#8a7a5a',12);dot(1300,790,44,'#3aa8e8');dot(1370,790,44,'#5fc0f4');
    const a=clamp(x*2),e=clamp(x*2-1);line(450,190,lerp(450,1480,a),lerp(190,900,a),K.do,34);if(e>0)line(1480,190,lerp(1480,450,e),lerp(190,900,e),K.do,34);const px=x<.5?lerp(450,1480,a):lerp(1480,450,e),py=x<.5?lerp(190,900,a):lerp(190,900,e);at(px,py,.62);path('M0 0L-22-60H22Z','#7a1420');box(-22,-420,44,364,K.do,8);box(-22,-420,14,364,'#ff8a80',6);box(-22,-440,44,40,'#c9d6d2',8);done();done()}
  if(d>0){g.save();g.beginPath();g.rect(0,H*(1-d),W,H*d);g.clip();const nong=clamp((b+.3)/.6),P0=pha(DAT.ngay,DAT.dem,.35*(1-nong)+.5*nong);camera(960,540-20*s.p,1.04);matDat(P0,{y:560,seed:171,sang:.3});
    // than chất đống
    const cao=150*c*(1-.9*clamp(b/1.6));for(let j=0;j<3;j++){g.beginPath();g.moveTo(-200,1300);for(let q=-200;q<=2200;q+=50)g.lineTo(q,[1010,930,840][2-j]+j*0-cao*(1+.35*sin(q*.004+j*2)+.12*sin(q*.017+j))*[1,.8,.55][2-j]+90);g.lineTo(2200,1300);g.closePath();fill(['#3a2c36','#2a1f2a','#1a131c'][j])}
    if(b<.4)for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*(.12+.12*rand(i*3)));at(rand(i*7)*2000+40*sin(q*7+i),q*1150-60,q*6+i,.6+rand(i*5));poly([[-16,-6],[4,-14],[16,3],[-3,13]],'#1a131c');done()}
    for(let i=0;i<5;i++){const q=clamp((s.t-s.at('The air is far')-i*.35)/2.2);if(q>0&&b<.5)tao(260+i*350,lerp(-90,900-cao*.8,q*q),1.05,{heo:clamp(q*1.4),rot:q*(i%2?2.7:-2.7),seed:i})}
    // cháy ngược từ trái sang phải
    if(b>-.25){const fx=lerp(-200,2400,clamp((b+.25)/1.7));for(let i=0;i<20;i++){const X=i*105,t0=(fx-X)/900;if(t0>0&&t0<.95){at(X,985-cao*.7,0,1);flame(0,0,(2.3+rand(i))*sin(clamp(t0/.95)*PI),{seed:i});done()}if(t0>.25){const q=t0-.25;co2(X+150*(rand(i*7)-.5)+60*sin(q*3+i),930-q*(300+330*rand(i*5)),24+20*rand(i*3),q*2+i,{mat:i%2,look:[0,-.6]})}}glow(fx,860,520,'#ff9a2a',.8)}
    daGan(P0,{seed:3,y:1100});done();g.restore()}vignette(.28,'#1a0a14')},
'cu-dam'(s){const hAt=s.at('knocks away'),k=clamp((s.t+.4)/(hAt+.4)),h=s.t-hAt,m=s.on("That isn't medicine",.6,.2,inOut);
  if(h<.12){const z=k**3;troiVu({seed:181,dx:-s.t*30});const R=lerp(150,900,z);kim(lerp(1180,980,k),lerp(330,560,z),R,{look:[-.4,-.2],mat:k>.35?'to':'met',open:k>.6?.8:undefined,ho:.4});
    speedLines({n:20,c:'#ffd9a0',a:.25*k,ang:.4,sp:1.6});const [sx,sy]=shake(10*k);tangDa(lerp(420,900,z)+sx,lerp(840,640,z)+sy,lerp(2.1,.75,z),s.t*.5);
    // đuôi lửa khi chạm khí quyển
    if(z>.35)glow(lerp(420,900,z),lerp(840,640,z),500*z,'#ff7a2a',z)}
  else if(m<1){const [sx,sy]=shake(h<1?34*(1-h):0);troiVu({seed:181});camera(960+sx,540+sy,lerp(1.14,1,outCubic(h/1.2)));const X=860,Y=640,R=450;kim(X,Y,R,{look:[.6,-.8],mat:'lo',ho:.6});const ix=X+R*.66,iy=Y-R*.74;burst(ix,iy,h-.12,{n:34,r:620,c:['#fff7c2','#ffc93d','#ff6a3d'],size:30,dur:1.3});shock(ix,iy,h-.12,{r:900,c:'#fff3c0',w:60});glow(ix,iy,260*max(0,1-h*.25),'#ff7a2a',.9);
    // khí văng lên: gần hết rơi lại, chỉ một nhúm đi luôn
    for(let i=0;i<26;i++){const a=-.86+(rand(i)-.5)*1.5,q=clamp((h-.1)/2.6),d=sin(q*PI)*(120+230*rand(i*3));g.save();fade(q<1?1:0);dot(ix+cos(a)*d,iy+sin(a)*d,(30+34*rand(i*5))*(1-.4*q),i%3?'#ffdc78':'#fff0b4');g.restore()}for(let i=0;i<3;i++){const q=(h-.1);dot(ix+cos(-.9+i*.12)*q*300,iy+sin(-.9+i*.12)*q*300,20-3*i,'#fff0b4')}
    tag(1560,250,'< 0.1%',{p:clamp((h-.9)*2.5)*(1-m),size:110,b:K.doD});done()}
  if(m>0){g.save();g.beginPath();g.rect(0,0,W*m,H);g.clip();bg('#5a1f2e','#a83a34','#e8874a');rays(960,620,{n:20,c:'#ffd9a0',a:.13});const w=.03*sin(s.t*3);camera(960,540,1.02,w);kim(960,780,620,{ho:1,look:[.5*sin(s.t*4),.5*cos(s.t*4)],mat:'lo',quang:.4});
    at(1240,400,.55);for(const a of[0,PI/2]){at(0,0,a);box(-150,-42,300,84,'#e8b48a',42);box(-150,-42,300,30,'#f6cfae',30);for(let i=0;i<4;i++)dot(-112+i*22,0,5,'#c98a62');for(let i=0;i<4;i++)dot(46+i*22,0,5,'#c98a62');done()}box(-46,-42,92,84,'#fbe3cc',10);done();
    for(let i=0;i<5;i++){const a=s.t*1.8+i/5*TAU;spark(960+cos(a)*560,250+sin(a)*110,sin(a)>0?44:26,i%2?'#fff3a6':'#ffffff',a)}puff(1330,330,max(0,s.hit("That's a beating")),{n:8,r:150,c:'#ffd9a0'});done();g.restore()}vignette(.3,'#1a0a14')},
'cay-vo'(s){const p=s.on("you'd have to peel",.7,.2,inOut),k=s.on('peel the whole',2.8,.1,inOut),c=s.hit('crush it');
  if(p<1){// phân tử và viên đá ôm nhau, hóa thành khối đá trắng
    bg('#5a2a34','#8f4438','#c9743c');camera(960,540+90*s.on('Good chemistry',1.2,.3,inOut),1.05+.05*s.p+.55*s.on('Good chemistry',1.2,.3,inOut));for(let i=0;i<6;i++)blob(i*400-50,140+160*(i%2),200,'#ffffff08',{seed:i});g.save();g.translate(0,470);phienDa(330,pha(DAT.ngay,DAT.tim,.4),{seed:191,rows:3,far:80});g.restore();
    const g1=s.on('lock the gas',.9,.4,inOut),X=960;for(let j=0;j<3;j++){const q=clamp(g1*1.5-j*.25),x0=[X,X-560,X+560][j],y0=[600,720,720][j],z=[1.5,.9,.9][j];if(q<.85){const e=inOut(q/.85);co2(x0+lerp(-420*z,-30,e),y0-lerp(240,30,e)*z,62*z,lerp(-.6,0,e)+.1*sin(s.t*3),{look:[.8,.5]});at(x0+lerp(260,40,e)*z,y0+20,.06*sin(s.t*2),z);poly([[-150,90],[-170,-10],[-90,-110],[60,-126],[160,-30],[150,90]],'#5d6a74');poly([[-150,90],[-170,-10],[-90,-110],[20,-90],[-20,90]],'#8494a0');eyes(-20,-20,22,{gap:2.8,look:[-.8,-.3],seed:j});mouth(-20,34,40,{smile:.9,open:.3});done()}
      else{const e=outBack((q-.85)/.15);at(x0,y0,0,z*e);box(-140,-130,280,230,'#a8b8b4',18);box(-140,-130,220,230,'#eef4ee',18);for(let i=0;i<3;i++)co2(-70+i*56-(i===1?0:6),-60+i*56,17,.6,{mat:0});done();burst(x0,y0,(g1*1.5-j*.25-1)*1.2,{n:14,r:320*z,c:['#ffffff','#ffe08a']})}}
    done();tag(1610,130,'CO₂ → stone',{p:s.on('Good chemistry',.4,.1)*clamp(1-20*p),size:76,b:'#2f6a78'})}
  if(p>0){g.save();fade(p);khungDay();troiVu({seed:195});const X=820,Y=560,R=400,[sx,sy]=shake(c>0&&c<.6?16:0);camera(960+sx,540+sy,1.02);
    kim(X,Y,R,{look:[.9,-.5],mat:k>.15?'lo':'met',ho:.7,ph:s.t*.05});
    // phần đã gọt lộ ruột đỏ, dải vỏ xoắn rơi xuống
    const cut=lerp(-R,-R*.34,k);clip(()=>g.arc(X,Y,R+2,0,TAU),()=>{g.beginPath();g.moveTo(X-R-20,Y-R-20);g.lineTo(X+R+20,Y-R-20);g.lineTo(X+R+20,Y+cut-20);g.quadraticCurveTo(X,Y+cut+90,X-R-20,Y+cut-20);g.closePath();fill('#c2401f');g.save();g.clip();dot(X-60,Y-60,R*.93,'#e8652a');dot(X-110,Y-130,R*.6,'#ff9040');for(let i=0;i<9;i++)curve(X-R,Y-R+i*60,X,Y-R+i*60+100,X+R,Y-R+i*60,'#a8301f',5);g.restore()});
    const ex=X+sqrt(max(0,R*R-cut*cut)),ey=Y+cut,L=k*22;const pts=[];for(let i=0;i<=L*4;i++){const u=i/4;pts.push([ex+40+u*9+ (70+u*6)*cos(u*1.1-PI/2),ey-20+u*36+ (26+u*2)*sin(u*1.1)])}
    if(pts.length>2){const ve=(c1,w,dy)=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b+dy):g.moveTo(a,b+dy));pen(c1,w)};ve('#8a3a1c',88,12);ve('#f5b93a',78,0);ve('#ffdc78',26,-14)}
    // dao gọt do găng cầm
    at(ex+30,ey-30,.5);path('M-150-16Q-30-46 110-20L120 14Q-20 20-150-16Z',K.thep);path('M-150-16Q-20 6 120 14L118 2Q-20-10-150-16Z','#ffffff');box(110,-34,150,56,'#7a4a26',22);done();gang(ex+260,ey+60,1.1,-.9,{kieu:'cam'});
    tag(1500,900,'> 1 km deep',{p:s.on('over a kilometer',.5,.1)*(c>.1?1-clamp((c-.1)*4):1),size:84,b:K.doD});
    if(c>0){for(let i=0;i<46;i++){const q=clamp(c*1.4-rand(i)*.5);if(q<=0)continue;at(1000+920*rand(i*3),lerp(-80,1040-240*rand(i*7)*sin((rand(i*3))*PI),q*q),q*5+i,.7+rand(i*5)*1.2);poly([[-50,30],[-44,-20],[10,-44],[52,-6],[36,36]],i%3?'#c98a4a':'#7a4a34');poly([[-44,-20],[10,-44],[20,-20],[-20,-4]],'#ffdc78');done()}}
    khoang(1,300,lerp(300,430,clamp(c*1.5)),1.15,{rot:.18*clamp(c),look:c>0?[.6,.9]:[.9,.1],mood:c>0?.9:0,open:c>0?.5:.1,lua:c>0?.3:1,lh:c>0?[-100,120]:undefined,rh:c>0?[100,120]:[160,-70]});done();g.restore()}vignette(.28,'#1a0a14')},
'dung-mo'(s){const D=3400,k=s.on('Go up',3.4,.1,inOut),cy=540-D*k,n=s.on('The pressure is close',.6,.1);camera(960,cy,1.0);
  g.fillStyle=vgrad(540-D-540,1080,'#4fb8c4','#a8e0dc','#fff3cf','#ffd76a','#f0913a','#c2401f','#6a1a24');g.fillRect(-W,-D-1200,3*W,D+3200);
  glow(1450,-D+170,520,'#ffffff',.9);dot(1450,-D+170,92,'#fffbe0');
  // tầng mây vàng kem ngay dưới đích, rồi mù cam, rồi đất đỏ
  for(let j=0;j<7;j++){const y=-D+800+j*130;hangMay(y,mix('#fffbe8','#f0a83e',j/6),{r:130+j*6,n:10,seed:201+j,dx:s.t*(30+20*j)*(j%2?1:-1),base:y+200})}for(let j=0;j<12;j++){g.save();fade(.22);box(((j*530+s.t*80)%2700)-600,-1700+j*150,800,46,'#ffd9a0',23);g.restore()}
  hills(812,'#7a2a24',{amp:16,seed:3});nuiKhien(420,830,900,200,'#5d1f22',{sang:.6});phienDa(824,DAT.dem,{seed:205,rows:4});
  // thước độ cao bên phải
  for(let i=0;i<=52;i++){const y=820-i*(D+200)/52;line(i%10?1800:1760,y,1840,y,'#ffffffcc',i%10?4:9)}line(1840,820,1840,-D+400,'#ffffffcc',6);
  const X=860+30*sin(s.t*.9),Y=cy+lerp(120,-20,k);for(let i=0;i<5;i++){const q=frac(s.t*1.5+i/5);g.save();fade(.5*(1-q)*sin(k*PI));line(X-200+i*100,Y+220+q*240,X-200+i*100,Y+330+q*240,'#fff6d8',12);g.restore()}
  khoang(2,X,Y,1.75,{look:k<.1?[.2,.8]:k<.95?[.2,-.9]:[.6,.1],mood:k<.1?.6:0,open:k>.9?.5:.15,lua:1+1.5*sin(k*PI),rh:k>.95?[150,-110+14*sin(s.t*7)]:[150,-60],lh:[-160,40]});
  if(k>.6){const q=outBack(clamp((k-.6)/.35));for(const[u,v,z]of[[330,-60,.9],[1500,200,.7]])cloud(u,-D+540+v,z*q,'#ffffff')}
  const ng=s.on('people could',.9,.2,outBack);if(ng>0){const X2=lerp(2300,1420,ng),Y2=-D+640+10*sin(s.t*1.6);cloud(X2,Y2+70,1.7,'#ffffff');line(X2+150,Y2+20,X2+150,Y2-330,'#5a3418',12);path(`M${X2-60} ${Y2-300}Q${X2-20} ${Y2-440} ${X2+150} ${Y2-440}Q${X2+320} ${Y2-440} ${X2+360} ${Y2-300}Z`,'#e85a6a');path(`M${X2+80} ${Y2-300}Q${X2+90} ${Y2-430} ${X2+150} ${Y2-440}Q${X2+210} ${Y2-430} ${X2+220} ${Y2-300}Z`,'#fff6e0');at(X2-20,Y2-6,-.16);box(-150,-20,250,22,'#2f8a9a',8);folk(0,-40,40,1.25,{pose:'sit',look:[.3,-.4],rh:[70,-90],c:{top:'#ffb52e'},smile:1});done()}
  if(n>0)tag(420,-D+880,'50 km',{p:n,size:104,b:K.xanhD});done();vignette(.24,lerp(0,1,k)>.5?'#0a3a44':'#2a0814')},
'bong-bay'(s){const w=s.on('a third of the way',2.0,.3,inOut),p=s.on('for almost two days',.6,.1,inOut),sg=clamp(s.t/(s.at('for almost two days')+.1));
  if(p<1){bg(mix('#1c1a44','#7ac4cc',sg),mix('#5a3a6a','#ffe9b8',sg),mix('#d9885a','#ffcf6a',sg));if(sg<.7){g.save();fade(1-sg*1.4);stars({seed:211});g.restore()}camera(960+40*sin(s.t*.4),540,1.04);const v=s.t*170;
    for(let j=0;j<3;j++)hangMay(690+j*130,mix(['#8a5a78','#6a3f66','#4a2a52'][j],['#fff3cf','#ffdc84','#f0b04a'][j],sg),{r:120+j*20,n:11,seed:213+j,dx:v*(1+j*.8)});
    bongTrang(700+60*sin(s.t*.8),330+26*sin(s.t*1.3),1.12,{rot:.08*sin(s.t*1.1)});bongTrang(1420+50*sin(s.t*.7+1),300+22*sin(s.t*1.1+2),.72,{rot:.08*sin(s.t+2),seed:3});
    for(let i=0;i<9;i++){const q=frac(s.t*.5+rand(i));g.save();fade(.6*sin(q*PI));const x=lerp(-300,2200,q),y=160+90*i;curve(x,y,x+90,y-24,x+200,y,'#ffffff',7);g.restore()}
    hangMay(1040,mix('#33203f','#fff8e2',sg),{r:150,n:8,seed:219,dx:v*3});done()}
  if(p>0){g.save();fade(p);khungDay();troiVu({seed:221});const X=960,Y=560,R=390;camera(960,540,1.02+.03*s.p);kim(X,Y,R,{face:0,ph:s.t*.05});// nhìn từ trên cực: cung một phần ba vòng
    ring(X,Y,R+70,'#ffffff44',10);const a0=-2.6,a1=a0+TAU/3*w;ring(X,Y,R+70,'#8fe6f0',22,a0,a1);for(const d of[0,-.17]){const a=max(a0,a1+d);at(X+cos(a)*(R+70),Y+sin(a)*(R+70),a+PI/2,.42);bongTrang(0,-20,1.25,{gio:0});done()}dot(X+cos(a0)*(R+70),Y+sin(a0)*(R+70),20,'#f7fbf6');
    kim(X,Y,R*.0+1,{face:0,quang:0});at(X,Y,0,R/115);eyes(0,-8,14,{gap:3.4,look:[cos(a1)*.9,sin(a1)*.9],mood:.2,bc:'#7a3a14',seed:.3});mouth(0,26,22,{smile:.4,c:'#5a1a24'});done();tag(1600,850,'1/3',{p:clamp(w*3-2),size:150,b:K.xanhD});done();g.restore()}vignette(.26,'#1a1030')},
'phong-khach'(s){const n=s.on("You wouldn't hang",.7,.15,inOut),l=s.on("You'd live inside",1.0,.3,inOut);
  if(l<1){const zz=s.on('ordinary breathing',1.6,.2,inOut);camera(lerp(1240,960,zz),lerp(730,540,zz),lerp(2.1,1.04,zz));bg('#8fd4d4','#fff0c4','#ffc860');bienMay(720,{dx:s.t*60,seed:231,r:140,gap:110,c:['#fffbe8','#ffeab4','#ffd374','#f2b04a','#d98a34']});
    // bong bóng không khí xanh nổi như phao
    for(let i=0;i<7;i++){const q=frac(s.t*.2+i/7),x=240+i*250+30*sin(s.t+i),y=lerp(1120,240,q);g.save();fade(sin(q*PI)*.95);dot(x,y,60+26*rand(i),'#5fb8e844');ring(x,y,60+26*rand(i),'#ffffff',7);shine(x,y,60,.9);eyes(x,y,11,{gap:2.6,look:[0,-.8],seed:i});mouth(x,y+22,18,{smile:.8});g.restore()}
    const u=n,X=960,Y=430+14*sin(s.t*1.4);const R=lerp(230,400,u);glow(X,Y,R*1.5,'#ffffff',.5);dot(X,Y,R,'#7ac8ec66');ring(X,Y,R,'#ffffff',12);shine(X,Y,R,.8);line(X-60,Y+R-4,X-60,Y+R+140,'#7d9492',7);line(X+60,Y+R-4,X+60,Y+R+140,'#7d9492',7);
    // người treo bên dưới, rồi được đưa vào trong
    const py=lerp(Y+R+300,Y+R*.62,u);folk(2,X,py,lerp(1.0,1.35,u),{pose:'stand',lh:[-60,lerp(-190,-40,u)],rh:[60,lerp(-190,-60+20*sin(s.t*8),u)],mood:u<.5?.7:0,open:.4});hangMay(1010,'#fffaf0',{r:150,n:8,seed:239,dx:s.t*160});done()}
  if(l>0){// phòng khách trong quả bóng: cây, xích đu, ghế, cửa sổ là trời
    g.save();g.beginPath();g.arc(960,560,1300*l,0,TAU);g.clip();camera(960,540,1.12-.09*s.on("live inside",3,0));bg('#7ccbd0','#ffe9b0','#ffc45a');bienMay(640,{dx:s.t*40,seed:241,r:120,gap:100,c:['#fffbe8','#ffeab4','#ffd374','#f2b04a','#d98a34']});
    for(let i=-6;i<=6;i++)curve(960+i*40,-170,960+i*250,300,960+i*210,900,'#ffffffaa',i%3?6:14);for(let j=0;j<3;j++)curve(-100,300+j*210,960,190+j*230,2020,300+j*210,'#ffffff88',6);
    box(-300,850,2520,500,'#c98a56');for(let i=0;i<16;i++)poly([[960+(i-8)*130,850],[960+(i-8)*130+5,850],[960+(i-8)*260+12,1300],[960+(i-8)*260,1300]],'#a86c3e');oval(940,980,560,74,'#e85a6a');oval(940,980,470,56,'#ffd9c0');
    tree(330,900,1.7,{c:'#3aa86a',seed:3});box(240,870,180,90,'#2f7a8a',14);// ghế dài và hai người
    box(1230,730,460,150,'#2f8a9a',40);box(1200,800,520,130,'#3aa8b4',36);box(1230,920,30,50,'#5a3418');box(1660,920,30,50,'#5a3418');folk(1,1380,900,1.35,{pose:'sit',dir:-1,look:[.5,-.3],rh:[70,-60],open:.3});folk(3,1580,900,1.2,{pose:'sit',dir:-1,look:[.6,0],lh:[-20,-40]});
    // xích đu treo từ nóc
    const w=.42*sin(s.t*2.1);at(840,-40,w);line(-60,0,-60,700,'#fff6e0',9);line(60,0,60,700,'#fff6e0',9);box(-86,694,172,24,'#7a4a26',8);folk(4,0,702,1.1,{pose:'sit',lh:[-56,-120],rh:[56,-120],open:.8,smile:1});done();
    line(1130,-100,1130,190,'#7d9492',7);path('M1050 260Q1050 186 1130 186Q1210 186 1210 260Z','#ffb52e');glow(1130,280,240,'#fff3a6',.5);
    leafy(60,1090,1.1,.3,{a:'#1a5a4a',b:'#2f8a5a'});done();g.restore()}vignette(.2,'#3a2a10')},
'ban-cong'(s){const v=s.on('No pressure suit',.7,.2,inOut),r=s.hit('hold on');
  if(v<1){// ngang tầm mắt: bước ra ban công
    const zz=s.on('in an oxygen mask',.7,.1,inOut)*(1-s.on('acid proof',.8,-.35,inOut));camera(lerp(960,830,zz),lerp(540,520,zz),lerp(1.06,2.0,zz));bg('#6fc4cc','#ffeab8','#ffc45a');glow(420,220,460,'#ffffff',.8);bienMay(650,{dx:s.t*70,seed:251,r:140,gap:110,c:['#fffbe8','#ffeab4','#ffd374','#f2b04a','#d98a34']});
    dot(1980,420,900,'#eef4ee');dot(1990,430,860,'#c9d6d2');ring(1980,420,880,'#93a8a4',14);box(1250,210,330,660,'#7d9492',160);box(1275,235,280,640,'#ffd98a',140);glow(1415,560,360,'#fff3c0',.6);
    box(180,858,1500,46,'#93a8a4',8);box(180,890,1500,20,'#5d7472');const x=lerp(1390,820,seg(s.t,-.2,2.6,inOut)),di=s.t<2.5;
    folk(1,x,858,2.1,{dir:-1,pose:di?'walk':'stand',sp:1.2,look:[.6,-.1],c:{top:'#ffcf3a',leg:'#e0a020'},rh:di?undefined:[74,-96],lh:di?undefined:[40,-74],hat:()=>{// mũ trùm áo chống axit và mặt nạ khí thở
      g.beginPath();g.ellipse(-4,-172,78,74,0,.9,TAU-.9+.2);pen('#ffcf3a',26);path('M-8-150Q22-172 56-148Q62-118 34-106Q2-106-8-150Z','#e9f4f4');path('M8-128Q30-140 52-128Q46-112 28-112Q12-112 8-128Z','#17a8c4');curve(4,-116,-50,-96,-52,-50,'#5d7472',10);box(-74,-80,34,70,'#e85a4a',14)}});
    for(let i=0;i<7;i++)line(250+i*150,690,250+i*150,862,'#eef4ee',12);line(200,690,1240,690,'#f7fbf6',22);for(let i=0;i<5;i++){const q=frac(s.t*.4+i/5);giotMoHoi(250+i*320,lerp(-60,840,q),1.1,'#fff3a0')}done()}
  if(v>0){// nhìn thẳng xuống từ trên đầu
    g.save();g.beginPath();g.rect(0,H*(1-v),W,H*v);g.clip();const z=1+.06*s.p;camera(960,540,z,.05*sin(s.t*.6));bg('#c2501f');for(let j=0;j<5;j++){const c=['#d9682a','#f0903a','#ffb852','#ffd884','#fff0c4'][j],m=11;for(let i=0;i<m;i++){const a=i/m*TAU+j*.8+s.t*.05*(j%2?1:-1),d=300+j*170;blob(1080+cos(a)*d,470+sin(a)*d*.8,170+34*rand(i+j),c,{seed:i+j*9,sp:.2})}}
    // sàn ban công hình cung, lan can, người nhìn từ đỉnh đầu
    g.beginPath();g.arc(330,1240,760,-PI*.62,.1);g.lineTo(330,1400);g.closePath();fill('#5d7472');g.beginPath();g.arc(330,1240,735,-PI*.62,.1);g.lineTo(330,1400);g.closePath();fill('#a9bcb8');for(let i=0;i<9;i++)ring(330,1240,120+i*75,'#93a8a4',5);ring(330,1240,748,'#f7fbf6',26,-PI*.62,.1);
    const px=640,py=730;softShadow(px+30,py+40,170,150,.4);limb(px+40,py-60,800,650,130,120,-1,'#e0a020',58);limb(px-30,py-80,650,570,110,110,1,'#e0a020',58);oval(px-10,py,150,104,'#ffcf3a',-.75);dot(px+18,py-22,88,'#f0b82a');dot(px+12,py-28,80,'#ffdc5a');curve(px-40,py-60,px+10,py-20,px+70,py+10,'#e0a020',7);dot(650,570,30,K.xanh);const mo=r>.1;dot(800,650,32,K.xanh);if(mo)for(let i=0;i<4;i++)line(812,640,850+10*i,600+i*26,K.xanh,15);
    // điện thoại rơi
    const q=max(0,r-.05),zz=1/(1+q*q*2.6),fx=lerp(850,1080,1-zz),fy=lerp(600,470,1-zz);at(fx,fy,.3+q*4.4,max(.05,zz)*1.1);box(-46,-86,92,172,'#0a2530',18);box(-38,-72,76,140,'#7be0f4',8);path('M-38 30L-8-14L14 18L24 4L38 26V68H-38Z','#2f8a5a');dot(18,-44,11,'#fff3a6');done();
    done();g.restore()}vignette(.26,'#3a1a10')},
'khong-chua'(s){const f=s.on('But the fever stays',.7,.2,inOut),u=s.on('So the surgeon',.7,.2,inOut),b=s.on('So the surgeon',1.9,.1,inOut),o=s.hit('umbrella');
  if(u<1){troiVu({seed:261});const mo=seg(s.t,-.3,s.at('But the fever stays'),x=>x),z=lerp(lerp(3.6,2.2,mo),1,f);camera(lerp(lerp(470,900,mo),960,f),lerp(lerp(360,260,mo),540,f),z,.02);const X=960,Y=660,R=440;kim(X,Y,R,{look:[-.5,-.8],ho:f});for(let i=0;i<9;i++){const a=-2.5+i*.24+.02*s.t,d=R+34+8*sin(s.t*2+i);at(X+cos(a)*d,Y+sin(a)*d,a+PI/2,.34);path('M-70 0Q-70 24 0 24Q70 24 70 0Z','#7d9492');dot(0,-46,64,'#bfe9f4');ring(0,-46,64,'#ffffff',9);box(-30,-30,24,30,'#ffb52e');box(4,-50,24,50,'#e85a6a');done()}
    if(f>0)for(let i=0;i<8;i++){const q=frac(s.t*.55+i/8),a=-2.75+i*.33;giotMoHoi(X+cos(a)*(R+120*q+40),Y+sin(a)*(R+120*q+40)+70*q*q,2.4*f*(1-q*.6),'#ffe98a',a+PI/2)}done()}
  if(u>0){g.save();fade(u);khungDay();// từ dưới ngước lên: bác sĩ trồi lên che Mặt Trời
    bg('#3a0f1c','#c2441f','#ffb03a');const SY=430;sun(960,SY,360,{halo:2.6});rays(960,SY,{n:24,r:1700,c:'#fff3a6',a:.2});const y=lerp(1420,560,b);camera(960,540,1.0+.03*s.p,0);for(const d of[-1,1]){at(960+d*690,-60,d*.35);box(-26,-200,52,260,'#24434c');path('M-150 60H150L110 160H-110Z','#5d7472');oval(0,160,112,26,o>-.8?'#fffbe0':'#93a8a4');if(o>-.8){g.save();fade(.24);poly([[-110,160],[110,160],[330,1500],[-330,1500]],'#fffbe0');g.restore()}done()}
    khoang(0,960,y,2.7,{look:[0,-.5],mood:-.5,open:o>-1&&o<.3?.6:.05,lh:[lerp(-160,-120,b),lerp(60,-118,b)],rh:[lerp(160,120,b),lerp(60,-118,b)],lua:2});
    // cái ô bé xíu lúc đầu trên tay
    if(o>-.15){const q=outBack(clamp((o+.15)/.4));at(960+2.7*120,y-2.7*150,.15+.1*sin(s.t*5),q*1.3);line(0,60,0,-150,'#5a3418',10);path('M-120-140Q-110-250 0-256Q110-250 120-140Q90-166 60-140Q30-166 0-140Q-30-166-60-140Q-90-166-120-140Z','#8f6bea');path('M0-256Q110-250 120-140Q90-166 60-140Q50-220 0-256Z','#6a48c4');done()}
    hangMay(1040,'#5a1a24',{r:130,n:9,seed:269,dx:s.t*60});done();g.restore()}vignette(.3,'#1a0a14')}
});

// ==== src/50-ca-mo.js
// ===== E1. Ca mổ trên giấy: che nắng, mưa không khí, biển, băng =====
KZ.enter({'canh-bao':{type:'wipe',dir:'left',len:.6},'cai-o':{type:'iris',x:960,y:500,len:.6},'giot-dau':{type:'iris',x:960,y:500,len:.6},'bien-khi':{type:'push',dir:'up',len:.6},'khong-ai-mung':{type:'push',dir:'down',len:.55},'qua-cau':{type:'zoom',x:1000,y:560,len:.6},'kim-tu-thap':{type:'wipe',dir:'left',len:.55}});
const netDut=(f,c='#8fe6f0',w=7)=>{g.save();g.setLineDash([20,15]);g.lineDashOffset=-T*30;f(c,w);g.setLineDash([]);g.restore()};
KZ.film({
'canh-bao'(s){const p=s.on('The physics is allowed',.6,.1,inOut),h=s.hit("tools don't exist"),m=s.on('neither does',.7,.2,inOut);
  if(m<1){// khay mổ nhìn từ trên xuống, dụng cụ chỉ là nét đứt
    troiVu({seed:271,c:['#03101f','#0a2a48','#0d3a5a'],neb:['#0f4a8a','#1f6a8a','#0c2a5a']});const zz=seg(s.t,-.3,s.at('The physics is allowed')-.3,x=>x);camera(lerp(lerp(420,1380,zz),960,p),lerp(lerp(620,470,zz),540,p),lerp(lerp(2.1,1.7,zz),1.04,p),lerp(-.12,-.02,p));box(190,170,1560,790,'#0006',70);box(170,140,1560,790,'#7d9492',70);box(170,140,1560,770,'#c9d6d2',70);box(215,185,1470,690,'#0f4a6a',46);for(let i=0;i<19;i++)line(215+i*80,185,215+i*80,875,'#ffffff14',3);for(let i=0;i<9;i++)line(215,205+i*80,1685,205+i*80,'#ffffff14',3);
    netDut((c,w)=>{// dao, cưa, ô, ống bơm, gương
      path('M300 760L300 420Q300 330 350 260L350 760Z',c,w);line(300,520,350,520,c,w);
      path('M470 300H560V420H470ZM490 420L500 800H530L540 420Z',c,w);path('M640 300L960 300L960 390L920 420L890 390L860 420L830 390L800 420L770 390L740 420L710 390L680 420L640 390Z',c,w);path('M640 300Q590 300 590 345Q590 390 640 390',c,w);
      g.beginPath();g.ellipse(1300,420,270,110,0,0,TAU);pen(c,w);g.beginPath();g.ellipse(1300,420,180,72,0,0,TAU);pen(c,w);g.beginPath();g.ellipse(1300,420,90,36,0,0,TAU);pen(c,w);for(let i=0;i<8;i++){const a=i/8*TAU;line(1300,420,1300+cos(a)*270,420+sin(a)*110,c,4)}line(1300,420,1300,640,c,w);
      path('M660 560H1000V640H1080V720H1000V800H660Z',c,w);line(720,560,720,800,c,5);line(780,560,780,800,c,5);path('M1200 740A90 90 0 1 0 1380 740A90 90 0 1 0 1200 740M1380 740H1560',c,w)});
    // tay thò lấy, xuyên qua như không
    if(h>-.6){const q=clamp((h+.6)/.8),n=h>0?.5+.5*sin(h*7):0;g.save();fade(.93);gang(lerp(2100,1400,outCubic(q))+40*n,lerp(1300,640,outCubic(q)),1.75,-.5,{kieu:n>.5?'nem':'xoe'});g.restore();if(h>0)for(let i=0;i<8;i++){const u=frac(h*1.2+i/8),a=i/8*TAU;g.save();fade(1-u);line(1300+cos(a)*(150+140*u),430+sin(a)*(90+90*u),1300+cos(a)*(190+150*u),430+sin(a)*(115+95*u),'#8fe6f0',8);g.restore()}}done()}
  if(m>0){g.save();fade(m);khungDay();bg('#0a2f40','#0f4a5a','#082430');camera(960,540,1.05+.06*s.p);glow(960,560,700,'#1f8a9a',.35);// cái ví mở toang, một con ngài bay ra
    const X=960,Y=690;softShadow(X,Y+230,460,44,.5);path(`M${X-400} ${Y-60}Q${X} ${Y-190} ${X+400} ${Y-60}L${X+360} ${Y+40}H${X-360}Z`,'#3a1c14');path(`M${X-420} ${Y-40}Q${X} ${Y+70} ${X+420} ${Y-40}L${X+380} ${Y+200}Q${X} ${Y+260} ${X-380} ${Y+200}Z`,'#9a5a34');path(`M${X+60} ${Y+12}Q${X+260} ${Y} ${X+420} ${Y-40}L${X+380} ${Y+200}Q${X+240} ${Y+232} ${X+60} ${Y+236}Z`,'#7a4226');netDut((c,w)=>{curve(X-370,Y-6,X,Y+96,X+370,Y-6,'#e0b07a',5)});gang(X-520,Y+60,1.3,.75,{lat:-1});gang(X+520,Y+60,1.3,-.75);
    const q=max(0,s.hit('neither does')),bx=X+230*sin(q*2.2),by=Y-90-150*q+30*sin(q*9),v=abs(sin(q*22));at(bx,by,.3*sin(q*3),1.25);for(const d of[-1,1]){at(0,0,0,d*lerp(.35,1,v),1);path('M0 0C30-90 130-100 140-40C146 0 80 30 0 10Z','#d9c8a4');path('M0 8C40 20 100 30 96 70C80 100 20 60 0 20Z','#b8a07a');dot(90,-46,15,'#8a6a4a');done()}oval(0,14,15,42,'#7a5a3c');eyes(0,-22,9,{gap:2.3,look:[0,.6]});line(-5,-34,-26,-62,'#7a5a3c',4);line(5,-34,26,-62,'#7a5a3c',4);done();for(let i=0;i<12;i++){const u=frac(q*.4+i/12);g.save();fade(.6*sin(u*PI));dot(X+300*(rand(i)-.5)*2,Y-40-u*380,5,'#ffe9b8');g.restore()}done();g.restore()}vignette(.34,'#020c18')},
'cai-o'(s){const h=s.hit('opens'),k=outBack(clamp((h+.1)/1.1)),r=s.on('from Venus',1.2,.5,inOut),w=s.on('as wide as',1.0,.2,inOut);
  // rất rộng: nắng trái, tấm che giữa, Sao Kim phải
  const toi=clamp((h-.5)/1.6);if(r<1||true){troiVu({seed:281,c:['#0a0820','#221848','#3a2458'],neb:['#6a3a8a','#c96a3a','#2a3a8a']});const z=lerp(lerp(1.0,1.0,k),1,r);
    const CX=lerp(960,640,r),CY=540,R=lerp(560,250,r)*lerp(1,1.5,w)*1,cx=lerp(CX,800,w);camera(960,540,1.02);
    // dải nắng tới tấm che
    sun(lerp(-520,-420,r),540,lerp(620,520,r),{halo:1.9});for(let i=0;i<18;i++){const y=540+(i-8.5)*62,q=frac(s.t*.7+rand(i)),xm=cx-20,chan=abs(y-540)<R*k*.98,x1=chan?xm:2200;g.save();fade(.5);const x=lerp(120,2200,q);if(x<x1)line(x,y,min(x+130,x1),y,'#ffe9a0',10);g.restore()}
    // Sao Kim và bóng nón
    const VX=1610,VY=540,VR=lerp(120,130,r);if(r>0){g.save();fade(r);const a=clamp(k)*r;poly([[cx,540-R*.98*a],[VX+500,540-VR*1.05],[VX+500,540+VR*1.05],[cx,540+R*.98*a]],'#0a0820aa');kim(VX,VY,VR,{c:phaDa(DA_SOT,DA_TIM,toi),look:[-1,0],mat:toi>.4?'to':'met',ho:1-toi,quang:.5*(1-toi)});g.restore();
      line(cx,960,VX,960,'#d9c8f4',6);for(const x of[cx,VX])line(x,938,x,982,'#d9c8f4',6);tag((cx+VX)/2,960,'1,000,000 km',{p:clamp(r*2-1),size:66,b:'#6a48a4'})}
    // tấm che: lúc chưa bung là bó nan gập
    if(k<.12){at(CX,CY,-.3+.03*sin(s.t*9));for(let i=-4;i<=4;i++)poly([[i*16-12,-330],[i*16+12,-330],[i*7+7,260],[i*7-7,260]],i%2?'#d9e6ea':'#aebfca');box(-64,-60,128,34,K.do,8);line(0,260,0,430,'#5d7472',26);done()}
    else oChe(cx,CY,R,k,{bep:lerp(1,lerp(.96,.3,0),0)*lerp(.92,1,w)*1,rot:0,mat:0});
    if(h>-.1&&h<.8)for(let i=0;i<16;i++){const a=i/16*TAU,d=lerp(200,900,outCubic(h/.8));g.save();fade(1-h/.8);line(cx+cos(a)*d,CY+sin(a)*d,cx+cos(a)*(d+110),CY+sin(a)*(d+110),'#ffffff',12);g.restore()}
    // hai Trái Đất lăn vào đặt vừa khít bề ngang
    if(w>0){const e=R*.5;for(const[d,i]of[[-1,0],[1,1]]){const q=outBack(clamp(w*1.4-i*.3));emGai(cx,lerp(d<0?-400:1500,CY+d*e,q),e*.97,{look:[.6,-d*.3],smile:.8})}}
    done()}vignette(.3,'#06041a')},
'toi-dan'(s){const q=clamp((s.t+.2)/(s.at('goes out')+.5)),d=s.on('Heat keeps',.8,.2,inOut),m=s.on('The red line',.8,.35,inOut),c=s.hit('moves down');const L=pha(DAT.dem,DAT.tim,.72+.28*s.p);
  const t=lerp(460,300,clamp((c+.6)/2.2));
  if(m<1){camera(960,540-10*s.p,1.05);matDat(DAT.ngay,{y:580,seed:291});// mép bóng quét ngang trời đất
    const xb=lerp(2500,-700,inOut(q));g.save();g.beginPath();poly2([[xb,-600],[4000,-600],[4000,1700],[xb+500,1700]]);g.clip();matDat(L,{y:580,seed:291,sang:.5*(1-s.p)});if(q>.7)stars({seed:293,n:0});g.restore();if(q<1){g.save();fade(.6);poly([[xb-70,-600],[xb+40,-600],[xb+540,1700],[xb+430,1700]],'#ffb06a');g.restore()}
    // hơi nóng thoát lên trời
    if(d>0)for(let i=0;i<16;i++){const u=frac(s.t*.26+i/16),x=60+i*122+30*sin(u*8+i);g.save();fade(d*sin(u*PI)*.85);const y=lerp(960,-60,u);g.beginPath();g.moveTo(x,y);for(let j=1;j<7;j++)g.lineTo(x+18*sin(j*1.1+s.t*4+i),y+j*24);pen(mix('#ff7a3a','#c96ad0',u),13);g.restore()}
    venera(430,770,.92,{look:q<1?[.6*cos(q*PI),-.9]:[.3,-1],nong:.3*(1-q),mat:1});softShadow(1300,985,120,22,.5);nhietKe(1300,640,.62,.06,{t:460,vdo:.6*(1-q)});poly([[1190,1010],[1220,930],[1290,900],[1390,920],[1430,1010]],dark(mix(DAT.ngay.da,L.da,q),.25));daGan(q>.5?L:DAT.ngay,{seed:3,y:1090});done()}
  if(m>0){g.save();fade(m);khungDay();bg('#1c1038','#4a2860','#8a4a6a');for(let i=0;i<6;i++){g.save();fade(.3);box(((i*470+s.t*20)%2600)-500,120+i*160,900,40,'#c98ab0',20);g.restore()}nuiKhien(1500,1000,1500,420,'#2c1a42');camera(lerp(120,150,s.p),nkY(380)+30,1.45,-.04);const X=0;nhietKe(X,0,1,0,{t,so:'mo',vdo:.35});const Y=nkY(t);glow(X-10,Y,170,'#ff8a8a',.5);for(let i=0;i<4;i++){const u=frac(s.t*.8+i/4);g.save();fade(sin(u*PI)*clamp(c+.6));arrow(X-190,Y-120+u*150,X-190,Y-30+u*150,'#b8e6f4',16);g.restore()}tag(X+390,Y+0,`${round(t)}°C`,{p:clamp(m*2-1),size:92,b:'#6a48a4'});done();g.restore()}vignette(.32,'#0a0418')},
'hai-tram-nam'(s){const g1=clamp((s.t-s.at('about two hundred'))/(s.at('grows old')+.9-s.at('about two hundred'))),n=s.on('Someone else',1.3,.1,inOut),h=s.hit('picks up'),lang=clamp((h-.9)/1.2);
  // trong khoang, một ô cửa lớn, Sao Kim tối dần ngoài kia; màu tím than, rất ít chuyển động
  bg('#1c1636','#2a2048','#171030');const zz=seg(s.t,.2,3.4,inOut);camera(lerp(1190,960,zz),lerp(440,540,zz),lerp(2.3,1.04,zz)+.03*s.p);const CX=1180,CY=420;dot(CX,CY,388,'#4a3f6a');dot(CX,CY,360,'#0a0820');clip(()=>g.arc(CX,CY,344,0,TAU),()=>{bg('#0a0820','#1a1440','#2a1f50');stars({seed:301,dx:s.t*14});kim(CX+30,CY+40,210,{c:phaDa(DA_SOT,DA_TIM,.45+.55*s.p),look:[-.5,.4],mat:s.p>.6?'ngu':'met',quang:.25*(1-s.p),mk:.9})});ring(CX,CY,366,'#6a5c90',26);for(let i=0;i<12;i++){const a=i/12*TAU;dot(CX+cos(a)*366,CY+sin(a)*366,9,'#8f80b4')}
  // hàng ảnh các đời bác sĩ
  for(let i=0;i<5;i++){const u=clamp(g1*5.4-i);if(u<=0)continue;const x=130+i*150,y=150+8*sin(i*2);line(x,-40,x,y-70,'#6a5c90',4);at(x,y,.03*sin(i*3),outBack(u));box(-58,-72,116,144,'#c9a45a',8);box(-48,-62,96,124,['#d9c8a4','#c8d0c0','#b8c8d4','#c0b8d8','#d4c0c8'][i],4);clip(()=>g.rect(-48,-62,96,124),()=>{at(0,10,0,.74);oval(0,108,72,60,'#f7fbf6');const sk=['#a8653f','#e8b48a','#7a4433','#f2c8a0','#8f5a3c'][i],hr=['#2a1a2e','#6a3a24','#1c1420','#c98a3a','#3a2430'][i];oval(0,-8,48,52,i===1||i===3?hr:sk);oval(0,4,42,47,sk);path('M-46-10Q0-46 46-10L44-34Q0-66-44-34Z',i===0?'#17b3a3':hr);dot(-15,4,5,'#1c1430');dot(15,4,5,'#1c1430');curve(-10,24,0,30,10,24,'#1c1430',3);done()});done()}
  // bàn, đèn nhỏ
  box(-200,900,2400,300,'#3a2c58');box(-200,900,2400,16,'#5a4a80');at(1700,900);box(-40,-14,80,14,'#8f80b4',6);line(0,-10,-40,-150,'#8f80b4',10);path('M-110-130L-60-210L10-160Z','#c9a45a');done();glow(1600,830,260,'#ffd98a',.32);
  // bác sĩ già đi: ngồi nghiêng về cửa sổ, tay buông bệnh án
  at(420,640,0,2.35);oval(0,150,120,88,'#e4ecea');path('M-24 70L0 104L24 70Z','#17b3a3');at(0,10+10*g1,.02*sin(s.t*.8)+.1*g1,1);mauBS(0,{gia:g1,look:[lerp(.8,n>.3?.7:.6,n),lerp(-.4,.5,n)],mood:.3+.3*g1,open:0});if(g1>.3){for(const[u,v,r]of[[-46,8,12],[46,8,12],[-42,26,10],[42,26,10]])dot(u,v,r*clamp(g1*2-.6),'#f0eef4')}done();done();
  const nb=clamp((n-.45)/.55),bx=lerp(880,1230,nb),by=lerp(800,730,nb);benhAn(bx,by,.62,lerp(-.12,.1,nb),{sot:.55});
  // tay già thả ra, tay trẻ nhận
  gang(lerp(690,600,nb),lerp(880,960,nb),.86,.55,{lat:-1,c:mix(K.xanh,'#8fa8b8',g1),kieu:nb>.12?'xoe':'cam'});if(n>0)gang(lerp(2150,bx+220,outCubic(clamp(n/.45))),lerp(1000,by+120,clamp(n/.45)),.95,-.72,{c:'#f27a9a',tay:'#f7f0f4'});done();dim(.16*lang,'#0a0418');vignette(.42,'#0a0418')},
'giot-dau'(s){const h=s.hit('a drop lands'),m=s.on('It is raining',1.4,.1,inOut),c=s.on("It isn't water",.8,.2,inOut),P0=pha(DAT.tim,DAT.lam,.35+.5*s.p);
  const [sx,sy]=shake(h>0&&h<.25?6:0);camera(960+sx+20*sin(s.t*.6),540+sy,1.05);matDat(P0,{y:600,seed:311,nui:true});hangMay(60,mix('#4a3a6a','#3a5a80',s.p),{r:150,n:9,seed:313,up:-1,base:H+900,dx:s.t*30});hangMay(-30,mix('#6a548a','#5a80a4',s.p),{r:150,n:9,seed:315,up:-1,base:H+900,dx:s.t*50});
  if(m>0)for(let i=0;i<120*m;i++){const q=frac(rand(i)+s.t*(1.1+.5*rand(i*3))),z=.4+rand(i*5),x=rand(i*7)*2200-140-q*70;g.save();fade(.35+.5*rand(i*2));line(x,q*1250-120,x-6*z,q*1250-120+66*z,i%4?'#d4f0fa':'#ffffff',4*z+1);g.restore();if(i%3===0&&q>.8){const u=(q-.8)*5;ring(x,700+330*rand(i*9),30*u,'#d4f0faaa',3,PI,TAU)}}
  // vũng CO₂ đọng giữa phiến đá
  for(let i=0;i<5;i++){const w=m*(120+80*rand(i))*clamp(s.p*1.6);oval(300+i*340,790+60*(i%2)+50*rand(i),w,w*.16,'#a8dcee');oval(290+i*340,786+60*(i%2)+50*rand(i),w*.7,w*.07,'#e4f8ff')}done();
  // giọt trên mặt kính và CO₂ bên trong
  if(h>-.25){const f=clamp((h+.25)/.25),X=1080,Y=h<0?lerp(-200,430,f*f):430+min(70,h*8),sq=h<0?1:1+.5*exp(-h*5)*cos(h*18),R=lerp(h<0?70:120,300,c);if(h>=0){for(let i=0;i<11;i++){const a=i/11*TAU,d=(150+110*rand(i))*outCubic(h/.35);dot(X+cos(a)*d,Y+sin(a)*d+10*min(h,6)*rand(i),18*rand(i*3)+7,'#d4f0facc')}}
    g.save();g.translate(X,Y);g.scale(sq,1/sq);oval(8,14,R*1.02,R*.97,'#0a163088');oval(0,0,R,R*.95,'#a8dceecc');clip(()=>g.ellipse(0,0,R*.96,R*.91,0,0,TAU),()=>{oval(-R*.1,-R*.16,R*.95,R*.8,'#d4f0fa');oval(R*.2,R*.55,R*.9,R*.5,'#7fbcd8');if(c>0){g.save();fade(c);for(let i=0;i<5;i++)co2([-90,80,-20,110,-130][i]+10*sin(s.t*2+i),[-90,-40,40,110,90][i]+9*cos(s.t*1.6+i),32,.4*sin(s.t+i*2)+i,{look:[0,-.2]});g.restore()}});oval(-R*.42,-R*.5,R*.24,R*.13,'#ffffff',-.6);g.restore()}
  for(let i=0;i<10;i++){const t0=s.at('It is raining')+i*.5,q=s.t-t0;if(q>0&&i!==4){const X=180+rand(i+4)*1560,Y=170+rand(i*3+4)*640+30*q;oval(X,Y,26+22*rand(i),30+26*rand(i),'#d4f0faaa');oval(X-9,Y-12,8,5,'#ffffff',-.6)}}
  // vành mũ kính
  g.beginPath();g.rect(-20,-20,W+40,H+40);g.ellipse(960,520,1010,600,0,0,TAU,true);fill('#e8eef0');g.beginPath();g.ellipse(960,520,1010,600,0,0,TAU);pen('#7d8ea0',34);g.beginPath();g.ellipse(960,520,985,578,0,0,TAU);pen('#24344a',14);g.save();fade(.16);path('M170 330Q430 60 860 40Q520 170 330 480Z','#ffffff');g.restore();tag(330,900,'31°C',{p:s.on('thirty one',.4,.1),size:84,b:'#3a5aa4'});vignette(.2,'#060a20')},
'bien-khi'(s){const l=clamp((s.t+.3)/(s.at('one sea')+.8)),k=s.on('about eight hundred',1.0,.6,inOut),b=s.on('You are sailing',1.4,.4,inOut);
  if(k<1){// từ trên xuống: hố va chạm đầy dần, nối thành biển
    const P=['#3a3a68','#2f3058','#4a4a7a'];bg(P[0]);camera(960,540,lerp(1.5,1.02,outCubic(l)),.06*l);for(let i=0;i<46;i++)blob(rand(i)*2300-190,rand(i*3)*1400-160,80+130*rand(i*7),i%2?P[1]:P[2],{seed:i,t:0});const H0=[[620,430,190],[1130,330,150],[960,720,230],[1480,640,200],[330,770,150],[1660,250,130],[250,240,120],[1280,960,140]];
    const nuoc=(e,c)=>{H0.forEach(([x,y,r],i)=>{const u=clamp(l*1.9-i*.07);if(u>0)blob(x,y,(r*.82*min(1,u*1.3)+max(0,l-.45)*760)*1+e,c,{seed:i+3,amp:.05,sp:.15,n:14})})};H0.forEach(([x,y,r],i)=>{dot(x,y,r*1.16,'#5f5f92');dot(x+8,y+10,r,'#20204a')});nuoc(16,'#8fc4e0');nuoc(0,'#3f78b0');nuoc(-34,'#2f60a0');
    H0.slice(0,6).forEach(([x,y,r],i)=>{const u=clamp(l*1.9-i*.07-.5);if(u>0){oval(x-r*.25,y-r*.3,r*.3*u,r*.09*u,'#d4f0fa99',-.5)}});for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*1.3);ring(rand(i*3+floor(s.t*1.3+rand(i)))*1920,rand(i*5)*1080,34*q,`#d4f0fa`,3*(1-q))}hangMay(-40,'#5a6a98',{r:120,n:9,seed:321,up:-1,base:H+900,dx:s.t*60});done()}
  if(k>0){// mặt cắt: biển sâu 800 m, tháp cao nhất thế giới đứng dưới đáy chỉ vừa ló ngọn
    g.save();g.beginPath();g.rect(0,H*(1-k),W,H*k);g.clip();const len=b;camera(lerp(960,1180,len),lerp(560,300,len),lerp(1,2.15,len));bg('#0a1230','#1f3a70','#6a90c0');stars({seed:325,n:130});nuiKhien(300,300,900,110,'#24406a');nuiKhien(1680,300,700,80,'#1f3860');const Y=270;
    g.beginPath();g.moveTo(-500,1700);for(let x=-500;x<=2500;x+=30)g.lineTo(x,Y+8*sin(x*.013+s.t*1.6)+4*sin(x*.037-s.t*1.1));g.lineTo(2500,1700);g.closePath();g.fillStyle=vgrad(Y,1080,'#5aa0d0','#2f68a8','#173a70','#0c1f48');g.fill();g.save();g.clip();for(let i=0;i<7;i++){g.save();fade(.1);poly([[i*330-100,Y],[i*330+20,Y],[i*330-130,1100],[i*330-360,1100]],'#d4f0fa');g.restore()}g.restore();
    phienDa(985,DAT.lam,{seed:327,rows:2,far:60});thap(520,1010,770,'#a8bcd4');venera(860,960,.3,{look:[.2,-1]});for(let i=0;i<10;i++){const q=frac(s.t*.1+i/10);co2(640+rand(i*3)*1240,lerp(980,320,frac(q+rand(i*7))),18+8*rand(i),s.t*.5+i,{mat:i%3===0})}
    line(300,Y+10,300,1000,'#e8f6ff',7);for(const y of[Y+10,1000])line(272,y,328,y,'#e8f6ff',7);if(b<.08)tag(235,640,'800 m',{p:s.on('eight hundred meters',.45,.1)*clamp(1-b*14),size:80,b:'#3a5aa4',r:0});
    // thuyền: bạn và con đom đóm chèo
    const bx=1180+20*sin(s.t*.6),by=Y-2+6*sin(s.t*1.6+2);at(bx,by,.035*sin(s.t*1.3),.62);folk(0,-60,-8,1.0,{pose:'sit',look:[.5,-.5],rh:[66,-60+14*sin(s.t*3)],lh:[40,-50+14*sin(s.t*3)],open:.2});line(-10,-86+14*sin(s.t*3),150,60,'#c98a4a',11);oval(158,68,17,40,'#e0a86a',-.8);dom(100,-84,.62,{dir:1,look:[.5,-.7],glow:1,fly:.3,rh:[60,-70]});path('M-210-30H210Q180 46 120 52H-120Q-180 46-210-30Z','#c9584a');path('M-210-30H210L204-8H-204Z','#f0846a');done();for(let i=0;i<4;i++){const q=frac(s.t*.4+i/4);g.save();fade(.6*(1-q));curve(bx-120-140*q,Y+12,bx-160-150*q,Y+20,bx-200-160*q,Y+13,'#ffffff',4);g.restore()}done();g.restore()}vignette(.28,'#040a20')},
'dong-cung'(s){const q=clamp((s.t+.15)/(s.at('turns hard')+.8)),w=s.on('The crushing air',1.0,.35,inOut),c=s.on('The fever is gone',.9,.25,inOut);
  if(w<1){// mặt biển đông lại theo vết nứt chạy về phía máy
    camera(960,540,1.04+.05*s.p);bg('#0b1c3c','#2c5a88','#a4d2e8');stars({seed:331,n:80});nuiKhien(480,430,1000,130,'#3a6288');nuiKhien(1560,430,900,170,'#325a80');bienLang(430,['#4a8ab8','#24507f'],{a:14*(1-q),v:1-q*.9});const Yb=lerp(430,1250,q);g.save();g.beginPath();g.moveTo(-100,425);g.lineTo(2020,425);for(let i=22;i>=0;i--)g.lineTo(-100+i*96,Yb+(i%2?-60:50)*(.4+rand(i))*clamp(q*3));g.closePath();fill('#ffffff');g.clip();g.fillStyle=vgrad(425,1100,'#b8e0f0','#e2f5fb','#c4e6f2');g.fillRect(-200,425,2400,900);
    for(let i=0;i<13;i++){let x=960+(i-6)*70,y=425;g.beginPath();g.moveTo(x,y);for(let j=1;j<9;j++){y+=22+j*17;x+=(i-6)*(10+j*7)+(rand(i*9+j)-.5)*90;g.lineTo(x,y)}pen('#6fb0d0',5+i%3*3)}for(let i=0;i<9;i++){const y=470+i*i*9;g.beginPath();for(let x=-100;x<=2020;x+=80)g.lineTo(x,y+(rand(i*7+x)-.5)*30);pen('#8fc4dc',3+i*.6)}for(let i=0;i<14;i++){const x=rand(i)*1900,y=480+rand(i*3)*560,r=10+(y-430)*.07;poly([[x-r,y+r*.4],[x,y-r*1.6],[x+r*.4,y+r*.5]],'#ffffff');poly([[x,y-r*1.6],[x+r*.4,y+r*.5],[x+r,y]],'#8fc4dc')}g.restore();
    for(let i=0;i<40;i++){const u=frac(rand(i)+s.t*.12);dot(rand(i*3)*1920+40*sin(u*6+i),u*1120-20,3+5*rand(i*7),'#ffffff')}for(let i=0;i<9;i++){const u=frac(s.t*1.3+i/9);if(q<1)dot(60+i*220,Yb-40-70*sin(u*PI),9*(1-u)+3,'#ffffff')}done()}
  if(w>0){// vách băng khô cao 650 m, người đi thám hiểm bé như hạt vừng dưới chân
    g.save();g.beginPath();g.rect(0,0,W*w,H);g.clip();const z=lerp(1,2.5,c);camera(lerp(960,745,c),lerp(540,835,c),z);bg('#0f2a4c','#4a86ac','#c8ecf6');stars({seed:335,n:60});const top=300;vachBang(-300,top,1560,720,{seed:4});poly([[1260,top],[1420,top+60],[1470,1020],[1260,1020]],'#4a8ab0');poly([[1260,top],[1420,top+60],[1424,top+110],[1260,top+44]],'#e8f8fd');g.beginPath();g.moveTo(-300,top+12);for(let x=-300;x<=1420;x+=60)g.lineTo(x,top-14-16*rand(x));g.lineTo(1420,top+60);g.lineTo(1260,top+12);g.closePath();fill('#ffffff');
    // ngọn tháp 828 m vẫn thò lên khỏi mặt băng
    thap(330,1020,905,'#7f9cc0');clip(()=>g.rect(-300,top+6,1560,720),()=>{g.save();fade(.55);g.fillStyle=vgrad(top,1020,'#c8ecf6','#6fb0d0');g.fillRect(230,top,200,730);g.restore()});
    box(-W,1010,3*W,500,'#dff2f8');box(-W,1010,3*W,16,'#ffffff');venera(745,934,.42,{look:[0,.3],nham:c>.2?2.6:1.2});g.save();fade(.35);box(560,770,370,240,'#a8dcee',20);g.restore();if(c>.4)for(let i=0;i<3;i++){const u=frac(s.t*.35+i/3);g.save();fade(sin(u*PI)*c);text(800+60*u,850-90*u,'z',24+18*u,{c:'#ffffff',qa:false,w:900});g.restore()}
    for(let i=0;i<5;i++){at(1540+i*46,1012,0,.1);folk(i,0,0,1,{pose:'walk',dir:-1,c:{top:['#ff7a4a','#ffc23a'][i%2]}});done()}
    if(c<.2){line(1560,top+10,1560,960,'#ffffff',8);for(const y of[top+10,960])line(1530,y,1590,y,'#ffffff',8);if(c<.07)tag(1700,620,'650 m',{p:s.on('six hundred and fifty',.45,.1)*clamp(1-c*16),size:92,b:'#2f6aa4',r:0})}
    done();if(c>0)tag(1530,250,'−57°C',{p:clamp(c*2-1),size:104,b:'#2f6aa4'});g.restore()}vignette(.24,'#06142c')},
'khong-ai-mung'(s){const n=s.on('Open the shade',.9,.2,inOut),k=s.on('climbs back',2.2,1.2),f=s.on('on the floor',.6,.2);
  // nhìn từ DƯỚI lớp băng lên: ba bác sĩ cúi xuống
  bg('#e4f6fc','#8fcbe2','#2f6a94');camera(960,540,1.05+.04*sin(s.t*.4));glow(960,300,900,'#ffffff',.7);
  if(n>0){g.save();fade(n);poly([[1150,-200],[1500,-200],[1290,1300],[650,1300]],'#ffe9a077');poly([[1230,-200],[1420,-200],[1090,1300],[800,1300]],'#fff3c0aa');g.restore()}
  g.save();fade(.86);[[0,430,250,2.3,.35],[1,1010,170,2.0,-.05],[2,1540,260,2.3,-.35]].forEach(([i,x,y,z,r])=>{softShadow(x,y+260,330,70,.22);khoang(i,x,y,z,{rot:r,look:[.1,.95],mood:.8,lua:0,lh:[-120,120],rh:[120,120],open:0})});g.restore();
  // mặt băng: nứt, bọt khí, sương
  g.save();fade(.38);bg('#bfe6f4','#a4d6ea','#5a9cc0');g.restore();for(let i=0;i<11;i++){let x=rand(i)*1920,y=-20;g.beginPath();g.moveTo(x,y);for(let j=0;j<8;j++){x+=(rand(i*8+j)-.5)*240;y+=110+70*rand(i*5+j);g.lineTo(x,y)}pen(i%2?'#ffffffaa':'#5a9cc088',5+i%3*3)}for(let i=0;i<60;i++){const r=5+20*rand(i*7);ring(rand(i*3)*1920,rand(i*5)*1080,r,'#ffffffaa',3)}
  // lớp băng nằm trên sàn có mặt; nắng vào thì bốc hơi trèo lên
  const Y=lerp(1180,890,f);blob(960,Y+240,980,'#d4eef8',{seed:3,amp:.03,sy:.36});blob(960,Y+270,940,'#f2fbff',{seed:3,amp:.03,sy:.34});eyes(960,Y,40,{gap:3.4,look:[0,k>0?-.9:.2],lid:lerp(.7,.1,k),lidc:'#b4dcec',mood:k>0?-.6:0,bc:'#5a8aa8'});mouth(960,Y+80,80,{smile:.8,open:.3*k,c:'#2a5a78'});
  if(k>0){for(let i=0;i<26;i++){const q=clamp(k*1.6-rand(i)*.7),x=960+(rand(i*3)-.5)*900;if(q>0){g.save();fade(.92);dot(x+60*sin(q*4+i),lerp(1000,-60+300*rand(i*5),q),(60+90*rand(i*7))*sin(q*PI*.75+.2),mix('#ffffff','#ffd98a',q));g.restore()}}const q=clamp(k*1.3-.3);if(q>0){cloud(960,lerp(980,520,q),3.2*q,'#ffe3a0');eyes(960,lerp(980,520,q)-60*q,42*q,{gap:2.8,look:[0,-.8],mood:-.7,bc:'#a8641c'});mouth(960,lerp(980,520,q)+30*q,80*q,{smile:.9,open:.5,c:'#7a3a14'})}}
  done();vignette(.3,'#0a2a4a')},
'chon-bang'(s){const r=clamp((s.t+.35)/(s.at('and go home')+.6)),x=s.on('just holds up',.8,.2,inOut),v=s.hit('volcanoes');
  camera(lerp(900,960,x),lerp(560,540,x),lerp(1.2,1.03,x));bg('#1a3a60','#5a94b8','#d0eef8');stars({seed:341,n:40});nuiKhien(380,480,900,150,'#6fa4c4');nuiKhien(1600,480,1000,190,'#5f98bc');box(-W,470,3*W,900,'#e2f4fa');for(let i=0;i<9;i++)curve(-100,540+i*70,960,500+i*76+20*sin(i),2020,540+i*70,'#b8dcea',5);
  // tấm phủ xanh rêu trải như trải thảm
  const xr=lerp(200,1500,inOut(r)),ph=(q)=>v>-.2?95*exp(-(((q-480)/170)**2))*(.5+.5*sin(max(0,v+.2)*9))*clamp(v+.2):0;g.beginPath();g.moveTo(-300,640);for(let q=-300;q<=xr;q+=30)g.lineTo(q,640-ph(q)+5*sin(q*.03));g.lineTo(xr+170,1000);g.lineTo(-300,1000);g.closePath();fill('#5a8a5a');g.save();g.clip();for(let i=0;i<14;i++)line(-300+i*160,600,-190+i*172,1010,'#4a744a',10);for(let i=0;i<40;i++){const u=-200+rand(i)*1900,w=680+rand(i*3)*300;dot(u,w,10,'#e8d86a');dot(u+3,w-2,5,'#fff6c0')}g.restore();for(let i=0;i<(xr+470)/40;i++)line(-300+i*40,1000,-306+i*40,1030,'#e8d8a0',9);
  // cuộn thảm và bác sĩ đá đẩy
  if(r<1){at(xr+90,820,.42);box(-52,-210,104,430,'#4a744a',50);box(-52,-210,40,430,'#6fa46a',24);oval(0,-206,50,22,'#7ab07a');ring(0,-206,24,'#4a744a',6);done()}
  const bx=min(1700,xr+20)-(r<1?270:560);khoang(1,bx,lerp(560,470,r),1.45,{look:x>.4?[.9,-.1]:[.8,.6],rh:r<1?[150,90]:v>0?[100,-140]:[160,60],lh:r<1?[-60,130]:v>0?[-100,-140]:undefined,mood:v>0?.9:-.1,open:v>0?.7:.2});
  for(let i=0;i<6;i++){const u=clamp(r*6-i);if(u>0&&u<1)puff(xr+120,980,u*.8,{n:6,r:90,c:'#ffffff',seed:i})}
  // phim chụp: bên dưới có núi lửa
  if(x>0){const X=lerp(2500,1390,outBack(x)),Y=520;khoang(2,X+330,330,1.25,{look:[-.9,.3],lh:[-168,30],mood:-.3});at(X,Y,.05+.02*sin(s.t*2));box(-300,-250,620,540,'#0b1f3388',18);box(-310,-265,620,540,'#0a2036',18);box(-284,-240,568,490,'#123a5c',8);clip(()=>g.rect(-284,-240,568,490),()=>{const dap=.5+.5*sin(s.t*6);for(let i=0;i<4;i++)curve(-290,-90+i*40,0,-120+i*40,290,-90+i*40,'#8fd0ea55',6);path('M-60 250L-26-40Q0-80 26-40L60 250Z','#ff7a2a');path('M-24 250L-10 0Q0-30 10 0L24 250Z','#ffe07a');blob(0,200,150+16*dap,'#ff7a2a',{seed:3,sy:.5});blob(0,206,100+14*dap,'#ffd34a',{seed:5,sy:.5});path('M-280 40L-90-40L-34-60L-60 40Z','#8fd0ea88');path('M280 40L90-40L34-60L60 40Z','#8fd0ea88');eyes(0,190,17,{gap:3,look:[0,-.8],mood:-.6,bc:'#a8301f'})});gang(-300,240,.7,.5,{lat:-1});done()}
  if(v>-.1){glow(480,600,300*clamp(v+.1),'#ff7a2a',.7);for(let i=0;i<7;i++){const u=frac(v*.9+i/7);if(v>0)dot(480+(rand(i)-.5)*160,560-200*u,10*(1-u)+3,'#ffb04a')}}done();vignette(.26,'#0a2a4a')}
});

// ==== src/51-ca-mo-2.js
// ===== E2. Ném băng, tìm nước, làm ra ngày, một buổi sáng =====
KZ.enter({'ni-to':{type:'push',dir:'up',len:.55},'nguoi-hien':{type:'iris',x:960,y:540,len:.6},'trieu-sao-choi':{type:'push',dir:'up',len:.55},'guong-sang':{type:'iris',x:960,y:500,len:.6},'cong-so':{type:'wipe',dir:'left',len:.6},'sang-mai':{type:'iris',x:330,y:330,len:.8}});
const matNa=()=>{path('M-6-150Q24-172 58-148Q64-116 36-104Q4-104-6-150Z','#e9f4f4');path('M10-128Q32-140 52-128Q46-111 29-111Q13-111 10-128Z','#17a8c4');line(-50,-158,2,-146,'#5d7472',7);curve(6,-114,-46,-92,-50,-48,'#5d7472',9);box(-76,-84,32,66,'#e85a4a',14)};
// cặp phân tử nitơ có mặt
function n2(x,y,r,rot,o={}){const {look=[.2,.2]}=o;at(x,y,rot);line(-r*.8,0,r*.8,0,'#2f5aa0',r*.7);for(const d of[-1,1]){dot(d*r*.86+3,5,r,'#3a62a8');dot(d*r*.86,0,r*.98,'#6f9ae0');dot(d*r*.86-r*.3,-r*.34,r*.22,'#d4e4ff')}g.save();g.rotate(-rot*.7);eyes(0,-r*.06,r*.3,{gap:4.6,look,seed:x*.01});mouth(0,r*.34,r*.5,{smile:.7,c:'#1b2f60'});g.restore();done()}
// đường ray phóng: từ sống băng uốn lên trời. u 0..1
const RAY=u=>u<.5?[lerp(-160,1010,u*2),lerp(935,850,pow(u*2,2))]:quad([1010,850],[1500,790],[1990,60],(u-.5)*2);
KZ.film({
'qua-cau'(s){const l=clamp((s.t+.25)/(s.at('Rolled into one ball')+1.1)),z1=s.on('eight hundred',1.0,.75,inOut),w=s.on("That's a small world",1.1,.3,inOut);
  const VX=300,VY=1330,VR=1150,r=lerp(18,79,pow(l,.5)),A=lerp(-2.05,-.73,inOut(l)),B=[VX+cos(A)*(VR+r*.94),VY+sin(A)*(VR+r*.94)];
  troiVu({seed:351,c:['#050f26','#12305a','#2a5a86'],neb:['#2a5a9a','#5a4a9a','#1a6a8a']});const z=lerp(lerp(1,3.4,z1),8.2,w);camera(lerp(960,lerp(B[0],B[0]-6,w),z1),lerp(540,lerp(B[1],B[1]-92,w),z1),z*(1+.05*z1*max(0,s.hit('eight hundred'))),.05*z1*(1-w)*s.hit('eight hundred')*.6);
  // hành tinh khoác băng, chỗ quả cầu lăn qua thì trơ đất tím nâu
  sphere(VX,VY,VR,'#cfeaf4',{ang:-1.4,sh:'#7fb0cc',li:'#ffffff',rim:'#ffffff',draw:R=>{for(let i=0;i<50;i++){const a=-PI*rand(i),d=R*(.5+.48*rand(i*3));blob(cos(a)*d,sin(a)*d,60+90*rand(i*7),i%2?'#e8f7fc':'#b4d8e8',{seed:i,t:0})}for(let i=0;i<16;i++){const a=-2.6+i*.14;curve(cos(a)*R*.7,sin(a)*R*.7,cos(a+.05)*R*.84,sin(a+.05)*R*.84,cos(a-.02)*R,sin(a-.02)*R,'#9ccadf',6)}
    const a0=-2.3;g.beginPath();g.moveTo(0,0);g.arc(0,0,R*1.02,a0,A);g.closePath();g.save();g.clip();dot(0,0,R*1.02,'#6a4658');for(let i=0;i<60;i++){const a=lerp(a0,-.6,rand(i)),d=R*(.5+.49*rand(i*3));blob(cos(a)*d,sin(a)*d,40+80*rand(i*7),['#7d5464','#553648','#8f6470'][i%3],{seed:i,t:0})}for(const a of[-1.85,-1.25]){at(cos(a)*R*.97,sin(a)*R*.97,a+PI/2);nuiKhien(0,0,220,34,'#8f6470',{sang:.5});done()}g.restore();line(0,0,cos(A)*R,sin(A)*R,'#ffffff',16)}});
  // vết cuộn dưới quả cầu
  if(z1<1){const [a,b]=[cos(A)*VR+VX,sin(A)*VR+VY];for(let i=0;i<9;i++){const q=frac(s.t*1.8+i/9);if(l<1){g.save();fade(1-q);dot(a+(rand(i)-.3)*110*q,b-70*q*rand(i*3),7*(1-q)+3,'#ffffff');g.restore()}}}
  quaTuyet(B[0],B[1],r,A*9+z1*s.t*.25,{look:w>0?[0,-.9]:l<1?[.6,.4]:[-.7,.3]});
  if(w>0){g.save();fade(clamp(w*3-1));const X=B[0]-8,Y=B[1]-r;at(X,Y+.8,0,.115);const cam=outBack(clamp((s.hit("That's a small world")-.55)/.5));at(70,8,.06);line(0,20,0,lerp(60,-250,cam),'#5d7f98',9);if(cam>.3){g.beginPath();g.moveTo(4,-245);for(let i=0;i<=8;i++)g.lineTo(4+i*17,-245+7*sin(i*.9-s.t*7));for(let i=8;i>=0;i--)g.lineTo(4+i*17,-160+7*sin(i*.9-s.t*7));g.closePath();fill('#ff7a4a')}done();folk(4,-20,16,1,{look:[.6,-.6],open:.4,rh:[70,-90],c:{top:'#e8f0f4',leg:'#c4d4de'},hat:()=>{g.save();fade(.35);oval(4,-168,80,76,'#d4f0fa');g.restore();g.beginPath();g.ellipse(4,-168,80,76,0,0,TAU);pen('#ffffff',8)}});done();g.restore()}
  done();if(z1>0&&w<.6){const p=z1*(1-w*2.2),R=79*3.4;if(p>.05){g.save();fade(p*2);line(960-R,880,960+R,880,'#ffffff',7);for(const d of[-1,1])line(960+d*R,856,960+d*R,904,'#ffffff',7);g.restore();tag(960,960,'830 km',{p:clamp(z1*1.6-.6)*clamp(1-w*5),size:84,b:'#2f6aa4'})}}vignette(.28,'#040c20')},
'kim-tu-thap'(s){const t0=s.at('throws'),v=s.on('throws',.7,.35,inOut),o=s.on("You'd be done",1.2,.3,inOut);
  if(v<1){// thước đo: đoàn người và lạc đà bé tí dưới chân khối băng
    camera(lerp(1120,960,s.p*3),540-14*s.t,1.04+.02*s.t);bg('#1a3a68','#5a94bc','#d8eef4');stars({seed:361,n:50,a:.6});glow(1500,330,420,'#fff6dc',.7);dot(1500,330,46,'#fffdf0');nuiKhien(260,790,900,120,'#7fb0cc');nuiKhien(1700,790,1000,150,'#74a6c6');box(-W,780,3*W,900,'#dff1f7');
    poly([[230,846],[930,120],[1090,890]],'#f2fbfe');poly([[930,120],[1090,890],[1500,812]],'#86bdd8');for(let i=1;i<26;i++){const k=i/26,y1=lerp(120,846,k),y2=lerp(120,890,k),y3=lerp(120,812,k),a=lerp(930,230,k),b=lerp(930,1090,k),c=lerp(930,1500,k);line(a,y1,b,y2,'#c2e2ee',3);line(b,y2,c,y3,'#6fa8c8',3);for(let j=0;j<i;j+=2){const q=(j+.5*(i%2))/i;line(lerp(a,b,q),lerp(y1,y2,q),lerp(a,b,q)-2,lerp(y1,y2,q)+26,'#d4ebf3',2)}}poly([[930,120],[960,265],[1036,250]],'#a4d2e6');poly([[930,120],[797,258],[960,265]],'#ffffff');spark(930,120,34+8*sin(s.t*5),'#ffffff',s.t);
    poly([[1090,890],[1500,812],[1900,860],[1380,930]],'#a8cfe2');for(let i=0;i<9;i++){const x=330+i*104+s.t*9,y=922+5*(i%2);at(x,y,0,.17);if(i%3===1){softShadow(0,4,90,14,.3);for(const d of[-44,-26,26,44])line(d,-70,d+10*sin(s.t*6+d),0,'#a8743f',11);oval(0,-96,72,38,'#c98f52');dot(-6,-136,26,'#c98f52');curve(60,-100,104,-96,104,-164,'#c98f52',20);oval(118,-170,28,15,'#c98f52')}else folk(i,0,0,1,{pose:'walk',look:[.4,-1],c:{top:['#ff7a4a','#ffc23a','#17a8c4'][i%3]}});done()}
    for(let i=0;i<6;i++)curve(-100,960+i*26,900,935+i*30,2020,970+i*26,'#b8d8e6',4);done()}
  if(v>0&&o<1){g.save();g.beginPath();g.rect(W*(1-v),0,W*v,H);g.clip();const n=max(0,s.t-s.at('day and night')+.4),ng=n>0?.5+.5*cos(n*4.2):1;// ngày đêm lướt qua
    bg(mix('#0a1230','#4a90c4',ng),mix('#1a2a58','#9accdf',ng),mix('#3a4a80','#ffe6c4',ng));stars({seed:363,a:1-ng});for(const d of[0,1]){const a=-PI/2+n*4.2+d*PI,X=760+cos(a)*980,Y=930+sin(a)*760;d?dot(X,Y,44,'#d9e6f4'):(glow(X,Y,210,'#ffe08a',.8),dot(X,Y,54,'#fff3c0'))}
    camera(960+8*sin(s.t*6)*0,540,1.02);nuiKhien(420,900,1300,190,mix('#24406a','#8fb8d0',ng));nuiKhien(1500,900,1100,140,mix('#1f3860','#7faac6',ng));box(-W,890,3*W,900,mix('#5a7fa8','#e8f6fa',ng));
    for(let i=0;i<13;i++){const u=.5+i/13*.48,[x,y]=RAY(u);line(x,y+20,x-10,960,mix('#1a2f55','#4a7898',ng),12);line(x,y+30,RAY(min(1,u+.037))[0],lerp(960,y,.4),mix('#1a2f55','#4a7898',ng),5)}
    for(const [dy,c,w]of[[22,'#24435f',26],[14,'#e8b04a',8],[0,'#9ab8cc',7]]){g.beginPath();for(let u=0;u<=1.001;u+=.025){const p=RAY(u);u?g.lineTo(p[0],p[1]+dy):g.moveTo(p[0],p[1]+dy)}pen(c,w)}
    // mỗi giây một khối: lúc đi qua máy thì vụt
    const dt=s.t-t0;for(let i=-2;i<=1;i++){const q=dt-floor(dt)+i;if(q<-.05||q>1.4||dt-q<-.6)continue;const u=pow(clamp(q/1.25),2.1);if(u>=1)continue;const [x,y]=RAY(u),[x2,y2]=RAY(min(1,u+.02)),a=atan2(y2-y,x2-x);for(let j=1;j<7;j++){const m=RAY(max(0,u-j*.022*(.3+u*2.4)));g.save();fade(.42-.055*j);kimTuThap(m[0],m[1]-62,1.0,a);g.restore()}glow(x,y-50,190,'#fff0b8',.6*u);kimTuThap(x,y-62,1.0,a,{mat:1})}
    const bat=frac(dt);if(dt>.9&&bat<.35){shock(1960,90,bat,{r:420,dur:.35,c:'#ffffff',w:26})}
    // hàng khối chờ và người vận hành bé bên ray làm thước
    box(-60,1040,860,40,'#24435f',14);box(-60,1040,860,10,'#e8b04a',5);for(let i=0;i<5;i++){const x=60+(i+inOut(clamp(frac(dt)*2.4)))*160;softShadow(x,1040,80,12,.4);poly([[x-78,1040],[x,934],[x+20,1040]],'#ffffff');poly([[x,934],[x+20,1040],[x+80,1024]],'#6fa8c8')}at(1120,1012,0,.32);folk(1,0,0,1,{rh:[90,-150+40*sin(s.t*TAU)],look:[.8,-1],open:.5,c:{top:'#ff7a4a'}});done();done();g.restore()}
  if(o>0){// nhìn từ quỹ đạo: chuỗi hạt kéo dài mãi ra ngoài
    g.save();fade(o);khungDay();troiVu({seed:365,dx:s.t*10,c:['#050d24','#0f2850','#234f7c'],neb:['#2a5a9a','#5a4a9a','#1a6a8a']});camera(960,540,lerp(1.25,1.02,o));kim(380,1010,560,{c:DA_BANG,look:[.8,-.8],mat:'lo',ph:s.t*.02,quang:.4});for(let i=36;i>=0;i--){const u=(i+frac(s.t-t0))/36,p=quad([700,610],[1050,260],[2030,140],pow(u,.8)),k=lerp(.5,.06,pow(u,.6));if(i>22)dot(p[0],p[1],k*34,'#dff4fb');else kimTuThap(p[0],p[1],k,u*5+i)}
    done();tag(1420,760,'2,500 years',{p:s.on('two thousand five hundred',.5,.1),size:92,b:'#2f6aa4'});g.restore()}vignette(.26,'#06122a')},
'hoa-don'(s){const e=s.on('Each throw costs',.8,.35,inOut),w=s.on("That's why this takes",.8,.25,inOut);
  if(e<1){// hóa đơn trượt ra khỏi máy in
    bg('#16406a','#2f7a9c','#8fc8d8');camera(960,540,1.05);for(let i=0;i<9;i++)box(-100,120*i,2200,3,'#ffffff18');const L=lerp(120,880,outCubic(clamp((s.t+.3)/1.7)));box(610,200,740,900,'#0a2a4055',10);path(`M620 210H1300V${210+L}${Array.from({length:17},(_,i)=>`L${1300-(i+.5)*40} ${210+L+22}L${1300-(i+1)*40} ${210+L}`).join('')}Z`,'#fffdf4');clip(()=>g.rect(620,210,680,L),()=>{for(let i=0;i<11;i++){const y=210+L-90-i*118;kimTuThap(740,y,.32,0);arrow(810,y,890,y,'#8fa8b8',8);for(let k=0;k<4;k++){const x=960+k*82;dot(x,y,19,'#f2a93a');for(let j=0;j<8;j++){const a=j/8*TAU+s.t*.4;line(x+cos(a)*25,y+sin(a)*25,x+cos(a)*34,y+sin(a)*34,'#f2a93a',5)}}line(650,y+58,1270,y+58,'#d9e4e6',3)}});
    box(500,60,920,190,'#24435f',34);box(500,60,920,150,'#4a7898',34);box(560,196,800,26,'#0a1c30',12);for(let i=0;i<4;i++)dot(600+i*50,120,13,['#ff7a4a','#ffd34a','#8fe6f0','#8fe6f0'][(i+floor(s.t*4))%4]);eyes(960,128,24,{gap:3.2,look:[0,.9]});gang(1530,760+20*sin(s.t*3),1.35,-.95,{kieu:'nem'});done()}
  if(e>0&&w<1){// cả vùng ngày của hành tinh dồn vào một cú ném
    g.save();fade(e);khungDay();const dt=max(0,s.hit('Each throw costs')-.3),q=frac(dt/1.25),hut=seg(q,.15,.55),xa=seg(q,.55,.72,outCubic),toi=hut*(1-seg(q,.8,1));troiVu({seed:371,c:['#050d24','#0f2850','#234f7c'],neb:['#2a5a9a','#c98a3a','#1a6a8a']});camera(960,540,1.04+.02*s.p);sun(-240,540,420,{halo:1.8});const VX=1060,VY=560,VR=330;
    for(let i=0;i<13;i++){const y=560+(i-6)*52,p=frac(s.t*.8+rand(i));g.save();fade(.6);line(lerp(150,700,p),y,lerp(150,700,p)+110,y,'#ffe9a0',12);g.restore()}
    kim(VX,VY,VR,{c:phaDa(DA_BANG,DA_TIM,toi*.9),look:[.3,-.9],mat:toi>.5?'lo':'to',quang:.4*(1-toi)});g.save();fade(.85*(1-toi));g.beginPath();g.arc(VX,VY,VR+16,PI*.58,PI*1.42);pen('#ffe08a',26);g.restore();
    // vành tấm thu ánh sáng
    for(let i=0;i<13;i++){const a=PI*.62+i/12*PI*.76,x=VX+cos(a)*(VR+70),y=VY+sin(a)*(VR+70);at(x,y,a+PI/2);box(-40,-12,80,24,'#2f6aa4',5);box(-36,-9,72,8,toi>.5?'#4a86b4':'#bfeaff',3);done();if(hut>0&&hut<1){const g0=[1190,150],k=hut;dot(lerp(x,g0[0],k),lerp(y,g0[1],k)-120*sin(k*PI),15,'#ffe08a')}}
    glow(1190,150,210*hut*(1-xa)+20,'#ffd34a',.95);dot(1190,150,34*hut*(1-xa),'#fffbe0');line(1160,200,1270,110,'#9ab8cc',26);if(xa>0&&q<.98){const m=quad([1190,150],[1500,20],[2050,-40],xa);for(let j=1;j<6;j++){const n=quad([1190,150],[1500,20],[2050,-40],max(0,xa-j*.06));g.save();fade(.4-.06*j);kimTuThap(n[0],n[1],.62,.4);g.restore()}kimTuThap(m[0],m[1],.62,.5,{mat:1})}else if(xa<=0)kimTuThap(1190,135,.62,.5);done();dim(.42*toi,'#050d24');g.restore()}
  if(w>0){// tờ hóa đơn trải tới chân trời
    g.save();fade(w);khungDay();camera(960,540-20*s.p,1.05);bg('#1c3f6c','#6aa2c2','#e4f1f2');stars({seed:373,n:40,a:.5});nuiKhien(500,520,1000,150,'#7fb0cc');nuiKhien(1550,520,1000,110,'#74a6c6');box(-W,510,3*W,900,'#e2f2f8');const E=y=>pow((y-505)/575,1.0);
    g.beginPath();const tr=[],ph=[];for(let i=0;i<=30;i++){const k=pow(i/30,2),y=508+k*640,x=1010+170*sin(i*.35)*(k*.8+.12),hw=6+300*k;tr.push([x-hw,y]);ph.unshift([x+hw,y])}poly([...tr.map(([a,b])=>[a+14,b+10]),...ph.map(([a,b])=>[a+14,b+10])],'#8fb8cc');poly([...tr,...ph],'#fffdf4');for(let i=0;i<13;i++){const k=pow(frac((i+s.t*.5)/13),2),j=sqrt(k)*30,y=508+k*640,x=1010+170*sin(j*.35)*(k*.8+.12),hw=6+300*k;for(let n=0;n<4;n++)oval(x+(n-1.5)*hw*.42,y,hw*.11,hw*.05+1,'#f2a93a');line(x-hw*.92,y+hw*.14,x+hw*.92,y+hw*.14,'#cfdde0',1+3*k)}
    at(430,985,0,1.7);folk(3,0,0,1,{look:[.9,-.4],lh:[-62,-176],rh:[70,-176],open:.6,mood:.7,c:{top:'#ff7a4a'},smile:-.2});done();done();g.restore()}vignette(.26,'#06122a')},
'ni-to'(s){const t=s.on('And thirst',.8,.3,inOut),v=s.on('puddle',.7,.35,inOut);const P0={...DAT.lam,sky:['#5a9cc4','#a4d2e4','#e8f4f0'],far:'#8a86a8',mid:'#7a7090',da:'#8a7a92',mep:'#463a58'};
  if(t<1){// so cột khí trên đầu: bên này một, bên kia hai
    const c=s.on('about twice',1.0,.2,outCubic),lg=s.on('over your head',1.0,.7,inOut);bg('#4a8cb8','#9accdf','#eaf4ee');clouds(4,{y0:120,y1:420,a:.35});camera(960,lerp(lerp(700,540,c),430,lg),lerp(lerp(1.45,1.06,c),.93,lg));phienDa(900,P0,{seed:381,rows:2,far:70});path('M-100 905Q300 880 760 908L700 1200H-100Z','#5fb46a');path('M-100 905Q300 880 760 908L752 926Q300 900-100 925Z','#8ad08a');for(let j=0;j<2;j++)for(let i=0;i<(j?14:7);i++){const x=(j?1290:480)+(i%2?66:-66)+10*sin(s.t*1.4+i*2+j),y=585-i*48+7*sin(s.t*1.9+i),k=outBack(clamp(c*3.4-i*.16+(i<4?1:0)));n2(x,y,30*k,.5*sin(s.t+i*1.7),{look:[j?-.5:.5,.8]})}
    at(480,905,0,1.12);folk(2,0,0,1,{look:[.7,-.5],rh:[80,-110]});done();at(1290,935,0,1.2);folk(4,0,0,1,{dir:-1,look:[.6,-.6],c:{top:'#ffc23a'},hat:matNa});done();done()}
  if(t>0&&v<1){// vắt cả bầu mây như vắt khăn
    g.save();fade(t);khungDay();camera(960,540,1.05);matDat(P0,{y:830,seed:383,nui:true});const x=.5+.5*sin(s.hit('And thirst')*4-1.2),q=clamp(s.hit('All the water')/1.0);g.save();g.translate(960,360);const T0=1-.34*x;for(let i=-6;i<=6;i++){const w=66-Math.abs(i)*1.5+26*sin(i*1.1+x*3),yy=22*sin(i*1.3+x*4);oval(i*78*(1.02-.08*x),yy,72,(w+46)*T0,i%2?'#ffffff':'#dcecf4',.35*x*(i%2?1:-1))}for(let i=-5;i<=5;i++)curve(i*78-30,-70*T0,i*78+30*x,0,i*78+40,74*T0,'#a4c8dc',7);eyes(0,-14,24,{gap:3.2,look:[.2,.9],mood:.9,lid:.2,lidc:'#dcecf4',bc:'#5a8aa8'});mouth(0,54,40,{smile:-.6,c:'#3a6a88'});g.restore();gang(360,390,1.25,1.25+.5*x,{lat:-1});gang(1560,390,1.25,-1.25-.5*x);
    for(let i=0;i<4;i++){const u=frac(s.t*.75+i/4);giotMoHoi(850+i*74,lerp(470,900,u*u),1.5*clamp(u*5),'#3f9fd4')}done();g.restore()}
  if(v>0){// ngang mặt đất: đế ủng trong vũng nước 3 cm
    g.save();g.beginPath();g.rect(0,H*(1-v),W,H*v);g.clip();camera(960,560,1.05+.05*s.p);bg('#7fb8d4','#cfe6ea','#f4ead8');nuiKhien(400,700,900,110,'#9a9ab8');nuiKhien(1560,700,1000,150,'#8f8cae');box(-W,690,3*W,900,'#6a5a78');for(let i=0;i<30;i++)blob(rand(i)*2200-140,740+330*rand(i*3),50+70*rand(i*5),i%2?'#7a6888':'#5a4a68',{seed:i,t:0,sy:.4});
    g.beginPath();g.moveTo(-100,800);for(let x=-100;x<=2020;x+=40)g.lineTo(x,800+3*sin(x*.02+s.t*3));g.lineTo(2020,880);g.lineTo(-100,880);g.closePath();fill('#5ab4dcdd');box(-W,878,3*W,400,'#4a3c58');for(let i=0;i<6;i++){const u=frac(s.t*.5+i/6);g.save();fade(1-u);g.beginPath();g.ellipse(900,806,120+520*u,8+14*u,0,0,TAU);pen('#ffffff',5);g.restore()}
    // hai chiếc ủng lớn
    const nh=max(0,s.hit('puddle')),h0=-60*max(0,sin(nh*5))*exp(-nh*1.1);for(const[x,y,d]of[[700,h0,1],[1080,0,1]]){at(x,872+y);path('M-120-700H90V-150Q190-130 230-80Q250-40 240-14H-120Z','#ffb52e');path('M30-700H90V-150Q190-130 230-80Q250-40 240-14H150Q150-120 30-160Z','#d98a22');box(-132,-26,384,28,'#5a3418',8);box(-128,-560,226,44,'#fff0c0',6);done()}for(let i=0;i<8;i++){const u=clamp(nh*1.4-.1);if(u>0&&u<1)dot(700+(i-3.5)*70*u*1.8,800-150*sin(u*PI)*(.5+.5*rand(i)),12*(1-u)+4,'#8fd4f0')}
    line(1530,802,1530,878,'#ffffff',9);for(const y of[802,878])line(1498,y,1562,y,'#ffffff',9);tag(1560,690,'3 cm',{p:s.on('three centimeters',.45,.1),size:100,b:'#2f7fae'});done();g.restore()}vignette(.2,'#0a1c30')},
'nguoi-hien'(s){const o=s.on('But there is an ocean',.9,.2,inOut),n=s.on('nobody has checked',.8,.0,inOut);
  if(o<1){const cua=s.on('Enceladus',1.0,.1,outCubic);bg('#0a1e2c','#134050','#2a6a70');nebula(['#1f7a7a','#c9a45a','#145060'],{seed:7,a:.45});stars({seed:391,c:['#fff','#f4e2b8','#bff0ea']});camera(lerp(1080,960,s.p*2),540,1.12-.06*s.p);
    // Sao Thổ và vành
    const SX=1640,SY=330,SR=380;const vanh=(a,b)=>{for(let i=0;i<8;i++){g.beginPath();g.ellipse(SX,SY,SR*(1.28+i*.115),SR*(.24+i*.0215),-.28,a,b);pen(i===4?'#0a1e2c00':['#e8d8b0','#c9b080','#f4e8c8','#b89a6a'][i%4],SR*.08)}};vanh(PI,TAU);sphere(SX,SY,SR,'#e8cf96',{ang:-2.3,sh:'#8a6a4a',li:'#fff0c8',rim:'#fff6dc',draw:R=>{for(let i=0;i<9;i++)box(-R,-R+i*R*.23,2*R,R*.1,['#d9b878','#f4e2b4','#c9a468'][i%3])}});vanh(0,PI);
    const X=610,Y=560,R=230;for(let i=0;i<6;i++){const a=PI/2+(i-2.5)*.16;for(let j=0;j<9;j++){const u=frac(s.t*.5+j/9+i*.13);g.save();fade(.6*(1-u));dot(X+cos(a)*(R+u*380),Y+sin(a)*(R+u*380),10+44*u,'#e4fbfb');g.restore()}}
    sphere(X,Y,R,'#f2fbfa',{ang:-2.3,sh:'#a8ccd0',li:'#ffffff',rim:'#ffffff',draw:R=>{for(let i=0;i<9;i++)curve(-R+i*50,-R,-R*.5+i*46+30*sin(i),0,-R*.8+i*52,R,'#c4e2e4',5);for(let i=0;i<4;i++)curve(-R*.6,R*(.62+i*.08),0,R*(.72+i*.08),R*.6,R*(.6+i*.08),'#4fb4bc',7)}});at(X,Y-16,0,2.2);const so=cua>.5;eyes(0,-6,15,{gap:3.3,look:[so?-.5:.3,so?-.8:.1],mood:so?.9:.2,bc:'#5a9aa0'});mouth(0,24,20,{smile:so?-.5:.6,open:so?.4:0,c:'#2a6a70'});oval(-46,16,13,8,'#f4a4a455');oval(46,16,13,8,'#f4a4a455');done();
    const gx=lerp(-400,300,cua),gy=lerp(-100,250,cua)+14*sin(s.t*14)*cua;at(gx+130,gy+20,.62);box(-20,-44,360,88,'#d9e6e6',8);for(let i=0;i<17;i++)poly([[-20+i*21,44],[1+i*21,44],[-9+i*21,66]],'#9ab4b8');box(-20,-44,360,18,'#ffffff',8);done();gang(gx,gy,1.45,2.2,{lat:-1});done()}
  if(o>0){// mặt cắt: vỏ băng, biển, bóng lạ
    g.save();fade(o);khungDay();camera(960,540+20*sin(s.t*.4),1.04+.05*s.p);bg('#2a8c98','#17606e','#0a3644');lightShafts({c:'#bff0ea',a:.1,n:5});
    const bx=lerp(-700,2500,clamp((s.hit('But there is an ocean')-.3)/6.4)),by=700+60*sin(s.t*.9);// bóng khổng lồ lướt qua sâu bên dưới
    g.save();fade(.95);at(bx,by,-.06+.04*sin(s.t*1.4),1.5);path('M-420 0C-300-150 60-170 300-60Q390-10 300 50C80 150-280 120-420 0Z','#062a36');const du=30*sin(s.t*2.6);path(`M-400 0Q-520 ${-60+du}-600 ${-120+du*2}Q-560 ${du}-610 ${110+du*2}Q-500 ${50+du}-400 0Z`,'#062a36');path(`M0 60Q-60 ${190+du}-150 ${230+du}Q-110 120-90 60Z`,'#04202a');eyes(236,-24,15,{gap:2.7,look:[.3,-.9],c:'#d8fff0'});for(let i=0;i<9;i++)dot(-260+i*52,20+22*sin(i*1.4),7,i%2?'#5fe0c8':'#8ff0d8');done();g.restore();
    bubbles(26,{c:'#bff0ea',a:.4});for(const[x,h]of[[240,150],[1610,190],[1300,110]]){path(`M${x-70} 1130L${x-30} ${1070-h}H${x+30}L${x+70} 1130Z`,'#0a2630');smoke(x,1070-h,{n:9,h:300,w:40,c:'#1a5a66',sp:.3})}
    // vỏ băng dày trên cao, có rãnh cưa
    g.beginPath();g.moveTo(-200,-200);g.lineTo(2120,-200);for(let x=2120;x>=-200;x-=70)g.lineTo(x,290+34*sin(x*.011)+16*sin(x*.031));g.closePath();fill('#dff6f6');for(let i=0;i<26;i++){const x=i*80-40;line(x,-20,x+30*sin(i),200+60*rand(i),'#b8dfe2',6)}g.beginPath();for(let x=-200;x<=2120;x+=70)g.lineTo(x,290+34*sin(x*.011)+16*sin(x*.031));pen('#8fd0d4',16);
    // khe cưa: găng và cưa khựng lại, rút lên
    const rut=n;poly([[900,-60],[1010,-60],[985,lerp(210,210,1)],[930,210]],'#5fb4bc');at(955,lerp(160,-190,rut)+8*sin(s.t*18)*(1-n),PI/2);box(-420,-40,480,80,'#c4d6d8',8);for(let i=0;i<20;i++)poly([[-400+i*22,40],[-379+i*22,40],[-389+i*22,60]],'#8fa8ac');done();
    dom(1330,430,0.001);done();g.restore()}vignette(.3,'#02141c')},
'trieu-sao-choi'(s){const m=s.on('A tenth of',.9,.3,inOut),d=s.on('One delivery',.9,.3,inOut);
  if(m<1){// từ mặt đất nhìn lên: sao chổi rạch trời, vỡ thành mưa
    const h=s.hit('Comets'),u=clamp((h+.5)/1.15),no=h-.65;const P0=pha(DAT.lam,DAT.tim,.25);const[sx,sy]=shake(no>0&&no<.5?14*(1-no*2):0);camera(960+sx,540+sy,1.05);matDat(P0,{y:760,seed:401});stars({seed:403,n:150});const p=quad([-200,60],[700,120],[1180,420],u*u);if(no<0)saoChoi(p[0],p[1],1.5+1.6*u,.36);else{glow(1180,420,900*exp(-no*1.5),'#dff6ff',1);shock(1180,420,no,{r:900,c:'#dff6ff',w:60});burst(1180,420,no,{n:30,r:620,c:['#ffffff','#bfeaff','#8fd4f0'],size:26,dur:1.1});for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*1.2),x=1180+(rand(i*3)-.5)*1900*clamp(no*1.6);g.save();fade(clamp(no*2));line(x,430+q*640,x-8,500+q*640,'#bfeaff',6);g.restore()}}venera(420,880,.62,{look:[.6,-1]});done()}
  if(m>0&&d<1){// hàng dài ngoài không gian, xếp số thứ tự
    g.save();fade(m);khungDay();troiVu({seed:405,dx:s.t*16,c:['#07102c','#142a5e','#2f4f8a'],neb:['#3a5ab4','#6a4a9a','#1f6a8a']});const zc=s.on('A tenth of',3.0,-.3,inOut);camera(lerp(1330,960,zc),lerp(420,540,zc),lerp(1.9,1.04,zc));const w10=s.on('each ten kilometers',.6,.2);for(let i=26;i>=0;i--){const q=(i-frac(s.t*.55)+.9)/26,k=1/(1+q*13),x=lerp(1680,470,pow(1-k,1.2)*1.02)+0*i,y=lerp(330,700,1-k)-160*sin((1-k)*PI)*.7;if(k>.9)continue;saoChoi(x,y,k*2.5,PI+.35-(1-k)*.5);if(k>.2){at(x,y,0,k*2.5);eyes(0,-4,8,{gap:2.7,look:[.5,.4],seed:i});done()}}
    for(let i=0;i<130;i++){const q=rand(i)*rand(i*3);oval(470+(rand(i*7)-.5)*300*q+q*200,700-q*260,2.4,2.4,'#dff6ff')}kim(1870,1010,420,{c:DA_TIM,look:[-.8,-.7],mat:'to',quang:.4});if(w10>0){g.save();fade(w10);// núi làm thước cho một sao chổi 10 km
      at(420,330,0,outBack(w10));blob(0,0,190,'#f0fbff',{seed:3,amp:.1,sp:.1});blob(26,30,150,'#b4d8e8',{seed:4,amp:.1,sp:.1});for(let i=0;i<9;i++)dot(-110+rand(i)*220,-90+rand(i*3)*190,10+16*rand(i*5),'#9cc4d8');line(-190,232,190,232,'#ffffff',7);for(const e of[-1,1])line(e*190,212,e*190,252,'#ffffff',7);done();g.restore();tag(420,650,'10 km',{p:w10*clamp(1-8*s.on('One delivery',.9,.55,inOut)),size:72,b:'#3a5aa4'})}done();g.restore()}
  if(d>0){// mỗi ngày một chuyến: hồ dâng thành biển
    g.save();g.translate(0,(1-d)*H);khungDay();const n=max(0,s.hit('One delivery')),ngay=n*1.5,fr=frac(ngay),dem=.5+.5*cos(ngay*TAU),len=clamp((n-.3)/3.6);camera(960,540,1.04);bg(mix('#0a1434','#4a86b8',dem),mix('#23386e','#a4c8dc',dem),mix('#5a5a90','#f4dcc8',dem));stars({seed:407,a:1-dem});const q=clamp(fr/.55);if(q<1)saoChoi(lerp(300,1080,q),lerp(-120,520,q*q),lerp(.7,1.0,q),.75);nuiKhien(1150,640,1100,240,mix('#33406e','#8f9cbc',dem));nuiKhien(300,640,900,150,mix('#2a3660','#7f8eb2',dem));if(fr>.55){const k=(fr-.55)/.45;g.save();fade(1-k);glow(1080,520,420*k+60,'#eafaff',.9);g.restore();for(let i=0;i<24;i++)line(800+i*26,540+k*110*rand(i),796+i*26,580+k*130*rand(i),'#dff6ff',5*(1-k)+.1)}
    phienDa(640,pha(DAT.lam,DAT.sang,dem*.6),{seed:409,rows:4});const Y=lerp(1000,690,len);bienLang(Y,[mix('#24508a','#5ab4d4',dem),mix('#122a5a','#2a78a4',dem)],{a:7});
    // cầu cảng và người ký nhận
    box(1370,Math.min(840,Y+40),620,34,'#7a5a4a');for(let i=0;i<4;i++)box(1420+i*150,Math.min(840,Y+40)+30,26,400,'#5a4238');at(1590,Math.min(840,Y+40),0,1.35);folk(1,0,0,1,{dir:-1,look:[.7,-.7],c:{top:'#ffc23a'},hat:matNa,lh:[30,-60],rh:[62,-70+16*sin(s.t*TAU*1.5)],hold:()=>{line(-14,-14,14,18,'#1b0b3a',6)}});at(-66,-126,-.1);box(-52,-36,92,116,'#8a5a3a',6);box(-44,-26,76,96,'#ffffff',4);for(let i=0;i<min(6,floor(ngay)+1);i++)line(-34,-10+i*14,20,-10+i*14,'#2f6aa4',5);done();done();done();
    tag(330,190,'3,000 years',{p:s.on('almost three thousand',.45,.1),size:76,b:'#3a5aa4'});g.restore()}vignette(.26,'#060e24')},
'mach-cham'(s){const n=s.on('six times',.9,.75,inOut);
  if(n<1){// nhìn từ dưới cực: ba khoang đẩy hành tinh như đẩy đu quay
    const day=clamp((s.hit('Spinning')+.2)/.6),truot=.5+.5*sin(s.t*5);troiVu({seed:411,c:['#07102c','#1a2a5e','#3a4a88'],neb:['#4a5ab4','#7a4a9a','#1f6a8a']});camera(960,540,lerp(1.3,1.04,seg(s.t,-.2,1.8,inOut)),.03*sin(s.t*.8));const X=960,Y=540,R=252,ph=s.t*.035;glow(X,Y,R*1.6,'#8fb4e0',.4);dot(X,Y,R*1.03,'#2a3a68');dot(X,Y,R,'#8a7a9c');g.save();g.translate(X,Y);g.rotate(ph);clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=0;i<24;i++){const q=rand(i+3)*TAU,d=R*sqrt(rand(i+9));blob(cos(q)*d,sin(q)*d,R*(.07+.12*rand(i)),['#5a9cc4','#4a86b4','#a898b4'][i%3],{seed:i,t:0})}for(let i=0;i<6;i++){const q=i/6*TAU;curve(cos(q)*R*.2,sin(q)*R*.2,cos(q+.3)*R*.6,sin(q+.3)*R*.6,cos(q+.1)*R,sin(q+.1)*R,'#ffffff55',14)}});
    // tay quay gắn vào hành tinh
    for(let i=0;i<3;i++){const a=i/3*TAU-.4;line(cos(a)*R*.94,sin(a)*R*.94,cos(a)*(R+150),sin(a)*(R+150),'#5d7f98',30);line(cos(a)*R*.94,sin(a)*R*.94,cos(a)*(R+150),sin(a)*(R+150),'#b8ccd8',14);dot(cos(a)*(R+150),sin(a)*(R+150),24,'#ff7a4a')}g.restore();at(X,Y,0,3);eyes(0,-6,13,{gap:3.2,lid:1.1,lidc:'#6a5a80',look:[0,.4],mood:.2,bc:'#3a2a50'});mouth(0,24,12,{smile:0,open:.25+.2*sin(s.t*1.5),c:'#3a2a50'});done();
    for(let i=0;i<3;i++){const a=i/3*TAU-.4+ph-.27-.06*day*truot,rr=R+128,x=X+cos(a)*rr,y=Y+sin(a)*rr;khoang(i,x,y,.92,{rot:a+PI/2+.12*sin(s.t*9+i)*day,look:[.8,-.2],mood:-.8,lua:.6+1.6*day,rh:[118,-10],lh:[112,40],open:.3*day});for(let j=0;j<4;j++){const u=frac(s.t*1.6+j/4+i*.3);g.save();fade((1-u)*day);const aa=a-.2-u*.35;dot(X+cos(aa)*rr,Y+sin(aa)*rr,12+26*u,'#dff0ff');g.restore()}}
    // sáu giọt mồ hôi
    for(let i=0;i<9;i++){const u=frac(s.t*.9+i/9),a=i*.7+s.t*.03;g.save();fade(day*(1-u));giotMoHoi(X+cos(a)*(R+230+160*u),Y+sin(a)*(R+230+160*u),1.2,'#bfeaff',a+PI/2);g.restore()}done()}
  if(n>0){// cán cân: một mũi tên quay nặng bằng sáu quả băng
    g.save();fade(n);khungDay();bg('#152a5e','#3a5a94','#a4b8d8');camera(960,540,1.04);stars({seed:413,n:60,a:.6});hangMay(960,'#e4eef8',{r:120,n:9,seed:3,dx:s.t*20});hangMay(1010,'#c4d6ec',{r:120,n:9,seed:7,dx:s.t*30});const h=s.hit('six times'),q=k=>outBack(clamp((h+.1-k*.17)/.35)),c=[0,1,2,3,4,5].reduce((a,k)=>a+q(k)/6,0),an=-.2*(1-c)+.012*sin(s.t*2);path('M880 1100L940 470H980L1040 1100Z','#2a3f74');at(960,480,an);box(-700,-18,1400,36,'#dbe6f0',18);box(-700,4,1400,14,'#93a8c4',8);dot(0,0,40,'#ff7a4a');for(const d of[-1,1]){at(d*600,0,-an);line(0,0,-190,250,'#c4d2e4',7);line(0,0,190,250,'#c4d2e4',7);path('M-240 250H240Q200 340 0 340Q-200 340-240 250Z','#5a7ab0');box(-240,250,480,18,'#dbe6f0',6);if(d<0){kim(0,120,124,{c:DA_TIM,ph:s.t*.8,mat:'to',look:[.8,0],quang:.2});g.save();g.translate(0,120);g.rotate(s.t*1.8);g.scale(1,1);for(const e of[0,PI]){g.save();g.rotate(e);ring(0,0,158,'#ffd34a',18,.2,2.5);at(cos(2.5)*158,sin(2.5)*158,2.5+PI/2);poly([[42,0],[-14,-32],[-14,32]],'#ffd34a');done();g.restore()}g.restore()}else for(let k=0;k<6;k++){const u=q(k);if(u<=0)continue;const[x,y]=[[-124,186],[0,190],[124,186],[-62,80],[62,80],[0,-26]][k];quaTuyet(x,lerp(y-620,y,u),62,k*2+u*2,{look:[-.8,-.1]})}done()}done();done();
    tag(1560,170,'×6',{p:clamp((h-.7)/.4),size:130,b:'#ff7a4a'});g.restore()}vignette(.26,'#060e24')},
'guong-sang'(s){const h=s.on('Hang mirrors',.9,.25,inOut),m=s.on('make a morning',.8,.3,inOut),c=s.on('and an evening',1.3,.2,inOut),k=s.on('Treat the day',.9,.2,inOut);
  if(h<1){// ngón tay chặn lại
    const l=s.hit('says the surgeon');troiVu({seed:421,c:['#0a0f2c','#26285e','#6a4a88'],neb:['#6a4ab4','#c96a8a','#2a4a8a']});camera(960,540,1.05);kim(1080,640,430,{c:DA_TIM,mat:'ngu',ph:s.t*.015,quang:.4});at(1080,948,0,.82+.06*max(0,sin(s.t*3.4)));path('M0 60C-90-10-70-90-30-90C-8-90 0-70 0-56C0-70 8-90 30-90C70-90 90-10 0 60Z','#ff7a8a');oval(-34,-56,14,9,'#ffd0d4',-.6);done();
    const w=.12*sin(s.t*8);gang(430,700,2.0,.22+w,{kieu:'chi'});for(let i=0;i<3;i++)for(const d of[-1,1])ring(350,250,90+i*46,'#ffffff88',8,d>0?-.4:PI-.4,d>0?.2:PI+.2);done()}
  if(h>0&&m<1){// gương trên quỹ đạo hắt một dải nắng sang phía đêm
    g.save();fade(h);khungDay();troiVu({seed:423,dx:s.t*20,c:['#0a0f2c','#26285e','#5a4a88'],neb:['#6a4ab4','#c96a8a','#2a4a8a']});camera(960,540,1.04);const q=s.hit('Hang mirrors');kim(1500,900,640,{c:DA_BIEN,face:0,ph:s.t*.02,quang:.3});g.save();g.beginPath();g.arc(1500,900,640,0,TAU);g.clip();dot(1700,1000,720,'#0a1a44cc');g.restore();const X=620,Y=330;glow(-60,300,420,'#ffe08a',.9);for(let i=0;i<9;i++){g.save();fade(.45);line(-60,300+i*2,X-130+60*rand(i),Y-120+i*30,'#fff0b0',9);g.restore()}
    const a=lerp(.0,.42,inOut(clamp((q-.1)/1.6))),tx=1180+300*sin(a*2),ty=560+150*a;g.save();fade(.8);poly([[X-60,Y-150],[X+110,Y+130],[tx+130,ty+230],[tx+330,ty-60]],'#ffe9a077');g.restore();oval(tx+220,ty+90,220,120,'#fff0b0aa',.5);at(X,Y,-.7+a*.6);g.beginPath();g.ellipse(0,0,90,230,0,0,TAU);fill('#5d7f98');g.beginPath();g.ellipse(-10,0,80,214,0,0,TAU);fill('#fff3c4');g.beginPath();g.ellipse(-22,-40,34,120,.1,0,TAU);fill('#ffffff');for(let i=-3;i<4;i++)line(-86,i*60,70,i*60,'#d9c48a',4);box(60,-30,120,60,'#93a8c4',8);done();for(const[x,y,z]of[[980,140,.4],[1330,110,.26]]){at(x,y,-.5);g.beginPath();g.ellipse(0,0,90*z,230*z,0,0,TAU);fill('#fff3c4');done()}done();g.restore()}
  if(m>0){// làng ven hồ: sáng rồi chiều
    g.save();fade(m);khungDay();const S=c,A=lerp(-2.75,-.4,clamp(s.hit('make a morning')/4.2+.06)),sx=960+cos(A)*830,sy=760+sin(A)*560,do_=clamp(1-m)+c*.85*(1-k*.3);bg(mix('#7fc0dc','#3a3a78',do_),mix('#ffd4c8','#c96a8a',do_),mix('#fff0dc','#ffb27a',do_));stars({seed:425,n:60,a:do_*.8});camera(960,540,1.04+.04*k);glow(sx,sy,330,'#fff3c0',.8);at(sx,sy,.3);g.beginPath();g.ellipse(0,0,40,56,0,0,TAU);fill('#fffbe6');for(let i=-1;i<2;i++)line(-38,i*24,38,i*24,'#f4d48a',4);done();
    nuiKhien(420,640,1000,190,mix('#9aa4c8','#5a4a80',do_));nuiKhien(1560,640,900,140,mix('#aab0d0','#6a5488',do_));bienLang(630,[mix('#a4d4e0','#9a6a90',do_),mix('#4f9cba','#3a3a70',do_)],{a:6});path('M-100 850Q500 760 1000 830Q1500 890 2040 800V1300H-100Z',mix('#8a7a92','#4a3a60',do_));path('M-100 850Q500 760 1000 830Q1500 890 2040 800V826Q1500 916 1000 856Q500 786-100 876Z',mix('#b4a4b8','#7a5a80',do_));
    for(const[x,y,z,cl]of[[300,820,1,'#f0f4f4'],[560,812,.8,'#ffd8b8'],[1500,866,1.1,'#dfe8f4'],[1760,850,.85,'#ffe4c4']]){at(x,y,0,z);path('M-130 10V-60A130 110 0 0 1 130-60V10Z',mix(cl,'#4a3a68',do_*.55));path('M20-168A130 110 0 0 1 130-60V10H60V-60A130 110 0 0 0 20-168Z',mix(dark(cl,.16),'#33265a',do_*.55));dot(-46,-62,30,do_>.4?'#ffd34a':'#8fd0e4');box(26,-66,50,76,do_>.4?'#ffb84a':'#5a7f98',22);if(do_>.4)glow(-46,-62,90,'#ffd34a',.6);done()}
    at(1010,930,0,1.7);folk(0,0,0,1,{look:[.6*cos(A)+.1,-.7],lh:do_<.4?[-80,-170]:[-54,-6],rh:do_<.4?[84,-176]:[70,-60],open:do_<.4?.3:.6,hat:matNa,c:{top:'#ffc23a'}});done();done();g.restore()}
  const yen=s.on('leave the planet alone',.9,.3,inOut);if(yen>0){g.save();g.beginPath();g.arc(960,540,1150*yen,0,TAU);g.clip();troiVu({seed:427,dx:s.t*14,c:['#0a0f2c','#26285e','#5a4a88'],neb:['#6a4ab4','#c96a8a','#2a4a8a']});camera(960,540,1.16-.08*s.p);kim(960,580,300,{c:DA_BIEN,mat:'ngu',ph:s.t*.01,quang:.5});for(let i=0;i<6;i++){const a=i/6*TAU+s.t*.12,x=960+cos(a)*560,y=560+sin(a)*330,l=atan2(580-y,960-x);g.save();fade(.28);poly([[x,y-40],[x,y+40],[960+cos(a+.35)*290,580+sin(a+.35)*290],[960+cos(a-.35)*290,580+sin(a-.35)*290]],'#ffe9a0');g.restore();at(x,y,l);g.beginPath();g.ellipse(0,0,24,64,0,0,TAU);fill('#5d7f98');g.beginPath();g.ellipse(5,0,20,58,0,0,TAU);fill('#fff3c4');done()}done();g.restore()}vignette(.24,'#0a0f2c')},
'cong-so'(s){const v=s.on('Start on the day',.8,.35,inOut),u=clamp((s.hit('Start on the day')-.5)/(s.d-s.at('Start on the day')-1.3));
  if(v<1){// xâu hạt: mỗi bước ca mổ là một hạt đẩy sang
    const sai=s.hit('if nothing goes wrong'),ng=sai>0?.075*sin(sai*9)*exp(-sai*1.3):0;camera(960,lerp(540,600,s.on('five thousand years',1.2,.1,inOut)),1.05+.16*s.on('five thousand years',1.6,.1,inOut),ng);bg('#2a3a78','#6a6aa8','#e8b4a8');box(160,220,1600,640,'#0a0f2c44',40);box(140,190,1600,640,'#8a5a4a',40);box(190,240,1500,540,'#fff0dc',24);const rows=[[340,1,'#8a68a4',0],[510,5,'#8fd4ec',.35],[680,6,'#4f9cd4',.7]];rows.forEach(([y,n,c,dl],j)=>{line(190,y,1690,y,'#a87a5a',12);const h=s.t-.15-dl;for(let i=0;i<9;i++){const on=i<n,q=on?outBack(clamp((h-i*.07)/.4)):0,x=lerp(960+i*82,250+i*82,q);if(i>=n&&i>=6)continue;const x_=x;oval(x+4,y+6,36,58,'#5a3a3055');oval(x,y,36,58,on?c:'#d9c4b4');oval(x-10,y-22,9,18,'#ffffffaa')}});
    oChe(1500,340,86,1,{bep:.5});kimTuThap(1500,512,.56,0);saoChoi(1530,690,.9,2.6);tag(960,935,'> 5,000 years',{p:s.on('five thousand years',.5,.1)*clamp(1-4*v),size:92,b:'#c9584a'});gang(lerp(1500,820,clamp(s.t/1.1)),lerp(980,860,clamp(s.t/1.1))+600*seg(s.t,.9,1.6),1.1,-.4,{kieu:'nem'});done()}
  if(v>0){// máy trượt ngang năm nghìn năm chữ viết
    g.save();fade(v);khungDay();const X=lerp(560,6700,smooth(u)),Z=1.04;bg('#f4d8b4');camera(X,540,Z);const N=[['#c98a52','#a86a3a'],['#e8c890','#c9a060'],['#7a5a78','#5a3f5c'],['#3f7a8a','#2a5a6a'],['#4a5a94','#33407a']];N.forEach(([a,b],i)=>{const x=i*1500-300;box(x,-200,1510,1500,a);for(let j=0;j<8;j++)box(x,120+j*130,1510,26,alpha(b,.35));box(x,820,1510,600,b);box(x,820,1510,16,lite(b,.25))});
    // 1 đất sét và que sậy
    at(560,560,-.05);box(-300,-230,620,480,'#7a4a2c',70);box(-310,-246,620,480,'#d9a06a',70);for(let r=0;r<5;r++)for(let c=0;c<7;c++){const w=r*7+c,on=clamp((s.hit('Start on the day')+.6)*13-w);if(on<=0)continue;at(-240+c*80,-170+r*88,(rand(w)-.5)*1.6+(rand(w*3)>.5?PI/2:0),on);poly([[-9,-26],[9,-26],[2,30],[-2,30]],'#7a4a2c');if(rand(w*5)>.4)poly([[14,-20],[30,-16],[20,22]],'#7a4a2c');done()}done();at(850,700,-.5);line(0,0,170,-250,'#5a7a3a',24);line(0,0,170,-250,'#a4b45a',12);done();gang(905,790,1.15,-.62,{c:'#a8653f',tay:'#a8653f'});
    // 2 giấy cói
    at(2050,540,.02);box(-420,-260,860,530,'#8a5a2c55',10);box(-430,-270,860,530,'#f4e2b0',10);for(const d of[-1,1]){box(d*430-30,-310,60,610,'#a87a3a',26);dot(d*430,-318,24,'#6a4a22')}for(let r=0;r<4;r++)for(let c=0;c<8;c++){const x=-340+c*96,y=-190+r*118,k=(r*3+c)%5,q='#7a3f22';if(k===0)ring(x,y,22,q,7);else if(k===1){g.beginPath();for(let i=0;i<5;i++)g.lineTo(x-28+i*14,y+(i%2?-10:10));pen(q,7)}else if(k===2){oval(x,y,24,12,q);dot(x,y,6,'#f4e2b0')}else if(k===3){line(x,y-26,x,y+26,q,7);line(x-16,y-10,x+16,y-10,q,7)}else path(`M${x-26} ${y+14}Q${x-10} ${y-30} ${x+10} ${y-12}L${x+28} ${y-16}L${x+14} ${y}Q${x+8} ${y+18} ${x-26} ${y+14}Z`,q)}done();
    // 3 sách in
    at(3500,600,-.03);path('M0 220C-120 160-360 150-480 190V-240C-360-280-120-270 0-210C120-270 360-280 480-240V190C360 150 120 160 0 220Z','#c9584a');path('M0 196C-120 136-350 130-456 164V-226C-350-262-120-252 0-190C120-252 350-262 456-226V164C350 130 120 136 0 196Z','#fffaf0');curve(0,-190,4,0,0,196,'#d9cdb8',8);for(const d of[-1,1])for(let r=0;r<9;r++)curve(d*60,-140+r*34,d*230,-176+r*33,d*420,-172+r*34,'#5a4a60',r===0?14:7);done();
    // 4 máy đánh chữ
    at(4980,600);path('M-330 230L-270-40H270L330 230Z','#24435f');path('M-270-40H270L282 14H-282Z','#5a86a4');box(-210,-330,420,300,'#ffffff',6);const nk=clamp(u*5-3)*22;for(let r=0;r<6;r++)for(let c=0;c<14;c++)if(r*14+c<44+nk*2)box(-180+c*26,-300+r*40,18,9,'#3a4a60',3);box(-330,-76,660,48,'#0f2a40',24);for(let r=0;r<3;r++)for(let c=0;c<9;c++)dot(-232+c*58+r*8,60+r*56,21,(floor(s.t*9)+r*4)%27===r*9+c?'#ffd34a':'#eaf2f4');done();
    // 5 hôm nay: màn hình, ngoài cửa sổ ca mổ vẫn dở; dòng cuối còn trống
    const x5=6700;g.save();g.translate(-230,0);box(x5-620,40,560,560,'#e8f0f4',20);clip(()=>g.roundRect(x5-596,64,512,512,12),()=>{bg('#0f1a44','#2a3a78');stars({seed:431,n:60});for(let i=0;i<40;i++)dot(x5-596+rand(i)*512,64+rand(i*3)*512,2.4,'#fff');kim(x5-330,340,150,{c:DA_BIEN,mat:'to',look:[.8,.6],quang:.4});for(let i=0;i<3;i++)saoChoi(x5-560+i*70+30*sin(s.t+i),120+i*36,.34,.6)});line(x5-340,64,x5-340,576,'#e8f0f4',14);g.restore();box(x5+10,270,620,420,'#1b2450',26);box(x5+34,294,572,360,'#eef6fa',12);for(let r=0;r<5;r++)box(x5+80,336+r*48,[430,380,450,330,400][r],18,'#6a7ab0',8);if(sin(s.t*7)>-.2)box(x5+80,574,12,42,'#c9584a',3);box(x5+270,690,90,90,'#1b2450');box(x5+150,776,330,30,'#33407a',12);at(x5-150,1010,0,2.15);folk(2,0,0,1,{look:[.9,-.1],rh:[96,-46+8*sin(s.t*12)],lh:[70,-40+8*sin(s.t*12+2)],mood:.4,smile:.1});done();done();g.restore()}vignette(.22,'#1a1030')},
'sang-mai'(s){const k=s.on('You still need a mask',.9,.25,inOut),ox=s.on('because nobody',.9,.2,inOut),b=s.on('But you can take off',.8,.3,inOut);const N=(t)=>770+34*sin(t*1.25);
  const nen=()=>{bg('#8ccbd8','#fbd8c8','#fff2de');glow(1390,470,640,'#fff6dc',.95);at(1390,440,.2);g.beginPath();g.ellipse(0,0,56,74,0,0,TAU);fill('#fffdf2');for(let i=-1;i<2;i++)line(-52,i*32,52,i*32,'#fbdca4',5);done();clouds(5,{c:'#fff8f0',y0:90,y1:330,a:.8,s:.8});nuiKhien(420,610,900,150,'#a4a4c8');nuiKhien(1700,610,700,90,'#b4b0d0');bienLang(604,['#c4e6e4','#58b0c4'],{a:6,sang:'#fffbe8'});g.save();fade(.6);for(let i=0;i<12;i++)box(1390-(120-i*6)+20*sin(s.t*2+i),620+i*15,240-i*12,6,'#fff8d8',3);g.restore()};
  const cat=(Y)=>{path(`M-200 ${Y+30}Q300 ${Y-10} 900 ${Y+26}Q1500 ${Y+60} 2120 ${Y+6}V1500H-200Z`,'#f4dcc4');const w=1,t=s.t;g.beginPath();g.moveTo(-200,Y-40);for(let x=-200;x<=2120;x+=40)g.lineTo(x,Y+36+26*sin(x*.006+1)+30*sin(t*1.25)+9*sin(x*.03+t));g.lineTo(2120,Y-60);g.closePath();fill('#a8dcdccc');g.beginPath();for(let x=-200;x<=2120;x+=40)g.lineTo(x,Y+36+26*sin(x*.006+1)+30*sin(t*1.25)+9*sin(x*.03+t));pen('#ffffff',17);for(let i=0;i<40;i++)dot(rand(i)*2200-140,Y+130+300*rand(i*3),3+4*rand(i*5),i%2?'#d9b8a0':'#fff0e0')};
  if(b<1){camera(lerp(lerp(960,690,k),940,ox),lerp(lerp(540,560,k),590,ox),lerp(lerp(1.1-.05*seg(s.t,0,2.6),2.0,k),1.42,ox));nen();
    // con tàu cũ ngoài mép nước, rong bám
    venera(1330,700,.62,{look:[-.5,-.3],mat:1});g.save();fade(.95);for(let i=0;i<8;i++){const x=1240+i*26;curve(x,758,x+10*sin(s.t*1.5+i),800,x+16*sin(s.t*1.5+i),826+10*rand(i),'#4a9a78',10)}oval(1300,652,30,10,'#6ab48a',-.3);g.restore();cat(800);at(640,930,0,2.0);folk(1,0,0,1,{look:[.8,-.2],hat:matNa,c:{top:'#ffc23a',leg:'#5a7fae'},rh:ox>.3?[84,-120]:k>.5?[52,-138]:[60,-20],lh:[-58,-10]});done();if(ox>0){const h=s.hit('because nobody');for(let i=0;i<5;i++){const u=clamp((h-.1-i*.42)/1.5),x=860+i*105,y=640-50*(i%2)-70*u;if(u>0&&u<1){g.save();fade(sin(u*PI)*1.6);netDut((c,w)=>{ring(x-24,y,34,c,w);ring(x+24,y,34,c,w)},'#ffffff',6);g.restore()}}}done()}
  if(b>0){g.save();g.beginPath();g.rect(0,H*(1-b),W,H*b);g.clip();const f=s.hit('But you can take off');camera(960,560,1.04+.05*s.p);bg('#a8dcdc','#c4e8e4','#f4dcc4');box(-W,-400,3*W,830,'#8ccfd6');for(let i=0;i<9;i++)curve(-100,60+i*48,900,30+i*50+20*sin(s.t+i),2020,70+i*46,'#ffffff66',7);box(-W,430,3*W,1200,'#f4dcc4');for(let i=0;i<70;i++)dot(rand(i)*2100-90,500+600*rand(i*3),4+5*rand(i*5),i%2?'#d9b8a0':'#fff4e8');
    const Y=lerp(520,790,.5+.5*sin(f*1.7-1.5));g.beginPath();g.moveTo(-100,380);for(let x=-100;x<=2020;x+=40)g.lineTo(x,Y+34*sin(x*.007)+12*sin(x*.024+s.t));g.lineTo(2020,380);g.closePath();fill('#a0dadcee');g.beginPath();for(let x=-100;x<=2020;x+=40)g.lineTo(x,Y+34*sin(x*.007)+12*sin(x*.024+s.t));pen('#ffffff',30);for(let i=0;i<26;i++){const x=rand(i)*1920;dot(x,Y+34*sin(x*.007)+20+20*rand(i*3),6+9*rand(i*7),'#ffffff')}
    // đôi ủng bị bỏ lại
    for(const[x,y,r]of[[300,900,-.12],[520,960,1.35]]){softShadow(x+20,y+16,150,24,.25);at(x,y,r,.78);path('M-90-330H70V-110Q160-90 190-50Q206-20 198 0H-90Z','#ffb52e');path('M20-330H70V-110Q160-90 190-50Q206-20 198 0H110Q110-90 20-116Z','#d98a22');box(-100,-12,310,24,'#5a3418',8);oval(-10,-330,80,18,'#8a5418');done()}
    // hai bàn chân trần, ngón ngọ nguậy
    const da='#d98a62';for(const[x,y,d,r]of[[1060,lerp(1180,800,outCubic(clamp((f-.1)/.8))),1,-.1],[1420,lerp(1220,840,outCubic(clamp((f-.5)/.8))),-1,.12]]){at(x,y,r);softShadow(0,40,130,40,.2);path('M-84 420C-74 200-104 80-96-40C-90-120 90-120 98-40C104 80 76 200 86 420Z',da);path('M40 420C40 240 70 80 60-90Q94-80 98-40C104 80 76 200 86 420Z',dark(da,.16));for(let i=0;i<5;i++){const a=(d>0?i:4-i),rr=[34,26,24,22,18][a],xx=-74+i*37,yy=-112-[26,22,14,2,-14][a]-10*max(0,sin(s.t*6-a*.8));line(xx,-70,xx,yy,da,rr*1.7);dot(xx,yy,rr,da);oval(xx,yy-rr*.4,rr*.55,rr*.42,'#ffe0d0')}path('M-130 520L-92 250Q0 280 94 250L130 520Z','#5a7fae');done()}
    done();g.restore()}vignette(.12,'#5a3a50')}
});

// ==== src/60-vach.js
// ===== F. Vạch xanh, cô em, và lần khám sau =====
KZ.enter({'ai-tra':{type:'zoom',x:960,y:500,len:.6},'vach-xanh-lai':{type:'push',dir:'up',len:.55},'cua-ai':{type:'iris',x:960,y:520,len:.6},'thuoc-moi-ngay':{type:'push',dir:'up',len:.55},'con-lau':{type:'wipe',dir:'left',len:.6},'cai-o-nho':{type:'iris',x:960,y:540,len:.6},'hoc-nghe':{type:'push',dir:'up',len:.55},'muoi-lam':{type:'push',dir:'up',len:.55}});
const DA_TRE=['#8fd0e4','#ffffff','#5ab0d0','#f4fbf6','#3a86ac'];
// bờ biển Sao Kim thuở trẻ. k = 0 dịu, 1 hơi nước đỏ
function boTre(s,k){const m=(a,b)=>mix(a,b,k);bg(m('#9ad4e4','#5a1420'),m('#f4ecd8','#a8341f'),m('#ffe9c8','#f0702a'));glow(1380,300,520,m('#ffffff','#ffb04a'),.8);nuiKhien(430,600,1000,190,m('#a4b4c4','#6d1f26'),{sang:k*.8});nuiKhien(1640,600,900,120,m('#b8c4cc','#7a2526'),{sang:k*.5});
  for(let i=0;i<3;i++)hangMay(150-i*95,m(['#dfeaf0','#f4f8f8','#ffffff'][i],['#8a2a24','#b8401f','#d9682a'][i]),{r:135,n:9,seed:511+i,up:-1,base:H+900,dx:s.t*(26+16*i)});
  if(k<.5){bienLang(596,[m('#a8e0dc','#c2441f'),m('#4fb0bc','#7a1f1c')],{a:7});path('M-200 900Q400 850 900 930Q1500 1000 2120 900V1400H-200Z',m('#d9c4a8','#4a1a2a'));g.beginPath();for(let x=-200;x<=2120;x+=40)g.lineTo(x,872+40*sin(x*.0032+1)+16*sin(s.t*1.3+x*.004));pen('#ffffff',16)}
  else{phienDa(596,DAT.dem,{seed:513});for(let i=0;i<5;i++){curve(200+i*380,640+i*20,120+i*400,800,240+i*360,1100,'#ff7a2a',16+6*i);curve(200+i*380,640+i*20,120+i*400,800,240+i*360,1100,'#ffd34a',6+2*i)}}}
// tủ chăn trong vách đá vôi: tầng đá, chăn vàng gấp, vỏ sò
function changap(x,y,w,h,c='#ffd34a'){softShadow(x+w/2,y+h+4,w*.55,12,.35);for(let i=0;i<3;i++){box(x,y+i*h/3,w,h/3-2,i%2?c:lite(c,.25),h/6);box(x,y+i*h/3+h/3-9,w,7,dark(c,.2),3)}for(let i=0;i<4;i++)box(x+w*(.18+i*.2),y,8,h-2,dark(c,.12),3)}
function voSo(x,y,s,c='#ff9a7a',rot=0){at(x,y,rot,s);path('M0 40Q-60 20-52-22Q-34-56 0-58Q34-56 52-22Q60 20 0 40Z',c);for(let i=-2;i<=2;i++)curve(0,38,i*17,-6,i*21,-46+abs(i)*7,dark(c,.22),5);path('M-16 38H16L12 52H-12Z',dark(c,.18));done()}
function voXoan(x,y,s,c='#f4e4d0'){at(x,y,0,s);for(let i=5;i>=0;i--){const a=i*.9,r=8+i*7;dot(cos(a)*r*.9,sin(a)*r*.9,r+7,i%2?c:dark(c,.14))}done()}
KZ.film({
'ai-tra'(s){const m=s.on('and nobody will pay',.7,.1,inOut),b=s.on('So why do scientists',.9,.3,inOut);
  if(b<1){// bãi biển hóa ra là phim chiếu; rồi màn hình cuốn lên
    const len=seg(s.t,-.3,1.7,inOut),c=m;bg('#1a1226','#3a2430','#5a2f2a');const gan=s.on('just to get',2.6,.1,inOut);camera(960,lerp(lerp(440,540,len),470,gan),lerp(lerp(1.85,1.04,len),1.5,gan));const Y1=lerp(720,150,inOut(c));glow(960,430,900,'#ffe9c8',.3*(1-c));box(330,96,1260,Y1-96,'#fff6e8');clip(()=>g.rect(350,110,1220,max(0,Y1-140)),()=>{bg('#8ccbd8','#fbd8c8','#fff2de');glow(1250,330,300,'#fffbe8',.9);dot(1250,330,44,'#fffdf2');nuiKhien(620,440,700,110,'#a4a4c8');bienLang(436,['#c4e6e4','#58b0c4'],{a:6});path('M-200 660Q700 580 1200 640T2200 600V1200H-200Z','#f4dcc4');venera(560,560,.4)});box(330,Y1-26,1260,30,'#8a5a3a',8);dot(960,Y1+16,12,'#d9a24a');box(290,60,1340,52,'#24182a',20);box(290,60,1340,16,'#4a3444',10);
    // sau màn hình: bệnh nhân vẫn sốt
    if(c>0){g.save();g.beginPath();g.rect(350,Y1+4,1220,max(0,720-Y1));g.clip();troiVu({seed:501});kim(960,560,330,{ho:1,look:[0,.4],quang:.7});g.restore();ring(960,408,0,'#fff')}box(330,720,1260,20,'#24182a');
    // hàng ghế khán giả nhìn từ sau, mũ quyên tiền rỗng
    for(let i=0;i<9;i++){const x=130+i*210,y=960+24*(i%2)+4*sin(s.t*2+i);dot(x,y-70,62,'#150d1e');box(x-92,y-22,184,300,'#2a1a30',46);box(x-92,y-22,184,16,'#4a3048',8)}
    if(c>.2){const q=outBack(c),h=s.hit('and nobody will pay');at(960,lerp(1300,860,q)+10*sin(h*3),.12*sin(h*2.2));gang(-190,110,1.1,.9,{lat:-1});path('M-150-40H150L118 130Q0 160-118 130Z','#17b3a3');oval(0,-40,150,40,'#0a2a30');path('M-150-40Q0 6 150-40L146-14Q0 34-146-14Z','#8fe6d8');dot(20,-34,15,'#d9a24a');done()}done()}
  if(b>0){// bên "giường": ba khoang nhỏ quay lại, hết vòng này tới vòng khác
    g.save();fade(b);khungDay();const h=max(0,s.hit('So why do scientists')),zo=clamp(h/3.4);camera(960,540,1.12-.09*zo);troiVu({seed:503,dx:s.t*12});kim(960,640,380,{ho:1,look:[.8*sin(h*1.3),-.5],ph:s.t*.02,quang:.8});
    // chăn mây kéo tới cằm, như người nằm giường
    for(let j=0;j<3;j++)for(let i=0;i<9;i++)dot(500+i*115+20*sin(s.t*.6+i+j),900+j*66+16*(i%2),88,['#fff3c4','#ffd970','#e8a83a'][j]);
    for(let i=0;i<3;i++){const a=-PI*.86+i*.7+1.0*outCubic(clamp(h/2.2-i*.12))-.5,rx=690,ry=430,x=960+cos(a)*rx,y=600+sin(a)*ry;g.save();fade(.5);g.setLineDash([26,22]);g.lineDashOffset=-s.t*60;g.beginPath();g.ellipse(960,600,rx+i*20,ry+i*16,0,a-2.4,a-.16);pen('#8fe6f0',7);g.restore();khoang(i,x,y,.98,{look:[clamp((960-x)/500,-.9,.9),.7],mood:.4,rot:.1*cos(a)})}done();g.restore()}vignette(.3,'#0a0612')},
'vach-xanh-lai'(s){const v=s.on('You may have guessed',2.0,.7,inOut),b=clamp((v-.72)/.28),e=s.hit('before it got sick');
  if(b<1){// đúng khung của cảnh đầu phim: cùng góc, cùng nền mây, cùng nhiệt kế
    const sd=(s.t)*190,x0=880,y0=370,k=1.2,rot=.17+.02*sin(s.t*1.6)*(1-v),Y=nkY(15)*k,mx=x0-sin(rot)*Y,my=y0+cos(rot)*Y,z=exp(lerp(0,3.5,v));bg('#fff0b8','#ffc94f','#e79a30');camera(lerp(960,mx,min(1,v*2.4)),lerp(540,my,min(1,v*2.4)),z,-rot*v);roiMay(sd*.5,['#ffe9a8','#ffd970'],{n:7,seed:21,z0:.4,z1:.8,a:.7});nhietKe(x0,y0,k,rot,{t:40+3*sin(s.t)});const p=s.on('The blue mark',.5,.1);if(p>0){g.save();fade(p*(1-v));glow(mx,my,190+20*sin(s.t*3),'#5ab8ff',.65);g.restore();at(x0,y0,rot,k);nhietKeVach(p);done()}roiMay(sd,['#fff6d8','#ffe08a'],{n:6,seed:8,z0:1.5,z1:2.3,a:.92*(1-v),mep:1});done()}
  if(b>0){// vạch xanh mở ra thành chân trời biển. lặng
    g.save();fade(b);khungDay();const q=clamp(e/2.4);camera(960,540,1.12-.1*smooth(q));bg('#bfe2ee','#f4f0e0','#fff6e0');glow(960,470,700,'#ffffff',.9);dot(960,470,52,'#ffffff');for(let i=0;i<3;i++){g.save();fade(.7);hangMay(200-i*90,['#e4eef2','#f4f8f8','#ffffff'][i],{r:120,n:9,seed:521+i,up:-1,base:H+900,dx:s.t*(14+8*i)});g.restore()}const y=lerp(300,560,b);box(-W,y,3*W,1500,'#1c8dff');bienLang(y+6,['#4aa8f0','#1c6fc4'],{a:5,v:.5});g.save();fade(.6);for(let i=0;i<14;i++)box(960-(140-i*6)+16*sin(s.t*1.4+i),y+18+i*19,280-i*12,6,'#ffffff',3);g.restore();done();g.restore()}
  vignette(.24,b>.5?'#0a3a6a':'#3a0f1c')},
'tuoi-tho'(s){const m=s.on('almost three billion',1.0,.5,inOut),w=s.on('and mild weather',.7,.4,inOut);
  if(m<1){const z=s.on('Some climate models',2.6,.2,inOut);camera(lerp(1240,960,z),lerp(420,560,z),lerp(1.7,1.05,z));boTre(s,0);
    // mưa bóng mây, cầu vồng
    if(w>0){for(let j=0;j<5;j++){g.save();fade(.55*w);ring(900,760,520-j*26,['#ff9a8a','#ffd48a','#fff0a0','#a4e0b0','#9ac8f0'][j],26,PI,PI+PI*w);g.restore()}for(let i=0;i<40;i++){const q=frac(rand(i)+s.t*.9),x=560+rand(i*3)*760-q*30;g.save();fade(.7*w);line(x,260+q*560,x-4,300+q*560,'#ffffff',5);g.restore()}}done();
    // ký ức: mép nhòe trắng
    dot(960,540,1300,rgrad(960,540,430,1180,'#ffffff00','#fffaf0aa','#fffdf8'))}
  if(m>0){// tấm ảnh thuở nhỏ: hai đứa bé xanh giống hệt nhau
    g.save();fade(m);khungDay();bg('#8a5a4a','#a8745a','#c99a74');camera(960,540,1.12-.05*s.p,-.02);for(let i=0;i<9;i++)curve(-100,90+i*130,900,60+i*132,2020,110+i*128,'#7a4c3e',5);box(330,150,1280,800,'#2a141044',10);box(310,130,1280,800,'#fffaf0',10);clip(()=>g.rect(350,170,1200,640),()=>{troiVu({seed:523,c:['#1c3a5a','#2f5f80','#5a94a8'],neb:['#5ab0d0','#f4d8a4','#8ab4d8']});kim(690,540,236,{c:DA_TRE,mat:'to',look:[.7,0],ho:0,ph:s.t*.05,quang:.5});oval(588,590,34,20,'#ff9aa488');oval(800,590,34,20,'#ff9aa488');emGai(1220,540,248,{look:[-.7,0],open:.35});
      // hai cánh tay mây nắm nhau
      for(let i=0;i<7;i++)dot(930+i*9,600+10*sin(i),i===3?40:30,'#ffffff')});for(const[x,y,r]of[[330,150,-.7],[1570,150,.7],[330,910,.7],[1570,910,-.7]]){at(x,y,r);box(-90,-26,180,52,'#ffe9a8cc');done()}tag(960,880,'3 billion years',{p:s.on('almost three billion',.5,-.1),size:62,b:'#c9584a'});done();g.restore()}vignette(.16,'#5a3a2a')},
'chua-tung'(s){const w=s.on('Other models',.9,.25,inOut),r=s.on('A recent study',.8,.25,inOut),q=s.on('Nobody knows',.6,.2,outBack);
  if(r<1){// cùng bờ ấy, nhưng vệt quét đổi biển thành hơi nước đỏ
    const nb=s.on('hot from birth',1.1,.5,inOut);camera(lerp(960,560,nb),lerp(560,500,nb),lerp(1.05+.05*s.p,1.75,nb));if(w<1)boTre(s,0);if(w>0){g.save();g.beginPath();const X=lerp(2200,-600,w);poly2([[X+300,-600],[3000,-600],[3000,1700],[X-100,1700]]);g.clip();boTre(s,1);
      const hb=s.hit('hot from birth');if(hb>-.5){const q=clamp((hb+.5)/.6);glow(430,420,300*q,'#ff7a2a',.9);for(let i=0;i<34;i++){const u=frac(hb*.7+rand(i)),vx=(rand(i*3)-.5)*560,yy=420-520*u*(1-u)*(1+rand(i*5))*1.3+260*u*u;g.save();fade(q*(1-u*.6));dot(430+vx*u,yy,20*(1-u*.6)*(.5+rand(i*7)),i%3?'#ff7a2a':'#ffd34a');g.restore()}at(430,440,0,2.1*q);flame(0,0,1);done()}
      // mưa rơi nửa chừng thì bốc hơi
      const h=max(0,s.hit('The steam never'));for(let i=0;i<34;i++){const u=frac(rand(i)+s.t*.75),x=rand(i*3)*1900,y=250+u*430;if(u<.62)giotMoHoi(x,y,1.0,'#bfe6f4');else{g.save();fade((1-u)*2.4*clamp(h*2+.2));dot(x+20*sin(u*20+i),y-(u-.62)*420,20+90*(u-.62),'#ffe0d0');g.restore()}}g.restore()}done()}
  if(r>0){// hai tấm ảnh thuở nhỏ, hai tay kéo hai phía
    g.save();fade(r);khungDay();bg('#3a2a44','#5a4460','#8a6a74');camera(960,540,1.05);const h=s.hit('A recent study'),k=s.on('agrees',.6,.1,inOut),lac=16*sin(h*7)*(1-q);const anh=(x,y,z,rot,c,mat,ho)=>{at(x,y,rot,z);box(-250,-300,520,640,'#1a0f2244',10);box(-262,-314,524,640,'#fffaf0',10);clip(()=>g.rect(-232,-284,464,464),()=>{ho?bg('#4a141c','#a8341f','#f0803a'):bg('#1c3a5a','#3f7a98','#8fc0cc');stars({seed:7,n:60});kim(0,-50,166,{c,mat,ho,look:[ho?-.6:.6,.1],quang:.6})});done()};
    anh(560-lac,540+30*k,lerp(1.05,.94,k),-.09,DA_TRE,'to',0);anh(1360-lac,540-30*k,lerp(1.05,1.18,k),.08,DA_SOT,'met',1);gang(250-lac,880,1.3,.7,{lat:-1});gang(1690-lac,870,1.3,-.7);
    // thước khí hiếm: hạt bụi đo từ khí núi lửa
    if(q>0){at(960,500,.04*sin(s.t*2),q*1.25);path('M-76-96C-76-220 104-220 98-90C94-6 8-10 8 74','#ffffff',58);path('M-76-96C-76-220 104-220 98-90C94-6 8-10 8 74','#c9584a',34);dot(8,150,36,'#ffffff');dot(8,150,24,'#c9584a');done()}done();g.restore()}vignette(.28,'#1a0a14')},
'cua-ai'(s){const o=s.on('The doctors brought',.8,.25,inOut),f=s.on('Fifteen degrees',.9,.55,inOut),h=s.hit('is Earth');
  if(o<1){// sát vạch xanh, kính lấp lánh, nền sao trôi
    troiVu({seed:541,dx:s.t*40,c:['#020a14','#0a2236','#17405a'],neb:['#1f5a8a','#0f6a78','#2a3a7a']});camera(lerp(30,70,s.p*3),nkY(15)-20+30*s.p,3.0,.1);nhietKe(0,0,1,0,{t:15,so:'mo'});glow(0,nkY(15),150,'#5ab8ff',.4+.1*sin(s.t*3));done()}
  if(o>0&&f<1){// vali mang từ nhà: chỗ lót hình nhiệt kế, cọ sơn còn dính màu xanh
    g.save();fade(o);khungDay();const q=s.hit('The doctors brought'),n=outCubic(clamp((q-.25)/1.3));camera(960,540,1.03+.04*s.p);bg('#0c2a40','#1a4a66','#2f6f86');box(250,190,1430,760,'#04121c66',60);box(230,160,1430,760,'#8a4a2c',60);box(262,192,1366,696,'#e8c9a0',40);box(290,220,1310,640,'#24586e',30);for(let i=0;i<13;i++)for(let j=0;j<6;j++)dot(350+i*100+50*(j%2),280+j*104,6,'#2f6f86');for(const x of[250,1580]){box(x,120,70,70,'#d9a24a',10);box(x+10,130,50,30,'#ffe08a',8)}
    at(900,560,PI/2,.94);box(-84,-690,168,1160,'#12384a',84);dot(0,470,124,'#12384a');done();at(900,560-230*n,PI/2-.12*n,.94+.12*n);nhietKe(0,0,1,0,{t:18,nut:0});done();
    // cọ và hũ sơn
    at(1440,760,.9);box(-14,-210,28,240,'#d9a24a',12);box(-18,20,36,46,'#c9d6d2');path('M-18 66H18Q20 110 0 136Q-20 110-18 66Z',K.vach);done();box(1190,730,150,120,'#dbe6ea',14);oval(1265,732,75,20,'#aebfca');oval(1265,732,62,15,K.vach);path('M1210 736Q1216 800 1228 790Q1236 782 1234 740Z',K.vach);
    // dán nhãn hành trình: hình Trái Đất trên nắp vali
    earth(420,740,74,{spin:s.t*.05});ring(420,740,84,'#fffaf0',14);gang(250+60*n,430-140*n,1.25,1.2,{lat:-1});gang(1620-30*n,420-130*n,1.25,-1.2);done();g.restore()}
  if(f>0){// lặng: rìa khí quyển Trái Đất dâng lên, khớp đúng vạch xanh
    g.save();fade(f);khungDay();troiVu({seed:543,c:['#01060e','#04142a','#0a2a4a'],neb:['#0f3a6a','#0a2a4a','#123a5a'],a:.35});const Yv=560,R=1560,e=outCubic(clamp((h+1.5)/1.7)),y=lerp(1240,Yv,e);camera(960,540,1.0+.018*max(0,h));
    glow(960,y+R,R*1.13,'#3a9cff',.55*e+.15);dot(960,y+R,R+15,'#1c8dff');dot(960,y+R,R+3,'#8ccbff');clip(()=>g.arc(960,y+R,R-9,0,TAU),()=>{box(-100,y-20,2200,900,vgrad(y,y+420,'#4aa8f0','#1f7fe0','#14549c'));for(const[a,b,r,k]of[[330,330,150,1],[470,260,120,2],[560,390,170,3],[700,470,120,4],[1330,170,130,5],[1470,240,170,6],[1620,330,150,7],[1500,400,110,8],[1130,430,80,9],[1010,120,60,10]]){blob(a+s.t*7,y+b+14,r,'#1c6a4a',{seed:k,t:0,amp:.2,sy:.62});blob(a+s.t*7,y+b,r,k%3?'#3fae66':'#d9b878',{seed:k,t:0,amp:.2,sy:.62})}for(let i=0;i<17;i++){const x=60+i*118+s.t*16,yy=y+90+36*sin(i*2.3)+((x-960)/1000)**2*330+130*(i%3);g.save();fade(.9);box(x-90,yy,190+60*rand(i),22,'#ffffff',11);box(x-40,yy-16,120,22,'#ffffff',11);g.restore()}ring(960,y+R,R-24,'#bfe4ff',26)});
    nhietKe(960,Yv-nkY(15),1,0,{t:lerp(18,15,e)});glow(960,Yv,230,'#8fd0ff',.5*clamp(h+.2));
    done();tag(1330,300,'15°C',{p:s.on('is Earth',.6,-.2),size:104,b:'#1c6fd0'});g.restore()}vignette(.3,'#01060e')},
'cung-cai-chan'(s){const c=s.on('By one classic',.8,.3,inOut),d=s.on('Ours is just',.9,.25,inOut),v=s.on('in limestone',1.5,.2,inOut);
  if(d<1){// hai chồng chăn trên cân, gần bằng nhau
    const cao=clamp(s.hit('By one classic')/2.2);bg('#0f3a54','#2f7a94','#a8d8dc');const sat=s.on('nearly as much',1.0,.1,inOut);camera(960,lerp(lerp(480,540,c),500,sat),lerp(lerp(1.35,1.04,c),1.42,sat));for(let i=0;i<7;i++)box(-100+i*300,-100,12,1300,'#ffffff12');box(-W,900,3*W,900,'#1a4a5e');box(-W,900,3*W,14,'#5aa4b4');const n1=9,n2=8;const chong=(x,n,p)=>{for(let i=0;i<n;i++){const k=clamp(p*n-i);if(k<=0)continue;changap(x-150+10*sin(i*2.3),848-i*52-(1-outBack(k))*500,300,50,i%2?'#ffc23a':'#ffd34a')}};
    kim(300,690,190,{ho:.8,look:[.8,-.2],quang:.3});emGai(1620,690,198,{look:[-.8,-.2],open:.3+.3*sin(s.t*5)*c});chong(700,n1,.4+.6*max(c,seg(s.t,0,1)));chong(1220,n2,clamp(s.hit('almost the same')/.9*.5+.2)+.6*cao);if(c>.3){const p=outCubic(clamp(cao*1.6-.3));line(500,848-n1*52+44,lerp(500,1420,p),848-n1*52+44,'#ffffff',6)}done()}
  if(d>0){// vách đá vôi là cái tủ: kéo ngăn ra thấy chăn gấp
    g.save();fade(d);khungDay();const h=s.hit('Ours is just');camera(lerp(960,1240,v),lerp(540,690,v),lerp(1.04,1.95,v));bg('#7cc8ec','#cdeaf0','#fff0d4');clouds(4,{y0:60,y1:200});path('M-200 230Q100 190 500 216T1400 190Q1800 196 2120 226V1300H-200Z','#e8dcc4');for(let j=0;j<9;j++){const y=270+j*92;g.beginPath();g.moveTo(-200,y);for(let x=-200;x<=2120;x+=60)g.lineTo(x,y+10*sin(x*.006+j*2)+5*sin(x*.02+j));for(let x=2120;x>=-200;x-=60)g.lineTo(x,y+46+10*sin(x*.006+j*2.4)+5*sin(x*.023+j));g.closePath();fill(['#d9c9ac','#f0e6d2','#cdb996'][j%3])}for(let i=0;i<22;i++)line(rand(i)*2100-90,260+rand(i*3)*760,rand(i)*2100-90+20*(rand(i*5)-.5),310+rand(i*3)*760,'#b8a482',5);path('M-200 236Q100 190 500 216T1400 190Q1800 196 2120 226V200Q1800 160 1400 164T500 186Q100 160-200 200Z','#5fb46a');for(let i=0;i<6;i++)tree(120+i*340,200,.5,{seed:i,kind:i%2?'pine':'round'});
    // ngăn tủ khoét vào đá
    for(const[x,y,w,l]of[[250,330,440,0],[790,430,460,.25],[250,650,440,.5],[1370,350,420,.35]]){const k=outCubic(clamp((h-.1-l)/.9));box(x,y,w,230,'#8a7454',14);box(x+12,y+12,w-24,206,'#4a3a34',10);if(k>.05)for(let i=0;i<3;i++)changap(x+34,y+150-i*58,w-68,54,i%2?'#ffc23a':'#ffd34a');const dx=w*.94*k;g.save();g.beginPath();g.rect(x,y,w+0,230);g.clip();box(x+dx,y,w,230,'#e8dcc4',14);box(x+dx,y+70,w,40,'#d0bd9a');box(x+dx,y+150,w,30,'#cdb996');dot(x+dx+34,y+115,13,'#d9a24a');g.restore()}
    // tầng vỏ sò
    for(let i=0;i<44;i++){const x=760+rand(i)*1020,y=650+rand(i*3)*330,k=.36+.34*rand(i*5);i%3===0?voXoan(x,y,k*1.0,['#fff6e8','#ffd9b8'][i%2]):voSo(x,y,k,['#ff9a7a','#ffc9a4','#8fc4cc','#f4a4a4'][i%4],rand(i*7)*6)}voXoan(1250,740,1.35,'#fff6e8');eyes(1250,722,11,{gap:2.7,look:[.3,-.3]});
    done();g.restore()}vignette(.2,'#2a1a14')},
'thuoc-moi-ngay'(s){const t1=s.at('Rivers carry'),t2=s.at('The sea lays'),t3=s.at('as stone'),e=s.on('Earth takes this',.8,.3,inOut);
  if(e<1){// một cú máy theo giọt nước: mây → núi → sông → biển → đáy thành đá
    const K0=[[0,560,-420],[t1-.3,900,420],[t2-.2,2250,1010],[t2+.9,3050,1560],[t3+.2,3150,1980],[t3+3,3170,2010]];let i=0;while(i<K0.length-2&&s.t>K0[i+1][0])i++;const u=smooth((s.t-K0[i][0])/(K0[i+1][0]-K0[i][0])),X=lerp(K0[i][1],K0[i+1][1],u),Y=lerp(K0[i][2],K0[i+1][2],u);
    bg('#4aa4dc');camera(X+80,Y-20,1.02);g.fillStyle=vgrad(-1000,1000,'#3a8ed0','#8fd0ec','#e4f4ec');g.fillRect(-2000,-1500,8000,2900);for(let k=0;k<4;k++)cloud(200+k*430,-560+60*(k%2),2.6,k%2?'#e8f2f6':'#ffffff');for(let k=0;k<5;k++)cloud(40+k*380,-690,2.4,'#c4d6e2');
    for(let k=0;k<90;k++){const q=frac(rand(k)+s.t*.8),x=rand(k*3)*2100-200-q*90;line(x,-480+q*1250,x-9,-420+q*1250,'#d4eefa',6);if(k%9===0)at(x+40,-420+q*1150,.4,.62),co2(0,0,26,sin(s.t+k)),done()}
    path('M-900 1700L-500 640L-150 900L330 330L560 540L820 250L1240 690L1520 640L2100 960L2700 1180L2760 3000H-900Z','#6a8a9c');path('M330 330L560 540L640 474L700 760L520 1100L420 760L300 640Z','#86a4b0');path('M820 250L1240 690L1100 760L900 560L860 700Z','#54748a');path('M330 330L250 440L320 420L380 470L410 400ZM820 250L730 340L800 350L850 420L930 366Z','#ffffff');path('M-900 1700L200 900Q900 800 1500 820Q2100 900 2760 1200V3000H-900Z','#4fae6a');for(let k=0;k<13;k++)tree(1080+k*118,820+k*k*2.5+8*(k%3),.62,{seed:k,kind:k%3?'round':'pine',c:['#2f9a5c','#3fb46a'][k%2]});
    // sông
    const S=[[860,470],[980,700],[1300,880],[1650,900],[2000,1040],[2400,1140],[2900,1330]];for(const[c,w]of[['#d9c49a',120],['#2f8fd8',92],['#5ab4ee',46]]){g.beginPath();g.moveTo(...S[0]);for(let k=1;k<S.length-1;k++)g.quadraticCurveTo(S[k][0],S[k][1],(S[k][0]+S[k+1][0])/2,(S[k][1]+S[k+1][1])/2);g.lineTo(...S[S.length-1]);pen(c,w)}for(let k=0;k<22;k++){const q=frac(k/22+s.t*.09)*(S.length-1),j=min(S.length-2,floor(q)),f=q-j;g.save();fade(.8);oval(lerp(S[j][0],S[j+1][0],f),lerp(S[j][1],S[j+1][1],f)+20*sin(k*3),26,5,'#ffffff',.35);g.restore()}
    // biển cắt đứng, đáy trắng dần
    g.beginPath();g.moveTo(2480,1230);for(let x=2480;x<=5200;x+=40)g.lineTo(x,1230+9*sin(x*.015+s.t*2));g.lineTo(5200,3000);g.lineTo(2760,3000);g.quadraticCurveTo(2700,1600,2480,1230);g.closePath();g.fillStyle=vgrad(1230,2300,'#5ac0ee','#2a86cc','#164a8a');g.fill();g.save();g.clip();for(let k=0;k<5;k++)fish(2900+((k*330+s.t*70)%1500),1480+k*80,.55+.1*(k%3),{seed:k,c:['#ff8a3d','#ffd34d','#ff7a9a'][k%3]});
    const day=clamp((s.t-t2)/(t3-t2+.4));for(let j=0;j<6;j++){const k=clamp(day*6-j),y=2330-j*42;if(k<=0&&j>1)continue;g.beginPath();g.moveTo(2600,y+(j?56:500));for(let x=2600;x<=5200;x+=60)g.lineTo(x,y+(1-k)*30+9*sin(x*.01+j*2));g.lineTo(5200,y+(j?56:500));g.closePath();fill(['#a8926c','#d9c9ac','#bda67e','#e8dcc4','#cbb68e','#f4ead8'][j])}for(let k=0;k<30;k++){const q=frac(rand(k)+s.t*.22),x=2720+rand(k*3)*1000;if(day>.02)voSo(x+20*sin(q*9+k),1500+q*590,.2+.14*rand(k*5),['#fff6e8','#ffc9a4','#ff9a7a'][k%3],q*5+k)}for(let k=0;k<9;k++)voSo(2780+k*105,2110+12*(k%2),.42,['#ff9a7a','#ffc9a4','#fff6e8'][k%3],.4*sin(k*5));g.restore();
    // giọt nước dẫn đường
    const ds=s.t<t2-.2?1:lerp(1,.0,clamp((s.t-t2+.2)/.8));if(ds>0){at(X,Y+30,.12*sin(s.t*4),2.6*ds);path('M0-30C12-10 21 2 21 14A21 21 0 0 1-21 14C-21 2-12-10 0-30Z','#2f9ae4');oval(-8,14,5,9,'#ffffffcc',.3);eyes(1,10,6,{gap:2.8,look:[.6,.4]});mouth(1,22,9,{smile:1});done()}if(day>.25)voXoan(3150,2010-300*(1-outCubic(clamp((day-.25)/.6))),1.5,'#fff6e8');done()}
  if(e>0){// cô em uống một muỗng
    g.save();fade(e);khungDay();const h=max(0,s.hit('Earth takes this')),q=outCubic(clamp((h+.1)/.9)),nuot=clamp((h-.95)/.3);troiVu({seed:561,c:['#06203a','#10486a','#2f8a9c']});camera(960,540,1.06);emGai(1060,560,370,{look:[-.8,.3],open:nuot<=0?.9*q:nuot<1?.9*(1-nuot):0,smile:1});const X=lerp(120,830,q)-150*nuot,Y=lerp(900,650,q)+40*nuot;at(X,Y,-.12);line(-60,0,-520,120,'#7d9492',34);line(-60,-4,-520,114,'#dbe6ea',20);oval(0,0,96,40,'#93a8a4');oval(0,-6,88,32,'#dbe6ea');if(nuot<.5){oval(0,-14,76,26,'#5ab4ee');oval(-20,-20,26,7,'#ffffff')}done();gang(X-520,Y+190,1.3,.9,{lat:-1,c:'#4fae6a'});if(nuot>=1)for(let i=0;i<7;i++){const u=frac(h*.9+i/7);g.save();fade(1-u);spark(1060+cos(i*.9-2.8)*(420+90*u),560+sin(i*.9-2.8)*(420+90*u),18,'#ffffff',i);g.restore()}done();g.restore()}vignette(.2,'#06203a')},
'nang-gia'(s){const g1=s.on('In a billion',2.8,.4,inOut),r=s.on('the seas will',1.8,.4,inOut),x=s.on('Then the medicine',.8,.25,inOut);
  if(x<1){const t0=clamp(s.t/s.at('In a billion'))*.18,k=clamp(t0+g1*.82),R=lerp(74,310,k);bg(mix('#4aa4dc','#f0a43a',k),mix('#bfe6ee','#ffd37a',k),mix('#fff0d4','#fff0b8',k));camera(960,540,1.04+.05*s.p);sun(1240,lerp(270,330,k),R,{halo:2.1});for(let i=0;i<4;i++){g.save();fade(1-k*.95);cloud(220+i*430+s.t*16,190+80*(i%2),.95-.3*k);g.restore()}
    hills(640,mix('#5fa874','#b87a3a',k),{amp:36,seed:5});const Y=lerp(660,1120,r);
    // đáy biển lộ ra
    path('M-200 660H2120V1400H-200Z',mix('#d9c4a0','#a8643a',k));for(let i=0;i<17;i++){const a=rand(i)*2000-40,b=700+rand(i*3)*330;poly([[a,b],[a+70,b+16],[a+54,b+50],[a-20,b+44]],mix('#c4ab84','#8a4a2c',k),6)}for(let i=0;i<7;i++)voSo(200+i*270,860+60*(i%3),.6,['#fff6e8','#ffc9a4','#ff9a7a'][i%3],i);at(560,860,.1,1);path('M-190-20Q-20 40 190-30Q150 60 20 70Q-140 66-190-20Z','#8a4a3a');path('M-190-20Q-20 40 190-30L184-8Q-20 60-180 0Z','#c9704a');line(10,20,-10,-170,'#6a3a2a',12);done();
    bienLang(Y,[mix('#4ab4e4','#8fb4a4',k),mix('#1a6ab4','#4a7a7a',k)],{a:9});if(r>.05)for(let i=0;i<16;i++){const u=frac(s.t*.3+i/16);g.save();fade(.5*r*sin(u*PI));dot(rand(i*3)*1920+50*sin(u*5+i),lerp(Y,240,u),40+70*u,'#ffffff');g.restore()}
    // hàng cây héo
    for(let i=0;i<7;i++)tree(90+i*170,650+6*(i%2),.7*(1-.2*k),{seed:i,c:mix('#2fae66','#b8843a',clamp(k*1.3-.1*i*.5))});if(g1>.15)reoNong(4,'#ffffff',.14*g1);done()}
  if(x>0){// muỗng cạn: gọi lại muỗng thuốc cảnh trước
    g.save();fade(x);khungDay();const h=max(0,s.hit('Then the medicine'));troiVu({seed:561,c:['#3a1a1c','#8a4a24','#d98a3a'],neb:['#ffb04a','#c9582a','#8a2a24']});camera(960,540,1.06);sun(1920,60,420,{halo:1.9});emGai(1060,560,370,{look:[-.8,.3],open:.55,smile:-.4});for(let i=0;i<4;i++){const u=frac(s.t*.5+i/4),a=-1.7+i*.5;giotMoHoi(1060+cos(a)*(400+70*u),560+sin(a)*(400+70*u),2.2*(1-.5*u),'#e4f6ff',a+PI/2)}const X=640,Y=690;at(X,Y,-.12+.05*sin(h*6));line(-60,0,-520,120,'#7d9492',34);line(-60,-4,-520,114,'#dbe6ea',20);oval(0,0,96,40,'#93a8a4');oval(0,-6,88,32,'#dbe6ea');oval(0,2,60,16,'#b4c4c8');oval(-16,-14,24,5,'#ffffff');done();gang(X-520,Y+190,1.3,.9,{lat:-1,c:'#4fae6a'});const q=clamp((h-.3)/.5);at(X-10,lerp(330,360,q),2.5);box(-58,-120,116,210,'#8a4a2c',20);box(-46,-60,92,110,'#ffe9c8',6);path('M-28-120V-160H28V-120Z','#c9d6d2');done();if(q>0&&h<1.5)giotMoHoi(X-6,lerp(470,660,pow(clamp((h-.5)/.6),2)),1.0*(1-clamp((h-1.1)/.2)),'#5ab4ee');done();g.restore()}vignette(.22,'#4a1a0a')},
'con-lau'(s){const w=s.on('The warming of today',.9,.3,inOut),y=s.on("and it can't wait",1.0,.4,inOut);
  if(w<1){// một con đường: loài vật mới đi hơn nửa, phần trước mặt còn dài hơn
    const p=seg(s.t,.1,s.at('The warming of today')-.3,inOut);bg('#2f8ab4','#9ad4dc','#ffe4b8');camera(lerp(620,1010,p),lerp(600,540,p),lerp(1.75,1.03,p));sun(1880,300,150,{halo:2});hills(560,'#8fc4a4',{amp:40,seed:9});hills(620,'#6ab08a',{amp:26,seed:12});box(-W,650,3*W,900,'#4f9a78');box(-W,735,3*W,96,'#3a3a5a');box(-W,735,3*W,10,'#6a6a8a');for(let i=0;i<26;i++)box(-60+i*84,778,44,9,i*84<860?'#ffd34a':'#8a8aa8',4);
    // từ con vật đầu tiên tới người: 60 phần; từ đây tới lúc biển rút: 100 phần
    const Xn=760;path(`M${Xn-7} 560h14v180h-14z`,'#ffffff');path(`M${Xn+7} 560L${Xn+110} 590L${Xn+7} 622Z`,K.do);const di=s.t*22,con=(x,f)=>{at(x+6*sin(s.t*2+x),790-abs(sin(s.t*5+x))*7,0,1);f();done()};
    con(120,()=>{oval(0,0,46,24,'#c98a5a');for(let i=0;i<5;i++)curve(-30+i*15,-20,-26+i*15,0,-30+i*15,20,'#8a5a3a',5);for(const d of[-1,1])curve(40,d*8,66,d*18,84,d*26+4*sin(s.t*8),'#8a5a3a',4);eyes(28,-8,6,{gap:2.6,look:[.7,0]})});con(258,()=>{fish(0,-20,.62,{c:'#5a7ae0',f:'#ffb04a'})});con(396,()=>{path('M-70 0Q-110-10-126-34Q-90-30-60-34Q-40-86 20-84Q52-86 60-150Q66-184 100-180Q132-170 122-146L92-138Q96-70 60-36L50 0H26L20-24H-20L-28 0H-52L-50-26Z','#4fae6a');eyes(98,-164,7,{gap:2.2,look:[.7,0]})});con(548,()=>{path('M-60 0V-60Q-50-92 0-90Q40-92 56-76Q66-130 100-120Q112-110 100-96Q110-60 76-50L60-44V0H40V-36H-34V0Z','#a8784a');path('M96-108Q140-90 112-50','#a8784a',14);eyes(88,-104,6,{gap:2.3,look:[.7,0]})});at(706,812,0,.86);folk(1,0,0,1,{pose:'walk',look:[.8,-.2],c:{top:'#ff7a4a'}});done();
    // hai thước so độ dài
    const q=s.on('longer than',1.0,.3);if(q>0){line(100,930,lerp(100,Xn,clamp(q*2)),930,'#ffd34a',18);for(const x of[100,Xn])line(x,900,x,960,'#ffd34a',10);if(q>.5){const e=lerp(Xn+30,1870,(q-.5)*2);line(Xn+30,930,e,930,'#ffffff',18);line(Xn+30,900,Xn+30,960,'#ffffff',10);line(e,900,e,960,'#ffffff',10)}}done()}
  if(w>0){// nghiêm: thành phố đêm, xe, ống khói. nhiệt kế bên cửa sổ nhích quá vạch
    g.save();fade(w);khungDay();const h=max(0,s.hit('The warming of today'));bg('#101a34','#3a2f50','#a8584a');const ro=s.on('is a different thing',1.5,-.2,inOut);camera(lerp(lerp(430,960,ro),1190,y),lerp(lerp(800,540,ro),600,y),lerp(lerp(2.3,1.03,ro),2.35,y));glow(620,760,760,'#ff9a5a',.4);for(const[x,H1]of[[180,430],[330,350],[1700,410]]){path(`M${x-44} 900L${x-28} ${900-H1}H${x+28}L${x+44} 900Z`,'#2a2238');box(x-29,900-H1,58,16,'#c9584a');smoke(x,900-H1,{n:14,h:460,w:56,c:'#6a5868',sp:.14,lean:190})}city(880,{c:'#1c2240',n:17,h:330,seed:23,lit:.5});box(-W,860,3*W,600,'#141a30');
    // dòng xe hai chiều
    for(let j=0;j<2;j++){box(-W,900+j*80,3*W,64,'#222a44');for(let i=0;i<11;i++){const d=j?-1:1,x=((i*210+d*s.t*(150+20*j))%2310+2310)%2310-180,yy=934+j*80;box(x-52,yy-26,104,28,['#5a6a8a','#8a5a5a','#4a7a7a'][i%3],10);box(x-30,yy-46,58,26,['#5a6a8a','#8a5a5a','#4a7a7a'][i%3],10);dot(x-28,yy+4,10,'#0a0f1e');dot(x+28,yy+4,10,'#0a0f1e');dot(x+d*52,yy-14,7,'#fff0b8');dot(x-d*52,yy-14,7,'#ff4a3a');g.save();fade(.22);poly([[x+d*54,yy-18],[x+d*170,yy-40],[x+d*170,yy+16],[x+d*54,yy-8]],'#fff0b8');g.restore();for(let k=0;k<3;k++){const u=frac(s.t*.9+k/3+i*.2);g.save();fade(.35*(1-u));dot(x-d*(60+40*u),yy-6-26*u,6+14*u,'#8a7a88');g.restore()}}}
    // nhiệt kế: từ đúng vạch xanh nhích lên
    const t=lerp(15,16.4,clamp((h-.6)/4)),NY=430;nhietKe(1190,NY,.72,0,{t:lerp(15,16.5,clamp((h-.6)/4.4))});const nong=s.on('We are the ones',1.4,.1);if(nong>0){glow(1190,NY+470*.72,170+22*sin(s.t*5),'#ff5a3a',.55*nong);glow(1190,NY+302*.72,120+16*sin(s.t*5),'#ff7a4a',.5*nong*(.6+.4*y))}done();if(y>0)dim(.1*y);g.restore()}vignette(.34,'#0a0a1a')},
'cai-o-nho'(s){const d=s.on('A shade',.9,.35,inOut),e=s.on("Earth wouldn't need",.8,.3,inOut),r=s.hit('one ray');
  if(e<1){// khay mổ: lần này dụng cụ là thật, găng nhặt tấm che bé
    camera(lerp(960,900,d),lerp(560,500,d),lerp(1.05,1.75,d),lerp(.07,0,d));bg('#0c3a4a','#17606e','#0a2f40');box(230,220,1480,720,'#04182466',70);box(210,190,1480,720,'#93a8a4',70);box(210,190,1480,700,'#dfe9e8',70);box(256,236,1388,610,'#bccfd0',46);for(let i=0;i<9;i++)box(256,250+i*66,1388,3,'#ffffff55');
      at(400,540,.08);path('M-34 230V-60Q-34-200 40-280L44 230Z','#7d9492');path('M-34 230V-60Q-34-200 40-280L20 230Z','#f7fbf6');box(-40,60,90,180,'#24586e',12);done();at(1330,560,-.1);kimTuThap(0,-40,1.1);done();at(1530,540,.1);g.beginPath();g.ellipse(0,0,64,200,0,0,TAU);fill('#7d9492');g.beginPath();g.ellipse(-8,0,56,188,0,0,TAU);fill('#fff3c4');oval(-20,-50,20,90,'#ffffff',.1);done();at(640,560,-.15);box(-30,-240,60,430,'#e85a4a',14);box(-18,-270,36,40,'#c9d6d2');line(0,190,0,280,'#7d9492',12);done();
      const n=outCubic(clamp((s.hit('A shade')+.1)/1.0)),ny=lerp(560,470,n);softShadow(985,700,170*(1-.3*n),40,.35);oChe(985,ny,170+30*n,1,{bep:lerp(.55,.9,n),mat:1});if(s.t>.3)gang(lerp(1900,1215,outCubic(clamp((s.t-.3)/1.6))),lerp(1100,ny+190,outCubic(clamp((s.t-.3)/1.6))),1.05,-.7);done()}
  if(e>0){// mười tia nắng: chín tia qua, một tia bị giữ
    g.save();fade(e);khungDay();troiVu({seed:571,c:['#0a1c3a','#1a4a74','#4a9ab4'],neb:['#ffb04a','#2f86c4','#5ab4c4']});camera(960,540,1.04+.02*s.p);sun(-150,540,430,{halo:1.8});const X=1470,Y=540,R=280,ch=830;const k=s.on('Just hold back',.9,.3,inOut);
    for(let i=0;i<10;i++){const y=540+(i-4.5)*58,giu=i===3?k:0,x1=lerp(X-sqrt(max(0,R*R-(y-Y)**2))-6,ch-26,giu);line(270,y,x1,y,i===3&&k>.5?'#ff9a4a':'#ffe08a',16);for(let j=0;j<4;j++){const q=frac(s.t*.7+j/4+rand(i)),x=lerp(270,x1,q);line(x,y,min(x1,x+46),y,'#ffffff',9)}if(giu<.5)dot(x1,y,15,'#fff6d0');else{glow(ch-20,y,70,'#ff9a4a',.8);spark(ch-24,y,30,'#ffffff',s.t*2)}}
    emGai(X,Y,R,{look:[-.8,-.1],smile:1,open:r>0?.35:0});if(k>0){at(ch,540,0,.34,1);oChe(0,0,330*k,1,{bep:1,rot:0,thua:1});done()}done();tag(1470,930,'9 / 10',{p:clamp(r*2.2)*1,size:84,b:'#2f86c4'});g.restore()}vignette(.22,'#06182a')},
'lich-kham'(s){const f=s.on('One should fall',.9,.25,inOut),n=s.hit('Three new probes'),t=s.hit('tasting');
  if(f<1){// ba tàu mới nối nhau vòng tới
    troiVu({seed:581,dx:s.t*50,c:['#04141f','#0c3448','#1f6470']});camera(960,540,1.05);kim(1700,900,620,{look:[-.9,-.6],mat:'to',ho:.3,ph:s.t*.02,quang:.7});g.save();fade(.6);g.setLineDash([30,24]);g.lineDashOffset=-s.t*80;for(let i=0;i<3;i++){curve(-100,300+i*230,700,150+i*200,1300-i*70,420+i*130,'#8fe6f0',6)}g.restore();
    for(let i=0;i<3;i++){const u=outCubic(clamp((n+.9-i*.35)/1.7)),p=quad([-300,300+i*230],[600,170+i*200],[[1010,250],[760,520],[430,800]][i],u),z=[1.05,1.2,1.35][i];at(p[0],p[1]+10*sin(s.t*1.8+i*2),-.06+.05*sin(s.t+i),z);const c=['#ffd34a','#17b3a3','#ff7a4a'][i];for(const d of[-1,1]){box(d>0?70:-300,-34,230,68,'#1f4a94',6);for(let k=0;k<5;k++)line((d>0?70:-300)+k*46+23,-34,(d>0?70:-300)+k*46+23,34,'#5a8ad8',4);line((d>0?70:-300),0,(d>0?300:-70),0,'#5a8ad8',4)}box(-70,-74,140,148,'#dbe6ea',20);box(20,-74,50,148,'#aebfca',20);box(-70,40,140,20,c,6);if(i===0){dot(0,-104,50,'#c9d6d2');dot(-8,-112,38,'#eef6f2')}else if(i===1){path('M-80-90Q0-160 80-90Z','#eef6f2');line(0,-120,0,-170,'#93a8a4',7);dot(0,-172,9,K.do)}else{box(-100,-120,200,34,'#eef6f2',8);for(let k=0;k<6;k++)line(-84+k*34,-118,-84+k*34,-90,'#aebfca',4)}eyes(-6,-12,17,{gap:2.9,look:[.8,.4],seed:i});mouth(-6,22,22,{smile:.9});done()}done()}
  if(f>0){// từ trong mây ngước lên: quả cầu rơi qua, lướt bóng các tàu cũ
    g.save();fade(f);khungDay();const h=max(0,s.hit('One should fall')+.5),v=h*760,sau=clamp(h/4.6);bg(mix('#fff0b8','#d9682a',sau),mix('#ffc94f','#a83a20',sau),mix('#e79a30','#6a1a20',sau));camera(960,540,1.04);roiMay(v*.45,[mix('#ffe9a8','#d9682a',sau),mix('#ffd970','#b8401f',sau)],{n:8,seed:31,z0:.4,z1:.8,a:.75});
    // bóng những tàu đi trước, mờ như ký ức
    for(let i=0;i<4;i++){const y=1500-frac(v*.00032+i*.27)*2000;g.save();fade(.3);at([260,1660,430,1500][i],y,0,.62);venera(0,0,1,{mat:0,c:'#fff3d0'});done();g.restore()}
    const Y=520+18*sin(h*2.4),lac=.1*sin(h*2.1);at(960,Y,lac);for(const d of[-250,-110,110,250])line(d*.9,-330,d*.2,-110,'#fff6d8',6);path('M-300-320Q-270-500 0-510Q270-500 300-320Q230-364 150-320Q80-364 0-320Q-80-364-150-320Q-230-364-300-320Z','#ff7a4a');path('M0-510Q270-500 300-320Q230-364 150-320Q110-460 0-510Z','#c9482a');path('M-150-320Q-110-460 0-510Q110-460 150-320Q80-364 0-320Q-80-364-150-320Z','#fff3d0');dot(6,8,142,'#5d7472');dot(0,0,138,'#dbe6ea');clip(()=>g.arc(0,0,138,0,TAU),()=>{dot(60,60,130,'#aebfca');dot(-20,-24,122,'#e4eeee');box(-160,56,320,16,'#ff7a4a')});ring(0,0,136,'#93a8a4',8);for(let i=0;i<8;i++)dot(cos(i*.785)*118,sin(i*.785)*118,6,'#93a8a4');eyes(0,-26,30,{gap:2.9,look:[0,.7]});
      // lè lưỡi nếm không khí
      const le=clamp((t+.25)/.3);mouth(0,30,64,{smile:.8,open:.5+.3*le});if(le>0){const l=70*outBack(le)+8*sin(h*8);path(`M-24 44H24V${44+l}Q24 ${72+l} 0 ${72+l}Q-24 ${72+l}-24 ${44+l}Z`,'#ff6b81');line(0,50,0,50+l*.8,'#d9445f',5);for(let i=0;i<6;i++){const u=frac(h*1.1+i/6);co2(lerp([-420,420,-300,340,-160,200][i],0,u),lerp(330,44+l,u),17*(1-.5*u),u*5+i)}}done();
    roiMay(v,[mix('#fff6d8','#c2501f',sau),mix('#ffe08a','#8a2a1a',sau)],{n:6,seed:18,z0:1.5,z1:2.3,a:.92,mep:1});done();g.restore()}vignette(.28,'#3a0f1c')},
'hoc-nghe'(s){const b=s.on('But this is how',.9,.3,inOut),r=s.on('to be ready',1.4,.4,inOut);
  if(b<1){// rất rộng: ba khoang tí xíu trước một hành tinh khổng lồ
    troiVu({seed:591,dx:s.t*10,c:['#030d18','#0a2a3c','#1a4a58']});const z=lerp(1.3,1.02,seg(s.t,-.2,s.at('But this is how'),inOut));camera(960,540,z);kim(1180,620,470,{ho:.7,look:[-.7,0],ph:s.t*.012,quang:.9});for(let i=0;i<3;i++)khoang(i,430+i*78,500+[60,-10,70][i],.36,{look:[.9,0],lua:.6});done()}
  if(b>0){// từ sau lưng ba bác sĩ: ngồi bên giường, lau trán. xa xa một chấm xanh
    g.save();fade(b);khungDay();const h=max(0,s.hit('But this is how'));camera(lerp(960,1120,r),lerp(540,470,r),lerp(1.04,1.2,r));troiVu({seed:593,dx:s.t*5,c:['#04101c','#0c2c40','#1f5058']});kim(720,430,400,{ho:.6*(1-.4*clamp(h/5)),look:[.2,.7],mat:'met',ph:s.t*.01,quang:.8,mk:.95});
    // khăn mát lau trán
    const lau=sin(h*2.2);at(720+130*lau,190+14*abs(lau),.12*lau);box(-92,-40,184,84,'#e8f6fa',20);box(-92,16,184,12,'#8fd4ec',5);done();for(let i=0;i<3;i++)giotMoHoi(560+i*150,270-40*(i===1),1.3*(1-clamp(h/4)),'#fff2a8');
    const lung=(i,x,y,z,o={})=>{at(x,y+7*sin(T*1.6+i*2),o.rot||0,z);softShadow(0,150,140,30,.3);for(const d of[-1,1]){at(d*52,122,PI+d*.12,.3);flame(0,0,1,{c:['#17a8c4','#8fe6f0','#ffffff'],seed:i+d});done()}const[a,c]=o.tay||[150,40],L=o.L||84;limb(104,34,a,c,L,L,-1,'#dbe7e3',18);dot(a,c,30,K.xanh);limb(-104,34,-150,60,84,84,1,'#dbe7e3',18);dot(-150,60,30,K.xanh);dot(0,0,126,'#a9c0be');dot(-3,-5,122,K.trang);path('M-122 22Q0 66 122 22C114 84 62 122 0 122C-62 122-114 84-122 22Z',BS[i].c);box(-52,-10,104,92,'#7d9492',18);box(-44,-2,88,76,'#c9d6d2',14);for(let k=0;k<3;k++)box(-32,12+k*20,64,8,'#7d9492',4);oval(0,-58,78,44,'#7d9492');oval(0,-58,70,38,'#17586a');if(i===2)for(const[u,v]of[[-26,-50],[0,-62],[26,-50]])dot(u,v,22,'#f4f0ff');else oval(0,-46,36,28,i?'#f0683c':'#17b3a3');line(0,-122,0,-150,K.thepD,6);dot(0,-156,9,BS[i].c);done()};
    // chấm xanh nhỏ phía xa
    const q=clamp(r*1.2);glow(1500,250,150*q,'#5ab8ff',.8);if(q>0)emGai(1500,250,lerp(10,46,q),{face:1,look:[-.6,.3]});
    lung(1,300,860,1.75,{rot:.06});lung(0,1090,850,1.9,{tay:[(720+130*lau+70-1090)/1.9,(214-850-7*sin(T*1.6))/1.9],L:235});if(r<.5)lung(2,1610,860,1.75,{rot:-.12});else khoang(2,1610,860,1.75,{look:[-.1,-.9],lua:.5,smile:1});
    done();g.restore()}vignette(.34,'#030d18')},
'muoi-lam'(s){const a=s.on('Minus five',.35,.2),b=s.on('Ten',.45,.25),c=s.on('Fifteen',.5,.3),n=s.on('and nothing breaks',.9,.2,inOut),l=s.on('See you again',2.0,.5,inOut);
  if(l<1){// đúng cú lao của cảnh đầu, nhưng mây trắng, biển xanh
    const v=(s.t+max(0,s.t-1)*.4)*1500*(1-0*c)-900*pow(clamp(s.hit('Fifteen')+.3),2)*0,dung=clamp((s.hit('Right on')+.2)/.8),sd=dung>0?s.at('Right on')*2000+260*outCubic(dung):v;const t=lerp(lerp(lerp(-14,-5,max(a,.4*seg(s.t,0,1))),10,b),15,c)+.8*sin(s.t*9)*(1-dung)*.4;
    bg('#7cc4e8','#d4eef4','#fff6e4');camera(960,540,1+.05*s.p);const y0=lerp(60,370,outCubic(seg(s.t+.35,0,1.1,x=>x))),rot=.17+.035*sin(s.t*2.2)*(1-.7*dung),k=lerp(1.2,1.12,c);
    // khi dừng lại thì thấy biển dưới chân mây
    if(dung>0){const Y=lerp(1500,760,inOut(dung));bienLang(Y,['#5ac0e4','#1f7ab8'],{a:9});nuiKhien(1560,Y+10,700,110,'#8fb4c4');g.save();fade(.6);for(let i=0;i<9;i++)box(300-(120-i*8)+20*sin(s.t*2+i),Y+24+i*20,240-i*16,6,'#ffffff',3);g.restore()}
    roiMay(sd*.5,['#ffffff','#e4f2f6'],{n:7,seed:21,z0:.4,z1:.8,a:.75*(1-dung*.6)});if(dung<.6){g.save();fade(1-dung*1.6);speedLines({n:26,c:'#ffffff',a:.5,sp:1.7,ang:-PI/2,len:460});g.restore()}
    const gl=c*(.6+.2*sin(s.t*4));const Yv=nkY(15)*k;glow(880-sin(rot)*Yv,y0+cos(rot)*Yv,230,'#5ab8ff',gl);nhietKe(880,y0,k,rot,{t});const Y=nkY(t),u=[880+cos(rot)*(-74*k)-sin(rot)*Y*k,y0+sin(rot)*(-74*k)+cos(rot)*Y*k];
    if(n>0){at(880,y0,rot,k);at(150,-90,-rot,1);dom(0,0,.95,{dir:-1,look:[-.6,.5],glow:1,open:.4,lh:[90,-70],rh:[-86,-60+20*sin(s.t*8)]});done();done()}
    roiMay(sd,['#ffffff','#eaf6fa'],{n:6,seed:8,z0:1.5,z1:2.3,a:.94,mep:1});if(a>0)tag(u[0]-230,min(900,max(120,u[1]-6)),`${t<0?'−':''}${abs(round(t))}°C`,{p:a*clamp(1-6*l),size:84,b:'#1c6fd0',r:-.04});done()}
  if(l>0){// lùi rất xa: hai chị em, một vàng một xanh; ai khám lần tới vẫn quay lại
    g.save();fade(l);khungDay();const h=max(0,s.hit('See you again'));const z=lerp(1.5,1.0,inOut(clamp(h/4.2)));troiVu({seed:601,dx:-s.t*14,c:['#030d18','#0c2c40','#2a5a60'],neb:['#c98a24','#1f86e8','#0f6a78']});camera(960,540,z);sun(-170,1180,420,{halo:1.9});g.save();fade(.35);for(const[r,c]of[[1010,'#ffd98a'],[1430,'#8fd0ff']]){g.beginPath();g.arc(-170,1180,r,-1.5,.1);pen(c,5)}g.restore();
    kim(620,560,165,{ho:.35,look:[.9,-.2],mat:'to',ph:s.t*.02,quang:.7});emGai(1230,390,175,{look:[-.9,.25],open:.2+.2*sin(s.t*3)*clamp(h-1)});const w=.45*sin(s.t*5);at(1230+175*.84,390-175*.5,.6+w*.5,.7);for(let i=0;i<5;i++)dot(12+i*5,-i*34,32+(i===4?26:0),'#ffffff');done();
    // chiếc nhiệt kế nhỏ bay về phía cô chị, chậm rãi
    const p=quad([1080,520],[930,300],[770,500],smooth(clamp(h/6)));glow(p[0],p[1],70,'#8fd0ff',.5);nhietKe(p[0],p[1],.13,2.2-.6*clamp(h/6),{t:15});done();g.restore()}
  vignette(.26,'#062038')}
});

})();
