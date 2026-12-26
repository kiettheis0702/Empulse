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
// ===== VẬT VÀ NHÂN VẬT RIÊNG CỦA PHIM =====
const TOM='#ec4530',TOM2='#b4242e',TOM3='#ff7a55',CHAM='#2a3192',CHAM2='#171b5c',CHAM3='#0d1040',KEM='#fff2d8',KEM2='#f0d0a0',DONG='#f0a93c',DONG2='#b5661f';
const L0=(n,k)=>max(0,floor(n))%k;                                  // chỉ số an toàn, không bao giờ âm
// ---------- ĐẦU BẾP. Gốc tọa độ ở giữa hai bàn chân, cao khoảng 560 ----------
function bep(x,y,s=1,o={}){
  const {dir=1,look=[.3,0],smile=.7,open=0,mood=0,lean=0,soot=.35,nga=0,di=null,bob=0,ao=0,shut,lid=0,mo=0,kinh=0}=o,t=T,A1=o.bac?'#e6ecfa':KEM,A2=o.bac?'#aab6da':'#e8c89c',A3=o.bac?'#c2cce8':'#f3ddb4';
  at(x,y,0,s*dir,s);if(o.bong!==false)softShadow(0,6,128,24,.4);
  const wk=di!=null,w=wk?di*.052:0,hip=-88-(wk?abs(sin(w))*9:0)-bob;
  for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=wk?46*cos(q):d*38,fy=wk?-max(0,sin(q))*30-10:-10,c=d>0?'#1b2168':'#262d86';if(o.ngoi){limb(d*36,hip,118+d*16,-64,62,66,-1,c,46);limb(118+d*16,-66,112+d*20,-10,30,30,-1,c,40);path(`M${88+d*20} 6h54q12-4 6-18q-12-16-34-14h-26z`,d>0?TOM2:TOM)}
    else{limb(d*36,hip,fx,fy-14,46,48,-1,c,48);path(`M${fx-28} ${fy+14}h64q12-4 6-20q-14-18-40-16h-30z`,d>0?TOM2:TOM);path(`M${fx-28} ${fy+14}h64q8-3 8-10h-72z`,'#4a0f2a')}}
  at(0,hip,lean);const br=1+.012*sin(t*2.3);g.scale(1,br);
  const LH=o.lh||[-128,-46+4*sin(t*2)],RH=o.rh||[128,-46+4*sin(t*2+1)];
  const tay=(sx,h,b,c1,c2,truoc)=>{const p=limb(sx,-166,h[0],h[1],82,82,b,c1,42);const a=atan2(p[1]+166,p[0]-sx);dot(p[0],p[1],21,o.gang||'#f0a878');dot(p[0]-6,p[1]-7,8,o.gang?lite(o.gang,.3):'#ffc79c');return p};
  const BL=o.bl??(LH[1]<-190?-1:1),BR=o.br??(RH[1]<-190?1:-1);if(!o.trTruoc)tay(-70,LH,BL,o.bac?'#9aa6cc':'#e3c49a');
  // thân
  path('M-74-186C-116-160-128-60-112 6C-104 44 104 44 112 6C128-60 116-160 74-186C40-204-40-204-74-186Z',A1);
  path('M30-199C62-200 116-166 122-70C126-20 116 24 88 34C60 42 44 40 44 40C84-20 86-140 30-199Z',A2);
  for(let i=0;i<3;i++)for(const d of[-1,1]){dot(d*24,-140+i*38,8,TOM2);dot(d*24-2,-142+i*38,4,'#ff9a78')}
  // tạp dề chàm
  path('M-108-30C-60-16 60-16 108-30C120-6 118 34 104 60C60 78-60 78-104 60C-118 34-120-6-108-30Z',CHAM);path('M44-20C70-22 92-25 108-30C120-6 118 34 104 60C86 68 60 72 40 73Z',CHAM2);box(-40,2,80,46,'#3d46b8',10);line(-32,12,32,12,'#8f97ff',3);line(18,8,30,-34,'#c9d2e8',6);oval(32,-40,9,13,'#e8eefc',.3);
  // khăn cổ
  path('M-58-190C-30-166 30-166 58-190L50-206H-50Z',TOM);path('M-6-172L-34-134L-6-140L4-120L16-172Z',TOM2);
  // đầu
  at(0,-262,o.dau||0);
  path('M-70-20C-92-8-90 30-66 34Z','#40203a');path('M70-20C92-8 90 30 66 34Z','#40203a');dot(-74,14,15,'#e08a5c');dot(74,14,15,'#d07a50');
  path('M-74-14C-78-84 78-84 74-14C82 74 34 84 0 84C-34 84-82 74-74-14Z','#f6b083');path('M34-62C76-46 80-10 76 16C78 72 34 84 4 84C54 66 66-4 34-62Z','#e39466');
  oval(-46,34,17,11,'#ff6d5a88');oval(46,34,17,11,'#ff6d5a77');
  if(soot>0){g.save();fade(min(1,soot*1.5));oval(-50,-6,20,11,'#4a2a3a99',.5);oval(38,54,24,9,'#4a2a3a88',-.4);if(soot>.6){oval(4,-34,40,12,'#4a2a3a88',.1);oval(56,4,14,24,'#4a2a3a88')}g.restore()}
  const E=min(1,abs(mood));eyes(8,-4,19,{gap:2.7,look,shut:shut??blink(t,3),lid,lidc:'#e39466'});
  for(const d of[-1,1]){const dy=mood<0?(d<0?-9:9)*0:0;const xx=8+d*26,yy=-38-mood*7;g.beginPath();g.moveTo(xx-19,yy+(mood<0?(d<0?-6:10)*E:(d<0?6:0)*E));g.quadraticCurveTo(xx,yy-9,xx+19,yy+(mood<0?(d<0?10:-6)*E:(d<0?0:6)*E));pen('#40203a',10)}
  oval(12,22,12,9,'#e07c50');mouth(10,42,44,{smile,open,c:'#5a1830',lw:7});
  if(mo>0)for(let i=0;i<2;i++){const u=frac(t*.7+i*.5);g.save();fade(mo*sin(u*PI));path('M0-14C10 0 10 12 0 12C-10 12-10 0 0-14','#8fe6ff');g.translate(0,0);oval(-64+i*130,-20+u*60,7,11,'#8fe6ff');g.restore()}
  if(kinh>0){g.save();fade(kinh);for(const d of[-1,1]){dot(8+d*30,-4,30,'#2a1a3a');dot(8+d*30,-4,23,'#6a3fd0');path(`M${-8+d*30}-14l22-6l-10 26z`,'#c9b0ff')}line(-70,-10,-50,-6,'#2a1a3a',9);line(68,-10,86,-6,'#2a1a3a',9);g.restore()}
  // mũ: phồng, cháy sém dần theo soot
  at(0,-58,-.05+nga+.03*sin(t*1.9));
  path('M-66-4C-120-40-122-116-66-122C-62-172 8-184 26-146C64-174 124-140 106-92C122-62 96-26 66-4Q0 18-66-4Z',A1);path('M26-146C64-174 124-140 106-92C122-62 96-26 66-4H20C70-46 76-112 26-146Z',A2);curve(-30,-28,-44,-70,-34,-104,'#e0bd90',5);curve(16,-28,20,-70,12,-112,'#e0bd90',5);
  if(soot>0){g.save();fade(min(1,soot*1.6));path('M-66-122C-62-172 8-184 26-146C10-150-4-140-14-128C-28-136-50-128-66-122Z','#4d2b3d');path('M106-92C120-66 104-40 88-26C84-50 92-70 80-84C88-92 98-92 106-92Z','#4d2b3d');if(soot>.5){path('M-20-140L-4-108L12-138L28-112L30-146C14-160-6-156-20-140Z','#2c1730');dot(56,-116,13,'#2c1730');dot(56,-116,8,CHAM2)}for(let i=0;i<3;i++)line(-60+i*30,-128-8*(i%2),-50+i*30,-122,'#ff8a3a',3);g.restore();
    for(let i=0;i<4;i++){const u=frac(t*.35+i/4);g.save();fade(.5*soot*sin(u*PI));dot(-20+22*sin(u*5+i)+i*18,-150-u*110,9+20*u,'#b9a8d8');g.restore()}}
  path('M-72-22Q0 2 72-22L68 14Q0 34-68 14Z',A1);path('M30-14Q54-17 72-22L68 14Q50 21 26 24Z',A2);line(-70,8,68,8,TOM,7);
  done();done();
  if(o.trTruoc)tay(-70,LH,BL,A3);
  const r=tay(70,RH,BR,A3);if(o.cam){g.save();g.translate(r[0],r[1]);o.cam();g.restore()}if(o.camL){g.save();g.translate(LH[0],LH[1]);o.camL();g.restore()}
  done();done()}
// ---------- GIÁM KHẢO BÓNG ĐÈN. Gốc ở mép bàn, giữa thân ----------
function denGK(x,y,s=1,o={}){const {lit=0,dir=1,look=[.1,.1],lid=.42,smile=-.25,open=0,mood=-.4,nghieng=0,shut,run=0,them=0}=o,t=T;const L=clamp(lit);
  at(x,y,0,s*dir,s);const LH=o.lh||[-150,-14],RH=o.rh||[150,-14];
  const tay=(sx,h,b)=>{limb(sx,-170,h[0],h[1],118,118,b,'#8f2369',46);const d=min(1,40/hypot(h[0]-sx,h[1]+170));const p=limb(sx,-170,h[0],h[1],118,118,b,'#0000',1);
    // găng trắng dài
    const mx=sx,my=-170;const dd=min(hypot(h[0]-mx,h[1]-my),235.5),a=atan2(h[1]-my,h[0]-mx),k=clamp(dd/236,-1,1),B=a+b*Math.acos(k),ex=mx+cos(B)*118,ey=my+sin(B)*118;line(lerp(ex,p[0],.12),lerp(ey,p[1],.12),p[0],p[1],KEM,38);line(lerp(ex,p[0],.2),lerp(ey,p[1],.2)+8,p[0],p[1]+8,'#e6cda6',14);dot(p[0],p[1],24,KEM);dot(p[0]-6,p[1]-8,10,'#ffffff');return p};
  if(L>0){glow(0,-480,700*L+60,'#ffdf5a',.8*L);glow(0,-480,360,'#fff3a0',.7*L)}const BL=o.bl??(LH[1]<-200?-1:1),BR=o.br??(RH[1]<-200?1:-1);
  if(!o.trTruoc)tay(-84,LH,BL);
  // áo choàng mận
  path('M-150 60C-150-90-130-196-60-214H60C130-196 150-90 150 60Z','#a82a78');path('M20-214H60C130-196 150-90 150 60H70C96-60 86-170 20-214Z','#7a1a5c');path('M-34-210L0-60L34-210Z','#5c1148');for(let i=0;i<3;i++)dot(0,-46+i*34,8,DONG);
  // vòng ngọc
  for(let i=0;i<9;i++){const a=PI*(.12+.76*i/8);dot(cos(a)*62,-206+sin(a)*52,9,i%2?'#ffe9c0':'#fff8e8')}
  // cổ xếp nếp
  at(0,-226,nghieng*.5);for(let i=0;i<13;i++){const a=-PI+(i+.5)*TAU/13;oval(cos(a)*84,sin(a)*25+4,27,19,i%2?KEM:'#f0d6ae',a)}oval(0,-2,78,24,'#dcb98c');
  // đầu bóng đèn
  at(0,-6,nghieng+(run?run*.03*sin(t*40):0));
  for(let i=0;i<4;i++){box(-40+i*1.5,-26-i*17,80-i*3,15,i%2?DONG2:DONG,7);box(-34+i*1.5,-24-i*17,26,5,'#ffe09a',3)}
  const OFF='#6f7cc0',c1=mix(OFF,'#ffd23a',L),c2=mix('#4a5599','#ffb01f',L),c0=mix('#a9b6ea','#fff6b8',L);
  const kinh='M-44-84C-52-124-142-160-142-256C-142-346-74-396 0-396C74-396 142-346 142-256C142-160 52-124 44-84Z';
  path(kinh,c2);path('M-44-84C-52-124-142-160-142-256C-142-346-74-396 0-396C56-396 104-368 126-322C118-200 40-170 20-84Z',c1);
  g.save();g.clip(P(kinh));g.save();fade(.35);path('M-116-300C-104-352-64-376-24-380C-60-350-86-316-92-270C-94-240-120-250-116-300Z',c0);g.restore();
  // dây tóc
  const fl=them>0?them*(.4+.6*abs(sin(t*23)*sin(t*9.1))):0,fc=mix(mix('#2f376e','#ff9a2a',fl),'#ffffff',L);if(fl>0)glow(0,-318,110,'#ff9a2a',.6*fl);line(-26,-90,-42,-296,mix('#39427f','#b36a10',L),7);line(26,-90,42,-296,mix('#39427f','#b36a10',L),7);g.beginPath();g.moveTo(-42,-296);for(let i=0;i<=40;i++){const u=i/40;g.lineTo(-42+84*u+13*sin(u*TAU*4),-318+13*cos(u*TAU*4)+4*sin(t*3))}g.lineTo(42,-296);pen(fc,9);g.restore();
  // mặt
  eyes(0,-222,27,{gap:3,look,lid:L>.5?0:lid,lidc:mix('#5561a8','#ffb928',L),shut:shut??blink(t,8)});for(const d of[-1,1]){for(let i=0;i<3;i++)line(d*(40+22+i*2),-236+i*9,d*(40+42+i*3),-250+i*12,'#1b0b3a',5);const yy=-268-(mood>0?10*mood:0);g.beginPath();g.moveTo(d*16,yy+(mood<0?12*-mood:2));g.quadraticCurveTo(d*42,yy-12,d*72,yy-(mood<0?6*-mood:-4));pen('#1b0b3a',9)}
  // kính gọng vàng
  for(const d of[-1,1]){g.beginPath();g.ellipse(d*41,-220,37,34,0,0,TAU);pen(DONG,7);line(d*74,-236,d*100,-256,DONG,7)}curve(-8,-222,0,-232,8,-222,DONG,7);
  mouth(0,-162,44,{smile,open,c:mix('#1b0b3a','#7a2a00',L),lw:8});if(o.son!==0&&open<.05)oval(0,-160,13,4,'#c93a6b');
  done();done();if(o.trTruoc)tay(-84,LH,BL);const r=tay(84,RH,BR);if(o.cam){g.save();g.translate(r[0],r[1]);o.cam();g.restore()}done()}
// nĩa hai răng, trông như phích cắm. Gốc ở giữa cán
function nia(x,y,s=1,r=0,o={}){at(x,y,r,s);path('M-9 110Q0 126 9 110L7-20H-7Z','#c8d2ee');path('M0 118Q8 118 9 110L7-20H0Z','#8f9bc8');path('M-36-20C-36-44 36-44 36-20C36 6 14 10 7 14H-7C-14 10-36 6-36-20Z','#dfe6fa');path('M8-38C30-36 36-32 36-20C36 6 14 10 7 14Z','#a5b0da');for(const d of[-1,1]){box(d*21-8,-104,16,76,'#f7d27a',6);box(d*21+1,-104,7,76,'#c98f2e',4);dot(d*21,-90,3.4,'#7a4a10')}if(o.tia>0){for(let k=0;k<2;k++){g.beginPath();g.moveTo(-20,-98);for(let i=1;i<5;i++)g.lineTo(-20+i*8.4,-98+(rand(i+k*7+floor(max(0,T)*14))-.5)*28);g.lineTo(20,-98);pen(k?'#ffffff':'#7fe6ff',k?3:7)}glow(0,-98,60*o.tia,'#7fe6ff',.8)}done()}
// bàn giám khảo. gốc: giữa mép trên
function banGK(x,y,s=1,o={}){at(x,y,0,s);path('M-430 10H430L392 400H-392Z',TOM2);path('M-430 10H430L424 70H-424Z','#8c1a2c');for(let i=0;i<9;i++){const a=-388+i*86.5;path(`M${a} 74h60l-4 300h-52z`,i%2?TOM:'#d43a2c')}box(-452,-16,904,42,KEM,16);box(-452,8,904,18,KEM2,9);for(let i=0;i<16;i++){const on=(L0(T*4,3)===i%3);dot(-410+i*54.6,48,11,on?'#fff3b0':'#ffb84a');if(on)glow(-410+i*54.6,48,34,'#ffd24a',.6)}
  if(o.nia!==false){path('M150-18L330-24L346-8L142-4Z','#ffffff');path('M142-4L346-8L342 0L146 4Z','#d8c4a4');nia(244,-22,.86,PI/2-.03)}
  if(o.chuong!==false){at(-330,-18);path('M-40 0C-40-48 40-48 40 0Z',DONG);path('M8-37C34-32 40-14 40 0H14C24-14 20-28 8-37Z',DONG2);box(-48,-4,96,10,DONG2,5);dot(0,-42,8,DONG);done()}done()}
// ---------- NỒI. Gốc ở giữa đáy. rộng 300, cao 210 ----------
function noi(x,y,s=1,o={}){const {c=TOM,mood=.6,look=[0,.3],sag=0,hole=0,hot=0,sup=1,tilt=0,smile=-.4,open=0,run=0,mat=true,shut,seo=0,vung=null,mau=['#ff8a1f','#ffd23a','#fff7c9']}=o,t=T;const C2=dark(c,.28),C3=lite(c,.32);
  at(x+(run?run*5*sin(t*43):0),y,tilt+(run?run*.02*sin(t*37):0),s);
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*146,-150);g.bezierCurveTo(d*214,-168,d*214,-92,d*146,-104);pen(C2,24);g.beginPath();g.moveTo(d*146,-152);g.bezierCurveTo(d*208,-168,d*208,-98,d*146,-108);pen(C3,9)}
  const b=`M-156-206C-160-120-158-60-128-22C-108 4-60 ${2+sag*.6} 0 ${2+sag}C60 ${2+sag*.6} 108 4 128-22C158-60 160-120 156-206Z`;path(b,c);g.save();g.clip(P(b));path('M70-210H170V20H10C120-10 116-120 70-210Z',C2);path('M-140-190C-146-110-140-60-116-34C-100-40-110-120-100-196Z',C3);
  if(hot>0){g.save();fade(hot);box(-170,-90,340,120+sag,vgrad(-96,10+sag,alpha('#ffd23a',0),'#ffb02a','#fff3b0'));g.restore()}
  for(const [px,py] of(o.va||[])){box(px-22,py-18,44,36,lite(c,.12),6);for(const a of[[-15,-11],[15,-11],[-15,11],[15,11]])dot(px+a[0],py+a[1],3.4,KEM)}
  if(seo>0){g.save();fade(seo);path('M96-150L124-120L104-104L132-70L108-60L90-98L104-112L84-140Z','#3a1230');g.restore()}g.restore();
  if(hole>0){oval(0,sag*.8-2,70*hole,17*hole+sag*.09,'#ffd23a');oval(0,sag*.8,56*hole,11*hole+sag*.07,'#ffffff')}
  // miệng nồi
  oval(0,-206,166,36,C2);oval(0,-210,166,34,C3);oval(0,-208,150,27,'#3a0f2c');if(sup>0){g.save();g.beginPath();g.ellipse(0,-208,150,27,0,0,TAU);g.clip();oval(0,-208+(1-sup)*40,146,25,mau[0]);oval(-6,-206+(1-sup)*40,118,18,mau[1]);oval(-16+8*sin(t*2),-206+(1-sup)*40,64,9,mau[2]);g.restore()}
  if(mat){eyes(0,-124,21,{gap:3,look,shut:shut??blink(t,x*.01),mood:0});for(const d of[-1,1]){g.beginPath();g.moveTo(d*14,-160-(mood>0?10*mood:0));g.quadraticCurveTo(d*32,-168-(mood>0?4*mood:-6),d*54,-156+(mood>0?4*mood:-10));pen('#4a0f22',8)}mouth(0,-82,44,{smile,open,c:'#4a0f22',lw:8})}
  if(vung){at(vung[0],-214+vung[1],vung[2]||0);path('M-160 4C-150-60 150-60 160 4Z',c);path('M40-41C100-36 156-20 160 4H60C76-14 66-30 40-41Z',C2);box(-168,-2,336,14,C3,7);dot(0,-56,18,DONG);dot(-4,-61,7,'#ffe3a0');done()}
  if(o.moHoi>0)for(let i=0;i<3;i++){const u=frac(t*.8+i/3);g.save();fade(o.moHoi*sin(u*PI));oval(-104+i*104,-176+u*90,8,13,'#9fe9ff');g.restore()}done()}
// ---------- SÚP / PLASMA ----------
const VANG=['#ff6a1f','#ffb52a','#ffe75e','#fffbe0'],HONG=['#8a1fd0','#ff3f9e','#ff9ad0','#fff0fb'];
function plasma(x,y,r,o={}){const {c=VANG,seed=1,cold=0,mat=null,a=1,sy=1,tua=9,sp=1,amp=.1}=o,t=T*sp;if(r<=0)return;const K=i=>cold>0?mix(c[i],['#3b4a68','#5a6d8c','#8397b0','#b7c6d4'][i],cold):c[i];g.save();fade(a);
  if(cold<1)glow(x,y,r*1.95,K(1),.6*(1-cold));for(let i=0;i<tua;i++){const b=i/tua*TAU+t*.25+.3*sin(t+i*2),q=r*(1.02+.2*sin(t*2.3+i*1.7)),w=.24;g.beginPath();g.moveTo(x+cos(b-w)*r*.9,y+sin(b-w)*r*.9*sy);g.quadraticCurveTo(x+cos(b+.08)*q*1.02,y+sin(b+.08)*q*sy*1.02,x+cos(b+.3)*q*1.22,y+sin(b+.3)*q*1.22*sy);g.quadraticCurveTo(x+cos(b+.2)*q*.96,y+sin(b+.2)*q*.96*sy,x+cos(b+w)*r*.9,y+sin(b+w)*r*.9*sy);fill(K(0))}
  blob(x,y,r,K(0),{seed,t,amp,sy,n:16});blob(x-r*.02,y-r*.03,r*.86,K(1),{seed:seed+1,t:t*1.3,amp,sy,n:16});blob(x-r*.05,y-r*.05,r*.64,K(2),{seed:seed+3,t:t*1.6,amp:amp*1.3,sy,n:14});
  g.save();g.lineCap='round';for(let i=0;i<7;i++){const q=r*(.3+.09*i),b=t*(.7+.13*i)*(i%2?1:-1)+i*1.3;g.beginPath();g.ellipse(x,y,q,q*sy*.82,.3*i,b,b+1.1+.4*sin(t+i));pen(i%2?K(3):K(0),r*.035)}g.restore();blob(x-r*.06,y-r*.07,r*.34,K(3),{seed:seed+5,t:t*2,amp:amp*1.4,sy});
  if(mat)mat(x,y,r);g.restore()}
// dòng súp chảy theo danh sách điểm, bề rộng w
function dongSup(pts,w,o={}){const {c=VANG,t=T}=o;const P1=(k,q)=>{const n=pts.length,L=[],R=[];pts.forEach((p,i)=>{const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],h=atan2(b[1]-a[1],b[0]-a[0])+PI/2,m=w*k*(1+.16*sin(i*1.7-t*14+q)+.1*sin(i*.9-t*9));L.push([p[0]+cos(h)*m/2,p[1]+sin(h)*m/2]);R.unshift([p[0]-cos(h)*m/2,p[1]-sin(h)*m/2])});const A=[...L,...R];g.beginPath();g.moveTo(...A[0]);for(let i=1;i<A.length-1;i++)g.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);g.closePath()};
  P1(1.25,0);fill(alpha(c[0],.35));P1(1,1);fill(c[0]);P1(.74,2);fill(c[1]);P1(.46,3);fill(c[2]);P1(.18,4);fill(c[3])}
// ---------- HẠT ----------
function hat(x,y,r,k='p',o={}){const {face=true,look=[0,0],mood=0,smile=.2,open=0,rot=0,phong=0,shut}=o;const c={p:'#f2412f',n:'#f7e3bd',e:'#35d6ff'}[k]||k,C=dark(c,.26);at(x,y,rot,1+phong*.1,1-phong*.02);dot(0,0,r,C);dot(-r*.05,-r*.06,r*.93,c);clip(()=>g.arc(0,0,r*.98,0,TAU),()=>{g.save();fade(.5);g.beginPath();g.rect(-r,-r,2*r,2*r);g.arc(-r*.3,-r*.34,r*1.12,0,TAU,true);fill(C);g.restore()});oval(-r*.42,-r*.52,r*.24,r*.12,'#ffffffb0',-.6);
  if(k==='p'||k==='e'){const s=r*.15,yy=-r*.62;box(-s*1.5,yy-s*.42,s*3,s*.84,'#ffffff',s*.3);if(k==='p')box(-s*.42,yy-s*1.5,s*.84,s*3,'#ffffff',s*.3)}
  if(face){const q=k==='n'?'#5a3a2a':'#4a0a20';eyes(0,-r*.06,r*.19,{gap:2.7,look,shut:shut??blink(T,x*.013+r),iris:'#1b0b3a'});for(const d of[-1,1]){g.beginPath();g.moveTo(d*r*.1,-r*.3+(mood<0?r*.1:-r*.04));g.lineTo(d*r*.44,-r*.34-(mood<0?r*.08:-r*.05));pen(q,r*.075)}mouth(0,r*.36,r*.42,{smile,open,c:q});if(phong>0)for(const d of[-1,1])dot(d*r*.56,r*.26,r*.2*phong,'#ff9c86')}done()}
const KIEU={H:[['p',0,0]],D:[['n',.62,.16],['p',-.5,-.1]],T:[['n',.1,-.66],['n',.72,.36],['p',-.52,.22]],He:[['n',.52,-.56],['p',.62,.5],['n',-.62,.56],['p',-.5,-.5]]};
function nhan(x,y,r,k,o={}){at(x,y,o.rot||0);const a=KIEU[k];if(o.sang)glow(0,0,r*4*o.sang,'#ffe45e',.8);a.forEach(([q,u,v],i)=>hat(u*r,v*r,r*.86,q,{...o,rot:-(o.rot||0)+(o.lac||0)*sin(T*5+i),face:o.face===false?false:k==='He'?true:true}));done()}
// ---------- TRƯỜNG QUAY ----------
function _nguoiXem(x,y,s,i,tay){const da=['#ffb27d','#b9694c','#ffd0a1','#8b5148','#f39a72'][i%5],ao=['#ff6b4a','#4b57d8','#ffc24a','#36b8b0','#d8488f','#7a5bd8'][i%6],toc=['#2a1746','#50243a','#7a3a2a','#e0b04a','#1c123b'][(i*3)%5];at(x,y,0,s);if(tay)for(const d of[-1,1]){line(d*30,6,d*(44+8*(i%3)),-74-14*(i%2),ao,17);dot(d*(44+8*(i%3)),-82-14*(i%2),10,da)}path('M-46 60C-48 4-30-8 0-8C30-8 48 4 46 60Z',ao);path('M12-7C36-4 48 10 46 60H18C26 30 26 8 12-7Z',dark(ao,.22));if(i%3===0)oval(0,-40,35,34,toc);dot(0,-36,28,da);if(i%3===1)path('M-30-38C-34-76 34-76 30-38C18-54-14-56-30-38Z',toc);else if(i%3===2){path('M-27-46C-60-60-40-96-14-84C-4-104 34-98 30-78C52-72 44-46 27-46Z',KEM);box(-28,-52,56,12,KEM2,4)}else path('M-30-34C-34-74 34-74 30-34C16-52 0-56-30-34Z',toc);dot(-10,-36,3.6,'#1b0b3a');dot(11,-36,3.6,'#1b0b3a');if(tay){oval(0,-22,8,7,'#5a1830')}else curve(-8,-24,0,-18,8,-24,'#5a1830',3);done()}
function khanDai(o={}){const {hung=.3,y=0,toi=0,t=T}=o;const tay=hung>.6?1:0;for(let r=0;r<3;r++){const yy=430+r*92+y;g.save();for(const nua of[0,1]){const b=hung*16*abs(sin(t*(4.2+.5*r)+r*1.3+nua*1.9));stamp(`khan-${r}-${tay}-${nua}`,-40,yy-130-b,2000,230,()=>{g.translate(40,130);for(let i=0;i<20;i++){if(i%2!==nua)continue;_nguoiXem(i*103+(r%2)*50-20,0,.86+.1*r,i*7+r*3+1,tay)}})}
    g.restore();box(-60,yy+34,2040,66,['#2b2670','#332c86','#3b329a'][r]);box(-60,yy+34,2040,8,'#6a5fe0');for(let i=0;i<20;i++)dot(20+i*100+(r%2)*50,yy+66,6,'#ffcf6a')}if(toi>0){g.save();fade(toi);box(-60,250+y,2040,480,CHAM3);g.restore()}}
function denRoi(x,y,ang,o={}){const {c='#fff2b8',w=170,h=1100,a=.3}=o;at(x,y,ang);g.save();fade(a);poly([[-22,20],[22,20],[w,h],[-w,h]],vgrad(0,h,c,alpha(c,.0)));g.restore();path('M-34-34H34L42 22H-42Z','#23265e');path('M6-34H34L42 22H12Z','#141640');oval(0,24,42,12,c);box(-6,-62,12,30,'#3a3f8c');done()}
function gian(y=70,o={}){stamp('gian',-40,y-46,2000,92,()=>{g.translate(40,46);line(-60,-26,2000,-26,'#4a4fae',12);line(-60,26,2000,26,'#383c90',12);for(let i=0;i<34;i++){line(i*60-20,-26,i*60+10,26,'#41469f',7);line(i*60+10,26,i*60+40,-26,'#41469f',7)}})}
// vòm mặt trời phía sau sân khấu
function vom(o={}){const {x=960,y=660,k=1,sang=1}=o;at(x,y,0,k);for(let i=0;i<22;i++){const a=PI+(i+.5)/22*PI,b=PI/22*.36;poly([[cos(a-b)*560,sin(a-b)*560],[cos(a)*700,sin(a)*700],[cos(a+b)*560,sin(a+b)*560]],i%2?TOM:DONG)}
  const V=[[560,'#6a1748'],[540,TOM2],[500,TOM],[430,'#ff7a3d'],[360,'#ffb23e'],[290,'#ffd86e']];for(const[r,c]of V){g.beginPath();g.arc(0,0,r,PI,TAU);g.closePath();fill(c)}for(let i=0;i<27;i++){const a=PI+(i+.5)/27*PI,on=L0(T*5,3)===i%3;dot(cos(a)*520,sin(a)*520,10,on?'#fffbe0':'#ffcf5a');if(on)glow(cos(a)*520,sin(a)*520,34,'#ffe06a',.7*sang)}done()}
function sanTron(y=900,o={}){const {c1=KEM,c2='#f06a4a',rx=1150,ry=250}=o;stamp('san-'+c1+c2+rx+ry,960-rx-40,y-ry-20,rx*2+80,ry*2+160,()=>{g.translate(rx+40,ry+20);oval(0,70,rx,ry,CHAM3);oval(0,40,rx,ry,TOM2);oval(0,20,rx,ry,DONG);clip(()=>g.ellipse(0,0,rx,ry,0,0,TAU),()=>{box(-rx,-ry,2*rx,2*ry,c1);const N=16;for(let i=-N;i<N;i++)for(let j=0;j<7;j++)if((i+j)%2){const y0=-ry+2*ry*pow(j/7,1.35),y1=-ry+2*ry*pow((j+1)/7,1.35),k0=.55+.45*(y0+ry)/(2*ry),k1=.55+.45*(y1+ry)/(2*ry),w=rx/8;poly([[i*w*k0,y0],[(i+1)*w*k0,y0],[(i+1)*w*k1,y1],[i*w*k1,y1]],c2)}g.save();fade(.35);oval(0,ry*.9,rx,ry*.8,'#7a1a40');g.restore()})})}
function phimTruong(o={}){const {hung=.3,k=1,toi=0,san=true,vomK=1,vomY=660,khan=true,den=1}=o;bg(CHAM3,'#2a2378','#5a2f9a');for(let i=0;i<9;i++){g.save();fade(.35);box(-100+i*240,-200,120,1000,'#1a1a58');g.restore()}if(khan)khanDai({hung,toi:.12+toi*.5});vom({k:vomK,y:vomY});gian(64);if(den)for(let i=0;i<6;i++)denRoi(170+i*316,110,(.32-.128*i)+.12*sin(T*.7+i*1.4),{a:.24*den*(1-toi)});if(san)sanTron(960)}
// quầy bếp. gốc: giữa mép trên. lo = 0..1 lỗ thủng trên mặt
function quayBep(x,y,s=1,o={}){const {w=1000,lo=0,h=250,c=CHAM,lua=true}=o;at(x,y,0,s);box(-w/2+20,20,w-40,h,c,18);box(-w/2+20,20,w-40,46,dark(c,.3),12);const n=round(w/125);for(let i=0;i<n;i++){const a=-w/2+40+i*(w-80)/n,ww=(w-80)/n-14;box(a+7,84,ww,h-90,lite(c,.12),12);box(a+7,84,ww,14,lite(c,.26),7);if(i%3===1){box(a+18,116,ww-22,h-152,'#12144a',10);g.save();fade(.6+.3*sin(T*7+i));box(a+26,150,ww-38,h-196,'#ff8a2f',8);g.restore()}else dot(a+ww*.82,170,8,DONG)}
  box(-w/2,-14,w,40,KEM,14);box(-w/2,8,w,18,KEM2,9);if(lo>0){oval(0,2,110*lo,14*lo,'#3a0f2c');ring(0,0,1,'#0000',1);g.save();g.beginPath();g.ellipse(0,2,112*lo,15*lo,0,0,TAU);pen('#ff8a2f',7);g.restore()}
  done()}
function mayQuay(x,y,s=1,o={}){const {rot=0,c='#0f1140'}=o;at(x,y,0,s);line(0,40,-120,520,c,24);line(0,40,120,520,c,24);line(0,40,10,520,c,24);at(0,0,rot);box(-150,-90,300,150,c,22);box(-130,-76,120,22,'#2a2f86',8);path('M-150-50L-230-84V54L-150 22Z','#191c5c');oval(-232,-14,16,68,'#4b57d8');box(40,-150,120,70,c,12);box(54,-138,90,46,'#5fd8ff',6);dot(120,20,10,L0(T*2,2)?'#ff3b3b':'#5a1030');done();done()}
function dauKhan(y=1080,o={}){const {n=9,hung=.3,c='#14133f'}=o;for(let i=0;i<n;i++){const x=(i+.5)*W/n+30*sin(i*3),b=hung*22*abs(sin(T*4.4+i*1.7)),yy=y-b;at(x,yy,0,1.5+.2*(i%3));path('M-70 90C-72 10-40-4 0-4C40-4 72 10 70 90Z',c);dot(0,-34,36,c);if(i%3===0)path('M-32-50C-70-66-46-112-16-98C-4-120 38-112 34-90C58-84 50-52 30-50Z',c);if(i%3===1)dot(20,-70,20,c);if(hung>.6&&i%2)for(const d of[-1,1])line(d*46,20,d*66,-90,c,22);done()}}
function phaoGiay(n,t,o={}){const {seed=1,x0=0,w=W,sp=1}=o;if(t<0)return;for(let i=0;i<n;i++){const k=rand(seed+i),u=t*(.28+.25*rand(i+7))*sp-k*.9;if(u<0||u>1.25)continue;const x=x0+rand(seed+i*3)*w+50*sin(t*2+i),y=-60+u*1200;at(x,y,t*3+i,1,cos(t*6+i)||.1);box(-11,-7,22,14,[TOM,DONG,'#5fd8ff',KEM,'#d8488f'][i%5],3);done()}}
// tia điện biểu tượng
function tiaDien(x,y,s=1,o={}){const {c='#ffe14a',r=0}=o;at(x,y,r,s);path('M12-60L-34 10H-4L-14 60L36-14H4Z',dark(c,.35));path('M8-62L-38 8H-8L-18 58L32-16H0Z',c);path('M8-62L-38 8H-22L4-34Z',lite(c,.5));done()}
// thìa/vá múc: gốc ở tay cầm, chĩa theo r
function va(x,y,s=1,r=0,o={}){at(x,y,r,s);line(0,0,0,-190,'#8b98c8',15);line(-3,0,-3,-190,'#dfe6fa',6);path('M-52-196C-50-250 50-250 52-196C50-150-50-150-52-196Z','#aab6de');oval(0,-206,50,17,'#eef2ff');if(o.sup){oval(0,-205,42,12,'#ff8a1f');oval(-4,-206,28,7,'#ffe75e');glow(0,-206,80,'#ffb52a',.7)}done()}
// ---------- CÁP dưới gầm bàn ----------
function capDien(pts,w,o={}){const {c='#2b2f3e',t=T,sang=.6}=o;g.save();g.lineJoin='round';const v=()=>{g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)g.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);g.lineTo(...pts[pts.length-1])};v();pen(dark(c,.45),w*1.1);v();pen(c,w);g.save();g.translate(-w*.06,-w*.2);v();pen(lite(c,.22),w*.3);g.restore();v();g.setLineDash([w*.12,w*.9]);g.lineDashOffset=-t*w*2.4;pen(alpha('#ffe14a',sang),w*.7);g.setLineDash([]);g.restore()}
// ---------- TOKAMAK mở nắp ----------
function tokamak(x,y,s=1,o={}){const {c=HONG,cuon=1,plas=1,mo=1}=o,t=T;at(x,y,0,s);const E=(rx,ry,yy,c1,w)=>{g.beginPath();g.ellipse(0,yy,rx,ry,0,0,TAU);pen(c1,w)};
  // nửa sau vỏ
  oval(0,40,640,250,'#1a2068');oval(0,20,620,236,'#2f3aa8');oval(0,14,560,200,'#141852');
  const cuonD=(a,truoc)=>{const cx=cos(a)*430,cy=sin(a)*150+4,k=.78+.3*(sin(a)*.5+.5),sx=max(.16,abs(cos(a+PI/2))*.35+.65*abs(cos(a)));at(cx,cy-20,0,k*sx*(cos(a)<0?-1:1),k);g.fillStyle=truoc?'#f0932c':'#b8621f';g.fill(P('M-108-170C-20-214 150-150 150 0C150 150-20 214-108 170ZM-76-128C-16-158 104-112 104 0C104 112-16 158-76 128Z'),'evenodd');g.beginPath();g.moveTo(-94,-150);g.bezierCurveTo(-14,-190,128,-130,128,0);pen('#ffd27a',12);done()};
  const N=14;if(cuon)for(let i=0;i<N;i++){const a=i/N*TAU+.12;if(sin(a)<0)cuonD(a,false)}
  if(plas>0){g.save();fade(plas);glow(0,0,560,c[1],.45);E(430,146,0,alpha(c[0],.8),150);E(430,146,-4,c[1],112);E(430,146,-8,c[2],66);E(430,146,-10,c[3],22);for(let i=0;i<26;i++){const a=i/26*TAU+t*1.6,b=a+.24;g.beginPath();g.moveTo(cos(a)*478,sin(a)*166-34*sin(i*1.9));g.quadraticCurveTo(cos((a+b)/2)*430,sin((a+b)/2)*146-10,cos(b)*384,sin(b)*126+34*sin(i*1.9));pen(i%2?c[3]:c[0],6)}g.restore()}
  // trụ giữa
  path('M-96-190H96V120C60 150-60 150-96 120Z','#5a68e0');path('M20-190H96V120C80 136 50 144 20 146Z','#343fb0');for(let i=0;i<6;i++)box(-96,-170+i*48,192,18,i%2?'#ffb23e':'#f08a2a',4);oval(0,-190,96,30,'#8f9bff');oval(0,-190,58,17,'#2c1470');
  if(cuon)for(let i=0;i<N;i++){const a=i/N*TAU+.12;if(sin(a)>=0&&mo<1.01&&(mo<=0||abs(cos(a))>.35+.0*mo))cuonD(a,true)}
  done()}
// nồi hỏng cũ, có lỗ thủng nham nhở ở bụng
function noiHong(x,y,s,r,c,i=0){at(x,y,r,s);noi(0,0,1,{c,sup:0,mat:false,sag:18});path('M-52-120L-24-146L6-128L40-142L58-104L36-70L48-44L6-34L-30-46L-60-72Z','#1b0c2c');path('M-52-120L-24-146L6-128L40-142L58-104L44-108L34-124L6-112L-22-128L-44-108Z',dark(c,.5));if(i%2)for(const d of[-1,1]){line(d*88-10,-134,d*88+10,-114,'#3a0f2c',6);line(d*88+10,-134,d*88-10,-114,'#3a0f2c',6)}done()}
// rèm nhung
function remNhung(o={}){const {c=TOM,x0=-60,x1=1980,y=-40,h=1000,n=16,mo=0}=o,ww=(x1-x0)/n;for(let i=0;i<n;i++){const nua=i<n/2?-1:1,k=nua<0?x0+i*ww*(1-mo):x1-(n-i)*ww*(1-mo),w=ww*(1-mo)+1,l=6*sin(T*.9+i);path(`M${k} ${y}H${k+w}V${y+h+l}Q${k+w/2} ${y+h+26+l} ${k} ${y+h+l}Z`,i%2?c:dark(c,.16));path(`M${k+w*.12} ${y}H${k+w*.34}V${y+h+6+l}H${k+w*.12}Z`,lite(c,.14));path(`M${k+w*.78} ${y}H${k+w}V${y+h+l}H${k+w*.78}Z`,dark(c,.34))}}
// MẶT TRỜI có mặt
function matTroi(x,y,r,o={}){const {look=[0,0],smile=.6,open=0,mood=0,shut,lid=0,mu=0,t=T,mat=true}=o;glow(x,y,r*1.8,'#ff8a2a',.55);g.save();g.translate(x,y);for(let k=0;k<2;k++){g.save();g.rotate(t*(k?-.09:.12));for(let i=0;i<20;i++){const a=i/20*TAU,q=r*(1.2+.07*sin(t*2+i*2.4)+(k?0:.08)),b=.15;g.beginPath();g.moveTo(cos(a-b)*r*.96,sin(a-b)*r*.96);g.quadraticCurveTo(cos(a-.02)*q*.98,sin(a-.02)*q*.98,cos(a+.1)*q,sin(a+.1)*q);g.quadraticCurveTo(cos(a+.12)*q*.9,sin(a+.12)*q*.9,cos(a+b)*r*.96,sin(a+b)*r*.96);fill(k?'#ffa52a':'#ff6a24')}g.restore()}g.restore();
  dot(x,y,r,rgrad(x-r*.25,y-r*.3,0,r*1.35,'#fff2a0','#ffcf3a','#ff9a26','#f2641e'));clip(()=>g.arc(x,y,r*.99,0,TAU),()=>{for(let i=0;i<18;i++){const a=rand(i+5)*TAU+t*.04,q=r*.93*sqrt(rand(i+19));g.save();fade(.3);oval(x+cos(a)*q,y+sin(a)*q,r*(.05+.12*rand(i)),r*.035,i%3?'#ff7a1f':'#fff3a0',a+1);g.restore()}});
  if(mat){for(const d of[-1,1])oval(x+d*r*.5,y+r*.2,r*.14,r*.085,'#ff5a3a77');eyes(x,y-r*.05,r*.15,{gap:3.6,look,lid,lidc:'#ffab2e',shut:shut??blink(t,5)});for(const d of[-1,1]){const X=x+d*r*.27,Y=y-r*.33-mood*r*.05;curve(X-r*.13,Y+(d<0?1:-1)*(mood<0?-r*.05:r*.03),X,Y-r*.06,X+r*.13,Y+(d<0?-1:1)*(mood<0?-r*.05:r*.03),'#8a2a12',r*.045)}mouth(x,y+r*.3,r*.34,{smile,open,c:'#8a2a12'})}
  if(mu>0){at(x-r*.1,y-r*.78,-.16,r/200*mu);path('M-120 20C-70-120 60-190 190-110C120-130 90-80 118 26Z',CHAM);path('M40-138C90-152 140-140 190-110C120-130 90-80 118 26H60C70-40 60-100 40-138Z',CHAM2);for(let i=0;i<5;i++)spark(-50+i*34,-30-26*(i%3),11,'#ffd86e');box(-136,8,270,40,KEM,20);dot(196+6*sin(t*2),-100,26,KEM);done()}}
// bát sứ đựng súp sao
function batSup(x,y,s=1,o={}){const {sang=1,cold=0}=o;at(x,y,0,s);if(sang>0)glow(0,-110,260*sang,'#ffb52a',.8*sang);if(sang>0&&o.qua!==false)plasma(0,-124,64*sang,{sy:.8,tua:8,cold});path('M-120-110C-112-30-60-6-46 0H46C60-6 112-30 120-110Z',KEM);path('M40-110H120C112-30 60-6 46 0H10C50-20 60-60 40-110Z','#e6c795');path('M-114-84Q0-56 114-84L110-66Q0-38-110-66Z',TOM);box(-50,-6,100,14,'#e6c795',5);g.save();g.beginPath();g.ellipse(0,-110,120,17,0,0,PI);pen('#ffffff',7);g.restore();done()}
// bong bóng khói hình thoại không lời
function donTien(x,y,s,c='#ffffff'){at(x,y,0,s);for(const[a,b,r]of[[-90,0,62],[-20,-34,78],[60,-16,70],[108,16,48],[-30,30,70],[50,34,58]])dot(a,b,r,c);dot(-96,92,20,c);dot(-122,132,11,c);done()}
// ánh viền lạnh ở mép phải giám khảo khi bóng tối: vẽ sau denGK, cùng gốc
function vienGK(x,y,s,a=1,c='#9db8ff',o={}){const {than=false,nghieng=0}=o;at(x,y,0,s);g.save();fade(a);if(than)path('M150 60C150-90 130-196 60-214',c,7);at(0,-226,nghieng*.5);at(0,-6,nghieng);g.translate(0,232);path('M44-316C44-356 142-392 142-488C142-578 74-628 0-628C-40-628-76-614-102-590',c,8);path('M118-440C130-456 132-474 132-490',lite(c,.5),5);done();done();g.restore();done()}
// mũ bếp cho đầu bếp trẻ (gắn vào folk qua hat)
function muTre(c=KEM){box(-46,-226,92,24,c,8);for(const[a,b,r]of[[-28,-246,26],[4,-256,32],[34,-244,25]])dot(a,b,r,c);box(-46,-210,92,8,TOM,3)}

// ==== src/10-mo.js
// ===== MỞ (1–7)
KZ.enter({'san-khau':{type:'wipe',dir:'up',len:.5},'giam-khao':{type:'wipe',dir:'left',len:.55},'luat':{type:'iris',x:960,y:430,len:.6},'cau-hoi':{type:'fade',len:.5}});
const MAU_NOI=[TOM,'#3aa7a0','#d8488f','#ffb23e','#5a68e0','#8a4fc0'];
KZ.film({
'noi-thung'(s){const m=s.hit('melted'),tb=s.hit('through the table'),fl=s.hit('through the floor')+.12,A=inOut((tb+.1)/.7),B=inOut((fl+.3)/.7),end=clamp((fl-.7)/1.6);
  const sh=shake(tb>0&&tb<.5?16*(1-tb*2):fl>0&&fl<.6?22*(1-fl/.6):2);const ag=s.on('Again',.18,.05);camera(960+sh[0]+110*ag*(1-A),lerp(lerp(505,960,A),1905,B)+sh[1],lerp(lerp(1.06+.2*ag*(1-A),1.0,A),1.06,B)+.04*s.p);
  phimTruong({hung:.25,san:true,vomY:640});
  // đầu bếp sau bàn
  const lo=m>0?1:.55;bep(350,1190,2.05,{soot:.75,look:[.8,A>.4?1:.15],mood:1,open:m>0?.9:.25,smile:-.5,mo:1,bong:false,lean:.05+.05*A,lh:[-86,-236],rh:m>-.1?[104,-250]:[150,-120],nga:.06*sin(T*5)});
  // bàn thép dài
  for(const x of[150,1790]){box(x-26,760,52,430,'#5c68b8');box(x+4,760,22,430,'#3f4a94')}box(120,1010,1700,26,'#6f7bd0');for(let i=0;i<5;i++){const x=760+i*210;box(x-52,960-(i%2)*16,104,52+(i%2)*16,['#ffb23e','#d8488f','#3aa7a0','#ff7a3d','#8a4fc0'][i],10);box(x-60,948-(i%2)*16,120,14,KEM2,6)}
  const hot=clamp(.45+s.t*.4),sag=lerp(26,74,smooth(s.t/1.2))+(m>0?26:0),hole=outBack(clamp(m/.28));
  // vũng súp trên mặt bàn
  const vung=clamp((m-.05)/.5);box(60,700,1800,62,'#c3cbee',14);box(60,734,1800,28,'#8b96d4',10);box(60,700,1800,10,'#eef2ff',5);
  if(vung>0){oval(1080,712,300*outCubic(vung),20*vung,'#ff6a1f');oval(1080,710,240*outCubic(vung),14*vung,'#ffb52a');oval(1080,708,150*outCubic(vung),8*vung,'#fff3a0')}
  const kg=tb>-.02;if(kg){const w=outBack(clamp(tb/.25));path(`M${1080-120*w} 700L${1080-86*w} 766L${1080+94*w} 766L${1080+124*w} 700Z`,'#2a0d2a');ring(1080,700,1,'#0000',1)}
  // sàn và hầm
  const FL=1190;box(-400,FL+8,2800,190,'#4a1838');for(let i=0;i<22;i++)poly([[-100+i*100,FL-2],[i*100,FL-2],[i*100-6,FL+34],[-106+i*100,FL+34]],i%2?KEM:'#f06a4a');box(-400,FL+34,2800,14,'#b9875a');for(let i=0;i<16;i++){box(-60+i*130,FL+48,118,64,i%2?'#8a5a3e':'#7a4c36',4);line(-50+i*130,FL+76,30+i*130,FL+80,'#6a3f2e',4)}box(-400,FL+112,2800,86,'#33204a');for(let i=0;i<9;i++)box(-20+i*240,FL+112,44,86,'#4a3060');
  const H0=FL+198;box(-400,H0,2800,1500,vgrad(H0,H0+1000,'#10424c','#0b2a3c','#07192c'));
  if(B>0){for(let i=0;i<12;i++)for(let j=0;j<7;j++){g.save();fade(.35);box(-40+i*180+(j%2)*90,H0+20+j*110,164,94,'#155460',6);g.restore()}
    line(-100,H0+70,2100,H0+70,'#e08a3a',30);line(-100,H0+62,2100,H0+62,'#ffb85e',8);for(let i=0;i<7;i++)box(120+i*300,H0+48,26,46,'#a85a26',5);line(1640,H0+70,1640,H0+900,'#3d8f96',36);line(1632,H0+70,1632,H0+900,'#66c0c4',8);
    for(let k=0;k<2;k++){box(60+k*1400,H0+300,360,18,'#7a4c36',4);for(let i=0;i<4;i++)noiHong(120+k*1400+i*82,H0+300,.26,.02*i,MAU_NOI[(i+k*2)%6],i)}
    g.save();g.beginPath();g.moveTo(1920,H0);g.quadraticCurveTo(1760,H0+20,1730,H0+200);for(let i=0;i<4;i++)g.moveTo(1920,H0),g.lineTo(1740+i*50,H0+200-i*22);for(let j=1;j<4;j++){g.moveTo(1920-46*j,H0+4);g.quadraticCurveTo(1904-30*j,H0+34*j,1920,H0+52*j)}pen('#8fd0d055',3);g.restore();
    const gl=clamp((fl-.35)/.4);glow(1080,H0+640,900,'#ff9a2a',.55*gl);
    // núi nồi thủng
    const DO=H0+880;box(-400,DO-10,2800,500,'#0a2233');box(-400,DO-10,2800,14,'#1f6a74');const row=[7,6,4,3];row.forEach((n,r)=>{for(let i=0;i<n;i++){const q=fl>.4?.03*sin(T*9+i+r)*exp(-(fl-.4)*2):0;noiHong(1080+(i-(n-1)/2)*206+(r%2)*24+20*(rand(i+r*9)-.5),DO-r*112+6,.78,(rand(i*3+r)-.5)*.5+q,MAU_NOI[(i*2+r)%6],i+r)}});
    if(gl>0){for(const[x,y,r]of[[1080,DO-430,190],[960,DO-300,120],[1230,DO-240,130],[860,DO-130,110],[1360,DO-60,120]]){const u=outCubic(clamp((fl-.4-abs(x-1080)/900)/.6));oval(x,y,r*u,26*u,'#ff6a1f');oval(x,y-3,r*.8*u,18*u,'#ffb52a');oval(x,y-5,r*.5*u,9*u,'#fff3a0')}for(let i=0;i<8;i++){const u=frac(T*.5+i*.13);g.save();fade(.8*(1-u));dot(900+i*52+30*sin(u*6+i),DO-430-u*330,8*(1-u)+3,'#ffd23a');g.restore()}}}
  // dòng súp
  if(m>0){const y1=tb<0?704:fl<.02?min(FL+10,760+2600*tb*tb+500*tb):min(H0+440,FL+10+(max(0,fl)*900+2600*fl*fl));if(y1>712||tb>=0){const n=14,p=[];for(let i=0;i<=n;i++){const y=lerp(640,y1,i/n);p.push([1080+7*sin(y*.012-T*12),y])}dongSup(p,96-14*A);
      if(tb>0&&fl<.02&&y1>=FL){oval(1080,FL,230*outCubic(clamp((tb-.5)/.5)),18,'#ff8a1f');oval(1080,FL-2,150*outCubic(clamp((tb-.5)/.5)),10,'#fff3a0')}
      if(fl>0){const w=outBack(clamp(fl/.25));for(const d of[-1,1])path(`M${1080+d*62} ${FL-4}l${d*40*w} 10l${d*8} 60l${-d*22*w} 40l${d*4} 84l${-d*30*w} 0z`,'#ff9a2a');glow(1080,FL+100,240,'#ff9a2a',.6)}
      if(y1>=H0+430)for(let i=0;i<12;i++){const u=frac(T*1.8+i/12),a=-PI*(.12+.76*rand(i));dot(1080+cos(a)*260*u,H0+440+sin(a)*200*u+240*u*u,13*(1-u)+3,VANG[i%4])}}}
  // kiềng ba chân rồi tới nồi
  for(const x of[850,1310]){line(x,520,x+(x<1080?-40:40),702,'#2a2f6e',22);line(x-5,520,x-5+(x<1080?-40:40),702,'#5a68c0',7)}line(836,520,1324,520,'#2a2f6e',18);
  noi(1080,548-(m>0&&m<.4?10*sin(m*40)*(1-m*2.5):0),1.82,{sag,hole:hole*.9,hot,mood:1,look:m>0?[0,.9]:[-.7,.2],open:m>-.05?.9:.2,smile:-.6,moHoi:1,run:m<0?1:.4,sup:1-.75*clamp(m/2.6),va:[[96,-92]]});
  if(m<.2)for(let i=0;i<3;i++){const u=frac(s.t*1.5+i/3);dot(1050+i*30,590+u*110,9,'#ffd23a')}burst(1080,706,m-.12,{n:22,r:420,size:20,dur:.7});burst(1080,760,tb,{n:20,r:360,size:18,dur:.7,grav:200});burst(1080,H0+430,fl-.45,{n:30,r:520,size:24,dur:.9,grav:120});
  done();vignette(.3)},
'san-khau'(s){const f=s.on('front-row',.7,.45,inOut),c=s.on('One chef',.5,.2),d=s.on('one dish',.5,.2),y=s.on('almost seventy',.6,.25,outBack),toi=.62*max(c,0);
  const zc=c*(1-d),zd=d*(1-clamp(y));camera(lerp(lerp(210,400,smooth(s.t/2.4)),lerp(lerp(960,470,zc),985,zd),f),lerp(lerp(500,535,smooth(s.t/2.4)),lerp(lerp(560,640,zc),660,zd),f),lerp(2.1,1.05+.5*zc+.62*zd,f));phimTruong({hung:f<.6?1:.75,toi,den:toi<.3?1:0});
  if(toi>0){denRoi(330,60,-.02,{a:.75*c,w:210,h:900});denRoi(990,60,0,{a:.75*d,w:250,h:830});for(const [x,q,yy]of[[340,c,955],[990,d,955]]){g.save();fade(.5*q);oval(x,yy,250,46,'#fff2b8');g.restore()}}
  quayBep(990,800,1,{w:620,h:190});at(990,790-26*abs(sin(d*PI)));noi(0,0,.95,{look:[-.8,-.3],mood:.5,smile:.4,va:[[-90,-70]],vung:[0,0,.03*sin(T*3)]});done();
  bep(340,960,1.12,{soot:.8,look:c>.5?[.2,-.1]:[.8,-.3],smile:1,open:c>.5?.3:.55,lh:[-150,-250+26*sin(T*7)],rh:c>.4?[120,-50]:[150,-246-24*sin(T*7)],mood:.4});
  // bảng năm hạ xuống
  if(y>0){const Y=lerp(-260,265,y),v=s.hit('almost seventy'),n=min(2026,1958+floor(68*smooth(clamp((v-.15)/1.3))));at(1535,Y);line(-190,-120,-190,-700,'#8f9bff',7);line(190,-120,190,-700,'#8f9bff',7);box(-270,-122,540,250,CHAM3,26);box(-256,-108,512,222,TOM,20);box(-236,-90,472,186,'#1c1147',14);for(let i=0;i<12;i++)dot(-240+i*43.6,-99,6,L0(T*6,3)===i%3?'#fff6c0':'#ffb23e');text(0,6,String(n),150,{c:'#ffd86e',w:900,qa:Y>150});done()}
  // cần cẩu máy quay
  const cx=lerp(-300,2350,clamp((s.t-2.3)/3.2));if(cx<2300){line(cx-60,1200,cx+240,330,'#0b0d33',34);mayQuay(cx+250,320,1.05,{rot:.12+.06*sin(T)})}
  done();
  // hàng ghế đầu: bạn cầm hộp bắp rang
  const u=outCubic(f);if(u>0){at(0,(1-u)*400);dauKhan(1100,{hung:.7,n:8});path('M690 1200C700 1010 1220 1010 1230 1200Z','#0b0c34');for(const x of[800,1120])line(x,1200,x+(x<960?70:-70),985,'#f0a878',64);path('M850 1100L828 880H1092L1070 1100Z',KEM);for(let i=0;i<4;i++)path(`M${844+i*68} 880h34l-4 220h-30z`,TOM);for(let i=0;i<17;i++)dot(850+i*14,872-16*(i%3)-(i%5)*5,21,i%3?'#fff0b8':'#ffd86e');for(const d of[-1,1])oval(960+d*122,1000,30,44,'#f0a878',d*.2);const j=frac(s.t*.7);if(j<.5)dot(960+60*j,850-180*sin(j*TAU),17,'#fff0b8');done()}
  if(f<1){g.save();fade(1-f);dauKhan(1120,{hung:1,n:7});g.restore()}vignette(.26)},
'mon-an'(s){const n=s.on('Not all',.5,.2),b=s.on('Just one',.75,.2,inOut),ct=s.on('power a city',1.0,.25),e=s.hit('power a city');
  camera(960+20*sin(s.t),lerp(540,560,b),1.02+.05*s.p+.1*b);bg('#0e1246','#3b2a86','#a0408a','#ff8a5a');stars({n:90,a:.8});
  // cửa phim trường mở ra thành phố
  city(830,{c:'#2a2a72',win:'#ffe07a',n:15,h:470,seed:3,lit:.02+.8*ct,dx:0});if(ct>0)glow(960,760,1000,'#ffd86e',.35*ct);city(860,{c:'#1b1c58',win:'#ffc24a',n:11,h:270,seed:9,lit:.02+.85*ct});
  for(const d of[0,1]){const x=d?1660:-60;box(x,-40,330,980,TOM2);for(let i=0;i<5;i++)box(x+i*66,-40,33,980,TOM);box(d?x:x+306,-40,24,980,DONG)}gian(60);
  box(-100,850,2120,300,'#f06a4a');for(let i=0;i<14;i++)poly([[i*160-100,850],[i*160-20,850],[i*200-300,1100],[i*200-400,1100]],KEM);box(-100,846,2120,12,DONG);
  // mặt trời thu nhỏ chui vào bát
  const R=lerp(430+8*sin(T*3),58,b),X=lerp(760-70*n*(1-b),1010,b),Y=lerp(420,694,b)-240*sin(b*PI)*.5;
  quayBep(1010,830,1,{w:560,h:210});if(b<1)matTroi(X,Y,R,{look:[.7,.1],smile:n>.3?-.4:.9,open:n>.3?.3:.5,mood:n>.3?.8:.2});
  if(b>.55)batSup(1010,826,1.15,{sang:clamp((b-.55)/.45)});
  const pu=(1-n)*(1-b);bep(lerp(lerp(1420,1330,n),1430,b),1010,1.45,{dir:-1,soot:.6,look:b>.6?[.6,.1]:[.7,-.4],lean:-.02+.16*(1-b)*(.6+.4*sin(T*6)*pu),lh:b>.6?[-120,-60]:[132,-200],rh:b>.6?[176,-150-26*abs(sin(T*5))*ct]:[150,-150],smile:b>.6?1:-.4,open:b>.6?.35*ct:.3,mood:b>.6?.5:-.7,mo:1-b,trTruoc:b<.6,bl:1,br:b>.6?1:-1});
  if(ct>0)rays(1010,700,{c:'#ffe07a',a:.12*ct,r:1200});burst(1010,690,s.hit('Just one')-.55,{n:18,r:300,size:16});
  // khán giả nhỏ reo ở mép dưới
  dauKhan(1130,{n:10,hung:.2+.7*ct});done();vignette(.24)},
'giam-khao'(s){const l=s.on('light bulb',.8,.55,inOut),pr=s.hit('pretty'),pi=s.on('She does',.6,.1),day=s.on('pretty',.5,-.12,inCubic),e=s.on('eats electricity',.7,.3),ee=s.hit('eats electricity');
  camera(lerp(1130,960,l)+30*e,lerp(800,520,l)-20*e,lerp(2.0,1.04,l)+.16*e);bg('#5c1148','#a02040');remNhung({c:'#c93434',n:15,h:900});
  for(const x of[250,1670]){line(x,640,x,1100,DONG2,22);line(x-5,640,x-5,1100,DONG,8);path(`M${x-120} 640L${x-70} 500H${x+70}L${x+120} 640Z`,KEM);path(`M${x+20} 500H${x+70}L${x+120} 640H${x+30}Z`,KEM2);glow(x,650,330,'#ffd86e',.5)}
  for(let i=0;i<9;i++){path(`M${i*240-60} -30Q${i*240+60} 150 ${i*240+180} -30Z`,'#e8452f');curve(i*240-60,0,i*240+60,150,i*240+180,0,DONG,12)}
  const go=max(0,sin(T*7))*(1-pi)*14;const fx=pr>-.1?clamp((pr+.1)/.22):0,px=lerp(lerp(2150,1330,outCubic(pi)),2300,day);
  denGK(940,850,1.24,{nghieng:.05*sin(T*.8)+.05*e,look:e>.2?[.2,.9]:pi>.2?[.9,.75]:[.1,.35],lid:e>.3?0:.42,mood:e>.3?.9:-.6,smile:e>.3?.9:-.3,open:e*.55,them:e,lh:[-172,-22-go],rh:pr>-.15&&day<1?[lerp(170,232,fx),lerp(-24,-52,fx)]:[172,-24-max(0,sin(T*7+1.2))*(1-pi)*14]});
  banGK(960,850,1.28,{});
  if(pi>0&&day<1){at(px,824,.1*day,1.15);oval(0,4,150,24,'#c9d2f0');oval(0,-2,150,22,'#ffffff');oval(0,-4,104,13,'#e3e9fb');path('M-70-6C-76-90-20-120 0-120C20-120 76-90 70-6Z','#ff8fb8');path('M-70-6C-50-40 50-40 70-6Z','#ffd0e2');for(let i=0;i<5;i++){at(-54+i*27,-70-24*sin(i*.8),i*.4);for(let k=0;k<5;k++)oval(cos(k*TAU/5)*13,sin(k*TAU/5)*13,10,7,i%2?'#ffd23a':'#ffffff',k*TAU/5);dot(0,0,7,TOM);done()}path('M0-120C-30-170-60-160-66-190C-20-186 0-160 0-120Z','#46b070');path('M4-120C20-176 54-172 70-196C66-156 34-130 4-120Z','#2f8f5a');for(let i=0;i<4;i++)spark(-120+i*80,-150-26*(i%2),14*(.6+.4*sin(T*6+i)),'#fff7c0',T);done()}
  if(e>0){const q=lerp(-300,560,outBack(e));at(q,822,0,1.2);oval(0,4,170,26,'#c9d2f0');oval(0,-2,170,24,'#ffffff');for(let i=0;i<6;i++)tiaDien(-90+i*36,-56-18*(i%2)-10*abs(sin(T*8+i)),.8,{r:-.3+i*.12});glow(0,-70,240,'#ffe14a',.55+.2*sin(T*18));done()}
  done();vignette(.32,'#2a0626')},
'luat'(s){const v=s.on('give back',.6,.2),k=s.on('whole kitchen',.7,.2),x=s.on('Only the extra',.7,.25),lt=s.on('light her up',.6,.1),h=s.hit('light her up');
  const q1=v*(1-k),q2=k*(1-x),q3=x;camera(lerp(lerp(lerp(700,1150,v),900,k),1250,q3),lerp(lerp(lerp(560,552,v),545,k),535,q3)-8*sin(s.t),lerp(lerp(lerp(1.34,1.17,v),1.06,k),1.18,q3)+.02*sin(s.t*.8));bg('#ffe9c2','#ffd9a0');for(let i=0;i<14;i++)for(let j=0;j<8;j++)dot(70+i*140+(j%2)*70,60+j*140,6,'#f5c27e');
  if(lt>0)rays(1610,430,{c:'#ffd23a',a:.4*lt,r:1100});
  for(const[x,y,r]of[[150,930,.2],[620,960,-.1],[1010,930,.15],[1290,130,-.2],[330,120,.1]]){at(x,y,r);box(-54,-8,108,16,'#f0c488',8);dot(54,0,30,'#f0c488');dot(-54,0,18,'#f0c488');done()}
  box(470,250,860,560,'#e9b978',46);box(456,232,860,560,CHAM,46);box(456,232,860,90,CHAM2,46);box(456,290,860,40,CHAM2);clip(()=>g.roundRect(456,232,860,560,46),()=>{box(456,650,860,160,'#f06a4a');for(let i=0;i<8;i++)poly([[470+i*120,650],[530+i*120,650],[500+i*140,800],[430+i*140,800]],KEM);for(let i=0;i<5;i++){const xx=520+i*180;line(xx,232,xx,300+20*(i%2),'#8f9bff',5);path(`M${xx-44} ${340+20*(i%2)}Q${xx} ${270+20*(i%2)} ${xx+44} ${340+20*(i%2)}Z`,[TOM,DONG,'#3ac0b0','#d8488f',TOM][i]);glow(xx,350+20*(i%2),90,'#ffe07a',.5)}box(490,440,170,220,'#7fd6e8',14);box(500,452,150,90,'#b5ecf6',8);box(500,552,150,98,'#a0e2ef',8);box(640,480,8,40,CHAM,4);box(640,580,8,40,CHAM,4)});
  if(k>0){g.save();g.setLineDash([34,22]);g.lineDashOffset=-T*60;g.beginPath();g.roundRect(436,212,900,600,56);g.globalAlpha*=k;pen('#f2245f',12);g.restore()}
  bep(735,770,.72,{soot:.4,look:[.7,.3],rh:[150+10*sin(T*5),-150],smile:.7});quayBep(990,690,.62,{w:620,h:150});noi(1000,682,.72,{look:[.4,-.2],mood:.2,smile:.6,run:.3});
  // tia điện đi vào: 4 mỗi lượt
  const V=(u,a,b)=>quad(a,[(a[0]+b[0])/2,a[1]-150],b,u);capDien([[-60,560],[120,610],[300,560],[470,570]],44,{c:'#4b3a6a',sang:1});for(let i=0;i<4;i++){const u=frac(s.t*.42+i/4);tiaDien(lerp(-40,470,u),500-60*sin(u*PI)-0,.9*sin(min(1,u*6)*PI/2)*(1-smooth((u-.88)/.12)),{r:.1*sin(T*5+i),c:'#5fd8ff'})}
  // món ăn trả ra: 4 xanh bù lại + phần dư vàng
  if(v>0)for(let i=0;i<5;i++){const u=frac(s.t*.42+i/5),du=i===4,q=V(u,[1010,520],du?[1590,470]:[1500,860]);const a=v*sin(min(1,u*6)*PI/2)*(1-smooth((u-.9)/.1));if(du&&x<=0)continue;tiaDien(q[0],q[1],(du?1.35:.9)*a,{r:.1*sin(T*5+i),c:du?'#ffd21f':'#5fd8ff'})}
  if(v>0){at(1500,900,0,outBack(v));path('M-120-70H120L96 70H-96Z','#3aa7a0');path('M40-70H120L96 70H50Z','#237a78');box(-132,-84,264,26,'#7fd6cf',10);const N=min(4,1+L0(s.t*1.2,5));for(let i=0;i<4;i++)tiaDien(-72+i*48,-10,.6,{c:'#5fd8ff'});done()}
  const L=lt*(1);at(1610,640,0,.98);if(x>0||true){denGK(0,0,.92,{lit:L,lid:lerp(.42,0,L),smile:lerp(-.3,1,L),open:.4*L,mood:lerp(-.5,.9,L),look:[-.7,L>.3?0:.4],lh:[-130,-20],rh:L>.3?[150,-300]:[130,-20],them:x*(1-L)});box(-190,-10,380,34,KEM,12);box(-170,20,340,60,TOM,10)}done();
  done()},
'chua-sang'(s){const D=max(.6,s.at('never lit')-.15),k=clamp(s.t/D)*2,f=L0(k,3),u=f<2?frac(k):0,no=s.on('Not once',.7,.2,inOut),nv=s.hit('never lit');
  if(no<1){
  if(f===0){ // thời gỗ lửa: máy đặt thấp dưới đĩa, giám khảo sừng sững
    bg('#5a2f16','#c98a42','#f0c880');camera(960+20*u,540,1.05,-.07+.02*u);for(let i=0;i<7;i++){box(i*330-150,-300,90,1600,'#7a4a22');box(i*330-150,-300,24,1600,'#a06a34')}box(-300,120,2600,70,'#6a3c1a');for(let i=0;i<4;i++){glow(200+i*520,80,240,'#ffd86e',.6);flame(200+i*520,110,.6,{seed:i})}
    const n0=sin(clamp(u*1.6)*PI);denGK(600,1190,2.15,{look:[.9,.5],lid:.42,mood:-.6,smile:-.45,open:.3*n0,nghieng:.05,lh:[-150,-20],rh:[196,-150-70*n0],cam:()=>{line(0,14,34,-64,'#dfe6fa',10);oval(42,-84,18,26,'#dfe6fa',.4)}});
    at(1430,960+16*sin(T*2),0,2.1);oval(0,16,240,40,'#4a2410');oval(0,0,236,40,'#e9c890');oval(0,-6,190,26,'#c79a5e');for(let q=0;q<4;q++){g.beginPath();g.ellipse(0,-34-q*24,120-q*16,30-q*4,0,0,TAU);pen(q%2?'#a86a34':'#d9984e',28)}for(let i=0;i<3;i++)curve(-60+i*60,-150,-80+i*60+20*sin(T*2+i),-190,-60+i*60,-230,'#fff2d888',10);done();done()}
  else if(f===1){ // nhìn thẳng từ trên xuống bàn tròn
    bg('#0f5a66');camera(960,540,1.0+.1*u,.1-.14*u);for(let i=-3;i<14;i++)for(let j=-2;j<9;j++)if((i+j)%2===0)box(i*170,j*170,170,170,'#147682');dot(800,620,560,'#0a3a44');dot(800,600,550,'#e8f4ee');dot(800,600,510,'#ff8a5a');dot(800,600,480,'#fff2d8');for(let i=0;i<8;i++){at(800+cos(i*TAU/8+.4)*380,600+sin(i*TAU/8+.4)*380,i);oval(0,0,60,60,'#ffffff');oval(0,0,40,40,['#ffd23a','#5ac0a0','#d8488f'][i%3]);done()}
    dot(700,640,212,'#00000022');dot(690,625,205,'#ffffff');dot(690,625,160,'#dfe6f6');for(let i=0;i<5;i++){g.beginPath();g.arc(690,625,120-i*22,.4+i,4.6+i);pen(i%2?'#ffd0a0':'#e8683a',26)}
    // giám khảo thấy từ đỉnh đầu
    const X=1330,Y=330;at(X,Y,2.45);oval(0,30,330,170,'#7a1a5c');oval(0,16,318,156,'#a82a78');for(let i=0;i<18;i++){const a=i/18*TAU;oval(cos(a)*188,sin(a)*188,44,30,i%2?KEM:'#f0d6ae',a)}done();const hx=lerp(980,840,sin(clamp(u*1.5)*PI)),hy=lerp(520,570,sin(clamp(u*1.5)*PI));limb(X-190,Y+60,hx,hy,250,250,1,'#8f2369',90);dot(hx,hy,48,KEM);line(hx,hy,hx-110,hy+50,'#8fa2d0',18);oval(hx-130,hy+58,42,28,'#dfe6fa',-.4);limb(X+60,Y+240,1240,840,220,220,-1,'#8f2369',90);dot(1240,840,48,KEM);
    dot(X,Y,172,'#4a5599');dot(X-10,Y-12,158,'#6f7cc0');dot(X-40,Y-50,90,'#8b98dc');g.beginPath();for(let i=0;i<60;i++){const a=i/59*TAU*3;g.lineTo(X+cos(a)*(18+i*.5)+20,Y+sin(a)*(18+i*.5)+20)}pen('#2f376e',8);for(const d of[-1,1]){at(X-118+d*46,Y+118+d*46,PI/4);oval(0,0,52,14,DONG);oval(0,0,40,7,'#fff6d8');done()}done()}
  else{ // cận cặp kính, món hồng phản chiếu trong mắt
    const m=clamp(nv+.15);bg('#4a5599','#6f7cc0');camera(960+30*sin(s.t),540,1.02+.14*smooth(m/1.6));for(let i=0;i<5;i++){g.save();fade(.3);line(-100+i*520,-100,-300+i*520,1200,'#8b98dc',90);g.restore()}
    for(const d of[-1,1]){const x=960+d*430;dot(x,560,330,'#3a4585');eye(x,560,290,{look:[-d*.25,.55-.35*smooth(m*1.4)],lid:.5+.12*sin(s.t*2),lidc:'#5561a8',shut:m>.75&&m<.95?1:0});g.save();fade(.95);for(let q=0;q<10;q++){const a=q/10*TAU+T;line(x-d*70+cos(a)*46,650+sin(a)*46,x-d*70+cos(a)*84,650+sin(a)*84,'#ff7ab0',12)}dot(x-d*70,650,40,'#ffb0da');g.restore();ring(x,560,342,'#b5661f',44);ring(x-4,555,342,DONG,30);g.beginPath();g.arc(x,560,342,PI*1.1,PI*1.5);pen('#ffe9a0',12);for(let i=0;i<4;i++)line(x+d*(300+i*14),380+i*46,x+d*(400+i*20),320+i*50,'#1b0b3a',18);line(x-250,200-(d<0?30:-30)*-1,x+250,200+(d<0?30:-30)*1,'#1b0b3a',34)}curve(860,540,960,470,1060,540,DONG,34);done()}
  vignette(.28)}
  if(no>0){g.save();g.beginPath();g.rect(-60,1120*(1-no)-40,2100,1300);g.clip(); // còn mình bà giữa rạp tối, ánh viền từ sau lưng
    bg('#0a0a30','#15144a');const o2=s.hit('Not once');camera(lerp(1010,1100,smooth(o2/2)),540,1.04+.12*smooth(o2/2.4));for(let i=0;i<7;i++){box(i*330-200,-100,120,1300,'#10103c')}g.save();fade(.55);poly([[1500,-80],[1640,-80],[1820,1100],[960,1100]],vgrad(-80,1100,'#5a78e0','#5a78e000'));g.restore();glow(1360,520,430,'#4a68e0',.6);
    box(-400,900,2800,400,'#0c0c34');box(-400,894,2800,8,'#3a4aa0');banGK(1310,860,.8,{nia:false});denGK(1310,860,.95,{look:[-.2,.1],lid:.5,mood:-.5,smile:-.35,shut:o2>.9&&o2<1.06||o2>1.2&&o2<1.36?1:undefined});vienGK(1310,860,.95,1);
    // chồng đĩa đã nếm
    for(let c=0;c<3;c++)for(let i=0;i<13-c*4;i++){const x=300+c*230+8*sin(i*2+c),y=900-i*27;oval(x,y,100,20,'#1c1f5c');g.beginPath();g.ellipse(x,y-3,98,17,0,PI*1.35,PI*2.02);pen('#6a86f0',5)}
    done();vignette(.32,'#04041c');g.restore()}},
'cau-hoi'(s){const w=s.on('And why',.7,.2,inOut),q=s.on('so hard',.5,.2),lv=s.hit('leave the kitchen');camera(lerp(620,1730,w),lerp(590,560,w),lerp(1.2,1.14,w)+.03*s.p);
  bg('#12305e','#1f6f86');for(let i=0;i<24;i++)for(let j=0;j<9;j++){g.save();fade(.22);box(i*120+(j%2)*60-60,j*120,112,112,'#2f94a4',8);g.restore()}
  // giá treo xoong chảo
  line(40,150,1080,150,DONG2,20);line(40,144,1080,144,DONG,8);for(let i=0;i<7;i++){const x=110+i*145,sw=.08*sin(T*1.4+i);at(x,150,sw);line(0,0,0,60,'#c8d2ee',7);if(i%3===0){line(0,56,0,150,'#8b98c8',14);dot(0,196,56,'#4a5599');dot(-6,190,42,'#6a76bd');if(i===3){dot(6,200,20,'#12305e')}}else if(i%3===1){at(0,150,PI);va(0,0,.6,0);done()}else{noiHong(0,190,.42,0,MAU_NOI[i%6],i)}done()}
  box(-200,900,3000,300,'#f06a4a');for(let i=0;i<24;i++)poly([[i*150-300,900],[i*150-225,900],[i*170-560,1130],[i*170-645,1130]],KEM);box(-200,892,3000,14,DONG);
  // cửa EXIT giăng mạng nhện
  const X=1575;box(X-190,290,380,620,'#0c2148',10);box(X-166,316,332,594,'#c93434',6);box(X-166,316,332,594,'#c93434');path(`M${X+40} 316H${X+166}V910H${X+70}Z`,'#a02232');for(const y of[350,620])box(X-130,y,260,230,'#e8583a',10);box(X-116,364,232,200,'#7fd6e8',8);path(`M${X-116} 520L${X+60} 364H${X+110}L${X-116} 564Z`,'#b5ecf6');dot(X+126,640,17,DONG);
  box(X-120,196,240,82,'#0b5a3a',14);box(X-112,204,224,66,'#22c06a',10);glow(X,238,230,'#3cff9a',.35+.12*sin(T*3));text(X,240,'EXIT',50,{c:'#ffffff',w:900});
  g.save();for(let k=0;k<2;k++){const sx=k?1:-1,ox=X+sx*190,oy=290;g.beginPath();for(let i=0;i<6;i++){const a=(k?PI:0)+(k?-1:1)*(.12+i*.26);g.moveTo(ox,oy);g.lineTo(ox+cos(a)*330,oy+sin(a)*330)}for(let j=1;j<6;j++){for(let i=0;i<6;i++){const a=(k?PI:0)+(k?-1:1)*(.12+i*.26),r=58*j;i?g.quadraticCurveTo(ox+cos(a+(k?.13:-.13))*r*.86,oy+sin(a+(k?.13:-.13))*r*.86,ox+cos(a)*r,oy+sin(a)*r):g.moveTo(ox+cos(a)*r,oy+sin(a)*r)}}pen('#e8f4ffcc',4)}g.restore();
  const sy=560+70*sin(T*1.1);line(X-60,316,X-60,sy,'#e8f4ff',3);dot(X-60,sy+16,20,'#2a1746');dot(X-60,sy+38,13,'#2a1746');for(const d of[-1,1])for(let i=0;i<4;i++)curve(X-60+d*14,sy+12+i*6,X-60+d*44,sy-10+i*12,X-60+d*40,sy+24+i*13,'#2a1746',5);eyes(X-60,sy+36,5,{gap:2.6});
  // thợ bếp xếp hàng đi vào, ngược chiều cửa ra
  if(w>0)for(let i=0;i<3;i++){const x=2570-i*225-190*w*outCubic(clamp((s.hit('And why')+.2)/4.5));bep(x,985,.86+.04*i,{dir:-1,soot:0,di:(s.t*110),look:[.6,.1],smile:1,mood:.3,trTruoc:true,bl:1,lh:[96,-140],rh:[116,-136]});noi(x-104,875,.42,{c:MAU_NOI[i+1],look:[-.5,0],mood:.4,smile:.7})}
  // đầu bếp ngồi trên nồi úp
  const nod=.05*sin(T*2);at(560,985);at(0,-118,PI,.92);noi(0,0,1,{sup:0,mat:false,c:TOM});done();path('M-44-120L-20-134L10-124L40-136L52-112L10-104Z','#1b0c2c');done();
  bep(560,985,1.28,{ngoi:true,bob:30,soot:.95,look:q>.5?[.3,-.8]:[.5,.5],mood:.9,smile:-.35,dau:nod,lh:[-60,-268-8*sin(T*9)*1],rh:[96,-70],nga:.02,bong:false,bl:-1});
  // khói mũ thành dấu hỏi
  if(q>0&&w<.9){g.save();fade(q*(1-w));at(840,430+8*sin(T*2),.05*sin(T*1.6),q);g.beginPath();g.arc(0,-60,72,PI*.95,TAU+PI*.35);g.quadraticCurveTo(10,34,4,66);pen('#d9f4ff',38);g.beginPath();g.arc(-6,-66,66,PI*1.0,PI*1.6);pen('#ffffff',14);dot(4,128,24,'#d9f4ff');done();g.restore()}
  done();vignette(.3)}
});

// ==== src/20-mat-troi.js
// ===== CÔNG THỨC GỐC: MẶT TRỜI (8–16)
KZ.enter({'bay-toi':{type:'push',dir:'up',len:.55},'loi':{type:'zoom',x:960,y:540,len:.6},'ghet-nhau':{type:'cut'},'mot-gam':{type:'flash',len:.4,c:'#fff7d0'},'bi-mat':{type:'wipe',dir:'right',len:.55},'khong-mua':{type:'push',dir:'left',len:.55}});
// tên lửa nồi áp suất, mũi hướng lên. gốc giữa thân
function tenLuaNoi(x,y,s,rot=0,o={}){const {lua=1}=o;at(x,y,rot,s);if(lua>0){for(const d of[-1,0,1]){at(d*62,118,PI,.72+(d?0:.3),(.9+.15*sin(T*31+d))*lua*(d?.9:1.3));flame(0,0,1.1,{seed:d});done()}}
  path('M-120 20L-206 130L-104 104Z',CHAM);path('M120 20L206 130L104 104Z',CHAM2);path('M-130-90C-136 20-120 90-90 116H90C120 90 136 20 130-90Z',TOM);path('M60-90H130C136 20 120 90 90 116H20C70 80 78-10 60-90Z',TOM2);path('M-112-74C-114 0-106 60-90 84C-84 40-96-20-88-76Z',TOM3);path('M-140-92C-120-190 120-190 140-92Z','#dfe6fa');path('M30-164C100-150 130-122 140-92H60C66-120 56-146 30-164Z','#a5b0da');box(-150,-104,300,28,'#f7fbff',12);box(-26,-196,52,36,DONG,8);dot(0,-204,16,TOM);
  for(const d of[-1,1])box(d*150-24,-70,48,26,CHAM,8);dot(0,0,66,'#dfe6fa');dot(0,0,54,'#123a6a');clip(()=>g.arc(0,0,54,0,TAU),()=>{at(-2,104,0,.36);bep(0,118,1,{soot:.5,bong:false,look:o.look||[0,-.5],smile:.9,open:.4,kinh:o.kinh||0});done()});g.beginPath();g.arc(0,0,48,PI*1.1,PI*1.45);pen('#ffffffcc',8);for(let i=0;i<8;i++)dot(cos(i*TAU/8)*60,sin(i*TAU/8)*60,4,'#8b98c8');done()}
// hộp thủy tinh một lít
function hopLit(x,y,s,ve,o={}){at(x,y,0,s);box(-104,-104,208,208,o.nen||'#ffffff22',18);clip(()=>g.roundRect(-104,-104,208,208,18),()=>ve());g.beginPath();g.roundRect(-104,-104,208,208,18);pen('#ffffff',9);line(-84,-60,-84,40,'#ffffffaa',9);path('M-60-108Q0-172 60-108','#ffffff',11);done()}
function _song(x,y,n,c,k){for(let i=0;i<n;i++){const u=frac(T*.8+i/n);g.save();fade(sin(u*PI)*k);const X=x+(i-(n-1)/2)*62,Y=y-u*130;g.beginPath();g.moveTo(X,Y+40);g.bezierCurveTo(X+24,Y+20,X-24,Y,X,Y-22);pen(c,10);g.restore()}}
function nenLoi(o={}){const {x=960,y=540,c=['#ff8a1f','#ffb52a','#ffe26a','#fff8d0']}=o;bg('#d9421a');for(let i=0;i<7;i++){blob(x,y,1250-i*165,mix(mix('#c2331c',c[0],min(1,i/2.5)),c[2],clamp((i-2)/4)),{seed:i+2,amp:.05,sp:.35,n:18})}glow(x,y,520,c[3],.95)}
KZ.film({
'bay-toi'(s){const k=s.on('One hundred and fifty',1.6,.2,inOut),d=s.on('straight down',1.1,.25,inCubic),dt=s.hit('straight down'),q=clamp(s.t/s.d);
  if(d<.98){bg('#120b46','#3b1a7a','#8a2a7a');stars({n:190,dx:-s.t*160,dy:s.t*40});nebula(['#5a1f9c','#d8488f','#ff8a3a'],{a:.42});const z=1+2.6*d;camera(lerp(960,1380,d),lerp(540,470,d),z);
    earth(lerp(240,-420,smooth(s.t/3.2)),lerp(960,1240,smooth(s.t/3.2)),440,{});
    const R=lerp(110,430,k);matTroi(lerp(1600,1400,k),lerp(260,460,k),R,{smile:.8,look:[-.8,.3],mood:.4,mat:R>150||true});
    for(let i=0;i<3;i++){const u=frac(s.t*.35+i/3);rock(lerp(2100,-200,u),160+i*330,34+i*14,{seed:i+2,rot:T+i,c:'#7a5aa0'})}
    const x=lerp(lerp(480,760,smooth(s.t/2.6)),1290,d),y=lerp(lerp(800,610,smooth(s.t/2.6)),480,d)+12*sin(T*2),sc=lerp(1.5,.5,d);tenLuaNoi(x,y,sc,lerp(.72,1.32,smooth(s.t/2.4))+.03*sin(T*3),{look:[.8,-.5]});
    if(k>0&&d<.3){const n=Math.round(150*smooth(clamp(s.hit('One hundred and fifty')/1.6)));tag(560,960,enNum(n*1e6)+' km',{p:k*(1-d*3),size:62,b:TOM,r:0})}done()}
  if(d>.45){const a=clamp((d-.45)/.3);g.save();fade(a);bg('#ff7a1f');const sp=max(0,dt)*1.5;for(let i=11;i>=0;i--){const u=frac((i/12)-sp*.45),r=60+1500*u*u,C=['#c9341a','#f2641e','#ff9a26','#ffc53a'][(i)%4];blob(960,540,r+80,C,{seed:i,amp:.09,n:14,sp:.5})}/* vòng xa trước */
    const L=[];for(let i=0;i<12;i++)L.push([frac((i/12)+sp*.45),i]);L.sort((a,b)=>b[0]-a[0]);for(const[u,i]of L)blob(960,540,40+1500*u*u,['#d23c1b','#f2641e','#ff9226','#ffb52e','#ffd23a','#ff9226'][i%6],{seed:i,amp:.1,n:14,sp:.5});glow(960,540,420,'#fff7c8',1);
    for(let i=0;i<34;i++){const an=rand(i)*TAU,u=frac(rand(i+4)+T*1.3),r0=120+1100*u*u;line(960+cos(an)*r0,540+sin(an)*r0,960+cos(an)*(r0+60+220*u),540+sin(an)*(r0+60+220*u),'#fff3b0',4+7*u)}
    tenLuaNoi(960+30*sin(T*5),600+14*cos(T*7),lerp(1.35,.8,clamp(dt/1.4)),.06*sin(T*6),{look:[0,-1],kinh:1});g.restore()}
  vignette(.25)},
'loi'(s){const h=s.on('fifteen million',.5,.2),q=s.on('Every second',.8,.25,inOut),n=s.on('six hundred million',.5,.2),qt=s.hit('Every second');
  if(q<1){camera(lerp(760,860,smooth(s.t/3)),lerp(560,520,smooth(s.t/3)),lerp(1.5,1.22,smooth(s.t/3.4)));nenLoi({x:1140,y:470});
  for(let i=0;i<84;i++){const u=frac(rand(i)+s.t*(.09+.05*rand(i+4))),a=rand(i+9)*TAU+u*5.2,r=lerp(1180,70,pow(u,.8)),x=1140+cos(a)*r,y=470+sin(a)*r*.72,z=lerp(26,11,u)*(.8+.5*rand(i+2));dot(x-cos(a+1.35)*z*1.4,y-sin(a+1.35)*z,z*.7,'#ff8a5a88');hat(x,y,z,'p',{face:false})}
  for(let i=0;i<7;i++){const c=frac(s.t*.9+i/7),a=i*2.4+floor(max(0,s.t*.9+i/7))*1.7,x=1140+cos(a)*130*rand(i+3),y=470+sin(a)*100*rand(i+5);if(c<.4){glow(x,y,170*(1-c/.4),'#ffffff',1);spark(x,y,64*(1-c/.4),'#ffffff',a)}}
  hat(lerp(1980,1560,smooth(s.t/2))+16*sin(T*2),860+14*cos(T*2.4),130,'p',{look:[-.7,-.6],mood:-.6,rot:.2*sin(T*1.6)});
  const gy=905+12*sin(T*1.5);line(90,gy,90,-200,'#5a1a2a',14);line(700,gy,700,-200,'#5a1a2a',14);box(30,gy,730,34,'#5a1a2a',8);for(let i=0;i<9;i++)box(44+i*80,gy+8,56,10,'#ffb23e',4);line(40,gy-170,750,gy-170,'#7a2a34',12);for(let i=0;i<5;i++)line(70+i*160,gy,70+i*160,gy-170,'#7a2a34',10);
  bep(350,gy+6,1.4,{bac:true,gang:'#aab6da',soot:.2,kinh:1,look:[.6,-.3],smile:.9,open:.2,rh:[178,-240],lh:[-110,-70],nga:-.05,cam:()=>{at(0,20,1.05);line(0,40,0,-250,'#8b98c8',15);path('M-46-296C-46-240 46-240 46-296Z','#dfe6fa');dot(0,-292,30,'#fff3a0');glow(0,-292,110,'#ffe75e',.8);done()}});
  done();tag(1330,130,'15,000,000 °C',{p:h*(1-s.on('Every second',.25,.55)),size:84,b:'#b3262b',r:-.02})}
  // nửa sau: đứng dưới chân thác hydro, đầu bếp bé tí trên giàn
  if(q>0){g.save();g.beginPath();g.rect(-60,-40,2100,1180*q);g.clip();bg('#8c1c14','#f0601e','#ffd05a');const qz=smooth((qt+.2)/2.6);camera(lerp(860,930,qz),lerp(330,560,qz),lerp(1.42,1.0,qz)+.05*smooth((qt-2.6)/3));
    for(let i=0;i<9;i++){g.save();fade(.35);path(`M${-200+i*280} -200C${-120+i*280+60*sin(T*.6+i)} 300 ${-260+i*280} 700 ${-160+i*280} 1200H${-20+i*280}C${-100+i*280} 700 ${40+i*280} 300 ${-60+i*280} -200Z`,i%2?'#ff8a2f':'#c93a1a');g.restore()}
    glow(1000,1000,1000,'#fff3a0',.95);path('M560-200C600 260 520 640 420 960H1580C1480 640 1400 260 1440-200Z','#d9301f');path('M700-200C730 260 680 640 610 960H1390C1320 640 1270 260 1300-200Z','#f04a2c');
    for(let i=0;i<150;i++){const u=frac(rand(i)+T*(.42+.2*rand(i+7))),w=rand(i+3)*2-1,x=1000+w*(430+150*u*u)+10*sin(T*3+i),y=-120+1080*u*u*.7+320*u,z=(15+30*pow(rand(i+5),2))*(.75+.5*u);if(i%3===0)line(x,y-z*3.4,x,y,'#ffb09a99',z*.7);hat(x,y,z,'p',{face:z>30&&i%4===0,look:[0,.8],mood:.7,smile:-.1,open:.6})}
    for(let i=0;i<3;i++)oval(1000+20*sin(T*2+i),985+i*18,640-i*130,96-i*22,['#ffb52a','#ffe75e','#fffbe0'][i]);for(let i=0;i<9;i++){const c=frac(T*1.1+i/9);dot(500+i*125,960-60*sin(c*PI),46*(1-c)+8,i%2?'#fff3a0':'#ffd23a');if(c<.5)spark(560+rand(i+floor(max(0,T)*1.1+i/9))*880,960,80*(1-c*2),'#ffffff',i)}
    for(let i=0;i<8;i++){const u=frac(T*.21+i/8),x=1520+120*sin(u*6+i*2)+60*(i%3),y=1000-1150*u;nhan(x,y,24+20*u,'He',{smile:.9,open:.4,rot:.5*sin(T+i),face:u>.1})}
    box(-300,690,700,30,'#5a1a2a',6);for(let i=0;i<10;i++)box(-290+i*70,698,46,8,'#ffb23e',3);line(380,690,380,-300,'#5a1a2a',12);line(20,560,390,560,'#7a2a34',9);bep(210,692,.78,{bac:true,gang:'#aab6da',soot:.2,kinh:1,look:[.8,-.7],smile:.4,open:1,mood:1,lh:[-120,-240],rh:[140,-250],bl:1,br:-1,lean:-.08,bong:false});
    tag(1000,170,'600,000,000 t / s',{p:n,size:92,b:CHAM,r:-.02});done();g.restore()}
  vignette(.28,'#7a1410')},
'ghet-nhau'(s){const a=s.on('Every hydrogen',.55,.15,inOut),wide=s.on('they push',.5,.35,inOut),e=s.hit('same electric'),ph=s.hit('push each other');
  // 1. hai khuôn mặt gườm nhau sát ống kính
  if(a<1){const v=smooth(s.t/1.9),R=15*sin(T*41)*v;bg('#ff7a4a','#d83a5a','#7a1a6a');camera(960,560,lerp(1.0,1.14,v),.05-.07*v);rays(960,560,{n:26,c:'#ffe08a',a:.3,sp:.02});glow(960,560,620,'#ffe14a',.8*v);
    for(const d of[-1,1])hat(960+d*(lerp(1040,640,v)+R*.4),580+d*30,540,'p',{look:[-d,.05],mood:-1,smile:-.7,open:.35+.35*abs(sin(T*8+d)),rot:-d*.1*v});
    for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<=12;i++)g.lineTo(960+(rand(i+k*17+floor(max(0,T)*15))-.5)*110*v,-60+i*104);pen(['#ffe14a','#ffffff','#fff3a0'][k],[24,10,5][k]*v)}done()}
  // 2. nhìn từ trên: cả chảo hạt, đứa nào cũng đeo một dấu cộng, đứa nào cũng chừa khoảng cách
  if(a>0&&wide<1){g.save();g.beginPath();g.arc(960,540,1160*a,0,TAU);g.clip();bg('#0f4a5a');camera(960,540,lerp(1.55,1.02,smooth((s.t-s.at('Every hydrogen'))/3.4)),.12*sin(s.t*.35));dot(960,560,640,'#0a2f3c');dot(960,540,630,'#8fa2c8');dot(960,540,596,'#2a3458');dot(960,540,560,'#38446e');box(1560,490,760,100,'#1b2244',40);box(1560,490,760,34,'#4a5688',17);
    const Z=[[0,0]];for(let k=1;k<4;k++)for(let i=0;i<6*k;i++){const q=i/(6*k)*TAU+k*.3;Z.push([cos(q)*k*158,sin(q)*k*158])}
    Z.forEach(([x,y],i)=>{const n=1+.03*sin(T*7+i*2),X=960+x*n+5*sin(T*11+i),Y=540+y*n+5*cos(T*13+i*3),v=outBack(clamp((e+.5-hypot(x,y)*.0014)/.3));for(let k=0;k<3;k++){const q=k*TAU/3+T*.7+i;g.beginPath();g.arc(X,Y,76,q,q+1.2);pen('#5af0ff',5)}hat(X,Y,52,'p',{look:[sin(T*2+i),.2*cos(T+i)],mood:-.8,smile:-.6,phong:.3*abs(sin(T*3+i))});if(v>0){at(X+34,Y-38,.12*sin(T*4+i),v);dot(0,0,33,'#ffffff');dot(0,0,27,'#ffb52a');box(-17,-5,34,10,'#fff',3);box(-5,-17,10,34,'#fff',3);done()}});done();g.restore()}
  // 3. sàn đấu: lao vào, bật ra, một đứa văng thẳng vào ống kính
  if(wide>0){g.save();g.beginPath();g.rect(-60,1160*(1-wide)-40,2100,1300);g.clip();const vg=clamp((s.t-(s.d-1.02))/.45);camera(960,540,.92+.03*s.p);bg('#5a1470','#b0246e','#ff6a4a');rays(960,560,{n:22,c:'#ffb07a',a:.2,sp:.015});oval(960,880,900,170,'#7a1a5c');oval(960,868,880,156,'#a52a70');oval(960,860,620,100,'#c93a7c');
    for(let i=0;i<16;i++){const q=PI+(i+.5)/16*PI,x=960+cos(q)*1050,y=690+sin(q)*560;hat(x,y+10*abs(sin(T*3+i)),62+16*(i%3),'p',{look:[-cos(q),.5],mood:-.7,smile:-.4,phong:.4*max(0,sin(T*2+i))})}
    const C=1.35,u=frac(max(0,ph-.15+C)/C),vao=u<.42?inCubic(u/.42):1-outCubic((u-.42)/.58),gap=lerp(520,196,vao),ep=smooth((vao-.8)/.2),nay=u>.42?1-(u-.42)/.58:0,ff=max(ep,nay>.4?nay:0);
    if(ff>.05){for(let j=0;j<5;j++)for(const d of[-1,1]){g.beginPath();const X=960+d*(14+j*24*(1.2-vao*.5));g.moveTo(X,330+j*26);g.quadraticCurveTo(X-d*46,560,X,790-j*26);g.save();fade(ff*(1-j*.16));pen(j%2?'#ffffff':'#ffe14a',13-j*1.5);g.restore()}glow(960,560,340*ff,'#ffe14a',.7*ff)}
    for(const d of[-1,1]){if(d>0&&vg>0)continue;const x=960+d*gap,y=590-72*sin(clamp((u-.42)/.58)*PI);softShadow(x,860,170,26,.5);hat(x,y,190,'p',{look:[-d,.05],mood:-1,smile:-.5,open:ep>.4?.8:.1,phong:ep,rot:d*(-.12*vao+.3*sin(nay*PI)*nay)});for(let j=0;j<3;j++){g.save();fade((nay>.2?nay:0)*.8);line(x+d*230,y-70+j*70,x+d*(330+(60*j)%90),y-70+j*70,'#fff3b0',10);g.restore()}}
    if(vg<=0)shock(960,560,(u-.42)*C,{r:520,dur:.6,c:'#fff3b0'});if(vg>0){const v=inCubic(vg),dap=clamp((s.t-(s.d-.57))/.14);at(lerp(1300,1180,v),lerp(560,520,v),1.1*(1-v),1+.1*dap,1-.04*dap);hat(0,0,lerp(150,470,v),'p',{look:[0,0],mood:1,smile:-.3,open:1,phong:dap});done();if(dap>0)for(let i=0;i<7;i++){const q=i*TAU/7+.3;line(1180+cos(q)*500,520+sin(q)*470,1180+cos(q)*(570+30*(i%2)),520+sin(q)*(530+30*(i%2)),'#ffffff',12)}}done();g.restore()}
  vignette(.26,'#2a0626')},
'dinh'(s){const cr=s.hit('really hard'),j=s.hit('Then they join'),m=s.hit('a little mass'),e=s.hit('a lot of energy'),fu=s.on('That is fusion',.5,.1);
  const v=clamp((cr+1.6)/1.9),X=lerp(lerp(330,640,smooth(clamp(s.t/1.6))),0,inCubic(clamp((j+1.2)/1.15))),hop=j>-.05,E=clamp((e+.1)/.5);const sh=shake(hop&&j<.6?24*(1-j/.6):e>0&&e<.7?20*(1-e/.7):2);
  camera(960+sh[0],540+sh[1],1.02+.1*(hop?outCubic(j/1):0)-.08*E);bg('#170a4a','#4a1690','#170a4a');
  // đường hầm tốc độ
  for(let i=0;i<9;i++){const k=frac(i/9+s.t*(hop?.12:.6)),r=60+1100*k*k;g.save();fade(.6*k);g.beginPath();g.ellipse(960,540,r*1.5,r*.62,0,0,TAU);pen(['#7a3fe0','#d8488f','#3a6ff0'][i%3],10+24*k);g.restore()}
  if(!hop)speedLines({n:44,a:.5,c:'#ff9ad0',sp:3.2,len:420});else motes(30,{c:['#ffd86e','#ff9ad0'],r:7,a:.8});
  if(!hop){for(const d of[-1,1]){const x=960+d*(150+X);path(`M${x+d*60} ${540-130}L${x+d*760} 540L${x+d*60} ${540+130}Z`,'#ff8a3a99');path(`M${x+d*60} ${540-84}L${x+d*520} 540L${x+d*60} ${540+84}Z`,'#ffe14acc');hat(x,540+8*sin(T*30+d),156,'p',{look:[-d,0],mood:-1,smile:.4,open:.7,rot:-d*.1})}}
  else{burst(960,540,j,{n:36,r:720,size:30,dur:.9});shock(960,540,j,{r:900,dur:.7});const roi=clamp((m+.05)/1.1),no=e>-.05;const q=outBack(clamp(j/.35));glow(960,540,520,'#ff9ad0',.6);
    nhan(960,540+10*sin(T*2),132*lerp(1.2,1,q),'D',{smile:.9,mood:.3,look:[no?.7:roi>0?.9:0,no?-.6:-.2],open:no?.8:.1,rot:.1*sin(T*2)});
    if(m>-.05&&!no){const x=960+430*outCubic(roi),y=540-250*sin(roi*PI*.62);at(x,y,T*3,1+.3*sin(T*20)*roi);path('M-34-20L-6-38L32-24L38 10L10 36L-28 26Z','#ffe9b0');path('M-6-38L32-24L38 10L10 0Z','#ffc24a');done();glow(x,y,130+90*roi,'#ffe14a',.9)}
    if(no){const x=1390,y=325;glow(x,y,1700*outCubic(E),'#ffe14a',.95);glow(x,y,900*outCubic(E),'#fff7c8',1);rays(x,y,{n:24,c:'#ffffff',a:.45*E,r:1900,sp:.05});spark(x,y,250*outBack(E)*(1+.06*sin(T*9)),'#ffffff',T*.4);shock(x,y,e,{r:1200,dur:.8,c:'#fff',w:70});nhan(960,540+10*sin(T*2),132,'D',{smile:1,mood:.5,look:[.8,-.7],open:.8})}}
  tag(620,880,'FUSION',{p:fu,size:120,b:TOM,pad:40});done();if(cr<-2)dim(.0)},
'mot-gam'(s){const h=s.hit('One gram'),r=s.hit('eight tonnes'),k=h>.2?outCubic(clamp((h-.2)/.35)):0,b=s.on('eight tonnes',.9,.75,outBack);
  camera(lerp(760,980,s.on('as much energy',.9,.2,inOut)),lerp(600,560,s.on('as much energy',.9,.2)),lerp(1.3,1.04,s.on('as much energy',.9,.2,inOut)));bg('#ffd86e','#ff9f4a','#f2644a');sun(1520,300,150,{halo:1.6});clouds(5,{c:'#ffe9c0',y0:90,y1:330,a:.8});
  hills(720,'#d9573a',{amp:50,seed:3});for(const[x,q]of[[180,.8],[520,.55],[1720,.7]]){at(x,760,0,q);const w=.22*sin(T*1.8+x);path('M-70 0L-14-220H14L70 0H48L0-190L-48 0Z','#6a2440');line(-46,-90,46,-90,'#6a2440',10);at(0,-220,w);box(-150,-14,300,26,'#4a1838',8);path('M-190-34Q-140 0-190 40L-146 30V-24Z','#8a2a44');box(120,-34,60,70,'#8a2a44',8);done();done()}
  hills(830,'#b83c3a',{amp:26,seed:8});box(-200,880,2400,400,'#8a2a3e');box(-200,880,2400,14,'#ffb23e');
  // bập bênh: ban đầu xe bồn kéo sập bên phải
  const g0=lerp(.17,0,b)+.012*sin(T*8)*clamp(1-abs(r)*1.2);path('M820 900L960 660L1100 900Z',CHAM);path('M960 660L1100 900H1000Z',CHAM2);dot(960,664,26,DONG);
  at(960,652,g0);box(-760,-16,1520,32,KEM,14);box(-760,2,1520,14,KEM2,7);for(let i=0;i<9;i++)dot(-640+i*160,0,7,TOM);
  at(-600,-16);box(-110,-12,220,14,TOM,7);if(k>0||h>-.4){const y=lerp(-420,-40,k);glow(0,y,150+30*sin(T*9),'#ffe14a',.9);path(`M-30 ${y+28}Q-26 ${y-14} 0 ${y-24}Q26 ${y-14} 30 ${y+28}Z`,'#fff7c8');spark(0,y-10,40+10*sin(T*7),'#ffffff',T)}done();
  at(470,-16);softShadow(0,0,320,14,.3);
  // xe bồn
  box(-300,-66,600,26,'#2a1a3a',8);box(-300,-226,440,166,'#dfe6fa',80);path('M-240-226H60C118-226 140-190 140-144C140-96 110-60 60-60H-20C60-100 60-190-240-226Z','#a5b0da');box(-300,-160,440,30,TOM);for(const x of[-190,-60,60])box(x,-226,10,166,'#8b98c8');box(-120,-248,60,26,'#8b98c8',8);path('M160-60V-196Q160-216 184-216H240Q262-216 274-190L304-126V-60Z',TOM);path('M240-216Q262-216 274-190L304-126V-60H240Z',TOM2);path('M196-198H238Q250-198 258-182L280-134H196Z','#7fd6e8');_nguoiXem(232,-128,.62,4,false);path('M-90-116C-110-90-110-76-90-76C-70-76-70-90-90-116Z','#1b0b3a');for(const x of[-220,-130,40,232]){dot(x,-36,42,'#1b0b3a');dot(x,-36,20,'#8b98c8');for(let i=0;i<4;i++)dot(x+cos(i*PI/2+g0*9)*12,-36+sin(i*PI/2+g0*9)*12,3.5,'#1b0b3a')}done();done();
  // tay kẹp nhíp thả nhúm nhiên liệu
  const hy=h<.2?lerp(-360,40,outCubic(clamp((s.t+.25)/.6))):lerp(40,-560,inCubic(clamp((h-.25)/.6)));at(360,hy+130);line(-26,-340,-9,150,'#c8d2ee',13);line(26,-340,9,150,'#8b98c8',13);path('M-90-700H70L64-280Q0-230-84-280Z',KEM);path('M10-700H70L64-280Q40-262 10-258Z',KEM2);oval(-20,-250,62,50,'#f0a878');oval(34,-226,20,40,'#e08a5c',.2);done();
  tag(380,365+30*b,'1 g',{p:s.on('gram',.4,.1)*1,size:92,b:CHAM});tag(1430,800,'8 t',{p:s.on('eight tonnes',.4,.1),size:92,b:TOM2});burst(360,690,h-.5,{n:18,r:240});done();vignette(.2,'#5a1020')},
'bi-mat'(s){const sc=s.on('embarrassing',.8,.45,inOut),sl=s.on('terribly slow',.7,.3,inOut),oc=s.t/s.d;camera(lerp(960,820,sl),lerp(540,620,sl),lerp(1.04,1.3,sl));bg('#3a1a6a','#7a2a7c');for(let i=0;i<9;i++){box(i*240-60,0,120,1100,i%2?'#47207c':'#40206f')}
  // cửa sổ trăng, kệ, đồng hồ mạng nhện
  box(180,110,330,330,DONG2,20);box(200,130,290,290,'#1a1a5c',12);clip(()=>g.rect(200,130,290,290),()=>{stars({n:60,a:.9});moon(390,230,62)});line(345,130,345,420,DONG2,14);line(200,275,490,275,DONG2,14);
  box(-100,850,2200,300,'#8a4a3a');for(let i=0;i<12;i++)box(-60+i*190,858,176,16,'#a85e48',5);
  at(700,250);dot(0,0,104,DONG2);dot(0,0,88,KEM);for(let i=0;i<12;i++)line(cos(i*PI/6)*70,sin(i*PI/6)*70,cos(i*PI/6)*80,sin(i*PI/6)*80,'#4a2140',6);line(0,0,cos(T*.05-1)*62,sin(T*.05-1)*62,'#4a2140',9);line(0,0,cos(T*.01+2)*42,sin(T*.01+2)*42,TOM,11);for(let i=0;i<5;i++)curve(-100,-30+i*8,-60+i*9,-60+i*20,-20+i*12,-100,'#ffffffaa',2.5);done();
  // Mặt Trời ngái ngủ khuấy nồi
  const kh=T*.55,yy=520+10*sin(T*.8);matTroi(900,yy,300,{mu:1,lid:.55,look:[-.2,.8],smile:.2,open:bump(frac(s.t/4.2),.35,.5,.7,.82)*.95,mood:.4,shut:bump(frac(s.t/4.2),.35,.48,.72,.85),t:T*.4});
  path('M700 640C760 700 1040 700 1100 640L1130 860H670Z',CHAM);path('M980 684C1040 676 1080 660 1100 640L1130 860H1010Z',CHAM2);box(820,720,160,90,'#3d46b8',12);
  // bếp nến
  box(540,800,220,54,'#5c3a6a',10);at(650,802);box(-15,-44,30,44,KEM,5);at(0,-46,0,.42);flame(0,0,1,{t:T*.4});done();done();for(const x of[590,710])line(x,804,x,706,'#c8a0d0',9);line(570,704,730,704,'#c8a0d0',9);noi(650,702,.62,{look:[0,-.8],lid:0,smile:0,mood:0,shut:.75,c:TOM});const tx=650+38*cos(kh),ty=560+8*sin(kh);line(tx,ty+22,tx+66,ty-160,'#b5835a',14);const p=limb(740,700,tx+62,ty-150,130,130,1,'#ff9a26',46);dot(p[0],p[1],30,'#ffd23a');
  g.save();g.beginPath();for(let i=0;i<4;i++){g.moveTo(tx+66,ty-150);g.lineTo(tx+140+i*14,ty-250+i*50)}for(let j=1;j<4;j++){g.moveTo(tx+66+j*20,ty-150-j*26);g.quadraticCurveTo(tx+80+j*16,ty-150-j*8,tx+66+j*30,ty-150+j*12)}pen('#ffffff88',2.5);g.restore();
  // ốc sên bò
  const ox=lerp(330,520,oc);at(ox,852);path('M-70 0Q-60-26-20-24H40Q70-26 78-66Q96-70 98-46Q96 0 60 0Z','#8fd06a');dot(-8,-44,42,'#d8488f');ring(-8,-44,26,'#ff9ad0',9,T*0,5);dot(-8,-44,8,'#ff9ad0');for(const d of[0,1]){line(82+d*12,-62,90+d*20,-98+d*6,'#8fd06a',6);dot(90+d*20,-100+d*6,8,'#fff');dot(92+d*20,-100+d*6,4,'#1b0b3a')}done();
  for(let i=0;i<3;i++){const u=frac(T*.3+i/3);g.save();fade(sin(u*PI));at(1190+u*110+16*sin(u*6),330-u*190,.2,.7+.5*u);path('M-22-26H24L-10 22H26V34H-30V24L4-16H-22Z','#ffffff');done();g.restore()}
  // đầu bếp vén màn nhìn trộm
  const mx=lerp(560,1430,sc);g.save();g.translate(mx,0);for(let i=0;i<9;i++){const w=118,l=8*sin(T*1.2+i);path(`M${i*w} -100H${i*w+w+2}V1100H${i*w+l-(i===0?60*sc:0)}Q${i*w-30*sc+l} 500 ${i*w} -100Z`,i%2?TOM:TOM2);path(`M${i*w+w*.6} -100H${i*w+w*.8}V1100H${i*w+w*.6}Z`,'#ff7a55')}g.restore();
  bep(mx+110,1010,1.42,{dir:-1,soot:.5,look:[.8,-.1],smile:.5,open:sc>.5?.35:0,mood:.8,lean:.08,lh:[-60,-70],rh:[74,-196],br:1});done();vignette(.3,'#1a0630')},
'mot-lit'(s){const b=s.on('It makes',.7,.3,inOut),y=s.on('one litre of you',.5,.25),m=s.on('less heat',.5,.1);
  bg('#c93a1c');const z=lerp(1.22,1,b);
  // nửa trái: lõi Mặt Trời
  g.save();g.beginPath();const vx=lerp(2200,930,b);poly2([[-20,-20],[vx+90,-20],[vx-90,1100],[-20,1100]]);g.clip();camera(lerp(960,1010,b),540,z);nenLoi({x:lerp(960,520,b),y:600});for(let i=0;i<24;i++){const a=rand(i)*TAU+s.t*.1,r=300+620*rand(i+3);hat(lerp(960,520,b)+cos(a)*r,560+sin(a)*r*.7,18+18*rand(i+6),'p',{face:false})}
    const X=lerp(960,520,b),kY=lerp(-560,0,outCubic(clamp(s.t/.8)));at(X,540+kY+10*sin(T*1.6));line(0,-150,0,-900,'#5a1a2a',18);path('M-90-150H90L70-120H-70Z','#5a1a2a');hopLit(0,20,1.65,()=>{box(-104,-104,208,208,'#ffb52a');blob(0,10,86,'#ffe26a',{amp:.05});blob(-6,2,58,'#fff6b8',{amp:.05});eyes(0,0,13,{gap:3,shut:.86,iris:'#8a2a12'});mouth(0,34,22,{smile:.15,open:.12+.2*max(0,sin(T*1.2)),c:'#8a2a12'})});done();_song(X,300,1,'#fff3a0',.7);done();g.restore();
  if(b>0){// nửa phải: bạn nằm ghế
    g.save();g.beginPath();poly2([[vx+104,-20],[1940,-20],[1940,1100],[vx-76,1100]]);g.clip();g.translate((1-b)*300,0);box(800,-20,1200,1140,vgrad(0,1080,'#1f6f86','#3aa7a0'));for(let i=0;i<8;i++)box(860+i*150,0,70,800,'#ffffff10');box(1600,120,250,190,KEM,8);box(1616,136,218,158,'#ffb23e',4);earth(1725,215,52,{atmo:null});box(800,850,1200,300,'#a8583a');for(let i=0;i<7;i++)oval(1420,900,520-i*60,96-i*11,['#ffb23e','#d8488f'][i%2]);
    at(1410,880);path('M-450-10V-220Q-450-270-396-270H300Q400-270 410-180V-10Z',CHAM);box(-470,-150,90,170,'#3d46b8',34);box(370,-150,90,170,'#3d46b8',34);box(-400,-90,790,94,'#4b57d8',28);box(-430,0,30,34,'#4a2a2a');box(400,0,30,34,'#4a2a2a');
      // người nằm
      path('M-190-96C-150-190 90-196 170-120L370-108Q396-96 372-78L120-72H-190Z','#19b8a6');path('M150-150C230-176 300-168 392-136Q412-118 392-100L170-84Z','#25407f');box(372,-160,54,74,KEM,20);box(-370,-150,170,60,'#d8488f',26);oval(-262,-168,70,64,'#2a1746');oval(-248,-160,58,54,'#ffb27d');path('M-306-176C-290-220-220-226-196-190C-230-196-270-200-306-176Z','#2a1746');eyes(-232,-166,9,{gap:3.6,look:[.4,-.6]});mouth(-228,-136,20,{smile:.8,open:.3+.5*abs(sin(T*6))});const bx=-160+4*sin(T*6);limb(-150,-130,bx-34,-150,60,60,-1,'#148f82',26);dot(bx-34,-150,15,'#ffb27d');dot(bx-46,-164,24,'#d98a4a');dot(bx-52,-170,4,'#5a2a1a');dot(bx-40,-160,4,'#5a2a1a');done();
    // khối một lít từ bụng
    const ky=lerp(-60,-410,outBack(y));if(y>0){path(`M1400 760L1300 ${880+ky-70}H1520L1440 760Z`,'#ffffff30');hopLit(1410,880+ky-60,1.0*max(.05,y)*1.25,()=>{box(-104,-104,208,208,'#ff5a4a');for(let i=0;i<5;i++)blob(-60+i*32,30*sin(i*2),46,i%2?'#ff8a6a':'#ffb09a',{seed:i,sp:1.6,amp:.1});at(0,6,0,1+.12*max(0,sin(T*7)));path('M0 46C-70-4-52-56-18-48C-6-44 0-32 0-26C0-32 6-44 18-48C52-56 70-4 0 46Z','#ffffff');done()});_song(1410,880+ky-240,4,'#ff8a5a',1);glow(1410,820+ky,300,'#ff6a4a',.4)}
    g.restore();line(vx+97,-20,vx-83,1100,'#fff3d8',16)}
  // số
  tag(lerp(960,470,b),930,'0.3 W',{p:m,size:88,b:'#7a1a1c',r:0});tag(1400,1000,'1.4 W',{p:s.on('one litre of you',.45,-.35),size:104,b:TOM,r:0});vignette(.2,'#3a0a1a')},
'khong-lo'(s){const z=s.on('enormous',1.5,.9,inOut),gr=s.on('gravity',.6,.25),ep=s.on('squeezing',.7,.2),R=430;
  bg('#0c0a3a','#2a1a6e','#5a2a8a');stars({n:150});nebula(['#3a1f8c','#8b2b8f'],{a:.4});const k=pow(38,1-z)*(1-.3*smooth(s.t/1.6));camera(lerp(1008,960,z),lerp(548,540,z),max(1,k)*1.0+.02*s.p);
  const nhip=1-.05*ep*(.6+.4*sin(T*4));at(960,540,0,nhip);glow(0,0,R*1.9,'#ff8a2a',.7);dot(0,0,R+14,'#ff7a1f');
  if(z<1){// lưới hộp vẽ trực tiếp vùng nhìn thấy
    clip(()=>g.arc(0,0,R,0,TAU),()=>{box(-R,-R,2*R,2*R,'#ff9a26');const c=16,hw=min(R,W/2/max(1,k)+50),x0=48,y0=8;for(let i=Math.floor((x0*(1-z)-hw)/c)-1;i<=(x0*(1-z)+hw)/c+1;i++)for(let j=Math.floor((y0*(1-z)-hw*.62)/c)-1;j<=(y0*(1-z)+hw*.62)/c+1;j++){const v=rand(i*13+j*7);box(i*c+1,j*c+1,c-2,c-2,['#ffb52a','#ffc83a','#ffa52a','#ffd86e'][floor(v*4)],2);if(k>9){box(i*c+3,j*c+3,1.2,c-8,'#ffffff99',.5);g.save();g.translate(i*c+c/2,j*c+c/2);g.scale(.055,.055);const sl=v>.5;eyes(0,-6,17,{gap:3,shut:sl?.9:.35+.3*sin(T+i),iris:'#8a2a12'});mouth(0,34,26,{smile:.4,c:'#8a2a12'});g.restore()}}})}
  if(z>.55){g.save();fade((z-.55)/.35);matTroi(0,0,R,{smile:ep>.3?-.2:.7,open:ep>.3?.25:.1,mood:ep>.3?.9:.3,look:[.2*sin(T),-.1],t:T});g.restore();g.save();fade(.28*(z-.55)/.45);clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=-27;i<28;i++){line(i*16,-R,i*16,R,'#fff3b0',1.5);line(-R,i*16,R,i*16,'#fff3b0',1.5)}});g.restore()}done();
  if(z>.95||gr>0){earth(300,880,15,{atmo:null,clouds:0});ring(300,880,34,'#7fd6e8',4)}
  // bàn tay trọng lực ép vào
  if(gr>0)for(let i=0;i<8;i++){const a=i/8*TAU+PI/8,d=lerp(1300,R*nhip+66+26*(1-ep),gr)+10*sin(T*4+i)*(1-ep);at(960+cos(a)*d,540+sin(a)*d,a-PI/2);at(0,0,0);path('M-92 40C-100-10-84-54-60-58C-40-64-34-40-30-18C-30-60 0-78 14-60C24-44 22-30 20-14C30-50 58-52 62-32C68-16 58 4 58 20C80 6 100 20 90 44C76 80 40 104 40 130H-52C-56 96-88 76-92 40Z','#5a7bff');path('M20-14C30-50 58-52 62-32C68-16 58 4 58 20C80 6 100 20 90 44C76 80 40 104 40 130H0C10 90 40 60 20-14Z','#3a55d8');box(-60,122,108,44,'#8fd6ff',12);box(-52,160,92,900,'#4a5fe0');done();done();
    const u=frac(T*.9+i*.12);g.save();fade(ep*sin(u*PI));at(960+cos(a+.38)*lerp(820,560,u),540+sin(a+.38)*lerp(820,560,u),a+.38+PI);path('M40 0L-24-36V-14H-60V14H-24V36Z','#8fd6ff');done();g.restore()}
  done();vignette(.32)},
'khong-mua'(s){const n=s.hit('No shop'),c=s.on('cannot copy',.4,.1),ch=s.on('has to cheat',.5,.25),cp=s.hit('cannot copy');
  const q=s.on('So the chef',.7,.2,inOut);camera(lerp(1000,640,q),lerp(540,500,q),lerp(1.04,1.36,q)+.03*s.p);bg('#0f6a66','#2fae98');for(let i=0;i<16;i++)box(i*130-60,-20,64,700,i%2?'#177a74':'#138069');
  // kệ nồi
  for(let r=0;r<3;r++){const y=250+r*200;box(700,y,1400,24,'#8a4a2a',5);box(700,y+18,1400,10,'#5a2a1c');for(let i=0;i<8;i++){const x=790+i*165;if((i+r)%3===2){at(x,y-4,0,.46);path('M-170-30Q0 60 170-30L150-80H-150Z',MAU_NOI[(i+r)%6]);oval(0,-80,154,24,dark(MAU_NOI[(i+r)%6],.35));line(150,-84,330,-110,'#4a2a3a',28);done()}else noi(x,y,.5+.06*((i*7+r)%3),{c:MAU_NOI[(i*2+r*3)%6],sup:0,look:[-.8,.4-r*.2],mood:.3,smile:.5,shut:blink(T,i*2+r),vung:(i+r)%2?[0,0,0]:null})}}
  // cửa kính và chuông
  box(60,120,430,800,'#8a4a2a',10);box(88,150,374,740,'#ffe0a0',6);clip(()=>g.rect(88,150,374,740),()=>{city(760,{c:'#ffb27a',win:'#fff3c0',n:9,h:360,seed:5});box(60,760,420,160,'#e8955a')});line(275,150,275,890,'#8a4a2a',16);
  box(-200,900,2500,300,'#d9a05a');for(let i=0;i<14;i++)for(let j=0;j<2;j++)if((i+j)%2)box(-150+i*170,900+j*100,170,100,'#c98a45');
  // chủ tiệm lắc đầu
  const sh=n>-.2&&q<.6?.28*sin(T*8.5):0;at(1500,960);folk(3,0,0,2.1,{dir:-1,look:[.5+sh*2,-.1],smile:-.3,mood:.4,lean:sh*.25,lh:[-70,-120-14*sin(T*6)],rh:[92,-130-14*sin(T*6+1)],c:{top:'#ffb23e',leg:CHAM}});done();
  box(1080,770,900,300,'#8a4a2a',14);box(1050,744,960,40,KEM,12);for(let i=0;i<5;i++)box(1110+i*176,806,150,230,'#a85e36',10);at(1200,744);box(-70,-86,140,86,TOM,12);box(-54,-74,108,40,'#1c1147',6);text(0,-53,'$ ?',30,{c:'#ffd86e',qa:false});done();
  // đầu bếp với bản vẽ rồi vò nát
  const vo=c,pa=ch;bep(520,985,1.42,{soot:.6,look:pa>.4?[.0,.1]:q>.4?[.3,.7]:[.8,-.1],smile:pa>.4?1:-.2,open:pa>.4?0:.2,mood:pa>.4?-.35:.5,shut:pa>.6&&s.hit('has to cheat')<1.1?undefined:undefined,lh:[lerp(56,-16+5*sin(T*17)*(1-pa),vo),lerp(-150,-86,vo)],rh:[lerp(lerp(190,38-5*sin(T*17),vo),158,pa),lerp(lerp(-120,-86,vo),-214,pa)],trTruoc:true,bl:1,br:pa>.5?1:-1,dau:pa*.12});
  if(vo<.96){at(lerp(688,536,vo),lerp(985-1.42*238+70,722,vo),-.04,1.42*(1-vo*.8));const w=lerp(1,.2,vo);g.scale(w,1);box(-110,-84,220,190,'#dcecff',5);for(let i=0;i<7;i++){line(-104+i*34,-80,-104+i*34,102,'#b8d2f5',2);line(-106,-70+i*28,106,-70+i*28,'#b8d2f5',2)}dot(0,8,38,'#ffb52a');for(let i=0;i<8;i++){const a=i/8*TAU;arrow(cos(a)*84,8+sin(a)*80,cos(a)*48,8+sin(a)*48,'#2a55c8',6)}done()}
  else{const bay=s.hit('The chef has'),u=clamp((bay+.1)/.7);if(u<1){const X=lerp(536,240,u),Y=lerp(722,930,u)-200*sin(u*PI);at(X,Y,u*9+(u<=0?.25*sin(T*17):0),1.1-.12*abs(sin(T*8.5))*(u<=0?1:0));path('M-44-16L-22-42L10-34L40-40L46-4L34 30L4 42L-30 34Z','#dcecff');path('M10-34L40-40L46-4L34 30L4 42L14 6Z','#a9c4ee');line(-22-0,-10,10,8,'#8fb0e4',4);done()}}
  if(pa>0){// tay áo rơi ra lá bài gian: lọ gia vị giấu sau lưng
    at(520+1.42*160,985-1.42*250,-.1+.08*sin(T*4),outBack(pa)*1.5);box(-34,-60,68,100,'#ff4fa0',14);box(-26,-84,52,28,'#ffd0ea',8);tiaDien(0,-8,.55,{c:'#ffe14a'});done();spark(780,470,40*pa*(.7+.3*sin(T*9)),'#ffffff',T);spark(700,420,24*pa*(.7+.3*cos(T*8)),'#ffe14a',-T)}
  done();vignette(.26,'#062a2a')}
});

// ==== src/30-nguyen-lieu.js
// ===== ĂN GIAN: NGUYÊN LIỆU, LỬA, PLASMA (17–24)
KZ.enter({'nguyen-lieu':{type:'wipe',dir:'down',len:.5},'de-dinh':{type:'cut'},'lua':{type:'push',dir:'left',len:.5},'nhiet-ke':{type:'fade',len:.4},'plasma':{type:'zoom',x:960,y:640,len:.55},'nguoi':{type:'wipe',dir:'left',len:.5},'cau-do':{type:'iris',x:960,y:480,len:.6}});
const KEM3=['#ffb23e','#ff5fa0','#7a5bd8','#36b8b0','#ff7a4a','#5a7bff'];
// hũ nguyên liệu thủy tinh
function huGiaVi(x,y,s,c,o={}){at(x,y,0,s);softShadow(0,2,86,12,.25);box(-70,-170,140,170,'#ffffff66',26);clip(()=>g.roundRect(-62,-162,124,154,20),()=>{box(-70,-110+(o.voi||0),140,130,c);for(let i=0;i<9;i++)dot(-50+rand(i)*100,-100+(o.voi||0)+rand(i+4)*90,9,i%2?lite(c,.3):dark(c,.15));box(26,-170,44,180,dark(c,.4)+'33')});box(-56,-150,14,110,'#ffffffaa',7);if(o.nap!==false){box(-62,-200,124,36,DONG,8);box(-62,-176,124,12,DONG2,4)}done()}
// một nguyên tử: nhân + quỹ đạo + electron. tan=0..1 electron rời
function nguyenTu(x,y,r,i,tan=0,rung=0){const a=T*2.4+i*1.3,rx=rung*r*.25*sin(T*41+i*3),ry=rung*r*.25*cos(T*37+i*5);if(tan<1){g.save();fade(.75*(1-tan));g.beginPath();g.ellipse(x+rx,y+ry,r*1.75*(1+tan),r*.9*(1+tan),.5+i,0,TAU);pen('#9fb4ff',r*.1);g.restore()}hat(x+rx,y+ry,r*.62,'p',{mood:rung>.1?.9:.1,smile:rung>.1?-.6:.5,open:rung>.1?.7:0,look:[.3,rung>.1?-.5:.2]});
  const q=.5+i,ex=cos(a)*r*1.75,ey=sin(a)*r*.9,X=ex*cos(q)-ey*sin(q),Y=ex*sin(q)+ey*cos(q);return[x+rx+X,y+ry+Y]}
// bộ mặt của đám plasma. k: hiền → dữ → sợ
function matPlasma(x,y,r,o={}){const {look=[0,0],mood=-1,smile=.5,open=.5,c='#4a0a50',mh=0}=o;eyes(x,y-r*.12,r*.17,{gap:2.7,look,shut:o.shut??blink(T,3)});for(const d of[-1,1]){line(x+d*r*.1,y-r*(mood<0?.3:.46),x+d*r*.42,y-r*(mood<0?.48:.34),c,r*.075)}mouth(x,y+r*.3,r*.5,{smile,open,c});if(mh>0)for(let i=0;i<5;i++){const u=frac(T*.9+i/5);g.save();fade(mh*sin(u*PI));at(x+(i%2?1:-1)*r*(.62+.1*i%.3),y-r*.5+u*r*.9,0,r/160);path('M0-22C12-4 14 8 0 14C-14 8-12-4 0-22Z','#9fe9ff');done();g.restore()}}
KZ.film({
'nguyen-lieu'(s){const m=s.on('Cheat number one',.6,.25,outBack),b=s.on('better ingredients',.6,.2),d=s.hit('deuterium'),t=s.hit('tritium'),z=s.on('Two heavy',.8,.3,inOut);
  const soi=z*(1-inOut(clamp((d+.35)/.55))),het=clamp((d+.2)/.4);camera(lerp(lerp(1040,960,z),1130,soi),lerp(lerp(530,560,z),470,soi),lerp(1.12,1,z)+.75*soi+.03*s.p);bg('#8fe0c4','#43b8a4');for(let i=0;i<9;i++)for(let j=0;j<6;j++){g.save();fade(.35);path(`M${i*240+(j%2)*120-60} ${j*200}l60 60l-60 60l-60-60Z`,'#c3f2dc');g.restore()}
  box(-200,930,2400,300,'#1d6a6e');box(-200,922,2400,18,DONG);
  // tủ
  at(1130,0);box(-560,70,1120,870,'#0f4a55',18);box(-530,100,1060,810,'#17616a',10);if(b>0){g.save();fade(b);glow(0,500,700,'#fff3a8',.75);rays(0,500,{n:18,c:'#fff7c8',a:.22*b,r:900});g.restore();}
  for(let r=0;r<3;r++){const y=330+r*270;box(-530,y,1060,22,'#0c3a46');for(let i=0;i<7;i++){if(r===1&&(i===1||i===2||i===4||i===5))continue;huGiaVi(-450+i*150,y,.86+.1*rand(i+r),KEM3[(i*2+r)%6],{voi:30*rand(i*3+r)})}}
  if(het>0)box(-530,100,1060,810,'#0b2f3acc'.slice(0,7)+(floor(150*het)).toString(16).padStart(2,'0'),10);const lk=soi*.05;const nD=d>-.1?clamp((d+.1)/.3):0,nT=t>-.1?clamp((t+.1)/.3):0;huGiaVi(-225,600,1.35,'#ff7a5a',{nap:nD<=0,voi:nD*70});huGiaVi(225,600,1.35,'#ff5fa0',{nap:nT<=0,voi:nT*70});
  if(nD<1&&d<0)nhan(-225+soi*8*sin(T*9),510-26*abs(sin(T*6))*soi,lerp(34,46,soi),'D',{look:[.6,-.1],smile:.9,open:.5*soi,rot:soi*.2*sin(T*5)});if(nT<1&&t<0)nhan(225+(1-0)*soi*8*sin(T*8+2),510-26*abs(sin(T*6.6+1))*soi,lerp(34,46,soi),'T',{look:[-.6,-.1],smile:.9,open:.5*soi,rot:soi*.2*sin(T*5.5)});
  for(const[k,x]of[[d,-225],[t,225]])if(k>-.1&&k<1){const u=clamp((k+.1)/1);at(x+u*120*Math.sign(x),360-460*sin(u*PI*.8),u*9);box(-84,-24,168,48,DONG,8);done()}
  // cánh cửa mở toang
  for(const q of[-1,1]){const w=lerp(530,-150,m);g.save();g.translate(q*530,0);const x=q>0?-w:0;poly([[0,100],[-q*w,100-(m)*50*(w<0?1:0)],[-q*w,910+(m)*50*(w<0?1:0)],[0,910]],q>0?'#e8583a':TOM);if(w>120){poly([[-q*w*.12,150],[-q*w*.88,150],[-q*w*.88,860],[-q*w*.12,860]],'#ff7a55');dot(-q*w*.93,500,18,DONG)}g.restore()}done();
  // đầu bếp kéo cửa
  bep(lerp(385,265,z),1010,1.4,{soot:.55,look:[.9,-.1],smile:1,open:b*.5,mood:.6,rh:[150+20*m,-210],lh:[-110,-60],br:1});
  // hai ngôi sao nhảy ra
  for(const[k,x,kind,r,nm,c]of[[d,690,'D',112,'DEUTERIUM','#b3262b'],[t,1510,'T',118,'TRITIUM','#8a1f7a']])if(k>-.1){const u=clamp((k+.1)/.65),sx=1130+(kind==='D'?-225:225),X=lerp(sx,x,u),Y=lerp(500,640,u)-330*sin(u*PI),nay=u>=1?abs(sin(T*4.4+(kind==='T'?1.2:0)))*34:0;softShadow(x,820,190*u,24,.4*u);nhan(X,Y-nay,lerp(34,r,outCubic(u)),kind,{rot:u<1?u*TAU:0,smile:1,open:.55+.3*sin(T*4),mood:.5,look:[kind==='D'?.5:-.5,-.1],lac:.08});tag(x,905,nm,{p:clamp((k-.45)/.35),size:62,b:c,r:kind==='D'?-.03:.03});burst(sx,430,k,{n:18,r:300})}
  done();vignette(.18,'#0a3a3a')},
'de-dinh'(s){const he=s.hit('helium'),f=s.hit('one neutron'),gan=s.hit('far more easily'),en=s.on('most of the energy',.6,.2),ch=s.on('one neutron',1,.1,inOut);const u=clamp((s.t+.1)/(max(.3,s.t-gan)+.1)),A=inCubic(u),ep=smooth(clamp((he+1.1)/1.0)),om=he<-.05;const sh=shake(he>0&&he<.5?22*(1-he*2):0);
  bg(mix('#ff8ab0','#1a1a6e',ch),mix('#ffc27a','#6a2aa0',ch));if(ch<1){g.save();fade(1-ch);rays(960,540,{n:20,c:'#ffffff',a:.25});for(let i=0;i<12;i++){const u=frac(T*.25+i/12);at(140+rand(i)*1640,1100-u*1150,.3*sin(T+i),.6+.7*rand(i+3));path('M0 46C-70-4-52-56-18-48C-6-44 0-32 0-26C0-32 6-44 18-48C52-56 70-4 0 46Z','#ffffff88');done()}g.restore()}
  if(ch>0){g.save();fade(ch);stars({n:90,dx:-s.t*900});g.restore();speedLines({n:40,a:.4*ch,c:'#ffd86e',sp:3.4,len:460})}
  camera(960+sh[0],540+sh[1],lerp(1.02+.05*sin(s.t*.7),1.3,ep*(om?1:0))*(om?1:lerp(1.3,1,smooth(clamp((he+.05)/.5)))));
  if(om){const gap=gan<0?lerp(700,212,A):lerp(212,140,ep)+(1-ep)*10*sin(T*7),b=gan>0?abs(sin(T*7))*16*(1-ep):0;glow(960,540,420*A,'#fff3b0',.8);for(let i=0;i<3;i++)if(u>0&&u<1)for(const d of[-1,1])line(960+d*(gap+240),440+i*90,960+d*(gap+420+40*i),440+i*90,'#ffffff',12);
    nhan(960-gap,560-b,150,'D',{smile:1,open:.7,mood:.6,look:[.9,0],rot:.18*A+.16*sin(T*3.5)*clamp(gan)});nhan(960+gap,560-b,152,'T',{smile:1,open:.7,mood:.6,look:[-.9,0],rot:-.18*A,shut:gan>.1&&ep<.5?.9:undefined});shock(960,540,gan,{r:560,dur:.6});if(gan>0)for(let i=0;i<7;i++){const v=frac(gan*.7+rand(i*3)),X=640+i*106+30*sin(T*2+i);g.save();fade(sin(v*PI)*(1-ep));at(X,340-v*280,.2*sin(T*3+i),.8+.7*rand(i+2));path('M0 46C-70-4-52-56-18-48C-6-44 0-32 0-26C0-32 6-44 18-48C52-56 70-4 0 46Z','#f2245f');done();g.restore()}}
  else{const X=lerp(960,-620,inOut(clamp((f-.05)/.95))),nx=f<0?lerp(960,1150,outBack(clamp((he)/.4))):lerp(1150,1090,ch)+90*sin(clamp(f/2)*PI)+30*sin(T*2),ny=560+34*sin(T*2.6);
    // heli ở lại, xách túi con
    if(X>-400){nhan(X,560,140,'He',{smile:.8,look:[.9,-.1],rot:.06*sin(T*3)});at(X-60,790,.1*sin(T*3));path('M-50 0C-70-60-20-70 0-80C20-70 70-60 50 0Q0 24-50 0Z','#ffd23a');tiaDien(0,-26,.4,{c:'#ff8a1f'});done()}
    // nơtron vác bao năng lượng khổng lồ
    const k=f>.1?outBack(clamp((f-.1)/.5)):0;if(k>0){const bx=nx-190,by=ny-170+12*sin(T*9);glow(bx,by,560*k,'#ffd23a',.8);for(let i=0;i<8;i++){const v=frac(T*1.4+i/8);g.save();fade(1-v);dot(bx-220-v*900,by+(rand(i)-.5)*380,20*(1-v)+5,i%2?'#ffe75e':'#ff9a3a');g.restore()}
      at(bx,by,-.12+.05*sin(T*9),k*1.25);path('M-190 40C-240-120-120-210 10-196C150-200 226-90 176 50C140 160-140 170-190 40Z','#ffb52a');path('M60-186C190-170 220-70 176 50C140 140 40 160-20 150C130 90 150-70 60-186Z','#f08a1f');path('M-150-30C-160-110-80-160-30-158C-90-120-116-80-120-16Z','#ffe075');path('M120 70C160 96 170 120 196 128L150 160C140 130 110 120 96 100Z','#d8661a');tiaDien(-20,-10,1.6,{c:'#ffffff'});done()}
    hat(nx,ny,118,'n',{look:[.9,0],mood:-.8,smile:.7,open:.4+.2*sin(T*12),rot:.12});if(k>0){limb(nx-30,ny+10,nx-84,ny-120,80,80,-1,'#d9bd8c',34);for(const d of[0,1]){const w=T*16+d*PI;limb(nx-20+d*30,ny+100,nx-30+60*cos(w),ny+180-20*max(0,sin(w)),50,50,-1,d?'#d9bd8c':'#b89a68',26)}}
    if(he<.7){burst(960,540,he,{n:36,r:800,size:28});shock(960,540,he,{r:900,dur:.6});glow(960,540,900*(1-clamp(he/.5)),'#ffffff',1)}}
  tag(1470,890,'80%',{p:en,size:130,b:TOM});done();vignette(.22)},
'lua'(s){const v=s.on('bigger fire',1.5,.3,inOut),w=s.on('Without',.9,.3,inOut),n=s.hit('one hundred and fifty'),big=lerp(.35,1,v);const sh=shake(6*v+8*(n>0?1:0));
  bg('#2a0f3a','#6a1838','#c93a1a');camera(lerp(620,960,w)+sh[0],lerp(560,540,w)+sh[1],lerp(1.34,1,w));
  for(let i=0;i<10;i++)box(i*210-100,-60,190,900,i%2?'#3a1444':'#34103e',10);glow(960,900,1200,'#ff5a1f',.35+.45*v);
  // tường lửa sau
  for(let i=0;i<13;i++)flame(i*165-20,960,lerp(1,4.7+.8*sin(i*2),v)*lerp(.8,1,rand(i)),{seed:i*3,c:['#b3261c','#e8451f','#ff7a1f'],t:T*.6});
  // nồi trên dàn bếp
  box(700,560,1300,36,'#4a5599',8);for(let i=0;i<6;i++)box(740+i*230,560,26,420,'#2f3878');noi(1290,570,1.62,{hot:v,mood:.9,look:[-.7,.4],smile:-.6,open:.3+.5*v,run:.4+v,moHoi:1,mau:VANG});
  for(let i=0;i<8;i++)flame(760+i*160,925,lerp(1,2.65,v)*(1+.12*sin(T*7+i)),{seed:i,t:T*.9});box(660,910,1400,60,CHAM3,14);for(let i=0;i<14;i++)box(700+i*96,922,56,14,'#ffb23e',5);
  // núm vặn to bằng người
  at(560,650);dot(0,14,236,'#180a2c');dot(0,0,226,'#3a4488');dot(0,0,200,KEM);for(let i=0;i<11;i++){const a=PI*.75+i/10*PI*1.5;line(cos(a)*160,sin(a)*160,cos(a)*190,sin(a)*190,i>7?TOM:'#4a2140',i>7?17:10)}const ga=PI*.75+PI*1.5*lerp(.2,1,v)+.02*sin(T*40)*v;g.save();g.rotate(ga);dot(0,0,104,TOM2);dot(-5,-5,98,TOM);box(20,-20,150,40,TOM,14);box(26,-14,140,12,TOM3,6);g.restore();const hx=cos(ga)*128,hy=sin(ga)*128;done();
  bep(240,1050,1.55,{soot:.6,look:[.8,-.3],smile:.9,mood:-.5,open:.4+.4*v,lean:.1+.1*v,rh:[(560+hx*.8-240)/1.55-10,(650+hy*.8-1050)/1.55+60],lh:[-104,-60],nga:-.05,bong:false,br:1,trTruoc:false});
  for(let i=0;i<30;i++){const u=frac(T*(.4+.3*rand(i))+rand(i+3));g.save();fade(v*sin(u*PI));dot(rand(i*3)*1960+40*sin(u*7+i),1000-u*1050,4+7*rand(i),i%2?'#ffe75e':'#ff9a3a');g.restore()}
  if(n>-.1)tag(1290,112,enNum(Math.round(lerp(15,150,smooth(clamp(n/1.5))))*1e6)+' °C',{p:clamp((n+.1)/.3),size:88+8*bump(clamp(n/2),.6,.75,.76,.95),b:'#8c1a2c',r:-.02});done();vignette(.3,'#1a0418')},
'nhiet-ke'(s){const up=s.hit('ten times'),st=s.on('Steel melts',1.15,.45,inOut),tm=s.on('one thousand',.45,.15);const H0=880,cao=3600,sunY=H0-cao/10-60;
  // nhiệt kế đúng tỉ lệ: vạch Mặt Trời ở 1/10 chiều cao
  const len=inOut(clamp((s.t-.35)/2.2)),cy=lerp(lerp(520,H0-cao+430,len),640,st),dong=H0-cao*lerp(.1,1,len);
  const k=clamp((520-cy)/2600);bg(mix('#ffb27a','#0c0a3a',k),mix('#ffdf9a','#4a1f8c',k));if(k>.25){g.save();fade(clamp((k-.25)*2));stars({n:140,dy:-cy*.2});g.restore()}
  camera(960+shake(6*len*(1-st))[0],cy,lerp(1,1.22,st));
  for(let i=0;i<9;i++)cloud(i%2?180+rand(i)*480:1330+rand(i)*430,H0-700-i*330,1+.7*rand(i+3),i<5?'#fff3dc':'#c8b0ff');
  city(H0+40,{c:'#c05a6a',win:'#ffe9a0',n:16,h:300,seed:9});hills(H0+30,'#8a3a5c',{amp:30,seed:4});box(-300,H0+40,2600,700,'#5a2450');
  // nóc trường quay bị thủng
  path(`M340 ${H0+60}V${H0-90}Q960 ${H0-420} 1580 ${H0-90}V${H0+60}Z`,TOM);path(`M1200 ${H0+60}V${H0-219}Q1440 ${H0-180} 1580 ${H0-90}V${H0+60}Z`,TOM2);for(let i=0;i<13;i++)dot(400+i*94,H0-66,13,(floor(T*4)+i)%2?'#ffe75e':'#fff');box(320,H0-40,1280,30,DONG,8);path(`M850 ${H0-236}l34 40l26-30l30 38l40-36l32 34l44-40l-10 70H866Z`,'#3a0f2c');
  // ống thủy tinh
  box(900,H0-cao-60,120,cao+40,'#ffffff55',60);box(918,H0-cao-40,84,cao+20,'#ffffff44',42);box(926,dong,68,H0-dong-20,'#ff3f2f',30);box(934,dong+14,16,H0-dong-60,'#ff9a78',8);glow(960,dong,190,'#ffd23a',.9);blob(960,dong,46+10*sin(T*14),'#ffe75e',{sp:3,amp:.16});for(let i=1;i<=30;i++){const y=H0-cao*i/30;line(1020,y,i%3?1050:1080,y,'#ffffff',i%3?5:9)}
  // vạch Mặt Trời ở 1/10
  line(1000,H0-cao*.1,1290,H0-cao*.1,'#ffffff',9);matTroi(1410,H0-cao*.1-30,108,{look:[-.8,-.8],smile:-.1,open:.5,mood:.9});tag(1410,H0-cao*.1+118,'15,000,000 °C',{p:clamp((s.t-.3)*3),size:46,b:'#b3262b',r:0});
  tag(1290,H0-cao+60,'150,000,000 °C',{p:clamp((s.t-2.0)/.35)*(1-st),size:62,b:TOM,r:0});
  // Đom bay kèm để thấy tốc độ
  if(st<.7)dom(620+50*sin(T*1.6),lerp(620,dong+130,smooth(clamp((s.t-.25)/2.2))),1.25,{look:[.6,-.8],open:.5,mood:.8,smile:.6});
  // đáy: chảo thép chảy, ngay sát vạch 0
  if(st>0){g.save();fade(st*2);const m=clamp((s.hit('Steel melts')-.2)/2.2);at(560,H0+10);box(-250,60,500,50,CHAM3,12);for(let i=0;i<5;i++)flame(-170+i*85,66,.8,{seed:i});line(170,-46,520-60*m,-86+190*m*m,'#5a68a8',34);path(`M-230-60Q-210 ${30+20*m} 0 ${34+34*m}Q210 ${30+20*m} 230-60Z`,'#8b98c8');path(`M90 ${30+14*m}Q210 ${20+20*m} 230-60H130Z`,'#5a68a8');oval(0,-60,230,38,'#c8d2ee');oval(0,-56,196,27,mix('#6a76bd','#ff9a2a',m));for(let i=0;i<4;i++){const q=clamp(m*1.6-i*.22);if(q>0){box(-150+i*96-16,10,32,30+110*q,'#ffb52a',16);dot(-150+i*96,44+110*q,20,'#ffe075')}}eyes(0,-10,19,{gap:3,look:[.4,-.9]});mouth(0,24,34,{smile:-.5,open:.6,c:'#2a1746'});glow(0,0,330,'#ff8a2a',.5*m);done();line(790,H0-8,905,H0-8,'#ffe75e',12);g.restore();tag(560,H0-210,'1,500 °C',{p:tm,size:80,b:CHAM,r:0})}
  oval(960,H0+30,96,88,'#c2281f');oval(948,H0+20,70,62,'#ff5a3f');done();vignette(.24)},
'plasma'(s){const f=s.hit('fall apart'),b=s.on('becomes plasma',.9,.25,inOut),h=s.on('all in a hurry',.7,.25,inOut),rung=clamp((s.t-.2)/1.2);
  bg('#1a0f5c','#4a1a9c','#c02a8a');glow(960,540,1100,'#ff3f9e',.35*b);const sh=shake(f>0&&f<.6?20*(1-f):3*rung);camera(960+sh[0],540+sh[1],lerp(1.12,1,b)+.02*s.p);
  g.save();fade(.2);for(let i=0;i<9;i++){g.beginPath();for(let x=-100;x<=2050;x+=70){const y=120*i+40*sin(x*.006+T*1.4+i);x<0?g.moveTo(x,y):g.lineTo(x,y)}pen('#ff9ad0',10)}g.restore();
  const tan=clamp((f+.1)/.7);if(b>0){g.save();fade(b*(1-h*.55));plasma(960+80*h,540,300*b,{c:HONG,amp:.16,sp:1.8,tua:13,sy:.8});g.restore()}
  for(let i=0;i<24;i++){const c=i%6,r=floor(i/6),x0=210+c*300,y0=170+r*245,ph=rand(i)*TAU;let x=x0,y=y0;if(b>0){const R=250+320*rand(i+5),a=ph+T*(1.1+rand(i));x=lerp(x0,960+cos(a)*R*1.6,b);y=lerp(y0,540+sin(a)*R*.85,b)}
    if(h>0){const v=frac(rand(i+8)+s.hit('all in a hurry')*(.55+.25*rand(i)));x=lerp(x,-160+v*2300,h);y=lerp(y,150+rand(i+2)*780+24*abs(sin(T*9+i)),h)}
    if(b<1&&tan<1){const e=nguyenTu(x,y,74,i,tan,rung*(1-b));const a=ph,d=tan*tan*700;hat(e[0]+cos(a)*d,e[1]+sin(a)*d,24,'e',{look:[cos(a),sin(a)],mood:tan>0?.8:0,open:tan>0?.8:0})}
    else{const run=h>.2,q=46+18*rand(i+4);{hat(x,y,q,'p',{look:[.8,0],mood:run?.9:-.8,smile:run?-.4:.6,open:.6,rot:run?.15*sin(T*14+i):.35*sin(T*5+i)});if(run&&i%2===0){at(x+q*.4,y-q*1.0,-.1);path('M-20 0H20L16-22H-14Z','#1b0b3a');box(-28,-2,56,7,'#1b0b3a',3);done();at(x-q*.9,y+q*.8);box(-20,-4,40,28,'#8a4a2a',5);line(-8,-6,8,-6,'#ffb23e',5);done()}}}}
  if(tan>=1)for(let i=0;i<30;i++){const a=rand(i*3)*TAU+T*(2+2*rand(i)),R=180+520*rand(i+6);let x=960+cos(a)*R*1.5,y=540+sin(a)*R*.8;if(h>0){const v=frac(rand(i+18)+s.hit('all in a hurry')*(.9+.4*rand(i)));x=lerp(x,-100+v*2200,h);y=lerp(y,80+rand(i+11)*920,h)}const vx=h>.5?-60:-cos(a+PI/2)*40,vy=h>.5?0:-sin(a+PI/2)*30;line(x,y,x+vx,y+vy,'#8ff0ff88',10);hat(x,y,22,'e',{look:[.8,0],mood:-.7,open:.6})}
  shock(960,540,f,{r:1200,dur:.8,c:'#8ff0ff'});done();vignette(.3)},
'tuong'(s){const br=s.on('burn through',.8,.35),d=s.on('not the one',.35,.05,outBack),dt=s.hit('not the one'),lo=lerp(1,1.42,br)*lerp(1,.46,d);
  bg(mix('#7a1030','#0f5a78',clamp(d)),mix('#e8451f','#3aa7a0',clamp(d)));camera(lerp(960,1010,br),lerp(540,520,br),lerp(1,1.09,br)*lerp(1,.96,d)+.03*s.p);
  rays(lerp(1250,560,clamp(d)),lerp(420,520,clamp(d)),{n:20,c:d>.5?'#d8fff0':'#ffb52a',a:.2,r:1700});box(-300,900,2600,400,d>.5?'#0d4258':'#4a0c28');oval(960,906,1150,60,d>.5?'#17607a':'#6a1434');
  // cái bóng khổng lồ của plasma trùm lên nồi
  if(d<.5){g.save();fade(.35*(.4+br));blob(700,420,700*lo,'#3a0420',{amp:.12,sp:1.4});g.restore()}
  const run=(1-clamp(d))*(.5+br);softShadow(540,905,360,36,.5);noi(540,900,lerp(1.5,1.95,clamp(d)),{c:'#7f8cc9',sup:0,run,mood:lerp(1,-.5,clamp(d)),smile:lerp(-.8,.5,clamp(d)),open:lerp(.6,0,clamp(d)),look:[.9,lerp(-.7,-.1,clamp(d))],moHoi:1-clamp(d),va:[[-92,-62],[100,-58]]});
  if(d>.5)for(let i=0;i<4;i++)spark(330+i*140,520+60*(i%2),26*(.5+.5*sin(T*5+i*2)),'#ffffff',T);
  const px=lerp(1330-70*br,1420,clamp(d)),py=lerp(470,690,clamp(d))+(d>.5?8*sin(T*30):0);if(d>.5)softShadow(px,905,220,26,.45);
  // hai tay lửa vươn tới cái nồi
  if(d<.6)for(const q of[-1,1]){const tx=lerp(1050,800,br),ty=470+q*190+20*sin(T*5+q);dongSup([[px-120,py+q*120],[px-300,py+q*230],[tx,ty],[tx-60,ty-q*40]],70*lo*(1-d),{c:HONG});for(let i=0;i<3;i++)at(tx-50,ty-q*34,PI+(i-1)*.45,1),flame(0,0,.01),path('M0-22Q80-20 100 0Q80 20 0 22Z','#ff3f9e'),done()}
  plasma(px,py,330*lo,{c:HONG,amp:.12,sp:d>.5?2.6:1.5,tua:d>.5?7:13,cold:clamp(d)*.22,mat:(x,y,r)=>matPlasma(x,y,r,{look:[-.9,d>.5?-.2:.5],mood:d>.5?1:-1,smile:d>.5?-.6:.9,open:d>.5?.35:.85,mh:clamp(d)})});
  if(dt>0&&dt<.35){g.save();fade(.6*(1-dt/.35));bg('#ffffff');g.restore()}done();vignette(.3)},
'nguoi'(s){const a=s.hit('One touch'),c=s.hit('goes cold'),sc=s.on('gets a scar',.5,.25),mo=s.on('One touch',.8,.45,inOut),end=s.on('dinner is over',.5,.2);
  if(mo<1){// so mật độ: bên trái chật ních, bên phải mấy trăm nghìn lần thưa hơn
    const pp=s.on('hundreds of thousands',.9,.35,inOut);camera(lerp(520,985,pp),540,lerp(1.5,1.03,pp)+.03*sin(s.t*.8));box(-400,-60,1360,1200,'#ffd27a');box(960,-60,1020,1200,'#2a1466');const p=s.on('hundreds of thousands',.5,.3);for(let i=-3;i<12;i++)for(let j=0;j<14;j++){const x=36+i*84+(j%2)*42+11*sin(T*5+i*3+j),y=8+j*82+11*cos(T*6+j*2+i);if(x>915)continue;const e=(i*5+j*3+60)%7===0;dot(x,y,44,'#2a78c4');dot(x-2,y-3,41,e?'#ff8a5a':['#5ab4f0','#7cc8f7','#48a2e6'][(i+j*2+30)%3]);dot(x-12,y-16,9,'#e3f5ff');if(e){eyes(x,y-3,9,{gap:2.7,shut:blink(T,i)});mouth(x,y+18,18,{smile:-.7,open:.4,c:'#5a1a2a'})}}
    glow(1440,540,620,'#ff3f9e',.35+.1*p);for(let i=0;i<4;i++){const q=[[1180,300],[1650,260],[1330,800],[1730,790]][i];hat(q[0]+60*sin(T*1.7+i*2),q[1]+50*cos(T*1.4+i),i%2?46:62,i%2?'e':'p',{look:[sin(T+i),0],smile:-.1,mood:.6})}box(948,-60,24,1200,KEM);done()}
  if(mo>0){g.save();g.beginPath();g.rect(1960*(1-mo),-40,2100,1200);g.clip();const lanh=clamp((c+.35)/1.1);bg(mix('#4a1180','#33475e',lanh),mix('#a0207a','#5f7690',lanh));const sh=shake(a>0&&a<.4?16*(1-a/.4):0);camera(lerp(960,1190,sc)+sh[0],lerp(540,560,sc)+sh[1],lerp(1,1.26,sc)*(1-.1*end));
    // vách nồi bên phải
    box(1560,-200,700,1500,'#8b98c8');box(1560,-200,60,1500,'#dfe6fa');box(1760,-200,500,1500,'#5a68a8');for(let i=0;i<7;i++){dot(1700,40+i*180,22,'#5a68a8');dot(1694,34+i*180,17,'#c8d2ee')}
    const q=a>-.7?inCubic(clamp((a+.7)/.7)):0,rut=smooth(clamp((c-.3)/.8)),r=300*(1-.55*lanh);
    if(q>0&&rut<1)dongSup([[lerp(820,760,lanh),520],[1000,480],[lerp(1050,1300,q),500-30*q],[lerp(1080,1560,q),520]],150*(1-rut)*(1-.4*lanh),{c:HONG.map((x,i)=>mix(x,['#3b4a68','#5a6d8c','#8397b0','#b7c6d4'][i],lanh))});
    if(end>.5)softShadow(690,905,180,24,.5);plasma(690,540+320*end*end,r,{c:HONG,cold:lanh,sp:1.5*(1-.75*lanh),tua:lanh>.6?0:11,mat:(x,y,R)=>matPlasma(x,y,R,{look:[.9,lanh>.5?.4:0],mood:lanh>.3?1:.6,smile:lanh>.3?-.7:.2,open:lanh>.3?0:.5,c:lanh>.5?'#1c2a40':'#4a0a50'})});
    // vầng lạnh lan ngược từ chỗ chạm
    if(a>0&&a<2.4)for(let i=0;i<3;i++){const u=clamp((a-i*.18)/1.5);if(u>0&&u<1){g.save();fade(1-u);g.beginPath();g.arc(1560,520,1250*u,0,TAU);pen('#c8f0ff',34*(1-u)+5);g.restore()}}
    if(lanh>.4)for(let i=0;i<26;i++){const u=frac(T*.13+rand(i));g.save();fade((lanh-.4)*sin(u*PI)*1.4);at(rand(i*3)*1560,u*1150-40,T+i,.6+rand(i));for(let k=0;k<3;k++){const b=k*PI/3;line(cos(b)*13,sin(b)*13,-cos(b)*13,-sin(b)*13,'#e8f8ff',4)}done();g.restore()}
    if(a>0){spark(1560,520,190*max(0,1-a*1.5),'#ffffff',a);const sv=clamp(a/.5);at(1590,520,0,sv);path('M-34-110L14-70L-8-30L34 6L-2 44L22 96L-34 120Z','#3a1a3a');path('M-34-70L-6-44L-22-10L8 14L-16 50L-34 70Z','#ff7a2a');done();if(sc>0)for(const yy of[-1,1]){at(1690,520+yy*0,yy*.75*sc,sc);box(-90,-24,180,48,'#f3c9a0',22);box(-28,-24,56,48,'#e0a878',4);done()}burst(1560,520,a,{n:20,r:320})}
    done();g.restore();if(mo<1)box(1960*(1-mo)-12,-20,24,1130,KEM)}
  // quán đóng cửa: ghế úp lên bàn, cục súp xám nằm trong nồi, đầu bếp lau sàn
  const dg=s.on('dinner is over',.55,.35,inOut);if(dg>0){g.save();g.beginPath();g.rect(-60,1160*(1-dg)-40,2100,1300);g.clip();bg('#1f2f52','#35507a','#5a7090');camera(960,540,1.12-.09*smooth(s.hit('dinner is over')/1.6));for(let i=0;i<4;i++){box(120+i*480,110,250,330,'#16223e',10);box(134+i*480,124,222,302,'#4a6a98',6);line(245+i*480,124,245+i*480,426,'#16223e',12);line(134+i*480,275,356+i*480,275,'#16223e',12)}box(-200,700,2400,500,'#24304e');for(let i=0;i<12;i++)line(-200+i*220,1100,200+i*150,700,'#2c3a5c',6);
    for(let t=0;t<3;t++){const x=250+t*690,y=690;box(x-150,y,300,22,'#8a6a5a',6);line(x,y+20,x,y+150,'#6a4a42',22);for(const d of[-1,1]){const X=x+d*78;box(X-50,y-26,100,24,'#a88070',6);for(const e2 of[-1,1])line(X+e2*36,y-26,X+e2*44,y-150,'#a88070',12);line(X-44,y-110,X+44,y-110,'#a88070',9)}}
    at(960,-40,.05*sin(T*1.4));line(0,0,0,210,'#16223e',8);path('M-90 270L-40 200H40L90 270Z','#c8a25a');glow(0,300,330,'#ffe0a0',.5);done();
    softShadow(640,1010,330,34,.5);path('M330 760C340 930 440 1010 640 1010C840 1010 940 930 950 760Z','#8b98c8');path('M720 1008C860 990 940 920 950 760H850C850 880 800 970 720 1008Z','#5a68a8');oval(640,760,310,60,'#c8d2ee');oval(640,764,280,46,'#232c4e');plasma(640,700,150,{c:HONG,cold:1,sp:.3,tua:0,sy:.72,mat:(x,y,R)=>matPlasma(x,y+10,R,{look:[.5,-.3],mood:1,smile:-.8,open:.05,c:'#1c2a40'})});path('M330 760C340 930 440 1010 640 1010C840 1010 940 930 950 760C860 822 420 822 330 760Z','#a3b0da');for(let i=0;i<3;i++){const v=frac(T*.4+i/3);g.save();fade(.6*sin(v*PI));dot(560+i*80+20*sin(v*5),600-v*150,14+20*v,'#c8d8e8');g.restore()}
    const m=sin(T*3.2);bep(1440+20*m,1040,1.4,{dir:-1,soot:.55,look:[.7,.5],mood:1,smile:-.6,lean:.1,lh:[60,-120],rh:[120+30*m,-190],trTruoc:true,cam:()=>{at(0,0,-.35-.15*m);line(0,-120,0,290,'#c8a070',13);for(let i=0;i<9;i++)line(-24+i*6,285,-54+i*13,360,'#e8ecf8',11);done()}});done();g.restore()}
  vignette(.26)},
'cau-do'(s){const r=s.on('riddle',.6,.2),h=s.hit('How do you hold'),n=s.on('nothing is allowed',.5,.1),z=s.on('How do you hold',.9,.2,inOut);
  camera(lerp(960,960,z),lerp(540,560,z),lerp(1.02,1.12,z)+.03*s.p);phimTruong({hung:.2,toi:.35,vomY:700});const Y=560+16*sin(T*1.7);denRoi(960,-60,.02*sin(T),{w:330,h:1200,a:.3});
  softShadow(960,930,300,36,.5);plasma(960,Y,175,{sp:1.4,mat:(x,y,q)=>matPlasma(x,y,q,{look:[sin(T*2.2),.1],mood:1,smile:-.1,open:.35,c:'#7a2410'})});
  // hơi nóng cuộn thành dấu hỏi
  if(r>0){g.save();g.lineCap='round';at(960,Y-290,.05*sin(T*1.5),r*1.0);for(const[c,w]of[['#ff8a2a',58],['#fff3b0',34]]){g.beginPath();g.moveTo(-64,-70);g.bezierCurveTo(-60,-150,74,-150,68,-62);g.bezierCurveTo(64,-6,0,-10,0,48);pen(c,w);dot(0,102,w*.62,c)}done();g.restore()}
  // ba dụng cụ thò tới rồi rụt lại
  const tho=(d,p)=>{const u=clamp((h+.9-d)/1.5);return u<=0||u>=1?0:u<.45?outCubic(u/.45):u<.55?1:1-inCubic((u-.55)/.45)};const a1=max(tho(0),.18),a2=max(tho(1.1),.18),a3=max(tho(2.1),n>0?.5+.12*sin(T*9):.18);
  at(lerp(80,720,a1),lerp(1050,740,a1),-.95+.05*sin(T*20)*(a1>.8?1:0),2.1);va(0,130,1,0);if(a1>.7){glow(0,-80,80,'#ff5a1f',.8)}done();
  at(lerp(1870,1230,a2),lerp(180,430,a2),.5+PI);line(0,0,0,-560,'#b5662a',26);g.save();fade(.9);path('M-120 10C-110 190 110 190 120 10Z','#c8f5e888');for(let i=0;i<7;i++){line(-100+i*33,20,-70+i*23,130,'#ffffff',4);line(-110+i*4,20+i*18,110-i*4,20+i*18,'#ffffff',4)}g.restore();oval(0,8,124,32,'#ffffff00');g.beginPath();g.ellipse(0,8,124,32,0,0,TAU);pen('#36b8b0',18);if(a2>.7)flame(0,140,1,{seed:4});done();
  at(lerp(1960,1210,a3),lerp(1040,700,a3),-.5+.04*sin(T*26)*(a3>.4?1:0),1.25);path('M330 90L20 84C-60 90-130 60-150 10C-160-20-120-40-90-24L-60-6C-80-60-60-100-30-92C-4-90 6-60 14-30L330-50Z','#d8488f');path('M330 90L20 84C-60 90-130 60-150 10C-80 50 60 40 330 34Z','#a82a6e');box(250,-66,60,170,KEM,12);if(a3>.6)for(let i=0;i<3;i++){const u=frac(T*1.3+i/3);g.save();fade(1-u);dot(-120+20*i,-40-120*u,16+22*u,'#e8dcff');g.restore()}done();
  // giám khảo gõ đồng hồ
  denGK(330,930,.92,{look:[.7,.1],lid:.3,mood:-.8,smile:-.5,lh:[-30,-104],rh:[lerp(20,34,abs(sin(T*7))),-128+18*abs(sin(T*7))],nghieng:.04*sin(T*2)});at(296,832);dot(0,0,34,DONG);dot(0,0,26,'#fff');line(0,0,0,-18,CHAM,5);line(0,0,14*cos(T),14*sin(T),TOM,4);done();banGK(330,930,.92);
  done();dauKhan(1100,{hung:.1});vignette(.34)}
});

// ==== src/35-may.js
// ===== CÁC CỖ MÁY THẬT, mỗi máy một dáng để nhìn là phân biệt
const strokePts=(pts,c,w,close=false)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath();const j=g.lineJoin;g.lineJoin='round';pen(c,w);g.lineJoin=j};
// ZETA 1958: chiếc bánh vòng nhôm dựng đứng, đai đồng quấn, chân đế gạch. gốc ở sàn
function mayZeta(x,y,s,o={}){const {sang=1,look=[0,0],smile=.6,open=0,mood=0,lanh=0}=o,A=lanh?'#8b98b8':'#d9b98a',B=lanh?'#5a6788':'#a67c48',C=lanh?'#b9c6dd':'#f3dcae';at(x,y,0,s);
  for(const d of[-1,1]){path(`M${d*300} 0L${d*230}-190H${d*130}L${d*140} 0Z`,'#6a4428');box(d*230-90,-26,180,30,'#4a2c1a',5)}
  ring(0,-360,250,B,150);ring(-6,-366,250,A,134);ring(-18,-382,266,C,26);
  if(sang>0){glow(0,-360,330,'#ffb347',.55*sang);ring(0,-360,250,alpha(lanh?'#7fb0e0':'#ff8a3a',.7*sang),34);ring(0,-360,250,alpha('#fff2c0',.8*sang),12)}
  for(let i=0;i<16;i++){const a=i/16*TAU+.1;at(cos(a)*250,-360+sin(a)*250,a);box(-80,-15,160,30,i%2?'#b5652a':'#8f4a1e',6);box(-74,-13,148,7,'#e8a060',3);done()}
  for(let i=0;i<4;i++){const a=i*PI/2+.3;dot(cos(a)*250,-360+sin(a)*250,42,'#4a2c1a');dot(cos(a)*250,-360+sin(a)*250,31,sang>0?'#ffe7a0':'#7a8aa8')}
  if(o.mat!==false){dot(0,-360,150,'#5a371f');dot(-4,-364,138,'#7a4c2a');eyes(0,-380,30,{gap:3,look,shut:o.shut});for(const d of[-1,1])line(d*22,-430-mood*10,d*66,-428+mood*8,'#2a140a',9);mouth(0,-310,64,{smile,open,c:'#2a140a'})}done()}
// T-3 1968: vòng nhỏ mập nằm ngang, tám cuộn đồng tròn to, khung sắt xanh quân lam. gốc ở chân bàn
function mayT3(x,y,s,o={}){const {sang=1}=o;at(x,y,0,s);box(-400,-60,800,60,'#2f5a52',10);box(-400,-60,800,18,'#4a8577',8);
  box(-60,-620,120,560,'#3a7568');box(20,-620,40,560,'#25544a');glow(0,-300,560*sang,'#ff7a2a',.6*sang);
  const C=(a,t)=>{const cx=cos(a)*270,cy=-300+sin(a)*78;at(cx,cy,0,max(.3,abs(cos(a))*.75+.25)*(1+.16*sin(a)),1+.16*sin(a));ring(0,0,112,'#7a3416',54);ring(-3,-4,112,'#d9772e',42);ring(-10,-12,118,'#ffb878',9);done()};
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;if(sin(a)<0)C(a)}
  const E=(w,c)=>{g.beginPath();g.ellipse(0,-300,270,78,0,0,TAU);pen(c,w)};E(112,'#9aa8b8');E(96,'#c6d2dc');E(64*sang+2,'#ff5a1f');E(40*sang+1,'#ffc23a');E(16*sang,'#fffbe0');
  box(-52,-560,104,240,'#3a7568');
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;if(sin(a)>=0)C(a)}
  for(const d of[-1,1]){box(d*430-55,-660,110,660,'#3a7568',6);box(d*430+(d>0?10:-55),-660,45,660,'#25544a',4)}box(-485,-690,970,96,'#4a8577',8);box(-485,-640,970,46,'#2f5a52',4);for(let i=0;i<9;i++)dot(-440+i*110,-668,9,'#a8d8c8');done()}
// JET: tám càng sắt cam khổng lồ ôm quanh thân tròn. gốc ở sàn
function mayJet(x,y,s,o={}){const {sang=1,gat=0,mat=0}=o;at(x,y,0,s);softShadow(0,4,620,60,.45);
  const G=(a)=>{const cx=cos(a)*430,cy=sin(a)*92,k=1+.14*sin(a),t=sin(a)>0;path(`M0 ${-640}L${cx*1.02} ${-640+cy*.5}Q${cx*1.32} ${-640+cy*.6} ${cx*1.32} ${-540+cy}V${-90+cy}Q${cx*1.32} ${-10+cy} ${cx*1.0} ${-10+cy}L${cx*.8} ${-10+cy}V${-96+cy}H${cx*1.02}V${-520+cy}H0Z`,t?(cos(a)>0?'#e0601c':'#ff8a2a'):'#a8431a');if(t)line(cx*1.17,-520+cy,cx*1.17,-110+cy,'#ffc07a',12*k)};
  for(let i=0;i<8;i++){const a=i/8*TAU+.39;if(sin(a)<0)G(a)}
  path('M-300-470H300V-90Q0 10-300-90Z','#8b98c8');path('M110-470H300V-90Q220-52 110-40Z','#5a68a8');oval(0,-470,300,70,'#c2cde8');
  const E=(w,c)=>{g.beginPath();g.ellipse(0,-280,300,64,0,-.1,PI+.1);pen(c,w)};E(150,'#2c3470');if(sang>0){glow(0,-250,430*sang,'#ff5fa0',.7*sang);E(96,alpha('#c02a9a',sang));E(64,alpha('#ff5fa0',sang));E(26,alpha('#ffe0f2',sang))}
  for(let i=0;i<5;i++){const a=.42+i*.575;box(cos(a)*300-17,-372+sin(a)*64,34,184,'#ffb23e',8)}
  for(let i=0;i<8;i++){const a=i/8*TAU+.39;if(sin(a)>=0)G(a)}
  at(0,-650,gat);path('M-170 20V-70Q0-130 170-70V20Q0 62-170 20Z','#ff9a3a');path('M60-104Q130-92 170-70V20Q120 42 60 46Z','#e0601c');if(mat){eyes(0,-40,26,{gap:3,look:o.look||[0,.2],shut:o.shut,lid:o.lid||0,lidc:'#e0601c'});mouth(0,4,46,{smile:o.smile??.6,open:0,c:'#5a1a10'})}done();done()}
// WEST: thùng trắng bóng, một ô kính tròn to nhìn vào plasma tím. gốc ở sàn
function mayWest(x,y,s,o={}){const {sang=1}=o;at(x,y,0,s);softShadow(0,4,480,44,.4);for(const d of[-1,1])box(d*300-36,-90,72,92,'#2a3a6a',8);
  box(-420,-640,840,570,'#e8eefb',90);path('M160-640H330Q420-640 420-550V-160Q420-70 330-70H160Z','#b5c2e2');box(-420,-560,840,22,'#4a7be0');box(-420,-180,840,22,'#4a7be0');
  for(const d of[-1,1]){box(d*420-50,-470,100,200,'#8fa2d0',16);box(d*420-50,-470,100,28,'#c8d4ee',10)}for(let i=0;i<5;i++){box(-300+i*140,-720,60,92,i%2?'#4a7be0':'#8fa2d0',8)}
  dot(0,-355,226,'#4a5a8c');dot(0,-355,204,'#8fa2d0');for(let i=0;i<16;i++)dot(cos(i*TAU/16)*204,-355+sin(i*TAU/16)*204,9,'#e8eefb');dot(0,-355,184,'#1a1048');
  clip(()=>g.arc(0,-355,184,0,TAU),()=>{for(let i=0;i<6;i++)line(-190+i*76,-560,-190+i*76,-150,'#2c1c6a',10);glow(0,-355,230,'#a06aff',.9*sang);const t=T*.7;for(const[w,c]of[[120,'#6a3ae0'],[82,'#a47aff'],[44,'#dcc8ff']]){g.beginPath();for(let i=0;i<=12;i++)g.lineTo(-210+i*35,-340+26*sin(i*.5+t)+10*sin(i*.9-t));pen(alpha(c,sang),w)}});
  g.beginPath();g.arc(0,-355,166,PI*1.08,PI*1.4);pen('#ffffffbb',14);done()}
// Buồng bắn NIF: quả cầu xanh lam đầy lỗ, ống tia cắm quanh. gốc ở tâm cầu
function buongNif(x,y,s,o={}){const {tia=0,mo=0}=o;at(x,y,0,s);for(let i=0;i<20;i++){const a=i/20*TAU+.08;at(0,0,a);box(300,-26,520,52,i%2?'#3a5ac0':'#2f4aa8',6);box(300,-26,520,14,'#7a9aff',4);box(350,-38,34,76,'#c8d4ee',5);if(tia>0)box(300,-9,520,18,alpha('#8affc8',tia),8);done()}
  dot(0,0,340,'#16246a');dot(0,0,326,'#2f56c8');clip(()=>g.arc(0,0,326,0,TAU),()=>{dot(-60,-70,330,'#3f6ae0');dot(-120,-130,220,'#5a86f5')});
  for(let k=0;k<3;k++)for(let i=0;i<[6,12,16][k];i++){const n=[6,12,16][k],a=i/n*TAU+k*.3,r=[120,205,280][k],q=[1,.86,.6][k];if(mo>0&&r<150)continue;at(cos(a)*r,sin(a)*r,a);for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(u*13*q-10*q,v*13-10,20*q,20,tia>0?mix('#122a80','#b5ffe0',tia):'#122a80',5);done()}
  if(mo>0){dot(0,0,190*mo,'#c8d4ee');dot(0,0,172*mo,'#0a0f3a')}done()}
// ITER: mặt cắt cỗ máy cao như tòa nhà, hai quả tim hồng hai bên trụ giữa. gốc ở sàn, cao ~900
function mayIter(x,y,s,o={}){const {sang=1,xay=1}=o;at(x,y,0,s);softShadow(0,6,700,50,.4);clip(()=>g.rect(-760,-980*xay-20,1520,980*xay+80),()=>{
  path('M-620 0V-820Q-620-900-540-900H540Q620-900 620-820V0Z','#5a7a8c');path('M-580-10V-810Q-580-862-528-862H528Q580-862 580-810V-10Z','#1f3a5a');box(-660,-60,1320,64,'#8fb0ba',8);box(-660,-60,1320,18,'#c8dfe0',6);
  for(const d of[-1,1]){at(0,0,0,d,1);const D='M110-770C330-820 520-640 520-440C520-240 330-70 110-120Z',D2='M176-700C330-728 440-590 440-440C440-290 330-165 176-196Z';path(D,'#e8892a');path('M330-752C450-690 520-570 520-440C520-300 440-190 330-138C400-220 440-330 440-440C440-550 400-670 330-752Z','#b85c1c');path(D2,'#8fa8c8');at(306,-444,0,.84);path('M-140-236C10-262 132-140 132 0C132 140 10 244-140 214Z','#2a1450');if(sang>0){glow(0,0,330,'#ff4fa0',.7*sang);for(const[k,c]of[[.86,'#c02a9a'],[.68,'#ff5fa0'],[.42,'#ffb0d8'],[.18,'#fff0fa']]){g.save();fade(sang);g.scale(k*(1+.02*sin(T*5)),k*(1+.02*sin(T*5)));path('M-140-236C10-262 132-140 132 0C132 140 10 244-140 214Z',c);g.restore()}}done();for(const yy of[-640,-440,-250])box(520,yy-24,66,48,'#c8dfe0',6);done()}
  box(-84,-800,168,730,'#c8772a',10);for(let i=0;i<9;i++)box(-84,-790+i*80,168,44,i%2?'#ffb45a':'#f0932c',6);box(30,-800,54,730,'#00000022',6)});done()}
function laoHuong(y,o={}){const {n=9,c=['#7a5ad8','#9a7af0','#5f44b8']}=o;for(let r=0;r<n;r++){const q=r/n,yy=y+q*q*520,h=26+70*q;for(let i=0;i<Math.ceil(64-34*q);i++){const x=-60+i*(2080/(64-34*q))+((r%2)*20);const b=5*sin(T*1.6+i*.6+r);line(x,yy+h*.6,x+b*.4,yy,'#4a8a5a',3+3*q);oval(x+b,yy-h*.3,7+9*q,h*.55,c[(i+r)%3],.08*sin(i))}}}
// cột điện cao thế
function cotDien(x,y,s,o={}){at(x,y,0,s);const c=o.c||'#4a3a6a';line(-70,0,-18,-420,c,10);line(70,0,18,-420,c,10);for(let i=0;i<5;i++){const a=70-i*11,b=70-(i+1)*11;line(-a,-i*84,b,-(i+1)*84,c,5);line(a,-i*84,-b,-(i+1)*84,c,5)}for(const[h,w]of[[-300,150],[-400,110]]){line(-w,h,w,h,c,9);for(const d of[-1,1])box(d*w-5,h,10,34,'#c8e0ff',4)}done()}

// ==== src/40-nam-cham.js
// ===== VÒNG NAM CHÂM (25–38)
KZ.enter({'noi-vo-hinh':{type:'zoom',x:960,y:560,len:.55},'hai-dau':{type:'wipe',dir:'right',len:.5},'zeta-mung':{type:'flash',len:.4,c:'#fff0c8'},'lien-xo':{type:'wipe',dir:'left',len:.6},'tokamak':{type:'iris',x:960,y:540,len:.6},'luoi':{type:'cut'},'lanh':{type:'push',dir:'left',len:.5},'jet-97':{type:'wipe',dir:'up',len:.5},'west':{type:'wipe',dir:'left',len:.5},'toi-den':{type:'fade',len:.5}});
function toBao(x,y,s,r,i=0,o={}){at(x,y,r,s);box(-92,-118,184,236,o.uot?'#a9b4c4':'#f6ead0',4);box(-78,-104,156,26,o.uot?'#4a5568':'#4a3424',2);box(-78,-68,156,84,o.uot?'#7f8da4':'#d9b98a',2);sphereNho(0,-26,28);for(let k=0;k<6;k++)box(k%2?6:-78,30+floor(k/2)*24,72,10,o.uot?'#6b788e':'#b89a72',2);done()}
function sphereNho(x,y,r){for(let i=0;i<10;i++){const a=i*TAU/10;line(x+cos(a)*r*1.1,y+sin(a)*r*1.1,x+cos(a)*r*1.5,y+sin(a)*r*1.5,'#c97a2a',6)}dot(x,y,r,'#e8973a')}
function cup(x,y,s,o={}){at(x,y,0,s);for(const d of[-1,1]){g.beginPath();g.ellipse(d*66,-150,34,40,0,0,TAU);pen(DONG2,15)}path('M-74-200H74C74-110 40-76 16-70V-34H46V0H-46V-34H-16V-70C-40-76-74-110-74-200Z',DONG);path('M20-200H74C74-110 40-76 16-70V-34H46V0H6V-70C24-90 30-140 20-200Z',DONG2);path('M-58-188H-36C-36-140-30-110-18-92C-44-112-56-150-58-188Z','#ffe3a0');dot(0,-140,24,'#ffe3a0');sphereNho(0,-140,15);done()}
// nam châm móng ngựa. gốc giữa hai cực, cực quay xuống
function namCham(x,y,s,r=0){at(x,y,r,s);path('M-96 0V-70C-96-200 96-200 96-70V0H44V-70C44-130-44-130-44-70V0Z','#e8453a');path('M30-152C70-140 96-110 96-70V0H44V-70C44-100 42-130 30-152Z','#b4242e');box(-96,-34,52,36,'#eef2ff');box(44,-34,52,36,'#c2cde8');done()}
KZ.film({
'noi-vo-hinh'(s){const p=s.hit('magnets can push'),b=s.on('builds a pot',1.4,.2,inOut),m=s.on('magnetic force',.9,.35,inOut);
  camera(lerp(960,960,b),lerp(500,560,b),lerp(1.32,1,b)-.03*m);bg('#062a44','#0a5a6e','#0f8a86');glow(960,560,1000,'#2fe0d0',.25);for(let i=0;i<8;i++){g.save();fade(.18);ring(960,560,260+i*130+10*sin(T+i),'#7ffff0',7);g.restore()}
  oval(960,1000,900,120,'#06203a');oval(960,986,860,104,'#0c4256');
  const ep=p>0?bump(clamp(p/1.5),0,.35,.65,1):0,q=.5+.5*sin(T*2.2);
  // đường sức dựng thành cái nồi
  if(b>0){g.save();g.lineCap='round';for(let j=0;j<9;j++){const k=clamp(b*1.8-j*.09),u=j/8,yy=lerp(330,900,u),rx=lerp(430,300,pow(u,1.7));if(k<=0)continue;g.beginPath();g.ellipse(960,yy,rx,rx*.17,0,PI*.5-PI*k,PI*.5+PI*k);pen(j%2?'#7ffff0':'#d8fffa',j===0?13:7);g.setLineDash([26,60]);g.lineDashOffset=-T*160*(j%2?1:-1);pen('#ffffff',5);g.setLineDash([])}
    for(let j=0;j<11;j++){const a=j/10*2-1,k=clamp(b*1.6-.4);if(k>0){g.save();fade(k*.75);curve(960+a*430,330,960+a*470,640,960+a*250,930,'#7ffff0',5);g.restore()}}
    for(const d of[-1,1]){const k=clamp(b*2-1);if(k>0){g.beginPath();g.moveTo(960+d*424,430);g.bezierCurveTo(960+d*640,400,960+d*640,600,960+d*410,570);g.save();fade(k);pen('#d8fffa',15);g.restore()}}g.restore();glow(960,600,620*b,'#5affee',.35*b+.25*m*q)}
  softShadow(960,960,230,30,.4);plasma(960+20*ep*sin(T*30),lerp(560,620,b),lerp(190,215,b)*(1-.13*ep),{c:HONG,sy:1-.12*ep,sp:1.5,mat:(x,y,r)=>matPlasma(x,y,r,{look:[lerp(.8*sin(T*1.6),0,m),m>.3?.1:-.5],mood:m>.3?.4:.9,smile:m>.3?.7:-.3,open:.3})});
  // nam châm áp vào, tới 'builds' thì đứng vào chỗ
  for(let i=0;i<6;i++){const a=i/6*TAU+PI/6,R=lerp(lerp(620,430,clamp((p+.5)/.5)),760,b);const x=960+cos(a)*R,y=lerp(560,600,b)+sin(a)*R*lerp(.8,.62,b);namCham(x,y,lerp(.95,.8,b),a+PI/2+PI+PI);if(p>0&&b<.5)for(let k=0;k<3;k++){const u=frac(T*1.4+k/3);g.save();fade(sin(u*PI)*.8);const rr=R-60-u*150;g.beginPath();g.arc(960,560,rr,a-.22,a+.22);pen('#ffffff',7);g.restore()}}
  bep(lerp(420,250,b),1040,1.25,{soot:.5,look:[.8,-.3],smile:1,open:m*.5,mood:.6,rh:[lerp(130,170,b),-240],lh:[-90,-60],br:1,cam:()=>{if(b<.9)namCham(20,-20,.4,1.2)}});
  done();vignette(.3)},
'hai-dau'(s){const o1=s.hit('ran out'),be=s.on('bent the tube',1.5,.25,inOut),no=s.on('No ends',.5,.1),B=be;
  bg('#ffd45a','#ff9d5a');for(let i=0;i<14;i++)dot(i*150,130+(i%2)*760,70,'#ffffff22');camera(960,540,1.02+.05*s.p);box(-200,930,2400,300,'#e8604a');box(-200,922,2400,16,'#fff0c8');
  // ống từ trường: thẳng -> vòng
  const L=1500,th=max(.001,B*TAU*.999),R=L/th,cy=lerp(470,500+239*1,B),pts=[];for(let i=0;i<=60;i++){const u=i/60-.5;pts.push([960+R*sin(th*u),cy-R*(1-cos(th*u))])}
  strokePts(pts,'#1c5a7a',206);strokePts(pts,'#8fe6f0',182);strokePts(pts,'#d8fbff',150);strokePts(pts,'#8a1fd0',104);strokePts(pts,'#ff3f9e',80);g.save();g.setLineDash([120,70]);g.lineDashOffset=-T*520;strokePts(pts,'#ffc0e2',34);g.restore();
  for(let i=3;i<60;i+=6){const a=pts[i],b=pts[i+1],h=atan2(b[1]-a[1],b[0]-a[0])+PI/2;at(a[0],a[1],h);box(-112,-20,224,40,'#2a3192',12);box(-112,-20,224,13,'#5a68e0',6);done()}
  const bit=1-smooth(B*1.8);if(bit>0)for(const d of[-1,1]){const e=d<0?pts[0]:pts[60];for(let k=0;k<16;k++){const u=frac(T*(1.1+.4*rand(k))+rand(k*3)),x=e[0]+d*u*330,y=e[1]+(rand(k)-.5)*110+u*u*430;g.save();fade(bit*(1-u*.7));dot(x,y,lerp(44,12,u),k%3?'#ff5fa8':'#ffd0ea');g.restore()}oval(clamp(e[0]+d*230,60,1860),944,230*bit,30,'#d8307a');oval(clamp(e[0]+d*230,60,1860),940,180*bit,18,'#ff7ab8')}
  if(B>.96){glow(960,cy,420,'#ffffff',.4*no);shock(pts[0][0],pts[0][1],s.hit('No ends')+.3,{r:420,dur:.7})}
  // đầu bếp chạy đi chạy lại, rồi ngồi giữa vòng
  const ch=(s.t*.62)%2,x0=ch<1?lerp(330,1590,smooth(ch)):lerp(1590,330,smooth(ch-1)),dir=ch<1?1:-1;
  if(B<.05)bep(x0,1040,1.15,{dir,di:s.t*330,soot:.6,look:[.9,-.6],mood:1,smile:-.5,open:.8,lh:[-60,-250],rh:[120,-240],nga:-.1,camL:()=>{oval(0,-10,50,44,'#c98a4a');oval(0,-20,42,24,'#e8b070')},cam:()=>{oval(0,-10,50,44,'#c98a4a');oval(0,-20,42,24,'#e8b070')}});
  else bep(lerp(x0,300,smooth(B*2.5)),1040,1.25,{soot:.6,look:[.9,-.3],mood:.6,smile:1,open:no*.6,rh:[lerp(90,150,B),lerp(-150,-250,B)],lh:[-90,-64],br:1});
  done();vignette(.16,'#7a1a10')},
'zeta-mung'(s){const w=s.hit('seemed to win'),n=s.on('newspapers',.6,.1),l=s.on('A little Sun',.8,.1,inOut);
  bg('#5a3a22','#a8763e','#e0b06a');camera(lerp(960,960,l),lerp(500,520,l),lerp(1.05,1.42,l));lightShafts({n:6,c:'#fff0c0',a:.22});for(let i=0;i<9;i++){path(`M${i*240-60} -40H${i*240+20}V900H${i*240-60}Z`,'#7a5230');box(i*240+60,120,100,210,'#e8c890',4);line(i*240+110,120,i*240+110,330,'#7a5230',8)}
  box(-200,840,2400,400,'#6a4526');for(let i=0;i<16;i++)box(-100+i*140,846,124,14,'#8a5c34');
  // bục vinh quang + máy
  path('M480 1100L560 850H1360L1440 1100Z','#8a2f24');path('M560 850H1360L1372 890H548Z','#c9563a');box(530,832,860,28,KEM,8);if(w>0)rays(960,480,{n:20,c:'#fff3c8',a:.3*clamp(w),r:1500});
  mayZeta(960,840,1.12,{sang:.6+.4*sin(T*6)*.5+l*.3,smile:1,open:w>0?.5:.1,look:[.3*sin(T*1.4),.1],mood:.6});tag(960,930,'1958',{p:clamp((s.t-.4)*3)*(1-clamp(l*4)),size:92,b:'#5a2414',r:0});
  // phóng viên giơ máy ảnh, đèn nháy
  for(const[x,i,d]of[[190,0,1],[420,2,1],[1510,1,-1],[1740,3,-1]]){folk(i,x,1120,1.75,{dir:d,look:[.5,-.6],smile:1,open:.4+.3*sin(T*6+i),mood:.5,rh:[70,-176+6*sin(T*5+i)],lh:[-30,-70],c:{top:['#7a5a3a','#5a4a3a','#8a6a44','#4a3a30'][i],leg:'#3a2a20'}});const mx=x+d*122,my=1120-1.75*250;box(mx-44,my-32,88,62,'#2a1a10',8);dot(mx+d*10,my,22,'#8a7a68');const f=frac(T*.9+i*.27);if(f<.13){glow(mx,my-60,420,'#ffffff',.9*(1-f/.13));spark(mx,my-60,110*(1-f/.13),'#ffffff',i)}}
  // báo bay
  for(let i=0;i<13;i++){const u=frac(rand(i)+T*.17*(1+.5*rand(i+2))),x=lerp(-200,2120,u),y=lerp(860,140,rand(i+4))-260*sin(u*PI)*n+60*sin(T*2+i);if(n>0){g.save();fade(n);toBao(x,y,.5+.5*rand(i+7),.5*sin(T*2.4+i),i);g.restore()}}
  phaoGiay(60,w,{});done();g.save();fade(.14);bg('#c98a3a');g.restore();vignette(.4,'#2a1408')},
'zeta-rut'(s){const c=s.on('far too cold',.6,.15,inOut),k=s.on('The signal had',.7,.1,inOut),nn=s.hit('something else');
  bg('#24344e','#4a6076','#7c8f9c');camera(lerp(lerp(900,1180,c),1380,k),lerp(lerp(560,640,c),560,k),lerp(lerp(1,2.0,c),1.35,k)+.02*s.p);
  hills(700,'#3a4c60',{amp:30,seed:7});for(let i=0;i<6;i++)box(80+i*330,430-40*(i%2),240,500,i%2?'#33455a':'#2d3d52',4);for(let i=0;i<12;i++)box(110+i*160,500,46,60,'#8fa2b4',3);
  // ZETA im lìm dưới mưa
  mayZeta(1520,880,.98,{sang:.35,lanh:1,smile:-.6,mood:1,look:[-.8,.3]});box(-300,872,2700,400,'#2a3a4c');for(let i=0;i<7;i++)oval(150+i*300,930+40*(i%2),150,18,'#5a7388');
  // tín hiệu thật ra từ chỗ khác: cú giật của súp
  if(k>0){for(let i=0;i<9;i++){const u=frac(T*.8+i/9),a=-2.6+.25*i;g.save();fade(k*sin(u*PI));hat(1290+cos(a)*u*430-20,520+sin(a)*u*360,26,'n',{look:[-.5,-.4],mood:.8,open:.6});g.restore()}const a0=PI;at(1520+cos(a0)*245,528,0,k);for(let i=0;i<4;i++)tiaDien(-10+26*(i%2),-70+i*46,1+.2*sin(T*20+i),{c:'#ffe14a',r:PI/2+.4*sin(T*17+i)});glow(0,0,180,'#ffe14a',.7);done()}
  // bát súp lạnh cắm nhiệt kế
  at(1180,872,0,.86);batSup(0,0,1.15,{sang:0,cold:1});oval(0,-128,128,16,'#5a7a9a');const run=c>.4&&k<.5?3*sin(T*40):0;at(run,-130,.16);box(-22,-250,44,270,'#e8f2fa',22);box(-10,-60,20,70,'#5aa0f0',10);dot(0,18,26,'#5aa0f0');for(let i=0;i<7;i++)line(12,-220+i*34,26,-220+i*34,'#4a5f78',4);done();for(let i=0;i<3;i++){at(-90+i*90,-200-26*(i%2),T*.6+i,1);for(let j=0;j<3;j++){const b=j*PI/3;line(cos(b)*15,sin(b)*15,-cos(b)*15,-sin(b)*15,'#dff2ff',5)}done()}done();
  // đầu bếp rón rén ôm cúp đi
  const x=lerp(1000,380,smooth(clamp(s.t/(s.hit('The soup was')<0?s.t+.2-s.hit('The soup was'):s.t+.001))));const w=s.t*150;bep(lerp(1000,300,clamp(s.t/3.6)),1010+6*abs(sin(s.t*5)),1.2,{dir:-1,di:w,soot:.6,look:[-.7,.1],mood:1,smile:-.5,lean:.1,trTruoc:true,lh:[74,-124],rh:[110,-150],br:1,bl:1,cam:()=>{cup(0,46,.86)}});
  for(let i=0;i<7;i++)toBao(120+i*280+40*rand(i),960+50*rand(i+2),.62,PI/2+.4*rand(i+5)-.2,i,{uot:1});
  g.save();fade(.55);for(let i=0;i<90;i++){const u=frac(rand(i)+T*(1.7+rand(i+3))),xx=rand(i*7)*2300-100-u*120;line(xx,u*1500-200,xx-14,u*1500-140,'#cfe4f2',3.5)}g.restore();done();vignette(.38,'#0c1624')},
'lien-xo'(s){const h=s.on('hotter than',.7,.1),nb=s.on('nobody believed',.7,.15,inOut);
  // nhìn từ sau cỗ máy ra hàng ghế nghi ngờ, rồi áp sát các khuôn mặt
  camera(lerp(960,1090,nb),lerp(560,450,nb),lerp(1,1.45,nb)+.03*s.p);bg('#d6e6ea','#a8c4cc');for(let i=0;i<4;i++){const x=90+i*480;box(x,70,330,430,'#6f8f8c',8);box(x+18,88,294,394,'#eef8ff',4);clip(()=>g.rect(x+18,88,294,394),()=>{for(let k=0;k<4;k++){box(x+30+k*74,300-50*(k%2),62,300,'#b6c9d8');}path(`M${x+165} 300C${x+100} 250 ${x+140} 200 ${x+165} 150C${x+190} 200 ${x+230} 250 ${x+165} 300Z`,i%2?'#d8604a':'#4a9a7a');for(let k=0;k<16;k++){const u=frac(T*.22+rand(k+i*9));dot(x+20+rand(k+i)*290+16*sin(T+k),90+u*400,7,'#ffffff')}});line(x+165,88,x+165,482,'#6f8f8c',12);line(x+18,290,x+312,290,'#6f8f8c',12)}
  box(-200,560,2400,200,'#7f9c98');for(let i=0;i<20;i++)box(-100+i*110,570,96,180,i%2?'#8aa8a3':'#86a29e');box(-200,750,2400,500,'#5a7672');
  for(let i=0;i<6;i++){const x=560+i*215,br=nb>0?1:.4;folk(i,x,870+(i%2)*26,1.72,{dir:i<3?1:-1,look:[lerp(.1,(i%2?.6:-.4),nb),lerp(.3,.1,nb)],smile:-.6,mood:-.9*br,lean:.03*sin(T*1.3+i),lh:[34,-84],rh:[-30,-78],c:{top:['#4a5a7a','#7a4a4a','#5a6a4a','#6a5a7a','#8a6a4a','#3f5f6f'][i]}})}
  // T-3 tiền cảnh trái
  mayT3(lerp(520,330,nb),1130,1.05,{sang:.7+.3*h+.06*sin(T*7)});if(h>0){const x=lerp(520,330,nb);g.save();fade(h);for(let i=0;i<8;i++){const u=frac(T*.5+i/8);g.save();fade(sin(u*PI));dot(x-260+i*74+18*sin(u*6+i),760-u*430,14+16*u,'#ffd9a0');g.restore()}g.restore()}
  tag(lerp(520,330,nb),1010,'1968',{p:clamp((s.t-.35)*3)*(1-nb),size:84,b:'#a8302a',r:0});done();vignette(.22,'#1a3a40')},
'nhiet-ke-laser'(s){const l=s.on('with their own',.6,.1,inOut),z=s.hit('laser light'),tr=s.on('The claim was true',.6,.1);
  if(l<1){const zz=smooth(clamp(s.t/3.2));camera(lerp(1000,1090,zz),lerp(700,540,zz),lerp(1.75,1.06,zz));bg('#243a78','#7a86c4','#f0b8b0');for(let i=0;i<9;i++)dot(1500,300,80,'#fff0d8');for(const[x,h,c]of[[1180,420,'#c9584a'],[1380,540,'#4a8a7a'],[1580,460,'#d8a03a'],[1790,380,'#7a5aa8']]){box(x-60,780-h,120,h+60,'#8a4a4a');path(`M${x} ${780-h-230}C${x+20} ${780-h-190} ${x+110} ${780-h-130} ${x+70} ${780-h-30}Q${x} ${780-h+20} ${x-70} ${780-h-30}C${x-110} ${780-h-130} ${x-20} ${780-h-190} ${x} ${780-h-230}Z`,c);for(let k=0;k<3;k++)curve(x-60+k*30,780-h-30,x-80+k*60,780-h-110,x,780-h-200,'#ffffff66',7);path(`M${x-82} ${780-h-60}Q${x} ${780-h-120} ${x+82} ${780-h-60}Q${x+60} ${780-h-140} ${x} ${780-h-226}Q${x-60} ${780-h-140} ${x-82} ${780-h-60}Z`,'#ffffff55')}
    hills(760,'#c8d8f0',{amp:30,seed:3});hills(860,'#eef5ff',{amp:22,seed:6});for(let i=0;i<5;i++){const x=1180-i*250+s.t*95,y=950+14*(i%2);for(let k=0;k<6;k++)oval(x-70-k*58,y+12,18,6,'#b8c8e4');folk(i,x,y,1.75,{pose:'walk',dir:1,sp:1.1,look:[.7,0],smile:i%2?-.1:.4,mood:.4,lean:.12,rh:[34,-76],lh:[-20,-70],c:{top:['#8a5a3a','#4a6a5a','#5a4a7a','#7a3a3a','#3a5a7a'][i]}});path(`M${x-54} ${y-262}Q${x} ${y-300} ${x+62} ${y-262}V${y-244}H${x-54}Z`,'#3a2a3a');box(x-124,y-232+5*sin(T*7+i),86,130,'#c98a4a',6);line(x-124,y-190,x-38,y-190,'#8a5a2a',8);line(x-81,y-232,x-81,y-102,'#8a5a2a',8)}
    for(let i=0;i<70;i++){const u=frac(rand(i)+T*(.16+.2*rand(i+5)));dot(rand(i*3)*2200-u*200,u*1180-40,4+8*rand(i+2),'#ffffff')}done()}
  if(l>0){g.save();g.beginPath();g.rect(-60,1120*(1-l)-40,2100,1300);g.clip();const f=z>0?clamp(z/.35):0;camera(lerp(960,1010,tr),lerp(560,520,tr),1.02+.1*tr);bg('#123a3e','#1f6a64');for(let i=0;i<12;i++)box(-60+i*180,-60,150,900,i%2?'#1a5450':'#17504c',4);box(-200,860,2400,400,'#0d2c30');box(-200,850,2400,16,'#4a8577');
    mayT3(960,900,1.12,{sang:1+.06*sin(T*8)});
    // súng laser trong thùng gỗ, tia xuyên vòng súp, kim nhảy
    box(60,470,300,170,'#c98a4a',10);box(60,470,300,30,'#e0a868',8);for(const x of[90,300])box(x,470,16,170,'#8a5a2a');box(340,528,130,54,'#c8d2ee',10);line(150,640,110,900,'#8a5a2a',20);line(270,640,310,900,'#8a5a2a',20);
    if(f>0){line(470,555,lerp(470,1610,f),555,'#ff2f4a',26);line(470,555,lerp(470,1610,f),555,'#ffd0d8',9);glow(690,555,160*f,'#ffffff',.8);glow(1230,555,160*f,'#ffffff',.8);for(let i=0;i<8;i++){const a=i*.8+T*2;line(690,555,690+cos(a)*90,555+sin(a)*90,'#ffb0b8',4)}}
    dot(1710,555,176,KEM);dot(1710,555,156,'#fffaf0');for(let i=0;i<9;i++){const a=PI*.8+i/8*PI*1.4;line(1710+cos(a)*118,555+sin(a)*118,1710+cos(a)*146,555+sin(a)*146,i>5?TOM:'#4a2140',i>5?14:8)}const kq=f>=1?outBack(clamp((z-.35)/.5)):0,a=PI*.85+PI*1.25*kq+.03*sin(T*30)*kq;line(1710,555,1710+cos(a)*122,555+sin(a)*122,TOM2,13);dot(1710,555,20,'#4a2140');line(1710,730,1710,900,'#c8d2ee',26);
    // hai phe bắt tay
    if(tr>0){const u=outCubic(tr);folk(0,lerp(-260,800,u),1100,2.05,{dir:1,look:[.7,0],smile:1,open:.4,mood:.5,rh:[78,-88+10*sin(T*9)],c:{top:'#8a5a3a'}});folk(3,lerp(2200,1130,u),1100,2.05,{dir:-1,look:[.7,0],smile:1,open:.4,mood:.5,rh:[78,-88+10*sin(T*9)],c:{top:'#4a5a7a'}});burst(965,900,s.hit('The claim was true')-.6,{n:18,r:260})}done();g.restore();if(l<1)box(-60,1120*(1-l)-52,2100,20,KEM)}
  vignette(.24)},
'tokamak'(s){const n=s.on('called a tokamak',.4,.1),k=s.hit('Soon');bg('#173a6e','#1f5a8e');camera(lerp(960,960,s.p),lerp(540,560,s.p),lerp(1.24,1,smooth(clamp((k+.5)/1.2))),-.05+.05*s.p);
  // bản đồ như khay bánh nhìn từ trên xuống
  box(60,60,1800,960,'#0f2a54',60);box(84,84,1752,912,'#2a74a8',46);for(let i=0;i<9;i++){g.save();fade(.18);line(84,160+i*100,1836,160+i*100,'#a8e0f0',4);line(180+i*200,84,180+i*200,996,'#a8e0f0',4);g.restore()}
  const D=['M200 230C300 170 520 170 590 250C620 320 520 360 470 420C440 480 420 500 400 480C360 420 300 420 270 360C220 330 170 290 200 230Z','M470 520C560 510 620 580 600 650C570 740 530 840 500 850C470 800 480 720 450 660C430 600 430 540 470 520Z','M850 250C900 190 1010 190 1040 230C1060 280 1000 330 940 340C880 350 830 310 850 250Z','M870 420C960 390 1080 420 1110 500C1100 580 1050 680 1000 740C960 740 950 640 920 580C860 560 820 480 870 420Z','M1070 220C1200 150 1500 160 1650 240C1700 300 1620 360 1560 400C1520 470 1440 460 1400 500C1340 540 1300 480 1240 440C1160 420 1060 330 1070 220Z','M1460 660C1540 620 1650 640 1670 710C1660 780 1540 790 1480 760C1440 730 1430 690 1460 660Z','M860 190C880 160 910 170 905 200C890 220 860 215 860 190Z','M1660 330C1690 330 1700 380 1680 410C1660 400 1650 360 1660 330Z'];
  for(const d of D){g.save();g.translate(8,14);path(d,'#12406a');g.restore();path(d,'#e8c078')}for(const d of D){g.save();g.clip(P(d));for(let i=0;i<40;i++)dot(170+rand(i)*1540,150+rand(i+9)*700,20+34*rand(i+3),'#f3d596');g.restore()}
  const C=[[1230,300,-9],[950,270,0],[880,205,.25],[330,300,.4],[440,360,.6],[1500,400,.75],[1680,370,.85],[1010,290,1],[1560,330,1.1],[1330,440,1.25],[560,690,1.4],[1420,280,1.5],[260,250,1.6],[980,480,1.75],[1590,250,1.9]];
  C.forEach(([x,y,t0],i)=>{const u=t0<0?1:outBack(clamp((k-t0+.1)/.4));if(u<=0)return;const big=t0<0?lerp(3.0,1,smooth(clamp((k+.5)/.9))):1,X=t0<0?lerp(960,x,smooth(clamp((k+.5)/.9))):x,Y=t0<0?lerp(540,y,smooth(clamp((k+.5)/.9))):y;at(X,Y,T*.4+i,u*big*.9);glow(0,0,110,'#ff7ab8',.7);dot(4,8,62,'#00000033');ring(0,0,44,'#5a2a6a',36);ring(0,0,44,'#ff5fa0',24);ring(0,0,44,'#ffe0f0',9);for(let j=0;j<8;j++){at(cos(j*PI/4)*44,sin(j*PI/4)*44,j*PI/4);box(-23,-6,46,12,'#ffb23e',4);done()}done();if(t0>=0)for(let j=0;j<2;j++){const v=frac(T*.7+j/2+i*.3);g.save();fade(sin(v*PI)*.7*u);dot(x+10*sin(v*7+i),y-40-v*90,9+12*v,'#ffffff');g.restore()}});
  // tay đầu bếp đeo găng đặt thêm bánh
  const g1=frac(k*.75);if(k>.2&&k<3.4){const c=C[min(14,4+floor(k*2.6))];const xx=lerp(2200,c[0]+80,sin(g1*PI)),yy=lerp(1200,c[1]+90,sin(g1*PI));at(xx,yy,-.7);path('M-60 40C-90-40-50-80-20-70C10-100 70-90 80-30L110 420H-50Z',TOM);path('M40-84C70-80 80-50 80-30L110 420H50Z',TOM2);path('M-60 40C-100 20-120-30-90-44C-60-50-50 0-30 20Z',TOM);box(-60,240,180,60,KEM,14);done()}
  tag(960,890,'TOKAMAK',{p:n*clamp(1-(k-.1)*2+1),size:104,b:TOM,r:-.02});done();vignette(.3)},
'ben-trong'(s){const v=s.on('while a current',1.0,-.1,inCubic),d2=s.on('twists the field',.6,.1),co=s.on('Giant coils',.6,.1);
  if(v<1){bg('#12104a','#3a1f8a','#7a2a8c');rays(960,560,{n:16,c:'#ff9ad0',a:.12});camera(960+60*v,560+30*v,lerp(1.05,1.35,co)+3.2*v);softShadow(960,860,800,90,.5);tokamak(960,580,1.25,{cuon:1,mo:lerp(1,.35,co)});if(co>0&&v<.5)for(let i=0;i<8;i++){const a=i/8*TAU+.2,u=frac(T*.9);g.save();fade(co*(1-u)*(1-v*2));arrow(960+cos(a)*(860-u*90),570+sin(a)*(430-u*50),960+cos(a)*(740-u*90),570+sin(a)*(350-u*50),'#8affee',13);g.restore()}
    dom(1590,330,1.05,{dir:-1,look:[.7,.4],open:.5,mood:.6});done()}
  if(v>.55){g.save();fade((v-.55)/.4);bg('#4a58a8');const fr=frac(s.t*1.5),n0=floor(s.t*1.5),DP='M-170-190C40-240 210-140 210 0C210 140 40 240-170 190Z',K=z=>{const k=4.2/(.9+.5*max(-1.65,z));return[960-z*z*7*k,540,k]};
    const TX=104,TY=-70,TR=58,ve=i=>{if(i>19)return;const z=i-fr,q=K(z);g.save();g.translate(q[0],q[1]);g.scale(q[2],q[2]);const W0=(i+n0)%2,c=mix(mix('#8a96d8','#5a48b0',clamp(z/7)),'#20125a',clamp((z-4)/13));path(DP,W0?c:dark(c,.2));g.clip(P(DP));for(let u=0;u<9;u++){const a=-1.35+u*.34;line(cos(a)*150,sin(a)*176,cos(a)*230,sin(a)*240,'#00000022',3)}if((i+n0)%3===0)path(DP,'#ffb23e',22);for(let u=-3;u<=3;u++)box(-172,u*56-20,16,40,W0?'#c8d2f5':'#9aa8e0',3);g.scale(1/q[2],1/q[2]);g.translate(-q[0],-q[1]);ve(i+1);
      for(let j=5;j>=0;j--){const zz=z+j/6;const p=K(zz),k=p[2],X=p[0]+TX*k,Y=p[1]+TY*k,cc=[HONG[0],HONG[1],HONG[1],HONG[2],HONG[1],HONG[1]][((j+(i+n0)*6)*1+floor(T*0))%6];dot(X,Y,TR*k*(1+.04*sin(zz*3-T*8)),cc);dot(X-TR*.16*k,Y-TR*.2*k,TR*.62*k,lite(cc,.22));const p2=K(zz-1/6);for(let h=0;h<5;h++){const ph=h/5*TAU+(zz+n0+fr)*(.16+.75*d2),pb=ph-(1/6)*(.16+.75*d2),r=TR*1.32;if(sin(ph-.7)<-.35)continue;line(X+cos(ph)*r*k,Y+sin(ph)*r*k,p2[0]+(TX+cos(pb)*r)*p2[2],p2[1]+(TY+sin(pb)*r)*p2[2],h%2?'#8affee':'#fff3a0',min(20,3.4*k))}}g.restore()};ve(0);for(let j=0;j<14;j++){const zz=-fr-j*(1.66-fr)/13,p=K(zz),k=p[2],cc=[HONG[0],HONG[1],HONG[1],HONG[2],HONG[1],HONG[1]][(60+n0*6-j-1)%6];dot(p[0]+TX*k,p[1]+TY*k,TR*k,cc);dot(p[0]+TX*k-TR*.16*k,p[1]+TY*k-TR*.2*k,TR*.62*k,lite(cc,.22))}
    speedLines({n:12,a:.25,c:'#ffd0ea',sp:3});dom(560+24*sin(T*2),lerp(980,800,v),1.35,{look:[.8,-.6],open:.8,mood:.9});g.restore()}
  vignette(.35)},
'luoi'(s){const w=s.hit('wriggles'),b=s.on('It bulges',.3,.1),tw=s.on('it twists',.5,.1),c=s.on('Holding plasma',.9,.1,inOut);
  bg('#ff8a5a','#ffc45a');camera(lerp(1080,960,c),lerp(500,560,c),lerp(1.5,1,c));for(let i=0;i<12;i++){at(960,1300,(i-5.5)*.17);path('M-60 0L0-1900L60 0Z','#ffffff18');done()}box(-300,960,2600,300,'#d84a3a');box(-300,952,2600,14,KEM);
  const X=1130,Y=520,r=270,el=1+.22*sin(T*3.1)*b,bung=[];for(let i=0;i<7;i++){const a=i/7*TAU+T*.5*tw+.4,q=max(0,sin(T*2.4+i*2.1));bung.push([a,q])}
  for(const[a,q]of bung){const R=r*(.95+.62*q);dongSup([[X,Y],[X+cos(a)*r*.7,Y+sin(a)*r*.7],[X+cos(a+.12*tw)*R,Y+sin(a+.12*tw)*R]],96,{c:HONG});dot(X+cos(a+.12*tw)*R,Y+sin(a+.12*tw)*R,50*q+16,'#ff3f9e');dot(X+cos(a+.12*tw)*R-8,Y+sin(a+.12*tw)*R-8,26*q+8,'#ffc0e2')}
  plasma(X,Y,r*.98,{c:HONG,sy:1/el,sp:2,tua:0,mat:(x,y,R)=>matPlasma(x,y,R,{look:[sin(T*3),cos(T*2)],mood:-.7,smile:1,open:.7})});
  // lưới từ trường
  g.save();g.beginPath();g.ellipse(X,Y,r*1.13,r*1.13/el,0,0,TAU);g.clip();for(let i=-6;i<=6;i++){curve(X+i*54,Y-340,X+i*(76+8*sin(T*3+i)),Y,X+i*54,Y+340,'#d8fffa',8);curve(X-340,Y+i*54,X,Y+i*(76+8*cos(T*3+i)),X+340,Y+i*54,'#7ff0ea',8)}g.restore();g.beginPath();g.ellipse(X,Y,r*1.13,r*1.13/el,0,0,TAU);pen('#19a8a4',14);
  const ng=.06*sin(T*5);bep(640,1060,1.6,{soot:.6,look:[.8,-.2],mood:1,smile:-.5,open:.6+.2*sin(T*8),lean:ng,trTruoc:true,lh:[150+12*sin(T*6),-86],rh:[178+12*sin(T*6+1),-262],br:1,bl:-1});
  for(let i=0;i<6;i++){const u=frac(T*.9+i/6);g.save();fade(1-u);dot(X-260+i*100,Y+320+u*190,16*(1-u*.4),'#ff5fa8');g.restore()}oval(X,975,240,20,'#c02a6a');done();vignette(.18,'#5a1010')},
'lanh'(s){const sp=s.on('almost as cold',.8,.25,inOut),ra=s.on('So one of',.7,.1,inOut),h=s.on('a few steps',.7,.15,inOut),SP=sp*(1-ra),wx=lerp(1980,960,h);
  camera(lerp(lerp(560,900,sp),960,ra),lerp(lerp(560,500,sp),540,ra),lerp(lerp(1.5,.92,sp),1,ra)+.03*s.p);bg('#0c2a5a','#2a7ab8','#a8e8ff');if(SP>0){g.save();fade(SP);bg('#05041c','#150f4a','#2a1a6a');stars({n:200,dx:s.t*20});nebula(['#2a3a9c','#5a2a9a'],{a:.35});moon(1560,300,190,{c:'#b8d8f0'});sphere(1220,820,80,'#8fc8f0');rock(300,170,60,{seed:4,rot:T*.3,c:'#7a8ac0'});for(let i=0;i<3;i++)rock(1750-i*140,760+40*i,26,{seed:i,rot:T,c:'#6a7ab8'});g.restore()}
  if(SP<1){g.save();fade(1-SP);for(let i=0;i<9;i++)path(`M${i*130-160} -60H${i*130-20}L${i*130-90} ${110+110*rand(i)}Z`,'#e8fbff');box(-300,930,1500,300,'#d8f4ff');box(-300,930,1500,16,'#ffffff');g.restore()}
  for(let i=0;i<30;i++){const x=rand(i)*1200-60,y=frac(rand(i+4)+T*.06)*1150-30;at(x,y,T*.5+i,.5+rand(i));for(let j=0;j<3;j++){const b=j*PI/3;line(cos(b)*17,sin(b)*17,-cos(b)*17,-sin(b)*17,'#ffffffbb',4)}done()}
  // cuộn dây lạnh, quàng khăn, răng va cầm cập
  const rr=5*sin(T*46);at(lerp(lerp(600,700,SP),430,h)+rr,540+(SP>0?16*sin(T*1.3)*SP:0),SP*.12*sin(T),1.12);path('M-190-310C90-360 270-190 270 0C270 190 90 360-190 310Z','#a8571f');path('M-190-310C90-360 270-190 270 0C270 60 254 110 226 156C244-60 130-250-190-270Z','#e08a3a');path('M-122-230C50-262 168-140 168 0C168 140 50 262-122 230Z','#1f5a9c');path('M-122-230C50-262 168-140 168 0C168 40 158 78 140 108C130-60 40-170-122-190Z','#2f7ac0');path('M-190-310C90-360 270-190 270 0C270 190 90 360-190 310','#ffc890',12);
    for(let i=0;i<9;i++){const a=-1.3+i*.33;dot(2+cos(a)*222,sin(a)*276,20,'#e8fbff')}for(let i=0;i<6;i++)path(`M${-180+i*62} ${-312-10*(i%2)}l22 0l-11 ${60+30*rand(i)}z`,'#e8fbff');
    eyes(0,-60,46,{gap:2.5,look:[lerp(.2,.9,h),lerp(-.1,.05,h)],shut:blink(T,2)});for(const d of[-1,1])line(d*26,-128,d*88,-114+0*d,'#0c2a5a',11);path('M-66 22H70V74Q0 92-66 74Z','#0c2250');for(let i=0;i<7;i++){box(-60+i*18,22,15,24+3*sin(T*40),'#ffffff',3);box(-60+i*18,56-3*sin(T*40),15,20,'#dfeaff',3)}for(const d of[-1,1])oval(d*108,8,22,14,'#8fc8ff');
    path('M-214 172C-120 262 60 280 190 176L214 250C90 350-130 340-216 262Z',TOM);path('M-214 210C-120 300 60 316 204 220L214 250C90 350-130 340-216 262Z',TOM2);path('M110 250L204 262L186 430L120 420Z',TOM);path('M160 256L204 262L186 430L150 425Z',TOM2);for(let i=0;i<5;i++)line(126+i*14,420,124+i*14,452,TOM,8);for(let i=0;i<3;i++){const u=frac(T*.7+i/3);g.save();fade(.7*(1-u));dot(90+u*110,40-u*60,14+30*u,'#ffffff');g.restore()}done();
  tag(430,1000,'−269 °C',{p:s.on('one of the coldest',.4,.2),size:80,b:'#143f7a',r:0});
  // vách mỏng và bên nóng
  if(h>0){g.save();g.beginPath();g.rect(wx,-200,1600,1600);g.clip();bg('#7a1030','#e8451f','#ffb52a');for(let i=0;i<9;i++)flame(wx+60+i*130,1120,3+1.2*sin(T*3+i),{seed:i});plasma(wx+540,500,300,{c:HONG,sp:1.8,mat:(x,y,r)=>matPlasma(x,y,r,{look:[-.9,.1],mood:-.6,smile:.9,open:.6+.2*sin(T*7)})});tag(wx+500,1000,'150,000,000 °C',{p:s.on('one of the hottest',.4,0),size:70,b:'#8c1a2c',r:0});g.restore();
    box(wx-34,-100,68,1300,'#c8d2ee');box(wx+6,-100,28,1300,'#ff9a5a');box(wx-34,-100,18,1300,'#e8fbff');for(let i=0;i<8;i++)dot(wx,40+i*150,12,'#5a68a8')}done();vignette(.26)},
'jet-97'(s){const a=s.hit('sixteen megawatts'),b=s.hit('Heating the soup'),n=s.on('still hungry',.5,.1),q=s.on('sixteen megawatts',.8,.45,inOut);
  bg('#1c4a3a','#3f8a5a','#a8cc7a');const q0=smooth(clamp((s.t-1.2)/1.4));camera(960,lerp(lerp(660,520,q0),560,q),lerp(lerp(2.0,1.18,q0),1,q)+.012*s.t*(1-q));hills(560,'#5fae5a',{amp:40,seed:2});for(let i=0;i<7;i++)cloud(150+i*300,120+40*(i%3),.7,'#eaf6e0');box(-200,640,2400,600,'#2f5a4a');for(let i=0;i<16;i++)box(-100+i*140,652,128,460,i%2?'#356553':'#2f5d4c',4);box(-200,930,2400,300,'#234438');
  mayJet(960,930,1.06,{sang:.55+.45*q+.08*sin(T*9),mat:1,look:[.3*sin(T),.3],smile:.4});
  // 24 ngọn lửa vào (trái), 16 tia sáng ra (phải)
  for(let i=0;i<24;i++){const u=outBack(clamp((b-.15-i*.05)/.3)),x=96+(i%4)*92,y=940-floor(i/4)*118;if(u>0)flame(x,y,.78*u,{seed:i})}for(let i=0;i<16;i++){const u=outBack(clamp((a+.1-i*.05)/.3)),x=1560+(i%4)*92,y=880-floor(i/4)*132;if(u>0)tiaDien(x,y,1.0*u,{r:.08*sin(T*5+i)})}
  arrow(440,620,560,620,'#fff3c8',22,s.on('Heating the soup',.4,.1));arrow(1370,620,1490,620,'#fff3c8',22,s.on('sixteen megawatts',.4,0));
  tag(236,250,'24 MW',{p:s.on('twenty-four',.4,.2),size:88,b:'#a8302a'});tag(1700,350,'16 MW',{p:s.on('sixteen megawatts',.4,-.4),size:88,b:'#1f6a4a'});
  // giám khảo thò đầu lên xem, gạch bút
  if(n>0){denGK(960,lerp(1500,1190,n),1.05,{look:[.1,.6],mood:-.8,smile:-.6,lid:.4,lh:[-70,-110],rh:[60+26*sin(T*8),-116],trTruoc:true,nghieng:.05*sin(T*2),cam:()=>{line(-10,16,24,-56,'#ffd23a',12);line(24,-56,30,-70,'#1b0b3a',8)},camL:null});box(880,1072,160,120,KEM,8);line(904,1100,1010,1100,'#8a7a68',7);line(900,1130,lerp(900,1018,n),1130,TOM,12)}done();tag(960,985,'1997',{p:clamp((s.t-.5)*3)*(1-clamp(q*2)),size:84,b:'#a8302a',r:0});vignette(.24)},
'jet-23'(s){const f=s.hit('fifth of a milligram'),c=s.on('came the heat',.9,.15,inOut),old=s.on('From a fifth',.7,.3,inOut);
  if(old<1){bg('#2a1a4a','#6a3a6a','#e88a5a');camera(960,560,1.04+.04*s.p);sun(960,640,210,{halo:1.8});hills(700,'#4a2a5a',{amp:36,seed:4});box(-200,900,2400,300,'#2a1a3a');for(let i=0;i<9;i++)path(`M${i*230-20} 940l60-44l60 44z`,'#3a2450');const cui=smooth(clamp((s.t-1)/1.2));mayJet(960,960,.98,{sang:1-.75*cui,gat:.18*cui,mat:1,look:[.2,.7],lid:.3+.2*cui,smile:.8});tag(1590,280,'2023',{p:clamp((s.t-.3)*3)*(1-s.on('From a fifth',.25,.65)),size:96,b:TOM2});for(let i=0;i<8;i++){const u=frac(T*.25+i/8);g.save();fade(.6*sin(u*PI));spark(300+i*190,900-u*600,18,'#ffe9b0',T);g.restore()}
    for(const[x,i,d]of[[210,1,1],[400,4,1],[1520,2,-1],[1720,0,-1]])folk(i,x,1090,1.5,{dir:d,look:[.5,-.4],smile:.5,mood:.4,rh:[60,-190+16*sin(T*6+i)],lh:[-40,-60]});done()}
  if(old>0){g.save();fade(old);bg('#fff0d0','#f6c98a');camera(lerp(560,1060,c),lerp(470,560,c),lerp(1.9,.98,c));box(-400,900,3000,500,'#c97a4a');box(-400,890,3000,18,'#fff7e0');for(let i=0;i<22;i++)box(-300+i*140,930,110,8,'#b0663a');
    // đầu tăm, hạt bụi
    path('M-200 560L520 470L548 478L-200 640Z','#e0b070');path('M-200 600L540 478L548 478L-200 640Z','#b98a4a');glow(566,462,240+20*sin(T*9),'#ffb52a',.9);spark(566,462,64+10*sin(T*11),'#ffffff',T*.5);dot(566,462,13,'#ff7a2a');tag(600,650,'0.2 mg',{p:s.on('fifth of a milligram',.4,.1),size:lerp(48,84,c),b:TOM});
    // đống than 2 kg trên cân, cháy
    at(1480,890);box(-300,-60,600,60,CHAM,14);box(-330,-84,660,34,'#5a68e0',12);for(let i=0;i<8;i++)flame(-190+i*54,-150-60*sin(i/7*PI),1.5*c*(1+.2*sin(T*8+i)),{seed:i});[[-190,-120,76],[-60,-126,88],[80,-122,84],[200,-116,72],[-120,-220,74],[20,-236,82],[140,-212,70],[10,-326,66]].forEach(([x,y,r],i)=>{rock(x,y,r,{seed:i+3,c:'#2a2433'});dot(x-r*.3,y-r*.35,r*.18,'#6a5f7a');g.save();fade(.5+.5*sin(T*4+i));line(x-r*.4,y+r*.2,x+r*.3,y+r*.35,'#ff7a2a',7);g.restore()});done();
    if(c>.6){text(1010,560,'=',150,{c:'#8c3a1a',w:900})}tag(1480,980,'2 kg',{p:s.on('two kilograms',.4,.1),size:92,b:CHAM,r:0});done();g.restore()}
  vignette(.2)},
'west'(s){const m=s.on('thirty-nine minutes',.6,.2),h=s.on('In December',.8,.2,inOut),pr=s.on('practice soup',.6,.1,inOut),u=clamp((s.t-s.at('held its plasma')+.4)/2.4);
  bg('#141046','#2a2a7a','#4a4aa8');camera(lerp(lerp(1180,900,h),1210,pr),lerp(lerp(540,540,h),600,pr),lerp(lerp(1.2,1,h),1.32,pr)+.02*s.p);for(let i=0;i<14;i++)for(let j=0;j<6;j++)box(i*150-30,j*150-30,136,136,(i+j)%2?'#1c1a58':'#201e60',12);
  box(-200,900,2500,300,'#0f0c38');box(-200,892,2500,14,'#6a7be0');mayWest(700,920,1.14,{});
  // đồng hồ bếp quay gần hết 39 phút
  at(1400,330);dot(8,12,232,'#0a0830');dot(0,0,226,TOM);dot(0,0,200,KEM);g.beginPath();g.moveTo(0,0);g.arc(0,0,176,-PI/2,-PI/2+TAU*(38.7/60)*smooth(u));g.closePath();fill('#c8a4ff');for(let i=0;i<12;i++){const a=i*PI/6;line(cos(a)*160,sin(a)*160,cos(a)*184,sin(a)*184,'#4a2140',i%3?6:12)}const a=-PI/2+TAU*(38.7/60)*smooth(u);line(0,0,cos(a)*150,sin(a)*150,'#4a2140',15);dot(0,0,20,TOM2);path('M-60-222Q0-280 60-222Z',TOM2);done();
  // phụ bếp ngủ gật, nến cháy dần
  box(1080,770,820,34,'#8a5a8a',8);box(1110,800,30,140,'#6a4470');box(1840,800,30,140,'#6a4470');const nh=lerp(190,46,smooth(u));box(1230,770-nh,52,nh,'#fff2d8',8);box(1206,762,100,16,DONG,8);path(`M1230 ${775-nh}q10 40 14 0q8 60 18 0q6 30 20 0z`,'#ffe0b0');at(1256,768-nh,0,.6);flame(0,0,1);done();glow(1256,730-nh,200,'#ffc24a',.6);
  bep(1560,1090,1.2,{soot:0,look:[0,.6],shut:.92,smile:.1,open:.18+.12*sin(T*1.6),mood:.2,dau:.24+.05*sin(T*1.6),lean:.12,trTruoc:true,lh:[-90,-170],rh:[-10,-176],bl:1,br:-1,bong:false});for(let i=0;i<3;i++){const v=frac(T*.3+i/3);g.save();fade(sin(v*PI));at(1690+v*90+14*sin(v*7),600-v*170,.2,.7+.5*v);path('M-22-26H24L-10 22H26V34H-30V24L4-16H-22Z','#ffffff');done();g.restore()}
  tag(1400,330,'39 min',{p:m*(1-clamp(pr*3)),size:86,b:'#6a3ae0',r:0});
  // súp tập: hũ triti vẫn khóa
  if(pr>0){at(1010,768,0,pr*1.15);huGiaVi(0,0,1.2,'#5affb0');nhan(0,-90,30,'T',{shut:.9});g.save();g.translate(0,-90);for(const d of[-1,1])line(-90,-70*d,90,70*d,'#8fa2d0',14);box(-34,-26,68,56,DONG,10);dot(0,-4,10,DONG2);g.restore();done()}done();vignette(.3)},
'toi-den'(s){const n=s.hit('stays dark');bg('#150a30','#3a1450');const zz=inOut(clamp((s.t-.4)/3));camera(960,lerp(560,400,zz),lerp(1.0,1.5,zz));glow(960,300,900,'#a8307a',.35);
  for(let i=0;i<7;i++){for(const d of[-1,1]){const k=1/(1+i*.42);box(960+d*900*k-60*k,-100,120*k,1500*k,mix('#5a1c5a','#1d0c38',i/7))}}
  denGK(960,470,.72,{look:[0,.4],mood:-.4,smile:-.35,lid:.5+.0,nghieng:.02*sin(T),lh:[-190,-20],rh:n<-.2?[30+14*sin(T*9),-268]:[120,-24],br:n<-.2?1:undefined,cam:n<-.2?()=>{path('M-46-20L30-40L50 24L-30 44Z','#ffffff');path('M10-34L30-40L50 24L20 32Z','#d8cbe4')}:null});
  // bàn dài hun hút, đĩa trống hai bên, cái nĩa nằm yên
  poly([[700,470],[1220,470],[2300,1240],[-380,1240]],'#8c1a2c');poly([[700,470],[1220,470],[1232,492],[688,492]],KEM);for(let i=0;i<9;i++){const z=1/(1+(8-i)*.38),y=470+660*(z-.24)/.76*1.02;for(const d of[-1,1]){const x=960+d*(900*z);oval(x,y+8*z,190*z,54*z,'#5a0f1e');oval(x,y,184*z,50*z,'#eef2ff');oval(x,y-2,136*z,34*z,'#cfd8ee');for(let k=0;k<3;k++)dot(x-40*z+k*36*z,y-4*z+8*z*(k%2),6*z,['#d9984e','#ff8a5a','#ff4fa0'][i%3])}}
  nia(1120,520,.44,PI/2-.2);path('M1040 508L1180 512L1186 532L1036 530Z','#ffffff22');for(let i=0;i<3;i++){const x=500+i*460,y=760-(i%2)*70;box(x-16,y-90,32,90,KEM,6);at(x,y-92,0,.45);flame(0,0,1,{seed:i,t:T*.7});done();oval(x,y,52,13,DONG)}done();dim(.16);vignette(.5)}
});

// ==== src/50-laser.js
// ===== VÒNG LASER (39–53)
KZ.enter({'bo-noi':{type:'flash',len:.4,c:'#ff4fd0'},'hat-tieu':{type:'zoom',x:960,y:540,len:.55},'bep-lo':{type:'push',dir:'up',len:.5},'tit':{type:'wipe',dir:'right',len:.45},'dem-2022':{type:'fade',len:.5},'no-tung':{type:'cut'},'muoi-hai':{type:'wipe',dir:'left',len:.5},'van-toi':{type:'cut'},'gam-ban':{type:'push',dir:'up',len:.6},'hai-cach-dem':{type:'iris',x:960,y:540,len:.55},'nghien-cuu':{type:'push',dir:'left',len:.5}});
const LAZ=['#8affc8','#3ce0ff','#ff4fd0'];
function nenLaze(o={}){bg('#0c0620','#1f0a44','#4a0f5c');const h=o.h||760;g.save();fade(.7);for(let i=-14;i<=14;i++)line(960+i*60,h,960+i*330,1200,'#ff4fd0',4);for(let i=0;i<7;i++){const u=frac(i/7+T*.12);line(-100,h+u*u*420,2020,h+u*u*420,'#ff4fd0',2+4*u)}g.restore();line(-100,h,2020,h,'#ff9ae8',6);glow(960,h,900,'#ff4fd0',.35)}
// kính bảo hộ đội lên cho đầu bếp là o.kinh:1; hộp vàng (hohlraum) nằm ngang, gốc ở tâm
function hopVang(x,y,s,o={}){at(x,y,o.r||0,s);box(-170,-110,340,220,'#e8a52a',30);box(-170,-110,340,70,'#ffd96a',30);box(-170,50,340,60,'#b5721a',30);for(const d of[-1,1]){oval(d*168,0,38,110,'#ffe79a');oval(d*172,0,22,62,'#3a1a10')}if(o.cua){path('M-90-84H90Q110-84 110-64V64Q110 84 90 84H-90Q-110 84-110 64V-64Q-110-84-90-84Z','#5a2a10');glow(0,0,130,'#ffe79a',.4);dot(0,0,40,'#bfeaff');dot(-10,-12,16,'#ffffff')}done()}
// một thùng năng lượng
function thungNL(x,y,s,c='#ffd23a'){at(x,y,0,s);box(-40,-40,80,80,c,12);box(-40,16,80,24,dark(c,.22),12);tiaDien(2,2,.5,{c:'#8c3a0a'});done()}
KZ.film({
'bo-noi'(s){const f=s.hit('Forget the pot'),d=s.on('Cook so fast',.6,.05,inOut),e=s.hit('no time to run');nenLaze({h:800});for(let i=0;i<8;i++){const a=.35*sin(T*1.3+i*1.7);at(120+i*240,-30,a);path('M-10 0H10L34 1300H-34Z',LAZ[i%3]+'44');line(0,0,0,1300,LAZ[i%3],6);done()}
  camera(960,540,1.03+.02*sin(s.t));
  if(d<1){g.save();fade(1-d);const nem=f>-.35?clamp((f+.35)/.35):0;bep(960,1050,1.5,{soot:.8,kinh:f>-.6?1:0,look:[.3,-.2],smile:1,open:.6,mood:-.4,nga:-.08,rh:f<0?[lerp(160,190,nem),lerp(-150,-290,nem)]:[-60,-330],lh:[-120,-90],br:f<-.35?1:1});if(f<.02)noi(lerp(1290,1320,nem),lerp(700,440,nem),.9,{c:TOM,look:[-.4,.6],mood:1,smile:-.4,open:.4});g.restore();
    if(f>=0){const u=clamp(f/1.0),x=1320-740*u,y=440-560*sin(u*PI*.8)+700*u*u,k=.9+3.4*u*u;at(x,y,-u*9);noi(0,90*k,k,{c:TOM,mood:1,smile:-.8,open:.9,look:[0,.4],sup:0});done()}
    const v=clamp((s.t-.25)*3)*(f<-.5?1:clamp(1-(f+.5)*4));if(v>0){at(470,480,-.06+.04*sin(T*5),outBack(v));box(-160,-190,320,340,KEM,20);box(-140,-170,280,300,TOM,14);text(0,-10,'3',270,{c:'#fff',w:900});line(0,150,0,560,'#c8d2ee',18);done()}}
  if(d>0){g.save();fade(d);const no=e>.35?clamp((e-.35)/.5):0;at(700,560,.05*sin(T*30)*(1-no));dot(14,18,320,'#0a0420');box(-52,-400,104,90,'#c8d2ee',14);dot(0,0,312,'#c8d2ee');dot(0,0,270,'#fffaf0');for(let i=0;i<60;i++){const a=i*TAU/60;line(cos(a)*(i%5?246:222),sin(a)*(i%5?246:222),cos(a)*258,sin(a)*258,'#3a1a4a',i%5?4:10)}const a=-PI/2+s.t*TAU*2.4*(no>0?0:1)+(no>0?2:0);line(0,0,cos(a)*210,sin(a)*210,TOM,15);dot(0,0,24,TOM2);if(no>0){for(let i=0;i<11;i++){const b=i*.571+.3,r1=290;let px=0,py=0;for(let k=1;k<5;k++){const q=b+(rand(i*4+k)-.5)*.5,R=r1*k/4*min(1,no*1.6);line(px,py,cos(q)*R,sin(q)*R,'#3a1a4a',7);px=cos(q)*R;py=sin(q)*R}}for(let i=0;i<12;i++){const b=i*.52+.2,R=260+480*no;at(cos(b)*R,sin(b)*R+300*no*no,no*6+i);poly([[-30,-10],[24,-24],[10,30]],'#e8fbffcc');done()}}done();
    const run=e>.1?clamp((e-.1)*3):0;plasma(1390,600,190,{c:HONG,sp:run>.5?0:2.4,mat:(x,y,r)=>matPlasma(x,y,r,{look:[-.7,0],mood:1,smile:-.5,open:.8})});for(const q of[-1,1]){const w=run>.5?.8*q:sin(T*18)*q;limb(1390+q*60,760,1390+q*50+70*w,900-20*abs(w),70,70,-1,'#8a1fd0',30)}box(1560,640,130,92,'#8a4a2a',10);box(1600,616,50,30,'#5a2a1a',8);if(run>0){const R=lerp(700,262,outCubic(run));for(let i=0;i<8;i++){const b=i/8*TAU+.2;line(1390+cos(b)*900,600+sin(b)*900,1390+cos(b)*R,600+sin(b)*R,LAZ[i%2],20);line(1390+cos(b)*900,600+sin(b)*900,1390+cos(b)*R,600+sin(b)*R,'#ffffff',6)}}g.restore()}
  done();vignette(.34)},
'hat-tieu'(s){const sm=s.on('smaller than',.7,.15,inOut);bg('#0f3a5a','#1f7a9a','#bff0f5');camera(lerp(760,980,sm),lerp(470,540,sm),lerp(1.75,1.02,sm)+.03*s.p);for(let i=0;i<9;i++)dot(150+i*230,200+140*(i%3),120+30*(i%2),'#ffffff14');
  // mắt đầu bếp sau kính lúp ở xa
  g.save();fade(.95);at(1560,330);line(150,170,330,420,'#8a4a2a',50);dot(0,0,250,DONG2);dot(0,0,226,'#dff6ff');clip(()=>g.arc(0,0,222,0,TAU),()=>{bg('#f0a878');dot(-60,20,300,'#ffc29a');oval(20,-190,190,40,'#4d2b3d',.1);eye(10,10,130,{look:[lerp(-.8,-.5,sm),.7],shut:blink(T,4),iris:'#3a5ac0'});path('M-200 160Q0 260 200 150V300H-200Z','#e08a5c')});g.beginPath();g.arc(0,0,196,PI*1.1,PI*1.45);pen('#ffffffcc',18);done();g.restore();
  box(-300,850,2600,400,'#0d3048');box(-300,840,2600,18,'#7fd6e8');for(let i=0;i<12;i++)oval(100+i*190,900+50*(i%2),70,9,'#1a4a66');
  // hạt tiêu nhăn nheo
  const hx=1180;softShadow(hx,860,310,34,.5);dot(hx,600,262,'#1f1620');blob(hx-6,594,256,'#3a2a30',{seed:4,amp:.03,sp:0});for(let i=0;i<26;i++){const a=rand(i)*TAU,q=230*sqrt(rand(i+3)),x=hx+cos(a)*q,y=596+sin(a)*q;at(x,y,a);curve(-54,0,0,-34-20*rand(i),54,8,'#1f1620',13);curve(-48,-10,0,-44-20*rand(i),48,-2,'#6a5058',6);done()}eyes(hx,560,34,{gap:3,look:[-.9,lerp(-.1,.2,sm)],mood:.8,lid:.2,lidc:'#3a2a30'});mouth(hx,650,60,{smile:-.2,open:.2,c:'#120a10'});
  // viên cầu băng
  const bx=690,by=lerp(470,700,sm);softShadow(bx,860,140,18,.4*sm);glow(bx,by,260,'#dffaff',.9);dot(bx,by,104,'#5ab8dc');dot(bx-5,by-6,97,'#a8ecff');dot(bx-18,by-22,72,'#dffaff');clip(()=>g.arc(bx,by,100,0,TAU),()=>{for(let i=0;i<7;i++)line(bx-100+i*34,by+110,bx-50+i*38,by-110,'#ffffff66',5)});oval(bx-38,by-48,26,14,'#fff',-.6);eyes(bx,by+2,17,{gap:3,look:[.7,-.2]});mouth(bx,by+44,28,{smile:.9});for(let i=0;i<5;i++)spark(bx+cos(i*1.3)*160,by+sin(i*1.9)*140,22*(.5+.5*sin(T*4+i*2)),'#ffffff',T);
  for(const d of[-1,1])path(`M${bx+d*96} ${by+10}L${bx+d*124} ${by-10}L${bx+d*60} -300H${bx+d*14}Z`,d>0?'#8b98c8':'#dfe6fa');for(let i=0;i<5;i++){const u=frac(T*.4+i/5);g.save();fade(.6*(1-u));dot(bx-60+i*32,by+100+u*110,10+18*u,'#ffffff');g.restore()}done();vignette(.24)},
'bep-lo'(s){const b=s.on('One hundred and ninety-two',.7,.15,inOut),c=s.on('one little gold can',.7,.2,inOut),n=s.on('laser beams',.4,.1);
  if(b<1){bg('#6ab86a','#4a9a5a');camera(lerp(960,1000,s.p),540,1.04+.1*s.p,-.04);for(let i=0;i<40;i++)dot(rand(i)*2000,rand(i+5)*1100,14+18*rand(i+2),i%3?'#3f8a50':'#7cc878');for(const y of[60,1010]){box(-100,y,2200,56,'#5a5a70');for(let i=0;i<18;i++)box(i*130-60+(T*90)%130,y+24,60,7,'#ffe9a0')}
    // sân vận động nhìn từ trên
    oval(500,540,400,330,'#2a2a4a');oval(500,530,390,318,'#c8d0e8');for(let k=0;k<4;k++)oval(500,530,366-k*30,294-k*28,k%2?'#8a5ad8':'#ff9a5a');oval(500,530,236,170,'#e8a05a');oval(500,530,206,142,'#4ab05a');for(let i=0;i<5;i++)box(340+i*66,420,33,220,'#5ac06a');ring(500,530,40,'#fff',6);line(500,400,500,660,'#fff',6);
    // tòa nhà laser cùng cỡ
    box(1000,240,800,600,'#1a2a4a',16);box(990,222,800,600,'#dfe8f5',16);for(let i=0;i<4;i++){box(1020+(i>1?410:0),250+(i%2)*290,350,256,'#b5c5e0',8);for(let k=0;k<12;k++)box(1032+(i>1?410:0)+k*28,262+(i%2)*290,18,232,LAZ[1]+(k%2?'aa':'66'),4)}dot(1390,522,84,'#2f56c8');dot(1380,512,60,'#5a86f5');for(let i=0;i<8;i++){const u=frac(T*.9+i/8);dot(1390+(i%2?1:-1)*(360*(1-u)),i%4<2?390:660,11,'#ffffff')}
    for(let i=0;i<7;i++){at(880+rand(i)*60,160+i*120,0,.4);folk(i,0,0,1,{pose:'walk',bong:false});done()}arrow(120,920,880,920,'#ffffff',14);arrow(880,920,120,920,'#ffffff',14);arrow(1010,920,1780,920,'#ffffff',14);arrow(1780,920,1010,920,'#ffffff',14);done()}
  if(b>0&&c<1){g.save();fade(b);bg('#060c2a','#10205a');camera(960+300*c,540,1+.9*c+.04*s.p);const V=[1500,520];for(let r=0;r<8;r++)for(let i=0;i<9;i++){const y0=-160+r*195,x0=-240,k=.12+i*.0,Y=lerp(y0,V[1]+(y0-V[1])*.16,1),u=frac(T*1.6+i/9+r*.13);if(i===0){path(`M${x0} ${y0-62}L${V[0]} ${Y-10}V${Y+10}L${x0} ${y0+62}Z`,r%2?'#1f3a8a':'#294aa0');path(`M${x0} ${y0-62}L${V[0]} ${Y-10}V${Y-5}L${x0} ${y0-30}Z`,'#5a7ad8');path(`M${x0} ${y0-16}L${V[0]} ${Y-3}V${Y+3}L${x0} ${y0+16}Z`,LAZ[r%2])}const q=pow(u,.6);dot(lerp(x0,V[0],q),lerp(y0,Y,q),lerp(24,4,q),'#ffffff')}
    for(let i=1;i<7;i++){const q=pow(i/7,.7);box(lerp(-240,V[0],q)-12,lerp(-260,440,q),lerp(40,10,q),lerp(1600,160,q),'#8fa2d8',4)}buongNif(1560,520,.62,{tia:1});tag(620,210,'192',{p:n*(1-s.on('one little gold can',.25,.75)),size:150,b:'#c0267f'});done();g.restore()}
  if(c>0){g.save();fade(c);bg('#081040','#1a3a9a');camera(960,540,lerp(1.4,1,c)+.05*s.p);dot(960,540,900,'#2447a8');for(let k=0;k<4;k++)for(let i=0;i<18;i++){const a=i/18*TAU+k*.17,r=520+k*130;at(960+cos(a)*r,540+sin(a)*r*.8,a);box(-30,-30,60,60,'#122a80',8);box(-20,-20,40,40,'#5affc0',5);done()}
    line(960,1300,960,650,'#8fa2d8',40);path('M900 700L960 640L1020 700Z','#c8d2ee');for(let i=0;i<12;i++)for(const d of[-1,1]){const a=(i-5.5)*.16,x0=960+d*1250*cos(a),y0=540+1250*sin(a),x1=960+d*172,y1=540+30*(i-5.5)/5.5;line(x0,y0,x1,y1,alpha(LAZ[i%2],.55),24);line(x0,y0,x1,y1,'#ffffff',6)}for(const d of[-1,1])glow(960+d*170,540,200+30*sin(T*20),'#ffffff',.9);hopVang(960,540,1.02,{cua:1});done();g.restore()}
  vignette(.26)},
'nghien'(s){const v0=clamp((s.t-.9)/.9);if(v0<1){bg('#0a1448','#1f3fa0');camera(lerp(960,1236,inCubic(v0)),540,1+5.5*inCubic(v0));for(let i=0;i<40;i++){const a=rand(i)*TAU;dot(960+cos(a)*(300+800*rand(i+3)),540+sin(a)*(260+500*rand(i+5)),5+8*rand(i+1),'#5affc055')}for(let i=0;i<9;i++)for(const d of[-1,1]){const y0=(i-4)*250+540,x0=960+d*1100;line(x0,y0,960+d*300,540+(i-4)*12,alpha(LAZ[i%2],.6),30);line(x0,y0,960+d*300,540+(i-4)*12,'#ffffff',8)}line(960,700,960,1300,'#8fa2d8',46);hopVang(960,540,1.62,{cua:1});for(const d of[-1,1])glow(960+d*285,540,260+40*sin(T*24),'#ffffff',.8);done();vignette(.3);if(v0<.86)return;g.save();fade((v0-.86)/.14)}const x=s.on('fills with X-rays',.6,.0),v=s.on('blows outward',1.2,.1),k=s.on('the fuel is crushed',1.3,-.1,inCubic),kt=s.hit('the fuel is crushed'),no=kt>1.25?clamp((kt-1.25)/.25):0,vao=inCubic(clamp((s.t-.9)/.9));const sh=shake(4*x+10*k);
  bg('#5a2a08','#b5721a');camera(960+sh[0],540+sh[1],lerp(.92,1.28,k)-.05*no);
  // lòng hộp vàng
  for(let i=9;i>=0;i--){const r=1500-i*110;oval(960,540,r*.96,r*.72,mix('#f0a83a','#4a1c0a',pow(i/9,.6)))}for(let i=0;i<18;i++){const a=i/18*TAU;line(960+cos(a)*520,540+sin(a)*390,960+cos(a)*1400,540+sin(a)*1050,'#8a4a0a55',10)}for(const d of[-1,1]){oval(960+d*900,540,110,240,'#ffffff');glow(960+d*900,540,420,LAZ[0],.8)}
  // tia X gợn sóng từ thành hộp
  for(let i=0;i<22;i++){const a=i/22*TAU+.1,u=frac(T*.8+rand(i)),r0=lerp(900,330,u);g.save();fade(x*(1-v*.6)*sin(u*PI));at(960+cos(a)*r0,540+sin(a)*r0*.78,a+PI);g.beginPath();for(let q=0;q<=10;q++)g.lineTo(q*15,14*sin(q*1.5+T*14));pen(i%2?'#7fe8ff':'#ffffff',9);done();g.restore()}
  // vỏ bốc hơi ra ngoài
  const R=lerp(270,66,k);for(let i=0;i<60;i++){const a=rand(i)*TAU,u=frac(rand(i+4)+T*.55),r=R+40+u*640;g.save();fade(v*(1-u));dot(960+cos(a)*r,540+sin(a)*r*.86,lerp(40,12,u)*(.6+rand(i+2)),i%3?'#ff8a3a':'#ffe08a');g.restore()}
  glow(960,540,R*2.6,'#bff4ff',.6);if(v<1)blob(960,540,lerp(300,340,v),alpha('#7a4ac0',1-v*.9),{amp:.02+.08*v,sp:2});dot(960,540,R+14,mix('#5ab8dc','#ffffff',k));dot(960,540,R,mix('#a8ecff','#fff6c8',k));dot(960-R*.12,540-R*.14,R*.72,mix('#dffaff','#ffffff',k));if(k<.8){eyes(960,540-R*.05,R*.17,{gap:2.8,look:[.4*sin(T*5),-.2],mood:1});for(const d of[-1,1])line(960+d*R*.12,540-R*.4,960+d*R*.42,540-R*.3,'#1b0b3a',R*.05);mouth(960,540+R*.36,R*.44,{smile:-.4,open:.4+.4*v})}
  if(k>0)for(let i=0;i<12;i++){const a=i/12*TAU+.2,u=frac(T*1.4);g.save();fade(k*(1-no));const r=R+230-150*u;arrow(960+cos(a)*(r+90),540+sin(a)*(r+90),960+cos(a)*r,540+sin(a)*r,'#ffffff',15);g.restore()}
  if(no>0){glow(960,540,1500*no,'#ffffff',1);spark(960,540,520*no,'#ffffff',T);shock(960,540,kt-.95,{r:900,dur:.7})}done();vignette(.3,'#2a0f04');if(v0<1)g.restore()},
'tit'(s){const w=s.on('The chef had hoped',.7,.15,inOut),y=s.on('to serve dinner',.5,.2),g2=s.hit('came and went');
  bg('#3a2a5a','#8a4a7a','#f09a6a');camera(lerp(915,1010,w),lerp(560,540,w),lerp(1.13,1.02,w));for(let i=0;i<9;i++)box(i*230-60,-60,14,900,'#ffffff14');box(-200,840,2400,400,'#2a1c44');box(-200,828,2400,18,'#ff9a8a');
  // món bắn hụt: ba kiểu xịt khói
  const C=1.35,u=frac(s.t/C),i=L0(s.t/C,3);box(560,770,520,34,'#8fa2d8',8);line(820,800,820,1100,'#8fa2d8',36);const nz=u>.25&&u<.45?14*sin(T*60):0;hopVang(820+nz,664,.95,{r:u>.45&&i===1?.2*sin(u*9):0});for(const d of[-1,1])if(u<.25){line(820+d*900,560,820+d*160,664,LAZ[0],18);line(820+d*900,560,820+d*160,664,'#fff',6)}
  if(u>.3){const q=(u-.3)/.7;if(i===0)for(let k=0;k<8;k++){g.save();fade(1-q);dot(1000+k*34*q*3,640-q*150*rand(k)-20*k*q,20+44*q,'#b8a8d0');g.restore()}else if(i===1){for(let k=0;k<3;k++)ring(820,560-q*300-k*70,30+50*q+k*8,alpha('#d8c8f0',1-q),16)}else{for(let k=0;k<12;k++){const a=-PI/2+(k-5.5)*.16;dot(820+cos(a)*360*q,600+sin(a)*330*q+300*q*q,13*(1-q)+4,k%2?'#ffd23a':'#ff8a5a')}path(`M840 560l40-90l-20-4l50-90`,'#0000')}}
  bep(420,1050,1.45,{soot:1,kinh:1,look:[.6,0],smile:-.4,open:u>.3&&u<.6?.8:.1,mood:1,nga:u>.3&&u<.5?-.2:0,lh:[-120,-60],rh:[120,-150+20*sin(T*3)]});
  // lịch
  const cx=1500,cy=470;line(cx,40,cx,130,'#2a1c44',10);box(cx-230,130,460,560,'#1c1138',18);box(cx-220,122,440,90,TOM,14);for(let k=0;k<6;k++)box(cx-180+k*66,96,18,54,'#c8d2ee',8);const k0=y>0?2:min(1,L0(s.t*.7,9)),t2=g2>0?clamp(g2/.8):0;box(cx-206,214,412,452,KEM,8);if(t2<1){text(cx,430,t2>0?'2013':String(2010+k0),150,{c:'#4a2140',w:900,qa:t2<=0});if(t2>0){at(cx-300*t2,430+500*t2*t2,-1.4*t2,1+.4*t2);box(-206,-216,412,452,'#ffffff',8);text(0,0,'2012',150,{c:TOM,w:900,qa:false});done()}else if(y>0){ring(cx,430,205,TOM,12);bep(0,0,.001,{bong:false})}}else text(cx,430,'2013',150,{c:'#4a2140',w:900});
  for(let k=0;k<9;k++){const v=frac(s.t*.32+k/9);if(v<.02)continue;at(1560-lerp(0,420,v)*(.4+rand(k)),640+420*v*v+30*sin(v*8+k),v*7+k,.3);box(-206,-226,412,452,k%2?'#fff':'#f4e4c4',8);for(let q=0;q<3;q++)box(-130,-90+q*70,260,26,'#c8a8b8',6);done()}done();vignette(.26)},
'dem-2022'(s){const f=s.hit('two megajoules'),t3=s.hit('about three'),fl=f>-.35&&f<.7?1-abs((f+.05)/.75):0;bg('#070d2a','#142a5a');camera(960,lerp(560,520,s.p),1.08-.06*s.p);
  // ô kính nhìn vào buồng bắn
  box(330,60,1260,560,'#2a3a6a',30);clip(()=>g.roundRect(356,86,1208,508,18),()=>{bg('#0a1240','#1a2f7a');buongNif(960,360,.72,{tia:clamp(f*3+1.2)*(f<.9?1:0)});if(fl>0){glow(960,360,1200*fl,'#ffffff',1);spark(960,360,420*fl,'#ffffff',T)}});g.beginPath();g.moveTo(420,560);g.lineTo(720,110);pen('#ffffff18',70);if(fl>0){g.save();fade(fl*.55);bg('#d8f0ff');g.restore()}
  box(-100,640,2200,40,'#3a4a8a');box(-100,676,2200,500,'#0a1030');for(let r=0;r<2;r++)for(let i=0;i<7;i++){const x=60+i*270+r*60,y=700+r*150;box(x,y,220,130,'#1a2a5a',10);box(x+10,y+10,200,110,(i+r)%3?'#0f4a6a':'#4a1f6a',6);g.beginPath();for(let q=0;q<=16;q++)g.lineTo(x+20+q*11,y+70+26*sin(q*.9+T*3+i)*(f>0&&q>8?1.5:.4));pen((i+r)%2?'#5affc0':'#ffb23e',5)}
  // bóng người trong phòng điều khiển
  for(let i=0;i<7;i++){const x=130+i*280,up=t3>0?abs(sin(T*7+i))*40:0,c='#040718';at(x,1100-up,0,1.7);dot(0,-150,40,c);path('M-70 60C-76-60-46-104 0-104C46-104 76-60 70 60Z',c);if(t3>0)for(const d of[-1,1])line(d*50,-80,d*86,-210,c,24);else dot(0,-184,i%2?20:0,c);done()}
  // hai cột: ánh sáng vào, năng lượng ra
  const c1=s.on('two megajoules',.6,0),c2=s.on('about three',.7,0,outBack);if(c1>0){for(const[x,h,c,u]of[[700,2.05,'#3ce0ff',c1],[1220,3.15,'#ffb52a',c2]]){const H=h*150*u;box(x-86,620-H,172,H+10,c,14);box(x-86,620-H,54,H+10,lite(c,.35),14);if(u>0)glow(x,620-H,190,c,.5)}tag(700,250,'2.05 MJ',{p:clamp(c1*2-1),size:78,b:'#1a6a9a',r:0});tag(1220,92,'3.15 MJ',{p:clamp(c2*2-1),size:90,b:'#c0501a',r:0});arrow(700,700,700,640,'#0000',1,0)}
  done();vignette(.34)},
'no-tung'(s){const nh=s.on('In twenty twenty-five',.6,.2,inOut);if(nh<1){bg('#2a1050','#8a2a7a','#ff8a5a');camera(lerp(760,1120,smooth(s.t/3.4)),540,1.16);rays(960,700,{n:20,c:'#ffd86e',a:.2});for(let i=0;i<7;i++)denRoi(150+i*290,-60,.12*sin(T*1.2+i),{w:120,h:1100,a:.2});box(-300,880,2600,400,'#3a1250');box(-300,866,2600,20,DONG);
    // các tay đàn anh đứng xem cái bát sáng
    mayZeta(330,880,.62,{sang:.5,look:[.9,.1],smile:.2,open:.5,mood:.7});mayT3(1690,880,.5,{sang:.7});mayJet(1330,880,.52,{sang:.2,mat:1,look:[-.9,.4],smile:.3});mayWest(2060,880,.5,{});box(720,700,270,180,KEM,14);box(700,686,310,30,DONG,10);batSup(855,686,1.35,{sang:1+.15*sin(T*8)});for(let i=0;i<8;i++)spark(855+cos(i*.8+T)*260,500+sin(i*.8+T)*190,24*(.5+.5*sin(T*6+i)),'#ffffff',T);
    done();dauKhan(1090,{hung:1});phaoGiay(60,s.t+1.5,{});vignette(.28);if(nh<=0)return}g.save();g.beginPath();g.rect(-60,1120*(1-nh)-40,2100,1300);g.clip();const y=s.hit('more than eight'),b=s.on('more than eight',.9,-.35,outBack),four=s.hit('four times');const sh=shake(y>-.2&&y<.6?20*(1-y):2);
  bg('#1a1458','#6a2a9a','#ff7a5a');stars({n:80,a:.7});const up=smooth(clamp((y+.4)/1));camera(960+sh[0],lerp(610,415,up)+sh[1],lerp(1.18,.8,up)+.03*s.p);
  for(let i=0;i<10;i++)burst(180+i*180,140+110*(i%3),frac(s.t*.7+i*.37)*1.4-.1,{n:20,r:170,seed:i,c:[['#ffe14a','#ffffff'],['#ff9ad0','#ffffff'],['#8affc8','#ffffff']][i%3]});
  city(940,{c:'#3a1f7a',win:'#ffd978',n:18,h:320,seed:8});box(-600,930,3200,600,'#2a1458');
  // phim trường nhìn từ ngoài, cột năng lượng xuyên mái
  path('M260 940V640Q960 260 1660 640V940Z',TOM);path('M1100 400Q1420 480 1660 640V940H1200Z',TOM2);for(let i=0;i<7;i++){path(`M${360+i*180} 940V${640-70*sin((i+1)/8*PI)}H${440+i*180}V940Z`,i%2?'#ff7a55':'#d43a2c')}box(230,900,1460,50,DONG,8);for(let i=0;i<20;i++)dot(270+i*73,925,12,L0(T*6,3)===i%3?'#ffffff':'#ffe08a');path('M860 940V770Q960 700 1060 770V940Z','#ffe9a0');
  const H=8.6*84*b;if(b>0){box(850,700-H,220,H+40,'#ffb52a',18);box(850,700-H,66,H+40,'#ffe48a',18);box(1010,700-H,60,H+40,'#f0801a',14);path('M780 470l50-60l30 40l34-50l40 46l46-50l36 50l44-40l60 74l-40 40H820Z','#5a1420');glow(960,700-H,320,'#ffe14a',.8);
    for(let i=0;i<14;i++){const u=clamp((y+.25)/1.3),a=-PI/2+(i-6.5)*.2;if(u>0&&u<1){at(960+cos(a)*620*u,440+sin(a)*560*u+560*u*u,u*8+i,1);box(-34,-14,68,28,i%2?TOM:DONG,4);done()}}
    // bốn khối ánh sáng xếp cạnh để đo
    for(let i=0;i<4;i++){const v=outBack(clamp((four-i*.14+.1)/.25));if(v>0){at(1210,700-176*(i+.5),0,v);box(-70,-84,140,168,'#3ce0ff',14);box(-70,-84,42,168,'#b8f6ff',14);done()}}}
  tag(960,lerp(700,700-H-90,1),'8.6 MJ',{p:s.on('more than eight',.4,.35),size:110,b:'#8c1a2c',r:-.02});tag(1480,330,'×4',{p:clamp((four-.6)/.3),size:120,b:'#1a6a9a',r:.04});
  for(let i=0;i<13;i++){const x=60+i*150;at(x,1085-abs(sin(T*7+i))*34,0,1.2);dot(0,-140,36,'#120a34');path('M-54 80C-60-60-40-96 0-96C40-96 60-60 54 80Z','#120a34');for(const d of[-1,1])line(d*40,-70,d*70,-190,'#120a34',20);done()}phaoGiay(70,s.t,{});done();vignette(.24);g.restore()},
'muoi-hai'(s){const w=s.hit('boil'),h=s.on('And by October',.8,.1,inOut),t=s.hit('twelve times');bg('#ffb8a0','#ffe0b0');const kk=smooth(clamp((s.t-.3)/2.6))*(1-h)+h;camera(lerp(560,960,kk),lerp(330,540,kk),lerp(2.5,1.02,kk)+.02*s.p);for(let i=0;i<9;i++)for(let j=0;j<6;j++)dot(i*240+(j%2)*120,j*200,46,'#ffffff44');
  if(h<1){g.save();g.translate(0,1200*h);for(let r=0;r<5;r++){box(-40,232+r*200,2000,20,'#c8604a');box(-40,250+r*200,2000,10,'#8a3a3a');for(let i=0;i<5;i++){const x=260+i*350,y=232+r*200,n=r*5+i,soi=clamp((s.t-.3-n*.06)*2),rung=soi*3*sin(T*45+n);at(x+rung,y,soi*.03*sin(T*38+n),.92);path('M-74 0C-92-70-60-118 0-118C60-118 92-70 74 0Z',[TOM,'#3aa7a0','#5a68e0','#ffb23e','#d8488f'][(i+r)%5]);path('M20-116C70-110 92-60 74 0H30C50-40 46-90 20-116Z','#00000022');path('M-70-30L-122-92L-104-100L-52-66Z',[TOM2,'#1f7a74','#3a48b0','#c97a1a','#a82a6e'][(i+r)%5]);g.beginPath();g.arc(0,-112,58,PI,0);pen('#4a2140',11);dot(0,-124,12,'#4a2140');eyes(6,-66,12,{gap:3,shut:soi>.9?.8:undefined});mouth(6,-38,20,{smile:.8,open:soi*.6});done();for(let k=0;k<2;k++){const u=frac(T*1.3+k/2+n*.13);g.save();fade(soi*(1-u));dot(x-118-u*70,y-96-u*70,10+22*u,'#ffffff');g.restore()}}}g.restore()}
  if(h>0){g.save();g.translate(0,-1200*(1-h));bg('#3a2aa0','#7a4ad0');rays(960,640,{n:20,c:'#ffd86e',a:.24});oval(960,1080,900,120,'#2a1a7a');bep(960,1560,2.5,{soot:.7,look:[.25*sin(T*2),-.9],smile:1,open:.6,mood:.8,lh:[-160,-160+10*sin(T*7)],rh:[160,-160+10*sin(T*7+1)],bong:false});
    for(let i=0;i<12;i++){const a=PI+(i+.5)/12*PI,v=outBack(clamp((t+.9-i*.085)/.22));if(v>0){at(960+cos(a)*700,690+sin(a)*560,.1*sin(T*3+i),v);glow(0,0,110,'#ffd23a',.6);const p=[];for(let k=0;k<10;k++){const b=-PI/2+k*PI/5,q=k%2?32:70;p.push([cos(b)*q,sin(b)*q])}poly(p,'#ffd23a');poly([p[0],p[1],[0,0],p[9]],'#fff0a0');done()}}g.restore()}done();vignette(.16,'#5a1a30')},
'quay-lai'(s){const t=s.on('The chef turns',.8,.05,inOut),h=s.on('huge smile',.6,-.5,inOut);phimTruong({hung:1,toi:.1,vomY:640,san:true});camera(lerp(lerp(760,1060,t),1180,h),lerp(560,600,h),lerp(1.3,1,t)+.3*h);
  dim(.45*t);phaoGiay(90,s.t+2,{});for(let i=0;i<4;i++){const x=200+i*500;denRoi(x,-60,lerp((640-x)/1500,(1530-x)/1300,t)*-1,{w:130,h:1200,a:.34})}
  // giám khảo trong tối ở góc phải
  denGK(1580,900,1.0,{dir:-1,look:[.5,.1],mood:-.6,smile:-.4,lid:.44,lh:[-150,-18],rh:[150,-18]});banGK(1580,900,.96);
  bep(lerp(620,1050,h),1010+10*abs(sin(T*6))*(1-h),1.35,{dir:t>.5?1:-1,soot:.7,look:[.8,-.1],smile:1,open:.75,mood:.8,lean:.08*h,lh:t>.5?[-150,-150]:[-120,-290+20*sin(T*9)],rh:t>.5?[160,-150]:[120,-290+20*sin(T*9+1)],bl:t>.5?undefined:-1});if(h>0)for(let i=0;i<3;i++)spark(1050+170+i*46,600-40*(i%2),34*h*(.5+.5*sin(T*8+i)),'#ffffff',T);done();dauKhan(1100,{hung:.7*(1-t)});vignette(.34)},
'van-toi'(s){bg('#0f0b34','#2a1450');camera(960,540,1.0+.09*s.p);for(let i=0;i<9;i++){g.save();fade(.3);dot(150+i*220,160+130*(i%3),70+20*(i%2),i%2?'#5a3a9a':'#7a2a7a');g.restore()}
  denGK(960,1960,3.1,{look:[lerp(-.1,.1,s.p),.12],mood:-.7,smile:-.35,lid:.5,shut:max(bump(s.t/s.d,.3,.36,.38,.45),bump(s.t/s.d,.62,.66,.68,.73)),lh:[-190,40],rh:[190,40]});
  // giấy vụn đậu trên bóng đèn, một mảnh rơi xuống kính
  for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.24;at(960+cos(a)*440,700+sin(a)*560,a+i,1);box(-18,-10,36,20,[TOM,'#ffe14a','#3ce0ff','#ff9ad0'][i%4],3);done()}const u=clamp((s.t-.5)/2);at(lerp(1420,1150,u)+70*sin(u*9)*(1-u),lerp(-60,790,u),u*5,1.2);box(-20,-11,40,22,'#ffe14a',3);done();
  // con thiêu thân thử vận may rồi bỏ đi
  const m=clamp((s.t-.3)/3),mx=lerp(-80,2050,m),my=300+130*sin(m*9)+20*sin(T*13);at(mx,my,.2*sin(T*3),1.2);for(const d of[-1,1]){at(0,0,d*(.5+.5*sin(T*38)));oval(d*34,-14,36,20,'#c8b8e8',d*-.4);done()}oval(0,0,11,24,'#8a7ab0');done();done();vignette(.55)},
'gam-ban'(s){const c=s.hit('A cable'),v=s.on('A very',1.7,.1,inOut),sang=s.on('looks under',1.4,.2);
  bg('#06041c','#120a34');const X=lerp(960,3050,v);camera(X,560,lerp(1.05,.92,v));
  // mặt dưới bàn, chân bàn, khăn
  box(-200,-60,2200,190,'#3a1a2c');box(-200,120,2200,26,'#5a2a3c');for(let i=0;i<7;i++)box(-160+i*330,-40,26,160,'#2a1220');for(const x of[110,1700]){box(x,130,96,830,'#4a2236');box(x+58,130,38,830,'#2f1424')}box(-300,940,5200,300,'#1a1040');for(let i=0;i<26;i++)box(-280+i*200,946,186,14,'#2a1a58',5);
  for(let i=0;i<8;i++){noiHong(300+i*230+30*rand(i),940,.34,.5*rand(i)-.2,MAU_NOI[i%6],i)}
  // tường bếp laser và ổ điện khổng lồ
  box(2000,-200,2600,1160,'#1c1450');for(let i=0;i<20;i++)for(let j=0;j<9;j++)box(2010+i*130+(j%2)*65,-60+j*112,122,104,'#251b62',6);
  // sợi cáp to như thân cây
  const n=.5+.5*sin(T*5);if(sang>0){glow(lerp(1050,1160,sang),700,900*sang,'#ffcf5a',.32)}capDien([[-300,760],[300,800],[760,700],[1250,820],[1750,690],[2200,800],[2700,720],[3060,640]],226+12*n,{c:'#4a5478',sang:.35+.6*clamp(c+.2)});for(let i=0;i<4;i++){const x=[420,1010,1560,2320][i],y=[780,745,745,785][i];at(x,y,[.02,.16,-.2,-.05][i]);box(-26,-146,52,292,DONG2,8);box(-26,-146,20,292,DONG,8);done()}
  at(3330,560);box(-330,-420,660,840,'#8b98c8',50);box(-306,-396,612,792,'#dfe6fa',42);for(const y of[-180,190])for(const d of[-1,1])box(d*110-28,y-70,56,140,'#1b1440',14);for(const[a,b]of[[-250,-340],[250,-340],[-250,340],[250,340]]){dot(a,b,22,'#8b98c8');line(a-12,b-12,a+12,b+12,'#5a68a8',6)}box(-340,40,230,170,'#4a5478',26);glow(0,0,560,'#ffe14a',.25*v*n);for(let i=0;i<4;i++)tiaDien(-190+i*130,-300+30*sin(T*9+i),1.1*v,{r:.3*sin(T*7+i)});done();
  // bà cúi xuống, đầu chúc ngược từ mép bàn
  const xu=s.on('She bends',1.0,.1,inOut);at(560,lerp(-420,-150,xu),PI+.06*sin(T*1.4));denGK(0,-40,.95,{look:[-.6,lerp(-.1,-.35,sang)],lid:c>0?0:.35,mood:c>0?.9:-.4,smile:-.2,open:c>0?.55:0,lh:[-120,-40],rh:[120,-40]});done();
  // đom đóm soi đường
  dom(lerp(lerp(1700,1230,sang),2700,v),lerp(420,470,sang)+18*sin(T*2),1.35,{dir:v>.1?1:-1,look:[.3,.8],open:c>0?.8:.3,mood:.8,glow:1});done();vignette(.5)},
'ba-tram'(s){const b=s.on('But to make',.8,.15,inOut),w=s.on('three hundred',1.0,.2,inOut),n=s.hit('three hundred');
  const X=lerp(lerp(560,2100,b),3900,w);bg('#1a1240','#3a1f6a','#8a3a5a');camera(X,540,lerp(1.25,1,b)-.04*w);
  for(let i=0;i<30;i++)box(-400+i*170,-60,150,900,i%2?'#241650':'#281a58',6);box(-600,850,6000,400,'#120a30');box(-600,840,6000,16,'#7a5ad8');
  // đĩa cuối đường: hai thùng ánh sáng
  box(320,690,480,30,KEM,10);box(400,716,30,140,KEM2);box(690,716,30,140,KEM2);oval(560,686,190,26,'#c9d2f0');oval(560,680,186,22,'#ffffff');for(let i=0;i<2;i++){thungNL(510+i*100,632-6*abs(sin(T*4+i)),1.05,'#5affc0')}glow(560,630,300,'#5affc0',.5);bep(190,1010,1.1,{soot:.7,look:[.8,.1],smile:.9,open:.3,rh:[130,-190],bong:false});
  // dàn đèn già phả nhiệt
  for(let i=0;i<9;i++){const x=1050+i*240,y=640+10*sin(T*3+i),f=.5+.5*abs(sin(T*6+i));box(x-24,680,48,170,'#5a68a8');box(x-86,420,172,270,'#8a5a3a',40);box(x-66,440,132,230,mix('#ff8a2a','#fff0b0',f),30);glow(x,555,190*f,'#ffb52a',.7);for(let k=0;k<4;k++)line(x-50+k*33,450,x-50+k*33,660,'#ffffff77',8);eyes(x,540,15,{gap:3,lid:.45,lidc:'#e8a04a',look:[-.4,.2]});mouth(x,590,26,{smile:-.4,c:'#5a2a10'});path(`M${x-36} 612Q${x} 594 ${x+36} 612Q${x} 628 ${x-36} 612Z`,'#f4ead8');for(let k=0;k<3;k++){const u=frac(T*.7+k/3+i*.2);g.save();fade(sin(u*PI)*.9);curve(x-50+k*50,410-u*260,x-20+k*50+30*sin(u*8),350-u*260,x-50+k*50,300-u*260,'#ff9a5a',15);g.restore()}}
  // cáp và 300 thùng
  capDien([[1050,790],[1700,810],[2400,780],[3100,800],[3500,760]],70,{c:'#4a5478'});
  for(let i=0;i<300;i++){const c=i%25,r=floor(i/25),v=n>-.6?clamp((n+.6)*2.6-i*.004):0;if(v<=0)continue;thungNL(3260+c*52,800-r*52+(1-outCubic(v))*-900,.6,r%2?'#ffd23a':'#ffb52a')}
  for(let i=0;i<14;i++){const u=frac(T*.16+i/14),x=lerp(3300,1050,u);thungNL(x,720-60*abs(sin(u*40)),.62*(1-.5*u),'#ffd23a')}
  at(4760,500);box(-90,-420,400,800,'#dfe6fa',40);for(const d of[-1,1])box(60+d*60-20,-60,40,110,'#1b1440',10);done();
  tag(560,480,'2 MJ',{p:s.on('two megajoules',.4,.1),size:96,b:'#1a7a5a',r:0});tag(3900,110,'300 MJ',{p:clamp((w-.93)/.07)*s.on('three hundred',.4,.3),size:130,b:TOM,r:-.02});done();vignette(.32)},
'can'(s){const a=s.hit('Three hundred'),b=s.hit('Not even'),r=b>-.3?1:clamp((a+.35)/.35),sh=shake(a>0&&a<.5?26*(1-a*2):0);bg('#5a0f1e','#b52a2a','#f0703a');rays(960,980,{n:18,c:'#ffb27a',a:.16});camera(960+sh[0],540+sh[1],1.02+.05*s.p);hills(900,'#7a1a24',{amp:20,seed:3});box(-200,940,2400,300,'#4a0c18');
  const ng=lerp(.02,-.27,r>0?outBack(r):0);path('M880 960L930 330H990L1040 960Z',DONG2);path('M960 330H990L1040 960H970Z','#8a4a14');dot(960,330,46,DONG);at(960,330,ng);box(-700,-20,1400,40,DONG,16);box(-700,4,1400,16,DONG2,8);done();
  const L=[960-680*cos(ng),330-680*sin(ng)],R=[960+680*cos(ng),330+680*sin(ng)];for(const[p,d]of[[L,0],[R,1]]){for(const q of[-1,1])line(p[0],p[1],p[0]+q*(d?170:290),p[1]+(d?230:300),'#ffe0a0',9);const W=d?190:320,Y=p[1]+(d?230:300);path(`M${p[0]-W} ${Y}H${p[0]+W}Q${p[0]+W*.7} ${Y+90} ${p[0]} ${Y+96}Q${p[0]-W*.7} ${Y+90} ${p[0]-W} ${Y}Z`,DONG);path(`M${p[0]+W*.2} ${Y}H${p[0]+W}Q${p[0]+W*.7} ${Y+90} ${p[0]} ${Y+96}Z`,DONG2);
    if(!d){for(let i=0;i<66;i++){const c=i%11,rr=floor(i/11),dr=lerp(-1000,0,outCubic(clamp((a+.35-rr*.03)/.35)));thungNL(p[0]-250+c*50,Y-28-rr*50+dr,.6,rr%2?'#ffd23a':'#ffb52a')}}
    else{const fl=b>-.2?0:1,yy=Y-(r>=1?abs(sin(clamp((a)/.9)*PI))*180:0);for(let i=0;i<9;i++){const h=i===8?.6:1;at(p[0]-80+(i%3)*80,yy-34-floor(i/3)*72,(r>=1&&a<.9?a*4+i:0),1);box(-32,-32+(1-h)*64,64,64*h,'#5affc0',10);box(-32,-32+(1-h)*64,20,64*h,'#c8ffe8',10);done()}}}
  puff(L[0],960,a-.02,{r:380,n:16,c:'#d8604a',rise:20});tag(L[0],L[1]+440,'300',{p:s.on('Three hundred',.3,-.4),size:140,b:'#2a0a1a',r:0});tag(R[0],R[1]+420,'8.6',{p:s.on('Not even nine',.3,.1),size:110,b:'#1a7a5a',r:0});done();vignette(.3)},
'hai-cach-dem'(s){const no=s.on('Nobody',.4,.05),h=s.on('The headlines',.6,.1,inOut),j=s.on('The judge counts',1.1,.1,inOut);bg('#12306a','#1f4a8f');camera(lerp(lerp(960,1330,h),960,j),lerp(lerp(540,560,h),540,j),lerp(lerp(1.05,1.9,h),1.0,j)+.02*s.p);for(let i=0;i<34;i++)line(i*60-20,-60,i*60-20,1140,'#ffffff12',3);for(let i=0;i<20;i++)line(-60,i*60,2000,i*60,'#ffffff12',3);
  // bản vẽ toàn bộ gian bếp laser
  box(250,250,1420,600,'#0f2450',20);g.beginPath();g.roundRect(250,250,1420,600,20);pen('#bfe0ff',9);path('M210 250L960 90L1710 250Z','#1a3a7a');g.beginPath();g.moveTo(210,250);g.lineTo(960,90);g.lineTo(1710,250);g.closePath();pen('#bfe0ff',9);capDien([[-60,760],[120,760],[330,760],[520,720]],96,{c:'#5a68a0',sang:1});for(let i=0;i<5;i++){const x=460+i*140;box(x-46,440,92,220,'#8a5a3a',26);box(x-32,456,64,188,mix('#ff8a2a','#fff0b0',.5+.5*sin(T*6+i)),20);glow(x,550,110,'#ffb52a',.5);const u=frac(T*.7+i*.2);g.save();fade(sin(u*PI));curve(x-16,420-u*80,x+16,390-u*80,x-10,360-u*80,'#ff9a5a',10);g.restore()}box(400,680,760,24,'#bfe0ff',6);for(let k=0;k<3;k++)line(1130,520+k*30,1270,560+k*10,'#5affc0',7);
  box(1230,680,220,24,KEM,8);box(1260,704,20,146,KEM2);box(1400,704,20,146,KEM2);batSup(1340,680,.72,{sang:1});
  // khung đếm thứ nhất: chỉ cái đĩa
  const kh=(x,y,w,H,c,d)=>{g.save();g.setLineDash([36,20]);g.lineDashOffset=-T*60*d;g.beginPath();g.roundRect(x,y,w,H,24);pen(c,16);g.restore()};if(h>0){g.save();fade(h);kh(1190,480,300,290,'#5affa0',1);g.restore();const v=outBack(clamp(s.hit('counted the plate')/.35));if(v>0){at(1520,470,0,v*(1-.0*j));dot(0,0,62,'#1fae6a');g.beginPath();g.moveTo(-28,2);g.lineTo(-6,26);g.lineTo(32,-22);g.lineJoin='round';pen('#ffffff',16);done()}toBao(1150,360,.55,-.12+.03*sin(T*4),1);toBao(1660,650,.55,.16+.03*sin(T*4+1),2)}
  // khung thứ hai nở ra ôm cả bếp, cáp, tòa nhà
  if(j>0){kh(lerp(1190,60,j),lerp(480,50,j),lerp(300,1690,j),lerp(290,850,j),'#ff5a7a',-1);const v=outBack(clamp((s.hit('whole kitchen')+.1)/.35));if(v>0){at(1760,880,0,v);dot(0,0,96,'#5a1030');at(0,86,0,.42);denGK(0,0,1,{look:[-.5,-.2],mood:-.7,smile:-.4,lid:.4,lh:[-120,20],rh:[120,20]});done();done()}}
  if(h<.4){for(const[x,i,d]of[[330,1,1],[1590,3,-1]]){folk(i,x,1070,1.7,{dir:d,look:[.7,0],mood:-.5,smile:no>0?.4:-.5,open:no>0?0:.4+.3*sin(T*8+i),rh:[104,-150+8*sin(T*7)],lh:[-40,-70]})}if(no<1){text(960,200,'?',150,{c:'#ffe14a',w:900,qa:false})}}done();vignette(.22)},
'nghien-cuu'(s){const f=s.on('It fires about',.6,.1),p=s.on('A power plant',.8,.2,inOut),t=s.hit('ten shots');const day=s.t*.42;
  if(p<1){const k=.5+.5*sin(day*TAU);bg(mix('#1a1a5a','#8ad0f0',k),mix('#5a3a8a','#ffe0b0',k));camera(lerp(1000,920,s.p),lerp(560,540,s.p),1.25-.18*smooth(s.p*1.6));for(let i=0;i<5;i++){box(60+i*400,70,300,360,'#6a4a5a',10);box(74+i*400,84,272,332,mix('#2a2a7a','#a8e0f8',k),6);const a=day*TAU;clip(()=>g.rect(74+i*400,84,272,332),()=>{dot(210+i*400,300-150*sin(a),46,'#ffe14a');dot(210+i*400,300+150*sin(a),38,'#e8e8ff')})}box(-200,860,2400,300,'#8a5a4a');box(-200,850,2400,16,'#c88a6a');
    // cỗ laser già ngồi ghế bành uống trà
    path('M380 880V560Q380 420 520 420H1240Q1380 420 1380 560V880Z','#8a2a4a');path('M1100 420H1240Q1380 420 1380 560V880H1220Q1260 600 1100 420Z','#6a1a38');box(330,640,120,250,'#a83a5a',50);box(1310,640,120,250,'#a83a5a',50);box(470,520,820,230,'#3a5ac0',60);box(470,520,820,70,'#6a8af0',50);for(let i=0;i<6;i++){box(560+i*112,560,70,150,mix('#c87a3a','#fff0b0',.25+.2*sin(T*2+i)),18)}box(1260,560,160,150,'#2f4aa8',30);dot(1420,635,46,'#8affc8');at(700,470);dot(0,0,130,'#4a6ad0');dot(-10,-12,116,'#6a8af0');eyes(0,-20,26,{gap:3,lid:.42,lidc:'#4a6ad0',look:[.5,.1]});for(const d of[-1,1])line(d*20,-74,d*70,-66,'#f4f0e8',14);path('M-90 40Q0-4 90 40Q50 74 0 52Q-50 74-90 40Z','#f4f0e8');done();limb(880,640,960+10*sin(T*1.4),520,110,110,-1,'#3a5ac0',36);at(980+10*sin(T*1.4),500,-.1+.1*sin(T*1.4));path('M-46-40H46Q44 30 0 34Q-44 30-46-40Z',KEM);ring(56,-10,20,KEM2,9);oval(0,-40,46,10,'#b56a2a');done();for(let i=0;i<3;i++){const u=frac(T*.5+i/3);g.save();fade(.7*sin(u*PI));curve(950+i*24,430-u*70,970+i*24,405-u*70,950+i*24,380-u*70,'#ffffff',8);g.restore()}
    for(let i=0;i<3;i++){const v=outBack(clamp((f*3-i)*1.0));if(v>0){at(1580+i*110,560,0,v);dot(0,0,46,TOM);tiaDien(0,2,.6);done()}}if(f>=1){const u=frac(T*.8);if(u<.2){line(1470,635,2100,635,'#8affc8',24*(1-u/.2));line(1470,635,2100,635,'#ffffff',9)}}done()}
  if(p>0){g.save();g.beginPath();g.rect(1980*(1-p)-30,-60,2200,1300);g.clip();bg('#063a3a','#0f7a6a','#8af0c0');camera(960,540,1.04+.03*s.p);for(let i=0;i<8;i++){box(i*260-60,-60,190,560,'#0c5a54',10);for(let k=0;k<5;k++)box(i*260-40,-20+k*100,150,60,(k+i+floor(T*4))%3?'#0f6e64':'#5affc0',8)}
    box(-200,760,2400,60,'#12302e',10);box(-200,750,2400,20,'#5affc0');for(let i=0;i<22;i++){const x=frac(i/22+T*.4545)*2310-180;box(x-40,708,80,44,'#e8a52a',10);dot(x,696,20,'#dffaff')}for(let i=0;i<14;i++)ring(60+i*150,850,40,'#8fd8c8',14);
    // máy khâu bắn mười phát mỗi giây
    const ph=frac(T*10),yk=ph<.5?ph*2:2-ph*2;path('M520 700V300Q520 190 640 190H1240Q1330 190 1330 280V420H1200V330H720V700Z','#ff5a7a');path('M1240 190Q1330 190 1330 280V420H1262V300Q1262 230 1180 190Z','#c42a56');box(480,640,300,70,'#c42a56',14);dot(620,280,60,KEM);at(620,280,T*30);line(0,0,46,0,'#c42a56',14);done();box(1236,420+40*yk,60,150,'#dfe6fa',10);path(`M1244 ${570+40*yk}H1288L1266 ${660+40*yk}Z`,'#c8d2ee');glow(1266,700,ph<.5?210:80,'#ffffff',.9);spark(1266,696,ph<.4?120:30,'#ffffff',T*3);eyes(900,265,30,{gap:3,look:[.7,.5]});mouth(900,318,40,{smile:.8,open:.3+.4*yk});for(let i=0;i<6;i++){const u=frac(T*2+i/6);g.save();fade(1-u);tiaDien(1420+u*420,560-i*40-120*u,.8,{r:u});g.restore()}
    tag(960,970,'10 / s',{p:clamp((t+.1)/.3),size:110,b:'#063a3a',r:0});done();g.restore();if(p<1)box(1980*(1-p)-44,-60,24,1300,KEM)}
  tag(1690,400,'3 / day',{p:f*(1-clamp(p*4)),size:80,b:TOM,r:0});vignette(.22)}
});

// ==== src/60-iter-kho.js
// ===== ITER VÀ KHO NGUYÊN LIỆU (54–65)
KZ.enter({'iter':{type:'push',dir:'right',len:.6},'iter-10':{type:'zoom',x:960,y:540,len:.55},'iter-bep-thu':{type:'wipe',dir:'left',len:.5},'iter-lich':{type:'push',dir:'left',len:.5},'tu-do':{type:'wipe',dir:'right',len:.5},'triti':{type:'fade',len:.5},'tu-nau':{type:'zoom',x:960,y:540,len:.55},'mat-trai':{type:'cut'},'an-toan':{type:'wipe',dir:'down',len:.5}});
function canCau(x,y,s,o={}){const {day=300,mang}=o;at(x,y,0,s);line(0,0,0,-900,'#ffb23e',30);for(let i=0;i<10;i++){line(-15,-i*90,15,-(i+1)*90,'#b5721a',7);line(15,-i*90,-15,-(i+1)*90,'#b5721a',7)}line(-220,-880,620,-880,'#ffb23e',24);line(0,-1000,560,-890,'#b5721a',6);line(0,-1000,-200,-890,'#b5721a',6);line(0,-880,0,-1000,'#ffb23e',20);box(-240,-880,90,80,'#4a3a6a',6);box(-34,-880,80,70,'#e8453a',8);line(470,-880,470,-880+day,'#3a2a5a',7);if(mang){at(470,-880+day,.03*sin(T*1.5));mang();done()}done()}
// múi thép của buồng chân không
function muiThep(x,y,s,r=0,c='#e8892a'){at(x,y,r,s);path('M-120-260C40-300 190-160 190 0C190 160 40 300-120 260L-92 176C10 200 104 110 104 0C104-110 10-200-92-176Z',c);path('M60-246C150-190 190-90 190 0C190 160 40 300-120 260L-112 236C30 262 150 140 150 0C150-90 120-180 60-246Z',dark(c,.25));for(let i=0;i<5;i++){const a=-1.1+i*.55;box(cos(a)*146-22,sin(a)*206-16,44,32,'#ffd9a0',6)}done()}
function hu(x,y,s,muc,o={}){at(x,y,0,s);glow(0,-150,280*(.3+muc),'#5affb0',.7*muc+.1);box(-120,-300,240,300,'#d8fff055',44);clip(()=>g.roundRect(-108,-288,216,276,36),()=>{const h=260*muc;box(-120,-12-h,240,h+20,'#3ae09a');box(-120,-12-h,240,16,'#c8ffe4');for(let i=0;i<7;i++){const u=frac(T*.3+rand(i));if(u*260<h)dot(-80+rand(i+3)*160,-12-u*260,8,'#c8ffe4')}});box(-98,-272,22,190,'#ffffffaa',11);box(-106,-352,212,60,DONG,12);box(-106,-314,212,22,DONG2,6);done()}
KZ.film({
'iter'(s){const f=s.on('south of France',.9,.3,inOut),m=s.on('More than thirty',2.6,.1),n=s.on('Its name',.5,.15),X=lerp(-900,960,f);
  bg('#5ac0f0','#bfeaff','#ffe9c8');camera(X,lerp(620,520,f)-20*n,lerp(1.25,1,f)+.03*s.p);sun(1600,190,90,{halo:1.8});for(let i=0;i<12;i++)cloud(-1500+i*320+20*T,130+70*(i%3),.8+.4*rand(i),'#ffffff');peaks(600,'#a8b8e8',{n:5,h:230,seed:5});box(-2600,590,2700,500,'#8fd070');hills(610,'#8fd070',{amp:40,seed:9});
  for(let i=0;i<5;i++)tree(80+i*70+(i>2?1500:0),660,.9+.3*rand(i),{c:'#3a9a5a',kind:'pine',seed:i});
  mayIter(1010,850,.78,{sang:.5*n,xay:lerp(.35,1,smooth(m*1.1))});canCau(330,860,.86,{day:330+120*sin(T*.7),mang:()=>muiThep(0,150,.5,.2)});canCau(1500,860,.72,{day:260+90*sin(T*.8+2),mang:()=>muiThep(0,150,.5,-.3,'#4a7be0')});
  {const u=smooth(s.t/3.6),x=lerp(-1330,-330,u),n0=4*sin(T*17);softShadow(x,1000,300,24,.4);bep(x-120,1012+n0,1.05,{soot:.6,look:[.9,-.1],smile:1,open:.6,mood:.6,lh:[60,-180],rh:[150,-170],bl:1,bong:false,ngoi:true});denGK(x+150,930+n0,.72,{look:[.8,-.1],lid:.4,mood:-.6,smile:-.3,lh:[-120,-60],rh:[110,-60],nghieng:-.08+.03*sin(T*9)});path(`M${x-330} ${960+n0}V${860+n0}Q${x-320} ${820+n0} ${x-270} ${820+n0}H${x+240}Q${x+390} ${830+n0} ${x+410} ${960+n0}Z`,TOM);path(`M${x-330} ${960+n0}V${920+n0}H${x+404}L${x+410} ${960+n0}Z`,TOM2);dot(x+372,885+n0,22,'#fff3b0');box(x+250,740+n0,12,90,'#dfe6fa',4);for(const d of[-200,250]){at(x+d,972,T*7);dot(0,0,58,'#1b1440');dot(0,0,30,'#dfe6fa');for(let k=0;k<4;k++){g.rotate(PI/2);box(-4,-28,8,28,'#8b98c8',2)}done()}for(let i=0;i<4;i++){const v=frac(T*.9+i/4);g.save();fade(.7*(1-v));dot(x-350-v*190,960-v*70,18+34*v,'#fff6e0');g.restore()}}
  capDien([[-2400,960],[-1700,880],[-1100,990],[-500,900],[100,960],[700,880]],80,{c:'#4a5478',sang:.9});laoHuong(860,{n:5});for(let i=0;i<60;i++){const x=-2300+i*42;oval(x,1000+40*sin(i),16,46,i%2?'#7a5ad8':'#9a7af0')}
  // mỗi nước một mảnh ghép
  if(m>0)for(let i=0;i<8;i++){const L=i%2===0,u=clamp(s.hit('More than thirty')/3.4-i*.05),x=L?lerp(-160-i*120,240+i*62,u):lerp(2080+i*120,1740-i*50,u);for(const d of[-1,1]){line(x+d*30,1040+12*(i%3)-165,x+d*44,1040+12*(i%3)-322,['#c0342c','#1f62b0','#d8902a','#2c8a58','#6c3a9c','#d0603a','#2a96a4','#b03672'][i],20);dot(x+d*44,1040+12*(i%3)-326,13,'#ffb27d')}folk(i,x,1040+12*(i%3),.98,{pose:'walk',dir:L?1:-1,look:[.5,-.6],smile:.9,lh:[-40,-120],rh:[40,-120],c:{top:['#e8453a','#2a7bd8','#ffb23e','#3aa76a','#8a4fc0','#ff7a4a','#3ab8c8','#d8488f'][i]}});at(x+4,1040+12*(i%3)-352,.05*sin(T*6+i),.62);box(-90,-60,180,120,['#ffd23a','#e8892a','#5ab0f0','#ff8ab0','#8fd070','#c8a0ff','#ffb27a','#7fe0d0'][i],14);dot(90,0,26,['#ffd23a','#e8892a','#5ab0f0','#ff8ab0','#8fd070','#c8a0ff','#ffb27a','#7fe0d0'][i]);dot(-20,-60,26,'#00000022');done()}
  tag(1010,110,'ITER',{p:n,size:130,b:'#5a3ad0',r:0});done();vignette(.16,'#2a1a5a')},
'iter-10'(s){const a=s.on('fifty megawatts',.5,-.1),b=s.hit('five hundred out'),m=s.on('The chef is already',.7,.1,inOut),tan=1-s.on('The chef is already',.25,.4);
  // nhìn thẳng từ trên xuống cánh đồng
  if(m<1){bg('#7a5ad8');camera(960,540,1.08-.06*smooth(s.p*2),.03*sin(s.t*.4));for(let i=0;i<30;i++){box(-100,i*42-60,2200,24,i%2?'#9a7af0':'#6a48c8',10);for(let k=0;k<22;k++)dot(k*92+(i%2)*46,i*42-48,8,'#c8b0ff')}dot(960,540,380,'#e8d8b0');dot(960,540,350,'#8fb0ba');for(let i=0;i<18;i++){at(960+cos(i*TAU/18)*300,540+sin(i*TAU/18)*300,i*TAU/18);box(-60,-22,120,44,'#e8892a',8);box(-60,-22,120,14,'#ffc88a',6);done()}dot(960,540,262,'#1f3a5a');glow(960,540,420,'#ff5fa0',.6);ring(960,540,180,HONG[0],116);ring(960,540,180,HONG[1],88);ring(960,540,180,HONG[2],48);for(let i=0;i<12;i++){const q=i/12*TAU+T*2.4;g.beginPath();g.arc(960,540,180,q,q+.3);pen('#ffffff',14)}dot(960,540,96,'#e8892a');dot(960,540,70,'#ffc88a');
    if(a>0){line(-60,540,lerp(-60,640,a),540,'#ff5a2a',50);line(-60,540,lerp(-60,640,a),540,'#ffe0a0',18);for(let i=0;i<4;i++){const u=frac(T*.8+i/4);tiaDien(lerp(-40,620,u),540,.8*a,{r:PI/2})}}for(let i=0;i<10;i++){const v=outCubic(clamp((b+.1-i*.05)/.45)),q=(i-4.5)*.16;if(v<=0)continue;const x0=960+cos(q)*350,y0=540+sin(q)*350,x1=960+cos(q)*(350+900*v),y1=540+sin(q)*(350+900*v);line(x0,y0,x1,y1,'#ffb52a',50);line(x0,y0,x1,y1,'#fff6c8',18);const u=frac(T*.8+i*.23);tiaDien(lerp(x0,x1,u),lerp(y0,y1,u),.8,{r:PI/2+q})}
    tag(250,380,'50 MW',{p:clamp(a*2-1)*tan,size:88,b:'#a8302a',r:0});tag(1600,110,'500 MW',{p:clamp((b-.5)/.3)*tan,size:104,b:'#2a1a6a',r:0});tag(1690,930,'×10',{p:s.on('Ten times more',.4,0)*tan,size:130,b:TOM});done()}
  if(m>0){g.save();g.beginPath();g.rect(-60,1120*(1-m)-40,2100,1300);g.clip();bg('#ff9ab0','#ffd8a0');camera(lerp(980,900,s.p),540,1.05);hills(700,'#9a7af0',{amp:30,seed:3});laoHuong(720,{n:6});for(let i=0;i<5;i++)cloud(100+i*450,160+50*(i%2),1,'#fff0e8');box(-100,960,2200,200,'#c8a070');
    // máy in quay tay nhả thực đơn
    softShadow(760,990,330,30,.4);box(500,620,520,360,CHAM,24);box(500,620,520,60,'#3d46b8',24);box(560,560,400,90,'#5a68e0',20);for(let i=0;i<3;i++){at(640+i*120,730,T*(i%2?5:-5));dot(0,0,54,DONG);dot(0,0,18,DONG2);for(let k=0;k<6;k++)box(-8,-66,16,18,DONG,3),g.rotate(TAU/6);done()}box(960,820,150,24,'#8f9bff',8);const cq=T*7;line(500,760,500+90*cos(cq)-60,760+90*sin(cq),'#c8d2ee',18);bep(300,1000,1.35,{soot:.6,look:[.8,-.4],smile:1,open:.7,mood:.8,rh:[(440+90*cos(cq)-300)/1.35,(760+90*sin(cq)-1000)/1.35+88],lh:[-100,-60],bong:false});
    for(let i=0;i<16;i++){const u=frac(T*.42+i/16),x=1100+u*900*(.5+rand(i)),y=830-760*sin(u*PI*.62)*(.5+.6*rand(i+3))+60*sin(T*3+i);at(x,y,u*4+i,.8);box(-66,-90,132,180,KEM,8);box(-56,-80,112,160,'#fff8ea',4);matTroi(0,-34,24,{mat:false});for(let k=0;k<3;k++)box(-40,16+k*20,80,8,TOM,3);done()}done();g.restore()}
  vignette(.18,'#2a1050')},
'iter-that'(s){const p=s.on('At peak times',.9,.2,inOut),k=s.on('more than six hundred',.5,.2),h=s.on('And those five hundred',.8,.2,inOut);bg('#1a1448','#4a2a8a','#d85a8a');stars({n:80,a:.7});const X=lerp(lerp(620,1500,p),2900,h),z0=smooth(s.t/2.8);camera(lerp(520,X,z0),lerp(780,lerp(560,520,p),z0),lerp(2.5,lerp(lerp(1.15,1,p),1,h),z0)+.02*s.p);
  hills(720,'#3a2470',{amp:40,seed:6});box(-600,730,5200,600,'#2a1a5a');mayIter(1680,860,.62,{sang:.9});
  for(let i=0;i<5;i++)cotDien(820+i*330-(i>2?0:0),830,.95+.05*(i%2),{c:'#8a6ac0'});for(let i=0;i<4;i++)for(const d of[-1,1]){const x=820+i*330,v=30+70*p+8*sin(T*30)*k;curve(x+d*140,560,x+165,560+v,x+330+d*140,560,k>.3?'#ffb23e':'#c8a0ff',7);const u=frac(T*1.1+i*.3);if(p>0){const q=quad([x+d*140,560],[x+165,560+v],[x+330+d*140,560],u);glow(q[0],q[1],50,'#ffe14a',.9*p)}}
  // giám khảo lôi sợi cáp từ dưới luống oải hương
  const ke=.5+.5*sin(T*2.6),y0=690-40*ke;capDien([[-500,1010],[60,1000],[360,860],[560,y0],[800,880],[1200,980],[1700,900]],78,{c:'#5a6490',sang:.9});denGK(430,1000,1.15,{look:[.7,.4],mood:-.8,smile:-.5,lid:.35,nghieng:.05*sin(T*2.6),lh:[70,-210-24*ke],rh:[126,-236-30*ke],trTruoc:true,bl:1,br:1});for(let i=0;i<8;i++)dot(300+i*90,980-60*abs(sin(T*3+i)),9,'#c8b0ff');
  for(let r=0;r<4;r++)for(let i=0;i<94;i++){const x=-300+i*46+(r%2)*20;oval(x+5*sin(T*1.6+i),930+r*52,13+3*r,34+6*r,['#7a5ad8','#9a7af0','#5f44b8'][(i+r)%3],.06*sin(i))}
  // 500 kia chỉ là hơi nóng
  if(h>0){box(2200,850,1500,400,'#1f1448');for(const[x,q]of[[2620,1],[3080,1.15]]){path(`M${x-190*q} 880C${x-120*q} 700 ${x-120*q} 560 ${x-140*q} ${480-60*(q-1)}H${x+140*q}C${x+120*q} 560 ${x+120*q} 700 ${x+190*q} 880Z`,'#d8c8e8');path(`M${x+30*q} 880C${x+60*q} 700 ${x+50*q} 560 ${x+50*q} ${480-60*(q-1)}H${x+140*q}C${x+120*q} 560 ${x+120*q} 700 ${x+190*q} 880Z`,'#a08ac8');oval(x,480-60*(q-1),140*q,26,'#5a3a7a');for(let i=0;i<9;i++){const u=frac(T*.2+i/9);g.save();fade(.9*sin(u*PI));dot(x+80*sin(i*2+u*3),470-u*520,60+120*u,mix('#ff9a7a','#ffe0d0',u));g.restore()}}
    tag(2850,330,'500 MW',{p:clamp(h*2-1),size:104,b:'#c0402a',r:0});tag(2850,640,'HEAT',{p:s.on('are heat',.4,.1),size:110,b:'#8c1a2c',r:-.02});denGK(3440,1010,.95,{dir:-1,look:[.8,-.2],mood:-.8,smile:-.55,lid:.45,lh:[-130,-20],rh:[120,-20]})}
  tag(1390,250,'620 MW',{p:k*(1-clamp(h*3)),size:120,b:TOM,r:-.02});done();vignette(.32)},
'iter-bep-thu'(s){const o=s.on('It will not make',.6,.4),t=s.on('It is a test kitchen',.8,.1,inOut),k=s.hit('Its job is'),g0=s.on('keep itself hot',.6,.1);
  bg('#1f5a5a','#3f9a8a','#ffe0a8');for(let i=0;i<10;i++)box(i*210-60,-60,110,900,'#ffffff12');camera(lerp(570,960,t),lerp(470,545,t),lerp(1.6,1.03,t)+.03*s.p);box(-200,860,2400,400,'#8a5a3a');box(-200,850,2400,16,'#e8b070');
  // ổ cắm chỉ là tờ giấy dán, góc bong ra
  at(270,430);box(-150,-190,300,380,'#fff8ea',8);box(-104,-140,208,280,'#dfe6fa',26);for(const d of[-1,1])box(d*42-13,-50,26,90,'#1b1440',8);path(`M150 190L${150-150*o} 190Q${70-40*o} ${150-60*o} 150 ${190-170*o}Z`,'#1f5a5a');path(`M${150-150*o} 190Q${70-40*o} ${110-60*o} ${150-20*o} ${60}Q${120} ${120} 150 ${190-170*o}Q${100-40*o} ${150} ${150-150*o} 190Z`,'#d8c4a0');box(-34,-212,68,40,'#ffd23a88',2);done();
  // vòng plasma và những que diêm rút dần
  const n=9,X=1240,Y=520;box(X-330,800,660,60,CHAM,14);for(const d of[-1,1])line(X+d*200,800,X+d*150,690,'#8f9bff',22);glow(X,Y,520,'#ff5fa0',.5+.2*g0);ring(X,Y,210,'#1a1a5a',170);ring(X,Y,210,HONG[0],128);ring(X,Y,210,HONG[1],100);ring(X,Y,210,HONG[2],56+10*g0*sin(T*6));ring(X,Y,210,HONG[3],18+10*g0);for(let i=0;i<12;i++){at(X+cos(i*TAU/12)*210,Y+sin(i*TAU/12)*210,i*TAU/12);box(-98,-13,196,26,'#e8892a',8);done()}eyes(X,Y-14,26,{gap:3,look:[-.6,.1],mood:.3});mouth(X,Y+36,46,{smile:lerp(-.1,1,g0),open:.3*g0,c:'#ffd0ea'});
  let tay=null;for(let i=0;i<n;i++){const a=PI*.62+i*.62,u=clamp((k+.1-i*.24)/.4),R=lerp(330,900,inCubic(u));if(i===n-1&&k>0){}if(u>=1)continue;const x=X+cos(a)*R,y=Y+sin(a)*R*.92+(u>0?200*u*u:0);at(x,y,a+PI/2+u*3);box(-8,0,16,150,'#e8c088',4);dot(0,-4,15,'#c0402a');at(0,-10,PI*0,.62);flame(0,0,1-u,{seed:i});done();done()}
  if(g0>0){for(let i=0;i<8;i++){const q=i/8*TAU+T*1.5;spark(X+cos(q)*340,Y+sin(q)*320,30*g0*(.5+.5*sin(T*6+i)),'#ffffff',T)}}
  bep(730,1040,1.4,{soot:.6,look:t<.5?[-.9,-.3]:[.8,-.2],smile:.8,open:.3+.4*g0,mood:.7,rh:k>0&&k<2.6?[160+20*sin(k*13),-190]:[120,-230],lh:[-90,-60],br:1,nga:-.04,cam:()=>{if(k>0&&k<2.6){at(20,-30,.5);box(-6,-90,12,110,'#e8c088',3);dot(0,-90,11,'#2a1a1a');done();for(let i=0;i<2;i++){const u=frac(T+i/2);g.save();fade(1-u);dot(60+10*i,-120-u*80,7+14*u,'#ffffff');g.restore()}}}});done();vignette(.22)},
'iter-lich'(s){const j=s.on('As planned',.9,.2,inOut),c=s.on('The real fuel',.9,.2,inOut),x0=lerp(lerp(0,1700,j),3400,c);bg('#ffc07a','#ff8a8a','#a86ad0');const dx=s.t*150+x0;const zi=smooth((s.t-.6)/2.4),zo=smooth((s.t-s.at('The real fuel')-1)/2.4);const cx=lerp(lerp(560,960,zi),1250,zo),ck=lerp(lerp(1.75,1.03,zi),1.35,zo);camera(cx,lerp(lerp(640,540,zi),470,zo),ck);sun(240,240,120,{halo:2});peaks(640,'#8a5ac0',{n:6,h:200,seed:8,dx:dx*.05%300});hills(680,'#7a4ab8',{amp:30,seed:2});laoHuong(690,{n:4});box(-100,860,2200,300,'#4a3a5a');box(-100,850,2200,14,'#ffd9a0');for(let i=0;i<9;i++)box(((i*260-dx)%2340+2340)%2340-180,940,140,14,'#ffe9b0',4);
  // ba bảng mốc lướt qua
  [[1380,'2026','#e8892a'],[1380+1750,'2034','#5a3ad0'],[1380+3480,'2039','#c0267f']].forEach(([px,t,col],i)=>{const x=px-x0;if(x<-300||x>2300)return;line(x-120,860,x-120,430,'#5a3a2a',20);line(x+120,860,x+120,430,'#5a3a2a',20);box(x-230,250,460,220,'#1b1440',20);box(x-216,264,432,192,col,14);const sx=960+(x-cx)*ck,lat=clamp((1850-sx-190*ck)/110)*clamp((sx-190*ck-830)/110);if(lat>.25){at(x,362,0,1,lat);text(0,0,t,132,{c:'#fff',w:900});done()}if(i===0)muiThep(x+150,210,.28,.2);if(i===1){at(x,205);ring(0,-10,34,'#ffffff',12);dot(0,-10,12,'#fff');line(24,16,56,46,'#ffffff',14);done()}if(i===2){hu(x-10,246,.34,.8)}});
  // xe siêu trường nhiều bánh chở múi thép
  const by=4*sin(T*16),X=lerp(720,560,j);softShadow(X,935,560,26,.45);box(X-520,800+by,820,54,'#2a3192',10);for(let i=0;i<11;i++){at(X-480+i*72,892,dx*.02);dot(0,0,36,'#1b1440');dot(0,0,16,'#c8d2ee');line(-12,0,12,0,'#1b1440',5);done()}path(`M${X+310} ${860+by}V${620+by}Q${X+310} ${596+by} ${X+334} ${596+by}H${X+430}Q${X+470} ${600+by} ${X+490} ${660+by}L${X+520} ${740+by}V${860+by}Z`,TOM);path(`M${X+350} ${630+by}H${X+420}Q${X+440} ${640+by} ${X+462} ${720+by}H${X+350}Z`,'#a8e8f8');_nguoiXem(X+400,690+by,.8,2,false);for(const q of[360,470]){dot(X+q,892,40,'#1b1440');dot(X+q,892,18,'#c8d2ee')}muiThep(X-150,540+by,1.0,0);for(const d of[-1,1])line(X-150+d*230,800+by,X-150+d*70,690+by,'#ffe14a',10);
  for(let i=0;i<4;i++){const u=frac(T*.7+i/4);g.save();fade(.6*(1-u));dot(X-560-u*160,870-u*60,20+34*u,'#e8c8d8');g.restore()}
done();vignette(.2,'#3a1450')},
'tu-do'(s){const m=s.on('open the pantry',.6,.1),w=s.on('Deuterium',1.2,.1,inOut);bg('#0f4a6a','#1f8ab0');camera(960,lerp(540,520,w),lerp(1.25,1,w)+.03*s.p);for(let i=0;i<12;i++)box(i*180-60,-60,90,900,'#ffffff0d');
  const nuoc=lerp(1250,560,w)+20*sin(T*2);
  // tủ rung rồi bật tung
  const r=(1-m)*5*sin(T*40)*clamp(s.t);at(960+r,0);box(-520,40,1040,960,'#0a2f48',20);if(m>0){box(-480,80,960,900,'#7fe6ff',10);for(let i=0;i<6;i++){g.save();fade(.6);const u=frac(T*.5+i/6);ring(0,520,60+u*520,'#ffffff',12*(1-u));g.restore()}}for(const q of[-1,1]){const W=lerp(480,-250,outCubic(m));poly([[q*480,80],[q*(480-W),80-40*m],[q*(480-W),980+40*m],[q*480,980]],q>0?'#e8b04a':'#ffd06a');if(W>100){box(q>0?q*480-W+30:-480+W-54,480,24,110,'#8a4a1a',8);for(const yy of[180,620])poly([[q*(480-40),yy],[q*(480-W+80),yy],[q*(480-W+80),yy+280],[q*(480-40),yy+280]],'#ffe49a')}}done();
  if(m>0&&w<1){g.save();fade(1-w);clip(()=>g.rect(480,80,960,900),()=>{const y0=lerp(1000,600,outCubic(m));water(y0,'#1fa0d8',{amp:24,line:'#d8fbff'});for(let i=0;i<5;i++){const x=540+(rand(i)*900+T*150)%900,y=y0-34+14*sin(x*.01+T*2);at(x,y,.18*sin(T*3+i));box(-110,34,220,22,['#ff5f8a','#ffd23a','#8affc8','#ff9a4a'][i%4],11);nhan(0,-22,58,'D',{smile:1,open:.6,mood:.7,look:[-.4,.1]});done()}water(y0+150,'#1478b8',{amp:22,line:'#7fd6f8',t:T*1.3+2})});g.restore()}
  bep(330,1010-140*w,1.25,{soot:.5,look:[.8,-.2],smile:m>0?1:.3,open:m>0?.9:.2,mood:.9,rh:[150,-200+30*sin(T*8)*m],lh:[-140,-200-30*sin(T*8)*m],br:1,bl:1,bong:false});
  if(w>0||m>.4){water(nuoc,'#1fa0d8',{amp:26,line:'#d8fbff'});for(let i=0;i<16;i++){const x=(rand(i)*2300+T*130*(1+rand(i+2)))%2300-180,y=nuoc+16*sin(x*.01+T*2)-30;at(x,y,.16*sin(T*3+i));if(i%2===0){box(-110,34,220,22,['#ff5f8a','#ffd23a','#8affc8','#ff9a4a'][i/2%4],11);nhan(0,-22,52+14*rand(i+4),'D',{smile:1,open:.6,mood:.7,look:[.6,0]})}else{dot(0,20,20,'#ffffff');dot(40,28,14,'#ffffff')}done()}water(nuoc+150,'#1478b8',{amp:22,line:'#7fd6f8',t:T*1.3+2});for(let i=0;i<34;i++){const x=(rand(i+40)*2200-T*60*(1+rand(i)))%2200;nhan((x+2200)%2200-100,nuoc+260+rand(i+9)*420,20+16*rand(i),'D',{face:true,smile:.7,rot:sin(T+i)*.4})}fish(1500-90*T%1700,nuoc+330,1.1,{dir:-1})}
  done();vignette(.22)},
'triti'(s){const h=s.on('half of it',.5,.2,inOut),h2=s.on('every twelve years',.5,.3,inOut),n=s.on('twenty to thirty',.5,.1),z=s.on('The world has',1,-.1,inOut);bg('#071c24','#0f3a40');const t0=clamp(s.t/2);
  camera(960,lerp(520,560,z),lerp(lerp(1,1.12,t0),1.75,z)+.02*s.p);
  // kệ trống dài hun hút
  for(let i=8;i>=0;i--){const k=1/(1+i*.34);for(const d of[-1,1]){const x=960+d*1050*k;box(x-40*k,560-620*k,80*k,1240*k,mix('#2a5a5a','#0a2a30',i/8));for(let r=0;r<4;r++){const k2=1/(1+(i+1)*.34),y=(r-1.5)*330;poly([[x,560+y*k],[960+d*1050*k2,560+y*k2],[960+d*1050*k2,560+y*k2+16*k2],[x,560+y*k+20*k]],mix('#3a7a74','#0d3438',i/8))}}}
  for(let i=0;i<6;i++){const d=i%2?1:-1;g.save();g.globalAlpha*=.5;const x=960+d*(760-60*i),y=170+i*60;for(let k=0;k<7;k++){line(x,y,x+d*90*cos(k*.26),y+90*sin(k*.26),'#a8d8d0',2)}g.restore()}for(let i=0;i<12;i++){const u=frac(T*.05+rand(i));dot(300+rand(i*3)*1300,1000-u*900,4,'#5affb088')}
  box(720,800,480,44,'#3a7a74',8);box(760,840,400,300,'#1f4a4a',6);const muc=.9*(1-.5*h)*(1-.5*h2);hu(960,800,1.15,muc,{});nhan(960,800-150,46,'T',{smile:-.5,mood:1,look:[.6*sin(T*1.4),-.2],open:h>0?.4:0});for(let i=0;i<4;i++){const u=frac(T*.5+i/4);g.save();fade(max(bump(h,0,.2,.8,1),bump(h2,0,.2,.8,1))*(1-u));dot(880+i*50,430-u*160,16+20*u,'#8affd0');g.restore()}
  tag(1290,560,'20–30 kg',{p:n,size:66,b:'#0f6a5a',r:0});if(h>0){for(let i=0;i<2;i++){const v=i?h2:h;if(v>0){line(690,800-(12+260*.9*pow(.5,i+1))*1.15,800,800-(12+260*.9*pow(.5,i+1))*1.15,'#ffe14a',7);text(650,800-(12+260*.9*pow(.5,i+1))*1.15,i?'¼':'½',52,{c:'#ffe14a',w:900})}}}
  // đom đóm soi hũ cho thấy mức
  dom(lerp(1560,1240,smooth(clamp(s.t/2.4))),760,.8,{dir:-1,look:[.8,-.2],mood:.9,smile:-.2,open:.2,glow:.9});done();vignette(.5)},
'an-het'(s){const g1=s.hit('would eat'),k=s.on('a hundred kilograms',.5,.1);bg('#ff8a4a','#ffc87a','#ffe8c0');camera(960,lerp(560,540,smooth(s.p*2)),lerp(1.12,1.02,smooth(s.p*2)));city(860,{c:'#e87a5a',win:'#ffe8b0',n:14,h:220,seed:12});box(-200,850,2400,400,'#a8483a');box(-200,840,2400,16,'#ffdca0');
  const nh=.5+.5*sin(T*9),op=lerp(.35,1,abs(sin(T*3)));softShadow(1180,880,560,44,.4);
  // nhà máy điện há miệng
  for(const[x,h]of[[860,300],[1000,380],[1500,340]]){box(x-44,520-h,88,h+80,'#c8d2ee',8);box(x+8,520-h,36,h+80,'#8fa2d0',6);for(let i=0;i<3;i++)box(x-44,520-h+40+i*60,88,22,TOM);for(let i=0;i<5;i++){const u=frac(T*.4+i/5+x);g.save();fade(.8*sin(u*PI));dot(x+60*u,500-h-u*200,24+50*u,'#fff4e4');g.restore()}}
  box(700,450-8*nh,960,440+8*nh,'#5a68c8',50);box(1360,450-8*nh,300,440+8*nh,'#3a48a0',50);for(let i=0;i<6;i++)box(760+i*150,480,100,54,'#ffe9a0',8);eyes(1360,590,46,{gap:3.4,look:[-.9,-.1],mood:-.3});path(`M900 ${700}Q1180 ${660} 1460 700Q1440 ${760+120*op} 1180 ${770+120*op}Q920 ${760+120*op} 900 700Z`,'#2a0f3a');clip(()=>g.ellipse(1180,770+110*op,170,70,0,0,TAU),()=>box(900,700,560,300,'#ff6a8a'));for(let i=0;i<8;i++)box(940+i*62,696+4*sin(i),44,34,'#ffffff',6);
  // dốc hết hũ này tới hũ khác
  for(let i=0;i<6;i++){const u=frac(s.t*.42+i/6),x=lerp(-120,1130,u),y=u<.62?830:lerp(830,740,(u-.62)/.38)-520*sin((u-.62)/.38*PI);if(u>.98)continue;at(x,y,u>.62?(u-.62)*9:0,u>.9?1-(u-.9)*8:1);hu(0,0,.62,.8);done()}
  for(let i=0;i<9;i++){const u=frac(T*1.1+i/9);g.save();fade(1-u);dot(1180+(rand(i)-.5)*460,740-u*150,10*(1-u)+3,'#5affb0');g.restore()}
  // cầm thìa gõ bàn
  const a=.35*sin(T*9);limb(1640,700,1770,640+30*sin(T*9),110,110,-1,'#3a48a0',44);at(1770,640+30*sin(T*9),a);va(0,60,1.0,0);done();bep(320,1040,1.15,{soot:.5,look:[.9,-.4],mood:1,smile:-.6,open:.7,lh:[-60,-250],rh:[90,-250],bong:false});
  tag(520,300,'100+ kg',{p:k,size:112,b:TOM2,r:-.02});done();vignette(.18,'#6a1a10')},
'tu-nau'(s){const l=s.on('Wrap the pot',.9,.1,inOut),n=s.hit('flying neutrons'),t=s.hit('fresh tritium');bg('#24125a','#4a2a9a');camera(lerp(960,1130,l),540,lerp(1.05,1,l)+.12*smooth(clamp((n+.4)/2)));glow(560,540,900,'#ff5fa0',.5);
  // plasma bên trái, chăn liti bên phải, nhìn cận vách
  dongSup([[380,-160],[330,150],[400,420],[340,700],[400,950],[350,1260]],520,{c:HONG});matPlasma(380,520,210,{look:[.8,0],mood:.3,smile:.8,open:.3});
  const wx=lerp(2050,1290,l);box(wx+280,-60,900,1300,'#8b98c8');box(wx+280,-60,60,1300,'#dfe6fa');for(let i=0;i<8;i++)dot(wx+440,40+i*150,22,'#5a68a8');
  const O=[];for(let r=0;r<7;r++)for(let c=0;c<2;c++)O.push([wx+c*140,r*160-20]);O.forEach(([x,y],i)=>{const q=.012*sin(T*2+i);at(x+66,y+76,q);box(-66,-74,132,148,'#ffd0dc',22);box(-66,34,132,40,'#e89ab4',18);box(-50,-60,40,16,'#ffffff',8);g.save();g.setLineDash([12,10]);g.beginPath();g.roundRect(-54,-62,108,124,14);pen('#c86a8a',4);g.restore();done()});
  // nơtron bay vào, ô nở ra triti
  if(n>-.7)for(let i=0;i<9;i++){const C=2.1,tt=n+.7-i*.33;if(tt<0)continue;const u=frac(tt/C),row=(i*4+floor(tt/C)*3)%7,ty=row*160+56,hit=.42;if(u<hit){const q=u/hit,x=lerp(520,wx+30,q),y=lerp(540+(row-3)*60,ty,q);line(x-90,y-(ty-540)*.08,x,y,'#fff0c8aa',14);hat(x,y,38,'n',{look:[1,0],mood:-.7,smile:.8,open:.4})}else{const q=(u-hit)/(1-hit),k=outBack(clamp(q/.3));burst(wx+20,ty,(u-hit)*C,{n:14,r:180,c:['#5affb0','#ffffff'],dur:.6});glow(wx+60,ty,150*(1-q),'#5affb0',.9);nhan(lerp(wx+40,wx-330,smooth(q)),ty-90*sin(q*PI),50*k,'T',{smile:1,open:.6,mood:.6,rot:.4*sin(T*5+i),look:[-.4,0]});if(q>.0)hat(wx+190+q*50,ty-30*q,24,'#8affff',{smile:.6})}}
  if(l<1)bep(lerp(1500,2300,l),1050,1.4,{dir:-1,soot:.5,look:[.7,0],smile:.8,open:.4,mood:.5,trTruoc:true,lh:[70,-60],rh:[110,-84],cam:()=>{box(-110,-60,200,120,'#ffd0dc',30);ring(-90,0,40,'#e89ab4',16)}});
  tag(wx+150,935,'LITHIUM',{p:s.on('in lithium',.4,.1),size:68,b:'#a82a5a',r:0});done();vignette(.28)},
'vong'(s){const l=s.on('with a little left over',.5,.1),nb=s.hit('Nobody'),f=s.on('full-size machine',.6,-.4,inOut);bg('#ffe0a0','#ffb87a');const z=smooth((s.t-.3)/3.2);camera(lerp(1420,960,z),lerp(330,lerp(540,560,f),z),lerp(2.5,lerp(1.06,1,f),z)+.02*sin(s.t*.8),lerp(-.12,.02*sin(s.t*.5),z));for(let i=0;i<9;i++)for(let j=0;j<6;j++)dot(i*240+(j%2)*120,j*210,60,'#ffffff30');
  // băng chuyền khép vòng nhìn từ trên xuống; khuyết một mắt ở dưới
  const dung=nb>0,tt=dung?s.at('Nobody'):s.t,RX=720,RY=370,V=q=>[960+cos(q)*RX,520+sin(q)*RY],n=26,g0=PI/2;g.beginPath();g.ellipse(960,532,RX,RY,0,0,TAU);pen('#b5522a',150);for(let i=0;i<n;i++){const q=g0+(i+.5)/n*TAU,p=V(q),p2=V(q+.02),a=atan2(p2[1]-p[1],p2[0]-p[0]);if(i===0||i===n-1){if(f>0||nb>-.2)continue}at(p[0],p[1],a);box(-80,-66,160,132,i%2?'#4b57d8':'#3d46b8',14);box(-80,-66,160,26,'#8f9bff',12);done()}
  // bốn món trên băng: súp, nơtron, liti, triti
  for(let i=0;i<12;i++){const q=g0+.36+frac(tt*.06+i/12)*(TAU-.72),p=V(q),k=i%4,h=dung?0:8*abs(sin(T*6+i));if(k===0){plasma(p[0],p[1]-h,44,{c:HONG})}else if(k===1)hat(p[0],p[1]-h,40,'n',{smile:.7,look:[.4,0],mood:dung?.9:0});else if(k===2){at(p[0],p[1]-h,.1*sin(T*3+i));box(-42,-42,84,84,'#ffd0dc',14);box(-42,20,84,22,'#e89ab4',10);done()}else nhan(p[0],p[1]-h,32,'T',{smile:dung?-.4:.9,mood:dung?.9:.2})}
  // giữa vòng: nồi vòng; phần dư vào hũ nhỏ
  glow(960,500,300,'#ff5fa0',.45);tokamak(960,470,.5,{plas:dung?.45:1});if(l>0){hu(1390,640,.42*outBack(l),.35);arrow(1520,600,1450,600,'#8c3a1a',12,l)}
  // đầu bếp nằm vắt thế mắt xích thiếu
  if(nb>-.3){const u=outBack(clamp((nb-.6)/.5));shock(960,890,nb,{r:260,c:'#ffffff',dur:.5});for(const d of[-1,1])for(let i=0;i<3;i++)line(960+d*(160+10*i),830+i*40,960+d*(196+16*i),820+i*46,TOM,9);if(u>0){at(960,lerp(1400,1120,u));bep(0,0,.92,{soot:.6,look:[.5*sin(T*3),-.7],mood:1,smile:-.5,open:.6,lh:[-170+4*sin(T*40),-190],rh:[170+4*sin(T*40),-190],bl:1,br:-1,bong:false});done()}if(u<1)text(960,890,'?',130,{c:'#fff2d8',w:900,qa:false})}
  done();vignette(.18,'#7a2a10')},
'mat-trai'(s){const b=s.on('They batter',.6,.15),r=s.on('make them radioactive',1.0,.3),t=s.on('though mostly',.9,.15,inOut);bg('#2a1040','#6a2060');camera(lerp(960,1180,t),540,lerp(1.02,1.12,t)+shake(4*b*(1-t))[0]*.001);glow(-100,540,1000,'#ff5fa0',.7);
  // vách gạch thép, càng bị nện càng sáng xanh
  const X=1180;box(X,-60,900,1300,'#3a4478');for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=X+j*190+(i%2)*50,y=i*150-40,h=clamp(r*1.6-j*.35-rand(i*4+j)*.3)*(1-.55*t*(j<3?1:.6));box(x+6,y+6,178,138,mix('#8b98c8','#3ef08a',h),12);box(x+6,y+6,178,30,mix('#c8d2ee','#d0ffe0',h),12);if(b>0&&j===0){path(`M${x+20} ${y+70}l40-24l18 30l44-14l22 30`,'#2a1a4a',7)}if(h>.2)glow(x+95,y+75,130,'#4aff9a',.35*h*(.7+.3*sin(T*5+i+j)))}
  // khách nơtron ùa vào ném thân vào vách
  for(let i=0;i<13;i++){const u=frac(T*(.62+.3*rand(i))+rand(i+4)),v=u<.6?u/.6:1-(u-.6)/.4,row=60+i*78,x=lerp(-80,X-60,u<.6?inCubic(v)*.4+v*.6:v*.9+.1),y=row-(u>.6?160*sin((u-.6)/.4*PI):0);g.save();fade(1-t*.65);if(u<.6)line(x-120,y,x-60,y,'#ffe9c0',12);hat(x,y,58,'n',{look:[1,0],mood:-1,smile:.9,open:.7,rot:u<.6?.1:u*9});if(u>.58&&u<.72)spark(X,y,110*(1-(u-.58)/.14),'#ffffff',i);g.restore()}
  // cánh tay rô bốt thay viên gạch
  if(t>0){const q=frac((s.hit('though mostly'))/2.6),e=q<.5?smooth(q*2):1-smooth(q*2-1),hx=lerp(560,X+20,e),hy=485;const p0=[430,1120];line(p0[0]-200,1080,p0[0]+200,1080,'#ffb23e',60);const mx=lerp(420,760,e),my=300;line(p0[0],p0[1]-60,mx,my,'#ffb23e',64);line(p0[0]+10,p0[1]-60,mx+10,my,'#e0801a',20);line(mx,my,hx-40,hy,'#ffb23e',50);for(const p of[[p0[0],p0[1]-60],[mx,my]]){dot(p[0],p[1],52,'#4a3a6a');dot(p[0],p[1],24,'#ffe0a0')}for(const d of[-1,1])line(hx-44,hy,hx+18,hy+d*66,'#4a3a6a',26);const cu=q>.5;box(hx-10+(cu?-60:0),hy-60,140,120,cu?'#6affa8':'#c8d2ee',12);if(cu)glow(hx,hy,170,'#4aff9a',.6);
    // thùng cất chờ nguội dần
    box(150,820,330,260,'#5a4a8a',18);box(130,800,370,50,'#8a78c0',12);for(let i=0;i<3;i++)box(180+i*96,770-10*(i%2),80,60,mix('#6affa8','#8b98c8',clamp(s.hit('though mostly')*.22+i*.25-.1)),10)}
  done();vignette(.32)},
'an-toan'(s){const v=s.on('That part',.4,.0),w=s.on('But the fire',.6,.15,inOut),k=s.hit('when the pot fails')-.1,c=s.on('the soup goes cold',.5,-.1),g1=s.on('about a gram',.5,.1);
  bg('#143a5a','#2a6a8a','#7ab8b0');const z=s.on('about a gram',.9,.2,inOut)*(1-s.on('when the pot',.7,.3,inOut));camera(lerp(lerp(lerp(620,900,w),960,c),1560,z),lerp(lerp(500,560,w),450,z),lerp(lerp(1.4,1.03,w),2.3,z)+.03*s.p);for(let i=0;i<8;i++){box(i*260-40,90,190,250,'#0f2f4a',10);for(let q=0;q<4;q++)dot(i*260+(q%2)*80+15,150+floor(q/2)*90,20,(q+i+L0(T*2,4))%4?'#1f4a6a':'#8affc8')}box(-200,860,2400,400,'#1a3a4a');box(-200,850,2400,14,'#8ad0c8');
  const tat=k>0?clamp((k-.55)/.45):0;tokamak(1220,690,.98,{plas:1-tat});if(tat>0){for(let i=0;i<9;i++){const a=i/9*TAU,u=frac(T*.4+i/9);g.save();fade(tat*.8*sin(u*PI));dot(1220+cos(a)*400+20*sin(u*7),690+sin(a)*130-u*260,22+40*u,'#c8dfe8');g.restore()}}
  // một gam nhiên liệu trên cân tiểu ly
  if(g1>0&&w>0){at(1640,470,0,g1);box(-130,40,260,34,DONG,10);box(-90,74,180,60,DONG2,10);oval(0,30,110,16,'#fff');glow(0,-10,90,'#ffd23a',.8);spark(0,-6,30+5*sin(T*9),'#fff',T);dot(0,-6,8,TOM);done();tag(1640,350,'~1 g',{p:g1*(1-clamp((k-.1)/.2)),size:84,b:'#0f4a6a',r:0})}
  // đầu bếp cẩn thận: đồ bảo hộ, tay cầm máy đo; rồi vấp dây
  const nga=k>-.25&&k<1.2?bump(clamp((k+.25)/1.4),0,.35,.6,1):0;capDien([[60,985],[400,960],[600,1010],[860,960],[980,880]],30,{c:'#c0402a',sang:k<.4?.9:0});bep(440+90*nga,1030,1.45,{bac:true,gang:'#aab6da',kinh:w<.5?1:0,soot:.5,look:k>.9?[.1,.1]:[.8,-.05],smile:k>1?.3:.1,open:nga*.9,mood:nga>.3?1:.4,lean:.55*nga,lh:k>1.1?[-150,-210]:nga>.2?[-160,-240]:[-90,-70],rh:k>1.1?[150,-210]:nga>.2?[180,-230]:[146,-176],bl:k>1.1?1:undefined,br:1,cam:()=>{if(w<1&&k<0){box(-50,-60,110,140,'#ffd23a',14);box(-34,-44,78,54,'#143a2a',8);g.beginPath();for(let q=0;q<8;q++)g.lineTo(-28+q*9,-18+14*sin(q*1.7+T*20));pen('#5affa0',5);dot(6,46,16,floor(T*6)%2?TOM:'#8c1a2c')}}});
  if(w<.6){g.save();fade(1-w/.6);for(let i=0;i<3;i++){at(900+i*150,820,.05*i);box(-60,-120,120,120,'#6affa8',12);box(-60,-120,120,30,'#d0ffe0',12);glow(0,-60,130,'#4aff9a',.4+.2*sin(T*5+i));done()}box(820,820,460,50,'#5a4a8a',10);g.restore()}
  for(let i=0;i<5;i++){const u=clamp((k-.05*i)/.9);if(k>0){at(700+i*60,lerp(700,1000,u*u)-120*sin(u*PI),u*5+i,.8);if(i%2)box(-30,-50,60,100,'#c8d2ee',8);else dot(0,0,34,DONG);done()}}
  done();dim(.26*c);vignette(.28)}
});

// ==== src/70-ket.js
// ===== HÔM NAY VÀ KẾT (66–71)
KZ.enter({'dong-bep':{type:'zoom',x:960,y:540,len:.5},'hua':{type:'wipe',dir:'right',len:.5},'nghi-ngo':{type:'cut'},'cau-hoi-moi':{type:'push',dir:'up',len:.55},'nhin-lai':{type:'iris',x:960,y:540,len:.6},'ket':{type:'fade',len:.8}});
// đúng 174 gian bếp tổ ong
const TOONG=(()=>{const a=[];for(let c=-13;c<=13;c++)for(let r=-8;r<=8;r++)a.push([c*105,(r+(abs(c)%2?.5:0))*121.2]);const d=p=>max(abs(p[0])/960,abs(p[1])/540);return a.sort((p,q)=>d(p)-d(q)).slice(0,174)})();
// bảy kiểu máy vẽ gọn trong vòng tròn bán kính 40. ve = chỉ vẽ nét (máy còn trên giấy)
function mayNho(k,o={}){const {ve=false,c='#ff5fa0',sang=1}=o,M=(x,w=4)=>ve?pen('#cfe4ff',3):0,A=ve?'#0000':'#dfe6fa',B=ve?'#0000':'#8fa2d0',O=ve?'#0000':'#ffb23e',C=ve?'#0000':c;if(!ve&&sang)glow(0,0,58,c,.7);k=k%7;
  if(k===0){g.beginPath();g.ellipse(0,4,34,15,0,0,TAU);pen(ve?'#cfe4ff':c,ve?3:13);if(!ve){g.beginPath();g.ellipse(0,3,34,15,0,0,TAU);pen('#ffe0f2',4)}for(let i=0;i<6;i++){const q=i*TAU/6+.3;g.beginPath();g.ellipse(cos(q)*34,4+sin(q)*15,6,13,0,0,TAU);pen(ve?'#cfe4ff':'#f0932c',ve?2:4)}}
  else if(k===1){dot(0,0,32,B);dot(0,0,27,ve?'#0000':'#2a1a5a');oval(-13,0,10,21,C);oval(13,0,10,21,C);box(-5,-32,10,64,A,2);ring(0,0,31,ve?'#cfe4ff':'#dfe6fa',ve?3:5)}
  else if(k===2){for(const[w,q]of ve?[[3,'#cfe4ff']]:[[16,'#3ac0c8'],[8,c],[3,'#ffffff']]){g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=30+5*sin(a*5+1);g.lineTo(cos(a)*r,sin(a)*r*.72+4*sin(a*3))}g.closePath();pen(q,w)}}
  else if(k===3){for(let i=0;i<10;i++){const a=i*TAU/10;line(cos(a)*38,sin(a)*38,cos(a)*14,sin(a)*14,ve?'#cfe4ff':'#5af0ff',ve?2:4)}dot(0,0,11,ve?'#0000':'#fff3a0');ring(0,0,11,ve?'#cfe4ff':'#ffb23e',3)}
  else if(k===4){box(-38,-12,76,24,B,12);box(-30,-6,60,12,C,6);for(let i=0;i<4;i++)box(-28+i*17,-18,6,36,O,2);if(ve){g.beginPath();g.roundRect(-38,-12,76,24,12);pen('#cfe4ff',3)}}
  else if(k===5){poly([[-36,-24],[-8,-5],[-8,5],[-36,24]],ve?'#cfe4ff':'#8fa2d0',ve?3:0);poly([[36,-24],[8,-5],[8,5],[36,24]],ve?'#cfe4ff':'#dfe6fa',ve?3:0);dot(0,0,9,ve?'#0000':'#fff3a0');ring(0,0,9,ve?'#cfe4ff':c,3)}
  else{box(-26,-34,52,66,B,14);dot(0,0,18,ve?'#0000':'#2a1a5a');dot(0,0,13,C);dot(-3,-3,6,A);if(ve){g.beginPath();g.roundRect(-26,-34,52,66,14);pen('#cfe4ff',3);ring(0,0,16,'#cfe4ff',3)}}}
// vé hẹn
function veHen(x,y,s,r=0,c='#fff2d8'){at(x,y,r,s);box(-62,-38,124,76,c,8);dot(-62,0,11,'#12403f');dot(62,0,11,'#12403f');box(-48,-26,96,52,'#ffd23a',6);tiaDien(0,0,.36,{c:TOM});done()}
KZ.film({
'dong-bep'(s){const z=smooth((s.t-.25)/max(2,s.at('one hundred and seventy-four')+.5)),k=6.4*pow(.92/6.4,z),n=s.hit('one hundred and seventy-four'),h=[s.on('are running',.25,.15),s.on('being built',.25,.15),s.on('or planned',.25,.15)];bg('#140c48','#3a1a7a');camera(960,540+20*(1-z),k*(1+.05*smooth((s.t-4)/5)),.05*(1-z));
  const hex=(x,y,r,c)=>{g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+cos(i*PI/3)*r,y+sin(i*PI/3)*r);g.closePath();fill(c)};
  TOONG.forEach(([u,v],i)=>{const x=960+u,y=540+v;if(k>1.3&&(abs(u)*k>1140||abs(v)*k>760))return;const st=i===0?0:rand(i+3)<.5?0:rand(i*2+9)<.45?1:2,dem=h[st]*(1-(st<2?h[st+1]:0)),C=[['#7a2a8a','#b8407a','#a83a5a','#5a3ab0','#2a7a8a','#c0602a'][i%6],'#e0a04a','#2456c0'][st];hex(x,y,70,'#0d0838');hex(x,y,64+4*dem*(.5+.5*sin(T*6+i)),mix(C,'#ffffff',.22*dem));
    g.save();g.beginPath();for(let q=0;q<6;q++)g.lineTo(x+cos(q*PI/3)*63,y+sin(q*PI/3)*63);g.closePath();g.clip();
    if(st===2)for(let q=-3;q<4;q++){line(x+q*20,y-70,x+q*20,y+70,'#3f74e0',1.5);line(x-70,y+q*20,x+70,y+q*20,'#3f74e0',1.5)}else{box(x-70,y+34,140,40,st?'#8a5a2a':'#2a1048');box(x-70,y+33,140,4,'#ffd98a');}
    if(i===0){box(x-70,y-70,140,104,'#5a2a8a');for(let q=0;q<5;q++)box(x-62+q*28,y-56,20,26,'#7a3ab0',3);tokamak(x+17,y+20,.066,{});bep(x-36,y+50,.13,{soot:.6,look:[.7,0],smile:1,open:.6,rh:[150,-190+20*sin(T*8)],bong:false})}
    else{at(x,y-4,st===0?.06*sin(T*2+i):0,.92);if(st===1){clip(()=>g.rect(-60,-2+10*sin(i),120,60),()=>mayNho(i*3+floor(i/7),{sang:0,c:'#b8a0c8'}));mayNho(i*3+floor(i/7),{ve:true});line(34,40,34,-46,'#5a2a10',5);line(-20,-46,42,-46,'#5a2a10',5);line(-8,-46,-8,-30+6*sin(T*2+i),'#5a2a10',3)}else mayNho(i*3+floor(i/7),{ve:st===2,c:['#ff5fa0','#ffb52a','#a06aff','#ff7a55'][i%4],sang:1});done();
      if(st<2){const X=x+(i%2?34:-34),Y=y+40;dot(X,Y-6,8,['#ffb27d','#b9694c','#ffd0a1','#8b5148'][i%4]);box(X-9,Y-22,18,12,KEM,4);path(`M${X-12} ${Y+16}q0-14 12-14q12 0 12 14z`,KEM)}}
    g.restore();const toi=max(0,...h)*(dem>.5?0:.62);if(toi>.02){g.save();fade(toi);hex(x,y,68,'#0d0838');g.restore()}});
  done();if(n>0){tag(1480,880,'174',{p:clamp(n/.4),size:210,b:TOM,r:-.04,pad:40})}vignette(.35,'#0a0430')},
'hua'(s){const kh=s.on('very strong',.6,.1),v7=s.on('twenty twenty-seven',.45,.15)*(1-s.on('Others promise',.25,.6)),q=s.on('Others promise',.7,.3,inOut),qt=s.hit('Others promise');
  if(q<1){bg('#0f8a8a','#2ac0b0','#ffe08a');const z=smooth((s.t-.3)/3);camera(lerp(1040,960,z),lerp(700,540,z),lerp(1.7,1.0,z)+.02*s.p);rays(960,620,{n:20,c:'#ffffff',a:.16});g.save();fade(.32);mayIter(1500,960,1.15,{sang:.2});g.restore();box(-300,900,2600,400,'#0a4a5a');box(-300,890,2600,16,'#ffe08a');for(let i=0;i<16;i++)poly([[i*160-200,906],[i*160-120,906],[i*160-190,1100],[i*160-270,1100]],'#0d5a68');
    // máy bé tí nâng tạ nam châm khổng lồ
    const n0=5*sin(T*38)*kh,by=lerp(752,300,kh)+n0,X=1000;oval(X,900,300,30,'#063a44');for(const d of[-1,1]){limb(X+d*150,730,X+d*215,by,170,170,d,'#ff7a2a',50);dot(X+d*215,by,34,'#ffb23e')}
    line(X-440,by,X+440,by,'#dfe6fa',26);line(X-440,by-6,X+440,by-6,'#ffffff',6);for(const d of[-1,1]){box(X+d*400-(d<0?90:0),by-150,90,300,'#c0302a',22);box(X+d*400-(d<0?90:0),by-150,90,80,'#dfe6fa',18);box(X+d*500-(d<0?56:0),by-110,56,220,'#8c1a2c',16);for(let i=0;i<3;i++){g.beginPath();g.ellipse(X+d*478,by,90+i*34,190+i*40,0,d<0?PI*.62:-PI*.38,d<0?PI*1.38:PI*.38);g.save();fade(kh*(.5-.12*i)*(.6+.4*sin(T*9-i)));pen('#fff',9);g.restore()}}
    tokamak(X,790,.58,{plas:.5+.5*kh});eyes(X,745,18,{gap:2.6,look:kh>.3?[0,-.6]:[-.2,.2],mood:kh>.2?-.8:.2});mouth(X,790,40,{smile:.6,open:kh>.2?.6:0,c:'#2c1470'});if(kh>.2)for(let i=0;i<4;i++){const u=frac(T*1.3+i/4);g.save();fade(1-u);oval(X+(i%2?1:-1)*(90+120*u),690-40*sin(u*PI),8,13,'#d8fbff');g.restore()}
    folk(3,330,1000,1.65,{look:[.9,-.4],smile:1,open:.7,lh:[-60,-170-20*abs(sin(T*7))],rh:[70,-170-20*abs(sin(T*7))],c:{top:KEM,leg:CHAM},hat:()=>muTre()});
    if(v7>.4){at(1610,700+10*sin(T*3),.06,outBack(v7));box(-190,-110,380,220,'#fff2d8',18);dot(-190,0,28,'#1d9c98');dot(190,0,28,'#1d9c98');box(-150,-82,300,164,TOM,12);text(0,8,'2027',112,{c:'#fff',w:900});done()}done()}
  if(q>0){g.save();g.beginPath();g.rect(1960*(1-q),-40,2100,1200);g.clip();bg('#3a1a6a','#7a3a9a','#ff9a6a');const X=lerp(560,2230,smooth((qt+.1)/4.9));camera(X,lerp(500,545,s.p),lerp(1.32,1.02,smooth(qt/4.4)));
    for(let i=0;i<14;i++){box(i*290-400,40,190,560,'#2c1456',90);box(i*290-380,64,150,536,i%2?'#ff9a6a':'#ffc07a',74);dot(i*290-305,250,52,'#fff2d8')}for(let i=0;i<14;i++){const cx=i*290-305;line(cx,250,cx+34*cos(T*(.9+i*.13)),250+34*sin(T*(.9+i*.13)),'#2c1456',7);line(cx,250,cx+22*cos(T*.2+i),250+22*sin(T*.2+i),'#2c1456',9)}
    box(-800,880,5000,400,'#2a1048');box(-800,870,5000,16,'#ffd98a');for(let i=0;i<30;i++)oval(i*150-500,960,50,12,'#3a1a62');for(let i=0;i<9;i++){const x=i*330-90;line(x,1040,x,880,DONG,16);dot(x,872,20,DONG);curve(x,890,x+165,980,x+330,890,'#c0302a',18)}
    const cc=['#ffb23e','#ff7a55','#36b8b0','#5a9af0','#d8488f','#8fd070','#a06aff'];for(let i=0;i<7;i++){const x=150+i*330,y=980+8*(i%2),nh=clamp((sin(T*2.2-i*.9)-.2)*2);folk(i+1,x,y-10*nh,1.35,{look:[.8,i%3?-.1:-.5],smile:.9,open:.3+.4*nh,lh:[-26,-200],rh:[40,-200],c:{top:KEM,leg:['#25407f','#4a2670','#2a6a5a'][i%3]},hat:()=>muTre(i%2?KEM:'#ffffff')});at(x+8,y-430-16*nh,.06*sin(T*3+i),2.5);box(-46,36,92,9,'#5a2a10',4);mayNho([2,5,1,4,6,3,0][i],{c:cc[i]});done();veHen(x+104,y-190-40*nh,.72,.15*sin(T*4+i))}
    // cuối hàng: giám khảo gõ bàn
    const go=max(0,sin(T*7))*12;denGK(2790,850,1.0,{dir:1,look:[-.8,.1],lid:.45,mood:-.6,smile:-.3,lh:[-172,-22-go],rh:[150,-20]});banGK(2790,850,.95,{});tag(2200,190,'2030s',{p:s.on('early twenty thirties',.45,-.2),size:120,b:TOM});done();g.restore()}
  vignette(.24)},
'nghi-ngo'(s){const d=s.hit('has said'),t=smooth((s.t-.2)/1.5),dan=d>.25;bg('#1a1c48','#2a2a62');const fx=lerp(1540,1010,t);camera(lerp(1080,940,s.p),540,1.03+.07*s.p,-.02);
  for(let i=-1;i<12;i++)for(let j=0;j<9;j++)box(i*190+(j%2)*95,j*130-20,182,122,(i+j)%3?'#24265c':'#2a2d68',5);
  // tường thư hẹn cũ, thư nào cũng vẽ mặt trời
  const thu=(x,y,r,c,moi,i)=>{at(x,y,r);box(-88,-112,184,232,'#0000003a',4);box(-92,-118,184,232,c,5);if(!moi){path('M92 114L58 114Q88 104 92 78Z',dark(c,.35));path('M-92-118H-60L-92-84Z',dark(c,.2))}for(let k=0;k<12;k++)line(cos(k*TAU/12)*34,-46+sin(k*TAU/12)*34,cos(k*TAU/12)*50,-46+sin(k*TAU/12)*50,moi?TOM:'#a8743a',5);dot(0,-46,28,moi?'#ffb52a':'#c08a48');for(let k=0;k<3;k++)box(-58,26+k*22,116-(k===2?46:0),8,moi?CHAM:'#a88a62',4);box(-28,-130,56,24,i%2?'#e8d8a888':'#ff8a6a88',2);done()};
  for(let i=0;i<27;i++){const c=i%9,r=floor(i/9);if(c===4&&r===1)continue;thu(80+c*222+20*(r%2),190+r*285+14*sin(i*2),.09*sin(i*3.1)+.02*sin(T*1.4+i)*(i%5===0?1:0),['#e0c288','#d2ae72','#e8d2a0','#c89c60'][i%4],false,i)}
  // đèn pin rọi, đầu bếp nhón chân dán tờ mới
  g.save();const tx=lerp(fx-120,968,t),ty=475;g.beginPath();g.rect(-400,-400,2900,2000);g.arc(tx,ty,390,0,TAU,true);g.fillStyle='#070822b8';g.fill();g.restore();glow(tx,ty,420,'#ffe9a0',.28);
  if(dan)thu(988,475,.05,'#fffaf0',true,1);bep(fx+250,1130,1.65,{dir:-1,soot:.6,look:dan?[-.9+1.1*smooth((d-.5)/.4),-.1]:[.7,-.3],smile:dan?.9:.2,open:0,mood:.8,shut:undefined,di:t<1?fx*1:null,rh:[lerp(150,188,t),lerp(-150,-250,t)],br:1,lh:[-110,-60],bong:false,cam:()=>{if(!dan){at(20,-20,-.1,-1,1);box(-60,-80,120,152,'#fffaf0',5);dot(0,-30,20,'#ffb52a');done()}}});if(dan)shock(968,475,d-.25,{r:260,c:'#fff',dur:.4,w:18});done();vignette(.4,'#04041c')},
'cau-hoi-moi'(s){const deo=s.on('judge\'s question',1.3,.5,inOut),m=s.on('counted at the plate',.6,.25,inOut),w=s.on('counted at the wall',.6,.25,inOut),wt=s.hit('counted at the wall');
  // lễ trao giải; that=true thì thấy cáp sau lưng mọi chiếc cúp
  const noi0=s.on('When somebody',2.6,.2),nc=s.hit('When somebody'),X0=-900*smooth(noi0)-60*s.p;const canh=that=>{bg(that?'#101a58':'#ff8ab0',that?'#2a3a8a':'#ffc88a');for(let i=0;i<9;i++)box(i*240-60+X0*.3,-60,120,1000,that?'#16206a':'#ff9cbc');box(-200,850,2400,400,that?'#0c1040':'#c04a7a');box(-200,840,2400,16,that?'#5a68c0':'#ffe9b0');
    for(let i=0;i<7;i++){const x=260+i*470+X0,h=[210,310,250,360][i%4],y=850-h;if(that){capDien([[x+60,y-90],[x+190,y-20],[x+170,y+h*.6],[x+90,y+h],[x+190,1010],[x+420,1040],[x+800,1060],[2300,1060]],54,{c:'#e85a3a',sang:1});}
      box(x-130,y,260,h+4,that?'#3a4aa0':KEM,10);box(x-150,y-16,300,34,that?'#6a7ad8':DONG,8);for(let k=0;k<3;k++)spark(x-60+k*60,y+h/2,20,that?'#6a7ad8':'#ffd23a',0);
      path(`M${x-90} ${y-240}H${x+90}C${x+90} ${y-120} ${x+40} ${y-90} ${x+18} ${y-80}V${y-46}H${x+54}V${y-14}H${x-54}V${y-46}H${x-18}V${y-80}C${x-40} ${y-90} ${x-90} ${y-120} ${x-90} ${y-240}Z`,that?'#8a9ae0':'#ffb52a');for(const d of[-1,1]){g.beginPath();g.arc(x+d*96,y-190,34,d>0?-1.6:1.5,d>0?1.6:4.7);pen(that?'#8a9ae0':'#f0932c',14)}at(x,y-300,0,1.5);mayNho([0,3,2,6,4,1,5][i],{c:that?'#7a8ad0':'#ff5fa0',sang:that?0:1});done();if(!that)for(let k=0;k<3;k++)spark(x-110+k*110,y-300+40*(k%2),26*(.5+.5*sin(T*5+i+k)),'#fff',T)}
    // người khoe thành tích, không biết sợi cáp sau lưng mình lộ ra trong tròng kính
    if(nc>-.4){const x=lerp(2300,1500,smooth((nc+.4)/1.6)),y=1010;if(that)capDien([[x+40,y-120],[x+190,y-60],[x+170,y+20],[x+500,1060],[2500,1060]],46,{c:'#e85a3a',sang:1});folk(1,x,y,2.1,{dir:-1,look:[.2,-.1],smile:1,open:talk(T,1),lh:[-50,-190-10*sin(T*5)],rh:[64,-190-10*sin(T*5)],c:{top:that?'#4a5ac0':'#7a3ad0',leg:that?'#1a2060':'#2a1a5a'},hold:()=>{at(0,-34,.1*sin(T*5),.5);path('M-90-120H90C90 0 40 30 18 40V74H54V106H-54V74H-18V40C-40 30-90 0-90-120Z',that?'#8a9ae0':'#ffd23a');done()}})}};
  const R=lerp(150,452,deo),cy=lerp(1500,540,deo),L=[lerp(740,478,deo),cy],P2=[lerp(1180,1442,deo),cy];
  canh(false);if(deo<1)phaoGiay(50,s.t+2,{});if(deo>.75)dim((deo-.75)*2.2,'#2a1a4a');
  const kinh=(C,f)=>clip(()=>g.arc(C[0],C[1],R,0,TAU),f);
  if(deo>0){for(const C of[L,P2])kinh(C,()=>canh(true));
    // tròng trái: đếm ở cái đĩa. tròng phải: đếm ở ổ điện
    if(m>0)kinh(L,()=>{g.save();fade(m);bg('#0f6a78','#2aa8a8');const x=478;glow(x,500,360,'#ffb52a',.6);for(let i=0;i<4;i++){const a=-2.6+i*.68;spark(x+cos(a)*210,500+sin(a)*190,64+14*sin(T*7+i),'#ffe14a',T+i)}oval(x,690,310,54,'#0a4a58');oval(x,670,300,54,'#c9d2f0');oval(x,662,300,50,'#ffffff');oval(x,660,210,30,'#dfe6fa');batSup(x,650,.95,{sang:1+.2*sin(T*8)});tiaDien(140,560,1.1,{c:'#5af0ff',r:.9});arrow(190,600,300,640,'#5af0ff',14);g.restore()});
    if(w>0)kinh(P2,()=>{g.save();fade(w);bg('#5a1448','#a8302a');const x=1442,rr=shake(3)[0];for(let i=0;i<3;i++)capDien([[1900,300+i*230],[1760,360+i*200],[1660,500+i*20],[1560,540]],76,{c:'#3a3f5e',sang:1});box(x-190+rr,330,330,420,'#fff2d8',34);box(x-150+rr,370,250,340,'#e8cfa0',26);for(const d of[-1,1])box(x-25+d*56-14+rr,440,28,110,'#2a1030',10);oval(x-25+rr,625,30,34,'#2a1030');for(let i=0;i<3;i++)tiaDien(x-290+rr+20*(i%2),360+i*180,1.1+.2*sin(T*9+i),{r:.2});
      at(x-25,820,0,1);dot(0,0,96,'#fff');ring(0,0,96,DONG2,12);line(0,0,70*cos(-2.6+min(2.1,max(0,wt)*1.7)+.05*sin(T*30)),70*sin(-2.6+min(2.1,max(0,wt)*1.7)+.05*sin(T*30)),TOM,12);dot(0,0,14,CHAM);done();g.restore()});
    // gọng vàng và găng trắng
    for(const C of[L,P2]){ring(C[0]+5,C[1]+7,R+14,'#7a3f10',42);ring(C[0],C[1],R+14,DONG,34);g.beginPath();g.arc(C[0],C[1],R+20,PI*1.05,PI*1.45);pen('#ffe9a0',10);g.save();fade(.35);g.beginPath();g.arc(C[0],C[1],R-40,PI*1.1,PI*1.35);pen('#ffffff',26);g.restore()}curve(L[0]+R*.98,cy-60,960,cy-130,P2[0]-R*.98,cy-60,'#7a3f10',44);curve(L[0]+R*.98,cy-66,960,cy-136,P2[0]-R*.98,cy-66,DONG,32);
    const tg=1-clamp((deo-.96)/.04)*smooth((s.hit("judge's question")-1.2)/.5);if(tg>0)for(const[C,d]of[[L,-1],[P2,1]]){const x=C[0]+d*(R+20),y=cy+90+(1-tg)*700;line(x+d*40,y+60,x+d*200,y+700,'#8f2369',150);line(x+d*20,y+30,x+d*80,y+260,KEM,120);for(let i=0;i<4;i++)line(x+d*30,y+30-i*4,x-d*34,y-50+i*38,KEM,38);dot(x+d*24,y+20,60,KEM)}
    // sáng vành bên đang được hỏi
    for(const[C,a]of[[L,m*(1-w)],[P2,w]])if(a>0)ring(C[0],C[1],R+14,alpha('#ffffff',.55*a*(.6+.4*sin(T*8))),14)}
  vignette(.22)},
'nhin-lai'(s){const td=max(1,s.at('Today')-.25),nay=s.on('Today',.6,.3,inOut),lo=s.hit('gives back'),bk=s.hit('for a blink');const M=[['#8a5a34','#a8703f','1958'],['#4a6a4a','#5d8258','1968'],['#8a4a2a','#c07038',''],['#2a5a7a','#357494','1997'],['#4a3a7a','#5f4c98',''],['#1a2a5a','#223674','2022']],q=clamp(s.t/td)*5.999*(1-0),i0=L0(q,6),u=frac(q);
  camera(960,540,lerp(1.18,1.0,smooth(s.t/2.5))+.1*nay,.12*(1-smooth(s.t/5)));
  const khan=i=>{const m=M[i];bg(m[0]);for(let a=-3;a<15;a++)for(let b=-3;b<10;b++)if((a+b)%2===0)box(a*150,b*150,150,150,m[1])};khan(i0);
  if(i0<5&&nay<=0){const c=smooth(clamp((u-.55)/.45));if(c>0){g.save();g.beginPath();g.moveTo(960,540);g.arc(960,540,1500,-PI/2,-PI/2+TAU*c);g.closePath();g.clip();khan(i0+1);g.restore();line(960,540,960+cos(-PI/2+TAU*c)*1500,540+sin(-PI/2+TAU*c)*1500,'#ffe9a0',10)}}
  if(nay>0){g.save();fade(nay);bg('#070a34');for(let i=0;i<40;i++)dot(rand(i)*W,rand(i+9)*H,4,'#3a5ad0');g.restore()}
  // đồ trên bàn: chiếc nĩa nằm yên chưa ai đụng
  at(1500,540,0,1);box(-70,-250,150,500,'#00000022',10);box(-78,-258,150,500,KEM,10);box(-78,-258,150,24,TOM,8);done();nia(1498,560,1.7,0);at(410,560,0,1);box(-16,-20,32,230,'#8b98c8',14);path('M-26-20C-40-220-10-260 22-250V-20Z','#dfe6fa');done();
  // đĩa
  dot(972,560,372,'#00000033');dot(960,540,364,'#cfd8f2');dot(960,536,358,'#ffffff');dot(960,540,262,'#e3e9f8');dot(960,546,252,'#f3f6fd');for(let i=0;i<24;i++)dot(960+cos(i*TAU/24)*312,540+sin(i*TAU/24)*312,9,i%2?TOM:DONG);
  // ánh sáng rọi vào (Hôm nay)
  if(nay>0){const p=smooth(bk+1);for(let i=0;i<16;i++){const a=i/16*TAU+.1,x=960+cos(a)*1300,y=540+sin(a)*1300;line(lerp(x,960+cos(a)*30,nay),lerp(y,540+sin(a)*30,nay),x,y,alpha('#3ce0ff',.75*(1-smooth((lo-.2)/.8))),20);line(lerp(x,960+cos(a)*30,nay),lerp(y,540+sin(a)*30,nay),x,y,alpha('#ffffff',.8*(1-smooth((lo-.2)/.8))),6)}}
  const nh=q/6,r=nay>0?lerp(46,70,nay):8+34*pow(nh,1.6);
  // một phần rọi vào, bốn phần trả ra, rồi nguội lại
  const no=clamp((lo+.1)/.45),het=smooth((lo-1.5)/.9);if(lo>-.1){const k=outCubic(no)*(1-.72*het);glow(960,540,1100*k,'#ffd23a',.95*(1-.5*het));burst(960,540,lo+.1,{n:40,r:760,size:26});shock(960,540,lo+.1,{r:1100,dur:.9});for(let i=0;i<4;i++){at(960,540,i*PI/2+PI/4+.12*sin(T));path(`M0 0C${150*k} ${-150*k} ${340*k} ${-120*k} ${430*k} 0C${340*k} ${120*k} ${150*k} ${150*k} 0 0Z`,'#ff8a1f');path(`M0 0C${130*k} ${-100*k} ${270*k} ${-80*k} ${350*k} 0C${270*k} ${80*k} ${130*k} ${100*k} 0 0Z`,'#ffd23a');done()}}
  plasma(960,540,r*(1+1.1*no*(1-het)),{c:VANG,tua:nay>0?9:6,sp:1.5});if(nay<=0&&i0<2)glow(960,540,60,'#fff3a0',.8);
  done();const Y=M[i0][2];if(nay<.4)tag(960,1000,Y||M[max(0,i0-1)][2],{p:1-nay*2.5,size:68,b:CHAM,r:0});tag(330,190,'×4',{p:s.on('four times',.4,.1),size:150,b:TOM});vignette(.3)},
'ket'(s){const a=s.on('The judge is still dark',.8,.35,inOut),b=s.on('And tonight',.8,.3,inOut),dat=s.at('new pot')+.35,th=s.t-dat,at0=s.hit('And tonight'),nh=s.on('picked up',.95,.1,inOut),tia=s.hit('a fork');
  // 1. nồi mới đặt lên miếng vá, đúng chỗ thủng ngày trước
  if(a<1){at(-1920*a,0);bg('#12123f','#2c2468');camera(lerp(1080,960,smooth(s.t/2.6)),lerp(610,540,smooth(s.t/2.6)),lerp(1.42,1.06,smooth(s.t/2.6)));vom({k:1.05,y:700,sang:.15});g.save();fade(.62);bg('#0d0d36');g.restore();gian(64);denRoi(1080,90,0,{w:330,h:900,a:.42});for(const y of[470,560])for(let i=0;i<16;i++){box(i*128-40,y,96,70,'#1b1a52',18);box(i*128-34,y+4,84,16,'#2c2a70',8)}
    const y=th<0?lerp(430,690,inOut(clamp(1+th/.9))):690,sq=th>0&&th<.3?sin(th/.3*PI)*.05:0;bep(715,1190,2.0,{soot:.75,look:[.9,th<0?.1:.4],smile:.8,mood:.4,bong:false,lh:th<.5?[-96,-70]:[-90,-240],rh:th<.5?[86,(y-1190)/2.0+22]:[120,-262],trTruoc:false});
    if(th>.06)puff(1080,700,th,{r:270,n:14,c:'#6a70b8',rise:50});for(const x of[150,1790]){box(x-26,760,52,430,'#4a55a0');box(x+4,760,22,430,'#343f84')}box(60,700,1800,62,'#a8b2dc',14);box(60,734,1800,28,'#7480c0',10);box(60,700,1800,10,'#dfe6fa',5);box(930,690,300,76,'#a8703f',6);box(930,690,300,16,'#d9985a',6);for(let i=0;i<4;i++)line(950,716+i*12,1210,712+i*12,'#8a5a30',3);for(const x of[948,1212])for(const yy of[704,752])dot(x,yy,8,'#dfe6fa');
    at(1080,y,0,1.05+sq,1.05-sq);noi(0,0,1,{c:'#2ab0a0',sup:0,smile:.9,mood:.5,look:[-.4,-.2],open:0});spark(-96,-180,30*(.6+.4*sin(T*4)),'#ffffff',0);done();for(let i=0;i<16;i++){at(120+rand(i)*1700,696-3*(i%2),rand(i+3)*3);box(-9,-5,18,10,[TOM,DONG,'#5fd8ff',KEM][i%4],3);done()}done();done()}
  // 2. trường quay vắng, nhìn từ hàng ghế cuối
  if(a>0&&b<1){at(1920*(1-a),-1080*b);clip(()=>g.rect(-2,0,1924,1080),()=>{const z=smooth((s.t-s.at('The judge is still dark')+.3)/3.4);bg('#0c0c34','#1c1a52');camera(lerp(1000,1290,z),lerp(560,600,z),lerp(1.0,1.55,z));for(let i=0;i<9;i++)box(i*260-160,-200,130,900,'#12123f');gian(30);denRoi(1340,60,.02,{w:270,h:860,a:.34,c:'#bcd0ff'});oval(960,850,1300,210,'#17164a');oval(1330,850,420,70,'#2c3480');oval(1330,846,340,52,'#3a45a0');
    denGK(1330,800,.74,{look:[-.25,.15],lid:.45,mood:-.5,smile:-.2,shut:at0>-1.6&&at0<-1.42?1:undefined});vienGK(1330,800,.74,.9);banGK(1330,800,.72,{});
    // cái nồi mới còn trên bàn dài, chổi quét pháo giấy
    box(230,700,520,26,'#7480c0',8);for(const x of[260,700])box(x,720,22,150,'#4a55a0');noi(560,700,.42,{c:'#2ab0a0',sup:0,smile:.8,mood:.4});const m=sin(T*3);bep(820+18*m,905,.66,{dir:-1,soot:.7,look:[.5,.5],smile:.2,mood:.6,lean:.08,lh:[60,-120],rh:[120+30*m,-190],trTruoc:true,cam:()=>{at(0,0,-.3-.15*m);line(0,-120,0,270,'#c8a070',13);for(let i=0;i<9;i++)line(-24+i*6,265,-54+i*13,340,'#e8ecf8',11);done()}});for(let i=0;i<34;i++){at(330+rand(i)*330+10*m*rand(i+2),900+rand(i+4)*50,rand(i+3)*3);box(-9,-5,18,10,[TOM,DONG,'#5fd8ff',KEM,'#d8488f'][i%5],3);done()}
    for(let r=0;r<2;r++)for(let i=0;i<14;i++){const x=i*170-160+r*80,y=960+r*110;box(x,y,132,240,r?'#07071f':'#0e0e38',34);box(x+12,y+6,108,12,r?'#1c1c50':'#2a2c70',6)}done();vignette(.42,'#04041c')});done()}
  // 3. chiếc nĩa: đeo găng, nhấc lên, một tia lửa tí tẹo nhảy qua hai răng
  if(b>0){at(0,1080*(1-b));g.beginPath();g.rect(0,-2,1920,1084);g.clip();bg('#0e0e3a','#251c5c');const z=smooth((at0-.7)/2.6),X=820,Y=1010,S=1.55,ph=clamp((at0-.1)/.75),fl=tia>.25?clamp((tia-.25)/.2)*(.55+.45*abs(sin(T*21)*sin(T*7.7))):0;
    const hx=lerp(lerp(196,246,ph),226,nh),hy=lerp(lerp(-120,-34,smooth(ph)),-262,nh),fk=[X+hx*S,Y+hy*S];camera(lerp(1190,960,z),lerp(900,540,z),lerp(2.35,1.0,z)*(1+.05*smooth((at0-3)/3)));
    for(let i=0;i<9;i++)box(i*260-160,-200,130,1300,'#141442');for(let i=0;i<5;i++){glow(200+i*400,120,120,'#5a68c0',.25)}denRoi(X+30,-60,0,{w:420,h:1200,a:.3,c:'#bcd0ff'});box(1420,760,700,20,'#4a55a0');noi(1650,760,.62,{c:'#2ab0a0',sup:0,smile:.7,mood:.4,look:[-.6,0]});g.save();fade(.35);box(1400,400,600,420,'#141442');g.restore();
    if(fl>0)glow(fk[0]+20,fk[1]-190,420,'#5ad8ff',.4*fl);
    denGK(X,Y,S,{look:[lerp(.75,.85,z),lerp(.8,.05,nh)],lid:lerp(.42,.12,clamp(tia*1.4)),mood:lerp(-.5,.35,clamp(tia*1.4)),smile:lerp(-.3,.18,clamp((tia-.3)*1.5)),nghieng:.07*nh,lh:[-168,-22],rh:[hx,hy],br:nh>.45?-1:1,shut:tia>.05&&tia<.2?1:undefined});vienGK(X,Y,S,.75,'#9db8ff',{than:false,nghieng:.07*nh});
    // tia lửa soi vào mặt kính
    if(fl>0)for(const d of[-1,1]){const k=[X+(d*41+.07*nh*220)*S,Y+(-232-216)*S];g.save();fade(fl);spark(k[0]+14*S,k[1]-14*S,17*S,'#bff6ff',0);g.restore()}
    at(X,Y,0,S);path('M-430 10H430L392 400H-392Z',TOM2);box(-452,-16,904,42,KEM,16);box(-452,8,904,18,KEM2,9);path('M150-18L330-24L346-8L142-4Z','#ffffff');path('M142-4L346-8L342 0L146 4Z','#d8c4a4');done();
    // nĩa và ngón tay: nằm trên khăn cho tới lúc được nhấc
    const xoay=lerp(PI/2-.03,.16,smooth(nh*1.2)),cx=lerp(X+246*S,fk[0],nh),cy=lerp(Y-22*S,fk[1],nh);at(cx,cy,xoay,S*1.12);nia(0,lerp(0,-66,nh),1,0,{tia:fl});done();if(ph>=1||nh>0){at(fk[0],fk[1],lerp(0,.1,nh),S);for(let i=0;i<4;i++)box(-24,-26+i*13,lerp(34,46,nh),12,KEM,6);dot(-14,0,20,KEM);done()}else{dot(fk[0],fk[1],24*S,KEM)}
    if(fl>0)spark(cx+16*S,cy-172*S*1.0,26*S*fl,'#ffffff',T*2);done();vignette(.4,'#04041c');g.restore()}}
});

})();
