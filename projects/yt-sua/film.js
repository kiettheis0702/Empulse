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
// ---------- YT-SUA: kem sữa, bạc hà, đất nung. Vật chủ đạo của phim ----------
const KEM='#fff3dc',KEM2='#f3d9b1',DAT='#c8553d',DAT2='#e58a58',DATT='#7d2c33',NAU='#3b1a26',BH='#8fe3c4',BH2='#35b09a',BHT='#12606a',VANG='#ffc95c';
// chu kỳ an toàn: mốc âm không làm hỏng chỉ số
const dem=(x,n)=>{x=floor(x);return((x%n)+n)%n};
// xoắn ốc khắc gốm (hoa văn băng tuyến của người trồng trọt đầu tiên ở Trung Âu): dấu nhận diện của phim
function xoan(x,y,r,c,w=6,vong=2.3,rot=0,p=1){g.beginPath();const n=floor(44*p);for(let i=0;i<=n;i++){const k=i/44,a=rot+k*vong*TAU,q=r*k;i?g.lineTo(x+cos(a)*q,y+sin(a)*q):g.moveTo(x,y)}pen(c,w)}
function rang(x0,x1,y,h,n,c){const w=(x1-x0)/n;g.beginPath();for(let i=0;i<n;i++){g.moveTo(x0+i*w,y);g.lineTo(x0+(i+.5)*w,y-h);g.lineTo(x0+(i+1)*w,y)}fill(c)}
// đồi có đường chỉ khâu
function doiKhau(y,c,o={}){const {amp=50,wl=420,ph=0,dx=0,ch=lite(c,.16),n=5,b=34,dash=[26,20]}=o,f=x=>y+amp*sin((x+dx)/wl+ph)+amp*.45*sin((x+dx)/wl*2.3+ph*2);g.beginPath();g.moveTo(-60,H+80);for(let x=-60;x<=W+60;x+=40)g.lineTo(x,f(x));g.lineTo(W+60,H+80);g.closePath();fill(c);
  if(n){g.save();g.setLineDash(dash);g.lineDashOffset=dx;for(let j=1;j<=n;j++){g.beginPath();for(let x=-60;x<=W+60;x+=40){const v=f(x)+j*b*(1+j*.12);x===-60?g.moveTo(x,v):g.lineTo(x,v)}pen(alpha(ch,.75-.1*j),5)}g.restore()}return f}
function cayLa(x,y,s,c,o={}){const {tr='#5a2a35',sw=.03,seed=0}=o;at(x,y,sw*sin(T*1.1+seed),s);path('M-10 0L-5-150H5L10 0Z',tr);path('M0-60C-92-120-86-260 0-350C86-260 92-120 0-60Z',c);path('M0-60C46-150 44-260 0-350C86-260 92-120 0-60Z',dark(c,.18));line(0,-60,0,-310,alpha(KEM,.4),5);for(let i=0;i<4;i++)for(const d of[-1,1])curve(0,-104-i*50,d*24,-122-i*50,d*(48-i*7),-150-i*46,alpha(KEM,.4),4);done()}
// ---------- nhà đất mái rạ ----------
function nhaDat(x,y,s,o={}){const {tuong=DAT2,mai='#e9b35a',key='a',den=1,v=0}=o;at(x,y,0,s);const nm='nha'+key+v+den;
  g.drawImage(layer(nm,1200,960,()=>{g.scale(2,2);g.translate(300,470);
    path('M-190 0L-176-190Q0-226 176-190L190 0Z',tuong);path('M60-214Q130-206 176-190L190 0H90Q96-110 60-214Z',dark(tuong,.2));
    for(let i=0;i<14;i++)oval(-170+rand(i+v)*330,-20-rand(i*3+v)*150,14*rand(i+4)+5,4,alpha(dark(tuong,.35),.4));
    g.save();g.globalAlpha=.9;rang(-182,182,-6,20,18,KEM);g.restore();line(-184,-2,184,-2,KEM,5);
    xoan(-112,-92,34,KEM,6,2.2);xoan(122,-92,30,KEM2,6,2.2,PI);
    path('M-46 0V-104Q0-150 46-104V0Z',NAU);if(den){path('M-36 0V-100Q0-138 36-100V0Z','#ffb23f');path('M-36 0V-60Q0-96 36-60V0Z','#ffe08a')}else path('M-36 0V-100Q0-138 36-100V0Z','#4a2436');path('M-54 0V-108Q0-160 54-108V0H44V-102Q0-146-44-102V0Z',dark(tuong,.38));
    // mái rạ từng lớp
    const L=[['M-262-150Q-150-226-96-330H96Q150-226 262-150Q130-206 0-206Q-130-206-262-150Z',dark(mai,.2)],['M-216-196Q-130-262-86-346H86Q130-262 216-196Q110-246 0-246Q-110-246-216-196Z',mai],['M-166-256Q-104-310-68-376H68Q104-310 166-256Q84-296 0-296Q-84-296-166-256Z',lite(mai,.16)],['M-112-314Q-70-356-40-412H40Q70-356 112-314Q56-342 0-342Q-56-342-112-314Z',lite(mai,.32)]];
    L.forEach(([d,c],j)=>{path(d,c);const w=[262,216,166,112][j],yy=[-150,-196,-256,-314][j];for(let i=0;i<13;i++){const u=-1+i/6;line(u*w*.97,yy-(1-u*u)*50-2,u*w*.72,yy-(1-u*u)*50-44,alpha(dark(mai,.4),.45),4)}});
    line(-34,-392,26,-448,'#6b3a2e',12);line(34,-392,-26,-448,'#6b3a2e',12)}),-300,-470,600,480);
  if(o.khoi)smoke(0,-440,{n:7,h:260,w:26,c:o.khoi,sp:.12,lean:70});if(den)glow(0,-40,150,'#ffb23f',.35+.05*sin(T*3+x));done()}
// ---------- bụi cây có mắt ----------
function buiCay(x,y,s,o={}){const {rung=0,mat=0,c='#1f8f7c',key='b',seed=1,t=T,nhin=[0,0]}=o;const r=rung*.035*sin(t*38+seed);
  const ve=(n,cao,cc,sd)=>layer(n,900,700,()=>{g.translate(450,640);const vom=u=>cao*sqrt(max(0,1-u*u));
     for(let v=0;v<4;v++){const nn=9-v;for(let i=0;i<nn;i++){const u=(-1+2*(i+.5)/nn)*(1-v*.06),yy=-vom(u)*(1-v*.27)+34,q=72+20*rand(sd+i*3+v*7);dot(u*318,min(-24,yy),q,v===0?dark(cc,.2):v===1?dark(cc,.08):v===2?cc:lite(cc,.07))}}
     for(let i=0;i<150;i++){const u=(rand(sd+i*11)*2-1)*.96,yy=-(vom(u)+20)*rand(sd+i*13)-6,a=(rand(i+sd)-.5)*2.4+u*1.1;at(u*330,yy,a,.75+.6*rand(i*3));path('M0 0Q13-20 0-44Q-13-20 0 0Z',i%4===0?lite(cc,.42):i%4===1?lite(cc,.24):i%4===2?dark(cc,.26):lite(cc,.12));done()}
     for(let i=0;i<11;i++){const u=(rand(sd+i*17)*2-1)*.85,yy=-30-rand(sd+i*19)*vom(u)*.8;dot(u*300,yy,11,'#ff7a5a');dot(u*300-3,yy-4,3.5,'#ffe0c8')}});
  at(x,y,r,s,s*(1+.02*rung*sin(t*31)));softShadow(0,4,330,34,.35);g.drawImage(ve('buiS'+key+c,420,dark(c,.28),seed+40),-450,-660);
  if(mat>0)for(let i=0;i<4;i++){const ex=-190+i*126+14*rand(i+seed),ey=-262-70*sin((i+.5)/4*PI)-26*rand(i*3+seed),k=outBack(clamp(mat*1.6-i*.18));if(k>0){at(ex,ey,0,1,k);oval(0,0,50,34,'#0d2f38');eyes(0,0,17,{gap:2.5,look:nhin,seed:i*1.3+seed,mood:.7,bc:'#0d2f38'});done()}}
  g.save();g.translate(0,26);g.rotate(-r*1.5);g.drawImage(ve('buiT'+key+c,230,c,seed),-450,-560,900,600);g.restore();done()}
// ---------- tường đá thấp ----------
function tuongDa(y,h,o={}){const {dx=0,c='#c99a86',key='t',x0=-60,x1=W+60}=o,w=1200,ve=()=>layer('tuong'+key+h,w,h+60,()=>{g.translate(0,30);box(0,6,w,h+30,dark(c,.42));const n=3,hh=h/n;for(let r=0;r<n;r++){let x=r%2?-60:0,i=0;while(x<w+80){const ww=110+90*rand(r*17+i),q=i;const k=[lite(c,.1),c,dark(c,.12),mix(c,BH2,.18)][dem(r*5+q*3,4)];g.beginPath();g.roundRect(x+4,r*hh+5+(q%2)*3,ww-9,hh-7,18);fill(k);g.beginPath();g.roundRect(x+12,r*hh+10+(q%2)*3,ww*.5,9,5);fill(alpha('#ffffff',.22));x+=ww;i++}}
      for(let i=0;i<12;i++){at(i*102+30*rand(i),2,0,1);path('M-40 6Q-30-14-8-6Q8-20 22-6Q38-10 42 6Z',i%2?BH2:lite(BH2,.2));done()}});
  const a=dem(dx,w);for(let x=-a-w;x<x1;x+=w)if(x+w>x0)g.drawImage(ve(),x,y-30)}
// ---------- CÁI CỐC: vật dẫn. Bụng tròn, một quai, mẻ một miếng ở miệng. Chất liệu đổi theo thời, vết mẻ thì không ----------
const COC=[{c:DAT,v:KEM,ten:'dat'},{c:'#d99a3e',v:'#8a5320',ten:'dong'},{c:'#a5683d',v:'#6b3a22',ten:'go'},{c:'#9fb0bd',v:'#6b7d8e',ten:'thiec'},{c:'#bfeee6',v:'#ffffff',ten:'thuytinh'},{c:'#fff6e6',v:BH2,ten:'su'}];
// gốc = giữa đáy cốc. sua 0..1 = mực sữa, nghieng = góc nghiêng (sữa giữ mặt ngang)
function coc(x,y,s=1,o={}){const {k=0,sua=.8,rot=0,mat=0,sang=0}=o,m=COC[k],kinh=k===4;at(x,y,rot,s);if(sang)glow(0,-60,190,KEM,sang);
  g.save();g.lineCap='round';g.beginPath();g.moveTo(52,-92);g.bezierCurveTo(112,-104,112,-26,50,-30);pen(dark(m.c,.22),19);g.beginPath();g.moveTo(52,-92);g.bezierCurveTo(106,-100,106,-32,50,-34);pen(m.c,11);g.restore();
  const than='M-60-124C-72-70-70-18-42 0Q0 12 42 0C70-18 72-70 60-124Z';
  oval(0,-124,60,17,kinh?'#ffffff66':dark(m.c,.42));
  if(kinh){g.save();fade(.4);path(than,m.c);g.restore()}
  if(sua>0&&(kinh||sua>.3)){const yy=lerp(-14,-118,sua);clip(()=>{kinh?g.addPath?0:0:0;g.moveTo(-60,-124);g.bezierCurveTo(-72,-70,-70,-18,-42,0);g.quadraticCurveTo(0,12,42,0);g.bezierCurveTo(70,-18,72,-70,60,-124);g.ellipse(0,-124,60,17,0,0,PI,true)},()=>{at(0,yy,-rot*.8);if(kinh)box(-120,0,240,200,'#fffaf0');oval(0,0,96,16,kinh?'#ffffff':KEM);oval(-14,-2,60,8,'#ffffff');done()})}
  if(!kinh){path(than,m.c);path('M16 8C34-20 44-70 34-110L60-124C72-70 70-18 42 0Q30 6 16 8Z',dark(m.c,.2));
    if(k===0){line(-65,-92,64,-92,m.v,4);line(-67,-34,66,-34,m.v,4);xoan(-32,-63,17,m.v,5,1.8);xoan(12,-63,17,m.v,5,1.8,PI);xoan(50,-63,13,alpha(m.v,.8),4,1.6)}
    else if(k===1){for(let i=0;i<3;i++)line(-65+i,-96+i*26,64-i,-96+i*26,m.v,4);for(let i=0;i<7;i++)dot(-52+i*17,-83,5,m.v)}
    else if(k===2){for(let i=0;i<4;i++)curve(-50+i*26,-108,-60+i*30,-60,-42+i*24,-8,m.v,4);line(-66,-88,65,-88,dark(m.c,.4),8);line(-68,-36,66,-36,dark(m.c,.4),8)}
    else if(k===3){line(-65,-100,64,-100,m.v,5);line(-60,-16,58,-16,m.v,5);path('M0-86L8-66L28-66L12-54L18-34L0-46L-18-34L-12-54L-28-66L-8-66Z',m.v)}
    else{line(-66,-78,66,-78,m.v,12);line(-67,-56,66,-56,m.v,5)}
    oval(-40,-70,8,30,'#ffffff55',.06)}else{path('M-52-112C-60-70-58-30-40-12L-30-10C-46-34-46-76-40-114Z','#ffffffaa');line(48,-104,50,-40,'#ffffff88',5);g.save();fade(.5);path(than,'#ffffff',4);g.restore()}
  g.beginPath();g.ellipse(0,-124,60,17,0,PI*.02,PI*.98);pen(kinh?'#ffffff':lite(m.c,.25),7);
  path('M-34-117L-24-96L-12-108L-4-107L-2-111Q-20-108-34-117Z',kinh?'#ffffffcc':sua>.75?KEM:dark(m.c,.42));                       // vết mẻ
  if(mat)eyes(0,-60,13,{gap:2.6});done()}
// ---------- cửa sổ bụng: đèn xưởng sáng hay tắt ----------
function keo(x,y,s,mo=.3,c='#d7eef0',rot=0){at(x,y,rot,s);for(const d of[-1,1]){at(0,0,d*mo);path(`M${d*-5} 4L${d*4}-92L${d*13} 0Z`,d>0?c:dark(c,.15));ring(d*15,34,16,'#ff7a5a',9);line(d*2,2,d*8,20,'#ff7a5a',9);done()}dot(0,2,6,NAU);done()}
function cuaBung(x,y,r,on=1,o={}){const {t=T,khung=KEM}=o;if(on>0)glow(x,y,r*2.7,'#ffe08a',.75*on);dot(x,y,r+7,dark(khung,.25));dot(x,y,r+4,khung);clip(()=>g.arc(x,y,r-1,0,TAU),()=>{
   box(x-r,y-r,2*r,2*r,vgrad(y-r,y+r,mix('#2a1830','#ffd35a',on),mix('#3b2140','#ff9f5a',on)));if(on>.02){g.save();fade(on);line(x-r,y+r*.72,x+r,y+r*.72,'#c8553d',r*.2);tho(x-r*.16,y+r*.68,r/128,{cat:.5+.5*sin(t*9),t,seed:x});g.restore()}
   if(on<.98){g.save();fade(1-on);box(x-r,y-r,r*.94,2*r,'#6b3a44');box(x+r*.06,y-r,r,2*r,'#5a2f3c');line(x-r*.6,y-r*.5,x-r*.6,y+r*.5,'#4a2436',r*.08);line(x+r*.55,y-r*.5,x+r*.55,y+r*.5,'#4a2436',r*.08);box(x-r*.42,y-r*.09,r*.84,r*.18,VANG,r*.06);g.restore()}});}

// ==== src/01-nguoi.js
// ---------- DÂN LÀNG: đầu to, mũi to, áo chuông viền răng cưa. Gốc tọa độ = chỗ chân chạm đất (hoặc chỗ ngồi) ----------
const NG={
 la:{da:'#f3ae7c',toc:'#a63a2c',ao:'#3cc0a0',vien:KEM,quan:'#1f6f74',kieu:'choi'},              // KẺ KHÁC NGƯỜI: áo bạc hà, chỏm tóc đỏ dựng
 ba:{da:'#eea27a',toc:'#efe3d2',ao:'#a63f45',vien:VANG,quan:'#5a2438',kieu:'khan',khan:'#f2b04c'},
 rau:{da:'#e2895d',toc:'#4a2230',ao:'#d9763f',vien:KEM,quan:'#5f2b36',kieu:'rau'},
 bim:{da:'#ffc296',toc:'#d98a34',ao:'#7a4a86',vien:'#ffd9a0',quan:'#43264f',kieu:'bim'},
 xoan:{da:'#b96a48',toc:'#2b1622',ao:'#f0b04a',vien:'#a63f45',quan:'#7a3a2c',kieu:'xoan'},
 hoi:{da:'#f7b48c',toc:'#8a4a34',ao:'#5f7f3f',vien:KEM,quan:'#3c4a2c',kieu:'hoi'},
 be:{da:'#ffc59c',toc:'#6b3326',ao:'#ee8f8a',vien:KEM,quan:'#8a3a4c',kieu:'be'},
 lao:{da:'#f3ae7c',toc:'#f4ead9',ao:'#3cc0a0',vien:KEM,quan:'#1f6f74',kieu:'choi',gia:1}};
function canhTay(x,y,u,v,b,ao,da,w=28){const L=max(56,hypot(u-x,v-y)/1.96),d=max(1,hypot(u-x,v-y)),a=atan2(v-y,u-x),k=clamp(d/(2*L),-1,1),q=a+b*Math.acos(k),ex=x+cos(q)*L,ey=y+sin(q)*L;g.save();g.lineCap=g.lineJoin='round';
  line(ex,ey,u,v,da,w*.72);g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.lineTo(lerp(ex,u,.42),lerp(ey,v,.42));pen(ao,w);g.lineCap='butt';line(lerp(ex,u,.42),lerp(ey,v,.42),lerp(ex,u,.6),lerp(ey,v,.6),mix(ao,KEM,.6),w+1);g.restore()}
function banTay(x,y,da,r=16,nam=0){if(nam){g.save();g.lineCap='round';for(let i=0;i<4;i++)line(x-13,y-14+i*10,x+13,y-13+i*10,i%2?da:lite(da,.07),11);for(let i=0;i<3;i++)line(x-10,y-9+i*10,x+13,y-8+i*10,dark(da,.24),2);g.restore();return}dot(x,y,r,da);g.save();fade(.35);curve(x-r*.4,y+r*.5,x,y+r*.8,x+r*.5,y+r*.4,dark(da,.5),3);g.restore()}
function dauNguoi(c,o){const {look=[.4,0],smile=.5,open=0,mood=0,shut,ria=0,tai=0,t=T,seed=0,ho=0}=o,da=tai?mix(c.da,'#a9cf8e',tai*.75):c.da,dt=dark(da,.16),K=c.kieu,h=c.toc;
  // tóc sau
  if(K==='bim'){for(const d of[-1,1]){const sw=6*sin(t*3+seed+d);g.save();g.lineCap='round';for(let i=0;i<4;i++)oval(d*(66+i*3)+sw*i*.5,-34+i*26,17-i*2,17,i%2?dark(h,.15):h);dot(d*76+sw*2,68,9,'#ee5a4a');g.restore()}oval(0,-66,76,66,h)}
  else if(K==='khan'){oval(-6,-62,78,72,c.khan);path('M-66-30Q-104-6-92 34Q-60 18-46-6Z',dark(c.khan,.2))}
  else if(K==='xoan'){for(let i=0;i<9;i++){const a=PI*.86+i/8*PI*1.28;dot(cos(a)*62,-64+sin(a)*58,28,i%2?h:lite(h,.08))}}
  else if(K==='hoi'){oval(-4,-52,74,46,h)}else if(K==='rau'){oval(0,-68,74,62,h)}else oval(-2,-66,70,62,h);
  dot(-58,-50,15,dt);dot(-57,-50,8,dark(da,.3));
  oval(4,-56,64,60,da);clip(()=>g.ellipse(4,-56,64,60,0,0,TAU),()=>{path('M30-120C90-100 90 0 24 10C60-20 60-90 30-120Z',alpha(dark(da,.4),.22))});
  g.save();fade(.55);oval(-22,-34,15,10,tai?'#8fbf7a':'#ff6f5f');oval(54,-34,11,9,tai?'#8fbf7a':'#ff6f5f');g.restore();
  const n=eyesN(16,-66,14,{look,mood,shut:shut??blink(t,seed*1.1+.4),bc:dark(h,.25)});
  if(K==='rau'||c.gia){const hh=c.gia?h:h;path('M-54-46C-58 10-24 44 14 42C52 40 70 6 64-42C52-22 34-30 16-28C-6-30-30-20-54-46Z',hh);path('M16-28C34-30 52-22 64-42C70 6 52 40 14 42C44 20 40-10 16-28Z',dark(hh,.14));for(let i=0;i<3;i++)curve(-20+i*20,4,-16+i*18,20,-8+i*14,30,dark(hh,.22),4)}
  mouth(18,-22,30,{smile,open,c:'#4a1626'});
  path('M14-62C36-60 46-44 40-34C32-24 12-26 8-38Z',dt);oval(30,-46,7,5,lite(da,.45),-.4);
  if(K==='la'||K==='choi'){for(const [a,b]of[[-14,-46],[-24,-40],[-8,-38],[50,-46],[58,-40]])dot(a,b,2.6,dark(da,.34))}
  if(ria>0){g.save();fade(ria);path('M-6-27C2-42 14-38 19-34C26-40 42-40 46-26C36-18 28-24 19-24C10-22 2-18-6-27Z','#ffffff');g.restore()}
  // tóc trước
  if(K==='choi'){path('M-60-70C-52-112-6-124 26-116C52-112 66-92 66-78C44-94 20-92-6-92C-30-90-44-84-60-70Z',h);const sw=.09*sin(t*3.1+seed);at(6,-108,sw);path('M-18 6C-30-30-14-66 26-84C18-66 26-58 44-62C34-34 26-10 20 6Z',h);path('M2 4C-4-26 6-54 26-84C18-66 26-58 44-62C34-34 26-10 20 6Z',dark(h,.18));path('M-14 4C-34-14-38-36-28-52C-18-36-6-24 0 0Z',lite(h,.15));done()}
  else if(K==='khan'){path('M-64-64C-58-124 62-128 70-66C40-92-24-92-64-64Z',c.khan);path('M-64-64C-24-92 40-92 70-66L68-56C36-80-26-80-62-52Z',KEM);for(let i=0;i<7;i++)dot(-46+i*17,-72-10*sin((i+.5)/7*PI),3.4,'#a63f45');path('M-34-74Q-20-84 4-84L-4-76Q-22-76-34-68Z',h)}
  else if(K==='bim'){path('M-64-56C-64-120 66-128 68-60C50-92 18-96 2-104C-14-92-44-86-64-56Z',h);line(2,-122,2,-100,dark(h,.3),4)}
  else if(K==='xoan'){for(let i=0;i<6;i++)dot(-46+i*21,-104-9*sin(i/5*PI),20,i%2?h:lite(h,.08));path('M-54-86Q8-108 66-86L66-78Q8-98-54-78Z','#ee5a4a')}
  else if(K==='rau'){path('M-62-60C-64-126 68-130 68-64C48-84-30-92-62-60Z',h)}
  else if(K==='hoi'){path('M-58-62C-66-84-52-92-46-94C-44-78-50-66-52-50Z',h);oval(-14,-104,20,9,'#ffffff44',-.4)}
  else if(K==='be'){path('M-58-66C-56-116 60-122 64-72C40-94-20-96-58-66Z',h);for(let i=0;i<3;i++)curve(4,-112,-6+i*10,-134,-14+i*18,-146,h,8)}
  if(tai>.3){g.save();fade(tai);for(let i=0;i<2;i++){const k=frac(t*.9+i*.5+seed);oval(-44+i*96,-92+k*40,5,9,'#a8f0ff')}g.restore()}}
function eyesN(x,y,r,o){const {look,mood,shut,bc}=o;for(const d of[-1,1]){eye(x+d*r*1.55,y,r,{look,shut});const by=y-r*1.75-(mood>0?mood*7:0),q=mood<0?-mood*8:0;curve(x+d*r*1.55-r*.95,by+(d>0?q:-q*.2)+(mood>0&&d<0?mood*6:0),x+d*r*1.55,by-r*.5,x+d*r*1.55+r*.95,by+(d<0?q:-q*.2)+(mood>0&&d>0?mood*6:0),bc,6.5)}}
// pose: dung | di | chay | ngoi. lh, rh = điểm tay (gốc ở hông). cam/camT = vẽ đồ trong tay phải/trái. bung = 0..1 đèn xưởng (null = không hiện)
function dan(id,x,y,s,o={}){const c={...NG[id],...(o.c||{})},{t=T,dir=1,pose='dung',sp=1.9,lean=0,nod=0,om=0,bung=null,seed=0,tai=0,bong=1,rung=0,nay=0}=o,w=t*sp*TAU+seed*2.1,chay=pose==='chay',di=pose==='di',ngoi=pose==='ngoi',mv=chay||di;
  const A=chay?58:32,bob=chay?-abs(sin(w))*20:di?-abs(sin(w))*7:0,tho=mv?0:1.6*sin(t*2.1+seed),hip=ngoi?0:-70+bob,da=tai?mix(c.da,'#a9cf8e',tai*.7):c.da;
  at(x+(rung?rung*3*sin(t*50+seed):0),y,0,s*dir,s);if(!ngoi&&bong)softShadow(0,4,96,16,.34);
  for(const d of[-1,1]){const xa=d<0,qc=xa?dark(c.quan,.22):c.quan;let fx,fy;g.save();g.lineCap=g.lineJoin='round';
    if(ngoi){const sw=9*sin(t*2.2+d*1.2+seed);g.beginPath();g.moveTo(d*24,-8);g.lineTo(d*27+30,14);g.lineTo(d*27+28+sw*.6,62);pen(qc,30);fx=d*27+30+sw;fy=88;line(d*27+28+sw*.6,60,fx,fy,nay?qc:da,nay?26:20)}
    else{const q=w+(d>0?0:PI);fx=mv?A*cos(q):d*24;fy=mv?-max(0,-sin(q))*(chay?46:22)-8:-8;const hx=d*18,hy=hip+4,L=chay?45:41,dd=min(hypot(fx-hx,fy-hy),2*L-.5),a=atan2(fy-hy,fx-hx),b=a-Math.acos(clamp(dd/(2*L),-1,1)),kx=hx+cos(b)*L,ky=hy+sin(b)*L;line(kx,ky,fx,fy,nay?qc:da,nay?26:20);g.beginPath();g.moveTo(hx,hy);g.lineTo(kx,ky);g.lineTo(lerp(kx,fx,.35),lerp(ky,fy,.35));pen(qc,28)}
    path(`M${fx-15} ${fy+11}V${fy-8}Q${fx} ${fy-14} ${fx+13} ${fy-7}Q${fx+32} ${fy-2} ${fx+30} ${fy+11}Z`,nay?(xa?'#d9d3e4':'#fffaf0'):xa?'#4a2230':'#5f2b34');g.restore()}
  at(0,hip,lean,1,1+tho*.004);const L=o.lh||(om?[-16+3*sin(t*9),-62]:mv?[-58-24*sin(w),-46]:[-74,-32]),R=o.rh||(om?[24+3*sin(t*9+1),-56]:mv?[52+30*sin(w),-52]:[80,-32]);
  const truoc=om||o.lhT;if(!truoc){canhTay(-36,-124,L[0],L[1],1,dark(c.ao,.24),da);if(o.camT){g.save();g.translate(L[0],L[1]);o.camT();g.restore()}banTay(L[0],L[1],dark(da,.08))}
  path('M-62 14C-78-50-58-132-34-146Q0-158 34-146C58-132 80-50 66 14Q0 32-62 14Z',c.ao);path('M18-151C56-134 80-50 66 14Q46 22 24 24C50-40 46-112 18-151Z',dark(c.ao,.18));
  if(nay){path('M-65 0Q0 20 69 0L66 14Q0 32-62 14Z',dark(c.ao,.22));oval(0,-146,31,13,c.vien);path('M-34-34H34V-6Q0 6-34-6Z',dark(c.ao,.1));line(-10,-138,-12,-108,KEM,4);line(12,-138,14,-112,KEM,4)}
  if(!nay)path('M-66-12Q0 8 70-12L66 14Q0 32-62 14Z',c.vien);if(!nay)clip(()=>{poly2([[-70,-14],[74,-14],[70,34],[-66,34]])},()=>{for(let i=0;i<9;i++){const u=-60+i*15.5,yy=13+8*sin((i+.5)/9*PI);poly([[u-7,yy+4],[u,yy-13],[u+7,yy+4]],dark(c.ao,.12))}});
  if(!nay)path('M-30-147L2-104L34-147L24-150L2-122L-20-150Z',c.vien);
  if(bung!=null)cuaBung(4,-62,38,bung,{t});else if(!nay){path('M-71-40Q0-22 74-40L74-28Q0-8-71-28Z',dark(c.quan,.1));path('M-6-27h22v16h-22z',VANG)}
  if(om){for(let i=0;i<2;i++){const k=frac(t*1.4+i*.5+seed);g.save();fade((1-k)*.8);curve(-20+i*60-(8+k*16),-96-k*8,-20+i*60,-110-k*20,-12+i*60+(8+k*16),-96-k*8,KEM,4);g.restore()}}
  at(2,-146+tho,nod);dauNguoi(c,{...o,t,seed,tai});done();
  if(truoc){canhTay(-38,-122,L[0],L[1],1,dark(c.ao,.14),da);if(o.camT){g.save();g.translate(L[0],L[1]);o.camT();g.restore()}banTay(L[0],L[1],da,16,o.camT)}
  canhTay(38,-122,R[0],R[1],o.rb??(R[1]<-72?1:-1),c.ao,da);if(o.cam){g.save();g.translate(R[0],R[1]);o.cam();g.restore()}banTay(R[0],R[1],da,16,o.cam);
  done();done()}
// ---------- bò làng: sừng cong hình đàn lia ----------
function bo(x,y,s,o={}){const {c='#a5512f',t=T,dir=1,di=0,gay=0,bung=null,look=[.3,.2],cui=0,open=0,seed=0,smile=.4}=o,dt=dark(c,.24),w=t*1.2*TAU+seed;at(x,y,0,s*dir,s);softShadow(0,6,230,26,.35);
  for(const [lx,xa,p]of[[-120,1,0],[96,1,PI],[-86,0,PI],[128,0,0]]){const f=di?26*cos(w+p):0,l=di?-max(0,-sin(w+p))*20:0;g.save();g.lineCap='round';line(lx,-120,lx+f*.4,-64,xa?dt:c,40);line(lx+f*.4,-64,lx+f,-20+l,xa?dt:c,28);box(lx+f-17,-24+l,36,24,NAU,6);g.restore()}
  const sw=18*sin(t*1.7+seed);g.save();g.lineCap='round';curve(-176,-210,-226,-180,-214+sw,-104,dt,11);oval(-214+sw*1.1,-92,12,24,NAU);g.restore();
  const g1=gay?14:0;path(`M-186-206C-190-256-130-262-60-${246-g1}C0-${240-g1} 70-262 140-252C186-240 186-130 150-112C80-${84+g1*3} -80-${84+g1*3} -150-108C-184-120-184-170-186-206Z`,c);path('M-172-140C-100-104 90-104 172-150C172-120 160-114 150-110C80-86-80-86-150-108C-164-116-170-126-172-140Z',dt);
  path('M-110-246C-60-262-30-230-52-196C-80-160-130-180-128-214Z',KEM);path('M20-250C60-256 84-226 60-206C34-190 6-214 20-250Z',KEM);
  if(gay){for(let i=0;i<4;i++)curve(10+i*26,-218,0+i*26,-170,14+i*26,-128,alpha(dt,.8),7);curve(-150,-228,-130,-216,-112,-232,alpha(dt,.8),6)}
  path('M-64-100Q-52-62-30-66Q-8-62 2-102Z','#ffb3a0');for(let i=0;i<3;i++)box(-52+i*17,-74,9,20,'#ff9484',4);
  if(bung!=null)cuaBung(20,-166,50,bung,{t});
  at(150,-222,cui+.03*sin(t*1.9+seed));path('M-30-26C-10-60 30-66 60-46L84 40C60 60 10 40-24 20Z',c);
  g.save();g.lineCap='round';for(const d of[-1,1]){g.beginPath();g.moveTo(62+d*24,-56);g.bezierCurveTo(62+d*92,-70,62+d*74,-140,62+d*36,-168);pen(d<0?'#e9d3ac':KEM,17);g.beginPath();g.moveTo(62+d*50,-140);g.quadraticCurveTo(62+d*48,-156,62+d*36,-168);pen(NAU,12)}g.restore();
  at(62,-30);for(const d of[-1,1]){at(d*50,-6,d*(.35+.12*sin(t*2.6+d)));oval(d*22,0,30,14,dt);oval(d*22,2,19,7,'#ffb3a0');done()}
  path('M-48-30C-46-62 46-62 48-30C50 10 40 50 34 78C24 104-24 104-34 78C-40 50-50 10-48-30Z',c);path('M-14-52C-8-20-14 20-20 50H20C14 20 8-20 14-52Z',KEM);path('M-40 62C-46 104-22 118 0 118C22 118 46 104 40 62C20 44-20 44-40 62Z','#ffc6ae');oval(-16,82,6,8,NAU);oval(16,82,6,8,NAU);mouth(0,100,30,{smile,open,c:NAU});
  eyes(0,4,14,{gap:4.1,look,seed,bc:NAU,mood:o.mood||0});path('M-20-52Q0-26 20-52Q10-70 0-62Q-10-70-20-52Z',dt);xoan(0,-34,9,DAT2,4,1.6);done();done();done()}
// ---------- BÌNH GỐM KỂ CHUYỆN: dải tranh quay quanh thân. ve(u0) vẽ tranh trong khung rộng 1100, cao 260, gốc giữa ----------
function binhGom(x,y,s,o={}){const {ve,c=DAT2,xoay=0,vo=0,day=1}=o;at(x,y,0,s);softShadow(0,392,300,40,.5);
  const than=()=>{g.moveTo(-130,-360);g.bezierCurveTo(-150,-300,-330,-250,-380,-60);g.bezierCurveTo(-410,130,-230,330,-150,390);g.lineTo(150,390);g.bezierCurveTo(230,330,410,130,380,-60);g.bezierCurveTo(330,-250,150,-300,130,-360);g.closePath()};
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*122,-330);g.bezierCurveTo(d*300,-400,d*360,-240,d*300,-190);pen(dark(c,.3),44);g.beginPath();g.moveTo(d*122,-330);g.bezierCurveTo(d*290,-388,d*346,-250,d*298,-196);pen(d<0?lite(c,.1):dark(c,.12),26)}
  oval(0,-366,146,30,dark(c,.45));clip(than,()=>{box(-420,-400,840,820,c);
    // vành trên
    for(let i=0;i<22;i++){const a=frac(i/22+xoay*.5)*2-1,px=sin(a*PI/2);line(px*150-4,-330,px*160,-286,NAU,8*cos(a*PI/2)+1)}line(-300,-276,300,-276,NAU,9);
    for(let i=0;i<14;i++){const a=(frac(i/14+xoay*.5)*2-1)*PI/2,k=cos(a);at(sin(a)*318,-222,0,max(.05,k),1);xoan(0,0,32,NAU,8,2);done()}
    box(-420,-170,840,300,KEM);line(-420,-170,420,-170,NAU,12);line(-420,130,420,130,NAU,12);
    if(ve){g.save();g.beginPath();g.rect(-420,-164,840,288);g.clip();g.translate(0,-20);ve();g.restore()}
    for(let i=0;i<20;i++){const a=(frac(i/20+xoay*.5)*2-1)*PI/2,k=cos(a),px=sin(a)*350;poly([[px-34*k,196],[px,146],[px+34*k,196]],NAU)}line(-420,204,420,204,NAU,8);line(-420,226,420,226,NAU,5);
    for(let i=0;i<12;i++){const a=(frac(i/12+xoay*.5)*2-1)*PI/2,k=cos(a),px=sin(a);poly([[px*270-30*k,240],[px*270+30*k,240],[px*160,386]],i%2?DATT:dark(c,.25))}
    g.save();g.globalCompositeOperation='multiply';box(-420,-400,840,820,hgrad(-400,400,'#a86a5a','#fff6ea','#ffffff','#e0a78e','#8f4a48'));g.restore();
    oval(-230,-60,26,130,'#ffffff3a',.12)});
  path('M-146-372Q0-336 146-372Q146-352 132-346Q0-316-132-346Q-146-352-146-372Z',lite(c,.12));done()}
// hình vẽ kiểu gốm đen: nét nâu trên nền kem
function hinhGom(kieu,x,y,s,o={}){const {c=NAU,t=T,seed=0,dir=1,bung=null}=o;at(x,y,0,s*dir,s);g.lineCap=g.lineJoin='round';
  if(kieu==='chay'){const w=t*9+seed;at(0,-abs(sin(w))*6);line(-6,-40,-34*cos(w),-2,c,9);line(-6,-40,34*cos(w),-2,c,9);path('M-24-34L-8-98H14L26-34Z',c);line(10,-90,26,-64,c,8);line(26,-64,2,-58,c,8);line(-6,-90,-20,-66,c,8);line(-20,-66,0,-56,c,8);dot(12,-116,18,c);path('M26-120l14 7l-14 6z',c);dot(16,-120,4,KEM);line(-20,-46,20,-46,KEM,3);done()}
  else if(kieu==='ngoi'){path('M-24-34L-10-98H12L26-34Z',c);line(14,-36,34,-32,c,10);line(34,-32,32,0,c,9);line(8,-90,34,-76,c,8);line(34,-76,40,-96,c,8);path('M32-116h22l-4 22h-14z',c);dot(8,-116,18,c);path('M22-120l12 6l-12 6z',c);path('M4-130Q-2-156 22-160Q12-148 18-132Z',c);dot(12,-120,4,KEM);line(-20,-46,22,-46,KEM,3)}
  else if(kieu==='dung'){line(-10,-36,-12,-2,c,10);line(10,-36,12,-2,c,10);path('M-26-32L-12-98H12L26-32Z',c);line(-10,-90,-30,-60,c,8);line(10,-90,30,-60,c,8);dot(0,-116,18,c);path('M12-120l14 6l-14 6z',c);dot(6,-120,4,KEM);line(-20,-46,20,-46,KEM,3)}
  else if(kieu==='nha'){path('M-52 0V-54H52V0Z',c);path('M-74-48L-24-112H24L74-48Z',c);path('M-12 0V-30Q0-42 12-30V0Z',KEM);for(let i=0;i<3;i++)line(-50+i*10,-62-i*14,50-i*10,-62-i*14,KEM,3)}
  else if(kieu==='bui'){for(let i=0;i<7;i++){const a=PI+i/6*PI;at(cos(a)*16,-10,a+PI/2);path('M0 0Q18-40 0-84Q-18-40 0 0Z',c);line(0,-10,0,-66,KEM,3);done()}}
  else if(kieu==='bo'){path('M-60-66C-20-78 20-74 54-70L58-30L46-30V0H34V-28H-36V0H-48V-30C-62-34-64-50-60-66Z',c);path('M48-72L76-78L88-54L76-46L54-52Z',c);curve(66,-78,52,-104,70,-114,c,6);curve(76,-76,96,-98,80,-114,c,6);curve(-60,-62,-76,-46,-70,-22,c,5);dot(72,-66,3.4,KEM);line(-40,-52,36,-52,KEM,3)}
  if(bung!=null&&bung>0){glow(0,-66,34,'#ff9a2a',.9*bung);dot(0,-66,11*bung,VANG)}done()}

// ==== src/02-ruot.js
// ---------- XƯỞNG CẮT ĐƯỜNG trong ruột non ----------
const XS={nen:['#ffd9b8','#ff9f8c','#e2606e'],sau:'#f0817c',giua:'#ff9c8a',truoc:'#ffb59a',vien:'#fff0d8'},XT={nen:['#2b2550','#3a2a5c','#241a44'],sau:'#3f3468',giua:'#4c3d78',truoc:'#5a4888',vien:'#8a78b8'};
const mauX=(k,s)=>mix(XT[k],XS[k],s);
// viên đường: hồng = galactose, vàng = glucose
function duong(x,y,r,k,o={}){const c=k?'#ffc638':'#ff7fa6',{rot=0,look=[0,0],smile=.7,open=0,mood=0,seed=0,mat=1}=o;at(x,y,rot,r/50);const lg=(q)=>{g.beginPath();for(let i=0;i<6;i++){const a=PI/6+i*PI/3;const px=cos(a)*q,py=sin(a)*q;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()};
  g.lineJoin='round';lg(42);g.strokeStyle=dark(c,.26);g.lineWidth=18;g.stroke();fill(dark(c,.26));g.save();g.translate(-3,-4);lg(38);g.strokeStyle=c;g.lineWidth=14;g.stroke();fill(c);g.restore();path('M-30-22L-4-38L14-30L-22-8Z',alpha('#ffffff',.5));dot(-30,2,4,'#ffffffaa');
  if(mat){eyes(2,-4,9.5,{gap:2.7,look,mood,seed:seed+x*.003,bc:NAU});mouth(2,15,17,{smile,open,c:NAU})}done()}
// cặp đường nắm tay = lactose. mo 0..1 = đã tách
function cap(x,y,s,o={}){const {rot=0,mo=0,t=T,seed=0,look=[.2,0],mood=0,open=0,smile=.7,day=1}=o,d=62+mo*70,nh=mo?0:4*sin(t*4+seed);at(x,y,rot,s);
  if(day){g.save();g.lineCap='round';for(const e of[-1,1])curve(e*(d+40),6,e*(d+66),24+nh,e*(d+62),-10-6*sin(t*5+seed+e),e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),9);
    if(mo<.04){curve(-d+36,14,-14,34+nh,2,18+nh,dark('#ff7fa6',.26),11);curve(d-36,14,16,34+nh,-2,18+nh,dark('#ffc638',.26),11);dot(-6,20+nh,11,'#ff7fa6');dot(7,20+nh,11,'#ffc638')}
    else for(const e of[-1,1]){curve(e*(d-36),12,e*(d-56),24,e*(d-58),-8,e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),11);dot(e*(d-58),-10,10,e<0?'#ff7fa6':'#ffc638')}g.restore()}
  duong(-d,nh*.5,50,0,{rot:-.08+.05*sin(t*3+seed),look:mo?[-.3,0]:look,mood,open,smile,seed});duong(d,-nh*.5,50,1,{rot:.08+.05*sin(t*3+seed+1),look:mo?[.3,0]:[-look[0]*.4,look[1]],mood,open,smile,seed:seed+1});done()}
// THỢ CẮT = lactase. cat 0..1 = kéo khép. Gốc = chân
function tho(x,y,s,o={}){const {t=T,dir=1,cat=.35,cx=96,cy=-86,kr=PI/2,mu=1,rau=0,look=[.6,0],smile=.8,open=0,mood=0,seed=0,keoCo=1,nh=0,met=0,rh,lh,di=0,sang=1}=o,c=mix('#2f7f80','#7fe6c6',.25+.75*sang),dt=dark(c,.24),w=t*9+seed;at(x,y-nh,.03*sin(t*2+seed),s*dir,s);if(nh<4)softShadow(0,2,60,11,.3);
  for(const d of[-1,1]){const f=di?20*cos(w+(d>0?0:PI)):0,l=di?-max(0,-sin(w+(d>0?0:PI)))*14:0;line(d*18,-36,d*18+f,-8+l,dt,15);path(`M${d*18+f-12} ${l}v-10q14-8 26 2q6 4 4 8z`,NAU)}
  const L=lh||(keoCo?[cx-34,cy+22]:[-58,-44+4*sin(t*3)]),R=rh||(keoCo?[cx-20,cy-2]:[58,-44+4*sin(t*3+1)]);
  path('M-52-40C-64-110-46-176 0-178C46-176 64-110 52-40C44-18-44-18-52-40Z',c);path('M14-176C52-168 62-110 52-40C46-24 20-22 4-22C40-60 40-130 14-176Z',dt);
  path('M-46-78Q0-62 48-78L46-34Q0-14-44-34Z',KEM);path('M-14-62h28v20q-14 10-28 0z',KEM2);line(-46,-78,-38,-112,KEM,6);line(48,-78,40,-112,KEM,6);
  if(rau){path('M-34-96C-38-40-10-10 6 8C24-12 44-44 40-96C20-84-14-84-34-96Z','#ffffff');for(let i=0;i<3;i++)curve(-10+i*14,-74,-6+i*10,-40,2+i*4,-12,'#d9e8e4',4)}
  eyes(8,-128,14,{gap:2.7,look,mood,seed:seed+.3,shut:met?max(met*.55,blink(t,seed)):undefined,bc:NAU});mouth(8,-98,24,{smile,open,c:NAU});oval(-28,-108,8,5,'#ff7a7a77');oval(42,-108,7,5,'#ff7a7a77');
  if(mu){path('M-46-150C-50-206 50-208 48-150Q0-166-46-150Z','#ff7a5a');path('M14-192C44-188 50-170 48-150Q34-156 20-158Q34-176 14-192Z',dark('#ff7a5a',.2));path('M20-160Q74-166 84-146Q56-142 20-148Z',dark('#ff7a5a',.3));dot(0,-196,8,KEM)}
  if(keoCo)keo(cx,cy,1.15,lerp(.62,.03,cat),'#e8fbff',kr);
  g.save();g.lineCap='round';curve(-44,-92,-58,-60,L[0],L[1],dt,15);dot(L[0],L[1],11,lite(c,.2));curve(46,-92,62,-66,R[0],R[1],c,15);dot(R[0],R[1],11,lite(c,.3));g.restore();done()}
// đèn dầu đất nung treo
function den(x,y,s,on=1,o={}){const {day=90,seed=0}=o,sw=.05*sin(T*1.6+seed);at(x,y,sw,s);line(0,0,0,day,dark(DAT,.3),6);if(on>0)glow(0,day+16,230,'#ffd35a',.75*on*(.93+.07*sin(T*9+seed)));path(`M-44 ${day+18}Q-40 ${day+58} 0 ${day+58}Q40 ${day+58} 44 ${day+18}L66 ${day+8}L48 ${day+30}Z`,DAT);path(`M-44 ${day+18}Q0 ${day+2} 44 ${day+18}Q0 ${day+32}-44 ${day+18}Z`,dark(DAT,.35));xoan(-8,day+40,10,KEM,3,1.6);
  if(on>.03){g.save();fade(on);flame(2,day+20,.5*(.6+.4*on),{seed});g.restore()}else if(o.khoi)smoke(2,day+10,{n:5,h:110,w:10,c:'#b7a6d8',sp:.3,lean:26});done()}
// cửa tròn trên vách. mo 0..1
function cuaTron(x,y,r,mo=0,s=1,o={}){dot(x,y,r+14,mix('#5b4a86',KEM,s));dot(x,y,r+4,mix('#2a1f46','#b23a4c',s));if(mo>0){dot(x,y,r,mix('#1a1230','#8e1238',s));glow(x,y,r*1.3,'#ff5a6a',.6*mo*s)}
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();for(const d of[-1,1]){box(d<0?x-r-mo*r*.9:x+mo*r*.9,y-r,r,2*r,mix('#4a3a6e',d<0?'#e58a58':'#d67848',s));line(x+d*(r*.5+mo*r*.9),y-r,x+d*(r*.5+mo*r*.9),y+r,mix('#3a2c5a','#b85c3a',s),5);dot(x+d*(9+mo*r*.9),y,5,mix('#8a78b8',VANG,s))}g.restore();if(o.bien){at(x,y,.12*sin(T*2+x));line(-16,-30,0,-44,KEM2,4);line(16,-30,0,-44,KEM2,4);box(-44,-30,88,46,'#8a4a44',8);line(-20,-20,20,6,KEM,7);line(20,-20,-20,6,KEM,7);done()}}
// một lông mao ruột: cột mềm, viền tua, có ban công. s = sáng 0..1
function longMao(x,y,w,h,c,s,o={}){const {seed=0,vien=1,vach=1}=o,b=10*sin(T*.9+seed),top=y-h;const than=()=>{g.moveTo(x-w/2,y+60);g.bezierCurveTo(x-w*.56,y-h*.4,x-w*.5+b,top+w*.2,x-w*.42+b,top+w*.18);g.bezierCurveTo(x-w*.3+b,top-w*.1,x+w*.3+b,top-w*.1,x+w*.42+b,top+w*.18);g.bezierCurveTo(x+w*.5+b,top+w*.2,x+w*.56,y-h*.4,x+w/2,y+60);g.closePath()};
  if(vien){const n=18,cv=lite(c,.35);for(let i=0;i<=n;i++){const k=i/n;for(const d of[-1,1]){const yy=lerp(top+w*.22,y+20,k),xx=x+d*w*lerp(.45,.53,k)+b*(1-k);line(xx,yy,xx+d*(13+3*sin(T*3+i)),yy-7,cv,7)}}for(let i=0;i<9;i++){const a=PI*(1.12+i/8*.76);line(x+b+cos(a)*w*.42,top+w*.24+sin(a)*w*.3,x+b+cos(a)*(w*.42+14),top+w*.24+sin(a)*(w*.3+14),cv,7)}}
  g.beginPath();than();fill(c);clip(than,()=>{box(x+w*.12+b*.5,top-40,w*.5,h+120,alpha(dark(c,.3),.45));if(vach)for(let i=0;i<floor(h/62);i++)curve(x-w*.6,top+70+i*62,x,top+88+i*62,x+w*.6,top+70+i*62,alpha(dark(c,.35),.3),4);oval(x-w*.3+b*.6,top+h*.35,w*.06,h*.22,alpha('#ffffff',.28))})}
function banCong(x,y,w,s){box(x-w/2,y,w,20,mix('#5b4a86',KEM,s),8);box(x-w/2+6,y+14,w-12,12,mix('#3a2c5a',DAT2,s),6);for(let i=0;i<4;i++)poly([[x-w/2+14+i*(w-28)/4,y+26],[x-w/2+14+(i+.5)*(w-28)/4,y+42],[x-w/2+14+(i+1)*(w-28)/4,y+26]],mix('#5b4a86',KEM,s))}
// phông xưởng: hai hàng lông mao lùi xa. s = sáng, dx = trôi ngang
function nenXuong(s,dx=0,o={}){bg(...XS.nen.map((c,i)=>mix(XT.nen[i],c,s)));if(s>.05){glow(960,380,1000,'#fff0c0',.5*s)}
  for(let i=-1;i<9;i++){const x=i*260-dem(dx*.25,260);longMao(x,1120,170,620+90*sin((i+floor(dx*.25/260))*2.1),mauX('sau',s),s,{seed:i,vien:0,vach:0})}
  g.save();g.translate(0,0);for(let i=-1;i<8;i++){const x=130+i*290-dem(dx*.25,290);g.save();g.translate(x,-60);g.scale(1,-1);longMao(0,60,190,300+80*sin((i+floor(dx*.25/290))*1.7),mauX('sau',s),s,{seed:i+9,vien:0,vach:0});g.restore()}g.restore()}
// dòng sữa
function dongSua(y,h,o={}){const {c='#fffaf0',dx=0,s=1,amp=16}=o,f=x=>y+amp*sin((x+dx)/170)+amp*.5*sin((x+dx)/83+1);g.beginPath();g.moveTo(-80,y+h);for(let x=-80;x<=W+80;x+=40)g.lineTo(x,f(x));g.lineTo(W+80,y+h);g.closePath();fill(vgrad(y,y+h,mix('#8a80b8',c,s),mix('#5f5590','#ffe9cf',s)));g.beginPath();for(let x=-80;x<=W+80;x+=40)x===-80?g.moveTo(x,f(x)+18):g.lineTo(x,f(x)+18);pen(alpha('#ffffff',.7*s+.15),8);return f}
// ---------- vi khuẩn ruột già: viên thuốc có chân, dự tiệc ----------
function khuan(x,y,s,o={}){const {c='#b6e34f',t=T,seed=0,look=[0,0],open=0,smile=.7,mood=0,mu=0,yem=0,nhay=0,tay=1,rot=0,len=46}=o,n=nhay*abs(sin(t*5.2+seed))*34;at(x,y-n,rot+nhay*.14*sin(t*5.2+seed),s,s*(1-nhay*.07*cos(t*10.4+seed*2)));const dt=dark(c,.28);
  if(tay)for(const d of[-1,1]){curve(d*40,-60,d*70,-60-nhay*30,d*(66+6*sin(t*6+seed)),-86-nhay*34*abs(sin(t*5.2+seed+d)),dt,10);line(d*18,-10,d*20,4,dt,12);oval(d*24,6,15,8,dt)}
  for(let i=0;i<5;i++)curve(-30+i*15,-2*len-34,-34+i*17+4*sin(t*7+i+seed),-2*len-48,-38+i*19+7*sin(t*7+i+seed),-2*len-60,dt,5);
  box(-44,-2*len-36,88,2*len+34,dt,44);box(-44,-2*len-38,80,2*len+30,c,40);box(-32,-2*len-20,14,len*1.1,lite(c,.45),7);for(let i=0;i<4;i++)dot(-14+i*13,-22-9*(i%2),5+2*(i%3),dark(c,.18));
  if(yem){path('M-34-42Q0-26 32-42L24-10Q0 2-26-10Z',KEM);dot(-2,-24,5,'#ff7a5a')}
  eyes(0,-len-32,15,{gap:2.5,look,mood,seed,bc:NAU});mouth(0,-len-4,28,{smile,open,c:NAU});
  if(mu){at(-2,-2*len-34,-.12);poly([[-26,0],[0,-66],[26,0]],['#ff7a5a','#8fe3c4','#ffc95c','#ff8fc0'][dem(seed,4)]);line(-15,-22,13,-26,KEM,6);dot(0,-68,9,KEM);done()}done()}
function bongKhi(x,y,r,o={}){const {c='#c8f08a',seed=0,mat=0,a=.8}=o;if(r<=0)return;g.save();fade(a);blob(x,y,r,rgrad(x-r*.3,y-r*.3,0,r*1.2,alpha('#ffffff',.55),alpha(c,.5),alpha(c,.92)),{seed,amp:.03});g.restore();ring(x,y,r*.98,alpha('#ffffff',.5),max(2,r*.03),2.6,4.4);oval(x-r*.4,y-r*.46,r*.2,r*.11,'#ffffffcc',-.7);if(mat){eyes(x,y-r*.05,r*.13,{gap:2.6,seed});mouth(x,y+r*.2,r*.26,{smile:.8,c:NAU})}}

// ==== src/03-nen.js
// ---------- PHÔNG LÀNG theo giờ ----------
const GIO={
 toi:{sky:['#0f4457','#2c8a8a','#f7cf9a','#ff9a6a'],xa:'#2f8583',xa2:'#1f6570',giua:'#a4505a',dat:'#7c3546',duong:'#d2805f',tuong:'#c29183',bui:'#1b8576',cay:'#1e6f72',cay2:'#e07a54',trang:KEM,co:'#2a9a84',den:1,mai:'#dca255',nha:'#cf6f4e',sao:.7,toi:'#1a1030'},
 dem:{sky:['#07202f','#0f4452','#1f7576','#58b39c'],xa:'#175d66',xa2:'#114852',giua:'#4e3352',dat:'#3a2440',duong:'#6e4458',tuong:'#7d6a86',bui:'#12655f',cay:'#125058',cay2:'#8a4a55',trang:'#fff6df',co:'#17766c',den:1,mai:'#9c7a5c',nha:'#80485a',sao:1,toi:'#0a0f26'},
 sang:{sky:['#7fdcc2','#c6efd2','#fff2d2','#ffd3a4'],xa:'#93d8b8',xa2:'#5fbf9f',giua:'#eda56c',dat:'#d17c50',duong:'#f6cf98',tuong:'#dfb39a',bui:'#2aa383',cay:'#35a88c',cay2:'#f08a5a',trang:'#fff7dd',co:'#4fbf94',den:0,mai:'#f0bd62',nha:'#e58a58',sao:0,toi:'#5a2a35'}};
function trangKhac(x,y,r,c){glow(x,y,r*2.6,c,.45);for(let i=0;i<3;i++){g.save();fade(.22-.05*i);g.setLineDash([22,18]);ring(x,y,r*(1.28+i*.3),c,6,T*.02*(i%2?-1:1),T*.02*(i%2?-1:1)+TAU);g.restore()}dot(x,y,r,c);g.save();fade(.3);xoan(x+r*.05,y,r*.68,'#d9a46a',r*.07,2.4,T*.01);g.restore();dot(x-r*.4,y-r*.42,r*.1,'#ffffff99')}
// dx = quãng máy đã đi (px ở lớp gần nhất). y = mép đất
function lang(p,o={}){const {dx=0,y=800,trang=[1490,210,96],nha=1,cay=1,duong=1,co=1}=o;bg(...p.sky);if(p.sao)stars({n:90,seed:3,a:p.sao*.8});if(trang)trangKhac(trang[0]-dx*.02,trang[1],trang[2],p.trang);
  clouds(4,{c:mix(p.sky[2],'#ffffff',.25),y0:120,y1:400,s:.8,seed:7,a:.4,sp:.003});
  doiKhau(y-250,p.xa,{amp:60,wl:360,dx:dx*.08,n:4});doiKhau(y-160,p.xa2,{amp:44,wl:250,ph:2,dx:dx*.16,n:3});
  if(cay)for(let i=-1;i<9;i++){const w=290,k=floor(dx*.26/w)+i,x=i*w-dem(dx*.26,w)+110*rand(k*3+1);cayLa(x,y-96+26*rand(k+5),.42+.3*rand(k*7+2),dem(k,3)?p.cay:p.cay2,{tr:dark(p.giua,.4),seed:k})}
  doiKhau(y-84,p.giua,{amp:22,wl:300,ph:1,dx:dx*.36,n:3,b:26});
  if(nha)for(let i=-1;i<5;i++){const w=620,k=floor(dx*.46/w)+i,x=i*w-dem(dx*.46,w)+170*rand(k*5+3);nhaDat(x+120,y+8,.62+.16*rand(k+9),{key:p.nha,tuong:p.nha,mai:p.mai,den:p.den,v:dem(k,3),khoi:dem(k,2)?alpha(p.sky[2],1):null})}
  datNen(p,y,dx,{duong,co})}
function datNen(p,y,dx,o={}){box(-80,y,W+160,H-y+90,vgrad(y,H+40,p.dat,dark(p.dat,.35)));if(o.co!==0)for(let i=0;i<46;i++){const w=2100/46,k=floor(dx*.8/w)+i,x=i*w-dem(dx*.8,w)-80,h=22+30*rand(k*3+4),b=5*sin(T*1.6+k);path(`M${round(x)-9} ${y+4}Q${round(x+b*.3)} ${round(y-h*.6)} ${round(x+b)} ${round(y-h)}Q${round(x+6)} ${round(y-h*.4)} ${round(x)+9} ${y+4}Z`,dem(k,3)?p.co:lite(p.co,.2))}
  if(o.duong!==0){g.beginPath();g.moveTo(-80,y+66);for(let x=-80;x<=W+80;x+=80)g.lineTo(x,y+66+8*sin((x+dx)/140));for(let x=W+80;x>=-80;x-=80)g.lineTo(x,y+204+9*sin((x+dx)/170+2));g.closePath();fill(p.duong);
    for(let i=0;i<30;i++){const w=70,k=floor(dx/w)+i,x=i*w-dem(dx,w)-60,yy=y+82+104*rand(k*3+7);oval(x+50*rand(k),yy,9+18*rand(k*5),4+4*rand(k*9),dem(k,2)?dark(p.duong,.16):lite(p.duong,.25))}}
  for(let i=0;i<16;i++){const w=150,k=floor(dx*1.05/w)+i,x=i*w-dem(dx*1.05,w)-120;g.save();fade(.5);xoan(x+60*rand(k*3),y+246+20*rand(k),15+9*rand(k*7),lite(p.dat,.16),4,1.7,k);g.restore()}}
// lá tiền cảnh kiểu in khắc gỗ
function laTruoc(x,y,s,rot,c,o={}){at(x,y,rot,s);const n=o.n||5;for(let i=0;i<n;i++){at(0,0,-1.1+i*2.2/(n-1)+.03*sin(T*1.2+i),.85+.3*rand(i+(o.seed||0)));path('M0 0C-70-90-64-230 0-330C64-230 70-90 0 0Z',i%2?c:dark(c,.2));line(0,-20,0,-300,alpha(lite(c,.4),.5),5);for(let j=0;j<5;j++)for(const d of[-1,1])curve(0,-70-j*42,d*20,-90-j*42,d*(40-j*4),-112-j*42,alpha(lite(c,.4),.4),4);done()}done()}
function chum(x,y,s,rot=0,o={}){at(x,y,rot,s);path('M-46-150C-60-140-100-110-96-60C-92-20-60 0-40 0H40C60 0 92-20 96-60C100-110 60-140 46-150Z',DAT);path('M20-150H46C60-140 100-110 96-60C92-20 60 0 40 0H14C60-40 60-110 20-150Z',dark(DAT,.2));line(-92,-88,92,-88,KEM,5);line(-94,-40,94,-40,KEM,5);for(let i=0;i<4;i++)xoan(-62+i*42,-64,17,KEM,5,1.8,i%2?PI:0);oval(0,-152,56,15,dark(DAT,.3));oval(0,-153,44,10,o.can?NAU:KEM);done()}
// bàn tay lớn chìa cốc: lớp sau (ống tay, lòng bàn tay) và lớp trước (ngón tay). gốc = chỗ đáy cốc
function tayToSau(x,y,s,o={}){const {da='#f3ae7c',ao=BH2,vien=KEM,dir=1,rot=0,dai=700}=o;at(x,y,rot,s*dir,s);path(`M-150 ${dai}L-74 120Q-10 92 58 120L130 ${dai}Z`,ao);path(`M20 ${dai}L22 106L58 120L130 ${dai}Z`,dark(ao,.2));path('M-88 116Q-8 84 70 116L78 160Q-8 128-96 160Z',vien);rang(-88,74,158,-22,8,dark(ao,.3));
  path('M-62 116C-84 60-100 20-84-30C-76-52-44-40-46-14L-40 6H44C62 40 58 90 48 114Q-6 96-62 116Z',da);path('M18 6H44C62 40 58 90 48 114Q34 108 20 106C34 70 30 34 18 6Z',dark(da,.16));done()}
function tayToTruoc(x,y,s,o={}){const {da='#f3ae7c',dir=1,rot=0}=o;at(x,y,rot,s*dir,s);g.save();g.lineCap='round';for(let i=0;i<4;i++){const yy=-66+i*24;g.beginPath();g.moveTo(74,yy+10);g.quadraticCurveTo(48,yy-6,4+i*3,yy);pen(dark(da,.2),27);g.beginPath();g.moveTo(74,yy+8);g.quadraticCurveTo(48,yy-8,4+i*3,yy-2);pen(i%2?da:lite(da,.06),22);oval(6+i*3,yy-4,8,6,lite(da,.5))}path('M58-70C96-56 98 20 60 56C44 60 40 30 52 10Z',da);g.restore();done()}

// ==== src/10-dem.js
// ===== CHƯƠNG 1: đêm của những bụi cây
KZ.enter({'mot-nguoi':{type:'wipe',dir:'left',len:.55},'chuyen-that':{type:'fade',len:.5,c:'#3b1a26'},'loi-don':{type:'push',dir:'left',len:.6},'cau-hoi':{type:'cut'}});
const DV=600;
function quaiLang(){}
KZ.film({
'chay-bui'(s){const p=GIO.toi,tb=s.at('holding their belly')-.35,stop=DV*tb,v=t=>t<tb?DV*t:stop,cx=min(DV*s.t,stop-0)-0,z=lerp(1.34,1,smooth(s.t/2.4)),K=s.on('holding their belly',.7,.2,inOut);
  camera(lerp(1010,960,smooth(s.t/2)),lerp(680,560,smooth(s.t/2.2))+30*K,z+.14*K);lang(p,{dx:cx,trang:[1560,190,92]});
  const X=x=>x-cx, run=(id,x0,y,sc,sd,sp)=>{const bx=stop+x0*.42+960,xx=x0+960+DV*s.t*(sp||1),q=(xx-(bx-160))/220;if(q>=1.02)return;const j=clamp(q),up=sin(j*PI)*210;g.save();if(j>.75)fade((1.02-j)/.27);dan(id,X(xx),y-up,sc*(1-.18*j),{pose:'chay',sp:1.9,om:1,tai:.85,lean:.13+.5*j,seed:sd,mood:.9,smile:-.45,open:.35+.3*abs(sin(s.t*7+sd)),look:[.7,.1]});g.restore()};
  // chum sữa bị xô đổ
  const c0=stop*.22+1100,q0=s.t-(c0-960-150)/DV;const cq=clamp(q0/.6);
  // bụi cây ở đích
  const rg=smooth((s.t-tb+.2)/.5),B=i=>stop+[330,760,1190,1640,2060][i];for(const i of[1,3])buiCay(X(B(i)),850,.94,{c:dark(p.bui,.12),key:'x',seed:i+2,rung:rg*(.6+.4*sin(s.t*3+i)),mat:smooth((s.t-tb-.3-i*.1)/.6),nhin:[.3*sin(s.t+i),.4]});
  run('hoi',430,880,1.12,4);run('bim',30,872,1.1,2);run('xoan',-420,884,1.14,7);
  at(X(c0)+cq*230,968,cq*1.75,.86);chum(0,0,1,0,{can:cq>.5});done();if(q0>.12){g.save();fade(.95);const w=outCubic((q0-.12)/1)*300;oval(X(c0)+300+w*.4,976,w*.75,20,KEM);oval(X(c0)+320+w*.9,990,w*.35,12,KEM);g.restore();for(let i=0;i<9;i++){const k=(q0-.12)/.7;if(k<1)dot(X(c0)+230+180*k*(.3+rand(i)),900-190*sin(k*PI)*(.4+rand(i+4)),12*(1-k)+3,KEM)}}
  run('ba',150,985,1.62,1);run('rau',-330,1000,1.7,3);
  for(const i of[0,2,4])buiCay(X(B(i))-60,1046,1.08,{c:p.bui,key:'g',seed:i+11,rung:rg*(.7+.3*sin(s.t*2.3+i*2)),mat:smooth((s.t-tb-.45-i*.12)/.6),nhin:[.5*sin(s.t*.9+i),.5]});
  // đứa đến muộn: hết bụi, nhảy lò cò chờ
  {const xd=stop+1010,xm=stop-160+1170*(s.t-tb-.25)/1.35,q=min(xm,xd),h=xm>=xd;if(xm>stop-160)dan('be',X(q),1046-(h?abs(sin(s.t*8))*34:0),1.25,{pose:h?'dung':'chay',om:1,tai:.8,seed:5,mood:1,smile:-.5,open:.4,dir:h&&sin(s.t*2.4)>0?-1:1,look:[.8,-.1],lean:h?.06*sin(s.t*8):.14,sp:1.9})}
  // bụi tung
  for(let i=0;i<5;i++){const k=frac(s.t*1.7+i*.2);if(s.t<tb)dot(1000-cx*0-200-340*k-i*150,1010-50*k,30*k+8,alpha(p.duong,.5*(1-k)))}
  if(rg>0)for(let i=0;i<16;i++){const k=frac(s.t*.7+i/16);g.save();fade(rg*(1-k));at(150+i*112+30*sin(s.t+i),760-240*sin(k*PI)+k*200,k*6+i,1.3);path('M0 0Q13-20 0-44Q-13-20 0 0Z',i%2?p.co:'#ffb56a');done();g.restore()}
  done();laTruoc(-30-cx*1.5%2600*0,1180,1.05,.5,p.toi,{seed:2});laTruoc(1960,1180,1,-.5,p.toi,{seed:4});vignette(.3,p.toi)},
'mot-nguoi'(s){const p=GIO.toi,f=s.on('finished the cup',.7,.45,inOut),e=s.on('finished the cup',.45,-1.0),x=s.on('asked for another',.6,.25,outBack),ua=clamp(f-e),z=lerp(1.02,1.24,smooth(s.t/3))+.1*x;
  camera(lerp(980,930,x),lerp(560,520,smooth(s.t/3)),z);lang(p,{dx:300,trang:[1330,230,150],y:800});
  // người chạy trễ ở nền
  const r=s.t*430-500;for(const [i,id]of['bim','hoi','be'].entries())dan(id,r-i*210,838,.66,{pose:'chay',om:1,tai:.8,seed:i*2,mood:.8,smile:-.4,open:.5,lean:.14});
  buiCay(1830,850,.8,{c:p.bui,key:'n',seed:4,rung:.7,mat:1,nhin:[-.9,.1]});buiCay(60,850,.7,{c:dark(p.bui,.1),key:'n2',seed:8,rung:.5,mat:1,nhin:[.9,.1]});
  tuongDa(836,250,{dx:60,c:p.tuong,key:'toi'});
  // bò ngó cốc rỗng
  const bk=s.on('asked for another',.8,-.1,outBack);if(bk>0)bo(lerp(2600,1730,bk),1130,1.5,{dir:-1,look:[.6,-.1],mood:.8,cui:-.02,open:.15,smile:-.1});
  const uong=ua,R=[lerp(lerp(84,100,uong),148,x),lerp(lerp(-96,-150,uong),-112,x)];
  dan('la',880,836,2.05,{pose:'ngoi',lh:[-62,-6],rh:R,ria:e,look:uong>.5?[.2,-.6]:x>.3?[.8,.1]:[.5,.1],shut:uong>.75?1:undefined,smile:.9,open:x*.45*(.6+.4*sin(s.t*9)),mood:x*.9,nod:-.16*uong,cam(){coc(0,36,.62,{rot:-1.05*uong+.12*x*sin(s.t*8),sua:uong>.5||e>0?.0:.85})}});
  if(x>0)for(let i=0;i<3;i++){g.save();fade(x*.8);ring(1196,560,60+i*30+12*sin(s.t*6),KEM,5,-.9,-.2);g.restore()}
  done();laTruoc(-20,1200,1.1,.5,p.toi,{seed:2});laTruoc(1960,1210,.9,-.6,p.toi,{seed:7});vignette(.32,p.toi)},
'chuyen-that'(s){const k=inOut(s.t/(s.at('But there')+1.1)),c=s.on('cups like this',.6,.2,outBack),o=s.on('first odd one',.8,.4),z=lerp(3.1,1,k)*(1+.34*o);
  // hố khai quật: các lớp đất, dây mốc, thang
  bg('#8fd9c0','#f7e6bd');camera(960+lerp(60,-40,k)+150*o,lerp(512,560,k)-40*o,z);
  stamp('hoDat',-300,-200,2520,1600,()=>{g.translate(300,200);const L=['#f2c98f','#e29a63','#c8683f','#a14a3c','#74313a','#532432'];L.forEach((c,i)=>{const y=[-160,60,210,380,590,820][i];g.beginPath();g.moveTo(-320,1500);for(let x=-320;x<=2300;x+=60)g.lineTo(x,y+18*sin(x/170+i*2)+9*sin(x/61+i));g.lineTo(2300,1500);g.closePath();fill(c);for(let j=0;j<26;j++){const x=-280+rand(i*50+j)*2500,yy=y+40+rand(i*70+j)*150;j%5===0?xoan(x,yy,16,alpha(KEM,.3),4,1.6,j):oval(x,yy,8+22*rand(j+i),5+7*rand(j*3),j%2?dark(c,.16):lite(c,.18),rand(j))}});
    // mảnh gốm, xương trong đất
    for(let i=0;i<9;i++){at(140+i*210+50*rand(i),290+260*rand(i+30),rand(i)*TAU,1);poly([[-34,-20],[20,-30],[36,8],[-10,30]],i%2?DAT2:'#f0b98a');line(-26,-8,26,-14,KEM,6);done()}});
  for(const d of[-1,1]){line(960+d*700,850,960+d*700,240,'#8a4a34',16);line(960+d*700,250,960+d*1200,190,KEM,4)}line(260,262,1660,262,KEM,4);for(let i=0;i<9;i++)poly([[320+i*160,262],[372+i*160,262],[346+i*160,300+6*sin(s.t*2+i)]],i%2?BH2:'#ff7a5a');
  box(-400,936,2800,400,'#5e2a35');box(-400,936,2800,16,'#8a4a44');for(let i=0;i<20;i++)oval(-100+i*113,990+40*rand(i),26*rand(i+3)+8,8,'#7a3b42');
  at(1660,940,.12);for(const d of[-1,1])line(d*46,0,d*34,-640,'#c98a4a',18);for(let i=0;i<8;i++)line(-44+i*1.4,-50-i*78,44-i*1.4,-50-i*78,'#e0a45c',14);done();
  at(330,930);box(-120,-30,240,30,'#c98a4a',6);coc(0,-30,lerp(.95,1.32,c),{sua:0,sang:.5*c});done();if(c>0)for(let i=0;i<5;i++)spark(330+cos(i*1.26+s.t)*150,800+sin(i*1.26+s.t)*110,9*c,KEM);
  at(560,944,-.5);line(0,0,0,-150,'#8a4a34',16);path('M-22-150H22L30-216Q0-236-30-216Z','#ffe0a0');done();
  binhGom(960,548,1,{xoay:s.t*.05,ve(){line(-460,112,460,112,NAU,5);hinhGom('nha',330,112,1.6);hinhGom('bui',-330,112,1.9);hinhGom('bui',-262,112,1.5);
     for(let i=0;i<4;i++){const u=frac(i/4+s.t*.11),x=lerp(60,-300,u);g.save();fade(min(1,u*9,(1-u)*7));hinhGom('chay',x,112,1.55,{dir:-1,seed:i*2});g.restore()}
     for(let r=0;r<2;r++)for(let i=0;i<4;i++)box(122+i*34-(r%2)*14,72+r*20,30,17,NAU,4);hinhGom('ngoi',176,72,1.55,{bung:o})}});
  if(o>0){glow(1136,520,300,VANG,.4*o)}
  dom(1440,lerp(300,430,o),.86,{dir:-1,glow:.9,look:[.6,.5],smile:.9,lh:[-90,60]});
  done();vignette(.35,'#2a0f1c')},
'coc-truyen'(s){const P=[['#c8553d','#f4b27a','#8f3230',0],['#2f8f86','#bfeccb','#12606a',1],['#7a3f63','#f3a27a','#4a2446',2],['#33598a','#a9d7e6','#1f3560',3],['#ff9f6e','#ffe6b8','#c8553d',4]],t0=.25,t1=s.at('the last pair')-.35,n=5,u=clamp((s.t-t0)/(t1-t0))*(n-1),i=min(n-2,floor(u)),f=smooth(clamp((u-i-.38)/.5)),BW=1500,cu=(i+f)*BW,last=s.on('the last pair',.8,.35,inOut);
  const cam=cu;camera(960+cam*0,540,1+.16*last);for(let j=0;j<n+1;j++){const q=P[min(j,n-1)],x=j*BW-cam;if(x>W+BW||x<-BW*1.4)continue;const L=x+960-BW/2;clip(()=>g.rect(L-2-(j?0:900),-200,BW+4+(j?0:900)+(j>=n-1?1500:0),1500),()=>{box(L-900,-200,BW+2600,1500,vgrad(0,H,q[0],q[1]));g.save();fade(.35);for(let a=0;a<7;a++)for(let b=0;b<3;b++)xoan(L+110+a*230+(b%2)*110,130+b*250,60,q[1],9,2.3,(a+b)%2*PI+s.t*.1);g.restore();nenThoi(j,L,q,s.t)});
     box(L-(j?0:900),930,BW+(j?0:900)+(j>=n-1?1500:0),240,q[2]);rang(L-(j?0:900),L+BW+(j>=n-1?1500:0),930,34,j>=n-1?60:30,q[2]);for(let a=0;a<(j>=n-1?22:11);a++)xoan(L+70+a*140,1000,34,q[1],7,2)}
  const tay=[[NG.ba,'#a63f45',VANG],[NG.xoan,'#d99a3e',KEM],[NG.rau,'#7f9a4a',KEM],[NG.bim,'#7a4a86','#ffd9a0'],[NG.la,'#3cc0a0',KEM]];
  const xc=960,arc=sin(f*PI)*230,kk=f>.5?i+1:i,hy=760;
  for(let j=0;j<n;j++){const x=j*BW-cam+960;if(abs(x-960)>1500)continue;const near=clamp(1-abs(cu/BW-j)*2.2);const y=hy+lerp(150,0,smooth(near*1.6));if(j===n-1){tayToSau(x-70,y+20,1.35,{da:tay[j][0].da,ao:tay[j][1],vien:tay[j][2],rot:.22});tayToSau(x+70,y+20,1.35,{da:tay[j][0].da,ao:tay[j][1],vien:tay[j][2],dir:-1,rot:-.22})}else tayToSau(x,y,1.5,{da:tay[j][0].da,ao:tay[j][1],vien:tay[j][2],dir:j%2?-1:1})}
  at(xc,hy-arc,sin(f*TAU)*.22);coc(0,0,1.75+.1*last,{k:u>=n-1?4:P[kk][3],sua:.82,sang:.25});done();
  for(let j=0;j<n;j++){const x=j*BW-cam+960;if(abs(x-960)>1500)continue;const near=clamp(1-abs(cu/BW-j)*2.2),y=hy+lerp(150,0,smooth(near*1.6));if(j===n-1){for(const d of[-1,1])for(let a=0;a<4;a++){const yy=y-90+a*26;g.save();g.lineCap='round';line(x+d*(118-a*4),yy+10,x+d*(52-a*2),yy,dark(tay[j][0].da,.2),30);line(x+d*(118-a*4),yy+8,x+d*(52-a*2),yy-2,a%2?tay[j][0].da:lite(tay[j][0].da,.07),24);g.restore()}}else{const pp=smooth((.24-abs(cu/BW-j))/.14);g.save();fade(pp);tayToTruoc(x+(1-pp)*40*(j%2?-1:1),y,1.5,{da:tay[j][0].da,dir:j%2?-1:1});g.restore()}}
  if(f>.45&&f<.95&&u<n-1)burst(xc,hy-arc-110,(f-.45)*1.1,{n:16,r:300,c:[KEM,VANG,BH],size:15,dur:.55});if(last>0){g.save();fade(.5*last);rays(960,650,{n:16,r:1500,c:KEM,a:.16});g.restore()}done();vignette(.28,'#2a0f1c')},
'loi-don'(s){const p=GIO.sang,a=s.at('hiding a second')-.3,b=s.at('is a cow')-.3,c=s.at('is cheating')-.35,ph=s.t<a?0:s.t<b?1:s.t<c?2:3,sw=a-.5,x0=smooth((s.t-sw)/.45);
  if(x0<1){const z=1+.9*inCubic(x0);g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);dayGieng(s.t,s.t/max(.5,sw));g.restore();if(x0<=0){vignette(.4,'#0a2230');return}}
  g.save();if(x0<1){g.beginPath();g.arc(960,540,max(.01,x0*1250),0,TAU);g.clip()}
  const mk=smooth((s.t-b)/.6),mc=smooth((s.t-c)/.6);camera(lerp(lerp(900,1010,mk),915,mc),lerp(520,500,mk),1.1+.02*sin(s.t)+.05*mc);lang(p,{dx:900,y:790,trang:[300,190,80]});
  tuongDa(806,70,{dx:200,c:p.tuong,key:'sg',x0:1120,x1:1340});dan('la',1222,806,.6,{pose:'ngoi',rh:[96,-140+12*sin(s.t*2)],nod:-.08,ria:1,shut:sin(s.t*2)<-.3?1:undefined,cam(){coc(0,36,.62,{rot:-.8})}});
  gieng(960,1000,1.15);
  const nv=(id,x,y,sc,d,sd,on)=>dan(id,x,y,sc,{dir:d,seed:sd,mood:.7,smile:on?.2:.4,open:on?talk(s.t+sd):0,look:[.5,ph?-.75:-.1],nod:on?.05*sin(s.t*8):0,rh:on?[92,-150-10*sin(s.t*6)]:undefined});
  nv('hoi',215,960,1.42,1,1,ph===2);nv('ba',530,1040,1.62,1,2,ph===1);nv('bim',1420,1040,1.6,-1,3,ph===3);nv('rau',1700,965,1.45,-1,4,ph===2);
  if(ph){const t=s.t-[0,a,b,c][ph],k=outBack(t/.4);const tx=[0,640,1500,1330][ph],ty=[0,640,560,640][ph];for(let i=0;i<3;i++)dot(lerp(tx,960,.25+i*.2),lerp(ty,360,.2+i*.22),(12+i*9)*k,KEM);
    at(960,320,0,k);const bb=()=>{for(const [x,y,r]of[[-250,20,150],[-130,-90,150],[40,-120,160],[200,-70,150],[290,40,140],[150,120,150],[-60,130,160],[-190,110,130]])g.moveTo(x+r,y),g.arc(x,y,r,0,TAU);g.rect(-250,-120,500,240)};g.save();g.translate(8,14);g.beginPath();bb();fill('#a8603c55');g.restore();g.beginPath();bb();fill(KEM);
    if(ph===1){g.save();g.beginPath();g.rect(-460,-330,920,535);g.clip();dan('la',-20,330,1.72,{seed:1,smile:.2,mood:-.7,look:[-.8,.1],lh:[-90,-60],rh:[96,-60]});for(const d of[-1,1]){at(-20+d*35,96+d*4,d*.2,1.3+.08*sin(s.t*7+d));path('M-6-46C6-50 10-34 12-24C34-20 36 24 6 34C-20 40-34 10-22-10C-14-20-8-30-6-46Z',d<0?'#ff8fa6':'#ff6f7f');path('M-10 10Q6 26 20 6','#ffffff88',6);done()}for(const d of[-1,1])arrow(-20+d*330,60,-20+d*150,90,d<0?'#ff8fa6':'#ff6f7f',17,(t-.3)/.4);g.restore()}
    if(ph===2){at(0,14,0,.92);bo(-30,205,1.05,{look:[-.6,.1],mood:-.5,smile:.2});path('M-150-96C-170-10-160 60-140 92Q-40 124 60 92C90 40 90-30 76-92Q-30-120-150-96Z','#3cc0a0');path('M-156 74Q-40 112 70 74L66 98Q-40 132-146 98Z',KEM);path('M90-70C80-116 60-124 84-172C96-148 120-150 134-140C118-120 116-94 112-70Z','#a63a2c');done()}
    if(ph===3){dan('la',-30,220,1.32,{seed:2,smile:.9,mood:-.3,look:[-.9,0],nod:-.05,ria:.0,rh:[84,-120],lhT:0,lh:[-104,-52],camT(){coc(6,30,.6,{rot:-1.9,sua:0})}});g.save();g.lineCap='round';curve(-226,150,-256,150,-258,206,'#ffffff',18);curve(-226,150,-256,150,-258,206,'#dff3ea',7);g.restore();path('M-320 176H-196L-212 236H-304Z','#a5683d');oval(-258,178,62,13,'#ffffff');for(let i=0;i<4;i++){const q=frac(s.t*2+i/4);dot(-258+50*(rand(i)-.5)*2*q,172-40*sin(q*PI),6,'#ffffff')}}
    done()}
  done();laTruoc(1950,1190,.9,-.5,p.bui,{seed:3});laTruoc(-30,1200,.8,.5,p.bui,{seed:5});g.restore();if(x0<1)ring(960,540,x0*1250,KEM,22)},
'cau-hoi'(s){const p=GIO.sang,k=s.on('What is going on',.7,.1),z=s.on('inside that belly',1.2,.1,inCubic),wr=s.on('All wrong',.2,.15);camera(960,lerp(560,610,z),1.02+.05*s.p+2.6*z);
  bg('#7fdcc2','#d8f2cf','#ffe2b4');rays(960,610,{n:18,r:1600,c:KEM,a:.28,sp:.015});for(let i=0;i<10;i++){g.save();fade(.35);xoan(110+i*200,120+90*(i%2),58,BH2,9,2.2,i%2*PI);g.restore()}doiKhau(700,p.xa2,{n:4});doiKhau(860,p.giua,{amp:20,n:3});
  dan('la',960,1180,3.75,{bung:.08+.92*k,look:[sin(s.t*1.6)*.9,.5],mood:.9,smile:.1,open:0,lh:[-96,-20],rh:[102,-20],nod:.03*sin(s.t*2)});
  const nv=(id,x,y,sc,d,sd,ln)=>dan(id,x+(1-outCubic(s.t/.5-sd*.05+.6))*-d*340,y,sc,{dir:d,seed:sd,look:[.8,.35+.3*k],lean:ln,mood:lerp(.3,1,k),smile:.1,open:k*.55+(wr&&s.t<1.4?talk(s.t+sd)*.4:0),nod:.1});
  nv('hoi',330,1010,1.75,1,1,.16);nv('rau',1600,1010,1.8,-1,2,.16);nv('ba',210,1240,2.35,1,3,.2);nv('bim',1730,1250,2.35,-1,4,.2);
  if(k>0){glow(975,690,520*k,'#ffe08a',.5*k)}done()},
});
// phông từng thời cho cảnh chuyền cốc
function nenThoi(j,L,q,t){const y=930;if(j===0){nhaDat(L+330,y,1.15,{key:'ct',tuong:'#b34a3a',mai:'#e9b35a'});nhaDat(L+1180,y,.95,{key:'ct2',tuong:'#d9764f',mai:'#dca255',v:1});cayLa(L+780,y,1.1,'#2c8f7f');cayLa(L+30,y,1.2,'#1f7f74')}
  else if(j===1){for(const [x,h]of[[180,420],[420,560],[1120,520],[1330,400]]){path(`M${L+x-70} ${y}L${L+x-54} ${y-h}Q${L+x} ${y-h-34} ${L+x+54} ${y-h}L${L+x+70} ${y}Z`,mix(q[2],'#ffffff',.12));path(`M${L+x+14} ${y}L${L+x+18} ${y-h-20}L${L+x+54} ${y-h}L${L+x+70} ${y}Z`,q[2]);xoan(L+x-16,y-h*.6,28,BH,6,2)}dot(L+780,300,130,'#e9b04a');dot(L+780,300,104,'#d2902f');xoan(L+780,300,84,KEM,12,3.2,t*.2);for(let i=0;i<12;i++)poly([[L+780+cos(i*PI/6)*146,300+sin(i*PI/6)*146],[L+780+cos(i*PI/6+.12)*200,300+sin(i*PI/6+.12)*200],[L+780+cos(i*PI/6+.24)*146,300+sin(i*PI/6+.24)*146]],'#e9b04a')}
  else if(j===2){for(const [x,w,h]of[[60,300,430],[1080,340,480]]){box(L+x,y-h,w,h,'#f3d9b1');for(const u of[0,.5,1])box(L+x+u*(w-24),y-h,24,h,'#5a2a35');box(L+x,y-h*.55,w,22,'#5a2a35');line(L+x+10,y-10,L+x+w/2,y-h*.5,'#5a2a35',18);poly([[L+x-50,y-h],[L+x+w/2,y-h-230],[L+x+w+50,y-h]],'#c8553d');for(let i=0;i<4;i++)line(L+x-20+i*30,y-h-20-i*44,L+x+w+20-i*30,y-h-20-i*44,'#8f3230',7);box(L+x+w*.6,y-h*.45,70,90,VANG,8);line(L+x+w*.6+35,y-h*.45,L+x+w*.6+35,y-h*.45+90,'#5a2a35',8)}cayLa(L+620,y,1.3,'#4f8f5a');cayLa(L+840,y,1,'#d98a34')}
  else if(j===3){for(let i=0;i<5;i++){const x=L+40+i*300,h=420+130*rand(i+2);box(x,y-h,236,h,i%2?'#28446f':'#3d6a9c',10);box(x+190,y-h,46,h,'#1f3560',10);for(let r=0;r<5;r++)for(let c=0;c<3;c++)box(x+22+c*56,y-h+34+r*84,34,50,rand(i*9+r*3+c)>.35?VANG:'#1f3560',6);box(x+60,y-h-60,34,64,'#1f3560');smoke(x+76,y-h-64,{n:5,h:160,w:16,c:'#d8ecf2',sp:.1,lean:60})}}
  else{for(let r=0;r<6;r++)for(let c=0;c<16;c++)box(L+c*170+6,70+r*142,158,130,(r+c)%2?'#ffd9a0':'#ffc88a',10);for(let i=0;i<2;i++){const x=L+150+i*1000;box(x,340,460,26,'#8f3230',6);for(let c=0;c<5;c++){const h=90+50*rand(c+i*7);box(x+20+c*88,340-h,62,h,[BH2,'#ffffff','#ff7a5a',BH,VANG][c],12);box(x+30+c*88,340-h-18,42,22,'#8f3230',5)}}for(let i=0;i<2;i++){const x=L+560+i*430;line(x,-200,x,140,'#8f3230',7);path(`M${x-90} 210Q${x} 90 ${x+90} 210Z`,BH2);dot(x,214,26,'#fff7d0');glow(x,240,220,'#fff0b0',.7)}}}
function gieng(x,y,s){at(x,y,0,s);for(const d of[-1,1])line(d*120,-40,d*106,-330,'#8a4a34',22);line(-124,-300,124,-300,'#a5683d',20);poly([[-170,-316],[0,-420],[170,-316]],'#e9b35a');for(let i=0;i<9;i++)line(-140+i*35,-320,-60+i*15,-392,'#b98536',5);line(20,-300,20,-190,KEM,6);path('M-20-190H60L50-130H-10Z','#a5683d');line(-18,-172,58,-172,'#6b3a22',6);softShadow(0,6,190,24,.35);path('M-160-116H160L148 0Q0 24-148 0Z','#b58474');for(let r=0;r<3;r++)for(let i=0;i<5;i++)box(-150+i*62+(r%2)*-16+4,-112+r*38,54,32,[lite('#c99a86',.12),'#c99a86',dark('#c99a86',.14)][(r*2+i)%3],12);oval(0,-116,162,28,dark('#c99a86',.1));oval(0,-116,130,19,'#12606a');done()}
// nhìn từ đáy giếng lên: năm cái đầu chụm quanh miệng giếng, thì thầm
function dayGieng(t,k){bg('#0f2b38');for(let r=0;r<6;r++){const R=1180-r*150,n=14;for(let i=0;i<n;i++){const a=i/n*TAU+(r%2)*PI/n+.02*r;g.beginPath();g.arc(960,540,R,a+.02,a+TAU/n-.02);g.arc(960,540,R-138,a+TAU/n-.025,a+.025,true);g.closePath();fill(mix('#16404c','#c99a86',(r*.13)+.12*rand(i+r*9)))}}
  dot(960,540,440,'#7fdcc2');clip(()=>g.arc(960,540,432,0,TAU),()=>{box(400,60,1120,960,vgrad(100,980,'#7fdcc2','#fff2d2'));trangKhac(1130,360,64,'#fff7dd');for(let i=0;i<3;i++)cloud(760+i*230+20*t,300+i*170,.6,'#ffffff')});
  const L=[['ba',-.55],['rau',.75],['hoi',2.0],['be',3.2],['bim',4.35]];L.forEach(([id,a],i)=>{const on=floor(max(0,t*2.6))%5===i||floor(max(0,t*2.6+2))%5===i,c=NG[id],v=outBack(clamp(t/.35-i*.12+.75)),R=lerp(900,540,v)+8*sin(t*6+i);at(960+cos(a)*R,540+sin(a)*R*.93,a-PI/2+.06*sin(t*5+i*2),2.15);oval(0,60,96,62,c.ao);oval(0,34,54,26,c.vien);dauNguoi(c,{look:[on?0:.8*sin(t*3+i),on?-.5:.2],open:on?talk(t+i)*1.1:0,mood:.7,smile:.3,seed:i,t});done()});
  // gàu nước đang được kéo lên
  const q=smooth(k),r=lerp(230,74,q),x=960+40*sin(t*2.2)*(1-q),y=lerp(700,540,q);line(x,y,960,470,KEM,lerp(16,6,q));dot(x,y,r,'#8a5230');dot(x,y,r*.86,'#a5683d');for(let i=-2;i<3;i++)line(x+i*r*.3,y-r*.8*sqrt(1-i*i*.09),x+i*r*.3,y+r*.8*sqrt(1-i*i*.09),'#8a5230',r*.05);for(let i=0;i<7;i++){const u=frac(t*1.3+i/7),z=1+u*u*5;dot(x+cos(i*2.4)*r*z,y+sin(i*2.4)*r*z,6+16*u,'#a8f0ff')}}

// ==== src/11-xuong.js
// ===== CHƯƠNG 2: xưởng cắt đường
KZ.enter({'vao-ruot':{type:'zoom',x:975,y:600,len:.7},'duong-doi':{type:'cut'},'cua-hep':{type:'push',dir:'left',len:.6},'day-chuyen':{type:'zoom',x:760,y:560,len:.6},'em-be':{type:'iris',x:960,y:560,len:.6},'hop-ly-tat':{type:'push',dir:'up',len:.6},'thu-vat':{type:'wipe',dir:'left',len:.55},'rot-sua-dong':{type:'fade',len:.5,c:'#1a1030'},'vi-khuan':{type:'push',dir:'up',len:.7},'nuoc-keo':{type:'cut'}});
// ống tròn chạy sâu vào trong: các vành co giãn, tâm lượn. q = quãng đường đã đi
function ong(q,m,o={}){const {cx=960,cy=500,lac=1}=o,N=13;bg(m[3]);for(let i=N;i>=0;i--){const z=i+1-frac(q),k=floor(q)+i,d=1/z,r=1500*d,x=cx+lac*sin(k*.55)*260*(1-d)*min(1,z*.3),y=cy+lac*cos(k*.41)*130*(1-d)*min(1,z*.3);
    const c=mix(m[dem(k,2)],m[3],clamp(z/N*1.1));g.beginPath();g.rect(-W,-H,W*3,H*3);for(let a=0;a<=72;a++){const u=-a/72*TAU,v=r*(1+.035*sin(u*7+k)+.02*sin(T*2+k+u*3));a?g.lineTo(x+cos(u)*v,y+sin(u)*v*.86):g.moveTo(x+cos(u)*v,y+sin(u)*v*.86)}g.closePath();if(z>.35)fill(c);
    if(z>.5){g.save();fade(clamp(1.3-z*.09));g.beginPath();for(let a=0;a<=72;a++){const u=a/72*TAU,v=r*(1+.035*sin(u*7+k)+.02*sin(T*2+k+u*3));a?g.lineTo(x+cos(u)*v,y+sin(u)*v*.86):g.moveTo(x+cos(u)*v,y+sin(u)*v*.86)}pen(alpha(m[2],.75),max(3,40*d));g.restore()}}}
const ghe=(id)=>id;
KZ.film({
'vao-ruot'(s){const a=s.at('Down the throat'),b=s.at('through the stomach')-.15,c=s.at('the long')-.35,q=s.t*2.6;
  const ph=s.t<b?0:s.t<c?1:2,kb=smooth((s.t-b)/.5),kc=smooth((s.t-c)/.7);
  if(ph<2||kc<1){if(ph===0)ong(q,['#ff9a92','#f27a80','#ffd3c0','#7a2546']);
    else{bg('#ffb45a','#f07a45','#a83c3a');glow(960,330,900,'#ffe39a',.7);for(let i=0;i<7;i++){g.save();fade(.5);g.beginPath();for(let x=-80;x<=W+80;x+=60){const y=60+i*80+34*sin(x/210+i*1.3+s.t*1.4);x===-80?g.moveTo(x,y):g.lineTo(x,y)}pen(i%2?'#d95f3c':'#ffd08a',26);g.restore()}
      for(const d of[-1,1]){at(960+d*980,520,d*.1*sin(s.t*2.2));for(let i=0;i<4;i++)oval(-d*40,-360+i*220,190+26*sin(s.t*3+i),130,i%2?'#d9603f':'#e87448');done()}
      dongSua(690+30*sin(s.t*2),700,{amp:46,dx:s.t*420});for(let i=0;i<6;i++){const x=dem(i*380-s.t*300,2300)-200;coc(x,560-170*abs(sin(s.t*1.5+i)),.0001,{});at(x,520-190*abs(sin(s.t*1.6+i*2)),s.t*2+i);[()=>{path('M-60 10Q-50-50 0-46Q54-50 60 10Q0 34-60 10Z','#e9b35a');for(let q=-1;q<2;q++)line(q*24-8,-28,q*24+8,-8,'#b98536',7)},()=>{path('M0-54C30-40 40 20 0 60C-40 20-30-40 0-54Z','#ff7a5a');path('M-4-50Q-30-80-40-60M2-52Q26-86 36-62','#35b09a',9)},()=>{dot(0,0,40,'#a63f7a');dot(-12,-12,10,'#ffffff66')}][i%3]();done()}dongSua(820+24*sin(s.t*2.4+1),500,{amp:36,dx:s.t*520,c:'#fff3dc'})}}
  // dòng sữa làm máng trượt
  if(ph===0){g.save();path('M960 520C900 640 640 820 420 1200H1500C1280 820 1020 640 960 520Z',vgrad(520,1080,'#ffeedd','#fffaf0'));for(let i=0;i<9;i++){const k=frac(i/9+s.t*.9),y=lerp(540,1100,k*k);line(960-(y-520)*.55*(rand(i)*1.4-.7),y,960-(y-520)*.75*(rand(i)*1.4-.7),y+50*k+10,'#f3d9b1',3+9*k)}g.restore()}
  const cw=(x,y,sc,r,sd)=>cap(x,y,sc,{rot:r,seed:sd,open:.7+.3*sin(s.t*7+sd),mood:.8,look:[0,-.4]});
  if(kc<1){const fy=ph===1?700+36*sin(s.t*4):690,p1=ph===0?1:1-0;cw(960+130*sin(s.t*2.1),fy+20*sin(s.t*5),2.5*lerp(.75,1,smooth(s.t/1.4)),.2*sin(s.t*2.1),1);cw(480+80*sin(s.t*1.7+1),fy+190,1.6,.25*sin(s.t*2.4+1),3);cw(1450+80*sin(s.t*1.9+2),fy+180,1.65,-.2*sin(s.t*2+2),5)}
  if(ph===0){const v=1-smooth((s.t-a+.2)/.6);if(v>0){g.save();g.translate(0,-520*(1-v));for(let i=0;i<9;i++){path(`M${120+i*190} -60h176v${190+30*sin(i)}q-88 60-176 0z`,'#fffaf0');path(`M${250+i*190} -60h46v${190+30*sin(i)}q-20 20-46 26z`,'#ead7c4')}box(-60,-90,2100,90,'#ee6f78');g.restore()}}
  if(kc>0){g.save();g.beginPath();g.arc(960,560,kc*1250,0,TAU);g.clip();const dx=s.t*330;nenXuong(1,dx);
    for(let i=-1;i<5;i++){const w=520,k=floor(dx*.7/w)+i,x=i*w-dem(dx*.7,w)+260;longMao(x,1120,250,560+110*rand(k*3+2),XS.giua,1,{seed:k});cuaTron(x+20,820,46,0)}
    dongSua(790,400,{dx});cw(1380+120*sin(s.t*.9),810+16*sin(s.t*3+1),1.5,-.1,3);cw(800+200*sin(s.t*.8),790+20*sin(s.t*3),2.3,.12*sin(s.t*2),1);cw(230,870+16*sin(s.t*3+2),1.5,.1,5);
    for(let i=-1;i<4;i++){const w=800,k=floor(dx*1.25/w)+i,x=i*w-dem(dx*1.25,w)+200;longMao(x,1200,260,260+60*rand(k),XS.truoc,1,{seed:k+4})}g.restore();if(kc<1)ring(960,560,kc*1250,KEM,26)}
  vignette(.3,'#5a1030')},
'duong-doi'(s){const l=s.on('called lactose',.5,.1),k=s.on('two smaller sugars',.6,.25,inOut),hh=s.hit('holding hands'),h=smooth((hh+.15)/.35),keoRa=k*(1-h),vao=outBack(clamp((s.t+.35)/2)),b=keoRa;
  bg('#4fc0a6','#8fe3c4','#d9f5de');
  // dòng sữa lao tới: vệt sáng và những cặp đường vụt qua hai bên
  for(let i=0;i<9;i++){g.save();fade(.5);const y=70+i*125;g.beginPath();for(let x=-80;x<=W+80;x+=60){const v=y+26*sin((x+s.t*220)/190+i*1.4);x===-80?g.moveTo(x,v):g.lineTo(x,v)}pen(i%2?'#b9f0d6':'#6fd2b6',34);g.restore()}
  for(let i=0;i<16;i++){const u=frac(rand(i*3+1)+s.t*.34),z=1/(1.05-u),a=rand(i*5+2)*TAU,r=150+70*rand(i),x=960+cos(a)*r*z*1.7,y=540+sin(a)*r*z;if(z>9||x<-400||x>W+400||y<-300||y>H+300)continue;g.save();fade(clamp(u*4)*(1-b*.8)*.85);cap(x,y,.27*z,{seed:i,rot:.5*sin(s.t*1.4+i),mood:.3,open:.3});g.restore()}
  // "hai loại đường": nền tách đôi, mỗi bên một màu
  if(b>0){for(const d of[-1,1]){g.save();g.beginPath();g.rect(d<0?-10:960,-10,970,1100);g.clip();g.translate(d*(1-b)*980,0);poly(d<0?[[-20,-10],[1040,-10],[880,1090],[-20,1090]]:[[1040,-10],[1940,-10],[1940,1090],[880,1090]],d<0?'#ff9fbd':'#ffd662');for(let i=0;i<8;i++){g.save();fade(.35);xoan(960+d*(230+(i%2)*430),110+floor(i/2)*270,78,d<0?'#ffd3e0':'#fff0b8',12,2.3,i+s.t*.3);g.restore()}g.restore()}line(lerp(960,1040,b),-10,lerp(960,880,b),1090,KEM,16*b)}
  const z=1+.05*sin(s.t*1.3)+.1*h,mo=b;camera(960,540,z,.02*sin(s.t*.9));
  if(mo<.02){cap(960+(1-vao)*-260,560+14*sin(s.t*2)+(1-vao)*120,3.7*lerp(.35,1,vao)+.28*h*(1-smooth((hh-.5)/.4)),{seed:2,look:h?[.8,0]:[.2,.2],open:h?.45+.2*sin(s.t*6):.15,mood:.5,smile:1,rot:lerp(-.5,0,vao)+.07*sin(s.t*2)+(h?.12*sin(s.t*7):0)})}
  else{const d=233+330*mo;for(const e of[-1,1]){const x=960+e*d,y=560+24*sin(s.t*3+e);g.save();g.lineCap='round';curve(x-e*150,y+40,x-e*(210+50*mo),y+70,960+e*lerp(12,150,mo),y+20+18*sin(s.t*9+e),e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),40);curve(x+e*150,y+20,x+e*250,y+70,x+e*235,y-50-24*sin(s.t*5+e),e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),34);g.restore();dot(960+e*lerp(12,150,mo),y+20+18*sin(s.t*9+e),36,e<0?'#ff7fa6':'#ffc638');duong(x,y,185+20*mo,e<0?0:1,{rot:e*.1+.05*sin(s.t*3),look:[-e*.8,.1],mood:.9*mo,open:.35*mo,smile:.2,seed:e+3})}}
  if(hh>-.1)for(let i=0;i<12;i++){const kk=clamp((hh+.1-.05*i)/1.4);if(kk>0&&kk<1){at(960+(i-5.5)*110,410-330*kk-60*rand(i),.3*sin(i+s.t*3),(1-kk)*5+.6);path('M0 14C-30-8-16-32 0-16C16-32 30-8 0 14Z',i%2?'#ff5f7f':'#ffb03a');done()}}
  if(h>0){shock(960,560,hh,{r:900,c:KEM,dur:.6,w:40});for(let i=0;i<8;i++){const a=-PI/2+(i+.5)/8*TAU+.12*sin(s.t*2),q=outBack(clamp((hh-.1-i*.04)/.4));if(q>0)cap(960+cos(a)*800,560+sin(a)*440,.95*q,{seed:i,rot:.3*sin(s.t*4+i),open:.4,mood:.4})}}
  done();if(l>0)tag(960,150,'lactose',{p:l*(1-b),size:92,b:'#a63f45',pad:46});vignette(.25,'#0f4a52')},
'cua-hep'(s){const a=s.at('tiny doors'),b=s.at('one at a time'),t=s.t,k=smooth(t/1.2);const z=1+.16*s.on('only let sugars',.8,.2,inOut);bg('#7a2546','#c1485c');camera(1000,lerp(560,590,s.p),z);
  // vách ruột: khối san hô có tua, đầy cửa nhỏ
  dongSua(-60,1300,{c:'#fff4e4',dx:t*200});g.beginPath();g.moveTo(W+300,-200);g.lineTo(1180,-200);for(let y=-200;y<=1300;y+=40)g.lineTo(1070+70*sin(y/170+1)+10*sin(t*1.5+y/90),y);g.lineTo(W+300,1300);g.closePath();fill('#ff8f80');
  for(let y=-180;y<1280;y+=34){const x=1070+70*sin(y/170+1)+10*sin(t*1.5+y/90);line(x,y,x-34-6*sin(t*3+y),y-10,'#ffc9ae',15)}
  g.beginPath();g.moveTo(W+300,-200);g.lineTo(1500,-200);for(let y=-200;y<=1300;y+=40)g.lineTo(1470+60*sin(y/150+2),y);g.lineTo(W+300,1300);fill('#f0726f');for(let i=0;i<8;i++)curve(1240,-60+i*160,1420,-20+i*160,1500,-90+i*160,alpha('#c94858',.5),7);
  for(const [x,y]of[[1560,330],[1400,900],[1650,760],[1760,140],[1800,520],[1590,1010]])cuaTron(x,y,46,0);
  for(let i=0;i<7;i++){g.save();fade(.5);const y=40+i*170;g.beginPath();for(let x=-300;x<=1000;x+=60){const v=y+26*sin((x-t*150)/190+i*1.4);x===-300?g.moveTo(x,v):g.lineTo(x,v)}pen(i%2?'#ffd3b0':'#ffffff',34);g.restore()}const DX=1290,DY=540,h1=t-a,h2=t-b;cuaTron(DX,DY,92,.62+.1*sin(t*3));
  // hai cú đâm: nằm ngang rồi dựng đứng
  const go=(q)=>q<0?outCubic(clamp((q+1.05)/1))*0+inCubic(clamp((q+.55)/.55)):1-outCubic(clamp(q/.5))*.95,u1=go(h1),u2=go(h2),lan2=h1>.75,u=lan2?u2:u1,hb=lan2?h2:h1,x=lerp(560,DX-(lan2?100:270),u),y=DY+(1-u)*24*sin(t*3),nen=hb>0&&hb<.18?1-hb/.18:0;
  cap(x,y,2.3,{rot:(lan2?lerp(0,PI/2,smooth((h1-.75)/.35)):0)+(h2>.4?.12*sin(t*6):0),seed:1,look:h1>.2&&!lan2?[0,-.4]:[.8,0],mood:hb>0?.9:-.3,smile:hb>0?-.4:.6,open:hb>0&&hb<1.3?.55:0});
  if(nen>0||(hb>0&&hb<.6)){burst(DX-90,DY,hb,{n:14,r:240,c:[KEM,VANG,'#ff7fa6'],size:14,dur:.55});}
  if(h2>.35)for(let i=0;i<4;i++)spark(x+cos(t*4+i*PI/2)*170,y-290+sin(t*4+i*PI/2)*34,18,VANG);
  // một viên lẻ ung dung đi qua cửa khác
  const w=s.on('one at a time',1.5,-.2,inOut);{const X=lerp(700,1340,w),Y=lerp(-60,150,smooth(w*1.3))+0;cuaTron(1340,150,64,.9*bump(w,.3,.6,.93,1));if(w<.97)duong(X,Y+18*sin(t*4),46*(1-.35*smooth((w-.75)/.22)),1,{seed:6,look:[.6,.3],smile:1})}
  for(const [x,y,sc,sd]of[[230,210,1,3],[330,900,1.1,5],[60,560,.8,7]])cap(x+20*sin(t+sd),y+20*cos(t*1.3+sd),sc,{seed:sd,look:[.8,0],mood:hb>0?.8:.1,open:hb>0&&hb<.7?.5:0});
  done();vignette(.32,'#4a1030')},
'tho-cat'(s){const j=s.t-s.at('a worker')+.45,l=s.on('lactase',.5,.1),c=s.t-s.at('Snip'),cut=c>0,z=1+.22*s.on('exactly one thing',1.2,.3,inOut)-.16*smooth((c-.25)/.6);
  const kh=smooth((s.t-s.at('Its name')+.2)/.6)*(1-smooth((s.t-s.at('exactly one thing')+.35)/.5));camera(960,lerp(560,430,kh),z+.36*kh,cut&&c<.3?.012*sin(c*90):0);nenXuong(1,120);longMao(1560,1120,430,1010,XS.giua,1,{seed:2});longMao(300,1120,400,880,XS.giua,1,{seed:5});
  for(const [x,y]of[[1540,250],[330,420]])den(x,y-150,.8,1,{seed:x});
  const m1=outCubic((c-.2)/.3)*(1-inCubic(clamp((c-1.2)/.2))),di=inOut(clamp((c-.4)/.75));cuaTron(1560,560,86,.9*m1);cuaTron(300,640,86,.9*m1);banCong(1560,690,330,1);banCong(300,770,300,1);
  dongSua(900,300,{dx:s.t*180});
  // cặp đường chờ giữa cảnh
  const px=960,py=640+10*sin(s.t*3);if(c<.1)cap(px,py,1.75,{seed:3,look:j>0?[0,-.9]:[.6,0],mood:j>.2?.9:.4,open:j>.2?.4:0,smile:.3});
  else{const e=outCubic(c/.5);const xa=lerp(px-108-e*110,300,di),xb=lerp(px+108+e*110,1560,di),ya=lerp(py-90*sin(min(1,c/.5)*PI),640,di),yb=lerp(py-90*sin(min(1,c/.5)*PI),560,di),q=1-.45*smooth((di-.7)/.3);if(di<.995){duong(xa,ya-150*sin(di*PI),88*q,0,{open:.6,mood:.6,seed:1,rot:-di*TAU});duong(xb,yb-150*sin(di*PI),88*q,1,{open:.6,mood:.6,seed:2,rot:di*TAU})}}
  // thợ nhảy từ ban công xuống
  const jj=clamp(j/.6),tx=lerp(1560,960,jj),ty=lerp(700,cut?470:455,jj)-330*sin(jj*PI),kk=cut?clamp(c/.07):.12+.1*sin(s.t*5);
  if(j>-.0){box(850,452,220,24,KEM,10);path('M850 476h220l-34 36h-152z',DAT2);line(872,452,872,-300,KEM,5);line(1048,452,1048,-300,KEM,5);const kx=lerp(20+20*jj,104,kh),ky=lerp(lerp(-60,56,jj),-138,kh);tho(tx-40,min(ty,452)-10*kh*abs(sin(s.t*6)),1.75*lerp(.8,1,jj),{cat:kh>.3?.5+.5*sin(s.t*13):kk,cx:kx,cy:ky,kr:lerp(lerp(PI/2,PI,jj),.35,kh),look:kh>.4?[.8,-.3]:[.1,.8],mood:cut?.4:-.3,smile:1,open:cut?.5:.4*kh,dir:1,rh:[lerp(34,92,kh),lerp(lerp(-70,20,jj),-108,kh)],lh:kh>.3?[-66,-70]:[4,lerp(-60,20,jj)]})}
  if(cut){shock(px,py,c,{r:520,c:KEM,dur:.5,w:36});burst(px,py,c,{n:22,r:380,c:['#ffffff',VANG,'#ff7fa6'],size:16,dur:.7})}
  done();if(l>0)tag(400,170,'lactase',{p:l*(1-smooth((c+.5)/.3)),size:84,b:'#1d7f70',pad:42});vignette(.25,'#5a1030')},
'day-chuyen'(s){const n1=s.at('Snip'),k=s.on('into the blood',1,.2,inOut),f=s.on('become fuel',.7,.2),dx=s.t*110;camera(960,lerp(500,760,k),lerp(1.12,1,smooth(s.t/1.5))+.05*k);
  g.save();nenXuong(1,dx*.6);g.restore();const V=[[230,900],[720,1000],[1210,930],[1700,1010]];
  for(const [x,h]of V)longMao(x,1060,300,h,XS.giua,1,{seed:x});
  const nhip=i=>{const u=frac((s.t-n1)*2.1+(i%3)/3);return u<.18?u/.18:1-smooth((u-.18)/.4)};
  V.forEach(([x,h],i)=>{for(let r=0;r<2;r++){const y=320+r*330+(i%2)*46;den(x+(i%2?-86:86),y-230,.5,1,{seed:i+r});cuaTron(x+(i%2?66:-66),y-92,42,.55+.45*sin(s.t*6.6+i));banCong(x,y,290,1);const c=nhip(i+r),fx=i%2?-1:1;tho(x+fx*10,y,.74,{dir:fx,cat:c,seed:i*2+r,look:[.7,-.1],smile:.9});
      const u=frac((s.t-n1)*2.1+((i+r)%3)/3),X=x+fx*150;if(u<.2)cap(X+fx*(1-u/.2)*90,y-66,.44,{seed:i+r});else{const v=(u-.2)/.8;duong(lerp(X,x+(i%2?66:-66),outCubic(v)),y-92-46*sin(v*PI),21*(1-.5*v),(i+r)%2,{mat:0,rot:v*5});duong(X+fx*30*v,y-66+190*v*v,21,(i+r+1)%2,{mat:0,rot:-v*4})}}});
  // mạch máu bên dưới
  g.beginPath();g.moveTo(-100,1500);for(let x=-100;x<=W+100;x+=50)g.lineTo(x,1040+18*sin(x/150+s.t));g.lineTo(W+100,1500);fill('#b32a45');g.beginPath();g.moveTo(-100,1500);for(let x=-100;x<=W+100;x+=50)g.lineTo(x,1074+18*sin(x/150+s.t));g.lineTo(W+100,1500);fill('#7e1737');
  for(let i=0;i<9;i++){const x=dem(i*250+s.t*330,2250)-160;redCell(x,1160+34*sin(i*2+s.t*2),.72,.4*sin(s.t+i))}
  for(let i=0;i<8;i++){const x=dem(i*281+120+s.t*330,2250)-160,y=1130+44*cos(i*2.4+s.t*2);if(f>0)glow(x,y,130,VANG,.8*f);duong(x,y,38,i%2,{seed:i,open:.4*f,smile:1,rot:.2*sin(s.t*3+i)});if(f>.2&&i%2===0){at(x-60,y,-PI/2,.42*f);flame(0,0,.9,{seed:i});done()}}
  for(let i=0;i<18;i++){const u=frac(s.t*.9+i/18),x=90+i*106;duong(x,lerp(870,1090,u*u),17,i%2,{mat:0,rot:u*4})}
  done();vignette(.26,'#5a1030')},
'em-be'(s){const d=s.on('day and night',.9,.3),n=.5-.5*cos(clamp(s.hit('day and night')+.3,0,3)*PI*1.3),w=s.on('whole menu',.6,.2,outBack),ng=d*n;camera(lerp(900,960,smooth(s.t/2)),lerp(560,540,s.p),lerp(1.22,1.02,smooth(s.t/2.4)));
  bg(mix('#8fe3c4','#0f3b4c',ng),mix('#d9f3da','#1f6570',ng),mix('#ffe9c4','#8a5a62',ng));for(let i=0;i<8;i++){g.save();fade(.3);xoan(130+i*240,170+110*(i%2),62,mix(BH2,'#5fb5a8',ng),10,2.3,i%2*PI);g.restore()}
  // cửa sổ: ngày và đêm thay nhau
  dot(1560,270,176,'#8a4a34');dot(1560,270,152,mix('#a9ecd6','#0a2a3c',ng));clip(()=>g.arc(1560,270,150,0,TAU),()=>{const a=clamp(s.hit('day and night')+.3,0,3)*1.3*PI;sun(1560-130*sin(a)*0+0,270+210*(1-cos(a))/2*1.4,54,{halo:1.6});dot(1560,270-300*(1+cos(a))/2,50,KEM);doiKhau(350,mix('#4fbf94','#175d66',ng),{amp:14,n:1})});line(1560,120,1560,420,'#8a4a34',12);line(1410,270,1710,270,'#8a4a34',12);
  box(-100,880,2200,400,mix('#d17c50','#4e2b40',ng));for(let i=0;i<9;i++)xoan(80+i*230,980+20*(i%2),44,mix('#e59a68','#6b3f55',ng),9,2.1,i);
  // rèm thổ cẩm
  for(const e of[-1,1]){at(960+e*960,0,e*.02*sin(s.t));path(e<0?'M0 0H250Q230 420 90 900H0Z':'M0 0H-250Q-230 420-90 900H0Z',DAT);for(let i=0;i<5;i++)rang(e<0?0:-240+i*26,e<0?240-i*26:0,150+i*150,40,5,KEM);done()}
  // nôi đan
  const lac=.05*sin(s.t*1.8);g.save();g.translate(960,1000);g.rotate(lac);g.translate(-960,-1000);path('M330 640Q300 900 520 960H1400Q1620 900 1590 640Z','#8a5230');
  // em bé
  g.save();const tho2=1+.012*sin(s.t*2.6);at(960,740,0,1,tho2);path('M-330-70C-320-210-120-250 60-240C300-230 420-120 410 40C400 170-300 170-330-70Z','#fff3dc');path('M120-240C300-230 420-120 410 40C404 130 180 150 20 140C220 60 260-120 120-240Z','#efd5b0');rang(-300,390,92,36,14,DAT);
   cuaTronBung(90,-50,118,ng,s);done();g.restore();
  const hx=560,hy=560;dot(hx,hy,190,'#ffc59c');clip(()=>g.arc(hx,hy,190,0,TAU),()=>{path(`M${hx+60} ${hy-200}Q${hx+260} ${hy} ${hx+40} ${hy+200}H${hx+260}V${hy-200}Z`,alpha('#d9764f',.25))});dot(hx-150,hy+50,40,'#f0a67c');for(let i=0;i<3;i++)curve(hx-10+i*10,hy-180,hx-40+i*36,hy-240,hx-70+i*50,hy-236,'#6b3326',16);oval(hx-86,hy+62,38,24,'#ff7f7088');oval(hx+116,hy+62,30,22,'#ff7f7088');
  const bu=.5+.5*sin(s.t*5);eyes(hx+20,hy-14,31,{gap:3.6,look:[.6,.3],shut:lerp(blink(s.t),.85,ng),bc:'#6b3326'});
  // bình sữa đất nung có vòi, dốc vào miệng
  at(hx+52,hy+76,0);oval(0,0,34+5*bu,26+3*bu,'#a63f45');at(2,-4,-.62+.03*sin(s.t*5));path('M0-15H60Q74-70 150-74Q258-70 262 6Q256 84 150 84Q74 80 60 18H0Z',DAT);path('M60 18Q74 80 150 84Q256 84 262 6Q220 50 150 46Q96 44 60 18Z',dark(DAT,.22));line(96,-52,96,58,KEM,6);line(222,-46,222,52,KEM,6);xoan(140,2,24,KEM,6,1.9);xoan(190,2,24,KEM,6,1.9,PI);done();done();
  dot(hx+218,hy+90,36,'#ffc59c');dot(hx+190,hy+4,34,'#ffc59c');
  path('M310 690Q960 860 1610 690L1560 880Q1500 990 1360 1000H560Q420 990 360 880Z','#c98a4a');clip(()=>g.addPath?poly2([[300,690],[1620,690],[1620,1010],[300,1010]]):0,()=>{});
  g.save();g.beginPath();g.moveTo(310,690);g.quadraticCurveTo(960,860,1610,690);g.lineTo(1560,880);g.quadraticCurveTo(1500,990,1360,1000);g.lineTo(560,1000);g.quadraticCurveTo(420,990,360,880);g.closePath();g.clip();for(let r=0;r<7;r++)for(let i=0;i<24;i++)box(300+i*58+(r%2)*29,700+r*46,46,34,(i+r)%2?'#e0a45c':'#b8783c',10);g.restore();g.beginPath();g.moveTo(310,690);g.quadraticCurveTo(960,860,1610,690);pen('#8a5230',22);g.restore();
  for(const e of[-1,1]){at(960+e*430,1000,-e*.2);path('M-60 0Q0 60 60 0L50 34Q0 76-50 34Z','#8a5230');done()}
  // thực đơn chỉ có một món
  if(w>0){at(1560,lerp(1100,690,w),.05,1.1);box(-150,-170,300,330,'#8a4a34',14);box(-132,-152,264,294,KEM,8);for(let i=0;i<3;i++)coc(-62,-52+i*96,.5,{sua:.9});for(let i=0;i<3;i++){line(-14,-84+i*96,106,-84+i*96,DAT,9);line(-14,-62+i*96,66,-62+i*96,DAT2,7)}done()}
  done();vignette(.25,'#2a1030')},
});
function cuaTronBung(x,y,r,ng,s){glow(x,y,r*2.1,'#ffd35a',.7);dot(x,y,r+16,DAT);dot(x,y,r+7,KEM);clip(()=>g.arc(x,y,r,0,TAU),()=>{box(x-r,y-r,2*r,2*r,'#ff9f8c');for(let i=0;i<3;i++)longMao(x-80+i*84,y+r+30,62,170+20*(i%2),XS.giua,1,{seed:i,vach:0});line(x-r,y+58,x+r,y+58,KEM,12);for(let i=0;i<3;i++)tho(x-74+i*70,y+56,.52,{cat:.5+.5*sin(s.t*10+i*2),seed:i});for(let i=0;i<4;i++){const u=frac(s.t*.5+i/4);duong(x-r+u*2*r,y+88,15,i%2,{mat:0,rot:u*5})}});ring(x,y,r,alpha('#ffffff',.6),6,3.4,4.6)}
KZ.film({
'tat-den'(s){const a=s.at('one by one'),b=s.at('go out')+.35,k=clamp((s.t-a)/(b-a)),n=6,off=i=>smooth((k*n-i)/.35),sang=1-smooth(k)*.93,V=[[200,860],[640,960],[1100,880],[1560,980]],gr=s.on('grows up',.8,.2);
  camera(lerp(900,980,s.p),lerp(610,540,smooth(s.t/2.5)),lerp(1.28,1.02,smooth(s.t/3)));nenXuong(sang,60);
  const D=[[0,0],[2,1],[1,0],[3,1],[0,1],[2,0]],ti=(v,r)=>D.findIndex(q=>q[0]===v&&q[1]===r);
  V.forEach(([x,h],v)=>longMao(x,1090,330,h,mauX('giua',lerp(sang,sang*.9,.5)),sang,{seed:v}));
  V.forEach(([x,h],v)=>{for(let r=0;r<2;r++){const y=430+r*330+(v%2)*40,i=ti(v,r),o=i<0?0:off(i),l=i<0?1-smooth(k*n):1-o,tt=i<0?0:(k*n-i)*(b-a)/n;cuaTron(x+(v%2?-74:74),y-96,50,.5*l*(.6+.4*sin(s.t*5+v)),max(sang,l));banCong(x,y,330,max(sang,l*.9));den(x+(v%2?96:-96),y-270,.72,l,{seed:i+3,khoi:o>.3&&o<1||tt>0&&tt<1.6});
      if(i<0){if(l>0)keo(x-30,y-46,.7,.3,'#cfe6e4',.4);return}
      // mỗi thợ: làm nốt, tắt đèn, treo kéo, đi ra
      const di=clamp((tt-.35)/1.5),fx=v%2?-1:1;if(tt<.35){tho(x+fx*-16,y,.98,{dir:fx,cat:.5+.5*sin(s.t*lerp(9,4,s.p)+i),seed:i,sang:max(sang,l),look:o>.1?[-.4,-.8]:[.6,0],smile:o>.1?0:.8});const u=frac(s.t*.8+i*.3);if(k<=0&&gr<1)cap(x+fx*(150-60*u),y-60,.5,{seed:i})}
      else if(di<1){g.save();fade(1-smooth((di-.8)/.2));tho(x+fx*(-16+di*120),y,.98*(1-.12*di),{dir:fx,keoCo:0,di:1,seed:i,sang:max(sang,.45),smile:.1,mood:.5,met:.6,look:[.5,.3],rh:[60,-30]});at(x+fx*(-16+di*120)+fx*62,y-30,0,.9);box(-26,-4,52,38,'#8a5230',8);path('M-10-4Q0-20 10-4','#5a2a35',6);line(-26,14,26,14,VANG,5);done();g.restore()}
      if(tt>.3){line(x-fx*50,y-150,x-fx*50,y-136,NAU,7);keo(x-fx*50,y-98,.62,.02,mix('#6d6a90','#cfe6e4',max(sang,.3)),PI+.08*sin(s.t*2+i)*max(0,1-tt/3))}}});
  // đứa trẻ lớn lên và bát cháo: khung tròn góc trên
  const kh=bump(s.t,.05,.5,a-.5,a+.1);if(kh>0){at(960,330,0,outBack(kh));dot(0,0,268,DATT);dot(0,0,252,KEM);clip(()=>g.arc(0,0,250,0,TAU),()=>{box(-260,-260,520,520,'#bfeccb');doiKhau(120,'#5fbf9f',{n:2});const t2=clamp(gr);dan('be',0,232,lerp(.72,1.18,t2),{lh:[-20,-78],rh:[58,-96+16*sin(s.t*6)],lhT:1,open:.3+.3*sin(s.t*6),smile:.8,look:[.4,.5],camT(){path('M-44-10H52Q46 40 4 42Q-38 40-44-10Z','#a5683d');oval(4,-10,48,12,'#f3d9a0')},cam(){line(-6,-26,-34,26,'#8a5230',9)}})});done()}
  if(k>.98){const e=clamp((s.t-b)/.8);dim(.25*e,'#0c0824')}done();vignette(lerp(.25,.5,k),'#120a2a')},
'hop-ly-tat'(s){const p=s.on('paying workers',1.2,.2,inOut),c2=s.on('paying workers',.55,.4,inOut),n=s.on('a drink',.8,.1,inOut),tat=s.on('never see again',.22,-.25);
  camera(lerp(lerp(650,1330,c2),1010,n),lerp(lerp(560+40*sin(s.t),640,c2),540,n),lerp(lerp(1.72-.16*smooth(s.t/2),1.75,c2),1.02,n),.012*sin(s.t*.9)*(1-n));bg('#241a44','#3a2a5c','#5a4070');for(let i=0;i<9;i++){g.save();fade(.5);longMao(-10+i*260,760,190,500+80*sin(i*2),'#46376f',0,{seed:i,vach:1});g.restore()}
  den(330,-20,1.5,.8*(1-tat),{day:150,khoi:tat>0});glow(700,460,900,'#ffcf6a',.35*(1-tat));
  box(-200,120,2400,26,'#6b4a7a');for(let i=0;i<6;i++){const x=1130+i*140;line(x,146,x,172,KEM2,8);if(i<5||n>.7)keo(x,232,.95,.02,'#a9b8d0',PI+.05*sin(s.t*1.6+i)*(1+(i===5?3*(1-tat):0)))}
  box(-200,800,2400,500,'#7a4636');box(-200,800,2400,22,'#a5683d');for(let i=0;i<8;i++)curve(-100+i*300,860+20*(i%3),60+i*300,850+20*(i%3),200+i*300,870+20*(i%3),'#66372c',6);
  at(700,620,-.02);path('M-470-330Q-240-372 0-330Q240-372 470-330V230Q240 190 0 232Q-240 190-470 230Z','#5a2a35');path('M-450-340Q-230-380 0-340V214Q-230 174-450 210Z',KEM);path('M450-340Q230-380 0-340V214Q230 174 450 210Z','#fbe6c2');line(0,-338,0,212,'#d9b98a',6);
  // mỗi cột một tuổi: cốc sữa rơi xuống trang giấy, càng về sau càng vắng
  const C=[5,5,4,2,1,0,0],m=C.length,lat=s.on('It makes sense',1.9,.1,x=>x);for(let c=0;c<m;c++){const x=-390+c*130,h=C[c];line(x-46,150,x+46,150,'#a63f45',6);const u=clamp(lat*m-c*.86);if(u<=0)continue;for(let q=0;q<h;q++){const e=clamp(u*2.4-q*.32);if(e>0){at(x-6,146-q*82-160*(1-outCubic(e)),.3*(1-e),.5,.5*(1-.22*bump(e,.8,.9,.92,1)));fade(e*3);coc(0,0,1,{sua:.95});done()}}if(!h&&u>.1){g.save();g.lineCap='round';line(x-22,86,x+22,130,'#ee5a4a',12*outBack(u*2));line(x+22,86,x-22,130,'#ee5a4a',12*outBack(u*2-.4));g.restore()}}done();
  // hộp lương: xu cuối cùng lăn ra, thợ úp hộp lắc
  const lac=bump(p,.55,.7,.9,1);at(1290,800-90*lac,.16*lac*sin(s.t*26));path('M-150-150H150L132 0H-132Z','#a5683d');path('M60-150H150L132 0H60Z','#8a5230');line(-146,-104,146,-104,VANG,10);xoan(0,-52,26,VANG,7,2);oval(0,-150,150,26,'#3b1a26');const cn=round(12*(1-clamp(p*2)));for(let i=0;i<cn;i++)oval(-90+(i%5)*44,-152-floor(i/5)*16,32,12,i%2?VANG:'#e9a83a');
   if(p>.6&&tat<.6){g.save();fade(1-tat);at(0,-60,0,outBack((p-.6)/.3));tag(0,0,'0',{size:88,b:'#a63f45',r:.05});done();g.restore()}done();
  for(let i=0;i<4;i++){const q=clamp((s.hit('paying workers')+.25-i*.2)/.6);if(q>0&&q<1){at(lerp(1290,1560+i*20,q),620-240*sin(q*PI)+130*q,q*8);oval(0,0,30,30*abs(cos(q*9))+6,VANG);done()}}
  // thợ cuối: nhìn hộp rỗng, treo kéo lên, giật dây tắt đèn
  const w=n;tho(lerp(1690,1720,w),850,2.1,{dir:w>.3?1:-1,keoCo:w<.7?1:0,cat:0,cx:w<.7?lerp(96,70,w):96,cy:-86-90*w,sang:.7*(1-tat*.6),met:.35,mood:.7,smile:lerp(.2,-.4,p),look:w>.3?[.4,-.8]:[.7,.3],seed:1,rh:w>.7?[lerp(64,-6,tat),lerp(-150,-60,tat)]:undefined});
  if(tat>0){dim(.8*tat,'#0c0824');const e=blink(s.t*1.6,.3);g.save();fade(tat);eyes(1737,581,30,{gap:2.7,look:[-.4,.2],shut:e,mood:.6,bc:'#7fe6c6'});g.restore();for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(.35*sin(u*PI)*tat);dot(330+30*sin(u*6+i),200-160*u,18+18*u,'#b7a6d8');g.restore()}}
  done();vignette(.42,'#120a2a')},
'thu-vat'(s){const A=[s.at('Cats do it'),s.at('Mice do it'),s.at('cows do it')],e=s.on('In every other mammal',.9,.25,inOut),c=s.on('closes after childhood',.6,.2);
  if(e<1){bg(KEM);const tat=i=>1-smooth((s.t-A[i]-.25)/.3),nl=(i,cx,c1,c2)=>{box(cx-420,-50,840,1200,vgrad(0,H,c1,c2));for(let q=0;q<6;q++){g.save();fade(.3);xoan(cx-260+(q%2)*480,150+q*160,56,KEM,9,2.2,q);g.restore()}box(cx-420,900,840,300,dark(c2,.35));rang(cx-420,cx+420,900,34,16,dark(c2,.35))};
    const nh=i=>1+.05*bump(s.t,A[i]-.1,A[i]+.1,A[i]+.25,A[i]+.6);g.save();if(e>0){g.translate(960,540);g.scale(1+e*.2,1+e*.2);g.translate(-960,-540)}
    split(3,[cx=>{nl(0,cx,'#8fe3c4','#35b09a');at(cx,900,0,nh(0));meo(0,0,1.7,{bung:tat(0),shut:tat(0)<.5?undefined:0});done()},cx=>{nl(1,cx,'#ffd9a0','#e58a58');at(cx,900,0,nh(1));chuot(0,0,1.85,{bung:tat(1)});done()},cx=>{nl(2,cx,'#c79bd0','#7a4a86');at(cx+36,900,0,nh(2));bo(0,0,1.12,{bung:tat(2),look:tat(2)<.5?[-.7,.7]:[.3,.1],mood:tat(2)<.5?.9:0,smile:tat(2)<.5?-.2:.5,dir:-1});done()}],{p:.55+s.t/.5,line:KEM});g.restore()}
  if(e>0){g.save();g.beginPath();g.arc(960,620,max(.01,e*1250),0,TAU);g.clip();const p=GIO.dem;camera(lerp(620,1080,smooth((s.hit('In every other mammal')-.6)/3)),640,1.32);lang(p,{dx:500,nha:0,trang:[960,300,150],y:820});
    const L=[['ngua',210,830,1.15],['cho',500,930,1.1],['de',760,840,1.1],['tho',1010,960,1.15],['lon',1270,860,1.15],['meo',1500,960,.72],['bo',1740,850,.8]];
    L.forEach(([k,x,y,sc],i)=>{const o=1-smooth((c*9-i*.9)/.6),yy=y+3*sin(s.t*2+i);k==='meo'?meo(x,yy,sc,{bung:o,seed:i}):k==='bo'?bo(x,yy,sc,{bung:o,dir:-1,seed:i}):thu(k,x,yy,sc,{bung:o,seed:i,dir:i%2?-1:1})});
    done();g.restore();if(e<1)ring(960,620,e*1250,KEM,24)}
  vignette(.28,'#1a1030')},
'rot-sua-dong'(s){const r=s.t-s.at('pour fresh milk')+.1,n=s.on('Nobody snips',.6,.2),f=s.on('floats right past',1.2,.2,inOut),muc=lerp(1180,770,outCubic(r/1.6)),dx=max(0,r)*200;camera(lerp(960,1040,f),lerp(440,600,smooth((r+.6)/1.2)),lerp(1.12,1,smooth(s.t/2))+.12*n-.06*f);
  nenXuong(.04,dx*.25);for(let i=-1;i<5;i++){const w=560,k=floor(dx*.5/w)+i,x=i*w-dem(dx*.5,w)+230;longMao(x,1120,330,860+90*rand(k*3+2),mauX('giua',.06),0,{seed:k});cuaTron(x+30,560,64,0,.12,{bien:1});banCong(x,660,330,.05);line(x-86,456,x-86,470,NAU,7);keo(x-86,512,.7,.02,'#8f93b8',PI+.05*sin(s.t*2+k));den(x-60,120,.75,0,{seed:k})}
  // mạng nhện lười nhác
  for(let i=0;i<2;i++){at(180+i*1420,100,0,i?-1:1,1);for(let q=1;q<5;q++){g.beginPath();for(let a=0;a<5;a++){const u=a/4*PI/2,v=q*44;a?g.quadraticCurveTo(cos(u-PI/16)*v*.84,sin(u-PI/16)*v*.84,cos(u)*v,sin(u)*v):g.moveTo(v,0)}pen('#b7a6d866',4)}for(let a=0;a<5;a++)line(0,0,cos(a/4*PI/2)*190,sin(a/4*PI/2)*190,'#b7a6d866',4);done()}
  if(r<.3){const v=smooth((r+.3)/.6);if(v<1){const zz=1+3.2*inCubic(v);g.save();fade(1-smooth((v-.6)/.4));g.translate(960,620);g.scale(zz,zz);g.translate(-960,-620);const p=GIO.toi;lang(p,{dx:2300,trang:[430,230,100]});const u=smooth((s.t-.15)/.8);dan('ba',240,1000,1.5,{seed:4,smile:.8,look:[.7,-.2],rh:[86,-110],cam(){coc(0,36,.55,{sua:.7})}});dan('rau',1690,1000,1.55,{dir:-1,seed:6,smile:.8,rh:[90,-150],shut:1,cam(){coc(0,36,.55,{rot:-1})}});dan('bim',940,1130,2.9,{bung:0,seed:2,smile:.9,ria:0,nod:-.16*u,shut:u>.6?1:undefined,look:[.3,-.6],lh:[-88,-22],rh:[lerp(96,100,u),lerp(-100,-150,u)],cam(){coc(0,36,.6,{rot:-1.05*u,sua:u>.5?0:.8})}});vignette(.3,p.toi);g.restore()}}
  if(r>0){const x=960,yb=min(muc+20,-120+r*2600),w=150*(.8+.2*smooth(r*2))*(1-.55*f);path(`M${round(x-w*.6)} -400H${round(x+w*.6)}L${round(x+w*.72+10*sin(s.t*9))} ${round(yb)}H${round(x-w*.72+8*sin(s.t*8+1))}Z`,'#fffaf0');path(`M${round(x+w*.2)} -400H${round(x+w*.6)}L${round(x+w*.72+10*sin(s.t*9))} ${round(yb)}H${round(x+w*.3)}Z`,'#e6dcef');glow(x,yb,420,'#fff3dc',.45);
    dongSua(muc,900,{dx:-dx,s:.86,amp:22});for(let i=0;i<14;i++){const u=frac(s.t*1.5+i/14);dot(x+(rand(i)-.5)*460*u,muc-150*sin(u*PI)*rand(i+5),14*(1-u)+4,'#fffaf0')}
    const C=[[0,1.55,0],[430,1.2,1],[-470,1.3,2],[860,1.05,3],[-900,1.15,4]];for(const [ox,sc,i]of C){const vao=clamp(r/1-.25*i),xx=x+ox*vao+f*(i%2?500:380)*(1+i*.12)+30*sin(s.t+i*2),yy=lerp(-200,muc+34+(i%3)*66+14*sin(s.t*2.4+i),outCubic(vao));if(vao>0)cap(xx,yy,sc,{seed:i,rot:.14*sin(s.t*1.7+i),look:n>.4?[i%2?.8:-.8,-.6]:[.4,-.3],mood:.8,smile:n>.4?-.3:.5,open:n>.4?.3+.3*abs(sin(s.t*4+i)):.2})}
    // gõ cửa mà không ai ra
    if(n>0&&f<.8)for(let i=0;i<3;i++){const u=frac(s.t*1.6+i/3);g.save();fade((1-u)*.8*(1-f));ring(830+0*i,560,70+u*70,KEM,7,-.6,.6);g.restore()}}
  done();vignette(.45,'#0c0824')},
'vi-khuan'(s){const d=s.at('delivered dessert')-.25,k=s.t-d,w=s.on('Trillions',.8,.25,inOut),cl=['#b6e34f','#ff9f5a','#c79bff','#ffd34d','#7fe6c6','#ff8fc0'];camera(960,lerp(420,560,smooth(s.t/1.6)),lerp(1.24,1,w)+.08*smooth(k/.8));nenGia(s.t);
  // đám đông sau
  for(let r=0;r<3;r++)for(let i=0;i<13;i++){const x=(i+.5*(r%2))*160-30+20*rand(i+r*9),y=440+r*96;g.save();khuan(x,y+8*sin(s.t*2.5+i*1.7+r),.72+.12*r,{c:mix(cl[dem(i+r*2,6)],'#4a2470',.5-.17*r),seed:i+r*13,tay:0,look:k>0?[0,-1]:[sin(s.t+i)*.6,.1],open:k>0?.6:0,nhay:k>0?.5:0});g.restore()}
  for(let i=0;i<4;i++)den(240+i*480,-40,1,1,{seed:i,day:110+40*(i%2)});
  // bàn dài trải khăn
  g.save();g.translate(0,lerp(200,0,outCubic(s.t/.8)));path('M-100 830H2020V1300H-100Z','#8a4a44');box(-100,806,2120,54,KEM,10);for(let i=0;i<18;i++)path(`M${-90+i*120} 852h112l-56 58z`,i%2?DAT:KEM);
  const P=[170,560,960,1350,1750,2150];P.forEach((x,i)=>khuan(x,806,1.95,{c:cl[i],seed:i,yem:1,look:k>0?[0,-1]:[i<3?.6:-.6,.2],mood:k>0?.9:.1,open:k>0?.85:.12+.12*sin(s.t*3+i),nhay:k>.2?.6:0,len:42+8*(i%3)}));
  P.forEach((x,i)=>{oval(x+190,836,96,20,'#c9b0a0');oval(x+190,830,94,17,'#ffffff');});g.restore();
  // mưa đường
  if(k>0)for(let i=0;i<16;i++){const t0=i*.13,u=k-t0;if(u<0)continue;const x=120+dem(i*617,1700),yd=i<6?P[i]+0:0,X=i<6?P[i]+190:x,Y=i<6?min(806,-160+1500*u*u):-160+1250*u*u;if(Y<1300)cap(X,Y,i<6?1.05:.8+.3*rand(i),{seed:i,rot:i<6&&Y>=806?0:u*2*(i%2?1:-1),mood:.9,open:.5,smile:-.2})}
  done();if(k>0&&k<.5)glow(960,-60,900,'#fff3dc',.7*(1-k*2));vignette(.4,'#1c0a38')},
'tiec'(s){const k=s.at('everybody makes gas'),g0=s.t-k+.2,cl=['#b6e34f','#ff9f5a','#c79bff','#ffd34d','#7fe6c6','#ff8fc0'],b=abs(sin(s.t*5.2)),ep=smooth((g0-.6)/2.2);camera(960,560,1.06+.018*b-.05*ep,.012*sin(s.t*2.6));nenGia(s.t,1);
  // quả cầu gốm lấp lánh
  at(960,-20);line(0,0,0,170,KEM,6);dot(0,230,82,DAT);clip(()=>g.arc(0,230,80,0,TAU),()=>{for(let r=0;r<6;r++)for(let i=0;i<9;i++){const u=frac(i/9+s.t*.12+r*.05)*2-1;box(u*86-9,156+r*27,17*sqrt(1-u*u*.9),22,[KEM,VANG,'#ff7a5a',BH][dem(i+r,4)],4)}});done();for(let i=0;i<8;i++){const a=i/8*TAU+s.t*.4;g.save();fade(.18);poly([[960+cos(a)*80,210+sin(a)*80],[960+cos(a-.07)*1600,210+sin(a-.07)*1600],[960+cos(a+.07)*1600,210+sin(a+.07)*1600]],[KEM,VANG,'#ff7a5a',BH][i%4]);g.restore()}
  for(let r=0;r<2;r++)for(let i=0;i<11;i++)khuan((i+.5*(r%2))*190-20,680+r*80,.68+.14*r,{c:mix(cl[dem(i+r*2,6)],'#4a2470',.4-.2*r),seed:i*2+r*7,nhay:1,mu:i%2,open:.4});
  const P=[[210,980,1.75],[620,1030,2],[1080,1010,1.9],[1500,1030,2.05],[1840,970,1.7]];P.forEach(([x,y,sc],i)=>khuan(x,y,sc,{c:cl[i],seed:i,nhay:g0>0?.5:1,mu:1,open:g0>0?.2:.75,smile:1,shut:0,mood:g0>0?.9:.2,look:g0>0?[0,-.6]:[sin(s.t*3+i),0]}));
  // khí: mỗi đứa một bóng, lớn dần, ép kín khung
  for(let i=0;i<24;i++){const u=g0-.09*i;if(u<0)continue;const q=P[i%5],e=outCubic(u/1.5),x=q[0]+(rand(i+2)-.5)*560*e+30*sin(s.t*1.4+i),y=q[1]-150-(760*rand(i+7)+120)*e;bongKhi(x,y,(46+120*rand(i+11))*outBack(clamp(u/1.1))*(1+.5*ep),{seed:i,mat:i%4===0,c:['#d6f59a','#c8f08a','#e8f7a0'][i%3],a:.86})}
  if(g0<0||1)for(let i=0;i<30;i++){const u=frac(rand(i)+s.t*.28);at(W*rand(i+40),-40+1160*u,s.t*3+i);box(-8,-14,16,28,[KEM,VANG,'#ff7a5a',BH][i%4],3);done()}
  done();vignette(.35,'#1c0a38')},
'nuoc-keo'(s){const n=s.t-s.at('pulls in water')+.2,o=s.at('only one way out')-.2,k=s.t-o,xoay=smooth((k+.6)/1);
  const cat=s.on('way out',.12,-.55);if(cat<1){camera(960,540,1+1.6*inCubic(clamp(k/1.1)),.05*sin(s.t*2));nenGia(s.t);const m=lerp(930,620,smooth(n/1.5));
    // cửa duy nhất, có đèn hai bên
    const kr=.75+.25*smooth((k+.4)/.5);for(const d of[-1,1])den(960+d*250,250,1.1,.5+.5*xoay,{seed:d+2});glow(960,540,360,'#ffd35a',.6*xoay);cuaTron(960,540,150*kr,xoay*(.35+.12*sin(s.t*20)*clamp(k*2)));
    for(const d of[-1,1])if(n>0)for(let i=0;i<4;i++){const y=170+i*170;g.save();g.lineCap='round';curve(960+d*1000,y,960+d*(840-60*sin(s.t*3+i)),y+30,960+d*(780-40*i),y+260,'#7fd8ea',34*smooth(n*1.6-i*.2));g.restore()}
    if(n>-.3){g.save();fade(clamp((n+.3)*3));dongSua(m,900,{c:'#8fe6f0',dx:s.t*300,amp:30});g.save();fade(.55);dongSua(m+70,900,{c:'#4fb8d6',dx:s.t*420,amp:26});g.restore();g.restore()}
    for(let i=0;i<9;i++){const a=i/9*TAU+s.t*lerp(.5,2.2,xoay),R=lerp(620,330,xoay)*(1-.5*clamp(k/1.1)),x=960+cos(a)*R*1.25,y=lerp(m+20+(n<0?-60*abs(sin(s.t*5+i)):30*sin(s.t*2+i)),560+sin(a)*R*.7,xoay);if(i%3===0)khuan(x,y+70,1.5,{c:['#b6e34f','#ff9f5a','#c79bff'][i/3],seed:i,mood:1,open:.6,smile:-.4,look:xoay>.4?[clamp((960-x)/300,-1,1),0]:[0,-.4],mu:1,rot:.3*sin(s.t*3+i)});else if(i%3===1)bongKhi(x,y-60*(1-xoay),120,{seed:i,mat:1});else cap(x,y,1.3,{seed:i,mood:.9,open:.4,smile:-.3,rot:a})}
    done();vignette(.42,'#1c0a38')}
  else{const p=GIO.dem,q=s.t-(s.at('way out')+.6);camera(960,560,1.12-.08*smooth(q/.8));lang(p,{dx:1500,trang:[960,230,120]});for(const [x,y,sc,i]of[[330,850,.95,1],[960,840,1,2],[1590,850,.95,3]])buiCay(x,y,sc,{c:dark(p.bui,.1),key:'dx',seed:i+2,rung:1,mat:1,nhin:[.7*sin(s.t*2+i),-.2]});for(const [x,y,sc,i]of[[60,1060,1.1,4],[660,1080,1.15,5],[1290,1080,1.15,6],[1880,1060,1.1,7]])buiCay(x,y,sc,{c:p.bui,key:'dg',seed:i+2,rung:1,mat:1,nhin:[.7*sin(s.t*2.4+i),-.5]});
    for(let i=0;i<24;i++){const u=frac(s.t*.9+i/24);g.save();fade(1-u);at(60+i*80+40*sin(i),760-300*sin(u*PI)+u*240,u*7+i,1.5);path('M0 0Q13-20 0-44Q-13-20 0 0Z',i%2?p.co:'#6fd2b6');done();g.restore()}
    dom(1010,330,.8,{glow:1,look:[.1,.8],mood:1,smile:-.1,open:.2});done();vignette(.35,p.toi)}},
});
// ruột già: hang tím nhiều ngăn
function nenGia(t,vui=0){bg('#2b1050','#56207a','#8a2f86');glow(960,420,1000,vui?'#ff8fc0':'#c45ab8',.45);for(let i=0;i<7;i++){const x=-60+i*340,b=8*sin(t*1.1+i);path(`M${x} -80Q${round(x+170)} ${round(330+b)} ${x+340} -80Z`,'#6a2a8a');path(`M${x+30} -80Q${round(x+170)} ${round(270+b)} ${x+310} -80Z`,'#7d3799');curve(x+90,40,x+130,130+b,x+190,150+b,'#b86cc8',9)}for(let i=0;i<8;i++){g.save();fade(.35);xoan(100+i*250,430+60*(i%2),50,'#d98ad0',8,2.1,i);g.restore()}g.beginPath();g.moveTo(-100,1300);for(let i=0;i<9;i++){const x=-100+i*270;g.quadraticCurveTo(x+135,520+24*sin(t+i),x+270,640)}g.lineTo(2300,1300);fill('#48196c')}
function meo(x,y,s,o={}){const {bung=null,t=T,seed=0,dir=1}=o,c='#f08a4a',d='#c8603a';at(x,y,0,s*dir,s);softShadow(0,4,130,18,.35);g.save();g.lineCap='round';g.beginPath();g.moveTo(80,-30);g.bezierCurveTo(170,-20,170,-120,130+14*sin(t*2+seed),-170);pen(d,28);g.restore();path('M-84 0C-110-110-70-200 0-204C70-200 110-110 84 0Q0 22-84 0Z',c);path('M24-202C80-180 108-100 84 0Q60 10 30 12C70-60 70-150 24-202Z',d);for(const e of[-1,1]){oval(e*44,-2,32,16,'#ffd9b0')}
  if(bung!=null)cuaBung(0,-86,46,bung,{t});at(0,-236,.04*sin(t*1.6+seed));poly([[-74,-20],[-70,-108],[-14,-62]],c);poly([[74,-20],[70,-108],[14,-62]],d);poly([[-62,-40],[-60,-84],[-30,-60]],'#ffb3a0');oval(0,-10,86,68,c);for(let i=-1;i<2;i++)line(i*20,-74,i*15,-48,d,9);oval(0,18,34,22,'#ffe6c8');eyes(0,-16,19,{gap:4,seed,look:[0,.4],c:'#fff6c8',shut:o.shut===0?0:undefined,bc:NAU});path('M-9 4h18l-9 10z','#ee5a4a');mouth(-8,18,16,{smile:.8});mouth(8,18,16,{smile:.8});for(const e of[-1,1])for(let i=0;i<3;i++)line(e*40,12+i*9,e*96,4+i*14,KEM,4);done();done()}
function chuot(x,y,s,o={}){const {bung=null,t=T}=o,c='#8a7aa8',d='#66587f';at(x,y,0,s);softShadow(0,4,110,16,.35);g.save();g.lineCap='round';g.beginPath();g.moveTo(-66,-16);g.bezierCurveTo(-150,0,-150,-90,-112+10*sin(t*3),-130);pen('#ffb3a0',12);g.restore();path('M-78 0C-100-90-60-180 0-184C60-180 100-90 78 0Q0 20-78 0Z',c);path('M22-182C72-160 98-90 78 0Q50 12 30 12C64-50 62-130 22-182Z',d);oval(-30,2,28,13,'#ffb3a0');oval(34,2,28,13,'#ffb3a0');if(bung!=null)cuaBung(0,-74,42,bung,{t});
  at(4,-202,.05*sin(t*3));for(const e of[-1,1]){dot(e*62,-54,46,e<0?c:d);dot(e*62,-54,30,'#ffb3a0')}path('M-66-20C-66-76 66-76 66-20C60 24 30 46 6 48C-26 46-60 24-66-20Z',c);eyes(2,-18,17,{gap:3.5,seed:2,bc:NAU,look:[0,.4]});dot(6,32,12,'#ee5a4a');box(-3,46,9,16,'#ffffff',2);box(7,46,9,16,'#ffffff',2);for(const e of[-1,1])for(let i=0;i<2;i++)line(6+e*20,32+i*8,6+e*68,24+i*16,KEM,4);
  // mẩu phô mai
  done();at(66,-86,.1+.05*sin(t*5));path('M-34 20L40 20L40-6L-34-34Z',VANG);dot(6,4,7,'#e09a30');dot(-16,2,5,'#e09a30');done();dot(50,-68,12,'#ffb3a0');done()}
// thú trong đàn: dáng gốm vẽ, mỗi loài một nét
function thu(k,x,y,s,o={}){const {bung=null,t=T,seed=0,dir=1}=o,K={ngua:['#7a4a5a',NAU],cho:['#d99a5a','#8a5230'],de:['#e9e0d6','#b8a79a'],tho:['#f3d0b8','#c98a7a'],lon:['#f0a0a0','#c96a76']}[k],[c,d]=K;at(x,y,0,s*dir,s);softShadow(0,4,150,18,.4);
  if(k==='tho'){path('M-84 0C-110-80-50-130 10-124C80-120 100-60 86 0Q0 18-84 0Z',c);dot(-86,-34,24,'#ffffff');for(const e of[0,1]){at(50+e*26,-170,.12*e+.05*sin(t*2+seed));oval(0,-52,17,58,e?c:d);oval(0,-50,8,42,'#ff9aa0');done()}dot(62,-130,50,c);eyes(74,-138,11,{gap:2.8,seed,bc:d});dot(98,-120,7,'#ee5a4a');if(bung!=null)cuaBung(-6,-58,36,bung,{t})}
  else{const cao=k==='ngua'?150:k==='de'?104:k==='cho'?96:76,L=k==='ngua'?120:96;g.save();g.lineCap='round';for(const q of[-1,-.72,.72,1])line(q*L*.8,-cao,q*L*.8,-8,abs(q)<1?d:c,k==='ngua'?26:22);g.restore();path(`M${-L}-${cao+80}C${-L*.3}-${cao+104} ${L*.4}-${cao+96} ${L}-${cao+86}C${L+26}-${cao+30} ${L}-${cao-10} ${L*.6}-${cao-14}Q0-${cao-34}-${L*.7}-${cao-10}C${-L-26}-${cao+10}-${L+20}-${cao+60}-${L}-${cao+80}Z`,c);
    const hx=L+20,hy=-cao-110;if(k==='ngua'){path(`M${L-40}-${cao+80}L${hx-6} ${hy-70}L${hx+50} ${hy-46}L${L+16}-${cao+30}Z`,c);path(`M${L-60}-${cao+90}Q${L-50} ${hy-60} ${hx+4} ${hy-92}L${hx+4} ${hy-50}Q${L-14} ${hy} ${L-24}-${cao+70}Z`,d);at(hx+26,hy-60,.35);oval(26,14,62,32,c);oval(66,20,24,24,'#d9a8a0');done();eye(hx+34,hy-60,10,{});poly([[hx+4,hy-82],[hx+14,hy-122],[hx+30,hy-86]],c);curve(-L,-cao-70,-L-50,-cao-40,-L-40+8*sin(t*2),-cao+50,d,22)}
    else{at(hx,hy+50);if(k==='de'){curve(-4,-40,-20,-90,-56,-96,d,13);curve(14,-42,6,-98,-30,-112,d,13);path('M20 44L30 90L42 42Z',d)}oval(10,0,52,46,c);oval(48,14,30,22,k==='lon'?'#ffc0b8':k==='de'?'#ffffff':d);if(k==='lon'){dot(44,14,5,NAU);dot(58,14,5,NAU);poly([[-20,-34],[-14,-72],[16,-44]],d)}else dot(72,8,9,NAU);if(k==='cho')path('M-20-40C-60-40-56 20-34 26C-18 10-14-20-20-40Z',d);if(k==='de')path('M-30-14Q-66-10-70 12Q-44 16-26 4Z',d);eyes(14,-10,10,{gap:2.7,seed,bc:d});done();k==='lon'?ring(-L-18,-cao-50,16,d,8,0,5):curve(-L,-cao-66,-L-46,-cao-90,-L-50+16*sin(t*6+seed),-cao-130,k==='de'?d:c,18)}
    if(bung!=null)cuaBung(-4,-cao-42,40,bung,{t})}done()}

// ==== src/12-la.js
// ===== CHƯƠNG 3: ai mới là kẻ lạ
KZ.enter({'ke-om':{type:'iris',x:1010,y:430,len:.7},'lat-binh':{type:'cut'},'ke-dot-bien':{type:'fade',len:.5,c:'#0a0f26'}});
// tranh quanh bình: mặt A = cả làng ôm bụng + kẻ khác người trong vầng sáng; mặt B = cả làng đứng ngay ngắn, đèn tắt đúng giờ
function tranhLat(u,o={}){const {hao=1,tat=0,haoB=0}=o,t=T;line(-460,112,460,112,NAU,5);const A=-1050*u,B=A+1050;
  if(A>-900){for(let i=0;i<4;i++){const x=A-318+i*112;at(x,112,.26+.04*sin(t*6+i),1.6);hinhGom('dung',0,0,1);done();for(let q=0;q<2;q++)curve(x-6+q*26,-94-8*sin(t*5+q+i),x+6+q*26,-112,x-4+q*26,-128,NAU,5)}
    if(hao>0){g.save();fade(hao);for(let i=0;i<14;i++){const a=i/14*TAU+t*.15;poly([[A+250+cos(a-.07)*112,0+sin(a-.07)*112],[A+250+cos(a)*150,sin(a)*150],[A+250+cos(a+.07)*112,sin(a+.07)*112]],DAT)}ring(A+250,0,102,DAT,8);g.restore()}
    for(let i=0;i<3;i++)box(A+196+i*36,74,32,34,NAU,4);hinhGom('ngoi',A+246,74,1.4)}
  if(B<900){for(let i=0;i<5;i++){const x=B-340+i*118,o2=1-smooth(tat*6-i);if(haoB>0){g.save();fade(haoB);ring(x,-70,46,DAT,7);for(let q=0;q<9;q++){const a=-PI+q/8*PI;line(x+cos(a)*56,-70+sin(a)*56,x+cos(a)*74,-70+sin(a)*74,DAT,6)}g.restore()}hinhGom('dung',x,112,1.6,{bung:o2});if(o2<.5)dot(x,6,9,KEM)}
    for(let i=0;i<3;i++)box(B+262+i*34,74,30,34,NAU,4);hinhGom('ngoi',B+306,74,1.4,{bung:1,dir:1})}}
// trong nhà, đêm, quanh bếp lửa
function trongNha(){bg('#2a1220','#5a2332','#8a3a38');stamp('trongNha',-100,-100,2120,1280,()=>{g.translate(100,100);for(let i=0;i<11;i++){const x=-60+i*200;path(`M${x} -100L${960+(x-960)*1.12} 760h26L${x+30} -100Z`,'#43192a')}for(let r=0;r<4;r++)line(-100,90+r*190,2100,90+r*190,'#4e1e2e',12);for(let i=0;i<60;i++)oval(rand(i)*2100,rand(i+80)*760,20+24*rand(i+5),6,alpha('#b3543f',.35));
    for(const [x,y]of[[180,300],[430,170],[1560,170],[1800,320]]){line(x,-100,x,y-120,'#c98a4a',6);for(let q=0;q<5;q++)oval(x-26+q*13,y-60+20*(q%2),12,44,q%2?'#4f8f5a':'#7fae5a',(q-2)*.22)}
    box(-100,760,2200,20,'#a5503f');box(-100,780,2200,500,'#3c1626');for(let i=0;i<8;i++)xoan(80+i*260,900+40*(i%2),44,'#5a2434',9,2.1,i)})}
function lua(x,y,s){glow(x,y-60*s,760*s,'#ff9a3a',.55+.05*sin(T*9));for(const r of[-.5,.5,0]){at(x,y,r,s);box(-90,-14,180,28,'#5a2a35',14);dot(90,0,14,'#c98a4a');done()}for(const [d,k]of[[-46,.9],[44,1],[0,1.5]])flame(x+d*s,y-6,k*s,{seed:d});for(let i=0;i<7;i++){const u=frac(T*.5+i/7);g.save();fade(1-u);dot(x+(rand(i)-.5)*160*s+20*sin(T*2+i),y-90*s-u*380*s,5*s*(1-u)+2,'#ffd35a');g.restore()}for(let i=0;i<7;i++)oval(x-130*s+i*43*s,y+24*s+8*(i%2),30*s,18*s,i%2?'#6d5a70':'#8a7488')}
KZ.film({
'ke-om'(s){const h=s.on('the odd one was healthy',.6,.1),q=s.on('right',.4,.1,outBack),v=s.on('the village was sick',.5,.2);camera(lerp(1010,960,smooth(s.t/2))-90*v*(1-h)+150*h*(1-q),lerp(560,540,s.p),lerp(1.3,1.02,smooth(s.t/2))+.22*bump(s.t,s.at('the village was sick')-.1,s.at('the village was sick')+.5,s.at('That is how')-.1,s.at('That is how')+.6));
  trongNha();lua(300,900,1.05);
  at(1010,560);box(-250,374,500,40,'#8a4a34',10);for(const d of[-1,1])box(d*190-22,404,44,130,'#6b3528',8);binhGom(0,0,.94,{ve(){tranhLat(0,{hao:h})},xoay:.03*sin(s.t)});done();
  dan('lao',1610,960,2,{dir:-1,seed:2,smile:.8,open:talk(s.t,q>0?0:1)*.7,mood:.5,look:[.8,.1],rh:[lerp(96,132,h),lerp(-96,-128,v)],nod:.04*sin(s.t*3)});
  // lũ trẻ ngồi nghe, bóng lưng
  for(const [x,sc,i]of[[420,1.05,1],[700,.9,2],[1290,.95,3]]){at(x,1120+4*sin(s.t*2+i),.05*sin(s.t*1.4+i),sc*1.3);path('M-110 60C-110-60-60-110 0-110C60-110 110-60 110 60Z',['#3c4a5c','#5a2f4c','#2f4f52'][i-1]);dot(0,-160,76,'#2a1220');for(let k=0;k<3;k++)curve(0,-226,-14+k*14,-250,-22+k*22,-262,'#2a1220',9);path('M66-130C84-160 80-190 60-210','#ff9a4a',5);curve(-70,-190,-84,-150,-66,-120,'#ff9a4a',6);done()}
  done();vignette(.45,'#160814')},
'lat-binh'(s){const u=s.on('turn it around',1.3,.25,inOut),t0=s.at('Every workshop'),t1=s.at('right on time')+.3,tat=clamp((s.t-t0)/(t1-t0)),hb=s.on('perfectly',.6,.1),ck=smooth((s.t-t0+.5)/1.4),tr=sin(u*PI);trongNha();g.save();fade(.8);lua(170,980,1.35);g.restore();camera(lerp(960,930,ck),lerp(540,640,ck),lerp(1.02,1.62,ck)+.05*s.p);
  const tay=d=>[960+d*(372-60*tr*(d>0?1:-.2)),872+d*tr*50];for(const d of[-1,1]){const [hx,hy]=tay(d);canhTay(960+d*170,640,hx+d*34,hy-6,-d,d<0?dark('#3cc0a0',.2):'#3cc0a0','#f3ae7c',92)}
  dan('lao',960,1190,3.1,{seed:2,bong:0,look:[u<.5?.7:-.5*hb,.9],mood:.4+.5*tr,smile:.9,open:.25*tr,nod:.12*tr-.05,lh:[-40,-60],rh:[50,-60]});
  binhGom(960,760,.96,{ve(){tranhLat(u,{hao:1,tat,haoB:hb})},xoay:u*1.2});
  // hai tay ôm bình mà xoay
  for(const d of[-1,1]){const [hx,hy]=tay(d);at(hx,hy,d*-.2,d*2.5,2.5);g.save();g.lineCap='round';oval(4,0,20,24,'#f3ae7c');for(let i=0;i<4;i++){line(2,-15+i*10,-24,-13+i*10,dark('#f3ae7c',.22),12);line(2,-16+i*10,-24,-14+i*10,i%2?'#f3ae7c':lite('#f3ae7c',.08),10)}g.restore();done()}
  if(u>.05&&u<.95)for(let i=0;i<5;i++){g.save();fade(.6*tr);curve(690+i*8,1010+i*22,960,1080+i*22,1230-i*8,1010+i*22,KEM,6);g.restore()}
  if(hb>0)for(let i=0;i<7;i++)spark(960+cos(i*.9+s.t*.7)*400,700+sin(i*.9+s.t*.7)*230,11*hb*(.6+.4*sin(s.t*5+i)),VANG);
  done();vignette(.42,'#160814')},
'ke-dot-bien'(s){const p=GIO.dem,m=s.on('A mutant',.5,.05),d=s.at('would not')-.1,tl=smooth((s.t-d)/.5),h=s.hit('A mutant'),z=lerp(1.02,1.12,smooth(s.t/2.4))+.1*outCubic((h+.05)/.45);camera(960,lerp(560,480,m),z,h>0&&h<.35?.008*sin(h*80):0);
  lang(p,{dx:2700,trang:[960,330,240],y:820,nha:0});for(const [x,y,sc,i]of[[180,828,.95,0],[520,820,.72,1],[1430,820,.74,2],[1780,830,1,3]])nhaDat(x,y,sc,{key:p.nha,tuong:p.nha,mai:p.mai,den:(s.t-d)/.9>i*.22?0:1,v:i%3});
  if(m>0){g.save();fade(.75*m);rays(960,700,{n:20,r:1700,c:'#ffe08a',a:.3,sp:.02});g.restore()}
  tuongDa(850,280,{dx:300,c:mix(p.tuong,'#ffcf8a',.25*m),key:'dem'});glow(960,700,lerp(420,760,m)*(1+.03*sin(s.t*6)),'#ffd35a',.4+.3*m);
  dim(.5*tl,'#050a1c');glow(960,700,620*tl,'#ffd35a',.7*tl);
  dan('la',960,850,2.35,{pose:'ngoi',bung:1,ria:1,lh:[-92,-20],rh:[100,-112+4*sin(s.t*2)],mood:m*.9,smile:.8,look:m>.5?[0,.8]:[.6*sin(s.t*1.2),-.1],open:.25*m,cam(){coc(0,36,.62,{sua:.7,sang:.25*m})}});
  if(h>0){shock(960,700,h,{r:900,c:'#ffe9a8',dur:.7,w:44})}
  // dân làng nhìn từ bụi cây, đèn bụng tắt
  for(const [x,y,sc,i]of[[90,1130,.95,1],[500,1190,.8,2],[1430,1190,.8,3],[1830,1130,.95,4]])buiCay(x,y,sc,{c:mix(p.bui,'#0a2f38',.25),key:'kd',seed:i+20,rung:.12,mat:1,nhin:[(960-x)/900,-.9]});
  for(let i=0;i<16;i++){const u=frac(s.t*.13+i/16);g.save();fade(.8*sin(u*PI)*m);dot(960+(rand(i)-.5)*900,980-u*760,4+5*rand(i+3),VANG);g.restore()}
  done();vignette(lerp(.3,.45,tl),p.toi)},
});

// ==== src/20-dotbien.js
// ===== CHƯƠNG 3 (tiếp): một chữ cái, hai phần ba thế giới
KZ.enter({'mot-chu':{type:'zoom',x:960,y:700,len:.7},'cong-tac':{type:'push',dir:'up',len:.6},'hai-phan-ba':{type:'cut'},'ban-la-ai':{type:'fade',len:.5,c:'#fff3dc'},'ban-goc':{type:'cut'},'mot-thanh-ty':{type:'iris',x:960,y:620,len:.6},'ket-cu':{type:'wipe',dir:'left',len:.55}});
const CHU={A:'#ff7a5a',C:'#35b09a',G:'#ffc95c',T:'#ff6f9f'};
// thang DNA xoắn chạy ngang. q = quãng trôi
function adn(y,amp,q,o={}){const {buoc=74,w=30,x0=-100,x1=W+100,c1='#e58a58',c2='#c8553d',k=.0062}=o,Y=(x,d)=>y+d*amp*sin((x+q)*k),n0=floor((x0+q)/buoc),n1=floor((x1+q)/buoc);
  const day=(d,truoc)=>{for(let x=x0;x<x1;x+=24){const c=cos((x+12+q)*k)*d;if((c>0)!==truoc)continue;line(x,Y(x,d),x+25,Y(x+25,d),d>0?c1:c2,w*(1+.35*c));line(x,Y(x,d)-w*.22,x+25,Y(x+25,d)-w*.22,alpha('#ffffff',.25),w*.22)}};
  day(1,false);day(-1,false);for(let i=n0;i<=n1;i++){const x=i*buoc-q,a=Y(x,1),b=Y(x,-1),m=(a+b)/2,L='ACGT'[dem(i*7+floor(i/3)*5,4)],R={A:'T',T:'A',C:'G',G:'C'}[L];if(abs(a-b)<w)continue;line(x,a,x,m,CHU[L],w*.72);line(x,m,x,b,CHU[R],w*.72);line(x-w*.18,a,x-w*.18,b,'#ffffff33',w*.16);dot(x,m,w*.3,KEM)}day(1,true);day(-1,true)}
// công tắc cổ: đế gốm, cần gạt gỗ bịt đồng. mo 0 = tắt, 1 = bật
function congTac(x,y,s,mo,o={}){const {rung=0}=o;at(x+rung*4*sin(T*60),y,0,s);softShadow(0,8,190,26,.4);path('M-170 0Q-176-120-130-150H130Q176-120 170 0Z',DAT);path('M60-150H130Q176-120 170 0H90Q110-90 60-150Z',dark(DAT,.2));line(-150,-34,152,-34,KEM,7);for(let i=0;i<5;i++)xoan(-116+i*58,-78,22,KEM,6,1.9,i%2?PI:0);
  oval(0,-150,86,20,NAU);const a=lerp(.85,-.85,mo);at(0,-146,a);line(0,0,0,-210,'#6b3a22',40);line(-8,-4,-8,-200,'#a5683d',14);dot(0,-226,46,VANG);dot(-12,-240,14,'#ffffff88');done();path('M-86-150Q0-122 86-150L80-128Q0-104-80-128Z',lite(DAT,.18));
  for(const d of[-1,1]){const on=d<0?mo:1-mo;dot(d*116,-176,20,NAU);dot(d*116,-176,14,mix('#4a2436',d<0?VANG:'#ee5a4a',on));if(on>.5)glow(d*116,-176,70,d<0?VANG:'#ee5a4a',.6*on)}done()}
function oChu(x,y,r,L,o={}){const {lat=1,c=CHU[L],sang=0}=o;at(x,y,0,r/60,r/60*max(.03,abs(lat)));if(sang)glow(0,0,170,c,sang);box(-54,-48,108,112,dark(c,.35),20);box(-54,-58,108,108,c,20);box(-42,-50,84,16,'#ffffff55',8);if(abs(lat)>.4)text(0,2,L,78,{c:L==='G'?'#5a2438':'#fffaf0',w:900,qa:o.qa??r>50});done()}
KZ.film({
'mot-chu'(s){const g1=s.at('Near the gene')-.35,c1=s.at('One letter')-.4,e1=smooth((s.t-g1)/.8),e2=smooth((s.t-c1)/.55),f=s.t-s.at('had changed')+.15,la=clamp(f/.3);
  bg('#1c2658','#4a2f7a','#a24d78');for(let i=0;i<12;i++){g.save();fade(.22);xoan(60+i*180,140+(i%3)*330,90,'#8f7ae0',12,2.6,i+s.t*.2);g.restore()}
  if(e2<1){const q=s.t*230,zz=lerp(2.2,1,smooth(s.t/1.6));camera(lerp(960,1010,e1),lerp(620,455,e1),zz*(1+.12*e1)*(1+2.2*inCubic(e2)));
    // các sợi DNA lùi xa
    g.save();fade(.35);adn(210,60,q*.35,{buoc:44,w:14,k:.01,c1:'#7d62c8',c2:'#5a45a0'});adn(960,70,q*.5+300,{buoc:50,w:17,k:.009,c1:'#8f62b8',c2:'#6a4598'});g.restore();
    adn(620,170,q,{w:38});
    // thợ cầm đèn đi dò dọc thang, nhún vai
    const wx=lerp(640,430,e1),nhun=bump(s.t,s.at('Almost nothing')-.1,s.at('Almost nothing')+.2,g1-.1,g1+.3);tho(wx,452-14*nhun,1.55,{keoCo:0,di:1-nhun,seed:2,look:nhun>.4?[0,.5]:[.8,.5],mood:nhun,smile:nhun?-.1:.5,lh:nhun>.3?[-92,-112]:undefined,rh:nhun>.3?[92,-112]:[88,-60]});if(nhun<.4){glow(wx+140,400,170,'#ffe08a',.8);den(wx+138,290,.55,1)}
    // công tắc đứng trên thang
    const v=outBack(clamp((s.t-g1-.2)/.6));if(v>0){const h=s.hit('like a switch'),gat=.5-.5*cos(clamp(h/1.5)*TAU);at(1330,lerp(-200,470,v));congTac(0,0,1.25,1-gat,{rung:h>0&&h<.12||h>.8&&h<.9?1:0});done();if(gat>.02){g.save();fade(gat*.5);box(-400,-400,2800,2000,'#0c0824');g.restore()}if(h>0&&h<.8)for(let i=0;i<10;i++){const a=-PI+i/9*PI;line(1330+cos(a)*260,220+sin(a)*230,1330+cos(a)*(300+90*h),220+sin(a)*(270+90*h),VANG,9*(1-h/.8))}
      const q2=s.on('for lactase',.5,.2,outBack);if(q2>0){at(870,452,0,q2);line(0,0,0,-150,'#6b3a22',16);box(-130,-300,260,170,'#a5683d',18);box(-114,-286,228,142,KEM,12);keo(-40,-206,.9,.3,'#8fb6c4',.5);cap(48,-204,.42);done()}}
    done()}
  if(e2>0){g.save();fade(smooth(e2*2-1));camera(960,540,lerp(1.5,1,smooth((s.t-c1-.2)/.8))+.16*smooth(f/.8),-.09);bg('#2a1c5a','#7a3a80','#ff9a7a');glow(960,520,900,'#ffcf8a',.5+.3*la);
    const S='TGTAGCCCCTGG',dx=0;for(let r=0;r<2;r++){const y=r?800:270;box(-200,y-38,2320,76,r?DAT:DAT2);box(-200,y-38,2320,18,'#ffffff33');for(let i=0;i<14;i++)xoan(-120+i*180,y+6,22,alpha(KEM,.6),6,1.8,i)}
    for(let i=0;i<12;i++){const x=960+(i-5)*196,m=i===5,L=S[i],bu={A:'T',T:'A',C:'G',G:'C'},ov=m?la:0,TT=m&&la>.5?'T':L,yy=6*sin(s.t*2.4+i*.8),run=m?-26*bump(f,-.9,-.3,0,.15)+(f<0&&f>-1?6*sin(s.t*50):0):0;
      line(x,310,x,770,mix('#ffffff','#7a3a80',.72),26);oChu(x,422+yy+run,m?96:74,TT,{qa:!!m,lat:m?cos(ov*PI):1,sang:m?.5+.5*la:0});oChu(x,652-yy-run,m?96:74,bu[TT],{qa:!!m,lat:m?cos(ov*PI):1})}
    if(f>0){shock(960,540,f,{r:900,c:VANG,dur:.7,w:46});burst(960,540,f,{n:26,r:520,c:[KEM,VANG,'#ff6f9f'],size:18,dur:.9})}
    done();g.restore()}
  vignette(.35,'#120a30')},
'cong-tac'(s){const k=s.on('downstairs',.7,.35,inOut),a=s.at('The odd one is')-.35,e=smooth((s.t-a)/.6);
  // lệnh đóng cửa chạy tới, cửa kẹt cứng
  if(e<1){camera(lerp(900,1180,smooth(s.t/1.2)),560,1.18);nenXuong(.75,80);box(-100,860,2300,400,DATT);box(-100,850,2300,26,KEM);for(let i=0;i<12;i++)poly([[i*190-60,876],[i*190+35,926],[i*190+130,876]],i%2?DAT:DAT2);
    longMao(1600,1160,560,1160,XS.giua,1,{seed:3});cuaTron(1560,600,170,0,1);congTac(1560,440,.55,.02,{rung:1});line(1380,600,1740,600,'#6b3a22',44);for(const d of[-1,1])dot(1560+d*160,600,17,VANG);
    const h=s.hit('never arrived')+.15,u=inCubic(clamp((s.t+.4)/(s.at('never arrived')+.25))),x=h<0?lerp(120,1330,u):1330-150*outCubic(h/.4),nay=h<0?abs(sin(s.t*11))*46:120*sin(clamp(h/.45)*PI),bep=h>0?clamp(1-h/.25):0;
    at(x,850-nay,h>0?-.35*outCubic(h/.4):.1*sin(s.t*11),1.5*(1-.25*bep),1.5);softShadow(0,nay/1.5,90,12,.35);for(const d of[-1,1])line(d*24,-20,d*24+(h<0?24*sin(s.t*22+(d>0?PI:0)):10*d),0,NAU,12);box(-100,-170,200,150,KEM2,12);box(-100,-176,200,146,KEM,12);path('M-100-170L0-88L100-170','#d9b98a',8);dot(0,-88,30,'#ee5a4a');at(0,-88,0,.17);cuaTronNho();done();eyes(0,-136,15,{gap:3,look:[h<0?.8:-.2,0],mood:h>0?1:-.4,shut:h>0&&h<.3?1:undefined});mouth(4,-52,28,{smile:h>0?-.6:.2,open:h<0?.6:.2});for(const d of[-1,1])curve(d*96,-110,d*136,-130-20*sin(s.t*20+d),d*150,-90,KEM2,11);done();
    if(h>0){burst(1420,680,h,{n:18,r:320,c:[KEM,VANG,'#ff7a5a'],size:16,dur:.6});for(let i=0;i<3;i++)spark(x-80+cos(s.t*5+i*2.1)*100,560+sin(s.t*5+i*2.1)*26,16,VANG)}done()}
  // kẻ khác người năm mươi tuổi, đung đưa trên ghế
  if(e>0&&k<1){g.save();g.beginPath();const ee=e*1.35;poly2([[W*(1-ee),0],[W+9,0],[W+9,H],[W*(1-ee)+W*.3,H]]);g.clip();const z=1.04+4.6*inCubic(k);camera(lerp(960,832,k),lerp(560,700,k),z);trongNha();lua(1520,930,1.35);const r=.07*sin(s.t*2.4);
    at(860,1010,r);for(const d of[-1,1])line(d*150,-10,d*120,-300,'#6b3a22',26);path('M-260 0Q0 70 280-20L276 14Q0 104-262 34Z','#8a5230');box(-190,-330,340,40,'#a5683d',12);line(-170,-320,-220,-760,'#8a5230',30);line(-110,-330,-150,-780,'#a5683d',24);box(-250,-800,130,50,'#8a5230',14);
    dan('la',-20,-322,2.45,{pose:'ngoi',c:{toc:'#d9cfc4'},bung:1,ria:.0,lh:[-78,-20],rh:[96,-104+6*sin(s.t*2.4)],cam(){coc(0,36,.62,{sua:.7})},smile:.9,shut:.55+.45*sin(s.t*1.2)>.8?1:undefined,look:[.4,.4],bong:0});done();meo(1240,1000,.9,{shut:0});done();vignette(.42,'#160814');g.restore()}
  // dưới nhà: thợ già râu dài vẫn cắt đều
  if(k>0){g.save();g.beginPath();g.arc(960,620,k*1300,0,TAU);g.clip();camera(lerp(960,1010,s.p),540,1.06);nenXuong(1,40);
    [[380,900],[960,980],[1560,890]].forEach(([x,y],i)=>{longMao(x,1200,430,1200-y+80,XS.giua,1,{seed:i+2});banCong(x,y-70,420,1);den(x+(i-1)*-150,y-560,.8,1,{seed:i});const c=frac(s.t*1.15+i*.33),q=c<.18?c/.18:1-smooth((c-.18)/.5);tho(x-60,y-70,1.8,{rau:1,cat:q,seed:i*3,met:.6,smile:.7,mu:1,look:[.6,.2],mood:.2});
      const u=frac(s.t*1.15+i*.33),X=x+190;if(u<.18)cap(X+30,y-228,.8,{seed:i});else{const v=(u-.18)/.82;for(const d of[-1,1])duong(X+d*(40+130*v),y-228-150*sin(v*2.2)+260*v*v,42,d>0?1:0,{rot:d*v*5,seed:i+d,open:.5})}});
    dongSua(1010,300,{dx:s.t*120});done();vignette(.28,'#5a1030');g.restore();if(k<1)ring(960,620,k*1300,KEM,24)}},
'hai-phan-ba'(s){const e=s.on('Take everyone',1.4,.45,inOut),t0=s.at('two out of three')-.2,t1=s.at('mostly closed')+.35,k=clamp((s.t-t0)/(t1-t0)),R=lerp(2300,372,e),cy=lerp(2960,560,e),n=24,rot=s.t*.05+(1-e)*0;
  bg(mix('#7fdcc2','#0f2f4a',e),mix('#c6efd2','#1f5c74',e),mix('#ffe2b4','#e58a58',e));if(e>.3)stars({n:90,a:(e-.3),seed:5});g.save();fade(1-e);trangKhac(400,220,86,'#fff7dd');clouds(4,{y0:120,y1:360,s:.8});g.restore();glow(960,560,R*1.9,'#ffe08a',.35*e);
  camera(960,540,1+.05*sin(s.t*.8)*e);
  const nguoi=(a,i,sc)=>{const ids=['ba','rau','bim','xoan','hoi','lao','la'],id=ids[dem(i*3+floor(i/5),7)],dong=i%3!==1,o=dong?1-smooth((k*n-i)/1.2):1;at(960+cos(a)*(R-2),cy+sin(a)*(R-2),a+PI/2);if(o>.4)glow(0,-60*sc,90*sc,VANG,.35*o*e);dan(id,0,0,sc*(1+.04*sin(s.t*5+i)),{bung:o,seed:i,bong:0,c:{ao:['#a63f45','#d9763f','#7a4a86','#f0b04a','#5f7f3f','#3cc0a0','#35789a','#c8553d'][dem(i*5,8)]},smile:.6,look:[.3*sin(s.t+i),dong&&o<.5?.8:.1],mood:dong&&o<.5&&o>.02?.8:.1});done()};
  // Trái Đất bằng gốm: bờ tường làng cong lại thành hành tinh
  sphere(960,cy,R,'#2f9f92',{atmo:e>.5?'#8fe3c4':undefined,shade:e,draw(r){g.save();g.rotate(rot);for(const [ax,ay,q,L]of[[-.52,-.5,1.05,0],[.52,-.42,1.15,1],[-.34,.5,.95,2],[.42,.52,1.1,0],[-.72,.12,.7,3]]){at(ax*r-(L===2?195*r/215*q:L===1?105*r/215*q:L===3?-136*r/215*q:-20*r/215*q),ay*r-(L===2?50*r/215*q:0),0,r/215*q);path(_LAND[L],dark(DAT2,.12));g.save();g.translate(-4,-6);path(_LAND[L],'#f0a870');g.restore();done()}g.restore()}});
  for(let i=0;i<(e<1?56:36);i++){const m=e<1?lerp(140,36,e):36,a=-PI/2+(i-(e<1?28:0))/(m/ (e<1?1:1))*TAU+rot;const w=R*TAU/m;if(e<.98||1){at(960+cos(a)*(R-14),cy+sin(a)*(R-14),a+PI/2);box(-w*.47,-20,w*.92,34,[ '#c99a86','#dfb39a','#b58474'][dem(i,3)],10);done()}}
  if(e<.5){for(let i=-4;i<=4;i++)nguoi(-PI/2+i*lerp(.11,TAU/n,e)+rot-.02,i+12,lerp(1.7,.86,e))}else for(let i=0;i<n;i++)nguoi(-PI/2+(i-12)/n*TAU+rot,i,lerp(1.7,.86,e)*(i>=8&&i<=16?1:outBack(clamp((e-.5)*2.4-abs(i-12)*.05))));
  done();
  if(k>0){const q=outBack(clamp(k*1.6));text(960,566,'68%',220*q+1,{c:'#fffaf0',w:900,outline:26,oc:'#5a2438'})}
  vignette(.35,'#0a1c30')},
'ban-la-ai'(s){const v=s.on('chances are',.8,.3,inOut),r=s.on('the normal one',1,.5),m=s.t-s.at('You are the mutant'),h=smooth((m+.1)/.4);
  // góc nhìn của bạn: bàn bếp buổi sáng, hai tay nâng cốc sữa lên
  camera(960,lerp(540,600,v),1+.04*s.p+.0*v,.012*sin(s.t*1.1));bg('#ffd9a0','#ffc88a');for(let j=0;j<5;j++)for(let i=0;i<13;i++)box(i*170-120,j*130-160,160,120,(i+j)%2?'#ffe6b8':'#ffd9a0',10);
  box(560,-60,800,470,'#8f3230',18);box(588,-40,744,424,'#bfeccb');g.save();g.beginPath();g.rect(588,-40,744,424);g.clip();trangKhac(1120,150,64,'#fff7dd');doiKhau(260,'#5fbf9f',{amp:22,wl:180,n:3});doiKhau(330,'#eda56c',{amp:14,wl:150,n:2});g.restore();line(960,-40,960,384,'#8f3230',18);
  box(-200,560,2400,900,'#c8683f');box(-200,560,2400,26,'#e58a58');for(let i=0;i<9;i++)curve(-150+i*280,680+40*(i%3),60+i*280,664+40*(i%3),180+i*280,690+40*(i%3),'#a5503f',7);
  at(300,640);oval(0,70,190,44,'#fffaf0');oval(0,62,150,30,'#e9dccb');for(let i=0;i<3;i++)oval(-60+i*56,38-8*(i%2),52,26,i%2?'#d98a34':'#e9a83a',.2);done();at(1650,660);box(-60,-190,120,230,BH2,22);box(-60,-120,120,90,KEM);xoan(0,-76,30,DAT,8,2.2);box(-34,-230,68,46,DAT,8);done();
  // cốc nghiêng dần về phía mắt: miệng cốc từ hình dẹt thành tròn
  const y=lerp(1500,790,outCubic((s.t+.55)/.9)),ry=lerp(.2,.93,v),rx=lerp(330,470,v),cy=lerp(y-250,560,v),ly=.5+.5*sin(s.t*2);
  path(`M${960-rx} ${cy}Q${960-rx*.98} ${cy+520} ${960-rx*.7} ${cy+760}H${960+rx*.7}Q${960+rx*.98} ${cy+520} ${960+rx} ${cy}Z`,'#e4f5f0');const rot=smooth((s.t-.1)/Math.max(.8,s.at('never bothered')-.2)),my=lerp(cy+560,cy+30,rot);clip(()=>g.rect(0,my,1920,1500),()=>path(`M${960-rx*.93} ${cy+30}Q${960-rx*.9} ${cy+520} ${960-rx*.64} ${cy+740}H${960+rx*.64}Q${960+rx*.9} ${cy+520} ${960+rx*.93} ${cy+30}Z`,'#fffaf0'));
  oval(960,cy,rx+16,(rx+16)*ry,'#ffffff');oval(960,cy,rx-10,(rx-10)*ry,'#cfe9e2');const M=rx-34;
  clip(()=>g.ellipse(960,cy+14,M,M*ry,0,0,TAU),()=>{box(0,-300,1920,2000,rot<1?mix('#d5ece6','#fffaf0',smooth(rot*5-4)):mix('#fffaf0','#ffe9b0',h));
    if(r>0){g.save();g.translate(960,cy+14);g.scale(1,ry);if(h>0)rays(0,0,{n:18,r:900,c:VANG,a:.55*h,sp:.05});g.save();fade(.9*r);const w=6*sin(s.t*3);oval(0,390,270,210,'#3cc0a0');path('M-120 214L0 330L120 214L88 200L0 280L-88 200Z',KEM);at(w,150,.03*sin(s.t*2)+.05*h,3.3);dauNguoi(NG.la,{look:[0,-.1],smile:1,open:.35*h*(.6+.4*sin(s.t*8)),mood:h,seed:3,ria:h});done();const wx=300+26*sin(s.t*9),wy=-90;canhTay(210,300,wx,wy,-1,'#3cc0a0',NG.la.da,74);dot(wx,wy,46,NG.la.da);for(let i=0;i<4;i++){g.save();g.lineCap='round';line(wx-26+i*18,wy-20,wx-40+i*27+10*sin(s.t*9),wy-84,NG.la.da,19);g.restore()}g.restore();g.save();fade(.3*(1-.6*h));for(let i=0;i<4;i++)ring(0,0,110+i*110+(s.t*60%110),'#ffffff',12);g.restore();g.restore()}
    else for(let i=0;i<3;i++)oval(960-80+i*90,cy+10,120-30*i,12,'#ffffff');if(m>0)shock(960,cy,m,{r:640,c:'#ffffff',dur:.8,w:60})});
  g.beginPath();g.ellipse(960,cy,rx+4,(rx+4)*ry,0,0,TAU);pen('#ffffff',14);g.beginPath();g.ellipse(960,cy,rx+4,(rx+4)*ry,0,PI*1.1,PI*1.45);pen('#8fe3c4',10);
  // hộp sữa rót đầy cốc
  const ro=smooth((s.t+.35)/.45)*(1-smooth((s.t-s.at('never bothered')-.1)/.45));if(ro>0){const px=1010,py=cy+10;if(rot<1&&s.t>.1){path(`M${px+66} ${cy-330}Q${px-10} ${cy-300} ${px-34} ${py}L${px-40+8*sin(s.t*20)} ${my}H${px+36}L${px+32} ${py}Q${px+40} ${cy-240} ${px+96} ${cy-300}Z`,'#fffaf0');for(let i=0;i<9;i++){const u=frac(s.t*2+i/9);dot(px+(rand(i)-.5)*300*u,my-120*sin(u*PI),11*(1-u)+3,'#ffffff')}oval(px,my,150+20*sin(s.t*12),16,'#ffffff')}
    at(1290+(1-ro)*700,cy-430-(1-ro)*300,-1.12);box(-110,-170,220,430,'#fffaf0',10);box(44,-170,66,430,'#d9e8e4',10);box(-110,10,220,150,BH2);box(44,10,66,150,dark(BH2,.2));xoan(-34,86,46,KEM,13,2.4);path('M-110-170L-64-262H64L110-170Z','#e9f3ee');box(-70,-300,140,44,'#d3e4df',6);path('M60 330Q250 330 700 160V560Q300 560 60 470Z','#2a6285');g.save();g.lineCap='round';for(let i=0;i<4;i++){line(130,250+i*56-160,-70+i*8,250+i*56-160,dark('#e8a57c',.2),60);line(130,245+i*56-160,-66+i*8,245+i*56-160,i%2?'#e8a57c':lite('#e8a57c',.07),50)}oval(150,190,80,150,'#e8a57c');g.restore();done()}
  for(const d of[-1,1]){const pt=d>0?smooth((s.t-s.at('never bothered')-.25)/.4):1;if(pt<=0)continue;const hx=960+d*(rx-6)+(1-pt)*900,hy=cy+lerp(210,150,v)+(1-pt)*300;g.save();g.lineCap='round';path(`M${hx+d*30} ${hy+90}Q${hx+d*330} ${hy+330} ${hx+d*620} ${hy+900}H${hx+d*150}Q${hx+d*60} ${hy+400} ${hx-d*30} ${hy+200}Z`,d<0?'#35789a':'#2a6285');for(let i=0;i<4;i++){line(hx+d*70,hy-60+i*62,hx-d*(96-i*8),hy-46+i*60,dark('#e8a57c',.2),64);line(hx+d*70,hy-66+i*62,hx-d*(94-i*8),hy-52+i*60,i%2?'#e8a57c':lite('#e8a57c',.07),54);oval(hx-d*(100-i*8),hy-54+i*60,20,16,'#ffe0cc')}oval(hx+d*66,hy+50,70,150,'#e8a57c');line(hx+d*50,hy-70,hx-d*4,hy-150,'#e8a57c',58);oval(hx-d*4,hy-158,20,16,'#ffe0cc');g.restore()}
  done();if(h>0){g.save();fade(.35*h);rays(960,560,{n:14,r:1600,c:'#fff3b0',a:.4});g.restore()}vignette(.28,'#5a2438')},
'ban-goc'(s){const p=GIO.sang,a=s.at('nothing in you')-.2,b=s.at('running the original')-.45,k=smooth((s.t-a)/.6),w=smooth((s.t-b)/.6);
  if(w<1){camera(lerp(960,1000,k),lerp(690,600,k),lerp(1.75,1.12,k)*(1+.6*inCubic(w)));lang(p,{dx:1500,trang:[1500,220,110]});
    const L=[['rau',430,0],['bim',800,1],['ba',1190,2],['hoi',1560,3]];for(const [x,i]of[[180,0],[960,2],[1720,4]])buiCay(x,860,.95,{c:dark(p.bui,.12),key:'bg',seed:i+3,rung:.25*(1-k)});
    // chui ra khỏi bụi, phủi lá, ngẩng cao đầu
    L.forEach(([id,x,i])=>{const u=outBack(clamp((s.t+.35-i*.18)/.6)),st=smooth((s.t-a-.12*i)/.6),y=lerp(lerp(1250,1070,u),1010,st),ph=st>.3&&st<1||s.t-a<1.3&&st>.3;dan(id,x+(st*30),y,1.62,{seed:i,mood:lerp(.9,-.2,st),smile:lerp(-.1,.95,st),look:st>.6?[.4,-.4]:[.7*sin(s.t*2+i),.2],lh:ph?[-46+20*sin(s.t*16+i),-96]:[-70,-34],rh:ph?[50+20*sin(s.t*16+i+1),-70]:[72,-34],nod:-.1*st,bung:st>.7?0:null});for(let q=0;q<4;q++){const f=ph?frac(s.t*1.1+q/4+i*.2):0;if(f>0){g.save();fade(1-f);at(x+(rand(q+i*4)-.5)*260,y-300+f*320,f*6+q,1.3);path('M0 0Q13-20 0-44Q-13-20 0 0Z',q%2?p.co:p.bui);done();g.restore()}}at(x+6,y-lerp(388,392,st),.5+i,1.1*(1-st*.999));path('M0 0Q22-26 0-58Q-22-26 0 0Z',p.co);done()});
    for(const [x,i]of[[110,1],[620,2],[1010,3],[1380,4],[1830,5]])buiCay(x,1130+k*250,1.05,{c:p.bui,key:'bg2',seed:i+7,rung:.6*(1-k)});done()}
  // cả làng diễu hành trên sống đồi, trước mặt trời mọc
  if(w>0){g.save();fade(smooth(w*2-1));camera(960,540,lerp(1.15,1,smooth((s.t-b)/2)));bg('#ff9f6e','#ffd08a','#fff2d2');rays(960,640,{n:22,r:1700,c:'#fff3b0',a:.4});dot(960,640,420,'#ffe08a');dot(960,640,360,'#fff3c4');g.save();fade(.5);xoan(960,640,270,'#ffc95c',26,2.6,s.t*.15);g.restore();doiKhau(850,'#e07a54',{amp:20,n:2});
    const f=x=>880-120*exp(-pow((x-960)/620,2)),dx=(s.t-b)*150;g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=40)g.lineTo(x,f(x));g.lineTo(1980,1200);fill('#7a2d3f');g.save();g.setLineDash([26,20]);for(let j=1;j<4;j++){g.beginPath();for(let x=-60;x<=1980;x+=40){x<0?g.moveTo(x,f(x)+j*50):g.lineTo(x,f(x)+j*50)}pen('#a5503f',6)}g.restore();
    ['be','ba','rau','bim','hoi','xoan','lao'].forEach((id,i)=>{const x=1560-i*225+dx-80;dan(id,x,f(x)+8,1.28,{pose:'di',seed:i,sp:1.15,smile:1,nod:-.12,look:[.6,-.3],bung:0,open:.3*max(0,sin(s.t*4+i))})});laTruoc(20,1190,1,.4,'#4a1c30',{seed:3});laTruoc(1900,1190,1,-.4,'#4a1c30',{seed:5});done();g.restore()}
  vignette(.25,'#5a2438')},
'mot-thanh-ty'(s){const u=s.on('How did one',2.9,.1,x=>x),e=inOut(clamp(u*1.05)),D=lerp(1.12,13,pow(e,1.4)),hh=lerp(1.33,17,pow(e,1.25)),hor=lerp(330,250,e),F=760,n=640,sang=pow(2,u*9.4)-1,q=s.on('over a billion',.8,.1);
  bg('#0b1238','#1f2f6a','#7a3f7a');stars({n:160,seed:8});g.save();fade(.6);nebula(['#35b09a','#c8553d'],{n:5,a:.3});g.restore();trangKhac(1540,170,70,'#fff6df');
  camera(960,540,1);g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=60)g.lineTo(x,hor+pow((x-960)/960,2)*60*e);g.lineTo(1980,1200);fill(vgrad(hor,1080,'#2a2a62','#1a1238'));glow(960,hor+20,900,VANG,.35*q);
  const P=[];for(let i=0;i<n;i++){const a=i===0?0:sqrt(i)*1.02,b=i*2.39996,X=a*cos(b)*.62,Z=a*sin(b)*.5+a*.42;P.push(i?[X*1.7+(i<7?.5*Math.sign(X):0),1.5+a*.52*(1+sin(b)),i]:[0,0,0])}P.sort((a,b)=>b[1]-a[1]);
  for(const [X,Z,i]of P){const d=D+Z,sc=F/d;if(d<.35)continue;const x=960+X*sc,y=hor+hh*sc*.62+pow((x-960)/960,2)*60*e;if(x<-80||x>2000||y>1500)continue;const on=clamp((sang-i*.9)*1.4+(i===0?1:0)),r=sc*.0032;if(r>.3){if(on>.3)glow(x,y-60*r,240*r,VANG,.5*on);dan(['la','ba','rau','bim','xoan','hoi'][i%6],x,y,r,{bung:on,seed:i,bong:0,smile:.7,look:[0,on>.5?.5:-.2],c:on<.5?{ao:'#3a3a6a',da:'#6a5a80',toc:'#2a2048',vien:'#5a5a8a',quan:'#26244e',khan:'#4a4a7a'}:undefined})}else{box(x-22*r,y-130*r,44*r,130*r,on>.3?'#6a4a5a':'#33305f',20*r);if(on>0){glow(x,y-60*r,max(16,200*r),VANG,.6*on);dot(x,y-136*r,24*r,'#8a5a5a');dot(x,y-60*r,max(2.6,24*r),'#fff0a0')}}}
  // phía chân trời, đèn dày thành dải sao
  if(q>0){g.save();fade(q);for(let i=0;i<260;i++){const x=rand(i)*1960-20,y=hor+8+pow(rand(i+300),2.2)*150+pow((x-960)/960,2)*60;dot(x,y,1.6+2.4*rand(i+9)*(.6+.4*sin(s.t*4+i)),i%4?VANG:'#fff6d0')}g.restore()}
  done();laTruoc(20,1230,1.1,.45,'#120c30',{seed:3});laTruoc(1900,1240,1.1,-.45,'#120c30',{seed:6});vignette(.4,'#050a20')},
'ket-cu'(s){const a=s.at('Milk is rich')-.2,b=s.at('grew strong')-.35,c=s.at('had more children')-.08,a2=s.at('drank more')-.35,x=lerp(lerp(lerp(lerp(0,960,inOut((s.t-a)/.9)),1700,inOut((s.t-a2)/.8)),2750,inOut((s.t-b)/.6)),4480,inOut((s.t-c)/.7)),t=s.t,gan=1-smooth(s.t/Math.max(1,a-.2)),V='#e8935c';
  // cả màn hình là thành bình: tranh cuộn chạy ngang
  bg('#d9774a','#ef9f66','#d9774a');g.save();g.translate(960,540);g.scale(1+.75*gan,1+.75*gan);g.translate(-960-60*gan,-540+40*gan);g.save();fade(.5);for(let i=0;i<60;i++)oval(dem(i*211-x*.96,2300)-180,260+580*rand(i+3),30+50*rand(i),5+6*rand(i*3),i%2?'#c8653d':'#ffb887',.04);g.restore();
  for(const e of[0,1]){const y=e?930:0;box(-20,y,1960,150,NAU);for(let i=-1;i<11;i++)xoan(i*200-dem(x,200)+100,y+75,54,V,13,2.4,e?PI+i*0:0);box(-20,e?900:158,1960,14,NAU)}line(-20,836,1960,836,NAU,14);
  g.translate(960-x,0);
  const than=(X,s2,o={})=>{at(X,836,0,s2);line(-14,-60,-26-(o.buoc||0),0,NAU,17);line(14,-60,26+(o.buoc||0),0,NAU,17);const m=o.co||0;path(`M-30-50C${-44-20*m}-110 ${-40-30*m}-150 ${-22-14*m}-162H${22+14*m}C${40+30*m}-150 ${44+20*m}-110 32-50Z`,NAU);line(-30,-74,32,-74,V,5);xoan(0,-116,16+6*m,V,5,1.9,t*.5);dot(6,-190,28,NAU);path('M30-198l22 9l-22 9z',NAU);dot(14,-196,6,V);path('M-4-212Q-16-258 24-266Q8-240 18-216Z',NAU);if(o.tay)o.tay(m);done()};
  // 1. uống rồi uống nữa: núi cốc cao dần
  const un=.5+.5*sin(t*4.4);than(-120,2.35,{tay(){line(-20,-150,-52,-104,NAU,13);line(-52,-104,-30,-80,NAU,13);line(20,-150,56,-128,NAU,13);line(56,-128,lerp(60,44,un),lerp(-150,-186,un),NAU,13);at(lerp(66,48,un),lerp(-164,-194,un),-1.1*un);path('M-17-20H17L12 14H-12Z',NAU);path('M17-14Q34-10 14 6',NAU,5);done()}});
  for(let i=0;i<10;i++){const k=outBack(clamp((t-.1-i*.13)/.25));if(k>0){const r=i<4?0:i<7?1:i<9?2:3,q=i-[0,4,7,9][r];at(260+q*118+r*59,836-r*92,0,k*1.5);path('M-32-56H32L24 0H-24Z',NAU);path('M30-46Q56-40 26-14',NAU,9);line(-28,-36,28,-36,V,4);done()}}
  // 2. sữa chảy vào thân, có nắng, có lúa
  at(1000,560);for(let i=0;i<16;i++){const q=i/16*TAU+t*.4;poly([[cos(q-.09)*150,sin(q-.09)*150],[cos(q)*215,sin(q)*215],[cos(q+.09)*150,sin(q+.09)*150]],NAU)}dot(0,0,128,NAU);dot(0,0,112,KEM);path('M-40-62H40L30 62H-30Z',DAT);path('M38-46Q84-30 34 30',DAT,14);xoan(0,0,22,KEM,7,1.8);done();
  for(let i=0;i<5;i++){at(690+i*32,836,.08*sin(t*2+i));line(0,0,0,-190,NAU,7);for(let q=0;q<5;q++)for(const d of[-1,1])oval(d*13,-110-q*18,6,13,NAU,d*.6);done()}for(let i=0;i<4;i++){at(1260+i*34,836,.08*sin(t*2+i+4));line(0,0,0,-160,NAU,7);for(let q=0;q<4;q++)for(const d of[-1,1])oval(d*13,-94-q*18,6,13,NAU,d*.6);done()}
  // 2b. giờ uống cả chum
  than(1700,2.35,{co:.35,tay(){for(const d of[-1,1]){line(d*28,-150,d*72,-168,NAU,15);line(d*72,-168,d*40+20,-222,NAU,14)}at(40,-232,-.75+.12*un);path('M-26-80C-70-66-66-8-24 0H24C66-8 70-66 26-80Z',NAU);line(-52,-46,52,-46,V,5);line(-50,-28,50,-28,V,5);done()}});for(let i=0;i<6;i++){const u=frac(t*1.4+i/6);dot(1700+60+20*sin(i*2),400+430*u,9*(1-u)+4,KEM)}
  // 3. khỏe tới mức nhấc bổng con bò
  const m=smooth((t-b-.3)/.4),nh=m*(1+.04*sin(t*7));than(2750,2.05,{co:m,buoc:14*m,tay(q){for(const d of[-1,1]){line(d*(24+12*q),-150,d*(58+14*q),lerp(-120,-196,q),NAU,15+10*q);line(d*(58+14*q),lerp(-120,-196,q),d*lerp(66,48,q),lerp(-86,-250,q),NAU,14+4*q);if(q>.5)dot(d*(48+13*q),-172,15*q,NAU)}}});at(2750,lerp(836,322,m),0,1);at(0,0,.05*sin(t*7)*m,1.55);hinhGom('bo',0,0,1);done();done();for(let i=0;i<8;i++){const q=i/8*PI+PI;if(m>.8)line(2750+cos(q)*400,560+sin(q)*250,2750+cos(q)*(460+20*sin(t*9)),560+sin(q)*300,NAU,10)}
  // 4. đàn con nối đuôi, đứa nào cũng có chỏm tóc
  than(3900,2.2,{co:.5,tay(){line(28,-150,66,-108,NAU,15);line(66,-108,100,-130-10*sin(t*6),NAU,13);line(-28,-150,-60,-108,NAU,13);line(-60,-108,-44,-80,NAU,13)}});
  for(let i=0;i<9;i++){const k=outBack(clamp((t-c-.1-i*.1)/.3));if(k<=0)continue;at(4160+i*150,836-abs(sin(t*6+i))*22,0,k*(1.45-.05*i));hinhGom('chay',0,0,1,{seed:i,t:t*.8});path('M4-130Q-4-160 24-164Q12-150 18-132Z',NAU);done()}
  g.restore();vignette(.4,'#5a2010')},
});
function cuaTronNho(){cuaTron(0,0,150,0,1)}

// ==== src/30-gom.js
// ===== CHƯƠNG 4: soi những cái bình, hỏi những bộ xương
KZ.enter({'kiem-ket':{type:'zoom',x:960,y:540,len:.7},'gom-uong':{type:'cut'},'bay-nghin':{type:'wipe',dir:'up',len:.6},'sua-khap-noi':{type:'cut'},'hoi-xuong':{type:'push',dir:'up',len:.8},'ke-dau-tien':{type:'fade',len:.5,c:'#0a0f26'},'van-uong':{type:'cut'},'sua-chua':{type:'zoom',x:960,y:700,len:.65},'pho-mai':{type:'push',dir:'left',len:.6},'va-ho-uong':{type:'cut'}});
// ---------- bình vỡ: vẽ sẵn bình vào một lớp rồi cắt thành 12 mảnh răng cưa ----------
const _C4=5,_R4=4,_dinh=(i,j)=>[-440+i*880/(_C4-1)+(i>0&&i<_C4-1?70*(rand(i*7+j*13)-.5):0),-420+j*840/(_R4-1)+(j>0&&j<_R4-1?70*(rand(i*17+j*5)-.5):0)];
function canhVo(a,b,sd){const o=[a],n=4;for(let i=1;i<n;i++){const k=i/n,d=(rand(sd+i*3)-.5)*46,L=hypot(b[0]-a[0],b[1]-a[1])||1;o.push([lerp(a[0],b[0],k)-(b[1]-a[1])/L*d,lerp(a[1],b[1],k)+(b[0]-a[0])/L*d])}return o}
const MANH=[];for(let j=0;j<_R4-1;j++)for(let i=0;i<_C4-1;i++){const A=_dinh(i,j),B=_dinh(i+1,j),C=_dinh(i+1,j+1),D=_dinh(i,j+1);MANH.push([...canhVo(A,B,i*31+j*7),...canhVo(B,C,i*41+j*11+500),...canhVo(D,C,i*31+(j+1)*7).concat([C]).reverse().slice(0,-1),...canhVo(A,D,(i-1)*41+j*11+500).concat([D]).reverse().slice(0,-1)])}
const tamManh=i=>{const m=MANH[i];return[m.reduce((a,p)=>a+p[0],0)/m.length,m.reduce((a,p)=>a+p[1],0)/m.length]};
const lopBinh=(key,ve,c)=>layer('binh'+key,1000,1000,()=>{g.translate(500,480);g.scale(1,1);binhGom(0,0,1,{ve,c})});
// vẽ từng mảnh: doi(i) trả về null (không vẽ) hoặc {x,y,r,s} so với chỗ cũ
function binhManh(x,y,s,L,doi,o={}){at(x,y,0,s);MANH.forEach((m,i)=>{const q=doi(i);if(!q)return;const [cx,cy]=tamManh(i);g.save();g.translate(cx+(q.x||0),cy+(q.y||0));g.rotate(q.r||0);g.scale(q.s||1,q.s||1);if(q.a!=null)fade(q.a);g.translate(-cx,-cy);g.save();g.beginPath();poly2(m);g.clip();g.drawImage(L,-500,-480);if(q.ve)q.ve(cx,cy);g.restore();if(o.vien){g.save();g.beginPath();g.rect(-500,-480,1000,1000);const t=()=>{g.moveTo(-130,-372);g.bezierCurveTo(-150,-300,-330,-250,-380,-60);g.bezierCurveTo(-410,130,-230,330,-150,390);g.lineTo(150,390);g.bezierCurveTo(230,330,410,130,380,-60);g.bezierCurveTo(330,-250,150,-300,130,-372);g.closePath()};g.beginPath();t();g.clip();g.beginPath();poly2(m);pen(o.vien,o.day||5);g.restore()}g.restore()});done()}
// mảnh gốm rời, có vệt mỡ sữa
function manh(x,y,s,i,o={}){const {rot=0,sua=0,c}=o,n=5+dem(i,3),cc=c||[DAT2,DAT,'#d98a5a','#b8563f','#f0a870'][dem(i*3,5)];at(x,y,rot,s);const pts=Array.from({length:n},(_,q)=>{const a=q/n*TAU+rand(i+q)*.5,r=44*(.72+.42*rand(i*3+q));return[cos(a)*r,sin(a)*r]});g.save();g.translate(4,6);poly(pts,dark(cc,.42));g.restore();poly(pts,cc);clip(()=>poly2(pts),()=>{const k=dem(i,4);if(k===0){line(-60,-10,60,-16,KEM,6);xoan(0,18,16,KEM,5,1.8)}else if(k===1)rang(-50,50,14,24,5,NAU);else if(k===2)for(let q=0;q<4;q++)line(-50,-26+q*17,50,-32+q*17,dark(cc,.3),5);else xoan(0,0,26,NAU,7,2);if(sua>0){g.save();fade(sua);oval(6,2,24,17,'#fff6da',.3);oval(0,-3,9,5,'#ffffff');g.restore()}});done()}
// giọt mỡ sữa
function giotMo(x,y,s,o={}){const {ngu=0,rot=0,seed=0,look=[.3,0]}=o;at(x,y,rot,s);path('M0-62C34-24 48 0 46 22C42 58-42 58-46 22C-48 0-34-24 0-62Z','#ffd97a');path('M10-48C34-20 48 2 46 22C44 48 14 52 2 48C30 30 26-10 10-48Z','#f2b94e');oval(-18,6,9,17,'#fff6d0',.2);eyes(0,10,11,{gap:2.7,look,seed,shut:ngu?1:undefined,bc:NAU});mouth(0,30,14,{smile:.8,c:NAU});if(ngu){path('M-30-30C-20-70 20-80 40-44Q4-36-30-30Z','#8fe3c4');dot(48,-40,9,KEM)}done()}
// găng tay phục chế
function gang(x,y,s,rot,o={}){at(x,y,rot,s);path('M60-60Q300-120 900-130V210Q300 190 60 90Z','#fffaf0');path('M320-108Q600-128 900-130V210Q600 208 320 170Z','#35789a');path('M300-112h44v286h-44z','#e2ece8');g.save();g.lineCap='round';for(let i=0;i<4;i++){line(90,-50+i*42,-20+abs(i-1)*10,-34+i*36,'#d3e0dc',44);line(90,-54+i*42,-20+abs(i-1)*10,-38+i*36,i%2?'#fffaf0':'#f2f7f4',36)}g.restore();oval(120,16,90,92,'#fffaf0');if(o.cam)o.cam();done()}
const VUI=()=>{line(-460,112,460,112,NAU,5);hinhGom('ngoi',-250,112,1.75);for(let i=0;i<3;i++)box(-292+i*32,112-2,28,14,NAU,3);hinhGom('dung',-90,112,1.75);for(const d of[-1,1]){line(-90+d*16,-48,-90+d*52,-66,NAU,13);line(-90+d*52,-66,-90+d*36,-112,NAU,12)}hinhGom('bo',-90,-108,.62);for(let i=0;i<4;i++){hinhGom('chay',40+i*78,112,1.05-.05*i,{seed:i,t:0});at(40+i*78,112,0,1.05-.05*i);path('M4-130Q-4-160 24-164Q12-150 18-132Z',NAU);done()}};
function banPhucChe(o={}){bg('#1d3d4a','#2f6670','#4f8f8a');for(let i=0;i<4;i++){box(-100+i*560,120,500,18,'#143038');for(let q=0;q<5;q++){const h=70+60*rand(i*5+q);at(-60+i*560+q*92,120,0,1);path(`M-24 0Q-44-${h*.5} -16-${h}H16Q44-${h*.5} 24 0Z`,[DAT,'#8a5230','#b8563f','#3f7f86'][dem(i+q,4)]);line(-28,-h*.45,28,-h*.45,KEM2,4);done()}}box(-200,770,2400,600,'#c98a5a');box(-200,770,2400,24,'#e9b07a');for(let i=0;i<9;i++)curve(-150+i*270,860+30*(i%3),0+i*270,846+30*(i%3),160+i*270,872+30*(i%3),'#a86d45',6)}
KZ.film({
'kiem-ket'(s){const a=s.at('one small pot')-.25,b=s.at('So scientists')-.2,v=s.t-s.at('the pots')+.05,k=smooth((s.t-a)/.7),h=smooth((s.t-b)/.6),kl=smooth((v-.45)/.45);
  const ap=smooth((s.t-b-.35)/1.3);camera(lerp(960,1040,ap)-110*kl,lerp(530,560,k)-20*ap+110*kl,lerp(2.5,1,k)*(1+.55*ap),-.03*ap*(1-kl));banPhucChe();
  glow(960,420,900,'#ffe9b0',.55);path('M820-200L560 790H1360L1100-200Z',alpha('#fff3c4',.16));at(960,-210);path('M-150 120Q0-60 150 120Z','#ffb03a');oval(0,120,150,26,'#fff7d0');done();
  // khay đựng mảnh
  box(560,800,800,120,'#8a5230',18);box(584,812,752,84,'#fff3dc',12);for(let i=1;i<6;i++)line(584+i*125,812,584+i*125,896,'#d9b98a',4);
  const L=lopBinh('vui',VUI),X=960,Y=575,sc=.58;if(v<0){at(0,0);if(s.t<b)for(let i=0;i<8;i++)spark(X+cos(i*.8+s.t*.6)*330,Y-20+sin(i*.8+s.t*.6)*270,14*(.5+.5*sin(s.t*4+i)),VANG);g.save();g.translate(X,Y+228);g.scale(1+.012*sin(s.t*5)*(1-h),1-.012*sin(s.t*5)*(1-h));g.translate(-X,-Y-228);g.drawImage(L,X-500*sc,Y-480*sc,1000*sc,1000*sc);g.restore();done()}
  else{const nut=v<.16;binhManh(X,Y,sc,L,i=>{const [cx,cy]=tamManh(i),t=max(0,v-.16-.02*i);if(nut)return{x:cx*.01,y:0};const yd=(870-Y)/sc-cy+((i%3)-1)*26,vy=-240*t+1900*t*t,cham=vy>=yd;const tc=min(t,.62);return{x:cx*.62*outCubic(tc/.5)+(rand(i)-.5)*160*outCubic(tc/.5),y:min(yd,vy),r:(rand(i+5)-.5)*3.4*min(1,t/.42),s:.86}},{vien:nut?NAU:null,day:7});if(v<.5){burst(X,Y,v-.1,{n:22,r:380,c:[DAT2,KEM,DAT],size:15,dur:.6,grav:200})}}
  // búa nhỏ gõ một cái
  const go=v<-.35?0:v<0?-.5*smooth((v+.35)/.2)*(1-smooth((v+.14)/.14)):0,ra=smooth((v-.15)/.4);if(h>0)gang(lerp(2100,1340,h)+ra*800,520+20*sin(s.t*2)*(v<-.4?1:0),.72,-.05-go,{cam(){g.save();g.lineCap='round';line(-10,20,-150,-60,'#8a5230',24);g.restore();at(-160,-66,.5);box(-26,-60,52,120,'#9fb0bd',10);box(-26,-60,18,120,'#d3dde4',8);done()}});
  // kính lúp trượt qua mảnh vỡ: có gì đó còn nằm trong gốm
  if(kl>0){const lx=lerp(1500,850,kl),ly=850-60*(1-kl);dot(lx,ly,136,'#143038');clip(()=>g.arc(lx,ly,118,0,TAU),()=>{box(lx-130,ly-130,260,260,DAT2);for(let i=0;i<14;i++)oval(lx-120+240*rand(i),ly-120+240*rand(i+9),14+12*rand(i+3),9,'#a63f35',rand(i)*3);giotMo(lx-10,ly+6,1.25,{ngu:1});});ring(lx,ly,122,VANG,14);line(lx+94,ly+94,lx+190,ly+190,'#8a5230',34);oval(lx-46,ly-62,34,14,'#ffffff66',-.6)}
  done();vignette(.4,'#0a1c24')},
'gom-uong'(s){const a=s.at('Cook milk')-.2,b=s.at('a little fat')-.35,c=s.at('It can stay')-.3,z=smooth((s.t-b)/.7),n=smooth((s.t-c)/.6),t=s.t;
  if(z<1){// cái nồi hút ống hút
    camera(lerp(960,1130,z),lerp(560,520,z),lerp(1.06,1,smooth(t))*(1+5*inCubic(z)));trongNha();const nau=smooth((t-a)/.5);if(nau>0){g.save();fade(nau);lua(960,985,1.5);g.restore()}
    for(const d of[-1,1])line(960+d*330,1010,960+d*250,250,'#6b3a22',26);line(690,262,1230,262,'#8a5230',26);line(960,262,960,330,KEM2,10);
    at(960,890,0,1+.02*sin(t*6));path('M-250-420C-340-330-330-60-170 0H170C330-60 340-330 250-420Z',DAT);path('M90-420H250C340-330 330-60 170 0H60C230-90 250-300 90-420Z',dark(DAT,.2));line(-296,-330,296,-330,KEM,9);for(let i=0;i<8;i++)xoan(-240+i*69,-282,25,KEM,7,2,i%2?PI:0);line(-306,-236,306,-236,KEM,9);
    curve(-250,-420,-300,-560,0,-560,'#8a5230',14);curve(250,-420,300,-560,0,-560,'#8a5230',14);oval(0,-420,256,52,NAU);const ml=lerp(0,34,smooth(t/2.2));clip(()=>g.ellipse(0,-420,240,42,0,0,TAU),()=>{oval(0,-406+ml,236,40,'#fffaf0');if(nau>0)for(let i=0;i<9;i++){const u=frac(t*1.6+i/9);dot(-180+i*45,-396+ml-14*u,20*u,'#ffffff');ring(-180+i*45,-396+ml-14*u,20*u,'#e9dcc8',4)}});
    // mặt nồi: má hóp lại vì đang hút
    const hut=1-nau,mi=.5+.5*sin(t*7);eyes(0,-150,30,{gap:3.6,look:[0,hut?-.7:.2],mood:.5,shut:hut&&mi>.8?.6:undefined,bc:NAU});if(hut>.5){dot(0,-76,17+5*mi,NAU);g.save();g.lineCap='round';g.beginPath();g.moveTo(0,-78);g.bezierCurveTo(120,-40,330,-150,330,-420);g.bezierCurveTo(330,-560,180,-560,120,-410);pen('#fffaf0',26);g.setLineDash([26,26]);g.lineDashOffset=t*160;pen('#ee5a4a',26);g.restore()}else mouth(0,-84,60,{smile:1,open:.25});for(const d of[-1,1])oval(d*104,-100,28,18,'#ff7a5a99');done();
    if(nau>0)smoke(960,420,{n:9,h:420,w:50,c:'#fff3dc',sp:.3});done();vignette(.42,'#160814')}
  if(z>0){g.save();fade(smooth(z*2-1));camera(lerp(760,1060,n),540,lerp(1.18,1.0,n));
    // cắt ngang thành nồi: sữa bên trái, đất xốp ở giữa, thời gian trôi bên phải
    const ng=.5-.5*cos((t-c)*4.2),tr=n>0?ng:0;bg(mix('#ffb45a','#22305e',tr),mix('#ffe2b4','#4a5a92',tr));
    if(n>0){const q=(t-c)*4.2;sun(1700,560-340*cos(q),70,{halo:1.8});dot(1700,560+340*cos(q),54,KEM);const cat=clamp((t-c)/2.6);for(let i=0;i<5;i++){const y=1130-clamp(cat*5-i)*230-i*0;const yy=1150-i*215;g.save();g.translate(0,(1-smooth(cat*5-i))*1300);doiKhau(yy,['#a14a3c','#c8683f','#e29a63','#dff3ee','#c98a5a'][i],{amp:16,wl:140,ph:i,n:2,b:46});g.restore()}for(let i=0;i<14;i++){const u=frac(t*.9+i/14);if(cat<.95)dot(1350+560*rand(i)+60*sin(u*5+i),1100*u,i%2?7:4,'#ffffff')}}
    box(-300,-100,760,1300,'#fffaf0');for(let i=0;i<12;i++){const u=frac(t*.55+i/12),x=-120+560*rand(i);g.save();fade(sin(u*PI));dot(x,1100-1100*u,26+26*rand(i+4),'#ffeccb');dot(x-9,1090-1100*u,9,'#ffffff');g.restore()}
    g.beginPath();g.moveTo(440,-100);for(let y=-100;y<=1200;y+=50)g.lineTo(440+16*sin(y/70),y);for(let y=1200;y>=-100;y-=50)g.lineTo(1330+18*sin(y/90+2),y);g.closePath();fill(vgrad(0,1080,'#d9704a','#b84e3a'));
    for(let i=0;i<70;i++)oval(480+820*rand(i),1080*rand(i+70),10+26*rand(i+5),7+10*rand(i+9),i%2?'#c25a40':'#e88a5e',rand(i)*3);
    const H4=[[640,190,105],[900,330,120],[620,520,112],[1130,170,95],[1120,560,125],[850,700,115],[620,860,100],[1120,890,108],[900,960,70]],V4=[[440,190,640,190],[640,190,900,330],[900,330,1130,170],[440,540,620,520],[620,520,850,700],[850,700,1120,560],[440,870,620,860],[850,700,900,960],[900,960,1120,890]];
    for(const p of[1,0])V4.forEach(([x,y,u,v],i)=>curve(x,y,(x+u)/2,(y+v)/2+40*sin(i*2),u,v,p?'#5a2030':'#7a2d38',p?74:52));for(const p of[1,0])H4.forEach(([x,y,r],i)=>blob(x,y,r+(p?14:0),p?'#5a2030':'#7a2d38',{seed:i,t:0,amp:.07}));
    // từng giọt mỡ chui vào, tìm phòng, đội mũ, ngủ
    const D=[[0],[0,1],[3,4],[0,1,2],[3,4,5],[6],[3,4],[6]],dich=[[640,205],[900,345],[620,535],[1130,185],[850,715],[620,875],[0,0],[0,0]];const PT=[[[330,150],[440,190],[640,205]],[[300,260],[440,190],[640,190],[900,345]],[[300,520],[440,540],[620,535]],[[320,90],[440,190],[640,190],[900,330],[1130,185]],[[280,600],[440,540],[620,520],[850,715]],[[320,900],[440,870],[620,875]],[[300,700],[440,540],[620,520],[850,700],[1120,575]],[[260,800],[440,870],[620,860],[850,780],[900,960],[1120,905]]];
    PT.forEach((P2,i)=>{const u=smooth((t-b-.15-i*.16)/1.5)*(P2.length-1),j=min(P2.length-2,floor(u)),f=u-j,x=lerp(P2[j][0],P2[j+1][0],f),y=lerp(P2[j][1],P2[j+1][1],f),ng2=u>=P2.length-1.02&&t>c-.4;giotMo(x+(ng2?0:8*sin(t*9+i)),y+(ng2?3*sin(t*2+i):0),1.35,{seed:i,ngu:ng2,rot:ng2?.12*sin(i*2):.3*sin(t*7+i),look:[.8,0]});if(ng2)for(let q=0;q<3;q++){const k=frac(t*.45+q/3+i*.2);g.save();fade(sin(k*PI)*.9);at(x+40+34*k,y-50-70*k,.1,.5+.7*k);path('M-14-14H14L-10 14H16','#ffe9c0',7);done();g.restore()}});
    done();vignette(.32,'#3a1020');g.restore()}},
'bay-nghin'(s){const a=s.at('nearly seven')-.2,b=s.at('from more than five')-.3,k=clamp((s.t-a)/(b-a+.6)),m=smooth((s.t-b)/1.1),t=s.t;
  // hố khai quật nhìn thẳng từ trên xuống: lưới dây, tay cầm chổi, mảnh gốm trồi lên
  bg('#a8573c');const cu=smooth((t-b-1.1)/2.2);camera(lerp(960,1090,cu),lerp(540,600,cu),lerp(1.45,1,smooth(t/1.8))+.14*cu,lerp(-.1,0,smooth(t/2)));const C=9,R=6,w=230,x0=-75,y0=-150;
  stamp('luoiDao',-200,-250,2320,1580,()=>{g.translate(200,250);for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=x0+c*w,y=y0+r*w,d=rand(r*9+c);box(x,y,w,w,['#c98050','#b8683f','#d9955f','#a8573c','#8f4636'][floor(d*5)]);box(x,y,w,18,alpha('#3b1a26',.28+.2*d));box(x,y,18,w,alpha('#3b1a26',.2+.2*d));for(let i=0;i<9;i++)oval(x+20+190*rand(i+r*c+c),y+20+190*rand(i*3+r+c*7),6+14*rand(i),5,i%2?'#ffffff22':'#3b1a2633',i)}});
  for(let c=0;c<=C;c++)line(x0+c*w,-160,x0+c*w,1260,KEM,6);for(let r=0;r<=R;r++)line(-100,y0+r*w,2020,y0+r*w,KEM,6);for(let c=0;c<=C;c++)for(let r=0;r<=R;r++){dot(x0+c*w+4,y0+r*w+6,15,'#3b1a2655');dot(x0+c*w,y0+r*w,13,'#ffb03a')}
  // chổi quét bụi
  for(const [x,y,r2,i]of[[560,330,-2.55,0],[1330,300,-.62,1],[640,800,2.5,2],[1380,800,.6,3]]){const q=40*sin(t*7+i*2);at(x+cos(r2)*q,y+sin(r2)*q,r2);fade(1-m);line(70,0,250,0,'#8a5230',26);path('M70-34L0-44Q-18 0 0 44L70 34Z','#ffd97a');for(let j=0;j<6;j++)line(4,-36+j*14,60,-28+j*11,'#d9a23a',4);box(60,-32,36,64,'#9fb0bd',6);oval(290,0,74,58,'#e8a57c');for(let j=0;j<4;j++)line(250,-34+j*22,212,-26+j*17,j%2?'#e8a57c':'#f2b690',24);path('M330-64Q560-90 800-60V70Q560 90 330 60Z',['#35789a','#7a4a86','#a63f45','#5f7f3f'][i]);done();for(let j=0;j<4;j++){const u=frac(t*1.4+j/4);g.save();fade((1-u)*.6*(1-m));dot(x-cos(r2)*(20+90*u)+30*sin(j*3),y-sin(r2)*(20+90*u)+30*cos(j*3),14+22*u,'#e9b07a');g.restore()}}
  // nền đêm và hình châu Âu hiện ra khi mảnh gốm bay lên
  if(m>0){g.save();fade(m);nenBien(t);banDo(0);g.restore()}
  const n=DIEM.length;for(let i=0;i<n;i++){const px=60+1800*rand(i*3+1),py=40+1000*rand(i*7+2),t0=.55*rand(i+5),up=smooth((k-t0)/.3),q=inOut(clamp((s.t-b-.5*rand(i+8))/1)),[mx,my]=DIEM[i],nho=.42+.25*rand(i),lo=i%4===0&&t>.1+rand(i)*1.2?1:0;if(up<=0&&!lo)continue;const x=lerp(px,mx,q),y=lerp(py,my,q)-160*sin(q*PI),s2=lerp(lerp(.9,1.55,sin(up*PI/2)),nho,q)*(up>0?1:.85);if(up>0&&q<.9){g.save();fade(.3*(1-q));oval(x+26*up,y+44*up,40*s2,30*s2,'#3b1a26');g.restore()}manh(x,y-26*up*(1-q),s2,i,{rot:rand(i)*TAU+(1-q)*up*(rand(i+3)-.5)*3*t*.4,sua:smooth((up-.4)*2)*(i%3?1:.0)})}
  // đom đóm lướt qua, rọi bụng sáng lên từng mảnh
  if(m>.4){const u=smooth((t-b-.6)/2.4),x=lerp(-160,1330,u),y=430-190*sin(u*PI)+260*u;glow(x,y+90,330,'#ffe08a',.75);for(let i=0;i<n;i+=1){const d=hypot(DIEM[i][0]-x,DIEM[i][1]-y-90);if(d<330&&i%3)spark(DIEM[i][0],DIEM[i][1]-6,20*(1-d/330)*(.6+.4*sin(t*9+i)),'#fffaf0')}dom(x,y,.95,{look:[.4,.9],glow:1,lh:[-60,90],rh:[70,96]})}
  done();vignette(.38,'#2a0f1c')},
'sua-khap-noi'(s){const a=s.at('And there it was'),b=s.at('across most')-.5,h=s.at('Not a rare')-.2,k=clamp((s.t-b)/(h-b+.2)),t=s.t,z=lerp(1.9,1,inOut(clamp((s.t-b)/2.6))),hb=smooth((s.t-h)/.6);
  const [ox,oy]=chieu(28.5,40);camera(lerp(ox,960,inOut((s.t-b)/2.6)),lerp(oy,540,inOut((s.t-b)/2.6)),lerp(1.14,z,smooth((t+.0)/.7))*(1+.85*hb),-.05*hb);nenBien(t);banDo(1);
  for(let i=0;i<DIEM.length;i++)manh(DIEM[i][0],DIEM[i][1],.42+.25*rand(i),i,{rot:rand(i)*TAU,sua:i%3?1:0});
  // sữa đổ xuống góc đông nam rồi chảy theo sông và theo bờ biển
  const T0=-.35;if(t<b+1.2){const q=smooth((t+.3)/.5)*(1-smooth((t-b-.5)/.6));at(ox+30,oy-20);path(`M-20 0Q-30-300 40-700H90Q30-300 26 0Z`,alpha('#fffaf0',q));done();at(ox+190,oy-330-300*(1-q),-.95);fade(q);chum(0,0,1.15);done()}
  g.save();g.beginPath();banDoPath();g.clip();for(const [P2,t0,w]of SONGSUA){const u=clamp((k*1.15-t0)/.42);if(u<=0)continue;veDuong(P2,u,'#e9c79a',w+16);veDuong(P2,u,'#fffaf0',w)}
  if(k>0)glow(ox,oy,150,'#ffffff',.9);for(let i=0;i<3;i++){const u=frac((t-b)*.42+i/3),xx=lerp(2500,-600,u);if(k>.05){g.save();fade(.2*(1-hb));poly([[xx,-300],[xx+330,-300],[xx+30,1400],[xx-300,1400]],'#0c2636');g.restore()}}DIEM.forEach(([x,y,lo,la],i)=>{const d=clamp((k*1.25-hypot((lo-28)*.62,la-40)/38)*3);if(d>0&&i%6===0)oval(x,y,26*d,16*d,alpha('#fffaf0',.4))});g.restore();
  // nồi mọc lên khắp nơi, bốc hơi theo nhịp: thành thói quen
  NOI.forEach(([lo,la],i)=>{const [x,y]=chieu(lo,la),d=outBack(clamp((k*1.25-hypot((lo-28)*.62,la-40)/38)*3)),nh=hb*abs(sin(t*6+i*.9))*22;if(d<=0)return;at(x,y+14-nh,hb*.1*sin(t*6+i*.9+1),.74*d);softShadow(0,4+nh,60,12,.4);path('M-46-78C-66-60-62-8-32 0H32C62-8 66-60 46-78Z',[DAT,'#a63f45','#b8563f'][i%3]);line(-54,-50,54,-50,KEM,5);line(-52,-28,52,-28,KEM,5);oval(0,-78,48,13,NAU);oval(0,-78,40,9,'#fffaf0');if(i%2)eyes(0,-38,9,{gap:2.8,seed:i,bc:NAU});done();if(d>.9)for(let q=0;q<2;q++){const u=frac(t*.6+q/2+i*.17);g.save();fade(.4*sin(u*PI));dot(x+10*sin(u*6+i),y-54-60*u,7+9*u,'#fff3dc');g.restore()}});
  done();vignette(.35,'#08202c')},
'hoi-xuong'(s){const a=s.at('In DNA')-.1,b=s.at('they searched')-.2,t=s.t,cy=lerp(-120,2350,pow(clamp(t/s.d),1.15)),e=smooth((s.t-b)/.6);
  // đi xuống qua các lớp đất: mỗi hốc một người ngủ
  bg('#3a1f34');camera(960,cy+540,1.04+.1*e);const L=['#8f4a3c','#74384a','#5a2c48','#46244a','#331c40','#281638'];for(let i=0;i<L.length;i++){const y=-700+i*640;g.beginPath();g.moveTo(-100,y+1500);for(let x=-100;x<=2020;x+=60)g.lineTo(x,y+34*sin(x/210+i*2)+16*sin(x/77+i));g.lineTo(2020,y+1500);fill(L[i]);g.save();g.setLineDash([30,24]);g.beginPath();for(let x=-100;x<=2020;x+=60){const v=y+50+34*sin(x/210+i*2)+16*sin(x/77+i);x<0?g.moveTo(x,v):g.lineTo(x,v)}pen(lite(L[i],.18),6);g.restore();for(let q=0;q<16;q++)q%4?oval(1920*rand(i*20+q),y+90+500*rand(i*30+q),10+20*rand(q),7,lite(L[i],.12),q):xoan(1920*rand(i*20+q),y+90+500*rand(i*30+q),30,lite(L[i],.14),7,2,q)}
  if(cy<400){for(let i=0;i<30;i++){const x=i*68;path(`M${x-8}-690Q${x}-740 ${x+10*sin(t+i)}-770Q${x+8}-730 ${x+8}-690Z`,'#5fbf9f')}}
  const lx=960+560*sin(t*1.75-.6),ly=cy+560+90*sin(t*1.1),LR=lerp(300,330,e);
  const o=(r,c)=>[330+c*630+(r%2?-60:60)*(c-1),60+r*400+(c%2)*60];
  const hoc=(r,c,mode)=>{const [x,y]=o(r,c),i=r*3+c;if(y<cy-250||y>cy+1330)return;if(mode===0){oval(x,y+10,238,146,'#1c0f26');oval(x,y+18,222,130,'#2a1735')}
    if(mode===0)xuong(x,y+20,1.05,{dir:i%2?1:-1,seed:i});else{oval(x,y+18,222,130,'#ffb45a');oval(x,y+30,210,112,'#ffd08a');at(x+(i%2?70:-70),y+72,(i%2?1:-1)*-PI/2*.94,1.02);dan(['ba','rau','bim','hoi','xoan','be'][dem(i*5+r,6)],0,60,1,{bung:0,shut:1,bong:0,smile:.6,seed:i,dir:i%2?1:-1,lh:[-30,-90],rh:[40,-92]});done()}
    if(mode===0){at(x+(i%2?-150:150),y+96,.1,.55);path('M-46-78C-66-60-62-8-32 0H32C62-8 66-60 46-78Z',i%2?DAT:'#a5683d');line(-54,-50,54,-50,KEM2,6);oval(0,-78,48,13,NAU);done()}};
  for(let r=0;r<9;r++)for(let c=0;c<3;c++)hoc(r,c,0);
  // trong quầng đèn, bộ xương hiện lại thành người đang ngủ, cửa bụng đóng
  glow(lx,ly,LR*1.7,'#ffd35a',.5);clip(()=>g.arc(lx,ly,LR,0,TAU),()=>{for(let r=0;r<9;r++)for(let c=0;c<3;c++)hoc(r,c,1);box(lx-LR,ly-LR,2*LR,2*LR,alpha('#ffe08a',.16))});ring(lx,ly,LR,'#ffe9b0',12);line(lx+LR*.7,ly-LR*.7,lx+LR*.7+260,ly-LR*.7-1200,'#c98a4a',14);
  done();vignette(.5,'#0c0618');camera(960,cy+540,1.04+.1*e);for(const lop of[0,1])for(let r=0;r<9;r++)for(let c=0;c<3;c++){const [x,y]=o(r,c),d=hypot(x-lx,y-ly),q=clamp((LR+40-d)/140)*e;if(q>0)lop?oChu(x,y-150,58*outBack(q),'C'):glow(x,y-150,165,CHU.C,.4*q)}
  done()},
'ke-dau-tien'(s){const a=s.at('Almost all closed')-.2,b=s.at('The earliest odd')-.3,b2=s.at('so far')+.15,c=s.at('And for ages')-.25,t=s.t,D=236,lit=9;
  const X=lerp(lerp(D*1.2+t*90,lit*D,inOut((t-b)/1.3)),lerp(lit*D,24*D,inOut((t-c)/3)),t>c?1:0),near=smooth((t-b)/1.3)*(1-smooth((t-c)/1)),z=lerp(lerp(1.5,1.12,smooth((t-a)/1)),1.5+.6*smooth((t-b-1)/3.4),near)*(1-.32*smooth((t-c)/2.4)),p=GIO.dem;
  const ng=t>c?.5-.5*cos((t-c)*3.6):0;bg(mix(p.sky[0],'#e58a58',ng*.8),mix(p.sky[1],'#ffb98a',ng*.8),mix(p.sky[2],'#ffe2b4',ng*.8));stars({n:120,dx:-X*.1,a:1-ng});const mq=t>c?(t-c)*3.6:0;trangKhac(1500-X*.03,260+520*(1-cos(mq))/2,90,p.trang);if(ng>.05)trangKhac(420,900-640*ng,80,'#ffd35a');
  if(near>0){g.save();fade(.55*near);for(let i=0;i<9;i++){const q=t*.5+i;ring(960,470,250+i*78,i%2?'#ffe9b0':'#b9d8ff',4,q,q+.9);ring(960,470,250+i*78,'#ffffff',4,q+3,q+3.6)}g.restore()}
  camera(960,560-20*near,z);doiKhau(640,mix(p.xa,'#c8683f',ng*.5),{dx:X*.12,n:4});doiKhau(740,mix(p.xa2,'#a14a3c',ng*.5),{dx:X*.25,amp:36,wl:260,n:3});for(let i=-1;i<8;i++){const w=430,k=floor(X*.4/w)+i,x=i*w-dem(X*.4,w);dem(k,2)?cayLa(x,830,.8,p.cay):nhaDat(x,840,.72,{key:p.nha,tuong:p.nha,mai:p.mai,v:dem(k,3)})}
  tuongDa(800,560,{dx:X,c:mix(p.tuong,'#dfb39a',ng*.4),key:'dem',x0:-700,x1:W+700});
  const ids=['ba','rau','bim','hoi','xoan','hoi','be'];for(let i=0;i<34;i++){const x=960+i*D-X;if(x<-420||x>W+420)continue;const L=i===lit,u=.5+.5*sin(t*2.6+i*1.9),up=smooth(u*2-.7);if(L){g.save();fade(.8);glow(x,700,330*(1+.05*sin(t*5)),'#ffd35a',.8);if(near>.3){g.save();fade(near*.7);rays(x,690,{n:18,r:520,c:VANG,a:.4});g.restore()}g.restore()}
    dan(L?'la':ids[dem(i*3+floor(i/4),7)],x,800,L?1.34:1.24+.1*rand(i),{pose:'ngoi',seed:i*1.7,bong:0,bung:L?1:0,smile:L?1:.6,lh:[-58,-8],rh:[lerp(80,98,up),lerp(-96,-150,up)],nod:-.14*up,shut:up>.75?1:undefined,lean:near>.4&&!L&&abs(i-lit)<3?(i<lit?.14:-.14)*smooth((t-b-1.4)/.8):0,look:near>.4&&!L&&abs(i-lit)<4?[i<lit?.9:-.9,.7]:[.3,-.1],mood:near>.4&&abs(i-lit)<4?.8:.2,cam(){coc(0,36,.6,{rot:-1.0*up,sua:up>.4?0:.8})}})}
  done();vignette(.42,'#060a20')},
'van-uong'(s){const a=s.at('milked')-.35,b=s.at('and poured')-.05,c=s.at('and drank')-.05,d=s.at('with their')-.15,h=s.at('How')-.12,t=s.t,p=GIO.sang,q=smooth((t-h)/.25),e=smooth((t-d)/.7);
  let cx=lerp(lerp(lerp(250,430,smooth(t/a)),1010,inOut((t-b)/.4)),1690,inOut((t-c)/.4));cx=lerp(lerp(300,cx,smooth(t/1.6)),1000,e);const mo=1-smooth(t/2),z=lerp(1.75+1.5*mo,.86,e)+.3*q,cy=lerp(660+220*mo,560+60*q,e);
  camera(cx,cy,z);bg(...p.sky);doiKhau(520,p.xa,{amp:60,n:3});doiKhau(640,p.xa2,{amp:44,wl:250,ph:2,n:3});nhaDat(-60,800,.8,{key:p.nha,tuong:p.nha,mai:p.mai,den:0});nhaDat(2100,800,.8,{key:p.nha,tuong:p.nha,mai:p.mai,den:0,v:1});box(-700,790,3400,900,'#7fc78f');for(let i=0;i<50;i++){const x=-600+i*66;path(`M${x-10} 800Q${x} 760 ${x+6*sin(t*2+i)} 748Q${x+6} 780 ${x+10} 800Z`,i%2?'#5fbf9f':'#a9dca0')}
  // cây to che cả bàn tiệc
  path('M940 820C980 640 960 420 900 300H1120C1070 440 1060 640 1110 820Z','#7a3f3a');for(let i=0;i<13;i++){const x=300+i*118,y=250-110*sin(i/12*PI)+30*(i%2);dot(x,y+6*sin(t+i),130+20*(i%3),['#2aa383','#35b09a','#1f8f7c'][i%3])}for(let i=0;i<26;i++)oval(280+i*56,250-120*sin(i/25*PI)+90*rand(i),26,12,i%2?'#8fe3c4':'#5fc9a8',rand(i)*3);
  // vắt
  bo(130,930,1.25,{dir:-1,look:[.6,.4],seed:1,smile:.6+.3*sin(t*5)});const v1=.5+.5*sin(t*11);dan('rau',470,1000,1.35,{dir:-1,bung:e>.4?0:null,seed:2,lean:.16,look:q>.5?[-.9,-.1]:[.7,.5],smile:.7,mood:q*1,rh:[98,-20+14*v1],lh:[60,-20+14*(1-v1)],lhT:1});for(let i=0;i<2;i++){const u=frac(t*3.4+i/2);line(292+i*16,842+80*u,290+i*16,866+80*u,'#fffaf0',9)}at(300,1000);path('M-74-70H74L58 0H-58Z','#a5683d');oval(0,-70,74,15,'#fffaf0');line(-70,-42,70,-42,'#6b3a22',7);done();
  // rót
  const r1=clamp(sin(t*3.6)*1.4);box(640,880,1500,34,'#c98a4a',10);box(640,906,1500,20,'#8a5230',8);for(const x of[720,1380,2050])box(x,920,38,210,'#8a5230');for(let i=0;i<5;i++)poly([[700+i*300,882],[760+i*300,946],[820+i*300,882]],i%2?DAT:KEM);
  dan('ba',880,1010,1.42,{bung:e>.4?0:null,seed:3,bong:0,look:q>.5?[.1,0]:[.8,.3],mood:q,rh:[108,-160],lh:[86,-96],lhT:1,smile:.8,cam(){at(10,0,.9+.35*r1,.72);chum(0,70,1);done()}});box(640,880,1500,34,'#c98a4a',10);for(let i=0;i<5;i++)poly([[700+i*300,882],[760+i*300,946],[820+i*300,882]],i%2?DAT:KEM);
  if(q<.5){curve(1096,770,1120,780,1122,856,'#fffaf0',15)}for(let i=0;i<4;i++)coc(1120+i*105,884,.62,{sua:clamp(t*.9-i*.7+.5),k:0});
  // uống: cụng cốc rồi ngửa cổ
  const uu=q>.3?0:smooth(2*sin(t*4.4));[['bim',1560,1],['hoi',1770,-1],['xoan',1980,-1]].forEach(([id,x,dd],i)=>{dan(id,x,1010,1.38,{dir:dd,bong:0,bung:e>.4?0:null,seed:i+5,smile:.8,mood:q,look:q>.5?[.1*dd,0]:[.6,0],shut:uu>.6?1:undefined,nod:-.16*uu,rh:[lerp(92,100,uu),lerp(-104,-152,uu)],cam(){coc(0,36,.58,{rot:-1.05*uu,sua:uu>.4?0:.8})}})});box(1420,880,720,34,'#c98a4a',10);for(let i=0;i<3;i++)poly([[1450+i*240,882],[1510+i*240,946],[1570+i*240,882]],i%2?DAT:KEM);
  meo(1330,1080,.8,{shut:0});
  if(q>0)for(const [x,y,i]of[[470,600,0],[880,600,1],[1560,610,2],[1770,610,3],[1980,610,4]]){const u=outBack(clamp((t-h-.05*i)/.3));at(x,y-30,.1*sin(t*5+i),u*1.1);for(let j=-1;j<2;j++)line(j*22,-30,j*34,-62,KEM,9);done()}
  done();laTruoc(-20,1200,1,.5,'#1f7f74',{seed:2});laTruoc(1950,1210,1,-.5,'#1f7f74',{seed:5});vignette(.28,'#0f4a52')},
'sua-chua'(s){const a=s.at('Leave milk')-.2,b=s.at('and bacteria')-.3,c=s.at('That is yogurt')-.15,t=s.t,k=smooth((t-b)/.5),dac=clamp((t-b)/(c-b)),h=t-s.at('That is yogurt')+.05,cl=['#b6e34f','#ff9f5a','#c79bff','#ffd34d'];
  if(k<1){// bà già khôn: ủ nồi sữa cạnh than, đậy nắp, chờ
    const u=smooth((t-a)/.5),na=smooth((t-a-.35)/.45),zz=1+4.2*inCubic(k);camera(lerp(1010,1120,k),lerp(560,690,k),zz);trongNha();lua(1640,960,1.1);
    dan('ba',620,1130,2.5,{seed:3,mood:.6,smile:1,shut:undefined,look:[lerp(.1,.9,u),lerp(0,.5,u)],open:.2*(1-u),lean:.1*u,nod:.05*sin(t*3),rh:u<.5?[74,-190+6*sin(t*9)]:[lerp(74,150,u),lerp(-190,-110-60*(1-na),u)],lh:[-60,-40]});if(u<.5)for(let i=0;i<5;i++){const q=-.9+i*.35;line(880+cos(q)*90,560+sin(q)*90,880+cos(q)*(130+12*sin(t*9)),560+sin(q)*(130+12*sin(t*9)),VANG,10)}
    at(1130,1010);softShadow(0,4,250,30,.45);path('M-190-330C-270-250-260-40-130 0H130C260-40 270-250 190-330Z',DAT);path('M70-330H190C270-250 260-40 130 0H40C180-60 200-240 70-330Z',dark(DAT,.2));line(-234,-240,234,-240,KEM,8);line(-236,-150,236,-150,KEM,8);for(let i=0;i<7;i++)xoan(-186+i*62,-195,25,KEM,7,2,i%2?PI:0);oval(0,-330,196,38,NAU);oval(0,-322,178,30,'#fffaf0');
     if(na<1||1){at(0,lerp(-560,-344,na),lerp(-.3,0,na));fade(u);path('M-206 0Q0-90 206 0Q0 44-206 0Z',lite(DAT,.14));dot(0,-54,24,NAU);done()}for(let i=0;i<4;i++){const v=frac(t*.6+i/4);g.save();fade(.7*sin(v*PI));curve(-120+i*80,-370-150*v,-90+i*80,-410-150*v,-120+i*80,-460-150*v,'#fff3dc',11);g.restore()}
     path('M-230-60Q-250 10-180 30H190Q250 10 230-60Q160 0 0 0Q-160 0-230-60Z','#8a5230');for(let i=0;i<14;i++)line(-220+i*33,-10+14*(i%2),-190+i*33,24,'#e0a45c',7);done();for(let i=0;i<7;i++){oval(1330+i*46,1010+10*(i%2),30,17,i%2?'#5a2a35':'#7a3040');glow(1330+i*46,1004,40,'#ff7a2a',.5+.3*sin(t*5+i))}
    done();vignette(.42,'#160814');if(k<=.35)return}
  // trong lòng nồi ấm: sữa đặc dần, vi khuẩn đeo yếm ngồi ăn
  g.save();if(k<1)fade(smooth((k-.35)/.5));
  bg('#ffb45a','#e2703f','#8f3230');glow(960,1080,1100,'#ffd35a',.6);camera(960,lerp(420,560,smooth(t/1.6)),lerp(1.2,1,smooth(t/1.6))+.05*sin(t*1.3)*.4,.01*sin(t));
  // thành nồi cong hai bên, có vân tay thợ gốm
  for(let i=0;i<9;i++){g.save();fade(.5);curve(-60,-40+i*130,960,60+i*130,1980,-40+i*130,i%2?'#d9603a':'#f0915a',26);g.restore()}
  const muc=lerp(420,330,smooth(t/1.5)),mau=mix('#fffdf6','#ffeccb',dac);const f=dongSua(muc,1200,{c:mau,dx:t*160*(1-dac),amp:lerp(26,5,dac)});for(let i=0;i<7;i++){g.save();fade(.55*(1-dac));g.beginPath();for(let x=-80;x<=W+80;x+=60){const y=muc+100+i*100+20*sin((x+t*140)/170+i);x===-80?g.moveTo(x,y):g.lineTo(x,y)}pen('#ffe6c4',20);g.restore()}
  if(dac>0)for(let i=0;i<26;i++){const u=outBack(clamp(dac*1.6-rand(i)*.8));blob(80+1800*rand(i+4),muc+120+640*rand(i+30),(50+70*rand(i))*u,'#fff8e4',{seed:i,t:0,amp:.12})}
  for(let i=0;i<6;i++){const u=frac(t*.35+i/6);g.save();fade(.5*sin(u*PI));curve(200+i*310,muc-40-220*u,240+i*310+30*sin(t*2+i),muc-90-220*u,200+i*310,muc-150-220*u,'#fff3dc',14);g.restore()}
  // các cặp đường trôi qua, bị ăn
  const P=[[330,640,1.9],[760,860,2.2],[1340,690,1.9],[1610,880,2.15]];P.forEach(([x,y,sc],i)=>{const v=outBack(clamp((t-b+.35-i*.12)/.5));if(v<=0)return;const ph=frac((t-b)*1.15+i*.27),an=ph>.55,X=x+lerp(-i%2?-500:500,0,smooth(v)),n=1+.16*clamp(dac*1.2);if(!an&&t<c)cap(X+lerp(250,60,ph/.55),y-120*sc/2-20,.9*(1-.5*smooth((ph-.4)/.15)),{seed:i,mood:1,open:.5,smile:-.3,rot:ph*2});at(X,y+20*sin(t*2+i),.06*sin(t*3+i),n,1);khuan(0,0,sc,{c:cl[i],seed:i,yem:1,open:an?.2+.3*abs(sin(t*18)):.95,look:an?[0,-.3]:[.6,-.2],smile:1,mood:.2});done();if(an)for(let q=0;q<3;q++)dot(X+60*sc/2*(rand(q+i)-.3),y-70*sc/2+60*(ph-.55)*q,7,q%2?'#ffc638':'#ff7fa6')});
  for(let i=0;i<12;i++){const y=muc+90+620*rand(i+7),x=dem(i*190+t*70*(1-dac),2100)-90;if(i/12>dac*.95)cap(x,y,.55,{seed:i,mood:dac>0?.8:.2,rot:.4*sin(t+i)});else khuan(x,y+30,.62,{c:cl[i%4],seed:i,yem:1,shut:dac>.8?1:undefined,smile:1})}
  // thìa cắm đứng
  if(h>-.3){const u=h<0?inCubic((h+.3)/.3):1,y=lerp(-700,muc+190,u),r=h>0?.12*sin(h*26)*exp(-h*4):0;at(1010,y,r,1.9,1.4);path('M-26-700H26L20-60H-20Z','#a5683d');path('M6-700H26L20-60H6Z','#8a5230');oval(0,20,96,130,'#a5683d');oval(-6,14,72,104,'#c98a4a');xoan(0,-640,18,KEM,5,2);done();clip(()=>g.rect(0,muc+60,1920,900),()=>oval(1010,muc+230,205,180,'#fff8e4'));oval(1010,muc+64,160,22,'#fff3dc');if(h>0){shock(1010,muc+60,h,{r:620,c:'#ffffff',dur:.6,w:34});for(let i=0;i<10;i++){const q=h/.6;if(q<1)dot(1010+(i-4.5)*70*q*1.6,muc+40-190*sin(q*PI)*(.5+rand(i)),18*(1-q)+4,'#fff8e4')}}}
  done();vignette(.4,'#4a1420');g.restore()},
'pho-mai'(s){const a=s.at('and most of the sugar')-.3,b=s.at('That is cheese')-.2,c=s.at('In Poland')-.4,t=s.t,k=smooth((t-c)/.6),v=t-b;
  if(k<1){camera(lerp(960,930,smooth(t/2)),lerp(500,600,smooth((t-a)/1)),lerp(1.3,1.04,smooth(t/1.8))+.12*smooth(v/.7));bg('#2f8f86','#8fd9c0','#fff0c8');for(let i=0;i<9;i++){g.save();fade(.3);xoan(100+i*220,180+260*(i%3),70,'#d9f5de',11,2.3,i);g.restore()}
    box(-200,930,2400,400,'#a5683d');box(-200,930,2400,22,'#c98a4a');for(const d of[-1,1])line(960+d*620,940,960+d*540,-100,'#6b3a22',34);line(300,96,1620,96,'#8a5230',34);for(let i=0;i<4;i++){at(420+i*80,96);for(let q=0;q<4;q++)oval(-18+q*12,80+16*(q%2),11,44,q%2?'#4f8f5a':'#7fae5a',(q-1.5)*.2);done()}for(const d of[-1,1])line(960+d*250,100,960+d*330,380,KEM2,12);
    // nồi sữa đông đổ vào rây
    const ro=1-smooth((t-a-.2)/.5);if(ro>0){at(1330+(1-ro)*400,170-(1-ro)*200,-1.0);chum(0,60,1.7);done();path(`M1150 190Q1040 200 1010 400H1090Q1090 260 1180 250Z`,'#fffaf0')}
    // rây gốm cắt ngang: lỗ thủng, khối sữa đông có mặt
    const cao=lerp(80,250,smooth((t+.2)/1.8)),nen=smooth((t-a)/3);
    blob(960,590-cao*.35,1,KEM);path(`M${660} 400Q${700} ${440-cao*.55} 960 ${430-cao*.62+14*sin(t*3)}Q${1220} ${440-cao*.55} 1260 400Q1230 640 960 668Q690 640 660 400Z`,'#fffaf0');path(`M1080 ${440-cao*.5}Q1230 ${450-cao*.4} 1260 400Q1230 640 960 668Q1150 600 1080 ${440-cao*.5}Z`,'#f3e6cc');for(let i=0;i<9;i++)oval(760+i*50,450+60*rand(i),16,9,'#efe0c4',i);
    eyes(960,470,26,{gap:3.2,look:[0,.7],mood:.3});mouth(960,520,40,{smile:1,open:v>0?.4:.05});
    path('M620 380C630 640 800 730 960 730C1120 730 1290 640 1300 380L1250 384C1240 590 1100 672 960 672C820 672 680 590 670 384Z',DAT);path('M960 730C1120 730 1290 640 1300 380L1276 382C1260 610 1120 690 960 700Z',dark(DAT,.2));for(let i=0;i<11;i++){const q=PI*(.1+i/10*.8),x=960+cos(q)*312,y=392+sin(q)*308;dot(x,y,21,'#fff6e0');dot(x,y,14,'#bfe6da')}line(612,392,1308,392,lite(DAT,.2),20);
    // nước trong chảy qua lỗ, cuốn theo các cặp đường
    const dr=smooth((t-a)/.5);if(dr>0){for(let i=0;i<9;i++){const q=PI*(.18+i/8*.64),x=960+cos(q)*312,y=400+sin(q)*308;g.save();fade(.75*dr);line(x,y,x+4*sin(t*9+i),lerp(y,870,dr),'#bfe6da',16);line(x-3,y,x-3+4*sin(t*9+i),lerp(y,870,dr),'#ffffff',4);g.restore()}
      for(let i=0;i<8;i++){const u=frac(t*.75+i/8),x=720+i*68;if(u<.98)cap(x,lerp(640,880,u*u),.62,{seed:i,rot:u*4*(i%2?1:-1),open:.8,mood:.9,smile:.6})}}
    path('M560 820H1360Q1340 1010 1180 1010H740Q580 1010 560 820Z','#a63f45');path('M1120 820H1360Q1340 1010 1180 1010H1060Q1140 940 1120 820Z',dark('#a63f45',.2));oval(960,820,400,46,dark('#a63f45',.35));oval(960,830-20*dr,376,36,'#bfe6da');for(let i=0;i<5;i++)cap(680+i*140,826-20*dr+8*sin(t*3+i),.6,{seed:i+9,look:[0,-.7],smile:.9});line(580,884,1340,884,KEM,8);for(let i=0;i<10;i++)xoan(620+i*76,930,23,KEM,6,1.9,i%2?PI:0);
    chuot(1640,936,1.35);
    done();vignette(.3,'#0f4a52')}
  // bảo tàng: rây bảy nghìn tuổi, đèn rọi qua lỗ thành sao trên tường
  if(k>0){g.save();g.beginPath();g.arc(960,560,k*1300,0,TAU);g.clip();const u=t-c;const mu=inOut((u-.5)/2.2);camera(lerp(1330,960,mu),lerp(420,540,mu),lerp(1.75,1.02,mu)+.1*smooth((u-3)/2));bg('#1c1436','#33235a','#5a3a6a');const sw=.13*sin(u*.8);for(let r=0;r<6;r++)for(let i=0;i<16;i++){const q=i/16*TAU+r*.2+sw,R=130+r*95;glow(1290+cos(q)*R*1.05,400+sin(q)*R*.8,34+r*5,'#ffe9b0',.7);oval(1290+cos(q)*R*1.05,400+sin(q)*R*.8,12+r*1.6,10+r*1.4,'#fff3c4')}
    box(-100,900,2200,300,'#241640');box(-100,900,2200,12,'#6b4a8a');path('M400 1010L440 760H960L1000 1010Z','#7a5a9a');path('M860 760H960L1000 1010H900Z','#5a3f7a');box(400,742,600,34,'#a184c4',8);
    at(250,660,-.25);path('M-70-40H60L150-70V70L60 40H-70Z','#ffb03a');oval(150,0,20,70,'#fff7d0');done();path('M396 620L1290-200L2100 200V900L400 640Z',alpha('#fff3c4',.10));
    at(700,744,.04*sin(u*1.4));path('M-250-420C-240-160-120-40 40-30C120-60 196-150 214-240L150-280L176-350L96-420L40-380L-30-440Z',DAT2);path('M40-30C120-60 196-150 214-240L150-280L176-350L130-392C150-240 110-110 40-30Z',dark(DAT2,.2));for(let r=0;r<5;r++)for(let i=0;i<6-r%2;i++){const x=-190+i*66+(r%2)*33+r*10,y=-370+r*68;if(x+y*.1>170-r*4||(r===4&&(i<1||i>3))||(r===3&&(i<1||i>4)))continue;dot(x,y,17,'#fff3c4');glow(x,y,34,'#ffe08a',.7)}
    const sg=s.on('traces of milk',.7,.2);for(const [x,y,i]of[[-150,-330,0],[-40,-230,1],[60,-300,2],[20,-120,3],[120,-210,4]]){if(sg>0){g.save();fade(sg);glow(x,y,70,'#8fe3c4',.7);giotMo(x+16,y+30,.62*outBack(sg),{ngu:sg<.6||i%2,seed:i});g.restore()}}done();
    done();vignette(.45,'#0c0620');g.restore();if(k<1)ring(960,560,k*1300,KEM,24)}},
'va-ho-uong'(s){const a=s.at('In modern tests')-.3,b=s.at('handle about')-.3,c=s.at('without much')-.15,t=s.t,k=smooth((t-a)/.5);
  if(k<1){// cận cảnh: ba cái miệng, ba cái cốc dốc ngược
    camera(960,560,1.02+.05*sin(t*2));bg('#ffc95c','#ff9f5a');rays(960,560,{n:22,r:1600,c:'#ffe08a',a:.6,sp:.05});const u=smooth((t+.25)/.7);[['bim',340,1],['ba',960,0],['rau',1580,2]].forEach(([id,x,i])=>{const q=clamp(u*1.4-i*.15);dan(id,x,1230,3.05,{seed:i,bong:0,nod:-.2*q,shut:q>.7?1:undefined,mood:.3,lh:[-86,-40],rh:[lerp(92,100,q),lerp(-96,-150,q)],smile:.8,cam(){coc(0,36,.6,{rot:-1.15*q,sua:q>.6?0:.8})}});if(q>.7)for(let j=0;j<4;j++){const v=frac(t*1.6+j/4+i*.2);dot(x+150+30*sin(j*2),640+520*v,10*(1-v)+4,'#fffaf0')}});done();vignette(.3,'#7a2d2a')}
  if(k>0){g.save();g.beginPath();const e=k*1.35;poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]]);g.clip();
    // phòng thử nghiệm ngày nay
    const ch=t-c;camera(960,lerp(540,560,s.p),1.06-.04*k);bg('#bfe6ee','#e4f5f0');for(let i=0;i<11;i++)for(let r=0;r<6;r++)box(i*190-60,r*130-40,182,122,(i+r)%2?'#d3eef0':'#c6e6ea',8);box(-100,800,2200,500,'#7fb8c4');box(-100,800,2200,14,'#5a98a8');
    // đồng hồ treo tường chạy nhanh
    dot(960,190,120,'#35789a');dot(960,190,100,'#fffaf0');for(let i=0;i<12;i++)line(960+cos(i*TAU/12)*82,190+sin(i*TAU/12)*82,960+cos(i*TAU/12)*94,190+sin(i*TAU/12)*94,'#1f3560',6);const kd=(t-a)*2.4;line(960,190,960+cos(kd-PI/2)*70,190+sin(kd-PI/2)*70,'#ee5a4a',9);line(960,190,960+cos(kd/12-PI/2)*46,190+sin(kd/12-PI/2)*46,'#1f3560',11);dot(960,190,11,'#1f3560');
    const G=[['xoan',330,{ao:'#ff9f5a',quan:'#33598a',vien:KEM}],['bim',760,{ao:'#35b09a',quan:'#7a3f63',vien:KEM}],['hoi',1190,{ao:'#c79bff',quan:'#2f4f7a',vien:KEM}]];
    G.forEach(([id,x,cc],i)=>{const ng=clamp((t-a-.5-i*.15)/.5)*(1-smooth((t-b)/.3)),nghe=smooth((t-b)/.3)*(1-smooth((ch)/.25)),ok=smooth(ch/.25),nh=ok*abs(sin(ch*7+i))*14;box(x-110,790,240,24,'#33598a',8);line(x-90,810,x-100,980,'#28446f',14);line(x+110,810,x+120,980,'#28446f',14);box(x-116,560,26,240,'#33598a',8);dan(id,x,784-nh,1.72,{pose:'ngoi',nay:1,c:cc,bung:nghe>.3||ok>0?0:null,seed:i,mood:nghe*.9,smile:lerp(.3,1,ok),shut:ng>.7?1:undefined,look:nghe>.5?[0,.9]:[.3,0],nod:-.14*ng+.12*nghe,lh:ok>.5?[-100,-96]:nghe>.5?[-30,-70]:[-70,-20],lhT:nghe>.5,rh:ok>.5?[100,-100]:[lerp(88,100,ng),lerp(-96,-150,ng)],cam:ok>.5?undefined:()=>coc(0,36,.56,{k:4,rot:-1.05*ng,sua:ng>.5||t>b?0:.85})})});
    // người thứ tư tu cả bình to
    const chay=ch>.05,X=chay?1600+900*inCubic(ch/1.15):1600;box(1490,790,240,24,'#33598a',8);line(1510,810,1500,980,'#28446f',14);line(1710,810,1720,980,'#28446f',14);box(1484,560,26,240,'#33598a',8);
    if(!chay)dan('ba',1600,784,1.72,{pose:'ngoi',nay:1,c:{ao:'#ee5a4a',quan:'#4a3a6a',vien:KEM},seed:4,bung:t>b?0:null,mood:smooth((t-b-.5)/.4),tai:smooth((t-b-.5)/.5),nod:-.2*(t<b?1:0),shut:t<b?1:undefined,lhT:1,lh:[40,-150],rh:[104,-150],smile:t>b?-.3:.8,look:[0,.8],cam:t<b+.2?()=>{at(-6,40,-1.0,1.5);box(-46,-130,92,130,'#fffaf0cc',18);box(-46,-60,92,60,'#ffffff',14);line(-46,-100,46,-100,'#8fe3c4',10);done()}:undefined});else dan('ba',X,984,1.72,{pose:'chay',nay:1,c:{ao:'#ee5a4a',quan:'#4a3a6a',vien:KEM},om:1,tai:.9,mood:1,smile:-.5,open:.6,lean:.18,sp:2.4,seed:4});if(chay)for(let i=0;i<5;i++){const u=frac(t*2+i/5);g.save();fade((1-u)*.6);dot(X-120-120*u,960-20*u,16+26*u,'#ffffff');g.restore()}
    // cây trong chậu, tiền cảnh
    done();laTruoc(40,1230,.9,.4,'#35b09a',{seed:4});g.restore();vignette(.25,'#1f3560')}},
});
// ---------- xương nằm nghiêng, co gối (cách chôn thời Đồ đá mới) ----------
function xuong(x,y,s,o={}){const {dir=1,seed=0}=o,c='#f3e2c4',d='#cdb48e';at(x,y,0,s*dir,s);g.save();g.lineCap=g.lineJoin='round';curve(-78,-4,0,-58,86,6,c,15);for(let i=0;i<6;i++){const u=.12+i*.12,px=lerp(-78,86,u),py=-4-54*sin(u*PI)*.86;curve(px,py,px-4,py+30,px+16,py+48-i*2,c,8)}line(86,6,30,66,c,15);line(30,66,104,84,c,13);line(90,12,52,80,d,14);line(52,80,118,96,d,12);line(-52,-20,-20,34,c,11);line(-20,34,-74,44,c,10);dot(-124,-4,44,c);path('M-160 10Q-166 44-128 44Q-104 42-100 24Z',c);dot(-136,-2,11,'#5a3a4a');dot(-112,-4,9,'#5a3a4a');for(let i=0;i<4;i++)line(-150+i*11,26,-150+i*11,38,'#5a3a4a',4);g.restore();done()}
// ---------- bản đồ: đường bờ vẽ tay theo kinh vĩ độ, giản lược ----------
const chieu=(lo,la)=>[960+(lo-15.5)*32.5,540-(la-48)*46];
const DAT_LIEN=[[[-9,37],[-8.8,38.7],[-8.9,41.5],[-9.2,43],[-8,43.7],[-4,43.4],[-1.8,43.4],[-1.2,44.6],[-1.2,46],[-2.5,47.3],[-4.7,48.2],[-3,48.8],[-1.6,48.6],[-1.8,49.7],[-.2,49.4],[1.5,50.2],[2.5,51.1],[4,51.9],[4.8,53],[7,53.6],[8.5,53.7],[8.8,54.3],[8.2,55.5],[8.2,57],[10.5,57.7],[10.3,56.5],[9.8,55],[10.9,54.3],[12.5,54.4],[14.2,53.9],[16.5,54.5],[18.6,54.7],[19.9,54.6],[21,55.5],[21,57],[22.5,57.6],[24,57.1],[24.3,58.5],[23.5,59.2],[27,59.5],[30,60],[30,64],[50,64],[50,47],[39,47.2],[35,46.3],[35.4,45.2],[33.5,44.5],[32.7,45.6],[31,46.6],[30,45.8],[28.7,44.3],[27.9,43],[28,42],[29,41.25],[26.5,40.6],[24,40.8],[23,40.3],[22.8,39.3],[24,38],[23,36.6],[21.7,36.8],[21.2,38.2],[19.4,40.5],[19.4,41.9],[16.5,43.4],[14.9,45],[13.6,45.6],[12.4,45.2],[12.5,44],[14,42.5],[16,41.8],[18.4,40.2],[17,40.4],[16.6,39],[15.7,38],[15.7,40],[14,40.9],[12.3,41.8],[10.5,43],[9,44.3],[7.5,43.8],[5,43.4],[3.2,43.2],[3.2,41.9],[.8,40.9],[-.3,39.4],[-.5,38.2],[-2,36.8],[-5.5,36.1],[-7,37.1]],
[[26.4,40.1],[29,40.95],[32,41.9],[35,42],[38,41],[42,41.5],[50,42],[50,33],[36,33],[36,36.8],[33,36.1],[30.5,36.6],[28,36.7],[26.5,38.5]],
[[-5.5,50.1],[-3,50.6],[1,50.9],[1.6,52.7],[0,53.2],[-1.6,55],[-2,57.5],[-3.2,58.6],[-5,58.5],[-5.8,56.5],[-4.8,54.8],[-3,54],[-4.5,53.2],[-4.2,52.3],[-5.2,51.8],[-3,51.4]],[[-6.2,52.2],[-6,54.5],[-8,55.3],[-10,54.2],[-9.8,51.8]],
[[5.5,59],[5,64],[17.5,64],[17,60.7],[18.8,59.8],[16.7,58],[16,56.3],[14.2,55.4],[12.8,55.6],[11.2,59],[10.5,59.3],[8,58.1]],[[12.5,38],[15.5,38.2],[15,36.8]],[[8.3,39],[9.7,39.2],[9.5,41.1],[8.3,40.8]],[[8.7,41.6],[9.5,42],[9.4,43]],[[23.6,35.5],[26.2,35.3],[24.6,35]],[[11,55.2],[12.4,55.9],[12,54.9]],[[32.4,35],[34.4,35.6],[33.5,34.7]],[[21,63.9],[22,60.6],[25,60.2],[30,60.6],[30,64]]];
const banDoPath=()=>{for(const P2 of DAT_LIEN){const Q=P2.map(([a,b])=>chieu(a,b)),n=Q.length;Q.forEach(([x,y],i)=>{const [u,v]=Q[(i+1)%n];if(i===0){const [p,q]=Q[n-1];g.moveTo((p+x)/2,(q+y)/2)}g.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)});g.closePath()}};
const trongDa=(lo,la)=>DAT_LIEN.some(P2=>{let k=false;for(let i=0,j=P2.length-1;i<P2.length;j=i++){const [a,b]=P2[i],[c,d]=P2[j];if((b>la)!==(d>la)&&lo<(c-a)*(la-b)/(d-b)+a)k=!k}return k});
const DIEM=[];for(let i=0;DIEM.length<210&&i<4000;i++){const lo=-9+45*rand(i*1.37+2),la=37+20*rand(i*2.11+5);if(!trongDa(lo,la)||(lo>19.5&&lo<26&&la<41)||(la>50&&lo>27))continue;const [x,y]=chieu(lo,la);if(DIEM.every(q=>hypot(q[0]-x,q[1]-y)>38))DIEM.push([x,y,lo,la])}
const NOI=[[29.5,40.2],[33,38.6],[26,43],[21.5,44.6],[19.5,47],[24.5,46.4],[14.5,49],[19,52.4],[10.5,50.5],[11.5,53.4],[5.5,49.6],[1.5,47],[-1.8,52],[-3.8,56.2],[-8,53.2],[12.8,43],[6.5,45.2],[1,43.6],[-4,41],[-7.2,39],[14.5,57.2],[36.5,38]];
const SONGSUA=[[[[29,40.3],[27.5,42],[26,44],[22.5,44.6],[20.4,45],[19,47],[17,48.2],[13,48.6],[8.5,48.2]],0,30],[[[19,47],[19,50],[18.8,52],[18.7,54.3]],.32,20],[[[13,48.6],[11.5,51],[10,53.6],[9.5,56.5]],.4,20],[[[8.5,48.2],[8.3,50],[6.8,51.3],[4.5,51.8]],.42,22],[[[8.5,48.2],[4.5,48.5],[1.5,49],[-1.5,51.4],[-2,54],[-4,57]],.5,20],[[[20.4,45],[15,45.6],[11.5,45],[8,44.8],[5,44],[1.5,43.4],[-3,41.8],[-7.5,39.5]],.3,24],[[[4.5,48.5],[1,46.5],[0,44.2]],.55,16],[[[29,40.3],[33,39],[37,38.4],[42,38]],0,24],[[[11.5,45],[12.5,43],[15.5,41]],.42,16]];
function veDuong(P2,u,c,w){const Q=P2.map(([a,b])=>chieu(a,b)),n=Q.length-1,m=u*n;g.beginPath();g.moveTo(...Q[0]);for(let i=0;i<n&&i<m;i++){const f=min(1,m-i),x=lerp(Q[i][0],Q[i+1][0],f),y=lerp(Q[i][1],Q[i+1][1],f);g.quadraticCurveTo(lerp(Q[i][0],x,.5)+14*sin(i*3+1),lerp(Q[i][1],y,.5)+14*cos(i*2),x,y)}pen(c,w)}
function nenBien(t){bg('#123a52','#1f6f7a','#2f9a92');for(let i=0;i<26;i++){g.save();fade(.28);const y=-240+i*62;g.beginPath();for(let x=-500;x<=2420;x+=70){const v=y+10*sin(x/90+t*1.4+i);x===-500?g.moveTo(x,v):g.lineTo(x,v)}pen('#8fe3d4',5);g.restore()}}
function banDo(k){g.save();g.translate(10,18);g.beginPath();banDoPath();fill('#0c2636');g.restore();g.drawImage(layer('bandoDat',2520,1680,()=>{g.translate(300,300);g.beginPath();banDoPath();fill('#d98a5a');g.save();g.beginPath();banDoPath();g.clip();for(let i=0;i<260;i++){const x=-300+2520*rand(i),y=-300+1680*rand(i+300);poly(Array.from({length:6},(_,q)=>{const a=q/6*TAU+rand(i+q),r=52+44*rand(i*3+q);return[x+cos(a)*r,y+sin(a)*r]}),[DAT2,'#d9814f','#e9a06a','#cf7447','#f0b27c'][i%5]);poly(Array.from({length:6},(_,q)=>{const a=q/6*TAU+rand(i+q),r=52+44*rand(i*3+q);return[x+cos(a)*r,y+sin(a)*r]}),'#a8573c',4)}for(let i=0;i<30;i++)xoan(-200+2300*rand(i+7),-200+1500*rand(i+60),34,alpha(KEM,.45),7,2,i);g.restore();g.beginPath();banDoPath();pen(KEM,9);}),-300,-300);}

// ==== src/40-namxau.js
// ===== CHƯƠNG 4 (cuối) và 5: cái kết cũ vỡ, rồi những năm xấu. Từ nam-kho tới sang-ra: nghiêm, tối, không hài
KZ.enter({'ket-cu-vo':{type:'fade',len:.5},'nua-trieu':{type:'wipe',dir:'down',len:.6},'ai-day':{type:'cut'},'nam-kho':{type:'fade',len:.45},'chi-con-sua':{type:'cut'},'cung-coc':{type:'cut'},'mat-nuoc':{type:'cut'},'dich-benh':{type:'cut'},'khong-gi-ca':{type:'cut'},'so-khop':{type:'cut'},'lat-lan-hai':{type:'cut'},'sang-ra':{type:'fade',len:.4},'chua-chac':{type:'push',dir:'up',len:.6},'chien-binh':{type:'wipe',dir:'left',len:.5}});
GIO.kho={sky:['#4a3438','#8a5a48','#c08a5e','#d9a878'],xa:'#8a5f50',xa2:'#6e4840',giua:'#6a4038',dat:'#5a342e',duong:'#a5765a',tuong:'#9a7a6e',bui:'#5a4a3c',cay:'#5f4a40',cay2:'#6e4a3c',trang:'#e9c79a',co:'#8a6a48',den:0,mai:'#a08058',nha:'#8f5a48',sao:0,toi:'#1e1216'};
GIO.xau={sky:['#140f1c','#2a1c28','#523034','#7a4a3e'],xa:'#33242e',xa2:'#281c26',giua:'#33202a',dat:'#241820',duong:'#4e363a',tuong:'#5f4e58',bui:'#3a2e30',cay:'#33262c',cay2:'#40282c',trang:'#d9bfa0',co:'#4a3a34',den:0,mai:'#5f4a3e',nha:'#4e3036',sao:.5,toi:'#0c080e'};
// màu người của năm xấu: bạc đi, gầy đi
const phai=id=>{const c=NG[id],f=x=>mix(x,'#6a5a5c',.5);return{da:mix(c.da,'#a08a80',.45),ao:f(c.ao),vien:mix(c.vien,'#a09084',.5),quan:f(c.quan),toc:mix(c.toc,'#5a4e50',.3),khan:c.khan?f(c.khan):undefined}};
function tro(n,o={}){const {c='#b8a090',t=T,a=.5,x0=-200,w=2400,y0=-100,h=1300}=o;for(let i=0;i<n;i++){const u=frac(rand(i)+t*(.03+.03*rand(i+5))),v=frac(rand(i+9)+t*(.045+.04*rand(i+3)));g.save();fade(a*sin(v*PI));at(x0+w*u+30*sin(t+i),y0+h*v,t*(rand(i)-.5)*2+i);oval(0,0,5+6*rand(i+7),3+2*rand(i),c);done();g.restore()}}
// bụi cây trơ cành
function buiTro(x,y,s,o={}){const {c='#4a3438',rung=0,seed=1}=o;at(x,y,rung*.02*sin(T*9+seed),s);softShadow(0,4,260,24,.3);g.save();g.lineCap='round';const nh=(x0,y0,a,L,w,d)=>{const u=x0+cos(a)*L,v=y0+sin(a)*L;line(x0,y0,u,v,d%2?c:lite(c,.1),w);if(d<4)for(const q of[-1,1])nh(u,v,a+q*(.28+.22*rand(seed+d*7+L+q)),L*.72,w*.66,d+1)};for(let i=0;i<5;i++)nh((i-2)*36,0,-PI/2+(i-2)*.32,130,20,0);g.restore();for(let i=0;i<3;i++)oval(-120+i*110,-200-60*rand(i+seed),13,7,'#8a6a48',i);done()}
// nhìn từ trên xuống: vai và tóc
function dauTren(id,x,y,rot,s,o={}){const c={...NG[id],...(o.c||{})};at(x,y,rot,s);g.save();g.translate(14,18);oval(0,0,78,46,'#0c080e55');g.restore();oval(0,0,78,44,c.ao);oval(0,0,78,44,alpha(dark(c.ao,.5),.18));if(o.tay)for(const d of[-1,1]){line(d*58,-6,d*34,-74-o.tay*40,c.ao,24);dot(d*34,-80-o.tay*40,15,c.da)}oval(0,4,36,20,c.vien);dot(0,-6,38,c.khan||c.toc);if(c.khan)ring(0,-6,30,KEM,6);else for(let i=0;i<3;i++)curve(-22+i*20,-26,-10+i*10,-6,-20+i*20,16,alpha(dark(c.toc,.4),.5),4);oval(0,-44,12,9,c.da);done()}
// một ngôi làng thử nghiệm: mực sữa mấy phần, mấy bụng sáng
function langThu(cx,muc,sang,o={}){const {n=5,i0=0,p=GIO.sang,y=820,moc=0}=o;nhaDat(cx-300,y,.86,{key:p.nha,tuong:p.nha,mai:p.mai,den:0,v:i0%3});nhaDat(cx+330,y-6,.78,{key:p.nha,tuong:p.nha,mai:p.mai,den:0,v:(i0+1)%3});box(cx-(o.w||960),y-4,(o.w||960)*2,500,p.dat);const ids=['ba','rau','bim','hoi','xoan','be'];
  for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*150,on=sang.includes(i)?1:0,noi=muc>0?8*sin(T*3+i):0;dan(ids[dem(i+i0*2,6)],x,y+110+noi,1.05,{seed:i+i0*5,bung:on*moc,smile:on?.9:.4,look:[.3*sin(T+i),.1],bong:0})}
  if(muc>0){const yy=y+130-muc*190;g.beginPath();g.moveTo(cx-960,1300);for(let x=cx-960;x<=cx+960;x+=40)g.lineTo(x,yy+10*sin(x/120+T*2));g.lineTo(cx+960,1300);g.closePath();fill(alpha('#fffaf0',.86));g.beginPath();for(let x=cx-960;x<=cx+960;x+=40)x===cx-960?g.moveTo(x,yy+10*sin(x/120+T*2)):g.lineTo(x,yy+10*sin(x/120+T*2));pen('#ffffff',9);for(let i=0;i<3;i++)coc(cx-300+i*290+20*sin(T+i),yy+30+9*sin(T*2.4+i),.7,{rot:.2*sin(T*2+i),sua:.9})}}
const _lem=[[1,3],[2,4]];
KZ.film({
'ket-cu-vo'(s){const a=s.at('If milk made')-.3,b=s.at('The team checked')-.35,c=s.at('Knowing where')-.35,v=s.t-s.at('did not help')-.15,t=s.t;
  if(t<a+.1||t>=c){// chiếc bình có cái kết đẹp, đã dán lại, run rẩy dưới đèn
    const L=lopBinh('vui',VUI),cuoi=t>=c,run=cuoi?(v<0?3+5*smooth((t-c)/1):0):2.5;camera(cuoi?960:lerp(990,960,smooth(t)),cuoi?lerp(500,560,smooth((t-c)/1)):lerp(520,560,smooth(t/1.4)),cuoi?lerp(1.5,1.12,smooth((v)/.6)):lerp(1.55,1.18,smooth(t/2)));banPhucChe();const lac=.16*sin(t*2.2);at(960,-240,lac);path('M-60 100L-460 1300H460L60 100Z',alpha('#fff3c4',.17));path('M-120 120Q0-50 120 120Z','#ee7a4a');oval(0,120,120,22,'#fff7d0');done();softShadow(960,778,330,34,.5);
    const X=960+run*sin(t*61),Y=520+run*.5*sin(t*47),sc=.66,nut=NAU;if(v<0||!cuoi){binhManh(X,Y,sc,L,()=>({}),{vien:nut,day:cuoi?5+5*smooth((t-c)/1):5});at(X,Y,0,sc);eyes(0,-40+190,34,{gap:3.4,mood:1,look:[.8*sin(t*3),cuoi?-.3:.2],bc:NAU});for(let i=0;i<3;i++){const u=frac(t*.8+i/3);g.save();fade(1-u);path(`M${-250+i*250} ${-200+u*160}q14 22 0 34q-14-12 0-34z`,'#a8f0ff');g.restore()}done()}
    else{const q=outCubic(v/.5),roi=1100*v*v;const nua=(d)=>binhManh(960,520,sc,L,i=>{const cot=i%4,tr=cot<2;return tr===(d<0)?{}:null},{vien:nut,day:5});for(const d of[-1,1]){const r=d*min(1.25,v*1.9),dx=d*(60+150*q),yy=min(0+roi*.35,96);g.save();g.translate(960+dx,770+0);g.rotate(r);g.translate(-960-0,-770);g.translate(0,yy*.12);nua(d);g.restore()}burst(960,470,v,{n:26,r:440,c:[KEM,DAT2,'#ffffff'],size:16,dur:.7,grav:160});for(let i=0;i<9;i++){const k=clamp(v/.9);manh(960+(rand(i)-.5)*620*k,lerp(440+rand(i)*200,800+40*rand(i+4),k*k),.6,i,{rot:i+k*5})}}
    done();vignette(.45,'#0a1c24')}
  else if(t<b){// nếu đúng thì làng ngập sữa phải thắng nhanh hơn
    const k=smooth((t-a)/.45),mm=s.on('more milk',1.2,.2),fa=s.on('faster winning',.7,.2);bg(...GIO.sang.sky);const nl=d=>{g.save();g.beginPath();poly2(d<0?[[-10,-10],[1010,-10],[910,1090],[-10,1090]]:[[1010,-10],[1930,-10],[1930,1090],[910,1090]]);g.clip();g.translate(d*(1-k)*1000,0);const p=d<0?GIO.sang:{...GIO.sang,sky:['#ffd9a0','#ffe9c4','#fff2d2'],dat:'#c98a5a',nha:'#e0a060'};bg(...p.sky);doiKhau(560,p.xa,{n:3});doiKhau(690,d<0?p.xa2:'#d9a066',{amp:40,n:3});langThu(d<0?470:1440,d<0?.35+.5*mm:0,d<0?(fa>.1?[0,1,2,3,4]:[2]):[2],{i0:d<0?0:3,p,moc:1,w:2100});
        if(d<0){for(let i=0;i<3;i++){const x=150+i*330;at(x,120+20*sin(t*2+i),.9+.1*sin(t*3+i));chum(0,0,1.25);done();path(`M${x+130} 170Q${x+190} 190 ${x+184} ${860-160*mm}H${x+228}Q${x+240} 170 ${x+150} 130Z`,'#fffaf0')}}else{const u=frac(t*.7);coc(1440,300,1.25,{rot:-1.9,sua:0});dot(1340,320+520*u*u,13,'#fffaf0')}g.restore()};nl(-1);nl(1);line(1010,-10,910,1090,KEM,18);
    if(fa>0)for(let i=0;i<5;i++){const x=470+(i-2)*150,q=outBack(clamp(fa*1.6-i*.15));if(q>0)arrow(x,560-30*sin(t*6+i),x,440-30*sin(t*6+i),VANG,20,q)}vignette(.25,'#5a2438')}
  else{// nhưng soi từng làng một thì không phải vậy
    const V=[[.85,[2]],[0,[1,3]],[.45,[]],[.95,[0]],[0,[2,4]]],n=V.length,u=clamp((t-b)/(c-b+.1))*(n-.02),j=min(n-1,floor(u)),f=u-j,x=j-1+smooth(clamp(f/.4))+0,cam=max(0,j===0?0:x)*1920;const p=GIO.sang;bg(...p.sky);trangKhac(1500,180,80,p.trang);for(const [q,yy,cc]of[[.1,560,p.xa],[.2,690,p.xa2]])doiKhau(yy,cc,{dx:cam*q,n:3,amp:50});g.save();g.translate(-cam,0);V.forEach(([m,sg],i)=>{if(abs(i*1920-cam)<1950)langThu(960+i*1920,m,sg,{i0:i*2+1,moc:1,n:6})});for(let i=1;i<V.length;i++){const x=i*1920;if(abs(x-cam-960)<1100){for(let q=0;q<9;q++)dot(x+14*sin(q*2),560+q*66,54+8*rand(q+i),q%2?'#8a5230':'#a86a3c');cayLa(x,600,1.1,'#ee7a4a',{seed:i})}}g.restore();
      // kính lúp lướt theo
      const lx=960+260*sin(t*2.6),ly=760;ring(lx,ly,250,'#143038',34);ring(lx,ly,250,VANG,18);g.save();fade(.12);dot(lx,ly,240,'#ffffff');g.restore();line(lx+180,ly+180,lx+400,ly+400,'#8a5230',54);oval(lx-110,ly-130,70,24,'#ffffff77',-.6);vignette(.28,'#5a2438')}},
'nua-trieu'(s){const a=s.at('people with the change')-.5,c=s.at('or have more')-.25,t=s.t,k=smooth((t-a)/.6),cl=['#ee5a4a','#35789a','#ffc95c','#35b09a','#7a4a86','#d9763f','#4a5a8a','#a63f45'];
  if(k<1){// từ trên cao: biển ô
    const h=smooth((t-s.at('Among about')+.3)/2.2),z=lerp(2.3,.78,h);bg('#5f7a8c');camera(960+40*sin(t*.5),540,z,.05+.03*t);for(let i=0;i<16;i++)line(-900,-700+i*160,2900,-700+i*160,'#546e80',8);const D=205;for(let r=-5;r<11;r++)for(let q=-6;q<16;q++){const d=dem(r,2)?1:-1,x=q*D+dem(t*70*d+r*90,D)*1-60,y=r*150-160,i=dem(q*7+r*13-floor((t*70*d+r*90)/D)*7*1,97);oval(x+26,y+34,84,80,'#1c2c3a44');const c=cl[dem(i,8)];g.save();g.translate(x,y);g.rotate(i+.08*sin(t*3+i));for(let e=0;e<8;e++){g.beginPath();g.moveTo(0,0);const A=e/8*TAU,B=(e+1)/8*TAU;g.lineTo(cos(A)*92,sin(A)*92);g.quadraticCurveTo(cos((A+B)/2)*80,sin((A+B)/2)*80,cos(B)*92,sin(B)*92);g.closePath();fill(e%2?c:lite(c,.14))}dot(0,0,8,KEM);g.restore()}
    for(let i=0;i<60;i++){const u=frac(t*1.6+rand(i)),x=-700+3300*rand(i+4),y=-500+2100*rand(i+8);g.save();fade(.5*(1-u));ring(x,y,6+26*u,'#e9f6ff',4);g.restore()}done();vignette(.35,'#1c2c3a')}
  if(k>0){// hai người, hai con đường, cùng một nhịp
    g.save();fade(k);const v=clamp((t-a)/(s.d-a)),tuoi=smooth(clamp((t-a-.5)/2.6)),con=t-c;for(const [i,y0,on]of[[0,0,1],[1,540,0]]){g.save();g.beginPath();g.rect(0,y0,1920,540);g.clip();g.translate(0,y0);const dx=t*210,nn=on?['#c6d9e2','#e6eef0']:['#a9bccb','#d3dfe6'];box(0,0,1920,540,vgrad(0,540,...nn));for(let q=-1;q<7;q++){const w=370,kk=floor(dx*.5/w)+q,x=q*w-dem(dx*.5,w),hh=290+70*rand(kk+i*9);box(x,440-hh,340,hh,[ '#b8655a','#c98a6a','#a5707a','#8f7a9a'][dem(kk,4)],4);poly([[x-14,440-hh],[x+170,440-hh-80],[x+354,440-hh]],'#5a4a66');for(let r=0;r<2;r++)for(let e=0;e<3;e++)box(x+34+e*102,440-hh+44+r*110,62,76,dem(kk+r+e,3)?'#fff0c0':'#4a5a7a',5);box(x+136,370,60,70,'#33425f',8)}
        box(0,436,1920,120,'#7f95a5');box(0,436,1920,10,'#e9f0f2');for(let q=0;q<10;q++){const w=230;box(q*w-dem(dx,w),478,120,8,'#a9bccb')}
        const tc=mix(i?'#5a3a30':'#a63a2c','#e9e2dc',tuoi),x=1010+60*sin(t*.4),cc={ao:i?'#4a5a8a':'#35b09a',quan:'#2f3a5f',vien:KEM,toc:tc};
        if(con>-.2)for(let q=0;q<2;q++){const u=outBack(clamp((con+.2-q*.25)/.4));if(u>0)dan('be',x-190-q*130,480,.66*u,{pose:'di',nay:1,sp:1.35,seed:q*2+i,smile:1,look:[.6,-.3],c:{ao:['#ffc95c','#ee8f8a','#c79bff','#ff9f5a'][q+i*2],quan:'#33598a',vien:KEM,toc:i?'#5a3a30':'#a63a2c'}})}
        dan(i?'bim':'choi'in NG?'la':'la',x,480,.97,{pose:'di',nay:1,sp:1,seed:i*3,c:cc,bung:on?1:0,smile:.7,look:[.5,0],lean:.02+.05*tuoi,rh:[62,-158],cam(){line(0,30,0,-226,'#33425f',8);g.translate(-34,-52);path('M-150-150Q-130-250 0-256Q130-250 150-150Q112-176 75-150Q37-176 0-150Q-37-176-75-150Q-112-176-150-150Z',i?'#ee5a4a':'#ffc95c');path('M0-256Q130-250 150-150Q112-176 75-150Q60-226 0-256Z',dark(i?'#ee5a4a':'#ffc95c',.16))}});
        for(let q=0;q<46;q++){const u=frac(t*1.9+rand(q+i*50));line(1960*rand(q*3+i),-40+560*u,1960*rand(q*3+i)-10,-6+560*u,'#ffffff88',4)}g.restore()}
    box(0,532,1920,16,KEM);g.restore();vignette(.28,'#1c2c3a')}},
'ai-day'(s){const a=s.at('harder than')-.2,b=s.at('So who')-.3,t=s.t,v=smooth((t+.2)/.8),h=smooth((t-b)/.55),dd=t<b?t:b+.35*(1-exp(-(t-b)*3)),dx=1100*dd*(.75+.25*dd/b)*1.15,rg=(1-h)*(t<b?1:0);
  const E=[GIO.toi,GIO.sang,{...GIO.toi,sky:['#33598a','#a9d7e6','#ffe6b8'],xa:'#6f9fc0',xa2:'#4a7aa0',giua:'#7a5a86'},GIO.dem],u=clamp(dd/b)*2.99,i=min(2,floor(u)),f=smooth(u-i),p={};for(const k of Object.keys(GIO.toi)){const A=E[i][k],B=E[i+1][k];p[k]=Array.isArray(A)?[0,1,2].map(q=>mix(A[q],B[q],f)):typeof A==='string'?mix(A,B,f):A}
  const px=lerp(1040,1180,h);camera(lerp(lerp(1180,960,v),1000,h)+rg*6*sin(t*53),lerp(560,600,h)+rg*4*sin(t*61),lerp(1.25,1.02,v)+.06*bump(t,a,a+.4,b-.4,b)+.12*h);
  bg(...p.sky);if(p.sao||1)trangKhac(1500-dx*.02,210,84,p.trang);doiKhau(560,p.xa,{amp:60,wl:360,dx:dx*.1,n:3});doiKhau(660,p.xa2,{amp:44,wl:250,ph:2,dx:dx*.22,n:3});for(let q=-1;q<6;q++){const w=560,kk=floor(dx*.5/w)+q,x=q*w-dem(dx*.5,w),z=clamp(dd/b);z<.4?nhaDat(x+200,800,.75,{key:p.nha.slice(0,2),tuong:'#cf6f4e',mai:'#dca255',v:dem(kk,3)}):z<.72?cotGo(x+200,800,.9):nhaGach(x+200,800,.85,dem(kk,3))}
  datNen(p,800,dx,{duong:1});if(rg>0)for(let q=0;q<22;q++){const y=120+820*rand(q),x=dem(-dx*2.2*(.7+.6*rand(q+4))+q*331,2600)-300;box(x,y,260+240*rand(q+8),6,'#ffffff55',3)}
  // chữ cái đã đổi, trượt đi như xe trượt; kẻ khác người ngồi trên
  const nay=rg*6*abs(sin(t*23));for(let q=0;q<8;q++){const e=frac(t*2.4+q/8);if(rg>0){g.save();fade((1-e)*.8);dot(px-90-260*e,962-90*e*rand(q),18+30*e,p.duong);g.restore()}}at(px,968-nay,-.03*rg);softShadow(0,8,170,20,.45);oChu(0,-150,152,'T',{sang:.35});dan('la',4,-292,1.28,{bung:1,bong:0,lean:-.16*rg+.05*rg*sin(t*7),look:h>.4?[-.9,0]:[.8,-.2],mood:h>.3?.9:.7,smile:h>.3?-.1:.2,open:rg*.5,lh:rg?[-104,-128+18*sin(t*8)]:[-74,-32],rh:rg?[108,-116-18*sin(t*8)]:[80,-32]});done();
  // bàn tay bóng khổng lồ
  const hx=px-150-(t<b?0:900*inCubic(clamp((t-b+.1)/.7))),an=1-smooth((t-b)/.6);if(an>0){g.save();fade(.93*an);at(hx,820,.02*sin(t*9));const C='#150c22';path('M-1500-190Q-700-230-420-170Q-260-250-110-262Q-30-262-40-210Q-60-170-150-140Q10-168 34-120Q46-76-20-60Q50-50 48 0Q44 44-16 44Q30 60 20 104Q4 140-60 130Q-20 150-40 186Q-70 214-190 196Q-420 190-560 150Q-900 190-1500 210Z',C);for(const [x,y]of[[-120,-60],[-126,44],[-150,130]])curve(x,y,x+60,y-8,x+110,y+6,'#33204a',10);done();g.restore()}
  // quay lại nhìn: chỉ có bóng tối
  if(h>0){box(-900,-300,900+px-260,1700,hgrad(-300,px-260,'#07050c','#07050c',alpha('#07050c',0)));g.save();fade(h);box(-900,-300,3800,1700,rgrad(px,700,200,1150,'#07050c00','#07050ccc','#07050cf5'));g.restore();glow(px,590,330,VANG,.35*h);tro(16,{a:.5*h,w:1300})}
  done();vignette(.4,'#07050c')},
'nam-kho'(s){const a=s.at('This time')-.1,b=s.at('The rain never')-.35,c=s.at('and the grain')-.35,t=s.t,k=smooth((t-a)/1.3),pa=GIO.sang,pb=GIO.kho,p={};for(const q of Object.keys(pa)){const A=pa[q],B=pb[q];p[q]=Array.isArray(A)?A.map((x,i)=>mix(x,B[i],k)):typeof A==='string'?mix(A,B,k):A}
  if(t<b){camera(lerp(900,980,s.p),lerp(530,560,smooth(t/2)),lerp(1.2,1.04,smooth(t/2.4)));lang({...p,nha:k<.5?pa.nha:pb.nha,mai:k<.5?pa.mai:pb.mai},{dx:1200+t*14,y:790,trang:[1480,210,100],cay:k<.6});if(k>=.6)for(const [x,s2,i]of[[330,.8,1],[880,.6,2],[1660,.85,3]])buiTro(x,802,s2,{seed:i});
    // nứt đất lan ra
    if(k>0)for(let i=0;i<14;i++){const x=80+i*138,y=900+130*rand(i),L=70+90*rand(i+3);g.save();fade(k);g.beginPath();g.moveTo(x,y);for(let q=1;q<5;q++)g.lineTo(x+L*q/4*k,y+26*(rand(i*5+q)-.5)*2);pen('#3a2020',9);line(x+L*.5*k,y,x+L*.5*k+22,y+46*k,'#3a2020',6);g.restore()}
    if(k>0)for(let i=0;i<5;i++){const u=frac(t*.35+i/5);g.save();fade(.3*k*sin(u*PI));oval(-400+2700*u,600+90*i,520,60,'#d9a878');g.restore()}tro(40*k|0,{c:'#d9b890',a:.6*k});done()}
  else{// sát mặt đất: bồ thóc úp ngược, hạt cuối
    const u=t-b,q=clamp((t-c-.1)/1.5),z=lerp(1,1.42,smooth((t-c)/1.8));camera(lerp(960,1090,smooth((t-c)/1.8)),lerp(500,730,smooth((t-c)/1.8)),z);bg('#5a3c3c','#a8704e','#d9a06a');glow(1420,250,620,'#ffd9a0',.5);dot(1420,250,120,'#f3c890');dot(1420,250,96,'#ffe2b4');
    // mây tan đi không một giọt
    const m=1-smooth((u-.2)/2);if(m>0){g.save();fade(m*.8);for(let i=0;i<3;i++)cloud(500+i*330-u*90,230+40*(i%2),1.3-.2*i,'#8a7278');g.restore()}
    doiKhau(600,'#8a5a48',{amp:30,n:3});for(const [x,s2,i]of[[240,.7,1],[1700,.8,2]]){buiTro(x,650,s2,{seed:i,c:'#5a3a34'})}nhaDat(620,650,.62,{key:'kh',tuong:'#8f5a48',mai:'#a08058',den:0});nhaDat(1130,646,.5,{key:'kh',tuong:'#8f5a48',mai:'#a08058',den:0,v:1});
    // đất nứt thành mảng, phối cảnh gần
    box(-300,640,2600,800,'#3a2020');{const Yr=r=>648+r*r*13+r*26,V=(r,h)=>{const w=96+r*46,n=r*57+h;return[960+(h/2+(rand(n)-.5)*.42)*w,Yr(r)+(dem(h+r,2)?1:-1)*(6+r*4.4)+(rand(n+13)-.5)*(8+r*5)]};for(let r=0;r<8;r++)for(let i=-10;i<11;i++){const h=i*2+(r%2),P=[V(r,h-1),V(r,h),V(r,h+1),V(r+1,h+1),V(r+1,h),V(r+1,h-1)],mx=P.reduce((a,q)=>a+q[0],0)/6,my=P.reduce((a,q)=>a+q[1],0)/6,co=1-.055-.012*(i&1),Q=P.map(([x,y])=>[mx+(x-mx)*co,my+(y-my)*(co-.05)]);poly(Q.map(([x,y])=>[x,y+5+r]),'#6e4232');poly(Q,mix('#b07850','#8a5642',rand(r*9+i+40)))}}
    at(760,960,-.04);softShadow(40,10,330,40,.5);path('M-230 0L-170-300H170L230 0Q0 60-230 0Z','#8a6a42');for(let r=0;r<6;r++)for(let i=0;i<9;i++)box(-196+r*4+i*44+(r%2)*20-6,-286+r*48,34,38,(i+r)%2?'#a5844f':'#77592f',7);path('M-230 0Q0 60 230 0L226-24Q0 32-226-24Z','#b8955a');oval(0,-300,170,26,'#5f4526');done();
    const gx=lerp(960,1330,outCubic(q)),gy=985+16*sin(q*PI)+(q>=.97?26*smooth((q-.97)/.03):0);for(let i=0;i<3;i++)oval(930+i*60,1010+12*(i%2),14,6,'#c9a05a',i);at(gx,gy,q*11,2.1);path('M-17 0Q0-15 19 0Q0 15-17 0Z','#ffd97a');line(-10,0,12,0,'#c98a3a',3);done();softShadow(gx,gy+30,40,9,.4);
    tro(36,{c:'#e0c09a',a:.6});done()}
  vignette(.45,'#1a0e10')},
'chi-con-sua'(s){const a=s.at('and her milk')-.35,b=s.at('Nobody can')-.4,t=s.t,p=GIO.kho;
  if(t<a){const u=smooth(t/2.6);camera(lerp(860,1010,u),lerp(600,560,u),lerp(1.3,1.08,u));lang(p,{dx:1700,y:760,nha:1,cay:0,trang:[420,260,110]});buiTro(1660,790,.95,{seed:4});buiTro(150,780,.7,{seed:6});
    // cái giá phô mai trống trơn
    at(300,930);for(const d of[-1,1])line(d*150,0,d*150,-360,'#5f4438',24);for(let i=0;i<3;i++){box(-180,-340+i*120,360,20,'#7a5a48',5);const q=smooth((t-.2-i*.25)/.5);g.save();fade(.35*(1-q));oval(0,-352+i*120,80,24,'#e9d9b0');g.restore();for(let e=0;e<2;e++)oval(-50+e*100,-342+i*120,34,5,'#4a322c')}done();
    bo(1090,960,1.72,{gay:1,c:'#7d5444',dir:-1,look:[0,.5],mood:.9,smile:-.2,cui:.12+.03*sin(t*1.3),seed:2});dan('ba',1560,980,1.45,{dir:-1,c:phai('ba'),seed:3,mood:.9,smile:-.3,look:[.6,.3],nod:.12,rh:[96,-70],lean:.05});tro(40,{c:'#e0c09a',a:.6});done()}
  else if(t<b){const u=t-a;// cận: bàn tay, vài tia sữa, chiếc cốc mẻ
    camera(960,lerp(500,600,smooth(u/2.6)),lerp(1.05,1.22,smooth(u/2.6)));bg('#5a3c3c','#8a5a48','#a8704e');doiKhau(620,'#6e4840',{amp:20,n:2});box(-200,860,2400,400,'#5a342e');for(let i=0;i<14;i++)oval(80+i*140,930+70*rand(i),40+30*rand(i),8,'#472620',.1);
    path('M-200-200H2200V210Q1900 330 1500 300Q1180 400 960 380Q740 400 480 300Q100 330-200 210Z','#7d5444');for(let i=0;i<7;i++)curve(260+i*220,-40,230+i*220,120,280+i*220,250,'#5f3c30',16);path('M660 330Q700 520 820 500Q960 540 1100 500Q1220 520 1260 330Q960 420 660 330Z','#c99a88');for(const [x,i]of[[830,0],[1090,1]]){const q=.5+.5*sin(u*6+i*PI);path(`M${x-32} 470Q${x-30} ${580+20*q} ${x} ${600+22*q}Q${x+30} ${580+20*q} ${x+32} 470Z`,'#b8806f');const y=520+34*q;g.save();g.lineCap='round';line(x+(i?420:-420),y+300,x+(i?90:-90),y+40,'#6a4a48',96);line(x+(i?170:-170),y+90,x+(i?66:-66),y+22,'#a98476',70);for(let e=0;e<4;e++)line(x+(i?64:-64),y-24+e*26,x-(i?34:-34),y-20+e*25,e%2?'#a98476':'#b89284',25);g.restore();
      if(q<.5){line(x,610+20*q,960+(x-960)*.12,790,'#fffaf0',7)}}
    coc(960,1010,1.95,{sua:clamp(.34+u*.13),sang:.12});for(let i=0;i<4;i++){const q=frac(u*1.6+i/4);g.save();fade((1-q)*.35);dot(930+20*i+10*sin(q*5+i),760-120*q,14+22*q,'#fff3dc');g.restore()}tro(14,{a:.4});done()}
  else{const u=t-b;// từ trên cao: cả làng đứng thành vòng, bóng đổ dài
    camera(960,540,lerp(1.5,1.02,outCubic(u/1.6)),.05*u);bg('#6a4438');for(let i=0;i<90;i++){const a=rand(i)*TAU,r=1250*sqrt(rand(i+40)),x=960+cos(a)*r,y=540+sin(a)*r;poly(Array.from({length:6},(_,q)=>[x+cos(q/6*TAU+i)*62*(.7+.5*rand(i+q)),y+sin(q/6*TAU+i)*62*(.7+.5*rand(i+q))]),mix('#7d5342','#5a382f',rand(i+7)))}glow(960,540,430,'#ffe2b4',.35);
    const ids=['ba','rau','bim','hoi','xoan','be','rau','bim','hoi'];ids.forEach((id,i)=>{const A=i/9*TAU+.2,R=392+20*sin(u*2+i)-46*smooth(u/1.6);g.save();fade(.4);at(960+cos(A)*R,540+sin(A)*R,.9);oval(300,0,330,46,'#1a0e10');done();g.restore();dauTren(id,960+cos(A)*R,540+sin(A)*R,A-PI/2,1.35,{c:phai(id),tay:.5+.3*sin(u*1.7+i)})});
    // chiếc cốc giữa vòng
    softShadow(980,560,110,90,.5);dot(960,540,84,DAT);dot(960,540,70,dark(DAT,.35));dot(960,540,62,'#fffaf0');curve(1036,510,1110,540,1036,574,DAT,20);path('M900 486L916 504L932 482Z',dark(DAT,.35));const w=frac(u*1.1);ring(960,540,10+50*w,alpha('#e9dcc8',1-w),4);tro(24,{a:.45});done()}
  vignette(.5,'#1a0e10')},
'cung-coc'(s){const a=s.at('The same bad night')-.35,b=s.at('But these')-.3,t=s.t,p=GIO.xau;
  if(t<a){// cái cốc cũ đi từ tay sang tay, bóng người sau lưng ánh lửa tàn
    const u=clamp(t/(a-.05))*3.6;camera(lerp(620,1290,smooth(clamp(t/a))),590,1.42);bg('#1c1018','#3a1f22','#6a3a2c');glow(960,1000,1100,'#c8683f',.35);const ids=['ba','rau','bim','hoi','xoan'];ids.forEach((id,i)=>{const x=260+i*350,k=clamp(u-i+.6),co=u-i>-.45&&u-i<.55,ch=smooth(clamp((u-i-.05)/.2))*(1-smooth(clamp((u-i-.42)/.15)));dan(id,x,1010,1.75,{c:phai(id),seed:i,mood:.9,smile:-.3,look:[u>i?.7:-.7,.5],nod:.1-.14*ch,shut:ch>.6?1:undefined,rh:co?[lerp(92,98,ch),lerp(-96,-148,ch)]:u-i>.55&&u-i<1?[120,-90]:[74,-30],lh:u-i<-.45&&u-i>-1?[-120,-92]:[-70,-30],cam:co?()=>coc(0,36,.62,{rot:-1*ch,sua:ch>.5?0:.6}):undefined})});tro(20,{a:.4});done()}
  else{// lặp lại hình mở đầu, nhưng không ai chạy nổi
    const u=t-a,dx=u*95,k=smooth((t-b)/1.2);camera(lerp(960,880,k),lerp(560,600,k),lerp(1.02,1.5,k));lang(p,{dx,cay:0,trang:[1560,190,92]});buiTro(1500-dx*.6,850,1,{seed:2});buiTro(1820-dx*.6,846,.9,{seed:5});buiTro(180-dx*.6,850,.7,{seed:8});
    const di=(id,x,y,sc,sd)=>{g.save();fade(.5);at(x,y,0,1);path(`M-40 4L40 4L${-560} ${70*sc}L${-660} ${40*sc}Z`,'#0a060c');done();g.restore();dan(id,x,y,sc,{pose:'di',sp:.52,c:phai(id),seed:sd,lean:.2+.03*sin(t*1.7+sd),nod:.16,mood:1,smile:-.5,look:[.3,.8],lh:[-14,-56],rh:[26,-48],lhT:1,bong:1,shut:sin(t*.9+sd)>.75?1:undefined})};
    di('hoi',1330+u*16,884,1.1,4);di('bim',1010+u*14,878,1.08,2);di('xoan',560+u*12,884,1.12,7);di('rau',330+u*10,1000,1.7,3);
    // người đi trước dừng lại: khoang bụng rỗng
    dan('ba',880+u*10*(1-k),985,1.62,{pose:k>.3?'dung':'di',sp:.52,c:phai('ba'),seed:1,lean:.14,nod:.14,mood:1,smile:-.5,look:[.2,.8],lh:k>.3?[-66,-40]:[-14,-56],rh:k>.3?[76,-40]:[26,-48],bung:null});if(k>0){const bx=880+u*10*(1-k)+30,by=772;g.save();fade(k);dot(bx,by,74,'#a09084');dot(bx,by,66,'#0a060c');curve(bx-40,by+26,bx,by+44,bx+40,by+26,'#3a2a30',5);dot(bx+4,by+30,4,'#c9b090');g.restore()}
    tro(34,{a:.5});done();laTruoc(-30,1190,1,.5,'#120b12',{seed:2});}
  vignette(.55,'#080509')},
'mat-nuoc'(s){const a=s.at('is a bad joke')-.2,b=s.at('For a starving')-.35,c=s.at('losing that much')-.1,e=s.at('can be the end')+.1,t=s.t,k=inOut((t-b)/.9),u1=clamp((t-.3)/1.8),day=smooth((t-a-.2)/1.1),m1=lerp(lerp(.86,.5,smooth(u1)),.86,day),m2=lerp(.36,.03,smooth((t-c)/max(.6,e-c+.5))),nut=smooth((t-e+.2)/.7);
  camera(lerp(700,1250,k),lerp(560,600,k),lerp(1.16,1.24,k)+.1*smooth((t-e)/1));bg('#101a2c','#1f3044','#3a4452');glow(lerp(640,1290,k),380,760,'#a8c0d0',.22);
  for(let i=0;i<7;i++){at(-60+i*340,0,.02*sin(t*.7+i));line(0,-100,0,130+60*(i%2),'#33445a',5);done()}box(-300,930,2600,400,'#1a2434');box(-300,930,2600,14,'#4a5a6c');
  // vệt trăng
  poly([[420,-100],[760,-100],[1000,960],[200,960]],alpha('#cfe0ea',.07));poly([[1160,-100],[1380,-100],[1560,960],[1020,960]],alpha('#cfe0ea',.06));
  binhNguoi(640,930,1.12,{muc:m1,ho:(1-day)*(u1>0?1:0),gay:0,nut:0,sang:.25+.5*day,t});
  // chum nước rót đầy lại cho người khỏe
  if(day>0&&day<1){const q=sin(day*PI);at(880+(1-q)*200,250,-1.1);fade(min(1,q*3));chum(0,0,1);done();path('M740 250Q664 260 650 330H626Q620 230 736 214Z',alpha('#8fd0e6',min(1,q*3)))}
  binhNguoi(1290,930,1.12,{muc:m2,ho:smooth((t-c+.2)/.3)*(1-nut),gay:1,nut,sang:.16*(1-nut),t});
  tro(18,{c:'#8a9aac',a:.35});done();dim(.28*nut,'#080509');vignette(.5,'#070b14')},
'dich-benh'(s){const a=s.at('More people')-.2,b=s.at('closer together')-.2,c=s.at('one dirty well')-.35,d=s.at('Bellies are')-.35,m=s.at('and milk makes')-.1,t=s.t;
  if(t<d){// làng chật dần, nhìn từ trên cao
    const g1=smooth((t-b)/1.2),z=lerp(lerp(1.15,.98,smooth(t/2)),1.9,inOut((t-c)/1.1)),lan=clamp((t-.3)/(c+.9));camera(960,540,z,.02*t);bg('#4e3a34');for(let i=0;i<60;i++)oval(-300+2500*rand(i),-250+1600*rand(i+60),40+70*rand(i+3),20+30*rand(i+9),i%2?'#5a443c':'#443029',i);
    // vết bẩn lan từ chuồng ra giếng
    const CH2=[[360,300],[1590,290],[330,820],[1600,830]];CH2.forEach(([x,y],i)=>{const q=clamp(lan*1.3-i*.08);for(let e=0;e<9;e++){const f=e/8;if(f<q)blob(lerp(x,960,f)+40*sin(e*2+i),lerp(y,540,f)+34*cos(e*2.3+i),46+26*rand(e+i)-10*f,alpha('#6b7a3a',.55),{seed:e+i*9,amp:.16})}});
    CH2.forEach(([x,y],i)=>{const q=1-.14*g1,X=lerp(960,x,q),Y=lerp(540,y,q);at(X,Y,.1*(i-1.5));box(-190,-130,380,260,'#3a2822',18);for(let e=0;e<9;e++){box(-196+e*46,-142,24,26,'#8a6448',5);box(-196+e*46,118,24,26,'#8a6448',5)}for(let e=0;e<2+(t>a?3:0);e++){const v=t>a?outBack(clamp((t-a-e*.12)/.4)):1,ex=[-84,92,-96,8,104][e]+8*sin(t*1.4+e),ey=[-56,44,50,-6,-62][e],m=['#a8765c','#b3a494','#7a4f40'][(e+i)%3];if(e>1&&v<=0)continue;at(ex,ey,[.5,2.7,-.6,1.5,3.4][e]+.06*sin(t*2+e),e>1?v*.9:.95);oval(8,12,56,30,'#0c080e55');for(const d of[-1,1])curve(66,d*8,72,d*34,96,d*30,'#e9dcc0',7);for(const d of[-1,1])oval(56,d*20,12,7,dark(m,.2),d*.8);oval(0,0,54,27,m);oval(64,0,25,15,m);oval(80,0,10,11,'#c99a8c');oval(-16,-6,18,10,'#e0d0ba');done()}done()});
    if(t>0)NGUOI();
    // mái nhà tròn nhìn từ trên
    const N2=[[760,200],[1180,190],[620,560],[1310,570],[770,910],[1170,920],[90,560],[1840,560]];N2.forEach(([x,y],i)=>{const q=1-.17*g1,X=lerp(960,x,q),Y=lerp(540,y,q),r=112;g.save();g.translate(18,24);dot(X,Y,r,'#0c080e66');g.restore();dot(X,Y,r,'#7a6248');for(let e=0;e<18;e++)line(X,Y,X+cos(e/18*TAU)*r,Y+sin(e/18*TAU)*r,'#64503a',6);dot(X,Y,r*.62,'#8a7256');dot(X,Y,r*.28,'#9f8868');line(X-20,Y-20,X+20,Y+20,'#3a2822',9);line(X+20,Y-20,X-20,Y+20,'#3a2822',9)});
    // người đông thêm, đổ về một cái giếng
    function NGUOI(){const n=t>a?34:12,ids=['ba','rau','bim','hoi','xoan','be'];for(let i=0;i<n;i++){const v=i<12?1:smooth((t-a-(i-12)*.05)/.5);if(v<=0)continue;const A=i*2.399+.05*sin(t+i),R=lerp(250+16*i,190+11.5*i,g1)*(1+.03*sin(t*1.3+i)),x=960+cos(A)*R*1.3,y=540+sin(A)*R*.92;g.save();fade(v);dauTren(ids[i%6],x,y,A-PI/2+.2*sin(t*1.1+i),.7,{c:phai(ids[i%6])});g.restore()}}
    // giếng
    dot(972,556,122,'#0c080e66');for(let i=0;i<14;i++){const A=i/14*TAU;at(960+cos(A)*100,540+sin(A)*100,A);box(-20,-20,40,40,i%2?'#8a7a78':'#776866',9);done()}const bn=clamp(lan*1.2-.55);dot(960,540,84,mix('#2a4a56','#4a5230',bn));ring(960,540,40+30*frac(t*.6),alpha('#9fb0a0',.5*(1-frac(t*.6))),5);if(bn>0)for(let i=0;i<7;i++){const A=i*2.4+t*.4,R=54*sqrt(rand(i+2));mam(960+cos(A)*R,540+sin(A)*R,.34*bn,{seed:i})}
    done()}
  else{// thân bình rò hai lỗ
    const u=t-d,mu=smooth((t-m)/.4),mc=lerp(lerp(.62,.4,clamp(u/max(.5,m-d))),.08,smooth((t-m)/(s.d-m)));camera(960,lerp(560,590,smooth(u/3)),lerp(1.05,1.2,smooth(u/3.6)));bg('#1a1620','#33262c','#4e3a34');glow(960,520,760,'#8a9a5a',.14);
    // gàu nước bẩn bên trái, cốc sữa bên phải
    box(-300,940,2600,400,'#241a1e');box(-300,940,2600,12,'#5f4a48');at(430,940);softShadow(0,4,170,22,.5);path('M-140-220H140L108 0H-108Z','#6e5038');path('M60-220H140L108 0H50Z','#5a402c');for(const y of[-170,-50])line(-132,y,132,y,'#3a2a20',12);oval(0,-220,140,30,'#4a5230');curve(-130,-226,0,-420,130,-226,'#5a402c',12);for(let i=0;i<4;i++)mam(-78+i*52,-232+6*sin(t*2+i),.55,{seed:i});done();
    g.save();fade(.35+.65*mu);coc(1500,940,1.9,{sua:.75});g.restore();
    binhNguoi(960,940,1.18,{muc:mc,ho:1,ho2:mu,gay:.7,nut:0,sang:.1,t,mam:1});tro(18,{a:.35});done()}
  vignette(.55,'#0c080e')},
'khong-gi-ca'(s){const a=s.at('and nothing')-.2,b=s.at('Nothing at all')-.1,t=s.t,p=GIO.xau,u=smooth(t/1.4)*(1-smooth((t-a+.6)/.6)),d=smooth((t-a+.1)/.6),z=lerp(1,2.05,inOut(clamp((t-b+.2)/(s.d-b))));
  camera(lerp(960,690,inOut(clamp((t-b+.2)/(s.d-b)))),lerp(540,640,inOut(clamp((t-b+.2)/(s.d-b)))),z);bg('#120d1a','#251926','#4a2d34');stars({n:60,a:.5,seed:4});dot(1330,420,300,'#5a3a3e');dot(1330,420,262,'#c9a88c');g.save();fade(.25);xoan(1330,420,190,'#8a6058',16,2.5,.3);g.restore();doiKhau(690,p.xa,{amp:40,n:0});doiKhau(780,p.xa2,{amp:26,ph:2,n:0});for(const [x,sc,v]of[[1120,.6,0],[1460,.72,1],[1800,.62,2]])nhaDat(x,840,sc,{key:'xau',tuong:p.nha,mai:p.mai,den:0,v});buiTro(1690,850,.6,{c:'#2a1e22',seed:3});buiTro(200,850,.6,{c:'#2a1e22',seed:5});
  tuongDa(830,330,{dx:120,c:p.tuong,key:'xau'});glow(640,730,lerp(260,420,d)*(1+.03*sin(t*2)),'#ffb85a',lerp(.3,.55,d));
  dan('la',640,830,1.35,{pose:'ngoi',bung:lerp(.75,1,d),ria:0,smile:.05,mood:.6,look:d>.5?[.7,.1]:[.3,.1],nod:-.15*u+.06*d,shut:u>.7?1:undefined,lh:[-66,-8],rh:d>.05?[lerp(98,86,d),lerp(-110,-6,d)]:[lerp(88,100,u),lerp(-96,-150,u)],cam:d<.75?()=>coc(0,36,.62,{rot:-1.05*u,sua:u>.5||d>0?0:.8}):undefined});if(d>=.75)coc(770,830,.84,{sua:0});
  tro(44,{c:'#a08a84',a:.55});done();vignette(.55,'#080509')},
'so-khop'(s){const m0=s.at('put this idea')-.4,a=s.at('Signs of famine')-.35,f=s.at('hundreds of times'),b=s.at('So did signs')-.35,c=s.at('crowding')+.1,t=s.t;
  // chiếc bình thật có hai chỗ khuyết, sáng đèn từ bên trong
  const w=smooth((t-c+.1)/.5),z=lerp(1.0,1.3,smooth(t/1.6));camera(lerp(960,1010,smooth(t/3)),lerp(560,520,smooth(t/2)),z+.06*bump(t,f-.1,f+.05,f+.2,f+.7)-.16*w,t-f>0&&t-f<.25?.006*sin((t-f)*90):0);bg('#1c1626','#33243a','#5a3a4a');for(let i=0;i<8;i++){g.save();fade(.14);xoan(120+i*250,200+300*(i%2),90,'#c99aa0',13,2.4,i);g.restore()}box(-300,890,2600,400,'#4a2c34');box(-300,890,2600,18,'#8a5a54');
  glow(960,560,620,'#ffb85a',.35+.25*w);const L=lopBinh('gay',NAMXAU,'#b8705a'),X=960,Y=530,sc=.86,lo=[5,6];
  at(X,Y,0,sc);oval(0,-40,230,150,'#ffd98a');glow(0,-30,330,'#ffb03a',.9);done();
  const mo=(i,t0,tx,ty,r0)=>{const k=inOut((t-t0)/1.5);return{x:lerp(tx,0,k),y:lerp(ty,0,k)-120*sin(k*PI)*(k<1?1:0),r:lerp(r0,0,k),s:lerp(1.05,1,k)}};
  binhManh(X,Y,sc,L,i=>i===5?(t>a-.9?{...mo(5,f-1.44,-760,240,-.6),ve:veDoi}:null):i===6?(t>b-.9?{...mo(6,c-1.44,700,250,.6),ve:veDong}:null):{},{vien:'#4a2430',day:5});
  // mảnh "sữa nhiều" thử vào: quá nhỏ, rơi ra
  if(t<a+.3){const k=inOut((t-.1)/.8),v=t-m0-.55,x=lerp(260,X-150,k),y=v>0?lerp(Y-60,1000,inCubic(v/.7)):lerp(760,Y-50,k)-80*sin(k*PI);at(x,y,v>0?-v*2.4:.3*(1-k)+(v>-.6?.06*sin(t*24):0),1.9);manh(0,0,1,3,{c:'#e9b08a'});coc(0,26,.36,{sua:.9});done()}
  for(const [q,x]of[[t-f,X-120],[t-c,X+120]])if(q>0){shock(x,Y-30,q,{r:420,c:'#ffe2b4',dur:.6,w:26});for(let i=0;i<10;i++)if(q<.7)dot(x+cos(i)*300*q,Y-30+sin(i*2.3)*240*q+300*q*q,8*(1-q/.7)+2,DAT2)}
  gang(lerp(-300,-760,smooth((t-f)/.5))+(t<f?lerp(-400,560,inOut((t-f+.72)/.75)):560),lerp(860,480,inOut((t-f+.72)/.75)),.5,PI-.1);
  tro(16,{c:'#c9a08a',a:.35});done();vignette(.45,'#0c0810')},
'lat-lan-hai'(s){const a=s.at('Hunger and')-.45,b=s.at('spared them')-.1,c=s.at('in the worst')-.1,t=s.t,u=inOut((t-a)/1.2),k=smooth((t-a-.9)/2.4),m=clamp((t-b)/(s.d-b-1.1));
  camera(960,lerp(530,560,u),lerp(1.28,1.5,smooth(t/2))+.42*k);bg('#0f0b14','#221722','#3a2428');glow(960,520,900,'#c8784a',.28*(1-.5*u));box(-300,960,2600,400,'#1a1016');
  binhGom(960,560,1.0,{c:mix(DAT2,'#8a5a50',u),xoay:u*1.2,ve(){const A=-1050*u,B=A+1050;if(B<940){box(B-600,-260,1100,520,'#d9c4a8')}if(A>-940){line(A-460,112,A+460,112,NAU,5);hinhGom('bo',A-250,112,1.5);for(let i=0;i<3;i++)hinhGom('dung',A-100+i*84+4*sin(t*4+i),112-abs(sin(t*4+i))*10,1.4,{});hinhGom('ngoi',A+270,112,1.5,{bung:1});for(let i=0;i<9;i++){at(A+166,-86,i/9*TAU+t*.5,.8);poly([[30,-7],[62,0],[30,7]],DAT);done()}dot(A+166,-86,20,DAT)}
    if(B<940){line(B-460,112,B+460,112,'#33202a',5);for(let i=0;i<9;i++)line(B-430+i*104,112,B-400+i*104,130,'#33202a',5);const mat=[4,1,6,0,5,2];for(let i=0;i<7;i++){const j=mat.indexOf(i),o=j<0?1:1-smooth(m*7-j),x=B-318+i*106;if(j>=0){g.save();fade(.08+.92*o);at(x,112,.1);hinhGom('dung',0,0,1.6,{c:'#33202a'});done();g.restore();if(o<1&&o>0)for(let e=0;e<6;e++){g.save();fade(o);dot(x-20+40*rand(e+i)+30*(1-o),112-150*rand(e+3)-60*(1-o),5,'#33202a');g.restore()}}else hinhGom('dung',x,112,1.6,{c:'#33202a',bung:1}),glow(x,6,90*m,'#ff9a2a',.6*m)}for(let i=0;i<4;i++)buiNho(B-370+i*250,-96,i)}}});
  tro(26,{a:.45});done();vignette(.6,'#080509')},
'sang-ra'(s){const a=s.at('The odd one was still')-.4,t=s.t,k=smooth(t/5),w=inOut((t-a)/1.4),n=7;
  const sk=[mix('#2a2638','#8a7a8e',k),mix('#5a4654','#d9a8a0',k),mix('#8a6058','#f3cfb4',k)];camera(lerp(1030,850,w),lerp(500,600,w),lerp(.98,1.42,w));bg(...sk);const sy=lerp(860,640,k);glow(1500,sy,700,'#ffd9b8',.55*k);dot(1500,sy,90,'#ffe9d0');doiKhau(700,mix('#4a3a4a','#a88a92',k),{amp:36,n:2});doiKhau(780,mix('#3a2c3c','#86707e',k),{amp:24,ph:2,n:2});for(const [x,sc,v]of[[180,.7,1],[560,.6,0],[1240,.62,2],[1760,.76,1]])nhaDat(x,840,sc,{key:'sr',tuong:'#8a6a70',mai:'#a08a84',den:0,v});buiTro(1520,846,.62,{c:'#5a4450',seed:2});buiTro(380,846,.5,{c:'#5a4450',seed:7});
  tuongDa(840,360,{dx:260,c:mix('#6a5a6a','#b09aa0',k),key:'sr'});
  // hàng cốc úp trên tường, bóng ngả dài
  for(let i=0;i<n;i++){const x=1090+i*150;g.save();fade(.35*k);path(`M${x-30} 844H${x+30}L${x-190} 1010H${x-260}Z`,'#2a1c2c');g.restore();at(x,748,PI,.72);coc(0,0,1,{sua:0});done()}
  g.save();fade(.35*k);path('M700 844H820L500 1060H330Z','#2a1c2c');g.restore();glow(760,735,230,'#ffb85a',.35*(1-.4*k));
  dan('la',760,842,1.5,{pose:'ngoi',bung:1,smile:-.05,mood:.8,look:t>s.d-2.1?[.2,.9]:w>.4?[.9,.2]:[.2,.5],shut:t>s.d-1.15&&t<s.d-.75?1:undefined,nod:.1*(1-w)+.16*smooth((t-s.d+2.1)/.7),lh:[-64,-6],rh:[66,-6]});coc(900,842,.85,{sua:0});
  for(let i=0;i<3;i++){const u=frac(t*.05+i/3);curve(200+1500*u,250+60*i+10*sin(t*6+i),220+1500*u,238+60*i,240+1500*u,250+60*i+10*sin(t*6+i),mix('#3a2c3c','#7a6470',k),6)}tro(20,{c:'#c9b0a8',a:.4});done();vignette(.45,'#1a1420')},
'chua-chac'(s){const a=s.at('not a diary')-.2,b=s.at('Other ideas')-.35,c=s.at('like sunlight')-.25,d=s.at('Real history')-.35,t=s.t,k=inOut((t-b)/.9),w=inOut((t-d)/.9);
  // mặt bàn phục chế nhìn từ trên: bình ghép còn thủng, bản vẽ, quyển sổ khép
  camera(lerp(lerp(860,1330,k),960,w),lerp(lerp(560,600,k),540,w),lerp(lerp(1.3,1.55,k),.98,w),lerp(-.03,.03,k)*(1-w));bg('#2f6670');box(-400,-300,2800,1700,'#3a7680');for(let i=0;i<13;i++)line(-400,-200+i*130,2400,-200+i*130,'#35707a',6);for(let i=0;i<22;i++)line(-300+i*130,-300,-300+i*130,1400,'#35707a',6);
  at(330,300,-.14);box(-250,-190,500,380,'#1c4a56',8);box(-234,-180,500,380,'#f3e9d0',8);g.save();g.setLineDash([16,12]);path('M-60-140C-70-110-150-90-170-10C-180 80-100 140-70 160H70C100 140 180 80 170-10C150-90 70-110 60-140Z','#35789a',7);g.restore();for(let i=0;i<4;i++)line(-150,-60+i*50,150,-60+i*50,'#9fc0cc',4);done();
  at(300,840,.1);box(-200,-140,420,310,'#1c3a44',12);box(-210,-150,420,310,'#7a3f4a',12);box(-210,-150,60,310,'#5a2a38',12);box(-110,-90,260,90,KEM,8);xoan(20,-45,28,'#7a3f4a',7,2);const kho=t>a&&t<b+.5?.04*sin(t*30)*exp(-(t-a)*3):0;at(0,60,kho);box(110,-30,120,60,VANG,10);dot(170,0,12,NAU);done();done();
  const L=lopBinh('gay',NAMXAU,'#c8806a'),X=900,Y=560,sc=.8,th=[1,10,3];softShadow(X+30,Y+40,420,400,.4);
  binhManh(X,Y,sc,L,i=>{if(!th.includes(i))return i===5?{ve:veDoi}:i===6?{ve:veDong}:{};return null},{vien:'#4a2430',day:6});
  // các mảnh khác vẫn đang chờ
  const P=[[1390,330,'nang'],[1650,560,'xuong'],[1420,800,'ca'],[1700,860,'song'],[1720,250,'nui']];P.forEach(([x,y,kd],i)=>{const v=t-c,nh=i===0?30*abs(sin(v*5))*smooth(v/.2)*(1-w):6*abs(sin(t*2+i)),q=w*.75,tx=lerp(x,X+[-90,230,60,330,300][i],i<3?q:q*.35),ty=lerp(y,Y+[-330,-300,330,60,-120][i],i<3?q:q*.35);at(tx+w*14*sin(t*2.3+i*2),ty-nh,.25*sin(i*2)+(.06+.12*w)*sin(t*1.7+i),i===0?1.9:1.55);g.save();g.translate(6,10+nh*.6);fade(.35);dot(0,0,44,'#0c1c24');g.restore();{const cc=['#ffa84a','#c9805a','#4f98ac','#6aa888','#9a80b0'][i],Q=Array.from({length:6},(_,e)=>[cos(e/6*TAU+rand(i+e)*.5)*56*(.8+.35*rand(i*3+e)),sin(e/6*TAU+rand(i+e)*.5)*56*(.8+.35*rand(i*3+e))]);poly(Q.map(([a,b])=>[a+4,b+7]),dark(cc,.42));poly(Q,cc)}if(kd==='nang'){for(let e=0;e<10;e++){at(0,0,e/10*TAU+t*.4);poly([[22,-5],[40,0],[22,5]],'#fff3c4');done()}dot(0,0,19,'#fff3c4');if(v>0)glow(0,0,90,'#ffe08a',.7*(1-w))}else if(kd==='xuong'){line(-20,14,20,-14,KEM,10);for(const e of[-1,1]){dot(e*22-5,-e*15-5,8,KEM);dot(e*22+5,-e*15+5,8,KEM)}}else if(kd==='ca'){path('M-26 0Q0-22 24 0Q0 22-26 0Z','#ffffff');path('M-20 0L-38-13V13Z','#ffffff');dot(12,-3,4,NAU)}else if(kd==='song'){for(let e=0;e<3;e++)curve(-26,-14+e*14,0,-30+e*14,26,-14+e*14,'#ffffff',6)}else poly([[-28,18],[-4,-22],[8,-4],[16,-14],[30,18]],'#ffffff');done()});
  // nhiều bàn tay cùng đưa mảnh vào
  if(w>0){gang(lerp(2500,1240,w)+14*sin(t*2.3+2),270,.62,-.3);gang(lerp(-900,640,w)+10*sin(t*1.9),840,.62,PI-.25);gang(lerp(2600,1170,w)+14*sin(t*2.3+4),880,.62,.25)}
  done();vignette(.38,'#0a1c24')},
'chien-binh'(s){const a=s.at('On a German')-.35,b=s.at('about one warrior')-.4,c=s.at('In that same')-.5,d=s.at('nine in ten')-.3,t=s.t,p={...GIO.toi,sky:['#4a3a5a','#a5607a','#f0a078','#ffd0a0'],xa:'#8a6a8a',xa2:'#6a4f74',giua:'#5f6a4a',dat:'#4a5a3a',duong:'#8a8a58',co:'#7a9a5a'};
  const chien=(x,y,sc,i,o={})=>{const ids=['rau','ba','hoi','xoan','bim','rau','la','hoi'],id=ids[i%8];dan(id,x,y,sc,{seed:i,c:{ao:['#7a5a3a','#8a4a3a','#5a5a4a','#6a4a5a'][i%4],vien:'#d99a3e',quan:'#4a3630'},lh:[-66,-60],lhT:1,camT:o.bung!=null&&o.ha?undefined:()=>{dot(0,0,62,'#8a5320');dot(0,0,54,'#d99a3e');ring(0,0,38,'#8a5320',6);dot(0,0,13,'#ffd98a')},rh:[92,-110],cam(){line(10,150,-14,-230,'#6b3a22',11);path('M-14-300L6-236H-32Z','#e9b04a')},...o});};
  if(t<a){// xông lên
    const dx=t*900;camera(960,600,1.12,.012*sin(t*22));lang(p,{dx,nha:0,trang:[300,240,110]});for(let r=0;r<2;r++)for(let i=0;i<4;i++)chien(180+i*470+r*210,r?1080:900,r?1.85:1.25,i*2+r,{pose:'chay',sp:2.1,open:.8,mood:-.9,smile:-.2,look:[.8,0],lean:.2});for(let i=0;i<14;i++){const u=frac(t*1.5+i/14);g.save();fade((1-u)*.6);dot(1900*rand(i)-300*u,1050-110*u,24+50*u,p.duong);g.restore()}done()}
  else{// bờ sông xưa, rồi qua sông tới hôm nay
    const k=inOut((t-c)/1.3),cam=k*2250;const z0=inOut((t-a)/max(1,b-a+.2)),z=lerp(1.75,1,z0);camera(lerp(620,960,z0),lerp(800,560,z0),z);const q=(A,B)=>mix(A,B,k);bg(q('#4a3a5a','#7fdcc2'),q('#d98a78','#d8f2cf'),q('#ffd0a0','#fff2d2'));trangKhac(1500-cam*.1,220,90,'#fff3d0');doiKhau(600,q('#8a6a8a','#93d8b8'),{dx:cam*.15,n:3});doiKhau(700,q('#6a4f74','#5fbf9f'),{dx:cam*.3,amp:36,n:3});g.save();g.translate(-cam,0);
      box(-300,790,2150,600,'#5f6a4a');for(let i=0;i<34;i++)path(`M${-240+i*62} 796Q${-232+i*62} 750 ${-224+i*62+6*sin(t*2+i)} 740Q${-220+i*62} 776 ${-214+i*62} 796Z`,'#7a9a5a');box(2330,790,2400,600,'#7fc78f');box(2330,900,2400,90,'#d9e4e0');
      // sông Tollense
      path('M1790 790H2380Q2420 900 2340 1000Q2300 1100 2400 1300H1700Q1840 1100 1780 1000Q1720 900 1790 790Z','#3a8fa8');for(let i=0;i<7;i++){const w=dem(t*90+i*90,420);line(1850+w,830+i*52,1930+w,830+i*52,'#bfeaf0',6)}for(let i=0;i<6;i++){line(1800+i*7,900+i*30,1796+i*7,800+i*30,'#4a7a4a',7);line(2350+i*8,900+i*30,2354+i*8,806+i*30,'#4a7a4a',7)}
      const ha=smooth((t-b)/.5);for(let i=0;i<8;i++){const x=150+i*216,on=i===3;if(on&&ha>.4)glow(x,860,240,VANG,.6*ha);chien(x,980+(i%2)*46,1.26,i,{pose:'dung',bung:ha>.35+.05*i?(on?1:0):null,ha:ha>.35+.05*i,look:[.3,ha>.5&&!on?(.1):0],mood:.2,smile:.3,lh:ha>.35?[-80,-30]:[-66,-60]})}
      if(ha>0&&k<.5)tag(800,400,'1 / 8',{p:clamp(ha*1.2-.2)*(1-k*2),size:110,b:'#5a2a4a'});
      // hôm nay
      for(let i=0;i<4;i++)nhaGach(2480+i*560,800,.95,i%3);for(let i=0;i<3;i++)cayLa(2750+i*560,800,.8,i%2?'#35a88c':'#f08a5a');const ids=['bim','hoi','la','xoan','rau','ba','bim','hoi','be','rau'],dd=smooth((t-d+.4)/.8);for(let i=0;i<10;i++){const x=2380+i*184,on=i!==6;const o2=clamp(dd*4-i*.28);if(on&&o2>.5)glow(x,840,170,VANG,.5);dan(ids[i],x,968+(i%2)*56,1.2,{nay:1,seed:i,c:{ao:cl10[i],quan:i%2?'#33598a':'#4a3a6a',vien:KEM},bung:on?o2:0,smile:.9,look:[-.2,.1],bong:1,rh:i%3===1?[96,-140+16*sin(t*7+i)]:undefined})}
      if(dd>.3)tag(3210,330,'9 / 10',{p:(dd-.3)/.5,size:110,b:'#1d7f70'});g.restore();done()}
  vignette(.32,'#2a1a30')},
});
const cl10=['#ee5a4a','#35789a','#35b09a','#ffc95c','#7a4a86','#d9763f','#8a93a8','#c79bff','#ff9f5a','#4a9a6a'];
function cotGo(x,y,s){at(x,y,0,s);box(-170,-250,340,250,'#f3d9b1');for(const u of[-170,-10,146])box(u,-250,24,250,'#5a2a35');box(-170,-140,340,20,'#5a2a35');poly([[-210,-250],[0,-420],[210,-250]],'#c8553d');box(-60,-110,50,110,'#5a2a35',6);box(50,-100,60,56,VANG,5);done()}
function nhaGach(x,y,s,v=0){at(x,y,0,s);const c=['#d98a6a','#8fb0c8','#e9c07a'][v];box(-160,-330,320,330,c,4);box(90,-330,70,330,dark(c,.16),4);poly([[-184,-330],[0,-440],[184,-330]],'#7a3f4a');box(-24+90,-440,34,70,'#7a3f4a');for(let r=0;r<2;r++)for(let i=0;i<3;i++)if(!(r===1&&i===1))box(-128+i*98,-290+r*120,58,74,'#e9f6f4',5);box(-34,-130,66,130,'#33425f',8);dot(20,-62,5,VANG);done()}
// người như cái bình nước: mực nước trong thân
function binhNguoi(x,y,s,o){const {muc=.8,ho=0,ho2=0,gay=0,nut=0,sang=.2,t=T,mam:m=0}=o,w=lerp(1,.66,gay),c=mix('#c8785a','#8a6a64',gay);at(x,y,0,s);softShadow(0,6,190*w+40,26,.55);const than=()=>{g.moveTo(-52*w,-470);g.bezierCurveTo(-210*w,-450,-216*w,-250,-150*w,-140);g.bezierCurveTo(-120*w,-60,-110*w,-20,-96*w,0);g.lineTo(96*w,0);g.bezierCurveTo(110*w,-20,120*w,-60,150*w,-140);g.bezierCurveTo(216*w,-250,210*w,-450,52*w,-470);g.closePath()};
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*150*w,-430);g.bezierCurveTo(d*(290*w+20),-380,d*(280*w+20),-220,d*160*w,-150);pen(dark(c,.25),34);g.beginPath();g.moveTo(d*150*w,-430);g.bezierCurveTo(d*(282*w+20),-380,d*(272*w+20),-226,d*160*w,-156);pen(c,20)}
  if(sang>0)glow(0,-250,380,'#8fd0e6',sang);g.beginPath();than();fill(dark(c,.12));clip(than,()=>{box(-300,-500,600,520,'#1c2836');const yy=lerp(-10,-440,muc);g.beginPath();g.moveTo(-300,40);for(let q=-300;q<=300;q+=30)g.lineTo(q,yy+7*sin(q/40+t*3));g.lineTo(300,40);g.closePath();fill(vgrad(yy,0,'#8fd8ea','#3a8fa8'));g.beginPath();for(let q=-300;q<=300;q+=30)q===-300?g.moveTo(q,yy+7*sin(q/40+t*3)):g.lineTo(q,yy+7*sin(q/40+t*3));pen('#d9f6ff',7);if(m)for(let i=0;i<6;i++)mam(-70+i*30+14*sin(t+i),lerp(yy+40,-30,rand(i)),.42,{seed:i});if(gay)for(let i=0;i<4;i++)for(const d of[-1,1])curve(d*26,-390+i*46,d*90,-400+i*46,d*120*w+d*10,-360+i*46,alpha('#a08a80',.4*gay),9)});g.beginPath();than();pen(c,20);g.beginPath();than();pen(alpha('#ffffff',.18),6);
  line(-150*w,-428,150*w,-428,KEM2,6);
  // đầu: mắt nhắm
  const nh=.1*gay+.16*nut;at(0,-478,nh);box(-34*w,-26,68*w,40,dark(c,.2));oval(0,-90,78*lerp(1,.88,gay),84,c);path('M20-172C84-160 92-40 20-8C50-50 54-130 20-172Z',dark(c,.18));for(const d of[-1,1])curve(d*30-16,-92,d*30,-80,d*30+16,-92,'#33202a',6);curve(-18,-44,0,-44-10*gay,18,-44,'#33202a',6);if(gay)for(const d of[-1,1])curve(d*52,-66,d*42,-50,d*46,-34,alpha('#33202a',.4),5);line(-72,-124,72,-124,KEM2,6);done();
  // lỗ rò
  if(ho>0){dot(118*w,-70,11,'#0c1420');g.save();fade(ho*.9);curve(124*w,-70,190*w,-60,200*w+6*sin(t*13),2,'#8fd8ea',13);oval(206*w,6,60,10,'#5fb8d0');g.restore()}if(ho2>0){dot(-126*w,-110,14*ho2,'#0c1420');g.save();fade(ho2*.95);curve(-132*w,-110,-220*w,-100,-230*w+6*sin(t*15),2,'#e9f0f0',22);oval(-236*w,6,90,13,'#c9dcdf');g.restore()}
  if(nut>0){g.save();g.beginPath();than();g.clip();const V=[[[20,-470],[-10,-400],[34,-340],[0,-270],[40,-200],[10,-120],[36,0]],[[0,-270],[-60,-230],[-90,-160]],[[40,-200],[100,-190],[130,-140]]];V.forEach((L,i)=>{const n=L.length-1,q=clamp(nut*1.5-i*.35)*n;g.beginPath();g.moveTo(...L[0]);for(let e=0;e<n&&e<q;e++){const f=min(1,q-e);g.lineTo(lerp(L[e][0],L[e+1][0],f),lerp(L[e][1],L[e+1][1],f))}pen('#0c0810',i?7:11)});g.restore()}done()}
function mam(x,y,s,o={}){const {seed=0,t=T}=o;at(x,y,.4*sin(t*1.6+seed),s);for(let i=0;i<8;i++){const a=i/8*TAU;line(cos(a)*28,sin(a)*28,cos(a)*(44+4*sin(t*5+i)),sin(a)*(44+4*sin(t*5+i)),'#3f4a26',7)}blob(0,0,32,'#7d8a3f',{seed,amp:.1});dot(-8,-8,8,'#aab86a');dot(10,8,6,'#55602c');done()}
// tranh bình của năm xấu
const NAMXAU=()=>{line(-460,112,460,112,NAU,5);for(let i=0;i<6;i++){at(-330+i*132,112,.12);hinhGom('dung',0,0,1.55);done()}for(let i=0;i<5;i++)line(-380+i*180,112,-350+i*180,130,NAU,5)};
function buiNho(x,y,i){g.save();fade(.5);for(let q=0;q<3;q++)curve(x-60,y+q*18,x,y-14+q*18+4*sin(T*2+i+q),x+60,y+q*18,'#8a6a60',5);g.restore()}
// mảnh đói: bát úp, bông lúa gãy. mảnh chen chúc: đầu người san sát quanh giếng
function veDoi(cx,cy){box(cx-200,-165,400,290,'#e3c39c');line(cx-200,112,cx+200,112,NAU,5);for(let e=0;e<10;e++){at(cx-44,-84,e/10*TAU);poly([[24,-6],[46,0],[24,6]],DAT);done()}dot(cx-44,-84,19,DAT);for(let e=0;e<3;e++){const x=cx-112+e*24;line(x,112,x+4,52,NAU,6);line(x+4,52,x-22,66+e*6,NAU,5)}at(cx-14,96);path('M-62 0Q-60-70 0-74Q60-70 62 0Z',DAT);line(-70,0,70,0,NAU,9);line(-46,-34,46,-34,NAU,5);done();at(cx+74,108,.1);line(0,0,0,-130,NAU,8);line(0,-130,50,-84,NAU,7);for(let q=0;q<4;q++)oval(20+q*11,-112+q*13,5,12,NAU,1+q*.2);done()}
function veDong(cx,cy){box(cx-200,-165,400,290,'#e3c39c');line(cx-200,112,cx+200,112,NAU,5);for(let r=0;r<3;r++)for(let q=0;q<6;q++){const x=cx-104+q*40+(r%2)*20,y=-60+r*52;dot(x,y,17,NAU);path(`M${x-22} ${y+62}Q${x-22} ${y+18} ${x} ${y+18}Q${x+22} ${y+18} ${x+22} ${y+62}Z`,r%2?DAT:NAU);dot(x+6,y-3,3,KEM)}}

// ==== src/50-langkhac.js
// ===== CHƯƠNG 6: cùng câu chuyện ở nơi khác, và lối đi thứ hai
KZ.enter({'dong-phi':{type:'push',dir:'up',len:.7},'khac-chu':{type:'cut'},'mong-co':{type:'wipe',dir:'left',len:.6},'tui-da':{type:'zoom',x:1240,y:560,len:.6},'hai-cach':{type:'cut'}});
GIO.phi={sky:['#4a2a63','#d2506a','#ff9a5a','#ffd58a'],xa:'#a8486a',xa2:'#8a3a5a',giua:'#b8603a',dat:'#d98a3a',duong:'#f0b45a',tuong:'#a8603a',bui:'#6a7a3a',cay:'#5a7a4a',cay2:'#7a8a3a',trang:'#fff0b8',co:'#f0b84a',den:1,mai:'#c99a4a',nha:'#a0503a',sao:0,toi:'#2a1030'};
GIO.thao={sky:['#5fb8e0','#a9e2ee','#e6f6e4','#fff3cf'],xa:'#8fc8b8',xa2:'#6fb894',giua:'#8fc060',dat:'#7ab84f',duong:'#a9d06a',tuong:'#b8a08a',bui:'#4a9a5a',cay:'#4a9a5a',cay2:'#7ab84f',trang:'#fff6cf',co:'#b8dc6a',den:0,mai:'#fffaf0',nha:'#fffaf0',sao:0,toi:'#123a44'};
const PHI=(k)=>({da:['#7a4630','#8f5538','#6a3a2a'][k%3],toc:'#241420',ao:['#e0404a','#e8743a','#c8325a','#f0a030'][k%4],vien:['#ffd34d','#8fe3f4','#fff3dc'][k%3],quan:'#6a2438',khan:'#ffd34d'});
const MONG=(k)=>({da:['#eab088','#dd9c74','#f2bd96'][k%3],toc:'#2b1622',ao:['#2f6fb0','#a83a5a','#3a8a7a','#7a4aa0'][k%4],vien:'#ffc638',quan:'#33335f',khan:'#c8443a'});
function keoCay(x,y,s,c='#33203a',l='#5a6a3a'){at(x,y,.008*sin(T*.9),s);path('M-22 0Q-10-170-60-300L-44-306Q0-220 4-150Q20-230 90-300L104-290Q40-190 26 0Z',c);for(const [a,b,w,h]of[[-150,-330,200,44],[60,-372,250,52],[170,-310,150,34],[-30,-410,150,36]]){oval(a,b+10,w,h,dark(l,.25));oval(a,b,w,h*.8,l);for(let i=0;i<4;i++)oval(a-w*.6+i*w*.4,b-h*.3,w*.18,h*.2,lite(l,.16))}done()}
// bầu hồ lô đựng sữa, đính hạt
function bauSua(x,y,s,rot=0){at(x,y,rot,s);path('M-16-150C-22-120-20-110-44-86C-80-50-62 0 0 0C62 0 80-50 44-86C20-110 22-120 16-150Z','#b8733a');path('M8-150H16C22-120 20-110 44-86C80-50 62 0 0 0C40-30 40-70 20-96C8-116 6-130 8-150Z','#8f5228');oval(0,-150,17,7,'#5a2f1c');curve(-30,-96,0,-84,30,-96,'#fff3dc',7);for(let i=0;i<5;i++)dot(-40+i*20,-52+6*sin(i*2),6,i%2?'#e0404a':'#8fe3f4');done()}
function ngua(x,y,s,o={}){const {c='#9a5a34',dir=1,chay=0,seed=0,t=T}=o,d=dark(c,.24),w=t*2.1*TAU+seed,b=chay?-abs(sin(w))*22:0;at(x,y,0,s*dir,s);softShadow(0,6,170,20,.35);g.save();g.lineCap=g.lineJoin='round';for(const [lx,xa,p]of[[-88,1,.5],[86,1,2.2],[-104,0,0],[104,0,1.7]]){const f=chay?74*cos(w+p):0,l=chay?-max(0,-sin(w+p))*54:0,cc=xa?d:c;g.beginPath();g.moveTo(lx,-150+b);g.lineTo(lx+f*.35-(chay?14:0),-78+b*.5+l*.4);g.lineTo(lx+f,-14+l);pen(cc,24);line(lx+f-4,-8+l,lx+f+14,-8+l,NAU,18)}g.restore();at(0,b,chay?.05*sin(w):0);curve(-124,-196,-190,-190+14*sin(t*4),-214,-90+30*sin(t*5+1),d,30);path('M-134-190C-140-236-80-232-20-222C40-216 80-240 124-236C150-190 140-130 96-124C30-112-60-112-100-124C-130-136-134-160-134-190Z',c);path('M70-220C100-270 130-320 160-350L206-318C190-280 170-220 134-170Z',c);path('M146-360C176-380 214-360 262-300C270-280 250-268 232-276L176-292Z',c);path('M150-356L154-392L176-364Z',d);path('M70-226C80-290 120-350 156-372C130-320 110-270 100-220Z',d);dot(204,-328,9,NAU);dot(207,-331,3,'#fff');dot(250,-290,4,NAU);if(o.nguoi)o.nguoi();done();done()}
function cuu(x,y,s,o={}){const {c='#fff6e4',dir=1,seed=0,an=0}=o;at(x,y,0,s*dir,s);softShadow(0,4,70,11,.3);for(const lx of[-34,-14,18,38])line(lx,-40,lx,-4,'#4a3040',11);blob(0,-68,58,c,{seed,amp:.12});for(let i=0;i<4;i++)curve(-34+i*20,-74+8*(i%2),-26+i*20,-64+8*(i%2),-18+i*20,-74+8*(i%2),dark(c,.18),5);at(56,-78+an*40,.25+an*.5);oval(6,8,20,30,'#4a3040');oval(-14,-10,14,7,'#4a3040',.5);oval(0,-18,20,12,c);dot(10,2,5,'#ffffff');dot(11,3,2.6,'#1b0b3a');done();done()}
function leu(x,y,s,o={}){const {den=.3}=o;at(x,y,0,s);softShadow(0,6,290,24,.35);path('M-270 0V-150Q0-190 270-150V0Q0 26-270 0Z','#fffaf0');path('M120-172Q200-166 270-150V0Q210 12 120 16Z','#e2dccf');path('M-290-146Q-150-290-46-306H46Q150-290 290-146Q0-196-290-146Z','#f4ead6');path('M46-306Q150-290 290-146Q230-164 150-172Q110-250 20-306Z','#d9ccb4');path('M-50-300Q0-330 50-300L40-292Q0-310-40-292Z','#c8443a');line(-272,-96,272,-96,'#c8443a',12);line(-274,-60,274,-60,'#2f6fb0',7);for(let i=0;i<9;i++)xoan(-240+i*60,-122,15,'#c8443a',5,1.7,i);box(-56,-150,112,156,'#c8443a',6);box(-44,-138,42,140,'#e8743a',4);box(2,-138,42,140,'#e8743a',4);for(const d of[-1,1])xoan(d*22,-74,14,'#ffd34d',5,1.7);if(den>0)glow(0,-60,120,'#ffd35a',den*.4);for(let i=0;i<3;i++){const u=frac(T*.16+i/3);g.save();fade((1-u)*.4);dot(6+20*sin(u*5+i),-320-u*160,14+30*u,'#fffaf0');g.restore()}done()}
// túi da ủ sữa; o.mo = cắt ngang nhìn vào trong
function tuiDa(x,y,s,o={}){const {rot=0,phong=0,cat=0,ve}=o;at(x,y,rot,s*(1+phong*.04),s*(1-phong*.03));const than=()=>{g.moveTo(-60,-330);g.bezierCurveTo(-90,-270,-250,-230,-250,-90);g.bezierCurveTo(-250,40,-130,80,0,80);g.bezierCurveTo(130,80,250,40,250,-90);g.bezierCurveTo(250,-230,90,-270,60,-330);g.closePath()};g.beginPath();than();fill('#8a4a2c');clip(than,()=>{path('M80-340C120-240 260-220 260-90C260 60 130 90 20 90C150 40 190-100 40-330Z','#66331f');for(let i=0;i<7;i++)curve(-240+i*70,-200+20*(i%2),-230+i*70,-80,-190+i*56,60,'#75402899',9)});if(cat){const v=()=>{g.moveTo(-40,-270);g.bezierCurveTo(-90,-220,-214,-190,-214,-86);g.bezierCurveTo(-214,20,-110,48,0,48);g.bezierCurveTo(110,48,214,20,214,-86);g.bezierCurveTo(214,-190,90,-220,40,-270);g.closePath()};g.beginPath();v();pen('#e0a468',18);clip(v,()=>ve())}g.beginPath();than();pen('#4e2418',8);box(-70,-362,140,44,'#c8443a',14);line(-66,-340,66,-340,'#ffd34d',7);if(!cat&&!o.tron)for(let i=0;i<3;i++)xoan(-110+i*110,-80,44,'#e0a468',10,2.1,i%2?PI:0);done()}
KZ.film({
'dong-phi'(s){const a=s.at('In East Africa')-.4,b=s.at('and there too')-.45,t=s.t,p=GIO.phi;
  if(t<a){// một bầy chim bay từ mặt trăng của làng tới mặt trời của thảo nguyên
    const k=inOut((t-.2)/(a-.1)),q=GIO.toi,sk=q.sky.length>3?q.sky:[...q.sky,q.sky[2]];bg(...p.sky.map((c,i)=>mix(sk[i]||c,c,k)));g.save();g.translate(-k*2300,0);trangKhac(560,300,120,q.trang);g.restore();doiKhau(740,mix(q.xa,p.xa,k),{n:0,dx:k*900,amp:36});g.save();g.translate(-k*2300,0);for(let i=0;i<3;i++)nhaDat(150+i*420,850,.7,{key:q.nha.slice(0,3),den:1,v:i});g.restore();
    const sx=lerp(2900,1330,k);glow(sx,620,620,'#ffe08a',.7);dot(sx,620,210,'#ffe6a0');g.save();fade(.35);xoan(sx,620,150,'#ff9a5a',16,2.4,t*.05);g.restore();doiKhau(800,mix('#1d5a66',p.xa2,k),{dx:k*2300,amp:26,n:0});box(-60,860,2100,300,mix('#143f4a','#3a1a35',k));for(let i=0;i<3;i++)keoCay(lerp(2600,300,k)+i*760,880,.95-.12*i,'#2a1030','#4a2440');
    for(let i=0;i<9;i++){const r=floor((i+1)/2),d=i%2?1:-1,x=lerp(500,1000,smooth(t/a))-r*96,y=420+d*r*50+14*sin(t*2+i),f=sin(t*9+i*.7);at(x,y,-.06,1.35-.05*r);path(`M-34 0Q0-14 44 0Q0 14-34 0Z`,NAU);path(`M-6-2Q${-20} ${-50*f} ${-52} ${-64*f}Q${10} ${-40*f} 16 0Z`,NAU);path(`M-6 2Q${-10} ${-30*f} ${-20} ${-52*f}Q${22} ${-30*f} 14 0Z`,'#5a2a48');done()}vignette(.3,'#2a1030')}
  else if(t<b){// dưới bụng đàn bò, những người chăn chuyền bầu sữa
    const u=t-a,dx=u*46;camera(lerp(880,1010,smooth(u/3)),lerp(600,560,smooth(u/3)),lerp(1.22,1.04,smooth(u/2.6)));bg(...p.sky);glow(1480,560,560,'#ffe08a',.6);dot(1480,560,150,'#ffe6a0');doiKhau(700,p.xa,{amp:30,n:3});keoCay(420,800,1.05,'#4a2038','#7a7a3a');keoCay(1750,800,.7,'#4a2038','#8a7a3a');datNen(p,800,dx,{});for(let i=0;i<3;i++)bo(1180+i*330-dx*.4,846+10*(i%2),.8,{seed:i*2,c:['#8a3a2c','#e9d3b0','#5a2a2a'][i],dir:-1,cui:.16*(i===1),look:[0,.5]});
    const X=[430,850,1270],w=clamp(u/2.9)*2.2,j=min(1,floor(w)),f=smooth(clamp((w-j-.25)/.55)),hx=lerp(X[j]+90,X[j+1]-90,f),hy=780-70*sin(f*PI);X.forEach((x,i)=>{const co=(i===j&&f<.5)||(i===j+1&&f>=.5);dan(['xoan','ba','hoi'][i],x,1010+10*(i%2),1.72,{seed:i*2,c:PHI(i),look:[clamp((hx-x)/300,-.9,.9),.1],smile:.8,rh:co&&hx>x?[(hx-x)/1.72,-120]:[90,-40],lh:co&&hx<x?[(hx-x)/1.72,-120]:[-80,-36],open:i===2&&f>.6&&j===1?.2:0})});bauSua(hx,hy+50,1.2,.4*sin(f*TAU));if(f>0&&f<1)for(let i=0;i<3;i++)dot(hx-20*i,hy-70-26*i*sin(f*PI),7-i,'#fffaf0');done();vignette(.3,p.toi)}
  else{// đêm trong lều cỏ: đứa bé có đèn bụng không tắt
    const u=t-b,k=s.on('an odd one was born',.6,.1,outBack);camera(960,lerp(520,590,smooth(u/2.4)),lerp(1.02,1.3,smooth(u/2.6)));bg('#241030','#54203f','#8a3a3a');for(let i=0;i<15;i++)path(`M${-200+i*165} 1100Q${300+i*92} 380 960 -80L${976} -80Q${330+i*92} 400 ${-170+i*165} 1100Z`,'#3a1734');for(let i=0;i<5;i++)curve(-100,260+i*150,960,120+i*120,2020,260+i*150,'#4a1d38',14);path('M700 860V520Q960 330 1220 520V860Z','#4a2a63');clip(()=>{g.moveTo(700,860);g.lineTo(700,520);g.quadraticCurveTo(960,330,1220,520);g.lineTo(1220,860);g.closePath()},()=>stars({n:34,seed:9,a:.9}));box(-200,860,2400,400,'#5f2838');for(let i=0;i<9;i++)xoan(100+i*220,960,36,'#8a4040',8,2);
    for(const [id,x,i,d]of[['rau',470,1,1],['ba',1470,2,-1],['hoi',220,3,1],['bim',1720,0,-1]])dan(id,x,1000+(i%2)*20,i>2||i===0?1.35:1.55,{pose:'ngoi',dir:d,c:PHI(i),seed:i,bung:0,look:[.8,.4],smile:.7,mood:.4*k});
    glow(960,820,lerp(200,560,k),VANG,.35+.4*k);oval(960,960,250,46,'#c8443a');oval(960,952,210,32,'#e8743a');dan('be',960,946,lerp(1.4,1.75,k),{pose:'ngoi',c:{...PHI(0),ao:'#ffd34d',vien:'#e0404a'},bung:k,smile:1,open:.3+.3*abs(sin(t*4)),look:[0,-.2],lh:[-92,-96+22*sin(t*6)],rh:[92,-96-22*sin(t*6)],ria:0});if(k>0)for(let i=0;i<8;i++){const A=i/8*TAU+t*.2;line(960+cos(A)*330,740+sin(A)*270,960+cos(A)*(370+20*sin(t*4+i)),740+sin(A)*(306+16*sin(t*4+i)),VANG,10)}done();vignette(.45,'#1a0a24')}},
'khac-chu'(s){const a=s.at('It was a different')-.35,b=s.at('Around the world')-.4,t=s.t;
  if(t<a){// sợi chỉ họ hàng căng giữa hai người, rồi đứt
    const v=t-s.at('no cousin')-.1,n=v>0?1:0,k=smooth(v/.5);camera(960,540,lerp(1.12,1.02,smooth(t/2)));const nua=(d,p)=>{g.save();g.beginPath();g.rect(d<0?-100:960,-100,1060,1300);g.clip();bg(...p.sky);trangKhac(d<0?330:1600,230,90,p.trang);doiKhau(700,p.xa,{amp:36,n:3});datNen(p,810,300,{});g.restore()};nua(-1,GIO.toi);nua(1,GIO.phi);nhaDat(170,820,.8,{key:'kc'});keoCay(1770,830,.72,'#4a2038','#7a7a3a');line(960,-100,960,1200,KEM,12);
    const sw=6*sin(t*20)*(1-n);if(!n)curve(640,790,960,740+sw,1290,790,'#ff5a7a',14);else{curve(640,790,lerp(800,660,k),lerp(780,900,k),lerp(960,700,k),lerp(740,990,k),'#ff5a7a',14);curve(1290,790,lerp(1120,1270,k),lerp(780,900,k),lerp(960,1230,k),lerp(740,990,k),'#ff5a7a',14);burst(960,740,v,{n:14,r:240,c:['#ff5a7a',KEM],size:11,dur:.6})}
    dan('la',500,1010,1.9,{bung:1,look:[.9,0],smile:n?.1:.8,mood:n?.8:0,rh:[74,-116]});dan('be',1430,1010,1.75,{dir:-1,c:{...PHI(0),ao:'#ffd34d',vien:'#e0404a'},bung:1,look:[.9,-.1],smile:n?.2:.9,mood:n?.8:0,rh:[80,-122],seed:3});done();vignette(.3,'#1a1030')}
  else if(t<b){// cận cần gạt: hai chữ khác nhau, cùng một công tắc
    const u=t-a,k=s.on('on the same switch',.5,.2,outBack);bg('#123b46','#1f6a6a','#4aa58c');camera(960,lerp(470,560,smooth(u/2.6)),lerp(1.2,1,smooth(u/2)));adn(270,120,t*90,{});glow(960,640,560,'#ffd35a',.25+.5*k);box(-200,900,2400,400,'#0f2f3a');rang(-200,2200,900,30,50,'#0f2f3a');congTac(960,900,2.1,k,{rung:k>0&&k<1?1:0});
    for(const [L,d,c]of[['T',-1,'#ff5a9a'],['C',1,'#ffb03a']]){const j=outBack((u-.1-(d>0?.45:0))/.5),y=lerp(-200,470,j)+10*sin(t*3+d),x=960+d*560;line(x,y+110,960+d*210,850,alpha(KEM,.9*k),12);oChu(x,y,150,L,{sang:.5});if(k>.3)for(let i=0;i<4;i++){const q=frac(t*1.3+i/4);dot(lerp(x,960+d*210,q),lerp(y+110,850,q),12,c)}}done();vignette(.35,'#08222c')}
  else{// ba nơi, ba lần, ba công tắc
    const c=s.at('three separate')-.9,P=[['la',GIO.toi,'T',null],['be',GIO.phi,'C',PHI(0)],['ba',{...GIO.phi,sky:['#1f3a6a','#3a7aa0','#f0c88a'],dat:'#e9b56a',xa:'#c98a5a',trang:'#fff3cf'},'G',{da:'#c98058',toc:'#2b1622',khan:'#fffaf0',ao:'#fffaf0',vien:'#2f8f86',quan:'#8a6a4a'}]];
    P.forEach(([id,p,L,cc],i)=>{const v=outCubic((t-b-i*.07)/.4),h=s.t-c-i*.38,on=h>0?outBack(clamp(h/.35)):0,x0=i*640;g.save();g.beginPath();g.rect(x0,0,640,1080);g.clip();g.translate(0,(i%2?-1:1)*(1-v)*1100);g.save();g.translate(x0-640,0);bg(...p.sky);for(let q=0;q<9;q++)xoan(700+(q%3)*250,120+floor(q/3)*210,64,alpha('#ffffff',.14),10,2.3,q+t*.1);doiKhau(760,p.xa,{amp:26,wl:200,ph:i*2,n:3});box(-60,860,2100,300,p.dat);rang(600,1330,866,22,18,lite(p.dat,.18));g.restore();const cx=x0+320;if(on>0){glow(cx,560,420,VANG,.55*min(1,on));if(h<.6)shock(cx,560,h,{r:300,c:KEM,dur:.5,w:20})}dan(id,cx-70,870,1.45,{c:cc||{},seed:i,bung:min(1,max(0,on)),smile:on>.5?1:.3,open:on>.5?.3:0,look:[.6,.6],lh:on>.5?[-90,-150]:[-74,-32],rh:[104,lerp(-60,-30,min(1,on))]});congTac(cx+110,1010,.86,on,{rung:h>0&&h<.3?1:0});at(cx,lerp(-140,190,outBack((t-b-.25-i*.15)/.5)),.08*sin(t*2+i));oChu(0,0,96,L,{qa:t-b>.75+i*.15,sang:.3+.4*min(1,on)});done();g.restore()});
    for(const x of[640,1280])box(x-7,0,14,1080,KEM);vignette(.28,'#1a1030')}},
'mong-co'(s){const a=s.at('People there')-.4,b=s.at('and the odd')-.35,t=s.t,p=GIO.thao;
  if(t<a){// phi ngựa qua thảo nguyên
    const dx=t*820,h=smooth((t-1.6)/1.6);camera(lerp(1060,900,h),lerp(700,560,h),lerp(1.5,1,h));bg(...p.sky);trangKhac(1500,220,96,p.trang);clouds(5,{c:'#ffffff',y0:120,y1:400,s:1.1,seed:3,a:.8,sp:.01});doiKhau(600,'#a9d6d0',{amp:70,wl:300,dx:dx*.05,n:2});doiKhau(690,p.xa2,{amp:50,dx:dx*.14,n:3});for(let i=0;i<4;i++){const x=i*900+500-dx*.45;if(x>-400&&x<2300)leu(x,820,.62)}for(let i=0;i<14;i++){const x=dem(i*170-dx*.6,2500)-250;cuu(x,860+20*rand(i),.55+.1*rand(i+2),{seed:i,dir:i%2?1:-1,an:.5+.5*sin(t*2+i)})}datNen(p,840,dx,{});
    for(const [x,y,sc,i,c]of[[420,930,.95,1,'#e9d3b0'],[1420,940,1,2,'#5a3a3a'],[900,1010,1.55,0,'#9a5a34']])ngua(x+30*sin(t*1.3+i),y,sc,{chay:1,seed:i*1.7,c,nguoi(){dan(['hoi','ba','xoan'][i],-2,-222,.92,{pose:'ngoi',bong:0,c:MONG(i),seed:i,look:[.8,0],smile:.9,open:i?0:.4,lean:.12,rh:[96,-86],lh:[40,-90],lhT:1});line(94,-300,190,-290,'#4a2430',7)}});
    for(let i=0;i<9;i++){const u=frac(t*2+i/9);g.save();fade((1-u)*.7);dot(760-420*u-i*20,1010-60*u,16+40*u,'#d9e6a0');g.restore()}done();vignette(.24,p.toi)}
  else if(t<b){// cùng một căn lều, trời quay vùn vụt qua năm nghìn năm
    const u=t-a,q=u*2.4,nt=.5+.5*cos(q*TAU*.5),mua=floor(q)%4,nn=[p.dat,'#e0a84a','#e6eef4','#9ac860'][mua];camera(960,lerp(560,600,smooth(u/3)),lerp(1.02,1.22,smooth(u/3.4)));bg(mix('#1a2a5a','#5fb8e0',nt),mix('#3a4a8a','#a9e2ee',nt),mix('#8a6a9a','#fff3cf',nt));if(nt<.7)stars({n:50,seed:5,a:1-nt});for(const d of[0,1]){const A=q*PI*.5*1+d*PI-PI*.1,x=960-cos(A)*980,y=760-sin(A)*640;if(sin(A)>-.1){glow(x,y,240,d?'#e9f3ff':'#ffe08a',.6);dot(x,y,d?70:94,d?'#f0f4ff':'#ffe08a');xoan(x,y,d?46:60,alpha('#d9a46a',.4),8,2.2)}}doiKhau(690,mix('#4a5a8a','#8fc8b8',nt),{amp:60,n:3});box(-100,820,2200,500,mix(dark(nn,.4),nn,nt));leu(960,870,1.25,{den:1-nt});
      // vắt sữa ngựa, cừu, bò trước lều, đời này nối đời kia
      const e=floor(q*1.3)%4;ngua(1500,980,1.02,{dir:-1,c:['#9a5a34','#e9d3b0','#5a3a3a','#c98a5a'][e]});dan(['ba','hoi','bim','xoan'][e],1330,1010,1.05,{pose:'ngoi',c:MONG(e),dir:1,seed:e,look:[.7,.5],rh:[92,-60+18*sin(t*11)],lh:[60,-50-18*sin(t*11)],smile:.6});coc(1450,1030,.72,{k:2,sua:.8});for(let i=0;i<3;i++)cuu(330+i*170,980+30*(i%2),1.05,{seed:i+e,an:.5+.5*sin(t*3+i)});dan(['xoan','bim','hoi','ba'][e],720,985,1.02,{c:MONG(e+1),seed:e+2,rh:[84,-90],cam(){coc(0,36,.6,{k:2,sua:.7})},smile:.8});if(mua===2)for(let i=0;i<40;i++)dot(frac(rand(i)+t*.1)*2100-60,frac(rand(i+7)+t*.5)*1100,6,'#ffffff');done();vignette(.3,p.toi)}
  else{// nhìn dọc cả đoàn người: đèn bụng tắt gần hết, một đốm sáng xa
    const u=t-b,k=smooth(u/2.4);bg('#1d2f63','#4a5a9a','#c98aa8','#ffd0a0');stars({n:70,seed:8,a:.7});camera(lerp(760,1090,k),lerp(600,590,k),lerp(1.3,1.18,k));doiKhau(620,'#4a5a8a',{amp:60,n:2});doiKhau(700,'#3a5a6a',{amp:36,n:2});leu(330,800,.8,{den:1});leu(1590,790,.66,{den:1});box(-300,790,2600,600,'#2f5a4a');const N=[];for(let r=0;r<4;r++)for(let i=0;i<8+r*-1;i++)N.push([r,i]);N.forEach(([r,i])=>{const sc=[.78,1,1.28,1.65][r],y=850+[0,55,120,215][r],x=[150,160,120,130][r]+i*[230,250,290,330][r],la=r===2&&i===4,on=la?smooth((u-.5)/.4):0;if(r===3&&abs(x-1290)<210)return;if(la)glow(x,y-130*sc,260,VANG,.8*on);dan(['ba','hoi','bim','xoan','rau','be'][(i*2+r)%6],x,y,sc,{c:MONG(i+r),seed:i+r*3,bung:on,smile:la?.9:.5,look:[clamp((1410-x)/500,-.8,.8)*on,.05]})});done();vignette(.4,'#0c1a30')}},
'tui-da'(s){const a=s.at('In go milk')-.3,b=s.at('Out comes')-.35,t=s.t;
  const CL=['#b6e34f','#ff9f5a','#c79bff'];
  if(t<a){// túi da treo ở cửa lều, to như một ông bụng phệ
    const k=smooth(t/1.6);camera(lerp(960,980,k),lerp(520,560,k),lerp(1.35,1.06,k));bg('#7a2f3a','#c8604a','#f0a868');for(let i=0;i<15;i++){line(-200+i*170,-100,200+i*170,1100,'#a84a42',12);line(200+i*170,-100,-200+i*170,1100,'#b8564a',12)}for(let i=0;i<9;i++)xoan(80+i*230,80,44,'#ffd34d',9,2,i%2?PI:0);box(-200,960,2400,300,'#5a2438');line(620,-60,900,250,'#e0a468',14);line(1300,-60,1020,250,'#e0a468',14);line(560,130,1360,130,'#4e2418',30);tuiDa(960,640,1.32,{tron:1,rot:.05*sin(t*2.6),phong:sin(t*4)});at(960,560,.05*sin(t*2.6));eyes(0,-10,40,{gap:3.2,look:[.5*sin(t*1.7),.1],bc:'#4e2418'});mouth(0,90,110,{smile:.8,c:'#4e2418'});done();dan('hoi',330,1010,1.75,{c:MONG(0),look:[.8,-.1],smile:1,rh:[112,-132+10*sin(t*6)]});dan('ba',1640,1010,1.7,{dir:-1,c:MONG(1),look:[.8,-.1],smile:.9,seed:3,rh:[96,-120]});done();vignette(.3,'#2a1020')}
  else if(t<b){// cắt ngang: sữa và vi khuẩn vào, đường bị ăn
    const u=t-a,m=clamp((u-.1)/.9),an=clamp((u-1.1)/(b-a-1.2));camera(960,lerp(420,570,smooth(u/1)),lerp(1.05,1.2,smooth(u/2)));bg('#4a1d33','#8a3a42','#c8604a');for(let i=0;i<9;i++)xoan(100+i*220,180+640*(i%2),90,alpha('#ffd34d',.12),14,2.4,i+t*.1);
    if(u<1.35){const q=1-smooth((u-1)/.3);path(`M${960-26*q}-100H${960+26*q}L${960+20*q} 560H${960-20*q}Z`,'#fffaf0')}
    tuiDa(960,700,1.62,{cat:1,phong:sin(t*4),ve(){box(-260,-300,520,400,'#3a1624');const y=lerp(60,-168,m);g.beginPath();g.moveTo(-260,100);for(let x=-260;x<=260;x+=20)g.lineTo(x,y+9*sin(x/40+t*4));g.lineTo(260,100);g.closePath();fill('#fff3dc');for(let i=0;i<11;i++){const x=-170+34*i+10*sin(t*2+i),yy=lerp(y+40,30,rand(i+2))+6*sin(t*3+i),e=clamp(an*14-i);if(m>.6&&e<1)cap(x,yy,.24*(1-e),{rot:.4*sin(t+i),seed:i,day:1})}}});
    for(let i=0;i<5;i++){const v=u-.45-i*.13;if(v<0)continue;const f=clamp(v/.6),x=[-190,-90,10,110,200][i]+960+(v>.6?34*sin(t*1.7+i*2):0),y=lerp(-80,[590,680,560,690,610][i],inCubic(f))+(v>.6?16*sin(t*2.6+i):0);khuan(x,y+56,.95*(1+.16*an),{c:CL[i%3],seed:i,open:f<1?.6:.25+.6*abs(sin(t*8+i)),nhay:0,rot:.25*sin(t*2+i),look:[.5*sin(t+i),.3],smile:1})}for(let i=0;i<7;i++){const w=frac(t*.6+i/7);bongKhi(800+i*54,640-200*w,16*sin(w*PI)*an,{seed:i})}
    done();vignette(.35,'#2a1020')}
  else{// rót ra bát, nếm, chua nhăn mặt rồi cười
    const u=t-b,r=smooth(u/.4),c=u-1.75,no=smooth((u-3)/.4);camera(lerp(930,1040,smooth((u-1.2)/.8)),560,lerp(1.02,1.2,smooth((u-1.2)/.8)));bg('#7a2f3a','#d2704a','#f6c07a');for(let i=0;i<9;i++)xoan(80+i*230,90,44,'#ffd34d',9,2,i%2?PI:0);for(let i=0;i<15;i++){line(-200+i*170,170,60+i*170,900,'#b8564a',10);line(60+i*170,170,-200+i*170,900,'#c0604c',10)}box(-200,880,2400,400,'#5a2438');box(-200,880,2400,16,'#8a3a4a');
    tuiDa(lerp(-300,420,r),430,1.02,{rot:1.95+.05*sin(t*3)});const chay=u>.35&&u<1.7?1:0;if(chay)path(`M760 566Q852 566 862 ${800}H820Q812 620 750 610Z`,'#fff0cf');
    softShadow(840,900,190,26,.45);path('M650 744H1030Q1010 900 900 904H780Q670 900 650 744Z','#2f6fb0');for(let i=0;i<6;i++)xoan(696+i*58,806,19,'#ffd34d',6,1.8);oval(840,744,190,34,'#1f4a80');oval(840,748,lerp(60,168,smooth((u-.4)/1)),26,'#fff0cf');for(let i=0;i<3;i++){const w=frac(t*.7+i/3);g.save();fade((1-w)*.6);curve(770+i*70,700-w*90,790+i*70,680-w*90,770+i*70,660-w*90,'#fff0cf',8);g.restore()}cap(800,738,.26,{seed:2,rot:.3*sin(t*2)});
    dan('hoi',1370,1080,2.2,{dir:-1,c:MONG(0),look:c>0&&!no?[0,0]:[.8,.4],shut:c>.1&&no<.5?1:undefined,mood:c>.1&&no<.5?1:0,smile:c>.1&&no<.5?-.9:1,open:no*.5,nod:c>0&&no<.5?.07*sin(t*32):-.05,rh:[lerp(98,86,smooth((u-1.2)/.4)),lerp(-90,-156,smooth((u-1.2)/.4))*(1-no)+no*-70],cam(){at(0,10,-.5*smooth((u-1.2)/.4)*(1-no));path('M-46-26H46Q40 26 0 28Q-40 26-46-26Z','#2f6fb0');oval(0,-26,46,11,'#fff0cf');done()}});if(no>0)for(let i=0;i<4;i++)spark(1240+cos(i*1.6+t)*250,520+sin(i*1.6+t)*170,16*no,'#fff3dc');done();vignette(.3,'#2a1020')}},
'hai-cach'(s){const a=s.at('Change the body')-.3,b=s.at('or change')-.3,c=s.at('One takes')-.4,d=s.at('The other takes')-.4,t=s.t,ka=smooth((t-a)/.4),kb=smooth((t-b)/.4),kc=smooth((t-c)/.5)*(1-smooth((t-d)/.4)),kd=smooth((t-d)/.5),X=lerp(lerp(960,1500,kc),lerp(960,560,kd),t>d?1:0)+(t<=d?0:0),x=t<d?lerp(960,1560,smooth((t-c)/.6)):lerp(1560,700,inOut((t-d)/.6));
  // nửa phải: thảo nguyên và cái túi
  const p=GIO.thao,q=GIO.toi;bg(...p.sky);trangKhac(1640,190,80,p.trang);doiKhau(650,p.xa,{amp:46,n:3});doiKhau(740,p.xa2,{amp:30,n:3});const rx=lerp(1440,1280,kd);leu(rx+430,830,.8);box(-100,820,2200,400,p.dat);for(let i=0;i<5;i++)cuu(1000+i*230-t*10,880,.6,{seed:i,an:.5+.5*sin(t*2+i)});dan('hoi',rx-90,1020,lerp(1.72,1.9,kd),{c:MONG(0),look:kd>.4?[-.8,0]:[.6,.2],smile:1,bung:kb>.1?0:null,rh:[126,-126],lh:kb<.05?[-104,-118-30*abs(sin(t*2.2))]:[-84,-40],camT:kb<.05?()=>coc(0,34,.6,{k:2,sua:.8}):undefined,lhT:kb<.05?1:0});tuiDa(rx+210,lerp(800,790,kd),.86*(.4+.6*max(.4,kb))*(1+.12*kd),{rot:.1*sin(t*2.4),phong:sin(t*4)});if(kd>0)for(let i=0;i<8;i++){const A=i/8*TAU+t*.25;line(rx+210+cos(A)*270,690+sin(A)*270,rx+210+cos(A)*(310+16*sin(t*4+i)),690+sin(A)*(310+16*sin(t*4+i)),'#ffd34d',10*kd)}
  // nửa trái: làng, công tắc trong thân, và cái giá phải trả
  g.save();g.beginPath();poly2([[-10,-10],[x+50,-10],[x-50,1090],[-10,1090]]);g.clip();bg(...q.sky);if(q.sao)stars({n:60,seed:3,a:.8});trangKhac(300,200,96,q.trang);doiKhau(660,q.xa,{amp:46,n:3});doiKhau(740,q.xa2,{amp:36,ph:2,n:3});nhaDat(140,830,.85,{key:'hc'});nhaDat(1330,830,.8,{key:'hc',v:1});box(-100,824,2200,400,q.dat);
    if(kc>0){dim(.62*kc,'#0a0610');for(let i=0;i<9;i++){const xx=130+i*165,w=1-smooth((t-c-1.5-dem(i*4,9)*.17)/.35);if(i===3)continue;g.save();fade(kc*w);dan(['ba','rau','bim','hoi','xoan','be'][i%6],xx,930,1.2,{c:{da:'#4a3a48',toc:'#33263a',ao:'#3f3244',vien:'#54425a',quan:'#2a1f30',khan:'#54425a'},seed:i,mood:1,smile:-.4,look:[0,.4],bung:0,bong:0});g.restore()}for(let i=0;i<5;i++)line(100+i*370,-20,100+i*370+16*sin(t*2+i),0,'#000',1);tro(22,{a:.6*kc})}
    const lx=lerp(lerp(500,625,kc),430,kd);glow(lx,840,320,VANG,.3+.4*ka);if(ka>0&&kc<.5&&kd<.5){oChu(lx+260,lerp(560,520,ka)+12*sin(t*3),96*ka,'T',{sang:.5,lat:cos(max(0,1-(t-a)/.7)*PI*2)})}dan('la',lx,1010,1.85,{bung:ka,look:kd>.5?[1,.05]:ka>.5&&kc<.5?[.8,-.5]:[.2,.2],mood:kc>.5?.9:kd>.5?.6:0,smile:kc>.4?-.2:kd>.5?-.15:.8,shut:kd>.5&&frac((t-d)*.7)>.86?1:undefined,lean:.1*kd,seed:1,rh:ka<.05?[104,-118-30*abs(sin(t*2.2))]:kd>.5?[112,-60]:undefined,cam:ka<.05?()=>coc(0,34,.6,{sua:.8,rot:.1*sin(t*4)}):undefined});g.restore();
  line(x+50,-10,x-50,1090,KEM,18);vignette(.3,'#1a1030')},
});

// ==== src/60-cocban.js
// ===== CHƯƠNG 7: chiếc cốc tới bàn của bạn, rồi trở về đêm đầu tiên
KZ.enter({'coc-toi':{type:'push',dir:'up',len:.6},'ban-an-nay':{type:'cut'},'tho-hop':{type:'wipe',dir:'left',len:.55},'khong-ai-hong':{type:'fade',len:.5},'ket':{type:'iris',x:960,y:600,len:.8}});
const NAY=[{id:'bim',ao:'#ee5a4a',quan:'#33598a'},{id:'xoan',ao:'#2f8fa0',quan:'#4a3a6a'},{id:'la',ao:'#ffc95c',quan:'#35698a'}];
function hopSua(x,y,s,o={}){const {rot=0,cat=0,ve}=o;at(x,y,rot,s);softShadow(0,6,130,18,.35);box(-105,-300,210,300,'#fffaf0',8);path('M45-300H105V0H45Z','#d9e6ea');path('M-105-300L-70-380H70L105-300Z','#35a0b0');path('M45-300L36-380H70L105-300Z','#24808f');box(-74,-412,148,36,'#fffaf0',6);if(cat){clip(()=>g.roundRect(-88,-284,176,268,14),()=>ve());g.beginPath();g.roundRect(-88,-284,176,268,14);pen('#35a0b0',9)}else{path('M-105-170Q-40-220 20-170T105-180V-60Q40-20-20-60T-105-50Z','#35a0b0');at(-10,-120);for(const d of[-1,1])curve(d*20,-40,d*52,-52,d*44,-88,'#5a2438',11);oval(0,-10,38,32,'#fffaf0');oval(0,10,26,16,'#ffb3a0');dot(-14,-16,5,NAU);dot(14,-16,5,NAU);done()}done()}
function banNay(y,c='#c9834f'){box(-200,y,2400,40,lite(c,.14),14);box(-200,y+40,2400,500,c);for(let i=0;i<10;i++)curve(-100+i*230,y+90+30*(i%3),60+i*230,y+76+30*(i%3),180+i*230,y+100+30*(i%3),dark(c,.12),5)}
function bepNay(o={}){const {toi=0}=o;bg(mix('#f6c98f','#4a3a63',toi),mix('#fbe2b4','#7a5a7a',toi),mix('#fff0d2','#a5707a',toi));for(let r=0;r<5;r++)for(let i=0;i<13;i++){g.save();fade(.28);xoan(i*170+(r%2)*85,60+r*130,38,mix('#e9a05f','#5a4270',toi),7,1.9,(i+r)%2?PI:0);g.restore()}box(1240,120,440,360,'#fffaf0',18);box(1262,142,396,316,mix('#8fdcf0','#1d2f63',toi),8);clip(()=>g.rect(1262,142,396,316),()=>{if(toi>.5)stars({n:20,seed:2,a:1});trangKhac(1560,230,42,'#fff3cf');for(let i=0;i<4;i++)box(1270+i*104,330+30*(i%2),84,200,mix('#8fb0c8','#33335f',toi),4)});line(1460,142,1460,458,'#fffaf0',14);for(const [x,h]of[[300,150],[420,110],[520,170]]){box(200,430,440,18,'#a5683d',5);path(`M${x-34} 430Q${x-56} ${430-h*.5} ${x-20} ${430-h}H${x+20}Q${x+56} ${430-h*.5} ${x+34} 430Z`,x===420?DAT:'#35a0b0');line(x-40,430-h*.45,x+40,430-h*.45,KEM,6)}}
KZ.film({
'coc-toi'(s){// một tòa tháp cắt ngang: mỗi tầng một thời, chiếc cốc được chuyền lên
  const b=s.at('all the way')-.3,t=s.t,F=5,FH=760,u=clamp((t-.75)/(b-.75+.4))*(F-1),i=min(F-2,floor(u)),f=clamp((u-i-.15)/.75),e=inOut(f),lv=i+e,cam=lv*FH,k=smooth((t-b-.3)/.9);
  const T5=[['#7a2f2a','#d9764f',0,'#5a2030'],['#1d5a5a','#5fb0a0',1,'#123f44'],['#5a3352','#d98a6a',2,'#3a1c3a'],['#33598a','#a9d7e6',4,'#1f3560'],['#f0b070','#fff0d2',4,'#c8553d']],ids=[['ba','rau'],['hoi','xoan'],['bim','hoi'],['rau','bim'],['xoan','la']],AO=[null,null,[{ao:'#7a4a34',vien:KEM},{ao:'#3a5a4a',vien:KEM}],[{ao:'#33335f',vien:'#ffffff'},{ao:'#b8455a',vien:'#ffffff'}],[{ao:'#2f8fa0'},{ao:'#ffc95c'}]];
  bg('#1a1030','#33204a','#5a3a5a');stars({n:60,seed:4,a:.8});camera(960,540,lerp(1.02,1.16,k));g.save();g.translate(0,cam);
  for(let j=0;j<F;j++){const y=980-j*FH;if(abs(y-cam*-1-0-540+cam*0)>9999)continue;const yy=y;if(yy+cam<-300||yy-FH+cam>1400)continue;const [c1,c2,kc,cd]=T5[j];box(150,yy-FH+44,1620,FH,vgrad(yy-FH,yy,c1,c2));for(let q=0;q<11;q++){g.save();fade(.22);xoan(230+q*150,yy-FH+160+90*(q%2),46,'#fff3dc',8,2.1,q);g.restore()}
    // đồ đạc của mỗi thời
    if(j===0){lua(1560,yy-14,.62);for(let q=0;q<3;q++)chum(290+q*0,yy-q*120,.8)}if(j===1){for(let q=0;q<3;q++){line(1500+q*70,yy,1500+q*70,yy-330,'#8a5320',10);path(`M${1488+q*70} ${yy-380}L${1500+q*70} ${yy-320}H${1476+q*70}Z`,'#ffd98a')}dot(320,yy-230,96,'#8a5320');dot(320,yy-230,82,'#d99a3e');ring(320,yy-230,54,'#8a5320',9)}if(j===2){for(let q=0;q<3;q++){box(240+(q%2)*60,yy-110-q*108,190,106,'#8a5230',26);for(const d of[24,76])line(246+(q%2)*60,yy-110-q*108+d,424+(q%2)*60,yy-110-q*108+d,'#4a2a35',9)}box(1470,yy-420,200,180,'#ffe0a0',10);line(1570,yy-420,1570,yy-240,'#5a2a35',12);line(1470,yy-330,1670,yy-330,'#5a2a35',12)}if(j===3){box(1440,yy-250,260,250,'#e9f3f6',8);for(let q=0;q<3;q++){box(1464+q*74,yy-226,58,96,'#8fc8dc',5);box(1476+q*74,yy-330,34,80,'#ffffff',6);box(1480+q*74,yy-318,26,64,'#fff6e4',4)}line(330,yy-690,330,yy-560,'#1f3560',8);path(`M270 ${yy-540}Q330 ${yy-600} 390 ${yy-540}Z`,'#ffd34d');glow(330,yy-520,200,'#ffe08a',.5)}if(j===4){box(1430,yy-520,270,520,'#fffaf0',22);line(1430,yy-330,1700,yy-330,'#d9e6ea',8);line(1460,yy-470,1460,yy-390,'#8a93a8',12);line(1460,yy-290,1460,yy-150,'#8a93a8',12);path(`M260 ${yy-450}H470V${yy-420}H260Z`,'#a5683d');for(let q=0;q<3;q++)coc(295+q*72,yy-452,.42,{k:q?4:0,sua:0})}
    if(j===F-1){const yt=yy-FH+44;box(1380,yt-250,110,200,'#8a3a35',6);for(let q=0;q<4;q++){const w=frac(t*.3+q/4);g.save();fade((1-w)*.5);dot(1435+30*sin(w*5+q),yt-270-w*200,24+40*w,'#fff0d2');g.restore()}poly([[70,yt+10],[960,yt-300],[1850,yt+10]],'#c8553d');for(let q=0;q<9;q++)xoan(330+q*158,yt-32,24,'#f4a27a',7,2);dot(960,yt-140,58,KEM);dot(960,yt-140,46,'#8fdcf0');line(914,yt-140,1006,yt-140,KEM,9);line(960,yt-186,960,yt-94,KEM,9)}
    box(110,yy,1700,48,cd);rang(110,1810,yy+48,-22,34,cd);box(840,yy-2,240,54,j?'#1a1030':cd);
    const gan=1-clamp(abs(lv-j)*1.6);for(const d of[-1,1]){const n=d<0?0:1,ac=AO[j]?AO[j][n]:{};const giu=(i===j&&f<.2)||(i+1===j&&f>.78)||(j===F-1&&lv>F-1.1),len=i===j&&f<.55;dan(ids[j][n],960+d*300,yy,1.62,{dir:-d,nay:j===4,c:ac,seed:j*2+n,look:[.7,len?-.9:i+1===j&&f<.8?.7:.1],smile:.9,open:len?.4:0,lean:i+1===j&&f<.8?.16:.04,rh:giu||len?[116,len?-168:-120]:i+1===j?[112,-60]:[84,-40]})}
    if(j===4){box(760,yy-150,400,28,'#c9834f',10);for(const d of[-1,1])line(960+d*150,yy-126,960+d*170,yy,'#8a5230',18)}}
  // chiếc cốc bay qua lỗ sàn
  const y0=980-i*FH-(i===4?150:190),y1=980-(i+1)*FH-(i+1===4?150:190),cy=lerp(y0,y1,e)-60*sin(f*PI),kk=T5[f>.5?i+1:i][2];glow(960,cy-60,230,VANG,.5);if(f>.05&&f<.95)for(let q=0;q<4;q++){const w=q/4;dot(930+q*20+8*sin(t*20+q),cy+30+50*w*4*sin(f*PI),12*(1-w),'#fffaf0')}coc(960,cy,1.35,{k:kk,sua:.82,rot:.25*sin(f*TAU),sang:.3});g.restore();
  for(const xx of[110,1770])box(xx,-100,60,1300,'#3a2040');done();vignette(.32,'#1a1030')},
'ban-an-nay'(s){const a=s.at('Two workshops')-.4,b=s.at('From the outside')-.35,t=s.t;
  if(t<a){// từ trên xuống: cái bàn tròn, ba cốc khác nhau
    camera(960,540,lerp(1.5,1.06,outCubic(t/1.6)),.09*t-.1);bg('#e9a05f');for(let r=-2;r<9;r++)for(let i=-3;i<14;i++)box(i*190+(r%2)*95,r*170,182,162,(i+r)%2?'#e09352':'#eeac6c',6);softShadow(980,580,470,440,.35);dot(960,540,430,'#8a4a34');dot(960,540,414,'#c9834f');for(let i=0;i<4;i++)ring(960,540,110+i*84,'#b8733f',6);const V=[['bim',-PI/2],['xoan',PI*.17],['la',PI*.83]];V.forEach(([id,A],i)=>{const x=960+cos(A)*510,y=540+sin(A)*470;dauTren(id,x,y,A-PI/2,2,{c:{ao:NAY[i].ao,vien:KEM},tay:.75+.2*sin(t*2+i)});const cx=960+cos(A)*255,cy=540+sin(A)*235;softShadow(cx+10,cy+14,74,66,.35);if(i===0){dot(cx,cy,66,'#d9f3f8');dot(cx,cy,54,'#fffaf0')}else if(i===1){dot(cx,cy,84,'#35a0b0');dot(cx,cy,70,'#fff0cf');xoan(cx,cy,44,'#ee5a7a',10,2,t);}else{dot(cx,cy,64,'#ee5a4a');dot(cx,cy,52,'#a5522c');curve(cx+60,cy-20,cx+108,cy,cx+60,cy+22,'#ee5a4a',16);const w=frac(t*.6);g.save();fade(1-w);ring(cx,cy,10+36*w,'#d98a5a',4);g.restore()}});dot(960,540,66,'#fffaf0');for(let i=0;i<5;i++){const A=i*1.26;oval(960+cos(A)*26,540+sin(A)*26,24,18,['#ffc95c','#ff9f5a','#d9a05a'][i%3],A)}done();vignette(.25,'#5a2a35')}
  else{const u=t-a,x=smooth((t-b)/.5),z=lerp(1.02,1.28,smooth((t-b)/2.6));camera(lerp(960,960+260*sin((t-b)*1.2)*x,x),lerp(560,520,x),z);bepNay();const D=[[380,'bim',0],[960,'xoan',0],[1540,'la',1]],on=[1,1,1];
    D.forEach(([X,id,o],i)=>{const tat=o?1:1-smooth((u-.75-i*.45)/.35),mo=smooth((u-.05-i*.12)/.35)*(1-x),y=820,sc=2.25;if(o&&x<1)glow(X,660,360,VANG,.5*(1-x));dan(id,X,y,sc,{pose:'ngoi',nay:1,c:{ao:NAY[i].ao,quan:NAY[i].quan,vien:KEM},seed:i*2,bung:mo>.05?tat:null,look:x>.5?[.8*sin((t-b)*2.4+i*2),0]:[0,mo>.3?.6:0],smile:.85,mood:x>.5?.5:0,lh:[-90,-10],rh:[78,-46]});});
    banNay(840);hopSua(-1000,0,1);D.forEach(([X],i)=>{i===0?coc(X+175,846,1.15,{k:4,sua:.8}):i===1?(()=>{at(X+190,846);path('M-84-90H84Q76 0 30 4H-30Q-76 0-84-90Z','#35a0b0');oval(0,-90,84,18,'#fff0cf');done()})():coc(X+160,846,1.05,{k:5,sua:0})});done();vignette(.25,'#5a2a35')}},
'tho-hop'(s){const a=s.at('Factories')-.35,b=s.at('so the snipping')-.35,c=s.at('before you pour')-.35,t=s.t;
  if(t<b){// dây chuyền: cần cẩu thả thợ vào hộp
    const h=s.at('right inside')-.1,z=smooth((t-h)/1),dx=min(t,h-.3)*150;bg('#1f6a7a','#4ab0b0','#bfeccb');for(let i=0;i<7;i++){box(dem(i*340-dx*.2,2380)-300,90,220,300,'#2a8090',14);box(dem(i*340-dx*.2,2380)-280,110,180,260,'#8fdcd8',10)}camera(960,lerp(540,650,z),lerp(1,1.62,z));for(let i=0;i<5;i++){at(200+i*420,60,t*(i%2?1:-1)*.8);for(let q=0;q<8;q++){at(0,0,q/8*TAU);box(-14,-86,28,40,'#ffc95c',5);done()}dot(0,0,62,'#ffc95c');dot(0,0,26,'#1f6a7a');done()}
    // các bác thợ xếp hàng trên cầu, chờ tới lượt nhảy
    {const w=smooth((t-s.at('There is even')-.2)/.5);box(-300,392,1130,20,'#33425f',8);for(let i=0;i<8;i++)line(-260+i*150,412,-260+i*150,470,'#33425f',10);for(let i=0;i<6;i++){const x=700-i*165-lerp(900,0,smooth(t/2.2))-(t>h?0:0);tho(x,394,.86,{di:t<2.2?1:0,seed:i,cat:.3+.3*sin(t*6+i),sang:1,look:[.8,.2],smile:1,nh:t>2.2?18*abs(sin(t*5+i)):0})}}
    box(-300,880,2600,64,'#33425f',30);for(let i=0;i<17;i++){at(dem(i*140-dx,2380)-240,912,-dx*.03);dot(0,0,24,'#8a93a8');line(-18,0,18,0,'#33425f',6);done()}box(-300,944,2600,400,'#17505f');rang(-300,2300,950,-26,50,'#ffc95c');
    const f=t<h?frac((dx+0)/460):0,n0=floor(dx/460);for(let i=-3;i<5;i++){const X=960+i*460-dem(dx,460)+dem((h-.3)*150,460);const giua=abs(X-960)<20&&t>h-.4;if(giua){const dr=clamp((t-h)/.45),y=lerp(300,820,inCubic(dr));hopSua(X,880,1.35,{cat:1,ve(){box(-100,-300,200,300,'#e6f6f4');box(-100,-196+6*sin(t*3),200,220,'#fffaf0');for(let q=0;q<4;q++)cap(-58+q*38,-60-50*(q%2)+6*sin(t*2+q),.24,{seed:q,rot:.4*sin(t+q)})}});if(t<h+.02||dr<1)tho(X,y,.92,{cat:.3+.5*sin(t*9),seed:2,sang:1,open:.5,nh:0});else tho(X-10,862,.92,{cat:.5+.5*sin(t*11),seed:2,sang:1,smile:1});if(dr>=1){const v=t-h-.45;if(v<.6)for(let q=0;q<8;q++)dot(X+cos(q)*160*v*2,700-280*sin(clamp(v/.6)*PI)*rand(q+1),12*(1-v/.6)+3,'#fffaf0')}line(X,-100,X,lerp(130,60,smooth((t-h)/.4)),'#33425f',16);at(X,lerp(130,60,smooth((t-h)/.4)));for(const d of[-1,1])curve(0,0,d*(70+30*clamp(t-h+.2)*3),30,d*(34+60*smooth((t-h+.15)/.2)),100,'#ffc95c',18);done()}else hopSua(X,880,1.12,{rot:.012*sin(t*20+i)})}done();vignette(.28,'#0c3a48')}
  else if(t<c){// trong hộp: thợ cắt liên tục
    const u=t-b;camera(960+30*sin(u),lerp(560,540,u/2),lerp(1.12,1,smooth(u/1.4)));bg('#d9f0ee','#f3fbf6','#fffaf0');for(let i=0;i<8;i++)box(-100+i*280,-100,18,1300,'#c6e4e4');poly([[-100,-100],[960,130],[2020,-100]],'#35a0b0');box(-200,850,2400,400,'#fff3dc');for(let i=0;i<12;i++)oval(80+i*170,900+50*rand(i),60,9,'#e9d9b8');for(let i=0;i<3;i++){const X=330+i*630,w=frac(t*1.1+i*.33),cut=w>.5;tho(X-130,880,2.15,{cat:cut?.05:.55,seed:i,sang:1,smile:1,look:[.7,.1],met:0});const m=clamp((w-.5)/.5);cap(X+100,700+(cut?0:lerp(-120,0,smooth(w/.4))),1.15,{mo:cut?m*1.3:0,seed:i,open:cut?.4:.1});if(cut&&m<.4)burst(X+100,700,m*.7,{n:8,r:130,c:[VANG,'#ff7fa6'],size:9,dur:.4})}for(let i=0;i<14;i++){const X=dem(i*170+t*160,2300)-160;duong(X,1000+20*(i%2)-abs(sin(t*4+i))*24,40,i%2,{seed:i,rot:.2*sin(t*3+i)})}done();vignette(.2,'#35a0b0')}
  else{const u=t-c,r=outBack(clamp(u/.45));camera(960,560,lerp(1.02,1.14,smooth(u/1.8)));bepNay();banNay(850);const X=lerp(500,700,r);hopSua(X,560,1.35,{rot:1.05*r});if(u>.3){path('M1090 420Q1180 430 1190 560V800H1146V580Q1140 480 1078 470Z','#fffaf0');}coc(1180,870,2.1,{k:4,sua:clamp((u-.4)/1.1)*.85,sang:.2});const m=clamp((u-.5)/.8);for(let i=0;i<6;i++)if(m>i/7)duong(1110+i*28,850-22*(i%3)-150*m*(i%2?.5:.9)+5*sin(t*4+i),19,i%2,{seed:i});done();vignette(.25,'#5a2a35')}},
'khong-ai-hong'(s){const a=s.at('For two')-.35,b=s.at('For the third')-.35,c=s.at('survived')-.3,t=s.t;
  if(t<a){// lướt ngang ba khuôn mặt rất gần
    const u=smooth(t/(a+.2));camera(lerp(620,1300,u),560,1.3);bepNay({toi:.0});[[380,'bim'],[960,'xoan'],[1540,'la']].forEach(([X,id],i)=>dan(id,X,1190,3,{pose:'ngoi',nay:1,c:{ao:NAY[i].ao,quan:NAY[i].quan,vien:KEM},seed:i*2,look:[.5*sin(t*1.4+i),0],smile:1,open:i===1?.4*abs(sin(t*7)):.1,nod:.04*sin(t*2+i)}));done();vignette(.3,'#5a2a35')}
  else if(t<b){// hai cái bụng: thợ tự tắt đèn, đắp chăn, đúng giờ
    const u=t-a,k=smooth((t-s.at('went out')+.35)/.7);camera(960,540,lerp(1.05,1.14,smooth(u/3)));bg('#ee5a4a');box(960,-100,1100,1400,'#2f8fa0');for(let i=0;i<16;i++){line(-60+i*66,-100,-60+i*66,1200,'#e04c42',5);line(980+i*66,-100,980+i*66,1200,'#28808f',5)}box(948,-100,24,1400,KEM);
    for(const [X,i]of[[470,0],[1450,1]]){const K=clamp(k*1.15-i*.15),R=372,y=550;glow(X,y,560,VANG,.45*(1-K));dot(X+10,y+18,R+22,'#2a142055');dot(X,y,R+20,KEM);clip(()=>g.arc(X,y,R,0,TAU),()=>{box(X-R,y-R,2*R,2*R,mix('#ff9f8c','#43305f',K));for(let q=0;q<4;q++)longMao(X-330+q*220,y+R+40,170,420+60*(q%2),mix('#ff7f7a','#6a4a80',K),1-K*.6,{seed:q+i,vach:0});box(X-R,y+190,2*R,300,mix('#c8553d','#33204a',K));den(X+140,y-R-20,1.25,1-K,{seed:i});
        // giường và thợ già
        const nam=K>.55;if(!nam)tho(X-70,y+196,1.75,{cat:.1,keoCo:0,rau:1,sang:1-K*.4,seed:i,met:.4,shut:0,smile:.8,look:[.6,-.6],rh:[lerp(80,110,K),lerp(-90,-170,K)]});else{box(X-230,y+120,430,70,'#8a5a80',18);box(X-244,y+40,30,160,'#5a3a63',8);oval(X-150,y+104,80,34,'#fffaf0');at(X+70,y+128,-PI/2+.06,1);tho(0,0,1.35,{keoCo:0,rau:1,sang:.75,seed:i,met:1,smile:.8,cat:.1});done();path(`M${X-62} ${y+190}Q${X-56} ${y+30+6*sin(t*2)} ${X+70} ${y+34+6*sin(t*2)}Q${X+200} ${y+60} ${X+206} ${y+190}Z`,i?'#2f8fa0':'#ee7a5a');for(let q=0;q<3;q++)xoan(X-4+q*72,y+130,20,KEM,6,1.8);for(let q=0;q<3;q++){const w=frac(t*.45+q/3);g.save();fade(sin(w*PI));xoan(X-90+70*w+q*8,y-20-150*w,12+18*w,KEM,6,1.8,q);g.restore()}}});ring(X,y,R,alpha('#ffffff',.4),7,3.4,5)}done();vignette(.3,'#2a1420')}
  else{// người thứ ba: sau lưng là cả chuỗi người còn sống, tới bức tường đêm ấy
    const u=t-b,k=inOut((u-.5)/(s.d-b-1.4)),n=11;bg(mix('#7a5a8a','#120d1a',k),mix('#d98a7a','#2a1c30',k),mix('#ffd9a0','#6a4048',k));if(k>.2)stars({n:60,seed:6,a:k});camera(lerp(1000,960,k),lerp(560,520,k),lerp(1.05,1,k));glow(960,470,500,'#ffd9a0',.3+.25*k);
      // đi ngược hàng tổ tiên; người ở xa nhất ngồi trên tường, dưới trăng
      const z0=k*(n-1.05);trangKhac(960,400,lerp(60,250,k),'#e9cfa8');doiKhau(620,mix('#a8708a','#33242e',k),{amp:24,n:0});box(-200,640,2400,700,mix('#8a5a6a','#241820',k));for(let r=0;r<9;r++){const zz=frac(r/9-z0*.5+4);const y=640+ (1-zz)*(1-zz)*520;line(-200,y,2200,y,alpha('#ffd9a0',.10),5)}
      for(let i=n-1;i>=0;i--){const d=i-z0+(i===n-1?.4*k:0);if(d<-.8)continue;const sc=2.3/(1+max(-.72,d)*.62),x=960+(i%2?1:-1)*(i===n-1?0:lerp(330,300,k))*sc/2.3*1.5*(d<0?1-d*2.2:1),y=640+ 400*sc/2.3;const xa=clamp(1-d*.13),cuoi=i===n-1,A=1;g.save();fade(A);if(cuoi){const w=sc;tuongDa(y-60*w,150*w,{dx:200,c:'#7a6070',key:'kh2',x0:960-900*w,x1:960+900*w});dan('la',960,y-62*w,w,{pose:'ngoi',bung:1,look:[.2,.1],smile:.3,mood:.4});coc(960+100*w,y-62*w,.55*w,{sua:0})}else{const id=i===0?'la':['ba','hoi','bim','rau','xoan','la'][i%6];dan(id,x,y,sc,{nay:i<2,c:i===0?{ao:NAY[2].ao,quan:NAY[2].quan,vien:KEM}:{ao:['#3cc0a0','#c8455a','#6a5aa0','#5f8f4f','#d9763f'][i%5]},seed:i,bung:1,look:[(x>960?-1:1)*(i===0?-.5:.5),i===0?.1:-.1],smile:.7,dir:1,lh:i%2?[-104,-70]:undefined,rh:i%2?undefined:[104,-70]});if(d>1.2){g.globalAlpha=1}}g.restore()}
      tro(20,{a:.4*k});done();vignette(.4,'#0c0810')}},
'ket'(s){const a=s.at('Someone comes')-.35,b=s.at('climbs up')-.35,c=s.at('and sits down')-.3,d=s.at('They look at each')-.25,e=s.at('They look at the cup')-.2,t=s.t,p=GIO.toi,im=t-e-1.5;
  // Máy: rộng yên tĩnh -> gần hai người -> cận cốc -> lùi ra rất xa, chỉ còn hai cái lưng... và trăng
  const k1=inOut((t-c+.2)/1.3),k2=inOut((t-e)/.8),k3=inOut((t-e-1.45)/1.9);let cx=lerp(960,980,k1),cy=lerp(560,600,k1),z=lerp(1.0,1.5,k1);cx=lerp(cx,985,k2);cy=lerp(cy,748,k2);z=lerp(z,3.3,k2);cx=lerp(cx,985,k3);cy=lerp(cy,500,k3);z=lerp(z,.98,k3);
  const k0=1-inOut(t/2.6);cx-=140*k0;z+=.24*k0;
  bg(...p.sky);stars({n:110,seed:3,a:.7+.3*k3});
  // trăng nằm riêng một lớp: khi máy lùi, nó lớn dần sau lưng hai người
  const mr=lerp(110,330,k3),mx=lerp(1520,985,k3)-(k2*(1-k3))*500,my=lerp(210,470,k3)-(k2*(1-k3))*500;trangKhac(mx,my,mr,p.trang);if(k3>0){g.save();fade(.55*k3);for(let i=0;i<22;i++){const A=i/22*TAU+t*.03;poly([[mx+cos(A-.09)*mr*1.12,my+sin(A-.09)*mr*1.12],[mx+cos(A)*mr*1.24,my+sin(A)*mr*1.24],[mx+cos(A+.09)*mr*1.12,my+sin(A+.09)*mr*1.12]],p.trang)}g.restore()}
  camera(cx,cy,z);doiKhau(640,p.xa,{amp:46,n:4});doiKhau(730,p.xa2,{amp:34,ph:2,n:3});nhaDat(150,850,.86,{key:'k0'});nhaDat(1790,846,.8,{key:'k0',v:1});box(-400,842,2800,600,p.dat);
  const B=[[120,900,.9],[400,872,.78],[1560,872,.86],[1830,905,.95]],nhin=(x)=>[clamp((985-x)/600,-.9,.9),.0];B.forEach(([x,y,q],i)=>{const gan=t>a-.6&&t<b+.2&&i===2;buiCay(x,y,q,{c:i%2?p.bui:dark(p.bui,.12),key:'e'+i%2,seed:i+3,rung:gan?1:.12*(1-k3),mat:1,nhin:nhin(x)})});
  tuongDa(840,330,{dx:120,c:p.tuong,key:'toi',x0:-420,x1:2340});
  // kẻ khác người vẫn ngồi đó
  const nhau=t>d&&t<e?1:0,coc_=t>=e,sil=0;glow(850,740,260,VANG,.35);
  // chiếc cốc giữa hai người, còn đúng một ngụm
  const vuon=smooth((t-e-3.0)/.9);
  dan('la',820,842,1.5,{pose:'ngoi',ria:0,bung:1,look:coc_?[.85,.75]:nhau?[.95,-.02]:t>a?[.9,.15]:[.1,-.35],smile:nhau?.45:.35,mood:nhau?.35:0,nod:coc_?.07:0,seed:1,lh:[-64,-6],rh:[lerp(56,80,vuon),lerp(-10,-20,vuon)],shut:t>d+.75&&t<d+.92?1:undefined});
  // người bước ra khỏi bụi, trèo lên, ngồi xuống
  if(t>a){const w=clamp((t-a)/(b-a)),h=smooth((t-b)/max(.4,c-b)),g2=smooth((t-c)/.45);if(h<1){const x=lerp(1540,1230,smooth(w)),y=lerp(960,842,h)-70*sin(h*PI);dan('rau',lerp(x,1160,h),lerp(1010,y,h),1.5,{dir:-1,pose:h>.02?'dung':'di',sp:.9,look:[.7,h>0?.2:-.1],mood:.8,smile:-.15,lean:.12-.1*h,om:h<.02?1:0,tai:.45*(1-w),lh:h>.02?[-60,-130]:undefined,rh:h>.02?[92,-130]:undefined,seed:4});for(let i=0;i<5;i++){const u=t-a-.1*i;if(u<1.1){at(1540+(rand(i)-.5)*200-60*u,800-220*sin(clamp(u/1.1)*PI*.6)+140*u*u,u*4+i);path('M0 0Q13-20 0-44Q-13-20 0 0Z',p.co);done()}}}else dan('rau',1150,842,1.5,{dir:-1,pose:'ngoi',look:coc_?[.85,.75]:nhau?[.95,-.02]:[.3,.5],mood:nhau?.5:.25,smile:nhau?.3*smooth((t-d-.7)/.4):.12,nod:coc_?.07:.12*(1-g2),seed:4,lh:[-62,-6],rh:[56,-10],shut:t>d+1.05&&t<d+1.22?1:undefined})}
  // cốc đã vơi: kẻ khác người khẽ đẩy nó sang bên kia
  const cxx=980+26*vuon;coc(cxx,842,.78,{sua:0,sang:.18*k2});if(k2>0){g.save();fade(k2);clip(()=>g.ellipse(cxx,745.3,44,11,0,0,TAU),()=>{oval(cxx,753,38,8,'#fffaf0');curve(cxx-26,751,cxx,754+1.4*sin(t*2),cxx+26,751,'#e9dcc4',2)});g.restore()}
  // đom đóm đậu xuống, soi vào ngụm sữa cuối
  if(t>e-.9){const w=smooth((t-e+.9)/1.3),x=lerp(1040,987,w)+20*vuon+24*sin(w*PI*2),y=lerp(60,668,w);dom(x,y+(1-w)*10*sin(t*3),.3,{dir:-1,glow:.9,look:[.8,.8],smile:.5,fly:1-w*.85})}
  tro(14,{c:p.trang,a:.25});done();vignette(lerp(.34,.44,k3),p.toi)},
});

})();
