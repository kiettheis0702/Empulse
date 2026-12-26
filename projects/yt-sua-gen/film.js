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
// VẬT CHỦ ĐẠO của "sửa gene": bút đỏ (khăn quàng = mẩu dẫn đường), ô chữ A C G T, sợi xoắn, thang chữ phẳng,
// hồng cầu tròn/liềm, cô bệnh nhân, bàn tay của bạn, đội vá băng keo, lọ mực, máy đọc, sách sống, lòng nhân tế bào.
const KEM='#fff3dc',KEM2='#f1dcb4',KEM3='#d9bb86',MUC='#1d2d6b',MUC2='#121c4a',DO='#f23b3f',DO2='#b51a3c',DO3='#7d0f33',VANG='#ffc53d',VANG2='#e08a1a';
const CHM={A:'#17b59c',C:'#3b7cf5',G:'#8c5cf2',T:'#ff9d2b'},DOI={A:'T',T:'A',C:'G',G:'C'};
const chu4=i=>'ACGT'[floor(rand(i*1.37+2.1)*3.999)];                                     // chữ ngẫu nhiên cố định
const duoi=(n,m)=>((floor(n)%m)+m)%m;
// ==================== 1. Ô CHỮ ====================
// khối nhựa vuông có chữ, tâm ở (x,y), cạnh s. kieu: 'on' (màu thường) | 'sai' (đỏ) | 'mo' (xám) | 'vang'
function oChu(x,y,s,ch,o={}){const {kieu='on',rot=0,a=1,sx=1,sy=1}=o;if(s<=0||a<=0)return;const c=kieu==='sai'?DO:kieu==='mo'?'#b9b3c9':kieu==='vang'?VANG:CHM[ch]||'#7a86b8';
  g.save();if(a<1)fade(a);g.translate(x,y);if(rot)g.rotate(rot);g.scale(s/200*sx,s/200*sy);g.drawImage(layer('oc'+ch+kieu,240,240,()=>{box(22,28,196,196,dark(c,.42),38);box(22,14,196,192,c,38);box(36,26,168,60,lite(c,.24),28);box(22,120,196,86,alpha(dark(c,.3),.28),38);text(120,114,ch,134,{c:kieu==='vang'?MUC:'#ffffff',w:900})}),-120,-120);g.restore()}
// chữ mực in trên giấy (dùng cho trang sách nhìn xa)
const chuIn=(ch,c)=>layer('in'+ch+c,150,150,()=>text(75,80,ch,128,{c,w:900}));
// tờ bản thảo kín chữ, w×h
function to(x,y,w,rot=0,o={}){const {seed=0,h=1.36,c=KEM,a=1,sai=0}=o,k=duoi(seed,6);g.save();if(a<1)fade(a);g.translate(x,y);g.rotate(rot);const s=w/300;g.scale(s,s);g.drawImage(layer('to'+k+c+sai,316,300*h+16,()=>{box(8,12,300,300*h,'#2a174433',8);box(4,4,300,300*h,c,8);poly([[304,4+300*h-44],[304,4+300*h],[260,4+300*h]],dark(c,.12));
    const n=floor((300*h-50)/24);for(let i=0;i<n;i++)for(let j=0;j<16;j++){const q=chu4(k*97+i*17+j);if(sai&&i===5&&j===8){box(24+j*16.4,24+i*24,20,22,DO,4)}text(34+j*16.4,36+i*24,q,17,{c:sai&&i===5&&j===8?'#fff':mix(CHM[q],MUC,.45),w:800})}}),-154,-4-150*h);g.restore()}
// ==================== 2. SỢI ADN ====================
// sợi xoắn chạy theo đường cong f(u)->[x,y], u=0..1. Bỏ đoạn [cat-ho/2, cat+ho/2] khi bị cắt.
function soi(f,o={}){const {n=110,r=46,vong=7,ph=0,w=13,c1='#ff7da0',c2='#5fd4ff',a=1,u0=0,u1=1,bac=1,mau=1,toi}=o;if(u1<=u0)return;g.save();if(a<1)fade(a);const N=max(2,round(n*(u1-u0))),A=[],B=[],Z=[];
  for(let i=0;i<=N;i++){const u=lerp(u0,u1,i/N),p=f(u),q=f(u+.004),d=atan2(q[1]-p[1],q[0]-p[0])+PI/2,g1=u*vong*TAU+ph,k=cos(g1)*r;A.push([p[0]+cos(d)*k,p[1]+sin(d)*k]);B.push([p[0]-cos(d)*k,p[1]-sin(d)*k]);Z.push(sin(g1))}
  const net=(P,sau,c,W)=>{g.beginPath();let on=0;for(let i=0;i<N;i++){const z=(Z[i]+Z[i+1])/2*(P===A?1:-1);if((z<0)===sau){if(!on)g.moveTo(P[i][0],P[i][1]);g.lineTo(P[i+1][0],P[i+1][1]);on=1}else on=0}pen(c,W)};
  const t1=toi||dark(c1,.38),t2=toi||dark(c2,.38);net(A,true,t1,w);net(B,true,t2,w);
  if(bac){const L={A:[],C:[],G:[],T:[]};for(let i=1;i<N;i+=2){if(abs(cos(lerp(u0,u1,i/N)*vong*TAU+ph))<.22)continue;const ch=chu4(i+floor(u0*50)),m=[(A[i][0]+B[i][0])/2,(A[i][1]+B[i][1])/2];L[ch].push(A[i],m);L[DOI[ch]].push(m,B[i])}
    for(const k in L){g.beginPath();for(let i=0;i<L[k].length;i+=2){g.moveTo(...L[k][i]);g.lineTo(...L[k][i+1])}pen(mau?CHM[k]:toi||c1,w*.72)}}
  net(A,false,c1,w*1.12);net(B,false,c2,w*1.12);g.save();fade(.5);net(A,false,lite(c1,.5),w*.3);net(B,false,lite(c2,.5),w*.3);g.restore();g.restore()}
// thang chữ phẳng: hai mạch ghép cặp. x = tâm ô đầu, y = giữa. mo(i)=độ tách 0..1, kt(i)=kiểu ô trên, kd(i)=kiểu ô dưới, bo(i)=bỏ ô trên/dưới
function thang(x,y,s,seq,o={}){const {mo=()=>0,kt=()=>'on',kd=()=>'on',ho=s*1.5,boT=()=>0,boD=()=>0,c1='#ff7da0',c2='#5fd4ff',nh=0,duoiCo=1,ln=(i)=>0}=o,n=seq.length,yt=i=>y-s*.52-ho*mo(i)*.5+nh*sin(T*1.6+i*.35)+ln(i),yd=i=>y+s*.52+ho*mo(i)*.5+nh*sin(T*1.6+i*.35+.5)+ln(i);
  const day=(Y,b,c,d)=>{let on=0;g.beginPath();for(let i=0;i<n;i++){if(b(i)){on=0;continue}const X=x+i*s,yy=Y(i)+d*s*.6;if(!on){g.moveTo(X-s*.5,yy);on=1}g.lineTo(X,yy);g.lineTo(X+s*.5,yy)}g.save();g.translate(0,s*.05);pen(dark(c,.4),s*.3);g.restore();pen(c,s*.26);for(let i=0;i<n;i++)if(!b(i)){dot(x+i*s+s*.5,Y(i)+d*s*.6,s*.085,lite(c,.5))}};
  day(yt,boT,c1,-1);if(duoiCo)day(yd,boD,c2,1);
  for(let i=0;i<n;i++){if(!boT(i))oChu(x+i*s,yt(i),s*.98,seq[i],{kieu:kt(i)});if(duoiCo&&!boD(i))oChu(x+i*s,yd(i),s*.98,DOI[seq[i]]||'A',{kieu:kd(i)})}return{yt,yd}}
// ==================== 3. BÚT ĐỎ ====================
// Gốc ở giữa thân; chân chạm y=+206. nap=1 đậy nắp, 0 = tháo nắp lộ ngòi. keo=0..1 ngòi xòe thành kéo. khan = màu khăn (null = không)
function but(x,y,s=1,o={}){const {t=T,dir=1,rot=0,look=[.3,0],smile=.6,open=0,mood=0,shut,lid=0,nap=1,keo=0,khan=VANG,bay=1,lh,rh,buoc=0,chan=1,bep=0,san=1,ngoiVang=0,quang=0,mieng=1,hold,lot,duoiKhan=1}=o;
  at(x,y,rot,s*dir,s);if(chan&&san)softShadow(0,208,95,15,.35);const nd=sin(t*2.3)*2;
  if(chan)for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*32+(buoc?34*cos(w):0),fy=196-(buoc?max(0,sin(w))*30:0);limb(d*28,112,fx,fy-6,46,46,-d*.35,d>0?'#17204f':MUC,17);path(`M${fx-17} ${fy+10}q-3-22 16-22q26 2 34 22z`,'#ffffff');box(fx-19,fy+6,54,8,VANG,4)}
  // đuôi khăn bay phía sau
  if(khan&&duoiKhan){const f=bay*(10+10*sin(t*4)),K=dark(khan,.16);g.save();g.beginPath();g.moveTo(-44,52);g.bezierCurveTo(-96,40+f,-128,82-f,-186,58+f*1.4);g.lineTo(-180,100+f*1.4);g.bezierCurveTo(-130,120-f,-92,82+f,-44,94);g.closePath();fill(K);for(let i=0;i<6;i++){const u=.12+i*.145,X=lerp(-50,-178,u),Y=lerp(72,78,u)+sin(u*5+t*4)*7*bay;box(X-7,Y-9,13,18,Object.values(CHM)[i%4],3)}g.restore()}
  const L=lh||[-104,70+6*sin(t*2)],R=rh||[104,70+6*sin(t*2+1.2)];limb(-58,40,L[0],L[1],50,50,1,MUC,17);
  g.save();g.translate(0,112);g.scale(1+bep*.16,1-bep*.2);g.translate(0,-112+nd*(chan?0:1));
  // ngòi / kéo
  if(nap<1){const M=ngoiVang?'#ffd257':'#dfe6f7',M2=ngoiVang?'#c98a12':'#97a3c9';for(const d of[-1,1]){g.save();g.translate(0,-112);g.rotate(d*keo*.62);path(d<0?'M2 0L-34-8C-40-60-18-104 0-142L2-60Z':'M-2 0L34-8C40-60 18-104 0-142L-2-60Z',d<0?M:M2);g.restore()}dot(0,-122,12,DO3);dot(0,-122,6,M);box(-46,-128,92,26,DO3,8)}
  // thân
  path('M-64-104C-64-116 64-116 64-104V96C64 126 40 138 0 138C-40 138-64 126-64 96Z',DO);path('M22-112C52-112 64-110 64-104V96C64 126 40 138 4 138C30 120 36 60 22-112Z',DO2);box(-50,-96,15,150,lite(DO,.38),8);
  path('M-64 88C-30 100 30 100 64 88V104C30 116-30 116-64 104Z',KEM);path('M-64 104C-30 116 30 116 64 104V110C30 122-30 122-64 110Z',VANG);
  // nắp
  if(nap>0){g.save();const u=1-nap;g.translate(70*u,-150*u);g.rotate(u*1.1);g.save();fade(nap*3);path('M-70-72C-70-150-46-206 0-206C46-206 70-150 70-72Z',DO2);path('M14-204C52-196 70-140 70-72H30C40-120 34-170 14-204Z',DO3);box(-54,-150,15,64,lite(DO2,.3),8);box(-74,-82,148,20,VANG,9);box(-74,-70,148,8,VANG2,4);path('M30-176C52-176 56-164 56-150V-44C56-34 40-34 40-44V-140C40-152 30-156 24-160Z',VANG);dot(48,-46,11,VANG2);g.restore();g.restore()}
  // khăn quấn cổ
  if(khan){path('M-72 48C-40 66 40 66 72 48V82C40 102-40 102-72 82Z',khan);path('M-72 72C-40 92 40 92 72 72V82C40 102-40 102-72 82Z',dark(khan,.2));for(let i=0;i<5;i++)box(-52+i*23,66+5*cos((i-2)*.8)-6,11,17,Object.values(CHM)[(i+1)%4],3)}
  // mặt
  oval(-44,14,12,8,'#ff9a8a88');oval(44,14,12,8,'#ff9a8a88');eyes(2,-22,25,{gap:2.35,look,mood,shut:shut??blink(t,x*.01),lid,lidc:DO,bc:DO3});if(quang)for(const d of[-1,1])curve(2+d*29-18,8,2+d*29,20,2+d*29+18,8,'#7d2a6a',5*quang);if(mieng)mouth(2,20,30,{smile,open,c:DO3});if(lot)lot();
  g.restore();limb(58,40,R[0],R[1],50,50,-1,'#17204f',17);for(const p of[L,R]){dot(p[0],p[1],14,'#ffffff');dot(p[0]+3,p[1]+4,10,'#dfe4f5')}if(hold){g.save();g.translate(R[0],R[1]);hold();g.restore()}done()}
// bút tí hon để làm đám đông: vẽ sẵn vài dáng
const BUTM=[{look:[.6,.1],smile:.9},{look:[.2,.3],smile:.4,open:.5},{look:[.7,-.2],smile:1},{look:[.4,0],smile:-.2,mood:-.8}];
function butCon(x,y,s,i=0,o={}){const {rot=0,dir=1,khan=0,buoc=0}=o,k=duoi(i,4),b=duoi(buoc*6,6),kc=[VANG,'#35d6c0','#ff9ad0','#9ad0ff'][duoi(khan,4)];at(x,y,rot,s*dir,s);g.drawImage(layer('bc'+k+b+kc,420,520,()=>{const kt=T;T=k*.7;but(230,270,1.05,{...BUTM[k],t:1.2+b*.3,shut:0,buoc:b/6+.01,khan:kc,san:0,lh:[-96,20+20*sin(b)],rh:[100,30-20*sin(b)]});T=kt}),-230,-270);done()}
// ==================== 4. HỒNG CẦU ====================
// liem=0 tròn, 1 cong hình móc. bán kính gốc 80
function hongCau(x,y,s,o={}){const {liem=0,rot=0,mat=1,dau=liem,look=[.3,0],t=T,seed=0,nen=1,cuoi=.7}=o,N=30,P1=[];for(let i=0;i<N;i++){const h=i/N,a=-PI*.5+h*TAU,cx=cos(a)*82,cy=sin(a)*78;let X,Y;if(h<.5){const u=h*2,b=lerp(-1.95,1.95,u);X=-34+cos(b)*92;Y=sin(b)*104}else{const u=(h-.5)*2,b=lerp(1.95,-1.95,u);X=-58+cos(b)*64;Y=sin(b)*82}const k=clamp(liem*1.15-.15*sin(h*9+seed));P1.push([lerp(cx,X,k)+2.5*sin(t*3+h*TAU*2+seed)*(1-liem),lerp(cy,Y,k)])}
  at(x,y,rot,s,s*nen);g.save();g.translate(5,9);smoothPts(P1);fill('#7d0f33');g.restore();smoothPts(P1);fill(mix('#ef3350','#c9224a',liem));g.save();smoothPts(P1);g.clip();if(liem<1){g.save();fade(1-liem);oval(4,6,46,42,'#c41f46');oval(0,2,40,35,'#d92c4e');g.restore()}smoothPts(P1.map(([a,b])=>[a-7,b-9]));g.save();fade(.35);pen('#ff97a6',9);g.restore();g.restore();
  if(mat){const X=lerp(4,20,liem),r=lerp(15,12.5,liem);eyes(X,-8,r,{gap:lerp(2.5,2.1,liem),look,mood:dau>.4?1.6:0,bc:'#5c0a26',shut:dau>.7?(frac(t*.5+seed)<.55?.72:.2):undefined,seed});mouth(X,22,24,{smile:lerp(cuoi,-.9,clamp(dau)),c:'#5c0a26'})}done()}
// ==================== 5. CÔ BỆNH NHÂN & BÀN TAY ====================
const DA='#a8623f',DA2='#86482f';
// bán thân, gốc ở cằm. dau=0..1 mức đau, ngu = nhắm mắt
function coAy(x,y,s,o={}){const {rot=0,dir=1,dau=0,ngu=0,look=[.2,0],smile=.6,ao='#8fe3cf',t=T,mo=0,than=1}=o;at(x,y,rot,s*dir,s);const th=sin(t*1.5)*3;
  for(const [a,b,r] of[[-120,-150,78],[-150,-70,66],[122,-150,78],[150,-70,66],[-70,-232,80],[70,-232,80],[0,-255,86],[-130,0,52],[130,0,52]])dot(a,b+th*.4,r,'#2b1640');for(let i=0;i<14;i++){const a=rand(i)*TAU,q=120+50*rand(i+4);ring(cos(a)*q,-120+sin(a)*q*.95,18+10*rand(i),'#432558',6,a,a+3.4)}
  if(than){path(`M-190 320C-200 150-120 ${96+th} -50 ${84+th}H50C120 ${96+th} 200 150 190 320Z`,ao);path(`M40 ${84+th}C120 ${96+th} 200 150 190 320H90C110 210 96 120 40 ${84+th}Z`,dark(ao,.16));for(let i=0;i<12;i++)dot(-150+(i%6)*58+(i>5?28:0),190+floor(i/6)*62+th,7,'#ffffffaa');path(`M-52 ${84+th}Q0 ${140+th} 52 ${84+th}L40 ${70+th}H-40Z`,'#ffffff')}
  box(-36,10,72,90+th,DA2,24);path('M-104-120C-108-10-60 40 0 40C60 40 108-10 104-120C100-200-100-200-104-120Z',DA);path('M40-176C90-160 106-130 104-120C108-10 60 40 0 40C70 10 84-90 40-176Z',DA2);dot(-106,-78,21,DA);dot(106,-78,21,DA2);dot(-108,-50,8,VANG);dot(108,-50,8,VANG);
  path('M-106-128C-90-196 90-196 106-128C80-164-80-164-106-128Z','#ff5a6e');path('M-108-134C-96-214 96-214 108-134C90-176-90-176-108-134Z','#ff7d6b');for(let i=0;i<7;i++)dot(-78+i*26,-176+abs(i-3)*7-6,6,'#ffe08a');
  oval(-62,-44,18,11,'#ff7a7a66');oval(62,-44,18,11,'#ff7a7a66');
  if(ngu||dau>.6){for(const d of[-1,1]){if(ngu)curve(d*42-22,-80,d*42,-64,d*42+22,-80,'#2b1640',7);else{line(d*42-20*d,-92,d*42+14*d,-80,'#2b1640',7);line(d*42+14*d,-80,d*42-20*d,-66,'#2b1640',7)}curve(d*42-24,-118+(dau>.6?-d*0:0),d*42,-128,d*42+24,-118+(dau>.6?-10*0:0),'#2b1640',7)}}else eyes(0,-80,21,{gap:4,look,mood:dau*2+.6,bc:'#2b1640',lid:mo});
  path('M-6-56Q-14-34 4-34',DA2,6);if(dau>.6){at(0,-4);path('M-30 6C-24-14 24-14 30 6C24 20-24 20-30 6Z','#5a1630');box(-22,-6,44,9,'#fff',4);done()}else mouth(0,-10,44,{smile,open:o.open||0,c:'#5a1630'});if(dau>.3)for(let i=0;i<3;i++){const q=frac(t*.7+i*.33);g.save();fade(sin(q*PI));oval(-86+i*84,-150+q*70,6,10,'#a6ecff');g.restore()}done()}
// bàn tay của "bạn": gốc ở cổ tay, ngón hướng lên (-y). dang: 'mo' xòe, 'cam' nắm hờ, 'chi' chỉ
function tayBan(x,y,s,rot=0,o={}){const {dir=1,dang='mo',gang=0,da='#e8a272',tay=MUC,dai=520}=o,D=gang?'#7fd6ee':da,D2=dark(D,.2),D3=lite(D,.22);at(x,y,rot,s*dir,s);
  path(`M-74 40L-104 ${dai}H104L74 40Z`,tay);path(`M20 40L40 ${dai}H104L74 40Z`,dark(tay,.25));box(-84,18,168,56,gang?lite(D,.25):KEM,20);box(20,18,64,56,gang?D2:KEM2,20);
  const F=dang==='mo'?[[-52,-96,-78,-196],[-18,-110,-26,-232],[18,-108,26,-226],[50,-92,72,-184]]:dang==='chi'?[[-52,-96,-60,-250],[-18,-104,-22,-126],[18,-100,18,-122],[48,-88,52,-108]]:[[-50,-94,-70,-150],[-18,-106,-24,-172],[18,-104,22,-168],[50,-90,64,-140]];
  F.forEach(([a,b,c,d],i)=>{line(a,b,c,d,i>1?D2:D,36);line(a,b,c,d,D,30)});path('M-72 30C-86-40-80-112-46-120H46C82-112 84-40 72 30Q0 50-72 30Z',D);path('M30-120H46C82-112 84-40 72 30Q50 40 20 40C50-10 50-70 30-120Z',D2);const th=dang==='cam'?[-104,-96]:[-134,-92];curve(-52,-8,-96,-26,th[0],th[1],D,38);F.forEach(([a,b,c,d])=>dot(c,d,9,D3));path('M-40-50Q-10-20 34-40',D2,5);done()}
// ==================== 6. ĐỘI VÁ, LỌ MỰC, MÁY ĐỌC ====================
const KEO=['#38c7f0','#ffb02e','#a57cff','#5fdc8a'];
// thợ vá: cuộn băng keo có chân. Gốc giữa thân, chân chạm y=+128. keoDai=[u,v] kéo băng tới điểm đó (tọa độ riêng)
function tho(x,y,s,o={}){const {i=0,t=T,dir=1,rot=0,look=[.3,0],smile=.6,open=0,mood=0,buoc=0,lh,rh,bang,den=1,san=1,quay=0}=o,c=KEO[duoi(i,4)];at(x,y,rot,s*dir,s);if(san)softShadow(0,130,80,13,.3);
  for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*26+(buoc?30*cos(w):0),fy=118-(buoc?max(0,sin(w))*26:0);limb(d*24,62,fx,fy,34,34,-d*.4,'#2b2350',14);path(`M${fx-15} ${fy+10}q-2-20 15-20q22 2 29 20z`,'#ff7a45')}
  const L=lh||[-104,20+6*sin(t*2.2+i)],R=rh||[104,20+6*sin(t*2.2+i+1)];limb(-66,8,L[0],L[1],42,42,1,'#2b2350',14);if(bang){g.beginPath();g.moveTo(-10,-86);g.lineTo(bang[0],bang[1]-15);g.lineTo(bang[0],bang[1]+15);g.lineTo(30,-60);g.closePath();g.save();fade(.85);fill(lite(c,.3));g.restore()}
  dot(4,6,88,dark(c,.4));dot(0,0,88,c);for(let j=0;j<4;j++)ring(0,0,84-j*6,j%2?lite(c,.18):dark(c,.12),3);for(let j=0;j<9;j++)line(cos(j*.7+quay)*62,sin(j*.7+quay)*62,cos(j*.7+quay)*86,sin(j*.7+quay)*86,alpha('#ffffff',.25),4);dot(0,0,62,'#b98a4c');dot(0,0,56,'#ffe3b3');path('M24-50C66-30 66 36 20 52C44 20 44-20 24-50Z','#eec48a');
  eyes(0,-12,17,{gap:2.5,look,mood,bc:'#3a2352',shut:blink(t,i*3)});mouth(0,18,28,{smile,open,c:'#3a2352'});if(den){path('M-62-56Q0-96 62-56L58-42Q0-80-58-42Z','#2b2350');dot(0,-78,17,'#fff6c8');ring(0,-78,17,'#ff7a45',6)}
  limb(66,8,R[0],R[1],42,42,-1,'#2b2350',14);dot(L[0],L[1],12,'#fff');dot(R[0],R[1],12,'#fff');done()}
// thợ chép: lọ mực đeo kính, tay cầm bút lông. Chân y=+150
function loMuc(x,y,s,o={}){const {t=T,dir=1,rot=0,look=[.3,.3],lh,rh,smile=.4,open=0,long=1}=o;at(x,y,rot,s*dir,s);softShadow(0,152,110,15,.3);for(const d of[-1,1]){limb(d*40,110,d*42,142,20,20,1,'#2b2350',14);oval(d*48,148,24,10,'#2b2350')}
  const L=lh||[-130,40+5*sin(t*2)],R=rh||[130,20+5*sin(t*2+1)];limb(-88,30,L[0],L[1],50,50,1,'#2b2350',14);
  path('M-52-92C-52-70-108-52-108 0V84C-108 116-84 126-56 126H56C84 126 108 116 108 84V0C108-52 52-70 52-92Z','#bfe6ff');path('M-94 6C-60-8-30 14 0 4C40-8 60 12 94 2V82C94 104 78 112 56 112H-56C-78 112-94 104-94 82Z','#2f3f9e');path('M40 4C60 0 80 6 94 2V82C94 104 78 112 56 112H20C50 90 54 50 40 4Z','#222f7d');box(-60,-124,120,40,VANG2,12);box(-60,-124,120,16,VANG,8);path('M-84-10C-76-34-60-46-46-54',"#ffffff",10);
  for(const d of[-1,1]){dot(d*36,26,31,'#ffffff22');eye(d*36,26,23,{look,shut:blink(t,5)});ring(d*36,26,31,VANG,7)}line(-7,24,7,24,VANG,7);mouth(0,72,34,{smile,open,c:'#0f1746'});
  limb(88,30,R[0],R[1],50,50,-1,'#2b2350',14);dot(L[0],L[1],13,'#fff');if(long){at(R[0],R[1],.5);path('M0 34L-5 0L5 0Z',MUC2);path('M0 6C-40-40-34-130 10-190C40-140 34-50 0 6Z','#ffffff');path('M0 6C20-50 30-130 10-190C40-140 34-50 0 6Z','#cfd8f5');line(0,10,8,-160,'#9fb0dd',4);done()}dot(R[0],R[1],13,'#fff');done()}
// máy đọc: kẹp trên sợi, một mắt to, nhả dải giấy. Gốc = chỗ kẹp sợi
function mayDoc(x,y,s,o={}){const {t=T,mat=1,hong=0,giay=0,seed=0,look=[.6,.3]}=o,q=hong?0:sin(t*14)*3;at(x,y+q*.4,hong*.12,s);if(giay>0){g.save();const L=giay;g.beginPath();g.moveTo(-60,-120);for(let i=1;i<=16;i++){const u=i/16;g.lineTo(-60-L*u,-120-60*sin(u*PI)*.8+16*sin(u*9-t*3)*u)}pen(dark(KEM,.2),42);pen(KEM,36);for(let i=1;i<floor(L/34);i++){const u=i*34/L;box(-60-L*u-8,-120-60*sin(u*PI)*.8+16*sin(u*9-t*3)*u-11,15,22,Object.values(CHM)[floor(rand(i+seed)*4)],3)}g.restore()}
  path('M-120-10C-130-120-70-170 0-170C80-170 134-116 122-10Z','#ff9640');path('M30-168C96-158 132-104 122-10H50C76-60 70-130 30-168Z','#d9651f');path('M-112 26C-110 84-60 108 0 108C64 108 112 82 114 26Z','#e8702a');path('M40 104C84 94 112 70 114 26H60C66 60 60 84 40 104Z','#b94c14');box(-134,-22,268,18,'#2b2350',9);box(-128,20,256,16,'#2b2350',8);for(let i=0;i<4;i++)dot(-84+i*56,72,8,'#ffd9a8');
  dot(10,-88,50,'#2b2350');eye(10,-88,40,{look,shut:hong?.6:blink(t,seed)});if(hong)curve(-30,-134,10,-120,52,-140,'#2b2350',10);for(let i=0;i<3;i++){at(-90+i*18,-150,0);dot(0,0,8,hong?'#5a3a5a':[DO,'#7dffb0',VANG][duoi(t*4+i,3)]);done()}done()}
// ==================== 7. SÁCH SỐNG (nhiễm sắc thể) ====================
function sach(x,y,s,o={}){const {c='#ff7da0',t=T,rot=0,so='',mat=1,look=[.2,.1],buoc=0,cao=1,dir=1,chan=1,seed=0,smile=.6}=o,h=190*cao;at(x,y,rot,s*dir,s);if(chan)for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*26+(buoc?22*cos(w):0),fy=36-(buoc?max(0,sin(w))*18:0);limb(d*24,-4,fx,fy,24,24,-d*.4,'#2b2350',12);oval(fx+6,fy+4,18,9,'#2b2350')}
  box(-60,-h+8,132,h,dark(c,.45),12);box(46,-h+10,20,h-14,KEM,4);for(let i=0;i<4;i++)line(50+i*5,-h+14,50+i*5,-8,KEM3,1.5);box(-66,-h,118,h,c,12);box(-66,-h,22,h,dark(c,.22),12);box(-34,-h+18,74,10,alpha('#ffffff',.55),5);box(-34,-22,74,8,alpha('#ffffff',.35),4);
  // hai cánh X: gợi hình nhiễm sắc thể trên bìa
  if(cao>.8&&!mat){line(-22,-h*.74,28,-h*.3,'#ffffffcc',13);line(28,-h*.74,-22,-h*.3,'#ffffffcc',13)}if(mat){eyes(4,-h*.55,15,{gap:2.5,look,shut:blink(t,seed)});mouth(4,-h*.55+28,24,{smile})}if(so)text(4,-h*.2,so,34,{c:'#fff',qa:false});done()}
// sách mở lớn: gốc giữa gáy, mép dưới y=0; w = nửa bề ngang
function sachMo(x,y,w,o={}){const {h=w*.72,lat=0,chuTrang=1,seed=0,bia='#b51a3c'}=o;at(x,y);path(`M${-w-24} ${-h+18}Q${-w*.5} ${-h-30} 0 ${-h+26}Q${w*.5} ${-h-30} ${w+24} ${-h+18}V26Q${w*.5} -20 0 30Q${-w*.5} -20 ${-w-24} 26Z`,bia);for(let k=3;k>=0;k--){const e=k*6;path(`M${-w-e} ${-h-4}Q${-w*.5} ${-h-56} 0 ${-h+8}Q${w*.5} ${-h-56} ${w+e} ${-h-4}V${6}Q${w*.5} -44 0 14Q${-w*.5} -44 ${-w-e} 6Z`,k?(k%2?KEM3:KEM2):KEM)}
  path(`M0 ${-h+8}Q${w*.12} ${-h-24} ${w*.24} ${-h-34}V-30Q${w*.1} -14 0 14Z`,alpha('#7a4a1a',.16));path(`M0 ${-h+8}Q${-w*.12} ${-h-24} ${-w*.24} ${-h-34}V-30Q${-w*.1} -14 0 14Z`,alpha('#7a4a1a',.1));
  if(chuTrang){const n=9,m=11;for(const d of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=(j+1)/(m+1),X=d*w*(.08+.86*u),yy=-h*.86+i*h*.092-28*sin(u*PI)*.9,q=chu4(seed+i*31+j*7+(d>0?500:0));g.drawImage(chuIn(q,mix(CHM[q],MUC,.45)),X-h*.045,yy-h*.045,h*.09,h*.09)}}
  if(lat>0&&lat<1){const a=lat*PI,X=cos(a)*w,Y=-sin(a)*h*.3;path(`M0 ${-h+8}Q${X*.5} ${-h-50+Y} ${X} ${-h-4+Y}V${6+Y}Q${X*.5} ${-40+Y} 0 14Z`,lat<.5?'#fffaf0':KEM2)}done()}
// ==================== 8. BỐI CẢNH ====================
// lòng nhân tế bào: rừng sợi treo. bo = bảng màu [xa,giữa,gần], dx để trôi thị sai
const BO={ngoc:['#0a4a5c','#0e7a80','#2fc3a6','#0b3350'],tim:['#2a1466','#4b22a0','#8a4be0','#1b0d4a'],dem:['#0d1440','#1b2a78','#3454c4','#0a0f30'],do:['#4a0c2e','#8c1838','#e0483f','#2e0720'],mat:['#8a4a10','#d98a1c','#ffd15c','#5c2c10']};
function trongNhan(bo='ngoc',o={}){const {dx=0,dy=0,t=T,gan=1,lo=1}=o,[c0,c1,c2,c3]=BO[bo];bg(c0,mix(c0,c1,.6),c1);glow(960,420,900,c2,.42);
  const rung=(k,n,c,w,r,sp)=>{const key='rung'+bo+k,WW=2600;const im=layer(key,WW,1300,()=>{for(let i=0;i<n;i++){const x=rand(k*50+i)*WW,a=80+240*rand(k*70+i),y0=-60+500*rand(i*3+k);for(const q of[-WW,0,WW]){g.beginPath();g.moveTo(x-a+q,-80);g.bezierCurveTo(x-a*2+q,y0+500,x+a*1.6+q,y0+300,x+a+q,y0+900*rand(i+9*k)+300);g.bezierCurveTo(x+a*.4+q,y0+1300,x-a*1.4+q,1100,x-a+q,1400);pen(dark(c,.2),w);pen(c,w*.72);g.setLineDash([w*.5,w*.9]);pen(alpha(lite(c,.35),.55),w*.3);g.setLineDash([])}}});const X=-(((dx*sp+300)%WW)+WW)%WW;g.drawImage(im,X,-110-dy*sp);if(X+WW<W+10)g.drawImage(im,X+WW,-110-dy*sp)};
  g.save();fade(.5);rung(1,16,mix(c1,c2,.25),26,0,.2);g.restore();
  if(lo)for(let i=0;i<5;i++){const x=((i*470-dx*.3)%2350+2350)%2350-200,y=130+60*sin(i*2);oval(x,y,74,50,mix(c1,c0,.5));oval(x,y,50,32,lite(c2,.5));oval(x,y,34,20,'#fffbe0')}
  g.save();fade(.8);rung(2,11,mix(c1,c2,.55),40,0,.5);g.restore();motes(26,{c:[lite(c2,.5),'#ffffff'],r:6,a:.5})}
function ganNhan(bo='ngoc',o={}){const {dx=0,tren=1}=o,c=BO[bo][3];for(let i=0;i<4;i++){const x=((i*640-dx*1.6)%2560+2560)%2560-300;g.beginPath();g.moveTo(x-260,1160);g.bezierCurveTo(x-120,900,x+60,900+40*sin(i*3),x+240,1160);pen(c,64);pen(mix(c,BO[bo][1],.35),30)}if(tren)for(let i=0;i<3;i++){const x=((i*860-dx*1.4+200)%2580+2580)%2580-300;g.beginPath();g.moveTo(x-280,-90);g.bezierCurveTo(x-100,110,x+80,90+30*sin(i),x+260,-90);pen(c,58)}}
// tòa soạn đêm: phòng làm việc nhìn từ mắt bạn. sang 0..1 = đèn đã bật
function toaSoan(o={}){const {sang=1,ban=1,mua=1}=o;g.drawImage(layer('toasoan',W,H,()=>{bg('#141c4f','#22306f','#2c3c86');
    for(let i=0;i<9;i++)box(0,60+i*92,W,3,'#ffffff08');
    // cửa sổ lớn nhìn ra thành phố
    box(560,70,800,560,'#0d1438',18);clip(()=>g.rect(580,90,760,520),()=>{box(560,70,800,560,vgrad(90,610,'#2b1b6b','#7a3a9a','#ff8a6a'));dot(1180,210,62,'#ffe9b8');dot(1160,196,50,'#fff6dc');g.save();g.translate(480,-250);g.scale(.52,.9);city(960,{c:'#2a1e62',n:14,h:420,seed:5,t:0,lit:.4});g.restore();g.save();g.translate(540,-60);g.scale(.45,.9);city(760,{c:'#1a1448',n:9,h:260,seed:9,t:0,lit:.5});g.restore()});for(const x of[765,955,1145])box(x-5,90,10,520,'#0d1438');box(580,345,760,10,'#0d1438');box(540,622,840,26,'#3b4c9c',6);
    // tủ hồ sơ trái
    for(let i=0;i<3;i++){box(36,250+i*150,300,142,'#3a4a9a',10);box(36,250+i*150,300,26,'#4b5db4',10);box(136,310+i*150,100,16,VANG,8);box(150,350+i*150,72,34,KEM,4)}for(let i=0;i<6;i++)box(60+i*42,150+rand(i)*40,34,100-rand(i)*40,[DO,'#17b59c',VANG,'#8c5cf2','#ff9d2b','#3b7cf5'][i],4);
    // bảng ghim phải
    box(1450,120,420,430,'#a8683a',12);box(1466,136,388,398,'#d99a5c',6);for(let i=0;i<6;i++){at(1545+(i%3)*112,235+floor(i/3)*170,(rand(i)-.5)*.3,.34);const kc=i;box(-120,-150,240,300,i%3===1?'#cfe8ff':KEM,8);for(let j=0;j<7;j++)box(-90,-110+j*34,180*(.5+.5*rand(kc*9+j)),14,i===4&&j===2?DO:'#9aa4c8',7);done();dot(1545+(i%3)*112,235+floor(i/3)*170-46,9,i%2?DO:VANG)}
    // ống thư khí nén trên trần
    for(const y of[30]){box(0,y-20,W,40,'#c98a3a');box(0,y-20,W,12,'#ffd08a');for(let i=0;i<8;i++)box(i*260+60,y-28,30,56,'#8f5a1c',6)}
  }),0,0);
  if(mua)motes(18,{c:['#ffe9b8'],r:4,a:.35});
  if(ban){box(-10,800,W+20,300,vgrad(800,1080,'#a3573a','#6a2f3c'));box(-10,800,W+20,18,'#d98a5c');for(let i=0;i<6;i++)box(rand(i)*1700,850+i*36,260+200*rand(i+3),5,'#00000018',3)}
  if(sang<1)dim(.55*(1-sang),'#0a0f38')}
function denBan(x,y,s,on=1){at(x,y,0,s);if(on>0){g.save();fade(on*.5);poly([[116,-300],[250,-240],[560,30],[-60,30]],lgrad(180,-280,240,40,'#fff2b0','#fff2b000'));g.restore();glow(190,-250,300*on,'#ffdf7a',.6)}oval(0,6,110,24,MUC2);oval(0,-4,110,24,'#17b59c');line(0,-10,-60,-190,VANG,16);line(-60,-190,80,-330,VANG,16);dot(-60,-190,18,VANG2);at(120,-318,.62);path('M-70 40C-70-40-30-70 0-70C30-70 70-40 70 40Z','#17b59c');path('M20-68C50-56 70-30 70 40H34C44 0 40-40 20-68Z','#0f8576');oval(0,42,70,18,on>.3?'#fff6c4':'#2a3a7a');done();done()}
// phòng bệnh ban đêm / ban ngày
function phongBenh(ng=0,o={}){const c1=mix('#1a2463','#ffd9c2',ng),c2=mix('#34398c','#ffeede',ng);bg(c2,c1);const w1=mix('#0d1440','#9fe2f5',ng);box(1180,110,520,430,mix('#101846','#ffffff',ng),16);box(1200,130,480,390,vgrad(130,520,w1,mix('#4a2f86','#ffe7b0',ng)));if(ng<.5){for(let i=0;i<14;i++)dot(1210+460*rand(i),140+240*rand(i+7),2.5,'#fff');dot(1580,220,38,'#ffe9b8')}else sun(1560,240,44);clip(()=>g.rect(1200,130,480,390),()=>{hills(470,mix('#1c1c58','#7fd0a0',ng),{seed:3,amp:24})});box(1434,130,12,390,mix('#101846','#ffffff',ng));box(1160,530,560,22,mix('#4a56a8','#ffffff',ng),8);
  box(-20,820,W+40,300,mix('#141a4c','#f0b9a0',ng));box(-20,820,W+40,14,mix('#3c489c','#fff',ng))}

// ==== src/05-vat2.js
// VẬT CHỦ ĐẠO, PHẦN HAI: chữ T đỏ có mặt, đèn lồng, hạc giấy, nôi, lồng kính, muỗi, kệ sách, heo, cà chua, đồng hồ, bàn chân.
// đổi pha bên trong một cảnh: B trượt vào che A
function doi(k,A,B,kieu='ngang',x=960,y=540){if(k<=0){g.save();A();g.restore();return}if(k>=1){g.save();B();g.restore();return}const e=inOut(k);g.save();if(kieu==='ngang')g.translate(-W*.3*e,0);else if(kieu==='doc')g.translate(0,-H*.3*e);A();g.restore();g.save();g.beginPath();
  if(kieu==='ngang'){g.rect(W*(1-e),0,W*e+9,H);g.clip();g.translate(W*.3*(1-e),0)}else if(kieu==='doc'){g.rect(0,H*(1-e),W,H*e+9);g.clip();g.translate(0,H*.3*(1-e))}else{g.arc(x,y,max(.01,1300*e),0,TAU);g.clip()}B();g.restore()}
// chữ sai: khối T đỏ có mắt hai bên thân chữ, có tay chân. chân chạm y=+168
function chuT(x,y,s,o={}){const {rot=0,dir=1,look=[.3,0],mood=0,smile=.2,open=0,lh,rh,chan=1,buoc=0,shut,kieu='sai',sx=1,san=1,tay=1}=o,c='#5a0f22';at(x,y,rot,s*dir*sx,s);if(chan&&san)softShadow(0,170,95,13,.32);
  if(chan)for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*40+(buoc?32*cos(w):0),fy=160-(buoc?max(0,sin(w))*26:0);limb(d*40,90,fx,fy-4,38,38,-d*.35,c,15);oval(fx+7,fy+2,22,11,c)}
  const L=lh||[-128,40+6*sin(T*2)],R=rh||[128,40+6*sin(T*2+1)];if(tay)limb(-88,8,L[0],L[1],44,44,1,c,15);oChu(0,0,200,'T',{kieu});eyes(0,20,18,{gap:5.7,look,mood,shut:shut??blink(T,x*.013),bc:c});mouth(0,72,34,{smile,open,c});
  if(tay){limb(88,8,R[0],R[1],44,44,-1,c,15);dot(L[0],L[1],13,'#fff');dot(R[0],R[1],13,'#fff')}done()}
// đèn lồng giấy có hồng cầu bên trong. sang 0..1
function denLong(x,y,s,sang=1,o={}){const {rot=0,mat=1,seed=0,buon=0}=o;if(sang>0)glow(x,y,190*s*(.8+.2*sang),'#ffb84a',.75*sang);at(x,y,rot,s);line(0,-96,0,-132,'#5a2a3a',5);path('M-52-84C-96-60-96 56-52 82H52C96 56 96-60 52-84Z',mix('#5a4a8a','#ffb23d',sang));path('M-18-84C-30-40-30 40-18 82H18C30 40 30-40 18-84Z',mix('#6d5ba0','#ffe08a',sang));for(const y of[-44,0,42])curve(-80+abs(y)*.18,y,0,y+13,80-abs(y)*.18,y,alpha(mix('#3a2c66','#e0741f',sang),.55),4);box(-46,-98,92,18,'#7a2a3a',6);box(-46,78,92,16,'#7a2a3a',6);for(let i=-2;i<=2;i++)line(i*14,94,i*15+4*sin(T*3+i+seed),124,'#f2557c',5);if(mat){eyes(0,-6,13,{gap:2.7,look:[.1,.1],shut:sang<.4?1:blink(T,seed),bc:'#7a2a1a',mood:buon});mouth(0,22,24,{smile:buon?-.4:.8,c:'#7a2a1a'})}done()}
// hạc giấy
function hac(x,y,s,o={}){const {rot=0,dir=1,vo=0,c='#ffffff',bong=1}=o,w=vo?sin(T*5)*vo:0;at(x,y,rot,s*dir,s);if(bong)softShadow(0,70,110,14,.35);poly([[-30,20],[-150,-60],[-20,-10]],dark(c,.22));poly([[20,10],[120,-96],[60,30]],dark(c,.12));poly([[120,-96],[158,-74],[112,-76]],c);poly([[-60,20],[60,20],[0,70]],dark(c,.1));poly([[-44,22],[10,22],[-34+20*w,-120-40*w]],c);poly([[0,22],[48,22],[26+20*w,-140-40*w]],dark(c,.17));poly([[-60,20],[0,20],[0,70]],c);done()}
// nôi: không vẽ mặt trẻ, chỉ có chăn và mũ len
function noi(x,y,s,o={}){const {c='#ffc46b',ch='#8fe3cf',mu='#f2557c',lac=0,bong=0}=o;at(x,y,.05*sin(T*1.6+x)*lac,s);if(bong){path('M-150-20H150L118 96H-118Z',bong);path('M-150-20C-160-150-40-170-20-20Z',bong);for(const d of[-1,1])path(`M${d*110} 96Q${d*150} 140 ${d*170} 128`,bong,14);line(-130,140,130,140,bong,12);done();return}softShadow(0,146,170,18,.35);curve(-160,118,0,176,160,118,dark(c,.45),16);for(const d of[-1,1])line(d*96,90,d*110,134,dark(c,.4),16);path('M-138-40C-160-150-30-190-10-40Z',dark(c,.2));oval(-74,-52,52,40,'#fff6e4');oval(-78,-64,37,34,mu);path('M-114-58C-100-44-56-44-42-58L-44-44C-60-32-96-32-112-44Z',lite(mu,.35));for(let i=0;i<3;i++)curve(-100+i*16,-90,-92+i*14,-70,-98+i*18,-52,dark(mu,.18),4);dot(-78,-104,14,'#fff');path('M-60-40C-20-92 110-86 140-36V0H-60Z',ch);path('M40-72C90-74 128-60 140-36V0H60Z',dark(ch,.16));path('M-152-36H152L118 98H-118Z',c);path('M60-36H152L118 98H40Z',dark(c,.16));box(-160,-46,320,24,lite(c,.3),12);for(let i=0;i<4;i++)spark(-84+i*56,34,15,'#fff3c4');done()}
// lồng kính sơ sinh
function longKinh(x,y,s,o={}){const {khoi=0,den=1}=o;at(x,y,0,s);softShadow(0,330,420,30,.45);box(-330,110,660,150,'#dfe8ff',22);box(-330,110,660,40,'#b8c6f2',16);box(-300,176,150,54,'#22306f',10);for(let i=0;i<3;i++)dot(-60+i*46,203,13,[DO,'#6bffc0',VANG][i]);for(const d of[-1,1]){box(d*250-14,250,28,70,'#8fa0d8');dot(d*250,324,20,'#22306f')}
  if(den)glow(0,-20,420,'#ffd98a',.5*den);oval(0,92,250,30,'#ffffff');oval(-120,60,70,40,'#fff6e4');oval(-128,40,46,44,'#7ad0f5');path('M-172 48C-156 66-100 66-84 48L-86 64C-104 80-152 80-170 64Z','#d5f1ff');for(let i=0;i<3;i++)curve(-156+i*20,8,-148+i*18,34,-154+i*22,54,'#4aa8d8',5);dot(-128,-10,16,'#fff');path('M-90 80C-60-6 150 0 210 86Q60 112-90 80Z','#8fe3cf');path('M60 22C130 22 180 50 210 86Q150 100 90 96Z','#6cc7b2');for(let i=0;i<5;i++)spark(-30+i*44,58+8*(i%2),11,'#ffffff');
  if(khoi>0)for(let i=0;i<16;i++){const q=frac(i/16+T*.05),a=i*2.4+T*.3;g.save();fade(.34*khoi);blob(cos(a)*230*(.4+q),20+sin(a*1.3)*80,54+40*q,i%2?'#9a4be0':'#c46bf0',{seed:i});g.restore()}
  path('M-320 112V-60C-320-190 320-190 320-60V112Z','#cfeaff38');path('M-320 112V-60C-320-190 320-190 320-60V112','#e8f6ff',12);path('M-270 60V-50C-268-110-200-128-150-134','#ffffff',11);for(const d of[-1,1]){ring(d*160,60,58,'#ffffffbb',9)}done()}
// muỗi
function muoi(x,y,s,o={}){const {dir=1,rot=0,say=0}=o,w=sin(T*60+x);at(x,y,rot,s*dir,s);for(const d of[-1,1])oval(-10+d*8,-46-10*w*d,20,54,'#d8e6ff88',d*.5-.3);for(let i=0;i<3;i++)curve(-6+i*12,12,-24+i*22,44,-34+i*28,80+5*sin(T*9+i),'#2b1640',4);path('M-96 30C-60-10-16-20 10-8L8 18C-24 22-60 40-96 30Z','#4a2c66');for(let i=0;i<3;i++)line(-28-i*19,4+i*6,-24-i*19,26+i*3,'#c9b6e8',7);dot(18,0,22,'#5a3a7a');dot(44,-4,17,'#5a3a7a');line(56,4,100,26,'#2b1640',5);eyes(46,-8,8,{gap:2,look:[.6,.3],mood:say?0:-1.3,shut:say?.7:0,bc:'#1b0b3a'});done()}
// kệ sách nhìn thẳng, lưu sẵn. bang = bảng màu, w×h
function keSach(x,y,key,w,h,o={}){const {bang=['#22306f','#2f3f8c','#1b2658','#3a4a9a'],go='#101846',hang=5,seed=0,a=1,s=1}=o;g.save();if(a<1)fade(a);g.drawImage(layer('ke'+key,w,h,()=>{box(0,0,w,h,go);const rh=h/hang;for(let r=0;r<hang;r++){let X=10,i=0;while(X<w-20){const bw=18+26*rand(seed+r*41+i),bh=rh*(.52+.34*rand(seed+r*17+i*3)),c=bang[floor(rand(seed+i*7+r*3)*bang.length*.999)];box(X,(r+1)*rh-14-bh,bw-3,bh,c,3);box(X+3,(r+1)*rh-14-bh+bh*.16,bw-9,6,'#ffffff2c');if(rand(i+r)>.6)box(X+3,(r+1)*rh-14-bh*.3,bw-9,10,'#ffffff20');X+=bw;i++;if(rand(seed+i*5+r)>.93)X+=26}box(0,(r+1)*rh-14,w,14,lite(go,.12))}}),x,y,w*s,h*s);g.restore()}
// chú heo tròn. gốc giữa thân, chân chạm y=+190
function heo(x,y,s,o={}){const {dir=1,look=[.3,0],smile=.7,khoa=0,buoc=0,open=0}=o;at(x,y,0,s*dir,s);softShadow(0,192,230,20,.35);for(const [q,d]of[[-110,1],[90,1],[-70,0],[130,0]]){const w=buoc*TAU+q;box(q-24+(buoc?14*sin(w):0),110,48,84-(buoc?max(0,cos(w))*14:0),d?'#e8799a':'#ff9ab5',14);box(q-24+(buoc?14*sin(w):0),176-(buoc?max(0,cos(w))*14:0),48,18,'#8a3a5a',7)}
  curve(-196,-20,-250,-60+10*sin(T*4),-232,-6,'#e8799a',14);oval(6,14,214,158,'#e8799a');oval(0,0,212,156,'#ffa9c0');oval(-40,-60,120,52,'#ffc4d4',-.2);oval(150,-24,104,98,'#ffb3c8');path('M92-104C70-160 104-176 146-116Z','#e8799a');path('M186-116C210-172 246-160 226-96Z','#e8799a');oval(214,2,46,36,'#ff86a6');oval(200,2,8,12,'#8a3a5a');oval(228,2,8,12,'#8a3a5a');eyes(158,-46,17,{gap:3.6,look,bc:'#8a3a5a'});mouth(178,52,44,{smile,open,c:'#8a3a5a'});if(khoa>0){at(-40,20,0,khoa);dot(0,0,44,'#c98a2a');dot(0,0,34,VANG);dot(0,-8,13,'#4a1a2a');path('M-8-2H8L14 24H-14Z','#4a1a2a');done()}done()}
// cà chua. thien = ngồi thiền
function caChua(x,y,s,o={}){const {thien=0,lo=0,c='#f0382e',look=[.2,0],shut,smile,seed=0,he=0,san=1}=o;at(x,y,0,s);if(san)softShadow(0,104,110,14,.3);if(thien){for(const d of[-1,1]){curve(d*30,86,d*130,70,d*96,106,dark(c,.35),24);oval(d*30,108,30,12,dark(c,.35))}for(const d of[-1,1]){curve(d*92,10,d*150,40,d*112,74,dark(c,.35),18);dot(d*112,72,13,lite(c,.3))}}blob(4,8,104,dark(c,.35),{seed,amp:.03,n:9,sy:.88});blob(0,0,102,c,{seed,amp:.03,n:9,sy:.88});oval(-40,-44,30,16,lite(c,.5),-.5);path('M0-78C-20-108-70-100-88-76C-56-84-40-70-30-52C-16-66 16-66 30-52C40-70 56-84 88-76C70-100 20-108 0-78Z','#2f9a52');line(0,-80,6,-116,'#1f7a3e',12);
  if(thien){for(const d of[-1,1])if(d>0&&he>0)eye(d*34,-8,17,{look:[.6,.1],shut:1-he});else curve(d*34-17,-10,d*34,4,d*34+17,-10,'#5a0f1a',6);mouth(0,30,34,{smile:.6,c:'#5a0f1a'})}else{eyes(0,-10,17,{gap:3.4,look,mood:lo?1.6:0,bc:'#5a0f1a',shut});mouth(0,30,34,{smile:smile??(lo?-.7:.6),open:lo?.35:0,c:'#5a0f1a'});if(lo)for(let i=0;i<2;i++){const q=frac(T*.9+i*.5+seed);g.save();fade(sin(q*PI));oval(-78+i*156,-50+q*70,7,11,'#a6ecff');g.restore()}}done()}
// đồng hồ tròn. gio = giờ (0..12)
function dongHo(x,y,r,gio,o={}){const {phut=frac(gio),vien=VANG}=o;at(x,y,0,r/172);dot(8,14,172,'#0a0f3866');dot(0,0,172,vien);dot(0,0,150,'#fffaf0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*122,sin(a)*122,cos(a)*140,sin(a)*140,MUC,i%3?5:10)}const ah=-PI/2+gio/12*TAU,am=-PI/2+phut*TAU;if(o.quat){g.beginPath();g.moveTo(0,0);g.arc(0,0,118,-PI/2,ah);g.closePath();fill('#f23b3f44')}line(0,0,cos(ah)*76,sin(ah)*76,MUC,16);line(0,0,cos(am)*116,sin(am)*116,DO,9);dot(0,0,14,MUC);done()}
// giày: gốc ở đế. s=1 dài ~200
function giay(x,y,s,o={}){const {c='#1b1430',rot=0,dir=1,de='#6a3a20',ong=0}=o;at(x,y,rot,s*dir,s);if(ong){path('M-86-104L-96-560H40L20-104Z',ong);path('M-20-104L-14-560H40L20-104Z',dark(ong,.25))}path('M-92-14C-96-70-92-108-84-116H18C30-86 70-66 112-54C140-46 146-24 142-12Z',c);path('M-60-96C-20-100 6-92 14-84C24-70 60-56 90-50C40-40-40-52-60-96Z',lite(c,.35));box(-94,-16,238,16,de,7);box(-94,-22,62,22,de,5);done()}
const tick=(x,y,s,c='#ffffff',w=26,p=1)=>{const a=[-54,2],b=[-14,42],d=[60,-46];at(x,y,0,s);g.beginPath();g.moveTo(...a);const k=clamp(p*3),m=clamp(p*1.5-.5);g.lineTo(lerp(a[0],b[0],k),lerp(a[1],b[1],k));if(m>0)g.lineTo(lerp(b[0],d[0],m),lerp(b[1],d[1],m));pen(c,w);done()};
// kính lúp: gốc giữa tròng
function kinhLup(x,y,r,rot=0,trong){at(x,y,rot);line(r*.72,r*.72,r*1.75,r*1.75,VANG2,r*.3);line(r*1.02,r*1.02,r*1.7,r*1.7,'#7a3a1a',r*.24);g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.rotate(-rot);if(trong)trong();else dot(0,0,r,'#d8f7ff55');g.restore();ring(0,0,r,VANG,r*.15);ring(0,0,r*.8,'#ffffff88',r*.06,3.4,4.6);done()}

// ==== src/10-ca-dem.js
// CHƯƠNG 1. CA ĐÊM (cảnh 1–7)
KZ.enter({'jam':{type:'zoom',x:900,y:560,len:.6},'your-desk':{type:'wipe',dir:'left',len:.55},'tower':{type:'push',dir:'up',len:.5},'alive':{type:'wipe',dir:'left',len:.5}});
// mặt trang sách nhìn sát, chữ chạy tới chân trời
function dongChu(z0,o={}){const {hz=250,cao=1000,sp=300,boc}=o;bg('#f6dfae','#fff3dc');box(-10,-10,W+20,hz+12,vgrad(0,hz,'#0f1644','#3a2f7a','#ff9d6b'));
  glow(300,hz,520,'#ffdf8a',.75);glow(1500,hz-60,420,'#ff6d8a',.4);for(let i=0;i<9;i++){const x=i*240-60;box(x,hz-60-70*rand(i+3),150+60*rand(i),220,'#1a1d57');for(let j=0;j<5;j++)if(rand(i*7+j)<.6)box(x+18+j*26,hz-40-30*rand(i+j),12,16,'#ffd978',2)}
  box(-10,hz,W+20,H-hz+10,vgrad(hz,H,'#e6c58c','#fbe6bd','#fff6e2'));
  const n0=floor(z0)+13;for(let n=n0;n>z0;n--){const z=n-z0+.32;if(z>12.5)continue;const y=hz+cao/z,k=sp/z,sz=k*.95,m=min(34,ceil2(1000/k));g.save();fade(clamp((12.5-z)/4)*clamp((z-.32)*4));line(-20,y+sz*.36,W+20,y+sz*.36,alpha('#c79a55',.4),max(1,5/z));for(let j=-m;j<=m;j++){if(boc&&boc(n,j))continue;const q=chu4(n*61+j*13+900),c=mix(CHM[q],MUC,.5);g.drawImage(chuIn(q,c),960+j*k-sz/2,y-sz*.36,sz,sz*.72)}g.restore()}
  return n=>{const z=n-z0+.32;return[960,hz+cao/z,sp/z,z]}}
const ceil2=x=>Math.ceil(x);
// lòng mạch máu, cổ hẹp ở cx
function machMau(cx,hep,o={}){const {dx=0,dap=0}=o;bg('#5e0c3a','#8f1546','#5e0c3a');glow(960,540,900,'#ff5a6e',.35+.25*dap);for(let i=0;i<14;i++){const x=((i*173-dx*.35)%2400+2400)%2400-200;g.save();fade(.16);oval(x,540+360*(rand(i)-.5)*1.4,90,50,'#ff9aa8',rand(i)*3);g.restore()}
  const M=x=>hep*exp(-pow((x-cx)/330,2));for(const d of[-1,1])for(let l=2;l>=0;l--){const c=['#ff8aa0','#d93a62','#a01e4c'][l],off=l*46;g.beginPath();g.moveTo(-60,540+d*760);for(let x=-60;x<=W+60;x+=40)g.lineTo(x,540+d*(500-off-M(x)+14*sin(x*.012+T*1.4+l)+dap*16));g.lineTo(W+60,540+d*760);g.closePath();fill(c)}
  for(const d of[-1,1])for(let i=0;i<15;i++){const x=((i*150-dx)%2250+2250)%2250-150,y=540+d*(500-M(x)+18+34);oval(x,y,52,24,'#ffb3c0');oval(x+4,y+d*3,20,12,'#e0557c')}return x=>500-92-M(x)}
const len0=s=>s.on('tonight',.8,.4);
KZ.film({
'wrong-letter'(s){const h=s.on('hurting',.35,.1),z0=lerp(1.2,10.1,inOut((s.t+.55)/3.3))+.03*s.t,nS=12,vo=s.on('is wrong',.45,.2),lac=vo*(1-h)*6+h*10*(1-seg(s.t,s.at('hurting')+.5,s.at('hurting')+1.1)),[qx,qy]=shake(lac);
  const zz=nS-z0+.32,ky=250+1000/zz,kk=300/zz,gan=smooth((s.t-1.1)/1.7);camera(lerp(960,960-kk*.72,gan*len0(s))-qx,lerp(540,ky-kk*.62,gan)-qy,lerp(1,1.75,gan)+.16*h+.03*s.t);const P0=dongChu(z0,{boc:(n,j)=>n===nS&&abs(j)<1});const [x,y,k,z]=P0(nS);
  if(z<12.4){const r=k*.5;glow(x,y-r*.4,k*(1.6+.6*vo)*(1+.12*sin(s.t*7)),'#ff3b4e',.55+.35*vo);if(vo<1){g.save();fade(.5*(1-vo));poly([[x-k*.4,y],[x-k*1.1,y-900],[x+k*1.1,y-900],[x+k*.4,y]],vgrad(y-900,y,'#ff3b4e00','#ff3b4e'));g.restore()}
    // vết nứt lan trên giấy
    for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=k*(1.2+1.5*rand(i))*vo;let X=x,Y=y;g.beginPath();g.moveTo(X,Y);for(let q=1;q<5;q++){X=x+cos(a+.25*(rand(i*5+q)-.5))*L*q/4;Y=y+sin(a+.25*(rand(i*7+q)-.5))*L*q/4*.42;g.lineTo(X,Y)}pen('#8a2a3a',max(1,k*.03))}
    oval(x,y+4,r*1.25,r*.36,'#5a142c66');
    // hồng cầu bị chữ T quật cong
    const len=s.on('tonight',.5,.1,outBack),cx=x-k*1.75,cy=y-k*(.1+.75*len);if(len>0){oval(cx,y,r*1.0*len,r*.25,'#5a142c55');hongCau(cx,cy-(1-h)*8*sin(s.t*5),k/170*len,{liem:elastic(h),look:h>.4?[.2,.6]:[.9,.1],rot:-.12*h})}
    const nh=abs(sin(s.t*9))*vo*(1-h)*k*.05;oChu(x,y-r*.72-nh-h*k*.18,k*lerp(.95,1.25,vo),'T',{kieu:'sai',rot:.05*sin(s.t*31)*vo-.32*h});
    if(h>0){const u=s.hit('hurting');shock(cx,cy,u,{r:k*2.6,c:'#ff4b5e',w:46});for(let i=0;i<7;i++){const a=i/7*TAU+.2,q=k*(.75+.12*sin(s.t*12+i));path2l([[cx+cos(a)*q,cy+sin(a)*q],[cx+cos(a+.1)*q*1.16,cy+sin(a+.1)*q*1.16],[cx+cos(a-.05)*q*1.28,cy+sin(a-.05)*q*1.28],[cx+cos(a+.06)*q*1.5,cy+sin(a+.06)*q*1.5]],'#ff4b5e',9*h)}}}
  done();vignette(.4+.2*h,'#3a0820')},

'jam'(s){const c0=s.at('bend into hooks'),c1=s.at('jam in'),c2=s.at('the pain'),kq=smooth((s.t-c1)/.5),dap=s.t>c1?pow(max(0,sin(s.t*7.5)),6):0,mat=s.on('the pain',.4,.25,inOut);const [qx,qy]=shake(10*dap*(1-mat));
  camera(960-qx+60*kq,540-qy,1.02+.12*kq);const R=machMau(1230,315,{dx:s.t<c1?s.t*150:c1*150,dap});
  // dòng tế bào: chạy tới cổ hẹp; sau c1 thì dồn lại
  const dong=min(s.t,c1+.25);for(let i=0;i<30;i++){const v=330,ph=(i<8?i*158:1264+(i-8)*62)+60*rand(i),liem=i>=5?smooth((s.t-c0-.05*(i%6))/.55):0;let x=dong*v+520-ph+(i<5?s.t*40:0);const lane=(i%3)-1;let y=540+lane*165*clamp(R(x)/300)+16*sin(s.t*2+i),rot=.25*sin(i+s.t*1.3);const cot=floor((i-3)/3),hg=(i-3)%3-1,stop=1175-cot*92+30*abs(hg);if(i>=5&&s.t>c1-.8){const q=smooth((s.t-c1+.8)/.8);x=lerp(x,min(x,stop),q);y=lerp(y,540+hg*clamp(R(stop)*.66,70,215)+8*sin(s.t*9+i)*dap,q);rot=lerp(rot,(rand(i*3)-.5)*2.6,q)}
    const w=clamp(R(x)/210,.5,1);if(x<-160||x>2100)continue;hongCau(x,y,1.2,{liem,rot,nen:i<5?lerp(.62,1,w):1,seed:i,look:[.8,0],dau:liem>.5?(s.t>c1?1:.6):0,mat:1})}
  if(s.t>c1){for(let i=0;i<3;i++)shock(1180,540,frac(s.t*1.1+i*.33)*1.1,{r:560,c:'#ff5a5a',w:36,dur:1.1});g.save();fade(.35*dap);glow(1180,540,620,'#ff2d2d',1);g.restore()}
  done();
  // mặt cô ấy
  if(mat>0){g.save();g.beginPath();poly2([[W+20,-20],[lerp(W+400,900,mat),-20],[lerp(W+200,640,mat),H+20],[W+20,H+20]]);g.clip();bg('#131a52','#2d2f80');for(let i=0;i<4;i++)ring(1380,560,240+i*190+60*frac(s.t*1.2),alpha('#ff4b5e',.34-.07*i),26);oval(1380,1010,620,180,'#e9ecff');oval(1380,1030,620,170,'#b9c0f0');coAy(1380+4*sin(s.t*38)*dap,600,1.62,{dau:1,rot:.05*sin(s.t*2)-.04});g.restore();line(lerp(W+400,900,mat),-20,lerp(W+200,640,mat),H+20,'#ff4b5e',14)}},

'your-desk'(s){const l=s.on('one lamp',.2,.02),cf=s.on('cold coffee',.6,.25,outCubic),b=s.on('one red pen',.55,.15);camera(960,540+14*(1-l),1.03+.05*s.p);toaSoan({sang:l});denBan(330,880,1.15,l);const the=s.on('night editor',.35,.2,outBack);if(the>0){at(1290,lerp(-200,560,the),.06*sin(s.t*3)*(2-the)+.03);line(-30,-800,-14,-150,DO,12);line(30,-800,14,-150,DO2,12);box(-24,-158,48,30,'#c9d3ff',8);box(-168,-124,344,250,'#0a0f3866',20);box(-172,-132,344,250,KEM,20);box(-172,-132,344,66,DO,20);box(-172,-96,344,30,DO);dot(-96,4,46,'#9fb0dd');dot(-96,-10,20,MUC);path('M-132 40C-130 8-62 8-60 40Z',MUC);text(66,-16,'NIGHT',36,{c:MUC});text(66,36,'EDITOR',36,{c:DO2});box(-140,80,280,14,'#d9bb86',7);done()}
  for(let i=0;i<3;i++)to(1010+i*36,935+i*6,250,-.32+i*.05,{seed:i,h:1.1});
  // cốc cà phê trượt tới, nguội tới mức run
  const cx=lerp(2100,1490,cf),run=s.t>s.at('cold coffee')+.5?3*sin(s.t*40)*clamp(2-s.hit('cold coffee')):0;at(cx+run,860,.10*(1-cf));softShadow(0,82,120,18,.4);path('M70-40C140-50 140 50 64 40',"#3fb8e8",20);path('M-92-70H92L74 66C72 84-72 84-74 66Z','#5fd4ff');path('M36-70H92L74 66C72 80 40 80 20 80Z','#2f9fd6');oval(0,-70,92,24,'#d8f5ff');oval(0,-68,78,18,'#5a3527');box(-22,-86,40,30,'#e8fbff',6);box(14,-80,30,24,'#c3efff',6);eyes(-6,-14,15,{gap:2.6,lid:.35,lidc:'#5fd4ff',look:[-.5,0]});mouth(-6,16,24,{smile:-.6});done();
  if(cf>.6)for(let i=0;i<4;i++)spark(cx-70+i*46,740+18*sin(i*3)-10*frac(s.t+i*.3),7,'#d8f5ff');
  // hộp bút: bút đỏ bật lên
  const nhay=b<=0?0:sin(clamp(b)*PI)*200,px=960,py=720-nhay*.6;if(b<=0){at(960,905,PI/2-.08);but(0,0,.95,{duoiKhan:0,chan:0,shut:1,khan:VANG,bay:.2,san:0,smile:.1,lh:[-60,80],rh:[60,80]});done()}else but(px,py,lerp(.95,1.12,b),{rot:(1-b)*-1.5,shut:b<.6?1:0,look:s.t%2.4<1.2?[0,.5]:[.7,-.2],smile:1,san:b>.9?1:0,rh:b>.9?[74,-70+6*sin(s.t*10)]:[104,20],lh:[-96,60]});
  if(b>0&&b<1)burst(960,880,s.hit('one red pen'),{n:14,r:260,c:['#ffe08a','#ffffff'],size:9});
  // tay bạn
  const v=smooth(s.t/.7);tayBan(470,lerp(1300,1080,v)+6*sin(s.t*1.7),.95,.32,{dang:'mo'});tayBan(1690,lerp(1300,1100,v)+6*sin(s.t*1.7+1),.95,-.3,{dir:-1,dang:cf>.5?'cam':'mo'});
  done()},

'three-billion'(s){const nga=s.on('manuscript',.35,.35),day=clamp((s.t-s.at('manuscript')+.2)/3.1),yy=lerp(1200,470,inOut(day)),[qx,qy]=shake(8*bump(s.t,s.at('three billion')-.1,s.at('three billion')+.1,s.at('three billion')+.4,s.at('three billion')+.9));camera(960-qx,540-qy,1.04);toaSoan({sang:1});denBan(330,880,1.15,1);
  // miệng ống thư khí nén
  path('M820-20H1100L1140 96H780Z','#c98a3a');path('M1000-20H1100L1140 96H1040Z','#8f5a1c');box(764,88,392,30,'#ffd08a',12);
  for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*1.25);if(nga<=0)break;const x=960+(rand(i*3)-.5)*(160+900*q),y=110+(yy-60)*q*q*1.05;if(s.t-s.at('manuscript')+.35<q/1.25)continue;to(x,y,150,rand(i)*6+q*5*(i%2?1:-1),{seed:i,h:1.3})}
  // biển giấy
  const lop=(k,dy)=>{for(let i=0;i<13;i++){const x=i*165-20+40*rand(i+k*9),b=16*sin(s.t*2.4+i*.8+k);to(x,yy+dy+b+90*rand(i*5+k)+150,300,(rand(i*7+k)-.5)*1.5+.05*sin(s.t*2+i),{seed:i+k*3,h:1.3,c:k%2?KEM:'#fbe7c2'})}};lop(1,-70);
  const len=s.on('three billion',.6,.35,outBack);if(len>0)but(960,yy-60-110*len+12*sin(s.t*3),1.15,{rot:.12*sin(s.t*3),chan:0,san:0,look:[.1,-.3],mood:1,smile:-.2,open:.8,lh:[-120,-60+20*sin(s.t*8)],rh:[120,-60-20*sin(s.t*8)]});else if(s.t<s.at('manuscript')+.6)but(960,720,1.12,{look:[0,-1],smile:s.t<s.at('manuscript')?.8:-.2,mood:1,open:s.t>s.at('manuscript')-.1?.5:0});
  lop(2,60);lop(3,200);
  const n=s.on('three billion',.3,.05);if(n>0){const c=floor(3000000*outCubic((s.t-s.at('three billion')+.05)/1))*1000;tag(960,880,enNum(c),{p:n,size:92,b:MUC,r:-.02,pad:40})}
  done()},

'tower'(s){const len=outCubic(s.t/(s.at('fifty metres')+.3)),c2=s.at('Read one'),k2=inOut((s.t-c2+.5)/1.4),top=lerp(900,-1500,len),ngay=s.t>c2+.4?(s.t-c2-.4)*.95:0,sang=.5-.5*cos(ngay*TAU);
  const camY=lerp(lerp(560,top+560,smooth(s.t/2.6)),top-95,k2);const c=(a,b)=>mix(a,b,sang*k2);
  bg(c('#0c5563','#7fd8e8'),c('#12808a','#b9ecec'),c('#ff9d6b','#ffe7b0'));const sy=540-camY;
  stars({n:70,a:(1-sang)*k2+.25});if(k2>0){const a=ngay*TAU-PI/2;sun(960+cos(a+PI*.0)*860,760+sin(a)*620,60);moon(960-cos(a)*860,760-sin(a)*620,50,{c:'#fff2c9'})}
  clouds(6,{y0:180,y1:760,s:1.1,sp:.02,c:c('#ffd0b0','#ffffff'),a:.55});
  g.save();g.translate(0,sy*.45+270);city(1010,{c:'#0f5f6e',n:15,h:380,seed:3,win:'#ffe08a'});g.restore();g.save();g.translate(0,sy*.8+80);city(1000,{c:'#0c4756',n:10,h:430,seed:8,win:'#ffc25e'});g.restore();
  g.save();g.translate(0,sy);
  // tháp giấy: xấp nối xấp, hơi lệch
  const n=ceil2((1010-top)/42);for(let i=0;i<n;i++){const y=1010-(i+1)*42;if(y+sy>1200||y+sy<-120)continue;const w=300+26*rand(i),dx=(rand(i*3)-.5)*26+10*sin(i*.18+s.t*1.2)*clamp(i/40);box(960-w/2+dx,y,w,42,i%7===3?'#e9c98f':'#fff0d2',5);for(let j=1;j<4;j++)box(960-w/2+dx,y+j*10,w,2.5,'#dcb984');box(960+w/2+dx-60,y,60,42,'#7a4a1a22');if(i%9===4)box(960-w/2+dx+30,y+8,46,60,DO,3)}
  box(-200,1008,2400,300,'#0b3a48');box(-200,1008,2400,12,'#2fa7a7');for(let i=0;i<4;i++)tree(200+i*170+(i>1?700:0),1012,.9,{seed:i,c:'#17b59c'});folk(1,770,1010,.42,{look:[.5,-1],open:.6,lh:[-54,-100],rh:[60,-190]});
  // nhà chung cư 16 tầng cạnh tháp, có người ló ra xem
  box(150,-1330,520,2340,'#e4685a',10);box(560,-1330,110,2340,'#b8443f');box(130,-1350,560,34,'#ffb08a',8);line(300,-1350,300,-1470,'#7c1430',8);dot(300,-1476,12,frac(s.t)<.5?'#ff5a5a':'#7c1430');for(let r=0;r<16;r++){const y=-1270+r*142;if(y+sy<-160||y+sy>1200)continue;for(let q=0;q<3;q++){const x=186+q*122,on=rand(r*3+q)<.62;box(x-6,y-6,96,104,'#8f2f3a',6);box(x,y,84,92,on?'#ffe39a':'#6a3a6e',4);if(on&&rand(r*5+q*3)<.5){const f=FOLK[floor(rand(r+q*7)*5)];dot(x+42,y+52+3*sin(s.t*2+r),21,f.hair);dot(x+45,y+58+3*sin(s.t*2+r),17,f.skin);eyes(x+50,y+55+3*sin(s.t*2+r),4,{gap:3,look:[1,-.4]});box(x+18,y+74,48,18,f.top,8)}box(x-10,y+92,104,12,'#ffd0a8',4)}}
  if(s.t<4.8)for(let i=0;i<3;i++){const x=((s.t*150+i*760)%2300)-150,y=-330-i*430;at(x,y,.05*sin(s.t*2+i));if(i%2){oval(0,0,96,38,'#ffd34d');path('M-86-10L-126-44V30Z',DO);box(-34,34,60,22,'#8f3a1a',8);for(let j=0;j<3;j++)dot(-18+j*16,44,5,'#fff')}else{const w=sin(s.t*9+i)*16;path(`M-60 ${-w}Q-26 -26 0 0Q26 -26 60 ${-w}Q28 -8 0 12Q-28 -8 -60 ${-w}`,'#fff')}done()}
  // thước đo
  const mr=smooth((s.t-.8)/.8);if(mr>0){const x=1290;line(x,1008,x,lerp(1008,top,mr),'#fff',7);for(let i=0;i<=50;i++){const y=lerp(1008,-1500,i/50);if(y<lerp(1008,top,mr)-2)break;line(x-(i%10?14:30),y,x,y,'#fff',i%10?4:7)}}
  // người đọc ở ngọn
  const tuoi=smooth((ngay-.4)/4.2);if(k2>.05){const hx=960,hy=top;at(hx,hy,0,1.45);folk(3,0,0,1,{pose:'sit',look:[.5,.6],smile:.1,rh:[70,-70],lh:[30,-58],c:{hair:mix('#24123f','#f4f1ff',tuoi)}});if(tuoi>.05){path(`M-14 ${-146}Q22 ${-120} 50 ${-146}Q${56+8*sin(s.t*3)} ${-90+130*tuoi} ${20+14*sin(s.t*2)} ${-110+250*tuoi}Q-30 ${-60+80*tuoi} -14 -146Z`,'#f4f1ff');curve(4,-142,20,-134,36,-142,'#d5cff0',6)}
      at(66,-76,-.2+.1*sin(s.t*2));to(0,0,86,0,{seed:floor(max(0,ngay)*3),h:1.3});done();done();const fl=frac(ngay*2.6);if(ngay>0)for(let i=0;i<5;i++){const q=frac(fl+i/5);g.save();fade(1-q);to(1090+q*520,top-110-150*sin(q*PI)+q*420,86,q*7+i,{seed:i});g.restore()}}
  g.restore();
  const q=s.on('fifty metres',.4,.15);if(q>0&&k2<.6){g.save();fade(1-k2*1.7);tag(1500,clamp(top+sy+80,150,800),'50 m',{p:q,size:92,b:'#0b3a48',r:0});g.restore()}
  const nam=s.on('and you finish',.4,.1);if(nam>0){const y=round(97*smooth((s.t-s.at('and you finish'))/1.6));at(1440,250,-.03,outBack(nam));box(-215,-70,430,140,'#3a0a1666',26);box(-220,-78,430,140,DO,26);text(-110,-6,String(y),88,{c:'#fff',w:900});text(88,-4,'years',66,{c:'#ffe3e0',w:800});done()}},

'four-keys'(s){const a0=s.at('A C G and T'),ks=[0,.3,.6,1.15],cx=s.at('No spaces'),mv=smooth((s.t-cx+.5)/.7);camera(lerp(960,1010,mv),lerp(600,500,mv),lerp(1.12,1.0,mv));bg('#e07f1f','#ffb63a');rays(960,300,{c:'#fff2b0',a:.16,n:16});for(let i=0;i<8;i++){g.save();fade(.12);oval(rand(i)*W,rand(i+4)*H,160,60,'#fff',.4);g.restore()}
  box(-100,930,2200,300,'#8f3a1a');box(-100,930,2200,18,'#ffcf7a');
  // giấy cuộn
  const go=max(0,(s.t-a0)*7),hang=floor(go/15),pl=min(520,120+go*5.2);box(560,400-pl,800,pl+60,KEM,6);box(1290,400-pl,70,pl+60,'#7a4a1a18');clip(()=>g.rect(560,400-pl,800,pl+10),()=>{const N=floor(go);for(let i=max(0,N-170);i<N;i++){const r=floor(i/15),q=chu4(i*3+5);g.drawImage(chuIn(q,mix(CHM[q],MUC,.35)),592+(i%15)*50,340-(hang-r)*50-(frac(go/15)*0),52,52)}});
  // thân máy
  box(470,360,980,70,'#7c1430',34);box(430,344,60,102,'#2b2350',20);box(1430,344,60,102,'#2b2350',20);dot(1490,395,30,VANG);path('M430 430H1490L1590 900C1594 930 1570 946 1540 946H380C350 946 326 930 330 900Z',DO);path('M1360 430H1490L1590 900C1594 930 1570 946 1540 946H1440C1470 780 1430 560 1360 430Z',DO2);path('M520 450H1400L1420 520H500Z','#7c1430');box(640,466,640,36,'#2b2350',10);for(let i=0;i<14;i++)line(660+i*46,484,960,560,'#ffc9a0',4);
  // cần chữ đập
  const nh=frac(go);line(960,560,960,lerp(480,400,s.t>a0?sin(nh*PI):0),'#ffe0b8',12);
  // bàn phím thường nổ tung, chỉ còn bốn phím
  const no=s.at('only four'),kl=smooth((s.t-no)/.35);for(let r=0;r<4;r++)for(let q=0;q<13;q++){const i=r*13+q,u=max(0,s.t-no-.004*i),x0=560+q*68+r*16,y0=600+r*76,vx=(rand(i)-.5)*1900,vy=-700-700*rand(i+9),x=x0+vx*u,y=y0+vy*u+1500*u*u;if(y>1250||u>2)continue;at(x,y,u*7*(rand(i*3)-.5));oval(3,7,30,26,'#5a0f28');dot(0,0,28,'#2b2350');dot(0,-3,23,KEM);box(-9,-8,18,8,'#9aa4c8',4);done()}
  // bốn phím khổng lồ
  'ACGT'.split('').forEach((c,i)=>{const no2=outBack((s.t-no-.12*i)/.4);if(no2<=0)return;const t0=a0+ks[i],p1=s.t<t0-.05?0:clamp(1-abs(s.t-t0-.08)/.16),dem=s.t>a0+1.6?(chu4(floor(go)*3+5)===c?1-frac(go):0):0,pr=max(p1,dem),x=555+i*270,y=700+34*pr,hi=s.t>t0-.05?1:.0;oval(x,846,112*no2,30,'#5a0f28');box(x-20,740,40,100,'#2b2350');oChu(x,y,218*no2*(.9+.1*hi),c,{sy:1-.06*pr});if(p1>0)shock(x,700,(s.t-t0),{r:230,c:'#fff',w:18,dur:.5})});
  // dấu phẩy, phím cách, tên chương xin vào và bị hất ra
  const u=s.t-cx,d2=s.at('No commas')-cx,d3=s.at('No chapter')-cx;const vat=[[0,()=>{box(-150,-26,300,58,'#cfd6f5',18);box(-150,-32,300,48,'#ffffff',18);eyes(0,-10,14,{gap:3,mood:1,look:[-.6,-.4]})}],[d2,()=>{path('M-30-46C10-70 56-40 44 6C34 48 0 74-34 80C-10 50-4 34-8 22C-40 18-60-22-30-46Z','#7a6cf0');eyes(4,-18,13,{gap:2.3,mood:1,look:[-.6,-.4]})}],[d3,()=>{box(-130,-60,260,120,'#17b59c',14);box(-96,-30,192,18,'#fff',8);box(-60,6,120,14,'#ffffffaa',7);eyes(0,36,11,{gap:3,mood:1,look:[-.6,-.4]})}]];
  vat.forEach(([t0,ve],i)=>{const q=u-t0+.45;if(q<=0||q>1.9)return;const v=clamp(q/.5),b=q-.62,x=b<0?lerp(1960,1560,outCubic(v)):1560+b*900,y=b<0?300-120*sin(v*PI):300-700*b+1500*b*b;at(x,y,b<0?.08*sin(q*20):b*9,1.1);ve();done();if(b>-.12&&b<.2){at(1490,330,-.5+b*2,1);line(0,120,40,0,'#ffe0b8',18);done();burst(1530,300,b+.05,{n:10,r:170,c:['#fff'],size:9,dur:.4})}});
  but(215,790,1.05,{look:s.t>cx?[.9,-.6]:[.8,0],open:s.t<no+1?s.on('only four',.2):.0,mood:s.t<no+1?1:0,smile:s.t>cx?1:.4,rh:s.t>cx?[96,-10+22*sin(s.t*8)]:[104,60]});done()},

'alive'(s){const q=inOut((s.t-s.at('The book is alive')+.4)/1.5),nh=pow(max(0,sin(s.t*TAU*1.15)),4),k=lerp(1,.2,q),cx=lerp(960,960,q),px=770,py=640;
  if(q>0){const ng=0;g.save();const Z=lerp(4.2,1,q);g.translate(960,540);g.scale(Z,Z);g.translate(-lerp(px,960,q),-lerp(py,540,q));phongBenh(0);
    // giường nhìn ngang, cô nằm, đầu bên trái
    box(120,800,1240,60,'#8fa0ee',20);box(90,480,46,460,'#c9d3ff',18);box(1350,620,40,320,'#c9d3ff',18);box(150,740,1180,80,'#eef1ff',30);path('M170 742C170 660 260 640 380 660L420 742Z','#ffffff');path('M170 742C250 720 330 720 420 742Z','#cfd6fa');
    path(`M470 745C480 ${600-6*nh} 640 ${520-10*nh} 800 ${530-10*nh}C980 540 1120 600 1330 640V760H470Z`,'#6d7ff0');path('M980 562C1100 590 1220 610 1330 640V760H900C980 700 1000 620 980 562Z','#4f5fd0');at(385,600,-PI/2+.30);coAy(0,0,.92,{ngu:1,than:0,smile:-.2});done();path('M440 742C450 640 520 600 620 610C600 660 590 700 590 742Z','#8fe3cf');
    // màn hình nhịp tim
    box(520,130,440,260,'#0d1440',22);box(540,150,400,220,'#123a5e',12);g.beginPath();for(let i=0;i<=80;i++){const u=i/80,w=frac(u*2-s.t*1.15),h=w<.12?sin(w/.12*TAU)*70:0;i?g.lineTo(556+u*368,262-h):g.moveTo(556,262-h)}pen('#6bffc0',8);box(720,390,30,120,'#c9d3ff');
    leafy(1760,1120,1.1,-.3,{a:'#1c2a7a',b:'#2c46a8'});g.restore()}
  // guồng máy in: lúc đầu kín khung, sau thu vào lồng ngực
  const R=lerp(1300,190,q)*(1+.03*nh*q),X=lerp(960,960+(px-960)*1+190*0,q),Y=lerp(540,py,q);g.save();if(q>0)glow(X,Y,R*1.5,'#ff5a6e',.7*q*(.6+.4*nh));g.beginPath();g.arc(X,Y,R,0,TAU);g.clip();g.translate(X,Y);g.scale(k,k);g.translate(-960,-540);
  bg('#2a0f45','#5a1650','#8c1f4a');for(let i=0;i<7;i++){box(i*300-40,0,26,H,'#1d0a36');box(0,120+i*150,W,8,'#00000022')}
  const d=s.t*340;const ruloX=[330,760,1190,1620],ph=s.t*4;
  // dải giấy chạy sóng qua các trục
  g.beginPath();g.moveTo(-60,420);ruloX.forEach((x,i)=>{const up=i%2;g.bezierCurveTo(x-215,i?(up?640:420):420,x-190,up?420-30*nh:640+30*nh,x,up?420-30*nh:640+30*nh);g.lineTo(x+10,up?420-30*nh:640+30*nh)});g.bezierCurveTo(1840,420,1840,540,2000,540);pen('#d9bb86',150);pen(KEM,138);
  for(let i=0;i<28;i++){const u=((i*76+d)%2130)-90,f=x=>{for(let j=0;j<3;j++)if(x>=ruloX[j]&&x<ruloX[j+1]){const v=(x-ruloX[j])/430;return lerp(j%2?420:640,j%2?640:420,smooth(v))}return x<330?lerp(420,640,smooth((x+60)/390)):lerp(420,540,smooth((x-1620)/300))};const c=chu4(i*3+floor((i*76+d)/2130)*7);g.drawImage(chuIn(c,mix(CHM[c],MUC,.3)),u-48,f(u)-48,96,96)}
  ruloX.forEach((x,i)=>{const y=i%2?250:810,r=128+10*nh;dot(x+8,y+12,r,'#1d0a36');dot(x,y,r,i%2?'#ff9640':DO);ring(x,y,r-16,'#ffffff44',10);for(let j=0;j<6;j++){const a=j/6*TAU+(i%2?-1:1)*ph;line(x+cos(a)*34,y+sin(a)*34,x+cos(a)*(r-26),y+sin(a)*(r-26),'#ffffff66',14)}dot(x,y,34,VANG);dot(x,y,14,DO3)});
  // bút kéo cần dừng mà không được
  const keo=s.on('cannot stop',.4,.1)*(1-.3*abs(sin(s.t*9)));at(1480,930,0,1);box(-60,20,120,140,'#1d0a36',12);line(0,40,lerp(-10,-120,keo),-170+60*keo,'#c9d3ff',22);dot(lerp(-10,-120,keo),-170+60*keo,30,VANG);done();const hx=1480+lerp(-10,-120,keo),hy=760+60*keo;but(1225,790,1.05,{rot:-.38*keo,look:[.7,-.1],mood:-1,smile:-.6,open:.4*keo,rh:[(hx-1225)*cos(-.38*keo)/1.05*.9,(hy-790)/1.05+80*keo],lh:[(hx-1225)/1.05*.8,(hy-790)/1.05+92*keo]});
  g.restore();if(q>.2){ring(X,Y,R,alpha('#ffd0d8',q),8);}
  if(q>.6)for(let i=0;i<3;i++)ring(X,Y,R+30+150*frac(s.t*1.15+i/3),alpha('#ff8a9a',.5*(1-frac(s.t*1.15+i/3))),7)}
});
const path2l=(p,c,w)=>poly(p,c,w,false);

// ==== src/20-te-bao.js
// CHƯƠNG 1b. BẢN THẢO NẰM TRONG TẾ BÀO (cảnh 8–13)
KZ.enter({'volumes':{type:'iris',x:960,y:560,len:.6},'readers':{type:'push',dir:'left',len:.55},'a-to-t':{type:'zoom',x:1240,y:560,len:.6},'eight-million':{type:'fade',len:.36,c:'#1a0d3a'}});
// hạt hemoglobin: bốn múi. dinh = có miếng dính
function hemo(x,y,s,o={}){const {rot=0,dinh=0,mat=1,look=[.3,0],smile=.6}=o;at(x,y,rot,s);for(const[a,b,c]of[[-26,-26,'#f2557c'],[26,-26,'#ff8a5c'],[-26,26,'#ff8a5c'],[26,26,'#f2557c']]){dot(a+3,b+5,36,dark(c,.4));dot(a,b,36,c);dot(a-10,b-12,10,lite(c,.4))}for(const[a,b]of[[-26,-26],[26,-26],[-26,26],[26,26]])dot(a*1.15,b*1.15,8,'#7d0f33');if(dinh){g.beginPath();g.moveTo(44,-34);g.quadraticCurveTo(84,-20,70,4);g.quadraticCurveTo(92,24,48,36);g.quadraticCurveTo(36,0,44,-34);fill('#a8ff5a');oval(62,-12,8,5,'#eaffd0')}if(mat){eyes(0,-4,12,{gap:2.6,look});mouth(0,18,20,{smile})}done()}
KZ.film({
'into-cell'(s){const c1=s.at('A full copy'),c2=s.at('of her body'),z1=inOut((s.t-.9)/1.7),z2=inOut((s.t-c1-.15)/1.6);
  // tầng A: bàn tay trên chăn, kho lưu trữ rỗng ở hậu cảnh
  if(z1<.995){const k=1+22*pow(z1,3);camera(lerp(960,905,smooth(z1*2)),lerp(540,560,smooth(z1*2)),k);phongBenh(0);box(-50,700,2100,500,'#6d7ff0');for(let i=0;i<5;i++)curve(-50+i*440,1090,200+i*430,800+30*(i%2),420+i*440,700,'#5666da',16);box(-50,686,2100,40,'#eef1ff',20);
    // tay cô úp trên chăn
    path('M2000 640C1700 560 1420 540 1160 520C1060 470 900 470 800 520L760 640C900 700 1100 690 1200 680C1500 720 1800 780 2000 800Z',DA);path('M2000 730C1700 690 1420 660 1160 650C1000 660 900 660 770 620L760 640C900 700 1100 690 1200 680C1500 720 1800 780 2000 800Z',DA2);for(let i=0;i<4;i++){const y=520+i*36,x=800-(i===0?150:i===1?200:i===2?180:110);line(830,y,x,y+10,i>2?DA2:DA,42);oval(x-6,y+4,13,12,'#ffc9a6')}curve(900,500,800,440,720,450,DA,44);path('M1560 545C1640 550 1800 570 2000 600V820C1800 790 1640 740 1540 715Z','#8fe3cf');path('M1560 545L1540 715L1575 722L1596 548Z','#ffffff');
    for(let i=0;i<9;i++)oval(870+i*26,560+18*sin(i*2),5,3,DA2);
    // bút cầm bản đồ đi tìm kho lưu trữ trên cánh tay
    const bx=lerp(1500,1130,outCubic(s.t/1.1));if(k<9){but(bx,338,.95,{dir:-1,san:0,buoc:s.t<1.1?s.t*2.4:0,look:[.4,s.t>.9?.9:.2],smile:-.2,mood:.8,lh:[-88,40],rh:[92,20]});at(bx-8,360,.05*sin(s.t*3));poly([[-120,-60],[-40,-76],[40,-60],[120,-76],[120,50],[40,66],[-40,50],[-120,66]],KEM);poly([[-40,-76],[40,-60],[40,66],[-40,50]],KEM2);g.setLineDash([12,10]);poly([[-96,30],[-60,-10],[-10,14],[40,-20]],MUC,5,false);g.setLineDash([]);text(82,-14,'?',70,{c:DO,w:900,qa:false});done()}
    // cây treo dịch truyền
    box(560,60,14,700,'#8fa0ee',6);box(480,60,180,14,'#8fa0ee',6);path('M500 84H600L592 230Q550 262 508 230Z','#d8f7ff');path('M506 150H594L592 230Q550 262 508 230Z','#6bffc0');curve(550,250,560,480,900,515,'#d8f7ff',6);done()}
  // tầng B: thảm tế bào, mỗi con ôm một cuốn sách sáng
  const a=smooth((z1-.72)/.25);if(a>0){g.save();fade(a);const k=lerp(.42,1,z1)*(1+3.3*pow(z2,1.4)+.35*smooth((s.t-c1-1.5)/3));camera(960,lerp(540,582,z2),k);bg('#ff9d7a','#ff6f86','#c93a7c');const D=330;for(let r=-3;r<=3;r++)for(let q=-4;q<=4;q++){const x=960+(q+(r&1?.5:0))*D+30*(rand(q*7+r)-.5),y=575+r*D*.84+30*(rand(q+r*9)-.5),i=q*13+r*5+60,giua=q===0&&r===0,c=['#ffb08f','#ff9aa8','#ffc49a'][duoi(i,3)];if(abs(x-960)*k>1300||abs(y-575)*k>900)continue;blob(x,y,178,dark(c,.28),{seed:i,amp:.04,n:9});blob(x,y-5,164,c,{seed:i,amp:.04,n:9});blob(x-14,y-20,120,lite(c,.22),{seed:i+3,amp:.05,n:9});for(let j=0;j<4;j++)oval(x+110*cos(j*1.7+i),y+110*sin(j*1.7+i),20,10,alpha('#ff5f7f',.55),j+i);
      dot(x+6,y+8,84,'#7a2b8f');dot(x,y,84,'#a04ac0');const sg=seg(s.t,c1-.2+.02*abs(i%17),c1+.4+.02*abs(i%17));glow(x,y,130*sg,'#ffe27a',.8);if(sg>0){at(x,y+36,0,.135*sg*(1+.05*sin(s.t*4+i)));sachMo(0,0,460,{lat:giua&&z2>.5?frac(s.t*.9):0,seed:duoi(i,5),chuTrang:giua||k<1.5&&abs(q)+abs(r)<3});done()}
      if(!giua&&sg<.6)eyes(x,y-6,17,{gap:2.6,look:[0,.2],seed:i})}
    done();g.restore()}},

'two-metres'(s){const g1=s.at('folded'),v=smooth(s.t/1.3),q=inOut((s.t-g1-.2)/1.1),w=s.at('Welcome'),zz=smooth((s.t-w+.3)/1.1),[X,Y]=[960,560];camera(lerp(960,1090,zz),lerp(540,560,zz),1+.40*zz);
  bg('#1b0f52','#3a1f8c','#0e6e8c');for(let i=0;i<9;i++){const x=(i*260+s.t*14)%2300-150,y=120+rand(i)*860;g.save();fade(.34);if(i%3===0){at(x,y,.4+i,1.2);oval(0,0,120,52,'#ff8a5c');oval(0,0,104,38,'#ffb38a');g.beginPath();for(let j=-90;j<=90;j+=15)g.lineTo(j,24*sin(j*.18));pen('#d9552f',9);done()}else blob(x,y,60+50*rand(i+2),['#5fd4ff','#a57cff'][i%2],{seed:i});g.restore()}for(let k=0;k<4;k++)for(const d of[-1,1]){g.beginPath();for(let i=0;i<=24;i++){const a=-1.15+i*.096,r=(540+k*92)*(1+.03*sin(i*1.3+k+s.t));const x=X+d*cos(a)*r*1.12,y=Y+sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}pen(['#6a35c9','#8a4be0','#b06af0','#6a35c9'][k],40);pen(alpha('#ffffff',.12),10);for(let i=1;i<24;i+=2){const a=-1.15+i*.096,r=(540+k*92+30)*(1+.03*sin(i*1.3+k+s.t));dot(X+d*cos(a)*r*1.12,Y+sin(a)*r,9,'#ffb8e8')}}for(const [x,y,r,z] of[[190,170,.5,1.9],[1760,930,-.4,2.1],[330,960,.2,1.5]]){at(x,y+10*sin(s.t+x),r,z);oval(4,8,128,58,'#7a2a4a');oval(0,0,128,56,'#ff8a5c');oval(0,-2,110,42,'#ffb38a');g.beginPath();for(let j=-94;j<=94;j+=10)g.lineTo(j,26*sin(j*.17));pen('#d9552f',10);done()}motes(34,{c:['#8ff0ff','#ffb8e8'],r:7,a:.6});
  const R=lerp(620,315,q);
  // nhân: vỏ hiện ra quanh cuộn sợi
  if(q>.15){const a=smooth((q-.15)/.6);glow(X,Y,R*2,'#35d6c0',.5*a);g.save();fade(a);dot(X,Y,R+34,'#0b3350');dot(X,Y,R+22,'#2fc3a6');dot(X,Y,R+6,'#0a4a5c');g.restore()}
  // sợi: thẳng ngang khung → cuộn thành búi
  const f=u=>{const th=[lerp(-60,1980,u)*1,560+46*sin(u*8+s.t*2)],a=u*TAU*8.5,rr=R*(.25+.66*abs(sin(u*21.3+.6))),b=[X+cos(a+s.t*.25)*rr,Y+sin(a*1.13+s.t*.2)*rr],k=clamp(q*1.5-.5*u);const e=inOut(k),xo=e*(1-e)*4*260;return[lerp(th[0],b[0],e)+cos(a*.3)*xo,lerp(th[1],b[1],e)+sin(a*.3)*xo]};
  clip(()=>q>.85?g.arc(X,Y,R+8,0,TAU):g.rect(-400,-400,3000,2000),()=>soi(f,{n:lerp(150,420,smooth(q*2)),r:lerp(64,17,q),vong:lerp(8,62,smooth(q*2)),ph:s.t*2,w:lerp(17,6.5,q),u1:v,bac:q<.9}));
  // thước 2 m
  const t2=1-smooth((s.t-g1-.05)/.3);if(t2>0){g.save();fade(t2);ruler(130,790,1660,'2 m',{p:smooth((s.t-.15)/.5),size:104,up:false});for(let i=0;i<=20;i++)if(s.t>.25+i*.03)line(130+i*83,790,130+i*83,790-(i%5?16:30),'#fff',4);g.restore()}
  // cửa văn phòng mở trên vỏ nhân, bút chui vào
  if(zz>0){const m=smooth(zz*1.6);at(X+262,Y+70);glow(20,0,200*m,'#ffe79a',.9);path('M-58 96V-34C-58-104 58-104 58-34V96Z','#0b3350');path('M-46 96V-34C-46-90 46-90 46-34V96Z','#fff0b5');at(-46,0,0,max(.12,1-m*.92),1);path('M0 96V-34C0-90 92-90 92-34V96Z',DO);dot(76,20,8,VANG);done();done();const u=smooth((s.t-w-.1)/1.0);if(u<.98)but(lerp(1560,X+268,u),lerp(840,Y+98,u)-90*sin(u*PI),lerp(.62,.2,u),{dir:-1,buoc:s.t*2,san:0,look:[.8,-.2],smile:1,rh:[110,10],rot:.05*sin(s.t*12)})}
  done()},

'volumes'(s){const m1=s.at('from her mother'),m2=s.at('from her father'),h=s.at('The same story'),ghep=inOut((s.t-h+.35)/.9),dx=s.t*14;camera(960,540,1+.03*s.p);trongNhan('ngoc',{dx});
  // bậc thư viện
  for(let r=0;r<3;r++){const y=430+r*215;box(-60,y,2100,40,'#0b3a4a',8);box(-60,y,2100,12,'#4fe0bd');for(let i=0;i<9;i++)box(80+i*230,y+40,26,175,'#0b3a4a')}
  // 23 tập của mẹ từ trái, 23 tập của cha từ phải, đi vào rồi đứng thành cặp
  for(let i=0;i<46;i++){const cha=i%2,k=i>>1,r=floor(k/8),c=k%8,n=r===2?7:8,gx=960+(c-(n-1)/2)*218+(cha?46:-46)*1.0,gy=426+r*215,t0=(cha?m2:m1)-.35+.045*k,u=clamp((s.t-t0)/.55),cao=lerp(1.05,.62,k/22),mo=outBack((s.t-.12-.022*i)/.35);if(mo<=0)continue;const x=gx,e=1,di=0,hop=sin(u*PI)*58;if(u<=0){at(gx,gy-22,0,.82*mo);box(-66,-190*cao,132,190*cao,'#0b3a4a',12);box(-66,-190*cao,24,190*cao,'#0f5568',12);box(-30,-190*cao+20,66,9,'#1c7a80',4);done();continue}g.save();fade(1-.55*ghep);sach(x,gy-22-hop,.82,{c:cha?['#4a8cff','#2fb0f0','#6a7cff'][k%3]:['#ff7da0','#ff9a5c','#ff6fb8'][k%3],cao,dir:cha?-1:1,buoc:di,look:[.9,0],seed:i,mat:cao>.68?1:0});g.restore()}
  // số tập
  const so=(x,c,b,p)=>p>0&&tag(x,150,'23',{p,size:104,c:'#fff',b,r:x<960?-.05:.05,pad:44});g.save();fade(1-ghep);so(560,0,'#e2447c',s.on('from her mother',.35,.4));so(1360,0,'#2f6fe0',s.on('from her father',.35,.4));const p46=s.on('forty six',.35,.1)*(1-s.on('from her mother',.2,.6));if(p46>0)tag(960,170,'46',{p:p46,size:130,b:MUC,pad:50});g.restore();
  // hai tập to soi nhau: cùng câu, một chữ khác
  if(ghep>0){const e=ghep,y=1010;for(const d of[-1,1]){const x=960+d*lerp(1300,560,e);sach(x-d*10,y,2.9,{c:d<0?'#ff7da0':'#4a8cff',dir:d<0?1:-1,look:[.9,-.1],smile:.8,seed:d+3,chan:0})}
    box(596,310,728,392,'#0b3350',34);box(604,318,712,376,'#14506a',28);const A='GATTACAG',B='GATCACAG',sp=s.on('small differences',.4,.15);[A,B].forEach((q,j)=>{for(let i=0;i<8;i++){const p=outBack((s.t-h-.05-.05*i-.12*j)/.4);if(p<=0)continue;const kh=i===3;oChu(960+(i-3.5)*82,430+j*150+(kh?(j?1:-1)*0:0)+(kh?-8*abs(sin(s.t*5))*sp:0),lerp(82,94,kh?sp:0)*p,q[i],{kieu:kh&&sp>.4?'vang':'on'})}});box(610,350,700,12,'#e2447c',6);box(610,660,700,12,'#2f6fe0',6)}
  ganNhan('ngoc',{dx});done()},

'readers'(s){const c2=s.at('carry them out'),c3=s.at('There'),p1=inOut((s.t-c2+.55)/1.25),p2=inOut((s.t-c3+.2)/1.1),X=lerp(0,1500,p1)+lerp(0,1450,p2);
  // ba nơi trên một trục ngang: nhân (0–1920), cửa lỗ nhân (~2050), xưởng (~3400)
  if(X<2100){g.save();g.beginPath();g.rect(-10,-10,2070-X,1100);g.clip();trongNhan('tim',{dx:X*.6});g.restore()}
  if(X>120){g.save();g.beginPath();g.rect(2050-X,-10,3400,1100);g.clip();bg('#0b7f8f','#12a5a0','#ffd27a');for(let i=0;i<10;i++){const x=2150+i*260-X*.75+500;blob(x,170+rand(i)*640,60+60*rand(i+4),alpha(['#ffffff','#ffe39a','#7df0d8'][i%3],.22),{seed:i})}for(let i=0;i<4;i++){at(2700+i*620-X*.85+400,150+110*(i%2),.3*i,1);oval(0,0,130,56,'#e0603c');oval(0,-3,114,44,'#ff9a6b');g.beginPath();for(let j=-100;j<=100;j+=12)g.lineTo(j,28*sin(j*.17));pen('#c44624',9);done()}g.restore()}
  g.save();g.translate(-X,0);
  // vỏ nhân với cửa
  path('M2050-60C1960 300 1960 780 2050 1140H2170C2080 780 2080 300 2170-60Z','#4b22a0');path('M2090-60C2000 300 2000 780 2090 1140H2130C2040 780 2040 300 2130-60Z','#8a4be0');oval(2040,540,70,150,'#ffcf5a');oval(2040,540,46,122,'#1b0d4a');for(let i=0;i<8;i++){const a=i/8*TAU;dot(2040+cos(a)*62,540+sin(a)*140,17,'#ff9640')}
  // sợi ADN và máy đọc
  if(X<1950){soi(u=>[-200+u*2150,700+60*sin(u*7)],{n:130,r:62,vong:10,ph:.4,w:16});const mx=240+min(s.t,c2+.6)*250,my=700+60*sin((mx+200)/2150*7)-0;mayDoc(mx,my,1.3,{giay:min(760,60+s.t*230)*(1-smooth((s.t-c2+.1)/.35)),seed:3,look:[.7,.4]});if(X<700){mayDoc(1560+s.t*40,200,.6,{seed:9,giay:200});soi(u=>[1000+u*1100,205+20*sin(u*9)],{n:60,r:26,vong:7,w:8});}}
  // mẩu giấy có chân bơi qua cửa
  const gx=u=>u<1?lerp(900,2040,smooth(u)):u<2?lerp(2040,3060,smooth(u-1)):3060,ug=clamp((s.t-c2+.2)/.95,0,1)+clamp((s.t-c3+.35)/.95,0,1),hd=gx(ug),L=s.t>c2-.05?640:0,an=max(0,s.t-c3-.6)*230;if(L>0){const ong=(o,c,w)=>{g.beginPath();for(let i=0;i<=26;i++){const x=hd-L*i/26+min(an,L-60)*1*(1)-0,xx=min(x,3150),y=lerp(500,560,clamp((x-1500)/600))+36*sin(x*.011-s.t*5)*clamp((2990-x)/300+.15);i?g.lineTo(xx,y+o):g.moveTo(xx,y+o)}pen(c,w)};ong(8,'#7a4a1a',50);ong(0,KEM,46);for(let i=0;i<18;i++){const x=hd-24-i*34+min(an,L-60);if(x>3040)continue;const y=lerp(500,560,clamp((x-1500)/600))+36*sin(x*.011-s.t*5)*clamp((2990-x)/300+.15);box(x-10,y-15,20,30,Object.values(CHM)[i*3%4],4)}}
  // xưởng ribosome: hai khối kẹp, nhả chuỗi hạt cuộn thành linh kiện
  const cx=3260,cy=560,nh=s.t>c3+.6?6*sin(s.t*18):0;softShadow(cx,980,460,40,.35);path(`M${cx-330} ${cy+40}C${cx-330} ${cy+260} ${cx+330} ${cy+260} ${cx+330} ${cy+40}Z`,'#1f4fb0');path(`M${cx-330} ${cy+30}C${cx-330} ${cy+236} ${cx+330} ${cy+236} ${cx+330} ${cy+30}Z`,'#3b7cf5');g.save();g.translate(0,-nh);path(`M${cx-420} ${cy-20}C${cx-460} ${cy-420} ${cx+460} ${cy-420} ${cx+420} ${cy-20}Z`,'#6a35c9');path(`M${cx-420} ${cy-32}C${cx-460} ${cy-420} ${cx+460} ${cy-420} ${cx+420} ${cy-32}Z`,'#9b6cf5');path(`M${cx-300} ${cy-190}C${cx-250} ${cy-310} ${cx-100} ${cy-330} ${cx-40} ${cy-326}`,'#d5c0ff',26);eyes(cx,cy-170,44,{gap:2.7,look:[-.2,.6]});mouth(cx,cy-86,70,{smile:.8,open:s.t>c3+.6?.35+.3*sin(s.t*18):0});g.restore();
  for(let i=0;i<3;i++)dot(cx-160+i*160,cy+120,20,['#ffc53d','#6bffc0','#ff7da0'][duoi(s.t*5+i,3)]);
  const hat=floor(clamp((s.t-s.at('words become'))/1.5+.35)*20*(s.t>c3+.5?1:0)),cuon=smooth((s.t-s.at('become parts')+.1)/.8);for(let i=0;i<hat;i++){const a=i*.9,x=lerp(cx+380+i*34-(20-hat)*0,cx+640+cos(a)*88*sqrt((i%7)/7+.2),cuon),y=lerp(cy-60+70*sin(i*.7+s.t*2),cy+30+sin(a)*88*sqrt((i%5)/5+.2),cuon);const c=['#ff8a5c','#ffc53d','#6bffc0','#ff7da0','#5fd4ff'][i%5];dot(x+3,y+4,27,dark(c,.4));dot(x,y,27,c);dot(x-8,y-9,7,'#ffffffaa')}
  if(cuon>.6){g.save();fade((cuon-.6)*2.5);hemo(cx+640,cy+30,1.55*outBack((cuon-.6)*2.5),{rot:.1*sin(s.t*3)});g.restore()}
  g.restore();motes(16,{r:6,a:.4})},

'a-to-t'(s){const f0=s.at('an A became a T'),c2=s.at('One letter'),q2=inOut((s.t-c2+.15)/.7);
  if(q2<1){g.save();g.translate(0,-H*q2);bg('#143a8c','#1f62c9','#35a7e8');rays(960,470,{c:'#ffffff',a:.07});for(let i=0;i<22;i++)oChu(rand(i)*W+20*sin(s.t+i),frac(rand(i+7)+s.t*.02)*H,60+50*rand(i+2),chu4(i),{a:.13,rot:rand(i)*3});
    camera(960+20*sin(s.t),540,1+.10*s.t/4);const lat=clamp((s.t-f0-.05)/.5),bi=lat>.5;const sq='CTGAGGAG';
    thang(960-4*188+94,430,188,sq,{boT:i=>i===3?0:0,nh:4,kt:i=>i===3?'mo':'on',kd:i=>i===3&&bi?'sai':'on'});
    // ô giữa lật
    const x=960-4*188+94+3*188,y=430-188*.52;const no=lat>0&&lat<1?90*sin(lat*PI):0;glow(x,y,340*seg(lat,.4,1),'#ff3b4e',.8);oChu(x,y-no,188*(1+.18*sin(lat*PI))*(bi?1.08:1.02),bi?'T':'A',{kieu:bi?'sai':'on',sx:max(.04,abs(cos(lat*PI))),rot:bi?.05*sin(s.t*24)*(1-clamp((s.t-f0-.6)/1)):0});oChu(x,430+188*.52,188,bi?'A':'T',{kieu:bi?'sai':'on'});if(bi)shock(x,y,s.t-f0-.3,{r:520,c:'#ff6a7a',w:40});
    // bút đứng xem
    but(1330,846,1.1,{look:[-.9,-.7],dir:1,mood:bi?1:0,smile:bi?-.5:.4,open:bi?.6:0,lh:bi?[-70,-60]:[-104,50],rh:bi?[74,-60]:[104,50]});done();g.restore()}
  if(q2>0){g.save();g.translate(0,H*(1-q2));const t2=s.t-c2,dg=s.at('slightly sticky'),be=smooth((s.t-dg-.35)/.9);
    // bên trong hồng cầu, linh kiện dính nhau thành thanh
    bg('#6e0f35','#a31d48','#d93a55');for(let i=0;i<24;i++){g.save();fade(.22);hemo(rand(i)*W,frac(rand(i+3)-s.t*.03)*H,.5+.4*rand(i),{mat:0,rot:i+s.t*.3});g.restore()}
    const SC=5.4,cx0=1190,cy0=575;at(cx0,cy0,-.35);g.save();fade(.35*(1-be));oval(20,40,470,440,'#3a0420');g.restore();done();hongCau(cx0,cy0,SC,{liem:be,rot:-.35,mat:0});
    // băng chuyền từ xưởng
    path('M-60-40H420C520 100 500 300 380 380H-60Z','#6a35c9');path('M-60-40H380C470 90 460 270 350 340H-60Z','#9b6cf5');eyes(170,150,42,{gap:2.7,look:[.7,.5]});mouth(190,250,80,{smile:.6,open:.4+.3*sin(s.t*12)});
    const N=11;for(let i=0;i<N;i++){const t0=.15+i*.26,u=t2-t0;if(u<0)continue;const bb=lerp(-1.42,1.42,(i+.5)/N),rx=lerp(lerp(-62,62,(i+.5)/N),-46+cos(bb)*78,be),ry=lerp((i%2?7:-7),sin(bb)*93,be)*1+0,wx=rx+(be>.5?0:0),ca=cos(-.35),sa=sin(-.35),gx=cx0+SC*(wx*ca-ry*sa),gy=cy0+SC*(wx*sa+ry*ca)+(i%2?16:-16)*(1-be),tt=be*(bb*.9),e=smooth(u/.75),x=lerp(330,gx,e),y=lerp(300,gy,e)-170*sin(e*PI)*(.4+.6*rand(i));hemo(x,y,1.02,{dinh:1,rot:lerp(-2,(i%2?.35:-.35)+tt,e),look:e>.9?[.6,.3]:[.3,0],smile:e>.95?-.3:.6,mat:1});}
    if(be>.05&&be<1)for(let i=0;i<8;i++){const a=i/8*TAU;line(cx0+cos(a)*520,cy0+sin(a)*480,cx0+cos(a)*(560+40*sin(s.t*20+i)),cy0+sin(a)*(520+40*sin(s.t*20+i)),'#ffd0d8',9*(1-be))}if(be>.7){g.save();fade((be-.7)*3.3);at(cx0+30,cy0-20,-.1);done();g.restore()}
    // màng tế bào bị thanh cứng đẩy méo
    done()}},

'eight-million'(s){const c2=s.at('For most of history'),c3=s.at('but never touch'),q=inOut((s.t-c2+.4)/1.1),len=outCubic(s.t/2.2);bg('#1a0d3a','#43206e','#c2476e');stars({n:120,a:.8});
  camera(960,lerp(540,430,q),1);glow(960,330,900,'#ff7da0',.35);
  // trang sách khổng lồ mọc như trăng sau kính
  const py=lerp(980,330,q);glow(960,py,620*q,'#ffe7b0',.8);at(960,py,0,1);to(0,0,520,.0,{seed:2,h:1.12,sai:1});done();
  if(q>.4){const a=(q-.4)/.6;g.save();fade(a);box(640,py-320,640,640,'#8fe6ff33',26);g.beginPath();g.roundRect(640,py-320,640,640,26);pen('#d8f7ff',12);path(`M690 ${py+300}L${900} ${py-300}H${980}L${770} ${py+300}Z`,'#ffffff22');path(`M820 ${py+300}L${1030} ${py-300}H${1050}L${840} ${py+300}Z`,'#ffffff22');g.restore();
    // tay bác sĩ chạm kính, vòng sóng
    const h=smooth((s.t-c3+.75)/.7),lui=.0+20*sin(max(0,s.t-c3)*2.2);tayBan(lerp(1750,1240,h)+lui,lerp(1000,py+230,h),.92,-.62,{dir:-1,tay:'#ffffff',da:'#c98a5f',dai:900});if(s.t>c3-.05)for(let i=0;i<3;i++){const u=s.t-c3-i*.5;if(u>0&&u<1.4){g.save();fade(1-u/1.4);ring(1130,py+70,30+190*u,'#ffffff',9);g.restore()}}}
  // đồi người, mỗi người một cuốn sách có dải đỏ
  for(let r=0;r<5;r++){const y=690+r*92+lerp(260,0,outCubic((s.t+.5-r*.08)/1.2))+q*70*(r/4)+26*r*q,sc=.32+r*.12,n=ceil2(W/(150*sc*1.25))+2;hills(y+40,mix('#5c2a80','#241050',r/4),{amp:18,seed:r+4});for(let i=0;i<n;i++){const x=(i-.5+(r%2)*.5)*150*sc*1.25,yy=y+18*sin(i*1.9+r)+3*sin(s.t*2+i),k=duoi(rand(i*3+r*17)*10,10),sang=seg(s.t,.25+rand(i+r*30)*1.6,.6+rand(i+r*30)*1.6);
      g.drawImage(layer('nguoi'+k,200,300,()=>{const f=FOLK[k%5],ao=['#4a6bd8','#e06a5c','#38a89a','#d99a3c','#8f5bd0','#cf4f86','#4f8fc9','#7fa04a','#b0586a','#5a5ad0'][k];path('M20 300C10 180 50 150 100 150C150 150 190 180 180 300Z',ao);path('M120 152C160 160 188 200 180 300H140C152 240 146 190 120 152Z',dark(ao,.2));box(84,120,32,44,dark(f.skin,.2),10);if(k%2)for(const d of[-1,1])dot(100+d*46,100,26,f.hair);dot(100,84,54,f.hair);oval(102,94,42,44,f.skin);path('M58 84C70 60 120 44 146 78C150 40 120 24 100 24C70 24 50 50 58 84Z',f.hair);curve(78,96,86,102,94,96,'#1c123b',5);curve(110,96,118,102,126,96,'#1c123b',5);curve(90,118,101,114,112,118,'#1c123b',4)}),x-100*sc,yy-190*sc,200*sc,300*sc);
      if(sang>0){glow(x,yy-20*sc+40*sc,95*sc*sang,'#ffe27a',.75);box(x-42*sc,yy-10*sc+20*sc,84*sc,62*sc,KEM,5*sc);box(x-2*sc,yy+10*sc,4*sc,62*sc,KEM3);box(x+10*sc,yy+6*sc,14*sc,80*sc,DO,2);dot(x-40*sc,yy+50*sc,13*sc,'#e8b08a');dot(x+42*sc,yy+50*sc,13*sc,'#e8b08a')}}}
  done();const p=s.on('eight million',.45,.1)*(1-smooth((s.t-c2+.5)/.4));if(p>0)tag(960,250,'8 million',{p,size:120,b:DO2,pad:46})}
});

// ==== src/30-but.js
// CHƯƠNG 2. LÝ LỊCH CÂY BÚT (cảnh 14–17)
KZ.enter({'strange-past':{type:'iris',x:960,y:600,len:.6},'notebook':{type:'zoom',x:1200,y:420,len:.6},'new-note':{type:'wipe',dir:'left',len:.55}});
// virus: đầu nhiều mặt, chân nhện
function vr(x,y,s,o={}){const {rot=0,c='#ff4fa0',look=[-.5,.3],t=T}=o;at(x,y,rot,s);for(const d of[-1,1])for(let i=0;i<3;i++){const q=6*sin(t*7+i+d);limb(d*10,74,d*(46+i*34),150+q,46,58,d>0?-1:1,'#7a1f7a',8)}box(-13,30,26,62,'#c23a9a',4);for(let i=0;i<4;i++)box(-13,36+i*14,26,5,'#7a1f7a');poly([[0,-86],[62,-48],[62,18],[0,52],[-62,18],[-62,-48]],c);poly([[0,-86],[62,-48],[62,18],[0,52],[18,-14]],dark(c,.22));poly([[0,-86],[-62,-48],[0,-30],[62,-48]],lite(c,.28));eyes(0,-6,15,{gap:2.5,look,mood:-1.3});mouth(0,22,22,{smile:-.6});done()}
// lòng vi khuẩn
function trongKhuan(o={}){const {dx=0}=o;bg('#0f5a3c','#1f8f4e','#8fd44a');glow(700,420,900,'#e8ff8a',.35);for(let i=0;i<30;i++){const x=((i*131-dx*.4)%2200+2200)%2200-140,y=130+800*rand(i);g.save();fade(.3);dot(x,y,14+22*rand(i+3),i%3?'#d9ff9a':'#0f5a3c');g.restore()}soi(u=>[960+760*cos(u*TAU+.4)*(1+.12*sin(u*TAU*3)),600+250*sin(u*TAU+.4)*(1+.2*cos(u*TAU*4))],{n:220,r:20,vong:34,ph:T*.4,w:7,c1:'#0f6b4a',c2:'#2fae62',mau:0,a:.55});
  for(const d of[-1,1]){g.beginPath();g.moveTo(-60,540+d*700);for(let x=-60;x<=W+60;x+=60)g.lineTo(x,540+d*(486+12*sin(x*.01+T+d)));g.lineTo(W+60,540+d*700);fill('#0b4a30');for(let i=0;i<34;i++){const x=i*60-20;dot(x,540+d*(500+12*sin(x*.01+T+d)),20,'#c8f06a');dot(x,540+d*(500+12*sin(x*.01+T+d))-5,8,'#f3ffc4')}}}
KZ.film({
'strange-past'(s){const b=s.on('It used to',.5,.05),[qx,qy]=shake(9*bump(s.t,s.at('bacteria')-.15,s.at('bacteria'),s.at('bacteria')+.2,s.at('bacteria')+.7));camera(960-qx,540-qy,lerp(1.2,1,inOut(b)));bg(mix('#0c3324','#14603f',b),mix('#0a2419','#2f9a4e',b));
  for(let i=0;i<9;i++){const x=i*240+20;g.save();fade(lerp(.35,.6,b));path(`M${x-120}-40C${x-90} 300 ${x-140} 600 ${x-100} 900H${x+100}C${x+60} 600 ${x+130} 300 ${x+100}-40Z`,i%2?'#0f4a34':'#0b3a29');g.restore()}
  // sếp cũ: con vi khuẩn khổng lồ
  if(b>0){const y=lerp(980,430,outBack(b));bacteria(1010,y,4.0,{c:'#86d94a',rot:-.12+.02*sin(s.t*2),mood:-1.1,open:.3+.35*abs(sin(s.t*7))*(s.hit('bacteria')>-.2?1:0),len:90})}
  // màn nhung kéo ra hai bên, khán giả ngồi dưới
  if(b<1)for(const d of[-1,1]){const w=980*(1-inOut(b)*.96);for(let i=0;i<8;i++){const u0=i/8,u1=(i+1)/8,xa=d<0?-20+w*u0:W+20-w*u0,xb=d<0?-20+w*u1:W+20-w*u1;path(`M${xa}-40H${xb}Q${xb+8*sin(s.t*2+i)} 500 ${xb} 960H${xa}Q${xa+8*sin(s.t*2+i-1)} 500 ${xa}-40Z`,i%2?'#a31e5c':'#c62a6c');}}box(-20,-20,W+40,92,'#7a1450');for(let i=0;i<13;i++){dot(20+i*157,72,78,i%2?'#e2447c':'#c62a6c')}for(let i=0;i<13;i++)dot(98+i*157,30,9,VANG);
  oval(960,960,1300,190,'#0a2419');oval(960,948,1200,160,mix('#8a2a6a','#1c6b45',b));g.save();fade(1-.4*b);poly([[900,-60],[1020,-60],[1330,960],[590,960]],vgrad(-60,960,'#fff6c499','#fff6c40d'));oval(960,945,370,72,'#fff2b066');g.restore();
  const di=smooth(s.t/1.0),x=lerp(420,lerp(960,690,b),di);but(x,722,1.18,{buoc:di<1?s.t*2.4:0,look:b>.4?[.9,-.9]:[.2,0],mood:b>.4?1.4:0,smile:b>.4?-.5:1,rh:b>.4?[80,-40+6*sin(s.t*30)]:[96,-20+30*sin(s.t*9)],lh:b>.4?[-80,-30+6*sin(s.t*30)]:[-104,60]});
  // bút đội mũ lính gác cũ
  for(let i=0;i<9;i++){const x=110+i*215,y=1085+10*sin(s.t*3+i);dot(x,y,74,'#2a0d3e');dot(x-34,y-62,20,'#2a0d3e');dot(x+34,y-62,20,'#2a0d3e')}
  if(b>.5){const q=outBack((b-.5)*2);at(1500,820,.06*sin(s.t*3),q);box(-150,-90,300,180,'#7a4a1a',12);box(-134,-76,268,152,KEM,8);butCon(-66,6,.42,3,{khan:0});box(10,-44,100,14,MUC,7);box(10,-14,80,12,'#9aa4c8',6);box(10,12,100,12,'#9aa4c8',6);box(10,38,60,12,'#9aa4c8',6);done()}
  done()},

'notebook'(s){const v=s.at('When one comes back'),d=s.at('the pen reads'),k=s.at('finds the match'),c=s.at('cuts'),dx=s.t*10;const [qx,qy]=shake(12*(bump(s.t,v-.1,v,v+.1,v+.5)+bump(s.t,c-.02,c,c+.1,c+.5)));camera(960-qx,540-qy,1.02);trongKhuan({dx});
  // dây phơi mẩu giấy, mỗi mẩu là một đoạn chữ của con virus cũ
  const Y=x=>190+70*sin((x-100)/1720*PI);curve(60,190,960,330,1860,190,'#5a3a1a',9);for(let i=0;i<7;i++){const x=240+i*240,y=Y(x)+8,p=outBack((s.t+.25-.33*i)/.4),lay=i===4?smooth((s.t-d+.25)/.3):0;if(p<=0||lay>=1)continue;at(x,y,.07*sin(s.t*2+i)+lay*.6,p);g.save();fade(1-lay);box(-84,0,168,196,'#0b4a3066',8);box(-90,-6,168,196,i===4?'#ffe9a8':KEM,8);for(let j=0;j<4;j++)oChu(-60+j*37,130,36,chu4(i*5+j*3));const ck=['#ff4fa0','#a57cff','#ff8a3d','#38c7f0'][i%4];at(-6,54,0,.34);poly([[0,-86],[62,-48],[62,18],[0,52],[-62,18],[-62,-48]],ck);poly([[0,-86],[62,-48],[62,18],[0,52],[18,-14]],dark(ck,.22));for(const e of[-1,1])line(e*10,70,e*60,120,'#7a1f7a',12);eyes(0,-6,17,{gap:2.4,mood:-1,shut:0});done();path('M-14-20H2V22L-6 32L-14 22Z','#e8743a');g.restore();done()}
  // vi khuẩn lục lại sổ: nét mặt ở góc? không cần, bút trực ca
  const vao=outCubic((s.t-v+.25)/1.5),cat=s.t-c;
  // con virus bám ngoài màng, bơm sợi vào
  if(s.t>v-.4){const y=lerp(-260,-10,outBack((s.t-v+.4)/.5));vr(1560,y+60,1.35,{rot:PI*.0+.05*sin(s.t*5)});burst(1560,120,s.t-v+.1,{n:16,r:260,c:['#c8f06a','#fff']})}
  const fv=u=>{const q=[[1560,230],[1500,520],[1180,760],[760,690],[420,560]],i=min(3,floor(u*4)),k=u*4-i,a=q[max(0,i-1)],b=q[i],c2=q[i+1],d2=q[min(4,i+2)];const f=(p0,p1,p2,p3)=>.5*(2*p1+(p2-p0)*k+(2*p0-5*p1+4*p2-p3)*k*k+(3*p1-p0-3*p2+p3)*k*k*k);return[f(a[0],b[0],c2[0],d2[0]),f(a[1],b[1],c2[1],d2[1])+14*sin(u*14-s.t*6)*(cat<0?1:.3)]};
  if(vao>0){if(cat<0){soi(fv,{n:150,r:36,vong:11,ph:s.t*5,w:13,c1:'#ff4fa0',c2:'#a02ad0',u1:vao});const e=fv(max(.01,vao)),e2=fv(max(0,vao-.02));at(e[0],e[1],atan2(e[1]-e2[1],e[0]-e2[0]));oval(20,0,58,46,'#c2208a');oval(16,-6,50,36,'#ff4fa0');eyes(26,-10,13,{gap:2.3,mood:-1.4});mouth(30,14,24,{smile:-.5,open:.4});done()}
    else{const n=6;for(let i=0;i<n;i++){const a=i/n+.012,b=(i+1)/n-.012,m=fv((a+b)/2),k=outCubic(cat/1.1),dy=min(300-(i%3)*46-(m[1]-560),360*max(0,cat-.15)**2);at(m[0]+(i-2.5)*70*k,m[1]+dy+(i%2?-60:60)*k,(i%2?1:-1)*k*.8);g.translate(-m[0],-m[1]);soi(fv,{n:150,r:36,vong:11,ph:s.t*2,w:13,c1:'#ff4fa0',c2:'#a02ad0',u0:a,u1:b});done()}for(let i=1;i<6;i++){const m=fv(i/6);burst(m[0],m[1],cat-.04*i,{n:12,r:190,c:['#fff','#ffe08a','#ff9ad0'],size:12,dur:.6})}g.save();fade(.8*clamp(1-cat*8));bg('#ffffff');g.restore()}}
  // bút: trực dưới dây phơi → giật mẩu giấy → lao dọc sợi, cắt
  const lay=smooth((s.t-d+.3)/.4),kh=smooth((s.t-k+.2)/.5),q=clamp((cat+.32)/.42),nhay=sin(lay*PI)*150;let px=lerp(lerp(560,1010,lay),900,kh),py=lerp(700-nhay,lerp(700,520,kh),lay),rot=0;if(q>0){px=lerp(900,560,outCubic(q))+0;py=lerp(520,640,q)-120*sin(q*PI);rot=-q*PI*2}but(px,py-(s.t<v-.3?70*abs(sin((s.t+.1)/.66*PI)):0),1.12,{rot,dir:lay>0?1:1,khan:lay>.8?'#ffe39a':null,nap:s.t>k?1-smooth((s.t-k)/.25):1,keo:cat<0?.9*smooth((s.t-k-.15)/.3):.25,look:s.t<v-.2?[.2,-1]:s.t<k?[.8,-.6]:[.2,.9],mood:s.t>v?-1.1:0,smile:cat>.3?1:s.t>v?-.2:.6,san:lay<.02?1:0,buoc:lay>0&&kh<.5?s.t*2:0,rh:lay>0&&lay<1||s.t<v-.3?[70,-140]:cat>.4?[70,-90]:[100,30],lh:cat>.4?[-70,-90]:[-100,40]});
  done()},

'new-note'(s){const c1=s.at('Give the pen'),h=s.at('it will hunt'),go=clamp((s.t-h)/.45),z=inOut((s.t-h-.1)/.55),th=smooth((s.t-.7)/.8),qu=smooth((s.t-c1+.2)/.9);
  if(z<1){g.save();camera(960,540,1+.04*s.p+.6*inCubic(z));bg('#d6fbf4','#a9efe6');
    // phòng thí nghiệm: cửa sổ, kệ ống nghiệm, kính hiển vi, bảng viết
    for(let i=0;i<4;i++){box(80+i*470,-10,360,30,'#ffffff',10);glow(260+i*470,20,240,'#ffffff',.5)}box(80,130,520,330,'#0f7f86',18);box(98,148,484,294,'#13a0a2',10);soi(u=>[130+u*420,250+16*sin(u*7)],{n:60,r:30,vong:4,ph:s.t,w:9});for(let i=0;i<4;i++)box(140,330+i*26,300-50*(i%2),9,'#ffffffaa',4);
    box(1330,250,520,20,'#0f7f86',6);box(1330,470,520,20,'#0f7f86',6);for(let i=0;i<6;i++){const x=1360+i*82,c=['#ff7da0','#ffc53d','#8c5cf2','#38c7f0','#ff9640','#5fdc8a'][i];path(`M${x} 130H${x+44}V220C${x+44} 256 ${x} 256 ${x} 220Z`,'#ffffffcc');path(`M${x} 180H${x+44}V220C${x+44} 256 ${x} 256 ${x} 220Z`,c)}for(let i=0;i<4;i++){const x=1360+i*125;path(`M${x+26} 350H${x+58}V390L${x+88} 470H${x-4}L${x+26} 390Z`,'#ffffffcc');path(`M${x+18} 415H${x+68}L${x+88} 470H${x-4}Z`,['#8c5cf2','#5fdc8a','#ff7da0','#ffc53d'][i])}
    box(-50,820,2100,300,'#0f7f86');box(-50,820,2100,22,'#ffffff');for(let i=0;i<3;i++){oval(260+i*150,872,64,18,'#ffffff');oval(260+i*150,868,52,13,['#ffb3c8','#ffe08a','#c9b3ff'][i])}
    at(1660,820,0,1.5);path('M-90 0C-90-24 90-24 90 0Z','#2b2350');path('M50-10C110-70 100-170 30-200L14-174C60-150 66-80 20-20Z','#3b4fb8');at(6,-170,.42);box(-26,-90,52,130,'#ffffff',10);box(-20,-130,40,50,'#2b2350',8);box(-16,40,32,40,VANG,6);done();box(-70,-62,120,14,'#2b2350',6);done();
    // lịch
    const n=s.on('twenty twelve',.4,.15);if(n>0&&z<=0)tag(820,190,'2012',{p:n,size:96,b:DO,pad:36,r:-.04});
    // bút ngồi trên bục, đổi khăn
    box(830,790,260,60,'#ffffff',14);box(830,822,260,28,'#cfe9ea',10);const doi=qu>.55;but(960+(qu<.5&&th>.5?3*sin(s.t*36):0),592,1.16,{khan:th<.45?VANG:doi?'#35d6c0':null,look:qu<.1?[-.8,.6]:doi?[.9,-.1]:[.8,.6],smile:doi?1:qu>0?.2:-.3,mood:th>.1&&!doi?1:0,san:0,lh:[-92,90],rh:doi?[90,-30]:[92,90],bep:.35*bump(s.t,h-.45,h-.12,h-.02,h+.08)});
    // tay găng trái kéo khăn cũ đi
    const tx=lerp(420,lerp(860,260,smooth((s.t-1.1)/.9)),th<.02?0:smooth((s.t-.2)/.7)),ty=lerp(1250,lerp(690,560,smooth((s.t-1.1)/.9)),smooth((s.t-.15)/.7)),roi=smooth((s.t-2.4)/.7);
    const daiKhan=(x,y,c,r,w=300)=>{at(x,y,r);g.beginPath();g.moveTo(0,-20);g.bezierCurveTo(w*.3,-46+14*sin(s.t*5),w*.6,14*sin(s.t*5),w,-14+10*sin(s.t*5+1));g.lineTo(w,26+10*sin(s.t*5+1));g.bezierCurveTo(w*.6,42+14*sin(s.t*5),w*.3,-6+14*sin(s.t*5),0,22);fill(c);for(let i=0;i<8;i++){const u=(i+.7)/8.4;box(u*w-8,-12+12*sin(s.t*5+u*4)*u,17,26,Object.values(CHM)[(i*(c===VANG?1:3))%4],3)}done()};
    if(th>=.45)daiKhan(tx-10,ty-60+roi*900,VANG,.35-roi,260);tayBan(tx-20,ty+90+roi*700,1.0,.75,{gang:1,dang:'cam',tay:'#ffffff'});
    // tay phải mang khăn mới tới
    const kx=lerp(2100,lerp(1330,1090,smooth((s.t-c1+.2)/.7)),smooth((s.t-c1+1.1)/.8)),ky=lerp(500,655,smooth((s.t-c1+.2)/.7)),ra=smooth((s.t-c1-1.0)/.6);if(!doi&&s.t>c1-1.1)daiKhan(kx-40,ky-50,'#35d6c0',PI-.15,250);tayBan(kx+60+ra*700,ky+70+ra*300,1.0,-1.0,{dir:-1,gang:1,dang:'cam',tay:'#ffffff'});if(doi)burst(960,640,s.t-c1-.35,{n:20,r:300,c:['#35d6c0','#ffffff','#ffc53d'],size:12});done();g.restore()}
  if(z>0){g.save();fade(z);const u=s.t-h;camera(960,540,1);bg('#ff8a3d','#ffb84d','#ffe08a');speedLines({n:26,a:.5,sp:3.2,len:380});
    // lao qua rừng chữ tới câu được chọn
    for(let r=0;r<5;r++)for(let i=0,n=ceil2(W/([70,96,130,96,150][r]*1.25))+2;i<n;i++){const sz=[70,96,130,96,150][r],yy=[120,280,860,1000,1010][r],v=[260,420,900,620,1300][r],x=((i*sz*1.25-u*v)%(n*sz*1.25)+n*sz*1.25)%(n*sz*1.25)-sz;if(r===4&&i%4)continue;oChu(x,yy,sz,chu4(i+r*31),{a:[.35,.55,.8,.7,1][r],rot:.1*sin(i+u*3)})}
    const tx=lerp(2500,1560,smooth(u/1.7)),g8=smooth((u-1.0)/.5);glow(tx,560,360*g8,'#ffffff',.9);const sq='GACT';for(let i=0;i<4;i++)oChu(tx-126+i*84,560,84,sq[i],{kieu:g8>.4?'vang':'on'});box(tx-176,506,352,108,'#ffffff00');g.beginPath();g.roundRect(tx-182,500,364,120,22);pen(alpha('#ffffff',g8),10);
    but(lerp(300,980,smooth(u/1.6)),540+22*sin(u*7),1.25,{rot:.95+.05*sin(u*9),khan:'#35d6c0',bay:2.4,chan:1,san:0,look:[.6,-.8],smile:1,lh:[-60,-70],rh:[96,-110],buoc:u*2.6});done();g.restore()}
  },

'twenty-letters'(s){const k0=s.at('twenty letters'),j=s.at('That is its'),e=s.at('entire');
  // pha 1: đi sát dọc khăn, đếm từng ô; rồi lùi ra thấy trọn hai mươi ô
  const A=()=>{const ST=262,v=clamp((s.t+.15)/(j-1.0)),dau=lerp(2,20.4,smooth(v)),lui=inOut((s.t-j+1.15)/.75),cx=lerp((dau-1.3)*ST,10*ST,lui),k=lerp(1.12,.335,lui);bg('#5a2bb0','#8c4be0','#ff8fb0');for(let i=0;i<9;i++){const x=((i*330-cx*.35)%2700+2700)%2700-300;g.save();fade(.13);oval(x,160+780*rand(i),230,70,'#fff',.35);g.restore()}
    camera(cx,540,k);const Y=i=>560+74*sin(i*.55-s.t*2.2),X=i=>i*ST;g.beginPath();for(let i=-1;i<=dau+.3;i+=.25)g.lineTo(X(i),Y(i)+22);pen(dark('#35d6c0',.35),372);g.beginPath();for(let i=-1;i<=dau+.3;i+=.25)g.lineTo(X(i),Y(i));pen('#35d6c0',352);g.beginPath();for(let i=-1;i<=dau+.3;i+=.25)g.lineTo(X(i),Y(i)-146);pen('#a8f5e6',18);
    for(let i=1;i<=20;i++){const b=dau-i-.2;if(b<=0)break;const q=bump(b,0,.35,.5,1.2);oChu(X(i),Y(i)-34*q,238*(outBack(clamp(b/.5))+.06*q),chu4(i*2+38),{rot:.05*cos(i*.55-s.t*2.2)})}
    const bx=X(dau+1.15),by=Y(dau)-60;but(bx,by,lerp(1.75,2.6,lui),{khan:null,look:lui>.5?[-.9,.3]:[-.6+.9*(sin(s.t*3)>0),.1],smile:1,buoc:v<1?s.t*2.4:0,san:0,lh:[-96,60],open:v<1?.3:0});done();
    const n=clamp(floor(dau-.2),0,20);if(lui<.6){at(250,190,-.05,1-inCubic(lui));box(-130,-105,270,220,'#2a105a77',30);box(-138,-115,270,220,KEM,30);text(-3,2,String(max(1,n)),170,{c:DO,w:900});done()}};
  // pha 2: ba bảng mô tả công việc trên tường; bảng của bút chỉ có một dòng
  const B=()=>{const t=s.t-j,z=smooth((s.t-e+.1)/1.1);camera(lerp(960,1360,z),lerp(540,590,z),lerp(1.0,1.42,z));bg('#ffb86b','#ff9a6b','#e8566b');for(let i=0;i<10;i++)box(i*230-120,-200,115,1500,'#ffffff12');box(-300,960,2600,400,'#8c203c');box(-300,960,2600,16,'#ffb38a');
    for(let q=0;q<3;q++){const v=outBack((t+.35-.13*q)/.4);if(v<=0)continue;const x=400+q*560;at(x,lerp(-500,500,v),(q-1)*.02+.01*sin(s.t*2+q));box(-215,-370,450,760,'#5a142c66',26);box(-225,-380,450,760,'#a8623a',26);box(-200,-340,400,690,'#fffaf0',12);path('M-80-420H70L96-350H-106Z','#c9d3ff');box(-170,-310,340,190,['#ffd1a8','#c9f0ff','#ffd1dc'][q],14);clip(()=>g.roundRect(-170,-310,340,190,14),()=>{if(q===0)mayDoc(0,-190,.62,{look:[.2,.1]});if(q===1)tho(0,-205,.72,{i:0,san:0,look:[.2,0]});if(q===2)butCon(0,-170,.72,2)});
      const N=q===2?1:9;for(let i=0;i<9;i++){const y=-80+i*46;if(i<N){const w=clamp((t-.1-.05*i)*4);if(q===2){for(let c=0;c<20;c++)oChu(-171+c*18,y+4,17*w,chu4(c*2+40));}else{box(-170,y-9,18,18,['#ff9640','#38c7f0'][q],4);box(-138,y-7,[280,220,300,180,260,240,290,200,250][(i+q*4)%9]*w,14,'#b9b3c9',7)}}else line(-170,y+8,170,y+8,'#eadfca',3)}done()}
    const nv=s.on('entire',.35,.05);but(1785,770,1.2,{dir:-1,khan:null,look:[.7,-.2],smile:.3,mood:nv,lh:nv>.4?[-112,-30]:[-104,50],rh:nv>.4?[112,-30]:[104,50],lid:nv*.3});done()};
  doi((s.t-j+.4)/.5,A,B,'ngang')},

});

// ==== src/40-tim.js
// CHƯƠNG 3. TÌM MỘT DÒNG (cảnh 18–23)
KZ.enter({'no-search':{type:'fade',len:.36,c:'#12083a'},'password':{type:'push',dir:'down',len:.5},'crowd':{type:'flash',len:.4},'match':{type:'zoom',x:960,y:560,len:.6}});
// lưỡi kéo dùng chung khi bút lật ngược cắt
function dut(f,t,o={}){const {u=.5,ho=.06}=o;return[u-ho/2,u+ho/2]}
KZ.film({
'no-search'(s){const d=s.at('There is no index'),z=inOut((s.t-d+.3)/1.3),k=lerp(1.18,.9,smooth(s.t/s.d));bg('#160a45','#34168c','#7a35d0');stars({n:50,a:.35});
  camera(960,lerp(600,520,smooth(s.t/s.d)),k);glow(1300,300,800,'#c06aff',.4);
  // rừng sợi ADN trải tới chân trời, lớp xa nhỏ và mờ
  for(let r=0;r<8;r++){const y=430+r*r*10+r*36,sc=.16+r*.13,c=mix('#6a3ad0','#ff7da0',r/7),c2=mix('#4a5ae0','#5fd4ff',r/7);for(let j=0;j<2;j++)soi(u=>[-300+u*2520,y+j*22*sc+70*sc*sin(u*(6+r)+r*2+j*2.5+s.t*.25)+30*sc*sin(u*17+j)],{n:round(lerp(90,120,r/7)),r:52*sc,vong:lerp(40,9,pow(r/7,.6)),ph:s.t*.5+r+j,w:max(3,13*sc),c1:c,c2:c2,mau:r>2,bac:r>1,a:lerp(.35,1,r/7)});if(r===3||r===5){g.save();fade(.35);box(-400,y+20,2800,60,vgrad(y+20,y+80,'#a35af000','#a35af0'));g.restore()}}
  // mỏm đá sợi, bút đứng nhìn xuống
  path('M-300 1300V560C-100 520 200 530 420 566C560 590 600 660 540 760C480 900 520 1100 420 1300Z','#1b0d4a');path('M-300 560C-100 520 200 530 420 566C500 580 556 606 566 640C420 600 100 590-300 620Z','#5a35b8');for(let i=0;i<8;i++)curve(-100+i*70,640+20*sin(i),-60+i*66,800,-100+i*62,1000,'#2f1a78',16);
  // Đom bay ngang rọi đèn, quầng sáng bé xíu giữa mênh mông
  const v=s.on('among',1.0,.5,outCubic),dx=lerp(2250,1130,v)+120*sin(s.t*.9),dy=lerp(100,330,v)+26*sin(s.t*1.6),lx=dx-60+260*sin(s.t*.9+.6),ly=800+20*sin(s.t*2);if(v>0){g.save();poly([[dx-26,dy+130],[dx+26,dy+130],[lx+150,ly],[lx-150,ly]],vgrad(dy+130,ly,'#fff2a0cc','#fff2a022'));g.restore();oval(lx,ly,155,40,'#fff2a055');dom(dx,dy,.9,{dir:-1,look:[.3,1],glow:1,smile:.2,mood:.8,open:.2})}
  const no=s.hit('no index')>-.1,no2=s.hit('no search box')>-.1;but(290,356,1.02,{look:[.8,.7],mood:.9,smile:-.3,open:no2?.5:0,rh:no2?[70,-66]:no?[104,-10]:[86,-40],lh:no2?[-70,-66]:[-100,50],khan:'#35d6c0',bay:1.8});
  // bảng mục lục và ô tìm kiếm trống: rơi xuống vực
  const rơi=0;for(const[p,t0,ve]of[[0,s.at('no index'),()=>{box(-110,-130,220,260,KEM,10);box(-80,-104,160,22,DO,8);for(let i=0;i<5;i++){box(-80,-60+i*36,100,12,'#c9bfa8',6);box(50,-60+i*36,30,12,'#c9bfa8',6)}}],[1,s.at('no search box'),()=>{box(-220,-46,440,92,'#ffffff',46);box(-220,-46,440,92,'#d9d3ff66',46);ring(-160,-4,20,MUC,9);line(-146,12,-130,28,MUC,10);if(frac(s.t*2)<.5)box(-100,-22,6,44,MUC)}]]){const u=s.t-t0+.35;if(u<0)continue;const pp=outBack(u/.3),f=max(0,u-.62);at((p?1500:1180)+f*160,430+900*f*f,f*3*(p?-1:1),pp*(p?1.0:.9));ve();if(f>0)eyes(0,p?0:30,14,{gap:3,mood:1.5});done()}
  done()},

'password'(s){const b=s.at('it bumps'),gg=s.at('two G'),no=s.at('No password'),nhip=.62,tt=max(0,s.t-.15);bg('#0d3b5c','#13707f','#3fc7a0');
  // hàng bậc chữ; bút nhảy từng bậc một, tới cặp GG thì cửa mở
  const sq='TCAGTACTGACATCGGTACA',A=190,iGG=14,nhay=t=>{const g0=gg-.1,n=min(floor((t)/nhip),20);return n};const tong=7,tg=gg+.25,hopT=tg/tong; // bảy cú nhảy đều tới bậc GG
  const seqi=[1,4,3,7,6,10,12,14];const u=clamp(tt/hopT,0,tong),i0=min(tong-1,floor(u)),k=u-i0,xa=seqi[i0]*A,xb=seqi[min(tong,i0+1)]*A,den=u>=tong,X=lerp(xa,xb,k)+(den?A/2:lerp(0,i0===tong-1?A/2:0,k)),cam=lerp(X,X+260,den?smooth((s.t-tg)/.8):0);
  g.save();g.translate(0,0);for(let i=0;i<6;i++){const x=((i*420-cam*.3)%2520+2520)%2520-300;soi(q=>[x+60*sin(q*5+i),-80+q*1250],{n:60,r:40,vong:6,ph:i+s.t*.3,w:12,c1:'#1c8f94',c2:'#1a7a90',mau:0,a:.55})}g.restore();motes(26,{c:['#a8ffe0','#ffffff'],r:6,a:.5});
  g.save();g.translate(960-cam,0);const lun=i=>{let q=0;for(let j=0;j<=tong;j++){const t0=.15+j*hopT;if(seqi[j]===i&&s.t>t0)q=max(q,exp(-(s.t-t0)*7)*sin((s.t-t0)*22)*30)}return q};
  const mo=den?outBack((s.t-tg-.1)/.5):0,Y=790;
  for(const[d,Yb,c]of[[-1,Y,'#ff7da0']]){for(let i=-6;i<34;i++){const ch=i>=0&&i<20?sq[i]:chu4(i+90),l=lun(i),laGG=i===14||i===15,yy=Yb+l;box(i*A-A/2-2,yy+64,A+4,60,dark(c,.3));box(i*A-A/2-2,yy+64,A+4,44,c);dot(i*A+A/2,yy+86,12,'#ffe0ea');line(i*A,yy+120,i*A,yy+420,dark(CHM[ch],.35),46);line(i*A-8,yy+120,i*A-8,yy+420,CHM[ch],26);if(!laGG||!den)oChu(i*A,yy,A*.94,ch,{kieu:laGG&&s.t>gg-.3?'vang':'on'})}}
  // cửa GG
  if(den){glow(14.5*A,Y-40,520*min(1,mo),'#ffe27a',.8);poly([[14*A-60,Y],[15*A+60,Y],[15*A+420,-100],[14*A-420,-100]],vgrad(-100,Y,'#ffe27a00','#ffe9a0aa'));box(13.5*A,Y-20,2*A,110,'#7a4a10',16);box(13.5*A+14,Y-8,2*A-28,86,'#fff6cf',12);for(const d of[-1,1]){at(14.5*A+d*A,Y+60,d*mo*1.9);oChu(-d*A/2,-60,A*.94,'G',{kieu:'vang'});done()}}
  // cú hất ở bậc sai
  for(let j=0;j<tong;j++){const t=s.t-.15-j*hopT,x=seqi[j]*A;if(j>0&&t>0&&t<.45){shock(x,Y-90,t,{r:170,c:'#ffffff',w:16,dur:.45});at(x+90,Y-190-120*t,.2,outBack(t/.2)*(1-smooth((t-.3)/.15)));line(-30,-30,30,30,DO,18);line(30,-30,-30,30,DO,18);done()}}
  const nh=den?0:sin(k*PI)*(230+60*rand(i0)),by=Y-95-206*1.05-nh;const treo=den?smooth((s.t-no+.2)/.4):0;
  if(!den)but(X,by,1.05,{rot:(k-.5)*(i0%2?-.7:.5)*(k>0?1:0),dir:xb>xa?1:-1,san:0,khan:'#35d6c0',bay:2,bep:k<.12?1-k/.12:0,look:[.6,.9],smile:k<.25&&i0>0?-.6:.3,mood:k<.25&&i0>0?1:0,buoc:s.t*2,lh:[-100,-10-60*k],rh:[100,-10-60*k]});
  else but(14.5*A,Y-95-206*1.05-40+14*sin(s.t*3),1.05,{san:0,chan:1,khan:'#35d6c0',bay:2.2,smile:1,open:.5,look:[0,.8],lh:[-90,-70],rh:[90,-70]});
  // kẻ đến không có mật khẩu bị hất lên
  if(s.t>no-.25){const bb=[[17,'A'],[19,'C']];for(let j=0;j<2;j++){const t=s.t-no+.25-j*.62,x=bb[j][0]*A;if(t<0)continue;const roi=.35,y=t<roi?lerp(-200,Y-230,(t/roi)**2):Y-230-900*(t-roi)+900*(t-roi)**2;if(y>-600)butCon(x+(t>roi?260*(t-roi):0),y,.95,t>roi?3:1,{rot:t>roi?(t-roi)*7:0});if(t>roi)shock(x,Y-90,t-roi,{r:220,c:'#ff5a6e',w:26,dur:.5})}}
  g.restore();
  const p=s.on('two G',.35,.1);if(p>0){at(960,170);oChu(-92,0,170*outBack(p),'G',{kieu:'vang',rot:-.06});oChu(92,0,170*outBack(p*1.2-.2),'G',{kieu:'vang',rot:.06});done()}},

'six-hours'(s){const c2=s.at('Each wrong'),c3=s.at('Even so'),c4=s.at('to find its line'),v2=inOut((s.t-c2+.25)/.6),v3=inOut((s.t-c3+.3)/.7);
  // pha 1: mở trang, so khăn với dòng chữ
  if(v2<1){g.save();g.translate(-W*v2,0);bg('#ff9d5c','#ffc56b','#ffe6a8');rays(960,900,{c:'#ffffff',a:.16});const mt=outCubic((s.t-.1)/.8);sachMo(960,1010,lerp(200,820,mt),{h:lerp(140,560,mt),chuTrang:0,bia:'#17b59c'});for(let i=0;i<9;i++)for(const d of[-1,1])for(let j=0;j<2;j++)box(960+d*(90+rand(i+j)*10)-(d<0?600*mt:0),(j?790:0)+(j?i*0:0)+(j?0:560)+0*i,600*mt,1,'#c9a86a');const A='GATCCAGT',B='GACTTAGC';for(let i=0;i<8;i++){const p=outBack((s.t-.55-.05*i)/.35);if(p<=0)continue;oChu(960+(i-3.5)*176,650+18*sin((i-3.5)*.9),160*p,A[i]);}
    const t1=s.at('opens the page')+.35,xg=lerp(-1500,0,outCubic((s.t-t1+.55)/.5));box(236+xg,266,1448,176,dark('#35d6c0',.25),30);box(236+xg,256,1448,172,'#35d6c0',30);for(let i=0;i<8;i++){const t0=t1+.1+i*.15,ok=A[i]===B[i];const b=s.t>t0;oChu(960+(i-3.5)*176+xg,342,146,B[i]);if(b){const y=490,q=outBack((s.t-t0)/.25);at(960+(i-3.5)*176,y+6,0,q);if(ok){dot(0,0,34,'#1aa36a');poly([[-15,0],[-4,13],[17,-12]],'#fff',10,false)}else{dot(0,0,34,DO);line(-12,-12,12,12,'#fff',10);line(12,-12,-12,12,'#fff',10)}done()}}
    but(1766,800,1.1,{khan:null,dir:-1,look:[.7,-.4],smile:s.t>t1+1?-.7:.3,mood:.4,rh:[100,-40]});g.restore()}
  // pha 2 và 3: cơn lốc trang
  if(v2>0){g.save();g.translate(W*(1-v2),0);{const w=smooth((s.t-c3-2.2)/4),f=inOut((s.t-c4+.15)/.9);camera(lerp(lerp(960,930,w),790,f),lerp(lerp(540,560,w),670,f),lerp(lerp(1,1.09,w),1.9,f))}const toc=lerp(3.2,1.1,v3);bg(mix('#1d2d8c','#2a1048',v3),mix('#3a5ae0','#5a2478',v3),mix('#7ab0ff','#c0507a',v3));const ph=(s.t-c2)*3.2*(1-v3)+v3*(3.2*(c3-c2)+(s.t-c3)*1.1);
    const vb=inOut((s.t-s.at('scientists timed')+.1)/.9);if(vb>0){bg('#123a6a','#1f6a9a','#7fd0d8');motes(20,{r:9,a:.4});}g.save();if(vb>0){at(lerp(960,700,vb),lerp(540,560,vb),.04*sin(s.t)*vb,lerp(1,.58,vb));g.translate(-960,-540);for(let i=0;i<7;i++){const yy=140+i*135;curve(-60,yy,-220,yy+60*sin(s.t*5+i),-330,yy+70*sin(s.t*5+i+1),'#5fae3a',22)}box(-110,-110,2140,1300,'#2f7a2a',620);box(-90,-100,2100,1270,'#a8e05a',610);g.beginPath();g.roundRect(-40,-50,2000,1170,560);g.clip();bg('#2a1048','#5a2478','#c0507a')}
    const lop=(sau)=>{for(let i=0;i<64;i++){const h=i/64,a=ph*(1+.25*rand(i))+i*2.4,zz=sin(a);if((zz<0)!==sau)continue;const y=1080-h*1120,r=(300+h*620+60*rand(i))*1,x=960+cos(a)*r,sc=lerp(.62,1.15,(zz+1)/2);if(!sau&&abs(x-960)<330&&y<960)continue;if(abs(x-1530)<300&&y<520&&!sau)continue;to(x,y+zz*46,150*sc,a+rand(i)*3,{seed:i,h:1.25,a:sau?.75:1})}};for(let i=0;i<46;i++){const x=((rand(i)*2300+ph*(60+50*rand(i+4)))%2300)-180,y=frac(rand(i*3)+ph*.045*(.6+rand(i)))*1300-110;to(x,y,96+50*rand(i+2),i+ph*(rand(i)-.5),{seed:i,h:1.25,a:.38})}lop(true);
    // đồng hồ 6 giờ
    const gio=v3>0?6*smooth((s.t-c3-.1)/(c4-c3+.3)):0;const veDH=()=>{if(vb>0)tayBan(lerp(2900,2420,vb),900,1.75,-.08,{dang:'cam',gang:1,tay:'#ffffff'});at(lerp(1530,2390,vb),lerp(270,420,vb),0,lerp(.7,2.1,vb));dot(8,14,172,'#0a0f3866');dot(0,0,172,VANG);dot(0,0,150,'#fffaf0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*122,sin(a)*122,cos(a)*140,sin(a)*140,MUC,i%3?5:10)}g.beginPath();g.moveTo(0,0);g.arc(0,0,118,-PI/2,-PI/2+gio/12*TAU);g.closePath();fill('#f23b3f44');const ah=-PI/2+gio/12*TAU,am=-PI/2+(v3>0?gio:frac((s.t-c2)*2)*.05)*TAU;line(0,0,cos(ah)*76,sin(ah)*76,MUC,16);line(0,0,cos(am)*116,sin(am)*116,DO,9);dot(0,0,14,MUC);done()};if(vb<=0)veDH();
    const met=v3,tim=s.on('to find its line',.4,.1);but(960,lerp(640,700,v3),1.45,{khan:'#35d6c0',bay:2,mood:tim>.5?0:lerp(-.5,1,met),smile:tim>.5?1:lerp(.1,-.6,met),lid:tim>.5?0:.32*met,quang:met*(1-.6*tim),look:v3<.5?[sin(s.t*16),.3*cos(s.t*9)]:tim>.5?[.8,.6]:[.5*sin(s.t*4),.4],lh:tim>.5?[-80,-80]:[-118+16*sin(s.t*20*(1-.6*met)),10],rh:tim>.5?[84,-90]:[118+16*sin(s.t*20*(1-.6*met)+2),10],shut:met>.6&&tim<.3&&frac(s.t*.7)<.3?.75:undefined});lop(false);
    if(tim>0){const y=870;glow(1330,y,300*tim,'#ffe27a',.9);for(let i=0;i<4;i++)oChu(1330+(i-1.5)*96,y,96*outBack(tim),'GACT'[i],{kieu:'vang'})}
    const p1=s.on('thirty milliseconds',.35,.2)*(1-smooth((s.t-c3+.4)/.3));if(p1>0)tag(420,200,'< 30 ms',{p:p1,size:100,b:DO,r:-.05});if(vb>0){eyes(170,420,62,{gap:2.8,look:[.9,.1],mood:.6});g.restore();g.save();at(lerp(960,700,vb),lerp(540,560,vb),0,lerp(1,.58,vb));g.translate(-960,-540);veDH();done();g.restore();g.save()}g.restore();const p2=s.on('six hours',.35,.15)*(s.t<c4-.1?1:0);if(p2>0)tag(1530,890,'6 hours',{p:p2,size:96,b:DO,r:-.03});done();g.restore()}
  },

'crowd'(s){const c=s.at('You send'),n=clamp((s.t-c+.35)/2.6),m=outBack((s.t-c+.35)/.35),[qx,qy]=shake(12*smooth((s.t-c+.2)/.3));camera(960-qx,540-qy,1.02);trongNhan('mat',{dx:s.t*20,lo:0});
  // cửa lỗ nhân lớn
  glow(960,420,760,'#fff2b0',.8*m);for(let i=0;i<10;i++){const a=i/10*TAU;dot(960+cos(a)*380,430+sin(a)*330,70,'#7a2b10');dot(960+cos(a)*376,422+sin(a)*326,62,'#ff9640')}oval(960,430,342,292,'#5c2c10');oval(960,430,316,266,'#fff6cf');
  if(m<1)for(const d of[-1,1])clip(()=>g.ellipse(960,430,316,266,0,0,TAU),()=>box(d<0?640-330*m:960+330*m,150,320,560,d<0?DO:DO2));
  // tràn vào: xa nhỏ, gần to
  const L=[];for(let i=0;i<120;i++){const t0=c-.2+i*.019,u=(s.t-t0)/1.5;if(u<=0)continue;const z=min(1.25,u),vx=(rand(i)-.5)*2;L.push([z,i,vx])}L.sort((a,b)=>a[0]-b[0]);for(const[z,i,vx]of L){const e=pow(z,1.8),sc=lerp(.16,1.15,e),x=960+vx*lerp(140,1500,e),y=lerp(560,1010+130*rand(i*3),e)-abs(sin(s.t*9+i))*60*sc-lerp(0,60,z);if(x<-200||x>2120)continue;softShadow(x,y+215*sc,90*sc,14*sc,.35);butCon(x,y,sc,i,{khan:i,buoc:s.t*2.4+i*.3,dir:vx>0?1:-1,rot:.1*sin(s.t*9+i)})}
  // cây bút đơn độc đi tới đi lui, rồi bị đám đông hất tung
  {const q=max(0,s.t-c-.15),gx=960+330*sin(s.t*1.5);if(q<1.2)but(gx-500*q,740-1500*q+1500*q*q,1.35,{rot:-q*9,khan:'#35d6c0',dir:cos(s.t*1.5)>0?1:-1,buoc:s.t*1.5,look:[.7,s.t>c-.3?-.6:.1],smile:s.t>c-.35?-.6:-.1,mood:s.t>c-.35?1.6:.5,open:s.t>c-.35?.7:0})}
  done()},

'match'(s){const a=s.at('The first letter'),b=s.at('So does'),c=s.at('All twenty'),stop=outBack(s.t/.5);const A=164,sq='GACTTGCATCAGGATTCAGT',x0=360;
  const vao=c+.05,buocI=i=>i===0?a+.35:i===1?b+.35:vao+(i-2)*.045,k=i=>smooth((s.t-buocI(i)+.12)/.22),cam=lerp(lerp(x0+A*1.4,x0+A*2.2,smooth((s.t-a)/2)),x0+A*9.5,inOut((s.t-vao)/1.0)),zz=lerp(1.12,.56,inOut((s.t-vao+.1)/1.0));
  bg('#1a1160','#3a2ab0','#ff7db0');glow(960,540,900,'#ffb8e0',.4);for(let i=0;i<5;i++)soi(u=>[-100+u*2150,110+i*230+30*sin(u*6+i+s.t*.4)],{n:70,r:30,vong:9,ph:i*2+s.t*.4,w:9,mau:0,c1:'#5a4ad8',c2:'#4a6ae8',a:.5});
  camera(cam,540,zz);const mo=i=>smooth((s.t-a+1.1-.06*max(0,abs(i-6)-9)-i*.02)/.5);
  // mạch ADN mở như khóa kéo
  const S='CA'+sq+'GGCT',M=i=>mo(i-2)*(i<1||i>22?.0:1);thang(x0-2*A,540,A,S,{ho:A*2.6,mo:M,kt:i=>i>=2&&i<22&&k(i-2)>.6?'on':'on',nh:3,kd:i=>i===22||i===23?'vang':'on'});
  // khăn (mẩu dẫn đường) nằm giữa, áp vào mạch trên
  const vaoK=outCubic((s.t-a+.7)/.8),yk=540+lerp(900,lerp(70,36,0),vaoK),yc=540-A*.52-A*2.6*.5+A*.99;g.beginPath();for(let i=0;i<20;i++){const y=lerp(yk+30,yc,k(i));g.lineTo(x0+i*A+(i?0:-A*.5),y+A*.34)}g.lineTo(x0+19.5*A,lerp(yk+30,yc,k(19))+A*.34);g.save();g.translate(0,8);pen(dark('#35d6c0',.35),A*.62);g.restore();pen('#35d6c0',A*.56);
  for(let i=0;i<20;i++){const y=lerp(yk+30,yc,k(i)),r=DOI[sq[i]],sg=s.t-buocI(i);oChu(x0+i*A,y,A*.9,r);if(sg>0){if(sg<.5)burst(x0+i*A,yc-A*.5,sg,{n:9,r:130,c:['#ffffff','#ffe27a'],size:13,dur:.45});glow(x0+i*A,yc-A*.48,A*.8,'#fff2a0',.35+.4*exp(-sg*4))}}
  done();
  // bút đứng khựng ở góc, mắt mở to; cảnh cuối nhảy lên
  const v=smooth((s.t-vao-.5)/.4);but(lerp(230,960,inOut((s.t-vao-.1)/.6)),860-60*abs(sin(s.t*7))*v,lerp(1.05,1.25,v),{khan:'#35d6c0',bay:.5,look:[.8,-.7],mood:v>.5?0:1.2,smile:v>.5?1:.1,open:v>.5?.6:.25*(1-stop*.5),lh:v>.5?[-84,-80]:[-96,20],rh:v>.5?[84,-80]:[96,-30]})},

'cut'(s){const c=s.at('It cuts'),nin=s.at('born to do'),u=s.t-c-.06,mo=smooth((s.t-nin+.3)/.7),nap=1-smooth((s.t-.35)/.35),lao=inCubic(clamp((s.t-c+.42)/.46)),dong=u>=0?0:1;
  const [qx,qy]=shake(u>0?26*exp(-u*4):3*mo);camera(960-qx,540-qy,lerp(1,1.12,smooth(s.t/3))+(u>0?-.1*smooth(u/1.2):0));
  bg(u>0?'#8c1230':'#16124a',u>0?'#e23a4a':'#33208c',u>0?'#ff9d5c':'#8a3ad0');rays(960,640,{c:'#ffffff',a:u>0?.2:.05,sp:.02});if(u<0)for(let i=0;i<4;i++)soi(q=>[-100+q*2150,130+i*270+30*sin(q*6+i)],{n:60,r:26,vong:8,ph:i,w:8,mau:0,c1:'#4a3ac0',c2:'#4a5ad8',a:.4});
  // sợi to; bị đứt thì hai đầu bật ra
  const k=u>0?outCubic(u/1.3):0,cang=.03*mo;for(const d of[-1,1]){at(960+d*k*250,700-k*70+ (u>0?30*sin(u*2.2+d)*k:0),d*k*.20);const f=q=>[d*(q*1300),26*sin(q*5+s.t*1.2)*(1-k*.5)+(u>0?-60*k*exp(-q*4)*sin(s.t*9+d):0)];soi(f,{n:80,r:84,vong:5.5,ph:s.t*.8*d+.9,w:25,u0:.006,u1:1});done()}
  if(u>0){burst(960,690,u,{n:46,r:760,c:['#ffffff','#ffe27a','#ff7da0','#5fd4ff'],size:22,dur:1.2});shock(960,690,u,{r:1000,c:'#ffffff',w:70,dur:.7});for(let i=0;i<9;i++){const a=rand(i)*TAU,v=300+420*rand(i+5);oChu(960+cos(a)*v*u,690+sin(a)*v*u*.8+420*u*u,70,chu4(i),{rot:u*6*(i%2?1:-1),a:clamp(2-u)})}}
  // bút lộn đầu xuống, ngòi thành kéo
  const lat=inOut((s.t-.75)/.55),y=lerp(430,u>0?lerp(300,360,smooth(u/.8)):lerp(330,420,lao),lat);but(960,y+(u>0?-60*sin(clamp(u/.9)*PI):0),lerp(1.35,1.55,lat),{rot:PI*lat*(u>.25?1+.0:1),nap,keo:u>=0?.04+.2*smooth((u-.5)/.5):mo*(.85-.0*lao)*(1-inCubic(clamp((s.t-c+.10)/.16))),khan:'#35d6c0',bay:1.6,san:0,look:lat>.5?[0,-.9]:[0,.7],mood:-1.2,smile:u>.3?.9:-.2,open:u>=0?.6:0,lh:[-112,10],rh:[112,10],mieng:1});
  // nắp bay ra
  if(s.t>.35){const q=s.t-.35;if(q<1.4){at(1010+420*q,190-300*q+620*q*q,q*6,1.3);path('M-62 40C-62-40-40-94 0-94C40-94 62-40 62 40Z',DO2);box(-66,26,132,20,VANG,8);done()}}
  done();if(u>=0&&u<.16){g.save();fade(1-u/.16);bg('#ffffff');g.restore()}vignette(.3)}
});

// ==== src/50-va.js
// CHƯƠNG 4. ĐỘI VÁ (cảnh 24–30)
KZ.enter({'cannot-write':{type:'wipe',dir:'left',len:.55},'alarm':{type:'flash',len:.4,c:'#ff4b4b'},'tape':{type:'zoom',x:960,y:560,len:.6},'silence':{type:'push',dir:'left',len:.55},'careful-crew':{type:'fade',len:.36,c:'#2a1408'}});
const diTren=(f,u)=>{const p=f(u),q=f(u+.004);return[p[0],p[1],atan2(q[1]-p[1],q[0]-p[0])]};
KZ.film({
'cannot-write'(s){const c=s.at('cannot write'),v=clamp((s.t+.25)/(c+.2)),rach=smooth((s.t-c+.1)/.5),x0=-700,L=1270,X=u=>x0+L*u,Y=u=>-150+40*sin(u*34)*(1-.3*u),px=980+X(v),py=560+Y(v)-X(v)*.03,z=inOut((s.t-c-.05)/.9),[qx,qy]=shake(10*bump(s.t,c-.05,c+.05,c+.2,c+.5));
  camera(lerp(px+60,960,z)-qx,lerp(py-190,540,z)-qy,lerp(1.5,1.0,z));bg('#0f6b63','#19a08c','#8fe0b8');box(-900,-900,3800,3000,'#19a08c');for(let i=0;i<14;i++)box(-600+i*260,-900,120,3000,'#0f6b6333');
  // trang báo: tên báo, tranh, cột chữ đã in sẵn; chỉ còn khung tít để trống
  at(980,560,-.03);box(-840,-500,1700,1120,'#0a4a4466',12);box(-860,-520,1700,1120,'#fffaf0',12);box(-800,-480,1580,8,MUC);box(-800,-360,1580,5,MUC);for(let i=0;i<13;i++)box(-560+i*88,-450,60,62,mix(MUC,'#fffaf0',.12),6);dot(-690,-420,38,DO);dot(700,-420,38,'#17b59c');
  box(-800,-320,1580,270,'#fff',10);g.setLineDash([26,18]);g.beginPath();g.roundRect(-800,-320,1580,270,10);pen('#cbbd9f',5);g.setLineDash([]);
  box(-800,-10,560,400,'#9fd8f0',10);clip(()=>g.roundRect(-800,-10,560,400,10),()=>{hills(210,'#5fae7a',{seed:5,amp:24});dot(-330,70,40,VANG);soi(u=>[-820+u*600,230+40*sin(u*6)],{n:50,r:52,vong:4,ph:1,w:15})});for(let q=0;q<3;q++)for(let i=0;i<13;i++)box(-200+q*335,-4+i*44,i%6===5?170:300,20,'#b9b3c9',9);for(let i=0;i<4;i++)box(-800,420+i*44,i===3?300:560,20,'#b9b3c9',9);
  // vết ngòi: lõm xuống nhưng không ra mực, cuối dòng thì rách
  g.beginPath();for(let i=0;i<=90*v;i++){const u=i/90;i?g.lineTo(X(u),Y(u)):g.moveTo(X(u),Y(u))}pen('#d8cdb4',15);g.save();g.translate(-3,-4);pen('#efe7d6',8);g.restore();
  if(rach>0){const w=72*rach;g.beginPath();g.moveTo(330,-190);for(let i=0;i<=9;i++)g.lineTo(330+i*46,-150+(i%2?-1:1)*22-w*sin(i/9*PI));for(let i=9;i>=0;i--)g.lineTo(330+i*46,-150+(i%2?-1:1)*22+w*sin(i/9*PI));g.closePath();fill('#0f6b63');poly([[330,-150],[744,-150],[680,-60+70*rach],[440,-70+70*rach]],'#e9dfcc')}done();
  const k=clamp((s.t-c-.15)/.5);if(k<=0){at(px,py,PI*.92+.12*sin(v*34));but(0,250*1.12,1.12,{nap:0,khan:'#35d6c0',bay:2,san:0,look:[-.4,-.7],smile:1,open:.3,lh:[-116,-10],rh:[116,-10]});done();for(let i=0;i<4;i++){const q=frac(s.t*3+i/4);g.save();fade(1-q);line(px-30-60*q,py+10-20*q*(i-1),px-60-80*q,py+14-24*q*(i-1),'#c9b88f',6);g.restore()}}
  else{const q=smooth(k);but(lerp(px,1640,q),lerp(py-190,650,q)-190*sin(q*PI),1.35,{rot:PI*(1-q),san:q>.95?1:0,bay:q<1?2:0,nap:q>.75?1:0,khan:'#35d6c0',look:[-.8+.5*sin(s.t*2.4),.5],smile:-.35,mood:1.2,lh:[-60,96],rh:[62,-120+6*sin(s.t*9)],lid:.1});for(let i=0;i<3;i++){const e=frac(s.t*.9+i/3);g.save();fade(sin(e*PI)*(k>=1?1:0));oval(1520+i*110,350+e*70,10,17,'#d8f7ff');g.restore()}
    // mấy bản hỏng vo viên lăn ra
    for(let i=0;i<4;i++){const t=s.t-c-.3-i*.1;if(t<0)continue;const m=outCubic(t/.9),x=lerp(1500,[1180,1330,1800,1890][i],m),y=lerp(500,[960,1010,980,1040][i],m)-160*sin(m*PI);at(x,y,m*6);blob(6,8,64,'#0a4a44',{seed:i,n:9,amp:.12});blob(0,0,62,'#fffaf0',{seed:i,n:9,amp:.12});for(let q2=0;q2<3;q2++)curve(-34+q2*20,-30,-10+q2*12,0,-30+q2*26,32,'#cbbd9f',5);done()}}
  if(z>0)for(let i=0;i<5;i++){const cu=abs(sin(s.t*10+i))*16;sach(70+i*230,lerp(1500,1170,outBack(z))-cu,1.25,{c:['#ff7da0','#4a8cff','#ffb02e','#a57cff'][i%4],chan:0,look:[.8,-.8],smile:1,seed:i})}done()},

'alarm'(s){const b=s.at('The cell sounds'),c=s.at('and the repair'),nh=.5+.5*sin(s.t*TAU*1.8);
  // pha 1: sát chỗ đứt, chữ rơi, tia lửa
  const A=()=>{const [qx,qy]=shake(7);camera(960-qx,520-qy,lerp(1.75,1.25,smooth(s.t/2.4)));trongNhan('do',{dx:s.t*20,lo:0});g.save();fade(.18*nh);g.fillStyle='#ff2020';g.fillRect(-100,-100,2200,1300);g.restore();
    for(const d of[-1,1]){const f=u=>[960+d*(170+u*1300),520+50*sin(u*5+1)+(24*sin(s.t*9+d)+d*20)*exp(-u*4)];soi(f,{n:70,r:120,vong:5,ph:s.t+d,w:32});const p=f(0);glow(p[0],p[1],260,'#ffe27a',.5+.4*nh);for(let i=0;i<9;i++){const u=s.t*2.4+i*.13+(d+1)*.1,q=frac(u),a=(d>0?PI:0)+(rand(i+floor(max(0,u)))-.5)*2.6;line(p[0]+cos(a)*230*q,p[1]+sin(a)*230*q+130*q*q,p[0]+cos(a)*230*q*1.2+3,p[1]+sin(a)*230*q*1.2+130*q*q,'#fff2a0',13*(1-q))}}
    for(let i=0;i<5;i++){const q=frac(s.t*.55+i/5);oChu(860+i*50+60*sin(i*3),440+q*q*760,96,chu4(i*5+2),{rot:q*4*(i%2?1:-1),a:clamp((1-q)*4)*clamp(q*8),kieu:'sai'})}done()};
  // pha 2: còi hú trong phòng ngủ của đội vá; cả đội bật dậy
  const B=()=>{const t=s.t-b,day=i=>outBack((t-.45-.07*i)/.35),[qx,qy]=shake(6);camera(960-qx,540-qy,lerp(1.3,1.0,smooth((t-.1)/.8)));bg('#3a0f3a','#6a1c4a');for(let i=0;i<7;i++)box(i*300-60,-60,10,1200,'#ffffff10');
    for(const k of[0,PI]){const a=s.t*4.6+k;g.save();fade(.3);poly([[960,230],[960+cos(a-.24)*1900,230+sin(a-.24)*1900],[960+cos(a+.24)*1900,230+sin(a+.24)*1900]],'#ff7a4b');g.restore()}
    box(-60,960,2100,200,'#2e0720');for(const d of[-1,1])for(let r=0;r<2;r++){const x=960+d*660,y=470+r*380,i=(d>0?2:0)+r,q=clamp(day(i),0,1.2),on=q>0;box(x-270,y+60,560,34,'#1b0726',8);box(x-270,y+50,560,34,'#8a4a5a',8);box(x-280,y-190,22,330,'#8a4a5a',8);box(x+268,y-190,22,330,'#8a4a5a',8);const kx=x+(d>0?120:-120)*(1-min(1,q));tho(kx,lerp(y-10,y-86,min(1,q))-(on?60*sin(clamp((t-.45-.07*i)/.4)*PI):0),1.12,{i,san:0,dir:-d,rot:(1-min(1,q))*-1.5,look:on?[.7,-.4]:[0,.3],open:on?.8:.15,mood:on?-1:.2,smile:on?.1:.5,lh:on?[-90,-90+20*sin(s.t*20+i)]:undefined,rh:on?[90,-90-20*sin(s.t*20+i)]:undefined});if(!on)box(x-190,y-6,400,62,KEO[i],28);else{const w=clamp((t-.45-.07*i)/.5);if(w<1){at(x+d*-200*w,y-150*sin(w*PI)+40*w,w*2);box(-150,-30,300,60,KEO[i],28);done()}}if(!on)for(let m=0;m<2;m++){const e=frac(s.t*.6+m/2);g.save();fade(sin(e*PI));text(x-d*150+60*e,y-60-90*e,'z',56,{c:'#ffd9e8',w:900,qa:false});g.restore()}}
    glow(960,230,460,'#ff3b3b',.75*nh);const k=1+.07*sin(s.t*34);at(960,230,0,k);box(-120,-190,240,90,'#2e0720',12);path('M-108-104C-108 110 108 110 108-104Z',mix('#c21f3a','#ff8a6a',nh));path('M-70-90C-70 50-30 66-20 70C-46 20-46-40-40-90Z','#ffffff66');box(-132,-120,264,34,VANG,12);done();for(let i=0;i<3;i++){const q=frac(s.t*1.6+i/3);g.save();fade(1-q);ring(960,230,150+420*q,'#ffd98a',20*(1-q)+2,-.5,.5);ring(960,230,150+420*q,'#ffd98a',20*(1-q)+2,PI-.5,PI+.5);g.restore()}done()};
  // pha 3: cả đội chạy trên chính sợi chữ, máy bám theo, chỗ đứt hiện ra phía trước
  const C=()=>{const t=s.t-c,cam=t*900,[qx,qy]=shake(4),hd=lerp(3300,1560,smooth(t/(s.d-c)));camera(960-qx,560-qy,1.02);trongNhan('do',{dx:cam*.6,lo:0});speedLines({n:26,c:'#ffd0b0',a:.4,sp:2.6,t:s.t});const y=760,f=u=>[-100+u*(hd+100),y+16*sin(u*7)];soi(f,{n:150,r:92,vong:12,ph:-s.t*7,w:25});if(hd<2300){soi(u=>[hd+230+u*900,y-30*exp(-u*5)],{n:60,r:92,vong:5,ph:-s.t*7,w:25});glow(hd+110,y,260,'#ffe27a',.9);for(let i=0;i<7;i++){const q=frac(s.t*2.3+i/7),a=-PI/2+(rand(i+floor(max(0,s.t*2.3+i/7)))-.5)*2.6;line(hd+110+cos(a)*200*q,y+sin(a)*200*q+90*q*q,hd+110+cos(a)*230*q,y+sin(a)*230*q+90*q*q,'#fff2a0',11*(1-q))}}
    for(let i=4;i>=0;i--){const x=lerp(-350-i*120,1230-i*262,outCubic((t+.35)/1.0))+24*sin(s.t*2+i*2);if(x>hd-60)continue;tho(x,y-92-180-34*abs(sin(s.t*10+i*1.3)),1.45,{i,san:0,buoc:s.t*2.8+i*.27,rot:.13,look:[.9,0],smile:.4,mood:-.7,open:i%2?.5:.2,bang:i%2?[104,-96]:0,rh:i%2?[104,-96]:[100,10-34*sin(s.t*17+i)],lh:[-100,10+34*sin(s.t*17+i)]})}ganNhan('do',{dx:cam*1.2,tren:0});done()};
  if(s.t<c-.5)doi((s.t-b+.3)/.42,A,B,'ngang');else doi((s.t-c+.3)/.42,B,C,'ngang')},

'fifty-breaks'(s){const b=s.at('breaks its own'),n0=s.at('about fifty');bg('#143e8a','#1f7fc4','#7fe0e8');camera(960,540,1.02);glow(960,500,900,'#ffffff',.18);motes(24,{r:7,a:.5});
  // sáu sợi vắt ngang khung; mỗi sợi đứt vài chỗ rồi được dán lại
  const F=i=>u=>[-120+u*2160,110+i*172+46*sin(u*(4.5+i*.6)+i*1.7+s.t*.35)],dem=round(50*clamp((s.t-b+.6)/(n0-b+1.5)));let c0=0;
  for(let i=0;i<6;i++){const f=F(i),ct=[];for(let k=0;k<3;k++){const u=.12+.3*k+.1*rand(i*3+k),t0=.35+((i*7+k*5)%18)*.27,p=s.t-t0;if(p>0)ct.push([u,p,i*3+k])}ct.sort((a,b)=>a[0]-b[0]);let a=0;for(const[u,p]of ct){const ho=.017*bump(p,0,.12,.75,.95);soi(f,{n:150,r:36,vong:13,ph:s.t*.5+i,w:11,u0:a,u1:u-ho});a=u+ho}soi(f,{n:150,r:36,vong:13,ph:s.t*.5+i,w:11,u0:a,u1:1});
    for(const[u,p,id]of ct){const[x,y,r]=diTren(f,u);burst(x,y,p,{n:12,r:150,c:['#fff','#ffe27a'],size:12,dur:.5});const d=smooth((p-.7)/.2);if(d>0){at(x,y,r);box(-46*d,-50,92*d,100,KEO[id%4],12);box(-46*d,-50,92*d,24,lite(KEO[id%4],.35),12);for(let q=0;q<4;q++)line(-30+q*20,-44,-30+q*20,44,'#ffffff44',4);done()}}}
  // đội vá: mỗi người chạy từ chỗ đứt này sang chỗ khác
  for(let w=0;w<5;w++){const v=(s.t-.35)/.27,seqn=(j)=>{const m=duoi(j*5+w,18);for(let i=0;i<6;i++)for(let k=0;k<3;k++)if((i*7+k*5)%18===m)return[i,k];return[w,1]};const T1=1.35,ph=s.t/T1+w*.2,j=floor(max(0,ph)),q=smooth(clamp(frac(max(0,ph))*2.2)),A=seqn(j),B=seqn(j+1),pt=a=>{const u=.12+.3*a[1]+.1*rand(a[0]*3+a[1]);return diTren(F(a[0]),u)},p0=pt(A),p1=pt(B),x=lerp(p0[0],p1[0],q),y=lerp(p0[1],p1[1],q)-110-200*sin(q*PI);tho(x,y+20,.92,{i:w,san:0,dir:p1[0]>p0[0]?1:-1,rot:.5*sin(q*TAU),smile:1,look:[.4,.8],buoc:q<1?s.t*3:0,lh:[-60,96+12*sin(s.t*20)],rh:[60,96-12*sin(s.t*20)]})}
  const p=smooth((s.t-b+.6)/.3);if(p>.2){at(1600,230,.03,outBack(p));box(-190,-120,380,260,'#0a1f5c66',30);box(-196,-130,380,260,MUC,30);box(-176,-110,340,220,'#0d1438',20);text(-6,2,String(dem),170,{c:'#ffe27a',w:900});done()}
  done()},

'tape'(s){const a=s.at('Grab both'),b=s.at('tape them'),c=s.at('go home'),d=s.at('a few letters'),kg=inOut((s.t-a+.2)/.7),dan=smooth((s.t-b+.1)/.55),ve=smooth((s.t-c+.1)/1.1);bg('#ffc04a','#ff9455','#e8566b');rays(960,540,{c:'#ffffff',a:.10});camera(960,540,1.02+.02*sin(s.t));
  g.save();fade(.35);for(let i=0;i<4;i++)soi(u=>[-100+u*2120,60+i*330+30*sin(u*6+i+s.t*.4)],{n:70,r:34,vong:9,ph:i,w:11,mau:0,c1:'#c94a5e',c2:'#d9703f'});g.restore();
  // hai nửa thang chữ, đầu đứt lởm chởm; vài ô rời ra rơi mất
  const A=132,ho=lerp(300,30,kg)+ (kg<1?18*sin(s.t*26)*bump(s.t,a-.2,a,a+.3,a+.6):0),y=470,sq1='GACTTGC',sq2='GTCAGGA';
  g.save();thang(960-ho/2-6.5*A,y,A,sq1,{boT:i=>i>5,boD:i=>i>6,nh:3});thang(960+ho/2+.5*A,y,A,sq2,{boT:i=>i<1,boD:i=>i<1,nh:3});g.restore();
  // ô rơi: ba chữ lung lay từ lúc kéo, rơi hẳn khi nói "a few letters get lost"
  [[960-ho/2-.5*A,y-A*.52,'C'],[960+ho/2+.5*A,y+A*.52,'C'],[960+ho/2+.5*A,y-A*.52,'G']].forEach(([x,yy,ch],i)=>{const t=s.t-(a+.15+i*.16);const roi=max(0,t),yd=min(930-i*8,yy+1500*roi*roi),nay=yd>=920?abs(sin(clamp((roi-.56)/.4)*PI))*60*(roi<.96?1:0):0;const nx=lerp(x,[600,960,1320][i],clamp(roi/.6));oval(nx,990,60*clamp(roi/.6),12,'#8c203c55');const nhin=s.t>d-.1;oChu(nx,yd-nay-(nhin?26*abs(sin((s.t-d)*7+i)):0),A*lerp(.96,1.25,smooth((s.t-d)/.3)),ch,{rot:roi*4*(i%2?1:-1)*(roi<.56?1:.56/max(.56,roi)),kieu:nhin?'sai':'on'});if(nhin&&roi>.6){eyes(nx,yd-30,0,{});}});
  box(-60,985,2100,200,'#8c203c');box(-60,985,2100,14,'#ffb38a');
  // băng keo quấn quanh chỗ nối
  if(dan>0){const w=430*dan;at(960,y,.03);box(-w/2,-168,w,336,alpha('#38c7f0',.88),18);box(-w/2,-168,w,70,alpha('#b8f0ff',.8),18);for(let i=0;i<9;i++){const x=-200+i*50;if(abs(x)<w/2)line(x,-160,x+24,160,'#ffffff55',7)}if(dan>.9){curve(-120,-60,-40,40,60,-40,'#ffffff88',9);path('M190-168l40-34l30 40l-52 40z','#7fdcf5')}done()}
  // hai thợ vá
  const di=ve*1200,hx1=960-ho/2-A*1.15,hx2=960+ho/2+A*1.15,Y=y+300;
  const lx=lerp(-260,hx1-150,outBack((s.t+.1)/.7))-di,rx=lerp(2180,hx2+150,outBack((s.t+.1)/.7))+di;for(const[x,dd,i]of[[lx,1,0],[rx,-1,1]]){const xong=s.t>c-.1,phui=!xong&&dan>.95;tho(x,Y+40-(ve>0&&ve<1?20*abs(sin(s.t*12)):0),1.55,{i,dir:xong?-dd:dd,look:xong?[.7,-.1]:[.6,-.8],smile:xong||dan>.9?1:.1,mood:dan<.9?-.6:0,buoc:ve>0&&ve<1?s.t*2.6:s.t<a?s.t*3:0,rh:xong?[104,-20]:phui?[70+16*sin(s.t*24),-40]:[128,-150],lh:xong?[-90,40]:phui?[62-16*sin(s.t*24),-20]:[66,-160],open:kg<1?.5:0})}
  done()},

'silence'(s){const i0=s.at('go silent'),m=s.at('a messy repair'),im=s.t-i0,mx=lerp(-160,820,smooth(s.t/(i0+.05))),tat=smooth((im)/.25),hai=smooth((s.t-m+.2)/.5);const[qx,qy]=shake(16*exp(-max(0,im)*5)*(im>0?1:0));camera(960-qx,540-qy,1.02);
  bg(mix('#ff8f6b','#2b2f6b',tat),mix('#ffb86b','#3d4494',tat),mix('#ffe3a0','#7a86d0',tat));glow(1500,300,700,'#ffffff',.3*(1-tat));
  // xưởng ở xa: cái loa đang phát câu văn, tắt phụt
  at(1520,330,0,1.0+.03*sin(s.t*22)*(1-tat));box(-24,60,48,560,dark('#6a35c9',.3+.2*tat),10);path('M-120-66H-40L110-170V170L-40 66H-120Z',mix('#9b6cf5','#5a5f8c',tat));path('M40-122L110-170V170L40 122Z',mix('#6a35c9','#43476e',tat));oval(112,0,44,170,mix('#ffc53d','#6d7299',tat));oval(116,0,28,120,'#2b1b52');done();
  if(tat<1){for(let i=0;i<8;i++){const q=frac(s.t*.75+i/8);oChu(1650+q*420,330+140*sin(q*5+i)*q,60+60*q,chu4(i+floor(max(0,s.t*.75+i/8))*3),{a:(1-q)*(1-tat),rot:.4*sin(i+s.t*3)})}for(let i=0;i<3;i++){g.save();fade((1-tat)*(1-frac(s.t*1.4+i/3)));ring(1640,330,60+240*frac(s.t*1.4+i/3),'#ffffff',14,-.7,.7);g.restore()}}
  else{const q=outBack(im/.4);for(let i=0;i<3;i++){const z=frac(s.t*.5+i/3);g.save();fade(sin(z*PI)*.9);text(1690+z*170+i*20,280-z*170,'z',60+30*z,{c:'#d9defc',w:900,qa:false});g.restore()}}
  // sợi với miếng băng keo xấu xí
  const f=u=>[-150+u*2300,760+36*sin(u*6+.6)];soi(f,{n:150,r:74,vong:9,ph:.5,w:19,u1:.505});soi(f,{n:150,r:74,vong:9,ph:.9,w:19,u0:.525});const p=diTren(f,.515);at(p[0],p[1],p[2]);box(-96,-112,192,224,alpha('#38c7f0',.95),14);box(-96,-112,192,48,'#b8f0ff',14);for(let i=0;i<4;i++)line(-70+i*44,-100,-54+i*44,100,'#ffffff66',7);path('M96-112l34-26l22 36l-44 32z','#7fdcf5');done();
  const my=diTren(f,clamp((mx+150)/2300))[1];mayDoc(mx,my,1.35,{giay:lerp(120,620,clamp(s.t/i0))*(1-0*tat),hong:clamp(tat+.0),look:[.8,.4],seed:2});
  if(im>0){puff(mx+130,my-60,im,{n:12,r:200,c:'#f4f1ff',dur:1.1});smoke(mx-20,my-240,{n:9,h:380,w:46,c:'#9aa0cf',sp:.3});for(let i=0;i<3;i++){const a=s.t*4+i*TAU/3;spark(mx+20+cos(a)*150,my-270+sin(a)*36,22,'#ffe27a',a)}}
  // bút gật gù ưng ý
  const bx=lerp(2200,1085,outBack(hai));but(bx+90,430+0,1.0,{dir:-1,khan:'#35d6c0',san:0,look:[.8,.5],smile:1,rh:hai>.6?[96,-40-30*abs(sin(s.t*7))]:[104,40],rot:.05*sin(s.t*7),hold:()=>{box(-9,-46,18,44,'#fff',9)}});if(hai>0){g.save();fade(hai);softShadow(bx+90,642,130,18,.4);box(bx-60,640,300,22,'#2b1b52',11);g.restore()}
  done()},

'careful-crew'(s){const h=s.at('Hand them'),st=s.at('sometimes'),cp=s.at('they copy'),ke=s.at('into the gap');bg('#3a1d10','#6e3a1c','#c9803a');{const h1=min(h,1.9),q1=inOut((s.t-h1+.35)/.8),q2=inOut((s.t-cp+.45)/.8),q3=inOut((s.t-ke-.1)/1.0);let x=lerp(lerp(1500,960,q1),840,q2),y=lerp(lerp(660,360,q1),560,q2),k=lerp(lerp(1.6,1.75,q1),1.6,q2);x+=110*smooth((s.t-cp)/1.4)*(1-q3);camera(lerp(x,960,q3),lerp(y,540,q3),lerp(k,1.0,q3))}box(-900,-900,3800,3000,'#6e3a1c');glow(960,200,800,'#ffd98a',.45);
  // phòng chép tay ấm: kệ gỗ, nến, bình mực
  for(let r=0;r<2;r++){box(-20,150+r*170,560,20,'#2a1408',4);box(1400,150+r*170,560,20,'#2a1408',4);for(let i=0;i<9;i++){const c=['#a83a3a','#2f7a6e','#c98a2a','#4a5aa8','#8a4a8a'][duoi(i*3+r,5)],hh=80+50*rand(i+r*9);box(20+i*56,150+r*170-hh,44,hh,c,4);box(20+i*56,150+r*170-hh+14,44,8,'#ffffff44');box(1430+i*56,150+r*170-hh,44,hh,dark(c,.1),4);box(1430+i*56,150+r*170-hh+14,44,8,'#ffffff44')}}
  box(-60,770,2100,400,'#8a4a20');box(-60,770,2100,22,'#d99a5c');for(let i=0;i<8;i++)box(rand(i)*1800,830+i*30,240,6,'#00000018',3);
  for(const[x,y]of[[610,300],[1330,300]]){line(x,-30,x,y-60,'#2a1408',7);path(`M${x-60} ${y}Q${x} ${y-110} ${x+60} ${y}Z`,VANG2);oval(x,y,60,12,'#fff2b0');glow(x,y+20,230,'#ffdf8a',.6)}
  // sợi có khe hở trên bàn, ô mới lần lượt lấp vào
  const A=118,sq='GACTACGGAT',X0=870-4.5*A,Yb=600,kheT=[4,5,6],xong=i=>{const k=kheT.indexOf(i);return k<0?1:clamp((s.t-cp-.05-k*.42)/.4)};
  // bản mẫu sạch được đưa tới, dựng trên giá
  const mv=outBack((s.t-min(h,1.9)+.35)/.6);if(mv>0){const x=960,y=lerp(-300,300,mv);at(x,y,.02*sin(s.t*2));box(-330,-120,672,236,'#2a140866',16);box(-336,-126,672,236,'#fffaf0',16);box(-336,-126,672,40,'#35d6c0',16);box(-336,-104,672,18,'#35d6c0');'TACGG'.split('').forEach((c,i)=>oChu((i-2)*122,16,110,c,{kieu:i>0&&i<4&&s.t>cp-.2?'vang':'on'}));if(s.t>2.9&&s.t<cp-.2){const q=(s.t-2.9)*1.1%4,ix=q<2?lerp(-2,2,smooth(q/2)):lerp(2,-2,smooth(q/2-1));ring(ix*122,16,74,VANG,13);line(ix*122+52,68,ix*122+104,122,VANG2,22)}done();if(s.t<st+.1){tayBan(1390+(1-mv)*200,250+(1-mv)*-300,.72,-1.35,{dir:-1,dang:'cam'})}}
  thang(X0,Yb,A,sq,{boT:i=>kheT.includes(i),boD:i=>kheT.includes(i),nh:2});
  // lọ mực dò mẫu bằng kính, đặt từng ô
  const k=clamp(floor((s.t-cp-.05)/.42),0,2),dg=s.t>cp-.1&&s.t<cp+1.35,tx=dg?X0+kheT[k]*A:s.t>=cp+1.35?X0+7.4*A:1420,vx=lerp(2150,1715,outBack((s.t+.15)/.8)),cuoi=s.t>ke+.35;
  for(let i=0;i<3;i++){const u=xong(kheT[i]);if(u<=0)continue;const xx=X0+kheT[i]*A,e=outCubic(u);for(const d of[-1,1])oChu(lerp(960+(i-1)*122-0,xx,e),lerp(316,Yb+d*A*.52,e)-90*sin(e*PI),A*.98*lerp(.9,1,e),d<0?sq[kheT[i]]:DOI[sq[kheT[i]]],{kieu:u<1?'vang':'on'});if(u>=1)burst(xx,Yb,s.t-cp-.45-i*.42,{n:9,r:120,c:['#fff2b0','#fff'],size:10,dur:.45})}
  loMuc(vx,690-46*abs(sin((s.t-min(h,1.9))*7))*bump(s.t,min(h,1.9),min(h,1.9)+.1,min(h,1.9)+1.1,min(h,1.9)+1.4),1.3,{dir:-1,look:s.t<h?[.6,.1]:dg?[.7,.3]:[.6,-.5],smile:cuoi?1:.3,rh:[dg?clamp((vx-tx)/1.3-40,120,330):130,dg?-60+14*sin(s.t*16):cuoi?-60:20],lh:[-110,50]});
  // bên trái: đồng hồ cát + thợ vá sốt ruột ngáp
  tho(150,690,1.2,{i:2,look:[.8,.1],lid:.3,smile:-.2,open:s.t%3>1.8?.7:0,mood:.3,rh:[70,s.t%3>1.8?-20:30]});at(330,860,0,1.15);box(-60,-110,120,16,VANG2,6);box(-60,90,120,16,VANG2,6);path('M-46-94H46C46-30 8-14 8 0C8 14 46 30 46 90H-46C-46 30-8 14-8 0C-8-14-46-30-46-94Z','#d8f7ff99');const ca=clamp(s.p);path(`M${-40+30*ca} ${-60+50*ca}H${40-30*ca}L6 0H-6Z`,'#ffd98a');path(`M-42 90Q0 ${80-70*ca} 42 90Z`,'#ffd98a');line(0,0,0,80,'#ffd98a',5);done();
  done()},

'division'(s){const a=s.at('The pen finds'),b=s.at('The writing'),lui=inOut((s.t-b+.2)/1.5),k=lerp(1.12,.86,lui),dap=s.at('gene editing');camera(960,lerp(540,520,lui),k);
  g.save();g.translate(960,540);g.scale(1/k,1/k);g.translate(-960,-540);trongNhan('ngoc',{dx:s.t*16});g.restore();glow(960,500,1000,'#fff2a0',.35+.3*lui);rays(960,560,{c:'#fff2a0',a:.10+.10*lui,r:2200});
  // sợi đã lành, chỗ vá phát sáng, thành sân khấu
  const f=u=>[-900+u*3720,760+30*sin(u*9+s.t*.5)];soi(f,{n:230,r:78,vong:17,ph:s.t*.6,w:21});const p=diTren(f,.5);glow(p[0],p[1],300,'#fff2a0',.9);
  for(let i=0;i<24;i++){const t=s.t-dap;if(t<0)break;const q=frac(t*.35+rand(i)),x=rand(i*3)*2600-340,y=lerp(-260,1200,q);at(x,y,t*3+i,1);box(-12,-7,24,14,[DO,VANG,'#35d6c0','#8c5cf2'][i%4],3);done()}
  // bút ở giữa trước, hai đội hai bên; đập tay ở "gene editing", rồi bút lùi nhường
  const nh=t=>abs(sin(clamp((t)/.5)*PI))*110,q=nh(s.t-dap+.2),nhuong=smooth((s.t-b+.1)/.6);const cat=bump(s.t,a-.1,a+.2,a+1.5,a+1.9);
  tho(lerp(560,700,nhuong),610-q*.8,1.45,{i:0,san:0,smile:1,look:[.6,-.2],rh:q>10?[110,-110]:[100,nhuong>.5?-80+30*sin(s.t*9):30],lh:[-100,nhuong>.5?-80-30*sin(s.t*9):20],open:.4*nhuong});tho(lerp(300,410,nhuong),620-q*.6,1.25,{i:1,san:0,smile:1,look:[.6,-.2],rh:[90,-60*nhuong],lh:[-100,-60*nhuong+20*sin(s.t*8)]});
  loMuc(lerp(1390,1230,nhuong),600-q*.8,1.25,{dir:-1,smile:1,look:[.6,-.1],lh:[-118,20],rh:q>10?[120,-100]:[126,10-50*nhuong]});tho(lerp(1660,1540,nhuong),620-q*.6,1.25,{i:3,dir:-1,san:0,smile:1,look:[.6,-.2],rh:[90,-60*nhuong],lh:[-100,-60*nhuong-20*sin(s.t*8)]});
  if(nhuong<1||1)but(960,lerp(520-q,330,nhuong*0)+lerp(0,-250,nhuong),1.4,{khan:'#35d6c0',bay:1.6,san:0,nap:1-cat,keo:cat*(.5+.5*sin(s.t*12)),look:nhuong>.5?[0,.9]:[.1,.1],smile:1,lh:q>10?[-116,-90]:nhuong>.5?[-60+10*sin(s.t*14),40]:[-104,20],rh:q>10?[116,-90]:nhuong>.5?[60-10*sin(s.t*14),40]:[104,20],chan:1});
  g.save();g.translate(960,540);g.scale(1/k,1/k);g.translate(-960,-540);ganNhan('ngoc',{dx:s.t*16});g.restore();done()}
});

// ==== src/60-cua.js
// CHƯƠNG 5. THUỐC ĐẦU TIÊN ĐI VÒNG QUA CHỮ SAI (cảnh 31–40)
KZ.enter({'lean-in':{type:'iris',x:960,y:560,len:.55},'walks-past':{type:'cut'},'baby-recipe':{type:'fade',len:.36,c:'#3a0f2e'},'the-switch':{type:'wipe',dir:'left',len:.55},'approved':{type:'flash',len:.3,c:'#fff2b0'},'not-gentle':{type:'push',dir:'left',len:.55},'forty-five':{type:'fade',len:.36,c:'#0d1440'},'price':{type:'cut'},'axe':{type:'push',dir:'up',len:.5}});
// mặt trang chữ in nhìn thẳng, ô (0,0) ở giữa; bo(i,j) = bỏ ô
function matTrang(sz,o={}){const {bo,seed=7,nR=5,nC=8,mo=1}=o;for(let r=-nR;r<=nR;r++){box(-W,r*sz+sz*.46,W*2,max(1,sz*.02),'#e3cfa4');for(let c=-nC;c<=nC;c++){if(bo&&bo(r,c))continue;const q=chu4(seed+r*37+c*5+400);g.save();fade(mo);g.drawImage(chuIn(q,mix(CHM[q],MUC,.4)),c*sz-sz*.42,r*sz-sz*.44,sz*.84,sz*.84);g.restore()}}}
// cánh cửa chương sách: gốc giữa chân cửa. mo 0..1
function cuaChuong(x,y,s,o={}){const {mo=0,c='#e0a02a',hinh,trong}=o;at(x,y,0,s);box(-216,-600,432,612,'#0b2c3a',30);if(mo>0)clip(()=>g.roundRect(-190,-576,380,576,20),()=>{box(-190,-576,380,576,vgrad(-576,0,'#fff6cf','#ffd257'));if(trong)trong()});const w=380*(1-mo*.86);g.save();g.beginPath();g.moveTo(-190,-576);g.lineTo(-190+w,-576-40*mo);g.lineTo(-190+w,40*mo);g.lineTo(-190,0);g.closePath();fill(dark(c,.2*mo));g.restore();if(w>90){const k=w/380;at(-190+w/2,-290,0,k,1);box(-150,-240,300,210,'#ffffff22',18);box(-150,0,300,240,'#00000018',18);if(hinh)hinh();dot(150,20,17,'#fff2b0');done()}done()}
KZ.film({
'lean-in'(s){const f=s.at('You find'),r=s.at('The pen is ready'),l=s.at('You lean in');
  const A=()=>{camera(960,540,1.0+.05*s.t);phongBenh(0);box(-40,700,2000,500,'#6d7ff0');for(let i=0;i<6;i++)curve(i*380-60,1090,120+i*380,850,300+i*380,700,'#5666da',16);box(-40,690,1500,34,'#eef1ff',16);path('M-20 700C-20 520 120 440 330 470L520 700Z','#fff');at(300,590,-.42);coAy(0,0,1.25,{ngu:1,than:0,smile:-.5,dau:.35});done();path('M180 830C260 700 520 660 700 760L760 1090H120Z','#8fe3cf');glow(1140,740,520,'#ffe7a0',.75);sachMo(1140,900,430,{h:300,lat:frac(s.t*.8)});denBan(1800,760,1.0,1);but(1640,640,1.05,{dir:-1,khan:'#35d6c0',look:[.8,.5],mood:.6,smile:0});done()};
  const B=()=>{const z=smooth((s.t-l+.2)/1.6),kk=smooth((s.t-f)/1.1),[qx,qy]=shake(3*z);camera(lerp(1190,960,kk)-qx,lerp(700,lerp(430,590,z),kk)-qy,lerp(.86,1.0,kk)+.10*smooth((s.t-r)/1)+.62*z,-.05+.05*kk);bg('#f7e6bd');at(960,560);matTrang(230,{bo:(r,c)=>!r&&!c});done();glow(960,560,340+30*sin(s.t*8),'#ff3b4e',.5);
    // tay bạn giữ mép trang
    const p=smooth((s.t-f-.1)/.6);tayBan(330-(1-p)*400,1010,1.15,.5,{});tayBan(1590+(1-p)*400,1010,1.15,-.5,{dir:-1});
    chuT(960,560+(z>0?4*sin(s.t*30)*z:0),1.12,{chan:0,look:[.15,-.9],mood:1.6,smile:-.5,tay:1,lh:[-126,70],rh:[126,70]});
    // bút treo ngay trên đầu chữ, bóng đổ xuống
    const v=outBack((s.t-r+.25)/.5);if(v>0){at(960,lerp(-420,190,v)+36*z,PI);but(0,0,1.02,{nap:1-smooth((s.t-r-.1)/.3),keo:.25+.2*sin(s.t*5),khan:'#35d6c0',san:0,look:[0,-.8],mood:.8,smile:-.1});done();if(z>0){const q=frac((s.t-l)*.75);g.save();fade(1-q*q);path(`M${1060} ${270+q*q*300}q-15 26 0 34q15-8 0-34Z`,'#8fe0ff');g.restore()}}done();vignette(.35+.4*z,'#3a0820')};
  doi((s.t-f+.35)/.55,A,B,'tron',1140,800)},

'walks-past'(s){const w=s.at('walks straight past'),x=lerp(-60,2140,clamp((s.t+.35)/(s.d+.2))),cam=lerp(700,1230,smooth(s.t/s.d));camera(cam,560,1.06);bg('#19b3a6','#7fe0c0','#fff0b8');for(let i=0;i<5;i++)cloud(200+i*480-s.t*24,160+60*(i%2),.9,'#ffffff');
  // phố chữ: các ô chữ to như nhà, nhìn từ dưới lên
  for(let i=-1;i<9;i++){const X=i*300-160+cam*.22;oChu(X,560-60*(i%2),290,'GCATCGTAC'[duoi(i,9)],{a:.38})}for(let i=-1;i<8;i++){if(i===3)continue;const X=i*350-90;const q='CGAxGCAC'[duoi(i,8)];box(X-150,560,300,340,dark(CHM[q],.32),20);oChu(X,520,330,q);box(X-46,740,92,160,'#1b1440',14);dot(X+24,824,8,VANG)}
  box(-900,890,4000,400,'#f4dcab');box(-900,890,4000,20,'#fff6dc');for(let i=0;i<16;i++)box(i*220-300,985,120,12,'#d9bb86',6);
  // chữ T đứng ở cửa nhà mình, giơ tay xin
  const gap=clamp((x-960)/260,-1,1),h=s.t>w+.55;chuT(960,722,1.12,{look:[gap,-.1],mood:h?1.4:.4,smile:h?-.5:.6,open:h?.5:0,lh:h?[-130,60]:[-126,20],rh:h?[104,-120+14*sin(s.t*10)]:[96,-104+16*sin(s.t*9)]});
  // bút huýt sáo đi ngang, ngẩng mặt
  but(x,760-8*abs(sin(s.t*8)),1.5,{khan:'#35d6c0',buoc:s.t*1.9,look:[.5,-.8],smile:.1,open:.28,shut:.75,rot:.05*sin(s.t*8),lh:[-96,60+30*sin(s.t*8)],rh:[96,60-30*sin(s.t*8)]});for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade(sin(q*PI));at(x+90+q*180,560-q*170+20*sin(q*9),.2*sin(q*8),1.2);oval(0,20,13,10,'#fff',-.3);line(11,18,11,-26,'#fff',6);curve(11,-26,26,-20,28,-4,'#fff',6);done();g.restore()}
  done()},

'baby-recipe'(s){const b=s.at('Before you were born'),r=s.at('your blood ran'),m=s.at('made for life'),z=inOut((s.t-b+.2)/1.3),z2=inOut((s.t-r+.1)/1.0),z3=inOut((s.t-m+.1)/.9);
  // xa: bóng người mẹ bên cửa sổ, bụng sáng
  const A=()=>{const k=1+3.2*pow(z,2);camera(lerp(960,1010,z),lerp(540,690,z),k);bg('#3a1450','#8c2f6a','#ff9a6b');box(560,70,900,690,'#2a0f3e',30);box(584,94,852,642,vgrad(94,736,'#5a2f9a','#ff8a6a','#ffd98a'),18);sun(1240,560,80);box(1000,94,16,642,'#2a0f3e');box(584,400,852,14,'#2a0f3e');for(const d of[-1,1])path(`M${1010+d*700} -20C${1010+d*420} 300 ${1010+d*560} 700 ${1010+d*470} 1100H${1010+d*1000}V-20Z`,'#c23a6a');
    path('M760 1120C760 900 800 760 850 640C880 560 850 520 860 440C870 330 1000 320 1020 420C1030 480 1000 500 1000 540C1010 600 1130 620 1140 740C1140 850 1040 880 1050 1120Z','#24103c');path('M850 420C840 300 1010 270 1030 390C1000 380 960 390 940 440C930 520 900 560 860 560Z','#160826');glow(1040,730,230+16*sin(s.t*3),'#ffd257',1);dot(1040,730,84,'#ffe9a8');at(1040,730,0,.2);thai();done();curve(900,620,960,820,1080,830,'#3c1c5c',44);done()};
  const thai=()=>{oval(0,-60,150,142,'#ffb391');oval(30,-60,120,126,'#ffc7a8');path('M-60 60C-170 120-150 300 20 290C150 280 170 160 90 90C40 50-20 40-60 60Z','#ffb391');path('M20 90C120 90 170 190 90 280C160 250 170 160 90 90Z','#e88f73');curve(-10,130,130,130,120,30,'#ffb391',44);dot(118,26,26,'#ffc7a8');curve(20,270,190,290,170,200,'#ffb391',50);oval(172,190,26,34,'#ffc7a8');curve(40,-60,66,-44,92,-60,'#8a3a3a',9);curve(70,-10,84,-2,98,-12,'#8a3a3a',7);oval(-60,-40,24,34,'#e88f73')};
  const B=()=>{const kk=lerp(1,1.35,z2);camera(lerp(960,1240,z2)-lerp(0,280,z3),lerp(540,620,z2)-lerp(0,80,z3),lerp(kk,1,z3));bg('#8a1f4e','#d9486a','#ff9a6b');for(let i=0;i<9;i++)blob(200+i*220,(i%2?90:1000),200,['#a82a58','#c23a62'][i%2],{seed:i});glow(860,520,760,'#ffd98a',.65);dot(860,540,460,'#ffffff18');ring(860,540,460,'#ffe0c4',14);motes(26,{c:['#ffe9b8','#fff'],r:8,a:.7});
    at(820,560+12*sin(s.t*1.6),.04*sin(s.t*1.2),1.35);thai();done();
    // dây rốn chở hồng cầu, mỗi con cầm một mẩu công thức vàng
    const f=u=>[lerp(985,1990,u),830+70*sin(u*5.2)-330*u],pts=(o,c,w)=>{g.beginPath();for(let i=0;i<=30;i++){const p=f(i/30);i?g.lineTo(p[0],p[1]+o):g.moveTo(p[0],p[1]+o)}pen(c,w)};pts(10,'#7d1f4a',170);pts(0,'#ffb3a0',160);pts(0,'#c2284e',118);for(let i=0;i<7;i++){const u=frac(i/7+s.t*.11),p=f(1-u);hongCau(p[0],p[1],.56,{seed:i,look:[-.7,0],cuoi:1});if(z2>.2){at(p[0]+44,p[1]-46,.2*sin(s.t*3+i),z2);box(-22,-28,44,56,VANG,5);for(let j=0;j<3;j++)box(-14,-18+j*14,28,6,'#b86a10',3);done()}}
    // chương sách công thức cũ sáng quanh bé
    const o=s.on('different recipe',.6,.2,outBack);if(o>0){at(1500,300+10*sin(s.t*2),-.06,o);glow(0,0,340,'#ffe27a',.9);sachMo(0,120,250,{h:230,bia:'#e08a1a',seed:9});done()}done()};
  if(z<1)A();if(z>.55){g.save();fade((z-.55)/.45);B();g.restore()}},

'the-switch'(s){const c=s.at('a switch closes'),b=s.at('But her wrong letter'),d=s.at('is clean'),dong=outCubic((s.t-c-.25)/.28),px=inOut((s.t-b+.3)/.9),ve=inOut((s.t-d+.95)/.8),tx=lerp(lerp(700,1960,px),660,ve),[qx,qy]=shake(16*exp(-max(0,s.t-c-.5)*5)*(s.t>c+.5?1:0)),xq=smooth((s.t-d+.35)/.5);camera(tx-qx+34*sin(s.t*.8),540-qy,1.04+.18*ve+.014*s.t);
  g.save();g.translate(tx-960,0);trongNhan('tim',{dx:tx*.5});g.restore();box(-900,930,4600,400,'#1b0d4a');box(-900,930,4600,18,'#8a4be0');for(let i=0;i<14;i++)box(-600+i*300,980,170,10,'#ffffff10',5);
  for(let i=-1;i<5;i++)keSach(1130+i*1290-1290,330,'hanh',300,600,{bang:['#4b22a0','#6a35c9','#8a4be0','#3a1f8c'],go:'#1b0d4a',hang:4});
  // cửa chương thời bào thai
  const em=()=>{at(0,-136,0,.34);noi(0,0,1.5,{bong:'#7a3f08'});done();for(let i=0;i<4;i++)box(-110,40+i*44,220*(1-.12*i),16,'#7a3f0888',8)};if(dong<1)glow(620,650,560*(1-dong),'#ffe27a',.9);cuaChuong(620,930,1.18,{mo:lerp(.86,0,dong),c:'#f0ac2a',hinh:em,trong:()=>{for(let i=0;i<12;i++)hongCau(-140+(i%4)*92,-60-floor(i/4)*150+20*sin(s.t*2+i),.46,{seed:i,cuoi:1})}});
  if(s.t>c+.5)puff(620,940,s.t-c-.5,{n:14,r:330,c:'#b79be8',dur:.9});
  if(xq>0){g.save();fade(xq);clip(()=>g.roundRect(400,250,440,640,20),()=>{box(400,250,440,640,'#fff3cf');for(let r=0;r<9;r++)for(let q=0;q<6;q++){const ch=chu4(r*11+q*3+80);g.drawImage(chuIn(ch,mix(CHM[ch],'#b86a10',.3)),420+q*68,268+r*68,62,62)}const y=250+640*frac((s.t-d)*.45);box(400,y-60,440,60,vgrad(y-60,y,'#7dffb000','#7dffb088'));box(400,y,440,7,'#3fe08a')});ring(620,570,1,'#fff');g.beginPath();g.roundRect(400,250,440,640,20);pen('#7dffb0',12);for(let i=0;i<4;i++)spark([440,800,430,820][i],[300,380,800,850][i],34*abs(sin(s.t*3+i)),'#ffffff');g.restore()}
  // công tắc to: cần gạt sập xuống
  at(1010,560);box(-86,-170,172,340,'#101846',26);box(-70,-154,140,308,'#3b4c9c',20);box(-14,-110,28,220,'#101846',14);const ga=lerp(-.8,.8,outBack((s.t-c)/.35));line(0,0,130*cos(ga)*.4+20,150*sin(ga),'#c9d3ff',26);dot(130*cos(ga)*.4+20,150*sin(ga),36,DO);dot(130*cos(ga)*.4+10,150*sin(ga)-10,11,'#ff9a8a');dot(0,-134,11,dong>.5?'#4a5590':'#7dffb0');dot(0,134,11,dong>.5?DO:'#4a5590');done();curve(924,470,800,300,790,330,'#101846',16);
  // cửa bên kia: chữ T sai ở trong
  cuaChuong(2020,930,1.18,{c:'#d8455a',hinh:()=>{at(0,-136,0,.8);hongCau(0,0,1,{liem:1,mat:0});done();for(let i=0;i<4;i++)box(-110,130+i*30,220*(1-.12*i),13,'#5a0f2288',6)}});if(px>.3){const v=smooth((px-.3)/.5);at(2020,680,0,v);dot(0,0,150,'#5a0f22');dot(0,0,130,'#ffd9c2');clip(()=>g.arc(0,0,130,0,TAU),()=>chuT(0,40,.9,{chan:0,look:[-.6,0],mood:1,smile:.3,rh:[104,-90+16*sin(s.t*9)]}));ring(0,0,130,'#8c1838',16);done()}
  done();ganNhan('tim',{dx:tx*.6,tren:0})},

'flip-it'(s){const c=s.at('breaks the switch'),m=s.at('The old chapter'),r=s.at('most of her cells');
  const A=()=>{const [qx,qy]=shake(14*exp(-max(0,s.t-c-.1)*4)*(s.t>c+.1?1:0));camera(940-qx,540-qy,1.16-.06*s.t);bg('#2a1466','#4b22a0','#1b0d4a');for(let i=0;i<8;i++)box(i*270-40,-60,16,1300,'#ffffff08');box(1250,180,560,760,'#101846',44);box(1280,210,500,700,'#3b4c9c',34);box(1484,300,60,500,'#101846',30);const roi=smooth((s.t-c-.1)/.5);line(1514,560,1640+30*roi,lerp(720,800,roi),'#c9d3ff',52);dot(1640+30*roi,lerp(720,800,roi),74,DO);dot(1616+30*roi,lerp(694,774,roi),20,'#ff9a8a');dot(1514,250,18,roi>0?'#4a5590':DO);
    // dây điện to, bị cắt
    const d=s.t>c+.08?1:0,g1=30+130*roi;g.beginPath();g.moveTo(1260,640);g.bezierCurveTo(1100,640,1040,560+80*roi,d?870+g1*.5:760,d?560+90*roi:560);pen('#0a0f30',62);pen('#17b59c',46);g.beginPath();g.moveTo(-80,640);g.bezierCurveTo(200,700,460,540,d?700-g1*.5:770,d?560+110*roi:560);pen('#0a0f30',62);pen('#17b59c',46);
    if(d){for(const x of[700-g1*.5,870+g1*.5]){glow(x,570+100*roi,150,'#fff2a0',.8*abs(sin(s.t*23)));for(let i=0;i<4;i++)line(x,570+100*roi,x+(x<780?1:-1)*(60+20*i),540+100*roi+i*26,['#ff9d2b','#ffd257'][i%2],8)}burst(785,560,s.t-c-.08,{n:40,r:520,size:26});shock(785,560,s.t-c-.08,{r:800,w:50})}
    at(785,lerp(170,250,s.on('breaks the switch',.15,.05))+6*sin(s.t*14)*(1-d),PI);but(0,0,1.45,{nap:0,keo:d?.05:.55+.1*sin(s.t*9),khan:'#35d6c0',san:0,look:[0,-.9],smile:d?1:.3,mood:d?0:-.8,open:d?.5:0});done();done()};
  const B=()=>{const k=inOut((s.t-r+.2)/1.2);camera(960,lerp(620,560,k),lerp(1.05,1.5,k));trongNhan('mat',{dx:s.t*20});glow(960,540,1100,'#fff2a0',.9);rays(960,540,{c:'#fff',a:.22,n:16});box(-900,960,4000,400,'#5c2c10');cuaChuong(960,960,1.42,{mo:outBack((s.t-m+.05)/.5)*.94,c:'#f0ac2a'});for(const d of[-1,1])keSach(d<0?90:1500,360,'hanh2',330,600,{bang:['#d98a1c','#b8641c','#ffc04a','#8a4a10'],go:'#5c2c10',hang:4});
    // hồng cầu ùa ra về phía máy quay
    for(let i=0;i<34;i++){const t=(s.t-m-.25)*.75-i*.075;if(t<=0)continue;const q=min(1.15,t/1.15),e=q*q,a=rand(i*3)*TAU,x=960+cos(a)*e*1150,y=600+sin(a)*e*520-160*sin(min(1,q)*PI),sc=.16+1.75*e;if(q>=1.15)continue;const L=i%11===7?1:0;hongCau(x,y,sc,{seed:i,liem:L,rot:(rand(i)-.5)*4*q,look:[0,.2],cuoi:1,dau:L})}
    // làn thứ hai tiếp tục khi nói "most of her cells"
    for(let i=0;i<16;i++){const x=((i*263+s.t*180)%2500)-280,y=880+70*(i%2)+20*sin(s.t*4+i);if(s.t>r-.3)hongCau(x,y+(1-smooth((s.t-r+.3)/.5))*400,.95,{seed:i+50,rot:s.t*1.6+i,liem:i===6?1:0,mat:0})}done()};
  doi((s.t-m+.4)/.45,A,B,'ngang')},

'approved'(s){const b=s.at('Britain said yes'),u=s.at('the United States'),f=s.at('It was the first'),t1=s.t-b-.1,t2=s.t-u-.05;
  const [qx,qy]=shake(24*(exp(-max(0,t1)*6)*(t1>0)+exp(-max(0,t2)*6)*(t2>0)));
  const tuiTB=(x,y,s0)=>{at(x,y,0,s0);box(-26,-290,52,60,'#c9d3ff',10);path('M-150-240H150C176-120 176 120 130 230C90 262-90 262-130 230C-176 120-176-120-150-240Z','#dff4ff');path('M-158-90C-60-70 40-110 158-90C168 40 160 140 122 222C84 250-84 250-122 222C-160 140-168 40-158-90Z','#e2445f');for(let i=0;i<14;i++)hongCau(-96+(i%5)*48,-40+floor(i/5)*80+8*sin(s.t*3+i),.27,{seed:i,mat:i%2});path('M-118-190C-130-90-128 60-104 160','#ffffffaa',14);done()};
  const A=()=>{const lo0=s.t<b+.1;camera(960-qx,540-qy,1.0+.03*s.t);bg('#ffcf5a','#ff9d3a','#e8603a');rays(960,300,{c:'#fff',a:.16});box(-60,820,2100,400,'#8a3a1a');box(-60,820,2100,22,'#ffb56a');
    // giấy phép lớn nằm nghiêng, túi tế bào bên cạnh
    at(790,600,-.05);box(-520,-330,1070,690,'#5a1a0a55',18);box(-540,-350,1070,690,'#fffaf0',18);for(let i=0;i<7;i++)box(-480,-290+i*52,(i%3===2?520:760),16,'#d9ccb0',8);box(-480,110,1000,8,'#d9ccb0');const dau=(x,t,ch,c)=>{if(t<0)return;at(x,130,x<0?-.09:.07,lerp(1.25,1,clamp(t/.12)));ring(0,0,142,c,16);ring(0,0,116,c,5);tick(0,-26,1.05,c,24,clamp(t/.35));if(s.t<f-.42)text(0,72,ch,50,{c,w:900});done()};dau(-250,t1,'UK','#17805f');dau(230,t2,'USA','#2f5fd0');done();but(120,lerp(1300,690,outBack(s.t/.6))-(lo0?0:50*abs(sin(s.t*8))),1.15,{khan:'#35d6c0',san:0,look:[.8,-.1],mood:lo0?1.4:0,smile:lo0?-.3:1,open:lo0?0:.4,lh:lo0?[-30,26+6*sin(s.t*22)]:[-100,-90],rh:lo0?[36,26+6*sin(s.t*22+2)]:[104,-100]});tuiTB(1620,590,1.02);
    // hai con dấu khổng lồ do tay bạn dập
    const dap=(x,t,m)=>{const y=t<0?lerp(-560,160,smooth((t+.55)/.4))+(t>-.12?(t+.12)/.12*330:0):lerp(490,-700,inCubic((t-.12)/.5));if(t<-.6||t>.75)return;at(x,y,x<800?-.1:.05);box(-150,-30,300,80,'#3a1a10',18);box(-160,30,320,34,m,10);path('M-60-30C-90-120-50-170-50-230H50C50-170 90-120 60-30Z','#b5642a');path('M10-30C40-120 20-170 20-230H50C50-170 90-120 60-30Z','#8a4418');dot(0,-250,70,'#b5642a');dot(-20,-270,20,'#e09a5a');tayBan(10,-120,1.05,PI,{dang:'cam',dai:700});done()};dap(545,t1,'#17805f');dap(1020,t2,'#2f5fd0');done()};
  const B=()=>{const k=smooth((s.t-f+.3)/2);camera(960,lerp(520,600,k),lerp(1.25,1.0,k));bg('#5a1f9c','#c2306a','#ff8a4a');for(let i=0;i<5;i++){g.save();fade(.25);poly([[300+i*330,-80],[100+i*300+90*sin(s.t+i),1100],[420+i*300+90*sin(s.t+i),1100]],'#fff2b0');g.restore()}
    // bục, khán giả sách, bút khoe
    path('M620 1200L700 800H1220L1300 1200Z','#7a1f5a');box(670,770,580,56,'#ffcf5a',16);glow(960,540,520,'#fff2b0',.8);tuiTB(960,540,.95+.02*sin(s.t*5));but(1400,640,1.3,{dir:-1,khan:'#35d6c0',look:[.6,-.1],smile:1,open:.4,lh:[-100,-110],rh:[112,-60],san:0});box(1290,906,230,300,'#a82a6a',12);tho(520,770,1.2,{i:1,san:0,smile:1,open:.5,rh:[104,-110],lh:[-90,-90+20*sin(s.t*9)]});box(420,920,210,300,'#a82a6a',12);
    for(let i=0;i<11;i++)sach(i*200-40,1170-26*abs(sin(s.t*7+i)),1.05,{c:['#4a8cff','#ff7da0','#35c98a','#ffb02e'][i%4],look:[(960-i*200)/900,-.9],smile:1,chan:0,seed:i});
    for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.32*(.6+rand(i+3))),x=rand(i*7)*2000-40;at(x+40*sin(s.t*2+i),q*1200-80,s.t*3+i);box(-13,-8,26,16,[DO,VANG,'#35d6c0','#ffffff','#8c5cf2'][i%5],3);done()}done()};
  doi((s.t-f+.35)/.5,A,B,'doc')},

'not-gentle'(s){const a=s.at('Doctors take out'),l=s.at('edit them'),c=s.at('Then strong'),h=s.at('Then come weeks');
  // pha 1: tay cô, ống dẫn, tế bào gốc đi băng chuyền dưới kính hiển vi
  const A=()=>{const k=inOut((s.t-l+.7)/1.1);camera(lerp(760,1380,k),540,1.05);bg('#d3f3f0','#9fded8','#5fb8b8');for(let i=0;i<12;i++)box(-200+i*250,-60,6,900,'#ffffff55');box(-300,800,3000,500,'#2f7f86');box(-300,800,3000,22,'#e8fffb');
    path('M-300 560C0 520 300 540 520 600C600 630 640 660 620 700C560 740 300 720-300 760Z',DA);path('M-300 680C0 700 400 700 620 700C560 740 300 740-300 770Z',DA2);box(-300,530,320,250,'#8fe3cf',20);for(let i=0;i<4;i++)oval(560+i*24,610+i*26,64,15,DA,.12*i);box(180,560,90,40,'#ffffff',8);curve(230,580,420,240,700,330,'#e2445f',18);curve(230,580,420,240,700,330,'#ff9aa8',6);box(690,130,30,640,'#8fb8c8');path('M640 330H790L776 560Q715 590 654 560Z','#e8fbff');const day=clamp((s.t-.2)/3);path(`M646 ${540-150*day}H784L776 560Q715 590 654 560Z`,'#e2445f');
    const teGoc=(x,y,r,i,o={})=>{blob(x,y+4,r,dark('#ffb347',.35),{seed:i,amp:.05,n:9});blob(x,y,r*.95,'#ffc46b',{seed:i,amp:.05,n:9});dot(x+r*.1,y+r*.1,r*.55,'#a04ac0');eyes(x,y-r*.1,r*.2,{gap:2.6,look:[.5,0],mood:.6,seed:i,...o})};
    box(860,700,1500,34,'#23606a',17);for(let i=0;i<12;i++)ring(900+i*126,740,24,'#c9f0ea',9);for(let i=0;i<6;i++){const x=860+((i*270+s.t*150)%1560);teGoc(x,655,48,i);if(x>1560)at(x,585,0,1),spark(0,0,20,VANG,s.t*3),done()}
    // kính hiển vi với bút đỏ cúi xuống làm việc
    path('M1420 360H1660V640H1420Z','#ffffff44');but(1560,430,1.0,{nap:0,khan:'#35d6c0',san:0,rot:PI*.86+.1*sin(s.t*9),look:[0,-.8],chan:1,smile:.4,keo:.3+.3*sin(s.t*12)});tayBan(1900,560,1.05,-1.1,{dir:-1,gang:1,dang:'cam',tay:'#ffffff'});done()};
  // pha 2: trong tủy xương, dòng thuốc tím quét sạch
  const B=()=>{const q=(s.t-c-.1)/2.1*1.5;camera(960,540,1.08-.05*q);bg('#ffcfa0','#f09a72','#c2566a');for(let r=0;r<4;r++)for(let i=0;i<9;i++){const x=i*250+(r%2)*125-60,y=120+r*280;ring(x,y,150,'#ffe9cf',34);ring(x+4,y+6,132,'#d98a6a',8)}for(let i=0;i<34;i++){const x=70+(i%9)*224+50*rand(i),y=130+floor(i/9)*250+60*rand(i+9),qua=clamp((q*1.35-x/2100)/.12);if(qua>=1)continue;g.save();fade(1-qua);at(x,y+60*qua,qua*2,1-.4*qua);blob(0,0,66,['#ff9640','#ffb347','#e8705a'][i%3],{seed:i,n:9});eyes(0,-6,14,{gap:2.6,mood:1.4,look:[-.8,0],seed:i});mouth(0,24,22,{smile:-.6});done();g.restore()}
    const X=q*1.35*2100-60;g.save();fade(.82);g.beginPath();g.moveTo(X-1000,-60);for(let i=0;i<=12;i++)g.lineTo(X-90+60*sin(i*1.4+s.t*6),-60+i*100);for(let i=12;i>=0;i--)g.lineTo(X-1000+90*sin(i*1.1+s.t*4),-60+i*100);g.closePath();fill('#6a35c9');g.restore();for(let i=0;i<9;i++){const u=smooth((s.t-c-1.75-.1*i)/.5);if(u<=0)continue;const x=250+(i%5)*360+(floor(i/5)?160:0),y=lerp(-160,400+floor(i/5)*280,outBack(u));glow(x,y,130,'#fff2a0',.8);blob(x,y+5,70,'#b86a10',{seed:i,n:9});blob(x,y,66,'#ffc46b',{seed:i,n:9});dot(x+8,y+10,36,'#a04ac0');eyes(x,y-10,14,{gap:2.6,seed:i,look:[0,.2]});spark(x+50,y-50,18,'#fff',s.t*2)}for(let i=0;i<=12;i++)dot(X-90+60*sin(i*1.4+s.t*6),-60+i*100,38+10*sin(s.t*9+i),'#a57cff');bubbles(16,{c:'#d9c4ff',sp:.3,w:max(10,X)});done();vignette(.45,'#2a0a3e')};
  // pha 3: phòng bệnh, ngày đêm thay nhau
  const C=()=>{const t=s.t-h,ng=.5-.5*cos(max(0,t)*4.2);camera(960,540,1.0+.02*max(0,t));phongBenh(ng);box(120,800,1240,60,'#8fa0ee',20);box(90,500,46,440,'#c9d3ff',18);box(1350,640,40,300,'#c9d3ff',18);path('M170 760C170 620 270 590 420 620L520 760Z','#ffffff');at(400,560,-.3);coAy(0,0,1.0,{than:0,look:[.9,-.1],smile:-.2,mo:.35});done();path('M300 720C360 610 560 590 680 640L720 760H290Z','#8fe3cf');path('M560 760C600 620 900 600 1330 680V800H560Z','#6d7ff0');box(150,760,1200,60,'#eef1ff',26);curve(800,190,760,430,690,660,'#d8f7ff',8);box(780,60,12,760,'#8fa0ee');path('M740 90H850L842 230Q795 256 748 230Z','#d8f7ff');
    // lá rụng ngoài cửa sổ, dãy vạch đếm ngày trên tường
    for(let i=0;i<21;i++){const p=outBack((t-.08*i)/.25);if(p<=0)break;const x=850+floor(i%7)*42,y=110+floor(i/7)*92;line(x,y,x+5,y+62*p,mix('#8f9cf0','#a85a4a',ng),9)}leafy(1800,1120,1.0,-.35,{a:mix('#1c2a7a','#2f8f6a',ng),b:mix('#2c46a8','#4fb87a',ng)});done()};
  if(s.t<c+.4)doi((s.t-c+.35)/.5,A,B,'ngang');else doi((s.t-h+.35)/.5,B,C,'doc')},

'forty-five'(s){const a=s.at('Forty five patients'),b=s.at('All of them'),y=s.at('a year without'),len=smooth((s.t-b+.2)/3.6),soi1=smooth((s.t-.1)/1);
  const A=()=>{camera(960,560,1.0+.05*s.t,-.03);toaSoan({sang:1});const u=outBack((s.t+.15)/.6);at(960,lerp(1700,590,u),.03*sin(s.t*1.4));box(-560,-400,1140,900,'#0a0f3866',18);box(-580,-420,1140,900,'#fffaf0',18);box(-520,-370,560,34,MUC,10);box(-520,-316,860,18,'#c9c3dc',9);box(-520,-280,760,18,'#c9c3dc',9);
    // đường đau: gai nhọn rồi phẳng lặng
    box(-520,-210,1020,420,'#fdeccb',12);for(let i=1;i<4;i++)line(-520,-210+i*105,500,-210+i*105,'#e6d0a0',4);const v=clamp((s.t-.35)/2.3);g.beginPath();for(let i=0;i<=200*v;i++){const q=i/200,x=-500+q*980,h=q<.45?300*pow(abs(sin(q*46)),5)*(.55+.45*rand(floor(q*46/PI)+3)):8*sin(q*60);i?g.lineTo(x,160-h):g.moveTo(x,160-h)}pen(DO,13);g.setLineDash([16,14]);line(-500+.46*980,-190,-500+.46*980,196,'#17b59c',7);g.setLineDash([]);const px=-500+v*980;dot(px,160-(v<.45?300*pow(abs(sin(v*46)),5)*(.55+.45*rand(floor(v*46/PI)+3)):0),19,DO2);done();
    tayBan(330,lerp(1500,930,u),1.15,.5);tayBan(1590,lerp(1500,930,u),1.15,-.5,{dir:-1});done()};
  const B=()=>{const sz=smooth((s.t-a+.3)/2.4);camera(960,lerp(600,-420,inOut((s.t-b-.7)/3.0)),lerp(1.18,1.0,sz));bg('#0d1440','#0d1440');box(-900,-2200,3800,3400,vgrad(-1500,1000,'#080c30','#1f1f6a','#6a3a9a','#ff8a6a'));for(let i=0;i<90;i++)spark(rand(i)*2400-240,rand(i+5)*1900-1300,5+7*rand(i+2)*(.6+.4*sin(s.t*2+i)),'#fff6dc');
  // vầng trăng đi qua các pha: một năm
  const tn=clamp((s.t-y+.8)/2.4);for(let i=0;i<13;i++){const p=outBack(tn*14-i);if(p<=0)break;const an=PI+.35+i*(PI-.7)/12,x=960+cos(an)*820,yy=-330+sin(an)*430,ph=(i%4)/4;dot(x,yy,38*p,'#fff2c4');dot(x+(ph*92-20)*p,yy-5,36*p,ph<.05?'#fff2c4':'#1a1c60')}
  // bệnh viện: mái và sân
  box(120,470,1680,700,'#241a5c');box(120,470,1680,30,'#4b3aa0');box(700,330,520,200,'#2f2374');box(700,330,520,24,'#5a48b8');box(920,370,80,100,'#ffffff',8);box(945,384,30,72,DO);box(924,405,72,30,DO);for(let r=0;r<3;r++)for(let i=0;i<14;i++)box(170+i*117,540+r*130,66,78,rand(i+r*9)>.4?'#ffd978':'#3a2c80',6);box(-900,930,3800,600,'#160f42');
  // 45 đèn lồng xếp hàng, sáng dần rồi bay
  const pos=i=>{const r=floor(i/9),c=i%9;return[330+c*158+(r%2)*40,1010-r*92+0,.40+.0*r]};for(let i=44;i>=0;i--){const [x,yy]=pos(i),v=outBack((s.t-a+.1-.05*i)/.35),sg=seg(s.t,b-.35+.03*i,b+.05+.03*i),t=max(0,s.t-b-.5-.045*(44-i)),up=t*t*300+t*160,gx=960+((i%9)-4)*225*(1+.12*rand(i))+30*sin(s.t+i),gy=-900+floor(i/9)*205+34*rand(i*5);const e=smooth(up/1500);if(v<=0)continue;denLong(lerp(x,gx,e)+16*sin(s.t*1.5+i)*min(1,t),max(lerp(yy,gy,e),gy)-0,lerp(.50,.72,e)*v,sg,{seed:i,rot:.06*sin(s.t*2+i),mat:1})}
  // bút trên mái ngước nhìn
  but(480,330,.85,{khan:'#35d6c0',look:[.5,-.9],smile:1,lh:[-90,-60],rh:[100,-100+10*sin(s.t*5)]});
  const p=s.on('Forty five patients',.35,.05)*(1-smooth((s.t-b)/.4));if(p>0)tag(1420,250,String(clamp(floor((s.t-a+.1)/.05),1,45)),{p,size:170,b:DO,pad:52});done()};
  doi((s.t-a+.35)/.5,A,B,'tron',960,600)},

'price'(s){const a=s.at('In the United States'),d=s.at('two million'),b=s.at('Most babies'),e=s.at('where almost nobody');
  const A=()=>{camera(960,540,1.06+.03*s.t);bg('#080c30','#1f1f6a','#6a3a9a');for(let i=0;i<60;i++)dot(rand(i)*W,rand(i+5)*H,2+3*rand(i+2),'#fff6dc');for(let i=0;i<14;i++)denLong(120+(i%7)*290,180+floor(i/7)*760+20*sin(s.t+i),.62,1,{seed:i+20});for(let i=0;i<8;i++){const x=250+(i%4)*470+(floor(i/4)?90:0),y=390+floor(i/4)*300+16*sin(s.t*1.4+i),n=s.t>.9+.12*i?(.25+.6*abs(sin(s.t*9+i*2)*sin(s.t*5.3+i))):1;denLong(x,y,1.12,n,{seed:i,buon:n<.99?1.2:0,rot:.08*sin(s.t*2+i)})}done()};
  const B=()=>{const up=pow(clamp((s.t-d+.35)/(b-d+.2)),1.6),xuong=inOut((s.t-b+.15)/1.5),H1=lerp(120+230*smooth((s.t-a)/(d-a+.01)),2500,up),top=880-H1,cy=lerp(lerp(560,top+190,smooth(up*2)),lerp(860,560,inOut((s.t-e+.7)/1.5)),xuong),k=lerp(1.12,lerp(1.45,.92,inOut((s.t-e+.7)/1.5)),xuong);camera(960,cy,k);
    box(-900,-3400,3800,5000,vgrad(-2600,1000,'#0a0f3a','#2a1f7a','#c2476e','#ffb35a'));for(let i=0;i<110;i++)dot(rand(i)*2400-240,rand(i+5)*2700-2500,2+3*rand(i+2),'#fff6dc');sun(420,800,90,{halo:3});
    // đồng cỏ, cây bao báp, dãy nôi
    if(xuong<.02){city(900,{c:'#7a2a6a',n:20,h:420,seed:4,win:'#ffd978'});g.save();g.translate(0,40);city(900,{c:'#4a1a52',n:13,h:300,seed:8,win:'#ffb35a'});g.restore()}else hills(880,'#8a2f5a',{amp:30,seed:3});for(const [x,q]of xuong<.02?[]:[[250,1.15],[1690,.95],[1330,.5],[640,.45]]){at(x,900,0,q);path('M-60 10C-40-120-70-220-50-320H50C70-220 40-120 60 10Z','#4a1a3e');for(let i=0;i<7;i++){const an=-PI+.25+i*.44;line(0,-300,cos(an)*220,-300+sin(an)*150,'#4a1a3e',20);oval(cos(an)*230,-300+sin(an)*165,90,36,'#c9702a')}done()}box(-900,896,3800,900,'#5a1f3e');
    // cột tiền đẩy hộp thuốc lên trời
    const n=floor(H1/34);for(let i=0;i<n;i++){const y=880-i*34;if(abs(y-cy)>700/k)continue;const jx=8*sin(i*2.3);oval(960+jx,y+6,170,32,'#a85a10');box(790+jx,y-16,340,24,'#d98a1c');oval(960+jx,y-16,170,32,VANG);oval(960+jx,y-16,126,21,'#ffe08a')}
    at(960,top-70,.03*sin(s.t*6)*(1-xuong));glow(0,-60,340,'#fff2b0',.7);box(-130,-190,260,230,'#dfe8ff',20);box(-130,-190,260,60,DO,20);box(-130,-160,260,30,DO);box(-22,-112,44,120,DO,6);box(-60,-74,120,44,DO,6);done();
    const p=s.on('two million',.35,.05)*(1-smooth((s.t-b)/.35));if(p>0)tag(1480,top+60,'$2 million',{p,size:110,b:MUC,pad:44});
    if(xuong>.1)for(let i=0;i<15;i++){const r=floor(i/5),x=150+(i%5)*405+(r%2)*90,y=930+r*105,v=outBack((s.t-b-.05*i)/.4);if(abs(x-960)<230&&r<1||v<=0)continue;noi(x,y-30,(.52+.16*r)*v,{lac:1,c:['#ffc46b','#ff9a5c','#ffe08a'][i%3],ch:['#8fe3cf','#7ad0f5','#c9b3ff'][i%3],mu:['#f2557c','#8c5cf2','#17b59c'][(i+r)%3]})}
    // hộp thuốc chỉ còn là đốm sao trên cao
    const tt=smooth((s.t-e)/.6);if(tt>0){spark(1240,110,56*tt*(.8+.2*sin(s.t*4)),'#fff2b0',.3);glow(1240,110,150*tt,'#fff2b0',.7)}done()};
  doi((s.t-a+.4)/.5,A,B,'ngang')},

'axe'(s){const r=s.at('an axe'),t=s.t-r-.38,vung=t<0?smooth((s.t-r+.55)/.6):1,bo=clamp((t+.12)/.12),[qx,qy]=shake(34*exp(-max(0,t)*5)*(t>0)),nut=clamp(t/.15),z=smooth((s.t-r-.9)/.8);camera(lerp(960,1230,z)-qx,lerp(540,700,z)-qy,lerp(1.02,1.42,z));
  bg('#ff7da0','#ff9a6b','#ffd27a');for(let i=0;i<7;i++){g.save();fade(.14);oval(rand(i)*W,rand(i+3)*600,280,70,'#fff',.3);g.restore()}
  // bàn gỗ và tờ giấy, vỡ đôi sau cú bổ
  for(const d of[-1,1]){g.save();g.translate(1260,800);g.rotate(d*.10*nut);g.translate(-1260+d*36*nut,-800+20*nut);g.beginPath();const zz=[[0,0],[26,60],[-20,130],[30,220],[0,420]];if(d<0){g.moveTo(-700,700);zz.forEach(p=>g.lineTo(1260+p[0],790+p[1]));g.lineTo(-700,1700)}else{g.moveTo(2700,700);zz.forEach(p=>g.lineTo(1260+p[0],790+p[1]));g.lineTo(2700,1700)}g.closePath();g.clip();box(-700,800,3400,900,'#8a3a4a');box(-700,800,3400,26,'#e08a7a');for(let i=0;i<9;i++)box(rand(i)*2200-200,870+i*34,300,7,'#00000018',3);poly([[760,812],[1800,812],[1900,980],[640,980]],'#fffaf0');for(let i=0;i<3;i++)box(740-i*30,846+i*42,1040+60*i,9,'#e6d6b8',4);g.restore()}
  // dấu phẩy tí hon
  const nhay=t>0?abs(sin(clamp(t/.7)*PI))*300:0;at(1260+230*clamp(t/.7),800-34-nhay+(t>.7?-14:0),t>0&&t<.7?t*9:0,.62);path('M0-46C40-46 52-14 40 18C28 52-4 78-40 86C-14 60-8 40-14 26C-52 16-46-46 0-46Z',MUC);eyes(4,-12,12,{gap:2.3,look:[-.7,-.8],mood:1.6});done();
  if(t>0){burst(1260,800,t,{n:36,r:560,c:['#fffaf0','#e08a7a','#8a3a4a'],size:26});for(let i=0;i<10;i++){const q=clamp(t/1.1),a=-PI*(.1+.8*rand(i));if(q<1){at(1260+cos(a)*620*q,800+sin(a)*560*q+760*q*q,q*9+i);poly([[-30,-9],[34,-4],[20,12],[-26,10]],i%2?'#8a3a4a':'#fffaf0');done()}}}
  // bút vung rìu to gấp ba người
  const an=t<-.12?lerp(lerp(-PI+.12,-.9,smooth((s.t-.7)/1.0)),-1.75,vung):lerp(-1.75,-.13,bo*bo),keo0=smooth((s.t+.1)/1.35),bx=lerp(120,365,keo0),by=610;but(bx,by,1.35,{buoc:keo0<1?s.t*2:0,khan:'#35d6c0',look:[.8,t>0?.7:-.4],mood:t>0?1.4:-.9,smile:t>0?-.4:.6,open:t>-.3&&t<0?.6:0,rh:[104,10],lh:[-30,40],lid:0,rot:t<0?-.12*vung:.12});
  at(bx+130,by+20,an,1,-1);box(-60,-15,760,34,'#7a3f1a',14);box(-60,-15,760,12,'#b5642a',8);path('M560-20C520-150 560-270 620-330C700-260 800-220 860-90C790-60 700-40 690-14Z','#c9d3ea');path('M620-330C700-260 800-220 860-90L828-78C770-180 690-230 606-300Z','#ffffff');box(556,-34,140,72,'#97a3c9',10);dot(40,2,20,'#fff');dot(110,2,20,'#fff');done();
  done()}
});

// ==== src/70-viet.js
// CHƯƠNG 6–7. BÚT BIẾT VIẾT, CẬU BÉ, VÀ NHỮNG CUỐN SÁCH KHÁC (cảnh 41–50)
KZ.enter({'no-cut-pen':{type:'wipe',dir:'right',len:.5},'writes-now':{type:'zoom',x:960,y:500,len:.5},'the-boy':{type:'fade',len:.36,c:'#24307a'},'six-months':{type:'push',dir:'left',len:.5},'fat-drops':{type:'iris',x:960,y:600,len:.5},'first-steps':{type:'fade',len:.36,c:'#fff2c4'},'other-books':{type:'push',dir:'up',len:.55},'pig-lock':{type:'wipe',dir:'left',len:.5},'lucky-typo':{type:'fade',len:.36,c:'#ffe08a'}});
// cỏ cây ruộng đồng đơn giản
function luaCay(x,y,s,o={}){const {vang=1,to=0,seed=0}=o,b=10*sin(T*1.5+seed)*(1);at(x,y,0,s);curve(0,0,b*.4,-150,b,-280,mix('#5fae3a','#d9a02a',vang),9);for(const d of[-1,1])curve(0,-70,d*50,-130,d*84+b,-96,mix('#4a9a34','#c98f22',vang),9);const n=to?9:6;for(let i=0;i<n;i++)for(const d of[-1,1])oval(b+d*(to?21:13),-280-i*(to?26:22),to?21:12,to?13:8,to?(i%2?'#ffd43a':'#ffe88a'):mix('#8fd04a','#f0b93a',vang),d*-.7);done()}
// thân người chỉ là bóng
function bongNguoi(x,y,s,c){at(x,y,0,s);dot(0,-330,78,c);path('M-40-270H40V-230C130-226 176-190 184-110L214 150C214 184 172 184 166 152L140-60L134 170L120 560H26L6 230L-6 230L-26 560H-120L-134 170L-140-60L-166 152C-172 184-214 184-214 150L-184-110C-176-190-130-226-40-230Z',c);done()}
KZ.film({
'no-cut-pen'(s){const f=s.at('It finds the line'),p=s.at('a tiny partner'),d=s.at('into another');
  const A=()=>{camera(960,540,1.05+.03*s.t);bg('#1f7a5a','#17604a');box(160,60,1600,620,'#8a4a20',20);box(190,90,1540,560,'#1d4a3e',10);
    // bảng đen: kéo bị gạch chéo, tay cầm thước
    at(760,370);const v=smooth((s.t-.1)/.5);for(const q of[-1,1]){line(0,0,q*110,-190,'#e8f5ea',20);line(0,0,-q*70,110,'#e8f5ea',20);ring(-q*92,150,44,'#e8f5ea',16)}dot(0,0,14,'#1d4a3e');const x=smooth((s.t-.7)/.3);if(x>0)line(-190,-190,-190+380*x,-190+380*x,'#ff6a5a',26);done();soi(u=>[1080+u*560,380+30*sin(u*7)],{n:60,r:44,vong:3.5,ph:.4,w:12,c1:'#e8f5ea',c2:'#c4e6d2',mau:0});box(-60,820,2100,400,'#7a3f1a');box(-60,820,2100,22,'#d98a4c');
    const gi=smooth((s.t-.45)/.4);tayBan(lerp(560,420,gi),lerp(1200,760,gi),1.05,.55,{gang:1,dang:'chi',tay:'#ffffff'});
    // học trò bút: ngòi bị cắm nút bần
    const nb=outBack((s.t-1.2)/.3);box(1010,770,420,60,'#c97a3a',10);but(1220,600,1.35,{nap:0,keo:0,khan:'#35d6c0',san:0,look:nb>.5?[-.1,-.9]:[-.8,-.5],mood:1,smile:nb>.5?-.3:.1});if(nb>0){at(1220,600-1.35*250-(1-nb)*300,0,1.35);path('M-32-26H32L40 34H-40Z','#d9a060');path('M6-26H32L40 34H14Z','#b07a40');for(let i=0;i<5;i++)dot(-20+i*10,-6+8*sin(i*4),4,'#8a5a2a');done()}done()};
  const B=()=>{const z=smooth((s.t-p+.3)/1.0),mo=outBack((s.t-f-.15)/.5),q=smooth((s.t-d+.55)/.3),lat=clamp((s.t-d-.02)/.4),A0=168;camera(lerp(960,1010,z),lerp(560,500,z),lerp(1.0,1.42,z));bg('#2a7ae0','#5fb8f5','#c9f0ff');for(let i=0;i<6;i++)soi(u=>[-100+u*2150,60+i*200+36*sin(u*7+i*2+s.t*.3)],{n:70,r:26,vong:9,w:8,mau:0,a:.28,ph:i});
    const sq='GTCCAGTCGCA',mof=i=>mo*exp(-pow((i-4.5)/2.2,2))*1.15;const X0=960-5*A0,L=thang(X0,560,A0,sq,{mo:mof,ho:330,boT:i=>i===4,nh:2});
    // chữ A đổi thành G
    const y=L.yt(4),ax=X0+4*A0;if(lat>0)glow(ax,y,240,'#fff2a0',.8*(1-abs(lat-.5)));oChu(ax,y,A0*(1+.25*sin(lat*PI)),lat<.5?'A':'G',{sx:abs(cos(lat*PI))+.02,kieu:lat>0&&lat<1?'vang':'on'});burst(ax,y,s.t-d-.2,{n:24,r:300,c:['#fff','#8c5cf2','#ffe27a']});
    // bút đứng chống hai mạch như cái cột
    if(mo>0)but(ax+A0*.62,572,.96*mo,{khan:'#35d6c0',san:0,mood:.5,look:[-.6,-.6],smile:.2,lh:[-90,-118],rh:[96,-118],lid:.1,bep:.12*sin(s.t*8)});
    // cộng sự tí hon cầm ống nhỏ giọt
    const v=outBack((s.t-p+.1)/.45);if(v>0){loMuc(ax-A0*1.3,570+(1-v)*700,.78*v,{look:[.7,-.7],smile:.7,long:0,rh:[150,-96]});at(ax-A0*.62,452+(1-v)*600,.5);box(-13,-88,26,96,'#d8f7ff',8);box(-13,-50,26,58,'#ffd43a',6);dot(0,-104,24,DO);path('M-9 8H9L3 38H-3Z','#d8f7ff');done();if(q>0&&lat<=0){dot(lerp(ax-A0*.7,ax-40,q),lerp(480,y+50,q)-90*sin(q*PI),18,'#ffd43a')}}
    done()};
  doi((s.t-f+.4)/.5,A,B,'ngang')},

'writes-now'(s){const m=s.at('It carries'),b=s.at('The first attempt'),r=s.at('The results are');
  const giay=()=>{bg('#fff0cf');for(let i=0;i<8;i++)box(-900,120+i*190,3800,6,'#d9c49a')};
  // pha 1: cận ngòi vàng viết chữ đầu tiên
  const A=()=>{const w=clamp((s.t-1.0)/1.4),pts=[[760,740],[960,300],[1160,740]],px=w<.4?lerp(pts[0][0],pts[1][0],w/.4):w<.8?lerp(pts[1][0],pts[2][0],(w-.4)/.4):lerp(860,1070,(w-.8)/.2),py=w<.4?lerp(740,300,w/.4):w<.8?lerp(300,740,(w-.4)/.4):590;camera(lerp(960,1010,w),540,1.02+.04*s.t,-.02);giay();for(let i=0;i<5;i++)to(150+i*430,1010,300,.1*(i-2),{seed:i,a:.35});
    glow(960,540,520*w,'#ffd257',.6);g.beginPath();g.moveTo(...pts[0]);if(w>0){w<.4?g.lineTo(px,py):g.lineTo(...pts[1]);if(w>=.4)w<.8?g.lineTo(px,py):g.lineTo(...pts[2])}if(w>0){pen('#c98a12',74);pen('#ffc53d',58);if(w>.8){line(846,592,lerp(860,1074,(w-.8)/.2),592,'#ffc53d',52)}}
    const xong=s.t>2.45,cap=smooth((s.t-.25)/.35),nx=w>0?px:760,ny=w>0?py:740;at(xong?1430:nx,xong?620-40*abs(sin(s.t*7)):ny,xong?0:PI*.86);but(0,xong?0:250*1.2,1.25,{nap:xong?0:1-cap,ngoiVang:1,khan:'#35d6c0',san:0,look:xong?[-.8,-.1]:[0,-.8],smile:1,open:xong?.6:.2,mood:xong?.8:0,lh:xong?[-110,-100]:undefined,rh:xong?[110,-100]:undefined});done();if(xong)for(let i=0;i<4;i++){const q=frac(s.t*1.1+i*.25);g.save();fade(1-q);oval(1430+(i%2?1:-1)*(50+90*q),590+120*q*q-40*q,9,14,'#7ad0f5');g.restore()}done()};
  // pha 2: khăn dài thêm khúc mẫu, chép thẳng xuống trang
  const B=()=>{const n=clamp((s.t-m-.7)/.36,0,6),sq='TACGGA',X=i=>520+i*176;camera(960,560,1.04);giay();rays(960,560,{c:'#ffd257',a:.16});
    const f=u=>[lerp(1560,180,u),330+60*sin(u*7+s.t*2)];g.beginPath();for(let i=0;i<=30;i++){const p=f(i/30);i?g.lineTo(...p):g.moveTo(...p)}pen(dark('#35d6c0',.25),190);g.beginPath();for(let i=0;i<=30;i++){const p=f(i/30);i?g.lineTo(p[0],p[1]-6):g.moveTo(p[0],p[1]-6)}pen('#35d6c0',178);for(let i=0;i<6;i++){const p=f((1560-X(i))/1380);oChu(p[0],p[1]-6,132,sq[i],{kieu:i<n?'vang':'on',rot:.1*cos(i+s.t*2)})}
    for(let i=0;i<6;i++){const u=clamp(n-i);box(X(i)-74,620,148,148,'#e8d3a0',20);if(u>0)oChu(X(i),694-60*(1-outCubic(u)),150,sq[i],{a:u*2,rot:(1-u)*.3});if(u>0&&u<1)glow(X(i),694,190,'#ffd257',.9)}
    const k=min(5,n),bx=lerp(X(floor(k)),X(min(5,floor(k)+1)),smooth(frac(k)))+(n>=6?250:20);at(bx,n>=6?700:770,n>=6?0:PI*.9);but(0,n>=6?0:250*1.05,1.05,{nap:0,ngoiVang:1,khan:'#35d6c0',san:0,look:n>=6?[-.8,0]:[0,-.8],smile:1,duoiKhan:0});done();done()};
  // pha 3: bóng người, dòng bút vàng chảy về gan
  const C=()=>{const t=s.t-b,k=1+.25*smooth(t/3);camera(960,lerp(560,500,smooth(t/2)),k);bg('#0d1440','#2a1f7a','#7a3a9a');stars({n:70,a:.6});rays(960,500,{c:'#ffd257',a:.10});at(960,560,0,1.0);bongNguoi(0,20,1.12,'#4a3aa8');bongNguoi(-8,12,1.08,'#5f4cc8');done();const ga=smooth((t-.7)/.7),nh=1+.05*sin(s.t*5);glow(930,470,300*ga,'#ffd257',.9);at(930,470,0,1.05*nh);path('M-120-30C-100-76 60-84 128-40C130 0 40 20 0 50C-50 84-130 50-120-30Z',mix('#7a3a5a','#c9553a',ga));path('M-100-34C-60-64 20-66 60-54','#ffb38a',9);eyes(-22,-10,12,{gap:2.6,look:[.3,-.3]});done();
    const du=u=>u<.5?[lerp(1330,1130,u*2),lerp(760,330,smooth(u*2))]:[lerp(1130,960,u*2-1),lerp(330,470,smooth(u*2-1))];for(let i=0;i<16;i++){const u=t*.42-i*.055;if(u<0||u>1)continue;const p=du(u);dot(p[0],p[1],27,'#ffe9a866');ring(p[0],p[1],27,'#ffe9a8',4);at(p[0],p[1]+3,.3*sin(s.t*4+i));butCon(0,0,.095,i,{khan:0});done()}
    // túi truyền ở cánh tay
    curve(1330,760,1500,700,1560,330,'#d8f7ff',9);path('M1500 90H1620L1610 300Q1560 340 1510 300Z','#d8f7ff');path('M1506 170H1614L1610 300Q1560 340 1510 300Z','#ffd257');line(1560,20,1560,90,'#8fa0ee',10);done()};
  // pha 4: ngồi chờ bên phong bì chưa mở
  const D=()=>{const t=s.t-r;camera(960,560,1.12-.02*t);bg('#ff9a6b','#ffc48a','#ffe9c4');box(-60,860,2100,400,'#a8506a');box(-60,860,2100,18,'#ffd0b0');for(let i=0;i<6;i++)box(120+i*330,140,200,300,'#ffffff30',14);dongHo(960,250,130,(8+t*2.6)%12);box(330,720,900,44,'#7a3a5a',14);box(380,764,40,110,'#5a2a4a');box(1140,764,40,110,'#5a2a4a');but(600,560,1.25,{khan:'#35d6c0',san:0,look:[.9,.1],smile:.2,mood:.5,lh:[-70,96],rh:[70,96],chan:1,ngoiVang:1,nap:1});at(1000,630,.03*sin(s.t*9)*(frac(t*.6)<.25));box(-160,-100,320,200,'#fffaf0',12);poly([[-160,-100],[0,20],[160,-100]],'#e6d6b8');line(-160,-100,0,20,'#c9b48a',5);line(160,-100,0,20,'#c9b48a',5);dot(0,16,36,DO);text(0,16,'?',44,{c:'#fff',w:900,qa:false});done();leafy(1780,1120,1.1,-.3,{a:'#7a2a5a',b:'#c2476e'});done()};
  if(s.t<b-.5)doi((s.t-m+.35)/.5,A,B,'ngang');else if(s.t<r-.5)doi((s.t-b+.45)/.5,B,C,'tron',960,560);else doi((s.t-r+.35)/.5,C,D,'doc')},

'the-boy'(s){const a=s.at('not even from milk'),b=s.at('Ammonia'),c=s.at('One gene');
  const A=()=>{const k=smooth(s.t/2.6),k2=inOut((s.t-a+.35)/.9);camera(lerp(lerp(960,900,k),1430,k2),lerp(lerp(520,580,k),690,k2),lerp(lerp(1.0,1.3,k),1.75,k2));bg('#101a50','#24307a','#3a2f7a');box(120,90,430,360,'#0a0f38',16);clip(()=>g.rect(136,106,398,328),()=>{box(136,106,398,328,'#1b1f66');dot(440,180,34,'#ffe9b8');for(let i=0;i<16;i++)dot(140+390*rand(i),110+300*rand(i+7),2.5,'#fff')});box(-60,850,2100,400,'#0f1648');box(-60,850,2100,14,'#3b4c9c');box(1450,150,360,250,'#0a0f38',18);box(1466,166,328,218,'#123a5e',10);g.beginPath();for(let i=0;i<=70;i++){const u=i/70,w=frac(u*2-s.t*1.3),h=w<.12?sin(w/.12*TAU)*58:0;i?g.lineTo(1480+u*300,280-h):g.moveTo(1480,280-h)}pen('#ffd257',7);box(1610,400,30,460,'#8fa0d8');glow(960,520,700,'#ffd98a',.35);longKinh(960,560,1.12,{khoi:s.on('not even from milk',1,.0)*.5});
    // bình sữa trên bàn, lùi ra xa
    const x=lerp(1450,1560,smooth((s.t-a-.2)/.8));at(x,760,0,1.0);path('M-46-60H46C62-30 62 90 46 100H-46C-62 90-62-30-46-60Z','#ffffffcc');box(-44,-10,88,104,'#fff6e4',12);box(-50,-86,100,30,'#7ad0f5',8);path('M-26-86C-24-120-14-126 0-136C14-126 24-120 26-86Z','#ffc7a8');if(s.t>a){line(-80,-130,80,110,DO,18);line(80,-130,-80,110,DO,18)}done();done()};
  const B=()=>{const t=s.t-b;camera(960,540,1.06);const R=machMau(960,460,{dx:s.t*130,dap:0});const q=smooth((t+.1)/1.8);for(let i=0;i<26;i++){const x=((i*177+s.t*150)%2500)-280,y=540+(rand(i*3)-.5)*620*q;g.save();fade(.6*q);blob(x,y,70+80*q*rand(i+2),['#8a3fe0','#b35cf0','#6a2fc0'][i%3],{seed:i,amp:.14});g.restore()}for(let i=0;i<9;i++){const x=((i*290+s.t*170)%2400)-240,y=540+((i%3)-1)*190+14*sin(s.t*3+i);hongCau(x,y,1.05,{seed:i,look:[.4,.2],cuoi:lerp(.7,-.8,q),rot:.12*sin(s.t*9+i)*q});if(q>.5)for(let j=0;j<2;j++){const u=frac(s.t*.9+i*.3+j*.5);g.save();fade((1-u)*.8);dot(x+80+60*u,y+20-20*u,12+18*u,'#d9a8ff');g.restore()}}vignette(.3+.3*q,'#2a0a4a');done()};
  const C=()=>{const t=s.t-c,z=smooth(t/2.2);camera(960,540,lerp(.82,1.12,z));bg('#070b26','#141a52');for(let i=0;i<7;i++)soi(u=>[-300+u*2600,20+i*190+40*sin(u*6+i)],{n:80,r:34,vong:10,w:9,mau:0,a:.22,ph:s.t*.3+i});const S='GCATGACTAC',sai=[3,7];poly([[960,-200],[340,1300],[1580,1300]],'#ffd98a1c');thang(960-4.5*190,540,190,S,{kt:i=>sai.includes(i)&&t>.15+(i>5?.45:0)?'sai':t>0?'mo':'on',kd:i=>'mo',nh:4,ln:i=>sai.includes(i)&&t>0?5*sin(s.t*32):0});for(const i of sai)glow(960+(i-4.5)*190,440,220,'#ff3b4e',.55*smooth((t-.15)/.3)*(.7+.3*sin(s.t*7)));
    at(1560,890,-.06,.62);longKinh(0,0,1,{khoi:.4});done();done();vignette(.5,'#03061c')};
  if(s.t<c-.5)doi((s.t-b+.35)/.5,A,B,'tron',960,560);else doi((s.t-c+.35)/.5,B,C,'ngang')},

'six-months'(s){const a=s.at('So a team'),b=s.at('about six months'),c=s.at('A pen made');
  const A=()=>{camera(960,540,1.04);bg('#3b7cf5','#7ab8ff','#d5ecff');for(let i=0;i<5;i++){box(60+i*400,0,60,520,'#2a5fd0');box(60+i*400,0,20,520,'#5a92ff')}box(-60,240,2100,40,'#1f4fb0');
    // nhà máy: máy dập nhả hàng loạt bút giống nhau, bỏ qua chiếc nôi nhỏ
    const nh=pow(abs(sin(s.t*4.2)),3);box(480,60,460,340,'#22306f',24);box(500,80,420,110,'#3b4c9c',16);for(let i=0;i<4;i++)dot(560+i*100,135,20,i===floor(max(0,s.t*4))%4?VANG:'#101846');box(640,400,140,90+100*nh,'#8fa0d8');box(590,480+100*nh,240,46,VANG,10);box(-60,770,2100,60,'#22306f');for(let i=0;i<16;i++)ring(((i*140+s.t*220)%2240)-120,800,24,'#8fa0d8',8);for(let i=0;i<10;i++){const x=((i*250+s.t*220)%2500)-260;butCon(x,664,.42,1,{khan:0})}box(-60,830,2100,400,'#1f3a8c');
    noi(1560,950,1.0,{lac:1});box(1280,560,20,0,'#fff');folk(2,1230,1010,1.05,{pose:'walk',dir:-1,look:[.8,.1],smile:-.2,c:{top:'#22306f'}});done()};
  // pha 2: nhìn từ trên xuống, nhiều đôi tay lắp cây bút tí hon
  const B=()=>{const t=s.t-a,z=smooth((s.t-c+.2)/.8);camera(960,540,lerp(1.0,1.25,smooth(t/3)));bg('#12325a','#0d2347');dot(960,560,620,'#c98a4a');dot(960,552,600,'#e8b06a');dot(960,552,470,'#f0c488');glow(960,540,460,'#fff2c0',.9);for(let i=0;i<7;i++){at(960+cos(i*.9+.4)*470,552+sin(i*.9+.4)*420,i*1.3,.8);if(i%2)box(-60,-40,120,80,['#fffaf0','#cfe8ff'][i%3?1:0],8);else{dot(0,0,34,['#7ad0f5','#ffb02e'][i%3?1:0]);dot(0,0,20,'#ffffff88')}done()}
    // sáu tờ lịch: mặt trăng tròn dần đủ sáu lần
    const lap=clamp((t-.1)/(c-a-.3)),n=6;for(let i=0;i<8;i++){const an=i/8*TAU+.2,R=470-60*abs(sin(s.t*5+i*1.7)),x=960+cos(an)*R,y=552+sin(an)*R*.94;tayBan(x,y,.62,an-PI/2,{dir:i%2?1:-1,gang:1,dang:i%3?'cam':'chi',tay:['#ffffff','#7ad0f5','#ffb3c8','#8fe3cf'][i%4]})}
    const P=[lap>.05,lap>.3,lap>.55,lap>.8];at(960,540+6*sin(s.t*5),PI*.0,1.15);if(P[3])but(0,0,1,{khan:'#7ad0f5',ngoiVang:1,nap:1,san:0,smile:1,look:[.2,-.6]});else{g.save();fade(.9);box(-64,-104,128,240,P[0]?DO:'#ffffff55',30);if(P[1])path('M-64 88C-30 100 30 100 64 88V110C30 122-30 122-64 110Z',VANG);if(P[2])path('M2 -112L-34-120C-40-172-18-216 0-254C18-216 40-172 34-120Z','#ffd257');g.restore()}done();
    for(let i=0;i<n;i++){const u=clamp((t-.05)/(c-a-.4)*n-i);const bay=smooth(clamp(u*1.4-.4)),x=330+bay*(-500-60*i),y=210-bay*260;if(bay>=1)continue;at(x-i*3,y-i*4+0,-.05-bay*1.6);if(i<n){box(-130,-120,260,260,'#fffaf0',12);box(-130,-120,260,54,DO,12);dot(0,46,60,'#22306f');dot(lerp(-0,-70,i/6),46,56,'#ffe9b8');dot(0,46,60,'#22306f00')}done()}done()};
  const C=()=>{const t=s.t-c;camera(960,560,1.0+.05*t);bg('#ffb35a','#ff8a6a','#c2476e');rays(960,560,{c:'#fff2b0',a:.2});box(-60,860,2100,400,'#7a2a4a');box(-60,860,2100,18,'#ffc48a');
    // hộp nhung mở ra, một cây bút duy nhất
    at(760,800);box(-330,-60,660,120,'#3a1450',24);path(`M-330-60L-300 ${-60-330*smooth(t/.4+.3)}H300L330-60Z`,'#5a2070');path(`M-296-70L-272 ${-70-290*smooth(t/.4+.3)}H272L296-70Z`,'#8c3fa8');oval(0,-60,300,46,'#c98af0');done();glow(760,600,380,'#fff2b0',.8);but(760,570-14*abs(sin(s.t*4)),.98,{khan:'#7ad0f5',ngoiVang:1,san:0,look:[.9,.1],smile:1,rh:[108,-60+14*sin(s.t*7)]});noi(1390,760,1.25,{lac:1,ch:'#7ad0f5',mu:'#7ad0f5'});done()};
  if(s.t<c-.5)doi((s.t-a+.35)/.5,A,B,'ngang');else doi((s.t-c+.35)/.45,B,C,'doc')},

'fat-drops'(s){const b=s.at('and let his blood'),l=s.at('to the liver'),p=inOut((s.t-l+1.0)/1.5);
  const giot=(x,y,r,i,o={})=>{blob(x,y+6,r*1.04,'#c98a2a66',{seed:i,amp:.03});blob(x,y,r,'#ffe39acc',{seed:i,amp:.035});for(let j=0;j<18;j++){const a=j/18*TAU+s.t*.2;dot(x+cos(a)*r*.94,y+sin(a)*r*.94,r*.085,'#ffb02e');line(x+cos(a)*r*.88,y+sin(a)*r*.88,x+cos(a)*r*.72,y+sin(a)*r*.72,'#e8a02a',r*.03)}at(x,y+r*.06,.06*sin(s.t*3+i),r/330);but(0,0,1,{khan:'#7ad0f5',ngoiVang:1,san:0,chan:0,t:s.t+i,look:o.look||[.8,.1],smile:1,lh:[-80,86],rh:o.rh||[96,-20],open:o.open||0});done();g.save();fade(.6);oval(x-r*.42,y-r*.5,r*.22,r*.1,'#ffffff',-.7);g.restore()};
  camera(960+900*p,540,1.05);g.save();g.translate(900*p,0);machMau(760,460,{dx:s.t*260});g.restore();
  // lá gan: bến cảng lớn ở cuối dòng
  at(2300,560);glow(0,0,900,'#ffb35a',.5);path('M-520-120C-480-420 240-470 560-240C640-160 620 0 440 60C260 120 140 180 40 300C-160 460-560 300-520-120Z','#6a1f2a');path('M-500-130C-460-410 230-456 540-240C610-160 590-10 430 40C250 100 130 160 30 270C-150 420-540 270-500-130Z','#b5452f');path('M150-370C330-350 470-300 540-240C610-160 590-10 430 40C250 100 130 160 30 270C180 60 260-140 150-370Z','#8f3226');path('M-380-250C-260-350-60-370 60-350','#ffb38a',22);eyes(-130,-120,48,{gap:2.7,look:[-.8,0]});mouth(-130,-20,90,{smile:1,open:.3*p});for(let i=0;i<3;i++){const y=-200+i*190;oval(-486+(i===1?-14:0),y,30,62,'#ffcf5a');oval(-486+(i===1?-14:0),y,18,46,'#5a1020')}done();
  for(let i=0;i<10;i++){const x=((i*310+s.t*230)%3300)-250;hongCau(x,300+(i%4)*165+16*sin(s.t*2+i),.72,{seed:i,look:[.5,0],mat:i%2})}
  const mo=smooth(s.t/.7),t=s.t;for(const [i,x0,y0,r]of[[3,-420,300,150],[2,-120,790,170],[4,-820,560,140],[1,330,560,300]]){const x=x0+t*(150+i*14)+1080*p*(i===1?1:.85),y=y0+22*sin(t*1.6+i*2);giot(x,y,r*(i===1?lerp(1.05,.62,p):.8)*mo,i,{open:i===1&&p>.6?.5:0,rh:i===1?[100,-60+14*sin(t*6)]:[96,20]})}
  speedLines({n:14,c:'#ffd0c0',a:.22,sp:-.5});done()},

'first-steps'(s){const b=s.at('But in early'),w=s.at('he was walking'),z=smooth((s.t-b+.2)/1.0),di=max(0,s.t-w+.9),x=lerp(820,1290,clamp(di/2.6));camera(lerp(430+60*s.t,x+20,z),lerp(650,770,z),lerp(1.62,1.5,z));
  // sàn nhà nắng, máy đặt sát đất
  bg('#ffe9b8','#ffd58a','#ffb86b');box(1120,-80,560,560,'#ffffff',10);box(1150,-60,500,520,'#aee6ff');sun(1500,110,64);box(1388,-60,22,520,'#ffffff');box(1150,220,500,20,'#ffffff');hills(440,'#8fd49a',{seed:6,amp:14,base:460});box(-900,470,3800,40,'#ffffff');box(-900,510,3800,900,vgrad(510,1080,'#f0a860','#c9713a'));for(let i=0;i<9;i++)line(960+(i-4)*150,510,960+(i-4)*640,1200,'#a85a2a55',5);poly([[1180,512],[1640,512],[1500,1090],[640,1090]],'#fff2c455');
  // bên trái: kệ thuốc và chén đong vẫn còn đó
  box(60,600,420,30,'#a8603a',8);box(90,630,26,300,'#8a4a2a');box(430,630,26,300,'#8a4a2a');box(120,430,110,170,'#7ad0f5',16);box(134,400,82,34,'#ffffff',8);box(120,490,110,60,'#ffffff');box(270,470,90,130,'#ffb02e',14);box(282,444,66,30,'#ffffff',8);path('M390 540H450L442 600H398Z','#ffffffcc');box(400,570,40,26,'#f2557c');
  // đồ chơi: khối chữ A C G T, gấu
  oChu(1660,800,150,'A',{rot:-.1});oChu(1800,806,140,'C',{rot:.12});oChu(1722,664,140,'G',{rot:.05});
  // bóng bút đỏ ngồi ở góc vỗ tay
  const v=abs(sin(s.t*8))*(s.t>w-.2?1:.1);but(560,770,.92,{khan:'#7ad0f5',look:[.9,-.1],smile:1,open:s.t>w?.5:0,lh:[lerp(-70,-14,v),-6],rh:[lerp(80,18,v),-6],mood:s.t<w?.6:0});
  // hai chiếc giày đỏ bé xíu và ống quần, chỉ thấy tới đầu gối
  const p=di*1.35,ch=d=>{const u=frac(p+(d>0?.5:0)),on=di>0&&di<2.7,nh=on?max(0,sin(u*TAU))*64:0,dx=on?-cos(u*TAU)*58:d*30;return[x+dx,900-nh,on?-.25*max(0,sin(u*TAU)):0]};for(const d of[1,-1]){const [fx,fy,r]=ch(d),k=[x+d*14,470];softShadow(fx,908,90,12,.35);const c=d>0?'#2a5fd0':'#3b7cf5';curve(k[0],300,k[0]+30,fy-250,fx-22,fy-96,c,92);box(fx-70,fy-112,96,34,lite(c,.35),12);giay(fx-6,fy,.78,{c:DO,rot:r,de:'#ffffff'})}
  for(let i=0;i<4;i++)if(di>.3+i*.6)puff(lerp(720,1290,clamp((.3+i*.6)/2.6))-20,900,di-.3-i*.6,{n:6,r:60,c:'#fff2c4',dur:.6,rise:20});
  // hai bàn tay lớn đưa ra đón
  const t2=smooth((s.t-w+.2)/.8);tayBan(lerp(2250,1760,t2),640,1.0,-1.3,{dir:-1,tay:'#17b59c',dai:900});motes(24,{c:'#fff6dc',r:7,a:.7});done()},

'other-books'(s){const b=s.at('Everything alive'),e=s.at('the same four letters'),z=inOut((s.t-b+.45)/1.3);
  const M=[['#2f9a52',0],['#8a5a3a',1],['#ffb02e',2],['#e2445f',3],['#3b8ff5',4],['#a57cff',5]];
  camera(960,lerp(470,560,z),lerp(1.0,.98,z));if(z<1){bg('#3a1f5c');keSach(-120,-60,'nguoi',2160,1200,{hang:4,bang:['#e8a272','#c98a5f','#a8623f','#ffc7a8'],go:'#4a2a1a'});}
  // kệ gỗ mở như cánh cửa, phía sau là cánh đồng
  if(z>0){g.save();g.beginPath();g.rect(960-1300*z,-300,2600*z,1800);g.clip();bg('#58c8f0','#a8ecf0','#fff2b0');sun(1560,190,80);clouds(6,{y0:60,y1:260,s:.8});hills(640,'#8fd46a',{seed:2,amp:40});hills(730,'#5fbf5a',{seed:5,amp:34});box(-900,790,3800,900,'#3fa34e');grass(820,'#2f8f46',{n:70,h:60});
    M.forEach(([c,k],i)=>{const x=180+i*312,v=outBack((s.t-b+.1-.09*i)/.5),y=k===2||k===4?(k===2?560:0)+(k===4?930:0):930+(i%2)*30,h=k===2?20*sin(s.t*4):0;if(v<=0)return;at(x,y+h,k===2?.1*sin(s.t*3):0,v*(k===0?1.55:1.2));
      if(k===0){for(const[a,r,q]of[[-70,-230,66],[70,-236,60],[0,-300,84],[-20,-210,60]]){dot(a+5,r+6,q,'#1f7a3e');dot(a,r,q,'#3fbf6a')}}if(k===1){for(const d of[-1,1]){path(`M${d*46} -190C${d*110} -200 ${d*120} -250 ${d*100} -280C${d*80} -240 ${d*50} -230 ${d*30} -210Z`,'#fff2d0');oval(d*96,-160,36,18,'#6a3f24',d*.4)}}if(k===2){for(const d of[-1,1]){at(d*50,-150,d*(.5+.3*sin(s.t*36)));oval(d*60,-20,72,32,'#e8f8ffcc');done()}}if(k===3){path('M-150-170C-140-330 140-330 150-170Q0-130-150-170Z','#e2445f');for(const[a,r,q]of[[-70,-220,20],[10,-262,24],[80,-206,16]])dot(a,r,q,'#fff')}if(k===4){path('M60-90L170-150L150-80L170-20Z','#2a6fd0');path('M-60-100L-120-60L-60-40Z','#2a6fd0')}if(k===5){for(const d of[-1,1])path(`M${d*20} -190L${d*58} -262L${d*66} -180Z`,'#a57cff');curve(60,-40,150,-60,130,-150+16*sin(s.t*5),'#a57cff',22)}
      sach(0,0,1,{c,look:[.2,-.2],smile:.9,seed:i,chan:k===2||k===4?0:1});if(k===1)oval(4,-58,40,26,'#ffc7a8'),dot(-8,-58,5,'#6a3f24'),dot(16,-58,5,'#6a3f24');if(k===2)for(let j=0;j<3;j++)box(-60,-70+j*22,112,9,'#5a2a1a');done();
      // dải bốn chữ chạy ra từ mỗi cuốn
      for(let j=0;j<4;j++){const q=outBack((s.t-e+.35-.05*i-.07*j)/.35);if(q>0)oChu(x-78+j*52,(k===2?620:985)+6*sin(s.t*3+j+i),50*q,'ACGT'[j])}});g.restore();
    if(z<1)for(const d of[-1,1])box(960+d*1300*z-(d<0?40:0),-300,40,1800,'#8a5a2a')}
  else{// một cuốn người đang vẫy tay bên khoảng trống trên kệ
    }
  if(z<.5){const q=1-smooth(z/.4);for(let i=0;i<13;i++){const x=90+(i*337)%1780,y=150+(i%4)*262,p=smooth((s.t-.7-.13*i)/.2);if(x>590&&x<1330&&y>220&&y<840||p<=0)continue;g.save();fade(q);dot(x,y,0,'#fff');eyes(x,y,23,{gap:2.5,look:[clamp((960-x)/300,-1,1),clamp((560-y)/300,-1,1)],shut:max(1-p,blink(T,i)),seed:i});g.restore()}g.save();fade(q);box(620,250,680,560,'#2a1608',14);sach(960,790,2.3,{c:'#e8a272',look:[.8*sin(s.t*2.2),-.1],smile:.5,chan:0});folk(1,0,0,.001);g.restore()}
  done()},

'tomato'(s){const g1=s.at('with four to five'),b=s.at('Whether it calms');
  // pha 1: sạp chợ, quả cà chua thiền giữa các quả lo lắng
  const A=()=>{camera(960,560,1.0+.05*s.t);bg('#ffd98a','#ffb86b');for(let i=0;i<10;i++)path(`M${i*220-60} -40H${i*220+50}V150Q${i*220-5} 210 ${i*220-60} 150Z`,i%2?'#fff':DO);for(let i=0;i<4;i++){const x=300+i*440;line(x,150,x,240,'#7a3a1a',6);path(`M${x-44} 240H${x+44}L${x+58} 340Q${x} 380 ${x-58} 340Z`,'#fff6dc');glow(x,310,150,'#fff2b0',.5)}box(-60,640,2100,60,'#c9803a');box(-60,700,2100,600,'#8a4a20');for(let i=0;i<8;i++)box(i*260,720,240,300,i%2?'#7a3f1a':'#965226',6);
    for(let r=0;r<2;r++)for(let i=0;i<9;i++){const x=80+i*220+(r?110:0),y=r?560:430;if(!r&&i===4)continue;caChua(x+(6*sin(s.t*24+i)),y,.86,{lo:1,seed:i,look:[clamp((960-x)/500,-1,1),-.4],san:0})}const v=outBack((s.t+.1)/.6);glow(960,380,330,'#fff6c4',.9);caChua(960,400-24*v-10*sin(s.t*1.8),1.55*v,{thien:1});for(let i=0;i<3;i++)ring(960,370,210+i*56+20*sin(s.t*2),alpha('#ffffff',.5-.13*i),8);
    tayBan(lerp(2100,1500,smooth((s.t-1.4)/.9)),760,1.15,-.9,{dir:-1,da:'#ffd0a1',tay:'#3b7cf5'});done()};
  // pha 2: bổ đôi hai quả, đếm hạt GABA
  const B=()=>{const t=s.t-g1;camera(960+190*smooth((t-1.2)/2.5),540,1.03+.22*smooth((t-1.2)/2.5));box(-60,-60,1020,1300,'#ff8a6a');box(960,-60,1100,1300,'#17a58a');for(const [x,n,m]of[[480,1,0],[1440,5,1]]){const k=(m?1.2:.95)*outBack((t+.25)/.45);at(x,500,0,k);blob(0,0,300,'#a81f24',{seed:m,amp:.03,sy:.9});blob(0,-6,284,'#f0483a',{seed:m,amp:.03,sy:.9});for(let i=0;i<5;i++){const a=i/5*TAU-PI/2;at(cos(a)*150,sin(a)*134,a);oval(0,0,96,62,'#ffb08a');oval(0,0,80,48,'#ff7a5a');for(let j=0;j<4;j++)oval(-34+j*22,14*sin(j*2),8,5,'#ffe9a8');done()}dot(0,0,62,'#ffc7a8');
      for(let i=0;i<n*4;i++){const q=outBack((t-.3-.07*i)/.3),a=i*2.39996,r=30+44*sqrt(i);if(q>0){at(cos(a)*r,sin(a)*r*.9,sin(s.t+i)*.2,q);dot(2,3,31,'#0b5a4a');dot(0,0,30,'#7dffd0');curve(-13,-3,-7,4,-1,-3,'#0b5a4a',4);curve(3,-3,9,4,15,-3,'#0b5a4a',4);curve(-6,10,1,16,8,10,'#0b5a4a',4);done()}}done()}
    box(948,-60,24,1300,'#fff6dc');const p=s.t<b-.4?s.on('with four to five',.4,-.6):0;if(p>0){tag(1440,868,'GABA ×4–5',{p,size:84,b:MUC,pad:40})}done()};
  // pha 3: thử nghiệm chưa ngã ngũ: người ăn, đồng hồ báo thức vẫn reo
  const C=()=>{const t=s.t-b,he=s.on('not settled',.4,.1);camera(960,560,1.04);bg('#5a3fc0','#8a6af0','#ffc4d4');for(let i=0;i<5;i++)box(120+i*380,-40,190,520,'#ffffff14',10);box(-60,820,2100,400,'#3a2480');box(-60,820,2100,18,'#c9b3ff');folk(4,620,890,1.9,{look:[.7,.2],smile:-.1,mood:1,open:.35*abs(sin(s.t*7))*(t<1.6),rh:[96,-86],lh:[-60,-20],hold:()=>caChua(0,-20,.3,{san:0})});
    at(1240,700,.12*sin(s.t*50));for(const d of[-1,1]){dot(d*92,-120,48,'#c98a2a');dot(d*92,-124,44,VANG);line(d*70,110,d*100,150,'#7a3a1a',20)}dongHo(0,0,130,7.02);done();for(let i=0;i<3;i++){g.save();fade(1-frac(s.t*2+i/3));ring(1240,700,170+140*frac(s.t*2+i/3),'#fff2b0',9);g.restore()}
    for(const [x,q,y]of[[260,1,280],[980,.8,210],[1640,1.1,300]]){at(x,y+14*sin(s.t*2+x),.1*sin(s.t+x),q*outBack((t-.2)/.4));text(0,0,'?',190,{c:'#ffffff',w:900,qa:false});done()}caChua(1640,690,1.5,{thien:1,he,look:[-.8,0]});done()};
  if(s.t<b-.5)doi((s.t-g1+.35)/.5,A,B,'doc');else doi((s.t-b+.35)/.5,B,C,'ngang')},

'pig-lock'(s){const k0=s.at('one tiny keyhole'),v0=s.at('A nasty pig virus'),d=s.at('cannot find');
  const vk=(x,y,sc,o={})=>{vr(x,y,sc,{c:'#8fd43a',look:o.look||[-.5,.3],rot:o.rot||0});at(x+(o.d||-1)*92*sc,y+10*sc,(o.kr||0)+(o.rot||0),sc);line(0,0,0,70,VANG2,14);ring(0,-24,24,VANG,13);line(0,58,24,58,VANG2,12);line(0,34,18,34,VANG2,12);done()};
  const A=()=>{const z=smooth((s.t-k0+1.1)/1.1),g0=smooth((s.t-k0-.35)/.45);{const o=smooth(s.t/2.1);camera(lerp(lerp(905,960,o),900,z),lerp(lerp(700,560,o),640,z),lerp(lerp(2.3,.98,o),1.75,z))}bg('#7ad0f5','#c9f0ff','#fff2c4');clouds(5,{y0:60,y1:240});hills(620,'#8fd46a',{seed:3});box(1330,330,420,420,'#c23a3a',6);poly([[1290,340],[1540,170],[1790,340]],'#7a1f2a');box(1460,500,160,250,'#fff2d0');line(1460,500,1620,750,'#c23a3a',12);line(1620,500,1460,750,'#c23a3a',12);box(-900,740,3800,900,'#5fae3a');grass(790,'#3f8f34',{n:60,h:50});for(let i=0;i<9;i++){box(i*240-60,690,24,150,'#fff6e4',4)}box(-900,720,3800,20,'#fff6e4');box(-900,780,3800,20,'#fff6e4');
    heo(260+s.t*8,770,.62,{buoc:s.t*1.2});heo(1640-s.t*8,790,.6,{dir:-1,buoc:s.t*1.2});{const p=outBack((s.t-s.at('approved')+.15)/.35);if(p>0&&z<1){at(520,330,-.05,p);box(-10,60,24,420,'#7a4a24',6);box(-150,-110,310,210,'#5a3418',16);box(-140,-118,290,200,'#fffaf0',14);dot(4,-18,74,'#17a05f');tick(0,-16,.85,'#fff',20);done()}}heo(960,700,1.35,{khoa:1-g0,look:[lerp(.3,-.6,z),.2],smile:g0>.5?1:.5});
    // bút nhấc cái lỗ khóa ra như gỡ miếng dán
    if(s.t>k0-1.2)but(lerp(-200,640,smooth((s.t-k0+1.2)/.7)),650,.72,{khan:'#35d6c0',look:[.8,.3],rh:[104,20-90*g0],san:0});if(g0>0){at(lerp(906,715,g0),lerp(727,570,g0),g0*2,1.35*lerp(1,.6,g0));dot(0,0,44,'#c98a2a');dot(0,0,34,VANG);dot(0,-8,13,'#4a1a2a');path('M-8-2H8L14 24H-14Z','#4a1a2a');done();if(g0<1)burst(906,727,s.t-k0-.35,{n:14,r:120,c:['#fff','#ffc53d'],size:10})}done()};
  // pha 2: con heo thành hành tinh, virus đi vòng quanh tìm cửa
  const B=()=>{const t=s.t-v0,lan=smooth((s.t-d+.5)/.4),a=-PI/2+t*.62+.0,R=520,cx=960,cy=900;camera(960,lerp(560,600,lan),1.03);bg('#5a2f9a','#c2508a','#ffb08a');stars({n:50,a:.5});rays(960,900,{c:'#fff',a:.1});dot(cx+8,cy+14,R,'#c95a80');dot(cx,cy,R,'#ffa9c0');g.save();fade(.5);oval(cx-160,cy-300,210,90,'#ffd0dc',-.3);g.restore();for(const x of[-1,1]){path(`M${cx+x*150} ${cy-480}C${cx+x*150} ${cy-660} ${cx+x*340} ${cy-650} ${cx+x*330} ${cy-390}Z`,'#e8799a')}eyes(cx,cy-230,56,{gap:4.2,look:[cos(a),-.7],bc:'#8a3a5a'});oval(cx,cy-90,130,96,'#ff86a6');oval(cx-44,cy-90,20,34,'#8a3a5a');oval(cx+44,cy-90,20,34,'#8a3a5a');mouth(cx,cy+40,120,{smile:1,c:'#8a3a5a'});
    // ba con virus gõ cửa khắp nơi
    for(let i=0;i<3;i++){const b=a+[-.0,-1.05,.95][i]+(i?.12*sin(s.t*2+i):0),go=abs(sin(s.t*7+i*1.3)),rr=R+112+(i===0?0:10)+(1-go)*22;const x=cx+cos(b)*rr,y=cy+sin(b)*rr;vk(x,y,i?.95:1.25,{rot:b+PI/2,kr:PI*.5*0+.5*go,look:[.3,.9],d:i%2?1:-1});if(go<.25){const kx=cx+cos(b)*(R+4),ky=cy+sin(b)*(R+4);ring(kx,ky,30+60*(.25-go)*4,'#fff',6)}}
    for(let i=0;i<3;i++){const p=outBack((s.t-d-.0-.18*i)/.35);if(p>0){at([420,960,1500][i],[250,150,270][i],.12*sin(s.t*3+i),p);text(0,0,'?',150,{c:'#fff2b0',w:900,qa:false});done()}}done()};
  doi((s.t-v0+.35)/.5,A,B,'tron',900,700)},

'lucky-typo'(s){const b=s.at('sometimes for generations'),n=s.at('Now they can'),N=(s.t<n-.2),q=clamp((s.t-.0)/(n-.3))*3,k=min(2,floor(q)),u=frac(min(q,2.999));
  const nen=(i,ng)=>{const tr=[['#ffb35a','#ffe0a0'],['#ff8a5a','#ffd08a'],['#58c8f0','#fff2c4']][i];bg(tr[0],tr[1]);sun(lerp(200,1700,ng),lerp(430,190,sin(ng*PI)),76);hills(600,'#d9a84a',{seed:3,amp:40});hills(690,'#c98f2f',{seed:6,amp:26});box(-900,770,3800,900,'#8a4a24');for(let r=0;r<5;r++)box(-900,800+r*62,3800,12,'#6f381a')};
  if(N){const A=i=>()=>{const ng=k===i?u:1;camera(960,600,1.06+.06*ng);nen(i,ng);for(let j=0;j<15;j++)luaCay(60+j*135,820+(j%2)*26,.95,{seed:j,vang:smooth(ng*1.6)});folk([0,2,4][i],lerp(420,760,smooth(ng*1.4)),940,[1.85,1.95,1.55][i],{pose:ng<.7?'walk':'stand',sp:.9,look:[.6,.4],smile:ng<.7?.2:-.4,mood:.6,lean:[.16,0,0][i],c:i===0?{hair:'#e8e4f0',top:'#7a5a3a'}:i===1?{hair:'#3a2146',top:'#c23a3a'}:{},rh:[84,-60],hold:()=>{line(-6,-60,8,150,'#7a3f1a',12)},hat:()=>{oval(2,-214,96,16,'#e8b84a');path('M-46-216C-40-270 44-270 50-216Z','#f0c860')}});for(let j=0;j<9;j++)luaCay(-30+j*250,1120,1.35,{seed:j+30,vang:smooth(ng*1.6)});done()};
    const chg=u<.22&&k>0?u/.22:1;doi(chg,A(max(0,k-1)),A(k),'ngang')}
  const B=()=>{const t=s.t-n;camera(lerp(960,1060,smooth(t/1.5)),lerp(560,470,smooth(t/1.5)),lerp(1.0,1.3,smooth(t/1.6)));nen(2,.5);for(let j=0;j<17;j++)if(j!==8)luaCay(-20+j*135,840+(j%2)*26,.92,{seed:j});const v=outBack((t-.1)/.6);glow(1070,440,380*v,'#fff2a0',.9);luaCay(1070,860,1.55*v,{to:1,seed:8});for(let i=0;i<5;i++)spark(1070+190*cos(i*1.3+s.t),360+150*sin(i*1.3+s.t),26,'#fff',s.t);but(700,690,1.12,{khan:'#35d6c0',look:[.9,-.6],smile:1,open:.4,rh:[116,-96]});folk(4,1480,960,1.6,{dir:-1,look:[.6,-.7],smile:1,open:.5,lh:[-60,-150],rh:[70,-140],hat:()=>{oval(2,-214,96,16,'#e8b84a');path('M-46-216C-40-270 44-270 50-216Z','#f0c860')}});for(let j=0;j<9;j++)luaCay(-30+j*250,1140,1.2,{seed:j+30});done()};
  if(!N)doi((s.t-n+.2)/.4,()=>{nen(2,1);for(let j=0;j<15;j++)luaCay(60+j*135,820+(j%2)*26,.95,{seed:j})},B,'tron',1070,600)}
});

// ==== src/80-loi.js
// CHƯƠNG 8–9. KHI SAI, VÀ LẰN RANH (cảnh 51–62)
KZ.enter({'look-alikes':{type:'iris',x:1070,y:440,len:.5},'lost-pages':{type:'zoom',x:960,y:560,len:.5},'fifteen-years':{type:'wipe',dir:'left',len:.5},'a-quiet-page':{type:'fade',len:.5,c:'#11183a'},'one-person':{type:'push',dir:'up',len:.55},'embryo':{type:'zoom',x:960,y:880,len:.5},'twenty-eighteen':{type:'flash',len:.3},'untested':{type:'wipe',dir:'right',len:.5},'never-asked':{type:'fade',len:.36,c:'#1b1430'},'red-line':{type:'push',dir:'left',len:.5}});
// dải ô chữ ngắn dùng làm "câu"
const dai=(x,y,sz,sq,o={})=>{const n=sq.length;box(x-n*sz/2-14,y-sz*.6,n*sz+28,sz*1.2,o.vien||'#ff7da0',sz*.3);for(let i=0;i<n;i++)oChu(x+(i-(n-1)/2)*sz,y,sz*.96,sq[i],{kieu:o.kt?o.kt(i):'on',a:o.a??1})};
// bục có chùm micro, không vẽ người
function bucNoi(x,y,s,c){at(x,y,0,s);path('M-230 0L-180-420H180L230 0Z',c);box(-210,-460,420,56,lite(c,.12),10);for(let i=0;i<7;i++){const a=-1+i*.33;line(a*60,-450,a*130,-560-24*(i%3),lite(c,.2),11);oval(a*134,-580-24*(i%3),20,28,lite(c,.35),a*.4)}done()}
KZ.film({
'look-alikes'(s){const c=s.at('contain many'),e=s.at('almost the same'),z=s.t*.55;camera(960,540,1.03,.02*sin(s.t*.8));bg('#1a0f52');
  // hành lang gương: các khung lồng nhau chạy về phía máy, mỗi khung là cùng một câu
  const S=['GATTACAG','GATCACAG','GATTACGG','GACTACAG'];for(let i=13;i>=0;i--){const d=i-frac(z)+.15,n=i+floor(z);if(d<.12)continue;const k=1/d,w=1500*k*.62,h=860*k*.62;if(w>5200)continue;const cx=960+90*sin(n*.7)*(1-min(1,k)),cy=520;const sh=clamp(1-d/13),b=mix('#1a0f52',['#4bd0e0','#8c5cf2','#ff7da0','#ffb02e'][duoi(n,4)],sh*.95);
    for(const x of[-1,1])for(const [y0,m]of[[-.62,0],[-.02,1],[.58,2]]){const X=cx+x*w*.82,Y=cy+y0*h,sz=min(200,118*k*.62*1.4);if(sz<7)continue;at(X,Y,0,x*.82*1,1);g.scale(x,1);const q=S[duoi(n+m,4)];dai(0,0,sz,q);done()}
    g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,40*k);pen(dark(b,.3),30*k*.62+3);g.beginPath();g.roundRect(cx-w/2,cy-h/2-3*k,w,h,40*k);pen(b,17*k*.62+2)}
  glow(960,520,260,'#fff',.35);
  // bút đứng giữa, quay đầu liên tục; bóng nó lặp lại hun hút phía sau
  const lo=smooth((s.t-c+.3)/.6);for(let i=3;i>0;i--){g.save();fade(.5-.12*i);but(960+(i%2?1:-1)*(150+40*i)*lo,640-i*50,1.3/(1+i*.55),{khan:'#35d6c0',san:0,look:[(i%2?-1:1)*sin(s.t*4),0],smile:-.2,mood:.8});g.restore()}
  but(960,700,1.5,{khan:'#35d6c0',san:0,buoc:s.t<c?s.t*1.8:0,dir:sin(s.t*3.1)>0||s.t<c?1:-1,look:[.9*sin(s.t*5),-.2],mood:lerp(0,1.5,lo),smile:lerp(.4,-.6,lo),lh:[-100,20],rh:s.t>e-.2?[60,-90]:[104,40]});if(s.t>e-.2)for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade(sin(q*PI));oval(870+i*90,520+90*q,9,15,'#a6ecff');g.restore()}done();vignette(.4,'#0d0633')},

'wrong-cut'(s){const l=s.at('In early lab tests'),c=s.at('cut lines'),f=s.at('five of the twenty');
  // pha 1: câu giả đeo kính, dán ria đánh lừa bút
  const A=()=>{camera(960,540,1.04);bg('#17a58a','#7fe0b8','#fff2c4');for(let i=0;i<8;i++){g.save();fade(.18);oval(i*280,200+500*rand(i),160,60,'#fff',.4);g.restore()}box(-60,880,2100,300,'#0f6b5a');at(1260,540+10*sin(s.t*6),.03*sin(s.t*3));dai(0,0,150,'GACTACA');for(const d of[-1,1]){ring(d*105,-24,82,'#1b1430',18);eye(d*105,-24,44,{look:[-.9+.3*sin(s.t*7),.1]})}line(-24,-30,24,-30,'#1b1430',16);path('M0 40C-60 0-150 30-190 80C-120 90-40 110 0 70C40 110 120 90 190 80C150 30 60 0 0 40Z','#5a2a1a');for(const d of[-1,1])limb(d*250,110,d*270,310,130,120,d,'#1b1430',18);done();const v=outCubic((s.t+.2)/.7);but(lerp(-200,430,v),690,1.45,{khan:'#35d6c0',look:[.8,-.5],mood:.8,smile:.3,rh:[60,-40+8*sin(s.t*5)],lean:.1});done()};
  // pha 2: hai mươi ô, cắt xong đèn mới bật
  const B=()=>{const t=s.t-c,cat=t>.18,sang=s.t-f+.25,[qx,qy]=shake(16*exp(-max(0,t-.18)*5)*(cat?1:0));camera(960-qx,lerp(540,490,cat?0:1)-qy+(cat?0:0),cat?lerp(1.24,1.0,smooth((t-.18)/.5))+.012*t:lerp(1.02,1.24,smooth((s.t-l)/(c-l+.1))));bg('#123a5e','#1b5f8c','#35a0b8');for(let i=0;i<9;i++)box(-60,i*140,2100,3,'#ffffff12');for(let i=0;i<6;i++){at(120+i*360,980,0,1);path('M-50-150H50V-80L110 90H-110L-50-80Z','#ffffff22');path(`M-84 20H84L110 90H-110Z`,['#ff7da0','#7dffb0','#ffd43a'][i%3]);done()}
    const D='GATTACAGCATTGACCTGAC',sai=[2,6,11,14,18],sz=90;const ho=cat?70*outBack((t-.18)/.3):0;for(let i=0;i<20;i++){const x=960+(i-9.5)*sz+(i<10?-ho:ho),r=cat?(i<10?-.05:.05):0,isS=sai.includes(i),on=isS&&sang>sai.indexOf(i)*.11,y=(cat?(i<10?1:-1)*(9.5-i)*2.2:0);oChu(x,420+y,sz*.96,D[i],{rot:r});oChu(x,540+y-(on?18*bump(sang-sai.indexOf(i)*.11,0,.08,.1,.3):0),sz*.96,isS?DOI[DOI[D[i]]]:DOI[D[i]],{rot:r,kieu:on?'sai':'on'});if(on){at(x,640+y,0,outBack((sang-sai.indexOf(i)*.11)/.2));line(-16,-16,16,16,'#ff5a5a',11);line(16,-16,-16,16,'#ff5a5a',11);done();glow(x,540,90,'#ff3b4e',.6)}}
    if(cat){burst(960,480,t-.18,{n:30,r:420,size:20});}
    const bd=s.t>f+.35;const by=cat?lerp(250,760,smooth((t-.45)/.5)):lerp(-200,250,outCubic((s.t-l+.1)/.6));at(960,by,cat?PI*(1-smooth((t-.45)/.45)):PI);but(0,0,1.12,{nap:0,keo:cat?.05:.5+.1*sin(s.t*12),khan:'#35d6c0',san:0,look:bd?[.1,-.9]:cat?[.5,-.2]:[0,-.8],smile:bd?-.7:1,open:!bd&&cat?.5:0,mood:bd?1.7:0,lh:bd?[-60,-30]:undefined,rh:bd?[64,-30]:undefined});done();if(bd){const q=clamp((s.t-f-.35)/.6);at(lerp(1080,1260,q),lerp(720,960,q*q)-120*sin(q*PI),q*7);path('M-70 36C-70-42-46-98 0-98C46-98 70-42 70 36Z',DO2);box(-74,26,148,20,VANG,9);done()}done()};
  doi((s.t-l+.35)/.5,A,B,'ngang')},

'lost-pages'(s){const l=s.at('In lab grown'),m=s.at('some cuts lost'),x=s.at('or shuffled');
  // pha 1: nhìn từ trên xuống đĩa nuôi tế bào
  const A=()=>{const z=smooth((s.t-l+.1)/1.6);camera(960,540,1+1.7*pow(z,2));bg('#e8f2ff','#c4d8f5');for(let i=0;i<14;i++)box(i*160-60,-60,3,1300,'#ffffff');dot(972,560,470,'#7a94c844');dot(960,540,470,'#ffffff');dot(960,540,440,'#ffd0dc');for(let i=0;i<54;i++){const a=i*2.39996,r=54*sqrt(i),X=960+cos(a)*r,Y=540+sin(a)*r;blob(X,Y,42,'#f2769a',{seed:i,n:8,amp:.08});blob(X-4,Y-5,32,'#ff9ab8',{seed:i,n:8,amp:.08});dot(X,Y,13,'#7a2b8f');if(i%4===0&&i)eyes(X,Y-4,6,{gap:2.6,seed:i})}ring(960,540,455,'#a9c4ee',22);curve(620,300,760,130,960,112,'#ffffff',20);const v=outCubic(s.t/.7);at(lerp(2300,1560,v),lerp(1200,820,v),-.75);box(-60,-700,120,700,'#dfe8ff',30);path('M-60 0H60L20 170H-20Z','#c9d6f2');box(-8,160,16,120,'#c9d6f2');done();tayBan(lerp(2450,1760,v),lerp(1300,1010,v),1.2,-.8,{dir:-1,gang:1,dang:'cam',tay:'#ffffff'});done()};
  // pha 2: cuốn nhiễm sắc thể nổ tung, trang bay; đội vá xếp lại lộn xộn
  const B=()=>{const t=s.t-m,no=clamp((t-.05)/.12),r=smooth((s.t-x+.15)/.9),[qx,qy]=shake(22*exp(-max(0,t)*3)*(t>0));camera(960-qx,540-qy,1.02);trongNhan('do',{dx:s.t*20,lo:0});glow(960,540,700,'#ffb35a',.4);
    if(t<.12)sach(960,870,3.4,{c:'#ffb02e',mood:1,smile:-.5,look:[.6*sin(s.t*9),-.4],chan:0,rot:.02*sin(s.t*40)});else{burst(960,540,t-.05,{n:50,r:900,size:34});shock(960,540,t-.05,{r:1100,w:60});
      for(let i=0;i<46;i++){const a=rand(i)*TAU,R=(260+820*rand(i+5))*outCubic((t-.05)/1.1),X=960+cos(a)*R*1.2,Y=500+sin(a)*R*.8+90*pow(max(0,t-.6),2);to(X,Y,96+70*rand(i+3),a+t*(2-4*rand(i)),{seed:i,h:1.3})}
      // các khúc bìa đảo thứ tự
      const C=['#ffb02e','#ff7da0','#4a8cff','#35c98a','#a57cff'],T2=[3,0,4,1,2];for(let i=0;i<5;i++){const x0=960+(i-2)*330,y0=330+90*sin(i*2),x1=960+(T2[i]-2)*210,y1=600,q=smooth(r*1.5-.1*i),X=lerp(x0+20*sin(s.t*3+i),x1,q),Y=lerp(y0+30*sin(s.t*2+i),y1,q)-120*sin(q*PI);at(X,Y,lerp(.5*(i-2)+t*.4*(i%2?1:-1),i%2?PI:0,q)+(i%2?0:.04));box(-98,-150,204,310,'#2e0720',18);box(-104,-156,204,310,C[i],18);box(-104,-156,34,310,dark(C[i],.22),14);for(let j=0;j<4;j++)box(-46,-116+j*62,[116,84,128,70][(i+j)%4],18,'#ffffffaa',8);done()}
      if(r>0)for(const[X,i,d]of[[270,0,1],[1650,1,-1]])tho(lerp(d>0?-200:2120,X,outBack(r)),760,1.45,{i,dir:d,look:[.8,-.4],mood:.4,smile:s.d-s.t<1?.9:-.1,rh:[104,-60+30*sin(s.t*12+i)],lh:[-100,20]});
      if(r>.7)for(let i=0;i<4;i++){const q=outBack((r-.7)*5-.3*i);if(q>0){at(960+(i-1.5)*210,600,.1*(i%2?1:-1),q);box(-30,-130,60,260,alpha(KEO[i],.92),8);box(-30,-130,60,40,lite(KEO[i],.4),8);done()}}}done()};
  doi((s.t-m+.4)/.45,A,B,'tron',960,540)},

'fifteen-years'(s){const p=s.at('Patients from'),n=s.at('fifteen years');
  const A=()=>{const cam=s.t*120;camera(960,540,1.05);bg('#0f6b8c','#1fa0a8','#bff0c4');for(let i=0;i<5;i++)oval(((i*500-cam*.3)%2500+2500)%2500-250,220+80*(i%2),240,60,'#ffffff30');const f=u=>[-100+u*2150,700+40*sin(u*5+1)];soi(f,{n:140,r:86,vong:7,w:21,ph:-s.t*1.2});for(let i=0;i<4;i++){const x=250+i*480+20*sin(s.t*2+i),y=700+40*sin((x+100)/2150*5+1)-86;but(x,y-196+0,.93,{san:0,khan:['#35d6c0',VANG,'#ff9ad0','#9ad0ff'][i],buoc:s.t*1.3+i*.3,look:[.5,.9],smile:.1,rh:[116,64],lid:.15});kinhLup(x+138,y-30+10*sin(s.t*3+i),62,.5,()=>{dot(0,0,62,'#d8f7ff');at(0,0);const k=floor(max(0,s.t*2+i*3));oChu(0,0,92,chu4(k));done()})}
    for(let i=0;i<4;i++){const q=frac(s.t*1.0+i*.27),x=250+i*480;g.save();fade(sin(q*PI));at(x+140,440-60*q,0,.6);dot(0,0,54,'#17a05f');tick(0,2,.6,'#fff',15);done();g.restore()}done()};
  // vòng gỗ mười lăm năm, bút đi trên vòng ngoài
  const B=()=>{const t=s.t-p,g0=clamp((t+.1)/max(.8,n-p+.5))*15,z=smooth(t/2.6),R=90+g0*30;camera(960,lerp(560,540,z),lerp(1.5,1.0,z));bg('#ffd98a','#ffb86b','#e8815a');rays(960,560,{c:'#fff',a:.12});dot(970,576,R+34,'#6a3418');blob(960,560,R+30,'#8a4a24',{n:16,amp:.02});for(let i=ceil2(g0);i>=0;i--){const r=90+min(g0,i)*30;if(r<=0)continue;blob(960,560,r,i%2?'#f0c080':'#e0a05a',{n:14,amp:.03,seed:3,t:0});}dot(960,560,60,'#c9803a');chuT(960,560,.36,{chan:0,tay:0,look:[.4*sin(s.t),-.4]});
    const a=-PI/2+t*.5,X=960+cos(a)*(R+30),Y=560+sin(a)*(R+30);at(X,Y,a+PI/2);but(0,-196*.62,.62,{khan:'#35d6c0',san:0,buoc:s.t*2,look:[.5,.7],rh:[116,60]});kinhLup(92,-30,38,.5);done();if(g0>14.6)tag(1590,240,'15',{p:clamp((s.t-n)/.35+.01),size:170,b:DO,pad:46});done()};
  doi((s.t-p+.35)/.5,A,B,'tron',960,560)},

'a-quiet-page'(s){const d=s.at('died'),h=s.at('His doctors'),v=s.at('the huge dose'),p=s.at('Then they published');
  // pha 1: căn phòng tối, một ngọn đèn, chiếc ghế trống, con hạc giấy bay đi
  const A=()=>{const di=inOut((s.t-d-.2)/2.8);camera(lerp(690,1160,di),lerp(560,520,di),lerp(1.75+.05*s.t,1.25,di));bg('#0f1638','#1b2552','#28305e');box(1240,120,420,480,'#0a0f2a',10);box(1256,136,388,448,vgrad(136,584,'#22306f','#4a4a8c'));for(let i=0;i<16;i++)dot(1262+376*rand(i),150+260*rand(i+3),2.4,'#dfe6ff');box(1442,136,12,448,'#0a0f2a');box(1256,350,388,10,'#0a0f2a');box(-900,860,3800,500,'#141b40');box(-900,860,3800,8,'#2c386f');
    box(240,640,760,32,'#3a3f70',8);box(280,672,30,230,'#2a2f5a');box(930,672,30,230,'#2a2f5a');denBan(400,640,.86,.85);poly([[640,636],[860,636],[900,646],[610,646]],'#fff6e4');
    // ghế trống
    path('M1080 470H1100V900H1080Z','#3a3f70');box(1080,690,190,24,'#4a5088',6);box(1250,700,20,200,'#3a3f70');box(1080,470,24,240,'#4a5088',8);box(1104,500,14,170,'#4a5088');curve(1086,560,1130,600,1090,690,'#5fb8b0',30);
    const hx=lerp(750,1470,di),hy=lerp(566,300,di)-60*sin(di*PI);g.save();fade(1-smooth((di-.8)/.2)*.75);hac(hx,hy,lerp(.72,.42,di),{vo:di>0?1:0,bong:di<=0?1:0,rot:-.12*sin(di*PI)});g.restore();glow(hx,hy,160,'#fff2c4',.25);motes(14,{c:'#ffe9b8',r:4,a:.35});done();vignette(.55,'#060a20')};
  // pha 2: bàn hồ sơ nhìn từ trên: hình người bằng nét, đám hạt vỏ virus quá dày
  const B=()=>{const t=s.t-h,q=smooth((s.t-v+.4)/1.6);camera(960,540,1.02+.03*t);bg('#1f2a5a');for(let i=0;i<8;i++)box(-60,i*150,2100,3,'#ffffff0c');glow(960,520,900,'#ffe9b8',.35);at(960,560,-.015);box(-700,-430,1420,900,'#0a0f2a66',14);box(-710,-440,700,900,'#fffaf0',10);box(0,-440,710,900,'#f6ecd6',10);
    at(-355,20,0,.62);bongNguoi(0,0,1,'#cfd6ee');done();g.save();fade(.4*q);glow(-355,-40,260,'#ff8a6a',1);g.restore();for(let i=0;i<120;i++){const u=clamp(q*1.5-i/240);if(u<=0)continue;const a=i*2.4,r=14*sqrt(i);const X=lerp(520,-355+cos(a)*r*.86,smooth(u)),Y=lerp(-520,-30+sin(a)*r*1.4,smooth(u));at(X+3*sin(s.t*2+i),Y,a,.115);poly([[0,-86],[70,-44],[70,40],[0,82],[-70,40],[-70,-44]],i%5?'#e0885a':'#c9603a');done()}
    for(let i=0;i<9;i++){const w=clamp(t*1.5-i*.3);box(60,-360+i*72,(i%4===3?300:560)*w,18,'#b9b3c9',9)}done();
    tayBan(300,1010,1.05,.45,{gang:0,da:'#c98a5f',tay:'#ffffff'});tayBan(1640,1000,1.05,-.45,{dir:-1,da:'#c98a5f',tay:'#ffffff'});done();vignette(.35,'#060a20')};
  // pha 3: trang hồ sơ ghim lên tường sáng, những ô cửa khác lần lượt sáng theo
  const C=()=>{const t=s.t-p,sg=smooth((t-.3)/1.8);camera(960,lerp(520,540,sg),lerp(1.35,1.0,smooth(t/2.6)));bg(mix('#1b2552','#3a5fa8',sg),mix('#28305e','#ffb88a',sg));for(let r=0;r<5;r++)for(let i=0;i<9;i++){const x=70+i*204,y=40+r*212,d2=hypot(x-880,y-460)/900,o=smooth((t-.4-d2*1.5)/.4);if(abs(x+70-960)<270&&abs(y+80-520)<330)continue;box(x,y,140,160,'#0d1438',10);box(x+10,y+10,120,140,mix('#1b2552','#ffd98a',o),6);if(o>.2){g.save();fade(o);dot(x+70,y+86,24,'#7a3f2a');path(`M${x+30} ${y+150}Q${x+70} ${y+90} ${x+110} ${y+150}Z`,'#7a3f2a');box(x+44,y+116,52,34,'#fff',3);g.restore()}}
    glow(960,520,480,'#fff2c4',.55+.3*sg);at(960,520,.02*sin(s.t*1.2));box(-196,-266,408,550,'#0a0f2a55',10);box(-204,-274,408,550,'#fffaf0',10);box(-160,-220,320,28,MUC,8);for(let i=0;i<8;i++)box(-160,-160+i*44,i%3===2?190:320,14,'#b9b3c9',7);hac(60,200,.5,{bong:0});dot(0,-262,22,DO);dot(-6,-268,7,'#ff9a8a');done();done()};
  if(s.t<p-.6)doi((s.t-h+.45)/.7,A,B,'tron',750,600);else doi((s.t-p+.5)/.6,B,C,'doc')},

'no-hiding'(s){const b=s.at('The trust'),h=s.at('a hidden one');
  const A=()=>{const q=smooth((s.t-.7)/1.0);camera(960,560,1.03+.05*s.p);toaSoan({sang:1});denBan(300,890,1.1,1);const tx=lerp(1180,1020,q);at(lerp(1300,900,q),930,-.05,1,.62);box(-250,-250,520,520,'#2a174466',10);box(-260,-260,520,520,KEM,10);for(let r=0;r<6;r++)for(let i=0;i<7;i++)if(!(r===2&&i>1&&i<5))g.drawImage(chuIn(chu4(r*7+i),mix(CHM[chu4(r*7+i)],MUC,.4)),-236+i*70,-240+r*78,62,62);poly([[-120,-90],[-60,-40],[0,-84],[70,-30],[110,-80],[96,0],[30,-14],[-40,16],[-104,-14]],'#7a3a3a');done();
    if(q>.8)glow(890,850,330,'#fff2b0',.5);but(lerp(1500,1290,q),690,1.35,{dir:-1,nap:0,khan:'#35d6c0',look:[.5,.3],smile:-.2,mood:1.2,lh:[-100,60],rh:[lerp(104,130,q),70]});at(1640,900,1.35);path('M-70 36C-70-42-46-98 0-98C46-98 70-42 70 36Z',DO2);box(-74,26,148,20,VANG,9);done();
    for(let i=0;i<5;i++){const v=outBack((s.t-1.2-.12*i)/.4);sach(120+i*430,lerp(1420,1150,v),1.25,{c:['#4a8cff','#ff7da0','#35c98a','#ffb02e','#a57cff'][i],look:[clamp((900-120-i*430)/500,-1,1),-.7],smile:.4,chan:0,seed:i})}done()};
  // pha 2: chỗ phồng dưới thảm; sách quay lưng bỏ đi
  const B=()=>{const t=s.t-b,di=smooth((s.t-h+.1)/1.5);camera(lerp(960,1040,di),560,lerp(1.0,1.12,di));bg('#2a1a4a','#4a2a6a','#7a3a6a');for(let i=0;i<4;i++){box(120+i*480,60,260,380,'#1d1238',12);box(140+i*480,80,220,340,'#3a2460',8)}box(-900,690,3800,900,'#5a2f4a');poly([[260,760],[1660,760],[1960,1130],[-40,1130]],'#c2476e');poly([[330,785],[1590,785],[1810,1100],[110,1100]],'#e8697f');for(let i=0;i<9;i++)line(330+i*158,785,110+i*212,1100,'#c2476e',7);
    path(`M700 960C760 ${800-10*sin(s.t*7)} 1160 ${800-10*sin(s.t*7)} 1230 960Z`,'#ff8f9f');path('M1000 850C1100 850 1180 890 1230 960H1100Z','#d8566f');poly([[1180,930],[1330,900],[1380,960],[1240,985]],KEM);for(let i=0;i<3;i++)g.drawImage(chuIn('GTC'[i],'#7a3a3a'),1220+i*46,912,42,42);glow(980,900,260,'#ff3b4e',.4+.25*sin(s.t*5));
    for(let i=0;i<6;i++){const d=i<3?-1:1,x0=[250,440,610,1370,1540,1720][i],x=x0+d*di*(620+60*i);sach(x,730+(i%2)*30-(di>0&&di<1?14*abs(sin(s.t*9+i)):0),1.5,{c:['#4a8cff','#ff7da0','#35c98a','#ffb02e','#a57cff','#ff9a5c'][i],dir:di>.02?d:-d,look:di>.02?[.6,.2]:[.8,.8],smile:di>.02?-.8:-.1,buoc:di>.02&&di<1?s.t*2.2:0,seed:i})}
    done();vignette(.3+.3*di,'#0d0526')};
  doi((s.t-b+.35)/.5,A,B,'ngang')},

'one-person'(s){const c=s.at('If you change'),k=s.at('her children'),z=inOut((s.t-c+.3)/.9),z2=inOut((s.t-k+.4)/.9);
  camera(960,lerp(lerp(420,470,z),830,z2),lerp(lerp(.92,1.25,z),1.08,z2));bg('#3aa06a','#7fd08a','#f5f0a8');box(-900,-900,3800,1500,vgrad(-900,600,'#2a8a6a','#7fd08a'));for(let i=0;i<14;i++){g.save();fade(.18);dot(rand(i)*2400-240,rand(i+4)*1900-400,120+110*rand(i+8),'#e8ffb0');g.restore()}
  // cây gia đình: thân cành nối ba đời
  const N='#6a3f24';curve(640,190,960,330,960,470,N,42);curve(1280,190,960,330,960,470,N,42);line(960,470,960,860,N,46);curve(960,840,620,860,500,1040,N,34);curve(960,840,1300,860,1420,1040,N,34);line(960,840,960,1040,N,34);for(let i=0;i<26;i++){const a=rand(i)*TAU,q=i%2?[620,150]:[1300,150];at(q[0]+cos(a)*260,q[1]+sin(a)*120+40,a+.1*sin(s.t+i));path('M0 0Q-26-40 0-84Q26-40 0 0Z',['#2f8f4a','#4fb85a','#8fd46a'][i%3]);done()}
  const so=(x,y,q,c,o={})=>{glow(x,y-110*q,220*q,'#fff6c4',.4);sach(x,y,q,{c,chan:0,...o});at(x+4*q,y-46*q,0,q*.30);oChu(0,0,200,'T',{kieu:o.lanh?'vang':'sai'});if(o.lanh){ring(0,0,130,'#fff2a0',16)}done()};
  so(640,300,1.25,'#ff9a5c',{seed:1,look:[.4,.5]});so(1280,300,1.25,'#4a8cff',{seed:2,look:[-.4,.5]});
  const sua1=s.t>c+.9;so(960,700,1.9,'#ff7da0',{seed:3,lanh:sua1,smile:sua1?1:.2,look:[0,.3]});if(sua1){for(let i=0;i<5;i++)spark(960+230*cos(i*1.26+s.t),540+190*sin(i*1.26+s.t),24,'#fff',s.t);burst(960,610,s.t-c-.9,{n:22,r:300,c:['#ffd257','#fff']})}
  const bv=smooth((s.t-c+.2)/.5);if(bv>0&&z2<1)but(lerp(1700,1240,bv),560,.92,{dir:-1,nap:0,khan:'#35d6c0',san:0,look:[.8,.2],smile:.6,keo:sua1?0:.4+.3*sin(s.t*14),rh:[112,0]});
  // con cô: vẫn bản chữ cũ
  for(let i=0;i<3;i++){const v=outBack((s.t-k+.35-.13*i)/.4);if(v<=0)continue;so(500+i*460,1200,1.25*v,['#ffb02e','#a57cff','#35c98a'][i],{seed:5+i,look:[0,-.8],smile:.1,mood:1})}box(-900,1206,3800,700,'#2f7a4a');grass(1220,'#23633a',{n:50,h:60});done()},

'embryo'(s){const v=s.at('the very start'),e=s.at('the change can pass'),z=inOut((s.t-e+.35)/1.4),n=1+smooth((s.t-v)/.5)+smooth((s.t-v-.9)/.5);
  camera(960,lerp(500,600,z),lerp(1.15,.92,z));bg('#0d0a3a','#2a1470','#8a2f8c');stars({n:110,a:.8});glow(960,lerp(520,260,z),760,'#ffd0a8',.45);
  // dòng sông sách từ phôi chảy về phía máy quay
  if(z>0){for(let i=0;i<150;i++){const u=frac(i/150+s.t*.045),q=pow(u,1.9),y=lerp(330,1400,q),w=lerp(16,1250,q),x=960+(rand(i*3)-.5)*2*w+90*sin(u*7+s.t*.6)*(1-u),o=clamp(z*1.6-u*.8);if(o<=0||y>1330)continue;const sc=lerp(.05,1.15,q);at(x,y+10*sin(s.t*2+i),.5*(rand(i)-.5),sc*o);box(-66,-150,132,190,dark(['#4a8cff','#ff7da0','#35c98a','#ffb02e'][i%4],.3),12);box(-70,-156,132,190,['#4a8cff','#ff7da0','#35c98a','#ffb02e'][i%4],12);box(-70,-156,24,190,'#00000026',12);dot(6,-64,28,DO);dot(0,-70,9,'#ff9a8a');done()}}
  // phôi: hai tế bào, rồi bốn; một chấm đỏ được chép sang mọi tế bào
  const cy=lerp(520,230,z),R=lerp(300,150,z);at(960,cy,s.t*.12);dot(0,0,R*1.22,'#ffe9d033');ring(0,0,R*1.22,'#ffe9d0',R*.07);const k2=smooth((s.t-v+1.0)/.8),k4=smooth((s.t-v-.5)/.7);const P=k4>0?[[-.46,-.46*k4],[.46,-.46*k4],[-.46,.46*k4],[.46,.46*k4]]:[[-.46*k2,0],[.46*k2,0]];P.forEach(([a,b],i)=>{const r=R*lerp(lerp(.92,.62,k2),.50,k4);blob(a*R,b*R,r,'#e8906a',{seed:i,amp:.03});blob(a*R-r*.05,b*R-r*.06,r*.93,'#ffc7a0',{seed:i,amp:.03});dot(a*R,b*R,r*.40,'#c96aa8');dot(a*R-r*.05,b*R-r*.05,r*.34,'#e08ac4');const d=smooth((s.t-v+.25)/.3);if(d>0){glow(a*R,b*R,r*.5*d,'#ff3b4e',.8);dot(a*R,b*R,r*.17*d,DO)}});done();
  // ngòi bút chạm vào
  const b=smooth((s.t-.2)/.6)*(1-smooth((s.t-v-.2)/.5));if(b>0){at(lerp(1750,1190,b),lerp(-150,300,b),PI+.75);but(0,0,.95,{nap:0,khan:'#35d6c0',san:0,look:[0,-.8],mood:1,smile:-.2});done()}done()},

'twenty-eighteen'(s){const a=s.at('announced'),b=s.at('Twin girls'),c=s.at('a third child');
  const A=()=>{const fl=i=>{const q=frac(s.t*.42+rand(i)*3);return q<.07&&s.t>a-.5?1-q/.07:0};let F=0;for(let i=0;i<14;i++)F=max(F,fl(i));camera(960,560,1.0+.06*s.t);bg(mix('#1a1f4a','#8fa0e8',F*.06),mix('#3a3f8c','#dfe6ff',F*.06));poly([[700,-60],[1220,-60],[1560,1100],[360,1100]],'#ffffff18');box(-60,820,2100,400,'#12153a');
    // màn hình phía sau: hình phôi; bục trống ngược sáng
    box(520,90,880,430,'#0a0d2a',16);box(536,106,848,398,'#4a5fd0',10);for(const d of[-1,1]){dot(960+d*78,305,112,'#dfe6ff');dot(960+d*78,305,44,'#8fa0e8')}ring(960,305,206,'#dfe6ff',12);bucNoi(960,1000,.92,'#0a0d2a');
    for(let i=0;i<14;i++){const x=40+i*142,y=930+50*(i%3),f=fl(i);at(x,y);path('M-90 240C-90 90-60 60 0 60C60 60 90 90 90 240Z','#05071c');dot(0,8,54,'#05071c');box(-44,-86,88,56,'#05071c',10);dot(0,-58,20,'#22306f');if(f>0){glow(0,-70,230,'#ffffff',f*.8);spark(0,-70,120*f,'#ffffff')}done()}done()};
  const B=()=>{const t=s.t-b;camera(lerp(860,980,smooth((s.t-c+.4)/1)),560,1.04);bg('#ffcf9a','#ff9a6b');box(-60,820,2100,400,'#a84a5a');box(-60,820,2100,18,'#ffd0b0');
    // ba cái bóng nôi hắt lên tường
    glow(960,1000,1000,'#fff2c4',.55);const X=[380,960,1540];for(let i=0;i<3;i++){const v=i<2?outCubic((t+.2-.25*i)/.6):outCubic((s.t-c+.25)/.7);if(v<=0)continue;g.save();fade(v*.92);noi(X[i],lerp(620,520,v),lerp(.9,1.42,v),{bong:'#6a2448',lac:1});g.restore();noi(X[i],890,.86*v,{lac:1,c:['#ffc46b','#ffc46b','#ffb0a0'][i],mu:['#f2557c','#f2557c','#8c5cf2'][i]})}done()};
  doi((s.t-b+.35)/.5,A,B,'doc')},

'untested'(s){const v=s.at('blocks HIV'),d=s.at('His own data'),n=s.at('new changes'),k=s.at('different from cell');
  // pha 1: biến đổi tự nhiên = cánh cửa thiếu tay nắm, virus dội ra
  const A=()=>{camera(960,540,1.04);bg('#2f7fd0','#7ac4f0','#e8f6ff');for(let r=0;r<5;r++)for(let i=0;i<9;i++)box(i*240-(r%2)*120-60,r*220-20,228,206,r%2?'#ff9a7a':'#ffab8a',16);box(620,150,680,800,'#7a2a3a',30);box(650,180,620,760,'#ffd257',22);box(690,220,250,300,'#f0b03a',14);box(980,220,250,300,'#f0b03a',14);box(690,560,540,340,'#f0b03a',14);const x=1190;dot(x,560,40,'#c98a2a');box(x-40,524,80,72,'#ffd257');for(let i=0;i<2;i++)line(x-30+i*60,530,x+30-i*60,590,'#c98a2a',9);sach(330,930,1.9,{c:'#35c98a',look:[.8,-.2],smile:.9});
    for(let i=0;i<4;i++){const u=frac(s.t*.55+i*.25),va=u<.5,X=va?lerp(2150,1340,u*2):lerp(1340,2200,(u-.5)*2),Y=300+i*180-(va?0:180*sin((u-.5)*2*PI));vr(X,Y,.85,{c:'#a57cff',rot:va?-.1:u*9,look:[-.8,0]});if(!va&&u<.62)burst(1320,300+i*180,(u-.5)*1.4,{n:9,r:110,dur:.2,c:['#fff'],size:10})}done()};
  // pha 2: mẫu một đường, kết quả một nẻo; phôi khảm
  const B=()=>{const t=s.t-d,z=smooth((s.t-k+.5)/1.0);camera(lerp(960,1060,z),lerp(540,560,z),lerp(1.0,1.18,z));bg('#3a1450','#7a2a6a','#d0566a');for(let i=0;i<6;i++){g.save();fade(.12);dot(rand(i)*W,rand(i+3)*H,200,'#ffb0d0');g.restore()}
    // tấm mẫu
    const v=outBack((t+.2)/.45);at(400,360,-.04,v*(1-0));box(-290,-150,600,320,'#1d0a30',18);box(-300,-160,600,320,KEM,18);dai(0,0,128,'GT',{vien:'#17b59c'});box(-66+0,-60,0,0,'#fff');line(-250,110,250,110,'#d9bb86',8);tick(230,-100,.5,'#17a05f',20);done();
    const M=['GCT','TTA','G','CAGT','AT','TG','CCA'],cs=['#ffc46b','#ff9ab8','#9ad0ff','#8fe3cf','#c9b3ff','#ffd98a','#ffb08a'];const cx=1290,cy=540;at(cx,cy,.05*sin(s.t*.8));const q=outBack((t+.15)/.5);if(q>0){g.scale(q,q);dot(0,0,430,'#ffe9d022');ring(0,0,430,'#ffe9d0',18);for(let i=0;i<7;i++){const a=(i-1)/6*TAU,x=i?cos(a)*262:0,y=i?sin(a)*262:0,p=outBack((s.t-k+.75-.09*i)/.35),nh=1+.04*sin(s.t*4+i);at(x,y,0,nh);blob(0,5,146,dark(cs[i],.3),{seed:i,amp:.03});blob(0,0,140,p>0?cs[i]:'#ffc7a0',{seed:i,amp:.03});const sz=[70,70,96,58,84,84,70][i],w=M[i];if(s.t>n-.1+.06*i)for(let j=0;j<w.length;j++)oChu((j-(w.length-1)/2)*sz,-18,sz*.96,w[j],{kieu:i%2?'sai':'on',rot:.12*(rand(i+j)-.5)});eyes(0,54,15,{gap:3,look:[.6*sin(s.t*3+i),0],mood:1.2,seed:i});done()}}done();
    but(400,770,1.15,{khan:'#35d6c0',look:[.9,-.1],mood:1.5,smile:-.7,lh:[-62,-24],rh:[66,-24]});done()};
  doi((s.t-d+.35)/.5,A,B,'ngang')},

'never-asked'(s){const a=s.at('three years'),b=s.at('The children'),e=s.at('Nobody can ask');
  // pha 1: búa gõ, bóng song sắt đổ xuống bàn trống
  const A=()=>{const t=s.t-a,go=t<0?-.9+.0*t:lerp(-.9,.12,clamp((t+.0)/.1)),[qx,qy]=shake(16*exp(-max(0,t-.1)*6)*(t>.1));camera(960-qx,560-qy,1.08);bg('#4a2a3a','#7a4048');for(let i=0;i<9;i++)box(i*230-40,-60,190,760,'#5f3542',8);box(-60,700,2100,500,'#8a4a34');box(-60,700,2100,24,'#c97a54');for(let i=0;i<8;i++){g.save();fade(.35*smooth((t-.15)/.4));poly([[120+i*250,-60],[180+i*250,-60],[80+i*270,1100],[0+i*270,1100]],'#12061e');g.restore()}oval(1000,850,250,60,'#3a1a18');box(750,800,500,52,'#6a3424');oval(1000,800,250,60,'#a85a3a');oval(1000,796,200,44,'#c97a54');if(t>.08){shock(1000,790,t-.08,{r:460,c:'#ffe0b0',w:30});puff(1000,790,t-.08,{n:8,r:200,c:'#e8c0a0',dur:.7})}
    at(1560,800,t<-.0?lerp(.1,.75,smooth((s.t+.1)/.6)):lerp(.75,0,inCubic(clamp((t+.02)/.1))));box(-620,-24,660,46,'#7a3a20',20);box(-620,-24,660,16,'#b5603a',10);box(-690,-150,190,280,'#8a4424',30);box(-690,-150,70,280,'#b5603a',26);box(-690,-96,190,22,VANG);box(-690,56,190,22,VANG);done();done()};
  // pha 2: tờ giấy đồng ý, dòng ký trống, bút lùi lại
  const B=()=>{const t=s.t-b,l=smooth((t-.7)/1.2);camera(960,540,1.03+.04*l);bg('#c9b3ff','#e8d4ff','#fff0f5');for(let i=0;i<6;i++)box(i*380-80,-40,180,1200,'#ffffff30');at(840,560,-.04);box(-430,-480,880,1040,'#4a2a6a44',14);box(-440,-490,880,1040,'#fffdf6',14);box(-360,-410,430,36,MUC,10);for(let i=0;i<8;i++)box(-360,-330+i*54,i%4===3?380:720,16,'#cfc4dc',8);line(-360,300,360,300,MUC,8);line(-350,240,-310,280,DO,10);line(-310,240,-350,280,DO,10);for(let i=0;i<3;i++){box(-360+i*250,360,200,130,'#f1e6fa',12);at(-260+i*250,424,0,.3);noi(0,0,1,{bong:'#cdb8e4'});done()}done();but(lerp(1080,1530,l),lerp(700,720,l),1.3,{dir:-1,khan:'#35d6c0',nap:0,buoc:l>0&&l<1?s.t*1.8:0,look:[.8,.2],mood:1.4,smile:-.5,lh:[-70,20],rh:[78,20]});done()};
  // pha 3: chiếc điện thoại reo vào khoảng trời sao; những chỗ còn trống
  const C=()=>{const t=s.t-e,r=sin(s.t*46)*(frac(t*.8)<.45?1:0);camera(lerp(560,1060,smooth((t-.4)/1.4)),lerp(700,580,smooth((t-.4)/1.4)),lerp(1.7,1.14,smooth((t-.4)/1.4)));bg('#0d0a3a','#2a1a6a','#6a3a8c');stars({n:130});for(let i=0;i<5;i++){const v=smooth((t-.3-.22*i)/.6),x=1050+(i%3)*290+(i>2?140:0),y=360+floor(i/3)*330;g.save();fade(v*(.55+.25*sin(s.t*2+i)));g.setLineDash([16,16]);ring(x,y-86,60,'#ffe9d0',8);path(`M${x-110} ${y+140}C${x-110} ${y-30} ${x+110} ${y-30} ${x+110} ${y+140}`,'#ffe9d0',8);g.setLineDash([]);g.restore()}
    box(-900,860,3800,500,'#1b1250');at(440,800,.03*r);path('M-190 60L-140-90H140L190 60Z',DO2);path('M-190 60L-140-90H40L60 60Z',DO);dot(0,-10,62,'#fff6e4');for(let i=0;i<8;i++)dot(cos(i*.785)*40,-10+sin(i*.785)*40,8,MUC);path(`M-210 -104C-210 -190 210 -190 210 -104L150 -92C140 -130 -140 -130 -150 -92Z`,DO3);done();if(abs(r)>.02)for(let i=0;i<3;i++){g.save();fade(1-frac(s.t*2+i/3));ring(440,700,190+170*frac(s.t*2+i/3),'#ffd98a',8,-2.4,-.7);g.restore()}done()};
  if(s.t<e-.5)doi((s.t-b+.35)/.5,A,B,'ngang');else doi((s.t-e+.35)/.5,B,C,'doc')},

'red-line'(s){const c=s.at('called for'),t0=s.at('a ten year stop'),n=s.at('New companies');
  // pha 1: nhìn từ trên xuống, bút kẻ vạch đỏ ngang sàn, ba thanh chắn hạ xuống
  const A=()=>{const v=clamp((s.t+.1)/(c-.5)),zv=smooth((s.t-c+.9)/.8);camera(lerp(clamp(2020*v,560,1360),960,zv),lerp(470,540,zv),lerp(1.65,1.04,zv));bg('#ffe3b0','#ffd08a');for(let r=0;r<7;r++)for(let i=0;i<10;i++)box(i*216-100,r*170-40,210,164,(r+i)%2?'#ffd998':'#ffe9c4',6);box(-60,508,2020*v+60,64,DO2);box(-60,500,2020*v+60,56,DO);if(v<1){at(2020*v,530,PI*.8);but(0,250,1.0,{nap:0,khan:'#35d6c0',san:0,look:[0,-.7]});done()}
    for(let i=0;i<3;i++){const q=(s.t-c+.35-.22*i)/.4,p=outBack(q);if(q<=0)continue;const x=330+i*630;at(x,420);box(-40,-50,80,190,'#22306f',14);dot(0,-10,30,VANG);at(0,-10,lerp(-1.4,0,p));for(let j=0;j<7;j++)box(20+j*68,-22,68,44,j%2?'#fff':DO);done();dot(0,-10,14,'#fff');done();at(x-140,330+(1-min(1,p))*-300);dot(0,0,86,['#17b59c','#8c5cf2','#3b7cf5'][i]);dot(0,-12,34,'#ffc7a8');path('M-60 66C-56 18 56 18 60 66Z','#fff');box(-34,24,68,34,'#fff',6);tayBan(10,150,.001,0);done()}
    const p=s.on('called for',.35,-.35)*(1-smooth((s.t-n+.6)/.2));if(p>0){at(960,780,-.04,outBack(p));const R=170;poly(Array.from({length:8},(_,i)=>[cos(i*PI/4+PI/8)*R*1.08,sin(i*PI/4+PI/8)*R*1.08]),'#fff');poly(Array.from({length:8},(_,i)=>[cos(i*PI/4+PI/8)*R,sin(i*PI/4+PI/8)*R]),DO);if(p>.45){text(0,-32,'10',138,{c:'#fff',w:900});text(0,84,'years',48,{c:'#fff',w:800})}done()}done()};
  // pha 2: sát sàn, hàng mũi giày bóng loáng nhấp nhổm sát vạch
  const B=()=>{const t=s.t-n,z=smooth(t/2.4);camera(lerp(760,1100,z),620,1.12);bg('#5a3fc0','#a05ad0','#ffb08a');for(let i=0;i<9;i++){box(i*280-200,-60,150,640,'#ffffff14');}box(-900,760,3800,700,'#e8c08a');poly([[-900,900],[2900,900],[2900,960],[-900,960]],DO2);box(-900,886,3800,60,DO);for(let i=0;i<8;i++){const x=80+i*265,o=['#22306f','#4a4a5a','#7a2a4a','#1f6a6a'][i%4],nh=max(0,sin(s.t*(5+i%3)+i*1.7))*34;softShadow(x+10,868,130,14,.35);for(const d of[0,1])giay(x+d*74,856-(d?nh*.5:0)+d*12,1.02,{c:['#1b1430','#5a2a1a','#2a2a3a'][i%3],ong:d?o:dark(o,.2),rot:d?-.10*nh/34:0,de:'#0d0a1a'});oval(x+120,790-(nh*.5),20,8,'#ffffffcc',-.4)}
    // một mũi giày trườn quá vạch
    const w=smooth((t-1.3)/.5);giay(1190,870+44*w,1.18,{c:'#b51a3c',ong:'#7a2a4a',rot:-.05*sin(s.t*9)*(1-w),de:'#0d0a1a'});done()};
  doi((s.t-n+.35)/.5,A,B,'ngang')}
});

// ==== src/90-doc.js
// CHƯƠNG 10–11. HỌC ĐỌC (cảnh 63–77)
KZ.enter({'order-form':{type:'push',dir:'up',len:.5},'height':{type:'wipe',dir:'left',len:.5},'not-one-switch':{type:'zoom',x:960,y:560,len:.5},'lights-on':{type:'fade',len:.4,c:'#05071c'},'one-in-thousand':{type:'wipe',dir:'right',len:.5},'machines-guess':{type:'push',dir:'left',len:.5},'look-again':{type:'fade',len:.36,c:'#2a0a20'},'shield':{type:'flash',len:.35,c:'#ffe27a'},'both':{type:'wipe',dir:'left',len:.5},'was-it-wrong':{type:'iris',x:960,y:420,len:.5},'morning':{type:'fade',len:.45,c:'#ffd9a0'},'some-letters':{type:'push',dir:'up',len:.5},'page-one':{type:'wipe',dir:'right',len:.5},'bookmark':{type:'fade',len:.36,c:'#1b1030'}});
// cần gạt trên bảng: v = -1..1
function canGat(x,y,s,v,c){at(x,y,0,s);box(-34,-46,68,92,'#0a1444',14);box(-34,-50,68,92,'#2c3c86',14);box(-8,-34,16,60,'#0a1444',8);line(0,-4,0,-4-34*v,'#c9d3ff',12);dot(0,-4-38*v,17,dark(c,.3));dot(0,-7-38*v,17,c);done()}
// núm vặn lớn có đèn vòng
function numVan(x,y,r,v,c,hinh){glow(x,y,r*2*v,c,.55*v);dot(x+8,y+16,r*1.12,'#0a062e88');dot(x,y,r*1.12,'#2a1a5e');for(let i=0;i<=12;i++){const a=PI*.75+i/12*PI*1.5,on=i/12<=v&&v>0;dot(x+cos(a)*r*1.34,y+sin(a)*r*1.34,r*.055,on?c:'#5a4a9a')}dot(x,y,r,dark(c,.35));dot(x,y-r*.05,r*.97,c);at(x,y-r*.05,PI*.75+v*PI*1.5+PI/2);box(-r*.07,-r*.86,r*.14,r*.36,'#ffffff',r*.07);done();at(x,y-r*.02,0,r/170);hinh();done()}
// thẻ dấu hỏi / dấu tích
function theHoi(x,y,w,lat,c='#8c5cf2'){const q=cos(clamp(lat)*PI);at(x,y,0,w/100*max(.04,abs(q)),w/100);box(-46,-62,100,132,'#0a062e55',14);box(-50,-68,100,132,q>0?c:VANG,14);if(q>0)g.drawImage(chuIn('?','#ffffff'),-36,-40,72,72);else tick(0,0,.62,MUC,22);done()}
KZ.film({
'order-form'(s){const a=[s.at('Taller'),s.at('Smarter'),s.at('Calmer')],b=s.at('Which letter'),m=s.at('Tell me');
  const A=()=>{const k=s.t<a[1]-.2?0:s.t<a[2]-.2?1:2,z=smooth((s.t-m+.2)/.8),cx=lerp(lerp(lerp(560,960,smooth((s.t-a[1]+.3)/.45)),1360,smooth((s.t-a[2]+.3)/.45)),960,z);camera(cx,lerp(560,600,z),lerp(1.55,.98,z));bg('#3a1f8a','#7a3ac0','#ff8fb0');for(let i=0;i<9;i++)box(i*260-200,-200,120,1700,'#ffffff0d');
    box(-200,250,2400,1200,'#1b1250',40);box(-200,230,2400,1200,'#4b35a8',40);box(-200,230,2400,30,'#6f58d0',15);
    const C=['#35d6c0',VANG,'#ff7da0'],H=[()=>{box(-24,-74,48,148,'#fff',8);for(let i=0;i<6;i++)box(-24,-60+i*24,i%2?16:28,6,MUC)},()=>{dot(0,-18,50,'#fff');box(-24,22,48,38,'#fff',8);line(-20,46,20,46,MUC,6);line(-14,-8,0,-28,MUC,7);line(0,-28,14,-8,MUC,7)},()=>{for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=20;i++){const x=-70+i*7,y=-34+j*34+12*sin(i*.62+T*3);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#fff',13)}}];
    for(let i=0;i<3;i++){const v=outBack((s.t-a[i]+.12)/.45)*(.72+.05*sin(s.t*9+i));numVan(400+i*560,560,190,max(0,v),C[i],H[i])}
    if(z>0)tayBan(lerp(1500,1150+240*sin(s.t*1.7),z),lerp(1500,980,z),1.35,-.12,{dang:'chi',tay:'#22306f'});done()};
  // bấm mở nắp: phía sau không có dây nào ghi tên, chỉ là trang chữ mênh mông
  const B=()=>{const t=s.t-b,px=960+430*sin(t*1.9+.2),py=470+150*sin(t*2.7);camera(960+px*.08-77,540,lerp(1.5,1.0,smooth((t+.3)/2)));bg('#fff3dc','#f8e4b8');at(960,540,.03*sin(t));matTrang(150,{seed:91,nR:5,nC:8});done();const i=round((px-960)/150),j=round((py-540)/150);glow(px,py,260,'#fff2a0',.7);ring(960+i*150,540+j*150,84,DO,12);text(960+i*150+84,540+j*150-92,'?',110+16*sin(s.t*8),{c:DO,w:900,qa:false});tayBan(px+26,py+330,1.35,-.06,{dang:'chi',tay:'#22306f'});done();vignette(.35,'#3a1a0a')};
  doi((s.t-b+.35)/.5,A,B,'doc')},

'height'(s){const c=s.at('Scientists compared'),n=s.at('about twelve thousand');
  const A=()=>{const z=inOut((s.t-c+.2)/1.5);camera(lerp(960,960,z),lerp(590,520,z),lerp(1.6,.98,z));bg('#7ad0f5','#c9f0ff','#fff2c4');for(let i=0;i<14;i++)box(i*170-120,-300,80,1200,'#ffffff44');box(-900,860,3800,500,'#f0a860');box(-900,860,3800,16,'#ffd9a0');
    for(let r=3;r>=0;r--)for(let i=0;i<13;i++){const v=outBack((s.t-c-.10*abs(i-6)-.12*r)/.4);if(v<=0||(r===0&&abs(i-6)<2))continue;folk(i*3+r*5,960+(i-6)*165+(r%2)*80,lerp(1400,870-r*62,v),(.95+.95*rand(i*7+r))*(1-.12*r),{look:[(i<6?.6:-.6),-.2],dir:i<6?1:-1})}
    box(1010,330,64,540,'#c98a2a',8);box(1006,322,64,540,VANG,8);for(let i=0;i<18;i++)box(1006,340+i*29,i%3?22:40,6,MUC);const ca=.0+8*sin(s.t*3);folk(1,890,868,1.55,{look:[.7,-.8],smile:1,rh:[60,-170-ca]});box(850,868-1.55*328-ca,222,14,DO,6);done()};
  const B=()=>{const t=s.t-n,z=smooth(t/2.6),k=lerp(2.3,.86,z);camera(960,540,k);bg('#1a2a7a','#22409a','#3a6ad0');const C=['#35d6c0','#ff7da0',VANG,'#a57cff','#7dffb0'];for(let r=-6;r<=6;r++)for(let i=-13;i<=13;i++){const x=960+i*94,y=540+r*116;if(abs(x-960)*k>1050||abs(y-540)*k>640)continue;canGat(x,y,1.08,sin(s.t*2.2+rand(i*13+r)*TAU)*.35+.45*sin(i*.35+r*.3-s.t*3),C[duoi(i*3+r*7,5)])}
    const p=s.on('about twelve thousand',.4,.0);done();if(p>0&&z>.35){const q=outBack((z-.35)*3);at(960,540,-.03,q);box(-420,-130,850,270,'#0a062e66',34);box(-428,-140,850,270,DO,34);text(0,4,'12,000',210,{c:'#fff',w:900});done()}};
  doi((s.t-n+.4)/.5,A,B,'ngang')},

'not-one-switch'(s){const b=s.at('There are thousands'),e=s.at('even together');
  const A=()=>{const k=smooth((s.t-.5)/.5),rung=k>=1?6*sin(s.t*30)*exp(-(s.t-1)*2):0;camera(lerp(780,880,smooth(s.t/2.4)),560,1.12);bg('#ff9a6b','#ffc48a','#fff0c4');for(let i=0;i<8;i++){g.save();fade(.25);oval(i*290-60,200+300*rand(i),190,70,'#fff');g.restore()}box(-900,880,3800,600,'#c2505a');box(-900,880,3800,16,'#ff9a8a');
    // một cần gạt khổng lồ, bút đu cả người kéo xuống
    box(330,640,420,250,'#1b2560',24);box(330,626,420,250,'#2c3c86',24);box(370,664,340,40,'#0a1444',20);const a=lerp(-.55,.62,outBack(k));at(540,690,a);line(0,0,0,-380,'#c9d3ff',34);line(-7,0,-7,-380,'#ffffff',10);dot(0,-400,66,'#8c1230');dot(-6,-408,60,DO);done();const hx=540+sin(a)*330,hy=690-cos(a)*330;but(hx+110+rung,hy+130,.95,{khan:'#35d6c0',san:0,rot:.12*sin(s.t*7),look:[.8,-.2],smile:k<1?.3:-.3,open:k<1?.5:0,mood:k<1?-.5:1.1,lh:[-100,-60],rh:[-60,-70],bay:2});
    // thước đo: gần như không nhích
    box(1330,230,70,660,'#c98a2a',8);box(1324,222,70,660,VANG,8);for(let i=0;i<21;i++)box(1324,240+i*30,i%5?24:46,6,MUC);folk(1,1200,886,1.75,{look:k<1?[-.6,-.3]:[.7,-.8],smile:k<1?.6:-.1});const y=886-1.75*328-3*k;box(1180,y,212,14,DO,7);if(k>=1){kinhLup(1360,y+6,74,.3,()=>{dot(0,0,74,'#fff2c4');for(let i=-3;i<4;i++)box(-60,i*30,i?46:46,7,MUC);box(-74,-8,148,9,DO);box(-74,6,148,4,'#ff9a8a')})}done()};
  // nghìn cái miệng thì thầm dồn vào một người; viền chấm phía trên vẫn hở
  const B=()=>{const t=s.t-b,z=smooth((s.t-e+.3)/1.0);camera(960,lerp(560,500,z),lerp(1.0,1.12,z));bg('#1b0f52','#4a22a0','#b04ac0');glow(960,560,620,'#ffb0e0',.45);for(let i=0;i<86;i++){const a=i*2.39996,r=330+62*sqrt(i*1.4),x=960+cos(a)*r*1.25,y=540+sin(a)*r*.86,v=outBack((t+.3-.012*i)/.3);if(v<=0||x<-60||x>1980||y<-60||y>1140)continue;const mo=.25+.6*abs(sin(s.t*9+i*1.9)),d=x<960?1:-1;at(x,y,.2*sin(i),v*(1.25+.8*rand(i)));path('M-34 0C-20-24-8-24 0-14C8-24 20-24 34 0C18 22-18 22-34 0Z',i%3?'#ff5a7a':'#ff9a5c');oval(0,1,20,9*mo,'#5a0f2a');done();const q=frac(s.t*.8+rand(i));g.save();fade(sin(q*PI)*.8);dot(lerp(x,960,q*.7),lerp(y,560,q*.7),5,'#ffd9f0');g.restore()}
    const cao=lerp(1.25,1.72,clamp((t)/2.0))+.02*sin(s.t*20);g.save();fade(z);g.setLineDash([22,18]);const H2=2.35;ring(960,900-H2*252,H2*68,'#ffffff',8);path(`M${960-H2*70} 900V${900-H2*120}Q960 ${900-H2*215} ${960+H2*70} ${900-H2*120}V900`,'#ffffff',8);g.setLineDash([]);g.restore();softShadow(960,905,190,24,.4);folk(1,960,900,cao,{look:[.1,-.8],smile:.2});if(z>0)text(960,900-H2*290,'?',76,{c:'#ffe27a',w:900,qa:false});done()};
  doi((s.t-b+.35)/.5,A,B,'tron',960,540)},

'lights-on'(s){const o=s.at('the light'),n=s.at('Only about'),sg=smooth((s.t-o+.15)/.35),z=inOut((s.t-n+.5)/1.5),k=lerp(2.0,.96,z),dx=lerp(960,1520,smooth((s.t-n)/1.6)),dy=lerp(560,650,z)+14*sin(s.t*2);
  bg('#050720');camera(lerp(960,960,z),lerp(560,540,z),k);for(let r=0;r<3;r++)for(let i=0;i<4;i++)keSach(-140+i*560,-60+r*420,'toi'+(i+r*4)%5,550,410,{seed:(i+r*4)%5*77+5,hang:4,go:'#070a26',bang:['#121a4a','#18225c','#0e1540','#1c2768']});
  // ngăn duy nhất: công thức protein
  const v=smooth((s.t-n+.1)/.6);glow(960,540,460*v,'#ffc53d',.75*v);box(700,470,520,150,'#3a1d08',8);for(let i=0;i<17;i++){const hh=84+40*rand(i+2);box(712+i*29.5,612-hh,26,hh,mix('#1a2050',['#ffc53d','#ff9d2b','#ffe08a'][i%3],v),3);box(712+i*29.5,612-hh+16,26,6,'#ffffff55')}box(692,612,536,14,mix('#141c4c','#c98a2a',v));if(v>0)for(let i=0;i<10;i++){const q=frac(s.t*.35+rand(i));g.save();fade(sin(q*PI)*v);spark(720+rand(i+3)*480,600-q*220,11,'#fff2b0',q*3);g.restore()}
  if(sg<1)dim(.55*(1-sg),'#02030f');glow(dx,dy+40,520*sg,'#ffe27a',.45);dom(dx,dy-40,lerp(1.5,1.35,z),{glow:sg*1.1,look:z>.3?[-.8,-.3]:[.2,.2],dir:1,smile:.9,open:s.t>o&&s.t<o+.5?.5:0});done();
  const p=s.on('one percent',.35,.1);if(p>0)tag(960,250,'1%',{p,size:170,b:VANG2,c:'#ffffff',pad:44})},

'dark-pages'(s){const A3=[s.at('say when'),s.at('where'),s.at('how much')],b=s.at('And large parts');
  const A=()=>{const kf=[[0,-1000],[A3[0]+.15,-330],[A3[1]+.15,490],[A3[2]+.2,1310],[A3[2]+1.6,1500]];let cam=1500;for(let i=0;i<4;i++)if(s.t>=kf[i][0]&&s.t<kf[i+1][0])cam=lerp(kf[i][1],kf[i+1][1],smooth((s.t-kf[i][0])/(kf[i+1][0]-kf[i][0])));if(s.t<=0)cam=-1000;camera(960,540,1.06);bg('#0a0f38');for(let i=0;i<9;i++){const x=i*620-cam*.55-100;if(x>2000||x<-640)continue;keSach(x,-40,'xa'+i%4,600,1180,{seed:i%4*31+9,hang:9,go:'#0b1038',bang:['#1b2560','#232f78','#161f54','#2a3888']})}
    box(-60,900,2100,300,'#080c2c');for(let i=0;i<3;i++){const x=780+i*820-cam,o=smooth((s.t-A3[i]+.25)/.35);if(x<-420||x>2300)continue;box(x-290,170,600,720,'#05071f',40);path(`M${x-250} 880V430C${x-250} 130 ${x+250} 130 ${x+250} 430V880Z`,mix('#0e1444',['#1b7a7a','#3a5ac0','#a0486a'][i],o));glow(x,500,420*o,['#7dffe0','#9ad0ff','#ffc48a'][i],.6*o);g.save();fade(.3+.7*o);
      if(i===0)dongHo(x,500,190,s.t*2.2,{});if(i===1){at(x,560);poly([[-210,-90],[-70,-140],[70,-90],[210,-140],[210,130],[70,180],[-70,130],[-210,180]],'#ffe9c4');poly([[-70,-140],[70,-90],[70,180],[-70,130]],'#f2cf96');curve(-170,100,-60,-60,40,40,'#5fc48a',16);curve(40,40,110,110,170,-40,'#4a8cff',16);const n=40*abs(sin(max(0,s.t-A3[1])*6))*exp(-max(0,s.t-A3[1])*1.6);path(`M60 ${20-n}C-20 ${-70-n} 0 ${-170-n} 60 ${-170-n}C120 ${-170-n} 140 ${-70-n} 60 ${20-n}Z`,DO);dot(60,-112-n,26,'#fff');done()}
      if(i===2){const q=.28*sin(s.t*2.4)*exp(-max(0,s.t-A3[2])*.6);at(x,690);box(-120,140,240,34,VANG2,10);box(-13,-290,26,440,VANG,8);at(0,-280,q);line(-190,0,190,0,VANG,22);for(const d of[-1,1]){at(d*180,0,-q);line(0,0,-70,170,'#ffe9b8',6);line(0,0,70,170,'#ffe9b8',6);path('M-90 170H90C70 230-70 230-90 170Z',VANG2);if(d<0)for(let j=0;j<3;j++)dot(-40+j*40,150,26,DO);else for(let j=0;j<2;j++)dot(-22+j*44,150,26,'#35d6c0');done()}dot(0,0,26,'#fff2b0');done();done()}g.restore()}
    dom(460+50*sin(s.t*1.3),640+40*sin(s.t*2.1),1.35,{look:[.9,-.2],smile:.9});done()};
  // vực kệ sách: hành lang lao sâu vào bóng tối
  const B=()=>{const t=s.t-b,zz=t*.5;camera(960,540,1.0,.015*sin(s.t));bg('#02030f');for(let i=11;i>=0;i--){const d=i-frac(zz)+.55,n=i+floor(zz),dn=max(.2,d),k=1/dn;if(d<-.2)continue;const lum=clamp(1-d/7),c=j=>mix('#02030f',['#2c3c9a','#3a2a8a','#1f4a9a'][duoi(n+j,3)],lum*.85);for(const q of[-1,1]){const x0=960+q*760*k,x1=960+q*760/(d+.92);for(let r=0;r<6;r++){const y0=-700+r*250;poly([[x0,540+y0*k],[x1,540+y0/(d+.92)],[x1,540+(y0+215)/(d+.92)],[x0,540+(y0+215)*k]],'#02030f');for(let m=0;m<5;m++){const u0=max(.2,d+m*.18),u1=max(.2,d+m*.18+.15);if(u1<=.2)continue;const h=150+55*rand(n*7+m+r*3);poly([[960+q*760/u0,540+(y0+212)/u0],[960+q*760/u1,540+(y0+212)/u1],[960+q*760/u1,540+(y0+212-h)/u1],[960+q*760/u0,540+(y0+212-h)/u0]],c(m+r))}}}}
    glow(960,540,330,'#02030f',1);const sc=lerp(1.3,.55,smooth(t/3));glow(960,660,460*sc,'#ffe27a',.5);dom(960+30*sin(s.t*1.4),620,sc,{look:[.1,-.9],smile:-.1,mood:.8,glow:.8+.2*sin(s.t*9)});done()};
  doi((s.t-b+.35)/.55,A,B,'tron',960,540)},

'one-in-thousand'(s){const b=s.at('there are'),n=s.at('seventy-one'),c=s.at('Experts have');
  const CB=['#35d6c0','#ff9d2b','#8c5cf2','#4a8cff','#ff7da0','#7ddc6a'];
  const A=()=>{const doiHat=clamp((s.t-.55)/.75);camera(960,540,1.0+.12*smooth(s.t/2.6));bg('#0f7a8c','#2fb0a0','#c9f5c4');for(let i=0;i<7;i++){g.save();fade(.14);dot(rand(i)*W,rand(i+3)*H,170,'#fff');g.restore()}const P=i=>[160+i*146,540+190*sin(i*.75+s.t*.7)];g.beginPath();for(let i=-2;i<=14;i+=.25){const p=P(i);i>-2?g.lineTo(...p):g.moveTo(...p)}pen('#0a4a5a',30);for(let i=-1;i<13;i++){const p=P(i);if(i===5)continue;dot(p[0]+5,p[1]+9,78,'#0a4a5a66');dot(p[0],p[1],76,dark(CB[duoi(i,6)],.2));dot(p[0]-5,p[1]-7,69,CB[duoi(i,6)]);oval(p[0]-26,p[1]-34,18,11,'#ffffffaa',-.6)}const p=P(5),r=doiHat;if(r<1)dot(p[0]+260*r,p[1]-700*r*r-60*sin(r*PI),76,CB[5]);const v=outBack((s.t-1.0)/.35);if(v>0){at(p[0],p[1]-(1-min(1,v))*300,.2*sin(s.t*4),v);box(-82,-74,172,168,'#5a0f22',26);box(-86,-86,172,168,DO,26);eyes(0,-10,22,{gap:2.8,look:[.6*sin(s.t*3),0],mood:.8});mouth(0,36,36,{smile:-.3});done();burst(p[0],p[1],s.t-1.1,{n:18,r:240,c:['#fff','#ffe27a']})}done()};
  // biển thẻ "?" trải tới chân trời
  const B=()=>{const t=s.t-b,hz=300;bg('#2a1470','#5a2ab0');camera(960,540,1.02);box(-60,-60,2100,hz+62,vgrad(0,hz,'#120a3a','#6a2aa8','#ff8fb0'));glow(960,hz,620,'#ffb0d0',.6);box(-60,hz,2100,900,vgrad(hz,1080,'#4a2090','#1b0f52'));const zz=t*1.1;for(let i=17;i>=0;i--){const d=i-frac(zz)+.8,q=floor(zz)+i,k=1/d,sz=210*k,y=hz+560*k;if(y>1240||d>17)continue;const m=min(26,ceil2(1050/(250*k)));g.save();fade(clamp((17-d)/4));for(let j=-m;j<=m;j++)theHoi(960+j*250*k+(q%2)*125*k,y-24*k*max(0,sin(s.t*3+j+q)),sz*.95,0,['#8c5cf2','#4a8cff','#d04a9a'][duoi(j+q*2,3)]);g.restore()}const p=s.on('seventy-one',.45,.05);if(p>0){at(960,250,0,outBack(p));text(6,10,'71,000,000',230,{c:'#1b0f52',w:900,qa:false});text(0,0,'71,000,000',230,{c:'#ffffff',w:900});done()}done()};
  // đúng một nghìn thẻ nhìn từ trên xuống; chỉ một thẻ lật
  const C=()=>{const t=s.t-c,lt=smooth((s.t-s.at('about one in')+.25)/.45),z=smooth((s.t-s.at('about one in')-.1)/1.4);camera(lerp(960,1130,z*.8),lerp(540,440,z*.8),lerp(1.0,1.5,z));bg('#1b0f52');for(let r=0;r<20;r++)for(let i=0;i<50;i++){const x=20+i*38.4,y=28+r*54;if(r===8&&i===30)continue;const q=.5+.5*sin(s.t*3-hypot(i-30,r*1.4-11)*.5);box(x-14,y-20,28,40,mix('#4a2a9a','#8c5cf2',q*.7),5);box(x-3,y-9,6,12,'#ffffff88',3)}if(lt<1){const q=s.t*1.5;kinhLup(lerp(560+420*sin(q*1.1),1172,lt),lerp(540+300*sin(q*1.7+1),460,lt),150*(1-lt)+.01,.2,()=>{dot(0,0,150,'#3a2090');for(let a=-1;a<2;a++)for(let b2=-1;b2<2;b2++)theHoi(a*104+30*sin(q*3),b2*140,88,0,(a+b2)%2?'#8c5cf2':'#d04a9a')})}const x=20+30*38.4,y=28+8*54;glow(x,y,260*lt,'#ffd257',.9*lt);theHoi(x,y,lerp(28,90,lt),lt);if(lt>=1){burst(x,y,s.t-s.at('about one in')-.2,{n:24,r:240})}done()};
  if(s.t<c-.5)doi((s.t-b+.3)/.45,A,B,'doc');else doi((s.t-c+.35)/.45,B,C,'tron',960,540)},

'machines-guess'(s){const e=s.at('even about'),b=s.at('But a good guess');
  const A=()=>{const q=smooth((s.t-e+.2)/.6);camera(960,560,lerp(1.12,1.0,q));bg('#0a0f38','#1b1f6a','#3a2a90');box(-60,860,2100,400,'#080c2c');
    // trang tối bên phải, tia quét rọi từng dải
    at(1370,520,.03);box(-330,-400,680,820,'#02030f',14);box(-340,-410,680,820,'#1a2050',14);const y0=-340+660*(.5+.5*sin(s.t*2.4-1.2));for(let r=0;r<10;r++)for(let i=0;i<8;i++){const y=-340+r*76,l=clamp(1-abs(y-y0)/110);g.save();fade(.16+.84*l);g.drawImage(chuIn(chu4(r*8+i),l>.3?'#7dffe0':'#5a6ab8'),-312+i*78,y-32,64,64);g.restore()}box(-340,y0-5,680,10,'#7dffe0');done();
    for(const[a,c]of[[-96,'#7dffe033'],[-30,'#9ad0ff33'],[50,'#ffd98a33']])poly([[640,430+a*.4],[1040,520+y0-90],[1040,520+y0+90]],c);
    // máy nhiều mắt nhả giấy đoán
    mayDoc(470,640,2.5,{giay:lerp(100,330,frac(s.t*.6)),look:[.9,.2+.5*sin(s.t*2.4-1.2)],seed:3});for(let i=0;i<6;i++){const a=-2.5+i*.42,x=490+cos(a)*300,y=430+sin(a)*250,v=outBack((s.t-.2-.12*i)/.35);if(v<=0)continue;curve(490+cos(a)*150,470+sin(a)*120,490+cos(a)*250,430+sin(a)*240,x,y,'#d9651f',20);dot(x,y,58*v,'#2b2350');eye(x,y,45*v,{look:[.9,.3*sin(s.t*3+i)],shut:blink(s.t,i*3)})}
    for(let i=0;i<7;i++){const u=frac(s.t*.45+i/7),x=lerp(300,-100+i*60,u),y=560-300*sin(u*PI*.8)+640*u*u;to(x+60,y,110,u*5+i,{seed:i,h:1.2})}done()};
  // góc thấp: máy hãnh diện cầm sách ngược
  const B=()=>{const t=s.t-b,n=smooth((t-1.5)/.5);camera(lerp(960,900,n),560,lerp(1.0,1.1,n));bg('#ffb86b','#ff8a6b','#e0506a');rays(700,520,{c:'#fff',a:.14});box(-60,930,2100,300,'#8c2a4a');for(let i=0;i<4;i++){at(700+(i-1.5)*250,-60);line(0,0,0,80+30*(i%2),'#8c2a4a',6);done()}mayDoc(700,560,3.0,{look:[.2,.9],seed:3});limb(420,620,560,830,170,170,1,'#d9651f',34);limb(980,620,850,830,170,170,-1,'#d9651f',34);
    // sách lộn ngược: bìa, dòng chữ, cả hình đều chúc đầu
    at(705,1010,PI+.03*sin(s.t*2),1);box(-230,-10,460,300,'#5a0f22',14);box(-222,-2,216,284,KEM,8);box(6,-2,216,284,KEM2,8);for(let r=0;r<4;r++)for(let i=0;i<3;i++)for(const q of[0,1])g.drawImage(chuIn(chu4(r*3+i+q*20),mix(CHM[chu4(r*3+i+q*20)],MUC,.35)),(q?22:-206)+i*62,20+r*62,56,56);box(-8,-8,16,300,'#5a0f22');done();for(const d of[-1,1])dot(705+d*225,850,36,'#d9651f');
    but(1500,730,1.45,{dir:-1,rot:lerp(0,.95,n)*1,san:0,khan:'#35d6c0',look:[.8,.1],smile:-.2,mood:.9,nap:1});done()};
  doi((s.t-b+.35)/.5,A,B,'ngang')},

'look-again'(s){const h=s.at('The one'),q=inOut((s.t-h+.1)/1.8),goc=lerp(-.35,1.05,q);camera(960,lerp(440,520,smooth(s.t/1.7)),lerp(2.3,1.08,smooth(s.t/1.7))+.10*s.p);bg('#2a0f3a','#5a1a4a','#a83a4a');box(-60,770,2100,500,vgrad(770,1080,'#d9a06a','#f6dfae'));for(let r=0;r<5;r++)for(let i=-7;i<=7;i++){const k=.55+r*.28,x=960+i*190*k,y=810+r*r*22+r*20;if(abs(x-960)<190&&r<4)continue;const c=chu4(r*17+i+60);g.save();fade(.8);g.drawImage(chuIn(c,mix(CHM[c],'#5a2a3a',.55)),x-60*k,y-34*k,120*k,68*k);g.restore()}
  // ánh vàng rò ra quanh mép chữ khi nó xoay
  const l=.25+.75*q;glow(960,450,760*l,'#ffd257',.85*l);at(960,450);for(let i=0;i<16;i++){const a=i/16*TAU+.1*sin(s.t+i),L=(420+260*rand(i)+30*sin(s.t*5+i))*l;poly([[cos(a-.05)*150,sin(a-.05)*150],[cos(a)*L*1.4,sin(a)*L*1.4],[cos(a+.05)*150,sin(a+.05)*150]],alpha('#ffe9a0',.55*l))}done();
  oval(960,790,300*max(.35,cos(goc)),34,'#5a142c88');
  // khối chữ có chiều dày: mặt sau vàng lộ ra ở cạnh
  const w=cos(goc),d=sin(goc);for(let i=9;i>=1;i--)oChu(960-d*i*13,450,560,'T',{kieu:'vang',sx:max(.05,w)});oChu(960,450,560,'T',{kieu:'sai',sx:max(.05,w)});
  for(let i=0;i<3;i++){const x=330+i*90,liem=1-.0*q;g.save();fade(1-q*.6);hongCau(x-20,600-i*150+14*sin(s.t*2+i),.62,{liem,rot:.4*i,look:[.9,0],dau:1});g.restore()}motes(20,{c:'#ffe9a0',r:6,a:.7*l});done();vignette(.45,'#1a0620')},

'shield'(s){const b=s.at('But your odds'),d=s.at('drop by');
  const A=()=>{const x=lerp(300,1150,clamp(s.t/4.4));camera(lerp(780,960,smooth(s.t/3)),560,1.12);bg('#ff9a6b','#ffc07a','#ffe6a8');sun(1450,300,110);hills(640,'#e8965a',{seed:4,amp:34});for(let i=0;i<4;i++){const X=180+i*560;box(X-9,440,18,330,'#7a3a2a');oval(X,430,200,56,'#5f7a3a');oval(X+40,396,140,44,'#7a9a4a')}box(-900,760,3800,700,'#d97a4a');grass(790,'#a8903a',{n:50,h:46});
    // hai cuốn sách dắt tay nhau: một cuốn mang chữ đỏ, bước vẫn nhẹ tênh
    for(const[i,dx]of[[0,0],[1,310]]){sach(x+dx,930-10*abs(sin(s.t*7+i)),2.0,{c:i?'#4a8cff':'#35c98a',buoc:s.t*1.3+i*.5,look:[i?-.5:.6,-.1],smile:1,seed:i});oChu(x+dx+8,832-10*abs(sin(s.t*7+i)),88,i?'A':'T',{kieu:i?'on':'sai'})}line(x+120,800,x+190,800,'#2b2350',16);for(let i=0;i<3;i++){const q=frac(s.t*.6+i/3);g.save();fade(sin(q*PI));text(x+150+80*sin(i*2),560-150*q,'♪',70,{c:'#8c2a4a',qa:false});g.restore()}done()};
  const B=()=>{const t=s.t-b,k=outBack((t+.05)/.5);camera(lerp(1100,960,smooth(t/1.2)),540,lerp(1.25,1.0,smooth(t/1.2)));bg('#0d1450','#2a2f8a','#5a4ab0');stars({n:70,a:.7});matTrangTron(1560,190,90);box(-900,850,3800,500,'#141a4c');grass(880,'#1f2f6a',{n:50,h:60});
    glow(560,820,360,'#ffd98a',.6);noi(470,840,1.25,{lac:1});for(let i=0;i<2;i++){const q=frac(s.t*.4+i/2);g.save();fade(sin(q*PI)*.9);text(330-90*q,640-150*q,'z',50+34*q,{c:'#d9defc',w:900,qa:false});g.restore()}
    // khiên vàng: chữ T đỏ hóa huy hiệu
    let rung=0;for(let i=0;i<9;i++){const tt=t-1.0-i*.26;if(tt>0)rung+=bump(tt,0,.04,.06,.25)}at(930+14*rung,520,0,k);glow(0,0,520,'#ffd257',.5+.3*rung);path('M0-330C90-270 190-250 270-250C280 20 190 230 0 340C-190 230-280 20-270-250C-190-250-90-270 0-330Z','#8a4a10');path('M0-300C90-244 176-226 240-226C248 14 168 202 0 302C-168 202-248 14-240-226C-176-226-90-244 0-300Z',VANG);path('M0-300C90-244 176-226 240-226C248 14 168 202 0 302Z',VANG2);oChu(0,-20,250,'T',{kieu:'sai'});done();
    // mười con muỗi: chín con dội ra, một con lọt
    for(let i=0;i<10;i++){const t0=1.0+i*.26,tt=t-t0,y=230+((i*3)%10)*62;let x,yy=y,r=0,dr=-1;if(i===9){x=lerp(2100,1500,smooth(t/3))+40*sin(s.t*3);yy=250+30*sin(s.t*4)}else if(tt<0){x=1190+(-tt)*560;yy=y+22*sin(s.t*9+i)}else{x=1190+520*tt;yy=y-260*tt+700*tt*tt;r=tt*8}if(x>2200||yy>1240)continue;muoi(x,yy,1.15,{dir:dr*-1,rot:r,say:tt>0&&i<9?1:0});if(tt>0&&i<9)burst(1190,y,tt,{n:10,r:130,dur:.35,c:['#fff','#ffe27a'],size:12})}
    const p=s.on('ninety percent',.35,.1);if(p>0)tag(930,930,'−90%',{p,size:120,b:'#17a05f',pad:40});done()};
  doi((s.t-b+.35)/.5,A,B,'ngang')},

'both'(s){const h=s.at('harms some'),p=s.at('protects many'),kh=smooth((s.t-h+.35)/.5),kp=smooth((s.t-p+.35)/.6);camera(960,lerp(500,560,smooth(s.t/2.6)),lerp(1.7,1.0,smooth(s.t/2.6)));bg('#ffb35a','#ff8a5a','#ffd98a');glow(960,230,620,'#fff6d0',.95);dot(960,230,150,'#fff6e0');box(-900,430,3800,1200,vgrad(430,1080,'#d9744a','#a8443a'));hills(436,'#c9603f',{seed:8,amp:20,base:470});for(let i=0;i<6;i++){const x=[150,330,610,1330,1600,1790][i],q=[1,.8,.7,.75,1,.85][i];at(x,480,0,q);box(-62,-70,124,80,'#8a3a2a',6);path('M-90-64Q-40-120 0-150Q40-120 90-64Z','#5a2a1a');box(-18,-44,36,54,'#3a1420',4);done()}for(let i=0;i<6;i++){const o=1-kp;if(o>0){g.save();fade(o);muoi(960+Math.cos(s.t*1.1+i*1.05)*(330+40*(i%3)),420+Math.sin(s.t*1.5+i*1.9)*190,.75,{dir:sin(s.t*1.1+i*1.05)>0?1:-1});g.restore()}}
  // hai cái bóng của cùng một chữ
  if(kh>0){g.save();fade(.88*kh);at(520,800,0,1.25*kh+.0,.62*kh);path('M330-330C80-280-260-190-330 40C-370 210-180 330 0 250C-150 240-220 150-170 40C-110-110 160-200 350-270Z','#4a0f2a');done();g.restore()}
  if(kp>0){g.save();fade(.9*kp);at(1420,800,0,1.28*kp,.62*kp);path('M-330-330C-200-300-60-330 60-380C160-310 330-300 420-310C430 0 300 240 60 360C-180 240-330 0-330-330Z','#1f7a6a');path('M-280-280C-170-262-50-290 56-332C140-272 280-262 362-268C370 0 260 200 56 304C-150 200-280 0-280-280Z','#35c98a');done();g.restore()}
  for(let i=0;i<2;i++){const v=outBack((s.t-h+.1-.15*i)/.35);if(v>0)folk(i*2+1,440+i*190,870+i*20,1.15*v,{smile:-.8,mood:1.4,look:[.3,.5],lean:.12,lh:[-20,-30],rh:[24,-30]})}
  for(let i=0;i<11;i++){const v=outBack((s.t-p+.1-.05*i)/.35);if(v<=0)continue;const r=floor(i/4);folk(i+2,1190+(i%4)*165+(r%2)*70,770+r*105,.95*v,{smile:1,look:[-.2,-.4],lh:i%3?undefined:[-60,-170+10*sin(s.t*8+i)],open:i%4===0?.4:0})}
  for(let i=0;i<4;i++){const x=1130+frac(s.t*.16+i/4)*760,y=560+50*sin(s.t*3+i*2);if(kp>0)muoi(x,y-60,.55,{dir:1})}
  softShadow(960,650,150,26,.5);const n=8*abs(sin(s.t*2.4));oChu(960,500-n,300,'T',{kieu:'sai'});done()},

'was-it-wrong'(s){const c=s.at('The pen cannot'),b=s.at('We learned'),r=s.at('before we learned');
  const A=()=>{const ha=smooth((s.t-c-.1)/.7);camera(lerp(960,1000,ha),lerp(520,560,ha),lerp(1.25,1.12,ha));bg('#fff3dc','#f6dfae');at(960,560);matTrang(260,{seed:33,nR:3,nC:5,bo:(q,w)=>q===0&&w===-1,mo:.35});done();chuT(700,560,1.35,{look:[.8,-.6],mood:1.3,smile:-.2,chan:0,tay:0});glow(700,560,320,'#ff3b4e',.28);
    const y=lerp(330,560,ha)+10*sin(s.t*(ha<.2?26:2))*(ha<.2?1:.5);if(ha<1){at(lerp(1120,1260,ha),y,lerp(PI+.7,TAU,ha));but(0,0,1.6,{nap:0,khan:'#35d6c0',san:0,look:ha<.5?[-.6,-.8]:[-.8,.2],mood:lerp(-.6,1.3,ha),smile:-.2,lh:[-112,10],rh:[112,10]});done()}else but(1260,y,1.6,{nap:0,khan:'#35d6c0',san:0,look:[-.6+.5*sin(s.t*2),.5],mood:1.4,smile:-.4,lh:[-118,-20],rh:[118,-20]});done()};
  // lùi mãi: chữ → dòng → khối chữ → trang sách to bằng thành phố → bàn làm việc
  const B=()=>{const t=s.t-b,e=inOut(clamp((t+.1)/(s.d-b-.7))),k=Math.exp(lerp(Math.log(1.0),Math.log(.052),e));bg('#1a1450');camera(960-0*e,540,k,.10*e);const P=9500,Q=11800;
    // mặt bàn, ánh đèn và các trang khác
    box(-60000,-60000,120000,120000,'#3a1f3a');if(k<.3){glow(960,540,22000,'#ffb35a',.55);for(let i=0;i<14;i++){const a=i*2.4,x=960+cos(a)*(15500+3000*rand(i)),y=540+sin(a)*(9200+2200*rand(i));to(x,y,6200,a,{seed:i,h:1.25})}}
    box(960-P-700,540-Q*.5-300,P*2+1400,Q+900,'#5a0f22',500);box(960-P-700,540-Q*.5-500,P*2+1400,Q+900,'#b51a3c',500);for(let i=3;i>=0;i--)box(960-P-i*110,540-Q*.5-i*20,P*2+i*220,Q+i*90,i%2?KEM3:KEM,160);
    if(k<.42){g.save();fade(clamp((.42-k)/.12));const im=layer('khoichu',600,600,()=>{for(let y=0;y<20;y++)for(let x=0;x<20;x++){const q=chu4(x*7+y*31+3);box(x*30+6,y*30+7,17,17,mix(mix(CHM[q],MUC,.35),KEM,.25),4)}});for(let y=-3;y<3;y++)for(const d of[-1,1])for(let x=0;x<5;x++){g.drawImage(im,960+(d>0?450+x*1750:-450-(x+1)*1750)+40,540+y*1830+90,1660,1700)}g.restore()}
    if(k>.26){g.save();fade(clamp((k-.26)/.1));const sz=260,m=ceil2(1000/(sz*k)),n=ceil2(600/(sz*k));for(let y=-n;y<=n;y++)for(let x=-m;x<=m;x++){if(y===0&&abs(x)<2)continue;const q=chu4(33+y*37+x*5+400);g.drawImage(chuIn(q,mix(CHM[q],MUC,.45)),960+x*sz-90,540+y*sz-90,180,180)}g.restore()}
    path(`M900 ${540-Q*.5}H1020V${540+Q*.5}H900Z`,'#7a4a1a22');const f=max(1,.05/k*2.6);glow(960,540,280+34/k,'#ff3b4e',.85);const q=max(1,.17/k);but(960+150,540,1.5*q,{nap:0,khan:'#35d6c0',san:0,look:[0,-.8],mood:1.3,smile:-.3});oChu(960-190*q,560,200*q,'T',{kieu:'sai'});done();vignette(.35+.2*e,'#12062e')};
  doi((s.t-b+.3)/.45,A,B,'tron',1000,560)},

'morning'(s){const a=s.at('our patient'),n=s.at('nothing hurts'),ng=smooth((s.t+.1)/1.2),z=inOut((s.t-a+.2)/1.3);camera(lerp(1240,900,z),lerp(420,560,z),lerp(1.45,1.0,z)+.10*smooth((s.t-n)/1.4));phongBenh(ng);
  // rèm kéo ra
  const m=smooth((s.t-.3)/.9);for(const d of[-1,1])for(let i=0;i<5;i++){const w=lerp(56,20,m),x=d<0?1190+i*w:1690-(i+1)*w;box(x,100,w+3,450,i%2?'#ff9ab0':'#ffb8c4',8)}box(1150,88,600,20,'#c98a5a',10);
  g.save();fade(.55*ng);poly([[1220,140],[1670,140],[1150,1100],[260,1100]],hgrad(300,1600,'#fff6c400','#fff2b0aa'));g.restore();
  // giường và cô ấy ngồi dậy
  box(130,560,60,420,'#ffffff',16);box(130,760,1050,190,'#e9ecff',30);const v=outBack((s.t-a+1.0)/.8),dau=s.t>n-.1?1:.7,vu=smooth((s.t-n+.2)/.6);oval(330,740,170,80,'#ffffff');coAy(640,lerp(760,500,clamp(v,0,1.1)),1.28,{rot:lerp(-.5,0,clamp(v)),look:[vu>.5?.5:.9,-.2],smile:dau,mo:0});box(130,800,1050,200,'#8fe3cf',34);box(130,800,1050,40,'#c9f5ea',20);for(let i=0;i<7;i++)dot(230+i*140,900+20*(i%2),14,'#5fc4b0');
  if(vu>0){for(const[d,c]of[[-1,DA],[1,DA2]]){const hx=640+d*lerp(230,285,vu),hy=lerp(820,400,vu);limb(640+d*150,700,hx,hy,165,175,d>0?-1:1,c,48);dot(hx,hy,36,c);dot(hx-d*22,hy-24,13,c)}}
  for(let i=0;i<9;i++){const q=frac(s.t*.13+rand(i*3)),x=lerp(1500,150,q)+60*sin(s.t+i),y=260+620*rand(i+2)+30*sin(s.t*1.6+i),o=smooth((s.t-n+.5-.06*i)/.4)*sin(q*PI);if(o<=.02||abs(x-640)<230&&y<760)continue;g.save();fade(o);hongCau(x,y,.42,{liem:0,look:[.3,-.2],cuoi:1,rot:.3*sin(s.t+i)});g.restore()}motes(26,{c:'#fff6c4',r:6,a:.7*ng});done()},

'some-letters'(s){const u=s.at('uncap the pen'),n=smooth((s.t-u+.1)/.3),di=smooth((s.t-u-.45)/1.0);
  const z0=lerp(0,.9,smooth(s.t/5.5));{const u0=inOut((s.t-.2)/(u-.5));camera(lerp(lerp(800,960,u0),1010,di),lerp(430,540,u0),lerp(1.65,1.03,u0)+.05*di)}const L=[[3,-1],[5,2],[7,-3],[4,1]],P0=dongChu(z0,{hz:270});L.forEach(([r,j],i)=>{const[x,y,k,z]=P0(r),X=x+j*k,v=outBack((s.t-.35-.28*i)/.4);if(v<=0||z<.4)return;glow(X,y-k*.1,k*1.1*v,'#ffd257',.95);poly([[X-k*.36,y],[X-k*.8,y-1200],[X+k*.8,y-1200],[X+k*.36,y]],vgrad(y-1000,y,'#ffe27a00','#ffe27a88'));oval(X,y+k*.06,k*.62*v,k*.30*v,VANG2);oval(X,y+k*.03,k*.54*v,k*.25*v,'#fff6d0');oChu(X,y-k*.26-6*sin(s.t*3+i),k*.66*v,'T',{kieu:i===0?'sai':'sai'})});
  const bx=lerp(1480,1130,di),by=lerp(700,640,di),bs=lerp(1.75,1.35,di);but(bx,by,bs,{dir:-1,nap:1-n,khan:'#35d6c0',buoc:di>0&&di<1?s.t*2.6:0,look:[.8,.2],smile:1,open:n>0&&di<.3?.5:0,lh:[-100,20],rh:n<1&&s.t>u-.5?[62,-150-20*n]:[116,30]});if(n>0){const t=s.t-u;at(bx+60+560*t,by-300-460*t+900*t*t,t*7,bs);path('M-70 40C-70-40-46-94 0-94C46-94 70-40 70 40Z',DO2);box(-74,26,148,20,VANG,9);done();burst(bx,by-190,t,{n:20,r:280,c:['#fff','#ffe27a',DO]})}done()},

'page-one'(s){const l=s.at('Pull the lamp'),b=s.at('Turn back'),e=s.at('to page one');
  // pha 1: đi từng chữ một, soi từng chữ một
  const A=()=>{const x=-200+s.t*150;camera(760+s.t*110,600,1.12+.03*s.t);bg('#2a3a9a','#5a5ac8','#ffb0a0');for(let i=0;i<5;i++){g.save();fade(.2);oval(i*520-100,220+90*(i%2),260,60,'#fff');g.restore()}for(let r=1;r>=0;r--)for(let i=0;i<22;i++){const X=i*(r?190:330)-400,y=r?690:930,q=chu4(i*3+r*40);box(X-(r?90:158),y-(r?90:150),r?180:316,900,r?'#4a4ab0':'#e8d3a4',r?20:30);if(!r)box(X-158,y-150,316,40,'#fff6e2',30);g.save();fade(r?.35:1);g.drawImage(chuIn(q,r?'#8a9af0':mix(CHM[q],MUC,.35)),X-(r?70:120),y-(r?70:112),r?140:240,r?140:240);g.restore()}
    const bx=860+s.t*110,by=780-1.15*200;but(bx,by-10+0,1.15,{khan:'#35d6c0',buoc:s.t*.7,look:[.5,.9],smile:.5,rh:[112,70],lid:.12});const lx=bx+170,ly=870;kinhLup(lx,ly,120,2.6,()=>{dot(0,0,120,'#fff6e2');const i=round((lx+400)/330),q=chu4(i*3);g.drawImage(chuIn(q,CHM[q]),i*330-400-lx-190,-140,380,340)});done()};
  const k=smooth((s.t-l+.1)/.8),lui=clamp((s.t-b+.15)/(e-b+.75)),z=smooth((s.t-b)/1.6);const B=()=>{camera(lerp(960,960,z),lerp(560,610,z),lerp(1.0,1.2,z));bg('#101846','#22306f','#4a3a8a');for(let i=0;i<5;i++)keSach(-60+i*430,-80,'pg'+i%3,420,640,{seed:i%3*19+2,hang:4,go:'#0d1440',bang:['#1f2c70','#2a3a8c','#18235c','#33459c']});box(-900,720,3800,900,'#7a3f2a');box(-900,720,3800,18,'#c97a4a');for(let i=0;i<6;i++)box(rand(i)*1700-60,790+i*52,320,7,'#5a2a1c55',3);
  // chồng sách khổng lồ mở trên bàn, trang lật ngược về đầu
  const nhanh=lui>0&&lui<1,dem=pow(lui,.8)*3,lat=nhanh?1-frac(dem):0;const day=lerp(1,.05,lui);for(let i=0;i<7;i++){box(960-690,985-i*13*day,680,14,i%2?KEM3:KEM2,4);box(970,985-i*13*(1.05-day),680,14,i%2?KEM3:KEM2,4)}glow(960,700,760,'#ffdf8a',.35+.45*k);sachMo(960,1000,680,{h:470,lat,chuTrang:lui<1?1:0,seed:floor(dem)*3});
  if(nhanh)for(let i=0;i<9;i++){const q=frac(s.t*1.5+i/9),a=PI*(1-q);to(960-cos(a)*lerp(500,820,rand(i)),640-sin(a)*lerp(300,520,rand(i+3)),170,q*7+i,{seed:i,h:1.2,a:sin(q*PI)})}
  if(lui>=1){const q=outBack((s.t-e-.65)/.4);if(q>0){at(620,760,.0,q);text(0,0,'1',250,{c:DO2,w:900});done();for(let r=0;r<5;r++)for(let i=0;i<7;i++){const v=clamp((s.t-e-.75-.02*(r*7+i))/.1);if(v>0){g.save();fade(v);const c=chu4(r*7+i+3);g.drawImage(chuIn(c,mix(CHM[c],MUC,.4)),1050+i*74,610+r*64-10*sin(i/6*PI),62,62);g.restore()}}}}
  // đèn được kéo lại gần
  const x=lerp(1660,1470,k);at(x,0);denBan(0,760,1.5*1,1);done();if(k<1||s.t<l+1.2){const o=1-smooth((s.t-l-1.0)/.5);tayBan(x+130+400*(1-o),930+500*(1-o),1.1,-.5,{dang:'cam',dir:-1})}
  const dv=outCubic((s.t-e+.2)/1.0);if(dv>0)dom(lerp(200,430,dv),lerp(120,450,dv),1.0,{look:[.4,.9],glow:1,smile:1});done()};
  doi((s.t-l+.45)/.5,A,B,'doc')},

'bookmark'(s){const b=s.at('Tonight'),ngu=smooth((s.t-b+1.2)/.8);
  // pha 1: nhìn thẳng từ trên xuống, bàn tay đặt bút vào gáy sách
  const A=()=>{const v=outCubic((s.t-.15)/1.1),o=smooth((s.t-1.5)/.7);camera(960,540,lerp(1.18,1.0,smooth(s.t/3)));bg('#3a1f3a');box(40,20,1840,1100,'#7d0f33',40);for(let i=3;i>=0;i--)box(80-i*10,40+i*4,1760+i*20,1010,i%2?KEM3:KEM,14);const im=layer('trangmo',1760,1000,()=>{for(const d of[0,1])for(let r=0;r<9;r++)for(let i=0;i<7;i++){const c=chu4(r*11+i+d*70);g.drawImage(chuIn(c,mix(CHM[c],MUC,.45)),(d?1000:60)+i*102,40+r*106,84,84)}});g.drawImage(im,80,40);box(800,40,160,1010,hgrad(800,960,'#7a4a1a00','#7a4a1a66'));box(960,40,160,1010,hgrad(960,1120,'#7a4a1a66','#7a4a1a00'));
    // chữ T đỏ ngày nào vẫn nằm ở trang bên
    glow(1390,520,150+16*sin(s.t*2),'#ffd257',.8);oChu(1390,510,96,'T',{kieu:'sai'});const y=lerp(-520,470,v);oval(975,y+20,130*v,330*v,'#5a2a1444');but(960,y,1.75,{san:0,khan:'#35d6c0',bay:.5,look:[.1,-.2],smile:.8,lid:ngu*.5,shut:ngu>.8?1:undefined,rot:.04*(1-v)});tayBan(1090+500*o,y+150-lerp(0,900,o),1.5,-2.5,{dang:'cam'});done()};
  // pha 2: rạng sáng, cuốn sách khép trên bàn; bút ngủ giữa hai trang, khăn thả dài làm dải đánh dấu
  const B=()=>{const t=s.t-b,z=smooth(t/4.6);camera(960,lerp(400,540,z),lerp(1.55,1.0,z));bg('#3a2f8a','#c25a9a','#ffb07a','#ffe0a0');sun(1500,560+(1-z)*90,120);for(let i=0;i<3;i++)cloud(300+i*620+s.t*8,170+60*(i%2),.8,'#ffd0c0');for(let i=0;i<16;i++){const h=150+230*rand(i+4);box(i*130-60,780-h,112,h+60,'#5a3a8a');for(let j=0;j<6;j++)if(rand(i*9+j)<.4)box(i*130-40+(j%3)*30,800-h+floor(j/3)*50,14,20,'#ffe0a0',2)}
    box(-60,-60,46+60,1000,'#22184f');box(1888,-60,100,1000,'#22184f');box(-60,-60,2100,86,'#22184f');box(930,-60,26,840,'#22184f');box(-60,760,2100,60,'#33246a');box(-60,820,2100,400,'#8a4630');box(-60,820,2100,18,'#ffb07a');
    denBan(360,900,1.15,0);path('M1500 830H1650L1636 940H1514Z','#fff3dc');ring(1660,880,34,'#fff3dc',14);oval(1575,830,75,15,'#5a2a1a');
    // cuốn sách dựng
    oval(980,950,430,36,'#3a142a88');box(680,300,600,640,'#5a0f22',22);box(700,316,590,610,KEM2,10);for(let i=0;i<9;i++)line(1210+i*9,322,1210+i*9,920,KEM3,3);
    glow(960,330,300+20*sin(s.t*2),'#ffd257',.7);const th=6*sin(s.t*1.6);but(960,250+th*.5,1.35,{khan:null,san:0,chan:0,look:[0,.4],shut:1,smile:.8,lh:[-70,60],rh:[70,60],bep:.1*sin(s.t*1.6)});
    box(660,360,560,590,'#3d0a1a',22);box(650,350,560,590,'#b51a3c',22);box(650,350,60,590,'#7d0f33',18);box(740,400,430,490,'#d9375a',14);box(752,412,406,466,'#b51a3c',10);at(955,650);soi(u=>[-170+u*340,0],{n:60,r:60,vong:2.6,ph:s.t*.5,w:16,c1:VANG,c2:'#ffe9b0',mau:0});done();
    // dải khăn làm ruy băng
    const X=u=>1090+26*sin(u*4+s.t*1.4)*u,Y=u=>340+u*560;g.beginPath();for(let i=0;i<=20;i++)i?g.lineTo(X(i/20),Y(i/20)):g.moveTo(X(0),Y(0));pen(dark('#35d6c0',.25),76);g.beginPath();for(let i=0;i<=20;i++)i?g.lineTo(X(i/20)-3,Y(i/20)):g.moveTo(X(0)-3,Y(0));pen('#35d6c0',66);for(let i=0;i<8;i++)oChu(X((i+.6)/8.6)-3,Y((i+.6)/8.6),52,chu4(i*2+40));glow(X(1)-3,Y(1)+26,150+18*sin(s.t*2),'#ffd257',.85);oChu(X(1)-3,Y(1)+26,92,'T',{kieu:'sai',rot:.06*sin(s.t*1.4)});
    for(let i=0;i<3;i++){const q=frac(s.t*.33+i/3);g.save();fade(sin(q*PI));text(1100+130*q+12*i,210-190*q,'z',46+44*q,{c:'#ffffff',w:900,qa:false});g.restore()}motes(22,{c:'#fff2c4',r:6,a:.6});done()};
  doi((s.t-b+.45)/.7,A,B,'doc')}
});
function matTrangTron(x,y,r){glow(x,y,r*2.6,'#ffe9b8',.4);dot(x,y,r,'#fff2d0');dot(x-r*.3,y-r*.2,r*.18,'#e8d4a0');dot(x+r*.35,y+r*.3,r*.24,'#e8d4a0')}

})();
