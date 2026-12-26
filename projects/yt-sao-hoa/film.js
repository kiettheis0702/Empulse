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
// ===== VẬT CHỦ ĐẠO: màu, nền Sao Hỏa, anh môi giới, bạn (khách xem nhà), chìa khóa, mái vòm =====
const SH={ink:'#2a0f33',deep:'#5a1630',brick:'#a8321f',red:'#cf4a2c',cam:'#f0793a',sand:'#ffb25e',kem:'#fff1d6',kemD:'#e8c79a',mint:'#3fd0b0',mintD:'#1d8f86',mintL:'#b4f5e0',vang:'#ffd34d'};
// bảng màu nền: trời 3 nấc, núi xa, đụn giữa, đất gần, tối, đá
const NEN={
 ngay:{t:['#f0935a','#f9bd76','#ffe3ab'],xa:'#e98b57',xa2:'#db7046',giua:'#cf5a38',gan:'#b6412c',toi:'#7c2331',vet:'#e5744a',sang:'#ffe9bd'},
 hong:{t:['#c9506a','#ee8268','#ffc58a'],xa:'#cf5f66',xa2:'#b84a5c',giua:'#a83a50',gan:'#8a2a48',toi:'#561a3e',vet:'#c9525e',sang:'#ffd9a8'},
 dem:{t:['#0d1140','#251a5c','#5b2f74'],xa:'#4a2c6e',xa2:'#3c2262',giua:'#331b55',gan:'#271347',toi:'#170a30',vet:'#4c2d70',sang:'#9fb7ff'},
 xanh:{t:['#4a3f5e','#8a7a86','#cdb8a4'],xa:'#6d5a72',xa2:'#594a68',giua:'#463a5c',gan:'#34294c',toi:'#201735',vet:'#6a5a7c',sang:'#a8dcff'},
 bao:{t:['#8a3f2a','#b85c34','#d98948'],xa:'#a4502f',xa2:'#94432b',giua:'#843827',gan:'#6e2a24',toi:'#42151f',vet:'#a34a30',sang:'#ffc27a'}};
const tronMau=(a,b,k)=>{const o={};for(const q in a)o[q]=Array.isArray(a[q])?a[q].map((c,i)=>mix(c,b[q][i],k)):mix(a[q],b[q],k);return o};
// núi bàn có vỉa đá
function nuiBan(x,y,w,h,c,seed=1,o={}){const d=dark(c,.2),l=lite(c,.16),n=o.n||4,e=i=>w*(.5-.055*i-.02*rand(seed+i*3)),yy=i=>y-h*i/n;
  const L=[],R=[];for(let i=0;i<=n;i++){L.push([x-e(i)-(i<n?6:0),yy(i)]);if(i<n)L.push([x-e(i+1)-14,yy(i+.55)]);R.unshift([x+e(i)+(i<n?6:0),yy(i)]);if(i<n)R.unshift([x+e(i+1)+14,yy(i+.55)])}
  const pts=[...L,...R];poly(pts,c);clip(()=>poly2(pts),()=>{poly([[x+w*.12,y],[x+w*.06,y-h*1.1],[x+w,y-h*1.1],[x+w,y]],d);for(let i=1;i<=n;i++){box(x-w,yy(i)+h*.06,w*2,h*.05,alpha(d,.55));box(x-w,yy(i),w*1.1,h*.035,l)}for(let i=0;i<5;i++){const q=x-w*.4+w*.8*rand(seed+i*7);poly([[q,y-h],[q+w*.03,y-h*.4],[q-w*.01,y-h*.1],[q-w*.03,y-h*.5]],alpha(d,.35))}})}
function daCuoi(x,y,r,c,seed=1){const p=[[-1,0],[-.82,-.52],[-.3,-.86],[.34,-.78],[.86,-.36],[1,0]].map(([a,b],i)=>[x+a*r*(1+.16*(rand(seed+i)-.5)),y+b*r*(.9+.3*(rand(seed*3+i)-.5))]);poly(p,c);poly([p[2],p[3],p[4],p[5],[x+r*.1,y]],dark(c,.26));poly([p[1],p[2],[x-r*.1,y-r*.5],[x-r*.6,y-r*.28]],lite(c,.2))}
// nền ngoài trời. yc = đường chân trời, dx = trôi ngang
function sao(P,o={}){const {yc=700,dx=0,mat=[1450,250,62],nui=1,da=1,xaH=1,seed=3,soc=1,troi=1}=o;
  if(troi){bg(P.t[0]);box(-W,-H,W*3,H+yc+40,vgrad(-60,yc+20,P.t[0],P.t[1],P.t[2]));if(mat){glow(mat[0],mat[1],mat[2]*6.5,P.sang,.5);dot(mat[0],mat[1],mat[2]*1.7,alpha(P.sang,.45));dot(mat[0],mat[1],mat[2],'#fffdf0')}
    for(let i=0;i<4;i++){const y=yc-430+i*92,x=frac(rand(seed+i*5)+T*.004*(1+i%2)-dx*.00005)*(W+900)-450;g.save();fade(.26);box(x-330,y,660,13,P.sang,7);box(x-120,y+22,420,9,P.sang,5);g.restore()}}
  if(nui)for(let i=-1;i<6;i++){const w=(430+260*rand(seed+i))*xaH,x=i*400+190*rand(seed+i*3)-(dx*.12%400);nuiBan(x,yc+64,w,(130+170*rand(seed+i*7))*xaH,i%2?P.xa:mix(P.xa,P.t[2],.25),seed+i)}
  hills(yc+22,P.xa2,{amp:26,seed:seed+2,dx:dx*.25,n:7});hills(yc+96,P.giua,{amp:34,seed:seed+5,dx:dx*.5,n:6});
  if(soc)for(let i=0;i<9;i++){const x=frac(rand(seed+i*2.3)-dx*.00026)*(W+400)-200,y=yc+128+i*13;g.save();fade(.5);curve(x-130,y+8,x,y-12,x+150,y+6,P.vet,6);g.restore()}
  hills(yc+218,P.gan,{amp:30,seed:seed+9,dx:dx*.9,n:6});
  if(soc)for(let i=0;i<10;i++){const x=frac(rand(seed+i*4.1+2)-dx*.00047)*(W+500)-250,y=yc+262+i*15;g.save();fade(.55);curve(x-190,y+10,x,y-14,x+200,y+8,mix(P.gan,P.vet,.55),8);g.restore()}
  if(da)for(let i=0;i<11;i++){const x=frac(rand(seed+i*5.7)-dx*.00047)*(W+300)-150,y=yc+236+rand(seed+i*2)*(H-yc-240);daCuoi(x,y,14+30*rand(seed+i*3),mix(P.gan,P.vet,.35),seed+i)}}
function daTien(P,o={}){const {side=0,y=1100}=o;for(const[x,r,s]of side<0?[[-30,190,2],[190,110,5]]:side>0?[[1950,200,3],[1730,112,7]]:[[-40,190,2],[180,100,5],[1960,210,3],[1750,104,7]])daCuoi(x,y,r,P.toi,s)}
// hai mặt trăng: Phobos méo, Deimos nhỏ
function phobos(x,y,r,c='#b98f86'){at(x,y,-.25);smoothPts([[-r,-.1*r],[-.7*r,-.72*r],[0,-.8*r],[.8*r,-.62*r],[1.1*r,.1*r],[.6*r,.72*r],[-.2*r,.66*r],[-.85*r,.55*r]]);fill(c);clip(()=>smoothPts([[-r,-.1*r],[-.7*r,-.72*r],[0,-.8*r],[.8*r,-.62*r],[1.1*r,.1*r],[.6*r,.72*r],[-.2*r,.66*r],[-.85*r,.55*r]]),()=>{dot(r*.6,r*.5,r*.95,dark(c,.25));dot(-r*.55,-r*.1,r*.34,dark(c,.3));ring(-r*.55,-r*.1,r*.34,lite(c,.35),r*.05,.4,2.6);dot(.2*r,-.35*r,r*.13,dark(c,.25));dot(.35*r,.25*r,r*.17,dark(c,.4));dot(-.1*r,.35*r,r*.1,dark(c,.3))});done()}
// Sao Hỏa nhìn từ quỹ đạo
function hoaTinh(x,y,r,o={}){const {xoay=T*.012,bui=0,c='#d95a34',ang=-2.4}=o;sphere(x,y,r,mix(c,'#e39a55',bui*.8),{ang,atmo:mix('#ff9a5a','#ffc47a',bui),draw(R){
    for(let i=0;i<15;i++){const u=(frac(rand(i*3.1)+xoay)-.5)*2.7*R,v=(rand(i*5+1)-.5)*1.6*R,q=R*(.12+.24*rand(i+9));oval(u,v,q*1.7,q*.62,alpha(i%3?'#a93a26':'#f08a4e',.55),-.12)}
    const mu=(frac(.5+xoay)-.5)*2.7*R;path(`M${mu-R*.7} ${R*.06}Q${mu-R*.3} ${-R*.06} ${mu} ${R*.05}T${mu+R*.62} ${R*.0}`,'#7d2430',R*.045);path(`M${mu-R*.3} ${R*.02}l${-R*.12} ${R*.12}M${mu+R*.1} ${R*.05}l${R*.1} ${R*.1}`,'#7d2430',R*.022);   // hẻm Valles Marineris
    for(const[a,b,q]of[[-.95,-.32,.1],[-.72,-.05,.07],[-.66,.16,.07],[-.6,-.22,.07]]){const X=mu+a*R;dot(X,b*R,q*R,'#e8824c');dot(X,b*R,q*R*.42,'#8f2f2a')}   // các núi lửa Tharsis
    for(let i=0;i<9;i++){const a=(frac(rand(i*7)+xoay)-.5)*2.7*R,b=(rand(i*11+3)-.2)*1.1*R;ring(a,b,R*(.03+.04*rand(i)),alpha('#8f2f2a',.7),R*.012)}
    smoothPts([[-R*.5,-R*1.1],[-R*.52,-R*.86],[-R*.2,-R*.8],[R*.05,-R*.86],[R*.3,-R*.79],[R*.55,-R*.9],[R*.5,-R*1.1]]);fill('#fff4e6');smoothPts([[-R*.3,R*1.1],[-R*.26,R*.93],[0,R*.9],[R*.3,R*.94],[R*.34,R*1.1]]);fill('#fff4e6');
    if(bui>0)for(let i=0;i<34;i++){const u=(frac(rand(i*2.7)+xoay*3.2)-.5)*2.9*R,v=(rand(i*6.1)-.5)*2*R,q=clamp(bui*1.7-rand(i*1.9)*.8);oval(u,v,R*.5*q,R*.17*q,alpha(i%2?'#f2b46a':'#e69a4f',.8),-.12)}}})}
// ---------- hai nhân vật ----------
// Cả hai dùng hệ tọa độ riêng: chân ở y=0, vai ở y≈-205, đầu ở y≈-300. lh/rh: điểm tay (riêng); lw/rw: điểm tay theo tọa độ ngoài.
const _tay=(o,x,y,s,dir,k,def)=>o[k+'w']?[(o[k+'w'][0]-x)/(s*dir),(o[k+'w'][1]-y)/s]:o[k+'h']||def;
function _chan(o,c,b){const {t=T,di=0,ngoi=0}=o,w=t*(o.sp||1.5)*TAU;for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=ngoi?96+d*14:di?46*cos(q):d*27,fy=ngoi?-12:di?-max(0,sin(q))*30-12:-12,hy=ngoi?-74:-104;limb(d*20,hy,fx,fy,di||ngoi?52:47,di||ngoi?54:47,-1,d>0?dark(c,.24):c,40);path(`M${fx-22} ${fy+13}h50q12-2 8-16q-8-17-28-17h-30z`,d>0?dark(b,.22):b);box(fx-23,fy+8,58,8,dark(b,.4),4)}}
// ANH MÔI GIỚI: đồ phi hành màu bạc hà may kiểu vest, cà vạt đeo ngoài áo, tóc vuốt trong mũ bong bóng
function moi(x,y,s=1,o={}){const {t=T,dir=1,look=[.4,0],smile=1,open=0,mood=0,ng=0,cv=0,shut,brow,bong=1,mu=1,chan=1,nho=0}=o,m=SH.mint,md=SH.mintD;at(x,y,0,s*dir,s);if(bong)softShadow(0,4,112,20,.34);
  const bob=o.di?abs(sin(t*(o.sp||1.5)*TAU))*9:2.5*sin(t*2.1);if(chan)_chan({...o,t},md,SH.kem);
  g.save();g.translate(0,-96-bob);g.rotate(ng);const S=d=>{const a=[d*52,-112],c=cos(ng),q=sin(ng);return[a[0]*c-a[1]*q,-96-bob+a[0]*q+a[1]*c]};
  box(-66,-124,132,104,'#157a76',26);                                                          // balo khí
  g.restore();
  // tay sau
  const L=_tay(o,x,y,s,dir,'l',[-88,-70+6*sin(t*2)]),sl=S(-1);let e=limb(sl[0],sl[1],L[0],L[1],62,62,o.lb??1,md,34);dot(e[0],e[1],20,SH.kemD);
  g.save();g.translate(0,-96-bob);g.rotate(ng);
  path('M-60 14C-74-60-64-128-30-136H30C64-128 74-60 60 14Q0 30-60 14Z',m);path('M26-136C64-128 74-60 60 14Q38 21 16 23C40-30 42-96 26-136Z',md);
  path('M-32-136L-4-64L0-20L4-64L32-136Q0-118-32-136Z',SH.kem);path('M-32-136L-52-118L-40-96L-46-88L-6-34L-4-64Z',lite(m,.32));path('M32-136L52-118L40-96L46-88L6-34L4-64Z',lite(m,.1));      // ve áo
  g.save();g.translate(0,-126);g.rotate(-cv*.9);path(`M-13 0H13L8 18L${20+cv*14} ${84+cv*6}L${cv*30} ${104-cv*10}L${-16+cv*10} ${82}L-8 18Z`,'#f0593a');path(`M-13 0H13L8 18H-8Z`,'#c93b2a');for(let i=0;i<3;i++)line(-9-i*2+cv*6*i,34+i*18,10+i*2+cv*8*i,26+i*18,'#ffd34d',5);g.restore();
  dot(34,-18,7,SH.vang);dot(34,6,7,SH.vang);box(-50,-62,28,9,SH.kem,4);poly([[-47,-62],[-41,-78],[-35,-62]],SH.vang);poly([[-38,-62],[-31,-74],[-25,-62]],'#fff');   // khăn túi
  box(-42,-150,84,22,SH.kem,11);box(-42,-139,84,9,SH.kemD,5);
  // đầu
  g.save();g.translate(0,-206);oval(0,4,52,54,'#f4a878');clip(()=>g.ellipse(0,4,52,54,0,0,TAU),()=>{oval(34,20,44,60,'#e08a64')});dot(-50,8,12,'#f4a878');
  path('M-54-2C-62-46-40-66-8-64C24-92 78-72 58-34C54-22 48-20 46-8C38-30 10-34-14-30C-34-28-44-18-44 2Z','#8c3a22');path('M-8-64C24-92 78-72 58-34C46-52 16-56-8-44Z','#c2592c');curve(-34-0,-50,0,-64,44,-52,'#e88a4a',5);
  oval(-34,26,12,8,'#f0593a55');oval(40,26,11,8,'#f0593a55');
  eyes(8,2,12.5,{gap:3.3,look,mood,brow,bc:'#6a2618',shut:shut??blink(t,3)});path('M4 14Q16 12 16 22Q10 27 2 24Z','#d97c58');
  path('M-16 33Q-2 22 8 30Q18 22 34 32Q20 38 8 34Q-4 40-16 33Z','#8c3a22');
  if(open>.05)mouth(9,38,34,{smile,open});else if(smile>.6){path('M-12 39Q9 46 30 38Q26 58 9 58Q-8 58-12 39Z','#5a1630');path('M-10 40Q9 47 28 39L26 47Q9 53-7 48Z','#fff');if(nho>0)spark(24,42,15*nho,'#fff',nho)}else curve(-8,45,9,45+smile*16,26,44,'#5a1630',5);
  g.restore();
  if(mu){const cy=-208;dot(0,cy,88,'#d8fff41f');ring(0,cy,86,'#eafff8cc',6);ring(0,cy,74,'#ffffff88',9,PI*.98,PI*1.32);dot(-58,cy+18,5,'#ffffffaa');ring(0,cy,78,'#ffffff40',6,-.5,.35);box(-46,-146,92,17,SH.kem,9);box(-46,-137,92,8,SH.kemD,4)}
  g.restore();
  const R=_tay(o,x,y,s,dir,'r',[90,-70+6*sin(t*2+1)]),sr=S(1);e=limb(sr[0],sr[1],R[0],R[1],62,62,o.rb??-1,m,34);const[ex,ey]=e;if(o.sau)o.sau(ex,ey);dot(ex,ey,21,SH.kem);const a=atan2(ey-sr[1],ex-sr[0]);dot(ex+cos(a+1.1)*15,ey+sin(a+1.1)*15,10,SH.kem);if(o.cam){g.save();g.translate(ex,ey);o.cam();g.restore()}
  done()}
// BẠN: đồ phi hành màu kem, kính mũ tối, chỉ thấy đôi mắt. Ai cũng là người này được.
function ban(x,y,s=1,o={}){const {t=T,dir=1,look=[.4,0],mood=0,ng=0,shut,lid=0,bong=1,chan=1,c=SH.kem,sau=0}=o,cd=mix(c,'#c98a6a',.42);at(x,y,0,s*dir,s);if(bong)softShadow(0,4,106,20,.34);
  const bob=o.di?abs(sin(t*(o.sp||1.5)*TAU))*9:2.5*sin(t*1.8+1);if(chan)_chan({...o,t},cd,SH.red);
  const S=d=>{const a=[d*50,-106],q=sin(ng),k=cos(ng);return[a[0]*k-a[1]*q,-96-bob+a[0]*q+a[1]*k]};
  g.save();g.translate(0,-96-bob);g.rotate(ng);if(!sau){box(-74,-128,62,120,SH.mintD,18);box(-74,-128,20,120,SH.mint,10)}g.restore();
  const L=_tay(o,x,y,s,dir,'l',[-84,-66+6*sin(t*1.8)]),sl=S(-1);let e=limb(sl[0],sl[1],L[0],L[1],60,60,o.lb??1,cd,34);dot(e[0],e[1],19,SH.brick);
  g.save();g.translate(0,-96-bob);g.rotate(ng);
  path('M-58 14C-72-56-62-122-28-130H28C62-122 72-56 58 14Q0 30-58 14Z',c);path('M24-130C62-122 72-56 58 14Q38 21 16 23C38-30 40-92 24-130Z',cd);box(-58,-12,116,13,SH.red,5);
  if(sau){box(-50,-122,100,116,SH.mintD,20);box(-50,-122,34,116,SH.mint,16);for(let i=0;i<3;i++)box(-6,-104+i*26,44,12,'#157a76',6);dot(-32,-96,8,SH.vang)}
  else{box(-30,-92,56,40,SH.mintD,8);box(-30,-92,56,34,SH.mint,8);dot(-16,-76,6,SH.vang);dot(0,-76,6,'#fff');box(9,-81,11,10,SH.red,3)}
  box(-40,-144,80,20,SH.red,10);
  g.save();g.translate(0,-204);dot(0,0,78,c);clip(()=>g.arc(0,0,78,0,TAU),()=>{dot(62,30,92,cd);dot(-14,-12,78,c)});box(-84,-16,14,38,SH.red,6);box(70,-16,14,38,dark(SH.red,.25),6);path('M-20-77Q0-81 20-77L16-52Q0-56-16-52Z',SH.red);
  if(!sau){path('M-54-8C-54-48-30-52 8-52C48-52 64-44 64-4C64 38 44 46 8 46C-34 46-54 34-54-8Z','#1c1040');clip(()=>path2('M-48-8C-48-42-26-46 8-46C44-46 58-38 58-4C58 32 40 40 8 40C-30 40-48 30-48-8Z'),()=>{box(-60,-60,130,110,vgrad(-50,46,'#3b2470','#54336f','#a04a55'));poly([[-60,30],[-36,-60],[-14,-60],[-40,60]],'#ffffff22');poly([[-8,-60],[2,-60],[-24,60],[-34,60]],'#ffffff16')});
    eyes(10,-3,15,{gap:3,look,mood,shut:shut??blink(t,8),lid,lidc:'#3b2470',bc:'#fff1d6',iris:'#1b0b3a'})}
  else{ring(0,0,60,alpha(cd,.7),6,.3,1.6);shine(-6,-10,70,.6)}
  oval(-38,-56,20,8,'#ffffffcc',-.6);g.restore();g.restore();
  const R=_tay(o,x,y,s,dir,'r',[86,-66+6*sin(t*1.8+1)]),sr=S(1);e=limb(sr[0],sr[1],R[0],R[1],60,60,o.rb??-1,c,34);const a=atan2(e[1]-sr[1],e[0]-sr[0]);g.save();g.translate(e[0]-cos(a)*26,e[1]-sin(a)*26);g.rotate(a);box(-8,-18,11,36,SH.red,4);g.restore();dot(e[0],e[1],20,SH.red);dot(e[0]+cos(a+1.1)*14,e[1]+sin(a+1.1)*14,9,SH.red);if(o.cam){g.save();g.translate(e[0],e[1]);o.cam();g.restore()}
  done()}
const path2=d=>{const m=d.match(/[MC]|-?\d+/g);let i=0;const n=()=>+m[i++];while(i<m.length){const q=m[i];if(q==='M'){i++;g.moveTo(n(),n())}else{if(q==='C')i++;g.bezierCurveTo(n(),n(),n(),n(),n(),n())}}};
// ---------- chìa khóa. Gốc = lỗ xỏ vòng, chìa rủ xuống. 0 vòm · 1 hang · 2 đất · 3 băng · 4 chìa cũ ----------
const CK=[['#ff9a3d','#d9662a','#ffd9a0'],['#9a5be0','#6b35b0','#d9b8ff'],['#b5562f','#7c3420','#f0a070'],['#4fd6ee','#2496c4','#d6fbff'],['#d3a54a','#94692a','#ffe9ac']];
function chia(i,x,y,s=1,r=0,o={}){const [c,d,l]=CK[i];at(x,y,r,s);
  box(-9,70,30,170,d,6);box(-13,66,26,172,c,6);box(-13,70,8,160,l,4);
  const R=[[196,34],[222,44],[178,22]],cat=i===4?[[190,40],[218,30]]:i===1?[[186,48],[222,34]]:i===2?[[178,30],[202,46],[224,30]]:R;for(const[yy,w]of cat){box(8,yy+3,w,17,d,3);box(8,yy,w,14,c,3)}
  box(-20,62,40,15,d,6);box(-20,59,40,13,l,6);
  if(i===4){dot(4,26,45,d);dot(0,22,45,c);ring(0,22,34,l,5,PI*.9,PI*1.6);g.save();dot(0,30,17,d);dot(0,28,15,dark(d,.5));g.restore();line(20,48,28,38,d,4);line(-30,40,-24,48,d,4)}
  else if(i===0){path('M-52 62A52 58 0 0 1 60 62Z',d);path('M-56 58A54 58 0 0 1 52 58Z',c);path('M-42 50A41 44 0 0 1 38 50Z','#bff6ea');curve(-2,8,-20,30,-20,50,'#ffffff',4);curve(-2,8,14,30,16,50,'#ffffff',4);curve(-36,32,-2,24,33,32,'#ffffff',4);dot(-8,48,8,'#2fae76');dot(6,46,10,'#38c486')}
  else if(i===1){path('M-56 62Q-62 0-22-18Q30-32 56 4Q66 34 62 62Z',d);path('M-60 58Q-66-4-26-22Q26-36 52 0Q62 30 56 58Z',c);path('M-30 58Q-32 14 0 12Q32 14 28 58Z','#2a1152');path('M-14 58Q-14 32 0 31Q16 32 13 58Z','#ffb347')}
  else if(i===2){box(-54,-18,112,80,d,14);box(-58,-22,112,80,c,14);box(-58,10,112,10,l);box(-58,32,112,7,d);box(-20,26,40,32,'#3a1420',6);box(-14,32,28,26,'#ffd34d',4);dot(-36,-4,6,l);dot(24,-8,7,d)}
  else{poly([[2,-34],[56,-4],[56,42],[4,64],[-48,42],[-48,-4]],d);poly([[0,-38],[52,-8],[52,38],[0,60],[-52,38],[-52,-8]],c);poly([[0,-38],[52,-8],[0,16],[-52,-8]],l);poly([[-52,-8],[0,16],[0,60],[-52,38]],'#8eeaf7');line(-34,14,-14,24,'#fff',6)}
  dot(0,-6-(i===3?10:0),9,i===4?dark(d,.5):alpha(d,.9));done()}
function chum(x,y,s=1,o={}){const {sw=0,n=5,goc=[-1.35,-.66,0,.66,1.35],bo=-1,r=64,k=.72}=o;at(x,y,0,s);ring(3,5,r,'#8a5a20',15);ring(0,0,r,'#ffd98a',12);ring(0,0,r,'#fff6da',4,PI*.9,PI*1.6);
  for(const i of[0,3,1,2,4]){if(i===bo||i>=n)continue;const a=(goc[i]??0)+sw*(.8+.12*i),X=sin(goc[i]*.95)*r,Y=cos(goc[i]*.95)*r;chia(i,X,Y,k,-a)}
  done()}
// ---------- mái vòm kính có vườn. (x,y) = giữa chân vòm, R bán kính ----------
function vuonTrong(x,y,R,t=T){const k=R/420;at(x,y,0,k);box(-400,-6,800,40,'#8a3a2a');box(-400,-14,800,16,'#4fc277',8);
  for(const[a,b,q,c]of[[-292,-8,.62,'#2fae76'],[-196,-8,.86,'#46c98a'],[206,-8,.95,'#2fae76'],[306,-8,.6,'#46c98a']])tree(a,b,q,{c,tr:'#7a3a3a',seed:a,t});
  box(-92,-150,176,142,SH.kemD,16);box(-100,-154,172,146,SH.kem,16);path('M-122-142Q-14-250 94-142Z',SH.red);path('M-14-196Q50-190 94-142H20Z',SH.brick);box(-44,-88,54,80,SH.mintD,8);dot(-2,-48,5,SH.vang);box(-84,-112,28,34,'#8fe6ff',6);box(26,-112,30,34,'#8fe6ff',6);
  for(let i=0;i<9;i++){const X=-150-i*0+i*0,xx=[-380,-350,-240,-130,120,146,262,352,384][i];curve(xx,-10,xx+4,-30,xx+3+3*sin(t*1.4+i),-44,'#2fae76',5);dot(xx+3+3*sin(t*1.4+i),-46,9,['#ff7a9a','#ffd34d','#fff'][i%3])}done()}
function vom(x,y,R,o={}){const {trong=vuonTrong,day=1,sang=1,cong=1,phong=1,c='#d2fff3'}=o;at(x,y);
  softShadow(0,14,R*1.35,R*.12,.4);
  clip(()=>g.ellipse(0,0,R,R*phong,0,PI,TAU),()=>{box(-R,-R*phong,2*R,R*phong+4,vgrad(-R*phong,0,'#bff5ee','#e6fff0','#fff6d8'));if(sang)glow(-R*.35,-R*.75,R*.9,'#ffffff',.6);if(trong)trong(0,0,R)});
  g.save();fade(.55);for(const q of[-.68,-.24,.24,.68]){g.beginPath();g.ellipse(0,0,abs(q)*R,R*phong,0,q<0?PI:-PI/2,q<0?PI*1.5:0);pen('#ffffff',R*.014)}for(const h of[.34,.66,.9]){const w=sqrt(1-h*h)*R;g.beginPath();g.ellipse(0,-h*R*phong,w,w*.13,0,0,PI);pen('#ffffff',R*.012)}g.restore();
  g.beginPath();g.ellipse(0,0,R,R*phong,0,PI,TAU);pen(SH.mintD,R*.05*day);g.beginPath();g.ellipse(0,0,R*.997,R*phong,0,PI,TAU);pen(c,R*.024*day);
  g.save();fade(.75);g.beginPath();g.ellipse(0,0,R*.88,R*.88*phong,0,PI*1.12,PI*1.36);pen('#ffffff',R*.045);g.beginPath();g.ellipse(0,0,R*.88,R*.88*phong,0,PI*1.4,PI*1.44);pen('#ffffff',R*.045);g.restore();
  box(-R*1.07,-R*.035,R*2.14,R*.13,SH.kemD,R*.04);box(-R*1.07,-R*.045,R*2.14,R*.075,SH.kem,R*.035);for(let i=0;i<11;i++)dot(-R*.95+i*R*.19,R*.005,R*.016,i%2?SH.red:SH.mint);
  if(cong){const w=R*.3,X=R*1.06;path(`M${X-w*.5} ${R*.08}V${-R*.2}Q${X-w*.4} ${-R*.36} ${X+w*.3} ${-R*.36}Q${X+w} ${-R*.36} ${X+w} ${-R*.18}V${R*.08}Z`,SH.kemD);path(`M${X-w*.5} ${R*.08}V${-R*.2}Q${X-w*.4} ${-R*.36} ${X+w*.2} ${-R*.36}Q${X+w*.72} ${-R*.36} ${X+w*.72} ${-R*.18}V${R*.08}Z`,SH.kem);dot(X+w*.16,-R*.11,R*.1,SH.mintD);dot(X+w*.16,-R*.11,R*.078,SH.red);ring(X+w*.16,-R*.11,R*.045,SH.kem,R*.016)}
  done()}
// ---------- phi thuyền, xe và máy ----------
function banhXe(x,y,r,q){at(x,y,q);dot(0,0,r,'#3a2140');dot(0,0,r*.76,'#8a7a9a');dot(0,0,r*.6,'#554468');for(let i=0;i<6;i++){at(0,0,i*TAU/6);box(-r*.07,0,r*.14,r*.7,'#b5a7c4',2);box(-r*.09,r*.86,r*.18,r*.18,'#211030',2);done();}dot(0,0,r*.2,'#e8dff2');done()}
function xeCuriosity(x,y,s=1,o={}){const {q=0,rad=0,look=[.4,0],mat=1,nhun=0}=o;at(x,y,0,s);softShadow(0,6,330,30,.4);
  const Y=-150+nhun;for(const X of[-220,0,210])line(X*.55,Y+10,X,-58,'#6a5878',18);for(const X of[-220,-10,210])banhXe(X,-58,58,q);line(-220,-70,-70,-128,'#cfc3dc',16);line(-70,-128,40,-86,'#cfc3dc',14);line(-70,-128,210,-74,'#cfc3dc',14);dot(-70,-128,16,'#8a7a9a');
  box(-240,Y-92,430,104,'#b8a9c6',14);box(-240,Y-98,430,72,'#f2ecf8',14);box(-240,Y-40,430,14,SH.red);for(let i=0;i<5;i++)box(-216+i*52,Y-84,34,28,i%2?'#d9cfe4':'#cabdda',5);
  at(-268,Y-70,-.42);box(-70,-34,120,68,'#4b3a5c',10);for(let i=0;i<6;i++)box(-66+i*20,-46,9,92,'#6f5c84',3);done();                                     // nguồn điện phía đuôi
  box(-10,Y-128,30,34,'#cfc3dc',4);
  if(rad>=0){const X=-120,Yy=Y-98;glow(X,Yy-26,150*rad,'#ffe04a',.9*rad);box(X-34,Yy-42,68,46,'#e0b43c',8);box(X-34,Yy-42,68,14,'#fff0a8',7);path(`M${X-22} ${Yy-42}L${X-34} ${Yy-70}H${X+34}L${X+22} ${Yy-42}Z`,'#ffd34d');dot(X,Yy-18,9,rad>.5?'#ff5a3a':'#8f2f2a')}   // máy dò RAD nhìn lên trời
  line(130,Y-90,130,Y-250,'#cfc3dc',22);line(125,Y-90,125,Y-250,'#f6f1fb',9);at(140,Y-280,.03*sin(T*1.2));box(-74,-46,170,92,'#b8a9c6',18);box(-74,-50,162,88,'#f6f1fb',18);if(mat){eye(0,-6,29,{look});eye(56,-6,20,{look})}box(-60,28,130,7,SH.red,3);done();
  line(190,Y-20,300,Y-96,'#cfc3dc',20);line(300,Y-96,372,Y-10,'#cfc3dc',17);dot(300,Y-96,17,'#8a7a9a');box(346,Y-26,62,52,'#8a7a9a',9);line(376,Y+26,376,Y+58,'#d9cfe4',12);done()}
function xeOppy(x,y,s=1,o={}){const {bui=0,sang=1,shut=0,dau=0,look=[0,-.4]}=o,b=c=>mix(c,'#8a4a34',bui*.72),k=c=>dark(b(c),(1-sang)*.55);at(x,y,0,s);softShadow(0,6,250,24,.4);
  for(const X of[-150,-10,140]){line(X*.5,-104,X,-38,k('#8a7a9a'),13);dot(X,-38,38,k('#3a2140'));dot(X,-38,27,k('#8a7a9a'));dot(X,-38,10,k('#d9cfe4'))}
  box(-110,-146,220,52,k('#c9a15a'),10);box(-110,-146,220,18,k('#ffe0a0'),8);
  const p=[[-250,-168],[-120,-188],[150,-188],[262,-166],[150,-146],[-130,-146]];poly(p,k('#26356e'));for(let i=0;i<8;i++)line(-190+i*52,-184,-196+i*52,-148,k('#5a78c8'),4);line(-232,-167,246,-166,k('#5a78c8'),4);poly(p,k('#9fb0e0'),5);if(bui>0){g.save();fade(bui*.8);poly(p,k('#c9764a'));g.restore()}
  at(70,-186,dau);line(0,0,0,-126,k('#cfc3dc'),16);line(-4,0,-4,-126,k('#ffffff'),6);at(4,-150,dau*1.2);box(-66,-30,132,58,k('#cfc3dc'),12);box(-66,-32,126,52,k('#ffffff'),12);for(const X of[-30,30]){dot(X,-6,24,k('#8a7a9a'));eye(X,-6,20,{look,shut,c:mix('#ffffff','#a88a90',1-sang)})}done();done();
  line(-120,-186,-120,-244,k('#cfc3dc'),7);oval(-120,-250,40,13,k('#ffffff'),-.3);done()}
function tauInSight(x,y,s=1,o={}){const {bui=0}=o,k=c=>mix(c,'#c9704a',bui*.75);at(x,y,0,s);softShadow(0,6,320,24,.35);for(const X of[-80,80]){line(X*.7,-90,X*1.5,-6,'#8a7a9a',10);oval(X*1.5,-4,26,8,'#6a5878')}
  for(const d of[-1,1]){line(d*70,-110,d*160,-118,'#8a7a9a',12);oval(d*250,-112,118,46,'#4b3a5c');oval(d*250,-120,118,46,k('#2f4a9a'));for(let i=0;i<8;i++){const a=i/8*TAU;line(d*250,-120,d*250+cos(a)*112,-120+sin(a)*42,k('#7f9ae0'),4)}ring(d*250,-120,1,'#fff',1);if(bui>0){g.save();fade(bui*.85);oval(d*250,-122,112,41,'#d98452');g.restore()}}
  path('M-96-84L-78-138H78L96-84Z','#c9a15a');path('M-90-100L-78-138H78L84-120Z','#fff0c8');box(-50,-186,80,50,'#f6f1fb',10);eyes(-10,-162,13,{gap:2.7,look:[.2,.3],lid:bui*.5,lidc:'#d9cfe4'});done()}
// ---------- voi: đứng, gốc ở giữa bốn chân ----------
function voi(x,y,s=1,o={}){const {rot=0,dir=1,c='#8e9cc4',gang=0,look=[.4,0],t=T,seed=0}=o,d=dark(c,.22),l=lite(c,.22);at(x,y,rot,s*dir,s);const q=gang*4*sin(t*14+seed);
  for(const[X,k]of[[-86,d],[54,d],[-50,c],[92,c]]){box(X-26,-92+q,52,92-q,k,14);box(X-26,-20,52,20,dark(k,.15),9);for(let i=0;i<3;i++)dot(X-15+i*15,-6,6,'#ffe9d6')}
  path('M-134-120C-140-210-70-236 10-232C90-232 128-190 122-120C116-70 60-58 0-58C-70-58-128-66-134-120Z',c);path('M-134-120C-128-66-70-58 0-58C60-58 116-70 122-120C100-92 40-86-10-86C-70-86-120-92-134-120Z',d);curve(-130,-150,-164,-130,-156,-86+8*sin(t*3+seed),d,9);
  g.save();g.translate(118,-182+q*.6);dot(8,0,62,c);path(`M52 6C82 26 84 70 72 104Q66 122 50 116Q52 72 36 52Z`,c);curve(66,48,78,44,80,42,d,4);curve(66,72,76,68,78,68,d,4);path('M28 44Q46 74 70 58Q50 54 44 34Z','#fff6e0');path('M-10-40C-70-84-96-30-78 26C-62 60-18 46-6 14Z',d);path('M-14-30C-58-64-80-24-66 18C-54 42-20 34-12 8Z','#c79ab4');eye(32,-12,12,{look,shut:gang>.5?.55:blink(t,seed)});if(gang>.3)curve(20,-32,34,-36,46,-24,d,6);oval(-14+36,16,11,7,'#ff8fa866');g.restore();
  curve(-60,-214,0,-226,56,-214,l,8);done()}

// giữ cảnh đang trượt vào nằm gọn trong khung của nó
const khungHinh=()=>{g.beginPath();g.rect(0,0,W,H);g.clip()};
// mũ tuyết trên mũ phi hành, theo hệ của ban()
function tuyetMu(x,y,s){at(x,y,0,s);path('M-74-330C-70-392-30-400 0-398C34-402 72-388 76-330C60-346 50-326 36-340C20-322 4-346-12-332C-30-350-46-324-58-340C-66-342-70-338-74-330Z','#ffffff');path('M20-398C52-394 72-380 76-330C64-344 56-332 50-338C50-370 40-388 20-398Z','#cfe0f5');for(let i=0;i<5;i++)poly([[-58+i*28,-246],[-46+i*28,-246],[-52+i*28,-222-10*rand(i)]],'#d6f2ff');done()}

// ==== src/01-dung-cu.js
// ===== Đồ dùng cho phần đầu: cửa kín khí, bàn tay cận, hạt không khí, trạm vũ trụ, bảng ghi =====
// Cửa két tròn mở quanh bản lề trái. th = góc mở (rad). Trả về vị trí tay nắm.
const LOP=[['#fff1d6','#e8c79a'],['#3fd0b0','#1d8f86'],['#8a7a9a','#5d4d70'],['#ffb25e','#d9803a'],['#fff1d6','#d8b58a'],['#cf4a2c','#8f2a22'],['#6fe0ff','#2f9ccc'],['#8a7a9a','#4b3a5c']];
function cuaKet(hx,cy,R,th,D=300){const c=cos(th),q=sin(th),k=1+.1*q,r=R*k,rx=max(6,r*c),x0=hx+rx,dz=D*q;
  // thân trụ: từ sau ra trước, mỗi lớp một dải
  const n=LOP.length;for(let i=n-1;i>=0;i--){const x1=x0+dz*(i+1)/n;g.beginPath();g.ellipse(x1,cy,rx,r*(1-.012*i),0,-PI/2,PI/2);g.lineTo(x0,cy+r);g.lineTo(x0,cy-r);g.closePath();fill(vgrad(cy-r,cy+r,LOP[i][0],LOP[i][0],LOP[i][1]));if(q>.3){g.save();fade(.5);g.beginPath();g.ellipse(x1-3,cy,rx,r*(1-.012*i),0,-PI/2,PI/2);pen('#ffffff',4);g.restore()}}
  oval(x0,cy,rx,r,SH.brick);oval(x0,cy,rx*.96,r*.96,SH.red);oval(x0,cy,rx*.8,r*.8,SH.brick);oval(x0-rx*.02,cy-r*.01,rx*.77,r*.77,'#dd5c38');
  for(let i=0;i<14;i++){const a=i/14*TAU;oval(x0+cos(a)*rx*.88,cy+sin(a)*r*.88,14*max(.3,c),14,SH.kem)}
  g.save();g.translate(x0,cy);g.scale(max(.05,c),1);g.rotate(o_quay(th));for(let i=0;i<3;i++){at(0,0,i*PI/3);box(-r*.42,-15,r*.84,30,SH.kemD,14);box(-r*.42,-17,r*.84,20,SH.kem,10);done()}ring(0,0,r*.4,SH.kemD,34);ring(0,-3,r*.4,SH.kem,22);dot(0,0,r*.1,SH.mint);g.restore();
  return[x0+rx*.4*1,cy+20]}
const o_quay=th=>-1.6+th*1.2;
function vachNha(x1,cy,hx,R){                 // tường mô-đun màu kem có lỗ cửa tròn, bên trong ấm sáng
  box(-600,-300,x1+600,1700,SH.kemD);box(-600,-300,x1+560,1700,'#f7e2bd');for(let i=0;i<9;i++)box(-600,-160+i*170,x1+560,6,'#e3c294');for(let i=0;i<8;i++)for(let j=0;j<9;j++)dot(x1-90-i*190,-130+j*170,9,'#d9b482');
  box(x1-40,-300,40,1700,'#d9ab78');const X=hx+R;dot(X,cy,R+66,SH.mintD);dot(X-5,cy-6,R+58,SH.mint);dot(X,cy,R+24,'#176b68');clip(()=>g.arc(X,cy,R+8,0,TAU),()=>{box(X-R-20,cy-R-20,2*R+40,2*R+40,vgrad(cy-R,cy+R,'#5a2a4a','#a84a3a','#f0a050'));glow(X,cy+80,R*1.1,'#ffd98a',.9);box(X-R,cy+R*.62,2*R,R,'#7a3040');for(let i=0;i<4;i++)ring(X,cy,R*(.88-i*.17),alpha('#ffd98a',.3),10);box(X-60,cy+20,120,R*.62,'#4a1d3a',14);dot(X+34,cy+140,8,SH.vang)})}
// bàn tay đeo găng, cận cảnh: các ngón cong quanh điểm nắm (0,0)
function tayTo(x,y,s,r=0,o={}){const {c=SH.kem,d=SH.kemD,ao=SH.mint,aoD=SH.mintD,co=0,cai=1}=o;at(x,y,r,s);line(60,-60,520,-420,aoD,270);line(46,-76,506,-436,ao,220);line(70,-120,178,-6+0,d,0.1);at(132,-116,-.68);box(-26,-150,74,300,d,26);box(-26,-150,40,300,c,20);done();
  for(let i=3;i>=0;i--){const X=-86+i*46,Y=34-i*30;line(X+70,Y-80,X-14,Y+6+co*16,d,60);line(X+70,Y-86,X-14,Y,c,50)}blob(62,-54,112,c,{amp:.03,t:0});blob(84,-30,84,alpha(d,.7),{amp:.03,t:0});if(cai){line(10,-128,-92,-68,d,64);line(8,-134,-92,-76,c,54);curve(-100,-92,-86,-100,-72,-94,d,5)}done()}
// hạt không khí có mặt
function khiHat(x,y,r,o={}){const {c=SH.mint,mat=1,look=[0,0],mood=0,smile=.6,t=T,seed=0,open=0,shut}=o;dot(x+r*.08,y+r*.1,r,dark(c,.3));dot(x,y,r,c);dot(x-r*.2,y-r*.24,r*.62,lite(c,.24));if(mat){eyes(x,y-r*.06,r*.22,{gap:3,look,mood,shut:shut??blink(t,seed),bc:'#17434a'});mouth(x,y+r*.34,r*.5,{smile,open,c:'#17434a'})}}
function binh(x,y,w,h,n,o={}){                 // chuông kính chứa n hạt
  const {t=T,ve}=o;softShadow(x,y+14,w*.72,30,.45);const p=()=>{g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h+w/2);g.arc(x,y-h+w/2,w/2,PI,TAU);g.lineTo(x+w/2,y);g.closePath()};g.beginPath();p();fill('#ffffff2a');clip(p,()=>{poly([[x-w*.42,y],[x-w*.42,y-h],[x-w*.26,y-h],[x-w*.26,y]],'#ffffff30');ve&&ve()});g.beginPath();p();pen('#eafffa',9);g.beginPath();g.arc(x,y-h+w/2,w*.42,PI*1.08,PI*1.36);pen('#ffffff',15);dot(x,y-h-16,24,SH.kem);box(x-w*.6,y-8,w*1.2,38,SH.brick,12);box(x-w*.6,y-12,w*1.2,24,SH.red,10)}
// trạm vũ trụ
function tramVT(x,y,s=1,r=0){at(x,y,r,s);for(const d of[-1,1])for(const e of[0,1]){const X=d*(330+e*150);for(const v of[-1,1]){box(X-56,v>0?26:-306,112,280,'#8a4a1f',5);box(X-52,v>0?30:-302,104,272,'#f0a23a',4);for(let i=0;i<7;i++)box(X-52,(v>0?30:-302)+i*39,104,4,'#b5652a');box(X-3,v>0?26:-306,6,280,'#fff0c0')}}
  box(-560,-14,1120,28,'#8a8fb8',6);box(-560,-14,1120,11,'#eef0ff',5);for(let i=0;i<22;i++)line(-550+i*50,-12,-525+i*50,12,'#6a6f9c',4);
  for(const d of[-1,1])box(d*200-34,30,68,190,'#dfe3f7',5),box(d*200-34,30,20,190,'#ffffff',4);
  box(-150,-64,300,128,'#a9b0d6',40);box(-150,-68,300,96,'#f4f6ff',38);box(-60,-190,120,380,'#a9b0d6',34);box(-60,-190,82,380,'#f4f6ff',30);box(-170,60,340,84,'#a9b0d6',32);box(-170,58,340,58,'#f4f6ff',28);for(let i=0;i<4;i++)box(-128+i*74,-46,38,14,'#6fa8ff',5);dot(0,-128,17,'#2a3a7a');box(-60,-86,120,12,SH.red);
  path('M-36 188L-54 224H54L36 188Z','#8a8fb8');path('M-54 224L-32 252H32L54 224Z','#6fe0ff');done()}
// bảng kẹp giấy nhìn từ trên
function bangGhi(x,y,s,r,ve){at(x,y,r,s);box(-336,-426,692,886,'#1b0b3a44',30);box(-350,-440,700,880,'#1d8f86',30);box(-350,-440,700,868,SH.mint,30);box(-306,-380,612,776,'#d9c3a0',8);box(-306,-386,612,776,'#fffaf0',8);ve&&ve();box(-120,-476,240,86,'#8a7a9a',20);box(-120,-480,240,66,'#cfc3dc',20);dot(0,-452,15,'#6a5878');done()}

// ==== src/10-gap-nhau.js
// ===== A. Gặp anh môi giới: cửa dày, bốn chìa, chìa thứ năm, câu hỏi về cửa sổ =====
KZ.enter({'bon-chia':{type:'zoom',x:1240,y:600,len:.7},'mo-cua-so':{type:'wipe',dir:'right',len:.55},'nha-mot':{type:'push',dir:'left',len:.5}});
KZ.film({
'cua-day'(s){const mo=s.on('Two moons',1.2,.5,inOut),x2=s.on('A blue sunset',1.4,.2,inOut),het=s.on('has told you',1.6,.2,inOut),day=s.on('except why',1.5,.1,inOut),th=lerp(.12+.05*sin(s.t*9)*(1-mo),lerp(.42,.98,het),max(mo*.55,het));
  const kx=lerp(lerp(1210,1130,mo),lerp(980,900,day),max(het,day)),k=lerp(lerp(1.62,1.0,mo),1.74,day),ky=lerp(lerp(520,540,mo),470,day);
  const up=s.on('Two moons',.8,.1,inOut)*(1-s.on('A blue sunset',.9,.2,inOut)),hh=x2*(1-het);camera(kx+230*up+300*hh+14*sin(s.t*.7),ky-120*up+10*hh,k+.22*up+.34*hh);const P=tronMau(NEN.ngay,NEN.xanh,x2*(1-.55*het));sao(P,{yc:720,mat:[1560,lerp(330,560,x2),62],seed:4});
  if(mo>0){const u=outBack(mo);phobos(1400+30*s.t*mo,190-160*(1-u),62*u);phobos(1690-8*s.t,120-160*(1-u),27*u,'#e6c3ae')}
  if(x2>0){g.save();fade(x2*(1-.6*het));glow(1560,560,420,'#7fd0ff',.85);dot(1560,560,58,'#eefaff');g.restore()}
  vachNha(1240,560,330,400);const H=cuaKet(330,560,400,th,330);
  // anh ta kéo cửa, tay kia khoe cảnh
  const co=(1-mo)*.16+.02,ax=lerp(H[0]+190,H[0]+250,het);
  const bx=lerp(lerp(1960,1640,seg(s.t,0,1.2)),1330,day);ban(bx,1010,1.5,{dir:-1,di:day>0&&day<1,ng:-.13*het*(1-day)*(1+.35*sin(s.t*5)),look:day>.3?[.8,-.3]:het>.2?[.95,.1]:x2>.3?[-.8,-.1]:mo>.3?[-.3,-.8]:[.7,-.1],lh:[-80,-60],rw:day>.55?[lerp(1240,1010,outBack((day-.55)/.45)),500]:null,rh:[84,-66]});
  if(day<=0)moi(ax,1010,1.55,{dir:-1,ng:-co+.03*sin(s.t*9)*(1-mo),look:mo>0?[-.7,-.6]:[.8,0],open:talk(s.t,.9),mood:mo<.3?-.3:0,brow:1,rw:[H[0]+16,H[1]-20],lw:mo>.1?[ax+lerp(150,190,mo),1010-lerp(330,520,mo)+26*sin(s.t*4)]:null,cv:.15*sin(s.t*3)});
  else{const e=outCubic(day);moi(lerp(ax,470,e),1010,1.55,{dir:1,ng:-.1*e,look:[.9,-.1],smile:day>.6?.9:.4,mood:.8,brow:1,rh:[lerp(80,150,e),lerp(-90,-236,e)],lh:[lerp(-88,-150,e),lerp(-70,-190,e)],cv:-.2})}
  if(day>.5){const y=560;const a=330+2*440*cos(th)*.5+440*cos(th)*.0;const X0=330+440*cos(.98)*1.0;ruler(X0+130,250,272,'',{p:(day-.5)*2,c:'#2a0f33'});for(let i=0;i<9;i++)line(X0+130+i*34,250,X0+130+i*34,250+(i%4?14:26),'#2a0f33',4)}
  done();vignette(.24)},
'bon-chia'(s){const b=s.on('he has four',.7,.25,inOut),k4=s.at('four keys'),mc=s.on('Each one',.6,.1);
  if(b<1){camera(960,540-20*s.p,1.02+.03*s.t);space({c:['#160b36','#38155a','#7a2a5e'],seed:5});hoaTinh(1130,1190,900,{xoay:s.t*.006+.3});
    // biển cho thuê cắm trên hành tinh, tàu con hạ cánh
    const u=outBack(seg(s.t,.1,.6,x=>x));at(900,322,-.09+.03*sin(s.t*2.4)*(1-s.p),u);box(-14,-40,28,170,'#7a3a2a');box(-14,-40,10,170,'#a85a3c');box(-236,-206,472,186,'#8f2f2a',16);box(-236,-214,472,186,SH.kem,16);box(-218,-198,436,154,'#fffaf0',10);path('M-196-98L-140-156L-84-98V-60H-196Z',SH.red);box(-152,-104,26,44,SH.vang);text(66,-120,'FOR RENT',56,{c:SH.brick,w:900,max:270,...(b>0?{qa:false}:0)});done();
    const l=outCubic(seg(s.t,.4,3,x=>x)),lx=lerp(1760,1330,l),ly=lerp(40,330,l);at(lx,ly,-.35*(1-l)+.12);if(l<.98)flame(0,70,.6,{seed:3});done();at(lx,ly,-.35*(1-l)+.12,.8);if(l<.98){at(0,58,PI,.7);flame(0,0,1);done()}path('M-60 40L-86 74M60 40L86 74','#cfc3dc',9);path('M-64 44Q-70-46 0-62Q70-46 64 44Z','#f6f1fb');path('M10-61Q70-46 64 44H22Q34-20 10-61Z','#cabdda');dot(-8,-10,22,'#2a3a7a');dot(-8,-10,16,'#8fe6ff');box(-64,30,128,16,SH.mint);done();phobos(300,240,74);done()}
  if(b>0){g.save();g.translate(0,(1-b)*1150);khungHinh();const a=s.t-k4;camera(960,560,1+.05*max(0,a)/5);bg('#ffcf7a','#f28a4a','#c9443a');rays(980,360,{n:16,c:'#fff3c4',a:.22,sp:.012});for(let i=0;i<7;i++)oval(180+i*290,1120,250,150,i%2?'#a8321f':'#b83f28');
    // bốn chìa rơi xuống xòe ra theo lời
    const X=960,Y=300,sw=.1*sin(s.t*2.3);ring(X+5,Y+8,150,'#8a4a1a',26);ring(X,Y,150,'#ffd98a',22);const V=[-1.02,-.34,.34,1.02],hi=i=>outBack(seg(a,-.25+i*.22,.25+i*.22,x=>x));chia(4,X+4,Y+148,1.5,.03+sw*.4);
    [0,3,1,2].forEach(i=>{const j=[0,1,2,3].indexOf(i),v=lerp(.1,V[j],hi(i));chia(i,X+sin(v)*150,Y+cos(v)*150,1.86,-v*.82+sw*(1+i*.15))});ring(X,Y,150,'#fff6da',7,PI*.9,PI*1.55);tayTo(X+66,Y-120,1.05,.12);
    if(mc>0){const e=outBack(mc);moi(lerp(-300,330,e),1500,2.9,{look:[.9,-.2],open:s.hit('a bargain')<-.1?talk(s.t,.9):0,nho:clamp(elastic(clamp(s.hit('a bargain')/.7))),brow:1.2,rh:[104,-226]})}done();g.restore()}vignette(.22)},
'chia-nam'(s){const w=s.on('That one is taken',.5,.15,inOut),f=s.hit('faster');
  if(w<1){const z=1+.06*s.t;camera(960,540,z);bg('#4a1a44','#8a2f4e','#e0643c');for(let i=0;i<4;i++){g.save();fade(.42);chia([0,1,3,2][i],[180,560,1420,1790][i],-190+30*(i%2),3.3,[.32,.16,-.2,-.38][i]+.02*sin(s.t*1.5+i));g.restore()}dim(.3,'#3a1038');glow(960,480,640,'#ffc76a',.55);
    const r=.1*sin(s.t*2.1)*(1-.4*s.p)+.05;at(960,-70,r);ring(0,40,96,'#ffd98a',24);chia(4,0,150,3.7,0);
    // thẻ giấy trống buộc vào lỗ chìa
    const q=s.on('no label',.5,.2);line(26,180,230,300+10*sin(s.t*3),'#fff1d6',6);at(236,300+10*sin(s.t*3),.22+.1*sin(s.t*2.6));box(-16,-20,240,140,'#7a2a3a66',12);box(-20,-28,240,140,SH.kem,12);dot(4,12,11,'#8a2f4e');box(36,20,150,8,'#e3c294',4);box(36,52,110,8,'#e3c294',4);if(q>0&&q<1.1){g.save();fade(q);ring(108,42,lerp(120,92,q),SH.red,9);g.restore()}done();done();
    // ngón tay lật chìa
    const u=outCubic(s.t/.9);line(lerp(-300,300,u)-420,1240,lerp(-300,300,u)+262,840,SH.kemD,196);line(lerp(-300,300,u)-430,1216,lerp(-300,300,u)+262,826,SH.kem,164);line(lerp(-300,300,u)-560,1300,lerp(-300,300,u)-130,1052,SH.red,236);done()}
  if(w>0){const n=f>-.2?1+1.1*seg(f,-.2,.4):1,di=s.t*230+(f>0?f*330:0);g.save();g.translate(0,(1-w)*1100);khungHinh();camera(960+20*sin(s.t),560,1.05);sao(NEN.hong,{yc:800,dx:di*1.6,mat:[420,330,96],seed:8});done();camera(960,540,1);
    // hai người đi trên sống đụn cát, máy đặt sát đất
    hills(870,'#7a2242',{amp:14,seed:3,dx:di*1.5,n:5});const mx=1240+max(0,f)*90;ban(560-max(0,f)*30,892,1.05,{di:1,sp:1.35*n,look:[.9,-.1],ng:.08,rh:[70,-120+10*sin(s.t*9)]});for(let i=0;i<5;i++)puff(mx-170-i*90,980,frac(s.t*2+i*.2)*1.0,{n:5,r:60,c:'#c9525e',seed:i});hills(1010,'#561a3e',{amp:12,seed:6,dx:di*2.4,n:5});moi(mx,1150,2.35,{di:1,sp:1.7*n,ng:.12,look:f>-.6?[.9,0]:[-.8,.1],smile:f>-.6?1:.3,open:f<-.3?talk(s.t,.7):0,mood:.4,brow:1,cv:-.7,rh:[-30,-128]});chum(mx-70,898,.95,{sw:.35*sin(s.t*9)});daTien(NEN.hong,{});done();g.restore()}vignette(.26)},
'mo-cua-so'(s){const q=s.on('the one you ask',.6,.1),m=s.on('open a window',.8,.2),z=lerp(1.0,1.09,s.p);camera(960,540,z);sao(NEN.hong,{yc:900,mat:null,seed:12,da:0});
  // bong bóng ý nghĩ: ô cửa sổ quê nhà
  const u=outBack(q),X=1330,Y=430;if(u>0){dot(760,560,26*u,'#fffaf0');dot(836,520,42*u,'#fffaf0');at(X,Y,0,u);for(const[a,b,r]of[[-260,20,200],[-120,-150,210],[130,-160,220],[290,0,210],[130,150,200],[-120,160,200]])dot(a+7,b+12,r,'#5a163033');for(const[a,b,r]of[[-260,20,200],[-120,-150,210],[130,-160,220],[290,0,210],[130,150,200],[-120,160,200]])dot(a,b,r+4*sin(s.t*2+a),'#fffaf0');box(-240,-120,520,300,'#fffaf0');
    cuaSo(20,10,1.05,m,s.t);done()}
  ban(430,1690,3.7,{look:m>.2?[.8,-.45]:q>.1?[.7,-.5]:[.2,0],mood:m>.2?.5:0,ng:.02*sin(s.t*2),rh:[70,-150]});
  // vai và mũ anh môi giới ở tiền cảnh, quay lưng
  const hx=1800;at(hx,1250,0,2.6);path('M-150 0C-150-100-90-128-50-134H50C90-128 150-100 150 0Z',SH.mintD);path('M-150 0C-150-100-90-128-50-134H-10C-60-100-80-60-80 0Z',SH.mint);dot(0,-206,52,'#8c3a22');path('M-54-196C-60-250-20-276 10-268C40-276 62-240 54-190Z','#a34a28');ring(0,-206,86,'#eafff8cc',7);dot(0,-206,86,'#d8fff41f');box(-46,-146,92,18,SH.kem,9);done();
  if(m>0)for(let i=0;i<12;i++){const k=frac(i/12+s.t*.32);const a=lerp(1330,500,k),b=430+120*sin(k*5+i)+60*(rand(i)-.5);g.save();fade(m*sin(k*PI));at(a,b,s.t*2+i);oval(0,0,22,9,i%3?'#46c98a':'#ffd34d');done();g.restore()}
  done();vignette(.22)}
});
// cửa sổ gỗ hai cánh, m = độ mở, bên ngoài là trời xanh và cây
function cuaSo(x,y,s,m,t=T){at(x,y,0,s);box(-206,-176,412,352,'#a8643a',10);box(-206,-176,412,340,'#d98f52',10);clip(()=>g.rect(-180,-152,360,296),()=>{box(-180,-152,360,296,vgrad(-152,144,'#5cc6ff','#c9f1ff'));cloud(-60+t*6,-70,.5);cloud(120-t*4,-110,.34);hills(100,'#5fcf7f',{amp:10,seed:3,n:12,base:300});tree(104,150,.62,{seed:2,t,sway:.05});tree(-120,150,.5,{seed:5,t,sway:.05,c:'#45c06d'})});
  for(const d of[-1,1]){const w=lerp(180,58,outCubic(m));g.save();g.transform(1,d*.24*m,0,1,d*180,0);box(d>0?-w:0,-152,w,296,'#bfeaff55');box(d>0?-w:0,-152,w,296,'#00000000');g.strokeStyle='#fff1d6';g.lineWidth=15;g.strokeRect((d>0?-w:0)+7,-145,w-14,282);line(d>0?-w:0,-4,d>0?0:w,-4,'#fff1d6',10);g.restore();
    const b=m*(26*sin(t*2.6+d)+30);path(`M${d*214} -186L${d*120} -186Q${d*(150)-b*1} -40 ${d*(168)-b*1.6} ${150+m*10*sin(t*3)}L${d*226} 160Z`,'#ff9a8a');path(`M${d*214} -186L${d*176} -186Q${d*196-b*.6} -40 ${d*204-b} 156L${d*226} 160Z`,'#e8705f')}
  box(-236,-200,472,24,'#a8643a',12);box(-228,164,456,30,'#a8643a',8);box(-228,160,456,18,'#f0b070',8);done()}

// ==== src/20-mai-vom.js
// ===== B1. Căn số 1: mái vòm, áp suất =====
KZ.enter({'gan-chan-khong':{type:'zoom',x:900,y:640,len:.7},'hai-con-voi':{type:'iris',x:960,y:700,len:.6},'tram-vu-tru':{type:'wipe',dir:'up',len:.6},'ghi-chu':{type:'push',dir:'up',len:.45},'tia-vu-tru':{type:'wipe',dir:'down',len:.55}});
// mặt đất nhìn trong vòm: sàn lát, bụi cây, khung kính phía sau, bên ngoài là Sao Hỏa
function trongVom(P,o={}){const {yc=640,mat=[1500,210,58],dx=0,cay=1}=o;sao(P,{yc,mat,dx,seed:21,da:0});box(-300,-300,W+600,yc+330,'#d8fff322');
  g.save();fade(.8);for(let i=-3;i<=3;i++)curve(960+i*70,-160,960+i*420,240,960+i*430,yc+200,i%1?'#fff':'#e9fff7',i?13:15);for(const[y,b]of[[90,60],[330,96]]){curve(-120,y+b,960,y-b,W+120,y+b,'#e9fff7',12)}g.restore();
  hills(yc+205,'#4fc277',{amp:10,seed:4,n:6});hills(yc+232,'#36a869',{amp:12,seed:7,n:5});if(cay){for(const[x,k,c]of[[90,1.35,'#2fae76'],[330,.95,'#46c98a'],[1650,1.1,'#46c98a'],[1860,1.5,'#2fae76']])tree(x,yc+260,k,{c,tr:'#7a3a3a',seed:x})}for(let i=0;i<16;i++){const x=60+i*122+40*rand(i),y=yc+300+90*rand(i*3);curve(x,y,x+3,y-26,x+5*sin(T*1.5+i),y-46,'#1f8f5c',7);dot(x+5*sin(T*1.5+i),y-48,13,['#ff7a9a','#ffd34d','#fff6e0','#c79bff'][i%4])}}
KZ.film({
'nha-mot'(s){const v=s.on('home number one',.5,.75,inOut),d=s.on('A glass dome',.7,.3),w=s.on('the whole planet',1.6,.25,inOut);
  if(v<1){camera(960+shake(6)[0],520,1.03);bg('#e8653a','#c23b35','#7a2342');rays(960,560,{n:18,c:'#ffd9a0',a:.17,sp:.02});const q=abs(sin(s.t*9.5));moi(960,1900+q*22,5.1,{ng:.05*sin(s.t*9.5),look:s.t>1.7?[.9,.1]:[.1,-.5],shut:s.t<1.5?.95:0,open:.55+.45*q,smile:1,mood:s.t>1.7?.7:0,brow:1.2,lh:[-118,-60],rh:[118,-60]});
    const h=seg(s.t,.5,2.4);for(let i=0;i<9;i++){const k=frac(s.t*1.5+i/9);g.save();fade(.32*h*(1-k));dot(960+(rand(i)-.5)*420,760-k*420,60+90*k,'#eafff8');g.restore()}done()}
  if(v>0){g.save();g.beginPath();const e=v*1.35;poly2([[0,0],[W*e,0],[W*e-W*.3,H],[0,H]]);g.clip();
    const k=lerp(lerp(1.62,1.34,outCubic((s.t-s.at('home number one'))/1.6)),.3,w);camera(960,540,1.02);sao(NEN.ngay,{yc:lerp(800,640,w),xaH:lerp(1.25,.62,w),mat:[1560,lerp(170,230,w),lerp(92,50,w)],seed:31});done();
    at(960,lerp(1010,850,w),0,k);vom(-110,0,540,{});const p=seg(s.t,s.at('home number one'),s.d,x=>x);moi(440-p*50,96,.78,{dir:-1,look:[.8,-.4],rh:[120,-230+16*sin(s.t*6)],open:talk(s.t,.6)});ban(610-p*50,112,.78,{dir:-1,di:p<.9,look:[.6,-.7]});done();
    if(w<.4){g.save();fade(1-w*2.5);daTien(NEN.ngay,{});g.restore()}g.restore()}vignette(.22)},
'gan-chan-khong'(s){const a=s.on('Outside',.7,.3,inOut),b=s.on('The pressure',.7,.2,inOut),c=s.on('less than one percent',.6,.15);
  if(a<1){camera(lerp(1080,1200,a),lerp(500,520,s.p),1.12);trongVom(NEN.ngay,{});ban(760,1180,2.3,{look:[.8,-.2],rw:[1110,640],ng:.06});moi(1500,1190,2.2,{dir:-1,look:[-.9,-.5],smile:.2,mood:.6,brow:1,open:0,lh:[-60,-190],rh:[70,-160],ng:-.06});if(s.t<3)for(let i=0;i<3;i++){const k=frac(s.t*.8+i/3);g.save();fade(1-k);text(1640+40*i+30*sin(s.t*3+i),420-k*160,'♪',70+16*i,{c:SH.brick,qa:false});g.restore()}done()}
  if(a>0){g.save();g.translate(0,(1-a)*1100);khungHinh();const z=lerp(1,2.05,c),X=lerp(960,1420,c),Y=lerp(560,690,c);camera(X,Y,lerp(1.04,z,b));sao(NEN.hong,{yc:760,mat:[250,190,60],seed:9});
    const V=(cx,n,look)=>binh(cx,930,560,740,0,{ve(){for(let i=0;i<n;i++){const r=34+12*rand(i),sx=.5+.9*rand(i+3),x=cx+(abs(frac(rand(i*3)+s.t*sx*.5)*2-1)-.5)*(500-2*r),y=905-r-abs(frac(rand(i*7)+s.t*(.4+.5*rand(i+8)))*2-1)*(700-2*r);khiHat(x,y,r,{c:i%4?SH.mint:'#6fe0ff',mat:i%3===0,seed:i,look:[sin(i),.2]})}}});
    V(520,74);binh(1420,930,560,740,0,{ve(){const x=1420+150*sin(s.t*.8),y=690+60*sin(s.t*1.3);if(c>0)ban(1300,1290,1.75,{look:[(x-1420)/170+.3,(y-690)/90],mood:.4,bong:0,rw:[1560,860]});khiHat(x,y,46,{look:[sin(s.t*1.9)*1.1,.1],mood:.9,smile:-.3})}});
    // hai hành tinh nhỏ gắn trên đế
    earth(520,1020,64,{spin:s.t*.05});hoaTinh(1420,1020,60);if(b<.9&&a>.6){g.save();fade(1-b*1.1);text(720,1020,'100%',62,{c:SH.kem,w:900,...(a<1?{qa:false}:0)});g.restore()}done();if(c>.1)tag(1590,300,'< 1%',{p:c,size:92,b:SH.brick});g.restore()}vignette(.25)},
'soi-luoi'(s){const m=s.on('With no suit',.65,.3,inOut),b=s.at('start to bubble');
  if(m<1){camera(960,560,1.08+.05*s.t/3);sao(NEN.ngay,{yc:640,mat:[420,210,70],seed:17});for(const[x,r,k]of[[760,150,3],[1010,170,8],[1220,130,5]])daCuoi(x,960,r,'#8a2f33',k);
    // nồi nước đặt trên đá lạnh, không có lửa, sôi sùng sục
    const X=980,Y=800,q=shake(5);at(X+q[0],Y+q[1]);path('M-290-250H290L262 40Q250 84 200 84H-200Q-250 84-262 40Z',SH.mintD);path('M-290-250H120L96 84H-200Q-250 84-262 40Z',SH.mint);box(-330,-210,60,80,'#157a76',24);box(270,-210,60,80,'#0f625f',24);oval(0,-250,292,64,'#157a76');clip(()=>g.ellipse(0,-246,270,52,0,0,TAU),()=>{oval(0,-236,272,54,'#4fc3f0');for(let i=0;i<22;i++){const k=frac(rand(i)+s.t*(1+rand(i+4))),x=(rand(i*3)-.5)*480,y=-236+(rand(i*5)-.5)*70;ring(x,y,38*k,'#ffffff',6*(1-k)+1);dot(x,y,34*k*(1-k)*3,'#c9f3ff')}});for(let i=0;i<16;i++){const k=frac(rand(i*2)+s.t*(.7+.5*rand(i)));dot((rand(i*9)-.5)*460,-270-k*260+k*k*120,(20+16*rand(i))*(1-k),'#bff0ff')}g.beginPath();g.ellipse(0,-250,281,58,0,0,PI);pen(SH.mintL,17);done();
    smoke(X-120,Y-280,{n:9,h:420,w:70,c:'#ffffff'});smoke(X+130,Y-280,{n:9,h:380,w:60,c:'#fff3dc',lean:-30});
    ban(330,1230,2.0,{look:[.8,.5],ng:.22,mood:.5,rh:[120,-110],lh:[-40,-110]});done()}
  if(m>0){g.save();g.beginPath();g.arc(960,560,max(.01,m)*1150,0,TAU);g.clip();const mo=.86+.14*sin(s.t*2.4),z=1+.05*(s.t-s.at('With no suit'))/4;camera(960,560,z);
    // từ trong miệng nhìn ra ngoài: hàm răng trên dưới, lưỡi, hành tinh đỏ
    sao(NEN.ngay,{yc:560,mat:[1230,340,62],seed:44});box(-300,-300,W+600,1700,'#00000000');
    const top=300-110*mo,bot=830+30*mo;g.beginPath();g.rect(-300,-300,W+600,1700);g.moveTo(300,570);g.bezierCurveTo(420,top-120,1500,top-120,1620,570);g.bezierCurveTo(1500,bot+150,420,bot+150,300,570);g.closePath();g.fillStyle=rgrad(960,560,380,1250,'#e0506a','#a8274c','#4a0f33');g.fill('evenodd');
    for(let i=0;i<5;i++){g.save();fade(.35);curve(-60+i*60,-40+i*34,960,-130+i*52,1980-i*60,-40+i*34,'#ff8fa0',12);g.restore()}
    for(let i=0;i<8;i++){const u=(i-3.5)/4,x=960+u*600,y=top-6+u*u*170;box(x-66,y-70,132,150-30*abs(u),'#e8d9c8',34);box(x-66,y-74,118,142-30*abs(u),'#fffaf0',32)}
    for(let i=0;i<8;i++){const u=(i-3.5)/4,x=960+u*560,y=bot+22-u*u*150;box(x-60,y-50,120,130,'#e8d9c8',30);box(x-60,y-50,106,120,'#fffaf0',28)}
    path(`M250 1400C230 1010 480 ${835+14*sin(s.t*3)} 960 ${835+14*sin(s.t*3)}C1440 ${835+14*sin(s.t*3)} 1690 1010 1670 1400Z`,'#f0607a');path(`M430 1400C430 1070 610 ${890+12*sin(s.t*3)} 960 ${890+12*sin(s.t*3)}C1310 ${890+12*sin(s.t*3)} 1490 1070 1490 1400Z`,'#ff8a9a');curve(960,900,944,990,960,1200,'#d94a68',14);
    const h=s.t-b+.35;for(let i=0;i<34;i++){const k0=rand(i*1.7)*1.1,k=h-k0;if(k<0)continue;const q=frac(k*(.6+.5*rand(i))),x=960+(rand(i*3.3)-.5)*1160,y=950+abs(x-960)*.12+90*rand(i*5),r=(30+44*rand(i*7));if(q<.7){const e=outCubic(q/.7);dot(x,y-e*r*.8,r*e,'#e6fbff');dot(x-r*.3*e,y-e*r*1.15,r*.24*e,'#ffffff');ring(x,y-e*r*.8,r*e,'#9fe6ff',5)}else for(let j=0;j<6;j++){const a=j/6*TAU,p=(q-.7)/.3;dot(x+cos(a)*r*(1+p),y-r*.8+sin(a)*r*(1+p),9*(1-p),'#e6fbff')}}
    for(let i=0;i<7;i++){const k=frac(s.t*.35+i/7);g.save();fade(.4*seg(h,0,.8)*sin(k*PI));dot(560+800*rand(i*3.7),900-k*480,60+80*k,'#fff');g.restore()}done();g.restore()}vignette(.25)},
'hai-con-voi'(s){const v=s.on('On every square',.6,.3,inOut),n2=s.on('square meter',.8,-.35),n=s.on('ten tons',.5,.2),z=s.on('two elephants',1.0,.25,inOut);
  if(v<1){camera(960,540,1.04+.02*s.t);sao(NEN.ngay,{yc:760,mat:[1600,180,66],seed:6});const p=seg(s.t,.1,2.6,x=>x);const R=600;vom(1060,1010,R,{phong:.95+.03*sin(s.t*7)*p,trong(){vuonTrong(0,0,R*.9);for(let i=0;i<80*p;i++){const a=rand(i*1.3)*PI,q=sqrt(rand(i*2.9))*(R-60),k=clamp((p*80-i)/6),x=lerp(60-R,cos(a)*q+14*sin(s.t*6+i),outCubic(k)),y=lerp(-70,-abs(sin(a)*q)-20+14*cos(s.t*5+i*2),outCubic(k));khiHat(x,y,26+9*rand(i),{mat:i%3===0,seed:i,c:i%5?SH.mint:'#6fe0ff',look:[0,-1],mood:-.5,smile:.2})}}});
    // bình khí bơm vào qua vòi, bạn đạp bơm
    line(330,960,470,930,'#5a1630',26);line(330,960,470,930,'#8a2a3a',16);const f=.5+.5*sin(s.t*8);box(170,880-50*f,120,26,SH.vang,8);box(214,880-50*f,32,110+50*f,'#cfc3dc');box(150,960,170,60,SH.brick,12);ban(220,880-50*f+10,1.25,{look:[.9,-.4],ng:.05,bong:0,mood:.4});done()}
  if(v>0){g.save();g.beginPath();g.arc(960,300,max(.01,v)*1400,0,TAU);g.clip();
    const K=lerp(2.5+.12*sin(s.t*.8),.5,z);camera(960,lerp(300,930,z),K);bg('#ffd9a0','#f9b56e','#e8804c');if(z>.02){for(let i=0;i<5;i++)oval(960,2540+i*60,4200,820,['#b6412c','#a83a2a','#99332a','#8a2c28','#7c2331'][i]);}
    // vòng kính nhìn cắt ngang: ô kính một mét ở giữa khung hình
    const R=1500,cx=960,cy=1720;if(z<1){glow(960,60,900,'#fff6d8',.7)}g.save();g.beginPath();g.arc(cx,cy,R,PI,TAU);g.closePath();fill(vgrad(cy-R,cy,'#d6fbf0','#eafff2','#fff3cf'));g.restore();
    at(cx,cy,0,3.05);vuonTrong(0,0,420);done();if(z>.2){ban(700,cy-4,1.9,{look:[.3,-1],mood:.8,lh:[-104,-150],rh:[100,-250]});moi(1230,cy-4,1.9,{dir:-1,look:[.3,-.9],smile:1,rh:[110,-200],open:talk(s.t,.4)})}
    const vo=[];for(let i=-6;i<=6;i++)vo.push(i);for(const i of vo){const a=-PI/2+i*.2,hi=i===0?1:clamp(z*2.2-abs(i)*.12);if(hi<=0)continue;for(const d of[-1,1]){const b=a+d*.052*(1),j=4*sin(s.t*13+i*2+d),rr=R-34+j*.5;const k=i===0?outBack(clamp((n2*1.6)-(d>0?.5:0))):outBack(hi);voi(cx+cos(b)*rr,cy+sin(b)*rr,.56*k,{rot:b+PI/2+PI,dir:d,gang:1,seed:i*3+d,c:d>0?'#8e9cc4':'#a68fc0'})}}
    g.beginPath();g.arc(cx,cy,R,PI,TAU);pen(SH.mintD,46);g.beginPath();g.arc(cx,cy,R+4,PI,TAU);pen('#c9fff0',30);for(let i=-7;i<=6;i++){const a=-PI/2+(i+.5)*.2;at(cx+cos(a)*R,cy+sin(a)*R,a+PI/2);box(-20,-44,40,84,SH.kemD,8);box(-20,-44,28,84,SH.kem,8);dot(-4,-4,8,SH.brick);done()}
    for(let i=0;i<2;i++){const k=frac(s.t*1.4+i/3);g.save();fade((1-z)*n*sin(k*PI));arrow(680+i*560,190,680+i*560,130-50*k,'#ffffff',18);g.restore()}
    if(z<.3)ruler(cx-150,cy-R-50,300,'1 m',{p:v*(1-z*3),size:34,c:SH.brick});
    if(z<.25){g.save();ban(560,730,.95,{look:[.5,-1],mood:.8,lh:[-104,-130],rh:[100,-150]});moi(1330,730,.95,{dir:-1,look:[.4,-.9],smile:1,rh:[112,-190],open:talk(s.t,.4)});g.restore()}done();
    if(n>0&&z<.2)tag(960,900,'10 TONS',{p:n*(1-z*4),size:120,b:SH.brick});g.restore()}vignette(.2)},
'giu-mai'(s){const m=s.on('On Mars',.6,.25,inOut),x=lerp(W+260,W/2,m);
  // Trái Đất: ngôi nhà, cột và người chống mái
  const P1=()=>{camera(lerp(960,480,m)+W/2-lerp(960,480,m)*1,540,1);bg('#58c5f5','#a6e6fb','#e9fbe0');done();g.save();g.translate(lerp(960,468,m),900);g.scale(lerp(1,.74,m),lerp(1,.74,m));g.translate(-960,-900);sun(330,190,70,{halo:2});clouds(5,{y0:90,y1:330,s:1});hills(760,'#7fd38a',{amp:36,seed:3});hills(850,'#4fb86b',{amp:20,seed:8});tree(420,900,1.3,{seed:3});tree(1500,890,1.1,{seed:4,c:'#45c06d'});box(-300,900,W+600,420,'#3a9a58');
    const d=5*sin(s.t*8)+18*bump(s.hit('roof up'),-.1,.15,.3,.6);box(640,560,640,350,SH.kemD);box(640,560,560,350,SH.kem);box(690,640,150,150,'#8fe6ff',8);box(1060,640,150,150,'#8fe6ff',8);box(870,690,160,220,'#a8643a',10);dot(1004,800,9,SH.vang);
    at(0,d);path('M560 580L960 300L1360 580Z','#c23b35');path('M960 300L1360 580H1040Z','#96262e');box(540,560,840,46,'#7a1f2c',10);for(let i=0;i<4;i++)curve(690+i*150,540-0*i,760+i*150,510,830+i*150,540,'#e86a5a',7);done();
    for(const q of[600,1320]){box(q-26,610+d,52,300-d,'#8a93b8',6);box(q-26,610+d,20,300-d,'#c9d0ea',6)}
    folk(0,500,915,1.5,{lh:[-58,-190+d/1.5],rh:[88,-216+d/1.5],lb:-1,rb:1,look:[.3,-.8],mood:.5});folk(3,1420,915,1.5,{dir:-1,lh:[-58,-190+d/1.5],rh:[88,-216+d/1.5],lb:-1,rb:1,look:[.3,-.8],mood:.5});arrow(960,150-0+20*sin(s.t*5),960,270+20*sin(s.t*5),'#ffffff',26);g.restore()};
  P1();
  if(m>0){g.save();g.beginPath();poly2([[x+70,0],[W+10,0],[W+10,H],[x-70,H]]);g.clip();g.translate(480,0);sao(NEN.ngay,{yc:760,mat:[1350,170,54],seed:52});const u=26*sin(s.t*3.2)+40*s.on('roof down',.5,.15,outBack);
    box(700,650,520,280,SH.kemD);box(700,650,450,280,SH.kem);dot(960,800,70,SH.mintD);dot(960,800,54,SH.red);ring(960,800,30,SH.kem,9);for(const q of[780,1140])box(q-34,720,68,68,'#8fe6ff',10);
    const Y=600-u;for(let i=0;i<5;i++){const k=frac(s.t*1.2+i/5);g.save();fade(sin(k*PI));arrow(760+i*100,660,760+i*100,660-90*k-20,'#ffffff',12);g.restore()}
    at(960,Y,.03*sin(s.t*2.7));path('M-320 0Q-300-230 0-250Q300-230 320 0Z','#bff5ea');path('M0-250Q300-230 320 0H120Q140-200 0-250Z','#7fdcc8');box(-340,-8,680,34,SH.mintD,12);for(const q of[-200,-70,70,200])curve(q*1.1,0,q,-150,0,-248,'#ffffffbb',8);done();
    for(const[a,b,c]of[[660,700,-1],[1260,1220,1]]){line(a+c*30,Y+10,a+c*150,930,'#5a1630',16);line(a+c*30,Y+10,a+c*150,930,SH.vang,8);daCuoi(a+c*160,950,60,'#7c2331',a)}
    // bạn treo người giữ mái
    const hy=Y+16;ban(815,hy+430-20+8*sin(s.t*5),1.35,{bong:0,look:[.4,-.9],mood:.9,lw:[690,hy],rh:[82,-92],lb:1});moi(1110,hy+420+8*sin(s.t*5+1),1.35,{bong:0,dir:-1,look:[.4,-.6],mood:.9,smile:.3,lw:[1245,hy],rh:[84,-96],lb:1,cv:.6*sin(s.t*4)});
    g.restore();line(x+70,-10,x-70,H+10,'#fff6e0',18)}vignette(.2)},
'tram-vu-tru'(s){const w=s.on('But up there',1.0,.3,inOut),o=s.on('opened a window',.6,.5),no=s.hit('opened a window');
  if(w<1){const z=lerp(1.05,1.0,s.p);g.save();const k=1+2.4*w*w;g.translate(960,600);g.scale(k,k);g.translate(-960,-600);space({c:['#050a2a','#0c1a4a','#143070'],seed:7,dx:s.t*10,neb:['#1c4fb8','#2a2f9c','#1c7fb8']});earth(960,1560,980,{spin:.1+s.t*.006,ang:-1.9});glow(960,600,700,'#6fd0ff',.25);
    tramVT(lerp(820,960,smooth(s.t/5)),lerp(430,440,s.p),lerp(.9,1.34,smooth(s.t/5.5)),-.2+.07*smooth(s.t/5));
    // những sợi gió vẽ không khí nằm yên trong thân trạm
    const y=s.on('held its air in',.6,.2);if(y>0)for(let i=0;i<12;i++){const a=i/12*TAU+s.t*1.4;g.save();fade(y*.95);khiHat(960+cos(a)*(112+8*sin(s.t*3+i)),440+sin(a)*46,13,{mat:0});g.restore()}g.restore();}
  if(w>0){g.save();fade(smooth(w*2-1));camera(960,540,1.05+.03*(s.t-s.at('But up there')));bg('#1a2350','#26346e','#1a2350');for(let i=0;i<12;i++){box(-60+i*170,-40,150,1200,i%2?'#2c3b7a':'#334488',10);box(-40+i*170,40,110,70,'#4a5fae',8);dot(0+i*170,170,12,i%3?SH.vang:SH.mint)}
    // cửa sổ vòm bảy ô nhìn xuống Trái Đất
    const X=1090,Y=520;dot(X,Y,478,'#8a93c4');dot(X-6,Y-8,462,'#dfe5ff');const oK=(ve)=>{clip(()=>g.arc(X,Y,424,0,TAU),ve)};oK(()=>{space({c:['#050a2a','#0c1a4a','#143070'],seed:3});earth(X+60,Y+560,620,{spin:.4+s.t*.01,ang:-1.8})});ring(X,Y,424,'#8a93c4',26);ring(X,Y,190,'#dfe5ff',36);ring(X,Y,190,'#8a93c4',10);for(let i=0;i<6;i++){const a=i/6*TAU+.26;line(X+cos(a)*200,Y+sin(a)*200,X+cos(a)*424,Y+sin(a)*424,'#dfe5ff',36);line(X+cos(a)*200+5,Y+sin(a)*200+6,X+cos(a)*424+5,Y+sin(a)*424+6,'#8a93c4',8)}
    // tay nắm đỏ, phi hành gia tóc bay với tay ra rồi khựng lại
    const hx=X-206,hy=Y+10;box(hx-60,hy-20,120,44,'#8f2f2a',20);box(hx-60,hy-24,120,36,SH.red,18);
    const r=lerp(0,1,o),st=clamp(no/.25);const tx=lerp(690,hx-90+(st>0?-70*outBack(st):0),r),ty=lerp(700,hy+(st>0?-10:0),r);at(0,0);
    folk(1,470+10*sin(s.t),1230+14*sin(s.t*1.4),2.75,{c:{top:'#f0793a',leg:'#3b4a8a'},look:st>.4?[1,-.2]:[.9,-.3],mood:st>.3?1:0,open:st>.3?.5:0,smile:st>.3?.1:.7,rh:[(tx-470)/2.75,(ty-1230)/2.75+92],lh:[-80,-60]});done();
    if(st>0){const e=outBack(st);at(hx,hy-150,0,e);dot(0,0,74,'#fff');ring(0,0,62,SH.red,18);line(-42,-42,42,42,SH.red,18);curve(-36,-8,-10,-30,14,-8,'#5a78c8',9);curve(-30,18,-4,-4,28,16,'#5a78c8',9);done()}
    // bút bi trôi trong không trọng lực
    at(1650+30*sin(s.t),830+30*cos(s.t*.8),s.t*.5);box(-70,-9,140,18,SH.mint,9);poly([[70,-9],[96,0],[70,9]],SH.kem);done();done();g.restore()}vignette(.28)},
'ghi-chu'(s){const v=seg(s.t,.05,1.1,x=>x),no=s.on('is a no',.4,.05),v2=s.on('The agent writes',1.5,-.1,x=>x),k=s.on('Windows',.5,.1),tx=s.on('very secure',.45,.05);camera(lerp(900,960,s.p),560,1.12+.05*s.p,-.02*s.p);
  // bàn đá đỏ nhìn thẳng từ trên xuống
  bg('#c9482f');for(let i=0;i<16;i++)curve(-100,40+i*78,700+200*rand(i),i*78-10+60*rand(i+4),2050,60+i*78,i%2?'#b53d2a':'#da5c3a',9);for(let i=0;i<12;i++)daCuoi(rand(i*3)*1900,120+rand(i*5)*960,18+26*rand(i),'#a83626',i);
  for(let i=0;i<3;i++){const X=1640-10*i,Y=250+i*250;at(X,Y,.5+.2*i);path('M-46-90Q0-120 46-90L52 60Q46 96 0 98Q-46 96-52 60Z','#9a3426');for(let j=0;j<5;j++)box(-38,-66+j*30,76,14,'#8a2c22',5);done()}
  bangGhi(880,560,1.04,-.05,()=>{text(0,-318,'HOME No. 1',62,{c:SH.brick,w:900});line(-250,-268,250,-268,'#e3c294',6);
    // ô cửa sổ vẽ tay, gạch chéo, rồi ổ khóa to đè lên
    const y=-60;g.save();if(v>0){g.setLineDash([1160*v+.1,2000]);g.strokeStyle='#2f6fa8';g.lineWidth=13;g.strokeRect(-150,y-150,300,270);const q=clamp(v*2-1);if(q>0){g.setLineDash([270*q,2000]);line(0,y-150,0,y+120,'#2f6fa8',12);line(-150,y-15,150,y-15,'#2f6fa8',12)}}if(no>0){fade(1-k);g.setLineDash([620*clamp(no*2),2000]);line(-190,y-180,190,y+150,SH.red,24);if(no>.5){g.setLineDash([620*(no*2-1),2000]);line(190,y-180,-190,y+150,SH.red,24)}}g.setLineDash([]);g.restore();
    if(k>0){at(0,y+8,-.08,outBack(k)*1.15);g.beginPath();g.arc(0,-46,48,PI,TAU);pen('#94692a',26);box(-84,-48,168,138,'#b5802f',22);box(-84,-52,168,124,SH.vang,22);dot(0,2,19,'#7a4a1a');box(-8,4,16,44,'#7a4a1a',6);done()}
    if(tx>0){g.save();fade(tx);text(0,196,'VERY SECURE',64,{c:SH.mintD,w:900});g.restore();for(let i=0;i<5;i++){const e=outBack(clamp(tx*3-i*.45));at(-150+i*75,290,.1*i,e*3.1);spark(0,0,11,SH.vang);done()}}
  });
  // tay anh ta cầm bút, viết theo nét
  const dg=(v>0&&v<1)||(no>0&&no<1)||(v2>0&&v2<1&&k<=0),ra=outCubic((s.hit('Windows')+.25)/.4),px=lerp(lerp(860,1010,v),1290,ra)+(dg?90*sin(s.t*9):0),py=lerp(lerp(420,520,v),760,ra)+(dg?60*cos(s.t*7):0);at(px,py);line(2,0,150,-190,'#5a1630',30);line(2,0,150,-190,'#f0593a',21);line(0,0,20,-24,SH.vang,20);done();at(px+96,py+34,.1);line(180,170,760,560,SH.mintD,250);line(170,150,750,540,SH.mint,200);line(120,110,220,190,SH.kem,214);for(let i=0;i<4;i++){line(70+i*16,20+i*44,-26+i*12,-34+i*40,SH.kemD,54);line(70+i*16,16+i*44,-26+i*12,-38+i*40,SH.kem,45)}done();done();vignette(.25)},
'tia-vu-tru'(s){const v=s.on('Cosmic rays',.8,.3,inOut),x=s.on('They go through',.7,.35,inOut),a=s.hit('through the roof'),b=s.hit('through you'),c=s.hit('into the floor');
  // tia bám máy: vũ trụ sâu -> vòm -> người -> sàn
  if(x<1){const e=v;camera(960,540,1);if(e<1){trongVom(NEN.ngay,{mat:[1180,190,80]});lightShafts({n:5,c:'#fff3b0',a:.32});moi(1370,1180,2.1,{dir:-1,look:[.2,-.7],shut:.0,rh:[110,-240],smile:1,open:talk(s.t,s.t<2?.8:0)});ban(660,1190,2.1,{look:[.6,-.9],ng:-.08,mood:s.on('Something else',.4)*.7});for(let i=0;i<8;i++){const t0=s.at('Something else')+i*.28,k=(s.t-t0)/.2;if(k>0&&k<1.6){const X=140+((i*3)%8)*215;g.save();fade(1-max(0,k-1)/.6);line(X+300,-100,X,1200,alpha('#c79bff',.8),16);line(X+300,-100,X,1200,'#ffffff',6);g.restore()}}}
    if(e>0){g.save();fade(e);const q=s.t-s.at('Cosmic rays');space({c:['#0c0730','#2a1060','#4a1a6e'],seed:12,dx:-q*420,dy:-q*260});sunXa(300,240,q);speedLines({n:26,a:.5,sp:2.2,ang:.55,c:'#c79bff',len:420});
      // hạt nhân nguyên tử lao tới, có mặt gan lì
      for(let i=0;i<6;i++){const X=[960,330,1530,560,1700,1240][i]+20*sin(s.t*5+i),Y=[560,820,300,250,860,960][i]+16*cos(s.t*6+i),r=[lerp(.55,1.5,smooth(q/3.6)),.32,.42,.26,.34,.24][i]*(i?1+.12*q:1);g.save();const L=700*r;poly([[X-40*r,Y-100*r],[X+30*r,Y-150*r],[X-L*1.5,Y-L*.95]],alpha('#c79bff',.4));poly([[X-110*r,Y+20*r],[X-40*r,Y-100*r],[X-L*1.4,Y-L*.8]],alpha('#ff9ad0',.4));hatNhan(X,Y,190*r,i);g.restore()}g.restore()}done()}
  if(x>0){g.save();g.beginPath();const w=x*1.35;poly2([[0,0],[W,0],[W,H*w],[0,H*w-H*.3]]);g.clip();
    // cắt dọc: mái, người, sàn; máy hạ theo tia
    const cy=lerp(lerp(300,620,seg(a,-.05,.5,inOut)),1130,seg(c,-.5,.3,inOut));camera(960,cy,1.12);bg('#ffdca0');box(-300,-700,W+600,1000,vgrad(-700,250,'#2a1466','#c9506a','#f9bd76'));for(let i=0;i<5;i++)spark(200+i*380,-120+60*rand(i),8,'#fff');box(-300,200,W+600,1000,vgrad(200,1000,'#d6fbf0','#fff3cf'));tree(300,1010,1.7,{seed:3,c:'#2fae76'});tree(1640,1010,1.9,{seed:4,c:'#46c98a'});
    curve(-200,330,960,60,2120,330,SH.mintD,66);curve(-200,322,960,52,2120,322,'#c9fff0',42);
    box(-300,1000,W+600,60,'#4fc277');box(-300,1050,W+600,900,'#a83a2a');for(let i=0;i<14;i++)daCuoi(60+i*150,1130+rand(i)*300,30+30*rand(i*2),'#8a2c28',i);
    ban(960,1010,2.15,{look:[-.2,b>0?.4:-.8],mood:b>-.4?1:.4,ng:0,lh:[-96,-120],rh:[96,-120]});
    // xuyên người: khoảnh khắc nhìn thấu xương
    const xr=bump(b,-.05,.1,.5,.9);if(xr>0){g.save();fade(xr);at(960,1010,0,2.15);path('M-58-82C-72-152-62-218-28-226H28C62-218 72-152 58-82Q0-66-58-82Z','#1c1040');dot(0,-300,78,'#1c1040');path('M-34-306C-34-350 34-350 34-306C34-280 22-272 18-258H-18C-22-272-34-280-34-306Z','#d9fbff');dot(-13,-304,10,'#1c1040');dot(13,-304,10,'#1c1040');box(-4,-228,8,132,'#d9fbff',4);for(let i=0;i<4;i++)curve(-40+i*3,-196+i*22,0,-216+i*22,40-i*3,-196+i*22,'#d9fbff',8);done();g.restore()}
    for(const[X,dl]of[[960,0],[520,.35],[1400,.55],[740,.8],[1200,1.05]]){const t0=a+.12-dl,k=clamp(t0/.75);if(t0<0)continue;const y=lerp(-300,1300,k);g.save();fade(X===960?1:.6);line(X-(y+300)*.0,-400,X,y,alpha('#c79bff',.75),X===960?13:8);line(X,max(-400,y-260),X,y,'#ffffff',X===960?9:5);hatNhan(X,y,X===960?42:24,2);g.restore();for(const yy of[60,1040]){const h=t0-(yy+300)/1600*.75;burst(X,yy,h,{n:12,r:X===960?170:90,c:['#fff','#c79bff','#ff9ad0'],size:14,seed:X})}}
    done();g.restore()}vignette(.25)}
});
function hatNhan(x,y,r,seed=0){glow(x,y,r*2.1,'#c79bff',.7);for(let i=0;i<8;i++){const a=i/8*TAU+seed,q=r*.52;dot(x+cos(a)*q+r*.05,y+sin(a)*q+r*.06,r*.46,i%2?'#a82f6a':'#5a3bb0');dot(x+cos(a)*q,y+sin(a)*q,r*.44,i%2?'#ff6a9a':'#9a7af0');dot(x+cos(a)*q-r*.13,y+sin(a)*q-r*.14,r*.14,'#ffffffaa')}dot(x,y,r*.62,'#ff8a5a');dot(x-r*.1,y-r*.12,r*.46,'#ffb27a');if(r>30){eyes(x+r*.12,y+r*.06,r*.17,{gap:2.6,look:[.7,.6],mood:-1,bc:'#4a1033'});curve(x-r*.12,y+r*.36,x+r*.12,y+r*.28,x+r*.34,y+r*.36,'#4a1033',r*.07)}}
function sunXa(x,y,q){glow(x,y,520,'#ff7ab0',.55);glow(x,y,260,'#ffd0a0',.9);for(let i=0;i<3;i++)ring(x,y,90+i*70+20*q,alpha('#ffb0d0',.5-.13*i),14-3*i);dot(x,y,34,'#fff')}

// ==== src/30-nang-bui.js
// ===== B2. Căn số 1: phóng xạ, lạnh, gió, bụi, hoàng hôn xanh =====
KZ.enter({'mot-tram-lan':{type:'push',dir:'up',len:.5},'xuan-dong':{type:'wipe',dir:'left',len:.55},'gio-nhe':{type:'flash',len:.4,c:'#ffe3ab'},'tat-den':{type:'fade',len:.9,c:'#1a0a24'},'hoang-hon':{type:'fade',len:1.1,c:'#2a2140'},'nha-hai':{type:'iris',x:1180,y:560,len:.7}});
const biR=(x,y,r)=>{dot(x+r*.07,y+r*.1,r,'#6a2fa8');dot(x,y,r,'#b07af5');dot(x-r*.22,y-r*.26,r*.55,'#d9b8ff');dot(x-r*.38,y-r*.42,r*.16,'#fff')};
// anh môi giới nhìn từ sau lưng
function moiLung(x,y,s,o={}){const {dir=1,ng=0,t=T}=o;at(x,y,ng,s*dir,s);path('M-66 0C-78-70-66-128-34-138H34C66-128 78-70 66 0Z',SH.mint);path('M22-138H34C66-128 78-70 66 0H40C52-60 46-110 22-138Z',SH.mintD);box(-46,-120,92,96,'#157a76',18);box(-46,-120,30,96,'#1d8f86',14);box(-44,-150,88,20,SH.kem,10);dot(0,-206,50,'#8c3a22');path('M-54-190C-64-250-22-282 14-268C44-276 64-236 54-184Q30-160 0-160Q-34-160-54-190Z','#a34a28');curve(-30,-238,0,-258,34,-240,'#d9743c',6);dot(-52,-200,11,'#f4a878');dot(52,-200,11,'#f4a878');dot(0,-206,86,'#d8fff41f');ring(0,-206,86,'#eafff8cc',6);ring(0,-206,74,'#ffffff77',8,PI*1.05,PI*1.36);done()}
KZ.film({
'may-dem'(s){const w=s.on('The Curiosity rover',1.1,.35,inOut),n=s.on('since twenty twelve',.5,.15),X=820,Y=940,K=1.36,rx=X-120*K,ry=Y-276*K,di=max(0,s.t-s.at('The Curiosity rover')+.3)*170;
  camera(lerp(rx+110,960,w),lerp(ry+20,540,w),lerp(2.5,1,w));sao(NEN.ngay,{yc:730,mat:[1540,200,66],dx:di,seed:14});
  for(let i=0;i<26;i++)box(((i*90-di*1.05)%2340+2340)%2340-200,958+6*(i%2),46,9,'#7c2331',4);
  for(let i=0;i<11;i++){const k=frac(rand(i)+s.t*(.8+.4*rand(i+2))),h=1-k;if(w<1){const tx=rx+(rand(i*3)-.5)*46,px=tx+260*h*(rand(i*5)-.3),py=ry-20-900*h*h-30*h;line(px,py,px+18*(rand(i*5)-.3),py-60,alpha('#c79bff',.8),4);dot(px,py,7,'#ffffff')}else{const px=((rand(i*3)*2200-di*.1)%2000),py=k*760;line(px+30,py-90,px,py,alpha('#9a5bf0',.5),4)}}
  if(w>0)for(let i=0;i<7;i++)puff(X-350-i*40,Y,frac(s.t*1.6+i/7)*1.2,{n:4,r:46,c:'#e5744a',seed:i,rise:20});
  xeCuriosity(X,Y,K,{q:di/80,rad:.55+.45*abs(sin(s.t*8)),nhun:4*sin(s.t*7)*w,look:[.8,.1]});
  // Đom ngồi cạnh máy dò, bấm máy đếm cơ
  const so=1000+floor(max(0,s.t)*46),bam=abs(sin(s.t*8));dom(rx-150,ry+24,.72,{fly:0,look:[.9,.4],rh:[96,24-8*bam],lh:[62,40],glow:.7,smile:.9});at(rx-78,ry+42,.05);box(-46,-22,92,52,'#4b3a5c',10);box(-46,-26,92,48,'#6a5878',10);box(-36,-16,72,30,SH.kem,5);if(w<.35)text(0,0,String(so),25,{c:SH.ink,w:900});else for(let i=0;i<4;i++)box(-30+i*16,-9,10,16,'#2a0f33',2);box(24,-38+7*bam,16,14,SH.red,4);done();done();
  if(n>0){const yr=2012+floor(clamp((s.t-s.at('since twenty twelve')-.1)/max(.3,s.d-.45-s.at('since twenty twelve')))*14);at(1500,400,.03,outBack(n));box(-190,-120,380,250,'#5a163055',22);box(-196,-130,380,250,SH.kem,22);box(-196,-130,380,70,SH.red,22);box(-196,-86,380,26,SH.red);for(const q of[-110,100]){box(q-9,-158,18,58,'#8a7a9a',8)}text(-6,38,String(yr),118,{...(n<.6?{qa:false}:0),c:SH.ink,w:900});done()}vignette(.22)},
'mot-tram-lan'(s){const e=s.on('an average place',1.0,.45,inOut),k100=s.on('one hundred times',.5,.1),X0=lerp(0,-1920,e);g.save();g.translate(X0,0);g.save();g.beginPath();g.rect(-60,0,W+60,H);g.clip();
  // Sao Hỏa: một trăm viên bi rơi xuống người bạn
  sao(NEN.hong,{yc:690,mat:[1580,200,58],seed:33});softShadow(900,1020,620,40,.4);const p=clamp((s.t+.45)/(s.at('one hundred times')+.5));
  ban(900,1020,2.0,{look:[.1,-.9],mood:1,ng:.03*sin(s.t*8),lh:[-104,-250+10*sin(s.t*9)],rh:[40,-196]});
  // ô bị thủng
  at(985,620,.1+.05*sin(s.t*6));line(0,-130,0,210,'#5a1630',13);path('M-330 0Q-300-210 0-226Q300-210 330 0Q275-46 220 0Q165-46 110 0Q55-46 0 0Q-55-46-110 0Q-165-46-220 0Q-275-46-330 0Z',SH.mint);path('M0-226Q300-210 330 0Q275-46 220 0Q210-150 0-226Z',SH.mintD);for(const[a,b,r]of[[-170,-110,24],[-60,-160,18],[70,-90,28],[200,-90,20],[-240,-50,16]]){dot(a,b,r,NEN.hong.t[1]);ring(a,b,r,'#176b68',5)}done();
  let c=0;for(let r=0;r<9&&c<100;r++){const m=17-r;for(let j=0;j<m&&c<100;j++,c++){const id=(j*7+r*3)%m,t0=(r*.9+rand(c*1.7))/9.6,x=900+(j-(m-1)/2)*78+8*(rand(c)-.5),y=1010-r*62,k=(p-t0)/.12;if(k<=0)continue;const q=min(1,k),yy=lerp(-80,y,q*q)-(k>1?26*abs(sin(min(PI,(k-1)*2.4)))*exp(-(k-1)*1.4):0);if(q<1)line(x,yy-150,x,yy,alpha('#c79bff',.6),12);biR(x,yy,39)}}
  if(k100>0)tag(1500,330,'×100',{p:k100*clamp(1-e*8),size:128,b:'#6b35b0'});
  // Trái Đất: ghế đá công viên, một viên
  g.restore();g.translate(1920,0);khungHinh();if(e>0){bg('#58c5f5','#a6e6fb','#eafbe0');sun(260,180,62,{halo:2});clouds(5,{y0:100,y1:300});hills(700,'#7fd38a',{amp:36,seed:3});city(700,{c:'#7fa8d8',win:'#e9fbff',n:18,h:210,seed:4,lit:.5});hills(760,'#5fc777',{amp:18,seed:6});tree(1500,900,2,{seed:3});tree(300,880,1.5,{seed:7,c:'#45c06d'});box(-100,880,W+200,300,'#43ad63');poly([[600,1100],[820,900],[1120,900],[1400,1100]],'#f0dcb0');
    for(const q of[720,1210]){box(q,850,26,140,'#5d4d70',6)}box(660,846,640,26,'#8a5a34',8);box(660,780,640,26,'#a8703f',8);box(660,736,640,26,'#a8703f',8);folk(2,960,985,2.1,{pose:'sit',look:[.7,.5],smile:.9,rh:[96,10],lh:[-40,0]});
    const d=s.hit('an average place'),k=clamp((d+.1)/.35),x=1148,y=lerp(-60,776,k*k)-(d>.25?22*abs(sin(d*9))*exp(-d*3.4):0);if(d>-.1)biR(x,y,39);if(d>.4)tag(1420,330,'×1',{p:(d-.4)*2.2,size:128,b:'#2f8f5a'})}g.restore();vignette(.2)},
'het-han-muc'(s){const v=s.on('In this garden',.9,.35,inOut),f=clamp((s.t-s.at('use it up')+.6)/(s.at('You would not feel')-s.at('use it up')+.6)),q=s.on('You would not feel',1.2,.2,inOut),u=s.on('Your risk',2.4,.1);
  // thẻ đo liều: thanh hạn mức
  const the=(x,y,k,r,m)=>{at(x,y,r,k);line(0,-190,-30,-620,SH.red,16);line(0,-190,40,-620,dark(SH.red,.2),16);box(-160,-180,336,410,'#1b0b3a44',30);box(-170,-196,336,410,SH.kem,30);box(-170,-196,336,86,SH.mintD,30);box(-170,-140,336,30,SH.mintD);box(-34,-216,64,40,'#8a7a9a',12);
    dot(-88,-36,44,'#ffd9a8');dot(-88,-44,36,SH.kem);box(-116,-60,58,34,'#1c1040',14);path('M-140 20Q-138-10-88-10Q-38-10-36 20Z',SH.red);text(58,-40,'CAREER\nLIMIT',36,{c:SH.ink,w:900});box(-140,70,276,72,'#e3c294',20);clip(()=>g.roundRect(-140,70,276,72,20),()=>{box(-140,70,276*m,72,hgrad(-140,136,'#ffd34d','#f0793a','#c0263a'));box(-140,70,276*m,22,'#ffffff44')});for(let i=1;i<3;i++)line(-140+92*i,70,-140+92*i,142,'#ffffffaa',5);for(let i=0;i<3;i++)text(-94+92*i,176,String(i+1),32,{c:m>i/3+.02?'#c0263a':'#b59a7a',w:900});done()};
  if(v<1){camera(960,540,1.02+.03*s.t);bg('#26346e','#33478c','#26346e');for(let i=0;i<5;i++){box(60+i*390,110,340,980,'#1d2a5c',18);box(70+i*390,120,320,970,i%2?'#4860ac':'#3f559c',16);for(let j=0;j<4;j++)box(150+i*390,170+j*26,160,10,'#2c3f7c',5);box(340+i*390,600,24,90,SH.vang,8)}box(-100,930,W+200,300,'#1a2350');
    // bộ đồ treo trên móc, thẻ đung đưa
    line(500,-20,500,170,'#cfd6f5',14);ban(500,1010+6*sin(s.t),2.35,{look:[0,.6],shut:.92,bong:0,lh:[-84,-60],rh:[84,-60]});done()}
  if(v>0){g.save();fade(v);const z=1.02+.12*q+.05*u;camera(lerp(960,1230,q),lerp(540,520,q),z+.34*q);const nam=f*3,ng=frac(nam*3);trongVom(NEN.ngay,{mat:[lerp(-100,2020,frac(f*4.02+.18)),250-170*sin(frac(f*4.02+.18)*PI),56],cay:1});if(f<1)dim(.3*pow(abs(2*frac(f*4.02+.18)-1),4),'#2a1466');
    // luống rau lớn lên, thu hoạch, lớn lại theo từng năm
    for(let i=0;i<6;i++){const h=(f<1?smooth(frac(nam+i*.05)*1.25):.92)*150+30,X=170+i*150,Y=1000;box(X-62,Y-6,124,60,'#7a3a3a',12);curve(X,Y,X+4,Y-h*.5,X+6*sin(s.t*2+i),Y-h,'#1f8f5c',11);for(let j=0;j<3;j++){const yy=Y-h*(.35+.25*j);oval(X-26,yy,28*h/170,12*h/170,'#46c98a',.4);oval(X+28,yy-10,28*h/170,12*h/170,'#2fae76',-.4)}if(h>120)for(let j=0;j<2;j++)dot(X-18+j*38,Y-h*.62+j*26,16,'#ff5a4a')}
    ban(1130,1130,2.05,{dir:-1,look:q>.4?[.3,.2]:[.8,.4],ng:.05,shut:q>.5?null:undefined,rw:[950,820+8*sin(s.t*4)],sau:0});at(938,820+8*sin(s.t*4),-.32);path('M-60-40H50L60 60H-70Z','#6fa8ff');path('M10-40H50L60 60H20Z','#4a7ad0');line(-64,30,-130,-26,'#4a7ad0',15);oval(-134,-30,22,13,'#6fa8ff',.7);curve(46,-20,110,0,56,44,'#4a7ad0',13);done();if(q<.5)for(let i=0;i<12;i++){const k=frac(i/12+s.t*1.6);dot(806-60*k,800+k*k*190,6,'#bfeaff')}
    // các tia lặng lẽ, không ai nhìn
    for(let i=0;i<9;i++){const k=frac(rand(i)+s.t*.42),X=rand(i*3)*1900,a=.5+.4*u;g.save();fade(sin(k*PI)*a);line(X+90,k*1300-420,X,k*1300-60,'#c79bff',5);dot(X,k*1300-60,7,'#fff');g.restore()}
    if(u>0){g.save();fade(.34*u);bgv('#3a1466');g.restore()}if(f>=1){g.save();fade(.35+.2*sin(s.t*2.2));glow(1600,610,360,'#ff3a4a',.7);g.restore()}done();g.restore()}the(lerp(lerp(1250,1613,v),1500,q),lerp(lerp(600,479,v),500,q),lerp(lerp(1.65+.05*s.t/4,1.2,v),1.95+.08*u,q),lerp(.07*sin(s.t*1.9),.05*sin(s.t*1.4),v),min(1,f));vignette(.22+.1*q)},
'xuan-dong'(s){const h=s.on('and winter',.95,.45,inOut),r=s.on('at your head',.8,-.25,inOut);const f1=clamp((s.t+.3)/(s.at('spring at your feet')+.4)),cy=lerp(lerp(860,-240,h),300,r),k=lerp(1.12,.62,r);camera(960,cy,k);
  // người cao vượt khung, máy đi từ chân lên đầu
  bg('#f9bd76');box(-W,-1500,W*3,2300,vgrad(-900,760,'#8fb8e8','#cfe0f0','#ffe3ab'));at(960,700,0,1.5);g.translate(-960,-700);sao(NEN.ngay,{troi:0,yc:650,seed:40,xaH:.95,da:0});done();for(let i=0;i<16;i++)daCuoi(-300+i*170,1110+120*rand(i*3),16+26*rand(i),'#9c3a2c',i);
  const S=4.6,Y=1020;
  // mùa đông quanh đầu: mây, tuyết, băng rủ
  for(let i=0;i<6;i++)cloud(-160+i*440+20*sin(s.t*.5+i),-820+60*(i%2),1.9,i%2?'#ffffff':'#e6f0ff');for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*(.16+.1*rand(i*3)));dot(-300+rand(i*7)*2500+30*sin(s.t+i),-820+q*860,(8+12*rand(i*5))*min(1,(1-q)*3),'#ffffff')}
  ban(960,Y,S,{look:r>.3?[0,.2]:h>.6?[.2,-.8]:[.2,.9],mood:.5,lh:[-88,-90],rh:[88,-90],ng:h>.5?.012*sin(s.t*30):0});
  tuyetMu(960,Y,S);
  // mùa xuân quanh chân
  for(let i=0;i<26;i++){const X=120+i*68,u=outBack(clamp(f1*2.4-rand(i)*1.2+.25)),yy=1050+30*rand(i*3);if(u<=0)continue;at(X,yy,.06*sin(s.t*2+i),u);curve(0,0,4,-50,0,-104-30*rand(i),'#2fae76',10);oval(-20,-44,22,9,'#46c98a',.5);const c=['#ff7a9a','#ffd34d','#fff6e0','#c79bff'][i%4];for(let j=0;j<5;j++){const a=j/5*TAU;dot(cos(a)*17,-112-30*rand(i)+sin(a)*17,13,c)}dot(0,-112-30*rand(i),11,'#ff9a3d');done()}
  for(let i=0;i<3;i++){const a=s.t*1.1+i*2.1,X=960+cos(a)*(420+90*i),yy=800+sin(a*2)*90,w=abs(sin(s.t*13+i));for(const d of[-1,1])oval(X+d*22*w,yy,24*w+3,30,['#ffd34d','#ff9ad0','#8fe6ff'][i],d*.4);box(X-4,yy-22,8,44,SH.ink,4)}
  done();if(f1>0&&h<.2)tag(1560,330,'24°C',{p:s.on('spring at your feet',.4,.3)*(1-h*5),size:104,b:'#2f8f5a'});if(h>.75&&r<.3)tag(1560,330,'0°C',{p:clamp((h-.75)*5),size:104,b:'#2f6fc0'});if(r>.5){tag(1500,250,'0°C',{p:r*2-1,size:76,b:'#2f6fc0'});tag(1500,930,'24°C',{p:r*2-1,size:76,b:'#2f8f5a'})}vignette(.18)},
'dem-lanh'(s){const n=smooth(s.t/1.5),v=s.on('minus ninety five',1.0,.55,inCubic),b=s.on('The agent suggests',.7,.2,inOut);
  if(b<1){const P=tronMau(NEN.hong,NEN.dem,n);camera(lerp(960,1010,s.p),540,1.04+.05*s.p);sao(P,{yc:690,mat:null,seed:23});dot(560,lerp(430,900,smooth(s.t/1.2)),64,'#fff3d0');hills(790,P.giua,{amp:20,seed:28,n:6});hills(900,P.gan,{amp:20,seed:32,n:6});if(n>.2)stars({n:120,a:n,seed:9});box(-100,900,W+300,300,P.gan);
    vom(660,890,300,{});g.save();fade(n);glow(660,760,420,'#ffd98a',.4);g.restore();dim(.0);
    // băng giá lan trên mặt đất và mặt kính
    const fr=clamp(v*1.2);g.save();fade(fr);for(let i=0;i<22;i++){const X=60+i*88,r=30+50*rand(i);poly([[X-r,930],[X-r*.3,930-r*1.1*fr],[X,930-r*.5],[X+r*.4,930-r*1.5*fr],[X+r,930]],i%2?'#bfe6ff':'#8fc4ee')}g.beginPath();g.ellipse(660,890,296,296,0,PI*1.05,PI*1.75);pen('#dff4ffcc',30);g.restore();
    // nhiệt kế khổng lồ ở tiền cảnh
    const X=1470,q=lerp(.86,.07,v);box(X-76,80,152,800,'#1b0b3a55',76);box(X-84,66,152,820,SH.kem,76);dot(X-8,880,128,SH.kem);dot(X-8,880,98,'#3a2140');box(X-42,110,68,740,'#3a2140',34);const c=mix('#ff5a4a','#4fb8ff',v);dot(X-8,880,84,c);box(X-32,840-690*q,48,690*q+40,c,24);for(let i=0;i<11;i++)box(X+34,150+i*64,i%2?20:34,8,'#b59a7a',4);shine(X-8,880,84,.6);const j=v>.95?shake(5):[0,0];if(v>.55)tag(1120+j[0],330+j[1],'−95°C',{p:(v-.55)*2.4*clamp(1-b*8),size:118,b:'#2f6fc0'});done()}
  if(b>0){g.save();g.translate(0,(1-b)*1100);khungHinh();camera(960,540,1.03);bg('#17133f','#2c2160','#4a2c6e');stars({n:90,seed:4});hills(760,'#331b55',{amp:30,seed:4});hills(880,'#271347',{amp:24,seed:8});const d=s.hit('a blanket'),r=6*sin(s.t*46);
    ban(1290+r,1290,2.9,{dir:-1,look:[.7,.2],mood:.9,lh:[-54,-150],rh:[40,-160],c:'#dcecff'});tuyetMu(1290+r,1290,2.9);
    moi(560,1300,2.9,{look:[.9,.05],smile:1,open:0,nho:d>.1?.8+.2*sin(s.t*6):0,rh:[150,-158],lh:[-90,-80]});const e=outBack(clamp((d+.55)/.5));at(560+150*2.9+40,1300-176*2.9,.05*sin(s.t*3),e);for(let i=0;i<3;i++){box(-130,-34+i*36,270,40,['#b5402f','#cf4a2c','#b5402f'][i],18);box(-130,-34+i*36,270,13,['#e8705f','#ff8f66','#e8705f'][i],9)}for(const q of[-70,0,70])box(q-9,-34,18,112,'#ffd34d',5);done();for(let i=0;i<26;i++){const k=frac(rand(i)+s.t*.2);dot(rand(i*3)*1920,k*1080,5+5*rand(i),'#dff4ff')}done();g.restore()}vignette(.28)},
'gio-nhe'(s){const t2=s.on('he is telling the truth',.7,.7,inOut),b=s.on('feels like a breeze',.8,1.15,inOut),X=lerp(1500,-500,smooth((s.t-.2)/(s.at('he is telling the truth')+.3)));
  const P=tronMau(NEN.ngay,NEN.bao,t2);if(b<1){camera(lerp(960,850,t2),lerp(540,640,t2),1.03+.72*t2+.02*s.t*t2);sao(P,{yc:720,mat:[420,210,60],seed:19});
    // tường bụi cao nửa trời, ập từ phải
    const buiC=['#d98a4a','#c06f3a','#a8562f','#8f4329'];for(let j=0;j<4;j++){for(let i=0;i<9;i++){const a=X+j*90+130*sin(i*1.7+j)+30*sin(s.t*2+i),y=60+i*110;dot(a+190,y+20*sin(s.t*3+i*2+j),210+50*rand(i+j*7),buiC[3-j])}box(X+j*90+190,-100,2600,1300,buiC[3-j])}
    for(let i=0;i<16;i++){const a=X+300+rand(i)*1700,y=rand(i*3)*1000,r=90+120*rand(i*5);ring(a,y,r,alpha('#e8a060',.22),12,s.t*1.4+i,s.t*1.4+i+3.6)}
    // hai người ôm cọc, chờ bị thổi bay
    box(800,470,34,560,'#5d4d70',10);box(800,470,13,560,'#a99bc0',6);const run=10*sin(s.t*13)*(1-t2);ban(700,1030,1.75,{look:[1,-.3],mood:1,ng:-.04,rw:[816,700],lw:[806,800],shut:t2>.3&&s.t<s.at('he is telling the truth')+1.1?.9:undefined});moi(965+run*.2,1034,1.7,{dir:-1,look:t2>.2?[-.2,-.2]:[-.9,-.4],smile:t2>.3?.9:.3,mood:t2>.3?.2:1,brow:1,rw:[830,740],cv:-.35+.15*sin(s.t*3)});
    if(t2>0){g.save();fade(.2*t2);bgv('#a8562f');g.restore();for(let i=0;i<30;i++){const q=frac(rand(i)+s.t*.13*(1+rand(i*2)));g.save();fade(.5*t2);dot(2000-q*2100,rand(i*7)*1080+40*sin(s.t+i),3+6*rand(i*3),'#ffd9a0');g.restore()}}done()}
  if(b>0){g.save();fade(b);camera(960,540,1.02+.04*(s.t-s.at('feels like a breeze'))/2);bg('#a8562f','#cf7f42','#e8a562');for(let i=0;i<10;i++)oval(200+i*200,200+rand(i)*700+20*sin(s.t+i),420,110,alpha(i%2?'#e8a562':'#b8663a',.35),-.05);hills(980,'#7c3426',{amp:16,seed:3});
    // chong chóng quay chậm rì, cận cảnh
    const hx=1230,hy=430,r=s.t*1.5;line(hx,hy,hx+60,1100,'#8f6a4a',26);line(hx-6,hy,hx+54,1100,SH.kem,11);for(let i=0;i<6;i++){at(hx,hy,r+i*TAU/6);path('M0 0Q30-150 170-210Q210-90 0 0Z',i%2?SH.red:SH.vang);path('M0 0Q120-60 170-210Q210-90 0 0Z',i%2?'#8f2f2a':'#d98a2a');done()}dot(hx,hy,30,SH.kem);dot(hx,hy,15,SH.mint);
    ban(470,1330,2.75,{look:[.95,-.35],mood:.3,rw:[hx+44,900],lid:.1});for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.09*(1+rand(i*2)));dot(2000-q*2100,rand(i*7)*1080+40*sin(s.t+i),5+7*rand(i*3),'#ffe3b0')}done();g.restore()}vignette(.25)},
'tat-den'(s){const w=s.on('it wrapped',2.0,.1,inOut),v=s.on('The Opportunity rover',1.3,.35,inOut),l=s.on('ran out of light',1.5,.5),c=s.on('It never woke up',1.6,-.2);
  if(v<1){const k=1+1.6*v;camera(960,540,k);space({c:['#080b26','#1a1040','#3a1846'],seed:15,dx:s.t*8});hoaTinh(960,560,lerp(330,370,s.p*2),{bui:clamp(w*1.05+.12*s.t/3),xoay:s.t*.03+.1});for(let i=0;i<4;i++){const a=s.t*.8+i*1.6;g.save();fade(w*.45);ring(960,560,395+i*13,'#ffc47a',9,a,a+2.1);g.restore()}done()}
  if(v>0){g.save();fade(v);const S=1-.93*l;const P=tronMau(tronMau(NEN.bao,NEN.ngay,.3),NEN.dem,l*.92);const st=s.t-s.at('The Opportunity rover');camera(960,lerp(560,600,smooth(st/6)),lerp(1.0,1.22,smooth(st/8)));sao(P,{yc:700,mat:null,seed:27});
    const sx=1430,sy=260;glow(sx,sy,lerp(420,90,l),'#ffd9a0',.75*S+.05);dot(sx,sy,58,mix('#fff3d8','#6a4a6a',l));for(let i=0;i<9;i++)oval(frac(rand(i)+s.t*.012)*2400-240,160+i*62,460,60,alpha(mix('#c98048','#2a1846',l),.34));
    xeOppy(820,960,1.75,{bui:clamp(.2+st*.09),sang:lerp(1,.32,l),dau:lerp(-.04,.2,c),look:[lerp(.7,.2,c),lerp(-.6,.7,c)],shut:c>.02?clamp(c*1.3):blink(s.t)});
    for(let i=0;i<46;i++){const q=frac(rand(i)+s.t*(.05+.05*rand(i*3)));g.save();fade(.6*(1-l*.5));dot(rand(i*7)*2000-40-60*q,q*1080,3+4*rand(i),mix('#ffd9a0','#8a78a8',l));g.restore()}
    if(c>.5){g.save();fade((c-.5)*1.6);spark(420,190,9,'#dfe6ff',.2);g.restore()}daTien(P,{side:1});done();g.restore()}vignette(.3+.12*l)},
'quet-mai'(s){const v=s.on('So somebody must',.7,.3,inOut),e=s.on('The agent looks',.6,.25,inOut);
  if(v<1){const b=clamp((s.t-.3)/(s.at('solar power')));camera(lerp(1000,930,s.p),600,1.1+.04*s.t/4);sao(NEN.ngay,{yc:690,mat:[420,200,60],seed:46});for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*(.1+.06*rand(i*3)));dot(rand(i*7)*2100-60-70*q,-20+q*1000,4+5*rand(i),i%2?'#ffd9a0':'#e8a06a')}tauInSight(900,970,1.72,{bui:b});
    // pin mười vạch cạn còn một
    const X=1580,Y=450,n=max(1,round(lerp(10,1,smooth(b))));box(X-110,Y-190,220,420,'#5a163055',30);box(X-118,Y-200,220,420,SH.kem,30);box(X-60,Y-232,104,40,SH.kem,12);box(X-94,Y-176,172,372,'#3a2140',18);for(let i=0;i<10;i++)box(X-82,Y+158-i*36,148,28,i<n?(n>3?SH.mint:SH.red):'#54406a',6);done()}
  if(v>0&&e<1){g.save();g.translate(0,(1-v)*-1100);khungHinh();
    // đứng trên nóc vòm, nhìn dốc xuống
    camera(960,540,1.02,.02);const P=NEN.ngay;bg(P.t[0],P.t[1],P.t[2]);for(let i=0;i<8;i++)nuiBan(-60+i*290,760,340,90+80*rand(i+60),P.xa,i+60);box(-200,740,W+400,600,P.giua);for(let i=0;i<12;i++)daCuoi(60+i*170,820+rand(i)*160,18+14*rand(i),P.gan,i);
    g.beginPath();g.ellipse(960,1790,1500,1150,0,0,TAU);fill(SH.mintD);g.beginPath();g.ellipse(960,1802,1486,1140,0,0,TAU);fill(vgrad(650,1200,'#d6fbf0','#8fdccb'));g.save();fade(.7);for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(960,1802,abs(i)*430+4,1140,0,i<0?PI:-PI/2,i<0?PI*1.5:0);pen('#ffffff',12)}g.restore();
    const f=s.t-s.at('So somebody must');const sw=sin(f*5);for(let i=0;i<20;i++){const a=-PI/2+(i-9.5)*.075,cl=i>10+sw*2;if(!cl)blob(960+cos(a)*1480,1800+sin(a)*1134,62+20*rand(i),'#d98452',{seed:i,t:0,sy:.5})}
    const ax=1300,ay=690;moi(ax,ay+8,1.5,{dir:-1,look:[.9,.1],open:talk(s.t,.7),rw:[1120,360+10*sin(s.t*4)],smile:1});const bx=700;ban(bx,690,1.5,{look:[.9,-.4],mood:.7,rw:[950,440],lh:[-90,-60]});const u=outBack(seg(f,.1,.6));at(1035,400,.52+.04*sin(s.t*4),u);box(-10,-330,20,560,'#a8703f',9);box(-10,-330,8,560,'#e0a566',5);path('M-60 220H60L92 372H-92Z',SH.vang);for(let i=0;i<6;i++)line(-52+i*21,232,-76+i*30,366,'#c98a2a',6);box(-64,206,128,34,SH.red,10);done();for(let i=0;i<6;i++)puff(960-i*40,690,frac(f*1.1+i/6),{n:4,r:70,c:'#e8a06a',seed:i});done();g.restore()}
  if(e>0){g.save();g.beginPath();const q=e*1.35;poly2([[W*(1-q),0],[W,0],[W,H],[W*(1-q)+W*.3,H]]);g.clip();const d=s.hit('looks at you');camera(960,540,1.02+.05*max(0,d));bg('#ffcf7a','#f28a4a','#d9583a');rays(960,620,{n:18,c:'#fff3c4',a:.2,sp:.006});moi(960,1640,4.3,{look:d>-.1?[0,.12]:[-.95,-.1],smile:1,brow:d>-.1?1.25:1,mood:.15,shut:d>.45&&d<.62?1:0,nho:d>.6?clamp((d-.6)*3):0,lh:[-104,-70],rh:[142,-150]});at(960+142*4.3,1640-150*4.3,.1+.05*sin(s.t*5));box(-16,-700,32,1500,'#a8703f',14);box(-16,-700,12,1500,'#e0a566',8);done();dot(960+142*4.3,1640-150*4.3,86,SH.kem);for(let i=0;i<4;i++)line(960+142*4.3-50,1640-150*4.3-54+i*36,960+142*4.3+26,1640-150*4.3-58+i*36,i%2?SH.kemD:SH.kem,34);done();g.restore()}vignette(.2)},
'hoang-hon'(s){const x=smooth(s.t/3.4),r=s.on('right around the Sun',1.2,.2),P=tronMau(NEN.hong,NEN.xanh,x),k=1.0+.09*s.p,sx=1130,sy=lerp(330,640,smooth(s.t/(s.d-.4)));camera(lerp(960,1010,s.p),lerp(520,560,s.p),k);
  bg(P.t[0]);box(-300,-300,W+600,1100,vgrad(-60,760,P.t[0],P.t[1],P.t[2]));
  // quầng xanh sát Mặt Trời: chỗ duy nhất có màu lạnh
  g.save();fade(x);glow(sx,sy,860,'#6fb8e8',.55);glow(sx,sy,470+60*r,'#7fd0ff',.85);glow(sx,sy,230,'#d9f4ff',.95);g.restore();for(let i=0;i<3;i++){g.save();fade(r*(.32-.08*i)*x);ring(sx,sy,150+i*95+14*sin(s.t+i),'#c9efff',10-2*i);g.restore()}dot(sx,sy,58,mix('#fff3d0','#f2fcff',x));
  for(let i=0;i<8;i++){const X=frac(rand(i*3)+s.t*.004)*2300-200,Y=170+i*62;g.save();fade(.3);box(X-260,Y,520,12,mix('#ffd9a8','#a8dcff',x*(1-abs(X-sx)/1500)),6);g.restore()}
  for(let i=-1;i<8;i++)nuiBan(i*290+80*rand(i+70),812,330+120*rand(i+3),100+150*rand(i*7+70),mix(P.xa,P.t[2],.2),i+70);hills(806,P.xa2,{amp:22,seed:5});g.save();fade(.5*x);box(sx-430,806,860,9,'#a8dcff',5);box(sx-260,836,520,8,'#a8dcff',4);g.restore();hills(866,P.giua,{amp:22,seed:9});
  // gờ đá trước mặt, hai người ngồi nhìn, chân buông
  path('M-300 1400V960L120 930L300 950L520 916L980 922L1060 960L1010 1010L880 1040L820 1400Z',P.toi);path('M-300 960L120 930L300 950L520 916L980 922L1060 960L520 948L300 978L120 958L-300 990Z',mix(P.toi,'#a8dcff',.22));
  ban(420,1010,1.25,{sau:1,bong:0,chan:0,ng:-.02+.012*sin(s.t*.9),lh:[-92,-66],rh:[84,-70]});moiLung(690,922,1.25,{ng:.02+.012*sin(s.t*.9+1)});
  g.save();fade(.34*x);dot(446,628,0,'#fff');ring(420,1010-300*1.25,97,'#bfeaff',8,-1.1,.5);ring(690,922-206*1.25,107,'#bfeaff',9,-1.0,.5);g.restore();
  motes(34,{c:['#a8dcff','#ffd9a8'],r:5,a:.55,dx:.006,dy:.003});done();vignette(.34,'#120a2a')},
'can-mai-day'(s){const h=s.at('But you need'),d=s.t-h+.12,c=s.on('The second key',.8,.35,inOut);
  if(c<1){const z=lerp(1.0,1.1,smooth(s.t/3));camera(960,540,z,-.03);bg('#c9482f');for(let i=0;i<14;i++)curve(-100,40+i*86,700+200*rand(i),i*86-10+60*rand(i+4),2050,60+i*86,i%2?'#b53d2a':'#da5c3a',9);
    at(900,470,-.05,1.75);box(-470,-330,960,760,'#5a163044',10);box(-480,-344,960,760,'#fffaf0',8);path('M-480-344H480V-236H-480Z',SH.mint);path('M-430-262L-370-322L-310-262V-244H-430Z',SH.kem);for(let i=0;i<4;i++)box(-420,-196+i*44,[700,620,680,430][i],14,'#e3c294',7);line(-300,190,300,190,SH.ink,6);path('M-350 160L-320 190M-320 160L-350 190',SH.red,9);
      // lỗ thủng xém cạnh
      if(d>0){const r=outBack(d/.25);blob(60,60,58*r,'#4a1420',{amp:.12,seed:3,t:0});blob(60,60,46*r,'#2a0f33',{amp:.12,seed:4,t:0});ring(60,60,60*r,alpha('#ff9a3d',clamp(1.4-d*.8)),7);smoke(60,40,{n:6,h:240,w:22,c:'#cbb7d8',t:s.t})}done();
    if(d>-.12&&d<.5){const k=clamp((d+.12)/.12);g.save();fade(d<0?1:1-d/.5);line(1360,-300,lerp(1360,1010,k),lerp(-300,568,k),alpha('#c79bff',.8),46);line(1360,-300,lerp(1360,1010,k),lerp(-300,568,k),'#ffffff',18);g.restore();shock(1010,568,d,{r:420,c:'#ffd9ff'});burst(1010,568,d,{n:24,r:420,c:['#fff','#c79bff','#ffb25e']})}
    // bàn tay bạn cầm bút, dừng sát vạch ký
    const w=outCubic(s.t/1.5),bk=d>0?outBack(min(1,d/.3)):0,px=lerp(1500,560,w)+bk*170,py=lerp(1160,790,w)+bk*130+4*sin(s.t*9);at(px,py);line(2,0,150,-190,'#1d8f86',30);line(2,0,150,-190,SH.mint,21);line(0,0,20,-24,SH.vang,20);done();line(px+250,py+220,px+900,py+700,SH.kemD,250);line(px+240,py+200,px+880,py+680,SH.kem,200);line(px+226,py+170,px+330,py+250,SH.brick,226);for(let i=0;i<4;i++){line(px+176+i*14,py+60+i*44,px+74+i*12,py+4+i*40,SH.brick,56);line(px+176+i*14,py+55+i*44,px+74+i*12,py-2+i*40,SH.red,46)}done()}
  if(c>0){g.save();g.translate((1-c)*1950,0);khungHinh();camera(960,540,1.02+.06*(s.t-s.at('The second key'))/2);bg('#3a1a6e','#6b35b0','#b05ab8');rays(1000,420,{n:16,c:'#e9c9ff',a:.17,sp:.012});for(let i=0;i<5;i++)oval(120+i*430,1130,340,190,i%2?'#2a1152':'#34165f');const q=.1*sin(s.t*2.6);ring(990,230,130,'#ffd98a',22);chia(1,990,352,2.7,q);tayTo(1040,130,1.1,.12);moi(300,1480,2.9,{look:[.95,-.3],brow:1.2,smile:1,nho:clamp((s.hit('in his hand')+.1)*3)});motes(24,{c:'#ffe9ac',r:7,a:.7});done();g.restore()}vignette(.24)},
'nha-hai'(s){const v=s.on('the thickest roof',2.2,.5,inOut),n=s.on('nobody had to',.8,.1);
  // máy rơi thẳng xuống qua các lớp đá, từ sườn núi lửa tới đường hầm
  const cy=lerp(430,2230,v),ly=lerp(300,2532,v);camera(960,cy,1.04);bg('#c9506a');box(-W,-1200,W*3,2000,vgrad(-300,760,NEN.hong.t[0],NEN.hong.t[1],NEN.hong.t[2]));dot(1500,140,64,'#fff3d8');glow(1500,140,380,'#ffd9a8',.5);for(let i=0;i<4;i++)nuiBan(200+i*560,720,420,110+60*rand(i),'#cf5f66',i+3);
  path('M-900 900L520 210Q590 176 640 214L900 214Q960 176 1030 212L2700 900Z','#8a2a48');path('M770 230L900 214Q960 176 1030 212L2700 900H1200Z','#6b1f40');path('M540 232Q770 300 1010 232L960 196Q900 226 770 226Q650 226 596 196Z','#3a1034');for(let i=0;i<7;i++)curve(560-i*150,300+i*66,500-i*150,360+i*70,420-i*150,470+i*66,'#a83a50',12);smoke(780,210,{n:7,h:260,w:46,c:'#d98a90',sp:.08});
  const L=['#7a2442','#6b1f40','#5d1b3e','#4f173a','#421434','#36112e'];for(let i=0;i<6;i++){g.beginPath();g.moveTo(-W,760+i*230);for(let j=0;j<=12;j++)g.lineTo(-200+j*200,760+i*230+26*sin(j*1.3+i*2)+(i?0:14*rand(j)));g.lineTo(2*W,760+i*230);g.lineTo(2*W,3600);g.lineTo(-W,3600);g.closePath();fill(L[i]);for(let j=0;j<11;j++){const x=rand(j+i*13)*2000-40,y=830+i*230+rand(j*3+i)*150;daCuoi(x,y,18+40*rand(j*7+i),mix(L[i],'#b0506a',.3),j+i*5)}for(let j=0;j<4;j++)box(rand(i*9+j)*1800,800+i*230+j*44,160+220*rand(j+i),7,mix(L[i],'#d0708a',.25),4)}
  // giếng thẳng đứng hai người đang hạ xuống, vách đá lởm chởm hai bên
  const vach=d=>{const r=[];for(let y=214;y<=2120;y+=58)r.push([960+d*(250+46*rand(y*.37+d)+(y<330?lerp(110,0,(y-214)/116):0)),y]);return r};poly([...vach(-1),...vach(1).reverse()],'#1c0a26');for(const d of[-1,1])vach(d).forEach(([x,y],i)=>{if(i%2)daCuoi(x+d*8,y+34,34+16*rand(i),mix(L[min(5,max(0,floor((y-700)/230)))],'#c06078',.25),i)});
  for(let i=0;i<9;i++){const y=820+i*150,d=i%2?1:-1,x=960+d*(430+rand(i)*330);at(x,y,.2*d);path('M-120 0Q-60-46 20-34T130 6Q40 34-40 26T-120 0Z',i%3?'#a8506e':'#5fb8d8');path('M-70-6Q-20-28 40-20',i%3?'#d98aa0':'#c9f2ff',7);done()}
  // đường hầm
  path('M-900 2560V2230C-300 2060 300 1960 960 1956C1620 1960 2200 2060 2800 2230V2560Z','#1c0a26');path('M-900 2600V2290C-300 2130 300 2030 960 2026C1620 2030 2200 2130 2800 2290V2600Z','#2c1138');path('M200 2600C240 2320 560 2150 960 2150C1360 2150 1680 2320 1720 2600Z','#43184c');path('M520 2600C560 2420 740 2300 960 2300C1180 2300 1360 2420 1400 2600Z','#5d2358');for(let i=0;i<15;i++){const x=-100+i*150;poly([[x-20,1990+abs(x-960)*.13],[x+22,1990+abs(x-960)*.13],[x+3,2060+abs(x-960)*.13+50*rand(i)]],'#1c0a26')}
  path('M-900 2660V2540Q960 2440 2800 2540V3000H-900Z','#1a0924');glow(960,2420,520,'#ffb347',.6);const tx=5*sin(s.t*2.2)*(1-v);line(860+tx,ly-330,960,-600,'#cfc3dc',7);line(1060+tx,ly-330,960,-600,'#cfc3dc',7);glow(960,ly-150,430,'#ffc76a',.62);box(780+tx,ly-6,360,24,'#8a5a34',8);box(780+tx,ly-6,360,9,'#d98f52',5);for(const q of[790,1130])line(q+tx,ly,q+(q<960?70:-70)+tx,ly-330,'#a89bc0',8);line(860+tx,ly-330,1060+tx,ly-330,'#a89bc0',10);ban(885+tx,ly-6,.8,{look:[.2,v>.05&&v<.95?.9:-.9],mood:.4,bong:0,ng:.03*sin(s.t*3)});moi(1050+tx,ly-6,.8,{dir:-1,look:[.6,-.3],rh:[104,-262+8*sin(s.t*5)],open:talk(s.t,.6),bong:0,cv:-.5*bump(v,.05,.3,.7,.95)});dom(960+tx,ly-392,.55,{glow:1,look:[0,.8],smile:.9,fly:.5});
  // thước đo mái: mũi tên hai đầu
  done();if(n>0){const h=outCubic(n);g.save();fade(h);ring(960,470,lerp(300,0,1)*0+1,'#fff',1);g.restore()}vignette(.3)},
'song-dung-nham'(s){const vo=s.on('The top turned',1.5,.1),rut=s.on('The rest flowed',2.4,.1,inOut),con=s.on('left a tunnel',.8,.45,inOut),z=lerp(1,1.5,con);camera(lerp(960,1080,con),lerp(540,640,con),z);
  const P=tronMau(NEN.dem,NEN.hong,vo*.55);bg(P.t[0],P.t[1],P.t[2]);if(vo<1)stars({n:60,a:1-vo});
  // núi lửa phun ở góc trái, sườn dốc chạy chéo khung hình
  path('M-300 700L120 170H330L760 560L2300 900V1500H-300Z','#4a1840');path('M330 170L760 560L2300 900V1500H700Z','#3a1236');const fl=1-rut;if(fl>0){g.save();fade(fl);glow(225,150,360,'#ff7a2a',.9);for(let i=0;i<22;i++){const k=frac(rand(i)+s.t*(.5+.3*rand(i*2))),a=-PI/2+(rand(i*5)-.5)*1.5;dot(225+cos(a)*430*k,170+sin(a)*430*k+520*k*k,17*(1-k*.6),i%2?'#ffd34d':'#ff7a2a')}g.restore()}smoke(225,160,{n:10,h:420,w:70,c:'#6a3a64',lean:220});
  // lòng sông cắt dọc: đường tâm y=yr(x)
  const yr=x=>300+x*.245+26*sin(x*.006),mep=(o,a=-260,b=2200)=>{const r=[];for(let x=a;x<=b;x+=60)r.push([x,yr(x)+o]);return r},dai=(o1,o2,c)=>{poly([...mep(o1),...mep(o2).reverse()],c)};
  dai(-60,1300,'#5a1e44');for(let i=0;i<30;i++){const x=rand(i*3)*2100-60;daCuoi(x,yr(x)+440+rand(i)*300,24+38*rand(i*5),'#4a1838',i)}dai(300,330,'#7a2a4a');
  dai(-18,300,'#2a0d2c');
  // mực dung nham rút dần
  const mu=lerp(0,322,rut);if(rut<.99){dai(mu,302,'#ff5a1f');dai(mu,min(302,mu+90),'#ff9a2a');dai(mu,min(302,mu+34),'#ffe07a');for(let i=0;i<26;i++){const x=frac(rand(i)+s.t*(.16+.08*rand(i*2)))*2300-160,o=mu+50+rand(i*7)*(250-mu);if(o<290)at(x,yr(x)+o,.24),oval(0,0,90+70*rand(i),13,i%2?'#ffc23a':'#ff7a2a'),done()}for(let i=0;i<14;i++){const x=frac(rand(i*5)+s.t*.2)*2300-160;if(vo<.6)dot(x,yr(x)-6-26*abs(sin(s.t*4+i)),15,'#ffd34d')}glow(1000,yr(1000)+140,900,'#ff7a2a',.35*(1-rut))}
  // lớp vỏ đá đông lại từng mảng
  if(vo>0){const A=mep(-120),B=mep(lerp(-60,34,vo));for(let i=0;i<A.length-1;i++){const k=outBack(clamp(vo*2-rand(i*3)*.9));if(k<=0)continue;const h=(B[i][1]-A[i][1])*k;poly([[A[i][0]-3,B[i][1]-h*.86],[A[i+1][0]+3,B[i+1][1]-h*.86],[A[i+1][0]+3,B[i+1][1]+14*rand(i+1)],[A[i][0]-3,B[i][1]+14*rand(i)]],i%2?'#6b2a4c':'#7a3354');poly([[A[i][0]-3,B[i][1]-h*.86],[A[i+1][0]+3,B[i+1][1]-h*.86],[A[i+1][0]+3,B[i+1][1]-h*.62],[A[i][0]-3,B[i][1]-h*.62]],'#a04a66')}}
  if(con>0){const X=1130,Y=yr(1130)+300;g.save();fade(con);glow(X-40,Y-150,430,'#ffc76a',.75);g.restore();ban(X-90,Y+4,.72,{look:[.3,-.8],di:1,ng:.02});moi(X+90,Y+30,.7,{di:1,look:[.6,-.3],ng:.03});dom(X+10,Y-262,.42,{glow:1,look:[.4,.3]})}
  done();vignette(.28)}
});
const bgv=c=>{g.fillStyle=c;g.fillRect(-W,-H,W*3,H*3)};

// ==== src/50-ong.js
// ===== C. Căn số 2: ống dung nham. Tím tối, chỉ có đèn vàng =====
KZ.enter({'rong-the':{type:'cut'},'du-che':{type:'wipe',dir:'down',len:.55},'anh-tu-quy-dao':{type:'push',dir:'left',len:.45},'ho-tham':{type:'zoom',x:960,y:560,len:.7},'cho-thue-bong':{type:'cut'},'mang-xeng':{type:'push',dir:'up',len:.45}});
NEN.tim={t:['#160b34','#38185e','#8a3f7c'],xa:'#5c2a68',xa2:'#4a2160',giua:'#3a1a54',gan:'#2a1244',toi:'#160928',vet:'#5a2c70',sang:'#e8a8d8'};
// hố đen trên mặt đất nhìn thẳng từ trên
function hoDen(x,y,r,o={}){const {c='#7a3a72',seed=4}=o;blob(x,y,r*1.32,mix(c,'#ffffff',.08),{seed,t:0,amp:.05});blob(x+r*.05,y+r*.06,r*1.16,dark(c,.3),{seed,t:0,amp:.05});blob(x,y,r,'#0b0416',{seed,t:0,amp:.04});g.save();g.beginPath();blobPts(x,y,r,{seed,t:0,amp:.04}).forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.clip();blob(x-r*.26,y-r*.3,r*1.06,'#0b0416',{seed,t:0,amp:.04});g.lineWidth=r*.2;ring(x,y,r*1.02,alpha(lite(c,.2),.75),r*.22,.2,1.25);g.restore()}
function xeng(x,y,s,r=0){at(x,y,r,s);box(-9,-300,18,320,'#8a5a34',8);box(-9,-300,7,320,'#d98f52',4);box(-46,-322,92,28,SH.red,13);path('M-52 8H52V76Q48 130 0 162Q-48 130-52 76Z','#8a7a9a');path('M-52 8H8V150Q-44 128-52 76Z','#cfc3dc');box(-14,-6,28,40,'#6a5878',6);done()}
function veTinh(x,y,s,r=0){at(x,y,r,s);for(const d of[-1,1]){box(d>0?44:-204,-30,160,60,'#22336f',5);for(let i=0;i<4;i++)box((d>0?48:-200)+i*39,-26,34,52,'#4f78d8',3)}box(-46,-56,92,112,'#c9a15a',12);box(-46,-56,60,112,'#ffe0a0',12);dot(0,60,30,'#3a2140');dot(0,64,20,'#6fe0ff');dot(-6,58,7,'#fff');line(0,-56,0,-96,'#cfc3dc',8);oval(0,-104,38,14,'#fff');done()}
KZ.film({
'rong-the'(s){const e=s.on('Mars pulls',2.6,.1,inOut),b=s.on('two hundred and fifty',.5,.2),a=s.on('thirty meters',.5,.2)*(1-e*2.5),k=exp(Math.log(.128)*e);
  // Thu máy lại đúng tỉ lệ: vòm Trái Đất 30 m nằm gọn trong vòm Sao Hỏa 250 m. 50 đơn vị = 1 m.
  bg('#1a0c33');const gx=960+(960-lerp(960,750.08,e))/k,gy=950-(lerp(970,989.3,e)-540)/k;camera(gx,gy,k);
  const vong=(x,w,h)=>{g.moveTo(x-w/2,960);g.bezierCurveTo(x-w/2,960-h*1.28,x+w/2,960-h*1.28,x+w/2,960)};
  if(e>.01){box(-14000,-14000,30000,15000,'#2c1348');for(let i=0;i<7;i++){g.beginPath();vong(2600,17200-i*620,8900-i*330);fill(['#34175a','#3d1b62','#46206a','#502572','#5b2b7a','#683284','#7a3c90'][i])}
    for(let i=0;i<26;i++)daCuoi(-4600+rand(i)*14400,-3000-rand(i*3)*2600,220+300*rand(i*5),'#46206a',i);
    g.beginPath();vong(2600,12500,6300);fill('#150930');g.save();g.beginPath();vong(2600,12500,6300);g.clip();box(-6000,-7000,18000,9000,vgrad(-3900,960,'#1c0d3e','#3a1c62','#a8569a'));glow(2600+3200*sin(s.t*.8),500,5200,'#ffb86a',.75);for(let i=0;i<5;i++)poly([[-3650+i*500,-2600-i*560],[-3250+i*500,-2700-i*560],[-3420+i*500,-1500-i*480]],'#2c1348');g.restore();
    for(const[x,R]of[[1700,1000],[4300,1350],[6900,900]])vom(x,980,R,{});for(let i=0;i<9;i++)tree(-3000+i*330+140*rand(i),1000,2.4,{c:i%2?'#2fae76':'#46c98a',seed:i})}
  // hầm Trái Đất, nhìn từ trong ra rừng
  g.save();fade(1-e*.0);g.beginPath();vong(960,1900,1040);fill('#3a2530');g.beginPath();vong(960,1500,800);fill('#8fdcff');g.save();g.beginPath();vong(960,1500,800);g.clip();box(0,0,W,H,vgrad(200,960,'#7fd0f5','#e4fbe8'));hills(760,'#59b873',{amp:40,seed:3});for(let i=0;i<8;i++)tree(240+i*200,930,1.3+.6*rand(i),{seed:i,c:i%2?'#2f9e63':'#46c07a'});leafy(300,960,1.1,.2);leafy(1640,960,1.2,-.2);g.restore();for(let i=0;i<9;i++){const x=330+i*160,y=960-800*.97*(1-pow(abs(x-960)/760,2.2));poly([[x-44,y-60],[x+44,y-60],[x+8,y+70+50*rand(i)]],'#4a3040')}g.restore();
  box(-14000,950,30000,6000,e>.01?mix('#4a3a34','#2a1244',e):'#4a3a34');if(e<.6){box(-200,950,2400,26,'#6b5648');folk(1,900,952,1.02,{look:[-.2,-.9],mood:.4});folk(2,1040,952,1.0,{dir:-1,look:[.1,-.9],rh:[88,-128]})}
  done();
  if(e<.02){g.save();for(const d of[-1,1]){poly([[960-d*960,0],[960-d*700,0],[960-d*860,520],[960-d*800,H],[960-d*960,H]],'#241520')}g.restore()}
  if(a>0)ruler(210,1046,1500,'30 m',{p:a,size:62,c:'#fff1d6'});
  if(e>.9){const f=(e-.9)*10;g.save();fade(f);ruler(960-800,1024,1600,'',{p:b,c:'#ffd34d'});tag(960,560,'250 m?',{p:b,size:120,b:'#c23b6a'});const X=(960-2600)*k+960,Y=(950+2560)*k+540;arrow(X-150,Y-260,X-30,Y-150,'#fff1d6',12,f);text(X-190,Y-300,'30 m',44,{c:'#fff1d6'});g.restore()}vignette(.3)},
'du-che'(s){const st=s.on('No storms',.8,.3,inOut),n=s.on('No terrible',.7,.2),ok=s.on('It sounds perfect',.9,.3,inOut);const cy=lerp(lerp(770+20*s.t,60,st),1240,ok),k=lerp(lerp(.88,1,st),1.5,ok);camera(lerp(960,1010,ok),cy,k);
  // cắt dọc: mặt đất có bão, mái đá dày, hầm ấm
  const P=tronMau(NEN.bao,NEN.dem,n);bg('#241040');box(-W,-900,W*3,1100,vgrad(-500,200,P.t[0],P.t[1],P.t[2]));if(n>0){g.save();g.translate(0,-420);stars({n:80,a:n,seed:5});g.restore()}
  for(let i=0;i<8;i++)nuiBan(-60+i*290,190,300,120+110*rand(i+9),P.xa,i);if(n<1){g.save();fade((1-n)*.8);for(let i=0;i<22;i++){const x=frac(rand(i)+s.t*.35)*2600-340,y=-330+rand(i*3)*500;oval(x,y,230,26+20*rand(i),alpha(i%2?'#ffb868':'#8a3f2a',.55),-.06)}g.restore()}if(n>0)for(let i=0;i<20;i++)poly([[i*100-30,190],[i*100+10,190-60*n*(.4+rand(i))],[i*100+50,190]],'#a8c8ff');
  const L=['#7a3470','#6a2c68','#5b2560','#4d1f56','#401a4b'];for(let i=0;i<5;i++){g.beginPath();g.moveTo(-W,1500);for(let j=-2;j<=14;j++)g.lineTo(j*170,184+i*134+(i?18*sin(j*1.4+i*2):6*sin(j)));g.lineTo(W*2,1500);g.closePath();fill(L[i]);for(let j=0;j<10;j++)daCuoi(rand(j+i*9)*2000,250+i*134+rand(j*3+i)*80,16+26*rand(j+i),mix(L[i],'#d98ab8',.25),j+i)}
  // tia lao xuống, tắt dần trong từng lớp
  for(let i=0;i<16;i++){const x=70+i*122,q=frac(rand(i)+s.t*.55),y=-300+q*1300,dt=360+330*rand(i*3);if(y<dt){line(x+30,y-170,x,y,alpha('#e0b0ff',.8),8);dot(x,y,11,'#fff')}else{const z=(y-dt)/220;if(z<1){g.save();fade(1-z);ring(x-(y-dt)*.0,dt,10+50*z,'#ffd1ff',7*(1-z)+1);g.restore()}}}
  // hầm
  path('M-900 1700V1130C-300 930 500 870 960 870C1420 870 2220 930 2820 1130V1700Z','#1a0b2e');path('M-900 1700V1190C-300 1000 500 930 960 930C1420 930 2220 1000 2820 1190V1700Z','#321548');glow(1010,1240,720,'#ffb347',.75);
  for(let i=0;i<12;i++)poly([[60+i*160,925+abs(i-5.6)*14],[110+i*160,925+abs(i-5.6)*14],[84+i*160,980+50*rand(i)+abs(i-5.6)*14]],'#1a0b2e');box(-W,1470,W*3,500,'#24103a');box(-W,1470,W*3,16,'#8a4a78');
  for(let i=0;i<9;i++){const x=560+i*110,y=1010+44*sin(i/8*PI);line(x-55,1010+44*sin(max(0,i-.5)/8*PI),x+55,1010+44*sin(min(8,i+.5)/8*PI),'#c98ac0',4);dot(x,y+20,14,['#ffd34d','#ff9a6a','#7fe8d0'][i%3]);glow(x,y+20,60,'#ffd98a',.6)}
  // võng ngủ, anh ta mời trà
  const w=.05*sin(s.t*1.5);line(700,1130,790,1290,'#e8c79a',8);line(1230,1130,1130,1290,'#e8c79a',8);at(960,1300,w);curve(-190,-30,0,150,190,-30,SH.mint,70);curve(-190,-44,0,120,190,-44,'#8ff0d8',22);dot(-120,-50,66,SH.kem);path('M-156-70Q-120-100-84-74L-88-34Q-120-20-152-34Z','#2a1458');curve(-140,-54,-130,-46,-120,-54,'#fff1d6',6);curve(-114,-54,-104,-46,-94,-54,'#fff1d6',6);box(-126,-118,26,16,SH.red,5);line(120,20,176,-20,SH.red,34);done();
  moi(1330,1474,1.1,{dir:-1,look:[.7,.1],smile:1,rh:[126,-176],nho:clamp(ok*2-1)});at(1188,1282);path('M-30-20H30L22 18H-22Z','#fff1d6');curve(-10,-34,-2,-50+4*sin(s.t*3),-10,-66,'#fff1d6aa',5);done();line(700,1130,700,1474,'#7a4a6a',18);line(1230,1130,1230,1474,'#7a4a6a',18);
  done();vignette(.32)},
'anh-tu-quy-dao'(s){const f=s.on('studies his shoes',.8,.2,inOut),o=s.on('All we have',.7,.3,inOut);
  if(o<1){const len=s.on('Nobody has ever',1.2,.2,inOut);camera(lerp(960,lerp(1275,1240,len),f),lerp(560,lerp(960,620,len),f),lerp(1.02,lerp(3.1,1.9,len),f));sao(NEN.tim,{yc:720,mat:null,seed:17});dot(300,190,44,'#ffe3f4');
    // miệng hầm ở sườn đồi
    path('M-200 1080C-100 560 180 330 520 330C860 330 960 640 1010 960L1010 1080Z','#5a2a68');path('M230 990C230 700 340 570 500 570C660 570 760 720 770 990Z','#150728');path('M290 990C296 760 380 650 500 650C620 650 700 760 712 990Z','#0a0316');for(let i=0;i<7;i++)poly([[290+i*66,600+abs(i-3)*24],[330+i*66,600+abs(i-3)*24],[308+i*66,650+30*rand(i)+abs(i-3)*24]],'#5a2a68');
    ban(840,1010,1.6,{dir:-1,look:f>.2?[-.8,-.1]:[.9,-.1],rh:[128,-190+8*sin(s.t*5)],ng:.04});const q=s.t>s.at('studies his shoes')-.2;moi(1290,1030,1.72,{dir:-1,look:q?(len>.5?[-.9,-.2]:[.1,1]):[-.8,-.3],smile:len>.6?.75:.1,mood:.8,brow:1.2,lh:[-60,-90],rh:[70,-88],ng:q?.13:0,cv:.2,nho:0});
    // mũi giày vẽ vòng tròn trên cát
    curve(1190,1050,1230,1072+8*sin(s.t*4),1290,1056,'#8a4a88',9);puff(1200,1040,frac(s.t*.8)*1.2,{n:5,r:50,c:'#8a4a88'});daTien(NEN.tim,{side:-1});done()}
  if(o>0){g.save();g.translate(0,(1-o)*-1100);khungHinh();const d=s.hit('All we have');camera(960,540,1+.03*max(0,d));space({c:['#070318','#160a34','#2c1450'],seed:9});hoaTinh(960,2050,1420,{xoay:s.t*.01+.2});
    veTinh(420+60*max(0,d),200,1.25,.28);const V=[[620,640,-.16],[1330,600,.13],[930,720,.04],[1590,800,-.1],[330,830,.12]];
    V.forEach(([x,y,r],i)=>{const k=outBack(clamp((d-.15-i*.42)/.4));if(k<=0)return;const X=lerp(470,x,min(1,k)),Y=lerp(230,y,k);at(X,Y,r+(1-k)*2,k*1.12);box(-182,-150,376,316,'#05021066',8);box(-190,-160,376,316,'#fff6e6',8);clip(()=>g.rect(-172,-142,340,250),()=>{box(-172,-142,340,250,['#b0603a','#9a4a52','#a8563e','#8a4468','#b86a48'][i]);for(let j=0;j<6;j++)curve(-190,-120+j*46,0,-150+j*52+20*rand(i+j),190,-110+j*46,'#ffffff1e',7);hoDen([10,-30,30,-10,0][i],[-10,-20,-4,-14,-16][i],[64,44,82,38,56][i],{c:'#9a5450',seed:i+2})});done();if(d-.15-i*.42>0&&d-.15-i*.42<.14){g.save();fade(.35);bgv('#ffffff');g.restore()}});done();g.restore()}vignette(.28)},
'ho-tham'(s){const v=s.on('at least',.9,.35,inOut),z=s.on('The front door',1.5,.1,inOut),n=s.on('fifty floors',.6,.2);
  if(v<1){camera(960,520,1.0+.035*s.t);bg('#8a4a7a');for(let i=0;i<13;i++)curve(-100,30+i*92,700+300*rand(i),i*92-30+90*rand(i+4),2050,50+i*92,i%2?'#7a3f70':'#98568a',16);for(let i=0;i<22;i++)daCuoi(rand(i)*1920,rand(i*3)*1080,12+18*rand(i*5),'#6a3464',i);hoDen(960,560,330,{c:'#8a4a7a'});
    // hai người bé xíu ở mép hố, bóng đổ dài
    for(const[x,c,m]of[[1330,SH.kem,SH.red],[1380,SH.mint,SH.kem]]){line(x,470,x+70,520,'#3a1a4466',18);oval(x,466,17,13,c);dot(x,464,9,m)}ruler(630,232,660,'150 m',{p:s.on('one hundred and fifty',.6,.2)*(v>0?0:1),size:66,c:'#fff1d6'});done()}
  if(v>0){g.save();g.beginPath();g.arc(960,560,v*1300+.1,0,TAU);g.clip();const d=max(0,s.t-s.at('at least')),q=clamp(d/(s.at('The front door')-s.at('at least')+.1));
    // mặt cắt đúng tỉ lệ: 150 m rộng, 178 m sâu, 1 m = 8 đơn vị
    const sy=lerp(60,1290,q*q),K=lerp(1.0,.55,z);camera(960,lerp(lerp(140,sy,smooth(q*1.4)),700,z),K);const P=NEN.tim;bg('#1c0c38');box(-W,-1400,W*3,1500,vgrad(-700,60,P.t[0],P.t[1],P.t[2]));g.save();g.translate(0,-700);stars({n:60,seed:7,a:.8});g.restore();
    const L=['#8a4a7a','#7a3f70','#6b3566','#5c2c5b','#4e2450','#411d46','#35173c','#2a1233'];for(let i=0;i<8;i++){box(-W*1.5,60+i*190,W*4,2500,L[i]);for(let j=0;j<12;j++){const x=-900+rand(j+i*11)*3700;if(abs(x-960)>680)daCuoi(x,170+i*190+60*rand(j),20+40*rand(j*3+i),lite(L[i],.12),i+j)}}
    const w=600,vv=d=>{const r=[];for(let y=56;y<=1484;y+=68)r.push([960+d*(w+26*(rand(y*.31+d)-.5)*2),y]);return r};poly([...vv(-1),[662,1750],[1258,1750],...vv(1).reverse()],vgrad(60,1500,'#2c1348','#160828','#050110'));glow(960,60,760,'#c97ab8',.25);for(const d of[-1,1])vv(d).forEach(([x,y],i)=>{if(i%2)daCuoi(x+d*14,y+30,38,lite(L[min(7,floor(y/190))],.1),i)});dot(960,1560,520,rgrad(960,1560,0,520,'#050110','#050110','#05011000'));
    // tòa nhà năm mươi tầng nét đứt
    if(z>0){g.save();fade(z);box(1100,84,240,1400,'#ffd98a1c');g.setLineDash([26,18]);g.strokeStyle='#ffd98a';g.lineWidth=9;g.strokeRect(1100,84,240,1400);g.setLineDash([]);for(let i=0;i<50;i++){const on=n*50>i;box(1120,1450-i*27.4,200,14,on?'#ffd34d':'#ffd98a33',3)}g.restore()}
    // viên đá rơi
    if(z<.4){line(960,sy-340,960,sy-60,'#ffffff44',16);rock(960,sy,46,{c:'#c98ab0',seed:3,rot:d*7})}
    ban(270,60,1.25,{look:[.6,.95],mood:.9,ng:.12});moi(1660,60,1.25,{dir:-1,look:[.5,.8],smile:.5,rh:[110,-240]});
    if(z>.5)tag(560,760,'178 m+',{p:z*2-1,size:120,b:'#c23b6a'});if(n>0)tag(1720,860,'50 floors',{p:n,size:110,b:'#8a5a1f'});done();g.restore()}vignette(.3)},
'cho-thue-bong'(s){const h=s.on('More likely',.6,.2,inOut),u=s.on('From up there',.6,.25,inOut),r=s.on('He is trying',.6,.2,inOut);
  if(u<1){const nua=(cx,kind,on)=>{g.save();const P=NEN.tim;box(cx-500,0,1000,300,vgrad(0,300,'#2a1458','#7a3a78'));box(cx-500,290,1000,900,'#6b3566');for(let i=0;i<5;i++)box(cx-500,400+i*150,1000,16,'#7a4274');for(let i=0;i<14;i++)daCuoi(cx-470+rand(i+cx)*940,390+rand(i*3)*660,20+22*rand(i),'#7f4678',i);
      if(kind){path(`M${cx-110} 280H${cx+110}L${cx+130} 560C${cx+330} 580 ${cx+430} 700 ${cx+430} 960H${cx-430}C${cx-430} 700 ${cx-330} 580 ${cx-130} 560Z`,'#170829');glow(cx,850,330,'#ffb347',.55*(1-h*.7));for(let i=0;i<7;i++)poly([[cx-250+i*76,585+abs(i-3)*22],[cx-210+i*76,585+abs(i-3)*22],[cx-230+i*76,650+30*rand(i)+abs(i-3)*20]],'#6b3566');vom(cx,950,190,{})}
      else{path(`M${cx-110} 280H${cx+110}L${cx+122} 800Q${cx+90} 880 ${cx} 884Q${cx-90} 880 ${cx-122} 800Z`,'#170829');for(let i=0;i<8;i++)daCuoi(cx-98+i*28,892+6*rand(i),26+12*rand(i),'#8a4f80',i)}
      const dx=80*sin(s.t*1.6+(kind?0:.8));g.save();g.beginPath();g.rect(cx-300,0,600,281);g.rect(cx-116,280,232,kind?320:610);if(kind)g.rect(cx-420,600,840,360);g.clip();poly([[cx-176,182],[cx-60+dx,kind?940:880],[cx+100+dx,kind?940:880]],'#fff3c04d');g.restore();ban(cx-210,292,.62,{look:[.5,.9],rw:[cx-178,184]});dot(cx-172,184,9,'#fff3c0');g.restore()};
    bg('#12062e');split(2,[cx=>nua(cx,1,0),cx=>nua(cx,0,1)],{p:2,lineColor:'#fff',slant:0});if(h>0){g.save();fade(.62*h);g.beginPath();g.rect(0,0,952,H);g.fillStyle='#12062e';g.fill();g.restore()}tag(480,150,'?',{p:clamp(s.t*2.4)*clamp(1-u*12),size:120,b:'#8a5a1f'});if(h>0)tag(1440,150,'?',{p:h*clamp(1-u*12),size:lerp(60,160,h),b:'#c23b6a'})}
  if(u>0){g.save();fade(u);const d=max(0,s.hit('He is trying')+.2);camera(960,540,1.02);bg('#8a4a7a');for(let i=0;i<13;i++)curve(-100,30+i*92,700+300*rand(i),i*92-30+90*rand(i+4),2050,50+i*92,i%2?'#7a3f70':'#98568a',16);for(let i=0;i<20;i++)daCuoi(rand(i)*1920,rand(i*3)*1080,12+18*rand(i*5),'#6a3464',i);
    if(r<=0){hoDen(960,540,300,{c:'#8a4a7a'});const sc=frac(s.t*.45);g.save();fade(.4);line(960-420+840*sc,200,960-420+840*sc,880,'#8ff0d8',10);g.restore();for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])path(`M${960+a*430} ${540+b*280}v${b*70}h${-a*70}`,'#fff1d6',10)}
    else{// anh ta bóc cái bóng lên như tấm vải, treo giá
      blob(960,540,396,mix('#8a4a7a','#ffffff',.08),{seed:4,t:0,amp:.05});blob(960,540,300,'#9c5a8a',{seed:4,t:0,amp:.04});for(let i=0;i<5;i++)curve(730,440+i*50,960,410+i*56,1190,440+i*50,'#8a4a7a',9);
      const e=outBack(clamp(d/.6)),wv=t=>26*sin(s.t*3+t);moi(640,1330,2.75,{look:[.8,.1],smile:1,nho:clamp(d*2-1.4),rw:[960,520],lh:[-96,-90],brow:1.2});g.save();fade(min(1,e));path(`M930 ${500}Q${1120} ${430+wv(0)*.5} 1330 ${lerp(540,470,e)+wv(1)}Q${1450+wv(2)*.4} 700 1350 ${lerp(700,930,e)+wv(3)}Q1150 ${980+wv(4)*.5} 990 ${lerp(720,900,e)}Q880 700 930 500Z`,'#0b0416');path(`M990 560Q1040 700 1030 840M1130 520Q1180 700 1150 880M1270 540Q1310 700 1280 880`,'#2a1444',13);g.restore();
      line(1330,480,1420,380,'#fff1d6',6);at(1450,330,.12+.06*sin(s.t*3),e);box(-20,-60,270,150,SH.kem,14);dot(8,14,12,'#8a4a7a');for(let i=0;i<3;i++)text(84+i*60,16,'$',74,{c:SH.brick,w:900});done()}
    done();g.restore()}vignette(.28)},
'mang-xeng'(s){const v=s.on('No problem',.6,.2,inOut),c=s.on('the third key',.5,.3),x=s.hit('a shovel');
  if(v<1){// gõ mái đá trên đầu, máy sát đất ngước lên
    const kn=abs(sin(s.t*7));camera(960,540,1.04);bg('#241040','#3a1a54','#5a2a68');g.save();g.translate(0,90);path('M-100-100H2100V330Q1700 250 1400 330T860 300T300 340T-100 280Z','#170829');path('M-100-100H2100V260Q1700 180 1400 260T860 230T300 270T-100 210Z','#4a2160');for(let i=0;i<9;i++)daCuoi(100+i*230,190+50*rand(i),50,'#5c2a68',i);g.restore();glow(1240,470,560,'#ffb347',.5);
    ban(860,1290,3.0,{look:[.8,-1],mood:.3,rw:[1250,420+26*kn],ng:.04});for(let i=0;i<6;i++){const q=frac(s.t*1.1+i/6);dot(1150+i*38,430+q*520,7+5*rand(i),'#8a5a88')}if(kn>.9)shock(1240,400,.1,{r:200,c:'#fff1d6'});glow(520,420,420,'#ffd98a',.35);done()}
  if(v>0){g.save();g.translate((1-v)*1950,0);khungHinh();camera(960,560,1.02+.04*max(0,x));const P=tronMau(NEN.tim,{t:['#3a1a2e','#8a4a34','#e09a5a'],xa:'#8a4a3c',xa2:'#74392f',giua:'#5c2c28',gan:'#472120',toi:'#26100f',vet:'#8a4a36',sang:'#ffd9a0'},.7);sao(P,{yc:830,mat:[960,560,120],seed:26,xaH:1.3});
    // chìa bay qua rồi tới cái xẻng: cả hai ở tiền cảnh thấp
    const k=clamp((s.t-s.at('the third key')+.25)/.55),kx=lerp(640,1190,k),ky=lerp(520,560,k)-360*sin(k*PI)*(k<1),q=clamp((x+.35)/.55),sx=lerp(560,1740,q),sy=lerp(640,690,q)-420*sin(q*PI)*(q<1);
    moi(430,1230,2.35,{look:[.9,-.1],smile:1,open:c<=0?talk(s.t,.9):0,rh:k<=0?[100,-190]:q<=0?[150,-220]:[160,-250],lh:q<=0?[-60,-210]:[-96,-90],brow:1.1,nho:clamp(x*2-1)});if(k>0&&k<=1&&q<1||k>=1)ban(1500,1230,2.35,{dir:-1,look:k<1||q<1&&q>0?[.8,-.6]:[.2,.4],mood:q>=1?-.35:.6,rw:[1240,600],lw:q>=1?[1745,700]:[1700,760],lb:1,ng:q>=1?.05*sin(max(0,x-.2)*20)*exp(-max(0,x-.2)*4):0});else ban(1500,1230,2.35,{dir:-1,look:[.8,-.2]});
    if(k>0)chia(2,k<1?kx:1236,k<1?ky:600,1.7,k<1?k*TAU:.1*sin(s.t*3));if(q>0){if(q<1)xeng(sx,sy,1.7,q*TAU*1.0-.2);else xeng(1750,760,1.7,.06)}if(q>=1)puff(1750,1010,x-.2,{n:8,r:150,c:'#c98a5a'});daTien(P,{});done();g.restore()}vignette(.28)}
});

// ==== src/60-dat.js
// ===== D. Căn số 3: dưới đất. Nâu, tối, chỉ có vệt đèn pin =====
KZ.enter({'nha-ba':{type:'wipe',dir:'left',len:.5},'chuot-chui':{type:'push',dir:'down',len:.5},'mai-mong':{type:'wipe',dir:'up',len:.55},'phu-day':{type:'cut'},'dat-doc':{type:'wipe',dir:'up',len:.5},'bui-min':{type:'push',dir:'left',len:.45},'can-nuoc':{type:'iris',x:960,y:560,len:.55}});
NEN.nau={t:['#2a1a22','#5c3630','#b0703f'],xa:'#6a3f34',xa2:'#5a342c',giua:'#4a2a24',gan:'#3a201c',toi:'#1c0f0e',vet:'#7a4a36',sang:'#ffd9a0'};
const DAT=['#7a4a33','#6b3f2c','#5c3526','#4e2c21','#41241c','#351c17'];
// khối đất cắt dọc bắt đầu từ y0
function lopDat(y0,o={}){const {h=170,n=7,seed=1,x0=-W,w=W*3,da=1,c=DAT}=o;for(let i=0;i<n;i++){g.beginPath();g.moveTo(x0,y0+3000);const N=22;for(let j=0;j<=N;j++)g.lineTo(x0+j*w/N,y0+i*h+(i?18*sin(j*1.7+i*2.3+seed):5*sin(j*2+seed)));g.lineTo(x0+w,y0+3000);g.closePath();fill(c[min(c.length-1,i)]);if(da)for(let j=0;j<11;j++)daCuoi(rand(j+i*13+seed)*2100-90,y0+50+i*h+rand(j*3+i)*(h-60),10+24*rand(j*5+i),lite(c[min(c.length-1,i)],.16),i*7+j)}}
// vệt đèn pin: từ (x,y) theo hướng a
function denPin(x,y,a,L=900,k=.34,c='#ffe2a0',f=.5){g.save();g.translate(x,y);g.rotate(a);fade(f);poly([[0,-14],[L,-L*k],[L,L*k],[0,14]],lgrad(0,0,L,0,c,alpha(c,.35),alpha(c,0)));g.restore();glow(x,y,70,c,.9)}
// đầu dò tự đóng: gốc = đỉnh trên, dài 400
function chuotChui(x,y,s,o={}){const {r=0,look=[0,.4],mood=-.4,smile=.1,shut}=o;at(x,y,r,s);path('M-34 14Q-34 0-20 0H20Q34 0 34 14V318L0 404L-34 318Z','#8a7a9a');path('M-34 14Q-34 0-20 0H4V394L-34 318Z','#e0d8ea');box(-34,40,68,14,SH.red);box(-34,262,68,12,SH.vang);path('M-34 318H34L0 404Z','#5d4d70');path('M-34 318H0V404Z','#a99bc0');eyes(-1,112,17,{gap:1.95,look,mood,brow:1,bc:'#3a2140',shut:shut??blink(T,5)});curve(-13,152,0,152+smile*14,13,152,'#3a2140',5);done()}
const dayCap=(x,y,u,v,c='#e8c79a')=>curve(x,y,(x+u)/2-90,min(y,v)-160,u,v,c,9);
KZ.film({
'nha-ba'(s){const m=s.on('does not exist',.9,.15,inOut),v=s.on('You dig it',.6,.2,inOut);
  if(v<1){camera(lerp(960,900,s.p),540,1.0+.07*s.p);sao(NEN.nau,{yc:720,mat:[1420,620,90],seed:44});
    // vạch phấn và ngôi nhà nét đứt, gió thổi tan
    poly([[430,930],[1330,930],[1480,1040],[290,1040]],'#5a342c');g.save();g.setLineDash([34,20]);poly([[430,930],[1330,930],[1480,1040],[290,1040]],'#fff1d6',9);g.restore();
    const a=1-m;for(let i=0;i<26;i++){const p=[[520,930],[520,620],[880,430],[1240,620],[1240,930]],q=i/26*4,j=min(3,floor(q)),f=q-j,X=lerp(p[j][0],p[j+1][0],f),Y=lerp(p[j][1],p[j+1][1],f),an=atan2(p[j+1][1]-p[j][1],p[j+1][0]-p[j][0]),w=clamp(m*1.9-rand(i)*.8);g.save();fade(1-w);at(X+700*w*w,Y-260*w*rand(i+3)+40*sin(w*9+i),an+w*5);box(0,-6,44,12,'#ffe2a0',5);done();g.restore()}
    g.save();fade(a*.85);g.setLineDash([26,18]);g.strokeStyle='#ffe2a0';g.lineWidth=8;g.strokeRect(810,740,140,190);g.strokeRect(600,700,120,110);g.strokeRect(1040,700,120,110);g.restore();
    at(300,900,-.06);box(-9,-20,18,150,'#8a5a34');box(-120,-150,250,140,SH.kemD,12);box(-126,-156,250,140,SH.kem,12);chia(2,-60,-128,.42,.3);text(40,-88,'$',92,{c:SH.brick,w:900,...(v>0||m>0?{qa:false}:{})});done();
    moi(1500,1062,1.35,{dir:-1,look:[.8,-.2],smile:1,rh:[136,-226+16*sin(s.t*4)],lh:[-100,-150],open:m<=0?talk(s.t,.8):0,cv:-.3-.4*m});ban(180+0,1070,1.2,{look:m>.3?[.9,-.2]:[.7,-.1],mood:m>.3?.7:0});motes(26,{c:'#ffd9a0',r:5,a:.5,dx:.05+.1*m});done()}
  if(v>0){g.save();fade(v);// từ đáy hố nhìn lên
    const d=max(0,s.hit('You dig it')),h=frac(d*1.15);camera(960,540,1.04);bg('#160b0a');for(let i=0;i<6;i++)blob(960,470,900-i*95,['#26140f','#301a14','#3b211a','#472a20','#553327','#653e2d'][i],{seed:i+2,t:0,amp:.05});for(let i=0;i<26;i++){const a=i/26*TAU,r=560+190*rand(i);daCuoi(960+cos(a)*r*1.15,470+sin(a)*r*.86,26+34*rand(i*3),'#7a4a33',i)}
    g.save();g.beginPath();blobPts(960,440,400,{seed:3,t:0,amp:.05}).forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();fill('#c8803f');g.clip();box(400,0,1200,900,vgrad(40,840,'#5c3630','#b0703f','#ffd08a'));
    ban(800,1010,1.75,{look:[.3,.9],mood:-.3,rw:[985,560],lw:[905,650],ng:.08+.08*sin(d*7)});moi(1190,1000,1.55,{dir:-1,look:[.4,.7],smile:1,open:.4,lh:[-70,-90],rh:[70,-250]});g.restore();ring(960,440,404,'#8a5636',26);
    const q=h<.4?h/.4:1-(h-.4)/.6;xeng(985,470+250*q,1.5,.25-.3*q);for(let i=0;i<16;i++){const k=frac(d*1.15+.55+rand(i)*.12),a=rand(i*3)*TAU;daCuoi(960+cos(a)*(120+900*k*k),640+sin(a)*(60+700*k*k)+120*k,14+110*k*k*rand(i+2),i%2?'#8a5636':'#5c3526',i)}done();g.restore()}vignette(.36)},
'chuot-chui'(s){const a=s.on('NASA sent',.6,.2,inOut),b=s.on('a probe called',.8,.3,inOut),c=s.on('built to hammer',1.0,.2,inOut);
  if(a<1){const k=abs(sin(s.t*6));camera(960,540,1.06);sao(NEN.nau,{yc:600,mat:[360,240,54],seed:8});ban(1080,1240,2.7,{dir:-1,look:[.5,.8],mood:-.5,rw:[840,590+30*k],lw:[880,760],lb:1,rb:1,ng:.12-.1*k});xeng(800,800+60*k,2.0,.18);for(let i=0;i<10;i++){const q=frac(s.t*1.9+i/10);daCuoi(780-i*22*q*2,1010-260*sin(q*PI),10+16*rand(i),'#8a5636',i)}hills(1000,'#2a1613',{amp:10,seed:3});done()}
  if(a>0){g.save();fade(a);const z=lerp(1.0,2.7,b),d=s.t-s.at('built to hammer'),X=1330;camera(lerp(lerp(960,1310,b),1330,c),lerp(lerp(540,880,b),1440,c),lerp(z*(1+.07*max(0,s.t-s.at('a probe called'))),.72,c));
    const P=NEN.nau;sao(P,{yc:700,mat:[420,250,60],seed:12});if(c>0)box(2180,740,900,300,'#4a271c');lopDat(1000,{h:240,n:7,seed:4});box(-W,985,W*3,24,'#8a5636');
    const ld=smooth((s.t-s.at('NASA sent')+.3)/1.8),hy=640*(1-ld),tq=s.on('The InSight lander',1.0,.1,inOut),ox=-300*(1-tq),oy=-300*(1-tq);if(ld<1){for(const q of[-100,100]){at(720+q,860-hy,PI,1.3);flame(0,0,1);done()}for(let i=0;i<8;i++){const q=frac(s.t*1.6+i/8);dot(720+(i%2?1:-1)*(120+520*q),985-50*q*rand(i),(30+60*q)*ld,alpha('#c98a5a',.6*(1-q)*ld))}}tauInSight(720,1000-hy,1.75,{bui:.15});if(ld>=1){const ax=lerp(960,1040,tq),ay=lerp(620,640,tq);line(800,790,ax,ay,'#8a7a9a',20);line(ax,ay,1300+ox,760+oy,'#8a7a9a',16);dot(ax,ay,17,'#cfc3dc')}g.save();if(c<=0){g.translate(ox,oy);fade(ld>=1?1:0)}
    // giá đỡ và đầu dò
    const nh=c>0&&d>0?abs(sin(d*8)):0,yy=lerp(770,860,smooth(d/2.4))+14*nh-30*b*(1-c)*abs(sin(s.t*3.1));for(const q of[-1,1])line(X+q*70,800,X+q*105,1000,'#8a7a9a',11);box(X-84,780,168,30,SH.kemD,8);box(X-84,776,168,20,SH.kem,8);dayCap(790-(c<=0?ox:0),820-(c<=0?oy:0),X,yy,'#ffb25e');g.save();g.beginPath();g.rect(X-400,-2000,800,5000);g.clip();chuotChui(X,yy,.62,{look:c>0?[0,.9]:[-.3,-.1],mood:c>0?-.8:0,smile:c>0?.2:.9});g.restore();g.restore();if(nh>.92)shock(X,yy,.12,{r:170,c:'#fff1d6'});
    // đích ba mét
    if(c>0){g.save();fade(c);g.setLineDash([30,24]);line(X,1130,X,2150,'#ffe2a0',9);g.setLineDash([]);const Y=2160;ring(X,Y,70+8*sin(s.t*5),SH.red,14);dot(X,Y,26,SH.red);line(X+260,1000,X+260,Y,'#fff1d6',9);for(let i=0;i<=3;i++)line(X+230,1000+i*387,X+290,1000+i*387,'#fff1d6',9);g.restore();tag(X+470,1900,'3 m',{p:clamp(c*40-39),size:150,b:'#b5562f'});denPin(X-520,1080,.75,1500,.28,'#ffe2a0',.28*c)}done();g.restore()}vignette(.34)},
'ba-xen-ti'(s){const yr=s.on('almost two years',.6,.2),p=s.on('the top of the mole',.8,.2,inOut),t=s.on('three centimeters',.5,.2);const k=lerp(1.0,1.62,p);camera(lerp(960,1010,p),lerp(560,300,p),k);
  // 15 đơn vị = 1 cm. Lỗ rộng hơn thân nên không có gì để bám
  sao(NEN.nau,{yc:120,mat:null,seed:15,da:0,soc:0});box(-W,300,W*3,40,'#8a5636');lopDat(330,{h:210,n:6,seed:9});const X=960,q=s.t*2.1,j=abs(sin(q*PI)),bo=(1-p)*(j<.5?j*30:0);
  path(`M${X-150} 326Q${X-190} 520 ${X-120} 760T${X-60} 1060L${X+60} 1060Q${X+150} 900 ${X+140} 700T${X+170} 326Z`,'#2a1511');
  // đất vón cục rơi quanh thân, lấp hờ trên đỉnh
  for(let i=0;i<20;i++){const f=frac(rand(i)+s.t*.28),x=X+(i%2?1:-1)*(66+60*rand(i*3)),y=380+f*600;daCuoi(x,y,16+18*rand(i*5),i%3?'#7a4a33':'#94603f',i)}
  chuotChui(X,375-bo+(yr>0?0:-14*(1-clamp(s.t/3))),1.6,{r:.03*sin(s.t*5)*(1-p),look:p>.3?[0,-.9]:[0,.9],mood:p>.3?.9:-.9,smile:p>.3?-.6:0});if(p<.5)for(const d of[-1,1])for(let i=0;i<3;i++)oval(X+d*(76+18*i),470-i*30-40*frac(s.t*1.4+i*.3),7,11,'#9fe4ff',d*.4);
  for(let i=0;i<7;i++)daCuoi(X-140+i*46,350+8*rand(i),30+10*rand(i),'#94603f',i+3);
  // InSight ngó xuống từ mép trên
  at(1400,250,-.05);box(-150,-250,300,230,'#c9a15a',26);box(-160,-262,300,220,'#fff0c8',26);eyes(-20,-170,42,{gap:2.6,look:[-.7,.8],mood:.7,brow:1,bc:'#7a5a2a',lid:.1});done();line(1260,170,1080,220,'#8a7a9a',22);line(1080,220,1050,322,'#8a7a9a',18);
  if(yr>0&&p<1){const n=clamp((s.hit('almost two years')+.1)/1.3)*22;g.save();fade(1-p);at(400,560,-.06,outBack(yr)*1.15);box(-160,-150,320,330,'#1c0f0e66',18);box(-168,-160,320,330,SH.kem,18);box(-168,-160,320,70,SH.red,18);for(let i=0;i<24;i++)box(-146+(i%6)*47,-70+floor(i/6)*56,36,42,i<n?'#d98f52':'#ead2a8',6);done();for(let i=0;i<5;i++){const f=frac(s.t*1.1+i/5);g.save();fade(1-f);at(420+300*f,430-260*f+60*sin(i+f*6),f*4+i);box(-40,-46,80,92,SH.kem,8);box(-40,-46,80,20,SH.red,6);done();g.restore()}g.restore()}
  denPin(260,90,.45,1500,.26,'#ffe2a0',.22);if(t>0){line(X-190,330,X-300,330,'#fff1d6',6);line(X-60,375,X-300,375,'#fff1d6',6);line(X-280,330,X-280,375,'#ffd34d',11);tag(X-420,352,'3 cm',{p:t,size:66,b:'#b5562f'})}done();vignette(.36)},
'mai-mong'(s){const c=s.on('Now cover',.7,.2,inOut),h=s.on('Carefully',.5,.2),r=s.on('A thin roof',.8,.2,inOut);const P=NEN.nau;
  if(r<1){camera(lerp(960,1000,c),lerp(540,580,c),lerp(1.0,1.12,c));sao(P,{yc:690,mat:[300,230,58],seed:33});
    // nhà nửa chìm, máy xúc to ở tiền cảnh
    lopDat(930,{h:200,n:3,seed:2});path('M880 930V770Q880 640 1190 640T1500 770V930Z','#8a7a6a');path('M880 930V770Q880 640 1190 640Q1000 660 1000 930Z','#e8dcc8');box(1130,790,120,140,SH.mintD,10);dot(1330,800,40,SH.kem);dot(1330,800,30,'#ffd98a');
    const da=clamp((s.t-s.at('Now cover'))/1.3);if(da>0){path(`M850 930Q870 ${930-330*da} 1190 ${930-340*da}T1530 930Z`,alpha('#7a4a33',.0));for(let i=0;i<40;i++){const f=clamp(da*2.2-rand(i)*1.2);if(f>0){const x=900+rand(i*3)*580,yt=650+pow(abs(x-1190)/320,2)*110;daCuoi(x,lerp(420,yt+4,f*f),24+20*rand(i),i%2?'#7a4a33':'#94603f',i)}}}
    const g0=lerp(-.25+.22*sin(s.t*2.6),.35,c),mx=lerp(-460,60,outCubic(s.t/1.6));// máy xúc
    at(mx+260,1060,0,1.35);softShadow(40,6,330,30,.4);box(-230,-96,440,96,'#2a1613',48);for(let i=0;i<5;i++)dot(-176+i*84,-48,34,'#5d4d70'),dot(-176+i*84,-48,15,'#a99bc0');box(-190,-250,330,160,'#d98a2a',18);box(-190,-250,330,54,SH.vang,18);box(-60,-420,180,190,'#b5702a',14);box(-46,-406,150,150,'#8fd8e8',10);moi(28,-190,.62,{look:[.8,-.2],smile:1,open:.5+.3*sin(s.t*8),chan:0,bong:0,rh:[70,-150]});
    line(120,-200,330,-470,'#b5702a',46);line(120,-200,330,-470,SH.vang,24);const bx=330+230*cos(-.1+g0),by=-470+230*sin(.5+g0);line(330,-470,bx,by,'#b5702a',38);line(330,-470,bx,by,SH.vang,18);dot(330,-470,26,'#5d4d70');at(bx,by,-.5+g0*2.4);path('M-20-20H110L90 70Q40 110-20 60Z','#5d4d70');path('M-20-20H110L104 4H-20Z','#a99bc0');if(da<.1)blob(46,-26,46,'#7a4a33',{t:0});done();done();
    ban(1690,1010,1.15,{dir:-1,look:[.8,-.2],mood:c>0?.7:0,lh:[-96,-150]});
    if(h>0){dom(1190,lerp(250,470,outBack(h)),1.25,{look:[-.7,.4],mood:.6,open:.5,lh:[-110,-40],rh:[110,-40],glow:1})}done()}
  if(r>0){g.save();g.beginPath();g.rect(0,H*(1-r),W,H*r+2);g.clip();const d=max(0,s.hit('A thin roof'));camera(960,540,1.02+.04*d);bg('#2a1a22','#5c3630','#b0703f');stars({n:40,a:.5});
    // hạt to nhìn xuống mái mỏng, cười
    hatNhan(1240,250+18*sin(s.t*3),200,1);for(let i=0;i<4;i++)hatNhan([260,560,1640,1800][i],[180,120,150,420][i]+14*sin(s.t*3+i),60+14*rand(i),i+2);
    path('M-200 1300V760Q960 480 2120 760V1300Z','#6a5a4e');path('M-200 1300V800Q960 524 2120 800V1300Z','#e8dcc8');path('M-200 1300V850Q960 580 2120 850V1300Z','#4a3430');glow(960,980,700,'#ffc76a',.5);for(let i=0;i<34;i++){const x=-60+i*62,y=624+pow(abs(x-960)/1160,2)*150;daCuoi(x,y+10,40+12*rand(i),i%2?'#7a4a33':'#94603f',i)}
    ban(690,1330,2.0,{look:[.7,-.95],mood:1,ng:-.04});moi(1130,1340,1.95,{dir:-1,look:[-.2,-.9],smile:.4,mood:.9,brow:1.2});done();g.restore()}vignette(.32)},
'mua-hat'(s){const h=s.on('hits the dirt',.4,.12),cm=s.on('In computer models',.7,.2,inOut),w=s.on('about thirty',.7,.2),t0=s.at('hits the dirt'),d=s.t-t0+.12;
  const cy=lerp(420,640,smooth(d/1.6));camera(960,cy,lerp(1.18,1,smooth(d/1.6))+.03*max(0,d)*(1-cm));bg('#2a1a22','#4a2a2c','#6a3f34');stars({n:50,a:.6});for(let i=0;i<7;i++)nuiBan(i*330,330,330,90+70*rand(i),'#5a342c',i);lopDat(320,{h:190,n:6,seed:6});box(-W,308,W*3,24,'#94603f');
  if(d<0){const k=clamp(1+d/t0),x=lerp(640,960,k),y=lerp(-140,300,k);line(x-150,y-210,x,y,alpha('#ffb0d8',.8),40);line(x-150,y-210,x,y,'#fff',12);hatNhan(x,y,96,1)}
  else{burst(960,330,d,{n:30,r:420,c:['#fff','#ffb25e','#c79bff']});shock(960,330,d,{r:520,c:'#ffe2a0'});
    // cây hạt: mỗi nhánh tách hai, mờ dần theo độ sâu
    const nh=(x,y,a,L,n,i)=>{const k=clamp(d*2.6-n*.55);if(k<=0||n>5)return;const u=x+sin(a)*L*k,v=y+cos(a)*L*k,c=['#fff1d6','#ffd34d','#ff9a3d','#ff6a5a','#c86aa8','#8a5ab8'][n];g.save();fade(n>4?.6:1);line(x,y,u,v,c,15-n*2.1);g.restore();if(k>=1){const e=.17+.1*rand(i);nh(u,v,a-e-.05,L*.92,n+1,i*2+1);nh(u,v,a+e,L*.88,n+1,i*2+2);const f=frac(s.t*1.6+rand(i));dot(lerp(x,u,f),lerp(y,v,f),max(4,13-n*1.6),'#fff')}else dot(u,v,14-n,'#fff')};nh(960,322,.05,170,0,0);nh(960,322,-.42,140,1,40);nh(960,322,.5,140,1,60)}
  if(cm>0){// lưới máy tính phủ lên: dải nóng nhất quanh 30 cm
    g.save();fade(cm);box(-W,330,W*3,1400,'#0a1a2a99');const hh=y=>exp(-pow((y-640)/190,2));for(let i=0;i<13;i++){const y=332+i*66;box(-200,y,2320,64,alpha(mix('#2a7ab8','#ff4a3a',hh(y+33)),.2+.38*hh(y+33)))}for(let i=0;i<26;i++)line(-200+i*96,330,-200+i*96,1500,'#6fe0ff44',3);for(let i=0;i<14;i++)line(-200,332+i*66,2120,332+i*66,'#6fe0ff44',3);
    for(let i=0;i<10;i++){const f=frac(s.t*.6+i/10);dot(300+i*146,640+(f-.5)*150,9*(1-abs(f-.5)),'#ffe2a0')}line(170,332,170,1000,'#fff1d6',8);for(let i=0;i<4;i++)line(146,332+i*205,194,332+i*205,'#fff1d6',8);g.restore();tag(1560,250,'COMPUTER MODEL',{p:cm,size:52,b:'#1f6a9a'})}
  if(w>0){tag(370,640,'30 cm',{p:w,size:76,b:'#c0263a'});const e=outBack(w);at(1390,740,0,e);box(-120,-40,240,24,'#8a5a34',8);box(90,-190,24,170,'#8a5a34',8);box(-106,-20,20,70,'#5c3526');box(86,-20,20,70,'#5c3526');done();if(w>.4)ban(1380,790,.8,{ngoi:1,bong:0,look:[-.3,-.9],mood:1,shut:0,ng:.03*sin(s.t*24)})}
  done();vignette(.34)},
'phu-day'(s){const f=clamp((s.t+.3)/(s.at('over your head')+.2)),m=s.on('a meter and a half',.5,.2),q=s.on('fall to half',1.4,.1,inOut);const top=lerp(560,170,smooth(f)),z=lerp(1.0,1.36,q);camera(lerp(960,1010,q),lerp(520,760,q),z);
  sao(NEN.nau,{yc:-60,mat:null,seed:5,da:0,soc:0,nui:0});box(-W,-900,W*3,1500,vgrad(-300,560,'#2a1a22','#5c3630','#b0703f'));stars({n:40,a:.5});for(let i=0;i<7;i++)nuiBan(i*330,560,330,120+80*rand(i),'#6a3f34',i);
  // đất dày dần, xe ben đổ
  lopDat(top,{h:130,n:8,seed:3});for(let i=0;i<22;i++)daCuoi(-40+i*95,top+6,30+18*rand(i),'#94603f',i);if(f<1)for(let i=0;i<18;i++){const k=frac(rand(i)+s.t*1.3);daCuoi(120+rand(i*3)*1700,lerp(-260,top,k*k),20+20*rand(i),i%2?'#7a4a33':'#94603f',i)}
  for(let i=0;i<15;i++){const x=60+i*130,k=frac(rand(i)+s.t*.6),y=-260+k*1000,dt=min(730,top+240+140*rand(i*3));if(y<dt){line(x+26,y-140,x,y,alpha('#ffb0d8',.75),7);dot(x,y,9,'#fff')}else{const u=(y-dt)/200;if(u<1){g.save();fade(1-u);ring(x,dt,8+36*u,'#ffd9a0',6);g.restore()}}}
  // căn phòng nhỏ dưới đất, đèn pin treo
  box(560,740,800,340,'#1c0f0e',90);box(576,756,768,324,'#5c3a2c',80);box(560,1040,800,300,'#1c0f0e');box(576,1030,768,26,'#8a5a34');glow(960,860,470,'#ffcf7a',.8);line(960,756,960,800,'#1c0f0e',8);path('M930 800H990L1012 846H908Z',SH.vang);
  box(700,960,130,16,'#8a5a34',5);box(712,970,14,64,'#5c3526');box(806,970,14,64,'#5c3526');ban(840,1034,.86,{look:[.5,.6],bong:0,smile:1,rw:[932,944],lw:[860,950],lb:1});at(930,936,-.1);path('M-46-20Q-20-36 0-18Q20-36 46-20V22Q20 8 0 24Q-20 8-46 22Z','#fff6e6');line(0,-18,0,22,'#d9b482',4);done();moi(1170,1034,.86,{dir:-1,look:[.6,-.3],bong:0,smile:1,rh:[112,-196]});
  if(m>0){line(480,top,480,740,'#fff1d6',8);for(const y of[top,740])line(454,y,506,y,'#fff1d6',8);tag(350,(top+740)/2,'1.5 m',{p:m*(1-q*1.4),size:68,b:'#b5562f'})}
  if(q>0){const v=lerp(1,.45,smooth((s.hit('fall to half')+.1)/1.6));hatNhan(1455,560,56*q,3);at(1270,900,0,outBack(clamp(q*2))*.0+.0001);done();box(1420,640,70,420,'#1c0f0e',35);box(1432,652,46,396,'#3a2140',23);const c=mix('#3fd0b0','#ff4a3a',clamp((v-.4)*1.8));box(1432,1048-396*v,46,396*v,c,23);line(1408,850,1502,850,'#fff1d6',7)}done();vignette(.34)},
'dat-giu-mai'(s){const u=s.on('By our estimate',2.2,.1,inOut),m=s.on('seventeen meters',.5,.2),w=s.on('with weight alone',.9,.35,inOut);
  // cột đất rất cao, máy ngửa lên theo; 17 m = 1700 đơn vị
  const top=lerp(330,-1290,u),cy=lerp(560,-360,u),k=lerp(1.12,.46,u);camera(960,lerp(cy,690,w),lerp(k,1.05,w));bg('#2a1a22');box(-W*2,-4200,W*5,6500,vgrad(-2600,600,'#1c1220','#5c3630','#d0894a'));for(let i=0;i<9;i++)nuiBan(-900+i*470,470,520,240+160*rand(i),'#6a3f34',i);box(-W*2,430,W*5,3000,'#4a2a24');
  g.save();g.beginPath();g.rect(420,-2000,1080,2400);g.clip();const n=ceil2((410-top)/170);for(let i=0;i<n;i++){const y=410-(i+1)*170;box(400,max(top,y),1120,176,DAT[(n-i)%3]);for(let j=0;j<6;j++)daCuoi(440+rand(j+i*7)*1040,y+60+rand(j*3+i)*110,16+26*rand(j+i*2),'#94603f',j+i)}g.restore();for(let i=0;i<13;i++)daCuoi(400+i*94,top+8,54+18*rand(i),'#94603f',i+2);if(u>0&&u<1)for(let i=0;i<16;i++)daCuoi(500+rand(i)*920,top-60-500*frac(rand(i*3)+s.t*1.6),30+26*rand(i),'#7a4a33',i);
  // mái và hai con voi bên trong
  const ep=w,no=(1-u)*(14*sin(s.t*7)+16);box(400,410-no,1120,46,SH.mintD,16);box(400,404-no,1120,28,'#c9fff0',14);path('M430 1010V460H1490V1010Z','#ffe0b0');glow(960,740,520,'#fff',.4);box(380,452,54,570,SH.kemD,8);box(1486,452,54,570,SH.kemD,8);box(340,1000,1240,50,SH.kem,12);
  if(ep<1)for(const d of[-1,1])voi(960+d*230,452-no,1.2*(1-ep*.0),{rot:PI,dir:d,gang:1-ep,seed:d,c:d>0?'#8e9cc4':'#a68fc0'});else for(const d of[-1,1])voi(960+d*230,452,1.2,{rot:PI,dir:d,gang:0,seed:d,c:d>0?'#8e9cc4':'#a68fc0'});
  ban(960,1002,.78,{look:[.1,-1],mood:u<.5?.9:-.1});
  if(u>.3){const X=1680;line(X,410,X,top,'#fff1d6',14);for(let y=410;y>=top;y-=100)line(X-30,y,X+30,y,'#fff1d6',9);tag(X+330,-460,'17 m',{p:m*(1-w*3),size:190,b:'#b5562f'});tag(20,-820,'OUR ESTIMATE',{p:m*(1-w*3),size:92,b:'#5d4d70',r:0})}
  moi(-60,470,1.5,{look:[.6,-.9],smile:.8,rh:[110,-230]});done();vignette(.3)},
'dat-doc'(s){const i2=s.on('It is the dirt',.7,.2,inOut),m=s.on('It holds a salt',1.0,.2,inOut),t=s.on('which is',.8,.3,inOut);
  if(t<1){const z=lerp(lerp(1,1.35,i2),3.0,m);camera(lerp(960,980,m),lerp(560,500,m),z+.03*s.t*(1-m));bg('#1c100e','#2e1b16','#3c241c');denPin(250,-60,.8+.13*sin(s.t*1.7),1700,.36,'#ffe2a0',.5);for(let i=0;i<8;i++)daCuoi(100+i*260,1010+40*rand(i),80,'#24140f',i);
    // lòng bàn tay và nắm đất
    line(960,1500,960,900,SH.kemD,360);line(930,1500,940,900,SH.kem,290);box(740,1080,440,60,SH.red);for(let i=0;i<4;i++){const x=720+i*150;line(x+20,830,x-60+i*44,640-30*(i%3>0),SH.brick,116);line(x+12,824,x-66+i*44,640-30*(i%3>0),SH.red,96)}line(1240,860,1370,730,SH.brick,110);line(1234,854,1364,726,SH.red,90);blob(960,850,310,SH.brick,{t:0,amp:.03});blob(948,838,286,SH.red,{t:0,amp:.03});
    path('M700 800Q780 600 960 500Q1130 590 1240 800Q960 900 700 800Z','#7a4a33');for(let i=0;i<70;i++){const a=rand(i),y=520+290*sqrt(rand(i*3)),w=(y-490)*.82;daCuoi(970+(a-.5)*2*w,y+6,10+13*rand(i*7),['#94603f','#7a4a33','#b5744a','#5c3526'][i%4],i)}
    if(m<1)for(let i=0;i<7;i++){const q=frac(s.t*.7+rand(i)),d=i%2?1:-1;daCuoi(970+d*(150+110*q+40*rand(i)),640+q*q*380,13*(1-q*.4),'#b5744a',i)}
    // tinh thể muối
    for(let i=0;i<13;i++){const y=560+rand(i*5.1)*170,x=965+(rand(i*2.3)-.5)*(y-470)*1.5,k=outBack(clamp(m*2.4-rand(i)*1.2));if(k<=0)continue;at(x,y,rand(i)*2,k*.55);poly([[0,-30],[26,-10],[20,24],[-18,26],[-28,-6]],'#d8f0c8');poly([[0,-30],[26,-10],[4,0]],'#ffffff');poly([[4,0],[20,24],[-18,26]],'#a8cf98');if(i%3===0)eyes(0,2,7,{gap:2.2,look:[0,.1],mood:-.9,brow:1,bc:'#3a5a2a'});done();if(i%4===1)spark(x+16,y-16,10*k*(.6+.4*sin(s.t*6+i)),'#fff')}done()}
  if(t>0){g.save();fade(t);const d=max(0,s.hit('thyroid')+.5);camera(960,540,1.03+.03*s.p);bg('#150c14','#2a1820','#3c241c');for(let i=0;i<9;i++)blob(rand(i)*1920,rand(i*3)*1080,190,alpha('#5c3526',.28),{seed:i});
    // bóng người cắt nghiêng ánh đèn, tuyến giáp hình bướm
    path('M420 1200C430 980 560 890 790 850Q850 830 850 740H1070Q1070 830 1130 850C1360 890 1490 980 1500 1200Z','#7a4e42');path('M960 90C1140 90 1240 220 1240 400C1240 560 1130 740 960 740S680 560 680 400C680 220 780 90 960 90Z','#8a5a4a');box(850,640,220,250,'#7a4e42',40);path('M930 700H990V1000H930Z','#5c362e');for(let i=0;i<7;i++)box(930,716+i*40,60,14,'#9c6a5a',6);
    const on=.45+.35*sin(s.t*2)-.3*smooth(d);glow(960,800,260,'#ffb25e',max(.05,on));for(const q of[-1,1]){at(960+q*50,800,q*.25,q,1);path('M-22 24Q-20-10 6-78Q50-110 60-40Q66 50 18 66Q-10 60-22 24Z',mix('#ff8a5a','#9a7a74',smooth(d*.9)));path('M0-10Q14-60 36-70',alpha('#fff',.5),9);done()}box(934,806,52,30,mix('#ff8a5a','#9a7a74',smooth(d*.9)),12);
    for(let i=0;i<16;i++){const k=frac(rand(i)+s.t*.33),sd=i%2?1:-1,x=lerp(960+sd*760,960+sd*70,k),y=lerp(300+rand(i*3)*560,800+(rand(i)-.5)*90,k);g.save();fade(sin(min(1,k*1.2)*PI*.55));at(x,y,s.t+i,.9);poly([[0,-22],[20,-6],[12,18],[-14,18],[-20,-6]],'#d8f0c8');poly([[0,-22],[20,-6],[2,0]],'#fff');done();g.restore()}done();g.restore()}vignette(.38)},
'bui-min'(s){const l=s.on('The dust is so fine',.8,.2,inOut),c=s.at('on your boots'),k3=s.on('on your boots',.9,.25);
  if(l<1){const q=clamp(s.t/1.4);camera(960,540,1.04+.02*s.t);bg('#4a3028');box(-100,-100,2200,1000,'#7a5a48');for(let i=0;i<6;i++)box(i*380-60,-100,16,1000,'#6a4c3c');box(-100,880,2200,400,'#3a241e');box(-100,872,2200,18,'#94603f');
    // cửa kín vừa sập, bụi vẫn len vào
    dot(1240,500,420,'#5a4038');dot(1240,500,384,SH.mintD);dot(1232,492,364,SH.mint);ring(1240,500,250,'#157a76',20);at(1240,500,s.t<1.4?(1-outCubic(q))*3:0);for(let i=0;i<3;i++){at(0,0,i*PI/3);box(-190,-17,380,34,SH.kem,16);done()}dot(0,0,44,SH.red);done();for(let i=0;i<46;i++){const f=frac(rand(i)+s.t*.24),x=1240+(rand(i*3)-.5)*700-1100*f*rand(i*5),y=880-60*sin(f*PI)*rand(i*7)-f*180*rand(i);g.save();fade(sin(f*PI));dot(x,y,10+20*rand(i),'#d98a52');g.restore()}for(let i=0;i<7;i++){const f=frac(s.t*.3+i/7);g.save();fade(.8*sin(f*PI));blob(1100-760*f,860-30*sin(f*4+i),70+50*rand(i),'#c97a48',{seed:i});g.restore()}
    ban(420,1010,1.75,{look:[.9,.7],mood:.9,rw:[640,820],lw:[300,760]});done()}
  if(l>0&&k3<1){g.save();fade(l);const d=max(0,s.hit('The dust is so fine'));const zz=s.on('cannot push',1.1,.3,inOut);camera(lerp(960,470,zz),lerp(540,790,zz),1.0+.05*d+1.0*zz);bg('#4a2430','#6a3440');// trong lòng phổi
    for(let i=0;i<34;i++){const a=rand(i)*2100-90,b=rand(i*3)*1200-60,r=90+80*rand(i*5);dot(a,b,r+8,'#5a2836');dot(a,b,r,mix('#a8586a','#c9788a',rand(i*7)));dot(a-r*.25,b-r*.3,r*.5,'#d9909e')}path('M960-60V240Q960 420 640 560T260 1140M960 240Q960 420 1290 560T1660 1140M640 560Q560 760 700 1140M1290 560Q1370 760 1230 1140','#7a3444',150);path('M960-60V240Q960 420 640 560T260 1140M960 240Q960 420 1290 560T1660 1140M640 560Q560 760 700 1140M1290 560Q1370 760 1230 1140','#e8a8b0',112);
    const br=.5+.5*sin(d*2.6);for(let i=0;i<40;i++){const side=i%2?1:-1,f=min(1,d*.55*(.6+.7*rand(i))+rand(i*5)*.3),p=f<.35?[960,lerp(-60,300,f/.35)]:quad([960,300],[960+side*60,470],[960+side*(330+330*rand(i)),560+520*rand(i*3)],(f-.35)/.65);const st=f>=1;daCuoi(p[0]+(rand(i*7)-.5)*70+(st?0:10*sin(s.t*5+i)),p[1]+(rand(i*9)-.5)*50+(st?-9*br:0),14+12*rand(i),i%3?'#c9743f':'#94502c',i)}done();g.restore()}
  if(k3>0){const pp=[cx=>{box(cx-400,0,800,H,'#5a3a30');for(let i=0;i<4;i++){const q=clamp((s.t-c)*2-i*.3+.6);g.save();fade(q);at(cx-190+i*110,960-i*190,.2);oval(0,0,54,84,'#c9743f');for(let j=0;j<4;j++)box(-44,-56+j*32,88,11,'#5a3a30',4);done();g.restore()}},cx=>{box(cx-400,0,800,H,'#3c2a34');denPin(cx-200,60,1.2,1100,.4,'#ffe2a0',.4);line(cx,1250,cx,760,SH.brick,230);blob(cx,600,190,SH.red,{t:0,amp:.03});for(let i=0;i<4;i++)line(cx-130+i*86,540,cx-160+i*106,350-24*(i%3>0),SH.red,82);for(let i=0;i<46;i++)dot(cx+(rand(i)-.5)*330,350+rand(i*3)*460,5+12*rand(i*5),'#e0a068')},cx=>{box(cx-400,0,900,H,'#6a4a38');const b=s.hit('your sandwich');at(cx,560,-.06,1.25);path('M-210-60Q-210-150 0-150T210-60Z','#e0a050');path('M-210-60Q-210-150 0-150Q-120-140-130-60Z','#f5c878');path('M-220-60Q-160-20-110-56T0-54T110-56T220-60L216-20H-216Z','#5fc777');box(-212,-24,424,30,'#ff6a5a',8);box(-216,6,432,26,'#ffd34d',6);box(-206,32,412,66,'#d9944a',26);for(let i=0;i<40;i++)dot((rand(i)-.5)*380,-140+rand(i*3)*230,4+8*rand(i*7),'#b5562f');if(b>.25){dot(200,-96,74,'#6a4a38');dot(236,-10,70,'#6a4a38');dot(190,70,52,'#6a4a38')}done()}];
    bg('#241210');split(3,pp,{p:lerp(.36,1.17,clamp((s.t-c+.3)/2.1))})}vignette(.34)},
'can-nuoc'(s){const v=s.on('A lot of water',.7,.2,inOut),a=s.on('The agent has waited',.8,.2,inOut);
  if(v<1){// từ trong ống vòi nhìn ra căn nhà bụi
    camera(960,540,1.0+.05*s.t);bg('#5a3a2c');box(-100,-100,2200,900,'#7a5442');box(-100,800,2200,500,'#4a2c22');box(300,430,620,30,'#5c3526',8);for(let i=0;i<4;i++){at(400+i*140,430);path('M-40-70H40L30 0H-30Z','#a8583a');const c=mix('#6fae5a','#a8904a',.6);for(const d of[-1,0,1])curve(0,-70,d*20,-120,d*52,-96+8*sin(s.t+i),c,13);done()}for(let i=0;i<30;i++)dot(rand(i)*1900,rand(i*3)*1000,8+30*rand(i*5),'#b5744a44');
    ban(1190,1280,2.6,{dir:-1,look:[-.1,-.9],mood:.7,lh:[-80,-90],rw:[960,730],rb:1});at(880,760);path('M-150-10H150L116 190H-116Z','#7a8aa8');path('M-150-10H20L10 190H-116Z','#b8c6e0');oval(0,-10,150,30,'#3a4a68');done();
    g.beginPath();g.rect(-100,-100,2200,1300);g.ellipse(960,560,820,560,0,0,TAU,true);fill('#2a2a34');g.beginPath();g.ellipse(960,560,820,560,0,0,TAU);pen('#8a90a8',46);g.beginPath();g.ellipse(960,560,846,586,0,0,TAU);pen('#4a5068',26);
    const dr=frac(s.t*.55),q=clamp(dr*1.6);at(960,70);path(`M-26 0Q-30 ${40+30*q} 0 ${76+40*q}Q30 ${40+30*q} 26 0Z`,'#8fe0ff');dot(-6,44+30*q,6,'#fff');done();if(dr>.62)oval(960,190+(dr-.62)*2000,18,30,'#8fe0ff');done()}
  if(v>0&&a<1){g.save();fade(v);const d=max(0,s.hit('A lot of water'));camera(960,560,1.12-.08*smooth(d/2));sao(NEN.nau,{yc:560,mat:[960,300,80],seed:52,da:0});// hồ bơi cạn
    poly([[180,1040],[520,720],[1400,720],[1740,1040],[1740,1300],[180,1300]],'#2a1814');poly([[250,1040],[560,750],[1360,750],[1670,1040]],'#6a7a8a');for(let i=0;i<8;i++)line(560+i*114,750,250+i*203,1040,'#8a9aa8',5);for(let i=0;i<4;i++)line(560-i*80-10,750+i*76,1360+i*80+10,750+i*76,'#8a9aa8',5);blob(960,930,170,'#8a5636',{t:0,sy:.25});line(1500,730,1500,520,'#cfc3dc',14);line(1600,800,1600,570,'#cfc3dc',14);line(1500,530,1600,580,'#cfc3dc',14);ban(960,780,.9,{look:[0,.9],mood:.8});at(960,560,.0);box(-150,196,300,22,SH.vang,9);done();for(let i=0;i<3;i++){const k=frac(s.t*.25+i/3);blob(300+1400*k,900+30*sin(k*20),40,'#94603f',{seed:i})}done();g.restore()}
  if(a>0){g.save();g.translate((1-a)*-1950,0);khungHinh();const d=max(0,s.hit('The agent has waited'));camera(960,540,1.02+.02*d);bg('#0e3a5c','#1f7aa8','#7fd8ee');rays(1240,420,{n:16,c:'#e8fbff',a:.2,sp:.012});for(let i=0;i<9;i++){const x=i*250-40,h=170+170*rand(i);poly([[x-130,1120],[x-50,1120-h],[x+30,1120-h*1.2],[x+140,1120]],i%2?'#a8e8f8':'#6fc4e0')}chia(3,1240,330,2.6,.1*sin(s.t*2.4));ring(1240,240,110,'#ffd98a',20);tayTo(1290,140,1.0,.12);moi(560,1470,3.0,{look:[.8,-.2],smile:1,brow:1.35,nho:clamp(d*2-1),shut:d>1.6&&d<1.8?1:undefined,lh:[-110,-60]});motes(30,{c:'#ffffff',r:7,a:.8,dy:.03});done();g.restore()}vignette(.3)}
});
const ceil2=x=>max(0,Math.ceil(x));

// ==== src/70-bang.js
// ===== E. Căn số 4: dưới băng. Lam băng, sáng lạnh; rồi tới dòng chữ nhỏ =====
KZ.enter({'nha-bon':{type:'zoom',x:1240,y:400,len:.7},'thien-thach':{type:'wipe',dir:'left',len:.5},'nha-bang':{type:'push',dir:'up',len:.5},'hop-moxie':{type:'push',dir:'up',len:.5},'bang-bien-mat':{type:'wipe',dir:'down',len:.5},'tu-lanh':{type:'cut'},'dua-hop-dong':{type:'iris',x:960,y:640,len:.6}});
NEN.bang={t:['#1f5f96','#5fb4da','#d4f3f5'],xa:'#7fb0cc',xa2:'#6a9cbd',giua:'#b9dbe8',gan:'#d9eef4',toi:'#2a5a80',vet:'#eefafd',sang:'#ffffff'};
NEN.bangdem={t:['#0b1f4a','#174a80','#4a9ac0'],xa:'#2c5f8c',xa2:'#255580',giua:'#3a7aa0',gan:'#4f93b4',toi:'#0f2c52',vet:'#8fd0e4',sang:'#d6f6ff'};
function tangBang(x,y,r,o={}){const {seed=1,rot=0,c='#a8e4f6'}=o;at(x,y,rot);const p=[[-.95,.1],[-.7,-.6],[-.1,-.95],[.6,-.72],[.98,-.05],[.7,.62],[0,.8],[-.72,.62]].map(([a,b],i)=>[a*r*(.86+.28*rand(seed+i)),b*r*(.86+.28*rand(seed*2+i))]);poly(p,c);poly([p[3],p[4],p[5],p[6],[r*.1,-r*.05]],dark(c,.22));poly([p[1],p[2],p[3],[r*.1,-r*.05]],lite(c,.62));line(p[1][0]*.8,p[1][1]*.5,-r*.2,r*.3,'#ffffffcc',max(3,r*.05));line(r*.3,r*.1,r*.5,r*.42,'#ffffff66',max(3,r*.04));done()}
// phân tử: C giữa hai O; hoặc cặp O
const oxy=(x,y,r,mat=1,vui=1)=>{dot(x+r*.08,y+r*.1,r,'#1f7fb8');dot(x,y,r,'#4fc8f0');dot(x-r*.24,y-r*.28,r*.54,'#a8ecff');if(mat)eyes(x,y,r*.2,{gap:2.8,look:[.2,0],mood:vui>0?0:.6,bc:'#0f3a5c'}),curve(x-r*.26,y+r*.4,x,y+r*(.4+.24*vui),x+r*.26,y+r*.4,'#0f3a5c',r*.09)};
const than=(x,y,r)=>{dot(x+r*.08,y+r*.1,r,'#3a2a4a');dot(x,y,r,'#5d4a72');dot(x-r*.24,y-r*.28,r*.5,'#8a78a0');eyes(x,y,r*.2,{gap:2.7,look:[0,.2],bc:'#fff'})};
const co2=(x,y,r,a=0)=>{at(x,y,a);line(-r*1.7,0,r*1.7,0,'#e8f8ff',r*.4);oxy(-r*1.75,0,r,1,-.6);oxy(r*1.75,0,r,1,-.6);than(0,0,r*1.05);done()};
// nhà băng: vòm khối băng mờ, phát sáng
function nhaBang(x,y,R,o={}){const {net=1,trong}=o;at(x,y);if(net<1){g.save();g.setLineDash([R*6*net,R*20]);g.beginPath();g.ellipse(0,0,R,R*.92,0,PI,TAU);g.closePath();pen('#ffffff',R*.025);g.beginPath();g.ellipse(0,0,R*.78,R*.7,0,PI,TAU);pen('#ffffff',R*.018);for(let i=1;i<8;i++){const a=PI+i*PI/8;g.beginPath();g.moveTo(cos(a)*R*.78,sin(a)*R*.7);g.lineTo(cos(a)*R,sin(a)*R*.92);pen('#ffffff',R*.014)}g.restore()}
  else{softShadow(0,8,R*1.3,R*.1,.3);g.beginPath();g.ellipse(0,0,R,R*.92,0,PI,TAU);fill('#8fd8f0');clip(()=>g.ellipse(0,0,R,R*.92,0,PI,TAU),()=>{for(let j=0;j<6;j++)for(let i=0;i<14;i++){const X=-R+(i+(j%2)*.5)*R*.16,Y=-R*.17*(j+1);box(X,Y,R*.15,R*.16,mix('#a8e8fa','#e8fcff',rand(i*3+j*7)),R*.02)}});g.beginPath();g.ellipse(0,0,R*.78,R*.7,0,PI,TAU);fill('#fff0c8');clip(()=>g.ellipse(0,0,R*.78,R*.7,0,PI,TAU),()=>{glow(0,-R*.3,R*.8,'#ffffff',.8);trong&&trong(R)});g.beginPath();g.ellipse(0,0,R,R*.92,0,PI*1.1,PI*1.4);pen('#ffffffcc',R*.03)}done()}
KZ.film({
'nha-bon'(s){const u=s.on('Under one plain',.8,.2,inOut),b=s.on('dirty ice',.7,.3),t=s.on('eighty meters',.5,.2),h=s.on('It holds about',.9,.2,inOut);
  if(u<1){camera(960,540,1.02+.03*s.t);space({c:['#061430','#0c2a5a','#1a5a8c'],seed:21});hoaTinh(960,900,620,{xoay:.2+s.t*.012,c:'#c96a4a'});g.save();g.beginPath();g.arc(960,900,612,0,TAU);g.clip();blob(960,330,330,'#f4fbff',{seed:3,t:0,sy:.45});blob(1060,350,200,'#d4effa',{seed:6,t:0,sy:.3});g.restore();
    const a=-1.95+s.t*.13,vx=960+cos(a)*900,vy=900+sin(a)*760;for(let i=0;i<5;i++){const k=frac(s.t*.8+i/5);g.save();fade(.8*(1-k));g.translate(vx,vy);g.rotate(atan2(900-vy,960-vx));g.beginPath();g.arc(0,0,40+260*k,-.42,.42);pen('#8ff4ff',11);g.restore()}veTinh(vx,vy,1.05,.3);done()}
  if(u>0){g.save();fade(u);const d=s.t-s.at('Under one plain');camera(lerp(960,1010,h),lerp(560,600,h),1.02+.03*d*(1-h));sao(NEN.bangdem,{yc:300,mat:[1500,130,46],seed:34,xaH:.7,da:0});box(-W,470,W*3,2000,'#7a5a5e');box(-W,470,W*3,30,'#a8d8e8');for(let i=0;i<16;i++)daCuoi(40+i*124,545+20*rand(i),16+12*rand(i),'#94707a',i);
    // lớp băng bẩn sáng lên theo sóng radar
    path('M-900 610Q300 570 960 600T2800 590V910Q1900 950 960 916T-900 930Z',mix('#5a4a5a','#8fd4ea',b));if(b>0){g.save();fade(b);path('M-900 610Q300 570 960 600T2800 590V650Q1700 660 960 662T-900 670Z','#d4f6ff');for(let i=0;i<44;i++){const x=rand(i)*2000-40,y=640+rand(i*3)*250;i%3?daCuoi(x,y,9+16*rand(i*7),'#8a6a70',i):oval(x,y,60+70*rand(i),9,'#ffffff88')}g.restore()}box(-W,930,W*3,900,'#5a4048');for(let i=0;i<14;i++)daCuoi(i*150,1010+30*rand(i),26,'#6a4c56',i);
    const sc=(d*.55)%1.4;if(h<=0&&d>0){const x=-200+sc*1700;poly([[x+120,120],[x-120,930],[x+360,930]],vgrad(120,930,'#8ff4ffcc','#8ff4ff22'));veTinh(x+120,120,.62,.1)}
    if(h<1){ban(420,480,.72,{look:[.3,.9]});moi(640,480,.72,{dir:-1,look:[.4,.6],smile:1,rh:[112,-210]})}if(t>0){line(1250,604,1250,922,'#fff',9);line(1220,604,1280,604,'#fff',9);line(1220,922,1280,922,'#fff',9);tag(1450,760,'80 m+',{p:t*(1-h*2),size:86,b:'#1f6a9a'})}
    if(h>0){// nước trong lớp băng trào lên thành cái hồ
      const y=lerp(1120,560,outCubic(h));g.save();water(y,vgrad(y,1080,'#4fc0ea','#1f6aa8'),{amp:14,line:'#e8fbff'});g.restore();at(1290,y+6+9*sin(s.t*1.7),.05*sin(s.t*1.4));path('M-170-30H170L120 44H-120Z','#a8583a');path('M-170-30H170L160-10H-160Z','#e08a5a');line(-10,-30,-10,-270,'#8a5a34',12);path('M4-262Q150-160 150-62H4Z','#fff6e6');path('M-24-250Q-110-150-110-62H-24Z','#ffd9a8');done();ban(1225,y+2+9*sin(s.t*1.7),.62,{look:[-.5,-.2],chan:0,bong:0});for(let i=0;i<7;i++)oval(200+i*270,y+90+40*(i%3),90,8,'#ffffff66');const k=clamp(h*2-1);tag(560,y+230,'LAKE SUPERIOR',{p:k,size:82,b:'#123f70'})}done();g.restore()}vignette(.24)},
'thien-thach'(s){const h=s.on('hit the ground',.3,.1),b=s.on('threw out',.6,.35,inOut),t0=s.at('hit the ground'),d=s.t-t0;
  if(b<1){const sh=d>0?shake(26*exp(-d*3)):[0,0];camera(960+sh[0],lerp(560,500,s.p)+sh[1],1.02);sao(NEN.bangdem,{yc:760,mat:null,seed:61,da:0});g.save();stars({n:80,a:.8,seed:4});g.restore();for(let i=0;i<9;i++)tangBang(100+i*230,1010+30*rand(i),30+20*rand(i),{seed:i,c:'#8ac4dc'});
    const ix=1240,iy=850;if(d<0){const k=clamp(1+d/t0),q=k*k,x=lerp(120,ix,q),y=lerp(-60,iy,q);g.save();line(x-520*(.3+k),y-430*(.3+k),x,y,lgrad(x-520,y-430,x,y,alpha('#ffb25e',0),'#ffb25e'),70*(.4+k));line(x-300*(.3+k),y-248*(.3+k),x,y,lgrad(x-300,y-248,x,y,alpha('#fff',0),'#fff'),30*(.4+k));rock(x,y,36+26*k,{c:'#7a5a6a',seed:4,rot:s.t*4});glow(x,y,220,'#ffd98a',.8);g.restore();ban(360,1010,1.1,{look:[lerp(-.6,.8,q),lerp(-1,-.2,q)],mood:.9})}
    else{path(`M${ix-330} ${iy+10}Q${ix} ${iy+150} ${ix+330} ${iy+10}Q${ix} ${iy-40} ${ix-330} ${iy+10}Z`,'#1f4a70');oval(ix,iy+20,250*min(1,d*4),44,'#0f2c52');smoke(ix,iy,{n:14,h:620,w:110,c:'#a8c8d8',sp:.5,lean:80});burst(ix,iy-10,d,{n:46,r:900,c:['#fff','#d4f6ff','#ffb25e'],size:26,dur:1.4,grav:300});shock(ix,iy,d,{r:1300,c:'#ffffff',w:70});ban(360,1010,1.1,{look:[.8,-.3],mood:1,ng:-.12,rh:[96,-236],lh:[-96,-150]});if(d<.12){g.save();fade(1-d/.12);bgv('#ffffff');g.restore()}}
    tag(1580,180,'DEC 2021',{p:clamp((s.t-.4)*2.5)*clamp(1-b*12),size:70,b:'#1f6a9a'});done()}
  if(b>0){g.save();fade(b);const q=max(0,s.t-s.at('threw out')+.1);camera(960,560,1.04+.02*q);sao(NEN.bang,{yc:640,mat:[420,190,60],seed:62,da:0});for(let i=0;i<26;i++){const f=clamp(q*1.1-rand(i)*.8);if(f<=0)continue;const x=lerp(960,-60+rand(i*3)*2040,f),yy=lerp(660,800+rand(i*5)*220,f)-420*sin(f*PI)*(.4+rand(i)),r=(18+46*rand(i*7))*(.3+.7*f);tangBang(x,yy,r,{seed:i,rot:f<1?f*7:rand(i)*2})}
    // khối băng to bằng người dừng ngay sát máy
    const f=clamp(q/.75),bx=lerp(960,1310,f),by=lerp(600,800,f)-330*sin(f*PI);tangBang(bx,by-(f>=1?16*abs(sin((q-.75)*7))*exp(-(q-.75)*3):0),lerp(50,330,f),{seed:3,rot:lerp(-3,.06,f)});if(f>=1)puff(1310,1010,q-.75,{n:12,r:380,c:'#ffffff'});ban(620,1060,1.55,{look:[.9,-.1],mood:q<1.2?1:.2,rw:f>=1&&q>1.3?[1010,770]:null,ng:q<1?-.12:.05});done();g.restore()}vignette(.22)},
'nha-bang'(s){const a=s.on('Ice stops radiation',.8,.2,inOut),l=s.on('lets daylight in',.8,.2),e=s.on('So far',1.1,.2,inOut);
  const to=(k)=>{box(-1200,-820,2400,1640,'#1f5f9a');for(let i=0;i<31;i++)line(-1200+i*80,-820,-1200+i*80,820,'#ffffff1c',3);for(let i=0;i<21;i++)line(-1200,-820+i*80,1200,-820+i*80,'#ffffff1c',3)};
  if(a<1){const q=clamp((s.t+.1)/(s.at('Ice stops radiation')-.5));camera(960,560,1.06);at(960,560);to();done();nhaBang(900,900,620,{net:max(.02,q*.92)});line(120,900,120+1660*min(1,q*2),900,'#ffffff',9);const an=PI+PI*clamp(q*1.02),px=900+cos(an)*620,py=900+sin(an)*570;for(let i=0;i<5;i++){const x=1580+i*0,y=260+i*46;if(q*6>i)line(1560,y,1560+[190,150,210,120,170][i]*clamp(q*6-i),y,'#ffffffaa',9)}
    at(px,py);line(4,-4,110,-150,'#e8c79a',26);line(4,-4,110,-150,SH.vang,16);poly([[0,0],[4,-26],[24,-12]],'#3a2140');done();line(px+130,py-110,px+620,py+320,'#d9e6f4',150);line(px+124,py-124,px+614,py+306,'#ffffff',120);blob(px+104,py-108,84,SH.kemD,{t:0,amp:.03});for(let i=0;i<4;i++)line(px+110+i*10,py-150+i*30,px+44+i*12,py-128+i*28,SH.kem,38);done()}
  if(a>0){g.save();fade(a);if(e>0){// kéo lùi: tất cả nằm trên giấy, anh ta cuộn giấy lại
      const d=max(0,s.hit('So far'));bg('#d9eef4','#a8d4e4','#7fb4d0');for(let i=0;i<7;i++)nuiBan(-60+i*330,840,340,140+80*rand(i),'#8fbcd4',i);box(-100,830,2200,400,'#cfe8f0');moi(960,850,2.15,{look:[.1,.1],smile:1,brow:1.3,mood:.3,lh:[-120,-120],rh:[120,-120]});at(960,690,-.02+.01*sin(s.t*2),.52,.52);box(-1230,-850,2460,1700,'#0f2c5244',20);to();nhaBang(0,480,820,{trong(){}});g.save();fade(.55);box(-1200,-820,2400,1640,'#1f5f9a');g.restore();nhaBang(0,480,820,{net:.96});box(-1260,-880,2520,70,'#fff');box(-1260,810,2520,70,'#d4e6f0');done();for(const q of[-1,1]){blob(960+q*655,620,58,q<0?SH.kemD:SH.kem,{t:0,amp:.03})}}
    if(e<1){g.save();if(e>0){fade(1-e)}camera(lerp(800+smooth((s.t-3.6)/5)*300,900,e),lerp(560,700,e),lerp(1.12,.62,e));// trong nhà băng nhìn ra
      bg('#8fd8f0');for(let j=0;j<9;j++)for(let i=0;i<15;i++){const on=.5+.5*sin(s.t*.9+i*.6+j);box(-240+(i+(j%2)*.5)*172,-160+j*112,164,104,mix(mix('#6cc4e4','#d9f8ff',rand(i*3+j*7)),'#fff6d0',l*(.35+.35*on)),12)}
      glow(1300,240,lerp(300,900,l),'#fff6d0',.35+.5*l);if(l>0){g.save();fade(l);lightShafts({n:7,c:'#fff6d0',a:.34,y:120,h:1000,lean:-220});g.restore()}
      for(let i=0;i<12;i++){const x=90+i*165,k=frac(rand(i)+s.t*.7),y=-160+k*430,dt=100+120*rand(i*3);if(y<dt)line(x+30,y-140,x,y,'#a86ae0',9),dot(x,y,11,'#fff');else{const u=(y-dt)/170;if(u<1){g.save();fade(1-u);ring(x,dt,10+46*u,'#a86ae0',8);g.restore()}}}
      box(-240,860,2500,500,'#e8d4b0');box(-240,856,2500,18,'#fff6e6');box(250,760,420,110,SH.mintD,28);box(250,740,420,80,SH.mint,28);box(236,660,90,200,SH.mint,28);line(1560,860,1560,700,'#8a5a34',14);leafy(1560,720,.62,0);ban(960,1130,1.8,{look:[.5,-.8],mood:l>0?0:.4,rh:[132,-176+6*sin(s.t*2)]});done();g.restore()}g.restore()}vignette(.2)},
'hop-moxie'(s){const b=s.on('A box on',.9,.3,inOut),i2=s.on('took in',.8,.35,inOut),o=s.on('pulled out',.6,.3);
  if(i2<1){camera(lerp(960,760,b),lerp(560,640,b),lerp(1.02,2.3,b));sao(NEN.bang,{yc:640,mat:[1500,170,60],seed:71,dx:s.t*60*(1-b)});xeCuriosity(960,970,1.45,{q:s.t*1.4*(1-b),rad:-1,look:[-.5,.3],nhun:3*sin(s.t*7)*(1-b)});const x=790,y=612;glow(x,y,170,'#ffe04a',.5+.3*sin(s.t*4));box(x-62,y-50,124,100,'#b5802f',12);box(x-62,y-54,124,84,'#ffd34d',12);box(x-62,y-54,124,20,'#fff0a8',10);for(let i=0;i<3;i++)box(x-40+i*30,y-14,16,36,'#b5802f',5);for(let i=0;i<9;i++){const k=frac(s.t*.6+i/9);g.save();fade(sin(k*PI));const a=(rand(i)-.5)*2;curve(x+a*300*(1-k),y-70-420*(1-k),x+a*160*(1-k),y-60-300*(1-k),x+a*90*(1-k),y-60-190*(1-k),'#ffffff',6);g.restore()}daTien(NEN.bang,{});done()}
  if(i2>0){g.save();g.beginPath();g.arc(960,540,i2*1200,0,TAU);g.clip();camera(960,540,1.02);bg('#5a3a10','#a8741f','#e0a83a');for(let i=0;i<9;i++)box(-100,60+i*130,2200,16,'#00000018');for(let i=0;i<12;i++)dot(60+i*165,46,14,'#ffe9a0'),dot(60+i*165,1034,14,'#7a5012');
    path('M-100 300H620Q700 300 700 380V430H1220V380Q1220 300 1300 300H2100V560H1300V640H2100V900H1300Q1220 900 1220 820V720H700V820Q700 900 620 900H-100Z','#3a2408');path('M-100 330H610Q670 330 670 390V460H1250V390Q1250 330 1310 330H2100V530H1270V670H2100V870H1310Q1250 870 1250 810V690H670V810Q670 870 610 870H-100Z','#6a4414');
    glow(960,575,330,'#ff7a2a',.75+.2*sin(s.t*9));for(let i=0;i<7;i++){const x=740+i*74;line(x,470,x,680,'#ff9a3d',22);line(x,470,x,680,'#ffe07a',9)}
    const d=max(0,s.t-s.at('took in')+.6);for(let i=0;i<9;i++){const k=frac(d*.3+i/9),L=i%2,y0=L?430:770;if(k<.46){const q=k/.46;co2(lerp(-240,760,q),lerp(y0,575,smooth(q*1.5-.6)),50,.25*sin(s.t*2+i))}else{const q=(k-.46)/.54;g.save();const X=lerp(1130,2160,q);line(X-34,lerp(575,770,smooth(q*3)),X+34,lerp(575,770,smooth(q*3)),'#e8f8ff',20);oxy(X-44,lerp(575,770,smooth(q*3)),50);oxy(X+44,lerp(575,770,smooth(q*3)),50);g.restore();if(L){const Y=lerp(575,430,smooth(q*3));line(X-30,Y,X+30,Y,'#e8f8ff',18);than(X-36,Y,44);oxy(X+36,Y,40,1,-.4)}}}
    if(o>0){tag(1610,1000,'O₂',{p:o,size:92,b:'#1f6a9a'});tag(300,1000,'CO₂',{p:o,size:80,b:'#5d4a72'})}done();g.restore()}vignette(.24)},
'bon-gio-tho'(s){const m=s.on('about four hours',.6,.2),t=s.on('Tiny',.8,.2,inOut),f=s.on('And the first',.9,.2,inOut);
  if(t<1){camera(960,540,1.02+.02*s.t);bg('#12406e','#2a86b4','#a8e4f0');for(let i=0;i<8;i++)tangBang(60+i*270,1030,110+50*rand(i),{seed:i,c:'#7fc8e4'});
    const n=clamp((s.t+.1)/2.2)*16;for(let i=0;i<16;i++){const x=150+(i%8)*118,y=190+floor(i/8)*130,on=clamp(n-i);dot(x,y+6,44,'#0f3a5c');dot(x,y,44,mix('#2a5a80','#ffd34d',on));if(on>.5){glow(x,y,90,'#ffe07a',.5);dot(x-12,y-14,12,'#fff')}}
    // bóng khí phồng theo từng lần chạy, một người hít thở
    const r=60+150*smooth(n/16),br=.5+.5*sin(s.t*2.2),X=640,Y=760;line(X+r*.6,Y+40,1290,770,'#e8f8ff',18);blob(X,Y,r*(1-.04*br),'#4fc8f0',{amp:.03});blob(X-r*.2,Y-r*.24,r*.55,'#a8ecff',{amp:.04});eyes(X,Y-8,r*.12,{gap:3,look:[.7,-.1],bc:'#0f3a5c'});mouth(X,Y+r*.3,r*.4,{smile:.8,c:'#0f3a5c'});
    ban(1480,1230,2.2,{dir:-1,look:[.5,.3],shut:.6*br,rw:[1330,800],ng:.02*br});if(m>0){at(1700,240,0,outBack(m));dot(6,10,128,'#0f3a5c55');dot(0,0,128,SH.kem);ring(0,0,120,'#1f6a9a',16);for(let i=0;i<12;i++){at(0,0,i*TAU/12);box(-4,-98,8,18,'#0f3a5c');done()}const a=clamp((s.hit('about four hours')+.1)/1.3)*TAU/3;g.beginPath();g.moveTo(0,0);g.arc(0,0,92,-PI/2,-PI/2+a);g.closePath();fill('#4fc8f0aa');line(0,0,sin(a)*66,-cos(a)*66,'#0f3a5c',13);line(0,0,sin(a*12)*92,-cos(a*12)*92,SH.red,7);dot(0,0,11,'#0f3a5c');done()}done()}
  if(t>0){g.save();fade(t);const k=lerp(1.7,1,smooth((s.t-s.at('Tiny'))/1.4));camera(lerp(960,1060,f),lerp(720,640,f),k*lerp(1,1.3,f));sao(NEN.bang,{yc:720,mat:[330,220,56],seed:78,xaH:1.1});g.save();fade(f);earth(1390,380,52);glow(1390,380,150,'#8fdcff',.6);g.restore();const X=960,Y=880-26*f+8*sin(s.t*2);softShadow(X,905,34,8,.4);dot(X,Y,30,'#4fc8f0');dot(X-8,Y-9,13,'#c8f4ff');eyes(X,Y-2,5,{gap:2.6,look:[.3,-.4]});if(f>0){const e=outBack(f);at(X+90,905,0,e);line(0,0,0,-230,'#8a7a9a',11);path(`M4-228Q60 ${-250+10*sin(s.t*4)} 150 ${-226+12*sin(s.t*4+1)}V${-140+12*sin(s.t*4+1)}Q60 ${-160+10*sin(s.t*4)} 4-138Z`,'#1f6a9a');text(76,-186,'1',74,{w:900,c:'#ffffff',qa:f>.7});done();for(let i=0;i<8;i++)spark(X+cos(i*TAU/8+s.t*.5)*120,Y+sin(i*TAU/8+s.t*.5)*90,14*f,'#fff')}done();g.restore()}vignette(.2)},
'bang-bien-mat'(s){const u=s.on('they vanished',.4,.3),t0=s.at('uncovered'),t1=s.at('four days'),q=clamp((s.t-s.at('they vanished')+.4)/(t1-s.at('they vanished')+.7)),day=q*4;camera(lerp(960,1010,s.p),lerp(540,570,s.p),1.03+.28*smooth((s.t-t0+.6)/2.2));
  // rãnh đào nhìn thẳng từ trên, bóng nắng quét qua bốn ngày
  const sang=.5+.5*cos(day*TAU);bg('#a86a58');for(let i=0;i<14;i++)curve(-100,i*88,700+300*rand(i),i*88-20+70*rand(i+4),2050,i*88+20,i%2?'#9a5e50':'#b87864',14);for(let i=0;i<26;i++)daCuoi(rand(i)*1920,rand(i*3)*1080,12+18*rand(i*5),'#8a5046',i);
  blob(960,580,470,'#8a5046',{t:0,seed:4,sy:.72,amp:.05});blob(960,590,430,'#6a3a3a',{t:0,seed:4,sy:.7,amp:.05});blob(950,606,392,'#7a4644',{t:0,seed:4,sy:.66,amp:.05});for(let i=0;i<5;i++)line(700+i*110,400,680+i*110,800,'#5c3032',13);path('M640 560Q900 500 1300 600L1260 700Q900 640 650 680Z','#d4f0fa');path('M640 560Q900 500 1300 600L1290 626Q900 540 640 592Z','#ffffff');const dp=1-clamp((s.t+.2)/(t0+.2));for(let i=0;i<34;i++){const x=640+i*20,k=clamp(dp*1.5-rand(i)*.5);if(k>0)daCuoi(x,640+50*rand(i*3)+10,56*sqrt(k),i%2?'#8a5046':'#9a5e50',i)}
  const P=[[820,770,46],[930,740,34],[1050,790,52],[1160,750,30],[1000,850,26]];P.forEach(([x,y,r],i)=>{const k=clamp(1-(q*1.25-.1*i));const e=outBack(clamp((s.t-t0+.5-i*.12)*3));if(k>0)tangBang(x,y,r*1.25*sqrt(k)*e,{seed:i+2,c:'#bfeeff'});if(q>0&&k<1&&k>0)for(let j=0;j<3;j++){const f=frac(s.t*.9+j/3+i*.2);g.save();fade(.7*(1-f));blob(x+30*sin(f*5+i),y-40-150*f,16+34*f,'#ffffff',{seed:j});g.restore()}});
  // cánh tay máy vừa gạt đất
  const w=outCubic((s.t-.1)/1.4),dg=1-smooth((s.t-t0)/.6),ax=lerp(1360,1030+300*sin(s.t*2.6),dg),ay=lerp(360,590+50*cos(s.t*5.2),dg);line(2100,40,ax+70,ay-60,'#8a7a9a',56);line(2100,32,ax+70,ay-68,'#e0d8ea',32);dot(ax+70,ay-62,40,'#6a5878');at(ax,ay,.6);path('M-90-60H80V60H-90L-130 0Z','#8a7a9a');path('M-90-60H80V10H-120L-130 0Z','#cfc3dc');for(let i=0;i<4;i++)poly([[-92,-52+i*30],[-134,-40+i*30],[-92,-26+i*30]],'#6a5878');done();
  if(q>0&&q<1)dim(.42*(1-sang),'#0b1f4a');if(q>=1){ban(420,1190,1.7,{look:[.8,-.5],mood:1,rw:[760,860]})}done();
  if(u>0){for(let i=0;i<4;i++){const on=clamp(day-i);dot(1500+i*96,960,36,'#0f3a5c');dot(1500+i*96,960,30,mix('#3a6a8c','#ffd34d',on));if(on>=1)path(`M${1486+i*96} 960l10 12l20-24`,'#7a4a12',8)}}vignette(.26)},
'tu-lanh'(s){const w=s.on('the walls must',.7,.2),f=s.on('You are not renting',.9,.1,inOut),d=max(0,s.hit('You are renting a fridge')+.2);
  if(f<1){camera(960,lerp(560,540,s.p),1.04+.02*s.t);bg('#5fb4da','#a8e0f2');for(let j=0;j<9;j++)for(let i=0;i<13;i++)box(-120+(i+(j%2)*.5)*178,-60+j*132,170,124,mix('#8fd4ec','#d9f6ff',rand(i*3+j*7)),12);
    // phòng ấm trong vỏ băng
    box(420,250,1080,620,'#0f3a5c33',70);box(440,266,1040,590,'#ff9a5a',56);box(440,266,1040,590,vgrad(266,856,'#ffb870','#ffd9a0'),56);glow(960,440,520,'#fff0c0',.7);box(440,790,1040,66,'#a85a3a',20);box(560,690,460,110,'#8a4a34',20);box(570,640,440,90,SH.kem,30);box(560,610,120,80,'#fff',26);dot(700,630,62,SH.kem);path('M668 618Q700 596 740 618L734 650Q700 662 672 648Z','#2a1458');curve(684,634,692,642,702,634,'#fff1d6',5);curve(712,634,720,642,730,634,'#fff1d6',5);path(`M740 700Q760 ${640+6*sin(s.t*2)} 880 660T1016 700V760H740Z`,SH.red);line(1300,856,1300,560,'#5c3526',12);path('M1240 560H1360L1330 480H1270Z',SH.vang);
    box(1090,640,120,160,'#7a4a34',12);for(let i=0;i<3;i++)curve(1112+i*38,660,1100+i*38,720,1112+i*38,780,'#ff6a3a',11);for(let i=0;i<4;i++){const k=frac(s.t*.5+i/4);g.save();fade(.7*sin(k*PI));curve(1110+i*28,630-90*k,1126+i*28,600-90*k,1110+i*28,570-90*k,'#ff8a5a',8);g.restore()}
    // mép băng rịn nước, rồi đóng băng lại
    for(let i=0;i<9;i++){const x=490+i*118,k=frac(rand(i)+s.t*.5)*(1-w);path(`M${x-16} 256H${x+16}Q${x+10} ${300+20*k} ${x} ${312+30*k}Q${x-10} ${300+20*k} ${x-16} 256Z`,'#d9f8ff');if(w<.5)oval(x,320+520*k,8,14,'#8fdcff')}
    const nk=(x,c,q,cc)=>{box(x-34,300,68,420,'#0f3a5c',34);box(x-26,308,52,404,SH.kem,26);dot(x,680,36,c);box(x-12,690-330*q,24,330*q,c,12);cc&&cc()};nk(260,'#ff5a3a',.8);nk(1660,'#3a8ae0',lerp(.5,.14,w));if(w>0){g.save();fade(w);for(let i=0;i<12;i++)spark(80+rand(i)*1760,rand(i*3)*230,16+12*rand(i),'#fff',s.t+i);g.restore()}done()}
  if(f>0){g.save();fade(f);// lùi ra: phòng ngủ là một ngăn tủ lạnh
    camera(960,lerp(520,540,smooth(d)),lerp(1.5,1,smooth((s.t-s.at('You are not renting'))/1.5)));bg('#0e2a4a','#174470','#1f5a86');for(let i=0;i<12;i++)box(i*170-20,-80,8,1300,'#ffffff0c');box(-100,950,2200,300,'#0b2240');softShadow(900,960,760,50,.5);
    box(420,40,860,920,'#9ab8cc',50);box(420,40,820,920,'#e8f6fb',50);box(480,100,700,790,'#7fc8e4',24);box(480,100,700,790,vgrad(100,890,'#d9f8ff','#a8e4f6'),24);glow(830,170,520,'#ffffff',.8);for(const y of[380,660])box(480,y,700,16,'#5f9ab8');
    for(let i=0;i<8;i++)path(`M${490+i*88} 100h60l-22 ${50+30*rand(i)}Z`,'#ffffff');box(530,250,90,130,'#ffffff',12);box(530,290,90,40,'#4f8ae0');tangBang(720,330,56,{seed:4});box(810,270,150,110,SH.red,14);box(810,270,150,26,'#8f2f2a',10);tree(1070,384,.42,{});
    box(520,560,360,100,SH.kem,22);box(520,540,90,60,'#fff',18);ban(960,662,.68,{look:d>.1?[.8,-.2]:[-.3,-.5],mood:.7,rh:[100,-170],shut:d>.1?0:undefined});for(let i=0;i<3;i++){box(560+i*190,720,130,170,['#ff9a5a','#7fd08a','#ffd34d'][i],20);box(560+i*190,720,130,34,'#ffffff66',16)}
    // cửa tủ mở, anh môi giới ló vào
    path('M1240 40L1620-30V1050L1240 960Z','#c4dce8');path('M1276 90L1580 40V970L1276 900Z','#a8c8d8');for(const y of[330,640])path(`M1276 ${y}L1580 ${y+14}V${y+60}L1276 ${y+36}Z`,'#e8f6fb');box(1330,232,54,104,SH.mint,12);box(1420,226,60,118,'#ff9a5a',12);if(d>0)moi(lerp(2100,1760,outBack(clamp(d/.6))),1200,2.2,{dir:-1,look:[.9,-.1],smile:1,nho:clamp(d-.8),brow:1.3});for(let i=0;i<9;i++){const k=frac(s.t*.22+i/9);g.save();fade(.4*sin(k*PI));blob(560+rand(i)*640,880+140*k,70+60*k,'#ffffff',{seed:i,sy:.4});g.restore()}done();g.restore()}vignette(.26)},
'dua-hop-dong'(s){const n=s.at('it has a shield'),b=s.on('It is the best',.6,.2),c=s.on('You ask for',.9,.2,inOut),m=s.on('Then you read',.8,.2,inOut);
  if(c<1){camera(960,560,1.03+.03*s.p);sao(NEN.bang,{yc:760,mat:null,seed:91});glow(960,880,760,'#fff6d0',.5);nhaBang(960,960,430,{trong(R){box(-R*.5,-R*.16,R*1,R*.16,'#d9a870');at(0,-R*.02,0,R/520);ban(-90,0,.8,{look:[.4,-.7],bong:0});moi(110,0,.8,{dir:-1,look:[.5,-.3],smile:1,bong:0,open:talk(s.t,.5)});done()}});
    const I=[['a shield',()=>{path('M0-74L62-50V6Q60 58 0 84Q-60 58-62 6V-50Z','#6fa8ff');path('M0-74V84Q-60 58-62 6V-50Z','#a8ccff')}],['water',()=>{path('M0-80Q64 0 54 34Q40 82 0 82Q-40 82-54 34Q-64 0 0-80Z','#3aa8e8');dot(-18,34,13,'#d4f4ff')}],['air',()=>{oxy(-26,0,44);oxy(34,8,40)}],['and light',()=>{sun(0,0,46,{halo:1.8})}]];I.forEach(([w,f],i)=>{const k=outBack(clamp((s.t-s.at(w)+.15)/.4));if(k<=0)return;const x=330+i*420,y=310+(i%3?-70:20)+8*sin(s.t*2+i);at(x,y,0,k);dot(5,9,118,'#1f5f9644');dot(0,0,118,'#ffffff');ring(0,0,106,'#a8dcf0',8);f();dot(82,78,34,'#2fae76');path('M66 78l12 13l22-26','#fff',10);done()});done()}
  if(c>0&&m<1){g.save();fade(c);const d=max(0,s.t-s.at('You ask for')+.2),L=outCubic(d/1.7);camera(960,lerp(420,640,L),lerp(1.25,.96,L));bg('#bfe4f0','#8fc8de','#5f9cc0');for(let i=0;i<9;i++)tangBang(i*250,1130,130,{seed:i,c:'#a8dcee'});
    moi(520,960,1.7,{look:[.7,-.1],smile:1,rw:[800,270],lh:[-100,-70],nho:clamp(L*3-2)});ban(1430,960,1.7,{dir:-1,look:[.7,lerp(-.3,.95,L)],mood:.8,lh:[-90,-70],rw:[1190,440]});
    path(`M790 200H1150V${lerp(300,1010,L)}Q1150 ${lerp(320,1050,L)} ${lerp(1110,1500,L*L)} ${lerp(330,1060,L)}L${lerp(1110,1980,L*L)} ${lerp(330,1100,L)}V${lerp(330,1290,L)}H790Z`,'#fffaf0');box(790,200,360,70,SH.mint);for(let i=0;i<22*L;i++)box(826,300+i*34,[270,220,290,240,180][i%5],i<3?14:7,'#d9c3a0',4);blob(970,190,50,SH.kem,{t:0});box(770,170,400,34,'#8a5a34',14);done();g.restore()}
  if(m>0){g.save();fade(m);const q=clamp((s.t-s.at('Then you read'))/1.6),lx=lerp(700,1130,smooth(q)),ly=lerp(500,600,smooth(q));camera(960,540,1.04);bg('#fffaf0');for(let i=0;i<20;i++)for(let j=0;j<4;j++)box(80+j*460,40+i*54,[380,300,410,340][(i+j)%4],7,'#d9c3a0',4);
    const V=()=>{at(lx,ly,0,3.4);g.translate(-lx,-ly);for(let i=0;i<20;i++)for(let j=0;j<4;j++){const x=80+j*460,y=40+i*54;box(x,y-6,[380,300,410,340][(i+j)%4],13,'#c9a878',4);dot(x-14,y,6,SH.red)}done()};line(lx+230,ly+230,lx+560,ly+600,'#3a2140',84);line(lx+230,ly+230,lx+560,ly+600,SH.red,58);dot(lx+10,ly+14,322,'#5a163033');dot(lx,ly,320,'#8a7a9a');g.save();g.beginPath();g.arc(lx,ly,290,0,TAU);g.clip();box(lx-300,ly-300,600,600,'#ffffff');V();const e=clamp(q*2-1);if(e>0){g.save();fade(e);box(lx-300,ly-300,600,600,'#fff6e6');for(let i=0;i<4;i++){const y=ly-190+i*125;dot(lx-190,y,34,SH.red);text(lx-190,y,String(i+1),46,{w:900,c:'#fff',...(m>0||e<1?{qa:false}:{})});box(lx-130,y-22,[300,250,320,270][i],18,'#5a4632',8);box(lx-130,y+10,[230,290,200,300][i],18,'#b59a7a',8)}g.restore()}g.restore();ring(lx,ly,290,'#cfc3dc',20);ring(lx,ly,262,'#ffffff88',14,PI*1.05,PI*1.4);line(lx+460,ly+500,lx+900,ly+1000,SH.kemD,170);blob(lx+440,ly+470,110,SH.red,{t:0});done();g.restore()}vignette(.2)}
});

// ==== src/80-hop-dong.js
// ===== F. Dòng chữ nhỏ trong hợp đồng =====
KZ.enter({'trong-luc':{type:'zoom',x:900,y:520,len:.6},'khoang-trong':{type:'push',dir:'left',len:.5},'ba-ngay':{type:'wipe',dir:'right',len:.55},'sinh-con':{type:'fade',len:.8,c:'#f4f0ff'},'thuc-an':{type:'wipe',dir:'right',len:.5},'goi-ve-nha':{type:'wipe',dir:'up',len:.55},'tho-sua':{type:'push',dir:'up',len:.45},'houston':{type:'wipe',dir:'left',len:.55},'khong-cua-so':{type:'cut'},'dem-may':{type:'push',dir:'up',len:.5},'hoi-chia-nam':{type:'iris',x:880,y:540,len:.7}});
function gheSofa(x,y,s,r=0,c='#e8705f'){at(x,y,r,s);const d=dark(c,.25);box(-250,-190,500,150,d,34);box(-240,-196,480,120,c,34);box(-270,-130,80,130,d,28);box(190,-130,80,130,d,28);box(-270,-136,70,120,c,26);box(196,-136,70,120,c,26);box(-196,-86,390,70,lite(c,.14),20);line(0,-84,0,-20,d,6);for(const q of[-220,220])box(q-12,-6,24,34,'#5c3526',5);done()}
// xương đùi: d = độ đặc 0..1
function xuong(x,y,s,r,d){at(x,y,r,s);const v='M-34-250C-70-330-10-360 4-318C22-360 82-326 44-250C30-160 28 160 44 250C82 326 22 360 4 318C-10 360-70 330-34 250C-22 160-20-160-34-250Z';path(v,'#cfd8f4');clip(()=>{g.moveTo(-34,-250);g.bezierCurveTo(-70,-330,-10,-360,4,-318);g.bezierCurveTo(22,-360,82,-326,44,-250);g.bezierCurveTo(30,-160,28,160,44,250);g.bezierCurveTo(82,326,22,360,4,318);g.bezierCurveTo(-10,360,-70,330,-34,250);g.bezierCurveTo(-22,160,-20,-160,-34,-250)},()=>{box(14,-400,80,800,'#a8b4dc');for(let i=0;i<46;i++){const k=clamp((1-d)*3.4-rand(i)*2);dot(-30+rand(i*3)*70,-310+rand(i*5)*620,17*k,'#2a3570')}});path(v,'#ffffff',7);done()}
// bóng người đi ngược sáng: chỉ có dáng, không mặt
function nguoiBong(x,y,s,c,o={}){const {i=0,di=0,vay=0,t=T}=o,w=(t+i*.37)*.8*TAU,b=di?abs(sin(w))*7:0;softShadow(x,y+3,70*s,13*s,.4);at(x,y-b,0,s);const [vai,cao,toc]=[[40,0,1],[46,10,0],[38,-8,2],[44,4,3]][i%4];
  for(const d of[-1,1]){const q=w+(d>0?PI:0),fx=d*18+(di?10*cos(q):0),fy=di?-max(0,sin(q))*20:0;line(d*16,-104,fx,fy-10,c,28);oval(fx+d*4,fy-6,20,10,c)}
  path(`M${-vai} -${186+cao}Q0 -${206+cao} ${vai} -${186+cao}L38 -92Q0 -80 -38 -92Z`,c);line(0,-190-cao,0,-222-cao,c,22);oval(0,-240-cao,31,37,c);
  if(toc===1)dot(-6,-280-cao,17,c);if(toc===2){oval(0,-250-cao,38,38,c);path(`M-38 -${250+cao}Q-46 -${200+cao} -30 -${190+cao}H30Q46 -${200+cao} 38 -${250+cao}Z`,c)}if(toc===3)oval(2,-262-cao,34,24,c);
  const m=di?14*sin(w):0,S=-180-cao;line(-vai+4,S,-vai-16-m*.5,S+50,c,20);line(-vai-16-m*.5,S+50,-vai-12-m,S+98,c,18);
  const ux=lerp(vai+18,vai+34,vay),uy=lerp(S+50,S+8,vay),hx=lerp(vai+12,vai+44+14*sin(t*6+i),vay),hy=lerp(S+98,S-58,vay);line(vai-4,S,ux,uy,c,20);line(ux,uy,hx,hy,c,18);dot(hx,hy,11,c);done()}
KZ.film({
'trong-luc'(s){const n=s.on('thirty eight',.9,.2),m=s.on('Moving day',.7,.3,inOut),d=max(0,s.t-s.at('Moving day')+.3);
  if(m<1){camera(960,lerp(560,520,s.p),1.03+.04*s.t/3);bg('#d9eef4','#f4e6d0','#e8b48a');for(let i=0;i<7;i++)nuiBan(-60+i*330,770,340,140+80*rand(i),'#e0b090',i);box(-100,760,2200,500,'#c9835f');
    // cái cân khổng lồ, kim tụt còn 38
    box(520,860,880,110,'#5a1630',40);box(520,846,880,96,SH.mintD,40);box(520,846,880,40,SH.mint,30);const nh=n*abs(sin((s.t-s.at('thirty eight'))*2.3));ban(960,852-70*nh,1.35,{look:n>.3?[.2,.6]:[.9,-.4],mood:-.2,ng:.05*sin(s.t*2.3),lh:[-120,-130-50*nh-20*sin(s.t*3)*(1-n)],rh:[120,-130-50*nh+20*sin(s.t*3)*(1-n)]});
    at(1500,400);dot(8,14,250,'#5a163033');dot(0,0,250,SH.kem);ring(0,0,232,SH.mintD,24);for(let i=0;i<=20;i++){const a=-2.3+i*4.6/20;at(0,0,a);box(-5,-196,10,i%5?22:42,'#5a1630',3);done()}const v=lerp(100,38,n),a=-2.3+4.6*v/100;at(0,0,a+.03*sin(s.t*9)*(1-n));path('M-13 20L0-176L13 20Z',SH.red);done();dot(0,0,26,'#5a1630');box(-150,262,300,124,'#5a1630',26);box(-150,256,300,118,SH.kem,26);text(0,318,round(v)+'%',92,{w:900,c:'#5a1630',...(m>0?{qa:false}:{})});done();tauLa(260,900);done()}
  if(m>0){g.save();g.translate(0,(1-m)*1100);khungHinh();camera(960,540,1.02,.012*sin(d*3));// máy sát đất ngước lên
    sao(NEN.ngay,{yc:900,mat:[1580,220,70],seed:88,xaH:1.3});const h=abs(sin(d*1.9)),y=1010-80*h;
    const gx=760,gy=y-494;gheSofa(gx,gy+44,1.3,.04*sin(d*3));ban(760,y,1.5,{look:[.2,-1],mood:-.3,rh:[134,-300],lh:[-134,-300],lb:-1,rb:1});moi(gx+10,gy-26,1.0,{ngoi:1,bong:0,look:[.3,.5],smile:1,open:.4,cv:.7*sin(d*3.8),lh:[-110,-190],rh:[120,-200+20*sin(d*5)]});
    for(let i=0;i<3;i++){const p=frac(d*.27+i*.33),x=1250+i*250,yy=1000-520*sin(p*PI)*(1-.16*i);softShadow(x,1030,90*(1-.4*sin(p*PI)),14,.35);at(x,yy,sin(d+i)*.3);if(i===0){box(-80,-90,160,120,'#c98a5a',8);box(-14,-90,28,120,'#ffd9a0')}else if(i===1){tree(0,20,.62,{});box(-34,10,68,56,SH.brick,8)}else{box(-60,-200,120,220,'#8a5a34',10);for(let j=0;j<3;j++)for(let q=0;q<5;q++)box(-48+q*20,-186+j*68,15,54,['#6fa8ff','#ffd34d','#ff7a9a','#46c98a'][(q+j)%4],2)}done()}puff(760,1020,frac(d*1.9/PI)*1.2,{n:7,r:130,c:'#e5744a'});done();g.restore()}vignette(.22)},
'khoang-trong'(s){const k=s.on('Nobody knows',.7,.2),a=s.on('With no gravity',.8,.25,inOut),b=s.on('lose around',2.6,.2,x=>x);
  if(a<1){camera(960+110*s.t,560,1.02);const P=tronMau(NEN.hong,NEN.bangdem,.45);sao(P,{yc:660,mat:null,seed:93,dx:s.t*30});g.save();g.translate(110*s.t,0);glow(1500,480,560,'#fff',.0);g.restore();
    // con đường ba mươi năm, mốc năm mờ dần vào sương
    box(-W,860,W*4,400,'#4a2a4e');for(let i=0;i<34;i++){const x=200+i*170,f=clamp(1.15-(x-500)/1300);if(f<=0)continue;g.save();fade(f);box(x-8,790,16,90,SH.kem,5);dot(x,780,20,i<6?SH.vang:SH.kem);g.restore()}ban(480+170*s.t,940,1.45,{di:1,sp:1.1,look:[.9,-.1],mood:.4});
    done();g.save();fade(.55+.45*k);const gx=lerp(1500,1240,k);poly([[gx,-10],[W+10,-10],[W+10,H+10],[gx-180,H+10]],hgrad(gx-180,gx+380,'#d8cfe800','#d8cfe8'));for(let i=0;i<9;i++)blob(gx+80+rand(i)*640,rand(i*3)*1080,190,alpha('#e8e0f4',.5),{seed:i});g.restore();if(k>0)text(1560,520,'?',420*outBack(k),{c:'#6a5890',w:900,...(a>0?{qa:false}:{})})}
  if(a>0){g.save();g.beginPath();g.rect(0,0,W,H*a);g.clip();const d=max(0,s.t-s.at('With no gravity')+.3);camera(960,540,1.02+.012*d);space({c:['#070b2c','#141a52','#26307a'],seed:31});earth(330,1500,900,{spin:s.t*.02});
    const fy=20*sin(s.t*.9);ban(590,820+fy,1.65,{bong:0,ng:.22+.05*sin(s.t*.7),look:[.8,.1],mood:.5,lh:[-120,-150],rh:[120,-140]});line(520,900,-60,1000,'#cfd6f5',9);
    // tấm phim chụp xương
    at(1370,540,.03*sin(s.t*.6));box(-330,-460,660,920,'#0a1030',30);box(-310,-440,620,880,'#18225e',22);for(let i=0;i<9;i++)line(-310,-340+i*90,310,-340+i*90,'#ffffff12',3);xuong(-30,20,1.12,.22,1-.75*b);const lx=lerp(-200,200,frac(d*.22));line(lx,-440,lx,440,'#7ff0ff66',10);done();
    if(b>0){for(let i=0;i<6;i++){const on=clamp(b*6-i);moon(1010+i*0-0,250+i*110,34,{c:on>=1?'#e8e4f8':'#4a5290'});if(on>=1)path(`M${995} ${250+i*110}l11 13l21-26`,'#26307a',8)}tag(1600,905,'−1% / month',{p:clamp(b*4),size:62,b:'#c0263a'})}done();g.restore()}vignette(.28)},
'ba-ngay'(s){const c=s.on('The rest of',1.0,.4,inOut);
  if(c<1){camera(lerp(960,1010,s.p),560,1.03+.02*s.t);bg('#05060f','#0b0d22');stars({n:150,seed:9});earth(1500,220,92);for(let i=0;i<6;i++)hills(700+i*36,mix('#4a4a62','#a8a8bc',i/6),{amp:26,seed:i+3,n:7});hills(930,'#c4c4d4',{amp:14,seed:20});for(let i=0;i<15;i++){const x=60+i*130,y=960+90*rand(i),r=20+44*rand(i*3);oval(x,y,r,r*.3,'#9a9ab0');oval(x+3,y+3,r*.8,r*.2,'#7a7a92')}
    // tàu đáp và hai bóng người
    at(560,900,0,1.25);for(const d of[-1,1]){line(d*60,-90,d*150,0,'#c9a15a',11);oval(d*150,2,30,8,'#8a7a5a')}box(-90,-150,180,80,'#c9a15a',8);box(-90,-150,180,24,'#ffe0a0',8);path('M-76-150L-60-250L40-262L84-190L76-150Z','#d4d4e4');path('M20-260L40-262L84-190L76-150H30Z','#8a8aa4');poly([[-40,-220],[0,-222],[-12,-190]],'#1b1b36');line(30,-260,60,-310,'#d4d4e4',6);done();
    const q=abs(sin(s.t*1.7));for(const[x,i]of[[960,1],[1180,2]])ban(x+60*s.t*(i>1?.6:.25),960-46*(i>1?q:1-q),.86,{look:[.7,-.1],c:'#e4e4f0',di:0,lh:[-96,-140],rh:[96,-140],shut:.9});
    // ba ngày lần lượt sáng
    for(let i=0;i<3;i++){const on=clamp((s.t-.6-i*.75)/.4);at(360+i*130,230,0,.8+.2*outBack(on));dot(0,0,50,'#1b1f48');if(on>0){g.save();fade(on);sun(0,0,34,{halo:1.8,t:s.t+i});g.restore()}done()}tag(490,360,'3 days',{p:s.on('three days',.5,.2)*clamp(1-c*12),size:64,b:'#4a5290'});done()}
  if(c>0){g.save();fade(c);const d=max(0,s.t-s.at('The rest of')+.4),q=smooth(d/1.8);camera(lerp(520,1060,q),560,lerp(1.5,1,q));bg('#eceaf6');for(let i=0;i<26;i++)line(-200+i*110,0,-200+i*110,900,'#d4d0e8',4);for(let i=0;i<9;i++)line(-300,90+i*100,2700,90+i*100,'#d4d0e8',4);
    // biểu đồ thành phong cảnh: trái không trọng lực, một mỏm bé xíu, rồi trống trơn tới bờ Trái Đất
    path('M-400 1300V330H170V900H420V868H452V900H1750V250H2700V1300Z','#a8a0cc');path('M-400 1300V330H-400H130V940H1790V250H2700V1300Z','#2a2f6a');box(130,900,1620,500,'#d8d4ec');path('M396 900V860Q424 828 452 860V900Z','#8a86b4');
    veTinh(-20,250,.62,0);moon(424,770,40);earth(1890,150,80);tree(1840,252,.5,{});ban(900,902,.98,{look:[lerp(.9,-.3,frac(d*.3)),.5],mood:.8});
    text(1260,640,'?',300,{c:'#8f88b8',w:900,...(c<1?{qa:false}:{})});done();g.restore()}vignette(.2)},
'sinh-con'(s){const b=s.on('In orbit',.8,.2,inOut),c=s.on('Beyond that',1.0,.2,inOut),n=s.on('great for families',.5,.15);
  const noi=(P,z,nt)=>{camera(960,540,z);bg('#cfe4f0','#f4ecf4','#f6e0d4');for(let j=0;j<7;j++)for(let i=0;i<13;i++)box(-120+(i+(j%2)*.5)*178,-60+j*120,170,112,mix('#dcf0f8','#ffffff',rand(i*3+j*7)),12);
    dot(1330,360,250,'#a8c8d8');dot(1330,360,226,'#f0a878');g.save();g.beginPath();g.arc(1330,360,226,0,TAU);g.clip();g.translate(420,-120);sao(NEN.hong,{yc:520,mat:[820,380,34],seed:3,da:0});g.restore();ring(1330,360,226,'#ffffff',18);box(-100,830,2200,400,'#e8d0c0');box(-100,824,2200,16,'#fff');oval(800,940,560,64,'#d8b8b0');
    const r=.06*sin(s.t*1.5);at(760,930,r);path('M-230-10Q0 70 230-10','#a8703f',24);box(-190,-190,380,150,'#d9a066',26);for(let i=0;i<7;i++)box(-170+i*54,-180,14,130,'#f4cf9a',6);path('M-200-190Q-240-330-110-330Q-40-330-40-200Z','#f4cf9a');box(-160,-214,320,40,'#ffffff',20);line(-190,-40,-220,0,'#a8703f',16);line(190,-40,220,0,'#a8703f',16);done();
    // vòng treo trên nôi
    line(760,120,760,330,'#c9b0c0',5);for(let i=0;i<4;i++){const a=s.t*.6+i*TAU/4,x=760+cos(a)*130;line(760,330,x,420,'#c9b0c0',4);[()=>spark(x,440,26,'#ffd34d'),()=>earth(x,440,24),()=>dot(x,440,22,'#e8794a'),()=>moon(x,440,20)][i]()}};
  if(b<1){noi(0,1.02+.03*s.t);done()}
  if(b>0&&c<1){g.save();fade(b);const d=max(0,s.t-s.at('In orbit')),q=clamp(d/(s.at('four days')+.4-s.at('In orbit')));camera(960,540,1.0+.02*d);bg('#0c1640','#1c2a6c','#3a4a9a');for(let i=0;i<60;i++)dot(rand(i)*1920,rand(i*3)*1080,3,'#ffffff55');oval(760,590,640,420,'#ffffff18');oval(760,570,620,400,'#8fa8ff33');g.beginPath();g.ellipse(760,570,620,400,0,0,TAU);pen('#d9e4ff',14);
    // phôi chuột: 1, 2, 4, 8 tế bào rồi phôi nang
    const st=min(4,floor(q*4.99)),R=210,cs=[[[0,0,150]],[[-78,0,112],[78,0,112]],[[-72,-66,92],[72,-66,92],[-72,66,92],[72,66,92]],[[-104,-60,72],[0,-96,72],[104,-60,72],[-110,50,72],[0,16,76],[110,50,72],[-46,112,70],[52,112,70]]];dot(760,560,R+34,'#ffd9e855');ring(760,560,R+34,'#ffe8f0',9);if(st<4)cs[st].forEach(([x,y,r],i)=>cell(760+x,560+y,r,{c:'#ff9ab8',nuc:'#c0487a',seed:i,t:s.t}));else{ring(760,560,R-14,'#ff9ab8',46);for(let i=0;i<16;i++)dot(760+cos(i/16*TAU)*(R-14),560+sin(i/16*TAU)*(R-14),15,'#c0487a');for(let i=0;i<7;i++)cell(690+(i%3)*48,470+floor(i/3)*44,38,{c:'#ffb8cc',nuc:'#c0487a',seed:i,t:s.t})}
    for(let i=0;i<4;i++){const on=clamp(q*4-i);dot(1500,250+i*150,48,'#0c1640');g.beginPath();g.moveTo(1500,250+i*150);g.arc(1500,250+i*150,42,-PI/2,-PI/2+TAU*on);fill('#ffd34d');}
    // chú thích loài: bóng con chuột
    at(1650,890,0,1.05);path('M-120 40Q-130-60-20-70Q60-80 110-10L138 14Q120 40 60 42Z','#cfd8ff');dot(44,-58,32,'#cfd8ff');dot(44,-58,18,'#ff9ab8');dot(96,-6,7,'#0c1640');curve(-118,34,-210,30,-190,-50,'#cfd8ff',10);done();done();g.restore()}
  if(c>0){g.save();fade(c);noi(0,1.0+.02*max(0,s.t-s.at('Beyond that')));if(n>0){at(900,840,.07,outBack(n));box(-250,-54,500,108,'#5a163033',8);box(-256,-62,500,108,'#ffe06a',8);text(-6,-8,'GREAT FOR FAMILIES',44,{c:'#5a4632',w:900,max:460,qa:n>.7});done()}done();g.restore()}vignette(.2)},
'thuc-an'(s){const e=s.on('On Earth',.7,.2,inOut),z=s.on('Nothing managed',.9,.1,inOut);
  if(e<1){camera(960,540,lerp(1.9,1,smooth((s.t)/2.4)));bg('#b8553a');for(let i=0;i<14;i++)curve(-100,i*88,700+300*rand(i),i*88-20+70*rand(i+4),2050,i*88+20,i%2?'#a84a34':'#c4644a',14);
    // ô đất 50 m² nhìn thẳng từ trên, mỗi hàng một thứ cây
    box(300,130,1320,820,'#5a2a24',20);box(320,150,1280,780,'#7a3a2a',14);const gr=clamp(s.t/2);for(let j=0;j<7;j++)for(let i=0;i<13;i++){const x=375+i*98,y=205+j*112;if(abs(x-960)<130&&abs(y-540)<200)continue;const k=outBack(clamp(gr*2.2-rand(i+j*13)));if(k<=0)continue;const c=['#46c98a','#7fd05a','#2fae76','#a8d84a'][j%4];for(let q=0;q<6;q++){const a=q*TAU/6+rand(i+j);oval(x+cos(a)*24*k,y+sin(a)*24*k,24*k,13*k,q%2?c:dark(c,.14),a)}dot(x,y,11*k,j%3===0?'#ff6a4a':j%3===1?'#ffe06a':lite(c,.4))}
    box(840,350,240,390,'#d98a5a',20);oval(960,620,62,96,SH.kem);dot(960,480,70,SH.kem);path('M912 466Q960 424 1008 466L1000 500Q960 522 920 500Z','#2a1458');curve(934,480,942,489,952,480,'#fff1d6',5);curve(968,480,976,489,986,480,'#fff1d6',5);for(const q of[-1,1]){line(960+q*50,560,960+q*92,610+6*sin(s.t*2),SH.kem,32);line(960+q*26,690,960+q*30,740,SH.red,34);dot(960+q*92,610+6*sin(s.t*2),17,SH.red)}box(940,408,40,16,SH.red,5);
    done();tag(960,1010,'50 m²',{p:s.on('fifty square',.5,.2)*clamp(1-e*12),size:74,b:'#2f8f5a'})}
  if(e>0){g.save();g.beginPath();g.rect(0,0,W*e,H);g.clip();const d=max(0,s.t-s.at('On Earth')),ng=d*.9;camera(lerp(960,1010,z),lerp(540,560,z),lerp(1.02,1.62,z));bg('#e4ece4','#cfe0d4');box(-100,0,2200,430,'#d4e4e8');box(1250,60,440,320,'#ffffff',14);box(1270,80,400,280,mix('#8fd8ff','#2a3a6a',.5-.5*cos(ng*2.4)),8);dot(1470+130*cos(ng*2.4+PI),220,34,'#fff3c0');line(1470,80,1470,360,'#fff',12);box(-100,760,2200,500,'#c9b494');box(-100,750,2200,24,'#e8d8bc');
    // sáu chậu đất đỏ giả Sao Hỏa, chờ mãi không mọc
    for(let i=0;i<6;i++){const x=260+i*280,y=760;softShadow(x,y+8,130,16,.25);path(`M${x-104} ${y-170}H${x+104}L${x+80} ${y}H${x-80}Z`,'#ffffff');path(`M${x+30} ${y-170}H${x+104}L${x+80} ${y}H${x+20}Z`,'#d4dcd8');box(x-114,y-188,228,28,'#f4f8f4',10);oval(x,y-182,100,17,'#a8482e');for(let j=0;j<6;j++)dot(x-70+j*27,y-184+5*sin(j*3),5,j%2?'#d8f0c8':'#7a2e20');const sd=clamp(d*2-i*.25);if(sd>0){const f=sd*sd;if(sd<1)oval(x,lerp(320,y-186,f),12,17,'#d9a84a',.3);else oval(x,y-182,14,6,'#5a2218')}}
    if(z>0){dom(1130,lerp(250,372,z),.8,{look:[-.4,.9],mood:.9,smile:-.3,glow:.25,lh:[-90,20]});at(1010,460,.35);box(-46,-34,92,74,'#6fa8ff',10);line(-44,10,-104,-30,'#4a7ad0',13);curve(44,-22,84,0,46,30,'#4a7ad0',11);done();for(let i=0;i<5;i++){const k=frac(s.t*1.3+i/5);dot(906-14*k,440+130*k*k,6*(1-k*.4),'#8fdcff')}}
    done();g.restore()}vignette(.2)},
'goi-ve-nha'(s){const h=s.on('You say hello',.6,.2,inOut),k=s.on('You cook',.6,.2,inOut),b=s.on('Then somebody',.8,.2,inOut),t=s.on('twenty two',.5,.2);
  const xa=(p,ve)=>{space({c:['#050a24','#0e1644','#1c2468'],seed:41});hoaTinh(210,800,300,{});earth(1690,250,110);g.save();g.setLineDash([4,34]);curve(430,600,960,120,1590,300,'#ffffff66',9);g.restore();if(p>=0){const q=quad([430,600],[960,120],[1590,300],ve?1-p:p);glow(q[0],q[1],130,'#7ff0d0',.8);at(q[0],q[1]-6,.06*sin(s.t*3),.92);path('M-90-54H90Q110-54 110-34V24Q110 44 90 44H10L-24 82L-20 44H-90Q-110 44-110 24V-34Q-110-54-90-54Z','#ffffff');text(0,-4,'HELLO',54,{c:'#1f6a9a',w:900,qa:p>.02&&p<.98&&k<=0});done()}};
  if(k<1){camera(960,540,1.0+.02*s.t);xa(h>0?clamp((s.hit('You say hello')+.2)*.12+.04):clamp(s.t*.0),0);if(h<=0)for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);ring(400,620,60+300*q,alpha('#7ff0d0',1-q),8,-1.3,.2)}tag(1080,700,'22 minutes',{p:t*(1-k*4),size:92,b:'#4a5290'});done()}
  if(k>0&&b<1){g.save();fade(k);const c=s.at('You cook'),W3=[cx=>{box(cx-400,0,800,H,'#3a4a7c');box(cx-400,760,800,400,'#26305a');box(cx-190,600,380,170,'#8a8fb8',14);for(let i=0;i<4;i++)dot(cx-130+i*86,690,18,'#ffb25e');flame(cx+60,606,.55,{});ban(cx-90,1060,1.6,{look:[.8,.4],rw:[cx+60,560+10*sin(s.t*8)]});path(`M${cx-10} 520H${cx+150}Q${cx+140} 594 ${cx+70} 594T${cx-10} 520Z`,'#1b1f48');for(let i=0;i<5;i++)dot(cx+30+i*24,500-70*abs(sin(s.t*5+i)),11,['#46c98a','#ff6a4a','#ffd34d'][i%3])},cx=>{box(cx-400,0,800,H,'#7a4a6e');glow(cx,260,420,'#ffd98a',.8);path(`M${cx-90} 200H${cx+90}L${cx+50} 130H${cx-50}Z`,SH.vang);line(cx,-10,cx,130,'#3a1a3a',8);ban(cx,980,1.75,{look:[0,.8],rw:[cx+90,690-30*abs(sin(s.t*4))],lw:[cx-120,760],smile:1});box(cx-330,780,660,40,'#d99a66',10);box(cx-330,812,660,300,'#5a2e50');oval(cx+60,776,110,22,'#fff');for(let i=0;i<4;i++)dot(cx+20+i*26,764,15,i%2?'#46c98a':'#ff6a4a')},cx=>{box(cx-400,0,900,H,'#2f7a86');ban(cx,1010,1.75,{dir:-1,look:[.2,.8],rw:[cx-60,740+14*sin(s.t*6)],lw:[cx+110,750]});box(cx-330,770,700,400,'#1f5560');box(cx-330,770,700,26,'#d4eef0');for(let i=0;i<16;i++)dot(cx-190+rand(i)*330,762-26*rand(i*3)-8*sin(s.t*3+i),16+20*rand(i*5),'#ffffffdd');oval(cx-60,730+14*sin(s.t*6),74,60,'#fff');ring(cx-60,730+14*sin(s.t*6),44,'#cfe4ec',6);line(cx+150,770,cx+150,600,'#d4eef0',18);curve(cx+150,600,cx+150,530,cx+60,560,'#d4eef0',18)}];
    const v=clamp((s.t-c+.2)/.4)/3+clamp((s.t-s.at('eat')+.2)/.4)/3+clamp((s.t-s.at('and wash')+.2)/.4)/3;camera(960,540,1.12);xa(-1,0);done();split(3,W3,{p:v+.02});g.restore()}
  if(b>0){g.save();fade(b);const d=max(0,s.t-s.at('Then somebody')+.2);camera(960,540,1.03);bg('#101844','#26306a');box(-100,830,2200,400,'#1a2050');dot(1340,360,230,'#4a5290');dot(1340,360,204,'#0b1030');g.save();g.beginPath();g.arc(1340,360,204,0,TAU);g.clip();stars({n:200,seed:5});earth(1430,300,26);g.restore();ring(1340,360,204,'#8a92d0',12);
    // ngủ gật bên bàn thì tin mới về
    box(330,730,900,40,'#8a5a6a',10);box(370,770,36,300,'#5c3a50');box(1150,770,36,300,'#5c3a50');ban(640,1060,1.75,{ng:.34,shut:d>1.5?0:.95,look:[.9,-.5],rh:[118,-128],lh:[-96,-88],mood:d>1.5?1:0});if(d<1.4)for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade(1-q);text(880+120*q,420-190*q,'z',50+46*q,{c:'#a8b4ff',w:900,qa:false});g.restore()}
    const q=outBack(clamp((d-.9)/.5));if(q>0){at(1040,560,.05*sin(s.t*8)*exp(-max(0,d-1.4)*2),q);path('M-120-70H120Q144-70 144-46V30Q144 54 120 54H40L70 104L-10 54H-120Q-144 54-144 30V-46Q-144-70-120-70Z','#7ff0d0');text(0,-6,'HELLO',72,{c:'#0f4a50',w:900});done()}done();g.restore()}vignette(.26)},
'tho-sua'(s){const w=s.on('once every',.6,.2),b=s.on('If the air',.7,.2,inOut),y=s.on('the repairman',.6,.2);
  if(b<1){camera(960,540,1.02);space({c:['#070318','#16103c','#2a1a5c'],seed:51});sun(960,540,74,{});for(const r of[270,430]){g.beginPath();g.ellipse(960,540,r*1.6,r,0,0,TAU);pen('#ffffff44',6)}
    // hai hành tinh chạy đua, 26 tháng mới thẳng hàng một lần
    const q=clamp(s.t/(s.at('If the air')-.5)),ea=-.6+q*2.17*TAU,ma=-.6+q*1.17*TAU,E=[960+cos(ea)*432,540+sin(ea)*270],M=[960+cos(ma)*688,540+sin(ma)*430];earth(E[0],E[1],46);hoaTinh(M[0],M[1],38);const al=pow(max(0,cos(ea-ma)),14);if(al>.05){g.save();fade(al);g.setLineDash([22,20]);line(E[0],E[1],M[0],M[1],'#7ff0d0',11);g.restore();const f=q>.96?clamp((q-.96)/.04):0;rocket(lerp(E[0],M[0],f*.7),lerp(E[1],M[1],f*.7),.34,atan2(M[1]-E[1],M[0]-E[0])+PI/2)}
    tag(960,970,round(26*q)+' months',{p:w*clamp(1-b*12),size:84,b:'#6b35b0'});done()}
  if(b>0){g.save();fade(b);const d=max(0,s.t-s.at('If the air')+.2);camera(lerp(960,1010,y),lerp(540,600,y),lerp(1.02,1.12,y));bg('#1c2440','#2c3a5c');for(let i=0;i<8;i++)box(i*260-60,-100,14,1000,'#ffffff10');box(-100,880,2200,400,'#141a30');
    const j=d>.3?6*sin(s.t*40)*exp(-d*.5):0,rd=.5+.5*sin(s.t*8);glow(1300,420,620,'#ff4a3a',.4*rd);box(1010+j,300,560,590,'#3a4468',34);box(1000+j,290,560,590,'#7a88b4',34);box(1000+j,290,560,120,'#a8b4d8',34);dot(1150+j,560,104,'#26304e');dot(1150+j,560,84,'#4a5a88');for(let i=0;i<5;i++){at(1150+j,560,s.t*max(0,3-d*2)+i*TAU/5);oval(0,-44,18,42,'#cfd8f4');done()}box(1330+j,470,170,120,'#1c2440',14);curve(1350+j,560,1415+j,480,1480+j,560,'#ff5a4a',11);line(1415+j,556,1366+j,540,'#fff',7);dot(1300+j,350,24,rd>.5?'#ff5a4a':'#7a2a2a');box(1120+j,720,320,30,'#4a5a88',10);box(1120+j,770,320,30,'#4a5a88',10);smoke(1440,300,{n:12,h:340,w:70,c:'#6a7090',sp:.35});for(let i=0;i<4;i++)line(1520,650+i*20,1560+90*frac(s.t*3+i*.3),640+i*26,'#d4ecff',7);
    ban(730,1090,1.9,{look:y>.2?[-.6,-.1]:[.9,-.2],mood:1,rh:y>0?[126,-240]:[90,-90],cam:y>0?()=>{at(4,-20,.3,y*.82);box(-13,-190,26,200,'#cfc3dc',8);path('M-46-250Q-44-196-13-186H13Q44-196 46-250L20-226V-262Q0-280-20-262V-226Z','#cfc3dc');done()}:null});if(y>0){moi(lerp(-300,310,outCubic(y)),1090,1.8,{look:[.8,-.2],smile:1,rh:[128,-190],nho:clamp(y*2-1),brow:1.2})}done();g.restore()}vignette(.28)},
'houston'(s){const w=s.on('four volunteers',1.0,.3,inOut),n=s.on('three hundred',.6,.2);
  if(w<1){// đầu in chạy từng lớp tường
    const q=s.t*.62;camera(960,lerp(600,500,s.p),1.05);bg('#c9d8e4','#e8eef0','#d9c4b0');for(let i=0;i<9;i++)line(i*260-60,-60,i*260-60,900,'#b4c4d4',16);for(let i=0;i<4;i++)line(-100,60+i*70,2100,40+i*70,'#b4c4d4',9);box(-100,940,2200,300,'#a89a90');
    const lp=7+q*6;for(let i=0;i<min(19,lp);i++){const y=940-i*38,f=i<floor(lp)?1:frac(lp),L=i%2;g.save();g.beginPath();g.rect(L?1560-1200*f:360,y-60,1200*f+10,90);g.clip();box(340,y-36,1240,40,'#8a4a36',20);box(340,y-38,1240,28,i%2?'#d9805a':'#e08e66',18);if(i<11)box(820,y-60,280,100,'#c9d8e4');g.restore()}const i=min(18,floor(lp)),f=frac(lp),x=i%2?1560-1200*f:360+1200*f,y=940-i*38;line(-100,y-330,2100,y-330,'#5d6a88',34);line(-100,y-338,2100,y-338,'#a8b4cc',14);box(x-80,y-380,160,110,'#f0a23a',16);box(x-22,y-280,44,170,'#7a88a4',8);path(`M${x-34} ${y-120}H${x+34}L${x+14} ${y-46}H${x-14}Z`,'#4a5674');done()}
  if(w>0){g.save();fade(w);const d=max(0,s.t-s.at('four volunteers')+.3);camera(960,540,1.02+.02*d);bg('#26304a','#3a4664');box(-100,860,2200,400,'#1c2438');// nhà in trong nhà xưởng, cửa mở, bốn bóng người bước ra nơi sáng
    for(let i=0;i<9;i++)line(i*260-60,-60,i*260-60,860,'#1f2840',18);for(let i=0;i<15;i++){box(260,800-i*42,1400,44,'#8a4a36',20);box(260,798-i*42,1400,30,i%2?'#c9704e':'#d47c58',18)}const o=outCubic(d/.9);box(770,380,380,480,'#3a1a1a',22);box(782,392,356,468,'#ffe9b8',16);glow(960,640,560*o,'#fff0c8',.9);poly([[782,860],[1138,860],[1138+420*o,1140],[782-420*o,1140]],alpha('#ffe9b8',.55));box(782-340*o,392,356,468,'#7a88a4',14);
    for(let i=0;i<4;i++){const k=clamp((d-.5-i*.6)/2.6);if(k<=0)continue;const x=lerp(960,[420,1500,760,1180][i],k),y=lerp(860,1040,k),S=lerp(1.35,2.0,k);nguoiBong(x,y,S,'#1a1228',{i:i,di:k<1,vay:k>=1?smooth((s.t-s.at('four volunteers')-3.2-i*.4)/.6):0})}
    tag(960,200,'378 days',{p:n,size:110,b:'#c0563a'});done();g.restore()}vignette(.24)},
'khong-cua-so'(s){// máy lia một vòng trong nhà, tới bức tường nơi lẽ ra có cửa sổ
  const q=smooth((s.t+.1)/(s.at('It did not')+.5)),x=lerp(700,3950,q);camera(x,540,lerp(1.05,1.0,q));bg('#c97a58');for(let i=0;i<24;i++){box(-900,i*48-60,6600,49,i%2?'#d48a66':'#cc805e');box(-900,i*48-20,6600,8,'#b86c4c')}box(-900,900,6600,400,'#7a4a40');box(-900,892,6600,16,'#e8a888');
  const den=x=>{line(x,-60,x,90,'#5a3630',8);path(`M${x-70} 150Q${x-60} 84 ${x} 84T${x+70} 150Z`,'#fff1d6');glow(x,190,420,'#ffe2a0',.55)};den(700);den(1750);den(2800);
  // giường tầng
  box(300,330,26,570,'#5d6a88',6);box(880,330,26,570,'#5d6a88',6);for(const y of[480,740]){box(300,y,606,40,'#7a88a4',8);box(320,y-60,560,64,y>500?'#6fa8ff':'#ffd34d',20);box(330,y-90,130,54,'#fff',18)}
  // bếp
  box(1330,640,760,260,'#e8dcc8',14);box(1310,620,800,34,'#7a88a4',8);for(let i=0;i<4;i++){box(1350+i*184,680,164,200,'#d4c4a8',8);dot(1490+i*184,780,8,'#7a88a4')}box(1420,560,150,64,'#c0263a',12);line(1420,580,1380,580,'#5a1630',12);for(let i=0;i<3;i++){const k=frac(s.t*.6+i/3);g.save();fade(.7*sin(k*PI));blob(1490+20*sin(i+s.t),540-150*k,24+20*k,'#fff',{seed:i});g.restore()}box(1340,300,740,26,'#8a5a4a',6);for(let i=0;i<9;i++)box(1370+i*78,300-70-30*rand(i),50,70+30*rand(i),['#6fa8ff','#ffd34d','#46c98a','#ff7a5a'][i%4],8);
  // giàn rau
  for(let j=0;j<3;j++){const y=430+j*180;box(2420,y,700,34,'#7a88a4',8);box(2420,y-150,700,12,'#e8a8ff');glow(2770,y-70,330,'#e08aff',.35);for(let i=0;i<8;i++){const X=2470+i*86;for(const d of[-1,0,1])curve(X,y,X+d*20,y-40,X+d*(34+4*sin(s.t+i)),y-54-20*rand(i),i%2?'#46c98a':'#7fd05a',15)}}
  // bức tường trống
  const e=s.on('single window',1.4,.1);glow(3950,430,760,'#fff1d6',.16+.0*e);box(3600,760,520,140,'#8a5a6a',20);box(3600,700,520,90,'#a8708a',26);ban(4160,1010,1.75,{sau:1,look:[0,0],chan:1});g.save();fade(.28*e);box(3620,250,440,360,'#ffe9c8',10);line(3840,250,3840,610,'#cc805e',12);line(3620,430,4060,430,'#cc805e',12);g.restore();
  done();vignette(.3)},
'dem-may'(s){const v=s.on('One machine',.9,.3,inOut),A=[['One machine',0],['One for heat',1],['One for water',2],['One wall',3]],z=s.on('And every one',2.2,.1,inOut),e=s.on('or you do not',.8,.1);
  if(v<1){camera(960,540,1.05);bg('#241a4a');box(-100,-100,2200,1400,'#3a2a5c');for(let i=0;i<9;i++)box(-100,60+i*130,2200,8,'#33244f');glow(960,480,820,'#ffd9a0',.35);at(960,560,-.06);box(-420,-420,840,1100,'#fffaf0',8);for(let i=0;i<9;i++)box(-350,-330+i*70,[600,520,640,440][i%4],13,'#d9c3a0',5);line(-330,390,260,390,SH.ink,6);done();const q=outCubic((s.t-.3)/.8);at(lerp(1130,1240,q),lerp(740,850,q),lerp(.5,1.45,q));box(-18,-250,36,250,SH.mint,14);box(-18,-250,13,250,'#8ff0d8',6);poly([[-18,0],[18,0],[0,46]],SH.vang);done();line(1500,1200,lerp(1240,1530,q),lerp(800,1010,q),SH.brick,130);blob(lerp(1230,1510,q),lerp(770,990,q),86,SH.red,{t:0});done()}
  if(v>0){g.save();fade(v);camera(960,540,lerp(1.0,1.06,z));bg('#0a0d2a','#121840');box(-W,900,W*3,600,'#0b0f2c');
    // bức tường chắn trời, sao lạnh bên ngoài
    const wl=s.on('One wall',.8,.2);stars({n:90,a:.9,seed:8});g.beginPath();g.ellipse(960,900,900,820,0,PI,TAU);g.closePath();fill('#1c2456');g.beginPath();g.ellipse(960,900,900,820,0,PI,TAU);pen(mix('#3a4684','#8fd8ff',wl*(.7+.3*sin(s.t*2))),30);
    box(690,790,540,110,'#3a2a5c',24);box(700,740,520,90,'#5a4684',30);dot(790,720,66,'#cfc6e4');path('M752 706Q790 680 830 706L824 742Q790 756 760 742Z','#1b1038');curve(770,722,779,731,789,722,'#cfc6e4',5);curve(799,722,808,731,818,722,'#cfc6e4',5);const br=5*sin(s.t*1.5);path(`M840 780Q870 ${706+br} 990 ${716+br}T1190 780V820H840Z`,'#6a5aa8');
    // bốn máy, bốn nhịp thở
    const M=[[330,640,()=>{for(let i=0;i<4;i++){at(0,0,s.t*2+i*PI/2);oval(0,-34,15,34,'#8fd8ff');done()}},'#5fd0ff'],[1590,640,()=>{for(let i=0;i<3;i++)curve(-34+i*34,36,-50+i*34,0,-34+i*34,-36,'#ffa05a',11)},'#ff9a4a'],[540,330,()=>{path('M0-46Q38 4 32 22Q24 48 0 48T-32 22Q-38 4 0-46Z','#6fb8ff')},'#6f9aff']];M.forEach(([x,y,f,c],i)=>{const on=s.on(A[i][0],.6,.2);const p=(.55+.45*sin(s.t*1.9+i*.2))*(i===0&&e>0?(frac(s.t*2.3)>.5?.25:1):1);line(x,y+90,x<960?760:1160,800,'#3a4684',11);box(x-92,y-92,184,184,'#2a3468',28);glow(x,y,170,c,.65*on*p);dot(x,y,70,mix('#1c2456',c,.28*on));g.save();fade(.25+.75*on);at(x,y);f();done();g.restore();dot(x+66,y-66,11,on>.5?mix('#1c2456','#7ff0a0',p):'#4a5290')});done();g.restore()}vignette(.36)},
'hoi-chia-nam'(s){const a=s.on('Taken or not',.7,.2,inOut),f=s.on('stops smiling',.8,.35);camera(lerp(960,1040,a)+130*f,lerp(540,560,a),lerp(1.12,1.0,a)+.16*f+.008*s.t);bg('#1a1438','#2e2150','#4a3258');for(let i=0;i<7;i++)glow(rand(i)*1900,rand(i*3)*900,200+100*rand(i),'#8a6a5a',.14);
  moi(lerp(1500,1420,a),1370,2.75,{dir:-1,look:f>.4?[.35,.75]:s.t>s.at('Taken or not')-.4?[.8,-.3+.2*sin(s.t*2)]:[.7,.1],smile:lerp(1,-.1,f),brow:1,mood:.75*f,lh:[-96,-90],rh:[lerp(104,128,a),-196]});
  const cham=max(0,s.hit('fifth key')),sw=.05*sin(s.t*1.7)+(cham>0?.24*sin(cham*4.2)*exp(-cham*.55):0),X=lerp(720,760,a),Y=240;ring(X,Y-70,96,'#ffd98a',20);for(const[i,v]of[[0,-.9],[1,.95],[3,.62],[2,-.58]]){g.save();fade(.55);chia(i,X+sin(v)*92,Y-70+cos(v)*92,1.35,-v*.9+sw*.5);g.restore()}glow(X,Y+270,330,'#ffd98a',.4+.2*a);chia(4,X,Y+20,2.35,sw);
  // ngón tay chỉ vào chìa cũ
  const q=outCubic((s.t-.2)/1.0),fx=lerp(-200,X-120,q),fy=lerp(1100,640,q);line(fx-520,fy+420,fx,fy,SH.kemD,150);line(fx-520,fy+400,fx,fy-6,SH.kem,120);line(fx-640,fy+500,fx-300,fy+232,SH.red,176);done();vignette(.36)}
});
const tauLa=(x,y)=>{leafy(x,y,.7,-.1)};

// ==== src/90-nha.js
// ===== G. Chìa thứ năm: nhà bạn. Ánh sáng Trái Đất, ít chuyển động, để hình thở =====
KZ.enter({'cua-nha-ban':{type:'fade',len:.8,c:'#fff4dc'},'tim-may':{type:'wipe',dir:'right',len:.7},'muoi-tan-nua':{type:'push',dir:'down',len:.7},'khong-dinh-vit':{type:'fade',len:.9,c:'#16357a'},'nuoc-roi':{type:'fade',len:.8,c:'#dff0ee'},'ban-sao':{type:'fade',len:.9,c:'#e6f6ee'},'khong-ai-tin':{type:'push',dir:'left',len:.7},'se-co-nguoi':{type:'fade',len:.9,c:'#8fb4d8'},'treo-chia':{type:'fade',len:.8,c:'#e9dccb'},'mo-ra':{type:'push',dir:'left',len:.8}});
const KV={tuong:'#fdf1da',tuongD:'#f3e0bf',go:'#e0a872',goD:'#b97c4c',goL:'#f4cfa0',la:'#5fbf7a',laD:'#3a9a62',troi:'#8fd4f4'};
// áo khoác vắt trên móc, (x,y) là điểm móc
function aoKhoac(x,y,s,r=0,c='#f0b440'){at(x,y,r,s);const d=dark(c,.2);path('M-16 0Q-70 16-94 66L-134 326Q-104 350-74 336L-60 210V424Q0 446 60 424V210L74 336Q104 350 134 326L94 66Q70 16 16 0Z',c);path('M16 0Q70 16 94 66L134 326Q104 350 74 336L60 210V424Q34 436 6 437V40Z',d);path('M-40 12Q0 64 40 12Q22-14 0-14T-40 12Z',lite(c,.28));path('M-24 8Q0 40 24 8Q12-6 0-6T-24 8Z','#a86a2a');line(4,56,4,430,'#fff1cf',6);for(let i=0;i<4;i++)dot(20,110+i*84,8,'#fff1cf');box(-52,290,44,10,d,5);box(16,290,34,10,dark(c,.34),5);done()}
function cocSu(x,y,s,o={}){const {ban:b=1,c='#ffffff'}=o;at(x,y,0,s);ring(86,-78,40,dark(c,.16),20);path('M-84-160H84L72-14Q70 0 52 0H-52Q-70 0-72-14Z',c);path('M34-160H84L72-14Q70 0 52 0H22Q40-60 34-160Z',dark(c,.12));oval(0,-160,84,20,lite('#d9cdbb',.5));clip(()=>g.ellipse(0,-158,74,15,0,0,TAU),()=>{box(-90,-190,180,60,'#cfc4b4');oval(0,-140,84,20,'#8a5638');curve(-60,-158,-52,-150,-56,-142,'#a8744e',7)});box(-78,-112,154,18,'#6fb8d8');if(b){path('M-58-158Q-54-120-58-74Q-50-64-44-76Q-40-120-38-158Z','#8a5638');dot(-51,-62,7,'#8a5638')}done()}
// chậu cây trong nhà
function chauCay(x,y,s,seed=1){at(x,y,0,s);softShadow(0,4,90,14,.25);path('M-60-90H60L46 0H-46Z','#e8866a');path('M20-90H60L46 0H10Z','#c96a52');box(-70,-108,140,26,'#f29a7c',8);done();leafy(x,y-104*s,s*.62,0,{a:KV.laD,b:KV.la});}
function mocDong(x,y,s=1){at(x,y,0,s);dot(3,4,26,'#a8703f');dot(0,0,26,'#ffe2a0');dot(0,0,12,'#c9963f');curve(0,4,4,48,34,34,'#c9963f',13);curve(0,2,4,44,34,30,'#ffe2a0',6);done()}
// bút của anh môi giới; ngòi ở (0,0)
function butVang(x,y,s,r){at(x,y,r,s);poly([[0,0],[-15,-42],[15,-42]],'#ffe9c4');poly([[0,0],[-6,-16],[6,-16]],'#5a3a2a');box(-15,-240,30,200,SH.mint);box(3,-240,12,200,SH.mintD);box(-15,-262,30,30,'#f59a8a',8);done()}
const tayCam=(x,y,s,c=SH.kem,ao=SH.mint)=>{line(x+90*s,y+80*s,x+520*s,y+430*s,ao,150*s);blob(x+66*s,y+50*s,86*s,c,{t:0,amp:.03});for(let i=0;i<3;i++)line(x+70*s+i*20*s,y+4*s+i*36*s,x+2*s+i*12*s,y+0*s+i*30*s,c,38*s)};
function nenPhong(c=0){bg(mix(KV.tuong,'#d9d2dc',c));for(let i=-4;i<26;i++)box(i*150,-300,64,1160,mix(KV.tuongD,'#cbc4d2',c)+'88');box(-900,820,4600,46,mix('#fffaf0','#e8e0e6',c));box(-900,866,4600,600,mix(KV.go,'#a88a86',c));for(let i=0;i<5;i++)box(-900,900+i*i*22+i*30,4600,4,mix(KV.goD,'#7a6470',c)+'88')}
function phongNha(o={}){const {m=0,c=0}=o;nenPhong(c);
  poly([[2160,866],[2480,866],[2160,1200],[1660,1200]],'#fff8e066');                       // vệt nắng dưới sàn
  box(440,300,520,34,KV.goD,10);box(440,296,520,26,KV.go,10);aoKhoac(560,330,.82,.01*sin(T));mocDong(760,320,.8);path('M880 330Q846 470 870 640L900 640Q900 480 910 330Z','#e8705f');path('M900 330Q930 470 912 600L940 604Q950 470 920 330Z','#c9574a');
  box(1030,640,260,24,KV.go,8);box(1052,660,18,206,KV.goD);box(1250,660,18,206,KV.goD);cocSu(1160,640,.5);
  box(1440,250,360,230,'#fffaf0',8);clip(()=>g.rect(1460,270,320,190),()=>{box(1460,270,320,190,'#bfe6f4');hills(420,'#7fcf8f',{n:14,amp:16,seed:2,base:520});sun(1700,320,20,{halo:1.4})});
  gheSofa(1620,850,1.35,0,'#6fb3a4');chauCay(2010,862,1.15);cuaSo(2350,430,1.3,m)}
function mua(n,a,o={}){const {c='#ffffff',l=70,sp=1.5,w=5,lech=-18,h=H,seed=3}=o;g.save();fade(a);for(let i=0;i<n;i++){const k=frac(rand(seed+i)+T*sp*(.75+.4*rand(i+9))),x=rand(seed+i*3)*(W+300)-100,y=-120+k*(h+200);line(x-lech*k*6,y,x-lech*k*6-lech*.5,y+l*(.6+.5*rand(i)),c,w*(.6+.6*rand(i*5)))}g.restore()}
// voi ngủ: nằm phủ phục, vòi duỗi, bụng phập phồng; (x,y) là mặt chỗ nằm
function voiNgu(x,y,s,r=0,o={}){const {c='#e6f3fd',seed=0,a=1,dir=1}=o,d=dark(c,.13),b=1+.025*sin(T*1.5+seed);g.save();fade(a);at(x,y,r,s*dir,s);path(`M-150 0C-176 -${70*b} -120 -${150*b} -10 -${150*b}C80 -${150*b} 120 -80 116 0Z`,c);path('M-150 0C-160-30-152-52-140-74C-110-26 40-22 116-44V0Z',d);curve(-150,-40,-186,-24,-176,0,d,9);box(-120,-26,96,28,d,14);box(-6,-26,92,28,d,14);
  dot(128,-62,58,c);path('M160-92C214-66 212-22 214-14Q262-16 268-36Q286-30 280-12Q262 12 206 10Q166 4 158-20Z',c);curve(196,-34,206,-30,212,-34,d,5);path('M112-108C46-138 30-84 48-30C64 8 108-4 122-42Z',d);path('M106-96C62-116 52-76 64-38C76-12 102-18 112-44Z','#f2c4d4');curve(146,-72,158,-62,170,-72,'#3a5580',6);oval(160,-46,12,7,'#ff9ab066');done();g.restore()}
// khu nhà của bạn ngoài trời
function xomNha(o={}){const {c=0,may=1,y=760,nha=1}=o;bg(mix('#7cc8f0','#3f6cae',c),mix('#bfe8f6','#93b8e0',c),mix('#f2f8e6','#ffe2c4',c));if(may)clouds(6,{c:mix('#ffffff','#f4d8d8',c),y0:90,y1:330,s:1.2,sp:.004});hills(y-120,mix('#a5dcb4','#6c93a8',c),{amp:46,seed:4,n:6});hills(y-40,mix('#7fcb94','#4d8088',c),{amp:34,seed:9,n:7});
  if(nha)for(const[x,s,w,r]of[[300,.7,'#fff3de','#e08a6a'],[1660,.8,'#eaf3fa','#7f9fc4'],[1400,.55,'#ffe9d4','#c97a6a']]){at(x,y,0,s);box(-150,-190,300,200,mix(w,'#8a94b4',c*.55));poly([[-190,-180],[-90,-300],[90,-300],[190,-180]],mix(r,'#5a5a80',c*.5));box(-100,-140,70,70,mix('#a8dcf0','#ffdf90',c),6);box(30,-120,70,130,mix('#a86a4a','#5a4660',c),6);done()}
  hills(y+10,mix('#5fbf7a','#3d7a72',c),{amp:12,seed:5,n:5})}
KZ.film({
'cua-nha-ban'(s){const b=s.on('That is your jacket',.9,.1,inOut),c=s.on('That is the cup',1,.3,inOut),tk=s.at('You know'),q=smooth((s.t-tk+.6)/1.3),mo=inOut((s.t-tk+.15)/1.3);
  if(b<1){camera(lerp(1130,960,q),lerp(600,540,q),lerp(2.35,1.02,q)+.35*b);bg('#dff0e2','#c4e2cc');for(let i=0;i<14;i++)box(-400,i*92-120,2800,5,'#a9d0b6');
    // chậu cây, đèn, thảm chùi chân
    box(-400,960,2800,300,'#d5cbb8');box(-400,956,2800,14,'#efe7d6');leafy(480,900,.95,-.05,{a:KV.laD,b:KV.la});box(400,850,160,120,'#e8866a',14);box(388,838,184,30,'#f29a7c',8);tree(1530,970,.9,{c:'#6fcf86',tr:'#a8764c'});
    box(676,66,568,906,'#cbb795',14);box(684,60,552,906,'#fffaf0',14);
    clip(()=>g.rect(724,104,472,856),()=>{box(724,104,472,856,vgrad(104,960,'#fff4d6','#ffe9c0'));glow(1040,360,420,'#ffffff',.95);box(940,240,190,230,'#fffaf0',8);box(954,254,162,202,'#a8def4');dot(1070,430,60,'#6fcf86');dot(990,440,46,'#5fbf7a');line(1035,254,1035,456,'#fffaf0',8);box(724,800,472,200,KV.go);poly([[950,800],[1130,800],[1060,960],[800,960]],'#fff8e088');gheSofa(1010,800,.55,0,'#6fb3a4')});
    const w=472*cos(mo*1.28);g.save();g.transform(1,.15*mo,0,1,724,104);box(0,0,w,856,'#d9955a');box(0,0,w,856,lgrad(0,0,w,0,'#c98550','#e6a96e'));for(const[y,h]of[[60,290],[440,350]]){box(w*.14,y,w*.72,h,'#c07c46',10);box(w*.17,y+10,w*.66,h-20,'#dfa066',8)}box(w-5,0,9,856,'#f7d0a0');done();
    const kx=724+w-52*cos(mo*1.28),ky=600+.15*mo*w;at(kx,ky,0,max(.25,cos(mo*1.28)),1);box(-26,-70,52,140,'#c9963f',24);box(-26,-70,40,140,'#f0c868',22);dot(0,-26,22,'#ffe2a0');dot(0,30,9,'#6a4420');const xr=inOut((s.t-.5)/.6)*PI/2;if(mo<.9){at(0,30,xr);oval(0,0,20,36,'#94692a');oval(-2,-2,18,33,'#d3a54a');oval(0,-10,8,12,'#94692a');done();}done();
    if(mo<.35){const f=mo/.35;tayCam(kx+16+420*f,ky+44+260*f,.62,SH.kem,SH.kemD)}
    box(740,962,440,40,'#b98a5a',14);box(740,958,440,30,'#d9ad7a',14);for(let i=0;i<13;i++)line(765+i*33,964,765+i*33,982,'#b98a5a',5);
    // bóng lá lay trên tường
    for(let i=0;i<9;i++)oval(60+i*46+10*sin(s.t+i),180+70*sin(i*1.7),52,24,'#7fb89333',.5+i);done()}
  if(b>0&&c<1){g.save();fade(b);const d=max(0,s.t-s.at('That is your jacket')+.3);camera(900+26*d,540,1.04);nenPhong();poly([[1180,-60],[1660,-60],[1420,1200],[880,1200]],'#fff9e277');box(200,190,1560,64,KV.goD,18);box(200,184,1560,50,KV.go,18);mocDong(1480,214,1.5);
    path('M1120 240Q1050 560 1100 930L1170 930Q1160 560 1190 240Z','#e8705f');path('M1160 240Q1230 520 1190 820L1254 830Q1280 520 1210 240Z','#c9574a');for(let i=0;i<6;i++)line(1102+i*13,928,1098+i*13,966,'#e8705f',8);mocDong(1170,214,1.5);
    path('M1476 262q-24 60 0 120v90h20v-26h18v-26h-18v-40q24-60 0-118Z','#eed9b466');                      // vết nhạt chỗ treo chìa trên tường
    aoKhoac(660,236,1.75,.012*sin(s.t*1.1));mocDong(660,214,1.5);for(let i=0;i<8;i++)oval(1290+i*50+12*sin(s.t*.9+i),560+130*sin(i*1.9),70,30,'#e8cf9c44',.6+i);done();g.restore()}
  if(c>0){g.save();fade(c);const d=max(0,s.t-s.at('That is the cup')+.3);camera(960,560-8*d,1.0+.02*d);bg('#fff6e2','#fbe8c8');// cửa sổ mờ phía sau
    glow(520,300,620,'#ffffff',.9);box(240,-40,560,640,'#ffffffcc',20);box(268,-20,504,592,'#b8e4f4',10);blob(380,520,170,'#9ad8a8',{t:0});blob(640,540,200,'#86cc98',{t:0,seed:4});line(520,-20,520,572,'#ffffffcc',22);
    box(-300,760,2600,600,KV.go);box(-300,752,2600,26,KV.goL);for(let i=0;i<4;i++)curve(-100,850+i*66,900,838+i*70,2050,858+i*66,KV.goD+'77',5);poly([[200,780],[760,780],[1180,1180],[420,1180]],'#fff8e066');
    oval(1130,880,330,54,'#a8703f55');ring(720,912,1,'#0000',1);g.beginPath();g.ellipse(700,930,120,30,0,0,TAU);pen('#a8623a88',11);cocSu(1150,880,2.9);line(560,1000,860,968,'#a8b0c4',18);line(560,997,860,965,'#e6ebf4',10);oval(900,962,58,27,'#d4dae8',-.1);for(let i=0;i<9;i++)dot(1430+rand(i)*230,900+rand(i*3)*110,7+5*rand(i*5),'#c98a4a');done();g.restore()}vignette(.12,'#6a4420')},
'tim-may'(s){const b=s.on('He looks for the machine',.9,.3,inOut),c=s.on('He looks behind',.8,.25,inOut),n=s.on('There is no machine',.8,.1);
  if(b<1){camera(960,560,1.03+.012*s.t);bg('#f7e6c6');poly([[-100,-100],[900,-100],[500,1200],[-100,1200]],'#fff8e4');const w=s.on('Air',.9,.1,x=>x),v=s.on('included',.45,0);
    bangGhi(900,760,1.55,-.05,()=>{for(let i=0;i<2;i++){box(-250,-340+i*62,[330,250][i],15,'#d9c3a0',6);path(`M200 ${-342+i*62}l18 20l34-42`,'#8fd8c4',10)}g.save();g.beginPath();g.rect(-270,-230,20+430*w,190);g.clip();text(-110,-130,'AIR',150,{c:'#2a5a80',w:900,max:360,...(w<1||b>0?{qa:false}:{})});g.restore();line(-250,-40,240,-40,'#d9c3a0',6);if(v>0){g.save();g.beginPath();g.rect(110,-240,170*v,200);g.clip();path('M126-134l42 48l80-106',SH.mint,24);g.restore()}for(let i=0;i<4;i++)line(-250,60+i*96,240,60+i*96,'#e8d8bc',6)});
    const e=v>0?lerp(0,1,v):0,px=lerp(560,930,w)+190*max(0,e)*1.0,py=lerp(560,590,w)+30*sin(s.t*16)*(w>0&&w<1?1:0)-70*e+(w<=0?50:0);butVang(px,py,1.75,.72);tayCam(px+120,py-150,1.35);done()}
  if(b>0&&c<1){g.save();fade(b);const d=max(0,s.t-s.at('He looks for the machine')+.3);camera(1380+70*d,560,1.06);phongNha();const x=1080+175*d;ban(2060,985,1.45,{dir:-1,look:[.8,.1],lid:.1});moi(x,1000,1.55,{di:1,sp:1.05,look:[.6*sin(d*2.6),-.6+.7*sin(d*1.9)],mood:.5,brow:1.3,smile:.2,lh:[60,-122],rh:[118,-150],ng:.08});done();g.restore()}
  if(c>0){g.save();fade(c);const d=max(0,s.t-s.at('He looks behind')+.25);camera(960,560+6*d,1.04+.012*d);bg('#fdf3de','#f7e2bc');box(1330,40,420,420,'#ffffff',16);box(1354,64,372,372,'#a8def4',8);blob(1460,420,120,'#7fcf8f',{t:0});blob(1640,430,140,'#6fc284',{t:0,seed:5});line(1540,64,1540,436,'#ffffff',16);glow(1540,240,520,'#ffffff',.45);
    // anh ta nhoài qua lưng ghế, nhìn xuống chỗ máy quay
    const u=outCubic(d/.9),l=n>0?[.1,.9]:[.9*sin(d*2.1),.85];moi(760,lerp(1370,1105,u),2.7,{chan:0,bong:0,look:l,smile:n>.5?0:.2,mood:.6,brow:1.4,cv:.2,lh:[-124,-190],rh:[124,-190],shut:n>0&&s.hit('There is no machine')<.5?.9:undefined});ban(1420,1190,2.5,{dir:-1,chan:0,bong:0,look:n>0?[.8,-.2]:[.6,.6]});
    box(120,690,1700,330,'#4f9284',60);box(120,676,1700,310,'#62a898',60);for(let i=1;i<4;i++)line(120+i*425,700,120+i*425,980,'#4f9284',9);dot(436,700,38,SH.kem);dot(1088,700,38,SH.kem);line(420,690,430,742,SH.kemD,14);line(1082,690,1076,742,SH.kemD,14);
    box(-200,975,2400,300,KV.go);box(-200,968,2400,16,KV.goD);softShadow(960,985,900,26,.3);// dưới đất: cục bụi, chiếc tất, đồng xu
    const by=1034;softShadow(960,by+34,80,14,.3);for(let i=0;i<16;i++){const a=i/16*TAU;line(960,by,960+cos(a)*(56+8*sin(s.t*1.3+i)),by+sin(a)*(42+6*sin(s.t*1.1+i*2)),'#b8aeb8',11)}blob(960,by,44,'#cfc6cf',{amp:.08});eyes(964,by-6,9,{gap:3,look:[-.3,-.9],bc:'#6a5f70',seed:2});path('M1330 1050L1436 1022Q1460 1016 1468 1036L1480 1070Q1440 1086 1420 1062L1340 1076Z','#e8705f');line(1356,1044,1364,1070,'#fff1d6',10);oval(560,1046,30,13,'#c9963f');oval(560,1042,30,13,'#ffd98a');done();g.restore()}vignette(.12,'#6a4420')},
'muoi-tan-nua'(s){const e=s.on('Ten tons',1.2,.2),u=s.t-s.at('But here')+.4,r=smooth(u/3.6),z=s.on('It is just lying',1.4,.7,inOut);
  if(z<1){const cy=lerp(560,-3300,r*r*.35+r*.65);bg(mix('#6cc0ee','#0e2a6e',r),mix('#d6f1f8','#3a78c4',r));camera(960,cy,lerp(1.14,1.0,r)+.01*s.t);
    for(let i=0;i<26;i++){const y=140-i*140-60*rand(i);g.save();fade(.95-.4*i/26);cloud(rand(i*3)*2300-200+14*s.t*(rand(i)+.4),y,1+1.7*rand(i*7));g.restore()}
    hills(880,'#8fd8a4',{amp:20,seed:3,n:6});hills(960,'#6cc686',{amp:12,seed:6,n:6});
    // mái nhà: ngói, ống khói, thang
    box(520,620,880,600,'#fff3dc');box(1240,620,160,600,'#efdcb8');for(const x of[640,1040]){box(x-14,756,228,208,'#ffffff',10);box(x,770,200,180,'#a8def4',6);line(x+100,770,x+100,950,'#fff',10)}box(1190,270,96,220,'#c97a62');box(1180,256,116,32,'#e89a80',6);poly([[430,640],[610,400],[1310,400],[1490,640]],'#d97a5c');for(let j=0;j<4;j++)for(let i=0;i<14;i++){const w=lerp(700,1000,j/3.4),x=960-w/2+(i+(j%2)*.5)*w/14;if(x>960-w/2&&x<960+w/2-10)path(`M${x-w/28} ${418+j*58}h${w/14}v26q${-w/28} 26 ${-w/14} 0Z`,(i+j)%3?'#c96a4e':'#e28a6c')}box(596,388,728,24,'#e89a80',10);
    line(380,1080,470,610,'#a8764c',14);line(460,1090,550,620,'#a8764c',14);for(let i=0;i<7;i++)line(388+i*14,1040-i*66,470+i*14,1046-i*66,'#c9925f',11);
    const gt=max(0,sin(s.t*7))*(e<=0?1:0);moi(420,846,1.28,{chan:1,look:e>0?[.9,-.5]:[.8,.1],mood:.5,brow:1.2,smile:.3,open:0,rh:[118+10*gt,-190-6*gt],lh:[60,-120]});if(e<=0&&gt>.8)for(let i=0;i<3;i++)line(590+i*14,560-i*18,606+i*20,540-i*22,'#fffaf0',8);
    if(e>0){voiNgu(790,392-60*(1-e),1.02,0,{a:e,seed:0});voiNgu(1130,392-60*(1-e),1.02,0,{a:e,seed:2})}done();if(e>0&&r<.12)tag(1600,200,'10 TONS',{p:s.on('Ten tons',.6,.1)*(1-r*9),size:80,b:'#3a78b0'})}
  if(z>0){g.save();fade(z);const q=smooth((s.t-s.at('It is just lying')+.9)/4.2);space({c:['#081642','#12286a','#2a4a96'],seed:61,neb:['#2a5ab0','#3f7ad0','#1c4fb8']});glow(300,160,700,'#ffe9b8',.35);camera(960,lerp(210,540,q),lerp(2.7,1.12,q),-.05*(1-q));const R=300,Y=560;glow(960,Y,R*1.62,'#8fd4ff',.6);dot(960,Y,R+34,'#8fd4ff55');dot(960,Y,R+18,'#b4e4ff66');earth(960,Y,R,{spin:s.t*.012});ring(960,Y,R+22,'#d6f1ff66',30);
    for(let i=0;i<16;i++){const a=-PI/2+i*TAU/16+s.t*.012+.1;voiNgu(960+cos(a)*(R+26),Y+sin(a)*(R+26),.3,a+PI/2,{seed:i*1.3,a:.96})}done();g.restore()}vignette(.14,'#0b1c4a')},
'khong-dinh-vit'(s){const o=1-s.on('No bolts',.9,.1),k=1-s.on('No glass',1.1,.1),d=s.on('nobody has to sweep',1.2,.4),R=2300,Y=2900;
  camera(960+16*sin(s.t*.2),lerp(520,560,s.p),1.03+.03*s.p,lerp(-.035,.03,s.p));bg('#060d2c','#10225e','#1c3c8c');stars({n:150,seed:71});glow(120,560,760,'#ffe2a8',.5);
  // lớp khí: dải xanh mỏng dần
  g.beginPath();g.arc(960,Y,R+240,0,TAU);fill(rgrad(960,Y,R-40,R+240,'#c4ecff','#7cc6f6cc','#4a96e488','#3a7ad833','#3a7ad800'));
  dot(960,Y,R,'#2f8fdc');clip(()=>g.arc(960,Y,R,0,TAU),()=>{at(960,Y,-.06+s.t*.006);for(const[a,w,h]of[[-.2,300,80],[-.05,190,60],[.17,340,90],[.36,220,70],[-.4,240,80]]){at(0,0,a);blob(0,-R+130,w,'#57bd78',{sy:.28,t:0,seed:a*30});blob(30,-R+112,w*.55,'#8ad69a',{sy:.2,t:0,seed:a*20});done()}for(let i=0;i<13;i++){at(0,0,-.5+i*.083);oval(0,-R+60+90*rand(i),90+80*rand(i*3),13,'#ffffffb0');oval(50,-R+82+90*rand(i),60,10,'#ffffff88');done()}done();ring(960,Y,R-6,'#d6f4ff',16)});
  // tia vũ trụ đi vào lớp khí rồi tắt
  for(let i=0;i<18;i++){const p=frac(rand(i)+s.t*(.2+.1*rand(i+2))),x0=120+i*104+60*rand(i*3),y=-160+p*900,x=x0-p*150,top=Y-sqrt(max(0,(R+170)*(R+170)-(x-960)*(x-960))),f=1-smooth((y-top)/170);if(f>0){g.save();fade(f);line(x+22,y-132,x,y,'#b07af0',9);line(x+6,y-36,x,y,'#f0dcff',9);g.restore()}else{const q=clamp((y-top-170)/70);if(q<1){g.save();fade((1-q)*.7);ring(x,top+165,8+26*q,'#eafaff',5);g.restore()}}}
  // hình ma của mái vòm: ốc vít rồi kính tan đi
  if(k>0){g.save();fade(.75*k);g.beginPath();g.arc(960,Y,R+236,-PI*.8,-PI*.2);pen('#d2fff3',12);for(let i=0;i<15;i++){const a=-PI/2+(i-7)*.066;line(960+cos(a)*(R+10),Y+sin(a)*(R+10),960+cos(a)*(R+236),Y+sin(a)*(R+236),'#d2fff3',7)}g.restore()}
  if(o>0){for(let i=0;i<14;i++){const a=-PI/2+(i-6.5)*.066,h=R+236+90*(1-o);g.save();fade(o);const x=960+cos(a)*h,y=Y+sin(a)*h;at(x,y,a+PI/2+3*(1-o)*(i%2?1:-1));box(-24,-20,48,26,'#fff1d6',6);box(-9,4,18,30,'#c9a57c');done();g.restore()}}
  if(d>0){at(lerp(2200,1560,outCubic((s.t-s.at('nobody has to sweep')+.4)/2.6)),250,.6+s.t*.12,.95);line(0,-190,0,70,'#c9925f',18);line(-4,-190,-4,70,'#f0c090',7);path('M-52 60H52L78 170H-78Z','#ffd34d');path('M10 60H52L78 170H22Z','#e0a83a');for(let i=0;i<5;i++)line(-46+i*23,92,-58+i*29,168,'#c98f2a',5);box(-54,52,108,22,SH.red,8);done()}
  done();vignette(.24)},
'nuoc-roi'(s){const b=s.on('It is falling',.9,.25,inOut),c=s.on('And in a crack',.7,.25,inOut);
  if(b<1){camera(960,480,1.04-.02*s.p);bg('#cfe2de');box(-200,-200,2400,1500,'#c4dad6');for(let i=0;i<16;i++)ring(rand(i)*1920,rand(i*3)*1080,70*frac(s.t*.9+rand(i)),alpha('#ffffff',.8*(1-frac(s.t*.9+rand(i)))),6);const w=s.on('Water',.9,.35,x=>x);
    bangGhi(980,560,1.5,.04,()=>{text(-110,-270,'AIR',128,{c:'#2a5a80',w:900,max:360,...(b>0?{qa:false}:{})});path('M126-280l38 44l74-98',SH.mint,22);line(-250,-190,240,-190,'#d9c3a0',6);g.save();g.beginPath();g.rect(-280,-150,min(1,w)*470,200);g.clip();text(-40,-60,'WATER',128,{c:'#2a5a80',w:900,...(w<1||b>0?{qa:false}:{})});g.restore();line(-250,24,240,24,'#d9c3a0',6);for(let i=0;i<3;i++)line(-250,120+i*92,240,120+i*92,'#e8d8bc',6);
      for(let i=0;i<9;i++){const h=clamp((s.t-.7-i*.24)*4);if(h>0){oval(-230+rand(i*7)*440,60+rand(i*5)*290,24*outBack(h),19*outBack(h),'#8fc8e499');ring(-230+rand(i*7)*440,60+rand(i*5)*290,30+30*h,alpha('#8fc8e4',1-h),5)}}});
    const px=lerp(620,1200,w),py=lerp(470,490,w)+22*sin(s.t*17)*(w>0&&w<1?1:0)-(w>=1?40*smooth((s.t-s.at('and stops'))/.5):0);butVang(px,py,1.6,.7);tayCam(px+112,py-134,1.25);mua(26,.75,{c:'#eefaff',l:90,w:8});done()}
  if(b>0&&c<1){g.save();fade(b);const d=max(0,s.t-s.at('It is falling')+.25);camera(960,560-10*d,1.04+.012*d);bg('#93bccb','#c6dfdc','#eef4e2');glow(1500,120,620,'#fffbe0',.7);for(const[x,y,q]of[[200,120,2.1],[720,60,2.4],[1180,130,1.7]])cloud(x+8*s.t,y,q,'#dbe8ea',{b:'#a9c4cc'});hills(760,'#8fcba0',{amp:34,seed:4,n:6});
    for(const[x,w,h,t,r]of[[90,330,420,'#fbead0','#d98a6c'],[1560,380,470,'#e6eef4','#7f9fc4']]){box(x,900-h,w,h+100,t);poly([[x-40,900-h],[x+60,790-h],[x+w-60,790-h],[x+w+40,900-h]],r);for(let i=0;i<2;i++)box(x+50+i*w*.45,960-h,86,110,'#ffe3a0',8)}tree(1370,900,1.5,{c:'#4fb870',seed:3});box(-200,890,2400,400,'#a9bcc0');box(-200,886,2400,18,'#dfe9e8');mua(46,.55,{c:'#f4fcff',l:80,w:5});
    ban(1500,1290,2.35,{dir:-1,look:[.1,-.9],ng:-.06,lh:[-126,-168],mood:-.1});moi(620,1290,2.55,{look:[.3,-1],ng:-.1,smile:.2,mood:.3,brow:1.5,rh:[156,-196],lh:[-70,-110],shut:0});
    for(let i=0;i<5;i++){const k=frac(s.t*1.1+i*.2);ring(1022+30*sin(i*2),770+10*cos(i),34*k,alpha('#ffffff',1-k),5)}for(let i=0;i<12;i++){const k=frac(s.t*1.3+rand(i)),x=510+rand(i*3)*230;const yy=590-70*sin((x-510)/230*PI);line(x,yy,x-10*k,yy-26*k,alpha('#ffffff',1-k),5)}mua(26,.85,{c:'#ffffff',l:120,w:9,seed:40,sp:1.8});done();g.restore()}
  if(c>0){g.save();fade(c);const d=max(0,s.t-s.at('And in a crack')+.3),m2=smooth(d/3.2),n=s.on('Nobody planted',1.1,.1);camera(960,lerp(600,560,m2),lerp(1.05,1.3,m2));bg('#b8d4d2','#d9e6dc');glow(1420,120,560,'#fffbe0',.6);blob(330,250,230,'#8fc4a0',{t:0});blob(1650,240,260,'#86bc98',{t:0,seed:3});
    // mũi giày hai người dừng lại phía sau
    for(const[x,co,cg]of[[330,SH.mintD,'#8a5a3a'],[520,SH.mintD,'#8a5a3a'],[1390,SH.kemD,SH.red],[1580,SH.kemD,SH.red]]){box(x-52,-100,104,480,co);path(`M${x-64} 350H${x+60}Q${x+128} 366 ${x+132} 430H${x-70}Z`,cg);box(x-74,424,210,20,dark(cg,.4),8)}
    path('M-300 440H2220V1400H-300Z','#a8b8bc');for(const[a,e]of[[300,-240],[960,820],[1620,1980]])line(a,440,e,1300,'#8ea2a8',10);line(-300,560,2220,560,'#8ea2a8',9);oval(420,900,300,46,'#cfe4ea99');oval(1560,690,230,30,'#cfe4ea99');
    path('M120 800L330 770L470 800L640 764L800 806L960 780L1130 816L1290 778L1500 806L1780 770L1520 832L1300 812L1130 850L960 822L800 846L640 800L470 834L330 802Z','#5c4a44');path('M330 802L470 834L640 800L800 846L960 822L1130 850L1300 812L1520 832L1300 826L1130 862L960 836L800 858L640 814L470 846Z','#d6e0e2');
    const L=smooth(d/2.4),sw=5*sin(s.t*1.4);const hy=808-250*L,hx=960+sw;curve(960,812,950,700,hx,hy,'#3a9a62',17);curve(957,808,946,700,hx-3,hy,'#7fd98a',6);for(const[f,di,q]of[[.42,-1,1],[.55,1,1.15],[.8,-1,.8]]){const k=outBack(clamp(L*2-f*1.3));if(k<=0)continue;at(lerp(958,hx,f),lerp(812,hy,f),di*-.35+.04*sin(s.t*1.6+f*5),di*q*k,q*k);path('M0 0Q50-66 128-46Q104 22 0 0Z','#5fc47a');path('M0 0Q60-26 128-46Q104 22 0 0Z','#3fa868');curve(0,0,60,-24,112,-40,'#b8f0b8',5);done()}
    if(n>0){at(hx,hy-6,.05*sin(s.t*1.4),outBack(n)*1.15);for(let i=0;i<9;i++){at(0,0,i*TAU/9);oval(0,-32,13,27,i%2?'#ffd84d':'#ffe88a');done()}dot(0,0,19,'#f0963a');done()}else dot(hx,hy,13*L,'#ffe06a');
    for(let i=0;i<10;i++){const k=frac(s.t*.9+rand(i)),x=rand(i*3)*1920,y=880+rand(i*7)*220;g.beginPath();g.ellipse(x,y,70*k,18*k,0,0,TAU);pen(alpha('#ffffff',.9*(1-k)),5)}mua(22,.6,{c:'#ffffff',l:100,w:7,seed:12});done();g.restore()}vignette(.12,'#1c4a4a')},
'ban-sao'(s){const a=s.on('The dome',1.0,.2),a2=smooth((s.hit('The dome')-1.3)/1.6),b=s.on('The cave',1.0,.2),b2=smooth((s.hit('The cave')-1.2)/1.4),c=s.on('The ice',1.0,.2),c2=smooth((s.hit('The ice')-1.2)/1.7);
  camera(960,lerp(600,540,s.p),1.05);const ma=c*c2;xomNha({y:820});tree(210,930,1.5,{c:'#4fb870',seed:2});tree(1780,940,1.3,{c:'#5fc47a',seed:6});box(-W,900,W*3,500,'#5fbf7a');hills(930,'#4fae6c',{amp:10,seed:12,n:6});
  // băng ghế, hai người ngồi nhìn trời
  box(700,870,520,26,'#c9925f',8);box(730,890,22,90,'#8a5a3a');box(1168,890,22,90,'#8a5a3a');softShadow(960,985,320,20,.25);const nhin=[0,-.8];moi(860,944,1.05,{ngoi:1,bong:0,look:s.t<s.at('The dome')?[.6,.5]:nhin,smile:.3,mood:.2,brow:1,...(s.t<s.at('The dome')+.4?{rh:[108,-160]}:{})});ban(1060,944,1.05,{ngoi:1,bong:0,look:s.t<s.at('The dome')?[-.6,.2]:nhin});
  const g4=1-s.on('The dome',.8,.1);if(g4>0){g.save();fade(g4);chum(860+108*1.05,944-190,.5,{sw:.08*sin(s.t*1.6),n:4,goc:[-.9,-.3,.3,.9]});g.restore()}
  if(a>0&&a2<1){g.save();fade(a*(1-a2));const R=lerp(560,1500,a2);dot(960,960,R,'#d2fff322');for(const q of[1,.62,.24]){g.beginPath();g.ellipse(960,960,R*q,R,0,PI,TAU);pen('#eafff8',q===1?22:10)}for(const q of[.45,.8])line(960-R*sqrt(1-q*q),960-R*q,960+R*sqrt(1-q*q),960-R*q,'#eafff8',9);for(let i=0;i<11;i++){const t=PI+i*PI/10;dot(960+cos(t)*R,960+sin(t)*R,17*(1-a2),SH.mint)}g.restore()}
  if(b>0){const out=1-s.on('The ice',1.0,.2);if(out>0){g.save();fade(b*out);const k=b2,co=mix('#3a1f5a','#c08a58',k),cs=mix('#5a3480','#dba873',k),top=lerp(230,300,k),x0=lerp(330,250,k),x1=W-x0,q=lerp(420,20,k);
      g.beginPath();g.rect(-300,-300,W+600,H+700);g.moveTo(x0,1300);g.lineTo(x0,top+q);g.bezierCurveTo(x0,top+q*.2,x0+q*.5,top,lerp(960,x0+30,k*.98),top);g.lineTo(lerp(960,x1-30,k*.98),top);g.bezierCurveTo(x1-q*.5,top,x1,top+q*.2,x1,top+q);g.lineTo(x1,1300);g.closePath();g.fillStyle=co;g.fill('evenodd');
      if(k<1){g.save();fade(1-k);for(let i=0;i<7;i++){daCuoi(80+30*rand(i),260+i*150,130,'#4a2870',i);daCuoi(1850,260+i*150,130,'#4a2870',i+9)}for(let i=0;i<8;i++)poly([[380+i*150,top-60+90*abs(i-3.5)/3.5],[440+i*150,top-60+90*abs(i-3.5)/3.5],[410+i*150,top+20+110*abs(i-3.5)/3.5]],'#5a3480');g.restore()}
      if(k>0){g.save();fade(k);for(let i=0;i<13;i++)box(i*160-60,-60,10,340,'#a8703f');box(-200,266,W+400,44,cs);box(-200,300,W+400,12,'#a8703f');box(214,300,44,1000,cs);box(W-258,300,44,1000,cs);line(960,300,960,372,'#5c3a28',7);path('M906 420Q912 372 960 372T1014 420Z','#fffaf0');glow(960,440,230,'#ffe9b0',.75);g.restore()}g.restore()}}
  if(c>0){g.save();fade(c);g.fillStyle=alpha('#bfe6f4',.35*(1-c2));g.fillRect(-200,-200,W+400,H+400);for(let j=0;j<9;j++)for(let i=0;i<13;i++){const h=rand(i*3+j*11),k=clamp(c2*1.7-h*.6),w=lerp(158,7,k),hh=lerp(110,64,k),x=-70+(i+(j%2)*.5)*170+(158-w)/2,y=-60+j*122+(frac(h+s.t*1.1)*260)*k*(1);g.save();fade(lerp(.62,.8,k));box(x,y,w,hh,mix(h>.5?'#d9f6ff':'#a8e0f4','#ffffff',k),lerp(14,4,k));g.restore()}if(c2>.3)mua(40,(c2-.3)*.9,{c:'#ffffff',l:80,w:6});g.restore()}
  done();vignette(.12,'#1c4a4a')},
'khong-ai-tin'(s){const p=s.on('puts the pen away',.9,.1,inOut),m=s.on('I cannot print',1.3,.1,inOut),z=s.on('Nobody would believe',2.0,.4,inOut);camera(lerp(960,820,z),lerp(560,500,z),lerp(1.02,1.42,z)+.006*s.t);
  // bậc cửa nhìn chéo: tường xanh nhạt, cửa mở, nắng sau mưa
  bg('#d6ecdc','#c0e0ca');for(let i=0;i<13;i++)box(-400,i*92-60,2800,5,'#a9d0b6');box(1190,40,470,840,'#fffaf0',12);box(1226,76,398,804,vgrad(76,880,'#fff4d6','#ffdf9e'));glow(1420,480,330,'#ffffff',.6);g.save();g.transform(1,-.14,0,1,1624,76);box(0,0,150,804,'#d9955a');box(26,60,98,270,'#c07c46',8);box(26,400,98,330,'#c07c46',8);box(-4,0,8,804,'#f7d0a0');done();
  leafy(230,880,1.25,-.1,{a:KV.laD,b:KV.la});box(130,820,200,130,'#e8866a',16);box(116,806,228,34,'#f29a7c',8);box(-400,870,2800,90,'#e6dcc8');box(-400,866,2800,16,'#fffaf0');box(-400,960,2800,300,'#b9c8c4');oval(420,1030,260,24,'#dcecee');for(let i=0;i<3;i++){const k=frac(s.t*.45+i/3);dot(420+i*560,-30+k*1000,8*(1-k*.2),'#ffffff')}
  if(z>.3)for(let i=0;i<4;i++){const k=frac(s.t*.3+i/4);g.save();fade(z*sin(k*PI)*.8);at(420+k*760,300+60*sin(k*5+i)+i*70,s.t+i);oval(0,0,17,7,i%2?KV.la:'#ffd98a');done();g.restore()}
  const X=760,Y=930,S=2.1;ban(1180,Y,S,{ngoi:1,dir:-1,look:[.8,lerp(.2,-.1,m)],lh:[-70,-66],rh:[84,-70]});
  // danh sách trên đùi, bút vào túi áo, rồi mũ kính đặt xuống bậc
  const bx=X+lerp(140,150,p),by=Y-236+60*m;moi(X,Y,S,{ngoi:1,mu:m<=.02?1:0,look:m>0?(z>.55?[.2,-.4]:[.7,-.1]):[.5,.9],shut:z>.75?.95:undefined,smile:z>.4?.5:.1,open:s.hit('I cannot print')>0&&s.hit('I cannot print')<1.1||s.hit('Nobody would')>0&&s.hit('Nobody would')<1.1?talk(s.t,.55):0,mood:.4*(1-z),brow:lerp(1.4,.9,z),cv:.22*sin(s.t*1.5)*m,lh:m>.02?[lerp(-100,-128,m),lerp(-190,-72,m)]:[-60,-96],rh:p<1?[lerp(110,36,p),lerp(-150,-140,p)]:[84,-90]});
  if(m<.6){const pw=[X+lerp(110,40,p)*S,Y-lerp(150,146,p)*S];if(p<.96)butVang(pw[0]-14,pw[1]+30,.62,lerp(.6,0,p))}else 0;
  at(X+lerp(190,214,m),Y-96,-.16+.06*m,.52);box(-210,-150,420,310,SH.mint,20);box(-184,-120,368,266,'#fffaf0',8);path('M-150-72l18 20l34-44M-150 8l18 20l34-44',SH.mint,13);box(-70,-74,200,18,'#2a5a80',6);box(-70,6,170,18,'#2a5a80',6);box(-60,-176,120,44,'#cfc3dc',12);done();
  if(m>.02){const hx=lerp(X,X-330,m),hy=lerp(Y-96*S-208*S,Y-92,m)-190*sin(m*PI);at(hx,hy,-.5*m,S);dot(0,0,88,'#d8fff433');ring(0,0,86,'#eafff8ee',6);ring(0,0,74,'#ffffffaa',9,PI*.98,PI*1.32);box(-46,62,92,17,SH.kem,9);done()}
  done();vignette(.12,'#1c4a4a')},
'se-co-nguoi'(s){const c=s.on('He leaves you',1.0,.3,inOut),z=smooth((s.t-1.7)/(s.at('He leaves you')-2.3)),v=s.on('build a sky',1.6,.1);
  if(c<1){const MX=1270,MY=250;camera(lerp(960,1230,z),lerp(540,290,z),lerp(1.02,2.6,z));bg('#27488e','#6f9fd2','#ffe0c0');stars({n:60,seed:81,a:.7});for(const[x,y,q]of[[260,380,1.4],[1660,460,1.7],[820,470,1]])cloud(x+6*s.t,y,q,'#f0ccd0',{b:'#b89ac0'});
    glow(MX,MY,120+20*sin(s.t*1.3),'#ff9a6a',.55);const r=lerp(9,30,z);dot(MX,MY,r,'#e8683e');dot(MX-r*.25,MY-r*.25,r*.6,'#f59668');if(v>0){g.beginPath();g.arc(MX+2,MY-r*.86,r*.52,PI,PI+PI*v);pen('#d2fff3',4.5);glow(MX+2,MY-r*1.05,26*v,'#fff3b0',.95);dot(MX+2,MY-r*1.0,4*v,'#fffbe0')}
    hills(720,'#56809c',{amp:46,seed:4,n:6});hills(800,'#3d6c7a',{amp:30,seed:9,n:6});at(380,900,0,1.25);box(-160,-200,320,220,'#8f97b4');poly([[-205,-190],[-95,-320],[95,-320],[205,-190]],'#5f5f88');box(-110,-150,80,80,'#ffe39a',6);box(30,-130,76,150,'#ffd98a',6);done();glow(300,770,240,'#ffe39a',.4);hills(900,'#2f5f62',{amp:14,seed:5,n:5});path('M470 905Q900 940 1180 1020T1700 1200H1240Q1000 1060 440 950Z','#a8b4b0');tree(110,960,1.5,{c:'#2f7a68',tr:'#4a3a50'});ban(560,965,.72,{look:[.8,-.4],rh:[100,-230+14*sin(s.t*3)]});moi(860+70*s.t,1010,.8,{di:1,sp:1,mu:0,look:[.7,-.4],smile:1,lh:[-90,-60]});done()}
  if(c>0){g.save();fade(c);const d=max(0,s.t-s.at('He leaves you')+.3),u=outCubic((d-.1)/1.1);camera(960,560,1.02+.015*d);bg('#d9b48c');box(-300,-300,2600,1700,'#d2a57a');for(let i=0;i<8;i++)curve(-100,40+i*150,900,20+i*156,2050,56+i*150,'#bd8c62',6);poly([[-100,-100],[700,-100],[1500,1200],[300,1200]],'#ffe9c455');
    // danh thiếp trượt vào cạnh cái cốc nhìn từ trên
    oval(1452,412,218,214,'#8a5a3a44');ring(1650,410,64,'#dfe6ea',36);dot(1440,400,205,'#f4f6f6');dot(1440,400,205,'#ffffff');ring(1440,400,196,'#dfe6ea',18);dot(1440,400,166,'#d8d0c6');dot(1450,412,126,'#c2b6a8');ring(1450,412,96,'#8a5638',15,.4,5.2);dot(1470,440,34,'#8a5638');dot(1395,380,11,'#a8744e');at(lerp(-500,800,u),lerp(900,600,u),lerp(-.7,-.11,u));box(-340,-198,700,412,'#5a34222f',20);box(-350,-208,700,412,'#fffaf0',20);box(-350,-208,210,412,SH.mint,20);box(-170,-208,30,412,SH.mint);vom(-245,64,74,{trong(){},sang:0});dot(-245,-104,26,'#e8683e');text(106,-46,'MARS HOMES',74,{c:'#2a5a80',w:900,max:420});box(-90,30,320,14,'#d9c3a0',6);box(-90,66,240,14,'#d9c3a0',6);chia(4,300,26,.42,-.5);done();
    if(u<1){line(lerp(-900,360,u)-300,1240,lerp(-900,360,u)+30,lerp(1100,800,u),SH.mint,170);blob(lerp(-900,360,u)+50,lerp(1080,780,u),92,SH.kem,{t:0,amp:.03})}else{const o=smooth((d-1.3)/1);if(o<1){line(60-600*o,1240+200*o,390-600*o,800+300*o,SH.mint,170);blob(410-600*o,780+300*o,92,SH.kem,{t:0,amp:.03})}}done();g.restore()}vignette(.16,'#1c2a5a')},
'treo-chia'(s){const tr=smooth((s.t-.3)/1.0),h=max(0,s.t-1.3),pan=inOut((s.t-s.at('And now you do')+.2)/3.4),sw=.34*sin(h*3.4)*exp(-h*.62)*(s.t>1.3?1:0);
  camera(960+1050*pan,540,lerp(1.18,1.04,pan));nenPhong(.35);glow(2300,420,900,'#fff0d0',.7);poly([[1850,-60],[2500,-60],[2000,1200],[1300,1200]],'#fff3d844');box(-300,230,1900,74,KV.goD,20);box(-300,224,1900,58,KV.go,20);
  aoKhoac(300,280,1.9,.01*sin(s.t));mocDong(300,256,1.7);path('M1330 280Q1270 560 1310 900L1376 900Q1370 560 1396 280Z','#e8705f');mocDong(1360,256,1.7);
  // chìa cũ về móc, tay rút đi, chìa lắc rồi yên
  const kx=lerp(1240,894,tr),ky=lerp(720,292,tr);mocDong(860,256,1.9);chia(4,kx,ky,2.15,sw+.16*(1-tr));if(s.t<2.4){const o=smooth((s.t-1.3)/1.0);const X=kx+40+320*o,Y=ky+60+640*o;line(X+130,Y+120,X+620,Y+620,SH.kemD,170);line(X+130,Y+112,X+620,Y+606,SH.kem,140);box(0,0,0,0,SH.red);blob(X+60,Y+44,84,SH.red,{t:0,amp:.03});for(let i=0;i<2;i++)line(X+50+i*22,Y+10+i*38,X-14+i*10,Y-4+i*36,SH.red,42)}
  dom(1130,176,.62,{fly:0,look:s.t<2.4?[-.7,.3]:[.9,.2],glow:.8,smile:.9,shut:undefined});
  // bàn nhỏ và khung cửa sổ còn đóng
  box(1560,760,420,30,KV.go,8);box(1590,788,24,400,KV.goD);box(1930,788,24,400,KV.goD);cocSu(1700,760,.8,{ban:0});box(1810,744,110,16,'#fffaf0',4);cuaSo(2440,470,1.75,0);for(const d of[-1,1])for(const[y,h]of[[-138,126],[4,126]])box(2440+(d<0?-165:15)*1.75,470+y*1.75,150*1.75,h*1.75,'#3f6cae3a');done();vignette(.16,'#3a2a4a')},
'mo-ra'(s){const m=inOut((s.t-.7)/1.7),h=max(0,s.t-2.0),q=smooth((s.t-1.6)/(s.d-1.8));camera(960,lerp(540,520,q),lerp(1.0,1.2,q));
  // ngoài kia: chiều muộn sau mưa, xóm nhỏ, chấm đỏ trên trời
  xomNha({c:.45,y:800,may:0});cloud(760+7*s.t,250,1.5,'#fdeeee',{b:'#d4d4ea'});cloud(1330+5*s.t,400,1.1,'#fdeeee',{b:'#d4d4ea'});glow(1190,190,70,'#ffb08a',.6);dot(1190,190,8,'#f0683e');stars({n:16,seed:91,a:.6});tree(560,960,1.9,{c:'#3f9a72',tr:'#5a4650',seed:3,sway:.025});tree(1420,980,1.5,{c:'#4aa878',tr:'#5a4650',seed:8,sway:.025});hills(960,'#3a8a68',{amp:10,seed:15,n:6});for(let i=0;i<7;i++){const k=.5+.5*sin(s.t*1.4+i*2);glow(480+i*160+30*sin(s.t*.5+i),900+40*sin(i*3+s.t*.4),26,'#ffe98a',.7*k*m)}
  // khung cửa và tường trong nhà
  const X0=330,X1=1590,Y0=60,Y1=880,tw='#ead9c4';box(-600,-600,X0+600,2400,tw);box(X1,-600,1200,2400,tw);box(X0-2,-600,X1-X0+4,660,tw);box(-600,Y1,3200,900,'#dcc6ae');for(let i=0;i<4;i++){box(-60+i*110,-300,46,1180,'#e0cbb355');box(1650+i*110,-300,46,1180,'#e0cbb355')}
  g.strokeStyle='#c98f5c';g.lineWidth=56;g.strokeRect(X0,Y0,X1-X0,Y1-Y0);g.strokeStyle='#eab884';g.lineWidth=38;g.strokeRect(X0,Y0-4,X1-X0,Y1-Y0);
  for(const d of[-1,1]){const w=lerp((X1-X0)/2-16,150,m),hx=d<0?X0+18:X1-18;g.save();g.transform(1,-d*.17*m,0,1,hx,Y0+18);const a=d<0?0:-w;box(a,0,w,Y1-Y0-40,'#cfeaf433');poly([[a+w*.15,0],[a+w*.4,0],[a+w*.2,Y1-Y0-40],[a,Y1-Y0-40]],'#ffffff22');g.strokeStyle='#fff6e2';g.lineWidth=lerp(40,28,m);g.strokeRect(a+16,16,w-32,Y1-Y0-74);line(a+10,390,a+w-10,390,'#fff6e2',22);const kx=d<0?w-20:-w+20;box(kx-9,400,18,80,'#f0c868',8);done()}
  // rèm san hô như trong giấc mơ đầu phim
  const gio=m*(.55+.45*sin(s.t*1.1));for(const d of[-1,1]){const bx=d<0?X0-120:X1+120,b=gio*90;at(bx,-40,0,-d,1);for(let i=0;i<3;i++){const x=-130+i*82,k=b*(.5+i*.32)+12*sin(s.t*1.3+i)*m;path(`M${x} -60H${x+112}Q${x+150+k*.5} 420 ${x+96+k} 930H${x-6+k*.7}Q${x+30+k*.3} 420 ${x} -60Z`,i%2?'#f29484':'#e8806e')}box(-170,-66,430,26,'#a8643a',10);done()}
  // bệ cửa: mũ phi hành đã tháo, cái cốc vẫn đứng yên
  box(230,Y1-4,1460,86,'#c98f5c',14);box(222,Y1-14,1476,56,'#f4cfa0',14);softShadow(560,Y1+14,110,15,.3);at(560,Y1-66,-.1,1.05);dot(0,0,78,SH.kem);clip(()=>g.arc(0,0,78,0,TAU),()=>{dot(62,30,92,'#dcb894');dot(-14,-12,78,SH.kem)});box(-84,-16,14,38,SH.red,6);path('M-20-77Q0-81 20-77L16-52Q0-56-16-52Z',SH.red);path('M-54-8C-54-48-30-52 8-52C48-52 64-44 64-4C64 38 44 46 8 46C-34 46-54 34-54-8Z','#1c1040');clip(()=>g.ellipse(6,-3,52,44,0,0,TAU),()=>{box(-60,-60,130,110,vgrad(-50,46,'#4a78b8','#a8cce8','#ffe2c4'));dot(-20,40,34,'#4aa878');dot(30,44,40,'#3f9a72')});oval(-38,-56,20,8,'#ffffffcc',-.6);done();cocSu(1370,Y1+8,.86,{});
  // một chiếc lá theo gió vào, đậu xuống bệ. Hết.
  if(h>0){const k=clamp(h/2.8),e=1-pow(1-k,2),lx=lerp(1120,960,e)+70*sin(k*9)*(1-k),ly=lerp(330,Y1-2,e);at(lx,ly,1.4*sin(k*8)*(1-k)+.12,1.25);path('M-34 4Q0-26 36-4Q4 22-34 4Z','#6fcf86');curve(-34,4,0,0,36,-4,'#3a9a62',4);done()}
  // hai cánh tay của chính bạn đẩy cửa, rồi buông
  const o=smooth((m-.62)/.38),r=smooth((s.t-.1)/.7);if(o<1)for(const d of[-1,1]){const x=960+d*lerp(70,470,m),y=lerp(560,520,m)+(1-r)*260+620*o;line(960+d*560,1420,x+d*30,y+90,SH.kemD,176);line(960+d*552,1410,x+d*28,y+84,SH.kem,146);line(x+d*52,y+132,x+d*36,y+96,SH.kemD,152);blob(x,y+20,80,SH.red,{t:0,amp:.03});for(let i=0;i<4;i++)line(x-48+i*32,y+6,x-52+i*34,y-62-8*sin(i*1.1),SH.red,30)}
  done();vignette(.14,'#2a2050')}
});

})();
