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
// VẬT CHỦ ĐẠO của "What If the Moon Came Back to Earth?"
// Quy ước: Mặt Trăng TƯỞNG TƯỢNG có mặt và khăn hồng. Mặt Trăng THẬT không mặt, không khăn. Bong bóng tin nhắn luôn viền ĐỨT NÉT (bản nháp), gài cho cú lật.
// ==================== 1. NỀN ====================
const BANG={hong:['#140a3a','#34156b','#8a2a8c','#ff7aa8'],lua:['#25061c','#6a1030','#c9382f','#ffa24a'],lam:['#081338','#123072','#2a6cc0','#7fe0f2'],bac:['#12143a','#2a2f6b','#5b66ad','#c6cdf5'],ngoc:['#052a3a','#0b5560','#16908a','#8af0cf'],man:['#1c0b33','#4a1553','#a02c68','#ff9c86']};
// vũ trụ phẳng: các vầng tròn đồng tâm quanh tiêu điểm (fx,fy), dải lụa, sao, vài chòm sao nối nét
function khong(p=BANG.hong,o={}){const {fx=1400,fy=300,seed=1,dx=0,dy=0,n=150,chom=1,lua=1}=o;bg(p[0],p[0],mix(p[0],p[1],.7));
  for(let i=5;i>0;i--){g.save();fade(.10+.035*(5-i));dot(fx,fy,i*285+14*sin(T*.5+i),i>3?p[1]:i>1?mix(p[1],p[2],.55):p[2]);g.restore()}
  if(lua)for(let k=0;k<3;k++){const y0=[760,880,1000][k]-dy*.04*k;g.beginPath();g.moveTo(-300,1500);g.lineTo(-300,y0+60);g.bezierCurveTo(300-dx*.1,y0-230+20*sin(T*.3+k),820-dx*.1,y0+230,1350,y0-20+k*20);g.bezierCurveTo(1650,y0-170,1950,y0-130+16*sin(T*.4+k*2),2300,y0-60);g.lineTo(2300,1500);g.closePath();g.save();fade([.30,.34,.4][k]);fill([mix(p[1],p[2],.5),p[1],mix(p[0],p[1],.6)][k]);g.restore()}
  stars({n,seed,dx,dy,c:['#ffffff',lite(p[3],.5),'#cfe4ff']});
  if(chom)for(let c=0;c<3;c++){const X=rand(seed+c*7)*1700+80-dx*.2,Y=rand(seed+c*11+3)*420+60;let a=[X,Y];g.save();fade(.35);for(let i=1;i<5;i++){const b=[X+i*70+40*rand(c+i*3),Y+(rand(seed+c*5+i)-.5)*150];line(a[0],a[1],b[0],b[1],lite(p[3],.3),2);dot(b[0],b[1],4.5,'#ffffff');a=b}g.restore()}}
// dải mây bông: hàng khối tròn, mép trên sáng
function mayBong(y,c,o={}){const {seed=1,r=130,n=17,sp=6,hi=lite(c,.28),x0=-260,x1=2180,t=T}=o,st=(x1-x0)/n,of=((t*sp)%st+st)%st,A=[];for(let i=-1;i<=n;i++){const q=i-floor(t*sp/st);A.push([x0+i*st+of,y+r*.4*(rand(seed+q*1.7)-.5),r*(.72+.6*rand(seed+q*3.1))])}
  for(const[x,yy,k]of A)dot(x,yy,k,hi);for(const[x,yy,k]of A)dot(x+k*.07,yy+k*.13,k*.97,c);box(x0-200,y+r*.3,x1-x0+400,1400,c)}
const cham4=(x,y,r,c='#ffffff')=>{spark(x,y,r*(.75+.25*sin(T*3+x)),c,T*.2)};
// ==================== 2. KHUÔN MẶT ====================
// vẽ quanh gốc (0,0), đơn vị: bán kính thân = 100
function khuonMat(o={}){const {look=[0,0],lid=0,duoi=0,shut=blink(T,o.seed||.3),brow=0,browy=0,smile=.6,open=0,blush=.7,iris='#2a1a5e',bc='#2a1a5e',da='#2f93ea',gap=35,r=18,ngu=0,may=0,mx=0,mw=30,lash=0,mc='#4a1038'}=o;
  for(const d of[-1,1]){if(blush){g.save();fade(blush*.75);oval(d*(gap+21),24,14,8.5,'#ff6f9f');g.restore()}
    const x=d*gap;if(ngu>=1||shut>.86){curve(x-r*.95,2,x,r*.85,x+r*.95,2,iris,5);if(lash)for(const k of[-.5,0,.5])line(x+k*r*1.3,r*.42,x+k*r*1.9,r*.42+7,iris,3.4);continue}
    const S=max(shut,ngu);clip(()=>g.ellipse(x,0,r,r*1.18*(1-S*.9),0,0,TAU),()=>{dot(x,0,r*1.3,'#ffffff');const px=x+look[0]*r*.42,py=look[1]*r*.46;dot(px,py,r*.72,iris);dot(px,py,r*.4,dark(iris,.6));dot(px-r*.24,py-r*.3,r*.25,'#ffffff');dot(px+r*.24,py+r*.26,r*.12,'#ffffffcc');if(lid>0){box(x-r*1.4,-r*1.5,r*2.8,r*1.3*2*lid+r*.25,da);line(x-r*1.3,-r*1.25+r*2.6*lid,x+r*1.3,-r*1.25+r*2.6*lid,iris,4.5)}if(duoi>0)oval(x,r*1.9-r*1.0*duoi,r*1.5,r*.9,da)});
    if(lash)for(const k of[.35,.8])line(x+d*r*(.55+k*.45),-r*(1.02-k*.55),x+d*r*(.8+k*.75),-r*(1.3-k*.6),iris,3.6)}
  for(const d of[-1,1]){const x=d*gap,y=-r*1.75-browy*9,i=brow*7;if(may){at(x,y,-d*brow*.32);for(const[u,v,q]of[[-13,1,7],[-3,-3,9.5],[9,0,7.5]])dot(u,v,q,'#ffffff');done()}else curve(x-d*r*.85,y-i+3,x+d*r*.1,y-6,x+d*r*.95,y+i+2,bc,5.2)}
  if(open>.04){at(mx,32,0,mw/50);g.beginPath();g.moveTo(-25,-2);g.quadraticCurveTo(0,7*smile,25,-2);g.bezierCurveTo(26,18+30*open,12,24+34*open,0,24*open+22*open+4);g.bezierCurveTo(-12,24+34*open,-26,18+30*open,-25,-2);fill(mc);clip(()=>{g.moveTo(-25,-2);g.quadraticCurveTo(0,7*smile,25,-2);g.bezierCurveTo(26,18+30*open,12,24+34*open,0,46*open+4);g.bezierCurveTo(-12,24+34*open,-26,18+30*open,-25,-2)},()=>oval(0,46*open+6,16,13*open+3,'#ff6b8b'));done()}else curve(mx-mw/2,32,mx,32+mw*.62*smile,mx+mw/2,32,mc,5.5)}
// ==================== 3. TRÁI ĐẤT (bạn) ====================
const BO={ea:[-10,37,-9,43,0,48,8,54,20,55,28,60,22,65,14,61,18,69,40,67,60,69,80,73,105,77,140,73,178,68,162,58,142,54,128,42,121,37,121,28,108,20,107,10,99,14,90,22,80,8,72,20,58,25,56,18,44,13,36,28,35,36,26,38,18,41,12,44,2,42],af:[-16,14,-10,30,0,36,11,37,24,32,33,30,43,12,51,11,40,-5,35,-22,26,-34,18,-33,12,-14,9,4,-5,5],na:[-166,64,-140,70,-110,69,-84,68,-94,59,-80,53,-76,61,-62,58,-56,50,-70,43,-76,36,-81,27,-90,30,-97,24,-90,17,-80,8,-96,15,-110,24,-122,36,-125,48,-140,59],sa:[-79,6,-62,10,-50,0,-36,-7,-41,-22,-55,-35,-66,-46,-71,-54,-74,-40,-71,-18,-81,-5],au:[114,-24,130,-13,142,-12,152,-26,148,-38,132,-32,116,-34],gl:[-54,80,-28,82,-22,71,-44,61,-55,68],id:[96,5,105,-5,118,-6,119,4,108,2],ng:[132,-1,144,-4,150,-10,139,-8],mg:[44,-16,50,-14,47,-25],jp:[130,32,141,37,143,44,137,38]};
const LUCDIA=Object.values(BO).map(a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]*PI/180,a[i+1]*PI/180]);return o});
// chiếu cầu; cuc=1: nhìn từ cực Bắc xuống
function veBo(R,lon,cuc,c){for(const a of LUCDIA){let co=0;const q=a.map(([L,B])=>{let x,y,z;if(cuc){const r=cos(B);x=r*cos(L+lon);y=-r*sin(L+lon);z=sin(B)}else{x=cos(B)*sin(L-lon);y=-sin(B);z=cos(B)*cos(L-lon)}if(z>.02){co=1;return[x*R,y*R]}const k=hypot(x,y)||1;return[x/k*R*1.03,y/k*R*1.03]});if(!co)continue;smoothPts(q);fill(c)}}
// lớp nước phồng: hình trứng hai đầu, ang = hướng tới Mặt Trăng, e = độ phồng
function lopNuoc(x,y,R,ang,e,o={}){const {c='#4fc0ff',a=.9,day=.035,ln=.75}=o;at(x,y,ang);g.save();fade(a);const n=56,P=[];for(let i=0;i<n;i++){const u=i/n*TAU,k=cos(u),q=1+day+e*(k>0?1:ln)*pow(abs(k),2.3)-e*.05*(1-k*k)+.006*sin(u*9+T*3);P.push([cos(u)*R*q,sin(u)*R*q])}smoothPts(P);fill(c);g.restore();g.save();fade(.8);smoothPts(P);pen('#c8f4ff',max(2,R*.014));g.restore();done()}
function tocMay(R,o={}){const {rung=0,c='#ffffff',xu=0}=o,A=[[-2.62,.12],[-2.34,.17],[-2.02,.2],[-1.68,.22],[-1.34,.2],[-1.02,.16],[-.76,.11]];g.save();A.forEach(([u,k],i)=>{const q=u+.02*sin(T*1.6+i)+rung*.05*sin(T*22+i*2),w=.985+xu*.05*sin(i*5);dot(cos(q)*R*w+R*.012,sin(q)*R*w+R*.028,R*k,'#c9c6f2')});A.forEach(([u,k],i)=>{const q=u+.02*sin(T*1.6+i)+rung*.05*sin(T*22+i*2),w=.985+xu*.05*sin(i*5);dot(cos(q)*R*w,sin(q)*R*w,R*k*.95,c)});
  curve(-R*.1,-R*1.16,R*.06,-R*1.4,R*.2,-R*1.24,c,R*.09);dot(R*.2,-R*1.24,R*.06,c);g.restore()}
// dat: mat = tham số khuôn mặt (null = không mặt), nuoc = [ang,e], mx,my = chỗ đặt mặt (đơn vị R), dem = độ tối, hat = màu ánh hắt [ang,màu,độ]
function dat(x,y,R,o={}){const {lon=-.35+T*.02,mat=null,nuoc=null,ang=-2.3,toc=1,may=1,rot=0,cuc=0,dem=.55,mx=0,my=.02,ms=1,hat=null,atmo='#7fd4ff',bien='#2187e6',datc='#4cc987',den=0,sx=1,sy=1,quang=.5,xu=0,rung=0}=o;if(R<=0)return;
  if(atmo&&quang)glow(x,y,R*1.42,atmo,quang);if(nuoc)lopNuoc(x,y,R,nuoc[0],nuoc[1],nuoc[2]||{});at(x,y,rot,sx,sy);
  clip(()=>g.arc(0,0,R,0,TAU),()=>{dot(0,0,R,bien);oval(-R*.18,-R*.16,R*.86,R*.8,lite(bien,.1));for(let i=0;i<7;i++){const yy=(rand(i+3)-.5)*1.6*R,xx=(rand(i+8)-.5)*1.3*R;g.save();fade(.35);curve(xx-R*.12,yy,xx-R*.06,yy-R*.03,xx,yy,'#bfeaff',R*.012);curve(xx,yy,xx+R*.06,yy-R*.03,xx+R*.12,yy,'#bfeaff',R*.012);g.restore()}
    g.save();g.translate(R*.012,R*.02);veBo(R,lon,cuc,dark(datc,.32));g.restore();veBo(R,lon,cuc,datc);if(cuc){smoothPts(blobPts(0,0,R*.24,{n:14,amp:.1,seed:4,t:0}));fill('#f2fbff')}else{oval(0,R*1.02,R*.6,R*.16,'#f2fbff');oval(R*.05,-R*1.03,R*.5,R*.13,'#f2fbff')}
    if(den)for(const a of LUCDIA)for(let i=0;i<a.length;i+=2){const L=a[i][0]*.93+.05,B=a[i][1]*.9+.03,z=cos(B)*cos(L-lon);if(z>.15){const X=cos(B)*sin(L-lon)*R,Y=-sin(B)*R;dot(X,Y,R*.014,'#ffd873');dot(X+R*.03,Y+R*.02,R*.008,'#fff1b8')}}
    if(may)for(let i=0;i<7;i++){const X=(frac(rand(i+21)+T*.006*(1+i%3))-.5)*2.7*R,Y=(rand(i+31)-.5)*1.7*R,l=R*(.2+.24*rand(i+2));if(mat&&abs(Y-my*R)<R*.42&&abs(X-mx*R)<R*.8)continue;g.save();fade(.88*may);box(X,Y,l,R*.075,'#ffffff',R*.04);box(X+l*.22,Y-R*.05,l*.5,R*.08,'#ffffff',R*.04);g.restore()}
    const a2=ang-rot,u=cos(a2),v=sin(a2);for(const[k,q,f]of[[.5,1.13,.55],[.27,1.07,.45]]){g.save();fade(dem*f*1.6);g.beginPath();g.rect(-R-2,-R-2,2*R+4,2*R+4);g.arc(u*R*k,v*R*k,R*q,0,TAU,true);fill('#1a1257');g.restore()}
    if(hat){const[A,C,K]=hat,U=cos(A-rot),V=sin(A-rot);g.save();fade(K);dot(U*R*1.05,V*R*1.05,R*1.25,rgrad(U*R*1.05,V*R*1.05,0,R*1.25,alpha(C,.85),alpha(C,.3),alpha(C,0)));g.restore()}
    ring(0,0,R*.982,'#d6f5ffaa',R*.03,a2-1.05,a2+1.05)});
  if(toc)tocMay(R,{xu,rung});if(mat){at(mx*R,my*R,0,R/100*ms);khuonMat({da:'#2f8fe8',iris:'#1d1a5c',may:1,lash:0,...mat});done()}done()}
// Trái Đất trẻ: vỏ đá nứt trên dung nham
function datTre(x,y,R,o={}){const {rot=T*.04,mat=null,mx=0,my=0,ang=-.6,nong=.5,sx=1,sy=1,ms=1}=o;glow(x,y,R*1.5,'#ff6a2e',.65);at(x,y,0,sx,sy);clip(()=>g.arc(0,0,R,0,TAU),()=>{dot(0,0,R,rgrad(0,0,0,R,'#ffd35e','#ff8a2e','#f2442b'));at(0,0,rot);for(let i=0;i<26;i++){const k=sqrt((i+.5)/26),u=i*2.39996,X=cos(u)*k*R*.98,Y=sin(u)*k*R*.98,q=R*(.215-.05*nong)*(.8+.45*rand(i+3)),P=Array.from({length:7},(_,j)=>{const w=j/7*TAU+rand(i),z=q*(.82+.35*rand(i*7+j));return[X+cos(w)*z,Y+sin(w)*z]});poly(P,i%3?'#6b1a3a':'#83243f');poly(P.map(([a,b])=>[a-q*.1,b-q*.13]).map(([a,b])=>[lerp(X,a,.7),lerp(Y,b,.7)]),i%3?'#8c2c46':'#a53c4c')}done();
    g.save();fade(.6);g.beginPath();g.rect(-R-2,-R-2,2*R+4,2*R+4);g.arc(cos(ang)*R*.42,sin(ang)*R*.42,R*1.12,0,TAU,true);fill('#2a0828');g.restore();ring(0,0,R*.98,'#ffe7a0cc',R*.035,ang-1.1,ang+1.1)});if(mat){at(mx*R,my*R,0,R/100*ms);khuonMat({da:'#c9552f',iris:'#3a0b2a',bc:'#2a0620',blush:0,mc:'#2a0620',...mat});done()}done()}
function theia(x,y,R,o={}){const {rot=0,mat=null,ang=2.6,sx=1,sy=1,mx=0,my=0}=o;glow(x,y,R*1.45,'#b06cff',.55);at(x,y,rot,sx,sy);clip(()=>g.arc(0,0,R,0,TAU),()=>{dot(0,0,R,'#7a45c9');for(let i=0;i<6;i++){g.beginPath();const Y=-R+i*R*.36;g.moveTo(-R*1.1,Y);g.bezierCurveTo(-R*.4,Y+R*.22,R*.3,Y-R*.2,R*1.1,Y+R*.1);g.lineTo(R*1.1,Y+R*.24);g.bezierCurveTo(R*.3,Y,-R*.4,Y+R*.38,-R*1.1,Y+R*.16);g.closePath();fill(['#9a62e6','#5a2ea6','#b884f5','#4c2496','#8b52da','#6a38b8'][i])}
    for(let i=0;i<7;i++){const u=rand(i+2)*TAU,q=R*.8*sqrt(rand(i+12)),k=R*(.05+.08*rand(i));dot(cos(u)*q,sin(u)*q,k,'#4c2496');ring(cos(u)*q,sin(u)*q,k,'#cda6ff',R*.012,.2,2.4)}g.save();fade(.55);g.beginPath();g.rect(-R-2,-R-2,2*R+4,2*R+4);g.arc(cos(ang)*R*.42,sin(ang)*R*.42,R*1.12,0,TAU,true);fill('#1c0a40');g.restore();ring(0,0,R*.98,'#e9d2ffcc',R*.035,ang-1.1,ang+1.1)});if(mat){at(mx*R,my*R,0,R/100);khuonMat({da:'#7a45c9',iris:'#22093f',bc:'#22093f',blush:0,...mat});done()}done()}
// ==================== 4. MẶT TRĂNG ====================
const BIENT=[[-.5,-.02,.27,.42,.15],[-.24,-.42,.29,.25,0],[.19,-.37,.18,.17,0],[.36,-.1,.23,.19,.3],[.58,.1,.11,.16,.2],[.41,.22,.1,.09,0],[-.5,.42,.12,.11,0],[-.17,.36,.22,.16,-.2],[.68,-.31,.1,.075,0]];
function khanChoang(R,o={}){const {huong=PI,bay=.5,c='#ff5f8f',t=T,dai=1.5}=o;                       // đuôi khăn bay theo hướng `huong`
  for(const s of[1,0]){const x0=-R*.62*(cos(huong)<0?1:-1),y0=R*.68,P=[],Q=[];for(let i=0;i<=12;i++){const k=i/12,L=R*dai*k,wv=R*.1*k*sin(k*6-t*(5+4*bay)+s*1.3)+s*R*.17*k,a=lerp(PI/2,huong,.35+.65*bay)+(1-bay)*.1*sin(t*1.4),X=x0+cos(a)*L-sin(a)*wv,Y=y0+sin(a)*L+cos(a)*wv,w=R*(.12+.05*k);P.push([X-sin(a)*w,Y+cos(a)*w]);Q.unshift([X+sin(a)*w,Y-cos(a)*w])}poly([...P,...Q],s?dark(c,.28):c);if(!s)for(const k of[4,8])poly([P[k],P[k+1],Q[12-k-1],Q[12-k]],'#ffd0dc')}}
function khanQuan(R,c='#ff5f8f'){g.beginPath();g.moveTo(-R*.84,R*.5);g.quadraticCurveTo(0,R*1.0,R*.84,R*.5);g.quadraticCurveTo(R*.84,R*.78,R*.62,R*.86);g.quadraticCurveTo(0,R*1.3,-R*.62,R*.86);g.quadraticCurveTo(-R*.84,R*.78,-R*.84,R*.5);fill(c);curve(-R*.76,R*.64,0,R*1.12,R*.76,R*.64,'#ffd0dc',R*.05);g.beginPath();g.moveTo(-R*.62,R*.86);g.quadraticCurveTo(0,R*1.3,R*.62,R*.86);g.quadraticCurveTo(0,R*1.13,-R*.62,R*.86);fill(dark(c,.25))}
// trang: mat=null là Mặt Trăng thật
function trang(x,y,R,o={}){const {mat=null,khan=null,rot=0,ang=-2.3,toi=.55,quang=.5,c='#d9d6ee',sx=1,sy=1,mx=.04,my=.0,nong=0,qc='#e9e4ff',ro=1,ms=1}=o;if(R<=0)return;if(quang)glow(x,y,R*1.75,qc,quang);at(x,y,rot,sx,sy);if(khan)khanChoang(R,khan);
  const C=mix(c,'#ff7a3d',nong),D=mix(dark(c,.2),'#a81e33',nong),E=lite(C,.5);
  clip(()=>g.arc(0,0,R,0,TAU),()=>{dot(0,0,R,C);g.save();fade(mat?.55:.9);for(const[a,b,p,q,r]of BIENT){oval(a*R,b*R,p*R,q*R,D,r)}g.restore();
    if(R>26){for(let i=0;i<9;i++){const u=i/9*TAU+.3;line(-R*.08+cos(u)*R*.06,R*.7+sin(u)*R*.06,-R*.08+cos(u)*R*(.2+.16*rand(i)),R*.7+sin(u)*R*(.2+.16*rand(i)),alpha(E,.55),R*.014)}
      for(let i=0;i<(R>120?22:12)*ro;i++){const u=rand(i+61)*TAU,q=R*.93*sqrt(rand(i+81)),k=R*(.022+.05*rand(i+44)),X=cos(u)*q,Y=sin(u)*q;if(mat&&abs(X)<R*.6&&Y>-R*.34&&Y<R*.55)continue;dot(X,Y,k,dark(C,.17));dot(X+k*.18,Y+k*.2,k*.74,dark(C,.27));ring(X,Y,k,alpha(E,.9),max(1.2,k*.2),.1,2.5)}}
    const a2=ang-rot,u=cos(a2),v=sin(a2);for(const[k,q,f]of[[.55,1.14,.6],[.3,1.07,.4]]){g.save();fade(toi*f*1.5);g.beginPath();g.rect(-R-2,-R-2,2*R+4,2*R+4);g.arc(u*R*k,v*R*k,R*q,0,TAU,true);fill('#3a2a7d');g.restore()}ring(0,0,R*.98,'#ffffffcc',R*.032,a2-1.05,a2+1.05)});
  if(khan)khanQuan(R,khan.c);if(mat){at(mx*R,my*R-R*.06,0,R/100*ms);khuonMat({da:'#cfcbe8',iris:'#3b2a74',bc:'#4a3a86',blush:.8,lid:.3,...mat});done()}done()}
// tay bạc của Mặt Trăng: tay áo mảnh + bàn tay găng
function tayBac(x,y,u,v,w,o={}){const {bend=1,c='#bdb7e0',L=1.06}=o,d=hypot(u-x,v-y),q=d*.5*L+w*.2,h=limb(x,y,u,v,q,q,bend,dark(c,.22),w*1.12);limb(x,y,u,v,q,q,bend,c,w*.8);const a=atan2(v-y,u-x);at(h[0],h[1],a);dot(0,0,w*.86,'#f1eefc');for(const k of[-.55,0,.55])line(w*.3,k*w*.8,w*1.25,k*w,'#f1eefc',w*.5);line(0,-w*.4,w*.35,-w*1.15,'#f1eefc',w*.48);done();return h}
// ==================== 5. CÁNH TAY NƯỚC ====================
function tayNuoc(x0,y0,cx,cy,x1,y1,w0,w1,o={}){const {c='#3aa5f5',hi='#a9ecff',nam=0,t=T,tay=1,song=.1,seed=0,giot=1,xoe=1}=o,A=[x0,y0],B=[cx,cy],C=[x1,y1],P=[],Q=[],M=[];const n=18;for(let i=0;i<=n;i++){const k=i/n,p=quad(A,B,C,k),q=quad(A,B,C,min(1,k+.02)),r=quad(A,B,C,max(0,k-.02)),a=atan2(q[1]-r[1],q[0]-r[0]),w=lerp(w0,w1,pow(k,.7))*(1+song*sin(k*13-t*7+seed));P.push([p[0]-sin(a)*w,p[1]+cos(a)*w]);Q.unshift([p[0]+sin(a)*w,p[1]-cos(a)*w]);M.push([p[0]+sin(a)*w*.45,p[1]-cos(a)*w*.45,a])}
  const a=M[n][2];const than=()=>{g.beginPath();[...P,...Q].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};than();fill(c);g.save();fade(.75);smoothPts(M.map(m=>[m[0],m[1]]),false);pen(hi,max(3,w1*.3));g.restore();g.save();fade(.9);smoothPts(P,false);pen(dark(c,.18),max(2,w1*.16));g.restore();
  if(tay){at(x1,y1,a);const w=w1;dot(w*.35,0,w*1.22,c);if(nam){for(let i=0;i<4;i++)line(w*.7,(i-1.5)*w*.62,w*1.55,(i-1.5)*w*.66+w*.12,c,w*.62);line(w*.1,-w*.9,w*1.1,-w*1.5,c,w*.62)}else{for(let i=0;i<4;i++){const u=(i-1.5)*.3*xoe,L=w*(2.15-abs(i-1.4)*.3)+w*.12*sin(t*5+i);line(w*.6,(i-1.5)*w*.5,w*.6+cos(u)*L,(i-1.5)*w*.5+sin(u)*L,c,w*.56)}line(0,-w*.6,w*.9,-w*1.75,c,w*.6)}dot(w*.15,-w*.42,w*.3,hi);done()}
  if(giot)for(let i=0;i<8*giot;i++){const k=frac(rand(seed+i)+t*.45),b=.45+.55*rand(i+seed+4),p=quad(A,B,C,b);g.save();fade(1-k);dot(p[0]+(rand(i+9)-.5)*w0*2.6,p[1]+w0*.8+k*w0*2.6,w1*(.12+.16*rand(i+2)),hi);g.restore()}}
// ==================== 6. BONG BÓNG TIN NHẮN, ĐIỆN THOẠI ====================
// bong: viền đứt nét = bản nháp. ben: -1 đuôi trái, 1 đuôi phải
function bong(x,y,s,o={}){const {p=1,size=64,b='#fff2f8',c='#5a1d6e',ben=-1,duoi=1,r=0,pad=.62,vien='#ff6fa3',dut=1}=o;if(p<=0)return 0;const w=measure(s,size)+size*pad*2,h=size*2.02;g.save();g.translate(x,y);g.rotate(r);const k=outBack(p);g.scale(max(.01,k),max(.01,k));fade(p*3);box(-w/2+8,-h/2+12,w,h,'#16083f55',h*.46);if(duoi)path(ben<0?`M${-w/2+h*.18} ${h*.18}Q${-w/2-h*.02} ${h*.6} ${-w/2-h*.3} ${h*.66}Q${-w/2+h*.35} ${h*.72} ${-w/2+h*.62} ${h*.4}Z`:`M${w/2-h*.18} ${h*.18}Q${w/2+h*.02} ${h*.6} ${w/2+h*.3} ${h*.66}Q${w/2-h*.35} ${h*.72} ${w/2-h*.62} ${h*.4}Z`,b);box(-w/2,-h/2,w,h,b,h*.46);if(dut){g.save();g.setLineDash([size*.3,size*.24]);g.beginPath();g.roundRect(-w/2+size*.17,-h/2+size*.17,w-size*.34,h-size*.34,h*.4);pen(vien,size*.075);g.restore()}text(0,size*.03,s,size,{c});g.restore();return w}
// điện thoại 460×900 quanh gốc; ve(): vẽ thêm trong màn hình (gốc ở giữa màn hình)
function dienThoai(x,y,s,rot,o={}){const {sang=1,km='',ve=null,nut=0,mang=0,vet=0}=o;at(x,y,rot,s);box(-238,-452,488,926,'#0d052455',70);box(-245,-460,490,920,'#2c1857',72);box(-245,-460,490,920,'#4a2c86',72);box(-236,-450,480,908,'#24124c',66);
  clip(()=>g.roundRect(-218,-430,436,860,48),()=>{box(-230,-440,460,880,'#120a2c');if(sang>0){g.save();fade(sang);box(-230,-440,460,880,vgrad(-440,440,'#ff8fb6','#c75cc0','#5b3fb8'));for(let i=0;i<7;i++){const a=rand(i+5)*440-220,b=rand(i+15)*860-430;spark(a,b,12+14*rand(i),'#ffffff44')}if(ve)ve();box(-230,-440,460,150,'#4a1f7e');trang(-140,-352,46,{quang:0,mat:null,toi:.35});if(km)text(-70,-352,km,42,{align:'left',w:700,max:270});else{box(-70,-378,170,18,'#ffffffcc',9);box(-70,-344,110,14,'#ffffff66',7)}g.restore()}
    if(mang){g.save();fade(mang);for(let i=0;i<6;i++){const a=PI*.5+i*PI*.1;line(-218,-430,-218+cos(a-PI*.5)*230,-430+sin(a-PI*.5)*230,'#ffffffaa',2.5)}for(const r of[70,125,180,225]){g.beginPath();for(let i=0;i<6;i++){const a=i*PI*.1,X=-218+cos(a)*r,Y=-430+sin(a)*r;if(!i)g.moveTo(X,Y);else{const b=(i-.5)*PI*.1;g.quadraticCurveTo(-218+cos(b)*r*.86,-430+sin(b)*r*.86,X,Y)}}pen('#ffffffaa',2.5)}g.restore()}
    g.save();fade(.1);poly([[-60,-440],[90,-440],[-130,440],[-280,440]],'#ffffff');g.restore()});
  box(-60,-446,120,20,'#1a0c38',10);done()}
function baCham(x,y,r,p,c='#ffffff'){for(let i=0;i<3;i++)dot(x+(i-1)*r*3.1,y-r*1.1*max(0,sin(T*6-i*.9)),r*p,c)}
// ==================== 7. VỊNH NHỎ ====================
function thuyen(x,y,s,o={}){const {rot=0,den=0,neo=0}=o;at(x,y,rot,s);line(18,-70,18,-250,'#6b3a52',10);path('M26-242Q92-196 112-116L26-108Z','#fff2dc');path('M26-242Q60-190 66-112L26-108Z','#ffd9c0');path('M18-250l-44 14l44 14Z','#ffc53d');box(-84,-112,84,66,'#fff2dc',8);box(-92,-124,100,18,'#2a7fb8',8);box(-72,-98,26,26,den?'#ffe27a':'#7fd0ea',5);box(-38,-98,26,26,den?'#ffe27a':'#7fd0ea',5);if(den)glow(-45,-84,120,'#ffd560',.5);path('M-168-54H150Q140 6 92 34H-104Q-150 10-168-54Z','#e8344e');path('M-168-54H150L146-34H-162Z','#fff2dc');path('M-138 0Q-120 24-104 34H92Q120 18 134-8Q0 22-138 0Z','#a81c42');dot(108,-14,9,'#ffd560');for(const a of[-90,-30,30])dot(a,-8,7,'#a81c42');if(neo)curve(-160,-40,-230,-20,-280,30,'#f3d9b0',5);done()}
// nhà vẽ một lần vào layer; mỗi bảng màu một khóa
const GIO={sang:{sky:['#5cc6e8','#a6e6ec','#ffe3c2'],doi:['#7cc6b4','#4fa89a'],dat:'#e9b27c',datt:'#b9744f',co:'#4fb878',bien:['#27b3cf','#1580b8','#0f5c98'],nha:['#ff8f7a','#ffd36b','#7ed0c0','#f7a6b8','#fff0d8','#8fb4f0'],mai:['#c9485a','#8a4a8c','#2f7f98'],cs:'#5a8fb0',may:'#ffffff'},
 dem:{sky:['#1a1148','#4b2380','#c9569a'],doi:['#4a2d80','#35206a'],dat:'#7a4a7e',datt:'#4f2c62',co:'#3a5a86',bien:['#3b5fc4','#27409a','#182a70'],nha:['#8a4a86','#a5608c','#5a57a8','#96507e','#b58aa8','#5a6cb8'],mai:['#5a2560','#3d2468','#2c3a80'],cs:'#ffd76a',may:'#8a4fa6'},
 trua:{sky:['#1fa6b8','#7fdcc8','#fff0b8'],doi:['#58b8a0','#38937f'],dat:'#e8a35c',datt:'#b0663e',co:'#5fb45c',bien:['#1fb0b0','#138a98','#0d6480'],nha:['#ff8f6a','#ffd35c','#6ecab8','#f79aa0','#fff0cc','#86b0ea'],mai:['#c44a4a','#8a4a7c','#2f7f88'],cs:'#4f94a8',may:'#ffffff'}};
function nha(x,y,w,h,i,P,lit){const c=P.nha[i%P.nha.length],m=P.mai[i%P.mai.length];box(x,y-h,w,h+90,c,4);box(x+w*.72,y-h,w*.28,h+90,dark(c,.16));if(i%3===1){box(x-8,y-h-16,w+16,22,m,5);box(x+w*.2,y-h-52,w*.22,38,dark(c,.22))}else{poly([[x-14,y-h+4],[x+w*.5,y-h-w*.42],[x+w+14,y-h+4]],m);poly([[x+w*.5,y-h-w*.42],[x+w+14,y-h+4],[x+w*.66,y-h+4]],dark(m,.2))}
  const n=w>120?3:2,rw=max(1,floor(h/74));for(let r=0;r<rw;r++)for(let q=0;q<n;q++){const X=x+w*(q+.5)/n-14,Y=y-h+24+r*70,on=lit&&rand(i*7+r*3+q)<.72;box(X-4,Y-4,36,46,'#ffffffcc',4);box(X,Y,28,38,on?'#ffe07a':P.cs==='#ffd76a'?'#3a2468':P.cs,3);line(X+14,Y,X+14,Y+38,'#ffffff99',3);if(r===0&&q===1){box(X-8,Y+42,44,9,'#c9583a',3);for(let k=0;k<4;k++)dot(X+k*10,Y+38,7,k%2?'#ff6f8f':'#4fb878')}}}
function lang(gio,lit){const P=GIO[gio],k='lang-'+gio+lit;stamp(k,-420,60,1560,1100,()=>{g.save();g.translate(420,-60);
  g.beginPath();g.moveTo(-420,1200);g.lineTo(-420,330);g.bezierCurveTo(-200,300,60,360,260,470);g.bezierCurveTo(420,560,560,600,700,690);g.bezierCurveTo(820,760,900,800,960,900);g.lineTo(1000,1200);g.closePath();fill(P.co);
  g.beginPath();g.moveTo(-420,1200);g.lineTo(-420,560);g.bezierCurveTo(-100,560,240,640,420,720);g.bezierCurveTo(640,800,820,830,1010,960);g.lineTo(1040,1200);g.closePath();fill(P.dat);
  for(let i=0;i<9;i++)tree(-390+i*78+20*rand(i),350+i*26+(i>4?(i-4)*16:0),.34+.1*rand(i+4),{c:mix(P.co,'#1d5a5a',.25+.2*(i%2)),tr:P.datt,sway:0,t:0});
  [[-400,470,130,150],[-255,480,110,120],[-130,500,140,175],[25,530,120,130],[160,575,130,160],[305,625,110,112]].forEach(([a,b,w,h],i)=>nha(a,b,w,h,i+1,P,lit));
  [[-410,640,150,140],[-240,650,120,170],[-105,668,150,128],[62,700,130,168],[210,735,150,130],[378,772,120,150],[515,806,130,118]].forEach(([a,b,w,h],i)=>nha(a,b,w,h,i*2+2,P,lit));
  g.beginPath();g.moveTo(-420,1200);g.lineTo(-420,700);g.bezierCurveTo(0,730,420,800,660,850);g.bezierCurveTo(800,872,880,890,1000,960);g.lineTo(1040,1200);g.closePath();fill(P.datt);g.beginPath();g.moveTo(-420,700);g.bezierCurveTo(0,730,420,800,660,850);g.lineTo(652,872);g.bezierCurveTo(420,826,0,756,-420,728);g.closePath();fill(lite(P.dat,.25));for(let i=0;i<24;i++)box(-400+i*44+(i%2)*14,770+i*7.4+(i%3)*36,34,16,dark(P.datt,.15),5);g.restore()})}
// vinh: mực nước muc (px, + là dâng), cảnh chính của phim. ve(tang) cho phép chèn: 'xa' sau đồi, 'nuoc' trên mặt nước
function vinh(o={}){const {gio='sang',lit=0,muc=0,trang:tr=null,troi=null,thuyenX=1250,quan=1,dai=1,ve=()=>{},boat=1,rotB=0,denB=0,lan=1}=o,P=GIO[gio],yN=850-muc;bg(P.sky[1]);box(-600,-600,3200,1500,vgrad(-100,820,...P.sky));if(gio==='dem')stars({n:130,seed:5});if(troi)troi();if(tr)trang(tr[0],tr[1],tr[2],{quang:gio==='dem'?.6:.35,toi:gio==='dem'?.35:.2,...(tr[3]||{})});
  g.save();fade(gio==='dem'?.55:.9);for(let i=0;i<5;i++)cloud(frac(rand(i+3)+T*.004)*2300-200,130+rand(i+13)*260,.6+.6*rand(i+8),P.may,{b:dark(P.may,.1)});g.restore();ve('xa');
  hills(690,P.doi[0],{amp:46,seed:8,n:7,base:1200});hills(745,P.doi[1],{amp:30,seed:12,n:9,base:1200});
  // mũi đất bên phải và đài quan sát
  if(dai){g.beginPath();g.moveTo(1420,1200);g.bezierCurveTo(1480,860,1560,700,1680,640);g.bezierCurveTo(1800,590,1980,600,2300,560);g.lineTo(2300,1200);g.closePath();fill(P.co);g.beginPath();g.moveTo(1420,1200);g.bezierCurveTo(1480,900,1590,770,1720,730);g.bezierCurveTo(1880,690,2060,720,2300,700);g.lineTo(2300,1200);g.closePath();fill(P.datt);box(1716,560,150,90,lite(P.nha[4],.1),6);box(1822,560,44,90,dark(P.nha[4],.14));path('M1702 566A88 88 0 0 1 1880 566Z',lite(P.doi[0],.55));path('M1800 480A88 88 0 0 1 1880 566H1830Z',lite(P.doi[0],.25));poly([[1770,484],[1796,478],[1808,566],[1776,566]],'#2a1a5e');box(1760,596,30,54,lit?'#ffe07a':'#5a3a72',4)}
  // biển
  water(yN,vgrad(yN,1150,...P.bien),{amp:7,line:lite(P.bien[0],.5)});if(tr&&gio==='dem'){for(let i=0;i<13;i++){const w=tr[2]*(1.7-.05*i)*(.6+.4*sin(T*2+i*1.7));g.save();fade(.5-.03*i);box(tr[0]-w/2+14*sin(T*1.4+i),yN+16+i*19,w,8,'#ffe9f4',4);g.restore()}}ve('nuoc');
  if(lan)lang(gio,lit);
  // bến gỗ và cột thước nước
  if(quan){const G=gio==='dem'?['#7a4468','#532a50']:['#c98a5c','#8f5638'];for(let i=0;i<6;i++)box(690+i*98,812,20,330,G[1],4);box(640,792,590,26,G[0],6);box(640,810,590,12,G[1]);for(let i=0;i<14;i++)box(650+i*42,792,3,26,G[1]);
    // quán ven biển
    box(560,622,230,176,P.nha[4],6);box(742,622,48,176,dark(P.nha[4],.14));for(let i=0;i<7;i++)path(`M${536+i*40} 606h40v44q-20 26-40 0Z`,i%2?'#fff4e6':'#ff6a7f');box(530,590,290,22,'#c9405e',8);box(588,676,70,84,lit?'#ffe07a':P.cs==='#ffd76a'?'#3a2468':P.cs,6);box(682,676,56,122,'#5a2c5a',5);
    for(const X of[880,1010]){line(X,794,X,672,'#fff0d8',7);path(`M${X-74} 690Q${X} 606 ${X+74} 690Z`,'#ff6a7f');path(`M${X-28} 690Q${X} 606 ${X+28} 690Z`,'#fff4e6');box(X-34,752,68,8,'#fff0d8',4);line(X,756,X,794,'#fff0d8',6);for(const d of[-1,1]){box(X+d*56-15,768,30,7,'#ffc53d',3);line(X+d*56-12,772,X+d*56-14,794,'#ffc53d',5);line(X+d*56+12,772,X+d*56+14,794,'#ffc53d',5);line(X+d*68,770,X+d*72,736,'#ffc53d',6)}}
    box(1206,640,30,500,'#fff4e6',4);for(let i=0;i<13;i++){box(1206,652+i*36,30,18,i%2?'#ff6a7f':'#fff4e6')}dot(1221,634,19,'#ffc53d')}
  if(boat)thuyen(thuyenX,yN+6+6*sin(T*1.6),.95,{rot:rotB+.035*sin(T*1.3),den:denB,neo:0});
  g.save();fade(.8);water(yN+34,vgrad(yN,1150,...P.bien),{amp:8,line:lite(P.bien[0],.6),t:T*1.2+3});g.restore()}
// con số khoảng cách góc màn, dùng chung (kiểu nhãn trên ứng dụng nhắn tin)
function kmTag(s,x,y,p,o={}){if(p<=0)return;tag(x,y,s,{p,size:o.size||54,b:o.b||'#2c1857',c:'#ffffff',r:o.r??-.02,pad:30})}

// ==== src/10-mo.js
// ===== MỞ: ba giờ sáng, tin nhắn đầu tiên =====
KZ.enter({'ba-cham':{type:'push',dir:'up',len:.55},'tam-ti':{type:'iris',x:960,y:930,len:.7}});
KZ.film({
'ba-gio-sang'(s){const p=s.on('phone lights',.35,.12),n=s.on('every ocean',1.3,.25,inOut),k=lerp(0,1,inOut((s.t-.2)/2.6)),z=lerp(1.62,1,k),h=s.hit('phone lights'),ru=h>0&&h<1.5?sin(h*70)*(1-h/1.5):0;
  khong(BANG.hong,{fx:1500,fy:420,seed:3,dx:s.t*10});camera(lerp(690,960,k),lerp(500,540,k),z,lerp(-.05,0,k));
  trang(1690,150,34,{quang:.7});mayBong(830,'#5b2a86',{seed:3,r:150,sp:3,hi:'#8a4bb0'});
  // máy nằm nghiêng trên gối mây
  const PX=1500,PY=610;if(p>0){glow(PX,PY,820,'#ff8fc0',.75*p);for(let i=0;i<3;i++){const q=frac(h*.9+i/3);if(h<2.6){g.save();fade((1-q)*p*.8);ring(PX,PY,300+q*300,'#ffd0e4',9,-.5,.5);ring(PX,PY,300+q*300,'#ffd0e4',9,PI-.5,PI+.5);g.restore()}}}
  const R=370,X=650+n*26,Y=560,mo=s.on('lights up',.35,-.25);
  // nước nghiêng về phía máy: sóng dâng ở mép phải
  dat(X,Y,R,{nuoc:[-.03,.04+.42*n],rot:lerp(-.2,-.05,n),dem:.75,quang:.35,hat:[0,'#ff9ac8',.95*p],lon:-.45,mx:.05,my:.06,rung:ru?1:0,mat:{ngu:1-mo,lid:.42-.3*n,look:[.95,.05],smile:lerp(.35,.1,mo),brow:.7*mo,browy:mo*1.1,mw:26,open:mo>.5?.22*n:0}});
  if(n>0)for(const[i,u]of[[0,-.62],[1,-.16],[2,.3]]){const L=[150,235,170][i]*n+18*sin(s.t*2.4+i*2);tayNuoc(X+cos(u)*R*.97,Y+sin(u)*R*.97,X+cos(u)*(R+L*.7),Y+sin(u)*(R+40)-90*n,X+cos(u*.7)*(R+90*n+L),Y+sin(u*.7)*(R+L*.5)-40*n,92,[30,40,30][i],{tay:1,seed:i*5,giot:1,c:'#44b0fb'})}
  if(mo<.5)for(let i=0;i<2;i++){const q=frac(s.t*.45+i/2);g.save();fade(sin(q*PI));text(X+170+q*170,Y-225-q*60,'z',44+24*q,{c:'#e9d2ff'});g.restore()}
  dienThoai(PX+ru*7,PY,.62,.24+ru*.02,{sang:p,ve(){if(p>.5)baCham(0,40,24,1)}});
  mayBong(935,'#7a3a9e',{seed:9,r:170,sp:-8,hi:'#b56fd0'});mayBong(1070,'#a4519f',{seed:5,r:150,sp:12,hi:'#e08ac0'});done();vignette(.3)},
'hey'(s){const t1=s.on('one word',.4,.1),h=s.on('Hey',.42,.06),hh=s.hit('Hey'),bui=s.t,k=inOut(s.t/2.4);khong(BANG.hong,{fx:1500,fy:260,seed:9,dx:s.t*16});trang(1560,250,lerp(74,66,s.p),{quang:.8});mayBong(960,'#4a1f7a',{seed:21,r:140,sp:7,hi:'#7a3fa8'});
  camera(960,540,lerp(1.12,1,k),.02);
  // cánh tay nước giơ máy, Trái Đất nhìn qua vai ở góc phải dưới
  dienThoai(690,590,1.12,-.1+.015*sin(s.t*1.3),{km:'384,400 km',mang:1-seg(s.t,1.1,1.9),ve(){g.save();g.translate(0,lerp(-900,0,outCubic((s.t-.1)/2.2)));for(let i=0;i<7;i++){box(-70,-900+i*190,140,8,'#ffffff33',4)}g.restore();if(t1>0&&hh<0){box(-196,-40,200,92,'#fff2f8',46);baCham(-96,14,13,t1,'#a03c9e')}bong(-40,26,'Hey.',{p:h,size:92})}});
  for(let i=0;i<14;i++){const q=(s.t-1.1)/1.1;if(q>0&&q<1){g.save();fade((1-q)*.8);dot(480+i*18+q*(rand(i)-.5)*500,180+rand(i+4)*160+q*140,14*(1-q)+4,'#e7d5f5');g.restore()}}
  tayNuoc(1560,1230,1290,1160,968,800,150,60,{nam:1,seed:2});
  const R=560;dat(1560,1290,R,{nuoc:[-2.4,.05],hat:[-2.5,'#ff9ac8',.9],dem:.7,quang:.3,lon:1.9,may:.6,rung:hh>0&&hh<.6?1:0});
  if(hh>0&&hh<.7){const q=hh/.7;g.save();fade(1-q);for(let i=0;i<9;i++){const a=i/9*TAU;line(650+cos(a)*(230+130*q),618+sin(a)*(170+110*q),650+cos(a)*(260+190*q),618+sin(a)*(200+150*q),'#ffffff',8)}g.restore()}done();vignette(.28)},
'ba-cham'(s){const a=s.on('dots appear',.35),b=s.off('They stop',.25),c=s.on('start again',.35),d=s.on('can I come back',.5,.1),dh=s.hit('can I come back'),q=a*b+c*(1-d);const[sx,sy]=dh>0&&dh<.5?shake(22*(1-dh/.5)):[0,0];
  bg('#3a1470','#8a2f9c','#ff86b0');camera(960+sx,lerp(520,540,s.p)+sy,lerp(1.08,1,smooth(s.p)));for(let i=6;i>0;i--){g.save();fade(.13);dot(960,330,i*190+20*sin(s.t+i),'#ffd0ea');g.restore()}stars({n:90,seed:14});
  mayBong(760,'#c95aa8',{seed:30,r:150,sp:5,hi:'#ff9cc4'});
  for(let i=0;i<3;i++){const X=960+(i-1)*330,Y=330-70*max(0,sin(s.t*6-i*.9))*q+(1-q)*20,r=112*outBack(q);if(r>2){trang(X,Y,r,{mat:null,quang:.3,toi:.4,ro:.6,rot:i*2+s.t*.3})}else ring(X,Y,40,'#ffffff44',6)}
  // Trái Đất bé ngước lên, tay nước cắn móng
  mayBong(900,'#6a2a92',{seed:11,r:150,sp:-6,hi:'#9a4cb8'});const E=[960,890+6*sin(s.t*2)],R=175,lo=max(q,d);
  dat(E[0],E[1]+(dh>0?14*bump(dh,0,.12,.2,.5):0),R,{nuoc:[-PI/2,.05+.3*d],hat:[-PI/2,'#ffd0ea',.8],mat:{look:[.15*sin(s.t*1.8),-1],brow:.9,browy:.9+.4*d,open:d>.5?.55:q>.5?.12:.0,smile:-.15,lid:.02,mw:22}});
  for(const D of[-1,1])tayNuoc(E[0]+D*R*.86,E[1]+R*.35,E[0]+D*R*1.45,E[1]+R*.75,E[0]+D*R*lerp(.5,.98,d),E[1]+R*lerp(.72,-.35,d),34,18,{seed:D*3,giot:.4});
  mayBong(1090,'#4a1a78',{seed:41,r:140,sp:10,hi:'#7a38a4'});if(d>0)bong(960,lerp(-200,330,outBack(clamp(dh+.1,0,.5)/.5)),'Can I come back?',{size:138,p:1,ben:1,r:-.025+.01*sin(s.t*2)});done();vignette(.22)},
'tam-ti'(s){const e=s.on('You are the Earth',.9,.3,inOut),n=s.on('Eight billion',1.2,.3),x=s.on('the only ex',.6,.35),z=lerp(1.5,1,inOut(s.t/3.4)),q=s.on('and this is',1.3,.2,inOut);
  khong(['#1a0f4a','#3c1c78','#a8408f','#ffa8b8'],{fx:1380,fy:330,seed:6});camera(lerp(820,960,e)+q*90,lerp(610,540,e)-q*40,z+q*.12);
  const MX=1400,MY=300;trang(MX,MY+8*sin(s.t*1.5),126+14*x,{khan:{huong:.3+.1*sin(s.t),bay:.25,dai:1.1},toi:.3,quang:.85,mat:{look:[-.8,.75],smile:.9*x+.25,lid:.42,brow:-.1,blush:.9}});if(x>0)tayBac(MX-116,MY+50,MX-200,MY-60+34*sin(s.t*9)*x,26,{bend:-1});
  // hành tinh cong, trên lưng là thành phố tí hon
  const C=[960,2360],R=1660;glow(C[0],C[1],R*1.12,'#ff9ad0',.55);dot(C[0],C[1],R+12,'#ffb6dc');dot(C[0],C[1],R,'#2f49b0');clip(()=>g.arc(C[0],C[1],R,0,TAU),()=>{at(C[0],C[1],s.t*.006);for(let i=0;i<9;i++){const a=-PI/2-.62+i*.155,q=R*(.965-.05*rand(i));at(cos(a)*q,sin(a)*q,a+PI/2);blob(0,0,150+70*rand(i),'#3f7a92',{seed:i,t:0,amp:.2,sy:.42});blob(-6,-12,140+66*rand(i),'#55a08e',{seed:i,t:0,amp:.2,sy:.4});for(let j=0;j<16;j++)dot((rand(i*9+j)-.5)*230,(rand(i*5+j)-.5)*74,3+3*rand(j),'#ffd873');done()}done();dot(C[0],C[1]+60,R*.99,'#1a1a6a55')});
  const D=(a,ve)=>{at(C[0]+cos(a-PI/2)*R,C[1]+sin(a-PI/2)*R,a);ve();done()};
  for(let i=0;i<26;i++){const a=-.6+i*.048;D(a,()=>{const h=40+110*rand(i+3)*(1-abs(i-12)/22),w=46+20*rand(i);box(-w/2,-h,w,h+20,i%2?'#5a2f8e':'#48257a',4);for(let r=0;r<h/26-1;r++)for(let q=0;q<2;q++)if(rand(i*5+r*3+q)<.66)box(-w/2+9+q*20,-h+12+r*26,11,13,'#ffd873',2)})}
  const LA=[-.5,-.43,-.355,-.27,-.2,-.13,-.055,.02,.095,.165,.245,.32,.39,.47];LA.forEach((a,i)=>{const k=outBack(clamp(n*2.2-i%7*.17));if(k<=0)return;D(a+.012*sin(i*3),()=>folk(i,0,10+(1-k)*120,(.56+.1*rand(i))*k,{dir:a>.2?-1:1,look:[a>.2?-.5:.7,-.9],smile:.3+.5*rand(i),mood:.3,bun:i%3===0,rh:i%4===1?[70,-190+10*sin(s.t*8+i)]:undefined}))});
  leafy(60,1130,1.2,.4,{a:'#2a1258',b:'#5a2a8a'});leafy(1900,1150,1.1,-.5,{a:'#2a1258',b:'#5a2a8a'});done();vignette(.26)}
});

// ==== src/20-gap.js
// ===== A. HAI NGƯỜI GẶP NHAU =====
KZ.enter({'ngay-dau':{type:'wipe',dir:'right',len:.7},'cung-da':{type:'zoom',x:1330,y:400,len:.8},'xa-dan':{type:'fade',len:.4,c:'#5a0f2e'}});
// vành đá lỏng quanh Trái Đất trẻ. gom 0..1: đá tụ về điểm M. Dùng lại đúng bố cục này ở cảnh dem-dau-tien.
const DIA={x:850,y:570,R:265,a:-.2,ex:760,ey:235};
function diaDa(s,gom,nua,o={}){const {nguoi=0,n=230}=o,D=DIA,th=.9-s.t*.05,M=[D.x+cos(D.a)*D.ex*.78*cos(-.75)-sin(D.a)*D.ey*.78*sin(-.75),D.y+sin(D.a)*D.ex*.78*cos(-.75)+cos(D.a)*D.ey*.78*sin(-.75)];
  for(let i=0;i<n;i++){const k=.56+.62*rand(i+4),w=.55/pow(k,1.5),u=rand(i)*TAU+s.t*w,trc=sin(u)>0;if(trc!==!!nua)continue;let x=cos(u)*D.ex*k,y=sin(u)*D.ey*k;const X=D.x+cos(D.a)*x-sin(D.a)*y,Y=D.y+sin(D.a)*x+cos(D.a)*y,g1=k>.72?smooth(gom*1.5-rand(i+7)*.5):gom*.0,r=(4+15*rand(i+9)*rand(i+2))*(trc?1.15:.85)*(1-.55*g1),c=mix(i%4===0?'#ffe08a':i%4===1?'#ff9a3d':i%4===2?'#ff5e3a':'#a8324a','#cfcbe8',nguoi);
    dot(lerp(X,M[0]+(rand(i)-.5)*70*(1-gom),g1),lerp(Y,M[1]+(rand(i+5)-.5)*70*(1-gom),g1),r,c)}
  for(const[kk,a,w]of[[.62,.5,16],[.74,.34,26],[.95,.26,20],[1.1,.2,12]]){g.save();fade(a*(1-.5*gom));g.beginPath();g.ellipse(D.x,D.y,D.ex*kk,D.ey*kk,D.a,nua?0:PI,nua?PI:TAU);pen(mix('#ff8a3d','#d9d6ee',nguoi),w);g.restore()}return M}
KZ.film({
'ngay-dau'(s){const m=s.on('half melted',.6,.2),v=s.on('something the size',.9,.25,inOut),c=s.on('coming your way',1.2,.2,inCubic);const B=BANG.lua;khong(['#2a0a2e','#5a1240','#b5323a','#ffb05a'],{fx:1450,fy:260,seed:21,chom:0,dx:s.t*20});
  camera(lerp(860,1010,v),lerp(610,530,v),lerp(1.22,1,v),lerp(.05,0,v));
  for(let i=0;i<16;i++){const k=frac(rand(i)+s.t*(.05+.06*rand(i+3)));rock(lerp(2050,-150,k),lerp(-80,760,k*.7+.3*rand(i+6)),10+26*rand(i+8),{c:i%2?'#8a3a5e':'#b5523f',seed:i,rot:s.t+i})}
  const TX=lerp(1660,1470,c),TY=lerp(190,300,c),TR=lerp(70,96,v)+110*c;for(let i=0;i<10;i++){g.save();fade((1-i/10)*.22);dot(TX+i*TR*.34,TY-i*TR*.24,TR*(1-i*.07),'#c08bff');g.restore()}
  if(v>0||s.t<4)theia(TX,TY,TR,{rot:-.15,mat:{look:[-.9,.4],brow:-.8,smile:-.1,open:0},ang:2.8});
  // Trái Đất trẻ con: má phính, mắt to, đang phun lửa bằng miệng cho vui
  const X=560,Y=780,R=500;datTre(X,Y,R,{rot:s.t*.05,ang:-.5,nong:.4+.6*m,mx:.2,my:-.2,mat:{look:[lerp(.1,.9,v),lerp(.2,-.75,v)],smile:lerp(.8,.05,c),open:c>.3?.45*c:m>.2?.3*bump(s.hit('half melted'),0,.3,1.2,1.6):0,browy:.5+c,brow:.5*c,mw:28,gap:38,r:21}});
  for(let i=0;i<7;i++){const a=-1.9+i*.28,h=s.t*1.3+rand(i)*3,k=frac(h);const px=X+cos(a)*R,py=Y+sin(a)*R;for(let j=0;j<4;j++){const q=frac(k+j*.09);g.save();fade(1-q);dot(px+cos(a)*150*sin(q*PI)*(.6+rand(i))+(rand(j+i)-.5)*70*q,py+sin(a)*170*sin(q*PI*.8)*(.6+rand(i)),17*(1-q)+4,j%2?'#ffd35e':'#ff7a2e');g.restore()}}done();vignette(.3)},
'manh-vo'(s){const gm=s.on('pulled itself',2.2,.1,inOut),mo=s.on('became the Moon',.6,.1),gi=s.on('only hours',.6,.3),D=DIA;khong(['#23082c','#54123f','#a62f45','#ffb868'],{fx:850,fy:520,seed:33,chom:0,dx:s.t*12});
  camera(lerp(900,1130,gm),lerp(560,440,gm),lerp(.98,1.32,gm)+.03*sin(s.t*.5),lerp(.07,-.03,s.p));diaDa(s,gm,0);datTre(D.x,D.y,D.R,{rot:.3+s.t*.06,nong:.9,ang:-.5,mx:.16,my:-.06,mat:{look:[.9,-.5],smile:lerp(-.2,.5,mo),brow:lerp(.9,.3,mo),browy:lerp(0,1,gm),lid:lerp(.35,0,gm),open:.25*mo,gap:37,r:20}});const M=diaDa(s,gm,1);
  // đuôi xoáy của quả cầu đang gom
  if(gm>0){for(let i=0;i<3;i++){g.save();fade(gm*.5*(1-mo*.5));g.beginPath();for(let j=0;j<=24;j++){const q=j/24,a=q*4.4+i*TAU/3-s.t*3,r=lerp(74,210,q)*lerp(1.3,.9,gm);j?g.lineTo(M[0]+cos(a)*r,M[1]+sin(a)*r*.7):g.moveTo(M[0]+cos(a)*r,M[1]+sin(a)*r*.7)}pen(['#ffd35e','#ff9a3d','#fff0c0'][i],9);g.restore()}
    trang(M[0],M[1],lerp(8,82,outBack(gm)),{nong:lerp(1,.55,mo),qc:'#ffc27a',quang:.9,toi:.45,ro:.7,ang:2.6,mat:mo>0?{ngu:1-mo,lid:0,look:[-.9,.5],smile:.7,browy:.6,r:22,gap:36}:null})}
  if(mo>0)for(let i=0;i<7;i++){const a=i/7*TAU+s.t*.3;cham4(M[0]+cos(a)*140,M[1]+sin(a)*130,17*mo,'#fff3c0')}
  done();if(gi>0){at(300,250,-.06,outBack(gi));dot(8,12,128,'#1b083a66');dot(0,0,126,'#fff2dc');ring(0,0,120,'#c9385a',14);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*88,sin(a)*88,cos(a)*102,sin(a)*102,'#5a2348',6)}const a=s.t*5;line(0,0,cos(a)*78,sin(a)*78,'#5a2348',8);line(0,0,cos(a/12-1)*54,sin(a/12-1)*54,'#c9385a',12);dot(0,0,12,'#5a2348');done()}vignette(.3)},
'cung-da'(s){const nh=s.on('astronauts brought',.7,.3,inOut),l=s.on('they turned out',.8,.3,inOut),k=s.on('almost the same',.55,.15,inOut),kh=s.hit('almost the same')-.3;const w=clamp(s.t/(s.at('astronauts brought')-.25)),hx=-270*(1-w),hy=-80*abs(sin(w*3*PI)),hd=smooth((w-.75)/.25);const P=['#0e1030','#1f2352','#4a4f8c','#c6cdf5'];
  khong(P,{fx:420,fy:250,seed:44,lua:0});camera(lerp(lerp(700,800,w),1130,l),lerp(620,470,l),lerp(lerp(1.24,1.12,w),1.42,l));dat(420,230,96,{mat:null,toc:0,lon:.4+s.t*.05,quang:.6});
  hills(640,'#4a4f86',{amp:70,seed:5,n:6});hills(740,'#6a6fa6',{amp:46,seed:9,n:8});g.beginPath();g.moveTo(-300,1500);g.lineTo(-300,850);g.bezierCurveTo(300,800,900,880,2300,820);g.lineTo(2300,1500);g.closePath();fill('#a3a6cf');for(let i=0;i<13;i++){const x=rand(i+3)*2100-100,y=880+rand(i+7)*190,r=26+60*rand(i+1);oval(x,y,r,r*.3,'#8386b6');oval(x+3,y+5,r*.84,r*.22,'#6d70a3');g.save();fade(.8);g.beginPath();g.ellipse(x,y,r,r*.3,0,.2,2.9);pen('#d5d8f4',4);g.restore()}
  // tàu đổ bộ
  at(230,790,0,.9);for(const d of[-1,1]){line(d*50,-60,d*120,40,'#d8a24a',10);oval(d*122,44,28,8,'#e8c06a');line(d*20,-40,d*120,40,'#b8842f',6)}box(-70,-120,140,72,'#ffcf5e',8);box(20,-120,50,72,'#d99a34',8);poly([[-54,-120],[-66,-190],[-26,-226],[40,-226],[70,-186],[52,-120]],'#e6e8fa');poly([[20,-120],[24,-226],[40,-226],[70,-186],[52,-120]],'#b9bde2');dot(-14,-172,17,'#2a2f6b');line(30,-226,44,-280,'#e6e8fa',5);oval(46,-284,24,8,'#ffffff',-.3);done();
  // phi hành gia cúi nhặt đá
  const gx=lerp(690,760,nh),gy=lerp(900,690,nh);at(610+hx,890+hy,.05*sin(w*6*PI),1.18);path('M-66-10L-60-150H46L52-10H8L-4-92L-18-10Z','#d9dcf5');path('M-4-92L8-10H52L46-150H10Z','#aeb3dc');box(-78,-14,70,26,'#5a5f9c',10);box(2,-14,64,26,'#4b508c',10);path('M-72-140C-84-290-40-330 0-330C52-330 74-280 58-140Z','#f3f4ff');path('M10-330C56-326 74-280 58-140H22C40-220 34-290 10-330Z','#bfc4e8');box(-100,-300,46,140,'#8b90c4',12);box(-34,-236,60,40,'#ff6a8a',6);dot(-20,-216,7,'#ffd35e');dot(4,-216,7,'#7fe0c2');dot(4,-386,82,'#f3f4ff');dot(4,-386,82,rgrad(-20,-410,10,90,'#ffffff00','#ffffff00','#aab0dc88'));at(18,-384);g.beginPath();g.ellipse(0,0,58,48,0,0,TAU);fill('#2a2468');clip(()=>g.ellipse(0,0,58,48,0,0,TAU),()=>{dot(-24,-30,60,'#ff9a5a55');dot(20,8,22,'#4fb0ff');poly([[-60,20],[-20,-50],[0,-50],[-40,30]],'#ffffff44')});ring(0,0,56,'#ffcf5e',5,-1,2);done();done();
  const ax=gx+hx,ay=gy+hy-150*(1-hd);limb(650+hx,560+hy,ax,ay-22,120,120,-1,'#c9cdf0',52);dot(ax,ay-22,34,'#ff6a8a');for(let i=0;i<3;i++)line(ax-18+i*18,ay-12,ax-14+i*16,ay+22,'#ff6a8a',17);
  const vien=(x,y,r,c,m)=>{at(x,y,r);const A=[[-104,30],[-92,-52],[-40,-92],[4,-88],[-8,-40],[12,-6],[-6,34],[6,82],[-52,88]];poly(m?A.map(([a,b])=>[-a+4,b]):A,c);poly((m?A.map(([a,b])=>[-a+4,b]):A).slice(0,6).map(([a,b])=>[a*.82,b*.82-10]),lite(c,.16));for(let i=0;i<6;i++)dot((m?1:-1)*(28+rand(i)*46),-50+rand(i+3)*110,6+5*rand(i),i%2?'#ffd35e':'#7fe6ff');done()};
  // hai viên đá: xám từ Mặt Trăng, nâu từ Trái Đất
  const jx=1190,jy=470,gp=lerp(90,0,k);vien(lerp(gx+6,jx-gp,l),lerp(gy+20,jy,l),lerp(.1,0,k),'#9a9dc4',0);if(l>0){g.save();fade(l*2);vien(jx+gp+lerp(500,0,l),jy,lerp(-.2,0,k),'#a8705a',1);g.restore();if(k>0){g.save();fade(k*.9);g.beginPath();[[4,-88],[-8,-40],[12,-6],[-6,34],[6,82]].forEach(([a,b],i)=>i?g.lineTo(jx+a,jy+b):g.moveTo(jx+a,jy+b));pen('#fff3b0',9*(1-.3*sin(s.t*5)));g.restore();shock(jx,jy,kh,{r:260,c:'#fff3b0',w:26})}
    // kính lúp của Đom
    ring(jx,jy,182,'#ffcf5e',22);ring(jx,jy,182,'#b8842f',6,.3,2.2);g.save();fade(.16);clip(()=>g.arc(jx,jy,170,0,TAU),()=>poly([[jx-200,jy+60],[jx+60,jy-200],[jx+130,jy-200],[jx-200,jy+140]],'#ffffff'));g.restore();line(jx+134,jy+134,jx+196,jy+196,'#b8842f',34);const dx=1512,dy=560;line(jx+150,jy+150,jx+214,jy+214,'#5a2a6e',30);dom(dx,dy,1.12,{dir:-1,look:[.8,.1],smile:.8,open:k*.5,glow:.4+.6*k,rh:[(dx-(jx+206))/1.12,(jy+206-dy)/1.12]})}
  done();vignette(.3)},
'o-chung'(s){const f=s.on('filled the sky',1.2,.5,inOut),d=s.on('your days were',.5,.1),dh=max(0,s.hit('your days were'));bg('#2a0a2e');box(-300,-300,2600,1250,vgrad(0,900,'#3a0f3e','#8a1f3e','#f0603a','#ffc25a'));
  camera(960,lerp(560,520,f),lerp(1.1,1,f));stars({n:60,seed:4,a:.6});
  // mặt trời con con chạy qua: hai "ngày" vụt qua
  const q=frac(s.t*.19+dh*.34);const X=lerp(-200,2100,q),Y=560-430*sin(q*PI);sun(X,Y,46,{halo:3});
  const mx=lerp(1050,980,s.p)+40*sin(s.t*.4),my=lerp(450,400,f),R=lerp(360,690,f);trang(mx,my,R,{nong:.62,qc:'#ff9a5a',quang:.6,toi:.5,ang:2.4,rot:.0,mat:{look:[.1,.9],smile:.8,lid:0,r:21,gap:37,browy:.4+.5*sin(s.t*2)*0,open:.35*bump(s.hit('filled the sky'),0,.4,1.4,1.9),blush:.5}});
  for(let i=0;i<9;i++){const a=rand(i+4)*TAU,k=R*(.5+.4*rand(i));g.save();fade(.8);curve(mx+cos(a)*k,my+sin(a)*k,mx+cos(a+.12)*k*1.05,my+sin(a+.12)*k*.96,mx+cos(a+.26)*k*.92,my+sin(a+.26)*k,'#ffd35e',7);g.restore()}
  hills(740,'#7a1f3e',{amp:70,seed:15,n:7});for(const[a,b,k]of[[260,800,1.1],[1560,790,1.4],[640,776,.72]]){at(a,b,0,k);for(let i=0;i<9;i++){const u=frac(i/9+s.t*.5),r=(i%2?1:-1)*rand(i);dot(r*150*u,-190-250*u+330*u*u,15*(1-u)+4,i%2?'#ffd35e':'#ff7a2e')}path('M-190 60C-90 30-60-120-36-190H36C60-120 90 30 190 60Z','#4a1238');path('M36-190C60-120 90 30 190 60H40C60-60 40-140 10-190Z','#350c2c');path('M-36-190H36L20-150Q10-110 24-70Q0-96-6-140Z','#ff8a2e');oval(0,-190,37,10,'#ffd35e');done()}
  // đồng dung nham
  g.beginPath();g.moveTo(-300,1500);g.lineTo(-300,860);g.bezierCurveTo(400,800,1200,900,2300,830);g.lineTo(2300,1500);g.closePath();fill('#e8432f');for(let i=0;i<26;i++){const x=frac(rand(i)+s.t*.004*(1+i%3))*2300-190,y=880+rand(i+5)*200;box(x,y,90+160*rand(i+2),9,i%2?'#ffb03d':'#ffd35e',5)}
  for(let i=0;i<9;i++){const x=-120+i*265+40*sin(i*5),y=930+70*rand(i+3)+6*sin(s.t*1.4+i),w=130+60*rand(i);oval(x,y+16,w,36,'#b02a2a');oval(x,y,w,34,'#5a1838');oval(x-10,y-8,w*.8,22,'#742348')}
  rock(80,1080,190,{c:'#3a0f34',seed:4});rock(1880,1090,230,{c:'#3a0f34',seed:7,rot:1});done();
  // bóng tối lướt qua theo mặt trời lặn: ngày ngắn
  if(d>0)dim(.38*d*pow(max(0,cos(q*TAU)),2),'#1a0636');vignette(.25)},
'xa-dan'(s){const t0=.2,k=inOut((s.t-.2)/(s.d-1.2)),ng=smooth(s.t/(s.d*.62)),nf=s.on('No fight',.4,.1),y=s.on('every single year',1,.4);khong([mix('#2a0a2e','#101040',ng),mix('#5a1240','#2a2872',ng),mix('#b5323a','#7a4aa8',ng),mix('#ffb05a','#ffb0d0',ng)],{fx:1500,fy:330,seed:26,dx:k*500});
  const z=lerp(1.5,1,k),ex=lerp(620,300,k),ey=lerp(640,690,k),R=lerp(330,235,k),mx=lerp(1060,1640,k),my=lerp(400,250,k)+8*sin(s.t),r=lerp(150,72,k);
  // sợi chỉ sáng nối hai người
  const ax=ex+R*1.18,ay=ey-R*.35,bx=mx-r*1.25,by=my+r*.42;const sg=lerp(20,150,k)+10*sin(s.t*1.6);g.save();g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2,(ay+by)/2+sg,bx,by);pen('#ff9ac844',20);pen('#ffe3f0',5);g.restore();for(let i=0;i<4;i++){const p=quad([ax,ay],[(ax+bx)/2,(ay+by)/2+sg],[bx,by],frac(i/4+s.t*.12));cham4(p[0],p[1],15,'#ffffff')}
  const M={look:[lerp(-.6,-.95,k),.55],smile:lerp(.45,-.25,k),brow:.5,browy:.2,lid:lerp(.1,.35,k),mw:24};trang(mx,my,r,{nong:.5*(1-ng),qc:mix('#ffc27a','#e9e4ff',ng),quang:.7,mat:M,rot:.05*sin(s.t)});tayBac(mx-r*.8,my+r*.3,bx,by,r*.15,{bend:1});
  const mt={look:[.95,-.55+.1*sin(s.t)],smile:lerp(.4,-.3,k),brow:.9*k,browy:.2,lid:.12*k,mw:24};if(ng<1)datTre(ex,ey,R,{rot:s.t*.05,nong:1-ng,ang:-.6,mx:.16,my:-.05,mat:{...mt,shut:0}});if(ng>0){const X1=lerp(ex-R*1.7,ex+R*1.7,ng);g.save();g.beginPath();poly2([[ex-R*2,ey-R*2],[X1+R*.3,ey-R*2],[X1-R*.3,ey+R*2],[ex-R*2,ey+R*2]]);g.clip();dat(ex,ey,R,{ang:-.6,mx:.16,my:-.05,lon:-.5,mat:{...mt,da:'#2f8fe8'},nuoc:[-.35,.08],quang:.4*ng});g.restore();if(ng<1){g.save();clip(()=>g.arc(ex,ey,R*1.02,0,TAU),()=>{line(X1+R*.3,ey-R*2,X1-R*.3,ey+R*2,'#ffffffcc',26);line(X1+R*.3+30,ey-R*2,X1-R*.3+30,ey+R*2,'#ffe7a088',34)});g.restore()}}
  tayNuoc(ex+R*.8,ey+R*.1,ex+R*1.25,ey+R*.12,ax,ay,R*.13,R*.075,{nam:1,c:mix('#ff7a2e','#3aa5f5',ng),hi:mix('#ffe08a','#a9ecff',ng),giot:.5});
  // những vòng năm mờ dần phía sau Mặt Trăng
  for(let i=0;i<5;i++){const q=i/5;g.save();fade(.2*k*(1-q));ring(ex,ey,lerp(520,1340*k+300,q+.1),'#ffd0ea',3,-1.0,-.05);g.restore()}
  mayBong(1050,mix('#7a1f3e','#4a2a86',ng),{seed:17,r:130,sp:-10,hi:mix('#c9384a','#7a4ab8',ng)});vignette(.3)}
});

// ==== src/30-nay.js
// ===== B–C. KHOẢNG CÁCH HÔM NAY và vì sao Mặt Trăng không rơi =====
KZ.enter({'moi-thang':{type:'wipe',dir:'left',len:.7},'vinh-hom-nay':{type:'zoom',x:640,y:560,len:.8},'lao-ngang':{type:'push',dir:'left',len:.55},'an-gian':{type:'wipe',dir:'up',len:.6}});
KZ.film({
'ba-muoi'(s){const z0=inOut((s.t-.2)/3.6),q=s.on('thirty copies',2.3,.2,x=>x),ls=s.on('three hundred',.6,.1),v=s.on('thirty copies',.9,.75,inOut);khong(BANG.lam,{fx:1500,fy:300,seed:52,dx:s.t*8+v*300});
  // đúng tỉ lệ: 30 đường kính Trái Đất = 1680 px. Máy lùi ra cho thấy khoảng trống, rồi bám theo hàng bản sao đang lấp dần tới Mặt Trăng
  const Y=600,D=56,X0=120,z1=lerp(6,1,z0),z=lerp(z1,4.6,v),sx=lerp(560,120,z0),cx=lerp(X0+(960-sx)/z1,min(1660,X0+D*30*q+30),v),cy=lerp(lerp(594,540,z0),600,v);camera(cx,cy,z);
  g.save();g.setLineDash([3,11]);line(X0+34,Y,X0+D*30-14,Y,'#a9ecffaa',2.4);g.restore();
  for(let i=1;i<30;i++){const k=clamp((q*30-i+1.5)/2.2),x=X0+i*D;if(k<=0||q<=0)continue;const u=outBack(k),bz=i===29?1:0;dat(x+(1-u)*-120,Y-(1-u)*100-abs(sin(u*PI*2))*8*(1-u),27*min(1,u+.2),{lon:i*.7+s.t*.1,toc:i%3===0?1:0,quang:0,rot:(1-u)*3,mat:{look:[1,0],smile:.6-.8*bz,brow:bz,r:21,gap:36,browy:.5*bz,blush:.4,shut:blink(s.T,i*.37),open:i%5===2?.3:0}})}
  dat(X0,Y,28,{lon:-.4,quang:.8,mx:.1,mat:{look:[1,-.05],smile:.4,r:21,gap:36}});const mx=X0+D*30;trang(mx,Y,7.6,{quang:1,toi:.3});if(v<1)for(let i=0;i<3;i++){const u=frac(s.t*.33+i/3);cham4(lerp(X0+40,mx-20,u),Y,(26/z)*(1-v)*sin(u*PI)+.1,'#ffffff')}if(z0>.6){g.save();fade((z0-.6)*2.5*(1-v));ring(mx,Y,26+7*sin(s.t*4),'#ffd35e',4);g.restore()}done();
  if(ls>0&&v<1){g.save();fade(1-v);ruler(X0,430,D*30,'384,000 km',{p:ls*z0,size:104,c:'#ffffff'});g.restore()}
  mayBong(1080,'#0d2a66',{seed:8,r:120,sp:9+0,hi:'#1f58a8'});vignette(.3)},
'vinh-hom-nay'(s){const h=s.on('lifts',1.5,.2,inOut),x=s.on('puts it down',1.4,.1,inOut),o=s.on('Here, in one',1.5,.3,inOut),muc=-46+118*(h-x);camera(lerp(1330,1070,o),lerp(690,560,o),lerp(1.9,1.0,o)+.05*s.p);
  const q=(s.t-s.at('Here, in one'))/(s.d-s.at('Here, in one'));vinh({gio:'sang',muc,thuyenX:1375,troi(){sun(lerp(1080,1900,clamp(s.p)),lerp(330,170,s.p),62,{halo:2.6});trang(lerp(700,1240,s.p),lerp(420,140,s.p),44,{quang:.3,toi:.2,c:'#eaf3ff'})}});
  for(const[X,Y,i]of[[930,0,0],[1062,0,3]])folk(i,X,794,.46,{pose:'sit',dir:i?-1:1,look:[.8,.1],smile:.8,rh:[50,-120+12*sin(s.t*2+i)],hold(){box(-8,-22,22,24,'#ffffff',4)}});folk(4,1150,794,.5,{look:[.8,.4],rh:[80,-170+16*sin(s.t*7)]});
  // vạch mực nước chạy theo cột thước
  const y=850-muc;g.save();fade(o);poly([[1246,y],[1282,y-20],[1282,y+20]],'#ff3f6e');box(1280,y-20,62,40,'#ff3f6e',8);g.restore();
  for(let i=0;i<4;i++){const a=s.t*.5+i*1.7,X=1250+300*cos(a*.5+i),Y=360+70*sin(a)+i*30,f=12*sin(s.t*7+i);curve(X-40,Y-f,X-18,Y-18,X,Y,'#ffffff',8);curve(X,Y,X+18,Y-18,X+40,Y-f,'#ffffff',8)}done();vignette(.16)},
'okay'(s){const c=s.on('So you type',.7,.25,inOut),k=s.on('Okay',.3,.2),h=s.hit('Okay');
  if(c<1){khong(['#0a1440','#1c2f7c','#4a58c0','#ffb0d8'],{fx:500,fy:330,seed:81});const n=14*sin(s.t*2.2);camera(960,540,1.06+.03*s.t);dat(960,560,430,{lon:.6+s.t*.03,nuoc:[-.3,.1],my:-.12,hat:null,quang:.45,mat:{look:[.5*sin(s.t*1.7),.8*bump(s.t,.3,.8,1.6,2)],smile:lerp(-.05,.7,s.on('You can live',.5,.1)),brow:lerp(.6,-.1,s.on('You can live',.5)),browy:.5,lid:.12,mw:32}});
    // hai ngón tay nước đo "nửa mét", người tí hon ngồi giữa
    const gy=760;tayNuoc(300,1200,330,960,560,gy-66+n*.4,120,48,{seed:1});tayNuoc(420,1250,520,1060,640,gy+78-n*.4,120,48,{seed:4});g.save();fade(.9*clamp(1-(s.t-s.at('So you type')+.6)/.25));line(760,gy-56+n*.4,760,gy+66-n*.4,'#ffffff',7);line(738,gy-56+n*.4,782,gy-56+n*.4,'#ffffff',7);line(738,gy+66-n*.4,782,gy+66-n*.4,'#ffffff',7);text(880,gy+6,'0.5 m',64);g.restore();done()}
  if(c>0){g.save();g.translate(0,(1-c)*1090);g.beginPath();g.rect(0,0,W,H);g.clip();bg('#3b1470','#7c2f9c','#e2679f');for(let i=0;i<5;i++){g.save();fade(.12);dot(1250,560,i*200+160,'#ffd0ea');g.restore()}camera(960,lerp(560,540,k),lerp(1.06,1,k),.02);
    // cận bàn phím: phím trống bo tròn, ô nhập và nút gửi
    box(-200,610,2400,900,'#2c1250');box(-200,610,2400,12,'#8a4ab8');for(let r=0;r<3;r++)for(let i=0;i<11;i++){const x=-90+i*190+r*56,y=664+r*158,v=(floor(max(0,s.t)*5)%11===i&&r===(floor(max(0,s.t)*3)%3)&&k<=0)?1:0;box(x+4,y+12,164,132,'#160631',26);box(x,y+v*8,164,130,v?'#ffb3d0':'#5a2f92',26);box(x+10,y+8+v*8,144,16,v?'#ffffff88':'#ffffff1c',8)}
    box(210,404,1240,164,'#fff2f8',82);g.save();g.setLineDash([22,18]);g.beginPath();g.roundRect(226,420,1208,132,66);pen('#ff6fa3',6);g.restore();if(k<.6)text(300,488,'Okay.',88,{c:'#5a1d6e',align:'left'});if(k<=0&&frac(s.t*1.6)<.55)box(560,440,8,92,'#c2458f',4);
    const X=1620,Y=486,pr=bump(h,-.2,-.05,.15,.35);dot(X+5,Y+12,102,'#1b083a88');dot(X,Y+8*pr,100*(1-.06*pr),'#ff4f86');path(`M${X-42} ${Y-44+8*pr}L${X+58} ${Y+8*pr}L${X-42} ${Y+44+8*pr}L${X-20} ${Y+8*pr}Z`,'#ffffff');shock(X,Y,h,{r:420,c:'#ffffff',w:26});
    const lo=8*sin(s.t*5),fx=X+lerp(70,16,pr)+(1-pr)*lo,fy=Y+lerp(120,34,pr);tayNuoc(2160,1260,1940,1040,fx+62,fy+84,170,62,{tay:0,seed:6,giot:.6});line(fx+70,fy+96,fx,fy,'#3aa5f5',84);line(fx+52,fy+66,fx-6,fy-8,'#a9ecff',14);
    if(h>-.1)bong(lerp(560,900,outCubic((h+.1)/.6)),lerp(486,210,outCubic((h+.1)/.6)),'Okay.',{p:1,size:120,ben:1,r:-.04});done();g.restore()}vignette(.24)},
'lao-ngang'(s){const w=s.on('racing sideways',.6,.2),f=s.on('always falling',.7,.2),m=s.on('always missing',.6,.2);const sp=.55;khong(BANG.bac,{fx:560,fy:380,seed:91,dx:s.t*520,chom:0,lua:0});speedLines({n:26,c:'#dfe4ff',a:.35,sp:1.1,t:-s.t,len:260});
  const xa=inOut((s.t-1.2)/1.8),cu=s.on('always missing',1.1,.3,inOut);camera(lerp(lerp(790,960,xa),900,cu),lerp(lerp(390,540,xa),600,cu),lerp(lerp(1.95,1,xa),1.22,cu),lerp(.05,-.03,xa));
  // lưng Trái Đất cuộn bên dưới
  const C=[1060,1770],R=900;dat(C[0],C[1],R,{lon:s.t*.55,quang:.35,toc:0,nuoc:[-1.9,.05],ang:-2.0});
  // các cánh tay nước nhổm lên bắt hụt
  for(let i=0;i<4;i++){const q=frac(s.t*.27+i/4),x=lerp(2050,-150,q),up=bump(q,.18,.44,.52,.72)*(m>0||f>0?1:.55),y0=C[1]-sqrt(max(0,R*R-(x-C[0])**2));if(abs(x-C[0])<R*.98)tayNuoc(x+50,y0+80,x+70,y0-90*up,x-20,y0+30-215*up,74,30,{seed:i*4,giot:up})}
  const X=790+10*sin(s.t*3),Y=360+20*sin(s.t*1.3),r=205;if(w>0){g.save();g.setLineDash([26,20]);line(X+r+30,Y,2100,Y-20,'#ffffffaa',7);g.restore();arrow(X+r+20,Y,X+r+290,Y-4,'#ffd35e',22,w)}if(f>0){arrow(X,Y+r+8,X+6,Y+r+150,'#ff8fb0',22,f);g.save();fade(f);g.setLineDash([26,20]);g.beginPath();g.moveTo(X+r+24,Y+40);g.quadraticCurveTo(X+720,Y+70,2050,Y+470);pen('#a9ecff',9);g.restore()}
  trang(X,Y,r,{khan:{huong:PI-.06,bay:1,dai:2.1},rot:.05*sin(s.t*2),quang:.5,mx:.16,mat:{look:[.95,m>0?.5*bump(s.hit('always missing'),0,.3,1.1,1.5):0],lid:.36,smile:.6,brow:-.3,browy:.1}});if(w>0)kmTag('1 km/s',X+r+175,Y-86,w,{size:60});done();vignette(.28)},
'nam-ngay'(s){const st=s.on('just stopped',.35,.1),fl=s.at('hit you'),k=clamp((s.t-s.at('just stopped')-.45)/(s.at('That is not a visit')-s.at('just stopped')-.55)),fr=s.on('That is not a visit',.25,.1),ac=s.on('an accident',.35,.1);const kk=pow(k,2.4),R=lerp(105,600,kk)+(fr>0?6*sin(s.t*60)*(1-seg(s.hit('That is not a visit'),0,.6)):0),X=lerp(st>0?1180:lerp(760,1180,s.t/1.1),960,k),Y=lerp(260,560,kk);
  bg('#1c0b40','#6a2480','#ff7a88');for(let i=6;i>0;i--){g.save();fade(.1+.1*kk);dot(960,400,i*200,'#ff9ab0');g.restore()}stars({n:110,seed:77});if(k>0&&k<1)rays(X,Y,{n:20,a:.14*k,c:'#ffffff',sp:.02});camera(960,540,1+.04*kk,.02*sin(s.t*30)*kk*(1-fr));
  if(st>0&&st<1||(k<.1&&st>0))for(let i=0;i<5;i++)line(X+130+i*16,Y-60+i*30,X+190+i*22,Y-70+i*34,'#ffffff',7);
  trang(X,Y,R,{khan:{huong:k>0?-PI/2:lerp(PI,.1,st),bay:1,dai:k>0?1.3:1.7},toi:.35,quang:.6,rot:st*.12*(1-k),mat:{look:[fr>0?.75*sin(max(0,s.hit('That is not a visit')-.5)*2.2):0,lerp(.2,.9,k)*(1-.7*fr)],smile:fr>0?.35:-.15,open:fr>0?.0:.55*max(st*(1-k),k),brow:fr>0?1:.6,browy:.8,lid:st>0?0:.36,mw:fr>0?44:30,r:19+3*st}});
  // năm vạch ngày
  for(let i=0;i<5;i++){const on=k>i/5&&k>0;at(610+i*175,104,.02*(i-2));box(-66,-60,132,124,'#1c0b4066',18);box(-70,-66,132,124,on?'#fff2dc':'#ffffff33',18);box(-70,-66,132,32,on?'#ff4f86':'#ffffff44',12);if(on)text(-4,14,String(i+1),70,{c:'#5a1d6e'});done()}
  // mái nhà nhìn lên, dây phơi bay; Trái Đất dưới cùng giơ vợt
  hills(930,'#4a1a6a',{amp:40,seed:5,n:8});for(let i=0;i<13;i++){const w=140+40*rand(i),h=90+90*rand(i+4),x=-60+i*155;box(x,1080-h,w,h,i%2?'#3a1460':'#2f1052',4);poly([[x-10,1082-h],[x+w/2,1030-h],[x+w+10,1082-h]],i%3?'#5a2478':'#6a2a7c');box(x+30,1110-h,26,32,'#ffd873',3)}
  tayNuoc(-60,1180,120,900,lerp(330,395,k),lerp(900,790,k),100,40,{seed:3,nam:1});tayNuoc(1980,1180,1800,900,lerp(1590,1525,k),lerp(900,790,k),100,40,{seed:8,nam:1});g.save();const n0=[lerp(330,400,k),lerp(890,770,k)],n1=[lerp(1590,1520,k),n0[1]],sag=lerp(60,150,kk);for(let i=0;i<=14;i++){const p=quad(n0,[960,n0[1]+sag*2],n1,i/14);line(p[0],p[1],lerp(p[0],960,.12),p[1]+90,'#ffe3f099',5)}curve(n0[0],n0[1],960,n0[1]+sag*2,n1[0],n1[1],'#ffffff',12);curve(n0[0]+30,n0[1]+60,960,n0[1]+sag*2+80,n1[0]-30,n1[1]+60,'#ffe3f099',6);g.restore();
  done();if(ac>0){at(1650,330,.12,outBack(ac));poly([[0,-130],[140,110],[-140,110]],'#1c0b40');poly([[0,-104],[116,94],[-116,94]],'#ffd35e');box(-13,-40,26,76,'#1c0b40',10);dot(0,66,15,'#1c0b40');done()}if(fr>0){const q=clamp((s.hit('That is not a visit')-.3)/2.4),y=lerp(300,560,q);path(`M1330 ${y}q-34 52 0 78q34-26 0-78Z`,'#8fe0ff');dot(1322,y+52,7,'#ffffff')}vignette(.24)},
'an-gian'(s){const c=s.on('we cheat',.4,.2),u=s.on('We pull it closer',1.8,-.1,x=>x),L=s.on('one step',.5,.2),tr=s.on('real rules',.5,.2);khong(BANG.man,{fx:1100,fy:560,seed:101,dx:-s.t*8});camera(lerp(1300,960,inOut((s.t-1.6)/1.6)),lerp(520,540,inOut((s.t-1.6)/1.6)),lerp(1.45,1,inOut((s.t-1.6)/1.6)));
  const x0=300,x1=1660,Y=600,at0=f=>lerp(x0,x1,f),bk=floor(u*2.99),fk=u*2.99-bk,pos=u<=0?1:lerp([1,.9,.78][bk],[.9,.78,.7][bk],smooth(fk*2)),MX=at0(pos),r=112;
  // giá bàn tính: hai cột gỗ và sợi chỉ
  line(x0,Y+16,x1+160,Y+16,'#2a0c40',16);line(x0,Y,x1+160,Y,'#ff9ac866',26);line(x0,Y,x1+160,Y,'#ffe3f0',8);box(x1+130,Y-250,46,560,'#a0523f',14);box(x1+130,Y-250,16,560,'#d97f56',8);
  [[1,'1'],[.5,'1/2'],[1/3,'1/3'],[.25,'1/4']].forEach(([f,t],i)=>{const x=at0(f),k=i?s.on('one step',.4,.1-i*.22,outBack):clamp((.82-pos)/.06);line(x,Y-34,x,Y+34,i?mix('#8a4a9a','#ffd35e',k):'#ffe3f0',10);if(k>.05){at(x,Y+92,0,k);text(0,0,t,56,{c:'#ffd35e',qa:k>.9});done()}});
  dat(80,Y+30,330,{lon:.8,nuoc:[-.03,.08],mx:.42,my:-.1,quang:.45,ms:.86,mat:{look:[.95,-.05],smile:.5+.4*c,open:c*.25,brow:.2,browy:c}});
  const day=u>0&&u<1;trang(MX,Y-4,r,{khan:{huong:.15,bay:day?.8:.25,dai:1.2},rot:day?-.1:0,quang:.6,mat:{look:[day?1:-.4,day?.1:.3],lid:day?.1:.4,brow:day?.8:0,smile:day?-.3:.3,browy:day?.6:0,open:day?.2:0}});
  // gót ghì lại: tia lửa trên sợi chỉ
  if(day)for(let i=0;i<9;i++){const q=frac(s.t*3+i/9);dot(MX-r*.2-q*60+30*rand(i),Y-6-50*q*rand(i+3)-20*q,8*(1-q)+2,i%2?'#ffd35e':'#ffffff')}
  const dx=MX+r+118,dy=Y-30;dom(dx,dy,1.2,{dir:-1,look:[.8,c*.2],mood:-.35*c,smile:.9,open:tr*.4,glow:.5+.4*tr,lh:day||c>0?[ (dx-(MX+r*.8))/1.2,70]:[-86,40],rh:day||c>0?[(dx-(MX+r*.84))/1.2,24]:undefined});
  done();mayBong(1060,'#4a1550',{seed:23,r:130,sp:8,hi:'#a03c78'});vignette(.28)}
});

// ==== src/40-gan.js
// ===== D. 300.000 km, MỘT NỬA, và MỘT PHẦN BA =====
KZ.enter({'dep-qua':{type:'fade',len:.4,c:'#2a0c4e'},'lap-phuong':{type:'zoom',x:960,y:760,len:.8},'nho-bien':{type:'push',dir:'up',len:.55},'thuyen-pho':{type:'wipe',dir:'left',len:.6},'thang-ngan':{type:'iris',x:760,y:560,len:.7},'mot-phan-ba':{type:'wipe',dir:'up',len:.7}});
// khối nước lập phương nhìn chéo; (i,j,k) ô lưới, cạnh a
function khoiNuoc(cx,cy,a,i,j,k,p,o={}){if(p<=0)return;const u=outBack(p),x=cx+(i-j)*a*.866,y=cy+(i+j)*a*.5-k*a-(1-u)*220,h=a*.965,v=o.t||T;g.save();fade(p*3);const w=6*sin(v*3+i+j*2);
  poly([[x,y-h],[x+h*.866,y-h*.5],[x,y],[x-h*.866,y-h*.5]],'#a9f0ff');poly([[x-h*.866,y-h*.5],[x,y],[x,y+h],[x-h*.866,y+h*.5]],'#38a8f0');poly([[x+h*.866,y-h*.5],[x,y],[x,y+h],[x+h*.866,y+h*.5]],'#1b78cf');
  curve(x-h*.55,y-h*.5,x,y-h*.62+w,x+h*.55,y-h*.5,'#ffffff',6);g.beginPath();g.moveTo(x,y);g.lineTo(x,y+h);g.moveTo(x-h*.866,y-h*.5);g.lineTo(x,y);g.lineTo(x+h*.866,y-h*.5);pen('#dffaff',5);dot(x-h*.45,y+h*.12,7,'#a9ecff');dot(x-h*.3,y+h*.42,11,'#a9ecff');dot(x+h*.5,y+h*.3,8,'#6fc3f5');g.restore()}
KZ.film({
'quan-ca-phe'(s){const d=s.on('the tide is twice',1.6,.2,inOut),c=s.on('the first row',.8,.2),y=lerp(985,800,d)+8*sin(s.t*2);bg('#1c1048');box(-300,-300,2600,1300,vgrad(-50,820,'#1a1148','#4b2380','#d0609c'));stars({n:90,seed:15});camera(lerp(880,1000,s.p),lerp(470,540,s.on('In the bay',1,.4,inOut)),lerp(1.16,1.02,s.on('In the bay',1,.4,inOut)));
  const M=[1330,300];trang(M[0],M[1],190,{quang:.9,toi:.2});for(let i=0;i<4;i++){g.save();fade(.1);dot(M[0],M[1],280+i*110,'#ffe0f0');g.restore()}hills(700,'#3d2470',{amp:40,seed:3,n:7,base:1300});
  // mặt biển xa và vệt trăng
  water(735,vgrad(735,1100,'#4f6ad0','#2c3f9c','#1c2a78'),{amp:6,line:'#b9c8ff'});for(let i=0;i<9;i++){const w=(300-18*i)*(.6+.4*sin(s.t*2+i*1.7));box(M[0]-w/2+16*sin(s.t+i),750+i*17,w,8,'#ffe9f6bb',4)}thuyen(905,770+6*sin(s.t*1.5),.5,{den:1});
  // sàn quán: cột, mái sọc, dây đèn
  box(-300,900,2600,500,'#6b3a5e');for(let i=0;i<24;i++)box(-260+i*108,900,5,300,'#50294a');for(let i=0;i<15;i++)path(`M${-180+i*150} -60h150v120q-75 80-150 0Z`,i%2?'#fff0e2':'#ff5f7a');for(const X of[90,1830]){box(X,-60,46,1100,'#8a4a68',6);box(X,-60,14,1100,'#b56a80',6)}
  for(let k=0;k<2;k++){curve(100+k*870,150,540+k*870,300,970+k*870,150,'#2a1040',5);for(let i=1;i<8;i++){const p=quad([100+k*870,150],[540+k*870,300],[970+k*870,150],i/8);glow(p[0],p[1]+20,54,'#ffd35e',.6);dot(p[0],p[1]+20,13,i%2?'#ffe9a0':'#ffb0c8')}}
  const ghe=(x,yy,r,c)=>{at(x,yy,r);box(-46,-74,92,16,c,7);line(-38,-60,-44,20,c,11);line(38,-60,44,20,c,11);line(-42,-74,-52,-170,c,12);line(30,-74,24,-170,c,12);for(const h of[-160,-126])box(-54,h,82,15,c,6);done()};const ban=(x,yy,r)=>{at(x,yy,r);line(0,20,0,-104,'#fff0e2',12);box(-40,12,80,12,'#fff0e2',5);box(-88,-116,176,18,'#fff0e2',8);path('M-20-116v-34h36v34Z','#ff8fb0');dot(24,-134,10,'#ff8fb0');dot(-2,-160,9,'#ffd35e');done()};
  // người phục vụ lội nước, giơ khay
  const wx=lerp(1680,1400,s.p);
  folk(2,300,935,1.12,{pose:'stand',look:[.6,c*.4],mood:c*.6,open:c*.3,smile:.4,rh:[66,-160+6*sin(s.t*2)],hold(){path('M-16-34h32l-5 34h-22Z','#fff0e2')}});
  g.save();g.translate(0,0);folk(1,wx,955,1.22,{pose:'walk',dir:-1,sp:.55,look:[.4,.3],smile:.4,mood:.5,c:{top:'#fff0e2',leg:'#2a1a5e'},rh:[112,-128],hold(){g.translate(26,0);box(-62,-12,124,12,'#ffd35e',6);path('M-40-14h30v-26h-30Z','#ffffff');path('M10-14h30v-34h-30Z','#ff8fb0')}});g.restore();
  const X0=(i,x)=>x+c*(60+90*i)*sin(s.t*.5+i)+c*30*max(0,i),up=(yB)=>min(yB,y+70);
  ban(560,up(948),c*.12*sin(s.t*1.8));ghe(X0(1,740),up(956)+6*sin(s.t*2),c*.35*sin(s.t*1.4+1),'#ffc53d');ghe(X0(0,486),up(960)+6*sin(s.t*2.3),-c*.3*sin(s.t*1.2),'#ff6a7f');ban(1010,up(952)+4*sin(s.t),-.1*c*sin(s.t*1.6));ghe(X0(2,1130),up(966),c*.4*sin(s.t*1.3+2),'#4fc9b8');
  // nước tràn sàn
  g.save();fade(.78);water(y+44,vgrad(y,1100,'#4a63cc','#2a3a98','#1a2470'),{amp:11,line:'#cfe0ff',t:s.t*1.4});g.restore();
  if(c>0){at(lerp(1560,1720,c)+20*sin(s.t),y+62+8*sin(s.t*2),.15*sin(s.t*1.4),c);for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,-60);g.arc(0,-6,150,PI+i*PI/6,PI+(i+1)*PI/6);g.closePath();fill(i%2?'#fff0e2':'#ff5f7a')}line(0,-150,0,-176,'#fff0e2',9);done();fish(lerp(1500,900,frac(s.t*.12)),y+170,.9,{dir:-1});fish(lerp(300,900,frac(s.t*.1+.3)),y+210,.7,{c:'#7fe0c2',f:'#ffd35e'})}done();vignette(.28)},
'lap-phuong'(s){const h2=s.on('twice as close',.7,.1,inOut),k1=s.on('It doubles',.5,.12,x=>x),k2=s.on('and doubles',.5,.12,x=>x),k3=s.on('and doubles again',.5,.12,x=>x),n=k3>0?8:k2>0?4:k1>0?2:1,ld=[k1,k2,k3].reduce((a,b)=>a+outBack(b),0);
  bg('#0a5a72','#0f8a92','#4fd0b8');camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(s.t/2)));
  // mặt biển nhìn chéo: gợn vảy
  for(let r=0;r<13;r++)for(let i=0;i<15;i++){const x=-100+i*150+(r%2)*75+12*sin(s.t+r),y=40+r*88;g.save();fade(.22+.12*sin(s.t*1.6+i+r*2));curve(x-34,y,x,y-20,x+34,y,'#b8fff0',6);g.restore()}
  // bè gỗ chìm dần
  const cx=900,cy=640+ld*26+6*sin(s.t*1.8),a=128,ch=smooth(ld/3);softShadow(cx,cy+210,560,150,.35);
  at(cx,cy+88);for(let i=0;i<7;i++){const u=-3+i,X=u*76*.866*1.55,Y=u*76*.5*1.55;poly([[X-430*.866,Y+430*.5-0],[X-430*.866+70,Y+430*.5+40],[X+430*.866+70,Y-430*.5+40],[X+430*.866,Y-430*.5]],i%2?'#d99a5c':'#c2824a');poly([[X-430*.866,Y+430*.5],[X-430*.866+70,Y+430*.5+40],[X-430*.866+70,Y+430*.5+70],[X-430*.866,Y+430*.5+30]],'#8a5230')}done();
  g.save();fade(.62*ch);oval(cx+20,cy+110,lerp(300,640,ch),lerp(100,265,ch),'#0f8a92');g.restore();for(let i=0;i<3;i++){const q=frac(s.t*.4+i/3);g.save();fade((1-q)*.6);g.beginPath();g.ellipse(cx+20,cy+120,430+q*330,190+q*150,0,0,TAU);pen('#dffff6',6);g.restore()}
  // 2 x 2 x 2 khối: vẽ từ sau ra trước, dưới lên trên
  const O=[[0,0,0,1],[1,0,0,k1],[0,1,0,k2],[1,1,0,clamp(k2*1.4-.4)],[0,0,1,k3],[1,0,1,clamp(k3*1.5-.2)],[0,1,1,clamp(k3*1.6-.35)],[1,1,1,clamp(k3*1.7-.5)]];for(const k of[0,1])for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const q=O.find(o=>o[0]===i&&o[1]===j&&o[2]===k);khoiNuoc(cx,cy-30,a,i,j,k,q[3])}
  // Mặt Trăng tiến lại một nửa ở góc trên
  const ex=1220,ey=170,mx=lerp(1780,1500,h2);line(ex,ey,1780,ey,'#dffff655',7);g.save();g.setLineDash([12,14]);line(ex+70,ey,mx-34,ey,'#ffffff',7);g.restore();ring(1780,ey,34,'#ffffff77',5);dat(ex,ey,62,{toc:0,quang:0,lon:.2,nuoc:[0,.05+.14*ld]});trang(mx,ey,34,{quang:.6,toi:.3});if(h2>0&&k1<=0)text(1500,ey+84,'1/2',58,{c:'#ffffff'});
  at(300,250,-.05,1+.18*bump(max(s.hit('It doubles')+.1,0)%99,0,.12,.2,.5));text(0,0,'×'+n,210,{c:'#ffffff',w:900});done();
  const dy=700+ld*22+8*sin(s.t*2);dom(1560,dy,1.35,{dir:-1,look:[.6,-.2],smile:lerp(.9,-.1,ch),mood:.7*ch,open:ch*.4,glow:.7,lh:[90,-40-30*sin(s.t*3)]});done();vignette(.24)},
'nho-bien'(s){const b=s.on('I miss your',.5,.12),u=s.on('And your oceans',max(1.5,s.d-s.at('And your oceans')-.7),0,smooth),x=s.on('embarrassing',.5,.1),h=s.hit('get up');bg('#2a0f52','#6b2a8e','#e8689e');for(let i=5;i>0;i--){g.save();fade(.1);dot(960,170,i*210+16*sin(s.t+i),'#ffc0dc');g.restore()}stars({n:100,seed:133});camera(960,lerp(570,540,u),lerp(1.05,1,u),.015*sin(s.t));
  const M=[960,205+8*sin(s.t*1.6)],r=165;trang(M[0],M[1],r,{khan:{huong:.2,bay:.4,dai:1.4},quang:.9,ang:2.2,toi:.35,mat:{look:[.1,.95],lid:.3,smile:.9,brow:-.1,blush:1}});
  const E=[960,1130],R=520,n=14*sin(s.t*3);
  // biển đứng dậy: bốn cánh tay nước lớn vươn lên
  if(u>0||b>0)for(const[i,x0,cx,x1,y1]of[[0,560,430,700,330],[1,1360,1500,1220,330],[2,720,560,820,430],[3,1210,1370,1105,430]]){const y0=E[1]-sqrt(max(0,R*R-(x0-E[0])**2))+70,k=.12+.88*u;tayNuoc(x0,y0,lerp(x0,cx,k),lerp(y0-60,600,k),lerp(x0,x1,k)+n*(i%2?1:-1),lerp(y0-90,y1,k)+10*sin(s.t*4+i),lerp(60,92,k),lerp(26,46,k),{seed:i*7,xoe:1.2,giot:u,c:i<2?'#2f97ea':'#4ab6ff'})}
  dat(E[0],E[1],R,{nuoc:[-PI/2,.05+.1*u],lon:-1.5+.02*s.t,my:-.58,rung:x*(h<.6?1:0),quang:.4,hat:[-PI/2,'#ffb0d8',.5],mat:{look:[u>.2?.9*sin(s.t*2.6):0,lerp(-.9,-.5,u)],blush:.6+1.5*x,brow:.3+.7*x,browy:.4+.5*u,open:.45*u,smile:lerp(.6,-.05,x),lid:.03,mw:34}});
  // hai tay đất liền túm lại
  if(u>.3)for(const d of[-1,1]){const k=smooth((u-.3)/.5),q=26*sin(s.t*9)*d;limb(960+d*430,1010,960+d*lerp(420,318,k)+q,lerp(900,640,k),230,230,-d,'#2f9e6a',64);const hx=960+d*lerp(420,318,k)+q,hy=lerp(900,640,k);dot(hx,hy,44,'#4cc987');for(let i=0;i<4;i++)line(hx-d*10,hy-26+i*18,hx-d*56,hy-32+i*20,'#4cc987',19)}
  if(b>0)bong(425,250,'I miss your oceans',{p:b*(1-0*u),size:66,ben:1,r:-.05});done();vignette(.24)},
'thuyen-pho'(s){const k=s.on('and dinner',.6,.3,inOut);
  const trua=()=>{const muc=-230;vinhBun(s)},toi=()=>phoDem(s);
  if(k<1)trua();if(k>0){g.save();g.beginPath();const x=lerp(2300,-500,k);poly2([[x,0],[W+500,0],[W+500,H],[x-240,H]]);g.clip();toi();g.restore();if(k<1){line(x,-10,x-240,H+10,'#fff4e6',22)}}vignette(.2)},
'mot-ti-nguoi'(s){const p=s.on('They start',1.2,.3),q=clamp((s.t-s.at('high tide')+.6)/(s.d-s.at('high tide')+.2)),ls=s.on('About one billion',.6,.1);boDem(s,p,q);vignette(.36)},
'thang-ngan'(s){const c=s.on('The closer',1.8,.1,inOut),f=s.on('One trip',.7,.3),r10=s.on('One trip',2.1,.1,x=>x),C=[700,560];khong(BANG.man,{fx:C[0],fy:C[1],seed:141,lua:0});camera(lerp(780,960,smooth(s.t/2)),540,lerp(1.14,1,smooth(s.t/2)));
  const A=lerp(480,240,c),w0=.75,ph=-1.2+w0*s.t+(s.t>s.at('The closer')?1.55*max(0,s.t-s.at('The closer')-.4)*1:0);g.save();fade(.55);g.setLineDash([8,22]);ring(C[0],C[1],480,'#ffb0c8',5);g.restore();ring(C[0],C[1],A,'#ffd8e6',7);if(c>.95)ring(C[0],C[1],A,'#ffffff55',22);
  dat(C[0],C[1],128,{cuc:1,lon:s.t*1.6,nuoc:[ph,.08+.26*c],toc:0,quang:.6,ang:-2.6});const mx=C[0]+cos(ph)*A,my=C[1]+sin(ph)*A;for(let i=0;i<20;i++){const u=ph-i*(.035+.03*c);g.save();fade(.4*(1-i/20));dot(C[0]+cos(u)*A,C[1]+sin(u)*A,42*(1-i/22),i%2?'#ff9ac0':'#ffe3f0');g.restore()}
  trang(mx,my,58,{khan:{huong:ph-PI/2,bay:1,dai:1.9},quang:.7,ang:-2.6,mat:{look:[-sin(ph),cos(ph)],smile:.6,lid:.2,brow:-.3,r:20,gap:36}});
  // tờ lịch trăng: 27 ô, mỗi ô một pha; rồi rụng còn mười
  const lx=1300,ly=196,cw=92;box(lx-34+10,ly-60+14,cw*5+70,cw*6+96,'#14062a66',26);box(lx-34,ly-60,cw*5+70,cw*6+96,'#fff2e6',26);box(lx-34,ly-60,cw*5+70,54,'#ff4f86',20);for(let i=0;i<6;i++){box(lx+18+i*78,ly-82,14,48,'#5a1d50',7)}
  const roi=i=>r10<=0?0:clamp((r10*3.0-(27-i)*.085));for(let i=0;i<27;i++){const k=i>=10?roi(i):0,x=lx+(i%5)*cw+cw/2,y=ly+48+floor(i/5)*cw;const X=x+k*60*sin(i*3+s.t*3),Y=y+k*k*1100;if(Y>1200)continue;at(X,Y,k*(rand(i)-.5)*4);box(-40,-40,80,80,i<10&&f>0?mix('#ffe3ee','#ffd35e',f):'#ffe3ee',12);const u=i/27,R=28;dot(0,0,R,'#4a2a6e');clip(()=>g.arc(0,0,R,0,TAU),()=>{const v=cos(u*TAU);g.beginPath();if(u<.5){g.arc(0,0,R,-PI/2,PI/2);g.ellipse(0,0,abs(v)*R,R,0,PI/2,-PI/2,v>0)}else{g.arc(0,0,R,PI/2,-PI/2);g.ellipse(0,0,abs(v)*R,R,0,-PI/2,PI/2,v>0)}fill('#f6e9ff')});done()}
  if(r10>.75){at(lx+230,ly+410,-.05,outBack((r10-.75)*4));text(0,0,'< 10 days',88,{c:'#c2264f',w:900,qa:r10>.93});done()}done();vignette(.28)},
'mot-phan-ba'(s){const a=s.on('Three times three',.6,.15),b=s.on('times three times three',.6,-.2),c=s.on('Twenty-seven',.7,.2),v=[0,.33,.66,1],up=a*.22+b*.3+c*.48;
  bg('#021a34','#064a6e','#1390a8');const ys=lerp(560,150,up)+8*sin(s.t*2);camera(960,540,lerp(1.08,1,smooth(s.t/2)),.012*sin(s.t*.8));
  // trên mặt nước: trời hoàng hôn và Mặt Trăng gấp ba
  box(-200,-300,2400,ys+330,vgrad(-100,560,'#24105a','#a0387e','#ffa07a'));const mx=1180,R=230,my=lerp(300,95,up);trang(mx,my,R,{khan:{huong:.3,bay:.5},quang:.8,ang:2.2,toi:.3,mat:{look:[-.3,.9],smile:.6,lid:.32,brow:-.2}});
  // nước: mặt dưới sóng, trăng méo
  g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=30;i++)g.lineTo(-200+i*78,ys+15*sin(i*.8+s.t*2)+9*sin(i*1.7-s.t*1.5));g.lineTo(2200,1400);g.closePath();const nuoc=vgrad(ys,1150,'#1fa0b8','#0b5f88','#052c52');fill(nuoc);
  g.save();g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=30;i++)g.lineTo(-200+i*78,ys+15*sin(i*.8+s.t*2)+9*sin(i*1.7-s.t*1.5));g.lineTo(2200,1400);g.clip();for(let i=0;i<11;i++){const w=R*2*(1-.05*i)*(.75+.25*sin(s.t*2.2+i*1.3));box(mx-w/2+26*sin(s.t*1.7+i),ys+26+i*30,w,17,i%2?'#ffe3f077':'#bff6ff66',9)}lightShafts({n:6,c:'#bff6ff',a:.16,y:ys-20,h:900});g.restore();
  g.beginPath();for(let i=0;i<=30;i++)g.lineTo(-200+i*78,ys+15*sin(i*.8+s.t*2)+9*sin(i*1.7-s.t*1.5));pen('#d6fbff',9);
  // cột mốc dưới biển: ba nấc 3, 9, 27
  const cx=430;box(cx-24,60,48,1100,'#ffe9d8',10);box(cx+8,60,16,1100,'#d9a8b0',6);for(let i=0;i<30;i++)box(cx-24,80+i*36,i%3?22:48,7,'#c9385a');[[a,'3',500],[b,'9',385],[c,'27',190]].forEach(([k,t,y],i)=>{if(k<=0)return;at(cx+(i===2?200:150),y,-.04,outBack(k));box(-[70,70,140][i],-[52,56,88][i],[140,140,280][i],[104,112,176][i],['#ff8fb0','#ff5f8f','#e8264f'][i],18);text(0,4,'×'+t,[66,74,132][i],{w:900,qa:k>.7});done()});
  // rong đung đưa, đàn cá bị cuốn theo vòng
  for(let i=0;i<13;i++){const x=-40+i*165,h=190+150*rand(i+3);g.beginPath();g.moveTo(x-18,1120);const sw=lerp(40,170,up)*sin(s.t*1.3+i*.4);g.bezierCurveTo(x-30,1120-h*.4,x+sw*.4,1120-h*.6,x+sw,1120-h);g.bezierCurveTo(x+sw*.4+26,1120-h*.55,x+26,1120-h*.35,x+22,1120);fill(['#0f7a78','#0a5a6a','#1a9a86'][i%3])}
  for(let i=0;i<17;i++){const u=s.t*(.5+.5*up)+i*.31,rx=300+90*rand(i),ry=110+50*rand(i+4),x=1180+cos(u)*rx,y=lerp(830,720,up)+sin(u)*ry;fish(x,y,.34+.24*rand(i+9),{dir:-sin(u)>0?1:-1,c:['#ff8a5a','#ffd35e','#ff7aa8'][i%3],f:'#fff0d8',seed:i})}
  hills(1040,'#032038',{amp:36,seed:18,n:9,base:1400});bubbles(16,{c:'#d6fbff',sp:.1});done();vignette(.32)}
});
// buổi trưa: vịnh cạn, thuyền nằm nghiêng trên bùn
function vinhBun(s){const q=s.t;camera(1330,790,1.62+.04*q);vinh({gio:'trua',muc:-150,boat:0,dai:1,troi(){sun(1500,560,54,{halo:2.4})},ve(t){if(t!=='nuoc')return;g.beginPath();g.moveTo(400,1300);g.lineTo(400,880);g.bezierCurveTo(900,850,1300,900,1640,880);g.bezierCurveTo(1900,870,2100,930,2400,1000);g.lineTo(2400,1300);g.closePath();fill('#8a5a4a')}});
  g.beginPath();g.moveTo(600,1300);g.lineTo(600,930);g.bezierCurveTo(950,890,1300,960,1700,915);g.bezierCurveTo(1900,900,2100,950,2400,1000);g.lineTo(2400,1300);g.closePath();fill('#a87058');for(let i=0;i<16;i++){const x=720+rand(i+2)*1300,y=950+rand(i+6)*150,w=40+90*rand(i);oval(x,y,w,w*.15,i%3?'#8a5a4a':'#58b8b0');if(i%3===0)oval(x-w*.2,y-3,w*.4,w*.04,'#c8fff0')}
  softShadow(1375,952,210,22,.5);thuyen(1375,935,1.15,{rot:.24+.01*sin(q*3)});
  // cua đi ngang qua, giơ càng
  const cx=lerp(1010,1180,clamp(q/4)),cy=985;at(cx,cy,0,.9);for(const d of[-1,1])for(let i=0;i<3;i++)line(d*26,-10,d*(56+6*sin(q*16+i*2)),14+i*2,'#d9402f',8);for(const d of[-1,1]){limb(d*30,-22,d*62,-62-8*sin(q*6+d),34,34,d,'#d9402f',10);dot(d*62,-68-8*sin(q*6+d),16,'#ff5f4a')}oval(0,-18,46,30,'#ff5f4a');eyes(0,-44,9,{gap:3});done();folk(0,1130,794,.46,{look:[.6,.9],smile:-.1,mood:.6,rh:[40,-100]});folk(3,1060,794,.46,{look:[.8,.8],smile:.3});done()}
// buổi tối: nước giữa phố, thuyền ngang cửa sổ tầng hai
function phoDem(s){const h=max(0,s.t-s.at('and dinner')),y=700+8*sin(s.t*2);bg('#1a1148');box(-300,-300,2600,1200,vgrad(-60,760,'#1a1148','#5a2888','#e06a9c'));stars({n:70,seed:61});camera(960,540,lerp(1.1,1.0,smooth(h/2)));trang(960,210,150,{quang:.9,toi:.2});
  const P=GIO.dem;for(let i=0;i<5;i++)nha(560+i*165,760,150,250+90*rand(i+2),i+2,P,1);
  // hai dãy nhà phối cảnh hai bên
  for(const d of[-1,1]){const X=q=>960+d*q;const M=(a,b,h1,h2,c)=>{poly([[X(a),760-h1],[X(b),760-h2],[X(b),1200],[X(a),1200]],c);poly([[X(a)-0,760-h1-20],[X(b),760-h2-34],[X(b),760-h2+20],[X(a),760-h1+16]],dark(c,.4))};M(420,640,330,440,d<0?'#a5608c':'#5a6cb8');M(640,1100,520,800,d<0?'#6a4aa0':'#a04f7c');
    for(const[a,w,hh]of[[455,60,96],[545,66,110],[690,96,150],[850,110,176]])for(const lv of[0,1]){const yy=(lv?y-300-(a-420)*.42:y-110-(a-420)*.08);const on=(a+lv)%4!==1;box(X(a+w/2)-w/2-8,yy-8,w+16,hh+16,'#ffffffbb',6);box(X(a+w/2)-w/2,yy,w,hh,on?'#ffe07a':'#3a2468',4);line(X(a+w/2),yy,X(a+w/2),yy+hh,'#ffffff99',5);if(on)glow(X(a+w/2),yy+hh/2,130,'#ffd35e',.3)}}
  for(let i=0;i<3;i++){curve(310,210+i*70,960,330+i*80,1610,210+i*70,'#2a1040',5);for(let k=1;k<9;k++){const p=quad([310,210+i*70],[960,330+i*80],[1610,210+i*70],k/9);if((k+i)%2)poly([[p[0]-22,p[1]],[p[0]+22,p[1]],[p[0],p[1]+44]],['#ff8fb0','#ffd35e','#7fe0c2'][(k+i)%3])}}
  // đèn đường chỉ còn chụp đèn nhô lên
  for(const X of[600,1330]){line(X,y+60,X,y-120,'#2a1040',14);path(`M${X-34} ${y-116}h68l-16-40h-36Z`,'#2a1040');dot(X,y-112,20,'#fff0a0');glow(X,y-110,170,'#ffd35e',.7)}
  // người mở cửa sổ đưa đĩa mì ra thuyền
  const N=P=>P;water(y,vgrad(y,1100,'#4a63cc','#2a3a98','#161f66'),{amp:9,line:'#cfe0ff'});for(let i=0;i<8;i++){const w=(230-16*i)*(.6+.4*sin(s.t*2+i*1.7));box(960-w/2+14*sin(s.t+i),y+30+i*24,w,9,'#ffe9f6aa',5)}
  thuyen(lerp(1180,985,outCubic(h/3)),y+36+7*sin(s.t*1.9),1.65,{den:1,rot:.04*sin(s.t*1.5)});
  const ax=lerp(260,560,smooth((h-.6)/1.0)),ay=y-74;box(40,y-250,250,290,'#ffffffcc',8);box(54,y-236,222,262,'#ffe07a',4);clip(()=>g.rect(54,y-250,222,276),()=>folk(3,165,y+96,1.25,{look:[.9,.1],smile:.9,open:.3}));limb(212,y-20,ax,ay,190,190,-1,'#f2557c',34);dot(ax,ay,20,'#8b5148');oval(ax+34,ay-10,74,15,'#ffffff');for(let i=0;i<5;i++)curve(ax-4+i*16,ay-16,ax+6+i*14,ay-48-8*(i%2),ax+22+i*14,ay-16,'#ffd35e',9);dot(ax+40,ay-40,12,'#ff5f4a');box(30,y+22,290,26,'#5a2560',6);
  for(let i=0;i<2;i++){const q=frac(s.t*.5+i/2);g.save();fade((1-q)*.6);curve(ax+24+i*22,ay-60-q*50,ax+44+i*22,ay-84-q*50,ax+26+i*22,ay-108-q*50,'#ffffff',6);g.restore()}
  g.save();fade(.6);water(y+70,vgrad(y,1100,'#4a63cc','#2a3a98','#161f66'),{amp:10,line:'#cfe0ff',t:s.t*1.3+2});g.restore();done()}
// bờ biển đêm nhìn chéo từ trên cao: cửa sổ tắt dần sát nước, dòng đèn đi lên đồi
function boDem(s,p,q){const bo=(x,o=0)=>690+o+70*sin(x*.0042+1)+42*sin(x*.011)+(-(x-960)*.12);bg('#1d1a4e');camera(960,lerp(600,500,smooth(s.p)),lerp(1.12,1.0,smooth(s.p)));
  const vung=(o,c)=>{g.beginPath();g.moveTo(-300,-400);g.lineTo(-300,bo(-300,o));for(let x=-300;x<=2300;x+=40)g.lineTo(x,bo(x,o));g.lineTo(2300,-400);g.closePath();fill(c)};bg('#16235e');for(let r=0;r<9;r++)for(let i=0;i<14;i++){const x=-80+i*160+(r%2)*80+10*sin(s.t+r),y=700+r*66;g.save();fade(.28);curve(x-30,y,x,y-14,x+30,y,'#8fa8ff',5);g.restore()}
  vung(26+8*sin(s.t*1.3),'#c8d4ff55');vung(0,'#6b4a78');vung(-34,'#4a4a86');vung(-190,'#3d3f78');vung(-400,'#33336a');vung(-600,'#2a285a');
  // đường ngoằn ngoèo lên đồi
  const L=[[[250,730],[420,560],[180,420],[520,240],[330,60],[420,-120]],[[900,585],[790,480],[1080,400],[900,220],[1100,40],[1010,-120]],[[1600,580],[1450,420],[1720,300],[1500,130],[1660,-30],[1600,-160]]];
  const diem=(D,k)=>{const n=D.length-1,u=clamp(k)*n,i=min(n-1,floor(u)),f=u-i,A=D[max(0,i-1)],B=D[i],C=D[i+1],E=D[min(n,i+2)],h=(a,b,c,d)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);return[h(A[0],B[0],C[0],E[0]),h(A[1],B[1],C[1],E[1])]};
  for(const D of L){g.beginPath();for(let i=0;i<=60;i++){const c=diem(D,i/60);i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1])}pen('#8a7ab0',30);pen('#a598c8',22)}
  // nhà: mái nhìn chéo; càng gần nước đèn càng tắt sớm
  for(let i=0;i<118;i++){const x=-60+rand(i+1)*2040,kc=30+pow(rand(i+7),1.25)*560,y=bo(x)-kc-20;if(L.some(D=>{for(let j=0;j<=24;j++){const c=diem(D,j/24);if(abs(c[0]-x)<54&&abs(c[1]-y)<40)return 1}return 0}))continue;const w=34+22*rand(i+3),h=26+16*rand(i+4),tat=q>(kc-20)/420+.1*rand(i),on=!tat;box(x-w/2+6,y-h+10,w,h+10,'#14123f66',3);box(x-w/2,y-h,w,h,i%3?'#8a5a92':'#7566a8',3);poly([[x-w/2-6,y-h+2],[x-w*.2,y-h-22],[x+w*.42,y-h-22],[x+w/2+6,y-h+2]],['#c2566e','#a04a7e','#d9785e'][i%3]);for(const d of[-1,1])box(x+d*w*.22-5,y-h+9,10,13,on?'#ffdf80':'#332a63',2);if(on)glow(x,y-h+16,44,'#ffc95e',.42)}
  for(let i=0;i<34;i++){const x=rand(i+40)*2000-40,y=bo(x)-120-rand(i+50)*560;dot(x,y,17,'#2f5a76');dot(x-4,y-6,12,'#417a86')}
  // dòng người mang đèn: từng cặp đốm sáng nối nhau
  L.forEach((D,j)=>{for(let i=0;i<46;i++){const k=(p>0?p*.12:0)+(q*1.05)-.028*i+.16+.04*rand(i+j);if(k<0||k>1)continue;const c=diem(D,k),o=7*sin(i*3);const X=c[0]+o,Y=c[1]+4*sin(s.t*5+i);glow(X,Y,34,'#ffcf6a',.75);dot(X,Y+7,7,'#2a1c4e');dot(X,Y,6.5,'#fff0b8')}});
  // nước ăn vào từng nấc
  const w=60*max(q,.55*smooth(s.t/2.5));g.save();fade(.85);g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=40)g.lineTo(x,bo(x,8-w*1.4)+7*sin(x*.02+s.t*2));g.lineTo(2300,1500);g.closePath();fill('#2a3f9ccc');g.restore();g.beginPath();for(let x=-300;x<=2300;x+=40)g.lineTo(x,bo(x,8-w*1.4)+7*sin(x*.02+s.t*2));pen('#dfe6ff',6);thuyen(1290,850-w*.7+5*sin(s.t*1.5),.34,{den:1});done()}

// ==== src/45-doi-goc.js
// ===== NĂM CẢNH ĐỔI GÓC MÁY (góp ý lượt 1): va-cham thêm pha sau, moi-thang lệch tâm, keo-dan / dep-qua / mot-nua mỗi cảnh một góc =====
// lưng Mặt Trăng: không mặt, có khăn, dùng làm tiền cảnh khi nhìn qua vai nó
function lungTrang(x,y,R,o={}){const {huong=.4,bay=.4,dai=1.2,rot=0,ang=-1.2}=o;trang(x,y,R,{khan:{huong,bay,dai},rot,quang:.35,toi:.8,ang,ro:1})}
KZ.film({
'va-cham'(s){const h=s.hit('slow down')+.1,k=clamp(s.t/max(.4,s.at('slow down')-.1)),b=h>0,E=[760,650],R=330,U=-.62;const sh=b?46*exp(-h*1.7):6*k,[sx,sy]=shake(sh),k2=inOut((h-.75)/1.25),hs=max(0,h-.75);
  khong(['#3a0a2a','#7a1a3a','#e0503a','#ffd070'],{fx:1010,fy:440,seed:12,chom:0});camera(lerp(960,E[0]+60,k2)+sx,lerp(540,E[1]-40,k2)+sy,(lerp(1.05,1.0,k)+(b?.12*exp(-h*2.2):0))*lerp(1,.62,k2),b?.03*exp(-h)*sin(h*30)+.16*k2:0);
  if(!b){const d=lerp(560,1,pow(k,2.2)),tx=E[0]+cos(U)*(R+205+d),ty=E[1]+sin(U)*(R+205+d),ep=smooth((k-.86)/.14);speedLines({n:26,c:'#ffd9a0',a:.5,sp:3,ang:PI+U,t:s.t});datTre(E[0],E[1],R,{rot:.3,nong:.8,ang:U,mx:.18,my:-.12,mat:{look:[.9,-.7],open:.6*k,brow:1,browy:1.3,smile:-.1,gap:37,r:21}});for(let i=0;i<8;i++){g.save();fade(.16);dot(tx+cos(U)*i*70,ty+sin(U)*i*70,205*(1-i*.06),'#c79aff');g.restore()}theia(tx,ty,205,{rot:-.1,sx:1-.1*ep,mat:{look:[-.9,.6],brow:-1,smile:-.2,lid:.2}})}
  else{const q=outCubic(h/2.2),P=[E[0]+cos(U)*R*.9,E[1]+sin(U)*R*.9];rays(P[0],P[1],{n:18,a:.3*exp(-h*.8),c:'#fff0b0',sp:.06});
    for(let i=0;i<3;i++){const u=h-i*.16;if(u>0){g.save();fade(clamp(1.1-u*.62));ring(P[0],P[1],1250*outCubic(u/1.9)+20,['#ffffff','#ffd35e','#ff7a3d'][i],70*(1-outCubic(u/1.9))+6);g.restore()}}
    // pha 2: chất lỏng văng ra bị kéo cong lại thành những dải ôm quanh hành tinh. Nửa sau vẽ trước, nửa trước vẽ sau
    const dai=nua=>{if(k2<=0)return;for(let i=0;i<6;i++){const rr=R*(1.45+i*.3),n=44,L=TAU*(.30+.62*k2)*(1-.05*i),a0=U-.2+i*.16+hs*(1.5-.16*i);let P0=null;for(let j=0;j<=n;j++){const u=j/n,a=a0+L*(u-.12),r=lerp(R*.95,rr,smooth(u*3.2)),x=E[0]+cos(a)*r,y=E[1]+sin(a)*r*lerp(1,.52,k2),tr=sin(a)>0;if(P0&&tr===!!nua){g.save();fade(k2*(.35+.6*u));line(P0[0],P0[1],x,y,['#ffd35e','#ff8a2e','#e8432f','#ffb03d','#a82a4a','#ff7a5a'][i],lerp(46,9,u)*(1-.09*i));g.restore()}P0=[x,y]}}};dai(0);
    // cột vật chất văng hình hoa, tan đi khi các dải hình thành
    if(k2<1)for(let i=0;i<13;i++){const a=U+(i-6)*.23+.1*sin(i*4)+k2*.7,L=(430+420*rand(i+3))*q*(1-.045*abs(i-6))*(1-.55*k2);g.save();fade(1-k2);g.beginPath();const x=P[0]+cos(a)*L,y=P[1]+sin(a)*L+120*h*h*.12;g.moveTo(P[0]+sin(a)*90,P[1]-cos(a)*90);g.quadraticCurveTo(P[0]+cos(a)*L*.5+sin(a)*60,P[1]+sin(a)*L*.5-cos(a)*60,x,y);g.quadraticCurveTo(P[0]+cos(a)*L*.5-sin(a)*60,P[1]+sin(a)*L*.5+cos(a)*60,P[0]-sin(a)*90,P[1]+cos(a)*90);fill(['#ff7a2e','#ffb03d','#e8432f'][i%3]);dot(x,y,(26+30*rand(i))*(1-.25*q),['#ffd35e','#ff8a2e','#8a2a4a'][i%3]);g.restore()}
    datTre(E[0],E[1],R*(1+.06*exp(-h*3)*sin(h*26)),{rot:.3+h*.12,nong:1,ang:U,sx:1-.05*exp(-h*2)+.05*k2*sin(h*7),sy:1-.05*k2*sin(h*7),mx:-.12,my:.1,mat:{shut:k2>.45?0:1,look:[.6*cos(h*8),.6*sin(h*8)],brow:1,open:.5*exp(-h)+.32*k2,smile:-.6,browy:-.2+.9*k2,gap:37,r:21}});
    glow(P[0],P[1],420,'#fff2b0',.95*exp(-h*.9)+.2);dot(P[0],P[1],lerp(250,170,q)*(1-.62*k2),'#ffe79a');dot(P[0]+10,P[1]-6,lerp(190,110,q)*(1-.62*k2),'#fffbe0');dai(1);
    for(let i=0;i<70;i++){const a0=U+(rand(i+2)-.5)*2.7,L=(300+1000*rand(i+9))*q,a=a0+k2*(1.2+2*rand(i))+hs*.5,r=lerp(R*.9+L*.6,R*(1.4+1.7*rand(i+9)),k2),x=lerp(P[0]+cos(a0)*L,E[0]+cos(a)*r,k2),y=lerp(P[1]+sin(a0)*L,E[1]+sin(a)*r*.6,k2);dot(x,y,(7+24*rand(i+5))*(1-.35*q),i%3?'#ff9a3d':i%2?'#7a2a5e':'#ffe08a')}}
  done();if(b&&h<.12)dim(1-h/.12,'#fff8e0');vignette(.2)},
'moi-thang'(s){const a0=2.55,w=.92,th=a0+s.t*w,ec=.34,A=745,ti=.5,F=[520,600],rq=PI-.1;const pt=u=>{const r=A*(1-ec*ec)/(1+ec*cos(u)),x=r*cos(u),y=r*sin(u)*ti;return[F[0]+x*cos(rq)-y*sin(rq),F[1]+x*sin(rq)+y*cos(rq),r]};
  const[mx,my,mr]=pt(th),gan=smooth((A*1.05-mr)/(A*.4)),mn=s.on('It does not mean',.9,.35,inOut);khong(BANG.ngoc,{fx:1500,fy:240,seed:61,lua:0});camera(lerp(lerp(900,960,s.p),mx+150,mn),lerp(560,my-60,mn),lerp(lerp(1.06,1,s.p),1.9,mn),lerp(-.05,.02,s.p));
  // lưới phẳng quỹ đạo nhìn chéo từ trên
  g.save();fade(.22);for(let i=1;i<8;i++){g.beginPath();g.ellipse(F[0],F[1],i*190,i*190*ti,-.1,0,TAU);pen('#8af0cf',3)}for(let i=0;i<12;i++){const u=i/12*TAU;line(F[0],F[1],F[0]+cos(u)*1700,F[1]+sin(u)*1700*ti,'#8af0cf',2)}g.restore();
  g.beginPath();for(let i=0;i<=80;i++){const p=pt(i/80*TAU);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen('#0a3a4a',20);g.save();g.setLineDash([22,18]);pen('#d9fff0',7);g.restore();for(let i=0;i<16;i++){const p=pt(th-i*.06);g.save();fade(.5*(1-i/16));dot(p[0],p[1],20*(1-i/18),'#eafff6');g.restore()}
  const sau=my<F[1],ve=()=>trang(mx,my,lerp(62,104,smooth((my-300)/600)),{khan:{huong:PI+.2,bay:.8,dai:1.6},quang:.6,mat:{shut:mn>.6?0:1,look:mn>.6?[clamp((F[0]-mx)/300,-1,1)*bump(s.hit('It does not mean'),.6,.8,1.5,1.8),.1]:[0,0],smile:.2,lid:.4,r:20,gap:36,open:0}});if(sau)ve();
  const L=[clamp((mx-F[0])/330,-1,1),clamp((my-F[1])/260,-1,1)];dat(F[0],F[1],248,{nuoc:[atan2(my-F[1],mx-F[0]),.05+.13*gan],lon:s.t*.5,xu:1-gan,mat:{look:L,smile:lerp(-.35,.95,gan),browy:lerp(-.2,1,gan),brow:lerp(.9,.1,gan),blush:.3+.7*gan,lid:lerp(.3,0,gan),r:21,gap:37,open:gan>.75?.25:0}});if(!sau)ve();
  for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade(sin(q*PI)*.9);const x=mx+60+q*90+14*sin(q*9),y=my-60-q*110;dot(x,y,10,'#eafff6');line(x+9,y,x+9,y-36,'#eafff6',5);curve(x+9,y-36,x+24,y-32,x+24,y-18,'#eafff6',5);g.restore()}
  done();vignette(.32)},
// nhìn qua vai Mặt Trăng xuống Trái Đất: trục kéo thẳng đứng
'keo-dan'(s){const mt=s.on('near side',.6,.2),mf=s.on('far side',.6,.2),b=s.on('oceans stretch',1.6,.1,elastic),t1=s.on('toward it',.5,.1),t2=s.on('a little away',.5,.1),k0=inOut((s.t-s.at('near side')+.6)/1.3),kc=inOut((s.t-s.at('oceans stretch')+.5)/1.4);khong(BANG.hong,{fx:1240,fy:420,seed:71,dx:s.t*10});
  const X=1170,Y=430,R=236,a=PI/2+.5,e=.03+.42*clamp(b,0,1.15),ux=cos(a),uy=sin(a);
  // pha 1: cận bàn tay nước ở mép gần; pha 2: rộng, lưng Mặt Trăng vào khung; pha 3: nước giãn
  camera(lerp(1010,960,k0),lerp(640,lerp(560,540,kc),k0),lerp(2.0,1,k0),lerp(-.05,0,k0));
  dat(X,Y,R,{nuoc:[a,e],lon:-.6+s.t*.03,mx:-.1,my:.06,quang:.5,mat:{look:[-.5,.85],browy:.9*b,brow:.5,open:clamp(b)*.32,smile:.2,lid:.05}});
  if(b<.6)for(const i of[-1,1]){const n=1-clamp(b*1.7),px=X+ux*R*.95-uy*i*78,py=Y+uy*R*.95+ux*i*78;tayNuoc(px,py,px+ux*60,py+uy*60,px+ux*(130+18*sin(s.t*3+i))*n,py+uy*(130+14*sin(s.t*2.4+i))*n,40,21,{seed:i+3,giot:.6})}
  const mt2=(x,y,L,k,c,w)=>{if(k<=0)return;const l=L*outBack(k);arrow(x,y,x+ux*l+ux*w*.9,y+uy*l+uy*w*.9,'#2a0c4e',w*1.55);arrow(x,y,x+ux*l,y+uy*l,c,w)};
  for(const d of[-1,0,1]){mt2(X+ux*R*.78-uy*d*112,Y+uy*R*.78+ux*d*112,215+14*sin(s.t*3+d),mt,'#ffd35e',22);mt2(X-ux*R*1.02-uy*d*104,Y-uy*R*1.02+ux*d*104,84+6*sin(s.t*3+d),mf,'#ff9cc0',12)}
  const P=(D,k)=>{if(k<=0)return;const q=R*(1.035+e*(D>0?1:.75));at(X+ux*q*D,Y+uy*q*D,a+D*PI/2,outBack(k));thuyen(0,4,.4,{rot:.09*sin(s.t*3)});done()};P(1,t1);P(-1,t2);
  lungTrang(330,1010+12*sin(s.t),440,{huong:-.8,bay:1,dai:1.75,ang:-.7,rot:.1});done();mayBong(1130,'#5b1f86',{seed:19,r:120,sp:7,hi:'#a24cb4'});vignette(.28)},
// qua vai Mặt Trăng rồi lao vào cận mặt Trái Đất
'dep-qua'(s){const n=s.on('A new message',.5,.1),b=s.on('You look nice',.55,.12),h=s.hit('You look nice'),z=s.on('A new message',.9,.1,inOut),kd=s.on('Three hundred',1.3,.05,x=>x);khong(BANG.hong,{fx:1300,fy:420,seed:111,dx:s.t*14});
  const X=1290,Y=600,R=250;camera(lerp(960,1300,z),lerp(540,555,z),lerp(1,1.95,z)+.03*s.p,lerp(0,-.03,z));
  if(b>0)for(let i=0;i<4;i++){const rr=R*(1.17+i*.075)+6*sin(s.t*2+i);g.save();fade(b*(.8-.13*i));ring(X,Y,rr,['#ff8fc0','#ffb0d8','#9af5cf','#8fe0ff'][i],18-2*i,-2.9,-2.9+(2.6-.12*i)*b);g.restore()}
  dat(X,Y,R,{lon:-.5+s.t*.02,nuoc:[PI-.3,.07+.05*b],mx:-.05,my:.02,xu:1.4*(1-b),rung:h>0&&h<.5?1:0,quang:.5,mat:{look:h>1?[.3,.75]:[-.95,.15],blush:.6+1.2*b,smile:lerp(.2,.95,b),open:h>0&&h<.9?.4:0,browy:.4+.9*b,brow:.3*b,lid:h>1?.18:0}});
  // hai tay nước vuốt lại mây
  if(b>0){const w=s.t*7;tayNuoc(X+R*.8,Y+R*.62,X+R*1.5,Y-R*.1,X+R*.5+9*sin(w),Y-R*.92+7*cos(w),34,20,{seed:3,giot:.5});tayNuoc(X-R*.84,Y+R*.6,X-R*1.5,Y-R*.1,X-R*.55+9*sin(w+2),Y-R*.88+7*cos(w+2),34,20,{seed:6,giot:.5})}
  const near=s.on('Three hundred',1.4,.05,inOut);lungTrang(lerp(180,380,near)-520*z,lerp(1000,900,near)+130*z,lerp(300,400,near),{huong:-.95,bay:1,dai:1.35,ang:-.6,rot:-.12});done();
  if(z<1){g.save();fade(1-z*2);if(kd<.62)kmTag('384,000 km',760,250-90*max(0,kd-.45),1-smooth((kd-.45)/.17),{size:92});else kmTag('300,000 km',760,250,outBack((kd-.62)/.3)*.999,{size:92,b:'#c2264f'});g.restore()}
  if(b>0)bong(500,250,'You look nice tonight',{p:b,size:70,ben:-1,r:-.03});else if(n>0){const q=n;box(330,190,250*q,110,'#fff2f8',55);baCham(455,256,17,n,'#c2458f')}mayBong(1130,'#5b1f86',{seed:27,r:110,sp:9,hi:'#a24cb4'});vignette(.26)},
// đứng trên lưng Trái Đất nhìn lên: cả một quả đồi nước mọc về phía Mặt Trăng
'mot-nua'(s){const z=s.on('Half the',1.7,.15,inOut),e=s.on('Eight times',1.1,.15,elastic),h=s.hit('Eight times')+.1,[sx,sy]=h>0&&h<.6?shake(18*(1-h/.6)):[0,0],gz=smooth(h/1.6);khong(BANG.lam,{fx:640,fy:300,seed:121,dx:s.t*16});
  camera(960+sx,lerp(500,540,z)+sy+20*gz,lerp(1.08,1,z)*lerp(1,.93,gz),lerp(.03,-.02,s.p));const mx=lerp(980,640,z),my=lerp(150,330,z),r=lerp(100,204,z);
  for(let i=1;i<9;i++){const q=max(0,z-i*.05);g.save();fade(.12*(1-i/9)*(z<1?1:max(0,1-(s.t-2)*.6)));dot(lerp(980,640,q),lerp(150,330,q),lerp(100,204,q),'#e9e4ff');g.restore()}
  g.save();fade(.35*z);ring(mx,my,102,'#ffffff',5);g.restore();trang(mx,my,r,{khan:{huong:-.3,bay:.7,dai:1.6},quang:.7,ang:-1.2,rot:.05,mat:{look:[.35,.95],lid:.34,smile:.75,brow:-.3}});
  // lưng Trái Đất, nước dâng thành đồi nghiêng về phía trăng
  const C=[1180,2290],Q=1500,dy=(a,H)=>H*exp(-pow((a+1.93)/.2,2)),mat=(H,o,n=90)=>{g.beginPath();g.moveTo(-400,1700);for(let i=0;i<=n;i++){const a=-2.75+i/n*2.4,rr=Q+o+dy(a,H)+5*sin(a*60+s.t*3);g.lineTo(C[0]+cos(a)*rr,C[1]+sin(a)*rr)}g.lineTo(2500,1700);g.closePath()};const H=40+245*clamp(e,0,1.15);
  mat(H,34);fill('#8fe0ff88');mat(H,0);fill(vgrad(500,1300,'#52baf8','#2187e6','#123f9c'));g.save();mat(H,0);g.clip();for(let k=1;k<7;k++){g.save();fade(.35);mat(H*(1-k*.11),-k*58);pen('#c8f0ff',5);g.restore()}
  // đất liền và mây nằm dưới lớp nước, dọc sườn phải
  smoothPts(blobPts(1560,1010,210,{n:12,amp:.22,seed:6,t:0,sy:.42}));fill('#3aa57c');smoothPts(blobPts(1552,998,205,{n:12,amp:.22,seed:6,t:0,sy:.4}));fill('#4cc987');g.restore();
  for(const[a,k]of[[-1.93,.7]]){const rr=Q+dy(a,H)+4,q=.0,t=Math.atan((dy(a+.01,H)-dy(a-.01,H))/(.02*Q));at(C[0]+cos(a)*rr,C[1]+sin(a)*rr,a+PI/2-t+.05*sin(s.t*2+a));thuyen(0,4,k,{});done()}
  for(const[X,Y,k]of[[1560,835,.7],[1860,960,.55]])cloud(X+s.t*6,Y,k,'#ffffff');
  kmTag('192,000 km',1420,250,s.on('A hundred and ninety',.45,.1),{size:92});if(e>0){at(1240,600,-.05,outBack(clamp((h)/.4)));text(0,0,'×8',250,{w:900,outline:26,oc:'#0c2a63'});done()}done();vignette(.28)}
});

// ==== src/50-ba.js
// ===== E–F. MỘT PHẦN BA và MỘT PHẦN TƯ =====
KZ.enter({'cang-bien':{type:'fade',len:.4,c:'#ff9a6a'},'buc-tuong-nuoc':{type:'push',dir:'up',len:.6},'mot-phan-tu':{type:'zoom',x:1300,y:260,len:.8},'dat-tho':{type:'wipe',dir:'up',len:.6},'io':{type:'iris',x:1200,y:300,len:.7},'nui-lua-noi':{type:'push',dir:'down',len:.6},'nhat-thuc-day':{type:'fade',len:.4,c:'#14062a'},'hoi-nhieu':{type:'iris',x:960,y:540,len:.6}});
const THUNG=['#ff6a5a','#ffc53d','#35b8b0','#f78fb0','#5a8ae0','#fff0d8'];
function thungHang(x,y,w,h,i){const c=THUNG[i%6];box(x,y,w,h,c,3);box(x,y+h*.78,w,h*.22,dark(c,.25),3);for(let k=1;k<6;k++)line(x+k*w/6,y+5,x+k*w/6,y+h-5,dark(c,.18),3)}
function tauHang(x,y,s,o={}){const {dir=1,c='#c9385a',seed=1,rot=0,h=3}=o;at(x,y,rot,s*dir,s);for(let r=0;r<h;r++)for(let i=0;i<7-(r===h-1?2:0);i++)thungHang(-250+i*62,-96-r*42,60,40,floor(rand(seed+i*3+r*7)*6));box(196,-222,96,180,'#fff4e6',6);box(262,-222,30,180,'#d8c0c8',6);box(184,-240,120,26,'#3a2468',5);for(let r=0;r<3;r++)for(let i=0;i<3;i++)box(206+i*26,-200+r*40,16,20,'#ffe07a',2);box(226,-290,34,54,'#ffc53d',4);path('M-310-56H320Q326 6 296 62H-262Q-300 16-310-56Z',c);path('M-310-56H320L318-34H-306Z','#fff4e6');path('M-290 20H310L296 62H-262Z',dark(c,.35));done()}
function cauCang(x,y,s,o={}){const {c='#ff7a4d',day=.4}=o,D=dark(c,.28);at(x,y,0,s);for(const d of[-1,1]){line(d*110,0,d*80,-430,d>0?D:c,24);line(d*110,-120,-d*88,-330,D,9)}line(-98,-160,98,-160,D,16);box(-380,-456,760,36,c,4);box(-380,-430,760,12,D);for(let i=0;i<14;i++)line(-370+i*54,-456,-343+i*54,-430,D,4);line(0,-600,0,-440,c,20);line(0,-600,-370,-452,c,7);line(0,-600,370,-452,D,7);box(-60,-420,84,54,'#fff4e6',5);const tx=-220-60*sin(T*.7);line(tx-24,-430,tx-24,-430+260*day,'#2a1040',4);line(tx+24,-430,tx+24,-430+260*day,'#2a1040',4);thungHang(tx-52,-430+260*day,104,58,2);dot(0,-606,10,'#ffe07a');done()}
// lều trại, nhìn chéo
function leu(x,y,s,i=0,on=1){const c=['#ff7a6a','#ffc05a','#4fc0b0','#b98af0'][i%4];at(x,y,0,s);softShadow(0,6,150,22,.4);poly([[-130,0],[-20,-150],[60,0]],on?mix(c,'#ffe9a0',.35):c);poly([[60,0],[-20,-150],[120,-132],[176,-10]],dark(c,.22));poly([[-62,0],[-22,-108],[8,0]],on?'#fff0b0':'#3a2468');line(-20,-150,120,-132,lite(c,.4),6);if(on)glow(-24,-40,170,'#ffd070',.5);done()}
KZ.film({
'cang-bien'(s){const n=s.on('No harbor',1.6,1.2,inOut),l=s.on('Ships leave',1.4,.3,inOut),tt=s.on('fifteen meters',.5,.15),y=lerp(860,700,n)+9*sin(s.t*2),v=max(0,s.hit('Ships leave')+.3);bg('#ff9a6a');box(-400,-400,2800,1500,vgrad(-60,800,'#5a1f7a','#d8487a','#ff8a5a','#ffd38a'));
  camera(lerp(760,1010,l),lerp(560,480,l),lerp(1.22,1,l)+.02*s.p,.008*sin(s.t));trang(1500,250,214,{khan:{huong:.2,bay:.4,dai:1},ang:2.4,toi:.35,c:'#ffe4e0',qc:'#ffd0b0',quang:.7,mat:{look:[-.4,.8],lid:.34,smile:.6,brow:-.2}});
  for(let i=0;i<5;i++)cloud(frac(rand(i+3)+s.t*.004)*2200-100,150+rand(i+8)*330,.7+.7*rand(i),i%2?'#ff9f8a':'#e86a8a');
  water(660,vgrad(660,1200,'#ff9f7a','#b0487e','#4a1f6a'),{amp:4,line:'#ffe0b0'});for(let i=0;i<10;i++){const w=(330-20*i)*(.6+.4*sin(s.t*2+i*1.7));box(1500-w/2+14*sin(s.t+i),672+i*15,w,7,'#fff0d8bb',4)}
  // đoàn tàu nối đuôi ra khơi: nhỏ dần về chân trời
  for(let i=4;i>=0;i--){const q=i?clamp(.3+i*.15+v*.045):0,X=lerp(720,1880,q),Y=lerp(900,690,pow(q,.6)),k=lerp(.86,.13,pow(q,.62));if(i&&l>0&&q<1){g.save();fade(l*1.5);tauHang(X,Y+5*sin(s.t*1.6+i),k,{dir:-1,seed:i*5+2,c:['#c9385a','#2a7fb8','#5a3a9a','#d8643a','#2f8f88'][i]});for(let j=0;j<4;j++){const u=frac(s.t*.4+j/4);g.save();fade((1-u)*.5);dot(X-k*(245)-u*60*k,Y-k*300-u*90*k,k*(26+50*u),'#7a3a72');g.restore()}g.restore()}}
  // cầu cảng ngập
  box(-500,820,1150,600,'#6a2f5e');box(-500,820,1150,18,'#a85a72');for(let i=0;i<9;i++)box(-440+i*122,838,22,500,'#4a1f4a');for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const fl=n>.55&&r===0?1:0;at(-150+i*128+r*40+(n>.5?18*sin(s.t+i+r):0),820-r*62-31-max(0,820-y)*(n>.3?1:0)*.94+(n>.3?4*sin(s.t*2+i):0),(n>.4?.07*sin(s.t*1.4+i*2+r):0));thungHang(-61,-31,122,60,i+r*2);done()}
  cauCang(40,824,1.05,{c:'#ff7a4d',day:.32});cauCang(520,824,1.0,{c:'#ffb03d',day:.5});
  {const q=smooth(v/6.2)*.42,X0=lerp(960,1090,smooth(s.t/5));tauHang(lerp(X0,1330,q/.42),lerp(y+18,722,pow(q/.42,.8)),lerp(1.02,.42,q/.42),{seed:4,rot:.02*sin(s.t*1.3)})}
  // thước 15 m bên cẩu
  if(tt>0){const Y0=870,Y1=lerp(Y0,470,outCubic(tt));line(716,Y0,716,Y1,'#fff4e6',9);line(692,Y1,740,Y1,'#fff4e6',9);line(692,Y0,740,Y0,'#fff4e6',9);if(l<.7){g.save();fade(1-l*1.6);tag(840,440,'15 m',{p:tt,size:78,b:'#5a1d6e'});g.restore()}}
  g.save();fade(.93);water(y+34,vgrad(y,1200,'#e8648a','#8a2f7a','#3a1660'),{amp:12,line:'#ffd8c0',t:s.t*1.3});g.restore();done();vignette(.24)},
// thẳng từ trên xuống: bức tường nước chạy ngược sông, tràn thành hồ, rồi rút
'buc-tuong-nuoc'(s){const a=s.at('The tide climbs'),b=s.at('turns around'),k=clamp((s.t+.25)/(b-.2)),r=inOut((s.t-b)/(s.d-b-.35)),L=lerp(-300,2300,k);const ph=u=>[960+270*sin(u*.0021+.7)+62*sin(u*.0053),1080-u*.62],cy=lerp(760,330,inOut(s.t/(b+.3)))+60*r;
  bg('#5a9a5a');camera(960,cy,lerp(1.2,1.02,s.p),lerp(-.12,.06,s.p));
  // ruộng: ô nghiêng, mỗi ô một luống
  at(960,300,.32);for(let i=-8;i<8;i++)for(let j=-7;j<7;j++){const q=rand(i*13+j*7+90),w=236,h=190,c=['#7cc46a','#a8d06a','#f0cf6a','#5fae62','#e6b25a','#8ed088'][floor(q*6)];box(i*w+4,j*h+4,w-8,h-8,c,10);for(let m=1;m<6;m++)q<.5?line(i*w+m*w/6,j*h+16,i*w+m*w/6,j*h+h-16,dark(c,.13),5):line(i*w+16,j*h+m*h/6,i*w+w-16,j*h+m*h/6,dark(c,.13),5)}done();
  const ve=(l0,l1,w,c,o=0)=>{if(l1<=l0)return;g.beginPath();for(let i=0;i<=70;i++){const p=ph(lerp(l0,l1,i/70));i?g.lineTo(p[0]+o,p[1]):g.moveTo(p[0]+o,p[1])}const cap=g.lineCap;g.lineCap='round';pen(c,w);g.lineCap=cap};
  // bùn để lại sau khi rút
  const bun=smooth((k-.25)*1.6);if(r>0){g.save();fade(.92);ve(-400,L-160,720,'#8a5f4a');ve(-400,L-190,640,'#a3745a');g.restore()}
  // hồ tràn: rộng dần phía sau đầu sóng, rút hẹp lại khi quay đầu
  ve(-600,2700,132,'#e8d9a8');ve(-600,2700,104,'#3f9fd0');const rong=lerp(1,.16,r);for(let i=0;i<7;i++){const u=i/7;ve(-400,L-150-u*420,lerp(120,700*(1-u*.1),clamp((k*1.5-.1)*(.35+u)))*rong,i<2?'#7ab8d8':i<4?'#4a9fd0':'#357fc0')}
  if(r>0)for(let i=0;i<34;i++){const u=rand(i+4)*1900-200,p=ph(u);if(u>L-250)continue;const X=p[0]+(rand(i+9)-.5)*620*r,Y=p[1]+(rand(i+3)-.5)*60;oval(X,Y,30+50*rand(i),9+14*rand(i+1),i%3?'#7a4f40':'#5fb0d0')}
  // mái nhà đã đóng cửa, cây, đống rơm trôi
  for(let i=0;i<22;i++){const u=rand(i+31)*1900-100,p=ph(u),d=(i%2?1:-1)*(170+250*rand(i+12)),X=p[0]+d,Y=p[1]+(rand(i)-.5)*80,wet=u<L-260-abs(d)*.9&&r<.7;if(i%3===0){at(X,Y,.32+rand(i)*.3);box(-37,-27,82,66,'#1a3a4a55',4);box(-42,-34,84,34,'#d9486a',3);box(-42,0,84,34,'#a83258',3);line(-42,0,42,0,'#ff9aa8',5);done()}else{dot(X+5,Y+7,30,'#1a4a4a55');dot(X,Y,28,'#2f7f5a');dot(X-6,Y-7,17,'#4aa56a')}if(wet)ring(X,Y,46+7*sin(s.t*4+i),'#dff6ffaa',5)}
  // đầu sóng: bọt trắng dày hai lớp, cuộn ngang lòng sông
  if(r<.12&&k<1){const p=ph(L),p2=ph(L+30),an=atan2(p2[1]-p[1],p2[0]-p[0]);at(p[0],p[1],an);for(const[o,w,c]of[[-46,300,'#bfe9ff'],[-16,260,'#ffffff']]){g.beginPath();for(let i=0;i<=20;i++){const v=i/20-.5,x=o-abs(v)*abs(v)*330+13*sin(i*2+s.t*16),y=v*w*1.5;i?g.lineTo(x,y):g.moveTo(x,y)}pen(c,o<-20?64:40)}for(let i=0;i<26;i++){const q=frac(s.t*2+rand(i));g.save();fade(1-q);dot(12+q*85,(rand(i+7)-.5)*330,15*(1-q)+4,'#ffffff');g.restore()}done()}
  // khi rút: vệt nước trôi ngược, kéo theo gỗ và rơm
  if(r>0)for(let i=0;i<20;i++){const u=lerp(1500,-250,frac(rand(i)+s.t*.35)),p=ph(u),p2=ph(u+20),an=atan2(p2[1]-p[1],p2[0]-p[0]);at(p[0]+(rand(i+6)-.5)*90,p[1],an);i%4===0?box(-34,-8,68,16,'#8a4f3a',5):box(-50,-3,100,6,'#dff6ffcc',3);done()}
  for(let i=0;i<5;i++){g.save();fade(.92);cloud(frac(rand(i+2)+s.t*.02)*2500-300,lerp(cy-460,cy+470,rand(i+5)),.62+.4*rand(i),'#ffffff');g.restore()}done();vignette(.22)},
// từ trại trên đồi nhìn xuống vịnh vắng
'vinh-vang'(s){const u=s.t/s.d,ph=u*TAU*1.05-1.0,muc=-20+135*sin(ph),bx=1560+130*sin(ph-.5);bg('#1a1148');camera(lerp(1060,1000,s.p),lerp(600,560,s.p),lerp(1.07,1,s.p));
  vinh({gio:'dem',lit:0,muc,boat:0,trang:[lerp(720,980,u),210,150,{khan:{huong:.3,bay:.2},ang:2.2,mat:{look:[.2,.9],lid:.45,smile:.1,brow:.4}}],ve(t){if(t==='nuoc'){g.beginPath();g.moveTo(300,1300);g.lineTo(300,900);g.bezierCurveTo(900,868,1300,925,1700,890);g.lineTo(2500,960);g.lineTo(2500,1300);g.closePath();if(muc<-20){g.save();fade(clamp((-20-muc)/60));fill('#5a3560');g.restore()}}}});
  thuyen(bx,max(-0,856-muc)+6*sin(s.t*1.6),.85,{rot:.05*sin(s.t*1.3)+(muc<-120?.12:0)});done();
  // sườn đồi trước mặt, lều và người ngồi nhìn xuống
  camera(lerp(1000,960,s.p),540,lerp(1.08,1,s.p));hills(900,'#2a1a5a',{amp:46,seed:31,n:6});g.beginPath();g.moveTo(-300,1400);g.lineTo(-300,790);g.bezierCurveTo(200,740,520,930,1000,985);g.bezierCurveTo(1400,1050,1750,1010,2300,940);g.lineTo(2300,1400);g.closePath();fill('#1d1246');
  for(let i=0;i<9;i++)tree(-20+i*42+20*rand(i),822+i*9,.36+.12*rand(i+3),{c:'#2c2a6a',tr:'#1a1040',seed:i,kind:i%2?'pine':'round'});
  leu(300,936,.86,1);leu(560,1000,1.05,0);leu(1700,1064,.8,2);leu(1880,1030,.8,3);
  // đống lửa
  glow(980,1000,330,'#ff9a4a',.5+.06*sin(s.t*9));for(const d of[-1,1])line(980-d*46,1034,980+d*40,1012,'#5a2a3a',15);flame(980,1024,.62,{seed:2});
  const ng=(i,x,y,k,d,o={})=>folk(i,x,y,k,{pose:'sit',dir:d,look:[.3,.2],smile:.05,mood:.3,...o});ng(2,810,1040,.78,1,{rh:[56,-120]});ng(1,1160,1046,.8,-1);ng(3,1300,1040,.62,-1,{smile:.2});folk(0,700,1010,.82,{dir:1,look:[.7,.1],smile:0,mood:.4,lh:[-20,-46],rh:[30,-46]});done();vignette(.36)},
'mot-phan-tu'(s){const m=s.on('Ninety-six',1.1,.25,inOut),b=s.on('And now',1.0,.1,inOut),y=s.on('It is you',.5,.12,elastic),h=s.hit('It is you')+.1,[sx,sy]=h>0?shake(24*exp(-h*1.6)):[0,0];khong(BANG.man,{fx:1650,fy:160,seed:201,dx:s.t*18});
  camera(lerp(1040,900,b)+sx,lerp(500,660,b)+sy,lerp(1,1.34,b)-.12*clamp(y)*b,lerp(-.02,.05,b));
  trang(lerp(1900,1640,m),lerp(-60,90,m),lerp(250,400,m),{khan:{huong:-.3,bay:.3},quang:.6,ang:-1.0,rot:.3,mat:{look:[-.95,.7],lid:.32,smile:.6,brow:-.2}});
  const X=800,Y=660,R=350,A=-.62,st=.16*clamp(y,0,1.4)+.018*sin(s.t*5)*clamp(h),e=.12+.22*m;
  // cả thân cầu giãn theo hướng Mặt Trăng, mặt vẫn đứng thẳng
  at(X,Y,A,1+st,1-st*.72);dat(0,0,R,{nuoc:[0,e],toc:0,rot:-A,lon:-.3+s.t*.03,ang:-2.3-A,quang:.5,may:.7});done();
  // vết nứt đỏ chạy trên bụng
  if(h>0){const nut=(P,k,w)=>{const n=P.length-1,q=clamp(k)*n;g.beginPath();g.moveTo(...P[0]);for(let i=1;i<=n;i++){if(i<=q)g.lineTo(...P[i]);else{const f=q-i+1;if(f>0)g.lineTo(lerp(P[i-1][0],P[i][0],f),lerp(P[i-1][1],P[i][1],f));break}}pen('#3a0f3a',w+13);pen('#ff8a2e',w);pen('#ffe27a',w*.4)};const k=h/.9;nut([[560,850],[620,880],[650,846],[720,893],[770,862],[820,905],[880,868],[925,892],[985,838]],k,14);nut([[720,893],[735,935],[705,972]],k-.35,10);nut([[880,868],[905,925],[950,940]],k-.6,10);nut([[650,846],[630,806],[590,790]],k-.3,9);for(let i=0;i<10;i++){const u=frac(h*.8+rand(i));g.save();fade((1-u)*.9);dot(700+rand(i+5)*260,850-u*140,13*(1-u)+3,i%2?'#ffd35e':'#ff8a2e');g.restore()}}
  at(X,Y,.06*sin(s.t*9)*exp(-max(0,h))*(h>0?1:0));tocMay(R*(1+st*.3),{rung:h>0?exp(-h*1.5):0,xu:b});done();at(X+20,Y-46,0,R/100);khuonMat({da:'#2f8fe8',iris:'#1d1a5c',may:1,look:h>0?[.1,.95]:[lerp(.9,.1,b),lerp(-.6,.95,b)],browy:.6+.8*clamp(y),brow:.4+.6*clamp(y),open:.55*clamp(y),smile:.05,blush:.7,lid:0,mw:30});done();
  for(let i=0;i<14;i++){const a=A+PI*(i%2)+(rand(i)-.5)*1.1,u=frac(s.t*.6+rand(i+3));g.save();fade((1-u)*.8);dot(X+cos(a)*(R*1.3+u*150),Y+sin(a)*(R*1.2+u*150)+u*u*90,14*(1-u)+3,'#8fe0ff');g.restore()}done();
  if(b<1){g.save();fade(1-b*4);kmTag('96,000 km',420,170,s.on('Ninety-six',.45,.1),{size:96});g.restore()}vignette(.3)},
// mặt cắt làng trên lớp đá
'dat-tho'(s){const u=s.t*TAU/4.2,up=.5-.5*cos(u),dy=-46*up,m=s.on('thirty centimeters',.5,.2),z=s.on('nobody notices',1.2,.5,inOut),qn=frac(s.t/8.4+.08),ng=clamp(.55+1.2*sin(qn*TAU));bg('#8fd8e0');box(-400,-400,2800,1500,vgrad(0,700,mix('#2a2a78','#4fc0d8',ng),mix('#8a4a9a','#a8e6e0',ng),mix('#ff9a8a','#ffe8c0',ng)));
  camera(lerp(960,1150,z),lerp(560,520,z),lerp(1,2.05,z)+.03*s.p);sun(lerp(-250,2200,qn*2),420-260*sin(clamp(qn*2)*PI),62);trang(lerp(-250,2200,qn*2-1),420-250*sin(clamp(qn*2-1)*PI),52,{quang:.3,c:'#f2f4ff'});
  for(let i=0;i<4;i++)cloud(frac(rand(i+4)+s.t*.01)*2300-200,130+rand(i+9)*190,.6+.5*rand(i),'#ffffff');hills(640+dy*.3,'#6ab8a0',{amp:50,seed:41,n:7});
  // lớp đá: mỗi lớp nhô một chút khác nhau, thở chậm
  const lop=(y,k,c)=>{g.beginPath();g.moveTo(-400,1500);for(let i=0;i<=24;i++){const x=-200+i*100;g.lineTo(x,y+dy*k*(1+.25*sin(x*.002+1))+9*sin(x*.006+y))}g.lineTo(2300,1500);g.closePath();fill(c)};lop(700,1,'#5fb868');lop(722,1,'#8a5a3e');lop(790,.92,'#b06f4a');lop(880,.8,'#7a4a5e');lop(980,.62,'#5a3560');lop(1060,.4,'#3a2050');
  for(let i=0;i<26;i++){const y=745+rand(i+3)*300,x=rand(i)*2000-40;g.save();g.translate(0,dy*lerp(1,.5,(y-745)/300));rock(x,y,12+18*rand(i+7),{c:i%2?'#c98a62':'#8a5a72',seed:i});g.restore()}
  for(let k=0;k<3;k++){const q=frac(s.t/4.2+k/3);g.save();fade(.35*sin(q*PI));curve(300,1040-q*250,960,980-q*270,1620,1040-q*250,'#ffe0b0',9);g.restore()}
  g.save();g.translate(0,dy*1.12);const P=GIO.sang;for(const[x,w,h,i]of[[180,170,200,1],[370,140,150,4],[1460,160,210,3],[1640,190,160,0]])nha(x,712,w,h,i,P,ng<.4?1:0);tree(610,716,.85,{seed:2});tree(1390,714,.7,{seed:5});tree(90,716,.7,{seed:3,c:'#2a9f7a'});
  // bàn trà
  box(1056,612,188,15,'#fff2dc',6);line(1090,624,1078,716,'#c98a5c',11);line(1210,624,1222,716,'#c98a5c',11);for(const X of[968,1335]){box(X-34,652,68,12,'#c98a5c',5);line(X-24,660,X-30,716,'#8f5638',9);line(X+24,660,X+30,716,'#8f5638',9)}folk(2,985,716,.98,{pose:'sit',look:[.7,.1],smile:.7,rh:[78,-118-10*bump(frac(s.t/3),.2,.4,.6,.8)],hold(){path('M-15-26h30l-5 28h-20Z','#ff7a8a')}});folk(1,1318,716,.98,{pose:'sit',dir:-1,look:[.6,0],smile:.8,open:.3*abs(sin(s.t*5)),rh:[70,-108]});path('M1126 612v-32q24-14 48 0v32Z','#4fa8d8');curve(1174,590,1200,586,1194,606,'#4fa8d8',7);for(let i=0;i<2;i++){const q=frac(s.t*.6+i/2);g.save();fade((1-q)*.8);curve(1142+i*14,574-q*46,1156+i*14,556-q*46,1144+i*14,538-q*46,'#ffffff',6);g.restore()}g.restore();
  // thước: mốc cũ đứng yên, vạch mặt đất lên xuống
  g.save();fade(1-z);g.setLineDash([16,14]);line(640,712,1000,712,'#ffffff',5);line(640,652,1000,652,'#ffffff',5);g.setLineDash([]);arrow(770,682,770,646,'#ff3f6e',11,m);arrow(770,682,770,718,'#ff3f6e',11,m);if(m>0&&z<.5)tag(810,560,'30 cm',{p:m,size:72,b:'#c2264f'});g.restore();done();vignette(.16)}
});

// ==== src/52-tu.js
// ===== F (tiếp). ĐẤT ĐÁ CỬ ĐỘNG: 20 mét, Io, Axial, chuỗi núi lửa, nhật thực, "a little" =====
// núi lửa có tính nết: mắt trên sườn, miệng là miệng núi
function nuiLua(x,y,k,o={}){const {c='#5a2a5e',d='#3a1848',ph=0,mat=null,lava=1,t=T}=o;at(x,y,0,k);if(ph>0){glow(0,-250,260,'#ff8a2e',.7*ph);for(let i=0;i<16;i++){const u=frac(i/16+t*.7),r=(rand(i*3)-.5)*2;dot(r*210*u,-250-430*ph*u+430*u*u,(20*(1-u)+5)*ph,i%3?'#ffb03d':'#ff5e2e')}}
  path('M-300 40C-150 0-96-150-56-250H56C96-150 150 0 300 40Z',c);path('M56-250C96-150 150 0 300 40H60C96-60 60-150 16-250Z',d);oval(0,-250,57,15,'#ffb03d');oval(0,-248,40,9,'#ffe79a');if(lava){path('M-50-248H40L30-190Q20-140 32-90Q6-116-4-170Q-16-120-30-150Z','#ff7a2e');path('M-30-248H14L8-206Q4-176-6-196Z','#ffd35e')}if(mat){eyes(-6,-92,26,{gap:2.5,look:mat.look||[0,0],shut:mat.shut,lid:mat.lid||0,lidc:c,mood:mat.mood||0,brow:0,bc:'#1c0a2c'});mouth(-6,-40,40,{smile:mat.smile??.4,open:mat.open||0,c:'#1c0a2c'})}done()}
KZ.film({
// dải đồi như lồng ngực: chỗ nào Mặt Trăng đi qua thì đất phồng lên
'hai-muoi-met'(s){const b=s.on('twenty meters',.5,.1),br=s.at('The whole land'),u=clamp(s.t/s.d),mx=lerp(250,1720,smooth(u*1.05)),my=250-70*sin(u*PI),tho=s.t>br?.5+.5*cos((s.t-br)*TAU/2.3):1,A=lerp(120,250,s.on('that becomes',1.1,.2,inOut))*lerp(1,.45+.75*tho,s.on('The whole land',.6,.1));
  bg('#2a1050');box(-400,-400,2800,1500,vgrad(-60,820,'#2a0f55','#8a2f7e','#f2707a','#ffc08a'));stars({n:60,seed:19,a:.7});camera(960,lerp(560,540,s.p),lerp(1.1,1,smooth(s.t/2.5)),.008*sin(s.t*2.7)*clamp(A/200));
  trang(mx,my,250,{khan:{huong:PI-.1,bay:.8,dai:1.5},quang:.8,toi:.35,ang:2.3,mat:{look:[.2,.95],lid:.28,smile:.6,brow:-.1}});
  const H=(x,y,k,w=430)=>y-A*k*exp(-pow((x-mx)/w,2))+26*sin(x*.006+y)+10*sin(x*.017+y*2),lop=(y,k,c,h=0)=>{g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=40)g.lineTo(x,H(x,y,k)-h);g.lineTo(2300,1500);g.closePath();fill(c)};
  lop(640,.55,'#a8488a');lop(715,.75,'#7a3a8c');for(let i=0;i<15;i++){const x=-60+i*145;tree(x,H(x,722,.75),.26+.1*rand(i),{c:i%2?'#5a3a9a':'#6a4aa8',tr:'#3a1a5a',seed:i,kind:'pine'})}
  lop(810,1,'#3f9a6a');g.save();g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=40)g.lineTo(x,H(x,810,1));g.lineTo(2300,1500);g.closePath();g.clip();
  // xương sườn: các vệt cong ôm sườn đồi
  for(let i=0;i<9;i++){const x=mx+(i-4)*150,y=H(x,810,1);g.save();fade(.5);curve(x-60,y+300,x-34+(i-4)*9,y+90,x+(i-4)*4,y+6,'#2a7a5a',20);g.restore()}
  g.restore();lop(905,.86,'#8a4a5e');lop(930,.86,'#6a3354');
  // trại lều nhấc lên theo đồi
  const dat2=(x,f)=>{const y=H(x,810,1),a=atan2(H(x+30,810,1)-H(x-30,810,1),60);at(x,y,a*.8);f();done()};for(const[x,i]of[[380,1],[620,0],[1250,2],[1520,3]])dat2(x,()=>leu(0,8,.62,i,1));dat2(860,()=>tree(0,6,.75,{seed:2,c:'#2f8a6a'}));dat2(1050,()=>{for(const[d,i]of[[-40,1],[44,2]])folk(i,d,6,.62,{look:[.1,-.9],smile:-.1,mood:.8,open:.2*tho,lh:[-60,-20],rh:[60,-20]})});dat2(1720,()=>tree(0,6,.6,{seed:6,c:'#2f8a6a'}));
  // khe nứt mở miệng ngay đỉnh phồng
  const k=clamp(A/250-.35),cx=mx;for(const d of[-1,0,1]){const x=cx+d*170,y=H(x,905,.86),w=(d?16:34)*k*1.6;if(w>1){g.beginPath();g.moveTo(x-w,y+2);g.lineTo(x-w*.3,y+60);g.lineTo(x-w*.7,y+110);g.lineTo(x,y+190);g.lineTo(x+w*.5,y+100);g.lineTo(x+w*.2,y+56);g.lineTo(x+w,y+2);g.closePath();fill('#1c0a2c');glow(x,y+120,80,'#ff7a2e',.6*k)}}
  for(let i=0;i<10;i++){const q=frac(s.t*.5+rand(i));g.save();fade((1-q)*.5*k);dot(cx+(rand(i+2)-.5)*520,H(cx,905,.86)-q*120,20+34*q,'#d98a8a');g.restore()}
  // thước đo độ nhô
  if(b>0){const x=min(1700,mx+430),y0=824,y1=H(mx,810,1);g.save();g.setLineDash([16,14]);line(mx,y1-4,x+40,y1-4,'#ffffff',5);g.restore();arrow(x,(y0+y1)/2,x,y1+4,'#ffd35e',14,b);arrow(x,(y0+y1)/2,x,y0,'#ffd35e',14,b)}done();if(b>0)tag(330,190,'20 m',{p:b,size:110,b:'#c2264f'});vignette(.28)},
'io'(s){const z=s.on('that the ground',1.1,.35,inOut),v=s.on('hundreds of volcanoes',.8,.5),m=s.on('a hundred meters',.5,.15),bop=.5+.5*sin(s.t*TAU/1.7);
  const mocT=(x,y,R)=>{glow(x,y,R*1.3,'#ffb06a',.5);clip(()=>g.arc(x,y,R,0,TAU),()=>{dot(x,y,R,'#f0b07a');[['#c9683f',-.78,.16],['#fbe0b8',-.55,.2],['#d98050',-.3,.15],['#fff0d0',-.08,.17],['#b9553a',.16,.2],['#f7cf9a',.42,.17],['#cf7448',.62,.13],['#a84a3a',.82,.2]].forEach(([c,q,h],i)=>{g.beginPath();g.moveTo(x-R,y+R*q);for(let k=0;k<=20;k++)g.lineTo(x-R+k*R*.1,y+R*(q+.02*sin(k*1.3+i*2+s.t*.8)));for(let k=20;k>=0;k--)g.lineTo(x-R+k*R*.1,y+R*(q+h+.02*sin(k*1.1+i+s.t*.7)));g.closePath();fill(c)});oval(x+R*.3,y+R*.36,R*.24,R*.12,'#d9442e');oval(x+R*.3,y+R*.36,R*.16,R*.07,'#ff8a5a');g.save();fade(.5);g.beginPath();g.rect(x-R,y-R,2*R,2*R);g.arc(x+R*.3,y-R*.3,R*1.15,0,TAU,true);fill('#2a0f3e');g.restore()})};
  if(z<1){khong(['#170a30','#3a1550','#a04a3a','#ffd08a'],{fx:380,fy:560,seed:211});camera(lerp(960,1430,z),lerp(540,480,z),lerp(1,3.4,pow(z,1.5)));mocT(260,600,600);
    // hai bàn tay khí của Sao Mộc bóp quả bóng Io
    const X=1420,Y=480,r=170,q=.16*bop;for(const d of[-1,1]){const px=X-20*d*0,py=Y+d*(r*(1-q)+18);g.beginPath();g.moveTo(720,600+d*230);g.bezierCurveTo(960,600+d*430,1180,Y+d*330,px,py+d*24);pen('#d98050',74);g.beginPath();g.moveTo(720,600+d*230);g.bezierCurveTo(960,600+d*430,1180,Y+d*330,px,py+d*24);pen('#fbe0b8',22)}
    glow(X,Y,r*1.7,'#fff0a0',.5);at(X,Y,0,1+q*.7,1-q);clip(()=>g.arc(0,0,r,0,TAU),()=>{dot(0,0,r,'#ffd94a');for(let i=0;i<16;i++){const a=rand(i)*TAU,k=r*.9*sqrt(rand(i+5));dot(cos(a)*k,sin(a)*k,9+22*rand(i+2),['#f29a2e','#fff0a0','#c9552e','#e8c23a'][i%4])}g.save();fade(.45);g.beginPath();g.rect(-r,-r,2*r,2*r);g.arc(r*.3,-r*.25,r*1.1,0,TAU,true);fill('#6a2040');g.restore()});at(0,4,0,r/100);khuonMat({iris:'#4a1a2e',bc:'#4a1a2e',da:'#ffd94a',look:[-.7,.1],brow:1,browy:.6*bop,smile:-.5,open:.5*bop,blush:.6,shut:bop>.7?1:0,gap:34,r:19});done();done();
    for(const d of[-1,1])for(let k=0;k<4;k++){const py=Y+d*(r*(1-q)+10);line(X-54+k*36,py+d*44,X-50+k*34,py-d*6,k%2?'#d98050':'#e8985e',34)}done()}
  if(z>.35){const a=smooth((z-.35)/.5);g.save();fade(a);bg('#1c0a38');box(-300,-300,2600,1400,vgrad(-40,820,'#1c0a38','#5a2050','#c9603a'));stars({n:80,seed:12});camera(960,540,lerp(1.18,1,a)+.03*s.p);mocT(1330,330,430);
    const he=44*sin((s.t-s.at('that the ground'))*TAU/2.4),G=(x,y,k)=>y-he*k*(.6+.4*cos(x*.003))+18*sin(x*.007+y),lp=(y,k,c)=>{g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=50)g.lineTo(x,G(x,y,k));g.lineTo(2300,1500);g.closePath();fill(c)};
    lp(690,.6,'#a8602e');for(let i=0;i<9;i++){const x=90+i*225,on=smooth(v*3.2-i%5*.4),k=.32+.1*rand(i),y=G(x,694,.6);duPhun(x,y-250*k,k*1.5*on,s.t+i);nuiLua(x,y,k,{c:'#9a4a2e',d:'#6a2a2e',ph:0,lava:on>0?1:0})}lp(790,.85,'#d99a2e');for(let i=0;i<3;i++){const x=[330,1010,1660][i],on=smooth(v*2.4-i*.35),k=[.85,.7,.95][i],y=G(x,806,.85);duPhun(x,y-250*k,k*1.5*on,s.t+i*2);nuiLua(x,y,k,{c:'#c9702e',d:'#8a3a2e',lava:on>.1?1:0})}
    lp(900,1.1,'#f2c53a');lp(930,1.1,'#ffdc5e');for(let i=0;i<14;i++){const x=rand(i+1)*2000,y=G(x,985+rand(i+3)*70,1.1);oval(x,y,40+80*rand(i),10+12*rand(i+6),['#f29a2e','#fff0a0','#d9682e'][i%3])}
    if(m>0){const x=690;g.save();g.setLineDash([16,14]);line(560,922-52,820,922-52,'#5a1a3e',6);line(560,922+52,820,922+52,'#5a1a3e',6);g.restore();const y=G(x,908,1.1);poly([[x-60,y-6],[x-104,y-30],[x-104,y+18]],'#c2264f');tag(560,230,'100 m',{p:m,size:96,b:'#c2264f'})}done();g.restore()}vignette(.28)},
'axial'(s){const a=s.on('Under the sea',1.1,.3,inOut),lo=s.on('at low tide',1.0,.7,inOut),er=s.on('it erupted',.5,.1),k=s.on('six times',.5,.15),y=lerp(210,372,lo)+9*sin(s.t*2);bg('#041a38','#08426a','#0c2a50');
  camera(960,lerp(lerp(300,560,a),540,a),lerp(1.25,1,a),.006*sin(s.t));box(-300,-600,2600,y+640,vgrad(-300,380,'#2a1055','#b0407e','#ffb08a'));trang(lerp(560,700,s.p),lerp(60,20,s.p)+60,96,{quang:.6,khan:null});
  g.beginPath();g.moveTo(-300,1500);for(let i=0;i<=34;i++)g.lineTo(-300+i*78,y+12*sin(i*.8+s.t*2)+7*sin(i*1.7-s.t*1.4));g.lineTo(2300,1500);g.closePath();fill(vgrad(y,1100,'#1f9fb8','#0b4f80','#04122e'));g.beginPath();for(let i=0;i<=34;i++)g.lineTo(-300+i*78,y+12*sin(i*.8+s.t*2)+7*sin(i*1.7-s.t*1.4));pen('#d6fbff',8);lightShafts({n:6,c:'#9fe8ff',a:.14,y:y,h:760});
  g.save();fade(.5*lo);g.setLineDash([18,16]);line(-100,210,2020,210,'#d6fbff',5);g.restore();if(lo>.05)for(const X of[420,1560])arrow(X,226,X,y-16,'#ffd35e',13,lo);
  hills(850,'#0a2a50',{amp:70,seed:14,n:6});const rg=lo*(1+er*2),sk=rg*7*sin(s.t*47);
  if(er>0)for(let i=0;i<16;i++){const q=frac(i/16+s.t*.45);g.save();fade((1-q)*er*.9);dot(1010+60*sin(i*2+s.t)*q+sk,610-q*330,30+70*q,i%2?'#3a5a86':'#5a7aa0');g.restore()}
  nuiLua(1010+sk,900,1.3,{c:'#2a3f70',d:'#1a2850',ph:er*.55,lava:er>.2?1:0,mat:{lid:lerp(1.0,.15,lo),shut:lo<.2?.86*(1-lo*3):blink(s.T),look:[-.2,-.8*lo],mood:.7,smile:lerp(.2,-.2,lo),open:.7*er}});
  if(lo<.3)for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3);g.save();fade(sin(q*PI)*(1-lo*3));ring(1090+q*70,700-q*150,14+16*q,'#9fe0ff',5);g.restore()}
  hills(960,'#061c3a',{amp:36,seed:23,n:8});for(let i=0;i<9;i++){const x=60+i*230;for(let j=0;j<3;j++){const h=70+60*rand(i+j);curve(x+j*16,1010,x+j*16+20*sin(s.t+i),1010-h*.6,x+j*16+34*sin(s.t+i+j),1010-h,['#e8486a','#ff8a5a','#7a5ad0'][(i+j)%3],12)}}for(let i=0;i<6;i++)fish(frac(rand(i)+s.t*.02*(1+i%2))*2200-140,470+rand(i+3)*260,.34+.2*rand(i),{c:['#ffd35e','#ff8a5a','#7fe0ff'][i%3],seed:i});
  // máy ghi địa chấn trên đáy biển
  const X0=180,X1=820,Y0=930;box(X0-34,Y0-96,X1-X0+68,196,'#0d1838cc',22);box(X0-34,Y0-96,X1-X0+68,196,'#ffcf5e',22);box(X0-20,Y0-82,X1-X0+40,168,'#fff6e2',14);for(let i=1;i<9;i++)line(X0+i*72,Y0-80,X0+i*72,Y0+84,'#e8c9a8',2);line(X0,Y0,X1,Y0,'#e8c9a8',2);
  g.beginPath();for(let i=0;i<=210;i++){const x=X0+i*(X1-X0)/210,tt=s.t-(210-i)*.018,w=smooth((tt-s.at('at low tide')+.7)/1.0),A=lerp(9,66,w)*(1+.0*er),n=sin(tt*61)*sin(tt*23+1)*(.35+.65*abs(sin(tt*7.3)));const yy=Y0+A*n;i?g.lineTo(x,yy):g.moveTo(x,yy)}pen('#d9304f',6);dot(X1,Y0+lerp(9,66,lo)*sin(s.t*61)*sin(s.t*23+1)*.8,11,'#d9304f');line(X1+34,Y0,1010-260,900,'#ffcf5e',0.1);
  if(k>0){at(500,700,-.05,outBack(k));text(0,0,'×6',190,{w:900,c:'#ffd35e',outline:22,oc:'#041a38',qa:k>.9});done()}bubbles(18,{c:'#bff6ff',sp:.1});done();vignette(.34)},
// nhìn chéo từ trên cao: vành đai núi lửa chạy tới chân trời, khói tròn như lời nói
'nui-lua-noi'(s){const g0=s.on('But we would',.8,.3,inOut),j=max(0,s.hit('more of them')+.5);bg('#1a0a38');box(-400,-400,2800,1500,vgrad(-40,560,'#1a0a40','#6a1f66','#f2605a','#ffb46a'));camera(lerp(1010,930,s.p),lerp(500,540,g0),lerp(1.14,1,g0),lerp(-.03,.02,s.p));
  const mx=lerp(1750,560,smooth(s.p*1.05));trang(mx,150,220,{khan:{huong:.1,bay:.8,dai:1.5},quang:.8,toi:.4,ang:2.4,mat:{look:[-.1,.95],lid:.2,smile:.5,browy:.5*g0,open:.2*g0}});
  box(-400,520,2800,1200,vgrad(520,1100,'#8a3a7a','#3a2a80','#1a1a58'));for(let i=0;i<26;i++){const y=540+pow(rand(i),1.6)*520;g.save();fade(.35);box(rand(i+7)*2100-120,y,60+220*(y-520)/560,5,'#ffb8a8',3);g.restore()}
  // chuỗi đảo núi lửa: từ chân trời cong về tiền cảnh
  const V=[[1530,548,.16],[1310,560,.21],[1090,588,.28],[1240,640,.36],[1530,690,.46],[1660,800,.62],[1180,830,.74],[620,760,.58],[340,900,.86],[900,1060,1.1]];
  V.forEach(([x,y,k],i)=>{const gan=exp(-pow((x-mx)/420,2)),ph=clamp(smooth(j*1.15-i*.24)*(.55+.45*gan)+(i===7?.5*smooth(s.t/1.2):0)),nh=6*k*sin(s.t*40+i)*ph;oval(x,y+34*k,370*k,62*k,'#2a1450aa');oval(x,y+26*k,350*k,54*k,'#5a3a4e');
    // khói thành bong bóng trò chuyện (nền đặc, không viền nét đứt)
    if(ph>.05)for(let n=0;n<7;n++){const q=frac(n/7+s.t*.2+i*.13),r=k*(46+120*q);g.save();fade(ph*sin(q*PI)*.95);const X=x+k*(60*sin(n*2+i)+130*q),Y=y-k*(270+430*q);dot(X+r*.1,Y+r*.12,r,'#4a1f5e');dot(X,Y,r,n%2?'#a85a92':'#c97a9e');dot(X-r*.25,Y-r*.3,r*.5,'#e8a0b0');g.restore()}
    nuiLua(x+nh,y+20*k,k,{c:i%2?'#6a2f62':'#5a2a6a',d:'#341648',ph,lava:ph>.1?1:0,mat:k>.3?{look:[clamp((mx-x)/500,-1,1),-.8],mood:.5,shut:ph<.05?1:undefined,open:ph*(.35+.45*abs(sin(s.t*6+i*2))),smile:.5}:null});if(ph>.3){curve(x-60*k,y-20*k,x-150*k,y+30*k,x-230*k,y+44*k,'#ff7a2e',26*k*ph);glow(x-230*k,y+40*k,90*k,'#ffb03d',.7*ph)}});
  for(let i=0;i<22;i++){const q=frac(rand(i)+s.t*.13);g.save();fade(sin(q*PI)*.9*clamp(j));dot(rand(i+5)*2000-40+60*q,1080-q*980,3+5*rand(i+2),i%2?'#ffd35e':'#ff8a2e');g.restore()}done();vignette(.32)},
'nhat-thuc-day'(s){const z=s.on('Every three',.9,.1,inOut),dk=s.on('the day goes dark',.8,.2,inOut),q=clamp((s.t-s.at('It passes')+.2)/(s.at('Every three')-s.at('It passes')+.7));
  if(z<1){khong(BANG.lam,{fx:300,fy:150,seed:231});camera(lerp(960,1010,z),lerp(540,640,z),lerp(1,2.6,z*z),lerp(-.05,.03,s.p));sun(-60,130,190,{halo:2.6});const E=[1150,980],R=760;
    const lon=.7+s.t*.05;dat(E[0],E[1],R,{lon,toc:0,quang:.5,ang:-2.5,dem:.25,may:0});
    // bóng Mặt Trăng: đĩa tối mềm quét ngang, trong bóng đèn thành phố bật sáng. Ba lượt liền nhau
    for(let n=0;n<2;n++){const u=q*2.15-n*1.05;if(u<-.1||u>1.15)continue;const X=E[0]+lerp(-R*1.2,R*1.25,u),Y=E[1]-R*.52+110*sin(u*PI)*-1+n*70,rr=185;clip(()=>g.arc(E[0],E[1],R,0,TAU),()=>{g.save();fade(.35);dot(X,Y,rr*1.6,'#1a1050');g.restore();g.save();fade(.55);dot(X,Y,rr*1.22,'#150a40');g.restore();g.save();fade(.85);dot(X,Y,rr,'#0d0630');g.restore();g.save();g.beginPath();g.arc(X,Y,rr*1.1,0,TAU);g.clip();for(const a of LUCDIA)for(let i=0;i<a.length;i+=1){for(let m=0;m<3;m++){const L=a[i][0]*(.95-.12*m)+.05,B=a[i][1]*(.93-.1*m)+.04,zz=cos(B)*cos(L-lon);if(zz>.1){const x=E[0]+cos(B)*sin(L-lon)*R,y=E[1]-sin(B)*R;glow(x,y,26,'#ffd060',.7);dot(x,y,5,'#fff0b0')}}}g.restore()});
      const tx=X-230,ty=Y-470+60*n;trang(tx,ty,200,{khan:{huong:PI,bay:1,dai:1.5},toi:.75,ang:-2.6,quang:.35,mat:{look:[.9,.4],lid:.3,smile:.5,shut:undefined}})}done()}
  if(z>.45){g.save();fade(smooth((z-.45)/.4));const u=s.hit('the day goes dark'),lg=dk*(1-smooth((u-1.25)/.6)*0),sk=[['#4fc0e8','#1a0f45'],['#a8e8ee','#5a2070'],['#fff0c8','#f0705a']].map(([a,b])=>mix(a,b,lg));bg(sk[0]);box(-300,-300,2600,1400,vgrad(-40,860,...sk));if(lg>.3)stars({n:110,seed:44,a:(lg-.3)*1.4});camera(960,lerp(560,520,s.p),1.05);
    const SX=1030,SY=300,mX=lerp(SX+620,SX,lg);sun(SX,SY,70,{halo:lerp(3,1.2,lg)});if(lg>.7){for(let i=0;i<14;i++){const a=i/14*TAU+s.t*.05;g.save();fade((lg-.7)*2.4);poly([[SX+cos(a-.1)*255,SY+sin(a-.1)*255],[SX+cos(a)*(330+60*sin(i*3+s.t*2)),SY+sin(a)*(330+60*sin(i*3+s.t*2))],[SX+cos(a+.1)*255,SY+sin(a+.1)*255]],'#ffd9a8');g.restore()}glow(SX,SY,520,'#ffb08a',(lg-.7)*2)}
    trang(mX,SY+lerp(-70,0,lg),280,{quang:0,toi:1.1,c:'#4a3a80',khan:null});ring(mX,SY+lerp(-70,0,lg),279,'#ffe0b0',5*lg);
    hills(800,mix('#6ab88a','#2a1a5a',lg),{amp:40,seed:9,n:7});g.save();fade(1);city(900,{c:mix('#d98a9a','#2a1858',lg),win:lg>.5?'#ffe07a':'#a8e0f0',n:14,h:300,seed:5,lit:.65});g.restore();box(-300,900,2600,600,mix('#c98a6a','#1c1040',lg));
    for(const[x,i,k]of[[300,1,1.1],[470,3,.9],[1500,2,1.0],[1680,0,1.15]])folk(i,x,1010,k,{dir:x<900?1:-1,look:[.6,-.9],open:.35*lg,smile:.4,rh:[78,-190]});if(lg>.5)for(const x of[760,1240]){line(x,1010,x,770,'#120a2e',12);glow(x,760,170,'#ffd35e',lg);dot(x,760,17,'#fff0a0')}
    for(let i=0;i<7;i++){const X=frac(rand(i)+s.t*.05)*2100-80,Y=520+rand(i+4)*130,f=12*sin(s.t*12+i);curve(X-20,Y-f,X-9,Y-9,X,Y,'#1c1040',6);curve(X,Y,X+9,Y-9,X+20,Y-f,'#1c1040',6)}done();g.restore()}vignette(.26)},
'hoi-nhieu'(s){const a=s.on('Am I too much',.45,.1),lk=s.on('You look at',.7,.15,inOut),ty=s.on('You type',.6,.15,inOut),al=s.on('a little',.45,.1),hd=s.on('You type',.5,.5,inOut);khong(BANG.hong,{fx:300,fy:200,seed:241,dx:s.t*12});
  camera(lerp(960,1010,lk),540,lerp(1.05,1,lk),lerp(.02,-.02,s.p));trang(210,170,300,{khan:{huong:PI/2+.25,bay:.3},quang:.7,ang:2.6,toi:.4,mat:{look:[.9,.5],lid:.1,smile:-.05,brow:.7,browy:.4,mx:0}});
  const X=1210,Y=745,R=440;
  // lưng Trái Đất: khói, lửa, nước tràn ở mép phải; cánh tay cố che
  for(let i=0;i<5;i++){const u=-.95+i*.33,x=X+cos(u)*R*.95,y=Y+sin(u)*R*.95;for(let n=0;n<6;n++){const q=frac(n/6+s.t*.28+i*.2);g.save();fade(sin(q*PI)*.85);dot(x+cos(u)*q*230+20*sin(n*2),y+sin(u)*q*210-q*q*120,24+60*q,n%2?'#8a4a8a':'#6a3578');g.restore()}at(x,y,u+PI/2,.42);nuiLua(0,34,1,{c:'#7a3a5a',d:'#4a1f48',ph:.55});done()}
  dat(X,Y,R,{lon:-.2,nuoc:[-2.6,.12+.03*sin(s.t*3)],quang:.4,mx:lerp(-.28,.12,lk*(1-ty)),my:-.1,mat:{look:lk>.5&&ty<.5?[.95,-.2]:[-.9,-.5+ty*.9],brow:.8,browy:.7,smile:lerp(.05,.45,ty),open:lk>.4&&ty<.3?.25:0,blush:.7+.8*ty,lid:0,mw:32}});
  for(let i=0;i<9;i++){const u=.1+rand(i)*.9,q=frac(s.t*.55+rand(i+4));g.save();fade(1-q);dot(X+cos(u)*R*1.05+q*160,Y+sin(u)*R*.9+q*q*200-60*q,16*(1-q)+4,'#8fe0ff');g.restore()}
  // hai tay với ra sau lưng giấu
  if(hd>0){const w=14*sin(s.t*8);tayNuoc(X+R*.35,Y+R*.95,X+R*1.5,Y+R*.7,lerp(X+R*1.1,X+R*.98,hd)+w,lerp(Y+R*.6,Y-R*.12,hd),74,44,{seed:4,xoe:1.4});tayNuoc(X+R*.2,Y-R*.9,X+R*.8,Y-R*1.35,X+R*.9+w,Y-R*lerp(1.0,.62,hd),0.1+46*hd,.1+36*hd,{seed:9,xoe:1.3,giot:.4})}
  done();if(a>0)bong(690,250,'Am I too much?',{p:a,size:78,ben:-1,r:.02});if(al>0)bong(420,640,'A little.',{p:al,size:104,ben:1,r:-.04,b:'#dff6ff',c:'#0f3f7a',vien:'#2f97ea'});else if(ty>0){box(290,590,260,110,'#dff6ff',55);baCham(420,656,17,ty,'#2f97ea')}vignette(.28)}
});
// cột phun hình ô của Io
function duPhun(x,y,k,t){if(k<=.02)return;const h=300*k,w=210*k;g.save();fade(.9);g.beginPath();g.moveTo(x-10*k,y);g.quadraticCurveTo(x-14*k,y-h*.7,x-w*.3,y-h);g.bezierCurveTo(x-w,y-h*1.12,x-w*1.25,y-h*.5,x-w*1.2,y-h*.12);g.bezierCurveTo(x-w,y-h*.6,x-w*.6,y-h*.8,x,y-h*.84);g.bezierCurveTo(x+w*.6,y-h*.8,x+w,y-h*.6,x+w*1.2,y-h*.12);g.bezierCurveTo(x+w*1.25,y-h*.5,x+w,y-h*1.12,x+w*.3,y-h);g.quadraticCurveTo(x+14*k,y-h*.7,x+10*k,y);g.closePath();fill('#ffe9b8');g.restore();for(let i=0;i<14;i++){const q=frac(i/14+t*.6),a=(i%2?1:-1)*(.3+rand(i)*.9);dot(x+a*w*q,y-h*1.05*sin(min(1,q*1.15)*PI*.62)*1.02+(q>.55?(q-.55)*h*1.1:0),9*k*(1-q*.5),i%3?'#ff9a4a':'#fff6d8')}}

// ==== src/60-yen.js
// ===== G. 42.000 km: MỌI THỨ ĐỨNG YÊN =====
KZ.enter({'cung-nhip':{type:'zoom',x:960,y:420,len:.8},'trieu-dung':{type:'push',dir:'up',len:.6},'nua-kia':{type:'wipe',dir:'right',len:.6},'o-lai-day':{type:'fade',len:.4,c:'#3a1050'},'dinh-doi':{type:'push',dir:'up',len:.6},'het-an-gian':{type:'flash',len:.35,c:'#ffd0e4'}});
// quả đồi có đỉnh nhọn dùng chung cho dinh-doi và hai-phia: y theo x
const doiY=x=>300+560*pow(clamp(abs(x-960)/900,0,1.6),1.35);
function venDoi(c,o=0,x0=-400,x1=2400){g.beginPath();g.moveTo(x0,1700);for(let x=x0;x<=x1;x+=30)g.lineTo(x,doiY(x)+o);g.lineTo(x1,1700);g.closePath();fill(c)}
function congTrinh(x,yb,w,h,c,o={}){const {lit=.6,seed=1}=o;box(x,yb-h,w,h+600,c,5);box(x+w*.74,yb-h,w*.26,h+600,dark(c,.24));const n=max(2,floor(w/44));for(let r=0;r<h/58-1;r++)for(let q=0;q<n;q++)box(x+14+q*(w-24)/n,yb-h+24+r*58,20,30,rand(seed+r*7+q*3)<lit?'#ffe07a':dark(c,.35),3)}
KZ.film({
'im-lang'(s){const q=s.on('something strange',2.6,.1,inOut),e=s.hit('Everything goes')+.1,y=640;const yen=1-q,A=118*yen;bg('#1c0f45');box(-400,-400,2800,1900,vgrad(-60,660,'#160b3c','#4a2380','#c8589a','#ffb39a'));stars({n:120,seed:251});
  camera(960,lerp(520,560,q),lerp(1.12,1,q),.035*sin(s.t*2.1)*yen);const M=[1010,330],R=300;trang(M[0],M[1],R,{quang:.8,toi:.3,ang:-2.3,khan:{huong:PI-.2,bay:.7*yen,dai:1.25},mat:{ngu:smooth(e/.6)>.5?1:0,look:[0,.8],lid:.3,smile:.5,brow:-.2}});
  for(let i=0;i<4;i++){g.save();fade(.75);cloud(260+i*480+20*s.t*(i%2?1:-1)*yen,470+60*rand(i),.6+.4*rand(i+2),i%2?'#d97aa8':'#a85a9e');g.restore()}
  const S=(x,k)=>y+A*k*(sin(x*.0075-s.t*2.4)+.55*sin(x*.017+s.t*3.1))+1.5*sin(x*.02+s.t);
  // mặt nước: khi lặng thì soi gương
  g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=26)g.lineTo(x,S(x,.45));g.lineTo(2300,1500);g.closePath();fill(vgrad(y-60,1150,'#8a4a9e','#3a2a80','#1a1450'));
  if(q>.35){g.save();fade((q-.35)*1.5);g.beginPath();g.rect(-400,y+3,2800,900);g.clip();g.translate(0,2*y);g.scale(1,-1);box(-400,-300,2800,y+300,vgrad(-60,660,'#1a0e48','#54298a','#c8589a','#ffb39a'));trang(M[0],M[1],R,{quang:.8,toi:.3,khan:{huong:PI-.2,bay:0,dai:1.25},mat:{ngu:1,smile:.5,brow:-.2}});for(let i=0;i<4;i++)cloud(260+i*480,470+60*rand(i),.6+.4*rand(i+2),i%2?'#d97aa8':'#a85a9e');g.restore();g.save();fade((q-.35)*.75);box(-400,y+3,2800,900,vgrad(y,1080,'#2a1a6a22','#1c1050cc'));for(let i=0;i<9;i++)box(200+i*190-60*rand(i),y+30+i*i*5,150+120*rand(i+3),3,'#ffe0f0aa',2);g.restore()}
  // sóng lớp trước, bọt
  if(yen>.02){for(const[k,o,c]of[[.8,120,'#4a3aa0'],[1.15,250,'#35297f']]){g.save();fade(min(1,yen*2.2));g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=26)g.lineTo(x,S(x+o*3,k)+o);g.lineTo(2300,1500);g.closePath();fill(c);g.beginPath();for(let x=-300;x<=2300;x+=26)g.lineTo(x,S(x+o*3,k)+o);pen('#e0d0ff',8);g.restore()}for(let i=0;i<26;i++){const u=frac(rand(i)+s.t*.7);g.save();fade((1-u)*yen);dot(rand(i+3)*1960-20,y+90-u*200+u*u*160,11*(1-u)+3,'#f2e6ff');g.restore()}}
  const bx=560,by=lerp(S(bx+360,.8)+120,y+56,q),a=atan2(S(bx+390,.8)-S(bx+330,.8),60)*yen;thuyen(bx,by,1.15,{rot:a,den:1});if(q>.5){g.save();fade((q-.5)*.7);at(bx,by+78,0,1.15,-1.15);thuyen(0,0,1,{den:1});done();g.restore()}
  if(e>.2)for(let i=0;i<3;i++){const u=(e-.2-i*.8)/2.6;if(u>0&&u<1){g.save();fade((1-u)*.6);g.beginPath();g.ellipse(bx,by+38,170+u*520,22+u*62,0,0,TAU);pen('#ffe0f0',4);g.restore()}}
  done();kmTag('42,000 km',1560,860,s.on('forty-two',.45,.1)*(1-s.on('something strange',.4,.0)),{size:92});vignette(.3)},
'cung-nhip'(s){const z=s.on('Seen from the ground',.9,.3,inOut),st=s.on('stops in the sky',.5,.2),th=-.5+s.t*TAU/5.2;
  if(z<1){khong(BANG.hong,{fx:960,fy:540,seed:261,chom:0,lua:0,n:0});
    // sao kéo vệt tròn quanh đôi bạn
    camera(960,540,lerp(1,1.7,z*z));for(let i=0;i<70;i++){const r=300+rand(i)*900,a=rand(i+9)*TAU-s.t*.12*0;g.save();fade(.25+.4*rand(i+4));ring(960,540,r,i%4?'#e8d0ff':'#ffd0a0',2+2.4*rand(i+2),a+th*.35,a+th*.35+.25+.35*rand(i+6));g.restore()}
    ring(960,540,470,'#ffffff44',5);const E=[960-cos(th)*40,540-sin(th)*40],M=[960+cos(th)*430,540+sin(th)*430];
    // một vệt bước nhảy trên quỹ đạo
    for(let i=0;i<26;i++){g.save();fade(.6*(1-i/26));dot(960+cos(th-i*.05)*430,540+sin(th-i*.05)*430,30*(1-i/28),i%2?'#ffb0d0':'#ffffff');g.restore()}
    dat(E[0],E[1],186,{cuc:1,lon:-th+.6,toc:0,nuoc:[th,.24],ang:-2.4,quang:.6});
    const p=k=>[E[0]+cos(th)*k,E[1]+sin(th)*k];for(const d of[-1,1]){const n=[-sin(th)*d*54,cos(th)*d*54],a=p(196),h=p(292),m=p(388);tayNuoc(a[0]+n[0],a[1]+n[1],p(250)[0]+n[0]*1.6,p(250)[1]+n[1]*1.6,h[0]+n[0]*.8,h[1]+n[1]*.8,30,17,{nam:1,giot:0,seed:d+2});tayBac(m[0]+n[0],m[1]+n[1],h[0]+n[0]*.8,h[1]+n[1]*.8,17,{bend:d})}
    trang(M[0],M[1],104,{khan:{huong:th-PI/2,bay:1,dai:1.6},quang:.7,mat:{look:[-cos(th),-sin(th)],smile:.95,blush:1,lid:.15,browy:.4}});at(E[0],E[1],0,1.35);khuonMat({da:'#2f8fe8',iris:'#1d1a5c',may:1,look:[cos(th),sin(th)],smile:.95,blush:1,lid:.05,browy:.5,open:.2+.1*sin(s.t*4)});done();
    for(let i=0;i<5;i++){const u=frac(s.t*.4+i/5),a=th+i*1.3;g.save();fade(sin(u*PI)*.9);const x=960+cos(a)*(560+60*u),y=540+sin(a)*(420+40*u);dot(x,y,12,'#ffd8e8');line(x+10,y,x+10,y-44,'#ffd8e8',6);curve(x+10,y-44,x+30,y-38,x+28,y-16,'#ffd8e8',6);g.restore()}done()}
  if(z>.4){g.save();fade(smooth((z-.4)/.4));const v=s.t-s.at('Seen from the ground'),dd=frac(v/3.2+.02),ng=clamp(.5+1.4*sin(dd*TAU));bg(mix('#130a38','#4fb8dc',ng));box(-300,-300,2600,1300,vgrad(-40,820,mix('#130a38','#4fb8dc',ng),mix('#4a2380','#a8e0e8',ng),mix('#c8589a','#ffe6c0',ng)));camera(lerp(1040,960,s.p),lerp(600,540,s.p),lerp(1.16,1.02,s.p));
    if(ng<.8)for(let i=0;i<46;i++){const r=150+rand(i)*1000,a=rand(i+9)*TAU+v*.5;g.save();fade((.8-ng)*(.4+.5*rand(i+4)));ring(300,330,r,i%4?'#ffffff':'#ffd8a0',3,a,a+.16);g.restore()}
    const sx=lerp(-250,2150,clamp(dd*2)),sy=560-420*sin(clamp(dd*2)*PI);if(dd<.5)sun(sx,sy,70);
    // Mặt Trăng đứng yên giữa trời, chỉ pha sáng quét qua
    trang(1010,270,226,{khan:{huong:.35,bay:.12,dai:1.3},quang:.7,toi:.65,ang:-PI+dd*TAU*.5,mat:{look:[-.55,.9],smile:.8,lid:.25,brow:-.1,shut:undefined}});
    hills(720,mix('#4a2a80','#6ac0a0',ng),{amp:50,seed:8,n:7});hills(820,mix('#33206a','#4aa588',ng),{amp:40,seed:12,n:8});hills(930,mix('#1f1450','#2f8a6a',ng),{amp:22,seed:15,n:8});tree(1560,960,1.7,{c:mix('#3a2a7a','#2f9f6a',ng),tr:'#3a1f4a',seed:3});
    folk(3,420,1000,1.35,{look:[.7,-.9],smile:.8,rh:[96,-206],pose:'stand'});folk(4,640,1010,1.05,{look:[.6,-.9],smile:.6,open:.2});
    if(st>0){g.save();fade(st);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;line(1010+cos(a)*278,270+sin(a)*250,1010+cos(a)*330,270+sin(a)*296,'#ffffff',10)}g.restore();shock(1010,270,s.hit('stops in the sky')+.15,{r:420,w:22})}done();g.restore()}vignette(.26)},
// máy đi dọc một tòa tháp: từ mặt phố dưới nước lên tới mặt nước
'trieu-dung'(s){const up=inOut((s.t-s.at('But it no longer')+.4)/(s.at('and there it stays')-s.at('But it no longer')+.2)),yS=-1500,cy=lerp(560,yS+140,up),n=s.on('four hundred',.5,.15);bg('#04142e');camera(960,cy,lerp(1.06,1,up)+.02*s.p,lerp(.02,0,up));
  box(-400,yS-900,2800,900,vgrad(yS-900,yS,'#2a1055','#8a3a8e','#ffa0a0'));g.save();g.translate(0,yS-540);stars({n:60,seed:271,a:.8});g.restore();trang(1500,yS-250,250,{khan:{huong:.3,bay:.05,dai:1.1},quang:.7,ang:2.4,toi:.35,mat:{look:[-.7,.8],lid:.3,smile:.6}});
  box(-400,yS,2800,3300,vgrad(yS,1100,'#2f9fc8','#146a9c','#0b3f74','#061f48'));for(let k=0;k<3;k++){g.save();g.translate(0,yS+k*640);lightShafts({n:6,c:'#bff6ff',a:.12-.03*k,y:0,h:900,seed:4+k});g.restore()}
  // thành phố dưới nước: hai lớp xa rồi tháp chính
  for(let i=0;i<9;i++)congTrinh(-160+i*250,1040,170,500+900*rand(i+3),'#1a5a8c',{seed:i,lit:.18});for(let i=0;i<7;i++)congTrinh(-120+i*330+(i>2?170:0),1060,200,320+520*rand(i+8),'#124a78',{seed:i+20,lit:.25});
  const X=760,w=250,top=yS-330;box(X,top+240,w,3400,'#e8708a',4);box(X+w*.7,top+240,w*.3,3400,'#a83e72');poly([[X-14,top+246],[X+w/2,top+40],[X+w+14,top+246]],'#ffb06a');poly([[X+w/2,top+40],[X+w+14,top+246],[X+w*.66,top+246]],'#d9784f');line(X+w/2,top+46,X+w/2,top-70,'#ffb06a',11);dot(X+w/2,top-76,13,frac(s.t)<.5?'#ff4060':'#ffd0d8');for(let r=0;r<42;r++)for(let q=0;q<4;q++)box(X+20+q*57,top+280+r*62,34,40,rand(r*5+q)<.5?'#ffe07a':'#7a2a5e',4);
  g.save();fade(.34);box(X-20,yS,w+40,3400,'#1a78a8');g.restore();
  // mặt phố: đèn, xe đậu, cây rong mới mọc; đàn cá qua lại giữa nhà
  box(-400,1010,2800,900,'#0a2a50');box(-400,1010,2800,14,'#2a5a8a');for(let i=0;i<7;i++){const x=60+i*310;line(x,1012,x,820,'#1c3f6e',12);path(`M${x-26} 824h52l-12-34h-28Z`,'#1c3f6e');glow(x,830,90,'#ffe07a',.35)}for(let i=0;i<4;i++){const x=180+i*470;box(x,952,170,46,THUNG[i+1],20);box(x+34,918,100,46,THUNG[i+1],18);box(x+46,926,34,28,'#a8e0f0',5);box(x+88,926,34,28,'#a8e0f0',5);dot(x+38,1000,19,'#061c3a');dot(x+134,1000,19,'#061c3a')}
  for(let i=0;i<30;i++){const y=1000-rand(i+1)*2350,d=i%2?1:-1,x=frac(rand(i)+d*s.t*.035*(1+i%3))*2300-190;fish(x,y,.42+.42*rand(i+4),{dir:d,c:['#ffd35e','#ff8a5a','#7fe0ff','#ff9ac0'][i%4],f:'#fff0d8',seed:i})}for(let i=0;i<46;i++){const u=frac(rand(i)+s.t*.05),y=1000-u*2450;g.save();fade(.6);ring(rand(i+3)*1960,y,6+13*rand(i+5),'#d6fbff',3);g.restore()}
  // thước chạy dọc tháp
  const rx=1150;line(rx,1010,rx,yS+8,'#fff4e6',12);for(let i=0;i<=40;i++)line(rx,1010-i*62.5,rx+(i%5?26:54),1010-i*62.5,'#fff4e6',i%5?5:9);
  g.save();fade(.6);for(let i=0;i<10;i++)box(-200+i*240+30*sin(s.t*.4+i),yS+22+i*7,150,5,'#e8ffff',3);g.restore();line(-400,yS,2400,yS,'#e8ffff',9);thuyen(430,yS+8,1.15,{den:1,rot:0});if(n>0){poly([[rx+60,yS],[rx+104,yS-34],[rx+104,yS+34]],'#c2264f');tag(rx+300,yS+150,'400 m',{p:n,size:130,b:'#c2264f'})}done();vignette(.32)},
'nua-kia'(s){const o=s.on('The other half',.8,.25,inOut),v=max(0,s.hit('The other half'));bg('#12083a');const d=lerp(0,-.0,o);camera(960,lerp(420,560,o),lerp(1.14,1,o),0);
  // nửa trên: bãi cỏ sáng trăng
  clip(()=>g.rect(-400,-400,2800,942),()=>{box(-400,-400,2800,1000,vgrad(-60,520,'#2a1468','#7a3a9e','#ff9ab0'));trang(960,190,232,{khan:{huong:.3,bay:.2,dai:1.2},quang:1,toi:.2,ang:2.4,mat:{look:[.3*sin(s.t),.9],lid:.3,smile:.7}});hills(440,'#5a3a9e',{amp:30,seed:5,n:7,base:700});for(const[x,i,k,D]of[[330,0,.78,1],[470,3,.7,1],[1420,2,.8,-1],[1560,1,.72,-1],[1250,4,.6,-1],[690,1,.58,1]])folk(i,x,540,k,{pose:i%2?'stand':'sit',dir:D,look:[.7,-.8],smile:.8});for(let i=0;i<6;i++)tree(60+i*370+40*rand(i),544,.4+.2*rand(i+2),{c:'#4a4ab0',tr:'#3a2070',seed:i})});
  // nửa dưới lộn ngược: trời trống
  g.save();g.beginPath();g.rect(-400,538,2800,1400);g.clip();g.translate(0,1080);g.scale(1,-1);box(-400,-500,2800,1060,vgrad(-160,520,'#050a24','#0d2050','#1c4a7a'));g.save();fade(.9);stars({n:90,seed:281,a:.8});g.restore();hills(470,'#0f2a50',{amp:26,seed:15,n:7,base:700});for(let i=0;i<5;i++)tree(120+i*420,544,.45+.2*rand(i+4),{c:'#123f5e',tr:'#0a2040',seed:i+3,kind:'pine'});
  // người với kính thiên văn quét tìm
  const a=-.75+.42*sin(v*1.5);const X=860;for(const q of[-1,0,1])line(X,440,X+q*46,540,'#2a4a78',9);at(X,432,a);box(-70,-20,190,40,'#e8a04a',8);box(110,-26,34,52,'#ffcf6a',6);box(-96,-13,32,26,'#a8602e',4);done();folk(1,700,542,1.02,{look:[.9,-.55+.3*sin(v*1.5)],smile:-.15,mood:.6,rh:[82,-108],lean:.06});
  g.save();fade(.55*(.6+.4*sin(s.t*2)));g.setLineDash([12,16]);ring(1240,180,130,'#8fb0e0',5);g.restore();g.restore();
  // đường chân trời chung: rìa Trái Đất
  box(-400,528,2800,24,'#0a0626');line(-400,528,2400,528,'#ffb0c8',5);line(-400,552,2400,552,'#3a70a8',5);done();vignette(.3)},
// hai khuôn mặt nghiêng rất gần, tay nước và tay bạc chụm thành hình tim
'o-lai-day'(s){const f=s.on('face to face',.8,.35,inOut),h=s.on('face to face',1.1,-.2,inOut),b=s.on('can we stay here',.5,.12);bg('#3a1050','#a03c80','#ffb090');for(let i=6;i>0;i--){g.save();fade(.11);dot(960,480,i*170+12*sin(s.t+i),'#ffe0c8');g.restore()}camera(960,lerp(560,540,s.p),lerp(1.2,1.03,smooth(s.t/3))+.03*s.p,.01*sin(s.t*.8));motes(34,{c:['#ffffff','#ffd8e4','#ffe7a0'],r:6,a:.7,dy:-.01});
  const ex=lerp(60,150,f),mx=lerp(1900,1745,f),n=5*sin(s.t*1.3);dat(ex,600+n,560,{nuoc:[-.02,.12],lon:-1.1,mx:.42,my:-.1,ms:.8,ang:-1.2,dem:.35,quang:.5,hat:[0,'#ffd0c0',.6],mat:{look:[.95,-.06],smile:.85,blush:1.3,lid:.22,brow:.2,browy:.3,shut:s.t>s.at('the two of you')&&frac(s.t/3)<.05?1:0}});
  trang(mx,570-n,430,{khan:{huong:.2,bay:.05,dai:1},quang:.6,ang:-1.9,toi:.3,mx:-.4,my:.02,ms:.85,mat:{look:[-.95,.05],smile:.8,blush:1.2,lid:.3,brow:.1}});
  // trái tim bằng hai cánh tay
  if(h>0){const c=[960,430-14*sin(s.t*2)],r=1+.03*sin(s.t*4);g.save();fade(h*.35);glow(c[0],c[1]+30,300,'#fff0c0',.8);g.restore();const L=k=>{const t=k*PI;return[-16*pow(sin(t),3),-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))]},sc=11.5*r;for(const d of[1,-1]){const C=d>0?['#3aa5f5','#a9ecff','#2a7fd0']:['#cdc8ea','#ffffff','#9f98cc'];const m=floor(44*clamp(h*1.05));const pts=[];for(let i=44;i>=44-m;i--){const p=L(i/44);pts.push([c[0]+p[0]*sc*d,c[1]+p[1]*sc])}if(pts.length>2){smoothPts(pts,false);pen(C[2],50);smoothPts(pts,false);pen(C[0],42);smoothPts(pts.map(([x,y])=>[x-5,y-7]),false);pen(C[1],9);const e=pts[pts.length-1];dot(e[0],e[1],27,C[0])}
      // vai nối về thân
      const p0=[c[0],c[1]+17*sc];d>0?tayNuoc(ex+430,840,700,900,p0[0]-6,p0[1]-4,80,24,{tay:0,giot:.4}):(curve(mx-330,800,1290,880,p0[0]+6,p0[1]-4,C[2],58),curve(mx-330,800,1290,880,p0[0]+6,p0[1]-4,C[0],48))}}
  if(b>0)bong(960,140,'Can we stay here?',{p:b,size:80,ben:1,r:-.02});done();vignette(.22)},
'dinh-doi'(s){const no=s.on('the answer is no',.5,.1),r=s.on('A ball can rest',.8,.35,inOut),t2=s.on('but not for long',.6,.1),wob1=(.10+.5*t2)*sin(s.t*2.3)*(.4+.6*r),X=1080,Y0=250,by=Y0-70+abs(wob1)*14,bx=X+wob1*80;bg('#0a3a5a','#1f97a0','#c8f7d8');
  for(let i=5;i>0;i--){g.save();fade(.12);dot(X,220,i*200,'#eafff0');g.restore()}camera(lerp(960,X+10,r),lerp(560,300,r),lerp(1,2.05,r)-.12*t2,lerp(.03,-.03,s.p));
  for(let i=0;i<6;i++)cloud(frac(rand(i+3)+s.t*.012)*2500-260,120+rand(i+9)*430,.6+.6*rand(i),i%2?'#eafff6':'#bff0e4');
  // ngọn đồi nhìn từ chân: hai sườn cong vút, lối mòn ngoằn ngoèo
  peaks(820,'#2a8f98',{n:5,h:330,seed:7,snow:'#d8fff0'});const D=(w,c,dx=0)=>{g.beginPath();g.moveTo(X-1500*w,1300);g.bezierCurveTo(X-560*w,1040,X-150*w,560,X-26*w+dx,Y0);g.quadraticCurveTo(X,Y0-14,X+26*w+dx,Y0);g.bezierCurveTo(X+150*w,560,X+560*w,1040,X+1500*w,1300);g.closePath();fill(c)};
  D(1.12,'#1a7a6e');D(1,'#3fb47a');g.save();D(1,'#3fb47a');g.clip();g.beginPath();g.moveTo(X,Y0-20);g.bezierCurveTo(X+40,520,X-60,900,X+260,1400);g.lineTo(2600,1400);g.lineTo(2600,Y0-20);g.closePath();fill('#2a9470');
  g.beginPath();[[1080,262],[1112,330],[1040,410],[1160,510],[960,630],[1260,780],[760,960],[1400,1200]].forEach(([x,y],i,A)=>{if(!i)g.moveTo(x,y);else{const p=A[i-1];g.bezierCurveTo(p[0],(p[1]+y)/2,x,(p[1]+y)/2,x,y)}});pen('#ffe9b8',26);for(let i=0;i<30;i++){const y=420+rand(i)*640,x=X+(rand(i+5)-.5)*(y-200)*1.9;curve(x-14,y,x-8,y-20,x-18,y-32,'#a8f0b0',5);curve(x,y,x+4,y-22,x+16,y-32,'#a8f0b0',5);if(i%4===0)dot(x+4,y-38,8,['#ffd35e','#ff8fb0','#ffffff'][i%3])}g.restore();
  for(let i=0;i<8;i++){const y=[560,640,730,830,900,600,760,860][i],d=i%2?1:-1,x=X+d*(y-250)*(.34+.22*rand(i));tree(x,y,.24+.0007*(y-400),{c:i%3?'#1f8a6a':'#48c08a',tr:'#6a3a4a',seed:i,sway:.07,kind:i%3?'round':'pine'})}
  softShadow(bx,Y0-2,46,9,.4);trang(bx,by,70,{rot:wob1*1.3,quang:.7,khan:{huong:.12,bay:.7+.3*t2,dai:1.6},mat:{look:[wob1*1.6,.4],smile:lerp(.4,-.2,t2),open:.35*t2*abs(sin(s.t*2.3)),brow:.3+.7*max(no*(1-r),t2),browy:t2,lid:.1*(1-t2),r:20,gap:36}});
  // Đom chống một bên cho bóng khỏi lăn
  const Q=[bx-150,by-6];dom(Q[0],Q[1],.68,{dir:1,look:[.7,.1],mood:.8*max(t2,no*(1-r)),smile:.7-.8*max(t2,no*(1-r)),open:.4*t2,glow:.7,lh:[(bx-60-Q[0])/.68,(by+22-Q[1])/.68],rh:[(bx-62-Q[0])/.68,(by-22-Q[1])/.68]});
  for(let i=0;i<11;i++){const u=frac(s.t*.32+rand(i)),x=lerp(100,2100,u),y=90+rand(i+4)*560+30*sin(u*9);g.save();fade(.8*sin(u*PI));i%3?curve(x,y,x+60,y-20,x+150,y,'#ffffff',4):oval(x,y,12,6,i%2?'#ffd35e':'#ff9ac0',u*14);g.restore()}done();
  if(r<1){g.save();g.translate(0,r*500);leafy(-20,1100,1.5,.5,{a:'#0a3f55',b:'#127a70'});leafy(1960,1110,1.35,-.5,{a:'#0a3f55',b:'#127a70'});g.restore()}vignette(.22)},
// cắt ngang quả đồi: hai dốc hai màu, Trái Đất ngồi dưới chân dốc bên trái
'hai-phia'(s){const o=s.on('push the Moon',.7,.4,inOut),i1=s.on('A little closer',.8,.1,inOut),l=s.t<s.at('leans in')-.2?0:pow(clamp((s.t-s.at('leans in')+.2)/(s.d-s.at('leans in')-.1)),2),a=170*o*(1-i1)-150*i1*(1-.75*s.on('And tonight',.5,.0))*(l>0?1:1)-330*l;
  const bx=960+a,y0=doiY(bx),sl=atan2(doiY(bx+12)-doiY(bx-12),24),R=92,bX=bx+sin(sl)*R,bY=y0-cos(sl)*R;bg('#1c0b3a','#5a1f6a','#ff9a86');for(let i=5;i>0;i--){g.save();fade(.1);dot(1050,260,i*220,'#ffc0a8');g.restore()}stars({n:80,seed:291});
  camera(lerp(930,790,l),lerp(540,570,l),lerp(1.16,1.0,smooth(s.t/2))+.22*l,lerp(0,-.05,l));  // hai dốc
  venDoi('#7a2a6a',44);g.save();g.beginPath();g.rect(-600,-300,1560,2200);g.clip();venDoi('#5a4ac0',22);venDoi('#7a6af0');g.restore();g.save();g.beginPath();g.rect(960,-300,1700,2200);g.clip();venDoi('#d94a6a',22);venDoi('#ff7a86');g.restore();
  // mũi tên chìm trong sườn, sáng khi được nhắc tới
  for(let i=0;i<4;i++)for(const d of[-1,1]){const x=960+d*(260+i*170),y=doiY(x)+100,t=atan2(doiY(x+d*20)-doiY(x),d*20),on=d>0?o*(1-i1*.8):i1,pu=.5+.5*sin(s.t*6-i*1.1);g.save();fade(.2+.8*on*(.5+.5*pu));at(x,y,t);poly([[-60,-56],[40,0],[-60,56],[-24,0]],'#ffffff');done();g.restore()}
  line(960,doiY(960)-4,960,doiY(960)-150*(1-l),'#fff0e0',l<1?6:0.1);if(l<.9)poly([[960,doiY(960)-150],[1016,doiY(960)-128],[960,doiY(960)-106]],'#ffd35e');
  // vân dốc, mây và Trái Đất ngồi trước chân dốc
  for(const d of[-1,1])for(let k=1;k<5;k++){g.save();fade(.22);g.beginPath();for(let i=0;i<=26;i++){const x=960+d*(14+i*50);i?g.lineTo(x,doiY(x)+k*150):g.moveTo(x,doiY(x)+k*150)}pen('#ffffff',7);g.restore()}for(let i=0;i<5;i++)cloud([1330,1640,520,1800,1180][i]+14*sin(s.t*.6+i),[760,560,930,950,1000][i],[.8,.55,.7,.9,.6][i],i%2?'#ffd0c8':'#e8b8e0');
  dat(150,985,390,{nuoc:[-.6,.12+.05*sin(s.t*3)*i1+.16*l],mx:.12,my:-.34,ms:.9,quang:.5,mat:{look:[.8,-.85],open:.35*l+.15*o,browy:.6+.5*l,brow:.5,smile:lerp(.2,.4,l),lid:0}});
  // tay nước với lên từ Trái Đất khi trăng lăn vào
  if(l>0)tayNuoc(400,800,520,760,lerp(470,560,l),lerp(800,640,l),60,36,{seed:3,giot:1});
  if(l>0)for(let i=0;i<7;i++){const x=bx+60+i*44,yy=doiY(x);g.save();fade((1-i/7)*.7*min(1,l*4));dot(x,yy-16-10*rand(i),20*(1-i/9),'#ffd8e0');g.restore()}
  trang(bX,bY,R,{rot:a*.0045,quang:.7,khan:{huong:l>0?-.5:a>0?PI:0,bay:.5+.5*l,dai:1.6},mat:{look:[a>20&&l<=0?.9:-.9,.2],brow:.7,browy:.5,smile:lerp(.1,.7,l),open:.45*l,r:20,gap:36}});done();vignette(.28)},
'het-an-gian'(s){const k=clamp((s.t+.2)/s.d),th=2.6+s.t*(1.0+.17*s.t),r0=k=>lerp(640,300,k),C=[1010,560],r=r0(k),ti=.62;khong(BANG.man,{fx:C[0],fy:C[1],seed:301,lua:0,dx:s.t*20});const px=C[0]+cos(th)*r,py=C[1]+sin(th)*r*ti;camera(lerp(960,C[0]+cos(th)*r*.35,.8),lerp(540,C[1]+sin(th)*r*ti*.35,.8),lerp(1.0,1.36,k),lerp(-.06,.08,k));
  // đường xoắn vào, các vòng sẽ đi còn nét mờ
  for(let i=0;i<4;i++){g.save();fade(.18+.07*i);g.beginPath();g.ellipse(C[0],C[1],640-i*110,(640-i*110)*ti,0,0,TAU);pen('#ff9ac0',4);g.restore()}for(let i=0;i<46;i++){const u=i/46,rr=r+u*95,a=th-u*4.4;g.save();fade(.8*(1-u));dot(C[0]+cos(a)*rr,C[1]+sin(a)*rr*ti,24*(1-u)+3,i%2?'#ffd0e0':'#ff8ab0');g.restore()}
  // các mốc 1/2, 1/3, 1/4 của sợi chỉ cuộn lại rồi bay đi
  for(let i=0;i<5;i++){const q=clamp(s.t*.55-i*.12);if(q<1){at(lerp(300+i*330,1700+i*80,q*q),lerp(1010-30*i,-160,q),q*7);line(0,-44,0,44,'#ffd35e',12);line(-60,0,60,0,'#ffe3f0',8);done()}}
  const sau=sin(th)<0,ve=()=>trang(px,py,lerp(104,150,k)*(1+.14*sin(th)),{khan:{huong:th-PI/2,bay:1,dai:1.8},quang:.7,rot:.12*sin(s.t*3),mat:{look:[clamp((C[0]-px)/260,-1,1),clamp((C[1]-py)/200,-1,1)],open:.35,browy:1,brow:.7,smile:.1,lid:0,r:20,gap:36}});if(sau)ve();dat(C[0],C[1],206,{nuoc:[atan2(py-C[1],px-C[0]),.34+.1*k],lon:s.t*.6,quang:.6,mat:{look:[clamp((px-C[0])/300,-1,1),clamp((py-C[1])/200,-1,1)],browy:.9,brow:.6,open:.25,smile:.1}});if(!sau)ve();done();vignette(.3)}
});

// ==== src/70-roi.js
// ===== H–I. TỰ RƠI, GIỚI HẠN ROCHE, VÀNH ĐAI =====
KZ.enter({'phobos':{type:'wipe',dir:'left',len:.6},'moc-tay':{type:'fade',len:.4,c:'#2a0a2e'},'vet-nut':{type:'zoom',x:1100,y:380,len:.8},'nhan-cuoi':{type:'fade',len:.4,c:'#0d0524'},'tu-giu':{type:'zoom',x:1240,y:520,len:.8},'thanh-vanh':{type:'fade',len:.4,c:'#cfe6ff'},'vong-cung':{type:'wipe',dir:'up',len:.7},'dem-dau-tien':{type:'fade',len:.4,c:'#ffb060'}});
function xeSaoHoa(x,y,k,o={}){const {look=0,t=T,lan=0}=o;at(x,y,0,k);softShadow(0,6,190,18,.4);for(const q of[-120,0,120]){at(q,-28,lan);dot(0,0,34,'#2a1a3e');dot(0,0,20,'#8a7ab0');for(let i=0;i<6;i++)line(0,0,cos(i*TAU/6)*32,sin(i*TAU/6)*32,'#4a3a6a',5);done()}line(-120,-34,0,-70,'#d8d4ea',10);line(120,-34,0,-70,'#d8d4ea',10);line(0,-34,0,-80,'#d8d4ea',10);box(-150,-132,290,56,'#f4f0ff',10);box(60,-132,80,56,'#c9c2e4',10);box(-140,-148,190,18,'#3a5ac0',4);for(let i=0;i<5;i++)line(-130+i*40,-148,-130+i*40,-130,'#7fa0ff',3);line(92,-132,92,-250,'#d8d4ea',13);at(92,-262,look);box(-46,-34,100,56,'#f4f0ff',12);box(-46,8,100,14,'#c9c2e4',6);dot(30,-8,19,'#1c1236');dot(30,-8,11,'#5fd0ff');dot(26,-13,4,'#ffffff');dot(-14,-8,12,'#1c1236');done();line(-110,-148,-134,-226,'#d8d4ea',6);oval(-138,-232,34,13,'#f4f0ff',-.4);done()}
// mảnh trăng: đa giác xám có cạnh sáng
function manh(x,y,r,i,rot,c='#c9c5e2'){at(x,y,rot);const n=6+i%3,P=Array.from({length:n},(_,j)=>{const a=j/n*TAU,k=r*(.72+.42*rand(i*5+j));return[cos(a)*k,sin(a)*k]});poly(P,dark(c,.25));poly(P.map(([a,b])=>[a*.8-r*.1,b*.8-r*.12]),c);if(r>24){dot(r*.12,r*.02,r*.16,dark(c,.2));dot(-r*.3,-r*.25,r*.1,dark(c,.16))}done()}
KZ.film({
'phobos'(s){const w=inOut((s.t-.9)/2.0),d=s.on('is sinking',2.4,.1,inOut),m=s.on('almost two meters',.5,.12),u=clamp(s.t/s.d);bg('#5a1f2e');box(-400,-400,2800,1500,vgrad(-60,800,'#3a1638','#a8443a','#f09a5a','#ffd8a0'));stars({n:50,seed:311,a:.7});
  camera(lerp(560,960,w),lerp(660,540,w),lerp(1.85,1,w),.0);sun(1640,560,38,{halo:3,c:'#dff2ff',hot:'#ffffff',edge:'#9fc8f0'});
  // Phobos: củ khoai có hố lớn, bay thấp ngang trời
  const px=lerp(560,1330,smooth(u*1.02)),py=lerp(190,330,d)-60*sin(u*PI),R=132;g.save();g.setLineDash([10,20]);curve(300,250,900,60,1640,300,'#fff0d8',5);g.restore();for(let i=0;i<3;i++){const q=frac(s.t*.9+i/3);g.save();fade(d*sin(q*PI));const y=py+R+20+q*90;poly([[px-34,y],[px,y+30],[px+34,y],[px,y+12]],'#ffffff');g.restore()}
  at(px,py,-.25+.12*sin(s.t*.6));const P=blobPts(0,0,R,{n:11,amp:.09,seed:9,t:0,sy:.74});smoothPts(P);fill('#a88a86');g.save();smoothPts(P);g.clip();oval(R*.35,R*.4,R*1.05,R*.62,'#7f625f');oval(-R*.2,-R*.24,R*.98,R*.56,'#bda09a');oval(-R*.55,-R*.08,R*.3,R*.34,'#7f625f');oval(-R*.52,-R*.04,R*.23,R*.27,'#937370');for(let i=0;i<9;i++)dot((rand(i)-.35)*R*1.5,(rand(i+4)-.5)*R,R*(.04+.07*rand(i+7)),'#8a6b68');for(let i=0;i<5;i++)curve(-R*.3,-R*.5+i*18,R*.3,-R*.6+i*24,R*.95,-R*.2+i*20,'#937370',4);g.restore();eyes(R*.22,-R*.02,17,{gap:2.6,look:[.2,.9],mood:.7,bc:'#4a2f38'});mouth(R*.22,R*.26,26,{smile:-.1,open:.25*d,c:'#4a2f38'});done();
  // cồn cát ba lớp, gió bụi
  peaks(730,'#a04a40',{n:6,h:210,seed:14,snow:null,sh:'#7f3438'});hills(760,'#c2603e',{amp:46,seed:21,n:6});hills(860,'#d9783f',{amp:40,seed:24,n:7});for(let i=0;i<6;i++)curve(-100+i*380,880+20*(i%2),60+i*380,850,240+i*380,890,'#f0a060',7);
  g.save();fade(.5);for(let i=0;i<9;i++){const q=frac(rand(i)+s.t*.05),x=lerp(-200,2100,q);box(x,770+rand(i+3)*180,200,7,'#ffd8a8',4)}g.restore();
  hills(975,'#a8482f',{amp:24,seed:29,n:7});for(let i=0;i<3;i++)rock([140,1180,1760][i],[1000,1020,1010][i],[60,36,80][i],{c:'#8a3a30',seed:i+3});for(const k of[-1,1])g.save(),fade(.5),curve(-200,1010+k*10,200,985+k*10,560+40*u,975+k*12,'#7f3028',12),g.restore();
  const rx=lerp(470,600,smooth(u));xeSaoHoa(rx,985,1.12,{look:atan2(py-690,px-rx)+.18,lan:s.t*1.1*(1-smooth((u-.8)/.2))});
  if(m>0)tag(1430,700,'2 m / 100 years',{p:m,size:84,b:'#5a1d3e'});done();vignette(.3)},
'moc-tay'(s){const a=s.at('It rises'),u=clamp((s.t-.4)/(s.d-.3)),m=s.on('Thirty thousand',.45,.0),w=s.on('in the west',.5,.2),e=s.on('in the east',.5,.2),X=lerp(-60,1980,smooth(u*.98)),Y=930-690*sin(clamp(u*1.0)*PI*.98),R=430,L=clamp(sin(u*PI)*1.3);
  bg('#1c1048');box(-400,-400,2800,1500,vgrad(-80,820,mix('#160c3c','#3a2a8a',L),mix('#4a2380','#9a4aa8',L),mix('#e0688a','#ffb0a0',L)));stars({n:110,seed:321,a:1-.5*L});camera(960+(X-960)*.06,lerp(560,530,sin(u*PI)),1.05,(X-960)*.00002);
  sun(lerp(1750,330,u),lerp(330,640,u*u),58,{halo:2.6});for(let i=1;i<7;i++){g.save();fade(.1*(1-i/7));dot(X-i*70,Y+i*26*(u<.5?1:-1),R*(1-i*.02),'#ffffff');g.restore()}
  trang(X,Y,R,{khan:{huong:PI-.25,bay:1,dai:1.5},quang:.55,ang:-.4,toi:.45,rot:lerp(-.3,.3,u),mat:{look:[.7,.6],lid:.05,smile:.3,brow:.4,browy:.6,open:.15}});for(let i=0;i<6;i++)cloud(frac(rand(i+4)-s.t*.03)*2500-280,lerp(260,620,rand(i+8)),.7+.6*rand(i),i%2?'#f0a0b8':'#c87ab8');
  peaks(860,'#4a2a7a',{n:7,h:330,seed:31,snow:'#ffc8d0',sh:'#36205f'});peaks(930,'#33195f',{n:6,h:210,seed:36,snow:null,sh:'#26124a'});hills(915,'#1f0f42',{amp:20,seed:4,n:8});
  for(let i=0;i<5;i++){const x=frac(rand(i)+s.t*.09)*2200-100,y=520+rand(i+5)*150,f=13*sin(s.t*13+i);curve(x-24,y-f,x-10,y-10,x,y,'#150a30',7);curve(x,y,x+10,y-10,x+24,y-f,'#150a30',7)}
  // mái nhà tiền cảnh và chong chóng chỉ hướng gió
  poly([[520,1200],[960,840],[1400,1200]],'#150a30');poly([[960,840],[1400,1200],[1130,1200]],'#0d0622');line(960,850,960,560,'#0d0622',20);line(700,700,1220,700,'#0d0622',16);dot(960,700,24,'#0d0622');for(const[x,t,k]of[[660,'W',w],[1262,'E',e]]){const on=k*(k>0?1:0);dot(x,700,66,mix('#0d0622','#ffd35e',on));text(x,703,t,86,{c:on>.45?'#2a1040':'#d8caff',w:900})}at(960,545,.0,cos(s.t*1.1)*.25+.95,1);thuyen(0,30,.55);done();
  done();kmTag('30,000 km',1560,170,m*(1-s.on('It rises',.4,.2)),{size:92});vignette(.3)},
// bay sát mặt trăng, rồi lùi ra: vết nứt chạy ngang má
'vet-nut'(s){const c=s.on('And then you',1.1,.3,inOut),n=s.on('the cracks',1.3,.35,x=>x),dem=s.at('You can count');bg('#0d0628','#2a1458');stars({n:120,seed:331});
  camera(lerp(960,960,c),540,lerp(1.12,1.0,c)+.04*sin(s.t*.5),lerp(.05,-.02,s.p));
  if(c<.7){g.save();const dx=s.t*70,zc=lerp(1,.34,c);fade(1-smooth((c-.25)/.4));g.translate(960,760);g.scale(zc,zc);g.translate(-960,-760);dat(1500,60,190,{lon:s.t*.1,quang:.7,mat:null});
    const L=(y,c1,c2,k,seed)=>{for(let i=-1;i<8;i++){const w=440*k,x=i*330*k*1.2-frac(dx*k/(330*k*1.2))*330*k*1.2+rand(seed)*100,ii=i+floor(dx*k/(330*k*1.2)),h=(150+190*rand(seed+ii))*k;poly([[x-w*.5,y+30],[x-w*.16,y-h*.62],[x,y-h],[x+w*.14,y-h*.7],[x+w*.5,y+30]],c1);poly([[x,y-h],[x+w*.14,y-h*.7],[x+w*.5,y+30],[x+w*.05,y+30]],c2);
        if(k>1.0&&s.t>dem){const q=clamp((s.t-dem-.28*((i+8)%5))/.3);if(q>0){at(x,y-h-46,0,outBack(q));poly([[-22,-34],[22,-34],[0,4]],'#ffd35e');done()}}}box(-400,y+18,2800,1200,c1)};
    L(560,'#8f8abc','#6a649c',.7,3);L(700,'#b3aeda','#7f79b2',1.05,13);box(-400,730,2800,900,'#c6c2e6');for(let i=0;i<24;i++){const z=rand(i+2),y=760+z*z*330,x=frac(rand(i+7)-dx*(.0004+.0005*z))*2400-240,r=(26+84*rand(i))*(.5+z);oval(x,y,r,r*.3,'#9a94c8');oval(x+r*.06,y+r*.05,r*.84,r*.22,'#7a73ac');g.save();fade(.85);g.beginPath();g.ellipse(x,y,r,r*.3,0,.2,2.9);pen('#f0eeff',5);g.restore()}
    if(n>0||c>0){}g.restore()}
  if(c>.18){g.save();fade(smooth((c-.18)/.4));{const zm=lerp(2.3,1,c);g.translate(960,560);g.scale(zm,zm);g.translate(-960,-560)}const sk=n>0&&n<1?[7*sin(s.t*50),5*cos(s.t*43)]:[0,0],X=960+sk[0],Y=690+sk[1],R=600;glow(X,Y,R*1.4,'#e9e4ff',.4);trang(X,Y,R,{khan:{huong:.2,bay:.5},quang:0,toi:.5,ang:-2.2,mat:{look:[lerp(-.6,.8,n),.35],brow:1,browy:.7,smile:-.35,open:.12*n,lid:0,blush:.4,r:17,gap:33}});
    const nut=(P,k,w)=>{const m=P.length-1,q=clamp(k)*m;if(q<=0)return;const D=[];for(let i=0;i<=m;i++){if(i<=q)D.push(P[i]);else{const f=q-i+1;if(f>0)D.push([lerp(P[i-1][0],P[i][0],f),lerp(P[i-1][1],P[i][1],f)]);break}}const B=(c,ww)=>{g.beginPath();D.forEach(([x,y],i)=>i?g.lineTo(X+x,Y+y):g.moveTo(X+x,Y+y));pen(c,ww)};B('#2a1040',w+18);B('#ff6a2e',w);B('#ffe27a',w*.36)};
    nut([[-575,-120],[-470,-170],[-430,-250],[-330,-268],[-290,-340],[-180,-330],[-90,-400],[40,-370],[120,-440],[250,-420],[330,-470]],n*1.3,20);nut([[-330,-268],[-300,-190],[-340,-120]],n*2-.6,13);nut([[-90,-400],[-60,-480],[-120,-560]],n*2-.8,13);nut([[120,-440],[190,-360],[180,-290]],n*2-1,13);nut([[575,100],[500,60],[470,150],[400,170]],n*2-1,12);
    for(let i=0;i<16;i++){const q=frac(s.t*.45+rand(i));g.save();fade((1-q)*n);manh(X-560+rand(i+2)*1000,Y-150-300*rand(i+5)-q*170,8+16*rand(i+8),i,s.t+i);g.restore()}g.restore()}done();vignette(.32)},
// đổi vai: nhìn từ phía Mặt Trăng, Trái Đất khổng lồ
'ban-cung-keo'(s){const p=s.on('But you were',1.2,.35,inOut),h=s.on('eighty-one',.5,.15),k=.5+.5*sin(s.t*2.6),st=.05+.27*p+.035*k*p;khong(BANG.lam,{fx:1500,fy:560,seed:341,dx:-s.t*16});camera(lerp(760,960,p),lerp(560,540,p),lerp(1.32,1,p)+.02*s.p,lerp(.05,-.02,p));
  const E=[1690,600],R=690,M=[lerp(430,470,p),470+10*sin(s.t*1.4)],r=176;dat(E[0],E[1],R,{lon:.2+s.t*.03,nuoc:[PI+.05,.10+.05*(1-p)],mx:-.42,my:-.02,ms:.72,quang:.5,mat:{look:[-.95,-.15],brow:lerp(.1,1,p),browy:lerp(.2,.9,p),smile:lerp(.3,-.25,p),open:.18*p,blush:.6,lid:0}});
  // trước: Mặt Trăng kéo nước; sau: chính tay nước giữ chặt lấy Mặt Trăng
  for(const d of[-1,1]){const y0=E[1]+d*230,x0=E[0]-sqrt(R*R-230*230)+30,tx=lerp(900,M[0]+r*(1+st)*.72,p),ty=lerp(560+d*70,M[1]+d*r*.62,p);tayNuoc(x0,y0,lerp(1000,930,p),M[1]+d*lerp(150,280,p),tx,ty,92,46,{seed:d+3,nam:p>.7?1:0,giot:.8})}
  // sợi kéo hai chiều
  for(let i=0;i<4;i++){const u=frac(s.t*.55+i/4),x=lerp(1000,M[0]+r*1.5,p>.4?1-u:u);g.save();fade(sin(u*PI)*.8);const D=p>.4?1:-1;poly([[x-D*20,M[1]+70-34],[x+D*26,M[1]+70],[x-D*20,M[1]+70+34],[x-D*4,M[1]+70]],'#ffffff');g.restore()}
  at(M[0],M[1],0,1+st,1-st*.55);trang(0,0,r,{khan:{huong:PI-.1,bay:.9,dai:1.6},quang:.6,ang:-.6,mat:{look:[.9,.2],brow:1*p,browy:.7*p,smile:lerp(.4,-.4,p),open:.32*p*k,shut:p>.6&&k>.7?1:0,lid:.2*(1-p)}});done();
  if(p>.3)for(let i=0;i<12;i++){const q=frac(s.t*.5+rand(i)),x=M[0]+r*1.2+q*340;g.save();fade((1-q)*p);manh(x,M[1]+(rand(i+3)-.5)*170*(1-q*.5),6+12*rand(i+6),i,s.t*2+i);g.restore()}
  if(h>0){at(520,850,-.05,outBack(h));text(0,0,'×81',230,{w:900,outline:26,oc:'#0c2a63',qa:h>.9});done()}done();vignette(.28)},
'nhan-cuoi'(s){const z=inOut(s.t/2.6),h=s.on("I can't hold on",.6,.1),q=s.on('This time',.5,.1);khong(['#0a0626','#1f1450','#4a3a96','#a8b8ff'],{fx:300,fy:1000,seed:351,chom:0});dat(120,1420,760,{lon:s.t*.03,quang:.5,toc:0});camera(960,540,lerp(1,1.12,s.p),.03*sin(s.t*.5));
  for(let i=0;i<34;i++){const d=.3+rand(i+3),x=frac(rand(i)+s.t*.012*d)*2300-190,y=rand(i+6)*1080+30*sin(s.t*.4+i);manh(x,y,(9+38*rand(i+1)*rand(i+2))*d,i,s.t*.3*(i%2?1:-1)+i,i%4?'#8f8ab8':'#b8b4d8')}
  dienThoai(1000+14*sin(s.t*.7),560+16*sin(s.t*.9),lerp(.82,1.02,z),lerp(-.5,-.12,z)+.03*sin(s.t*.6),{km:'',ve(){box(-230,-440,460,880,'#1c0b3a66');for(const[y,w,d]of[[-190,150,-1],[-100,210,-1],[-10,120,1]])box(d<0?-190:190-w,y-28,w,56,d<0?'#fff2f822':'#dff6ff22',28);if(h<=0){box(-120,120,170,84,'#fff2f8',42);baCham(-35,162,12,.7+.3*q,'#a03c9e')}else{at(0,190,.02*sin(s.t*9)*exp(-s.hit("I can't hold on")*.6));bong(0,0,"I can't hold on",{p:h,size:48,pad:.55});done()}}});
  // vết nứt trên kính
  at(1000+14*sin(s.t*.7),560+16*sin(s.t*.9),lerp(-.5,-.12,z)+.03*sin(s.t*.6),lerp(.82,1.02,z));g.save();fade(.85);const c=[120,-250];for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=90+130*rand(i+2);line(c[0],c[1],clamp(c[0]+cos(a)*L*.5+10,-210,210),c[1]+sin(a)*L*.5,'#ffffff',4);line(clamp(c[0]+cos(a)*L*.5+10,-210,210),c[1]+sin(a)*L*.5,clamp(c[0]+cos(a+.2)*L,-212,212),c[1]+sin(a+.2)*L,'#ffffffcc',3)}g.restore();done();
  for(let i=0;i<7;i++){const x=frac(rand(i+20)+s.t*.03)*2500-280,y=140+rand(i+25)*860;if(x>620&&x<1380)continue;manh(x,y,50+60*rand(i+30),i+40,s.t*.4+i,'#a5a0cc')}done();vignette(.42)},
'roche'(s){const l=s.on('There is a line',1.3,.1,inOut),r=s.on('Roche limit',.6,.2),x=clamp((s.t-.2)/(s.d-.2)),E=[330,860],R=430,Q=R*2.88*.86,mx=lerp(1800,1330,inOut(x)),my=lerp(250,330,x),rr=196;khong(BANG.man,{fx:E[0],fy:E[1],seed:361,lua:0,dx:s.t*10});camera(lerp(1040,960,smooth(s.t/2.4)),lerp(500,540,smooth(s.t/2.4)),lerp(1.14,1,smooth(s.t/2.4)));
  const a0=atan2(my-E[1],mx-E[0]);if(l>0){g.save();fade(.10*l);g.beginPath();g.arc(E[0],E[1],Q,0,TAU);fill('#ff5a7a');g.restore()}dat(E[0],E[1],R,{nuoc:[a0,.2],lon:s.t*.05,mx:.16,my:-.1,quang:.5,mat:{look:[.9,-.75],brow:.8,browy:.6,smile:-.05}});
  const d=hypot(mx-E[0],my-E[1]),gan=clamp((Q+rr-d)/90);trang(mx,my,rr,{khan:{huong:-.3,bay:.7,dai:1.6},quang:.6,ang:-1,rot:-.05,sx:1.06,mat:{look:[-.8,.7],brow:1,browy:.6,smile:-.2,open:.2*gan,lid:0}});
  if(l>0){const n=70;for(let i=0;i<n*l;i++){const a=a0-1.25+i/n*2.5;if(i%2)continue;const p=.6+.4*sin(s.t*4-i*.35);g.save();fade(p);ring(E[0],E[1],Q,'#ff8aa0',13,a,a+2.5/n*1.05);g.restore()}g.save();fade(.35*l);ring(E[0],E[1],Q,'#ffd0d8',40,a0-1.25,a0-1.25+2.5*l);g.restore()}
  // chỗ chạm vạch: đá bắt đầu rời ra
  if(gan>0)for(let i=0;i<22;i++){const q=frac(s.t*.4+rand(i)),a=a0+(rand(i+3)-.5)*.34,k=lerp(d-rr*.95,Q-170,q);g.save();fade((1-q)*gan);manh(E[0]+cos(a)*k,E[1]+sin(a)*k,8+17*rand(i+7),i,s.t*2+i);g.restore()}
  done();kmTag('18,000 km',470,190,s.on('Eighteen',.45,.05),{size:96});if(r>0)tag(1500,830,'Roche limit',{p:r,size:92,b:'#c2264f',r:.03});vignette(.3)},
// bên trong Mặt Trăng: sỏi đá ôm lấy nhau quanh tâm
'tu-giu'(s){const o=s.on('its own gravity',.9,.2,inOut),x=s.on('Past this line',1.2,.1,inOut),y=s.on('is stronger',1.6,.3,inOut),C=[1010,560];bg('#1a0f3e','#3a2a78','#6a5ab0');camera(lerp(960,900,x),540,lerp(1.42,1,smooth((s.t-.4)/3))+.0,lerp(-.04,.04,s.p));for(let i=6;i>0;i--){g.save();fade(.1);dot(C[0],C[1],i*150,'#b8a8ff');g.restore()}
  if(x>0){g.save();fade(x);dat(-330,620,560,{lon:s.t*.05,quang:.8,toc:0});g.restore();for(let i=0;i<9;i++){const u=frac(s.t*.55+rand(i)),X=lerp(820,190,u),Y=560+(rand(i+3)-.5)*620;g.save();fade(x*sin(u*PI)*.85);poly([[X+40,Y-30],[X-34,Y],[X+40,Y+30],[X+16,Y]],'#8fe0ff');g.restore()}}
  // sỏi xếp theo hình hoa hướng dương, mỗi viên một mặt nhỏ; viên ngoài cùng phía Trái Đất tuột ra trước
  const N=62,A=[];for(let i=0;i<N;i++){const k=sqrt((i+.6)/N),a=i*2.39996,X=cos(a)*k*395,Y=sin(a)*k*395,r=46-6*k+5*rand(i),lo=clamp((-X/395+k*1.1-1.25+y*1.55-(1-k)*.8)*1.6),q=lo*y;A.push([i,C[0]+X*(1+.12*(1-smooth((s.t-.1)/1.2))+.035*sin(s.t*3)*o)-q*q*(620+260*rand(i)),C[1]+Y*(1+.12*(1-smooth((s.t-.1)/1.2))+.035*sin(s.t*3)*o)+q*(rand(i+9)-.5)*420,r,k,q])}
  for(const[i,X,Y,r,k,q]of A){const c=['#c9c5e6','#a8a2d0','#d8d4f0','#938cc0'][i%4],rt=q*(i%2?4:-4);at(X,Y,rt);const P=Array.from({length:8},(_,j)=>{const a=j/8*TAU,z=r*(.94+.18*rand(i*3+j));return[cos(a)*z,sin(a)*z]});smoothPts(P);fill(dark(c,.28));smoothPts(P.map(([a,b])=>[a*.86-3,b*.86-4]));fill(c);if(i%3===0){const L=q>.05?[-.8,0]:[clamp((C[0]-X)/160,-1,1),clamp((C[1]-Y)/160,-1,1)];eyes(0,-5,9,{gap:2.7,look:L,shut:o>.5&&q<.05&&x<.3?1:blink(s.T,i*.31)});mouth(0,13,15,{smile:q>.05?-.4:.8,open:q>.05?.4:0})}done()}
  // các tay nhỏ kéo về tâm
  if(o>0)for(let i=0;i<12;i++){const a=i/12*TAU+.1,u=frac(s.t*.6+i*.17);const p=lerp(470,410,u);g.save();fade(o*(1-x*.75)*sin(u*PI));at(C[0]+cos(a)*p,C[1]+sin(a)*p,a+PI);poly([[-26,-30],[34,0],[-26,30],[-6,0]],'#ffd35e');done();g.restore()}done();vignette(.3)},
'vo-ra'(s){const nc=s.on('No crash',.5,.1),t0=s.at('It just comes'),k=clamp((s.t-t0+.35)/(s.d-t0+.1)),q=inOut(k*1.02)*.96,C=[1010,440],R=300;khong(['#0c0a30','#241c64','#5a4aa8','#d8d0ff'],{fx:C[0],fy:C[1],seed:371,chom:0});camera(lerp(1000,960,s.p),lerp(480,540,smooth(s.p*1.3)),lerp(1.26,.98,smooth(s.p*1.2)),lerp(-.04,.03,s.p));
  // đường cong Trái Đất ở dưới, lặng im
  dat(960,2330,1420,{lon:.5+s.t*.02,toc:0,quang:.5,ang:-1.6});for(let i=0;i<6;i++)cloud(200+i*330+s.t*8,985+50*sin(i*2),.5+.2*rand(i),'#ffffff');
  glow(C[0],C[1],R*(1.3+1.1*q),'#fff3d0',.35+.45*q*(1-q)*2);if(q<=0)trang(C[0],C[1],R,{quang:.5,khan:{huong:.2,bay:.3},mat:{ngu:nc>.5?1:0,look:[-.1,.9],brow:.7,smile:lerp(-.1,.35,nc),lid:.35}});
  else{// khăn trôi ra một mình
    at(C[0]+q*560,C[1]+130+q*110,.5*q+.1*sin(s.t),1);khanChoang(R*.8,{huong:.2,bay:.6,dai:1.6});khanQuan(R*(1-.25*q),'#ff5f8f');done();
    // năm nhóm mảnh mở ra như năm ngón tay
    const M=layer('trang-tron',760,760,()=>trang(380,380,R,{quang:0,mat:null})),N=12,A=i=>-PI/2+(((i%N)+N)%N+(rand(((i%N)+N)%N+3)-.5)*.62)/N*TAU,Rd=(r,i)=>r===0?0:r===3?1.03:[0,.36,.7][r]*(1+.3*(rand(r*20+((i%N)+N)%N)-.5));
    for(let r=0;r<3;r++)for(let i=0;i<N;i+=r?1:2){const w=r?1:2,A0=A(i),A1=A(i+w)+(i+w>=N?TAU:0),am=(A0+A1)/2,rm=(Rd(r,i)+Rd(r+1,i+1))/2*R,sd=r*17+i,f=floor(i/N*5),mo=smooth(q*1.3-.09*f+.06*(rand(sd)-.5)),go=mo*(40+260*rm/R+110*rand(sd+2)),rt=mo*(rand(sd+5)-.5)*1.7,cx=C[0]+cos(am)*(rm+go*1.35)+mo*30*(rand(sd+7)-.5),cy=C[1]+sin(am)*(rm+go*.74)+mo*30;
      at(cx,cy,rt,1-.1*mo);g.translate(-cos(am)*rm,-sin(am)*rm);g.save();g.beginPath();const V=[];for(let j=0;j<=w;j++)V.push([A(i+j)+(i+j>=N?TAU:0),Rd(r+1,i+j)]);for(let j=w;j>=0;j--)V.push([A(i+j)+(i+j>=N?TAU:0),Rd(r,i+j)]);V.forEach(([a,d],j)=>{const x=cos(a)*d*R,y=sin(a)*d*R;if(j&&r===2&&j<=w)g.arc(0,0,R*1.03,V[j-1][0],a);else j?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();if(mo>.02)pen('#ffcf9a',12*mo);g.clip();g.drawImage(M,-380,-380);g.restore();done()}
    if(q<.3){g.save();fade(1-q/.22);at(C[0]+.04*R,C[1]-R*.06,0,R/100);khuonMat({da:'#cfcbe8',iris:'#3b2a74',bc:'#4a3a86',blush:.8,ngu:1,brow:.5,smile:.35});done();g.restore()}
    for(let i=0;i<70;i++){const a=rand(i)*TAU,d=R*(.3+.8*rand(i+4))+q*(180+420*rand(i+8)),x=C[0]+cos(a)*d*1.2,y=C[1]+sin(a)*d*.8;g.save();fade(min(1,q*3));manh(x,y,4+15*rand(i+2)*rand(i+5),i,s.t*.5+i);g.restore()}}
  done();vignette(.34)},
// nhìn từ cực: mảnh trong chạy trước, mảnh ngoài tụt sau, thành cung rồi thành vành
'thanh-vanh'(s){const t1=s.on('The Moon becomes a line',.8,.1),k=s.t+.25,C=[lerp(1100,960,s.on('and the line',1.4,.3,inOut)),560],rg=s.on('becomes a ring',1.2,.6,inOut);khong(BANG.lam,{fx:C[0],fy:C[1],seed:381,lua:0,chom:0});{const w=inOut((s.t-1.3)/2.2),a=-2.5+k*1.05;camera(lerp(C[0]+cos(a)*300,lerp(1010,960,s.p),w),lerp(C[1]+sin(a)*260,540,w),lerp(2.15,1.0,w)*lerp(1,1.16,rg),lerp(.16,-.05,s.p))}for(let i=0;i<3;i++){g.save();fade(.14);ring(C[0],C[1],300+i*90,'#a9d8ff',4);g.restore()}
  const TI=.8,th0=-2.5,S=i=>{const u=rand(i),rr=292+u*190+18*(rand(i+3)-.5),w=1.15*pow(380/rr,1.5),lech=(rand(i+6)-.5)*.42*(1-abs(u-.5)),lan=pow(clamp(k/s.d),1.25)*(w-1.15)*17+(rand(i+11)-.5)*rg*3.6;return[rr,th0+k*1.05+lech+lan,u]};
  const ve=nua=>{for(let i=0;i<620;i++){const[rr,a,u]=S(i);if((sin(a)>0)!==nua)continue;const x=C[0]+cos(a)*rr,y=C[1]+sin(a)*rr*TI,r=2.6+10*rand(i+2)*rand(i+9);if(i%9===0)manh(x,y,r*1.7,i,s.t+i,u<.4?'#ffe0b0':u>.65?'#b8c8ff':'#dcd8f0');else dot(x,y,r,u<.35?'#ffd8a0':u>.68?'#a8c0ff':'#e4e0f6')}};
  ve(false);if(rg>0){g.save();fade(rg*.34);for(let i=0;i<7;i++){g.beginPath();g.ellipse(C[0],C[1],300+i*27,(300+i*27)*TI,0,0,TAU);pen(i<2?'#ffd8a0':i<5?'#e4e0f6':'#a8c0ff',20)}g.restore()}dat(C[0],C[1],196,{cuc:1,toc:0,lon:s.t*.8,quang:.6,ang:-2.4});ve(true);
  // hai mũi tên: trong nhanh, ngoài chậm
  for(const[p,rr,c,L]of[[s.on('run ahead',.5,.2)*(1-t1),262,'#ffb84d',.95],[s.on('fall behind',.5,.2)*(1-t1),548,'#8fb0ff',-.6]])if(p>0){const a0=th0+k*1.05+(L>0?.75:-.55),n=20;g.save();fade(p);g.beginPath();for(let i=0;i<=n;i++){const a=a0+L*p*i/n,x=C[0]+cos(a)*rr,y=C[1]+sin(a)*rr*TI;i?g.lineTo(x,y):g.moveTo(x,y)}pen(c,18);const a=a0+L*p,x=C[0]+cos(a)*rr,y=C[1]+sin(a)*rr*TI;at(x,y,atan2(cos(a)*TI*(L>0?1:-1),-sin(a)*(L>0?1:-1)));poly([[-18,-36],[44,0],[-18,36]],c);done();g.restore()}
  // chiếc khăn hồng trôi cùng vành
  {const a=th0+k*1.05-.2,x=C[0]+cos(a)*390,y=C[1]+sin(a)*390*TI;at(x,y,a+PI/2+.3*sin(s.t));curve(-70,0,-30,26*sin(s.t*3),0,0,'#ff5f8f',20);curve(0,0,34,-26*sin(s.t*3),74,8,'#ff5f8f',20);done()}done();vignette(.3)},
// đứng ở vịnh nhìn vành vắt ngang trời
'vong-cung'(s){const u=s.on('most beautiful',3.2,.5,inOut),br=.55+.45*s.on('A bright arch',1.2,.2),z=smooth(s.t/s.d);bg('#0f0a34');camera(lerp(1010,960,z),lerp(690,520,inOut(s.t/3.4)),lerp(1.4,1,inOut(s.t/3.4)));const yN=850;
  const troi=()=>{box(-600,-600,3200,1500,vgrad(-100,820,'#0c0a36','#2a2070','#7a4aa0','#ff9ab0'));stars({n:170,seed:391});const C=[1000,1180];for(let i=0;i<15;i++){const r=690+i*27-(i>8?-18:0),c=['#ffd8a0','#fff0d0','#ffe0ec','#e0d8ff','#b8c8ff'][floor(i/3)],a=[.55,.95,.7,.9,.5,.95,1,.8,.3,.9,.75,.9,.5,.7,.4][i];g.save();fade(a*br*(.86+.14*sin(s.t*.8+i)));g.beginPath();g.ellipse(C[0],C[1],r*1.18,r,0,PI,PI+PI*max(u,.02));pen(c,28);g.restore()}
    for(let i=0;i<190;i++){const r=690+rand(i)*400,a=PI+frac(rand(i+4)+s.t*.012*(1.4-rand(i)))*PI;if(a>PI+PI*u)continue;const k=.4+.6*sin(s.t*(1+2*rand(i))+i)**2;g.save();fade(k);dot(C[0]+cos(a)*r*1.18,C[1]+sin(a)*r,2+5*rand(i+8),'#ffffff');g.restore()}
    if(u>0&&u<1){const a=PI+PI*u;for(let i=0;i<5;i++)glow(C[0]+cos(a)*(740+i*80)*1.18,C[1]+sin(a)*(740+i*80),120,'#ffffff',.6)}};
  vinh({gio:'dem',lit:0,muc:14,thuyenX:1390,denB:1,troi,ve(t){if(t==='nuoc'){g.save();g.beginPath();g.rect(-400,840,2900,500);g.clip();for(let i=0;i<13;i++){const y=850+i*20,w=(1+.5*sin(s.t*1.6+i*1.4));for(const x of[330,1500]){g.save();fade(.5*u*(1-i/15));box(x+170*(i/13)*(x<900?1:-1)-w*70+12*sin(s.t+i),y,150*w,7,i%2?'#ffe0ec':'#c8d0ff',4);g.restore()}}g.restore()}}});
  // cả nhóm quay lại bến một đêm để ngắm
  for(const[i,x,k,D,o]of[[2,800,.56,1,{pose:'sit'}],[0,930,.56,1,{}],[3,1075,.44,-1,{rh:[70,-200]}],[1,1165,.56,-1,{}]])folk(i,x,794,k,{dir:D,look:[.5,-.95],smile:.9,open:.25*u,...o});done();motes(26,{c:['#ffffff','#ffe0b0'],r:4,a:.6,dy:.006});vignette(.28)},
// vành rơi thành mưa lửa: vịnh không người, trời nóng dần
'vanh-mua'(s){const xu=s.on('If enough of them',.9,.45,inOut);if(xu<1){khong(['#0a0a30','#1f1c5c','#7a3a8a','#ffb08a'],{fx:300,fy:900,seed:401});camera(lerp(1010,940,s.p),lerp(520,560,s.p),1+.05*s.p+.5*xu*xu,lerp(.10,.03,s.p));const n1=s.on('heats the air',1.2,.2);
  // vành nhìn nghiêng, chạy sát trên đầu
  for(let i=0;i<9;i++){g.save();fade(.75-.05*i);g.beginPath();g.ellipse(960,1500,1900+i*62,1290+i*36,0,PI,TAU);pen(['#ffd8a0','#fff0d0','#e0d8ff'][i%3],15+5*(i%2));g.restore()}for(let i=0;i<60;i++){const a=PI*1.12+frac(rand(i)+s.t*.02)*PI*.76,r=rand(i+4)*9;manh(960+cos(a)*(1900+r*62),1500+sin(a)*(1290+r*36),5+17*rand(i+6),i,s.t+i,'#e8e0f4')}
  const E=[960,2360],Q=1700;for(let i=5;i>0;i--){g.save();fade(.13+.05*n1);dot(E[0],E[1],Q+i*38,mix('#5fb8ff','#ff9a4a',n1));g.restore()}dat(E[0],E[1],Q,{lon:.9+s.t*.02,toc:0,quang:0,ang:-1.8,may:1});for(let i=0;i<9;i++)cloud(60+i*240+s.t*10,800+70*rand(i)+abs(i-4)*24,.5+.3*rand(i+3),'#ffffff');
  for(let i=0;i<26;i++){const u=frac(s.t*(.28+.25*rand(i+2))+rand(i)),a=-PI/2+(rand(i+5)-.5)*1.15-u*.12,r0=Q+lerp(430,20,u),x=E[0]+cos(a)*r0,y=E[1]+sin(a)*r0,hot=smooth((u-.45)/.3);g.save();fade(min(1,u*6)*(1-smooth((u-.9)/.1)));if(hot>0){const dx=46,dy=-64;for(let j=0;j<6;j++)line(x+dx*j*.7,y+dy*j*.7,x+dx*(j+1)*.7,y+dy*(j+1)*.7,j<2?'#fffbe0':j<4?'#ffc04a':'#ff6a2e',(17-j*2.6)*hot);glow(x,y,95*hot,'#ffb04a',.85)}manh(x,y,9+13*rand(i+8),i,s.t*2+i,mix('#d8d0ea','#fff0c0',hot));g.restore()}done();if(xu<=0){vignette(.3);return}}
  g.save();fade(xu);const h=clamp((s.t-.6)/(s.d-1.2)),q=s.on('heats the air',1.2,.2),ov=s.on('the sky itself',1.6,.2,inOut),sk=[['#1a0f3e','#7a1f2e','#ff6a2e'],['#5a2a80','#d9482e','#ffb03d'],['#e0608a','#ff9a4a','#fff0b0']].map(([a,b,c])=>mix(mix(a,b,h),c,ov));bg(sk[0]);camera(lerp(900,1130,smooth(s.p)),lerp(500,570,smooth(s.p)),lerp(1.02,1.24,smooth(s.p)),.004*sin(s.t*14)*ov);
  vinh({gio:'dem',lit:0,muc:-30-20*ov,thuyenX:1370,troi(){box(-600,-600,3200,1500,vgrad(-100,820,...sk));const C=[1000,1180];for(let i=0;i<9;i++){g.save();fade(.4*(1-.6*ov));g.beginPath();g.ellipse(C[0],C[1],(700+i*44)*1.18,700+i*44,0,PI,TAU);pen(i%2?'#ffe0d0':'#ffc8a0',26);g.restore()}
    const n=floor(10+50*h);for(let i=0;i<n;i++){const v=.35+.45*rand(i+2),u=frac(s.t*v*.6+rand(i)),x0=rand(i+5)*2700-300,x=x0-u*520,y=-260+u*1150,L=130+180*rand(i+7);g.save();fade(sin(u*PI));for(let j=0;j<6;j++){const f=j/6;line(x+L*.42*f,y-L*f,x+L*.42*(f+.17),y-L*(f+.17),j<2?'#fffbe0':j<4?'#ffc04a':'#ff6a2e',(9-j*1.1)*(.6+rand(i)))}glow(x,y,40+30*q,'#ffe08a',.8);dot(x,y,8+5*rand(i),'#ffffff');g.restore()}}});
  // ánh nóng phủ lên cảnh vật, hơi nước bốc từ vịnh
  g.save();g.globalCompositeOperation='multiply';fade(.75*h);box(-700,-700,3500,2600,mix('#ffb090','#ff8a5a',ov));g.restore();for(let i=0;i<15;i++){const u=frac(i/15+s.t*.14);g.save();fade(.42*q*sin(u*PI));cloud(500+rand(i)*1500+40*sin(s.t+i),880-u*330,.6+.8*u,mix('#ffd8c8','#fff0c0',ov));g.restore()}
  if(ov>0){g.save();fade(.34*ov);box(-700,-700,3500,2600,vgrad(-100,1000,'#fff0a0','#ff8a2e'));g.restore();for(let i=0;i<8;i++){const y=640+i*46;g.save();fade(.35*ov);g.beginPath();for(let x=-100;x<=2300;x+=40)x>-100?g.lineTo(x,y+9*sin(x*.02+s.t*6+i)):g.moveTo(x,y);pen('#fff6d0',5);g.restore()}}done();g.restore();vignette(.3)},
// đúng bố cục cảnh manh-vo: đêm hai người gặp nhau
'dem-dau-tien'(s){const a=s.on('A hot planet',1.6,.6,inOut),b=s.on('You have been here',1.6,.3,inOut),mm=s.on('This is the night',1.8,.2,inOut),D=DIA,P=[['#0a1440','#23082c'],['#1f3a80','#54123f'],['#5a6ac0','#a62f45'],['#ffd0b0','#ffb868']].map(([u,v])=>mix(u,v,a));khong(P,{fx:850,fy:520,seed:33,chom:0,dx:s.t*12});
  camera(lerp(1010,lerp(900,1130,mm),b),lerp(700,lerp(560,440,mm),b),lerp(1.7,lerp(.98,1.32,mm),b)+.02*sin(s.t*.5),lerp(-.08,lerp(.07,-.03,s.p),b));diaDa(s,mm*.96,0,{nguoi:1-a});
  if(a<1)dat(D.x,D.y,D.R,{lon:.4+s.t*.05,toc:1-a>.4?1:0,quang:.4,mx:.16,my:-.06,hat:[-.5,'#ff8a3d',.9*a],mat:{look:[.4,-.4],smile:-.15,brow:.8,browy:.3,lid:.1}});if(a>0){g.save();fade(a);datTre(D.x,D.y,D.R,{rot:.3+s.t*.06,nong:.9,ang:-.5,mx:.16,my:-.06,mat:{look:[lerp(.1,.9,b),lerp(.4,-.5,b)],smile:lerp(-.3,.35,mm),brow:.9,browy:mm,lid:.12,open:.18*mm,gap:37,r:20}});g.restore()}const M=diaDa(s,mm*.96,1,{nguoi:1-a});
  // Mặt Trăng hồi trẻ chỉ còn là đường nét ký ức
  if(mm>0){for(let i=0;i<3;i++){g.save();fade(mm*.5);g.beginPath();for(let j=0;j<=24;j++){const q=j/24,w=q*4.4+i*TAU/3-s.t*3,r=lerp(74,210,q)*lerp(1.3,.9,mm);j?g.lineTo(M[0]+cos(w)*r,M[1]+sin(w)*r*.7):g.moveTo(M[0]+cos(w)*r,M[1]+sin(w)*r*.7)}pen(['#ffd35e','#ff9a3d','#fff0c0'][i],9);g.restore()}trang(M[0],M[1],lerp(8,82,outBack(mm)),{nong:.6,qc:'#ffc27a',quang:.9,toi:.45,ro:.7,ang:2.6,mat:{ngu:mm<.7?1:0,look:[-.9,.5],smile:.7,browy:.6,lid:0,r:22,gap:36}})}done();vignette(.32)}
});

// ==== src/80-lat.js
// ===== J. CÚ LẬT: tin nháp, và ai đang đẩy ai =====
// Từ đây Mặt Trăng là THẬT: không mặt, không khăn. Bảng màu chuyển lam bạc.
KZ.enter({'nhin-lai':{type:'fade',len:.4,c:'#140a3a'},'dang-di':{type:'wipe',dir:'left',len:.7},'hai-met':{type:'push',dir:'up',len:.6},'di-truoc':{type:'zoom',x:960,y:760,len:.8},'cang-voi':{type:'fade',len:.4,c:'#0a1438'},'ngay-dai-ra':{type:'wipe',dir:'up',len:.6}});
const TIN=['Hey.','Can I come back?','You look nice tonight','I miss your oceans','Am I too much?','Can we stay here?',"I can't hold on"];
const TRAIDAT=(x,y,r,o={})=>dat(x,y,r,{toc:1,quang:0,mat:null,may:.6,...o});
// một hàng chat trong màn hình điện thoại phóng to. k: 0 = phía Mặt Trăng, 1 = phía Trái Đất
function hangChat(y,t,k,o={}){const {size=74,r=0}=o,w=measure(t,size)+size*1.24,xl=560+w/2+80,xr=1360-w/2-80,x=lerp(xl,xr,inOut(k)),lat=k>.5;const ax=lat?lerp(960,1360,clamp(k*2-1)):lerp(560,960,clamp(k*2));g.save();const sq=abs(cos(inOut(k)*PI));if(!lat)trang(lerp(560,1360,inOut(k)),y+8,40*max(.05,sq),{quang:0,toi:.4});else TRAIDAT(lerp(560,1360,inOut(k)),y+8,38*max(.05,sq));g.restore();bong(x,y,t,{size,ben:lat?1:-1,r,b:mix('#fff2f8','#dff6ff',k),c:mix('#5a1d6e','#0f3f7a',k),vien:mix('#ff6fa3','#2f97ea',k)})}
KZ.film({
'nhin-lai'(s){const p=inOut((s.t+.55)/1.5),sc=s.on('Go back to the first',1.9,.15,inOut),z=s.on('And look at',1.3,.1,inOut);khong(['#120a36','#2c1a66','#6a3a9e','#ffb0d8'],{fx:960,fy:520,seed:411,chom:0});for(let i=0;i<30;i++){const d=.3+rand(i+3);manh(frac(rand(i)+s.t*.01*d)*2300-190,rand(i+6)*1080,(6+26*rand(i+1)*rand(i+2))*d,i,s.t*.3+i,'#8f8ab8')}
  camera(lerp(960,900,z),lerp(540,430,z),lerp(1,1.42,z),lerp(.0,-.03,z));const Y=lerp(1500,560,p);
  // điện thoại lớn choán khung, hai bàn tay nước giữ hai bên
  at(960,Y+480,0);box(-520,-1100,1040,2200,'#0d052455',110);box(-540,-1120,1080,2240,'#2c1857',116);box(-522,-1102,1044,2204,'#4a2c86',104);clip(()=>g.roundRect(-492,-1072,984,2144,80),()=>{box(-500,-1080,1000,2200,vgrad(-1000,700,'#ff8fb6','#c75cc0','#5b3fb8'))});done();
  clip(()=>g.rect(468,Y-592+150,984,1500),()=>{g.save();g.translate(0,Y-560);const off=lerp(-(TIN.length-1)*190+520,0,sc)+sc*0;TIN.forEach((t,i)=>{const y=330+i*190+off;const al=min(smooth((y-165)/80),smooth((lerp(1030,860,z)-y)/70));if(al>.02){g.save();fade(al);hangChat(y,t,0,{size:66});g.restore()}});if(sc>.02&&sc<.98)for(let i=0;i<5;i++){g.save();fade(.35*sin(sc*PI));box(500+i*200,120+rand(i)*600,7,260,'#ffffff',4);g.restore()}g.restore()});
  g.save();g.translate(0,Y-560);clip(()=>g.roundRect(468,-32,984,1500,80),()=>box(460,-40,1000,190,'#4a1f7e'));trang(600,72,56,{quang:0,toi:.35});box(690,40,300,30,'#ffffffcc',14);box(690,86,190,20,'#ffffff66',10);if(z>0){g.save();fade(z*(.65+.35*sin(s.t*5)));ring(560,338,62,'#ffd35e',9);g.restore()}g.restore();
  tayNuoc(-60,1300,120,1000,440,Y+lerp(330,430,z)+10*sin(s.t*2),150,66,{seed:2,nam:1,giot:.6});tayNuoc(1980,1300,1800,1000,lerp(1500,1452,bump(s.t,s.at('Go back to the first')-.2,s.at('Go back to the first')+.1,s.at('And look at')-.4,s.at('And look at'))),Y+lerp(lerp(330,430,z),120+160*sin(s.t*5),bump(s.t,s.at('Go back to the first')-.2,s.at('Go back to the first')+.1,s.at('And look at')-.4,s.at('And look at'))),150,66,{seed:7,nam:1,giot:.6});done();vignette(.34)},
// cú lật. Pha 1: đuôi bong bóng lật từ phía Mặt Trăng sang phía mình. Pha 2: lùi ra, mọi bong bóng cũ treo quanh Trái Đất. Pha 3: Mặt Trăng thật ở rất xa, quay lưng, im lặng
'ban-nhap'(s){const y1=s.at('You did'),al=s.on('All of them',1.1,.05,x=>x),o=s.on('The Moon never',1.3,.5,inOut),f=s.on('These are drafts',1.4,.3,inOut),ns=s.on('never even sent',.7,.1);
  if(o<1){bg('#2a1258');box(-300,-300,2600,1700,vgrad(-60,1100,'#ff8fb6','#c75cc0','#5b3fb8'));for(let i=0;i<12;i++)spark(rand(i+5)*1920,rand(i+15)*1080,14+20*rand(i),'#ffffff33');camera(960,lerp(lerp(400,540,smooth((s.t-y1-.4)/1.0)),470,o),lerp(1.42,1,smooth((s.t-y1-.4)/1.0))*(1-.38*o),lerp(-.03,0,smooth(s.t/1.4)));
    TIN.slice(0,6).forEach((t,i)=>{const k=i===0?clamp((s.t-y1+.12)/.55):clamp((al*1.9-(i-1)*.24)/.6);g.save();fade(1-o*1.4);hangChat(118+i*178,t,k);g.restore();if(k>0&&k<1)burst(1360,118+i*178,k*.7,{n:9,r:130,size:11,c:['#dff6ff','#8fe0ff','#ffffff'],seed:i})});done()}
  if(o>0){g.save();fade(smooth(o*1.5-.3));khong(['#0c0c34','#231a62','#5a3a9a','#c8b0ff'],{fx:560,fy:640,seed:421,dx:s.t*8});camera(lerp(890,960,f),lerp(550,540,f),lerp(1.13,1,f),lerp(.02,0,f));
    // Mặt Trăng thật: bé, xa, không nói gì
    trang(1690,150,40,{quang:.7,toi:.5});mayBong(900,'#3a2478',{seed:3,r:150,sp:3,hi:'#6a4ab0'});
    const X=640,Y=700,R=270;dat(X,Y,R,{nuoc:[-.5,.12],rot:-.03,lon:-.4,dem:.7,quang:.35,hat:[.3,'#ff9ac8',.6*(1-ns*.6)],mx:.05,my:.04,mat:{look:[lerp(.7,.95,f),lerp(.5,-.95,ns)],lid:.2,smile:lerp(-.1,.05,ns),brow:.9,browy:.5,blush:1.1}});
    tayNuoc(X+R*.8,Y+90,X+R*1.3,Y+190,X+R*1.24,Y+66,56,28,{seed:3,giot:.3});dienThoai(X+R*1.62,Y+30,.44,.2,{ve(){for(let i=0;i<5;i++)box(-10+20*(i%2),-250+i*110,180,60,'#dff6ff',28)}});
    // bảy bong bóng nét đứt, đuôi đều chỉ về Trái Đất; nét đứt chạy quanh như đang chờ gửi
    const V=[[190,330,64,1],[430,140,58,1],[1130,150,58,-1],[1330,300,54,-1],[1420,440,52,-1],[1450,580,52,-1],[1430,720,52,-1]];V.forEach(([x,y,z,b],i)=>{const k=smooth((o*1.5-.35-i*.05)/.4),dr=ns*0;if(k<=0)return;const xx=lerp(X+R*1.6,x,k)+7*sin(s.t*1.1+i*2),yy=lerp(Y,y,k)+9*sin(s.t*.9+i)+dr;const w=bong(xx,yy,TIN[i],{p:min(1,k*1.05),size:z,ben:b>0?1:-1,r:.03*sin(i*3+s.t*.5),b:mix('#dff6ff','#b9b6e4',f*.75),c:'#1d2a6a',vien:'#2f6fd0'});if(f>0){g.save();fade(f);g.setLineDash([16,13]);g.lineDashOffset=-s.t*46;g.beginPath();g.roundRect(xx-w/2-13,yy-z*1.01-13,w+26,z*2.02+26,z);pen('#ffffff',5);g.restore()}});
    mayBong(1040,'#54339a',{seed:9,r:150,sp:-6,hi:'#8a62cc'});done();g.restore()}vignette(.3)},
// Mặt Trăng thật đi xa dần; bàn tay người với móng tay dài ra cùng nhịp
'dang-di'(s){const h=s.on('Three point eight',1.0,.35,inOut),m=s.on('Three point eight',.5,-.2),n=s.on('about as fast',2.6,.2,x=>x);
  if(h<1){khong(BANG.bac,{fx:1500,fy:330,seed:431});camera(lerp(1040,960,smooth(s.p*2)),540,lerp(1.1,1,smooth(s.p*2)));const u=clamp(s.t/(s.at('Three point eight')+.6)),mx=lerp(1080,1500,u),my=lerp(470,310,u),r=lerp(230,120,pow(u,.8));g.save();g.setLineDash([6,22]);line(560,760,mx,my,'#ffffff88',6);g.restore();for(let i=1;i<6;i++){const q=max(0,u-i*.09);g.save();fade(.2*(1-i/6));ring(lerp(1080,1500,q),lerp(470,310,q),lerp(230,120,pow(q,.8)),'#ffffff',5);g.restore()}trang(mx,my,r,{quang:.6,toi:.6});
    // qua vai Trái Đất
    dat(260,980,540,{lon:1.6,toc:1,nuoc:[-.6,.07],quang:.45,ang:-1.2,dem:.6});tayNuoc(690,830,860,820,lerp(900,960,u),lerp(650,600,u)+8*sin(s.t*2),70,40,{seed:3});done()}
  if(h>0){g.save();g.translate(0,(1-h)*1100);g.beginPath();g.rect(0,0,W,H);g.clip();bg('#2b3f8a','#4f6cc0','#a8c4f4');for(let i=5;i>0;i--){g.save();fade(.1);dot(1240,470,i*200,'#ffffff');g.restore()}camera(lerp(980,1060,s.p),540,lerp(1.0,1.12,smooth(s.p*1.2)),-.03);trang(1640,190,110,{quang:.5,toi:.5});
    // ngón tay khổng lồ nằm ngang như một dải đất, móng dài ra
    const L=lerp(70,330,n);path('M-300 1300V560C200 500 620 470 900 500C1110 522 1190 610 1180 700C1170 800 1080 860 900 870C600 884 300 960 200 1300Z','#e8916c');path('M-300 560C200 500 620 470 900 500C1110 522 1190 610 1180 690C1130 600 1040 560 880 552C600 540 200 580-300 640Z','#ffb892');for(let i=0;i<3;i++)curve(330+i*34,560,350+i*34,640,330+i*34,720,'#c9704e',8);
    g.beginPath();g.moveTo(860,566);g.bezierCurveTo(960,540,1080,560,1150,600);g.lineTo(1150+L*.86,622);g.bezierCurveTo(1180+L,640,1180+L,730,1150+L*.8,744);g.lineTo(1130,768);g.bezierCurveTo(1020,800,900,780,852,740);g.bezierCurveTo(820,690,830,600,860,566);g.closePath();fill('#ffd9d2');g.save();g.clip();box(1140,500,800,400,'#fff6f0');dot(850,660,82,'#fff0ea');g.restore();curve(900,592,1010,576,1140+L*.6,630,'#ffffff',12);
    // thước 3,8 cm, vạch từng xăng ti mét
    const X0=1150,X1=1150+330;box(X0-70,820,X1-X0+190,112,'#ffd35e',12);box(X0-70,906,X1-X0+190,26,'#d99a34',10);for(let i=0;i<=46;i++)line(X0-20+i*9,820,X0-20+i*9,820+(i%10?i%5?20:32:50),'#5a2a4a',i%10?3:6);const xe=X0+L*.99;line(xe,770,xe,826,'#c2264f',8);poly([[xe-20,806],[xe+20,806],[xe,836]],'#c2264f');if(m>0)tag(1180,390,'3.8 cm',{p:m,size:124,b:'#c2264f'});done();g.restore()}vignette(.26)},
// một cánh cửa cao hai mét dựng trên Mặt Trăng, cạnh dấu chân cuối cùng
'hai-met'(s){const d=s.on('about two meters',.8,.3,outBack),op=s.on('the height of a door',1.1,.1,inOut),w=inOut(s.t/3.4);bg('#0c0a2c','#1c1a52');stars({n:170,seed:441});camera(lerp(620,960,w),lerp(820,540,w),lerp(2.1,1,w),lerp(.05,0,w));dat(1530,240,120,{lon:s.t*.06+.4,quang:.7,toc:0});
  hills(640,'#3d3d76',{amp:60,seed:41,n:6});hills(720,'#5c5c9a',{amp:46,seed:45,n:7});g.beginPath();g.moveTo(-300,1500);g.lineTo(-300,800);g.bezierCurveTo(400,760,1300,830,2300,770);g.lineTo(2300,1500);g.closePath();fill('#a9abd6');for(let i=0;i<15;i++){const x=rand(i+3)*2100-100,y=850+rand(i+7)*230,r=26+70*rand(i+1);if(abs(x-1060)<210&&y<940)continue;oval(x,y,r,r*.28,'#878abc');oval(x+3,y+5,r*.84,r*.2,'#6e70a6');g.save();fade(.8);g.beginPath();g.ellipse(x,y,r,r*.28,0,.2,2.9);pen('#dadcf8',4);g.restore()}
  // chân tàu đổ bộ bỏ lại
  at(230,820,0,1);for(const q of[-1,1]){line(q*56,-60,q*140,40,'#d8a24a',11);oval(q*142,44,32,9,'#e8c06a')}box(-84,-130,168,84,'#ffcf5e',8);box(24,-130,60,84,'#d99a34',8);for(let i=0;i<4;i++)line(-20,-40+i*24,20,-40+i*24,'#e6e8fa',5);line(-20,-46,-20,40,'#e6e8fa',5);line(20,-46,20,40,'#e6e8fa',5);done();
  // hàng dấu chân: đế giày kẻ ngang, dẫn tới chân cửa
  for(let i=0;i<13;i++){const x=400+i*47,y=910-10*sin(i*.5)+(i%2?16:-10),k=clamp((s.t*5.5-i*.5));if(k<=0)continue;at(x,y,PI/2-.1,.62*k,.62*k*.62);box(-20,-44,40,88,'#6e70a6',20);for(let j=0;j<6;j++)line(-15,-32+j*13,15,-32+j*13,'#c9cbee',5);done()}
  // cửa
  const X=1080,B=918,Hh=470*max(0,d);if(d>0){softShadow(X,B+4,190,24,.5);box(X-128,B-Hh-22,256,Hh+22,'#fff2dc',6);box(X-104,B-Hh,208,Hh,'#0c0a2c');clip(()=>g.rect(X-104,B-Hh,208,Hh),()=>{box(X-104,B-Hh,208,Hh,vgrad(B-470,B,'#1a1450','#7a3a9e','#ffa0a0'));trang(X+26,B-Hh+150,62*op,{quang:.8});dat(X-10,B+110,190,{toc:0,quang:.4,may:.5})});const oq=op*.82,wd=208*(1-oq);poly([[X-104,B-Hh],[X-104+wd,B-Hh-38*oq],[X-104+wd,B+34*oq],[X-104,B]],'#e8486a');if(wd>60)for(const[a,b]of[[.08,.44],[.54,.92]])poly([[X-104+wd*.16,B-Hh*(1-a)-6*oq],[X-104+wd*.84,B-Hh*(1-a)-30*oq*(1-a)],[X-104+wd*.84,B-Hh*(1-b)+26*oq*b],[X-104+wd*.16,B-Hh*(1-b)+4*oq]],'#b82e58');dot(X-104+wd*.86,B-Hh*.48,12,'#ffd35e');
    const rx=X+215;line(rx,B,rx,B-Hh,'#ffd35e',9);line(rx-24,B,rx+24,B,'#ffd35e',9);line(rx-24,B-Hh,rx+24,B-Hh,'#ffd35e',9);tag(rx+170,B-250,'2 m',{p:s.on('about two meters',.5,-.1),size:104,b:'#c2264f'})}done();vignette(.32)},
// Trái Đất ngó quanh tìm thủ phạm, rồi nhìn xuống chính tay mình
'la-ban'(s){const f=s.on('that is the hard part',.7,.2,inOut),y=s.on('It is you',.9,.15,inOut),n=s.t*2.1,lk=sin(n)*(1-f);khong(BANG.lam,{fx:960,fy:420,seed:451,dx:-40*lk});camera(960+40*lk,lerp(540,585,y),lerp(1.0,1.16,y)+.02*s.p,.03*lk);trang(1660,150,44,{quang:.6});
  const R=lerp(400,470,y),Y=lerp(560,520,y);dat(960,Y,R,{lon:-.5+.4*lk,nuoc:[-PI/2+.9,.06],rot:.05*lk,quang:.5,my:.0,dem:.6,mat:{look:[lk*1.0,lerp(-.1,.95,f)],brow:lerp(-.3,1,f),browy:lerp(.5,.2,f),smile:lerp(.05,-.35,f),lid:lerp(.12,.16,f),open:.16*y,blush:.6,mw:26}});
  // hai bàn tay nước nâng lên trước mặt, nước chảy qua kẽ ngón
  if(f>0){const k=outCubic(f),w=6*sin(s.t*2);tayNuoc(180,1360,330,1120,lerp(560,690,k)+w,lerp(1260,890,k),160,74,{seed:3,xoe:1.35,giot:1.4,c:'#3aa5f5'});tayNuoc(1740,1360,1590,1120,lerp(1360,1230,k)-w,lerp(1260,890,k),160,74,{seed:8,xoe:1.35,giot:1.4,c:'#3aa5f5'});for(let i=0;i<14;i++){const q=frac(s.t*.8+rand(i));g.save();fade((1-q)*f);const x=(i%2?690:1230)+(rand(i+3)-.5)*210;path(`M${x} ${900+q*240}q-11 20 0 30q11-10 0-30Z`,'#bfeaff');g.restore()}}
  // dấu hỏi bằng hình: các mũi tên chỉ khắp nơi rồi quay hết về Trái Đất
  for(let i=0;i<8;i++){const a=i/8*TAU+.35,r=lerp(640,585,y),x=960+cos(a)*r*1.25,yy=520+sin(a)*r*.8;if(yy>900)continue;const an=lerp(sin(s.t*1.7+i*2)*2.4+i,a+PI,smooth(y*1.4-.1*(i%3)));g.save();fade(.35+.6*y);at(x,yy,an);poly([[-34,-32],[40,0],[-34,32],[-10,0]],mix('#8fb0e8','#ffd35e',y));done();g.restore()}done();vignette(.34)},
// nhìn từ cực, cận: Trái Đất xoay nhanh, khối nước bị cuốn lệch lên trước
'di-truoc'(s){const r=s.on('your ocean reaches',1.0,.2,inOut),c=s.on('carries that bulge',1.5,.2,inOut),a=s.on('too far ahead',.6,.3),C=[690,570],R=330,th=.30-.052*s.t,lag=-.46*c,sp=s.t*1.5;khong(BANG.lam,{fx:C[0],fy:C[1],seed:461,lua:0,chom:0});camera(lerp(690,960,smooth(s.t/2.6)),540,lerp(1.42,1,smooth(s.t/2.6)),lerp(.06,-.03,s.p));
  const D=1010,M=[C[0]+cos(th)*D,C[1]+sin(th)*D],e=.05+.34*r;g.beginPath();g.arc(C[0],C[1],D,-1.4,.9);pen('#a9d8ff55',7);
  // đường nối thẳng tới Mặt Trăng và góc lệch
  g.save();fade(r);g.setLineDash([20,16]);line(C[0]+cos(th)*R*.4,C[1]+sin(th)*R*.4,M[0],M[1],'#ffffff',6);g.restore();if(a>0){g.save();fade(.5*a);g.beginPath();g.moveTo(C[0],C[1]);g.arc(C[0],C[1],640,th+lag,th);g.closePath();fill('#ffd35e');g.restore();ring(C[0],C[1],640,'#ffd35e',9,th+lag*a,th)}
  dat(C[0],C[1],R,{cuc:1,lon:-0+sp,toc:0,nuoc:[th+lag,e],quang:.6,ang:-2.5});
  // tay nước vươn ra ở đỉnh phồng, tay thứ hai ở phía kia
  const q=R*(1.03+e),u=th+lag,L=190*r;if(r>0){tayNuoc(C[0]+cos(u)*q*.9,C[1]+sin(u)*q*.9,C[0]+cos(u-.05)*(q+L*.5),C[1]+sin(u-.05)*(q+L*.5),C[0]+cos(u+.07)*(q+L),C[1]+sin(u+.07)*(q+L)+8*sin(s.t*3),64,34,{seed:3,giot:1})}
  // vệt xoay quanh rìa
  for(let i=0;i<3;i++){const b=-sp*1.0+i*TAU/3;for(let j=0;j<10;j++){g.save();fade(.75*(1-j/10));ring(C[0],C[1],R*.78,'#ffffff',12-j*.8,b+j*.05,b+j*.05+.055);g.restore()}at(C[0]+cos(b)*R*.78,C[1]+sin(b)*R*.78,b-PI/2);poly([[-12,-28],[36,0],[-12,28]],'#ffffff');done()}
  trang(M[0],M[1],112,{quang:.7,toi:.55});{const b=th-.16,x=C[0]+cos(b)*D,y=C[1]+sin(b)*D;at(x,y,b-PI/2);poly([[-14,-24],[28,0],[-14,24]],'#a9d8ff');done()}done();vignette(.3)},
// nhìn chéo từ sau Mặt Trăng: bị kéo tới, leo lên các vòng rộng hơn
'keo-toi'(s){const k1=s.on('tugs the Moon',.8,.2,inOut),up=s.on('It climbs',2.0,.9,inOut),C=[930,600],ti=.46,th=1.9-s.t*.55,rr=th=>lerp(500,760,up),r=rr(th),X=C[0]+cos(th)*r,Y=C[1]+sin(th)*r*ti,sau=sin(th)<0;khong(BANG.bac,{fx:C[0],fy:C[1],seed:471,lua:0,dx:s.t*14});camera(lerp(X,960,.45+.55*up),lerp(Y,560,.5+.5*up),lerp(1.5,1.02,up),lerp(-.08,.05,s.p));
  // bậc thang vòng: mỗi vòng rộng hơn sáng dần khi leo tới
  for(let i=0;i<5;i++){const R=500+i*65,on=clamp(up*4.6-i+.6);g.save();fade(.18+.55*on);g.beginPath();g.ellipse(C[0],C[1],R,R*ti,0,0,TAU);pen(i?'#a9d8ff':'#ffffff',5+3*on);g.restore()}
  // đường xoắn đã đi
  g.save();fade(.9);for(let i=0;i<40;i++){const q=i/40,a=th+q*2.7,R=lerp(r,max(500,r-190),q);dot(C[0]+cos(a)*R,C[1]+sin(a)*R*ti,15*(1-q)+2,q<.4?'#ffffff':'#8fb8ff')}g.restore();
  const ve=()=>{trang(X,Y,96*(1+.22*sin(th)),{quang:.7,toi:.55});const a=atan2(-cos(th)*ti,sin(th)),L=150*k1*(1+.12*sin(s.t*5));arrow(X+cos(a)*98,Y+sin(a)*98,X+cos(a)*(104+L),Y+sin(a)*(104+L),'#ffd35e',20,k1)},tn=()=>{const u=th-.42,p=[C[0]+cos(u)*225,C[1]+sin(u)*225*.8],m=[X+(sin(th))*60,Y-cos(th)*ti*60];tayNuoc(p[0],p[1],C[0]+cos(u)*r*.72,C[1]+sin(u)*r*.72*ti*1.1,lerp(p[0],m[0],.62+.1*sin(s.t*2.2)),lerp(p[1],m[1],.62+.1*sin(s.t*2.2)),66,30,{seed:5,giot:.8})};
  if(sau){ve();tn()}dat(C[0],C[1],208,{nuoc:[atan2(sin(th-.42)*.8,cos(th-.42)),.2],lon:s.t*1.1,quang:.6,mat:{look:[clamp((X-C[0])/330,-1,1),clamp((Y-C[1])/200,-1,1)],brow:.6,browy:.4,smile:-.1,lid:.1}});if(!sau){tn();ve()}done();vignette(.3)},
// bốn lần với tay, mỗi lần Mặt Trăng xa thêm
'cang-voi'(s){const n=4,T0=s.d-1.1,u=clamp(s.t/T0)*n,i=min(n-1,floor(u)),q=u-i,re=bump(q,.06,.42,.62,.95),st=(i+smooth((q-.36)/.4)),X=lerp(1010,1720,st/n),Y=lerp(520,300,st/n),r=lerp(180,74,st/n),end=s.t>T0?smooth((s.t-T0)/1):0;khong(['#0a1438','#1a2f70','#4a6ac0','#bcd4ff'],{fx:X,fy:Y,seed:481,dx:-s.t*20});camera(lerp(900,1000,s.p),lerp(560,540,s.p),lerp(1.16,.98,s.p),.0);
  // dấu các chỗ Mặt Trăng từng đứng
  for(let j=0;j<=i;j++){g.save();fade(.35);g.setLineDash([12,14]);ring(lerp(1010,1720,j/n),lerp(520,300,j/n),lerp(180,74,j/n),'#ffffff',4);g.restore()}trang(X,Y,r,{quang:.7,toi:.55});
  dat(140,820,470,{lon:.3+s.t*.12,nuoc:[-.5,.08+.1*re],mx:.36,my:-.18,ms:.86,quang:.5,ang:-1.3,mat:{look:[.95,lerp(-.5,-.75,s.p)],brow:.9,browy:.4+.4*re,smile:lerp(.1,-.25,s.p),open:.14*re,lid:.14+.12*end,blush:.6}});
  const tx=lerp(640,X-r*1.0-70,lerp(re,.0,end)*.96),ty=lerp(800,Y+40,lerp(re,0,end)*.96);tayNuoc(570,930,lerp(690,(570+tx)/2+60,re),lerp(900,740,re),tx,ty,92,lerp(44,32,re),{seed:4,xoe:1.2,giot:1+re});
  // gợn đẩy: mỗi lần chạm hụt, một vòng sóng lan ra và trăng trôi đi
  if(q>.34&&end<=0){const w=(q-.34)*T0/n;for(let j=0;j<2;j++)shock(X-r-20,Y+20,w-j*.18,{r:210,c:'#bfe6ff',w:14,dur:.9})}for(let j=0;j<22;j++){const v=frac(s.t*.2+rand(j));g.save();fade(.5*sin(v*PI));dot(lerp(600,1800,v)+30*sin(j),lerp(780,280,v)+(rand(j+4)-.5)*320,3+5*rand(j+6),'#cfe6ff');g.restore()}done();mayBong(1120,'#1c2f78',{seed:19,r:120,sp:5,hi:'#4a6ac8'});vignette(.32)}
});

// ==== src/90-ket.js
// ===== K. NGÀY DÀI RA, CON CÁ, NHẬT THỰC, VÀ MỘT TIA SÁNG =====
KZ.enter({'ca-mac-can':{type:'push',dir:'up',len:.6},'vua-khit-nhau':{type:'iris',x:1500,y:260,len:.8},'nam-muoi-ti':{type:'fade',len:.4,c:'#1a0d1c'},'tam-guong':{type:'fade',len:.4,c:'#ffb27a'},'vai-hat':{type:'zoom',x:1480,y:260,len:.7},'dat-may-xuong':{type:'fade',len:.4,c:'#0a1030'},'tra-loi':{type:'fade',len:.4,c:'#060a24'}});
// cá vây khỏe: đầu dẹt, mắt trên đỉnh, hai cặp vây có cuống như chân. b = nhịp bò
function caVay(x,y,s,o={}){const {b=0,rot=0,dir=1,c='#6aa58c',look=[.5,-.4],ho=0,ve=1}=o;at(x,y,rot,s*dir,s);const D=dark(c,.24),L=lite(c,.38),chan=(px,py,q,m)=>{const fx=px+34+34*cos(q),fy=78-24*max(0,sin(q)),[u,v]=limb(px,py,fx,fy,42,40,-1,m,30);for(let i=0;i<5;i++)line(u,v-4,u+24-i*11,v+17-abs(i-1.5)*3,L,8)};
  chan(-92,24,b+PI,D);chan(66,22,b,D);path('M-150-6C-210-60-262-66-316-40C-292-20-290 14-322 44C-262 56-206 36-150 18Z',D);for(let i=0;i<4;i++)line(-190-i*26,4,-206-i*30,-34+i*3,c,5);
  path('M-196 8C-130-58 10-74 96-58C158-50 218-24 232 2C222 28 152 40 84 46C-34 60-140 48-196 8Z',c);path('M-196 8C-90 34 70 34 232 2C222 28 152 40 84 46C-34 60-140 48-196 8Z',L);path('M-70-60Q-40-104 4-96Q14-78 2-66Z',D);for(let i=0;i<11;i++)oval(-130+i*22,-26-14*sin(i*1.9),9,6,D,.3);curve(100,-34,78,0,104,34,D,6);
  if(ho>.05){path(`M150 12Q196 ${10} 230 4Q206 ${24+22*ho} 160 ${22+14*ho}Z`,'#4a1f3a')}else curve(154,14,196,20,226,5,D,6);dot(148,-50,27,c);eye(148,-52,19,{look,iris:'#1b1440',shut:blink(T,3)});if(ve){chan(-62,30,b,c);chan(100,28,b+PI,c)}done()}
// con bốn chân đầu tiên, dáng thằn lằn mập
function thuBon(x,y,s,o={}){const {b=0,c='#c98a5c'}=o;at(x,y,0,s);const D=dark(c,.25),L=lite(c,.35),ch=(px,q,m)=>{const[u,v]=limb(px,-52,px+22*cos(q),-6-14*max(0,sin(q)),32,30,-1,m,24);oval(u+8,v,20,8,m)};ch(-66,b+PI,D);ch(62,b,D);path('M-90-92C-170-96-220-50-292-34C-220-14-150-30-90-50Z',D);path('M-118-76C-90-124 40-128 92-112C130-166 206-150 212-112C206-84 150-84 112-66C40-34-90-36-118-76Z',c);path('M-118-76C-40-52 60-58 112-66C40-34-90-36-118-76Z',L);for(let i=0;i<5;i++)oval(-70+i*36,-104,10,6,D);dot(160,-136,18,c);eye(162,-138,13,{look:[.5,-.9],iris:'#1b1440'});curve(176,-100,196,-100,210,-112,D,5);ch(-40,b,c);ch(88,b+PI,c);done()}
KZ.film({
// pha 1: cận Trái Đất đang xoay, mỗi cú đẩy hãm lại một nấc. Pha 2: vách đá sọc, búa gõ, mặt đồng hồ ngày
'ngay-dai-ra'(s){const r=s.on('Rocks in China',.9,.3,inOut),t1=s.at('Every push'),v=clamp,h=s.on('less than nineteen',1.4,.25,inOut),y=s.on('one point four',1.0,.2,inOut);
  if(r<1){khong(BANG.lam,{fx:420,fy:260,seed:501,dx:s.t*20});camera(lerp(1000,930,s.p*3),540,lerp(1.12,1,smooth(s.t/2))+.35*r*r,.03);const q=s.t,lon=3.1*min(q,t1)+2*v(q-t1,0,.8)+1.1*v(q-t1-.8,0,.8)+.45*max(0,q-t1-1.6),sp=q<t1?1:q<t1+.8?.66:q<t1+1.6?.36:.15,X=1130,Y=600,R=400;let ph=0;for(let i=0;i<3;i++)ph=max(ph,bump(q,t1+i*.8-.12,t1+i*.8,t1+i*.8+.15,t1+i*.8+.5));
    trang(290-50*smooth((q-t1)/2.4),220-18*smooth((q-t1)/2.4),96,{quang:.7,toi:.55});dat(X+12*ph,Y,R,{lon:-lon,nuoc:[PI+.5,.09+.05*ph],quang:.55,rung:ph>.5?1:0,mat:{look:[-.9,-.6],brow:.5,browy:.3,smile:-.1,open:.18*ph,lid:.2,blush:.8}});
    // vệt xoay quanh bụng, thưa và ngắn dần
    for(let i=0;i<4;i++){const a0=.25+i*.62;g.save();fade(.85*sp+.1);for(let j=0;j<8;j++){g.beginPath();g.ellipse(X,Y+40,R*1.18,R*.42,-.12,a0+j*.055*sp+.2*sin(lon+i),a0+(j+1)*.055*sp+.2*sin(lon+i)+.02);pen('#dff6ff',20-2*j)}g.restore()}
    tayNuoc(X-R*.86,Y-150,560,260,lerp(430,398,ph),lerp(330,300,ph),84,44,{seed:3,xoe:1.2,giot:.8});for(let i=0;i<3;i++)shock(410,300,q-t1-i*.8,{r:190,c:'#ffffff',w:18,dur:.7});done()}
  if(r>0){g.save();g.beginPath();const E=lerp(2100,-160,r);g.moveTo(E,-10);g.lineTo(2100,-10);g.lineTo(2100,1100);g.lineTo(E-140,1100);g.closePath();g.clip();bg('#3a4a8a','#7a8ac8','#f0c8b8');camera(lerp(860,1000,s.p),lerp(600,540,r),lerp(1.22,1.04,smooth((s.p-.3)*1.6)),-.015);glow(1500,300,620,'#fff0d0',.5);
    // vách đá: hàng chục lớp mỏng dày khác nhau, gợn cùng nhịp
    const M=['#e8d3c0','#a8737c','#d3a78f','#6d4c78','#f0e0cc','#8a5a78','#4e3a6c','#c48f88'];clip(()=>{g.moveTo(-300,-200);g.lineTo(1010,-200);g.bezierCurveTo(1080,60,1000,200,1090,360);g.bezierCurveTo(1160,520,1130,620,1260,760);g.lineTo(2300,800);g.lineTo(2300,1400);g.lineTo(-300,1400);g.closePath()},()=>{let yy=-160;for(let i=0;i<44;i++){const hh=12+46*rand(i*3+1)*rand(i+7)+8*(i%3);g.beginPath();g.moveTo(-300,yy+40);for(let j=0;j<=14;j++)g.lineTo(-300+j*190,yy+40-j*3+15*sin(j*.8+i*.12));g.lineTo(2400,1500);g.lineTo(-300,1500);g.closePath();fill(M[(i*5+(i>>2))%8]);yy+=hh}
      if(y>0){g.save();fade(y*(.65+.2*sin(s.t*4)));g.beginPath();for(let j=0;j<=14;j++)g.lineTo(-300+j*190,612-j*3+15*sin(j*.8+3));for(let j=14;j>=0;j--)g.lineTo(-300+j*190,672-j*3+15*sin(j*.8+3.3));g.closePath();fill('#ffe27a');g.restore()}
      for(let i=0;i<9;i++){const x=60+i*132+40*rand(i),y0=60+rand(i+3)*640;poly([[x,y0],[x+16,y0+70],[x+4,y0+150],[x-10,y0+78]],'#3d2c5c55')}});
    // người gõ búa đứng trên bậc đá
    const T0=s.at('Rocks in China')+.7,k=max(0,s.t-T0),u=frac(k/1.15),sw=s.t<T0?.3:u<.62?smooth(u/.62):1-outCubic((u-.62)/.16),ty=[-92-20*sw,-150-90*sw];softShadow(1330,800,110,18,.4);folk(3,1330,802,1.3,{dir:-1,look:[.9,.1],smile:.5,lean:.04,rh:[78-28*sw,-112-66*sw],hold(){g.save();g.rotate(-1.25*sw+.15);line(-26,18,44,-26,'#7a4a34',12);at(48,-30,.9);box(-16,-34,30,70,'#cfd6ee',6);poly([[-16,36],[14,36],[-1,64]],'#9aa4cc');done();g.restore()},hat(){path('M-66-196C-60-250 60-250 66-196Z','#ffd35e');box(-78,-202,160,16,'#e8a63a',8)}});if(k>0&&u>.7)puff(1206,650,(u-.7)*1.1,{n:8,r:70,c:'#fff0dc',dur:.42,seed:floor(k/1.15)});
    // mặt đồng hồ hai mươi bốn vạch, chỉ đầy tới gần mười chín
    const X=1690,Y=262,Q=184*outBack(clamp(h*2.2));if(Q>4){dot(X+10,Y+14,Q+16,'#1a144055');dot(X,Y,Q+14,'#ffffff');dot(X,Y,Q,'#1d2358');const en=18.7/24*h;g.beginPath();g.moveTo(X,Y);g.arc(X,Y,Q*.96,-PI/2,-PI/2+en*TAU);g.closePath();fill('#ffb84a');dot(X,Y,Q*.62,'#1d2358');for(let i=0;i<24;i++){const a=i/24*TAU-PI/2;line(X+cos(a)*Q*.84,Y+sin(a)*Q*.84,X+cos(a)*Q*.97,Y+sin(a)*Q*.97,i/24<en?'#8a4a1a':'#8f9ae0',i%6?5:10)}const a=-PI/2+(h<1?en:frac(s.t*.34)*18.7/24)*TAU;dot(X+cos(a)*Q*.9,Y+sin(a)*Q*.9,25,'#fff3b0');if(h>.4)text(X,Y+4,'< 19 h',62,{c:'#ffffff',align:'center'})}
    done();g.restore()}vignette(.28)},
// ngang mắt cá trên bãi bùn: triều rút, vũng co lại, con cá vây khỏe bò lên
'ca-mac-can'(s){const dn=s.on('strong tides',2.0,.1,inOut),co=s.on('in shallow pools',2.2,.2,inOut),c0=s.at('could crawl')-.3,b=clamp((s.t-c0)/(s.d-c0+.2)),x=lerp(660,1240,smooth(b)*.5+b*.5),st=b>0?b*17:sin(s.t*1.6)*.35;khong(['#101a4a','#2d4688','#7f9ad0','#ffd9c4'],{fx:1460,fy:260,seed:511,lua:0,chom:0});
  camera(lerp(1010,lerp(780,1130,b),smooth(s.t/3.4)),lerp(520,lerp(640,610,b),smooth(s.t/3.4)),lerp(1.0,1.42,smooth((s.t-1.2)/3))-.16*b,.015);trang(1430,190,150,{quang:.8,toi:.45});
  // biển lùi về chân trời, đồi đá trọc: chưa có cây lớn
  hills(520,'#5d74b4',{amp:50,seed:6,n:7});box(-400,540,2800,130,vgrad(540,670,'#a9c8f0','#5b86cc'));for(let i=0;i<8;i++){const u=frac(i/8-s.t*.03);line(-200+u*2300,560+i*11,60+u*2300,560+i*11,'#ffffff99',4)}
  g.beginPath();g.moveTo(-400,1500);g.lineTo(-400,650);for(let i=0;i<=20;i++)g.lineTo(-300+i*130,640+12*sin(i*1.3));g.lineTo(2400,1500);g.closePath();fill(vgrad(640,1080,'#9a86a8','#5a3f68'));for(let i=0;i<34;i++){const z=rand(i+2),yy=690+z*z*380,xx=rand(i+9)*2300-200;curve(xx-60-60*z,yy,xx,yy-14-10*z,xx+60+60*z,yy,'#c9b4cc66',3+4*z)}
  for(const[X,Y,a]of[[180,730,130],[1650,760,170],[1180,700,90],[430,1010,170],[1560,985,150]]){oval(X,Y+5,a,a*.17,'#47325a');oval(X,Y,a*.96,a*.15,'#8fb8ee');oval(X-a*.2,Y-3,a*.4,a*.04,'#e6f2ff')}
  // vũng chính co dần, để lại vành bùn ướt
  const rx=lerp(600,300,co),P=[690,884];oval(P[0],P[1]+8,650,120,'#4a3260');oval(P[0],P[1]+4,lerp(620,420,co),lerp(112,74,co),'#5f4576');oval(P[0],P[1],rx,rx*.175,'#5f97dc');for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade((1-u)*.6);g.beginPath();g.ellipse(P[0],P[1],rx*u*.95,rx*u*.165,0,0,TAU);pen('#e6f4ff',4);g.restore()}
  // vệt vây trên bùn
  for(let i=0;i<9;i++){const xx=760+i*62;if(xx<x-60&&b>0){oval(xx,914+(i%2?24:-8),20,8,'#4a3260');for(let j=-1;j<2;j++)line(xx,914+(i%2?24:-8),xx-20,914+(i%2?24:-8)+j*8,'#4a3260',5)}}
  fish(520,888-6*abs(sin(s.t*2)),.62,{dir:-1,c:'#e88a7a',seed:2});if(b<.35){g.save();fade(1-b*3);oval(500,902,130,20,'#5f97dc');g.restore()}
  caVay(x,lerp(850,832,smooth(b*3))-7*abs(sin(st)),1.02,{b:st,rot:lerp(.03,-.09,bump(b,0,.12,.3,.5))+.02*sin(st),ho:b>0?0:.5+.5*sin(s.t*3.2),look:[.6,-.6]});if(b<.3){g.save();fade(.9*(1-b/.3));oval(P[0]+20,P[1]+24,rx*.82,rx*.11,'#4f86d0');g.restore()}
  if(b>.08&&b<.5)for(let i=0;i<8;i++){const u=frac(s.t*1.3+i/8);g.save();fade(1-u);dot(x-110+i*30+10*sin(i),930-60*sin(u*PI)+20*u,7*(1-u)+2,'#cfe8ff');g.restore()}
  // lớp nước triều phía trước, rút khỏi khung
  if(dn<1){const yN=lerp(600,1240,dn);g.save();fade(.62);water(yN,vgrad(yN,1200,'#6fb0f0','#2a5cae'),{amp:12,line:'#e8f6ff',h:1700});g.restore();bubbles(14,{seed:3,a:.5*(1-dn)})}done();vignette(.32)},
// đoàn dấu chân đi từ biển lên. Còn là giả thuyết: mới đầu chỉ có nét mờ nối bằng vạch đứt, "if they are right" thì từng hình sáng lên
'nho-voi-tay'(s){const w=inOut((s.t-1.2)/3.6),r0=s.at('But if they are right'),re=s.on('because you kept',1.7,.2,inOut),X=[300,810,1175,1430,1610],Yd=x=>850-.075*(x-300);khong(['#0b1440','#21367e','#6a86cc','#ffd0c4'],{fx:1500,fy:230,seed:521,lua:1});
  camera(lerp(520,960,w),lerp(690,540,w),lerp(1.62,1,w),lerp(-.05,0,w));trang(1500,230,104,{quang:.85,toi:.5});hills(700,'#3c56a0',{amp:60,seed:15,n:6});
  if(re>0){tayNuoc(-120,1060,420,60,lerp(200,1290,re),lerp(760,300,re)+8*sin(s.t*2),190,54,{seed:3,giot:1.2,xoe:1.2,c:'#4aa8f5'})}
  water(760,vgrad(760,1080,'#5b9aea','#1f4a9c'),{amp:10,line:'#dff2ff'});
  g.beginPath();g.moveTo(120,1500);g.bezierCurveTo(180,960,240,872,420,Yd(420)+6);g.lineTo(2300,Yd(2300));g.lineTo(2300,1500);g.closePath();fill(vgrad(740,1100,'#8a6f9e','#3f2c62'));g.beginPath();g.moveTo(420,Yd(420)+6);g.lineTo(2300,Yd(2300));pen('#e0cdee',8);
  for(let i=0;i<20;i++){const x=440+i*58,on=clamp((s.t-r0)*2.4-i*.16+1);g.save();fade(.3+.7*on);const y=Yd(x)+46+(i%2)*26;if(i<6){for(let j=-1;j<2;j++)line(x,y,x-20,y+j*9,'#2c1c4c',6)}else if(i<13){oval(x,y,12,8,'#2c1c4c');for(let j=-1;j<2;j++)dot(x+13,y+j*7,4,'#2c1c4c')}else{oval(x,y,17,7,'#2c1c4c');oval(x-24,y,8,6,'#2c1c4c')}g.restore()}
  g.save();fade(.8);g.setLineDash([8,20]);g.lineDashOffset=-s.t*40;g.beginPath();X.forEach((x,i)=>{const y=Yd(x)-[150,230,250,330,250][i];i?g.quadraticCurveTo((x+X[i-1])/2,y-70,x,y):g.moveTo(x,y)});pen('#ffffff',6);g.restore();
  const V=[()=>caVay(X[0],Yd(X[0])-86,.78,{b:s.t*2.2,rot:-.1,look:[.7,-.9]}),()=>thuBon(X[1],Yd(X[1])+8,.98,{b:s.t*3}),()=>{at(X[2],Yd(X[2])+6,0,.95);const c='#d98a6a',D=dark(c,.25);for(const d of[-46,40]){line(d,-60,d-4+6*sin(s.t*3+d),-4,D,20)}curve(-86,-96,-160,-120,-170,-190+10*sin(s.t*2),D,20);oval(-10,-92,92,50,c);oval(-16,-70,74,24,lite(c,.35));for(const d of[-66,60])line(d,-66,d+4-6*sin(s.t*3+d),-4,c,20);poly([[66,-190],[60,-240],[96,-206]],D);dot(94,-168,46,c);path('M112-196Q176-200 170-168Q150-140 106-142Z',lite(c,.2));dot(168,-184,9,'#2a1746');eye(104,-182,12,{look:[.6,-.9]});done()},()=>folk(1,X[3],Yd(X[3])+8,1.12,{look:[.4,-1],smile:.7,rh:[62,-170+6*sin(s.t*2)]}),()=>folk(2,X[4],Yd(X[4])+8,.8,{look:[-.2,-1],smile:.8,lh:[-58,-150]})];
  V.forEach((f,i)=>{const on=smooth(clamp((s.t-r0)*1.9-i*.3));g.save();fade(.3+.7*on);if(i===0)fade(.55+.45*on);f();g.restore();if(on>0&&on<1)burst(X[i],Yd(X[i])-110,on*.8,{n:10,r:150,size:9,c:['#ffffff','#ffe9b8'],seed:i})});done();vignette(.3)},
// ngước lên: đĩa đen vừa khít Mặt Trời; rồi đĩa nhỏ lại, vành lửa lọt ra
'vua-khit-nhau'(s){const e=s.at('edge to edge'),k=smooth((s.t-.2)/(e+.35)),f=smooth((k-.86)/.14),z=s.on('it will be too far',1.7,-.5,inOut),C=[1130,410],R=236,mx=C[0]+lerp(560,0,k),my=C[1]-lerp(230,0,k),r=R*lerp(1.012,.84,z),S=mix('#0a0f38','#26407e',max(0,1-f));bg(S,mix('#1a2460','#5a86cc',1-f),mix('#ff9a6a','#bfe0ff',1-f));if(f>0){g.save();fade(f*(1-.5*z));stars({n:120,seed:531});g.restore()}
  camera(lerp(1090,960,smooth(s.p*1.5)),lerp(440,540,smooth(s.p*1.5)),lerp(1.42,1.0,smooth(s.p*1.5))+.12*z,lerp(-.04,.02,s.p));
  // nhật hoa: cánh dài mềm, chỉ thấy khi che kín
  if(f>0){g.save();fade(f*(1-.75*z));glow(C[0],C[1],R*2.5,'#e8f0ff',.8);for(let i=0;i<34;i++){const a=i/34*TAU+.05*sin(s.t*.7+i),L=R*(.34+1.15*rand(i+3)*(.55+.45*abs(cos(a)))),w=.05+.05*rand(i),h=R*.98;g.beginPath();g.moveTo(C[0]+cos(a-w)*h,C[1]+sin(a-w)*h);g.quadraticCurveTo(C[0]+cos(a-.02)*(h+L*.5),C[1]+sin(a-.02)*(h+L*.5),C[0]+cos(a+.03)*(h+L),C[1]+sin(a+.03)*(h+L));g.quadraticCurveTo(C[0]+cos(a+.04)*(h+L*.4),C[1]+sin(a+.04)*(h+L*.4),C[0]+cos(a+w)*h,C[1]+sin(a+w)*h);fill(i%3?'#f2f6ff4d':'#cfe0ff66')}g.restore()}
  if(f<1||z>0){g.save();fade(max(1-f,z));sun(C[0],C[1],R,{halo:1.9});g.restore()}else dot(C[0],C[1],R,'#ffd98a');
  ring(C[0],C[1],R*1.006,'#ff8fa0',6*f*(1-z));dot(mx,my,r,mix('#4a5aa0','#070a24',smooth(k*1.5)));g.save();fade(.25);for(const[a,b,c]of BIENT)oval(mx+a*r,my+b*r,c*r,c*r*.8,'#2a3566');g.restore();
  const q=(s.t-e-.1);if(q>-.25&&q<1.1){const a=-.7,u=bump(q,-.25,.05,.25,1.1);spark(C[0]+cos(a)*R,C[1]+sin(a)*R,135*u,'#ffffff',.2);glow(C[0]+cos(a)*R,C[1]+sin(a)*R,200*u,'#fff6d8',.9)}
  // vịnh ở dưới, đen sẫm; người đứng ngước lên
  const B=mix('#2f4a80','#0b0f30',f*(1-.4*z)),B2=mix('#24386c','#070a22',f*(1-.4*z));hills(880,mix(B,'#6a80c0',.25),{amp:70,seed:9,n:6});g.beginPath();g.moveTo(-300,1500);g.lineTo(-300,800);g.bezierCurveTo(100,770,380,880,700,940);g.lineTo(2300,985);g.lineTo(2300,1500);g.closePath();fill(B);box(150,664,160,140,B2,6);path('M136 670A94 94 0 0 1 324 670Z',B2);poly([[232,580],[258,582],[250,670],[222,670]],mix('#ffd98a',B,.3));
  const D={skin:mix('#8a5a6a',B2,.55),hair:B2,top:mix('#4a5aa0',B2,.5),leg:B2};[[560,1.0],[690,.74],[900,1.08],[1360,.95],[1490,1.05],[1660,.72]].forEach(([x,z2],i)=>folk(i,x,1052,z2*1.25,{c:D,dir:x>1130?-1:1,look:[.5,-1],smile:.5,open:f>.5&&z<.5?.5:0,white:'#e8eeff',lh:i%3===0?[-70,-160]:undefined,rh:i%2?[66,-158+5*sin(s.t*3+i)]:undefined}));done();vignette(.34)},
// pha 1 nhìn từ trên cực: tia mắt của Trái Đất quét như hải đăng rồi khớp vào Mặt Trăng. Pha 2: ngang tầm, hai bên nhìn nhau
'nam-muoi-ti'(s){const P=['#140c22','#2c1834','#6a3448','#d08a70'],m=s.at('your spin'),f=s.on('You would stay',1.0,.35,inOut),q=smooth(s.t/(m+1.9)),lock=smooth((s.t-m-1.5)/.6);
  if(f<1){khong(P,{fx:700,fy:600,seed:541,n:38,chom:0,lua:0});for(let i=0;i<12;i++){glow(rand(i+2)*1920,rand(i+12)*1080,22+12*rand(i),'#ff6a4a',.5);dot(rand(i+2)*1920,rand(i+12)*1080,4+4*rand(i),'#ffb08a')};const C=[720,600],D=760,th=-.02-.06*s.t,M=[C[0]+cos(th)*D,C[1]+sin(th)*D*.8],a=atan2(M[1]-C[1],M[0]-C[0]),ph=a-19*pow(1-q,2.1);camera(lerp(800,960,smooth(s.t/3)),lerp(590,540,smooth(s.t/3)),lerp(1.36,1,smooth(s.t/3))+.5*f*f,lerp(.05,-.02,s.p));
    g.save();g.setLineDash([4,22]);g.beginPath();g.ellipse(C[0],C[1],D,D*.8,0,-1.2,1.0);pen('#ffd0c0aa',7);g.restore();
    const L=lerp(900,hypot(M[0]-C[0],M[1]-C[1]),lock);g.save();fade(.55+.3*lock);g.beginPath();g.moveTo(C[0]+cos(ph)*150,C[1]+sin(ph)*150);g.lineTo(C[0]+cos(ph-lerp(.17,.115,lock))*L,C[1]+sin(ph-lerp(.17,.115,lock))*L);g.lineTo(C[0]+cos(ph+lerp(.17,.115,lock))*L,C[1]+sin(ph+lerp(.17,.115,lock))*L);g.closePath();fill(rgrad(C[0],C[1],150,900,'#ffe9a8','#ffd98a66'));g.restore();
    dat(C[0],C[1],230,{cuc:1,lon:-ph,toc:0,may:.5,bien:'#4d78a8',datc:'#8d9a78',quang:.4,ang:-2.4});at(C[0]+cos(ph)*224,C[1]+sin(ph)*224,ph+PI/2);box(-18,-58,36,64,'#fff2dc',4);for(let i=0;i<2;i++)box(-18,-46+i*24,36,12,'#e8486a');dot(0,-68,20,'#ffe27a');done();
    for(let j=0;j<9;j++){g.save();fade(.5*(1-j/9)*(1-q));ring(C[0],C[1],290,'#ffffff',12-j,ph-j*.12,ph-j*.12+.11);g.restore()}trang(M[0],M[1],88,{quang:.6,toi:.6,c:'#cfc4d4',rot:a});if(lock>0&&lock<1)shock(M[0],M[1],lock*.7,{r:240,c:'#ffe9a8',w:16});done()}
  if(f>0){g.save();fade(f);khong(P,{fx:560,fy:600,seed:545,n:30,chom:0,lua:1});for(let i=0;i<9;i++){glow(rand(i+22)*1920,rand(i+32)*700,22+12*rand(i),'#ff6a4a',.5);dot(rand(i+22)*1920,rand(i+32)*700,4+4*rand(i),'#ffb08a')};camera(960,540,lerp(1.14,1.02,f),0);dat(440,640,350,{lon:.4,bien:'#4d78a8',datc:'#8d9a78',atmo:'#d8b8c0',may:.4,quang:.5,mx:.18,mat:{look:[.95,-.35],lid:.34,smile:.5,brow:.3,blush:.7}});trang(1560,360,112,{quang:.75,toi:.5,c:'#d8ccd8'});for(let i=0;i<20;i++){const u=frac(s.t*.05+rand(i));g.save();fade(.6*sin(u*PI));dot(lerp(860,1400,u),lerp(520,390,u)+(rand(i+3)-.5)*170,3+4*rand(i),'#ffe0c8');g.restore()}done();mayBong(1080,'#4a2440',{seed:9,r:140,sp:4,hi:'#8a4a5a'});g.restore()}vignette(.36)},
'het-gio'(s){const u=smooth((s.t-s.at('But the Sun')-.2)/(s.d-1.4)),n=s.on('So nobody',1.6,.2,inOut),R=lerp(150,980,pow(u,1.35)),SX=lerp(1330,1050,u),SY=lerp(330,900,u);bg(mix('#1a0d22','#5a1020',u),mix('#3a1a34','#a82a28',u),mix('#8a4a50','#ff7a3a',u));g.save();fade(1-u);stars({n:40,seed:551});g.restore();camera(lerp(1040,960,u),lerp(500,540,u),lerp(1.28,1,u),lerp(.04,-.02,s.p));
  sun(SX,SY,R,{c:mix('#ffc531','#ff6a34',u),hot:mix('#fff3a6','#ffb060',u),edge:mix('#ff7a1f','#c4242e',u),halo:1.5,n:40});
  // lưỡi lửa vòng ở mép
  for(let i=0;i<6;i++){const a=-2.75+i*.5+.02*s.t,h=R*(.1+.07*sin(s.t*1.4+i*2)),x=SX+cos(a)*R*1.0,y=SY+sin(a)*R*1.0;at(x,y,a+PI/2);g.beginPath();g.ellipse(0,0,R*.075,max(2,h),0,PI,TAU);pen('#ffd08a',lerp(4,16,u));g.restore()}
  for(let i=0;i<30;i++){const q=frac(s.t*.14+rand(i)),a=-PI+rand(i+4)*PI,d=R*(1+.6*q);g.save();fade((1-q)*u);dot(SX+cos(a)*d,SY+sin(a)*d,5+9*rand(i+8),'#ffe0a0');g.restore()}
  const X=690,Y=500,r=150,si=max(n,smooth((u-.55)/.4)*.8);dat(X,Y,r,{lon:.4,bien:mix('#4d78a8','#7a3a4a',u),datc:mix('#8d9a78','#5a2a3a',u),atmo:'#ffc890',toc:1-u>.5?1:0,may:u<.5?.4:0,quang:.3,mx:.16,mat:n>.6?null:{look:[.95,-.35],lid:.3,smile:.35,brow:.4,blush:.5}});trang(1210,350,52,{quang:.3,toi:.6,c:'#d8ccd8'});g.save();fade(si);dot(X,Y,r*1.012,'#3a0f24');dot(1210,350,53,'#3a0f24');g.restore();if(u>.45){g.save();fade(smooth((u-.45)/.12));for(const[a,k]of[[-2.6,.13],[-2.3,.18],[-1.98,.21],[-1.62,.22],[-1.28,.2],[-.96,.15]])dot(X+cos(a)*r*.98,Y+sin(a)*r*.98,r*k,'#3a0f24');g.restore()}done();vignette(.3)},
// bụi trăng, sát tấm gương trăm ô: mỗi ô có một Trái Đất tí hon
'tam-guong'(s){const g0=s.on('left mirrors',1.0,-.5,inOut),z=s.on('on some nights',1.6,.1,inOut),ft=s.at('and fire')-.05,fk=clamp((s.t-ft)/.5),bk=clamp((s.t-ft-.6)/.6),pt=s.on('point a laser',.5,.2);bg('#080a24','#141a48');stars({n:190,seed:561});camera(lerp(760,960,z),lerp(700,540,z),lerp(1.5+.09*smooth(s.t/4),1,z),lerp(-.05,.0,z));const E=[1470,250];dat(E[0],E[1],168,{lon:s.t*.03+1.9,toc:0,dem:1.1,ang:-2.7,quang:.7});
  const tx=E[0]-46,ty=E[1]+58;hills(690,'#4a5288',{amp:52,seed:71,n:6});g.beginPath();g.moveTo(-400,1500);g.lineTo(-400,800);g.bezierCurveTo(300,740,1200,800,2400,745);g.lineTo(2400,1500);g.closePath();fill(vgrad(740,1100,'#b9bedf','#7a80b0'));for(let i=0;i<16;i++){const x=rand(i+4)*2300-150,y=830+rand(i+14)*250,a=18+56*rand(i+2);oval(x,y,a,a*.26,'#8e94c2');oval(x+3,y+4,a*.8,a*.18,'#6b71a2')}for(let i=0;i<7;i++){at(1210+i*92,985-i*26+(i%2)*32,PI/2+.3,.62-.04*i,(.62-.04*i)*.6);box(-24,-52,48,104,'#6b71a2',24);for(let j=0;j<6;j++)line(-18,-38+j*15,18,-38+j*15,'#a9afd8',6);done()}
  // tấm gương nghiêng trên chân đế
  const X=620,la=smooth(s.t/1.5),Y=640-74*(1-la);softShadow(X+10,934,430*(.8+.2*la),50,.35+.2*la);if(s.t>1.3)for(const d of[-180,250])puff(X+d,900,s.t-1.3,{n:9,r:120,c:'#d6daf2',dur:1.3,seed:d});for(const[a,b]of[[-372,280],[-60,296],[262,312]]){poly([[X+a,Y+b],[X+a+34,Y+90],[X+a+96,Y+90],[X+a+62,Y+b]],'#a86a2a');oval(X+a+31,Y+b,52,13,'#ffcf6a')}g.save();g.translate(X,Y);g.transform(1,.05,-.2,.92,0,0);box(-352,-262,720,540,'#8a5a2a',26);box(-362,-276,720,540,'#ffcf6a',26);box(-338,-252,672,492,'#2a3166',16);for(let r=0;r<6;r++)for(let c=0;c<8;c++){const x=-292+c*83,y=-208+r*81,i=r*8+c,on=fk>0?bump(s.t-ft-.45-.03*(abs(c-4)+abs(r-3)),0,.1,.45,1.3):0;dot(x,y,35,'#aeb9ec');dot(x,y,31,'#0c1238');dot(x+5,y+6,15,'#2f8fe8');oval(x+1,y+3,7,5,'#58d090');dot(x+10,y+12,11,'#0c123888');g.save();fade(.5+.5*sin(s.t*1.6+i*.7));line(x-20,y-10,x-8,y-22,'#ffffff',5);g.restore();if(on>0){g.save();fade(on);dot(x,y,31,'#7dffb0');spark(x,y,38*on,'#ffffff');g.restore()}}g.restore();
  // găng tay vừa đặt xong, rút ra
  if(g0<1){const gx=lerp(300,-420,g0),gy=lerp(470,330,g0)-74*(1-la);line(gx-520,gy-190,gx-40,gy-6,'#c4c9e6',150);line(gx-520,gy-204,gx-40,gy-20,'#f2f4ff',122);at(gx-60,gy-20,.36);box(-24,-78,44,156,'#e8486a',14);done();dot(gx+20,gy+12,70,'#dfe4fa');for(let i=0;i<4;i++)line(gx+44,gy-26+i*26,gx+116-i*8,gy+6+i*27,'#f2f4ff',30);line(gx+6,gy+50,gx+30,gy+104,'#dfe4fa',32)}
  // chấm lục trên phía đêm, rồi tia loe rộng khi tới nơi; tia về mảnh hơn nhiều
  if(pt>0){glow(tx,ty,(44+10*sin(s.t*9))*pt,'#5dff9a',.95);dot(tx,ty,8*pt,'#eafff2')}
  if(fk>0){const q=outCubic(fk),ex=lerp(tx,X+20,q),ey=lerp(ty,Y-20,q),w=330*q;g.save();fade(.8*(1-.75*bk));g.beginPath();g.moveTo(tx,ty);const a=atan2(ey-ty,ex-tx)+PI/2;g.lineTo(ex+cos(a)*w,ey+sin(a)*w);g.lineTo(ex-cos(a)*w,ey-sin(a)*w);g.closePath();fill(rgrad(tx,ty,0,hypot(ex-tx,ey-ty)+40,'#7dffb0','#5dff9acc','#5dff9a55','#5dff9a00'));g.restore();line(tx,ty,ex,ey,'#d8ffe6',7*(1-bk*.8))}
  if(bk>0)for(let i=0;i<5;i++){const u=clamp(bk*1.2-i*.05);dot(lerp(X+20,tx,u),lerp(Y-20,ty,u),9-i,'#eafff2')}done();vignette(.34)},
// nóc đài quan sát: một phát bắn, vô số hạt đi lên; Đom hứng được ba
'vai-hat'(s){const go=s.at('In one good shot')+.25,ba=s.at('A handful')-.35,on=bump(s.t,go,go+.12,ba-.5,ba),pan=smooth((s.t-ba+.5)/1.0);khong(BANG.bac,{fx:1300,fy:200,seed:571,lua:0});trang(1610,140,46,{quang:.7,toi:.5});camera(lerp(850,1010,pan),lerp(600,520,pan),lerp(1.0,1.18,pan),lerp(.05,-.02,pan));
  // vịnh nhỏ xíu phía dưới xa
  hills(820,'#27357a',{amp:60,seed:19,n:7});box(-300,900,2700,500,vgrad(900,1100,'#3b62b8','#1c3278'));for(let i=0;i<24;i++){const x=60+rand(i)*520;box(x,850+rand(i+3)*44,12,14,'#ffd76a',2);g.save();fade(.35);box(x,906+rand(i+5)*30,12,70,'#ffd76a',4);g.restore()}thuyen(1620,962,.5,{den:1,rot:.04*sin(s.t*1.6)});
  // tia
  const A=[800,690],B=[1330,-260],at2=u=>[lerp(A[0],B[0],u),lerp(A[1],B[1],u)],an=atan2(B[1]-A[1],B[0]-A[0]);if(on>0){g.save();fade(on*.5);const n=[cos(an+PI/2),sin(an+PI/2)];poly([[A[0]+n[0]*40,A[1]+n[1]*40],[B[0]+n[0]*88,B[1]+n[1]*88],[B[0]-n[0]*88,B[1]-n[1]*88],[A[0]-n[0]*40,A[1]-n[1]*40]],'#3dff8a');g.restore();line(A[0],A[1],B[0],B[1],alpha('#e8fff0',on),16);glow(A[0],A[1],260*on,'#5dff9a',.8)}
  for(let i=0;i<230;i++){const t0=go+rand(i)*(ba-go-.35),u=(s.t-t0)/.62;if(u<0||u>1)continue;const p=at2(u),w=(rand(i+3)-.5)*(90+130*u);dot(p[0]+cos(an+PI/2)*w,p[1]+sin(an+PI/2)*w,5+8*rand(i+6),i%3?'#a8ffc8':'#ffffff')}
  // vòm lớn sát máy
  const C=[700,1130],R=470;dot(C[0]+14,C[1]+10,R+8,'#141c4c');clip(()=>g.rect(-300,-300,2700,2000),()=>{dot(C[0],C[1],R,'#c9d2f4');clip(()=>g.arc(C[0],C[1],R,0,TAU),()=>{dot(C[0]+190,C[1]+120,R*1.02,'#8f9cd4');for(let i=-4;i<5;i++){g.beginPath();g.ellipse(C[0],C[1],abs(i)*R/4.6+4,R,0,-PI/2,PI/2,i<0);pen('#a9b5e2',5)}for(let i=1;i<4;i++)line(C[0]-R,C[1]-i*118,C[0]+R,C[1]-i*118,'#a9b5e2',5)});
    at(C[0],C[1],.24);poly([[-58,-R*1.02],[58,-R*1.02],[74,-60],[-74,-60]],'#141c4c');if(on>0)poly([[-40,-R],[40,-R],[50,-160],[-50,-160]],alpha('#5dff9a',.8*on));box(-34,-R*.99,68,200,'#4a56a0',12);box(-46,-R*1.02,92,40,'#6a78c4',12);done()});box(1010,874,420,20,'#6a78c4',8);for(let i=0;i<6;i++)line(1034+i*74,880,1034+i*74,1100,'#4a56a0',10);
  // Đom và cái vợt; ba hạt rơi về, lạng qua lạng lại
  const H=[ba+.75,ba+1.35,ba+1.95],PC=[[1430,470],[1220,410],[1390,360]];let NX=1420,NY=560;if(s.t>ba-.2){const seq=[[ba-.2,1420,560],[H[0],...PC[0]],[H[1],...PC[1]],[H[2],...PC[2]],[H[2]+.7,1350,480],[99,1350,480]];for(let i=0;i<seq.length-1;i++)if(s.t>=seq[i][0]&&s.t<seq[i+1][0]){const u=inOut(clamp((s.t-seq[i][0])/(seq[i+1][0]-seq[i][0])));NX=lerp(seq[i][1],seq[i+1][1],u);NY=lerp(seq[i][2],seq[i+1][2],u)}}
  const DX=1200,ju=26*bump(s.t,H[1]-.3,H[1],H[1]+.1,H[1]+.4),DY=716-ju,S=1.02,hx=DX+84+ (NX-1330)*.12,hy=DY-30+(NY-480)*.12;PC.forEach((p,i)=>{if(s.t<H[i]-1.1)return;const u=clamp((s.t-H[i]+1.1)/1.1);let x=lerp(p[0]+150-90*i,p[0],u)+40*sin(u*9+i)*(1-u),y=lerp(-160,p[1]+26,u);if(u>=1){x=NX-26+i*26;y=NY+44+6*sin(s.t*3+i)}glow(x,y,54,'#5dff9a',.8);dot(x,y,12,'#f2fff6')});
  dom(DX,DY,S,{fly:0,look:[clamp((NX-DX)/260,-1,1),-.9],smile:.9,open:s.t>H[0]?.6:.15,glow:s.t>H[2]?1:.6,rh:[(hx-DX)/S,(hy-DY)/S],lh:[-70,20]});line(hx-20,hy+34,NX,NY+16,'#7a4a34',13);g.save();fade(.55);path(`M${NX-66} ${NY}Q${NX-50} ${NY+104} ${NX} ${NY+116}Q${NX+50} ${NY+104} ${NX+66} ${NY}Z`,'#e8f0ff');g.restore();for(let i=-2;i<3;i++)curve(NX+i*30,NY+8,NX+i*24,NY+70,NX+i*7,NY+112,'#ffffffbb',3);for(let i=1;i<4;i++)curve(NX-64+i*8,NY+i*26,NX,NY+i*26+20,NX+64-i*8,NY+i*26,'#ffffffbb',3);g.beginPath();g.ellipse(NX,NY,68,22,0,0,TAU);pen('#ffd35e',11);H.forEach((h,i)=>burst(PC[i][0],PC[i][1]+20,s.t-h,{n:12,r:120,size:10,c:['#a8ffc8','#ffffff'],seed:i,dur:.6}));done();vignette(.3)},
// pha 1: đặt máy úp bóng trăng lên mặt bàn, màn hình tắt. Pha 2: vịnh đêm nhìn từ ngoài biển, thuyền đỏ sát máy
'dat-may-xuong'(s){const f=s.on('Come out to the bay',1.0,.35,inOut),off=1-s.on('phone down',.45,-.05),dn=outCubic(s.t/1.0),bo=s.on('where the red boat',2.4,.2,inOut);
  if(f<1){bg('#3a2a5c');camera(960,lerp(560,520,f),lerp(1.12,1.0,smooth(s.t/1.6))+.5*f*f,-.12);for(let i=-1;i<8;i++){box(-400,-160+i*190,2800,184,i%2?'#6a4668':'#74506e');for(let j=0;j<5;j++)curve(-200+j*520+i*60,-80+i*190,j*520+i*60,-100+i*190,200+j*520+i*60,-76+i*190,'#5a3a5c',5)}
    // ly trà còn ấm, chìa khóa thuyền
    dot(1424,336,178,'#2c1c4888');dot(1410,316,172,'#f2ecff');dot(1410,316,140,'#cfc4ec');dot(1410,316,128,'#c9783a');oval(1376,280,60,24,'#ffd9a0aa',-.6);ring(1596,316,48,'#f2ecff',26,-1.3,1.3);for(let i=0;i<3;i++){const u=frac(s.t*.3+i/3);g.save();fade(.45*sin(u*PI));curve(1370+i*40,300-u*120,1400+i*40+20*sin(s.t+i),250-u*120,1370+i*40,190-u*120,'#ffffff',16);g.restore()}ring(480,850,36,'#ffd35e',12);line(512,872,640,950,'#ffd35e',16);line(606,930,590,960,'#ffd35e',14);line(632,946,616,976,'#ffd35e',14);path('M420 820q-60-60-120-20q10 70 110 50Z','#e8486a');
    const sc=lerp(1.16,.92,dn),X=880,Y=lerp(640,540,dn);box(X-210*sc+30*(1-dn)+14,Y-420*sc+60*(1-dn)+18,450*sc,850*sc,'#1c103655',60);dienThoai(X,Y,sc,.04,{sang:off,ve(){if(off>.3)for(let i=0;i<5;i++){g.save();fade(off);box(-190,-260+i*110,230+60*rand(i),70,'#fff2f8',34);g.restore()}}});if(off<1){g.save();fade((1-off)*.55);trang(X+60,Y-120,70,{quang:.5,toi:.4});g.restore()}
    const re=smooth((s.t-s.at('phone down')-.1)/.9);tayNuoc(lerp(500,200,re),1500,lerp(620,300,re),1180,lerp(790,360,re),lerp(880,1180,re),170,72,{seed:4,xoe:1.1,giot:.6});done()}
  if(f>0){g.save();fade(f);const P=GIO.dem;bg('#121a4c');box(-200,-200,2400,1100,vgrad(-60,700,'#101848','#34509e','#c8b4e0'));stars({n:130,seed:581});trang(1500,170,46,{quang:.8,toi:.45});camera(lerp(lerp(860,960,f),1140,bo),lerp(lerp(500,545,f),650,bo),lerp(1.18,1.0,f)+.36*bo,.012*sin(s.t*1.3));hills(520,'#4a62ac',{amp:70,seed:33,n:6});
    // đồi làng nhìn thẳng mặt
    g.beginPath();g.moveTo(-300,760);g.lineTo(-300,560);g.bezierCurveTo(0,470,200,270,520,250);g.bezierCurveTo(820,240,960,480,1180,600);g.lineTo(1330,760);g.closePath();fill('#2f4a86');for(let i=0;i<9;i++)tree(60+i*112,430-150*sin(i*.36+.15)+30,.36+.1*rand(i),{c:i%2?'#29507c':'#336090',tr:'#3a2a5a',sway:0});
    [[210,430,100,96],[330,400,110,118],[470,384,104,100],[590,402,116,120],[730,452,100,98]].forEach(([a,b,w,h],i)=>nha(a,b,w,h,i+1,P,1));[[60,560,120,110],[195,540,120,130],[330,528,130,118],[475,520,120,140],[610,534,130,112],[755,560,116,122],[885,600,104,96]].forEach(([a,b,w,h],i)=>nha(a,b,w,h,i*2+3,P,1));[[-60,690,140,122],[95,684,130,140],[240,680,140,116],[395,680,130,136],[880,690,120,116],[1012,700,110,96]].forEach(([a,b,w,h],i)=>nha(a,b,w,h,i*2+2,P,1));
    // quán ở giữa bến, đèn dây ấm
    box(-300,690,1560,60,'#5a3a66');box(-300,682,1560,14,'#a5789a',5);glow(680,610,300,'#ffc46a',.65);box(556,560,280,128,'#b58aa8',6);for(let i=0;i<8;i++)path(`M${536+i*40} 540h40v38q-20 24-40 0Z`,i%2?'#fff4e6':'#ff6a7f');box(530,526,332,18,'#c9405e',8);box(580,606,96,64,'#ffe07a',5);box(700,596,54,92,'#ffcf6a',4);box(774,606,46,64,'#ffe07a',5);for(let i=0;i<13;i++){const u=i/12;dot(470+u*440,500+70*u*(1-u)*2.4,7+1.5*sin(s.t*3+i),'#ffe9a0')}folk(0,520,690,.52,{look:[.4,-.6]});folk(3,905,690,.5,{dir:-1,look:[.4,-.6]});
    // mũi đá và đài quan sát bên phải
    g.beginPath();g.moveTo(1240,770);g.bezierCurveTo(1330,640,1400,470,1560,440);g.bezierCurveTo(1740,420,1900,470,2300,430);g.lineTo(2300,770);g.closePath();fill('#27407c');box(1590,352,150,96,'#a8b2e0',6);box(1692,352,48,96,'#7c88c4');path('M1576 358A89 89 0 0 1 1754 358Z','#dfe5ff');path('M1680 272A89 89 0 0 1 1754 358H1706Z','#a8b2e0');poly([[1640,276],[1666,270],[1678,358],[1646,358]],'#1a2050');box(1640,394,32,54,'#ffe07a',4);
    water(744,vgrad(744,1100,'#4a74cc','#2a4aa0','#15286c'),{amp:6,line:'#a9c4f4'});for(const[x,w]of[[628,96],[727,54],[797,46],[150,40],[440,40],[950,34],[1656,26]])for(let i=0;i<9;i++){g.save();fade(.5-.05*i);const q=w*(1+.12*i)*(.6+.4*sin(s.t*2.2+i*1.9+x));box(x-q/2+8*sin(s.t*1.5+i),766+i*24,q,9,'#ffd98a',4);g.restore()}for(let i=0;i<10;i++){const q=90*(.5+.5*sin(s.t*2+i*1.7));g.save();fade(.45);box(1500-q/2,770+i*26,q,8,'#eef2ff',4);g.restore()}
    const yb=948+22*sin(s.t*1.5);oval(1260,yb+52,330,30,'#0f205a88');thuyen(1260,yb,2.25,{den:1,rot:.05*sin(s.t*1.2+.6)});g.save();fade(.86);water(972,vgrad(972,1100,'#3560bc','#16296e'),{amp:12,line:'#c4d8fa',t:s.t*1.2+3});g.restore();done();g.restore()}vignette(.3)},
// đúng tỉ lệ thật (Trái Đất 28 px, cách 1700 px) và đúng thời gian thật: đi 1,28 s, về 1,28 s, trong im lặng
'hai-giay-ruoi'(s){const w=s.on('It takes',2.6,.45,inOut),t0=s.d-2.56,q=s.t-t0,E=[112,700],M=[1808,560];khong(['#040718','#0a1034','#141f58','#2f4a90'],{fx:300,fy:760,seed:591,n:210,chom:0,lua:0});const k=Math.exp(lerp(Math.log(9.6),0,w));camera(lerp(E[0]+26,960,(1-1/k)<=0?1:1-(1-1/k)/(1-1/9.6)),lerp(E[1]-6,540,(1-1/k)<=0?1:1-(1-1/k)/(1-1/9.6)),k,0);
  glow(M[0],M[1],44,'#dfe4ff',.55);trang(M[0],M[1],7.7,{quang:1,toi:.3,c:'#f4f2ff'});dat(E[0],E[1],28,{lon:-.4,nuoc:[-.5,.09],quang:.5,mx:.1,mat:{look:[.95,-.7],smile:.1,brow:.8,browy:.4,open:0,lid:.04,mw:22,blush:.8}});const lx=E[0]+42,ly=E[1]-17,g0=s.on('Send one light',.6,.0);tayNuoc(E[0]+22,E[1]+14,E[0]+42,E[1]+10,E[0]+41,E[1]-9,5.4,2.6,{seed:3,giot:.3,xoe:1.1});
  if(q<=0){glow(lx,ly,(13+2*sin(s.t*5))*g0*lerp(1,2.6,w),'#8affb4',.95);dot(lx,ly,3.2*g0*lerp(1,1.9,w),'#f4fff8')}else{const go=q<1.28,u=go?q/1.28:1-(q-1.28)/1.28,x=lerp(lx,M[0]-10,u),y=lerp(ly,M[1]+2,u),dr=go?-1:1,n=hypot(M[0]-lx,M[1]-ly);for(let i=1;i<16;i++){const v=clamp(u+dr*i*.007);g.save();fade(.55*(1-i/16));dot(lerp(lx,M[0]-10,v),lerp(ly,M[1]+2,v),6.5*(1-i/18),'#8affb4');g.restore()}glow(x,y,56,'#8affb4',.9);dot(x,y,8,'#ffffff');shock(M[0],M[1],q-1.26,{r:110,c:'#c8ffdc',w:9,dur:.9})}
  if(w>.8){g.save();fade((w-.8)*5*.35);g.setLineDash([3,24]);line(lx+30,ly-3,M[0]-26,M[1]+3,'#ffffff',4);g.restore()}done();vignette(.3)},
// trùng khung cảnh mở, máy đứng yên, không còn điện thoại
'tra-loi'(s){const h=s.at('Hey'),q=s.t-h+.12,a=smooth(q/.5),n=smooth((q-.35)/1.7),bu=s.t-h-.02;khong(BANG.bac,{fx:1500,fy:420,seed:3,dx:s.t*5});trang(1690,150,lerp(40,44,s.p),{quang:.9,toi:.4});mayBong(830,'#2c3a80',{seed:3,r:150,sp:3,hi:'#5a70c0'});
  const R=370,X=650,Y=560,CX=X+226,CY=Y+62;if(q<0){const u=clamp(s.t/max(.05,h-.12)),x=lerp(1640,CX,u),y=lerp(180,CY,u);line(x,y,lerp(x,1640,.22),lerp(y,180,.22),'#8affb488',14)}
  dat(X,Y,R,{nuoc:[-.38,.03+.27*n],rot:lerp(-.2,-.05,a),dem:.6,quang:.5,hat:[.1,'#a8ffd0',.95*a*(1-.45*n)],lon:-.45,mx:.05,my:.06,mat:{ngu:q<.12?1:0,lid:lerp(.5,.08,a),look:[.95,lerp(.1,-.75,smooth((q-.3)/.8))],smile:lerp(.1,.75,n),brow:.6*a,browy:.5*a,mw:28,open:.14*n,blush:1}});
  if(n>0)for(const[i,u]of[[0,-.78],[1,-.4],[2,-.02]]){const L=[110,270,190][i]*n+14*sin(s.t*1.8+i*2);tayNuoc(X+cos(u)*R*1.02,Y+sin(u)*R*1.02,X+cos(u)*(R+L*.6),Y+sin(u)*(R+L*.5)+24*n,X+cos(u-.06)*(R+L+30*n),Y+sin(u-.1)*(R+L)-36*n,96,[30,42,30][i],{seed:i*5,giot:.7,c:'#44b0fb'})}
  // đốm sáng đậu trên má
  if(q>=0){glow(CX,CY,lerp(230,120,n)*min(1,q*6),'#a8ffd0',.85);dot(CX,CY,lerp(20,11,n),'#ffffff');shock(CX,CY,q,{r:300,c:'#c8ffe0',w:22,dur:1});burst(CX,CY,q,{n:16,r:240,size:10,c:['#c8ffe0','#ffffff'],dur:1.1})}
  // tin nhắn đầu tiên thật sự được gửi: viền liền, không còn nét đứt
  if(bu>0)bong(1540,330+5*sin(s.t*1.4),'Hey.',{p:clamp(bu/.4),size:92,ben:1,dut:0,r:-.02,b:'#eefaf4',c:'#12346a',vien:'#58c890'});
  mayBong(935,'#3c4c98',{seed:9,r:170,sp:-8,hi:'#7088d0'});mayBong(1070,'#5a6cb8',{seed:5,r:150,sp:12,hi:'#9ab0ea'});vignette(.3)}
});

})();
