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
// ===== VẬT CHỦ ĐẠO: thằn lằn anole, máy photo, tờ giấy =====
const X={la:'#9ddc2e',la2:'#5fae2c',la3:'#2f7a3a',bung:'#f6f2a4',cam:'#ff7a3c',dat:'#d9552f',tim:'#5b2a86',tim2:'#3a1766',den:'#1f0d3d',giay:'#fff6df',giay2:'#eeddb8',quet:'#c9ff5a',muc:'#2a1450'};
const an=(t,a)=>t<0?0:1-exp(-t*a);                       // tiến dần
const nay=(t,f=3,d=4)=>t<0?0:exp(-t*d)*cos(t*f*TAU);     // nẩy tắt dần
// đường cong mượt qua các điểm, lấy mẫu đều theo tham số
function duong(pts,n=9){const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,q=t*t,e=q*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*q+(3*b[k]-a[k]-3*c[k]+d[k])*e)))}}o.push(pts[pts.length-1]);return o}
const phap=(q,i)=>{const a=q[max(0,i-1)],b=q[min(q.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
function dai(q,w,c,lech=0){const L=[],R=[],n=q.length-1;q.forEach((p,i)=>{const [a,b]=phap(q,i),k=w(i/n),m=lech*k;L.push([p[0]+a*(k+m),p[1]+b*(k+m)]);R.unshift([p[0]-a*(k-m),p[1]-b*(k-m)])});poly([...L,...R],c)}
const doan=(q,u)=>{const f=clamp(u)*(q.length-1),i=min(q.length-2,floor(f)),k=f-i;return[lerp(q[i][0],q[i+1][0],k),lerp(q[i][1],q[i+1][1],k),atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0])]};
const DA={than:X.la,toi:X.la2,dam:X.la3,bung:X.bung,yem:X.cam,ngon:'#d8f27a'};
// bàn chân: năm ngón xòe, đệm dính to nhỏ theo `ngon`. gốc = cổ chân, ngón hướng +x
function banChan(x,y,r,k,o={}){const {ngon=1,xoe=1,c=DA.toi,dem=DA.ngon,la=0}=o;at(x,y,r,k);for(let i=0;i<5;i++){const a=(i-2)*.42*xoe,l=[20,27,31,29,22][i],px=cos(a)*l,py=sin(a)*l;line(0,0,px,py,c,7);at(px+cos(a)*5*ngon,py+sin(a)*5*ngon,a);oval(0,0,9.5*ngon,6.6*ngon,c);oval(1,0,7.6*ngon,5*ngon,la===i+1?'#ff9a3d':dem);done()}dot(0,0,10,c);done()}
function dauLan(x,y,r,k,o={}){const {lat=1,look=[.3,0],lid=.12,shut,ha=0,yem=0,vui=.3,da=DA,mat=1,ma=1}=o;at(x,y,r,k,k*lat);
  if(yem>0){g.save();g.translate(24,18);g.scale(1,yem);path('M26 0C22 62-14 92-40 78C-58 66-60 26-54 2Z',da.yem);path('M8 6C2 46-22 70-40 66C-34 40-32 20-34 4Z',lite(da.yem,.28));for(let i=0;i<4;i++)dot(-30+i*12,20+((i*17)%34),4,'#ffe08a');g.restore()}
  if(ha>.02){at(4,14,.42*ha);path('M-20 0C10 4 60-2 86-6C94 6 84 18 66 20C34 26-8 28-26 16Z',da.toi);path('M-8 1C22 5 60 0 80-3C74 8 40 13 0 12Z','#8e1f46');oval(40,6,22,5,'#ff7a94');done()}
  path('M-36-2C-36-40-4-56 26-46C50-40 92-20 101-4C106 8 98 18 82 19C50 24 10 28-14 27C-32 24-38 12-36-2Z',da.than);path('M-34 8C0 16 60 14 103 4C103 12 96 18 82 19C50 24 10 28-14 27C-28 25-34 18-34 8Z',da.bung);path('M-28-20C-16-46 10-52 30-44C52-38 78-26 92-14C60-24 20-30-28-20Z',lite(da.than,.34));
  if(ha<=.02)curve(99,6,60,16+8*vui,22,12-7*vui,da.dam,5);oval(88,-9,4.5,3,da.dam,.5);if(ma)oval(16,6,12,6,'#ff8a5c77');for(let i=0;i<4;i++)oval(-18+i*4,-30+i*9,5,3.4,da.toi,-.6);
  at(26,-27,0,1,lat);dot(0,0,24*mat,da.toi);dot(0,0,20.5*mat,lite(da.than,.2));eye(0,0,17*mat,{look:[look[0],look[1]*lat],lid,lidc:da.toi,shut,iris:'#3a1550'});ring(0,0,17.4*mat,da.dam,2.6);done();done()}
// THẰN LẰN nhìn ngang. q0 = điểm điều khiển từ gáy tới chóp đuôi. chan = [{u,x,y,b,r,xa}] điểm bàn chân
function lan(q0,o={}){const {w=40,da=DA,chan=[],goc,dau=1,vach=1,ngon=1,L=1,xoe=1}=o,q=duong(q0,10),n=q.length-1,lung=o.lung??(q[0][0]>=q[floor(n*.4)][0]?1:-1);
  const rong=u=>w*(u<.05?lerp(.6,.72,u/.05):u<.24?lerp(.72,1,sin((u-.05)/.19*PI/2)):u<.44?lerp(1,.58,smooth((u-.24)/.2)):.58*pow(1-(u-.44)/.56,1.15)+.02);
  const ve=c=>{const p=doan(q,c.u),mau=c.xa?mix(da.toi,da.dam,.45):da.toi,kk=w/40,[ux,uy]=limb(p[0],p[1],c.x,c.y,(c.l||60)*kk*L,(c.l||60)*kk*L*1.02,c.b||1,mau,17*kk);dot(p[0],p[1],13*kk,mau);banChan(ux,uy,c.r||0,kk*.92,{ngon:c.ngon||ngon,xoe:c.xoe??xoe,c:mau,la:c.la,dem:c.xa?mix(da.ngon,da.dam,.35):da.ngon})};
  chan.filter(c=>c.xa).forEach(ve);
  dai(q,rong,da.than);dai(q.slice(0,floor(n*.72)),u=>rong(u*.72)*.42,da.bung,-1.3*lung);dai(q.slice(0,floor(n*.9)),u=>rong(u*.9)*.13,lite(da.than,.4),5.2*lung);
  if(vach)for(let i=0;i<9;i++){const u=.07+i*.075,p=doan(q,u),k=rong(u),[a,b]=phap(q,floor(u*n));at(p[0]+a*k*.38*lung,p[1]+b*k*.38*lung,p[2]+.5*lung);oval(0,0,k*.2,k*.34,alpha(da.toi,.85));done()}
  if(dau){const p=q[0],e=goc??atan2(q[0][1]-q[3][1],q[0][0]-q[3][0]);dauLan(p[0],p[1],e,w/40*1.12,{da,lat:cos(e)<0?-1:1,...o})}
  chan.filter(c=>!c.xa).forEach(ve)}
// thằn lằn nhìn từ trên: dùng cho hình in trên giấy và cảnh nhìn thẳng xuống. gốc giữa thân, đầu hướng -y
function lanTren(x,y,r,k,o={}){const {c=X.muc,ngon=1,sau=1,la=0,vay=0,mau=0,di=0}=o,D=mau?DA:null,b=mau?D.than:c,b2=mau?D.toi:c;at(x,y,r,k);
  const du=[[0,34],[10*sin(vay),74],[-22*sin(vay+.8),118],[26*sin(vay+1.6),168]];dai(duong(du,8),u=>17*pow(1-u,1.1)+1.2,b);
  for(const d of[-1,1]){const f=di?sin(di+(d>0?PI:0))*12:0;for(const [oy,tx,ty,rr,s,j] of[[-34,58,-66+f,-.75,1,0],[24,58*lerp(.86,1.12,sau-.5),62-f+(sau-1)*26,.8,sau,1]]){limb(d*14,oy,d*tx,ty,30*s,32*s,(j?-1:1)*d,b2,11);banChan(d*tx,ty,d>0?rr:PI-rr,.72,{ngon,c:b2,dem:mau?D.ngon:c,la:la===1&&d>0&&!j?2:0})}}
  path('M0-104C16-104 26-84 24-66C22-54 26-40 26-20C28 10 20 34 12 44H-12C-20 34-28 10-26-20C-26-40-22-54-24-66C-26-84-16-104 0-104Z',b);if(mau){path('M-6-60C-10-20-8 20 0 60C8 20 10-20 6-60Z',lite(b,.35));for(const d of[-1,1])for(let i=0;i<4;i++)oval(d*15,-34+i*18,5,7,alpha(b2,.8));for(const d of[-1,1])eye(d*17,-76,8,{look:[0,-.4],iris:'#3a1550'})}else for(const d of[-1,1])dot(d*11,-78,4.6,X.giay);done()}
// hình in khác
function hinh(k,s,c){if(k==='tl')return lanTren(0,2,0,s*.8,{c});at(0,0,0,s);
  if(k==='buom'){for(const d of[-1,1]){path(`M0-10C${d*30}-86 ${d*112}-84 ${d*104}-30C${d*98} 4 ${d*40} 6 0 0Z`,c);path(`M0 4C${d*40} 4 ${d*82} 30 ${d*64} 62C${d*46} 86 ${d*10} 50 0 16Z`,c);dot(d*66,-42,13,X.giay);curve(d*3,-40,d*16,-80,d*38,-86,c,5)}oval(0,6,10,46,c)}
  if(k==='nam'){path('M-20 6C-12 40-22 70-28 92H28C22 70 12 40 20 6Z',c);path('M-98 14C-96-70-40-96 0-96C40-96 96-70 98 14C60 26-60 26-98 14Z',c);dot(-42,-34,14,X.giay);dot(14,-60,17,X.giay);dot(52,-18,11,X.giay)}
  if(k==='voi'){path('M-112 6C-108-46-40-62 20-46C66-34 84-8 100-22C96-44 112-58 134-60C128-40 128-28 118-14C108 26 66 52 0 54C-70 56-114 40-112 6Z',c);dot(-72,2,6,X.giay);curve(-108,20,-60,34,-8,30,X.giay,5)}
  if(k==='ca'){path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z',c);poly([[52,0],[104,-36],[90,0],[104,36]],c);dot(-56,-8,6,X.giay)}
  done()}
// TỜ GIẤY. cong = độ cuộn mép, lem = vết mực, lat = lật mỏng khi xoay
function giay(x,y,s,r=0,k='tl',o={}){const {c=X.giay,muc=X.muc,cong=0,bay=0,t=T,ngon,la,lem=0,mo=1,sau,w=220,h=300,bong=1}=o;at(x,y,r,s*(o.lat??1),s);const b=bay*18*sin(t*5+x*.01),e=bay*16*sin(t*4.3+1+y*.01),d=`M${-w/2} ${-h/2+b}Q0 ${-h/2-b-8*bay} ${w/2} ${-h/2+e}L${w/2-cong*6} ${h/2-46-e}L${w/2-46} ${h/2-b}Q0 ${h/2+e} ${-w/2} ${h/2-e}Z`;
  if(bong){g.save();g.translate(9,12);path(d,'#1a083344');g.restore()}path(d,c);path(`M${w/2-cong*6} ${h/2-46-e}L${w/2-46} ${h/2-b}L${w/2-44} ${h/2-44-b}Z`,X.giay2);line(-w/2+22,-h/2+26+b*.6,-w/2+84,-h/2+26+b*.4,alpha(muc,.35),6);line(-w/2+22,-h/2+42+b*.6,-w/2+60,-h/2+42+b*.4,alpha(muc,.25),6);
  g.save();fade(mo);if(k==='tl')lanTren(0,2,0,.8,{c:muc,ngon:ngon??1,la,sau:sau??1});else if(k)hinh(k,.82,muc);g.restore();if(lem>0){dot(62,-96,13*lem,muc);dot(76,-80,6*lem,muc);dot(52,-78,4*lem,muc)}done()}
// MÁY PHOTO: nhân vật. gốc = giữa đáy. nap 0..1 mở nắp, quet 0..1 vệt sáng, luoi 0..1 giấy thè ra
function may(x,y,s,o={}){const {nap=0,quet=-1,luoi=0,look=[0,0],ngu=0,lem=0,rung=0,k='tl',ngon,t=T,bong=1,vui=.6,la,c1='#e9f3d0',c2='#a7cf9a',c3='#5f9a83'}=o,rx=rung*4*sin(t*47),ry=rung*3*cos(t*39);if(bong)softShadow(x,y+6,430*s,46*s,.5);at(x+rx,y+ry,0,s);
  for(const d of[-1,1]){box(d*250-26,-26,52,26,X.den,8);dot(d*250,0,17,'#3b2a63')}
  // thân
  box(-320,-430,640,410,c2,34);box(-320,-430,640,60,c1,24);box(180,-430,140,410,alpha('#1f5a55',.22),34);box(-300,-112,600,70,c3,16);for(let i=0;i<3;i++)box(-288,-100+i*18,60,8,alpha('#0f3a40',.5),4);box(120,-100,140,12,alpha('#ffffff',.25),6);
  // miệng: khe ra giấy
  box(-210,-196,420,50,X.den,18);if(luoi>0){g.save();g.beginPath();g.rect(-240,-172,480,460);g.clip();g.translate(0,-172+lerp(-250,120,luoi));g.scale(1.5,1.02);giay(0,0,1,0,k,{ngon,lem,la,bong:0,cong:.4});g.restore();box(-210,-196,420,26,X.den,12)}box(-226,-206,452,16,c1,8);if(luoi<=0){curve(-90,-168,0,-168+26*vui,90,-168,'#ff7f9c',10)}
  // mắt: hai màn hình tròn
  box(-190,-372,380,142,'#2c1457',44);box(-190,-372,380,30,alpha('#ffffff',.08),20);for(const d of[-1,1])eye(d*82,-300,50,{look,lid:ngu,lidc:'#4a2a86',shut:ngu>.95?1:blink(t,.4),iris:'#2a1450',c:'#e9ffd0'});for(const d of[-1,1])ring(d*82,-300,52,quet>=0?X.quet:'#7a5ab8',5);
  for(let i=0;i<4;i++)dot(248,-352+i*36,11,['#ff5a5f','#ffc93d',X.quet,'#7ad0ff'][i]);box(-296,-356,70,18,alpha('#ffffff',.5),9);box(-296,-328,46,12,alpha('#ffffff',.3),6);
  // mặt kính và nắp
  box(-336,-462,672,36,c3,14);box(-300,-470,600,14,quet>=0?'#efffb8':'#7fe0d0',6);if(quet>=0){const q=lerp(-280,280,quet);glow(q,-480,260,X.quet,.85);poly([[q-30,-470],[q+30,-470],[q+130,-900],[q-130,-900]],vgrad(-470,-900,alpha(X.quet,.55),alpha(X.quet,0)));box(q-26,-474,52,20,'#ffffff',8)}
  at(-326,-468,-1.05*nap);box(0,-44,652,40,c1,16);box(0,-18,652,14,c2,7);box(250,-58,150,18,c3,9);done();done()}
// Bàn tay nhìn nghiêng: cổ tay ở gốc, ngón hướng +x. nam = 0 xòe .. 1 nắm
function tay(x,y,r,s,o={}){const {da='#c9785a',ao=X.tim,nam=0,lat=1,dai:L=700}=o;at(x,y,r,s,s*lat);box(-L,-62,L-30,124,ao,40);box(-90,-70,64,140,lite(ao,.18),22);path('M-40-44C0-60 60-62 96-46L100 44C60 60 0 56-40 46Z',da);
  for(let i=0;i<4;i++){const yy=-36+i*25,l=lerp([92,108,102,78][i],36,nam);at(88,yy,(i-1.5)*.07*(1-nam));box(-20,-13,l+20,26,i%2?da:lite(da,.07),13);if(nam<.5)box(l-20,-8,15,16,lite(da,.42),7);done()}
  at(16,-46,lerp(-.75,.25,nam));box(-14,-15,lerp(92,82,nam),30,dark(da,.1),15);done();done()}
function gio(o={}){const {n=16,c='#ffffff',a=.5,sp=1.4,y0=0,y1=H,t=T,dir=1,len=460,seed=3,cong=40,w=6,ang=0}=o;g.save();g.translate(960,540);g.rotate(ang);g.translate(-960,-540);for(let i=0;i<n;i++){const k=frac(rand(seed+i)+t*sp*(.6+.7*rand(seed+i*3))),x=dir>0?lerp(-700,W+300,k):lerp(W+300,-700,k),y=lerp(y0,y1,rand(seed+i*7)),l=len*(.5+.8*rand(i*2+seed));g.save();fade(a*(.4+.6*rand(i+9)));g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3*dir,y-cong*sin(i),x+l*.7*dir,y+cong*sin(i*2+1),x+l*dir,y+cong*.3*cos(i));pen(c,w*(.4+.8*rand(i+seed*2)));g.restore()}g.restore()}
// cây cọ, oằn theo `nga`
function co(x,y,s,nga=0,o={}){const {c='#2f9a5a',th='#7a3f52',t=T,seed=0,n=9,gio:gg=0}=o,sw=nga+.03*sin(t*1.3+seed)+gg*.05*sin(t*11+seed),q=duong([[0,0],[sw*60,-150],[sw*190,-300],[sw*380,-430+abs(sw)*90]],8);at(x,y,0,s);dai(q,u=>lerp(24,13,u),th);for(let i=2;i<q.length;i+=3){const[a,b]=phap(q,i),k=lerp(24,13,i/q.length);line(q[i][0]-a*k,q[i][1]-b*k,q[i][0]+a*k,q[i][1]+b*k,dark(th,.25),5)}
  const p=q[q.length-1];for(let i=0;i<n;i++){const a0=-PI/2+(i-(n-1)/2)*.48,a=lerp(a0,atan2(.12*sin(i*3+t*9),sign(sw)||1)+.12*(i-n/2)*.5,clamp(abs(sw)*.95)),l=200+30*rand(i+seed),dr=70*(1-clamp(abs(sw))),q2=duong([[p[0],p[1]],[p[0]+cos(a)*l*.5,p[1]+sin(a)*l*.5-10],[p[0]+cos(a)*l,p[1]+sin(a)*l+dr]],6);dai(q2,u=>4+26*sin(PI*pow(u,.7)),i%2?c:dark(c,.18));poly(q2.map(z=>z),alpha('#ffffff',.22),4,false)}
  for(let i=0;i<3;i++)dot(p[0]-14+i*15,p[1]+8+4*(i%2),13,'#a8593a');done()}
const sign=v=>v>0?1:v<0?-1:0;

// ==== src/10-mo-dau.js
// ===== CHƯƠNG 1 =====
function phongLab(o={}){const {dx=0}=o;bg('#ff9a56','#f0673f','#b63a52');stamp('lab',0,0,W,H,()=>{for(let i=0;i<12;i++){box(i*170-20,0,84,H,i%2?'#ffffff0c':'#7a1f4a14')}
  // ô cửa trời nhiệt đới
  box(1130,70,640,430,'#8e2f52',30);clip(()=>g.roundRect(1152,92,596,386,18),()=>{box(1152,92,596,386,vgrad(92,478,'#7fe3d4','#d8f6c0'));dot(1610,190,52,'#fff3b0');box(1152,380,596,100,'#2bb3b4');box(1152,430,596,60,'#f5cf83');});box(1440,92,16,386,'#8e2f52');
  box(70,150,560,22,'#8e2f52',8);for(let i=0;i<8;i++){const h=70+50*rand(i);box(92+i*66,150-h,46,h,['#ffd36b','#7a3f8e','#5fbf9f','#ffe9c2'][i%4],10);box(100+i*66,150-h-14,30,16,'#5b2247',6);box(98+i*66,150-h*.6,34,22,'#ffffff55',4)}
  box(60,360,330,18,'#8e2f52',8);for(let i=0;i<4;i++)box(80+i*74,300-i%2*24,58,60+i%2*24,['#5b2a86','#ff7a3c','#5fae2c','#ffd36b'][i],6)});
  // cọ ngoài cửa sổ
  clip(()=>g.roundRect(1152,92,596,386,18),()=>{co(1280,470,.62,.12);co(1690,480,.5,-.1,{seed:2})});box(1440,92,16,386,'#8e2f52')}
function thoiLa(x,y,s,r,on=1){at(x+on*3*sin(T*60),y+on*2*cos(T*53),r,s);path('M-330-150C-330-210-140-220-90-170L-60 70C-120 120-300 110-330 50Z','#5b2a86');path('M-330 20C-260 60-120 60-64 30L-60 70C-120 120-300 110-330 50Z','#3a1766');path('M-250-212C-250-300-90-300-90-196' ,'#2a1048',30);dot(-210,-60,70,'#7d49b0');for(let i=0;i<9;i++){const a=i/9*TAU+T*30*on;line(-210,-60,-210+cos(a)*60,-60+sin(a)*60,'#3a1766',7)}dot(-210,-60,18,'#ffc93d');limb(-760,-520,-190,-296,330,340,-1,'#5fae9a',104);dot(-214,-292,52,'#7fc9b4');for(let i=0;i<4;i++){at(-206+i*30,-292+i*4,1.35+i*.05);box(-30,-15,76,30,i%2?'#8b5148':'#9a6054',15);done()}at(-216,-262,.7);box(-10,-14,70,28,'#7a4238',14);done();path('M-90-120L250-92L250 6L-70 20Z','#ff7a3c');path('M-80-20L250-30L250 6L-70 20Z','#d9552f');box(238,-112,40,138,'#2a1048',14);box(262,-98,14,110,'#0f0524',6);done()}
KZ.enter({'vao-luoi':{type:'cut'},'hai-con-bao':{type:'zoom',x:1060,y:560,len:.7},'ngon-chan':{type:'push',dir:'up',len:.5},'ban-sao':{type:'zoom',x:960,y:470,len:.7},'bay-muoi':{type:'iris',x:1180,y:600,len:.6},'khong-sao':{type:'zoom',x:960,y:560,len:.6},'hat-hoi':{type:'wipe',dir:'left',len:.55}});
KZ.film({
'la-co'(s){const m=s.on('leaf blower',.5,.4),v=s.on('front feet',.9,.3,inOut),fl=s.on('and the rest',.7,.1,inOut),t=s.t,G=lerp(.55,1,max(m,.35));
  const V=v*(1-fl);camera(lerp(960,760,V),lerp(540,480,V),lerp(1,1.95,V)+.008*sin(t*30)*fl);phongLab();
  gio({n:22,c:'#fff3d0',a:.5,sp:1.9,y0:250,y1:900,len:620,w:8});
  // bàn và cái que
  box(-200,930,2400,400,'#7a2450');box(-200,930,2400,26,'#a43a5c');box(560,900,330,50,'#5b1a48',14);box(700,120,34,800,'#ffd9a0',14);box(720,120,14,800,'#e0a060',8);for(let i=0;i<6;i++)box(702,200+i*120,30,6,'#c98a4a',3);
  // thằn lằn
  const A=lerp(26,64,G),q=[];for(let i=0;i<8;i++){const u=i/7;q.push([790+u*lerp(760,960,G),470+A*pow(u,.8)*sin(u*5.2-t*(11+3*fl))+u*(1-G)*180-10])}
  const ph=t*13;lan(q,{w:62,goc:PI+.08+.05*sin(t*9),look:[.7,.15],lid:lerp(.05,.0,v),mat:1.12,ha:.35+.25*sin(t*21)*fl,yem:.35,ngon:1.2,vui:-.6,chan:[{u:.05,x:716,y:410,b:-1,r:PI,xa:1,l:58},{u:.4,x:q[4][0]+150,y:q[4][1]-86+20*sin(ph),b:1,r:-.2,xa:1,xoe:.6,l:62},{u:.43,x:q[4][0]+190,y:q[4][1]+78+22*sin(ph+1),b:-1,r:.25,xoe:.6,l:62},{u:.07,x:718,y:556,b:1,r:PI,l:58}]});
  // ngón bám vòng qua que
  for(const yy of[410,556])for(let i=0;i<4;i++)box(698,yy-26+i*15,40,11,i%2?DA.toi:'#74bf35',6);
  // vụn lá, giấy bay
  for(let i=0;i<14;i++){const k=frac(rand(i)+t*(.55+.4*rand(i+3))),x=lerp(300,2200,k),y=300+560*rand(i*3+1)+50*sin(t*5+i);at(x,y,t*6+i,.5+.5*rand(i));path('M-26 0Q0-22 26 0Q0 22-26 0',['#5fae2c','#ffc93d','#d9552f'][i%3]);done()}
  done();thoiLa(lerp(120,360,outBack(clamp(t/.45+.55)))-700*v*(1-fl),480,1.0,.02,1);vignette(.28,'#4a0f3a')},
'vao-luoi'(s){const L=s.hit('lets go'),N=s.hit('lands softly'),of=s.on('a little offended',.7,.3,inOut),gx=clamp((L+.1)/(s.at('lands softly')-s.at('lets go')+.1)),t=s.t;
  const px=L<-.1?620:lerp(620,2500,gx),py=L<-.1?520:520-300*sin(gx*PI)*.75+gx*150,cx=lerp(760,2480,L<-.1?0:inOut(gx)),z=lerp(lerp(.92,1,gx),1.75,of);
  camera(lerp(cx,2500,of),lerp(540,585,of),z);
  // hậu cảnh dài: tường, tủ, cửa sổ trôi
  for(let k=-1;k<2;k++){g.save();g.translate(k*W,0);if(abs(k*W+960-cx)<2400){box(-2,-400,W+4,1900,vgrad(0,H,'#ff9a56','#f0673f','#b63a52'));for(let i=0;i<12;i++)box(i*160,-400,80,1900,i%2?'#ffffff0c':'#7a1f4a14');box(200,130,520,340,'#8e2f52',26);box(222,152,476,296,vgrad(152,448,'#7fe3d4','#d8f6c0'),14);clip(()=>g.rect(222,152,476,296),()=>{box(222,390,476,60,'#2bb3b4');co(360,460,.5,.1,{seed:k});co(610,470,.42,-.2,{seed:k+3})});box(980,300,620,20,'#8e2f52',8);for(let i=0;i<8;i++){const h=60+60*rand(i+k*9);box(1000+i*72,300-h,50,h,['#ffd36b','#7a3f8e','#5fbf9f','#ffe9c2','#ff7a3c'][(i+k+5)%5],9)}}g.restore()}
  box(-2400,930,7200,500,'#7a2450');box(-2400,930,7200,26,'#a43a5c');
  box(560,120,30,820,'#ffd9a0',14);box(576,120,14,820,'#e0a060',8);
  // lưới
  const h=N>0?nay(N,2.2,2.6):0,dy=N>0?150*(1-h*.8)*an(N,14):0;const nx=2500,ny=640;box(2050,300,26,640,'#5b1a48',10);box(2924,300,26,640,'#5b1a48',10);const f=(u,v)=>[lerp(2070,2930,u),lerp(360,820,v)+(dy)*sin(u*PI)*lerp(.4,1,sin(v*PI))+30*sin(u*PI)];
  g.save();fade(.9);for(let i=0;i<=16;i++)poly(Array.from({length:9},(_,j)=>f(i/16,j/8)),i%2?'#fff0cf':'#ffd9a0',4,false);for(let j=0;j<=9;j++)poly(Array.from({length:17},(_,i)=>f(i/16,j/9)),j%2?'#fff0cf':'#ffd9a0',4,false);g.restore();line(2070,360,2930,360,'#5b1a48',14);
    if(N<=0){const r=L<-.1?0:gx*TAU*1.0,A=L<-.1?58:26,q=[];const st=L<-.1;for(let i=0;i<8;i++){const u=i/7;q.push(st?[80+u*900,-20+A*pow(u,.8)*sin(u*5.2-t*14)]:[60+u*620,40*sin(u*4-t*16)])}
    at(px,py,-r,.86);if(!st)g.translate(-300,0);lan(q,{w:62,goc:PI,look:[.6,-.2],lid:0,mat:1.18,ha:st?.5:1,ngon:1.2,yem:.3,chan:st?[{u:.05,x:-10,y:-66,b:-1,r:PI,xa:1},{u:.4,x:640,y:-110+20*sin(t*13),b:1,r:-.2,xa:1,xoe:.6},{u:.43,x:690,y:70+22*sin(t*13),b:-1,r:.25,xoe:.6},{u:.07,x:-10,y:60,b:1,r:PI}]:[{u:.05,x:-30,y:-130+30*sin(t*19),b:-1,r:-2,xa:1},{u:.4,x:420,y:-140,b:1,r:-1,xa:1},{u:.43,x:430,y:140,b:-1,r:1},{u:.07,x:-30,y:130+30*cos(t*17),b:1,r:2}]});done();
    if(st)gio({n:18,c:'#fff3d0',a:.55,sp:2.4,y0:250,y1:900,len:700,w:8});else for(let i=0;i<5;i++)line(px-260-i*30,py-120+i*60,px-520-60*rand(i),py-100+i*60,'#fff0cf88',8)}
  else{const sit=an(N-.3,3),yy=ny+dy+40-14,q=[[nx-70,yy-150],[nx+10,yy-128],[nx+90,yy-60],[nx+150,yy+6],[nx+60,yy+44],[nx-90,yy+38],[nx-190,yy+10],[nx-230,yy-60+14*sin(t*3)]];
    at(nx,yy,.5*nay(N,1.4,3));g.translate(-nx,-yy);lan(q,{w:54,goc:PI-.1-.12*of,look:of>.2?[-.05,.55-.5*of]:[sin(t*18)*.6*(1-sit),cos(t*18)*.6*(1-sit)],lid:lerp(0,.62,of),mat:1.15,vui:-.8*of,ngon:1.15,vach:1,chan:[{u:.08,x:nx-120,y:yy+44,b:1,r:PI-.3,xa:1},{u:.1,x:nx-30,y:yy+56,b:1,r:PI-.1},{u:.38,x:nx+230,y:yy+50,b:-1,r:.2}]});done();
    // chiếc lá đậu trên đầu
    const lf=s.t-s.at('completely fine');if(lf>0){const k=an(lf,2.2);at(lerp(nx-420,nx-128,k),lerp(120,yy-222,k)+(1-k)*60*sin(lf*5),lerp(2,.2,k)+.1*sin(t*2),1.5);path('M-40 0Q-6-34 40 0Q-6 30-40 0',X.la3);line(-40,0,36,0,X.la,4);done()}}
  // lưới phía trước con vật
  if(N>0){g.save();fade(.8);for(let i=3;i<=13;i+=1)poly([f(i/16,.62),f(i/16,.8),f(i/16,1)],'#fff0cf',4,false);for(let j=6;j<=9;j++)poly(Array.from({length:17},(_,i)=>f(i/16,j/9)),'#ffd9a0',4,false);g.restore()}
  if(L<.5){const k=outBack(clamp((t+.1)/.4))*(1-inCubic(clamp((L-.05)/.4))),w=lerp(.35,1,smooth(t/max(.5,s.at('lets go'))))+.012*sin(t*37);at(1390,700,0,1.25*k);dot(8,12,214,'#4a0f3a66');dot(0,0,210,'#5b1a48');dot(0,0,186,X.giay);for(let i=0;i<=20;i++){const a=PI*.8+i/20*PI*1.4;line(cos(a)*170,sin(a)*170,cos(a)*(i%5?152:138),sin(a)*(i%5?152:138),i>15?'#d9552f':'#5b2a86',i%5?5:9)}ring(0,0,166,'#ff7a3c',16,PI*.8+1.4*PI*.76,PI*.8+1.4*PI);at(0,0,PI*.8+1.4*PI*w*.9);poly([[-30,-11],[140,0],[-30,11]],'#d9552f');done();dot(0,0,24,'#5b1a48');if(k>.82){g.save();fade(clamp((k-.82)/.12));if(w>.5)text(0,92,enNum(round(170*w)),66,{c:'#5b1a48',w:900});text(0,146,'km/h',40,{c:'#8e2f52',w:800});g.restore()}done()}
  done();vignette(.28,'#4a0f3a')},
'hai-con-bao'(s){const a=s.hit('Two real'),t=s.t,z=lerp(1.12,1,s.p),b=s.on('lizards that',.9,.3,inOut);camera(lerp(960,1010,b),lerp(540,600,b),z*lerp(1,2.3,b));bg('#0f8fa6','#0b6f98','#0a4d86');
  for(let i=0;i<26;i++){g.save();fade(.16);oval(W*rand(i)*1.2-200,H*rand(i+9)*1.2-100,260*rand(i+4)+80,60,'#5fe0d0',.3);g.restore()}
  // chuỗi đảo
  const D=[[520,430,1.3,.3],[760,330,.7,1],[990,590,1.7,.2],[1290,480,1.05,.8],[1510,690,1.35,2.2],[700,760,.9,2.6],[1130,860,.65,.4],[1700,420,.7,1.1]];
  D.forEach(([x,y,k,r],i)=>{at(x,y,r,k);blob(0,0,118,'#53dcc9',{seed:i,amp:.14,sp:0,sy:.62});blob(0,0,92,'#fff0b8',{seed:i,amp:.16,sp:0,sy:.6});blob(4,-2,70,'#8fd23a',{seed:i,amp:.16,sp:0,sy:.56});for(let j=0;j<13;j++)dot(-48+96*rand(i*9+j),-20+40*rand(i*5+j*3),9+5*rand(j),j%2?'#3f9a3c':'#5fbb35');done()});
  // tàu nhỏ tránh bão
  // hai xoáy bão, đi chéo lần lượt
  const xoay=(k,seed,c)=>{if(k<=-.05||k>=1.05)return;const x=lerp(2400,-520,k),y=lerp(1050,120,k)+(seed?-60:60),R=560;at(x,y,-t*1.9);
    g.save();fade(.35);dot(0,0,R*1.05,'#07345f');g.restore();for(let j=0;j<5;j++){const pts=[];for(let i=0;i<=26;i++){const u=i/26,aa=j/5*TAU+u*4.6,rr=60+R*pow(u,1.05);pts.push([cos(aa)*rr,sin(aa)*rr])}g.lineJoin='round';dai(pts,u=>14+130*sin(PI*pow(u,.55))*.62,c[1])}for(let j=0;j<5;j++){const pts=[];for(let i=0;i<=26;i++){const u=i/26,aa=j/5*TAU+.12+u*4.6,rr=66+R*.94*pow(u,1.05);pts.push([cos(aa)*rr,sin(aa)*rr])}dai(pts,u=>8+92*sin(PI*pow(u,.55))*.6,c[0])}
    ring(0,0,86,c[0],52);dot(0,0,60,'#0a4d86');done();};
  xoay((t+.9)/4.2,0,['#ffffff','#bfe3f0']);xoay((a+.5)/4.4,1,['#f3e6ff','#b9a4e0']);
  // sau bão: những con còn lại bò ra bãi
  if(b>0)for(let i=0;i<7;i++){const k=outBack(clamp(b*1.6-i*.12));lanTren(990+196*cos(i*.9+.3)*(1+.12*sin(t*.8+i)),596+112*sin(i*.9+.3),i*.9+.3+PI/2,.36*k,{mau:1,ngon:1.7,vay:t*5+i,di:t*6+i})}
  done();vignette(.35,'#052a50')},
'ngon-chan'(s){const p=s.on('stickier',.5,.3,outBack),q=s.on('No lizard',.7,.25,inOut),w=s.on('So who',.8,.25,inOut),t=s.t;bg('#ffe0b0','#ffb27a','#e8745e');
  // nhìn xuyên kính từ dưới: phòng sáng, đèn, mặt thằn lằn
  camera(lerp(960,lerp(1130,820,q),max(p*.4,q)),lerp(560,lerp(520,470,w),1),lerp(1.05,lerp(1.16,1.0,q),p));
  for(let i=0;i<4;i++){g.save();fade(.35);poly([[200+i*430,-100],[330+i*430,-100],[-60+i*430,1200],[-260+i*430,1200]],'#fff6da');g.restore()}
  // thân mờ phía sau kính
  const br=6*sin(t*2.2);blob(1130,190+br,760,X.la2,{seed:2,amp:.04,sy:.5});blob(1150,240+br,690,X.bung,{seed:2,amp:.04,sy:.46});for(let i=0;i<7;i++)curve(700+i*150,20+br,680+i*150,220,710+i*150,470-abs(i-3)*30+br,'#e3dc84',9);
  at(420,330+br,-.06);path('M-250 60C-260-110-60-190 130-150C300-110 380 0 360 90C330 190 120 210-40 190C-170 180-246 150-250 60Z',X.la);path('M-236 90C-120 130 180 140 354 100C330 190 120 210-40 190C-150 180-220 150-236 90Z',X.bung);curve(-230,96,60,170,340,96,X.la3,10);dot(-206,34,9,X.la3);dot(-160,20,9,X.la3);for(const d of[-1,1]){const ex=d<0?-20:210;dot(ex,-96,92,X.la2);dot(ex,-96,80,lite(X.la,.25));eye(ex,-96,66,{look:[w>0?lerp(.2,sin(t*2.2)*.7,w):.25,.55-.4*w],lid:lerp(.08,.0,w),lidc:X.la2,iris:'#3a1550'})}done();
  // bàn chân ép kính
  const ban=(x,y,r,S,k,lk)=>{const e=lerp(1.35,1,k);at(x,y,r,S*e);g.save();fade(.25);oval(20,26,190,150,'#7a2a4a');g.restore();box(-420,-52,420,104,X.la2,50);for(let i=0;i<5;i++){const a=(i-2)*.5,l=[190,236,262,244,196][i];at(0,0,a);box(0,-22,l-40,44,X.la2,22);const W0=lerp(46,74,k)*(lk===i?1.18:1),H0=lerp(66,86,k);oval(l+10,0,H0,W0,X.la2);oval(l+10,0,H0*.9,W0*.88,'#e7f58c');for(let j=0;j<7;j++){const xx=l-H0*.62+j*H0*.23,hh=W0*.8*sqrt(max(.05,1-pow((xx-l-10)/(H0*.92),2)));curve(xx,-hh,xx+12,0,xx,hh,'#a8cf4a',6)}path(`M${l+10+H0*.9} -8l34 8l-34 8Z`,X.den);done()}dot(0,0,84,X.la2);dot(0,0,66,'#d8ee7c');dot(-14,-10,22,'#c3df60');done()};
  const nh=s.hit('stickier');ban(1120,700,-2.45,1.0,p,2);if(q>0)ban(lerp(200,560,q),lerp(1300,860,q),-.9,.82,q,1);
  if(nh>0)shock(1000,560,nh,{r:760,c:'#ffffff',w:26,dur:.7});
  // vệt phản chiếu trên kính
  g.save();fade(.22);poly([[-200,900],[900,-200],[1080,-200],[-200,1080]],'#ffffff');poly([[1200,1200],[2200,200],[2260,200],[1290,1200]],'#ffffff');g.restore();
  if(w>0){text(1470,760,'?',lerp(200,330,outBack(w)),{c:'#7a1f4a',w:900})}
  done();vignette(.25,'#7a1f3a')},
});

// ==== src/11-tiem.js
// ===== TIỆM PHOTO ĐÊM và chuyện chép sai =====
// nội thất tiệm: gốc sàn y=880. cua = độ mở cửa sau (bên phải)
function tiem(o={}){const {cua=0,den=1,sang=1}=o;stamp('tiem',-200,-100,2400,1300,()=>{g.translate(200,100);box(-200,-100,2400,1000,vgrad(-100,900,'#2b1259','#4a2286','#6a2f96'));for(let i=0;i<16;i++)box(-200+i*150,-100,3,1000,'#ffffff0d');
  for(let r=0;r<3;r++){const y=250+r*190;box(-140,y,760,20,'#20103f',6);let x=-120;for(let i=0;x<560;i++){const w=70+60*rand(i+r*9),n=2+floor(6*rand(i*3+r));for(let j=0;j<n;j++)box(x+4*rand(i+j),y-(j+1)*17,w,14,[X.giay,'#e8dcff','#ffd9a0','#c9f5b0'][(i+r)%4],3);x+=w+16}}
  box(1320,70,300,220,'#20103f',14);box(1336,86,268,188,'#ff9a56',8);for(let i=0;i<3;i++){g.save();g.translate(1380+i*90,184);lanTren(0,0,.2,.34*(1+i*.25),{c:'#5b1a48'});g.restore()}
  box(-200,880,2400,420,vgrad(880,1200,'#3a1766','#1f0d3d'));for(let i=0;i<14;i++)line(-200+i*190,880,-500+i*240,1200,'#ffffff10',4);box(-200,868,2400,18,'#7a45b0')});
  // cửa sau
  box(1690,250,250,630,'#1a0a35',10);if(cua>0){clip(()=>g.rect(1706,266,218,614),()=>{box(1706,266,218,614,vgrad(266,880,'#ffcf6a','#ff8a4a','#e0503f'))});glow(1815,560,520*cua,'#ffb45a',.6*cua)}at(1706,266,0,lerp(1,.18,cua),1);box(0,0,218,614,'#8a4fc0',6);box(20,24,178,250,'#6a35a0',6);box(20,300,178,280,'#6a35a0',6);dot(186,320,13,'#ffc93d');done();
  if(sang)for(const x of[420,960,1500]){line(x,-60,x,70,'#20103f',8);path(`M${x-70} 110L${x-34} 62H${x+34}L${x+70} 110Z`,X.la3);oval(x,112,52,14,'#efffb8');g.save();fade(.16*den);poly([[x-60,112],[x+60,112],[x+330,900],[x-330,900]],vgrad(112,900,'#e9ff9a','#e9ff9a00'));g.restore()}}
KZ.film({
'nhan-viec'(s){const w=s.on('Welcome',1.0,.55,inOut),n=s.on('You start',.4,.2),t=s.t;
  // phố đêm
  const ph=()=>{bg('#1a0b3d','#35186e','#7a3a9a');stars({n:80,a:.7});sphere(1600,170,74,'#ffe9b8',{shade:.4});
    city(800,{c:'#2c155c',win:'#ff9a56',n:15,h:430,seed:5,lit:.28});box(-900,800,3800,30,'#4a2a86');box(-900,828,3800,500,vgrad(828,1080,'#2a1258','#150830'));
    // tiệm
    box(560,250,800,560,'#5b2a86',10);box(560,250,800,54,'#7a45b0',10);for(let i=0;i<9;i++){const x=570+i*87;path(`M${x} 330h87v54q-43 34-87 0Z`,i%2?X.giay:'#ff7a3c')}box(560,316,800,18,'#3a1766');
    box(612,424,470,330,'#1a0a35',10);box(1130,420,170,390,'#1a0a35',10);box(1144,434,142,376,vgrad(434,810,'#d8f27a','#8ed03a'),6);box(1160,620,14,60,'#3a1766',6);
    clip(()=>g.roundRect(624,436,446,306,6),()=>{box(624,436,446,306,vgrad(436,742,'#e9ff9a','#b6e84a'));may(848,730,.62,{ngu:1,bong:0,quet:-1})});box(612,424,470,330,alpha('#ffffff',.0));poly([[640,742],[740,436],[790,436],[690,742]],alpha('#ffffff',.25));
    glow(848,600,520,X.quet,.42);glow(1215,620,300,X.quet,.35);
    // bảng hiệu neon
    const fl=.82+.18*(sin(t*23)>-.7?1:0);box(690,130,540,118,'#1a0a35',20);ring(0,0,0,'#fff');g.save();fade(fl);glow(960,190,340,'#ff7a3c',.5);{const hien=clamp(1-(w-.01)/.1);if(hien>.02){fade(hien);text(960,192,'COPY SHOP',84,{c:'#ffe9b8',w:900})}}g.restore();line(740,250,740,130,'#1a0a35',10);
    // đường ướt phản chiếu, xe đạp, mèo
    for(let i=0;i<8;i++){g.save();fade(.3);box(620+30*sin(i*2)+i*14,850+i*28,480-i*30,9,i%2?X.quet:'#ff9a56',5);g.restore()}
    const cx=lerp(-120,560,clamp(t/2.4)),ck=t*9;at(cx,812,0,1);for(const d of[0,1,2,3])limb(d<2?-46:44,-46,(d<2?-46:44)+20*sin(ck+d*PI/1.1),0,26,26,1,'#120630',11);path('M-66-52C-60-86 40-84 66-66C72-40 40-34-10-36C-50-34-66-34-66-52Z','#120630');dot(78,-82,28,'#120630');poly([[58,-98],[62,-128],[80,-108]],'#120630');poly([[80,-108],[98,-126],[100,-94]],'#120630');curve(-62,-60,-110,-70,-104,-130+8*sin(t*4),'#120630',11);for(const d of[72,92])dot(d,-84,5,X.quet);done();
    for(let i=0;i<7;i++){const a=t*(2+i*.3)+i*2;dot(1215+60*cos(a)*(1+.3*i),470+40*sin(a*1.4),5,'#fff6c8')}
    leafy(40,1130,1.25,.3,{a:'#150830',b:'#22104a'});leafy(1890,1130,1.3,-.3,{a:'#150830',b:'#22104a'})};
  if(w<.98){const k=lerp(1.0,1.12,min(1,t/2.4))*pow(3.6,w);camera(lerp(960,848,w),lerp(540,600,w),k);ph();done()}
  if(w>.45){const a=smooth((w-.45)/.4);g.save();fade(a);const z=lerp(1.35,1,outCubic((w-.45)/.55));camera(960,540,z+.05*s.p);tiem();const wk=s.hit('You start');glow(960,560,700,X.quet,.2+.25*n);
    may(960,930,1.36,{ngu:clamp(1-(s.hit('Welcome')-.25)/.35)*.97,look:[wk>0?0:.5*sin(t*3),wk>0?.35:-.1],quet:wk>0?frac(wk*.9)*1:-1,rung:wk>0?1:0,vui:1});done();g.restore();
    // bàn tay bạn đưa bảng tên vào
    const hb=outBack(clamp((wk+.3)/.5));if(hb>0){at(lerp(2300,1640,hb),lerp(1300,860,hb),PI+.5,1.05);tay(0,0,0,1,{nam:.9,ao:'#ff7a3c'});done();at(lerp(2300,1545,hb),lerp(1300,800,hb),.08);box(-110,-70,220,140,X.giay,18);box(-110,-70,220,40,'#d9552f',18);dot(-62,24,30,X.tim);dot(-62,14,13,'#ffd9a0');box(-20,6,104,14,X.tim,7);box(-20,32,70,12,'#b9a4e0',6);done()}}
  vignette(.35,'#0d0524')},
'ban-sao'(s){const t=s.t,l=s.hit('It was lost'),B=s.on('It was lost',.8,.25,inOut),C=s.on('You can only',.8,.3,inOut),c0=s.hit('You can only');
  if(B<1||C>0){ // mặt kính nhìn thẳng từ trên
    bg('#3a1766','#4a2286','#5b2a86');const kC=C>0?s.on('last copy',.9,-.15,inOut):0,z=B<1?lerp(1.3,1.12,t/3):lerp(1.12,2.1,kC);camera(lerp(960,1090,kC),lerp(540,650,kC),z);for(let i=0;i<14;i++)box(-200+i*180,-200,4,1500,'#ffffff0c');
    box(150,70,1620,940,'#a7cf9a',44);box(150,70,1620,40,'#e9f3d0',30);box(230,140,1460,800,'#0c3a44',20);box(250,160,1420,760,vgrad(160,920,'#125a5c','#0c3f4d'),14);for(let i=0;i<21;i++)line(300+i*66,160,300+i*66,i%5?178:192,'#7fe0d0',4);
    const q=B<1?clamp((t-.35)/1.7):clamp((c0-1.0)/1.5),qx=lerp(180,1740,q),on=q>0&&q<1;
    if(on){glow(qx,540,620,X.quet,.75)}
    const inn=B<1?1:outBack(clamp(c0/.55));const gx=B<1?960:lerp(2700,960,inn);
    if(C>0){giay(lerp(960,-700,outCubic(clamp((c0+.1)/.5))),540,2.35,PI/2-.03,'tl',{c:'#e9dcc0',bong:1})}
    if(on)box(qx-36,150,72,780,'#f4ffd0',30);
    giay(gx,540,2.35,PI/2+.02,'tl',{la:C>0?1:0,ngon:C>0?1.12:1});
    if(on){g.save();g.globalCompositeOperation='screen';poly([[qx-60,140],[qx+60,140],[qx+60,940],[qx-60,940]],hgrad(qx-90,qx+90,'#c9ff5a00','#e9ffa0','#c9ff5a00'));g.restore()}
    // tay đẩy tờ mới vào
    if(C>0){const hx=gx+470+520*smooth((c0-.75)/.5);tay(hx+190,700,PI+.16,1.35,{ao:'#ff7a3c',lat:-1})}else{const hx=lerp(1430,2500,smooth((t-.05)/.6));tay(hx+190,700,PI+.16,1.35,{ao:'#ff7a3c',lat:-1})}
    // Đom là bóng đèn: ngồi trên mép máy, chỉ bụng sáng khi quét
    done()}
  const V=B*(1-C);if(V>0){g.save();fade(V);bg('#120630','#2a1058','#4a1f7a');const go=max(0,l+.4)*3.4;glow(960,470,520,'#ff9a56',.5);
    for(let i=70;i>=0;i--){const d=i+1-frac(go),kk=1/(d*.085+.1),id=i+floor(go),aa=id*.36,x=960+cos(aa)*(250*kk*.62+20),y=500+sin(aa)*(170*kk*.62+12);if(kk>6)continue;g.save();fade(clamp(1.3-d/62)*clamp((d-.25)*1.5));giay(x,y,kk*.2,.35*sin(id*1.9),'tl',{c:mix(X.giay,'#7a4aa0',clamp(d/56)),muc:mix(X.muc,'#5b2a86',clamp(d/56)),ngon:1.4-.015*min(40,d),sau:1.1-.01*d,bay:.6,lem:id%4===0?.8:0});g.restore()}
    for(let i=0;i<20;i++)dot(960+500*(rand(i)-.5),470+300*(rand(i+7)-.5),3+3*rand(i),alpha('#ffe9b8',.4+.4*sin(t*2+i)));g.restore()}
  vignette(.35,'#0d0524')},
'ban-ve'(s){const t=s.t,A=[s.at('A moth'),s.at('A mushroom'),s.at('A whale'),s.at('A lizard')],h=A.map(a=>t-a),st=640;
  const cx=lerp(-1500,960,inOut(t/max(1,A[0]+.1)))+st*(smooth((h[1]+.3)/.6)+smooth((h[2]+.3)/.6)*1.05+smooth((h[3]+.3)/.6)*1.15);
  bg('#ff8f7a','#ff6f86','#a8407e');
  g.save();g.translate(-cx*.35,0);for(let i=-3;i<16;i++){box(i*260,140+80*rand(i),200,900,alpha('#7a2468',.22),20);dot(i*260+100,230+70*rand(i+4),46,alpha('#ffd0a0',.35))}g.restore();g.save();g.translate(-cx*.62,0);for(let i=-6;i<14;i++){box(i*330,420+90*rand(i+3),150,700,alpha('#5b1a5a',.4),16);for(let j=0;j<4;j++)box(i*330+18,450+90*rand(i+3)+j*70,114,44,alpha('#ff9a7a',.4),8)}g.restore();
  camera(cx,540+20*sin(t*.8),1.06);
  // băng chuyền giấy
  box(-2700,800,7000,34,'#5b1a5a',12);box(-2700,834,7000,400,vgrad(834,1100,'#8a2f70','#4a1450'));for(let i=0;i<41;i++){const x=-2700+i*170;dot(x+60,860,34,'#3a1040');at(x+60,860,cx/34);box(-28,-5,56,10,'#c9578a',4);done()}
  const T0=[[960,'buom'],[960+st,'nam'],[960+st*2.05,'voi'],[960+st*3.2,'tl']];
  [-1960,-1490,-1020,-550,-80,390,960+st*4.1].forEach((x,i)=>{giay(x,640+4*sin(t*5+i),1,.05*sin(t*2+x),['ca','tl','nam','buom','voi','ca','nam'][i],{bay:.5})});
  T0.forEach(([x,k],i)=>{const q=clamp((h[i]+.12)/.45),e=outBack(q);if(q<1){at(x,790,0,1,1-smooth(q)*.92);giay(0,-165,1.08,.04*sin(t*3+i),k,{bay:.4});done()}
    if(q>0){giay(x,802,1.0,0,'',{bong:0,lat:1.3,h:18,w:240});burst(x,620,h[i],{n:18,r:330,c:[X.giay,'#ffd36b',X.la],size:15,dur:.7,seed:i});at(x,800,0,1.32*e);const u=max(0,h[i]);
      if(k==='buom'){const f=.55+.45*sin(t*13);at(0,-200+14*sin(t*3),.08*sin(t*2));for(const d of[-1,1]){at(0,0,0,d*lerp(.45,1,f),1);path('M0-10C30-120 150-130 142-40C134 6 50 12 0 0Z','#8a5ad0');path('M8-14C40-96 124-102 118-44C108-14 50-6 8-6Z','#c79aff');path('M0 6C50 6 110 40 88 86C62 116 14 70 0 22Z','#ff9a56');dot(86,-56,24,X.giay);dot(86,-56,13,X.muc);done()}path('M-22-50C-30 10-20 70 0 84C20 70 30 10 22-50Z','#f3e2ff');for(let i=0;i<3;i++)curve(-20,-6+i*22,0,6+i*22,20,-6+i*22,'#a070d0',6);dot(0,-62,34,'#f3e2ff');for(const d of[-1,1]){curve(d*10,-90,d*30,-136,d*70,-140,'#5b2a86',7);for(let j=0;j<5;j++)line(d*(22+j*10),-114-j*5,d*(30+j*11),-132-j*4,'#5b2a86',4)}eyes(0,-64,13,{gap:2.3,look:[.2,.2],mood:.6});mouth(0,-46,14,{smile:.6});done()}
      if(k==='nam'){const sq=1+.05*sin(t*5);at(0,0,0,1/sq,sq);path('M-52-6C-40-70-52-120-60-150H60C52-120 40-70 52-6Q0 14-52-6Z','#fff0d0');path('M10-150H60C52-120 40-70 52-6Q30 4 14 4C30-40 26-110 10-150Z','#e8cfa0');path('M-150-130C-150-250-70-300 0-300C70-300 150-250 150-130C90-104-90-104-150-130Z','#e8453c');path('M-150-130C-90-104 90-104 150-130C150-150 148-164 144-178C80-140-60-140-148-160Z','#b52a45');for(const[a,b,c] of[[-70,-210,26],[24,-244,32],[92,-182,20],[-14,-170,15]])oval(a,b,c,c*.8,'#fff6df');eyes(0,-78,15,{gap:2.4,look:[.3,-.1]});mouth(0,-50,22,{smile:.9,open:.2});done();for(let i=0;i<8;i++){const v=frac(t*.35+i/8);g.save();fade(sin(v*PI)*.8);dot(-120+i*34+20*sin(t+i),-110+v*90,5,'#ffe9b8');g.restore()}}
      if(k==='voi'){at(0,-130+10*sin(t*2),.03*sin(t*1.7));path('M-210 10C-206-110-80-140 40-110C124-88 160-40 196-60C184-100 206-130 250-136C244-100 246-70 228-46C214 50 120 104-10 104C-130 104-214 84-210 10Z','#3f7fd0');path('M-208 24C-120 60 60 60 200 0C170 66 100 104-10 104C-130 104-206 86-208 24Z','#d8efff');for(let i=0;i<6;i++)curve(-190+i*34,46+i*3,-176+i*36,74,-150+i*36,92,'#8fbfe6',5);path('M-20 60C-10 110 30 140 66 138C62 104 40 70 20 56Z','#2f62ac');eye(-128,-14,17,{look:[-.3,.1]});curve(-206,20,-160,44,-104,26,'#1f4a8a',6);for(const d of[-1,0,1]){const v=frac(t*.9+d*.2);for(let j=0;j<4;j++)dot(-70+d*(18+j*13)*1.2,-130-60*sin((j+1)/5*PI)-j*10-14*v,9-j,'#c8f0ff')}done()}
      if(k==='tl'){const q=[[34,-236],[6,-190],[-30,-130],[-40,-64],[-96,-24],[-190,-26],[-260,-70+12*sin(t*3)]];lan(q,{w:50,goc:-.12,look:[-.6+.2*sin(t),-.25],lid:.42,mat:1.1,vui:-.9,yem:.25+.2*sin(t*2.4),chan:[{u:.09,x:44,y:-140,b:1,r:-2.6,xa:1},{u:.4,x:10,y:-4,b:-1,r:0,xa:1},{u:.43,x:-60,y:-4,b:-1,r:0},{u:.12,x:-36,y:-120,b:-1,r:2.6}]})}
      done()}});
  done();
  leafy(80,1180,1.1,.35,{a:'#4a1450',b:'#6a1f62'});leafy(1850,1180,1.1,-.35,{a:'#4a1450',b:'#6a1f62'});vignette(.25,'#4a1048')},
'bay-muoi'(s){const t=s.t,m=s.on('And when',.9,.2,inOut),n=s.on('seventy',.45,.15),z=lerp(1.35,1.0,m)+.05*s.p;bg('#2a0f5e','#5a1f7a','#b0407a');
  for(let i=0;i<9;i++)glow(W*rand(i+3),H*rand(i*3+1),260+200*rand(i),i%2?'#ff7a6a':'#7a4ae0',.35);
  // sợi DNA mờ phía xa
  const soi=(dk,S,off,al)=>{g.save();fade(al);const N=54,L=[];for(let i=0;i<=N;i++){const u=i/N,x=lerp(-420,2340,u),y0=760-u*440+130*sin(u*5+off)+dk,a=u*TAU*3.1+t*.55+off;L.push([x,y0,a,u])}
    const R=150*S;const ve=(i,front)=>{const[x,y,a]=L[i];const c=cos(a);if((c>0)!==front)return};
    for(let i=0;i<N;i++){const[x,y,a,u]=L[i],h=sin(a)*R,c=cos(a);const er=S>=1&&[9,17,23,31,38,44].includes(i),sx=lerp(-.05,1.1,clamp((t-.2)/(s.d*.82))),lit=er?smooth((sx-u)*14):0,cc=[['#ffd36b','#ff8a5c'],['#7fe3d4','#5fae2c'],['#ff9ac0','#ffd36b'],['#c9a4ff','#7fe3d4']][i%4];const pop=er?1+.45*bump(sx-u,0,.03,.08,.2):1;
      g.save();g.lineCap='butt';line(x,y+h,x,y,cc[0],24*S*pop);line(x,y,x,y-h,lit>.5?'#ff4b3e':cc[1],24*S*pop);g.restore();if(lit>.5&&abs(h)>30){dot(x,y-h*.5,17*S,'#fff0c0');ring(x,y-h*.5,30*S+6*sin(t*7+i),'#ff4b3e',6)}}
    for(const d of[1,-1])for(let i=0;i<N;i++){const p=L[i],q=L[i+1],f=cos(p[2])*d>0;line(p[0],p[1]+d*sin(p[2])*R,q[0],q[1]+d*sin(q[2])*R,f?(d>0?'#fff0d0':'#ffcf9a'):(d>0?'#b98ac0':'#a06aa8'),(f?30:20)*S)}
    g.restore()};
  camera(lerp(760,980,m),lerp(700,560,m),z);soi(-330,.42,2,.35);soi(330,.5,4,.4);soi(0,1.15,0,1);
  // vệt sáng chép chạy dọc sợi
  const u=lerp(-.05,1.1,clamp((t-.2)/(s.d*.82))),px=lerp(-420,2340,u),py=760-u*440+130*sin(u*5);glow(px,py,330,X.quet,.9);box(px-14,py-230,28,460,'#f4ffd0',14);done();
  // nhân vật: enzyme không cần; số
  if(n>0){at(1500,790,-.03,1);tag(0,0,'70',{p:n,size:150,b:'#ff4b3e',r:0,pad:40});done()}
  for(let i=0;i<9;i++){const k=frac(rand(i)+t*.05);g.save();fade(.5);cell(W*k*1.2-100,H*rand(i+2),30+40*rand(i),{c:'#d05a9a',nuc:null,seed:i});g.restore()}vignette(.4,'#1a0538')},
'khong-sao'(s){const t=s.t,a=s.hit('smudge'),b=s.hit('missing dot'),mv=lerp(0,150,s.p);bg('#ffd9a8','#ffb98a','#e88a7a');
  // đường chân trời bằng giấy, chữ in như đồi mực
  const gA=s.on('A smudge',.7,.45,inOut),gB=s.on('a missing dot',.7,.35,inOut),rol=b>-.2?inCubic(clamp((b+.2)/1.3)):0;glow(1450,250,620,'#fff6df',.9);camera(lerp(lerp(1120-60*s.t,760,gA),1500+620*rol,gB)+mv*.2,lerp(lerp(560,800,gA),770,gB),lerp(lerp(1.02+.03*s.t,1.75,gA),1.5,gB));
  g.save();g.translate(-mv*.3,0);at(330,420,0,1.25);box(-150,-250,300,300,'#8a4a9a',30);box(-150,-130,300,180,'#4a2070',30);box(-90,-310,180,70,'#5b2a86',14);box(-120,-220,60,150,'#ffffff44',20);done();at(1560,470,.32,1.25);box(-56,-640,112,700,'#ff8a4a');box(-56,-640,38,700,'#ffae6a');box(20,-640,36,700,'#d9552f');poly([[-56,60],[56,60],[0,190]],'#ffe0b0');done();at(1010,430,0,1);for(let i=0;i<7;i++)box(-230+i*6,-34-i*30,430,26,i%2?'#ffd0b0':'#fff0dc',6);done();g.restore();
  for(let i=0;i<3;i++){hills(400+i*26,['#f3dcb4','#f8e6c2','#fdf0d4'][i],{amp:18+i*6,seed:i+3,n:7})}
  box(-600,470,3200,1100,vgrad(470,1080,'#fff3d8','#f1dbb0'));
  for(let i=0;i<46;i++){const y=480+610*pow(rand(i+2),1.6),k=(y-380)/420,x=-300+2600*rand(i*3);curve(x,y,x+60*k,y-14*k,x+150*k,y+6*k,i%2?'#e6cfa0':'#fff9ea',4*k)}
  // chữ khổng lồ theo phối cảnh
  const chu=(x,y,sx,sy,c,ch)=>{at(x,y,0,sx,sy);g.save();g.transform(1,0,-.35,1,0,0);text(0,0,ch,300,{c,w:900,qa:false});g.restore();done()};
  ['T','G','C','A','A','G','T','C','T','A'].forEach((c,i)=>chu(-160+i*250,528,.42,.17,'#8a6a98',c));['A','C','T','G','A','T','C'].forEach((c,i)=>chu(-120+i*390,672,.84,.42,'#553378',c));
  ['G','A','T'].forEach((c,i)=>chu(260+i*760,915,1.75,.92,X.muc,c));
  // giọt mực rơi, lem
  const x=700,y=885;if(a<0){const k=clamp((a+.65)/.65);if(k>0){at(x,lerp(-160,y-40,inCubic(k)),0,1.5);path('M0-74C30-30 42-8 42 14A42 42 0 0 1-42 14C-42-8-30-30 0-74Z',X.muc);oval(-15,12,9,16,'#8a6ac0',.3);done()}}
  else{const k=elastic(a/1.1);at(x,y,0,k,k*.42);const p=[];for(let i=0;i<22;i++){const q=i/22*TAU,r=190*(.72+.5*rand(i*3)*(i%2));p.push([cos(q)*r,sin(q)*r])}smoothPts(p);fill(X.muc);done();oval(x-60,y-34,52,9,'#6a4aa0');if(a>.45)eyes(x+10,y-4,17,{gap:2.6,look:[.2+.5*sin(t*2),-.5],mood:.7,shut:a<.6?1:undefined});for(let i=0;i<9;i++){const q=rand(i)*PI+PI,v=260+260*rand(i+3),tt=min(a*1.3,.9);const yy=y+sin(q)*v*tt+900*tt*tt;if(yy<y+60)dot(x+cos(q)*v*tt*1.4,yy,20*(1-tt*.5),X.muc)}burst(x,y-30,a,{n:12,r:300,c:X.muc,size:20,dur:.6})}
  // dấu chấm lăn đi mất
  const k=b>-.2?inCubic(clamp((b+.2)/1.3)):0,dx=1430+k*900,rr=66,hop=b>-.9&&b<-.2?-60*sin((b+.9)/.7*PI):0;softShadow(1430,960,90,16,.18);if(k>0)ring(1430,930,0,'#fff');g.save();if(b>-.2){g.setLineDash([16,14]);oval(1430,946,74,28,'#e6cfa0');g.setLineDash([])}g.restore();at(dx,900+hop,0,1);softShadow(0,64,64,12,.3);at(0,0,k*900/rr);dot(0,0,rr,X.muc);oval(-22,-26,18,10,'#8a6ac0',-.6);done();if(k<.6)eyes(0,-6,15,{gap:2.6,look:[.7,b<-.2?-.3:.1],mood:.5});for(const d of[-1,1]){const w=b>-.2?t*22+(d>0?PI:0):0;if(k<=0||k<1)limb(d*18,54,d*22+24*sin(w)*(k>0?1:0),84-max(0,cos(w))*14*(k>0?1:0),18,20,-1,X.muc,9)}done();
  done();vignette(.22,'#8a3a4a')},
'hat-hoi'(s){const R=s.on('It is like',.6,.3,inOut),t0=s.t;if(R<1){const n=s.hit('never picks');bg('#2b1259','#4a2286','#6a2f96');g.save();g.translate(960,540);const kz=lerp(1.0,1.12,s.t/5);g.scale(kz,kz);g.translate(-960,-540);for(let r=0;r<4;r++){box(-100,170+r*230,2200,22,'#20103f');for(let i=0;i<22;i++){const h=40+110*rand(i+r*31);box(-80+i*100,170+r*230-h,84,h,['#ffd9a0','#c9f5b0','#e8dcff','#ff9a7a'][(i+r)%4],4);for(let j=1;j<h/16;j++)box(-80+i*100,170+r*230-j*16,84,3,'#2b125933')}}
    glow(960,560,800,X.quet,.22);const cu=n>0?frac(n*1.25):0;may(960,1330,2.35,{look:n<0?[sin(t0*4)*.8,.75]:[.9*sin(t0*2.2),-.5+.5*cos(t0*2.7)],bong:0,quet:n>0?cu:-1,vui:.9,rung:n>0?.7:0});
    // kính lão
    if(n<.6){const kx=n>0?inCubic(n/.6):0;at(960,625+500*kx,.5*kx);for(const d of[-1,1]){ring(d*193,0,150,'#ff7a3c',18);g.save();fade(.18);dot(d*193,0,142,'#ffffff');g.restore()}curve(-46,-10,0,-46,46,-10,'#ff7a3c',18);done()}
    // tờ giấy cầm ngược, rồi nhả giấy lem lung tung
    if(n<0){giay(960,985+10*sin(t0*3),1.5,PI+.05*sin(t0*2),'tl',{bay:.4})}else for(let i=0;i<8;i++){const q=n-.25-i*.3;if(q<0)continue;const a=-PI/2+(i%2?1:-1)*(.5+.3*rand(i)),d=900*an(q,1.5);giay(960+cos(a)*d*1.2,900+sin(a)*d+240*q*q,.4+1.0*an(q,2),(i%2?1:-1)*q*1.6,'tl',{lem:.8+rand(i),ngon:.6+1.4*rand(i+4),sau:.7+.6*rand(i+8),bay:1})}g.restore();vignette(.35,'#0d0524')}
  if(R<=0)return;g.save();if(R<1){g.beginPath();poly2([[W*(1-R*1.35),0],[W+9,0],[W+9,H],[W*(1-R*1.35)+W*.3,H]]);g.clip()}const t=s.t,a=s.hit('sneezing'),b=s.on('and hoping',.8,.1,inOut),c=s.hit('better cake'),bz=clamp((a+.7)/.7),ne=a>0?exp(-a*5):0;bg('#ffe58a','#ffc94f','#ff9d3c');
  camera(lerp(lerp(900,860,bz),1190,b),lerp(560,590,b),lerp(1.02,1.2,b)+.03*ne);
  // bếp
  stamp('bep',-200,-100,2400,1300,()=>{g.translate(200,100);for(let y=0;y<9;y++)for(let x=0;x<20;x++)box(-200+x*120+2,-100+y*90+2,116,86,(x+y)%2?'#ffd978':'#ffe08c',10);box(-100,150,760,24,'#a8553a',8);for(let i=0;i<7;i++){const h=60+50*rand(i+2);box(-70+i*104,150-h,74,h,['#e8453c','#5fae2c','#fff0d0','#7a45b0','#ff9a56'][i%5],14);box(-60+i*104,132-h,54,20,'#a8553a',6)}
    for(let i=0;i<5;i++){line(860+i*90,90,860+i*90,150,'#7a3a2a',8);if(i%2){oval(860+i*90,196,34,46,'#8a8fb0');}else{box(842+i*90,150,36,90,'#c9cde6',10)}}box(800,82,470,14,'#7a3a2a',7)});
  // lò
  box(1330,330,500,640,'#c8413a',26);box(1330,330,500,110,'#e8625a',26);for(let i=0;i<4;i++)dot(1410+i*112,386,24,'#fff0d0');const mo=smooth((c+.35)/.4);box(1376,476,408,330,'#4a1428',16);if(1){glow(1580,650,300,'#ff9a3c',.5+.2*sin(t*6))}
  // bánh cắm cá
  const up=outBack(clamp((c+.2)/.55));if(up>0){at(1580,lerp(800,650,up)-0,.0,lerp(.7,1.25,up));if(c<4){softShadow(0,96,170,20,.35);box(-170,78,340,18,'#d8dcf0',9);box(-136,-24,272,104,'#e89a5a',18);box(-136,16,272,18,'#fff0d0');path('M-146-10C-150-50 150-50 146-10C140 20 116 0 100 18C84 36 66 0 40 16C14 34-10 0-34 16C-56 32-78 2-100 16C-124 26-142 14-146-10Z','#ff8fb0');at(20,-112,-1.35+.06*sin(t*7));path('M-90 0C-50-46 30-42 60 0C30 42-50 46-90 0Z','#5a9ad0');poly([[50,0],[104,-40],[90,0],[104,40]],'#3f7fb8');eye(-52,-8,13,{look:[0,.4],mood:1});curve(-84,10,-72,16,-60,10,'#1f3a6a',5);done();at(-80,-60,-.25);box(-8,-54,16,60,'#7a45b0',6);path('M-26-60h52l-8-34h-36Z','#d8dcf0');done()}done();smoke(1500,560,{n:7,h:260,w:34,c:'#fff6df',lean:-60})}
  if(mo<1){at(1376,806,0,1,1-mo*.0);g.save();fade(1-mo);box(0,-330,408,330,'#7a2438',16);box(40,-280,328,190,'#ffb45a',14);box(60,-300,288,18,'#fff0d0',9);g.restore();done()}
  box(-400,850,2800,40,'#a8553a',10);box(-400,884,2800,500,'#8a3f2f');for(let i=0;i<9;i++)box(-300+i*320,920,280,260,'#7a3426',14);
  // đầu bếp
  const x=560,y=850,lean=lerp(0,-.2,bz)*(a<0?1:0)+.34*ne;at(x,y,lean);path('M-170 60C-190-140-150-260 0-270C150-260 190-140 170 60Z','#fff6ea');path('M40-264C150-250 190-140 170 60H90C120-60 110-200 40-264Z','#e8d8d0');for(let i=0;i<3;i++)dot(-20,-190+i*70,10,'#c8413a');path('M-80-262C-40-220 40-220 80-262L60-290H-60Z','#c8413a');
    dot(-104,-366,24,'#b9694c');dot(0,-380,112,'#c9785a');path('M-112-400C-120-440 120-440 112-400C90-424-90-424-112-400Z','#3a1c28');box(-104,-500,208,94,'#ffffff',16);for(let i=0;i<5;i++)dot(-88+i*44,-520-14*(i%2),48,i%2?'#fff':'#f3e8f5');box(-104,-436,208,26,'#e8dcec',8);
    const sh=a>-.5&&a<.5?1:blink();eyes(10,-388,18,{gap:3.4,look:b>.5?[.9,.2]:a<-.6?[.3,.6]:[.4,-.4],shut:sh,mood:a>.6?.8:0,bc:'#3a1c28'});path('M4-370C30-372 46-350 34-334C20-324 0-330 0-344Z',mix('#b9694c','#ff5a4a',clamp(bz)));if(ne>.05)oval(26,-306,28,34*ne+10,'#5b1420');else mouth(16,-312,40,{smile:c>0?-.5:bz>0?-.2:.5,open:c>0?.5:bz*.6});if(a>0)for(const d of[-1,1])curve(18+d*8,-324,18+d*60,-340,18+d*70,-316,'#3a1c28',13);else for(const d of[-1,1])curve(18+d*8,-324,18+d*60,-336,18+d*74,-344,'#3a1c28',13);done();
  // hai tay giữ tờ công thức
  const rx=930+22*ne,ry=690,rr=.1+.12*ne;limb(430,660,rx-150,ry+70,190,220,1,'#fff6ea',72);dot(rx-150,ry+70,36,'#c9785a');at(rx,ry,rr,1.12);path('M-150-150Q0-172 150-150L140 160Q0 140-150 160Z','#fff6df');box(-110,-118,150,16,'#c8413a',8);at(80,-76,0,.42);box(-70,-20,140,60,'#e89a5a',12);path('M-76-10C-80-46 80-46 76-10Z','#ff8fb0');done();
    for(let i=0;i<12;i++){const X0=-112+(i%3)*66,Y0=-62+floor(i/3)*48;const f=a>0?an(a-.02*i,2.4):0,fx=X0+f*(260+240*rand(i)),fy=Y0+f*(-220+440*rand(i+5));if(f<.02||rand(i+30)<.55){at(f>0&&rand(i+30)>=.55?fx:X0,Y0,0);box(0,0,48+10*(i%3),12,'#5b2a4a',6);done()}else{g.save();fade(1-f*.6);at(fx,fy,f*6);box(0,0,48,14,'#5b2a4a',6);done();g.restore()}}if(a>0)for(let i=0;i<9;i++)oval(-90+rand(i)*200,-90+rand(i+3)*200,10+10*rand(i),8,alpha('#9ad0c0',.75*an(a,5)));done();limb(690,690,rx+150,ry+90,190,200,-1,'#efe2dc',72);dot(rx+146,ry+90,36,'#c9785a');
  if(a>0&&a<.7)for(let i=0;i<30;i++){const k=outCubic(a/.7),an1=-.5+rand(i)*1.0,d=700*k*(.3+.8*rand(i+4));dot(640+cos(an1)*d,540+sin(an1)*d,11*(1-k)+2,'#e8fff4')}
  done();vignette(.2,'#8a3a1a');g.restore()},
});

// ==== src/20-nhung.js
// ===== CHƯƠNG 2: lỗi có trước hay mối nguy có trước. Phép thử miếng nhung =====
// vi khuẩn tròn mập, mặt đơn giản. chet 0..1 xẹp, ao = áo mưa (kháng thuốc)
function khuan(x,y,s,o={}){const {c='#ffb34a',chet=0,ao=0,t=T,i=0,look=[0,0],mat=1,vui=.5,r=0,shut}=o,q=1+.04*sin(t*3+i)*(1-chet);at(x,y,r,s/q,s*q*lerp(1,.34,chet));const b=mix(c,'#8a6a98',chet*.85);
  for(let k=0;k<5;k++)curve(-46+k*23,-6,-52+k*24+6*sin(t*5+k+i),18,-46+k*23,22,dark(b,.3),7);
  path('M-74-52C-74-112 74-112 74-52C80 8-80 8-74-52Z',b);path('M18-96C66-90 74-74 74-52C78-14 30-6 0-8C46-24 50-66 18-96Z',dark(b,.16));oval(-34,-76,20,10,lite(b,.45),-.4);
  if(ao){path('M-84-46C-90-130 90-130 84-46C88 2 60 12 50 12C62-40 40-92 0-92C-40-92-62-40-50 12C-60 12-88 2-84-46Z','#ffd42e');path('M30-104C74-96 88-76 84-46C88 2 60 12 50 12C58-30 54-70 30-104Z','#e8a81a');for(let k=0;k<2;k++)dot(-66,-30+k*22,5,'#b5651a')}
  if(mat){if(chet>.5){for(const d of[-1,1]){line(d*20-8,-62,d*20+8,-46,'#3a1a50',6);line(d*20+8,-62,d*20-8,-46,'#3a1a50',6)}}else{eyes(0,-56,12,{gap:3.2,look,shut:shut??blink(t,i*.37),mood:o.mood||0});mouth(0,-34,18,{smile:vui,open:o.open||0})}}done()}
// đĩa petri nhìn từ trên; dom = danh sách [góc, bán kính tỉ lệ, cỡ, kháng]
const DOM=[];for(let i=0;i<64;i++)DOM.push([rand(i*3+1)*TAU,.9*sqrt(rand(i*7+2)),.55+.75*rand(i+5),[7,22,41].includes(i)]);
function dia(x,y,r,o={}){const {thach='#ffcf7a',mo=1,hien=1,thuoc=0,dau=0,c='#c9553f',ck='#ff8a2a',nap=0}=o;softShadow(x+r*.08,y+r*.16,r*1.12,r*1.1,.35);dot(x,y,r*1.06,'#d9f3f0');dot(x,y,r*1.01,'#8fc9c8');dot(x,y,r*.97,mix(thach,'#a07ae0',thuoc));g.save();fade(.35);dot(x-r*.2,y-r*.25,r*.6,lite(mix(thach,'#a07ae0',thuoc),.4));g.restore();
  DOM.forEach(([a,k,z,kh],i)=>{const px=x+cos(a)*k*r*.9,py=y+sin(a)*k*r*.9,h=clamp(hien*1.6-rand(i+90)*.6);if(h<=0)return;const song=kh?1:mo,R=r*.052*z*h;if(song<=.02)return;g.save();fade(song);dot(px+R*.2,py+R*.25,R,'#7a3a2a55');dot(px,py,R,kh&&thuoc>.3?ck:c);dot(px-R*.25,py-R*.3,R*.4,'#ffffff88');g.restore();if(kh&&dau>0)ring(px,py,r*.12*outBack(dau),'#ffffff',r*.018)});
  ring(x,y,r*1.03,'#ffffff',r*.02,-2.6,-1.4);ring(x,y,r*1.03,'#ffffffaa',r*.014,.4,1.0)}
function khoiNhung(x,y,r,o={}){const {in:p=0,k=1}=o;at(x,y,0,k);softShadow(r*.1,r*.2,r*1.15,r*1.1,.4);dot(0,0,r*1.02,'#5b1440');dot(0,0,r*.96,'#8e2560');for(let i=0;i<150;i++){const a=rand(i)*TAU,q=r*.92*sqrt(rand(i+3));line(cos(a)*q,sin(a)*q,cos(a)*q+5,sin(a)*q-9,i%3?'#a8347a':'#741a50',4)}ring(0,0,r*.99,'#d9a0b8',r*.05);if(p>0)DOM.forEach(([a,b,z],i)=>{g.save();fade(p*.8);dot(cos(a)*b*r*.9,sin(a)*b*r*.9,r*.045*z,'#ff9a7a');g.restore()});done()}
// hai nhà khoa học nhìn từ sau lưng, soi đĩa trước cửa sổ
function haiNguoi(s){const t=s.t,u=s.on('Esther',.6,.3),k=outCubic(t/3.5);bg('#0f4557','#14606e','#1c7f86');camera(960,540,lerp(1.18,1.0,k));
  box(420,-60,1080,760,'#0a3040',20);box(450,-40,1020,710,vgrad(-40,670,'#ffd98a','#ffb27a','#ff8f7a'),10);clip(()=>g.rect(450,-40,1020,710),()=>{sun(1120,250,90,{halo:2});for(let i=0;i<7;i++){box(440+i*160,430-80*rand(i+3),130,400,'#c95a6a');box(470+i*160,470-80*rand(i+3),24,30,'#ffd98a')}tree(560,720,1.1,{c:'#7a3a6a',tr:'#5b2a56'});tree(1420,740,1.3,{c:'#7a3a6a',tr:'#5b2a56'})});for(const x of[780,1120])box(x,-40,20,710,'#0a3040');box(450,300,1020,18,'#0a3040');
  for(const x of[-40,1540]){for(let r=0;r<4;r++){box(x,150+r*170,420,18,'#0a3040',6);for(let i=0;i<6;i++){const h=60+60*rand(i+r*7+x);box(x+14+i*66,150+r*170-h,48,h,['#2fa89a','#ff9a56','#ffe3a0','#c94a6a','#8fd0c0'][(i+r)%5],10);box(x+24+i*66,140+r*170-h,28,14,'#0a3040',4)}}}
  box(-200,850,2400,500,'#0a3040');box(-200,850,2400,24,'#2fa89a');for(let i=0;i<11;i++)dia(140+i*170,866-(i%2)*4,50,{});
  const nguoi=(x,to,toc,da,kieu,nh)=>{at(x,1120+4*sin(t*1.6+x),.02*sin(t*1.1+x),to);path('M-230 60C-240-190-190-330 0-340C190-330 240-190 230 60Z','#f3fffb');path('M60-334C190-310 240-190 230 60H120C150-100 130-260 60-334Z','#c3dfdc');line(0,-330,0,60,'#c3dfdc',6);path('M-80-332Q0-280 80-332L60-372H-60Z','#ffffff');box(-36,-420,72,80,dark(da,.12),20);at(0,-470,nh);
    if(kieu){path('M-128 40C-160-100-90-170 0-170C90-170 160-100 128 40C140 84 70 96 0 92C-70 96-140 84-128 40Z',toc);for(let i=0;i<5;i++)curve(-92+i*46,70,-104+i*50,-30,-60+i*30,-130,lite(toc,.16),9)}else{dot(0,-40,112,da);dot(-110,-24,24,da);dot(110,-24,24,da);path('M-114-20C-126-150 126-150 114-20C96 34 60 46 0 46C-60 46-96 34-114-20Z',toc);path('M-70 40Q0 66 70 40L56 70H-56Z',da)}done();done()};
  const nang=smooth((t-1.0)/1.2),dx=960+20*sin(t*.9),dy=lerp(560,330,nang)+6*sin(t*1.4);
  limb(700,860,dx-120,dy+20,300,320,-1,'#dff3ef',92);dot(dx-118,dy+18,44,'#ffc9a0');nguoi(560,1.0,'#7a3a2a','#ffc9a0',1,.12);nguoi(1370,1.08,'#3a2430','#f0b48a',0,-.1);
  glow(dx,dy,260,'#fff3c0',.6*nang);dia(dx,dy,122,{});for(let i=0;i<4;i++)box(dx-128+(i%2)*4,dy-26+i*20,52,17,'#ffc9a0',8);
  tag(1630,120,'1952',{p:smooth((t-.5)/.4),size:84,b:'#c94a6a',r:.03});done();vignette(.35,'#06222e')}
// cận cực ngang mặt thạch: sợi nhung chạm xuống, nhấc vi khuẩn dính theo. k = 0..1
function soiNhung(k){const t=T,ha=bump(k,0,.36,.5,.95),y0=lerp(-330,60,ha);bg('#4a1038','#8e2560','#e8765a');glow(960,700,900,'#ffb27a',.6);
  for(let i=0;i<30;i++){const x=-60+i*70,q=duong([[x,y0-60],[x+16*sin(i+t),y0+140],[x-12*sin(i*2+t),y0+320+30*rand(i)]],6);dai(q,u=>17-7*u,i%2?'#6a1648':'#7a1c54')}
  path('M-200 800Q960 740 2120 800V1300H-200Z',vgrad(760,1080,'#ffd98a','#f09a3a'));for(let i=0;i<24;i++)oval(2100*rand(i)-60,840+220*rand(i+4),50+40*rand(i),6,'#ffe9b0');
  const V=[150,430,760,1080,1400,1730];V.forEach((x,i)=>{softShadow(x,836,96,16,.3);khuan(x,830,1.35,{i,c:i%2?'#ff8a5a':'#ffb04a',look:[0,-.9],mood:.7,open:ha>.6?.4:0,vui:.2})});
  for(let i=0;i<13;i++){const x=-20+i*164+20*sin(i*3),co=i%2,L=co?600:520+70*rand(i),q=duong([[x,y0-80],[x+30*sin(i+t*1.2),y0+L*.4],[x-24*sin(i*2+t),y0+L*.75],[x+10*sin(i+t*2),y0+L]],7);dai(q,u=>30-12*u,i%3?'#b8387e':'#a02c6c');dai(q,u=>8-3*u,'#e070a8',-1.4);const e=q[q.length-1];dot(e[0],e[1],19,'#d85a9a');
    if(co&&k>.46){const d=.1*sin(t*5+i);at(e[0],e[1],d);khuan(0,112,1.05*outBack((k-.46)/.1),{i:i+2,c:i%4===1?'#ff8a5a':'#ffb04a',look:[.6*sin(i),.8],mood:1,open:.35,vui:.5});done()}}
  box(-200,y0-900,2400,860,'#5b1440');for(let i=0;i<20;i++)dot(-40+i*106,y0-44,40,'#5b1440');vignette(.35,'#2a0620')}
KZ.enter({'nghi-ngo':{type:'iris',x:960,y:560,len:.6},'mieng-nhung':{type:'push',dir:'left',len:.6},'dia-thuoc':{type:'zoom',x:1330,y:560,len:.7},'truoc-bao':{type:'zoom',x:960,y:500,len:.6}});
KZ.film({
'nghi-ngo'(s){const t=s.t,a=s.hit('danger comes'),b=s.on('right mistake',.6,.2),r=s.on('For a long time',1.0,.2,inOut),z=lerp(1.1,1,s.p);camera(960,540,z);bg('#3a1766','#8a2f6a','#ff7a4a');
  // tường gạch, cửa sổ hắt sáng
  g.save();fade(.18);for(let y=0;y<9;y++)for(let x=0;x<16;x++)box(-100+x*140+(y%2)*70,y*92-10,132,84,'#ffffff',6);g.restore();poly([[560,-60],[2000,-60],[2000,880],[760,880]],'#ffb56a');poly([[620,-60],[1960,-60],[1960,860],[800,860]],alpha('#ffe08a',.55));
  // bóng quái vật
  const m=clamp((a+.9)/.9)*(1),q=outBack(m),br=1+.03*sin(t*4);if(m>0){g.save();fade(.9);at(lerp(2300,1380,q),880,0,1.0*br,br*lerp(.8,1,q));path('M-330 0C-360-260-330-520-230-600L-270-760L-150-660C-60-700 60-700 130-660L250-780L220-600C330-500 350-250 330 0Z','#3a0f4a');for(const d of[-1,1])for(let i=0;i<3;i++)at(d*330,-330+i*26,d*(.5-.35*i)+(d<0?PI:0)+.1*sin(t*5+i)),box(0,-16,170,32,'#3a0f4a',16),done();path('M-150-330L-110-250L-70-330L-30-250L10-330L50-250L90-330L130-250L150-330Q0-210-150-330Z','#ff7a4a');for(const d of[-1,1])poly([[d*40,-480],[d*150,-530],[d*130,-440]],'#ffe08a');done();g.restore()}
  box(-400,880,2800,400,vgrad(880,1080,'#5b1f5e','#2a0f40'));box(-400,872,2800,16,'#ff9a5a');
  // tờ giấy nhân vật có tay chân, khiên mọc ra; rồi đảo thứ tự: khiên có trước
  const fear=a>-.4?1:0,sw=r;const px=560,py=612;softShadow(px,884,190,24,.5);for(const d of[-1,1])limb(px+d*46,py+130,px+d*58,880,72,78,-1,X.muc,16);for(const d of[-1,1])box(px+d*58-22+d*8,868,52,18,X.muc,9);
  const sh=fear*2.5*sin(t*46)*(1-b);at(px+sh,py,-.05*fear*(1-b)+.03*sin(t*2));giay(0,0,1.12,0,'',{bay:.25});eyes(0,-52,30,{gap:2.5,look:a>-.5?[.8,-.35]:[sin(t*2)*.6,.1],mood:fear*(1-b)*1.1});mouth(0,18,56,{smile:b>.5?.7:-.5,open:fear*(1-b)*.5});done();
  const kh=max(outBack(b),0);if(kh>0){const hx=px+205;limb(px+118,py+10,hx-30,py+30,90,90,-1,X.muc,16);at(hx,py+30,.05*sin(t*3),kh);path('M-92-116Q0-150 92-116C98 20 60 96 0 134C-60 96-98 20-92-116Z','#ffe08a');path('M-72-98Q0-126 72-98C76 14 46 76 0 106C-46 76-76 14-72-98Z','#5fae2c');path('M0-114Q40-112 72-98C76 14 46 76 0 106Z','#3f8a3a');lanTren(0,0,0,.62,{c:X.giay});done()}
  if(b<=0)limb(px+118,py+10,px+180,py+70+10*sin(t*9),70,70,-1,X.muc,16);limb(px-118,py+10,px-180,py-60*fear+30,80,80,fear?-1:1,X.muc,16);
  // hai tờ thẻ thứ tự bay lên, đổi chỗ qua lại: chưa ai chắc
  if(r>0){dim(.5*r,'#1f0d3d');const ph=smooth(.5+.5*sin((s.hit('For a long time'))*2.6)*1.6),yy=lerp(1500,520,outBack(r));const the=(x,k,c)=>{at(x,yy+8*sin(t*2+x),.03*sin(t+x),1.15);box(-172,-222,360,460,'#12062e66',30);box(-180,-230,360,460,c,30);if(k){path('M-100 110C-110-20-90-100-60-120L-80-180L-30-140C-10-146 10-146 30-140L80-180L60-120C90-100 110-20 100 110Z','#3a0f4a');for(const d of[-1,1])poly([[d*14,-60],[d*56,-80],[d*50,-46]],'#ffe08a')}else{path('M-92-116Q0-150 92-116C98 20 60 96 0 134C-60 96-98 20-92-116Z','#5fae2c');path('M0-134Q50-130 92-116C98 20 60 96 0 134Z','#3f8a3a')}done()};
    const u=lerp(610,1310,ph),v=lerp(1310,610,ph);the(u,1,'#ff9a5a');the(v,0,'#fff0d0');g.save();fade(r);arrow(870,yy,1050,yy,'#ffffff',18,r);text(960,yy-130,'?',150*(1+.06*sin(t*6)),{c:'#ffd36b',w:900});g.restore()}
  done();vignette(.35,'#1f0a3a')},
'mieng-nhung'(s){const V=s.on('pressed a piece',.7,.75,inOut);if(V<1)haiNguoi(s);if(V<=0)return;g.save();if(V<1){g.beginPath();g.arc(760,560,1500*V,0,TAU);g.clip()}const t=s.t,a=s.hit('pressed a piece'),b=s.hit('Then they pressed'),B=s.on('Then they pressed',.9,.4,inOut);bg('#1c7f86','#14606e','#0f4557');
  camera(lerp(760,1330,B),lerp(560,555,B),lerp(1.18,.98,B)+.02*s.p);
  stamp('ban',-300,-200,2900,1600,()=>{g.translate(300,200);for(let i=0;i<10;i++)box(-300,-200+i*170,2900,160,i%2?'#23909680':'#1a748080',0);for(let i=0;i<40;i++)curve(-300+2900*rand(i),-200+1600*rand(i+3),-200+2900*rand(i),-190+1600*rand(i+3),-100+2900*rand(i),-196+1600*rand(i+3),'#ffffff12',5)});
  // đồ trên bàn
  at(180,180,-.3);box(-120,-160,300,400,X.giay,10);for(let i=0;i<8;i++)box(-90,-120+i*40,180+40*rand(i),10,'#8fb8b0',5);dot(110,170,34,'#ffb34a');done();at(60,900,.4);box(-20,-240,40,480,'#ff7a3c',14);poly([[-20,240],[20,240],[0,300]],'#ffe0b0');done();
  at(2230,200,.2);dot(0,0,130,'#ffffff22');dot(0,0,100,'#7a4a2a');ring(0,0,118,'#f3fffb',26);ring(140,0,50,'#f3fffb',22);done();
  const gio2=[1130,1530,1930];
  dia(700,600,250,{c:'#c9553f'});gio2.forEach((x,i)=>{const hi=clamp((b-.95-i*.85)/.6);dia(x,600,186,{hien:hi,thach:'#ffe3a0'})});
  // khối nhung: hạ xuống đĩa gốc, nhấc lên, rồi in lần lượt
  const hv=smooth((a-1.0)/max(.5,s.at('Then they pressed')-s.at('pressed a piece')-1.2));let kx=700,ky=600,kk=1.5,P0=0;const da=clamp((a+.35)/.55),up=smooth((a-.75)/.5);if(a<.75){const e=outCubic(da);kx=lerp(1250,700,e);ky=lerp(-420,600,e);kk=lerp(1.75,1.0,inCubic(da))}else{kx=lerp(700,860,up)+130*hv;ky=lerp(600,360,up)+22*sin(hv*PI*3);kk=lerp(1,1.12,up);P0=1}
  if(b>-.2){const j=clamp(floor((b+.2)/.85),0,3),f=frac((b+.2)/.85),x0=j===0?990:gio2[j-1],y0=j===0?360:600;if(j<3){const m=smooth(f/.5);kx=lerp(x0,gio2[j],m);ky=lerp(y0,600,m)-90*sin(m*PI);kk=f<.5?1.0+.35*sin(m*PI)+.12*(1-m):f<.72?lerp(1.0,.93,sin((f-.5)/.22*PI)):lerp(1,1.12,(f-.72)/.28)}else{const m=smooth((b+.2-2.55)/.6);kx=lerp(1930,2150,m);ky=lerp(600,-300,m);kk=1.2}P0=1}
  if(a>-1.2||b>0){khoiNhung(kx,ky,b>-.2?lerp(238,186,clamp((b+.2)*3)):238,{in:P0,k:kk});tay(kx+300*kk,ky-250*kk,2.36,1.25,{ao:'#f3fffb',da:'#ffc9a0',nam:.35})}
  // tay thứ hai giữ đĩa
  tay(700-330,600+290,-.72,1.2,{ao:'#d8efe8',da:'#f0b48a',nam:.2,lat:1});
  done();{const m0=.95,m1=s.at('Then they pressed')-s.at('pressed a piece')-.45;if(a>m0&&a<m1)clip(()=>g.arc(960,540,1300*min(outCubic((a-m0)/.4),1-inCubic((a-m1+.35)/.35)),0,TAU),()=>soiNhung(clamp((a-m0-.15)/(m1-m0-.35))))}vignette(.35,'#06222e');g.restore()},
'dia-thuoc'(s){const t=s.t,a=s.hit('Almost everything'),b=s.hit('But a few'),C=s.on('And from copy',.8,.2,inOut),wv=clamp((t-.3)/(s.at('Almost everything')+.7)),cx=lerp(-300,2300,wv);
  if(C<1){{const f=smooth(b/1.0);camera(lerp(lerp(900,960,s.p),930,f),lerp(540,700,f),lerp(1.06,1.5,f))}bg('#ffdf8a','#ffb25a','#f0843a');glow(1500,200,600,'#fff6c8',.8);
    // thành đĩa như vách kính xa, đồng thạch
    g.save();fade(.6);path('M-200 470Q960 250 2120 470V540Q960 330-200 540Z','#ffffff88');g.restore();for(let i=0;i<26;i++){const x=(i*97)%2100-60,k=.28;const de=smooth((cx-x)/160)*(i===7?0:1);khuan(x,520+20*sin(i),k,{i,chet:de,mat:0,c:'#e8765a'})}
    path('M-300 540Q960 440 2220 540V1300H-300Z',vgrad(480,1080,'#ffcf6a','#f09a3a'));
    const dam=wv>0?1:0;g.save();g.beginPath();g.rect(-300,430,cx+300+60*sin(t*3),900);g.clip();fade(.62);path('M-300 540Q960 440 2220 540V1300H-300Z',vgrad(480,1080,'#a884f0','#6a3ab8'));g.restore();
    // hàng vi khuẩn gần
    const L=[];for(let i=0;i<9;i++)L.push([40+i*235,690+18*sin(i*2),.95,i]);for(let i=0;i<7;i++)L.push([-20+i*330,930+20*cos(i*2),1.65,i+20]);
    L.forEach(([x,y,k,i])=>{const kh=[3,23,25].includes(i),de=kh?0:smooth((cx-x-90)/200);softShadow(x,y+18*k,84*k,14*k,.3);khuan(x,y,k,{i,chet:de,c:i%3?'#ff8a5a':'#ffb04a',ao:kh&&cx>x-60?1:0,look:cx<x?[-.8,-.2]:b>0?[0,-.5]:[.7,0],mood:de>0&&de<.5||cx<x&&x-cx<500?1:0,vui:kh?.8:cx<x?.4:-.4,open:kh&&b>0?.35:0})});
    // làn thuốc tím như sóng
    if(wv<1){for(let i=0;i<16;i++){const y=420+i*46;dot(cx+60*sin(t*5+i*1.3),y,58+18*sin(i*2+t*4),i%2?'#8a5ae0':'#a884f0')}for(let i=0;i<18;i++){const k=frac(rand(i)+t*.8);dot(cx+40+220*k,380+650*rand(i+4)-90*sin(k*PI),13*(1-k)+3,'#c9b0ff')}}
    done()}
  if(C>0){g.save();fade(C);bg('#1c5f78','#174a66','#123a56');const m=s.on('same places',.9,.55,inOut);camera(960,540,lerp(1.0,1.12,m));for(let i=0;i<10;i++)box(-300,-200+i*170,2900,160,i%2?'#ffffff08':'#00000010');
    const X3=[400,960,1520];const dd=s.on('from copy',.5,-.1);
    // các đĩa chồng khít lên nhau
    [0,2,1].forEach(i=>{const x=lerp(X3[i],960,m),y=lerp(540+(i%2?40:-20),540,m);g.save();if(i!==1)fade(1-m*.4);dia(x,y,lerp(250,330,m),{thuoc:1,mo:.0,dau:dd,ck:'#ffd42e'});g.restore()});
    if(m>.6){const p=(m-.6)/.4;[7,22,41].forEach((i)=>{const[a1,k]=DOM[i],px=960+cos(a1)*k*330*.9,py=540+sin(a1)*k*330*.9;khuan(px,py+34,.62*outBack(p),{ao:1,i,vui:.9})})}
    done();g.restore()}
  vignette(.28,'#2a1040')},
'co-san'(s){const t=s.t,v=s.on('And there',.8,.2,inOut),a=s.on('already sitting',.6,.35),nv=s.on('never touched',.5,.2);
  if(v<1){camera(lerp(960,1070,v),lerp(540,600,v),lerp(1.02,3,inCubic(v)));bg('#1c7f86','#14606e','#0f4557');for(let i=0;i<10;i++)box(-300,-200+i*170,2900,160,i%2?'#ffffff0a':'#00000010');
    // ba đĩa tím gạt sang trái, đĩa đầu trượt vào
    const p=outBack(clamp((t+.05)/.9)),pp=inOut(t/1.6);for(let i=0;i<3;i++)dia(lerp(560+i*380,-260+i*150,pp),lerp(300,250+i*230,pp),170,{thuoc:1,mo:0,ck:'#ffd42e'});
    dia(lerp(2500,1060,p),590,400,{});
    // kính lúp do tay cầm, lướt rồi dừng
    const D=DOM[22],tx=1060+cos(D[0])*D[1]*360,ty=590+sin(D[0])*D[1]*360,q=inOut(clamp((t-1.2)/2.4)),lx=lerp(1500,tx,q)+60*sin(t*1.6)*(1-q),ly=lerp(330,ty,q)+50*cos(t*1.3)*(1-q);if(t>.6){const e=outBack((t-.6)/.6);at(lx+900*(1-e),ly+500*(1-e),0);clip(()=>g.arc(0,0,150,0,TAU),()=>{dot(0,0,150,'#ffdc98');g.save();g.scale(2.4,2.4);g.translate(-lx,-ly);DOM.forEach(([a1,k,z],i)=>{const px=1060+cos(a1)*k*360,py=590+sin(a1)*k*360,R=21*z;dot(px,py,R,'#c9553f');dot(px-R*.25,py-R*.3,R*.4,'#ffffff88')});g.restore();oval(-60,-80,60,26,'#ffffff55',-.6)});ring(0,0,152,'#ffc93d',22);ring(0,0,164,'#b5651a',5);at(0,0,.75);box(158,-20,210,40,'#7a2a4a',18);done();at(112*1.7,112*1.6+40,PI+.75);done();tay(330,322,PI+.75,1.25,{ao:'#f3fffb',da:'#ffc9a0',nam:.8});done()}
    if(nv>0&&v<.2){at(1530,200,.04);tag(0,0,'NO DRUG',{p:nv,size:60,b:'#5fae2c',r:0});done()}
    done()}
  if(v>.55){const al=smooth((v-.55)/.4),k=lerp(1.25,1,al);g.save();fade(al);camera(lerp(960,985,al),lerp(560,640,smooth((s.p-.55)/.4)),k+.45*smooth((s.p-.55)/.4));
    // trên mặt thạch, trời nắng: con kháng thuốc mặc áo mưa ngồi uống trà
    bg('#8fe3f0','#d6f7d8','#fff0b0');sun(1560,190,96,{halo:1.8});clouds(4,{y0:90,y1:260,s:.8});path('M-200 560Q960 420 2120 560V1300H-200Z',vgrad(500,1080,'#ffd98a','#f5a94a'));for(let i=0;i<30;i++){const x=2100*rand(i)-60,y=580+470*rand(i+4);oval(x,y,40+30*rand(i),6,'#ffe9b0')}
    [[250,700,1.0],[520,640,.75],[1330,650,.8],[1650,730,1.05],[180,960,1.7],[1700,985,1.8]].forEach(([x,y,q,],i)=>{softShadow(x,y+16*q,84*q,14*q,.3);khuan(x,y,q,{i:i+3,c:i%2?'#ff8a5a':'#ffb04a',look:[x<960?.9:-.9,0],mood:.4,vui:.1})});
    const e=1,x=940,y=860;softShadow(x,y+30,260,34,.35);path('M700 890h90v-90h330v90h90v-130q0-40-40-40H740q-40 0-40 40Z','#7a45b0');box(690,740,60,170,'#5b2a86',26);box(1130,740,60,170,'#5b2a86',26);khuan(x,y-40,2.7,{ao:1,i:2,look:[.2+.5*sin(t*.9),.1],vui:.9,shut:a>.5?bump(s.hit('already sitting'),.2,.35,.9,1.1):undefined});
    // ô che, tách trà
    const cup=a*bump(s.hit('already sitting'),-.2,.3,1.1,1.6);const tx=lerp(1180,1035,cup),ty=lerp(770,706,cup);limb(1080,760,tx+30,ty+16,110,110,-1,'#ffb34a',26);at(tx,ty,-.35*cup,1.1);path('M-44-34h88C44 10 26 34 0 34C-26 34-44 10-44-34Z','#fff');ring(48,-8,17,'#fff',9);oval(0,-34,44,10,'#c97a3a');done();smoke(tx,ty-40,{n:5,h:150,w:16,c:'#ffffff',lean:20});
    done();g.restore()}
  vignette(.28,'#0f2f3a')},
'truoc-bao'(s){const t=s.t,p=s.on('already in the pile',.8,.3,inOut),u=s.hit('umbrella'),d=s.on('sunny day',1.2,.1);
  camera(lerp(520,1090,p),lerp(800,560,p),lerp(1.7,1.12,p)+.02*s.p);bg('#4fc3e8','#a5ecea','#fff0b8');sun(420,190,110,{halo:2});clouds(4,{y0:70,y1:230,s:.75,seed:8});
  // mây đen ló ra góc phải khi nói "sunny day"
  at(lerp(2500,1820,d),190,0,2.0);cloud(0,0,1,'#4a2a7a');cloud(-130,40,.8,'#5b3a90');done();if(d>.7&&frac(t*1.4)<.12)path('M1700 260L1650 380L1700 370L1660 480',"#fff3a0",12);
  water(470,vgrad(470,650,'#1fb0c4','#6fe0d2'),{amp:7});at(1250+30*sin(t*.3),470,.03*sin(t));path('M-90 0H90L60 40H-60Z','#ff7a3c');path('M0-6V-170L80-20Z',X.giay);path('M-8-6V-140L-66-20Z','#ffd36b');done();
  path('M-300 640Q500 560 1100 620T2300 600V1300H-300Z',vgrad(600,1080,'#ffe6a0','#ffc46a'));for(let i=0;i<60;i++)dot(2300*rand(i)-150,680+400*rand(i+5),4,i%2?'#fff3c8':'#e8a85a');
  co(150,720,1.0,.12);co(1790,700,.9,-.14,{seed:3});
  // dân tắm nắng: thằn lằn nằm khăn
  const khan=(x,y,k,c,dir,i)=>{at(x,y,0,k*dir,k);path('M-230-14L190-30L230 26L-200 46Z',c);path('M-120-18L-60-20L-28 40L-94 42Z','#ffffff66');path('M40-24L100-26L136 32L72 35Z','#ffffff66');const lk=u>-.1?1:0;const q=[[92,-62],[60,-34],[0,-18],[-70,-10],[-150,2],[-230,14+6*sin(t*2+i)]];lan(q,{w:34,goc:lk?-.25-.2*lk:-.5,look:lk?[.7,-.2]:[0,-.5],lid:lk?.05:.5,shut:lk?undefined:(i%2?1:0),vui:lk?.1:.8,L:.8,chan:[{u:.1,x:96,y:10,b:-1,r:.2,xa:1},{u:.4,x:-50,y:22,b:-1,r:.2,xa:1},{u:.42,x:-100,y:34,b:-1,r:.2},{u:.12,x:60,y:26,b:-1,r:.2}]});done()};
  khan(420,770,.95,'#ff6f86',1,0);khan(760,690,.7,'#7a5ad0',1,1);khan(1500,700,.7,'#ff9a3c',-1,2);khan(1620,850,1.1,'#2fa89a',-1,3);
  // chồng giấy: lỗi nằm sẵn, chính là con cầm ô
  const o=outBack(clamp((u+.1)/.5)),x=1060,y=880;softShadow(x,y+10,200,26,.35);
  for(let i=0;i<9;i++){at(x+6*sin(i*2),y-6-i*9,.03*sin(i*3));box(-150,-6,300,10,i%2?X.giay:X.giay2,3);done()}
  {const Y=y-84,q=[[x-6,Y-236],[x+14,Y-196],[x+36,Y-130],[x+34,Y-62],[x+86,Y-20],[x+190,Y-6],[x+262,Y-50+10*sin(t*3)]];lan(q,{w:46,goc:PI+.1,look:[u>1?-.4:.5*sin(t*1.6),-.1],mat:1.1,vui:.7,lid:.1,chan:[{u:.09,x:x-70,y:Y-120,b:1,r:PI-.4,xa:1},{u:.4,x:x-16,y:Y,b:1,r:PI,xa:1},{u:.43,x:x+44,y:Y,b:1,r:PI},{u:.12,x:x-40,y:Y-196,b:1,r:-1.8}]});
    line(x-46,Y-150,x-46,Y-430-40*o,'#7a3a2a',11);at(x-46,Y-430-40*o,.05*sin(t*1.7),lerp(.14,1,o),1);path('M-270 44C-250-130 250-130 270 44Q216 8 162 44Q108 8 54 44Q0 8-54 44Q-108 8-162 44Q-216 8-270 44Z','#d9342f');path('M54 44C50-60 30-92 0-92C60-108 246-70 270 44Q216 8 162 44Q108 8 54 44Z','#a8253a');path('M-54 44C-50-60-30-92 0-92C-20-92-150-60-162 44Q-108 8-54 44Z','#ff6a5a');done()}
  khan(240,985,1.35,'#ffd36b',1,4);
  done();vignette(.18,'#8a4a2a')},
});

// ==== src/30-gio.js
// ===== CHƯƠNG 3: cửa sau, và cơn bão chọn ai ở lại =====
function mua(o={}){const {n=70,a=.5,c='#d8f3ff',ang=.35,sp=2.6,len=90,w=4,seed=1}=o;g.save();fade(a);for(let i=0;i<n;i++){const k=frac(rand(seed+i)+T*sp*(.7+.5*rand(i+3))),L=len*(.5+rand(i+8)),x=lerp(-500,W+300,rand(i*3+seed))+k*H*Math.tan(ang)*1.0,y=lerp(-200,H+200,k);line(x,y,x+sin(ang)*L,y+cos(ang)*L,c,w*(.4+.8*rand(i+5)))}g.restore()}
// cành cây to nằm ngang, vỏ sần
function canh(x0,y0,x1,y1,w,c='#8a4a4a',o={}){const q=duong([[x0,y0],[lerp(x0,x1,.33),lerp(y0,y1,.33)+w*.25],[lerp(x0,x1,.66),lerp(y0,y1,.66)-w*.2],[x1,y1]],10);dai(q,u=>w*lerp(.55,.42,u),c);dai(q,u=>w*lerp(.16,.12,u),dark(c,.28),-1.9);dai(q,u=>w*.05,lite(c,.35),7);for(let i=0;i<16;i++){const p=doan(q,(i+.5)/16);at(p[0],p[1]+w*.3*(rand(i)-.5),p[2]);curve(-w*.4,0,0,(i%2?1:-1)*w*.12,w*.45,0,dark(c,.22),w*.05);done()}return q}
const LA3=(x,y,r,k,c)=>{at(x,y,r,k);path('M0 0C30-50 110-60 170 0C110 50 30 46 0 0Z',c);path('M0 0C30 46 110 50 170 0Z',dark(c,.18));line(0,0,160,0,lite(c,.3),4);done()};
KZ.enter({'mo-cua':{type:'fade',len:.5},'the-gioi':{type:'zoom',x:1530,y:470,len:.8},'ngay-lang':{type:'push',dir:'up',len:.6},'gio-toi':{type:'wipe',dir:'right',len:.6},'chin-phan-tram':{type:'push',dir:'left',len:.55},'lu-con':{type:'iris',x:960,y:760,len:.6},'hai-nua':{type:'zoom',x:960,y:600,len:.6}});
KZ.film({
'mo-cua'(s){const t=s.t,mt=s.on('and a mountain',1.0,.3,inOut),d=s.hit('open the'),D=outBack(clamp((d+.05)/.45)),hut=clamp((d-.1)/1.6);
  camera(lerp(620,lerp(960,1090,D),mt),lerp(400,520,mt),lerp(1.55,1.0,mt)+.12*D);bg('#24104c','#3f1c78','#5b2a86');
  // trần nhìn từ dưới lên
  for(let i=0;i<11;i++){const x=-300+i*250;line(960+(x-960)*.35,-60,x,470,'#ffffff12',6)}for(let i=0;i<3;i++){const x=420+i*520;path(`M${x-110} 60L${x-50}-30H${x+50}L${x+110} 60Z`,X.la3);oval(x,62,96,24,'#efffb8');glow(x,110,230,X.quet,.35)}
  for(let r=0;r<4;r++){box(-200,230+r*150,560,18,'#1a0a35');for(let i=0;i<8;i++){const h=40+70*rand(i+r*11);box(-190+i*68,230+r*150-h,58,h,['#ffd9a0','#c9f5b0','#e8dcff','#ff9a7a'][(i+r)%4],4)}}
  // cửa sau
  box(1380,150,330,560,'#120630',10);clip(()=>g.rect(1400,170,290,540),()=>{box(1400,170,290,540,vgrad(170,710,'#ffe08a','#ff9a4a','#e0503f'));sun(1550,430,54,{halo:1.6})});if(D>0){glow(1545,440,620*D,'#ffb45a',.75);g.save();fade(.3*clamp(D));poly([[1400,170],[1690,170],[1200,1300],[-300,1300]],'#ffc06a');g.restore()}at(1400,170,0,lerp(1,.12,clamp(D)),1);box(0,0,290,540,'#8a4fc0',6);box(26,28,238,210,'#6a35a0',8);box(26,268,238,240,'#6a35a0',8);dot(256,290,15,'#ffc93d');done();
  may(470,640,.86,{quet:frac(t*.8),rung:1,look:[.3,.5],luoi:0});
  // núi giấy
  stamp('nui',-300,250,2700,1000,()=>{g.translate(300,-250);const top=x=>1120-660*exp(-pow((x-960)/520,2))-120*exp(-pow((x-300)/260,2));for(let r=0;r<11;r++)for(let i=0;i<36;i++){const x=-280+i*76+30*rand(i+r*40),b=top(x)+r*62+24*rand(i*3+r);if(b>1230)continue;giay(x,b+30,.62+.05*(r%3),(rand(i*7+r)-.5)*2.2,'tl',{ngon:.6+1.3*rand(i+r*9),sau:.75+.5*rand(i*5+r),lem:rand(i+r*3)>.7?1:0,c:mix(['#fff6df','#fff0c9','#f3e6ff','#ffe6d0'][(i+r)%4],'#8a5ab0',clamp(.35-r*.04)),bong:1})}});
  // giấy từ miệng máy bay lên núi
  for(let i=0;i<7;i++){const k=frac(t*.7+i/7),x=lerp(470,960+300*(rand(i)-.3),k),y=lerp(470,560,k)-330*sin(k*PI);giay(x,y,.3+.32*k,k*5+i,'tl',{ngon:.6+1.4*rand(i+2),lem:i%2,bay:1})}
  // gió hút giấy ra cửa
  if(d>-.05)for(let i=0;i<26;i++){const q=clamp(hut*1.9-rand(i)*.9);if(q<=0||q>=1)continue;const x=lerp(560+900*rand(i+4),1545,inCubic(q)*.9+q*.1),y=lerp(560+420*rand(i+8),440,smooth(q))-160*sin(q*PI);giay(x,y,lerp(.72,.16,q),q*7+i,'tl',{ngon:.6+1.4*rand(i+2),bay:1.4})}
  // Đom soi đèn trên đỉnh núi, bị gió đẩy
  const ex=lerp(960,840,D),ey=lerp(330,300,D);glow(ex,ey+80,360,'#ffe04a',.35);dom(ex,ey,.82,{look:D>.2?[.8,.2]:[-.2,.7],open:D>.2?.5:0,mood:D>.2?.6:0,lh:D>.2?[-70,-40]:[-60,60],rh:[96,D>.2?-20:70]});
  done();if(D>.2)gio({n:10,c:'#ffe9b8',a:.45*clamp(d),sp:1.2,y0:200,y1:900,len:500,w:6});vignette(.35,'#0d0524')},
'the-gioi'(s){const t=s.t,k=s.on('It just takes',.5,.2),h=s.hit('It just takes'),cx=lerp(820,2380,inOut(s.p*1.02));bg('#ffb36a','#ff8a72','#ffd9a0');
  sun(1330-cx*.05,250,130,{halo:2.4});rays(1330-cx*.05,250,{a:.1,c:'#fff3c0'});clouds(6,{c:'#ffe3d0',y0:80,y1:300,s:.9,a:.8});g.save();g.translate(-cx*.25+240,0);peaks(640,'#d9668a',{n:9,h:300,snow:'#ffe9d8',sh:'#b84a7a'});g.restore();
  camera(cx,540,1);
  // biển, rừng, sa mạc nối nhau
  hills(690,'#b8487a',{amp:50,seed:4,n:14,dx:-600});
  path('M-300 700H1250Q1180 860 1330 1300H-300Z',vgrad(690,1080,'#2fb7c4','#12708f'));for(let i=0;i<22;i++)box(-200+1450*rand(i),720+320*rand(i+3),70+80*rand(i),6,'#ffffff55',3);path('M1180 700Q1120 860 1260 1300H1330Q1210 860 1250 700Z','#ffe9b8');
  path('M1240 690Q1700 610 2150 690Q2060 900 2200 1300H1330Q1210 860 1240 690Z','#5fae4a');for(let i=0;i<13;i++)tree(1330+i*66,760+90*(i%3),.62+.2*(i%3),{kind:i%3?'round':'pine',c:['#2f9a5a','#5fbb35','#1f7a5a'][i%3],seed:i});
  path('M2140 690Q2600 620 3500 680V1300H2200Q2060 900 2140 690Z',vgrad(660,1080,'#ffc56a','#f0843a'));for(let i=0;i<5;i++)curve(2250+i*220,760+60*(i%2),2360+i*220,720+60*(i%2),2480+i*220,770+60*(i%2),'#ffdf9a',9);
  const xr=(x,y,q)=>{at(x,y,0,q);box(-30,-300,60,310,'#2f8a5a',30);box(-130,-200,46,110,'#2f8a5a',23);box(-130,-110,120,42,'#2f8a5a',20);box(88,-240,46,120,'#2f8a5a',23);box(10,-140,120,42,'#2f8a5a',20);for(let i=0;i<6;i++)line(-6,-270+i*46,-6,-250+i*46,'#8fd98a',5);done()};xr(2560,900,1.15);xr(3050,860,.9);
  // đàn giấy bay như chim, vài tờ bị giữ lại
  const J=[[-560,300,0],[-420,520,1],[-300,220,0],[-170,430,2],[-20,620,0],[90,270,0],[230,480,3],[360,190,0],[430,640,0],[-640,680,0],[560,400,0]];
  J.forEach(([dx,dy,g1],i)=>{let x=cx+dx+30*sin(t*1.3+i),y=dy+34*sin(t*1.7+i*1.9),r=.25*sin(t*1.9+i),sc=.62+.16*(i%3),o={ngon:.6+1.4*rand(i+2),bay:1.3,lat:1};
    if(g1&&h>-.1){const q=clamp((h+.1-(g1-1)*.45)/1.1);if(g1===1){const wx=x,e=smooth(q);if(q>0){y=lerp(y,1240,e);r+=2*e;path(`M${wx-150} 1200Q${wx-190} ${1200-700*sin(q*PI)} ${wx} ${1130-560*sin(q*PI)}Q${wx+80} ${1160-520*sin(q*PI)} ${wx+40} ${1190-420*sin(q*PI)}Q${wx+190} ${1100-300*sin(q*PI)} ${wx+190} 1220Z`,'#2fb7c4');path(`M${wx} ${1130-560*sin(q*PI)}Q${wx+80} ${1160-520*sin(q*PI)} ${wx+40} ${1190-420*sin(q*PI)}Q${wx-20} ${1160-470*sin(q*PI)} ${wx} ${1130-560*sin(q*PI)}`,'#ffffff')}}
      if(g1===2){x+=1300*inCubic(q);y-=460*inCubic(q);r+=8*q;sc*=1-.6*q}if(g1===3){if(q>0){o.c=mix(X.giay,'#5b2a2a',q);sc*=1-.55*inCubic(q);g.save();flame(x,y+60,1.3*sin(q*PI));g.restore();smoke(x,y,{n:5,h:180,w:20,c:'#7a3a4a'})}if(q>=1)return}}
    giay(x,y,sc,r,['tl','buom','ca','nam','voi'][i%5],o)});
  done();gio({n:9,c:'#fff3d8',a:.45,sp:.8,y0:120,y1:800,len:560,w:6});vignette(.2,'#8a2a4a')},
'ngay-lang'(s){const t=s.t,A=s.on('Some lizards',.8,.35,inOut),B=s.on('Some have smaller',.8,.3,inOut),C=s.on('On a calm',.8,.3,inOut),c=s.hit('nobody cares');
  const cx=lerp(lerp(lerp(960,560,A),1330,B),960,C),cy=lerp(lerp(lerp(560,470,A),470,B),545,C),z=lerp(lerp(lerp(1.0,1.75,A),1.75,B),1.04,C);
  camera(cx,cy,z);bg('#8fe6ff','#c9f7d0','#f3ffb0');sun(1640,150,90,{halo:1.9});clouds(4,{y0:60,y1:240,s:.7,seed:3});
  // rừng thấp xa
  hills(700,'#8fdc7a',{amp:50,seed:2});for(let i=0;i<12;i++)dot(i*190-40,720+30*sin(i*2),130,i%2?'#5fc45a':'#74d060');hills(860,'#3fa850',{amp:30,seed:7});co(330,900,1.15,.1,{c:'#2f9a5a'});co(1690,930,1.25,-.12,{seed:2,c:'#2f9a5a'});
  canh(-200,800,2150,690,130,'#a8623f');for(let i=0;i<7;i++)LA3(80+i*310,(i%2?690:830)-i*14,(i%2?-1.1:1.0)+.06*sin(t*1.3+i),.8,i%2?'#6fce3a':'#3fa850');
  const nga=c>0?bump(c,.1,.5,1.3,1.8):0;
  // con 1: ngón to
  const con=(x,y,sg,ng,o={})=>{const q=[[x+150*sg,y-150],[x+100*sg,y-118],[x+20*sg,y-66],[x-80*sg,y-40],[x-190*sg,y-26],[x-300*sg,y+6],[x-380*sg,y+80+16*sin(t*1.8+x)]];lan(q,{w:52,ngon:ng,goc:o.goc,chan:[{u:.08,x:x+165*sg,y:y+2,b:sg,r:sg>0?0:PI,xa:1},{u:.4,x:x-40*sg,y:y+4,b:-sg,r:sg>0?0:PI,xa:1,l:54},{u:.43,x:x-120*sg,y:y+18,b:-sg,r:sg>0?0:PI,l:54},{u:.1,x:o.hx??x+95*sg,y:o.hy??y+20,b:o.hx?-sg:sg,r:o.hr??(sg>0?0:PI),xoe:o.hx?1.15:1}],...o})};
  const ga=bump(s.hit('Some lizards'),.2,.7,2.6,3.0),gb=bump(s.hit('Some have smaller'),.2,.6,1.9,2.3);
  con(400,748,1,1.75,{goc:-.18,look:[ga>.3?.3:.6,ga>.3?.6:-.2],vui:.7,...(ga>.02?{hx:lerp(495,664,ga),hy:lerp(768,428,ga),hr:-1.5*ga+.1*sin(t*4)}:{})});
  con(1500,700,-1,.62,{goc:PI+.18,look:[gb>.3?.3:.6,gb>.3?.6:-.2],vui:gb>.3?-.3:.3,mood:0,...(gb>.02?{hx:lerp(1405,1236,gb),hy:lerp(720,390,gb),hr:PI+1.5*gb+.1*sin(t*4)}:{})});
  // con giữa ngủ, ngáp
  {const q=[[930,640],[890,655],[830,676],[760,690],[690,704],[620,716],[560,760+12*sin(t*1.5)]].map(([x,y])=>[x+90,y+40]);lan(q,{w:36,ngon:1.1,goc:-.05-.25*nga,shut:nga>.5?1:1,ha:nga*.95,L:.7,vui:.6,chan:[{u:.1,x:1050,y:738,b:1,r:0,xa:1},{u:.4,x:900,y:752,b:-1,r:0},{u:.13,x:1010,y:752,b:1,r:0}]});if(nga<.2)for(let i=0;i<3;i++){const k=frac(t*.35+i/3);g.save();fade(sin(k*PI));text(1130+60*k,600-120*k,'z',34+30*k,{c:'#2f7a3a',w:900,qa:false});g.restore()}}
  // con ruồi
  {const fx=960+560*sin(t*.9),fy=330+90*sin(t*2.3);at(fx,fy,.2*sin(t*5));for(const d of[-1,1])oval(d*13,-12,15,8+4*sin(t*60),'#ffffffaa',d*.5);oval(0,0,14,10,'#3a1766');dot(cos(t)>0?12:-12,-2,7,'#d9342f');done()}
  done();leafy(20,1160,1.1,.45,{a:'#1f7a4a',b:'#3fa850'});leafy(1900,1160,1.1,-.45,{a:'#1f7a4a',b:'#3fa850'})},
'gio-toi'(s){const t=s.t,a=s.hit('arrives'),v=s.on('arrives',1.0,.9,inOut),n=s.on('not fair',.5,.2),sh=shake(10*v+16*bump(s.hit('not fair'),0,.05,.2,.6),t);const gan=inOut(clamp((s.p-.36)/.26));camera(lerp(960,790,gan)+sh[0],lerp(lerp(520,560,s.p),500,gan)+sh[1],lerp(1.12,1.0,v)+.06*s.p+.72*gan);
  bg(mix('#6fc3c9','#2a2a5e',v),mix('#c9f0c9','#3f5a6e',v),mix('#fff0b8','#7a9a7a',v));
  // bức tường bão dày lên
  const wx=lerp(1500,0,v);g.save();g.translate(wx*.25,0);for(let r=0;r<4;r++)for(let i=0;i<13;i++){const x=-150+i*190+60*sin(r*2)+26*sin(t*.9+i+r),y=60+r*120+40*sin(i*1.7+r);blob(x,y+(1-v)*-560,190+50*rand(i+r*7),['#1f1440','#2f1f5a','#3f2f72','#4a4a86'][r],{seed:i+r*3,amp:.09,sp:.9})}g.restore();
  const cl=frac(t*.77);if(v>.6&&cl<.13){dim(.0);glow(700,380,420,'#fff8c0',.7);path('M770 210L640 420L712 412L610 660L812 372L738 382L846 210Z','#fff8c0');g.save();fade(.25*(1-cl/.13));bg('#fff8d0');g.restore()}
  // sóng dựng
  const sea=(y,c,A,ph)=>{g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=40;i++){const x=-200+i*60;g.lineTo(x,y-A*v*pow(abs(sin(i*.32+ph+t*1.7)),.7)*1.0-10*sin(i*.7+t*2))}g.lineTo(2300,1300);g.closePath();fill(c)};
  sea(650,'#2f7f8f',90,0);sea(740,'#1f5f7a',130,1.4);for(let i=0;i<24;i++){const k=frac(t*1.1+rand(i));dot(rand(i+3)*2100-60+260*k,720-240*sin(k*PI)*v,7*(1-k)+3,'#e8fbff')}
  // mũi đất, cọ oằn, thằn lằn bám thân
  path('M-300 900Q300 760 1000 850T2300 830V1300H-300Z','#1f4a3a');path('M-300 940Q300 810 1000 890T2300 880V1300H-300Z','#163a34');
  const ng=lerp(.12,.95,v)+.06*sin(t*7)*v;co(430,900,1.5,ng,{c:'#2f8a5a',gio:v});co(1010,890,1.15,ng*.95,{c:'#24704f',seed:2,gio:v});co(1500,910,1.75,ng*1.02,{c:'#2f8a5a',seed:5,gio:v});
  // các con thằn lằn trên thân cây gần
  [[1500,910,1.75,.36],[1500,910,1.75,.62],[430,900,1.5,.42],[430,900,1.5,.72],[1010,890,1.15,.5]].forEach(([bx,by,k,u],i)=>{const pp=doan(duong([[0,0],[ng*60,-150],[ng*190,-300],[ng*380,-430+abs(ng)*90]],8),u),x=bx+pp[0]*k,y=by+pp[1]*k;const fly=(i===1||i===3)?clamp((s.hit('not fair')-.05-(i===3?.2:0))/.8):0;if(fly>0)lanTren(x+1500*fly,y-300*sin(fly*2),fly*14,.5,{mau:1,ngon:.7,vay:t*20});else lanTren(x,y,pp[2]+PI/2,.5,{mau:1,ngon:i===1||i===3?.7:1.6,vay:t*12+i})});
  mua({a:.55*v,ang:lerp(.2,1.05,v),n:110,len:130});
  for(let i=0;i<14;i++){const k=frac(rand(i)+t*.9);if(v<.4)break;at(lerp(-200,2200,k),150+760*rand(i+4)+60*sin(t*6+i),t*9+i,.6);path('M-40 0Q0-30 40 0Q0 30-40 0','#5fae4a');done()}
  done();vignette(.45,'#0d0a2e')},
'buong-tay'(s){const t=s.t,A=s.on('A bit less',.7,.3,inOut),e=s.hit('is empty'),L=clamp((s.hit('A bit less')+.1)/(s.at('is empty')-s.at('A bit less'))),sh=shake(7+18*bump(e,0,.04,.15,.5),t);
  camera(lerp(600,1300,A)+sh[0],560+sh[1],lerp(1.12,1.04,A)-.12*smooth((e-.25)/.6));bg('#12304e','#1f5a66','#2f7f72');
  for(let i=0;i<9;i++){g.save();fade(.35);blob(i*280-100,300+260*rand(i),230,i%2?'#174a5a':'#103a50',{seed:i,sp:2});g.restore()}for(let i=0;i<9;i++)LA3(i*270-100,150+120*rand(i),.1+.12*sin(t*13+i),1.3,'#1f6a5a');
  mua({a:.35,ang:1.15,n:60,len:200,c:'#9fe0e0'});
  const cong=8*sin(t*9);canh(-400,800+cong,2600,720-cong,190,'#6a3a5a');
  for(let i=0;i<5;i++)LA3(120+i*520,(i%2?700:870),(i%2?-.35:.35)+.2*sin(t*17+i),1.05,'#2f8a5a');
  // con ngón to
  {const j=3*sin(t*31),q=[[560,470+j],[660,452+j],[780,486],[900,560],[1000,590+14*sin(t*13)],[1130,570+34*sin(t*13-1)],[1270,580+60*sin(t*13-2)]];lan(q,{w:92,ngon:1.9,goc:PI+.12,shut:1,vui:-1,mat:1.08,ha:.0,chan:[{u:.09,x:470,y:735+cong,b:1,r:PI-.1,xa:1,l:66},{u:.4,x:880,y:730,b:1,r:PI,xa:1,l:50},{u:.43,x:960,y:752,b:1,r:PI,l:50},{u:.12,x:640,y:752,b:1,r:PI-.1,l:66}]})}
  // con ngón nhỏ: tuột dần từng ngón rồi mất
  if(e<.02){const j=6*sin(t*37),sl=L*150,up=L*60,q=[[1480+sl,470+j-up*.3],[1570+sl,450-up*.6],[1690+sl,460-up],[1820+sl,500-up*1.6],[1930+sl,480-up*2+20*sin(t*15)],[2060+sl,450-up*2+44*sin(t*15-1)],[2200+sl,430-up*2+70*sin(t*15-2)]];lan(q,{w:84,ngon:.6,goc:PI+.05,look:[.5,.7],lid:0,mood:1,mat:1.2,ha:.35+.5*L,chan:[{u:.09,x:1410+sl*.55,y:728-cong-8*L,b:1,r:PI+.3*L,xa:1,l:70+L*14,xoe:1-.3*L},{u:.4,x:lerp(1800,2060,L),y:lerp(716,430,L),b:1,r:PI-2.4*L,xa:1,l:54},{u:.43,x:lerp(1870,2100,L),y:lerp(738,560,L),b:1,r:PI-2.6*L,l:54},{u:.12,x:1560+sl*.7,y:742-cong-10*L,b:1,r:PI+.35*L,l:70+L*14,xoe:1-.35*L}]});for(let i=0;i<5;i++)line(1590+sl*.7+i*16,764-cong,1590+i*16,766-cong,'#c9a0b0',5)}
  else{const q=clamp(e/.5);if(q<1){lanTren(1700+1700*q,420-300*q,q*9,1.5*(1-.4*q),{mau:1,ngon:.7,vay:t*25})}for(let i=0;i<5;i++){line(1590+i*16,764-cong,1770+i*16,760-cong,'#c9a0b0',5)}puff(1600,700,e,{c:'#cfeef0',r:120,dur:.7});
    at(1610+40*sin(t*2),lerp(300,690,outCubic(e/1.2)),t*2,.8);path('M-40 0Q0-30 40 0Q0 30-40 0','#ffc93d');done()}
  done();mua({a:.6,ang:1.2,n:50,len:260,w:6});vignette(.45,'#071a30')},
'canh-buom'(s){const t=s.t,l=s.hit('Long ones'),sa=s.on('like a sail',.5,.35,outBack),sf=s.hit('Shorter'),p=clamp((t+.25)/.8),fl=s.hit('like a sail')>.75?clamp((s.hit('like a sail')-.75)/.7):0;
  const vao=l+.45;if(vao<.75){camera(lerp(1180,1330,smooth(t/1.8)),lerp(470,500,smooth(t/1.8)),lerp(1.7,2.15,smooth(t/1.8)));phongLab();gio({n:20,c:'#fff3d0',a:.55,sp:1.9,y0:150,y1:900,len:520,w:7});box(700,-60,34,1200,'#ffd9a0',14);
    const q=[];for(let i=0;i<8;i++){const u=i/7;q.push([790+u*960,480+60*pow(u,.8)*sin(u*5.2-t*14)-10])}const f=t*13;lan(q,{w:70,goc:PI+.08,look:[.7,.1],mat:1.12,ngon:1.1,chan:[{u:.05,x:716,y:410,b:-1,r:PI,xa:1},{u:.4,x:1490,y:330+46*sin(f),b:1,r:-.35,xa:1,xoe:.7,l:100},{u:.43,x:1510,y:640+46*sin(f+1.2),b:-1,r:.35,xoe:.7,l:100},{u:.07,x:718,y:556,b:1,r:PI}]});
    for(const[d,y]of[[0,330+46*sin(f)],[1.2,640+46*sin(f+1.2)]])for(let i=0;i<3;i++){g.save();fade(.5-.14*i);curve(1560+i*26,y-60,1600+i*30,y,1560+i*26,y+60,'#fff3d0',7);g.restore()}done();vignette(.28,'#4a0f3a')}
  if(vao<=0)return;if(vao>=.75)bg('#3a1430');
  split(2,[
   ()=>{bg('#ffb25a','#ff7a4a','#c93f52');gio({n:16,c:'#fff0c8',a:.6,sp:1.7,len:480,w:8});const S=1.04;at(0,0,0,1);box(238,-50,44,1200,'#7a2f4a',12);box(262,-50,16,1200,'#5b1f3f',6);
     const x=290+1500*inCubic(fl),y=430-420*fl+8*sin(t*19);at(x,y,-.5*fl,1.0);const w=8*sin(t*15),q=[[40,0],[110,-14],[200,10+w],[320,24-w],[430,40+w],[540,20+w*2],[660,40+w*3]];const fx=640,fy=-230+w,gx=600,gy=300-w;
      // cánh buồm căng giữa hai chân sau
      if(sa>0){const c=[290,20],b=150*sa;g.save();fade(.96);path(`M${c[0]} ${c[1]}L${lerp(400,fx,sa)} ${lerp(0,fy,sa)}Q${520+b*1.6} ${30} ${lerp(390,gx,sa)} ${lerp(50,gy,sa)}Z`,X.giay);path(`M${c[0]} ${c[1]}L${lerp(400,fx,sa)} ${lerp(0,fy,sa)}Q${520+b*1.6} ${30} ${lerp(500,700,sa)} 40Z`,'#ffd98a');line(c[0],c[1],520+b*.85,34,'#d9552f',6);g.restore()}
      lan(q,{w:62,ngon:.9,goc:PI+.04,look:[-.6,.1],lid:0,mat:1.15,ha:.3+.6*sa,chan:[{u:.06,x:fl?-60:-10,y:-70,b:-1,r:PI,xa:1},{u:.41,x:fx,y:fy,b:1,r:-.6,xa:1,l:118},{u:.43,x:gx,y:gy,b:-1,r:.6,l:118},{u:.08,x:fl?-60:-10,y:70,b:1,r:PI}]});done();done()},
   ()=>{bg('#2f9a9a','#1f6f86','#174a70');gio({n:16,c:'#d8fff0',a:.5,sp:1.7,len:480,w:8});box(1180,-50,44,1200,'#0f3a56',12);box(1206,-50,16,1200,'#0a2a44',6);const y=440+5*sin(t*17),w=4*sin(t*15);at(1232,y,0,1.12);const q=[[36,0],[100,-6],[180,4],[270,8+w],[350,4+w],[440,12+w*2],[540,4+w*3]];lan(q,{w:62,ngon:1.7,goc:PI+.02,look:[.4,-.3],lid:.3,mat:1.05,vui:sf>0?1:.1,chan:[{u:.06,x:-10,y:-66,b:-1,r:PI,xa:1},{u:.4,x:150,y:-58,b:-1,r:PI,xa:1,l:42},{u:.43,x:160,y:80,b:1,r:PI,l:42},{u:.08,x:-10,y:66,b:1,r:PI}]});done();
     if(sf>-.1){const k=outBack((sf+.1)/.4);at(1640,820,-.06,k);dot(8,10,96,'#0a2a4466');dot(0,0,92,'#c9ff5a');poly([[-44,2],[-12,36],[48,-34]],'#174a70',20,false);done()}}
  ],{p:clamp(vao/.75)*1.02,gap:16});vignette(.2,'#1a1038')},
'chin-phan-tram'(s){const t=s.t,A=s.on('On average',.8,.4,inOut),n=s.on('clearly bigger',.5,.15),G=s.on('Most likely',1.4,.0,inOut),gone=s.hit('Most likely');bg('#ffe9b8','#ffd38a','#f7b56a');
  camera(960,540,lerp(1.06,1,A)+.05*s.p);stamp('go',-300,-200,2600,1500,()=>{g.translate(300,200);for(let i=0;i<9;i++){box(-300,-200+i*170,2600,164,i%2?'#e8a45a':'#eeb06a');for(let j=0;j<5;j++)curve(-300+520*j,-120+i*170,-100+520*j,-150+i*170+60*rand(i+j),200+520*j,-120+i*170,'#d08a44',5)}});
  if(A<1){g.save();g.translate(-2100*A,0);// đo con thật
    at(960,560,-.04);box(-720,-420,1440,860,X.giay,14);for(let i=0;i<22;i++)line(-720+i*66,-420,-720+i*66,440,'#cfe6e0',3);for(let i=0;i<13;i++)line(-720,-420+i*66,720,-420+i*66,'#cfe6e0',3);done();
    softShadow(800,620,300,200,.2);lanTren(800,560,.25,2.9,{mau:1,ngon:1.55,vay:t*3});
    // thước kẹp
    const o=lerp(60,0,smooth((t-1.2)/.8)),X0=1010,Y0=360;at(X0,Y0,.35);box(-40,-190,760,46,'#c9d2e8',8);box(-40,-190,760,14,'#eef2fb',7);for(let i=0;i<24;i++)line(20+i*28,-160,20+i*28,i%5?-146:-138,'#5b6a8a',4);path('M-40-190H10V50L-14 80L-40-150Z','#a9b4d0');at(118+o,0);path('M-40-190H10L-14 80L-40 50Z','#a9b4d0');box(-52,-214,150,80,'#d9552f',10);box(-40,-204,90,40,'#c9ff5a',5);done();done();
    tay(1580+o*.6,560,PI+.42,1.6,{ao:'#5fae9a',da:'#8b5148',nam:.6,lat:-1});tay(300,1080,-.75,1.6,{ao:'#d9552f',da:'#ffc9a0',nam:.2});g.restore()}
  if(A>0){g.save();g.translate(2100*(1-A),0);at(960,540,.0);box(-850,-440,1700,900,'#b5651a44',16);box(-862,-456,1700,900,X.giay,16);done();
    // mười con trước bão; con ngón nhỏ mờ dần thành nét đứt
    const sz=[.65,1.5,.8,1.8,1.1,.6,1.65,.9,1.95,.7];sz.forEach((z,i)=>{const x=250+(i%5)*355,y=300+floor(i/5)*400,be=z<1,k=be?1-smooth((gone-.15-.12*i)/.45):1,e=outBack(clamp((s.hit('On average')+.45-i*.05)/.35));at(x,y,0,e||.01);g.save();fade(lerp(.16,1,k));lanTren(0,0,(i%2?.06:-.06)+.04*sin(t*2+i),1.18,{mau:k>.5?1:0,c:'#c9a878',ngon:z,vay:t*2+i});g.restore();if(be&&k<.5&&gone>0){g.save();fade(1-k*2);const w=(1-k*2);LA3(20*sin(t*2+i),60,.6+i,.5*w,'#7ac05a');g.restore()}
      if(!be&&gone<.2)ring(58*1.18,-66*1.18,40+18*z*(.9+.1*sin(t*5)),alpha('#d9552f',.0),4);done()});
    if(n>0){at(960,505,-.03,1);{const k=outBack(n)*lerp(1,.82,G);g.scale(k,k);box(-250,-92,500,184,'#d9552f',30);lanTren(-150,-14,-.3,.5,{c:'#ffe9b8',ngon:.65});arrow(-66,0,46,0,'#ffe9b8',16,n);lanTren(150,-14,.12,.56,{c:'#fff6df',ngon:2.1})}done()}
    // tay cầm bút chì chỉ lần lượt
    const px=lerp(1900,1500,A)-60*sin(t*1.4),py=900+40*sin(t*1.1);at(px,py,PI+.55);box(-120,-12,300,24,'#5b2a86',8);poly([[180,-12],[180,12],[222,0]],'#ffe0b0');done();tay(px+140,py+100,PI+.6,1.3,{ao:'#5fae9a',da:'#8b5148',nam:.75,lat:-1});g.restore()}
  done();vignette(.22,'#8a3a1a')},
'lu-con'(s){const t=s.t,b=s.hit('full of babies'),f=s.hit('They had'),sw=clamp((t-1.2)/(s.at('full of babies')-1.0)),Z=s.on('They had',.8,.3,inOut);camera(lerp(960,1010,Z),lerp(560,640,Z),lerp(1.12,1.32,Z));bg('#fff0a8','#b8ea7a','#4fb86a');
  glow(1300,140,700,'#fffbd0',.9);lightShafts({c:'#fffbd0',a:.28,h:1000});for(let i=0;i<9;i++){const x=i*250-60;box(x,-100,50+30*rand(i),1000,i%2?'#7acb5f':'#5fb85a',20)}for(let i=0;i<13;i++)LA3(i*170-120,120+90*rand(i),.5+.6*rand(i)+.05*sin(t*1.5+i),1.5,i%2?'#6fce3a':'#3fa850');
  // cây gãy còn dấu bão, chồi non
  at(1560,880,-.12);box(-60,-520,130,560,'#a8623f',24);poly([[-60,-500],[-30,-600],[0,-520],[30,-580],[70,-500]],'#e8a86a');for(let i=0;i<4;i++)LA3(40,-150-i*90,-.7+.1*sin(t*2+i),.7,'#8fe03a');done();
  path('M-300 830Q500 760 1100 820T2300 800V1300H-300Z',vgrad(780,1080,'#c98a4a','#8a4a3a'));for(let i=0;i<34;i++){at(2300*rand(i)-150,850+230*rand(i+3),rand(i)*6);path('M-44 0Q0-30 44 0Q0 30-44 0',['#e0a050','#b86a3a','#8fbf4a'][i%3]);done()}
  // trứng nở lần lượt khi vệt sáng quét qua
  const E=[[430,880,.95],[660,940,1.15],[900,870,.95],[1130,950,1.2],[1370,890,1]];const sx=lerp(150,1650,sw);
  E.forEach(([x,y,k],i)=>{const h=(sx-x)/340,c=clamp(h),bb=t-lerp(1.2,s.at('full of babies')+.2,clamp((x-150)/1500))-.35;softShadow(x,y+66*k,90*k,16*k,.35);
    if(bb<0){at(x,y+60*k,.09*sin(t*30)*clamp(h*3)*(1-0),k);oval(0,-66,66,84,'#fff6e6');oval(18,-56,46,70,'#f0dcc0');oval(-20,-96,16,24,'#ffffff');if(h>.05)poly([[-52,-70],[-26,-50],[-6,-78],[18,-48],[38,-74],[58,-58]],'#8a5a4a',5,false);done()}
    else{const u=outBack(clamp(bb/.45)),run=Z>0&&i%2===0?0:0;at(x,y+60*k,0,k);path('M-66-60L-40-40L-16-66L10-38L36-64L66-54C70 8 34 16 0 16C-34 16-70 8-66-60Z','#f0dcc0');at(110*u,-10,.9*u);path('M-60 0C-56-70 56-70 60 0L34-18L10 6L-14-18L-38 4Z','#fff6e6');done();done();
      const X0=x-6,Y=y-20*k,up=f>i*.09-.1?outBack(clamp((f+.1-i*.09)/.4)):0,m=k*1.25;const q=[[X0+34*m,Y-(100*u)*m],[X0+16*m,Y-(76*u)*m],[X0-4*m,Y-38*m*u],[X0-10*m,Y+10*m],[X0-40*m,Y+42*m]];lan(q,{w:27*m,ngon:2.1,mat:1.32,goc:-.25+.1*sin(t*4+i),look:up>.5?[.1,-.7]:[.5*sin(t*2+i),-.2],vui:1,ha:up>.4?.35:0,L:.9,vach:0,chan:[{u:.2,x:X0-46*m,y:Y-(30+90*up)*m,b:-1,r:-1.9,xa:1,l:58},{u:.22,x:X0+(58)*m,y:Y-(30+118*up)*m,b:1,r:-1.2+.2*sin(t*8+i),l:62}]})}
    burst(x,y-20,bb,{n:10,r:170,c:['#fff6e6',X.quet],size:12,dur:.5,seed:i})});
  if(sw>0&&sw<1){glow(sx,700,360,X.quet,.7);g.save();fade(.85);poly([[sx-16,-100],[sx+16,-100],[sx+30,1200],[sx-30,1200]],'#f4ffd0');g.restore()}
  done();leafy(10,1130,1.05,.5,{a:'#1f7a4a',b:'#2f9a5a'});leafy(1910,1130,1.05,-.5,{a:'#1f7a4a',b:'#2f9a5a'});vignette(.2,'#1f5a3a')},
'hai-nua'(s){const t=s.t,a=s.hit('luck'),B=s.on('What stays',.7,.35,inOut),b=s.hit('What stays'),C=s.on('No goal',1.0,.25,inOut),F=s.hit('the lizards fit');
  if(B<1){bg('#ff9a56','#f0673f','#b63a52');rays(960,700,{a:.1,c:'#fff3c0',n:16});camera(960,540,lerp(1.12,1,s.p*4)*(1+1.4*inCubic(B)));
    path('M-300 760Q960 690 2220 760V1300H-300Z',vgrad(720,1080,'#7a2450','#4a1440'));for(let i=0;i<9;i++)curve(-200+i*270,800,-120+i*270,900,-190+i*280,1080,'#ffffff12',8);
    // viên xúc xắc lớn lăn vào rồi đứng, mỗi mặt một kiểu ngón
    const xx=(x,y,k,q,c,c2,hs)=>{const u=outCubic(clamp(q)),r=(1-u)*-5.2,h=abs(sin(u*PI*2.5))*(1-u)*260;softShadow(x-900*(1-u),y+150*k,190*k,26*k,.4);at(x-900*(1-u),y-h,r,k);box(-150,-150,300,300,c,46);path('M-150-104Q-150-150-104-150L-40-222Q-30-232-10-232H222Q250-232 226-206L150-120V-104Q150-150 104-150Z',lite(c,.4));path('M150-120L226-206Q240-222 240-190V56Q240 76 226 92L146 132Q150 120 150 104Z',c2);
      lanTren(4,14,0,1.02,{c:'#3a1766',ngon:hs[0]});at(192,-46,0,.62,1);g.transform(1,-.9,0,1,0,0);lanTren(0,10,0,.86,{c:'#5b1a48',ngon:hs[1]});done();at(46,-190,0,1,.34);g.transform(1,0,-.6,1,0,0);lanTren(0,0,PI/2,.86,{c:'#8e2f52',ngon:hs[2]});done();done()};
    xx(470,560,.72,t/1.5+.12,'#ffd36b','#e09a3a',[.55,1.2,1.9]);xx(1480,600,.86,t/1.7+.05,'#8ed0c0','#4a9a94',[1.2,.6,2]);xx(930,690,1.35,t/1.5+.22,'#fff6df','#e0c8a0',[2.1,.6,1.3]);
    if(a>0){burst(960,470,a,{n:26,r:760,c:['#fff6df','#ffd36b','#c9ff5a'],size:20})}done()}
  if(B>0){g.save();fade(smooth(B*1.6-.4));bg('#2f9a9a','#1f6f86','#174a70');const z=lerp(1.0,.58,C);camera(lerp(960,1220,C),lerp(560,620,C),z*lerp(1.12,1,B));
    // bức tường gió, có ô khoét hình con thằn lằn ngón to
    const O=[[1240,560,0,0,1],[-150,60,1,3,.8],[560,-190,1,8,.95],[330,1130,1,5,1.1],[1210,1290,1,2,.75],[2060,-130,1,9,.9],[2640,430,1,4,1.05],[2010,1090,1,7,.95],[-300,720,1,6,.7],[2700,1300,1,1,.8],[1380,-330,1,10,.6]];
    box(-3000,-3000,8000,8000,vgrad(-1000,2000,'#5fc3b8','#2f8a96','#1f5a80'));for(let i=0;i<70;i++){const y=-1500+i*62;curve(-2200,y,500+300*sin(i),y+50*sin(t*2+i),4200,y,i%2?'#ffffff16':'#0a2a4418',22)}
    // luồng gió uốn quanh từng ô
    O.forEach(([x,y,p,i])=>{for(let k=0;k<4;k++){if(p&&C<=0)break;const w=130+k*42,d=24*sin(t*5+k+i);g.save();fade(.3-.05*k);path(`M${x-420} ${y-60-k*18}C${x-200} ${y-w-70+d} ${x+200} ${y-w-70-d} ${x+420} ${y-60-k*18}`,'#e8fff6',7);path(`M${x-420} ${y+60+k*18}C${x-200} ${y+w+90+d} ${x+200} ${y+w+90-d} ${x+420} ${y+60+k*18}`,'#e8fff6',7);g.restore()}});
    const vk=clamp((b-1.05)/.42),khit=b>1.47;
    O.forEach(([x,y,p,i])=>{const kk=p?C:1;if(kk<=0)return;at(x,y,-PI/2+(p?.35*sin(i*2.3):0),O[O.findIndex(o=>o[3]===i)][4]);lanTren(-12,8,0,2.1,{c:'#8fe0d0',ngon:1.75});lanTren(0,0,0,2.1,{c:'#123a56',ngon:1.75});
      if(p){const q=outBack(clamp((C-.25-.35*rand(i+40))/.35));if(q>0)lanTren(0,0,(1-q)*2,2.02*lerp(1.6,1,q),{mau:1,ngon:1.7})}done()});
    // con ngón nhỏ trượt khỏi, con ngón to lọt vừa khít
    {const q=clamp((b+.25)/1.1);if(q<1&&q>0){const u=q<.5?outCubic(q*2):1,v=q>.5?(q-.5)*2:0;lanTren(lerp(-300,1240,u)+260*v+30*sin(t*40)*(q>.4&&q<.6?1:0),560+900*v*v,lerp(-5,-PI/2,u)+5*v,2.05,{mau:1,ngon:.55,vay:t*14})}}
    if(vk>0){const u=outBack(vk),n=b-1.47,sq=khit?1+.07*nay(n,3,6):lerp(1.7,1,u);lanTren(lerp(-500,1240,outCubic(vk)),lerp(200,560,outCubic(vk)),lerp(-5,-PI/2,outCubic(vk)),2.05*sq,{mau:1,ngon:1.75,vay:khit?0:t*14});shock(1240,560,n,{r:620,c:'#c9ff5a',w:30})}
    gio({n:14,c:'#e8fff6',a:.4,sp:1.5,y0:-600,y1:1700,len:700,w:8});
    if(F>0)O.forEach(([x,y],i)=>{const h=F-.1-.05*(i%7);if(h>0&&h<.7){g.save();fade(1-h/.7);ring(x,y,150+220*outCubic(h/.7),'#c9ff5a',16);g.restore()}});
    done();g.restore()}
  vignette(.3,'#0d1a34')},
});

// ==== src/40-chim.js
// ===== CHƯƠNG 4: đảo nhỏ Daphne, đề bài cứ đổi =====
// chim sẻ đất nhìn ngang, mặt hướng +x, gốc = bàn chân. mo = độ dày mỏ, ha = há, vo = vỗ cánh 0..1
function se(x,y,s,o={}){const {dir=1,mo=1,ha=0,look=[.4,0],mood=0,lid=0,shut,c='#4a3560',b='#c9a58a',m='#ff9a4a',vo=0,t=T,cui=0,i=0,chan=1,r=0,ngam}=o;at(x,y,r,s*dir,s);const bn=3*sin(t*2.4+i);
  if(chan)for(const d of[-1,1]){line(-6+d*24,-60,d*24+2,-4,'#8a4a4a',10);for(const k of[-26,0,26])line(d*24+2,-4,d*24+2+k,0,'#8a4a4a',8)}
  g.translate(0,bn);path('M-70-150L-236-84L-226-50L-60-70Z',dark(c,.25));path('M-80-128L-214-70',lite(c,.12),6);
  path('M-116-128C-124-226-20-262 54-226C116-196 112-88 40-52C-24-26-108-44-116-128Z',c);path('M84-190C110-140 88-80 40-52C-10-32-66-42-94-74C-30-76 40-110 84-190Z',b);for(let k=0;k<7;k++)oval(-30+k*16,-72-6*sin(k*2)-k*6,5,8,dark(b,.3),.4);
  if(vo>0){const w=sin(t*26+i);at(-30,-176,0,1,1);path(`M30 10C0 ${-150*w-30} -80 ${-250*w-20} -190 ${-230*w}C-150 ${-120*w} -120 -10 -70 40Z`,dark(c,.12));path(`M20 6C0 ${-110*w-20} -60 ${-190*w} -140 ${-180*w}`,lite(c,.2),7);done()}else{path('M10-196C-40-216-110-176-176-92C-110-76-20-88 26-140Z',dark(c,.16));for(let k=0;k<3;k++)curve(-20-k*30,-168+k*18,-70-k*20,-140+k*14,-120-k*10,-104+k*6,lite(c,.16),6)}
  at(58,-226,cui);dot(0,0,70,c);oval(-22,-34,28,14,lite(c,.2),-.5);oval(22,24,34,22,b,.3);
  const M=(k,h)=>{at(50,2,k*ha*.42);path(k<0?`M-14 8C-6 ${-34*h} 34 ${-44*h} 92 6C70 14 20 14-14 8Z`:`M-14 2C10 2 50 4 82 8C50 ${40*h} 4 ${36*h}-14 2Z`,k<0?m:dark(m,.2));if(k<0)curve(4,-14*h,34,-28*h,64,-8,lite(m,.4),6);done()};M(1,mo);if(ngam)ngam();M(-1,mo);
  eye(14,-18,21,{look,shut:shut??blink(t,i*.7+.2),lid,lidc:dark(c,.2),iris:'#1b0b3a'});if(mood)line(-10,mood<0?-52:-46,38,mood<0?-36:-56,dark(c,.55),9);done();done()}
// hạt gai to và hạt nhỏ
function hatGai(x,y,s,r=0,o={}){const {c='#d9a25a'}=o;at(x,y,r,s);for(let i=0;i<5;i++){const a=i/5*TAU-.3;at(0,0,a);poly([[30,-20],[104,-3],[104,3],[30,20]],dark(c,.12));poly([[30,-20],[104,-3],[36,-4]],lite(c,.25));done()}blob(0,0,54,dark(c,.2),{sp:0,amp:.1});blob(-5,-6,46,c,{sp:0,amp:.1});for(let i=0;i<6;i++)dot(24*cos(i*1.7),22*sin(i*2.3),6,dark(c,.28));oval(-18,-22,14,7,lite(c,.5),-.5);done()}
const hatNho=(x,y,s,i=0)=>{at(x,y,i*1.3,s);oval(0,0,15,10,['#ffe08a','#c9ea6a','#ffc27a'][i%3]);oval(-4,-3,6,3,'#ffffffaa');done()};
// đường nứt mọc dần
function nut(x,y,p,seed,c,w=12,L=520){for(let k=0;k<5;k++){const a0=k/5*TAU+rand(seed+k),n=7,pt=[[x,y]];let a=a0,X=x,Y=y;for(let j=0;j<n;j++){const u=clamp(p*n-j);if(u<=0)break;a=a0+(rand(seed+k*9+j)-.5)*1.3;X+=cos(a)*L/n*u;Y+=sin(a)*L/n*u;pt.push([X,Y]);if(j%2===1&&u>=1){const b=a+(k%2?1:-1)*.9;line(X,Y,X+cos(b)*L*.16*clamp(p*n-j-1),Y+sin(b)*L*.16*clamp(p*n-j-1),c,w*.5)}}if(pt.length>1)poly(pt,c,w*(1-.0*k),false)}}
const nutN=(x,y,p,seed,c,w,L)=>{at(x,y,0,1,.3);nut(0,0,p,seed,c,w,L);done()};
function xuongRong(x,y,s,c='#4f9a5a'){at(x,y,0,s);for(const[a,b,r,k]of[[0,-60,0,1],[-46,-140,-.5,.8],[40,-150,.45,.85],[-6,-210,.1,.75],[74,-226,.7,.6]]){at(a,b,r,k);oval(0,0,42,64,dark(c,.18));oval(-6,-4,36,58,c);for(let i=0;i<7;i++)dot(-18+18*(i%3),-34+i*12,3.5,'#fff3c0');done()}done()}
const lungNguoi=(x,y,s,ao,mu,toc,o={})=>{at(x,y,o.r||0,s);path('M-130 220C-140-20-96-110 0-112C96-110 140-20 130 220Z',ao);path('M46-108C110-80 136 0 130 220H76C90 60 90-40 46-108Z',dark(ao,.18));path('M-60 40H60V150Q0 176-60 150Z',dark(ao,.3));box(-22,-156,44,56,'#e0a07a',12);path('M-62-190C-66-120 66-120 62-190Z',toc);oval(0,-196,126,30,dark(mu,.18));path('M-72-200C-70-280 70-280 72-200Q0-176-72-200Z',mu);path('M-72-210Q0-186 72-210V-196Q0-172-72-196Z',dark(mu,.4));done()};
KZ.enter({'dao-chim':{type:'wipe',dir:'left',len:.7},'han-han':{type:'fade',len:.5,c:'#fff0b0'},'nua-mi-li':{type:'zoom',x:800,y:520,len:.7},'mua-ve':{type:'push',dir:'down',len:.6},'de-bai':{type:'iris',x:960,y:560,len:.6}});
KZ.film({
'dao-chim'(s){const t=s.t,B=s.on('Peter and',1.0,.35,inOut),n=s.hit('spent forty'),cyc=n>0?n*1.6:0;
  const troi=(y)=>{const k=n>0?.5+.5*cos(cyc*TAU):1;bg(mix('#2a1a66',"#ff9a7a",k),mix('#4a2f8a','#ffc98a',k),mix('#7a5ab0','#ffe9b0',k));if(k<.6){g.save();fade(1-k*1.6);stars({n:60});g.restore()}const a=-PI/2+(n>0?cyc*TAU:.35);sun(960+cos(a)*820,y+520+sin(a)*640,84,{halo:2.2})};
  if(B<1){camera(lerp(960,800,B),lerp(560,430,B),lerp(1+.03*t,3.0,inCubic(B)));troi(180);clouds(5,{y0:90,y1:300,s:.8,c:'#fff0e0'});
    for(let i=0;i<9;i++){const k=frac(t*.05+i/9);at(200+1500*k,250+60*sin(i*3),.0,.5);curve(-30,-14*sin(t*7+i),-14,-22,0,0,'#4a2f6a',7);curve(0,0,14,-22,30,-14*sin(t*7+i),'#4a2f6a',7);done()}
    water(640,vgrad(640,1080,'#37c0c4','#127a9a'),{amp:9});
    at(960,660,0,1.15);path('M-640 10C-540-60-480-200-370-262C-310-290-240-280-206-236C-120-206 60-206 168-244C216-296 306-286 356-232C452-150 530-50 660 10Z','#a8654a');path('M-206-236C-120-206 60-206 168-244C120-190 60-168-20-168C-110-168-170-196-206-236Z','#7a3f45');path('M-370-262C-310-290-240-280-206-236C-190-160-260-60-300 10H-430C-380-80-390-190-370-262Z','#c98a5a');path('M356-232C452-150 530-50 660 10H470C440-80 380-150 356-232Z','#8a4a48');for(let i=0;i<9;i++)curve(-560+i*130,-30-70*sin(i),-520+i*130,-60-70*sin(i),-470+i*130,-20-60*sin(i),'#00000018',7);for(let i=0;i<7;i++)xuongRong(-330+i*96,-250+[0,40,60,66,58,36,14][i],.32);
    path('M-196-196L-150-262L-104-196Z','#ff7a3c');path('M-150-262L-104-196H-136Z','#d9552f');line(-104,-200,20,-190,'#fff0d0',3);done();
    for(let i=0;i<14;i++){const x=260+i*110;oval(x,668+4*sin(t*2+i),70,9,'#ffffffaa')}
    at(lerp(300,420,t/3),890+8*sin(t*1.6),.03*sin(t*1.3),1.15);path('M-190-30H190Q160 50 90 56H-110Q-170 40-190-30Z','#d9552f');path('M-190-30H190L184-12H-184Z','#fff0d0');lungNguoi(-60,-120,.42,'#5fae9a','#ffe0a0','#e8e0e8');lungNguoi(50,-116,.4,'#c94a6a','#ffd36b','#7a4a3a');done();oval(420,958,240,14,'#ffffff66');done()}
  if(B>.55){g.save();fade((B-.55)/.35);const z=lerp(1.12,1,B)+.05*s.p;camera(960,540,z);troi(260);water(620,vgrad(620,1080,'#37a0b4','#125a8a'),{amp:8});
    path('M-200 800Q400 720 1000 790T2200 760V1300H-200Z','#a8654a');path('M-200 860Q500 800 1100 860T2200 840V1300H-200Z','#8a4a48');xuongRong(1740,850,1.35);xuongRong(130,840,1.05);
    path('M1120 820L1340 470L1560 820Z','#ff7a3c');path('M1340 470L1560 820H1420Z','#d9552f');path('M1290 820L1340 600L1376 820Z','#7a2a3a');
    // dây phơi kín chim
    line(560,430,560,860,'#6a3a3a',14);curve(560,440,940,540,1340,474,'#fff0d0',6);for(let i=0;i<6;i++){const u=(i+.6)/6.4,p=quad([560,440],[940,540],[1340,474],u);se(p[0],p[1]+4,.42,{mo:.7+.25*((i*7)%5),dir:i%2?1:-1,look:[i%2?-.8:-.8,.5],i,mood:n>0?-1:0,shut:undefined})}
    lungNguoi(640,900,1.35,'#5fae9a','#ffe0a0','#e8e0e8',{r:.03*sin(t*1.5)});lungNguoi(980,910,1.25,'#c94a6a','#ffd36b','#7a4a3a',{r:.03*sin(t*1.7+1)});
    // số năm nhảy
    if(n>0){const q=min(40,1+floor(39*clamp(n/1.5)));const k=1+.12*exp(-frac(n*8)*4)*(n<1.5?1:0);at(330,240,-.05,k);box(-150,-110,300,230,X.giay,18);box(-150,-110,300,56,'#d9552f',18);for(const d of[-80,80])box(d-10,-134,20,50,'#5b2a86',8);text(0,38,String(q),130,{c:'#3a1766',w:900});done()}
    done();g.restore()}
  vignette(.25,'#3a1a4a')},
'do-mo'(s){const t=s.t,m=s.hit('measure the beak'),L=s.hit('let it go'),Q=s.on('Thousands of',.55,.2,inOut),f=s.hit('strong feelings');
  if(Q<1){bg('#7fd0e8','#c9efd0','#ffe9a0');glow(1500,240,500,'#fff6c8',.8);for(let i=0;i<6;i++)xuongRong(140+i*380,1080,1.3+.3*(i%2),i%2?'#8fcf8a':'#7abf7a');dim(.12,'#fff0c8');
    const g1=outBack(clamp((t+.25)/.45)),di=L>0?inCubic(L/.55):0,kep=smooth((m+.1)/.35)*(1-smooth((L+.1)/.2));camera(960+20*sin(t),540,1+.04*s.p+.05*kep);
    // tay giữ, chim to kín khung
    at(1500*0,0,0);se(700+1300*di,1330-2100*di+(1-g1)*500,3.1,{mo:1.15,look:L>0?[.6,-.6]:kep>.4?[.95,.25]:[.3*sin(t*5),.1],lid:L>0?0:.1+.35*kep,mood:kep>.3?-1:0,vo:L>0?1:0,chan:0,i:1,ha:L>.0?.7:0});done();
    if(L<.5){const e=L>0?inCubic(L/.45):0;tay(330-900*e,1120+200*e,-.35,2.3,{nam:.55,ao:'#5fae9a',da:'#e0a07a'})}
    // thước kẹp kẹp ngang mỏ
    const kx=lerp(2300,1300,outCubic(clamp((m+.75)/.6)))+900*(L>-.05?inCubic((L+.05)/.4):0),mo2=lerp(120,0,kep);at(kx,640,0,1.25);box(-60,-420,70,560,'#c9d2e8',10);for(let i=0;i<16;i++)line(-52,-400+i*30,-30,-400+i*30,'#5b6a8a',4);path(`M10 ${-104-mo2}H-190L-206 ${-122-mo2}L-60 ${-160-mo2}H10Z`,'#a9b4d0');path('M10 40H-190L-206 58L-60 96H10Z','#a9b4d0');box(-80,-190-mo2,130,100,'#d9552f',14);box(-64,-172-mo2,92,46,'#c9ff5a',6);done();tay(kx+330,600,PI+.1,1.7,{nam:.8,ao:'#c94a6a',da:'#e0a07a',lat:-1});
    if(L>0)for(let i=0;i<9;i++){const k=clamp(L/.9);at(880+260*(rand(i)-.5)*4*k,620-300*k*rand(i+4)+500*k*k,L*5+i,1);path('M-34 0Q0-18 34 0Q0 18-34 0','#c9a58a');done()}done()}
  if(Q>0){g.save();g.translate(0,1080*(1-Q));g.beginPath();g.rect(0,0,W,H);g.clip();bg('#ffb27a','#ff8a72','#c94a6a');sun(300,260,100,{halo:2});{const z=smooth((f+.25)/.6);camera(lerp(1010,800,z)+(z>.5?5*sin(t*31)*bump(frac(f*1.1),0,.08,.25,.4):0),lerp(620,690,z),lerp(1.14,2.15,z))}hills(760,'#a83f5a',{amp:30,seed:3});box(-100,800,2200,400,'#7a2a4a');for(let i=0;i<16;i++)oval(130*i,850+90*rand(i),70,8,'#ffffff14');
    // hàng dài chim xếp lượt, con nào cũng cáu
    const di=-t*46;for(let i=11;i>=0;i--){const x=2700-i*180+((di%180)+180)%180,k=.62;if(x<1050)continue;se(x,850-(i%2)*8,k,{dir:-1,mo:.65+.3*((i*5)%5),mood:-1,lid:.28,look:[.7,f>0?-.1:.1],i,ha:f>0?bump(frac(f*1.1+i*.37),0,.1,.25,.4)*.7:0})}
    // bàn tay dán đầy băng cá nhân
    const c0=f>0?1:0,bi=bump(f,.0,.1,1.1,1.4);at(430,640+10*sin(t*2),.16);tay(-40,0,.0,1.75,{nam:0,ao:'#5fae9a',da:'#e0a07a'});for(let i=0;i<4;i++){at(190+20*(i%2),-62+i*44,.25*(i%2?1:-1));box(-32,-15,64,30,'#fff0d8',14);box(-13,-15,26,30,'#ffc9a0');done()}done();
    se(lerp(930,790,bi),850,.98,{dir:-1,mo:1.5,mood:-1,lid:.2,look:[.9,0],ha:.9*(1-bi)*(f>-.6?1:0),i:20,cui:.1*bi});if(bi>.5&&f<.7)for(let i=0;i<6;i++){const a=i/6*TAU;line(605+cos(a)*50,625+sin(a)*50,605+cos(a)*100,625+sin(a)*100,'#fff6c8',10)}
    done();g.restore()}
  vignette(.22,'#5a1a3a')},
'han-han'(s){const t=s.t,k=s.on('the rain did',2.6,.2,x=>x),h=s.hit('ran out'),n=clamp((t-s.at('The small soft')+.2)/(s.at('ran out')-s.at('The small soft')+.7)),D=s.on('Only big',.9,.25,inOut);
  if(D<1){camera(960,540,lerp(1.25,1,s.p*1.7)*(1+1.8*inCubic(D)),.06*sin(t*.3));bg(mix('#4fae5a','#e8a860',k),mix('#4fae5a','#e0985a',k));
    for(let i=0;i<60;i++)blob(2300*rand(i)-190,1500*rand(i+7)-200,90+90*rand(i+3),alpha(mix(i%2?'#5fbf62':'#3f9a52',i%2?'#f0b870':'#d08a50',clamp(k*1.6-rand(i)*.6)),.8),{seed:i,sp:0});
    [[500,360],[1300,300],[960,760],[1720,820],[180,860]].forEach(([x,y],i)=>nut(x,y,clamp(k*1.5-i*.12),i*11+2,'#8a4a3a',16,560));
    for(let i=0;i<26;i++){const x=2100*rand(i+20)-90,y=1200*rand(i+31)-60,q=clamp(k*1.8-rand(i+3)*.8),z=lerp(1,.0,q);if(z>.05){at(x,y,rand(i)*6,z*1.1);for(let j=0;j<6;j++){at(0,0,j/6*TAU);path('M0 0Q26-14 60 0Q26 14 0 0',j%2?'#8fdc6a':'#6fc45a');done()}dot(0,0,10,'#ffd36b');done()}}
    // hạt nhỏ biến mất từng cụm; hạt gai nằm lại
    for(let i=0;i<150;i++){const cx=floor(i/15),x=190+(cx%5)*390+150*(rand(i)-.5)*2,y=280+floor(cx/5)*520+130*(rand(i+5)-.5)*2,q=clamp((n*11-cx-rand(i))/.8);if(q<1)hatNho(x,y,1.35*(1-q),i)}
    [[430,560],[1130,520],[1560,540],[760,240],[1320,900],[240,180],[1800,330]].forEach(([x,y],i)=>{softShadow(x+10,y+34,60,30,.3);hatGai(x,y,.62,i*1.1)});
    // bóng chim lướt qua trên mặt đất
    for(let i=0;i<3;i++){const u=frac(t*.28+i*.33),x=lerp(-300,2300,u),y=300+i*230+120*sin(u*5+i);g.save();fade(.28);at(x,y,.2,1.1);const w=.6+.4*sin(t*15+i);path(`M70 0C40-22-20-20-90-8L-120-24V24L-90 8C-20 20 40 22 70 0Z`,'#2a1048');for(const d of[-1,1])path(`M20 0C10 ${d*70*w} -30 ${d*150*w} -70 ${d*150*w}C-50 ${d*70*w} -40 ${d*30} -40 0Z`,'#2a1048');done();g.restore()}
    done()}
  if(D>0){g.save();fade(smooth(D*2-.8));bg('#ffd98a','#ffae5a','#f0703f');sun(1480,300,150,{halo:2.6});rays(1480,300,{a:.13,c:'#fff6c8'});camera(lerp(900,980,s.p),540,lerp(1.2,1,D));hills(640,'#e0804a',{amp:36,seed:5});for(let i=0;i<4;i++)xuongRong(200+i*520,660,.5+.1*(i%2),'#b88a4a');path('M-200 680Q960 620 2120 680V1300H-200Z',vgrad(640,1080,'#e8985a','#b85a3f'));
    for(let i=0;i<4;i++)nutN(300+i*480,860+90*(i%2),1,i*7+4,'#7a3a36',16,460);for(let i=0;i<9;i++){const x=120+i*230;softShadow(x,745+10*sin(i),50,9,.3);hatGai(x,720+10*sin(i),.42,i*.9)}
    // hạt gai khổng lồ lăn vào
    const q=outCubic(D),x=lerp(2500,1010,q);softShadow(x,1010,330,40,.45);hatGai(x,800,3.5,-6*(1-q)-.1+.02*sin(t*2));const sp=frac(t*.5);spark(x+190,560,40*sin(sp*PI),'#ffffff',t);se(330,1000,1.15,{mo:.85,look:[.8,-.35],mood:1,i:4,ha:.25*bump(s.hit('Only big'),1,1.2,2.2,2.5)});done();g.restore()}
  vignette(.28,'#6a2a2a')},
'can-hat'(s){const t=s.t,cr=s.hit('crack them'),B=s.hit('With a slightly')>-.12,l=s.hit('look at it');
  if(!B){const ep=smooth((t-.2)/max(.4,s.at('crack them')-.35)),ru=cr<0?ep:0,no=cr>0?1:0,sh=shake(ru*10+30*bump(cr,0,.03,.1,.4),t);bg('#ffcf7a','#ff9a5a');sun(960,430,180,{halo:2.4});hills(700,'#c9603f',{amp:30,seed:2});g.save();g.translate(sh[0],sh[1]);
    // trong lòng mỏ nhìn ra
    const cl=lerp(130,20,ep)+(no?-10:0);if(cr<0){hatGai(960,560,2.9*(1-.03*ru),.1*sin(t*30)*ru,{});for(let i=0;i<4;i++)if(ru>.3+i*.15)nut(900+i*50,520+i*30,(ru-.3-i*.15)*2,i*5+1,'#7a3a2a',9,170)}
    else{burst(960,560,cr,{n:40,r:1100,c:['#d9a25a','#ffe0a0','#b5763a'],size:46,dur:1});for(let i=0;i<8;i++){const a=i/8*TAU+.3,d=900*outCubic(cr/1.0);at(960+cos(a)*d,560+sin(a)*d+300*cr*cr,a+cr*7,2.1);path('M-40-16Q0-44 40-10L20 26Q-20 30-40-16Z',i%2?'#d9a25a':'#b5763a');done()}blob(960,600,90,'#fff3cf',{amp:.05});oval(930,570,30,16,'#ffffff',-.5)}
    path(`M-200-200H2120V${200-cl}Q1500 ${470-cl} 960 ${480-cl}Q420 ${470-cl}-200 ${200-cl}Z`,'#ff9a4a');path(`M-200-200H2120V${120-cl}Q1500 ${390-cl} 960 ${400-cl}Q420 ${390-cl}-200 ${120-cl}Z`,'#8e2f42');for(let i=0;i<9;i++)curve(200+i*190,-60,240+i*180,160-cl,480+i*120,340-cl-30*abs(i-4),'#a84458',12);
    path(`M-200 1300H2120V${830+cl}Q1500 ${660+cl} 960 ${650+cl}Q420 ${660+cl}-200 ${830+cl}Z`,'#e07a35');path(`M-200 1300H2120V${910+cl}Q1500 ${740+cl} 960 ${730+cl}Q420 ${740+cl}-200 ${910+cl}Z`,'#8e2f42');path(`M520 1200C560 ${860+cl} 760 ${800+cl} 960 ${806+cl}C1160 ${800+cl} 1360 ${860+cl} 1400 1200Z`,'#ff8a94');line(960,850+cl,960,1100,'#d9566a',12);g.restore();vignette(.5,'#3a0f1a')}
  else{const u=t-s.at('With a slightly')+.12;bg('#c9efe8','#ffe9b8','#ffb27a');glow(1500,260,500,'#fff6c8',.9);hills(700,'#f0a878',{amp:40,seed:4});for(let i=0;i<5;i++)xuongRong(80+i*440,780,.8+.2*(i%2),'#9ac08a');camera(lerp(980,1090,smooth(u/4)),lerp(560,520,smooth(u/4)),lerp(1.0,1.42,smooth(u/4)));box(-300,900,2600,400,'#c9684a');for(let i=0;i<4;i++)nutN(200+i*560,1000,1,i+3,'#8a3f3a',14,360);
    // bàn ăn: khăn, đĩa trống
    softShadow(1010,930,420,34,.35);const cn=u>.5&&l<-.4?sin(t*34)*4:0;se(820+cn,920,2.05,{mo:.62,ha:.55,look:l>-.5?[.98,.42]:[.7,.3],mood:l>-.5?1:-1,i:2,lid:l>-.5?.05:.2,shut:l>1.1&&l<1.3?1:0,cui:.05*sin(t*34)*(cn?1:0),ngam:()=>hatGai(98,10,.72,.3)});
    se(1660,900,.8,{dir:-1,mo:1.7,look:[.5,.4],cui:.35+.35*sin(t*7),i:9});for(let i=0;i<7;i++)oval(1480+i*26,905+6*(i%2),14,6,'#d9a25a',i);
    if(l>.3){const k=outCubic((l-.3)/.6);at(1210,470-60*k,.1*sin(t*2));dot(0,-10,10*k,'#5b2a86');dot(36,-10,10*k,'#5b2a86');dot(72,-10,10*k,'#5b2a86');done()}done();vignette(.25,'#6a2a3a')}},
'nua-mi-li'(s){const t=s.t,B=s.on('And the next',.8,.3,inOut),d=s.hit('half a'),p=s.hit('That is five');
  if(B<1){bg('#3a2a6a','#a8506a','#ffae6a');sun(1300,700,130,{halo:2.6});water(740,vgrad(740,1080,'#c9607a','#4a2a6a'),{amp:6});camera(lerp(930,1000,t/4),540,1.06);path('M-200 900Q700 780 2200 900V1300H-200Z','#2a1648');
    // cây trơ, chỗ đậu trống chỉ còn nét mờ
    const C='#2a1648';line(700,960,740,420,C,44);curve(740,560,960,440,1330,470,C,24);curve(735,480,560,380,300,420,C,22);curve(1000,470,1120,360,1260,330,C,15);curve(520,400,460,300,380,260,C,14);
    [[860,512],[1010,468],[1160,458],[1300,470],[600,408],[460,398],[330,416]].forEach(([x,y],i)=>{if(i===1||i===5)se(x,y+2,.42,{mo:1.4,dir:i===1?1:-1,c:'#1f0f3a',b:'#3a2050',m:'#a8506a',look:[.3,.2],lid:.3,i});else{const u=1-clamp((t-.3-i*.22)/1.0);g.save();fade(.14+.6*u);se(x,y+2-60*(1-u)*0,.42,{mo:.7,c:'#8a5a8a',b:'#a87a9a',m:'#c98a8a',shut:1,i,dir:i%2?1:-1});g.restore()}});
    for(let i=0;i<9;i++){const k=frac(t*.09+i/9);g.save();fade(.7*sin(k*PI));at(200+i*200+90*sin(t*.8+i),200+700*k,sin(t+i));path('M-26 0Q0-13 26 0Q0 13-26 0','#e0b0c0');done();g.restore()}done()}
  if(B>0){g.save();fade(B);bg('#ffe9c0','#ffc98a','#ff9a6a');{const f5=s.on('That is five',.9,.35,inOut);camera(lerp(760,1180,f5),lerp(540,600,f5),lerp(1.28,1.55,f5)+.03*sin(t*.8))}for(let i=0;i<8;i++)box(i*270-120,0,130,1300,'#ffffff18');box(-200,900,2400,400,'#a8505a');box(-200,900,2400,20,'#c9707a');
    // mỏ mới to kín khung bên trái, nét đứt là mỏ cũ
    const q=outBack(clamp((d+.4)/.6));at(-60,560,0,1);dot(0,0,430,'#4a3560');oval(130,150,200,130,'#c9a58a',.3);eye(130,-120,112,{look:[.8,.3],lid:.1,lidc:'#3a2550'});
      const mt=lerp(0,26,clamp(q));path(`M330 20C380 ${-190-mt} 640 ${-190-mt} 960 30C760 70 480 70 330 20Z`,'#ff9a4a');path(`M330 20C480 64 760 66 920 40C700 ${200+mt} 420 ${200+mt} 330 20Z`,'#d9752f');curve(420,-90-mt*.8,600,-150-mt,790,-60,'#ffd0a0',16);line(330,24,950,32,'#a8502a',10);
      if(q>0){g.setLineDash([22,18]);path('M350-60C420-180 620-176 800-60','#5b2a86',8);path('M380 116C460 200 640 180 760 116','#5b2a86',8);g.setLineDash([])}done();
    // năm tờ giấy nhìn ngang mép
    const X0=1160;for(let i=0;i<5;i++){const e=outBack(clamp((p+.35-i*.16)/.3)),y=812-i*24;if(e<=0)continue;at(lerp(2500,X0,e),y,0);box(-10,-10,760,20,i%2?'#fff6df':'#f3e2bc',4);line(-6,9,746,9,'#c9a878',3);done()}
    if(p>-.35){softShadow(X0+360,846,420,20,.3);box(X0-40,824,840,76,'#7a3a5a',10);const k=smooth((p-.6)/.4);if(k>0){line(X0-46,706,X0-46,822,'#d9342f',9);line(X0-68,706,X0-24,706,'#d9342f',9);line(X0-68,822,X0-24,822,'#d9342f',9)}}
    if(d>-.1){const k=smooth((d+.1)/.4);const f5=s.on('That is five',.9,.35,inOut);tag(lerp(1120,1450,f5),lerp(330,600,f5),'0.5 mm',{p:k,size:lerp(110,84,f5),b:'#d9342f',r:-.04})}
    done();g.restore()}
  vignette(.28,'#3a1430')},
'mua-ve'(s){const t=s.t,r=s.hit('it poured'),v=s.on('it poured',.9,.25,inOut),S=s.on('Small seeds',.7,.3,inOut),w=s.hit('the smaller beaks');
  bg(mix('#ffcf7a','#6a8ab8',v),mix('#ffae6a','#8fc0c8',v),mix('#ff8a5a','#c9f0b8',v));if(v<1){g.save();fade(1-v);sun(1500,220,110,{halo:2.2});g.restore()}if(v>0)for(let i=0;i<9;i++)cloud(120+i*230+20*sin(t+i),lerp(-240,90+30*(i%2),v),1.5,i%2?'#4a5a8a':'#5b6a9a');
  {const w2=s.on('and now the',.9,.2,inOut);camera(lerp(lerp(960,1040,S),1330,w2),lerp(lerp(500,590,S),760,w2),lerp(lerp(1.32,1.0,S),1.62,w2)*lerp(1.0,1.05,s.p))}const x1=mix('#d08a50','#4fb85a',v);hills(660,mix('#e0985a','#7fd07a',v),{amp:60,seed:6});hills(780,x1,{amp:40,seed:9});if(v>.2){g.save();fade(v);grass(850,'#3fa850',{n:80,h:70*v});g.restore()}path('M-300 850Q960 800 2220 850V1300H-300Z',mix('#b8603f','#2f8a4a',v));
  // bục vinh quang của con mỏ to, bị mưa cuốn
  const tr=S*1;at(960-560*S,860+20*S,.0,1);box(-190,-170,380,200,'#ffd36b',16);box(-190,-170,380,34,'#fff0b0',16);path('M-40-96L0-130L40-96L24-50H-24Z','#d9552f');done();
  const bx=960-560*S,by=690+20*S;se(bx,by,1.35,{mo:1.9,look:r>0?[.3,-.6]:[.2,-.3],lid:r>0?0:.35,mood:r>0?1:0,i:3,cui:S>.5?.35+.25*sin(t*4):-.15,dir:1,ha:S>.5?.3+.3*sin(t*8):0});
  if(r<.6){g.save();fade(1-clamp(r/.5));const k=1+.04*sin(t*6);at(bx+62,by-392,-.12,k*.9);path('M-64 0L-72-58L-34-28L0-76L34-28L72-58L64 0Z','#ffc93d');done();g.restore()}
  // hạt nhỏ khắp nơi, chim mỏ nhỏ ăn như máy
  if(v>.3)for(let i=0;i<90;i++){const x=2300*rand(i)-190,y=880+200*rand(i+4),q=clamp((r-.4-rand(i+8)*1.4)/.4);if(q>0)hatNho(x,lerp(-100,y,inCubic(q))-30*bump(q,.8,.9,.95,1),1.25,i)}
  [[960,950,1.0,0],[1340,900,.8,1],[1700,975,1.05,2]].forEach(([x,y,k,i])=>{const e=outBack(clamp((s.hit('Small seeds')+.3-i*.2)/.5));if(e<=0)return;const pk=abs(sin(t*9+i*2));se(x+(1-e)*900,y,k,{dir:1,mo:.55,cui:.95*pk,look:[.6,.4],vui:1,i:i+5,ha:.4*(1-pk),c:'#5a4a78'});for(let j=0;j<3;j++){const u=frac(t*2.6+j/3+i*.2);hatNho(x+(150-50*u)*k,y-10-110*u*k,.9*(1-u*.5),j)}});
  // hạt tuột khỏi mỏ to
  if(S>.5)for(let j=0;j<4;j++){const u=frac(t*1.2+j/4);hatNho(bx+230+60*u,by-190+30*j*0+420*u*u,1.4,j)}
  done();if(v>0)mua({a:.5*v,ang:.12,n:100,len:120,c:'#e8f8ff'});vignette(.22,'#1a2a4a')},
'khach-to'(s){const t=s.t,a=s.hit('moved in'),e=s.hit('ate the big'),D=s.on('When the next',.8,.3,inOut),w=s.hit('the wrong thing');
  if(D<1){const dn=outCubic((a+.9)/.9),im=a>0?exp(-a*4):0,sh=shake(26*im,t);bg('#4fb8d8','#a8e8d0','#fff0b0');sun(1180,250,130,{halo:2.4});rays(1180,250,{a:.15,c:'#fffbe0'});clouds(4,{y0:100,y1:360,s:.9});camera(960+sh[0],540+sh[1],lerp(1.08,1,s.p));
    // sát đất nhìn lên: cỏ và hạt to tiền cảnh
    path('M-200 850Q960 790 2120 850V1300H-200Z','#3f9a52');const by=lerp(-700,900,dn);softShadow(1130,905,520*clamp(dn),46*clamp(dn),.45);se(980,by,3.05,{mo:2.1,vo:a<.05?1:0,c:'#2a1a44',b:'#6a4a6a',m:'#ffb05a',look:e>-.2?[.4,.8]:[.2,.5],lid:.18,i:1,cui:e>-.3?.5+.35*sin(t*8):0,ha:e>-.3?.5+.4*sin(t*8):0});puff(1000,900,a,{r:420,c:'#e8f8d0',dur:.9,n:14});
    // hạt to bị hốt sạch
    for(let i=0;i<9;i++){const x=1100+i*95,y=930+30*(i%3),q=clamp((e+.1-i*.13)/.3);if(q>=1)continue;at(lerp(x,1330,q),lerp(y,560,q),q*4,1-q*.5);hatGai(0,0,.62,i);done()}
    // con sẻ thường há hốc mỏ
    se(300,980,1.0,{mo:1.3,look:[.8,-.8],mood:1,ha:a>0?.8:0,i:6});grass(1080,'#2f7a4a',{n:46,h:120,w:22});done()}
  if(D>0){g.save();g.beginPath();poly2([[W*(1-D*1.35),0],[W+9,0],[W+9,H],[W*(1-D*1.35)+W*.3,H]]);g.clip();bg('#ffb25a','#f0703f','#a83a42');sun(420,260,170,{halo:2.8});{const z=smooth((w+.3)/.7);camera(lerp(lerp(930,1000,s.p),880,z),lerp(540,650,z),lerp(lerp(1.1,1.0,D)+.05*s.p,1.62,z))}hills(690,'#c9503f',{amp:40,seed:11});path('M-200 780Q960 720 2120 780V1300H-200Z','#8a3040');for(let i=0;i<4;i++)nutN(200+i*520,890+90*(i%2),1,i*3+9,'#4a1430',16,460);
      const u=s.hit('When the next');
      // con mỏ to: đói, đĩa trống; con mỏ nhỏ nhặt hạt li ti trong kẽ nứt
      softShadow(600,960,220,26,.4);se(560,950,1.75,{mo:2.0,look:[.7,.55],mood:1,lid:.15,i:2,cui:.55*bump(u,1.0,1.4,2.2,2.6)+.06*sin(t*5),ha:w>0?.25:0,shut:w>.6&&w<.8?1:undefined});at(940,945);oval(0,0,130,26,'#fff0d0');oval(0,-3,100,16,'#e0c8a0');done();for(let i=0;i<10;i++)hatNho(1230+i*56,960+36*sin(i*2),1.0,i);
      const pk=abs(sin(t*7));se(1560,960,1.35,{dir:-1,mo:.55,cui:.95*pk,look:[.6,.4],i:8,c:'#5a4a78',ha:.4*(1-pk)});
      if(w>-.1){const k=outBack((w+.1)/.35);at(1100,430,.0,k);dot(5,8,84,'#0d052444');dot(0,0,80,'#d9342f');poly([[-32,-32],[32,32]],'#fff0d0',26,false);poly([[32,-32],[-32,32]],'#fff0d0',26,false);done()}done();g.restore()}
  vignette(.28,'#3a1430')},
'de-bai'(s){const t=s.t,q=s.hit('kept changing'),R=t*.62+.4,k=frac(R),id=floor(R)%3;bg('#2a1a5e','#5b2a86','#c9507a');stars({n:70,a:.5});camera(960,lerp(560,520,s.p),lerp(1.1,1,s.p));
  // đĩa đảo xoay như đĩa hát: nắng, mưa, hạn
  at(960,760,0,1);softShadow(0,150,860,120,.5);g.save();g.scale(1,.42);dot(0,60,800,'#3a1430');dot(0,0,800,'#a8654a');const TH=[['#ffd98a','#f0a85a'],['#5fc46a','#3f9a5a'],['#e0804a','#a8503f']];const goc=-R/3*TAU+PI/2+PI/3;
    for(let i=0;i<3;i++){const a=goc+i/3*TAU;g.beginPath();g.moveTo(0,0);g.arc(0,0,770,a-PI/3,a+PI/3);g.closePath();fill(TH[i][0]);g.beginPath();g.moveTo(0,0);g.arc(0,0,470,a-PI/3,a+PI/3);g.closePath();fill(TH[i][1])}dot(0,0,190,'#ffe9b8');g.restore();
    for(let i=0;i<3;i++){const a=goc+i/3*TAU;for(let j=0;j<5;j++){const b=a+(j-2)*.36,r=640-90*(j%2),x=cos(b)*r,y=sin(b)*r*.42,z=.6+.3*(sin(b)+1)/2;if(i===1){at(x,y,0,z);tree(0,0,.62,{c:'#2f8a4a'});done();for(let d=0;d<4;d++){const u=frac(t*1.8+d/4+j*.2);line(x-60+d*36,y-330+230*u,x-68+d*36,y-296+230*u,'#c9f0ff',5)}}else if(i===2){hatGai(x,y-26*z,.5*z,j)}else{hatNho(x,y-10,2.2*z,j);hatNho(x+36,y+4,2*z,j+1)}}}
    const cr=TH;done();
  // con chim đứng yên ở tâm, mỏ phình thon theo từng lát
  const M=[1.05,.5,2.0],a=smooth((k-.0)/.4),id0=(id+2)%3,mo=lerp(M[id0],M[id],a);se(930,770,1.75,{mo,look:[.4+.4*sin(t*2),.3],mood:1,i:1,cui:.06*sin(t*9),ha:.12});
  const wt=[[0,0],[0,0],[0,0]];at(960,120+8*sin(t*2),0,1.25*outBack(clamp(k/.25)));if(id===0)sun(0,20,52,{halo:1.9});if(id===1){cloud(0,30,.75,'#dfe8ff')}if(id===2){flame(0,70,.85)}done();
  done();vignette(.35,'#160a34')},
'khong-thang'(s){const t=s.t,n=s.on('nobody is climbing',.95,.3,inOut),h=s.hit('No sheet'),N=s.on('No sheet',.7,.25,inOut);
  bg('#8fe0f0','#d0f5d0','#fff0b0');sun(1560,210,90,{halo:2});clouds(5,{y0:80,y1:380,s:.9});
  // cảnh xoay: thang dựng rồi hóa ra nằm ngang trên cỏ
  const r=lerp(PI/2,0,n),k=lerp(1.25,.86,n);g.save();g.translate(960,lerp(540,600,n)-190*N);g.rotate(-(PI/2-r)*0);
  const L=(fn)=>{at(0,lerp(0,190,n),-r,k,k*lerp(1,.4,n));fn();done()};
  if(n>.02){at(0,0);g.save();g.translate(0,lerp(900,0,n));path('M-1300 130Q0 70 1300 130V900H-1300Z',vgrad(80,600,'#5fc45a','#2f8a4a'));for(let i=0;i<40;i++)path(`M${-1200+i*62} ${190+130*rand(i)}q8-34 ${14*sin(t+i)}-52q10 24 10 52Z`,'#8fe07a');g.restore();done()}
  L(()=>{const off=lerp(-t*190,-560,n);box(-1700,-90,3400,30,'#d9843f',12);box(-1700,60,3400,30,'#d9843f',12);box(-1700,-90,3400,10,'#ffb870',5);for(let i=-9;i<10;i++){const x=i*180+(n<.5?((off%180)+180)%180:80);box(x-13,-76,26,152,'#b8622f',10)}
    // thằn lằn hì hục leo dọc thang (trục +x)
    const x=lerp(-120,60,s.p),f=t*8*(1-n);if(n<.55)lanTren(x,0,PI/2,1.5,{mau:1,di:n<.6?f:0,ngon:1.4,vay:t*5});if(n<.3)for(let i=0;i<3;i++){const u=frac(t*1.3+i/3);dot(x+140-80*u,-70-70*u+i*60,9*(1-u),'#c9f0ff')}});
  if(n>=.55){const q=[[70,-20],[20,-14],[-60,8],[-150,14],[-240,20],[-330,10],[-410,40+14*sin(t*3)]];at(40,70,0,1);lan(q,{w:48,goc:-.12,look:[h<-1?-.8:.2,-.5],mood:1,vui:-.4,lid:.2,shut:bump(h,-2.2,-2.0,-1.6,-1.4)>.5?1:undefined,chan:[{u:.08,x:96,y:96,b:-1,r:0,xa:1},{u:.4,x:-120,y:92,b:-1,r:0,xa:1},{u:.43,x:-200,y:112,b:-1,r:0},{u:.12,x:30,y:118,b:-1,r:0}]});done()}
  // các con khác thong thả bước ngang qua thang
  if(n>.4){const a=smooth((n-.4)/.5);const tt=t;se(lerp(-1200,-820,a)+t*30,270,.95,{mo:1.1,look:[.6,.3],i:2});at(lerp(1500,560,a)-t*20,270,0,1.0);path('M-100-40C-110-130 90-140 110-40Z','#7a5ad0');for(let i=0;i<3;i++)curve(-60+i*50,-44,-50+i*50,-100,-20+i*40,-112,'#c9b0ff',8);oval(-130,-44,44,30,'#ffb27a');eye(-146,-54,11,{look:[-.6,.2]});for(const d of[-60,-20,40,80])limb(d,-36,d+16*sin(tt*6+d),0,20,22,1,'#ffb27a',16);done();
    at(-330,400,0,1.0*a);path('M-34 0C-26-40-34-70-40-90H40C34-70 26-40 34 0Z','#fff0d0');path('M-100-80C-100-160-50-190 0-190C50-190 100-160 100-80C60-62-60-62-100-80Z','#e8453c');dot(-40,-130,15,'#fff');dot(34,-146,19,'#fff');eyes(0,-46,10,{gap:2.6,look:[.5,-.4]});done()}
  g.restore();
  // hàng giấy ngang nhau, tờ mới vừa rơi xuống cuối hàng
  if(N>0){g.save();fade(1);const y0=lerp(1500,850,N);box(-100,y0+150,2200,400,'#5b2a86');box(-100,y0+150,2200,18,'#8a4fc0');for(let i=0;i<7;i++){const nw=i===6,q=nw?outBack(clamp((s.hit('It is only')+.1)/.5)):1;if(q<=0)continue;giay(170+i*262,nw?lerp(-300,y0,q):y0,.95,(nw?(1-q)*1.5:0)+.03*sin(i*2),['ca','nam','buom','ca','voi','tl','tl'][i],{ngon:.8+.2*i,c:nw?'#fffdf2':mix('#e8d0a0',X.giay,i/6),muc:mix('#8a6a98',X.muc,i/6)});if(nw&&q>=1)glow(170+i*262,y0,260,X.quet,.35)}g.restore()}
  vignette(.2,'#1a3a4a')},
});

// ==== src/50-bot.js
// ===== CHƯƠNG 5: bớt đi cũng là tiến hóa. Cá gai cởi giáp, cá hang mất mắt =====
// cá gai nhìn ngang, đầu hướng +x. giap 0..1 số tấm giáp còn lại, gai = gai lưng
function caGai(x,y,s,o={}){const {dir=1,giap=1,gai=1,look=[.4,0],mood=0,t=T,i=0,r=0,c='#5fa8c0',lid=0,open=0}=o,w=sin(t*8+i);at(x,y,r,s*dir,s);
  at(-196,0,.22*w);path('M8-10C-20-16-60-66-84-60C-66-20-66 20-84 60C-60 66-20 16 8 10Z','#ff9a6a');for(let k=-1;k<2;k++)line(0,k*4,-66,k*34,'#d9705a',4);done();
  if(gai)for(const[a,b,h]of[[36,-66,62],[-16,-68,58],[-70,-52,38]]){path(`M${a+14} ${b+8}Q${a-6} ${b-h*.5} ${a-22} ${b-h}Q${a-12} ${b-h*.3} ${a-16} ${b+10}Z`,'#fff0d0')}path('M-86-46C-110-86-150-70-166-30Z','#ff9a6a');path('M-70 50C-100 86-140 66-160 28Z','#ff9a6a');
  path('M168 6C140-56 60-84-30-68C-110-54-170-22-206-6V8C-160 30-90 66-10 66C80 66 146 50 168 6Z',c);path('M168 6C120 34 0 34-206 4V8C-160 30-90 66-10 66C80 66 146 50 168 6Z','#e8f4e0');path('M150-22C110-66 40-78-30-66C20-60 90-52 150-22Z',lite(c,.35));
  // tấm giáp xương
  for(let k=0;k<13;k++){const u=k/12,on=clamp(giap*13.5-k);if(on<=0)continue;const X=66-u*250,h=(1-pow(u,1.6))*44+9;g.save();fade(on);path(`M${X+11} ${-h}Q${X+18} 0 ${X+8} ${h*.9}L${X-13} ${h*.72}Q${X-4} 0 ${X-12} ${-h*.8}Z`,k%2?'#f3e6c8':'#dccaa2');path(`M${X+11} ${-h}Q${X+16} ${-h*.5} ${X+13} ${-h*.1}L${X+3} ${-h*.1}Q${X+4} ${-h*.5} ${X-2} ${-h*.9}Z`,'#fffaf0');dot(X+3,h*.45,3.4,'#a88a5a');g.restore()}
  curve(82,-50,62,2,84,50,dark(c,.35),6);at(56,22,.4+.3*sin(t*10+i));path('M0 0C-22 8-58 26-60 44C-30 48 0 30 6 8Z','#ffb98a');done();
  eye(118,-14,19,{look,lid,lidc:dark(c,.25),mood,iris:'#1b2a4a'});if(mood)line(98,mood<0?-46:-42,138,mood<0?-34:-48,dark(c,.5),7);if(open>0)oval(163,12,9,12*open+3,'#4a1a3a');else curve(168,8,152,18,138,16,dark(c,.5),5);done()}
function caHang(x,y,s,o={}){const {dir=1,t=T,i=0,mat=0,r=0}=o,w=sin(t*6+i);at(x,y,r,s*dir,s);at(-150,0,.25*w);path('M6 0C-40-20-70-70-96-62C-74-20-74 20-96 62C-70 70-40 20 6 0Z','#ffc0b8');done();path('M-20-64C-50-120-90-104-96-50Z','#ffc0b8');path('M-20 58C-40 96-84 90-90 40Z','#ffb0aa');path('M172 6C150-60 60-84-20-72C-100-58-140-20-160 0C-130 34-70 68 10 68C100 66 152 46 172 6Z','#ffd6cc');path('M172 6C110 36 0 34-160 0C-130 34-70 68 10 68C100 66 152 46 172 6Z','#ffb8b0');path('M140-32C100-68 30-76-20-68C30-60 90-54 140-32Z','#fff0ea');for(let k=0;k<6;k++)curve(20-k*22,-34,10-k*22,0,20-k*22,32,'#ff9a9a66',5);curve(70,-52,48,4,72,50,'#ff9a9a',6);at(50,20,.4+.3*sin(t*9+i));path('M0 0C-22 8-52 24-56 42C-26 46 0 28 6 8Z','#ffe6de');done();
  if(mat>0)eye(116,-16,20*mat,{look:[.3,0]});if(mat<1){g.save();fade(1-mat);oval(116,-16,21,17,'#ffe0d8');curve(100,-12,116,-4,132,-12,'#ff9a9a',5);g.restore()}curve(170,10,150,24,134,18,'#d9707a',6);for(let k=0;k<4;k++)dot(140-k*12,28+k*4,3,'#ff9a9a');done()}
function dayNuoc(c1,c2,c3,o={}){bg(c1,c2,c3);lightShafts({n:7,c:o.l||'#e8fff0',a:o.a??.16,h:1000,lean:220})}
const rong=(x,y,s,c,i=0)=>{at(x,y,0,s);for(let k=0;k<4;k++){const q=duong([[k*26-40,0],[k*26-40+20*sin(T*1.2+i+k),-90],[k*26-40+34*sin(T*1.2+i+k+.7),-190],[k*26-40+46*sin(T*1.2+i+k+1.4),-280-20*k]],6);dai(q,u=>15*(1-u)+3,k%2?c:dark(c,.2))}done()};
function giapRoi(x,y,s,r,i=0){at(x,y,r,s);path('M-26-46Q-8 0-24 44L10 54Q28 0 14-56Z',i%2?'#f3e6c8':'#dccaa2');path('M-20-42Q-6-10-10 0L22 0Q24-30 14-56Z','#fffaf0');dot(2,28,5,'#a88a5a');done()}
KZ.enter({'ca-giap':{type:'wipe',dir:'up',len:.7},'hang-toi':{type:'iris',x:960,y:560,len:.7},'den-phong-trong':{type:'zoom',x:1130,y:520,len:.7},'khong-muon':{type:'flash',len:.4,c:'#0d0524'}});
KZ.film({
'ca-giap'(s){const t=s.t,A=s.on('This little fish',1.2,.35,inOut),D=s.on('In the ocean',.9,.2,inOut),b=s.hit('bony armor'),z=lerp(lerp(4.6,1.35,A),1.0,D);
  dayNuoc('#4fc0d0','#1f7fa8','#124a7a');camera(lerp(lerp(780+70*t,1010,A),lerp(1010,960,D),A),lerp(lerp(505,540,A),540,D),z);
  g.save();fade(.5);hills(900,'#1a6a94',{amp:60,seed:4});g.restore();for(let i=0;i<5;i++)rong(120+i*430,1110,1.1+.3*(i%2),i%2?'#2f8a7a':'#1f6a7a',i);path('M-300 1010Q960 950 2220 1010V1400H-300Z','#e0c890');for(let i=0;i<20;i++)oval(2200*rand(i)-100,1040+90*rand(i+5),20+16*rand(i),9,i%2?'#c9a870':'#fff0c8');
  bubbles(16,{c:'#e8ffff',a:.45});
  // cá lớn lao tới cắn, gãy răng, bỏ đi
  const xa=b<.02?lerp(2700,1505,inCubic(clamp((b+.9)/.9))):lerp(1505,2900,outCubic((b-.55)/1.4)),cn=b>0?exp(-b*6):0,rx=960-60*cn,ry=540+10*sin(t*2);
  if(D>0){const lui=b>.55;at(xa,540+24*sin(t*3),.05*sin(t*9)*(b>0&&b<.5?3:1),lui?-1:1,1);path('M640 0C700-120 760-190 830-200C800-80 800 90 830 210C760 190 700 120 640 0Z','#5b3a8a');path('M-60-40C60-260 420-280 680 0C420 280 60 260-60 70L40 20Z','#7a4fb0');path('M680 0C420 280 60 260-60 70L40 20C260 90 480 80 680 0Z','#d8c4f0');path('M300-206C340-330 440-320 520-250L470-130Z','#5b3a8a');const ha=b<0?.9:lerp(.2,.7,clamp(b*3));path(`M-60-40L130 ${10}L-60 70Q-20 16-60-40Z`,'#3a1040');for(let k=0;k<4;k++){if(b<0||k%2){poly([[-52+k*42,-34+k*10],[-34+k*42,-28+k*10],[-46+k*42,2+k*6]],'#fff');poly([[-52+k*42,66-k*12],[-34+k*42,60-k*12],[-46+k*42,32-k*6]],'#fff')}}eye(150,-90,38,{look:b>0?[-.2,.5]:[-.7,.3],lid:b>0?0:.35,lidc:'#5b3a8a',mood:1});if(b<=0)line(96,-150,196,-112,'#3a1f5a',14);done()}
  caGai(rx,ry,2.3,{giap:1,look:b>-.6&&D>0?[.8,-.1]:[.3+.3*sin(t),0],lid:b>.5?.4:.05,mood:b>-.9&&b<.1?1:0,r:.03*sin(t*2)-.08*cn});
  if(b>0){shock(1360,540,b,{r:420,c:'#fff6c8',w:34});for(let i=0;i<5;i++){const v=b;at(1370+(i-2)*60*v*2,500-260*v*(1-.4*i/5)+420*v*v,v*9+i);poly([[-12,-18],[12,-18],[0,24]],'#ffffff');done()}burst(1360,540,b,{n:14,r:360,size:15,dur:.6})}
  done();vignette(.3,'#0a2a4a')},
'ho-alaska'(s){const t=s.t,B=s.on('In nineteen ninety',.9,.15,inOut),n=s.hit('ninety six percent');
  if(B<1){bg('#8fd8f0','#d8f3e8','#fff0c8');camera(lerp(900,1010,t/4),540-1200*0,1.06+.02*t);sun(420,170,70,{halo:2});clouds(4,{y0:70,y1:200,s:.6});peaks(470,'#6a7ab0',{n:5,h:330,seed:6});peaks(480,'#4f8a7a',{n:8,h:130,snow:null,seed:3});for(let i=0;i<22;i++)tree(-60+i*96,500,.42+.12*(i%3),{kind:'pine',c:i%2?'#2f7a5a':'#3f9a6a',seed:i});
    // mặt cắt hồ, suối đổ vào bên trái
    box(-200,492,2400,900,vgrad(492,1080,'#4fb0a0','#1f6a6a','#123f4f'));box(-200,488,2400,10,'#d8fff0');for(let i=0;i<16;i++){const x=frac(rand(i)+t*.02)*2300-150;box(x,510+i*4,90+60*rand(i),4,'#ffffff55',2)}
    path('M-300 1300V620C-60 640 60 700 160 780C400 960 900 990 1300 960C1700 930 1900 860 2220 800V1300Z','#7a6a4a');path('M-300 1300V700C-60 720 60 780 160 850C400 1010 900 1040 1300 1010C1700 980 1900 930 2220 880V1300Z','#5a4a3a');for(let i=0;i<8;i++)rong(420+i*180,1010-20*(i%2),.7+.2*(i%3),i%2?'#3f9a6a':'#2f7a5a',i);
    g.save();fade(.6);for(let i=0;i<7;i++)curve(-200,520+i*16,120,530+i*18,340+40*sin(t+i),560+i*26,'#e8fff8',6);g.restore();
    for(let i=0;i<9;i++){const u=t*.17-i*.075+.12,x=lerp(-260,1700,u),y=570+230*smooth(u*1.5)+46*sin(i*2.1)+14*sin(t*2+i);caGai(x,y,.62+.1*(i%3),{giap:1,i,r:.12*cos(u*4),look:[.6,.2]})}bubbles(12,{c:'#e8fff0',a:.4});done()}
  if(B>0){g.save();g.translate(0,1080*(1-B));g.beginPath();g.rect(0,0,W,H);g.clip();
    // cái vợt nhấc 25 con lên khỏi nước, nhìn từ trên
    bg('#2f8f8a','#1f6f78','#17506a');for(let i=0;i<30;i++){const x=2000*rand(i)-40,y=1080*rand(i+4);curve(x-60,y+6*sin(t*2+i),x,y-12,x+60,y+6*sin(t*2+i),'#ffffff22',6)}camera(lerp(960,900,s.p),540,lerp(1.05,1.0,B)+.04*sin(t*.6));
    const N0=[720,540];line(1090,910,1900,1720,'#b8703a',50);line(1086,900,1890,1704,'#d9904f',18);dot(N0[0]+16,N0[1]+26,560,'#0a2a4455');dot(...N0,540,'#d8f0e0');clip(()=>g.arc(N0[0],N0[1],530,0,TAU),()=>{for(let i=-9;i<10;i++){line(N0[0]+i*60-500,N0[1]-560,N0[0]+i*60+500,N0[1]+560,'#8fc0b0',4);line(N0[0]+i*60+500,N0[1]-560,N0[0]+i*60-500,N0[1]+560,'#8fc0b0',4)}});ring(...N0,540,'#d9904f',34);ring(...N0,548,'#ffc07a',9);
    let q=0;const HG=[4,6,5,6,4];for(let r=0;r<5;r++)for(let c=0;c<HG[r];c++){const i=q++,e=outBack(clamp((s.hit('In nineteen ninety')-.2-i*.03)/.35));if(e<=0)continue;const fl=.08*sin(t*7+i*2);caGai(N0[0]+(c-(HG[r]-1)/2)*168+12*sin(i*3),N0[1]-330+r*165+26*sin(i*2.1),.37*e,{giap:i===17?.12:1,i,r:fl+.5*sin(i*1.7),look:[.3,-.4],dir:r%2?-1:1,mood:.6})}
    if(n>-.1){const k=smooth((n+.1)/.4);bigNumber(1580,430,'96%','',{p:k,size:210,c:'#fff6df'});const k2=outBack(clamp((n-.5)/.4));if(k2>0)caGai(1580,650,.95*k2,{giap:1,i:3,look:[-.3,-.6]})}done();g.restore()}
  vignette(.26,'#0a2a34')},
'coi-giap'(s){const t=s.t,a=s.hit('eleven percent'),B=s.on('Armor seems',.8,.2,inOut),k=s.hit('a lake has'),C=s.on('So the lake',.8,.25,inOut);
  if(B<1){dayNuoc('#8fdcc0','#2f8f8a','#0f4a5a',{a:.22});
    // từ đáy hồ nhìn lên: mặt trời lung linh, từng lứa bơi qua, giáp mỏng dần
    g.save();g.translate(960,120);g.scale(1,.5);glow(0,0,620,'#fff6c8',.9);for(let i=0;i<4;i++)ring(0,0,150+i*110+12*sin(t*3+i),'#ffffff44',12);g.restore();for(const x of[-30,1950])rong(x,1150,2.6,'#1f6a5a',x);for(let i=0;i<6;i++)rong(180+i*320,1180,1.2,'#0f4a4a',i);
    for(let r=0;r<4;r++)for(let i=0;i<5;i++){const gi=r*5+i,u=t*.25+r*-.27+.42,x=lerp(-600,2500,u)+i*210-r*20,y=250+r*165+60*sin(i*1.9);caGai(x,y,.82,{giap:[1,.62,.3,.12][r]*(gi%5===2&&r>1?1.6:1),i:gi,look:[.4,.3],r:-.06})}
    if(a>-.15&&B<.16){g.save();fade(1-B*6);bigNumber(1530,330,'11%','',{p:smooth((a+.15)/.4),size:220,c:'#fff6df'});g.restore()}bubbles(20,{c:'#e8fff0',a:.4})}
  if(B>0&&C<1){g.save();if(B<1){g.beginPath();g.arc(960,540,1200*B,0,TAU);g.clip()}bg('#5fc0a0','#2f8a7a','#1a5a5a');lightShafts({n:5,c:'#fff6c8',a:.14});for(let i=0;i<9;i++)rong(60+i*230,1120,1.4+.5*(i%3),i%2?'#2f7a4a':'#4fa05a',i);path('M-200 960Q960 900 2120 970V1300H-200Z','#6a5a3a');
      const z=smooth((k+.2)/.6);camera(lerp(760,1130,z),lerp(540,600,z),lerp(1.3,1.08,z));
      // giáp là gánh nặng: cá kéo lê, ấu trùng chuồn chuồn chộp gai
      const u=s.hit('Armor seems');caGai(700+16*sin(t*2),500+16*abs(sin(t*3)),1.75,{giap:1,lid:.35,mood:1,look:[.3,.3],r:.07,i:2,open:.4+.4*sin(t*5)});for(let i=0;i<4;i++){const v=frac(t*1.2+i/4);dot(920+40*v,400-90*v+i*8,10*(1-v),'#e8ffff')}
      caGai(1330+(k>.5?80*sin((k-.5)*5)*exp(-(k-.5)):0),430+10*sin(t*3),1.05,{giap:.12,i:5,look:[-.6,.8],mood:k>0?1:0});
      const gr=outBack(clamp((k+.1)/.5));at(1560,lerp(1250,860,gr),-.5,1.15);for(let i=0;i<3;i++)for(const d of[-1,1])limb(d*30+20,-40+i*50,d*150+20,-90+i*90,80,90,d,'#5a4a2a',16);path('M-46-110C-80 0-70 170-10 250C50 170 90 0 56-110Z','#8a7a3f');for(let i=0;i<5;i++)curve(-56+i*3,-10+i*46,5,12+i*46,66-i*3,-10+i*46,'#5a4a2a',7);path('M-70-100C-90-180 100-190 80-100C50-70-40-70-70-100Z','#a8944f');for(const d of[-1,1])eye(5+d*50,-140,30,{look:[-.4,-.6],lid:.3,lidc:'#5a4a2a'});const ch=k>.4?1:.25;limb(5,-110,-90*ch-10,-250*ch-60,130,140,1,'#a8944f',26);poly([[-90*ch-46,-250*ch-60],[-90*ch-60,-300*ch-90],[-90*ch-6,-262*ch-76],[-90*ch+40,-300*ch-90],[-90*ch+26,-250*ch-60]],'#d9c47a');done();done();g.restore()}
  if(C>0){const c=s.hit('took it off');g.save();fade(C);dayNuoc('#2f8f8a','#1a5f70','#0f3a4f',{a:.12});camera(960,lerp(400,560,C),lerp(1.15,1,C)+.03*s.p);for(let i=0;i<7;i++)rong(100+i*300,1000,1.2,'#1f6a5a',i);path('M-200 930Q960 880 2120 940V1300H-200Z','#b89a6a');
      for(let i=0;i<4;i++)caGai(lerp(-300,2100,frac(t*.16+i*.27)),170+80*(i%3),.7,{giap:.1,i,look:[.5,.4]});for(let i=0;i<34;i++){const f=clamp((s.hit('So the lake')+.4-rand(i)*1.4)/1.5),x=120+1700*rand(i+6),y=lerp(-160,915+60*rand(i+9),f);if(f>0)giapRoi(x+40*sin(t*2+i)*(1-f),y,.8,rand(i)*6+(1-f)*t*2,i)}
      // cua mặc thử bộ giáp
      const q=outBack(clamp((c+.7)/.5));at(960,900+(1-q)*300,.04*sin(t*3),1.5);for(const d of[-1,1]){for(let i=0;i<3;i++)limb(d*90,-40+i*14,d*(170+i*20),30-i*4,60,64,d,'#c8412a',14);limb(d*90,-60,d*150,-170+12*sin(t*5+d),70,74,-d,'#e8553c',20);at(d*150,-180+12*sin(t*5+d),d*.4);path('M-34 10C-50-50-10-70 0-34C10-70 50-50 34 10Q0 26-34 10Z','#ff6a4a');done()}path('M-120-30C-120-110 120-110 120-30C90 24-90 24-120-30Z','#e8553c');for(let i=0;i<7;i++)giapRoi(-84+i*28,-66+Math.abs(i-3)*5,.62,(i-3)*.08,i);for(const d of[-1,1]){line(d*30,-100,d*34,-136,'#c8412a',9);eye(d*34,-146,20,{look:[.5*sin(t*1.5),.2]})}mouth(0,-8,34,{smile:.9,open:.2});done();
      done();g.restore()}
  vignette(.3,'#07222e')},
'hang-toi'(s){const t=s.t,L=s.hit('It lost'),v=inOut(t/(s.at('another fish')+.2));
  if(v<1){const k=lerp(1,3.4,inCubic(v));bg('#ffd98a','#ffb27a','#7fc49a');camera(lerp(960,1100,v),lerp(540,600,v),k);sun(360,190,90,{halo:2});for(let i=0;i<4;i++)xuongRong(80+i*170,560,.6,'#5a9a5a');path('M-300 560C100 500 300 420 520 200C760-40 1500-60 1760 160C1960 330 2100 380 2300 400V1300H-300Z','#c9784a');path('M520 200C760-40 1500-60 1760 160C1700 200 1500 60 1100 80C800 90 640 180 520 200Z','#e8a06a');for(let i=0;i<10;i++)curve(560+i*110,220+30*sin(i),600+i*110,330,560+i*120,480,'#a85f3f',10);
    path('M720 860C700 560 860 360 1110 350C1370 350 1500 580 1490 860Z','#3a1a3a');path('M770 860C760 600 900 420 1110 410C1320 410 1440 610 1430 860Z','#1a0a24');path('M-300 900C300 820 700 800 1110 640C1240 800 1500 900 2300 920V1300H-300Z','#3fb0a8');path('M-300 960C300 900 760 880 1110 660C1200 840 1500 960 2300 990V1300H-300Z','#2f8f94');for(let i=0;i<6;i++)caHang(lerp(200,1110,frac(t*.3+i/6)),lerp(980,680,frac(t*.3+i/6)),.24*(1.3-frac(t*.3+i/6)),{mat:1,i});done()}
  if(v>.55){g.save();fade((v-.55)/.4);bg('#0a0618','#140a2a','#0a1a2a');
    // hang tối, Đom là cái đèn duy nhất
    const dx=lerp(500,760,smooth((t-1.2)/1.6))+14*sin(t*1.2),dy=250+16*sin(t*1.7);g.save();g.globalAlpha*=1;glow(dx,dy+90,820,'#ffcf5a',.42);g.restore();for(let i=0;i<13;i++){const h=120+240*rand(i+2),x=i*165-40;poly([[x-60,-20],[x+60,-20],[x+6,h]],mix('#1a0f30','#6a3f4a',clamp(1-abs(x-dx)/800)));poly([[x+30,1100],[x+170,1100],[x+110,1100-h*.7]],mix('#140a24','#4f3040',clamp(1-abs(x-dx)/900)))}
    water(470,vgrad(450,1080,'#1f6a78','#0a1f34'),{amp:6,line:'#ffe9a0'});g.save();fade(.3);g.translate(dx+260,470);g.scale(1,.8);g.beginPath();g.rect(-1200,0,2400,900);g.clip();glow(0,60,760,'#ffe9a0',.9);g.restore();bubbles(8,{a:.25,c:'#ffe9a0'});
    const p=outCubic((t-1.6)/1.6),q=clamp((L+.55)/.5),fx=lerp(1900,1180,p),dq=lerp(-1,1,1);const lat=cos(PI*(1-q));at(fx,740+14*sin(t*2),0,1);caHang(0,0,1.9,{dir:-1*(abs(lat)<.12?.12:1),mat:0,r:.04*sin(t*2)});done();
    if(L>-.1){const k=clamp((L+.1)/.4);g.save();fade(k*(.7+.3*sin(t*5)));ring(fx-116*1.9,740+14*sin(t*2)-16*1.9,62,'#ffe04a',8);g.restore()}
    dom(dx,dy,1.0,{look:[.8,.3],glow:1,open:L>0?.7:.1,mood:L>0?.8:0,smile:.4,rh:[110,30]});g.restore()}
  vignette(.45,'#05020f')},
'den-phong-trong'(s){const t=s.t,I=s.on('But in the dark',.9,.3,inOut),en=s.hit('fifteen percent'),off=s.hit('resting energy');
  if(I<1){bg('#0f0a24','#1a1438','#123040');glow(960,500,900,'#ffcf5a',.3);camera(lerp(960,1140,I),540,lerp(1.05,1+2.6*I,I)+.03*t);for(let i=0;i<9;i++)poly([[i*260-120,-40],[i*260+60,-40],[i*260-20,200+160*rand(i)]],'#2a1c40');
    // hai con cạnh nhau: họ hàng ngoài sông có mắt, con trong hang
    caHang(640,560+12*sin(t*2),1.75,{mat:1,i:1});caHang(1330,600+12*sin(t*2+1),1.6,{dir:-1,mat:0,i:2});at(960,250,0,outBack(clamp((s.hit('step back')+.3)/.4)));path('M70-30H-10V-74L-96 0L-10 74V30H70Z','#ff7a5a');done();done()}
  if(I>0){g.save();fade(I);const tat=off>.05?1:0,l=tat?.0:1;
    // trong lòng con mắt: một căn phòng cong trống trơn, một ngọn đèn sáng
    bg(tat?'#1a0f30':'#5b2a5a');const gan=s.on('For a tiny fish',.9,.1,inOut)*(1-smooth((off+.1)/.5));camera(lerp(960+20*sin(t*.5),1420,gan),lerp(540,560,gan),lerp(lerp(1.25,1,smooth(s.hit('But in the dark')/3)),1.75,gan));dot(960,560,900,tat?'#241440':'#c9705a');dot(960,560,820,tat?rgrad(960,560,0,820,'#3a2050','#1a0f30'):rgrad(960,430,60,860,'#ffe9a8','#ffb27a','#c9605a'));for(let i=0;i<13;i++){const a=PI*.08+i*PI*.07;curve(960+cos(a)*810,560+sin(a)*810,960+cos(a)*500,760+sin(a)*260,960+(i-6)*46,900,tat?'#4a2a5a55':'#a83f4a66',9)}
    path('M260 940Q960 820 1660 940L1820 1300H100Z',tat?'#2a1744':'#a8504f');
    // cửa tròn của con ngươi: ngoài chỉ có đêm
    dot(420,470,170,tat?'#3a2050':'#8a3a4a');dot(420,470,140,'#07040f');ring(420,470,150,tat?'#5b3a70':'#ffcf9a',14);
    // ghế trống
    at(1080,930,0,1.25);const gh=tat?'#3a2458':'#7a3a5a';box(-60,-120,120,22,gh,8);box(-60,-270,20,170,gh,8);box(-60,-270,20,20,lite(gh,.2),6);for(const d of[-54,40])box(d,-100,16,100,gh,5);box(-60,-230,112,16,gh,6);done();
    line(960,-200,960,210,'#3a1a3a',12);at(960,210,.06*sin(t*1.6));path('M-130 90L-50 0H50L130 90Z',tat?'#4a2a60':'#d9552f');oval(0,92,128,24,tat?'#2a1744':'#fff6c8');dot(0,108,40,tat?'#5b4a70':'#fffbe0');done();if(!tat){for(let i=0;i<2;i++){const a=t*(2.6+i)+i*3,mx=960+190*cos(a),my=350+70*sin(a*1.7);at(mx,my,.4*sin(a),1);for(const d of[-1,1])oval(d*17,-6,20,9+8*sin(t*40+i),'#8a3f5a',d*.4);oval(0,0,6,17,'#5b1f3f');done()}glow(960,330,760,'#fff0a0',.65);g.save();fade(.22);poly([[840,310],[1080,310],[1560,1080],[360,1080]],'#fff6c8');g.restore()}
    // công tơ điện quay
    const e=outBack(clamp((s.hit('For a tiny fish')+.4)/.5));if(e>0){at(1520,520,0,e);box(-170,-190,340,380,'#2a1a5e',34);box(-150,-170,300,340,'#e8e0f8',24);dot(0,-40,104,'#fff');const f=en>-.2?outCubic((en+.2)/.8)*.15:0;g.beginPath();g.moveTo(0,-40);g.arc(0,-40,96,-PI/2,-PI/2+TAU*f);g.closePath();fill('#ff7a3c');ring(0,-40,104,'#5b2a86',12);if(en>-.1)text(0,116,'15%',88,{c:'#d9552f',w:900});else{const a=t*9;line(0,-40,cos(a)*80,-40+sin(a)*80,'#5b2a86',10)}done()}
    // cầu dao
    const k=off>-.45?smooth((off+.45)/.4):0;if(e>0){at(1250,640,0,e*.9);box(-46,-80,92,160,'#e8e0f8',16);box(-12,-50,24,100,'#5b2a86',10);at(0,0,lerp(-.7,.7,k));box(-14,-74,28,84,'#ff5a4a',12);done();done()}
    if(off>0&&off<.25)dim(.16*(1-off/.25),'#000000');done();g.restore()}
  vignette(.35,'#0a0418')},
'khong-muon'(s){const t=s.t,h=s.at('Wind seeds')||0,B=s.on('They only decided',.8,.3,inOut),c=s.hit('came back');
  if(B<1){const pw=clamp((t+.35)/1.9);bg('#0d0524');split(4,[
     cx=>{bg('#6a5ab8','#3f4a8a','#2a2a5e');co(cx-170,1100,1.35,.42+.05*sin(t*7),{gio:1,c:'#2f8a5a'});lanTren(cx-118,760,.35,.62,{mau:1,ngon:1.7,vay:t*9});gio({n:14,a:.6,sp:1.8,len:300});mua({n:40,a:.5,ang:1})},
     cx=>{bg('#ffcf7a','#ff9a5a','#c9603f');sun(cx+40,230,90,{halo:2});hatGai(cx-10,560,1.9,.3*sin(t));for(let i=0;i<14;i++)hatNho(cx-160+330*rand(i),850+160*rand(i+3),1.6,i);se(cx+30,1040,.8,{mo:1.3,look:[-.2,-.8],i:2})},
     cx=>{bg('#8fdcc0','#2f8f8a','#0f4a5a');lightShafts({n:8,a:.2});rong(cx-120,1120,1.8,'#2f7a5a',1);rong(cx+130,1120,1.5,'#1f6a5a',3);for(let i=0;i<3;i++)caGai(cx-20+40*sin(t+i*2),300+i*230,.85,{giap:[.1,.1,1][i],i,dir:i%2?-1:1})},
     cx=>{bg('#0a0618','#140a2a','#0a1a2a');for(let i=0;i<5;i++)poly([[cx-240+i*110,-20],[cx-130+i*110,-20],[cx-190+i*110,170+130*rand(i)]],'#2a1c40');glow(cx,600,320,'#ffb8a0',.35);caHang(cx+10,600+14*sin(t*2),1.15,{dir:-1})}],{p:pw,gap:14});
    const w=s.hit('None of them');if(w>-.1&&B<.1){for(let i=0;i<4;i++){const k=outBack(clamp((w+.1-i*.12)/.35));at(240+i*480,200,.06*sin(t*4+i),k);dot(8,12,112,'#0d052455');dot(0,0,108,'#fff6df');for(const[r,c]of[[88,'#d9552f'],[62,'#fff6df'],[36,'#d9552f'],[12,'#fff6df']])dot(0,0,r,c);const e=smooth((w-.35-i*.12)/.3);if(e>0){line(-92,-92,lerp(-92,92,e),lerp(-92,92,e),'#fff6df',34);line(-92,-92,lerp(-92,92,e),lerp(-92,92,e),'#3a1766',20)}done()}}}
  if(B>0){g.save();fade(B);tiem({cua:1});camera(lerp(1060,900,s.p),540,1.08);tiem({cua:1,sang:0});
      may(640,900,1.12,{nap:.55,look:[.8,-.2],quet:c>0?frac(c*.9):-1,rung:c>0?.8:0,vui:1});gio({n:8,c:'#ffe9b8',a:.4,sp:1,dir:-1,y0:200,y1:800});
      const G=[['tl',1.8],['buom',1],['ca',1],['ca',1],['nam',1],['tl',1.7],['voi',1],['tl',1.6]];for(let i=0;i<8;i++){const u=clamp((s.hit('They only decided')+.2-i*.22)/1.7);if(u<=0||u>=1)continue;const x=lerp(1900,640,smooth(u)),y=lerp(560,390,u)-260*sin(u*PI)-20*i*(1-u);giay(x,y,lerp(.62,.3,inCubic(u)),-u*5+i,G[i][0],{ngon:G[i][1],bay:1.2,c:['#fff6df','#ffe6c0','#d8f3e8','#ffd8d0'][i%4]})}
      // mấy tờ không quay lại: nằm ngoài ngưỡng cửa
      for(let i=0;i<4;i++)giay(1840+20*(i%2),700+i*46,.34,i*1.3,'tl',{ngon:.6,c:'#c9b0a0',muc:'#8a6a98'});done();g.restore()}
  vignette(.3,'#0d0524')},
});

// ==== src/60-binh.js
// ===== CHƯƠNG 6: mười hai cái bình của Lenski =====
// bình tam giác, gốc = giữa đáy. duc = độ đục 0..1, muc = mực nước
function binh(x,y,s,o={}){const {c='#ffd98a',duc=0,muc=.62,lac=0,t=T,i=0,nut:nb=1,mat=0,so=0,look=[0,0]}=o;at(x,y,0,s);softShadow(0,4,130,18,.35);const D='M-34-300V-196L-120-26Q-128 0-96 0H96Q128 0 120-26L34-196V-300Z';path(D,'#e8fbff55');const w=lac*16*sin(t*9+i*.6),ym=lerp(-20,-250,muc);
  clip(()=>{g.moveTo(-30,-296);g.lineTo(-30,-196);g.lineTo(-114,-24);g.quadraticCurveTo(-120,-5,-94,-5);g.lineTo(94,-5);g.quadraticCurveTo(120,-5,114,-24);g.lineTo(30,-196);g.lineTo(30,-296)},()=>{path(`M-140 ${ym+w}Q-40 ${ym-w*1.4} 0 ${ym}T140 ${ym-w}V20H-140Z`,mix(c,'#fff6df',duc*.75));path(`M-140 ${ym+w+16}Q-40 ${ym-w*1.4+16} 0 ${ym+16}T140 ${ym-w+16}V${ym+34}H-140Z`,'#ffffff55');
    if(duc>0)for(let k=0;k<22;k++){const a=rand(k+i)*TAU;g.save();fade(.6*duc);dot(120*(rand(k*3)-.5)*1.6+10*sin(t+k),lerp(ym+20,-20,rand(k*7)),20+16*rand(k),k%2?'#ffffff':'#ffe9c0');g.restore()}else for(let k=0;k<7;k++)dot(150*(rand(k*3+i)-.5)+6*sin(t*2+k),lerp(ym+30,-20,rand(k*7+i)),4,'#c96a3a')});
  path('M-24-290V-190L-96-44L-70-40L-8-184V-290Z','#ffffff66');box(-42,-312,84,20,'#c9f0f4',8);if(nb)path('M-30-306Q-34-350 0-352Q34-350 30-306Z','#f3f7ff');if(mat){eyes(0,-86,13,{gap:3,look,seed:i})}done()}
// ống đông lạnh có mặt
function ongDong(x,y,s,o={}){const {c='#7ad0ff',ngu=1,i=0,t=T,bang=1,look=[0,0]}=o;at(x,y,.04*sin(t*1.2+i)*(1-ngu),s);box(-40,-170,80,170,'#e8f6ff',30);box(-32,-120,64,112,c,24);box(-46,-206,92,50,['#ff7a3c','#ffc93d','#8a5ad0','#5fbf9f'][i%4],14);box(-46,-206,92,14,'#ffffff55',8);eyes(0,-74,10,{gap:3,shut:ngu>.5?1:undefined,look,seed:i,bc:'#1b2a5a'});mouth(0,-50,16,{smile:ngu>.5?.3:.9,open:ngu>.5?0:.2});if(bang>0){g.save();fade(bang);path('M-46-156H46L38-128L28-150L16-116L4-150L-10-122L-22-150L-34-130Z','#ffffff');g.restore()}done()}
const chanh=(x,y,s,r=0)=>{at(x,y,r,s);dot(0,0,90,'#ffc91f');dot(0,0,80,'#fff6c0');for(let i=0;i<8;i++){at(0,0,i/8*TAU);path('M8 0Q30-24 66-20Q76 0 66 20Q30 24 8 0Z',i%2?'#ffe04a':'#ffd62a');done()}done()};
KZ.enter({'muoi-hai-binh':{type:'wipe',dir:'left',len:.7},'tu-dong':{type:'push',dir:'left',len:.6},'vi-chanh':{type:'iris',x:960,y:700,len:.7},'chay-lai':{type:'fade',len:.5,c:'#e8f6ff'},'chong-lop':{type:'zoom',x:1300,y:640,len:.6}});
KZ.film({
'muoi-hai-binh'(s){const t=s.t,B=s.on('In nineteen eighty',.9,.3,inOut),d=s.hit('into twelve'),c=s.hit('let them copy');
  if(B<1){// câu hỏi: tờ giấy lem có xếp thành cái gì mới không
    bg('#5b2a86','#a83f7a','#ff8a5a');glow(960,520,700,'#ffd98a',.5);camera(960,540,lerp(1.1,1,t/3));const k=smooth((t-.3)/1.5);for(let i=0;i<26;i++){const a=i/26*TAU+t*.3,x0=960+cos(a)*(700+80*sin(i*3)),y0=520+sin(a)*(380+50*sin(i*2)),lx=[-110,-90,-40,30,90,110,96,50,10,0,0,0,0][i%13],ly=[-120,-190,-240,-250,-210,-150,-80,-30,20,70,120,220,240][i%13];const jx=960+lx*1.75+10*sin(i)+(i>12?26:-14),jy=530+ly*1.5+(i>12?12:-8);at(lerp(x0,jx,k),lerp(y0,jy,k),lerp(a*2,.3*sin(i),k)+.06*sin(t*3+i),lerp(.5,.52,k));box(-90,-110,180,220,i%3?X.giay:'#ffe6c0',10);blob(20*sin(i),-10,44+20*rand(i),X.muc,{seed:i,amp:.2,sp:0});done()}done()}
  if(B>0){g.save();fade(B);bg('#ffd98a','#ffb26a','#e8705a');for(let i=0;i<9;i++)box(i*240-60,0,120,900,'#ffffff14');const zz=lerp(1.75,1,smooth((s.hit('Richard Lenski')+.2)/1.6)),sh=2.4*sin(t*9);camera(lerp(620,960,smooth((s.hit('Richard Lenski')+.2)/1.6)),lerp(660,540,smooth((s.hit('Richard Lenski')+.2)/1.6)),zz);
      box(-300,900,2600,500,'#8a3f5a');box(-300,900,2600,22,'#c9607a');
      // máy lắc
      at(960+sh*4,0);for(const x of[-820,800])box(x,560,24,260,'#2a1050');box(-820,638,1640,26,'#4a2a80',8);box(-860,800,1720,64,'#3a1766',20);box(-860,800,1720,16,'#7a5ab8',8);for(let r=0;r<2;r++)for(let i=0;i<6;i++){const n=r*6+i,e=outBack(clamp((s.hit('In nineteen eighty')-.15-n*.2)/.4));if(e<=0)continue;binh(-700+i*280+(r?0:70),r?806:640,(r?.98:.78)*e,{c:'#ffc97a',lac:1,i:n,muc:.55});}
      done();box(200,864,1520,60,'#2a1050',16);for(let i=0;i<5;i++)dot(300+i*46,894,12,['#c9ff5a','#ff7a3c','#ffc93d','#7ad0ff','#ff6f86'][i]);
      // tay cầm ống nhỏ giọt chia cùng một loại vi khuẩn
      const u=s.hit('put the same'),px=lerp(-200,1500,clamp((u+.6)/2.4)),pa=1-smooth((u-1.9)/.5);if(pa>0){at(px,300-400*(1-pa));tay(150,-170,PI*.82,1.15,{ao:'#f3fffb',da:'#e0a07a',nam:.7});box(-12,-240,24,250,'#e8fbff',10);box(-12,-100,24,110,'#ffb04a',8);path('M-12 8H12L4 60H-4Z','#e8fbff');dot(0,90+90*frac(t*3),11,'#ffb04a');done()}
      if(c>-.2)for(let i=0;i<12;i++){const r=i>5?1:0,q=(i%6),h=c+.2-i*.05;if(h>0)for(let k=0;k<2;k++){const v=frac(h*.7+k/2+i*.13);g.save();fade(sin(v*PI));at(260+q*280+(r?0:70)-0+sh*4+30*sin(k*2+i),(r?690:540)-190*v,.3*sin(k+t*3),.5);khuan(0,0,.95,{i:i+k,mat:1,vui:.8});done();g.restore()}}
      done();g.restore()}
  vignette(.24,'#5a1a3a')},
'tu-dong'(s){const t=s.t,o=s.on('Every few months',.9,.35,inOut),w=s.hit('wake up'),E=s.on('Eighty thousand',.9,.3,inOut),e=s.hit('Eighty thousand');
  if(o<1){// mỗi ngày: giọt nhỏ sang bình mới, mặt trời mọc lặn sau cửa sổ
    const day=t*.9,k=.5+.5*cos(day*TAU);bg(mix('#2a2a6a','#ffd98a',k),mix('#5b3a8a','#ffb27a',k),mix('#8a4a7a','#f07a5a',k));box(560,60,800,440,mix('#1a1a4a','#8fe0f0',k),20);clip(()=>g.roundRect(560,60,800,440,20),()=>{const a=-PI/2+day*TAU;sun(960+cos(a)*420,470+sin(a)*330,60,{halo:2});if(k<.4)stars({n:60,a:1-k*2})});box(948,60,24,440,'#7a2f4a');for(const y of[52,488])box(548,y,824,22,'#7a2f4a',8);camera(960,560,1.04+.03*t);box(-300,880,2600,500,'#7a2f4a');box(-300,880,2600,20,'#c9607a');
    const sl=floor(day),f=frac(day);for(let i=-3;i<6;i++){const x=960+(i-smooth((f-.55)/.4))*460;binh(x,886,1.25,{c:'#ffc97a',i:i+sl,muc:.55,duc:i<0?.55:i===0?.55*smooth(f*2):0,lac:.2,nut:i===0||(i===1&&f>.55)?0:1})}
    const q=clamp((f-.05)/.45),px=lerp(500,960,smooth(q));at(px,470-60*sin(q*PI),0,1);box(-14,-250,28,260,'#e8fbff',10);box(-14,-40,28,48,'#ffb04a',8);path('M-14 8H14L4 66H-4Z','#e8fbff');done();tay(px+150,300-60*sin(q*PI),PI*.86,1.2,{ao:'#f3fffb',da:'#e0a07a',nam:.7});if(q>=1&&f<.7)dot(960,540+800*(f-.5),14,'#ffb04a');
    const p1=s.hit('one percent');if(p1>-.1&&o<.16){g.save();fade(1-o*6);tag(330,330,'1%',{p:smooth((p1+.1)/.35),size:120,b:'#7a2f4a',r:-.05});g.restore()}done()}
  if(o>0&&E<1){g.save();fade(o);// từ trong tủ đông nhìn ra
    bg('#ffe0b0','#ffc090','#f09a7a');box(1180,120,300,520,'#d9806a',10);const l=lerp(0,1,smooth((s.hit('Every few months')+.2)/1.0));nguoiTuDong(1000,900,t,l);
    // khung tủ và lớp sương
    path('M-100-100H2020V1200H-100ZM260 130V930H1660V130Z','#bfe4ff');g.beginPath();g.rect(-100,-100,2120,1300);g.rect(260,130,1400,800);g.fillStyle='#a8d4f5';g.fill('evenodd');g.beginPath();g.rect(200,70,1520,920);g.rect(260,130,1400,800);g.fillStyle='#e8f6ff';g.fill('evenodd');
    camera(960,lerp(540,640,smooth((w+1.2)/1.0)),1+.35*smooth((w+1.2)/1.0));for(let r=0;r<2;r++){const y=r?1010:330;box(-100,y,2120,30,'#e8f6ff',8);box(-100,y+24,2120,14,'#7ab8e8');for(let i=0;i<11;i++){if(!r&&i>2&&i<8)continue;const wk=r&&i===5?clamp((w+.2)/.3):0;ongDong(110+i*170,y+2-60*sin(clamp((w+.15)/.5)*PI)*(r&&i===5?1:0),r?1.35:1.0,{i:i+r*3,ngu:wk>.5?0:1,bang:1-wk,look:[.6*sin(t*2),-.4]});if(!wk&&i%3===1)for(let k=0;k<2;k++){const v=frac(t*.4+k/2+i*.2);g.save();fade(sin(v*PI));text(130+i*170+40*v,y-(r?300:230)-70*v,'z',40,{c:'#3a6aa8',w:900,qa:false});g.restore()}}}done();
    for(let i=0;i<16;i++){const v=frac(t*.12+i/16);g.save();fade(.32*sin(v*PI));dot(1920*rand(i),1080-500*v,130+120*rand(i+3),'#ffffff');g.restore()}motes(40,{c:'#ffffff',r:6,dy:.05,a:.9});g.restore()}
  if(E>0){g.save();fade(E);bg('#2a1a5e','#7a3a86','#ff8a5a');sun(960,640,120,{halo:2.6});camera(960,540,1.04);
      // hàng bình kéo tới chân trời, đếm thế hệ
      for(let i=26;i>=0;i--){const d=i+1-frac(max(0,e+.5)*2.2),k=1/(d*.16+.18);if(k>3.2)continue;const x=960+(i%2?1:-1)*170*k*1.4,y=620+130*k;g.save();fade(clamp(1.4-d/22)*clamp(3.2-k));binh(x,y+40*k,.62*k,{c:mix('#ffc97a','#c95a7a',clamp(d/26)),i,muc:.55,duc:.35});g.restore()}
      const n=round(lerp(2000,80000,outCubic((e+.1)/1.5))/100)*100;if(e>.0){at(960,240,0,1);text(0,0,enNum(n),190,{c:'#fff6df',w:900});done()}done();g.restore()}
  vignette(.28,'#1a1a4a')},
'vi-chanh'(s){const t=s.t,c=s.hit('citrate'),A=s.on('With air around',.9,.3,inOut),e=s.hit('cannot eat'),G=s.on('For over thirty',.9,.3,inOut),h=s.hit('hungry');
  if(A<1){bg('#fff0a0','#ffd84a','#ffb02a');rays(960,540,{a:.2,c:'#ffffff',n:18});camera(960,540,lerp(1,1.9,inCubic(A)));const sq=clamp((c+.7)/.5);
    chanh(960+0*sin(t),500,3.0*(1+.03*sin(t*3)),t*.22);// bình nhỏ hứng giọt
    for(let i=0;i<9;i++){const a=i/9*TAU+t*.3,r=430+30*sin(t*2+i);chanh(960+cos(a)*r*1.75,540+sin(a)*r,.55+.15*(i%3),-t+i)}for(let i=0;i<8;i++){const v=frac(t*.9+i/8);dot(960+(i-3.5)*70,720+420*v*v,20*(1-.3*v),'#fff6c0')}
    const jo=s.hit('lemons sour');if(jo>-.2){const k=outBack((jo+.2)/.4);at(960,500,0,k);eyes(0,-30,52,{gap:3,shut:jo>.1?1:0,mood:1,bc:'#8a5a10'});at(0,84);path('M-60 0Q-30-34 0 0T60 0Q30 34 0 0T-60 0','#8a3a1a',14);done();done()}done()}
  if(A>0){g.save();if(A<1){g.beginPath();g.arc(960,540,1300*A,0,TAU);g.clip()}
    // dưới đáy bình, giữa biển nước chanh
    const nang=lerp(0,1,G);bg('#ffe98a','#ffcf3a','#f0962a');lightShafts({n:7,c:'#ffffff',a:.3});camera(lerp(960,960,G),lerp(560,520,G),lerp(1.25,.82,G));for(let i=0;i<16;i++){const x=2700*rand(i)-400,y=1100*rand(i+4)-160;chanh(x+30*sin(t*.6+i),y+20*sin(t+i),.45+.5*rand(i+2),t*.2+i)}bubbles(26,{c:'#ffffff',a:.6,r:18,x0:-300,w:2600});path('M-600 960Q960 900 2500 960V1600H-600Z','#d9782a');
    // bàn ăn dài, dao nĩa, đĩa toàn chanh mà không ăn được
    for(let j=0;j<(G>0?5:1);j++){const x=960+[0,-760,760,-1240,1240][j],e1=j?smooth(G*1.5-.3):1;if(e1<=0)continue;at(x,940+[0,-70,-70,30,30][j],0,[1.15,.8,.8,.95,.95][j]*e1);khuan(0,-150,2.1,{i:j,look:j?[x<960?.7:-.7,.2]:[.1,.8],vui:-.7,mood:1,c:j%2?'#ff9a6a':'#ffb34a',open:h>-.1&&!j?.4:0,shut:h>.35&&h<.5?1:undefined});box(-300,-130,600,34,'#fff6ea',14);box(-300,-104,600,40,'#ff8a5a',6);for(let k=0;k<8;k++)box(-300+k*76,-104,38,40,'#fff6ea');for(const d of[-1,1])box(d*250-14,-70,28,120,'#b8582a',8);oval(0,-138,110,18,'#e8f6ff');chanh(0,-172,.5,.2*sin(t+j));line(-170,-146,-170,-236,'#b8c4d8',9);for(let k=-1;k<2;k++)line(-170+k*13,-236,-170+k*13,-272,'#b8c4d8',6);line(170,-146,170,-268,'#b8c4d8',13);done();
      if(!j&&e>-.2&&G<.5){const k=outBack((e+.2)/.35);at(1240,520,.0,k);dot(6,10,88,'#7a3a1055');dot(0,0,84,'#d9342f');poly([[-34,-34],[34,34]],'#fff',22,false);poly([[34,-34],[-34,34]],'#fff',22,false);done()}}
    // bụng réo: sóng nhỏ
    if(h>-.3)for(let k=0;k<3;k++){const v=frac((h+.3)*1.6-k*.2);g.save();fade(1-v);for(const d of[-1,1])curve(960+d*(190+90*v),720,960+d*(230+90*v),770,960+d*(190+90*v),820,'#8a3a1a',10);g.restore()}
    done();if(G>.3){const n=round(lerp(1000,30000,outCubic((s.hit('For over thirty')-.1)/1.7))/100)*100;g.save();fade((G-.3)*3);text(960,170,enNum(n)+(n>=30000?'+':''),150,{c:'#7a3414',w:900});g.restore()}g.restore()}
  vignette(.22,'#8a3a0a')},
'hoa-duc'(s){const t=s.t,c=s.hit('turned cloudy'),J=s.on('Just one',.7,.25,inOut),F=s.on('One family',.8,.3,inOut),k=smooth((c+.2)/1.2);
  if(F<1){bg('#3a1a5e','#8a2f7a','#ff8a5a');camera(lerp(960,960,J),lerp(520,560,J),lerp(1.9,1,J)*(1+2*inCubic(F)));glow(960,520,760,'#ffe9b0',.35+.4*k);box(-300,760,2600,700,'#2a1050');box(-300,760,2600,20,'#7a4ab0');
    for(let i=0;i<11;i++){const j=i<5?i-5.2:i-3.8;if(J>0){const x=960+j*152;binh(x,770,.6,{c:'#ffc97a',i,muc:.55,mat:1,look:[j<0?.9:-.9,-.1]})}}
    binh(960,790,lerp(1.7,1.5,J),{c:'#ffc97a',i:20,muc:.6,duc:k,lac:.15+.3*bump(c,0,.2,.8,1.4)});if(c>0){ring(960,560,0,'#fff');rays(960,560,{a:.12*k,c:'#fff6c8',n:18})}done()}
  if(F>0){g.save();fade(F);bg('#fff3b0','#ffd23a','#ff9a3a');lightShafts({n:7,c:'#ffffff',a:.35});camera(960,560,lerp(1.25,1.02,F)+.02*sin(t*2));path('M-300 880Q960 820 2220 880V1400H-300Z','#e8823a');
    // tiệc chanh: cả họ ăn, có con ngậm múi, có con tung vỏ
    for(let i=0;i<8;i++){const a=t*1.6+i*1.1,x=140+i*235,y=250+110*sin(a);chanh(x,y,.42,t*3+i)}
    for(let i=0;i<11;i++){const x=70+i*180,b=abs(sin(t*6+i*1.3)),y=(i%2?900:1020)-50*b;softShadow(x,(i%2?910:1030),90,14,.25);khuan(x,y,(i%2?1.15:1.6),{i,c:['#ff9a6a','#ffb34a','#ff7a5a'][i%3],vui:1,open:.3+.6*abs(sin(t*8+i)),look:[.3*sin(t+i),-.5]});if(i%2===0)chanh(x+84,y-150,.3,.6)}
    at(960,740,0,1.0);chanh(0,-60,1.9,.1*sin(t*2));const mu=clamp(s.hit('eating')/.7+.3);for(let i=0;i<5;i++){if(mu*5>i){const a=-1.2+i*.62;dot(cos(a)*178,-60+sin(a)*178,44,'#ffcf52')}}done();
    for(let i=0;i<30;i++){const v=frac(t*.5+rand(i));at(1920*rand(i+3),-40+1160*v,t*4+i,1);box(-9,-14,18,28,['#ff5a7a','#7ad0ff','#c9ff5a','#fff'][i%4],4);done()}done();g.restore()}
  vignette(.25,'#5a1a3a')},
'chay-lai'(s){const t=s.t,W0=s.on('They woke up',.8,.35,inOut),r=s.hit('ran it all'),l=s.hit('Only the later'),P=s.on('An older mistake',.9,.3,inOut),q=s.hit('prepared the way');
  if(W0<1){// xúc xắc: chỉ hên một lần?
    bg('#8fd8f0','#c9f0ff','#ffffff');camera(960,540,lerp(1.15,1,t/2));box(-300,800,2600,600,'#7ab8e8');box(-300,800,2600,20,'#ffffff');binh(660,820,1.75,{c:'#ffc97a',duc:1,muc:.6,mat:1,look:[.9,.1]});const u=clamp((t+.25)/.9),y=690-abs(cos(u*PI*2.5))*(1-u)*420;at(1270,y,(1-u)*7,1);box(-110,-110,220,220,'#fff6df',40);path('M-70 110H70Q110 110 110 70V-70Q110-110 70-110Q92 20-70 110Z','#e8d0a0');for(const[a,b]of[[-50,-50],[50,-50],[0,0],[-50,50],[50,50]])dot(a,b,19,'#d9552f');done();softShadow(1270,812,150,20,.3);if(u>=1&&W0<.16){g.save();fade(1-W0*6);text(1270,420+10*sin(t*3),'?',210,{c:'#3a6aa8',w:900});g.restore()}done()}
  if(W0>0){g.save();fade(W0);
    // nhìn từ trên: các đường chạy thời gian; mỗi làn xuất phát từ một đời đông lạnh
    if(P<1){bg('#2a1a5e','#3a2478');const cx=lerp(700,1050,smooth((r+.2)/2.6));camera(lerp(960,cx+0,0),540,1.02+.05*P*8*P);for(let i=0;i<7;i++){const y=140+i*135,late=i>=5;box(-100,y-56,2200,112,i%2?'#4a2f8a':'#543698',0);box(-100,y-58,2200,4,'#ffffff18');const st=210+i*52;ongDong(st-60,y+52,.52,{i,ngu:r<-.4+i*.05?1:0,bang:1-clamp((r+.9-i*.05)/.4),look:[.9,0]});
        const go=clamp((r+.05)/3.6),x=lerp(st+60,1640,go);line(st+30,y,x-30,y,late?'#c9ff5a':'#ff9a7a',10);if(r>-.35+i*.05)for(let k=0;k<5;k++){const b=abs(sin(t*9+k+i));khuan(x-k*64,y+34-16*b,.5,{i:k+i,look:[.8,0],c:late&&go>.9?'#ffd42e':'#ffb34a',vui:late?.9:.2})}
        // đích: quả chanh; chỉ các làn đời muộn với tới
        const g0=l>-.1;chanh(1790,y,.5,t*.5+i);if(g0&&!late){g.save();fade(smooth((l+.1)/.4));line(1690,y-46,1690,y+46,'#ff5a4a',16);g.restore()}if(g0&&late){glow(1790,y,130,'#c9ff5a',.8*smooth((l-.2)/.4));for(let k=0;k<3;k++){const v=frac(t*1.4+k/3);dot(1790+70*cos(k*2.1),y-60*v,8*(1-v),'#fff6a0')}}}done()}
    if(P>0){g.save();g.beginPath();g.rect(0,H*(1-P),W,H);g.clip();bg('#ffd98a','#ff9a6a','#c94f6a');sun(1500,260,110,{halo:2.2});camera(960,lerp(700,540,P),1.04+.03*s.p);
      // bậc thềm: lỗi cũ là một tờ giấy lem nằm im dưới chân, nhờ nó mà với tới quả chanh
      const d=outBack(clamp((q+.9)/.5));path('M-300 900H2220V1400H-300Z','#7a2a4a');box(-300,900,2600,18,'#a83f5a');for(let i=0;i<3;i++){box(760+i*0,840-i*60,560,56,i%2?X.giay:'#ffe6c0',6);blob(840+i*120,868-i*60,18+6*i,X.muc,{seed:i,sp:0,amp:.25})}glow(1040,800,420*d,'#c9ff5a',.4*d);
      line(1290,-100,1290,330,'#3f8a3a',14);chanh(1290,400,1.15,.1*sin(t*2));khuan(330,896,2.1,{i:3,c:'#ff9a6a',look:[.7,-.7],vui:-.5,mood:1});const hop=abs(sin(t*4))*(q<0?1:0);khuan(1060,716-60*hop*0,2.3,{i:1,c:'#ffd42e',look:[.6,-.6],vui:1,open:q>0?.7:.2});if(q>-.2){const k=smooth((q+.2)/.4);curve(1190,560,1240,520,1262,lerp(560,470,k),'#ffb34a',18)}
      done();g.restore()}
    g.restore()}
  vignette(.26,'#2a1040')},
'chong-lop'(s){const t=s.t,o=s.hit('One small mistake'),n=s.hit('Then another'),z=inOut(clamp((n+.3)/2.4));
  bg(mix('#ffd98a','#5a4aa8',z*.7),mix('#ff9a7a','#c95a8a',z*.7),'#ffb27a');sun(1480,lerp(330,250,z),110,{halo:2.3});clouds(5,{y0:80,y1:300,s:.7,c:'#ffe9e0',a:.7});
  camera(lerp(960,1010,z),lerp(815,500,z),lerp(3.6,.66,pow(z,.6)));path('M-1600 950H3600V2400H-1600Z','#7a2f5a');
  // núi xếp bằng giấy: từng tờ một đáp xuống
  const hs=x=>9+26*exp(-pow((x-6)/3.6,2))+13*exp(-pow((x+3)/2.6,2))+11*exp(-pow((x-13)/2.4,2));
  for(let c=-9;c<=19;c++){const H0=floor(hs(c)),x=960+(c-0)*170-0,co0=c===0;const tl=z<=0?(c===0?1+(o>0?1:0)*clamp((o)/.01):0):0;let N;if(c===0){N=o<-.1?1:2;if(n>-.4)N=2+floor((H0-2)*clamp(z*1.25))+1}else N=floor(H0*clamp(z*1.5-abs(c)*.045));
    for(let j=0;j<N;j++){const y=946-j*26-10,last=c===0&&((j===1&&n<-.4)||(j===2&&N===3));let xx=0,yy=y,rr=.02*sin(c*3+j);if(last){const f=j===1?clamp((o+.1)/.5):clamp((n+.4)/.5);xx=lerp(700,0,outCubic(f));yy=y-0;rr+=0}at(x+5*sin(j*2+c)+xx,yy,rr);box(-88,-12,176,24,mix(['#fff6df','#ffe6c0','#e8d8ff','#ffd8c8'][(j+c+20)%4],'#8a4a9a',clamp(.24-j*.012)),4);if((j*7+c*3+90)%5===0||(!z&&j))dot(-40+20*((j+c+30)%5),0,7,X.muc);done()}
    // cư dân
    if(z>.55){const e=outBack(clamp((z-.55-.012*(c+9))/.2)),top=946-N*26;if(e>0&&N>3){if(c%6===0)tree(x,top,.62*e,{c:'#3f9a6a',seed:c+20});if(c===3)se(x,top,.75*e,{i:2,mo:1.4});if(c===9){at(x,top,0,e);lan([[60,-60],[20,-52],[-50,-36],[-120,-24],[-200,-20],[-270,10+10*sin(t*3)]],{w:34,goc:-.2,look:[.4,-.3],chan:[{u:.1,x:70,y:0,b:-1,r:0,xa:1},{u:.4,x:-80,y:0,b:-1,r:0,xa:1},{u:.43,x:-130,y:0,b:-1,r:0},{u:.13,x:30,y:0,b:-1,r:0}]});done()}if(c===-4){at(x,top,0,1.1*e);path('M-34 0C-26-40-34-70-40-90H40C34-70 26-40 34 0Z','#fff0d0');path('M-100-80C-100-160-50-190 0-190C50-190 100-160 100-80C60-62-60-62-100-80Z','#e8453c');dot(-40,-130,15,'#fff');dot(34,-146,19,'#fff');done()}}}}
  if(z<.5){const J=t<s.at('One small mistake')-.3?clamp(frac(t/1.15)*1.5):0,hop=sin(J*PI)*110,st1=smooth((o+.1)/.45),st2=smooth((n+.4)/.45),top=z>0?923-26*(2+floor((floor(hs(0))-2)*clamp(z*1.25))):923-26*st1-26*st2,xep=J>=1?.25*exp(-frac(t/1.15)*3):0;g.save();fade(1-z*2);softShadow(960,top+2,34,6,.3);khuan(960,top-hop,.52,{i:4,c:'#ff7a4a',look:[.1,o>0?.3:-.9],mood:o<0?1:0,vui:o>0?.9:-.2,open:hop>40?.7:0,chet:xep});
g.restore()}
  done();vignette(.25,'#3a1a4a')},
});
// người mở tủ đông (chỉ thấy từ trong ra): tóc bạc, kính, áo khoác trắng, không vẽ giống ai
function nguoiTuDong(x,y,t,k){at(x,lerp(y+500,y,outBack(k)),.02*sin(t*1.3),1.5);path('M-210 120C-220-90-150-190 0-196C150-190 220-90 210 120Z','#f3fffb');path('M-30-190L0-90L30-190Z','#7ab8e8');path('M60-190C150-180 220-90 210 120H120C150-20 120-130 60-190Z','#d0e6e8');box(-26,-250,52,70,'#b06f48',18);dot(0,-320,96,'#c9845a');dot(0,-436,46,'#2a1a3e');path('M-106-300C-124-450 124-450 106-300C84-392-60-400-106-300Z','#2a1a3e');for(const d of[-1,1])dot(d*96,-312,18,'#b06f48');eyes(0,-318,14,{gap:4.6,look:[.4*sin(t),.6]});for(const d of[-1,1])ring(d*33,-318,27,'#3a2a5a',6);line(-8,-318,8,-318,'#3a2a5a',6);mouth(0,-272,30,{smile:.8});limb(150,-110,210+20*sin(t*2),40,100,110,-1,'#e0f3f3',54);dot(210+20*sin(t*2),44,28,'#c9845a');done()}

// ==== src/70-mat.js
// ===== CHƯƠNG 7: con mắt lớn dần từ một đốm; kho giấy và cú lật =====
// lát cắt lớp da: k = độ cong thành chén (0 phẳng .. 1 chén sâu), kin = miệng khép lại (0..1), sang(u) = độ sáng từng tế bào u -1..1
const vong=(u,k,kin)=>{const a=PI/2+u*lerp(.001,lerp(1.25,2.62,kin),k),R=lerp(4000,360,pow(k,.35));if(k<.02)return[960+u*330,640,-PI/2];const L=330,ang=u*lerp(0,lerp(1.35,2.66,kin),k),r=L/max(.08,lerp(.0,lerp(1.35,2.66,kin),k))*lerp(1,lerp(1,1.42,kin),k);return[960+sin(ang)*r,640+r*0+(-1+cos(ang))*r*1+lerp(0,lerp(230,250,kin),k),-PI/2-ang]};
function lopDa(k,kin,sang,o={}){const {t=T}=o;const N=17,E=vong(-1,k,kin),F=vong(1,k,kin);
  // mô phía dưới, da hai bên
  g.beginPath();const nang=k*kin,mep=(e,u)=>{const x0=e<0?-300:2220,P0=[x0,640],P1=[960+e*430,650],P2=[960+e*lerp(420,330,nang),640-190*nang],P3=e<0?[E[0]-20,E[1]-10]:[F[0]+20,F[1]-10],q=1-u;return[0,1].map(i=>q*q*q*P0[i]+3*q*q*u*P1[i]+3*q*u*u*P2[i]+u*u*u*P3[i])};g.moveTo(-300,1400);for(let i=0;i<=30;i++)g.lineTo(...mep(-1,i/30));for(let i=0;i<=40;i++){const p=vong(-1+i/20,k,kin);g.lineTo(p[0]-cos(p[2])*-6,p[1])}for(let i=30;i>=0;i--)g.lineTo(...mep(1,i/30));g.lineTo(2220,1400);g.closePath();fill(vgrad(520,1080,'#ff9a8a','#e0607a','#a83a6a'));
  g.save();fade(.35);for(let i=0;i<26;i++){const x=-60+2050*rand(i),y=760+300*rand(i+5);if(hypot(x-960,y-740)<430)continue;dot(x,y,22+24*rand(i+2),i%2?'#ffb8a8':'#c94a6a')}g.restore();
  const vien=e=>{const L=[];for(let i=0;i<=60;i++)L.push(mep(e,i/60));let d=46;for(let i=1;i<=60;i++){const a=L[i-1],b=L[i];d+=hypot(b[0]-a[0],b[1]-a[1]);if(d<88)continue;d=0;at(b[0],b[1]+10,atan2(b[1]-a[1],b[0]-a[0])+(e>0?PI:0));box(-43,-26,84,44,round(b[0]/88)%2?'#ffd0b8':'#ffc0a8',18);dot(-6,-6,9,'#e88a8a');done()}};vien(-1);vien(1);
  // tế bào cảm sáng: tím, sáng lên thì vàng
  for(let i=0;i<N;i++){const u=-1+2*i/(N-1),p=vong(u,k,kin),v=clamp(sang(u));at(p[0],p[1],p[2]+PI/2);if(v>.4)glow(0,-10,70,'#fff0a0',.5*v);box(-21,-12,42,92,mix('#4a1f7a','#ffcf3a',v),16);box(-21,-12,42,24,mix('#7a3fb0','#fff3b0',v),12);dot(0,50,9,mix('#2a1048','#d9862a',v));curve(0,80,8*sin(i+t),118,0,150,'#ffe07a',5);done()}}
// ảnh con cá in ngược trên đáy mắt
function anhCa(x,y,s,a,c){g.save();fade(a);at(x,y,PI,s);path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z',c);poly([[52,0],[104,-36],[90,0],[104,36]],c);dot(-56,-8,8,'#fff6df');done();g.restore()}
function saoBien(x,y,s,r=0){at(x,y,r,s);g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,q=i%2?58:190,b=a+PI/10;i?g.quadraticCurveTo(cos(a-PI/10)*(i%2?120:70)*1.0,sin(a-PI/10)*(i%2?120:70),cos(a)*q,sin(a)*q):g.moveTo(cos(a)*q,sin(a)*q)}g.closePath();g.lineJoin='round';pen('#ff8a4a',46);fill('#ff8a4a');for(let i=0;i<5;i++){const a=i/5*TAU-PI/2;for(let j=1;j<5;j++)dot(cos(a)*j*36,sin(a)*j*36,9-j,'#ffd0a0');dot(cos(a)*192,sin(a)*192,13,'#a8253a')}done()}
function anhVu(x,y,s){at(x,y,0,s);for(let i=0;i<7;i++){const q=[[-90,40+i*8],[-160,50+i*16],[-220+10*sin(T*2+i),30+i*26]];dai(duong(q,6),u=>13*(1-u)+3,i%2?'#ffb8a0':'#f09a8a')}path('M-110 60C-150-40-60-170 60-160C190-150 220 10 140 100C70 170-60 160-110 60Z','#fff0dc');for(let i=0;i<7;i++){const a=-2.5+i*.52;path(`M${40+cos(a)*30} ${-20+sin(a)*30}L${50+cos(a)*165} ${-20+sin(a)*150}L${50+cos(a+.24)*165} ${-20+sin(a+.24)*150}Z`,'#c9603f')}ring(44,-14,46,'#d9a88a',9);path('M-116 70C-140 0-110-60-60-70C-40 0-50 70-70 110C-90 112-108 96-116 70Z','#f0a890');dot(-88,12,26,'#fff0dc');dot(-88,12,10,'#1b0b3a');done()}
function sanDep(x,y,s){at(x,y,0,s);const q=duong([[-20,-150],[0,-70],[24*sin(T*2),20],[24*sin(T*2+1),110],[30*sin(T*2+2),190]],8);dai(q,u=>64*sin(PI*clamp(.18+.8*u)),'#7a5a8a');dai(q,u=>14,'#a88ab8');path('M-92-150C-60-210 20-210 52-150C20-110-60-110-92-150Z','#7a5a8a');for(const d of[-1,1]){oval(-20+d*28,-158,15,18,'#fff');dot(-20+d*24,-154,9,'#1b0b3a')}done()}
// BẠCH TUỘC. tay8 = hàm (i) trả về điểm cuối tay
function bachTuoc(x,y,s,o={}){const {t=T,c='#e8604a',look=[.4,0],lid=.15,tay8}=o;at(x,y,0,s);for(let i=0;i<8;i++){const d=i<4?-1:1,k=i%4,e=tay8?tay8(i):[d*(150+k*95),150-10*k+30*sin(t*1.6+i)];const q=duong([[d*(18+k*18),40],[d*(70+k*46),110+14*sin(t*1.4+i)],[lerp(d*(70+k*46),e[0],.55),e[1]+46],e],8);dai(q,u=>30*(1-u*.72),k%2?dark(c,.14):c);for(let j=2;j<9;j++){const p=doan(q,j/10);dot(p[0],p[1]+10*(1-j/10),6*(1-j/14),'#ffc9b0')}}
  path('M-120 60C-150-10-190-120-120-210C-60-280 80-280 130-200C190-110 140-10 116 60C60 110-70 110-120 60Z',c);path('M40-250C120-240 190-110 116 60C90 84 50 96 14 98C90 10 110-140 40-250Z',dark(c,.15));oval(-60,-190,40,22,lite(c,.35),-.5);for(let i=0;i<7;i++)oval(-90+i*30,-120-30*sin(i*2),12,8,dark(c,.2));
  for(const d of[-1,1]){at(d*62,-10);oval(0,0,46,42,dark(c,.12));clip(()=>g.ellipse(0,0,36,32,0,0,TAU),()=>{dot(0,0,40,'#ffe9a0');const bl=blink(t,.5);oval(look[0]*11,3+look[1]*9,23,14,'#1b0b3a');dot(look[0]*11-9,-2+look[1]*9,5,'#fff');box(-50,-50,100,18+64*bl+30*lid,dark(c,.12))});done()}done()}
// dãy kệ hồ sơ theo phối cảnh, sâu hun hút. sau = trôi vào trong
function khoGiay(sau,den=.25){bg('#1a0b34','#2a1450','#140826');const vx=960,vy=430;for(let i=13;i>=0;i--){const d=i+1-frac(sau),k=1/(d*.34+.12),id=i+floor(sau),tt=clamp(1.15-d/13);if(k>5)continue;for(const e of[-1,1]){const x0=vx+e*330*k,x1=vx+e*330/((d+.82)*.34+.12),k2=1/((d+.82)*.34+.12),Y=(q,kk)=>vy+q*kk;const c=mix('#1a0b34',(id+(e>0?1:0))%2?'#6a3a8a':'#5a2f7a',tt);poly([[x0,Y(-700,k)],[x1,Y(-700,k2)],[x1,Y(260,k2)],[x0,Y(260,k)]],c);
      for(let r=0;r<8;r++){const a=-680+r*118;poly([[x0,Y(a,k)],[x1,Y(a,k2)],[x1,Y(a+12,k2)],[x0,Y(a+12,k)]],mix('#0f0624','#2a1450',tt));for(let q=0;q<4;q++){const u0=(q+.12)/4,u1=(q+.86)/4,h=50+40*rand(id*7+r*3+q+(e>0?50:0)),K=u=>1/((d+.82*u)*.34+.12),X=u=>vx+e*330*K(u);poly([[X(u0),Y(a+118-h,K(u0))],[X(u1),Y(a+118-h,K(u1))],[X(u1),Y(a+118,K(u1))],[X(u0),Y(a+118,K(u0))]],mix('#1a0b34',['#e8d8b0','#c9b8e8','#ffb27a','#b8d8a0'][(id+r+q+20)%4],tt*(.35+den)))}}}}
  path('M-400 1500L900 480H1020L2320 1500Z',vgrad(480,1080,'#2a1450','#4a2a70'));for(let i=0;i<12;i++){const d=i+1-frac(sau),k=1/(d*.34+.12);line(960-330*k,430+262*k,960+330*k,430+262*k,'#ffffff10',4*k)}}
KZ.enter({'mat-dau-tien':{type:'wipe',dir:'up',len:.7},'tim-kiet-tac':{type:'iris',x:960,y:420,len:.7}});
KZ.film({
'mat-dau-tien'(s){const t=s.t,B=s.on('Bend it into',1.1,.2,inOut),w=s.hit('where the light'),pt=clamp((s.hit('light from dark')+1.5)/2.4);
  bg('#7fe0e0','#4fb0c8','#ffb8a0');lightShafts({n:6,c:'#fffbe0',a:.22,h:900});camera(960,lerp(540,600,B),lerp(1.02,1.18,B)+.02*sin(t*.5));
  // đèn mặt trời chạy từ trái sang phải khi đã thành chén
  const A=w>-1.6?sin((w+1.6)*1.5-.9)*1.0:-.75*B,sx=960+A*720,sy=140+110*abs(A);sun(sx,sy,76,{halo:2});bubbles(14,{c:'#ffffff',a:.5});
  const px=lerp(-900,2700,pt),bong=(u)=>{const x=960+u*330;return smooth((abs(x-px)-330)/140)};
  if(B>.2){g.save();fade(.26*B);const d1=[960-A*250-90,900],d2=[960-A*250+130,900];poly([[sx-40,sy],[sx+40,sy],d2,d1],'#fff6b0');g.restore()}
  lopDa(B,0,u=>B<.05?bong(u):lerp(1,smooth((-u*sign(A)*abs(A)*1.5+.42)/.5)*(.35+.65),B));
  // con cá săn mồi lướt qua, chỉ là một mảng tối
  if(pt>0&&pt<1){at(px,330,0,3.4,2.6);path('M150 0C100-60 0-66-90-24L-150-60L-136 0L-150 60L-90 24C0 66 100 60 150 0Z','#2a1a5e');poly([[-10,-52],[-50,-96],[-60,-40]],'#2a1a5e');eye(96,-12,10,{look:[.4,.6]});done()}
  // đèn báo: chỉ sáng/tối, rồi thành mũi tên chỉ hướng
  const v=B<.05?bong(0):1;if(B<.5){g.save();fade(1-B*2);at(1560,900,0,1);dot(5,9,96,'#0d052444');dot(0,0,92,'#fff6df');dot(0,0,70,mix('#2a1450','#ffd23a',v));if(v>.5)for(let i=0;i<8;i++){const a=i/8*TAU;line(cos(a)*78,sin(a)*78,cos(a)*90,sin(a)*90,'#ff9a3a',8)}done();g.restore()}else{g.save();fade(B*2-1);at(1560,900,0,1);dot(5,9,96,'#0d052444');dot(0,0,92,'#fff6df');const a=atan2(sy-740,sx-960);arrow(-cos(a)*52,-sin(a)*52,cos(a)*62,sin(a)*62,'#d9552f',20);done();g.restore()}
  done();vignette(.2,'#5a1a3a')},
'mat-co-hinh'(s){const t=s.t,A=s.on('Make the opening',1.3,.0,inOut),im=s.on('a blurry',.8,.25),L=s.hit('Add a clear lens'),sh=smooth((s.hit('it turns sharp')+.25)/.6),C=s.hit('Animals with');
  if(C<.1){bg('#7fe0e0','#4fb0c8','#ffb8a0');lightShafts({n:6,c:'#fffbe0',a:.2,h:900});camera(lerp(960,960,A),lerp(640,560,A),lerp(1.18,1.02,A)+.02*s.p);bubbles(12,{c:'#ffffff',a:.5});
    // con cá bơi trước mắt
    const fx=960+230*sin(t*.9),fy=190;at(fx,fy,0,1.35);path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z','#ff7a3c');poly([[52,0],[104,-36],[90,0],[104,36]],'#d9552f');path('M-20-36Q0-66 34-52L20-30Z','#d9552f');eye(-52,-8,14,{look:[-.3,.4]});done();
    const op=vong(-1,1,A),oq=vong(1,1,A),oy=op[1],D=vong(0,1,A)[1],ix=960-(fx-960)*.5,iy=D-34;
    lopDa(1,A,u=>{const v=vong(u,1,A);return lerp(.45,.12+.75*exp(-pow((v[0]-ix)/90,2))*(abs(u)<.75?1:0),im)});
    if(im>0){g.save();fade(im*.35);poly([[fx-110,fy+30],[fx+110,fy+30],[ix-80,iy],[ix+80,iy]],'#fff6b0');g.restore();const bl=1-sh;for(let i=0;i<(bl>.05?9:1);i++){const a=i/9*TAU,q=46*bl;anhCa(ix+cos(a)*q,iy-34+sin(a)*q*.6,1.0+.12*bl*sin(i),im*(bl>.05?lerp(.2,1,1-bl*.92):1),'#d9552f')}}
    if(L>-.1){const k=outBack((L+.1)/.45);at(960,oy+30,0,k);path('M-120 0Q0-84 120 0Q0 84-120 0Z','#c9f6ffcc');path('M-120 0Q0-84 120 0Q0-46-120 0Z','#ffffffcc');curve(-120,0,0,-84,120,0,'#ffffff',7);curve(-120,0,0,84,120,0,'#8fd0e8',7);done();if(L>.1&&L<.8)spark(1010,oy+6,46*sin((L-.1)/.7*PI),'#ffffff',t)}
    done()}
  if(C>=.1)bg('#1a0b34');if(C>-.35){const N0=[
     cx=>{bg('#ffd98a','#f0a86a','#c9784a');for(let i=0;i<14;i++)oval(cx-240+500*rand(i),200+800*rand(i+4),40,10,'#ffffff33');saoBien(cx,560,1.05,.1*sin(t))},
     cx=>{bg('#8fdcc0','#3f9a8a','#1f5a6a');rong(cx-150,1120,1.4,'#2f7a5a',1);rong(cx+150,1120,1.2,'#2f7a5a',2);sanDep(cx+10,540,1.35)},
     cx=>{bg('#3a6ab8','#1f3f8a','#101f5a');bubbles(12,{x0:cx-240,w:480,c:'#c9e8ff'});anhVu(cx+20,540+16*sin(t*1.5),1.02)},
     cx=>{bg('#ff9ab0','#c9508a','#5b2a7a');rong(cx-170,1120,1.3,'#8a3a7a',1);bachTuoc(cx,600+10*sin(t*2),.82,{tay8:i=>{const d=i<4?-1:1,k=i%4;return[d*(60+k*52),250+40*sin(t*1.6+i)-20*k]}})}];
    split(4,N0,{p:clamp((C+.35)/1.0),gap:14});
    // khoanh đúng chỗ con mắt: đốm, chén, lỗ, thấu kính
    [[240,361,46],[694,328,60],[1130,552,44],[1629,592,56]].forEach(([x,y,r],i)=>{const k=outBack(clamp((C-.75-i*.22)/.35));if(k>0)ring(x+(i===2?0:0),y+(i>1?14*sin(t*(i===2?1.5:2)):0),r*k*(1+.06*sin(t*6+i)),'#c9ff5a',10)})}
  vignette(.22,'#3a1a4a')},
'tim-kiet-tac'(s){const t=s.t,F=s.on('You take a flashlight',.9,.3,inOut),f=s.hit('You take a flashlight');
  if(F<1){camera(960,lerp(470,540,t/3),lerp(1.0,1.12,t/4));khoGiay(t*.35,.35);for(const x of[960])for(let i=0;i<4;i++){const k=1/((i*2.4+1.2)*.34+.12);line(960,-300,960,430-330*k,'#0f0624',5*k);glow(960,430-310*k,130*k,'#ffc98a',.6);dot(960,430-318*k,16*k,'#ffe9b8')}
    // bạn đứng nhỏ xíu giữa kho
    folk(1,960,935,1.05,{look:[.2*sin(t*2),-.7],lh:[-54,-6],rh:[54,-6]});done()}
  if(F>0){g.save();fade(F);khoGiay(t*.9,.1);dim(.55,'#0a0418');
    // vệt đèn pin quét, tờ giấy trôi qua trong vệt sáng
    const bx=960+430*sin(f*1.7-.6),by=440+110*sin(f*2.3);g.save();g.beginPath();g.arc(bx,by,330,0,TAU);g.clip();khoGiay(t*.9,.65);g.restore();glow(bx,by,520,'#fff0b0',.38);ring(bx,by,330,'#fff6d033',14);for(let i=0;i<6;i++){const v=frac(t*.32+i/6),k=.3+2.2*v*v,x=960+(i%2?1:-1)*(120+90*rand(i))*k*2,y=430+(rand(i+4)-.6)*300*k;g.save();fade(clamp(v*5)*clamp((1-v)*5));giay(x,y,.36*k,.4*sin(t+i),['tl','ca','buom','nam','voi','tl'][i],{lem:1,ngon:.6+.3*i,bay:.8,c:mix('#8a6a98','#fff6df',clamp(1.3-hypot(x-bx,y-by)/420))});g.restore()}
    const hx=1330+90*sin(f*1.7-.6),hy=1000;poly([[hx-60,hy-120],[hx+20,hy-150],[bx+300,by+60],[bx-300,by+100]],'#fff6c01c');at(hx,hy,atan2(by-hy,bx-hx)*1+0,1.25);box(-40,-46,190,92,'#ff7a3c',20);path('M140-52L220-78V78L140 52Z','#d9552f');box(214,-80,22,160,'#fff6c8',8);tay(-30,10,0,1.35,{nam:.95,ao:'#ff7a3c'});done();g.restore()}
  vignette(.45,'#0a0418')},
'khong-co-to-nao'(s){const t=s.t,n0=s.hit('It is not here'),N=s.on('It was never',.6,.2,inOut),n=s.hit('never here'),D=s.on('The door never',.9,.35,inOut),one=s.hit('It asked one'),G=s.hit('Good enough');
  if(N<1){// lục từng ngăn: ngăn kéo bật ra, rỗng
    bg('#2a1450','#3a1e66','#1a0b34');camera(lerp(760,1160,smooth(t/2.6)),lerp(420,660,smooth(t/2.6)),1.22);for(let r=0;r<4;r++)for(let c=0;c<7;c++){const x=-60+c*330,y=-60+r*310,i=r*7+c,o=outBack(clamp((t+.35-((i*5)%28)*.085)/.3));box(x,y,310,290,'#4a2a78',14);box(x+12,y+12,286,266,'#1a0b34',10);if(o>0){box(x+20,y+70,270,190,'#0f0624',8);for(let j=0;j<(i%3);j++)giay(x+90+j*70,y+190,.36,.3*sin(i+j),['tl','ca','nam','buom'][(i+j)%4],{lem:1.2,ngon:.5+.4*j,bong:0})}at(x+155,y+145+72*o,0,1,1);box(-140,-120+118*o,280,240-92*o,'#8a5ab8',12);box(-140,-120+118*o,280,16,'#b08ad8',8);box(-46,-20+72*o,92,22,'#ffc93d',10);done()}
    const lx=lerp(300,1560,frac(t*.45)),ly=430+230*sin(t*1.9);g.save();dim(.35,'#0a0418');glow(lx,ly,430,'#fff0b0',.5);g.restore();done()}
  if(N>0&&D<1){g.save();fade(N);bg('#1a0b34','#2f1658','#120626');const dn=clamp(n/.5),k=n>0?1+.05*exp(-n*7):1.0;camera(960,540,lerp(1.25,1,N)*k);for(let i=0;i<9;i++)box(i*240-60,-100,6,1300,'#ffffff08');poly([[760,-80],[1160,-80],[1500,1100],[420,1100]],alpha('#fff0b0',.12));
    // khung vàng treo giữa kho, bên trong trống trơn, chỉ có bụi
    at(960,500,.012*sin(t*1.5),1);box(-400,-330,800,660,'#d9862a',22);box(-400,-330,800,26,'#ffe07a',14);box(-376,-306,752,612,'#ffc93d',16);box(-330,-260,660,520,'#a85f1f',10);box(-312,-242,624,484,'#2a1450',6);for(const[a,b]of[[-388,-318],[388,-318],[-388,318],[388,318]]){dot(a,b,44,'#ffc93d');dot(a,b,26,'#d9862a');dot(a-6,b-8,10,'#fff0b0')}clip(()=>g.rect(-312,-242,624,484),()=>{poly([[-312,242],[-60,-242],[60,-242],[-192,242]],'#ffffff10');line(-312,-242,-200,-170,'#ffffff55',3);line(-312,-170,-240,-242,'#ffffff55',3);for(let i=0;i<5;i++)curve(-312,-242+i*18,-270+i*8,-230+i*8,-312+i*18,-242,'#ffffff44',2);// con nhện nhỏ đu tơ
      const y=-120+60*sin(t*1.2);line(190,-242,190,y,'#ffffff77',3);dot(190,y+14,17,'#8a5ab8');for(const d of[-1,1])for(let i=0;i<3;i++)curve(190,y+14,190+d*30,y+i*12-10,190+d*36,y+24+i*10,'#8a5ab8',4);eyes(190,y+14,6,{gap:2.4,look:[-.5,.2]})});done();motes(50,{c:'#ffe9b8',r:5,a:.7});box(700,900,520,14,'#ffffff12',7);done();
    if(n>0&&n<.35)dim(.5*(1-n/.35),'#000000');g.restore()}
  if(D>0){g.save();fade(D);// quay lại: cửa sau, con dấu đóng lên từng tờ
    const z=smooth((one+.2)/1.0);bg('#2b1259','#4a2286','#5b2a86');camera(lerp(1180,960,z),540,lerp(1.18,1.0,z)+.03*bump(G,0,.05,.1,.4));for(let i=0;i<14;i++)box(-200+i*170,-100,4,1100,'#ffffff0c');box(-300,880,2600,500,'#2a1050');box(-300,868,2600,16,'#7a45b0');
    glow(1500,480,820,'#ffb45a',.55);box(1220,90,580,790,'#1a0a35',18);clip(()=>g.rect(1244,114,532,766),()=>{box(1244,114,532,766,vgrad(114,880,'#ffe08a','#ff9a4a','#e0503f'));sun(1510,420,80,{halo:1.8});hills(760,'#a83f4a',{amp:30,seed:5})});g.save();fade(.28);poly([[1244,880],[1776,880],[1500,1200],[300,1200]],'#ffc06a');g.restore();gio({n:12,c:'#ffe9b8',a:.5,sp:1.3,dir:-1,y0:200,y1:820,len:420});
    // băng giấy đi vào từ trái: tờ nào cũng lem, vẫn được đóng dấu
    const G0=s.at('Good enough'),buoc=.62,ph=(t-G0)/buoc,ip=max(-9,floor(ph)),fr=ph-floor(ph),go=ph<0?0:floor(ph)+smooth((fr-.45)/.5);box(-300,800,1700,30,'#7a45b0',12);for(let i=0;i<9;i++)dot(-60+i*180,842,24,'#3a1766');
    for(let i=-2;i<9;i++){const x=760-(i-go)*330;if(x<-250||x>1900)continue;const q=clamp((x-1180)/500),dd=i<go-.02||(i===floor(go)&&ph>=0&&fr>=.0&&i<=ph);giay(x,650-160*q,1.0*(1-.6*q),.05*sin(i*3)+q*1.4,['tl','ca','nam','tl','buom','voi','tl','ca','nam','tl','buom'][i+2],{lem:1.3,ngon:.5+.25*((i+4)%6),bay:q>0?1.2:.15,c:i%2?'#fff6df':'#f3e2c0'});if(dd&&ph>=0){at(x,650-160*q,.05*sin(i*3)+q*1.4-.2,1.0*(1-.6*q));fade(.92);ring(0,70,58,'#2f9a4a',10);poly([[-26,72],[-6,94],[32,48]],'#2f9a4a',13,false);done()}}
    // ngôi sao vàng trên cửa rụng xuống: cửa không hề đòi hoàn hảo
    {const pf=s.hit('for perfect'),v=max(0,pf-.25),y=min(800,120+1500*v*v),nx=v>.67?(v-.67)*260:0;if(nx<420){at(1510-nx*1.4,v>.67?800-110*abs(sin((v-.67)*6))*exp(-(v-.67)*3):y,(pf>0&&pf<.3?.25*sin(pf*30):0)-v*2.4,1.15);const S5=k=>Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,r=i%2?k*.46:k;return[cos(a)*r,sin(a)*r]});poly(S5(88),'#a85f1f');poly(S5(76),'#ffc93d');poly(S5(40),'#fff0b0');done()}}
    // con dấu khổng lồ
    const hs=G<-.02?lerp(-40,-90,clamp(-G)):0,y1=ph<0?lerp(300,250,.5+.5*sin(t*2)):fr<.12?lerp(300,560,fr/.12):lerp(560,300,smooth((fr-.18)/.4));at(760,y1-20,0,1);box(-34,-330,68,240,'#d9862a',20);dot(0,-340,70,'#ffc93d');dot(-18,-360,18,'#fff0b0');box(-150,-110,300,90,'#8a4fc0',18);box(-150,-110,300,24,'#b08ad8',12);box(-134,-20,268,26,'#2f9a4a',8);done();if(ph>=0&&fr<.4)shock(760,650,fr*buoc,{r:330,c:'#c9ff5a',w:22,dur:.35});
    if(G>-.05){const k=smooth((G+.05)/.3);tag(520,170,'GOOD ENOUGH?',{p:k,size:96,b:'#2f9a4a',r:-.03,pad:40})}
    done();g.restore()}
  vignette(.35,'#0d0524')},
});

// ==== src/75-vung.js
// ===== CHƯƠNG 8: đồ vụng mà vẫn chạy: dây thần kinh đi vòng, điểm mù =====
// HƯƠU CAO CỔ, gốc = mặt đất giữa thân, mặt hướng +x. cat = 0..1 nhìn xuyên thấy tim và mạch
const HC={vang:'#ffc85a',dom:'#c9703a',kem:'#fff0cf',sam:'#7a3a3a'};
const CO=duong([[150,-880],[230,-1080],[318,-1320],[392,-1560],[440,-1760]],10);
const DAY=duong([[452,-1836],[420,-1770],[352,-1560],[276,-1320],[196,-1080],[118,-900],[70,-812],[84,-770],[128,-776],[150,-830],[206,-960],[300,-1230],[372,-1470],[420,-1640],[446,-1706]],10);
function huouCao(x,y,s,o={}){const {t=T,cat=0,nhai=0,look=[.4,.2],lid=.25,mood=0}=o;at(x,y,0,s);
  for(const[a,b,c]of[[-150,0,1],[110,0,1],[-210,0,0],[170,0,0]]){const m=c?dark(HC.vang,.16):HC.vang;path(`M${a-34}-640L${a-20}-300L${a-24}-40H${a+24}L${a+20}-300L${a+34}-640Z`,m);dot(a,-318,27,m);box(a-28,-44,56,44,HC.sam,8);for(let i=0;i<3;i++)oval(a-4+8*(i%2),-560+i*90,18,24,alpha(HC.dom,.8))}
  curve(-290,-800,-380,-700+20*sin(t*2),-350,-560,HC.vang,16);oval(-348,-540,18,40,HC.sam,.1);
  path('M-300-760C-310-900-180-930-40-930C80-960 200-960 236-850C260-740 220-600 100-580C-40-560-280-570-300-760Z',HC.vang);path('M-270-660C-180-570 40-560 130-590C190-610 220-660 232-700C160-640-120-620-270-660Z',HC.kem);
  dai(CO,u=>lerp(98,50,pow(u,.6)),HC.vang);dai(CO,u=>lerp(16,9,u),dark(HC.vang,.14),-5);
  // bờm
  for(let i=0;i<26;i++){const p=doan(CO,i/25),n=lerp(96,50,pow(i/25,.6));at(p[0]-cos(p[2]+PI/2)*-n*-1*0+sin(p[2])*n,p[1]-cos(p[2])*n,p[2]);path('M-22 4L-8-26L18 4Z',HC.sam);done()}
  // đốm
  const D=[[-200,-800,52],[-90,-850,58],[30,-840,54],[140,-800,50],[-140,-710,48],[-10,-730,52],[110,-690,44],[-240,-720,34]];D.forEach(([a,b,r],i)=>{blob(a,b,r,HC.dom,{seed:i,sp:0,amp:.16,n:7})});for(let i=0;i<11;i++){const p=doan(CO,.06+i*.083),n=lerp(98,50,pow(.06+i*.083,.6));for(const e of[-1,1])blob(p[0]+sin(p[2])*n*.45*e,p[1]-cos(p[2])*n*.45*e,n*.3,HC.dom,{seed:i*3+e,sp:0,amp:.18,n:7})}
  // đầu
  at(452,-1806,.18+.02*sin(t*1.3));for(const d of[-1,1]){line(-20+d*18,-60,-26+d*26,-136,dark(HC.vang,.14),20);dot(-26+d*26,-142,16,HC.sam);at(-52,-44+d*6,-2.7+d*.28+.1*sin(t*2+d));path('M0-14C40-44 90-34 112-4C86 22 40 28 0 14Z',d>0?HC.vang:dark(HC.vang,.16));path('M20-6C48-24 80-18 96-4C76 10 44 14 20 6Z','#ffb8a0');done()}
    path('M-78-20C-80-86 20-96 64-62C110-40 190-16 226 14C250 40 236 74 200 80C140 90 90 74 40 66C-30 62-76 40-78-20Z',HC.vang);const q=nhai?5*sin(t*9):0;path(`M120 50C160 70 214 74 236 ${46+q}C240 ${84+q} 206 ${96+q} 170 ${92+q}C140 ${88+q} 118 72 120 50Z`,HC.kem);path('M150-26C196-10 236 14 238 42C216 62 176 58 146 40C132 18 134-10 150-26Z',HC.kem);oval(212,20,8,5,HC.sam,.6);curve(148,52+q*.4,190,68+q*.6,232,50+q*.3,HC.sam,6);
    blob(-20,20,20,HC.dom,{seed:4,sp:0,n:7,amp:.16});blob(60,22,15,HC.dom,{seed:5,sp:0,n:7,amp:.16});eye(46,-28,24,{look,lid,lidc:dark(HC.vang,.12),mood,iris:'#3a1a2a'});for(let i=0;i<3;i++)line(32+i*14,-54,26+i*16,-68,HC.sam,5);if(o.la)o.la(q);done();
  // nhìn xuyên: tim, động mạch chủ, thanh quản
  if(cat>0){g.save();fade(cat);const nh=1+.07*sin(t*7);blob(120,-790,190,alpha('#5b1f3f',.55),{seed:2,sp:.2,amp:.05});at(120,-740,.2,nh);path('M0 86C-78 24-84-44-40-58C-14-64 0-40 2-26C8-46 30-64 54-54C92-34 74 30 0 86Z','#e8304a');path('M-40-46C-62-36-58 0-40 20','#ff8a9a',9);done();path('M96-800C90-880 170-890 172-820L176-640','#ff5a6a',34);path('M96-800C90-880 170-890 172-820L176-640','#ff9aa0',9);
    at(452,-1700,.2);box(-26,-30,52,60,'#ff9ab0',16);for(let i=0;i<3;i++)line(-20,-14+i*14,20,-14+i*14,'#c9506a',5);done();g.restore()}
  done()}
// sợi dây thần kinh có mặt ở đầu mút. u = đã đi tới đâu
function soiDay(D,u,o={}){const {w=15,c='#ffe04a',t=T,mat=1,k=1}=o,n=max(2,floor(D.length*u)),q=D.slice(0,n);const e=doan(D,u);q.push([e[0],e[1]]);poly(q,'#7a4a1a',w+9,false);poly(q,c,w,false);for(let i=0;i<5;i++){const v=frac(t*.35+i/5)*u,p=doan(D,v);dot(p[0],p[1],w*.72,'#ffffff')}if(mat){at(e[0],e[1],0,k);dot(0,0,31,'#7a4a1a');dot(0,0,26,c);eyes(0,-5,9.5,{gap:2.3,look:o.look||[.5,0],mood:o.mood||0});mouth(0,11,13,{smile:o.vui??.6,open:o.open||0});done()}}
const troiChau=(y=760)=>{bg('#5fc8d0','#a8e0cf','#ffe6b0');sun(1560,240,110,{halo:1.8});hills(y-40,'#e8804a',{amp:40,seed:12});};
const keo=(x,y,s)=>{at(x,y,0,s);line(0,0,-10,-210,'#7a4a3a',20);line(-6,-130,70,-210,'#7a4a3a',12);for(const[a,b,r]of[[-90,-230,70],[-10,-262,90],[90,-236,74],[150,-216,44]])oval(a,b,r,30,'#4f9a4a');for(const[a,b,r]of[[-70,-242,50],[20,-276,56]])oval(a,b,r,16,'#7fc45a');done()};
// màn thử điểm mù: hai điểm cách nhau 1260/1920 = 65,6% bề ngang, cùng độ cao, nền phẳng tuyệt đối
const MU={x0:330,x1:1590,y:540,nen:'#ffe6b0'};
function thuMu(t){bg(MU.nen);const c='#3a1766';box(MU.x0-62,MU.y-15,124,30,c,6);box(MU.x0-15,MU.y-62,30,124,c,6);dot(MU.x1,MU.y,118,'#5b2a86');clip(()=>g.arc(MU.x1,MU.y,118,0,TAU),()=>{lanTren(MU.x1+7*sin(t*1.3),MU.y-8,.34*sin(t*1.7),.8,{mau:1,ngon:1.6,vay:t*4,di:t*5})})}
KZ.enter({'huou':{type:'wipe',dir:'right',len:.6},'tu-loai-ca':{type:'wipe',dir:'left',len:.6},'khong-ve-lai':{type:'push',dir:'up',len:.6},'diem-mu':{type:'fade',len:.5,c:'#ffe6b0'},'bach-tuoc':{type:'iris',x:960,y:540,len:.7}});
KZ.film({
'huou'(s){const t=s.t,N=s.hit('The nerve for'),V=s.hit('The voice box is'),S=s.hit('a short trip'),Z=s.on('The nerve for',.9,.25,inOut);troiChau();keo(260,900,1.5);keo(1660,860,1.1);clouds(3,{y0:90,y1:200,s:.7,c:'#ffe9d0',a:.8});path('M-200 900Q960 850 2120 900V1300H-200Z','#c9604a');
  {const v=smooth((V+.25)/.9);camera(lerp(lerp(1010,968,Z),760,v),lerp(lerp(560,600,Z),590,v),lerp(lerp(1,1.24,Z),1.95,v)+.02*sin(t*.6))}
  const la=q=>{for(let i=0;i<4;i++){at(230,48+q*.6,-.9+i*.5+.08*sin(t*9));path('M0 0C10-18 40-22 58 0C40 16 10 14 0 0Z',i%2?'#5fae4a':'#8fd05a');done()}};
  huouCao(960-1290,5010,2.55,{nhai:N<0?1:0,la:N<.2?la:null,look:N>0?[.1,.7]:[.7,.1],lid:.3,shut:0,cat:0});
  // trong đầu: dây thần kinh thò ra, ngó thanh quản ngay bên dưới
  const X=(a,b)=>[-330+a*2.55,5010+b*2.55],hq=X(470,-1660);if(N>-.2){const k=smooth((N+.2)/.5);g.save();fade(k);const b=X(414,-1842);blob(b[0],b[1],78,'#ff9ab0',{amp:.08,sp:.2});for(let i=0;i<4;i++)curve(b[0]-50+i*26,b[1]-30,b[0]-36+i*26,b[1],b[0]-52+i*28,b[1]+34,'#d9607f',7);g.restore();
    const vk=outBack((V+.3)/.45);if(vk>0){at(hq[0],hq[1],.2,vk*(1+.05*sin(t*8)));dot(0,0,104,'#7a3a3a66');box(-58,-72,116,144,'#ff9ab0',34);for(let i=0;i<4;i++)line(-44,-42+i*28,44,-42+i*28,'#c9506a',9);path('M-30-72Q0-30 30-72Z','#7a1f3a');done();for(let i=0;i<3;i++){const v=frac(t*.9+i/3);g.save();fade(1-v);ring(hq[0]+60,hq[1]-20,60+90*v,'#fff6df',8,-.7,.5);g.restore()}}
    const u=clamp((N-.2)/1.0),D=duong([[b[0]+20,b[1]+40],[b[0]+36,b[1]+130],[b[0]+30,b[1]+196]],8);if(u>0)soiDay(D,u,{w:20,k:1.7,look:V>-.2?[.7,.6]:[.4*sin(t*2),.2],vui:.9,open:S>-.3?.6:.1});
    if(S>-1.1){const p=clamp((S+1.1)/.7);const a0=[b[0]+72,b[1]+226],a1=[hq[0]-20,hq[1]-96];for(let i=0;i<5;i++){if(p*5<i)continue;const q=i/4;dot(lerp(a0[0],a1[0],q),lerp(a0[1],a1[1],q),11,'#fff6df')}}}
  done();vignette(.22,'#6a2a2a')},
'duong-vong'(s){const t=s.t,dn=s.at('it runs down'),tn=s.at('turns around'),cl=s.at('climbs all'),ed=s.at('In a tall'),R=s.on('In a tall',1.1,.1,inOut),m=s.hit('five meters');
  const u=t<tn?lerp(.02,.40,smooth((t-dn+.5)/(tn-dn+.5))):t<cl?lerp(.40,.66,smooth((t-tn)/(cl-tn))):lerp(.66,1,smooth((t-cl)/(ed-cl+.1)));
  const p=doan(DAY,u),X0=700,Y0=0;bg('#5fc8d0','#a8e0cf','#ffe6b0');
  if(R<1||1){const z=lerp(1.75,.5,R),cx=lerp(X0+p[0]+40,X0+330,R),cy=lerp(p[1]+(u<.4?90:u<.66?0:-90),-930,R);g.save();sun(1560,240,110,{halo:1.8});camera(cx,cy,z,lerp(.05*sin(t*1.6),0,R));
    hills(-60,'#e8804a',{amp:60,seed:12});for(let i=0;i<9;i++)keo(-1500+i*520,30,2.1+.5*(i%2));box(-3000,0,8000,1200,'#c9604a');for(let i=0;i<30;i++)oval(-2200+i*200,60+70*rand(i),80,10,'#ffffff1c');
    for(let i=0;i<5;i++)cloud(-600+i*620,-1500+260*(i%2)-100*i%3,1.6,'#ffe9d0');
    huouCao(X0,0,1,{cat:1,look:[.1,.8],lid:.2,mood:.5});at(X0,0);soiDay(DAY,u,{w:15,k:lerp(1,1.7,R),look:u<.4?[-.3,.9]:u<.66?[.9,.2]:[.3,-.9],mood:u<.95?1:0,vui:u>.98?.9:-.1,open:u<.95?.5:.3});done();
    if(R<.5&&u<.99&&u>.03)for(let i=0;i<9;i++){const v=u-.006*i-.012,q=doan(DAY,max(0,v));g.save();fade(.5-.05*i);const w=30+8*i;line(X0+q[0]-w,q[1]-20,X0+q[0]-w,q[1]+20,'#fff6df',5);line(X0+q[0]+w,q[1]-20,X0+q[0]+w,q[1]+20,'#fff6df',5);g.restore()}
    done();g.restore()}
  if(R>.3&&s.hit('In a tall')>.45){g.save();fade((R-.3)*2);// thước: cả đi lẫn về
    const Y=v=>540+(v+930)*.5,x=1330,k=smooth((s.hit('In a tall')-.4)/.7);line(x,Y(-1836),x,lerp(Y(-1836),Y(-770),k),'#3a1766',12);line(x+70,Y(-770),x+70,lerp(Y(-770),Y(-1700),k),'#3a1766',12);if(k>.95){arrow(x,Y(-1000),x,Y(-770),'#3a1766',12);arrow(x+70,Y(-1500),x+70,Y(-1700),'#3a1766',12);curve(x,Y(-770)+4,x+35,Y(-770)+44,x+70,Y(-770)+4,'#3a1766',12)}for(let i=0;i<9;i++){const yy=lerp(Y(-1836),Y(-770),i/8);if(yy<=lerp(Y(-1836),Y(-770),k))line(x-26,yy,x-6,yy,'#3a1766',7)}
    if(m>-.35)bigNumber(1610,470,'≈ 5 m','',{p:smooth((m+.35)/.4),size:150,c:'#3a1766'});g.restore()}
  vignette(.24,'#6a2a2a')},
'tu-loai-ca'(s){const t=s.t,A=s.on('Then necks',2.6,.1,inOut),B=s.on('Each copy',1.6,.0,inOut),n=clamp(A*.62+B*.38),c=s.hit('got caught'),q3=(a,b,d)=>n<.5?lerp(a,b,smooth(n*2)):lerp(b,d,smooth(n*2-1));
  // nước rút dần thành đồng cỏ
  bg(mix('#4fc0d0','#ffd98a',n*1.4),mix('#2f8fb0','#ffb27a',n*1.4),mix('#1a5a8a','#ff8a6a',n*1.4));if(n<.7){g.save();fade(1-n*1.5);lightShafts({n:6,a:.2});bubbles(14,{a:.5});g.restore()}const day=lerp(1010,900,n);hills(day,mix('#c9b07a','#c9604a',n),{amp:24,seed:3});if(n>.4){g.save();fade((n-.4)*2.5);keo(1700,day+10,1.4);keo(170,day+20,1.1);g.restore()}else for(const x of[120,1780])rong(x,1100,1.4*(1-n*2.4),'#2f7a6a',x);
  camera(lerp(1080,960,n*2),lerp(560,500,n),lerp(lerp(1.22,1,n*2),.93,n)+.02*s.p);
  const K=[[-470,-470,-350],[10,70,60],[-190,-190,-230],[0,-16,-90],[90,80,60],[-6,-20,-110],[230,260,190],[0,-90,-350],[360,400,330],[0,-170,-620]],kp=i=>[720+q3(...K[i*2]),q3(620,640,700)+q3(...K[i*2+1])];const pts=[0,1,2,3,4].map(kp),Q=duong(pts,10),mau=mix(n<.5?'#5fa8c0':'#8fbf6a',n<.5?'#8fbf6a':'#ffc85a',n<.5?n*2:n*2-1),toi=dark(mau,.2);
  const W0=u=>u<.25?lerp(10,q3(96,92,112),smooth(u*4)):u<.55?q3(118,104,118)*lerp(.9,1,sin((u-.25)/.3*PI)):lerp(q3(116,96,104),q3(92,58,48),smooth((u-.55)/.45));
  // chân mọc, vây rút
  const ch=smooth((n-.18)/.4);if(ch>0)for(const[j,xa]of[[-40,1],[110,1],[-90,0],[70,0]]){const b=doan(Q,.25+(j+90)/700*.7),L0=lerp(0,day+34-b[1],ch),dc=26*sin(t*5+j*.04)*(1-clamp((n-.9)*10));line(b[0]+j*.4,b[1],b[0]+j*.5+10+dc,b[1]+L0-10-10*max(0,cos(t*5+j*.04)),xa?dark(mau,.3):toi,lerp(40,44,n));}
  if(n<.5){g.save();fade(1-n*2);const e=pts[0];at(e[0]+20,e[1],.16*sin(t*7));path('M10 0C-40-20-90-110-120-96C-92-30-92 30-120 96C-90 110-40 20 10 0Z','#ff9a6a');done();path(`M${pts[1][0]} ${pts[1][1]-90}L${pts[2][0]-30} ${pts[2][1]-190}L${pts[2][0]+70} ${pts[2][1]-96}Z`,'#ff9a6a');g.restore()}
  dai(Q,W0,mau);dot(pts[0][0],pts[0][1],W0(0)*.98*smooth(n*2),mau);dai(Q.slice(6,34),u=>2+26*sin(PI*u),lite(mau,.4),1.9);if(n>.6){g.save();fade((n-.6)*2.5);for(let i=0;i<12;i++){const p=doan(Q,.24+i*.06);blob(p[0]+(i%2?26:-26),p[1]+(i%3-1)*26,24,HC.dom,{seed:i,sp:0,n:7,amp:.18})}g.restore()}
  const hd=pts[4];at(hd[0],hd[1],q3(0,-.1,.15));path(`M-90-30C-90-110 30-110 80-70C${q3(130,170,190)}-40 ${q3(150,196,220)} 20 ${q3(130,170,190)} 46C70 90-60 84-90 30Z`,mau);curve(q3(150,190,212),14,110,40,70,36,toi,8);eye(24,-34,26,{look:[.5,.2],lid:.12*n,lidc:toi});if(n>.7)for(const d of[-1,1]){line(-30+d*16,-82,-34+d*22,-82-60*(n-.7)*3.3,toi,16);dot(-34+d*22,-86-60*(n-.7)*3.3,13,HC.sam)}done();
  // cửa sổ nhìn xuyên: tim trôi xuống, mạch móc vào dây, kéo dây dài theo
  const tim=[720+q3(180,120,70),q3(620,640,700)+q3(50,24,-60)],nh=1+.08*sin(t*7),nao=[hd[0]-24,hd[1]-20],tq=[hd[0]-q3(70,54,34),hd[1]+q3(66,78,96)];dot(nao[0],nao[1],30,'#ff9ab0');box(tq[0]-20,tq[1]-22,40,44,'#ff9ab0',12);for(let i=0;i<2;i++)line(tq[0]-14,tq[1]-8+i*14,tq[0]+14,tq[1]-8+i*14,'#c9506a',5);
  const mo=[tim[0]+20,tim[1]-64];const dayN=duong(n<.02?[nao,[lerp(nao[0],mo[0],.35)-6,nao[1]+50],[mo[0]+52,mo[1]+34],[tq[0]-34,tq[1]+26],tq]:[nao,[lerp(nao[0],mo[0],.4)-20,lerp(nao[1],mo[1],.45)],[mo[0]-26,mo[1]-26],[mo[0]+4,mo[1]+34],[mo[0]+40,mo[1]-20],[lerp(tq[0],mo[0],.4)+20,lerp(tq[1],mo[1],.45)],tq],9);
  poly(dayN,'#7a4a1a',21,false);poly(dayN,'#ffe04a',12,false);for(let i=0;i<4;i++){const p=doan(dayN,frac(t*.4+i/4));dot(p[0],p[1],9,'#fff')}
  at(tim[0],tim[1],.2,.92*nh);path('M0 70C-64 20-70-36-34-48C-12-52 0-34 2-22C6-38 26-52 46-44C76-28 60 24 0 70Z','#e8304a');done();path(`M${tim[0]-16} ${tim[1]-36}C${tim[0]-20} ${tim[1]-104} ${tim[0]+54} ${tim[1]-108} ${tim[0]+50} ${tim[1]-24}`,'#ff5a6a',22);
  if(c>-.1&&c<1.0){g.save();fade(1-c);ring(mo[0]+6,mo[1]+6,60+130*outCubic(c),'#fff6df',10);g.restore()}
  done();
  // vệt sáng máy photo quét qua mỗi lần có đời mới
  const f=frac(max(0,t-s.at('Then necks'))*.75);if(A>0&&B<1){const x=lerp(-200,2120,f);glow(x,540,420,X.quet,.4);box(x-16,-20,32,1120,'#f4ffd0aa')}
  vignette(.24,'#3a1a3a')},
'khong-ve-lai'(s){const t=s.t,r=s.hit('redraw the page'),B=s.on('And by the way',.8,.3,inOut),y=s.hit('you have');
  if(B<1){// bàn vẽ: định tẩy khúc vòng, nhưng băng giấy không chịu dừng
    bg('#5b2a86','#8a3f86','#d9607a');for(let i=0;i<10;i++)box(i*220-60,0,8,700,'#ffffff0c');box(-200,740,2400,600,'#3a1766');box(-200,740,2400,22,'#8a5ab8');camera(960,540,lerp(1.12,1,s.p*2));const v=t*430,w0=620;
    for(let i=-1;i<6;i++){const k=floor(v/w0),x=2100+(i-3)*w0-(v-k*w0)+w0*.0-600+600*0;at(x,520,.02*sin(i+k),1);box(-250,-330,500,640,'#1a083355',12);box(-262,-344,500,640,X.giay,12);path('M-120 210C-150 100-60 90 0 80C30 0 50-120 70-200C90-250 170-240 190-200L150-170L116-160C110-40 100 70 90 210Z',alpha(X.muc,.16));for(const a of[-100,-50,30,70])box(a,190,22,70,alpha(X.muc,.16));poly(duong([[96,-204],[60,-90],[20,40],[24,110],[60,100],[84,-30],[112,-150]],8),'#e8304a',13,false);dot(96,-204,14,'#e8304a');done()}
    // tay cầm tẩy đuổi theo, hụt
    const ch=frac(t*.7+.2),hx=1120-260*smooth(ch*1.4)+240*smooth((ch-.72)/.28),hy=590-70*abs(sin(ch*PI*2));at(hx,hy,-.5);box(-70,-34,120,68,'#ff8fb0',14);box(-70,-34,46,68,'#7ad0ff',14);done();tay(hx+170,hy+120,PI+.62,1.5,{nam:.75,ao:'#ff7a3c',lat:-1});for(let i=0;i<3;i++){const u=frac(t*1.6+i/3);g.save();fade(1-u);curve(hx+90+60*u,hy-120+i*20,hx+130+60*u,hy-130+i*20,hx+160+60*u,hy-110+i*20,'#fff6df',7);g.restore()}done()}
  if(B>0){g.save();fade(B);// trước gương phòng tắm, ngân nga
    bg('#bfeee0','#9adfd8','#7fc9d0');for(let yy=0;yy<9;yy++)for(let x=0;x<16;x++)box(-60+x*132,yy*132-40,124,124,(x+yy)%2?'#d8f6ea':'#c9f0e4',10);const z=smooth((y+.5)/1.0);camera(lerp(960,960,z),lerp(540,560,z),lerp(1.0,1.25,z));box(470,40,980,860,'#ffb27a',60);box(500,70,920,800,'#8fd0d8',46);
    clip(()=>g.roundRect(500,70,920,800,46),()=>{box(500,70,920,800,vgrad(70,870,'#dff6f6','#a8dce0'));at(960,905,.02*sin(t*2),1);path('M-300 60C-310-170-180-270 0-276C180-270 310-170 300 60Z','#ff7a3c');box(-62,-360,124,120,'#a85f45',30);path('M-62-280Q0-220 62-280L70-262Q0-190-70-262Z','#d9552f');dot(-172,-500,34,'#b9694c');dot(172,-500,34,'#b9694c');path('M-172-520C-180-700 180-700 172-520C172-390 100-330 0-330C-100-330-172-390-172-520Z','#c9785a');path('M-182-520C-210-740 210-740 182-520C150-620 40-650-20-640C-90-640-160-600-182-520Z','#2a1746');eyes(0,-510,24,{gap:4.6,look:[0,.1],lid:0,mood:0,bc:'#2a1746'});oval(-104,-450,30,18,'#ff7a7a55');oval(104,-450,30,18,'#ff7a7a55');mouth(0,-420,56,{smile:.8,open:.25+.4*abs(sin(t*6))});
      if(y>-.35){const k=clamp((y+.35)/1.0);g.save();fade(k);dot(30,-110,26,'#e8304a');path('M-4-120C-10-172 60-176 58-116','#ff5a6a',18);g.restore();soiDay(duong([[40,-352],[30,-290],[2,-200],[0,-138],[20,-108],[40,-140],[34,-220],[12,-300]],8),k,{w:11,k:.8,vui:.9,look:[0,-.4]});at(4,-318,0,k);box(-22,-20,44,40,'#ff9ab0',12);done()}done();poly([[560,870],[760,70],[840,70],[640,870]],'#ffffff44')});
    for(let i=0;i<3;i++){const u=frac(t*.45+i/3);g.save();fade(sin(u*PI));at(1300+110*u+40*i,420-240*u,.2*sin(t*3+i),1.2);dot(0,0,17,'#5b2a86');line(15,0,15,-64,'#5b2a86',7);curve(15,-64,40,-52,40,-32,'#5b2a86',7);done();g.restore()}
    box(360,930,1200,60,'#fff6ea',20);box(420,980,1080,300,'#f3e2d0',30);at(1340,930);box(-40,-110,80,110,'#7ad0ff',14);line(-10,-100,-30,-200,'#ff7a3c',12);line(16,-100,34,-190,'#5fbf9f',12);done();done();g.restore()}
  vignette(.2,'#2a1a4a')},
'diem-mu'(s){const t=s.t,c=s.hit('Close your'),m=s.hit('and move slowly');thuMu(T);
  // chỉ dẫn bằng hình, đặt sát dấu cộng, để nửa phải khung hoàn toàn phẳng
  const k=outBack(clamp((c+.2)/.4));if(k>0){at(330+16*sin(T*1.5),250,.07*sin(T*1.5),k);dot(0,0,104,'#ffb27a');path('M-108-20C-116-130 116-130 108-20C70-72-70-72-108-20Z','#3a1766');const d=smooth((c-.1)/.3);if(d<.5)eye(-40,2,21,{shut:0});else{line(-62,4,-18,4,'#3a1766',10);for(let i=0;i<3;i++)line(-56+i*16,8,-60+i*18,20,'#3a1766',6)}eye(40,2,21,{look:[.5+.1*sin(t),.5],shut:0});mouth(0,52,34,{smile:.6});done()}
  if(m>-.2){const e=smooth((m+.2)/.5),z=.5-.5*cos(max(0,m)*1.15);g.save();fade(e);const y=850,x=110;box(x,y-78,16,156,'#3a1766',8);const h=lerp(330,560,z);dot(h,y,44,'#ffb27a');path(`M${h-6} ${y-46}C${h+66} ${y-54} ${h+66} ${y+30} ${h+20} ${y+40}C${h+30} ${y} ${h+20} ${y-20} ${h-6} ${y-46}Z`,'#3a1766');dot(h-22,y-4,6,'#3a1766');for(let i=0;i<9;i++){const q=x+46+i*24;if(q<h-62)dot(q,y,5,'#c98a4a')}arrow(h-30,y+86,h-110,y+86,'#c98a4a',9);arrow(h+30,y+86,h+110,y+86,'#c98a4a',9);g.restore()}},
'cham-bien-mat'(s){const t=s.t,h=s.hit('That is the hole'),A=smooth((h+.15)/.7),B=s.on('You have carried',.9,.25,inOut),b=s.hit('your brain never');
  if(A<1){thuMu(T);at(330+16*sin(T*1.5),250,.07*sin(T*1.5));dot(0,0,104,'#ffb27a');path('M-108-20C-116-130 116-130 108-20C70-72-70-72-108-20Z','#3a1766');line(-62,4,-18,4,'#3a1766',10);for(let i=0;i<3;i++)line(-56+i*16,8,-60+i*18,20,'#3a1766',6);eye(40,2,21,{look:[.5,.5],shut:0});mouth(0,52,34,{smile:.6});done()}
  if(A>0){g.save();g.beginPath();g.arc(MU.x1+(960-MU.x1)*A,540,max(1,1300*pow(A,1.6)),0,TAU);g.clip();
    // đáy mắt: mọi dây chạy phía trước bức hình rồi chui chung một lỗ
    const z=lerp(lerp(1.35,1,A),1,B);bg('#ff8a5a','#e8503f','#a82f4a');camera(lerp(1080,960,A),540,z+.02*sin(t));dot(960,560,900,rgrad(960,520,60,900,'#ffb27a','#f0603f','#a82f4a'));for(let r=0;r<9;r++)for(let i=0;i<18;i++){const x=-60+i*122+(r%2)*60,y=-20+r*140;if(hypot(x-1180,y-540)<230)continue;const v=.5+.5*sin(t*2+i*1.3+r*2);box(x-24,y-24,48,48,mix('#c9402f','#ffd36b',v*.7),16)}
    const L=[];for(let i=0;i<26;i++){const a=i/26*TAU+.12*sin(i*3),r=1500;L.push(duong([[1180+cos(a)*r,540+sin(a)*r*.8],[1180+cos(a+.12)*620,540+sin(a+.12)*430],[1180+cos(a+.05)*250,540+sin(a+.05)*220],[1180+cos(a)*96,540+sin(a)*92]],8))}L.forEach((q,i)=>{poly(q,'#7a3a1a88',22,false);poly(q,i%3?'#ffe04a':'#ffc93d',13,false);const p=doan(q,frac(t*.5+rand(i)));dot(p[0],p[1],11,'#fff')});
    dot(1180,540,150,'#7a1f3a');dot(1180,540,122,'#1a0818');for(let i=0;i<11;i++){const a=i/11*TAU+.3;poly(duong([[1180+cos(a)*112,540+sin(a)*110],[1180+cos(a+.5)*70,540+sin(a+.5)*66],[1180+cos(a+1.2)*26,540+sin(a+1.2)*24]],6),i%2?'#c9902a':'#a8701f',15,false)}ring(1180,540,150,'#ff9a7a',14);
    // não quét sơn lấp cái lỗ cho phẳng, vừa làm vừa huýt sáo
    if(B>0){const e=outBack(B),q=smooth((b+1.5)/2.0),rx=1180+190*sin(max(0,b+1.5)*3.4),ry=lerp(400,690,q);if(q>0){g.save();g.beginPath();g.arc(1180,540,190,0,TAU);g.clip();box(980,340,420,ry-340,MU.nen);for(let i=0;i<7;i++)box(1000+i*58,ry-10,34,24+30*rand(i),MU.nen,14);g.restore()}
      const nx=lerp(-300,520,e),ny=600+12*sin(t*3);limb(nx+150,ny+20,rx-60,ry+30,360,360,-1,'#d9607f',44);at(rx,ry);box(-120,-36,240,72,'#fff6df',30);box(-120,-36,240,22,'#ffffff',14);line(-60,30,-120,30,'#5b2a86',14);done();at(nx,ny,.04*sin(t*3));for(const[a,c,r]of[[-120,-60,100],[-30,-130,110],[90,-110,104],[150,-10,96],[90,80,96],[-40,90,110],[-140,40,96]])dot(a,c,r,'#ff9ab0');for(const d of[[-130,-90,-60,-150,0,-90],[60,-196,90,-130,150,-160],[-150,30,-90,60,-60,120],[60,60,120,20,170,40]])curve(...d,'#d9607f',14);eyes(20,-30,30,{gap:3,look:[.8,b>.2?-.6:.1],lid:.1,lidc:'#d9607f'});dot(26,58,b>-.6?16:10,'#7a1f3a');for(const d of[-1,1])limb(d*60,150,d*70,300,80,80,d,'#d9607f',34);path('M-120-190C-60-270 100-270 150-180L110-170H-90Z','#5b2a86');done();
      for(let i=0;i<2;i++){const u=frac(t*.6+i/2);g.save();fade(sin(u*PI));at(nx+120+80*u,ny-60-190*u);dot(0,0,15,'#fff6df');line(13,0,13,-52,'#fff6df',6);curve(13,-52,34,-42,34,-26,'#fff6df',6);done();g.restore()}}
    done();vignette(.3,'#4a0f2a');g.restore()}},
'bach-tuoc'(s){const t=s.t,A=s.on('Its wires run',.9,.3,inOut),P=s.on('Nobody planned',.8,.3,inOut),q=s.hit('a different page');
  if(A<1){// con mắt đầy khung
    bg('#c9503f');camera(960,540,lerp(1.18,1.0,smooth(t/2))+.3*A);blob(960,560,1100,'#e8604a',{amp:.03,sp:.2});for(let i=0;i<44;i++){const a=rand(i)*TAU,r=560+520*rand(i+3);blob(960+cos(a)*r*1.3,560+sin(a)*r*.85,26+40*rand(i+7),i%2?'#c9402f':'#ff8a6a',{seed:i,sp:.5+rand(i),amp:.12})}
      oval(960,560,660,420,'#b83a2f');oval(960,560,600,370,'#ffb27a');const bl=bump(t,1.35,1.5,1.55,1.75);clip(()=>g.ellipse(960,560,560,max(4,330*(1-bl)),0,0,TAU),()=>{dot(960,560,600,rgrad(960,560,80,580,'#fff0a0','#ffc93d','#e8803a'));for(let i=0;i<40;i++){const a=i/40*TAU;line(960+cos(a)*240,560+sin(a)*170,960+cos(a)*560,560+sin(a)*340,'#d9702a55',9)}const lx=60*sin(t*1.4);path(`M${560+lx} 500Q${760+lx} 660 ${960+lx} 560T${1360+lx} 500L${1370+lx} 610Q${1160+lx} 730 ${960+lx} 660T${560+lx} 620Z`,'#1b0b3a');oval(740+lx*.5,430,90,46,'#ffffffcc',-.4);dot(1180,690,22,'#ffffffaa')});done()}
  if(A>0){g.save();fade(A);// cắt ngang: bức hình phía trước, dây gọn phía sau, tám tay cầm
    bg('#3a2a8a','#5b3a9a','#c9508a');for(let i=0;i<6;i++)rong(100+i*350,1130,1.5+.4*(i%2),i%2?'#8a3a7a':'#6a3a9a',i);bubbles(16,{a:.4});camera(960,540,lerp(1.1,1,A));
    if(P<1){g.save();fade(1-P);const X1=690;bachTuoc(1390,560,1.35,{look:[-.7,.1],lid:0,tay8:i=>{const y=(i-3.5)*66;return[(X1+190-1390)/1.35,y/1.35-20]}});
      box(X1-360,150,300,780,'#1f1450',30);// tấm hình liền mạch, không lỗ
      box(X1-340,170,260,740,vgrad(170,910,'#7fe0e0','#2f8fb0'),20);at(X1-210,520,0,1.05);path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z','#ff7a3c');poly([[52,0],[104,-36],[90,0],[104,36]],'#d9552f');eye(-52,-8,13,{look:[-.4,.1]});done();for(let i=0;i<11;i++){const y=196+i*68;box(X1-76,y,74,52,i%2?'#ffcf3a':'#ffdf7a',14)}
      for(let i=0;i<8;i++){const y=560+(i-3.5)*66-27;poly(duong([[X1,196+i*98],[X1+70,lerp(196+i*98,y,.5)],[X1+190,y]],8),'#ffe04a',13,false);const p=frac(t*.6+i*.13);dot(lerp(X1,X1+190,p),lerp(196+i*98,y,smooth(p)),9,'#fff')}g.restore()}
    if(P>0){g.save();fade(P);const e=outBack(clamp((q+.6)/.5));bachTuoc(560,560,1.25,{look:[.5,-.1],lid:0,tay8:i=>i>3?[230+20*(i-4),-120+70*(i-4)]:[-150-60*i,190+30*sin(t*2+i)]});
        // hai tờ giấy khác nhau ngay từ đầu
        at(1010,470,-.07+.03*sin(t*2),1.45);box(-110,-150,220,300,X.giay,6);line(-88,-124,-26,-124,alpha(X.muc,.35),6);at(0,14,0,.5);path('M-120 60C-150-10-190-120-120-210C-60-280 80-280 130-200C190-110 140-10 116 60Z',X.muc);for(let i=0;i<6;i++)poly(duong([[-90+i*36,40],[-120+i*48,110],[-100+i*40+20*(i%2?1:-1),170]],6),X.muc,24,false);for(const d of[-1,1])oval(d*56,-30,26,18,X.giay);done();dot(80,-118,13,X.muc);done();
        folk(2,1640,930,1.7,{look:[-.7,.2],dir:-1,smile:.4,lh:[-40,-20],rh:[96,-96]});at(1420,600,.08+.03*sin(t*2.3),1.25*max(.01,e));box(-110,-150,220,300,X.giay,6);line(-88,-124,-26,-124,alpha(X.muc,.35),6);dot(0,-64,36,X.muc);path('M-46-20H46L40 66H24V130H-24V66H-40Z',X.muc);dot(70,-110,16,X.muc);dot(84,-86,8,X.muc);done();g.restore()}
    done();g.restore()}
  vignette(.25,'#2a0f3a')},
});

// ==== src/80-het.js
// ===== CHƯƠNG 9: máy hoàn hảo, và bình minh trên đảo =====
// thằn lằn ngồi nhìn thẳng mặt. gốc = mặt đất
function matTruoc(x,y,s,o={}){const {lid=0,look=[0,0],nga=0}=o;at(x,y,nga,s);
  const du=duong([[10,-60],[150,-40],[236,-130],[214,-270],[128,-316],[96,-250],[140,-216]],9);dai(du,u=>21*pow(1-u,.8)+4,DA.toi);dai(du,u=>10*(1-u)+1,lite(DA.than,.2),-.8);
  for(const d of[-1,1]){path(`M${d*22}-96C${d*98}-128 ${d*150}-84 ${d*128}-34L${d*96}-8L${d*78}-22C${d*100}-60 ${d*70}-70 ${d*30}-34Z`,DA.toi);banChan(d*110,-6,d>0?.35:PI-.35,1.0,{ngon:1.4})}
  path('M-46 0C-66-90-56-210 0-236C56-210 66-90 46 0Z',DA.than);path('M-26 0C-40-80-34-170 0-190C34-170 40-80 26 0Z',DA.bung);
  for(const d of[-1,1]){limb(d*40,-168,d*62,-2,92,92,d,DA.toi,22);banChan(d*62,-4,d>0?PI/2-.3:PI/2+.3,1.0,{ngon:1.4})}
  path('M-34-238C-50-170-26-126 0-112C26-126 50-170 34-238Z',DA.yem);path('M-16-230C-24-180-12-146 0-136C12-146 24-180 16-230Z',lite(DA.yem,.3));
  path('M-92-350C-86-400-46-430 0-432C46-430 86-400 92-350C84-306 48-262 28-232C14-214-14-214-28-232C-48-262-84-306-92-350Z',DA.than);path('M-58-284C-30-262 30-262 58-284C46-262 36-246 28-232C14-214-14-214-28-232C-36-246-46-262-58-284Z',DA.bung);curve(-54,-280,0,-250,54,-280,DA.dam,6);path('M-22-410C-8-420 8-420 22-410C14-350 10-320 0-306C-10-320-14-350-22-410Z',lite(DA.than,.34));
  for(const d of[-1,1]){oval(d*13,-296,4.5,3.4,DA.dam);dot(d*68,-364,40,DA.toi);dot(d*68,-364,35,lite(DA.than,.2));eye(d*68,-364,29,{look,lid,lidc:DA.toi,shut:lid>.9?1:0,iris:'#3a1550'});oval(d*36,-316,7,4,DA.toi,d*.7);oval(d*46,-300,6,3.6,DA.toi,d*.7)}done()}
const cuaLe=(x,y,r,s)=>{at(x,y,r,s);box(-20,-24,300,48,'#8fa3b8',18);box(-10,-20,280,14,'#c9d6e2',7);path('M270-62C340-86 392-60 402-26L350-14V14L402 26C392 60 340 86 270 62Z','#8fa3b8');path('M276-50C330-72 372-56 386-32L340-24Z','#c9d6e2');done()};
// lưỡi dấu "được": vòng xanh có dấu kiểm
const tich=(x,y,k,s=1)=>{if(k<=0)return;at(x,y,-.12,s*k);dot(0,0,40,'#1f7a3a');dot(0,0,34,'#3fc05a');poly([[-16,0],[-4,13],[18,-13]],'#fff6df',9,false);done()};
// ĐẢO nhìn thẳng từ trên. ngay = 1 ban ngày, 0 ban đêm. b = vị trí dải nắng để đổ bóng
function daoTren(ngay,t){const C=ngay?{b1:'#2fc4c0',b2:'#7fe8d4',cat:'#ffe0a0',cat2:'#ffcf7a',l1:'#5fc04a',l2:'#8fdc5a',l3:'#3f9a3f',cay:'#2f8a3f'}:{b1:'#142a66',b2:'#2a4a8a',cat:'#4a4a86',cat2:'#3d3f7a',l1:'#25506a',l2:'#2f6478',l3:'#1d3f5c',cay:'#17344f'};
  bg(C.b1);for(let i=0;i<46;i++){const x=frac(rand(i)+t*.006*(1+rand(i+4)))*2100-90,y=1080*rand(i+50);curve(x-46,y,x,y-14,x+46,y,alpha(C.b2,.55),6)}
  const P=(k,sd)=>{const o=[];for(let i=0;i<40;i++){const a=i/40*TAU,c=cos(a),s=sin(a),q=pow(pow(abs(c)/(610+k),4)+pow(abs(s)/(400+k),4),-.25);const w=1+.025*sin(a*5+sd)+.018*sin(a*9+sd*2);o.push([960+c*q*w,540+s*q*w])}return o};
  const S=(k,c,sd=1)=>{smoothPts(P(k,sd));fill(c)};S(96+8*sin(t*1.2),alpha(C.b2,.4),2);S(56+7*sin(t*1.2+1),alpha(C.b2,.8),1.5);S(20,C.cat2);S(4,C.cat);
  // rừng quanh mép, bãi trống giữa trông như một tờ giấy
  for(let i=0;i<64;i++){const a=i/64*TAU+.05*rand(i),c=cos(a),s=sin(a),q=pow(pow(abs(c)/500,4)+pow(abs(s)/318,4),-.25)*(1-.02*rand(i+9)),x=960+c*q,y=540+s*q,r=54+34*rand(i+3);if(ngay)dot(x+22,y+8,r,'#2a5a3a44');blob(x,y,r,i%3?C.l1:C.l3,{seed:i,sp:.25,amp:.1,n:8});blob(x-r*.2,y-r*.22,r*.56,C.l2,{seed:i+4,sp:.25,amp:.12,n:7})}
  for(let i=0;i<9;i++){const a=i/9*TAU+.4,q=pow(pow(abs(cos(a))/520,4)+pow(abs(sin(a))/330,4),-.25),x=960+cos(a)*q,y=540+sin(a)*q;for(let j=0;j<8;j++){const b=j/8*TAU+i+.06*sin(t*1.5+i+j),l=86;if(ngay)curve(x+26,y+10,x+26+cos(b)*l*.6,y+10+sin(b)*l*.6-6,x+26+cos(b)*l,y+10+sin(b)*l,'#2a5a3a33',20);dai(duong([[x,y],[x+cos(b)*l*.5,y+sin(b)*l*.5-8],[x+cos(b)*l,y+sin(b)*l]],5),u=>2+13*sin(PI*pow(u,.7)),j%2?C.cay:C.l1)}dot(x,y,11,C.cat2)}}
KZ.enter({'may-hoan-hao':{type:'wipe',dir:'up',len:.6},'cung-sai':{type:'push',dir:'left',len:.6},'ly-do-con-mo':{type:'wipe',dir:'right',len:.6},'hang-dai':{type:'zoom',x:960,y:560,len:.7},'len-que':{type:'fade',len:.8,c:'#142a66'},'anh-sang':{type:'zoom',x:960,y:480,len:.8}});
KZ.film({
'may-hoan-hao'(s){const t=s.t,A=s.on('Say it never',.6,.3,inOut),B=s.on('Every sheet is',.7,.25,inOut),r=s.hit('repair the machine');
  if(A<1){// cờ lê trong tay bạn, cái máy nhìn lo lắng
    camera(lerp(960,1010,s.p*3),lerp(560,520,s.p*3),lerp(1.12,1.3,s.p*3));tiem({cua:0,den:1});const xoay=r>0?sin(t*13)*.22:0;may(960,1010,1.55,{look:[.8,-.2+.2*sin(t*2)],nap:.1+.04*sin(t*9),rung:r>0?.8:0,vui:r>0?-.5:.1,lem:0});
    const e=outBack(clamp(t/.5+.2));at(lerp(2100,1500,e),lerp(300,420,e));cuaLe(-30,0,PI+.5+xoay,1.0);tay(120,70,PI+.42+xoay*.5,1.35,{nam:.95,ao:'#ff7a3c',lat:-1});done();if(r>0)for(let i=0;i<6;i++){const u=frac(t*2.2+i/6);g.save();fade(1-u);spark(1180+cos(i*1.9)*140*u,560+sin(i*1.9)*110*u,20*(1-u*.4),'#ffe04a',i);g.restore()}done()}
  if(A>0&&B<1){g.save();fade(A);// nhìn từ trên: băng giấy tăm tắp, dấu X trên vết lem
    bg('#5b2a86','#7a45b0','#5b2a86');camera(960,540,lerp(1.2,1,A));const sp=t*640;for(let h=-1;h<4;h++){const y=-20+h*380,d=h%2?1:-1;box(-200,y-10,2400,350,h%2?'#3a1766':'#45207a');for(let i=0;i<22;i++)box(-200+((i*120+sp*d)%2640+2640)%2640,y-10,8,350,'#ffffff10')}
    for(let h=-1;h<4;h++){const y=154+h*380,d=h%2?1:-1;for(let i=0;i<9;i++){const x=((i*300+sp*d+h*150)%2700+2700)%2700-390;giay(x,y,.98,0,'tl',{bong:1})}}
    for(let i=0;i<9;i++){const u=frac(t*1.1+rand(i));g.save();fade(sin(u*PI));spark(1920*rand(i*3),1080*rand(i*5+1),34*sin(u*PI),'#ffffff',t);g.restore()}done();g.restore()}
  if(B>0){g.save();fade(B);// góc thấp: đội quân y hệt, chớp mắt cùng một nhịp
    bg('#6a35a0','#b0508f','#ff9a6a');rays(960,860,30,1500,'#ffffff',.08,t*.05);box(-200,900,2400,400,'#3a1766');camera(lerp(900,1010,s.p),lerp(600,520,B),1.05+.05*s.p);
    const l=max(bump(t,s.at('exactly the same')-.1,s.at('exactly the same')+.02,s.at('exactly the same')+.1,s.at('exactly the same')+.24),bump(t,s.at('exactly the same')+.75,s.at('exactly the same')+.85,s.at('exactly the same')+.93,s.at('exactly the same')+1.05)),lk=[.7*sin(t*2.2),-.1];
    for(let r=5;r>=0;r--){const k=[1.95,1.25,.84,.58,.4,.28][r],y=[1130,955,905,885,874,866][r],w=330*k;for(let i=-9;i<10;i++){const x=960+i*w+(r%2?w/2:0);if(x<-300||x>2220)continue;matTruoc(x,y,k,{lid:l,look:lk})}if(r>0)box(-200,300,2400,800,vgrad(300,900,'#8a3a8a00','#8a3a8a3a'))}done();g.restore()}
  vignette(.28,'#1a0a35')},
'cung-sai'(s){const t=s.t,w=s.hit('the wind changes'),W0=smooth((w+.2)/.9),f=s.hit('in exactly the same')+.15;bg(mix('#ffd98a','#4a3a86',W0),mix('#ffb27a','#7a4a9a',W0),mix('#ff8a6a','#c9608a',W0));sun(1560,220,90,{halo:2});if(W0>0){g.save();fade(W0*.92);bg('#3a2f7a','#6a4a9a','#b0608f');g.restore()}
  camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(t/3)));
  if(W0>0)for(let i=0;i<9;i++)cloud(lerp(2600,0,W0)+i*300-300+t*40,70+50*(i%3),1.7,i%2?'#2a2460':'#3a2f7a');
  hills(520,mix('#e8804a','#4a3a7a',W0),{amp:26,seed:4});box(-200,540,2400,800,mix('#d9704a','#3f2f6a',W0));
  const bay=(f>0?f:0),G=smooth((w-.1)/.7);
  for(let r=0;r<4;r++){const k=[.42,.62,.92,1.36][r],y=[610,720,880,1130][r],n=[13,9,7,5][r],dx=1920/(n-.5);oval(960,y,1300,3,'#00000000');for(let i=-1;i<n+1;i++){const x=i*dx+(r%2?dx*.5:0)+20;const h=330*k;softShadow(x+10,y,60*k,10*k,.35);line(x,y,x,y-h,'#ffd9a0',15*k);line(x-3*k,y,x-3*k,y-h,'#c98a4a',4*k);
      const rung=.09*sin(t*16)*G,rot=-PI/2*G*.94+rung,px=x+6*k,py=y-h*.72;if(bay<=0){at(px,py,rot,k*.95);lanTren(0,72,0,1,{mau:1,ngon:1.4,vay:t*(G>.4?16:2)});done()}else{const xx=px+1900*bay*bay+260*bay,yy=py-150*sin(min(1,bay)*2)*k;if(xx<2300){at(xx,yy,-1.5+bay*7,k*.95);lanTren(0,20,0,1,{mau:1,ngon:1.4,vay:t*16});done()}}}}
  if(G>0)gio({n:26,c:'#e9dcff',a:.55*G,sp:2,len:680,w:8});if(G>0)for(let i=0;i<16;i++){const u=frac(rand(i)+t*(.7+.5*rand(i+2)));at(2200*u-100,1000*rand(i+8)+40*sin(t*4+i),t*7+i,.8);path('M-26 0Q0-22 26 0Q0 22-26 0',i%2?'#8fbf4a':'#d9a04a');done()}done();vignette(.3+.12*W0,'#1a0f3a')},
'ly-do-con-mo'(s){const t=s.t,B=s.on('They are the reason',.7,.2,inOut),o=s.hit('still open'),n=s.hit('never the problem');
  if(B<1){// mặt máy: tờ giấy lem, cờ lê được đặt xuống
    bg('#a7cf9a','#8fc48f','#5f9a83');camera(960,540,1.04+.05*s.p*2,-.05);box(170,90,1240,900,'#e9f3d0',50);box(220,140,1140,800,vgrad(140,940,'#bff2e2','#7fd8cc'),30);poly([[330,140],[620,140],[300,940],[220,940],[220,420]],'#ffffff44');giay(780,560,2.0,-.06,'tl',{la:0});const b=1+.09*sin(t*7);at(950,330,0,b);blob(0,0,54,X.muc,{seed:3,sp:.4,amp:.1});dot(56,46,16,X.muc);dot(-58,40,11,X.muc);eyes(0,-6,15,{gap:2.3,look:[.8,.5+.2*sin(t*3)],mood:n>.2?0:1});mouth(0,24,20,{smile:n>.2?.8:-.3});done();
    const d=smooth((n+.3)/.7);cuaLe(lerp(1500,1530,d),lerp(300,820,d),lerp(2.2,2.75,d),1.0);tay(lerp(1500,1740,smooth((n-.4)/.6)),lerp(260,760,d)+260*smooth((n-.4)/.6),PI+lerp(-.35,.25,d),1.4,{nam:n>.4?.1:.95,ao:'#ff7a3c',lat:-1});if(n>.32&&n<.7)burst(1500,860,12,190,(n-.32)/.38,'#fff6df');done()}
  if(B>0){g.save();fade(B);// ngoài phố: biển sáng, giấy bay ra khỏi cửa
    bg('#1a0b3d','#35186e','#5b2a86');stars({n:90,a:.8});camera(lerp(1000,960,B),lerp(620,540,B),lerp(1.25,1.02,B));const L=o>-.25?(o<.15?(sin(o*70)>0?1:.35):1):.12;
    at(960,1080);box(-900,-1000,1800,1000,'#4a2286',20);for(let r=0;r<10;r++)for(let i=0;i<12;i++)box(-890+i*152+(r%2)*70,-990+r*100,144,92,(i+r)%3?'#51278f':'#5a2f98',6);box(-900,-1000,1800,70,'#6a35a0');for(let i=0;i<13;i++){const x=-845+i*130;path(`M${x} -640h130v80q-65 66-130 0Z`,i%2?X.giay:'#ff7a3c')}box(-860,-660,1720,28,'#2a1048');
    box(-780,-470,820,400,'#1a0a35',16);box(-756,-446,772,352,vgrad(-446,-94,'#d8f27a','#7fc040'),8);for(let i=0;i<4;i++)box(-756+i*200,-446,10,352,'#1a0a35');box(200,-500,420,500,'#1a0a35',12);box(224,-476,372,476,vgrad(-476,0,'#fff0a0','#ffb45a'),6);glow(410,-240,520,'#ffd36b',.5);
    // biển
    glow(-370,-810,460,'#ff7a5a',.6*L);box(-640,-920,540,210,'#1a0a35',40);g.save();fade(.25+.75*L);g.beginPath();g.roundRect(-622,-902,504,174,30);pen('#ff9a6a',12);if(o>-.3)text(-370,-812,'OPEN',120,{c:'#fff0c0',w:900});g.restore();done();
    may(560,1010,.42,{look:[-.3,.1],vui:.9,quet:frac(t*.9),bong:0});
    for(let i=0;i<9;i++){const u=frac(t*.42+i/9),e=u*u;giay(lerp(1370,1080+900*rand(i*3+2),e),lerp(840,-200+900*rand(i*7),pow(u,1.2))+120*e*0,lerp(.12,1.55,e),lerp(0,3*(rand(i)-.5),u),['tl','buom','nam','ca','voi'][i%5],{bay:1.2,lem:1})}done();g.restore()}
  vignette(.28,'#1a0a35')},
'hang-dai'(s){const t=s.t,A=s.on('more than',2.2,.2,inOut),B=s.on('Every single one',.8,.3,inOut),C=s.on('Not one was',.8,.25,inOut);
  if(B<1){// sau gáy bạn, rồi lùi mãi
    const z=lerp(1.45,1,A);bg('#2a1466','#8a3f96','#ff9a7a');stars({n:70,a:.6});sun(960,300,70,{halo:3});camera(960,lerp(700,540,A),z);
    peaks(400,'#5b2a72',{amp:120,seed:4,n:14});box(-300,392,2600,120,vgrad(392,512,'#7a3a52','#a8524f'));for(const x of[330,620,1290,1560]){poly([[x-90,410],[x-24,300],[x+24,300],[x+90,410]],'#4a1f3f');poly([[x-24,300],[x+24,300],[x+12,322],[x-10,318]],'#ff7a3c');for(let i=0;i<4;i++){const u=frac(t*.2+i/4+x);g.save();fade(.5*(1-u));dot(x+30*u,300-110*u,14+36*u,'#6a3a5a');g.restore()}}for(let i=0;i<14;i++)oval(90+i*140,486+12*(i%3),36,16,'#5b2a4a');
    box(-300,506,2600,190,vgrad(506,696,'#1f7fae','#1a5a9a'));for(let i=0;i<24;i++){const x=frac(rand(i)+t*.01)*2100-90,y=520+160*rand(i+40);line(x,y,x+50+40*(y-520)/160,y,'#7fd8f066',4)}path('M-300 690Q400 660 960 690T2300 680V1400H-300Z','#1f6a4a');for(let i=0;i<26;i++){const x=-80+i*84,k=.55+.35*rand(i);if(abs(x-960)<170)continue;tree(x,742+20*(i%3),k,{c:i%2?'#2f9a5a':'#1f7a4a',tr:'#3a1f4a',seed:i})}path('M-300 780Q500 750 960 790T2300 770V1400H-300Z','#4a2f86');
    // hàng giấy uốn lượn
    const D=u=>{const y=1010-(1010-398)*(1-pow(1-u,2.4)),k=pow(1-u,2.4)*.98+.022;return[960+430*sin(u*9.5)*k*1.25,y,k]};const q=[];for(let i=0;i<=70;i++)q.push(D(i/70));const L=[],R=[];q.forEach(([x,y,k])=>{L.push([x-150*k,y+16*k]);R.unshift([x+150*k,y+16*k])});poly([...L,...R],'#ffe9a055');const N=44,mv=frac(t*.7);for(let i=N;i>=0;i--){const u=(i-mv+1)/(N+2);if(u<0)continue;const uu=pow(u,.8),[x,y,k]=D(uu);if(k>.9)continue;glow(x,y-90*k,220*k,'#fff0a0',.35);const h=['tl','ca','buom','nam','voi','ca'][i%6];if(k>.09)giay(x,y-100*k,k*.8,.05*sin(i*2+t),h,{lem:1,bong:0});else box(x-70*k,y-190*k,140*k,190*k,X.giay,2)}
    // gáy bạn: tạp dề tiệm
    g.save();at(960,1150,.015*sin(t*1.4),lerp(1.5,1.05,A));path('M-240 260C-250 20-170-90 0-94C170-90 250 20 240 260Z','#ff7a3c');path('M-120-70L-40 260H40L120-70L84-84L0 180L-84-84Z','#d9552f');box(-46,-170,92,110,'#b9694c',24);dot(-122,-262,28,'#b9694c');dot(122,-262,28,'#b9694c');path('M-122-250C-134-420 134-420 122-250C118-170 60-140 0-140C-60-140-118-170-122-250Z','#2a1746');path('M-84-330C-40-380 50-380 84-330C40-350-40-350-84-330Z','#4a2f76');done();g.restore();done()}
  if(B>0){g.save();fade(B);// đi dọc hàng giấy: tờ nào cũng được đóng dấu, tờ nào cũng có vết lem
    const y0=560;bg('#2a1466','#5b2f96','#d9608a');stars({n:60,a:.5});const v=t*520,wd=560;camera(960,lerp(540,470,C),lerp(1,1.5,C));for(let i=0;i<8;i++)glow(i*280,y0+320,260,'#ffb27a',.22);box(-300,y0+330,2600,600,'#3a1766');box(-300,y0+330,2600,14,'#ffd98a');const i0=floor(v/wd);for(let j=-1;j<6;j++){const i=i0+j,x=i*wd-v+240,h=['tl','nam','ca','buom','voi'][((i%5)+5)%5],rr=.05*sin(i*2.3);at(x,y0,rr);giay(0,0,1.95,0,h,{lem:.9,bong:1});const kk=outBack(clamp((1500-x)/150));tich(-120,196,kk,1.5);if(C>0){const p=1+.12*sin(t*8+i);ring(126,-172,62*p*C,'#ff5a3c',11)}done()}done();g.restore()}
  vignette(.26,'#1a0a35')},
'len-que'(s){const t=s.t,c=s.hit('A lizard climbs'),B=s.on('One of its toes',1.0,.45,inOut),k=s.hit('a tiny bit'),nen=()=>{bg('#12225c','#2a4a8f','#6a7fc0','#e8a08f');stars({n:90,a:.75*(1-.4*s.p)});moon(330,210,58,{});g.save();fade(.6);clouds(4,{y0:300,y1:430,s:.8,c:'#4a5fa8'});g.restore();box(-300,640,2600,200,vgrad(640,840,'#4a6ab0','#1f3a7a'));for(let i=0;i<22;i++){const x=frac(rand(i)+t*.008)*2100-90;line(x,655+150*rand(i+7),x+80,655+150*rand(i+7),'#a8c0f055',4)}path('M-300 800Q500 730 1000 780T2300 770V1500H-300Z','#3a4486');path('M-300 860Q600 800 1100 840T2300 850V1500H-300Z','#2f3770')};
  g.save();const z=lerp(lerp(1,1.12,smooth(t/3)),3.6,B),y=lerp(1010,430,smooth((c+.3)/3.0))+(-10*abs(sin(max(0,min(3,c+.3))*7))),X0=1120;const fx=X0+2,fy=y+58;camera(lerp(960,fx-30,B),lerp(540,fy+6,B),z);nen();co(260,880,1.5,.15,{c:'#24507a',th:'#3a2f5c'});co(1760,860,1.2,-.2,{c:'#24507a',th:'#3a2f5c',seed:3});
    for(let i=0;i<16;i++){const x=120*i+40,h=70+50*rand(i);dai(duong([[x,930],[x+10*sin(t+i),930-h*.6],[x+26*sin(t+i),930-h]],4),u=>12*(1-u)+1,'#1f5a6a')}
    line(X0,1100,X0,170,'#c9a27a',34);line(X0-9,1100,X0-9,170,'#e8c89a',8);for(let i=0;i<6;i++)curve(X0-14,260+i*130,X0,268+i*130,X0+16,262+i*130,'#a8805a',5);
    const di=c>-.3&&c<2.7?t*11:0,m=a=>16*sin(di+a);const vm={than:mix('#9ddc2e','#5fae8a',.35),toi:'#4a9a5a',dam:'#26644f',bung:'#d8e6a8',yem:X.cam,ngon:'#c4e88a'};
    lan([[X0-58,y],[X0-62,y+66],[X0-66,y+140],[X0-58,y+215],[X0-70+14*sin(t*2),y+300],[X0-110+30*sin(t*2+1),y+390],[X0-90+44*sin(t*2+2),y+470]],{w:40,da:vm,lung:-1,look:[.6,-.1],lid:.14,vui:.6,ngon:1.35,chan:[{u:.07,x:X0+10,y:y+14+m(0),b:-1,r:-.15,xa:1},{u:.36,x:X0+8,y:y+190+m(2),b:1,r:.15,xa:1},{u:.4,x:X0-2,y:y+232+m(4),b:1,r:.2},{u:.1,x:X0-14,y:y+60+m(3)*(1-B),b:-1,r:.02,la:2,ngon:1.35,xoe:1.15}]});
    if(k>-.2){const e=k+.2;g.save();fade(clamp(e*4)*(1-clamp((e-1.2)/.6)));ring(X0+22,fy-9,16+5*sin(t*7),'#ffe04a',2.6);g.restore()}
    // đom đóm đậu gần, soi cho thấy ngón khác lạ
    const D=smooth((B-.15)/.85);dom(lerp(1700,X0+150,D),lerp(520,fy-52,D),lerp(.75,.42,D),{dir:-1,look:[.7,.3],smile:.7,glow:.8});
  done();g.restore();vignette(.3,'#0d1440')},
'anh-sang'(s){const t=s.t,A=s.on('The sun comes up',1.0,.35,inOut),l=s.at('the light moves'),e=s.d-1.4,u=clamp((t-l+.3)/(e-l+.3)),x=lerp(-160,2080,u*u*(3-2*u)*.35+u*.65);
  if(A<1){// mặt con thằn lằn, vẫn chưa để ý gì
    bg('#1f3478','#5a6ab8','#f0a08a');stars({n:50,a:.5*(1-s.p*3)});glow(1700,820,700,'#ffb45a',.4+.5*smooth(t/2.5));camera(960,540,1.02+.05*smooth(t/3));hills(860,'#2f3f80',{amp:30,seed:7});box(1240,-100,120,1400,'#e8c89a');box(1240,-100,34,1400,'#c9a27a');for(let i=0;i<5;i++)curve(1240,120+i*220,1300,136+i*220,1360,124+i*220,'#b08a62',10);
    const vm={than:'#8fd046',toi:'#5fae4a',dam:'#2f7450',bung:'#eef0a8',yem:X.cam,ngon:'#d8f27a'};lan([[800,470],[640,600],[430,780],[160,980],[-200,1200]],{w:150,da:vm,goc:-.14+.03*sin(t*1.6),look:[.3+.6*sin(t*1.1),.1],lid:.1,shut:bump(t,1.5,1.58,1.64,1.74),vui:.7,lung:1,chan:[{u:.12,x:1256,y:760,b:1,r:-.05,la:2,ngon:1.4,l:78,xoe:1.1}]});done()}
  if(A>0){g.save();fade(A);camera(960,540,lerp(1.5,1,A)*lerp(1.0,1.03,s.p));
    daoTren(0,t);g.save();g.beginPath();g.rect(-200,-200,x+200,1500);g.clip();daoTren(1,t);g.restore();
    // cái que giữa bãi trống, con thằn lằn tí hon; nắng tới thì bóng nó in xuống cát như một bản sao
    const cx=900,cy=540,b=clamp((x-cx)/260);if(b>0){g.save();g.beginPath();g.rect(-200,-200,x+200,1500);g.clip();fade(.62*smooth(b*1.5));const d=lerp(330,150,smooth((x-cx)/1100));line(cx,cy,cx+d,cy+10,'#7a4a6a',11);lanTren(cx+d,cy+12,.25,.95,{c:'#6a3a66',vay:t*1.5});g.restore()}
    dot(cx,cy,19,'#8a5a3a');dot(cx-3,cy-3,14,'#e8c89a');lanTren(cx-2,cy-4,.25,.62,{mau:1,ngon:1.35,vay:t*1.5});
    // dải nắng
    if(u<1||x<2080){g.save();g.globalCompositeOperation='lighter';glow(x,540,560,'#ffd070',.45);box(x-190,-200,320,1500,(()=>{const q=g.createLinearGradient(x-190,0,x+130,0);q.addColorStop(0,'#ffe08000');q.addColorStop(.42,'#ffe08066');q.addColorStop(.59,'#fff6d0ff');q.addColorStop(.66,'#ffe9a0aa');q.addColorStop(1,'#ffb05000');return q})());g.restore()}
    done();g.restore()}
  vignette(.2,'#142a66')},
});

})();
