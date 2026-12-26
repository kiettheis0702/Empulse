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
// ===== RÁC QUỸ ĐẠO: bảng màu, thanh tra Mũ, con ốc, hai vệ tinh, mảnh vỡ =====
const CT='#ff7a1c',CT2='#d8430f',CT3='#ffb469',KEM='#fff1d6',XA='#3d6485',XA2='#223b56',XA3='#7fa9c4',MUC='#14233a',THEP='#b4c6d4',THEP2='#74899d',THEP3='#eef6fa',VG='#ffd23f';
const mo=(p,f)=>{if(p<=0)return;save();fade(p);f();done()};
const lac=(f,a,p=0)=>a*sin(T*f+p);
// ---------- THANH TRA MŨ: mũ bảo hiểm có tay chân. Gốc ở hông, mũ ở (0,-168), chân tới y=+92 ----------
function mu(x,y,s,o={}){const {rot=0,look=[0,0],smile=.6,open=0,mood=0,shut,lh,rh,chan='bay',dir=1,phut=0,nghieng=0,den=1,cam,sau=0,brow}=o;at(x,y,rot,s*dir,s);
  const V=[CT,CT2],w=T*9,sway=.5*sin(T*1.9);
  if(phut)for(const d of[-1,1]){at(d*44,8,d*.12,.62,.62*phut*(.85+.2*sin(T*31+d)));at(0,0,PI);flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff'],seed:d});done();done()}
  for(const d of[-1,1]){box(d*44-20,-96,40,100,d<0?XA3:XA,14);box(d*44-12,-6,24,16,MUC,5)}
  const F=chan==='ngoi'?[[-70,34],[-34,62]]:chan==='dung'?[[-26,92],[30,92]]:chan==='chay'?[[46*cos(w),84-max(0,sin(w))*34],[-46*cos(w),84-max(0,-sin(w))*34]]:[[-34+10*sway,84+6*sway],[30+14*sway,72-10*sway]];
  F.forEach(([a,b],i)=>{const bx=i?20:-20;limb(bx,-2,a,b-10,46,48,chan==='ngoi'?1:-1,i?XA2:XA,27);at(a,b,chan==='bay'?.3+.2*sway:chan==='ngoi'?-.25:0);path('M-20-14H14Q36-12 38 8H-20Z',i?CT2:CT);box(-20,4,58,8,MUC,3);done()});
  const L=lh||[-100,-30+8*sin(T*2)],R=rh||[100,-30+8*sin(T*2+1)];
  const tay=(sx,q,b,c)=>{const e=limb(sx,-82,q[0],q[1],62,62,b,c,26);dot(e[0],e[1],19,KEM);dot(e[0]+3,e[1]+4,14,'#ffdcae');return e};
  const hl=tay(-46,L,1,XA2);
  path('M-52-104Q0-122 52-104L60-6Q0 16-60-6Z',CT);path('M12-114Q34-112 52-104L60-6Q40 4 16 7Q34-50 12-114Z',CT2);
  path('M-38-110L-26-110L-20 6L-34 3Z',KEM);path('M38-110L26-110L20 6L34 3Z','#ffe0b0');path('M-57-46Q0-28 57-46L59-28Q0-10-59-28Z',KEM);path('M-57-40Q0-22 57-40L57.500-36Q0-18-57.500-36Z','#bcd0dd');
  at(0,-112,nghieng);
  // mũ bảo hiểm
  if(den){const q=.5+.5*sin(T*7);glow(0,-164,64,'#ffd23f',.35+.4*q);box(-22,-172,44,26,mix('#e8a41f','#fff0a0',q),10);box(-30,-150,60,12,MUC,5)}
  path('M-108-34C-112-116-62-154 0-154C64-154 112-114 108-32C106-6 96 16 72 24L-66 26C-94 18-106-6-108-34Z',CT);
  path('M22-152C76-142 110-104 108-32C106-6 96 16 72 24L18 25C62 4 86-90 22-152Z',CT2);
  path('M-16-153.500H16L20-88H-20Z',KEM);path('M4-153.900H16L20-88H8Z','#ffd9a6');
  path('M-92-96C-80-122-58-138-34-143','#ffc78e',9);
  if(sau){path('M-98 4Q0 34 96 0L92 14Q0 46-88 20Z',MUC);box(-40,-60,80,34,KEM,8);for(let i=0;i<4;i++)poly([[-36+i*20,-30],[-24+i*20,-30],[-14+i*20,-56],[-26+i*20,-56]],CT)}
  else{path('M-86-74C-60-98 62-98 88-74C98-48 94-22 80-4C40 10-40 10-78-4C-94-22-96-48-86-74Z',MUC);path('M-78-70C-54-88 56-88 80-70C88-48 86-26 74-10C38 2-36 2-72-10C-86-26-86-48-78-70Z','#1f3f60');
    save();g.beginPath();poly2([[-60,-96],[-22,-96],[-54,10],[-92,10]]);g.clip();path('M-78-70C-54-88 56-88 80-70C88-48 86-26 74-10C38 2-36 2-72-10C-86-26-86-48-78-70Z','#33608a');done();
    eyes(0,-44,21,{gap:3,look,mood,brow,shut:shut??blink(T,3),c:'#fff6d8',iris:'#0f2036',bc:'#ffcf7a',seed:3});if(open>.04||smile!==.6)mouth(0,-14,26,{smile,open,c:'#ffcf7a',tongue:'#ff7d5a'})}
  path('M-66 26L72 24Q66 40 40 42H-36Q-60 42-66 26Z',MUC);for(const d of[-1,1]){dot(d*99,-36,15,KEM);dot(d*99,-36,8,THEP2)}
  done();
  const hr=tay(46,R,-1,XA);if(o.hold){save();g.translate(hr[0],hr[1]);o.hold();done()}if(o.holdL){save();g.translate(hl[0],hl[1]);o.holdL();done()}done()}
function but(x,y,s,rot=0,k=0){at(x,y,rot,s);path('M-9-70H9V58L0 86L-9 58Z',CT);path('M3-70H9V58L0 86L3 58Z',CT2);path('M-9 58H9L0 86Z',KEM);path('M-3.500 76H3.500L0 88Z',MUC);box(-10,-46,20,10,KEM);box(-6,-84+9*k,12,16,THEP,4);box(9,-66,6,46,THEP2,3);done()}
function coc(x,y,s,rot=0){at(x,y,rot,s);box(-66,-14,132,20,CT2,7);box(-66,-14,132,9,CT,5);path('M-42-14L-13-142Q0-152 13-142L42-14Z',CT);path('M10-146L13-142L42-14H18Z',CT2);path('M-35-46H35L28.500-76H-28.500Z',KEM);path('M-22-104H22L16-130H-16Z',KEM);path('M17-46H35L28.500-76H14Z','#ffd9a6');path('M12-104H22L16-130H9Z','#ffd9a6');done()}
function bang(pts,w=26,p=1){if(p<=0)return;const n=max(2,floor((pts.length-1)*p)+1);save();g.lineCap='butt';poly(pts.slice(0,n),KEM,w,false);g.setLineDash([w*1.15,w*1.15]);poly(pts.slice(0,n),CT,w,false);g.setLineDash([]);done()}
// ---------- CON ỐC: nhân chứng. Dài khoảng 200, đầu ở trên, có vệt sơn cam để nhận ra ----------
function oc(x,y,s,rot=0,o={}){const {look=[0,.2],mood=0,smile=.25,open=0,shut,mat=1,sang=1}=o;at(x,y,rot,s);
  path('M-25-34H25V84L0 118L-25 84Z',THEP2);path('M-25-34H4V112L0 118L-25 84Z',THEP);
  for(let i=0;i<7;i++){const y0=-14+i*15,q=i>5?8:0;path(`M${-34+q} ${y0+7}L${34-q} ${y0-4}L${34-q} ${y0+4}L${-34+q} ${y0+15}Z`,i%2?THEP2:'#8ea2b4');path(`M${-34+q} ${y0+7}L4 ${y0+1}V${y0+8}L${-34+q} ${y0+15}Z`,THEP3)}
  path('M-74-34C-76-92-44-116 0-116C44-116 76-92 74-34Q0-22-74-34Z',THEP);path('M20-114C54-108 76-84 74-34Q44-29 20-28C46-52 44-92 20-114Z',THEP2);path('M-64-58C-60-84-46-98-30-104',THEP3,8);
  path('M-13-116.500V-100H13V-116.500Q0-118-13-116.500Z',MUC);path('M40-103C56-94 66-82 71-66L48-70C46-84 44-94 40-103Z',CT);
  if(mat){eyes(0,-66,17,{gap:3,look,mood,shut:shut??blink(T,1),seed:1,bc:MUC});mouth(0,-42,20,{smile,open,c:MUC})}
  done()}
// ---------- IRIDIUM: thân lăng trụ cao, hai cánh pin, ba tấm ăng ten ----------
function pin(x,y,w,h,rot,o={}){const {c='#2c6fd2',c2='#1c479c',n=5}=o;at(x,y,rot);box(-w/2-6,-h/2-6,w+12,h+12,KEM,6);box(-w/2,-h/2,w,h,c);poly([[-w/2,h/2],[w/2,-h/2],[w/2,h/2]],c2);save();fade(.55);for(let i=1;i<n;i++)line(-w/2,-h/2+i*h/n,w/2,-h/2+i*h/n,'#9ad4ff',3);line(0,-h/2,0,h/2,'#9ad4ff',3);done();done()}
function iri(x,y,s,rot=0,o={}){const {mat=1,look=[0,0],smile=.6,open=0,mood=0,shut,den=1,canh=1,tay=0,lh,rh,sweat=0,phut=0}=o;at(x,y,rot,s);
  if(den)glow(0,-206,90,'#7fe9ff',.5+.3*sin(T*5));
  for(const d of[-1,1]){line(d*44,-20,d*96,-20,THEP2,12);line(d*44,-24,d*96,-24,THEP,5);if(canh>0)pin(d*(96+62*canh),-20,118*canh,250,0)}
  if(phut){at(0,186,PI,.7,.7*phut);flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff']});done()}
  for(const d of[-1,1]){at(d*40,120,d*-.42);box(-27,0,54,150,THEP2,6);box(-27,0,46,150,'#cfe9f4',6);for(let i=0;i<5;i++)box(-20,12+i*27,32,16,'#9fcbe0',4);done()}
  path('M-52-180L0-196L52-180V176L0 192L-52 176Z','#f3eee0');path('M10-193L52-180V176L10 189Z','#c4bba8');path('M-52-60L10-46L52-60V-26L10-10L-52-26Z',VG);path('M10-46L52-60V-26L10-10Z','#d99a1c');
  path('M-52 96L10 112L52 96V130L10 146L-52 130Z',VG);path('M10 112L52 96V130L10 146Z','#d99a1c');for(let i=0;i<3;i++){box(-40,6+i*26,34,15,'#7fb6d6',4);box(18,4+i*26,24,15,'#5b8fb0',4)}
  box(-30,120,60,140,THEP,8);box(8,120,22,140,THEP2,6);for(let i=0;i<5;i++)box(-22,132+i*25,26,14,THEP3,4);
  for(const d of[-1,0,1]){line(d*28,-184,d*36,-214,THEP2,6);dot(d*36,-216,10,d?THEP:den?'#8ff2ff':THEP2)}
  if(mat){eyes(-2,-118,20,{gap:2.5,look,mood,shut,seed:7,bc:MUC});mouth(-2,-84,28,{smile,open,c:MUC});if(sweat)for(let i=0;i<4;i++){const q=frac(T*.8+i/4);mo((1-q)*sweat,()=>{at((i%2?1:-1)*(58+20*q),-150+90*q);path('M0-14Q11 4 0 10Q-11 4 0-14Z','#8fe4ff');done()})}}
  if(tay){const L=lh||[-150,60],R=rh||[150,60];for(const[q,d]of[[L,-1],[R,1]]){const e=limb(d*46,20,q[0],q[1],78,78,d<0?1:-1,THEP2,16);dot(e[0],e[1],16,KEM)}}
  done()}
// ---------- COSMOS: trống tròn phủ pin mặt trời, cần dài có quả nặng, đang ngủ ----------
function kos(x,y,s,rot=0,o={}){const {chet=1,lid=0,look=[0,0],smile=.4,open=0,mood=0,shut=1,can=1,mat=1,bui=chet,den=1-chet,ngay=0,tay=0,lh,rh}=o,q=chet*.42,C=c=>mix(c,'#6f8090',q);at(x,y,rot,s);
  if(can>0){const h=430*can;for(const d of[-1,1])line(d*10,-168,d*4,-168-h,C(THEP2),6);for(let i=0;i<12*can;i++){const a=-176-i*36,w=10-i*.5;line(-w,a,w,a-18,C(THEP),4);line(w,a-18,-w,a-36,C(THEP),4)}box(-24,-168-h-46,48,56,C('#e0a34a'),10);box(4,-168-h-46,20,56,C('#b0742a'),8)}
  for(const d of[-1,1]){line(d*70,128,d*150,206,C(THEP2),7);line(d*30,132,d*52,232,C(THEP2),7);dot(d*150,206,9,C(CT));dot(d*52,232,9,C(CT))}
  path('M-96-126Q0-196 96-126Z',C('#dfe9e4'));path('M20-158Q64-150 96-126H30Z',C('#a9bdb8'));box(-24,-178,48,26,C(THEP2),6);
  box(-132,-132,264,262,C('#2b8c88'),16);
  clip(()=>g.roundRect(-132,-132,264,262,16),()=>{for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=-1.35+i*.3375,x0=132*sin(a),x1=132*sin(a+.3);box(x0,r?66:-120,max(3,x1-x0),r?56:62,C(i%2?'#174a86':'#1f5da0'));if(i<4)box(x0,r?66:-120,max(2,(x1-x0)*.35),r?56:62,C('#4a93cf'))}
    box(-132,-54,264,114,C('#e9e2cd'));box(-132,-54,264,10,C('#c86a2c'));box(-132,50,264,10,C('#c86a2c'));save();fade(.32);box(52,-140,90,280,'#0e2440');box(96,-140,50,280,'#0e2440');done();save();fade(.3);box(-120,-140,22,280,'#ffffff');done();
    if(bui)for(let i=0;i<26;i++){save();fade(.5*bui);dot((rand(i+2)-.5)*250,(rand(i+40)-.5)*250,3+8*rand(i+9),i%3?'#a99f8f':'#5f6b78');done()}
    if(bui>.5){line(-100,-44,-78,-16,'#6b6257',4);line(-78,-16,-92,6,'#6b6257',4)}});
  for(let i=0;i<4;i++)dot(-105+i*18,38,6,den>i/4+.05?[VG,'#7dff9a',CT,'#8fe9ff'][i]:'#4a5560');
  if(mat){const L=C('#cfc6ae');for(const d of[-1,1])if(shut<1)eye(d*42-6,-12,30,{look,lid,lidc:L,shut,iris:MUC});else curve(d*42-32,-10,d*42-6,16,d*42+20,-10,MUC,7);if(mood)for(const d of[-1,1])line(d*42-30,-50+d*mood*8,d*42+18,-50-d*mood*8,MUC,7);mouth(-6,26,32,{smile,open,c:MUC})}
  if(ngay)for(let i=0;i<3;i++){const u=frac(T*.33+i/3);mo(sin(u*PI)*.9*ngay,()=>{const X=120+150*u+18*sin(u*9),Y=-60-190*u;ring(X,Y,10+26*u,'#dff4ff',5);dot(X-8*u-3,Y-9*u-3,3+4*u,'#ffffff')})}
  if(tay){const L=lh||[-190,30],R=rh||[190,30];for(const[p,d]of[[L,-1],[R,1]]){const e=limb(d*126,10,p[0],p[1],72,72,d<0?1:-1,C(THEP2),17);dot(e[0],e[1],17,KEM)}}
  done()}
// ---------- MẢNH VỠ: 7 loại, hai tông, i chọn loại ----------
function mv(i,x,y,s,rot=0,o={}){const {sang=0}=o,k=((floor(i)%7)+7)%7;if(s<=0)return;at(x,y,rot,s);const L=c=>sang?mix(c,sang===1?'#ff8a2e':sang,.75):c;
  if(k===0){poly([[-46,-30],[30,-44],[50,10],[8,16],[-6,42],[-40,22]],L('#1c479c'));poly([[-46,-30],[30,-44],[8,0],[-40,22]],L('#3b86e0'));line(-20,-36,-4,28,'#9ad4ff',3);line(-44,-4,48,-14,'#9ad4ff',3)}
  else if(k===1){poly([[-40,-18],[-8,-36],[34,-20],[44,16],[10,30],[-30,24]],L(VG));poly([[-8,-36],[34,-20],[44,16],[6,4]],L('#d9921c'));line(-8,-36,6,4,'#fff3b8',4)}
  else if(k===2){box(-60,-7,120,14,L(THEP2),5);box(-60,-7,120,6,L(THEP3),3);box(36,-16,16,32,L(CT),4)}
  else if(k===3){path('M-38-34H26L42-8L30 34H-30L-44 4Z',L('#8ba0b2'));path('M-38-34H26L4 4L-44 4Z',L('#d5e2ea'));dot(-14,-14,8,MUC);dot(18,16,8,MUC)}
  else if(k===4){path('M-20-52L24-40L30 44L-6 54L-26 18Z',L('#9fcbe0'));path('M-20-52L24-40L-26 18Z',L('#e6f7ff'))}
  else if(k===5){path('M-34-34H-10V10H34V34H-34Z',L('#e9e2cd'));path('M-10 10H34V34H-6Z',L('#b3a98f'));dot(-22,-20,5,MUC);dot(22,22,5,MUC)}
  else{path('M-20-16L0-26L20-16V8L0 18L-20 8Z',L(THEP));path('M0-26L20-16V8L0 18Z',L(THEP2));dot(0,-4,9,MUC)}done()}
// ---------- XE HƠI nhìn nghiêng, gốc ở mặt đường, dài khoảng 420 ----------
function xeHoi(x,y,s,o={}){const {c='#2fa7a0',gi=0,lan=0,den=0,mat}=o,b=mix(c,'#a8653a',gi*.6);at(x,y,0,s);if(!o.nobong)softShadow(0,4,230,20,.35);
  path('M-206-44Q-214-104-160-112L-112-120Q-84-186-34-190H42Q92-186 128-122L176-112Q212-104 208-44Z',b);path('M-206-44Q-206-66-200-82H204Q210-66 208-44Z',dark(b,.28));path('M-100-122Q-76-172-32-174H-4V-122Z',gi?'#7f97a0':'#bfeaf5');path('M8-174H40Q80-172 110-122H8Z',gi?'#6b828c':'#93d3ea');line(2,-172,2,-60,dark(b,.3),4);path('M-150-108Q-60-118 60-118',lite(b,.35),6);box(26,-104,34,8,dark(b,.4),4);
  box(182,-100,26,24,den?'#fff6c0':'#cfc7ae',7);box(-210,-98,16,26,'#e2463a',6);if(gi)for(let i=0;i<12;i++)oval(-170+rand(i+3)*350,-60-60*rand(i+8),7+18*rand(i),5+8*rand(i+5),'#8a4a2a');
  for(const d of[-1,1]){at(d*122,-36+(gi&&d<0?10:0),lan);dot(0,0,44,MUC);dot(0,0,25,THEP);for(let i=0;i<5;i++){const a=i/5*TAU;line(0,0,cos(a)*22,sin(a)*22,THEP2,6)}dot(0,0,8,MUC);done()}if(mat)mat();done()}

// ==== src/01-nen.js
// ===== NỀN: Trái Đất nhìn từ quỹ đạo, bầu trời, quỹ đạo 3 chiều, lãnh nguyên =====
const BM={dem:{sea:'#16365c',land:'#24607a',li:'#3f8c9c',may:'#5b8fb4',atm:'#53e0e6',sky:['#1c4468','#122a49','#0b1830']},
 ngay:{sea:'#1f97e6',land:'#58c56e',li:'#a5e07c',may:'#ffffff',atm:'#c5f6ff',sky:['#2f7fbd','#1c4f86','#122f58']},
 hoang:{sea:'#40509e',land:'#8a5b9c',li:'#d5809a',may:'#ffc2a0',atm:'#ffab6b',sky:['#e2705a','#6d4a86','#25305f']},
 tuyet:{sea:'#2c6f9e',land:'#dcecf5',li:'#ffffff',may:'#f4fbff',atm:'#9fe8f5',sky:['#2d6488','#1b3e60','#10233f']},
 ngoc:{sea:'#12a8b8',land:'#f2cf7c',li:'#ffe7ad',may:'#ffffff',atm:'#d5fff5',sky:['#1f8ba6','#17567f','#10305a']},
 cam:{sea:'#c4502c',land:'#ff9a4a',li:'#ffc27a',may:'#ffe3bd',atm:'#ffe08a',sky:['#f2894a','#a83c4a','#46204e']}};
const troi=(b,o={})=>{const p=BM[b]||BM.dem;bg(...(o.c||p.sky));if(o.dai!==0){for(let i=0;i<4;i++)glow(200+i*520,170+230*rand(i+(o.seed||1)),460+160*rand(i+4),p.atm,.13)}stars({n:o.n||120,seed:o.seed||1,dx:o.dx||0,dy:o.dy||0,a:o.a??.9,c:['#ffffff','#ffe2b0','#bfe6ff']})};
// mép Trái Đất: y = đỉnh cong tại x; spin làm mặt đất trôi
function vanh(o={}){const {x=960,y=760,R=2600,spin=T*.012,b='dem',may=1,n=15,den=0,atm=1,seed=1}=o,p=BM[b],cy=y+R;
  if(atm){dot(x,cy,R*1.055,rgrad(x,cy,R*.985,R*1.055,alpha(p.atm,.85),alpha(p.atm,.28),alpha(p.atm,0)))}
  clip(()=>g.arc(x,cy,R,0,TAU),()=>{dot(x,cy,R,p.sea);const span=1.15;
    for(let i=0;i<n;i++){const a=(frac(rand(seed+i*3.3)+spin)-.5)*span,d=pow(rand(seed+i*5.1),1.3)*.34,rr=R*(1-d*.55),k=R/2600*(1.1+1.6*d+rand(i+seed)*.9),sq=.16+d*1.7;if(abs(a)>.56)continue;at(x+sin(a)*rr,cy-cos(a)*rr,a,k*1.25,k*min(1,sq));path(_LAND[i%4],p.land);save();fade(.5);g.translate(-7,-9);g.scale(.8,.8);path(_LAND[i%4],p.li);done();
      if(den)for(let j=0;j<9;j++)dot((rand(i*7+j)-.5)*150-(i%4===1?-90:0),(rand(i*3+j*2)-.5)*110,3.2,j%3?'#ffd36b':'#fff3c0');done()}
    if(may)for(let i=0;i<26;i++){const a=(frac(rand(seed+i*7.7)+spin*1.35)-.5)*span,d=pow(rand(seed+i*2.9),1.2)*.33,rr=R*(1-d*.55);if(abs(a)>.56)continue;at(x+sin(a)*rr,cy-cos(a)*rr,a,R/2600*(1+d*2),R/2600*(.35+d*1.9));save();fade(.75*may);box(-110,-12,220,24,p.may,12);box(-60,-28,130,24,p.may,12);box(-20,2,160,20,p.may,10);done();done()}
    ring(x,cy,R-10*R/2600,alpha(p.atm,.7),20*R/2600);ring(x,cy,R-46*R/2600,alpha(p.atm,.22),56*R/2600)})}
function cau(x,y,r,o={}){const {b='ngay',spin=T*.03,may=1}=o,p=BM[b];earth(x,y,r,{sea:p.sea,land:p.land,atmo:p.atm,spin,clouds:may,...o})}
// quỹ đạo: nghiêng inc, xoay node, nhìn từ góc tilt. Trả [x,y,z], z>0 là phía trước
const qd=(cx,cy,R,inc,node=0,tilt=.35)=>ph=>{let x=cos(ph),y=0,z=sin(ph);[y,z]=[-z*sin(inc),z*cos(inc)];[x,z]=[x*cos(node)+z*sin(node),-x*sin(node)+z*cos(node)];[y,z]=[y*cos(tilt)+z*sin(tilt),-y*sin(tilt)+z*cos(tilt)];return[cx+x*R,cy+y*R,z]};
function vong(f,c,w,o={}){const {truoc=1,a=0,b=TAU,che,dash}=o,n=max(6,floor(110*(b-a)/TAU));save();g.lineCap='butt';if(dash)g.setLineDash(dash);g.beginPath();let on=false;for(let i=0;i<=n;i++){const p=f(a+(b-a)*i/n);if((p[2]>=0)===!!truoc){on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}else on=false}pen(c,w);g.setLineDash([]);done()}
// ---------- cực quang ----------
function cq(y,o={}){const {c='#5dffc0',c2='#3cb7ff',a=.55,h=360,n=46,seed=1,x0=-60,w=2040}=o;for(let i=0;i<n;i++){const u=i/n,x=x0+u*w,yy=y+70*sin(u*7+T*.35+seed)+34*sin(u*17-T*.5),hh=h*(.55+.45*sin(u*23+T*.9+seed)**2),ww=w/n+2;save();fade(a*(.5+.5*sin(u*11+T*.6)**2));g.fillStyle=vgrad(yy-hh,yy,alpha(c2,0),alpha(c,.55),c,alpha(c,0));g.fillRect(x,yy-hh,ww,hh);done()}}
// ---------- TUẦN LỘC: gốc ở chân trước, cao khoảng 330 kể cả sừng ----------
function dauTL(x,y,s,o={}){const {nhai=1,look=[.3,.2],shut,rot=0,mieng=1,c='#8a6553'}=o,j=nhai*sin(T*7.5)*5;at(x,y,rot,s);
  for(const d of[1,-1]){const cc=d>0?'#c9a37a':'#e7c79c';at(d*8-10,-58,d*.12);path('M0 0C-20-40-66-60-62-120',cc,11);path('M-34-54C-60-54-78-66-88-86',cc,9);path('M-56-88C-74-96-80-110-80-128',cc,8);path('M-10-26C16-54 26-84 14-122',cc,10);path('M20-76C36-84 44-96 46-112',cc,8);done()}
  oval(-46,-34,30,13,dark(c,.2),.45);oval(-44,-34,18,7,'#d9a08c',.45);
  path('M-40-44C-20-72 34-66 52-34L96 6C108 24 96 40 78 42L20 40C-20 40-52 10-40-44Z',c);
  save();g.translate(0,j);path('M24 38C44 46 74 46 86 36C88 58 62 66 44 58Z','#cbb09b');done();
  path('M56-28L96 6C108 24 96 40 78 42L54 40C44 18 46-8 56-28Z','#e6d3c0');oval(94,14,12,9,'#3a2730');mieng&&curve(52,34+j*.4,70,42+j,88,34+j*.4,'#3a2730',4);
  if(nhai)for(let i=0;i<3;i++)curve(88,34+j,102+i*8,40+i*8+j,104+i*4,56+i*7+j,'#8fae6a',4);
  eye(12,-22,13,{look,shut:shut??blink(T,x*.003),iris:'#24141c'});curve(-4,-40,12,-46,26,-36,dark(c,.4),5);done()}
function tuanLoc(x,y,s,o={}){const {dir=1,ng=0,c='#8a6553',nhai=1,look,shut}=o,w=T*1.2+x;at(x,y,0,s*dir,s);softShadow(-60,4,150,18,.3);
  for(const[a,d]of[[-150,1],[14,1],[-120,0],[-8,0]]){const cc=d?dark(c,.35):c;path(`M${a-13} ${-120}L${a-9} ${-60}L${a-11} -8H${a+11}L${a+8} ${-60}L${a+15} ${-120}Z`,cc);box(a-14,-12,28,14,'#2c1c26',4);box(a-10,-40,20,12,d?'#a8988c':'#d8c8b8',4)}
  path('M-178-150C-184-206-130-214-60-206C0-202 34-206 44-172C48-128 20-100-30-100H-140C-168-104-176-122-178-150Z',c);path('M-170-128C-120-104-20-104 40-138C30-110 10-100-30-100H-140C-160-104-168-112-170-128Z','#cbb09b');oval(-182,-170,14,22,'#efe2d2',.5);
  path('M-6-196C24-232 40-250 60-262L96-226C78-190 60-160 36-140C10-140-10-160-6-196Z','#b99d8a');path('M26-170C40-190 60-214 84-232L96-226C78-190 60-160 36-140Z','#efe2d2');
  dauTL(86,-262+4*sin(w),.74,{nhai,look,shut,rot:ng,c});done()}
// lãnh nguyên đêm hoặc sáng, chân trời tại y
function langNguyen(y,o={}){const {b=0,dx=0}=o,A=b?['#f7c9b8','#d99ab4','#8f7fb8']:['#3d6e98','#2a4f7c','#1a335a'];hills(y-60,A[2],{amp:36,seed:31,n:6,dx:dx*.3});hills(y-10,A[1],{amp:44,seed:12,n:7,dx:dx*.6});hills(y+60,A[0],{amp:26,seed:5,n:6,dx});
  for(let i=0;i<20;i++){const xx=((rand(i*3+2)*2300-dx*1.0)%2300+2300)%2300-180,yy=y+110+rand(i+7)*240;for(let j=0;j<4;j++)curve(xx+j*8,yy,xx+j*8+6*(j-1.5),yy-22,xx+j*8+16*(j-1.5),yy-34-10*rand(i+j),b?'#7a4a6a':'#122743',4)}
  for(let i=0;i<12;i++){save();fade(.5);oval(((rand(i*5+1)*2300-dx)%2300+2300)%2300-180,y+130+rand(i+3)*260,130+90*rand(i),10,b?'#ffe6d8':'#6ea3c6');done()}}

// ==== src/10-hien-truong.js
// ===== CHƯƠNG 1: HIỆN TRƯỜNG =====
const nho=(x,y,a,L,c,w)=>{const u=x-cos(a)*L,v=y-sin(a)*L;save();poly([[x-sin(a)*w,y+cos(a)*w],[x+sin(a)*w,y-cos(a)*w],[u,v]],lgrad(x,y,u,v,alpha(c,.85),alpha(c,0)));done()};   // đuôi vệt bay
const lao=(ang,o={})=>speedLines({n:26,a:.4,sp:1.8,ang,len:420,c:'#bdf0ff',...o});
KZ.enter({cham:{type:'cut'},'im-lang':{type:'flash',len:.45},'thanh-tra':{type:'push',dir:'down',len:.6},'to-khai':{type:'zoom',len:.55,x:1240,y:560}});
KZ.film({
'nga-tu-dem'(s){const a=s.at('Two vehicles')-.12,b=s.at('Neither one')-.12;
  if(s.t<a){const q=s.t/a,[sx,sy]=shake(5,s.t);troi('tuyet',{dx:-T*90,c:['#1f5673','#173a5c','#0d1f3b']});cq(560,{a:.7,h:420});vanh({b:'tuyet',y:690,spin:-T*.05-.1,R:2300,n:18,seed:4});
    for(let i=0;i<5;i++){const u=frac(rand(i+2)-T*1.1);mv(i,2300-u*2700,160+rand(i+5)*700,.35+.3*rand(i),T*3+i)}
    at(lerp(480,1330,inOut(q)*.6+q*.4)+sx,lerp(640,520,q)+sy,lerp(-.32,-.16,q),lerp(2.35,2.75,q));kos(0,0,1,0,{ngay:1,shut:1});done();
    lao(-.16,{n:16,a:.3});tag(300,128,'10 FEB 2009',{p:clamp((s.t-.3)/.4),size:54,b:CT,c:MUC,r:-.03});vignette(.3)}
  else if(s.t<b){const u=(s.t-a)/(b-a),e=u;bg('#2b6d93','#1d4f77');at(960,540,.03*u,1.02+.12*u);g.translate(-960,-540);
      stamp('sib-tren',-160,-90,2240,1260,()=>{g.fillStyle='#cfe3ee';g.fillRect(0,0,2240,1260);for(let i=0;i<34;i++)blob(rand(i)*2240,rand(i+50)*1260,70+150*rand(i+9),i%3?'#dfeef6':'#b3cfdf',{seed:i,t:0,amp:.16});for(let j=0;j<5;j++){g.beginPath();g.moveTo(200+j*470,-20);for(let i=1;i<9;i++)g.lineTo(200+j*470+130*sin(i*1.3+j*2),i*160);pen('#6fa9c6',24-j*2);pen('#93c4da',9)}for(let i=0;i<170;i++){const x=rand(i*3)*2240,y=600+rand(i*5+1)*680;poly([[x-9,y],[x,y-26],[x+9,y]],'#5d8f97')}for(let i=0;i<9;i++){const x=rand(i+70)*2200,y=rand(i+90)*500;poly([[x-60,y+40],[x,y-40],[x+70,y+44]],'#a8c4d6');poly([[x,y-40],[x+70,y+44],[x+14,y+44]],'#88a9c0')}});
      save();fade(.24);g.fillStyle='#123a78';g.fillRect(-400,-300,2800,1700);done();for(let i=0;i<7;i++)mo(.32,()=>cloud(frac(rand(i)+T*.02)*2500-300,120+rand(i+4)*900,1.5+rand(i),'#d7eefa'));
      const X=1130,Y=500;save();g.setLineDash([34,26]);g.lineDashOffset=-T*60;line(1240,1300,1010,-320,CT,9);line(-200,60,2500,970,VG,9);g.setLineDash([]);done();
      const pa=lerp(700,250,e),aI=atan2(-1620,-230),aK=atan2(910,2700),I=[X-cos(aI)*pa*1.02,Y-sin(aI)*pa*1.02],K=[X-cos(aK)*pa*1.35,Y-sin(aK)*pa*1.35+6];
      const pu=.5+.5*sin(T*9);ring(X,Y,64+18*pu,'#ff5a3c',9);ring(X,Y,30,'#ffffff',6);
      nho(I[0],I[1],aI,360,CT,26);nho(K[0],K[1],aK,420,VG,32);iri(I[0],I[1],.72,aI+PI/2,{look:[-.3,-.6]});kos(K[0],K[1],.8,aK+PI/2-.2,{can:.5});done();vignette(.3)}
  else{const u=clamp((s.t-b)/(s.d-b)),e=inCubic(u)*.9+u*.1,[sx,sy]=shake(4+22*u);troi('tuyet',{dx:T*30,c:['#25607f','#1a4368','#0e2342']});vanh({b:'tuyet',y:760,spin:T*.09,seed:8});cq(640,{a:.55,h:260});
    at(1180+sx,430+sy,-.12+.05*sin(T*3),lerp(.3,1.55,e));nho(0,0,-1.9,-40,CT,1);iri(0,0,1,0,{look:[-.8,.5],mood:1,smile:-.5,open:.75*smooth(u*2.2),shut:0,sweat:u});done();
    lao(-.25,{n:34,a:.25+.4*u,sp:2.6});
    at(330-sx*.6,860+sy,.34,3.1);kos(0,0,1,0,{mat:0,can:0});done();for(let i=0;i<4;i++)mv(i,480+i*70+20*sin(T*2+i),420+i*60-140*u,.3,T+i);vignette(.35)}},
'cham'(s){const w=s.at('whole crash')-.1,t=s.t,X=960,Y=500,q=.2*(1-exp(-t*8))+.04*t;
  const z=t<w?lerp(1.7,1.2,outCubic(t/1.4)):lerp(1.2,.62,inOut((t-w)/1.5)),[sx,sy]=shake(46*exp(-t*2.6)),nen=t<w?0:smooth((t-w)/1.2);
  troi('dem',{c:['#e2582c','#7a2f5a','#1f2a55'].map((c,i)=>mix(c,['#1c4f78','#143258','#0b1a35'][i],clamp(t/2.2)))});vanh({b:'tuyet',y:lerp(1180,840,nen),spin:T*.004,seed:4,R:2600});
  at(X+sx,Y+sy,0,z);const D=[[.92,.39],[-.14,-.99]];
  if(t>.05){glow(0,0,900*exp(-t*1.4)+260,'#ffb03c',.9*exp(-t*.9)+.12);rays(0,0,{n:18,r:1700,c:'#fff1c0',a:.34*exp(-t*1.6),t:T*3})}
  for(let k=0;k<2;k++)for(let i=0;i<110;i++){const id=i+k*200,sp=.16+.75*rand(id*1.7),a=rand(id*3.1)*TAU,x=D[k][0]*q*1500*(.55+.75*rand(id+4))+cos(a)*q*900*sp,y=D[k][1]*q*1250*(.55+.75*rand(id+4))+sin(a)*q*620*sp,b=.2+.62*rand(id*5.3)**2;
    if(i%4===0){const f=frac(t*.2+rand(id));poly([[x-7,y],[x+7,y],[x-D[k][0]*170*(1+f)*exp(-t*.5),y-D[k][1]*170*(1+f)*exp(-t*.5)]],alpha(i%8?'#ffd36b':'#ff7a2e',.7*exp(-t*.45)))}
    mv(k?[0,1,4,6][i%4]:[3,2,5,0,6][i%5],x,y,b*1.15,(rand(id)-.5)*9*(q*2+t*.25)+id,{sang:t<.9&&i%3===0?1:0})}
  // những khối lớn còn nhận ra được
  at(D[1][0]*q*760-60*q,D[1][1]*q*720,-.5-t*.5,.95);clip(()=>poly2([[-300,-300],[300,-300],[300,-10],[60,30],[20,-14],[-30,34],[-300,0]]),()=>iri(0,0,1,0,{den:0,mood:1,smile:-.6,open:.6,shut:0}));done();
  at(D[1][0]*q*1300+230*q,D[1][1]*q*560,.6+t*.7,.95);clip(()=>poly2([[-300,8],[-30,40],[20,-8],[60,34],[300,0],[300,400],[-300,400]]),()=>iri(0,0,1,0,{den:0,mat:0,canh:.6}));done();
  at(D[0][0]*q*880,D[0][1]*q*760+20,.25+t*.35,1);clip(()=>poly2([[-300,-900],[300,-900],[300,-40],[90,-10],[40,-60],[-40,10],[-120,-34],[-300,0]]),()=>kos(0,0,1,0,{shut:0,mood:.9,smile:-.6,open:.6}));done();
  at(D[0][0]*q*1300,D[0][1]*q*1300+40,-.3-t*.5,1);clip(()=>poly2([[-300,6],[-120,-28],[-40,16],[40,-54],[90,-4],[300,-34],[300,400],[-300,400]]),()=>kos(0,0,1,0,{mat:0,can:0}));done();
  shock(0,0,t-.03,{r:900,w:60,c:'#fff3c8',dur:.7});shock(0,0,t-.14,{r:1300,w:26,c:CT3,dur:1});
  if(t<.22)poly(Array.from({length:22},(_,i)=>{const a=i/22*TAU,r=(i%2?150:560)*(1.2-t*2.5);return[cos(a)*r,sin(a)*r]}),'#ffffff');done();
  oc(lerp(1500,1720,t/s.d),lerp(900,260,t/s.d),lerp(.2,.34,t/s.d),t*2.2,{mood:1,shut:0,open:.5});
  tag(960,930,'42,000 km/h',{p:s.on('forty-two',.4)*s.off('whole crash',.3,.3),size:88,b:KEM,c:MUC,r:-.02});tag(960,930,'< 0.001 s',{p:s.on('less than',.4),size:88,b:CT,c:MUC,r:.02});vignette(.28)},
'im-lang'(s){const k=inOut((s.t-s.at('Down on')+.5)/1.5),y=lerp(-420,0,k),nh=s.on('Down on',.6,-1.6);bg('#2f7f9c','#1b4a72','#0d1f42');stars({n:150,dy:-y*.5});save();g.translate(0,-y);
  cq(180,{a:.75,h:560,seed:2});cq(-160,{a:.4,h:420,seed:6,c:'#8fa0ff',c2:'#c07aff'});
  const f=s.t,r=bump(f,.15,.45,.9,2.3);glow(1180,-430,260*r+1,CT,.9*r);dot(1180,-430,20*r,'#fff3c8');for(let i=0;i<34;i++){const a=rand(i)*TAU,d=(28+190*rand(i+6))*outCubic(f/2.6);mo((1-smooth((f-1.6)/2.6))*.95,()=>dot(1180+cos(a)*d+f*16,-430+sin(a)*d*.6,3.6+4*rand(i),i%2?CT3:'#fff3c8'))}
  ring(1180,-430,150*outCubic(f/2),alpha('#ffe2b0',.5*(1-clamp(f/2.2))),4);
  langNguyen(700);for(let i=0;i<5;i++)tree(90+i*140+30*rand(i),760+18*rand(i+4),.34+.16*rand(i+8),{kind:'pine',c:'#1f5563',tr:'#2b2440',seed:i});
  tuanLoc(600,900,.8,{look:[.4,.2]});tuanLoc(860,930,.95,{dir:-1,look:[.2,.2],ng:.18});tuanLoc(160,1000,1.1,{look:[.3,.3],ng:.12});
  // con ở tiền cảnh, liếc lên một cái rồi thôi
  const l=bump(s.t,s.at('chewing')-1.3,s.at('chewing')-1,s.at('chewing')-.1,s.at('chewing')+.2);at(1380+20*(1-k),760,.02*sin(T*1.1),2.5);path('M-300 400C-260 160-180 40-60-20L20 60C-10 160-30 260-20 400Z','#8a6553');path('M-150 400C-120 220-90 120 0 40L20 60C-10 160-30 260-20 400Z','#efe2d2');dauTL(0,0,1,{rot:-.06-.05*l,look:[lerp(.3,-.2,l),lerp(.2,-.9,l)]});done();
  for(let i=0;i<30;i++)dot(frac(rand(i)+T*.012*(1+i%3))*2000-40,-700+frac(rand(i+9)+T*.045)*1850,3+3*rand(i),'#ffffffaa');done();vignette(.25)},
'thanh-tra'(s){const b=s.at('and a pen')-.15;
  if(s.t<b){const e=inOut((s.t+.5)/(s.at('somebody')+1.2)),n=s.on('cones',.3),X0=lerp(420,960,e),y=lerp(880,470,e),sc=lerp(.16,1.3,e*e);troi('hoang',{dx:T*14});vanh({b:'hoang',y:760,spin:T*.02,seed:12});sun(1650,740,70,{halo:4});vanh({b:'hoang',y:775,spin:T*.02,seed:12,atm:0});
    for(let i=0;i<9;i++)mv(i,120+i*230+30*sin(T*.6+i),160+240*rand(i+3)+20*sin(T+i),.34+.3*rand(i),T*.5+i*2);
    const tp=s.on('tape',1.1,.3),P0=[];for(let i=0;i<=40;i++){const u=i/40;P0.push([lerp(150,1800,u),822-60*sin(u*PI)+(8+20*sin(u*PI))*sin(u*14+T*3)])}
    for(let i=0;i<4;i++){const q=clamp((s.t-s.at('cones')+.25-i*.16)/.5),X=[190,640,1290,1760][i];if(q>0)coc(X+6*sin(T+i),lerp(-80,900+16*sin(T*1.3+i),outBack(q)),1.35,.1*sin(T*1.4+i*2)+(1-q)*2)}
    bang(P0,34,tp);
    if(e<1){g.save();g.beginPath();g.moveTo(300,960);g.quadraticCurveTo(330,900,X0,y+90*sc);pen(alpha('#ffe9c2',.75*(1-e*.8)),30*sc+6);g.restore();for(let i=0;i<9;i++)dot(lerp(300,X0,i/9)+10*sin(i*4),lerp(960,y+100*sc,smooth(i/9)),(12+16*rand(i))*(.4+sc),alpha('#ffe9c2',.6*(1-e)))}
    for(let i=0;i<3;i++)mv(i*2+1,frac(rand(i+5)-T*.05)*2600-300,250+i*330,1.9+.5*i,T*.4+i*2);
    mu(X0+20*sin(T)*e,y+14*sin(T*2)*e,sc,{phut:1,look:[.1,-.2+.6*n],rot:.05*sin(T*1.5),smile:.8,lh:tp>0?[-120,60]:[-110,-70],rh:tp>0?[130,40]:[120,-80+10*sin(T*8)],hold:()=>{if(!tp)coc(0,30,.55,.2)}});vignette(.22)}
  else{const u=s.t-b,c=bump(u,.35,.42,.5,.6)+bump(u,.95,1.02,1.1,1.2);troi('hoang',{c:['#f09a5e','#c2607a','#4b3f86'],dx:T*20});vanh({b:'hoang',y:880,spin:T*.02,seed:3});for(let i=0;i<5;i++)coc(180+i*420,1010+10*sin(T*2+i),1.5,.08*sin(T+i));
    mu(820,900,3.3,{rot:-.05+.02*sin(T*2),look:[.7,-.35],smile:.9,open:.2,lh:[-130,40],rh:[158,-112],hold:()=>but(6,-20,1,.25,c)});if(c>.1)for(let i=0;i<5;i++){const a=-2.6+i*.5;line(1440+cos(a)*70,190+sin(a)*70,1440+cos(a)*(100+40*c),190+sin(a)*(100+40*c),VG,9)}vignette(.2)}},
'to-khai'(s){const z=inOut((s.t-s.at('And at the bottom')+.25)/1.1),pu=.5+.5*sin(T*6);troi('ngay',{c:['#4aa3d4','#2a6ea8','#1a3f74']});vanh({b:'ngay',y:640,spin:T*.02,seed:21});for(let i=0;i<6;i++)mv(i+2,frac(rand(i)+T*.03)*2200-120,110+rand(i+3)*360,.5,T*.6+i);
  camera(lerp(960,872,z),lerp(540,905,z),lerp(1,1.95,z),lerp(0,.035,z));at(900,560,-.035+.008*sin(T));
  box(-516,-496,1060,1100,'#0b1c3055',26);box(-540,-520,1060,1100,'#a8642f',26);box(-506,-470,992,1010,KEM,8);poly([[486,540],[486,440],[386,540]],'#e3cfa8');box(-150,-556,280,72,THEP2,18);box(-150,-556,280,34,THEP,16);dot(-10,-540,14,MUC);
  box(-460,-420,900,86,CT,8);coc(-400,-346,.5);for(let i=0;i<9;i++)box(-330+i*84,-400,54,46,i%2?KEM:CT2,4);
  const R=[['Vehicles',-250],['speed',-80],['skid',80],['witnesses',240]];
  R.forEach(([w,y],i)=>{const p=s.on(w,.35,.12);box(-460,y+66,900,5,'#d9c39a');box(-450,y-34,66,66,'#e6d3ac',8);if(p>0){const k=outBack(p);path(`M-438 ${y}l18 22l34-46`,CT2,12*clamp(p));at(-100,y,0,k);if(i===0){iri(-110,0,.27,.1);kos(180,4,.36,-.2,{can:0})}else if(i===1){ring(0,36,86,MUC,14,PI,TAU);ring(0,36,86,CT,14,PI*1.55,TAU);for(let j=0;j<7;j++){const a=PI+j*PI/6;line(cos(a)*62,36+sin(a)*62,cos(a)*50,36+sin(a)*50,MUC,5)}const a=PI+PI*(.92*p+.02*sin(T*20));line(0,36,cos(a)*72,36+sin(a)*72,CT2,10);dot(0,36,13,MUC)}
      else if(i===2){for(const d of[-1,1]){g.beginPath();g.moveTo(-200,d*20+10);g.bezierCurveTo(-80,d*20-30,60,d*20+50,200*p,d*20);pen('#6d6a68',18);g.setLineDash([12,10]);pen('#3d3b40',8);g.setLineDash([])}}else{at(0,0,0,1);path('M-120 0Q0-90 120 0Q0 90-120 0Z','#ffffff');path('M-120 0Q0-90 120 0Q0 90-120 0Z',MUC,8);dot(26*sin(T*2),0,36,XA);dot(26*sin(T*2),0,17,MUC);dot(26*sin(T*2)-10,-11,8,'#fff');done()}done()}});
  const p=s.on('And at the bottom',.5,.1);box(-460,360,900,140,mix('#f7e3bd','#ffcf9a',pu*z),10);save();g.strokeStyle=mix(CT2,CT,pu);g.lineWidth=7+5*pu*z;g.strokeRect(-460,360,900,140);done();
  text(-150,430,'DRIVER AT FAULT',50,{c:MUC,w:800});box(190,378,226,104,'#ffffff',8);save();g.strokeStyle=MUC;g.lineWidth=6;g.strokeRect(190,378,226,104);done();if(z>.5&&frac(T*1.4)<.55)box(214,400,7,60,MUC);done();
  done();
  if(z<1){at(1640+700*z,1000+260*z,.06*sin(T*1.4),2.7);mu(0,0,1,{sau:1,rh:[60,-240],lh:[-170,-120+12*sin(T*3)],holdL:()=>but(-6,-46,.9,-.5)});done()}
  else{const bx=1640-90*smooth((s.t-s.at('driver at fault'))/1);but(bx+14*sin(T*3),700+18*sin(T*2),4.2,.62)}
  vignette(.22)}
});

// ==== src/20-xe.js
// ===== CHƯƠNG 2: HAI PHƯƠNG TIỆN =====
KZ.enter({'xe-mot':{type:'push',dir:'up',len:.55},'doi-66':{type:'iris',len:.6,x:1300,y:330},'xe-hai':{type:'wipe',dir:'left',len:.55},'cung-que':{type:'push',dir:'down',len:.5}});
function thuyen(x,y,s,o={}){at(x,y,.035*sin(T*1.3),s);path('M-230-40H240C220 30 180 66 120 70H-130C-190 60-220 20-230-40Z','#e2513a');path('M-230-40H240L228-8H-222Z',KEM);path('M60 20H226C200 52 160 70 120 70H40Z','#b2362a');box(-150,-150,130,112,'#ffd98f',10);box(-160,-164,150,22,CT,8);box(-132,-128,44,44,'#8fe0f2',6);box(-78,-128,44,44,'#8fe0f2',6);line(-86,-164,-86,-260,MUC,8);poly([[-86,-256],[-20,-234],[-86,-212]],CT);done()}
function thu(x,y,s,rot=0){at(x,y,rot,s);box(-42,-28,84,56,'#fff6e2',6);path('M-42-26L0 8L42-26',CT2,6);path('M-42 26L-12-2M42 26L12-2','#d9b98a',4);dot(0,8,9,CT);done()}
KZ.film({
'xe-mot'(s){const b=s.at('It passes along')-.15;
  if(s.t<b){const u=s.t/b;troi('ngay',{dx:T*8});sun(1660,170,90,{halo:3});vanh({b:'ngay',y:900,spin:T*.016,seed:21,R:2300});const p=s.on('four meters',.9,.2);
    at(0,lerp(40,-50,inOut(u)));iri(1000,540,2.15,.07*sin(T*.5)-.03,{look:[lerp(-.9,-.6,u),lerp(.1,.8,u)],smile:.7,shut:bump(s.t,1.5,1.58,1.6,1.7)});
    const X=1500;if(p>0){const y0=950,y1=lerp(950,110,outCubic(p));box(X-22,y1,44,y0-y1,VG,6);box(X+8,y1,14,y0-y1,'#e0a61e',4);for(let i=0;i<21;i++){const y=y0-i*40;if(y>y1+6)box(X-22,y,i%5?18:32,6,MUC)}line(X-60,y1,X+60,y1,MUC,8)}
    mu(1650+8*sin(T*2),lerp(870,p>0?860:870,p)+10*sin(T*1.7),1.05,{dir:-1,phut:.8,look:[.3,-.8],smile:.8,lh:[-80,-10],rh:p>0?[136,-40]:[110,-90]});done();
    tag(330,250,'IRIDIUM 33',{p:s.on('Iridium',.4),size:62,b:MUC});tag(1690,420,'4 m',{p:clamp(p*2-1),size:60,b:CT,c:MUC,r:.04});vignette(.2)}
  else{const u=s.t-b,h=s.on('satellite phones',.5,.6);bg('#ffe2a8','#ff9d76','#8a5aa6','#3d3f86');stars({n:50,a:.6});sun(420,560,78,{halo:4,c:'#ffe08a'});clouds(5,{y0:180,y1:420,c:'#ffc9b0',a:.7,s:.8});water(600,vgrad(600,1080,'#5a63b0','#1f3f7c'),{amp:9,line:'#ffd3a0'});
    const gx=1290,gy=650+8*sin(T*1.4),k=clamp(u/.7);if(k>0){for(let i=0;i<8;i++){const q=frac(i/8+T*.55);mo(sin(q*PI)*k,()=>{at(lerp(gx+46,1560,q),lerp(gy-160,150,q),.42);ring(0,0,24+46*q,'#e2fbff',9,-PI*.8,-PI*.2);done()})}}
    at(1590,130+8*sin(T),.2,.62);iri(0,0,1,0,{look:[-.6,.9],smile:.9,open:.3*k});done();
    thuyen(1080,gy+80,1.35);folk(1,1230,gy+42,1.05,{look:[.4,-.6],smile:.8,open:talk(T,k),rh:[40,-148],lh:[-60,-30],hold:()=>{box(-12,-46,24,56,MUC,6);box(-8,-40,16,18,'#8ff2ff',3);line(8,-46,16,-86,THEP,6)}});
    water(740,'#24508f',{amp:16,line:'#ffd3a0'});water(880,'#173a70',{amp:22,line:'#8fd4ff',t:T*1.3});for(let i=0;i<3;i++)fish(frac(.1+i*.31+T*.035)*2100-80,950+i*34,.6+.15*i,{c:CT,seed:i});vignette(.2)}},
'doi-66'(s){const b=s.at('like people')-.2;
  if(s.t<b){const u=s.t/b,X=lerp(700,640,u),Y=560,r=lerp(330,400,u),R=r*1.23;troi('dem',{dx:T*12,seed:5});const F=Array.from({length:6},(_,i)=>qd(X,Y,R,1.508,i*PI/6+T*.06,.42));
    const n=s.on('sixty-six',1.1,.7)*66;for(const f of F)vong(f,'#3f7fae88',4,{truoc:0});const pt=[];F.forEach((f,i)=>{for(let j=0;j<11;j++)pt.push([...f(j/11*TAU+T*.12+i*.28),i*11+j])});
    for(const p of pt)if(p[2]<0&&p[3]<n)dot(p[0],p[1],7,'#5e93b6');cau(X,Y,r,{b:'ngay',spin:T*.012+.2});for(const f of F)vong(f,'#9fe6ff',5);
    for(const p of pt)if(p[2]>=0&&p[3]<n){glow(p[0],p[1],34,CT3,.6);at(p[0],p[1],.4);box(-26,-6,52,12,'#3b86e0',2);box(-7,-13,14,26,KEM,3);done()}
    // cuộc gọi nhảy từ hạt sang hạt
    if(n>60){const q=max(0,T*2.6),k=floor(q),e=smooth(frac(q)*1.6),A=F[1](((k%5)-1)/11*TAU+T*.12+.28),B=F[1](((k%5))/11*TAU+T*.12+.28);const hx=lerp(A[0],B[0],e),hy=lerp(A[1],B[1],e);line(A[0],A[1],hx,hy,VG,9);glow(hx,hy,80,VG,.9);dot(hx,hy,17,'#fff8d8')}
    for(let i=0;i<4;i++)mv(i,1500+i*110+20*sin(T*.4+i),160+260*(i%3),.25,T*.3+i);
    bigNumber(1500,500,String(round(n)),'',{p:s.on('sixty-six',.4,.8),size:300,c:KEM});at(1500,740,0,1);iri(0,0,.55,PI/2+.05*sin(T),{mat:0});done();vignette(.3)}
  else{const u=s.t-b;bg('#8fe0ef','#3ba6d8','#2371b4');clouds(4,{y0:60,y1:260,a:.5,s:.7});vanh({b:'ngoc',y:800,spin:-T*.03,seed:7,R:2100});
    const px=i=>-60+i*480-u*36,py=i=>560-i*52+14*sin(T*1.6+i*1.3),S=i=>1.1+.09*i,q=u/.75,k=floor(max(0,q)),e=inOut(clamp(frac(max(0,q))*1.35-.1));
    const hand=(i,d)=>[px(i)+d*170*S(i),py(i)+60*S(i)];const bx=(k%5)-0,A=[lerp(px(bx),px(bx+1),.5),0];
    const from=[px(bx)+30,py(bx)+90],to=[px(bx+1)+30,py(bx+1)+90],h=[lerp(from[0],to[0],e),lerp(from[1],to[1],e)-90*sin(e*PI)];
    for(let i=0;i<5;i++){const near=v=>hypot(v[0]-px(i),v[1]-py(i))<330*S(i);const T1=near(h)?[(h[0]-px(i))/S(i),(h[1]-py(i))/S(i)-26]:null,d=T1&&T1[0]<0?-1:1;
      iri(px(i),py(i),S(i),0,{tay:1,canh:.55,look:[clamp((h[0]-px(i))/260,-1,1),.5],smile:.8,open:T1?.4:0,lh:T1&&d<0?T1:[-120,90+8*sin(T*2+i)],rh:T1&&d>0?T1:[120,90+8*sin(T*2.3+i)]})}
    glow(h[0],h[1]+30,190,'#fff2a0',.8);at(h[0],h[1],.12*sin(T*7),1.25);curve(-42,0,0,-54,42,0,THEP2,8);path('M-46 0H46L34 78H-34Z',CT);path('M14 0H46L34 78H10Z',CT2);oval(0,0,46,13,'#fff6c8');for(let i=0;i<3;i++)ring(0,-8,22+i*22+10*sin(T*6),alpha('#fffbe0',.8-.22*i),6,-PI*.8,-PI*.2);done();vignette(.15)}},
'xe-hai'(s){const a=s.at('launched')-.1,b=s.at('to carry')-.1;
  if(s.t<a){const u=s.t/a;bg('#ffdcc8','#f59aa6','#8a6bb8','#4a4f96');for(let i=0;i<9;i++)peaks(1010+i,'#7a6cae',{n:5,h:260,seed:3,snow:0,sh:'#6a5c9e'});for(let i=0;i<16;i++)tree(i*130-20,1120+20*rand(i),.9+.5*rand(i+2),{kind:'pine',c:i%2?'#3f7a8a':'#2f6478',tr:'#3a2c50',seed:i});
    // hai nửa vỏ che khép dần quanh Cosmos trên đỉnh tên lửa
    const kh=inOut((s.t-.2)/(a*.9)),o=lerp(330,150,kh);box(640,900,640,300,'#e9ecef',10);box(960,900,320,300,'#c3ccd6');box(640,930,640,34,CT);for(let i=0;i<6;i++)box(120,300+i*150,430,18,'#5a5488');line(150,140,150,1100,'#46427a',22);line(520,140,520,1100,'#46427a',22);for(let i=0;i<6;i++)line(150,300+i*150,520,450+i*150,'#5a5488',9);box(520,640,170,26,'#46427a');
    at(960,760);path(`M${-o-250} 160V-260C${-o-250}-520 ${-o-90}-660 ${-o} -690V160Z`,'#f7f3ea');path(`M${-o-250} 160V-260C${-o-250}-520 ${-o-90}-660 ${-o} -690V-640C${-o-70}-600 ${-o-200}-500 ${-o-200}-260V160Z`,'#d2dae2');path(`M${o+250} 160V-260C${o+250}-520 ${o+90}-660 ${o} -690V160Z`,'#d9dfe6');path(`M${o+250} 160V-260C${o+250}-520 ${o+90}-660 ${o} -690V-640C${o+70}-600 ${o+200}-500 ${o+200}-260V160Z`,'#aab8c6');done();
    kos(960,660,1.5,.02*sin(T*2),{chet:0,shut:bump(s.t,1.2,1.28,1.32,1.4),lid:0,look:[.4*sin(T*1.1),-.3],smile:.8,can:.28});
    mu(1560,860+8*sin(T*2),.95,{dir:-1,look:[.5,-.4],chan:'dung',rh:[140,-90],lh:[-90,-10]});box(1400,950,420,30,'#46427a');for(let i=0;i<4;i++)line(1430+i*120,980,1430+i*120,1100,'#46427a',14);
    for(let i=0;i<60;i++)dot(frac(rand(i)+.03*sin(T+i))*1960-20,frac(rand(i+7)+T*(.05+.05*rand(i)))*1140-30,3+5*rand(i+3),'#ffffff');
    tag(400,190,'COSMOS 2251',{p:s.on('Cosmos',.4),size:62,b:MUC});tag(1500,430,'900 kg',{p:s.on('Nine hundred',.4),size:60,b:CT,c:MUC,r:.04});vignette(.15)}
  else if(s.t<b){const u=s.t-a,y=lerp(760,-240,inCubic((u+.55)/(b-a+.6))),[sx,sy]=shake(12);bg('#ffe6c4','#ff9d8a','#a466a8','#4a4590');sun(300,760,90,{halo:3.5});peaks(960,'#9a6fae',{n:6,h:220,seed:8,snow:'#ffd9d0'});at(sx*.4,sy*.4);
      smoke(1060,1010,{n:14,h:260,w:120,c:'#ffe9dc',lean:-260,sp:.5});for(let i=0;i<20;i++)dot(1060+(rand(i)-.5)*(260+260*u)*2,980-60*rand(i+3),70+60*rand(i+7),i%3?'#fff1e6':'#f2b7a8');
      poly([[1020,y+300],[1100,y+300],[1150,1000],[970,1000]],vgrad(y+300,1000,'#fff3c0','#ffb36a',alpha('#ffb36a',.2)));
      at(1060,y,.0,1.25);at(0,235,PI,1.5,1.7);flame(0,0,1);done();box(-44,-120,88,340,'#eef0f2',8);box(8,-120,36,340,'#bcc6d2',6);box(-44,-40,88,30,CT);box(-44,150,88,36,'#5d6b7c');path('M-54-120C-58-210-26-270 0-292C26-270 58-210 54-120Z','#f7f3ea');path('M0-292C26-270 58-210 54-120H16C26-200 18-250 0-292Z','#c6d0da');for(const d of[-1,1])path(`M${d*44} 150L${d*84} 226H${d*44}Z`,CT2);done();done();
      for(let i=0;i<13;i++)tree(i*165-30,1160+30*rand(i+5),.75+.5*rand(i),{kind:'pine',c:i%2?'#27586e':'#1f4a60',tr:'#2a2140',seed:i,sway:.05});for(let i=0;i<13;i++){const x=i*165-30,z=.75+.5*rand(i);mo(.9,()=>{for(let j=0;j<4;j++)poly([[x-44*z,1160+30*rand(i+5)-(120+j*62)*z],[x,1160+30*rand(i+5)-(230+j*62)*z],[x+44*z,1160+30*rand(i+5)-(120+j*62)*z],[x+10*z,1160+30*rand(i+5)-(140+j*62)*z]],'#fff4f2')})}
      tag(330,230,'1993',{p:s.on('nineteen',.4,.3),size:84,b:MUC});vignette(.15)}
  else{const u=s.t-b;troi('ngoc',{dx:T*20});vanh({b:'ngoc',y:800,spin:T*.02,seed:17});kos(960,480+14*sin(T*1.5),1.45,.08*sin(T*.8),{chet:0,shut:0,look:[sin(T*3),.1],smile:.9,open:.35,tay:1,lh:[-200,20+40*sin(T*5)],rh:[200,20-40*sin(T*5)]});
    for(let i=0;i<7;i++){const q=frac(i/7+T*.24);if(q<.5){const e=q*2;thu(lerp(-120,720,e),lerp(820-i*70,520,e)-140*sin(e*PI),1.25,.3*sin(T*3+i))}else{const e=q*2-1;thu(lerp(1220,2060,e),lerp(520,180+i*90,e)-160*sin(e*PI),1.25,.4*sin(T*3+i))}}vignette(.2)}},
'tat-may'(s){const k=s.on('stopped working',1.6,.1),b=s.at('Nobody came')-.2,z=s.t<b?0:clamp((s.t-b)/(s.d-b)),sc=2.5*pow(.1,inOut(z)*.92+z*.08),ph=s.t*.16+max(0,s.t-s.at('stopped working'))*.45;
  const day=.5+.5*cos(ph*TAU),C=['#5f86a8','#36557c','#1b2c4d'].map((c,i)=>mix(['#33476b','#22345a','#111c38'][i],c,day));troi('dem',{c:C,dx:T*30});
  vanh({b:'dem',y:lerp(980,640,inOut(z)),spin:T*.02+ph*.12,seed:11,R:lerp(2600,1500,inOut(z)),den:1});
  const sa=-PI*.95+frac(ph+.3)*PI*1.1;sun(960+cos(sa)*1100,760+sin(sa)*620,74,{halo:3});
  for(let i=0;i<5;i++)mv(i,frac(rand(i+4)+T*.025)*2200-140,140+rand(i+9)*560,.22+.12*rand(i),T*.3+i);
  kos(lerp(900,1010,z),lerp(560,420,inOut(z)),sc,lerp(0,-.5,z)+.03*sin(T),{chet:k,shut:clamp(k*1.3),lid:k*.6,look:[0,lerp(-.1,.8,k)],smile:lerp(.6,.05,k),can:z>.1?1:.5,den:1-k,ngay:clamp(k*2-1)*(z<.6?1:0)});
  if(k<1&&s.t<b)for(let i=0;i<2;i++){const q=clamp(s.t*.5-i*.35+.4);thu(lerp(2050,1480+i*170,outCubic(q)),lerp(60,330+i*250,outCubic(q))+16*sin(T*2+i),1.5,.2*sin(T*2+i)+(1-q)*2)}else for(let i=0;i<2;i++)mo(1-z*2,()=>thu(1480+i*170+(s.t-b)*120,330+i*250,1.5,(s.t-b)*.8+i));
  vignette(.35)},
'xe-chet'(s){const b=s.at('In orbit')-.2,w=inOut((s.t-b)/.5);
  if(w<1){const g1=clamp(s.t/(b*.9));bg('#fff2c4','#9be3e8','#49b3de');sun(1560,190,80,{halo:2.4});clouds(6,{y0:120,y1:330,s:.9});hills(660,'#7cc98f',{seed:4,amp:50});hills(740,'#55b374',{seed:9,amp:40});for(let i=0;i<4;i++)tree(140+i*110,760+14*i,.7+.1*i,{seed:i,c:'#2fa06a'});tree(1700,800,1.15,{c:'#ffa94d',seed:7});box(-20,830,1960,300,'#3f9f60');
    xeHoi(960,900,2,{gi:1,c:'#35a9a4'});at(960,900,0,2);// mèo ngủ trên nóc
    const bh=3*sin(T*2);path(`M-58-190C-60-${232+bh} 30-${236+bh} 44-196Q30-186-50-188Z`,'#ff9f45');path('M-58-192Q-96-196-90-222','#ff9f45',11);dot(38,-206-bh*.4,23,'#ff9f45');poly([[22,-222],[26,-244],[40,-228]],'#ff9f45');poly([[42,-228],[56,-242],[58,-218]],'#ff9f45');curve(26,-204,32,-199,38,-204,MUC,3);curve(44,-204,50,-199,56,-204,MUC,3);for(let i=0;i<3;i++)line(-40+i*18,-222-bh,-36+i*18,-206,'#d9762a',5);
    for(let i=0;i<9;i++){const h=(50+90*rand(i+2))*g1,x=-190+i*46;curve(x,0,x+20*sin(i),-h*.6,x+14*sin(i*2+T*.8),-h,'#2f8a50',8);if(g1>.4){const r=9*clamp(g1*2-.8);for(let j=0;j<5;j++)dot(x+14*sin(i*2+T*.8)+cos(j*1.257)*r,-h+sin(j*1.257)*r,r*.72,i%3?'#ffffff':'#ff7aa2');dot(x+14*sin(i*2+T*.8),-h,r*.6,VG)}}done();
    grass(1080,'#2f8a50',{n:70,h:200,w:20});for(let i=0;i<4;i++){const x=300+i*430+90*sin(T*.6+i),y=560+60*sin(T*1.1+i*2);for(const d of[-1,1])oval(x+d*13,y,14*abs(sin(T*9+i)),18,i%2?CT:'#ffffff',d*.4)}}
  if(w>0){g.save();g.beginPath();poly2([[W*(1-w*1.3)+80,-9],[W+9,-9],[W+9,H+9],[W*(1-w*1.3)-140,H+9]]);g.clip();const u=s.t-b;troi('dem',{dx:-T*320,c:['#1f5f86','#17406b','#0b1b38']});vanh({b:'dem',y:600,spin:-T*.16,seed:23,den:1,n:20,R:1900});lao(0,{n:44,a:.5,sp:3.2,len:640});
    const [sx,sy]=shake(5);at(1080+sx-60*sin(T*.7),500+sy,PI/2+.05*sin(T*1.3),1.75);nho(0,-60,-PI/2,-10,CT,1);kos(0,0,1,0,{ngay:1,den:0});done();for(let i=0;i<4;i++){const q=frac(rand(i)+T*1.3);mv(i,lerp(2300,-400,q),180+i*230,1.1+.6*rand(i),T*4+i)}
    tag(420,900,'27,000 km/h',{p:s.on('twenty-seven',.4)*s.off('with the lights off',.25,.45),size:80,b:KEM,c:MUC});
    const e=s.on('with the lights off',.35,.2),v=max(0,s.t-s.at('with the lights off')+.2);if(e>0){save();g.beginPath();g.rect(0,H*(1-e),W,H*e);g.clip();bg('#0f2a4c','#0a1a35','#060e20');stars({n:160,dx:T*60});vanh({b:'dem',y:820,spin:T*.1,seed:2,den:1,R:1700});const z=.7*pow(4.4,clamp(v/1.7));at(960+[...shake(8)][0],lerp(420,600,clamp(v/1.7)),.16+.05*sin(T*2),z);kos(0,0,1,0,{den:0,can:.6});clip(()=>{g.roundRect(-134,-196,268,330,16)},()=>{save();fade(.62);g.fillStyle='#081427';g.fillRect(-200,-260,400,460);done()});path('M-132-132V130','#5fc7e8',5);path('M-96-128Q0-198 96-128','#5fc7e8',5);done();done()}
    g.restore()}vignette(.2)},
'cung-que'(s){const k=s.on('both rode',.6,.3),v=T*1.1,z=inOut((s.t-s.at('And they had more')+.4)/1.3);bg('#ffd9a0','#f7a07a','#b0609a','#4b4a9a');sun(960,1000,150,{halo:3});stars({n:60,a:.5,dy:T*300});for(let i=0;i<9;i++){const z=.5+.9*rand(i+2),q=frac(rand(i)+v*.34*z);mo(.55,()=>cloud(rand(i*3+1)*2200-140,-200+q*1500,z*1.5,'#ffe3cd'))}
  camera(960,lerp(800,300,z),lerp(.6,1.42,z));const [sx,sy]=shake(5,s.t);[[600,0],[1320,1]].forEach(([x,j])=>{const y=560+20*sin(T*1.6+j*2)+(j?sy:sx)*.6;at(x,y,(j?-1:1)*.03+.008*sin(T*3+j),1.32);
    poly([[-60,560],[60,560],[110,1400],[-110,1400]],alpha('#fff3c0',.7));at(0,470,PI,1.9,2.2);flame(0,0,1,{seed:j});done();
    box(-118,-150,236,620,'#f3f1ea',14);box(20,-150,98,620,'#c4cdd8',14);box(-118,250,236,56,j?'#3f7f8c':CT);box(20,250,98,56,j?'#2b5f6c':CT2);for(let i=0;i<4;i++)box(-118,330+i*36,236,10,'#9aa8b8');for(const d of[-1,1])path(`M${d*118} 330L${d*196} 480H${d*118}Z`,j?'#3f7f8c':CT2);
    path('M-140-150C-150-330-70-470 0-520C70-470 150-330 140-150Z','#fbf8f0');path('M0-520C70-470 150-330 140-150H44C70-300 50-430 0-520Z','#ccd5de');box(-150,-160,300,26,THEP2,8);
    dot(0,-250,104,THEP2);dot(0,-250,92,'#ffe9b8');clip(()=>g.arc(0,-250,92,0,TAU),()=>{j?kos(6,-236,.62,0,{chet:0,shut:0,look:[-.9,.1],smile:.8,open:.3*k,tay:1,lh:[-150,-30-60*k+26*sin(T*7)*k],rh:[170,90]}):iri(0,-176,.72,0,{look:[.9,.1],smile:.8,open:.3*k,canh:0,tay:1,rh:[74,-170-26*sin(T*7)*k],lh:[-90,60]});save();fade(.28);poly([[-70,-360],[-20,-360],[-90,-140],[-140,-140]],'#ffffff');done()});ring(0,-250,98,'#8595a8',10);for(let i=0;i<10;i++)dot(cos(i*.628)*98,-250+sin(i*.628)*98,5,KEM);done()});
  for(let i=0;i<5;i++){const q=frac(rand(i+20)+v*.95);cloud([-260,960,2150,-420,2280][i]+90*(rand(i)-.5),-700+q*2900,2.6,'#fff3e6')}done();
  tag(330,300,'USA',{p:s.on('American',.35)*(1-z),size:64,b:CT,c:MUC});tag(1590,300,'RUSSIA',{p:s.on('Russian',.35)*(1-z),size:64,b:'#2b5f6c',r:.03});vignette(.15)}
});

// ==== src/30-duong.js
// ===== CHƯƠNG 3: CON ĐƯỜNG KHÔNG VẠCH KẺ =====
KZ.enter({'con-duong':{type:'zoom',len:.6,x:960,y:700},'giao-lo':{type:'wipe',dir:'right',len:.55},'tam-muoi-nghin':{type:'zoom',len:.6,x:1060,y:430}});
const bienTren=(ox)=>{stamp('bien-a',ox,-120,2600,1340,()=>{g.fillStyle=lgrad(0,0,2600,1340,'#19b9c4','#0f8fb4','#0b6a9d');g.fillRect(0,0,2600,1340);
    for(let i=0;i<60;i++)blob(rand(i)*2600,rand(i+9)*1340,40+130*rand(i+20),i%2?'#1fc6cb':'#0f86ac',{seed:i,t:0,amp:.2});
    const bo=(p,n)=>[['#6fe0d6',70],['#ffe9b0',30],['#f2c36b',8],['#5cc474',-24],['#3fa862',-90]].forEach(([c,d])=>{smoothPts(blobPts(p[0],p[1],p[2]+d,{n:18,amp:.17,seed:n,t:0,sy:p[3]}));fill(c)});bo([330,1080,430,.8],3);bo([2250,150,390,.75],5);bo([1500,1230,170,.6],8);bo([1130,190,110,.7],11);
    for(let i=0;i<70;i++){const k=i%2,a=rand(i*3)*TAU,r=sqrt(rand(i*7))*300,x=(k?2250:330)+cos(a)*r,y=(k?150:1080)+sin(a)*r*.7;dot(x+4,y+6,17,'#2b7d4a');dot(x,y,16,'#4fb868')}for(let j=0;j<2;j++){g.beginPath();g.moveTo(j?2250:330,j?-40:1390);for(let i=1;i<6;i++)g.lineTo((j?2250:330)+70*sin(i*2),(j?-40:1390)+(j?1:-1)*i*90);pen('#2fb5cf',14)}})};
KZ.film({
'con-duong'(s){const ox=-120-T*0-s.t*42,l=s.on('no lanes',.5,.2),d=s.on('no traffic lights',.45,.2),ph=s.on('no brakes',.4,.15);bienTren(ox);for(let i=0;i<7;i++){const x=((rand(i)*2600-s.t*95)%2700+2700)%2700-300,y=80+rand(i+4)*950;mo(.22,()=>cloud(x+50,y+70,1.7+rand(i),'#0a3f66'));mo(.9,()=>cloud(x,y,1.7+rand(i)))}
  // vệ tinh, mảnh vỡ vụt qua đủ hướng, bóng đổ xuống biển
  for(let i=0;i<13;i++){const a=[.35,-1.2,2.6,1.75,-2.7,.9,3.05][i%7]+.2*rand(i),q=frac(rand(i*3)+T*(.42+.2*rand(i+8))),X=960+(rand(i+3)-.5)*1300,Y=540+(rand(i+6)-.5)*760,L=(q-.5)*3000,x=X+cos(a)*L,y=Y+sin(a)*L;nho(x,y,a,330,i%3?KEM:CT3,16);if(i%3===0)iri(x,y,.36,a+PI/2,{mat:0,den:0});else if(i%3===1)kos(x,y,.33,a+PI/2,{mat:0,can:.4});else mv(i,x,y,1,T*5+i)}
  // thanh tra nhìn từ trên: đứng vạch làn, đặt đèn, đạp phanh
  if(l>0){save();fade(l*(1-ph*.6));g.setLineDash([70,50]);for(let j=0;j<3;j++){const y=330+j*210,w=1920*outCubic(l);g.beginPath();for(let i=0;i<=30;i++){const u=i/30*w,x=u,yy=y+(d+ph)*60*sin(i*.8+T*2+j)*rand(j+2);i?g.lineTo(x,yy):g.moveTo(x,yy)}pen('#fff6dc',16)}g.setLineDash([]);done()}
  const vao=inOut((s.t-s.at('no lanes')+.5)/1),dv=inOut((s.t-s.at('no traffic lights')+.35)/.7),pv=inOut((s.t-s.at('no brakes')+.3)/.6),rx=lerp(lerp(lerp(1340,960,vao),560,dv),1420,pv)+20*sin(T),ry=lerp(lerp(lerp(360,580,vao),700,dv),400,pv)+16*sin(T*1.3);if(d>0){const f=max(0,s.t-s.at('no traffic lights')-.9),x=rx+lerp(230,372,dv)*(1-pv)+f*260,y=ry+60-f*120-260*pv;at(x,y,f*1.3,lerp(1.5,2.3,dv)*outBack(d)*(1-.5*pv));box(-9,40,18,190,THEP2,6);box(-54,-150,108,220,MUC,24);box(-54,-150,30,220,'#24405f',24);['#ff4b3a',VG,'#4be08a'].forEach((c,i)=>{const on=floor(max(0,T*3))%3===i;if(on)glow(0,-105+i*66,62,c,.7);dot(0,-105+i*66,25,on?c:mix(c,MUC,.65))});done()}
  mu(rx,ry+110,lerp(lerp(lerp(.95,1.6,vao),2.5,dv),1.05,pv),{rot:.12*(1-vao)+pv*(.5+.2*sin(T*6)),look:ph?[-.6,.8]:d?[.8,-.2]:[0,.2],mood:ph?.8:0,smile:ph?-.4:.6,open:ph?.5:0,lh:l&&!d?[-150,-60]:[-120,-20],rh:d?[150,-60+20*sin(T*4)]:[120,-20],chan:ph?'ngoi':'bay'});
  if(ph>0){const k=.5+.5*sin(T*12);at(620,1010,-.14,3.6*outBack(ph));box(-14,-120+k*24,20,90,THEP2,6);box(-60,-44+k*24,112,54,MUC,10);for(let i=0;i<4;i++)box(-48+i*25,-36+k*24,12,38,'#54708c',4);done()}
  tag(330,150,'780 km',{p:s.on('Seven hundred',.4),size:80,b:CT,c:MUC});vignette(.18)},
'giao-lo'(s){const t1=s.at('One orbit ran')+.1,t2=s.at('The other leaned')+.15,z=inOut((s.t-s.at('They crossed')+.3)/1),z2=inOut((s.t-s.at('and both vehicles')+.2)/1.3),Z=z*(1-z2);
  // cánh đồng mùa thu: quả địa cầu khổng lồ trên giá gỗ, thanh tra tung hai chiếc vòng vào
  bg('#7fd0d0','#ffe9b8','#ffcf8a');sun(1560,250,90,{halo:3});clouds(5,{y0:80,y1:300,c:'#fff6e4',seed:12});
  const X=960,Y=560,r=330,R=452,ro=.22*sin(s.t*.45),ti=lerp(.3,1.02,z2),nem=t0=>{const q=clamp((s.t-t0)/.95),e=outCubic(q);return{q,e,dx:lerp(-640,0,e),dy:lerp(190,0,e)-300*sin(q*PI)*(1-q),k:lerp(.22,1,e),w:(1-e)*2.4*sin(q*9)+.34*exp(-max(0,s.t-t0-.95)*2.2)*sin((s.t-t0)*11)*(q>=1)}},A1=nem(t1-.1),B1=nem(t2-.1),
    F=qd(X+A1.dx,Y+A1.dy,R*A1.k,1.508+A1.w,-.62+ro+z2*.6,ti),G=qd(X+B1.dx,Y+B1.dy,R*B1.k,1.292+B1.w,.95+ro+z2*.6,ti);
  let best=[1e9,0,0];if(z>0)for(let i=0;i<90;i++){const p=F(i/90*TAU);if(p[2]<.1)continue;for(let j=0;j<90;j++){const q=G(j/90*TAU);if(q[2]<.1)continue;const dd=hypot(p[0]-q[0],p[1]-q[1]);if(dd<best[0])best=[dd,i/90*TAU,j/90*TAU]}}const C=z>0?F(best[1]):[X,Y];
  camera(lerp(lerp(900,980,smooth(s.t/3)),C[0],Z),lerp(lerp(600,540,smooth(s.t/3)),C[1],Z),lerp(lerp(1.12,1,smooth(s.t/3))+.1*z2,2.35,Z),lerp(-.02,.05,Z));
  hills(760,'#e8a860',{amp:50,seed:51});hills(850,'#d98a4a',{amp:36,seed:52});for(let i=0;i<9;i++)tree([-60,90,1290,1440,1590,1740,1890,2030,240][i],[900,880,880,900,870,905,885,900,868][i],.8+.35*rand(i),{seed:i,c:['#e2703a','#f0a33a','#c8503a'][i%3]});box(-900,930,3800,900,'#b9713e');for(let i=0;i<20;i++)oval(-300+i*140,960+rand(i)*130,70+50*rand(i+2),8,i%2?'#d08a4c':'#a35f34');
  softShadow(X,1010,430,46,.35);poly([[X-190,1010],[X-60,870],[X+60,870],[X+190,1010]],'#7a4a30');poly([[X+20,870],[X+60,870],[X+190,1010],[X+80,1010]],'#5c3422');
  const veVong=(f,q,c,w,tr)=>q>0&&vong(f,c,w,{truoc:tr});veVong(F,A1.q,'#c86a2c',10,0);veVong(G,B1.q,'#2f8f95',10,0);
  const T0=TAU/5.2,tx=s.at('They crossed')+.95,pf=best[1]+(s.t-tx)*T0,pg=best[2]+(s.t-tx)*T0,ve=tr=>{if(z<=.02)return;for(const[f,p,q]of[[F,pf,0],[G,pg+.34,1]]){const P=f(p),N=f(p+.05),an=atan2(N[1]-P[1],N[0]-P[0]);if((P[2]>=0)!==!!tr)continue;for(let i=1;i<9;i++){const V=f(p-i*.07),v=f(p-i*.07+.07);line(V[0],V[1],v[0],v[1],alpha('#ffffff',.5*(1-i/9)*z2),20*(1-i/10))}const sc=(.36+.1*P[2])*(1-.5*Z)*smooth(z*1.5);q?kos(P[0],P[1],sc*1.05,an+PI/2,{can:.45}):iri(P[0],P[1],sc,an+PI/2,{look:[0,-.6]})}};
  ve(0);line(X,Y-r-70,X,Y+r+40,'#7a4a30',14);cau(X,Y,r,{b:'ngoc',spin:T*.03+.4,atmo:'#ffffff'});box(X-60,Y-r-14+90*z2,120,20*(1+z2),'#ffffff',10);veVong(F,A1.q,CT,17,1);veVong(G,B1.q,'#1d8b93',17,1);
  if(Z>.02){const A=F(best[1]+.12),B=G(best[2]+.12),u=[A[0]-C[0],A[1]-C[1]],v=[B[0]-C[0],B[1]-C[1]],m=k=>hypot(...k)||1,L=56;const p1=[C[0]+u[0]/m(u)*L,C[1]+u[1]/m(u)*L],p2=[C[0]+v[0]/m(v)*L,C[1]+v[1]/m(v)*L];save();fade(Z);poly([C,p1,[p1[0]+p2[0]-C[0],p1[1]+p2[1]-C[1]],p2],alpha(VG,.9));poly([C,p1,[p1[0]+p2[0]-C[0],p1[1]+p2[1]-C[1]],p2],MUC,6);done();ring(C[0],C[1],14,'#ffffff',6)}
  ve(1);
  // thanh tra tung vòng: vung tay đúng lúc vòng bay
  const vg=max(bump(s.t,t1-.45,t1-.12,t1-.05,t1+.4),bump(s.t,t2-.45,t2-.12,t2-.05,t2+.4)),con=s.t<t1-.1?2:s.t<t2-.1?1:0;mu(270,870,1.35,{chan:'dung',rot:-.16*vg,look:[.9,-.4],smile:.8,open:.4*vg,lh:[-110,-10],rh:[lerp(120,70,vg),lerp(-60,-190,vg)],holdL:()=>{for(let i=0;i<con;i++)ring(-6-i*8,46,62,i?CT:'#1d8b93',11)}});
  for(let i=0;i<14;i++){const q=frac(rand(i)+T*.09);oval(rand(i+3)*2100-100+70*sin(T*1.3+i),-60+q*1100,13,7,['#e2703a','#f0a33a','#c8503a'][i%3],T*2+i)}done();
  if(z2>.3){const p=clamp((z2-.3)/.5);at(1660,300,0,outBack(p));dot(8,14,150,'#a35f34');dot(0,0,150,MUC);dot(0,0,130,'#ffffff');for(let i=0;i<12;i++){const q=i/12*TAU;line(cos(q)*112,sin(q)*112,cos(q)*(i%3?98:86),sin(q)*(i%3?98:86),MUC,i%3?5:9)}const an=-PI/2+(s.t-s.at('and both vehicles'))*T0;g.beginPath();g.moveTo(0,0);g.arc(0,0,104,-PI/2,-PI/2+((an+PI/2)%TAU+TAU)%TAU);g.closePath();fill(alpha(CT,.4));line(0,0,cos(an)*100,sin(an)*100,CT2,12);dot(0,0,15,MUC);done();tag(1660,530,'100 min',{p:clamp(p*2-1),size:64,b:MUC})}vignette(.12)},
'tam-muoi-nghin'(s){const o=s.on('It only takes',.6,.2),v=s.t*(1-o*0),sp=lerp(1.5,.34,o),q0=s.t<s.at('It only takes')?s.t*1.5:s.at('It only takes')*1.5+(s.t-s.at('It only takes'))*.34;bg('#14305a','#2b2a6e','#0d1a3c');
  const cx=960+70*sin(T*.5),cy=530+40*cos(T*.4);glow(cx,cy,620,'#5a6cff',.5);stars({n:80});
  const N=46;for(let i=N-1;i>=0;i--){const k=(i+1-frac(q0*4))/N,d=max(.012,k*k),r=70/d*.16+30,a=1-smooth((k-.75)/.25),c=i%3===0?'#4fc6e0':i%3===1?'#3f7fc4':'#7a78e0';if(r>1900)continue;save();fade(a*(.9-.55*o));at(cx+(960-cx)*(1-k)*1.2,cy+(540-cy)*(1-k),.16*sin(i*.9)+T*.05,1);oval(0,0,0,0,c);g.beginPath();g.ellipse(0,0,r,r*.82,0,0,TAU);pen(c,3+16*(1-k)**3);const an=i*2.1+T*3.4;if(!o)dot(cos(an)*r,sin(an)*r*.82,4+22*(1-k)**3,VG);done();done()}
  // Cosmos trôi cùng máy, sau đó một vòng cam hiện ra
  if(o>0){const R=400;save();fade(o);g.beginPath();g.ellipse(960,540,R*1.5,R*.86,-.2,0,TAU*o);pen(CT,20);g.beginPath();g.ellipse(960,540,R*.62,R*1.22,.5,0,TAU*o);pen(VG,14);done();
    const e=clamp((s.t-s.at('It only takes')+.1)/(s.d-s.at('It only takes')-.55)),ell=(A,B,t,p)=>[960+A*cos(p)*cos(t)-B*sin(p)*sin(t),540+A*cos(p)*sin(t)+B*sin(p)*cos(t)];const p0=-.62,P=ell(R*1.5,R*.86,-.2,p0-2.5*(1-e)),Q=ell(R*.62,R*1.22,.5,-1.04+2.2*(1-e)),M=ell(R*1.5,R*.86,-.2,p0),pu=.5+.5*sin(T*12);
    const M2=ell(R*.62,R*1.22,.5,-1.04);const mx=(M[0]+M2[0])/2,my=(M[1]+M2[1])/2;ring(mx,my,80+20*pu,'#ff5a3c',10);kos(lerp(P[0],P[0]+mx-M[0],e),lerp(P[1],P[1]+my-M[1],e),.62,.6,{can:.4,ngay:1});iri(lerp(Q[0],Q[0]+mx-M2[0],e),lerp(Q[1],Q[1]+my-M2[1],e),.56,-.4,{look:[.6,-.4],shut:0});if(e>.93)glow(mx,my,420*(e-.93)/.07,'#fff0b0',.9)}
  else{kos(960+26*sin(T*1.3),600+14*sin(T*2),1.25,.1*sin(T),{ngay:1,can:.4});}
  const n=clamp(s.t/(s.at('without a crash')));if(o<.6){save();fade(1-o*1.9);box(660,872,600,130,MUC,20);box(676,888,568,98,'#0b1628',12);const val=String(round(81000*outCubic(n)*.999)).padStart(5,'0');for(let i=0;i<5;i++){box(690+i*110,896,98,82,i===4?CT:'#f7efdc',8);text(739+i*110,940,val[i],70,{c:MUC,w:900})}done()}
  vignette(.35)}
});

// ==== src/40-vet.js
// ===== CHƯƠNG 4: VẾT TRƯỢT, NHÂN CHỨNG, HIỆN TRƯỜNG LAN RA =====
KZ.enter({'vet-truot':{type:'wipe',dir:'left',len:.55},'nhan-chung':{type:'iris',len:.6,x:1180,y:560},'nang-luong':{type:'push',dir:'left',len:.55},'dem-manh':{type:'wipe',dir:'up',len:.6},'hai-vong':{type:'zoom',len:.6,x:1250,y:300},'chang-day':{type:'push',dir:'up',len:.55},tram:{type:'zoom',len:.6,x:1500,y:420}});
function kinh(x,y,R,rot,ve){if(ve)clip(()=>g.arc(x,y,R,0,TAU),ve);at(x,y,rot);box(-R*.09,R*1.02,R*.18,R*.3,THEP2,6);box(-R*.13,R*1.25,R*.26,R*1.05,CT2,R*.1);box(-R*.13,R*1.25,R*.12,R*1.05,CT,R*.06);ring(0,0,R,MUC,R*.2);ring(0,0,R,CT,R*.13);ring(0,0,R*1.03,CT3,R*.03,-2.8,-1.2);done();save();fade(.3);ring(x,y,R*.8,'#ffffff',R*.07,-2.7,-1.9);done()}
// trạm vũ trụ là vật thật, không có mặt
function canhTram(x,y,w,h){box(x-w/2-5,y-h/2-5,w+10,h+10,'#7a4a1e',4);for(const d of[-1,1])box(x+(d>0?6:-w/2),y-h/2,w/2-6,h,d>0?'#c9812f':'#e8a448',3);save();fade(.5);const n=floor(h/34);for(let i=1;i<n;i++)line(x-w/2,y-h/2+i*h/n,x+w/2,y-h/2+i*h/n,'#7a4a1e',3);done();line(x,y-h/2,x,y+h/2,THEP3,7)}
function tramVT(x,y,s,rot,phut=0){at(x,y,rot,s);
  for(const X of[-780,-560,560,780])for(const d of[-1,1])canhTram(X,d*235,170,360);
  box(-880,-22,1760,44,THEP2,6);box(-880,-22,1760,16,THEP3,4);for(let i=0;i<44;i++)line(-870+i*40,-18,-850+i*40,18,'#8a9db0',4);
  for(const X of[-300,300]){for(let i=0;i<4;i++)box(X-70+i*36,34,30,190,i%2?'#f5fafc':'#d6e4ec',3)}
  box(-250,-128,500,96,THEP,40);box(-250,-128,500,40,THEP3,30);box(-48,-330,96,640,THEP,36);box(-48,-330,44,640,THEP3,30);
  box(-200,150,400,84,'#d9cfb9',36);box(-200,150,400,34,'#f7efdd',26);box(-300,-118,60,76,THEP2,16);box(240,-118,60,76,THEP2,16);
  for(const Y of[-270,-200,60,262])box(-52,Y,104,12,THEP2,4);for(let i=0;i<4;i++)dot(-180+i*36,-80,10,VG);for(let i=0;i<3;i++)dot(110+i*36,-80,10,VG);
  for(const d of[-1,1])canhTram(d*150,282,190,54);path('M-34 310H34L46 372H-46Z',THEP2);path('M-34 310H-4L-8 372H-46Z',THEP);
  if(phut>0)for(const X of[-24,24]){at(X,374,PI,.8,1.5*phut*(.9+.15*sin(T*37+X)));flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff'],seed:X});done()}
  done()}
// phi hành gia ngồi, bộ đồ trắng viền xanh, mũ mở kính; ánh sáng cửa sổ từ phải
function phi(i,x,y,s,o={}){const {look=[1,-.2],sang=0,mood=.7,smile=-.1}=o,S=['#f0a878','#a9634a','#ffcf9f'][i%3];at(x,y,0,s);
  path('M-150 330C-170 150-140 40-60 14H60C140 40 170 150 150 330Z','#8fa4b8');path('M20 14H60C140 40 170 150 150 330H60C90 200 70 90 20 14Z','#d9e6ee');path('M-104 60L-66 34L-30 330H-74Z','#2d6fb0');path('M104 60L66 34L36 330H78Z','#4a97d9');
  box(-54,150,108,70,'#5d7288',12);for(let j=0;j<3;j++)dot(-28+j*28,186,9,[CT,VG,'#7dffb0'][j]);
  oval(0,14,88,26,'#5d7288');oval(0,8,76,20,MUC);dot(0,-84,112,'#aebfce');path('M10-195C86-190 114-130 111-78C108-20 60 22 10 27C70-20 74-140 10-195Z','#e6f0f5');oval(6,-80,86,84,MUC);
  clip(()=>g.ellipse(6,-80,80,78,0,0,TAU),()=>{dot(8,-70,80,dark(S,.18));oval(34,-70,62,80,S);path('M-80-100C-50-160 70-170 96-104C60-128-30-128-80-60Z','#e9eef2');path('M-80-104C-50-164 70-174 96-108L94-122H-80Z','#c4d2dd')});
  eyes(22,-82,13,{gap:3.4,look,mood,bc:'#3a2230',seed:i+2});mouth(26,-42,26,{smile,c:'#3a2230'});
  if(sang>0){save();fade(sang);ring(0,-84,108,'#fff3c8',10,-1.2,.9);done()}done()}
KZ.film({
'vet-truot'(s){const a=s.at('There are none')-.12,b=s.at('Nobody tried')-.12;
  if(s.t<a){troi('dem',{c:['#1b4a63','#122f4e','#0a1a33'],n:170,dx:T*8});glow(1500,260,700,'#2f8f9c',.3);glow(300,900,620,'#3b4fa0',.3);vanh({b:'dem',y:985,spin:T*.008,den:1,seed:9});
    // chùm đèn quét, chỉ gặp khoảng trống
    const q=inOut(s.t/a),x=lerp(300,520,q),y=800-40*q+10*sin(T*2),an=-.2-.55*sin(q*PI*1.6)+.03*sin(T*5),L=1900;at(x+72,y-20,an);poly([[0,-10],[L,-260],[L,260],[0,10]],lgrad(0,0,L,0,'#fff3b8cc','#ffe48a55','#ffe48a00'));for(let i=0;i<26;i++){const u=frac(rand(i)+T*.02);dot(120+u*1500,(rand(i+7)-.5)*(20+u*330),2.5+3*rand(i+3),'#fff6d0')}done();
    mu(x,y,.72,{phut:.7,look:[.9,-.6+.5*sin(q*5)],rh:[104,-40],hold:()=>{at(0,0,an);box(-16,-15,70,30,THEP2,8);box(44,-24,26,48,CT,6);dot(72,0,16,'#fffbe0');done()},lh:[-96,20],holdL:()=>kinh(-26,-34,30,.5),smile:.2});vignette(.4)}
  else if(s.t<b){const u=(s.t-a)/(b-a);bg('#2d7f8c','#1c5273','#123153');stars({n:80,seed:5});for(let i=0;i<5;i++)glow(260+i*400,220+500*rand(i+2),300,'#6fe0d6',.16);
    const x=1010-200*inOut(u),y=520+10*sin(T*3),lk=[.8*sin(s.t*5),.25*sin(s.t*3)];mu(900,985,2.5,{look:lk,smile:-.1,mood:.4,rh:[78,-40],lh:[-140,-20]});
    kinh(x,y,300,-.5,()=>{bg('#3b97a0','#23627f');glow(x,y,420,'#c8fff2',.35);mu(900+(900-x)*.7,520+156*4.9,4.9,{look:lk,smile:-.1,mood:.4,shut:bump(u,.62,.68,.72,.78)})});vignette(.25)}
  else{const u=(s.t-b)/(s.d-b);troi('hoang',{c:['#4b3f86','#2f2f6e','#171c45'],n:130});glow(1180,420,760,'#e2705a',.35);
    // hai đường chạy thẳng băng, không gãy khúc, cắt nhau ở xa
    const C=[1180,400],k=outCubic(u*1.8),ve=(x0,y0,c,w)=>{const A=[x0,y0],B=[C[0]+(C[0]-x0)*.3,C[1]+(C[1]-y0)*.3],n=16;for(let i=0;i<n;i++){const p=i/n+.012*0,q=p+.62/n;if(p>k)break;const f=v=>1-pow(1-v,1.7),e1=f(p),e2=f(q),w1=w*(1-e1*.93),w2=w*(1-e2*.93),dx=B[0]-A[0],dy=B[1]-A[1],m=hypot(dx,dy),nx=-dy/m,ny=dx/m,P=[A[0]+dx*e1,A[1]+dy*e1],Q=[A[0]+dx*e2,A[1]+dy*e2];poly([[P[0]+nx*w1,P[1]+ny*w1],[P[0]-nx*w1,P[1]-ny*w1],[Q[0]-nx*w2,Q[1]-ny*w2],[Q[0]+nx*w2,Q[1]+ny*w2]],c)}};
    ve(-260,1230,CT,92);ve(2160,1180,VG,78);const pu=.5+.5*sin(T*6);ring(C[0],C[1],30+16*pu,'#ffffff',6);for(let i=0;i<8;i++)mv(i,C[0]+(rand(i)-.5)*260,C[1]+(rand(i+5)-.5)*170,.16+.1*rand(i),T+i);
    const n=outBack((s.t-b)/.5);mu(1010,960+14*sin(T*2),1.35*(.6+.4*n),{look:[.5,-.9],smile:-.3,mood:.6,lh:[-128,-96+8*sin(T*4)],rh:[128,-96+8*sin(T*4+1)],rot:.04*sin(T*2)});vignette(.3)}},
'nhan-chung'(s){const a=s.at('This morning')-.15,b=s.at('Now it is')-.12;
  if(s.t<a){const w=s.on('witness',.4,.3),q=s.t/a;troi('ngoc',{c:['#2fb3a8','#1a7f95','#114a72'],n:60,dx:T*20});for(let i=0;i<9;i++)glow(120+i*230,200+700*rand(i+3),90+90*rand(i),i%2?'#d5fff5':'#ffe48a',.28);vanh({b:'ngoc',y:930,spin:T*.02,seed:6});
    for(let i=0;i<5;i++)mv(i,frac(rand(i+4)+T*.05)*2300-200,160+rand(i)*560,.8+.5*rand(i),T+i);
    const lx=lerp(-500,1180,outCubic(s.t/.9));glow(lx,560,760,'#fff3b8',.6);
    oc(1210+12*sin(T*1.6),600+16*sin(T*2),lerp(3.1,3.9,inOut(q)),.24+.1*sin(T*.9),{look:[w?-.8:.3,w?-.1:-.3],smile:-.15,open:w*bump(s.t,s.at('witness'),s.at('witness')+.15,s.at('witness')+.7,s.at('witness')+1)*.5,mood:.7});
    mu(330+20*sin(T),1190-60*w,2.5,{look:[.9,-.4],rh:[128,-110],hold:()=>but(4,-10,1,.5,.5+.5*sin(T*14)),smile:.5,chan:'dung'});
    tag(1610,250,'5 g',{p:s.on('five grams',.4),size:120,b:CT,c:MUC});vignette(.22)}
  else if(s.t<b){const u=(s.t-a)/(b-a),ha=.5+.5*sin(T*5);bg('#ffcf7a','#ff9a5c','#d9587a');sun(330,330,150,{halo:3});for(let i=0;i<5;i++)mo(.6,()=>cloud(frac(rand(i)+T*.02)*2300-200,150+i*70,1+rand(i),'#ffe9c8'));
    save();fade(.95);vanh({b:'hoang',y:760,spin:T*.02,seed:14,atm:0});done();
    // tấm vỏ, nhìn cắt ngang: năm con ốc cùng giữ
    camera(lerp(900,960,u),lerp(540,560,u),lerp(1.12,1,u),-.03);poly([[-200,640],[2200,640],[2200,760],[-200,760]],'#dfe9ee');box(-200,640,2400,34,'#ffffff');box(-200,760,2400,54,THEP2);for(let i=0;i<14;i++)box(-160+i*170,690,90,14,'#b9c9d3',6);poly([[-200,814],[2200,814],[2200,1300],[-200,1300]],'#7d5a86');for(let i=0;i<12;i++)line(-200+i*220,814,-80+i*220,1300,'#92709b',22);
    for(let i=0;i<5;i++){const X=190+i*385,g0=i===2,y=590+ (g0?0:8*sin(T*4+i))+10*ha*(g0?1:.4),r=(g0?0:.05*sin(T*4+i));save();clip(()=>g.rect(X-220,-200,440,1010),()=>oc(X,y,g0?2.15:1.75,r,{look:g0?[0,.1]:[i<2?.8:-.8,.1],smile:.9,open:g0?.25:0,shut:g0&&u>.35?bump(u,.35,.42,.75,.82):undefined}));done();oval(X,646,g0?186:150,16,'#7f93a3',0)}
    done();vignette(.35,'#fff0c8')}
  else{const u=(s.t-b)/(s.d-b),z=outCubic(u*1.15);troi('dem',{c:['#235a86','#17386a','#0c1b3f'],dx:T*60,n:200});const k=lerp(3.2,.34,z);glow(1500,200,600,'#6d7fe0',.25);vanh({b:'dem',y:lerp(1200,700,z),spin:T*.03,den:1,seed:17});
    const x=lerp(1000,1290,z),y=lerp(620,395,z);nho(x,y,-.16,lerp(200,1500,z),'#ffd9a6',lerp(120,15,z));oc(x,y,k,-.3+s.t*.5,{look:[-.6,.3],mood:.9,smile:-.5});vignette(.35)}},
'nang-luong'(s){const a=s.at('At ten')-.1,h=s.at('it hits')+.12,e=s.t-h,z=inOut((s.t-a)/.8),z2=inOut((e-.55)/1.6),[sx,sy]=e>0?shake(30*exp(-e*4)):[0,0];
  bg('#8fe0e6','#ffe9b8','#ffcf8a');sun(1530,230,80,{halo:3});clouds(5,{y0:90,y1:300,c:'#fffaf0',seed:3});
  camera(lerp(lerp(480,960,z),1240,z2)+sx,lerp(lerp(800,540,z),668,z2)+sy,lerp(lerp(2.1,1,z),1.4,z2)+.05*max(0,e-2),0);
  for(let i=0;i<6;i++){const x=-100+i*420,w=170+90*rand(i),hh=150+130*rand(i+4);poly([[x-w,600],[x-w*.72,600-hh],[x+w*.6,600-hh],[x+w,600]],'#e08a55');poly([[x+w*.1,600-hh],[x+w*.6,600-hh],[x+w,600],[x+w*.3,600]],'#c26a45');box(x-w*.74,600-hh,w*1.36,18,'#f2ab74')}
  poly([[-900,590],[2900,590],[2900,1700],[-900,1700]],'#f2b266');for(let i=0;i<26;i++)oval(-300+i*110,640+rand(i)*420,90+80*rand(i+3),9,i%2?'#ffd08c':'#d98f4c');
  for(let i=0;i<4;i++){const x=[60,1720,1860,-260][i],y=[640,650,1000,980][i];at(x,y,0,.9+.3*rand(i));box(-16,-150,32,150,'#3f9a63',16);box(-62,-110,24,60,'#3f9a63',12);box(-62,-66,60,22,'#3f9a63',10);box(38,-130,24,70,'#2f7f55',12);box(6,-82,54,22,'#2f7f55',10);done()}
  // hai làn: cầu trên cho xe, ray dưới cho con ốc
  const WX=1420,hit=clamp(e/.1);softShadow(700,1005,900,26,.25);for(let i=0;i<7;i++)box(-420+i*270,560,30,430,'#a3623f');box(-900,540,2320,44,'#7c4a3c',4);box(-900,540,2320,16,'#c98458',4);for(let i=0;i<20;i++)box(-880+i*120-0,546,60,6,'#fff1d6');box(-900,960,2320,32,THEP2,4);box(-900,960,2320,12,THEP3,4);
  // bức tường: hai vết lõm sâu bằng nhau
  const D=95*outBack(hit)*(hit>0?1:0),lom=(y)=>[[WX,y-120],[WX+D*.5,y-78],[WX+D,y-24],[WX+D*.96,y+26],[WX+D*.5,y+80],[WX,y+120]],Y1=440,Y2=890;poly([[WX,200],...lom(Y1),...lom(Y2),[WX,1010],[WX+250,1010],[WX+250,200]],'#c9c2bd');poly([[WX+170,200],[WX+250,200],[WX+250,1010],[WX+170,1010]],'#9d9390');box(WX,176,250,34,'#e4ddd6',6);for(let i=0;i<6;i++)poly([[WX+40+i*40,176],[WX+60+i*40,176],[WX+44+i*40,210],[WX+24+i*40,210]],CT);
  if(hit>0)for(const Y of[Y1,Y2]){poly(lom(Y).slice(1,5).concat([[WX+D*.55,Y]]),'#8d8380');for(let i=0;i<7;i++){const an=-1.25+i*.42,r=60+90*rand(i+(Y>600?9:0))*outCubic(e*3);g.beginPath();g.moveTo(WX+D,Y+an*40);g.lineTo(WX+D+cos(an)*r*.5,Y+an*40+sin(an)*r*.6+10);g.lineTo(min(WX+235,WX+D+cos(an)*r),Y+an*40+sin(an)*r);pen('#6b615f',7)}}
  // xe chạy từ xa tới, va đúng lúc "it hits"
  const v=720,cx=e<0?WX-212+v*e:WX-150-26*outCubic(e*2),nen=e>0?1-.17*outBack(e/.14):1;at(cx,540,e>0?.02*exp(-e*2)*sin(e*30):.006*sin(T*25),nen,1);if(e<0){speedy(-260,-90,5);}xeHoi(0,0,1,{c:'#e24b3a',lan:e<0?s.t*9:0,den:1,mat:()=>{if(e>0){dot(70,-140,34,'#fdfdf6');dot(58,-148,12,'#dfe6ea')}}});if(e>0)path('M150-122L190-170L214-104Z','#b8372c');done();
  if(e>0)for(let i=0;i<12;i++){const t0=.1+rand(i)*4.5,q=e-t0;if(q<0)continue;const Y=(i%2?Y1:Y2),x=WX+20-60*q*rand(i+3)-30*rand(i),y=min((i%2?528:948),Y+60*rand(i+6)+700*q*q);at(x,y,q*5*(y<(i%2?528:948)?1:0)+i);poly([[-16,-10],[8,-16],[18,6],[-6,14]],i%3?'#b7aeaa':'#8d8380');done()}
  // con ốc: đứng chờ trên bệ, rồi tới tường gần như tức thì
  const go=h-.085;if(s.t<go){const r=clamp((s.t-a)/(go-a));at(480+(r>0?5*sin(T*60)*r:0),958);box(-70,-26,140,26,CT2,6);box(-70,-26,140,10,CT,5);box(-86,-110,20,110,MUC,5);done();oc(478,848+(r>0?3*sin(T*70)*r:0),.86,.0,{look:[.9,0],mood:-.3*r,smile:r?.1:.4})}
  else{const q=clamp((s.t-go)/.085),x=lerp(480,WX+60,q);save();fade(1-smooth(e/.9));poly([[480,Y2-7],[x,Y2-40],[x,Y2+40],[480,Y2+7]],hgrad(480,x,'#fff3b800','#fff3b8'));done();if(e>0){oc(WX+D-54,Y2,.72,PI/2*-1,{look:[0,0],shut:e>1.2?undefined:1,smile:-.4,mood:.6})}}
  for(const Y of[Y1,Y2]){burst(WX+20,Y,e,{r:420,n:34,size:20,dur:1.1,seed:Y,c:['#fff7c2','#ffc93d','#d8c9c0'],grav:200});shock(WX,Y,e,{r:460,w:36,dur:.6,c:'#fffbe6'});puff(WX-40,Y+60,e,{r:190,c:'#fff0d8',dur:1.7,seed:Y+3})}
  mu(190,850,1.0,{chan:'dung',look:[e>0?.9:.8,e>0?-.3:0],lh:e>0?[-96,-190]:[-96,-10],rh:e>0?[96,-190]:[104,-60],hold:()=>e>0||but(0,-10,.8,.5),smile:e>0?-.2:.4,open:e>0?.6:0});
  tag(1040,760,'10 km/s',{p:s.on('ten kilometers',.4),size:lerp(84,66,z2),b:MUC,c:'#fff1d6'});tag(890,450,'70 km/h',{p:s.on('seventy',.4),size:62,b:CT2});done()},
'dem-manh'(s){const m=s.at('More than'),n1=s.at('eight hundred'),y=s.at('In the years'),n2=s.at('two thousand')+.6,ny=smooth((s.t-y)/.5),dem=s.t<y?823*smooth((s.t-s.at('counting')+.3)/(n1+.5-s.at('counting'))):823+1549*smooth((s.t-y)/(n2-y));
  // những năm sau: ngày đêm lật nhanh
  const nd=ny*(.5+.5*sin((s.t-y)*4.2)),A=['#ee7d5c','#a24b7c','#f7b56f'],B=['#152a5a','#2b4c86','#4f86a8'];const cz=inOut((s.t-y+.3)/1.6);camera(lerp(1010,960,cz),lerp(590,540,cz),lerp(1.16,1,cz)+.02*s.t/s.d,0);bg(mix('#3a3f8a',B[0],nd),mix(A[1],B[1],nd),mix(A[2],B[2],nd));mo(.3+.7*nd,()=>stars({n:120,dx:T*20}));if(nd<.75)mo(1-nd*1.3,()=>sun(520,820+90*nd,95,{halo:3.4}));
  hills(840,mix('#8f4a78','#1f3f68',nd),{amp:70,seed:4});
  // mảnh vỡ thành hai dòng băng ngang trời, hiện dần theo số đếm
  const N=floor(dem/2372*420);for(let i=0;i<N;i++){const k=i%2,u=frac(rand(i*3.3)+T*(.018+.01*rand(i))),sp=(rand(i*7.1)-.5)*(170+320*(dem/2372)),x=k?lerp(-80,2000,u):lerp(2000,-80,u),Y=k?lerp(620,-60,u)+sp:lerp(420,40,u)+sp*.8,r=4+6*rand(i+3)**2,tw=.65+.35*sin(T*4+i);if(Y>740)continue;mo(tw,()=>{i%6===0?mv(i,x,Y,.24+.18*rand(i),T+i):dot(x,Y,r,i%3?CT:VG)})}
  // chùm quét của ra đa
  const an=-1.75+.62*sin(s.t*1.9);at(1390,470,an);poly([[0,-24],[1700,-240],[1700,240],[0,24]],lgrad(0,0,1500,0,'#8fffe0aa','#8fffe000'));done();for(let i=0;i<3;i++){const q=frac(T*.8+i/3);mo((1-q)*.8,()=>ring(1390+cos(an)*(140+q*900),470+sin(an)*(140+q*900),60+q*150,'#c8fff0',9,an-.75,an+.75))}
  hills(930,mix('#5c2f62','#15304f',nd),{amp:50,seed:9});for(let i=0;i<3;i++){const x=[700,930,250][i],yy=[905,890,915][i];at(x,yy,0,.32-.05*i);chao(-1.9+.5*sin(s.t*1.6+i));done()}
  poly([[-20,1000],[1940,960],[1940,1120],[-20,1120]],mix('#3a1d47','#0f2240',nd));at(1400,960,0,1.55);chao(an);done();grass(1090,mix('#2a1438','#0b1a33',nd),{n:70,h:70});
  // Đom bấm máy đếm tay
  const pr=ny?abs(sin(T*24)):bump(frac(T*2.6),0,.15,.25,.5),gap=ny*.8;at(480,720,.02*sin(T*3)-.03,1);box(-250,-122,500,300,'#0b132a55',44);box(-262,-140,500,300,THEP2,44);box(-262,-140,500,270,THEP,44);box(-232,-116,440,150,MUC,18);const v=String(round(dem)).padStart(4,'0');for(let i=0;i<4;i++){box(-220+i*106,-104,98,126,'#fff6dc',10);box(-220+i*106,-42,98,3,'#d8c8a0');text(-171+i*106,-40,v[i],104,{c:MUC,w:900})}box(230,-10,70,44,THEP2,10);box(284,-64+22*pr,18,60,THEP2,6);box(252,-92+22*pr,84,44,CT2,16);box(252,-92+22*pr,84,20,CT,12);ring(-262,0,44,THEP2,16);for(let i=0;i<5;i++)box(-190+i*56,66,36,30,'#8ea2b4',8);done();
  dom(905,640,1.25,{dir:-1,look:[.7,ny?.4:-.6],lh:[-84,30],rh:[104,-22+22*pr*.8],mood:gap,smile:ny?-.3:.8,open:ny*.5,glow:.8,fly:.6});if(ny)for(let i=0;i<4;i++){const q=frac(T*1.1+i/4);mo(1-q,()=>oval(800+(i-1.5)*60+(i<2?-60:60)*q,540-70*q+110*q*q,7,11,'#a5ecff'))}done();
  vignette(.25)},
'hai-vong'(s){const c=s.at('like two')-.2,m=s.at('After some')-.1,z=inOut((s.t-c+.6)/1.7),sp=smooth((s.t-m)/3.2),k=lerp(2.5,1,z);troi('ngoc',{c:['#173f74','#1c2f68','#121c46'],n:170,dx:T*10});glow(300,260,700,'#c0508a',.35);glow(1500,120,520,'#3bb8c4',.25);
  const X=1130,Y=760,R=600,F=(o=0,r=0,dy=0)=>qd(X,Y+dy,R*1.24+r,.62+o*.22,.5+o,.42),G=(o=0,r=0)=>qd(X,Y,R*1.24+r,2.45+o*.2,-.55+o,.42);const f0=F();const P0=f0(PI*1.12);
  camera(lerp(P0[0]+140,960,z),lerp(P0[1]-60,540,z),k,lerp(-.18,0,z));
  const N=330,ve=tr=>{for(let q=0;q<2;q++)for(let i=0;i<N;i++){const id=i+q*500,o=(rand(id*2.7)-.5)*(.05+1.15*sp),r=(rand(id*4.1)-.5)*(40+120*sp),f=(q?G:F)(o,r),ph=rand(id)*TAU+T*(.2+.018*rand(id*5))*(q?-1:1),p=f(ph);if((p[2]>=0)!==!!tr)continue;const sc=(.2+.24*rand(id*1.3)**2)*lerp(.8,1.45,z)*(tr?1+.35*max(0,p[2]):.7);if(i%3===0)mv(q?[0,4,6,1][i%4]:[2,3,5,6][i%4],p[0],p[1],sc*1.25,T*1.5+id);else{const w=16*sc*(.8+.6*sin(T*3+id)**2);poly([[p[0]-w*1.3,p[1]],[p[0],p[1]-w*1.6],[p[0]+w,p[1]+w*.4]],q?(i%2?'#ffd36b':'#fff1c8'):(i%2?'#ff9a4a':'#ffd9b8'))}}};
  save();fade(.6*(1-sp*.8));vong(F(),CT,26,{truoc:0});vong(G(),VG,26,{truoc:0});done();ve(0);cau(X,Y,R,{b:'ngay',spin:T*.012+.1});save();fade(.3*(1-sp*.8));vong(F(),CT,34,{truoc:1});vong(G(),VG,34,{truoc:1});done();ve(1);done();
  // mảnh lớn lướt sát ống kính ở nhịp đầu
  if(z<1)for(let i=0;i<9;i++){const q=frac(rand(i*3)+s.t*.5);mo((1-z)*1,()=>mv(i*3+1,-300+q*2600,980-q*560+(rand(i+3)-.5)*560,1.3+1.8*rand(i+7),T*1.6+i))}
  vignette(.28)},
'chang-day'(s){const b=s.at('The scene is now')-.1,c=s.at('keeps moving'),e=s.t-c,z=inOut((s.t-b)/1.1);bg('#ff9f7a','#e0607e','#7a3f8c');stars({n:90,a:.8,c:['#fff6dc','#ffd9a6']});glow(960,540,1000,'#ffd98a',.4);for(let i=0;i<4;i++)ring(960,1010,900+i*230,'#ffffff18',50);
  const cr=.6;camera(960,lerp(475,705,z),lerp(1.3,.86,z),lerp(-.05,.03,z));const X=960,Y=880,R=470,tN=s.t<c?s.t:c,ag=-2.35+1.6*tN/c,vo=(tr)=>{for(let i=0;i<150;i++){const inc=rand(i*2.1)*PI,nd=rand(i*3.7)*TAU,f=qd(X,Y,R*(1.2+.3*rand(i*5.3)),inc,nd,.3),p=f(rand(i)*TAU+T*(.5+.25*rand(i+9)));if((p[2]>=0)!==!!tr)continue;const k=smooth(z*1.6-rand(i+4)*.5);if(k>0)mv(i,p[0],p[1],k*(tr?.42+.3*rand(i+7):.3),T*2+i)}};
  vo(0);cau(X,Y,R,{b:'ngay',spin:-T*.09,atmo:'#fff0c8'});
  // dây chắn quấn quanh địa cầu như gói quà
  const quan=clamp(tN/(c*.8)),bung=e>0?outCubic(e/1.1):0;if(!bung)for(let j=0;j<4;j++){const p=clamp(quan*4-j);if(p<=0)continue;const f=qd(X,Y,R*1.02,[1.25,.35,1.9,2.7][j],[.3,-.4,1,.5][j],.3),pts=[];for(let i=0;i<=50;i++){const q=f(PI*.02+i/50*TAU*p);if(q[2]>=-.02)pts.push(q);}const seg2=[];let run=[];for(let i=0;i<=60;i++){const q=f(i/60*TAU*p);if(q[2]>=0)run.push([q[0],q[1]]);else{if(run.length>1)seg2.push(run);run=[]}}if(run.length>1)seg2.push(run);seg2.forEach(r=>bang(r,40,1))}
  else for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=R*(1+bung*(.5+.7*rand(i))),pts=[];for(let j=0;j<=16;j++){const u=j/16-.5;pts.push([X+cos(a)*L+u*360*cos(a+1.4+e*2*(rand(i)-.5))+30*sin(u*9+T*5+i),Y+sin(a)*L+u*360*sin(a+1.4+e*2*(rand(i)-.5))+36*cos(u*8+T*4+i)+90*e*e*.3])}bang(pts,36,1)}
  vo(1);
  const px=X+cos(ag)*(R+92),py=Y+sin(ag)*(R+92);
  if(e<0){if(quan<1||1){const pts=[];for(let i=0;i<=14;i++){const a=ag-.5+i/14*.42;pts.push([X+cos(a)*(R+18+60*(i/14)**2),Y+sin(a)*(R+18+60*(i/14)**2)+0])}bang(pts,34)}mu(X+cos(ag)*(R+88),Y+sin(ag)*(R+88),.98,{rot:ag+PI/2+.12,chan:'chay',look:[z>.3?-.7:.9,z>.3?-.6:0],mood:z*.8,smile:z>.3?-.3:.5,open:z>.3?.45:0,lh:[-110,-60],rh:[104,-90+12*sin(T*18)],holdL:()=>{ring(-20,0,30,CT,24);ring(-20,0,17,KEM,8)}})}
  else mu(px+e*170*cos(ag),py+e*150*sin(ag)-0,1.05,{rot:ag+PI/2+e*2.4,look:[.3,-.7],mood:.9,smile:-.4,open:.7,lh:[-150,-110+30*sin(T*9)],rh:[150,-110-30*sin(T*9)],holdL:()=>{const pts=[];for(let i=0;i<=14;i++)pts.push([-i*17,14*sin(i*.7-T*9)*i/6]);bang(pts,30)}});
  if(e>0&&e<.5){shock(px,py,e,{r:360,c:'#fff6dc',w:30,dur:.5});burst(px,py,e,{r:300,n:18,size:14,dur:.5})}
  done();for(let i=0;i<4;i++){const q=frac(rand(i+2)+T*.34);if(z>.1)mo(z,()=>mv(i*2,-260+q*2500,i%2?160+q*200:1010-q*260,1.5+rand(i),T*2+i))}vignette(.2)},
'tram'(s){const a=s.at('A year later')-.12,b=s.at('too late')-.12;
  if(s.t<a){const w=s.at('too close'),mv0=s.at('moved aside')-.5,q=inOut((s.t-mv0)/1.7),ph=bump(s.t,mv0-.2,mv0+.1,mv0+1.2,mv0+1.6);troi('dem',{c:['#2a7fb0','#1b4f86','#10264f'],n:130,dx:T*12});glow(1650,100,560,'#ffe2a0',.45);vanh({b:'ngay',y:lerp(985,1040,q),spin:T*.015,seed:33});
    tramVT(lerp(1010,1130,q),lerp(500,300,q),lerp(1.05,1.18,s.t/a),-.24+.05*q,ph);
    // mảnh Cosmos: xa → sượt qua chỗ trạm vừa đứng
    const u=clamp((s.t-.1)/(a-.1)),x=lerp(-160,1860,pow(u,2.1)),y=lerp(560,1000,pow(u,1.7)),k=lerp(.5,2.5,u*u);nho(x,y,.2,380*u+120,CT,34*k);at(x,y,T*2.2,k);clip(()=>poly2([[-120,-90],[40,-130],[130,10],[60,120],[-90,80]]),()=>{box(-140,-140,300,300,'#6f8090');box(-140,-20,300,60,'#d8d0b8');for(let i=0;i<6;i++)box(-130+i*48,-120,40,90,i%2?'#1f5da0':'#174a86');box(-140,36,300,12,'#c86a2c')});dot(86,40,10,CT);done();
    const c=bump(s.t,w-.1,w+.1,mv0+.6,mv0+.9);if(c>0){save();fade(c);g.setLineDash([30,22]);g.lineDashOffset=-T*120;line(x+90,y+20,lerp(1800,1950,u),lerp(840,1010,u),'#ff5a3c',9);g.setLineDash([]);const pu=.5+.5*sin(T*12);ring(x,y,120*k*.8+24*pu,'#ff5a3c',10);done()}vignette(.3)}
  else if(s.t<b){const u=(s.t-a)/(b-a);troi('hoang',{c:['#a84a5e','#54336f','#1f1f50'],n:140,dx:-T*30});vanh({b:'hoang',y:800,spin:T*.05,seed:19});tramVT(1330,lerp(330,360,u),lerp(.13,.52,inCubic(u)),.16);lao(-.12,{n:20,a:.3,c:'#ffd9a6'});
    // nhìn từ sau lưng mảnh vỡ thứ hai
    const [sx,sy]=shake(5);at(640+sx+60*u,650+sy-40*u,s.t*.9,3.1);path('M-110-60L-20-118L96-70L124 30L50 104L-64 92L-128 20Z','#4d5f73');path('M-110-60L-20-118L96-70L6-10Z','#93a8b9');path('M6-10L96-70L124 30L50 104Z','#6b7f92');path('M-110-60L6-10L50 104L-64 92L-128 20Z','#d8d0b8');path('M-112-20L16 16L30 50L-122 12Z','#c86a2c');for(let i=0;i<4;i++)dot(-88+i*30,38+i*8,7,MUC);line(96-6,-64,190,-120,THEP2,8);done();vignette(.35)}
  else{const u=s.t-b,L=s.d-b,kc=inOut((s.t-s.at('The crew')+.35)/1.1),w=bump(u,L*.62,L*.7,L*.74,L*.86),x0=1470,y0=400;bg('#26364f','#172338','#0d1524');
    camera(lerp(lerp(560,700,u/L),1010,kc),lerp(790,540,kc),lerp(1.75,1.05+.04*u/L,kc),lerp(-.03,0,kc));
    // vách khoang tròn, bảng điều khiển, cửa sổ tròn
    for(let i=0;i<7;i++)ring(1100,470,520+i*150,i%2?'#1d2c45':'#2c3f5e',74);for(let i=0;i<14;i++){const an=i/14*TAU;line(1100+cos(an)*500,470+sin(an)*500,1100+cos(an)*1500,470+sin(an)*1500,'#131f33',12)}
    box(120,70,560,250,'#31486a',30);box(120,70,560,230,'#3d587f',30);for(let r=0;r<3;r++)for(let i=0;i<8;i++)box(150+i*64,100+r*60,46,36,(i*3+r*5)%7===0?(frac(T*1.2+i*.3)<.5?CT:'#8a4a2a'):(i+r)%4===0?'#6fe0c0':'#22344f',8);
    save();fade(.18+.35*w);poly([[x0-150,y0-160],[x0-150,y0+170],[-200,1300],[-200,560]],hgrad(x0-150,-100,'#cfeaff','#cfeaff00'));done();
    dot(x0,y0,276,'#6b7f98');dot(x0,y0,250,'#3a4c66');for(let i=0;i<14;i++){const an=i/14*TAU;dot(x0+cos(an)*262,y0+sin(an)*262,10,THEP3)}
    clip(()=>g.arc(x0,y0,216,0,TAU),()=>{g.fillStyle=vgrad(y0-216,y0+216,'#0d2450','#1f5b96');g.fillRect(x0-220,y0-220,440,440);for(let i=0;i<30;i++)dot(x0-216+432*rand(i),y0-216+300*rand(i+9),2+2*rand(i),'#fff');vanh({b:'ngay',x:x0,y:y0+90,R:900,spin:T*.02,seed:3});
      const q=(u-L*.62)/(L*.2);if(q>0&&q<1.2){const mx=lerp(x0+320,x0-320,q),my=lerp(y0-150,y0+40,q);nho(mx,my,PI-.28,420,'#fff3c8',9);glow(mx,my,70,'#ffd98a',.9);dot(mx,my,9,'#fff8e0')}});
    ring(x0,y0,216,MUC,14);save();fade(.3);ring(x0,y0,180,'#ffffff',12,-2.6,-1.9);done();
    const lk=kc<.5?[.5*sin(u*2.2),.5]:w>.05?[lerp(1,.2,clamp((u-L*.62)/(L*.3))),-.5]:[.95,-.45];phi(0,330,770,1.12,{look:lk,sang:.35+.6*w});phi(1,1010,850,1.42,{look:[lk[0]*.9,-.8],sang:.35+.6*w});phi(2,660,800,1.24,{look:lk,sang:.35+.6*w,mood:.9});
    for(let i=0;i<3;i++){at([330,660,1010][i],[1010,1050,1120][i]);line(-130,-120,120,120,'#22344f',26);line(130,-120,-120,120,'#22344f',26);box(-32,-30,64,60,CT,10);done()}
    // cây bút chì trôi lơ lửng ở tiền cảnh
    at(1560+20*sin(T*.7),880+24*sin(T*1.1),T*.5,1.5);box(-60,-8,110,16,VG,4);poly([[50,-8],[78,0],[50,8]],KEM);box(-74,-8,18,16,'#ff8a7a',4);done();done();dim(.12*(.5+.5*sin(T*3.2)),'#7a1420');vignette(.5)}}
});
// chảo ra đa: gốc ở chân bệ, miệng chảo hướng theo góc an
function chao(an){box(-120,-60,240,80,'#3f3352',10);poly([[-70,-60],[70,-60],[34,-270],[-34,-270]],'#6a5c86');poly([[14,-60],[70,-60],[34,-270],[8,-270]],'#4a3f66');dot(0,-290,46,'#3f3352');at(0,-300,an);
  poly([[60,-14],[250,-4],[250,4],[60,14]],'#d9cfe6');for(const d of[-1,1])line(96,d*200,250,0,'#b9acd0',9);path('M100-236C-40-150-40 150 100 236C70 120 70-120 100-236Z','#f3ecf7');path('M100-236C-40-150-40 150 100 236C40 130-4 60-4 0Z','#b2a3c9');oval(96,0,24,234,'#d5cae4');oval(100,0,17,212,'#8d7bab');box(238,-20,44,40,CT,10);dot(282,0,11,VG);done()}
function speedy(x,y,n){for(let i=0;i<n;i++)box(x-60-110*rand(i+floor(T*12)),y+i*22-20,60+110*rand(i+floor(T*12)),7,'#fffaf0',3)}

// ==== src/45-do.js
// ===== ĐỒ NGHỀ NỬA SAU: găng tay, ghế lái, tầng tên lửa, vệ tinh các loại, bóng người =====
// găng tay to: k='dam' nắm đấm (đốt tay ở trên), 'xoe' xòe đủ ngón, tay áo kéo xuống dưới. dir=-1 lật
function gang(x,y,s,rot=0,o={}){const {k='xoe',dir=1,cup=[]}=o;at(x,y,rot,s*dir,s);
  path('M-92 150L-120 760H120L92 150Z',XA);path('M20 150L30 760H120L92 150Z',XA2);box(-116,120,232,74,CT,24);box(30,120,86,74,CT2,24);box(-116,146,232,14,KEM,6);
  if(k==='dam'){path('M-104 130C-128 60-122-40-96-70H92C118-40 122 60 100 130Z',KEM);path('M30 130C50 40 60-30 40-70H92C118-40 122 60 100 130Z','#ffdcae');for(let i=0;i<4;i++){box(-104+i*52,-104+(i===1||i===2?-10:0),50,120,i===3?'#ffdcae':KEM,24);box(-96+i*52,-96+(i===1||i===2?-10:0),18,30,'#ffffff',9);curve(-100+i*52,16,-80+i*52,26,-58+i*52,16,'#dba873',5)}path('M-118 20C-150 30-140 100-70 92C-20 86 20 70 26 44C30 20-10 20-40 34Z',KEM);curve(-60,92,0,84,24,54,'#dba873',6)}
  else{const N=[[-84,-60,-.34,150],[-36,-86,-.11,182],[16,-90,.09,190],[66,-70,.3,164]];N.forEach(([a,b,r,L],i)=>{at(a,b,r);const h=cup[i]?L*.42:L;box(-26,-h,52,h+60,i>1?'#ffe6c2':KEM,26);box(-18,-h+10,14,30,'#ffffff',7);if(cup[i])curve(-22,-4,0,8,22,-4,'#dba873',6);done()});at(104,40,.95);const h=cup[4]?64:128;box(-28,-h,56,h+50,'#ffdcae',28);done();path('M-112-50C-124 40-112 100-92 134H92C122 96 122 10 98-56Q0-96-112-50Z',KEM);path('M50-66Q80-64 98-56C122 10 122 96 92 134H30C80 80 84 0 50-66Z','#ffdcae');curve(-70,40,-10,70,60,30,'#dba873',6)}
  done()}
// ghế lái: q = góc quay, 0 nhìn từ trước (trống), PI nhìn từ sau. gốc ở chân ghế
function ghe(x,y,s,q=0,o={}){const {c='#e0603a',bui=1,dai=1}=o,k=cos(q),n=sin(q),a=abs(k),w=150*a+70*abs(n),F=k>0;at(x,y,0,s);
  box(-70,-14,140,20,MUC,10);box(-16,-110,32,104,THEP2,8);box(-16,-110,12,104,THEP,6);
  const pan=()=>{box(-w*.56+n*46,-150,w*1.12,56,dark(c,.12),22);box(-w*.56+n*46,-150,w*1.12,24,lite(c,.14),14)},lung=()=>{box(-w/2-n*34,-392,w,262,F?c:dark(c,.2),34);box(-w*.3-n*36,-462,w*.6,82,F?lite(c,.1):dark(c,.28),24);
    if(F){box(-w*.36-n*34,-372,w*.72,214,lite(c,.16),24);for(let i=1;i<4;i++)line(-w*.32-n*34,-372+i*52,w*.32-n*34,-372+i*52,dark(c,.12),6);if(dai){save();fade(a);curve(-w*.4,-380,-w*.1+14*sin(T*1.7),-270,w*.5+20*sin(T*1.3),-210,'#2a2f45',14);box(w*.5+20*sin(T*1.3)-14,-226,34,30,THEP,6);done()}}
    else{box(-w*.34-n*34,-366,w*.68,150,dark(c,.36),20);for(let i=0;i<3;i++)box(-w*.24-n*34,-346+i*38,w*.48,14,dark(c,.5),7)}};
  F?(lung(),pan()):(pan(),lung());for(const d of[-1,1])box(d*w*.56-13+n*20,-214,26,70,dark(c,.4),10);
  if(bui){save();fade(.5*bui);for(let i=0;i<9;i++)oval((rand(i)-.5)*w*.9-n*20,-150+4*rand(i+3),18,5,'#d8cbb0');oval(-n*36,-460,w*.26,9,'#e8dcc4');done()}done()}
// tầng tên lửa đã dùng: dài 640, dọc theo x, loa phụt bên trái. ngu = có mặt ngủ
function tang(x,y,s,rot=0,o={}){const {ngu=0,c='#e8e2d2',c2='#a59c90',v=CT,shut=1,look=[0,0]}=o;at(x,y,rot,s);
  path('M-320-50L-420-96V96L-320 50Z','#5e6b7a');path('M-320 6L-420 14V96L-320 50Z','#424d5c');oval(-420,0,26,96,'#2c3543');oval(-420,0,15,70,'#1a212d');
  box(-330,-100,640,200,c,26);box(-330,30,640,70,c2,22);box(-330,20,640,26,mix(c,c2,.5));box(-330,-100,640,40,lite(c,.5),20);path('M296-100Q352-60 352 0T296 100Z',lite(c,.2));path('M340 20Q340 70 296 100H270V20Z',c2);
  box(-250,-100,44,200,v);box(-250,30,44,70,dark(v,.3));box(230,-100,22,200,'#4c5a6c');for(let i=0;i<7;i++)dot(-170+i*62,-78,5,'#8a8278');for(let i=0;i<10;i++)oval(-290+rand(i+2)*560,-60+120*rand(i+9),9+16*rand(i),5+6*rand(i+3),'#8b7e72',.4);line(-190,86,200,86,'#6d655c',6);
  if(ngu){for(const d of[-1,1])if(shut<1)eye(40+d*46,-14,28,{look,shut,iris:MUC});else curve(40+d*46-28,-14,40+d*46,10,40+d*46+28,-14,MUC,8);mouth(40,30,30,{smile:.15,open:shut<1?.4:.12+.12*sin(T*2),c:MUC});if(shut>=1)for(let i=0;i<3;i++){const u=frac(T*.3+i/3);mo(sin(u*PI)*.9,()=>ring(110+140*u,-110-150*u+10*sin(u*8),10+26*u,'#dff4ff',6))}}done()}
// vệ tinh đủ loại, song = còn sống (đèn sáng, màu tươi)
function vt(i,x,y,s,rot=0,o={}){const {song=1}=o,k=max(0,floor(i))%6,C=c=>song?c:mix(c,'#5d6b7a',.62);if(k===0)return iri(x,y,s*.62,rot,{mat:0,den:song});if(k===1)return kos(x,y,s*.62,rot,{mat:0,chet:song?0:1,can:.35});at(x,y,rot,s);
  if(k===2){for(const d of[-1,1]){line(0,0,d*90,0,C(THEP2),8);pin(d*160,0,150,64,0,{c:C('#2c6fd2'),c2:C('#1c479c'),n:3})}box(-46,-56,92,112,C('#f1ede2'),10);box(10,-56,36,112,C('#b9b3a4'),8);oval(0,-74,44,16,C('#dfe9ee'));line(0,-74,0,-104,C(THEP),5);dot(0,-106,7,song?'#8ff2ff':'#56616e')}
  else if(k===3){box(-60,-26,120,52,C('#f6c64a'),8);box(-60,4,120,22,C('#cf8f1f'),6);pin(0,-120,96,150,0,{c:C('#3a62c4'),c2:C('#22397f'),n:5});box(-6,-46,12,24,C(THEP2));dot(-36,-6,8,song?'#7dff9a':'#4a5560')}
  else if(k===4){poly([[-54,-60],[54,-60],[72,40],[-72,40]],C('#e9edf0'));poly([[10,-60],[54,-60],[72,40],[16,40]],C('#aebac6'));for(const d of[-1,1])pin(d*130,-10,110,52,d*.5,{c:C('#2f86a8'),c2:C('#1b566f'),n:3});path('M-44 40Q0 96 44 40Z',C('#d6cfe0'));dot(0,-30,11,song?CT:'#4a5560')}
  else{box(-90,-20,180,40,C('#d2d9e0'),20);box(-90,2,180,18,C('#8e9aa8'),9);for(let j=0;j<4;j++)box(-70+j*38,-58,26,40,C('#2c6fd2'),3);line(60,20,96,70,C(THEP2),6);line(-60,20,-96,70,C(THEP2),6);dot(78,0,8,song?'#ff6a5a':'#4a5560')}done()}
// bóng người đứng, chỉ là hình khối một màu; tay=1 giơ tay phải
function bong(x,y,s,c,o={}){const {tay=0,ngoi=0,q=0}=o;at(x,y,0,s);if(!ngoi)path('M-40-150L-34 0H-6L0-90L6 0H34L40-150Z',c);path('M-58-120C-66-220-40-256 0-256C40-256 66-220 58-120Q0-104-58-120Z',c);box(-13,-280,26,40,c);oval(0,-308,38,44,c);if(tay>0){line(44,-226,lerp(66,60,tay),lerp(-130,-300,tay),c,26);line(lerp(66,60,tay),lerp(-130,-300,tay),lerp(70,72+q,tay),lerp(-60,-390,tay),c,22);dot(lerp(70,72+q,tay),lerp(-60,-396,tay),17,c)}else line(46,-226,64,-120,c,24);line(-46,-226,-62,-120,c,24);done()}
// tờ biên bản nhìn thẳng, gốc giữa tờ, khổ 900×1100
function toKhai(x,y,s,rot,o={}){const {ve}=o;at(x,y,rot,s);box(-456,-556,936,1136,'#0b1c3044',26);box(-480,-580,960,1150,'#a8642f',26);box(-446,-530,892,1060,KEM,8);poly([[446,530],[446,440],[356,530]],'#e3cfa8');box(-140,-616,280,72,THEP2,18);box(-140,-616,280,34,THEP,16);for(let i=0;i<12;i++)box(-420+i*70,-500,62,40,i%2?'#ffe0b0':CT,5);ve&&ve();done()}
const nhanh=(x,y,s,c='#ffffff')=>{at(x,y,0,s);path('M0-60C10-10 60 0 60 0C10 10 0 60 0 60C-10 10-60 0-60 0C-10-10 0-60 0-60Z',c);done()};

// ==== src/50-lat.js
// ===== CHƯƠNG 5: TÌM NGƯỜI LÁI, RỒI LẬT =====
KZ.enter({'mo-cua':{type:'wipe',dir:'left',len:.5},'xe-con-song':{type:'iris',len:.55,x:960,y:420},'chuong-bao':{type:'push',dir:'up',len:.5},'hang-152':{type:'wipe',dir:'down',len:.55},'hai-ban-do':{type:'iris',len:.6,x:1500,y:560},'cuon-luat':{type:'push',dir:'down',len:.55},'o-trong':{type:'zoom',len:.6,x:960,y:600},'tua-lai':{type:'cut'},'ngay-bo-lai':{type:'flash',len:.5,c:'#ffe9b8'},'thoi-quen':{type:'push',dir:'down',len:.8}});
// lòng Cosmos: ống tròn nhìn dọc, có sườn thép, dây rợ, bụi; (cx,cy) = tâm nhìn
function long(cx,cy,o={}){const {c=['#3b4a4c','#26343b','#141d26'],n=6}=o;bg(c[1]);dot(cx,cy,1700,rgrad(cx,cy,160,1500,c[0],c[1],c[2]));for(let i=n;i>=1;i--){const r=230*pow(1.42,i);ring(cx,cy,r,i%2?'#4d5b57':'#5d6a60',20+i*7);ring(cx,cy,r-10-i*3,'#1a242c',7)}
  for(let i=0;i<12;i++){const a=i/12*TAU+.13;line(cx+cos(a)*250,cy+sin(a)*250,cx+cos(a)*1500,cy+sin(a)*1500,'#1d2930',12);for(let j=0;j<3;j++)dot(cx+cos(a+.05)*(380+j*230),cy+sin(a+.05)*(380+j*230),7+j*2,'#7d8878')}}
const buiBay=(n,o={})=>motes(n,{c:['#ffe9c0','#d9cbb0'],r:7,a:.6,dx:.006,dy:-.008,...o});
KZ.film({
'mo-cua'(s){const a=s.at('Who was driving')-.12,b=s.at('opens the door')-.1,k0=s.at('knocks')-.06;
  if(s.t<a){const u=s.t/a;troi('hoang',{c:['#f29a6a','#a8507c','#3a2f72'],dx:T*12});sun(300,690,110,{halo:3.4});vanh({b:'hoang',y:840,spin:T*.02,seed:41});kos(lerp(620,680,u),lerp(400,430,u),lerp(1.05,1.25,inOut(u)),-.18+.03*sin(T),{ngay:1,can:.6});
    for(let i=0;i<4;i++)mv(i+1,frac(rand(i+6)+T*.02)*2200-120,120+rand(i)*300,.4,T*.5+i);
    // qua vai: thanh tra giơ tờ khai có ô trống còn nhấp nháy
    const pu=.5+.5*sin(T*7);at(1640,1010,.03*sin(T),2.35);mu(0,0,1,{sau:1,lh:[-150,-170],rh:[80,20],holdL:()=>{toKhai(-40,40,.24,-.16,{ve(){for(let i=0;i<3;i++){box(-400,-390+i*190,110,110,'#e6d3ac',12);path(`M-380 ${-335+i*190}l30 38l58-76`,CT2,18);box(-240,-360+i*190,560-i*90,40,'#cdb88f',12)}box(-410,240,820,220,mix('#ffe0b0','#ff9d4a',pu),20);box(120,280,250,140,'#ffffff',10);box(-360,320,400,60,MUC,14)}})}});done();vignette(.25)}
  else if(s.t<b){const u=(s.t-a)/(b-a),kn=[0,.28,.56].map(d=>s.t-k0-d),va=kn.reduce((m,e)=>e>0&&e<.2?max(m,1-e/.2):m,0),[sx,sy]=shake(9*va);bg('#37555f');at(sx,sy,0);
    // vỏ Cosmos choán khung: hai dải pin, đai vỏ bụi, nắp tròn
    for(let i=0;i<9;i++){box(-40+i*225,-30,212,250,i%2?'#26507c':'#2f6092',4);box(-40+i*225,-30,60,250,'#4a80ab',4);box(-40+i*225,900,212,220,i%2?'#26507c':'#2f6092',4)}box(-60,214,2040,690,'#b9b5a6');box(-60,214,2040,34,'#a7623a');box(-60,868,2040,36,'#a7623a');box(-60,250,2040,60,'#d3cfc0');for(let i=0;i<20;i++){dot(20+i*104,282,11,'#7f7c70');dot(20+i*104,838,11,'#7f7c70')}
    for(let i=0;i<34;i++)mo(.4,()=>oval(rand(i)*1920,330+480*rand(i+5),30+60*rand(i+2),8+10*rand(i+8),i%3?'#8d8878':'#dedacb',rand(i)*3));line(180,380,330,470,'#847f70',8);line(330,470,290,590,'#847f70',8);
    dot(866,574,268,'#6d6a60');dot(860,560,262,'#8d9aa2');dot(860,560,232,'#c6ced0');save();fade(.4);dot(900,610,210,'#98a4aa');done();for(let i=0;i<12;i++){const q=i/12*TAU;dot(860+cos(q)*247,560+sin(q)*247,11,'#5f6b72')}
    at(860,560,.12*sin(T*1.3)*.3);ring(0,0,104,'#7a4a33',34);ring(0,0,104,'#c86a2c',20);for(let i=0;i<4;i++){const q=i*PI/2+.4;line(0,0,cos(q)*100,sin(q)*100,'#c86a2c',20)}dot(0,0,34,'#7a4a33');done();
    // lau lớp bụi mười mấy năm trên nắp trước khi gõ
    const lw=clamp((s.t-a)/(k0-a-.55)),ql=-1.2+lw*8.2;for(let i=0;i<70;i++){const th=(rand(i+3)*TAU),R=235*sqrt(rand(i+9)),k=clamp((ql+1.0-th)/.5);if(k<1)mo(.92*(1-k),()=>oval(860+cos(th)*R+60*k,560+sin(th)*R+90*k*k,52+34*rand(i),30+22*rand(i+4),i%3?'#a39c86':'#c4bda6',rand(i)*3))}
    for(let i=0;i<16;i++){const q=frac(rand(i)+s.t*.55),n=clamp(lw*8)*(1-clamp((s.t-k0)/.4));mo(n*(1-q)*.9,()=>dot(860+(rand(i+2)-.5)*620+120*q,620+300*q*rand(i+5),8+12*rand(i+7),'#dcd5c0'))}
    if(s.t<k0-.35){const o=clamp((k0-.35-s.t)/.25),v=clamp((s.t-a)/.3);gang(lerp(2100,900+150*cos(ql)+170,min(v,o)),640+130*sin(ql),1.7,-.75+.18*sin(ql),{dir:-1})}
    const gx=lerp(2300,1230,outCubic((s.t-k0+.38)/.34)),dg=kn.reduce((m,e)=>m+bump(e,-.09,0,.03,.14),0);gang(gx-80*dg,640-10*dg,1.75,-.95,{k:'dam',dir:-1});
    for(const e of kn)if(e>0){shock(1080,540,e,{r:260,w:18,dur:.45,c:'#fff6dc'});for(let i=0;i<8;i++){const q=e*1.2;if(q<1)mo(1-q,()=>dot(1080+(rand(i)-.5)*380,560+260*q*q+rand(i+4)*120,7+9*rand(i),'#e5dcc4'))}}done();vignette(.3)}
  else{const u=(s.t-b)/(s.d-b),e=outCubic(u*1.5),cx=1120,cy=430;long(cx,cy);
    // cửa tròn mở: khe sáng nở ra, đầu thanh tra ló vào
    glow(cx,cy,900*e+1,'#ffd9a0',.55*e);dot(cx,cy,252,'#0f171e');clip(()=>g.arc(cx,cy,236,0,TAU),()=>{g.fillStyle=vgrad(cy-240,cy+240,'#ffb67c','#e0708a','#6a4a9a');g.fillRect(cx-250,cy-250,500,500);sun(cx-110,cy+70,44,{halo:3});stars({n:26,a:.8});at(0,lerp(300,0,outBack((u-.28)/.5)));mu(cx+18,cy+270,1.35,{look:[-.6+.5*sin(T*2.6),.5],mood:.4,smile:.2,open:.15});done()});
    at(cx-236,cy,0,max(.05,1-e*1.02),1);dot(236,0,236,'#7f8b92');dot(236,0,200,'#5e6a72');ring(236,0,96,'#c86a2c',24);done();ring(cx,cy,246,'#8d9aa2',26);
    save();fade(.55*e);poly([[cx-200,cy+130],[cx+190,cy+140],[760,1200],[-300,1200]],lgrad(cx,cy,300,1100,'#ffe2b0cc','#ffe2b000'));done();
    // tiền cảnh: lưng ghế lái tối đen
    at(420,1230,0,2.1);ghe(0,0,1,PI,{c:'#2d3a42',bui:.6});done();for(let i=0;i<4;i++)curve(1500+i*70,-20,1420+i*90,260+30*sin(T+i),1640+i*60,420+20*sin(T*1.2+i),i%2?'#8a4a2a':'#46584f',13);buiBay(60);vignette(.45)}},
'ghe-trong'(s){const a=s.at('nobody had controlled')-.1,b=s.at('It had no engine')-.1,w=s.at('even a perfect')-.1;
  if(s.t<a){const u=s.t/a,q=lerp(PI,TAU,inOut((s.t-.15)/1.5));long(1240,300);camera(lerp(960,1010,u),lerp(540,560,u),lerp(1,1.1,u));save();fade(.8);poly([[1380,-60],[1760,-60],[1260,1010],[560,1010]],lgrad(1560,-40,900,1000,'#ffe6b8dd','#ffe6b822'));done();oval(930,985,520,74,'#ffe0a855');softShadow(930,990,300,40,.5);
    ghe(930,1000,1.95,q,{bui:1});box(-200,1000,2300,200,'#1b252c');for(let i=0;i<22;i++)box(-180+i*100,1000,70,10,'#35434a',4);
    at(1560,1060,0,1);mu(120,-40,1.35,{dir:-1,look:[.8,-.2],mood:.9,smile:-.5,open:.5*bump(s.t,.4,.6,1.2,1.5),lh:[-60,-20],rh:[120,-110],hold:()=>{box(-16,-15,60,28,THEP2,8);box(36,-24,26,46,CT,6)},chan:'dung'});done();
    // giấy cũ và mũ phi công không chủ trôi lơ lửng
    for(let i=0;i<4;i++){at(260+i*110+30*sin(T*.6+i),300+i*150+24*sin(T*.8+i*2),T*.25+i,1);box(-34,-44,68,88,'#cfc5ab',4);for(let j=0;j<4;j++)box(-24,-30+j*16,48-8*(j%2),5,'#8f8670');done()}done();buiBay(80);vignette(.5)}
  else if(s.t<b){const u=(s.t-a)/(b-a),lau=inOut((u-.25)/.6);bg('#46544f','#2a3a3c');for(let i=0;i<7;i++)box(-40+i*300,0,16,1100,'#22302f');camera(lerp(900,1010,u),540,lerp(1.12,1.04,u),-.02);
    // tờ lịch dừng ở năm chín lăm, bảng đồng hồ dưới lớp bụi
    box(150,120,560,640,'#1c282a',14);box(130,100,560,640,'#efe3c6',14);box(130,100,560,130,'#b8553a',14);box(130,200,560,30,'#b8553a');for(let i=0;i<7;i++){dot(190+i*73,112,14,'#2a3a3c');ring(190+i*73,96,18,THEP,7,PI,TAU)}text(410,165,'1995',96,{c:'#fff1d6',w:900});for(let r=0;r<5;r++)for(let c=0;c<7;c++){const id=r*7+c;box(166+c*72,266+r*88,56,66,id<18?'#d9c8a0':'#e6d8b6',6);if(id<18)line(176+c*72,276+r*88,212+c*72,322+r*88,'#b8553a',6)}poly([[690,740],[690,650],[600,740]],'#cbbd9a');
    const M=[[960,300,150],[1330,270,120],[1640,330,140],[1120,620,130],[1470,640,160]];box(780,90,1040,760,'#5a6964',26);box(780,90,1040,40,'#74847d',20);M.forEach(([x,y,r],i)=>{dot(x,y,r,'#26343a');dot(x,y,r-16,'#e6dfcc');for(let j=0;j<9;j++){const q=PI*.8+j*PI*.175;line(x+cos(q)*(r-28),y+sin(q)*(r-28),x+cos(q)*(r-46),y+sin(q)*(r-46),MUC,6)}line(x,y,x+cos(PI*.8)*(r-44),y+sin(PI*.8)*(r-44),'#b8553a',9);dot(x,y,13,MUC)});for(let i=0;i<10;i++)dot(850+i*96,800,17,'#3b4648');
    // bụi phủ, găng tay lau một vệt
    const vx=t=>lerp(1040,1700,t),vy=t=>620-90*sin(t*PI*1.5);stamp('bui-day',760,70,1090,800,()=>{for(let i=0;i<260;i++){g.globalAlpha=.34;const X=rand(i)*1090,Y=rand(i+300)*800;oval(X,Y,60+80*rand(i+5),18+26*rand(i+8),i%3?'#a59c86':'#8c846f',rand(i))}});
    if(lau>0){const pts=[];for(let i=0;i<=20;i++)pts.push([vx(lau*i/20),vy(lau*i/20)]);clip(()=>{for(const[p,q]of pts){g.moveTo(p+105,q);g.arc(p,q,105,0,TAU)}},()=>{box(780,90,1040,760,'#7a8a82');M.forEach(([x,y,r])=>{dot(x,y,r,'#1f2c33');dot(x,y,r-16,'#fff8e4');for(let j=0;j<9;j++){const q=PI*.8+j*PI*.175;line(x+cos(q)*(r-28),y+sin(q)*(r-28),x+cos(q)*(r-46),y+sin(q)*(r-46),MUC,7)}line(x,y,x+cos(PI*.8)*(r-44),y+sin(PI*.8)*(r-44),CT2,10);dot(x,y,14,MUC)})})}
    for(let i=0;i<16;i++){const q=frac(T*.5+rand(i));mo((1-q)*lau,()=>dot(vx(lau)+(rand(i+2)-.3)*200,vy(lau)+60+300*q,8+14*rand(i),'#c9bfa6'))}gang(vx(lau)+70,vy(lau)+130+(1-smooth(u*4))*500,1.5,-.35);
    at(790+30*sin(T*.5),930+16*sin(T*.9),T*.3);box(-50,-46,92,92,'#d8d3c4',12);ring(52,0,28,'#d8d3c4',13,-PI/2,PI/2);oval(-4,-46,46,10,'#5b4636');done();done();vignette(.4)}
  else{const u=s.t-b,L=s.d-b,al=s.on('even a perfect',.25,.1),x=clamp((s.t-w)/(s.d-w)),nho1=frac(T*1.8)<.5?1:0,bat=s.t-lerp(w,s.d,.42),D=al*nho1;bg('#27343a');
    // nhìn từ sau vô lăng qua cửa kính trước: Iridium lớn dần
    const K=[430,110,1060,520];g.save();g.beginPath();g.roundRect(...K,120);g.clip();troi('dem',{c:['#3a7fa8','#1e4c7c','#12294f'],dx:T*60});vanh({b:'tuyet',y:520,spin:T*.06,seed:8,R:2000});const z=lerp(.09,1.02,pow(clamp(u/L),3));at(lerp(1040,960,u/L),lerp(270,400,pow(clamp(u/L),2)),-.1+.05*sin(T*4),z);iri(0,0,1,0,{look:[0,.4],mood:x,smile:.4-x,open:.6*x,shut:0});done();lao(.2,{n:16,a:.3});g.restore();
    save();g.strokeStyle='#5d6d70';g.lineWidth=54;g.beginPath();g.roundRect(...K,120);g.stroke();g.strokeStyle='#7d8f90';g.lineWidth=16;g.beginPath();g.roundRect(K[0]-18,K[1]-18,K[2]+36,K[3]+36,136);g.stroke();done();for(let i=0;i<18;i++){const q=i/18*TAU;dot(960+cos(q)*590,370+sin(q)*315,10,'#93a3a0')}
    poly([[-20,760],[1940,760],[1940,1100],[-20,1100]],'#3e4d50');poly([[120,760],[1800,760],[1700,690],[220,690]],'#586a6b');for(let i=0;i<9;i++){const X=300+i*62+(i>4?560:0);dot(X,800,22,'#1f2a30');dot(X,797,16,i%3===1&&al?mix('#5b2b26','#ff5a3c',nho1):'#4c5a5b')}
    // đèn báo nhấp nháy, chẳng nối vào đâu
    at(960,56);if(D)glow(0,30,620,'#ff4b3a',.55);path('M-70 40C-70-40 70-40 70 40Z',al?mix('#7a2a24','#ff5a3c',nho1):'#5a3a38');box(-92,36,184,26,MUC,8);done();if(D)dim(.16,'#ff3a2a');
    // vô lăng: xoay cỡ nào cũng vậy, rồi rời ra
    const ro=bat>0?0:.9*sin(u*3.4),f=max(0,bat),lx=960+f*60,ly=lerp(860,640,outCubic(f*1.6));if(f>0){box(944,800,32,150,THEP2,8);for(let i=0;i<3;i++)curve(950+i*10,800,920+i*40,760+10*sin(T*3+i),940+i*30,730+16*sin(T*4+i),[CT2,VG,'#4fb8a8'][i],8)}else box(930,820,60,280,'#2a363b',10);
    const gr=[lx-250*cos(ro),ly-250*sin(ro)],gl=[lx+250*cos(ro),ly+250*sin(ro)];gang(gr[0]-8,gr[1]+70,1.0,.25+ro*.5,{k:'dam'});gang(gl[0]+8,gl[1]+70,1.0,-.25+ro*.5,{k:'dam',dir:-1});at(lx,ly,ro+f*.3);ring(0,0,250,'#1a242a',54);ring(0,0,250,'#c86a2c',34);line(-236,0,236,0,'#8a4a2a',38);line(0,0,0,236,'#8a4a2a',38);dot(0,0,70,'#1a242a');dot(0,0,50,'#e9dcc0');done();
    for(const[q,d]of[[gr,1],[gl,-1]]){at(q[0],q[1],ro);for(let i=0;i<4;i++)box(-30,-52+i*27,62,25,i%2?KEM:'#ffe6c2',12);done()}buiBay(40);vignette(.42)}},
'xe-con-song'(s){const a=s.at('It had thrusters')-.12,b=s.at('It could have')-.12;
  if(s.t<a){const u=s.t/a,aw=s.on('It was awake',.35);bg('#5b2f5e','#3a2350','#1f1738');stars({n:70,a:.6});for(let i=0;i<4;i++)glow(200+i*560,900,420,'#d8506a',.25);
    // đèn hỏi cung rọi từ trên, bàn thẩm vấn giữa trời
    const la=.06*sin(T*1.8);at(960,-30,la);line(0,0,0,150,MUC,12);poly([[-80,250],[80,250],[620,1250],[-620,1250]],vgrad(250,1200,'#fff0b0dd','#fff0b011'));path('M-150 250C-140 170-70 140 0 140C70 140 140 170 150 250Z',CT2);path('M-150 250C-140 170-70 140 0 140C-50 160-90 200-92 250Z',CT);oval(0,250,150,24,'#fff8d8');done();
    iri(960+6*sin(T*22)*(1-aw),690+8*sin(T*2),lerp(2.0,2.25,u),.02*sin(T*2),{look:aw?[0,-.3]:[.7*sin(s.t*4),-.7],mood:1,smile:aw?-.1:-.6,open:aw?.25:.5*bump(s.t,.4,.6,1,1.2),shut:aw?0:undefined,sweat:1,tay:1,lh:[-120,-30-90*aw],rh:[120,-30-90*aw]});
    mu(250,1150,2.0,{sau:1,rh:[110,-130],hold:()=>but(0,-10,1,.6),lh:[-90,-10]});box(-40,1010,2000,90,'#2a1838');vignette(.4)}
  else{const g1=s.t<b,u=s.t-b,L=s.d-b,m=g1?0:inOut(u/.95);troi('ngoc',{c:['#ffb37a','#e2688a','#6d4a9c'],n:70,dx:T*70});sun(1500,250,90,{halo:3.4});vanh({b:'hoang',y:850,spin:-T*.05,seed:52});lao(0,{n:16,a:.25,c:'#fff0d0'});
    const Y=lerp(560,200,m),ph=g1?s.on('It had thrusters',.25,0):bump(u,-.2,0,.7,1.1);
    if(!g1){save();fade(m*.75);at(930,625,PI/2,1.05);save();fade(.4);iri(0,0,1,0,{mat:0,den:0});done();done();done();
      // Cosmos đi thẳng qua chỗ trống
      const q=clamp((u-.55)/(L-.7)),X=lerp(2350,-420,q);nho(X,650,PI,700,'#ffe0b0',60);kos(X,650,1.05,-PI/2,{ngay:1,can:.5})}
    at(930+(g1?5*sin(T*50)*ph:0),Y,PI/2+.05*sin(T*2),lerp(1.35,1.08,m));if(ph>0)for(const d of[-1,1]){at(d>0?70:70,d*90,PI/2+0,1,1.5*ph);flame(0,0,.8,{c:['#4fb8ff','#a5e6ff','#ffffff'],seed:d});done()}iri(0,0,1,0,{look:g1?[.3,.5]:[.8,0],smile:g1?.5:.9,open:g1?.2:.5,mood:0,phut:g1?ph:0});done();
    vignette(.2)}},
'chuong-bao'(s){const a=s.at('Warnings used')-.12,b=s.at('at some point')-.1;
  if(s.t<a){const u=s.t/a;bg('#bfe8e2','#8fcfd2');for(let i=0;i<8;i++)box(-30+i*260,0,14,700,'#a5dcd8');box(-60,690,2100,500,'#d49a5e');box(-60,690,2100,26,'#f0bd80');
    // cửa sổ có Iridium đợi, chiếc điện thoại không kêu ở tiền cảnh
    box(1060,70,700,500,'#ffffff',18);g.save();g.beginPath();g.rect(1090,100,640,440);g.clip();troi('dem',{c:['#33639a','#25447e','#1a2a5a'],n:60});vanh({b:'ngay',x:1400,y:440,R:1100,spin:T*.02,seed:4});iri(1400+20*sin(T),290+10*sin(T*2),.75,.05*sin(T),{look:[-.9,.5],smile:.2,tay:1,lh:[-140,20],rh:[150,-120+30*sin(T*7)]});g.restore();line(1410,100,1410,540,'#ffffff',16);
    at(lerp(560,600,u),lerp(700,720,u),0,lerp(2.1,2.4,u));softShadow(0,40,220,26,.35);path('M-150 40C-150-30-100-80-60-90H60C100-80 150-30 150 40Z',CT2);path('M-150 40C-150-30-100-80-60-90H0C-60-60-100 0-100 40Z',CT);dot(0,-14,54,KEM);dot(0,-14,20,THEP2);for(let i=0;i<9;i++){const q=i/9*TAU-1;dot(cos(q)*38,-14+sin(q)*38,8,MUC)}path('M-170-92C-170-150-90-150-84-112H84C90-150 170-150 170-92C170-70 100-70 92-92H-92C-100-70-170-70-170-92Z',MUC);path('M-160-104C-150-134-104-134-94-114','#4c6488',8);done();
    const c=clamp(u*2);save();fade(c);for(let i=0;i<4;i++)line(-20,20+0*i,130+i*40,0,'#ffffff66',4);for(let i=0;i<8;i++)line(0,0,170*cos(i*.2),170*sin(i*.2),'#ffffff55',3);done();vignette(.12)}
  else{const u=s.t-a,day=max(0,u*1.6),m=s.at('There were so many')-a,muc=clamp((u-.4)/(b-a-.2)),yen=s.t>b?inOut((s.t-b)/.6):0,rung=yen?0:1;bg(mix('#274a5e','#16222f',yen),mix('#1b3447','#101925',yen));
    // phòng ra đa: màn hình lớn, ba bàn máy, giấy cảnh báo tuôn ra ngập dần
    camera(lerp(960,1340,yen),lerp(540,345,yen),lerp(1,1.75,yen));box(260,70,1000,480,'#0c1a26',20);box(284,94,952,432,'#123a44',12);for(let i=0;i<9;i++){line(284+i*119,94,284+i*119,526,'#1f5c62',3);line(284,94+i*54,1236,94+i*54,'#1f5c62',3)}
    if(!yen)for(let i=0;i<14;i++){const q=(T*.1+rand(i))%1,x=300+q*920,y=310+150*sin(q*6+i);dot(x,y,8,i%3?'#8fffe0':VG);if((i+floor(max(0,T*3)))%4===0)ring(x,y,26,'#ff6a4a',5)}else mo(1-yen*.75,()=>line(284,310,1236,310,'#8fffe0',5));
    // chuông to bên phải
    const an=rung*.42*sin(T*26);at(1480,170,0);box(-90,-70,180,34,THEP2,10);at(0,-40,an*.35);path('M-110 170C-90 120-90 10-60-20C-30-50 30-50 60-20C90 10 90 120 110 170Z','#e6a92c');path('M20-42C50-40 90 10 90 90L110 170H40C56 80 50 0 20-42Z','#b97a1a');path('M-70 110C-66 50-60 20-40 0','#ffe48a',10);box(-124,164,248,24,'#c98a20',12);done();at(0,-10,an);dot(0,196,26,'#8a5a16');done();if(rung)for(const d of[-1,1])for(let i=0;i<3;i++)ring(0,80,170+i*40+8*sin(T*20),alpha('#ffe48a',.8-.22*i),8,d>0?-.5:PI-.5,d>0?.5:PI+.5);
      if(yen>.4){for(let i=0;i<9;i++)mo((yen-.4)*1.4,()=>line(-90,-36,-90-70*cos(i*.18),-36+90*sin(i*.18),'#cfd8dc',2));dot(-96,30+6*sin(T),9,'#cfd8dc');line(-90,-36,-96,30+6*sin(T),'#cfd8dc',2)}done();
    const Y=lerp(900,650,muc);for(let i=0;i<3;i++){const x=330+i*400;bong(x,880,1.15,yen?'#0c141e':'#0f1f2c');if(yen<.5){box(x-120,560,240,150,'#0c1721',12);box(x-108,572,216,118,'#2f8f8a',8)}box(x-170,720,340,40,'#3a5a68',8);box(x-150,756,24,300,'#2a4350');box(x+126,756,24,300,'#2a4350')}
    for(let i=0;i<46;i++){const q=yen?1.2:u*(.55+.35*rand(i+3))-rand(i)*1.9;if(q<=0)continue;const f=frac(q),x=330+(i%3)*400+(rand(i+6)-.5)*900*f+30*sin(f*9+i),y=lerp(690,1000,f)-420*sin(f*PI)*(.5+rand(i+2)*.7);if(yen)continue;at(x,y,sin(f*8+i)*.9,1);box(-40,-50,80,100,'#fff4dc',5);path('M0-34L26 14H-26Z',CT2);box(-4,-20,8,20,'#fff4dc',2);dot(0,6,4,'#fff4dc');for(let j=0;j<2;j++)box(-26,24+j*12,52-10*j,6,'#cdb88f');done()}
    for(let r=0;r<4;r++)for(let i=0;i<17;i++){const x=-30+i*124+(r%2)*60,y=Y+r*92+40*sin(i*1.3+r*2)*(.4+muc);at(x,y,(rand(i+r*20)-.5)*.9);box(-70,-46,140,170,mix(r%2?'#fff4dc':'#f0dfbd','#3a4a5a',yen*.8),6);if(!yen||r<2)path('M0-26L30 26H-30Z',mix(CT2,'#3a3f52',yen*.8));done()}
    done();vignette(.3+.3*yen)}},
'hang-152'(s){const a=s.at('That week')-.12,b=s.at('On the last list')-.12;
  // một dòng trên danh sách: hai vệ tinh bé và số thứ tự
  const dong=(n,x,y,w,k=0)=>{box(x-w/2,y-46,w,86,k?'#ffd08a':n%2?'#fff6e0':'#f4e6c6',8);text(x-w/2+90,y-4,String(n),52,{c:k?CT2:MUC,w:900});vt(2+n%4,x-20,y-4,.3,.2);line(x+60,y-4,x+130,y-4,'#c9b48a',6);vt(2+(n*7)%4,x+210,y-4,.3,-.3);box(x+w/2-150,y-16,110,24,k?CT:'#d9c79c',8)};
  if(s.t<a){const u=s.t/a,q=inCubic(u)*.6+u*.4;bg('#6cc7ec','#bfe9f2','#fff0cf');sun(1600,180,80,{halo:3});clouds(5,{y0:110,y1:330});peaks(880,'#8fa9cf',{n:5,h:460,seed:3});peaks(1000,'#6f93b0',{n:4,h:420,seed:9,snow:'#f4fbff'});hills(960,'#5fae7c',{seed:3,amp:50});
    // cuộn giấy lăn từ đỉnh xuống, trải thành con dốc
    const P=t=>[lerp(330,1900,t),320+70*sin(t*PI*2.2)+lerp(0,560,t*t*.7+t*.3)],n=40,pts=[],bot=[];for(let i=0;i<=n;i++){const t=i/n*q;const p=P(t),w=lerp(70,200,t);pts.push(p);bot.unshift([p[0]-w*.55,p[1]+w])}poly([...pts,...bot],'#d9c492');poly([...pts,...bot.map(([x,y])=>[x,y-14])],'#fff4da');for(let i=1;i<34;i++){const t=i/34*q*1.0,p=P(t),w=lerp(70,200,t);line(p[0],p[1],p[0]-w*.55,p[1]+w-14,'#dcc89a',5);if(i%2)dot(p[0]-w*.28,p[1]+w*.45,6+6*t,i%4===1?CT:'#4b8fbf')}
    const E=P(q),R=lerp(150,60,q);at(E[0]-R*.3,E[1]+R*.35,q*22);dot(0,0,R+8,'#d9c492');dot(0,0,R,'#fff4da');for(let i=1;i<4;i++)ring(0,0,R*i/4.2,'#d9c492',5);line(0,0,R,0,'#d9c492',6);done();
    mu(250,300,.95,{chan:'dung',look:[.9,.4],lh:[-90,-150],rh:[120,-20],smile:.8,open:.4});poly([[-20,392],[330,392],[430,1100],[-20,1100]],'#7d98b8');poly([[-20,392],[330,392],[345,424],[-20,430]],'#ffffff');for(let i=0;i<5;i++)tree(1300+i*140,1080,.7+.2*rand(i),{kind:'pine',c:'#2f7f6a',seed:i});vignette(.12)}
  else if(s.t<b){const u=s.t-a,L=b-a,v=pow(clamp(u/L),1.25);bg('#7fd0ee','#d9f2ee');for(let i=0;i<6;i++)peaks(560+i*4,i%2?'#a9c4de':'#8fb0d0',{n:5,h:380,seed:4,dx:u*160});clouds(4,{y0:60,y1:240});
    // trượt dốc trên danh sách: các dòng vút về phía sau
    const sc=v*30;for(let i=34;i>=0;i--){const k=i-frac(sc),id=floor(sc)+i+1;if(k<-.6)continue;const Q=k=>{const p=1/(1+max(-.8,k)*.32);return[p,440+760*p*p-60*(1-p),1500*p]},[p,y,w]=Q(k),[p0,y0,w0]=Q(k-1),h=y0-y;if(y>1240)continue;const x=1120-120*p+160*sin((id)*.12)*(1-p);poly([[x-w/2,y],[x+w/2,y],[1120-120*p0+160*sin((id-1)*.12)*(1-p0)+w0/2,y0+2],[1120-120*p0+160*sin((id-1)*.12)*(1-p0)-w0/2,y0+2]],id%2?'#fff6e0':'#efdfba');if(p>.2){at(x,y+h*.5,0,p);vt(2+id%4,-60,0,.62,.2);vt(2+(id*7)%4,330,0,.62,-.3);line(80,0,190,0,'#c9b48a',10);box(520,-20,150,40,'#d9c79c',12);done();text(x-w*.38,y+h*.5,String(max(1,round(id*lerp(1,5.2,v)))),max(1,96*p),{c:MUC,w:900,qa:false})}}
    hills(1130,'#5fae7c',{amp:20,seed:4,dx:u*600});at(1180+90*sin(u*3),800+12*sin(u*17),.12*sin(u*3)-.12,1);poly([[-190,170],[190,150],[220,190],[-200,206]],CT2);mu(0,60,1.7,{chan:'ngoi',look:[-.6,.2],smile:.9,open:.6,lh:[-140,-130+20*sin(T*8)],rh:[140,-140-20*sin(T*8)]});done();for(let i=0;i<10;i++)box(frac(rand(i)-T*1.4)*2300-200,120+rand(i+4)*760,260,7,'#ffffff99',4);
    tag(400,210,'1,000',{p:s.on('about a thousand',.4),size:130,b:MUC,c:'#fff1d6'});vignette(.12)}
  else{const u=s.t-b,h=s.at('one hundred fifty-two')-b,z=inOut((u-h+1.1)/1.2);bg('#cfe3dc','#9fc4bb');for(let i=0;i<5;i++)mo(.5,()=>cloud(frac(rand(i)+T*.015)*2300-200,160+i*190,2,'#eef7f2'));camera(lerp(960,930,z),lerp(400,560,z),lerp(.94,1.22,z),lerp(.05,-.02,z));
    const r0=lerp(-6,0,outCubic(u/(h*.9)));box(250,-600,1420,2300,'#c8b27e',10);box(230,-600,1420,2300,'#fff4da',10);for(let i=-7;i<8;i++){const n=152+i-round(-r0*4),y=600+i*100;if(i===0)continue;box(260,y-44,1360,84,i%2?'#f2e4c2':'#fffaec',8);text(380,y,String(152+i),50,{c:'#8d8060',w:800,qa:false});vt(2+((152+i)%4),800,y,.32,.2);vt(2+((152+i)*7)%4,1120,y,.32,-.3);line(890,y,1020,y,'#d6c392',6);box(1420,y-14,140,28,'#dccb9d',10)}
    const p=clamp((u-h+.5)/.5),k=outBack(p);at(940,600,0,1+.07*k);box(-700,-76,1400,150,'#00000022',16);box(-700,-84,1400,150,mix('#fffaec','#ffcf8a',p),16);if(p>0)path('M-690-74H690V56H-690Z',CT2,9*p);text(-540,-8,'152',lerp(60,112,p),{c:mix('#8d8060',CT2,p),w:900});iri(-120,-6,.36,.35,{look:[.9,0],smile:.2});line(20,-6,180,-6,CT,10);kos(330,0,.36,-.3,{can:.25,ngay:0});box(500,-24,160,40,CT,12);done();
    const mx=lerp(2200,1660,inOut((u-.2)/1));mu(mx,960+8*sin(T*2),1.3,{dir:-1,look:[.8,-.6],mood:.6*p,smile:p?-.2:.4,open:p*.4,lh:[-100,-30],rh:[130,-130],hold:()=>kinh(10,-70,50,.3),chan:'dung'});done();vignette(.18)}},
'hai-ban-do'(s){const a=s.at('The American')-.1,b=s.at('Neither one')-.12,k=inOut((s.t-a)/.7),z=inOut((s.t-b)/1.3);
  // hai nửa đêm đối xứng: đồng cỏ tím bên trái, rừng tuyết xanh bên phải
  bg('#2a2f63','#4a3f7c','#8c5f8e');save();g.beginPath();g.rect(960,-9,980,1100);g.clip();bg('#173d5c','#2a6480','#79aeb8');done();stars({n:140});
  camera(960,lerp(540,380,z),lerp(1.03,1.4,z));save();fade(.6);poly([[930,-300],[990,-300],[1080,1200],[840,1200]],hgrad(840,1080,'#0a1430ff','#0a1430'));done();
  hills(860,'#3a2a5c',{amp:40,seed:6});save();g.beginPath();g.rect(960,-300,1300,2000);g.clip();hills(850,'#c5dbe6',{amp:46,seed:8});for(let i=0;i<8;i++)tree(1080+i*120,900+30*rand(i),.55+.3*rand(i+2),{kind:'pine',c:i%2?'#2f6b7a':'#3c7f8c',seed:i});done();
  const st=[s.on('Better maps',.8,.1),k],pX=960+0,pt=(T*.05),A=[lerp(560,948,z)+20*sin(T*.7)*(1-z),lerp(150,330,z)],B=[lerp(1380,972,z)+20*sin(T*.6)*(1-z),lerp(170,345,z)];
  for(const d of[-1,1]){const x=960+d*770,y=1000,to=d<0?[x-180*0+lerp(0,-420,z),-100]:[x+lerp(0,420,z),-100],an=atan2(to[1]-y+330,to[0]-x)+.16*sin(T*.9+d);
    // tấm bản đồ sáng treo trên trạm
    const p=outBack(st[0]);at(960+d*490,300,d*.04,p);box(-290,-190,580,380,d<0?'#ffb36a33':'#7fe9ff33',20);save();g.strokeStyle=d<0?CT3:'#8fe9ff';g.lineWidth=7;g.beginPath();g.roundRect(-290,-190,580,380,20);g.stroke();done();for(let i=1;i<6;i++){line(-290+i*97,-190,-290+i*97,190,alpha(d<0?CT3:'#8fe9ff',.35),3);if(i<4)line(-290,-190+i*95,290,-190+i*95,alpha(d<0?CT3:'#8fe9ff',.35),3)}
      curve(-270,120,0,-190,270,60,alpha('#ffffff',.6),5);curve(-270,-110,0,120,270,-40,alpha('#ffffff',.6),5);const u=frac(T*.11);const q=quad([-270,120],[0,-190],[270,60],u),r=quad([270,-40],[0,120],[-270,-110],frac(u+.35));if(k>0){iri(q[0],q[1],.24*k,.6,{mat:0});kos(r[0],r[1],.24*k,-.8,{mat:0,can:.3});for(const m of[q,r])ring(m[0],m[1],46+6*sin(T*5),d<0?VG:'#d8fbff',5)}done();
    at(x,y,0,.82);poly([[0,-300],[cos(an)*1700-120,-300+sin(an)*1700],[cos(an)*1700+120,-300+sin(an)*1700]],lgrad(0,-300,cos(an)*1500,-300+sin(an)*1500,d<0?'#ffcf8aaa':'#a8f4ffaa','#ffffff00'));chao(an);done()}
  // cặp này ở khoảng tối giữa hai chùm, không ai nhìn
  if(z>0){save();fade(z);glow(960,300,260,'#050a1e',.95);const e=clamp((s.t-b)/(s.d-b));iri(lerp(860,930,e),lerp(110,282,e),.42,2.5,{mat:0,den:0});kos(lerp(1080,1000,e),lerp(180,300,e),.42,-1.2,{mat:0,can:.4});const pu=.5+.5*sin(T*7);save();g.setLineDash([16,12]);ring(964,292,lerp(160,96,e)+8*pu,'#ff6a4a',6);done();done()}
  done();vignette(.35)},
'cuon-luat'(s){const a=s.at('For a crash')-.1,b=s.at('The treaty')-.1,mo1=outCubic(s.t/1.1),z=inOut((s.t-b)/1.5);
  // từ trên xuống: cuốn sách rộng như quảng trường trên mây, dưới là biển
  bg('#3fb0d8','#2a8fc4');for(let i=0;i<14;i++)oval(rand(i)*1920,rand(i+3)*1080,160,16,'#6fd0ea55');for(let i=0;i<12;i++)cloud(frac(rand(i)+T*.006)*2300-190,60+rand(i+6)*980,1.7+rand(i),'#ffffff');
  const C=[1250,650];camera(lerp(960,C[0],z),lerp(560,C[1],z),lerp(lerp(.92,1,mo1),2.1,z),lerp(-.06,.02,z)+.01*sin(T*.7));
  box(170,150,1610,850,'#0a3a5a55',30);box(140,110,1640,860,'#7a3326',26);const w=770*mo1;for(let i=0;i<4;i++){box(960-w-10+i*4,130+i*4,w,810,'#e8d5a8',8);box(960+10-i*4,130+i*4,w,810,'#e8d5a8',8)}box(960-w,130,w,806,'#fff6de',8);box(960,130,w,806,'#fffaea',8);box(950,130,20,806,'#d9c08c');box(960,130,60,806,hgrad(960,1020,'#d9c08c88','#d9c08c00'));box(900,130,60,806,hgrad(900,960,'#d9c08c00','#d9c08c88'));
  if(mo1<1)poly([[960,120],[960+w*lerp(1,.2,mo1),100-90*sin(mo1*PI)],[960+w*lerp(1,.2,mo1),950+90*sin(mo1*PI)],[960,940]],'#f1dfb4');
  if(mo1>.7){save();fade((mo1-.7)*3.4);for(let i=0;i<13;i++)box(250,200+i*54,i%4===3?400:600,20,'#cdb888',8);// hình minh họa: hai vật đâm nhau và túi tiền
    for(let i=0;i<4;i++)box(1040,200+i*50,i===3?380:620,20,'#cdb888',8);box(1040,420,620,86,'#ffe3b0',12);for(let i=0;i<5;i++)box(1040,820+i*0,300,20,'#cdb888',8);box(1040,866,560,20,'#cdb888',8);done();
    const p=s.on('For a crash',.5),q=s.on('at fault',.4,.2);if(p>0){at(480,560,0,outBack(p));dot(0,0,190,'#ffeccb');ring(0,0,190,'#e0bd7e',10);vt(2,-90,-20,.62,.5);vt(4,90,20,.62,-.4);nhanh(0,0,.9+.12*sin(T*9),CT);done()}
    if(q>0){at(1350,463,0,outBack(q));for(let i=0;i<5;i++){dot(-230+i*62,6,26,'#c98a20');dot(-230+i*62,0,26,VG);text(-230+i*62,1,'$',34,{c:'#a06a10',w:900,qa:false})}arrow(90,0,240,0,CT2,16);done()}
    // chỗ đáng ra có định nghĩa: một cái hố nhìn xuyên xuống biển
    const h=s.on('The treaty',.5,.1);if(h>0){text(1118,590,'AT FAULT =',54,{c:MUC,w:900});const R=150*outBack(h);save();g.beginPath();g.ellipse(1480,650,R*1.2,R*.86,0,0,TAU);g.clip();g.fillStyle=vgrad(500,800,'#1c6fa6','#2f9fd0');g.fillRect(1200,450,560,400);cloud(1400+30*sin(T*.5),700,.55);for(let i=0;i<3;i++)fish(1380+frac(T*.12+i*.3)*260,600+i*50,.22,{c:CT,seed:i});at(0,0);path('M1290 560Q1480 460 1670 560V520H1290Z','#0e3f66');done();done();g.save();g.beginPath();g.ellipse(1480,650,max(1,R*1.2),max(1,R*.86),0,0,TAU);pen('#d9c08c',16);g.restore()}}
  const x=z>0?lerp(1130,1160,smooth(z)):lerp(420,1130,clamp((s.t-.8)/(b-.8))),y=z>0?lerp(872,866,z):lerp(880,872,clamp((s.t-.8)/(b-.8)));softShadow(x+16,y+62,60,16,.35);mu(x,y,lerp(.62,.5,z),{chan:z>.8?'ngoi':'chay',look:z>.4?[.9,-.1]:[.6,-.2],mood:z,smile:z>.4?-.2:.5,lh:[-110,-20],rh:z>.5?[120,-130+10*sin(T*4)]:[100,-60]});done();vignette(.15)},
'o-trong'(s){const b=s.at('The inspector is')-.1,z=inOut((s.t-b)/1.4),tr=.012*sin(T*1.6);bg('#e9d5a6');at(960,540,-.05+tr*.3,lerp(1.0,1.55,z));g.translate(-960,-560);
  stamp('giay-can',-300,-300,2520,1720,()=>{g.fillStyle='#fdf0d0';g.fillRect(0,0,2520,1720);for(let i=0;i<900;i++){g.globalAlpha=.35;line(rand(i)*2520,rand(i+900)*1720,rand(i)*2520+16+30*rand(i+4),rand(i+900)*1720+8*(rand(i+7)-.5),i%2?'#e8d2a0':'#fffaea',3)}g.globalAlpha=1;for(let i=0;i<3;i++)box(0,210+i*150,2520,6,'#e0c58c')});
  const p=s.on('Two satellites',.4,.2);if(p>0){at(330,130,0,outBack(p));iri(0,0,.42,.1,{look:[.6,.9],mood:.5,smile:-.2});done();at(700,150,0,outBack(clamp(p*1.6-.6)));kos(0,0,.52,-.1,{can:.2,ngay:1});done()}
  box(150,350,1640,440,CT,20);box(166,366,1608,408,'#ffe4b8',12);box(190,390,660,360,'#ffd79a',10);
  // hình ghế lái với dấu hỏi thay cho chữ
  ghe(520,740,.72,.0,{c:'#c9854c',bui:0,dai:0});box(880,390,870,360,'#ffffff',10);save();g.strokeStyle=MUC;g.lineWidth=14;g.beginPath();g.roundRect(880,390,870,360,10);g.stroke();done();if(frac(T*1.3)<.55)box(930,440,12,220,'#9aa4b4');
  // bóng bút dài, đầu bút lơ lửng rồi rút lên
  const nh=lerp(0,-150,smooth((s.t-b-1.0)/1.6)),bx=1210+40*sin(T*1.7),by=600+26*sin(T*2.3)+nh;save();fade(.22);at(bx+40+(-nh)*.5,by+30-nh*.6,1.0);box(-46,-900,92,900,'#5a3a20',30);done();done();
  at(bx,by,.62);poly([[-60,-150],[60,-150],[13,-14],[-13,-14]],KEM);poly([[16,-150],[60,-150],[13,-14],[3,-14]],'#e2c48e');dot(0,-10,13,MUC);box(-62,-1200,124,1056,CT,8);box(16,-1200,46,1056,CT2,8);box(-62,-330,124,36,KEM);done();
  // con ốc bay ngang dưới tờ giấy, chỉ thấy bóng
  const q=(s.t-b-.3)/1.6;if(q>-.1&&q<1.1){save();fade(.28);oc(lerp(-200,2100,q),lerp(900,640,q),1.5,1.2+q*3,{mat:0});done()}done();
  const xx=lerp(2400,1900,z);gang(1990+0*xx,lerp(1080,860,smooth(s.t))+nh*.8,2.0,-.75,{k:'dam',dir:-1});vignette(.25,'#5a3a10')},
'tua-lai'(s){const a=s.at('The crash took')-.1,b=s.at('The accident took')-.15;
  if(s.t<a){const u=s.t/a,l=s.at('looks at the clock')-.1,q=max(0,s.t-l);bg('#d8430f');// mũ cam choán khung, đồng hồ soi trên kính
    camera(960,lerp(540,520,u),lerp(1,1.12,inOut(u)),lerp(-.03,.02,u));dot(960,430,1180,CT);path('M1200-300C1900-100 2100 500 1900 1200H1500C1750 700 1650 100 1200-300Z',CT2);path('M820-300H1100L1080 90H840Z',KEM);path('M150 130C420-40 1500-40 1770 130C1870 420 1830 800 1660 980C1300 1090 620 1090 260 980C90 800 50 420 150 130Z',MUC);
    clip(()=>path2('M190 160C450 10 1470 10 1730 160C1820 430 1780 780 1620 940C1280 1040 640 1040 300 940C140 780 100 430 190 160Z'),()=>{g.fillStyle=vgrad(60,1000,'#2b577e','#1a3556');g.fillRect(0,0,1920,1100);save();fade(.35);poly([[200,0],[620,0],[260,1100],[-160,1100]],'#4b83ad');done();
      eyes(960,560,210,{gap:2.7,look:[q>0?.55:-.1,q>0?-.55:.5],shut:bump(s.t,l-.32,l-.24,l-.2,l-.08),c:'#fff6d8',iris:'#0f2036',mood:.5*(q>0),bc:'#ffcf7a'});
      // mặt đồng hồ phản chiếu trong mỗi mắt: kim chậm lại rồi quay ngược
      const th=q<.35?s.t*2.2:s.t*2.2-pow(q-.35,2)*26;for(const d of[-1,1]){const X=960+d*283+(q>0?44:0),Y=560-(q>0?44:-40);save();fade(.92*smooth(q*4));dot(X,Y,104,'#fff6dc');ring(X,Y,104,CT3,12);for(let i=0;i<12;i++){const w=i/12*TAU;line(X+cos(w)*88,Y+sin(w)*88,X+cos(w)*74,Y+sin(w)*74,MUC,i%3?5:9)}line(X,Y,X+cos(th)*74,Y+sin(th)*74,CT2,10);line(X,Y,X+cos(th/12-1)*48,Y+sin(th/12-1)*48,MUC,13);dot(X,Y,12,MUC);done()}});
    done();if(q>.4)for(let i=0;i<3;i++)shock(960,560,q-.4-i*.18,{r:1300,w:26,c:'#ffe48a',dur:.7});vignette(.3)}
  else if(s.t<b){const u=(s.t-a)/(b-a),r=1-inOut(u*1.12),K=[960,520];troi('dem',{c:[mix('#1c4f78','#e2582c',.75*bump(u,.55,.72,.76,.9)),'#15355e','#0b1a35']});vanh({b:'tuyet',y:850,spin:-T*.03,seed:4});
    // vụ nổ chạy ngược: mảnh bay về chỗ cũ, hai vệ tinh liền lại
    rays(K[0],K[1],{n:20,r:1500,c:'#9fe8ff',a:.16*bump(u,0,.2,.7,.9),t:-T*6});for(let i=0;i<150;i++){const w=rand(i*3.1)*TAU,R=(260+900*rand(i*1.7))*r;if(R<14)continue;const x=K[0]+cos(w+r*.8)*R*1.15,y=K[1]+sin(w+r*.8)*R*.75;nho(x,y,w+r*.8,60*r+20,'#9fe8ff',5);mv(i,x,y,.25+.5*rand(i+5),-T*5+i)}
    const g2=clamp((u-.55)/.3);if(u>.5&&u<.8)glow(K[0],K[1],760*bump(u,.5,.64,.66,.8),'#fff3c8',.95);const d=lerp(0,430,inCubic((u-.62)/.38));if(g2>0){save();fade(g2);iri(K[0]+d*.25,K[1]-40-d*.9,lerp(.8,1,g2),-.2,{shut:0,look:[-.5,.6],mood:.5});kos(K[0]-d*1.25,K[1]+60-d*.12,1,-1.35,{can:.5});done()}
    for(let i=0;i<3;i++){const q=frac(T*1.6+i/3);mo(.5*(1-q)*r,()=>ring(K[0],K[1],lerp(1000,40,q),'#9fe8ff',12))}lao(PI,{n:14,a:.2});vignette(.35)}
  else{const u=(s.t-b)/(s.d-b),q=inOut(clamp(u*1.18)),n=14*q,yr=round(2009-n),ph=-q*TAU*3,ld=.5+.5*cos(ph),che=1-smooth((q-.72)/.25);
    // mười bốn năm chạy lùi: Trái Đất quay ngược, ngày đêm đổi chậm (dưới 3 lần/giây, tránh chớp)
    bg(mix('#101d42','#f0a26a',ld*.85),mix('#1d2b5c','#d0688a',ld*.85),mix('#2b3a72','#5c4a9c',ld*.85));stars({n:120,dx:-q*5200,a:1-ld*.6});const sa=-PI/2+ph;sun(960+cos(sa)*1000,900+sin(sa)*760,90,{halo:3});at(960,540,.10*sin(q*PI));g.translate(-960,-540);vanh({b:ld>.5?'ngay':'dem',y:690,spin:-q*5-.1,R:1700,seed:23,den:ld<.5?1:0,n:18});
    for(let i=0;i<26;i++){const f=frac(rand(i)+q*(6+4*rand(i+2)));mo(sin(q*PI)*.8,()=>box(lerp(-500,2100,f),60+rand(i+7)*760,420,5+4*rand(i),i%2?'#ffe9c0':'#9fe8ff',4))}
    for(let i=1;i<6;i++)mo(.13*sin(q*PI),()=>kos(930-i*95*sin(q*PI),440+i*10,1.62,-.1-i*.03,{mat:0,can:.3}));kos(930,440+10*sin(T*2),1.62,-.1+.04*sin(T*1.5),{chet:che,shut:q>.97?0:1,look:[0,.2],smile:.5,open:q>.97?.3:0,can:.4,den:1-che,ngay:0});done();
    // số năm lật như công tơ
    at(1560,880,0,1);box(-270,-108,540,216,MUC,26);const Y=String(yr),fr=frac(2009-n+.5);for(let i=0;i<4;i++){box(-246+i*124,-84,116,168,i>1&&q<.98?'#ffe4b8':'#fff6dc',12);text(-188+i*124,2,Y[i],128,{c:i>1?CT2:MUC,w:900});box(-246+i*124,-2,116,4,'#d8c8a0')}done();path('M250 880L390 790V970ZM390 880L530 790V970Z',alpha('#fff6dc',q<.98?.55+.45*sin(T*14):.0));vignette(.3)}},
'ngay-bo-lai'(s){const a=s.at('when a machine')-.1,b=s.at('No international')-.15;
  const troiChieu=(d)=>{bg(mix('#ffd58a','#4a4a8c',d),mix('#ff9f7c','#a4608e',d),mix('#e87f8e','#f29a7a',d))};
  if(s.t<a){const u=s.t/a;troiChieu(0);sun(1480,520,120,{halo:3.6});clouds(4,{y0:120,y1:340,c:'#ffe3c4',a:.8});hills(700,'#c9779a',{amp:50,seed:4});hills(790,'#7f9f6a',{amp:36,seed:8});box(-20,830,1960,300,'#5f8f56');
    // trạm nhỏ giữa đồng cỏ, bò gặm cỏ, chảo quay theo chấm sáng
    const X=lerp(200,1500,u);dot(X,180-60*sin(u*PI),8,'#ffffff');glow(X,180-60*sin(u*PI),50,'#fff6d0',.8);const an=atan2(180-560,X-620);at(620,860,0,.95);chao(an);done();box(820,720,360,170,'#fff1d6',6);poly([[790,726],[1000,630],[1210,726]],CT2);poly([[1000,630],[1210,726],[1100,726]],'#a8330c');box(870,770,90,70,'#ffd76a',6);box(1050,760,80,130,'#8a5a3c',6);line(915,770,915,840,'#fff1d6',7);line(1160,690,1160,560,THEP2,8);for(let i=0;i<3;i++)line(1160-40+i*8,580+i*30,1160+40-i*8,580+i*30,THEP2,6);
    for(let i=0;i<3;i++){const x=1330+i*190,y=930+i*26,h=sin(T*1.5+i*2);at(x,y,0,i%2?-.9:.9,.9);for(const d of[-50,-26,34,56])box(d-8,-40,16,46,'#5a4038',5);box(-80,-110,170,84,'#f8efe2',36);blob(-20,-76,30,'#6b4a3e',{seed:i,t:0});blob(50,-90,22,'#6b4a3e',{seed:i+3,t:0});at(96,-84,.7+.12*h);box(-10,-24,70,44,'#f8efe2',18);box(34,-16,30,30,'#e8a898',10);dot(18,-10,5,MUC);done();done()}
    grass(1090,'#3f6f45',{n:90,h:110});vignette(.12)}
  else if(s.t<b){const u=s.t-a,L=b-a,ch=s.on('stopped answering',.3,.1),off=smooth((s.t-s.at('stayed on')+.1)/.35);bg(mix('#f0b27a','#4a3f66',off),mix('#c9785e','#2f2a50',off));
    // trong trạm: người trực, đường tín hiệu phẳng dần, tắt đèn bàn
    box(1080,80,640,420,'#7a4a3c',14);g.save();g.beginPath();g.rect(1110,110,580,360);g.clip();troiChieu(off*.7);sun(1500,430,60,{halo:3});hills(430,'#7a5a8a',{amp:20,seed:3});at(1290,470,0,.42);chao(lerp(-1.2,-.05,smooth(u/L)));done();g.restore();line(1400,110,1400,470,'#7a4a3c',14);
    box(-40,820,2000,300,'#5e3a34');box(-40,820,2000,26,'#8a5a48');box(250,400,560,380,'#3a4a58',22);box(280,430,500,290,'#10302e',14);g.beginPath();for(let i=0;i<=60;i++){const x=290+i*8,am=(1-ch)*80*exp(-pow((frac(i/60-T*.8+9)-.5)*6,2));const y=575+am*sin(i*1.1+T*20);i?g.lineTo(x,y):g.moveTo(x,y)}pen(mix('#7dffb0','#ff8a5a',ch),9);for(let i=0;i<5;i++)dot(310+i*50,750,12,i<3&&!ch?'#7dffb0':'#6a5048');box(430,780,200,44,'#2c3844');
    at(1400,820,0,1);line(0,0,0,-190,THEP2,12);line(0,-190,-90,-260,THEP2,12);if(!off){glow(-120,-190,330,'#ffe08a',.6);poly([[-170,-230],[-70,-230],[60,0],[-300,0]],'#ffe9a055')}path('M-180-226C-170-290-70-290-60-226Z',CT);done();
    folk(2,900,1010,2.1,{pose:'stand',dir:-1,look:[.7,ch?.1:0],smile:ch?-.3:.5,mood:ch*.5,lh:off?[-40,-10]:[50,-110],rh:off?[-60,-70]:[60,-60+(ch?14*sin(T*10):0)],hat:()=>{ring(4,-176,64,MUC,10,PI,TAU);box(-66,-190,22,44,MUC,9);box(50,-190,22,44,MUC,9)}});dim(.28*off,'#1a1440');vignette(.25)}
  else{const u=(s.t-b)/(s.d-b);troiChieu(1);stars({n:90,a:.8});sun(1700,790,90,{halo:3.4});hills(800,'#6a4a80',{amp:44,seed:5});hills(880,'#4a3a68',{amp:26,seed:9});
    // đạp xe về; trên cao chấm sáng vẫn đi qua; cột biển bên đường trống trơn
    const q=u;nho(lerp(260,1500,q),lerp(330,190,q),-.11,460,'#fff6d0',7);glow(lerp(260,1500,q),lerp(330,190,q),70,'#fff6d0',.8);dot(lerp(260,1500,q),lerp(330,190,q),9,'#ffffff');at(330,830,0,.55);chao(-.05);done();
    path('M-60 1100C500 980 1200 960 2000 900V1000C1300 1050 700 1100 200 1200H-60Z','#b98a8e');for(let i=0;i<9;i++)line(120+i*220,1080-i*17,210+i*220,1072-i*17,'#f4d8b8',8);
    at(1330,960,.02,1.25);box(-14,-330,28,340,'#5a3a4a',6);box(-190,-500,380,210,'#7a4a5a',18);box(-176,-486,352,182,'#ffeccb',12);const p=s.on('No international',.5,-.3);if(p>0&&frac(T*1.2)<.6)box(-130,-430,10,70,'#c9a37a',4);done();
    const x=lerp(520,1130,u),y=lerp(1010,985,u),w=T*7;at(x,y,-.03,1.35);for(const d of[-74,74]){ring(d,-44,42,'#1f1a38',8);for(let i=0;i<4;i++){const f=w+i*PI/2;line(d,-44,d+cos(f)*40,-44+sin(f)*40,'#8a7aa0',3)}}line(-74,-44,-10,-110,CT,9);line(-10,-110,56,-104,CT,9);line(-10,-110,6,-44,CT,9);line(6,-44,-74,-44,CT,9);line(74,-44,50,-130,CT,9);line(6,-44,56,-104,CT,9);line(50,-130,74,-140,'#1f1a38',9);box(-34,-122,44,14,'#1f1a38',6);at(-10,-116,.12);const f1=[16+18*cos(w),72+18*sin(w)],f2=[16-18*cos(w),72-18*sin(w)];limb(0,-6,f2[0],f2[1],46,46,-1,'#1c1740',18);limb(0,-6,f1[0],f1[1],46,46,-1,'#2c2260',18);path('M-24 0C-32-70-10-110 20-110C46-104 40-40 22 4Z','#7a6cf0');limb(18,-94,74,-22,44,44,-1,'#6a5ce0',16);dot(34,-142,34,'#7a2d4d');dot(40,-136,30,'#ffd0a1');eye(52,-140,6,{look:[.8,-.5]});done();done();grass(1100,'#2c2148',{n:80,h:90});vignette(.25)}},
'thoi-quen'(s){const a=s.at('Everyone who')-.1,b=s.at('The driver at fault')-.15,c=s.at('It is a habit')-.15;
  if(s.t<a){const u=s.t/a;troi('hoang',{c:['#f4a45e','#c2587a','#43306f'],n:80});sun(1480,300,100,{halo:3.4});
    // đoàn xe chết nối đuôi, uốn theo mép Trái Đất tới chân trời
    vanh({b:'hoang',y:760,spin:T*.012,seed:61,R:2100});const P=k=>{const p=1/(1+max(-.5,k)*.3);return[lerp(1560,430,p)+60*sin(k*.5)*(1-p),lerp(300,690,pow(p,1.25)),p]};for(let i=26;i>=0;i--){const k=i-u*1.2,[x,y,p]=P(i),z=clamp(u*34+3-i);if(z<=0)continue;mo(z,()=>i%5===4?tang(x,y,p*.72,.12,{}):vt(i,x,y,p*1.5,.12+.1*sin(i),{song:0}))}
    vignette(.25)}
  else if(s.t<b){const u=(s.t-a)/(b-a);bg('#2f7f86','#1f5668','#173a50');stars({n:60,a:.7});camera(960,540,1);const dx=s.t*430;// lia ngang sát cửa sổ từng chiếc: ghế nào cũng trống
    for(let i=0;i<5;i++)mo(.5,()=>vt(i,((i*520-dx*.35)%2600+2600)%2600-300,170+60*(i%2),.7,.3*i,{song:0}));for(let i=0;i<6;i++){const X=((i*760-dx)%4560+4560)%4560-760,C=['#d9d2c0','#6f8f98','#c8904e','#8a95a8','#b7b29c','#7a6f8e'][i];if(X>2400)continue;at(X,560);box(-340,-330,680,700,dark(C,.45),60);box(-340,-340,680,680,C,60);box(-340,-340,680,90,lite(C,.3),50);box(-340,230,680,110,dark(C,.25),50);for(let j=0;j<8;j++)dot(-290+j*83,-292,10,dark(C,.4));
      if(i%2)for(const d of[-1,1])box(d*350-(d<0?70:0),-60,70,120,dark(C,.5),12);clip(()=>g.roundRect(-230,-230,460,430,110),()=>{box(-230,-230,460,430,'#233248');poly([[-120,-230],[40,-230],[-60,240],[-260,240]],'#ffe9b844');ghe(0,250,1.02,.5*sin(T*.7+i),{c:['#e0603a','#3f8f8a','#8a6cc0','#d99a2c','#4f7fc0','#c0506a'][i]});buiBay(6)});g.beginPath();g.roundRect(-230,-230,460,430,110);pen(dark(C,.5),26);g.beginPath();g.roundRect(-230,-230,460,430,110);pen(lite(C,.25),10);done()}
    done();box(-20,1000,1960,100,'#12293c');for(let i=0;i<12;i++)box(((i*220-dx*1.4)%2640+2640)%2640-260,1030,130,16,VG,6);vignette(.3)}
  else{const u=s.t-b,uc=max(0,s.t-c),z=inOut(uc/1.5),dem=s.t<c?0:1,q=lerp(PI,TAU,inOut((u-.45)/1.1));troi('dem',{c:['#3f2f78','#2a2460','#141338'],n:190,dx:T*10});glow(960,560,1100,'#d8506a',.22);
    // ghế trống vây quanh Trái Đất, cùng quay lại một lúc, rồi máy lùi ra: cả một vòng khép kín
    const X=960,Y=lerp(690,560,z),R=lerp(520,215,z),RR=lerp(860,560,z),N=46,tl=lerp(.3,.42,z),el=[];for(let i=0;i<N;i++){const w=i/N*TAU+T*.05+.03;el.push([X+cos(w)*RR*1.18,Y+sin(w)*RR*tl-lerp(20,0,z),sin(w),i])}
    const ngoai=(tr)=>{if(z>.05)for(let r=0;r<2;r++)for(let i=0;i<90;i++){const w=i/90*TAU+(r?-1:1)*T*.06,RX=RR*(1.36+.17*r),x=X+cos(w)*RX*1.1,y=Y+sin(w)*RX*tl;if((sin(w)>=0)!==tr)continue;mo(smooth(z*2-1-r*.3),()=>{at(x,y,0,.13+.06*sin(w));ghe(0,130,1,q+cos(w)*.5,{c:['#e0603a','#3f8f8a','#8a6cc0','#d99a2c'][i%4],bui:0,dai:0});done()})}};
    const ve=t=>{el.filter(e=>(e[2]>=0)===t).sort((m,n)=>m[2]-n[2]).forEach(([x,y,d,i])=>{const sc=lerp(.55,.26,z)*(1+.62*d)*(d>0?1:.8);at(x,y+150*sc,0,sc);ghe(0,0,1,q+cos(i/N*TAU+T*.05)*.55,{c:['#e0603a','#3f8f8a','#8a6cc0','#d99a2c','#c0506a'][i%5],bui:0,dai:0});done()})};ngoai(false);ve(false);cau(X,Y,R,{b:'ngay',spin:T*.03});ve(true);ngoai(true);
    if(z>0)tag(960,170,'A HABIT',{p:clamp((uc-.35)/.45),size:120,b:CT,c:MUC,r:-.02});vignette(.35)}}
});
function path2(d){g.beginPath();_nen(d)}
// dựng đường Bézier đơn giản (chỉ M C Z) vào path hiện hành, dùng cho clip()
function _nen(d){const m=d.match(/[MCZ]|-?\d+(?:\.\d+)?/g);let i=0;while(i<m.length){const k=m[i++];if(k==='M')g.moveTo(+m[i++],+m[i++]);else if(k==='C'){while(i<m.length&&!/[MCZ]/.test(m[i]))g.bezierCurveTo(+m[i++],+m[i++],+m[i++],+m[i++],+m[i++],+m[i++])}else g.closePath()}}

// ==== src/60-kessler.js
// ===== CHƯƠNG 6: CẢ BÃI XE, RỒI KESSLER: BẢN PHIM VÀ BẢN THẬT =====
KZ.enter({'bai-xe':{type:'zoom',len:.6,x:960,y:830},'dem-tat':{type:'wipe',dir:'up',len:.6},'mot-phan':{type:'push',dir:'left',len:.5},'co-y':{type:'push',dir:'up',len:.6},'ne-nhau':{type:'cut'},'khong-ne':{type:'wipe',dir:'left',len:.55},kessler:{type:'iris',len:.6,x:960,y:540},'ban-phim':{type:'flash',len:.4,c:'#ff7a3a'},'ban-that':{type:'cut'},'mo-hinh':{type:'push',dir:'left',len:.6},'cai-cay':{type:'wipe',dir:'right',len:.6},'ta-van-phong':{type:'push',dir:'down',len:.55}});
// thị trấn dùng cho CẶP ban-phim / ban-that: cùng khung hình, khác màu và khác nhịp
function thiTran(o={}){const {c=['#5f9f6a','#4a8658'],mua=0,tuyet=0,cao=1,den=0,ngoi=1,doi=0}=o,C=(a,b)=>mix(a,b,tuyet);
  hills(790,C(c[1],'#c9dbe8'),{amp:44,seed:21});hills(860,C(c[0],'#e4eef5'),{amp:26,seed:22});
  const N=[[250,860,.9,'#f2e3c4','#c8573a'],[420,880,1.05,'#e9c98f','#7a5a8a'],[1330,862,.95,'#dfe8ea','#3f7f8c'],[1500,884,1.15,'#f6d9b8','#b8452f'],[1700,870,.9,'#e8d0d8','#5a6a9a']];N.forEach(([x,y,s,a,b],i)=>{at(x,y,0,s);const cc=doi>.5&&i%2?'#cfe6d4':a;box(-80,-120,160,130,cc,4);box(26,-120,54,130,dark(cc,.14),4);poly([[-100,-114],[0,-210],[100,-114]],C(b,'#f4f8fb'));poly([[0,-210],[100,-114],[40,-114]],C(dark(b,.2),'#d5e2ec'));for(const d of[-46,12])box(d,-84,32,40,den?'#ffd76a':'#6f8fa4',3);box(-16,-34,30,44,dark(b,.35),3);if(doi>.3&&i%2===0){line(50,-160,50,-250,'#4a5568',6);dot(50,-256,14,'#8a9ab0')}done()});
  // cây lớn dần, ghế băng dưới cây
  tree(840,985,.45+.95*cao,{seed:3,c:tuyet>.5?'#e6eef4':mix(o.la||'#4fae62','#e88a3a',mua),tr:'#6b4a4a'});
}
KZ.film({
'bai-xe'(s){const a=s.at('Nearly twenty')-.1,b=s.at('About four thousand')-.1,z=outCubic((s.t)/(a+1.6)),t4=smooth((s.t-b)/.8);
  // bãi xe thật sự: nền nhựa, vạch kẻ, đèn cao áp; đỗ toàn vệ tinh, trải tới chân trời
  bg('#1a1f4a','#3a2f68','#7a4a78');stars({n:90});city(395,{c:'#2a2456',n:22,h:110,seed:5,lit:.5});const zd=inOut((s.t-b+.2)/1.3);camera(lerp(960,1010,zd),lerp(lerp(720,560,z),800,zd),lerp(lerp(1.45,1,z),1.75,zd),lerp(-.05,0,z)+.04*zd);poly([[-900,390],[2900,390],[2900,1500],[-900,1500]],vgrad(390,1100,'#2f3158','#3f4468','#4b5074'));
  const H0=390,Pr=(X,Z)=>{const p=1/(1+Z);return[960+(X-s.t*18)*p,H0+720*p,p]};
  for(let r=8;r>=0;r--){const Z=.12+r*.5;for(const d of[-1,1])if(r%3===1){const q=Pr(d*1500,Z);line(q[0],q[1],q[0],q[1]-620*q[2],'#1a1c3a',16*q[2]);oval(q[0],q[1]-620*q[2],70*q[2],16*q[2],'#fff0b8');mo(.3,()=>poly([[q[0]-60*q[2],q[1]-620*q[2]],[q[0]+60*q[2],q[1]-620*q[2]],[q[0]+420*q[2],q[1]+20],[q[0]-420*q[2],q[1]+20]],vgrad(q[1]-620*q[2],q[1]+20,'#fff0b8','#fff0b800')))}
    for(let i=-10;i<11;i++){const X=i*470+165,A=Pr(X-235,Z-.1),B=Pr(X-235,Z+.3);if(A[0]<-900||A[0]>2800)continue;line(A[0],A[1],B[0],B[1],'#d9d6f0',9*A[2]);const q=Pr(X,Z),id=(i+20)*7+r*13,ch=(id%5)===(r===1?1:0);if(q[0]<-400||q[0]>2320)continue;const on=ch?1-t4:1;softShadow(q[0],q[1]-6,130*q[2],20*q[2],.4);if(on>.5)glow(q[0],q[1]-120*q[2],150*q[2],id%2?'#8fe9ff':'#ffe08a',.22);if(!ch&&zd>0&&r<5)glow(q[0],q[1]-130*q[2],210*q[2],'#8fe9ff',.2*zd);vt(id%6,q[0],q[1]-150*q[2]-(ch?-16*t4*q[2]:6*sin(T*2+id)*q[2]),q[2]*1.3,ch?.12*t4:0,{song:on>.5?1:0});
      if(ch&&t4>.4&&r<4){at(q[0],q[1]-280*q[2],0,q[2]*outBack((t4-.4)/.6));ring(0,0,40,'#ff6a4a',10);line(-26,26,26,-26,'#ff6a4a',10);done()}}}
  // thanh tra soi đèn đi giữa hai hàng
  const w=Pr(300-s.t*6,.02+.1*sin(s.t*.4));mu(w[0]+560+500*zd,1010+90*zd,1.5,{sau:1,chan:'chay',lh:[-90,-20],rh:[120,-90],hold:()=>{at(0,0,-.9+.4*sin(T*1.4));box(-12,-14,64,28,THEP2,8);poly([[52,-12],[620,-170],[620,170],[52,12]],lgrad(52,0,620,0,'#fff3b8aa','#fff3b800'));done()}});done();
  tag(430,170,'20,000',{p:s.on('Nearly twenty',.4)*(1-smooth(zd*2)),size:104,b:'#fff1d6',c:MUC});tag(1500,190,'4,000',{p:s.on('About four thousand',.4),size:104,b:CT2,r:.03});vignette(.3)},
'dem-tat'(s){const a=s.at('and we are tracking')-.1,b=s.at('That is only')-.12;
  if(s.t<b){const u=s.t/b,X=lerp(1180,1010,u),Y=lerp(760,600,u),R=lerp(560,400,inOut(u));troi('dem',{c:['#5a2f6e','#33286a','#171a45'],n:120,dx:T*14});glow(300,300,700,'#e2705a',.28);
    const N=330,k=clamp(s.t/(a+.8)),ve=tr=>{for(let i=0;i<N*(.3+.7*k);i++){const lop=i%4,f=qd(X,Y,R*(1.1+.12*lop+.06*rand(i*3)),rand(i*2.3)*PI,rand(i*4.7)*TAU+T*.05,.3),p=f(rand(i*1.9)*TAU+T*(.35-.05*lop));if((p[2]>=0)!==tr)continue;const sc=tr?1:.7;i%7===0?mv(i,p[0],p[1],.3*sc,T+i):dot(p[0],p[1],(4+5*rand(i))*sc,[VG,CT,'#bfe9ff','#ffffff'][lop])}};ve(false);cau(X,Y,R,{b:'hoang',spin:T*.03,atmo:'#ff9a6a'});ve(true);
    // tầng tên lửa cũ, rồi mảnh vỡ lướt sát ống kính
    const q=clamp((s.t-.0)/(b*.62));tang(lerp(420,2700,q*q*.8+q*.2),lerp(400,860,q),lerp(1.0,2.0,q),.22+q*.5);for(let i=0;i<6;i++){const f=frac(rand(i)+s.t*.22);if(s.t>s.at('broken pieces')-.6)mv(i*2+1,-250+f*2500,980-f*420+rand(i+4)*260,1.0+1.1*rand(i+2),T*1.4+i)}
    tag(1560,170,'48,000',{p:s.on('almost forty-eight',.4),size:110,b:CT,c:MUC});vignette(.3)}
  else{const u=s.t-b;bg('#20305f','#5a4a86','#e88a72');stars({n:170,a:.9});// chỉ những gì mặt đất thấy: vòng kính viễn vọng soi rõ chấm lớn, ngoài vòng còn vô số chấm mờ
    const x=1180+330*sin(u*.9-.9),y=340+70*cos(u*1.1),R=235;for(let i=0;i<420;i++){const X=frac(rand(i)+T*.012*(1+i%3))*1960-20,Y=rand(i+50)*690;mo(.35,()=>dot(X,Y,3+2*rand(i),'#c9c4ec'))}
    hills(870,'#4a3a68',{amp:40,seed:13});hills(940,'#2f2850',{amp:30,seed:14});box(-20,1000,1960,100,'#211c3e');at(520,985);const an=atan2(y-790,x-520);save();fade(.22);poly([[0,-190],[x-520+cos(an+PI/2)*R,y-985+sin(an+PI/2)*R],[x-520-cos(an+PI/2)*R,y-985-sin(an+PI/2)*R]],'#fff3c0');done();for(const d of[-1,0,1])line(0,-170,d*90,20,'#171332',14);at(0,-190,an);box(-90,-26,230,52,'#e9dfc8',12);box(-90,4,230,22,'#b7a98a',10);box(120,-34,40,68,CT,8);box(-120,-14,36,28,MUC,6);done();done();
    folk(1,370,1000,1.35,{look:[.6,-.9],smile:.3,open:.2});clip(()=>g.arc(x,y,R,0,TAU),()=>{bg('#28407c');for(let i=0;i<420;i++){const X=frac(rand(i)+T*.012*(1+i%3))*1960-20,Y=rand(i+50)*690;if(hypot(X-x,Y-y)>R+40)continue;if(i%3===0)mv(i,X,Y,.4+.3*rand(i),T+i);else dot(X,Y,5,'#8fa4dc')}});ring(x,y,R,MUC,20);ring(x,y,R,CT,11);
    dom(900,890,.8,{look:[.6,-.8],glow:.9,smile:.5,rh:[70,-10]});grass(1100,'#141030',{n:80,h:120});vignette(.3)}},
'mot-phan'(s){const a=s.at('about one and')-.1,b=s.at('Any one of them')-.1,h=s.at('Any one of them')+.55;
  if(s.t<b){const u=s.t/b;bg('#ffcb8a','#f58f62','#b8486a');for(let i=0;i<5;i++)glow(200+i*430,300+300*rand(i),320,'#fff0b8',.22);
    // cận: mảnh cỡ móng tay cạnh ngón tay găng; quanh nó là cả một cơn mưa sỏi trượt qua
    for(let i=0;i<70;i++){const z=.3+1.1*rand(i+2),k=smooth(clamp((s.t-a)/1.2)*1.6-rand(i)*.6);if(k<=0&&i>8)continue;const x=((rand(i)*2300-T*130*z)%2300+2300)%2300-190,y=60+rand(i+9)*980;mo(.5+.4*z*.6,()=>mv([3,6,1,4,5][i%5],x,y,(.35+.55*z)*z*max(k,i<9?.8:0),T*2+i))}
    const kx=lerp(840,700,inOut((s.t-a)/1));gang(kx-180,960,2.1,.52,{cup:[1,1,1]});at(kx+190,470+8*sin(T*2),T*.25);mv(3,0,0,1.75);done();const p=s.on('centimeter',.4,.2);if(p>0){const w=170*outCubic(p);line(kx+190-w*.62,330,kx+190+w*.62,330,MUC,9);for(const d of[-1,1])line(kx+190+d*w*.62,308,kx+190+d*w*.62,352,MUC,9);tag(kx+190,250,'1 cm',{p,size:66,b:MUC})}
    tag(1450,520,'1,500,000',{p:s.on('about one and',.4),size:120,b:CT2});vignette(.18,'#4a1030')}
  else{const e=s.t-h,L=s.d-h,q=clamp(e/.18),sl=e<0?0:e<1.1?.18*(e/1.1):e-.92;// chậm dần: xuyên tấm vỏ, nón lửa, rồi cả vệ tinh tối đi
    const z=inOut((e-1.0)/1.1);bg(mix('#f58f62','#3a2a5c',z),mix('#b8486a','#241c48',z),mix('#5a2a5e','#120f30',z));stars({n:80,a:z});camera(lerp(960,860,z),540,lerp(1.25,.62,z),0);
    const lit=e>1.55?(e<2.0&&frac(e*9)<.5?1:0):1;mo(z,()=>{at(700,540,0,2.6);vt(4,-40,-10,1.0,.02+max(0,e-1)*.12,{song:lit});done()});
    // hai lớp vỏ của vệ tinh nhìn cắt ngang, phóng to phía trước
    save();fade(1-z);for(const[x,w]of[[900,54],[1180,40]]){const lo=x===900?clamp((e+.02)/.12):clamp((sl-.1)/.05),r=x===900?64*lo:150*lo;box(x,-300,w,840-r,'#e6ecef');box(x,540+r,w,900,'#e6ecef');box(x+w*.6,-300,w*.4,840-r,'#a9b6c2');box(x+w*.6,540+r,w*.4,900,'#a9b6c2');if(lo>0)for(const d of[-1,1])poly([[x,540+d*r],[x-34,540+d*(r+26)],[x+w+30,540+d*(r+10)],[x+w,540+d*(r-20)]],'#f7b27a')}
    if(e<0){const x=lerp(860,-420,clamp(-e/.6));nho(x,540,0,520,'#fff3c0',40);mv(3,x,540,.62,T*14)}else{const k=clamp(sl/.2);glow(940,540,420*(1-k*.5),'#fff3c0',.8*(1-k*.6));for(let i=0;i<90;i++){const w=(rand(i)-.5)*1.1,R=(80+520*rand(i+4))*k;const x=950+cos(w)*R,y=540+sin(w)*R*1.1;poly([[x-10,y-4],[x+22*(1-k*.4),y+w*20],[x-10,y+4]],['#fff7d0',VG,CT,'#ff5a2a'][i%4]);dot(x,y,4+7*rand(i+7)*(1-.4*k),['#fff7d0',VG,CT,'#ff5a2a'][i%4])}}done();
    if(z>0)for(let i=0;i<40;i++){const w=rand(i)*TAU,R=(200+700*rand(i+3))*outCubic((e-.9)/2);mv(i,700+cos(w)*R,540+sin(w)*R*.7,.4+.6*rand(i+5),T*2+i)}done();vignette(.35)}},
'co-y'(s){const a=s.at('Four countries')-.1,k=s.at('blown up')-.05,b=s.at('In two thousand')-.12,c=s.at('one hundred fifty-five')-.15;
  if(s.t<b){const u=s.t/b;bg('#161a3e','#3c2f66','#b85a6a');stars({n:150});vanh({b:'dem',y:930,spin:0,seed:71,R:2400,atm:1,den:1,may:.6});
    const K=[[330,360],[770,200],[1190,230],[1610,380]],G=[[120,980],[640,950],[1300,950],[1810,980]];K.forEach(([x,y],i)=>{const t0=a+i*.24,t1=k+i*.26,q=clamp((s.t-t0)/(t1-t0)),e=s.t-t1;if(e<0){vt([2,4,5,3][i],x+20*sin(T*.7+i),y,.62,.1*sin(T+i));if(q>0){const pp=t=>quad(G[i],[lerp(G[i][0],x,.15),lerp(G[i][1],y,.75)],[x,y],t),n=14;for(let j=0;j<n;j++){const A=pp(q*j/n),B=pp(q*(j+1)/n);line(A[0],A[1],B[0],B[1],alpha('#ffe9c8',.15+.75*j/n),6+12*j/n)}const h=pp(q);glow(h[0],h[1],70,'#ffd98a',.9);dot(h[0],h[1],10,'#ffffff')}}
      else{const n=14;for(let j=0;j<n;j++){const A=quad(G[i],[lerp(G[i][0],x,.15),lerp(G[i][1],y,.75)],[x,y],j/n),B=quad(G[i],[lerp(G[i][0],x,.15),lerp(G[i][1],y,.75)],[x,y],(j+1)/n);line(A[0],A[1],B[0],B[1],alpha('#ffe9c8',.4*(1-clamp(e/2.4))),14)}glow(x,y,260*(1-clamp(e/1.2)*.6),'#ffb060',.9*exp(-e*1.4));for(let j=0;j<30;j++){const w=rand(j+i*40)*TAU,R=(40+190*rand(j+i*40+7))*outCubic(e/2.2);mv(j+i,x+cos(w)*R+e*22*(i<2?1:-1),y+sin(w)*R*.7,.13+.2*rand(j+3),T*2+j)}shock(x,y,e,{r:260,w:20,c:'#fff3c8',dur:.7})}});vignette(.35)}
  else{const u=s.t-b,L=s.d-b;// hội trường: rừng bàn tay giơ, nhiều màu áo, không cờ, không tên nước
    bg('#2f6f86','#1f4a68','#152f4c');const zm=inOut((s.t-s.at('to call for')+.3)/1.3);camera(960,lerp(lerp(820,560,inOut(u/2.4)),400,zm),lerp(lerp(1.45,1,inOut(u/2.4)),1.55,zm),0);for(let i=0;i<9;i++)poly([[960-120+i*30,-40],[960-90+i*30,-40],[i*260-60,560],[i*260-190,560]],'#4a92a822');g.beginPath();g.ellipse(960,330,520,190,0,0,TAU);fill('#3f8ca0');g.beginPath();g.ellipse(960,322,470,160,0,0,TAU);fill('#e9f3ee');// trên màn: vệ tinh trong vòng bảo vệ
    vt(2,1080,268,.62,.12*sin(T));{const q=clamp((s.t-s.at('to call for')+.1)/.45);for(let j=0;j<8;j++)line(780+j*22,420-j*13,802+j*22,407-j*13,alpha('#d8430f',.2+.1*j),6+j);at(966,308,1.03,.75);path('M-14 40V-20Q0-60 14-20V40Z','#3d4b63');poly([[-14,20],[-30,46],[-14,40]],CT2);poly([[14,20],[30,46],[14,40]],CT2);done();if(q>0){at(900,340,0,outBack(q));ring(0,0,92,CT2,15);line(-62,-62,62,62,CT2,15);done()}}
    const C=['#e2705a','#e6a83a','#4fae9a','#6a8fd8','#a56ac0','#d85a86','#8fae4a','#d9d2c0'];for(let r=0;r<5;r++){const y=640+r*125,sc=.62+r*.17,n=17-r*2;for(let i=0;i<n;i++){const id=r*20+i,x=960+(i-(n-1)/2)*(118+r*26)+(r%2)*40,dl=c-b+rand(id)*.8,ty=id%9===4?0:outBack((u-dl)/.4);bong(x,y+290*sc,sc,mix(C[(id*5)%8],'#12263c',.5-.1*r),{tay:clamp(ty,0,1.1),q:5*sin(T*2+id)})}}
    tag(960,570,'155',{p:s.on('one hundred fifty-five',.4),size:130,b:CT,c:MUC});done();vignette(.3)}},
'ne-nhau'(s){const a=s.at('In one year')-.1,b=s.at('moved aside')-.1,n=clamp((s.t-a)/(s.at('three hundred fifty')+1.1-a)),lac1=t=>sin(t*2.1)+.45*sin(t*3.7+1),v=lac1(s.t),rl=-.16*cos(s.t*2.1)*1.2;
  if(s.t<b){// ngôi thứ nhất từ mũi một vệ tinh
    bg('#f7a35c','#d8587a','#5a3a86');at(960,540,rl);g.translate(-960,-540);sun(1240-v*170,360,120,{halo:3.4});vanh({b:'hoang',y:690,x:960-v*140,spin:-T*.1,seed:81,R:1900});const VX=960-v*150,VY=430;
    for(let i=0;i<30;i++){const w=rand(i)*TAU,q=frac(rand(i+4)+T*1.3);line(VX+cos(w)*(80+1200*q*q),VY+sin(w)*(80+900*q*q),VX+cos(w)*(80+1200*q*q+130*q),VY+sin(w)*(80+900*q*q+100*q),alpha('#fff3d8',.7*q),2+6*q)}
    for(let i=0;i<9;i++){const q=frac(i/9+s.t*.62),z=pow(q,3.2),sd=i%2?1:-1,x=VX+sd*(60+1500*z)+(rand(i)-.5)*300*z,y=VY+(rand(i+3)-.35)*760*z;mo(clamp(q*4),()=>{i%3===0?vt(i,x,y,.08+2.7*z,T*.6+i,{song:0}):mv(i,x,y,.08+4.6*z,T*3+i)})}done();
    // mũi vệ tinh và hai cánh pin ở mép dưới khung
    at(960-v*60,1120,rl*1.7);pin(-620,-40,560,250,.1,{n:6});pin(620,-40,560,250,-.1,{n:6});path('M-250 160V-60Q0-260 250-60V160Z','#f1ede2');path('M40-158Q180-130 250-60V160H60Z','#bdb7a8');box(-60,-96,120,60,MUC,20);dot(0,-66,15,'#8ff2ff');if(abs(v)>.7){const d=v>0?-1:1;at(d*250,-10,d*PI/2,1.2);flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff']});done()}done()}
  else{const u=s.t-b;bg('#1c5f78','#174466','#122a50');stars({n:80,dx:-T*200});camera(960,540,1.02,-.06);// từ trên xuống: từng hàng vệ tinh lách sang bên như đàn cá
    for(let i=0;i<9;i++)line(-100,120+i*120,2020,120+i*120,'#2f7f9a',4);for(let i=0;i<7;i++){const x=((i*330+T*-420)%2300+2300)%2300-190,y=[180,420,660,900,300,780,540][i];mv(i,x,y,1.5,T*3+i);nho(x+20,y,PI,220,CT3,14)}
    for(let r=0;r<5;r++)for(let i=0;i<9;i++){let x=((i*250+r*120+T*190)%2250+2250)%2250-160,y=120+r*216;for(let j=0;j<7;j++){const X=((j*330+T*-420)%2300+2300)%2300-190,Y=[180,420,660,900,300,780,540][j],d=hypot((x-X)*.55,y-Y);if(d<170)y+=(y>=Y?1:-1)*(170-d)*.75}at(x,y,0,.82);vt(2+(r%2)*2,0,0,.8,PI/2);done()}done()}
  const e=350000*n;at(960,s.t<b?150:930);box(-330,-92,660,176,MUC,28);const t=String(round(e/10)*10).padStart(6,'0');for(let i=0;i<6;i++){box(-306+i*103,-70,95,132,'#fff6dc',12);text(-258+i*103,-2,n>=1?'350000'[i]:t[i],104,{c:i<3?MUC:CT2,w:900})}done();vignette(.25)},
'khong-ne'(s){const b=s.at('Everybody else')-.15,z=inOut((s.t-b)/1.2),u=s.t/s.d;bg('#f6d49a','#f0a488','#a86aa0');sun(330,240,110,{halo:3.2});clouds(5,{y0:560,y1:1000,c:'#ffe9d0',a:.55,s:1.6});
  camera(lerp(1080,960,z),lerp(560,540,z),lerp(1.35,.8,z),lerp(.04,-.02,z));const X=960,Y=560;// dòng vệ tinh nhỏ rẽ đôi quanh tầng tên lửa ngủ
  const M=(i)=>{const q=frac(rand(i)+T*.13),x=lerp(2500,-600,q),l=(rand(i+5)-.5)*2,y0=Y+l*250,g0=exp(-pow((x-X)/620,2)),y=y0+(l>=0?1:-1)*g0*(300-abs(l)*70);return[x,y,l]};for(let i=0;i<84;i++){const[x,y,l]=M(i);if(y<Y)mo(z*.7+.3,()=>vt(2+i%4,x,y,.42+.2*rand(i+3),PI/2+(l>=0?1:-1)*.3*cos((x-X)/300)*exp(-pow((x-X)/700,2))))}
  tang(X+8*sin(T*.8),Y+10*sin(T*1.1),1.18,-.05+.02*sin(T*.7),{ngu:1});for(let i=0;i<84;i++){const[x,y,l]=M(i);if(y>=Y)mo(z*.7+.3,()=>{vt(2+i%4,x,y,.42+.2*rand(i+3),PI/2)})}done();vignette(.2)},
'kessler'(s){const a=s.at('A crash makes')-.1,b=s.at('The pieces make')-.1,c=s.at('Today it is')-.1;
  // từ trên xuống: mặt bàn kính như bầu trời, bóng hai người cúi nhìn
  bg('#6a4a3a','#4f362c');for(let i=0;i<14;i++)box(-40+i*150,-20,8,1120,'#3f2a22');const zk=inOut((s.t-b+.1)/1.5)*(1-inOut((s.t-c+.1)/1.3));camera(960,lerp(540,500,zk),lerp(lerp(1.18,1,inOut(s.t/3)),1.62,zk),.03*sin(T*.3)-.08*zk);
  for(const[x,y,w,C]of[[120,250,-.5,'#e9e0cc'],[1640,120,.35,'#f1e8d4'],[1720,800,-.2,'#e9e0cc'],[150,830,.3,'#f1e8d4']]){at(x,y,w);box(-120,-160,240,320,'#0000002a',6);box(-128,-170,240,320,C,6);for(let i=0;i<6;i++)box(-104,-140+i*40,190-30*(i%3),10,'#b8a888',4);if(x<1000)curve(-90,130,-10,120,90,40,CT2,7);done()}
  dot(976,568,520,'#00000044');dot(960,540,512,'#b98a4a');dot(960,540,484,'#0f2348');clip(()=>g.arc(960,540,484,0,TAU),()=>{g.fillStyle=rgrad(960,540,40,500,'#2f6fa0','#16325f','#0d1d40');g.fillRect(400,0,1200,1100);stars({n:110});for(let i=1;i<5;i++)ring(960,540,i*104,'#5fa8cc33',4);dot(960,540,46,'#3fa6d8');dot(948,530,20,'#6fd08a');
    // cây va chạm: 1 → 3 → 9 → 27
    const gd=[s.t-.7,s.t-a,s.t-b,s.t-b-.9],nut=(g0,i)=>{if(g0<0)return[960,-60];const R=[0,190,310,430][g0],n=pow(3,g0),w=-PI/2+(i+.5)/n*TAU+(g0?0:0)+T*.03;return g0===0?[960+140*cos(-.6),540-240]:[960+cos(w)*R,540+sin(w)*R]};
    const goc=[960,300];for(let g0=3;g0>=1;g0--){const e=gd[g0];if(e<0)continue;const n=pow(3,g0);for(let i=0;i<n;i++){const A=g0===1?goc:nut(g0-1,floor(i/3)),B=nut(g0,i),k=outCubic((e-.12*rand(i+g0*9))/.6),P=[lerp(A[0],B[0],k),lerp(A[1],B[1],k)];line(A[0],A[1],P[0],P[1],alpha([VG,CT3,CT,'#ff5a3c'][g0],.75),9-g0*2);mv(i+g0,P[0],P[1],[0,.62,.44,.3][g0],T*1.5+i)}if(e<.7)for(let i=0;i<n/3;i++){const A=g0===1?goc:nut(g0-1,i);shock(A[0],A[1],e,{r:130,w:12,dur:.6,c:'#fff3c8'});glow(A[0],A[1],90,'#ffd98a',.9*(1-e/.7))}}
    if(s.t<a){const e=clamp(s.t/a);mv(3,lerp(560,930,e),lerp(220,296,e),.7,T*2);mv(4,lerp(1400,990,e),lerp(170,304,e),.7,-T*2)}});
  ring(960,540,484,'#e6b868',14);save();fade(.4);ring(960,540,440,'#ffffff',22,-2.7,-2.1);done();
  // hai người chỉ là bóng: vai, đầu, tay chỉ
  for(const[x,y,w,C,h]of[[430,1040,.35,'#2a3a5c',0],[1530,1010,-.5,'#5a2f3c',1]]){at(x+6*sin(T+h),y,w,1.5);path('M-170 90C-170-30-90-80 0-80C90-80 170-30 170 90Z',C);const tx=h?-150-40*s.on('The pieces make',.6):150,ty=-210+10*sin(T*2+h);limb(h?-96:96,-10,tx,ty,120,120,h?-1:1,C,46);dot(tx,ty,24,h?'#c98a64':'#e8b48c');oval(0,-52,74,80,h?'#3a2620':'#d9d4cc');oval(0,-46,50,50,h?'#4f362c':'#c4bdb2');done()}done();
  tag(400,150,'1978',{p:s.on('nineteen seventy-eight',.4,.3)*(1-smooth((s.t-b+.3)/.3)),size:96,b:CT,c:MUC});vignette(.4)},
'ban-phim'(s){const h=s.at('One hit')-.05,h2=s.at('then ten')-.05,h3=s.at('then a thousand')-.05,c=s.at('closed')-.35,e=s.t-c,[sx,sy]=shake(s.t<h?0:s.t<h2?10:s.t<h3?18:26*(e>0?exp(-max(0,e-.3)*3)*1.5:1)),n=s.t<h?0:s.t<h2?1:s.t<h3?10:clamp((s.t-h3)/.9)*70+10;
  bg('#4a0f24','#c8321e','#ff8a2a','#ffd27a');at(960+sx,540+sy,.03*sin(T*2.2)*(n>5?1:.2),1.06+.05*sin(s.t*1.3));g.translate(-960,-540);sun(1330,640,150,{halo:3.4,c:'#ffd84a'});for(let i=0;i<6;i++)mo(.55,()=>cloud(frac(rand(i)+T*.09)*2500-300,150+rand(i+3)*380,1.5+rand(i),'#7a1f26'));
  if(s.t<h+.05){const u=clamp(s.t/h);for(const d of[-1,1]){const x=960+d*lerp(760,60,u*u),y=300-lerp(150,0,u);nho(x,y,d>0?PI-.2:.2,460,'#ffe48a',60);d>0?kos(x,y,lerp(.7,1.05,u),-1.7,{mat:0,can:.3}):iri(x,y,lerp(.7,1.05,u),1.7,{mat:0})}}
  // nổ dây chuyền: 1, 10, 1.000; mọi thứ quá tay
  for(let i=0;i<n;i++){const t0=i===0?h:i<10?h2+(i-1)*.05:h3+(i-10)/78,q=s.t-t0;if(q<0)continue;const x=i===0?960:90+rand(i*3.3)*1740,y=i===0?300:60+rand(i*5.7)*520,L=.55+.35*rand(i),k=frac(q/(1.1+rand(i))),qq=q<1.1?q:k*1.2,R=(i===0?330:i<10?200:120+80*rand(i))*(.8+.3*L);const f=clamp(qq/.14),a=exp(-qq*2.2);glow(x,y,R*1.6*f,'#fff0a0',.8*a);nhanh(x,y,R/70*f*(.6+a*.6),qq<.12?'#ffffff':i%2?'#ffe07a':'#ff9a3a');if(qq<1)for(let j=0;j<7;j++){const w=rand(i*9+j)*TAU,D=R*1.5*outCubic(qq);line(x+cos(w)*D*.7,y+sin(w)*D*.7,x+cos(w)*D,y+sin(w)*D,'#fff1c0',8*(1-qq))}}
  if(n>5)for(let i=0;i<16;i++){const q=frac(T*.9+rand(i)),x=rand(i+8)*2100-60,y=-80+q*980;poly([[x,y],[x-190,y-330],[x+16,y-8]],'#ffd97a99');mv(i,x,y,.9,T*8+i)}
  thiTran({c:['#7a2f30','#5a2030'],den:1,la:'#6a3030',cao:.35});// người chạy tán loạn, quá tay như phim
  for(let i=0;i<5;i++){const d=i%2?1:-1,x=((i*430+d*s.t*(n?430:40)+300)%2300+2300)%2300-190;if(n)bong(x,1010+10*abs(sin(T*12+i)),.62,'#2a0d1c',{tay:1});else bong(x,1010,.62,'#2a0d1c')}hills(1040,'#38101f',{amp:14,seed:2});done();
  // tấm cửa cuốn sập xuống che kín trời
  if(e>-.02){const y=-60+780*(e<.3?inCubic(e/.3):1-.03*sin((e-.3)*30)*exp(-(e-.3)*6)),A=960;box(-40,-900,2000,900+y,'#5b6472');for(let i=0;i<24;i++){const yy=y-34-i*62;if(yy<-80)break;box(-40,yy,2000,46,i%2?'#8b95a3':'#99a3b0');box(-40,yy+34,2000,12,'#4c5562')}box(-40,y-14,2000,40,'#2c323e',6);for(let i=0;i<20;i++)poly([[i*104-20,y-14],[i*104+30,y-14],[i*104+4,y+26],[i*104-46,y+26]],VG);at(A,y-250,-.04+.02*sin(T*5));box(-220,-110,440,220,CT2,20);box(-204,-94,408,188,'#fff1d6',12);dot(0,0,72,CT2);box(-50,-14,100,28,'#fff1d6',4);done();for(let i=0;i<14;i++)puff(i*150,y+20,e-.28,{r:130,c:'#ffd9b0',seed:i,dur:1.1})}
  // hai dải đen kiểu phim
  box(0,0,W,96,'#050308');box(0,H-96,W,96,'#050308');vignette(.35,'#2a0010')},
'ban-that'(s){const o=inOut((s.t-.25)/.9),a=s.at('It takes decades')-.2,b=s.at('That does not')-.1,yr=max(0,s.t-a),k=clamp(yr/(s.d-a)),nam=k*8,mua=frac(nam),tu=min(3,floor(mua*4)),ph=frac(mua*4),W4=[0,0,1,0],lp=(A)=>lerp(A[tu],A[(tu+1)%4],smooth((ph-.55)/.45)),thu=lp([0,0,1,0]),dong=lp([0,0,0,1]);
  // đúng khung hình của ban-phim, nhưng trời xanh, mùa nối mùa, chẳng ai ngẩng lên
  bg(mix('#7cc4ea',dong>.5?'#a9c4dc':'#8fd0ea',.5),mix('#c4e8f2','#e4ecf2',dong),mix('#fff3d4','#f6e0c4',thu));at(960,540,0,1.0+.03*s.p);g.translate(-960,-540);sun(1330,300+30*sin(nam*TAU),84,{halo:2.8});clouds(6,{y0:120,y1:420,sp:.05,c:'#ffffff',a:.85,seed:9});
  // một mảnh vỡ trôi thật chậm qua cả cảnh; một chớp nhỏ xa tít
  const x=lerp(260,1500,s.p),y=lerp(250,190,s.p);nho(x,y,-.05,220,'#ffffff',12);mv(3,x,y,.62,s.t*.35);const f=s.t-s.at('maybe centuries')-.2;if(f>0){glow(610,150,60*exp(-f*1.6)+.1,'#ffffff',exp(-f*1.6));for(let i=0;i<5;i++){const q=clamp(f/6);dot(610+(i-2)*46*q*1.6,150+(rand(i)-.5)*50*q,4,'#6a86a8')}}
  thiTran({tuyet:dong,mua:thu,cao:.35+.75*k,doi:k});
  // cặp người trên ghế băng già đi, cây lớn dần
  box(985,962,250,14,'#8a5a3c',4);for(const d of[1000,1210])box(d,972,12,40,'#5a3a2c');const bac=k;folk(1,1060,1010,.8,{pose:'sit',look:[.5,.3],smile:.6,c:{hair:mix('#1c123b','#e6e2ee',bac)}});folk(2,1160,1010,.8,{pose:'sit',dir:-1,look:[.5,.3],smile:.6,c:{hair:mix('#7a2d4d','#efe6ea',bac)}});
  const w=frac(nam*.5+.1);folk(3,lerp(-100,2000,w),1036,.72,{pose:'walk',look:[.9,.4],smile:.5,sp:1.1});hills(1050,mix('#4f9a5a','#eef4f8',dong),{amp:10,seed:2});
  if(dong>.05)for(let i=0;i<60;i++)mo(dong,()=>dot(frac(rand(i)+.02*sin(T+i))*1940,frac(rand(i+4)+T*(.08+.05*rand(i)))*1100,4+4*rand(i),'#ffffff'));if(thu>.05)for(let i=0;i<16;i++)mo(thu,()=>oval(840+(rand(i)-.5)*420+60*sin(T*2+i),780+frac(rand(i+2)+T*.3)*240,11,6,'#e88a3a',T*2+i));done();
  if(o<1){box(0,-96*o,W,96,'#050308');box(0,H-96+96*o,W,96,'#050308')}vignette(.1)},
'mo-hinh'(s){const a=s.at('For about fifty')-.1,b=s.at('Then it began')-.1,k=clamp((s.t-a)/(b-a)),m=clamp((s.t-b)/(s.d-b-.5)),z=inOut((s.t-a+.4)/1.4);
  bg('#7f78c8','#c79bd2','#ffd3b8');sun(1600,230,90,{halo:3});clouds(4,{y0:90,y1:260,a:.7});camera(lerp(620,960,z),lerp(700,540,z),lerp(1.55,1,z),0);
  hills(800,'#b98cc0',{amp:36,seed:31});hills(860,'#9a72b0',{amp:22,seed:32});box(-900,910,3700,700,'#7f5c9c');
  // bãi phóng bỏ hoang: giàn phóng thành giàn hoa
  poly([[180,920],[1040,920],[1120,1010],[100,1010]],'#b9b39c');for(let i=0;i<6;i++)line(230+i*150,920,200+i*170,1010,'#8f8a76',5);for(let i=0;i<9;i++)curve(180+i*110,980,190+i*110,950,210+i*110,930,'#3f8a4a',7);
  for(let i=0;i<7;i++){box(760,320+i*86,130,12,'#a86a4a');line(760,332+i*86,890,406+i*86,'#a86a4a',7)}line(766,300,766,920,'#8a5038',16);line(884,300,884,920,'#8a5038',16);
  at(520,900,-.02);box(-70,-470,140,470,'#e6e2d6',12);box(16,-470,54,470,'#bdb8aa',10);path('M-70-470C-60-580-20-630 0-650C20-630 60-580 70-470Z','#d98a5a');path('M0-650C20-630 60-580 70-470H20Z','#b3683f');for(const d of[-1,1])poly([[d*70,-110],[d*140,0],[d*70,0]],'#d98a5a');box(-70,-330,140,40,'#7fa8a0');
  // dây leo mọc theo thời gian
  const L=clamp(.35+s.t/s.d);for(let j=0;j<5;j++){const pts=[];for(let i=0;i<=20*L;i++)pts.push([sin(i*.55+j*1.3)*(80-j*3),-i*30]);if(pts.length>2){smoothPts(pts,false);pen(j%2?'#3f8a4a':'#5aa65a',10);pts.forEach(([x,y],i)=>{oval(x+12,y,16,8,'#5fb765',.6);if(i%3===j%3)for(let q=0;q<5;q++)dot(x+cos(q*1.257)*9,y+sin(q*1.257)*9,7,['#ff8fa8','#ffffff',VG][j%3])})}}done();for(let i=0;i<3;i++){const x=1180+i*170,y=960+i*22;at(x,y,0,i%2?.8:-.8,.8);for(const d of[-44,40])box(d-7,-40,14,44,'#7a6a5a',4);path('M-70-80C-60-110 60-112 74-70L60-30H-60Z','#c9a27a');path('M56-70L92-130L112-122L84-52Z','#c9a27a');const h=.1*sin(T*1.6+i);at(104,-126,h);oval(12,4,28,16,'#c9a27a');dot(20,0,4,MUC);path('M-6-12L-14-44M4-14L10-46','#8a6a4a',6);done();done()}
  // dòng rác trên trời chính là đồ thị: ngang phẳng, rồi cong lên
  const F=t=>{const x=lerp(150,1840,t),y=t<.56?470+7*sin(t*40):470-330*pow((t-.56)/.44,1.9);return[x,y]},pr=k*.56+m*.44;if(z>.3){save();fade((z-.3)*1.5);line(150,600,1840,600,'#4a3a6a66',5);for(let i=0;i<9;i++)line(150+i*189*1.118,590,150+i*189*1.118,610,'#4a3a6a88',5);done();for(let i=0;i<130;i++){const t=i/130;if(t>pr)break;const[x,y]=F(t),d=t<.56?1:1+(t-.56)*9;for(let j=0;j<(t<.56?1:3);j++)mv(i+j,x+(rand(i+j*40)-.5)*20,y+(rand(i*3+j)-.5)*34*d,.24+.1*rand(i+j),T+i,{sang:t>.56?1:0})}const h=F(pr);glow(h[0],h[1],100,m>0?'#ff8a4a':'#ffffff',.8)}
  done();tag(560,680,'50 years',{p:s.on('about fifty years',.4),size:76,b:MUC,c:'#fff1d6'});vignette(.12)},
'cai-cay'(s){const a=s.at('once every')-.4,b=s.at('and sit in')-.1,k=clamp((s.t-a-1.1)/(b-a-.9)),lon=inOut(k),f1=s.t-.55,f2=s.t-(s.d-1.1);
  const ng=frac(k*5),nite=k>0&&k<1?.35+.35*cos(ng*TAU):0;bg(mix('#ffd08a','#2f3f7c',nite),mix('#ffb0a0','#6a5a9a',nite),mix('#ffe6c0','#c98aa0',nite));sun(lerp(300,1650,frac(.18+k*5)),420-190*sin(frac(.18+k*5)*PI),80,{halo:3});clouds(5,{y0:110,y1:330,c:'#fff4e4',sp:.006+.02*(k>0&&k<1),a:.8});
  for(const[f,x,y]of[[f1,1380,190],[f2,520,170]])if(f>0){glow(x,y,240*exp(-f*1.5)+1,'#ffffff',exp(-f*1.2));nhanh(x,y,1.5*exp(-f*1.7),'#ffffff');for(let i=0;i<12;i++){const w=rand(i)*TAU;dot(x+cos(w)*110*outCubic(f/2),y+sin(w)*70*outCubic(f/2),6*(1-clamp(f/3)),'#fff3c8')}}
  hills(760,'#e59a72',{amp:40,seed:41});camera(960,lerp(660,540,lon),lerp(1.3,1,lon),0);path('M-600 1000C200 760 900 740 1300 800C1800 860 2300 920 2600 1000V1700H-600Z','#8fbf6a');path('M-600 1040C300 830 900 800 1300 850C1800 910 2300 960 2600 1040V1700H-600Z','#73a95a');
  const X=900,Y=842;if(s.t>a+.2){softShadow(X+60*lon,Y+16,60+330*lon,14+30*lon,.35);tree(X,Y,lerp(.1,2.25,outBack(clamp((s.t-a-.3)/.5)*.25+lon*.75)*1),{seed:7,c:mix('#6fd06a','#3f9f58',lon)})}
  // đứa trẻ trồng cây → lớn lên → ngồi dưới bóng
  const sc=lerp(.72,1.18,lon),ngoi=s.t>b;if(!ngoi)folk(3,X-190,Y+22,sc,{look:s.t<a?[.7,-.9]:[.8,.6],smile:.8,open:s.t<a?.3:0,lean:s.t>a&&k<.2?.25:0,rh:s.t>a?[86,-20+20*sin(T*9)*(k<.25)]:[60,-60],hold:()=>{if(s.t>a&&k<.6){box(-20,-10,40,30,'#8fa8b8',6);line(20,0,44,-14,'#8fa8b8',7);if(k<.3)for(let i=0;i<4;i++){const q=frac(T*1.4+i/4);dot(48+16*q,-8+70*q*q,5,'#6fc8f0')}}}});else{folk(3,X+110,Y+26,1.18,{pose:'sit',dir:1,look:[.4,.1],smile:.9,shut:f2>0?0:undefined,rh:[46,-46],hold:()=>{box(-26,-30,52,38,'#e2513a',4);box(-20,-26,40,30,'#fff1d6',3)}});}
  for(let i=0;i<9;i++){const x=200+i*200+40*rand(i),y=930+60*rand(i+3);for(let j=0;j<5;j++)dot(x+cos(j*1.257)*8,y+sin(j*1.257)*8,6,i%2?'#fff':'#ffd23f')}done();grass(1100,'#4f8a48',{n:80,h:100});vignette(.15)},
'ta-van-phong'(s){const b=s.at("In Europe's newest")-.1,c=s.at('much earlier')-.1,z=inOut((s.t-b)/1.2),k=inOut((s.t-c+.2)/.8);bg('#1d8fae');
  // từ trên cao: bờ biển dài đầy bệ phóng, cột khói cùng vươn về phía ta
  camera(960,lerp(560,640,z),lerp(1.12,1,z),-.05);bg('#1d93b0','#1f7fa6');for(let i=0;i<26;i++)oval(rand(i)*2100-90,rand(i+4)*1100,120,9,'#6fd0dc55');const bo=i=>[i*230-300,620+110*sin(i*1.1)+60*sin(i*2.3)];const pts=[];for(let i=0;i<12;i++)pts.push(bo(i));const ve=(d,c)=>{g.beginPath();g.moveTo(-600,1700);g.lineTo(-600,bo(0)[1]+d);for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[i+1]||p;g.quadraticCurveTo(p[0],p[1]+d,(p[0]+q[0])/2,(p[1]+q[1])/2+d)}g.lineTo(2600,1700);g.closePath();fill(c)};g.lineJoin='round';ve(-46,'#6fdad0');ve(-16,'#ffeab8');ve(20,'#e8c98a');ve(60,'#7fbf72');ve(170,'#5fa65e');for(let i=0;i<40;i++)tree(rand(i)*2200-140,900+rand(i+4)*300,.28,{seed:i,c:'#3f8a50'});
  for(let i=0;i<13;i++){const x=-60+i*170,y=640+110*sin((x+300)/230*1.1)+60*sin((x+300)/230*2.3)+70,t0=.0+rand(i)*1.4+(i%3)*.5,q=(s.t+.9-t0)*.5,f=frac(max(0,q)),h=f;box(x-44,y-14,88,58,'#c9c4b4',8);dot(x,y+14,24,'#8f8a7c');if(q>0){const X=x+(x-960)*.55*h,Y=y-820*h,sc=.28+.75*h;for(let j=0;j<16;j++){const v=j/16*h;mo(.92*(1-(h-v)*.55),()=>dot(x+(x-960)*.55*v+10*sin(j+T*2),y-820*v,(14+36*v)*(1+.5*(h-v)),j%2?'#ffffff':'#e6eef2'))}at(X,Y,(x-960)*.00035,sc);at(0,92,PI,.9,1.1);flame(0,0,.8,{seed:i});done();rocket(0,0,1,0,{fire:0,a:[CT2,'#2f7f9a','#d99a2c'][i%3]});done()}}done();
  // đường cong tăng tự chạy bị kéo về phía ta
  if(z>0){save();fade(z);const xs=lerp(1180,420,k),D=(o,cl,w,al)=>{save();fade(al);g.beginPath();for(let i=0;i<=60;i++){const x=120+i*28,t=max(0,(x-o)/1700),y=880-1500*pow(t,1.5);if(y<120)break;i?g.lineTo(x,y):g.moveTo(x,y)}pen(cl,w);done()};line(120,900,1810,900,'#ffffffcc',9);line(120,900,120,140,'#ffffffcc',9);D(1180,'#ffffff',10,.4);D(xs,'#7a1a10',30,.35);D(xs,'#ff5a2a',20,1);if(k>0&&k<1)arrow(1180,840,lerp(1180,470,k),840,VG,20,1);glow(xs,880,90,'#ffd98a',.8);dot(xs,880,20,'#ffffff');done()}vignette(.2)}
});
const sign2=v=>v<0?-1:1;

// ==== src/70-don.js
// ===== CHƯƠNG 7: CÁCH SỬA, RỒI KHÉP BIÊN BẢN =====
KZ.enter({'do-cao':{type:'push',dir:'up',len:.6},'bay-phan-muoi':{type:'zoom',len:.6,x:1100,y:200},'nam-nam':{type:'wipe',dir:'left',len:.55},'chuyen-cuoi':{type:'iris',len:.55,x:700,y:420},'xe-cuu-ho':{type:'cut'},'luoi-lao':{type:'push',dir:'left',len:.5},'nhat-15m':{type:'wipe',dir:'right',len:.55},'trung-quoc':{type:'zoom',len:.6,x:960,y:520},'chau-au':{type:'wipe',dir:'down',len:.55},'nam-muoi':{type:'push',dir:'up',len:.55},'viet-bien-ban':{type:'zoom',len:.6,x:960,y:860},'vet-sang':{type:'push',dir:'down',len:.7},'oc-quay-lai':{type:'wipe',dir:'left',len:.55},'thong-duong':{type:'zoom',len:.7,x:960,y:540}});
// xe cứu hộ quỹ đạo: thân cam, cần cẩu, đèn xoay; gốc giữa thân, đầu hướng phải
function xeKeo(x,y,s,rot=0,o={}){const {phut=0,mat=1,look=[.5,0],moc=[330,60],c=CT,c2=CT2}=o;at(x,y,rot,s);if(phut){at(-250,10,-PI/2,1.1,1.6*phut);flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff']});done()}
  for(const d of[-1,1])pin(-90,d*180,210,120,0,{n:4});line(-90,-120,-90,120,THEP2,12);path('M-240-60L-180-40V60L-240 80Z','#4c5a6c');box(-190,-90,300,180,c,28);box(-190,30,300,60,c2,24);box(-190,-10,300,24,KEM);for(let i=0;i<6;i++)poly([[-180+i*50,-10],[-156+i*50,-10],[-170+i*50,14],[-194+i*50,14]],MUC);
  path('M110-84H170C210-80 236-40 240 0V84H110Z',lite(c,.12));path('M130-64H168C194-60 212-34 216-4H130Z','#bfeef5');path('M130-64H150L132-4H130Z','#ffffff');if(mat){eyes(176,-34,15,{gap:2.5,look,seed:4,bc:MUC});mouth(186,40,26,{smile:.6,c:MUC})}
  const q=T*5;glow(-20,-118,120+60*abs(cos(q)),'#ffb02e',.35+.4*abs(cos(q)));box(-46,-122,52,34,VG,10);box(-46+26*(1+cos(q))*.5,-122,18,34,'#fff6c8',6);box(-60,-94,80,12,MUC,4);
  line(20,-90,170,-190,THEP2,20);line(20,-94,170,-194,THEP,8);line(170,-190,moc[0],moc[1]-70,'#2c3948',7);dot(170,-190,16,MUC);ring(moc[0],moc[1]-34,30,THEP,14,-PI*.5,PI*.9);done()}
// tàu bốn tay
function bonTay(x,y,s,o={}){const {mo=1,rot=0,rung=0}=o;at(x,y,rot,s);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const w=b<0?1.15:.75,ex=a*lerp(90,230,mo)*w,ey=(b<0?-40:60)-10,fx=a*lerp(60,150+40*b*0,mo)*w,fy=lerp(200,-190,1-rung)*(b<0?1:.8)+(rung?0:0)-(1-rung)*40;line(a*70,b<0?-30:40,ex,ey,b<0?'#7f8fa0':'#54708a',26);line(ex,ey,fx,rung?230+20*b:fy,b<0?'#7f8fa0':'#54708a',22);dot(ex,ey,17,CT);dot(fx,rung?230+20*b:fy,14,MUC)}box(-110,-80,220,190,'#eef1ee',18);box(30,-80,80,190,'#b9c4cc',16);box(-110,-20,220,22,CT);for(const d of[-1,1])box(d*150-60,20,120,70,'#2c6fd2',6);eyes(-10,40,18,{gap:2.6,seed:6,look:[0,-.6],mood:rung,bc:MUC});mouth(-10,80,26,{smile:rung?-.5:.5,c:MUC});done()}
KZ.film({
'do-cao'(s){const a=s.at('Below six hundred')-.15,b=s.at('At eight hundred')-.2,z=inOut((s.t-b)/1.5),z0=inOut((s.t-a)/1.1),Y0=lerp(lerp(560,960,z0),-520,z),k=lerp(lerp(.62,1.05,z0),1.05,z);
  // mặt cắt đứng: tòa nhà không tường của bầu trời, máy là chiếc thang
  bg('#ffcf9a');camera(960,Y0,k,0);g.fillStyle=vgrad(-1200,1700,'#1a1c48','#3a3a80','#a85a8c','#f28a6a','#ffd08a','#ffe9c0');g.fillRect(-1200,-1400,4400,3200);for(let i=0;i<120;i++)dot(rand(i)*3400-700,-1300+1500*rand(i+4)**1.4,3+3*rand(i+2),'#ffffffaa');
  for(let i=0;i<110;i++){const u=rand(i+8),y=1500-1500*pow(u,.55);mo(.5,()=>dot(((rand(i)*3400+T*(20+30*rand(i)))%3400)-700,y,5+5*rand(i+1),'#fff6e4'))}for(let i=0;i<7;i++)mo(.7,()=>cloud(((rand(i)*3000+T*20)%3000)-500,1480+60*rand(i+3),2.2,'#fff4e2'));
  for(const[y,c]of[[1000,'#ffffff'],[520,'#ffffff'],[40,'#ffffff'],[-460,'#ffffff'],[-900,'#ffffff']]){save();fade(.5);box(-1200,y,4400,10,c);done();for(let i=0;i<9;i++)mo(.25,()=>box(-300+i*330,y+10,14,470,c))}
  // thang máy của thanh tra
  const ly=Y0+(z>0&&z<1?0:0)+90;line(300,-1400,300,1800,'#2a2f55',10);line(560,-1400,560,1800,'#2a2f55',10);box(280,ly-250,300,380,'#2a2f55',14);box(298,ly-232,264,344,'#ffe9b8',10);mu(430,ly+20,1.0,{chan:'dung',look:[.9,z>.5?-.1:.1],mood:z>.6?.5:0,smile:z>.6?-.1:.6,lh:[-80,-20],rh:[96,-60]});box(280,ly+108,300,26,CT,8);
  // tầng thấp: mảnh lún trong khí, đỏ lên rồi cháy
  for(let i=0;i<13;i++){const q=frac(rand(i)+T*(.16+.08*rand(i+2))),x=760+rand(i+4)*1050+q*240,y=560+q*960,h=smooth((q-.45)/.3);nho(x,y,1.3,140*h+40,h>.1?'#ff7a2a':'#ffffff',16*(.5+h));if(h>.1)glow(x,y,70*h,'#ffb04a',.8);mo(1-smooth((q-.85)/.15),()=>mv(i,x,y,1.35*(1-.6*h),T*1.5+i,{sang:h>.3?1:0}))}
  // tầng cao: nằm võng, ngủ, mạng nhện thời gian
  for(let i=0;i<4;i++){const x=840+i*300,y=-500+[0,470,30,440][i]-60,dx=10*sin(T*.9+i);line(x-140,y-170,x-96+dx,y,'#e9d9b0',7);line(x+140,y-170,x+96+dx,y,'#e9d9b0',7);if(i%2)kos(x+dx,y-58,.52,PI/2+.06*sin(T*.9+i),{can:.2,ngay:1});else tang(x+dx,y-44,.36,.05*sin(T*.9+i),{ngu:1});g.beginPath();g.moveTo(x-96+dx,y);g.quadraticCurveTo(x+dx,y+96,x+96+dx,y);pen(['#e2705a','#4fae9a','#e6a83a','#8a6cc0'][i],24)}
  done();tag(1580,170,'< 600 km',{p:s.on('Below six hundred',.4)*s.off('At eight hundred',.3,.2),size:88,b:CT2});tag(1580,170,'800 km',{p:s.on('At eight hundred',.4,-.5),size:88,b:MUC,c:'#fff1d6'});vignette(.15)},
'bay-phan-muoi'(s){const a=s.at('Of all the pieces')-.1,b=s.at('about seven in ten')-.1,c=s.at('About seven hundred')-.1,k=smooth((s.t-.2)/1.5);
  bg('#1b2458','#4a3f86','#c86a86','#ffb07a');stars({n:130});{const n=1-inOut((s.t-a+.6)/1.4),m=inOut((s.t-b+.3)/1.4),l=inOut((s.t-c+.2)/1.2);camera(lerp(960,lerp(1130,1330,l),m)-120*n,lerp(lerp(540,300,n),lerp(590,640,l),m),1.02+.28*n+.22*m+.25*l,-.05*n)}
  // mưa sao trên biển đêm
  for(let i=0;i<34;i++){const per=3.2+2*rand(i),q=frac(rand(i*3)+s.t/per),x=rand(i+5)*2300-100,y=-60+rand(i+8)*280,L=260+260*rand(i+2),e=clamp(q*2.6),f=1-smooth((q*2.6-.7)/1.0);if(f<=0||q>.7)continue;const w=2.2,X=x+cos(w)*L*e*1.5,Y=y+sin(w)*L*e*1.5;nho(X,Y,w,L*e*k,i%3?'#ffe9b0':'#ffb46a',9*f+2);glow(X,Y,46*f,'#fff3c8',.9*f);dot(X,Y,7*f,'#ffffff')}
  hills(660,'#3f3470',{amp:34,seed:61});water(680,vgrad(680,1080,'#5a4a8c','#232a5c'),{amp:8,line:'#ffd3a0'});for(let i=0;i<20;i++){const q=frac(rand(i)+T*.3);mo(.6*(1-q),()=>box(rand(i+3)*1900,700+rand(i+6)*330,10+60*q,5,'#ffe9b0',3))}
  // hải đăng bên trái, thanh tra trên thuyền gạch từng nhóm trên tờ khai
  at(170,760);path('M-150 60C-100-20 110-30 170 60Z','#2a2350');poly([[-50,0],[50,0],[34,-300],[-34,-300]],'#f3ead8');for(let i=0;i<2;i++)poly([[-46+i*5,-60-i*120],[46-i*5,-60-i*120],[43-i*5,-110-i*120],[-43+i*5,-110-i*120]],CT2);box(-44,-344,88,44,MUC,6);glow(0,-324,150,'#ffe08a',.8);box(-24,-338,48,34,'#ffe9a0',4);path('M-50-344L0-390L50-344Z',CT2);done();
  at(1010,870+10*sin(T*1.4),.03*sin(T*1.2),1);path('M-520-60H560C530 60 440 130 320 140H-330C-430 130-500 50-520-60Z','#e2513a');path('M-520-60H560L545-10H-510Z',KEM);path('M120 60H530C490 120 420 138 320 140H60Z','#b2362a');
    mu(-300,-130,1.35,{chan:'dung',look:s.t<a?[.2,-.9]:[.8,-.1],smile:.9,open:s.t<a?.4:.15,lh:[-120,s.t<a?-190:-40],rh:[128,-70],hold:()=>but(6,-20,.9,.7)});
    // mười nhóm mảnh: bảy nhóm được gạch
    at(210,-330,-.03);box(-330,-210,670,440,'#0b1c3055',20);box(-340,-224,670,440,'#a8642f',20);box(-322,-206,634,404,KEM,8);for(let i=0;i<10;i++){const x=-240+(i%5)*122,y=-104+floor(i/5)*190,p=clamp((s.t-b-i*.2)/.28),con=i>=7;box(x-52,y-78,104,156,con&&s.t>c?'#ffd08a':'#f0dfbb',10);mo(con?1:1-.65*p,()=>{for(let j=0;j<3;j++)mv(i+j*2,x+(j-1)*26,y+(j%2?-26:20),.4,i+j)});if(!con&&p>0)path(`M${x-40} ${y}l28 34l56-76`,'#2f9f6a',14*clamp(p*1.3))}done();done();
  water(960,vgrad(960,1080,'#2f2f6c','#191f48'),{amp:14,line:'#ffb98a',t:T*1.2});done();tag(1690,210,'7 / 10',{p:s.on('about seven in ten',.4)*(1-smooth((s.t-c)/.3)),size:104,b:'#2f8f6a'});tag(1620,230,'700',{p:s.on('About seven hundred',.4,-.1),size:104,b:CT,c:MUC});vignette(.2)},
'nam-nam'(s){const a=s.at('The old guideline')-.1,h25=s.at('twenty-five')-.6,b=s.at('The American regulator')-.1,h=s.at('now say five')-.05,e=s.t-h,z=inOut((s.t-b)/1.2);
  // con đường thẳng tắp giữa cánh đồng hoa cải, 25 cọc tiêu trước một vệ tinh chết
  bg('#58bfe6','#bfeaf0','#fff3cf');clouds(6,{y0:90,y1:300,sp:.01});{const t0=h25+.9,q=clamp((s.t-t0)/(h-t0)),X=((1500+2300*max(1,round((h-t0)/1.7))*q+190)%2300)-190,v=(X-1500)/960;sun(X,170+150*v*v,70,{halo:2.6})}hills(470,'#7cbf8a',{amp:40,seed:71});const [sx,sy]=shake(e>0?16*exp(-e*3):0);camera(960+sx,lerp(560,540,z)+sy,lerp(1.1,1,z)+.05*z*(1-exp(-max(0,s.t-b)*.4)),0);poly([[-600,480],[2600,480],[2600,1600],[-600,1600]],'#f2cf4a');for(let i=0;i<70;i++){const y=500+pow(rand(i),1.6)*600,p=(y-440)/500;dot(rand(i+4)*2400-240,y,9*p+2,i%2?'#ffe98a':'#d9a92a')}
  poly([[900,478],[1020,478],[1900,1300],[-60,1300]],'#6a7183');for(let i=0;i<9;i++){const p0=pow(i/9,2.2),p1=pow((i+.45)/9,2.2);poly([[956,480+820*p0],[964,480+820*p0],[964+30*p1,480+820*p1],[956-30*p1,480+820*p1]],'#f3f0e2')}
  const den=clamp((s.t-a-.5)/(h25+.9-a)),D=i=>{const p=1/(1+i*.24),x=960+(i%2?1:-1)*0+ (-560+ i*0)*p,y=480+470*p;return[x,y,p]};
  // vệ tinh chết ở cuối hàng chờ, sau đó tiến lên
  const lui=e>0?inOut(e/1.1):0,vz=e>0?lerp(25,5.6,lui):lerp(1.4,25,den),V=D(vz);
  for(let i=24;i>=0;i--){const[x,y,p]=D(i);if(min(24,floor(vz))===i)kosChet(V);const vao=clamp(den*26-i),bay=i>=5&&e>0?clamp((e-(24-i)*.028)/.9):0;if(vao<=0||bay>=1)continue;const w=bay*bay,sd=i%2?1:-1;coc(x+sd*900*bay*p+ (1-outBack(vao))*0,y-700*sin(bay*PI*.62)*p+(1-outBack(clamp(vao)))*-80,p*1.35*outBack(clamp(vao)),sd*bay*7);if(i<5&&e>1)glow(x,y-60*p,110*p,'#fff6c8',.4)}
  function kosChet([x,y,p]){softShadow(x+190*p,y,260*p,26*p,.35);kos(x+190*p,y-250*p,p*1.6,.04*sin(T),{can:.35,ngay:1})}
  // lá cờ hẹn giờ cạnh thanh tra
  const mv1=e>0?.5:0;mu(1530,850,1.7,{dir:-1,chan:'dung',look:[.8,-.1+.3*z],smile:e>0?.9:.3,open:e>0?.5:0,lh:[-110,-20],rh:e>-.3?[130,-150]:[110,-60],hold:()=>{line(0,60,0,-150,'#7a4a30',11);path(`M0-150Q50-${170+10*sin(T*6)} 110-146L104-76Q50-${96+10*sin(T*6+1)} 0-80Z`,CT)}});done();
  tag(420,190,'25',{p:s.on('twenty-five',.4,.3)*(e>0?1-smooth(e/.25):1),size:170,b:MUC,c:'#fff1d6'});tag(420,190,'5',{p:clamp((e-.2)/.4),size:210,b:CT,c:MUC});vignette(.1)},
'chuyen-cuoi'(s){const a=s.at('Go down')-.1,b=s.at('and become')-.1;
  if(s.t<a){const u=s.t/a;troi('ngoc',{c:['#ffd8a0','#f59a86','#7a5aa6'],n:50});sun(1580,560,90,{halo:3.4});vanh({b:'ngay',y:860,spin:T*.02,seed:91});for(let i=0;i<4;i++)iri(1120+i*230,300+90*(i%2)+12*sin(T*1.4+i),.5,.1,{tay:1,smile:.7,look:[-.9,.1],lh:[-150,-90+40*sin(T*7+i)],rh:[130,60]});
    // vệ tinh già, đồng hồ nhiên liệu còn chừa một vạch
    at(620,520+12*sin(T*1.6),-.12*smooth((u-.6)/.4),1.75);vtGia(u);done();at(1080,830,0,1);box(-250,-60,500,120,MUC,26);path('M-210 30C-230 6-190-30-196-44C-160-20-150 10-170 30Z',CT);for(let i=0;i<7;i++)box(-130+i*52,-34,42,68,i<1?mix('#ffb04a',CT,.5+.5*sin(T*7)):'#33465f',8);done();vignette(.2)}
  else if(s.t<b){const u=(s.t-a)/(b-a),[sx,sy]=shake(4+16*u);bg('#2a2a6a','#a8486c','#ff8a4a','#ffd98a');stars({n:60,a:.6*(1-u),dy:-T*300});vanh({b:'hoang',y:lerp(1010,820,u),spin:-T*.12,seed:92,R:1800});lao(.95,{n:36,a:.3+.3*u,sp:3,c:'#fff0c8',len:560});
    at(lerp(820,1010,u)+sx,lerp(430,560,u)+sy,.95+.08*sin(T*9),lerp(1.35,1.15,u));glow(60,0,420*u+80,'#ffb04a',.8);nho(150,0,0,900*u+80,'#ff9a4a',210*u+30);nho(140,0,0,620*u+60,'#fff0b0',120*u+20);at(0,0,-PI/2);vtGia(1,1-u*.8);done();g.beginPath();g.arc(-10,0,215,-1.15,1.15);pen(alpha('#fff3c8',.9*u),30);for(let i=0;i<14;i++){const q=frac(T*2.2+rand(i));mo((1-q)*u,()=>mv(i,-200-700*q,(rand(i+3)-.5)*330*(1+q),.5*(1-q*.6),T*6+i,{sang:1}))}done();vignette(.25)}
  else{const u=(s.t-b)/(s.d-b);bg('#1a2458','#4a4290','#c0708c');stars({n:170});// nhìn từ một bãi biển: một vạch sáng ngắn, rồi thôi
    const q=clamp(u*2.1),f=1-smooth((u-.5)/.35),A=[1500,110],B=[760,400],P=[lerp(A[0],B[0],q),lerp(A[1],B[1],q)];if(f>0){save();fade(f);nho(P[0],P[1],atan2(B[1]-A[1],B[0]-A[0]),720*q+20,'#fff0b0',16);glow(P[0],P[1],130,'#fff3c8',.9*(1-q*.5));dot(P[0],P[1],13,'#ffffff');done()}
    hills(700,'#3a3270',{amp:30,seed:93});water(720,vgrad(720,930,'#4a4a90','#2c3270'),{amp:7,line:'#d9b0c8'});path('M-60 960C500 880 1300 900 2000 840V1200H-60Z','#c79a86');path('M-60 1000C500 930 1300 950 2000 890V1200H-60Z','#e0b698');folk(0,520,985,1.05,{pose:'sit',look:[.5,-.9],smile:.8,open:.3});folk(3,650,990,.8,{pose:'sit',look:[.5,-.9],smile:.8,rh:[92,-210]});box(1300,960,130,18,'#e2513a',9);line(1360,960,1392,800,'#7a4a30',10);path('M1250 820C1290 720 1470 720 1530 850Z',CT);vignette(.3)}},
'xe-cuu-ho'(s){const a=s.at('For vehicles')-.1,b=s.at('you need')-.1,e=inOut((s.t-b+.5)/1.3);bg('#1d6f78','#1c4a66','#172c50');stars({n:140,dx:T*20});glow(1500,300,700,'#3fc0b0',.25);vanh({b:'ngoc',y:900,spin:T*.02,seed:101});
  // nhìn từ sau lưng thanh tra: Cosmos ngủ ở xa; rồi xe kéo tiến vào từ sát ống kính
  const z=inOut((s.t-a)/1);kos(lerp(1230,1380,z),lerp(380,400,z),lerp(1.05,1.25,z),.14*sin(T*.6)-.1,{ngay:1,can:.6});ghe(lerp(740,-300,z),600+14*sin(T),1.0,T*1.2,{bui:1});
  const X=lerp(-900,700,e),q=T*5;poly([[X+200,520],[X+1500,300+120*sin(q*.5)],[X+1500,900+120*sin(q*.5)],[X+200,600]],hgrad(X+200,X+1500,'#ffd98a99','#ffd98a00'));xeKeo(X,600+10*sin(T*2),1.7,-.04,{phut:1-e*.7,look:[.7,-.2],moc:[lerp(300,360,e),60]});
  for(let i=0;i<3;i++)mv(i+2,frac(rand(i)+T*.06)*2300-200,200+i*300,1.1,T*.6+i);mu(1690,1130,2.2,{sau:1,lh:e>.4?[-120,-190+20*sin(T*8)]:[-110,-20],rh:[90,0]});vignette(.3)},
'luoi-lao'(s){const a=s.at('and speared')-.1,b=s.at('Both targets')-.1,n=s.at('with a net')-.35,hp=s.at('with a harpoon')-.2;
  if(s.t<a){const e=s.t-n,k=outCubic(e/.9),om=inOut((e-.55)/.8);troi('ngay',{c:['#7ad0ec','#3f92cc','#255a9c'],n:40});vanh({b:'ngay',y:880,spin:T*.03,seed:111});// từ trong nòng nhìn ra: lưới bung về phía mục tiêu
    const X=1010+10*sin(T),Y=430+12*sin(T*1.2);at(X,Y,s.t*.5,lerp(1,1.12,om));box(-92,-92,184,184,'#e9edf0',12);box(20,-92,72,184,'#a9b8c6',12);box(-92,-20,184,34,CT);for(const d of[-1,1])pin(d*150,0,90,130,0,{n:4});done();
    if(e>0){const N=11,G=[];for(let i=0;i<N;i++){G.push([]);for(let j=0;j<N;j++){const u=(i/(N-1)-.5)*2,v=(j/(N-1)-.5)*2,sp=lerp(60,360,k)*lerp(1,.62,om),cx=lerp(960,X,k),cy=lerp(900,Y,k),bop=1-om*.25*(u*u+v*v)*(1+.2*sin(T*6+i+j));G[i].push([cx+u*sp*bop,cy+v*sp*bop*.9+20*sin(T*5+i*.7+j)*(1-om)])}}for(let i=0;i<N;i++){for(let j=0;j<N;j++){if(i<N-1)line(...G[i][j],...G[i+1][j],'#fff1c8',6);if(j<N-1)line(...G[i][j],...G[i][j+1],'#fff1c8',6)}}for(const[i,j]of[[0,0],[0,N-1],[N-1,0],[N-1,N-1],[0,5],[5,0],[N-1,5],[5,N-1]]){dot(...G[i][j],20,CT2);dot(G[i][j][0]-5,G[i][j][1]-5,7,'#ffb469')}line(960,1000,...G[5][N-1],'#fff1c8',8)}
    // miệng nòng ở tiền cảnh
    g.beginPath();g.rect(-20,-20,1960,1120);g.arc(960,540,lerp(520,760,smooth(s.t/1.4)),0,TAU,true);fill('#1c2c40');ring(960,540,lerp(520,760,smooth(s.t/1.4)),'#4c6078',40);ring(960,540,lerp(548,790,smooth(s.t/1.4)),CT,12);vignette(.2)}
  else if(s.t<b){const e=s.t-hp,q=clamp(e/.22);bg('#f2a65a','#d9604a','#7a2f56');stars({n:50,a:.5});vanh({b:'hoang',y:930,spin:T*.05,seed:113});for(let i=0;i<5;i++)mv(i+2,frac(rand(i+3)-T*.03)*2200-140,140+rand(i)*700,.3+.3*rand(i+6),T+i);const ng=clamp((s.t-a)/max(.2,hp-a));const [sx,sy]=shake(e>.18?16*exp(-(e-.18)*4):0);camera(960+sx,540+sy,1.05+.05*smooth(e/2),-.04);
    // cần dài gắn tấm kim loại; mũi lao xuyên qua
    line(1980,1000,1340,700,THEP2,40);line(1980,990,1340,690,THEP,14);at(1300,540,.03*sin(max(0,e)*22)*exp(-max(0,e)*2));box(-34,-330,68,660,'#dfe6ea',10);box(8,-330,26,660,'#97a6b4',8);for(let i=0;i<7;i++)dot(-12,-290+i*97,8,'#7a8896');if(q>=1){for(let i=0;i<8;i++){const w=i/8*TAU;poly([[-34+0,cos(w)*24],[-90-30*rand(i),cos(w)*70],[-34,cos(w)*54]],'#c3cdd6')}}done();
    const x=lerp(lerp(120,330,ng)-60*bump(e,-.3,-.05,0,.05),1390,q)+(e<0?3*sin(T*30)*ng:0);if(e<0){const m=1-ng,X=1290+60*m*sin(s.t*5),Y=540+230*m*cos(s.t*4);save();g.setLineDash([22,18]);line(x+90,540,X,Y,'#fff1d6aa',5);g.setLineDash([]);done();ring(X,Y,54+40*m,'#ffffff',9);line(X-90,Y,X-30,Y,'#ffffff',8);line(X+30,Y,X+90,Y,'#ffffff',8);line(X,Y-90,X,Y-30,'#ffffff',8);line(X,Y+30,X,Y+90,'#ffffff',8)}line(-60,560,x-400,540,'#fff1d6',10);for(let i=0;i<6;i++)curve(-60+i*((x-340)/6),550,-60+(i+.5)*((x-340)/6),550+(q>=1?26*sin(T*7+i)*exp(-max(0,e)*1.4):0),-60+(i+1)*((x-340)/6),548,'#fff1d6',8);at(x,540);box(-400,-15,360,30,MUC,8);box(-400,-15,360,10,'#3d5270',5);poly([[-60,-44],[90,0],[-60,44],[-30,0]],CT2);poly([[-60,-44],[90,0],[-30,0]],CT);for(const d of[-1,1])poly([[-390,d*12],[-330,d*12],[-400,d*62]],CT);done();if(e>.2){burst(1300,540,e-.2,{r:420,n:30,size:15,dur:.8});shock(1300,540,e-.2,{r:420,w:26,dur:.55,c:'#fff3c8'})}done();vignette(.25,'#4a1030')}
  else{const u=(s.t-b)/(s.d-b);troi('hoang',{c:['#6fc0c8','#4a7fae','#3a4a8c'],n:60});vanh({b:'ngoc',y:820,spin:T*.02,seed:112});// tự mang đồ tập từ nhà: hộp đồ nghề mở nắp
    const X=700,Y=520+10*sin(T*1.6);at(X,Y,-.04,1.25);for(const d of[-1,1])pin(d*290,-10,220,140,0,{n:5});box(-170,-150,340,330,'#f1ede2',22);box(60,-150,110,330,'#b9b3a4',20);box(-130,30,260,120,'#33465f',12);eyes(-20,-60,27,{gap:2.6,look:[.9,.1],seed:3,bc:MUC});mouth(-20,-8,40,{smile:.9,open:.3,c:MUC});at(-170,-150,-.5-.1*sin(T*2));box(0,-26,340,26,'#dcd6c6',8);done();limb(170,40,300,-60+16*sin(T*3),90,90,-1,THEP2,20);dot(300,-60+16*sin(T*3),20,KEM);done();
    const p=outBack(clamp(u*2.2));at(1180,430+14*sin(T*1.8),.2*sin(T),1.05*p);box(-74,-74,148,148,'#e9edf0',12);box(16,-74,58,148,'#a9b8c6',12);box(-74,-14,148,28,CT);done();at(1500,560+12*sin(T*1.5+1),-.15+.1*sin(T*.9),1.05*outBack(clamp(u*2.2-.5)));box(-100,-130,200,260,'#dfe6ea',12);box(30,-130,70,260,'#97a6b4',12);ring(0,0,62,CT2,14);dot(0,0,24,CT2);done();dom(1330,800,.95,{dir:-1,look:[.3,-.8],smile:.9,open:.3,rh:[70,-70],lh:[-70,-70]});vignette(.2)}},
'nhat-15m'(s){const a=s.at('It came within')-.1,b=s.at('took photographs')-.1,c=s.at('and backed away')-.1;troi('dem',{c:['#f0b07a','#b0607e','#3f3470'],n:90});sun(1640,820,120,{halo:3.2});vanh({b:'hoang',y:930,spin:T*.014,seed:121});
  const ve=(x,y,k,rot,o={})=>{at(x,y,rot,k);for(const d of[-1,1])pin(d*150,0,170,74,0,{n:4});box(-62,-62,124,124,'#f4f1e8',16);box(16,-62,46,124,'#c2bcae',14);eyes(-4,-8,20,{gap:2.4,look:o.look||[.8,0],seed:2,bc:MUC,mood:.3});mouth(-4,30,20,{smile:.3,open:o.open||0,c:MUC});box(-34,-86,68,26,MUC,8);dot(0,-74,10,'#8ff2ff');done()};
  if(s.t<a){const u=s.t/a;const zu=inOut(s.t/2.6);camera(lerp(430,960,zu),lerp(800,540,zu),lerp(1.9,1,zu),0);tang(1180,460+8*sin(T*.7),1.95,-.1+.012*sin(T*.6),{ngu:1});// tàu nhỏ rón rén tới, lùi nhịp theo hơi thở của tầng tên lửa
    const q=u-.05*sin(u*22);const x=lerp(120,330,q),y=lerp(960,850,q);nho(x-40,y+30,-.4,200,'#8fe9ff',12);ve(x,y,.95,-.12+.06*sin(T*3),{look:[.9,-.7]});done();vignette(.3)}
  else{const e1=s.t-b,back=inOut((s.t-c)/1.6),near=inOut((s.t-a)/1.1);camera(960,540,lerp(1.12,.86,back),.05);// cận mặt đang ngủ của tầng tên lửa
    at(lerp(2000,1880,near),500+8*sin(T*.7),.04,-2.5,2.5);tang(0,0,1,0,{ngu:1});done();const kc=lerp(lerp(120,470,near),-190,back),y=520+14*sin(T*1.6);
    if(near>.4&&back<.5){const p=(near-.4)/.6*(1-back*2);save();fade(p);line(kc+60,830,990,830,'#ffffff',9);for(const X of[kc+60,990])line(X,800,X,860,'#ffffff',9);done();tag((kc+1050)/2,930,'15 m',{p:s.on('fifteen meters',.4),size:84,b:CT,c:MUC})}
    ve(kc-190,y,1.6,-.05,{look:back>.1?[.6,.2]:[.9,-.1],open:0});if(e1>0&&e1<1.3)for(const t0 of[0,.45]){const f=e1-t0;if(f>0&&f<.35){glow(kc-190,y-120,760*(1-f/.35),'#ffffff',.9*(1-f/.35));dim(.55*(1-f/.16)*(f<.16),'#ffffff')}}
    // ảnh chụp trôi ra
    for(let i=0;i<2;i++){const f=clamp((e1-.3-i*.45)/.6);if(f>0){at(lerp(kc-80,560+i*290,outCubic(f)),lerp(y,190+i*30,outCubic(f))+10*sin(T*2+i),-.12+i*.2,outBack(f)*1.05);box(-104,-92,208,190,'#ffffff',8);box(-90,-78,180,130,'#3f3470',4);clip(()=>g.rect(-90,-78,180,130),()=>tang(-6,-10,.24,-.1+i*.3,{}));done()}}
    for(let i=0;i<5;i++)if(back>.05)dot(kc+40+i*26,y+60+rand(i)*60,(16+10*rand(i))*(1-back),'#ffffff99');done();vignette(.3)}},
'trung-quoc'(s){const a=s.at('a Chinese spacecraft')-.1,b=s.at('and towed it')-.1,dk=inOut((s.t-s.at('docked with')+.9)/1),k=inOut((s.t-b)/2.4);
  if(s.t<a){const u=s.t/a;bg('#10203f','#1c2f5c','#2c2358');stars({n:260});glow(960,520,900,'#3f6fb0',.25);// Trái Đất bé bằng quả bóng; đường ray địa tĩnh sáng quanh nó
    const z=inOut(u),R=lerp(330,70,z),W0=lerp(1500,800,z);const el=(q,o=0)=>[960+cos(q)*(W0+o),540+sin(q)*(W0+o)*.3];const ve=t=>{g.beginPath();g.ellipse(960,540,W0,W0*.3,0,t?0:PI,t?PI:TAU);pen('#ffd98a',12);for(let i=0;i<30;i++){const q=i/30*TAU+T*.05;if((sin(q)>=0)!==t)continue;const p=el(q);vt(2+i%4,p[0],p[1],(.3+.12*sin(q)),.2)}};ve(false);cau(960,540,R,{b:'ngay',spin:T*.04});for(let i=0;i<40;i++){const q=rand(i)*TAU;dot(960+cos(q)*R*1.2,540+sin(q)*R*.9,3,CT)}ve(true);vignette(.35)}
  else{bg('#132a4c','#1f3a66','#33306a');stars({n:220,dx:T*30});cau(300,250,64,{b:'ngay',spin:T*.04});// làn địa tĩnh như đường ray sáng, nhìn sát
    camera(960,lerp(540,500,k),lerp(1.1,1,k),-.05);const ray=y=>{save();fade(.9);box(-600,y-7,3200,14,'#ffd98a',7);box(-600,y+58,3200,14,'#ffd98a',7);for(let i=0;i<30;i++)box(-600+((i*120-T*90)%3600+3600)%3600,y+4,16,60,'#ffd98a66');done()};ray(700);for(let i=0;i<5;i++){const x=((i*560-T*46)%2800+2800)%2800-400;if(abs(x-960)<460&&k<.25)continue;vt(2+i%4,x,712,1.05,.05*sin(T+i))}
    const X=lerp(1020,1330,k),Y=lerp(690,230,k),r=-.5*k*(1-k)*2;at(X,Y,r);vt(5,0,0,2.1,0,{song:0});done();const dx=lerp(-900,-330,dk);at(X+dx*cos(r)*1,Y+dx*sin(r)+6*sin(T*2)*(1-dk),r);if(k>0||dk<1){at(-170,0,-PI/2,1,1.3*(.4+.6*(k>0?1:0)));flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff']});done()}for(const d of[-1,1])pin(0,d*170,130,190,0,{c:'#3a62c4',c2:'#22397f'});box(-130,-74,250,148,'#f4e9c8',18);box(-130,16,250,58,'#cdb98a',16);box(-60,-74,30,148,CT);box(110,-30,70,60,THEP2,8);box(170,-16,40,32,CT2,6);eyes(20,-22,17,{gap:2.6,seed:8,look:[.9,0],bc:MUC});mouth(22,22,26,{smile:.6,c:MUC});done();
    if(dk>=1){const f=s.t-s.at('docked with')-.1;shock(X-130,Y,f,{r:220,w:18,dur:.6,c:'#fff3c8'})}if(k>.05){save();fade(.7);g.setLineDash([26,20]);curve(1020,690,1100,420,X-40,Y+110,'#ffffff',7);g.setLineDash([]);done()}done();vignette(.3)}},
'chau-au'(s){const h=s.at('until other junk')+.35,b=s.at('It has a new')-.1,e=s.t-h,k=inOut((s.t-h+1.1)/.8)*(1-inOut((s.t-b)/.8));
  // chia tầng: dưới là xưởng sạch, trên là mục tiêu ngoài trời
  const yy=lerp(330,680,k);bg('#dff1ee','#b9dcd8');camera(960,540,1,0);for(let i=0;i<11;i++)box(-40+i*200,0,10,900,'#a6cfca');for(let i=0;i<5;i++){box(120+i*400,yy+40,240,26,'#ffffff',10);glow(240+i*400,yy+60,200,'#ffffff',.5)}box(-40,900,2000,200,'#8fb9b6');box(-40,900,2000,16,'#ffffff');for(let i=0;i<10;i++)line(960,860,-400+i*300,1100,'#7da9a6',4);
  const rung=e>0?inOut(e/.5)*(1-inOut((s.t-b-.2)/.8)):0,Yb=lerp(745,930,k);box(760,Yb+150,400,60,'#54758a',10);box(930,Yb+200,60,240,'#3f5a6c');bonTay(960,Yb,1.3,{mo:.85+.1*sin(T*2),rung});
  for(const[i,x,d]of[[0,470,1],[1,1450,-1]]){const lau=s.t<h?1:0;folk(i+1,x,1010,1.45,{dir:d,look:[.7,rung?-.9:-.3],smile:rung?-.4:.6,open:rung*.5,c:{top:'#ffffff',leg:'#e6eef0',hair:'#ffffff'},rh:[120,-150+(lau?26*sin(T*7+i):0)],hold:()=>box(-16,-20,40,30,lau?'#8fe0f2':'#f4b04a',8)})}
  // tầng trên
  g.save();g.beginPath();poly2([[-9,-9],[1929,-9],[1929,yy-20],[-9,yy+20]]);g.clip();troi('dem',{c:['#2a4f8c','#33407c','#4a3f7a'],n:90});vanh({b:'ngoc',y:yy+60,spin:T*.02,seed:131,R:3400});const X=1240,Y=yy*.46+14*sin(T);if(e<0){const q=clamp(1+e/1.0);nho(lerp(-300,X-110,q),lerp(40,Y,q),.12,420,'#ffd98a',18);mv(3,lerp(-300,X-110,q),lerp(40,Y,q),.7,T*9)}
    at(X-60*(1-exp(-max(0,e)*.6)),Y,.15+T*.12+max(0,e)*.5,lerp(.62,1.15,k));path('M-150-70L-90-120H90L150-70L110 90H-110Z','#c9b48a');path('M30-120H90L150-70L110 90H50Z','#8f7a56');box(-126,-40,252,26,'#8f7a56');if(e>0)clip(()=>g.arc(-60,20,64,0,TAU),()=>{dot(-60,20,64,'#2c2a3c');for(let i=0;i<5;i++)line(-60,20,-60+cos(i*1.3)*70,20+sin(i*1.3)*70,'#c9b48a',6)});done();
    if(e>0){for(let i=0;i<22;i++){const w=rand(i)*TAU,D=(50+230*rand(i+3))*outCubic(e/2);mv(i,X-70+cos(w)*D+e*20,Y+sin(w)*D*.7,.2+.25*rand(i+5),T*3+i)}burst(X-70,Y,e,{r:320,n:24,dur:.9});shock(X-70,Y,e,{r:330,w:24,dur:.6})}
    const nm=s.on('It has a new',.6,-.2);if(nm>0){at(640,Y,.06*sin(T),.95*outBack(nm));vt(3,0,20,1.15,.1,{song:0});ring(0,0,150+8*sin(T*5),CT,10);for(let i=0;i<4;i++){const w=i*PI/2;line(cos(w)*130,sin(w)*130,cos(w)*180,sin(w)*180,CT,12)}done()}g.restore();line(-9,yy+20,1929,yy-20,'#ffffff',18);done();
  tag(1650,165,'2030',{p:s.on('two thousand thirty',.4,.3),size:110,b:CT,c:MUC});if(s.t>b)dom(900,150,.62,{dir:-1,look:[.6,.1],smile:.8,glow:.9});vignette(.12)},
'nam-muoi'(s){const a=s.at("Europe's space agency")-.1,h5=s.at('five to ten')-.15,b=s.at('if the new ones')-.1,n=s.t<h5?0:5+5*clamp((s.t-h5-.5)/1.0),z=inOut((s.t-b)/1.2),tu=clamp(s.t/a);
  bg('#ffd9a0','#f59a7a','#a8608f');stars({n:60,a:.5});sun(960,980,220,{halo:2.6});camera(960,lerp(540,470,z),lerp(1.06,.92,z),0);for(let i=0;i<5;i++)mo(.6,()=>cloud(((i*470+T*18)%2500)-250,880+40*(i%2),2.4,'#ffe6c8'));
  // đám vô vọng phía sau, rồi mười chiếc lớn đậu trên mười đầu ngón tay
  for(let i=0;i<90;i++){const q=rand(i)*TAU+T*.03,R=300+520*rand(i+4);mo(.5*(1-.7*smooth((s.t-a)/.8)),()=>mv(i,960+cos(q)*R*1.4,380+sin(q)*R*.62,.4+.5*rand(i+2),T+i))}
  const Hs=[[560,900,-.12,1],[1360,900,.12,-1]],vao=outCubic((s.t-a+.3)/.9);if(vao<1){const w=1-vao;mu(960,760+500*vao,1.25,{chan:'bay',look:[.7*sin(s.t*1.5),-.9],mood:.9,smile:-.5,lh:[-100-20*sin(s.t*3),-30-90*sin(s.t*3)],rh:[100-20*sin(s.t*3),-30+90*sin(s.t*3)]});}Hs.forEach(([x,y,r0,d],h)=>{const r=r0+.045*sin(T*2.1+h*2),yy=y+(1-vao)*900+10*sin(T*1.5+h),sc=1.75;gang(x,yy,sc,r,{dir:d});const N=[[-84,-60,-.34,150],[-36,-86,-.11,182],[16,-90,.09,190],[66,-70,.3,164],[104,40,.95,128]];N.forEach(([fx,fy,fr,L],i)=>{const id=h?9-i:i,lx=(fx+sin(fr)*(L+14))*d,ly=fy-cos(fr)*(L+14),X=x+(lx*cos(r)-ly*sin(r))*sc,Y=yy+(lx*sin(r)+ly*cos(r))*sc,p=outBack(clamp(n-id<=0?0:(s.t-h5-(id<5?id*.09:.5+(id-5)*.2))/.35));if(p<=0)return;
    // từng chiếc được nhấc đi, xanh lên khi đã dọn
    const di=clamp((s.t-b-.1-id*.17)/.8),up=inCubic(di);if(di>=1)return;glow(X,Y-46,90,di>0?'#9dffc0':'#fff0b0',.7);id%3===1?tang(X+6,Y-46-900*up,.24*p,.1*sin(T+id),{}):id%3===0?kos(X,Y-52-900*up,.4*p,.1*sin(T+id),{can:.25,mat:0}):vt(2+id%4,X,Y-46-900*up,.72*p,.1*sin(T+id),{song:0});if(di>0){line(X,Y-120-900*up,X,-200,alpha('#fff6d8',.7),5)}})});
  // những chiếc mới tự về nhà đúng giờ
  if(z>0)for(let i=0;i<5;i++){const q=clamp((s.t-b-i*.35)/1.5);if(q>0&&q<1){const x=lerp(200+i*380,420+i*330,q),y=lerp(-120,860,q*q);nho(x,y,1.35,300*q+40,'#fff0b0',26*q+6);mo(1-smooth((q-.8)/.2),()=>vt(2+i%4,x,y,.62*(1-.5*q),.4))}}
  done();tag(960,170,'5–10',{p:s.on('five to ten',.4),size:140,b:CT,c:MUC});vignette(.15)},
'viet-bien-ban'(s){const L=[s.at('Vehicles')-.1,s.at('Skid marks')-.1,s.at('Cause of accident')-.1],c=s.at('left on the road')-.1,z=inOut((s.t-L[2])/1.1);
  // qua vai; ánh hoàng hôn quét qua trang giấy
  troi('hoang',{c:['#ffc27a','#e8788a','#5a4a9a'],n:60,dx:T*10});const sq=s.p;sun(lerp(230,560,sq),lerp(300,560,sq),100,{halo:3.6});vanh({b:'hoang',y:760,spin:T*.02,seed:141});for(let i=0;i<4;i++)mv(i+3,frac(rand(i)+T*.018)*2200-120,120+i*110,.4,T*.5+i);
  camera(lerp(960,930,z),lerp(540,690,z),lerp(1,1.42,z),lerp(0,-.02,z));toKhai(900,590,.98,-.03+.006*sin(T),{ve(){
    save();fade(.35);poly([[-346+700*sq,-440],[-146+700*sq,-440],[-446+500*sq,530],[-546+500*sq,530]],'#ffe9b0');done();
    const w=(t0,f)=>{const p=clamp((s.t-t0)/.6);if(p>0)f(p)};for(let i=0;i<3;i++)box(-410,-250+i*170-20+140,820,5,'#d9c39a');
    w(L[0],p=>{iri(-300,-318,.33*outBack(p),.1,{});kos(-150,-306,.36*outBack(clamp(p*1.6-.5)),-.1,{can:.2,ngay:0});mo(1-smooth(z*2.2),()=>text(260,-310,'2',130,{c:CT2,w:900}))});
    w(L[1],p=>{for(const d of[-1,1]){g.beginPath();g.moveTo(-370,-150+d*20);g.bezierCurveTo(-260,-180+d*20,-190,-110+d*20,-80,-150+d*20);pen('#8d8680',16)}line(-390,-90,-60,-210,CT2,14*clamp(p*1.4));if(p>.75)text(260,-145,'0',130,{c:CT2,w:900})});
    // ô người lái: một chiếc ghế trống được vẽ bằng nét bút
    const p=clamp((s.t-L[2])/.5),q=clamp((s.t-c)/1.0);box(-420,60,840,400,mix('#f7e3bd','#ffd08a',p),14);save();g.strokeStyle=CT;g.lineWidth=12;g.beginPath();g.roundRect(-420,60,840,400,14);g.stroke();done();box(-20,100,400,320,'#ffffff',12);text(-215,215,'DRIVER\nAT FAULT',56,{c:MUC,w:900});if(q>0){save();g.beginPath();g.rect(-20,100,400,320*q+2);g.clip();ghe(180,410,.68,.18,{c:CT,bui:0,dai:1});done();const hy=100+320*q;if(q<1)box(-10,hy-3,380,6,'#ffd98a')}
    }});
  const wy=s.t<L[0]?0:s.t<L[1]?1:s.t<L[2]?2:3,T3=[[1260,330],[1200,300],[1262,540],[1180,820]],P=T3[wy],Q=T3[max(0,wy-1)],m=inOut((s.t-[0,...L][wy])/.4),hx=lerp(Q[0],P[0],m)+16*sin(T*9),hy=lerp(Q[1],P[1],m)+(wy===3?-60+150*clamp((s.t-c)/1):0)+10*sin(T*13);but(hx+50,hy-20,2.6,.5);gang(hx+150,hy+30,1.25,-.8,{k:'dam',dir:-1});done();vignette(.2)},
'vet-sang'(s){const a=s.at('More than three')-.1,b=s.at('The reindeer')-.15,q=clamp((s.t-.25)/2.3),z=inOut((s.t-b)/1.3);bg('#7fb0d8','#f2b0b8','#ffd9a8');stars({n:50,a:.4});sun(330,700,100,{halo:3.6});
  camera(lerp(960,1130,z),lerp(540,620,z),lerp(1,1.22,z),0);// đúng góc máy của im-lang, nay trời sắp sáng
  for(let i=0;i<3;i++)cq(150+i*20,{a:.08,h:420,seed:i+2,c:'#ffffff',c2:'#ffd9f0'});const P=(u,k)=>[lerp(-120,2060,u),lerp(330,90,u)+k];const ve=(u,k,w,f=1)=>{const[x,y]=P(u,k),an=-.11;save();fade(f);nho(x,y,an,820*min(1,u*3)+30,'#ffffff',w);nho(x,y,an,420,'#ffb45a',w*1.5);glow(x,y,w*7,'#fff6d8',.95);dot(x,y,w*.9,'#ffffff');for(let i=0;i<5;i++)dot(x-60-i*50,y+8+14*rand(i)+i*3,w*.35,'#ffe9b0');done()};if(q>0&&q<1)ve(q,0,18);
  // trong một ngày: ba vệt nữa, cách nhau
  for(let i=0;i<3;i++){const u=(s.t-a-.35-i*.95)/2.0;if(u>0&&u<1)ve(u,150+i*95-40*(i===1),11-i*1.5)}
  langNguyen(700,{b:1});for(let i=0;i<5;i++)tree(90+i*140+30*rand(i),760+18*rand(i+4),.34+.16*rand(i+8),{kind:'pine',c:'#7a6a9a',tr:'#5a4060',seed:i});
  tuanLoc(600,900,.8,{look:[.4,.2]});tuanLoc(860,930,.95,{dir:-1,look:[.2,.2],ng:.18});tuanLoc(160,1000,1.1,{look:[.3,.3],ng:.12});tuanLoc(1050,880,.5,{look:[.3,.3],ng:.3});
  at(1380,760,.02*sin(T*1.1),2.5);path('M-300 400C-260 160-180 40-60-20L20 60C-10 160-30 260-20 400Z','#a06f58');path('M-150 400C-120 220-90 120 0 40L20 60C-10 160-30 260-20 400Z','#ffe9d6');dauTL(0,0,1,{rot:-.02+.05*z,look:[.3,.5],c:'#a06f58'});done();for(let i=0;i<20;i++)dot(frac(rand(i)+T*.012)*2000-40,frac(rand(i+9)+T*.03)*1080,3+3*rand(i),'#ffffffbb');done();
  tag(420,190,'3+',{p:s.on('More than three',.4)*(1-z),size:120,b:CT,c:MUC});vignette(.15)},
'oc-quay-lai'(s){const b=s.at('It will be back')-.15;
  if(s.t<b){const u=s.t/b,e=u<.5?.5-2*pow(.5-u,2)*1.0:.5+2*pow(u-.5,2);troi('hoang',{dx:-T*120,c:['#ff9f6a','#b0527e','#37306f']});sun(1500,300,80,{halo:3.4});vanh({b:'hoang',y:700,spin:-T*.07,seed:151,R:2200});for(let i=0;i<5;i++){const f=frac(rand(i+2)-T*.9);mv(i,2300-f*2700,160+rand(i+5)*700,.3+.3*rand(i),T*3+i)}
    // trượt sát ống kính, đúng kiểu Cosmos ở cảnh mở đầu
    at(lerp(-250,2300,e*.86+.1),lerp(760,420,e),-.5+.25*sin(s.t),lerp(4.6,5.2,sin(u*PI)));oc(0,-0,1,0,{look:[.4,-.1],smile:.3,shut:.35+.65*(blink(T,2)),mood:0});done();lao(-.14,{n:18,a:.3,c:'#ffe9d0'});vignette(.3)}
  else{const u=(s.t-b)/(s.d-b);troi('dem',{c:['#3f3a80','#232a62','#121538'],n:220});glow(1100,520,900,'#e2705a',.2);const f=qd(960,560,430,1.15,.5,.35),w=-1.0+u*TAU*.98;vong(f,CT3,7,{truoc:0,dash:[26,18]});if(sin(w)*0+f(w)[2]<0){const p=f(w);glow(p[0],p[1],60,VG,.9);oc(p[0],p[1],.3,w*3)}cau(960,560,300,{b:'hoang',spin:T*.04,atmo:'#ff9a7a'});vong(f,CT3,9,{truoc:1,dash:[26,18]});if(f(w)[2]>=0){const p=f(w);glow(p[0],p[1],70,VG,.9);oc(p[0],p[1],.42,w*3)}
    // kim đồng hồ quỹ đạo chạy hết một vòng
    g.beginPath();g.arc(960,560,500,-PI/2,-PI/2+TAU*clamp(u*1.02));pen('#ffffff66',12);tag(1590,860,'100 min',{p:s.on('about a hundred',.4),size:72,b:MUC});vignette(.35)}},
'thong-duong'(s){const a=s.at('The inspector sits')-.15,b=s.at('and waits')-.1;
  if(s.t<a){const u=s.t/a,p=s.on('road cleared at',.5,.2);troi('dem',{c:['#5a7fae','#3f5088','#2a2c60'],n:80});vanh({b:'ngay',y:830,spin:T*.02,seed:21});camera(960,lerp(540,600,inOut(u)),lerp(1.05,1.3,inOut(u)),-.03);toKhai(960,480,1,.02+.006*sin(T),{ve(){
      for(let i=0;i<4;i++){const y=-360+i*130;box(-410,y+52,820,5,'#d9c39a');box(-400,y-34,60,60,'#e6d3ac',8);path(`M-388 ${y-4}l18 20l32-44`,CT2,11)}iri(-240,-372,.24,.1);kos(-120,-364,.26,0,{can:.2});box(-300,-250,240,22,'#cdb88f',10);box(-300,-120,330,22,'#cdb88f',10);ghe(-240,70,.26,.2,{c:CT,bui:0});
      const pu=.5+.5*sin(T*6);box(-420,170,840,200,mix('#fff1d0','#ffcf8a',p*pu),14);save();g.strokeStyle=CT;g.lineWidth=11;g.beginPath();g.roundRect(-420,170,840,200,14);g.stroke();done();text(-190,270,'ROAD CLEARED AT',44,{c:MUC,w:900,max:420});for(let i=0;i<2;i++)box(70+i*160,205,130,130,'#ffffff',12);dot(215,250,9,MUC);dot(215,290,9,MUC);if(frac(T*1.3)<.55)box(96,224,9,92,MUC)}});done();vignette(.25)}
  else{const u=(s.t-a)/(s.d-a),e=smooth(u),z=inOut(u),ng=s.on('sits down',.7,.1),bm=smooth((s.t-b+.3)/2.2);
    // rất rộng: bé tí trước cả vầng Trái Đất, Mặt Trời lên qua mép
    bg(mix('#142050','#2a3f86',bm),mix('#1b2a60','#8a5a9a',bm),mix('#2a3470','#ffb27a',bm));stars({n:200,a:1-.5*bm});const k=lerp(1.75,1,z);camera(lerp(760,960,z),lerp(800,540,z),k,0);
    const sy=lerp(800,560,bm);sun(1380,sy,120,{halo:4});for(let i=0;i<9;i++)mo(.1*bm,()=>poly([[1380,sy],[1380+cos(-PI+i*.39)*1700,sy+sin(-PI+i*.39)*1700],[1380+cos(-PI+i*.39+.14)*1700,sy+sin(-PI+i*.39+.14)*1700]],'#fff0b0'));
    vanh({b:'ngay',y:650,spin:T*.012,seed:21,R:2300});save();fade(.7*bm);g.beginPath();g.arc(960,2950,2296,-PI/2-.02,-PI/2+.42);pen('#ffe9b0',16);done();
    // mảnh vỡ xa, một mảnh vừa thắp thành vệt sáng
    for(let i=0;i<34;i++){const x=frac(rand(i)+T*.006*(1+i%3))*2100-90,y=90+rand(i+7)*440;mo(.8,()=>mv(i,x,y,.13+.14*rand(i+2),T*.5+i))}const f=(s.t-b-.7)/1.6;if(f>0&&f<1){const x=lerp(500,120,f),y=lerp(560,700,f);save();fade(1-smooth((f-.6)/.4));nho(x,y,2.8,320*f+20,'#fff3c8',10);glow(x,y,70,'#fff3c8',.9);done()}
    // con ốc lại bay ngang
    const o=(s.t-a)/(s.d-a);oc(lerp(2150,1050,o),lerp(260,190,o),lerp(.34,.42,o),-T*.7,{look:[-.7,.6],smile:.4});
    const gy=915;softShadow(700,gy+22,170,18,.35);path('M430 930C520 890 900 890 980 930L930 990H480Z','#ffffff22');coc(700,gy,1.0,.0);coc(1010,gy-14,.8,.05);coc(420,gy-6,.8,-.04);bang([[420,gy-90],[520,gy-60+6*sin(T*2)],[640,gy-80]],16);
    mu(700+lerp(-90,0,ng),lerp(gy-92,gy-128,ng),1.0,{sau:1,chan:ng>.5?'ngoi':'dung',lh:[-84,ng>.5?0:-30],rh:[108,-120+6*sin(T*1.5)],hold:()=>but(0,-14,.8,.35),rot:.012*sin(T*1.2)});
    dom(1130+20*sin(T*.5),760+10*sin(T*.9),.42,{dir:-1,look:[.4,-.4],glow:.95});done();vignette(.25);if(s.t>s.d-.55)dim(smooth((s.t-s.d+.55)/.55)*.96,'#0a0e24')}}
});
// vệ tinh già ở cảnh chuyến cuối: râu ria ăng ten, vẫn vui
function vtGia(u,canh=1){for(const d of[-1,1]){line(d*60,0,d*110,0,THEP2,10);if(canh>.1)pin(d*(110+80*canh),0,160*canh,92,d*.04,{c:'#4a7fc0',c2:'#2d538c',n:4})}box(-72,-84,144,176,'#efe4c8',18);box(22,-84,50,176,'#bfae88',16);box(-72,40,144,22,'#c86a2c');oval(0,-96,52,17,'#d9e2e8');line(0,-96,0,-140,THEP2,6);dot(0,-144,9,'#ffd98a');line(-50,-84,-84,-134,THEP2,5);line(50,-84,84,-134,THEP2,5);eyes(-6,-30,20,{gap:2.5,look:[.6,.2],seed:5,shut:.25,bc:'#8a7a5a',brow:0});mouth(-6,8,30,{smile:.8,open:u>.6&&u<1?.3:0,c:MUC});for(const d of[-1,1])curve(-6+d*42,-18,-6+d*52,-10,-6+d*44,0,'#a8946a',4)}

})();
