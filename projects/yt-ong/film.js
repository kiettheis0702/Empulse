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
// ---------- YT-ONG: VẬT CHỦ ĐẠO ----------
// Loài ong: màu và khoang bụng. khoang = [từ, tới, màu] tính từ eo (0) ra chót bụng (1)
const LOAI={
 mat:{nguc:'#d98324',nguc2:'#ffc66b',dau:'#7a3a1e',dau2:'#b5622c',bung:'#ffb42a',vien:'#ffe6a3',chan:'#3d1a22',canh:'#fff4dc',may:'#6fd6c4',khoang:[[.2,.33,'#5b2620'],[.47,.6,'#5b2620'],[.73,.84,'#5b2620'],[.93,1.2,'#3d1a22']],beo:1},
 chua:{nguc:'#a8571f',nguc2:'#e79a4c',dau:'#6b2d1c',dau2:'#a8571f',bung:'#d9731f',vien:'#ffcf7d',chan:'#4a1d22',canh:'#fff4dc',may:'#ffd84d',khoang:[[.25,.33,'#7a2c1c'],[.5,.58,'#7a2c1c'],[.75,.82,'#7a2c1c']],beo:.92,dai:1.5},
 nghe:{nguc:'#ffc933',nguc2:'#ffe98a',dau:'#2c1b3a',dau2:'#4a3158',bung:'#33203f',vien:'#8b6aa6',chan:'#1f1430',canh:'#e9e4ff',may:'#ff8fb3',khoang:[[-.2,.24,'#ffc933'],[.74,1.2,'#fff1dd']],beo:1.34,daiNguc:'#33203f'},
 gi:{nguc:'#f7cf4a',nguc2:'#fff0a6',dau:'#2c1b3a',dau2:'#4a3158',bung:'#33203f',vien:'#8b6aa6',chan:'#1f1430',canh:'#e9e4ff',may:'#7fd1ff',khoang:[[-.2,.2,'#f7cf4a'],[.2,.4,'#d3561f']],beo:1.28,daiNguc:'#33203f'},
 catla:{nguc:'#8d8797',nguc2:'#d8d3df',dau:'#3a3446',dau2:'#6b6478',bung:'#3a3446',vien:'#a9a2b8',chan:'#241f30',canh:'#eaf4ff',may:'#7be08a',khoang:[[.2,.26,'#f1ead8'],[.44,.5,'#f1ead8'],[.68,.74,'#f1ead8']],beo:.98,choi:'#ff9b3d'},
 dat:{nguc:'#d8572a',nguc2:'#ff9b62',dau:'#4a2426',dau2:'#8a3f33',bung:'#4d2530',vien:'#b3707a',chan:'#331722',canh:'#ffeede',may:'#ffcf5c',khoang:[[.3,.35,'#f6cfa6'],[.55,.6,'#f6cfa6'],[.78,.83,'#f6cfa6']],beo:.95},
 xanh:{nguc:'#12a86f',nguc2:'#8bf0a4',dau:'#0c7f63',dau2:'#3fd18c',bung:'#17b978',vien:'#c9ffd0',chan:'#0a4b4d',canh:'#e2fff6',may:'#ffd84d',khoang:[[.3,.4,'#0c7f63'],[.6,.7,'#0c7f63']],beo:.85},
};
const xuPts=(x,y,a,b,n,amp,rot=0,sd=1)=>{const p=[];for(let i=0;i<n*2;i++){const q=i/(n*2)*TAU+rot,k=i%2?1-amp*.35:1+amp*(.6+.8*rand(sd+i));p.push([x+cos(q)*a*k,y+sin(q)*b*k])}return p};
function xu(x,y,a,b,c,n=22,amp=.1,sd=1){poly(xuPts(x,y,a,b,n,amp,0,sd),c)}         // khối lông xù
const D_CANH='M0 0C-14-46-62-120-128-128C-172-130-172-86-130-54C-92-24-36-4 0 0Z',D_CANH2='M0 0C-30-14-84-34-108-12C-124 6-96 28-66 24C-38 20-12 8 0 0Z';
const D_CANHN='M0 0C-10-26-34-40-30-64L-52-58L-58-84L-78-66L-98-78L-92-52L-112-40L-84-30L-88-8L-58-14L-40 8L-24-6Z';
function canhOng(r,k,a,nhau,sau){at(0,0,r,sau?.92:1);fade(a);
  if(nhau){path(D_CANHN,mix(k.canh,'#c9a27a',.35));path('M0 0C-20-30-60-40-92-52',alpha('#7a4a2e',.7),5);path('M-30-20L-58-84M-52-30L-98-74M-60-26L-88-8',alpha('#7a4a2e',.55),4)}
  else{path(D_CANH2,alpha(k.canh,.62));path(D_CANH,alpha(k.canh,.78));path('M-6-12C-40-56-84-104-136-114',alpha('#ffffff',.95),5);path('M-20-18C-56-40-96-66-136-84M-60-52L-74-92M-92-62L-112-108',alpha(k.chan,.28),4)}done()}
const _bungD=d=>`M20-36C-6-58 ${-62*d}-62 ${-100*d}-36C${-126*d}-16 ${-136*d} 6 ${-134*d} 18C${-112*d} 44 ${-50*d} 56 2 42C24 30 32-12 20-36Z`;
function bungOng(k,o){const {tho=1,xem=0,trong}=o,d=k.dai||1,D=_bungD(d);g.save();g.clip(P(D));g.fillStyle=k.bung;g.fillRect(-300,-120,400,260);
  for(const[a,b,c]of k.khoang){const x0=20-a*154*d,x1=20-b*154*d;g.beginPath();g.moveTo(x0,-80);g.quadraticCurveTo(x0-26,0,x0+4,80);g.lineTo(x1+4,80);g.quadraticCurveTo(x1-26,0,x1,-80);g.closePath();fill(c)}
  g.save();fade(.28);path(`M60 90H${-200*d}V10C${-120*d} 40 ${-60*d} 34 0 22C20 16 30-10 60-20Z`,'#3b0f2e');g.restore();
  path(`M10-40C${-20*d}-54 ${-64*d}-52 ${-96*d}-30C${-64*d}-42 ${-24*d}-42 6-30Z`,alpha(k.vien,.85));if(trong)trong();g.restore();
  if(k.choi)for(let i=0;i<9;i++)line(-6-i*11,46+2*(i%2),-10-i*11,58-abs(i-4)*1.4,k.choi,6)}
function matOng(x,y,a,b,o){const {nhin=[.3,0],mi=0,mk='#7a3a1e',nhay=1,sd=0}=o,sh=max(mi,nhay?blink(T,sd)*.95:0);oval(x,y,a*1.12,b*1.1,dark(mk,.35));clip(()=>g.ellipse(x,y,a,b,0,0,TAU),()=>{box(x-a,y-b,2*a,2*b,'#2a0f33');oval(x+nhin[0]*a*.2,y+b*.42+nhin[1]*b*.2,a*.78,b*.5,'#7a2f5e');oval(x+nhin[0]*a*.24,y+b*.6+nhin[1]*b*.2,a*.5,b*.24,'#d9668a');
   oval(x+a*(-.24+nhin[0]*.36),y+b*(-.36+nhin[1]*.34),a*.36,b*.28,'#ffffff');dot(x+a*(.3+nhin[0]*.3),y+b*(.06+nhin[1]*.3),a*.15,'#ffffffcc');if(sh>0)box(x-a*1.2,y-b*1.15,2.4*a,b*2.2*sh,mk)});if(sh>.02)curve(x-a*.98,y-b*(1.1-2.05*sh),x,y-b*(.9-2.05*sh),x+a*.98,y-b*(1.1-2.05*sh),dark(mk,.45),a*.16)}
function rauOng(k,cup,t,sd){for(const d of[0,1]){const sw=5*sin(t*3.1+d*1.4+sd);curve(18+d*15,-36,26+d*18,-66+cup*16,34+d*20+cup*10,-74+cup*34,d?k.dau:dark(k.dau,.25),7);curve(34+d*20+cup*10,-74+cup*34,54+d*20+cup*10,-92+cup*66+sw,74+d*18+cup*4,-84+cup*92+sw,d?k.dau:dark(k.dau,.25),7);dot(74+d*18+cup*4,-84+cup*92+sw,5.5,d?k.may:dark(k.may,.3))}}
// Bước đi: bàn chân đứng yên trên đất khi thân đi được `di` đơn vị
function buocOng(di,pha){if(!di)return[0,0];const L=46,f=frac(max(0,di+4000)/L*.55+pha);return f<.55?[L*(.5-f/.55),0]:[L*((f-.55)/.45-.5),-20*sin((f-.55)/.45*PI)]}
// ONG nhìn nghiêng, mặt sang phải. chan: 'treo' (đang bay) | 'dat' (đứng, đất ở y=+78)
function ong(x,y,s,o={}){const {k=LOAI.mat,dir=1,rot=0,t=T,bay=0,nhin=[.3,0],mi=0,may=0,cuoi=.5,ha=0,nhau=0,di=0,phan=0,cup=0,sd=0,dauR=0,chan=bay?'treo':'dat',trong,tren,mu,nhay=1,taTay}=o,B=k.beo,bob=bay?7*sin(t*5+sd):0;
  at(x,y+bob,rot,s*dir,s);const vo=t*21+sd*2,phe=1+.025*sin(t*4+sd);
  const cw=(xa)=>{at(14,-46*B,0,1);if(bay){const r=.34+.62*sin(vo+(xa?.5:0));canhOng(r-.5*(xa?1:0),k,xa?.55:.8,nhau,xa);canhOng(r*.6+.16,k,.28,nhau,xa);canhOng(r*.2+.3,k,.18,nhau,xa)}else canhOng((xa?-.62:-.8+(nhau?.55+.05*sin(t*9):.02*sin(t*2)))+(o.nang||0),k,xa?.6:.86,nhau,xa);done()};
  cw(1);
  const chans=(xa)=>{const c=xa?dark(k.chan,.35):k.chan;[[44,20,86],[14,28,26],[-14,24,-56]].forEach(([hx,hy,fx],i)=>{hy*=B;if(chan==='dat'){const[bx,by]=buocOng(di,((i+(xa?1:0))%2)*.5);const F=limb(hx+(xa?8:0),hy,fx+bx+(xa?12:0),76+by-(xa?5:0),36,46*max(1,B*.95),i===0?-1:i===1?-1:1,c,xa?8:10);line(F[0],F[1],F[0]+11,F[1]+2,c,7);if(i===2&&phan&&!xa)xu(lerp(hx,F[0],.55)-14,lerp(hy,F[1],.55),16*phan,20*phan,'#ff8b2b',12,.1)}
     else{const w=5*sin(t*5+i+sd+(xa?1:0));if(taTay&&i===0){limb(hx,hy,taTay[0]+(xa?10:0),taTay[1]-(xa?8:0),46,48,1,c,xa?8:10);return}const ex=hx+[18,2,-20][i],ey=hy+30;curve(hx,hy,ex,ey-8,ex-8,ey+20+w,c,xa?8:10);line(ex-8,ey+20+w,ex-18,ey+34+w,c,7);if(i===2&&phan&&!xa){xu(ex-8,ey+16+w,18*phan,23*phan,'#ff8b2b',12,.1);dot(ex-13,ey+9+w,5*phan,'#ffc27a')}}})};
  chans(1);
  at(-22,4,.1+(bay?.12+.05*sin(t*2.4+sd):.02*sin(t*2)),phe,phe*B);bungOng(k,{trong});done();
  if(o.eo!==0){xu(14,-10,50,48*sqrt(B),dark(k.nguc,.25),24,.11,3);xu(15,-15,47,44*sqrt(B),k.nguc,24,.11,4);if(k.daiNguc)clip(()=>g.ellipse(15,-15,48,46*B,0,0,TAU),()=>{path('M-4-90C-16-20-14 20 2 60H34C18 20 18-30 30-90Z',k.daiNguc)});xu(8,-34,30,17,k.nguc2,16,.16,5)}
  chans(0);cw(0);if(tren)tren();
  at(74,-8+(o.gat||0),dauR+.02*sin(t*2+sd));rauOng(k,cup,t,sd);xu(6,0,44,46,dark(k.dau,.2),20,.05,7);oval(7,-2,43,44,k.dau);oval(18,12,31,27,k.dau2);
  oval(2,24,9,6,'#ff6f7d77');matOng(39,-7,10,20,{nhin,mi,mk:k.dau,nhay,sd});matOng(10,-7,18,24,{nhin,mi,mk:k.dau,nhay,sd});
  if(may){const m=may;line(-8,-37+m*6,20,-37-m*6,dark(k.dau,.5),6);line(33,-34-m*4,47,-34+m*5,dark(k.dau,.5),5)}
  mouth(32,21,24,{smile:cuoi,open:ha,c:dark(k.dau,.55),lw:5});if(mu)mu();done();done()}
// Ong nhìn từ trên, đầu hướng lên: lưu thành ảnh nhỏ cho đàn đông
function _ongTren(k,ph,nhau){at(130,130,0,1);for(const d of[-1,1]){for(const[a,b,c]of[[-20,58,-34],[4,66,6],[22,56,52]])curve(d*16,a,d*b*.8,(a+c)/2-10,d*b,c,k.chan,7)}
  for(const d of[-1,1]){at(d*12,-16,d*(ph?.5:.2),d,1);if(nhau)path('M0 0C18 10 40 8 46 30L30 34L36 56L18 48L10 62L2 30Z',mix(k.canh,'#c9a27a',.4));else{path('M0 0C40 6 74 60 60 96C44 116 14 70 0 0Z',alpha(k.canh,.75));path('M0 6C22 24 40 64 34 78C22 88 6 50 0 6Z',alpha(k.canh,.6));path('M4 8C34 26 52 60 54 90',alpha('#ffffff',.9),3.5)}done()}
  const D='M0 6C34 6 40 40 30 74C22 100 8 112 0 114C-8 112-22 100-30 74C-40 40-34 6 0 6Z';g.save();g.clip(P(D));box(-60,0,120,130,k.bung);for(const[a,b,c]of k.khoang){g.beginPath();g.moveTo(-60,6+a*104);g.quadraticCurveTo(0,16+a*104,60,6+a*104);g.lineTo(60,6+b*104);g.quadraticCurveTo(0,16+b*104,-60,6+b*104);fill(c)}g.save();fade(.22);box(10,0,60,130,'#3b0f2e');g.restore();oval(-14,40,7,26,alpha(k.vien,.7));g.restore();
  xu(0,-12,31,29,k.nguc,18,.12,2);xu(-6,-18,18,14,k.nguc2,12,.18,3);oval(0,-48,24,19,k.dau);oval(-19,-50,8,13,'#2a0f33',.3);oval(19,-50,8,13,'#2a0f33',-.3);dot(-21,-55,3,'#fff');dot(17,-55,3,'#fff');for(const d of[-1,1]){curve(d*8,-64,d*12,-82,d*24,-88,k.chan,5);dot(d*24,-88,4,k.may)}done()}
const _tenLoai=k=>Object.keys(LOAI).find(n=>LOAI[n]===k)||'mat';
function ongS(x,y,s,rot,o={}){const {k=LOAI.mat,ph=0,nhau=0,a=1}=o,n=`ongS-${_tenLoai(k)}-${ph?1:0}-${nhau}`;at(x,y,rot,s);if(a<1)fade(a);g.drawImage(layer(n,260,260,()=>_ongTren(k,ph,nhau)),-130,-130);done()}
// VE VARROA: mai nâu đỏ hình bầu dục ngang, tám chân ngắn, mặt ở mép trước
function conVe(x,y,s,o={}){const {rot=0,t=T,di=0,nhin=[0,.2],mi=.25,gian=1,ha=0,sd=0,c='#c23b2a',ngu=0,vali,vay=0,mat=1}=o;at(x,y,rot,s);const w=di*.16;
  for(const d of[-1,1])for(let i=0;i<4;i++){const a=.15+i*.36,q=sin(w+i*1.7+(d>0?PI:0)+sd)*7,bx=d*(58+i*8-abs(i-2)*3),by=30-i*16,ex=d*(92+i*7),ey=54-i*26+q;const up=vay&&d>0&&i===3;curve(bx,by,ex*.95,by-8,up?ex+8:ex,up?ey-44+14*sin(t*9):ey+12,'#7d1f25',11);dot(up?ex+8:ex,up?ey-44+14*sin(t*9):ey+12,7,'#ffb08a')}
  path('M-92 6C-92-46-44-62 0-62C44-62 92-46 92 6C92 40 48 52 0 52C-48 52-92 40-92 6Z',dark(c,.38));path('M-90 0C-88-48-44-62 0-62C44-62 88-48 90 0C86 30 46 40 0 40C-46 40-86 30-90 0Z',c);path('M-70-14C-60-42-28-52 6-52C-22-44-46-34-58-6Z',lite(c,.42));
  for(let i=0;i<14;i++){const a=PI*(1.06+.88*i/13);line(cos(a)*88,-6+sin(a)*54,cos(a)*99,-6+sin(a)*64,lite(c,.25),4)}curve(-62,8,0,-10,62,8,dark(c,.22),5);
  if(mat){for(const d of[-1,1]){oval(d*26,20,17,17,'#fff3df');dot(d*26+nhin[0]*6,20+nhin[1]*6,9.5,'#2a0f1f');dot(d*26+nhin[0]*6-3,20+nhin[1]*6-4,3,'#fff');const sh=max(mi,ngu);if(sh>0)clip(()=>g.arc(d*26,20,18,0,TAU),()=>box(d*26-20,0,40,2+38*sh,dark(c,.12)));line(d*42,2-gian*4,d*12,2+gian*7,dark(c,.55),6)}
   if(ha)path(`M-13 42Q0 38 13 42Q12 ${50+16*ha} 0 ${52+18*ha}Q-12 ${50+16*ha}-13 42Z`,'#3a0a18');else curve(-11,44,0,49,11,44,'#3a0a18',5);poly([[-9,43],[-3,43],[-6,54]],'#fff3df');poly([[3,43],[9,43],[6,54]],'#fff3df')}
  if(vali)vali();done()}
// ẤU TRÙNG chữ C và NHỘNG trắng
function auTrung(x,y,s,o={}){const {rot=0,t=T,sd=0,c='#fff6e2',ngu=0,ha=0,so=0}=o;at(x,y,rot,s*(1+.02*sin(t*3+sd)));g.lineCap='round';for(const[w,cc]of[[56,dark(c,.16)],[46,c]]){g.beginPath();g.arc(0,0,40,-.5+.05*sin(t*2+sd),4.2);pen(cc,w)}for(let i=0;i<8;i++){const a=.05+i*.55;line(cos(a)*20,sin(a)*20,cos(a)*61,sin(a)*61,alpha(dark(c,.2),.55),4)}
  const hx=cos(-.5)*44,hy=sin(-.5)*44;dot(hx+2,hy+3,48,dark(c,.2));dot(hx,hy,46,c);oval(hx-14,hy-24,14,7,'#ffffff',-.5);for(const d of[-1,1]){if(ngu)curve(hx+d*18-9,hy+1,hx+d*18,hy+9,hx+d*18+9,hy+1,'#5a2a35',5);else{oval(hx+d*18,hy-1,so?12:9.5,so?14:11.5,'#3a1428');dot(hx+d*18-3,hy-5,4,'#fff')}oval(hx+d*31,hy+13,8,5,'#ff9fa8')}if(ha)oval(hx,hy+20,8,9*ha+3,'#a33a55');else curve(hx-7,hy+16,hx,hy+22,hx+7,hy+16,'#a33a55',4.5);done()}
function nhongOng(x,y,s,o={}){const {rot=0,t=T,c='#fff2dc',mk='#ff9fb0',benh=0}=o;const C=mix(c,'#c7b2c9',benh);at(x,y,rot,s,s*(1+.02*sin(t*2)));path('M-40 10C-70 60-60 170 0 196C60 170 70 60 40 10Z',dark(C,.16));path('M-38 10C-64 60-56 160-4 188C40 160 50 60 32 10Z',C);for(let i=0;i<5;i++)curve(-50+i*3,54+i*28,0,68+i*28,50-i*4,54+i*28,alpha(dark(C,.3),.7),5);
  xu(0,-10,52,46,dark(C,.1),16,.02);oval(-2,-14,49,42,C);for(const d of[-1,1]){path(`M${d*30}-10C${d*66} 10 ${d*62} 66 ${d*34} 92C${d*26} 60 ${d*20} 30 ${d*30}-10Z`,dark(C,.1));curve(d*16,16,d*26,54,d*8,92,dark(C,.2),8)}
  oval(0,-78,50,44,C);oval(-16,-98,18,9,'#ffffff',-.4);for(const d of[-1,1]){oval(d*34,-72,13,21,mk,d*.15);curve(d*34-9,-70,d*34,-62,d*34+9,-70,'#7a2f4a',4);curve(d*12,-112,d*26,-126,d*40,-104,dark(C,.2),7)}curve(-8,-52,0,-47,8,-52,'#a33a55',4);done()}
// ---------- TỔ ONG ----------
const hexP=(x,y,R)=>[0,1,2,3,4,5].map(i=>[x+R*cos(PI/6+i*PI/3),y+R*sin(PI/6+i*PI/3)]);
const hex=(x,y,R,c,w=0)=>poly(hexP(x,y,R),c,w);
const TONG={sang:{sap:'#ffc64d',sap2:'#ffe08a',bong:'#e08a1f',sau:'#8c3f1c',day:'#5c2417',mat:'#ff9a16',mat2:'#ffcf4a',nap:'#e2a05a',nap2:'#f6c98c'},
 toi:{sap:'#c9762a',sap2:'#f0a548',bong:'#8f4320',sau:'#4d1d22',day:'#2f1020',mat:'#e87a12',mat2:'#ffb53a',nap:'#b36a3a',nap2:'#d8925a'},
 tre:{sap:'#f07a5a',sap2:'#ffb088',bong:'#b93e4d',sau:'#6b1a3a',day:'#4a0f30',mat:'#ff9a16',mat2:'#ffcf4a',nap:'#e79a6a',nap2:'#ffc79a'},
 cham:{sap:'#6a4a9a',sap2:'#9a78cc',bong:'#43296f',sau:'#2a1650',day:'#1b0d3a',mat:'#b1649a',mat2:'#e79ac0',nap:'#7a5aa6',nap2:'#a184cc'}};
function oSap(x,y,R,kind,p,sd=0){hex(x,y,R*1.01,p.bong);hex(x,y-R*.03,R*.97,p.sap);poly([...hexP(x,y-R*.03,R*.97).slice(3,6),...hexP(x,y+R*.02,R*.84).slice(3,6).reverse()],p.sap2);
  const h=hexP(x,y+R*.03,R*.8);clip(()=>poly2(h),()=>{if(kind==='mat'){box(x-R,y-R,2*R,2*R,p.mat);path(`M${x-R} ${y+R*.15}Q${x} ${y-R*.12} ${x+R} ${y+R*.2}V${y+R}H${x-R}Z`,alpha(p.mat2,.75));oval(x-R*.3,y-R*.4,R*.26,R*.11,'#fff6cf',-.5);dot(x+R*.12,y-R*.5,R*.06,'#fff6cf')}
   else if(kind==='nap'){box(x-R,y-R,2*R,2*R,p.nap);oval(x-R*.08,y-R*.12,R*.62,R*.56,p.nap2);for(let i=0;i<5;i++)dot(x+(rand(sd+i)-.5)*R,y+(rand(sd+i*3)-.5)*R,R*.04,p.bong)}
   else if(kind==='phan'){const c=['#ff7a4d','#ffd23d','#d8e04a','#ff9fb8'][floor(rand(sd)*4)%4];box(x-R,y-R,2*R,2*R,p.day);xu(x,y+R*.12,R*.68,R*.6,c,16,.05,sd);oval(x-R*.15,y-R*.12,R*.3,R*.16,lite(c,.35))}
   else{box(x-R,y-R,2*R,2*R,p.sau);hex(x+R*.1,y+R*.14,R*.62,p.day);poly([h[4],h[5],[x+R*.62,y+R*.1],[x+R*.1,y-R*.42]],alpha('#ffffff',.06))}})}
// tâm các ô: hàng j, cột i
const tamO=(i,j,R,x0=0,y0=0)=>[x0+(i+(j&1?.5:0))*R*1.732,y0+j*R*1.5];
function tangOng(key,w,h,R,loaiO,p){return layer('tang-'+key,w,h,()=>{for(let j=-1;j*R*1.5<h+R;j++)for(let i=-1;i*R*1.732<w+R;i++){const[x,y]=tamO(i,j,R);oSap(x,y,R,loaiO(i,j,rand(i*7.3+j*31.7)),p,i*13+j*57+900)}})}
// THÙNG ONG gỗ hai tầng. mo = nắp mở 0..1, tat = tắt (xám) 0..1
function thungOng(x,y,s,o={}){const {c='#ffd35c',c2='#ff9d5c',mo=0,tat=0,sang=1,rot=0,bay=0,sd=0}=o,A=mix(c,'#77718f',tat),B=mix(c2,'#67617f',tat),N=mix('#fff3d8','#a9a5bd',tat);at(x,y,rot,s);if(!o.khongBong)softShadow(0,4,170,26,.35);
  for(const d of[-1,1])box(d*100-12,-26,24,30,mix('#8a4a3a','#4a4560',tat),4);
  box(-140,-150,280,126,A,6);box(60,-150,80,126,dark(A,.16),6);box(-140,-62,280,8,dark(A,.18));box(-48,-126,96,20,dark(A,.28),10);box(-48,-126,96,8,dark(A,.45),6);
  box(-132,-266,264,118,B,6);box(60,-266,72,118,dark(B,.16),6);box(-132,-190,264,8,dark(B,.18));box(-48,-244,96,20,dark(B,.28),10);box(-48,-244,96,8,dark(B,.45),6);
  if(mo>.02){box(-122,-272,244,14,'#4a1d22',3);for(let i=0;i<7;i++)box(-110+i*32,-282,18,18,mix('#ffcf7d','#9a94ad',tat),3)}
  at(-150,-264,-mo*1.95);box(-6,-30,312,32,N,8);box(200,-30,106,32,dark(N,.14),8);box(-2,-30,300,9,lite(N,.5),5);done();
  box(-70,-50,140,22,'#3a1420',10);if(sang&&tat<.5){box(-62,-46,124,14,alpha('#ffb53a',.5),7)}box(-96,-28,192,12,dark(A,.22),4);
  if(bay)for(let i=0;i<bay;i++){const q=frac(rand(sd+i)+T*.22),a=rand(sd+i*3)*TAU+T*(1+rand(i));const r=60+190*q;dot(cos(a)*r,-40-r*.7+sin(a*1.7)*40,5*(1-tat),'#5b2620');dot(cos(a)*r+4,-44-r*.7+sin(a*1.7)*40,3.5*(1-tat),'#fff4dc')}done()}
// ---------- THƯ, DẤU ----------
function phongBi(x,y,s,rot=0,o={}){const {c='#fff1d0',c2='#f4d49a',lat=0,sd=0,seal='#f2476a'}=o;at(x,y,rot,s,s*(lat?max(.08,abs(cos(lat))):1));box(-104,-66,216,142,alpha('#3b0f2e',.22),12);box(-110,-72,220,144,c,10);poly([[-110,-66],[0,22],[110,-66],[104,-72],[-104,-72]],c2);line(-108,68,-24,4,alpha('#b8874a',.5),4);line(108,68,24,4,alpha('#b8874a',.5),4);path('M-108-70L-8 14Q0 20 8 14L108-70',alpha('#b8874a',.7),5);hex(0,8,24,seal);hex(-2,5,17,lite(seal,.25));oval(0,8,6,9,'#fff1d0');for(const d of[-1,1])oval(d*8,2,7,4,'#fff1d0',d*.5);done()}
function giay(x,y,s,rot=0,o={}){const {chu='',size=92,dong=6,p=1,cc='#5b2620',lem=0}=o;at(x,y,rot,s,s*max(.02,p));box(-222,-286,460,590,alpha('#3b0f2e',.25),10);box(-230,-300,460,590,'#fff6e0',8);path('M170-300L230-240H170Z','#ecd3a0');path('M170-300H230V-240Z',o.nen||'#e9b45e');hex(-160,-236,30,'#ffb42a');oval(-160,-236,7,13,'#5b2620');for(const d of[-1,1])oval(-160+d*11,-242,10,6,'#fff6e0',d*.5);line(-110,-246,40,-246,'#e6c48e',10);line(-110,-224,-20,-224,'#e6c48e',10);
  for(let i=0;i<dong;i++){const yy=chu?70+i*42:-150+i*62;g.beginPath();const w=i===dong-1?180:360;for(let k=0;k<=w;k+=9){const a=yy+7*sin(k*.32+i*2)*sin(k*.071+i);k?g.lineTo(-180+k,a):g.moveTo(-180+k,a)}pen(alpha(cc,.72),6)}
  if(chu)text(0,-70,chu,min(size,size*390/measure(chu,size,900)),{c:'#5b2620',w:900});if(lem)xu(120,190,34*lem,28*lem,'#e9b45e',14,.12);if(o.them)o.them();done()}
// dấu mộc in ra: p 0..1
function dauIn(x,y,s,chu,c,rot=-.12,p=1,qa=true){if(p<=0)return;const w=measure(chu,78,900)+70;at(x,y,rot,s*lerp(1.7,1,outCubic(p)));fade(p*2);g.beginPath();g.roundRect(-w/2,-62,w,124,14);pen(c,11);g.beginPath();g.roundRect(-w/2+16,-46,w-32,92,8);pen(c,4);text(0,4,chu,78,{c,w:900,qa});done()}
function conDau(x,y,s,c='#f2476a',o={}){at(x,y,o.rot||0,s);box(-88,-34,176,34,'#3b1f3f',8);box(-96,-6,192,16,c,5);path('M-60-34C-44-70-24-70-22-110H22C24-70 44-70 60-34Z','#b5622c');path('M10-110H22C24-70 44-70 60-34H26C20-60 10-70 10-110Z','#8a4420');dot(0,-150,48,'#d98324');dot(-6,-156,40,'#f0a548');oval(-18,-174,14,8,'#ffe6a3',-.6);done()}
// ---------- TAY CỦA BẠN (nhìn từ mắt mình). Gốc = lòng bàn tay, cánh tay đi xuống theo +y ----------
const DA='#e0976a';
function tayBan(x,y,s,rot=0,o={}){const {f=1,trai=0,mo=.0,co=0,ao='#e8466f'}=o;at(x,y,rot,s*f,s);path('M-66 120C-74 240-96 420-110 760H130C112 420 84 240 72 120Z',ao);path('M20 120C40 260 60 460 70 760H130C112 420 84 240 72 120Z',dark(ao,.22));box(-80,104,162,50,'#fff1d0',18);box(20,104,62,50,'#e8cfa4',18);
  path('M-58 112C-66 50-70 10-58-20H58C66 10 62 60 56 112Z',DA);path('M20 112C30 60 34 20 30-20H58C66 10 62 60 56 112Z',dark(DA,.14));
  for(let i=0;i<4;i++){const L=[74,94,90,66][i]*(1-co*.62);at(-43+i*29,-14,(i-1.5)*(.05+mo*.13));box(-14,-L,28,L+22,i%2?DA:lite(DA,.05),14);box(-9,-L+5,18,20,'#ffd9c2',9);done()}if(!trai)ngonCai(o);done()}
function ngonCai(o={}){at(-54,48,-.85-(o.mo||0)*.2+(o.cai||0));box(-15,-78,31,96,lite(DA,.04),15);box(-9,-73,19,21,'#ffd9c2',9);done()}
// CỐC CÀ PHÊ nhìn nghiêng từ trên
function cocCaPhe(x,y,s,o={}){at(x,y,o.rot||0,s);softShadow(8,86,130,24,.35);path('M84-30C140-40 150 40 72 46','#1fb0a0',22);path('M-90-40C-90 50-60 92 0 92C60 92 90 50 90-40Z','#1fb0a0');path('M30-40C34 40 24 80 0 92C60 92 90 50 90-40Z','#168d86');oval(0,-40,90,26,'#6fe0cf');oval(0,-38,76,19,'#5a2a1c');oval(-14,-42,40,8,'#8a4a2a');if(o.anh)o.anh();done();if(o.khoi!==0)for(let i=0;i<3;i++){const k=frac(T*.25+i/3);g.save();fade(.4*sin(k*PI));curve(x+(i-1)*34*s,y-60*s-k*120*s,x+(i-1)*34*s+24*s*sin(T*2+i),y-100*s-k*120*s,x+(i-1)*34*s,y-140*s-k*120*s,'#ffffff',11*s);g.restore()}}
// ---------- HOA ----------
function hoa(x,y,s,loai=0,o={}){const {h=200,t=T,sd=0,heo=0,mau,la=1,nghieng}=o,sw=(.05*sin(t*1.3+sd)+(nghieng||0))*(1-heo*.5)+heo*.7;const X=x+sin(sw)*h*s,Y=y-cos(sw)*h*s,th=mix('#2f9a58','#9a8a5a',heo);curve(x,y,x+sin(sw)*h*s*.2,y-h*s*.6,X,Y,th,9*s);if(la){at(lerp(x,X,.35),lerp(y,Y,.42),-.7+sw,s);path('M0 0C10-34 50-46 78-34C62-6 30 8 0 0Z',mix('#46bf6a','#b09a62',heo));done();at(lerp(x,X,.2),lerp(y,Y,.25),.6+sw,s);path('M0 0C-10-34-50-46-78-34C-62-6-30 8 0 0Z',mix('#38a75f','#a08a5a',heo));done()}
  at(X,Y,sw*1.6,s);dauHoa(loai,mau,heo,sd);done();return[X,Y]}
function dauHoa(loai,mau,heo=0,sd=0){const m=c=>mix(c,'#a88f6a',heo*.8);
  if(loai===0){const c=m(mau||'#ffffff');for(let i=0;i<13;i++){at(0,0,i/13*TAU+sd);oval(0,-44,12,32,i%2?c:dark(c,.08));done()}dot(0,0,24,m('#ffc52e'));dot(-5,-5,15,m('#ffe07a'))}
  else if(loai===1){const c=m(mau||'#ff4d6d');for(let i=0;i<5;i++){at(0,0,i/5*TAU+.3);path('M0 0C-44-22-40-72 0-74C40-72 44-22 0 0Z',i%2?c:dark(c,.13));done()}dot(0,0,18,m('#3a1435'));for(let i=0;i<8;i++)dot(cos(i*.785)*24,sin(i*.785)*24,4,m('#3a1435'))}
  else if(loai===2){const c=m(mau||'#8f6bff');for(let i=0;i<9;i++){const yy=-i*17;for(const d of[-1,1])oval(d*(20-i*1.4),yy,16-i*.8,11,(i+d)%2?c:lite(c,.2),d*.5);dot(0,yy-4,11-i*.6,dark(c,.12))}}
  else if(loai===3){const c=m(mau||'#ff8fc0');for(let i=0;i<20;i++){const a=PI+i/19*PI;at(0,-8,0);oval(cos(a)*34,sin(a)*34,9,18,i%2?c:lite(c,.25),a+PI/2);done()}for(let i=0;i<12;i++){const a=PI*1.05+i/11*PI*.9;oval(cos(a)*18,-6+sin(a)*20,8,15,i%2?lite(c,.12):dark(c,.08),a+PI/2)}path('M-26 0Q0 16 26 0Q0-10-26 0Z',m('#3f9d5a'))}
  else if(loai===4){const c=m(mau||'#ffd92e');for(let i=0;i<11;i++){const a=i*2.4,r=8+i*4.2;at(cos(a)*r,-24+sin(a)*r*.8,a);for(let j=0;j<4;j++)oval(cos(j*1.57)*8,sin(j*1.57)*8,8,7,j%2?c:lite(c,.25));dot(0,0,4,m('#e8a01e'));done()}}
  else{const c=m(mau||'#4f8dff');for(let i=0;i<10;i++){at(0,0,i/10*TAU+sd);poly([[-5,0],[-16,-54],[-6,-46],[0,-60],[6,-46],[16,-54],[5,0]],i%2?c:lite(c,.2));done()}dot(0,0,15,m('#3b2a8f'))}}
// dải cỏ hoa nhiều lớp ở tiền cảnh
function luongHoa(y,n,s,o={}){const {sd=1,x0=-60,x1=W+60,loais=[0,1,2,3,5],heo=0,h=150,maus}=o;for(let i=0;i<n;i++){const q=(i+.3+.5*rand(sd+i))/n;hoa(lerp(x0,x1,q),y+20*rand(sd+i*3),s*(.7+.5*rand(sd+i*5)),loais[floor(rand(sd+i*7)*loais.length)%loais.length],{h:h*(.7+.7*rand(sd+i*9)),sd:sd+i,heo,mau:maus&&maus[i%maus.length]})}}
// người nuôi ong: đồ trắng, mũ lưới
function nguoiNuoi(x,y,s,o={}){const {dir=1,t=T,L=[-60,40],R=[70,30],di=0,buon=0,cui=0}=o;at(x,y,0,s*dir,s);softShadow(0,4,110,20,.35);const w=di*TAU,A=di?34:0,bob=di?abs(sin(w))*8:2*sin(t*2);
  for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=d*28+A*cos(q),fy=-max(0,sin(q))*24*(A?1:0);limb(d*22,-150-bob,fx,fy-16,68.5,68.5,-1,d>0?'#cfd8e6':'#eef3f8',46);path(`M${fx-24} ${fy+2}h54q8-6 2-18q-12-14-30-14h-26z`,'#e0653a')}
  at(0,-150-bob,cui);const l=limb(-52,-140,L[0]-10,L[1]-120,66,66,1,'#cfd8e6',36);dot(l[0],l[1],22,'#e0a13a');path('M-70 10C-84-80-70-172 0-176C70-172 84-80 70 10Q0 30-70 10Z','#f7fafd');path('M20-175C72-168 84-80 70 10Q50 18 26 20C46-60 44-130 20-175Z','#d3dcea');line(-4,-150,-4,12,'#c3cede',5);box(26,-90,34,30,'#c3cede',6);
  box(-56,-268,112,104,'#2b2140',30);g.save();fade(.9);oval(4,-214,42,44,'#f0b083');for(const d of[-1,1]){dot(4+d*16+5,-218,5,'#2b1430');line(4+d*16-4,-236+(d<0?-buon*4:buon*4)*-1,4+d*16+12,-236+(d<0?buon*6:-buon*6)*-1,'#6b3a2a',4)}mouth(8,-196,20,{smile:buon?-.5:.6});g.restore();g.save();fade(.35);for(let i=0;i<9;i++){line(-52+i*13,-262,-52+i*13,-172,'#ffffff',2);if(i<7)line(-54,-258+i*13,54,-258+i*13,'#ffffff',2)}g.restore();
  oval(0,-268,104,22,'#e8c98a');path('M-56-270C-54-324 54-324 56-270Z','#f6e0ae');box(-55,-288,110,16,'#e0653a',6);path('M-58-168Q0-146 58-168L62-156Q0-132-62-156Z','#e8eef6');
  const r=limb(52,-140,R[0],R[1]-120,66,66,-1,'#f7fafd',36);dot(r[0],r[1],22,'#f3bd55');if(o.cam){at(r[0],r[1]);o.cam();done()}done();done()}

// ==== src/01-noi.js
// ---------- NƠI CHỐN DÙNG CHUNG ----------
// quầng đèn pin: tối ngoài, sáng trong
function denPin(x,y,r,a=.8,c='#1c0726'){g.fillStyle=rgrad(x,y,r*.55,r*1.35,[0,alpha(c,0)],[.45,alpha(c,a*.35)],[1,alpha(c,a)]);g.fillRect(-W,-H,W*3,H*3)}
function phuSang(c,a){if(a>0){g.save();fade(a);g.fillStyle=c;g.fillRect(-W,-H,W*3,H*3);g.restore()}}
// VĂN PHÒNG: tường, tủ, tranh nhân viên của tháng, cửa sổ, bàn. mo = cửa sổ mở
function _phongTinh(){box(0,0,W,H,vgrad(0,800,'#1b9a8f','#0f6f70'));g.save();fade(.1);for(let j=0;j<12;j++)for(let i=0;i<16;i++){const[x,y]=tamO(i,j,70,0,0);hex(x,y,56,'#ffffff',5)}g.restore();
  box(0,640,W,130,'#0c5a60');box(0,634,W,14,'#3fc0af');
  // tủ hồ sơ
  box(70,300,360,470,'#c2475f',12);box(330,300,100,470,'#a33552',12);for(let i=0;i<3;i++){box(92,322+i*150,316,132,'#e8627a',8);box(92,322+i*150,316,12,'#ff8f9f',6);box(200,366+i*150,100,24,'#7a2142',8);box(196,404+i*150,108,30,'#fff1d0',4)}
  // chồng sổ trên tủ
  [['#ffc64d',270,34],['#fff1d0',230,26],['#4fc7b4',250,30]].reduce((y,[c,w,h])=>{box(110,y-h,w,h,c,5);box(110,y-h,w,7,lite(c,.4),4);return y-h},300);
  // tranh nhân viên của tháng
  box(520,150,250,330,'#7a3a1e',10);box(534,164,222,302,'#fff1d0',4);box(548,178,194,214,'#ff9d5c',4);g.save();g.beginPath();g.rect(548,178,194,214);g.clip();rays(645,290,{n:12,r:240,a:.3,t:0});g.restore();
  for(let i=0;i<3;i++)spark(605+i*40,430,16,'#f2a93b')}
function cuaSo(mo,o={}){const x=1070,y=110,w=590,h=500;clip(()=>g.rect(x,y,w,h),()=>{const S=o.troi||['#ffe9a8','#a9ecdf','#5cc9df'];box(x,y,w,h,vgrad(y+h,y,...S));if(o.dem){for(let i=0;i<24;i++)dot(x+rand(i)*w,y+rand(i*3)*h*.6,2+rand(i)*2,'#fff')}else{g.save();g.translate(x,y);g.scale(.32,.32);clouds(4,{y0:120,y1:500,seed:9});g.restore()}
   const v=o.dem?.55:0;const m=c=>mix(c,'#1b2358',v);oval(x+120,y+h+30,320,190,m('#7fd38a'));oval(x+480,y+h+50,360,170,m('#4fb86f'));for(let i=0;i<4;i++){at(x+90+i*120,y+h-86+10*(i%2),0,.24);thungOng(0,0,1,{c:['#ffd35c','#ff8fa8','#8fe0ff','#ffb36b'][i],c2:'#fff1d0',tat:o.vang||0,khongBong:1});done()}
   for(let i=0;i<12;i++)hoa(x+20+i*52,y+h+30,.5,[0,1,3,5][i%4],{h:90+40*rand(i),sd:i})});
  for(const d of[0,1]){const k=1-mo*.86,ww=w/2*k,xx=d?x+w-ww:x;g.save();fade(.9);box(xx,y,ww,h,alpha('#e9fffb',.2+.2*mo));path(`M${xx+ww*.2} ${y+h}L${xx+ww*.62} ${y}H${xx+ww*.85}L${xx+ww*.43} ${y+h}Z`,alpha('#ffffff',.22));g.restore();
   g.save();g.beginPath();g.rect(xx,y,ww,h);pen('#fff1d0',18);line(xx,y+h*.5,xx+ww,y+h*.5,'#fff1d0',10);g.restore();box(d?xx+10:xx+ww-24,y+h*.52,14,50,'#e0913a',6)}
  g.beginPath();g.rect(x-12,y-12,w+24,h+24);pen('#ffdf9e',22);box(x-50,y+h+8,w+100,30,'#ffdf9e',6);box(x-50,y+h+32,w+100,12,'#c98a4a',4)}
function chauCay(x,y,s,o={}){const {lo=0,t=T}=o;at(x,y,0,s);const la=[[-70,-150,-1],[64,-170,.9],[-40,-240,-.45],[44,-262,.5],[0,-320,.05],[-92,-84,-1.35],[90,-98,1.3]];la.forEach(([u,v,r],i)=>curve(0,-40,u*.2,v*.6,u,v,'#2c8a55',9));la.forEach(([u,v,r],i)=>{at(u,v,r+.03*sin(t*1.4+i),1);const D='M0 34C-52 10-54-62 0-104C54-62 52 10 0 34Z';if(lo>0&&LO_LA[i]){g.save();const p=new Path2D(D);LO_LA[i].slice(0,ceil1(lo*LO_LA[i].length)).forEach(([a,b,c])=>{p.moveTo(a+c,b);p.arc(a,b,c,0,TAU)});g.fillStyle=i%2?'#3fbf6e':'#58d683';g.fill(p,'evenodd');g.restore()}else{path(D,i%2?'#3fbf6e':'#58d683')}path('M0 30L0-90',alpha('#ffffff',.3),4);if(!(lo>0&&LO_LA[i]))path('M0-10L-26-34M0-10L26-34M0-44L-24-66M0-44L24-66',alpha('#ffffff',.2),3);done()});
  path('M-66-50H66L50 40H-50Z','#f2764a');path('M20-50H66L50 40H14Z','#cf5638');box(-76,-66,152,30,'#ff9468',8);done()}
const ceil1=v=>Math.ceil(v),LO_LA=[[[30,-34,21]],[[-30,-30,21],[28,-60,18]],0,[[30,-26,22]],[[-30,-40,22],[28,-12,18]],0,[[-28,-50,20]]];
function banLam(o={}){path('M-60 1100L-60 752H1980V1100Z','#e8953c');box(-60,752,2040,18,'#ffc578');for(let i=0;i<9;i++)path(`M${960+(i-4)*250} 770L${960+(i-4)*420} 1100`,alpha('#b8622a',.4),5);g.save();fade(.35);for(let i=0;i<14;i++)box(120+rand(i)*1650,800+rand(i*3)*260,90+rand(i*5)*140,5,'#b8622a',3);g.restore()}
function quaDia(x,y,r,o={}){at(x,y);path('M-60 150H60L40 118H-40Z','#7a3a1e');box(-9,r-4,18,130-r+20,'#a8571f');g.beginPath();g.arc(0,0,r+20,-1.2,1.9);pen('#ffcf6b',12);done();earth(x,y,r,{spin:T*.08,atmo:null,...o})}
function phong(o={}){const {mo=0,toi=0,do_:tr=0}=o;g.drawImage(layer('phong',W,H,_phongTinh),0,0);
  at(645,300,0,.72);g.save();g.beginPath();g.rect(-134,-168,268,296);g.clip();at(-50,40,0,1.55);xu(0,90,60,60,'#d98324',22,.12);rauOng(LOAI.mat,0,0,0);oval(0,0,46,46,'#7a3a1e');oval(12,14,33,29,'#b5622c');matOng(36,-7,12,22,{nhin:[.2,0],nhay:0,mk:'#7a3a1e'});matOng(6,-7,19,25,{nhin:[.2,0],nhay:0,mk:'#7a3a1e'});mouth(26,22,28,{smile:1});done();g.restore();done();
  cuaSo(mo,o);if(o.cay!==0)chauCay(1590,604,.62,{lo:o.lo||0});if(o.giua)o.giua();banLam();
  const L=o.den??1;line(930,-10,930,120,'#0a3f4a',8);path('M930 90C860 96 836 150 826 190H1034C1024 150 1000 96 930 90Z','#ffc64d');path('M950 92C1004 104 1024 150 1034 190H980Z','#e0913a');oval(930,190,104,16,mix('#5a4a3a','#fff6cf',L));if(L>0){g.save();fade(.2*L);poly([[830,192],[1030,192],[1500,1100],[360,1100]],vgrad(190,1100,'#fff3b0',alpha('#fff3b0',.1)));g.restore()}
  if(toi)phuSang('#141a4a',toi)}
// quả, hạt
const QUA={
 tao(x,y,s,c='#f2394f'){at(x,y,0,s);path('M0-34C-20-50-56-40-54 0C-52 40-22 54 0 44C22 54 52 40 54 0C56-40 20-50 0-34Z',c);path('M18-42C52-40 58-4 48 22C38 46 16 52 0 44C34 30 40-14 18-42Z',dark(c,.2));curve(0,-32,2,-50,14,-60,'#6b3a2a',7);path('M8-50C22-72 46-70 54-60C40-46 22-42 8-50Z','#58c26a');oval(-28,-14,8,15,'#ffffff99',.4);done()},
 hanhNhan(x,y,s,r=0){at(x,y,r,s);path('M0-46C30-26 36 20 0 44C-36 20-30-26 0-46Z','#c9803f');path('M6-40C30-22 34 18 0 44C22 14 22-14 6-40Z','#a5602c');curve(-12,-20,-18,4,-8,26,'#e8a868',4);curve(2,-28,-2,4,4,30,'#8a4a22',3);done()},
 viet(x,y,s){for(const[a,b]of[[-24,10],[24,12],[0,-22]]){at(x+a*s,y+b*s,0,s);dot(0,0,28,'#4a5fd0');dot(6,6,22,'#3a49ad');dot(-9,-10,8,'#8fa2ff');for(let i=0;i<5;i++)poly([[0,0],[cos(i*1.257)*13,sin(i*1.257)*13],[cos(i*1.257+.6)*7,sin(i*1.257+.6)*7]],'#26306f');done()}},
 bi(x,y,s){at(x,y,0,s);for(const[a,w,c]of[[-42,34,'#e8762a'],[42,34,'#d9651f'],[-22,36,'#ff8f3a'],[22,36,'#f07f2f'],[0,34,'#ffa24d']])oval(a,0,w,46,c);path('M-8-40C-10-60 4-70 18-72L22-60C12-58 8-50 10-40Z','#4a9a52');done()},
 ca(x,y,s){at(x,y,0,s);oval(0,0,46,42,'#ff4a3d');clip(()=>g.ellipse(0,0,46,42,0,0,TAU),()=>oval(18,14,44,40,'#d9302f'));dot(0,0,0,'#000');oval(-18,-12,8,12,'#ffffff88',.4);for(let i=0;i<5;i++){at(0,-36,-1.2+i*.6);path('M0 0C-8-10-6-24 0-30C6-24 8-10 0 0Z','#3fae5a');done()}done()},
 banh(x,y,s,r=0){at(x,y,r,s);path('M-120 20C-134-40-60-56 0-56C60-56 134-40 120 20C110 50-110 50-120 20Z','#d98a3f');path('M-112 14C-124-34-56-48 0-48C60-48 120-36 110 6C60-14-60-14-112 14Z','#f2b566');for(let i=0;i<4;i++)curve(-66+i*42,-34,-54+i*42,-14,-62+i*42,4,'#fff0cf',10);done()},
 com(x,y,s){at(x,y,0,s);path('M-100-10C-96 60-50 84 0 84C50 84 96 60 100-10Z','#4f8dff');path('M30-10C34 50 14 80 0 84C50 84 96 60 100-10Z','#3a6fd6');xu(0,-14,92,48,'#ffffff',26,.06,4);oval(0,-10,100,20,'#7fb0ff');xu(0,-22,88,36,'#fffdf5',26,.07,4);for(let i=0;i<9;i++)oval(-60+i*15,-40+rand(i)*26,8,4,'#e8e2d6',rand(i)*3);done()}};
function nenBan(){g.drawImage(layer('ban-tren',2100,1300,()=>{box(0,0,2100,1300,vgrad(0,1300,'#f0a24a','#d9822f'));for(let i=0;i<8;i++){box(0,i*170,2100,7,'#b8622a66');for(let j=0;j<7;j++)box(rand(i*9+j)*1900,i*170+30+rand(j+i)*100,120+rand(j)*160,5,'#b8622a44',3)}}),-90,-110);}

// ==== src/05-ngoai-troi.js
// ---------- ĐỒ DÙNG CHO CẢNH NGOÀI TRỜI (lượt 2) ----------
// lớp sau tràn lên lớp trước theo hình; k 0..1
const vao=(k,ki,ve,x=960,y=540)=>{if(k<=0)return;if(k>=1){ve();return}clip(()=>{if(ki==='tron')g.arc(x,y,k*1300,0,TAU);else if(ki==='len')g.rect(0,H*(1-k),W,H);else if(ki==='xuong')g.rect(0,0,W,H*k);else if(ki==='phai')g.rect(W*(1-k),0,W,H);else if(ki==='trai')g.rect(0,0,W*k,H);else{const e=k*1.35;poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]])}},ve)};
const doi=(k,truoc,sau,ki='cheo',x,y)=>{if(k<1)truoc();vao(k,ki,sau,x,y)};
// ruộng nhìn từ trên: các thửa nghiêng, hàng cây, đường
function ruongTren(key,maus,o={}){const {w=2600,h=1700,sd=1}=o;return layer('ruong-'+key,w,h,()=>{box(0,0,w,h,maus[0]);const c=6,r=4;for(let j=0;j<r;j++)for(let i=0;i<c;i++){const q=(a,b)=>[a*w/c+70*(rand(sd+a*7+b*13)-.5),b*h/r+70*(rand(sd+a*3+b*17)-.5)],p=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],m=maus[floor(rand(sd+i*5+j*11)*maus.length)%maus.length];poly(p,m);clip(()=>poly2(p),()=>{const d=rand(i+j*7)>.5;for(let k=0;k<26;k++)d?line(i*w/c-60,j*h/r-60+k*24,(i+1)*w/c+60,j*h/r-40+k*24,alpha(k%2?dark(m,.14):lite(m,.2),.55),7):line(i*w/c-60+k*24,j*h/r-60,i*w/c-40+k*24,(j+1)*h/r+60,alpha(k%2?dark(m,.14):lite(m,.2),.55),7)});poly(p,'#2f7f4d',11)}
  for(let i=0;i<90;i++){const a=i%2,x=a?rand(i)*w:floor(rand(i)*c)*w/c+20*rand(i*3),y=a?floor(rand(i*3)*r)*h/r+20*rand(i):rand(i*7)*h,R=16+16*rand(i*5);dot(x+7,y+9,R,'#1d4f3a77');dot(x,y,R,'#2f8f5a');dot(x-R*.25,y-R*.25,R*.6,'#4fb872')}})}
// mặt cắt đất: cỏ ở y, đất phía dưới
function datCat(y,o={}){const {co='#4fb86a',a='#a8623f',b='#6b3440',d='#3a1c33',da=26,sd=3,re=1}=o;box(-400,y,2800,1800,vgrad(y,y+1100,a,b,d));for(let j=0;j<4;j++){g.beginPath();g.moveTo(-400,3000);for(let x=-400;x<=2400;x+=120)g.lineTo(x,y+150+j*210+26*sin(x*.006+j*2+sd));g.lineTo(2400,3000);g.closePath();g.save();fade(.2);fill(dark(b,.35));g.restore()}
  for(let i=0;i<da;i++){const x=rand(sd+i)*2500-280,yy=y+70+rand(sd+i*3)*1000,R=10+34*rand(sd+i*7);blob(x,yy,R,i%3?'#c98a68':'#8f5a5c',{seed:i,t:0,sy:.7,amp:.12});oval(x-R*.25,yy-R*.25,R*.35,R*.16,'#ffffff33')}
  if(re)for(let i=0;i<13;i++){const x=i*190-190+80*rand(i);curve(x,y,x+30*(rand(i)-.5),y+60,x+80*(rand(i*3)-.5),y+100+90*rand(i*5),'#e8c49a66',7)}
  g.beginPath();g.moveTo(-400,y+34);for(let x=-400;x<=2400;x+=40)g.lineTo(x,y-10+(x/40%2?22:0)+10*sin(x*.02));g.lineTo(2400,y+40);g.lineTo(-400,y+40);g.closePath();fill(dark(co,.2));box(-400,y-26,2800,34,co,14)}
// cải dầu
function caiDau(x,y,s,o={}){const {h=300,t=T,sd=0,vang=1,mau='#ffd92e',xanh='#4fae5a'}=o,sw=.05*sin(t*1.4+sd),X=x+sin(sw)*h*s,Y=y-cos(sw)*h*s;curve(x,y,x,y-h*s*.6,X,Y,xanh,10*s);for(let i=0;i<4;i++){const q=.2+i*.17,d=i%2?1:-1;at(lerp(x,X,q),lerp(y,Y,q),d*.8+sw,s*(1.1-q*.6));path('M0 0C-34-26-36-80 0-120C36-80 34-26 0 0Z',i%2?lite(xanh,.14):dark(xanh,.08));done()}if(vang>0)for(let i=0;i<9;i++){const a=i*2.4,r=(6+i*6)*s;at(X+cos(a)*r,Y+sin(a)*r*.7-10*s,a,s*vang);for(let j=0;j<4;j++)oval(cos(j*1.571)*11,sin(j*1.571)*11,11,8,(i+j)%2?mau:lite(mau,.35),j*1.571);dot(0,0,5,dark(mau,.3));done()}return[X,Y]}
// hộp cơm của ong
function hopCom(x,y,s,o={}){const {mo=0,rong=0,doc=0,rot=0}=o;at(x,y,rot,s);box(-80,-50,166,104,'#5a1f4a44',18);if(mo<1){}box(-84,-54,168,104,'#f2476a',18);box(-84,-10,168,60,'#d13a5c',16);if(mo>0){box(-70,-46,140,40,'#7a1f3f',12);if(!rong){for(let i=0;i<5;i++)dot(-48+i*24,-34,17,i%2?'#ffd35c':'#ff9d5c');if(doc)dot(20,-40,15,'#5b7cff')}}at(-84,-54,-mo*1.9);box(0,-16,168,26,'#ff8fa3',12);done();hex(0,14,22,'#ffd35c');done()}
// biển chỉ đường hình tổ
function bienTo(x,y,h,r,c='#a8602f'){line(x,y,x,y-h,'#6b3a2a',20);at(x,y-h,r);path('M-20-46H150L200 0L150 46H-20Z','#5b2620');path('M-20-52H150L200-6L150 40H-20Z',c);at(66,16,0,.24);thungOng(0,100,1,{khongBong:1});done();done()}
const co=(y,c1,c2)=>{box(-400,y,2800,1400,vgrad(y,y+420,c1,c2))};
// hộp thư: loai = màu ong, mo = nắp mở, bui = phủ bụi
function hopThu(x,y,s,o={}){const {c='#2f9f92',k=LOAI.xanh,mo=0,bui=0,den=0,ong:co_=1}=o,m=mix(c,'#6b6584',bui*.55);at(x,y,0,s);box(-92,-62,184,124,dark(m,.45),8);box(-86,-58,172,116,'#1c1030',6);if(den)glow(0,0,120,'#ffd98a',den);if(o.trong)o.trong();if(mo<.98){at(-86,0,0,1-mo*.96,1);box(0,-58,172,116,m,6);box(0,-58,172,10,lite(m,.25),4);box(30,-36,112,16,dark(m,.5),6);if(co_){at(86,18,0,.23);oval(0,0,44,60,k.bung);for(const[a,b,cc]of k.khoang)if(a>=0&&b<=1)box(-44,-50+a*100,88,(b-a)*100,cc);oval(0,-66,34,28,k.dau);oval(-56,-20,40,20,k.canh,-.4);oval(56,-20,40,20,k.canh,.4);done()}dot(156,16,7,'#ffd98a');done()}
  if(bui>0){g.save();fade(bui);path('M-92-62H-20L-92 6Z','#d8d3e655');for(let i=0;i<4;i++)line(-92,-62,-92+20+i*20,-62+76-i*18,'#ffffff55',2);g.restore()}done()}
// bò, gà
function bo(x,y,s,o={}){const {dir=1,t=T,nhin=[.4,0]}=o;at(x,y,0,s*dir,s);softShadow(0,4,190,26,.35);for(const u of[-110,-60,70,120])box(u-16,-90,32,90,'#4a2a4a',8);path('M-160-90C-180-210-120-250 0-244C120-250 170-210 160-120C150-70-150-60-160-90Z','#fff4ec');blob(-60,-180,52,'#5b3550',{seed:3,t:0});blob(60,-140,40,'#5b3550',{seed:6,t:0});curve(-156,-190,-210,-150,-196+10*sin(t*3),-70,'#fff4ec',12);dot(-196+10*sin(t*3),-64,15,'#5b3550');oval(30,-78,40,22,'#ff9fb3');at(190,-230+5*sin(t*2));for(const d of[-1,1]){at(d*50,-34,d*.5);oval(d*28,0,34,16,d>0?'#5b3550':'#fff4ec');done();curve(d*28,-54,d*50,-84,d*36,-104,'#ffd98a',13)}path('M-58-50C-60-86 60-86 58-50C60 20 44 60 0 62C-44 60-60 20-58-50Z','#fff4ec');path('M58-50C60-86 10-80 6-50C14-20 30-4 56-10Z','#5b3550');oval(0,34,50,32,'#ffb3c0');oval(-16,30,7,10,'#a8486a');oval(16,30,7,10,'#a8486a');eyes(0,-24,14,{gap:3.4,look:nhin,seed:x});curve(-14,50,0,56,14,50,'#a8486a',4);done();done()}
function ga(x,y,s,o={}){const {dir=1,t=T,sd=0,c='#ffffff',mo=0}=o,b=4*abs(sin(t*4+sd));at(x,y,0,s*dir,s);softShadow(0,2,66,10,.3);for(const d of[-1,1]){line(d*16,-30,d*16,-2,'#f2a93b',7);line(d*16,-2,d*16+16,0,'#f2a93b',6)}at(0,-b);path('M-84-104C-60-60-60-20 0-20C64-20 78-70 62-120C40-150 10-120-10-96C-30-86-60-90-84-104Z',c);path('M-84-104C-60-60-60-20 0-20C64-20 72-50 68-80C40-40-30-40-84-104Z',dark(c,.13));path('M-40-80C-20-50 20-50 30-84C10-96-20-92-40-80Z',dark(c,.08));oval(48,-132,32,34,c);for(let i=0;i<3;i++)dot(34+i*14,-166+abs(i-1)*5,11,'#f2394f');oval(66,-104,8,14,'#f2394f');path(`M74-138L106-${128+mo*8}L74-120Z`,'#ffb52e');if(mo>.2)path('M74-124L100-112L74-114Z','#e8932a');eye(56,-138,9,{look:[.4,0],seed:sd});done();done()}

// ==== src/10-mo-dau.js
// ---------- CHƯƠNG 1: NGƯỜI MỚI NHẬN VIỆC ----------
const loaiTo=(i,j,r)=>j<3&&r<.75?'mat':r<.12?'phan':r<.3?'nap':'trong';
function bayThu(n,o={}){const {t=T,x=1360,y=340,R=1500,seed=1,s0=.12,s1=1.5,from=0,dur=1.6}=o;for(let i=0;i<n;i++){const a0=from+rand(seed+i)*(o.trai??3),q=(t-a0)/dur;if(q<=0||q>=1.05)continue;const a=rand(seed+i*3)*TAU,e=q*q*.75+q*.25,px=x+cos(a)*R*e+(960-x)*e,py=y+sin(a)*R*.62*e+(560-y)*e+60*sin(q*6+i);phongBi(px,py,lerp(s0,s1*(.6+.7*rand(seed+i*7)),e),a+q*4*(rand(i)-.5),{lat:t*(4+5*rand(i*2))+i,c:['#fff1d0','#ffe3b0','#ffffff'][i%3]})}}
KZ.film({
'trong-rong':s=>{
  const di=s.at('gone'),dem=seg(s.t,di*.35,di+.5),z=s.on('No goodbye',.9,.45,inOut),z1=s.on('No bodies',.7,.35,inOut),[ox,oy]=tamO(8,5,88,-90,-110);camera(lerp(lerp(970,960,s.p),ox+30,z),lerp(lerp(570,760,z1),oy+10,z),lerp(lerp(1.16,1.04,outCubic(s.t/3))+.16*z1,3,z),-.015);
  g.drawImage(tangOng('mo',2100,1300,88,loaiTo,TONG.sang),-90,-110);
  // khung gỗ
  box(-200,-130,2400,150,'#a8571f');box(-200,-10,2400,30,'#7a3a1e');for(let i=0;i<9;i++)box(-100+i*260,-60+rand(i)*30,140,6,'#c9762a',3);box(-200,1010,2400,260,'#8a4420');box(-200,1010,2400,26,'#c9762a');
  glow(1900,380,900,'#fff0b0',.55);
  phuSang('#2a0a2e',.42*dem);
  // cái đinh trống: không lời nhắn
  at(560,150,-.05);box(-164,-96,340,216,'#2a0a2e66',12);box(-170,-104,340,216,'#c9762a',12);box(-154,-88,308,184,'#ffcf7d',8);for(let i=0;i<6;i++)dot(-120+i*48,-60+rand(i)*120,3,'#c9762a');poly([[-30,-64],[34,-66],[28,-34],[12,-44],[2,-22],[-12,-40],[-26,-26]],'#fff6e0');dot(2,-62,13,'#f2476a');dot(-2,-66,5,'#fff');done();
  // con ong non duy nhất
  const b=s.on('No goodbye',.6,.2,outBack);
  // đàn ong bị hút về phía cửa
  for(let i=0;i<190;i++){const x=rand(i)*1960-20,y=60+rand(i*3.3)*930,td=di*.1+(1-x/2000)*di*.55+rand(i*7)*.5,q=clamp((s.t-td)/.75),r0=rand(i*9)*TAU+.5*sin(s.t*3+i);if(q>=1)continue;
    const e=q*q,p=quad([x,y],[lerp(x,1900,.35),y-260*rand(i*5)],[2150,360],e);ongS(p[0]+(q?0:4*sin(s.t*9+i)),p[1],(.62+.2*rand(i*4))*(1+e*.7),q>0?lerp(r0,1.45,min(1,q*4)):r0,{ph:floor(max(0,s.t)*18+i)%2&&q>0})}
  if(s.t<di+.5)for(let i=0;i<16;i++){const q=frac(rand(i)+s.t*1.6);g.save();fade(.35*(1-dem));box(lerp(-200,1900,q),120+rand(i*3)*800,260,5,'#fff6cf',3);g.restore()}
  if(b>0){clip(()=>poly2(hexP(ox,oy+3,70)),()=>{box(ox-90,oy-90,180,180,'#5c2417');at(ox-6,oy+lerp(95,14,b),0,1.02);dauOngNon(s);done()});}
  // đèn pin đi ba nhịp
  const k1=s.on('No bodies',.5,.3),k2=s.on('No goodbye',.5,.3),lx=lerp(lerp(560,900,k1),ox,k2),ly=lerp(lerp(150,980,k1),oy,k2),don=s.on('No note',.4,.25);
  if(k1>0&&k2<1){g.save();fade(.5*k1*(1-k2));oval(900,1060,420,34,'#ffdf9e');g.restore();for(let i=0;i<9;i++)dot(620+i*70+20*rand(i),1052+14*rand(i*3),4+3*rand(i),alpha('#ffc27a',k1*(1-k2)))}
  if(don>0)denPin(lx,ly,lerp(1100,lerp(480,210,k2),don),.6*don);done()},
'con-nguyen':s=>{
  const a=s.on('The babies',.9,.45,inOut),b=s.on('And the boss',.9,.45,inOut),cx=960+1760*a+1760*b+30*s.t;camera(cx,540,1.04+.05*sin(s.p*3)+.6*a*(1-b)+.55*b*(1-s.on('almost nobody',1.1,.4,inOut)));
  g.drawImage(tangOng('mat',1860,1250,104,(i,j,r)=>r<.14?'phan':'mat',TONG.sang),-60,-90);
  g.drawImage(tangOng('nhi',1860,1250,104,(i,j,r)=>r<.2?'nap':'trong',TONG.tre),1700,-90);
  g.drawImage(tangOng('vua',2500,1250,104,(i,j,r)=>r<.1?'nap':'trong',TONG.cham),3460,-90);
  // mật chảy
  glow(700,300,700,'#fff3b0',.5);
  for(let i=0;i<7;i++){const x=120+i*270,L=(230+480*rand(i*3))*(.5+.5*smooth((s.t+i*.2)/2.2)),w=40+46*rand(i*4);g.beginPath();g.moveTo(x-w*1.8,-90);g.bezierCurveTo(x-w,-20,x-w*.7,L*.5,x-w*.7,L);g.arc(x,L,w*.72,PI,0,true);g.bezierCurveTo(x+w*.7,L*.5,x+w,-20,x+w*1.8,-90);g.closePath();fill('#ffab1f');g.save();fade(.9);curve(x-w*.35,20,x-w*.3,L*.6,x-w*.3,L-6,'#ffe9a0',9);g.restore();dot(x,L,w*.72,'#ffb733');dot(x-w*.25,L-w*.2,w*.18,'#fff8dc');
    const q=frac(s.t*.45+rand(i*5));oval(x,L+30+q*q*700,w*.3,w*.42,'#ffab1f')}
  // trẻ trong nôi
  const c=max(0,s.hit('The babies'));for(let j=0;j<8;j++)for(let i=0;i<11;i++){if(rand(i*7.3+j*31.7)<.2)continue;const[x,y]=tamO(i,j,104,1700,-90);if(x<1750||x>3500)continue;auTrung(x-6,y+8,.86,{rot:(rand(i*3+j)-.5)*1.2,sd:i*2+j,ngu:rand(i+j*9)<.45&&frac(s.t*.2+rand(i))<.8,ha:rand(i*5+j)>.72?abs(sin(s.t*5+i)):0,c:rand(i+j)<.5?'#fff6e2':'#ffe9cf'})}
  // sếp
  const u=s.t-s.at('And the boss'),kg=s.on('almost nobody',.4,.1),gx=4390;glow(gx,520,760,'#ffd27a',.45);
  const nh=u<1.4?.6:kg>0?(sin(max(0,s.hit('almost nobody'))*3.4)>0?1:-1.4):-.8;ong(gx-40,600,2.35,{k:LOAI.chua,nhin:[nh,.1],ha:kg>0?.8*abs(sin(s.t*6)):0,cuoi:.1,may:kg,mu(){at(4,-46,-.12);path('M-34 0L-40-44L-18-22L0-54L18-22L40-44L34 0Z','#ffd84d');box(-34,-6,68,14,'#ffb02e',4);for(const d of[-40,0,40])dot(d,d?-46:-56,7,'#ff5c7a');done()}});
  if(kg>0)for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade((1-q)*kg);ring(gx+175,560,60+260*q,'#ffe9a0',9,-.7,.5);g.restore()}
  ong(gx-560,860,.95,{dir:1,nhin:[.8,-.6],cuoi:-.2,may:.6,sd:2});ong(gx+470,900,.85,{dir:-1,nhin:[.8,-.6],cuoi:-.2,mi:.2,sd:4});
  done();vignette(.35)},
'mua-dong':s=>{
  const b=s.on('A few of them',.8,.4,inOut),t2=s.at('hive after hive');
  if(b<1){const m=smooth((s.t-t2+.6)/2.6),cx=960+1500*m;camera(cx,540,1.03);
   box(-300,-200,5000,1500,vgrad(-100,760,'#7f8fd6','#c9b4e8','#ffd3d0'));dot(cx+420,250,90,'#fff4e0');glow(cx+420,250,330,'#fff0dc',.6);
   for(let i=0;i<9;i++)poly([[i*620-500+m*500,720],[i*620-160+m*500,430+90*rand(i)],[i*620+240+m*500,720]],'#a99bd8');
   for(let i=0;i<16;i++){const x=i*300-300+m*260;at(x,740,0,.75+.4*rand(i));for(let j=0;j<3;j++)poly([[-90+j*18,-40-j*70],[0,-190-j*70],[90-j*18,-40-j*70]],j%2?'#8f86c8':'#7d76bd');poly([[-54,-250],[0,-330],[54,-250],[20,-262],[-14,-240]],'#fff');done()}
   box(-300,730,5000,700,vgrad(730,1080,'#f4f0ff','#c8cdf4'));for(let i=0;i<18;i++)oval(i*280-200,800+rand(i)*180,160,16,'#ffffff');
   const mx=[700,1330,1960,2590,3220],di=min(1,max(0,(s.t-t2+.5)/2.4));
   mx.forEach((x,i)=>{const mo=i===0?outBack((s.t-.35)/.5):outBack((s.t-(t2-.25+(i-1)*.55))/.45);thungOng(x,960,1.35,{c:['#ffd35c','#8fd8ff','#ff9db4','#9be3a8','#ffb36b'][i],c2:'#fff1d0',mo,sang:0,tat:.12*mo,sd:i});box(x-150,968-1.35*40,300,0,'#fff');
     const h=i===0?s.t-.5:s.t-(t2-.1+(i-1)*.55);if(h>0&&h<1.6){puff(x,560,h,{c:'#ffffff',r:130,dur:1.5,seed:i});for(let q=0;q<2;q++)text(x+30*q,470-120*h-q*36,'?',90+20*q,{c:'#5b4a9a',w:900,qa:false})}});
   nguoiNuoi(lerp(1010,3060,di),1000,1.62,{dir:-1+2*(di>0&&di<1?1:0),di:di>0&&di<1?di*7:0,L:[-70,40],R:di>0&&di<1?[70,60]:[96+10*sin(s.t*3),-20],buon:1,cui:di>0&&di<1?0:-.08});
   for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.13*(1+rand(i*2)));dot(cx-1000+rand(i*3)*2000+30*sin(s.t+i),q*1100-20,4+5*rand(i*5),'#ffffff')}done()}
  if(b>0){g.save();fade(b);const u=s.hit('A few of them');camera(960,540,lerp(1.12,1,smooth(u/3)));bg('#2b2f78','#4a4aa8','#8a7fd0');stars({n:60,a:.6});for(let i=0;i<5;i++)poly([[i*520-300,330],[i*520+20,120+70*rand(i)],[i*520+420,330]],'#4a4698');box(-300,320,2600,1000,vgrad(320,1080,'#8f93dc','#dfe2ff'));
   let n=0;for(let j=0;j<5;j++)for(let i=0;i<9;i++){const z=.3+j*.115,x=960+(i-4)*(150+j*62)+(j&1?50:0)*z,y=400+j*j*17+j*88,ro=rand(i*3.1+j*11),tt=.1+ro*1.7,off=(i===6&&j===2)?0:smooth((u-tt)/.25);thungOng(x,y,z,{c:'#ffd35c',c2:'#ff9d5c',tat:off,sang:1,mo:0});if(off<1)glow(x,y-24*z,120*z,'#ffc64d',.8*(1-off));if(u>tt&&u<tt+.8)puff(x,y-250*z,u-tt,{c:'#cfd3ff',r:60*z,dur:.8,n:5})}
   for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.12);dot(rand(i*3)*2000-40+30*sin(s.t+i),q*1100-20,3+5*rand(i*5),'#ffffff')}done();g.restore()}},
'van-phong':s=>{
  const mo=s.on('You are',1.1,.2,inOut),qd=s.on('for every bee',1,.3,inOut);
  camera(lerp(960,560,qd),lerp(540,600,qd),lerp(lerp(.96,1,mo),2.35,qd));phong({});
  // quả địa cầu với đàn ong
  const h=max(0,s.hit('for every bee'));glow(560,640,300*qd,'#fff0a0',.6);const vong=(tr)=>{for(let i=0;i<16;i++){const a=i/16*TAU+s.t*1.1,z=sin(a);if((z>0)!==tr)continue;const k=outBack((h+.35-i*.05)/.4);if(k<=0)continue;ongS(560+cos(a)*200*k,640+z*48+14*sin(a*3+i),.36*k*(1+.25*z),cos(a+PI/2)>0?1.4:-1.4,{ph:floor(max(0,s.t)*16+i)%2,k:Object.values(LOAI)[i%7]})}};
  vong(false);quaDia(560,640,110);vong(true);done();
  // cánh cửa: tay đẩy
  if(mo<1){const k=1-mo;at(0,0,0,1);const x0=-40-2000*mo*mo*.15;g.save();g.beginPath();g.rect(-10,-10,2000*max(.02,k),1100);g.clip();const w=1960*k;box(-10,-10,w+20,1100,'#f2764a');at(0,0,0,k,1);box(120,70,1680,1100,'#d95c38',20);box(150,100,1620,430,'#bff3ea',14);clip(()=>g.rect(150,100,1620,430),()=>{for(let i=0;i<7;i++){const q=frac(s.t*.22+rand(i));g.save();fade(.22);ongS(100+q*1750,170+rand(i*3)*300+30*sin(s.t*4+i),.8,1.5,{ph:floor(max(0,s.t)*16+i)%2});g.restore()}});path('M300 100H700L420 530H150V330Z','#ffffff55');path('M900 100H1050L770 530H620Z','#ffffff44');
     if(k>.6){text(880,310,'HUMAN\nRESOURCES',120,{c:'#0f5f66',w:900,lh:1.05,line:1.08})}at(1500,320,.1+.05*sin(s.t*3),.95);hex(0,0,120,'#ffb42a');oval(0,24,34,62,'#5b2620');for(const d of[-1,1])oval(d*52,-14,46,24,'#fff6e0',d*.45);box(-34,14,68,14,'#ffd35c');box(-32,46,64,13,'#ffd35c');done();
     box(150,600,1620,600,'#e36a42',14);dot(1690,680,46,'#ffd35c');dot(1680,668,28,'#fff0b0');done();g.restore();done();
     const dn=smooth(s.t/.9);tayBan(lerp(1500,1360,dn)*k+200*mo-30*bump(s.t,.9,1.3,1.6,2),lerp(1150,800,dn)+500*mo,1.6,-.12,{mo:.8})}
  },
'mo-cua-so':s=>{
  const u=s.hit('opens the window'),mo=u<-.15?0:elastic((u+.15)/.9),so=smooth((u-.1)/.6),R=u>0?shake(14*(1-smooth(u/2.2)),s.t):[0,0];
  camera(960+R[0]+lerp(0,170,seg(s.t,.6,s.at('opens the window'))),540+R[1]-lerp(0,60,seg(s.t,.6,s.at('opens the window'))),lerp(1,1.22,seg(s.t,.6,s.at('opens the window')))-.17*so);
  phong({mo:min(1.1,mo),giua(){}});
  // người mở: con đom đóm bưu tá
  const v=s.on('somebody',.6,.3,outBack);if(v>0&&u<1.1){clip(()=>g.rect(1070,110,590,500),()=>{const y=lerp(760,430,v)+so*260;dom(1365,y,.85,{look:[0,.3],smile:1,open:u>-.2?.6:.1,lh:u>-.3?[-150,-10]:[-60,-10],rh:u>-.3?[150,-10]:[60,-10],hat(){box(-62,-134,124,26,'#f2476a',10);path('M-52-130C-50-184 50-184 52-130Z','#ff6f8a');hex(0,-152,15,'#ffd84d')}})});}
  quaDia(560,640,110);
  // tay gõ nhịp rồi giật lên
  const g1=min(1,max(0,u+.02)*5);const tp=u<0?max(0,sin(s.t*7))*10:0;tayBan(700,900-110*g1,1.1,.2-.25*g1,{mo:g1});tayBan(1130,900-tp-110*g1,1.1,-.2+.25*g1,{f:-1,mo:g1});cocCaPhe(1440,870,1.05,{rot:u>0?.12*sin(u*18)*exp(-u*2):0});
  if(u>-.05){bayThu(150,{t:u,from:0,trai:2.6,dur:1.25,seed:4});g.save();fade(.3*so*(1-smooth((u-1.5)/1)));rays(1365,360,{n:18,r:1800,a:.5,sp:.05});g.restore()}done()},
'don-nghi':s=>{
  bg('#ff7a59','#ffb347','#ffe08a');rays(960,520,{n:20,r:1500,a:.18,sp:.02});
  for(let i=0;i<46;i++){const z=.35+.5*rand(i),q=frac(rand(i*3)+s.t*.16*(1+z));phongBi(rand(i*5)*2100-90,-120+q*1350,z,rand(i)*6+s.t*(rand(i*2)-.5)*2,{lat:s.t*2+i,c:i%2?'#fff1d0':'#ffdca0'})}
  const k=s.on('all say',.9,.5),v=s.on('I quit',.35,.12,outBack);
  [[300,330,-.16],[1620,320,.14],[310,860,.1],[1610,860,-.12]].forEach(([x,y,r],i)=>{const q=outBack(k*2.2-i*.35);if(q<=0)return;giay(lerp(960,x,q),lerp(1400,y,q)+8*sin(s.t*3+i),.62,r+.03*sin(s.t*2+i),{chu:'I QUIT',size:104,dong:4,p:q,nen:'#ff9a4a'})});
  const e=outCubic(s.t/.7);giay(960,lerp(1500,540,e),1.12+.42*v,-.04+.02*sin(s.t*2),{chu:v>0?'I QUIT':'',size:120,dong:5,nen:'#ff9a4a',lem:0});
  // núi thư dâng lên
  for(let i=0;i<54;i++){const q=smooth((s.t-rand(i)*2.4)/.5),x=rand(i*7)*2100-90,y=1130-60*rand(i*3)-90*abs(x/960-1);if(q>0)phongBi(x,lerp(400,y,q*q),.8,rand(i*9)*2-1,{c:i%2?'#fff1d0':'#ffe3b0'})}},
'bon-muoi':s=>{
  const a=s.at('From the spring'),b=s.at('the spring of twenty twenty-six',1),n=seg(s.t,a,b+1.1,x=>clamp(x)),m=s.on('about forty',.6,.2),f=smooth(s.t/1.6);camera(960,lerp(560,540,f),lerp(1.1,1,f));
  // bốn mùa quay một vòng: 0 xuân, 1 hạ, 2 thu, 3 đông, 4 xuân
  const mu=n*4,i0=min(3,floor(mu)),k=smooth((mu-i0-.55)/.45),C=[['#bff0ff','#ffe3f0','#8ddc74','#5bbd63','#ffa6cf'],['#4fc4ff','#d5f7ff','#5ccf62','#2fa65a','#2fae5e'],['#ffb35c','#ffe3a8','#e8b84a','#c98a35','#f2693c'],['#8fa3e0','#e6e4ff','#eef1ff','#cfd6f5','#dfe6ff'],['#bff0ff','#ffe3f0','#8ddc74','#5bbd63','#ffa6cf']],M=q=>mix(C[i0][q],C[i0+1][q],k);
  bg(M(1),M(1),M(0));const sa=lerp(-2.6,-.55,frac(n*4*.999)),sx=960+cos(sa)*1050,sy=760+sin(sa)*640;dot(sx,sy,74,'#fff3b8');glow(sx,sy,320,'#fff3b8',.6);clouds(5,{y0:80,y1:300,sp:.02});
  hills(610,M(2),{amp:50,seed:3});for(let i=0;i<8;i++){const x=i*270+20+60*rand(i),s1=.62+.2*rand(i*3),tr=i0+k;at(x,650+16*rand(i),0,s1);path('M-16 0L-9-170H9L16 0Z','#7a4a5a');const la=M(4);if(!(i0===3&&k<.5)&&!(i0===2&&k>.6)){dot(-58,-200,70,dark(la,.16));dot(60,-190,64,dark(la,.22));dot(0,-250,92,la);dot(-30,-280,46,lite(la,.25))}else{curve(0,-120,-40,-180,-70,-240,'#7a4a5a',11);curve(0,-120,40,-190,60,-260,'#7a4a5a',11);line(0,-150,0,-280,'#7a4a5a',11);dot(-70,-244,16,'#fff');dot(60,-262,16,'#fff')}done()}
  box(-300,700,2600,700,vgrad(690,1080,M(2),M(3)));
  if(i0===2||(i0===1&&k>.5))for(let i=0;i<24;i++){const q=frac(rand(i)+s.t*.3);oval(rand(i*3)*1950+60*sin(s.t*2+i),q*1000,13,7,['#f2693c','#ffc64d'][i%2],s.t*3+i)}
  if(i0===3||(i0===2&&k>.5))for(let i=0;i<50;i++){const q=frac(rand(i)+s.t*.25);dot(rand(i*3)*1950+30*sin(s.t*2+i),q*1080,6,'#fff')}
  const chet=[1,4,5,8];for(let i=0;i<10;i++){const j=floor(i/5),x=j?200+(i%5)*380:290+(i%5)*335,y=j?1020:742,sc=j?.98:.66,ci=chet.indexOf(i),h=s.t-s.at('about forty')+.1-ci*.28,off=ci<0?0:smooth(h/.3);thungOng(x,y,sc,{c:['#ffd35c','#ff9db4','#8fd8ff','#ffb36b','#b9a2ff'][i%5],c2:'#fff1d0',tat:off,rot:ci>=0&&h>0?.09*(i%2?1:-1)*elastic(h/.8):0,sang:off<.5,bay:off<.5?9:0,sd:i*3});if(ci>=0)puff(x,y-250*sc,h,{c:'#ffffff',r:110,dur:1,seed:i})}
  const nam=s.t<a-.1?0:1;if(nam&&m<=0)tag(960,112,n<.9?'SPRING 2025':'SPRING 2026',{p:n<.9?s.on('From the spring',.4):1,size:58,b:n<.9?'#1f9f92':'#f2476a'});
  if(m>0)bigNumber(960,190,'40%','',{p:s.on('forty percent',.45,.2),size:250,c:'#f2476a'});
  // tay gạt chồng thư khỏi khung
  if(s.t<a+.4){const q=inCubic((s.t-.5)/1.6);for(let i=0;i<40;i++){const x=rand(i*7)*2100-90,y=1060-rand(i*3)*620*(1-abs(x/960-1)*.7);phongBi(x+(x<960?-1:1)*1500*q*(.5+rand(i)),y+200*q,1.05,rand(i*9)*2-1+q*2,{c:i%2?'#fff1d0':'#ffe3b0'})}}done()},
'hai-nam':s=>{
  const w=s.t,A=s.at('Each time'),q1=smooth((w-.95)/.7),q2=smooth((w-A+.35)/.6),q3=smooth((w-s.at('more than')+.15)/.8),Z=lerp(lerp(lerp(4.6,1.75,q1),1.6,q2),1,q3);bg('#1a1550','#3a1f78');camera(lerp(lerp(lerp(446,470,q1),1470,q2),960,q3),lerp(lerp(lerp(560,690,q1),700,q2),540,q3),Z,lerp(.03,0,q1)-.03*q2*(1-q3));
  [0,1].forEach(d=>{clip(()=>poly2(d?[[1000,-60],[2000,-60],[2000,1140],[930,1140]]:[[-80,-60],[985,-60],[915,1140],[-80,1140]]),()=>{const x0=d?980:0;box(x0-80,-60,1100,700,d?vgrad(0,600,'#2a1a6e','#8a3f9a'):vgrad(0,600,'#141a5e','#3f5fb0'));for(let i=0;i<30;i++)dot(x0+rand(i+d*50)*980,rand(i*3+d)*380,2+2*rand(i),'#fff');moon(x0+(d?760:180),170,62);
     path(`M${x0-90} 520Q${x0+400} 400 ${x0+1100} 540V1200H${x0-90}Z`,d?'#5a2f86':'#2f4a96');path(`M${x0-90} 640Q${x0+500} 560 ${x0+1100} 660V1200H${x0-90}Z`,d?'#46256f':'#243a80');
     const t0=d?A-.1:.55;for(let i=0;i<20;i++){const j=floor(i/5),x=x0+(d?130:90)+(i%5)*178+(j%2)*30,y=610+j*132,ro=(i*7+d*3)%20,off=ro<11?smooth((w-t0-ro*.1)/.22):0;thungOng(x,y,.42,{c:d?'#ffb36b':'#ffd35c',c2:'#fff1d0',tat:off});if(off<1){glow(x,y-14,120,'#ffc64d',.75*(1-off))}}})});
  line(1000,-60,922,1140,'#ffd35c',12);const p1=clamp((q3-.72)/.28),p2=clamp((q3-.85)/.15);bigNumber(560,250,'55%','2023–24',{p:p1,size:190,c:'#ffffff'});bigNumber(1400,250,'56%','2024–25',{p:p2,size:190,c:'#ffffff'});done()},
});
// cái đầu của con ong non ló ra khỏi ô
function dauOngNon(s){const h=max(0,s.hit('No goodbye')),n=sin(h*3.2);at(0,18);xu(0,40,50,40,'#ffc66b',22,.12);done();for(const d of[-1,1])curve(d*14,-34,d*20,-60,d*34,-62+4*sin(s.t*4+d),'#7a3a1e',6);xu(0,0,47,44,'#5f2c18',20,.05);oval(0,0,45,42,'#8a4a26');oval(0,16,30,22,'#c97a3f');matOng(-19,-4,14,20,{nhin:[n,0],mk:'#8a4a26'});matOng(19,-4,14,20,{nhin:[n,0],mk:'#8a4a26'});line(-32,-34,-12,-38,'#4a1d12',5);line(32,-34,12,-38,'#4a1d12',5);curve(-9,25,0,20,9,25,'#4a1d12',5)}
KZ.enter({'con-nguyen':{type:'zoom',x:1290,y:520,len:.6},'mua-dong':{type:'push',dir:'left',len:.6},'van-phong':{type:'wipe',dir:'left',len:.6},'bon-muoi':{type:'cut'},'hai-nam':{type:'push',dir:'right',len:.5}});

// ==== src/11-neu-nghi.js
// ---------- CHƯƠNG 2: NẾU TẤT CẢ CÙNG NGHỈ ----------
// cây lương thực có mặt ngái ngủ
function matNgu(x,y,s,tinh=0,sd=0){at(x,y,0,s);for(const d of[-1,1]){if(tinh>.1)matOng(d*20,0,9,12*tinh,{nhin:[.6,-.3],mk:'#c98a35',nhay:0});else curve(d*20-10,0,d*20,9,d*20+10,0,'#5b2620',5);oval(d*34,14,8,5,'#ff8a5c88')}curve(-7,18,0,23,7,18,'#5b2620',4.5);done()}
function bongLua(x,y,s,o={}){const {t=T,sd=0,nga=.0,mat=0,c='#ffc64d'}=o,r=nga+.07*sin(t*1.6+sd);const h=430*s,X=x+sin(r)*h,Y=y-cos(r)*h;curve(x,y,x+sin(r)*h*.15,y-h*.6,X,Y,'#d9982e',13*s);at(lerp(x,X,.5),lerp(y,Y,.5),-.9+r,s);path('M0 0C10-60 70-120 160-130C120-70 60-20 0 0Z','#e8b84a');done();at(X,Y,r*2.2,s);for(let i=0;i<7;i++)for(const d of[-1,1]){line(d*16,-i*38,d*46,-i*38-96,alpha('#fff0a0',.8),3.5);oval(d*(26-i*1.4),-i*38,17,31-i,i%2?c:lite(c,.22),d*.42)}oval(0,-268,15,30,lite(c,.3));if(mat){for(let i=0;i<5;i++)for(const d of[-1,1])oval(d*(50-i*2),-10-i*44,24,40,i%2?dark(c,.08):lite(c,.16),d*.5);oval(0,-104,50,58,lite(c,.12));oval(-10,-126,28,22,lite(c,.45));matNgu(0,-104,.95,mat>1?1:0)}done()}
function cayLuaGao(x,y,s,o={}){const {t=T,sd=0}=o,r=.16+.05*sin(t*1.5+sd);for(let i=0;i<5;i++){at(x,y,-.5+i*.24+.03*sin(t*1.5+i),s);path('M-8 0C-22-180-10-300 6-390C16-300 22-160 8 0Z',i%2?'#6fc24a':'#8fdb5c');done()}
  at(x,y,r*.3,s);curve(0,0,0,-300,90,-380,'#9ed65c',12);for(let j=0;j<11;j++){const q=j/10,px=lerp(10,190,q),py=-340-60*sin(q*PI*.9)+q*150;for(const d of[-1,1])oval(px+d*12,py+10,11,22,j%2?'#ffe08a':'#f2c95c',.5+q)}oval(40,-370,64,58,'#ffe08a');oval(28,-390,34,22,'#fff3c0');matNgu(40,-366,1);done()}
function cayNgo(x,y,s,o={}){const {t=T}=o,r=.03*sin(t*1.4);at(x,y,r,s);path('M-14 0L-9-560H9L14 0Z','#4fa84a');for(const[h,d,L]of[[-120,1,230],[-210,-1,250],[-330,1,210],[-420,-1,180]]){path(`M0 ${h}C${d*60} ${h-120} ${d*L*.8} ${h-120} ${d*L} ${h-10}C${d*L*.7} ${h-60} ${d*60} ${h-30} 0 ${h+30}Z`,d>0?'#5fc255':'#48a84c')}for(let i=0;i<7;i++)line(0,-555,(i-3)*26,-660+abs(i-3)*18,'#e8c45a',9);
  at(44,-236,.22);path('M-56 60C-74-40-50-170 0-180C50-170 74-40 56 60Z','#ffd23d');for(let j=0;j<8;j++)for(let i=0;i<4;i++)oval(-36+i*24,-140+j*25,11,11,(i+j)%2?'#ffe07a':'#ffc52e');path('M-60 90C-86 10-80-60-52-86C-44-20-20 40 0 90Z','#7bd15c');path('M60 90C86 10 80-60 52-86C44-20 20 40 0 90Z','#5cb84e');oval(0,-60,50,46,'#ffd95c');matNgu(0,-60,1);done();done()}
function cayNgoTrai(x,y,s){at(x,y,.3,s);path('M-56 60C-74-40-50-170 0-180C50-170 74-40 56 60Z','#ffd23d');for(let j=0;j<8;j++)for(let i=0;i<4;i++)oval(-36+i*24,-140+j*25,11,11,(i+j)%2?'#ffe07a':'#ffb52e');path('M-60 90C-86 10-80-60-52-86C-44-20-20 40 0 90Z','#7bd15c');path('M60 90C86 10 80-60 52-86C44-20 20 40 0 90Z','#5cb84e');done()}
// khung hình dĩa cơm chia bốn ngăn
function ngan(i,n=0){return[[600,310],[1320,310],[600,770],[1320,770]][i]}
KZ.film({
'neu-nghi':s=>{
  const v=s.on('every single',.5,.25),di=max(0,s.t-s.at('every single')-.35),d2=di*di;camera(lerp(940,1000,s.p),540,1.03);
  bg('#c9f5d0','#ffe9f2','#8fd8f0');glow(1500,140,520,'#fff6c8',.8);clouds(4,{y0:60,y1:260});hills(640,'#9be08a',{seed:5});hills(730,'#6fce78',{seed:8,amp:40});
  for(let i=0;i<7;i++)tree(i*320+30,760+20*(i%2),.95,{c:i%2?'#ff9cc4':'#ffb9d6',seed:i,tr:'#7a4a5a'});box(-300,750,2600,600,vgrad(750,1080,'#59c26c','#2f9a5f'));
  // đàn ong phía sau bỏ đi
  for(let i=0;i<34;i++){const t0=.5+rand(i)*.9,q=max(0,di-t0*.5+.2),x=rand(i*3)*1900+60*sin(s.t*2+i),y=200+rand(i*7)*560+30*cos(s.t*3+i),z=.32+.3*rand(i*2);if(y-q*q*900<-200)continue;ongS(x+q*q*500,y-q*q*900,z,q>0?.5:sin(i+s.t)*2,{ph:floor(max(0,s.t)*17+i)%2})}
  luongHoa(1100,17,1.15,{sd:21,h:170,heo:.75*smooth((di-.7)/1.4)});
  const fx=1190;const[hx,hy]=hoa(fx,1180,2.5,0,{h:250,sd:2,mau:'#ffffff',heo:.55*smooth((di-.6)/1.2),nghieng:.05});
  // con ong lớn tháo thẻ
  const bx=lerp(820,760,v)-d2*260,by=470-d2*520-20*bump(s.t,.3,.8,1.2,1.7);ong(bx,by,2.45,{bay:1,phan:di>0?0:1,nhin:v>.5?[.6,.7]:[.7,.2],mi:v>.5?.35:.05,may:v>.5?-.5:0,cuoi:v>.5?-.4:.5,dir:di>.35?-1:1,taTay:v>0&&di<.3?[74,110]:null});
  // thẻ nhân viên rơi
  const tx=bx+185,ty=by+282;if(v>0){const f=di>0?min(1,(di)/.55):0,X=tx+(di>0?60*f:0),Y=di>0?lerp(752,1000,f*f):ty,r=di>0?.8*f+ .25*(f<1?sin(di*12):0):.1*sin(s.t*5);at(di>0?1020+60*f:X,Y,r,1.35*outBack(v));if(di<=0)path('M-20-52C-14-110 14-110 20-52','none');curve(-22,-50,-60,-130,0,-150,'#f2476a',8);curve(22,-50,60,-130,0,-150,'#d93a5c',8);box(-62,-50,124,156,'#fff6e0',14);box(-62,-50,124,34,'#f2476a',10);hex(0,24,34,'#ffb42a');oval(0,32,10,18,'#5b2620');for(const d of[-1,1])oval(d*15,19,14,8,'#fff6e0',d*.4);box(-40,72,80,9,'#e6c48e',4);box(-26,88,52,8,'#e6c48e',4);done()}
  if(di>0&&di<.5)for(const d of[0,1]){xu(tx-200+d*40,by+240+di*di*1800,26,30,'#ff8b2b',12,.1)}
  leafy(60,1130,.9,.5,{a:'#1f7a55',b:'#39a866'});leafy(1890,1130,.8,-.5,{a:'#1f7a55',b:'#39a866'});done()},
'lua-gio':s=>{
  const g1=s.on('the wind',.6,.3)*(1-.75*s.on('take care',.6,.2)),kk=smooth((s.t-.3)/2.4),kr=smooth((s.t-s.at('the wind')+.8)/.8),kt=smooth((s.t-s.at('take care')+.5)/.8);camera(lerp(lerp(lerp(560,1420,kk),960,kr),900,kt),lerp(lerp(520,540,kr),545,kt),lerp(lerp(1.42,1.02,kr),1.62,kt),-.05*g1);bg('#ffc46b','#ffe9b0','#6fd0e8');dot(1560,210,95,'#fff6d0');glow(1560,210,420,'#fff0b0',.7);clouds(4,{sp:.03+.02*g1,y0:70,y1:260});
  hills(560,'#f0b04a',{seed:4,amp:40});for(let j=0;j<5;j++){const y=600+j*70;g.beginPath();g.moveTo(-200,1300);for(let x=-200;x<=2200;x+=40)g.lineTo(x,y+12*sin(x*.012-s.t*2.6+j)+6*sin(x*.03-s.t*4+j));g.lineTo(2200,1300);g.closePath();fill(['#f7bd4e','#eda93a','#f5b845','#e39c30','#efae3e'][j])}
  for(let j=0;j<3;j++)for(let i=0;i<26;i++)bongLua(i*82-60+j*30,770+j*90,.34+.08*j,{sd:i*.5+j,nga:.1+.12*sin(s.t*2.4-i*.35)});
  // gió mang phấn
  for(let i=0;i<16;i++){const q=frac(s.t*.42+rand(i));const y=170+rand(i*3)*560;if(i>5&&g1<.3)continue;g.save();fade((.3+.5*g1)*sin(q*PI));g.beginPath();g.moveTo(-300+q*2300,y);g.bezierCurveTo(-100+q*2300,y-60,60+q*2300,y+50,260+q*2300,y-10);pen('#ffffff',9);g.restore()}
  for(let i=0;i<70;i++){const q=frac(s.t*(.18+.12*rand(i))+rand(i*2));g.save();fade(.2+.8*g1);dot(-60+q*2100,260+rand(i*5)*420+50*sin(q*9+i),5+5*rand(i),'#fff3a8');g.restore()}
  bongLua(390,1290,1.9,{mat:1,nga:.06+.12*g1*sin(s.t*2),sd:1});cayLuaGao(900,1330,2.15,{});cayNgo(1530,1330,1.62,{});for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3),x=[430,1010,1690][i],y=[430,480,840][i];text(x+130+60*q,y-90-130*q,'z',50+50*q,{c:'#ffffff',w:900,qa:false})}
  // con ong cuối cùng xách va li đi ngang, chẳng ai mở mắt
  const q=s.t/3.4;if(q<1.15){const bx=lerp(-160,2150,q),by=330-130*sin(q*PI)+30*sin(s.t*3);ong(bx,by,1.05,{bay:1,mi:.3,cuoi:-.3,may:.6,taTay:[70,96]});at(bx+74,by+100+7*sin(s.t*5),.1*sin(s.t*5));box(-46,0,92,64,'#8a3f33',10);box(-46,20,92,10,'#ffd35c');g.beginPath();g.arc(0,2,18,PI,TAU);pen('#5b2620',7);done()}
  const tl=s.on('take care',.5,.2);if(tl>0){for(let i=0;i<26;i++){const q=frac(s.t*.55+rand(i)),a=rand(i*3)*TAU;g.save();fade(tl*sin(q*PI));dot(905+cos(a+q*2)*(150-60*q),330+q*330,5+6*rand(i*5),'#fff0a0');g.restore()}for(let i=0;i<4;i++){const q=frac(s.t*.5+i/4);at(905+(i-1.5)*120+20*sin(q*7),470-190*q,.2*sin(q*8+i),.9*sin(q*PI));path('M0 26C-44-8-30-40 0-18C30-40 44-8 0 26Z','#ff5c7a');done()}}
  luongHoa(1130,0,1);done()},
'khay-com':s=>{
  const k=s.on('three out of four',.5,.2),b=s.on('and bees',.6,.2);camera(960,lerp(560,540,s.p),lerp(1.12,1,outCubic(s.t/2)),lerp(-.05,.02,s.p));
  g.drawImage(layer('khan',2300,1500,()=>{box(0,0,2300,1500,'#ff8fa3');for(let i=0;i<13;i++){g.save();fade(.35);box(i*180,0,90,1500,'#ffffff');box(0,i*180,2300,90,'#ffffff');g.restore()}}),-190,-210);
  softShadow(960,600,900,520,.35);box(200,60,1520,960,'#1fa79b',90);box(200,60,1520,930,'#35c4b4',90);
  const MON=['#ffe7b3','#ffd0dc','#d9f2b0','#ffd9a8'];for(let i=0;i<4;i++){const[x,y]=ngan(i),L=i?outBack((s.t-s.at('three out of four')+.2-(i-1)*.22)/.5):0;
    box(x-330,y-205,660,410,'#178a82',50);if(L>0){g.save();fade(.35);box(x-318,y-190,636,390,'#0c5a60',46);g.restore()}
    at(x,y-46*L+6*L*sin(s.t*5+i),.025*L*sin(s.t*3+i),1+.05*L);box(-318,-195,636,390,MON[i],46);box(-318,-195,636,14,'#ffffff66',8);
    if(i===0){QUA.banh(-110,-30,1.15,-.12);QUA.com(150,30,1.15);QUA.banh(-130,110,.8,.1)}
    if(i===1){QUA.tao(-190,-40,1.9);QUA.tao(-50,70,1.7,'#ff7a4d');QUA.viet(110,-50,1.6);QUA.viet(210,80,1.3);for(let q=0;q<3;q++){dot(60+q*36,120-(q%2)*34,26,'#d42a55');dot(52+q*36,112-(q%2)*34,8,'#ff9fb3')}}
    if(i===2){QUA.bi(-150,20,2);QUA.ca(60,-60,1.5);QUA.ca(150,60,1.7);at(230,-70,.6);path('M-26-90C-34 0-30 90 0 110C30 90 34 0 26-90Z','#3fae5a');path('M-10-86C-14 0-10 70 2 100','#8fe08a',7);done()}
    if(i===3){for(let q=0;q<9;q++)QUA.hanhNhan(-220+q%5*62,-90+floor(q/5)*90+20*(q%2),.95,q*.9);at(170,40);cocCaPhe(0,0,1.15);done()}done();
    if(i&&L>.5)for(const[dx,dy,r]of[[-290,-170,-.7],[290,-170,.7],[-290,170,-.5],[290,170,.5]])ongS(x+dx,y+dy-46*L+6*sin(s.t*5+i),.8,r+.06*sin(s.t*20),{ph:floor(max(0,s.t)*18+dx)%2})}
  // đội chủ lực: ong đông, bướm và ruồi vài con
  for(let i=0;i<26;i++){const q=clamp((s.t-s.at('and bees')+.3-rand(i)*.9)/.8);if(q<=0)continue;const side=i%2?1:-1,x=960+side*(1100-outCubic(q)*(170+(i>>1)%2*130+rand(i*3)*50)),y=60+((i>>1)+.3*rand(i))*78;ongS(x,y+10*sin(s.t*3+i),.75+.3*rand(i),side>0?-1.4:1.4,{ph:floor(max(0,s.t)*17+i)%2,k:[LOAI.mat,LOAI.nghe,LOAI.dat,LOAI.xanh][i%4]})}
  if(k>0)at(960,540,-.04,outBack(k)),box(-150,-86,300,172,'#ffffff',30),text(0,4,'3 / 4',120,{c:'#f2476a',w:900,qa:k>.4}),done();done()},
'cho-nhat':s=>{
  const ten=['Apples','almonds','blueberries','pumpkins'],t1=s.on('Fewer',.6,.2);camera(960,540,lerp(1.05,1,s.p));bg('#ffcf9a','#ffe6bd');
  const het=ten.map(n=>smooth((s.hit(n)-.25)/.6)),X=het.reduce((a,b)=>a+b)/4;
  for(let i=0;i<4;i++){const x=i*560-120;box(x,150,470,560,mix(['#ff8fa8','#7ad3c8','#ffc64d','#9f8cff'][i],'#b9aeb8',X*.85));for(let j=0;j<6;j++)path(`M${x-20+j*85} 150h85v60a42 42 0 0 1-85 0Z`,mix(j%2?'#fff6e0':['#e8466f','#1b9a8f','#e0762a','#6b4fd0'][i],'#a89fb0',X*.8));for(let q=0;q<9;q++)dot(x+50+q*46,430+20*(q%2),24,mix(['#5fd37a','#ff6a5c','#ffd23d','#ff9d5c'][(q+i)%4],'#8f8796',X))}
  box(-300,700,2600,600,mix('#e0a56a','#a99aa5',X*.7));for(let i=0;i<9;i++)box(i*260-100,760+(i%3)*90,170,8,alpha('#8a4a2a',.25),4);
  // khách
  folk(1,1700,1010,1.75,{dir:-1,look:[.5,.2],smile:lerp(.7,-.7,X),mood:X>.4?1:0,lh:[-40,-30],rh:[70,-50],hold(){path('M-60-6H70L50 54H-40Z','#c9803f');for(let i=0;i<3;i++)line(-48+i*4,10+i*14,58-i*4,10+i*14,'#8a4a22',4);curve(-54,-6,5,-90,64,-6,'#8a4a22',8);if(X<.3)QUA.tao(-14,-16,.45)}});
  // bao ngũ cốc: thứ duy nhất còn lại
  box(130,520,1310,18,'#a8602f');[['#e8c98a',QUA.banh,.5],['#f6e6c4',QUA.com,.55],['#ffd97a',null]].forEach(([c,q,k],i)=>{const x=330+i*440;path(`M${x-120} 520C${x-140} 430 ${x-112} 372 ${x-86} 356H${x+86}C${x+112} 372 ${x+140} 430 ${x+120} 520Z`,c);path(`M${x+40} 356H${x+86}C${x+112} 372 ${x+140} 430 ${x+120} 520H${x+60}Z`,dark(c,.15));oval(x,356,92,22,dark(c,.25));for(let j=0;j<12;j++)oval(x-74+j*13.5,350-10*sin(j/11*PI),10,8,lite(c,.35),j);if(q)q(x,455,k);else cayNgoTrai(x,458,.42)});
  // sạp chính
  box(120,150,26,760,'#8a4a2a');box(1424,150,26,760,'#8a4a2a');for(let i=0;i<4;i++){const x=175+i*315,y=560,n=[QUA.tao,QUA.hanhNhan,QUA.viet,QUA.bi][i],h=s.hit(ten[i]);
    path(`M${x-10} ${y+20}H${x+290}L${x+306} ${y+300}H${x-26}Z`,'#a8602f');path(`M${x+6} ${y+34}H${x+274}L${x+286} ${y+270}H${x-6}Z`,'#5b2a1c');
    for(let r=0;r<3;r++)for(let c=0;c<(i===3?2:3);c++){const id=r*3+c,q=clamp((h-.05-id*.07)/.7),bx=x+(i===3?78+c*124:56+c*84)+(r%2)*10,by=y+78+r*74;if(q>=1)continue;const giat=h>-.1&&h<.1?-14:0;at(bx+(rand(id+i)-.5)*300*q,by+giat-520*q+700*q*q*.4,q*5*(rand(id)-.5),1-q*.5);fade(1-q*q);n(0,0,i===3?1.05:i===1?1.15:i===2?.95:.95);done()}
    if(h>0&&h<.9)burst(x+140,y+120,h,{n:16,r:200,c:['#fff6e0','#ffd35c']});
    path(`M${x-26} ${y+300}H${x+306}V${y+350}H${x-26}Z`,'#7a3a1e');
    // bảng giá
    const gia=h>.5?1:0;at(x+140,y+330+(-10)*t1,.03*sin(s.t*3+i));box(-92,-44,184,104,'#fff6e0',14);const n$=1+(t1>0?2:0);for(let q=0;q<n$;q++){const kk=q?outBack(t1*1.4-q*.2):1;at((q-(n$-1)/2)*50,8,0,max(.01,kk));dot(0,0,23,'#ffc52e');dot(0,0,16,'#ffe07a');box(-3,-10,6,20,'#c9862a',2);done()}done()}
  for(let j=0;j<12;j++)path(`M${90+j*116} 96h116v74a58 58 0 0 1-116 0Z`,mix(j%2?'#fff6e0':'#f2476a','#b0a4b4',X*.55));box(78,60,1410,46,mix('#d93a5c','#8f8398',X*.55),8);
  if(X>.2)phuSang('#8f86a8',.16*X);vignette(.25);done()},
'hoa-dai':s=>{
  const a=.5,buoc=max(.3,(s.d-3.2)/9);camera(lerp(930,980,s.p),540,1.04);bg('#ff9fb8','#8f7bff','#2a2f8f');stars({n:50,a:.7*(1-s.p)});glow(960,760,900,'#ffd0a0',.8);dot(960,720,150,'#fff0c0');
  hills(700,'#7a5bd0',{seed:6,amp:70});hills(790,'#5b49b8',{seed:2,amp:50});box(-300,860,2600,500,'#33307f');luongHoa(960,30,.5,{sd:40,h:150});
  const L=[0,1,2,3,5,4,1,0,2,5],M=['#ffffff','#ff5c7a','#b79bff','#ff9fd0','#5fb0ff','#ffe04a','#ff9a5c','#fff0f6','#8fe0ff','#ff7ab8'];
  for(let i=0;i<10;i++){const x=70+i*188,tt=a+i*buoc,h=s.t-tt,het=i<9?smooth((h-.35)/.7):0,H1=230+70*rand(i*4);const[X,Y]=hoa(x,1120,1.75,L[i],{h:H1,sd:i,mau:M[i],nghieng:i===9?.22*sin(s.t*2.2):0});
    if(i<9){if(h>0)glow(X,Y,190,'#fff0a0',.7*bump(h,0,.3,.9,1.6)+.2*smooth(h));
      // khách ghé: phần lớn là ong, có bướm và chim hút mật
      const q=clamp((h+1)/1),r=clamp((h-1.5-(i%3)*.6)/1.2);if(q>0&&r<1){const px=lerp(X+(i%2?500:-500),X,outCubic(q))+r*r*700*(i%2?-1:1),py=lerp(Y-420,Y-64,outCubic(q))-r*r*600;if(i===3||i===7){at(px,py,0,.9);const f=abs(sin(s.t*14));for(const d of[-1,1]){at(0,0,0,d*(.35+.65*f),1);path('M0 0C30-70 100-80 96-30C92 0 40 14 0 0Z','#ffb42a');path('M0 0C40 10 80 30 62 64C44 84 10 50 0 0Z','#ff7a4d');dot(62,-34,10,'#fff6e0');done()}oval(0,4,7,30,'#3d1a22');done()}else ong(px,py,.62,{k:[LOAI.mat,LOAI.nghe,LOAI.dat,LOAI.xanh][i%4],bay:1,dir:i%2?-1:1,phan:r>0?1:0,sd:i})}
      if(h>.3)for(let j=0;j<9;j++){const w=(h-.3-j*.06)/3;if(w<=0||w>1)continue;const sx=X+(rand(i*9+j)-.5)*300*w+40*sin(w*6+j),sy=Y-w*620;g.save();fade(1-w*w);line(sx,sy,sx,sy+18,'#fff6e0',3);for(let c=0;c<5;c++)line(sx,sy,sx+cos(PI+c*PI/4)*14,sy+sin(PI+c*PI/4)*14,'#ffffff',2.5);oval(sx,sy+20,4,7,'#ffcf7d');g.restore()}}
    else{for(let j=0;j<4;j++){const q=frac(s.t*.5+j/4);g.save();fade(.6*sin(q*PI));curve(X-200+q*260,Y-70+j*46,X-100+q*260,Y-100+j*46,X+q*260,Y-70+j*46,'#ffffff',6);g.restore()}}}
  done()},
'ly-ca-phe':s=>{
  const r1=s.on('coffee',.6,.5),be=s.on('Bees help',.5,.2,outBack),dat=s.on('down',.9,.5,inOut),mo=s.on('open',.7,.2,inOut);
  const cx=lerp(1330,880,r1)+lerp(0,470,dat),cy=lerp(660,470,r1)+lerp(0,190,dat);camera(960,lerp(540,520,mo),1.02+.04*s.p);
  nenBan();
  // đồ trên bàn
  for(let i=0;i<9;i++)phongBi(120+(i%3)*90,170+i*96,1,rand(i)*1.4-.7,{c:i%2?'#fff1d0':'#ffe3b0'});at(1740,180,.1);box(-150,-90,300,190,'#3b1f3f',20);box(-130,-72,260,140,'#f2476a',12);done();conDau(1720,520,1,'#1f9f92',{rot:.1});
  // thư đầu tiên trượt vào
  const e=s.on('and open',.6,.4);if(e>0&&mo<1){at(960,lerp(1500,640,e),0,1);phongBi(0,0,2.6*(1+.2*mo),-.03);done()}
  // tách, hơi nước nở thành cành cà phê
  const anh=()=>{if(be>0&&dat<1){const k=be*(1-dat);oval(-10,-40,20*k,8*k,'#ffd98a')}};
  at(cx,cy,0,1.9);softShadow(0,70+130*r1*(1-dat),130,34,.3-.1*r1*(1-dat));path('M84-30C140-40 150 40 72 46','#1fb0a0',22);path('M-90-40C-90 50-60 92 0 92C60 92 90 50 90-40Z','#1fb0a0');path('M30-40C34 40 24 80 0 92C60 92 90 50 90-40Z','#168d86');oval(0,-40,90,26,'#6fe0cf');oval(0,-38,76,19,'#5a2a1c');oval(-14,-42,40,8,'#8a4a2a');hex(-30,30,24,'#ffd35c');oval(-30,34,6,11,'#5b2620');done();
  for(let i=0;i<4;i++){const k=frac(s.t*.3+i/4);g.save();fade(.5*sin(k*PI));curve(cx+(i-1.5)*44,cy-110-k*150,cx+(i-1.5)*44+44*sin(s.t*2+i),cy-170-k*150,cx+(i-1.5)*44,cy-230-k*150,'#ffffff',15);g.restore()}
  if(be>0&&dat<.9){at(cx,cy-190,0,be*(1-dat));for(const d of[-1,1])curve(0,20,d*160,-40,d*280,-120,'#8a5a3a',12);for(let i=0;i<8;i++){const d=i%2?1:-1,q=.3+floor(i/2)*.2;at(d*280*q,-120*q*.9,d*(.7+.2*sin(s.t+i)));path('M0 0C-40-40-34-110 0-140C34-110 40-40 0 0Z',i%3?'#2f9a58':'#46bf6a');done()}for(let i=0;i<7;i++){at(-210+i*70,-96+22*abs(i-3)-i%2*30,s.t*.1,.72);for(let q=0;q<5;q++){at(0,0,q*1.257);path('M0 0C-16-20-14-54 0-66C14-54 16-20 0 0Z','#ffffff');done()}dot(0,0,9,'#ffe07a');done()}for(let i=0;i<4;i++)dot(-120+i*80,-20+(i%2)*14,17,'#e8344a');ong(40+30*sin(s.t*2),-190,.8,{bay:1,phan:1,nhin:[-.2,.9]});done()}
  // tay phải cầm quai, tay trái giữ thư
  const hx=cx+lerp(260,225,r1),hy=cy+lerp(420,40,r1)+500*smooth((s.t-s.at('and open')+.1)/.5);tayBan(hx,hy,1.55,-.28,{f:-1,co:.75*r1});
  if(e>0){if(mo>0){giay(960,lerp(760,520,mo),lerp(.6,1.45,mo),-.02,{dong:7,p:mo});glow(960,520,900*mo,'#fff3b0',.35*mo)}tayBan(lerp(300,470,mo),lerp(1500,860,e),1.5,.25,{co:.4});tayBan(lerp(1620,1450,mo),lerp(1500,860,e),1.5,-.25,{f:-1,co:.4})}done()},
});
KZ.enter({'neu-nghi':{type:'iris',x:960,y:560,len:.6},'lua-gio':{type:'wipe',dir:'left',len:.6},'khay-com':{type:'push',dir:'up',len:.55},'cho-nhat':{type:'zoom',x:1320,y:310,len:.6},'hoa-dai':{type:'wipe',dir:'down',len:.55}});

// ==== src/20-ve.js
// ---------- CHƯƠNG 3: ĐƠN THỨ NHẤT, KẺ Ở TRÊN LƯNG ----------
LOAI.a={nguc:'#a8632f',nguc2:'#e0a565',dau:'#3a2430',dau2:'#7a4a3a',bung:'#e8b04a',vien:'#ffe9b0',chan:'#2a1624',canh:'#f2ffe9',may:'#ff8fb3',khoang:[[.14,.28,'#33202e'],[.4,.52,'#33202e'],[.64,.75,'#33202e'],[.88,1.2,'#33202e']],beo:.94};
function viRut(x,y,r,c='#8a4fd6'){at(x,y,T*.8+x);for(let i=0;i<9;i++){const a=i/9*TAU;line(cos(a)*r*.8,sin(a)*r*.8,cos(a)*r*1.35,sin(a)*r*1.35,c,r*.16);dot(cos(a)*r*1.4,sin(a)*r*1.4,r*.15,lite(c,.3))}dot(0,0,r,dark(c,.2));dot(-r*.1,-r*.1,r*.86,c);dot(-r*.3,-r*.35,r*.24,lite(c,.5));done()}
// đệm lông ong cực gần
function longGan(y,c,o={}){const {n=60,h=220,sd=1,amp=.12}=o;for(let i=0;i<n;i++){const x=(i+rand(sd+i))*(W+300)/n-150,L=h*(.6+.7*rand(sd+i*3)),b=(amp+.05*sin(T*1.6+i*.4))*L+40*(rand(sd+i*5)-.5);g.beginPath();g.moveTo(x-22,y+60);g.quadraticCurveTo(x-6+b*.3,y-L*.5,x+b,y-L);g.quadraticCurveTo(x+20+b*.3,y-L*.4,x+24,y+60);g.closePath();fill(i%3===0?lite(c,.2):i%3===1?c:dark(c,.12))}}
function moO(x,y,R,p,C){const h=hexP(x,y+R*.03,R*.8);clip(()=>poly2(h),()=>{if(C)C()})}
function napSap(x,y,R,k,pal=TONG.tre){if(k<=0)return;at(x,y+R*.03,0,k);const h=hexP(0,0,R*.82);poly(h,pal.nap);oval(-R*.08,-R*.1,R*.6,R*.54,pal.nap2);for(let i=0;i<7;i++)dot((rand(i)-.5)*R,(rand(i*3)-.5)*R*.9,R*.035,pal.bong);poly(h,alpha('#ffe9c8',.8),R*.05);done()}
KZ.film({
'thu-1':s=>{
  const bay=s.t-s.at('no longer fly')+.1,nh=clamp(bay/1),vay=s.on('somebody',.6,.35,outBack),zo=s.on('Also',1,.2,inOut);camera(lerp(960,900,zo),lerp(540,560,zo),lerp(1.02,1.5,zo));
  bg('#ffcf7d','#ff8f8a','#b0509a');dot(1500,420,150,'#ffe9b0');glow(1500,420,560,'#ffd98a',.7);hills(620,'#c9608f',{seed:3});hills(720,'#8f4a92',{seed:6,amp:50});
  for(let i=0;i<9;i++){const x=i*240-60;hoa(x,1010,1.9,[3,0,3,2,3,1,3,5,3][i],{h:300+110*rand(i*3),sd:i,mau:['#ff9fc8','#fff0f6','#ffb3d6','#c79bff','#ff8fb8','#ff6a7a','#ffc0dc','#8fb0ff','#ff9fc8'][i]})}
  box(-300,850,2600,500,vgrad(850,1080,'#5b3a86','#3a2464'));for(let i=0;i<7;i++){at(i*330+40,880+30*(i%2),.1*sin(i),1.1);for(const a of[-1.3,0,1.3]){at(0,0,a);path('M0 0C-60-30-70-90-34-104C-14-112 0-96 0-86C0-96 14-112 34-104C70-90 60-30 0 0Z',i%2?'#4f8f7a':'#3f7f74');path('M-30-70Q0-46 30-70',alpha('#c9ffd8',.5),7);done()}done()}
  const di=min(1,s.t/max(.5,s.at('no longer fly')-.2))*230,nhay=bay>0&&bay<1?-150*sin(nh*PI)*(nh<.5?1:.9):0,rot=bay>0&&bay<1.3?.24*sin(nh*TAU):0;
  if(bay>.95)puff(870,925,bay-.95,{c:'#e6c4ff',r:170,dur:1,rise:30});
  ong(630+di,775+nhay+(bay>1?12:0),2.2,{nhau:1,di:bay<0?di/2.2:0,mi:vay>0?.2:.45,may:.9,cuoi:-.55,cup:.85,nhin:vay>.3?[-1,-.7]:[.3,.3],rot,phan:0,dauR:vay*-.12,ha:vay>0?.4:0,tren(){if(vay>0)conVe(4,-52-24*vay,.36*vay,{vay:1,t:s.t,mi:.12,ha:.5,rot:-.1,nhin:[.7,.2]})}});
  luongHoa(1160,16,1.25,{sd:60,h:90,loais:[0,3,5]});leafy(40,1150,1,.5,{a:'#33205c',b:'#5b3a86'});leafy(1900,1160,1,-.5,{a:'#33205c',b:'#5b3a86'});done()},
'con-ve':s=>{
  const b=s.on('On your body',.7,.35,inOut),dg=s.on('head of a pin',.7,.5),ten=s.on('Varroa',.4,.1);
  if(b<1){camera(960,540,lerp(1.18,1.02,outCubic(s.t/2)));bg('#e8762a','#ffb347','#ffe0a0');rays(960,300,{n:16,r:1600,a:.16});longGan(620,'#c96a22',{h:330,sd:9,n:84});box(-200,664,2400,600,'#c96a22');longGan(800,'#e08a2c',{h:300,sd:5,n:84});box(-200,844,2400,500,vgrad(830,1080,'#e08a2c','#ffb14a'));
   const m2=smooth((s.t-2.5)/1.1),dc=(s.t<1.2||(m2>0&&m2<1))?1:0,px=lerp(lerp(1500,1130,outCubic(s.t/1.2)),720,m2),py=650-16*abs(sin(s.t*11))*dc;conVe(px,py,2.75,{di:s.t*70*(dc?1:.1),rot:.05*sin(s.t*11)*dc,t:s.t,mi:s.t<1?.5:.12+.25*bump(s.t,2.2,2.4,2.7,3),ha:.4*bump(s.t,1.2,1.5,2.4,2.8),nhin:dg>.3?[1,.1]:[.1,.2]});
   if(dg>0){const X=1330,Y=lerp(-500,560,dg);at(X,Y);line(0,0,230,-1100,'#8fa0b8',34);line(8,0,238,-1100,'#dfe8f4',9);dot(0,0,250,'#8194b0');dot(-10,-10,236,'#b9c8dc');dot(-60,-70,130,'#dfe9f6');dot(-96,-104,42,'#ffffff');done()}
   longGan(1050,'#ffb14a',{h:330,sd:2,n:40});longGan(1160,'#ffd07d',{h:240,sd:3,n:34,amp:.2});
   const an=1-smooth((s.t-s.at('On your body')+.75)/.35);if(ten>0&&an>.05)tag(620,170,'VARROA',{p:ten*an,size:84,b:'#7d1f25',pad:40});done()}
  if(b>0){clip(()=>{const e=b*1.35;poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]])},()=>{const u=s.hit('On your body'),d=s.on('dinner plate',.6,.35,outBack);const zo=smooth((u-.55)/.9),va=bump(frac(s.t*.62),.18,.4,.55,.78);camera(lerp(711,960,zo),lerp(850,540,zo),lerp(1.75,1.04,zo),lerp(-.06,0,zo));bg('#1b8f93','#4fc4b0');for(let i=0;i<8;i++)for(let j=0;j<5;j++){g.save();fade(.12);box(i*280-60,j*260-60,250,230,'#ffffff',10);g.restore()}
    box(1310,-20,470,560,'#ffdf9e',20);box(1335,0,420,515,'#bff3ea',10);path('M1400 515L1560 0H1650L1490 515Z','#ffffff66');box(-300,900,2600,400,'#0f6a72');
    // người nhìn từ sau lưng
    at(700,1130,.02*sin(s.t*7)*(u>.4?1:0),1.12);path('M-330 60C-350-260-260-420-90-450H90C260-420 350-260 330 60Z','#f2557c');path('M120-448C260-420 350-260 330 60H190C230-200 210-360 120-448Z','#d13f66');path('M-90-452Q0-380 90-452L70-500H-70Z','#c98a5e');const lac=16*sin(s.t*3.2);at(lac,0);oval(0,-620,150,170,'#2a1746');oval(-40,-690,70,50,'#46306a',-.4);dot(0,-800,70,'#2a1746');oval(-150,-600,26,40,'#c98a5e');oval(150,-600,26,40,'#b5764c');done();
      {const hx=lerp(-330,-150,va),hy=lerp(-560,-372,va),h2=bump(frac(s.t*.62+.5),.18,.4,.55,.78),kx=lerp(330,205,h2),ky=lerp(60,-120,h2);limb(-262,-372,hx,hy,190,190,1,'#f2557c',92);at(hx,hy,lerp(-.5,2.0,va));dot(0,0,48,'#c98a5e');for(let i=0;i<4;i++)box(-42+i*22,-88+6*abs(i-1.5),19,70,'#c98a5e',10);done();limb(296,-300,kx,ky,230,230,-1,'#d13f66',92);at(kx,ky,lerp(.6,-1.2,h2));dot(0,0,48,'#b5764c');for(let i=0;i<4;i++)box(-42+i*22,-88+6*abs(i-1.5),19,70,'#b5764c',10);done()}
      done();const D=lerp(2300,711,d);if(d>0){at(D,850,lerp(3,0,d));dot(12,16,214,'#8f1f3a55');dot(0,0,206,'#fff6e0');dot(0,0,206,alpha('#d9c9a8',.2));dot(0,0,150,'#efe2c4');dot(0,0,142,'#fffaf0');for(let i=0;i<18;i++)dot(cos(i*.349)*177,sin(i*.349)*177,9,'#1b9a8f');done()}
      {const ne=va*(d>0?.45:1),k=outBack((u-.05)/.5)*1.72;at(711,850-(d>0?60*bump(d,0,.4,.6,1):0)+34*ne,0,k*(1+.12*ne),k*(1-.3*ne));conVe(0,0,1,{t:s.t,di:s.t*30,mi:.15+.3*ne,ha:.4,nhin:[va>.2?-.8:.6,va>.2?-.7:.3]});done()}
    if(s.t>s.at('dinner plate')+.4)burst(711,850,s.t-s.at('dinner plate')-.4,{r:360,n:16,c:['#fff6e0','#ffd35c']});
    done()})}},
'gan-ong':s=>{
  const hut=seg(s.t,s.at('eats a soft'),s.at('Bees need')+.4),b=s.on('Bees need',.9,.3,inOut),lan=s.on('survive winter',.8,.4);
  bg(mix('#ffb36b','#2f3f9a',b),mix('#ff7a6b','#6f8fe0',b),mix('#c43f6b','#141a5e',b));camera(lerp(780,980,b),lerp(500,540,b),lerp(lerp(1.35,1.5,s.p),1,b));
  if(b<1){g.save();fade(1-b);for(let i=0;i<12;i++)glow(rand(i)*1900,rand(i*3)*1000,140,'#ffe0a0',.3);g.restore()}
  if(b>0){g.save();fade(b);for(let i=0;i<5;i++)poly([[i*520-300,860],[i*520+20,520+90*rand(i)],[i*520+420,860]],'#3f52a8');box(-300,850,2600,500,'#dfe6ff');for(let i=0;i<9;i++)oval(i*260,900+rand(i)*120,190,18,'#ffffff');for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*(.16+.2*rand(i*2)));dot(frac(rand(i*3)-s.t*.08)*2100-90,q*1150-30,5+6*rand(i*5),'#ffffff')}g.restore()}
  const run=b*(lan>0?5:1.5)*sin(s.t*46);
  ong(960+run,560,3.3,{nang:.95+.05*sin(s.t*5),mi:.15+.35*b,may:.8,cuoi:-.5,cup:.5*b,nhin:b>.5?[.8,0]:[-.9,.2],nhay:1,ha:b<.5?.35*bump(s.t,.4,.6,1.2,1.5):0,
    trong(){g.save();fade(.62);box(-140,-60,170,130,'#4a1230');g.restore();const q=1-hut*.72;for(let i=0;i<17;i++){const x=-118+(i%6)*23+(i>5?8:0),y=-16+floor(i/6)*21-(i%6===0?-8:0)+4*sin(i);const r=(15+3*sin(s.t*3+i))*q;dot(x+2,y+3,r,'#d98a1f');dot(x,y,r,mix('#ffe04a','#b99a7a',hut));dot(x-r*.3,y-r*.35,r*.3,'#fffbe0')}glow(-60,8,100,'#ffe04a',.55*(1-hut))},
    tren(){// con ve bám lưng bụng, vòi cắm xuống
      const dv=outBack(s.t/.7);if(dv>0){line(-62,-58,-58,-26,'#7d1f25',5);conVe(-66,-78-10*(1-dv),.42*dv*(1+.18*hut),{t:s.t,rot:-.14,mi:.35,ha:.3+.3*abs(sin(s.t*7)),nhin:[0,1],c:mix('#c23b2a','#e8762a',hut*.5)});for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);if(hut>0&&hut<1)dot(-60,lerp(-22,-56,q),4.5,'#ffe04a')}}}});
  // lá chắn yếu dần, mầm bệnh ập tới
  if(b>.2){const u=max(0,s.hit('Bees need')),vo=s.on('survive winter',.5,.1);for(let i=0;i<9;i++){const q=clamp((u-.2-i*.13)/1.1),a=-1+i*.25,w2=clamp(vo*1.6-rand(i)*.6),R=lerp(1300,590,outCubic(q))+14*sin(s.t*5+i),X=930+cos(a)*R,Y=550+sin(a)*R*.78;viRut(lerp(X,[610,760,900,1010,1100,980,840,700,560][i],w2),lerp(Y,[420,300,410,660,360,250,690,640,520][i],w2)+8*sin(s.t*7+i),32+12*rand(i),i%2?'#a05ae0':'#e0559a')}
    g.save();fade(b*(1-vo)*(.55+.3*sin(s.t*14)));g.beginPath();g.ellipse(930,560,520,400,0,-1.35,1.35);pen('#ffe98a',16);g.beginPath();g.ellipse(930,560,490,374,0,-1.3,1.3);pen('#ffffff88',5);g.restore();if(vo>0)for(let i=0;i<14;i++){const q=vo;at(930+cos(-1.3+i*.2)*(520+90*q),560+sin(-1.3+i*.2)*(400+60*q)+260*q*q,i+q*3);fade(1-q);poly([[-22,-12],[24,-4],[6,20]],'#ffe98a');done()}}
  done();vignette(.3,b>.5?'#0b0f3a':'#3a0a2e')},
'noi-tre':s=>{
  const R=218,P0=TONG.tre,x0=-60,y0=60,cua=s.at('seal the door'),len=s.at('slips');{const g1=smooth((s.t-len+.7)/.8),g2=smooth((s.t-cua+1.5)/.9);camera(lerp(lerp(760,890,g1),985,g2),lerp(lerp(600,425,g1),500,g2),lerp(lerp(.98,1.75,g1),1.16,g2),lerp(-.05,.03,g1)*(1-g2))}
  g.drawImage(tangOng('noi',2400,1500,R,()=>'trong',P0),x0-190,y0-300);const o=(i,j)=>tamO(i,j,R,x0-190,y0-300);
  const DICH=[3,2];for(let j=0;j<5;j++)for(let i=0;i<7;i++){const[x,y]=o(i,j),me=i===3&&j===2,t0=me?cua-.1:.35+((i*3+j*5)%9)*.3*(len>1.4?1:.7),coN=(i+j*2)%5!==0;
    const xuong=me?smooth((s.t-len-.55)/.5):0;
    clip(()=>poly2(hexP(x,y+R*.03,R*.8)),()=>{if(coN||me)auTrung(x-14-(me?34*xuong:0),y+14-(me?34*xuong:0),me?lerp(1.72,1.35,xuong):1.72,{sd:i+j,ngu:!(me&&xuong>.5),so:me,rot:.1*sin(i+j),c:'#fff3dc'});if(me&&xuong>0)conVe(x+44,y+lerp(-190,70,xuong),1.34,{t:s.t,mi:.35,nhin:[-.6,-.5],ha:.2})});
    const k=outBack((s.t-t0)/.35);if((me||(i*2+j*3)%4!==0)&&s.t>t0&&(!me||s.t>cua-.1))napSap(x,y,R,k,P0)}
  // ong thợ mang nắp
  const[ex,ey]=o(3,2),wx=lerp(ex+760,ex+345,smooth((s.t-cua+1.6)/1.2)),wy=ey+30+20*sin(s.t*4);ong(wx,wy,1.35,{dir:-1,bay:1,nhin:[.4,.6],taTay:s.t<cua?[92,60]:null,cuoi:.8});if(s.t<cua-.1){at(wx-126,wy+88+7*sin(s.t*5),.2);oval(0,0,74,26,P0.bong);oval(0,-7,74,24,P0.nap2);done()}
  ong(430+30*sin(s.t),930,1.15,{bay:1,sd:3,cuoi:.8,nhin:[.2,.7]});
  // con ve đi rón rén trên thành ô
  const w=clamp((s.t-.4)/(len+.35)),q=w<1?1:0;if(s.t<len+.6){const px=lerp(ex-820,ex+34,smooth(w)),py=ey-196-34*abs(sin(w*18))*(w<1?1:0)+ (s.t>len+.35?-60*sin(clamp((s.t-len-.35)/.25)*PI):0);conVe(px,py-14,1.62,{di:s.t*70,t:s.t,mi:.3,nhin:[1,.2+.5*sin(s.t*3)],rot:.06*sin(s.t*12)})}
  if(s.t>cua-.1)burst(ex,ey,s.t-cua+.05,{r:330,n:18,c:['#ffe0b0','#ffb088']});done();vignette(.3,'#3a0a2e')},
'khoa-cua':s=>{
  const f=s.at('raises'),z=smooth((s.t-f+.5)/.9);camera(lerp(930,960,z),lerp(500,560,z),lerp(1.22,1.02,z));bg('#5b1a44','#8f2f5a');for(let k=0;k<5;k++)poly(hexP(960,470,1500-k*210),['#a83f5f','#8f2f5a','#752450','#5f1a46','#4c133c'][k]);
  for(let i=0;i<6;i++){const a=PI/6+i*PI/3;line(960+cos(a)*660,470+sin(a)*660,960+cos(a)*1500,470+sin(a)*1500,'#c9566a',12)}
  glow(960,420,760,'#ff9a5c',.55+.08*sin(s.t*3));path('M-300 800C300 730 1600 730 2220 800V1400H-300Z','#ff9a6b');path('M-300 850C300 780 1600 780 2220 850V1400H-300Z','#e8705a');for(let i=0;i<14;i++)oval(rand(i)*1900,880+rand(i*3)*190,40+40*rand(i*5),9,'#ff9a6b');
  softShadow(1010,800,500,46,.45);
  const cap=.5+.5*sin(s.t*7),giat=8*max(0,sin(s.t*3.5))**6;nhongOng(1420,560+giat,3.7,{rot:1.5,benh:.7*s.p,mk:mix('#ff9fb0','#a97fb0',s.p)});
  // vết mút và giọt mỡ chạy lên
  const mx=lerp(400,850,outCubic(s.t/1.1)),bo=s.t<1.1?1:0;conVe(mx,330-22*abs(sin(s.t*12))*bo+10*cap*(1-bo),2.55,{t:s.t,mi:.28,di:s.t*(bo?90:12),ha:bo?.1:.2+.5*cap,nhin:[.2,.9],rot:.08+.03*sin(s.t*7)});
  if(!bo){for(let i=0;i<4;i++){const q=frac(s.t*1.3+i/4);dot(852+8*sin(q*9),lerp(560,490,q),13*(1-.4*q),'#ffd35c')}}
  [[330,900,1.35],[620,960,1.2],[930,915,1.1],[1230,965,1.05],[1530,910,1.15]].forEach(([x,y,z],i)=>{const h=s.t-f+.15-i*.24,k=outBack(h/.4);if(k>0){conVe(x,y-34*abs(sin(s.t*6+i)),z*k,{t:s.t,sd:i,c:i?'#f2c48f':'#fff0d6',mi:.05,gian:-.6,ha:.5,nhin:[lerp(.6,-.4,i/4),-.8],vay:i%2});burst(x,y,h,{n:8,r:150,c:['#ffe0b0','#ffd35c'],dur:.5,seed:i})}});
  done();vignette(.32,'#2a0626')},
'kim-ban':s=>{
  const b=s.on('And some',.7,.35,inOut);
  if(b<1){const cn=s.on('dirty needle',.5,.3),tr=s.t-s.at('Each bite');camera(960,540,lerp(1.1,1,s.p));bg('#4a1a6e','#a83a7a');
   // lớp vỏ và phần mềm bên dưới
   const ys=x=>600+16*sin(x*.006+s.t*.8);g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=60)g.lineTo(x,ys(x)+70);g.lineTo(1980,1200);g.closePath();fill(vgrad(640,1080,'#ffb0a0','#ff7a8a'));for(let i=0;i<34;i++){const x=rand(i)*2000-40,y=740+rand(i*3)*360;blob(x,y,62+30*rand(i),i%3?'#ff9a94':'#ffc2a8',{seed:i,amp:.05})}
   g.beginPath();for(let x=-60;x<=1980;x+=60)x<0?g.moveTo(x,ys(x)):g.lineTo(x,ys(x));for(let x=1980;x>=-60;x-=60)g.lineTo(x,ys(x)+84);g.closePath();fill('#c9702a');for(let i=0;i<24;i++)line(i*86-40,ys(i*86)-4,i*86-10+14*sin(s.t*2+i),ys(i*86)-90-50*rand(i),'#e89a4a',11);
   const cy=330-10*sin(s.t*5);line(960,cy+130,960,lerp(560,860,cn),'#fff0d0',44);line(972,cy+130,972,lerp(560,860,cn),'#d9b48a',14);poly([[938,lerp(560,860,cn)],[982,lerp(560,860,cn)],[964,lerp(610,930,cn)]],'#fff0d0');
   for(let i=0;i<7;i++){const q=frac(s.t*.8+i/7);if(cn>.9)viRut(960,lerp(cy+150,890,q),15)}
   if(tr>-.2)for(let i=0;i<20;i++){const q=clamp((tr+.2-i*.09)/2.1);if(q<=0)continue;const a=PI*(.08+.84*rand(i*3)),d=(200+720*rand(i))*outCubic(q);viRut(960+cos(a)*d*1.25,lerp(900,730+300*rand(i*7),outCubic(q))+16*sin(s.t*3+i),24+18*rand(i),i%2?'#8a4fd6':'#5b4fe0')}
   conVe(960,cy,2.5,{t:s.t,mi:.25,ha:.5,nhin:[.1,.8]});done()}
  if(b>0){clip(()=>g.arc(960,560,b*1250,0,TAU),()=>{const u=s.hit('And some'),R=150;camera(960,540,lerp(1.02,1.1,smooth(u/3)));g.drawImage(tangOng('non',2300,1400,R,(i,j,r)=>r<.55?'nap':r<.7?'mat':'trong',TONG.sang),-160,-160);const[x,y]=tamO(3,4,R,-160,-160);
    box(-300,820,2600,500,'#a8571f');box(-300,820,2600,24,'#e09a4a');for(let i=0;i<8;i++)box(i*260-60,900+rand(i)*120,180,7,'#7a3a1e',4);
    const di=smooth((u-.35)/1.6),wx=lerp(560,960,di);if(u<1.4)burst(620,760,u-.15,{c:['#f6c98c','#e2a05a'],n:14,r:200});
    ong(1530,690,1.65,{dir:-1,nhin:[.7,.2],may:.8,cuoi:-.4,mi:.05,ha:.3});ong(220,700,1.45,{dir:1,nhin:[.8,.2],may:.8,cuoi:-.4,sd:3});
    ong(wx,lerp(690,670,di),1.95,{nhau:1,di:di<1?di*220:0,mi:.3,may:.8,cuoi:-.5,cup:.6,nhin:s.hit('crumpled')>0?[-1,-.5]:[.4,.3],dauR:s.hit('crumpled')>0?-.12:0});
    const cp=s.hit('crumpled');if(cp>-.1){for(let i=0;i<3;i++){const q=clamp((cp-.0-i*.25)/1.1);if(q>0&&q<1){at(wx-120+i*30+90*sin(q*7),560+q*330,q*5);fade(1-q*.4);path('M0 0L30-14L44 8L22 26L-6 18Z','#f0dcc0');path('M4 4L30 2M12 14L34 12','#a8764a',3);done()}}}done()})}},
'nha-cu':s=>{
  const b=s.on('They had shared',.8,.4,inOut),lu=s.at('house rules'),d=s.at('It could breed');
  if(b<1){{const v=smooth((s.t-1.2)/3.4);camera(lerp(1080,950,v),lerp(520,680,v),lerp(1.0,1.9,v),lerp(.03,-.02,v))}bg('#d9f7d0','#8fe0c4','#4fb8b8');dot(480,240,110,'#fff6d0');glow(480,240,380,'#fff6d0',.6);
   for(let i=0;i<7;i++){const x=i*330-40,h=330+190*rand(i*3);path(`M${x-150} 760C${x-130} ${760-h*.7} ${x-90} ${760-h} ${x} ${760-h}C${x+90} ${760-h} ${x+130} ${760-h*.6} ${x+160} 760Z`,i%2?'#4fae9c':'#66c2aa');path(`M${x-60} ${780-h}C${x-20} ${760-h} ${x+30} ${764-h} ${x+70} ${800-h}C${x+20} ${800-h} ${x-20} ${806-h} ${x-60} ${780-h}Z`,'#8fd97a')}
   for(let i=0;i<4;i++){g.save();fade(.5);box(frac(rand(i)+s.t*.01)*2200-300,520+i*60,700,34,'#ffffff',17);g.restore()}
   box(-300,740,2600,600,vgrad(740,1080,'#3f9d6e','#1f6a5a'));for(let i=0;i<6;i++)for(let k=0;k<6;k++){const x=1500+i*90;box(x-9,-40+k*150,18,144,i%2?'#5fc27a':'#4bab6c',6);box(x-12,100+k*150,24,9,'#2f8a5a',3)}
   for(let i=0;i<9;i++){at(1450+i*80,60+80*rand(i),.4+rand(i)*2+.05*sin(s.t*1.6+i));path('M0 0C60-22 130-14 170 10C110 22 50 20 0 0Z','#6fd07f');done()}
   // cây rỗng: nhà cũ
   path('M560 1130C620 900 600 560 640-60H1240C1260 560 1250 900 1330 1130Z','#8a5a3f');path('M1080-60H1240C1260 560 1250 900 1330 1130H1160C1120 760 1100 300 1080-60Z','#6b4030');for(let i=0;i<6;i++)curve(690+i*90,60+rand(i)*120,680+i*92,420,670+i*100,1080,'#a8745066',9);oval(940,520,240,300,'#5a3226');oval(946,528,214,272,'#2f1626');
   clip(()=>g.ellipse(946,528,214,272,0,0,TAU),()=>{for(let k=0;k<3;k++){path(`M${800+k*110} 200H${892+k*110}C${900+k*110} 480 ${880+k*110} 640 ${846+k*110} 660C${812+k*110} 640 ${792+k*110} 480 ${800+k*110} 200Z`,['#e8a23a','#ffc64d','#e8a23a'][k]);for(let q=0;q<16;q++)hex(818+k*110+(q%2)*30+((q>>1)%2)*14,260+(q>>1)*44,13,'#b5702a')}});
   for(let i=0;i<9;i++){const a=i*.7+s.t*(.8+.2*rand(i));ong(946+cos(a)*(230+60*rand(i)),500+sin(a*1.3)*210,.42,{k:LOAI.a,bay:1,dir:sin(a)>0?-1:1,sd:i,cuoi:.8})}
   conVe(1090,808+3*sin(s.t*2),.95,{t:s.t,mi:.55,gian:-.5,nhin:[-.3,.1]});ong(790,772,1.2,{k:LOAI.a,dir:1,cuoi:.6,mi:.2,nhin:[.6,.3]});box(620,862,600,34,'#6b4030',14);box(620,862,600,10,'#a87450',6);leafy(60,1130,1.1,.5,{a:'#0f4a4a',b:'#1f7a5f'});done()}
  if(b>0){clip(()=>{poly2([[0,0],[W*b*1.35,0],[W*b*1.35-W*.3,H],[0,H]])},()=>{const u=s.hit('They had shared'),cam=s.on('It could breed',1,.3,inOut);camera(lerp(lerp(700,900,smooth(u/1.6)),1480,cam),lerp(560,610,cam),lerp(lerp(1.35,1.06,smooth(u/1.6)),1.55,cam)+.22*smooth((s.t-d-1.8)/4),-.05*smooth((s.t-d-1.8)/4));g.drawImage(tangOng('nhacu',2700,1500,84,(i,j,r)=>r<.28?'mat':r<.42?'phan':r<.62?'nap':'trong',TONG.toi),-240,-220);phuSang('#3a1024',.42);glow(960,560,900,'#ffb04a',.42);for(let i=0;i<6;i++)ong(160+i*330+30*sin(s.t+i),130+40*(i%2),.62,{k:LOAI.a,dir:i%2?1:-1,sd:i,di:s.t*30,chan:'treo',nhin:[.2,.6]});box(-300,850,2700,500,vgrad(850,1080,'#c9762a','#5a2417'));box(-300,850,2700,18,'#ffc878');for(let i=0;i<18;i++)hex(i*150-120,960+(i%2)*46,56,'#8f432044',7);
    // dãy phòng: thợ (cấm), đực (được)
    const PX=[590,890,1190,1560];PX.forEach((x,i)=>{const ok=i===3,op=ok?smooth((s.t-d-1.3)/.6):0;hex(x,640,ok?224:172,'#ffc64d');hex(x,640,ok?198:148,'#8c5a1f');clip(()=>poly2(hexP(x,640,ok?198:148)),()=>{box(x-200,440,400,400,'#ffe3a8');auTrung(x-6,ok?640:680,ok?1.6:1.15,{ngu:1,sd:i,c:ok?'#fff0c9':'#fff6e2'});at(lerp(x,x+360,op),640);hex(0,0,ok?200:150,ok?'#7ad3a8':'#f0a07a');hex(0,0,ok?176:128,ok?'#8fe6bd':'#ffb896');dot(ok?-104:-80,24,13,'#7a3a1e');done()});
      const h=s.on(ok?'It could breed':'house rules',.4,.1+(ok?-.3:0));if(h>0&&op<.4){at(x,600,0,outBack(h)*(ok?1.25:1));dot(0,0,54,ok?'#1f9f6a':'#e0384f');if(ok){path('M-24 2L-6 22L28-20','#ffffff',14)}else{line(-20,-20,20,20,'#fff',14);line(20,-20,-20,20,'#fff',14)}done()}
      });
    // bảng nội quy
    const p=s.on('house rules',.5,.35,outBack)*(1-smooth(cam*2.5));if(p>0.01){at(890,290,-.02,p);line(-280,-330,-250,-96,'#7a4a2a',9);line(280,-330,250,-96,'#7a4a2a',9);box(-330,-100,660,200,'#7a3a1e',18);box(-312,-84,624,168,'#fff1d0',12);text(0,2,'HOUSE RULES',84,{c:'#5b2620',w:900,qa:p>.9});done()}
    // con ve gõ cửa, chủ nhà lắc đầu, rồi được chỉ sang phòng kia
    const m=smooth((s.t-d+.1)/1.3),mx=lerp(lerp(160,590,smooth(u/1)),1560,m);conVe(mx,lerp(806,800,m)-20*abs(sin(m*24)),1.25,{di:mx*.5,t:s.t,mi:.25,gian:m>.9?-.8:.2,nhin:m>0?[.9,.1]:[.3,-.7],ha:0,sd:1});
    ong(280+16*sin(s.t),470,1.4,{k:LOAI.a,bay:1,cuoi:.3,may:-.3,nhin:[.8,.4],dauR:s.t>lu&&s.t<d?.16*sin(s.t*11):0,taTay:[112,20-30*m]});done()})}},
'chuyen-nha':s=>{
  const b=s.on('And we carried',.7,.35,inOut),mv=s.at('moved in');
  if(b<1){camera(lerp(930,1000,s.p*1.6),540,1.04);bg('#ffd98a','#ff9a8a','#c95a9a');dot(300,300,120,'#fff0c0');glow(300,300,420,'#fff0c0',.6);for(let i=0;i<6;i++)path(`M${i*380-240} 640C${i*380-130} ${430-60*rand(i)} ${i*380} ${400-60*rand(i)} ${i*380+190} 640Z`,'#b04a86');
   water(620,'#e0608f',{amp:8,line:'#ffd0b0'});
   // tàu cập bến
   const tx=lerp(2350,1330,outCubic(s.t/2.2)),ty=560+8*sin(s.t*1.6);at(tx,ty,.012*sin(s.t*1.4));box(30,-420,16,330,'#7a3a1e');path('M46-410C200-380 230-200 200-120H46Z','#fff1d0');path('M46-330C130-320 208-300 214-250L46-240Z','#f2476a');path('M-330-100H470L400 90H-250Z','#5b2f6e');path('M-330-100H470L460-70H-322Z','#8a4fa0');path('M150-100H470L400 90H190Z','#46235a');for(let i=0;i<4;i++)dot(-180+i*130,-20,20,'#ffd98a');at(-190,-96,0,.62);thungOng(0,0,1,{bay:4,khongBong:1});done();at(260,-96,0,.62);thungOng(0,0,1,{c:'#8fd8ff',c2:'#fff1d0',khongBong:1,bay:4});done();done();
   path('M-300 800C200 760 700 780 1100 800H2300V1300H-300Z','#7a3f8a');path('M-300 870C400 830 1200 860 2300 860V1300H-300Z','#5b2f74');
   // nhà cũ bên trái, nhà mới bên phải
   path('M60 1110C90 900 70 600 96 200H380C396 600 400 900 440 1110Z','#7a4a3f');path('M300 200H380C396 600 400 900 440 1110H350C330 800 316 500 300 200Z','#5b3230');oval(232,640,90,120,'#2f1626');for(let i=0;i<5;i++)hex(200+(i%2)*56,590+(i>>1)*50,24,'#ffc64d');for(const[x,y,r]of[[60,190,130],[230,90,170],[410,180,130]])dot(x,y,r,'#4fae9c');dot(200,60,90,'#7ad3a8');
   const kq=s.on('The mite moved',.5,.6,outBack);thungOng(1240,950,1.75*max(.01,outBack((s.t-1.1)/.5)),{c:'#ffb36b',c2:'#fff1d0',bay:7});
   path('M350 850Q700 800 1080 905L1080 925Q700 824 350 876Z','#c9803f');
   const q=smooth((s.t-mv+1)/2),mx=lerp(380,1110,q),my=lerp(800,838,q)-52*sin(q*PI);const vao=smooth((s.t-mv-1)/.5);conVe(lerp(mx,1240,vao),my-14*abs(sin(q*26))+60*vao,1.25*(1-.9*vao),{di:q*600,t:s.t,mi:.1,gian:-.7,nhin:[1,.1],vali(){at(118,30,.06*sin(s.t*8));box(-44,-10,88,64,'#1f9f92',10);box(-44,12,88,10,'#ffd35c');g.beginPath();g.arc(0,-8,18,PI,TAU);pen('#0f5a5a',8);done()}});
   ong(1610,560,1.45,{dir:-1,bay:1,cuoi:.9,ha:.4,nhin:[.8,.4]});done()}
  if(b>0){clip(()=>g.arc(1240,800,b*1700,0,TAU),()=>{const u=max(0,s.hit('And we carried')),K=lerp(1.25,1,smooth(u/2.5));camera(960,560,K);bg('#101a5e','#2f2f9a','#5a3fb8');stars({n:90,a:.8});const R=430,sp=.15+s.t*.07;earth(960,560,R,{spin:sp});
    const L=smooth(u/3.2);for(let i=0;i<34;i++){const a=rand(i)*TAU,q=R*.84*sqrt(rand(i+50)),k=outBack((L*1.25-rand(i*7))/.2);if(k>0){dot(960+cos(a)*q,560+sin(a)*q,22*k,'#ff3f4acc');dot(960+cos(a)*q,560+sin(a)*q,(22+26*frac(s.t*.9+rand(i)))*k,'#ff3f4a33')}}
    for(let i=0;i<5;i++){const a0=[-2.7,-1.7,-.5,.6,2.3][i],a1=a0+[1.5,-1.4,1.6,1.3,-1.5][i],q=frac(u*.34+i*.21+.12),R2=R+90+70*sin(q*PI),a=lerp(a0,a1,q);g.save();fade(.7);g.setLineDash([22,20]);g.beginPath();for(let z=0;z<=20;z++){const w=z/20*q,aa=lerp(a0,a1,w),r=R+90+70*sin(w*PI);z?g.lineTo(960+cos(aa)*r,560+sin(aa)*r):g.moveTo(960+cos(aa)*r,560+sin(aa)*r)}pen('#ffd35c',7);g.restore();
      at(960+cos(a)*R2,560+sin(a)*R2+20,.12*sin(s.t*4+i),.52);thungOng(0,60,1,{c:['#ffd35c','#ff9db4','#8fd8ff','#ffb36b','#9be3a8'][i],c2:'#fff1d0',khongBong:1});conVe(0,-250,.85,{t:s.t,sd:i,mi:.05,gian:-.8,vay:1,ha:.5});done()}
    done()})}},
'thuoc-nhon':s=>{
  const b=s.on('But in',.7,.3,inOut),sv=s.at('survive');
  if(b<1){camera(860,560,lerp(1.2,1.1,outCubic(s.t/2)));bg('#ffe08a','#9fe0c0','#5cc0d8');clouds(4,{y0:60,y1:240});hills(640,'#7ad38a',{seed:7});for(let i=0;i<4;i++)thungOng(120+i*560,760,.62,{c:['#ff9db4','#8fd8ff','#ffb36b','#b9a2ff'][i],c2:'#fff1d0',bay:4,sd:i});box(-300,760,2600,600,'#4fb86f');
   const th=smooth((s.t-.45)/.6);nguoiNuoi(520,1070,2.15,{L:[-70,40],R:[150,lerp(-60,-10,th)],cui:.05,cam(){at(10,lerp(-20,60,th),.05);box(-18,-10,36,170,'#fff6e0',6);box(-18,-10,36,40,'#1f9f92',6);dot(0,70,11,'#1f9f92');done()}});
   at(1060,1230,0,2.3);box(-140,-290,280,320,'#ffd35c',8);box(60,-290,80,320,'#d9a83a',8);box(-128,-300,256,26,'#4a1d22',4);for(let i=0;i<6;i++){box(-112+i*39,-316,28,30,'#ffcf7d',4);box(-112+i*39,-316,28,8,'#fff0b8',4)}done();
   for(let i=0;i<13;i++){const h=s.t-.9-i*.13;if(h<0||h>1.5)continue;const d=i%5===4?-1:1,x=1000+d*(40+rand(i)*200)+d*(200+260*rand(i*7))*h,y=540-(620+260*rand(i))*h+980*h*h;conVe(x,y,.62+.2*rand(i*3),{t:s.t,rot:h*7*d,mi:0,gian:-1,ha:.8,sd:i})}
   if(s.t>.9)puff(1060,520,s.t-.9,{c:'#d9fff0',r:260,dur:1.3});done()}
  if(b>0){clip(()=>{const e=b*1.35;poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]])},()=>{const u=max(0,s.hit('But in')),qs=clamp((s.t-s.at('checked')+.1)/2.6),mo=s.t-s.at('Every one')+.15,zo=smooth((s.t-sv+.75)/.8);
    // nhìn từ trên xuống khay 39 ô, mỗi ô một con ve
    camera(960,lerp(560,590,zo),lerp(lerp(1.5,1,smooth(u/1.3)),2.5,zo),lerp(.05,0,smooth(u/1.3))-.05*zo);bg('#2a2480','#4a3fb0');for(let i=0;i<9;i++)box(-300+i*300,-200,12,1600,'#ffffff0c');for(const[x,y,c]of[[70,90,'#ff9dc0'],[1850,110,'#7fe0d0'],[60,1000,'#ffd35c'],[1860,990,'#8fb8ff']]){dot(x+12,y+16,120,'#12104a77');dot(x,y,118,'#e9f2ff');dot(x,y,100,c);dot(x-30,y-34,26,'#ffffffaa')}
    box(62,212,1820,800,'#12104a88',60);box(46,190,1828,800,'#dfe8ff',60);box(46,190,1828,24,'#ffffff',20);
    for(let n=0;n<39;n++){const i=n%13,j=floor(n/13),x=156+i*134,y=350+j*240,xa=qs>i/13?1:0,co=outBack((mo-((i*5+j*7)%13)*.045)/.3);dot(x+3,y+6,63,'#8f9fd8');dot(x,y,60,co>.3?'#ffcf5c':xa?'#a9f5e8':'#b9c6f2');dot(x,y+4,52,co>.3?'#ffe49a':xa?'#dffff8':'#d6dffa');const nh=co>0?-16*max(0,sin(mo*7+i))*(1-zo):0;conVe(x,y-4+nh,.47,{t:s.t,sd:n,mi:n===19?.2:.3,gian:co>.4?1:-.4,ha:co>.4?.25:0,di:s.t*(20+n%5*6),nhin:n===19&&zo>.5?[0,-.6]:[(960-x)/900,.2]});
     if(co>0&&n!==19){at(x+40,y-42,0,co*.36);path('M0-44C24-28 40-28 48-30C50 20 24 44 0 56C-24 44-50 20-48-30C-40-28-24-28 0-44Z','#f2476a');path('M-18 2L-4 18L20-14','#fff',12);done()}}
    // vạch quét
    if(qs>0&&qs<1){const x=90+qs*1740;box(x-60,196,120,790,lgrad(x-60,0,x+60,0,'#6fffe600','#6fffe6aa','#6fffe600'));box(x-4,190,8,800,'#e9fffb',4)}
    // giọt thuốc rơi trúng, bật ra vì có khiên
    if(zo>0){at(960,590,0,zo);const v=.55+.3*sin(s.t*6);g.save();fade(.5);g.beginPath();g.arc(0,-6,62,0,TAU);pen('#f2476a',5);g.restore();for(let i=0;i<5;i++){const q=frac(s.t*.85+i/5),a=-PI/2+(i-2)*.75,r=q<.5?lerp(150,66,q*2):lerp(66,190,(q-.5)*2),aa=q<.5?a:a+(i%2?.5:-.5)*(q-.5)*2,sz=(q<.5?11:7)*(1-.4*q);dot(cos(aa)*r+2,-6+sin(aa)*r*.8+3,sz,'#c97a1066');dot(cos(aa)*r,-6+sin(aa)*r*.8,sz,'#ffa52e');dot(cos(aa)*r-sz*.3,-6+sin(aa)*r*.8-sz*.3,sz*.3,'#fff0c0');if(q>.5&&q<.62)ring(cos(a)*62,-6+sin(a)*50,18*(q-.5)*8,'#ffffff',3)}done()}
    const dem=clamp(mo/.35);if(dem>0&&zo<.02)tag(960,110,'39 / 39',{p:dem*(1-zo*50),size:92,b:'#f2476a'});tag(960,110,'2025',{p:u>.9&&dem<=0?s.on('twenty twenty-five',.4,.1):0,size:80,b:'#f2476a'});done()})}},
'dau-ve':s=>{
  const d=s.at('You stamp')+.18,h=s.t-d,k=s.on('take the next',.55,-.2,inOut),R=h>0?shake(16*(1-smooth(h/.4)),s.t):[0,0];camera(960+R[0],540+R[1],1.03);
  nenBan();for(let i=0;i<10;i++)phongBi(120+(i%3)*90,120+i*96,1,rand(i)*1.4-.7,{c:i%2?'#fff1d0':'#ffe3b0'});cocCaPhe(1720,850,1.25);at(1690,300,.08);box(-170,-110,340,230,'#3b1f3f',22);box(-146,-88,292,170,'#c2304f',12);box(-146,-88,292,60,'#f2476a',12);done();
  const x=960-1700*k*k,ro=-.03-.5*k;giay(x,540,1.62,ro,{dong:7,them(){at(120,-214,0,.42);conVe(0,0,1.1,{t:s.t,mi:.3,ha:h>0?.8:.2,gian:h>0?-1:.6,nhin:[-.7,h>-.4?-.6:.5]});done();if(h>0)dauIn(0,40,.86,'PARASITE','#e0304f',-.14,h/.16,h>.75)}});
  if(h>0)puff(x,620,h,{c:'#ffe9c0',r:300,dur:.7,rise:20});
  // tay dập dấu: lấy mực, giơ cao, dập, nhấc
  const a1=smooth((s.t-.1)/.5),a2=smooth((s.t-d+.75)/.4),a3=inCubic((s.t-d+.16)/.16),a4=smooth((h-.22)/.42);
  const sx=lerp(lerp(1690,1690,a1),lerp(1010,1700,a4),a2),sy=lerp(lerp(140,290,a1),lerp(lerp(330,600,a3),330,a4),a2),sc=lerp(1.9,lerp(lerp(2.5,1.75,a3),1.9,a4),a2);
  at(sx,sy,.1*(1-a3));conDau(0,0,sc);tayBan(20*sc,-120*sc,.86*sc,-.35,{f:-1,co:.8});done();
  if(k>0){phongBi(lerp(2500,960,outBack(k)),560,2.4,.05*(1-k)-.03);tayBan(lerp(2500,1290,outBack(k)),lerp(1300,860,k),1.6,-.35,{f:-1,co:.3})}done()},
});
KZ.enter({'thu-1':{type:'zoom',x:960,y:520,len:.6},'gan-ong':{type:'zoom',x:700,y:800,len:.6},'khoa-cua':{type:'zoom',x:1010,y:470,len:.6},'nha-cu':{type:'push',dir:'right',len:.6},'chuyen-nha':{type:'push',dir:'left',len:.6},'dau-ve':{type:'wipe',dir:'up',len:.5}});

// ==== src/30-lac.js
// ---------- CHƯƠNG 4: LÁ THƯ THỨ HAI, QUÊN ĐƯỜNG VỀ ----------
const veXop=()=>{box(0,0,2700,1900,'#d99a5a');for(let i=0;i<900;i++)oval(rand(i)*2700,rand(i*3.3)*1900,5+13*rand(i*7),4+7*rand(i*5),i%3?'#c07f42':'#efb878',rand(i)*3)};
KZ.film({
'thu-2':s=>{
  const b=s.on('Now I',.7,.35,inOut);
  doi(b,()=>{const L=clamp((s.t-.35)/max(1,s.at('Now I')-.3));camera(lerp(900,1040,s.p*2),540,1.06,-.03);g.drawImage(ruongTren('thu2',['#7fd36a','#b9e06a','#ffd94a','#5fc27a','#f2b95a'],{sd:4}),-320,-300);
    for(let i=0;i<5;i++){g.save();fade(.25);const x=frac(rand(i)+s.t*.02)*2400-240;oval(x,200+i*190,240,70,'#1d4f3a');g.restore()}
    // bóng thùng ong nhìn từ trên + lá thư là bản đồ
    at(330,850,.12);box(-70,-60,160,150,'#1d4f3a77',10);box(-80,-80,160,150,'#fff3d8',10);box(-80,-80,160,24,'#ffffff',8);box(-30,60,60,16,'#5b2620',6);done();glow(330,850,220,'#fff6c8',.5);
    const P=q=>[330+1150*q+90*sin(q*9),800-520*q+130*sin(q*6.5)];g.setLineDash([26,24]);g.beginPath();for(let i=0;i<=40*L;i++){const[x,y]=P(i/40);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#fff6e0',10);g.setLineDash([]);
    for(let i=0;i<9;i++){at(1480+cos(i*.7)*110,300+sin(i*.7)*90,i,.8);dauHoa([0,1,5][i%3],['#fff','#ff5c7a','#5fb0ff'][i%3],0,i);done()}
    const[x,y]=P(L),[u,v]=P(min(1,L+.02));at(x+34,y+50);oval(0,0,44,24,'#1d4f3a55');done();ongS(x,y,1.05,atan2(v-y,u-x+.01)+PI/2,{ph:floor(s.t*17)%2});done()},
  ()=>{const u=max(0,s.hit('Now I')),z=smooth(u/3);camera(960,540,lerp(1,1.12,z),.02*sin(s.t*1.3));bg('#3f2f8a','#c9568f','#ffb070');dot(960,700,170,'#ffe0a0');glow(960,700,640,'#ffc27a',.7);hills(740,'#7a3a86',{seed:5,amp:60});hills(850,'#56296f',{seed:9,amp:50});co(930,'#3f1f5a','#2a1244');
    [[250,980,430,.0],[560,900,250,.7],[1420,905,260,1.4],[1690,985,450,2.1]].forEach(([x,y,h,p],i)=>{const r=u*(2.2+i*.7)*(i%2?1:-1)+p;bienTo(x,y,h,[-.15,PI-.1,.2,PI+.2][i]+.9*sin(r)*smooth(u/.8),['#d9723f','#b5562f','#c9653a','#e08a4a'][i])});
    grass(1010,'#33174f',{n:70,h:90});
    // con ong ôm hộp cơm xoay vòng
    const q=sin(u*1.9);ong(960+130*q,480+36*sin(u*3.1),2.25,{bay:1,dir:cos(u*1.9)>0?1:-1,nhin:[.7*sin(u*5),-.5+.4*cos(u*4)],mi:.05,cuoi:-.6,may:-.6,taTay:[70,84],phan:0});at(960+130*q+(cos(u*1.9)>0?1:-1)*158,480+36*sin(u*3.1)+225,.08*sin(u*5));hopCom(0,0,1.05);done();
    for(let i=0;i<3;i++){const a=s.t*1.6+i*2.1;g.save();fade(.8);text(960+130*q+cos(a)*330,250+sin(a)*60,'?',110+20*sin(a),{c:'#ffe0a0',w:900,qa:false});g.restore()}done();vignette(.3,'#1a0a3a')},'tron',1480,300)},
'hat-ao':s=>{
  const b=s.on('The seeds there',.7,.35,inOut),gr=s.on('so the poison',2.3,.2,inOut),mu=s.at('wore a thin');
  if(b<1){camera(lerp(880,1000,s.p*2.4),lerp(560,520,s.p*2),1.08);bg('#5ac8f5','#c9f2ff','#fff3b8');dot(1450,190,90,'#fffbe0');glow(1450,190,380,'#fff6c0',.8);clouds(5,{y0:80,y1:300,sp:.015});hills(560,'#7ac46a',{seed:12,amp:50});for(let j=0;j<7;j++){const y=560+j*j*7+j*18;box(-300,y,2600,500,mix('#ffe15a','#f2b81f',j/7));for(let i=0;i<60-j*5;i++){const R=8+j*4;dot((i+rand(i+j*70))*2300/(60-j*5)-150+10*sin(s.t*2+i),y+4*sin(i*3),R,i%3?'#ffd92e':'#fff08a')}}
    for(let i=0;i<8;i++)caiDau(i*270-20,1180,1.5+.4*rand(i),{sd:i,h:250+90*rand(i)});for(let i=0;i<6;i++){const q=s.t*.5+i;ong(300+i*290+80*sin(q),430+110*sin(q*1.7+i),.5+.1*(i%3),{bay:1,sd:i,dir:cos(q)>0?1:-1,phan:1})}done()}
  if(b>0)vao(b,'len',()=>{const Y=lerp(1180,300,gr);camera(960,Y,lerp(1.62,1.02,gr));bg('#5ac8f5','#c9f2ff');box(-400,-900,2800,1800,vgrad(-900,560,'#5ac8f5','#fff3b8'));glow(1500,-500,500,'#fff6c0',.8);
    g.save();fade(.9);hills(380,'#a9d86a',{seed:2,amp:40,base:900});for(let i=0;i<26;i++)caiDau(i*86-100,600,.62,{sd:i,h:260+60*rand(i)});g.restore();datCat(560,{da:40});
    // hạt mặc áo mưa xanh
    [[500,1130,1.05],[960,1190,1.6],[1420,1120,1.05]].forEach(([x,y,z],i)=>{const ao=smooth((s.t-mu+.25-(i===1?0:.35))/.45),nay=i===1?gr:gr*.8,h=nay*(y-(i===1?-300:-140));
      if(nay>0){const top=y-70*z-h;g.beginPath();g.moveTo(x,y-60*z);g.bezierCurveTo(x-30,y-60*z-h*.3,x+30,y-60*z-h*.7,x,top);pen('#5fbf62',30*z);g.beginPath();g.moveTo(x,y-60*z);g.bezierCurveTo(x-30,y-60*z-h*.3,x+30,y-60*z-h*.7,x,top);g.setLineDash([26,30]);g.lineDashOffset=-s.t*-160;pen('#4f7bff',12*z);g.setLineDash([]);
        for(let j=0;j<8;j++){const yy=560-j*100;if(yy<top+40||yy>560)continue;const d=j%2?1:-1,k=smooth((560-yy)/1+ (h-(y-yy))/160);at(x,yy,d*.9,z*1.1*k);path('M0 0C-46-40-50-120 0-180C50-120 46-40 0 0Z',j%2?'#6fd06a':'#54b862');line(0,-10,0,-150,'#4f7bff',7);done()}
        if(nay>.75){at(x,top,0,outBack((nay-.75)/.25)*z*1.3);for(let j=0;j<12;j++){const a=j*2.4,r=8+j*7;at(cos(a)*r,sin(a)*r*.7-10,a);for(let q=0;q<4;q++)oval(cos(q*1.571)*16,sin(q*1.571)*16,16,12,(j+q)%2?'#ffd92e':'#fff08a',q*1.571);dot(0,0,7,'#4f7bff');done()}done()}
        for(let j=0;j<5;j++){const a=PI*.2+j*.45;curve(x,y+60*z,x+cos(a)*70*z,y+90*z,x+cos(a)*150*z,y+(110+30*(j%2))*z*nay+40*z,'#f2d9b0',9*z)}}
      at(x,y,.06*sin(s.t*3+i),z);oval(0,0,74,84,'#7a4526');oval(-8,-8,62,70,'#a8653a');if(ao>0){clip(()=>g.rect(-120,-110,240,(20+190*ao)),()=>{path('M-88-20C-92-96 92-96 88-20C94 60 60 98 0 98C-60 98-94 60-88-20Z','#3f6bff');path('M20-76C70-70 92-50 88-20C94 60 60 98 0 98C50 60 50-20 20-76Z','#2f52d9');path('M-50-40C-50-66 50-66 50-40C52 6-52 6-50-40Z','#a8653a');for(let q=0;q<3;q++)dot(0,30+q*22,7,'#ffe07a')})}
      eyes(0,-26,11,{gap:3,look:[0,-.6],seed:i});mouth(0,-4,20,{smile:.8});done()});done()})},
'trong-mat':s=>{
  const b=s.on('But a little',.6,.3,inOut);
  if(b<1){camera(960,540,lerp(1.15,1.02,outCubic(s.t/2)),-.05);bg('#0f7a5f','#4fc27a');for(let i=0;i<7;i++){g.save();fade(.3);at(i*340,1100,-.2+.1*i,3);path('M0 0C-46-60-50-200 0-300C50-200 46-60 0 0Z','#bff08a');done();g.restore()}
    path('M-200 1200C-100 500 500 180 1500 220C2000 250 2200 420 2200 600C1900 1100 900 1300-200 1200Z','#58c862');path('M-200 1200C-100 700 700 480 2200 600C1900 1100 900 1300-200 1200Z','#3fae58');curve(-200,1150,700,520,2200,560,'#bff09a',22);for(let i=0;i<7;i++){curve(300+i*230,860-i*46,380+i*230,700-i*40,520+i*220,420-i*18,'#8fe08a',10);curve(300+i*230,860-i*46,460+i*230,900-i*40,560+i*230,1050-i*40,'#8fe08a',10)}
    for(let i=0;i<20;i++){const q=frac(rand(i)+s.t*.35),x=-100+q*2100,y=1100-560*sqrt(max(0,q))+20*sin(i);dot(x,y,11,'#4f7bff')}
    // con sâu cắn rồi hối hận
    const c=s.t-.9,l=clamp((c-.35)/.8);for(let i=6;i>=0;i--){const x=1010+i*84,y=430+22*sin(i*.9+s.t*5)*(1-l)+240*l*l*(1+i*.1);at(x+l*160,y,l*2.4*(1+.1*i));dot(5,8,62,'#c9762a');dot(0,0,60,i%2?'#ffc64d':'#ffad3a');dot(0,-44,8,'#7a3a1e');for(const d of[-1,1])line(d*16,48,d*18,74,'#7a3a1e',9);if(!i){oval(-18,-4,58,56,'#ff8f4a');eyes(-24,-16,17,{gap:2.6,look:c>0?[0,.3]:[-.6,.5],mood:c>0?1:0});mouth(-26,20,30,{smile:c>0?-1:.6,open:c>0?.7:.3*abs(sin(s.t*16))})}done()}
    path('M880 420C830 440 850 500 900 500C880 540 930 570 970 540C990 500 960 420 880 420Z','#0f8a63');if(c>0)burst(930,470,c,{c:['#4f7bff','#a9c0ff'],n:18,r:260});done()}
  if(b>0)vao(b,'tron',()=>{const u=max(0,s.hit('But a little')),lu=s.on('ends up',.5,.2);camera(960,540,lerp(1.25,1.05,smooth(u/1.6)),.04*sin(u));bg('#f2a51f');for(let i=0;i<4;i++){at(960,540,i*1.571+.4);path('M0 0C-420-160-560-760 0-1300C560-760 420-160 0 0Z',i%2?'#ffd92e':'#ffe35c');for(let j=-3;j<4;j++)curve(0,-120,j*50,-500,j*110,-980,'#f2b81f',9);done()}
    dot(960,540,300,'#e8b01f');dot(960,540,270,'#8fcf4a');for(let i=0;i<6;i++){const a=i*1.047+.2,x=960+cos(a)*360,y=540+sin(a)*360;line(960+cos(a)*160,540+sin(a)*160,x,y,'#c9e87a',20);oval(x,y,58,30,'#ff9d2e',a);for(let j=0;j<7;j++)dot(x+(rand(i*7+j)-.5)*80,y+(rand(i+j*3)-.5)*46,7,'#fff0a0')}
    const R=190+10*sin(s.t*3);dot(966,552,R,'#d98a1f');dot(960,540,R,'#ffb52e');dot(930,505,R*.7,'#ffd06a');for(let i=0;i<9;i++){const a=i*.7+s.t*.7,r=(40+90*rand(i))*(1-.2*lu),k=outBack((u-.2-i*.09)/.3);dot(960+cos(a)*r,540+sin(a)*r,17*k,'#4f7bff')}oval(890,460,46,24,'#fff6d0',-.6);
    // đầu ong thè lưỡi từ góc phải
    const dx=lerp(1900,1430,smooth((u-.3)/.7));at(dx,600,.0,3.1);at(0,0,0,-1,1);line(36,28,92+9*sin(s.t*9),12,'#c2476a',11);xu(-46,20,70,64,'#d98324',22,.1);rauOng(LOAI.mat,.2,s.t,1);xu(6,0,44,46,'#5f2c18',20,.05,7);oval(7,-2,43,44,'#7a3a1e');oval(18,12,31,27,'#b5622c');matOng(39,-7,10,20,{nhin:[.6,.4],mk:'#7a3a1e'});matOng(10,-7,18,24,{nhin:[.6,.4],mk:'#7a3a1e'});done();done();done()},1100,470)},
'the-ra-di-o':s=>{
  const b=s.on('and gave some',.6,.3,inOut),c=s.on('But many',.7,.3,inOut);
  if(b<1){const dn=s.on('radio tags',.7,.35,inOut);camera(960,540,lerp(1.02,1.12,s.p*3),.03);bg('#fff0c9','#ffd59a');for(let i=0;i<14;i++){box(i*150-40,-80,5,1300,'#f2b87a66');box(-100,i*100-60,2200,5,'#f2b87a66')}dot(960,560,430,'#ffffff66');ring(960,560,430,'#e8a86a',16);
    softShadow(980,610,300,300,.3);ongS(960,560,4.4,.05*sin(s.t*6),{ph:floor(max(0,s.t)*3)%2});
    const ty=lerp(-200,505,dn),nh=smooth((s.t-s.at('radio tags')-.6)/.6);at(960,min(505,ty),.0);box(-40,-40,84,84,'#1f3f5a55',12);box(-44,-46,84,84,'#1f9f92',12);box(-34,-36,64,64,'#127a72',8);for(let i=0;i<4;i++){box(-60,-34+i*18,16,8,'#ffd35c');box(40,-34+i*18,16,8,'#ffd35c')}dot(-2,-4,16,'#ffd35c');done();
    if(dn>.98)for(let i=0;i<3;i++){const q=frac(s.t*1.1+i/3);g.save();fade(1-q);ring(960,500,60+240*q,'#1f9f92',12);g.restore()}
    at(960+nh*500,ty-50-nh*400,.1);path('M-60-900L-46-20L-22 10L-14-30L-10-900Z','#8fa3b8');path('M60-900L46-20L22 10L14-30L10-900Z','#c3d0de');done();done()}
  if(b>0&&c<1)vao(b,'cheo',()=>{const u=max(0,s.hit('and gave some'));camera(960,540,lerp(1.1,1,smooth(u/2)));bg('#7a5bd0','#ffb3c9');for(let i=0;i<6;i++)box(i*360-60,0,16,1200,'#ffffff22');box(-300,800,2600,500,'#4a2f86');box(-300,800,2600,22,'#b79bff');
    // hai ống nhỏ giọt, một có thuốc
    [[560,'#ffc64d'],[1360,'#5b7cff']].forEach(([x,m],i)=>{at(x,300);box(-54,-400,108,380,'#ffffff55',20);box(-46,-240,92,220,m,14);path('M-54-26H54L16 90H-16Z','#ffffffaa');path('M-40-20H40L12 80H-12Z',m);oval(-28,-150,8,70,'#ffffff88');const q=frac(s.t*.9+i*.3);path(`M${0} ${90+q*160}c-20 26-24 50 0 54c24-4 20-28 0-54Z`,m);done();ong(x-60+i*0,640,2.1,{dir:1,nhin:[.4,-.9],cuoi:.4,sd:i,ha:.35*abs(sin(s.t*5+i)),dauR:-.35,cup:.2,tren(){box(-2,-62,32,24,'#1f9f92',4);dot(14,-50,6,'#ffd35c')},mi:i?.25*smooth((u-1.6)/.6):0,may:i&&u>1.8?.5:0});if(i&&u>1.4)for(let j=0;j<4;j++){const a=s.t*3+j*1.57;spark(x+130+cos(a)*90,470+sin(a)*26,16,'#ffe07a')}});done()});
  if(c>0)vao(c,'tron',()=>{const u=max(0,s.hit('But many'));bg('#07323f');camera(960,540,1.02);for(let i=5;i>0;i--)dot(960,540,i*190,i%2?'#0a4250':'#0d4f5c');for(let i=1;i<6;i++)ring(960,540,i*190,'#2fd6b0',4);line(-200,540,2100,540,'#2fd6b066',3);line(960,-200,960,1300,'#2fd6b066',3);const a=s.t*2.4;g.save();g.beginPath();g.moveTo(960,540);g.arc(960,540,1200,a-.6,a);g.closePath();fade(.28);fill('#6fffd0');g.restore();line(960,540,960+cos(a)*1200,540+sin(a)*1200,'#6fffd0',6);
    at(960,610,0,.62);thungOng(0,0,1,{bay:0,khongBong:1});done();glow(960,540,200,'#6fffd0',.3);
    for(let i=0;i<18;i++){const a0=rand(i*3)*TAU,mat=i%2<1,R0=330+260*rand(i),q=clamp((u+.5-rand(i*5)*.7)/(mat?1.7:2.6)),R=mat?R0*.62+130*q+60*sin(q*7+i):R0*(1-smooth(q)),aa=a0+(mat?1.1*sin(q*5):.5*sin(q*3)),x=960+cos(aa)*R*1.25,y=540+sin(aa)*R*.85,ta=mat?clamp((q-.7)/.2):0,gx=0;if(!mat&&q>=1)continue;g.save();fade(1-ta);ongS(x,y,.62,atan2(sin(aa),cos(aa))+(mat?PI/2:-PI/2),{ph:floor(max(0,s.t)*16+i)%2});g.restore();const q2=frac(s.t*1.4+rand(i));g.save();fade((1-q2)*(1-ta));ring(x,y,30+60*q2,mat&&q>.4?'#ff5c6a':'#ffd35c',6);g.restore();if(ta>0){g.save();fade(.95);line(x-16,y-16,x+16,y+16,'#ff5c6a',9);line(x+16,y-16,x-16,y+16,'#ff5c6a',9);g.restore()}}done();vignette(.4,'#02141a')})},
'khong-nem':s=>{
  const b=s.on('In one lab',.6,.3,inOut),h=s.on('two of the three',.7,.4,inOut);
  if(b<1){// cận cực: lưỡi chạm giọt
   camera(lerp(1000,900,s.p*3),540,1.05);bg('#ff8fa3','#ffc9a0');rays(1300,560,{n:14,r:1700,a:.16});const l=.5+.5*sin(s.t*7);at(1330,560,0,1);dot(20,40,330,'#c9562a55');dot(0,0,320,'#ffb52e');dot(-40,-50,250,'#ffd06a');clip(()=>g.arc(0,0,320,0,TAU),()=>{for(let i=0;i<14;i++){const a=i*.9+s.t*.6;at(cos(a)*170*rand(i+2)*1.4,sin(a)*220*rand(i+4),a,.8);dot(0,0,24,'#3f5fe8');dot(-7,-8,7,'#b9c8ff');done()}});oval(-130,-170,70,34,'#fff6d0',-.6);done();
   at(420,560,0,5.2);xu(-60,16,80,70,'#d98324',26,.1);xu(-76,-10,46,40,'#ffc66b',18,.12);path(`M36 26C70 34 ${96+8*l} 30 ${112+8*l} 8L${116+8*l} 14C${100+8*l} 42 66 48 34 38Z`,'#c2476a');rauOng(LOAI.mat,-.1,s.t,1);xu(6,0,44,46,'#5f2c18',20,.05,7);oval(7,-2,43,44,'#7a3a1e');oval(18,12,31,27,'#b5622c');matOng(39,-7,10,20,{nhin:[.8,.2],mk:'#7a3a1e'});matOng(10,-7,18,24,{nhin:[.8,.2],mk:'#7a3a1e'});oval(2,24,9,6,'#ff6f7d77');done();done()}
  if(b>0)vao(b,'len',()=>{const u=max(0,s.hit('In one lab')),v=s.on('preferred',1.2,.5,inOut);camera(960,lerp(560,540,h),lerp(1.18,1,h));bg('#173a6b','#3f7fb8');for(let i=0;i<8;i++){box(i*260-40,250,200,10,'#ffffff22');for(let j=0;j<4;j++)box(i*260-20+j*44,250-50-30*rand(i*4+j),30,50+30*rand(i*4+j),['#7fe0d0','#ff9dc0','#ffd35c'][(i+j)%3]+'66',6)}box(-300,790,2600,600,'#0f2a55');box(-300,790,2600,20,'#7fc8ff');
    // ba cặp ly. Cặp 1, 2: ong dồn sang ly xanh. Cặp 3: chia đều
    const ly=(x,y,z,m,xau)=>{at(x,y,0,z);softShadow(0,6,110,18,.4);path('M-90-190H90L72 0H-72Z','#ffffff33');path('M-80-130H80L70-6H-70Z',m);oval(0,-130,80,16,lite(m,.4));line(-90,-190,-72,0,'#ffffffaa',7);line(90,-190,72,0,'#ffffffaa',7);oval(0,-190,90,18,'#ffffff44');if(xau)for(let i=0;i<4;i++)dot(-40+i*27,-60+20*sin(s.t*2+i),12,'#24368f');done()};
    for(let k=0;k<3;k++){const q=k?h:1;if(q<=0)continue;const cx=k===0?lerp(960,340,h):k===1?lerp(2300,960,h):lerp(2900,1580,h),z=lerp(1.9,1.22,h),d=lerp(330,156,h),y=lerp(850,850,h);ly(cx-d,y,z,'#ffc64d',0);ly(cx+d,y,z,'#5b7cff',1);
      const n=6;for(let i=0;i<n;i++){const phai=k<2?i>0:i%2,p0=[cx+(i-2.5)*d*.62,230+260*rand(i*5+k)],p1=[cx+(phai?d:-d)+((i*2)%5-2)*42*z,y-190*z-(18+(i%3)*62)*z],m=k?1:v,w=smooth(m*1.6-rand(i)*.6);const X=lerp(p0[0],p1[0],w)+12*sin(s.t*3+i),Y=lerp(p0[1],p1[1],w)-110*sin(w*PI)+8*sin(s.t*5+i*2);ong(X,Y,.56*z*.72,{bay:1,dir:phai?1:-1,sd:i,cuoi:.8,nhin:[.4,.7]})}
      if(k<2){const e=k?s.on('two of the three',.4,-.35):v;if(e>0)glow(cx+d,y-120*z,260*z,'#8fb0ff',.45*e)}}done()})},
'thuy-dien':s=>{
  const b=s.on('wild bees did',.7,.35,inOut),c=s.on('The honey bee colonies',.7,.35,inOut);const nen=(cx,z)=>{camera(cx,540,z);bg('#8fd0f2','#e9f7e0');clouds(4,{y0:70,y1:220,sp:.012});for(let i=0;i<22;i++){const x=i*120-160;poly([[x-70,640],[x,390-60*rand(i)],[x+70,640]],i%2?'#2f7a6a':'#256656');poly([[x-60,560],[x,350-60*rand(i)],[x+60,560]],i%2?'#3a8f78':'#2f7a6a')}
    at(1000,640,0,1.1);box(-150,-170,300,170,'#c93a3a');poly([[-180,-160],[0,-280],[180,-160]],'#4a2440');box(-30,-100,60,100,'#fff6e0');for(const d of[-1,1]){box(d*95-28,-120,56,56,'#fff6e0');box(d*95-22,-114,44,44,'#7fc8e8')}box(-150,-170,14,170,'#fff6e0');box(136,-170,14,170,'#fff6e0');done();
    box(-900,630,3900,600,vgrad(630,900,'#ffe15a','#f2b81f'));for(let j=0;j<4;j++)for(let i=0;i<60;i++)dot(i*64-900+30*(j%2),650+j*46,11+j*4,i%3?'#ffd92e':'#fff08a')};
  if(b<1){nen(lerp(860,1060,s.p*2.4),lerp(1.2,1.02,outCubic(s.t/3)));co(850,'#5fc27a','#2f8a5a');luongHoa(940,18,.6,{sd:9});for(let i=0;i<8;i++){const q=s.t*.8+i*1.4;ong(180+i*230+60*sin(q),500+90*sin(q*1.3),.55,{k:[LOAI.nghe,LOAI.mat,LOAI.dat,LOAI.gi][i%4],bay:1,sd:i,dir:cos(q)>0?1:-1})}at(300,900,0,.8);thungOng(0,0,1,{bay:6});done();at(1640,910,0,.8);thungOng(0,0,1,{c:'#8fd8ff',c2:'#fff1d0',bay:6});done();done()}
  if(b>0&&c<1)vao(b,'cheo',()=>{const u=max(0,s.hit('wild bees did')),t2=smooth((u-.2)/1.8);camera(960,600,1.05);bg('#ffdf8a','#f2b04a');for(let i=0;i<26;i++)caiDau(i*84-100,330,.8,{sd:i,h:230});datCat(330,{co:mix('#6fc25a','#b0a45a',t2),a:'#b8703f'});
    // tổ ong nghệ dưới đất: từng bóng đèn nhỏ tắt
    path('M960 320C930 420 760 430 740 520C560 560 540 900 960 920C1380 900 1360 560 1180 520C1160 430 990 420 960 320Z','#2f1430');for(let i=0;i<17;i++){const a=i*2.4,r=24+i*15,x=960+cos(a)*r*1.25,y=720+sin(a)*r*.62,off=smooth((u-.3-rand(i)*1.5)/.3)*(i%4?1:0);dot(x,y+6,54,'#1d0a20');dot(x,y,50,mix('#ffb84a','#5b4460',off));dot(x-12,y-14,18,mix('#ffe39a','#75608a',off));if(!off)glow(x,y,90,'#ffc64d',.35)}
    [[640,800,1.25],[1300,800,1.25],[960,560,1.2]].forEach(([x,y,z],i)=>{const n=smooth((u-.5-i*.4)/.5);ong(x+(1-n)*0,y+n*18+(1-n)*8*sin(s.t*4),z,{k:LOAI.nghe,dir:i%2?-1:1,sd:i,mi:.2+.45*n,cuoi:lerp(.6,-.8,n),may:n,cup:n,nhin:[0,.6],nhau:n>.6?1:0})});
    for(const x of[250,1690]){path(`M${x-24} 320C${x-20} 460 ${x-60} 520 ${x-30} 640A54 54 0 1 0 ${x+40} 640C${x+10} 540 ${x+26} 460 ${x+24} 320Z`,'#2f1430');ong(x,650,.8,{k:LOAI.dat,mi:.3+.4*t2,cuoi:-.6*t2,may:t2,dir:x>900?-1:1})}done()});
  if(c>0)vao(c,'phai',()=>{const u=max(0,s.hit('The honey bee colonies'));nen(lerp(960,1020,smooth(u/3)),1.12);co(830,'#5fc27a','#2f8a5a');for(let i=0;i<4;i++){const x=330+i*430;thungOng(x,1000,1.35,{c:['#ffd35c','#ff9db4','#8fd8ff','#ffb36b'][i],c2:'#fff1d0',bay:14,sd:i*5})}for(let i=0;i<4;i++){const q=s.t*1.1+i*1.7;ong(330+i*430+100*sin(q),560+40*sin(q*2),.85,{bay:1,phan:1,sd:i,cuoi:1,dir:cos(q)>0?1:-1})}luongHoa(1110,14,.8,{sd:3});done()})},
'ghim-do':s=>{
  // cận cực mặt bảng gỗ mềm, ghim rơi từ trên như thiên thạch
  const h=s.t-s.at('red pin')+.12,lui=s.on('You will',1.1,.1,inOut),R=h>0?shake(22*(1-smooth(h/.45)),s.t):[0,0];camera(960+R[0],lerp(620,470,lui)+R[1],lerp(1.7,.92,lui),lerp(-.06,0,lui));
  g.drawImage(layer('xop',2700,1900,veXop),-400,-420);
  box(-420,-440,2760,50,'#7a3a1e');box(-420,1460,2760,50,'#7a3a1e');
  // giấy và ảnh quanh nó hiện ra khi lùi
  at(330,320,-.08);box(-190,-150,380,300,'#8a4a2a55',6);box(-198,-160,380,300,'#fff6e0',6);box(-178,-140,340,220,'#ffd92e',4);box(-178,20,340,60,'#5fc27a');at(-20,30,0,.6);thungOng(0,0,1,{khongBong:1});done();done();
  at(1610,350,.09);box(-190,-150,380,300,'#8a4a2a55',6);box(-198,-160,380,300,'#fff6e0',6);box(-178,-140,340,220,'#7a5bd0',4);at(-10,-24,0,1.0);ong(0,0,1,{k:LOAI.nghe,bay:1,cuoi:-.5,may:.6,chan:'treo'});done();done();
  giay(960,700,1.25,-.03+(h>0?.03*sin(h*26)*exp(-h*4):0),{dong:4});
  const px=960,py=520,Y=h<0?lerp(-760,0,inCubic((s.t)/max(.3,s.at('red pin')-.12))):0;
  if(h>0){for(const[x,y]of[[330,200],[1610,230]]){curve(px,py-40,(px+x)/2,(py+y)/2+100*exp(-h*3)*sin(h*22)+30,x,y,'#f2394f',9);dot(x,y,17,'#ffd35c')}shock(px,py,h,{r:560,c:'#fff6e0',dur:.6});burst(px,py,h,{c:['#efb878','#fff6e0'],n:26,r:420,size:20})}
  softShadow(px+60-Y*.3,py+46-Y*.1,120,40,.4*(1+Y/900));at(px,py+Y,.12,1.5);line(0,0,0,-90,'#c3cede',11);path('M-52-94H52L36-130H-36Z','#c21f3c');path('M-30-130C-40-190-60-196-58-224H58C60-196 40-190 30-130Z','#f2394f');path('M6-130C16-190 20-200 20-224H58C60-196 40-190 30-130Z','#c21f3c');oval(0,-226,62,24,'#ff6a7a');oval(-14,-230,28,9,'#ffb3bc');done();done();vignette(.25,'#3a1408')},
});
KZ.enter({'thu-2':{type:'cut'},'hat-ao':{type:'push',dir:'down',len:.6},'trong-mat':{type:'zoom',x:960,y:300,len:.6},'the-ra-di-o':{type:'iris',x:1430,y:800,len:.6},'khong-nem':{type:'wipe',dir:'right',len:.55},'thuy-dien':{type:'wipe',dir:'left',len:.6},'ghim-do':{type:'cut'}});

// ==== src/40-can-tin.js
// ---------- CHƯƠNG 5: LÁ THƯ THỨ BA, CĂNG TIN ĐÓNG CỬA ----------
function xeTai(x,y,s,o={}){const {t=T,c='#f2476a',sd=0,thung=4}=o,b=3*sin(t*17+sd);at(x,y,0,s);softShadow(-60,6,430,26,.4);at(0,b);box(-470,-92,560,30,'#3b1f4a',6);for(let i=0;i<thung;i++){at(-400+i*132,-92,0,.44);thungOng(0,0,1,{khongBong:1,c:['#ffd35c','#ff9db4','#8fd8ff','#ffb36b'][(i+sd)%4],c2:'#fff1d0',bay:3,sd:i+sd});at(0,-296);thungOng(0,0,1,{khongBong:1,c:['#8fd8ff','#ffb36b','#ffd35c','#ff9db4'][(i+sd)%4],c2:'#fff1d0'});done();done()}
  g.save();fade(.45);for(let i=0;i<9;i++)line(-460+i*66,-350,-430+i*66,-92,'#fff6e0',4);line(-460,-350,90,-350,'#fff6e0',6);g.restore();
  path('M100-62V-250C100-276 116-290 140-290H214C240-290 252-276 262-250L290-168C322-160 334-146 334-120V-62Z',c);path('M100-120H334V-62H100Z',dark(c,.22));path('M150-262H208C226-262 236-252 242-238L262-172H150Z','#bff3ea');path('M170-262H190L166-172H150V-200Z','#ffffff88');box(318,-128,22,26,'#fff3b0',6);done();
  for(const u of[-400,-320,20,250]){dot(u,-32,42,'#2a1436');dot(u,-32,20,'#c3cede');for(let i=0;i<4;i++){const a=t*14+i*1.571;dot(u+cos(a)*12,-32+sin(a)*12,4,'#5b4a6a')}}done()}
function cayHanh(x,y,s,sd=0){at(x,y,.02*sin(T+sd),s);path('M-22 0C-14-80-30-130-10-190H16C20-130 14-80 26 0Z','#6b3f4a');curve(0,-130,-60,-190,-90,-230,'#6b3f4a',14);curve(4,-140,60,-190,96,-240,'#6b3f4a',14);for(const[a,b,r,c]of[[-90,-250,84,'#f7c9dc'],[96,-250,82,'#f2b3cf'],[0,-320,112,'#ffe3ee'],[-44,-350,60,'#ffffff'],[56,-300,58,'#fff0f6']])dot(a,b,r,c);for(let i=0;i<14;i++){const a=rand(sd+i)*TAU,r=130*sqrt(rand(sd+i*3));dot(cos(a)*r*1.1,-290+sin(a)*r*.8,9,i%3?'#ffffff':'#ff9fc0')}done()}
KZ.film({
'thu-3':s=>{
  const b=s.on('The cafeteria',.7,.35,inOut);
  doi(b,()=>{const m=outBack((s.t-.35)/.6),u=max(0,s.t-.35);// nhìn từ trong lòng hộp cơm ra
    bg('#5fc8f0','#c9f4ff');camera(960,540,1.03);glow(1300,200,500,'#fff6c8',.8);clouds(4,{y0:100,y1:420});for(let i=0;i<5;i++){const a=[-.9,-.45,2.5,.5,.95][i];if(i===2)continue;at(960+a*820,1180,a*.5,3.1);hoa(0,0,1,[0,1,0,3,5][i],{h:230,sd:i});done()}
    const dy=lerp(700,0,m);at(960,430+dy+10*sin(s.t*2),.03*sin(s.t*3),4.6);xu(-6,56,82,50,'#d98324',26,.1);for(const d of[-1,1])curve(d*18,-34,d*30,-66,d*52,-60+6*sin(s.t*3+d),'#5f2c18',8);xu(0,0,62,54,'#5f2c18',24,.05);oval(0,-1,59,51,'#7a3a1e');oval(0,18,38,26,'#b5622c');matOng(-28,-4,19,26,{nhin:[.3*sin(u*2.4),.9],mk:'#7a3a1e',mi:.1});matOng(28,-4,19,26,{nhin:[.3*sin(u*2.4),.9],mk:'#7a3a1e',mi:.1});line(-46,-40,-16,-46+0,'#3d1a12',6);line(46,-40,16,-46,'#3d1a12',6);curve(-13,33,0,24,13,33,'#3d1a12',6);done();
    // thành hộp quanh khung
    path('M-60-60H1980V1140H-60ZM250 130C230 130 210 150 210 170V850C210 900 240 930 290 930H1630C1680 930 1710 900 1710 850V170C1710 150 1690 130 1670 130Z','#c22f52');g.beginPath();g.roundRect(210,130,1500,800,60);pen('#ff8fa3',26);path('M-60 1140L250 915H1670L1980 1140Z','#8f1f42');for(let i=0;i<9;i++)xu(330+rand(i)*1260,985+rand(i*3)*70,12+12*rand(i),9,'#ffcf7d',8,.2,i);
    const nap=1-smooth(s.t/.55);if(nap>0)box(-60,-60,2100,1240*nap,'#f2476a');
    // con ruồi nhỏ bay ra khỏi hộp rỗng
    const q=(s.t-.8)/2.2;if(q>0&&q<1.1){const X=lerp(700,1900,q),Y=lerp(980,100,q)+50*sin(q*20);dot(X,Y,13,'#3b2a4a');oval(X-9,Y-13,13,7,'#ffffffaa',-.5);oval(X+9,Y-13,13,7,'#ffffffaa',.5)}done()},
  ()=>{const u=max(0,s.hit('The cafeteria')),r=clamp((s.t-s.at('closed')+.35)/.4),R=r>=1?shake(14*(1-smooth((s.t-s.at('closed')-.05)/.4)),s.t):[0,0];camera(960+R[0],560+R[1],lerp(1.16,1,smooth(u/1.8)));bg('#8f86b8','#d8c9d8');for(let i=0;i<6;i++){g.save();fade(.5);cloud(i*380+30*sin(s.t*.4+i),120+60*(i%2),1.2,'#b8aecb');g.restore()}hills(700,'#8a8a9a',{seed:3});co(790,'#8f9a7a','#5a6658');for(let i=0;i<14;i++)hoa(i*150-30,1000+60*(i%3),.8,[0,3,1][i%3],{heo:.9,h:130,sd:i});
    // quầy hoa khổng lồ, cửa cuốn sập xuống
    box(430,250,1060,600,'#e8c9a0',16);box(430,250,1060,40,'#fff1d0',10);box(480,330,960,360,'#4a2440',8);for(let i=0;i<5;i++)hoa(570+i*195,690,1.1,[0,1,3,5,0][i],{h:140,sd:i,heo:.25});clip(()=>g.rect(480,330,960,360),()=>{const h=360*r*r;box(480,330,960,h,'#a89fb8');for(let i=0;i<9;i++)box(480,330+h-i*42-10,960,8,'#7f7593');box(480,330+h-16,960,16,'#5b4a6a')});box(400,690,1120,60,'#fff1d0',10);box(400,734,1120,120,'#f2476a',8);for(let i=0;i<8;i++)path(`M${400+i*140} 250h140v70a70 70 0 0 1-140 0Z`,i%2?'#fff1d0':'#d98aa0');if(r>=1){for(const d of[-1,1])puff(960+d*420,720,s.t-s.at('closed')-.05,{r:170,c:'#fff6e0',dur:.7,n:8})};
    at(960,120,.05*sin(s.t*3));line(-90,70,-110,150,'#5b2620',6);line(90,70,110,150,'#5b2620',6);for(let i=0;i<9;i++){at(0,0,i*.698);oval(0,-74,26,44,'#e8d9b8');done()}dot(0,0,46,'#c98a4a');eyes(0,-6,10,{gap:2.6,shut:1});mouth(0,18,24,{smile:-.6});done();
    [[620,970,1.35,1],[1330,985,1.25,-1],[980,1010,1.1,1]].forEach(([x,y,z,d],i)=>ong(x,y-72*z,z,{dir:d,nhin:[.3,-.8],cuoi:-.6,may:-.5,sd:i,k:[LOAI.mat,LOAI.mat,LOAI.mat][i]}));at(790,1010);hopCom(0,-20,.8,{mo:1,rong:1});done();done()},'xuong')},
'dong-co':s=>{
  const b=s.on('When one',.7,.35,inOut);
  if(b<1){camera(lerp(820,1100,s.p*2),540,1.06);bg('#5ad0e8','#d9fbe8');glow(400,160,520,'#fffbd0',.9);clouds(5,{y0:60,y1:240});hills(520,'#8fe08a',{seed:4,amp:60});hills(620,'#6fd07a',{seed:7,amp:50});for(let j=0;j<4;j++)luongHoa(720+j*120,24-j*3,.62+j*.27,{sd:j*40+1,loais:[0,1,2,3,4,5]});
    for(let i=0;i<13;i++){const q=s.t*(.7+.4*rand(i))+i*2;ong(i*170-60+80*sin(q),420+260*rand(i*3)+60*sin(q*1.7),.5+.4*rand(i*5),{bay:1,phan:i%2,sd:i,dir:cos(q)>0?1:-1,k:[LOAI.mat,LOAI.mat,LOAI.nghe,LOAI.mat,LOAI.xanh][i%5],cuoi:1})}done()}
  if(b>0)vao(b,'tron',()=>{// đồng hồ hoa nhìn từ trên: kim là đàn ong
    const u=max(0,s.hit('When one')),a=u*1.55-.6;camera(960,540,lerp(1.12,1,smooth(u/2)),-.1+.03*u);const M=[['#7fd97a','#c9f29a'],['#5fc27a','#ffe07a'],['#e8a84a','#ff9a5c'],['#7fc8c0','#cfe9ff']];bg('#4fae6a');for(let i=0;i<4;i++){g.beginPath();g.moveTo(960,540);g.arc(960,540,1400,i*PI/2-PI*.75,(i+1)*PI/2-PI*.75);g.closePath();fill(M[i][0])}for(let i=0;i<150;i++){const q=rand(i)*TAU,r=260+rand(i*3)*900;oval(960+cos(q)*r,540+sin(q)*r,13,5,'#2f7f4d55',q)}
    for(let v=1;v>=0;v--){const N=v?24:13,R=v?660:370;for(let i=0;i<N;i++){const q=i/N*TAU-PI*.75+v*.1,k=1-smooth(abs(((a-q-PI*.75+PI*9)%TAU)-PI)/(v?1.0:.95)),x=960+cos(q)*R*1.15+30*(rand(i+v*40)-.5),y=540+sin(q)*R*.92+30*(rand(i*3+v)-.5),L=[0,1,5,0,1,0,5,1][(i+v*3)%8],z=v?1.75:1.9;at(x+14,y+20);oval(0,0,60+46*k,52+42*k,'#1d5f4a4d');done();if(k<.12){at(x,y,q,1.35);for(let j=0;j<6;j++){at(0,0,j*1.047);path('M0 0C-14-14-14-40 0-52C14-40 14-14 0 0Z',j%2?'#4f9f5f':'#66b86f');done()}oval(0,0,20,22,['#ffffff','#ff5c7a','#5fa8ff','#ffb3d6'][i%4]);done()}else{glow(x,y,170*k,'#fff6b0',.6*k);at(x,y,s.t*.25+i,lerp(.6,z,outBack(k)));dauHoa(L,['#ffffff','#ff5c7a','#5fa8ff','#ffb3d6','#ff9fd0','#ff8a4a','#ffd92e'][(i+v)%7],0,i);done()}}}
    dot(972,556,150,'#1d5f4a55');at(960,540);thungOng(0,120,.95,{khongBong:1,bay:6});done();
    for(let i=0;i<22;i++){const q=frac(s.t*.45+rand(i)),r=lerp(150,i%2?640:380,1-abs(q*2-1)),aa=a+(rand(i*3)-.5)*.9;const x=960+cos(aa)*r*1.12,y=540+sin(aa)*r;ongS(x,y,.56,aa+PI/2+(q>.5?PI:0),{ph:floor(max(0,s.t)*17+i)%2})}done()},300,800)},
'mat-97':s=>{
  const a=s.at('By the'),z=s.at('ninety-seven')+.7,q=seg(s.t,a+1,z,x=>clamp(x)),f=s.on('It took',.9,.3,inOut);camera(960,lerp(540,500,f),lerp(lerp(1.35,1,smooth(s.t/2.6)),1.5,f),lerp(-.12,-.04,smooth(s.t/5)));bg('#2f7f4d');
  // 10 × 10 thửa, 97 thửa mất hoa, 3 thửa còn
  const giu=[34,35,45],cw=206,ch=138;for(let j=0;j<10;j++)for(let i=0;i<10;i++){const id=j*10+i,x=-70+i*cw,y=-150+j*ch,con=giu.includes(id),t0=rand(id*3.1),k=con?0:clamp((q*1.12-t0*.98)/.1),m=['#8fe08a','#a8e87a','#7fd98a'][id%3];if(k>=1){g.drawImage(layer('thua-'+(id%4),cw,ch,()=>{box(0,0,cw,ch,['#4a9a56','#55a85c','#6aa052','#3f8a54'][id%4]);for(let r=0;r<9;r++)box(0,r*16,cw,7,'#ffffff1c')}),x,y,cw-6,ch-6);continue}
    const sx=abs(cos(k*PI));g.save();g.translate(x+cw/2-3,y+ch/2-3);g.scale(max(.03,sx),1+.12*sin(k*PI));if(k>.5)g.drawImage(layer('thua-'+(id%4),cw,ch,()=>{}),-cw/2,-ch/2,cw-6,ch-6);else g.drawImage(layer('hoa-'+(id%6),cw,ch,()=>{box(0,0,cw,ch,m);for(let r=0;r<46;r++){const X=8+rand(r+id)*(cw-16),Y=8+rand(r*3+id)*(ch-16),c=['#ffffff','#ff5c7a','#ffd92e','#a98bff','#ff9fd0','#5fa8ff'][r%6];for(let p=0;p<5;p++)dot(X+cos(p*1.257)*6,Y+sin(p*1.257)*6,5,c);dot(X,Y,4,'#ffc52e')}}),-cw/2,-ch/2,cw-6,ch-6);g.restore()}
  // đường làng, bóng mây, ong bay tìm
  for(let i=0;i<4;i++){g.save();fade(.18);oval(frac(rand(i)+s.t*.03)*2500-300,180+i*260,240,90,'#0d3a2a');g.restore()}
  for(let i=0;i<9;i++){const w=smooth(q*1.5),r=lerp(520,120,w),aa=s.t*(1+.2*rand(i))+i*.7,x=lerp(960,990,w)+cos(aa)*r*1.5,y=lerp(540,440,w)+sin(aa)*r;ongS(x,y,.7,aa+PI,{ph:floor(max(0,s.t)*17+i)%2,k:[LOAI.mat,LOAI.nghe,LOAI.xanh][i%3]})}
  if(f>0)glow(990,430,420,'#fff6b0',.35*f);done();
  const p=s.on('ninety-seven',.45,.15);if(p>0&&f<.6)bigNumber(1500,230,'−97%','',{p:p*(1-f*1.6),size:190,c:'#ffffff'});vignette(.3,'#0a2a1a')},
'mot-mon':s=>{
  const b=s.on('For a few',.6,.3,inOut),c=s.on('After that',.8,.35,inOut);camera(lerp(900,1010,s.p),lerp(560,540,c),lerp(1.12,1,s.p));
  bg(mix('#7ad0f5','#ffd9a0',c),mix('#e9fbff','#fff3d0',c));dot(1500,lerp(260,170,c),lerp(90,130,c),'#fffbe0');glow(1500,lerp(260,170,c),520,'#fff0b0',.6+.4*c);if(c<1)clouds(4,{y0:80,y1:240,a:.9*(1-c)});hills(500,mix('#8fd87a','#7fae6a',c),{seed:3,amp:30});
  // hàng cây chạy về điểm tụ
  const G=mix('#58b85a','#4a9a50',c);box(-400,520,2800,1200,dark(G,.12));for(let i=-14;i<=14;i++)poly([[960+i*16,520],[960+i*16+8,520],[960+i*250+110,1300],[960+i*250,1300]],i%2?G:lite(G,.13));
  const vang=outBack(b)*(1-c);for(let j=0;j<11;j++){const y=530+j*j*5.2,z=.12+j*.115;for(let i=-9;i<=9;i++){const x=960+i*(20+j*21)*1.25+(j%2)*18;if(x<-80||x>2000)continue;const h=.5+.5*rand(i*7+j);dot(x,y-26*z,40*z,dark(G,.05+.1*(i&1)));if(vang>0){dot(x,y-70*z*vang,38*z*vang,i%2?'#ffd92e':'#ffe75c');dot(x-12*z,y-84*z*vang,18*z*vang,'#fff3a0')}else if(c>0&&j>7)path(`M${x-30*z} ${y}Q${x-20*z} ${y-90*z} ${x} ${y-110*z}Q${x+20*z} ${y-90*z} ${x+30*z} ${y}Z`,lite(G,.06))}}
  // thảm xanh lăn đè lên đồng hoa cũ
  const lan=smooth((s.t-.25)/2.1);if(lan<1){const X=lerp(-140,2200,lan);clip(()=>g.rect(X,0,2600,H),()=>{box(-400,520,2800,1200,'#7fd97a');for(let j=0;j<5;j++)luongHoa(640+j*115,24-j*3,.5+j*.27,{sd:j*30+7})});softShadow(X+30,1010,190,60,.4);path(`M${X-110} 470L${X+60} 470L${X+190} 1140H${X-190}Z`,'#3f9a50');for(let i=0;i<7;i++)path(`M${X-104+i*24} 470L${X-90+i*24} 470L${X-150+i*52} 1140H${X-180+i*52}Z`,i%2?'#58b85a':'#8fe08a');oval(X-25,470,86,30,'#c98a68');oval(X-25,470,52,17,'#7a4a3a');for(let i=0;i<5;i++){const h=frac(s.t*1.4+rand(i));at(X+120+220*h,820-240*sin(h*PI)+i*40,h*7,.9);dauHoa([0,1,5][i%3],['#fff','#ff5c7a','#5fb0ff'][i%3],0,i);done()}ong(X+430+60*sin(s.t*4),380,1.2,{bay:1,dir:-1,ha:.7,may:-.6,cuoi:-.6,nhin:[.4,.7]})}
  // tiệc: ong đội mũ nhọn, dây cờ
  if(vang>.02){const V=clamp(vang);for(let i=0;i<17;i++)poly([[i*130-60,60+60*sin(i*.5)],[i*130+40,60+60*sin(i*.5+.4)],[i*130-6,150+60*sin(i*.5+.2)]],[ '#f2476a','#4fc7b4','#7a5bd0','#ff9d5c'][i%4]);for(let i=0;i<8;i++){const q=s.t*2+i*1.3,x=180+i*235+30*sin(q),y=420+190*(i%2)-abs(sin(s.t*5+i))*60;ong(x,y+(1-V)*-900,.95+.35*(i%2),{bay:1,sd:i,dir:i%2?1:-1,cuoi:1,ha:.7,phan:1,mu(){at(16,-46,.1);poly([[-22,0],[22,0],[0,-62]],['#f2476a','#7a5bd0','#1f9f92'][i%3]);dot(0,-62,9,'#ffd35c');done()}})}for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.35);at(rand(i*3)*1960,q*1100,s.t*4+i);box(-8,-5,16,10,['#ffd35c','#ff8fa3','#8fd8ff','#fff'][i%4]);done()}}
  if(c>0){const u=max(0,s.hit('After that'));// hoang mạc xanh: bụi lăn, ong lết
   at(lerp(-200,2100,frac(u*.33)),905-60*abs(sin(u*4)),u*5);for(let i=0;i<9;i++)ring(12*cos(i),12*sin(i*2),50+4*i,'#b08a4a',5,i,i+4);done();g.save();fade(c);ong(760,860,2,{nhin:[.5,-.3],mi:.5,cuoi:-.6,may:-.5,di:s.t*18,ha:.4,cup:.7});g.restore();for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);path(`M${905+i*16} ${730+q*90}c-9 14-10 26 0 28c10-2 9-14 0-28Z`,'#8fe0ff')}}
  done();if(c>0){g.save();fade(.1*c);for(let i=0;i<5;i++)curve(-50,430+i*24+8*sin(s.t*4+i),960,400+i*24+16*sin(s.t*3+i),1980,430+i*24,'#ffffff',12);g.restore()}},
'hanh-nhan':s=>{
  const b=s.on('to the almond',.7,.4,inOut),c=s.on('It may be',.7,.3,inOut);
  if(b<1){camera(lerp(900,1020,s.p*2),540,1.05);bg('#141a5e','#4a3fa0','#c96a9a');stars({n:80,a:.8});moon(330,210,80);for(let i=0;i<7;i++){const x=frac(i/7-s.t*.02)*2700-350;poly([[x-300,660],[x,300+80*(i%2)],[x+300,660]],'#2f2a7a');poly([[x-60,372+80*(i%2)],[x,300+80*(i%2)],[x+54,364+80*(i%2)],[x+10,392+80*(i%2)]],'#c9c0f0')}box(-300,650,2600,700,'#231a5a');for(let i=0;i<16;i++){const x=frac(i/16-s.t*.11)*2500-300;box(x,560,10,100,'#4a3f8a');line(x,570,x+156,570,'#4a3f8a',5)}box(-300,760,2600,400,'#3a3270');box(-300,752,2600,12,'#8f7bd0');for(let i=0;i<12;i++)box(frac(i/12-s.t*.7)*2600-300,910,130,14,'#ffd98a',6);
    const dx=s.t*46;xeTai(420+dx,850,.86,{c:'#4fc7b4',sd:2});xeTai(1370+dx,850,.86,{c:'#ffb36b',sd:1});xeTai(-520+dx,850,.86,{c:'#8f7bff',sd:3});xeTai(120+dx*3.1,1060,1.25,{sd:4});for(const[x,y,z]of[[720+dx,730,.86],[1670+dx,730,.86],[510+dx*3.1,912,1.25]]){g.save();fade(.35);poly([[x,y],[x+520*z,y-70*z],[x+520*z,y+150*z]],hgrad(x,x+520*z,'#fff3b0',alpha('#fff3b0',0)));g.restore()}
    speedLines({a:.12,sp:-1.4,n:14});done()}
  if(b>0&&c<1)vao(b,'phai',()=>{const u=max(0,s.hit('to the almond'));camera(960,lerp(620,520,smooth(u/3)),lerp(1.2,1,smooth(u/3)));// vườn hạnh nhân nhìn từ trên cao
    bg('#ffd0a0','#ffeedd');dot(960,170,110,'#fffbe0');glow(960,170,600,'#fff0c0',.9);hills(330,'#c9a0c0',{seed:8,amp:60});box(-400,370,2800,1300,'#8fcf7a');for(let i=-10;i<=10;i++)poly([[960+i*24-3,370],[960+i*24+3,370],[960+i*420+60,1400],[960+i*420-60,1400]],'#a8dd8a');
    for(let j=0;j<8;j++){const y=390+j*j*13,z=.12+j*.12;for(let i=-9;i<=9;i++){const x=960+(i+.5)*(40+j*47);if(x<-160||x>2080)continue;cayHanh(x,y,z,i+j*9);if((i+j)%3===0)thungOng(x+88*z,y+14*z,z*.55,{khongBong:1,c:['#ffd35c','#ff9db4','#8fd8ff'][abs(i)%3],c2:'#fff1d0'})}}
    for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.12);oval(rand(i*3)*2000+60*sin(s.t+i),q*1200-60,9,6,'#ffffff',s.t*2+i)}for(let i=0;i<26;i++){const q=s.t*1.3+i;ongS(rand(i)*1900+90*sin(q),300+rand(i*5)*650+50*cos(q*1.3),.3+.3*rand(i*7),q,{ph:floor(max(0,s.t)*17+i)%2})}done()});
  if(c>0)vao(c,'len',()=>{const u=max(0,s.hit('It may be'));camera(lerp(900,1010,u/4),560,1.08);bg('#ffc9dc','#fff0e4');for(let i=0;i<6;i++)cayHanh(i*380-60,880,1.5,i*5);box(-300,860,2600,600,'#7fcf7a');box(-300,850,2600,26,'#c9f2a0');box(-300,930,2600,240,'#e8b98a');
    // đoàn ong công tác: cà vạt, va li
    for(let i=0;i<7;i++){const z=1.55,x=-420+i*400+u*150,y=930-72*z+(i%2)*46;ong(x,y,z,{di:s.t*100+i*20,sd:i,cuoi:.3,mi:.2+.2*(i%3===0),nhin:[.6,.1],dauR:.04*sin(s.t*6+i),tren(){at(44,22,.12*sin(s.t*6+i));path('M-12-8H12L8 8H-8Z',i%2?'#f2476a':'#1f9f92');path('M-8 8H8L16 56L0 74L-16 56Z',i%2?'#d13a5c':'#127a72');done()}});at(x+150,y+66*z+8*sin(s.t*9+i));box(-44,-24,88,62,'#5b2f4a',10);box(-44,0,88,9,'#ffd35c');g.beginPath();g.arc(0,-24,18,PI,TAU);pen('#3b1f3f',8);done()}
    for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*.16);oval(rand(i*3)*2000+60*sin(s.t+i),q*1200-60,12,8,'#ffffff',s.t*2+i)}done()})},
});
KZ.enter({'thu-3':{type:'wipe',dir:'up',len:.5},'dong-co':{type:'iris',x:960,y:170,len:.55},'mat-97':{type:'zoom',x:960,y:540,len:.6},'mot-mon':{type:'zoom',x:1200,y:800,len:.6},'hanh-nhan':{type:'push',dir:'left',len:.6}});

// ==== src/50-lat.js
// ---------- CHƯƠNG 6: CÚ LẬT ----------
const tuongThu=(o={})=>{const {seed=1}=o;return layer('tuong-thu',2000,1240,()=>{box(0,0,2000,1240,'#1b1440');const C=['#2f9f92','#c94f6d','#d98a3a','#5b5fc0','#3f8f5a','#a85a9a','#3a86b8'];for(let j=0;j<10;j++)for(let i=0;i<10;i++)hopThu(100+i*200,62+j*124,1.02,{c:mix(C[floor(rand(i*7+j*13+seed)*7)%7],'#4a4470',.28),k:Object.values(LOAI)[1+floor(rand(i*3+j*5)*6)%6],bui:rand(i+j*11)>.45?.7:.15})})};
KZ.film({
'ba-la-thu':s=>{
  const b=s.on('Look at the',.7,.35,inOut),c=s.on('All three',.6,.3,inOut);const M=['#ff9a4a','#5b7cff','#5fc27a'];
  const canh=(z)=>{camera(960,540,z,.012*sin(s.t*1.4));bg('#ff9a7a','#ffd59a','#fff0c0');dot(960,760,210,'#fff6d0');glow(960,760,800,'#ffe39a',.8);clouds(4,{y0:80,y1:300,c:'#ffe9d9'});hills(800,'#c9657f',{seed:4,amp:60});hills(900,'#8f4a7a',{seed:9,amp:40});for(const x of[90,1830]){box(x-16,150,32,1000,'#5b2f4a');box(x-70,190,140,20,'#5b2f4a',6)}luongHoa(1120,16,1,{sd:14})};
  const day=()=>{g.beginPath();g.moveTo(90,206);g.quadraticCurveTo(960,330+10*sin(s.t*2),1830,206);pen('#5b2f4a',8)};
  if(b<1){canh(lerp(1.16,1.02,outCubic(s.t/2)));// ba lá thư phơi trên dây giữa đồng
   day();[430,960,1490].forEach((x,i)=>{const k=outBack((s.t-.15-i*.3)/.45);if(k<=0)return;const y=i===1?268:242,r=.1*sin(s.t*2.1+i*1.2)+.05;at(x,y,r+(1-k)*1.2);giay(0,318,1.02,0,{dong:6,nen:M[i],them(){at(110,205,0,1);if(i===0)conVe(0,0,.5,{});if(i===1){path('M0-46c-34 44-42 80 0 88c42-8 34-44 0-88Z','#5b7cff')}if(i===2)hopCom(0,10,.62,{mo:1,rong:1});done()}});for(const d of[-1,1]){box(d*150-9,-22,18,56,'#ffcf7d',4);box(d*150-9,4,18,6,'#a8602f')}done()});done()}
  if(b>0&&c<1)vao(b,'tron',()=>{const u=max(0,s.hit('Look at the')),v=smooth((u-.55)/1.0);camera(960,540,lerp(1.1,1,v));bg('#fff3d8');for(let i=0;i<6;i++)line(-50,150+i*190,1980,150+i*190,'#f2dcae',5);
    // cận cực nét chữ: ba dòng lượn y hệt nhau, trượt chồng khít
    [0,1,2].forEach(i=>{const y=lerp(260+i*280,540,v),n=clamp(u*2.4-i*.35+1);g.save();fade(i?1-.45*v:1);g.beginPath();for(let k=0;k<=170*n;k++){const x=120+k*10,w=95*sin(k*.115+.4)*sin(k*.031)+44*sin(k*.31);k?g.lineTo(x,y+w):g.moveTo(x,y+w)}pen(mix(M[i],'#5b2620',.25+.5*v),30);g.restore();});
    const mx=lerp(500,1240,smooth(u/1.8)),my=lerp(320,540,v);at(mx,my,.5);box(230,-26,330,52,'#5b2f4a',24);box(230,-26,330,18,'#8a4f6e',12);done();ring(mx,my,236,'#5b2f4a',30);ring(mx,my,236,'#ffcf7d',9);g.save();fade(.18);dot(mx,my,222,'#7fd8ff');g.restore();g.save();fade(.6);g.beginPath();g.arc(mx,my,180,-2.5,-1.7);pen('#ffffff',16);g.restore();done()},960,560);
  if(c>0)vao(c,'cheo',()=>{const u=max(0,s.hit('All three')),q=smooth((u-.25)/.8);canh(lerp(1.02,1.12,smooth(u/2.4)));day();// thư tung sang hai bên, lộ con ong đang viết
    at(960,890);box(-330,0,660,34,'#a8602f',10);box(-300,34,30,200,'#7a3a1e');box(270,34,30,200,'#7a3a1e');giay(40,-10,.55,1.45,{dong:5});done();ong(900,735,2.2,{mi:.35,cuoi:-.5,may:-.6,nhin:[.6,.8],nhau:1,cup:.6,phan:0,taTay:null});at(1165,800+10*sin(s.t*9),.5);box(-8,-92,16,110,'#ffd35c',4);poly([[-8,18],[8,18],[0,38]],'#5b2620');done();
    [430,960,1490].forEach((x,i)=>{const d=i-1,y=i===1?268:242;at(x+(d||.0)*q*160,y,(d?d*-.16*q:0)+.06*sin(s.t*2.1+i)-(i===1?q*2.7:0));giay(0,318,1.02*(i===1?1:1),0,{dong:6,nen:M[i]});done()});done()})},
'chong-len':s=>{
  const k1=s.on('A hungry',.5,.35,outBack),k2=s.on('A poisoned',.5,.2,outBack),k3=s.on('And the mite',.5,.1,outBack),f=s.on('Each problem',1.3,.1,inOut),nang=k1*.25+k2*.3+k3*.45;const di=s.t*(1-f*.75);
  const ep=s.at('Each problem'),can=smooth((s.t-ep+.3)/.55)*(1-smooth((s.t-ep-1.25)/.8)),con=smooth(k2)*(1-smooth((s.t-s.at('And the mite')+.7)/.6));{const cx=lerp(lerp(900,1000,s.p),1010,can),cy=lerp(lerp(560,520,k3),760,can);camera(lerp(cx,960,con),lerp(cy,600,con),lerp(lerp(lerp(1.22,1,smooth(s.t/5)),2.15,can),1.5,con),lerp(-.10,-.02,f)+.05*can)}bg('#4a3fa0','#d9688f','#ffb27a');glow(1500,300,700,'#ffd98a',.6);dot(1500,300,110,'#ffe9b0');for(let i=0;i<5;i++){g.save();fade(.35);cloud(frac(rand(i)-s.t*.02)*2500-300,120+i*70,1.1,'#ffd0c0');g.restore()}
  hills(640,'#8f3f86',{seed:3,amp:90,dx:di*40});hills(800,'#6a2f7a',{seed:7,amp:70,dx:di*90});
  // dốc: chân dốc trôi về sau
  g.beginPath();g.moveTo(-400,1010);g.lineTo(2400,760);g.lineTo(2400,1700);g.lineTo(-400,1700);g.closePath();fill(vgrad(780,1200,'#46226a','#24104a'));line(-400,1010,2400,760,'#c96aa0',14);for(let i=0;i<16;i++){const x=frac(i/16-di*.05)*2700-350,y=1010-(x+400)*.0893;at(x,y);for(let j=-2;j<3;j++)path(`M${j*9} 0Q${j*16} -30 ${j*22} -${46+10*(i%3)}`,'#c96aa0',6);done()}for(let i=0;i<9;i++){const x=frac(i/9-di*.09)*2700-350;blob(x,1040+20*(i%3),30+14*(i%4),'#5b3080',{t:0,seed:i,sy:.6})}
  const X=860,Y=898,xep=lerp(0,34,nang)+f*20;at(X,Y,-.089);const run=nang*4*sin(s.t*40);
  ong(run*.6,-150+xep,2.0,{di:di*70,mi:.1+.45*nang,cuoi:lerp(.2,-.9,nang),may:nang,cup:nang,nhin:[.7,-.2-.5*nang],nhau:nang>.5?1:0,nang:.0,ha:k3>.5?.35:0});
  // chồng gánh nặng
  const top=-262+xep,r=.05*sin(s.t*3.1)*nang;at(-10,top,r);
  if(k1>0){at(0,lerp(-760,0,k1));hopCom(0,-62,1.55,{mo:0});at(0,-40,0,1);box(-62,-14,124,46,'#ffffffdd',10);oval(0,8,34,12,'#c2304f');box(-38,2,76,12,'#ffffff');done();done()}
  if(k2>0){at(4,-146+lerp(-760,0,k2),r*.8);path('M-104 0V-112Q-104-150-60-150H-34V-196H34V-150H60Q104-150 104-112V0Z','#5b7cff');path('M30-150H60Q104-150 104-112V0H40Z','#3f5fd9');box(-44,-226,88,40,'#ffd35c',8);box(-72,-112,144,82,'#fff6e0',10);dot(0,-78,24,'#5b2f4a');box(-13,-62,26,18,'#5b2f4a',5);dot(-9,-80,6,'#fff6e0');dot(9,-80,6,'#fff6e0');for(let i=0;i<4;i++)dot(-60+i*40,-14-10*abs(sin(s.t*3+i)),8,'#b9c8ff');done()}
  if(k3>0){at(6,-374+lerp(-760,-52,k3),r*1.4);conVe(0,0,1.7,{t:s.t,mi:.2,ha:.4+.3*sin(s.t*5),gian:.6,nhin:[.6,.8],vay:1});done()}
  done();for(const[p,q]of[[k1,'A hungry'],[k2,'A poisoned'],[k3,'And the mite']]){const h=s.hit(q)-.15;if(h>0&&h<.5)for(const d of[-1,1])for(let i=0;i<4;i++){const e=outCubic(h/.5);oval(d*(150+i*36+150*e),66-(i%2)*30*e,26*(1-h/.5)+3,16*(1-h/.5)+2,'#e08ab0')}}
  if(nang>.4)for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);path(`M${190+i*24} ${-250+q*150}c-10 16-12 30 0 32c12-2 10-16 0-32Z`,'#bff0ff')}done();
  if(f>.2)for(let i=0;i<5;i++){const q=frac(s.t*.8+i/5);g.save();fade(.6*(1-q));curve(X-420-120*q,Y+10+i*6,X-470-160*q,Y-40,X-540-190*q,Y-6+i*8,'#ffd0c0',10);g.restore()}done();vignette(.25+.2*f,'#1a0836')},
'mo-ho-so':s=>{
  const b=s.on('and get ready',.6,.3,inOut),mo=s.on('open the big',1.3,.2,inOut);
  if(b<1){// tháp tủ hồ sơ nhìn từ dưới lên
   camera(960,lerp(420,540,smooth(s.t/2.5)),lerp(1.25,1,smooth(s.t/2.5)),.02*sin(s.t));bg('#0f5a60','#1b8f86','#7fe0c8');rays(960,-200,{n:16,r:1900,a:.1,c:'#fff6c8'});for(const[x,w,c]of[[230,330,'#1b7f7a'],[1690,330,'#1b7f7a']]){poly([[x-w,1200],[x+w,1200],[lerp(x,960,.62)+w*.3,-100],[lerp(x,960,.62)-w*.3,-100]],c);for(let i=0;i<8;i++){const y=1150-i*i*4-i*130,k=1-(1150-y)/1900;box(lerp(960,x,k)-w*.8*k,y-90*k,w*1.6*k,80*k,'#23958c',6)}}
   poly([[360,1200],[1560,1200],[1240,-100],[680,-100]],'#c2475f');poly([[1180,1200],[1560,1200],[1240,-100],[1140,-100]],'#a33552');for(let i=0;i<7;i++){const y0=1160-i*200+i*i*6,z=1-i*.085,w=560*z;if(i===3)continue;box(960-w,y0-170*z,w*2,160*z,'#e8627a',10);box(960-w,y0-170*z,w*2,16*z,'#ff8f9f',8);box(960-150*z,y0-120*z,300*z,34*z,'#7a2142',12);box(960-170*z,y0-70*z,340*z,40*z,'#fff1d0',6)}
   // ngăn kéo thứ tư lao về phía ta
   const z=lerp(.74,2.0,mo),y=lerp(560,690,mo),w=560*z;box(960-420,430,840,150,'#4a1230',10);if(mo>0){for(let i=0;i<11;i++){const q=i/10,zz=lerp(.7,z,q),yy=lerp(470,y-150*z,q);box(960-w*.86*zz/z,yy-150*zz,w*1.72*zz/z,190*zz,['#fff6e0','#ffe3b0','#f4d49a'][i%3],8);box(960-w*.8*zz/z+((i*97)%5)*w*.3*zz/z,yy-176*zz,150*zz,34*zz,['#ffb42a','#4fc7b4','#ff8fa3'][i%3],8)}}
   box(960-w,y-170*z,w*2,170*z,'#e8627a',12*z);box(960-w,y-170*z,w*2,16*z,'#ff8f9f',8);box(960-150*z,y-120*z,300*z,34*z,'#7a2142',12*z);box(960-170*z,y-74*z,340*z,44*z,'#fff1d0',6);at(960,y-52*z,0,.13*z);oval(0,0,60,100,'#ffb42a');for(let i=0;i<3;i++)box(-60,-50+i*50,120,24,'#5b2620');oval(-70,-60,60,30,'#8fd8d0',-.4);oval(70,-60,60,30,'#8fd8d0',.4);done();
   for(const d of[-1,1])tayBan(960+d*lerp(150,220,mo),y-70*z+lerp(700,0,smooth(s.t/.8)),lerp(1.0,1.7,mo),d*-.12,{f:d>0?-1:1,co:.8});done()}
  if(b>0)vao(b,'tron',()=>{const u=max(0,s.hit('and get ready')),h=.2+.8*bump(u,.75,1.15,1.7,2.1)+.55*smooth((u-2.3)/.3);// nhìn hồ sơ qua kẽ tay
    camera(960,540,lerp(1.15,1.02,smooth(u/2)));bg('#ffb27a','#ff7a7a');rays(960,540,{n:18,r:1700,a:.2});at(960,600,.02*sin(s.t*9),2.35);box(-250,-190,500,380,'#8f4a2a',14);box(-240,-196,240,376,'#fff6e0',6);box(0,-196,240,376,'#fff0cf',6);box(-6,-196,12,376,'#d9b48a');for(let i=0;i<7;i++){line(-210,-140+i*46,-34,-140+i*46,'#c9a27a',9);line(34,-140+i*46,150+50*rand(i),-140+i*46,'#c9a27a',9)}done();
    for(const d of[-1,1]){const x=960+d*lerp(900,330,smooth(u/.4)),y=lerp(1500,760,smooth(u/.4));tayBan(x+d*(20+150*h),y+20*sin(s.t*3),3.9,-d*.1,{f:d>0?-1:1,mo:.35+.5*h})}done();vignette(.35,'#4a0a2a')},960,460)},
'bieu-do':s=>{
  const b=s.on('In twenty twenty-four',1.0,.35,inOut),n1=clamp((s.t-.3)/1.4)*49,n2=clamp((s.hit('In twenty twenty-four')-.5)/2.6)*102;
  // mỗi thùng = 1 triệu đàn. 7 thùng một hàng
  const q2=smooth(n2/80),cx=lerp(620,lerp(1250,980,q2),b),cy=lerp(620,lerp(600,300,q2),b),z=lerp(1.18,lerp(1.1,.755,q2),b);camera(cx,max(cy,1045-540/z),z);
  box(-900,-1700,4000,2800,vgrad(-1500,900,'#2a1a7a','#4f8fe0','#bfeaff'));g.save();fade(.9);for(let i=0;i<60;i++)dot(rand(i)*3400-700,-1600+rand(i*3)*900,4,'#fff');g.restore();for(let i=0;i<6;i++)cloud(-420+i*190+40*sin(s.t*.3+i),200-((i*7)%5)*150,1.1,'#ffffffcc');cloud(2020,-80,1.2,'#ffffffcc');cloud(1980,420,1,'#ffffffcc');
  hills(800,'#7fd38a',{seed:6,amp:50});box(-900,900,4200,900,'#4fb86a');box(-900,900,4200,16,'#c9f29a');
  g.save();fade(1-.0*b);const xep=(x0,n,mau)=>{for(let i=0;i<ceil1(n);i++){const r=floor(i/7),c=i%7,k=outBack(clamp((n-i)*1.2)),x=x0+(c-3)*88+(r%2)*8,y=898-r*72-(1-k)*300;at(x,y,.02*sin(s.t*3+r)*r*.12);box(-40,-66,80,66,mau[(c+r)%mau.length],7);box(16,-66,24,66,'#00000018',7);box(-43,-72,86,13,'#fff3d8',5);box(-20,-24,40,10,'#5b2620',5);done()}};
  const LAO=['#d9b48a','#c9a27a','#e8c9a0'],MOI=['#ffd35c','#ff9db4','#8fd8ff','#ffb36b','#b9a2ff'];xep(620,n1,LAO);xep(1420,n2,MOI);g.restore();
  // người nuôi năm 1961 và đàn ong xếp thùng
  nguoiNuoi(190,910,1.15,{R:[90,-60+20*sin(s.t*5)],L:[-60,20]});for(let i=0;i<8;i++){const d=i%2?1:-1,q=frac(s.t*.45+i*.23),top=max(-120,898-n2/7*72);if(d<0&&b<.6)continue;const x=1420+d*(390+34*(i%3)),y=lerp(840,min(780,top+30),q);ong(x-(q>.8?d*(q-.8)*300:0),y,.62,{bay:1,sd:i,dir:-d,cuoi:1,taTay:[30,86]});at(x-(q>.8?d*(q-.8)*300:0)-d*16,y+58);box(-26,0,52,42,'#ffd35c',6);box(-29,-5,58,10,'#fff3d8',4);done()}
  const p1=s.on('forty-nine',.45,.2);tag(620,970,'1961',{p:clamp(s.t/.4),size:64,b:'#8f5a3f',r:0});if(p1>0)text(620,898-7*72-90,'49 million',86,{c:'#5b2620',w:900,qa:p1>.5});if(b>.3){tag(1420,970,'2024',{p:(b-.3)/.5,size:64,b:'#f2476a',r:0});const p2=s.on('a hundred and two',.45,.1);if(p2>0){at(1420,898-15*72-110,0,outBack(p2));text(0,0,'102 million',118,{c:'#ffffff',w:900,qa:p2>.6});done()}}done()},
'gap-doi':s=>{
  const a=s.at('upside down'),b=s.at('And back'),c=s.at('The number'),d=s.at('It doubled');const r=PI*(inOut((s.t-a+.45)/.8)-inOut((s.t-b+.1)/.7)),h=s.t-d+.1;
  camera(960,500,lerp(.92,.84,sin(clamp(r/PI)*PI))+.05*smooth((s.t-d)/.8),r+.0);
  box(-900,-900,3800,3000,vgrad(-300,1100,'#6fd0ff','#fff3c8'));dot(1560,230,100,'#fffbe0');glow(1560,230,420,'#fff0b0',.8);clouds(5,{y0:60,y1:330,sp:.02});hills(790,'#8fe08a',{seed:6,amp:50,base:2200});box(-900,880,3800,1400,'#4fb86a');box(-900,880,3800,16,'#c9f29a');
  const lat=clamp(r/PI);// tháp 49 và tháp 102: 5 và 10 tầng rút gọn cùng tỉ lệ
  const ve=(x,n,M,ph)=>{for(let i=0;i<n;i++){const y=880-i*74,l=lat*10*sin(s.t*20+i);for(let c=-1;c<2;c++){at(x+c*112+l+(i%2)*10,y,.03*sin(s.t*2.4+i*.5+ph)*(i/n));box(-52,-68,104,68,M[(i+c+3)%M.length],8);box(20,-68,32,68,'#00000018',8);box(-56,-74,112,14,'#fff3d8',6);box(-24,-26,48,11,'#5b2620',5);done()}}};
  ve(560,4.9,['#d9b48a','#c9a27a'],0);ve(1330,10.2,['#ffd35c','#ff9db4','#8fd8ff','#ffb36b','#b9a2ff'],1);
  // con ong bám đỉnh tháp, lộn ngược thì trôi xuống phía "trời"
  for(let i=0;i<9;i++){const q=lat,x=300+i*165,y=lerp(836-((i%3)*4),820,q);if(abs(x-560)<220||abs(x-1330)<230)continue;ong(x,y-10,.95,{dir:i%2?-1:1,ha:.8*q,may:-.6*q,sd:i,nhin:[.3,-.6]})}ong(560,880-5*74-74-20,1.05,{ha:.8*lat,cup:lat,dir:1,nhin:[1,-.9]});ong(1330,880-11*74-20+0,1.0,{ha:.8*lat,dir:-1,cuoi:1,nhin:[.8,.8]});
  for(let i=0;i<18;i++){const x=rand(i)*1900,y=lerp(860,lerp(-200,500,rand(i*3)),lat);if(lat>.02)phongBi(x,y,.5,s.t*3+i,{})}
  if(s.t>c-.1&&h<0){const q=outCubic((s.t-c+.1)/.5);g.save();fade(.9);path(`M800 ${lerp(800,470,q)}`, '#fff');arrow(960,820,960,lerp(820,300,q),'#f2476a',44,1);g.restore()}
  if(h>0){burst(945,420,h,{n:30,r:520,c:['#fff6c8','#ffd35c','#f2476a']});at(945,420,-.08+.03*sin(s.t*5),outBack(h/.35));xu(0,0,190,150,'#f2476a',20,.12);text(0,6,'2×',190,{c:'#ffffff',w:900,qa:h>.3});done()}done()},
'chia-dan':s=>{
  const a=s.at('When a colony'),b=s.on('splits a strong',.9,.1,inOut),q=s.on('and gives',.9,.0,inOut),c=s.on('It costs',.6,.3,inOut),w=s.on('But it works',.5,.2,outBack);
  camera(lerp(lerp(560,1000,b),960,c),lerp(560,540,b),lerp(lerp(1.35,1.18,b),1,c));bg('#7ad0f5','#e9fbff');clouds(5,{y0:60,y1:260});hills(620,'#a8e08a',{seed:11});hills(720,'#7fcf7a',{seed:5,amp:40});for(let i=0;i<5;i++)tree(i*420+60,790,.8,{seed:i,c:i%2?'#5fc27a':'#3fae6a'});box(-300,780,2600,700,'#5fc27a');luongHoa(860,20,.45,{sd:12});
  // thùng chết
  const chet=smooth((s.t-a-.2)/.5)*(1-w);thungOng(400,960,1.45,{c:'#ffd35c',c2:'#fff1d0',tat:chet,sang:1-chet,bay:chet<.5?6:0,rot:.05*chet});if(s.t>a)puff(400,560,s.t-a-.3,{r:160,c:'#d8d3e6'});
  // thùng khỏe tách đôi
  const x0=1220,D=190*b,cut=s.hit('in two');const nua=(d)=>{g.save();g.beginPath();const X=x0+d*D;g.moveTo(X,300);for(let i=0;i<=12;i++)g.lineTo(X+(i%2?16:-16),340+i*55);if(d<0){g.lineTo(X-420,1000);g.lineTo(X-420,300)}else{g.lineTo(X+420,1000);g.lineTo(X+420,300)}g.closePath();g.clip();thungOng(X,960,1.75,{c:'#ff9db4',c2:'#8fd8ff',bay:0,rot:0});g.restore();if(b>.2){g.save();fade(clamp((b-.2)*2));for(let i=0;i<9;i++){const y=520+i*46;hex(X+d*2,y,20,'#ffb42a');hex(X+d*2,y-2,12,'#ff9a16')}g.restore()}};nua(-1);nua(1);
  for(let i=0;i<26;i++){const d=i%2?1:-1,t2=s.t*1.6+i;if(i>15)continue;ong(x0+d*(D+90)+(210+60*rand(i))*cos(t2*.8+i*1.7),500+230*sin(t2*.6+i*2.3),.36+.12*rand(i*3),{bay:1,sd:i,dir:sin(t2)>0?-1:1})}
  if(b>.05&&b<.98){at(x0,300+620*b,0,1.2);path('M-14-190H14V0L0 60L-14 0Z','#dfe8f4');path('M0-190H14V0L0 60Z','#a9b9cc');box(-24,-290,48,104,'#a8602f',12);done()}
  // chúa mới nhảy dù
  if(q>0){const y=lerp(-160,430,outCubic(q)),x=x0+D+60+40*sin(s.t*2)*(1-q);if(q<1||s.hit('and gives')<1.6){const m=1-smooth((s.hit('and gives')-1.1)/.4);at(x,y-150,0,m);path('M-150 0C-150-150 150-150 150 0Q112-30 75 0Q38-30 0 0Q-38-30-75 0Q-112-30-150 0Z','#f2476a');path('M-50 0C-50-100 50-100 50 0Q25-20 0 0Q-25-20-50 0Z','#fff1d0');for(const u of[-150,-50,50,150])line(u*.98,0,u*.2,130,'#fff6e0',4);done()}ong(x,y,1.35,{k:LOAI.chua,dir:-1,cuoi:1,mu(){at(12,-52,-.05);poly([[-30,0],[-36,-40],[-14,-20],[0,-50],[14,-20],[36,-40],[30,0]],'#ffd84d');for(const u of[-36,0,36])dot(u,-44+(u?4:-8),6,'#ff5c7a');done()}})}
  // công sức và tiền
  if(c>0){nguoiNuoi(720,1050,1.5,{R:[120,-40+14*sin(s.t*8)],L:[-90,0],buon:w>0?0:1,cam(){box(-60,-60,120,90,'#a8602f',6);for(let i=0;i<5;i++)box(-50+i*22,-74,14,96,'#ffcf7d',3)}});const m=max(0,s.hit('real money')+.2);for(let i=0;i<14;i++){const h=m-i*.09;if(h>0&&h<1.4){at(760+(i-7)*44*h,620-700*h+900*h*h,h*8,abs(cos(h*9))*.9+.1,1);dot(0,0,34,'#e8a01e');dot(0,0,26,'#ffd84d');box(-4,-14,8,28,'#c9862a',3);done()}}for(let i=0;i<3;i++){const h=frac(s.t*1.1+i/3);path(`M${700+i*60} ${600+h*70}c-9 14-10 26 0 28c10-2 9-14 0-28Z`,'#8fe0ff')}}
  if(w>0){burst(400,600,s.hit('But it works'),{n:22,r:300});for(let i=0;i<6;i++){const t2=s.t*2+i;ong(350+170*cos(t2),520+110*sin(t2*1.3),.45,{bay:1,sd:i,dir:sin(t2)>0?-1:1})}}done()},
'vat-nuoi':s=>{
  const b=s.on('Farmers lose',.6,.3,inOut),c=s.on('But nobody',.8,.35,inOut);
  if(b<1){const k=x=>outBack((s.t-x)/.45);camera(lerp(860,1010,s.p*2),560,lerp(1.18,1.04,s.p*2));bg('#6fcdf5','#fdf6d0');clouds(4,{y0:60,y1:230});hills(600,'#9be08a',{seed:9});at(1500,700,0,1.2);path('M-220 0V-190L-110-310L0-350L110-310L220-190V0Z','#c93a3a');path('M-240-180L-116-322L0-364L116-322L240-180L216-168L104-298L0-334L-104-298L-216-168Z','#fff6e0');box(-70,-150,140,150,'#8f2430');line(-70,-150,70,0,'#fff6e0',9);line(70,-150,-70,0,'#fff6e0',9);done();box(-300,690,2600,700,'#6fc96a');luongHoa(790,20,.4,{sd:3});
    bo(500,960,1.35,{nhin:[.8,.1]});ga(1010,985,1.35,{sd:2,mo:abs(sin(s.t*6))});const kk=k(s.at('farm animal')-.5);ong(1420,860-70*abs(sin(s.t*4)),1.75,{dir:-1,cuoi:1,nhin:[.5,.1],bay:0,tren(){box(30,-10,0,0,'#fff')}});// thẻ tai vàng cho cả ba
    if(kk>0)for(const[x,y]of[[816,632],[1090,770],[1330,900-70*abs(sin(s.t*4))]]){at(x,y,.12*sin(s.t*4+x),kk*1.1);box(-34,-26,68,60,'#ffb42a',10);box(-34,-26,68,14,'#ffcf6b',8);dot(0,-14,6,'#8a4a1e');for(let i=0;i<4;i++)box(-20+i*11,2,i%2?4:7,22,'#5b2620');done()}
    for(let i=0;i<8;i++){box(-60+i*290,985,34,190,'#fff6e0',6);if(i<7)for(const y of[1020,1080])box(-60+i*290,y,300,22,'#f2e2c0',4)}done()}
  if(b>0&&c<1)vao(b,'cheo',()=>{camera(960,540,lerp(1.02,1.14,smooth(s.hit('Farmers lose')/2.4)));bg('#4a3f8f','#c98aa8');for(let i=0;i<4;i++)cloud(200+i*520,170+50*(i%2),1.4,'#7a6cae');for(let i=0;i<40;i++){const q=frac(rand(i)+s.t*1.1);line(rand(i*3)*2000,q*1200-80,rand(i*3)*2000-14,q*1200-20,'#bfd0ff88',5)}hills(720,'#5a4a86',{seed:4});box(-300,820,2600,500,'#3f3668');// chuồng trống, người nuôi ngả mũ
    thungOng(1330,950,1.7,{tat:.8,mo:.5,sang:0});at(560,950);box(-190,-210,380,210,'#8f6a86',8);poly([[-230,-200],[0,-340],[230,-200]],'#6a4a70');box(-70,-130,140,130,'#2a1a3f',60);done();nguoiNuoi(940,985,1.75,{buon:1,cui:.12,L:[-60,50],R:[40,40]});for(let i=0;i<3;i++){const q=frac(s.t*.3+i/3);at(640+i*60+30*sin(q*6),700+q*240,q*4);path('M0-30C16-10 14 20 0 34C-14 20-16-10 0-30Z','#ffffff');done()}done()});
  if(c>0)vao(c,'len',()=>{const u=max(0,s.hit('But nobody')),z=lerp(2.1,.94,inOut(u/2.6));camera(960,lerp(700,560,smooth(u/2.4)),z);bg('#ffd35c','#fff0b0');box(-900,330,3800,1800,'#f2b84a');// gà đông tới tận chân trời
    const A=[];for(let j=0;j<9;j++){const zz=.32+j*.13,y=360+j*j*9+j*22;for(let i=-9;i<=9;i++){const x=960+(i+(j%2)*.5)*190*zz*1.15;if(x<-160||x>2080)continue;ga(x,y,zz,{sd:i*3+j,dir:(i+j)%2?1:-1,c:['#ffffff','#ffe9d0','#e8945a','#ffffff'][(i+j*3+40)%4],mo:abs(sin(s.t*7+i+j))})}}
    done()})},
'cung-dia-chi':s=>{
  const b=s.on('Thousands',.6,.4,inOut),c=s.on('and every one',.7,.2,inOut);
  if(b<1){camera(960,lerp(600,520,s.p*3),lerp(1.3,1.1,s.p*3));bg('#ff9a6a','#ffe0a0');rays(960,900,{n:18,r:1900,a:.16});clouds(3,{c:'#fff0e0'});// núi thư, bạn leo lên nhìn
    for(let j=0;j<11;j++)for(let i=0;i<14-j;i++){const x=960+(i-(13-j)/2)*168+30*rand(i+j*9),y=1090-j*64;phongBi(x,y,.95,rand(i*3+j*7)*1.6-.8,{c:(i+j)%2?'#fff1d0':'#ffe3b0'})}
    dom(1010,330,1.0,{look:[-.3,.9],smile:0,open:.3,rh:[90,-20],lh:[-90,60]});done()}
  if(b>0&&c<1)vao(b,'tron',()=>{const u=max(0,s.hit('Thousands'));// băng chuyền: dấu gửi nào cũng y hệt
    camera(960,540,1.05,-.05);bg('#2f2a86','#6a4fc0');for(let i=0;i<9;i++)hex(i*250-60,120+(i%2)*90,90,'#ffffff12',14);for(let r=0;r<3;r++){const y=210+r*350,d=r%2?-1:1;box(-400,y+120,2800,46,'#1b1756');for(let i=0;i<22;i++)dot(frac(i/22+d*s.t*.12)*2700-400,y+143,15,'#5b4fb0');for(let i=0;i<6;i++){const x=frac(i/6+d*(s.t*.16)+r*.07)*2700-400;at(x,y,0,1.45);box(-150,-88,300,176,'#fff1d0',10);box(-150,-88,300,14,'#ffffff',8);for(let k=0;k<3;k++)box(-20,-20+k*30,140-k*24,11,'#d9b48a',4);dauDiaChi(-88,-30,.62);done()}}
    const mx=960+120*sin(u*2),my=520+70*sin(u*1.3);clip(()=>g.arc(mx,my,250,0,TAU),()=>{dot(mx,my,250,'#fff6e0');dauDiaChi(mx,my-10,2.5)});ring(mx,my,256,'#5b2f4a',34);ring(mx,my,256,'#ffcf7d',9);at(mx,my,.8);box(270,-28,420,56,'#5b2f4a',26);done();done()},1010,600);
  if(c>0)vao(c,'phai',()=>{const u=max(0,s.hit('and every one'));// toàn cảnh: mọi sợi đường bay chụm về một tổ
    camera(960,540,lerp(1.25,1,smooth(u/2.6)));bg('#231a6a','#5a3fb0','#ff9a8a');stars({n:60,a:.6});hills(720,'#4a2f8f',{seed:3,amp:70});hills(850,'#33206f',{seed:8,amp:50});box(-300,930,2600,400,'#241650');for(let i=0;i<46;i++){const a=PI*(1.02+.96*rand(i)),R=1300,x=960+cos(a)*R,y=800+sin(a)*R*.72,mx=(x+960)/2+240*(rand(i*3)-.5),my=min(y,500)-120*rand(i*7);g.save();fade(.35);curve(960,810,mx,my,x,y,'#ffd98a',5);g.restore();const q=frac(s.t*.32+rand(i*5)),[px,py]=quad([960,790],[mx,my],[x,y],q);phongBi(px,py,.16+.5*q,q*5+i,{})}glow(960,760,620,'#ffc64d',.75);thungOng(960,980,1.75,{bay:18});const n=s.on('address',.4,.1,outBack);if(n>0){at(960,560-20*sin(s.t*3),0,n);path('M0 60C-70-20-70-110 0-110C70-110 70-20 0 60Z','#f2476a');dot(0,-46,30,'#fff6e0');done()}done()})},
'buc-tuong':s=>{
  const a=s.on('Behind you',1.0,.3,inOut),w=s.at('a wall'),z=smooth((s.t-w+.35)/3.4);
  // quay ghế: vệt sáng ngang, rồi mặt tường
  bg('#120c30');const zz=pow(.055,z)*1.9,Z=max(.105,zz)*(1-.22*smooth((s.t-w-2.8)/4));const T2=tuongThu();camera(960,540,Z,.0+.05*(1-z));
  const nx=ceil1(1/Z*.62)+1,ny=ceil1(1/Z*.6)+1;for(let j=-min(9,ny);j<=min(9,ny);j++)for(let i=-min(9,nx);i<=min(9,nx);i++){const x=i*2000-40,y=j*1240-80;if(abs(x+1000-960)>1000+980/Z||abs(y+620-540)>640+560/Z)continue;g.drawImage(T2,x,y)}
  // hộp duy nhất đầy thư: ở tâm
  glow(960,542,360/pow(Z,.55),'#ffb84a',.75);hopThu(960,540,1.02,{mo:1,k:LOAI.mat,trong(){for(let i=0;i<7;i++)phongBi(-60+i*20,10+16*sin(i*3),.42,sin(i*2)*.6)}});at(960-88,540,-.0,1.02);done();for(let i=0;i<30;i++){const q=frac(s.t*.45+rand(i)),x=960+(rand(i*3)-.5)*170+(rand(i*7)-.5)*380*q,y=560+q*q*900;if(Z>.2)phongBi(x,y,.42,q*5+i,{lat:s.t*3+i})}done();
  // từng dải hộp nhấp sáng lướt qua mặt tường: mỗi hộp một loài
  if(z>.9){const q=(s.t-w-3)/3.6;if(q>0)for(let i=0;i<70;i++){const x=rand(i)*1900+10,y=460+rand(i*3)*440,h=1-abs(q*2300-x-150*rand(i*5))/230;if(h>0){glow(x,y,70*h,['#8fe6ff','#ffb0d0','#b8ff9a','#ffd98a'][i%4],h);box(x-9,y-6,18,12,'#ffffff',3)}}}
  // nhòe khi xoay ghế
  if(a<1||s.t<s.at('Behind you')+.2){const q=1-smooth((s.t-.25)/.75);if(q>0){g.save();fade(q);for(let i=0;i<30;i++)box(-200,i*37,2400,20+22*rand(i+floor(max(0,s.t)*24)),['#1b9a8f','#0c5a60','#c2475f','#ffdf9e','#e8953c'][floor(rand(i*7+floor(max(0,s.t)*24))*5)%5]);g.restore()}}
  // lưng ghế và bóng bạn nhìn lên ở tiền cảnh khi đã lùi xa
  const f=smooth((z-.55)/.4);if(f>0){g.save();fade(f);box(-10,lerp(1180,985,f),1940,200,'#0d0826');at(960,lerp(1300,1010,f));path('M-120 90V-40C-120-110 120-110 120-40V90Z','#1b1440');oval(0,-120,48,54,'#0d0826');done();const v=.5+.5*sin(s.t*2);glow(1130,lerp(1200,880,f),130,'#ffe04a',.6);dom(1130,lerp(1200,860,f),.42,{look:[-.2,-1],open:.6,dir:-1});g.restore()}
  const moi=s.on('One for each',.6,.25,inOut);if(moi<.6)vignette(.55*z+.15,'#080420');const p=s.on('More than twenty',.5,.15);if(p>0&&moi<=0)bigNumber(960,300,'20,000+','',{p,size:230,c:'#fff6e0'});
  // lướt sát mặt tường: mỗi cánh cửa mang hình một loài khác
  if(moi>0)vao(moi,'tron',()=>{const u=max(0,s.hit('One for each'));camera(760+u*250,560-u*22,1.0,.05);bg('#1b1440');const K=[LOAI.nghe,LOAI.xanh,LOAI.dat,LOAI.catla,LOAI.gi,LOAI.a];for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=70+i*350+(j%2)*60,y=130+j*290,k=K[(i*5+j*2)%6];at(x,y,0,1.62);box(-98,-76,196,152,'#120c30',10);box(-92,-70,184,140,['#2f9f92','#c94f6d','#d98a3a','#5b5fc0','#3f8f5a','#a85a9a','#3a86b8'][(i*3+j*2)%7],8);box(-92,-70,184,12,'#ffffff33',6);box(-60,42,120,14,'#120c30',6);done();const h=outBack((u+.35-i*.16-j*.07)/.4);if(h>0)ong(x-6,y-14,(.74+.08*((i+j)%3))*h,{k,sd:i*3+j,dir:(i+j)%2?1:-1,cuoi:.5,nhin:[.4,(j-1.5)*.2]})}for(let i=0;i<3;i++)glow(300+i*600+u*250,500,420,'#ffb84a',.13);done();vignette(.4,'#080420')},960,520)},
'hop-trong':s=>{
  const b=s.on('The others',.6,.3,inOut),c=s.on('And silence',.7,.35,inOut);
  if(b<1){camera(960,560,lerp(1.3,1.12,s.p*3),-.04);g.drawImage(tuongThu(),-300,-200,2600,1612);phuSang('#120c30',.35);glow(960,480,700,'#ffb84a',.8);hopThu(960,470,3.1,{mo:1,trong(){for(let i=0;i<9;i++)phongBi(-70+i*17,6+20*sin(i*3),.5,sin(i*2)*.7)}});for(let i=0;i<44;i++){const q=frac(s.t*.55+rand(i));phongBi(960+(rand(i*3)-.5)*440+(rand(i*7)-.5)*900*q,560+q*q*800,.8+.4*rand(i),q*5+i,{lat:s.t*3+i,c:i%2?'#fff1d0':'#ffe3b0'})}done()}
  if(b>0&&c<1)vao(b,'phai',()=>{const u=max(0,s.hit('The others'));// lướt dọc dãy hộp im lặng
    camera(960+u*160,540,1);bg('#120c30');for(let j=0;j<3;j++)for(let i=0;i<7;i++)hopThu(230+i*430,180+j*350,2.0,{c:mix(['#2f9f92','#c94f6d','#d98a3a','#5b5fc0','#3f8f5a','#a85a9a'][(i*2+j)%6],'#3a3560',.4),k:[LOAI.xanh,LOAI.dat,LOAI.catla,LOAI.nghe,LOAI.gi,LOAI.dat][(i+j*2)%6],bui:1});for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.05);g.save();fade(.4);dot(rand(i*3)*2300,1100-q*1100,5,'#d8d3e6');g.restore()}const nx=520+u*330;at(nx,365,0,.9);for(let i=0;i<4;i++)for(const d of[-1,1])curve(0,0,d*50,-40+i*18,d*84,-6+i*22+8*sin(s.t*12+i),'#0b0720',7);dot(0,-6,30,'#0b0720');dot(-10,-10,5,'#fff');dot(10,-10,5,'#fff');done();denPin(nx+120,470,860,.62,'#0a0622');done()});
  if(c>0)vao(c,'tron',()=>{const u=max(0,s.hit('And silence')),mo=smooth((u-.35)/.7),n=s.on('nobody was',.6,.2);// trong lòng một hộp thư nhìn ra
    camera(960,540,lerp(1.12,1,smooth(u/3)));bg('#0d0826');poly([[-60,-60],[1980,-60],[1430,300],[490,300]],'#2a2458');poly([[-60,1140],[1980,1140],[1430,780],[490,780]],'#3a3270');poly([[-60,-60],[490,300],[490,780],[-60,1140]],'#1f1a48');poly([[1980,-60],[1430,300],[1430,780],[1980,1140]],'#1b1640');
    box(490,300,940,480,'#0a0620');clip(()=>g.rect(490,300,940,480),()=>{box(490,300,940*mo,480,'#ffd98a');glow(960,540,600*mo,'#fff3b0',.9);if(mo>.2){dom(960,lerp(1000,590,mo),1.35,{look:[.6*sin(u*2),.5],smile:-.2,open:.2,lh:[-120,10],rh:[120,10]})}});if(mo<1)box(490+940*mo,300,940*(1-mo),480,'#4a4490');if(mo>0){g.save();fade(.35*mo);poly([[490,780],[1430,780],[1980,1140],[-60,1140]],'#ffd98a');g.restore()}
    // mạng nhện, bụi, một con ong xanh nhỏ ở góc: không ai đếm
    for(let i=0;i<7;i++)line(1980,-60,1500+i*20,60+i*110,'#ffffff44',4);for(let j=1;j<5;j++){g.beginPath();for(let i=0;i<7;i++){const x=lerp(1980,1500+i*20,j/5),y=lerp(-60,60+i*110,j/5);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#ffffff44',4)}for(let i=0;i<9;i++)xu(120+rand(i)*1700,930+rand(i*3)*120,34,18,'#5b5490',9,.2,i);
    ong(lerp(330,470,n),900,lerp(1.8,2.05,n),{k:LOAI.xanh,dir:1,di:n<1?n*90:0,mi:.75-.6*n,cuoi:-.2,nhin:[.8,-.6],cup:.5-.5*n});if(n>0){// que tính chưa có vạch nào
      at(1530,830,.05);box(-170,-120,340,230,'#8a5a3a',10);box(-154,-104,308,198,'#1f4a40',6);for(let i=0;i<3;i++)line(-120,-56+i*56,120,-56+i*56,'#ffffff33',4);xu(-60,40,30,8,'#ffffffaa',7,.2);box(100,96,60,14,'#fff6e0',5);done()}
    done();vignette(.35,'#050214')},960,540)},
});
// dấu địa chỉ gửi: hình tổ sáp với con ong mật
function dauDiaChi(x,y,s){at(x,y,0,s);hex(0,0,80,'#f2476a',9);hex(0,0,64,'#f2476a',4);oval(0,14,20,34,'#f2476a');for(let i=0;i<3;i++)box(-18,2+i*14,36,5,'#fff1d0');oval(-30,-10,24,13,'#f2476a',.4);oval(30,-10,24,13,'#f2476a',-.4);dot(0,-26,13,'#f2476a');done()}
KZ.enter({'ba-la-thu':{type:'push',dir:'up',len:.55},'mo-ho-so':{type:'wipe',dir:'up',len:.55},'bieu-do':{type:'zoom',x:960,y:560,len:.6},'chia-dan':{type:'push',dir:'left',len:.6},'cung-dia-chi':{type:'wipe',dir:'up',len:.5},'buc-tuong':{type:'cut'},'hop-trong':{type:'zoom',x:960,y:540,len:.6}});

// ==== src/60-mat-tich.js
// ---------- CHƯƠNG 7: NHỮNG ĐỨA VẮNG MẶT ----------
// hoa cà chua treo ngược: cánh vàng cong ngược, ống nhị chúc xuống
function hoaCa(x,y,s,rot=0,o={}){at(x,y,rot,s);curve(0,-60,-10,-130,-60,-190,'#4f9f5f',13);for(let i=0;i<5;i++){at(0,-46,-1.5+i*.75);path('M0 0C-14-24-12-62 0-86C12-62 14-24 0 0Z',i%2?'#4f9f5f':'#66b86f');done()}for(let i=0;i<6;i++){at(0,-34,-1.75+i*.7);path('M0 8C-34-20-36-84 0-128C36-84 34-20 0 8Z',i%2?'#ffd92e':'#ffc21f');path('M0 0L0-100','#fff0a0',4);done()}path('M-30-40C-38 10-22 84 0 112C22 84 38 10 30-40Z','#ff9d1f');path('M4-40C14 10 14 70 0 112C22 84 38 10 30-40Z','#e87a12');for(const u of[-14,0,14])line(u,-34,u*.35,90,'#c9661099',4);if(o.phan)glow(0,120,60,'#fff0a0',.7);done()}
// chó sói ngồi, mặt nhìn thẳng
function soi(x,y,s,o={}){const {c='#7a7fa8',look=[0,0],dir=1,sd=0,ha=0,mood=.5}=o;at(x,y,0,s*dir,s);softShadow(0,4,130,20,.4);curve(70,-30,150,-20,150+10*sin(T*3+sd),-110,c,40);path('M-90 0C-110-150-60-230 0-240C70-230 110-120 96 0Z',c);path('M-46 0C-60-110-36-170 0-176C40-168 52-90 44 0Z',lite(c,.4));for(const d of[-1,1])box(d*42-20,-70,40,74,dark(c,.12),18);
  at(0,-270,.08*sin(T*1.4+sd));for(const d of[-1,1]){path(`M${d*24}-60L${d*78}-142L${d*88}-30Z`,dark(c,.18));path(`M${d*42}-60L${d*72}-116L${d*76}-42Z`,'#d98aa0')}path('M-92-20C-96-84-50-96 0-96C50-96 96-84 92-20C84 24 40 60 0 78C-40 60-84 24-92-20Z',c);path('M-60 0C-40-30-14-10 0 10C14-10 40-30 60 0C50 40 24 66 0 78C-24 66-50 40-60 0Z',lite(c,.62));eyes(0,-26,17,{gap:3.7,look,iris:'#2a1f0a',c:'#ffe27a',seed:sd,mood});path('M-17 32Q0 22 17 32Q10 52 0 54Q-10 52-17 32Z','#2a1430');mouth(0,62,30,{smile:-.1,open:ha});done();done()}
function poodle(x,y,s,r=0){at(x,y,r,s);const p=(a,b,q)=>{for(let i=0;i<8;i++)dot(a+cos(i*.785)*q*.62,b+sin(i*.785)*q*.62,q*.5,i%2?'#fff4fb':'#ffe0ef');dot(a,b,q*.8,'#fff4fb')};line(-60,0,-96,-46,'#ffd0e4',12);p(-100,-54,24);for(const u of[-46,-20,34,58]){line(u,20,u,84,'#ffd0e4',14);p(u,72,18)}p(-20,6,58);p(44,-10,46);oval(76,-70,34,30,'#ffe0ef');p(64,-104,36);for(const d of[-1,1])p(66+d*30,-62,20);oval(100,-58,18,13,'#ffe0ef');dot(114,-62,7,'#3a1430');eye(82,-74,8,{look:[.5,0]});curve(94,-46,102,-38,110,-46,'#3a1430',4);path('M50-36Q74-22 98-34','none');box(50,-38,44,10,'#f2476a',5);done()}
// thân cây khô cắt dọc, bên trong có các ngăn trứng
function thanKho(x,y,h,w,o={}){const {n=4,rot=0,c='#a8744a',ve}=o;at(x,y,rot);box(-w/2,-h,w,h,c,w*.2);box(w*.2,-h,w*.3,h,dark(c,.2),w*.15);box(-w*.27,-h+w*.2,w*.54,h-w*.3,'#4a2620',w*.24);for(let i=0;i<n;i++){const yy=-w*.35-i*w*.72;oval(0,yy,w*.2,w*.2,'#ffb42a');oval(-w*.04,yy-w*.05,w*.1,w*.08,'#ffd97a');oval(w*.02,yy-w*.22,w*.1,w*.05,'#fff6e2',-.3);line(-w*.27,yy-w*.36,w*.27,yy-w*.36,'#8fd08a',w*.07)}if(ve)ve();done()}
// miếng vải ghép: 28 ô trên một tấm chăn đồng quê
const KZQUILT=Array.from({length:28},(_,i)=>[190+(i%7)*256+22*(rand(i)-.5),160+floor(i/7)*254+18*(rand(i*3)-.5)]);
KZ.film({
'mot-phan-tu':s=>{
  const b=s.on('That does not',.8,.35,inOut),off=clamp((s.t-s.at('about a quarter')+.1)/2.6);
  if(b<1){bg('#0c0838','#251a78','#5a3aa8');stars({n:110});const z=smooth(s.t/4.6);camera(lerp(1160,960,z),lerp(420,540,z),lerp(1.45,1,z));const X=1120,Y=690,R=600;earth(X,Y,R,{spin:.2+s.t*.02,sea:'#1c4fb0',land:'#2f9a6a',clouds:.35});
    // mỗi đốm đèn là một nhóm loài; cứ bốn đốm thì một đốm tắt
    for(let i=0;i<190;i++){const la=(rand(i)-.5)*2.7,lo=frac(rand(i*3+1)+s.t*.012)*PI-PI/2,x=X+sin(lo)*cos(la)*R*.96,y=Y+sin(la)*R*.96;const tat=i%4===0?smooth((off*1.25-rand(i*7))/.12):0,c=['#ffe27a','#8fffd0','#ffb0d8','#9fd8ff'][i%4+floor(i/4)%2&3];if(tat<1){glow(x,y,46*(1-tat),c,.8*(1-tat));dot(x,y,9*(1-tat)+1,'#fffbe0')}if(tat>0){ring(x,y,11,'#0c0838',5);const q=tat<1?tat:0;if(q)ring(x,y,11+46*q,c,4*(1-q)+.5)}}
    done();vignette(.35,'#050220')}
  if(b>0)vao(b,'tron',()=>{const u=max(0,s.hit('That does not'));camera(lerp(900,1010,smooth(u/6)),540,1.06);bg('#0b2a3f','#0f4a52','#1b6a60');for(let i=0;i<9;i++){const x=i*250-60;box(x,-100,70+40*(i%3),1300,'#0d3a48');}for(let i=0;i<5;i++){const x=i*480-90+60*rand(i);path(`M${x} 1200C${x+40} 700 ${x+20} 300 ${x+50}-100H${x+190}C${x+200} 300 ${x+190} 700 ${x+260} 1200Z`,i%2?'#1f4a4a':'#24565a');path(`M${x+130}-100H${x+190}C${x+200} 300 ${x+190} 700 ${x+260} 1200H${x+180}C${x+150} 700 ${x+140} 300 ${x+130}-100Z`,'#12333c')}
    box(-300,900,2600,400,'#0f3f3a');for(let i=0;i<30;i++)hoa(i*74-60,1010+20*(i%3),.8,[0,3,5,2][i%4],{h:110+60*rand(i),sd:i});
    // đèn pin quét: chỗ nào sáng thì ong đã nấp mất
    const bx=960+720*sin(u*1.25-.9),by=520+70*sin(u*2.1);const CH=[[330,560,LOAI.xanh],[800,430,LOAI.dat],[1230,600,LOAI.nghe],[1650,440,LOAI.catla]];
    const lo=CH.map(([x])=>smooth((abs(bx-x)-250)/130));CH.forEach(([x,y,k],i)=>{ong(x+(i%2?-1:1)*20,y+lerp(150,-60,lo[i]),1.35,{k,dir:i%2?-1:1,nhin:[bx>x===(i%2===0)?.9:-.7,.1],cuoi:.3,sd:i,bay:0})});
    CH.forEach(([x,y],i)=>{leafy(x,y+290,.95,.04*sin(s.t*2+i),{a:'#1f7a5f',b:'#2fa06a',n:8})});
    denPin(bx,by,430,.86,'#040f2a');g.save();fade(.22);poly([[1040,1300],[1120,1300],[bx+250,by+40],[bx-250,by-40]],vgrad(1200,by,'#fff6c8','#fff6c800'));g.restore();
    CH.forEach(([x,y],i)=>{if(lo[i]<.5||abs(bx-x)<420)return;const d=i%2?-1:1,ex=x+d*20+d*110,ey=y-64;for(const e of[-14,20]){oval(ex+e,ey,11,16*(1-blink(s.t,i)),'#ffe27a');dot(ex+e+(bx>x?4:-4),ey,6,'#0b0720')}});
    at(1080,1130+10*sin(s.t*3),atan2(by-1130,bx-1080)+PI/2);box(-46,-190,92,60,'#ffcf5c',10);box(-34,-140,68,260,'#f2476a',18);box(6,-140,28,260,'#c9304f',14);tayBan(0,60,1.25,0,{co:.85});done();done()},1120,560)},
'gap-nhan-vien':s=>{
  const b=s.on('About three',1.6,.35,inOut),e=s.on('and each mother',.9,.3,inOut);
  // máy hạ từ đồng hoa xuống lòng đất, rồi áp vào một bà mẹ đang đào
  camera(lerp(lerp(960,1000,b),1180,e),lerp(lerp(470,1330,b),1560,e),lerp(lerp(lerp(1.16,1.04,s.p*4>1?1:s.p*4),.94,b),1.9,e));box(-600,-700,3200,1700,vgrad(-500,900,'#4fc4e8','#bff3ff','#fff6d0'));for(let i=0;i<5;i++)cloud(frac(i/5+s.t*.01)*2700-400,-40+70*(i%3),1.2);hills(640,'#a8e08a',{seed:5,base:1000});hills(740,'#7fcf7a',{seed:9,amp:40,base:1000});datCat(900,{co:'#4fb86a',da:40});for(let i=0;i<20;i++)hoa(-100+i*112,900,.75,[0,1,3,5,2][i%5],{h:120+80*rand(i),sd:i});
  // ba nhân viên lạ ló ra sau bờ cỏ, ba món đồ bị gạch
  [[420,LOAI.xanh,1],[960,LOAI.dat,1],[1500,LOAI.catla,1]].forEach(([x,k,d],i)=>{const h=outBack((s.t-.1-i*.18)/.5);ong(x-20,lerp(980,762+10*sin(s.t*3+i),h),1.75,{k,dir:d,nhin:[.5,-.3],cuoi:.5,sd:i})});
  const M=[['no hive',420,()=>thungOng(0,100,.62,{khongBong:1})],['no queen',960,()=>{poly([[-80,50],[-96,-50],[-40,0],[0,-76],[40,0],[96,-50],[80,50]],'#ffd84d');box(-80,40,160,26,'#e8a01e',6);for(const u of[-96,0,96])dot(u,u?-54:-80,13,'#ff5c7a')}],['no honey',1500,()=>{box(-62,-60,124,140,'#ffb42a',26);box(-62,-60,40,140,'#ffd97a',20);box(-70,-86,140,34,'#f2476a',10);hex(0,14,30,'#fff1d0')}]];
  M.forEach(([a,x,ve],i)=>{const h=s.hit(a);if(h<-.35||b>.9)return;const k=outBack((h+.35)/.35),f=max(0,h-.35);at(x,390+1500*f*f,.5*f*(i-1),k*1.25);ve();const g1=outCubic((h-.05)/.2);if(g1>0){line(-90,-90,-90+180*g1,-90+180*g1,'#f2394f',22)}done()});
  // bốn ngôi nhà: ba dưới đất, một trong thân cây
  if(b>.02){[[560,LOAI.dat,1],[1180,LOAI.xanh,2],[1760,LOAI.catla===0?0:LOAI.dat,3]].forEach(([x,k,j],i)=>{const D=520+90*(i%2);oval(x,896,86,26,'#c98a5e');oval(x,890,30,10,'#2a1020');g.beginPath();g.moveTo(x,890);g.bezierCurveTo(x+50,1040,x-60,1180,x+(i%2?10:-20),900+D);pen('#2a1020',84);g.beginPath();g.moveTo(x-10,900);g.bezierCurveTo(x+40,1040,x-70,1180,x+(i%2?0:-30),900+D-6);pen('#4a2030',46);for(let q=0;q<3;q++){const d=q%2?1:-1,cx=x+d*150,cy=1130+q*130+(i%2)*20;g.beginPath();g.moveTo(x-10,cy-40);g.lineTo(cx,cy);pen('#2a1020',46);oval(cx,cy,74,58,'#2a1020');oval(cx,cy+16,40,34,'#ffb42a');oval(cx-10,cy+4,18,12,'#ffe08a');oval(cx+4,cy-20,22,9,'#fff6e2',-.2)}});
    // thân cây khô bên trái: nhà thứ tư
    thanKho(170,930,760,170,{n:6,ve(){ong(6,-660,1.0,{k:LOAI.catla,rot:-1.4,chan:'treo',cuoi:.5})}});
    ong(536,1370,1.25,{k:LOAI.dat,rot:1.2,chan:'treo',di:s.t*30,cuoi:.2});ong(1700,1290,1.2,{k:LOAI.dat,rot:-1.2,dir:1,chan:'treo',phan:1,cuoi:.6});
    const dg=s.t*7;ong(1190,1500+6*sin(dg),1.5,{k:LOAI.xanh,rot:1.25+.08*sin(dg),chan:'treo',nhin:[.6,.2],may:.4,mi:.1,cuoi:.1,taTay:[78+16*sin(dg),40+24*cos(dg)]});for(let i=0;i<16;i++){const q=frac(s.t*1.1+rand(i)),a=-.4-2.2*rand(i*3);blob(1220+cos(a)*(40+190*q),1640+sin(a)*(30+170*q)+150*q*q,12*(1-q)+3,i%2?'#c98a68':'#8f5a5c',{seed:i,t:0})}}
  done();if(b>.5)vignette(.3*b,'#1a0618')},
'ca-chua':s=>{
  const b=s.on('A honey bee',.7,.3,inOut),r=s.at('and shakes'),rung=smooth((s.t-r+.1)/.25)*(1-smooth((s.t-s.at('A honey bee')+.2)/.4));
  const nen=(z)=>{bg('#1f8f6a','#5fc27a','#d9f7a0');g.save();fade(.55);for(let i=0;i<9;i++)glow(rand(i)*1900,rand(i*3)*1000,190,i%2?'#e8ffb0':'#8fe8a0',.5);g.restore();for(const[x,y,q]of[[180,330,230],[1780,240,200],[1650,900,170],[250,960,150]]){dot(x+12,y+14,q,'#b9283a');dot(x,y,q*.98,'#f2473d');dot(x-q*.32,y-q*.36,q*.34,'#ff8f7a');for(let i=0;i<5;i++){at(x,y-q*.86,i*1.257);path('M0 0C-16-20-10-60 0-80C10-60 16-20 0 0Z','#3f9d4f');done()}}curve(-60,60,900,-70,1980,130,'#3f8f4f',34);curve(-60,54,900,-76,1980,124,'#66b86f',12)};
  const k=s.t-r;const R=rung>0?[7*rung*sin(s.t*95),5*rung*cos(s.t*83)]:[0,0];
  if(b<1){camera(960+R[0],lerp(lerp(560,430,smooth((s.t-.5)/1.6)),570,smooth((s.t-r)/.8))+R[1],lerp(lerp(.86,1.5,smooth((s.t-.5)/1.6))+.3*smooth((s.t-2)/2.4),1.02,smooth((s.t-r+.3)/1)),lerp(.05,-.05,smooth(s.t/3)));nen();
    const x=930+R[0]*2,y=430+R[1]*2;hoaCa(x,y,2.5,.08+.05*sin(s.t*2.2),{});{const nong=smooth((s.t-2)/1.5)*(1-rung*.4);glow(820,690,420,'#ffb04a',.55*nong*(.8+.2*sin(s.t*12)))}// ong nghệ ôm ống nhị, treo ngược
    const v=smooth(s.t/1.5);ong(lerp(-300,820,v)+R[0]*2.4,lerp(900,690,v)+R[1]*2.6,2.75,{k:LOAI.nghe,rot:lerp(-.2,-.62,v),bay:v<1?1:0,chan:'treo',taTay:[92,-40],nhin:[.6,-.4],mi:.1+.45*rung,may:.6*rung,cuoi:.3,phan:.4+.6*smooth(k/1.5),sd:3});
    if(rung>0){for(let i=0;i<3;i++){const q=frac(s.t*3+i/3);g.save();fade((1-q)*.7*rung);ring(840,640,300+190*q,'#fff6c8',10*(1-q)+1,-.5+PI,.7+PI);ring(840,640,300+190*q,'#fff6c8',10*(1-q)+1,-.7,.5);g.restore()}}
    if(k>0)for(let i=0;i<110;i++){const t0=rand(i)*1.4,q=k-t0;if(q<0||q>1.6)continue;dot(x-20+(rand(i*3)-.5)*340*(.3+q)+20*sin(q*8+i),y+270+q*q*330+60*q,5+8*rand(i*7),i%3?'#fff0a0':'#ffd23d')}done()}
  if(b>0)vao(b,'phai',()=>{const u=max(0,s.hit('A honey bee')),n=u>1.05;camera(960,540,1.08,.04);nen();const x=1010+4*sin(s.t*8),y=360;hoaCa(x,y,2.3,-.06);const keo=n?0:14*sin(s.t*19);ong(lerp(1420,1190,outCubic(u/.4))+keo,650+(n?130:0),2.35,{dir:-1,rot:n?0:.5,chan:n?'treo':'treo',bay:n?1:0,taTay:n?null:[84,-34],nhin:n?[.9,-.6]:[.6,-.4],may:n?-.8:.7,mi:.05,cuoi:n?-.5:-.2,dauR:n?.1*sin(u*9):0});if(!n)for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);path(`M${1360+i*22} ${470-q*60}c-9 14-10 26 0 28c10-2 9-14 0-28Z`,'#bff0ff')}ong(500,760,1.5,{k:LOAI.nghe,cuoi:.8,phan:1,bay:1,nhin:[.8,-.2]});done()})},
'hieu-qua':s=>{
  const b=s.on('Extra visits',.8,.35,inOut);
  if(b<1){camera(lerp(1240,1040,smooth(s.t/4)),lerp(780,640,smooth(s.t/4)),lerp(1.3,.86,smooth(s.t/4)),lerp(-.12,0,smooth(s.t/4)));g.drawImage(ruongTren('41',['#ffd35c','#5fb86a','#e88a5c','#8fd08a','#b99ae0','#f2b84a','#4fae9c']),-280,-200);
    // 41 cánh đồng được ghim, mỗi ghim bật lên khi máy bay ngang
    for(let i=0;i<41;i++){const x=-60+(i%9)*270+90*(rand(i)-.5),y=-20+floor(i/9)*300+90*(rand(i*3)-.5),h=s.t-.15-i*.075,k=outBack(h/.35);if(k<=0)continue;oval(x+16,y+8,28,12,'#143a2a66');at(x,y-(h<.3?120*(1-h/.3):0),0,k*1.15);path('M0 0C-44-54-46-108 0-112C46-108 44-54 0 0Z',i%3?'#f2476a':'#ff8a2b');dot(0,-70,24,'#fff6e0');done()}
    for(let i=0;i<6;i++){const q=frac(i/6+s.t*.07);ongS(q*2500-280,120+i*210+50*sin(q*9),.62,PI/2+.3*cos(q*9),{k:[LOAI.nghe,LOAI.xanh,LOAI.dat][i%3],ph:floor(s.t*16+i)%2})}done()}
  if(b>0)vao(b,'cheo',()=>{const u=max(0,s.hit('Extra visits')),n=clamp((u-.9)/2.6),m=clamp((s.t-s.at('honey bees')+1.0)/1.2);camera(960,560,lerp(1.18,1,smooth(u/3)));bg('#ffb36b','#ffe3a0','#8fe0e8');dot(960,300,130,'#fff6d0');glow(960,300,520,'#fff0b0',.8);hills(760,'#8fd08a',{seed:3});box(-300,860,2600,500,'#4fae6a');
    // hai cây táo: ong hoang bên trái, ong mật bên phải
    [[500,1],[1420,0]].forEach(([x,hoang])=>{path(`M${x-60} 960C${x-30} 760 ${x-40} 640 ${x-26} 480H${x+30}C${x+34} 640 ${x+30} 780 ${x+70} 960Z`,'#8a4f3f');for(const[a,c,r]of[[-190,430,150],[190,430,150],[-90,290,160],[100,290,160],[0,420,180]])dot(x+a+8,c+14,r,'#2f8a55');for(const[a,c,r]of[[-190,430,142],[190,430,142],[-90,290,152],[100,290,152],[0,410,172]])dot(x+a,c,r,'#4fb86f');for(let i=0;i<5;i++)oval(x-180+i*90,300+30*(i%2),44,22,'#7fd88a',-.4);
      const N=hoang?12:6;for(let i=0;i<N;i++){const a=i*2.4,r=60+230*sqrt((i+.4)/N),X=x+cos(a)*r,Y=370+sin(a)*r*.62,k=outBack(((hoang?n:m)*1.25-(i/N))/.2);if(k<=0){at(X,Y,0,.36);dauHoa(0,'#ffffff',0,i);done()}else QUA.tao(X,Y,.86*k)}
      for(let i=0;i<(hoang?5:5);i++){const q=s.t*(1.1+.2*(i%2))+i*1.3;ong(x+(300+40*(i%2))*cos(q),400+210*sin(q*1.2),.66,{k:hoang?[LOAI.nghe,LOAI.xanh,LOAI.dat,LOAI.catla,LOAI.gi][i]:LOAI.mat,bay:1,dir:sin(q)>0?-1:1,sd:i,cuoi:.7})}});
    // hai giỏ táo dưới gốc: đầy gấp đôi
    [[500,n,2],[1420,m,1]].forEach(([x,q,h])=>{const k=smooth((q-.7)/.3);for(let j=0;j<h*2;j++)for(let i=0;i<5-floor(j/2);i++)if(k*1.3-.1*j-.05*i>.1)QUA.tao(x-116+i*58+(j%2)*28+floor(j/2)*20,900-j*46,.74);path(`M${x-170} 880H${x+170}L${x+130} 1010H${x-130}Z`,'#c98a4a');for(let i=0;i<3;i++)line(x-160+i*8,906+i*34,x+160-i*8,906+i*34,'#8a5a2f',7)});done()})},
'khong-ai-chia':s=>{
  const d=s.at('wild nest'),k=smooth((s.t-d-.2)/1.3);camera(lerp(1000,900,s.p),lerp(640,560,s.p),lerp(1.22,1.02,s.p));box(-600,-400,3200,1000,vgrad(-100,560,'#0b0f3a','#2a2a78','#5a4aa0'));stars({n:70});moon(360,130,70);hills(470,'#1f2a5e',{seed:3,base:700});datCat(560,{co:'#2a6a5a',a:'#6a4a68',b:'#3a2450',d:'#1f1238',da:30});
  // tổ ong nghệ dưới đất: các ô tròn tắt dần
  curve(1330,560,1390,640,1130,760,'#1a0c28',74);oval(930,850,430,210,'#1a0c28');oval(930,846,404,190,'#2f1838');glow(930,840,420,'#ffb42a',.75*(1-k));for(let i=0;i<22;i++){const a=i*2.4,r=28*sqrt(i)*2.1,x=930+cos(a)*r*1.35,y=850+sin(a)*r*.6,t0=clamp((k*1.3-rand(i))/.25);dot(x+4,y+6,44,'#1a0c28');dot(x,y,42,mix('#e8953c','#4a3a5e',t0));dot(x-6,y-8,28,mix('#ffd97a','#5a4a70',t0));if(t0>0&&t0<1)puff(x,y-20,t0*.8,{r:50,c:'#b9a8d8',dur:.8})}
  ong(850,830,1.75,{k:LOAI.nghe,mi:.15+.85*k,cuoi:lerp(.2,-.6,k),nhin:[.5,.3],nhau:0,cup:.4+.4*k,may:-.6,nhay:k<.9?1:0});
  // người nuôi ong đi ngang phía trên với đèn, không hay biết
  const x=lerp(2050,520,smooth((s.t-.3)/(5.6)));glow(x-120,440,260,'#ffd98a',.7);nguoiNuoi(x,562,.92,{dir:-1,di:s.t*1.3,R:[96,-16],cam(){line(0,0,0,34,'#2a1430',5);box(-24,34,48,58,'#ffd98a',10);box(-28,28,56,10,'#5b2f4a',4);box(-28,88,56,12,'#5b2f4a',4)}});for(let i=0;i<14;i++)path(`M${i*150-40} 552q10-30 24-${40+16*(i%3)}q2 26-4 ${40+16*(i%3)}Z`,'#3f8a6a');done();vignette(.4,'#050220')},
'ba-muoi-bang':s=>{
  const a=s.at('twenty-eight'),c=s.at('By twenty'),d=s.at('down to thirteen'),e=s.on('Almost nine',.7,.35,inOut),GIU=[2,3,4,9,10,11,16,17,8,12,18,23,24];
  if(e<1){const z=smooth(s.t/2.8);camera(lerp(1230,960,z),lerp(420,540,z),lerp(1.9,1,z),lerp(.12,0,z));bg('#1a1450','#2a1f70');// tấm chăn ghép 28 mảnh nhìn từ trên
    for(let i=0;i<28;i++){const[x,y]=KZQUILT[i],giu=GIU.includes(i),t0=giu?0:smooth((s.t-c-.25-((i*11)%28)*.075)/.3),M=['#5fb86a','#e8a83a','#d9688a','#4fae9c','#8a7ae0','#e88a5c'][(i*5)%6],r=.05*(rand(i)-.5);at(x,y,r);box(-122,-121,250,248,'#0c0830',10);box(-126,-126,250,248,mix(M,'#2f2860',t0*.86),10);for(let q=0;q<5;q++)line(-100+q*50,-110,-100+q*50,108,alpha(t0<.5?'#ffffff':'#8a80c0',.13),7);g.save();g.setLineDash([14,12]);g.beginPath();g.roundRect(-112,-112,222,220,6);pen(alpha('#ffffff',.5-.3*t0),4);g.restore();done();if(t0<1){glow(x,y,130*(1-t0),'#ffe27a',.65*(1-t0));ongS(x+16*sin(s.t*2+i),y+12*cos(s.t*2.3+i),.98*(1-t0)+.01,.5*sin(s.t*1.3+i)+i,{k:LOAI.gi,ph:floor(s.t*14+i)%2})}if(t0>0&&t0<1)puff(x,y,t0,{r:120,c:'#8a80c0',dur:1})}
    done();const n=s.t<d-.1?28:13,p=s.t<d-.1?s.on('twenty-eight',.4,.1)*(1-smooth((s.t-c)/.3)):s.on('thirteen',.4,.1);if(p>0){at(960,540);const q=outBack(p);at(0,0,-.03,q);box(-190,-138,392,288,'#0c083088',40);box(-196,-146,392,288,n===28?'#f2476a':'#5b4fc0',40);text(0,8,String(n),260,{c:'#ffffff',w:900,qa:p>.9&&e<=0});done();done()}vignette(.25,'#0a0530')}
  if(e>0)vao(e,'len',()=>{const u=max(0,s.hit('Almost nine')),X0=lerp(1500,1390,smooth(u/3));{const z=smooth((u-.9)/1.8);camera(lerp(960,1180,z),lerp(560,610,z),lerp(1.04,1.75,z),-.03*z)}bg('#ff9a7a','#ffcf8a','#fff0c0');dot(300,330,130,'#fff6d8');hills(720,'#c9688a',{seed:3});hills(840,'#8f4a86',{seed:8,amp:40});
    // mười con đậu dọc cành, chín con tan thành bụi
    curve(-60,760,900,640,1980,790,'#5b3040',44);curve(-60,750,900,630,1980,780,'#8a5060',14);for(let i=0;i<10;i++){const x=130+i*186,y=lerp(740,700,sin(i/9*PI))-56,h=u-.35-((i*7)%10)*.13;if(i===6){ong(x,y-14,1.35,{k:LOAI.gi,nhin:[sin(u*2.2)*.9,-.1],cuoi:lerp(.3,-.6,smooth((u-1)/.6)),may:-.5,dir:1});continue}if(h<0)ong(x,y,1.02,{k:LOAI.gi,sd:i,cuoi:.5,dir:i%2?1:-1});else if(h<.9)for(let q=0;q<16;q++)dot(x+(rand(i*20+q)-.5)*130+80*h*(rand(q)-.2),y-20+(rand(i*9+q)-.5)*80-150*h*rand(q*3),10*(1-h/.9),q%3?'#f7cf4a':'#5b3040')}done()})},
'ao-long':s=>{
  const b=s.on('Where extreme',.7,.35,inOut),an=smooth((s.t-s.at('in a world'))/2.2);
  if(b<1){const hy=lerp(330,240,an);camera(960,lerp(600,540,s.p*2),lerp(1.2,1.04,s.p*2));bg('#ff6a3d','#ff9d4a','#ffe08a');sun(1390,hy,lerp(150,270,an),{halo:2.0});hills(640,'#e0703f',{seed:4});hills(760,'#b9483f',{seed:9,amp:40});box(-300,880,2600,500,'#8f3040');for(let i=0;i<9;i++)hoa(i*240-20,1000,1.1,[0,3,1][i%3],{heo:.8*an,h:180,sd:i});for(let i=0;i<5;i++){g.save();fade(.35*an);g.beginPath();for(let x=-60;x<=1980;x+=30)x<0?g.moveTo(x,760+i*50):g.lineTo(x,760+i*50+10*sin(x*.02+s.t*5+i));pen('#ffe0a0',7);g.restore()}
    // áo lông thú dày cộp, quạt giấy
    ong(700,650,3.5,{k:LOAI.nghe,mi:.1+.4*an,cuoi:lerp(.5,-.4,an),ha:.7*an,nhin:[.6,-.5],may:-.7*an,cup:.7*an,tren(){for(let i=0;i<15;i++){const a=PI*(.86+.42*i/14)+.0;xu(14+cos(-a+PI*.02)*46,-14-sin(a-PI)*-46,15,14,'#fff4e0',9,.16,i)}xu(52,8,20,46,'#fff4e0',18,.14,4);xu(48,4,12,34,'#ffe3c0',12,.12,6)}});for(let i=0;i<6;i++){const q=frac(s.t*.9+i/6);if(an>.2)path(`M${880+i*34} ${400+q*170}c-13 22-15 40 0 42c15-2 13-20 0-42Z`,'#bff0ff')}done()}
  if(b>0)vao(b,'trai',()=>{const u=max(0,s.hit('Where extreme')),w=lerp(-300,1500,smooth((u-.2)/3));camera(960,540,1.0);g.drawImage(ruongTren('nong',['#5fb86a','#8fd08a','#4fae9c','#6fc27a']),-300,-300);// sóng nóng tràn qua bản đồ, ong bên trong biến mất, vài con dạt lên núi
    clip(()=>{g.moveTo(-200,-200);for(let y=-200;y<=1300;y+=40)g.lineTo(w+70*sin(y*.011+s.t*2)+50*sin(y*.023-s.t*3),y);g.lineTo(-200,1300);g.closePath()},()=>{g.save();fade(.86);box(-200,-200,2400,1600,lgrad(-200,0,1500,0,'#c21f3c','#ff6a2b','#ffc93d'));g.restore();for(let i=0;i<22;i++){const q=frac(rand(i)+s.t*.1);g.save();fade(.35);curve(q*1900-200,rand(i*3)*1080,q*1900-100,rand(i*3)*1080-60,q*1900,rand(i*3)*1080,'#fff0a0',9);g.restore()}});
    blob(1790,470,400,'#3f8f74',{seed:7,t:0,amp:.1,sy:1.5});for(const[x,y,q]of[[1700,90,150],[1880,170,170],[1600,300,140],[1780,400,190],[1920,560,170],[1640,620,150],[1800,800,170],[1930,960,150]]){poly([[x-q,y+q*.7],[x,y-q*.85],[x+q,y+q*.7]],'#6a8fb0');poly([[x,y-q*.85],[x+q,y+q*.7],[x+q*.15,y+q*.7]],'#4a6a92');poly([[x-q*.34,y-q*.32],[x,y-q*.85],[x+q*.34,y-q*.32],[x+q*.1,y-q*.44],[x-q*.08,y-q*.26]],'#ffffff')}
    for(let i=0;i<24;i++){const x0=110+(i%6)*235+60*rand(i),y0=130+floor(i/6)*265+60*rand(i*3),thoat=[5,11,17].includes(i),h=(w-x0-60)/1800*3;if(thoat){const q=smooth(h*2+.4),x=lerp(x0,1640+60*(i%3),q),y=lerp(y0,200+i*22,q);ongS(x,y,.8,q>0&&q<1?1.2:.4*i,{k:LOAI.nghe,ph:floor(s.t*16+i)%2});continue}if(h<0)ongS(x0+10*sin(s.t*3+i),y0,.8,i+.4*sin(s.t+i),{k:LOAI.nghe,ph:floor(s.t*15+i)%2});else if(h<.5){puff(x0,y0,h*1.6,{r:80,c:'#fff0d0',dur:.8})}else{at(x0,y0,i);g.save();fade(.4);dot(0,0,16,'#7a1430');g.restore();done()}}done()})},
'franklin':s=>{
  const a=s.at('In two thousand'),b=s.on('In two thousand',.8,.4,inOut),c=s.on('He kept',.8,.3,inOut),d=s.on('Nobody',1.0,.35,inOut);
  const GIA={skin:'#f3b48a',hair:'#f4f0ff',top:'#3f8fb0',leg:'#5b4a3a'};
  if(b<1){camera(lerp(960,700,smooth(s.t/3)),lerp(540,640,smooth(s.t/3)),lerp(1,2.1,smooth(s.t/3)));bg('#1f7fb0','#2f9ac0');for(let i=0;i<9;i++)box(rand(i)*1900,rand(i*3)*1080,120,5,'#ffffff55',3);// mảnh đất nhìn từ trên cao, chỉ một góc nhỏ sáng
    g.save();g.beginPath();blobPts(1010,600,650,{n:14,amp:.13,seed:4,t:0,sy:.74}).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();fill('#e8d3a0');g.restore();blob(1010,590,620,'#5fb86a',{seed:4,t:0,amp:.13,sy:.74,n:14});for(let i=0;i<26;i++){const x=560+rand(i)*900,y=330+rand(i*3)*520,q=40+40*rand(i*5);poly([[x-q,y+q*.7],[x,y-q*.8],[x+q,y+q*.7]],i%2?'#4a8f7a':'#3f7f74');poly([[x,y-q*.8],[x+q,y+q*.7],[x+q*.2,y+q*.7]],'#2f6a68');poly([[x-q*.3,y-q*.35],[x,y-q*.8],[x+q*.3,y-q*.35],[x,y-q*.2]],'#ffffff')}
    const v=s.on('one small corner',.7,.2);glow(660,690,190*v,'#ffe27a',.9*v);if(v>0){ring(660,690,96*outBack(v),'#fff6c8',10);ongS(660,690,.7*v,.3*sin(s.t*3),{k:LOAI.gi,ph:floor(s.t*14)%2})}for(let i=0;i<4;i++){g.save();fade(.8);cloud(frac(i/4+s.t*.03)*2600-300,260+i*170,1.1);g.restore()}done()}
  const nui=(u,o)=>{const m=o||0;bg('#7fd0f0','#fff3d0');peaks(620,'#8fa8d0',{n:5,h:330,seed:3});hills(690,'#8fcf7a',{seed:5});};
  if(b>0&&c<1)vao(b,'tron',()=>{const u=max(0,s.t-a);camera(lerp(1400,1010,smooth(u/2.4)),lerp(480,560,smooth(u/2.4)),lerp(1.75,1.06,smooth(u/2.4)));nui(u);box(-300,800,2600,500,'#4fae6a');luongHoa(880,18,.6,{sd:21,loais:[2,3,0]});const[hx,hy]=hoa(1480,1130,2.1,2,{h:250,sd:2,mau:'#a07bff'});ong(hx-30,hy-160,1.9,{k:LOAI.gi,dir:-1,bay:1,cuoi:.6,nhin:[.8,.2]});glow(hx-30,hy-160,230,'#fff0a0',.45);
     folk(2,600,1010,2.25,{c:GIA,dir:1,smile:.8,open:.35,look:[.9,-.1],lean:.12,lh:[60,-70],rh:[84,-58],hold(){line(-26,34,56,-104,'#8a5a3a',10);at(66,-138,.15);ring(0,0,44,'#e8eef6',8);path('M-44 0C-40 70-10 110 10 120C30 100 44 50 44 0Z','#ffffffaa');done()},hat(){oval(0,-206,92,18,'#c98a4a');path('M-50-208C-46-262 50-262 52-208Z','#e0a860')}});done()},640,680);
  if(c>0&&d<1)vao(c,'trai',()=>{const u=max(0,s.hit('He kept')),mua=min(3,floor(u/.72));// bốn mùa trôi qua sau lưng ông, tóc bạc dần
     camera(960,560,lerp(1.0,1.12,smooth(u/3)));const M=[['#7fd0f0','#7fc27a','#4fae6a'],['#ff9a6b','#e0883a','#b9602f'],['#b9c8e8','#eef4ff','#dbe6fa'],['#ffc0d8','#a8d88a','#6fc27a']][mua];bg(M[0],'#fff3d8');peaks(600,'#8f9fd0',{n:5,h:360,seed:3,dx:u*60});hills(700,M[1],{seed:5,dx:u*150});poly([[-300,900],[2300,760],[2300,1500],[-300,1500]],M[2]);for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*.35);if(mua===2)dot(rand(i*3)*2000-frac(q)*120,q*1100,7,'#fff');if(mua===1){at(rand(i*3)*2000-q*200,q*1100,q*8);oval(0,0,14,7,'#ffcf5c');done()}}for(let i=0;i<7;i++){const x=frac(i/7-u*.12)*2500-250;tree(x,900-(x+300)*.0538,.62,{seed:i,kind:'pine',c:['#3f9d6a','#c96a3a','#cfdcf2','#5fbf7a'][mua]})}
     at(930,838,-.05);folk(2,0,0,1.6,{c:{...GIA,hair:mix('#c9b8a8','#ffffff',clamp(u/2.5))},pose:'walk',sp:1.15,smile:lerp(.4,-.1,clamp(u/3)),look:[.8,.2],lean:.1+.1*clamp(u/3),rh:[70,-60],hold(){line(-20,50,60,-170,'#8a5a3a',10);ring(72,-206,44,'#e8eef6',8);path('M30-210C10-150 0-120-12-90C30-110 80-130 112-190Z','#ffffffaa')},hat(){oval(0,-206,92,18,'#c98a4a');path('M-50-208C-46-262 50-262 52-208Z','#e0a860')}});done();done()});
  if(d>0)vao(d,'len',()=>{const u=max(0,s.hit('Nobody'));camera(lerp(1180,960,smooth(u/3)),lerp(700,560,smooth(u/3)),lerp(1.55,1.0,smooth(u/3)));bg('#5a4aa8','#c98ac0','#ffcfa0');dot(420,560,120,'#ffe9c0');glow(420,560,460,'#ffd9a0',.7);peaks(700,'#6a5aa8',{n:5,h:380,seed:3,snow:'#e9dcff'});hills(790,'#4a3f8a',{seed:5});box(-300,900,2600,500,'#33306f');for(let i=0;i<26;i++)hoa(i*86-80,930+10*(i%3),.6,2,{h:130+60*rand(i),sd:i,mau:'#8a7ad0'});
     // chiếc vợt tựa tảng đá, chiếc mũ, không có ai
     rock(1290,900,150,{c:'#7a6a9a',seed:3});at(1180,960,.42);line(0,0,0,-400,'#8a5a3a',14);ring(0,-452,60,'#e8eef6',9);path(`M-60-452C${-56+20*sin(s.t*1.6)}-360 ${-20+34*sin(s.t*1.6)}-310 ${10+40*sin(s.t*1.6)}-300C${40+20*sin(s.t*1.6)}-340 60-390 60-452Z`,'#ffffff88');done();at(1330,760,.1);oval(0,0,120,24,'#c98a4a');path('M-66-2C-60-74 66-74 68-2Z','#e0a860');box(-66,-20,134,16,'#8a4a3a');done();for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.12);at(q*2200-140,500+rand(i*3)*460+40*sin(q*9+i),q*9);oval(0,0,10,5,'#ffd9e8');done()}done();vignette(.3,'#1a0a3f')})},
'chau-au':s=>{
  const b=s.on('And in twenty',.8,.4,inOut),t0=s.at('one in ten');
  if(b<1){const p=smooth(s.t/4.4);camera(lerp(620,1010,p),lerp(560,540,p),lerp(1.65,1.0,p));bg('#5cc4c0','#c9f7d8','#fff3c8');clouds(4,{y0:40,y1:220});for(let i=0;i<6;i++)glow(rand(i)*1900,300+rand(i*3)*500,220,'#fff6c0',.4);g.save();fade(.6);hills(900,'#8fd8b0',{seed:6});g.restore();
    // mười nốt nhạc trên dây điện: mỗi con một loài
    for(let j=0;j<2;j++)curve(-200,430+j*330,960,540+j*330+10*sin(s.t+j),2150,400+j*330,'#3f5a6a',10);box(1830,120,34,1100,'#6b4a4a');box(1740,190,214,20,'#6b4a4a',6);const K=[LOAI.nghe,LOAI.xanh,LOAI.dat,LOAI.catla,LOAI.gi,LOAI.a,LOAI.dat,LOAI.nghe,LOAI.xanh,LOAI.catla];
    for(let i=0;i<10;i++){const j=floor(i/5),x=170+(i%5)*365+(j?90:0),y=[480,850][j]-90+30*sin(((x+200)/2350)*PI)-10,mo=i===7,h=s.t-t0+.1,q=mo?smooth((h-.2)/1.2):0;if(mo&&q>0)glow(x,y,190,'#ff6a7a',.6*bump(h,0,.2,1.2,1.8));g.save();fade(1-.82*q);ong(x,y+22-8*abs(sin(s.t*4+i))*(q>0?0:1)+(mo?60*q:0),1.06,{k:K[i],sd:i,dir:1,cuoi:mo?lerp(.5,-.7,q):.7,mi:mo?.5*q:0,ha:mo?0:.3*max(0,sin(s.t*6+i)),rot:mo?.12*q:0,nhin:h>.3&&!mo?[(200+2*340+70-x)/500,.1]:[.3,0]});g.restore()}done()}
  if(b>0)vao(b,'phai',()=>{const u=max(0,s.hit('And in twenty')),e=s.at('endangered'),k=smooth((s.t-e+.3)/1.0);camera(lerp(960,1010,smooth(u/7)),lerp(620,560,smooth(u/3)),lerp(1.5,1.02,smooth(u/3.4)),-.03*(1-smooth(u/3)));bg('#ff9a5c','#ffcf8a','#e8f0c0');dot(300,520,130,'#fff3c8');glow(300,520,560,'#ffe0a0',.8);for(let i=0;i<7;i++){const x=i*330-40;box(x,-60,46,1100,'#c9805a');dot(x+20,60,170,'#e09a5a')}hills(860,'#8f9f4a',{seed:4,amp:40});{const q=(s.t-s.at('without a')+.7)/3;if(q>0&&q<1)nguoiNuoi(lerp(1420,2050,q),925,.95,{di:q*3.2,L:[-50,20],R:[60,20]})}box(-300,930,2600,400,'#5f7f3f');
    // cây sồi già có hốc: đàn ong mật không người nuôi
    path('M620 1130C690 900 650 500 600-80H1380C1330 500 1280 900 1370 1130Z','#7a4a3a');path('M1130-80H1380C1330 500 1280 900 1370 1130H1200C1130 800 1150 300 1130-80Z','#5b3230');for(let i=0;i<7;i++)curve(690+i*84,-40,700+i*76+20*sin(i),500,680+i*92,1120,'#97604a88',11);curve(650,420,470,330,330,140,'#7a4a3a',74);curve(1310,300,1500,240,1620,60,'#5b3230',66);for(const[x,y,r]of[[300,90,170],[460,20,190],[1640,40,190],[1810,130,150]])dot(x,y,r,'#c9883a');oval(980,560,240,300,'#4a2620');oval(986,568,214,272,'#24101a');glow(986,568,300,'#ffb42a',.8*(1-.85*k));
    clip(()=>g.ellipse(986,568,214,272,0,0,TAU),()=>{for(let i=0;i<4;i++){const x=800+i*96,h=[330,430,400,300][i];path(`M${x} 270H${x+84}C${x+94} ${270+h*.7} ${x+72} ${270+h} ${x+42} ${280+h}C${x+12} ${270+h} ${x-10} ${270+h*.7} ${x} 270Z`,mix(i%2?'#ffc64d':'#e8a23a','#6a4a5a',.7*k));for(let q=0;q<20;q++)hex(x+18+(q%3)*24,320+floor(q/3)*h*.13,11,mix('#b5702a','#4a3040',.7*k))}});
    for(let i=0;i<16;i++){const con=i<16*(1-.8*k),a=i*1.7+s.t*(.7+.3*rand(i));if(con)ong(986+cos(a)*(250+90*rand(i)),560+sin(a*1.2)*(220+60*rand(i*3)),.55,{bay:1,sd:i,dir:sin(a)>0?-1:1,cuoi:lerp(.6,-.4,k)})}ong(800,845,1.35,{cuoi:lerp(.5,-.6,k),may:-.6*k,nhin:[.6,-.2],mi:.2*k});ong(1210,850,1.25,{dir:-1,cuoi:lerp(.5,-.6,k),may:-.6*k,sd:4});box(660,955,680,40,'#6b4030',16);
    if(k>0)for(let i=0;i<12;i++){const q=frac(rand(i)+s.t*.14);at(rand(i*3)*1900+80*sin(q*7),q*1200-60,q*7);path('M0 0C20-16 44-16 60 0C44 14 20 14 0 0Z','#e0883a');done()}
    done();const p=s.on('endangered',.45,.05,x=>clamp(x));if(p>0)dauIn(960,250,1.75,'ENDANGERED','#fff3e0',-.07,p,p>.85)})},
'rut-ghim':s=>{
  const b=s.on('The famous',.7,.35,inOut),c=s.on('The others',.8,.3,inOut);
  if(b<1){const h=s.t-s.at('red pin')-.25,r=h>0?outCubic(h/.5):0,R=h>0&&h<.4?shake(9*(1-h/.4),s.t):[0,0];camera(960+R[0],lerp(440,470,r)+R[1],lerp(1.45,1.08,r),.05);g.drawImage(layer('xop',2700,1900,veXop),-400,-420);giay(960,740,1.25,-.03,{dong:4});for(const[x,y]of[[330,200],[1610,230]]){const k=1-r;curve(960,480,(960+x)/2,(480+y)/2+30+260*r,x,y,'#f2394f',9);dot(x,y,17,'#ffd35c')}dot(966,526,12,'#7a3a1e');
    const Y=-250*r-14*sin(s.t*9)*(h>-.4&&h<0?1:0);softShadow(1020+60*r,566+40*r,120+60*r,40,.4*(1-.5*r));at(960,520+Y,.12+.25*r,1.5);line(0,0,0,-90,'#c3cede',11);path('M-52-94H52L36-130H-36Z','#c21f3c');path('M-30-130C-40-190-60-196-58-224H58C60-196 40-190 30-130Z','#f2394f');path('M6-130C16-190 20-200 20-224H58C60-196 40-190 30-130Z','#c21f3c');oval(0,-226,62,24,'#ff6a7a');done();const ta=outCubic(s.t/.5);tayBan(lerp(1600,1190,ta)+50*r,lerp(980,360,ta)+Y,1.6,-.95,{f:-1,co:.45});done()}
  if(b>0&&c<1)vao(b,'trai',()=>{const u=max(0,s.hit('The famous')),x=lerp(-420,1010,outCubic(u/1.3));camera(960,560,1.02);bg('#ff9d5c','#ffd98a','#fff0c0');dot(1500,360,130,'#fff6d8');hills(660,'#e0884a',{seed:4,dx:u*60});hills(760,'#b9603f',{seed:9,dx:u*140,amp:40});box(-300,900,2600,500,'#5b3a5a');for(let i=0;i<10;i++)box(frac(i/10-u*.4)*2600-300,985,150,14,'#ffd98a',6);xeTai(x,930,1.75,{thung:3});
    // ngôi sao trên nóc xe, bác nông dân, tủ thuốc
    ong(x+300,370-6*abs(sin(s.t*8)),1.9,{cuoi:1,ha:.4,nhin:[.8,0],mu(){path('M-34-34C-30-74 42-74 46-34Z','#f2476a');oval(30,-34,42,9,'#c9304f')}});const f=outBack((u-.7)/.4),m=outBack((s.hit('medicine')+.15)/.4);if(f>0)nguoiNuoi(x-690+0,lerp(1400,1010,f),1.35,{R:[100,-70+16*sin(s.t*7)],L:[-60,30]});if(m>0){at(x-250,310,.05*sin(s.t*5),m*1.3);box(-90,-70,180,130,'#fff6e0',16);box(-30,-96,60,30,'none',8);box(-34,-94,68,26,'#1f9f92',8);box(-18,-44,36,80,'#1f9f92',5);box(-40,-22,80,36,'#1f9f92',5);done()}done()});
  if(c>0)vao(c,'len',()=>{const u=max(0,s.hit('The others'));// rất rộng, từ trên cao: một con ong bé trên cánh đồng mênh mông
    camera(960,540,lerp(1.5,.8,smooth(u/2.4)),lerp(.1,-.04,smooth(u/2.4)));g.drawImage(layer('dongtrong',2800,1900,()=>{box(0,0,2800,1900,'#a8744a');for(let i=0;i<64;i++){curve(-60,i*32-20,1400,i*32+50,2860,i*32-20,i%2?'#8f5c3a':'#c08a5a',13)}for(let i=0;i<60;i++)oval(rand(i)*2800,rand(i*3)*1900,16,8,'#7a4a30')}),-440,-410);const bx=lerp(880,1000,s.p),by=560+14*sin(s.t*3);at(1130,470);for(let j=0;j<5;j++){at(0,0,j*1.257);path('M0 0C-14-14-14-40 0-52C14-40 14-14 0 0Z','#5fb86a');done()}at(0,0,.2*sin(s.t),.8);dauHoa(0,'#ffffff');done();done();dot(bx+20,by+34,26,'#4a240e66');ongS(bx,by,.95,1.2+.2*sin(s.t*2),{k:LOAI.dat,ph:floor(s.t*16)%2});const cl=frac(u*.12);g.save();fade(.32);oval(lerp(-500,2300,cl),300,520,260,'#4a240e');g.restore();done()})},
'nuoi-ong-cuu':s=>{
  const b=s.on('A new hive',.7,.35,inOut),c=s.on('In one review',.7,.3,inOut);
  if(b<1){const w=s.at('save the wolves'),q=smooth((s.t-1.2)/2.6),z=smooth((s.t-w+1.4)/1.2);camera(lerp(700,1090,z),lerp(620,560,z),lerp(1.35,1.0,z));bg('#1f4a8a','#6a8fd0','#cfe6ff');moon(1500,170,80);for(let i=0;i<9;i++)tree(i*240-20,760,1.5+.3*(i%3),{seed:i,kind:'pine',c:i%2?'#2a5f7a':'#1f4f6f'});box(-300,740,2700,600,'#dfeaff');for(let i=0;i<8;i++)oval(i*290-60,800+30*(i%2),230,34,'#ffffff');for(let i=0;i<50;i++){const k=frac(rand(i)+s.t*.13);dot(rand(i*3)*2100-80,k*1150-30,5+4*rand(i),'#fff')}
    // người tốt bụng mang cún xù vào rừng tặng bầy sói
    [[1290,900,1.35,'#7a7fa8',1],[1600,850,1.15,'#8f8a9f',-1],[1840,930,1.4,'#6a6f98',-1]].forEach(([x,y,k,cc,d],i)=>soi(x,y,k,{c:cc,sd:i,look:[(z>.4?-.8:-.3)*d,.3],ha:s.t>w+.3?.35:0,dir:d}));const x=lerp(260,760,q);folk(2,x,985,2.0,{pose:q<1?'walk':'stand',smile:1,open:.4,look:[.9,0],lh:[64,-70],rh:[88,-54],c:{top:'#f2476a'}});poodle(x+200,985-268+(q<1?6*sin(s.t*12):0),1.35,.04*sin(s.t*8));at(x+250,585,.1);for(const d of[-1,1])path(`M0 0C${d*20}-30 ${d*60}-30 ${d*54}0C${d*60} 30 ${d*20} 26 0 0Z`,'#ffd35c');dot(0,0,11,'#e8a01e');done();done()}
  if(b>0&&c<1)vao(b,'xuong',()=>{const u=max(0,s.hit('A new hive')),h=inCubic(u/.55),R=u>.55&&u<.9?shake(14*(1-(u-.55)/.35),s.t):[0,0];// nhìn từ trên: thùng rơi xuống giữa vạt hoa
    camera(960+R[0],540+R[1],lerp(1.25,1,smooth(u/2)));bg('#6fc96a');for(let i=0;i<60;i++)path(`M${rand(i)*2000-40} ${rand(i*3)*1100}l14-26l14 26Z`,'#58b05a');const F=Array.from({length:22},(_,i)=>{const a=i*2.4,r=190+34*i**.86*2.1;return[960+cos(a)*r*1.12,540+sin(a)*r*.62]});F.forEach(([x,y],i)=>{oval(x+10,y+16,58,52,'#2f7f4a66');at(x,y,i+.1*sin(s.t+i),.98);dauHoa([0,1,5,0][i%4],['#ffffff','#ff5c7a','#5fa8ff','#ffb3d6'][i%4],0,i);done()});
    F.forEach(([x,y],i)=>{const la=i%4===1;if(la){const k=[LOAI.nghe,LOAI.xanh,LOAI.dat,LOAI.catla,LOAI.gi,LOAI.nghe][floor(i/4)],q=outCubic((u-1.0-i*.05)/1.1),a=atan2(y-540,x-960);if(q<1)ongS(x+cos(a)*900*q,y+sin(a)*700*q,1.0,q>0?a+PI/2:.4*sin(s.t*2+i),{k,ph:floor(s.t*16+i)%2})}const q=smooth((u-.75-i*.055)/.8);if(q>0)for(let j=0;j<2;j++)ongS(lerp(960,x+(j?26:-22),q),lerp(540,y+(j?18:-14),q),.8,q<1?atan2(y-540,x-960)+PI/2:i+j*2+.3*sin(s.t*3+j),{ph:floor(s.t*18+i+j)%2})});
    const z=lerp(4.6,1.25,h);dot(990,580,170*h,'#1f5a3a66');at(960,540,lerp(.7,.05,h),z);box(-104,-104,208,208,'#ffd35c',14);box(-112,-112,224,224,'#fff3d8',16);box(-92,-92,184,184,'#ffe3a8',10);hex(0,0,56,'#ffb42a',12);done();if(u>.5)shock(960,540,u-.52,{r:700,c:'#fff6c8',dur:.6});done()});
  if(c>0)vao(c,'cheo',()=>{const u=max(0,s.hit('In one review'));camera(960,540,lerp(1.16,1.0,smooth(u/3)),-.03);nenBan();// mười nghiên cứu trải trên bàn, một nửa lật mặt đỏ
    for(let i=0;i<10;i++){const x=230+(i%5)*365,y=300+floor(i/5)*480,do_=[1,2,5,8,9].includes(i),h=s.t-s.at('about half')+.1-((i*3)%10)*.07,q=do_?clamp(h/.4):0,kk=outCubic((u-i*.05)/.4),sx=abs(cos(q*PI));at(lerp(x+(i%2?900:-900),x,kk),y,.08*(rand(i)-.5)*2,.72*max(.03,sx),.72);if(q<.5){box(-190,-256,392,530,'#7a3a1e44',10);box(-200,-270,392,530,'#fff6e0',10);box(-170,-236,330,130,['#8fd8ff','#ffd35c','#9be3a8','#ffc0dc'][i%4],8);ong(-10,-160,.9,{k:i%2?LOAI.mat:LOAI.dat,cuoi:.4});for(let j=0;j<6;j++)box(-166,-76+j*48,j===5?170:320,14,'#d9c09a',7)}else{box(-190,-256,392,530,'#7a3a1e44',10);box(-200,-270,392,530,'#f2476a',10);box(-178,-248,348,486,'#ff6f86',8);at(-4,-20,0,1.5);ong(0,0,1,{k:LOAI.dat,cuoi:-.9,may:-.8,mi:.3,ha:0});done();line(-120,170,110,170,'#c9304f',14)}done()}
    tayBan(lerp(1500,1690,smooth(u/1.5)),lerp(1200,960,smooth(u/.6)),1.5,-.3,{f:-1,mo:.4});done()})},
});
KZ.enter({'mot-phan-tu':{type:'zoom',x:400,y:900,len:.6},'gap-nhan-vien':{type:'wipe',dir:'right',len:.55},'ca-chua':{type:'zoom',x:1190,y:540,len:.6},'hieu-qua':{type:'wipe',dir:'left',len:.6},'khong-ai-chia':{type:'push',dir:'up',len:.55},'ba-muoi-bang':{type:'iris',x:930,y:640,len:.6},'ao-long':{type:'push',dir:'up',len:.6},'franklin':{type:'zoom',x:1620,y:420,len:.6},'chau-au':{type:'wipe',dir:'right',len:.6},'rut-ghim':{type:'cut'},'nuoi-ong-cuu':{type:'push',dir:'left',len:.55}});

// ==== src/70-ket.js
// ---------- CHƯƠNG 8: KÝ DUYỆT ----------
const LA_D='M0 34C-52 10-54-62 0-104C54-62 52 10 0 34Z';
// chiếc lá phóng rất to, thủng những lỗ tròn: lo = [[x,y,r]] theo toạ độ lá
function laTo(x,y,s,rot,lo=[],o={}){const {c='#4fcf78',gan='#bff5b0'}=o;at(x,y,rot,s);const p=new Path2D(LA_D);lo.forEach(([a,b,r])=>{if(r>0){p.moveTo(a+r,b);p.arc(a,b,r,0,TAU)}});g.fillStyle=c;g.fill(p,'evenodd');g.save();g.clip(p,'evenodd');path('M0 34C52 10 54-62 0-104Z',alpha(dark(c,.3),.35));line(0,34,0,-100,gan,2.2);for(let i=0;i<9;i++)for(const d of[-1,1])curve(0,24-i*13,d*22,14-i*13,d*50,-10-i*13,alpha(gan,.7),1.1);for(let i=0;i<40;i++)oval((rand(i)-.5)*100,34-rand(i*3)*138,2,1.2,alpha(lite(c,.4),.5),rand(i)*3);g.restore();lo.forEach(([a,b,r])=>{if(r>0)g.beginPath(),g.arc(a,b,r,0,TAU),pen(dark(c,.35),.9)});done()}
const LO3=[[-20,-52,11],[19,-28,12.5],[-13,-8,10.5]];
// lòng ống tre: các ngăn lót lá cuộn, viên phấn, trứng
function vienPhan(x,y,s,trung=1){at(x,y,0,s);xu(6,8,92,62,'#c97a12',26,.06);xu(0,0,92,62,'#ffb42a',26,.06);oval(-26,-22,40,18,'#ffe08a',-.2);if(trung>0){at(6,-62,-.12,trung);oval(4,6,44,17,'#c97a12');oval(0,0,44,17,'#fffaf0');oval(-12,-6,18,6,'#ffffff');done()}done()}
function hoPhong(ph,k){// một ô nghiêng trong bộ ba
  const x0=-160+ph*690,w=lerp(0,740,k);g.beginPath();poly2([[x0+150,-20],[x0+150+w,-20],[x0+w-30,1100],[x0-30,1100]])}
KZ.film({
'doc-lai':s=>{
  const b=s.on('But read',.7,.35,inOut),c=s.on('They all ask',.7,.35,inOut);
  if(b<1){const no=s.t-s.at('fire a mite')-.05;// ve ngồi lì trên bàn, xé giấy nghỉ việc mà nhai
    camera(960,lerp(600,560,smooth(s.t/2)),lerp(1.35,1.15,smooth(s.t/2)),-.03);bg('#0f6f70','#1b9a8f');for(let j=0;j<8;j++)for(let i=0;i<14;i++){const[x,y]=tamO(i,j,90,0,-40);hex(x,y,72,'#ffffff10',6)}box(-300,800,2600,500,'#e8953c');box(-300,800,2600,20,'#ffc578');
    at(1500,800);poly([[-170,-190],[170,-190],[150,0],[-150,0]],'#c98a4a');poly([[60,-190],[170,-190],[150,0],[70,0]],'#a86a32');poly([[-170,-190],[-250,-250],[-60,-240],[-20,-190]],'#e0a860');at(-60,-230,0,.6);cocCaPhe(0,-20,1,{khoi:0});done();curve(70,-190,60,-280,20,-330,'#2f9a58',9);at(18,-336,0,.6);dauHoa(0,'#ffffff');done();done();
    const nh=.5+.5*sin(s.t*15);conVe(800,610-6*abs(sin(s.t*5)),4.0,{t:s.t,mi:.28,gian:.9,ha:no>0?.25+.5*nh:.05,nhin:[.7,-.1],vay:0});const q=clamp((no+.35)/.5),gx=lerp(1420,985,smooth((s.t-.1)/.8)),an=clamp(no/1.3);if(an<1){at(gx-60*an,730,.12+.05*sin(s.t*18)*(no>0?1:0));clip(()=>{g.moveTo(-160+230*an,-130);for(let i=0;i<=8;i++)g.lineTo(-160+230*an+(i%2?24:0),-130+i*34);g.lineTo(210,150);g.lineTo(210,-140);g.closePath()},()=>{box(-160,-120,340,240,'#ffb3c8',10);box(-130,-90,180,20,'#f2476a',6);for(let i=0;i<4;i++)box(-130,-46+i*34,i===3?140:270,12,'#d9688a',6)});done()}
    if(no>0)for(let i=0;i<14;i++){const h=frac(no*1.2+rand(i));if(no<1.8){at(850+(rand(i)-.5)*360*h,800-160*h+420*h*h,h*9);poly([[-12,-8],[14,-6],[6,12]],'#ffb3c8');done()}}
    if(an<1)tayBan(gx+240,900+ (no>0?16*sin(s.t*20):0),1.7,-.75,{f:-1,co:.4});done()}
  if(b>0&&c<1)vao(b,'len',()=>{const u=max(0,s.hit('But read'));// sát mặt giấy, ống kính trượt nghiêng qua ba lá thư
    camera(lerp(300,1650,smooth(u/2.6)),lerp(420,640,smooth(u/2.6)),1.35,-.12);at(-330,-200,0,1.286);g.translate(90,110);nenBan();done();[['#ff9a4a',330],['#5b7cff',980],['#5fc27a',1630]].forEach(([m,x],i)=>{giay(x,560+30*(i%2),1.25,[-.08,.05,-.03][i],{dong:7,nen:m,them(){at(120,190,0,1);if(i===0)conVe(0,0,.5,{});if(i===1)path('M0-46c-34 44-42 80 0 88c42-8 34-44 0-88Z','#5b7cff');if(i===2)hopCom(0,10,.62,{mo:1,rong:1});done()}});const h=clamp((u-.3-i*.75)/.5);if(h>0&&h<1.01){const y=560+30*(i%2)+20;line(x-190,y,x-190+380*h,y,'#ffe04a88',44)}});done()},960,900);
  if(c>0)vao(c,'tron',()=>{const p=[s.on('Food',.55,.25,outCubic),s.on('A home',.55,.25,outCubic),s.on('And no poison',.55,.25,outCubic)];bg('#ff8f7a','#ffd08a');rays(960,1200,{n:18,r:2000,a:.22});clouds(4,{y0:80,y1:900,c:'#ffe6cf',sp:.05});const u=max(0,s.hit('They all ask')),f=smooth((u-.5)/.9),v=clamp((s.t-s.at('three things')+.3)/.7);for(let i=0;i<3;i++){const x=lerp(960+(i-1)*70,390+i*570,f);at(x+16*sin(s.t+i),lerp(1500,560,outBack((u+.25-i*.12)/.6))+24*sin(s.t*1.8+i),lerp((i-1)*.22,.05*sin(s.t*2+i),f)+(1-f)*TAU*.0,1);giay(0,0,1.2,0,{dong:7,nen:['#ff9a4a','#5b7cff','#5fc27a'][i],them(){if(v>0)for(let j=0;j<3;j++){const q=clamp(v*2.2-j*.5);if(q>0)line(-180,-22+j*62*2-128,-180+350*q,-22+j*124-128,'#ffe04a88',40)}}});for(const d of[-1,1])ong(d*265,-250,.62,{k:[LOAI.dat,LOAI.xanh,LOAI.nghe][i],bay:1,dir:-d,sd:i*2+d,chan:'treo',taTay:[40,40]});done()}
    p.forEach((k,i)=>{if(k<=0)return;clip(()=>hoPhong(i,k),()=>{if(i===0){bg('#5cc9f0','#fff0b8');glow(300,240,420,'#fff6c8',.9);for(let j=0;j<3;j++)luongHoa(900+j*130,13,1.0+j*.4,{sd:j*19+3,x1:900});ong(330,470,1.75,{k:LOAI.nghe,bay:1,cuoi:1,phan:1,nhin:[.5,.5]})}
      if(i===1){at(0,0);box(500,-20,900,1200,'#8f5a3f');for(let j=0;j<26;j++)oval(520+rand(j)*760,rand(j*3)*1080,20,12,'#a8744a');for(let j=0;j<5;j++)curve(560+j*170,-20,590+j*150,300,540+j*180,1100,'#6b3a2a66',14);oval(940,560,250,230,'#5b2f2a');oval(940,574,220,200,'#24101a');glow(940,600,260,'#ffb04a',.55);ong(900,640+8*sin(s.t*2),2.1,{k:LOAI.dat,cuoi:.8,nhin:[.4,-.3],chan:'treo'});path('M730 700C800 790 1090 800 1160 690L1190 820H700Z','#8f5a3f');done()}
      if(i===2){bg('#ffd9a0','#ff9a8a');for(let j=0;j<8;j++)box(1180+j*110,-20,46,1200,'#ffffff18');box(1000,820,1200,400,'#fff1d0');hopCom(1560,800,2.7,{mo:1});ong(1500,440,1.9,{k:LOAI.xanh,bay:1,cuoi:1,nhin:[.3,.9],ha:.4});for(let j=0;j<5;j++){const q=frac(s.t*.7+j/5);g.save();fade(sin(q*PI));spark(1380+j*90,700-130*q,20,'#ffffff');g.restore()}}});const x0=-160+i*690,w=740*k;line(x0+150+w,-20,x0+w-30,1100,'#fff6e0',16)});},960,600)},
'hoa-ve':s=>{
  const b=s.on('In one study',.8,.35,inOut);
  if(b<1){const q=smooth((s.t-.1)/1.4);camera(lerp(700,1050,q),lerp(640,540,q),lerp(1.65,1.05,smooth((s.t-.9)/1.2)),.04);bg('#fff3d8');for(let i=0;i<8;i++)line(-200,140+i*130,2200,140+i*130,'#f0dcb0',5);hex(280,170,60,'#ffb42a');line(300,790,1700,790,'#c9a27a',7);
    // nét ký mực xanh biến thành thân hoa
    const pt=t=>[360+1180*t,690-150*sin(t*13)*(1-t*.55)-50*sin(t*31)];g.beginPath();for(let i=0;i<=120*q;i++){const[x,y]=pt(i/120);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#2f9a58',17);for(let i=0;i<13;i++){const t=(i+.6)/13.4,k=outBack((q-t)/.1),[x,y]=pt(t);if(q<=t)continue;at(x,y,(i%2?.5:-.5),min(1.2,k*.9));path('M0 0C10-34 50-46 78-34C62-6 30 8 0 0Z','#46bf6a');done();at(x,y-26,.3*sin(s.t+i),k*(.8+.4*(i%3)/2));dauHoa([0,1,5,0][i%4],['#ffffff','#ff5c7a','#5fa8ff','#ffb3d6'][i%4],0,i);done()}
    const[nx,ny]=pt(q);at(nx,ny,.55);path('M0 0L-16-50H16Z','#5b2f4a');box(-22,-420,44,372,'#1f9f92',10);box(8,-420,14,372,'#168d86',6);box(-24,-300,48,20,'#ffd35c');done();tayBan(nx+165,ny-20,1.75,-.5,{f:-1,co:.75});done()}
  if(b>0)vao(b,'cheo',()=>{const u=max(0,s.hit('In one study')),A=s.at('more likely'),w=smooth((s.t-A+.7)/.7)-smooth((s.t-A-.6)/.8),x=s.t-A-.7;// hai sườn đồi: ít hoa bên trái, nhiều hoa bên phải; tuyết phủ rồi tan
    camera(960,560,lerp(1.12,1,smooth(u/3)));bg(mix('#7fd0f0','#8f9fd8',w),mix('#fff6d0','#e9efff',w));if(w<.7)glow(300,200,360,'#fff0b0',.8*(1-w));clouds(4,{y0:60,y1:240});hills(560,mix('#a8e08a','#dfe8fa',w),{seed:7});
    [[460,0],[1460,1]].forEach(([cx,d])=>{path(`M${cx-620} 1200C${cx-420} 640 ${cx-200} 520 ${cx} 520C${cx+200} 520 ${cx+420} 640 ${cx+620} 1200Z`,mix(d?'#5fb86a':'#8fae6a','#f4f8ff',w));const N=d?30:4;for(let i=0;i<N;i++){const X=cx-420+840*(i+.5)/N,h=abs(X-cx)/520,y=530+h*h*430+60*rand(i);hoa(X,y,.72*(1-w),[0,1,3,5,2][i%5],{h:120+50*rand(i),sd:i+d*9})}
      // tổ ong nghệ cắt ngang trong lòng đồi
      oval(cx,830,300,170,'#6b3a30');oval(cx,836,276,150,'#2f1626');glow(cx,836,260,'#ffb42a',.6*(1-.5*w));const M=d?13:5;for(let i=0;i<M;i++){const a=i*2.4,r=30*sqrt(i)*1.6;dot(cx+cos(a)*r*1.4,860+sin(a)*r*.6,30,'#e8953c');dot(cx-4+cos(a)*r*1.4,854+sin(a)*r*.6,20,'#ffd97a')}curve(cx,690,cx+20,620,cx,540,'#2f1626',44);
      ong(cx-20,800,1.45,{k:LOAI.nghe,mi:.1+.85*w,cuoi:.5,nhay:w>.4?0:1,sd:d});for(let i=0;i<(d?6:1);i++){const q=s.t*1.4+i*1.1;if(w<.25&&x<0&&i<4)ong(cx+(d?210+40*i:150)*cos(q),390+90*sin(q*1.4),.56,{k:LOAI.nghe,bay:1,dir:sin(q)>0?-1:1,sd:i})}
      // mùa sau: bên nhiều hoa bay ra nhiều hơn
      if(x>0)for(let i=0;i<(d?6:1);i++){const q=clamp((x-i*.16-(d?0:.5))/1.1);if(q>0){const X=cx+(d?(i-2.5)*165-40:0)*q,y=lerp(560,[390,250,150,330,210,420][i],outCubic(q));ong(X,y+8*sin(s.t*4+i),d?.72:.9,{k:LOAI.nghe,bay:1,cuoi:1,dir:i%2?1:-1,sd:i})}}});
    if(w>0)for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*.3);g.save();fade(w);dot(rand(i*3)*2000,q*1150-30,6+5*rand(i),'#fff');g.restore()}done()})},
'dat-trong':s=>{
  const b=s.on('a dead stem',.6,.3,inOut),c=s.on('or a corner',.6,.35,inOut);
  if(b<1){// từ đáy hang nhìn lên miệng hang
    const u=s.t;camera(960,540,1+.06*u,.05*sin(u));bg('#3a1c2c');for(let i=7;i>=0;i--){const r=250+i*150;blob(960+6*i,540-4*i,r,['#7a4434','#6b3a30','#5f322d','#542b2a','#4a2628','#402026','#371b24','#2f1722'][i],{seed:i+3,t:0,amp:.05,n:18})}for(let i=0;i<34;i++){const a=rand(i)*TAU,r=320+640*rand(i*3);at(960+cos(a)*r,540+sin(a)*r*.8,a);oval(0,0,16+30*rand(i*5),12+14*rand(i),i%3?'#a86a4a':'#c98a68');done()}
    clip(()=>g.arc(960,540,250,0,TAU),()=>{box(600,200,800,800,vgrad(290,790,'#4fc4f0','#c9f7ff'));cloud(1050,470,.7);for(let i=0;i<14;i++){const a=i/14*TAU;at(960+cos(a)*262,540+sin(a)*262,a+PI/2+.1*sin(u*2+i));path('M-16 20Q-6-60 10-96Q12-50 18 20Z','#5fc27a');done()}});for(let i=0;i<5;i++){at(960+cos(i*1.3+.4)*270,540+sin(i*1.3+.4)*270,0,.7);dauHoa([0,1,5][i%3],['#fff','#ff5c7a','#5fa8ff'][i%3],0,i);done()}
    const q=smooth((u-.5)/1.5);if(u>.35){at(960+30*sin(u*3)*(1-q),540-10*q,0,lerp(.5,2.5,q));ongS(0,0,1,PI+.12*sin(u*8),{k:LOAI.dat,ph:0});done()}for(let i=0;i<10;i++){const h=frac(u*.8+rand(i));dot(960+(rand(i*3)-.5)*400*(1+h),540+(rand(i*7)-.5)*400*(1+h),4+14*h,'#c98a68')}done()}
  if(b>0&&c<1)vao(b,'phai',()=>{const u=max(0,s.hit('a dead stem'));// thân cây khô nằm ngang, cắt dọc
    camera(lerp(760,1100,smooth(u/1.8)),540,1.15,-.05);bg('#ff9a5c','#ffd98a');for(let i=0;i<9;i++)glow(rand(i)*2000,rand(i*3)*1000,200,'#fff0c0',.4);box(-300,330,2700,440,'#c98a4a',60);box(-300,330,2700,60,'#e8b06a',30);for(let i=0;i<9;i++)curve(i*300-200,352,i*300-60,366,i*300+60,350,'#a86a32',7);box(-240,430,2300,250,'#4a2620',120);for(let i=0;i<4;i++){const x=260+i*400,k=outBack((u+.6-i*.3)/.4);if(k>0){vienPhan(x,600,.95*k,1);box(x+150,432,34,246,'#a8d86a',10);box(x+150,432,12,246,'#d0f08a',6)}}ong(1890-110*smooth(u/1.6),560,2.1,{k:LOAI.catla,dir:-1,chan:'treo',phan:0,cuoi:.6,nhin:[.7,.2],di:u*40});path('M2060 430C2120 430 2130 690 2060 690L2300 760V330Z','#c98a4a');done()});
  if(c>0)vao(c,'cheo',()=>{const u=max(0,s.hit('or a corner')),z=smooth((s.t-s.at('It may be')+.2)/1.8);// góc vườn bừa bộn, rồi lùi ra thấy người nằm võng
    camera(lerp(1480,960,z),lerp(720,540,z),lerp(1.9,1.0,z));bg('#4fc0e8','#c9f4ff','#fff3c8');clouds(4,{y0:70,y1:260});hills(560,'#a8e08a',{seed:3});box(-300,700,2600,600,'#6fc96a');for(let i=0;i<15;i++){box(-40+i*140,430,112,330,i%2?'#f2dcb0':'#ffe9c4',10);poly([[-40+i*140,436],[16+i*140,394],[72+i*140,436]],i%2?'#f2dcb0':'#ffe9c4')}box(-60,520,2100,26,'#d9b98a');
     tree(170,960,2.1,{seed:2,c:'#3fae6a'});tree(1050,900,1.9,{seed:5,c:'#4fb86f'});
     // võng và người ngủ
     const d=.03*sin(s.t*1.3);at(600,560,d);path('M-400-10C-260 200 260 200 420-20C260 260-260 260-400-10Z','#f2476a');at(-30,108,.03);limb(120,20,300,-40,100,100,-1,'#25407f',52);path('M-150 36C-160-40-40-60 130-10L140 40Z','#19b8a6');oval(-210,-20,76,70,'#2a1746');oval(-196,-8,64,58,'#ffb27d');curve(-216,-14,-204,-4,-192,-14,'#2a1746',6);curve(-172,-16,-160,-6,-148,-16,'#2a1746',6);curve(-192,24,-180,32,-168,22,'#2a1746',6);at(-196,-54,-.3);oval(0,0,110,20,'#ffd98a');path('M-56-2C-50-60 50-60 56-2Z','#ffe9b0');done();limb(-90,10,-60,130,70,70,1,'#19b8a6',28);dot(-60,130+4*sin(s.t*1.3),18,'#ffb27d');done();path('M-400-10C-260 230 260 230 420-20C300 300-300 300-400-10Z','#f2476a');for(let i=0;i<7;i++)curve(-270+i*90,150-abs(i-3)*18,-262+i*90,180,-272+i*90,214-abs(i-3)*20,'#ff8fa3',8);done();for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3);text(430+70*q,470-150*q,'z',44+60*q,{c:'#ffffff',w:900,qa:false})}
     // đống cành, chậu vỡ, máy cắt cỏ bị cỏ nuốt
     for(let i=0;i<16;i++){at(1520+(i%5)*60-60,900-(i%4)*36,-.5+rand(i)*1.0);box(-150,-12,300,24,i%2?'#a8744a':'#8a5a3a',10);dot(-150,0,12,'#d9a878');dot(-150,0,6,'#4a2620');done()}at(1790,880,.5);path('M-70-60H70L50 60H-50Z','#e0703f');oval(0,-60,70,20,'#7a2f1f');done();at(1290,930);box(-90,-70,190,60,'#e0384f',14);dot(-60,-6,30,'#2a1436');dot(70,-6,30,'#2a1436');line(80,-60,190,-240,'#5b4a6a',10);done();grass(1010,'#4fae5a',{n:80,h:120,w:16});for(let i=0;i<14;i++)hoa(1160+i*62,1010,.8,[0,2,3,1,5][i%5],{h:120+90*rand(i),sd:i});for(let i=0;i<7;i++){const q=s.t*(.8+.2*rand(i))+i*.9;ong(1510+cos(q)*(210+70*(i%3)),690+sin(q*1.3)*170,.5,{k:[LOAI.catla,LOAI.dat,LOAI.xanh,LOAI.nghe][i%4],bay:1,dir:sin(q)>0?-1:1,sd:i,cuoi:.9})}grass(1090,'#3f9d4f',{n:60,h:90,seed:4,w:18});done()})},
'duyet':s=>{
  const a=s.at('Approved'),h=s.t-a+.02,p=smooth((s.t-.35)/.6),R=h>0&&h<.45?shake(20*(1-h/.45),s.t):[0,0],zo=smooth((s.t-a+1.1)/.7);
  camera(960+R[0],540+R[1],lerp(1.25,1.04,smooth(s.t/2)),.02);nenBan();giay(1010,600,1.55,.04,{dong:7});
  // hai con dấu: dấu đỏ mòn vẹt, dấu xanh phủ bụi
  for(const[x,cc]of[[250,'#c2304f'],[250,'#2fa06a']]){const y=cc==='#c2304f'?760:300;box(x-160,y-20,320,130,'#3b1f3f',20);box(x-138,y-4,276,86,cc,10)}conDau(250,800,1.7,'#f2476a');for(let i=0;i<7;i++)oval(150+i*34,880+12*(i%2),16,8,'#c2304f');
  if(h>0){const k=outCubic(h/.16);dauIn(1010,620,1.2,'APPROVED','#1f9f6a',-.12,h/.16,h>.6);
    // hoa trào ra từ dấu mực, phủ kín mặt bàn trừ chữ
    for(let i=0;i<70;i++){const a2=i*2.4,r=430+13*i,x=1010+cos(a2)*r*1.12,y=620+sin(a2)*r*.62,q=outBack((h-.25-i*.018)/.35);if(q<=0||x<-90||x>2010||y<-90||y>1170)continue;at(x,y,.2*sin(s.t+i),q*(1+.45*(i%3)/2));for(let j=0;j<3;j++){at(0,0,j*2.1+i);path('M0 0C20-40 70-50 96-20C70 10 20 14 0 0Z',j%2?'#46bf6a':'#2f9a58');done()}dauHoa([0,1,5,0,1][i%5],['#ffffff','#ff5c7a','#5fa8ff','#ffc0dc','#ffd92e'][i%5],0,i);done()}
    for(let i=0;i<6;i++){const q=clamp((h-.5-i*.1)/1.6);if(q>0&&q<1)ongS(1010+cos(i*1.05)*(520+800*q),620+sin(i*1.05)*(340+600*q),1.0,i*1.05+PI/2+.2*sin(s.t*6),{k:[LOAI.xanh,LOAI.nghe,LOAI.dat,LOAI.catla,LOAI.gi,LOAI.xanh][i],ph:floor(s.t*18+i)%2})}}
  // nhìn từ mặt giấy lên: đáy con dấu còn mới tinh, bụi và một con nhện con rơi ra
  const du=s.on('The one that',.6,.3,inOut);if(du>0&&h<-.02)vao(du,'tron',()=>{const u=max(0,s.hit('The one that')),sl=inCubic((h+.3)/.3);camera(960,540,1,.03*sin(u*2));bg('#5cc9c0','#1b8f86');for(let j=0;j<9;j++)for(let i=0;i<15;i++){const[x,y]=tamO(i,j,90,-60,-40);hex(x,y,70,'#ffffff14',7)}glow(960,-60,900,'#ffe9a8',.6);dot(960,-420,520,'#ffc64d');dot(960,-430,430,'#fff3c0');
    at(1290,560,-.5,2.6);path('M-30 40C-40 160-50 300-60 460H120C110 300 90 160 70 40Z','#e8466f');done();for(let i=0;i<4;i++){at(1110+i*26,330+i*104,-1.2+i*.12);box(-150,-46,300,92,i%2?DA:lite(DA,.06),46);done()}
    const K=lerp(lerp(.82,1,smooth(u/1.2)),4.2,sl);at(930,540+10*sin(u*3),-.06+.05*sin(u*2.2),K);box(-470,-250,940,540,'#1f2a3f55',40);box(-480,-270,940,540,'#3b1f3f',40);box(-440,-232,860,464,'#2fa06a',26);box(-440,-232,860,30,'#5fdb98',20);at(-10,0,0,2.3);for(let i=0;i<6;i++){at(0,0,i*1.047);path('M0 0C-22-16-24-56 0-78C24-56 22-16 0 0Z','#1f7a4e');done()}dot(0,0,18,'#5fdb98');done();for(const d of[-1,1])for(let i=0;i<3;i++)hex(-10+d*(270+(i%2)*60),-110+i*110,42,'#1f7a4e',12);
    const sp=min(1,u/1.6),nx=-300,ny=250+190*outBack(sp);line(nx,232,nx,ny,'#ffffff99',3);at(nx,ny+8*sin(u*6),.1*sin(u*5));for(const d of[-1,1])for(let i=0;i<4;i++)curve(0,0,d*30,-26+i*14,d*46,2+i*14,'#2a1436',5);dot(0,0,24,'#5b2f6e');eyes(0,-4,8,{gap:2.4,look:[.2,.6]});done();for(let i=0;i<9;i++){const q=frac(u*.6+rand(i));g.save();fade(.6*(1-q));dot((rand(i*3)-.5)*900,200+q*400,8+12*rand(i),'#fff0d8');g.restore()}done();done()},250,520);
  if(du>=1&&h<-.02)return done();
  const len=h<0?p*(1-inCubic((h+.18)/.18)):0,nh=smooth((h-.2)/.45),X=lerp(lerp(250,1010,smooth((s.t-1.1)/.9)),1800,nh),Y=lerp(lerp(340,600,smooth((s.t-1.1)/.9)),1250,nh),K=lerp(1.7,1.7+.9*len,1);softShadow(X+50*len,Y+20+90*len,170,60,.35);at(X,Y-60*len,.06*sin(s.t*3)*(1-nh));conDau(0,0,K,'#2fa06a');tayBan(K*20,-118*K+lerp(-700,0,p)*0+lerp(760,0,smooth(s.t/.5)),.86*K,-.35,{f:-1,co:.8});done();if(s.t>.55)for(let i=0;i<9;i++){const q=(s.t-.55)/1.1;if(q<1){g.save();fade(.6*(1-q));dot(250+(rand(i)-.5)*300*(1+q),300-140*q*rand(i*3),10+16*rand(i),'#fff0d8');g.restore()}}done()},
'tat-den':s=>{
  const t0=s.at('turn off')+.35,off=smooth((s.t-t0)/.12),z=smooth((s.t-t0+.2)/2.4);camera(lerp(960,1090,z),lerp(540,470,z),lerp(1,1.75,z));bg('#0a0d38','#1f2468','#4a3f98');stars({n:120});moon(1620,150,90);glow(1620,150,330,'#cfd8ff',.4);city(900,{c:'#1a1a56',h:420,lit:.12,seed:4});
  // mặt tiền nhà ban đêm, chỉ ô cửa của bạn còn sáng
  box(420,-200,1080,1500,'#2f2a78');box(1330,-200,170,1500,'#231f60');for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=500+i*300,y=-140+j*330;if(i===1&&j===1||(i===2&&j===1))continue;box(x,y,190,220,'#1b1852',8);box(x+10,y+10,170,200,'#262268',4);line(x+95,y+10,x+95,y+210,'#1b1852',8)}
  const wx=800,wy=170,ww=500,wh=330;box(wx-20,wy-20,ww+40,wh+40,'#e8dcc4',8);box(wx,wy,ww,wh,mix('#ffd98a','#161a55',off));if(off<1)glow(wx+250,wy+165,460,'#ffd98a',.6*(1-off));clip(()=>g.rect(wx,wy,ww,wh),()=>{g.save();fade(1-off);path(`M${wx+110} ${wy}V${wy+50}`,'none');line(wx+130,wy,wx+130,wy+70,'#5b3a2a',5);path(`M${wx+130} ${wy+60}C${wx+90} ${wy+64} ${wx+80} ${wy+100} ${wx+76} ${wy+120}H${wx+184}C${wx+180} ${wy+100} ${wx+170} ${wy+64} ${wx+130} ${wy+60}Z`,'#e0913a');g.restore();const q=smooth((s.t-t0-.25)/.9);at(lerp(wx+230,wx-190,q),wy+wh+16);oval(0,-190,58,62,off>.5?'#0d1040':'#5b3a4a');path('M-96 0C-90-110-50-134 0-134C50-134 90-110 96 0Z',off>.5?'#0d1040':'#7a3a4a');limb(60,-100,off>.5?70:-90,off>.5?-20:-200,60,60,-1,off>.5?'#0d1040':'#7a3a4a',30);done();chauCay(wx+385,wy+wh-8,.72,{});if(off>0)phuSang('#0f1450',.42*off);poly([[wx+260,wy],[wx+500,wy],[wx+430,wy+wh],[wx+120,wy+wh]],alpha('#cfe0ff',.22*off))});
  // cánh cửa sổ để hé, rèm phất ra ngoài
  box(wx+ww/2-8,wy,16,wh,'#e8dcc4');poly([[wx,wy],[wx-120,wy-34],[wx-120,wy+wh+34],[wx,wy+wh]],'#cfe0ff33');g.beginPath();poly2([[wx,wy],[wx-120,wy-34],[wx-120,wy+wh+34],[wx,wy+wh]]);g.closePath();pen('#e8dcc4',16);path(`M${wx+6} ${wy+6}C${wx-50+30*sin(s.t*1.8)} ${wy+120} ${wx-120+40*sin(s.t*1.6)} ${wy+190} ${wx-60+50*sin(s.t*1.8)} ${wy+wh+46}C${wx-10} ${wy+wh+20} ${wx+30} ${wy+200} ${wx+66} ${wy+6}Z`,'#fff6e0cc');box(wx-50,wy+wh+16,ww+100,26,'#fff1d0',6);
  // đốm sáng bé xíu bay ngang: có ai đó đang tới
  const q=clamp((s.t-t0-.7)/2.2);if(q>0){const x=lerp(330,wx+60,smooth(q)),y=260+70*sin(q*9);ong(x,y,.5,{k:LOAI.catla,bay:1,cuoi:.6,nhin:[.8,0]});glow(x,y,70,'#cfe0ff',.35)}done();vignette(.35,'#050526')},
'lo-tron':s=>{
  const k=[s.on('Small',.35,.1),s.on('round',.35,.1),s.on('perfect',.35,.1)],z=smooth((s.t-s.at('Small')+.5)/1.1),e=smooth((s.t-s.at('perfect')-.1)/1.6);
  camera(lerp(lerp(1120,960,z),1130,e),lerp(lerp(860,560,z),586,e),lerp(lerp(1.5,1.0,z),1.75,e),lerp(-.1,.03,z));bg('#8fe0ff','#fff3c0','#ffd98a');glow(1350,240,760,'#fffbe0',.95);rays(1350,240,{n:16,r:1900,a:.25,c:'#fffbe0'});g.save();fade(.7);for(let i=0;i<7;i++)glow(rand(i)*1900,rand(i*3)*1000,140,'#ffffff',.5);g.restore();
  // khung cửa sổ mờ phía sau
  box(200,-300,40,1700,'#fff6e0aa');box(1500,-300,40,1700,'#fff6e0aa');laTo(310,1010,6.6,-1.0,[],{c:'#2f9f5a',gan:'#8fe08a'});laTo(1730,1180,6.4,.75,[],{c:'#36a862',gan:'#8fe08a'});
  const S=9.4,r=.04*sin(s.t*1.2);laTo(960,880,S,r,LO3);// ánh nắng rọi qua từng lỗ
  LO3.forEach(([a,b,q],i)=>{const x=960+a*S,y=880+b*S;if(k[i]>0){g.save();fade(.55*k[i]);poly([[x-q*S*.8,y+q*S*.4],[x+q*S*.8,y-q*S*.4],[x-300+q*S*1.2,1500],[x-300-q*S*1.8,1500]],vgrad(y,1400,'#fffbd0','#fffbd000'));g.restore();const h=s.hit(['Small','round','perfect'][i]);ring(x,y,q*S+10+18*outBack(k[i])+50*clamp(h-.2)*(h<1.2?1:0),'#ffffff',10*(1-.8*clamp((h-.3)/.7))+.5)}});
  // giọt sương trên lá
  for(const[x,y,q]of[[820,330,24],[1130,800,30],[760,760,18],[1010,160,16]]){dot(x+3,y+5,q,'#1f7a4a88');dot(x,y,q,'#d8fff0cc');dot(x-q*.3,y-q*.35,q*.3,'#ffffff')}done();vignette(.18,'#1f5a2a')},
'cai-chan':s=>{
  const b=s.on('rolled them',.7,.45,inOut);
  if(b<1){const cat=smooth((s.t-.1)/1.35),bay=smooth((s.t-s.at('She carried')+.25)/1.1);camera(lerp(1000,1060,bay),lerp(560,470,bay),lerp(1.4,1.02,bay),.04);bg('#a8ecff','#fff6cf');glow(300,200,700,'#fffbe0',.9);box(1560,-300,60,1700,'#fff6e0');box(-300,1000,2700,400,'#ffdf9e');laTo(1650,1300,6,.5,LO3,{c:'#36a862',gan:'#8fe08a'});
    const S=9.6,LX=700,LY=1010,rx=18,ry=-60,rr=11,X=LX+rx*S,Y=LY+ry*S,done_=cat>=1;laTo(LX,LY,S,.0,[...LO3,[rx,ry,done_?rr:0]]);// vết cắt chạy vòng tròn
    if(!done_){g.beginPath();g.arc(X,Y,rr*S,-PI/2,-PI/2+TAU*cat);pen('#f4fff0',15);g.beginPath();g.arc(X,Y,rr*S+3,-PI/2,-PI/2+TAU*cat);pen('#1f7a44',5)}
    const a=-PI/2+TAU*cat,ox=done_?lerp(X,1500,bay):X+cos(a)*rr*S,oy=done_?lerp(Y-60,190,bay)-60*sin(bay*PI):Y+sin(a)*rr*S;if(done_){at(ox+16,oy+120,.35+.2*sin(s.t*9));oval(0,0,rr*S*.98,rr*S*.5,'#2f8f55');oval(-4,-8,rr*S*.98,rr*S*.5,'#5fdb88');line(-rr*S*.8,-8,rr*S*.8,-8,'#bff5b0',5);done();ong(ox,oy,2.0,{k:LOAI.catla,bay:1,cuoi:.8,nhin:[.8,-.2],taTay:[50,58]})}else{for(let i=0;i<5;i++){const q=frac(s.t*3+i/5);dot(ox+(rand(i)-.5)*80,oy+90*q,5*(1-q)+1,'#8fe08a')}ong(ox-118,oy-52,1.5,{k:LOAI.catla,rot:.4,chan:'dat',nhin:[.6,.7],mi:.2,ha:.25+.25*sin(s.t*26),cuoi:.2})}done()}
  if(b>0)vao(b,'tron',()=>{const u=max(0,s.hit('rolled them')),v=clamp((u-.15)/1.3),e=s.on('laid one egg',.5,.1,outBack),z=smooth((s.t-s.at('and laid')+.3)/1.2);// trong lòng ống tre
    camera(lerp(900,860,z),lerp(540,600,z),lerp(1.05,1.55,z));bg('#ffe0a0','#ffc27a');box(-300,150,2700,780,'#c9a24a',40);box(-300,150,2700,70,'#e8cc7a',30);box(-300,860,2700,70,'#a87f32',30);box(-300,240,2700,600,'#4a2f1c');box(-300,240,2700,120,'#38210f');glow(1900,540,900,'#fff0b0',.75);
    // từng mảnh lá tròn xếp gối nhau thành cái giường cuộn
    for(let i=0;i<9;i++){const q=outCubic((v*1.5-i*.11)/.35);if(q<=0)continue;const x=lerp(2100,560+(i%5)*170,q),y=lerp(500,i<5?760-10*(i%2):330+8*(i%2),q);at(x,y,lerp(4,(i<5?0:PI)+.05*(i%3-1),q));path('M-150 0C-140 60 140 60 150 0C130-34-130-34-150 0Z',i%2?'#4fcf78':'#3fb566');curve(-130,2,0,30,130,2,'#bff5b0',5);done()}
    {const q=outCubic((v*1.5-.9)/.4);if(q>0){at(440,545,0,q,1);path('M60-230C-40-190-40 190 60 230C10 120 10-120 60-230Z','#36a862');done()}}
    vienPhan(lerp(2300,820,outCubic((u-.55)/.8)),lerp(610,660,smooth((u-.55)/.8)),1.55,e);if(e>0)glow(830,560,260,'#fff6d0',.5*e);ong(lerp(1900,1470,smooth((u-.5)/.9)),540,2.15,{k:LOAI.catla,dir:-1,chan:'treo',nhin:[.8,.4],cuoi:.9,mi:.1,di:u*30,cup:.2});done();vignette(.3,'#2a1406')},1500,330)},
'ket':s=>{
  const b=s.on('for the lid',.8,.55,inOut),v=s.at('She is coming');
  if(b<1){const z=smooth(s.t/3.2);camera(lerp(900,1230,z),lerp(560,470,z),lerp(1.06,1.38,z));phong({mo:1,lo:1,den:0,troi:['#fff0b0','#c9f4e0','#7fd8ee']});// bàn trống trơn, nắng sớm
    g.save();fade(.3);poly([[1080,120],[1650,120],[1200,1100],[200,1100]],vgrad(120,1100,'#fff6c0','#fff6c000'));g.restore();cocCaPhe(520,840,.95);motes(26,{c:'#fff6c8',a:.6});
    const q=smooth((s.t-v+.2)/1.5);if(s.t>v-.2){const x=lerp(1260,1500,q),y=lerp(300,395,q)-50*sin(q*PI);ong(x,y,lerp(.25,.85,q),{k:LOAI.catla,bay:1,cuoi:.9,nhin:[.8,0]})}done()}
  if(b>0)vao(b,'tron',()=>{// từ trong ổ nhìn ra: miệng ống tròn đầy nắng, mẹ đặt nắp lá, nắng lọt qua lá
    const u=max(0,s.hit('for the lid')),D=max(1.6,s.d-s.at('for the lid')),m=smooth((u-.3)/.9),x=lerp(1560,960,m),y=lerp(250,470,m);const gan=smooth((u-1.9)/2);camera(960,lerp(540,610,gan),lerp(lerp(1.12,1,smooth(u/1.5)),1.2,gan));bg('#1f3a20');for(let i=5;i>=0;i--)dot(960,470,330+i*170,['#4f9f55','#3f8a4a','#347840','#2a6636','#22562e','#1b4626'][i]);for(let i=0;i<22;i++){const a=i/22*TAU;curve(960+cos(a)*335,470+sin(a)*335,960+cos(a+.1)*700,470+sin(a+.1)*700,960+cos(a)*1300,470+sin(a)*1300,'#8fe08a33',9)}
    clip(()=>g.arc(960,470,322,0,TAU),()=>{box(600,120,720,720,vgrad(150,800,'#6fd0f5','#fff6cf'));glow(1080,300,420,'#fffbe0',.9);for(let i=0;i<9;i++)hoa(660+i*76,850,.8,[0,1,3,5,2][i%5],{h:120+70*rand(i),sd:i});ong(1130+30*sin(u*2),380,.5,{k:LOAI.nghe,bay:1,dir:-1});ong(780,330+20*sin(u*3),.4,{k:LOAI.xanh,bay:1})});
    // mẹ mang nắp tới
    if(m<1||u<1.7){const rut=smooth((u-1.25)/.5);clip(()=>g.arc(960,470,322,0,TAU),()=>ong(x+190+420*rut,y-40,1.9,{k:LOAI.catla,dir:-1,bay:1,cuoi:1,nhin:[.8,.2],taTay:[96,40]}))}
    const S=lerp(120,330,m);if(u>.02){glow(960,470,560*m,'#d8ff9a',.55*m);at(x,y,lerp(1.4,0,m));dot(0,0,S,mix('#4fcf78','#a8f07a',m));dot(-S*.1,-S*.14,S*.78,alpha('#e8ffb0',.45*m+.1));line(-S,0,S,0,'#e8ffc0',9);clip(()=>g.arc(0,0,S*.97,0,TAU),()=>{for(let i=0;i<8;i++)for(const d of[-1,1]){const xx=-S*.86+i*S*.23,L=S*sqrt(max(0,1-(xx/S)**2));curve(xx,0,xx+S*.12,d*L*.45,xx+S*.26,d*min(L*.8,S*.9),'#d8ffb0',5)}});ring(0,0,S,'#2f8f45',9);if(m>.98){const e=smooth((u-1.15)/.2)*(1-smooth((u-2.2)/.7));if(e>0){g.save();fade(.34*e);clip(()=>g.arc(0,0,S*.96,0,TAU),()=>{const y=-20-40*smooth((u-2.2)/.7);oval(-10,y+40,86,120,'#1f5a2a');oval(-10,y-100,62,54,'#1f5a2a');for(const d of[-1,1]){curve(-10+d*20,y-140,-10+d*40,y-200,-10+d*70,y-206+8*sin(s.t*7),'#1f5a2a',12);oval(-10+d*(130+16*sin(s.t*30)),y-10,96,40,'#1f5a2a',d*-.35);curve(-10+d*60,y,-10+d*140,y+90,-10+d*170,y+60+14*sin(s.t*8+d),'#1f5a2a',14)}});g.restore()}}done()}
    // quả trứng nằm yên trên viên phấn, có ánh lá
    glow(960,930,520,'#d8ff9a',.35+.25*m);vienPhan(960,1010,2.2,1);done();vignette(.35+.1*m,'#081a08')},1500,330)},
});
KZ.enter({'doc-lai':{type:'wipe',dir:'left',len:.6},'hoa-ve':{type:'zoom',x:330,y:560,len:.6},'dat-trong':{type:'zoom',x:1470,y:640,len:.6},'duyet':{type:'push',dir:'up',len:.6},'tat-den':{type:'wipe',dir:'down',len:.6},'lo-tron':{type:'zoom',x:1126,y:560,len:.7},'cai-chan':{type:'zoom',x:1090,y:560,len:.6},'ket':{type:'wipe',dir:'left',len:.55}});

})();
