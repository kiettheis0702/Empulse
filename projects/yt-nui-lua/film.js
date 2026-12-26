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
// ===== VẬT VÀ NHÂN VẬT CHỦ ĐẠO: giải đấu núi lửa =====
const DA='#4b2a5e',THAN='#1f0c33',NGOC='#19c2a4',NGOC2='#0c7f7c',KEM='#fff1d6',DO='#ff4f2e',CAM='#ff9a2e',VANG='#ffd35c';
const LUA=['#c81f3a','#ff5a26','#ffb030','#fff0a6'];
const amp1=(t,a=1)=>a*(sin(t*31)+.6*sin(t*53+1)+.45*sin(t*17+2))*.5;          // tín hiệu rung của cây kim
// ---------- hòn đá, giọt lửa ----------
function cuc(x,y,r,seed=1,rot=0,o={}){const {c='#5a3a63',nong=0}=o;if(r<=0)return;if(nong)glow(x,y,r*2.4,'#ff7a26',.55*nong);at(x,y,rot);
  const p=Array.from({length:8},(_,i)=>{const a=i/8*TAU,k=r*(.78+.34*rand(seed*5.3+i));return[cos(a)*k,sin(a)*k]}),m=mix(c,'#ff6a2a',nong*.75);poly(p,dark(m,.34));poly(p.map(([a,b])=>[a*.86-r*.1,b*.84-r*.12]),m);poly([p[4],p[5],p[6],[0,-r*.1]],lite(m,.26));if(r>14){dot(r*.18,r*.2,r*.1,dark(m,.4));dot(-r*.2,r*.32,r*.07,dark(m,.4))}done()}
function daBay(x,y,t,o={}){                    // đá bay cầu vồng, phun liên tục. t<0: chưa phun. dir lệch hướng
  const {n=16,v=900,g2=1100,xoe=.5,dir=0,chu=1.7,r=20,seed=3,tat=1e9,c}=o;for(let i=0;i<n;i++){const u=t-i*chu/n;if(u<0)continue;const k=floor(u/chu),q=u-k*chu;if(t-q>tat)continue;const id=seed+i*7.7+k*31.3,a=-PI/2+dir+(rand(id)-.5)*2*xoe,vv=v*(.6+.5*rand(id+1)),px=x+cos(a)*vv*q,py=y+sin(a)*vv*q+g2*q*q/2,rr=r*(.45+.8*rand(id+2));
    for(let j=3;j>0;j--){const w=max(0,q-j*.035);g.save();fade(.28-.06*j);dot(x+cos(a)*vv*w,y+sin(a)*vv*w+g2*w*w/2,rr*(1-.16*j),'#ff8a2e');g.restore()}cuc(px,py,rr,id%97,q*5*(rand(id)-.5)*2,{nong:clamp(1.1-q*.55),c})}}
// ---------- cột tro súp lơ: ba lớp tông, cuộn lên, chân rực lửa, đầu tỏa dù ----------
function cot(x,y,h,o={}){const {w=110,k=1,c=['#2c1240','#5d2a63','#94477c'],lua='#ff6a2a',n=54,t=T,sp=.11,du=.9,seed=1,nghieng=0,set=0,chan=1,day=0}=o;if(k<=0)return;const H2=h*outCubic(k);
  if(chan)glow(x,y-20,w*3.2,lua,.75);
  const ps=[];for(let i=0;i<n;i++){const u=frac(i/n+t*sp),b=rand(seed+i*3.7)-.5,z=u*H2,m=.62+1.05*u+.2*sin(i*2.3+t*.8),e=smooth(u/.12)*(1-smooth((u-.88)/.12)*.6);ps.push([x+b*w*(1.1+1.7*u)+nghieng*u*u*H2,y-z,w*m*.62*(.25+.75*e),u])}
  if(du>0&&k>.55){const q=smooth((k-.55)/.45)*du;for(let r=0;r<2;r++){const m2=r?11:17;for(let i=0;i<m2;i++){const f=(i/(m2-1)-.5)*2,a=abs(f);ps.push([x+nghieng*H2+f*w*(r?3.6:5.4)*q+14*sin(t*.7+i+r),y-H2+w*(r?-.62:.1)*q+w*.35*a*a*q+(rand(i+r*20)-.5)*w*.3+14*sin(t*.9+i*1.7),w*(r?1:1.1)*(1-.42*a)*(.4+.6*q)*(.85+.3*rand(i*3+r)),1])}}}
  for(const p of ps)dot(p[0]+p[2]*.12,p[1]+p[2]*.2,p[2]*1.06,c[0]);
  if(chan){g.save();const top=H2*.42;poly([[x-w*.42,y+10],[x-w*.2,y-top],[x+w*.2,y-top],[x+w*.42,y+10]],vgrad(y-top,y,alpha(lua,0),alpha(lua,.75),'#ffd35c'));g.restore()}
  for(const p of ps){const f=clamp(1-p[3]*2.6)*chan;dot(p[0]-p[2]*.06,p[1]-p[2]*.06,p[2]*.84,mix(c[1],lua,f*.7))}
  for(const p of ps){const f=clamp(1-p[3]*2.6)*chan;dot(p[0]-p[2]*.26,p[1]-p[2]*.28,p[2]*.5,mix(c[2],'#ffc04a',f*.8))}
  if(set)for(let i=0;i<3;i++){const q=frac(t*.9+i*.37),on=q<.12;if(on){const a=x+(rand(floor(t*.9+i*.37)+i*9)-.5)*w*3,b=y-H2*(.45+.35*rand(floor(t*.9+i*.37)+i*5)),d=[[a,b]];for(let j=1;j<6;j++)d.push([a+(rand(j+i*7+floor(t*.9))-.5)*110,b+j*46]);poly(d,'#ffffff',9,false);poly(d,'#c9a6ff',4,false);glow(a,b+90,260,'#d9c2ff',.6)}}}
// ---------- NÚI: một thân nhiều dáng, có mặt, tay, tuyết, rừng, dung nham, phồng, cụt đỉnh ----------
const nuiX=(w,r,e)=>v=>r+(w-r)*pow(clamp(v),e);
function nui(x,y,s,o={}){const {w=300,h=420,r=44,e=1.75,c='#8a4a8f',sh=dark(c,.34),li=lite(c,.24),seed=1,cat=0,tuyet=0,lua=.7,dn=0,mat=1,look=[0,0],smile=.6,open=0,mood=0,shut,lid=0,eyeY=.5,eyeR=27,gap=2.7,phong=0,rung=0,ep=0,tay,cay=0,bong=1,ng=0,ma=1,su=1,mieng=1,lidc}=o,X=nuiX(w,r,e),Y=v=>-h*(1-v),R=X(cat);
  const jx=rung?shake(rung*14)[0]:0;at(x+jx,y,ng,s*(1+ep*.14),s*(1-ep*.16));if(bong)softShadow(0,6,w*1.18,26,.45);
  const N=16,ph=v=>phong*exp(-pow((v-.36)/.17,2)),nz=(i,k)=>(i>0&&i<N?(rand(seed*9+i*2.7+k)-.5)*w*.035:0);
  const L=[],Q=[];for(let i=0;i<=N;i++){const v=lerp(cat,1,i/N);L.push([-X(v)-ph(v)+nz(i,1),Y(v)]);Q.push([X(v)+nz(i,40),Y(v)])}
  const body=()=>{g.moveTo(...L[0]);for(const p of L)g.lineTo(...p);g.lineTo(w,14);g.lineTo(-w,14);for(let i=N;i>=0;i--)g.lineTo(...Q[i]);const k=R*.16;for(let i=1;i<6;i++)g.lineTo(R-2*R*i/6,Y(cat)+(i%2?k:-k*.4));g.closePath()};
  // miệng núi phía sau
  oval(0,Y(cat),R,R*.24,dark(c,.55));if(lua>0){glow(0,Y(cat)-6,R*2.6,'#ff6a2a',.55*lua);oval(0,Y(cat)+R*.03,R*.8,R*.17,mix(dark(c,.5),'#ff8a2e',lua))}
  clip(body,()=>{g.fillStyle=c;g.fillRect(-w*2,-h*1.2,w*4,h*1.4);
    // sườn khuất và nếp gãy
    const zz=[[R*.2,Y(cat)-40]];for(let i=0;i<=9;i++){const v=lerp(cat,1,i/9);zz.push([X(v)*(i%2?.36:.1)+(rand(seed+i)-.5)*18,Y(v)])}poly([...zz,[w*1.6,20],[w*1.6,-h*1.2]],sh);
    for(let i=0;i<7;i++){const f=-.78+i*.24+(rand(seed+i*5)-.5)*.1,v1=cat+(1-cat)*(.1+.16*rand(seed+i*2)),v2=cat+(1-cat)*(.72+.28*rand(seed+i*3));if(f>.1&&f<.3)continue;const a=X(v1)*f,b=X(v2)*f*1.05,ww=w*.055*(1+rand(seed+i));poly([[a,Y(v1)],[b-ww*(f<.1?.2:1),Y(v2)],[b+ww*(f<.1?1:.2),Y(v2)+12]],f<.1?dark(c,.13):dark(sh,.18))}
    g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]+4,p[1]):g.moveTo(p[0]+4,p[1]));pen(li,w*.05);
    for(let i=0;i<9;i++){const v=lerp(cat+.12,.96,rand(seed+i*11)),f=(rand(seed+i*13)-.62)*1.3;oval(X(v)*f,Y(v),w*(.02+.03*rand(i)),w*.012,f<.1?li:lite(sh,.14))}
    if(phong>8){const v=.36;glow(-X(v)-phong*.5,Y(v),phong*1.5,'#ff8a5a',.5);for(let i=0;i<4;i++)curve(-X(v)-phong*.9+i*10,Y(v)-30+i*22,-X(v)+10,Y(v)-20+i*20,-X(v)+44,Y(v)-34+i*28,dark(c,.35),4)}
    if(tuyet>cat){const pts=[[-w*1.2,-h*1.2],[w*1.2,-h*1.2]],pl=[];for(let i=0;i<=12;i++){const f=1-i/6;pl.push([X(tuyet)*1.25*f,Y(tuyet)+(i%2?h*.075:-h*.035)+(rand(seed+i*7)-.5)*h*.05])}poly([...pts,...pl],'#ffffff');clip(()=>poly2([...zz,[w*1.6,20],[w*1.6,-h*1.2]]),()=>poly([...pts,...pl],'#b9c8f0'))}
    if(cay)for(let i=0;i<64*cay;i++){const v=lerp(cat+.02,1.02,sqrt((i+.5)/(64*cay))),f=(rand(seed+i*3.1)-.5)*2.04,px=X(v)*f,py=Y(v),rr=w*(.07+.05*rand(i+4)),m=f>.12?dark('#2fa866',.3):'#2fa866';dot(px,py+rr*.2,rr,dark(m,.22));dot(px-rr*.14,py-rr*.1,rr*.8,m);dot(px-rr*.32,py-rr*.34,rr*.36,lite(m,.2))}
    if(dn>0){const dg=[[-.42,1,.9],[.16,2,1],[.62,3,.72]];for(const[f,q,d]of dg){const m=dn*d,pt=[];for(let i=0;i<=12;i++){const v=lerp(cat+.005,1,i/12*m);pt.push([X(v)*f*(.55+.45*i/12)+sin(i*1.3+q)*w*.03,Y(v)])}for(const[cc,ww]of[['#a3182f',.105],['#ff5a26',.08],['#ffb030',.045],['#fff0a6',.016]]){smoothPts(pt,false);pen(cc,w*ww)}const l=pt[12];dot(l[0],l[1],w*.052,'#ff5a26');dot(l[0],l[1],w*.03,'#ffb030')}}});
  // gờ miệng núi sáng
  if(!tuyet){g.beginPath();for(let i=0;i<=6;i++){const px=-R+2*R*i/6,py=Y(cat)+(i%6?((6-i)%2?R*.16:-R*.064):0);i?g.lineTo(px,py):g.moveTo(px,py)}pen(mix(li,'#ffb060',lua*.8),7)}
  const ey=Y(eyeY);if(tay){const v=.62,sx=X(v);for(const d of[-1,1]){const a=d<0?tay[0]:tay[1];if(!a)continue;const q=limb(d*sx*.86,Y(v),a[0],a[1],w*.36,w*.36,d<0?1:-1,d<0?c:sh,w*.1);dot(q[0],q[1],w*.075,d<0?li:c);dot(q[0]+d*w*.05,q[1]-w*.045,w*.034,d<0?li:c)}}
  if(mat){oval(-eyeR*3.1,ey+eyeR*1.2,eyeR*.75,eyeR*.42,'#ff7a6a55');oval(eyeR*3.1,ey+eyeR*1.2,eyeR*.75,eyeR*.42,'#ff7a6a55');eyes(0,ey,eyeR,{gap,look,mood,shut,seed,lid,lidc:lidc||c,bc:THAN});if(mieng)mouth(0,ey+eyeR*1.75,eyeR*2.1*mieng,{smile,open,c:THAN})}
  done()}
const dinh=(y,s,h,cat=0)=>y-h*(1-cat)*s;                                       // tọa độ y của miệng núi trên khung
// tuyển thủ có tên: dáng riêng, gọi lại được ở mọi chương
const TT={stromboli:{w:210,h:300,r:34,c:'#5a4a86',seed:4,eyeR:25,eyeY:.52,lua:1},helens:{w:330,h:400,r:40,c:'#5f7fae',sh:'#3d5688',seed:7,tuyet:.52,lua:0,eyeR:26,eyeY:.62},krakatau:{w:270,h:330,r:58,c:'#b3473f',seed:11,lua:1,eyeR:28,eyeY:.42},tambora:{w:470,h:640,r:52,c:'#5b3a8c',sh:'#36215f',seed:15,lua:.4,eyeR:30,eyeY:.5,gap:3.1},ruiz:{w:300,h:300,r:62,e:1.4,c:'#7b8fb4',sh:'#50628c',seed:21,tuyet:.4,lua:0,eyeR:24,eyeY:.62},pinatubo:{w:360,h:250,r:70,e:1.25,c:'#3b8f63',seed:26,cay:1,lua:0,eyeR:23,eyeY:.55}};
const tt=(k,x,y,s,o={})=>nui(x,y,s,{...TT[k],...o});
// khán giả: chóp núi con con, nhảy khi reo
function khan(x,y,s,i,o={}){const {reo=0,look=[0,.4],t=T,im=0}=o,cs=['#a4508f','#6d57c4','#c65a5a','#3f8f9f','#8a6ad0','#d07a4a'],c=im?mix(cs[i%6],'#3a2a66',im*.6):cs[i%6],hh=(74+34*rand(i*3.3))*s,w=(46+20*rand(i*1.9))*s,b=reo*abs(sin(t*(5+2*rand(i))+i*1.7))*26*s;
  g.save();g.translate(x,y-b);if(reo>.3&&i%3===0){const q=frac(t*1.1+rand(i));dot((rand(i+floor(t*1.1+rand(i)))-.5)*50*s,-hh-70*s*sin(q*PI),6*s*(1-q*.5),'#ffb030')}
  poly([[-w,0],[-w*.24,-hh],[w*.24,-hh],[w,0]],c);poly([[w*.02,-hh],[w*.24,-hh],[w,0],[w*.3,0]],dark(c,.3));if(i%4===1)poly([[-w*.44,-hh*.72],[-w*.24,-hh],[w*.24,-hh],[w*.44,-hh*.72],[w*.18,-hh*.62],[0,-hh*.76],[-w*.2,-hh*.6]],'#ffffff');else oval(0,-hh,w*.24,w*.07,'#ff8a3a');
  const r=9*s,bl=frac(t*.23+rand(i*7))<.035;for(const d of[-1,1]){if(bl)line(d*r*1.25-r*.8,-hh*.42,d*r*1.25+r*.8,-hh*.42,THAN,3*s);else{dot(d*r*1.25,-hh*.42,r,'#fff');dot(d*r*1.25+look[0]*r*.4,-hh*.42+look[1]*r*.4,r*.55,THAN)}}if(reo>.3)oval(0,-hh*.2,r*.7,r*.6,THAN);g.restore()}
// ---------- TRỌNG TÀI: máy ghi địa chấn đội lốt. Gốc ở chân, cao khoảng 330 ----------
function trongTai(x,y,s,o={}){const {look=[0,0],smile=.5,open=0,mood=0,shut,rung=.25,bien,lh,rh,coi=1,thoi=0,di=0,ng=0,nhay=0,cam,ep=0,t=T,dir=1,moHoi=0,soc=1,bong=1,quai=1}=o;
  if(bong)softShadow(x,y+4,105*s,17*s,.4);at(x,y-nhay*s,ng,s*dir*(1+ep*.12),s*(1-ep*.14));const J='#22c7aa',J2='#108d86',J3='#8ff3d8',w0=t*9;
  for(const d of[-1,1]){const q=w0+(d>0?PI:0),fx=d*44+di*26*cos(q),fy=-di*max(0,sin(q))*20;limb(d*40,-48,fx,fy-12,24,24,d,J2,18);path(`M${fx-20} ${fy}q-4-24 18-24q26 0 32 24z`,THAN)}
  const L=lh||[-128,-92+6*sin(t*2.1)],R=rh||[128,-92+6*sin(t*2.1+1)];
  const a=limb(-84,-168,L[0],L[1],60,60,1,J2,18);
  if(quai){g.beginPath();g.moveTo(-34,-318);g.bezierCurveTo(-34,-362,34,-362,34,-318);pen('#e8a93c',12)}
  g.beginPath();g.moveTo(-96,-60);g.bezierCurveTo(-104,-170,-108,-322,0,-324);g.bezierCurveTo(108,-322,104,-170,96,-60);g.quadraticCurveTo(92,-34,62,-34);g.lineTo(-62,-34);g.quadraticCurveTo(-92,-34,-96,-60);g.closePath();fill(J);
  clip(()=>{g.moveTo(-96,-60);g.bezierCurveTo(-104,-170,-108,-322,0,-324);g.bezierCurveTo(108,-322,104,-170,96,-60);g.quadraticCurveTo(92,-34,62,-34);g.lineTo(-62,-34);g.quadraticCurveTo(-92,-34,-96,-60)},()=>{path('M20-330C80-300 78-120 60-20H140V-340Z',J2);curve(-90,-90,-98,-260,-30,-312,J3,10);
    if(soc){box(-120,-202,240,34,'#fff6e6');for(let i=0;i<9;i++)poly([[-112+i*28,-202],[-98+i*28,-202],[-102+i*28,-168],[-116+i*28,-168]],THAN)}});
  // bụng: trống giấy, kim, vệt mực
  const am=bien||(()=>rung);box(-72,-154,144,102,'#0b5f66',16);box(-64,-147,128,88,KEM,10);clip(()=>g.roundRect(-64,-147,128,88,10),()=>{box(-64,-147,128,14,'#e9d3a8');box(-64,-74,128,16,'#e9d3a8');for(let i=0;i<6;i++){const gx=-64+frac(i/6-t*.22)*128;line(gx,-147,gx,-59,'#f0dcb4',3)}
    g.beginPath();for(let i=0;i<=30;i++){const q=i/30,tt2=t-q*.9,yy=-103+clamp(amp1(tt2,am(tt2)*36),-38,38);i?g.lineTo(-6+q*70,yy):g.moveTo(-6,yy)}pen('#e23350',4)});
  const ty=-103+clamp(amp1(t,am(t)*36),-38,38);line(-78,-103,-6,ty,THAN,6);dot(-78,-103,10,'#e8a93c');dot(-6,ty,6.5,'#e23350');
  for(const d of[-1,1]){dot(d*92,-120,13,'#e8a93c');dot(d*92-3,-123,5,'#ffe08a')}
  // mặt
  oval(-54,-226,14,8,'#ff7d8a88');oval(54,-226,14,8,'#ff7d8a88');eyes(0,-256,24,{gap:2.6,look,mood,shut:shut??blink(t,.6),bc:THAN});if(!thoi)mouth(0,-222,30,{smile,open,c:THAN});
  if(coi&&!thoi){curve(-60,-206,0,-150,46,-172,'#ffd35c',5);coiNho(50,-164,.62,.3)}if(thoi){coiNho(14,-216,.8,0);for(let i=0;i<3;i++){const q=frac(t*2.4+i/3);g.save();fade((1-q)*thoi);ring(70+q*20,-222,20+70*q,'#fff6c8',6,-.7,.7);g.restore()}}
  if(moHoi)for(let i=0;i<2;i++){const q=frac(t*.8+i*.5);g.save();fade(moHoi*(1-q));path(`M${74+i*16} ${-300+q*60}q-9 14 0 20q9-6 0-20`,'#d8fbff');g.restore()}
  const b=limb(84,-168,R[0],R[1],60,60,-1,J,18);for(const p of[a,b]){dot(p[0],p[1],15,'#fff6e6');dot(p[0]+4,p[1]+4,9,'#e6d3c0')}if(cam){g.save();g.translate(b[0],b[1]);cam();g.restore()}done()}
function coiNho(x,y,s,rot=0){at(x,y,rot,s);box(-4,-16,54,18,'#ff7a2e',6);dot(2,4,24,'#ff5a26');dot(-2,0,14,'#ff9a4a');dot(4,6,8,THAN);box(40,-16,16,18,'#d63a1e',5);done()}
// ---------- CÁI CỐC ĐONG: gốc giữa đáy, cao 260, miệng rộng 230 ----------
const cocV=()=>poly2([[-112,-256],[112,-256],[92,0],[-92,0]]);
function coc(x,y,s,o={}){const {day=0,rot=0,nong=.6,seed=2,nhan='',c='#5a3a63',tran=0,vach=1,nut=0,t=T,quai=1,bong=1,lac=0,kin=0}=o;if(bong&&!rot)softShadow(x,y+3,118*s,16*s,.35);at(x+(lac?shake(lac*16)[0]:0),y,rot+(lac?.03*lac*sin(t*23):0),s);
  if(quai){g.beginPath();g.moveTo(100,-214);g.bezierCurveTo(196,-218,190,-60,92,-62);pen('#d7f6ff',22);g.beginPath();g.moveTo(100,-214);g.bezierCurveTo(196,-218,190,-60,92,-62);pen('#7fc4dc',7)}
  clip(cocV,()=>{box(-130,-260,260,262,kin?'#8fd6e6':'#cdf3ff33');if(day>0){const lv=-250*day,p=[[-130,4]];for(let i=0;i<=10;i++)p.push([-130+i*26,lv+10*(rand(seed+i*3)-.5)*2+(i%2?-7:7)]);p.push([130,4]);poly(p,dark(c,.35));const rows=ceil2(250*day/34);for(let r=0;r<rows;r++)for(let i=0;i<8;i++){const px=-112+i*32+(r%2)*16,py=-14-r*34;if(py<lv-4)continue;cuc(px,py,19+5*rand(seed+i+r*8),i+r*8+seed,rand(i+r)*6,{c:(i+r)%3?c:dark(c,.18),nong:nong*(rand(i*3+r*5)>.62?.75:0)})}glow(0,lv,150,'#ff7a26',.4*nong)}});
  if(tran>0)for(let i=0;i<12;i++){const d=i%2?1:-1,q=frac(t*.75+i/12+rand(i)*.2),px=d*(70+60*min(1,q*2.2)+14*rand(i)),py=-262-26*sin(min(1,q*2.6)*PI)+330*max(0,q-.28)**1.5*1.3;if(rand(i+4)<tran)cuc(px,py,17+9*rand(i+2),i+40,q*7*d,{c,nong:nong*.9})}
  g.beginPath();g.moveTo(-124,-264);g.lineTo(-92,-2);g.quadraticCurveTo(0,12,92,-2);g.lineTo(112,-258);pen('#e9fbff',10);line(-112,-258,112,-258,'#e9fbffaa',6);poly([[-124,-268],[-104,-262],[-106,-236]],'#e9fbff');
  if(vach)for(let i=1;i<=5;i++){const yy=-i*43,xx=-92-i*3.6;line(xx+6,yy,xx+(i%5?40:62),yy,'#ffffff',6)}
  poly([[58,-240],[84,-240],[72,-24],[56,-24]],'#ffffff3d');line(44,-236,40,-120,'#ffffff55',6);
  if(nut>0){const p=[[10,-258],[-16,-206],[22,-168],[-8,-118],[30,-74],[4,-20]].slice(0,2+round(nut*4));poly(p,'#ffffff',7,false);if(nut>.5){poly([[22,-168],[64,-186],[90,-160]],'#ffffff',6,false);poly([[-8,-118],[-50,-104],[-88,-126]],'#ffffff',6,false)}}
  if(nhan){box(-58,-150,116,60,'#1b0b3acc',12);text(0,-119,nhan,38,{w:800})}done()}
const ceil2=x=>Math.ceil(x);
// ---------- bảng điểm đá, cúp vô địch, cuốn luật ----------
function bangDiem(x,y,s,o={}){const {rows=[],w=620,h=130+rows.length*104,den=1,rot=0}=o;at(x,y,rot,s);box(-w/2+14,-h/2+18,w,h,'#14062a66',22);box(-w/2,-h/2,w,h,'#2a1450',22);box(-w/2+14,-h/2+14,w-28,h-28,'#3c2070',14);for(let i=0;i<9;i++){const b=.5+.5*sin(T*4+i*1.9);dot(-w/2+44+i*(w-88)/8,-h/2+16,8,den?mix('#7a4a2a','#ffd35c',b):'#4a3a5a');dot(-w/2+44+i*(w-88)/8,h/2-16,8,den?mix('#7a4a2a','#ffd35c',1-b):'#4a3a5a')}
  rows.forEach((r,i)=>{const yy=-h/2+92+i*104;g.save();g.translate(r.dx||0,r.dy||0);if(r.a!=null)fade(r.a);box(-w/2+34,yy-44,w-68,88,r.sang?'#6a3aa8':'#50308a',12);if(r.ve){g.save();g.translate(-w/2+100,yy+34);r.ve();g.restore()}if(r.so)text(w/2-60,yy,r.so,56,{align:'right',c:r.c||VANG});g.restore()});done()}
function cup(x,y,s,o={}){const {rot=0,nut=0}=o;at(x,y,rot,s);softShadow(0,4,90,14,.4);box(-62,-40,124,42,'#5a2a6e',8);box(-62,-40,124,12,'#8a4a9a',6);path('M-20-40L-12-110H12L20-40Z','#e8a020');for(const d of[-1,1]){g.beginPath();g.moveTo(d*70,-250);g.bezierCurveTo(d*150,-250,d*130,-150,d*44,-140);pen('#e8a020',18)}path('M-86-270H86C86-170 60-100 0-98C-60-100-86-170-86-270Z','#ffc83a');path('M24-270H86C86-170 60-100 0-98C40-140 44-200 24-270Z','#e08a1a');oval(0,-270,86,16,'#fff0a6');poly([[-40,-140],[-12,-222],[12,-222],[40,-140]],'#c8501e');poly([[-12,-222],[12,-222],[6,-208],[-4,-212]],'#fff0a6');spark(-52,-236,26*(.7+.3*sin(T*3)),'#fff');done()}
function sachLuat(x,y,s,o={}){const {rot=0,mo=0,xe=0}=o;at(x,y,rot,s);for(const d of[-1,1]){if(!mo&&d<0)continue;g.save();if(xe)g.translate(d*150*xe,-60*sin(xe*PI)+40*xe*xe),g.rotate(d*.5*xe);const w=mo?210:210,x0=mo?(d<0?-w:0):-w/2;box(x0-8,-140,w+16,288,'#7a1430',12);box(x0-4,-146,w+8,284,'#c42847',10);if(mo){box(x0+8,-134,w-16,260,KEM,6);for(let i=0;i<6;i++)box(x0+30,-104+i*36,(w-70)*(.6+.4*rand(i+d)),9,'#c9ab8a',4)}else{box(x0+18,-124,w-36,240,'#a81c3c',8);poly([[-50,40],[-14,-60],[14,-60],[50,40]],VANG);dot(0,-84,14,VANG)}g.restore()}done()}
// ---------- SÂN VẬN ĐỘNG trong lòng miệng núi ----------
const SAN={troi:['#24104c','#5c1e66','#c93d52','#ff9450'],bac:['#8a3f86','#6d3180','#532673','#3d1b61'],dat:'#d2603f',dat2:'#a83f42',co:NGOC};
function sanVanDong(o={}){const {reo=.3,p=SAN,toi=0,look=[0,.5],dx=0,im=0,nut=0,dat=1,co=1,tr=T,cao=0}=o;bg(...p.troi);stars({n:50,a:.6});glow(960,560,900,'#ffb060',.4);
  peaks(430,mix(p.bac[3],p.troi[1],.45),{n:7,h:250,seed:5,snow:'',dx:dx*.2});
  const Y=(i,x)=>395+i*62+cao-(70-i*10)*pow((x-960)/960,2);                        // bậc khán đài cong
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(-500,H);for(let x=-500;x<=2420;x+=60)g.lineTo(x,Y(i,x));g.lineTo(2420,H);g.closePath();fill(p.bac[i]);g.beginPath();for(let x=-500;x<=2420;x+=60)x<0?g.moveTo(x,Y(i,x)+5):g.lineTo(x,Y(i,x)+5);pen(lite(p.bac[i],.22),9);
    const m=17+i,sz=.62+.13*i;for(let j=0;j<m;j++){const x=(j+.5+(i%2)*.35)*1920/m-20-dx*.3;khan(x,Y(i,x)+3,sz,i*31+j,{reo,look:[clamp((960-x)/900,-1,1)*.8+look[0],look[1]],im})}}
  // cờ và đuốc
  if(co)for(let i=0;i<5;i++){const x=150+i*405,y=Y(0,x)-150;line(x,y+170,x,y-60,'#2a1148',11);const f=k=>14*sin(tr*3.2+k*2+i);g.beginPath();g.moveTo(x,y-56);g.bezierCurveTo(x+50,y-66+f(0),x+84,y-40+f(1),x+140,y-34+f(1.6));g.lineTo(x+118,y+2+f(1.5));g.lineTo(x+138,y+40+f(1.7));g.bezierCurveTo(x+84,y+28+f(1),x+50,y+10+f(0),x,y+24);g.closePath();fill(i%2?DO:p.co);poly([[x+36,y+8],[x+56,y-28],[x+68,y-28],[x+88,y+8]],'#ffffffcc')}
  // tường sân + mặt sân
  const yT=655+cao;g.beginPath();g.moveTo(-500,H+60);for(let x=-500;x<=2420;x+=60)g.lineTo(x,yT-22*pow((x-960)/960,2));g.lineTo(2420,H+60);g.closePath();fill('#2c1250');
  for(let i=0;i<13;i++){const x=40+i*154;box(x-52,yT+2-22*pow((x-960)/960,2),104,46,i%2?'#4a2378':'#3b1b66',8);poly([[x-18,yT+38],[x-6,yT+14],[x+6,yT+14],[x+18,yT+38]],i%3?'#8d55c0':NGOC)}
  if(dat){g.beginPath();g.ellipse(960,yT+520,1420,470,0,0,TAU);fill(p.dat);clip(()=>g.ellipse(960,yT+520,1420,470,0,0,TAU),()=>{for(let i=0;i<7;i++)if(i%2)box(-100,yT+50+i*i*13,2200,16+i*9,alpha(p.dat2,.55));for(let i=0;i<46;i++){const px=rand(i)*2000-40,py=yT+70+rand(i+9)*400;oval(px,py,8+16*rand(i+3),3+3*rand(i),i%2?p.dat2:lite(p.dat,.2))}g.save();g.translate(960,yT+250);g.scale(1,.26);ring(0,0,330,'#ffe2b0',16);ring(0,0,40,'#ffe2b0',16);g.restore();line(960,yT+40,960,yT+166,'#ffe2b0',9)});g.beginPath();g.ellipse(960,yT+520,1420,470,0,PI,TAU);pen('#ffb27a',8)}
  if(toi>0)dim(toi,'#160733')}
const denPha=(x0,y0,x,y,r,a=.35,c='#fff0b8')=>{g.save();fade(a);poly([[x0-16,y0],[x0+16,y0],[x+r,y],[x-r,y]],vgrad(y0,y,alpha(c,.9),alpha(c,.25)));oval(x,y,r,r*.22,alpha(c,.8));g.restore()};
// biển, thuyền
function bien2(y,c,o={}){const {t=T,sang='#ffffff',cao=9,toi=dark(c,.35),n=9}=o;for(let i=0;i<n;i++){const u=i/n,yy=y+pow(u,1.5)*(H-y+60),a=cao*(.5+1.9*u);g.beginPath();g.moveTo(-520,H+80);for(let x=-520;x<=2440;x+=48)g.lineTo(x,yy+a*sin(x*.0065*(1.6-u)+t*(.8+u*.5)+i*2.1)+a*.4*sin(x*.017-t*1.3+i));g.lineTo(2440,H+80);g.closePath();fill(mix(c,toi,u))}
  g.save();fade(.5);for(let i=0;i<26;i++){const u=rand(i*3.3),yy=y+14+pow(u,1.5)*(H-y),x=frac(rand(i)+t*.01*(1+u*2))*2100-90;box(x,yy,(30+90*rand(i+2))*(.5+u),3+4*u,sang,3)}g.restore()}
function thuyen(x,y,s,loai=0,o={}){const t=T,b=5*sin(t*1.7+x*.01);at(x,y+b,.025*sin(t*1.3+x),s*(o.dir||1),s);if(loai===0){path('M-120-30C-100 20 90 24 130-44L104-34C60-14-60-14-120-30Z','#9a4a2a');path('M-96-18C-60 14 70 16 112-28L104-34C60-14-60-14-120-30Z','#c8703a');line(0,-24,0,-170,'#5a2a1e',9);path('M-70-160Q0-140 70-160Q86-100 64-60Q0-44-64-60Q-86-100-70-160Z',KEM);path('M-24-152Q0-148 24-152L22-54Q0-50-22-54Z',DO);for(let i=0;i<7;i++){const q=.35*sin(t*3+i*.2);line(-70+i*22,-10,-86+i*22+30*q,42,'#5a2a1e',5)}}
  else if(loai===1){path('M-130-60C-120 16 100 20 140-70L96-40H-86Z','#5a2e2a');box(-86,-44,190,14,'#e8a93c');for(const[a,h,w]of[[-50,170,54],[20,210,66],[84,150,44]]){line(a,-40,a,-h,'#3a1a22',8);path(`M${a-w} ${-h+10}Q${a+10} ${-h+34} ${a+w} ${-h+10}L${a+w*.9} ${-h+96}Q${a+14} ${-h+74} ${a-w*.9} ${-h+96}Z`,'#fff1d6')}}
  else{path('M-170-40H180L146 12H-140Z','#ffffff');path('M-160-24H168L146 12H-140Z',NGOC2);box(-120,-84,230,46,'#ffffff',8);box(-90,-118,150,36,'#ffe6c0',8);for(let i=0;i<7;i++)box(-104+i*30,-72,18,16,'#2a6a9a',4);box(20,-156,40,42,DO,4)}done()}
// nền rừng thông, nhà
function cayThong(x,y,s,c='#1f6f63',o={}){const {do:nga=0,dir=-1}=o;at(x,y,dir*nga*1.45,s);box(-7,-26,14,28,'#5a3040');for(let i=0;i<3;i++){poly([[-54+i*13,-22-i*46],[0,-112-i*46],[54-i*13,-22-i*46]],i%2?c:dark(c,.12));poly([[6,-22-i*46],[0,-112-i*46],[54-i*13,-22-i*46]],dark(c,.28))}done()}
function nha(x,y,s,o={}){const {c='#f0b27a',mai='#b8423f',den=0,seed=0}=o;at(x,y,0,s);box(-60,-74,120,76,c);box(18,-74,42,76,dark(c,.2));poly([[-80,-70],[-40,-132],[44,-132],[82,-70]],mai);poly([[20,-132],[44,-132],[82,-70],[30,-70]],dark(mai,.25));box(-40,-54,32,30,den?'#ffd86a':'#3a5a8a',4);if(den)glow(-24,-40,90,'#ffd35c',.6*den);box(22,-46,26,48,'#5a2a3a',4);done()}

// ==== src/01-dia-cau.js
// ===== ĐỊA CẦU chiếu trực giao, lục địa giản lược theo kinh vĩ độ thật (lat,lon) =====
const LD={phi:[[37,10],[33,11],[31,20],[31,32],[22,37],[12,43],[11,51],[2,46],[-6,39],[-16,40],[-25,35],[-34,26],[-34,18],[-22,14],[-10,13],[-1,9],[4,9],[5,-3],[5,-9],[10,-14],[15,-17],[21,-17],[28,-12],[35,-6]],
 auA:[[36,-6],[37,-9],[43,-9],[43,-2],[48,-4],[51,2],[54,8],[57,10],[59,5],[63,8],[70,18],[71,28],[67,42],[68,55],[72,70],[74,90],[77,104],[73,125],[71,150],[69,172],[65,178],[60,164],[52,158],[60,155],[59,143],[54,137],[43,132],[39,128],[35,129],[35,126],[40,122],[37,122],[31,122],[23,116],[21,109],[12,109],[9,105],[13,100],[7,100],[1,103],[5,100],[16,95],[22,90],[16,82],[8,77],[20,72],[25,66],[26,57],[30,49],[24,52],[22,59],[13,45],[28,35],[31,34],[37,36],[37,28],[41,28],[38,23],[45,13],[38,16],[44,9],[43,4],[37,-1]],
 bac:[[71,-156],[70,-128],[68,-110],[69,-95],[62,-93],[55,-82],[58,-78],[62,-76],[58,-66],[52,-56],[46,-62],[43,-70],[36,-76],[30,-81],[25,-80],[30,-85],[29,-94],[20,-97],[21,-87],[15,-84],[9,-81],[8,-78],[8,-83],[15,-94],[20,-105],[31,-114],[23,-110],[34,-120],[48,-125],[59,-138],[60,-150],[55,-163],[66,-166]],
 nam:[[8,-78],[12,-72],[10,-62],[5,-52],[0,-50],[-5,-36],[-13,-39],[-23,-42],[-34,-53],[-40,-62],[-52,-69],[-55,-67],[-46,-75],[-30,-72],[-18,-70],[-6,-81],[1,-80]],
 uc:[[-12,131],[-11,142],[-20,148],[-28,153],[-38,149],[-38,141],[-32,133],[-34,119],[-22,114],[-16,123]],
 lan:[[60,-44],[66,-54],[76,-68],[82,-55],[83,-30],[76,-20],[70,-23]],nc:[[-65,-60],[-72,-20],[-69,30],[-66,90],[-67,140],[-78,170],[-76,-130]],
 su:[[6,95],[4,98],[-3,104],[-6,105],[-4,102]],ja:[[-6,105],[-7,114],[-9,114],[-8,106]],bo:[[7,117],[1,119],[-4,116],[-3,110],[2,109]],sul:[[1,120],[0,125],[-5,123],[-5,119]],pg:[[-1,131],[-3,141],[-10,150],[-8,138]],phl:[[18,121],[13,124],[7,126],[7,122],[14,120]],mad:[[-12,49],[-25,47],[-22,43]],nh:[[45,142],[36,141],[33,130],[37,137]],an:[[58,-5],[53,0],[50,1],[50,-5],[55,-6]],ice:[[66,-23],[66,-15],[64,-14],[63,-20]],nz:[[-35,173],[-41,176],[-46,168],[-41,172]]};
const R0=PI/180,ch3=(la,lo,A,O)=>{const p=la*R0,l=(lo-O)*R0,a=A*R0;return[cos(p)*sin(l),-(cos(a)*sin(p)-sin(a)*cos(p)*cos(l)),sin(a)*sin(p)+cos(a)*cos(p)*cos(l)]};
function quaDat(x,y,r,la,lo,o={}){const {bienC='#2a8fd8',dat='#4fc77a',ang=-2.3,atmo='#8fd8ff',ve,bongT=1}=o;
  sphere(x,y,r,bienC,{ang,atmo,shade:bongT,draw(R){for(let i=-2;i<=2;i++)box(-R,i*R*.36-R*.03,2*R,R*.06,'#ffffff10');for(const k in LD){const q=LD[k].map(p=>ch3(p[0],p[1],la,lo));if(q.every(p=>p[2]<-.05))continue;const v=q.map(p=>{if(p[2]>=0)return[p[0]*R,p[1]*R];const d=hypot(p[0],p[1])||1;return[p[0]/d*R*1.02,p[1]/d*R*1.02]});const cc=k==='lan'||k==='nc'?'#eef6ff':dat;g.save();g.translate(R*.012,R*.018);smoothPts(v);fill(dark(bienC,.3));g.restore();smoothPts(v);fill(cc);g.save();g.translate(-R*.01,-R*.014);g.beginPath();smoothPts(v);g.restore();pen(lite(cc,.3),R*.008)}}});
  if(ve)ve((a,b)=>{const p=ch3(a,b,la,lo);return[x+p[0]*r,y+p[1]*r,p[2]]})}
// vòng sóng cách tâm (la0,lo0) một góc d độ, vẽ phần nhìn thấy
function vongCau(x,y,r,la,lo,la0,lo0,d,c,w){const D=d*R0,p0=la0*R0,seg2=[];let cur=[];for(let i=0;i<=72;i++){const b=i/72*TAU,p=Math.asin(clamp(sin(p0)*cos(D)+cos(p0)*sin(D)*cos(b),-1,1)),l=lo0*R0+atan2(sin(b)*sin(D)*cos(p0),cos(D)-sin(p0)*sin(p)),q=ch3(p/R0,l/R0,la,lo);if(q[2]>0)cur.push([x+q[0]*r,y+q[1]*r]);else if(cur.length){seg2.push(cur);cur=[]}}if(cur.length)seg2.push(cur);for(const s2 of seg2)if(s2.length>1)poly(s2,c,w,false)}

// ==== src/02-vat-b.js
// ===== VẬT CHỦ ĐẠO, phần hai: hồ Toba, khe nứt Siberia, hàng miệng núi Laki, máy đo ngoài thực địa =====
// hồ Toba nhìn chéo từ trên: vách dốc xanh, đảo giữa hồ, hai mắt khép như gợn nước. mo 0→1: mở mắt; can 0→1: nước rút lộ hố
function hoToba(x,y,s,o={}){const {mo=0,can=0,look=[0,0],smile=.3,t=T,dem=0}=o,M=c=>mix(c,'#1b1450',dem);at(x,y,0,s);
  const E=(a,b,c,dy=0)=>{smoothPts(Array.from({length:26},(_,i)=>{const q=i/26*TAU,k=1+.06*sin(q*3+1)+.05*sin(q*5+2)+.03*(rand(i)-.5);return[cos(q)*a*k,dy+sin(q)*b*k]}));fill(c)};
  E(860,330,M('#2f9a5a'));E(830,306,M('#58c46a'),-8);for(let i=0;i<46;i++){const q=i/46*TAU,x1=cos(q)*790,y1=sin(q)*286;if(i%2)tree(x1,y1+18,.26,{c:M(i%3?'#1f8a58':'#2fae68'),seed:i})}
  E(740,254,M('#8a5a3a'));E(724,240,M('#c98a4a'),6);for(let i=0;i<30;i++){const q=PI+i/30*PI;line(cos(q)*735,sin(q)*250,cos(q)*690,sin(q)*224+26,M(i%2?'#a86c3c':'#e0a860'),9)}
  const nx=lerp(1,.72,can);if(can<1){E(690*nx,214*nx,M('#0f7fa8'),20+70*can);E(676*nx,204*nx,M('#22b8c8'),26+70*can);E(560*nx,150*nx,M('#4fd6d8'),34+70*can)}if(can>0){g.save();fade(can);E(690,214,'#3a1a3e',20);E(560,160,'#6a2440',40);E(400,104,'#c8402f',54);E(260,60,'#ff8a2e',62);g.restore()}
  if(can<.5){for(let i=0;i<16;i++){const q=rand(i)*TAU,k=.35+.6*rand(i+4);box(cos(q)*600*k-40+14*sin(t+i),30+sin(q)*170*k,60+60*rand(i+2),6,'#ffffff88',3)}
    // đảo giữa hồ, thành mũi khi hồ mở mắt
    path('M-150 70C-130 10-70-30-10-34C60-34 130 14 156 66C90 100-90 104-150 70Z',M('#c98a4a'));path('M-138 58C-112 4-60-46-6-50C60-50 118 6 142 54C70 84-80 88-138 58Z',M('#3fae62'));path('M10-49C62-46 118 6 142 54C110 66 70 74 30 76C70 30 50-10 10-49Z',M('#2a8a50'));for(let i=0;i<7;i++)tree(-90+i*30,40+10*(i%2)-14*sin(i/6*PI),.24,{c:M('#1f8a58'),seed:i+5});nha(96,52,.32,{c:'#fff0d0',mai:'#e2574a'});
    // mắt
    for(const d of[-1,1]){const ex=d*360,ey=40;if(mo<.06){curve(ex-86,ey,ex,ey+40,ex+86,ey,M('#0f6f98'),12);for(let i=0;i<4;i++)line(ex-60+i*40,ey+20+8*sin(i/3*PI),ex-68+i*44,ey+42+8*sin(i/3*PI),M('#0f6f98'),8)}else{g.save();g.translate(ex,ey);g.scale(1,.62);eye(0,0,96,{look,shut:1-mo,iris:THAN});curve(-100,-40*mo,0,-150*mo,100,-40*mo,M('#0f6f98'),16);g.restore()}}
    if(mo>0)mouth(0,142,130*mo,{smile,open:0,c:M('#0b4f78')})}
  done()}
// khe nứt phun lửa chạy ngang (Siberia, Laki): pts là các điểm trên mặt đất, k 0→1 độ mở
function kheNut(pts,k,w=60,o={}){const {t=T,cao=160,seed=2}=o;if(k<=0)return;const n=pts.length,L=[],R=[];pts.forEach((p,i)=>{const q=clamp(k*n-i*.6)*w*(.6+.5*rand(seed+i))*(i===0||i===n-1?.15:1);L.push([p[0]-q*.2,p[1]-q]);R.unshift([p[0]+q*.2,p[1]+q])});const a=[...L,...R];poly(a.map(([x,y])=>[x,y+10]),'#2a0a26');poly(a,'#c81f3a');poly(a.map(([x,y],i)=>[x,lerp(y,pts[i<n?i:2*n-1-i][1],.3)]),'#ff5a26');poly(a.map(([x,y],i)=>[x,lerp(y,pts[i<n?i:2*n-1-i][1],.6)]),'#ffb030');
  for(let i=1;i<n-1;i++){const p=pts[i],q=clamp(k*n-i*.6);if(q<=0)continue;glow(p[0],p[1],w*2.4*q,'#ff6a2a',.5);for(let j=0;j<4;j++){const u=frac(t*1.3+j/4+rand(i)),h=cao*(.6+.6*rand(seed+i*3))*q;dot(p[0]+(rand(i+j*3)-.5)*w*1.6*u,p[1]-sin(u*PI)*h,w*.22*(1-u*.5),j%2?'#ff8a2e':'#ffd35c')}}}
// Laki: hàng miệng núi nhỏ, cùng thở khói lưu huỳnh
function hangLaki(x0,x1,y0,y1,n,o={}){const {phun=1,khoi=1,shut=0,look=[0,0],t=T}=o;for(let i=0;i<n;i++){const u=i/(n-1),x=lerp(x0,x1,u),y=lerp(y0,y1,u),s=lerp(.34,1.15,u*u);if(khoi)smoke(x,y-110*s,{n:8,h:300*s,w:40*s,c:i%2?'#d8c94a':'#b8b85a',lean:90*s,t:t+i*.7});nui(x,y,s,{w:120,h:120,r:32,e:1.3,c:'#4a4f6a',lua:1,dn:.8*phun,seed:i+3,eyeR:13,eyeY:.42,shut:shut||undefined,look,smile:.1,bong:0});if(phun)daBay(x,y-120*s,t+i*.6,{n:5,v:260*s+160,xoe:.3,r:8*s+3,chu:1,g2:900,seed:i*3})}}
// máy đo cắm ngoài sườn núi: hộp, cần, đèn nháy, kim nhỏ
function mayDo(x,y,s,o={}){const {rung=.3,k=1,den=1}=o;at(x,y+(1-k)*70,0,s);softShadow(0,4,80,12,.35);line(0,0,0,-190,'#4a5a7a',10);poly([[0,-190],[54,-172],[0,-154]],DO);box(-64,-86,128,88,'#0c7f7c',12);box(-64,-92,128,82,NGOC,12);box(-50,-80,100,50,KEM,6);clip(()=>g.rect(-50,-80,100,50),()=>{g.beginPath();for(let i=0;i<=24;i++){const q=i/24;i?g.lineTo(-10+q*62,-55+clamp(amp1(T-q*.8,rung*20),-22,22)):g.moveTo(-10,-55+clamp(amp1(T,rung*20),-22,22))}pen('#e23350',4)});line(-54,-55,-10,-55+clamp(amp1(T,rung*20),-22,22),THAN,5);dot(44,-20,7,den&&frac(T*1.4)<.5?DO:'#5a2a3a');for(const d of[-1,1])line(d*44,-6,d*60,14,'#4a5a7a',10);done()}

// ==== src/10-khai-mac.js
// ===== CHƯƠNG 1: khai mạc, trọng tài, cái cốc, cái thang =====
KZ.enter({'san-dau':{type:'zoom',x:610,y:640,len:.8},'loi-hua':{type:'wipe',dir:'left',len:.6},'mot-coc':{type:'iris',x:960,y:760,len:.6},'bac-thang':{type:'push',dir:'up',len:.6}});
const khi=(t,a,b=.5)=>smooth((t-a)/b);                                        // 0→1 bắt đầu ở a
// núi vô địch của cảnh mở màn: hung hăng, đứng sau cái cốc
function nuiMo(x,y,s,o={}){nui(x,y,s,{w:560,h:760,r:78,e:1.9,c:'#8c2f5c',sh:'#561a4a',li:'#e0607a',seed:33,eyeR:44,eyeY:.45,mood:-1,smile:-.3,lua:1,...o})}
function daVaoCoc(t,a,b,o={}){const {n=9,sp=.95,cao=-140,r=26,tan=60}=o;for(let i=0;i<n;i++){const q=frac(t*sp/1.3+i/n),k=floor(t*sp/1.3+i/n),p=quad(a,[(a[0]+b[0])/2,cao+140*rand(i+k*3)],[b[0]+(rand(i*3+k)-.5)*2*tan,b[1]],q);for(let j=3;j>0;j--){const z=max(0,q-j*.022),w=quad(a,[(a[0]+b[0])/2,cao+140*rand(i+k*3)],[b[0]+(rand(i*3+k)-.5)*2*tan,b[1]],z);g.save();fade(.3-.07*j);dot(w[0],w[1],r*(1-.15*j),'#ff8a2e');g.restore()}cuc(p[0],p[1],r*(.7+.6*rand(i+k)),i+k*9,q*9,{nong:.95-q*.6})}}
function lang(y,o={}){const {x0=0,n=7,s=.5,den=1,seed=1,b=150}=o;for(let i=0;i<n;i++)nha(x0+i*b+(rand(seed+i)-.5)*40,y+10*rand(i+seed*3),s*(.8+.4*rand(seed+i*7)),{den:den&&rand(i+seed)>.3,c:['#c9718a','#b06a9a','#d98a6a'][i%3],mai:['#6a2458','#7a2a4a','#5a2a6a'][i%3]})}
function nhayVao(u,x0,x1,o={}){const {n=3,cao=150}=o,k=clamp(u),e=outCubic(k),h=abs(sin(e*PI*n))*cao*(1-e*.55),l=1-abs(sin(e*PI*n));return{x:lerp(x0,x1,e),dy:-h*(k<1),ep:k>0&&k<1?pow(l,6)*.9:u>=1&&u<1.25?.5*sin((u-1)*4*PI)*(1.25-u)*4:0}}
KZ.film({
'tran-coc'(s){const f=s.hit('already full'),st=s.hit('has not stopped'),k=s.on('Someone',1.4,-.9,inOut),z=s.on('has not stopped',.9,.2,inOut),lv=lerp(.5,1.02,smooth(s.t/(s.at('already full')+.2))),sk=st>-.1?16*exp(-max(0,st)*.8)+5:2.5,[ax,ay]=shake(sk);
  bg('#2a1150','#7a1f66','#e8473f','#ffab4d');glow(1300,520,1000,'#ff8a3a',.5);peaks(860,'#5a1d5e',{n:6,h:300,seed:8,snow:'',dx:120});
  camera(lerp(lerp(640,930,k),820,z)+ax,lerp(lerp(560,545,k),520,z)+ay,lerp(lerp(1.5,1.02,k),1.14,z));
  cot(1360,250,470,{w:150+40*z,k:1,du:1,nghieng:.12,sp:.16,c:['#2a0f3e','#5a2560','#a0456f'],set:z>0});
  nuiMo(1360,1000,1.02,{dn:.95,rung:.5+z,open:st>-.1?.9:.45,look:[-.8,.2],ep:.35*z*abs(sin(s.t*7))});
  hills(945,'#451650',{amp:24,seed:3});for(let i=0;i<13;i++)cayThong(-60+i*66+(i>5?760:0),985+14*rand(i),.55+.25*rand(i+3),'#5a2468');
  hills(1002,'#2f0f42',{amp:10,seed:6});
  daVaoCoc(s.t,[1330,240],[560,1000-262*2.1*lv],{n:z>.3?16:11,r:30,cao:-90,tan:170});coc(560,1000,2.1,{day:lv,nong:.9,tran:f>0?clamp(f/.7):0,lac:.25+z,seed:5});
  lang(1012,{x0:-40,n:3,s:.55,seed:3,b:120});lang(1012,{x0:880,n:4,s:.55,seed:9,b:130});
  const l=s.on('one cubic',.45,.1);if(l>0){tag(560,770,'1 km³',{p:l,size:104,b:NGOC2,r:-.04,pad:34})}
  done();leafy(-30,1130,1.1,.5,{a:'#1a0a30',b:'#3a1250'});leafy(1960,1140,1.2,-.5,{a:'#1a0a30',b:'#3a1250'});motes(26,{c:['#ffb04a','#ff6a2a'],dy:-.05,a:.8,r:7});vignette(.32)},
'san-dau'(s){const a=s.at('The players'),b=s.at('Whoever'),w=s.at('most rock'),k=inOut(s.t/2.4),z=khi(s.t,b,1);camera(960,lerp(lerp(330,560,k),610,z),lerp(lerp(1.5,1,k),1.12,z));sanVanDong({reo:.95,dx:lerp(-140,0,k)});
  denPha(-40,-60,lerp(500,300,sin(s.t)),900,190,.3);denPha(1960,-60,lerp(1420,1620,sin(s.t*.9)),900,190,.3);
  const L=[['tambora',960,820,.62,2300,.3],['helens',430,880,.68,-380,0],['krakatau',1480,890,.74,2320,.55],['stromboli',760,960,.72,-300,.8]];
  L.forEach(([n,x,y,sc,x0,d],i)=>{const u=(s.t-a+.35-d*.7)/1.15;if(u<=0)return;const q=nhayVao(u,x0,x,{cao:170}),nem=s.t-b-.55-i*.16,m=nem>0?abs(sin(nem*4.2)):0;tt(n,q.x,y+q.dy,sc,{ep:q.ep+m*.5,open:nem>0?.8:.35,look:nem>0?[0,-.8]:[(960-x)/700,.1],lua:1,bong:q.dy===0});if(u>1&&u<1.7)for(const d of[-1,1])puff(x+d*TT[n].w*sc*.9,y+6,(u-1)*1.3,{c:'#f0a070',r:60,rise:10,n:6});if(nem>0)daBay(q.x,dinh(y,sc,TT[n].h),nem,{n:7,v:700*sc+240,xoe:.3,r:17,seed:i*7,chu:1.25})});
  const rf=s.t<a+.2?1:1-khi(s.t,a+.2,.5);trongTai(960,lerp(1050,1010,rf),lerp(.72,1.05,rf),{rung:.2,rh:[118,-250+34*sin(s.t*9)],smile:.8,open:.5,look:[0,.1],nhay:rf*40*abs(sin(s.t*5))});
  if(s.t>b){const e=outBack((s.t-b)/.5);for(let i=0;i<4;i++)coc([600,1130,1690,240][i],[1046,1040,1010,1010][i],[.62,.66,.6,.6][i]*outBack((s.t-b-i*.1)/.45),{day:.15+.6*khi(s.t,b+.9,2),seed:i+3})}
  done();if(s.t<1.3){g.save();fade(1-s.t/1.3);for(let i=0;i<50;i++)box(rand(i)*W,frac(rand(i+3)+s.t*.5)*H,14,22,[NGOC,VANG,DO][i%3]);g.restore()}else for(let i=0;i<34;i++){at(rand(i)*W+30*sin(s.t*2+i),frac(rand(i+3)+s.t*.14)*(H+60)-30,s.t*3+i);box(-7,-10,14,20,[NGOC,VANG,DO][i%3]);done()}vignette(.25)},
'trong-tai'(s){const w=s.at('whistle'),c=s.at('a cup'),n=s.at('thin needle'),e=s.hit('no clear'),z=s.on('thin needle',.8,.3,inOut)*(1-khi(e,.5,.7)),v=outBack(s.t/.7),th=s.t>w-.15&&s.t<c-.2?1:0;
  camera(960,lerp(540,800,z),lerp(1,1.95,z),.015*sin(s.t*.8));g.save();g.translate(960,420);g.scale(1.7,1.7);g.translate(-960,-560);sanVanDong({reo:.25+.7*th,co:0,look:[0,.7],toi:.12});g.restore();glow(960,640,700,'#ffb060',.35);
  const q=max(0,1-abs(s.t-n-1.1)/1.2);trongTai(960+(s.t>s.at('nervous')-.1&&s.t<s.at('nervous')+.9?shake(16)[0]:0),lerp(1700,1062,v),2.75,{thoi:th,t:s.t+0,ep:s.t>s.at('small')&&s.t<s.at('small')+.45?1.5*sin((s.t-s.at('small'))/.45*PI):s.t>s.at('round')&&s.t<s.at('round')+.5?-1.1*sin((s.t-s.at('round'))/.5*PI):s.t>.35&&s.t<.9?.5*sin((s.t-.35)*11)*(1-(s.t-.35)/.55):th*.15*sin(s.t*30),coi:1,rung:lerp(.35,.95,z),look:z>.3&&e<.3?[.1,.95]:s.t<w?[.5*sin(s.t*2.2),.1]:[0,0],mood:z>.3?1:.2,smile:z>.3&&e<.4?-.25:.7,open:s.t<s.at('nervous')-.2?.35:0,moHoi:max(z,bump(s.t,s.at('nervous')-.2,s.at('nervous'),w-.4,w-.2)),lh:th?[-20,-214]:s.t<s.at('small')+.2?[-132,-236+30*sin(s.t*9)]:s.t<w-.3&&s.t>s.at('nervous')-.1?[-44,-206]:e>.2?[lerp(-128,-48,khi(e,.2,.4)),-92]:undefined,rh:s.t>c-.2&&z<.5?[128,lerp(-92,-210,khi(s.t,c-.2,.4))]:e>.2?[lerp(128,46,khi(e,.2,.4)),-104]:undefined,cam:s.t>c-.2&&z<.4?()=>coc(26,44,.5*outBack((s.t-c+.2)/.4)*(1-z),{day:0,bong:0}):undefined});
  done();if(th)for(let i=0;i<8;i++){const a=i/8*TAU;line(1190+cos(a)*30,470+sin(a)*30,1190+cos(a)*(50+30*frac(s.t*3)),470+sin(a)*(50+30*frac(s.t*3)),'#fff6c8',8)}
  vignette(.3)},
'loi-hua'(s){const a=s.at('Then somebody'),q=s.at('one question'),r=s.at('throw away'),big=smooth(s.t/2.2),z=khi(s.t,a,.9),z2=khi(s.t,r-.5,.6),X=lerp(300,1478,outCubic(clamp((s.t-a)/1.5))),Yk=398+0-70*pow((X-960)/960,2);
  camera(lerp(lerp(960,1380,z),960,z2),lerp(lerp(560,400,z),540,z2),lerp(lerp(1.04,1.75,z),1,z2));
  sanVanDong({reo:.1,co:0,look:s.t>a?[0,-.3]:[0,.5]});
  // bóng kẻ to nhất trùm khán đài
  g.save();fade(.93*(1-z));tt('tambora',960,lerp(1180,840,big),1.35,{c:'#2c1248',sh:'#1c0a34',li:'#ff8a4a',lua:1,mood:-1,smile:.5,look:[0,.8],bong:0,eyeR:34});g.restore();
  dim(lerp(.25,.5,z)*(1-z2*.6),'#160733');
  if(s.t<a+.4){cup(960,960,1.15);denPha(960,-80,960,960,230,.35*(1-z))}
  if(z>0){denPha(1100,-160,X,Yk+14,62,.6*(1-z2*.5),'#fff6d8');if(s.t>a+1.1)khan(1478,Yk+8,1.05,1,{look:[-.2,.4]});
    // tay giơ
    const h=s.on('one question',.4,.2);if(h>0){limb(1508,Yk-32,1536,lerp(Yk-34,Yk-116,h),44,44,-1,'#6d57c4',11);dot(1536,lerp(Yk-34,Yk-116,h),10,'#d9cfff');if(h>.6&&z2<.5){g.save();g.translate(1600,Yk-150);const e=outBack((h-.6)/.4);g.scale(e,e);dot(0,0,44,'#ffffff');poly([[-34,20],[-62,52],[-10,40]],'#ffffff');text(0,2,'?',62,{c:'#6d2a8a',w:900});g.restore()}}}
  done();
  if(z2>0){const u=s.t-r+.1,e=outCubic((s.t-r+.6)/.55),fl=max(0,u);dim(.35*z2);if(fl<=0)sachLuat(960,lerp(1400,600,e),2,{rot:.05*sin(s.t*8)});else{for(let i=0;i<12;i++){const v=fl*(1+rand(i));at(960+(rand(i*3)-.5)*1500*v,560-900*v+900*v*v+60*sin(v*6+i),v*5*(rand(i)-.5)*2,1);box(-60,-78,120,156,KEM,6);for(let j=0;j<4;j++)box(-42,-52+j*28,84*(.6+.4*rand(i+j)),8,'#c9ab8a',4);done()}for(let i=0;i<16;i++){const v=fl-.25-.7*rand(i+7);if(v<=0)continue;at(620+rand(i*5)*1240+70*sin(v*3.2+i),-120+430*v,.6*sin(v*3.2+i+1),.8);box(-60,-78,120,156,KEM,6);for(let j=0;j<4;j++)box(-42,-52+j*28,84*(.6+.4*rand(i+j)),8,'#c9ab8a',4);done()}sachLuat(960+820*fl,600-900*fl+900*fl*fl,2-fl*.5,{rot:fl*7})}
    trongTai(lerp(-200,430,outCubic((s.t-r+.7)/.6)),1100,1.7,{look:[.8,-.6],smile:.1,open:u>0?.8:0,mood:1,rh:u>0?[150,-250]:[128,-160],rung:.5})}vignette(.35)},
'mot-coc'(s){const a=s.at('wide'),b=s.at('deep'),c=s.at('tall'),d=s.at('Share it out'),e=s.at('bathtub');
  if(s.t<d+.1){const k=outCubic(s.t/1),z=khi(s.t,a-.2,1.4);camera(960,lerp(470,540,z),lerp(1.28,1,z));bg('#1f8fd0','#7fd8ee','#ffe9b0');glow(1500,220,420,'#fff6c8',.9);dot(1500,220,84,'#fffbe0');clouds(6,{y0:80,y1:300,s:.9,sp:.012});peaks(640,'#5aa7c0',{n:7,h:210,seed:4,snow:'#ffffff'});
    city(720,{c:'#2f6f9f',win:'#d8f6ff',n:20,h:170,seed:4,lit:.35,dx:20});box(-100,712,W+200,500,'#3fb27c');for(let i=0;i<7;i++)box(-100,720+i*i*11,W+200,8+i*3,'#349a72');
    softShadow(1010,985,760,60,.35);coc(960,980,2.75*lerp(.9,1,k),{day:.96*khi(s.t,c+.3,max(.8,d-c-.5)),nong:.3,seed:4,bong:0});
    // cây và nhà tí hon dưới chân cốc
    for(let i=0;i<22;i++){const x=40+i*92+30*rand(i),y=1000+50*rand(i+4);if(i%4===1)nha(x,y,.42,{c:'#ffe0a8',mai:'#e2574a'});else tree(x,y,.24+.08*rand(i),{c:i%3?'#1f9a6a':'#2fbf71',seed:i})}
    const L=(p,x,y,u,v)=>{if(p<=0)return;const q=outCubic(p),mx=lerp(x,u,q),my=lerp(y,v,q);line(x,y,mx,my,'#1b0b3a',16);line(x,y,mx,my,VANG,8);dot(x,y,13,VANG);dot(mx,my,13,VANG)};
    const p1=khi(s.t,a-.15,.5),p2=khi(s.t,b-.15,.5),p3=khi(s.t,c-.15,.5);L(p3,560,980,508,272);L(p1,652,226,1268,226);L(p2,1250,980,1420,860);
    tag(960,160,'1 km',{p:p1,size:64,b:'#7a2a8a',r:0});tag(1500,900,'1 km',{p:p2,size:64,b:'#7a2a8a',r:0});tag(390,620,'1 km',{p:p3,size:64,b:'#7a2a8a',r:0});done()}
  else{const u=s.t-d,k=outCubic(u/.8),z=khi(s.t,e,1.4);camera(lerp(960,820,z),lerp(540,640,z),lerp(1,1.16,z));bg('#ffcf7a','#ff9a6a','#e8567a');rays(960,120,{c:'#fff4c8',a:.25});
    for(let i=0;i<5;i++){const y=430+i*i*26+i*30;box(-200,y,2400,130+i*22,i%2?'#d9506f':'#e8687a')}
    const bon=(x,y,sc,j,full)=>{at(x,y,0,sc);softShadow(0,4,150,16,.35);const ni=(j*7+floor(2))%5;folk(ni,-10,-44,1.15,{look:[.2,.9],smile:.2,mood:.8,bong:0,lh:[-60,-70],rh:[70,-74]});if(full>0){for(let i=0;i<9;i++)cuc(-104+i*26,-118-16*sin((i+.5)/9*PI)*full+ (i%2?6:0),24*full,i+j*9,i,{nong:.15})}path('M-160-118H160C156-30 130 0 90 0H-90C-130 0-156-30-160-118Z','#ffffff');path('M40-118H160C156-30 130 0 90 0H20C70-20 60-80 40-118Z','#d5e2f5');box(-172,-130,344,24,'#ffffff',12);box(-172,-116,344,10,'#c3d3ec',5);for(const d2 of[-1,1])box(d2*92-12,-2,24,22,'#e8a93c',8);box(150,-196,14,80,'#e8a93c',6);box(118,-200,46,14,'#e8a93c',6);done()};
    for(let r=0;r<4;r++){const sc=[.42,.62,.9,1.35][r],y=[500,620,800,1040][r],n=[8,6,4,3][r];for(let i=0;i<n;i++){const x=(i+.5+(r%2)*.25)*W/n-(r%2)*40,dl=.12*r+.07*i,f=clamp((u-dl-.4)/.45);const yy=y-(1-outBack(clamp((u-dl*.6)/.4+.35)))*200;bon(x,yy,sc,r*9+i,smooth(f));if(f>0&&f<1)for(let q=0;q<4;q++)cuc(x+(q-1.5)*40*sc,lerp(y-700*sc-90,y-120*sc,clamp(f+q*.08)),20*sc,q+i,f*6,{nong:.3})}}done()}
  vignette(.2)},
'bot-da'(s){const a=s.at('Deep below'),b=s.at('As it rises'),c=s.at('tear it'),d=s.at('What flies'),e=s.at('foam');
  if(s.t<b){const z=inOut((s.t-a+.2)/(b-a));camera(lerp(960,960,z),lerp(560,900,z),lerp(1,1.75,z));bg('#3a1a6a','#a03a7a','#ff9a5a');clouds(5,{c:'#e87a8a',y0:60,y1:260,a:.6});peaks(700,'#6a2a72',{n:6,h:200,seed:3,snow:''});
    // lát cắt đất
    box(-200,700,2400,900,'#6a2f4e');for(let i=0;i<5;i++){g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2200;x+=80)g.lineTo(x,712+i*110+14*sin(x*.006+i*2));g.lineTo(2200,1500);g.closePath();fill(['#3f8f5a','#8a4256','#73324f','#5c2648','#481c42'][i])}
    nuiMo(960,716,.78,{look:s.t<a?[.7*sin(s.t*3),-.2]:[0,1],smile:-.1,open:s.t<a?.3:.1,mood:1,lua:.3,rung:.2*z,bong:0,eyeY:.6,gap:5.4,mieng:0});
    box(938,150,44,900,'#ff7a2a');box(948,140,24,900,'#ffc04a');glow(960,1060,560,'#ff6a2a',.8);blob(960,1060,330,'#d8322f',{sy:.62,n:14,seed:4});blob(960,1056,296,'#ff6a26',{sy:.62,n:14,seed:4});blob(940,1040,220,'#ffa83a',{sy:.55,n:12,seed:6});
    for(let i=0;i<46;i++){const an=rand(i)*TAU,q=sqrt(rand(i+9));const x=960+cos(an)*q*270+8*sin(s.t+i),y=1058+sin(an)*q*150+8*cos(s.t*1.2+i),r=4+7*rand(i+3)*z;dot(x,y,r,'#fff0b8');dot(x-r*.3,y-r*.3,r*.3,'#ffffff')}
    for(let i=0;i<14;i++){const rx=rand(i)*1900;if(abs(rx-960)<390)continue;rock(rx,800+rand(i+5)*330,20+24*rand(i+2),{c:'#7a3a5a',seed:i})}done()}
  else if(s.t<d){const u=(s.t-b)/(d-b),v=s.t-b,br=khi(s.t,c,.4);bg('#7a1c3e','#a62a3e','#5a1438');for(let i=0;i<14;i++){const y=frac(i/14+v*.34)*1500-200;for(const sd of[-1,1]){const x=960+sd*(620+60*rand(i+sd));at(x,y,rand(i)*3);rock(0,0,120+60*rand(i+9),{c:'#6a2548',seed:i*3+sd});done()}}
    g.beginPath();g.moveTo(440,-50);for(let y=-50;y<=1130;y+=60)g.lineTo(440+50*sin(y*.008+v*2.1)+ -20,y);g.lineTo(1480,1130);for(let y=1130;y>=-50;y-=60)g.lineTo(1480+50*sin(y*.007+v*2.4+2),y);g.closePath();fill(hgrad(440,1480,'#c8283a','#ff7a2a','#ffb23a','#ff7a2a','#c8283a'));
    // bọt phình dần khi lên
    for(let i=0;i<46;i++){const q=frac(rand(i)+v*(.22+.2*rand(i+4))),x=500+920*rand(i*3.1)+24*sin(v*2+i),y=1180-q*1330,r=(10+30*rand(i+7))*(.35+1.5*q)*(1+u*1.5);if(br>0&&q>.55-.2*br)continue;dot(x,y,r,'#ffe08acc');ring(x,y,r,'#fff6cf',max(3,r*.1));dot(x-r*.34,y-r*.36,r*.22,'#ffffff')}
    if(br>0){const j=s.t-c;for(let i=0;i<48;i++){const an=-PI/2+(rand(i)-.5)*2.7,ds=(120+900*rand(i+2))*outCubic(j/1.1)+40*rand(i+5);cuc(960+cos(an)*ds+(rand(i+8)-.5)*700,620+sin(an)*ds*.8,40+56*rand(i+3),i,j*4*(rand(i)-.5)*2,{c:'#7a3a5a',nong:.8})}shock(960,430,j,{r:1000,c:'#fff3b8',w:60})}
    speedLines({ang:PI/2,a:.2+.3*u,sp:1.6,c:'#fff0b8',n:22});vignette(.4,'#3a0a2a')}
  else{const u=s.t-d,z=khi(s.t,e-.3,.8);bg('#2a5a9a','#5fb3d8','#ffdca0');clouds(6,{y0:500,y1:900,s:1.5,a:.9});cot(1560,1180,760,{w:170,k:1,c:['#3a2350','#6d4478','#b07a9a'],nghieng:-.05});daBay(1500,520,u+1.4,{n:14,v:900,xoe:.8,r:22});
    // viên đá bọt đầy lỗ, nhẹ tênh trên đầu ngón tay trọng tài
    const y=lerp(-260,404,outBack(u/.8))+8*sin(s.t*2.4);trongTai(660,1240,2.3,{look:[.8,-.9],open:.5,smile:.8,rung:.35,rh:[128,lerp(-120,-276,khi(u,.3,.5))],lh:[-140,-120+10*sin(s.t*5)]});at(lerp(1400,1000,outCubic(u/.8)),y,.06*sin(s.t*1.6)+(1-clamp(u/.8))*4,lerp(1,1.12,z));
    const pp=blobPts(0,0,250,{n:11,amp:.12,seed:5,t:0,sy:.8});smoothPts(pp);fill('#b7a3c4');clip(()=>{const n=pp.length;g.moveTo((pp[n-1][0]+pp[0][0])/2,(pp[n-1][1]+pp[0][1])/2);for(let i=0;i<n;i++){const p=pp[i],q=pp[(i+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}},()=>{dot(-60,-70,250,'#dccde3');for(let i=0;i<44;i++){const an=i*2.4,q=26+i*5.2,r=11+19*rand(i+2);const x=cos(an)*q,yy=sin(an)*q*.8;if(hypot(x/110,(yy-6)/66)<1)continue;dot(x,yy,r,'#8f7aa2');dot(x+r*.14,yy+r*.18,r*.8,'#6d5882')}});eyes(0,-14,32,{look:[-.2,.9],gap:2.5,bc:THAN});mouth(0,42,50,{smile:.8,open:.35,c:THAN});done();vignette(.2)}},
'bac-thang'(s){const a=s.at('ladder'),b=s.at('Each big'),c=s.at('ten times'),d=s.at('Remember'),e=s.at('silly'),S=[70,150,323,695,1494,3212,6900],X=[0];S.forEach((v,i)=>X.push(X[i]+v*1.16));
  if(s.t<b-.1){// chiếc thang thật dựng vào sườn núi, nhìn từ dưới lên
    const k=s.t/b,leo=clamp((s.t-.25)/(b-.3));bg('#0d6b78','#1fae9e','#c6f0a8');camera(lerp(900,980,k),lerp(700,430,k),lerp(1.3,1.12,k),-.05);glow(1500,200,600,'#fff6b0',.6);clouds(6,{c:'#d9fbe8',y0:-60,y1:380,a:.8});peaks(980,'#1f8a88',{n:6,h:260,seed:4,snow:''});nui(1330,1130,2.35,{w:400,h:520,r:70,c:'#b3473f',seed:19,look:[-.7,.1],shut:undefined,smile:.4,eyeY:.36,bong:0,lua:1});daBay(1330,1130-520*2.35,s.t+1,{n:6,v:500,xoe:.4,r:18,chu:1.2});
    const A=[620,1180],B=[1130,-140],P=q=>[lerp(A[0],B[0],q),lerp(A[1],B[1],q)];for(const d of[-86,86])line(A[0]+d,A[1],B[0]+d*.72,B[1],'#5a2a3a',34),line(A[0]+d-5,A[1],B[0]+d*.72-5,B[1],'#ffc86a',18);for(let i=0;i<9;i++){const[x,y]=P(.06+i*.115),w=86*(1-.28*(.06+i*.115));line(x-w,y,x+w,y,'#5a2a3a',28);line(x-w,y-4,x+w,y-4,i<=leo*6?DO:'#ffc86a',15)}
    const n=leo*6,q=.1+floor(n)*.115+.115*smooth(frac(n)),[x,y]=P(q);trongTai(x-6,y+26,1.02,{look:[.5,-.9],di:0,rung:.35,smile:.4,mood:.6,open:.3,ng:.1,lh:[-74+0,-262+60*frac(n)],rh:[86,-300+80*frac(n+.5)],ep:.3*sin(n*TAU)*(leo<1)});done();tag(430,210,'VEI',{p:khi(s.t,a-.2,.4),size:96,b:'#7a2a8a',r:-.03})}
  else if(s.t>e-.3){// đứng dưới chân khối kế tiếp mà ngước lên mãi
    const u=s.t-e+.3,k=inOut((u-.35)/(s.d-e-.35)),cy=lerp(620,-4300,k),h=clamp(-cy/4300),M=(a,b)=>mix(a,b,h);bg(M('#1fae9e','#0a0830'),M('#8fe0c0','#1f1a5a'),M('#d8f6b0','#5a3a8a'));if(h>.45)stars({n:120,a:(h-.45)*1.8});camera(960,cy,1);
    for(let i=0;i<14;i++)cloud(120+rand(i)*560,-260-i*170,.9+rand(i+3),'#ffffff');for(let i=0;i<5;i++){const x=120+i*90+50*sin(s.t+i),y=-120-i*60;curve(x-22,y-8,x-8,y-20,x,y,'#0c4a5a',6);curve(x,y,x+8,y-20,x+22,y-8,'#0c4a5a',6)}moon(300,-4150,90,{c:'#f4ecd8'});
    box(700,-4700,1500,5700,'#e0573a');box(700,-4700,40,5700,'#ff9a5a');clip(()=>g.rect(740,-4700,1500,5700),()=>{for(let r=0;r<44;r++)if(abs(1000-r*132-cy)<760)for(let c=0;c<9;c++)rock(800+c*150+(r%2)*70,1000-r*132,84,{c:['#f0774a','#d84a3f','#c23a48'][(r*2+c)%3],seed:r*7+c})});
    eyes(1330,-4330,150,{gap:2.7,look:[-.6,.9],bc:THAN,mood:.3});mouth(1330,-4060,320,{smile:.8,c:THAN});box(-200,960,2400,500,'#0d5563');box(-200,960,2400,16,'#4fd6b0');for(let i=0;i<8;i++)tree(60+i*80,966,.3,{c:'#1f8a88',seed:i});trongTai(560,1000,.5,{look:[.7,-1],mood:1,open:.7,rung:.6,ng:-.12,lh:[-90,-60],rh:[60,-330]});done();const v=clamp((s.t-e-.05)/.35);if(v>0&&k<.98)tag(330,200,'×10',{p:v,size:130,b:DO,r:-.06,pad:36})}
  else{
  // vị trí bậc hiện tại (số thực): camera lùi theo cấp số nhân
  const lv=khi(s.t,b,.8)+khi(s.t,c,.8)+khi(s.t,d,.8)+khi(s.t,e-.25,.8)*1.0+khi(s.t,e+.55,.9)*.8,i0=min(5,floor(lv)),f=lv-i0,sz=S[i0]*pow(S[i0+1]/S[i0],f),z=430/sz,cx=lerp(X[i0]+S[i0]*.4,X[i0+1]+S[i0+1]*.4,f),gy=900;
  bg('#0d6b78','#1fae9e','#c6f0a8');glow(1500,260,600,'#fff6b0',.6);clouds(6,{c:'#d9fbe8',y0:60,y1:380,a:.75,sp:.01});for(let j=0;j<3;j++)peaks(gy-20+j*8,['#2a9a92','#1f8a88','#15777d'][j],{n:6-j,h:330-j*70,seed:j*4+2,snow:'',dx:cx*z*.12*(j+1)%320});
  box(-10,gy,W+20,300,'#0d5563');box(-10,gy,W+20,16,'#4fd6b0');for(let i=0;i<16;i++)box(frac(i/16-cx*z/1920/1.2)*2200-140,gy+40+(i%4)*32,90,8,'#0a4753',4);
  const sx=x=>W*.47+(x-cx)*z;S.forEach((v,i)=>{const x=sx(X[i]),w=v*z;if(x>W+50||x+w<-80||w<3)return;const dp=w*.14;poly([[x,gy-w],[x+dp,gy-w-dp],[x+w+dp,gy-w-dp],[x+w,gy-w]],'#ffb04a');poly([[x+w,gy-w],[x+w+dp,gy-w-dp],[x+w+dp,gy-dp],[x+w,gy]],'#8a2a4a');box(x,gy-w,w,w,'#e0573a');
    clip(()=>g.rect(x,gy-w,w,w),()=>{for(let r=0;r<6;r++)for(let k=0;k<6;k++)rock(x+(k+.5+(r%2)*.4)*w/6,gy-w+(r+.5)*w/6,w*.098,{c:['#f0774a','#d84a3f','#c23a48'][(r*2+k+i)%3],seed:r*7+k+i})});if(w>90){eyes(x+w*.5,gy-w*.6,w*.085,{gap:2.7,look:[lv-i>.4?.8:0,-.4],seed:i,bc:THAN});mouth(x+w*.5,gy-w*.42,w*.18,{smile:.7,open:i===i0?.4:0})}});
  // trọng tài nhảy từ bậc này lên bậc kia
  const h0=S[i0]*z,h1=S[i0+1]*z,x0=sx(X[i0]+S[i0]*.5),x1=sx(X[i0+1]+S[i0+1]*.5),yy=gy-lerp(h0,h1,f)-sin(f*PI)*130-h0*.07;trongTai(lerp(x0,x1,smooth(f)),yy,.62,{look:[.7,f>0?-.8:.2],rung:.3,open:f>.1&&f<.9?.7:.2,mood:s.t>e?1:0,lh:f>.05&&f<.95?[-130,-250]:undefined,rh:f>.05&&f<.95?[130,-250]:undefined,di:0});
  // mũi tên ×10
  for(const [q,m] of [[c,1],[d,2]]){const p=clamp((s.t-q)/.4)*(1-khi(s.t,q+1.25,.3));if(p>0){const u=1160;at(1330,190+0*m,0,1);tag(0,0,'×10',{p,size:120,b:DO,r:-.05,pad:36});done()}}}
  vignette(.22)},
});

// ==== src/20-vong-loai.js
// ===== CHƯƠNG 2: vòng loại — Stromboli, St Helens =====
KZ.enter({'stromboli':{type:'wipe',dir:'up',len:.6},'stromboli-diem':{type:'zoom',x:900,y:800,len:.7},'helens':{type:'push',dir:'left',len:.6},'helens-diem':{type:'fade',len:.8,c:'#6d6a80'}});
const kimTo=(t,k,x,y,s,o={})=>{                         // cửa sổ kim phóng to: trống giấy chạy, kim giật
  if(k<=0)return;const {bien=()=>1,w=760,h=330,vien=NGOC}=o;at(x,y,-.02,s*outBack(k));box(-w/2-26,-h/2-20,w+52,h+52,'#0d052466',40);box(-w/2-26,-h/2-26,w+52,h+52,vien,40);box(-w/2,-h/2,w,h,KEM,22);clip(()=>g.roundRect(-w/2,-h/2,w,h,22),()=>{box(-w/2,-h/2,w,42,'#e9d3a8');box(-w/2,h/2-42,w,42,'#e9d3a8');for(let i=0;i<9;i++)line(-w/2+frac(i/9-t*.25)*w,-h/2,-w/2+frac(i/9-t*.25)*w,h/2,'#eed9ae',5);line(-w/2,0,w/2,0,'#e6c894',4);
    g.beginPath();for(let i=0;i<=90;i++){const q=i/90,u=t-q*1.6,yy=clamp(amp1(u,bien(u)*h*.42),-h*.44,h*.44);i?g.lineTo(-40+q*(w/2+40),yy):g.moveTo(-40,yy)}pen('#e23350',10)});const yy=clamp(amp1(t,bien(t)*h*.42),-h*.44,h*.44);line(-w/2-10,0,-40,yy,THAN,16);dot(-w/2-10,0,30,'#e8a93c');dot(-w/2-16,-6,10,'#ffe08a');dot(-40,yy,16,'#e23350');done()};
const outQuadA=q=>{q=clamp(q);return 1-(1-q)*(1-q)};
const star3=(x,y,r,c)=>poly(Array.from({length:14},(_,i)=>{const a=i/14*TAU,k=i%2?r*.62:r;return[x+cos(a)*k,y+sin(a)*k]}),c); // ngọn thông nhìn từ trên
const daoDa=(x,y,s,c='#3d2a5e')=>{at(x,y,0,s);path('M-330 20C-280-34-200-20-150-46C-60-70 60-66 150-44C210-24 290-30 330 20C260 52-250 54-330 20Z',c);path('M-250 0C-200-26-120-30-60-44C-120-14-180 4-250 0Z',lite(c,.2));g.save();fade(.8);curve(-350,26,0,74,350,26,'#ffffff',9);g.restore();done()};
KZ.film({
'stromboli'(s){const a=s.at('Stromboli'),b=s.at('It spits'),c=s.at('all day'),d=s.at('thousand years'),v=s.t<c-.1?0:(s.t-c+.1)*1.05,dem=.5+.5*cos(v*PI),z=khi(s.t,b,.8)*(1-khi(s.t,c-.2,.8));  // dem: 1 đêm, 0 ngày
  const M=(n,m)=>mix(m,n,dem);bg(M('#141048','#2f9fe0'),M('#3b2470','#8fdcf0'),M('#d8507a','#ffeab0'));if(dem>.3)stars({n:110,a:(dem-.3)/.7});
  const an=v*PI+.42;for(const k of[0,1]){const q=an+(k?0:PI),mx=960-820*sin(q),my=880-760*cos(q);if(my<900){if(k){glow(mx,my,190,'#fff0c0',.5);moon(mx,my,66,{c:'#f4ecd8'})}else{glow(mx,my,360,'#ffe28a',.9);dot(mx,my,86,'#fff3b0')}}}
  clouds(4,{c:M('#6a4a9a','#ffffff'),y0:120,y1:330,a:.75,sp:.012});
  camera(lerp(960,980,z),lerp(540,600,z),lerp(1,1.28,z));const nh=max(0,s.t-.2)%1.5,no=s.t>b-.2?nh:nh,ep=no<.18?no/.18:max(0,1-(no-.18)/.25)*-.6,xi=lerp(1700,980,outBack(s.t/1));
  const sy=812+4*sin(s.t*1.5);bien2(760,M('#1c4a8a','#25b0c8'),{toi:M('#101a4e','#0d6f96'),sang:M('#ff9a6a','#ffffff'),n:3});
  tt('stromboli',xi,sy,1.55,{c:M('#5a4a96','#8a6aa8'),dn:.62,lua:1,ep:ep,open:no<.5?.9:.15,look:no<.5?[0,-.7]:[.4*sin(s.t),.1],smile:.8,shut:no>.15&&no<.3?.6:undefined,tay:s.t>a-.2&&s.t<b?[[-190,-250+24*sin(s.t*10)],[190,-120]]:undefined,bong:0});
  const vy=dinh(sy,1.55,300);for(let j=0;j<2;j++)daBay(xi,vy,no+j*1.5,{n:12,v:900,xoe:.42,r:21,chu:.35,tat:.35,seed:floor(max(0,s.t-.2)/1.5)*5-j*5+3});puff(xi,vy-30,no,{c:M('#7a5a9a','#e8dcef'),r:120,rise:170,dur:1.4,n:10});if(no<.5)glow(xi,vy,300,'#ffb04a',.7*(1-no*2));
  daoDa(xi,sy+8,1.3,M('#3d2a66','#7a5a7a'));for(let i=0;i<5;i++)nha(xi-250+i*36,sy+2,.24,{c:'#ffffff',mai:'#d8604a',den:dem>.5});
  bien2(845,M('#1a3f82','#1fa0c0'),{toi:M('#0e1546','#0a5f88'),sang:M('#ff9a6a','#ffffff'),n:7});
  // hơn nghìn năm thuyền qua lại
  const W3=[[0,c-.3,2.6],[1,c+.9,2.6],[2,d-.4,2.4]];thuyen(lerp(2300,1500,khi(s.t,0,3))-60*s.t,1000,.95,0,{dir:-1});W3.forEach(([k,t0,dr],i)=>{const q=(s.t-t0)/dr;if(q>0&&q<1.4)thuyen(lerp(-260,1500,q),[960,985,975][i],1.1,k)});
  done();const p=khi(s.t,d-.15,.45);tag(1500,190,'1,000+ years',{p,size:84,b:'#c62f5a'});vignette(.28)},
'stromboli-diem'(s){const a=s.at('Nothing'),b=s.at('borrows a light'),c=s.at('looks again'),d=s.at('There'),e=s.at('Lovely'),out=khi(s.t,e-.25,.7),li=khi(s.t,b,.7);
  if(out<1){bg('#241058','#52256f','#a8406a');g.save();fade(.5);for(let i=0;i<6;i++)glow(rand(i)*W,rand(i+4)*700,300,'#ff8a5a',.4);g.restore();
    const cx=960+40*sin(s.t*.6);// mắt khổng lồ nhìn qua thành cốc
    const loi=khi(s.t,c-.2,.5);at(cx,470,0,lerp(1.1,1.45,loi));trongTai(0,820,3.4,{look:s.t<a?[.8*sin(s.t*2.6),.7]:s.t<b?[0,0]:[.12,.85],smile:s.t>a&&s.t<b?-.4:.4,mood:.8,rung:.2,open:s.t>d-.1?.5:0,soc:1,coi:0});done();
    g.save();fade(.32);bg('#cdf3ff');g.restore();poly([[180,-40],[420,-40],[330,1120],[90,1120]],'#ffffff33');poly([[1560,-40],[1640,-40],[1560,1120],[1490,1120]],'#ffffff40');
    for(let i=0;i<5;i++){const y=170+i*170;line(0,y,i%2?250:380,y,'#ffffff',16)}
    // đáy cốc
    oval(960,1130,1180,290,'#e9fbff');oval(960,1140,1130,262,'#7fc4dc');oval(960,1150,1090,240,'#a9e4f2');
    const lx=lerp(1900,1240,outCubic(li)),ly=lerp(160,520,outCubic(li));if(li>0){g.save();fade(.5*li);poly([[lx-30,ly+120],[lx+10,ly+130],[1330,1010],[860,1010]],lgrad(lx,ly,1100,1010,'#fff3a0',alpha('#fff3a0',.25)));oval(1095,1010,240,44,'#fff7c8');g.restore()}
    const nho=lerp(.5,1,li);cuc(1095,1002,24*nho,7,.4,{nong:.6*li,c:'#7a4a66'});cuc(1140,1008,13*nho,5,1,{nong:.5*li});cuc(1058,1010,10*nho,9,1,{nong:.5*li});
    if(li>0)dom(lx,ly,1.25,{dir:-1,look:[.7,.9],glow:1,open:s.t>d-.1?.7:.1,rh:[96,70],lh:[-70,64]});
    const q=s.t-d;if(q>-.1){ring(1098,1000,lerp(170,74,outBack((q+.1)/.4)),VANG,14);spark(1130,960,60*bump(q,0,.2,.8,1.1),'#ffffff',q)}
    if(s.t>a-.1&&s.t<b+.1)for(let i=0;i<3;i++)motes(6,{seed:i*9,r:9,c:'#ffffff',a:.7,y0:500,h:500})}
  if(out>0){g.save();if(out<1){g.beginPath();g.arc(1098,1000,max(.01,out*2200),0,TAU);g.clip()}const u=s.t-e;camera(960,560,1.12);sanVanDong({reo:.8,dx:60});const jp=abs(sin(u*5.2));tt('stromboli',700,940-jp*46,1.35,{open:.9,smile:1,ep:jp<.25?.5:-.2,look:[.6,-.1],lua:1,bong:0,tay:[[-190,-290+20*sin(s.t*13)],[190,-290+20*sin(s.t*13+1)]]});daBay(700,dinh(940,1.35,300)-jp*46,max(0,u+.7),{n:8,v:760,xoe:.4,r:16,chu:1});trongTai(1290,970,1.5,{look:[-.8,-.1],smile:1,open:.4,rung:.25,lh:[-134,-214],cam:null});coc(1560,985,1.1,{day:0});cuc(1560,972,12,7,.4,{nong:.7});done();g.restore()}vignette(.3)},
'helens'(s){const a=s.at('swelling'),b=s.at('more than'),k=khi(s.t,a-.4,1.1),n=s.t-b,ph=30*khi(s.t,s.at('For weeks'),1.2)+44*khi(s.t,a,.8)+18*khi(n,.2,.3)+18*khi(n,.9,.3)+18*khi(n,1.6,.3);
  camera(lerp(1010,800,k),lerp(540,520,k),lerp(1.02,1.42,k));bg('#5a8fd8','#a8c8f0','#ffd6d8','#ffb8b0');glow(330,260,460,'#fff2d0',.8);dot(330,260,72,'#fff8e0');clouds(5,{y0:90,y1:300,s:1.1,a:.9,sp:.008});peaks(690,'#8fa6d6',{n:8,h:180,seed:12});hills(690,'#4a8f9a',{amp:26,seed:2});
  const jl=s.t<.8?1-s.t/.8:0;tt('helens',1040,740+60*jl,1.62,{phong:ph,rung:.1+.25*(n>0),look:n>0?[-.9,.1]:[.3*sin(s.t),0],mood:n>0?1:0,smile:n>0?-.35:.8,open:n>.2?.35:0,shut:s.t<a&&s.t>1&&s.t<2.4?.9:undefined,cay:0,bong:0});
  const bx=1040-(TT.helens.w*.31+ph)*1.62;
  hills(742,'#2f7a78',{amp:14,seed:5});for(let i=0;i<26;i++)cayThong(-40+i*80,770+14*rand(i),.7+.25*rand(i+2),i%2?'#1f6f6a':'#2a8272');
  // hồ soi bóng
  box(-200,790,2400,400,'#6aa6d8');g.save();g.beginPath();g.rect(-200,792,2400,400);g.clip();fade(.4);g.translate(0,1556);g.scale(1,-1);tt('helens',1040,740,1.62,{phong:ph,bong:0,mat:0});g.restore();for(let i=0;i<20;i++)box(rand(i)*2000-60+20*sin(s.t+i),806+rand(i+5)*280,120+150*rand(i+2),5,'#ffffff88',3);
  for(let i=0;i<9;i++)cayThong(-60+i*70+(i>4?1500:0),1010+40*rand(i),1.25+.5*rand(i+2),'#14525a');
  // thước đo mỗi ngày
  if(k>.5){const y0=430,x1=1040-150*1.62;g.save();fade((k-.5)*2);for(let i=0;i<4;i++){const on=n>.1+i*.7-.7;if(!on)continue;const xx=bx+((3-i)*18-4)*1.62*1;line(xx-14,y0-120,xx-14,y0+30,i===3||n<.1+(i+1)*.7-.7?DO:'#ffffff',8)}g.restore();arrow(x1-40,y0-170,bx-60,y0-170,DO,16,khi(s.t,b,.5));tag(bx-20,y0-240,'+1 m / day',{p:khi(s.t,b+.1,.4),size:50,b:'#c62f5a'})}
  {const tx=lerp(330+150*smooth(s.t/4),430,k),ty=lerp(1015,884,k),ts=lerp(1,.62,k);if(k<1){g.save();fade(1-k);path('M'+(tx-170)+' '+(ty-34)+'Q'+tx+' '+(ty+10)+' '+(tx+170)+' '+(ty-34)+'L'+(tx+120)+' '+(ty+46)+'Q'+tx+' '+(ty+64)+' '+(tx-120)+' '+(ty+46)+'Z','#b8543f');g.restore()}trongTai(tx,ty,ts,{look:[.9,-.4],mood:.7,smile:.1,rung:.15+.75*khi(s.t,a,.6),rh:[140,-190],moHoi:k,bong:k>.9});if(k<1){g.save();fade(1-k);path('M'+(tx-178)+' '+(ty-30)+'Q'+tx+' '+(ty+16)+' '+(tx+178)+' '+(ty-30)+'L'+(tx+124)+' '+(ty+46)+'Q'+tx+' '+(ty+64)+' '+(tx-124)+' '+(ty+46)+'Z','#e0765a');g.restore();for(let i=0;i<5;i++)curve(tx-250-i*46,ty+44+i*5,tx-230-i*46,ty+38,tx-196-i*40,ty+46+i*4,'#ffffff99',5)}}
  done();vignette(.2,'#1a2a5a')},
'helens-no'(s){const a=s.at('An earthquake'),b=s.at('slides away'),c=s.at('fires sideways'),j=s.t-b,u=s.t-c,sk=(s.t>a?6:0)+(u>0?26*exp(-u*.9):0),[ax,ay]=shake(sk);
  if(s.t>a+.75&&s.t<b-.05){// sát mặt khối phồng: vết nứt toác ngang sườn băng
    const v=s.t-a-.75,q=clamp(v/(b-a-.9)),[cx,cy2]=shake(12);bg('#4a6fae','#a8a4d8');camera(lerp(880,960,q)+cx,540+cy2,lerp(1.05,1.22,q),-.08);path('M-300 1400L-300 1010C300 940 420 520 760 330C1040 180 1260 120 1700-60L2300-200V1400Z','#5f7fae');path('M-300 1400L-300 1130C340 1040 520 700 860 520C1200 380 1500 300 2300 60V1400Z','#4a679a');path('M560 480C760 330 1100 170 1700-60L2300-200V420C1900 480 1760 420 1500 560C1360 500 1200 660 1040 620C900 720 760 600 640 660Z','#ffffff');path('M860 520C1040 440 1300 340 2300 60V420C1900 480 1760 420 1500 560C1360 500 1200 660 1040 620Z','#c8d6f4');
    const P=[[470,640],[640,520],[760,540],[900,400],[1060,420],[1200,290],[1380,290],[1560,150],[1760,110]],n=max(2,1+Math.ceil(q*2.2*8)),L=P.slice(0,min(9,n)),w=10+64*q;poly([...L.map((p,i)=>[p[0],p[1]-w*(.3+.4*(i%2))]),...L.slice().reverse().map((p,i)=>[p[0]-w*.3,p[1]+w*(.5+.3*(i%2))])],'#1f2a55');poly([...L.map(p=>[p[0]-4,p[1]+2]),...L.slice().reverse().map(p=>[p[0]-w*.2,p[1]+w*.4])],'#0f1638');
    for(let i=0;i<30;i++){const f=frac(v*.8+rand(i)),x=lerp(1500,300,rand(i+3))-260*f,y=lerp(190,640,1-(x+260*f-300)/1200)+520*f*f+40;cuc(x,y,14+30*rand(i+5),i,-f*8,{c:i%3?'#ffffff':'#8fa4cc'});dot(x+24,y-20,(20+30*rand(i))*f,'#ffffff77')}done();vignette(.3);return}
  if(u>.95){// nhìn thẳng từ trên: cả khu rừng bị chải rạp theo hình quạt
    const v=u-.95,R=lerp(420,1500,outQuadA(v/1.15));bg('#2f7a68');camera(lerp(1040,900,v/1.4),540,lerp(1.18,1,v/1.4),.04);for(let i=0;i<30;i++)oval(rand(i)*2100-60,rand(i+5)*1200-40,150,80,i%2?'#2a7060':'#38866f');const O=[1760,540],T2=[];for(let r=0;r<13;r++)for(let c=0;c<20;c++)T2.push([c*98-30+(r%2)*48+20*rand(r*20+c),r*92-10+20*rand(r+c*3)]);
    for(const[x,y]of T2){const dd=hypot(x-O[0],y-O[1]),an=atan2(y-O[1],x-O[0]),k=clamp((R-dd)/120);if(dd<250)continue;if(k<=0){for(let i=0;i<3;i++)star3(x,y,44-i*13,['#12464c','#1c5f62','#2a8272'][i])}else{at(x,y,an);g.scale(1.45,1.45);box(-10,-5,92*k+14,11,'#7a5a56',4);for(let i=0;i<4;i++)poly([[18+i*17,-24+i*4],[48+i*17,0],[18+i*17,24-i*4]],i%2?'#6a8f7a':'#4f7466');done()}}
    for(let i=0;i<80;i++){const an=PI+(i/79-.5)*2.5,rr=R+40*sin(i*2.3+s.t*6)-40*rand(i),x=O[0]+cos(an)*rr,y=O[1]+sin(an)*rr;dot(x+10,y+14,86,'#33293f')}for(let j=0;j<3;j++)for(let i=0;i<70;i++){const an=PI+(i/69-.5)*2.5,rr=R-j*36+34*sin(i*2.3+s.t*6+j),x=O[0]+cos(an)*rr,y=O[1]+sin(an)*rr;dot(x,y,76-j*16,['#6f5f78','#94849a','#c0b0c0'][j])}for(let i=0;i<40;i++){const an=PI+(rand(i)-.5)*2.4,rr=frac(rand(i+3)+s.t*1.4)*R;g.save();fade(.5);line(O[0]+cos(an)*rr,O[1]+sin(an)*rr,O[0]+cos(an)*(rr+130),O[1]+sin(an)*(rr+130),'#e8dce4',9);g.restore()}
    for(let i=0;i<4;i++)blob(O[0]+30,O[1],300-i*62,['#4a5a86','#6f7fae','#3a3448','#ff8a3a'][i],{seed:3+i,n:14,amp:.1,t:0});done();vignette(.3);return}
  bg('#4a6fae','#b8a4d0','#ffb09a');camera(lerp(960,820,khi(s.t,c,.5))+ax,540+ay,lerp(1.04,1.12,khi(s.t,b,.6)));clouds(4,{y0:80,y1:250,a:.7});peaks(720,'#7f8fc4',{n:8,h:170,seed:12});
  const sl=smooth(j/1.1),ox=1240,oy=790;if(u>0)cot(ox-40,dinh(oy,1.7,400,.2),520*1,{w:130,k:clamp(u/1.1),c:['#3a3448','#6d6478','#a89cab'],lua:'#ff8a4a',du:1});
  tt('helens',ox,oy,1.7,{phong:lerp(84,0,clamp(sl*2)),cat:u>0?.17:0,tuyet:u>0?lerp(.52,.2,clamp(u/.5)):.52,rung:s.t>a?1:.2,mood:1,look:[-.8,.2],smile:-.4,open:s.t>a?.8:.2,lua:u>0?1:0});
  if(s.t>a&&sl<.5)for(let i=0;i<12;i++){const q=frac((s.t-a)*.62+rand(i)),x=ox-70-q*330-60*rand(i+3),y=oy-560+q*q*300+q*220-40*abs(sin(q*14));dot(x+20,y-10,(16+24*rand(i))*q,'#f3eefa88');cuc(x,y,12+20*rand(i+5),i,-q*14,{c:i%3?'#e3ebfa':'#5a719c'})}
  if(sl>0){g.save();fade(sl*1.4);path(`M${ox-60} ${oy-600}L${ox-20} ${oy-560}L${ox-70} ${oy-440}L${ox-30} ${oy-330}L${ox-150} ${oy-170}L${ox-210} ${oy-60}L${ox-420} ${oy+20}L${ox-520} ${oy+30}L${ox-330} ${oy-170}L${ox-200} ${oy-330}L${ox-130} ${oy-470}Z`,'#3f4a78');path(`M${ox-60} ${oy-600}L${ox-130} ${oy-470}L${ox-200} ${oy-330}L${ox-150} ${oy-350}L${ox-90} ${oy-460}Z`,'#8f9cc8');for(let i=0;i<5;i++)line(ox-120-i*34,oy-400+i*70,ox-170-i*44,oy-330+i*74,'#2c3560',10);g.restore()}
  if(u>-.05){// luồng nổ ngang quét rừng
    const R=outCubic((u+.05)/1.5)*1500;const B=Array.from({length:64},(_,i)=>{const q=rand(i*1.7),x=ox-190-R*q,r=(70+130*sqrt(q))*(R/1500*.8+.25)*(.7+.6*rand(i+3));return[x,oy-285+110*q+(rand(i*2.9)-.5)*(90+420*q)+14*sin(s.t*4+i),r,q]}).sort((a,b)=>b[3]-a[3]);for(const b of B)dot(b[0]+b[2]*.1,b[1]+b[2]*.2,b[2]*1.08,'#33293f');for(const b of B)dot(b[0],b[1],b[2]*.88,mix('#ff8a3a','#6f5f78',smooth(b[3]*2.6)));for(const b of B)dot(b[0]-b[2]*.24,b[1]-b[2]*.28,b[2]*.52,mix('#ffd27a','#a996aa',smooth(b[3]*2.6)));glow(ox-220,oy-280,420,'#ffd08a',.9)}
  hills(830,'#2a6a70',{amp:12,seed:5});for(let i=0;i<30;i++){const x=-60+i*46,hit=c+.12+(1000-x)/1500;cayThong(x,868+34*rand(i),.72+.24*rand(i+2),i%2?'#1c5f62':'#257468',{do:x<1000?max(smooth((s.t-hit)/.3),smooth((sl*1500-(1080-x))/160)):0})}
  if(sl>0){// cả sườn trượt tràn lên rừng, trước hàng thông đầu
    const R=pow(sl,1.3)*1180;for(let i=0;i<22;i++){const q=rand(i*1.3);dot(ox-210-R*q,oy+30+70*q-40*rand(i+3),(60+110*rand(i+5))*sl,i%2?'#d8cfe2':'#b3a8c6')}
    for(let i=0;i<54;i++){const q=rand(i),lx=ox-60-260*rand(i+11)-R*q*(.75+.25*rand(i+1)),ly=lerp(oy-540+430*rand(i+11),oy+10+110*rand(i+7)-20*q,pow(sl,.8))-90*sin(sl*PI)*rand(i+6);cuc(lx,ly,38+54*rand(i+3),i,-sl*7*(.3+q),{c:i%3?'#5a719c':'#e3ebfa'})}
    for(let i=0;i<20;i++){const q=rand(i*2.1);dot(ox-230-R*q,oy+110+60*rand(i+3),(40+70*rand(i+5))*sl,i%2?'#a79cc0':'#8f86ad')}}
  hills(960,'#174a56',{amp:10,seed:8});for(let i=0;i<16;i++){const x=-40+i*130,hit=c+.35+max(0,1100-x)/1600;cayThong(x,1090+20*rand(i),1.45,'#113f4c',{do:x<1150?smooth((s.t-hit)/.35)*.95:0})}
  done();if(u>0&&u<.35)dim(.8*(1-u/.35),'#fff4d8');
  const kk=s.t<a+.75?1:0;kimTo(s.t,min(clamp((s.t+.3)/.3),kk),960,500,lerp(1.5,1.45,s.t),{bien:t=>t<.55?.12:1.15});vignette(.28)},
'helens-diem'(s){const a=s.at('The cup'),b=s.at('The referee'),c=s.at('Fifty'),d=s.at('Nobody'),z=khi(s.t,a-.2,.8),n=khi(s.t,c-.5,.9);
  bg(mix('#8d8fa6','#2b2a50',n),mix('#c3b7bf','#4a3f6e',n),mix('#e0c4b8','#7a5a80',n));
  camera(lerp(700,960,z),lerp(480,540,z),lerp(1.22,1,z));peaks(690,mix('#9a93a8','#3a3560',n),{n:8,h:150,seed:12,snow:''});
  const ox=640,oy=800+26*(1-outCubic(s.t/1.6));cot(ox+10,dinh(oy,1.5,400,.24)+40,240,{w:44,n:26,c:['#6a6478','#8f889a','#b8b0ba'],chan:0,du:0,nghieng:.5,sp:.07});tt('helens',ox,oy,1.5,{cat:.26,c:mix('#7d7a8c','#454068',n),sh:mix('#5a566c','#2e2a50',n),li:mix('#b0a9b4','#6a628c',n),tuyet:0,look:[.1,.6],smile:-.3,mood:.8,shut:.45,eyeY:.72,bong:0});
  {// lòng chảo mở một bên
   g.save();g.translate(ox,oy);g.scale(1.5,1.5);path('M-104-292C-70-250 30-250 78-292C60-220 40-196 0-184C-46-196-84-226-104-292Z',mix('#3f3a52','#221e40',n));path('M-30-206C-22-236 22-236 30-206Z',mix('#6a6478','#3a355a',n));g.restore()}
  const h1=khi(s.t,s.at('four hundred')-.2,.6)*(1-z);if(h1>0){const y0=dinh(oy,1.5,400),y1=dinh(oy,1.5,400,.26);g.save();fade(h1);g.setLineDash([18,14]);poly([[ox-210,y1],[ox-62,y0],[ox+62,y0],[ox+210,y1]],'#ffffff',7,false);g.setLineDash([]);g.restore();arrow(ox+290,y0,ox+290,y1+6,DO,15,h1);tag(ox+470,(y0+y1)/2,'−400 m',{p:h1,size:66,b:'#c62f5a',r:0})}
  hills(800,mix('#a49aa4','#37325c',n),{amp:16,seed:5});for(let i=0;i<30;i++){const x=rand(i)*2100-80,y=835+rand(i+4)*70;at(x,y,-.06+.12*rand(i));box(0,0,110+70*rand(i),9,mix('#7a7080','#27234a',n),4);done()}hills(920,mix('#8a8090','#2a2650',n),{amp:14,seed:9});
  // năm mươi bảy ngọn đèn
  if(n>0)for(let i=0;i<57;i++){const q=clamp((s.t-c+.1-i*.026)/.4);if(q<=0)continue;const r=floor(i/19),x=90+(i%19)*66+(r%2)*32,y=858+r*52+6*sin(i*5);glow(x,y-14,54,'#ffd98a',.75*q*(.85+.15*sin(s.t*3+i)));box(x-9,y-22,18,22,mix('#4a4470','#ffe9b0',q),5);dot(x,y-27,5*q,'#fff6d0')}
  // bảng điểm và trọng tài
  const bx=lerp(2300,1500,outCubic(z*1.1)),so=s.t>b+.55;bangDiem(bx,330,1.05,{den:n<.5,w:560,rows:[{so:so?'1':'',sang:1,ve(){tt('helens',0,0,.19,{cat:.26,bong:0,tuyet:0,c:'#8d8aa0',mat:0})}},{so:s.t>c-.2?'':'',ve(){if(s.t<c-.2)return;g.save();fade(.9);folkIcon(0,-34,1);g.restore()}}]});
  if(s.t>a-.3){const e=outBack((s.t-a+.3)/.5);coc(bx-300,930,.92*e,{day:.96*khi(s.t,a,.8),nong:.3*(1-n),nhan:s.t>a+.5?'1':''})}
  const vi=s.t>b-.1&&s.t<b+.7,buong=s.t>d;trongTai(bx+60,960,1.32,{look:s.t<c-.1?[.1,-.8]:buong?[-.7,.7]:[-.9,.4],smile:s.t<c?.3:-.35,mood:n,rung:.12,coi:1,shut:buong&&s.t>d+.9?.7:undefined,rh:vi?[112+20*sin(s.t*20),-272]:s.t<d&&s.t>c?[118,-262]:[122,-92],cam:()=>{at(0,0,-.6);box(-6,-54,12,60,VANG,4);poly([[-6,6],[6,6],[0,20]],THAN);done()}});
  done();motes(40,{c:'#d9d2dc',dy:.03,dx:.02,a:.5,r:6});vignette(.3)},
});
function folkIcon(x,y,s,c='#ffd98a'){at(x,y,0,s);dot(0,-22,15,c);path('M-26 30C-28-10 28-10 26 30Z',c);done()}

// ==== src/30-krakatau.js
// ===== CHƯƠNG 3: Krakatau =====
KZ.enter({'krakatau':{type:'iris',x:960,y:620,len:.7},'nghe-thay':{type:'flash',len:.4,c:'#fff2c0'},'krakatau-diem':{type:'push',dir:'right',len:.6}});
const NHIET=['#ffb23a','#ffd76a','#8fe3cf'],BIEN='#16b3b0',BIENT='#0b6a86';
function cay_dua(x,y,s,o={}){const {gio=0,seed=0}=o;at(x,y,.04*sin(T*1.3+seed)+gio*.35,s);curve(0,0,18+gio*50,-110,54+gio*120,-210,'#8a4f3a',16);curve(-3,0,14+gio*50,-110,50+gio*120,-210,'#b8734a',6);const tx=54+gio*120;for(let i=0;i<7;i++){const a=-PI+i*PI/6+.08*sin(T*2+i+seed)-gio*(i<3?-1.2:-.3)*1,ex=tx+cos(a)*120,ey=-212+sin(a)*56+46;g.beginPath();g.moveTo(tx,-212);g.quadraticCurveTo(tx+cos(a)*70,-262+sin(a)*20,ex,ey);g.quadraticCurveTo(tx+cos(a)*50,-226+sin(a)*20,tx,-212);fill(i%2?'#1f9a6a':'#2fbf7a')}dot(tx-10,-204,11,'#7a3f2a');dot(tx+12,-202,11,'#8f4f34');done()}
// phần còn lại của Krakatau: vách dựng bên trái, sườn thoải bên phải
function kraCon(x,y,s,o={}){const {ng=0,look=[0,0],open=.3,smile=.8,shut,tay,ep=0,bong=1}=o;at(x,y,ng,s*(1+ep*.1),s*(1-ep*.12));if(bong)softShadow(60,6,250,24,.4);const p=()=>poly2([[-128,14],[-112,-60],[-92,-96],[-96,-168],[-66,-214],[-70,-258],[-34,-300],[-8,-286],[30,-216],[84,-140],[150,-76],[232,-24],[290,14]]);g.beginPath();p();fill('#b3473f');clip(p,()=>{poly([[-140,20],[-140,-320],[-30,-310],[-44,-236],[-30,-190],[-58,-120],[-48,-50],[-74,20]],'#7a2238');for(let i=0;i<6;i++)poly([[-140,-40-i*46],[-40,-54-i*46],[-40,-40-i*46],[-140,-24-i*46]],i%2?'#d9705a':'#5c1a34');for(let i=0;i<4;i++)poly([[20+i*18,-200+i*50],[70+i*48,20],[104+i*50,20]],'#8f3040')});curve(-34,-300,50,-160,232,-26,'#e8806a',9);const L=tay||[];for(const d of[-1,1]){const a=L[d<0?0:1];if(!a)continue;const q=limb(d<0?-70:140,-96,a[0],a[1],74,74,d<0?1:-1,d<0?'#7a2238':'#b3473f',24);dot(q[0],q[1],20,'#e8806a')}
  eyes(26,-128,27,{gap:2.6,look,shut,bc:THAN});oval(-44,-98,16,9,'#ff9a7a66');oval(100,-98,16,9,'#ff9a7a66');mouth(26,-82,52,{smile,open,c:THAN});done()}
const canhKra=(ox,oy,sc,o={})=>{tt('krakatau',ox,oy,sc,{bong:0,dn:.55,...o});daoDa(ox,oy+10,sc*1.02,o.cd||'#5a2a3e')};
KZ.film({
'krakatau'(s){const a=s.at('Krakatau'),b=s.at('small island'),c=s.at('very big'),z=khi(s.t,c-.3,.7),v=outBack(s.t/.9),r=max(0,s.t-c),hu=khi(s.t,c,.35),[ax,ay]=shake(10*hu);
  bg(...NHIET);glow(420,300,520,'#fff3b0',.9);dot(420,300,92,'#fffbe0');clouds(6,{c:'#fff4dc',y0:90,y1:330,a:.95,t:T+hu*0});camera(lerp(960,1000,z)+ax,lerp(560,600,z)+ay,lerp(lerp(1.12,1,khi(s.t,b-.3,1)),1.5,z));
  peaks(700,'#6fc4b4',{n:7,h:150,seed:9,snow:'',dx:80});bien2(690,BIEN,{toi:BIENT,n:3});
  for(let i=0;i<3;i++){const x=[210,1650,1840][i];daoDa(x,742,[.5,.6,.35][i],'#2f8a6a');cay_dua(x-30,736,.62,{seed:i,gio:hu*(x>1000?.8:-.8)});cay_dua(x+50,738,.5,{seed:i+4,gio:hu*(x>1000?.8:-.8)})}
  const oy=lerp(1180,838,v),sc=1.3;canhKra(1000,oy,sc,{mieng:lerp(1.2,2.3,hu),open:hu>0?.95+.15*sin(s.t*31):s.t>a-.1&&s.t<b?talk(s.t):.25,smile:hu?.1:.9,mood:hu?-1:.5,look:hu?[0,-.1]:[.5*sin(s.t*2),.1],ep:hu?.5*sin(s.t*31):s.t>.8&&s.t<1.3?.4*sin((s.t-.8)*12):0,tay:s.t<b?[[-220,-240+26*sin(s.t*9)],[220,-120]]:hu?[[-150,-200],[150,-200]]:[[-190,-70],[190,-70]],rung:hu});
  if(v<1.05&&s.t<1.4)for(let i=0;i<14;i++){const q=clamp((s.t-.1)/1.2);const an=-PI*(i+.5)/14;dot(1000+cos(an)*420*q,850+sin(an)*320*q+420*q*q,20*(1-q),'#d8fff6')}
  bien2(860,BIEN,{toi:BIENT,n:7});
  // thuyền buồm bị thổi dạt
  const bx=lerp(-300,420,smooth(s.t/(c+.2)))-640*pow(clamp(r/1.6),1.6);thuyen(bx,985,1.25,1,{dir:1});
  if(hu>0)for(let i=0;i<5;i++){const q=frac(r*1.5+i/5);g.save();fade((1-q)*.85);ring(1000,745,120+900*q,'#fff6cf',26*(1-q)+4);g.restore()}
  done();tag(1560,170,'1883',{p:khi(s.t,s.at('eighteen'),.45)*(1-khi(s.t,c-.3,.3)),size:92,b:'#c62f3f'});vignette(.2,'#5a1a2a')},
'krakatau-no'(s){const a=s.at('takes a breath'),b=s.at('screams'),i1=khi(s.t,a-.1,.4),u=s.t-b,hit=u>-.05,br=clamp((s.t-a)/(b-a)),[ax,ay]=shake(hit?46*exp(-max(0,u)*.7)+6:br*8);
  const D=clamp(br*.8+(hit?.4:0));bg(mix('#ffb23a','#3a0f3a',D),mix('#ffd76a','#a8243f',D),mix('#8fe3cf','#ff8a3a',D));camera(1000+ax,lerp(560,640,br)-(hit?170*khi(u,.1,.8):0)+ay,lerp(1.15,1.42,br)*(hit?lerp(1,.62,outCubic(u/.9)):1));
  if(hit)rays(1000,560,{n:18,c:'#ffd97a',a:.3,sp:.1,r:2600});
  for(let i=0;i<9;i++){const x0=rand(i)*2600-340,y0=80+320*rand(i+3),q=hit?0:pow(br,2)*.9;g.save();fade(hit?1-u*3:1-q*.5);cloud(lerp(x0,1000,q)+(hit?(x0-1000)*u*5:0),lerp(y0,640,q),(.9+.5*rand(i))*(1-q*.85),mix('#fff4dc','#d86a6a',D));g.restore()}
  if(hit)cot(1000,560,820,{w:210,k:clamp(.25+u/1.2),c:['#2a0f26','#6a2440','#b8574f'],lua:'#ffb030',du:1,sp:.2,set:1,n:70});
  peaks(700,mix('#6fc4b4','#5a1a44',D),{n:7,h:150,seed:9,snow:'',dx:80});bien2(690,mix(BIEN,'#7a1f3f',D*.8),{toi:mix(BIENT,'#2a0a2e',D*.8),n:3,sang:mix('#ffffff','#ffb06a',D)});
  canhKra(1000,838,1.3,{mieng:hit?2.7:lerp(1.2,.5,br),open:hit?1.1+.12*sin(s.t*37):br>0?.35:.15,smile:0,mood:hit?-1:.8,shut:br>.3&&!hit?.75:hit?0:undefined,ep:hit?.6*sin(s.t*33):-1.1*br,rung:br+(hit?2:0),lua:1,look:[0,-.2],cat:0,c:mix('#b3473f','#ff5a3a',hit?.35:br*.2),tay:hit?[[-210,-330],[210,-330]]:[[-120-40*br,-150],[120+40*br,-150]]});
  bien2(860,mix(BIEN,'#7a1f3f',D*.8),{toi:mix(BIENT,'#2a0a2e',D*.8),n:7,cao:9+(hit?22:0),sang:mix('#ffffff','#ffb06a',D)});
  if(br>0&&!hit)for(let i=0;i<34;i++){const an=rand(i)*TAU,q=1-frac(rand(i+3)+s.t*1.3),r=150+1100*q;line(1000+cos(an)*r,650+sin(an)*r*.7,1000+cos(an)*(r+130*q+30),650+sin(an)*(r+130*q+30)*.7,'#fff6d8aa',5)}
  if(hit){daBay(1000,470,u,{n:34,v:1500,xoe:1.2,r:40,chu:1.4});for(let i=0;i<4;i++)shock(1000,600,u-i*.28,{r:2300,dur:1.1,w:110,c:i%2?'#ffd97a':'#ffffff'})}done();
  if(hit&&u<.3)dim((1-u/.3)*.95,'#fffbe6');
  kimTo(s.t,min(1,s.t/.3+.4)*(1-i1),960,520,1.75,{bien:t=>t<.35?.1:t<1?.9:1.05,vien:DO});vignette(.3)},
'nghe-thay'(s){const a=s.at('Rodrigues'),n0=s.at('four thousand'),c=s.at('They think'),d=s.at('heavy guns'),cat=n0+2.0;
  if(s.t<cat){const q=inOut(s.t/(cat-.15)),X=q*5200;bg('#3a1a5a','#d8553f','#ffc36a');glow(1000-X*.35,560,700,'#ffb04a',.8);
    clouds(5,{c:'#f0906a',y0:90,y1:360,a:.6});g.save();g.translate(-X*.55,0);cot(760,640,470,{w:90,k:1,c:['#2a0f26','#6a2440','#a84a4f'],set:1});tt('krakatau',760,720,.7,{open:1,mieng:2,mood:-1,lua:1,bong:0,look:[.8,0]});daoDa(760,726,.8,'#4a1f36');g.restore();
    bien2(700,'#2a7fa8',{toi:'#163a72',sang:'#ffcf9a'});
    // sóng âm chạy trước ống kính
    const wx=lerp(960,1500,smooth(q*1.6));for(let i=0;i<5;i++){g.save();fade(.9-i*.16);ring(wx-520-i*90,650,520,'#fff6cf',22-i*3,-.62,.62);g.restore()}
    for(let i=0;i<22;i++){const x=i*430-X*1.5;if(x<-200||x>W+200)continue;box(x,980+40*rand(i),120,8,'#ffffffaa',4)}[[1700,1],[3300,2],[4700,1]].forEach(([x,k])=>{const px=x-X*1.05;if(px>-300&&px<2200)thuyen(px,930,.9,1)});
    const rx=6950-X*1.05;daoDa(rx,770,1.4,'#3f8f6a');cay_dua(rx-120,756,1,{seed:1});cay_dua(rx+90,760,.8,{seed:3});
    const p=khi(s.t,.5,.4);if(p>0){at(960,220,-.02,outBack(p));box(-330,-86,660,172,'#1b0b3add',24);if(p>.35)text(0,4,enNum(round(4800*q/50)*50)+' km',116,{c:VANG,w:900});done()}}
  else{const u=s.t-cat,z=khi(s.t,c-.2,.8);camera(lerp(960,900,z),lerp(540,560,z),lerp(1.08,1,z));bg('#5ab8e8','#c8f0ee','#ffe9c0');glow(1500,240,420,'#fff8d0',.9);dot(1500,240,78,'#fffdea');clouds(5,{y0:90,y1:260,a:.9});bien2(560,'#22b8c0',{toi:'#0f7a9a',n:6});
    g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,800);g.bezierCurveTo(400,740,900,860,1400,900);g.bezierCurveTo(1700,930,1900,980,2050,1010);g.lineTo(2050,1200);g.closePath();fill('#f2cf8a');g.beginPath();g.moveTo(-100,800);g.bezierCurveTo(400,740,900,860,1400,900);g.bezierCurveTo(1700,930,1900,980,2050,1010);pen('#ffffff',12);for(let i=0;i<30;i++)oval(rand(i)*1500,900+rand(i+3)*200,14,5,'#d9a860');
    const q=clamp(u/.8),mu=k=>()=>{path('M-70-196Q0-216 78-196L74-182Q0-198-66-182Z',k?'#7a4a2a':'#f4e3b8');path('M-46-198C-48-250 52-250 50-198Z',k?'#8f5a34':'#ffeec4')};
    cay_dua(230,860,1.9,{seed:2,gio:.12*sin(s.t*6)*(1-q)});
    folk(1,560,985,2.25,{look:[.95,-.15],mood:.8,open:s.t>c?talk(s.t):.45,smile:.2,rh:s.t<c?[66,-168]:[120,-150],lh:[-54,-20],hat:mu(0)});folk(3,900,1010,2.05,{look:[.9,-.1],mood:.8,smile:.1,open:.2,rh:[86,-172],lh:[60,-150],hat:mu(1),hold(){at(0,0,-.08);box(-10,-12,96,20,'#e8a93c',6);box(78,-17,34,30,'#c8802a',6);done()}});
    for(let i=0;i<4;i++){const w=frac(u*.9+i/4);g.save();fade((1-w)*.8);ring(1980,620,200+1000*w,'#ffffff',16*(1-w)+3,PI-.5,PI+.5);g.restore()}
    const b=outBack(clamp((s.t-c-.1)/.5));if(b>0){at(1290,330,0,b);dot(-250,190,20,'#ffffff');dot(-210,140,32,'#ffffff');for(const[x,y,r]of[[-190,0,130],[-60,-70,150],[110,-60,160],[230,20,130],[60,60,160],[-90,60,140]])dot(x,y,r,'#ffffff');at(20,40,0,1.35);thuyen(0,40,1,1);const w=max(0,s.t-d+.1);for(let i=0;i<3;i++){const h=frac(w*1.3+i/3);if(s.t>d-.1){puff(130+i*8,-10+i*14,h*.8,{n:6,r:50,c:'#b8a8c8',dur:.8,rise:20,seed:i});cuc(130+190*h,0+i*8-60*h+110*h*h,11,i,h*8,{c:'#3a2a55'})}}done();done()}done()}vignette(.2)},
'vong-quanh'(s){const a=s.at('crosses'),b=s.at('meets itself'),c=s.at('Colombia'),d=s.at('It goes around'),f=s.at('three times'),k1=inOut((s.t-.1)/(b-.2)),v=s.t<d?0:(s.t-d)/(s.d-d);
  if(s.t>b-.15&&s.t<d-.2){// đứng dưới đất Colombia: hai bức tường gió gặp nhau trên đầu
    const u=s.t-b+.15,t1=c-.15-b+.15,h=u-t1,q=pow(clamp(u/t1),1.6),[ax,ay]=shake(h>0?14*exp(-h*2):0),op=max(0,h);bg('#2a4a9a','#6aa0d0','#ffd8b0');camera(960+ax,lerp(600,540,u/3)+ay,lerp(1.14,1,u/3));for(let i=0;i<10;i++){const sd=i%2?1:-1,x0=960+sd*(980-60*i),x=h<0?lerp(x0,960+sd*(130+20*i),q):lerp(960+sd*(130+20*i),960+sd*(1100-40*i),outCubic(h/2.6));cloud(x,110+i*36,1+.5*rand(i),'#fff0e0')}
    for(const sd of[-1,1])for(let j=0;j<4;j++){const x=h<0?960+sd*(lerp(1250,30,q)+j*90):960+sd*(outCubic(h/1.8)*1500-j*90);if(h>0&&x*sd<960*sd)continue;g.save();fade(.95-j*.22);curve(x,-80,x+sd*(h<0?-120:120)*(h<0?1:1),330,x,740,j?'#ffd97a':'#ffffff',30-j*6);g.restore()}
    peaks(760,'#5a7ab0',{n:8,h:240,seed:23});tt('ruiz',960,860,1.35,{look:h<0?[.9*sin(u*7),-.8]:[0,-1],mood:1,smile:-.05,open:h>0?.6:.25,ep:h>0&&h<.5?.6*sin(h*13)*(1-h*2):0,bong:0});lop(850,'#3f8a6a',14);for(let i=0;i<16;i++){const x=i*130-20,sd=x<960?1:-1;at(x,940+30*(i%3),(h<0?sd*q*.22:-sd*.28*exp(-h*1.5)));tree(0,0,.62,{c:i%2?'#2a8a5a':'#3aa068',seed:i});done()}for(let i=0;i<3;i++)shock(960,260,h-i*.35,{r:1200,w:80-i*20,c:i?'#ffd97a':'#fff3b8',dur:1});burst(960,260,h,{n:26,r:420});for(let i=0;i<4;i++)folk([3,1,4,0][i],260+i*110,1050,.95,{look:[.6,-.9],mood:.7,open:.3,rh:i%2?[60,-170]:undefined});done();vignette(.24);return}
  const la=lerp(-6,5,k1),lo=lerp(105,285,k1),zm=0,spin=v*360*1.2;space({c:['#0a1440','#1a2a72','#4a3a8a'],neb:['#1f6fa8','#7a3a9a','#1fa89a'],seed:4,dx:-lo*3-spin*2});
  camera(s.t<d?lerp(960,900,k1):lerp(1100,960,khi(s.t,d-.2,1)),540,s.t<d?lerp(1.45,1.08,k1):lerp(1.3,1,khi(s.t,d-.2,1)));const R=430,L=lo+spin;quaDat(960,540,R,la,L,{ve(P){
    const K=P(-6.1,105.4);if(K[2]>0){glow(K[0],K[1],90,'#ff7a2a',.9);cuc(K[0],K[1],14,3,0,{nong:1})}
    const C=P(4.9,284.7);if(C[2]>.25){const e=khi(s.t,b+.1,.4);tt('ruiz',C[0],C[1]+14,.3+.12*zm,{shut:s.t<c+.25?1:0,look:[0,-.5],bong:0,smile:s.t<c?0:-.1,open:s.t>c+.2&&s.t<d?.4:0,mood:.9})}}});
  // vòng sóng: rời Krakatau, khép lại ở đầu kia (gần Colombia), rồi vòng tiếp
  const g0=s.t<b?180*smooth((s.t-.2)/(b-.2)):180*abs(1-2*frac(.5+(s.t<d?(s.t-b)*.5:(d-b)*.5+v*3)*.5));for(let j=0;j<4;j++){const dd=g0-(s.t<b?1:1)*j*7;if(dd>1&&dd<179.5){g.save();fade(1-j*.24);vongCau(960,540,R*1.012,la,L,-6.1,105.4,dd,j?'#ffd97a':'#ffffff',18-j*3);g.restore()}}
  const h=s.t-b;if(h>0&&h<1.1){const C=ch3(6.1,285.4,la,L);shock(960+C[0]*R,540+C[1]*R,h,{r:330,c:'#fff3b8',w:46,dur:.8});burst(960+C[0]*R,540+C[1]*R,h,{n:20,r:220,c:['#fff7c2','#ffd97a']})}
  done();const cx=s.t-d;for(let i=0;i<3;i++){const p=clamp((cx-.25-i*.42)/.35);if(p>0){at(1560,300+i*200,0,outBack(p));ring(0,0,66,VANG,16,-PI*.35,PI*1.45);const an=PI*1.45;poly([[cos(an)*66+34,sin(an)*66+4],[cos(an)*66-26,sin(an)*66+20],[cos(an)*66-2,sin(an)*66-38]],VANG);if(p>.4)text(0,4,String(i+1),66,{w:900});done()}}vignette(.3)},
'krakatau-diem'(s){const a=s.at('twenty'),b=s.at('Two thirds'),c=s.at('Our new'),d=s.at('bows'),e=s.at('Nobody'),mat=khi(s.t,b+.1,.6);
  const thap=()=>{let k=0;[6,5,4,3,2].forEach((n,r)=>{for(let i=0;i<n;i++,k++){const t0=.1+k*(a+.1)/20,p=clamp((s.t-t0)/.3);if(p<=0)continue;coc(1390+(i-(n-1)/2)*122,985-r*136-(1-outCubic(p))*500,.5,{day:.95,seed:k,nong:.4,bong:r===0,quai:1,vach:0})}})};
  if(s.t<b-.1){// ống kính leo theo tháp cốc
    const k=clamp(s.t/(a+.2)),z=khi(s.t,a-.1,.6);camera(lerp(1340,1130,z),lerp(lerp(860,480,k),560,z),lerp(1.85,1.12,z));sanVanDong({reo:.12,dx:-60,look:[.4,.4]});thap();trongTai(960,1000,.95,{look:[.8,lerp(.4,-.9,k)],open:.3,smile:.6,rung:.2,rh:[134,lerp(-90,-290,k)]});tt('krakatau',560,980,1.2,{open:.4,smile:.8,lua:1,look:[.8,-.2]});done();tag(1390,190,'20',{p:khi(s.t,a-.1,.4),size:150,b:'#c62f3f',pad:44})}
  else if(s.t<c-.1){// cận: hai phần ba hòn đảo sập xuống
    const u=s.t-b+.1,[ax,ay]=shake(14*(1-khi(u,.9,.8)));camera(lerp(600,640,u/2)+ax,lerp(690,640,u/2)+ay,lerp(1.75,1.5,u/2));sanVanDong({reo:0,dx:-60,look:[-.5,.4],toi:.18});if(mat<.35){g.save();fade(1-mat*2.8);tt('krakatau',560,980,1.35,{open:.3,smile:-.1,mood:1,lua:1,rung:1.5,look:[-.6,.5]});g.restore()}
    if(mat>0){if(mat<1)for(let i=0;i<34;i++)cuc(560-320*rand(i)*(1+mat),940-420*rand(i+4)*(1-mat*.5)+260*mat*mat,30+38*rand(i+2),i,mat*6,{c:'#a83c46',nong:.4});for(let i=0;i<14;i++)puff(420+i*34,980-20*(i%3),s.t-b-.25-i*.02,{c:'#c87a6a',r:120,n:4,dur:1.3,rise:50,seed:i});g.save();g.setLineDash([20,16]);const X=nuiX(270,58,1.75),pt=[];for(let i=0;i<=12;i++)pt.push([560-X(1-i/12)*1.35,980-330*1.35*(i/12)]);for(let i=12;i>=0;i--)pt.push([560+X(1-i/12)*1.35,980-330*1.35*(i/12)]);fade(mat);poly(pt,'#ffffff',7,false);g.setLineDash([]);g.restore();g.save();fade(mat*2);kraCon(570,980,1.35,{look:[-.9,.2],open:0,smile:-.25,tay:[[-150,-170],[190,-60]]});g.restore()}done()}
  else if(s.t<e-.15){// cúi chào trước khán đài, nhìn từ phía sau lưng khán giả
    const bow=smooth((s.t-d)/.45)*(1-smooth((s.t-d-1.4)/.4)),u=s.t-c+.1;camera(960,lerp(560,600,u/3),lerp(1,1.12,u/3));sanVanDong({reo:.1,look:[0,.6]});denPha(960,-200,960,960,330,.32);trongTai(1330,960,.8,{look:[-.8,0],smile:.5,rung:.15});kraCon(930,980,1.5,{ng:.42*bow,look:bow>.3?[.3,.9]:[.2,-.1],open:0,smile:.7,shut:bow>.4?1:undefined,tay:[[-150+60*bow,-250+200*bow],[220-160*bow,-250+170*bow]]});for(let i=0;i<8;i++){const x=70+i*260,hh=250+50*rand(i);poly([[x-150,1300],[x-44,1300-hh],[x+44,1300-hh],[x+150,1300]],'#22104a');oval(x,1300-hh,44,12,'#8a3a4a')}done()}
  else{// bờ biển phía kia: đèn làng, nước đang rút, không ai nhìn sang
    const u=s.t-e+.15,k=u/(s.d-e+.15);bg('#1c1846','#54305e','#b85a56');camera(lerp(880,1000,k),lerp(600,560,k),lerp(1.14,1.02,k));glow(1560,500,360,'#ff6a2a',.45);cot(1560,520,210,{w:28,n:24,k:1,c:['#241632','#44284a','#5a3654'],sp:.05});lop(520,'#35366a',2);const Y=lerp(700,585,k);for(let i=0;i<9;i++)box(rand(i)*1900,535+i*7,70+80*rand(i+2),4,'#ff9a6a77',2);lop(Y,'#6a4e62',5,.006,1);lop(Y+80,'#7a5c66',8,.005);lop(870,'#4a3450',10,.004);at(980,740,.26);path('M-130-30C-100 20 100 20 140-40L110-30C60-10-60-10-120-28Z','#3a2234');line(0,-20,0,-140,'#3a2234',8);done();for(let i=0;i<6;i++)nhaSan(250+i*230,960+26*(i%2),.62,{toi:.72,den:.95});cay_dua(120,1010,1.9,{seed:3});cay_dua(1760,1030,2.1,{seed:6});done()}
  vignette(s.t>e-.15?.45:.25)},
});

// ==== src/40-tambora.js
// ===== CHƯƠNG 4: Tambora =====
KZ.enter({'tambora':{type:'wipe',dir:'left',len:.7},'tambora-toi':{type:'cut'},'tambora-diem':{type:'iris',x:960,y:640,len:.7}});
// xóm nhỏ Sumbawa: nhà sàn mái cong
function nhaSan(x,y,s,o={}){const {den=0,toi=0,tro=0}=o,M=c=>mix(c,'#150a28',toi*.78);at(x,y,0,s);softShadow(0,4,170,18,.35);for(const d of[-110,-40,40,110])box(d-9,-86,18,90,M('#5a3426'));box(-140,-98,280,20,M('#8a5236'));path('M-122-98V-196H122V-98Z',M('#c98a52'));path('M40-98V-196H122V-98Z',M('#a56a40'));for(let i=0;i<8;i++)line(-112+i*32,-194,-112+i*32,-100,M('#a56a40'),4);
  path('M-196-206Q-130-214-96-330Q0-300 96-330Q130-214 196-206L150-182H-150Z',M('#7a4a34'));path('M20-311Q60-314 96-330Q130-214 196-206L150-182H60Z',M('#5c3428'));if(tro>0)path('M-190-208Q-130-218-96-'+(330+22*tro)+'Q0-'+(302+24*tro)+' 96-'+(330+22*tro)+'Q130-218 190-208Q120-236 88-300Q0-278-88-300Q-120-236-190-208Z','#8d8598');
  box(-88,-172,60,52,den?mix('#3a2430','#ffd76a',den):M('#4a2a24'),4);box(-60,-172,4,52,M('#6a3c28'));box(20,-178,56,80,den?mix('#3a2430','#ffb84a',den):M('#4a2a24'),4);if(den){glow(-58,-146,170,'#ffcf5a',.6*den);glow(48,-140,170,'#ffb84a',.5*den)}poly([[20,-90],[76,-90],[96,2],[4,2]],M('#7a4a30'));for(let i=0;i<4;i++)line(14+i*-3+4,-68+i*20,80+i*5,-68+i*20,M('#a56a40'),6);done()}
KZ.film({
'tambora'(s){const a=s.at('Tambora'),b=s.at('One of'),c=s.at('silent'),d=s.at('centuries'),im=khi(s.t,.3,.6),up=inOut((s.t-a+.3)/(b-a+.2)),wd=khi(s.t,b+.1,1.3);
  if(s.t<b+.1){const bong=outCubic((s.t-.1)/1.4);camera(960,lerp(560,-240,up),lerp(1.06,1.16,up));sanVanDong({reo:.5*(1-im),look:[0,-.4-.5*up],co:1});
    const by=lerp(-900,1040,1),x0=lerp(2700,980,bong);dim(.42*bong,'#160733');nui(x0,by,2.35,{...TT.tambora,mat:0,lua:.5,bong:0});
    // mây vắt ngang vai, mặt ở trên cao
    for(let i=0;i<7;i++)cloud(x0-560+i*190+30*sin(s.t*.5+i),-10+50*rand(i),1.2+.5*rand(i+2),i%2?'#c9a2d8':'#e6c4e2');eyes(x0,-250,64,{gap:3.2,look:[.1,.8],lid:.35,lidc:'#5b3a8c',shut:s.t<b-.5?.75:0,bc:THAN,brow:1});mouth(x0,-120,130,{smile:.25,c:THAN});
    trongTai(560,1010,.9,{look:[.5,-1],mood:1,smile:-.2,open:.3,rung:.12+.2*bong,moHoi:im,lh:[-96,-60],rh:[96,-60]});coc(330,1010,.8,{day:0});done()}
  else{const u=s.t-b-.1,k=smooth(u/3.6),n=khi(s.t,c,.6),q=max(0,s.t-c)*1.25,th=q*TAU-.9,sang=.5+.5*cos(th);bg(mix('#1b1450','#4a86c8',sang),mix('#6b2f86','#a8b8e8',sang),mix('#f08a5a','#ffe0b8',sang));if(sang<.7)stars({n:120,a:1-sang/.7});
    // ngày đêm trôi nhanh trên đầu
    if(n>0)for(const e of[0,1]){const an=th+e*PI,mx=960+900*sin(an),my=800-760*cos(an);if(my<760){if(e)moon(mx,my,54,{c:'#f4ecd8'});else{glow(mx,my,300,'#ffe28a',.8);dot(mx,my,66,'#fff3b0')}}}else{glow(300,330,420,'#ffd98a',.8);dot(300,330,70,'#fff0b8')}
    camera(960,lerp(500,540,k),lerp(1.16,1,k));peaks(800,mix('#3f2a78','#7fa0cc',sang),{n:9,h:150,seed:14,snow:''});
    tt('tambora',980,860,1.22,{look:[0,0],shut:s.t>c-.2?1:lerp(.2,.7,k),smile:.35,lua:.15,bong:0,brow:0,tay:null});
    for(let i=0;i<9;i++){const x=frac(rand(i)+s.t*(.012+.03*n))*2300-200;cloud(x,330+90*rand(i+3),.8+.4*rand(i+5),mix('#b98ad0','#ffffff',sang))}
    // cây cối mọc kín chân núi theo năm tháng
    for(let i=0;i<34;i++){const e=outBack(clamp((q-.05-rand(i)*.9)/.4)),x=440+rand(i+2)*1080,y=850-max(0,150-abs(x-980)*.33)*rand(i+8);if(e>0)tree(x,y,.32*e*(.7+.6*rand(i+4)),{c:mix('#1f6f6a','#2fae78',sang),seed:i})}
    bien2(850,mix('#2a4a9a','#2fa8c8',sang),{toi:mix('#141a56','#13608f',sang),sang:mix('#ffb08a','#ffffff',sang),n:7});thuyen(lerp(1700,300,frac(.1+u*.09)),985,.7,1,{dir:-1});
    if(s.t>c)for(let i=0;i<3;i++){const e=frac(u*.45+i/3);g.save();fade(sin(e*PI));text(1190+i*20+70*e,470-150*e,'z',50+34*i,{c:'#ffffff',qa:false});g.restore()}
    done()}
  tag(300,150,'1815',{p:khi(s.t,s.at('eighteen'),.45)*(1-khi(s.t,b-.1,.2)),size:92,b:'#6a2a9a'});vignette(.32)},
'tambora-no'(s){const a=s.at('On the tenth'),b=s.at('three columns'),c=s.at('rise'),e=s.at('join'),u=s.t-b+.2,j=smooth((s.t-e+.1)/.8),w=1-khi(s.t,a-.15,.4),[ax,ay]=shake(s.t<b?5:9+22*j*exp(-max(0,s.t-e-.6)));
  const K=clamp(u/1.5);bg(mix('#1a0f40','#30082c',K),mix('#4a1f6a','#8f1d3c',K),mix('#a04468','#ff7a30',K));stars({n:70,a:1-K});camera(960+ax,540+ay,lerp(1.16,1,khi(s.t,a,1.5))+.1*j);
  glow(960,300,900,'#ff5a26',.55*K);
  const top=dinh(890,.74,640);// ba cột lửa rồi nhập một
  const V=[['#5a0f2a','#c42a30','#ff8a32'],LUA];for(const d of[-1,1,0]){const kk=clamp((u-(d+1)*.12)/1.1);if(kk<=0)continue;const xx=960+d*lerp(250,30,j)*(1);const hh=lerp(330,250,abs(d));at(960+d*22,top+30,0);const nx=d*lerp(300,20,j);for(let r=0;r<4;r++){const ww=[74,54,34,14][r]*(1+.8*j),cc=['#8f1430','#ff4a22','#ffa52e','#fff0a6'][r],p=[];for(let i=0;i<=14;i++){const q=i/14*outCubic(kk);p.push([nx*pow(q,.7)+(14+8*r)*sin(q*9-s.t*11+d*2)*q,-q*(hh+110)])}smoothPts(p,false);pen(cc,ww)}for(let i=0;i<12;i++){const q=frac(i/12+s.t*.9),z=q*outCubic(kk);dot(nx*pow(z,.7)+(rand(i+d*9)-.5)*150*(1+j),-z*(hh+110),(16+22*rand(i))*(1-q*.6),i%3?'#ff8a2e':'#ffd35c')}done()}
  if(j>0){cot(960,top+30,470,{w:lerp(60,230,j),k:.4+.6*j,c:['#3a0a26','#8f2436','#f0703a'],lua:'#ffc040',du:1.1*j,sp:.24,n:80,set:1});daBay(960,top,s.t-e,{n:26,v:1250,xoe:.9,r:26,chu:1.5})}
  peaks(850,'#3a1238',{n:9,h:120,seed:14,snow:''});tt('tambora',960,892,.74,{lua:1,dn:khi(u,.3,1.8),rung:.4+K,open:K*.9,smile:-.1,mood:-1,look:[0,-.7],bong:0,c:mix('#5b3a8c','#8a2f5c',K),sh:mix('#36215f','#4a1642',K),ep:.5*j*sin(s.t*29)*exp(-max(0,s.t-e-.5))});
  bien2(880,mix('#2a2a6a','#8f2338',K),{toi:mix('#120d38','#2c0a2a',K),sang:'#ffb060',cao:9+10*K,n:7});g.save();fade(.5*K);for(let i=0;i<12;i++)box(960-130*(1-i/16)+24*sin(s.t*3+i),900+i*15,260*(1-i/16),7,'#ffd06a',4);g.restore();
  thuyen(300,1000,.8,1,{dir:-1});done();
  if(w>0){dim(.35*w);const q=clamp(s.t/.3+.45);kimTo(s.t,q*w,960,540,1.9,{bien:t=>t<.1?.2:lerp(.5,1.25,clamp(t/.7)),vien:VANG});}
  vignette(.32)},
'tambora-toi'(s){const a=s.at('takes the daylight'),b=s.at('Even six'),c=s.at('completely dark'),d=s.at('two days'),q=smooth((s.t-.25)/(a+.75)),N=clamp(q*1.05),z=s.t>b?1:0,z3=clamp((s.t-c+.35)/2.6);
  if(s.t>b-.15&&s.t<c-.35){// nhìn từ trên cao: bóng tro trùm lên các đảo, vòng 600 km
    const u=s.t-b+.15,k=outCubic(u/2.4),R=3300,X=960,Y=560,kk=600/6371;bg('#16559a');camera(lerp(1010,960,k),lerp(520,560,k),lerp(1.5,1,k));quaDat(X,Y,R,-8.2,118,{bienC:'#1f6ab0',dat:'#4fb870',bongT:0});const q=lerp(.25,1.25,k),r6=R*sin(kk);for(let j=0;j<4;j++){g.save();fade(.9);blob(X-60*q,Y-20*q,r6*q*(1.12-j*.17),['#120a24','#1c1034','#2a1a44','#3a2654'][j],{n:20,amp:.09,seed:j*3+2,sp:.7,sy:.86});g.restore()}for(let i=0;i<70;i++){const an=rand(i)*TAU,d=r6*q*(.95+.35*rand(i+3));dot(X-60*q+cos(an)*d,Y+sin(an)*d*.86,8+16*rand(i+5),'#1c1034')}glow(X,Y,130,'#ff7a2a',1);dot(X,Y,16,'#fff0a6');g.save();g.setLineDash([26,18]);ring(X,Y,r6,'#ffffff',8,0,TAU*khi(u,.25,1.1));g.setLineDash([]);g.restore();done();tag(1500,200,'600 km',{p:khi(s.t,s.at('six hundred')-.1,.4),size:92,b:'#5a2a7a'});vignette(.3);return}
  const M=(x,y)=>mix(x,y,N);bg(M('#2f9fe0','#0a0618'),M('#9fe0f0','#150b2a'),M('#fff0c0','#23123a'));const sx=1180,sy=190;glow(sx,sy,420,'#fff0b0',.95*(1-N));dot(sx,sy,86,M('#fffbe0','#3a1f3e'));
  camera(z?lerp(880,1000,z3):lerp(960,900,s.t/b),z?lerp(800,770,z3):lerp(520,560,s.t/b),z?lerp(2.05,1.55,z3):lerp(1.12,1.02,s.t/b));peaks(700,M('#6fb8a8','#1a1030'),{n:8,h:190,seed:6,snow:''});hills(730,M('#3fae78','#1b1132'),{amp:26,seed:4});
  // ruộng bậc thang
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,770+i*34);for(let x=-100;x<=2020;x+=70)g.lineTo(x,772+i*34+16*sin(x*.005+i*1.4));g.lineTo(2020,1200);g.closePath();fill(M(['#7fd070','#5fbf68','#8fd880','#4fae60','#6fc870'][i],['#1d1434','#1a1130','#1f1538','#1a1130','#1d1434'][i]));for(let x=-100;x<2020;x+=70)g.lineTo;g.beginPath();for(let x=-100;x<=2020;x+=70)x<-60?g.moveTo(x,772+i*34+16*sin(x*.005+i*1.4)):g.lineTo(x,772+i*34+16*sin(x*.005+i*1.4));pen(M('#d8f8b0','#2f2248'),6)}
  // bức tường tro cuộn tới
  const R=lerp(2500,-700,q);if(q<1)for(const[k,cc]of[[1.06,'#150a24'],[.9,'#3a2648'],[.55,'#6a4a72']])for(let i=0;i<30;i++){const y=-60+i*34,x=R+90*sin(i*1.7+s.t*.8)+60*rand(i);dot(x+(1-k)*-160,y-(1-k)*70,(150+60*rand(i+3))*k,cc);if(k>1)box(x,y-90,3400,190,cc)}
  const L=khi(s.t,a+.45,.7),nn=N;nhaSan(430,930,1.15,{den:L,toi:N,tro:khi(s.t,a,5)});nhaSan(1330,900,.95,{den:L*.9,toi:N,tro:khi(s.t,a,5)});nhaSan(1720,860,.7,{den:L*.8,toi:N,tro:khi(s.t,a,5)});cay_dua(1560,900,1,{seed:4,gio:-.4*bump(q,.2,.5,.8,1)});
  // người: đang phơi lúa, ngẩng lên, rồi nép quanh ánh đèn
  const hx=s.t<a?0:khi(s.t,a,1.1),cc=i=>({c:{skin:M(FOLK[i].skin,mix(FOLK[i].skin,'#5a2f3a',.35)),top:mix(FOLK[i].top,'#1b0b3a',N*.35),leg:mix(FOLK[i].leg,'#0d0524',N*.4)}});
  if(L>0)glow(lerp(870,860,hx),900,420*L,'#ffb84a',.55);oval(880,1012,190,30,M('#ffe08a','#3a2a48'));folk(0,lerp(960,955,hx),1010,1.25,{dir:-1,...cc(0),look:s.t<.9?[.2,.8]:s.t<a+.6?[-.8,-.9]:[.5,.2],open:s.t>.9&&s.t<a+1?.5:0,mood:s.t>.9?1:0,smile:s.t<.9?.8:-.1,rh:s.t<.9?[60,-30+14*sin(s.t*8)]:L>.3?[52,-84]:[60,-150]});
  folk(3,lerp(720,800,hx),1016,1.15,{...cc(3),look:s.t<.9?[.4,.7]:s.t<a+.6?[.9,-.9]:[.6,.1],mood:s.t>.9?1:0,smile:s.t<.9?.7:-.1,open:s.t>1&&s.t<a+1?.4:0});folk(4,lerp(1070,1075,hx),1022,.8,{dir:-1,...cc(4),look:s.t<a+.6?[.2,-.9]:[.8,-.2],mood:s.t>.9?1:0,smile:.1});
  if(L>0)dom(lerp(1240,878,outCubic(L)),lerp(300,570,outCubic(L)),.72,{glow:1,look:[0,.7],mood:.6,smile:.2});
  // tro rơi
  g.save();fade(N);for(let i=0;i<150;i++){const p=frac(rand(i)+s.t*(.07+.07*rand(i+4))),x=frac(rand(i*2.3)+.03*sin(s.t*.6+i))*2300-190,y=p*1260-90,k=clamp(1-hypot(x-870,y-880)/620);dot(x,y,3+5*rand(i+7),mix('#4a3a5a','#e8c99a',k*L))}g.restore();
  if(z>0){g.save();fade(z);oval(960,1080,1300,40,'#2f2244');g.restore()}done();
 
  // hai ngày: hai cây nến cháy hết
  camera(z?lerp(880,1000,z3):lerp(960,900,s.t/b),z?lerp(800,770,z3):lerp(520,560,s.t/b),z?lerp(2.05,1.55,z3):lerp(1.12,1.02,s.t/b));const nx=s.t-c,bk=outBack(clamp((nx+.25)/.35));if(bk>0){at(1255,1012,0,bk);box(-150,-60,300,22,'#7a4a34',8);box(-130,-40,20,46,'#5a3426');box(110,-40,20,46,'#5a3426');done()}for(let i=0;i<2;i++){const p=clamp((nx+.1-i*.18)/.35);if(p<=0)continue;const bn=clamp((nx-.1)/(max(1,s.d-c-.2))*2-i),x=1185+i*140,y=946;at(x,y,0,outBack(p));box(-28,-150*(1-bn*.85),56,150*(1-bn*.85),KEM,8);box(8,-150*(1-bn*.85),20,150*(1-bn*.85),'#d9b88f',6);oval(0,4,62,16,'#a5502e');if(bn<1&&(i===0||bn>0)){flame(0,-150*(1-bn*.85)-4,.42,{seed:i*3});glow(0,-150*(1-bn*.85)-30,150,'#ffcf5a',.6)}done()}done();vignette(.38,'#05020f')},
'tambora-diem'(s){const b=s.at('runs out'),c=s.at('More than'),d=s.at('third shorter'),m=s.at('one mountain'),z=khi(s.t,c-.35,1),y2=khi(s.t,m-.1,.8);
  const N=s.t<c?floor(lerp(1,36,pow(clamp(s.t/c),1.4))):floor(lerp(36,105,clamp((s.t-c)/.9)));camera(lerp(960,lerp(960,985,y2),z),lerp(600,540,z),lerp(1.3,1,z));sanVanDong({reo:.12,look:[0,.2],dx:40,toi:.08});
  // núi cốc: lưới 15 cột so le
  let k=0;const cl=[14,13,12,11,10,9,8,7,6,5,4,3,2,1],bx=lerp(960,620,y2);for(let r=0;r<cl.length;r++)for(let i=0;i<cl[r];i++,k++){if(k>=N)break;const p=clamp(s.t<c?1:(((s.t-c)/.9)*69+36-k)/6);if(z<.02&&k<36&&r>0){}const X0=bx+(i-(cl[r]-1)/2)*82,Y0=1010-r*88;if(s.t<c-.35)continue;coc(X0,Y0-(1-outCubic(p))*300,.335*outBack(clamp(p+.3)),{day:.95,seed:k%7,nong:.4,bong:false,vach:0,quai:1})}
  // Tambora sau vụ nổ, kèm viền dáng cũ
  if(y2>0){const x=1500,y=1010,sc=.95;tt('tambora',lerp(2500,x,y2),y,sc,{cat:.335,lua:.8,look:[-.6,.1],smile:.4,shut:.35});const h=khi(s.t,d-.6,.6);if(h>0){g.save();fade(h);g.setLineDash([20,16]);const X=nuiX(470,52,1.75),p=[];for(let i=0;i<=6;i++)p.push([x-X(.335*(1-i/6))*sc,y-640*sc*(1-.335*(1-i/6))]);for(let i=6;i>=0;i--)p.push([x+X(.335*(1-i/6))*sc,y-640*sc*(1-.335*(1-i/6))]);poly(p,'#ffffff',8,false);g.setLineDash([]);g.restore();arrow(x+215,y-640*sc,x+215,y-640*sc*.665+4,DO,16,h);tag(x+215,y-640*sc-52,'−1/3',{p:h,size:64,b:'#c62f3f',r:0})}}
  // trọng tài nhiều tay
  const hien=1-z;if(hien>0){g.save();fade(hien*2);const x=960,y=1000,sc=1.65,ho=khi(s.t,b,.35);const tay=min(8,1+floor(s.t/(b/7)));for(let i=0;i<tay;i++){const d2=i%2?1:-1,l=floor(i/2),hx=x+d2*(250+l*64+10*sin(s.t*5+i)),hy=y-190-l*130+12*sin(s.t*6+i*2)+ho*20*sin(s.t*24+i);limb(x+d2*110,y-270,hx-d2*70,hy-26,190+l*20,190+l*20,-d2*1,i>1?'#0f9a8e':'#22c7aa',28);dot(hx-d2*70,hy-26,24,'#fff6e6');const e=outBack(clamp((s.t-i*b/7)/.3));coc(hx,hy,.68*e,{day:.95,seed:i,tran:.0,bong:0,lac:.3+ho})}
    trongTai(x,y,sc,{lh:[-70,-120],rh:[70,-120],look:[.7*sin(s.t*3.4),-.3],mood:1,smile:ho?-.3:.4,open:ho?.8:.3,moHoi:.4+ho,rung:.3,coi:1,ng:.03*sin(s.t*8)});for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);coc(x+(i%2?1:-1)*(560+90*(i>1)),lerp(-160,1040,q),.6,{day:.95,rot:q*3*(i%2?1:-1),bong:0,seed:i+20})}g.restore()}
  else trongTai(lerp(960,1130,y2),1040,.7,{look:[-.4,-1],mood:1,open:.6,rung:.25,lh:[-130,-230],rh:[130,-230]});
  done();if(s.t>c-.1)tag(lerp(960,330,y2),lerp(180,190,y2),'100+',{p:khi(s.t,s.at('one hundred')-.1,.45),size:150,b:'#6a2a9a',pad:44});vignette(.28)},
});

// ==== src/50-toba.js
// ===== CHƯƠNG 5: Toba =====
KZ.enter({'toba-no':{type:'zoom',x:960,y:600,len:.7}});
const nuiHo=(o={})=>{const {dem=0}=o;bg(mix('#2f9fe0','#1b1450',dem),mix('#8fdcf0','#6b2f86',dem),mix('#fff0c0','#f08a5a',dem));glow(1480,210,420,'#fff3b8',.9);dot(1480,210,74,'#fffbe0');clouds(6,{y0:70,y1:280,a:.95,sp:.01});peaks(560,'#6fb8c8',{n:7,h:210,seed:23,snow:''});peaks(600,'#4fa890',{n:9,h:150,seed:8,snow:''})};
function duGhe(x,y,s,c){at(x,y,0,s);line(0,0,-14,-230,'#ffffff',9);path('M-170-196Q-120-320-24-322Q90-316 140-216Q60-232-18-210Q-90-222-170-196Z',c);path('M-96-206Q-80-300-24-322Q36-296 58-222Q10-226-18-210Q-60-220-96-206Z','#ffffff');poly([[20,-20],[150,-20],[210,-110],[190,-120],[140,-44],[20,-44]],'#c9803a');line(40,-20,30,8,'#8a5230',9);line(130,-20,140,8,'#8a5230',9);done()}
KZ.film({
'toba'(s){const w=s.at('Wait'),b=s.at('lovely lake'),c=s.at('boats'),d=s.at('hotels'),e=s.at('island');
  if(s.t<w-.05){const k=smooth(s.t/w),[ax,ay]=shake(8*k);camera(960+ax,lerp(560,620,k)+ay,lerp(1,1.4,k));sanVanDong({reo:.9,look:[0,.5],toi:.3});
    // cổng đấu mở, khói và luồng sáng
    box(640,470,640,360,'#1b0b3a',30);const op=outCubic(k*1.1);clip(()=>g.roundRect(664,494,592,336,20),()=>{box(664,494,592,336,'#ffe9a8');glow(960,700,420,'#ff8a3a',.9);for(const q of[-1,1]){box(q<0?664-300*op:960+300*op,494,296,336,'#7a2a5a');for(let i=0;i<4;i++)box((q<0?664-300*op:960+300*op)+20+i*70,514,40,296,'#9a3a6a',8)}});for(let i=0;i<7;i++)poly([[640+i*92,470],[686+i*92,410],[732+i*92,470]],i%2?DO:VANG);for(let i=0;i<10;i++)dot(620+i*76,836+14*sin(i),(50+24*rand(i))*op,'#e8b0a0');denPha(300,-60,960,830,300,.4);denPha(1620,-60,960,830,300,.4);
    trongTai(330,1000,1.05,{look:[.9,-.2],smile:.8,open:.5,rh:[140,-210],rung:.3});done()}
  else{const u=s.t-w,z=khi(s.t,e-.2,.9);camera(lerp(960,960,z),lerp(540,600,z),lerp(1.04,1.2,z));nuiHo();box(-300,600,2600,700,'#3fae62');hoToba(960,770,1.08);
    const p1=outBack(clamp((s.t-c+.2)/.4)),p2=s.t-d+.2;for(let i=0;i<4;i++)if(p1>0){const x=[716,800,1150,1236][i]+34*sin(u*.7+i),y=[900,945,925,700][i];thuyen(x,y,.34*p1,[0,2,1,0][i],{dir:i%2?-1:1})}
    for(let i=0;i<6;i++){const q=outBack(clamp((p2-i*.08)/.35));if(q<=0)continue;const x=[190,300,410,1540,1650,1760][i],y=606+(i%3)*8,h=[130,190,150,160,210,140][i];at(x,y,0,1,q);box(-46,-h,92,h,['#ffe0b0','#ffffff','#ffd0c0'][i%3],6);box(18,-h,28,h,'#e0b8a8',0);for(let r=0;r<h/34-1;r++)for(let k=0;k<3;k++)box(-36+k*26,-h+16+r*34,14,18,'#3aa0c8',3);box(-54,-h-12,108,14,DO,5);done()}
    done();duGhe(112,1050,1.15,DO);const v=outBack(clamp((u-.1)/.5));trongTai(350,lerp(1500,1070,v),1.3,{look:u<1?[.3,-.1]:[.7,-.4],mood:1,smile:u<1?-.2:.5,open:.3,rung:.25,lh:u<1.2?[-60,-216]:undefined,rh:u<1.2?[60,-216]:[128,-150]});if(u>1)coc(520,1064,.7*outBack((u-1)/.4),{day:0});leafy(1960,1130,1.2,-.5,{a:'#0b5f4a',b:'#1f9a6a'});
    if(u<.9){g.save();fade(1-smooth((u-.5)/.4));const e2=outBack(u/.3);at(1080,650,.08,e2);text(0,0,'?!',240,{c:'#ffffff',w:900,outline:26,oc:'#c62f3f'});done();g.restore()}}vignette(.22)},
'toba-lo'(s){const b=s.at('You are looking'),c=s.at('The lake'),d=s.at('hole'),mo=smooth((s.t-b+.1)/.55)*(1-khi(s.t,d-.35,.3)),can=khi(s.t,d-.2,.7),z=khi(s.t,b-.2,1),q=khi(s.t,c,.8);
  camera(lerp(960,960,z),lerp(540,590,z),lerp(1,1.12,z)-.08*q);nuiHo({dem:can*.75});box(-300,600,2600,700,mix('#3fae62','#2a4a5a',can*.7));
  // bóng dáng ngọn núi từng đứng đây
  if(q>0){g.save();fade(.7*q);tt('tambora',960,850,1.25,{c:'#c9a2d8',sh:'#9a78c0',li:'#ffffff',mat:0,lua:0,bong:0,w:560,h:520});g.restore()}
  hoToba(960,770,1.12,{mo,can,look:[.4*sin(s.t*2),-.35],smile:.7,dem:can*.5});if(can<1)for(let i=0;i<3;i++)thuyen([716,1150,1236][i]+20*sin(s.t*.7+i),[900,925,700][i]+can*60,.34*(1-can),[0,2,0][i],{dir:i%2?-1:1});
  if(s.t<b+.3){const v=1-khi(s.t,b,.3);g.save();fade(v);trongTai(340,1050,1.25,{look:[.9*sin(s.t*3.5),-.5],mood:1,smile:-.1,open:.3,rung:.25,lh:[-96,-250],rh:[96,-250]});g.restore()}else{const v=khi(s.t,b+.3,.4);trongTai(210,1000,.8,{look:[.9,-.1],mood:1,smile:-.4,open:.8*v,rung:.7,lh:[-60,-216],rh:[60,-216],ng:-.08})}
  if(can>.2){const r=khi(s.t,d,.5);ruler(270,1010,1380,'',{p:r});tag(960,1000,'100 km',{p:khi(s.t,d+.2,.4),size:70,b:'#5a2a7a',r:0})}done();vignette(.22+.15*can)},
'toba-no'(s){const a=s.at('so much rock'),b=s.at('fell in'),K=clamp((s.t-a+.3)/1.3),f=inCubic((s.t-b+.5)/.75),[ax,ay]=shake(4+14*K+(f>=1?26*exp(-(s.t-b-.25)*1.4):0)),lu=clamp(K*.55+f*.4);
  bg(mix('#3a5aa8','#230a30',K),mix('#c87a9a','#8a1f3a',K),mix('#ffc08a','#ff6a2a',K));camera(960+ax,lerp(600,540,K)+ay,lerp(1.15,1,K));clouds(5,{c:mix('#ffd8d0','#7a2a4a',K),y0:80,y1:280});
  // hai cột khổng lồ phun quanh vành
  for(const d of[-1,1])cot(960+d*500,640,520,{w:150,k:K,c:['#2a0f26','#6a2440','#b0574f'],lua:'#ffb030',nghieng:d*.12,seed:d+4,du:1.2,n:64,sp:.2,set:d>0?1:0});
  peaks(640,'#4a1f4a',{n:8,h:90,seed:4,snow:''});
  const dy=250*f;box(-300,640,2600,900,'#5c2648');for(let i=0;i<4;i++)box(-300,640+i*96,2600,96,['#3f7a5a','#8a4256','#73324f','#5c2648'][i]);
  // buồng magma cạn dần
  blob(960,960,600,'#c81f3a',{sy:.36,n:16,seed:4,amp:.05});blob(960,962,560,mix('#ff5a26','#4a1236',lu),{sy:.33,n:16,seed:4,amp:.05});g.save();g.beginPath();g.ellipse(960,962,540,176,0,0,TAU);g.clip();const lv=lerp(800,1110,lu);box(300,lv,1400,400,'#ff8a2e');box(300,lv,1400,14,'#ffe08a');for(let i=0;i<24;i++){const q=frac(rand(i)+s.t*.6);dot(440+1040*rand(i+3),1150-q*(1150-lv),8+10*rand(i),'#ffe9a8')}g.restore();
  // ống dẫn quanh vành
  for(const d of[-1,1])for(const[w,c]of[[86,'#c81f3a'],[58,'#ff6a26'],[26,'#ffd35c']]){curve(960+d*430,930,960+d*480,800,960+d*500,630,c,w*(.35+.65*K))}
  // nắp đất ở giữa: rơi nguyên khối
  g.save();g.translate(0,dy);const P=()=>poly2([[540,640],[1380,640],[1330,846],[960,872],[590,846]]);clip(P,()=>{for(let i=0;i<4;i++)box(400,640+i*62,1200,62,['#4f9a68','#a8506a','#8a3f5f','#73324f'][i]);for(let i=0;i<14;i++)rock(560+rand(i)*800,720+rand(i+4)*130,14+18*rand(i),{c:'#c8708a',seed:i})});for(let i=0;i<13;i++)tree(570+i*66,646,.4+.14*rand(i),{c:i%2?'#2f8a5f':'#3fae72',seed:i,sway:.02+.1*K});eyes(960,744,34,{look:f>0?[0,-.8]:[.7*sin(s.t*5),-.4],mood:1,gap:2.8,bc:THAN});mouth(960,806,60,{smile:-.4,open:f>0?.9:K*.4,c:THAN});g.restore();
  if(f>0)for(let i=0;i<26;i++){const q=clamp((s.t-b+.5)/1.4-rand(i)*.3),d=i%2?1:-1;if(q>0&&q<1)cuc(960+d*(430+70*rand(i)),650+500*q*q,18+26*rand(i+2),i,q*8,{c:'#8a4256'})}
  if(f>=1){const v=s.t-b-.25;for(let i=0;i<16;i++){const x=560+i*54,q=outCubic(v/.7);dot(x,890-70*q*rand(i),(50+60*rand(i+3))*q*(1-.4*v),i%2?'#d8a0a0':'#b87a8a')}shock(960,900,v,{r:1500,c:'#ffd97a',w:70})}
  daBay(460,620,s.t-a,{n:18,v:1250,xoe:.6,r:30,chu:1.5,seed:3});daBay(1460,620,s.t-a,{n:18,v:1250,xoe:.6,r:30,chu:1.5,seed:9});done();tag(960,170,'74,000 years ago',{p:khi(s.t,.35,.4)*(1-khi(s.t,a-.2,.3)),size:74,b:'#c62f3f'});vignette(.32)},
});

// ==== src/52-toba-sau.js
// ===== CHƯƠNG 5b: cãi nhau về Toba =====
KZ.enter({'toba-diem':{type:'push',dir:'up',len:.6},'toba-bun':{type:'wipe',dir:'left',len:.6},'toba-song':{type:'fade',len:.6,c:'#1a1030'}});
const cocDay=(x,y,s)=>{at(x,y,0,s);stamp('cocday',-140,-290,360,310,()=>{g.translate(140,290);coc(0,0,1,{day:.95,seed:3,nong:.4,bong:0,vach:0})});done()};
// tường cốc: cot cột, h hàng, gốc giữa đáy
const thapCoc=(x,y,s,c,h,o={})=>{const {k=1,seed=0}=o,n=c*h*k;for(let r=0;r<h;r++)for(let i=0;i<c;i++){const j=r*c+i;if(j>n)return;const q=clamp(n-j);cocDay(x+(i-(c-1)/2)*200*s+(r%2)*26*s,y-r*262*s-(1-q)*120*s,s)}};
const nhaKH=(i,x,y,s,o={})=>folk(i,x,y,s,{c:{top:'#f4f0ff',...(o.ao?{top:o.ao}:{})},...o});
KZ.film({
'toba-diem'(s){const a=s.at('Around three'),b=s.at('More than five'),c=s.at('by another'),k1=khi(s.t,a-.3,1.5),k2=khi(s.t,b-.3,2),up=inOut((s.t-a+.4)/1.4),up2=inOut((s.t-b+.2)/1.8);
  const cy=lerp(lerp(760,150,up),-330,up2),cz=lerp(lerp(1.75,1.08,up),.76,up2);bg('#1c1550','#5a3aa0','#f08a9a','#ffd9a0');stars({n:70,a:.7});camera(960,cy,cz);
  glow(960,600,1100,'#ffb0a0',.5);for(let i=0;i<14;i++)cloud(((i*397)%2300)-150+20*sin(s.t*.3+i),300-i*150,.8+.6*rand(i),i%2?'#f7b8c0':'#c9a0d8');
  peaks(960,'#7a4a9a',{n:7,h:260,seed:9,snow:''});hills(980,'#3f2a78',{amp:20,seed:4});
  const h1=5*k1,h2=11*k2;for(const[x,h,n]of[[430,h1,5],[1490,h2,11]]){if(h>0)thapCoc(x,1000,.62,4,n,{k:h/n})}
  const y1=1000-h1*262*.62-(k1>0?4:0),y2=1000-h2*262*.62-(k2>0?4:0),cai=s.t<a;
  // hai người: chụm đầu cãi nhau, rồi bị tháp của mình nâng lên
  const xl=lerp(790,430,up),xr=lerp(1130,1490,inOut((s.t-a+.2)/1.2)),n=.5+.5*sin(s.t*7);
  nhaKH(1,xl,lerp(1004,y1,up),1.15,{look:up2>.4?[.8,-.9]:[.9,-.1],mood:-1,smile:-.3,open:cai&&n>.5?.8:up2>.5?.6:.15,rh:cai?[86,-150-20*n]:up2>.4?[70,-190]:[30,-200],lean:cai?.12*n:0});
  nhaKH(4,xr,lerp(1004,y2,smooth((s.t-b+.2)/.5)),1.15,{dir:-1,look:up2>.5?[.7,.9]:[.9,-.1],mood:-1,smile:up2>.6?.9:-.2,open:cai&&n<.5?.8:.2,rh:cai?[86,-170+20*n]:up2>.6?[30,-240]:[80,-120],lean:cai?.12*(1-n):0});
  if(cai){trongTai(960,1046,.9,{look:[n>.5?-.9:.9,-.3],mood:1,smile:-.1,rung:.3,lh:[-120,-170],rh:[120,-170]});for(let i=0;i<3;i++){const q=frac(s.t*1.6+i/3);spark(960+(i-1)*70,650-60*q,22*(1-q),'#ffd35c')}}
  else trongTai(960,1010,.7,{look:[up2>.3?.7:-.7,-1],mood:1,smile:-.2,open:.4,rung:.3});
  tag(870,y1+30,'3,000',{p:khi(s.t,a+.5,.4),size:110,b:'#5a2a9a'});tag(930,y2+260,'5,000+',{p:khi(s.t,c-.3,.4),size:130,b:'#c62f5a'});done();vignette(.3)},
'toba-bun'(s){const a=s.at('But its ash'),b=s.at('mud of a lake'),c=s.at('that mud'),d=s.at('no sudden');
  if(s.t<a){const k=s.t/a,n=lerp(46,5,smooth((k-.2)/.7));bg('#2a1a4a','#6a3a5a','#c98a6a');camera(lerp(900,1010,k),540,lerp(1.02,1.12,k));
    // bức vách kể chuyện cũ: đoàn người vơi dần dưới mây tro
    path('M-100-100H2100V1200H-100Z','#a8623f');for(let i=0;i<34;i++)oval(rand(i)*2000,rand(i+3)*1080,90+160*rand(i+5),30+40*rand(i),i%2?'#b8704a':'#965336',rand(i)*2);
    const vien=q=>{for(let i=0;i<26;i++)dot(620+i*44,230+40*sin(i*1.3)+26*sin(s.t+i)+q,74+26*rand(i),q?'#6a2f2a':'#7f3a30')};vien(18);vien(0);poly([[260,420],[400,170],[520,170],[660,420]],'#5a2420');for(let i=0;i<5;i++)line(460+(i-2)*20,170,440+(i-2)*70+70*i*.3,70,'#d8452a',14);
    for(let i=0;i<46;i++){const x=250+(i%16)*95+rand(i)*30,y=640+floor(i/16)*130+20*rand(i+2),p=clamp(n-((i*17)%46)),w=s.t*5+i;if(p<=0){oval(x,y+44,26,6,'#96533688');continue}g.save();fade(p);dot(x,y-50,15,'#3a1420');path(`M${x-14} ${y-30}h28l8 44h-44z`,'#3a1420');line(x-6,y+12,x-6+10*sin(w),y+48,'#3a1420',8);line(x+6,y+12,x+6-10*sin(w),y+48,'#3a1420',8);line(x+10,y-22,x+30,y-60+8*sin(w),'#3a1420',6);g.restore()}
    done();denPha(1500,-80,960+300*sin(s.t),760,330,.22);trongTai(1650,1090,1.35,{look:[-.9,-.1],mood:1,smile:-.4,rung:.3,lh:[-110,-230]});vignette(.5)}
  else{const u=s.t-a,xuong=inOut((s.t-b+.1)/1.7),gan=inOut((s.t-c+.4)/.9);camera(lerp(960,960,gan),lerp(470,1810,xuong),lerp(1,1.0,xuong));
    bg('#ffb86a','#ffe2a8','#fff3cf');box(-400,560,2800,3000,'#1a8aa0');glow(1480,250,420,'#fff8d8',.95);dot(1480,250,88,'#fffdf0');clouds(4,{c:'#ffe9cf',y0:90,y1:260,a:.9});peaks(566,'#c98a6a',{n:5,h:150,seed:14,snow:''});peaks(570,'#8aa05a',{n:8,h:80,seed:3,snow:''});for(const x of[240,520,1700]){line(x,566,x,480,'#7a4a34',12);oval(x,470,90,22,'#5a8a3f');oval(x-20,456,56,16,'#7aa84a')}
    for(let i=0;i<9;i++)box(-400,566+i*96,2800,98,mix('#22a8b8','#0b3f66',i/8));for(let i=0;i<20;i++)box(rand(i)*1900+20*sin(s.t+i),580+rand(i+3)*90,80,6,'#ffffff77',3);for(let i=0;i<5;i++)fish(frac(rand(i)+s.t*.05*(i%2?1:-1))*2200-140,820+i*95,.6+.3*rand(i),{c:['#ffb03a','#ff7a5a','#8fe3cf'][i%3],dir:i%2?1:-1,seed:i});
    // sà lan khoan
    box(690,520,540,54,'#7a3f34',10);box(690,514,540,16,'#c8703a',6);line(860,516,960,250,'#ffd35c',14);line(1060,516,960,250,'#ffd35c',14);for(let i=1;i<4;i++)line(860+i*25,516-i*66,1060-i*25,516-i*66,'#e8a93c',8);folk(3,760,516,.7,{look:[.7,.6],rh:[70,-120+10*sin(s.t*7)]});trongTai(1160,518,.52,{look:[-.7,.8],rung:.25});
    const pm=lerp(700,2150,smooth(u/(c-a-.1)));box(946,250,28,pm-250,'#d8e4f0');box(964,250,10,pm-250,'#8fa4c4');
    // bùn nhiều lớp đều đặn, một vạch tro mỏng sáng
    for(let i=0;i<13;i++){const y=1470+i*66;g.beginPath();g.moveTo(-400,3400);for(let x=-400;x<=2400;x+=80)g.lineTo(x,y+9*sin(x*.006+i));g.lineTo(2400,3400);g.closePath();fill(i%2?'#8a6a4a':'#74563f')}
    g.beginPath();for(let x=-400;x<=2400;x+=80)x<-350?g.moveTo(x,1866+9*sin(x*.006+6)):g.lineTo(x,1866+9*sin(x*.006+6));pen('#fff3df',20);
    if(xuong>.5){box(900,1500,120,640,'#d8e4f0',14);box(1000,1500,20,640,'#8fa4c4',8);
      // ống lõi mở ra nằm sát người xem
      const e=outBack(gan);if(e>0){at(960,1820,lerp(0,-.03,e),lerp(.4,1,e),e);box(-800,-190,1600,400,'#0d305066',44);box(-810,-210,1620,400,'#e8f2ff',44);clip(()=>g.roundRect(-780,-180,1560,340,30),()=>{for(let i=0;i<27;i++)box(-790+i*60,-190,62,380,i%2?'#9a7650':'#7f5f43');box(-24,-190,30,380,'#fff6e6');for(let i=0;i<60;i++)dot(-18+18*rand(i),-180+rand(i+3)*340,3,'#b9b0c4');box(-790,-190,1600,60,'#ffffff22')});done();
        const dx=lerp(500,60,khi(s.t,c,.7))+lerp(0,470,inOut((s.t-d+.1)/1.6))-lerp(0,900,inOut((s.t-d-1.7)/1.6));dom(960+dx,1590,.82,{look:[-.2,.9],glow:1,rh:[60,96]});glow(960+dx,1800,250,'#ffe9a0',.55)}}
    done();vignette(.28)}},
'toba-song'(s){const a=s.at('Other studies'),b=s.at('The case'),m=khi(s.t,b-.5,.9),k2=khi(s.t,a-.25,.8);
  const HANG=()=>{bg('#5ab0d0','#ffd9a0','#ff9a6a');glow(1180,330,400,'#fff0c0',.9);dot(1180,330,80,'#fffbe8');bien2(560,'#2a9ab0',{toi:'#14607f',n:5});g.save();fade(.8);for(let i=0;i<60;i++)dot(rand(i)*2000,frac(rand(i+3)+s.t*.06)*1000,3+4*rand(i),'#8a7a90');g.restore();path('M-60 1140V840C300 800 700 860 1080 900S1700 960 2000 940V1140Z','#d8a468');
    // vòm hang ôm khung
    path('M-60-60H1980V1140H1830C1880 800 1800 420 1500 260C1200 110 700 90 420 250C160 400 90 760 150 1140H-60Z','#3a1c3a');path('M-60-60H1980V500C1800 260 1500 60 960 60S160 240-60 620Z','#2a1230');for(let i=0;i<7;i++)oval(200+i*250,60+40*(i%2),90,34,'#4a2648',.1*i);
    flame(960,948,1.15,{seed:2});glow(960,900,460,'#ffb04a',.6);for(const d of[-1,1])line(960-d*60,958,960+d*50,932,'#5a2f24',18);const da=i=>({c:{top:['#a8623f','#8a4a34','#c98a4a'][i%3],leg:'#5a3426'}});
    folk(3,700,1000,1.2,{pose:'sit',...da(0),rh:[92,-110+8*sin(s.t*3)],look:[.7,.2]});folk(1,1230,1000,1.2,{dir:-1,pose:'sit',...da(1),rh:[90,-120],look:[.8,.1],open:talk(s.t)*.6});folk(3,1440,1010,.8,{dir:-1,...da(2),look:[.9,.2],rh:[70,-150+20*sin(s.t*6)]});folk(1,460+20*s.t,960,1,{pose:'walk',...da(2),look:[.8,.3],hold:()=>{oval(0,8,34,16,'#7a4a34');for(let i=0;i<4;i++)oval(-18+i*12,0,10,7,i%2?'#5a3a6a':'#8a6a9a')}});for(let i=0;i<16;i++)oval(800+i*22,1046+10*(i%3),13,8,i%2?'#5a3a6a':'#d8c0d0',i)};
  const RET=()=>{bg('#2a3a78','#7a9ad0','#d8e6ff');dot(1300,300,70,'#ffffff66');clouds(6,{c:'#8aa0cc',y0:60,y1:320,sp:.05,a:.9});peaks(700,'#8fa8dc',{n:6,h:300,seed:8});hills(760,'#dfeaff',{amp:40,seed:3});for(let i=0;i<9;i++){const x=80+i*230,y=900+30*(i%2);line(x,y,x-20,y-190,'#5a4a78',16);for(const d of[-1,1])line(x-12,y-120,x-12+d*60,y-190,'#5a4a78',9)}hills(930,'#f6faff',{amp:20,seed:7});folk(3,960+30*sin(s.t),1000,1.1,{dir:-1,pose:'walk',sp:.8,lean:.18,mood:1,smile:-.4,c:{top:'#7a4a3a',leg:'#4a3040'}});for(let i=0;i<120;i++){const p=frac(rand(i)+s.t*(.3+.3*rand(i+4)));dot(frac(rand(i*2)-s.t*.35)*2100-90,p*1140-30,4+6*rand(i+7),'#ffffff')}};
  if(m<=0){HANG();if(k2>0){g.save();g.beginPath();poly2([[W*(1-.56*k2)+120,-10],[W+10,-10],[W+10,H+10],[W*(1-.56*k2)-120,H+10]]);g.clip();g.translate(430*k2,0);RET();g.restore();line(W*(1-.56*k2)+120,-10,W*(1-.56*k2)-120,H+10,'#ffffff',16)}vignette(.3)}
  else{// hai cảnh thu lại thành hai tấm ảnh ghim trên bảng
    bg('#7a4a3a','#b8764f');for(let i=0;i<90;i++)dot(rand(i)*W,rand(i+5)*H,5+8*rand(i+2),i%2?'#a8683f':'#c98a5c');box(-20,-20,W+40,44,'#5a2f34');box(-20,H-24,W+40,60,'#5a2f34');
    const anh=(x,y,r,z,f)=>{at(x,y,r,z);box(-990+24,-570+34,1980,1240,'#3a1a2466');box(-1010,-590,2020,1280,'#fffaf0');clip(()=>g.rect(-960,-540,1920,1080),()=>{g.translate(-960,-540);f()});done()};
    anh(lerp(960,470,m),lerp(540,420,m),-.05*m,lerp(1,.4,m),HANG);anh(lerp(1500,1430,m),lerp(540,440,m),.05*m,lerp(1,.4,m),RET);
    const q=khi(s.t,b+.1,.5);if(q>0){curve(470,190,950,lerp(190,330,q),lerp(470,1430,q),210,'#e23350',9);dot(470,188,20,'#e23350');dot(1430,208,20*q,'#e23350')}trongTai(960,lerp(1500,1120,m),1.45,{look:[.9*sin(s.t*2.6),-.7],mood:1,smile:-.1,rung:.35,rh:[70,-330],lh:[-120,-180]});vignette(.3)}},
});

// ==== src/60-siberia.js
// ===== CHƯƠNG 6: Siberia, nhà vô địch từ dưới sàn =====
KZ.enter({'sib-nut':{type:'cut'},'sib-diem':{type:'zoom',x:960,y:620,len:.6},'vo-dich':{type:'flash',len:.3,c:'#ffe9b0'},'cau-hoi':{type:'zoom',x:1040,y:380,len:.6},'so-khong':{type:'wipe',dir:'up',len:.6}});
const NUT=[[-200,1130],[60,1040],[330,1010],[560,930],[800,960],[1010,880],[1240,905],[1500,830],[1760,850],[2120,790]];
// rừng cổ kỷ Permi: dương xỉ hạt, thông trụ
const cayCo=(x,y,s,i,c='#1f7a6a')=>{at(x,y,.03*sin(T*1.2+i),s);path('M-12 0L-6-200H6L12 0Z','#5a3048');for(let k=0;k<6;k++)for(const d of[-1,1])curve(0,-90-k*22,d*50,-130-k*24,d*(96-k*9),-70-k*26+8*sin(T*1.5+k+i),k%2?c:lite(c,.18),13);done()};
// thú răng chó mõm sừng, bụng tròn
const thuCo=(x,y,s,o={})=>{const {dir=1,di=0,c='#8a6a9a',look=[.4,0],an=0}=o,w=T*6*di;at(x,y,0,s*dir,s);softShadow(0,4,150,18,.35);for(const[k,p]of[[-70,0],[-40,2],[60,1],[92,3]])limb(k,-60,k+14*di*sin(w+p*1.6),-4-max(0,cos(w+p*1.6))*10*di,34,36,1,dark(c,.22),34);path('M-150-70C-170-170-40-200 40-170C120-150 130-60 90-40C10-20-120-20-150-70Z',c);curve(-120,-150,-20,-196,60,-160,lite(c,.25),12);curve(-146,-84,-190,-70,-200,-40,c,20);at(118,-118+an*70,an*.4);oval(0,0,66,56,lite(c,.08));path('M30-34C80-30 96 6 74 30L26 34Z','#e8c07a');path('M30 26l8 44l14-42z','#fff6e6');eye(14,-16,13,{look});done();done()};
KZ.film({
'sib-nut'(s){const a=s.at('when the floor'),b=s.at('begins to crack'),k=clamp((s.t-a+.2)/1.6),rg=s.t>a-.3?1:0,[ax,ay]=shake(rg*(6+16*k)),z=khi(s.t,a-.1,.7);
  camera(lerp(1130,960,z)+ax,lerp(760,560,z)+ay,lerp(1.95,1.02,z),lerp(-.04,.02*sin(s.t*3)*k,z));sanVanDong({reo:.15,look:[0,.9],toi:.1});
  if(k>0){kheNut(NUT,k*1.25,64,{cao:150,seed:4});for(let i=0;i<16;i++){const u=s.t-a-rand(i)*1.2;if(u>0)cuc(NUT[i%10][0]+60*rand(i),NUT[i%10][1]-420*u+620*u*u,16+20*rand(i),i,u*6,{c:'#a83f42'})}}
  const nh=s.t>b?abs(sin((s.t-b)*6))*60*exp(-(s.t-b)):0;at(1250+(rg?shake(10)[0]:0),1000,rg*.12*sin(s.t*17));cup(0,0,1.15);done();
  trongTai(lerp(900,870,z),1010,1.25,{look:z>.4?[-.2,.9]:[.9,-.2],smile:z>.4?-.3:.9,mood:z>.4?1:0,open:z>.4?.8:.5,rung:rg?1.1:.3,nhay:nh,lh:z>.4?[-150,-250]:[-120,-170],rh:z>.4?[150,-250]:[lerp(130,215,khi(s.t,.1,1.2)),-190]});
  done();vignette(.3)},
'sib-ten'(s){const a=s.at('It is Siberia'),b=s.at('coming up'),c=s.at('Sometimes'),d=s.at('Mostly');
  if(s.t<a){const [ax,ay]=shake(9);camera(960+ax,600+ay,lerp(1.05,1.2,s.t/a));sanVanDong({reo:0,look:[0,.9],toi:.25});kheNut(NUT,1.3,120,{cao:230,seed:4});
    at(470,lerp(980,900,khi(s.t,.1,.9)),-.05);poly([[-210,0],[-170,120],[20,190],[180,110],[220,0]],'#8a3038');poly([[-210,0],[-150,-26],[170,-26],[220,0]],SAN.dat);done();trongTai(470,lerp(970,888,khi(s.t,.1,.9)),1,{look:[.95*sin(s.t*3.4),-.5],mood:1,smile:-.2,open:.3,rung:1,lh:[-60,-300],rh:[128,-120]});
    cup(1330,lerp(840,1130,inCubic((s.t-.4)/1.1)),1,{rot:.5*s.t})}
  else{const u=s.t-a,no=khi(s.t,c-.1,.35),ch=clamp((s.t-d+.3)/2.1),[ax,ay]=shake(4+(s.t>c&&s.t<c+.9?18*exp(-(s.t-c)*2):0));bg('#2a1550','#a83a5a','#ff9a5a');camera(lerp(960,900,ch)+ax,lerp(470,600,khi(s.t,b,1.4))+ay,lerp(1.18,1,khi(s.t,b,1.2)));clouds(6,{c:'#8a3a6a',y0:40,y1:260,a:.8});
    for(let i=0;i<7;i++){const x=120+i*290,h=260+120*rand(i);smoke(x,500,{n:7,h,w:60,c:'#5a2a55',lean:80,t:s.t+i});}peaks(560,'#6a2a5c',{n:9,h:90,seed:6,snow:''});hills(590,'#2f5a5a',{amp:18,seed:8});for(let i=0;i<26;i++)cayCo(i*80-20,620+20*rand(i),.42+.12*rand(i+2),i,'#1d6a62');box(-100,640,W+200,700,'#3a6a58');for(let i=0;i<18;i++)oval(rand(i)*2000,680+rand(i+3)*380,120,14,'#2f5a4e');
    // hàng rèm lửa và gương mặt nằm trong khe
    const P=[[-120,760],[160,770],[420,744],[700,770],[960,752],[1230,775],[1500,748],[1780,770],[2060,755]];kheNut(P,1.4,lerp(40,118,khi(s.t,a,1.2)),{cao:lerp(180,300,khi(s.t,a,1)),seed:6});
    if(s.t>c-.1){const v=s.t-c;cot(1500,740,560,{w:90,k:clamp(v/.9),c:['#2a0f26','#6a2440','#b8574f'],lua:'#ffb030',du:.8,n:40});shock(1500,720,v,{r:900,c:'#ffd97a'});daBay(1500,700,v,{n:14,v:1000,r:26,chu:1.4})}
    if(ch>0){// lũ dung nham tràn về phía người xem
      const y=lerp(800,1180,ch),W2=j=>x=>y-j*46+26*sin(x*.008+s.t*2+j)+(1-ch)*30*sin(x*.02+j);const T2=[['#7a1430',0],['#c81f3a',.4],['#ff5a26',1],['#ffb030',2.1]];for(const[cc,j]of T2){g.beginPath();g.moveTo(-100,790);g.lineTo(2020,790);for(let x=2020;x>=-100;x-=60)g.lineTo(x,W2(j)(x));g.closePath();fill(cc)}for(let i=0;i<16;i++){const q=frac(rand(i)+s.t*.35);oval(rand(i+2)*2000,lerp(800,y-60,q),70+80*rand(i),12+16*q,i%3?'#3a1230':'#ffe08a')}}
    const mo=khi(s.t,a+1.1,.6);if(mo>0){at(960,760,0,1,lerp(.2,1,outBack(mo)));eyes(0,-6,62,{look:[.6*sin(s.t*1.7),.2],mood:-1,gap:3.6,bc:THAN});mouth(0,66,150,{smile:.8,open:no*(1-ch)*.9,c:THAN});done()}
    for(let i=0;i<6;i++){const x=[40,250,460,1480,1700,1900][i],y=1010+30*(i%2),h=ch>0&&lerp(800,1180,ch)>y-30;cayCo(x,y,1.15,i,h?'#4a2030':'#1f8a6a');if(h)flame(x,y-140,.7,{seed:i})}
    tag(960,210,'252,000,000 years ago',{p:khi(s.t,a+.8,.4)*(1-khi(s.t,c-.2,.3)),size:76,b:'#5a1f6a'});done()}vignette(.35)},
'sib-diem'(s){const b=s.at('One hundred'),c=s.at('Two million'),d=s.at('perhaps five'),e=s.at('It goes on');
  if(s.t<e-.05){const z=pow(10,lerp(0,-1,khi(s.t,b-.25,.8))-khi(s.t,c-.25,.9)*.65-khi(s.t,d-.2,.7)*.25);bg('#3a0f3a','#a82a48','#ff7a3a');
    // mỗi ô vuông to gồm trăm ô nhỏ: cốc → tường cốc → biển cốc
    camera(960,560,1);const o=260*z,[ax,ay]=[960,560];const N=min(46,Math.ceil(1150/o));for(let r=-N;r<=N;r++)for(let k=-N;k<=N;k++){const x=ax+k*o,y=ay+r*o;if(x<-o||x>W+o||y<-o||y>H+o)continue;if(o>120)cocDay(x-10*z,y+120*z,z*.86);else if(o>17){const q=rand(r*31+k*7);box(x-o*.42,y-o*.4,o*.84,o*.8,['#5a3a63','#7a4a6a','#6a3050'][floor(q*3)],o*.1);box(x-o*.42,y-o*.4,o*.84,o*.12,'#d7f6ff');if(q>.7)dot(x,y+o*.1,o*.16,'#ff8a3a')}}
    const lu=khi(s.t,c-.2,.9);if(lu>0){const L=(k,cc,sd)=>blob(960,560,(260+900*lu)*k,cc,{sy:.62,n:16,seed:sd,amp:.14,sp:.4});g.save();fade(.9*lu);bg('#1f5a5a');for(let i=0;i<60;i++)dot(rand(i)*W,rand(i+3)*H,14+20*rand(i),'#2f7a68');for(let i=0;i<4;i++)curve(-50,120+i*270,900,300+i*200,1980,60+i*300,'#3aa8b8',14);L(1,'#7a1430',3);L(.92,'#2a1030',3);g.restore();const fz=lerp(.35,1,lu)*(1+.28*khi(s.t,d-.2,1));at(960,560,.03*sin(s.t*.4),fz);for(let i=0;i<34;i++){const an=rand(i)*TAU,q2=sqrt(rand(i+7));blob(cos(an)*q2*880,sin(an)*q2*500,40+70*rand(i+2),i%2?'#3a1838':'#1f0c26',{seed:i,sy:.6,t:0})}const N5=[[[-900,-60],[-560,-150],[-240,-20],[120,-110],[460,10],[900,-60]],[[-240,-20],[-330,200],[-150,330],[-220,480]],[[120,-110],[60,-300],[220,-420]],[[460,10],[380,200],[600,320],[700,440]],[[-560,-150],[-640,-330],[-480,-440]],[[-560,-150],[-700,120],[-620,290]]];N5.forEach((p,j)=>{const v=clamp(lu*2-.18*j);if(v<=0)return;for(const[cc,w]of[['#c81f3a',58],['#ff5a26',36],['#ffb030',18],['#fff0a6',6]]){smoothPts(p.map(([x,y])=>[lerp(p[0][0],x,v),lerp(p[0][1],y,v)+7*sin(s.t*2+x)]),false);pen(cc,w*(j?.75:1))}p.forEach(([x,y],m)=>{if(v>.7)glow(x,y,150,'#ff7a2a',.45)});for(let m=0;m<5;m++){const f=frac(s.t*.35+m/5+j*.13)*(p.length-1.01),h=floor(f);dot(lerp(p[h][0],p[h+1][0],f-h),lerp(p[h][1],p[h+1][1],f-h)+7*sin(s.t*2),13*v,'#fff6cf')}});for(let i=0;i<14;i++){const an=i/14*TAU;smoke(cos(an)*760,sin(an)*430,{n:5,h:150,w:22,c:'#5a3450',lean:50,t:s.t+i})}done()}
    done();const so=s.t<b-.1?'1,000':s.t<c-.1?'100,000':s.t<d-.1?'2,000,000':'5,000,000',t0=s.t<b-.1?.1:s.t<c-.1?b-.1:s.t<d-.1?c-.1:d-.1;const p=khi(s.t,t0,.35);if(p>.25){at(960,s.t<c-.1?540:210,-.02,outBack(p));const w=measure(so,150,900)+110;box(-w/2+8,-116,w,232,'#0d052477',30);box(-w/2,-126,w,232,'#1b0b3a',30);text(0,-6,so,150,{w:900,c:VANG});done()}}
  else{const u=s.t-e,q=u*1.9;const dem=.5+.5*sin(q*TAU);bg(mix('#ff9a5a','#1a1048',dem),mix('#ffd0a0','#6a2450',dem),'#ff8a5a');if(dem>.4)stars({n:80,a:dem});for(const k of[0,1]){const an=q*TAU*.5+k*PI,x=960-900*cos(an),y=760-620*abs(sin(an)),l=((floor(max(0,q))+k)%2);if(sin(an)>0){glow(x,y,200,l?'#fff0c0':'#ffe28a',.7);dot(x,y,60,l?'#f4ecd8':'#fff3b0')}}
    camera(lerp(900,960,u/2.4),lerp(600,560,u/2.4),lerp(1.12,1,u/2.4));peaks(640,'#5a1f4a',{n:8,h:120,seed:6,snow:''});for(let i=0;i<6;i++){const y=650+i*76;g.beginPath();g.moveTo(-100,1300);for(let x=-100;x<=2020;x+=60)g.lineTo(x,y+16*sin(x*.007+i*2+u*1.6));g.lineTo(2020,1300);g.closePath();fill(['#3a1636','#5a1f3a','#2f1230','#4a1a38','#26102c','#1f0c26'][i]);for(let k=0;k<5;k++){const x=frac(rand(i*7+k)+u*.09)*2200-140;box(x,y+24,170+120*rand(k),12,k%2?'#ff7a2a':'#ffc04a',6)}}
    kheNut([[-100,690],[300,700],[700,680],[1100,702],[1500,684],[2050,700]],1.4,46,{cao:180,seed:8});
    // trọng tài chờ lâu quá: ngủ gật trên ghế, râu bạc, mạng nhện nối vào cái cốc
    box(560,1010,330,26,'#7a4a34',8);box(590,1030,20,70,'#5a3426');box(840,1030,20,70,'#5a3426');trongTai(720,1014,1.35,{shut:1,ng:.08+.03*sin(s.t*2),smile:.2,rung:.5,lh:[-60,-80],rh:[70,-80]});const r=khi(s.t,e+.1,1.4);at(706,730,.08);path(`M-44-18Q0 ${20} 44-18Q${40} ${60+90*r} 0 ${80+130*r}Q-40 ${60+90*r}-44-18Z`,'#f6f0ff');for(let i=-1;i<2;i++)curve(i*16,10,i*14+6,50+40*r,i*6,70+100*r,'#d0c4e4',4);done();coc(1220,1060,1.15,{day:1,nong:.9,tran:1,seed:5});g.save();fade(r);for(let i=0;i<4;i++)curve(840,860-i*26,970,900+i*14,1100,790+i*46,'#ffffffaa',3);g.restore();done()}vignette(.32)},
'vo-dich'(s){const a=s.at('breaks'),b=s.at('The scoreboard'),b2=s.at('gives up'),c=s.at('We have'),u=s.t-a+.12;
  if(s.t<b-.1){const [ax,ay]=shake(u>0?22*exp(-u*2.4):8);bg('#3a0f3a','#b82a48','#ff8a3a');rays(960,560,{n:16,c:'#ffd97a',a:.22});camera(960+ax,540+ay,lerp(1.15,1.3,s.t/b));for(let i=0;i<9;i++)rock(120+i*220,1050,110,{c:'#5a2440',seed:i});
    if(u<=0)coc(960,980,2.9,{day:1,nong:1,nut:clamp(s.t/a+.15),lac:1.3,tran:.9,seed:6});else{shock(960,620,u,{r:1100,c:'#ffffff',w:80});for(let i=0;i<34;i++){const an=rand(i)*TAU,v=500+900*rand(i+3),x=960+cos(an)*v*u,y=600+sin(an)*v*u*.8+800*u*u;at(x,y,u*7*(rand(i)-.5)*2);poly([[-40,-30],[36,-46],[20,40]],'#d9f7ffdd');poly([[-40,-30],[36,-46],[-10,-10]],'#ffffff');done()}for(let i=0;i<40;i++){const an=-PI*rand(i+7),v=300+800*rand(i+2);cuc(960+cos(an)*v*u,820+sin(an)*v*u+1100*u*u,34+30*rand(i),i,u*5,{nong:.9})}}done()}
  else if(s.t<c-.15){const v=s.t-b+.1,r=s.t>b2?inCubic((s.t-b2)/.8):0,[ax,ay]=shake(6);camera(960+ax,430+ay,1.25,.03);sanVanDong({reo:.3,look:[0,-.6],toi:.2});box(500,-300,16,560,'#1f0c33');box(1400,-300,16,560,'#1f0c33');at(1400,190,.0+r*.95);bangDiem(-440,210,1.35,{w:680,rows:[{ve(){hoToba(0,-34,.05)},so:s.t<b2-.05?enNum(floor(rand(floor(s.t*22))*8999+1000)):''},{sang:1,ve(){glow(0,-34,40,'#ff7a2a',.9);line(-34,-30,34,-38,'#ffb030',12)},so:s.t<b2?enNum(floor(rand(floor(s.t*30)+5)*899999+100000)):'?!'}]});done();for(let i=0;i<4;i++){const q=frac(s.t*2+i/4);spark(700+i*170,360-80*q,40*(1-q),i%2?'#ffffff':'#ffd35c')}smoke(960,300,{n:10,h:420,w:70,c:'#4a3a6a',lean:120});trongTai(960,900,.8,{look:[0,-1],mood:1,open:.8,smile:-.2,rung:1,lh:[-110,-290],rh:[110,-290]});done()}
  else{const v=s.t-c+.15,e=outBack(v/.6),[ax,ay]=shake(8*exp(-v*2)+3);bg('#4a0f3a','#d8324a','#ffb04a');rays(960,760,{n:20,c:'#fff0a6',a:.3,sp:.05,r:1800});camera(960+ax,560+ay,lerp(1.2,1,v/.9));for(let i=0;i<24;i++)khan(40+i*84,430+30*sin(i),1.15,i,{reo:1,look:[0,.7]});box(-100,430,W+200,900,'#5a1f4a');
    kheNut([[-140,900],[200,880],[560,905],[960,870],[1360,905],[1720,880],[2060,900]],1.5,230,{cao:330,seed:3});at(960,890,0,1,e);eyes(0,-20,92,{look:[0,-.6],mood:-.4,gap:3.4,bc:THAN});mouth(0,96,250,{smile:1,open:.7,c:THAN});done();cup(960,lerp(-100,690,outBack(v/.7)),1.5,{rot:.08*sin(s.t*5)});for(let i=0;i<70;i++){at(rand(i)*W+30*sin(s.t*2+i),frac(rand(i+3)+s.t*.3)*(H+60)-30,s.t*4+i);box(-10,-14,20,28,[NGOC,VANG,'#ffffff',DO][i%4]);done()}done()}vignette(.3)},
'gio-tay'(s){const a=s.at('But in'),b=s.at('one small'),c=s.at('raised'),k=inOut((s.t-a+.1)/1.3),z=inOut((s.t-b+.2)/1);camera(lerp(960,1290,k),lerp(850,330,k),lerp(1.25,lerp(1.3,2.3,z),k));sanVanDong({reo:.5*(1-khi(s.t,a-.3,.6)),look:[0,.6],co:0});
  for(let i=0;i<90;i++){at(rand(i)*W,820+rand(i+3)*240,i);box(-9,-12,18,22,[NGOC,VANG,DO,'#ffffff'][i%4]);done()}kheNut([[-100,1010],[500,1000],[960,1015],[1500,1000],[2050,1010]],1,40,{cao:60});
  const di=s.t<a+.4;trongTai(lerp(700,980,s.t/a),990,.95,{di:di?1:0,look:di?[.4,.7]:[.4,-1],smile:.6,rung:.2,rh:di?[150,-60]:[128,-92],cam:di?()=>{line(-30,-150,20,110,'#8a5236',12);path('M-6 100h60l16 50h-92z',VANG)}:undefined});
  // hàng cuối: Nevado del Ruiz
  const X=1330,Y=398-70*pow((X-960)/960,2)+18;dim(.45*z,'#160733');if(k>.3)denPha(1130,-200,X,Y+4,96,.6*k,'#fff6d8');tt('ruiz',X,Y,.24,{look:[-.4,.5],smile:.1,mood:.6,bong:0});const h=khi(s.t,c-.2,.5);if(h>0){limb(X+38,Y-34,X+66,lerp(Y-34,Y-128,h),50,50,-1,TT.ruiz.c,13);dot(X+66,lerp(Y-34,Y-128,h),12,'#e8eefc')}done();vignette(.35)},
'cau-hoi'(s){const b=s.at('How many'),c=s.at('next to you'),z=inOut((s.t-b+.3)/1.1);bg('#24104c','#6a2458','#ff7a4a');
  // qua vai núi nhỏ: gương mặt dung nham lấp kín phía sau
  const z2=inOut((s.t-c-.25)/.9);camera(lerp(lerp(1000,560,z),1290,z2),lerp(lerp(540,640,z),660,z2),lerp(lerp(1,1.75,z),1.5,z2));for(let i=0;i<22;i++)khan(i*95,330+40*sin(i*.7),1,i,{im:.8,look:[0,.6]});box(-300,330,2600,1100,'#3a1648');
  glow(1300,640,760,'#ff6a2a',.7);blob(1330,700,470,'#c81f3a',{sy:.8,n:14,seed:4,amp:.08});blob(1330,705,430,'#ff5a26',{sy:.78,n:14,seed:4,amp:.08});blob(1290,680,320,'#ffa030',{sy:.72,n:12,seed:7,amp:.1});for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.4);dot(960+740*rand(i+3),1000-560*q,12*(1-q)+4,'#ffe08a')}const hm=s.t>c+.35;eyes(1330,640,74,{gap:3,look:hm?[.7*sin(s.t*3),-.4]:[-.9,.4],mood:hm?1:-.7,bc:THAN,lidc:'#ffa030'});mouth(1330,800,190,{smile:hm?-.3:.9,open:hm?.12:.1,c:THAN});cup(1690,470,.8,{rot:.18});
  hills(960,'#241040',{amp:14,seed:5});tt('ruiz',470,1010,1.35,{look:s.t<b?[.9,-.4]:[.8,-.25],mood:.8,smile:-.05,open:s.t>b-.05?talk(s.t)*.7:0,tay:[[-250,-60],s.t<b+.3?[180,-360]:[250,-190]]});done();vignette(.4)},
'so-khong'(s){const a=s.at('There were no people'),b=s.at('The music'),c=s.at('turns around');
  if(s.t<b-.1){const k=s.t/b;bg('#8a5ab8','#f0a0a8','#ffe0a8');glow(420,330,420,'#fff0c8',.9);dot(420,330,90,'#fffbe8');clouds(5,{c:'#ffd0c8',y0:70,y1:260});camera(lerp(820,1060,smooth(k)),560,1.08);peaks(620,'#a86a9a',{n:7,h:190,seed:5,snow:''});for(let i=0;i<20;i++)cayCo(i*110-20,690+10*rand(i),.6+.2*rand(i),i,'#4a9a7a');box(-200,690,2500,600,'#7ab86a');path('M-200 780C500 740 900 860 2300 800V900C1200 960 500 860-200 900Z','#5ac0d0');for(let i=0;i<30;i++)oval(rand(i)*2100,940+rand(i+3)*140,60,8,'#5f9f58');
    thuCo(lerp(430,860,k),930,1.35,{di:1,c:'#9a6a8a',look:[.5,.1]});thuCo(lerp(1480,1440,k),1000,1.6,{dir:-1,c:'#7a6ab0',an:.5+.5*sin(s.t*2.4),look:[.2,.7]});thuCo(1650,860,.6,{dir:-1,di:1,c:'#b0785a'});for(let i=0;i<5;i++)cayCo([-40,130,1830,1960,2060][i],1130+20*(i%2),1.5,i,'#1f6a5a');done();tag(960,190,'0',{p:khi(s.t,s.at('none')-.1,.4),size:190,b:'#5a2a8a',pad:60})}
  else{const u=s.t-b+.1,q=khi(s.t,c-.15,.55);bg('#180a34','#341450','#5a2050');camera(960,lerp(560,540,u/3),lerp(1,1.1,u/3.5));// cờ rũ, nốt nhạc rơi, rồi nghìn con mắt quay lại nhìn thẳng người xem
    denPha(960,1300,960,60,560,.12,'#cfe0ff');for(let r=0;r<6;r++){const y=300+r*160,sz=1.15+r*.42,n=16-r*2;box(-100,y-4,W+200,220,mix('#4a2068','#1c0b34',r/5));for(let i=0;i<n;i++){const x=(i+.5+(r%2)*.4)*1920/n-40,tr=clamp(q*2-rand(r*9+i));khan(x,y+6,sz,i*7+r*31,{im:1,reo:0,look:tr>.5?[clamp((960-x)/1500,-.5,.5),-.05+.1*(3-r)/3]:[0,-1]})}}
    for(let i=0;i<9;i++){const v=max(0,u-.05*i),y=120+90*sin(i*2)+700*v*v,x=260+i*180;if(y<1200){at(x,y,.8*v);oval(0,0,22,16,'#ffd35c',-.4);line(18,-4,18,-86,'#ffd35c',7);line(18,-86,48,-66,'#ffd35c',10);done()}}done()}vignette(.42)},
});

// ==== src/70-ruiz.js
// ===== CHƯƠNG 7: Nevado del Ruiz và Armero. Không đùa, không reo. =====
KZ.enter({'ruiz':{type:'fade',len:.9,c:'#1a1238'},'ruiz-coc':{type:'zoom',x:960,y:760,len:.7},'ruiz-bang':{type:'fade',len:.6,c:'#1a1238'},'ruiz-im':{type:'cut'},'bang-lat':{type:'fade',len:.8,c:'#0b0720'},'xe-luat':{type:'push',dir:'left',len:.6}});
// dòng sông từ núi xuống: danh sách điểm giữa dòng, w bề ngang ở cuối
const songNuoc=(P,w,cs)=>{for(const[c,k,dx]of cs){const L=[],R=[];P.forEach((p,i)=>{const ww=w*(.12+.88*pow(i/(P.length-1),1.4))*k;L.push([p[0]-ww+dx,p[1]]);R.unshift([p[0]+ww+dx,p[1]])});const n=L.length;g.beginPath();g.moveTo(...L[0]);for(let i=1;i<n;i++)g.quadraticCurveTo(L[i-1][0],(L[i-1][1]+L[i][1])/2,L[i][0],L[i][1]);g.lineTo(...R[0]);for(let i=1;i<n;i++)g.quadraticCurveTo(R[i-1][0],(R[i-1][1]+R[i][1])/2,R[i][0],R[i][1]);g.closePath();fill(c)}};
const DEM=['#141038','#2a1f58','#5a3a78'];
// thị trấn nhìn chéo: dãy nhà, nhà thờ, hàng cọ. den(i) 0..1 từng cửa sổ
function thiTranAr(x0,y0,o={}){const {den=()=>1,n=30,toi=.35,s=1}=o;const c=['#e8c8a0','#d8a890','#c8b8d0','#e0d0b0'];for(let r=0;r<3;r++)for(let i=0;i<n/3;i++){const id=r*10+i,x=x0+(i-(n/6))*150*s*(.8+.2*r)+(r%2)*70,y=y0+r*74*s,d=den(id);nha(x,y,(.62+.14*r)*s*(.9+.2*rand(id)),{c:mix(c[id%4],'#1a1040',toi),mai:mix(['#b8583f','#a84a58','#8a4a60'][id%3],'#1a1040',toi),den:d});if(id===4){box(x+60,y-190*s,46*s,190*s,mix('#f0e0c8','#1a1040',toi));poly([[x+54,y-190*s],[x+83*1,y-250*s],[x+112,y-190*s]],mix('#a84a58','#1a1040',toi));box(x+74,y-160*s,18*s,34*s,d>.3?'#ffd86a':'#2a2050',8)}}}
KZ.film({
'ruiz'(s){const b=s.at('cap of ice'),c=s.at('In the valley'),d=s.at('Armero'),z=khi(s.t,b-.4,1),k=inOut((s.t-c+.3)/2);
  bg('#2a2a78','#8a5aa8','#ff9a8a','#ffd9a8');stars({n:50,a:.6});camera(lerp(lerp(1000,1150,z),930,k),lerp(lerp(470,330,z),1500,k),lerp(lerp(1,1.75,z),1.06,k));glow(480,560,600,'#ffd0a0',.8);clouds(6,{c:'#f0a8b8',y0:240,y1:460,a:.8});
  peaks(760,'#6a5aa0',{n:8,h:260,seed:14,snow:''});tt('ruiz',1150,800,1.9,{look:z>.5?[-.2,.3]:[-.5,.4],smile:.25,mood:.3,bong:0,shut:s.t>b+.2&&s.t<b+1?.5:undefined});hills(800,'#4a7a7a',{amp:50,seed:5});
  // thung lũng dài
  box(-400,820,2800,1500,'#3f6f68');for(let i=0;i<7;i++){for(const d2 of[-1,1]){const y=900+i*110;path(`M${960+d2*1500} ${y-120}Q${960+d2*700} ${y-90} ${960+d2*(130+i*55)} ${y+150}L${960+d2*1500} ${y+260}Z`,mix(d2<0?'#4a8a72':'#35645f','#241a50',i/11))}}
  const P=[[1130,800],[1040,900],[980,1010],[1030,1120],[900,1240],[980,1370],[860,1520],[930,1700],[840,2000]];songNuoc(P,130,[['#2a6a8a',1.2,0],['#5ac0d0',1,0],['#a8ecec',.35,-14]]);for(let i=0;i<34;i++){const d2=i%2?1:-1,y=980+rand(i)*560;tree(960+d2*(330+rand(i+3)*760),y,.4+.4*(y-900)/700,{c:i%3?'#2f8a6a':'#4aa878',seed:i})}
  box(-400,1700,2800,700,'#35584f');thiTranAr(1010,1640,{toi:.25,den:i=>khi(s.t,c+.5+.05*i,.3)});for(let i=0;i<4;i++)cay_dua([190,520,1500,1780][i],1870,1.2,{seed:i});for(let i=0;i<3;i++)folk(i+1,[560,1160,1290][i],1880,.6,{dir:i===2?-1:1,pose:i===0?'walk':'stand',look:[.6,0]});done();vignette(.3)},
'ruiz-coc'(s){const a=s.at('two hundredths'),b=s.at('Under our rules'),c=s.at('remember'),k=inOut((s.t-b+.3)/1.2);
  if(s.t<b-.1){const p=khi(s.t,.2,1.2),z=khi(s.t,a-.5,1.4);bg('#2a2058','#5a3a7a','#8a5a88');camera(960,lerp(500,930,z),lerp(.92,2.1,z));glow(960,700,800,'#c9a0e0',.35);box(-200,1010,2400,400,'#3a2458');box(-200,1010,2400,14,'#7a5a98');{let n=0;[7,6,5,4,3].forEach((m,r)=>{for(let i=0;i<m;i++,n++)coc(1560+(i-(m-1)/2)*150+30*z,1006-r*170,.62,{day:.95,seed:n,nong:.3,bong:0,vach:0})});[3,2,1].forEach((m,r)=>{for(let i=0;i<m;i++)coc(250+(i-(m-1)/2)*170-30*z,1006-r*190,.7,{day:.95,seed:i+r*3+40,nong:.3,bong:0,vach:0})});g.save();fade(.62);box(-300,-300,2600,1310,'#4a2f6e');g.restore()}
    coc(960,1010,3.4,{day:0,vach:0,bong:0});for(let i=1;i<50;i++){const y=1010-i*17.2,x=648-i*1.35,L2=i%10?34:80;line(x+16,y,x+16+L2,y,i===1?'#ffd35c':'#ffffffaa',i===1?6:4)}
    // một lớp tro mỏng dưới đáy
    for(let i=0;i<30;i++)oval(668+i*20,1000-6*rand(i)*p,17,(5+5*rand(i+3))*p,i%2?'#a89ab8':'#c8bcd4');for(let i=0;i<18;i++){const q=frac(rand(i)+s.t*.4);if(s.t<a+.3)dot(720+rand(i+3)*480,lerp(150,1000,q),5,'#d8cce0')}
    arrow(1010,905,1010,975,VANG,9,khi(s.t,a,.4));tag(1010,860,'0.02',{p:khi(s.t,a+.1,.4),size:52,b:'#5a2a7a',r:0});done()}
  else{const u=s.t-b+.1,f=khi(s.t,c-.3,1.2);bg('#1c1340','#3a2468');camera(960,lerp(420,560,u/3),lerp(1.35,1.12,u/3.5));for(let i=0;i<14;i++)box(i*160-100,-200,8,1500,'#2a1a52');
    const R=(n,so,x,sc)=>({ve(){tt(n,x||0,0,sc,{bong:0,mat:0,lua:0})},so});bangDiem(960,560,1.35,{w:760,rows:[R('tambora','100+',0,.115),R('krakatau','20',0,.21),R('helens','1',0,.18),{a:1-.92*f,ve(){tt('ruiz',0,0,.22,{bong:0,mat:0})},so:'0.02',c:'#c9b8e8'}]});motes(30,{c:'#c9b8e8',a:.5,r:4});done()}vignette(.4)},
'ruiz-bang'(s){const a=s.at('The water ran'),b=s.at('picked up'),c=s.at('turned into'),d=s.at('wet concrete');
  if(s.t<a-.1){const k=s.t/a,[ax,ay]=shake(4);bg(...DEM);stars({n:60,a:.6});camera(960+ax,lerp(480,600,k)+ay,lerp(1.05,1.3,k));cot(960,330,420,{w:80,k:1,c:['#241a3a','#4a3a5a','#7a6a88'],lua:'#ff7a3a',du:.6,n:34});
    path('M-200 1300C200 900 520 420 760 330H1160C1400 420 1720 900 2120 1300Z','#e8f2ff');path('M1160 330C1400 420 1720 900 2120 1300H1100C1240 900 1180 560 1010 330Z','#a8bce8');oval(960,332,200,36,'#4a3a5a');oval(960,336,160,24,'#ff7a3a');
    for(let i=0;i<7;i++){const x0=800+i*52,x1=260+i*240,q=clamp(k*1.7-.09*i);if(q<=0)continue;const pt=[];for(let j=0;j<=10;j++){const v=j/10*q;pt.push([lerp(x0,x1,v)+26*sin(j*1.3+i),340+640*pow(v,1.1)])}smoothPts(pt,false);pen('#6a4a5a',58);smoothPts(pt,false);pen('#b06a4a',36);const e=pt[10];for(let j=0;j<4;j++)dot(e[0]+(rand(j+i)-.5)*70,e[1]-20*j,30+10*j,'#8a7a90dd');for(let j=0;j<3;j++){const h=frac(s.t*.7+j/3+rand(i));g.save();fade(1-h);dot(e[0]+30*sin(j+s.t),e[1]-200*h,24+40*h,'#ffffff99');g.restore()}}
    for(let i=0;i<40;i++){const q=frac(rand(i)+s.t*.6);line(120+rand(i+2)*1700,760+300*q,120+rand(i+2)*1700,790+300*q,'#7ad0f0',7)}done()}
  else if(s.t<c-.1){// khe núi nhìn từ trên xuống, nước cuốn đất đá
    const u=s.t-a+.1,ban=smooth((s.t-b+.1)/1.2);bg('#2a3a58');camera(960,540,1.06+.02*u,.03*sin(u));for(let i=0;i<9;i++)box(-200,i*150-frac(u*.3)*150-100,2400,80,i%2?'#33506a':'#2a4560');const X=y=>960+190*sin((y+u*260)*.0042),W2=lerp(130,270,ban);const L=[],R=[];for(let y=-60;y<=1140;y+=60){L.push([X(y)-W2-20*sin(y*.03+u*4),y]);R.unshift([X(y)+W2+20*sin(y*.027-u*4),y])}poly([...L.map(p=>[p[0]-60,p[1]]),...R.map(p=>[p[0]+60,p[1]])],'#6a4a3f');poly([...L,...R],mix('#3aa0c8','#7a5040',ban));for(let i=0;i<30;i++){const y=frac(rand(i)+u*.9)*1240-80,x=X(y)+(rand(i+4)-.5)*W2*1.5;box(x,y,10,70,mix('#a8e8f8','#b88a68',ban),5)}
    for(let i=0;i<34;i++){const y=frac(rand(i+9)+u*.7)*1300-100,x=X(y)+(rand(i+6)-.5)*W2*1.7;if(rand(i+1)<ban)rock(x,y,20+44*rand(i+2),{c:i%2?'#8a6a5a':'#5a4048',seed:i,rot:u*3*(rand(i)-.5)*2})}
    for(let i=0;i<26;i++){const d2=i%2?1:-1,y=frac(rand(i+20)+u*.26)*1400-140,x=X(y)+d2*(W2+130+rand(i)*620),g2=rand(i+7)<ban*.5;at(x,y,g2?1.2:0);for(let k=0;k<3;k++)dot(0,0,60-k*17,['#1f4a4a','#2f6a5f','#4a8a72'][k]);done()}done()}
  else{// nhìn ngang lòng khe: đầu dòng bùn đặc lừ lừ tràn tới, cao hơn ngọn cây
    const u=s.t-c+.1,z=u/(s.d-c),[ax,ay]=shake(8),X=lerp(420,1500,smooth(z*1.05)),H3=lerp(330,430,z);bg(...DEM);stars({n:40,a:.5});camera(lerp(760,1080,z)+ax,lerp(600,560,z)+ay,lerp(1.32,1.04,z),-.025);peaks(520,'#241a50',{n:7,h:260,seed:14,snow:'#8a9ad0'});lop(470,'#2b2a5e',40,.003,1);lop(610,'#262450',30,.004,3);for(let i=0;i<24;i++)tree(i*100-120,680+20*(i%3),.62,{c:i%2?'#24505a':'#2c5f62',tr:'#2a2048',seed:i});lop(900,'#1f2a4a',10);
    const Yb=x=>930-H3*pow(clamp((X-x)/260),.42)*(1+.05*sin(x*.02+s.t*5))+30*clamp((X-260-x)/900);const than=dy=>{g.beginPath();g.moveTo(-600,1500);for(let x=-600;x<X;x+=24)g.lineTo(x,Yb(x)+dy);g.quadraticCurveTo(X+50,900,X+10,980);g.lineTo(X,1500);g.closePath()};than(0);fill('#4f3440');than(26);fill('#74503f');than(80);fill('#8a6048');clip(()=>than(26),()=>{for(let r=0;r<9;r++){g.beginPath();for(let x=-600;x<=X;x+=40){const y=Yb(x)+60+r*48+16*sin(x*.012-s.t*7+r*1.7);x<-580?g.moveTo(x,y):g.lineTo(x,y)}pen(['#a87a58','#5f3f40','#c29468'][r%3],[13,20,7][r%3])}for(let i=0;i<30;i++){const x=X-60-frac(rand(i)-s.t*.05)*1500,y=Yb(x)+70+rand(i+3)*330;rock(x,y,16+34*rand(i+6),{c:i%2?'#6a4a4c':'#b08a6a',seed:i,rot:s.t*2*(rand(i)+.3)})}});
    for(let i=0;i<7;i++){const x=X-130-i*170+20*sin(s.t+i),y=Yb(x)+8;at(x,y,.16*sin(s.t*2.4+i*2)-.12);box(-110,-13,220,26,'#3f2630',10);box(-110,-13,220,9,'#6a4a48',5);for(let q=0;q<2;q++)line(20+q*40,-10,44+q*44,-54,'#3f2630',9);done()}for(let i=0;i<20;i++){const q=frac(s.t*1.1+rand(i));dot(X+10+120*q*rand(i+2),930-(120+240*rand(i+4))*sin(q*PI),8+13*rand(i+5),i%2?'#8a6048':'#b08a6a')}
    for(let i=0;i<8;i++){const x=1180+i*120,k=clamp((X-x+90)/90);at(x,1010,1.3*k);tree(0,0,.8,{c:'#1c4650',tr:'#1f1838',seed:i+4});done()}lop(1010,'#171636',8);done()}vignette(.42)},
'ruiz-gio'(s){const a=s.at('Two hours'),b=s.at('And scientists'),c=s.at('a map'),z=inOut((s.t-b+.3)/1.1);
  bg('#2a1a30','#3a2438');camera(lerp(960,820,z),lerp(540,560,z),lerp(1.04,1.32,z),.02*(1-z));for(let i=0;i<8;i++)box(-200,i*170-100,2400,160,i%2?'#5a3844':'#523240');glow(1500,300,800,'#ffc070',.5);
  // bản đồ trên bàn
  at(800,560,-.03);box(-690,-430,1400,880,'#160c1a66',10);box(-700,-440,1400,880,'#f0dfbc',10);for(let i=1;i<6;i++)line(-700+i*233,-440,-700+i*233,440,'#dcc79c',4);line(-700,0,700,0,'#dcc79c',4);for(let i=0;i<5;i++){g.beginPath();g.ellipse(-420,-160,70+i*62,46+i*44,.2,0,TAU);pen('#c8a878',5)}
  const P=[[-420,-160],[-300,-60],[-170,-50],[-60,40],[70,30],[190,130],[330,150],[470,230]],vung=khi(s.t,c-.25,.7);if(vung>0){g.save();fade(vung);smoothPts(P,false);pen('#ff6a4a66',150);smoothPts(P,false);pen('#ff4f2e55',96);g.restore()}smoothPts(P,false);pen('#4a9ab8',14);
  tt('ruiz',-420,-120,.32,{bong:0,shut:0,look:[.6,.5],mood:.8});at(470,226,0,1);nha(-40,0,.62,{den:1,c:'#fff0d8'});nha(34,14,.7,{den:1,c:'#ffd9c0'});nha(-4,40,.62,{den:1,c:'#fff0d8'});done();ring(470,210,110+6*sin(s.t*3),'#c62f3f',9*vung);
  const q=clamp(s.t/s.d)*.93,pts=[];for(let i=0;i<=24;i++){const v=i/24*q*7,j=min(6,floor(v)),f=v-j;pts.push([lerp(P[j][0],P[j+1][0],f),lerp(P[j][1],P[j+1][1],f)])}smoothPts(pts,false);pen('#6a4038',26);const e=pts[24];dot(e[0],e[1],24,'#4a2a2c');ring(e[0],e[1],30+30*frac(s.t),'#4a2a2c',5);done();
  // đồng hồ: hơn hai vòng
  at(1590,lerp(400,360,z));dot(10,16,206,'#160c1a77');dot(0,0,200,'#e8a93c');dot(0,0,176,'#fff6e6');for(let i=0;i<12;i++){const an=i/12*TAU;line(cos(an)*146,sin(an)*146,cos(an)*166,sin(an)*166,THAN,i%3?6:12)}const m=s.t/s.d*2.3*TAU;g.beginPath();g.moveTo(0,0);g.arc(0,0,140,-PI/2,-PI/2+min(TAU*.9999,m/12*1));g.closePath();fill('#c62f3f44');line(0,0,cos(m-PI/2)*132,sin(m-PI/2)*132,THAN,11);line(0,0,cos(m/12-PI/2-1)*88,sin(m/12-PI/2-1)*88,THAN,16);dot(0,0,16,DO);done();
  // tay người vẽ bản đồ, và chiếc điện thoại im lặng
  if(z>0){const h=outCubic(z);limb(lerp(400,260,h),1300,lerp(700,1080,h),lerp(1100,820,h),420,420,1,'#e8e0f8',90);at(lerp(700,1080,h),lerp(1100,820,h),.12*sin(s.t*3));line(-6,20,64,-128,'#7a2f22',20);line(-10,16,58,-128,'#ff6a4a',11);poly([[54,-118],[74,-126],[72,-154]],'#f0dfbc');dot(72,-150,5,THAN);oval(-6,6,56,44,'#a85a40',-.5);oval(-12,0,48,36,'#c87a58',-.5);for(let i=0;i<4;i++)oval(6+i*13,-30+i*15,24,12,i%2?'#c87a58':'#d08662',.5);done()}at(1560,870);box(-150,-50,300,130,'#7a2a3a',30);path('M-190-60Q-180-140 0-140T190-60L120-40Q110-84 0-84T-120-40Z','#a83a4a');dot(0,14,44,'#f0dfbc');dot(0,14,18,'#7a2a3a');done();done();vignette(.5)},
'ruiz-im'(s){const a=s.at('people walking'),b=s.at('More than'),k=khi(s.t,b-.2,1.6),n=s.t;bg('#0c0a28','#1c1846','#342a5e');stars({n:90,a:.7*(1-.5*k)});camera(lerp(1000,960,s.p),lerp(560,520,s.p),lerp(1.12,1,s.p));
  // ngọn đồi an toàn ngay cạnh thị trấn, con đường lên trống không
  path('M1000 900C1240 760 1400 330 1640 300S2000 420 2200 520V1300H900Z','#2a3a68');path('M1640 300S2000 420 2200 520V1300H1760C1760 900 1700 560 1640 300Z','#1f2a54');const D=[[1120,850],[1290,770],[1270,650],[1440,590],[1430,470],[1600,400],[1640,310]];smoothPts(D,false);pen('#6a78b0',26);smoothPts(D,false);pen('#8a98cc',12);for(let i=0;i<4;i++)tree([1540,1740,1830,1400][i],[420,390,470,690][i],.55,{c:'#20305a',tr:'#1a1c40',seed:i});glow(1640,250,200,'#b8c8ff',.25);
  box(-300,860,2600,600,'#16142f');thiTranAr(560,860,{toi:.72,n:30,den:i=>.95*(1-khi(s.t,b-.1+1.9*rand(i*3.7),.35))});
  // nước tối phủ lên, chỉ còn những ngọn nến
  if(k>0){for(let j=0;j<4;j++){const y=lerp(1140,800+j*60,k);g.beginPath();g.moveTo(-200,1400);for(let x=-200;x<=2200;x+=60)g.lineTo(x,y+(x>1080?min(260,(x-1080)*.35):0)+8*sin(x*.012+n+j));g.lineTo(2200,1400);g.closePath();fill(['#1c1838','#181432','#14102c','#100c26'][j])}}
  const q=khi(s.t,b+1.6,1.5);if(q>0)for(let i=0;i<46;i++){const p=clamp(q*2-rand(i)),x=60+rand(i*1.7)*1180,y=910+rand(i+8)*150+4*sin(n+i);if(p<=0)continue;glow(x,y-14,60,'#ffcf7a',.55*p*(.85+.15*sin(n*4+i)));box(x-6,y-14,12,16,mix('#2a2440','#ffe9c0',p),4);dot(x,y-20,5.5*p,'#fff3cf');box(x-10,y+8,20,34,alpha('#ffcf7a',.18*p),6)}
  done();vignette(.5)},
'bang-lat'(s){const a=s.at('sorted'),b=s.at('The champion'),c=s.at('The player'),k=inOut((s.t-a-.1)/1.2),z=khi(s.t,b-.2,.8)*(1-khi(s.t,c-.4,.7)),z2=khi(s.t,c-.3,.8);bg('#120c30','#2a1c54','#4a2f68');for(let i=0;i<20;i++)khan(i*100,240+26*sin(i),.9,i,{im:1,look:[0,.8]});box(-300,240,2600,1200,'#201442');
  camera(960,lerp(lerp(540,760,z),490,z2),lerp(lerp(1.02,1.35,z),1.62+.05*max(0,s.t-c),z2));
  // cùng tấm bảng, năm dòng đổi chỗ: thứ tự theo đá → theo người
  const D=[['sib',0,4],['tambora',1,0],['krakatau',2,1],['helens',3,3],['ruiz',4,2]],N=[0,60000,36000,57,23000],h=136;box(410,60,1100,960,'#0b0620',30);box(400,48,1100,960,'#2a1450',30);box(420,68,1060,920,'#35205f',22);
  D.slice().sort((x,y)=>x[1]===4||y[1]===4?(x[1]===4?1:-1):0).forEach(([n,i0,i1])=>{const y=180+lerp(i0,i1,k)*172,dx=(n==='ruiz'?-1:n==='sib'?1:0)*150*sin(k*PI),hot=(n==='sib'&&z>.3)||(n==='ruiz'&&z2>.3);g.save();g.translate(960+dx,y);box(-500,-h/2,1000,h,hot?'#7a4ab8':'#4a2f80',18);g.save();g.translate(-390,56);if(n==='sib'){glow(0,-50,80,'#ff7a2a',.8);poly([[-80,-40],[-30,-66],[20,-44],[80,-60],[30,-24],[-20,-36]],'#ff9a3a')}else tt(n,0,0,{tambora:.17,krakatau:.3,helens:.26,ruiz:.33}[n],{bong:0,lua:0,mat:n==='ruiz'?1:0,look:[.3,0],mood:.8,smile:-.2});g.restore();
    // mỗi ngọn nến là một nghìn người
    const m=round(N[D.findIndex(q=>q[0]===n)]/1000),p=khi(s.t,a+1,1);if(p>0&&m>0)for(let j=0;j<m*p;j++){const x=-270+(j%20)*36,yy=-34+floor(j/20)*36;dot(x,yy-6,11+4*sin(s.t*5+j*2.3),'#ffcf7a55');box(x-5,yy-4,10,20,'#fff0d0',3);dot(x+1.5*sin(s.t*6+j),yy-10-2*sin(s.t*7+j*1.7),5.5,'#ffd35c')}const so0=1-khi(s.t,a+.25,.35);if(so0>.4){g.save();fade(so0);text(430,0,{sib:'2,000,000+',tambora:'100+',krakatau:'20',helens:'1',ruiz:'0.02'}[n],60,{align:'right',c:VANG});g.restore()}if(n==='sib'&&p>.4)text(430,0,'0',64,{align:'right',c:'#c9b8e8'});if(n==='helens'&&p>.4)text(430,0,'57',64,{align:'right',c:VANG});g.restore()});
  done();vignette(.42)},
'xe-luat'(s){const a=s.at('tears it'),b=s.at('How much rock'),c=s.at('We need'),x=clamp((s.t-a+.05)/.55);
  if(s.t<c-.2){bg('#1c1244','#4a2a68','#8a4a70');for(let i=0;i<26;i++)khan(i*80,300+30*sin(i),.85,i,{im:.8,look:[0,.6]});box(-300,300,2600,1100,'#2c1850');denPha(960,-100,960,1000,420,.3);const z=khi(s.t,b-.2,.8),z0=clamp(s.t/a);camera(lerp(1120,960,z0),lerp(lerp(500,570,z0),600,z),lerp(lerp(1.9,1.4,z0),1.1+.04*max(0,s.t-b),z),.03*(1-z0));
    trongTai(960,1090,1.9,{look:[.1*sin(s.t*2),x>0?.2:.75],mood:x>0?-.5:1,smile:-.25,rung:.35,lh:[lerp(-60,-210,outBack(x)),lerp(-120,-190,x)],rh:[lerp(60,210,outBack(x)),lerp(-120,-190,x)]});
    if(s.t<a+1.6)sachLuat(960,lerp(840,790,x),1.15,{mo:1,xe:x*1.35+max(0,s.t-a-.55)*2.2,rot:0});for(let i=0;i<20;i++){const v=s.t-a-.15-.02*i;if(v<=0)continue;at(960+(rand(i)-.5)*1700*outCubic(v/1.3)+50*sin(v*3+i),800-520*outCubic(v/.8)+260*v*v*.6,v*3*(rand(i+2)-.5)*2);box(-46,-60,92,120,KEM,5);for(let j=0;j<3;j++)box(-32,-38+j*26,64*(.5+.5*rand(i+j)),7,'#c9ab8a',3);done()}
    done()}
  else{const u=s.t-c+.2;bg('#0f7a78','#1fae9e','#bff0b0');rays(960,1200,{n:14,c:'#ffffff',a:.1,r:1900});camera(960,540,lerp(1.1,1,outCubic(u)));for(let i=0;i<26;i++){at(rand(i)*W,frac(rand(i+3)+s.t*.06)*1200-60,s.t+i);box(-26,-34,52,68,'#ffffff55',4);done()}
    // ba câu hỏi mới: bầu trời, hàng xóm, đôi tai
    [0,1,2].forEach(i=>{const e=outBack((u-.15-i*.3)/.5);if(e<=0)return;at(400+i*560,520+14*sin(s.t*2+i),(i-1)*.05,e);box(-218,-286,450,610,'#0a4a4a55',26);box(-230,-300,450,610,KEM,26);box(-206,-276,402,440,['#8fd0f0','#ffc98a','#c9b0f0'][i],18);if(i===0){cloud(-20,-90,1.1,'#fff6d8');smoke(10,130,{n:7,h:260,w:50,c:'#d8c04a',lean:60})}else if(i===1){hills;path('M-206 100H196V164H-206Z','#5aa86a');nui(70,110,.6,{w:170,h:300,r:40,c:'#8a4a86',seed:33,eyeR:26,bong:0,shut:1});nha(-110,120,1.05,{den:1})}else{path('M-30 80C-110 40-120-170 10-190C130-200 140-60 70-10C40 20 60 90 10 110C-10 116-26 100-30 80Z','#e8946a');path('M-20-60C-30-140 80-150 74-70C70-30 20-30 24 20','#a8543f',14);for(let j=0;j<3;j++)ring(110,-60,60+j*38+10*frac(s.t),'#ffffff',9,-.6,.6)}if(e>.5)text(-5,236,String(i+1),110,{c:'#5a2a7a',w:900});done()});
    trongTai(960,1190,.95,{look:[.8*sin(s.t*2),-1],smile:.7,rung:.25,lh:[-140,-260],rh:[140,-260]});done()}vignette(.28)},
});

// ==== src/80-cau-hoi.js
// ===== CHƯƠNG 8: ba câu hỏi tốt hơn. Laki, sóng thần: kể chậm, không đùa. =====
KZ.enter({'laki':{type:'zoom',x:400,y:500,len:.7},'laki-doi':{type:'fade',len:.7,c:'#4a4456'},'luu-huynh':{type:'wipe',dir:'up',len:.7},'mua-he':{type:'zoom',x:960,y:620,len:.6},'sib-bien':{type:'fade',len:.6,c:'#3a0f2a'},'hang-xom':{type:'push',dir:'left',len:.6},'song-bien':{type:'fade',len:.8,c:'#1a1238'},'cau-ba':{type:'fade',len:.7,c:'#0b0720'}});
// lớp đất/biển gợn tới đáy khung
const lop=(y,c,a=14,f=.006,p=0)=>{g.beginPath();g.moveTo(-600,2200);for(let x=-600;x<=2520;x+=60)g.lineTo(x,y+a*sin(x*f+p));g.lineTo(2520,2200);g.closePath();fill(c)};
// dải mù lưu huỳnh trôi ngang
const mu=(y,h,a,c='#d8cf7a',n=16,sp=.03,sd=1)=>{g.save();fade(a);for(let i=0;i<n;i++){const x=frac(rand(sd+i)+s0()*sp*(.6+rand(i)))*2700-400;oval(x,y+(rand(sd+i*3)-.5)*h,260+220*rand(i+2),34+46*rand(i+5),i%3?c:lite(c,.3))}g.restore()};
const s0=()=>T;
// nhà cỏ Iceland
const nhaCo=(x,y,s,o={})=>{const {den=0,co='#5a9a5a',v='#6a5a5a'}=o;at(x,y,0,s);path('M-130 0V-70Q-120-90-100-92H100Q120-90 130-70V0Z',v);for(let i=0;i<12;i++)box(-122+(i%6)*42,-34-floor(i/6)*32,36,24,lite(v,.12),8);path('M-156-74Q-60-190 0-196Q60-190 156-74Q80-96 0-98Q-80-96-156-74Z',co);path('M0-196Q60-190 156-74Q80-96 20-98Z',dark(co,.22));box(-26,-76,52,78,'#4a2a30',6);box(52,-66,36,30,den?mix('#3a3550','#ffcf6a',den):'#3a3550',4);if(den)glow(70,-50,120,'#ffcf6a',.6*den);done()};
const cuu=(x,y,s,o={})=>{const {dir=1,cui=0,c='#fff6ea'}=o;at(x,y,0,s*dir,s);softShadow(0,4,80,12,.3);for(const k of[-40,-22,24,42])line(k,-40,k,0,'#3a2a3a',11);for(const[a,b,r]of[[-44,-72,34],[-14,-88,38],[22,-86,36],[46,-66,30],[0,-58,42]])dot(a,b,r,c);at(74,-74+cui*56,cui*.6);oval(0,0,26,20,'#3a2a3a');oval(-14,-14,16,8,'#3a2a3a',-.5);dot(8,-5,4,'#fff');done();done()};
// tàn tích san hô, cúc đá
const cucDa=(x,y,r,c,k=1,dir=1)=>{at(x,y,.1*sin(T*1.2+x),dir,1);g.save();fade(k);dot(0,0,r,dark(c,.25));dot(-r*.05,-r*.05,r*.9,c);g.beginPath();for(let i=0;i<=50;i++){const a=i/50*TAU*2.1,q=r*.86*(1-i/54);i?g.lineTo(cos(a)*q,sin(a)*q):g.moveTo(cos(a)*q,sin(a)*q)}pen(dark(c,.4),r*.1);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*r*.66,sin(a)*r*.66,cos(a)*r*.86,sin(a)*r*.86,lite(c,.3),r*.07)}for(let i=0;i<6;i++)curve(r*.7,r*(.3-.02*i),r*1.3,r*(.1+.16*i)+8*sin(T*4+i),r*1.75,r*(-.1+.2*i),lite(c,.25),r*.1);dot(r*.72,r*.1,r*.2,'#fff');dot(r*.78,r*.1,r*.11,THAN);g.restore();done()};
const sanHo=(x,y,s,i,c)=>{at(x,y,0,s);if(i%3===0){for(let k=-2;k<=2;k++){curve(0,0,k*20,-60,k*42+6*sin(T+k),-140-20*(2-abs(k)),c,20);dot(k*42+6*sin(T+k),-140-20*(2-abs(k)),15,lite(c,.2))}}else if(i%3===1){for(let k=0;k<5;k++){oval(0,-20-k*26,90-k*13,18,dark(c,.05*k));oval(0,-26-k*26,84-k*13,12,lite(c,.15))}}else{dot(0,-40,64,c);for(let k=0;k<9;k++)curve(-50+k*12,-20-30*sin(k/8*PI),-44+k*11,-50-34*sin(k/8*PI),-40+k*10,-70-30*sin(k/8*PI),dark(c,.2),5)}done()};
KZ.film({
'laki'(s){const a=s.at('Iceland'),b=s.at('Laki'),c=s.at('pouring lava');
  if(s.t<b-.15){// từ bầu trời lao xuống hòn đảo
    const k=inOut(s.t/(b-.2)),z=khi(s.t,a-.2,1.4);bg('#4aa8e0','#1f7ab8','#165a98');camera(lerp(1040,1000,k),lerp(600,560,k),lerp(.8,1.4,k),lerp(-.16,.04,k));for(let i=0;i<60;i++)box(rand(i)*2600-340+20*sin(s.t+i),rand(i+4)*1800-360,50+70*rand(i),6,'#8fd0f0aa',3);
    const bo=[[560,470],[640,380],[720,440],[700,330],[820,350],[860,420],[960,330],[1080,300],[1180,350],[1300,320],[1400,420],[1440,540],[1380,640],[1240,720],[1080,790],[900,800],[780,740],[640,720],[720,640],[590,620],[680,540]];g.save();g.translate(14,26);smoothPts(bo);fill('#0f4a80');g.restore();smoothPts(bo);pen('#d8f6ff',26);smoothPts(bo);fill('#6abf6a');clip(()=>{g.beginPath();g.rect(0,0,10,10);smoothPts(bo)},()=>{for(let i=0;i<30;i++)blob(560+rand(i)*880,320+rand(i+3)*470,40+50*rand(i+6),i%3?'#58a85c':'#8ad07a',{seed:i,t:0});blob(1200,560,150,'#c8dcf0',{seed:4,sy:.7,t:0});blob(1190,548,132,'#ffffff',{seed:4,sy:.7,t:0});blob(960,470,60,'#ffffff',{seed:7,sy:.7,t:0});blob(1000,690,46,'#ffffff',{seed:9,t:0})});
    for(let i=0;i<9;i++){const q=khi(s.t,a+.35+i*.06,.3);const x=960+i*22,y=690-i*20;glow(x,y,50,'#ff7a2a',.8*q);dot(x,y,9*q,'#fff0a6');ring(x,y,15*q,'#c81f3a',5)}
    g.save();fade(.95);for(let i=0;i<8;i++){const q=1+k*1.5,x=1000+(rand(i)*1900-950)*q,y=560+(rand(i+3)*1200-600)*q;cloud(x,y,1+k,'#ffffff')}g.restore();done();tag(1420,170,'1783',{p:khi(s.t,s.at('seventeen'),.4),size:88,b:'#2a6a5a'})}
  else{const u=s.t-b+.15,m=clamp((s.t-c+.1)/(s.d-c-.3)),h=min(m*3.2,3),mu1=h<1?0:0,co=h<.9?0:h<1.9?clamp((h-.9)*2.5):1,tu=h<1.9?0:clamp((h-1.9)*1.6),M=(a,b,d)=>tu>0?mix(b,d,tu):mix(a,b,co);
    bg(M('#5ab0d8','#d88a6a','#3a4a7a'),M('#b8e4ea','#f0c08a','#8a9ac8'),M('#f0f0c0','#ffe0a8','#d8dcf0'));camera(lerp(1240,960,inOut(u/2.6)),lerp(740,560,inOut(u/2.6)),lerp(1.7,1,inOut(u/2.6)),lerp(-.05,0,inOut(u/2.6)));glow(320,lerp(180,420,m),400,'#fff3c0',.8);dot(320,lerp(180,420,m),60,'#fffbe0');clouds(4,{y0:60,y1:240,a:.7});peaks(470,M('#7a9ac0','#9a7a9a','#5a6a9a'),{n:7,h:210,seed:9});
    lop(480,M('#5a9a78','#a88a5a','#b8c4e0'),16,.004);lop(590,M('#6ab870','#c89a4a','#dce4f4'),18,.005,2);lop(740,M('#58a85c','#b07a40','#eef2fb'),20,.004,4);for(let i=0;i<46;i++)oval(rand(i)*2000-40,560+rand(i+4)*520,40+60*rand(i+2),8+8*rand(i),M('#7acb72','#d8a850','#ffffff'));
    // dung nham dồn dần thành sông
    const W3=lerp(24,130,khi(s.t,c-.2,2.4));for(let i=0;i<5;i++){const j=[1,3,5,6.5,8][i],x=lerp(520,1720,j/8)-14,y=lerp(545,930,j/8)-10,P=[[x,y-20],[x-60,y+90],[x-10,y+170],[x-130,y+270],[x-100,y+420],[x-200,y+620]];for(const[cc,w]of[['#5a1a34',1.25],['#c81f3a',1],['#ff7a26',.7],['#ffc04a',.3]]){smoothPts(P,false);pen(cc,W3*w*(.5+i*.16))}}
    hangLaki(520,1720,545,930,9,{phun:1,khoi:1,look:[-.2,.2]});
    if(tu>.2)for(let i=0;i<90;i++){const q=frac(rand(i)+s.t*(.12+.1*rand(i+3)));dot(frac(rand(i*2.1)+.03*sin(s.t+i))*2000-40,q*1160-40,4+6*rand(i+5),'#ffffff')}
    nhaCo(190,1000,.8,{den:.5+.5*tu,co:M('#5a9a5a','#a87a44','#eef2fb')});done()}
  vignette(.24)},
'laki-khoi'(s){const a=s.at('A strange haze'),b=s.at('and the sun');
  if(s.t<a-.1){// cận miệng núi thở ra
    const k=s.t/a,[ax,ay]=shake(3);bg('#3a4a6a','#7a7a7a','#c8b86a');camera(lerp(900,960,k)+ax,lerp(680,500,k)+ay,lerp(1.5,1.05,k));for(let i=0;i<4;i++)nui(200+i*560,980,1,{w:300,h:260,r:70,e:1.3,c:'#3f4460',seed:i+8,mat:0,lua:.8,bong:0});
    for(let i=0;i<70;i++){const q=frac(i/70+s.t*.13),an=(rand(i)-.5)*(1+q),x=960+an*1100*q+60*sin(i+s.t),y=640-q*860,r=50+170*q;dot(x+r*.1,y+r*.14,r,i%3?'#a89a48':'#8f8a52');dot(x-r*.1,y-r*.1,r*.8,i%3?'#d8c85a':'#c0b868')}
    nui(960,1240,2.5,{w:300,h:250,r:90,e:1.25,c:'#4a4f6a',seed:5,lua:1,dn:.5,eyeR:24,eyeY:.5,shut:.35,look:[0,-.8],smile:-.1,open:.9,mieng:1.1,ep:.14*sin(s.t*2.4),bong:0});daBay(960,620,s.t+1,{n:8,v:620,xoe:.4,r:16,chu:1.2});done();tag(960,170,'120,000,000 t',{p:khi(s.t,s.at('one hundred'),.4),size:92,b:'#7a6a1a'})}
  else if(s.t<b-.15){const u=s.t-a+.1,k=inOut(u/(b-a)),R=640;space({c:['#0a1440','#1a2a62','#3a3a7a'],neb:false,seed:6});camera(lerp(880,1080,k),lerp(520,560,k),lerp(1.35,1.15,k));quaDat(960,620,R,56,lerp(-6,14,k),{dat:'#6abf7a',ve(P){const I=P(64.1,-18.2);glow(I[0],I[1],90,'#ff7a2a',.9);dot(I[0],I[1],11,'#fff0a6');
      const D=[[64,-18],[62,-8],[60,2],[57,8],[53,5],[50,2],[47,8],[50,16],[54,22],[46,20],[42,14],[56,34],[48,34],[60,22],[43,3],[62,12]];D.forEach(([la,lo],i)=>{const q=clamp(k*2.1-i*.085);if(q<=0)return;for(let j=0;j<4;j++){const p=P(la+(rand(i+j*3)-.5)*8,lo-6+6*q+(rand(i*2+j)-.5)*14);if(p[2]<.05)continue;g.save();fade(.5*q);oval(p[0],p[1],90+40*rand(i+j),44+20*rand(j),j%2?'#e0d47a':'#c8b85a',.2);g.restore()}})}});done()}
  else{const u=s.t-b+.15,k=clamp(u/1.2),z=u/(s.d-b);bg('#6a2a3a','#c0604a','#e0a86a');camera(lerp(1000,960,z),lerp(600,510,z),lerp(1.22,1.02,z));glow(1180,330,620,'#ff3a2a',.55*k);dot(1180,330,150,mix('#ffe8b0','#e0202a',k));dot(1160,312,112,mix('#fff6d8','#f04a3a',k));mu(330,420,.34,'#d8a86a',20,.03,3);
    // mái nhà châu Âu, nhìn từ gác xép
    const T1=['#5a2a48','#6a3450','#4a2240'];for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=i*250-80+(r%2)*110,y=640+r*130,w=190+60*rand(i+r*9),h=90+80*rand(i*3+r);box(x,y-h,w,600,mix(T1[r],'#c0604a',.34-.14*r));poly([[x-20,y-h],[x+w/2,y-h-90-50*rand(i+r)],[x+w+20,y-h]],mix('#7a2a3a','#c0604a',.3-.12*r));box(x+w*.7,y-h-100,24,70,mix(T1[r],'#c0604a',.2));for(let q=0;q<3;q++)box(x+22+q*(w-50)/2.6,y-h+30,24,34,rand(i+q+r*5)>.5?'#ffcf7a':'#3a1a34',4)}
    box(330,250,90,500,'#5a2a48');poly([[316,250],[375,60],[434,250]],'#7a2a3a');dot(375,320,28,'#ffcf7a');
    box(-200,960,2400,300,'#2a1230');for(const[i,x,l]of[[1,620,1],[3,780,.6],[4,1460,-1]])folk(i,x,1010,i===4?1.15:1.5,{look:[l*.5,-.9],mood:.9,smile:-.15,open:.25,dir:1,rh:i===1?[52,-190]:undefined,c:{top:['','#6a4a8a','','#8a4a5a','#4a6a7a'][i]}});box(-200,985,2400,30,'#4a2240');for(let i=0;i<22;i++)box(i*96-60,1000,14,120,'#4a2240');mu(760,200,.22,'#e0b07a',10,.05,9);done()}
  vignette(.34)},
'laki-doi'(s){const a=s.at('The animals'),b=s.at('Then hunger'),c=s.at('almost one');
  if(s.t<a-.1){// sát mặt cỏ
    const k=clamp(s.t/(a-.3)),X=mix('#5fbf5a','#a8a070',k);bg(mix('#8fc8d8','#a8a08a',k),mix('#d8ecd0','#c8bc8a',k));camera(960,lerp(560,620,k),lerp(1,1.2,k));peaks(560,mix('#8aa8c0','#94907c',k),{n:7,h:150,seed:9});lop(570,mix('#6ab870','#a09a6c',k),14);for(let i=0;i<3;i++)cuu([420,1240,1560][i],[650,630,690][i],[.8,.6,1][i],{dir:i%2?-1:1,cui:.8+.2*sin(s.t*1.5+i),c:'#e8e0d4'});nhaCo(860,620,.5,{co:mix('#5a9a5a','#8f8a62',k)});lop(740,mix('#4fa858','#8f8a5c',k),10);
    for(let r=0;r<2;r++)for(let i=0;i<34;i++){const x=i*62-40+30*rand(i+r),h=(300+230*rand(i+r*7))*(r?1.1:.8),sag=k*70*rand(i+3),y=1180;g.beginPath();g.moveTo(x-20,y);g.quadraticCurveTo(x-6,y-h*.6,x+30*sin(s.t*1.3+i)+sag,y-h+sag*1.3);g.quadraticCurveTo(x+18,y-h*.5,x+22,y);fill(mix(r?'#2f8a4a':'#4aa858',i%2?'#8a8258':'#a89a68',clamp(k*1.6-.5*rand(i))));if(r&&i%4===1){const q=frac(s.t*.5+rand(i));dot(x+30*sin(s.t*1.3+i)+sag,lerp(y-h+sag,y-h*.5,q),10*(1-q*.5),'#e8e07a')}}
    mu(420,300,.35*k,'#d0c67a',14,.04,2);done()}
  else if(s.t<b-.1){// bãi quây trống
    const u=s.t-a+.1;bg('#8a8894','#b8ac9a','#d0c4a0');camera(lerp(900,980,u/3),560,1.12);lop(620,'#948c72',12);lop(760,'#857c66',10,.005,2);mu(560,160,.4,'#cfc48a',12,.03,5);for(const x of[260,560,860,1160,1460,1760]){box(x-14,520,28,400,'#5a4448',6);box(x-14,520,10,400,'#7a5e5c',4)}for(const y of[600,730]){g.save();box(-200,y,1080,26,'#6a5052',8);box(1140,y,1100,26,'#6a5052',8);g.restore()}
    at(880,610,-.9*khi(s.t,a-.1,.2));done();box(872,600,16,26,'#5a4448');at(1000,612,.25);box(-130,0,270,24,'#6a5052',8);box(-130,120,270,24,'#6a5052',8);box(110,-12,20,160,'#6a5052',6);done();// chuông không còn ai đeo
    const w=.22*sin(s.t*2.2)*exp(-u*.3);at(560,612,w);line(0,0,0,70,'#3a2a34',7);path('M-34 130Q-30 70 0 66Q30 70 34 130Z','#b8893a');path('M6 67Q30 70 34 130H14Z','#8a6428');oval(0,130,38,8,'#7a5626');dot(0,140,10,'#5a3e20');done();for(let i=0;i<8;i++)curve(300+i*170,960+20*(i%3),320+i*170,900,340+i*170+6*sin(s.t+i),880,'#a89a70',8);done()}
  else{// trong nhà cỏ: năm chỗ ngồi
    const u=s.t-b+.1,tat=khi(s.t,c+.7,.9),z=u/(s.d-b);bg('#1f1830','#33243c');camera(lerp(960,1020,z),lerp(540,590,z),lerp(1,1.14,z));for(let i=0;i<13;i++)box(i*160-80,0,150,760,i%2?'#3a2a40':'#33253a');for(let i=0;i<4;i++)box(-100,40+i*4+i*150,2200,14,'#2a1e32');box(-200,740,2400,500,'#2a1c2c');glow(960,560,720,'#ffb85a',.42*(1-.25*tat));
    box(800,180,320,210,'#4a3444',10);box(816,196,288,178,'#8a8c98',6);line(960,196,960,374,'#4a3444',12);line(816,285,1104,285,'#4a3444',12);g.save();fade(.8);for(let i=0;i<14;i++)dot(830+frac(rand(i)+s.t*.02)*260,205+frac(rand(i+3)+s.t*.12)*160,4,'#ffffff');g.restore();
    [0,1,2,3,4].forEach(i=>{const x=440+i*260,vang=i===3,A=vang?1-tat:1;box(x-60,700,120,20,'#5a3e3e',6);box(x-48,716,14,150,'#4a3234');box(x+34,716,14,150,'#4a3234');if(A>0){g.save();fade(A);folk([0,3,4,1,2][i],x,850,[1.75,1.7,1.25,1.7,1.35][i],{dir:i<2?1:-1,pose:'stand',look:[.4,.7],smile:-.25,mood:1,open:0,c:{skin:['#f0c4a0','#e8b896','#f4ccac','#e8b896','#f0c8a8'][i],hair:['#6a4a3a','#8a6a3a','#a8743a','#5a4038','#b89058'][i],top:['#6a5478','#5a6a80','#7a5a5a','#5a5a7a','#7a6650'][i],leg:'#33283c'}});g.restore()}});
    box(260,800,1400,46,'#7a5648',10);box(260,800,1400,14,'#9a7058',8);box(330,840,34,400,'#5a3e38');box(1556,840,34,400,'#5a3e38');for(let i=0;i<5;i++){const x=440+i*260;path(`M${x-46} 768H${x+46}Q${x+36} 802 ${x} 802Q${x-36} 802 ${x-46} 768Z`,'#a8907a');oval(x,768,46,9,'#5a4640')}
    box(1084,740,16,60,'#fff0d8',4);flame(1092,742,.3);glow(1092,720,240,'#ffcf7a',.6);done()}
  vignette(.42)},
'luu-huynh'(s){const a=s.at('But sulfur'),b=s.at('floating above'),c=s.at('throwing');
  if(s.t<a+.15){const u=s.t/a,k=inOut((s.t-a+.9)/1);bg('#2a3a78','#6a8ab8','#b8c8d0');camera(960,lerp(620,140,k),lerp(1.05,1.15,k));cot(420,1060,900,{w:120,k:1,c:['#3a2a48','#6a5470','#9a849a'],lua:'#ff7a3a',du:.8,sp:.14});
    for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*(.3+.2*rand(i+2))),x=520+rand(i*1.9)*1500-80*q;cuc(x,lerp(240,1010,q),8+16*rand(i+5),i,s.t*2+i,{c:i%2?'#5a4a64':'#7a6a80'})}for(let i=0;i<7;i++)cloud(760+i*200,300+40*(i%2)+8*sin(s.t+i),1.5,'#7a88a8');for(let i=0;i<60;i++){const q=frac(rand(i+20)+s.t*1.1);line(700+rand(i+6)*1300-q*50,360+q*680,694+rand(i+6)*1300-q*50,400+q*680,'#a8d8f8',6)}lop(1010,'#6a6474',8);for(let i=0;i<9;i++)nha(700+i*140,1030,.6,{c:'#a89aa0',mai:'#6a5a6a',den:1});
    // vài giọt sáng ở lại trên cao
    for(let i=0;i<26;i++){const x=rand(i)*2000,y=-330+rand(i+3)*420;glow(x,y,46,'#fff6b0',.7);dot(x,y,9,'#fffbe0')}done()}
  else if(s.t<c-.2){// giữa đám giọt sáng, sát ống kính
    const u=s.t-a-.15,z=khi(s.t,b-.3,1.2);bg('#1c2a6a','#3a6ab0','#8ac8e0');camera(lerp(1000,900,z),lerp(520,560,z),lerp(1.35,1,z),.02*sin(u));g.save();fade(.9);for(let i=0;i<9;i++)cloud(i*260-80,1090+20*sin(i*2),2.2,'#b8c8e0');for(let i=0;i<34;i++)line(rand(i)*1920,1120,rand(i)*1920-14,1200,'#8ac0f0',6);g.restore();
    lightShafts({n:7,c:'#fff3b0',a:.2,h:1200,lean:-300});for(let i=0;i<44;i++){const d2=.3+rand(i+8),x=frac(rand(i)+u*.018*d2)*2200-140,y=60+rand(i*2.7)*860+16*sin(u*1.4+i),r=16+72*d2*d2;glow(x,y,r*2,'#fff0a0',.35);dot(x,y,r,'#ffe88a');dot(x-r*.1,y-r*.12,r*.84,'#fff6c8');dot(x-r*.34,y-r*.38,r*.24,'#ffffff');ring(x,y,r*.7,'#ffffff88',r*.08,.2,1.4)}
    const dx=lerp(1700,1180,outCubic(u/.9));dom(dx,430,1.55,{dir:-1,look:[.6,.2],open:.35,smile:1,glow:1,rh:[110,30],lh:[-60,90]});at(dx-196,466,.1*sin(u*2));dot(0,0,66,'#ffd84a');dot(-5,-6,54,'#fff6c8');dot(-20,-24,15,'#fff');done();for(let i=0;i<3;i++){const q=frac(u*.7+i/3);line(dx-240-q*300,430-q*360,dx-290-q*300,370-q*360,'#ffffff',9)}done()}
  else{// nhìn từ không gian: tấm màn mỏng hắt nắng lại
    const u=s.t-c+.2,k=u/(s.d-c+.2);space({c:['#0a0c34','#1a2262','#3a3a86'],neb:false,seed:9});camera(lerp(1040,960,k),lerp(520,560,k),lerp(1.2,1,k),-.05);const Y=1720,R=1100;glow(180,120,520,'#fff0b0',1);dot(180,120,110,'#fffbe0');quaDat(960,Y,R,20,100+u*4,{dat:'#5ac07a'});ring(960,Y,R+46,'#fff0a0aa',26,-PI*.92,-PI*.08);for(let i=0;i<60;i++){const an=-PI*(.14+.72*i/60)+.02*sin(u+i),r=R+36+22*rand(i);dot(960+cos(an)*r,Y+sin(an)*r,6+6*rand(i+3),'#fffbe0')}
    for(let i=0;i<9;i++){const an=-PI*(.3+i*.052),hx=960+cos(an)*(R+46),hy=Y+sin(an)*(R+46),q=frac(u*.7+i*.17),di=q<.55?q/.55:1,ve=q>.55?(q-.55)/.45:0;g.save();const p0=[240+i*10,190+i*8];if(q<.6){const e=[lerp(p0[0],hx,di),lerp(p0[1],hy,di)],e2=[lerp(p0[0],hx,max(0,di-.18)),lerp(p0[1],hy,max(0,di-.18))];line(e2[0],e2[1],e[0],e[1],'#ffe28a',14)}if(ve>0){const ux=hx+(i%4?ve*360:ve*-90),uy=hy+(i%4?-ve*520:ve*260);fade(i%4?1:.6);line(lerp(hx,ux,.7),lerp(hy,uy,.7),ux,uy,'#fffbe0',i%4?14:7);spark(hx,hy,46*(1-ve),'#ffffff')}g.restore()}done()}
  vignette(.26)},
'mua-he'(s){const a=s.at('The next June'),b=s.at('and harvests');
  if(s.t<a-.15){const k=s.t/a;space({c:['#0f0c3a','#2a1a62','#5a3a7a'],neb:false,seed:3});camera(lerp(900,980,k),540,lerp(1.25,1.02,k));quaDat(960,560,430,8,lerp(118,60,k),{ve(P){const q=P(-8.25,118);if(q[2]>0){glow(q[0],q[1],110,'#ff7a2a',.9);tt('tambora',q[0],q[1]+16,.13,{bong:0,shut:0,look:[-.8,-.4]})}clip(()=>g.arc(960,560,430,0,TAU),()=>{for(let j=0;j<5;j++)for(let i=0;i<50;i++){const lo=118-i*4.2-j*6;if(i/50>k*1.5)break;const p=P(-22+j*13+5*sin(i*.4+j),lo);if(p[2]<.03)continue;g.save();fade(.42);oval(p[0],p[1],60+20*sin(i),17,j%2?'#ffe9a8':'#e8c8b0');g.restore()}})}});done()}
  else if(s.t<b-.15){// trang trại New York, tháng Sáu
    const u=s.t-a+.15;bg('#8a9ac0','#c0c8dc','#e8dcd8');camera(lerp(860,1000,u/3),lerp(600,560,u/3),lerp(1.2,1.02,u/3));glow(1500,210,300,'#ffe0c0',.6);dot(1500,210,58,'#ffe8d0');hills(600,'#9ab0b8',{amp:30,seed:4});for(let i=0;i<12;i++)tree(i*175-20,630+10*(i%3),.6,{c:i%2?'#5a9a78':'#4a8a70',seed:i});for(let i=0;i<12;i++)oval(i*175-20,466+10*(i%3),56,14,'#ffffff');lop(640,'#eef2fb',10);
    box(1380,400,330,250,'#b8444a');box(1580,400,130,250,'#8a2f42');poly([[1350,410],[1430,290],[1660,290],[1740,410]],'#7a3a4a');poly([[1350,410],[1430,290],[1660,290],[1690,330],[1560,316],[1440,350]],'#ffffff');box(1470,500,100,150,'#fff0e0',4);line(1470,500,1570,650,'#b8444a',8);line(1570,500,1470,650,'#b8444a',8);
    for(let r=0;r<4;r++){const y=760+r*96,sc=.6+r*.2;for(let i=0;i<15;i++){const x=i*150-90+(r%2)*70;if(abs(x-820)<150&&r>0&&r<3)continue;at(x,y,.06*sin(s.t*1.4+i),sc);curve(0,0,4,-60,0,-112,'#4aa05a',11);for(const d of[-1,1]){curve(0,-40,d*36,-90,d*66,-44,'#5ab86a',12);curve(0,-70,d*26,-116,d*48,-80,'#4aa05a',10);oval(d*36,-72,24,8,'#ffffff',d*.4)}oval(0,-114,16,9,'#fff');done()}}
    folk(3,820,990,2.1,{look:[.4,-.8],mood:1,open:.35,smile:-.2,rh:[86,-150+4*sin(s.t*3)],lh:[-74,-20],c:{top:'#5a8ab8',leg:'#6a4a3a'},hat(){path('M-92-196Q0-222 92-196L84-184Q0-200-84-184Z','#d8a84a');path('M-48-200C-44-254 44-254 48-200Z','#e8c06a');oval(0,-240,40,12,'#ffffff')}});at(990,694);done();
    for(let i=0;i<120;i++){const q=frac(rand(i)+s.t*(.14+.14*rand(i+3)));dot(frac(rand(i*2.3)+.04*sin(s.t*.8+i))*2100-90,q*1200-60,5+8*rand(i+5),'#ffffff')}done();tag(400,170,'June 1816',{p:khi(s.t,a+.15,.4),size:84,b:'#2a5a8a'})}
  else{// ruộng nhìn thẳng từ trên, xám dần dưới mưa
    const u=s.t-b+.15,k=clamp(u/1.7);bg('#6a6a5a');camera(960,540,lerp(1.05,1.22,u/3),.05-.03*u);const C=['#8fc05a','#e8c84a','#a8d06a','#d8b040'],D=['#7a7058','#8a7a5a','#6a6450','#857252'];for(let r=-1;r<6;r++)for(let i=-1;i<8;i++){const x=i*300-60+(r%2)*90,y=r*230-60,id=abs(r*8+i),q=clamp(k*1.7-.7*rand(id)),c=mix(C[id%4],D[id%4],q);box(x+6,y+6,288,218,c,14);for(let j=0;j<9;j++)line(x+26+j*30,y+18,x+26+j*30,y+212,dark(c,.12),9)}
    const R=[[-100,260],[360,420],[800,380],[1200,640],[1640,600],[2050,820]];smoothPts(R,false);pen('#6a5a4a',70);smoothPts(R,false);pen('#8a7862',52);
    for(let i=0;i<7;i++){const x=1300+(i%3)*96,y=250+floor(i/3)*86;at(x,y,.2*(i%2));box(-34,-28,68,56,'#b8605a',4);box(-34,-28,34,56,'#d07a6a',4);line(0,-28,0,28,'#8a3f48',5);done()}
    // xe kéo trống trên đường, nhìn từ trên
    const X=lerp(540,980,u/3.4),Y=lerp(410,500,u/3.4);at(X,Y,.24);box(-10,12,210,100,'#1a102855',10);box(0,-50,200,100,'#7a4e38',8);box(14,-38,172,76,'#a87a54',4);for(let i=0;i<4;i++)line(20+i*48,-38,20+i*48,38,'#8a603f',5);for(const d of[-1,1]){box(24,d*62-8,50,16,'#4a2e2a',6);box(130,d*62-8,50,16,'#4a2e2a',6)}line(200,0,290,0,'#4a2e2a',10);for(const[px,py,c]of[[320,0,'#c8a868'],[-70,30,'#8a5a7a'],[-90,-36,'#5a7a8a']]){oval(px,py+6*sin(s.t*7+px)*.3,26,44,dark(c,.25));dot(px,py,30,c);dot(px,py,15,lite(c,.2))}done();
    for(let i=0;i<70;i++){const q=frac(rand(i)*3+s.t*1.4),x=rand(i*2.1)*2000,y=rand(i+7)*1100;ring(x,y,6+22*q,alpha('#d8e4f0',.7*(1-q)),4)}g.save();fade(.5);for(let i=0;i<5;i++)cloud(frac(rand(i)+s.t*.02)*2600-300,rand(i+4)*1000,2.8,'#5a5a6a');g.restore();done()}
  vignette(.26)},
'sib-bien'(s){const a=s.at('and changed the air'),b=s.at('Most kinds');
  if(s.t<b-.2){// mặt cắt: mạch lửa xuyên vỉa than, khí lên trời
    const k=inOut((s.t-a+.4)/1.6),dc=k;camera(960,lerp(900,190,k),lerp(1.12,1,k));bg('#2a1540','#8a3a5a','#c87a5a');g.save();g.translate(0,-700);bg(mix('#3a3070','#4a2a3a',dc),mix('#a85a7a','#a85a4a',dc),mix('#e89a7a','#c8825a',dc));g.restore();for(let i=0;i<60;i++){const q=frac(i/60+s.t*.1),x=120+(i%6)*340+90*sin(i*1.9+s.t*.5)*(1+q),y=380-q*1000,r=(60+150*q);dot(x,y,r,i%3?'#5a3040':'#7a4448');dot(x-r*.2,y-r*.2,r*.6,i%3?'#7a4a50':'#9a5e58')}
    peaks(420,'#4a1f44',{n:9,h:90,seed:6,snow:''});lop(420,'#c83a2a',8);lop(446,'#5a2f4a',10);lop(620,'#4a2644',12,.005,1);const V=(y,h)=>{g.beginPath();g.moveTo(-100,y);for(let x=-100;x<=2020;x+=60)g.lineTo(x,y+14*sin(x*.005+y));for(let x=2020;x>=-100;x-=60)g.lineTo(x,y+h+14*sin(x*.005+y));g.closePath();fill('#15101f');for(let i=0;i<30;i++){const x=rand(i+y)*2000;poly([[x,y+20],[x+30,y+12],[x+44,y+34],[x+14,y+44]],'#3a3450')}for(let i=0;i<26;i++){const x=i*78-20,q=.5+.5*sin(s.t*3+i*2);glow(x,y+14,90,'#ff5a1f',.55*q);if(i%2)flame(x,y+18,.42+.14*q,{seed:i})}};V(680,96);lop(800,'#5a2a40',10,.006,3);V(930,110);lop(1070,'#6a2a3a',10);
    for(const[x,w]of[[380,60],[1010,84],[1580,56]]){const p=[[x-60,1500],[x+30,1200],[x-30,960],[x+24,720],[x,420]];for(const[cc,q]of[['#8a1434',1.3],['#ff5a26',.9],['#ffc04a',.4]]){smoothPts(p,false);pen(cc,w*q)}for(let i=0;i<8;i++){const h=frac(s.t*.35+i/8+rand(x));dot(x+20*sin(h*9+i),1250-h*840,14+16*h,'#ffe9a8aa')}}
    if(k<.7){at(1010,1230);blob(0,0,300,'#c81f3a',{sy:.5,seed:4});blob(0,0,270,'#ff6a26',{sy:.5,seed:4});eyes(0,-20,36,{look:[.6*sin(s.t),-.6],bc:THAN,mood:.4});mouth(0,44,70,{smile:0,c:THAN});done()}done()}
  else{// rạn san hô kỷ Permi mất dần
    const u=s.t-b+.2,k=clamp((u-.5)/(s.d-b-.7)),M=(c,q=k)=>mix(c,'#8f98a4',clamp(q));bg(mix('#1f9ab8','#5a6a7a',k),mix('#0f6a98','#4a5668',k),mix('#0a4070','#333c50',k));camera(lerp(880,1020,u/3.2),lerp(600,540,u/3.2),lerp(1.25,1.02,u/3.2));lightShafts({n:6,a:.16*(1-k*.7),h:1000});lop(900,mix('#c8a870','#858490',k),20,.004);for(let i=0;i<17;i++)sanHo(i*128-30,930+40*rand(i),.9+.6*rand(i+3),i,M(['#ff6a7a','#ffb04a','#c86ae0','#ff8a5a','#5ad0b0'][i%5],k*1.8-.8*rand(i)));
    const al=i=>1-smooth((k*1.35-.1-rand(i*3.3))/.16);for(let i=0;i<7;i++){const A=al(i);if(A>0)cucDa(200+i*265+40*sin(s.t*.5+i)+u*16,250+260*rand(i+5)+20*sin(s.t+i),44+40*rand(i),M(['#ff9a5a','#ffd05a','#e86a8a','#8ad06a'][i%4],k*.8),A,i%2?1:-1)}for(let i=0;i<24;i++){const A=al(i+11);if(A<=0)continue;g.save();fade(A);fish(frac(rand(i)+s.t*.03)*2200-140,140+rand(i+2)*620,.42+.4*rand(i),{c:M(['#ffcf4a','#ff7a8a','#6ae0d0'][i%3],k*.8),f:'#ffffff',seed:i});g.restore()}
    for(let i=0;i<50;i++){const q=frac(rand(i)+s.t*.05);dot(rand(i*1.7)*2000,q*1000,3+4*rand(i),alpha('#e0e4ea',.6*k+.1))}bubbles(10,{a:.4*(1-k)});done()}
  vignette(.36)},
'hang-xom'(s){const a=s.at('More than'),b=s.at('one hundred kilometers'),v=s.at('who lives');
  if(s.t<a-.15){// hàng rào giữa hai nhà
    const k=inOut((s.t-v+.2)/1.4);bg('#5ac0e0','#b8ecd8','#fff0b8');camera(lerp(520,1040,k),lerp(700,560,k),lerp(1.7,1.02,k));glow(300,200,360,'#fff6c8',.9);dot(300,200,70,'#fffbe0');clouds(4,{y0:80,y1:260});hills(640,'#7ad0a0',{amp:26,seed:4});
    nui(1330,900,1.5,{w:360,h:470,r:58,c:'#a8508a',seed:12,eyeR:30,eyeY:.45,shut:s.t<v+1.1?1:.35,look:[-.8,.4],smile:.5,lua:.5,bong:0});smoke(1330,190,{n:8,h:240,w:40,c:'#ffffff',lean:70});lop(880,'#5abf72',6);nha(330,890,2.5,{c:'#fff0d0',mai:'#e0604a',den:0});for(let i=0;i<13;i++){const x=70+i*70;box(x,800,34,130,'#ffffff',4);poly([[x,802],[x+17,776],[x+34,802]],'#ffffff')}box(40,840,930,18,'#e8ecf8');box(40,890,930,18,'#e8ecf8');box(-300,926,2700,500,'#48a864');
    for(let i=0;i<9;i++){const x=600+i*46;curve(x,980,x+3,950,x,930,'#2a8a50',7);dot(x,924,14,[DO,VANG,'#ff8ac0'][i%3]);dot(x,924,5,'#fff')}folk(4,520,1010,1.6,{look:[.8,s.t>v+.5?-.9:.5],open:s.t>v+.5?.4:0,smile:.8,mood:.4,rh:[96,-90],hold(){at(0,0,.4+.1*sin(s.t*3));path('M-10-26H50L44 26H-4Z','#3aa0c8');line(50,-6,84,-26,'#3aa0c8',11);done();for(let i=0;i<4;i++)dot(86+10*frac(s.t*2+i/4),-10+70*frac(s.t*2+i/4),5,'#bff0ff')}});done()}
  else{const u=s.t-a+.15,z=khi(s.t,b-.3,1.1);space({c:['#070a28','#121848','#2a2468'],neb:false,seed:11,dx:u*14});camera(lerp(960,1010,z),lerp(560,500,z),lerp(1.05,1.5,z));
    const V=[[-6,105],[-7.5,110.4],[-8,112.9],[-8.3,115.5],[-8.2,118],[1.1,124.8],[3.1,98.4],[13.3,123.7],[15.1,120.4],[14,121],[35.4,138.7],[32.8,131.1],[31.6,130.6],[42.5,140.8],[53,158.6],[-4.3,152.2],[25,121.5],[-39,175.6]];const la=6,lo=lerp(104,128,min(1,u/5));quaDat(960,560,470,la,lo,{bienC:'#1a3a7a',dat:'#2a5a6a',atmo:'#6a9aff',ve(P){for(let i=0;i<230;i++){const q=V[i%18],p=P(q[0]+(rand(i)-.5)*9,q[1]+(rand(i+5)-.5)*9);if(p[2]<.1)continue;const on=clamp(u*1.6-rand(i*3.1)*1.6);glow(p[0],p[1],15,'#ffd86a',.7*on);dot(p[0],p[1],3.2*on,'#fff6d0')}V.forEach((q,i)=>{const p=P(...q);if(p[2]<.12)return;at(p[0],p[1],0,.8*outBack(clamp(u*2-.05*i)));poly([[-15,8],[-4,-14],[4,-14],[15,8]],'#ff6a3a');dot(0,-15,4,'#fff0a6');done();if(z>0){g.save();fade(z);ring(p[0],p[1]-2,26+3*sin(s.t*3+i),'#ffffff',4);g.restore()}})}});done();
    tag(960,930,'800,000,000+',{p:khi(s.t,a+.35,.45),size:110,b:'#c62f5a',pad:34});tag(1530,220,'100 km',{p:khi(s.t,b-.05,.4),size:72,b:'#2a4a9a'})}
  vignette(.3)},
'song-bien'(s){const a=s.at('Krakatau pushed'),b=s.at('The waves'),h=s.at('higher than');
  if(s.t<a-.1){// biển rút khỏi bờ, đèn làng xa
    const k=smooth(s.t/(a-.2));bg('#1f1a48','#6a3458','#d86a4a');camera(lerp(1020,940,k),lerp(520,580,k),lerp(1.05,1.2,k));glow(1500,470,420,'#ff6a2a',.6);cot(1500,480,250,{w:34,n:26,k:1,c:['#2a1830','#4a2a44','#6a3a50'],du:1,sp:.06});lop(480,'#3a3a6a',3);const Y=lerp(720,560,k);lop(Y,'#2f4a7a',5,.006,s.t);g.save();fade(.7);for(let i=0;i<20;i++)box(rand(i)*2000,490+rand(i+3)*(Y-490),90*rand(i+1)+30,4,'#ff9a6a88',2);g.restore();lop(Y+10,'#7a5a62',6,.004,2);lop(Y+90,'#8f6a68',10,.005,1);lop(880,'#a87e70',12,.004);for(let i=0;i<14;i++)oval(rand(i)*1900,Y+60+rand(i+3)*220,90+80*rand(i),9,'#5a5a8a');
    for(const[x,y,r]of[[620,800,.3],[1120,770,-.28],[1420,850,.24]]){at(x,y,r);path('M-130-30C-100 20 100 20 140-40L110-30C60-10-60-10-120-28Z','#4a2a3a');line(0,-20,0,-150,'#4a2a3a',8);done()}for(let i=0;i<5;i++)nhaSan(120+i*110,980+16*(i%2),.42,{toi:.7,den:.9});cay_dua(60,1040,1.7,{seed:2});cay_dua(1840,1060,1.9,{seed:5,gio:-.1});done()}
  else if(s.t<b-.2){// so chiều cao: nước và tòa nhà mười tầng, bản vẽ lặng
    const u=s.t-a+.1,k=outCubic(clamp((u-.1)/2)),H2=640*k;bg('#1a2450','#33507a','#6a88a0');camera(lerp(900,1010,u/4.5),lerp(640,560,u/4.5),lerp(1.2,1,u/4.5));for(let i=0;i<9;i++)line(-200,960-i*110,2200,960-i*110,'#ffffff14',3);
    const n=khi(s.t,h-.3,.5);g.save();fade(n);box(1290,400,250,560,'#22305a',6);box(1300,410,230,550,'#8a9ac0',4);for(let r=0;r<10;r++)for(let q=0;q<4;q++)box(1318+q*52,424+r*54,36,32,(r+q)%3?'#ffd98a':'#4a5a8a',3);g.restore();
    const Yt=960-H2,wv=d=>{g.beginPath();g.moveTo(-500,1400);for(let x=-500;x<=860;x+=40)g.lineTo(x,960-H2*(.62+.38*smooth((x+300)/1160))+d+12*sin(x*.012+s.t*2+d));const cx=930-d*.5,ty=Yt+d;g.bezierCurveTo(cx+120,ty-10,cx+250,ty+H2*.12,cx+230,ty+H2*.34);g.bezierCurveTo(cx+180,ty+H2*.2,cx+60,ty+H2*.24,cx+50,lerp(ty,960,.55));g.quadraticCurveTo(cx+60,930,cx+260,985);g.lineTo(cx+260,1400);g.closePath()};
    [[0,'#0f3a5e'],[46,'#17527a'],[104,'#1f6a90']].forEach(([d,cc])=>{wv(d*k);fill(cc)});clip(()=>wv(104*k),()=>{for(let i=0;i<7;i++)curve(300+i*110,1000,500+i*80,960-H2*.5,900+i*20,Yt+170+i*16,'#3f8fb0',7)});for(let i=0;i<46;i++){const q=i/45,x=lerp(-300,1130,q),y=x<900?960-H2*(.62+.38*smooth((x+300)/1160))+6*sin(i*3+s.t*3):Yt+pow((x-900)/250,2)*H2*.3;dot(x,y,14+14*rand(i+6),i%2?'#d8ecf4':'#ffffff')}for(let i=0;i<14;i++)dot(1120+60*rand(i),Yt+H2*.34+frac(s.t*.8+rand(i+2))*H2*.4,7+9*rand(i),'#d8ecf4');
    lop(960,'#4a4a5e',5);if(n>.3){for(let i=0;i<3;i++)cay_dua(1640+i*90,966,.42,{seed:i});g.save();fade(n);line(1590,400,1590,956,VANG,7);line(1566,400,1614,400,VANG,7);line(1566,956,1614,956,VANG,7);g.restore();tag(1540,326,'30+ m',{p:khi(s.t,h+.2,.4),size:72,b:'#1a2450',r:0})}done()}
  else{// ba mươi sáu ngọn đèn, mỗi ngọn một nghìn người
    const u=s.t-b+.2,z=u/(s.d-b);bg('#1a1a44','#4a3a6a','#b87a7a');stars({n:50,a:.5});camera(960,lerp(600,540,z),lerp(1.16,1,z));glow(960,520,700,'#ffb890',.35);lop(520,'#3a3a66',2);lop(560,'#2f3260',4,.005,s.t*.4);lop(680,'#282a56',5,.006,s.t*.5+1);lop(840,'#20224a',6,.005,s.t*.4+3);daoDa(1500,528,.55,'#2a2450');
    for(let i=0;i<36;i++){const r=floor(i/9),x=170+(i%9)*200+(r%2)*90+16*sin(s.t*.5+i)-(r%2)*20,y=610+r*r*22+r*70+5*sin(s.t*1.1+i),q=clamp(u*1.6-.045*i),sc=.55+r*.24;if(q<=0)continue;glow(x,y-20*sc,120*sc,'#ffc06a',.7*q);oval(x,y+44*sc,20*sc,30*sc,alpha('#ffc06a',.3*q));path(`M${x-26*sc} ${y}L${x-20*sc} ${y-50*sc}H${x+20*sc}L${x+26*sc} ${y}Z`,mix('#3a3050','#ffd98a',q));box(x-7*sc,y-36*sc,14*sc,30*sc,'#fff6dc',5);box(x-38*sc,y,76*sc,10*sc,'#5a3a4a',5)}done()}
  vignette(.42)},
'cau-ba'(s){const a=s.at('Did anybody'),k=inOut(s.t/(a+.7));bg('#0f0c2c','#1f1842');camera(lerp(620,980,k),lerp(520,560,k),lerp(2.3,1,k));for(let i=0;i<13;i++)box(i*160-80,-100,150,860,i%2?'#231c48':'#1f1842');box(-200,760,2400,600,'#17122f');box(1380,120,330,300,'#2a2354',10);box(1396,136,298,268,'#2a3a78',6);line(1545,136,1545,404,'#2a2354',12);dot(1620,210,34,'#e8e0d0');poly([[1396,404],[1470,270],[1510,270],[1600,404]],'#1a2456');
  denPha(780,-60,780,790,430,.24,'#ffe0a0');box(330,660,900,34,'#5a3a4a',8);box(370,690,34,320,'#4a2f40');box(1150,690,34,320,'#4a2f40');
  // máy ghi chạy mà không ai xem, giấy tràn xuống sàn
  box(420,440,430,220,'#0c7f7c',18);box(420,432,430,210,NGOC,18);box(450,456,370,150,KEM,8);const am=t=>.35+.65*smooth((t-.5)/2);g.beginPath();for(let i=0;i<=70;i++){const q=i/70,t=s.t-q*1.6,y=531+clamp(amp1(t,am(t)*66),-68,68);i?g.lineTo(610+q*210,y):g.moveTo(610,y)}pen('#e23350',5);const ty=531+clamp(amp1(s.t,am(s.t)*66),-68,68);line(440,531,610,ty,THAN,8);dot(610,ty,8,'#e23350');dot(440,531,15,'#e8a93c');
  g.save();path('M830 470H900Q960 480 960 700Q960 900 1080 930H1420V1030H1020Q850 1000 850 700V606H830Z',KEM);clip(()=>poly2([[1000,930],[1420,930],[1420,1030],[1000,1030]]),()=>{});g.beginPath();for(let i=0;i<=80;i++){const q=i/80,x=1060+q*350,y=980+clamp(amp1(s.t-2-q*2,.8*44),-44,44);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#e23350',5);g.beginPath();for(let i=0;i<=30;i++){const q=i/30,y=500+q*360,x=905+20*sin(q*3)+clamp(amp1(s.t-1.6-q,.7*30),-30,30);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#e23350',5);g.restore();
  // ghế trống, tai nghe đặt trên lưng ghế
  at(620,1010,.0);box(-90,-190,190,24,'#8a5a4a',8);box(-80,-170,18,176,'#6a4238');box(72,-170,18,176,'#6a4238');box(-92,-420,20,240,'#8a5a4a',8);box(-92,-420,190,30,'#a87058',8);box(78,-420,20,240,'#8a5a4a',8);for(let i=0;i<3;i++)box(-50+i*44,-396,16,210,'#8a5a4a',5);done();done();vignette(.5)},
});

// ==== src/85-pinatubo.js
// ===== CHƯƠNG 9: có ai nghe không? Pinatubo, và lời giải cho cây kim =====
KZ.enter({'pinatubo':{type:'iris',x:960,y:620,len:.8},'cay-may':{type:'push',dir:'up',len:.6},'di-tan':{type:'wipe',dir:'left',len:.6},'pinatubo-no':{type:'flash',len:.35,c:'#fff0c8'},'pinatubo-dem':{type:'fade',len:.7,c:'#14122e'},'dat-canh':{type:'fade',len:.6,c:'#1a1238'},'cay-kim':{type:'zoom',x:960,y:540,len:.6},'may-dia-chan':{type:'cut'},'khong-phep':{type:'wipe',dir:'right',len:.6}});
// nhà nipa vùng Luzon: mái lá, sàn thấp
const nipa=(x,y,s,o={})=>{const {den=0,toi=0,tro=0,vong=0,cua=0}=o,M=c=>mix(c,'#141030',toi);at(x,y,0,s);for(const d of[-84,-28,28,84])box(d-6,-44,12,46,M('#5a3a2c'));box(-100,-52,200,12,M('#8a5a3c'));box(-90,-130,180,80,M('#d8a868'));for(let i=0;i<9;i++)line(-86+i*21,-128,-86+i*21,-54,M('#b8864a'),4);box(-20,-118,44,66,cua?M('#4a2a24'):M('#9a6a44'),3);if(cua)poly([[24,-118],[24+30*cua,-110],[24+30*cua,-46],[24,-52]],M('#9a6a44'));box(44,-112,34,32,den?mix('#3a2a3a','#ffd76a',den):M('#4a3030'),3);if(den)glow(60,-96,110,'#ffcf5a',.55*den);
  g.beginPath();g.moveTo(-124,-118);g.quadraticCurveTo(-70,-190,-50,-214+vong*30);g.quadraticCurveTo(0,-222+vong*70,50,-214+vong*30);g.quadraticCurveTo(70,-190,124,-118);g.closePath();fill(M('#8a6238'));for(let i=0;i<8;i++)line(-104+i*30,-122,-46+i*13,-206+vong*34,M('#a87a48'),4);
  if(tro>0){g.beginPath();g.moveTo(-126,-116);g.quadraticCurveTo(-76,-200,-54,-220-40*tro+vong*30);g.quadraticCurveTo(0,-232-50*tro+vong*74,54,-220-40*tro+vong*30);g.quadraticCurveTo(76,-200,126,-116);g.quadraticCurveTo(70,-172,46,-206+vong*30);g.quadraticCurveTo(0,-214+vong*70,-46,-206+vong*30);g.quadraticCurveTo(-70,-172,-126,-116);g.closePath();fill(M('#a8a0ac'))}done()};
// trâu nước: sừng cong, mặt phật ý
const trau=(x,y,s,o={})=>{const {dir=1,di=0,gian=1,lac=0}=o,w=T*7;at(x,y,0,s*dir,s);for(const[k,p]of[[-86,0],[-56,2],[48,1],[80,3]])limb(k,-70,k+16*di*sin(w+p*1.6),-4-max(0,cos(w+p*1.6))*12*di,38,38,1,'#3a3448',30);path('M-130-80C-140-160-60-178 10-172C100-178 128-130 112-70C60-36-90-40-130-80Z','#5a5268');curve(-110,-140,-20,-184,90,-154,'#7a7088',12);curve(-128,-110,-168,-90,-160,-40+8*sin(T*4),'#4a4458',9);dot(-160,-38,10,'#2a2438');at(140,-148,.1*sin(T*3)*lac);path('M-20-30C-60-90-120-70-124-40C-96-58-60-50-30-16Z','#d8ccb8');path('M30-30C70-96 130-78 136-46C106-62 70-52 40-14Z','#f0e6d0');oval(-44,-8,26,11,'#4a4458',.3);oval(56,-8,26,11,'#6a6078',-.3);path('M-36-30C-30-50 40-50 46-30L38 44C30 70-20 70-28 44Z','#6a6078');oval(5,46,34,24,'#8f849c');dot(-6,44,5,'#2a2438');dot(18,44,5,'#2a2438');eyes(5,-8,13,{gap:3.1,look:[.7,0],mood:-gian,lid:.35,lidc:'#5a5268',bc:'#2a2438'});curve(-8,62,6,56-6*gian,20,62,'#2a2438',4);done();done()};
// xe: 0 xe buýt, 1 xe tải, 2 xe bò kéo tay, 3 jeepney
const xe=(x,y,s,k,o={})=>{const {c='#ff8a3a',nguoi=1,den=0}=o,b=3*abs(sin(T*9+x*.01));at(x,y,0,s);softShadow(0,4,170,14,.35);const banh=(a,r=30)=>{dot(a,-r+2,r,'#1f1830');dot(a,-r+2,r*.5,'#a8a0b8');line(a+cos(T*9)*r*.4,-r+2+sin(T*9)*r*.4,a-cos(T*9)*r*.4,-r+2-sin(T*9)*r*.4,'#1f1830',4)};g.save();g.translate(0,-b);
  if(k===0||k===3){box(-170,-168,340,132,c,20);box(-170,-86,340,16,'#fff6e0');for(let i=0;i<5;i++){box(-150+i*58,-150,48,48,'#bfeaf4',6);if(nguoi){clip(()=>g.rect(-150+i*58,-150,48,48),()=>{const f=FOLK[(i+k)%FOLK.length];dot(-126+i*58,-116,17,f.skin);dot(-126+i*58,-128,17,f.hair);dot(-126+i*58,-112,14,f.skin);dot(-121+i*58,-114,2.6,THAN);dot(-130+i*58,-114,2.6,THAN)})}}for(let i=0;i<6;i++)box(-140+i*46,-200+(i%2)*8,40,34,['#d8604a','#4a8ac8','#e8c04a'][i%3],5);if(k===3){box(120,-120,80,84,c,10);box(140,-110,44,30,'#bfeaf4',4)}}
  if(k===1){box(-180,-70,260,30,'#5a4a5a',6);box(-180,-120,260,56,c,6);for(let i=0;i<5;i++)line(-170+i*60,-118,-170+i*60,-68,dark(c,.25),6);box(90,-150,96,112,'#3a8ac8',12);box(112,-138,60,44,'#bfeaf4',6)}
  if(den){dot(k===3?200:174,-62,9,'#fff6c8');g.save();fade(.3);poly([[176,-66],[430,-110],[430,10],[176,-54]],'#fff0b0');g.restore()}g.restore();banh(-108);banh(118);done()};
const loa=(x,y,r,s,t=0)=>{at(x,y,r,s);path('M-40-16H0L70-50V50L0 16H-40Z',DO);path('M0 2L70 6V50L0 16Z','#c62f1e');oval(70,0,14,50,'#ffb09a');box(-24,14,16,36,'#5a2a3a',5);if(t)for(let i=0;i<3;i++){const q=frac(T*1.5+i/3);g.save();fade((1-q)*.9);ring(60,0,60+q*170,'#ffffff',12*(1-q)+3,-.55,.55);g.restore()}done()};
const rung=(y,o={})=>{const {n=22,s=.6,c=['#1f8a5a','#2fa866','#24966a'],toi=0,gio=0}=o;for(let i=0;i<n;i++){const x=i*(2100/n)-60;at(x,y+16*(i%3),gio*.4);tree(0,0,s*(.8+.4*rand(i+y)),{c:mix(c[i%3],'#141030',toi),tr:mix('#6b3f5c','#141030',toi),seed:i});done()}};
KZ.film({
'pinatubo'(s){const a=s.at('A green hill'),b=s.at('asleep'),c=s.at('Few people'),z=khi(s.t,b-.3,1),z2=khi(s.t,c-.4,.9);
  bg('#4ac0d8','#a8ecd8','#fff0b0');glow(420,260,520,'#fff6c8',.95);dot(420,260,84,'#fffbe0');clouds(6,{y0:70,y1:300,a:.9});const w0=inOut(s.t/(b-.2));camera(lerp(lerp(lerp(560,900,w0),1080,z),700,z2),lerp(lerp(lerp(760,500,w0),560,z),720,z2),lerp(lerp(lerp(1.7,1.02,w0),1.75,z),1.55,z2));
  peaks(640,'#7ac0c0',{n:8,h:190,seed:21,snow:''});hills(640,'#5ab890',{amp:34,seed:4});const p=.03*sin(s.t*1.6);tt('pinatubo',1080,800,1.6,{shut:1,smile:.35,ep:p,bong:0});
  for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3);g.save();fade(sin(q*PI));ring(1150+110*q,640-190*q,16+30*q,'#ffffff',6);dot(1144+110*q,634-190*q,5+6*q,'#ffffff');g.restore()}
  lop(800,'#58c070',14,.005);// ruộng trên bụng đồi và dưới chân
  for(let i=0;i<4;i++){lop(830+i*56,['#8fd86a','#6ac45a','#a4e07a','#58b058'][i],8,.004,i);for(let j=0;j<26;j++){const x=j*78-30+(i%2)*36;curve(x,836+i*56,x+3,818+i*56,x-7,806+i*56,'#3f9a4a',5);curve(x,836+i*56,x+3,818+i*56,x+10,808+i*56,'#3f9a4a',5)}}
  trau(lerp(1500,1180,clamp(s.t/9)),930,.72,{dir:-1,di:.6,gian:0});nipa(260,850,1.05,{cua:1});nipa(1660,850,.85);for(let i=0;i<5;i++){const x=300+s.t*46+i*54,y=250+20*sin(s.t*2+i)+i*12,f=16*sin(s.t*9+i);curve(x-24,y-f,x-10,y-10,x,y,'#ffffff',7);curve(x,y,x+10,y-10,x+24,y-f,'#ffffff',7)}rung(1090,{n:9,s:.5});
  folk(3,620,905,1.15,{look:s.t>c?[.8,-.5]:[.5,.6],smile:.8,rh:[64,-30],lh:[-40,-26],open:s.t>c+.2?talk(s.t):0,hat(){path('M-70-196L0-250L70-196Q0-180-70-196Z','#e8c870')}});folk(4,820,915,1.05,{dir:-1,look:s.t>c?[-.7,-.5]:[.4,.4],smile:.8,rh:s.t>c+.3?[70,-150+12*sin(s.t*6)]:undefined,open:s.t>c+1.2?talk(s.t+2):0});
  done();tag(1500,170,'1991',{p:khi(s.t,.55,.4)*(1-khi(s.t,b-.4,.3)),size:92,b:'#1f7a5a'});vignette(.2)},
'cay-may'(s){const a=s.at('Scientists'),b=s.at('and plant'),c=s.at('And the needles');
  if(s.t<a-.1){// miệng khe hơi giữa rừng, đồi hé một mắt
    const z=s.t/a;bg('#5ab8d0','#c8ecd0');camera(lerp(1000,940,z),lerp(640,500,z),lerp(1.35,1.1,z));tt('pinatubo',960,1080,3,{shut:s.t<.7?1:.45,look:[.1,-.9],smile:-.15,ep:s.t<.9?.4*sin(s.t*20):0,bong:0});for(const[x,y,q]of[[960,340,1],[640,430,.6],[1260,450,.7]]){for(let i=0;i<22;i++){const u=frac(i/22+s.t*.24*(1+q*.3));g.save();fade(sin(u*PI)*.95);dot(x+80*sin(i*2.4+s.t)*u+60*u*u,y-u*560*q,(26+90*u)*q,i%3?'#ffffff':'#dfe8f4');g.restore()}}motes(20,{c:'#ffffff',a:.5});done()}
  else if(s.t<c-.15){// sườn dốc nghiêng, đoàn người chạy lên cắm máy
    const u=s.t-a+.1,k=clamp(u/(b-a+.6)),pl=s.t-b;bg('#4ab0d8','#b8e8e0','#ffe8b0');clouds(5,{y0:60,y1:340});camera(lerp(760,1000,k),lerp(640,520,k),1.18,-.03);peaks(760,'#7ac0c0',{n:7,h:200,seed:8,snow:''});const Y=x=>1010-x*.36;g.beginPath();g.moveTo(-400,1600);g.lineTo(-400,Y(-400));g.lineTo(2300,Y(2300));g.lineTo(2300,1600);g.closePath();fill('#4ab06a');g.beginPath();g.moveTo(-400,1600);g.lineTo(-400,Y(-400)+130);g.lineTo(2300,Y(2300)+130);g.lineTo(2300,1600);g.closePath();fill('#3a9a5e');for(let i=0;i<24;i++){const x=i*100-60;tree(x,Y(x)+(i%2?210:-4)+40*rand(i),i%2?.8:.42,{c:i%3?'#1f8a5a':'#2fa866',seed:i})}
    [0,1,2].forEach(i=>{const x=lerp(80+i*210,760+i*260,k),stop=k>=1;folk([1,5,2][i],x,Y(x)+26,1.25,{pose:stop?'stand':'run',look:stop?[.4,.7]:[.9,-.4],smile:.3,mood:.5,open:stop?0:.4,lean:stop?0:.12,rh:stop?[70,-40]:[50,-70],lh:stop?[20,-40]:[40,-64],c:{top:['#ff8a3a','#3a8ac8','#e8c04a'][i%3]},hold:stop?undefined:()=>{at(0,0,.1,.4);mayDo(0,40,1,{rung:0,den:0});done()}});const e=outBack((pl-.1-i*.3)/.4);if(pl>.1+i*.3){mayDo(x+110,Y(x+110)+34,.72*e,{rung:.15});if(pl-.1-i*.3<.5)puff(x+110,Y(x+110)+30,pl-.1-i*.3,{c:'#c8a878',r:60,n:6,dur:.5,rise:8})}});
    smoke(1700,180,{n:10,h:300,w:70,c:'#ffffff',lean:60});done()}
  else{const u=s.t-c+.15;bg('#134a5a','#0c2a48');camera(960,540,lerp(1.16,1,outCubic(u/1.4)));for(let i=0;i<14;i++)box(i*150-60,-200,6,1500,'#1a5a6a');[[500,330],[1420,330],[500,770],[1420,770]].forEach(([x,y],i)=>kimTo(s.t+i*3.3,clamp((u+.35-i*.1)/.3),x,y,1,{bien:()=>.12+.7*smooth((u-.2-i*.25)/1.2),vien:[NGOC,'#ff8a3a','#ffd35c','#6a8aff'][i]}));done()}
  vignette(.24)},
'kho-chon'(s){const a=s.at('Shout too early'),b=s.at('Shout too late');
  if(s.t<a-.1){const k=s.t/a,m=s.at('hard part');bg('#1f3a5a','#2a5a70');camera(lerp(900,960,k),lerp(520,560,k),lerp(1.3,1.12,k));box(300,80,1320,560,'#16283e',14);box(320,100,1280,520,'#8ad0d8',8);clip(()=>g.rect(320,100,1280,520),()=>{bg('#5ab8d0','#c8ecd0');tt('pinatubo',960,640,1.25,{shut:.35,look:[0,-.5],smile:-.1,bong:0});smoke(960,330,{n:12,h:260,w:60,c:'#ffffff'});rung(640,{s:.36})});line(960,100,960,620,'#16283e',14);box(-200,860,2400,500,'#5a3a48');box(-200,860,2400,22,'#8a5a5a');
    folk(1,660,1010,2.1,{look:[.8,.5],mood:1,smile:-.2,rh:[110,-120],lh:[-10,-150],c:{top:'#ff8a3a'}});folk(2,1290,1010,2.1,{dir:-1,look:[.8,.5],mood:1,smile:-.2,rh:[100,-112],lh:[10,-150],c:{top:'#3a8ac8'}});loa(960,826,-.12+.05*sin(s.t*3),1.9);done()}
  else if(s.t<b-.1){// gọi quá sớm: phố đông quay lưng dần
    const u=s.t-a+.1,k=clamp((u-.55)/2.1);bg('#ffcf7a','#ffe8b8');camera(960,lerp(560,520,u/3),lerp(1.15,1,u/3));for(let i=0;i<8;i++){const x=i*270-80;box(x,260+40*(i%3),240,560,['#f0906a','#e8b85a','#7ac0b0','#d87a8a'][i%4],6);poly([[x-14,264+40*(i%3)],[x+120,190+40*(i%3)],[x+254,264+40*(i%3)]],'#a84a4a');for(let q=0;q<4;q++)box(x+36+(q%2)*96,320+40*(i%3)+floor(q/2)*130,60,74,'#fff3d0',4)}box(-200,800,2400,500,'#d8a878');box(-200,800,2400,16,'#b88860');
    loa(230,480,.12,2.4,1);line(150,600,150,1100,'#5a2a3a',22);for(let i=0;i<9;i++){const q=clamp(k*1.55-.07*(8-i)),x=620+i*140+(i===2?q*60:1500*pow(q,1.4)),y=880+(i%3)*70,d=q>.06?1:-1;folk(i%6,x,y,1.05+.12*(i%3),{dir:d,pose:q>0&&q<1?'walk':'stand',look:d<0?[.6,-.4]:[.8,.1],smile:d<0?-.1:.1,mood:d<0?.8:0,open:d<0&&u<.9?.35:0,shut:d>0?.4:undefined})}for(let i=0;i<8;i++){const q=clamp(k*1.5-.5-.06*i);if(q>0)oval(560+i*170,1000+(i%2)*40,40,6,'#c89868')}done()}
  else{// gọi quá muộn: chiếc loa nằm trong tro
    const u=s.t-b+.1,k=u/(s.d-b);bg('#2a2438','#4a4054','#7a6a70');camera(lerp(1060,960,k),lerp(660,580,k),lerp(1.5,1.12,k));cot(1380,560,470,{w:100,k:1,c:['#1f1a2c','#3a3244','#5a4e60'],lua:'#c85a3a',sp:.08});peaks(600,'#3a3248',{n:6,h:130,seed:9,snow:''});lop(610,'#6a6070',16);for(const x of[240,500,1720])nha(x,650,.8,{c:'#7a6e78',mai:'#9a8e98'});lop(700,'#8a7e88',12,.005,1);lop(860,'#a0949c',14,.004,2);
    loa(900,900,.28,2.3);oval(910,1010,330,64,'#a0949c');oval(820,870,90,26,'#c8bcc4',.3);for(let i=0;i<8;i++){at(360+i*66,760+i*3,.3);oval(0,0,15,8,'#786c78');done()}for(let i=0;i<110;i++){const q=frac(rand(i)+s.t*(.07+.05*rand(i+2)));dot(rand(i*2.1)*2000-40+20*sin(s.t+i),q*1160-40,4+6*rand(i+5),'#d8ccd4')}done()}
  vignette(.28)},
'di-tan'(s){const a=s.at('Villages'),b=s.at('Buses'),c=s.at('one very offended'),d=s.at('Tens of thousands');
  if(s.t<b-.15){const u=s.t/(b-.1);bg('#ff9a6a','#ffd08a','#fff0b8');camera(lerp(700,980,u),lerp(600,560,u),lerp(1.35,1.05,u));tt('pinatubo',1500,640,.95,{shut:0,look:[-.6,.2],mood:-.3,smile:-.2,open:.2,bong:0});smoke(1500,400,{n:14,h:420,w:70,c:'#b8a8a8',lean:90});hills(640,'#5aa870',{amp:20,seed:5});lop(700,'#6ab860',10);[[240,790],[700,770],[1120,790],[1560,780]].forEach(([x,y],i)=>nipa(x,y,1.25,{cua:khi(s.t,a-.3+i*.12,.3)}));lop(820,'#d8b078',6);
    folk(1,330,1010,2,{look:[.8,-.1],open:.9*abs(sin(s.t*7)),mood:.6,rh:[70,-150],lh:[-50,-30],c:{top:'#ff8a3a'},hold(){loa(34,-6,-.06,.95,1)}});for(let i=0;i<9;i++){const q=(s.t-a+.2-.13*i)/2.2;if(q<=0)continue;const x=[240,700,1120,1560][i%4]+q*760,y=850+(i%3)*66;folk((i+2)%6,x,y,(.85+.14*(i%3))*(i%4===3?.72:1),{pose:'walk',look:[.8,0],mood:.6,smile:-.05,lh:[-44,-120],sp:1.9});at(x-34,y-160,.1*sin(s.t*8+i));box(-26,-34,52,44,['#d8604a','#4a8ac8','#e8c04a'][i%3],8);done()}done()}
  else if(s.t<d-.2){// đoàn xe chạy ngang, rồi cận con trâu trên thùng xe
    const u=s.t-b+.15,z=khi(s.t,c-.15,.6),X=u*300;bg('#ffb07a','#ffe0a0','#fff4cc');camera(lerp(960,1010,z),lerp(560,640,z),lerp(1,2.1,z));clouds(4,{y0:60,y1:240,c:'#fff0d8'});hills(620,'#8ac890',{amp:36,seed:7,dx:X*.2});for(let i=0;i<16;i++){const x=frac(i/16-X*.5/2400)*2400-200;cay_dua(x,740,.95+.2*rand(i),{seed:i,gio:-.08})}lop(740,'#6ab868',6);box(-400,800,2800,190,'#8a7a78');for(let i=0;i<12;i++)box(frac(i/12-X/2400)*2400-200,886,110,12,'#fff0d0',4);
    xe(260-u*26,850,1.05,0,{c:'#e8584a'});xe(1700-u*20,852,1.05,3,{c:'#3ab0a0'});const tx=960,ty=966;at(tx-70,ty-104-6*abs(sin(s.t*8)));trau(20,0,1.02,{gian:1,lac:1});done();xe(tx,ty,1.5,1,{c:'#e8b04a'});if(z<.6){at(250+u*10,1010);folk(4,-190,0,1.1,{pose:'walk',look:[.8,0],rh:[70,-70],mood:.4,smile:.1});line(-120,-70,-10,-60,'#6a4238',9);box(-20,-74,200,20,'#8a5a40',5);for(let i=0;i<4;i++)box(-6+i*44,-130-(i%2)*18,42,58+(i%2)*18,['#4a8ac8','#d8604a','#e8c04a','#8a6ad0'][i],6);dot(80,-24,34,'#5a3a30');dot(80,-24,22,'#a87a58');done()}lop(1040,'#5aa858',6);done()}
  else{// rất rộng, hoàng hôn: dòng đèn rời xa ngọn núi
    const u=s.t-d+.2,k=u/(s.d-d);bg('#2a2458','#8a4a78','#ff9a6a');stars({n:30,a:.4});camera(lerp(1060,960,k),lerp(480,540,k),lerp(1.3,1,k));tt('pinatubo',1420,470,.62,{shut:0,look:[-.5,.4],mood:-.4,smile:-.2,mieng:1,c:'#3a6a6a',bong:0});smoke(1420,320,{n:16,h:320,w:50,c:'#5a4a6a',lean:80});peaks(470,'#4a3a6a',{n:9,h:80,seed:5,snow:''});lop(470,'#3a5a62',8);lop(640,'#30505a',14,.004,2);lop(840,'#284450',14,.005,4);const P=[[1400,480],[1240,540],[1420,600],[1160,680],[860,660],[620,760],[900,860],[640,980],[200,1120]],Q=q=>{const v=q*7.99,j=floor(v),f=v-j;return[lerp(P[j][0],P[j+1][0],f),lerp(P[j][1],P[j+1][1],f)]};smoothPts(P,false);pen('#6a5a6a',34);smoothPts(P,false);pen('#8a7478',24);for(let i=0;i<90;i++){const q=frac(i/90+s.t*.018),[x,y]=Q(q),r=2.5+7*q;glow(x,y,r*5,'#ffd88a',.55);dot(x-r*.8,y,r*.7,'#fff6d0');dot(x+r*.8,y,r*.7,'#fff6d0')}for(let i=0;i<14;i++)nipa(120+i*140+40*rand(i),(i%2?590:760)+30*rand(i+3),.3+.1*(i%2),{toi:.55});done()}
  vignette(.24)},
'pinatubo-no'(s){const a=s.at('Pinatubo'),b=s.at('Around'),c=s.at('And on the very');
  if(s.t<b-.1){const u=s.t-a,k=clamp(.2+s.t/1.6),[ax,ay]=shake(16*exp(-s.t*.6)+5);bg('#3a2440','#8a3a4a','#ff8a4a');camera(960+ax,lerp(700,520,k)+ay,lerp(1.45,1,k));cot(960,560,760,{w:200,k,c:['#2a1c34','#5a4458','#8f7480'],lua:'#ff8a30',set:1,n:70,sp:.18});tt('pinatubo',960,860,1.6,{cat:.18,lua:1,dn:.4,open:1,mieng:1.6,smile:0,mood:-1,look:[0,-.4],ep:.3*sin(s.t*30),rung:1,bong:0});daBay(960,540,s.t+.3,{n:22,v:1250,xoe:1,r:30,chu:1.4});for(let i=0;i<3;i++)shock(960,560,s.t-.1-i*.3,{r:1700,dur:1.1,w:70,c:'#ffe0a8'});lop(860,'#2a4a42',14);rung(980,{n:14,s:.9,toi:.55,gio:.5+.2*sin(s.t*9)});done()}
  else if(s.t<c-.15){// mười cốc đổ đầy, ống kính lia dọc
    const u=s.t-b+.1,k=u/(c-b);bg('#4a1f48','#a84a5a','#ffb06a');camera(lerp(620,1240,inOut(k)),610,1.5);for(let i=0;i<8;i++)dot(i*260,240+60*(i%2),190,'#6a3050');box(-400,880,3000,500,'#3a1c40');box(-400,880,3000,14,'#8a4a6a');for(let i=0;i<10;i++){const q=clamp((u-.05-i*.13)/.35);coc(150+i*186,880,.72,{day:.96*smooth(q),seed:i,nong:.8});if(q>0&&q<1)for(let j=0;j<4;j++)cuc(150+i*186+(j-1.5)*26,lerp(200,760,frac(q*1.5+j*.2)),16,j+i,q*8,{nong:.8})}done();tag(1560,190,'10',{p:khi(s.t,b+.15,.4),size:150,b:'#c62f3f',pad:44})}
  else{// từ vệ tinh: xoáy mây bão gặp quầng tro
    const u=s.t-c+.15,k=smooth(u/(s.d-c));bg('#0f3a6a','#0f3a6a');camera(960,540,lerp(1.25,1.02,k));g.save();for(let i=0;i<40;i++)box(rand(i)*2200-140,rand(i+3)*1200-60,80+90*rand(i+1),5,'#3a6a9a');g.restore();const L=[[900,150],[990,130],[1060,220],[1040,330],[1110,420],[1150,560],[1250,640],[1230,700],[1120,650],[1060,560],[960,570],[930,470],[960,360],[880,280]];smoothPts(L);pen('#7ab8d8',18);smoothPts(L);fill('#3f9a62');smoothPts([[1240,760],[1330,740],[1420,860],[1360,960],[1270,880]]);fill('#3f9a62');
    blob(970,400,lerp(120,420,k),'#4a3f4e',{n:18,amp:.1,seed:5,sp:.6});blob(960,390,lerp(100,360,k),'#6f6270',{n:18,amp:.1,seed:5,sp:.6});blob(945,370,lerp(60,230,k),'#94868f',{n:16,amp:.12,seed:7,sp:.6});glow(975,420,90,'#ff7a2a',.9);
    const bx=lerp(1560,1230,k),by=lerp(820,600,k);at(bx,by,-s.t*1.1);for(let r=0;r<5;r++)for(let i=0;i<40;i++){const q=i/40,an=r/5*TAU+q*4.2,d=60+q*430;g.save();fade(.9-.5*q);dot(cos(an)*d,sin(an)*d*.94,30+52*q*(1-q)*2+8*rand(i),i%2?'#ffffff':'#d8e6f4');g.restore()}dot(0,0,96,'#ffffff');dot(0,0,34,'#0f3a6a');ring(0,0,60,'#c8d8ea',8);done();done()}
  vignette(.28)},
'pinatubo-dem'(s){const a=s.at('many of them'),b=s.at('But at least');
  if(s.t<b-.15){const k=s.t/b;bg('#14122e','#2a2448','#3f3658');camera(lerp(1040,900,k),lerp(520,570,k),lerp(1.05,1.42,k));peaks(620,'#221c40',{n:7,h:120,seed:9,snow:''});lop(640,'#4a4458',10);nipa(1560,700,1.1,{toi:.55,tro:.8});nipa(240,690,.95,{toi:.6,tro:.7});nipa(620,680,.6,{toi:.65,tro:.8});lop(760,'#5a5266',12,.004);nipa(960,860,2.3,{toi:.4,tro:lerp(.5,1.35,k),vong:.75*smooth(k*1.1),den:lerp(.8,.12,smooth((s.t-a)/1.8))});lop(880,'#6a6274',8,.005,2);for(let i=0;i<90;i++){const q=frac(rand(i)+s.t*(.9+.3*rand(i+2))),x=rand(i*1.9)*2300-60;line(x-q*160,q*1200-80,x-q*160-10,q*1200-30,i%4?'#8a86a8aa':'#c8c0cc',i%4?5:8)}done()}
  else{// sáng ra: trại tạm, khói bếp, người còn sống
    const u=s.t-b+.15,k=clamp(u/(s.d-b));bg('#5a5a98','#d88a8a','#ffcf9a');camera(lerp(560,960,inOut(k)),lerp(760,560,inOut(k)),lerp(1.9,1,inOut(k)));glow(960,430,760,'#ffe0a8',.7);peaks(480,'#7a6a9a',{n:8,h:110,seed:4,snow:''});lop(480,'#8a8a88',8);
    for(let r=0;r<6;r++){const y=520+r*r*13+r*46,sc=.34+r*.17,n=16-r*2;for(let i=0;i<n;i++){const x=(i+.5+(r%2)*.4)*2200/n-140,id=r*17+i;at(x,y,0,sc);softShadow(0,4,120,12,.25);poly([[-110,0],[0,-130],[110,0]],['#4a90b8','#e8a04a','#5aa88a','#d87a6a'][id%4]);poly([[0,-130],[110,0],[40,0]],dark(['#4a90b8','#e8a04a','#5aa88a','#d87a6a'][id%4],.22));poly([[-26,0],[0,-72],[26,0]],'#ffe0a0');done();if(id%3===0)folk(id%6,x+130*sc,y+10*sc,sc*.95,{look:[.2,0],smile:.35,shut:undefined});if(id%5===1)smoke(x-120*sc,y-20*sc,{n:6,h:200*sc,w:16*sc,c:'#f0e0e0',lean:40*sc})}}
    folk(3,500,1000,1.7,{look:[.6,.3],smile:.4,rh:[80,-80]});folk(4,650,1004,1.15,{dir:-1,look:[.6,-.4],smile:.6,lh:[-40,-20],rh:[60,-110]});folk(0,360,1000,1.6,{look:[.8,.1],smile:.35});done();tag(1330,190,'5,000–20,000',{p:khi(s.t,s.at('five thousand'),.45),size:92,b:'#1f7a6a'})}
  vignette(.32)},
'dat-canh'(s){const a=s.at('Pinatubo threw'),b=s.at('The difference'),c=s.at('It was in the weeks');
  if(s.t<b-.1){const z=khi(s.t,a-.2,.9);bg('#2a1c58','#5a3a7a','#a8627a');const zz=max(0,s.t-a-.7)/3;camera(lerp(560,960,z)+110*zz,lerp(700,540,z)+20*zz,lerp(1.7,1,z)+.13*zz);motes(26,{c:'#ffcf9a',r:7,a:.6});glow(1300,500,700,'#ffb07a',.3);box(-300,900,2600,500,'#33205a');box(-300,900,2600,14,'#7a5a9a');tt('ruiz',240,900,.5,{shut:.4,smile:-.1,bong:0});coc(520,900,1.25,{day:0});for(let i=0;i<12;i++)oval(420+i*18,894-3*rand(i),10,5,'#b8a8c4');let n=0;[4,3,2,1].forEach((m,r)=>{for(let i=0;i<m;i++,n++){const q=clamp((s.t-a+.2-n*.09)/.3);if(q>0)coc(1320+(i-(m-1)/2)*200,900-r*190-(1-outCubic(q))*600,.7,{day:.96,seed:n,nong:.6,vach:0,bong:r===0})}});if(z>0)tt('pinatubo',1790,900,.5,{shut:.4,smile:-.1,cat:.18,bong:0});done()}
  else{// cùng những tuần trước đó: một bên đèn nằm yên, một bên đèn đang đi
    const u=s.t-b+.1,k=khi(s.t,c-.2,.8);const nua=(x0,dem,f)=>{g.save();g.beginPath();g.rect(x0,-10,960,1100);g.clip();f();g.restore()};
    nua(0,1,()=>{bg('#141038','#2a1f58','#4a3468');stars({n:60,a:.5});tt('ruiz',480,640,.95,{shut:.35,smile:-.1,bong:0,mat:1});lop(640,'#1f2a4a',10);thiTranAr(480,760,{toi:.6,s:.8,n:24,den:()=>.8});lop(940,'#1a2040',6)});
    nua(960,0,()=>{bg('#2a5a88','#e88a6a','#ffcf8a');tt('pinatubo',1480,640,.95,{shut:.35,smile:-.1,bong:0});smoke(1480,410,{n:10,h:260,w:40,c:'#ffffff',lean:50});lop(640,'#3f8a66',10);lop(760,'#357a5e',8);const P=[[1500,590],[1380,680],[1560,760],[1300,860],[1080,980],[900,1120]];smoothPts(P,false);pen('#e8c890',lerp(30,64,.6));for(let i=0;i<13;i++){const v=frac(i/13+s.t*.05)*4.99,j=floor(v),f=v-j,x=lerp(P[j][0],P[j+1][0],f),y=lerp(P[j][1],P[j+1][1],f);folk(i%6,x,y,.22+.1*v,{dir:-1,pose:'walk',look:[.8,0],smile:.1})}});
    box(950,-10,20,1100,'#fff6e0');
    // tờ lịch: bao nhiêu tuần có tiếng rung
    if(k>0)[[480,0],[1440,1]].forEach(([x,v],j)=>{at(x,lerp(-320,176,outBack(k)),(j?1:-1)*.03,.84);box(-292,-162,600,350,'#0d052455',18);box(-300,-170,600,350,KEM,18);box(-300,-170,600,56,j?'#1f7a6a':'#7a3a6a',14);for(let w=0;w<3;w++)for(let d=0;d<7;d++){const id=w*7+d,x2=-258+d*78,y2=-92+w*88,on=v&&u-(c-b)>.35+id*.06;box(x2,y2,64,72,on?'#c8ecd4':'#ecdcbc',6);if(on)loa(x2+30,y2+36,-.1,.4)}if(!v){// tấm bản đồ gấp lại, nằm trên lịch
      at(20,60,.12);box(-150,-90,300,180,'#d8c49a',6);for(let i=0;i<3;i++)line(-150+i*100,-90,-150+i*100,90,'#b89f72',5);curve(-110,-40,-20,60,110,30,'#c62f3f',12);dot(110,30,14,'#c62f3f');done()}done()})}
  vignette(.28)},
'cay-kim'(s){const a=s.at('Before Saint'),b=s.at('Before Krakatau'),c=s.at('Before Tambora');
  if(s.t<a-.1){const z=s.t/a;bg('#3a1a5a','#a84a5a');for(let i=0;i<14;i++){const w=(i*140-300);box(w,-200,70,1500,'#4a2064')}camera(960,540,lerp(1,1.25,z));for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade((1-q)*.35);ring(960,540,400+700*q,'#ffd35c',10);g.restore()}kimTo(s.t,1,960,540,1.75,{bien:()=>.8});done()}
  else if(s.t<b-.1){// St Helens: rừng thông rung, máy đo ngoài thực địa
    const u=s.t-a+.1,[ax,ay]=shake(9);bg('#7ab0e0','#d0e4f4','#ffe0d8');camera(lerp(1000,940,u/3)+ax,lerp(560,590,u/3)+ay,lerp(1.02,1.2,u/3));clouds(4,{y0:60,y1:240});peaks(640,'#9ab0d8',{n:8,h:140,seed:12});tt('helens',1240,720,1.35,{shut:.3,phong:44,smile:-.2,mood:.7,rung:.5,bong:0});hills(700,'#3f8f8a',{amp:14,seed:5});for(let i=0;i<22;i++){at(i*96-40,800+30*(i%3),.07*sin(s.t*24+i));cayThong(0,0,1+.3*rand(i),i%2?'#1f6f6a':'#2a8272');done()}lop(850,'#2f7a68',8);for(let i=0;i<16;i++){const q=frac(s.t*1.7+rand(i));dot(rand(i*1.7)*1900,870+rand(i+3)*160-26*sin(q*PI),7,'#a8d8b8')}mayDo(480,1010,2.1,{rung:1.1});done();tag(1440,180,'2 months',{p:khi(s.t,s.at('two months')-.1,.4),size:84,b:'#2a5a8a'})}
  else if(s.t<c-.1){// Krakatau: trong căn nhà ven biển, đèn đu đưa, chén nảy
    const u=s.t-b+.1,[ax,ay]=shake(7);bg('#e8b878','#f4d8a0');camera(lerp(900,1010,u/3)+ax,lerp(600,560,u/3)+ay,lerp(1.4,1.18,u/3));for(let i=0;i<14;i++)line(i*150-60,-100,i*150-60,860,'#d8a060',8);box(1020,140,620,480,'#8a5236',10);clip(()=>g.rect(1040,160,580,440),()=>{bg('#ffb86a','#ffe0a0');dot(1500,300,50,'#fffbe0');bien2(420,BIEN,{toi:BIENT,n:4});tt('krakatau',1290,460,.5,{open:.12,smile:.2,shut:.4,lua:.4,bong:0});daoDa(1290,462,.5,'#5a2a3e')});line(1330,160,1330,600,'#8a5236',14);
    at(620,-40,.34*sin(s.t*3.2));line(0,0,0,300,'#5a3426',8);path('M-60 300H60L84 400H-84Z','#e8584a');dot(0,412,26,'#fff3c0');glow(0,412,240,'#ffe08a',.55);done();box(-200,820,2400,60,'#8a4f34',8);box(-200,820,2400,16,'#b8744c');for(const[x,k]of[[480,0],[760,1],[1060,2],[1400,3]]){const h=abs(sin(s.t*13+k*1.7))*22;at(x,820-h,.09*sin(s.t*17+k));path('M-54-84H54C52-26 30 0 0 0S-52-26-54-84Z','#ffffff');path('M10-84H54C52-26 30 0 0 0C20-20 24-50 10-84Z','#c8dcec');curve(54,-70,96,-60,50,-28,'#ffffff',11);curve(-40,-52,0,-40,40,-52,'#3a8ac8',7);done();softShadow(x,824,46,7,.25);for(let j=0;j<3;j++){const q=frac(s.t*1.6+j/3+k*.2);dot(x-30+j*28,740-h-60*sin(q*PI),6*(1-q*.4),'#8a5236')}}box(-200,880,2400,400,'#6a3a28');done();tag(520,190,'Years',{p:khi(s.t,s.at('for years')-.1,.4),size:88,b:'#a83f2a'})}
  else{// Tambora: từng đụn tro nhỏ, xóm nhỏ ngước nhìn
    const u=s.t-c+.1,n=u*1.15;bg('#3a3a88','#b86a98','#ffb890');camera(lerp(1060,960,u/3.4),lerp(400,540,u/3.4),lerp(1.45,1,u/3.4));tt('tambora',1040,900,1.12,{shut:.55,look:[-.2,.3],smile:-.2,open:frac(n)<.3?.3:0,rung:frac(n)<.35?.8:.1,bong:0,lua:.6});for(let j=0;j<4;j++){const q=n-j;if(q<0||q>2.4)continue;const k=q/2.4;for(let i=0;i<9;i++){g.save();fade((1-k)*.95);dot(1040+(i-4)*26*(1+k)+130*k,170-170*outCubic(k*1.3)+20*(i%3),(30+44*k)*(.7+.5*rand(i+j)),i%2?'#8a7a94':'#6a5a7a');g.restore()}}clouds(4,{y0:330,y1:520,c:'#f0b0a8',a:.8});hills(860,'#4a5a7a',{amp:20,seed:5});lop(930,'#3a4a6a',10);nhaSan(330,1010,.8,{toi:.25,den:.6});nhaSan(1620,1020,.9,{toi:.25,den:.6});folk(0,640,1040,1.2,{look:[.6,-1],mood:.8,smile:-.1,rh:[70,-150],c:{top:'#c86a5a'}});folk(4,770,1046,.85,{look:[.4,-1],mood:.6,smile:0});done();tag(400,190,'3 years',{p:khi(s.t,s.at('for three')-.1,.4),size:88,b:'#5a3a8a'})}
  vignette(.26)},
'may-dia-chan'(s){const a=s.at('It was never a referee'),b=s.at('It is a seismograph'),c=s.at('And we asked'),x=khi(s.t,a+.35,.7);
  if(s.t<b-.1){// cận mặt: thôi run, còi rơi, áo sọc bay đi
    const z=khi(s.t,a-.1,.9);bg('#2a1c58','#7a3a7a','#e87a6a');rays(960,600,{n:14,c:'#ffd0a0',a:.12,r:1700});camera(960,lerp(330,620,z),lerp(1.5,1.12,z));trongTai(960,1130,3,{soc:x<.05?1:0,coi:x<.05?1:0,look:s.t<a?[0,.1]:[0,.8],mood:1-x,smile:lerp(0,.55,x),moHoi:1-khi(s.t,.5,.5),rung:lerp(.9,.35,x),lh:x>0&&x<1?[-160,-190]:[-128,-92],rh:x>0&&x<1?[160,-190]:[128,-92]});if(x>0&&x<1){const u=x;at(960+720*u,620-260*sin(u*PI)-60*u,u*2.4,1);box(-330,-52,660,104,'#fff6e6',10);for(let i=0;i<9;i++)poly([[-320+i*78,-52],[-282+i*78,-52],[-292+i*78,52],[-330+i*78,52]],THAN);done();coiNho(1100-90*u,700+620*u*u,2.4,u*5)}done()}
  else if(s.t<c-.1){// mặt cắt: đứng yên trên cỏ, nghe đất
    const u=s.t-b+.1,k=u/(c-b);bg('#5ac0d8','#c8f0d8');camera(960,lerp(420,640,inOut(k*1.2)),lerp(1.7,1.02,inOut(k*1.2)));glow(1500,120,300,'#fff6c8',.9);clouds(4,{y0:20,y1:200});hills(560,'#7ad09a',{amp:24,seed:3});box(-400,600,2800,1200,'#7a4a5a');for(let i=0;i<5;i++)lop(640+i*130,['#8a5a62','#734458','#5e364e','#4a2a44','#38203a'][i],16,.004,i*2);for(let i=0;i<24;i++)rock(rand(i)*2000,690+rand(i+4)*560,14+30*rand(i+2),{c:'#9a6a72',seed:i});box(-400,590,2800,34,'#4ab86a',10);
    for(let i=0;i<5;i++){const q=frac(s.t*.6+i/5);g.save();fade(sin(q*PI));ring(960,1300,120+640*q,'#ffe0a0',14,-PI*.78,-PI*.22);g.restore()}trongTai(960,600,1.25,{soc:0,coi:0,look:[0,.9],smile:.5,rung:.55+.4*sin(s.t*2.4),shut:khi(s.t,b+1,.3),lh:[-110,-36],rh:[110,-36]});grass(604,'#2f9a58',{n:80,h:34,w:10});done()}
  else{// bắt nó đếm đá
    const u=s.t-c+.1;bg('#ffb86a','#ff8a6a');camera(lerp(880,960,u/2.4),lerp(620,560,u/2.4),lerp(1.25,1.02,u/2.4));for(let i=0;i<7;i++)dot(i*320,420,210,'#ff9f6a');box(-300,880,2600,500,'#a8483f');box(-300,880,2600,14,'#d8705a');for(let r=0;r<7;r++)for(let i=0;i<9-r;i++)cuc(1360+(i-(8-r)/2)*112+10*rand(i+r),850-r*82,62,i+r*9,rand(i+r*3)*3,{c:(i+r)%3?'#7a4a6a':'#5a3a5e'});for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)cuc(210+(i-(3-r)/2)*100,850-r*76,54,i+r*5,i,{c:'#6a4264'});const h=abs(sin(s.t*6))*.6;trongTai(720,930,1.75,{soc:0,coi:0,look:[.8,-.3+.6*sin(s.t*5)],smile:-.15,mood:1,open:.2,rung:.9,rh:[150,-150-30*h],lh:[-120,-110],cam(){cuc(26,-14,38,4,.3,{c:'#7a4a6a'})}});done()}
  vignette(.26)},
'khong-phep'(s){const a=s.at('Some volcanoes'),b=s.at('And of all'),c=s.at('only about one');
  if(s.t<b-.15){// ngọn núi mùa thu, người leo, đồng hồ chỉ còn một lát mỏng
    const z=khi(s.t,a-.2,1.1),k=clamp((s.t-a)/2.2);bg('#6ab0dc','#d8eaf0','#ffe8c8');camera(lerp(760,1010,z),lerp(640,540,z),lerp(1.55,1.03,z));clouds(5,{y0:60,y1:260});peaks(700,'#a0b0d0',{n:8,h:180,seed:14});nui(700,900,1.6,{w:520,h:440,r:70,e:1.4,c:'#a86a4a',seed:8,shut:khi(s.t,a,.3)>.5?.3:1,look:[.3,-.6],smile:.1,mood:k>.4?.6:0,rung:.7*khi(s.t,a+.6,.6),lua:.3,bong:0,eyeY:.62});for(let i=0;i<34;i++){const q=rand(i),sd=i%2?1:-1;tree(700+sd*(200+q*620),900-(1-q)*230+20*rand(i+3),.34+.1*rand(i),{c:['#e88a3a','#d8503a','#f0c04a'][i%3],seed:i})}smoke(700,200,{n:9,h:lerp(80,300,k),w:36,c:'#e8e4ee',lean:60});lop(890,'#c8a050',10);for(let i=0;i<5;i++){const x=360+i*74+s.t*26,y=966+8*(i%2);folk((i+1)%6,x,y,.85,{pose:'walk',look:[.7,-.3],smile:.7,sp:1.1});box(x-46,y-150,30,50,['#d8604a','#3a8ac8','#5aa86a'][i%3],8)}
    at(1480,400,0,outBack(clamp((s.t-a+.3)/.5)));dot(8,14,238,'#1a103844');dot(0,0,230,'#2a4a7a');dot(0,0,204,'#fff6e6');g.beginPath();g.moveTo(0,0);g.arc(0,0,190,-PI/2,-PI/2+TAU*11/60);g.closePath();fill('#ff6a4a');for(let i=0;i<12;i++){const an=i/12*TAU;line(cos(an)*166,sin(an)*166,cos(an)*190,sin(an)*190,THAN,i%3?6:13)}const an=-PI/2+TAU*11/60*k;line(0,0,cos(an)*158,sin(an)*158,THAN,13);dot(0,0,17,DO);done();done()}
  else{// hàng núi đêm nhìn từ trên cao; cứ ba ngọn có một ngọn đèn canh
    const u=s.t-b+.15,k=inOut(u/4),m=khi(s.t,b+1.3,1.6);bg('#0f0e30','#2a2258','#5a3a72');stars({n:70,a:.6});camera(lerp(700,960,k),lerp(700,540,k),lerp(1.5,1,k));lop(300,'#241c4e',10);let id=0;for(let r=0;r<4;r++){const y=430+r*180+r*r*6,sc=.36+r*.17,n=[8,6,5,4][r];lop(y-20,['#2c2468','#2a2160','#271e58','#231a50'][r],12,.004,r*2);for(let i=0;i<n;i++,id++){const x=(i+.5+(r%2)*.3)*2050/n-90,on=(i+r)%3===0,cs=['#7a62b8','#a8609a','#5f7ab8','#96588c'][id%4];nui(x,y,sc,{w:270,h:280+80*rand(id),r:44,c:on?mix(cs,'#ffb86a',.25*m):cs,seed:id+3,lua:.4,shut:1,smile:0,bong:0,eyeR:24});if(on){const tx=x+250*sc,ty=y+6;if(m>0){g.save();fade(.38*m);const an=-2.5+.2*sin(s.t*1.4+id);poly([[tx,ty-150*sc],[tx+cos(an-.2)*520*sc,ty-150*sc+sin(an-.2)*420*sc],[tx+cos(an+.25)*520*sc,ty-150*sc+sin(an+.25)*420*sc]],'#fff0a8');g.restore()}line(tx-26*sc,ty,tx-10*sc,ty-130*sc,'#1a1438',10*sc);line(tx+26*sc,ty,tx+10*sc,ty-130*sc,'#1a1438',10*sc);box(tx-28*sc,ty-172*sc,56*sc,44*sc,mix('#2a2248','#ffe08a',m),6);glow(tx,ty-150*sc,150*sc,'#ffe08a',.8*m)}}}
    done();tag(960,130,'1 in 3',{p:khi(s.t,s.at('one in three'),.4),size:100,b:'#1f7a6a'})}
  vignette(.28)},
});

// ==== src/90-ket.js
// ===== CHƯƠNG KẾT: úp cốc xuống mà nghe =====
KZ.enter({'ket':{type:'zoom',x:900,y:760,len:.9}});
const RANG={xa:'#8a7ac8',troi:['#3a4aa0','#c987c0','#ffb59a','#ffe3b0']};
const doc=(x,y0=930,a=230)=>y0-a*exp(-pow((x-1180)/760,2));                     // sườn đồi xanh
function doiXanh(o={}){const {y0=930,a=230,c='#3fae72',c2='#2a8a62'}=o;g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2200;x+=40)g.lineTo(x,doc(x,y0,a));g.lineTo(2200,1500);g.closePath();fill(c);g.beginPath();g.moveTo(1180,doc(1180,y0,a));for(let x=1180;x<=2200;x+=40)g.lineTo(x,doc(x,y0,a));g.lineTo(2200,1500);g.lineTo(1300,1500);g.quadraticCurveTo(1340,1000,1180,doc(1180,y0,a));fill(c2);for(let i=0;i<34;i++){const x=-60+rand(i)*2050,y=doc(x,y0,a)+20+rand(i+5)*200;curve(x-12,y,x-6,y-22,x-2,y-30+3*sin(T*1.5+i),lite(c,.22),5);curve(x+4,y,x+8,y-20,x+16,y-26+3*sin(T*1.5+i),lite(c,.22),5)}}
function binhMinh(o={}){const {k=1}=o;bg(...RANG.troi);stars({n:40,a:.5*(1-k)});const sy=lerp(700,560,k);glow(420,sy,700,'#fff0b0',.9);dot(420,sy,90,'#fffbe6');rays(420,sy,{n:16,c:'#fff6d0',a:.13,sp:.008});clouds(6,{c:'#ffd9d0',y0:90,y1:360,a:.85,sp:.006});peaks(720,RANG.xa,{n:7,h:210,seed:31,snow:'#ffe9e0'});peaks(770,'#6a86b8',{n:9,h:120,seed:3,snow:''})}
function thiTran(y,o={}){const {den=1}=o;for(let i=0;i<16;i++){const x=40+i*52,s=.34+.12*rand(i);nha(x,y+18*sin(i*1.4),s,{den:den*(rand(i+2)>.2),c:['#fff0d0','#ffd9b0','#f8c8b8'][i%3],mai:['#d8604a','#b8506a','#e0883a'][i%3]})}}
KZ.film({
'up-coc'(s){const b=s.at('climbs'),c=s.at('upside down'),d=s.at('puts its ear'),k=smooth((s.t-.1)/(c-.7)),x=lerp(60,985,k),di=k<1&&k>0?1:0,z=khi(s.t,c-.6,1.2),f=inOut((s.t-c+.15)/.6),ta=khi(s.t,d-.1,.6);
  camera(lerp(900,1130,z),lerp(560,640,z),lerp(1,1.6,z));binhMinh({k:.3+.4*s.p});hills(800,'#5aa88a',{amp:30,seed:6});nui(1650,812,.94,{w:470,h:560,r:64,e:1.8,c:'#8c4a86',sh:'#5c2f74',li:'#d88ab0',seed:33,eyeR:34,eyeY:.45,bong:0,shut:1,smile:.3,lua:.25});thiTran(850,{});for(let i=0;i<12;i++)tree(20+i*80+20*rand(i),900+20*rand(i),.4,{c:i%2?'#2f8a6a':'#3a9a72',seed:i});doiXanh();
  for(let i=0;i<5;i++)tree(1500+i*105,doc(1500+i*105)+40,.42+.16*rand(i),{c:i%2?'#1f7a5a':'#2a8f66',seed:i+4});
  const y=doc(x)+8,cx=1238,cy=doc(1238)+6;
  if(f<=0){trongTai(x,y,.95,{di,look:s.t<b?[.6,-.4]:[.5,-.2],smile:.5,rung:.12,ng:-.07*di,nhay:di*10*abs(sin(s.t*9)),coi:0,soc:0,rh:[112,-196],cam:()=>{at(20,52,0,-1,1);coc(0,0,.62,{day:0,bong:0,vach:1});done()}})}
  else{// cốc lật trên không rồi úp xuống cỏ
    const h=sin(f*PI)*150,s2=lerp(.62*.95,1,f),px=lerp(x+126,cx,f),py=lerp(y-140,cy,f)-h;if(f<1){at(px,py-120*s2,PI*f,-1,1);coc(0,120*s2,s2,{day:0,bong:0,vach:1});done()}else{at(cx,cy,PI,-1,1);coc(0,248,1,{day:0,bong:0,vach:1});done();const v=s.t-c-.45;if(v>0&&v<.6)puff(cx,cy,v,{c:'#7fd49a',r:60,rise:6,n:6,dur:.5})}
    trongTai(lerp(x,1000,ta),lerp(y,y+6,ta),.95,{look:ta>.5?[.7,.7]:[.8,.1],shut:ta>.85?1:undefined,smile:.35,rung:lerp(.12,.25,ta),ng:.34*ta,coi:0,soc:0,rh:f<1?[126,-200+60*f]:[lerp(126,96,ta),lerp(-140,-250,ta)],lh:ta>.5?[-90,-60]:undefined})}
  grass(1090,'#1f7a5a',{n:70,h:70,w:16});done();if(ta>.6)for(let i=0;i<3;i++){const q=frac(s.t*.6+i/3);g.save();fade((1-q)*.6*ta);ring(W/2+(1238-1130)*1.6,H/2+(doc(1238)-640)*1.6+10,40+150*q,'#ffffff',6,.15*PI,.85*PI);g.restore()}
  vignette(.2)},
'ket'(s){const b=s.at('already moving'),c=s.at('The needle'),d=s.at('And this time'),e=s.at('listening'),up=inOut((s.t-c+.5)/1.1),out=inOut((s.t-d+.2)/2.2);
  const cy=lerp(lerp(1500,560,up),500,out),cz=lerp(lerp(1.02,2.05,up),1,out),cx=lerp(lerp(960,1090,up),960,out);camera(cx,cy,cz);
  binhMinh({k:.8});hills(800,'#5aa88a',{amp:30,seed:6});if(out>.02)smoke(1650,812-526,{n:7,h:240,w:36,c:'#e8c0d0',lean:80});nui(1650,812,.94,{w:470,h:560,r:64,e:1.8,c:'#8c4a86',sh:'#5c2f74',li:'#d88ab0',seed:33,eyeR:34,eyeY:.45,bong:0,shut:lerp(1,.35,khi(s.t,e-.3,.5)),look:[-.8,.4],smile:.35,lua:lerp(.25,1,out)});thiTran(850,{});for(let i=0;i<12;i++)tree(20+i*80+20*rand(i),900+20*rand(i),.4,{c:i%2?'#2f8a6a':'#3a9a72',seed:i});doiXanh();
  // lòng đất: nhà vô địch kế tiếp đang trở mình
  g.beginPath();g.moveTo(-300,2600);for(let x=-300;x<=2300;x+=60)g.lineTo(x,doc(x)+360+10*sin(x*.02));g.lineTo(2300,2600);g.closePath();fill('#7a4a5a');for(let i=0;i<5;i++){g.beginPath();g.moveTo(-300,2600);for(let x=-300;x<=2300;x+=80)g.lineTo(x,doc(x)*.4+830+i*95+18*sin(x*.005+i*2));g.lineTo(2300,2600);g.closePath();fill(['#6a3a56','#5a2e50','#4a2448','#3a1a3e','#2c1234'][i])}
  for(let i=0;i<20;i++){const x=rand(i)*2000,y=1230+rand(i+5)*640;if(hypot(x-960,(y-1570)*1.5)>600)rock(x,y,26+40*rand(i+2),{c:'#8a4a66',seed:i})}
  const M=khi(s.t,b-.2,.8),pq=.5+.5*sin(s.t*2.4),mx=960+M*40*sin(s.t*1.7),my=1580-M*26*pq;glow(mx,my,900,'#ff6a2a',.75);curve(mx+120,my-120,1560,1500,1650,lerp(1330,1130,M*(.5+.5*pq)),'#c81f3a',70);curve(mx+120,my-120,1560,1500,1650,lerp(1335,1142,M*(.5+.5*pq)),'#ff7a2a',36);
  blob(mx,my,430+14*M*pq,'#c81f3a',{sy:.56,n:13,seed:4,amp:.1,sp:.5+M});blob(mx,my,390+14*M*pq,'#ff5a26',{sy:.55,n:13,seed:4,amp:.1,sp:.5+M});blob(mx-30,my-24,300,'#ffa030',{sy:.5,n:11,seed:6,amp:.1,sp:.5+M});for(let i=0;i<22;i++){const q=frac(rand(i)+s.t*.16);dot(mx-300+600*rand(i+3),my+150-q*300*(1-abs(rand(i+3)-.5)),7+9*rand(i),'#fff0b8cc')}
  const mo=khi(s.t,b+.1,.5);eyes(mx,my-20,46,{look:[.3,-.8],shut:1-mo*.72,gap:3,bc:THAN,lidc:'#ffa030'});mouth(mx,my+62,90,{smile:.6,c:THAN});
  // trên đồi: cốc úp và người gác
  const uy=doc(1238)+6;at(1238,uy,PI,-1,1);coc(0,248,1,{day:0,bong:0,vach:1});done();trongTai(1000,doc(1000)+14,.95,{look:[.7,.7],shut:s.t<c+.6?1:s.t>e-.2?undefined:0,smile:s.t>e-.2?.9:.2,mood:s.t>c+.5&&s.t<e?1:0,ng:.34,coi:0,soc:0,rh:[96,-250],lh:s.t>e-.1?[-134,-250+18*sin(s.t*6)]:[-90,-60],bien:t=>t<c+0?.1:s.t>=0?.95:.1,t:s.t});
  for(let i=0;i<5;i++)tree(1500+i*105,doc(1500+i*105)+40,.42+.16*rand(i),{c:i%2?'#1f7a5a':'#2a8f66',seed:i+4});
  // sóng nhỏ từ lòng đất lên tới miệng cốc
  if(M>0)for(let i=0;i<4;i++){const q=frac(s.t*.55+i/4),y=lerp(my-230,uy+30,q),x=lerp(mx,1238,q);g.save();fade(M*sin(q*PI)*.9*(1-out));ring(x,y+120,150-60*q,'#ffe0a0',9,-PI*.72,-PI*.28);g.restore()}
  if(out>0){const p=out;for(const[i,x]of[[0,300],[1,440],[2,560]])folk(i+1,x,930+12*i,.62*outBack(clamp(p*1.6-.2*i)),{look:[.8,-.4],smile:.8,rh:i===1?[70,-190+20*sin(s.t*6)]:undefined})}
  done();vignette(.22)},
});

})();
