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
// VẬT CHỦ ĐẠO của "sổ cái vũ trụ": người (bà kiểm toán, Rubin, Ford, Zwicky), sổ cái, con dấu, khối tối / ô trống,
// thiên hà, hóa đơn, cân mặt đồng hồ, phòng ngân hàng đêm giao thừa.
// Bảng màu: xanh ngân hàng, đồng thau, giấy kem, san hô; TÍM chỉ dành cho phần không nhìn thấy.
const X0='#07231f',X1='#0c3832',X2='#135148',X3='#1c7062',X4='#38a386',X5='#8fe5c0';
const D0='#6d3d0c',D1='#b8771a',D2='#f0ae2e',D3='#ffd667',D4='#fff0b4';
const T0='#150a3c',T1='#29146b',T2='#43229f',T3='#6b3de0',T4='#9b74ff',T5='#d2bdff';
const G0='#cdb17e',G1='#ecd6a6',G2='#fff1d2',G3='#fffaf0',SH='#ff5d55',SH2='#c9333f',MUC='#1d2a3f';
const Q=f=>{g.beginPath();f()};                        // mở nét rồi vẽ theo f
const duong=(pts,c,w)=>{Q(()=>pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])));pen(c,w)};
// ==================== 1. NGƯỜI ====================
// Gốc ở hông. Đầu ở y≈-300, chân ở y≈+176. lh/rh = điểm tay chạm theo tọa độ riêng, vai ở (±78,-164), tầm với 232.
function banTay(x,y,a,da,kieu='mo',d=1){at(x,y,a,1,d);const t=dark(da,.2);
  if(kieu==='nam'){box(-8,-19,38,38,t,17);box(-8,-20,37,35,da,16);for(let i=0;i<3;i++)line(8+i*8,-17,9+i*8,-3,t,3);oval(8,14,13,8,da,.3)}
  else if(kieu==='chi'){line(14,-9,48,-9,da,13);box(-8,-18,36,36,da,16);line(20,3,27,3,t,4);line(18,12,25,12,t,4);line(4,-14,18,-26,da,11)}
  else{for(let i=0;i<4;i++)line(16,-13+i*8.5,37-abs(i-1.3)*4,-17+i*11,i>2?t:da,11);oval(8,0,21,19,da);line(2,-12,15,-29,da,12)}done()}
function canhTay(x,y,u,v,bend,o){const {L=116,c,w=44,da,kieu,co=G3,garter}=o,d=min(hypot(u-x,v-y),2*L-1),a=atan2(v-y,u-x),b=a+bend*Math.acos(clamp(d/(2*L))),ex=x+cos(b)*L,ey=y+sin(b)*L,X=x+cos(a)*d,Y=y+sin(a)*d,f=atan2(Y-ey,X-ex);
  Q(()=>{g.moveTo(x,y);g.quadraticCurveTo(ex,ey,ex+cos(f)*18,ey+sin(f)*18);g.lineTo(X-cos(f)*20,Y-sin(f)*20)});pen(c,w);
  const n=[-sin(f)*w*.26*bend,cos(f)*w*.26*bend];Q(()=>{g.moveTo(ex+n[0],ey+n[1]);g.lineTo(X-cos(f)*22+n[0],Y-sin(f)*22+n[1])});pen(dark(c,.14),w*.42);
  if(garter){const m=[x+cos(b)*L*.62,y+sin(b)*L*.62];line(m[0]-sin(b)*w*.5,m[1]+cos(b)*w*.5,m[0]+sin(b)*w*.5,m[1]-cos(b)*w*.5,garter,12)}
  line(X-cos(f)*16-sin(f)*w*.46,Y-sin(f)*16+cos(f)*w*.46,X-cos(f)*16+sin(f)*w*.46,Y-sin(f)*16-cos(f)*w*.46,co,17);
  banTay(X+cos(f)*4,Y+sin(f)*4,f,da,kieu,bend>0?-1:1);return[X+cos(f)*14,Y+sin(f)*14]}
const BA={da:'#d68a5c',ao:'#fff3dc',gile:X3,quan:'#23324f',giay:SH2,tocMau:'#e6e2f4',kinh:D2,garter:SH,ten:'ba'};
const RUBIN={da:'#f2b78c',ao:'#ffd9a8',gile:'#1f8fa6',quan:'#4a2b57',giay:'#2a1a3c',tocMau:'#4a2a2a',kinh:'#3a2030',ten:'rubin'};
const FORD={da:'#e9a47a',ao:'#f5efe2',gile:'#b3602c',quan:'#3a3558',giay:'#2a1a3c',tocMau:'#8a5a34',ten:'ford'};
const ZWICKY={da:'#eeb08a',ao:'#f4ead4',gile:'#6a7034',quan:'#3f3a2c',giay:'#2c1d14',tocMau:'#6b4a35',ten:'zwicky'};
function nguoi(p,x,y,s=1,o={}){const {t=T,dir=1,rot=0,lh=[-120,-20],rh=[120,-20],kl='mo',kr='mo',look=[.3,0],smile=.6,open=0,mood=0,shut,chan=1,buoc=0,nghieng=0,dau=0,taySau=1,bong=1,hold,mu,run=0}=o,sq=1+.008*sin(t*2.2);
  at(x+(run?run*sin(t*61):0),y,rot,s*dir,s);const gd=dark(p.gile,.22),gl=lite(p.gile,.16),h=buoc?abs(sin(buoc*TAU))*9:0;
  if(chan){if(bong)softShadow(0,184,130,20,.4);for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=buoc?64*cos(w):d*40,fy=160-(buoc?max(0,sin(w))*46:0),c=d>0?dark(p.quan,.2):p.quan;Q(()=>{g.moveTo(d*36,-6-h);g.quadraticCurveTo(d*38+fx*.35+10,80,fx,fy-14)});pen(c,54);at(fx,fy,buoc?-.25*max(0,sin(w)):0);path('M-26 16V-6Q-24-20-6-20H10Q40-14 46 8V16Z',p.giay);box(-28,12,76,9,dark(p.giay,.5),4);done()}}
  g.save();g.translate(0,-h);g.rotate(nghieng);
  const arm=(d,q,k)=>canhTay(d*76,-160,q[0],q[1],(d<0?1:-1)*((d<0?o.nl:o.nr)?-1:1),{c:p.ao,da:p.da,kieu:k,garter:p.garter,co:p.ten==='ba'?G3:lite(p.ao,.4)});
  let L,Rr;if(taySau)L=arm(-1,lh,kl);
  g.save();g.scale(1/sq,sq);const than='M-60-192C-104-184-112-124-108-60C-106-8-92 12-66 18H66C92 12 106-8 108-60C112-124 104-184 60-192Q0-208-60-192Z';
  path(than,p.ao);path('M-60-192C-104-184-112-124-108-60C-106-8-92 12-66 18H66C92 12 106-8 108-60C112-124 104-184 60-192L10-78Z',p.gile);
  clip(()=>g.rect(12,-220,120,260),()=>path('M-60-192C-104-184-112-124-108-60C-106-8-92 12-66 18H66C92 12 106-8 108-60C112-124 104-184 60-192L10-78Z',gd));
  path('M-60-192C-104-184-112-124-108-60C-107-20-96 6-84 12C-92-60-88-150-46-176Z',gl);line(10,-78,10,18,dark(p.gile,.42),4);
  if(p.ten==='ba'){for(let i=0;i<3;i++){dot(24,-58+i*30,7,D2);dot(22,-60+i*30,3,D4)}curve(-70,-40,-30,-14,8,-34,D2,5);dot(-70,-40,9,D3);path('M0-184L-40-204V-160ZM0-184L40-204V-160Z',SH);dot(0,-184,11,SH2)}
  else if(p.ten==='rubin'){path('M-34-196L4-150L38-196L20-206H-18Z',lite(p.ao,.4));dot(24,-50,7,'#fff');dot(24,-16,7,'#fff')}
  else{path('M-34-198L0-172L34-198L18-206H-18Z','#ffffff');path('M-10-176L10-176L16-110L2-92L-12-110Z',p.ten==='ford'?'#2f5fb0':SH2);box(-78,-110,38,6,gd,3)}
  g.restore();
  // đầu
  g.save();g.translate(0,-196);g.rotate(dau+.012*sin(t*1.7));const fx=look[0]*9,hc=p.tocMau,hd=dark(hc,.2),hl=lite(hc,.4);
  box(-22,-34,44,48,dark(p.da,.22),14);
  if(p.ten==='ba'){oval(0,-108,108,104,hd);oval(-6,-218,52,46,hd);oval(-10,-222,46,40,hc);curve(-42,-226,-12,-258,26,-234,hl,6);curve(-36,-210,-10,-236,24,-214,'#ffffff',4);at(-6,-224,-.5);box(-86,-6,172,12,'#ffb52e',3);poly([[86,-6],[104,0],[86,6]],'#ffe0b0');box(-98,-6,16,12,SH,4);done()}
  else if(p.ten==='rubin'){oval(0,-108,112,106,hd);dot(-92,-60,34,hc);dot(92,-60,34,hd);dot(-98,-96,30,hd)}
  else oval(0,-112,101,96,hd);
  for(const d of[-1,1]){oval(d*93-fx*.4,-82,17,22,dark(p.da,.12));oval(d*93-fx*.4,-82,8,12,dark(p.da,.3))}
  Q(()=>{g.moveTo(-92,-112);g.bezierCurveTo(-98,-40,-62,-8,0,-8);g.bezierCurveTo(62,-8,98,-40,92,-112);g.bezierCurveTo(88,-196,-88,-196,-92,-112)});fill(p.da);
  clip(()=>{g.moveTo(-92,-112);g.bezierCurveTo(-98,-40,-62,-8,0,-8);g.bezierCurveTo(62,-8,98,-40,92,-112);g.bezierCurveTo(88,-196,-88,-196,-92,-112)},()=>{g.save();fade(.35);path('M60-220C112-120 90-20 20 6H140V-220Z',dark(p.da,.4));g.restore();
    if(p.ten==='ba'){path('M-110-120C-70-134-34-160-14-196H-120ZM110-112C70-130 20-150-14-196H120Z',hc);path('M110-112C70-130 20-150-14-196C40-180 96-160 110-130Z',hd)}
    else if(p.ten==='rubin'){path('M-112-92C-84-116-70-150-30-160C10-168 66-150 96-96L120-220H-120Z',hc);path('M30-162C66-150 86-120 98-92L120-220H30Z',hd);curve(-70,-128,-40,-164,10,-168,hl,5)}
    else if(p.ten==='ford'){path('M-112-116C-60-128-30-134 40-150C70-150 88-134 100-104L120-230H-120Z',hc);curve(-60,-142,-20,-160,40,-164,hl,5)}
    else{path('M-112-108C-86-120-76-140-66-172C-20-190 40-190 66-170C74-140 86-120 110-108L120-240H-120Z',hc)}});
  oval(-58+fx,-46,16,9,'#ff6a5a66');oval(58+fx,-46,16,9,'#ff6a5a66');
  const ex=37,ey=-78,er=p.kinh?19:17;eyes(fx,ey,er,{gap:ex*2/er,look,shut:shut??blink(t,x*.003+3),c:'#ffffff'});
  for(const d of[-1,1]){const by=ey-(p.kinh?42:32)-(mood>0?mood*10:0),k=mood<0?-mood*9:-3;line(fx+d*(ex-19),by+k,fx+d*(ex+17),by-k*.6,p.ten==='ba'?'#b9b2d6':dark(hc,.15),8)}
  if(p.kinh){for(const d of[-1,1]){dot(fx+d*ex,ey,31,'#ffffff22');ring(fx+d*ex,ey,31,p.kinh,6.5);ring(fx+d*ex,ey,25,'#ffffff55',4,PI*1.1,PI*1.45)}curve(fx-8,ey-4,fx,ey-12,fx+8,ey-4,p.kinh,6);line(-92,ey-6,fx-ex-30,ey-4,p.kinh,5);line(92,ey-6,fx+ex+30,ey-4,p.kinh,5)}
  curve(fx+2,-58,fx+14,-44,fx-1,-42,dark(p.da,.3),5);if(p.ten==='zwicky')path(`M${fx-30}-36Q${fx}-52 ${fx+30}-36Q${fx}-28 ${fx-30}-36Z`,hd);mouth(fx,-26,36,{smile,open:open*.6,c:'#5a1f2a'});
  if(p.ten==='ba'){g.save();fade(.82);path('M-100-122Q0-176 100-122Q122-94 96-88Q0-134-96-88Q-122-94-100-122Z','#26c08c');g.restore();curve(-104,-94,0,-142,104,-94,'#b9ffe0aa',4);Q(()=>{g.moveTo(-99,-124);g.quadraticCurveTo(0,-178,99,-124)});pen(X1,15);Q(()=>{g.moveTo(-99,-127);g.quadraticCurveTo(0,-181,99,-127)});pen(X3,6)}
  if(mu)mu();g.restore();
  if(!taySau)L=arm(-1,lh,kl);Rr=arm(1,rh,kr);if(hold)hold(L,Rr);g.restore();done()}
const ba=(x,y,s,o)=>nguoi(BA,x,y,s,o);
// điểm (X,Y) của khung đổi sang tọa độ riêng của người đứng ở (x,y) cỡ s hướng dir (rot=0)
const rieng2=(x,y,s,X,Y,dir=1)=>[(X-x)/s*dir,(Y-y)/s];
// ==================== 2. SỔ CÁI ====================
// nhìn thẳng từ trên: gốc ở gáy sổ. Trang rộng 700, cao 860. trai/phai(w,h) vẽ trong trang, gốc ở góc trên trái của trang
const TW=700,TH=860;
function dongKe(w,h,o={}){const {c='#7cc7a455',n=13,cot=1}=o;for(let i=1;i<=n;i++)line(34,70+i*(h-110)/n,w-34,70+i*(h-110)/n,c,3);if(cot){line(w*.74,50,w*.74,h-36,'#ff5d5566',3);line(w*.74+8,50,w*.74+8,h-36,'#ff5d5566',3)}}
function soCai(x,y,s=1,o={}){const {rot=0,trai,phai,sangTrai=1,ke=1,nen=G2,day=1}=o;at(x,y,rot,s);
  box(-TW-38+16,-TH/2-30+26,TW*2+76,TH+60,'#04121055',34);box(-TW-38,-TH/2-30,TW*2+76,TH+60,X2,30);box(-TW-38,-TH/2-30,TW*2+76,TH+60-14,X3,30);box(-34,-TH/2-30,68,TH+60,X1);
  for(const a of[-1,1])for(const b of[-1,1]){at(a*(TW+38),b*(TH/2+30),0,a,b);path('M0 0H-104Q-92-22-70-26Q-28-32-26-72Q-22-92 0-104Z',D1);path('M-6-6H-86Q-34-12-12-84Z',D2);dot(-30,-30,8,D4);done()}
  if(day)for(let i=3;i>0;i--)for(const a of[-1,1])box(a<0?-TW-i*7:0,-TH/2+i*3,TW+i*7,TH,i%2?G0:G1,10);
  for(const a of[-1,1]){g.save();g.translate(a<0?-TW:0,-TH/2);box(0,0,TW,TH,nen,a<0?[14,4,4,14]:[4,14,14,4]);clip(()=>g.rect(0,0,TW,TH),()=>{box(0,0,TW,TH,a<0?hgrad(0,TW,'#ffffff00',[.8,'#b88f4a00'],[1,'#9a713a66']):hgrad(0,TW,'#9a713a66',[.2,'#b88f4a00'],'#ffffff00'));if(ke)dongKe(TW,TH);const f=a<0?trai:phai;if(f)f(TW,TH)});g.restore()}
  box(-3,-TH/2,6,TH,'#7a552c88');done()}
// sổ nằm nghiêng nhìn từ phía trước (hình thang): gốc giữa mép dưới. Trả về hàm chiếu (u -1..1, v 0..1 từ trước ra sau)
function soNam(x,y,s=1,o={}){const {w=860,sau=640,cao=330,lech=0,cong=26}=o,P2=(u,v,h=0)=>[x+s*(u*lerp(w,sau,v)),y+s*(-cao*v-h-cong*sin(min(1,abs(u))*PI)*(1-v*.3)+lech*u)];
  const mep=(k,c)=>{poly([P2(-1.03,-.04,-k),P2(1.03,-.04,-k),P2(1.03,1.03,-k),P2(-1.03,1.03,-k)],c)};mep(34*s,'#04121066');mep(22,X1);mep(14,X3);
  for(let i=4;i>=0;i--){Q(()=>{for(let k=-24;k<=24;k++){const q=P2(k/24,0,-i*3);k===-24?g.moveTo(q[0],q[1]):g.lineTo(q[0],q[1])}for(let k=24;k>=-24;k--){const q=P2(k/24,1,-i*2);g.lineTo(q[0],q[1])}g.closePath()});fill(i?(i%2?G0:G1):G2)}
  for(let j=1;j<9;j++)for(const a of[-1,1])duong(Array.from({length:9},(_,k)=>P2(a*(.07+k*.108),j/9)),'#7cc7a477',2.5);
  for(const a of[-1,1])duong([P2(a*.72,.03),P2(a*.72,.97)],'#ff5d5577',3);poly([P2(-.05,0),P2(0,0),P2(.05,0),P2(.04,1),P2(0,1),P2(-.04,1)],'#a77b4455');return P2}
// ==================== 3. CON DẤU ====================
// gốc ở mặt cao su. nhan = độ lún 0..1
function conDau(x,y,s=1,o={}){const {rot=0,go='#c0532f',mat=1}=o;at(x,y,rot,s);const gd=dark(go,.28),gl=lite(go,.3);
  path('M-52-196C-46-250-40-286-54-330H54C40-286 46-250 52-196Z',go);path('M12-196V-330H54C40-286 46-250 52-196Z',gd);path('M-40-200C-34-250-30-286-40-326H-28C-20-286-24-250-26-200Z',gl);
  oval(0,-390,92,86,gd);oval(-5,-395,86,79,go);oval(-34,-428,28,17,gl,-.5);dot(-58,-398,6,'#fff');box(-66,-336,132,22,D1,10);box(-66,-338,132,14,D3,7);
  path('M-150-96C-140-168-90-196-52-200H52C90-196 140-168 150-96Z',go);path('M40-200H52C90-196 140-168 150-96H70C70-150 60-180 40-200Z',gd);curve(-128,-112,-116,-164,-62,-184,gl,9);
  box(-166,-104,332,52,D1,14);box(-166,-106,332,34,D2,12);box(-150,-101,190,9,D4,5);for(const d of[-1,1]){dot(d*142,-80,10,D0);line(d*142-5,-84,d*142+5,-76,D3,3)}
  box(-156,-54,312,42,'#3a2140',8);box(-156,-54,312,14,'#56325c',8);if(mat)box(-148,-14,296,14,SH,4);done()}
// dấu đã đóng: 'dat' = tích xanh, 'trong' = ô vuông tím
function dauMuc(x,y,s,rot,kieu='dat',p=1){if(p<=0)return;at(x,y,rot,s*lerp(1.5,1,outCubic(p)));fade(p*2);const c=kieu==='dat'?'#1a9d6c':T3;ring(0,0,130,c,13);ring(0,0,106,c,5);if(kieu==='dat')duong([[-56,2],[-14,46],[62,-46]],c,28);else{g.setLineDash([24,16]);Q(()=>g.rect(-48,-48,96,96));pen(c,14);g.setLineDash([])}for(let i=0;i<14;i++){const a=rand(i+4)*TAU,r=118*sqrt(rand(i+9));dot(cos(a)*r,sin(a)*r,4+5*rand(i),G2)}done()}
// ==================== 4. KHỐI TỐI: phần nặng mà không phát sáng ====================
// các lớp tím lồng nhau có đường đồng mức nét đứt; không mặt mũi, không tự sáng
function khoiToi(x,y,rx,ry=rx,o={}){const {t=T,a=1,seed=2,n=5,vien=1,c=[T1,T2,T3]}=o;if(a<=0||rx<=0)return;at(x,y,o.rot||0,1,ry/rx);for(let i=0;i<n;i++){const k=1-i/n,r=rx*(k*.94+.06);g.save();fade(a*(.16+.13*i));smoothPts(blobPts(0,0,r,{seed:seed+i*1.7,amp:.03+.012*i,t,sp:.18,n:14}));fill(i<2?c[2]:i<4?c[1]:c[0]);g.restore();
    if(vien&&i<n-1){g.save();fade(a*(.75-.12*i));g.setLineDash([rx*.05+8,rx*.035+8]);g.lineDashOffset=-t*18*(i%2?1:-1);smoothPts(blobPts(0,0,r,{seed:seed+i*1.7,amp:.03+.012*i,t,sp:.18,n:14}));pen(i?T4:T5,max(2.5,rx*.007));g.setLineDash([]);g.restore()}}
  g.save();fade(a*.6);for(let i=0;i<22;i++){const b=rand(seed+i)*TAU+t*.05*(i%2?1:-1),r=rx*(.2+.75*sqrt(rand(seed+i*3)));oval(cos(b)*r,sin(b)*r,rx*.018+3,3,T4,b+1.57)}g.restore();done()}
// lòng ô: khoảng sâu nhìn vào thấy tím chồng tím
function longO(x,y,w,h,o={}){const {t=T,r=14,a=1,sau=1}=o;if(w<=2||h<=2)return;g.save();fade(a);clip(()=>g.roundRect(x,y,w,h,r),()=>{box(x,y,w,h,T0);const cx=x+w/2,cy=y+h/2;for(let i=0;i<6;i++){const k=1-i/6.6,q=.5+.5*sin(t*.6+i);g.save();g.translate(cx+(8*sin(t*.4+i))*i*.4,cy+(6*cos(t*.33+i))*i*.4);box(-w*k/2,-h*k/2,w*k,h*k,mix(T3,T0,(i+.4)/6),r*2);g.setLineDash([22,16]);g.lineDashOffset=t*14*(i%2?1:-1);Q(()=>g.roundRect(-w*k/2,-h*k/2,w*k,h*k,r*2));pen(alpha(T4,.5-.07*i),3);g.setLineDash([]);g.restore()}
    for(let i=0;i<26;i++){const k=frac(rand(i)+t*.03*(1+rand(i*3))),b=rand(i*7)*TAU,q=max(w,h)*.62*(1-k)**1.4;oval(cx+cos(b)*q*w/max(w,h),cy+sin(b)*q*h/max(w,h),2+9*(1-k),2+1.6*(1-k),alpha(T5,.5*(1-k)+.1),b)}
    box(x,y,w,min(h,26),'#05021a88');box(x,y,min(w,20),h,'#05021a66')});g.restore()}
function oTrong(x,y,w,h,o={}){const {t=T,p=1,lw=9,c=T4}=o;longO(x,y,w,h,o);g.save();fade(o.a??1);g.setLineDash([34,22]);g.lineDashOffset=-t*26;Q(()=>g.roundRect(x,y,w,h,14));pen(T0,lw+7);Q(()=>g.roundRect(x,y,w,h,14));pen(c,lw);g.setLineDash([]);g.restore()}
// ==================== 5. THIÊN HÀ ====================
const MAU_TH={tim:['#2a0f5e','#7a2fb8','#f0559f','#ffb3c8','#fff3d8'],vang:['#5a1b46','#c8443f','#ff8f3a','#ffd16a','#fff6d2'],lam:['#0d2a6b','#1f64d0','#39b6f2','#a8ecff','#ffffff'],ngoc:['#0a3b52','#0f8f8c','#3fd6a6','#c9ffd9','#fffbe0'],do_:['#4a0f3a','#a11f4e','#f0574a','#ffb07a','#fff0d0']};
function veThienHa(N,mau,seed,kieu){const c=MAU_TH[mau],R=N/2*.96;g.translate(N/2,N/2);
  if(kieu==='bau'){for(let i=0;i<9;i++)oval(0,0,R*(1-i*.1),R*(1-i*.1)*.72,alpha(c[min(4,1+floor(i/2.2))],.2+.09*i));for(let i=0;i<150;i++){const a=rand(seed+i)*TAU,r=R*pow(rand(seed+i*3),1.2);dot(cos(a)*r,sin(a)*r*.72,1.5+3*rand(i*5),c[3+i%2])}return}
  dot(0,0,R,rgrad(0,0,0,R,alpha(c[2],.75),[.35,alpha(c[1],.62)],[.75,alpha(c[0],.55)],[1,alpha(c[0],0)]));const na=kieu==='thanh'?2:kieu==='nhieu'?4:2,b=kieu==='nhieu'?2.6:3.3,r0=kieu==='thanh'?.27:.13;
  const xo=(a0,r)=>a0+b*Math.log(r/r0)/1.55,band=(a0,wd,cl,o0,o1,sd)=>{const L=[],Z=[];for(let i=0;i<=60;i++){const k=i/60,r=lerp(r0,.985,pow(k,.85)),a=xo(a0,r)+.05*sin(k*17+sd),w=wd*(.35+.9*sin(min(1,k*1.05)*PI)**.7)*(1+.28*sin(k*31+sd*2));L.push([cos(a)*(r+w*.5)*R,sin(a)*(r+w*.5)*R]);Z.unshift([cos(a)*max(.02,r-w*.5)*R,sin(a)*max(.02,r-w*.5)*R])}g.save();fade(o0);Q(()=>[...L,...Z].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])));fill(cl);g.restore()};
  for(let j=0;j<na*2;j++)band(seed+j*PI/na+(j%2?.42:0),j%2?.075:.17,j%2?dark(c[0],.35):c[1],j%2?.8:.85,0,j);
  for(let j=0;j<na;j++){band(seed+j*TAU/na-.06,.105,c[2],.9,0,j+3);band(seed+j*TAU/na-.1,.05,c[3],.9,0,j+5);band(seed+j*TAU/na-.12,.016,c[4],.9,0,j+7)}
  for(let i=0;i<520;i++){const j=i%na,k=pow(rand(seed+i*1.7),.8),r=lerp(r0,1,k),a=xo(seed+j*TAU/na,r)+(rand(seed+i*3.3)-.5)*(i%3?.75:2.2);g.save();fade(.45+.55*rand(i));dot(cos(a)*r*R*.97,sin(a)*r*R*.97,(1+3.2*pow(rand(i*7),3))*N/900,c[i%5===0?2:3+i%2]);g.restore()}
  for(let i=0;i<30;i++){const j=i%na,r=lerp(.26,.93,rand(seed+i*5)),a=xo(seed+j*TAU/na-.06,r)+(rand(i)-.5)*.13;dot(cos(a)*r*R,sin(a)*r*R,(7+9*rand(i*3))*N/900,alpha(c[2],.65));dot(cos(a)*r*R,sin(a)*r*R,(3+4*rand(i*3))*N/900,c[4])}
  if(kieu==='thanh'){at(0,0,seed);oval(0,0,R*.3,R*.075,c[2]);oval(0,0,R*.27,R*.045,c[3]);done()}
  dot(0,0,R*.24,rgrad(0,0,0,R*.24,c[4],[.4,alpha(c[3],.9)],alpha(c[2],0)));dot(0,0,R*.075,c[4])}
function thienHa(x,y,R,o={}){const {tilt=.42,rot=-.35,spin=T*.08,mau='tim',seed=1,kieu='xoan',N=R>330?1400:R>120?700:260,hao=.5,a=1}=o,c=MAU_TH[mau];if(R<=0||a<=0)return;at(x,y,rot);if(a<1)fade(a);if(hao){g.save();g.scale(1,max(.4,tilt));glow(0,0,R*1.35,c[2],hao*.55);g.restore()}
  g.save();g.scale(1,tilt);g.rotate(spin);g.drawImage(layer('th-'+mau+seed+kieu+N,N,N,()=>veThienHa(N,mau,seed,kieu)),-R,-R,2*R,2*R);g.restore();
  if(kieu!=='bau'){const q=max(.5,1-tilt*.5);oval(0,0,R*.19,R*.19*max(tilt,.62),rgrad(0,0,0,R*.19,c[4],[.45,alpha(c[3],.85)],alpha(c[2],0)))}done()}
// điểm trên đĩa thiên hà: r theo R, góc f → tọa độ khung
const trenDia=(x,y,R,tilt,rot,r,f)=>{const a=cos(f)*r*R,b=sin(f)*r*R*tilt;return[x+a*cos(rot)-b*sin(rot),y+a*sin(rot)+b*cos(rot)]};
// ==================== 6. HÓA ĐƠN, CÂN, QUẢ TẠ ====================
function hoaDon(x,y,s=1,o={}){const {rot=0,dai=230,rong=130,p=1,dong=5,tong=1,cuon=0,c=G3}=o,h=dai*p;if(h<4)return;at(x,y,rot,s);const n=8,z=rong/n,ve=(dx,dy,f)=>{Q(()=>{g.moveTo(dx,dy);g.lineTo(rong+dx,dy);g.quadraticCurveTo(rong+dx+cuon,dy+h*.5,rong+dx,dy+h);for(let i=0;i<n;i++){g.lineTo(rong-(i+.5)*z+dx,dy+h-13);g.lineTo(rong-(i+1)*z+dx,dy+h)}g.quadraticCurveTo(dx+cuon,dy+h*.5,dx,dy)});fill(f)};
  g.translate(-rong/2,0);ve(8,10,'#06101a44');ve(0,0,c);clip(()=>g.rect(-20,0,rong+40,h-14),()=>{for(let i=0;i<dong;i++){const yy=30+i*(dai-86)/dong;box(16,yy,rong*(.32+.2*rand(i+2)),8,'#8a94a8',4);box(rong-40,yy,24,8,'#8a94a8',4)}line(14,dai-52,rong-14,dai-52,'#c9ccd6',3);if(tong){box(16,dai-42,rong*.4,13,SH,5);box(rong-48,dai-42,32,13,SH,5)}});done()}
// cân bàn mặt đồng hồ. gốc ở giữa bàn cân; mặt đồng hồ ở dưới. kim = góc 0..1 (cả vòng)
function canLon(x,y,s=1,o={}){const {kim=0,rung=0,c=X3,mat=G3,o2,lun=0}=o;at(x,y,0,s);softShadow(0,392,330,34,.45);
  path('M-150 60H150L236 372Q240 392 218 392H-218Q-240 392-236 372Z',dark(c,.3));path('M-150 60H60L96 392H-218Q-240 392-236 372Z',c);path('M-150 60H-120L-190 392H-218Q-240 392-236 372Z',lite(c,.25));box(-244,372,488,28,dark(c,.5),12);box(-34,20+lun,68,60,D1,8);box(-34,20+lun,26,60,D3,8);
  dot(0,214,152,dark(c,.45));dot(0,210,146,D1);dot(-4,206,140,D2);dot(0,210,124,mat);for(let i=0;i<24;i++){const a=i/24*TAU-PI/2,r=i%4?108:98;line(cos(a)*r,210+sin(a)*r,cos(a)*116,210+sin(a)*116,i%4?'#8a94a8':MUC,i%4?4:7)}if(o2)o2();
  const a=kim*TAU-PI/2+rung*sin(T*38)*.03;line(-cos(a)*26,210-sin(a)*26,cos(a)*94,210+sin(a)*94,SH2,10);line(0,210,cos(a)*94,210+sin(a)*94,SH,6);dot(0,210,15,MUC);dot(-4,206,5,'#fff');g.save();fade(.3);ring(0,210,104,'#ffffff',12,PI*1.08,PI*1.42);g.restore();
  g.save();g.translate(0,lun);box(-290,-2,580,34,D1,16);box(-290,-6,580,24,D2,12);box(-270,-3,340,7,D4,4);g.restore();done()}
// quả tạ tròn có quai. rong = 0..1 độ rỗng (chỉ còn nét đứt tím)
function qta(x,y,s=1,o={}){const {c=D2,rong=0,rot=0}=o;at(x,y,rot,s);if(rong<1){g.save();fade(1-rong);ring(0,-118,30,dark(c,.35),17,PI*.95,PI*2.05);path('M-38-104H38L48-84C92-70 96-34 88-8Q84 0 74 0H-74Q-84 0-88-8C-96-34-92-70-48-84Z',c);path('M14-104H38L48-84C92-70 96-34 88-8Q84 0 74 0H30C60-30 50-80 14-104Z',dark(c,.24));curve(-70,-30,-70,-66,-40,-76,lite(c,.55),9);box(-46,-106,92,13,dark(c,.35),6);g.restore()}
  if(rong>0){g.save();fade(rong);const d='M-38-104H38L48-84C92-70 96-34 88-8Q84 0 74 0H-74Q-84 0-88-8C-96-34-92-70-48-84Z';path(d,alpha(T2,.75));g.setLineDash([16,11]);g.lineDashOffset=-T*20;path(d,T5,6);ring(0,-118,30,T5,6,PI*.95,PI*2.05);g.setLineDash([]);g.restore()}done()}
// ==================== 7. PHÒNG KIỂM TOÁN ĐÊM GIAO THỪA ====================
function phao(x,y,t,o={}){const {r=150,c='#ffd667',c2='#ff7aa8',n=18,dur=1.7}=o;if(t<0||t>dur+.6)return;if(t<.5){const k=t/.5;line(x,y+300*(1-k)+40,x,y+300*(1-k),alpha(c,.8),4);return}const k=(t-.5)/dur;if(k>1)return;const R=r*outCubic(k);glow(x,y,R*1.2,c,.35*(1-k));for(let i=0;i<n;i++){const a=i/n*TAU,q=[x+cos(a)*R,y+sin(a)*R+60*k*k],z=[x+cos(a)*R*.72,y+sin(a)*R*.72+40*k*k];g.save();fade((1-k)*1.4);line(z[0],z[1],q[0],q[1],i%2?c:c2,5*(1-k)+1);dot(q[0],q[1],6*(1-k)+1.5,D4);g.restore()}}
function gaySo(x,y,w,h,c,i){box(x,y-h,w,h,c,3);box(x+w*.7,y-h,w*.3,h,dark(c,.22),3);box(x,y-h+16,w,8,D2);box(x,y-28,w,8,D2);if(i%3===0)box(x+w*.2,y-h*.62,w*.6,h*.2,G2,2)}
function keSo(x,y,w,rows,o={}){const {h=170,seed=1,c=['#a8353f','#1c7062','#2e4f9e','#c46a24','#5a2f7c','#0f5a6b']}=o;box(x-16,y-rows*h-16,w+32,rows*h+32,'#5a2a22',8);box(x,y-rows*h,w,rows*h,'#2a1220');for(let r=0;r<rows;r++){const yy=y-r*h-16;let q=x+8,i=0;while(q<x+w-30){const sw=24+22*rand(seed+r*17+i),sh=h*(.6+.2*rand(seed+r*7+i*3));if(q+sw>x+w-6)break;if(rand(seed+r*5+i*11)>.1)gaySo(q,yy,sw,sh,c[floor(rand(seed+r*3+i*5)*6)],i);q+=sw+2;i++}box(x-8,yy,w+16,16,'#8a4430');box(x-8,yy,w+16,5,'#b8653f')}}
const CS={x:1040,y:60,w:700,h:690};                    // ô cửa sổ vòm
const vom=(m=0)=>{const {x,y,w,h}=CS;g.moveTo(x-m,y+h+m);g.lineTo(x-m,y+w/2);g.arc(x+w/2,y+w/2,w/2+m,PI,TAU);g.lineTo(x+w+m,y+h+m);g.closePath()};
function phong(o={}){const {t=T,phaoHoa=0,ngoai}=o;box(-700,-500,720,2200,X1);box(1900,-500,700,2200,X1);box(-700,-500,3300,520,X1);
  stamp('vp-troi',CS.x-10,CS.y-10,CS.w+20,CS.h+20,()=>{g.translate(-CS.x+10,-CS.y+10);box(CS.x-10,CS.y-10,CS.w+20,CS.h+20,vgrad(60,760,'#141a52','#4b2a86',[.75,'#b8447f'],'#ff8a5e'));for(let i=0;i<60;i++)dot(CS.x+rand(i)*CS.w,CS.y+rand(i*3)*380,1+2*rand(i*5),'#ffffffaa');dot(CS.x+170,CS.y+210,52,'#fff0cf');dot(CS.x+190,CS.y+198,44,'#4a2f86');g.save();g.beginPath();g.rect(CS.x-10,0,CS.w+20,800);g.clip();city(760,{c:'#5a3292',n:15,h:300,seed:4,lit:.3,t:0});city(770,{c:'#2c1c62',n:12,h:210,seed:9,lit:.6,t:0});g.restore()});
  clip(()=>vom(),()=>{if(phaoHoa)for(let i=0;i<phaoHoa;i++){const k=t*.55+i*.61;phao(CS.x+90+rand(i*3+floor(k))*520,CS.y+130+rand(i*7+floor(k))*220,frac(k)/.55*1.0,{r:90+70*rand(i+floor(k)),c:[D3,'#7fe8ff','#ff8fb8'][(i+max(0,floor(k)))%3],c2:['#ff8fb8','#ffffff',D3][(i+max(0,floor(k)))%3]})}if(ngoai)ngoai();for(let i=0;i<26;i++){const k=frac(rand(i)+t*.05*(.6+rand(i*3)));g.save();fade(.7);dot(CS.x+frac(rand(i*7)+.03*sin(t+i))*CS.w,CS.y+k*CS.h,3+2.5*rand(i*5),'#ffffff');g.restore()}});
  stamp('vp-tuong',0,0,W,H,()=>{g.save();Q(()=>{g.rect(0,0,W,H);vom()});g.fillStyle=lgrad(0,0,1920,1080,X1,X2,X1);g.fill('evenodd');g.restore();
    for(const [a,b] of[[640,330],[1800,240]]){Q(()=>g.roundRect(a,70,b,650,20));pen(X3,8);Q(()=>g.roundRect(a+22,92,b-44,606,12));pen(X0,5)}
    Q(()=>vom(26));pen(D0,34);Q(()=>vom(22));pen(D1,22);Q(()=>vom(18));pen(D3,7);const cx=CS.x+CS.w/2;for(const d of[-1,0,1])line(cx+d*175,CS.y+(d?47:0),cx+d*175,CS.y+CS.h,D1,12);line(CS.x,CS.y+CS.w/2,CS.x+CS.w,CS.y+CS.w/2,D1,12);line(CS.x,CS.y+540,CS.x+CS.w,CS.y+540,D1,12);box(CS.x-60,CS.y+CS.h+4,CS.w+120,30,D1,6);box(CS.x-60,CS.y+CS.h+4,CS.w+120,11,D3,5);
    keSo(40,770,520,4,{seed:3});box(0,800,W,300,X0);box(0,790,W,16,D1);box(0,790,W,6,D3);for(let i=0;i<9;i++){box(i*220+20,836,180,260,X1,8);Q(()=>g.roundRect(i*220+36,852,148,240,6));pen(X2,5)}});
  g.save();g.globalCompositeOperation='screen';fade(.16+.02*sin(t));poly([[CS.x+60,CS.y+80],[CS.x+CS.w-60,CS.y+80],[CS.x+300,1080],[CS.x-620,1080]],'#ff9a7a');g.restore()}
function denTran(x,y,s=1,o={}){const {day=400,lac=0,sang=1}=o;at(x,y-day,lac);line(0,0,0,day,D0,7);at(0,day,0,s);if(sang){glow(0,30,330,'#ffe58a',.42*sang);g.save();fade(.13*sang);poly([[-100,20],[100,20],[420,760],[-420,760]],vgrad(0,760,'#fff0b0','#fff0b000'));g.restore()}path('M-120 24Q-104-62-26-74H26Q104-62 120 24Z','#179a70');path('M20-74H26Q104-62 120 24H60Q56-40 20-74Z','#0d6a4e');curve(-92,4,-78,-44,-30,-56,'#9ff2cf',9);box(-126,18,252,13,D2,6);box(-28,-92,56,22,D1,6);oval(0,34,34,16,sang?'#fff8d0':'#6a6048');done();done()}
// bàn gỗ gụ nhìn ngang, mặt bàn ở y
function banGo(x0,x1,y,o={}){const {c='#9c3f33',h=400}=o,d=dark(c,.3);box(x0,y+10,x1-x0,h,d);for(let i=0;i*260<x1-x0;i++){box(x0+i*260+26,y+64,208,h,dark(c,.42),10);Q(()=>g.roundRect(x0+i*260+44,y+84,172,h,8));pen(d,6)}box(x0-20,y-14,x1-x0+40,42,dark(c,.12),12);box(x0-20,y-18,x1-x0+40,28,c,12);box(x0,y-15,x1-x0,7,lite(c,.35),4);box(x0-20,y+30,x1-x0+40,9,D1)}
// mặt bàn nhìn từ trên
function matBan(o={}){const {c='#8f3a30'}=o;stamp('matban'+c,0,0,W,H,()=>{box(0,0,W,H,c);for(let i=0;i<7;i++){box(0,i*160,W,157,i%2?dark(c,.07):lite(c,.04));for(let k=0;k<5;k++){const y=i*160+14+k*30,a=rand(i*5+k);Q(()=>{g.moveTo(0,y);for(let q=0;q<=12;q++)g.lineTo(q*160,y+9*sin(q*.8+a*9+i))});pen(dark(c,.14),3+3*a)}}dot(700,300,1300,rgrad(700,300,100,1300,'#ffcf8a55','#2a081c66'))})}
function tachCaPhe(x,y,s=1,o={}){at(x,y,o.rot||0,s);softShadow(10,14,130,120,.4);dot(0,0,120,'#fff6e2');dot(0,0,104,'#eedcb8');ring(0,0,112,SH,5);line(66,-66,112,-112,'#fff6e2',26);dot(0,0,78,'#ffffff');dot(0,0,66,'#4a2418');dot(-6,-6,56,'#6b3520');curve(-34,-10,-6,-40,24,-20,'#a8683c',7);done()}
// bút máy: ngòi ở gốc, thân chỉ lên theo góc rot
function butMay(x,y,s=1,rot=.6,o={}){const {c=SH}=o;at(x,y,rot,s);poly([[0,0],[-13,-54],[13,-54]],D2);line(0,-4,0,-40,D0,3);dot(0,-42,4,D0);path('M-13-52H13L20-92H-20Z','#22304a');box(-24,-330,48,240,c,[20,20,4,4]);box(8,-330,16,240,dark(c,.25),[0,20,4,0]);box(-17,-316,8,190,lite(c,.5),4);box(-25,-116,50,16,D2,3);box(14,-318,9,120,D3,4);done()}
function buiGiay(t,o={}){const {n=16,x=960,y=700,r=900,seed=3,c=[G2,G1,G3]}=o;if(t<0||t>4)return;for(let i=0;i<n;i++){const a=-PI*(.08+.84*rand(seed+i)),v=r*(.5+.7*rand(seed+i*3)),k=1-exp(-t*1.8),px=x+cos(a)*v*k+40*sin(t*2+i),py=y+sin(a)*v*k+150*t*t*.5+60*t;at(px,py,t*(2+3*rand(i))*(i%2?1:-1),1,abs(cos(t*4+i))*.8+.2);box(-34,-24,68,48,c[i%3],4);box(-22,-10,44,5,'#8a94a8',2);box(-22,4,30,5,'#8a94a8',2);done()}}

// ==== src/02-bong-dat.js
// BÓNG DÁNG (người có thật chỉ vẽ bóng, không vẽ mặt) và nền ngoài vũ trụ dùng lại
// cùng hệ tọa độ với nguoi(): hông ở gốc, vai (±78,-164), đầu quanh y=-300
const VIEN={r:'#ffc27a',f:'#ff9a6a',z:'#ff9fd0',m:'#9ff0ff'};
function dang(kieu,x,y,s=1,o={}){const {c='#170d33',rim=VIEN[kieu]||'#ffc27a',dir=1,rot=0,lh=[-120,-20],rh=[120,-20],chan=0,hold,rx=-8,ry=-5,t=T,nghieng=0}=o;let L,R;at(x,y,rot,s*dir,s);g.save();g.rotate(nghieng);
  const ve=k=>{if(chan)for(const d of[-1,1]){limb(d*34,-10,d*42,164,90,90,-1,k,54);path(`M${d*42-26} 178V160Q${d*42-10} 146 ${d*42+14} 150Q${d*42+46} 158 ${d*42+50} 178Z`,k)}
    path('M-60-192C-104-184-112-124-108-60C-106-8-96 12-92 30H92C96 12 106-8 108-60C112-124 104-184 60-192Q0-212-60-192Z',k);L=limb(-74,-156,lh[0],lh[1],118,118,1,k,44);dot(L[0],L[1],22,k);R=limb(74,-156,rh[0],rh[1],118,118,-1,k,44);dot(R[0],R[1],22,k);
    box(-24,-236,48,60,k,14);oval(0,-300,90,94,k);const h=3*sin(t*1.3);
    if(kieu==='r'){oval(0,-316,108,96,k);dot(-90,-262+h*.4,34,k);dot(90,-262-h*.4,34,k);path('M-60 10H60L112 178H-112Z',k)}
    else if(kieu==='f'){path('M-96-318C-92-410 40-424 84-380C104-360 100-330 92-306Z',k)}
    else if(kieu==='z'){path('M-124-352Q0-392 124-352Q132-336 118-332Q0-362-118-332Q-132-336-124-352Z',k);path('M-84-350C-84-440-40-452 0-436C40-452 84-440 84-350Z',k)}
    else{for(let i=0;i<9;i++){const a=PI+i/8*PI;dot(cos(a)*78,-326+sin(a)*66,34,k)}}};
  g.save();g.translate(rx*dir,ry);ve(rim);g.restore();ve(c);if(hold)hold(L,R);g.restore();done()}
// mặt tiểu hành tinh / mặt trăng ở mép dưới, y = đỉnh cong
function matDa(y,c,o={}){const {cx=960,rx=1700,ry=700,seed=3,ho=1}=o;oval(cx,y+ry,rx,ry,dark(c,.18));clip(()=>g.ellipse(cx,y+ry,rx,ry,0,0,TAU),()=>{oval(cx-60,y+ry+46,rx,ry,c);if(ho)for(let i=0;i<13;i++){const x=cx+(rand(seed+i)-.5)*2100,d=60+rand(seed+i*3)*260,r=30+70*rand(seed+i*5),yy=y+d+pow((x-cx)/rx,2)*ry*.55;oval(x,yy,r*1.5,r*.42,dark(c,.28));oval(x+5,yy+r*.1,r*1.25,r*.3,dark(c,.14));Q(()=>g.ellipse(x,yy,r*1.5,r*.42,0,.2,PI-.2));pen(lite(c,.22),5)}});Q(()=>g.ellipse(cx,y+ry,rx,ry,0,PI*1.12,PI*1.88));pen(lite(c,.35),9)}
// đá trôi tiền cảnh: vài khối lớn ở mép khung, trôi chậm
function daTroi(t,o={}){const {c='#2a1c4e',n=4,seed=1,v=26}=o;for(let i=0;i<n;i++){const x=frac(rand(seed+i*3)+t*v*(.6+rand(i))/2600)*2600-340,y=i%2?1010+60*rand(i+seed):60+50*rand(i+seed);rock(x,y,80+90*rand(seed+i*7),{c,seed:seed+i,rot:t*.15*(i%2?1:-1)+i})}}
// một hạt nguyên tử vàng có mặt
function hatVang(x,y,r,o={}){const {c='#ffc83a',mat=1,look=[0,0],mood=0,smile=.6,open=0}=o;glow(x,y,r*2,c,.35);dot(x,y,r,dark(c,.28));dot(x-r*.06,y-r*.08,r*.92,c);oval(x-r*.36,y-r*.5,r*.26,r*.14,'#fff6cf',-.6);if(mat&&r>16){eyes(x,y-r*.08,r*.24,{gap:2.6,look,mood});mouth(x,y+r*.38,r*.5,{smile,open})}}
// mũ hầm mỏ có đèn, đội lên đầu ba() (gọi trong mu)
function muHam(y=0,sang=true){g.save();g.translate(0,y);path('M-126-116C-134-338 134-338 126-116Z','#ffb52e');path('M20-280C100-268 128-200 126-116H66C80-190 60-250 20-280Z','#d98a1a');curve(-92,-150,-88,-220,-44,-256,'#ffe39a',11);box(-140,-128,280,26,'#ffcf5a',13);box(-24,-284,48,160,'#ffd667',14);box(-34,-196,68,56,'#5a3a1a',12);dot(0,-168,25,'#fff6cf');if(sang)glow(0,-168,150,'#fff3c0',.9);g.restore()}

// ==== src/10-dem-khoa-so.js
// CHƯƠNG 1: đêm khóa sổ (cảnh 1–7)
KZ.enter({'hai-cot':{type:'zoom',x:960,y:800,len:.6},'o-trong':{type:'push',dir:'up',len:.5},'dem-anh-sang':{type:'iris',x:960,y:500,len:.55},'can-bang-toc-do':{type:'wipe',dir:'left',len:.55}});
// mặt bàn gụ nhìn xiên, mép xa ở y
function banXien(y,c='#8f3a30'){box(-400,y,W+800,900,vgrad(y,1200,dark(c,.25),c));for(let i=-9;i<=9;i++)line(960+i*150,y,960+i*430,1300,dark(c,.22),4);box(-400,y-8,W+800,14,lite(c,.25));box(-400,y+4,W+800,8,dark(c,.45))}
function kinhSoi(x,y,r,rot,ve,o={}){at(x,y);at(0,0,rot);box(r*.98,-r*.15,r*1.25,r*.3,D0,r*.12);box(r*1.05,-r*.15,r*1.15,r*.11,'#c0532f',r*.05);box(r*.92,-r*.11,r*.24,r*.22,D3,4);done();if(ve)clip(()=>g.arc(0,0,r,0,TAU),ve);else dot(0,0,r,'#cfeeff44');ring(0,0,r,D1,r*.15);ring(0,0,r+r*.02,D3,r*.07);g.save();fade(.5);ring(0,0,r*.8,'#ffffff',r*.07,PI*1.05,PI*1.4);g.restore();done()}
function cap(x,y,s,mo){at(x,y,0,s);const c='#a2542b';if(mo>0){at(0,-150,0,1,lerp(.05,1,mo));box(-190,-150,380,160,dark(c,.35),18);box(-172,-134,344,140,SH2,10);done()}box(-200,-150,400,160,c,18);box(-200,-150,400,26,lite(c,.22),12);box(60,-150,140,160,dark(c,.16),18);for(const d of[-1,1]){box(d*120-20,-132,40,46,D2,7);dot(d*120,-108,7,D0)}box(-56,-120,112,16,dark(c,.4),6);done()}
function dongHo(x,y,r,gio,o={}){dot(x+6,y+10,r*1.16,'#04121055');dot(x,y,r*1.14,D1);dot(x-2,y-3,r*1.08,D2);dot(x,y,r*.94,G3);for(let i=0;i<12;i++){const a=i/12*TAU;line(x+cos(a)*r*.74,y+sin(a)*r*.74,x+cos(a)*r*.86,y+sin(a)*r*.86,i%3?'#8a94a8':MUC,i%3?r*.04:r*.07)}if(o.vung)poly([[x,y],...Array.from({length:25},(_,i)=>{const a=lerp(gio/12*TAU,TAU,i/24)-PI/2;return[x+cos(a)*r*.7,y+sin(a)*r*.7]})],alpha(SH,.35*o.vung));const h=gio/12*TAU-PI/2,m=frac(gio)*TAU-PI/2;line(x,y,x+cos(h)*r*.48,y+sin(h)*r*.48,MUC,r*.1);line(x,y,x+cos(m)*r*.74,y+sin(m)*r*.74,MUC,r*.065);dot(x,y,r*.09,SH)}
function dauKhac(x,y,s,p,q){at(x,y,.0,s*outBack(p));for(const d of[-1,1]){box(-104,d*36-19,208,44,D0,12);box(-104,d*36-24,208,42,D2,12);box(-96,d*36-20,192,9,D4,5)}if(q>0){at(0,0,-1.05);const L=300*outCubic(q);box(-150,-17,L,44,'#5c0f22',12);box(-150,-22,L,42,SH,12);done()}done()}
// đồ vật nhỏ của vũ trụ nhìn thấy được
function doVat(k,x,y,s,t){at(x,y,0,s);if(k===0)sun(0,0,70,{t});else if(k===1)earth(0,0,58,{spin:t*.05});else if(k===2)thienHa(0,0,120,{mau:'tim',seed:2,spin:t*.4});else if(k===3){cloud(0,20,.62,'#ff8fb8',{b:'#b0467f'});for(let i=0;i<5;i++)spark(-60+i*30,8-18*(i%2),12,D4)}else if(k===4){sphere(0,0,56,'#e7a15c',{draw:r=>{for(let i=0;i<4;i++)box(-r,-34+i*20,2*r,8,i%2?'#c9713c':'#ffd09a')}});g.save();g.rotate(-.35);Q(()=>g.ellipse(0,0,104,24,0,.35,PI-.35));pen('#ffe0a8',12);g.restore()}else for(let i=0;i<9;i++)spark(-50+50*(i%3)+8*sin(i),-46+46*floor(i/3),15+8*rand(i),[D4,'#a8ecff','#ffb3c8'][i%3]);done()}
KZ.film({
'dung-dau'(s){const va=.3,roi=clamp(s.t/va),ha=s.t-va,rung=ha>0?exp(-ha*4)*26:0,k=lerp(1.3,1,inOut((s.t-s.at('last night')+.2)/1.5)),ng=s.on("universe's accounts",1.3,.2,outBack);
  const [sx,sy]=shake(rung,s.t);camera(960+sx,lerp(560,540,(1.3-k)/.3)+sy,k);phong({phaoHoa:3,t:s.t});denTran(330,250,1,{lac:.05*sin(s.t*1.4),day:360});banXien(720);
  const sX=960,P2=soNam(sX,1010,1,{lech:34*ng,w:900,sau:690,cao:300});
  // bên trái một nhúm xu vàng, bên phải khối tối phồng lên
  const L=P2(-.55,.45);for(let i=0;i<9;i++){const u=L[0]-70+34*(i%5)+(i>4?17:0),v=L[1]-(i>4?20:0);oval(u,v+7,24,11,D0);oval(u,v,24,11,D2);oval(u-3,v-2,15,6,D4)}
  if(ng>0){const Rr=P2(.56,.4);g.save();Q(()=>g.rect(-200,-400,2400,Rr[1]+470));g.clip();khoiToi(Rr[0],Rr[1]+40,350*ng,470*ng,{t:s.t,a:.95});g.restore();softShadow(Rr[0],Rr[1]+66,330*ng,34,.4)}
  // con dấu lao xuống, bà kiểm toán chống lại
  const ty=lerp(236,438,pow(roi,2.2))+(ha>0?-26*sin(ha*9)*exp(-ha*3)+4*sin(s.t*37)*exp(-ha*.4)-30*smooth((ha-.6)/1.5):0),bx=960+lerp(0,-46,ng),bep=ha>0?exp(-ha*3.2)*.5:0,by=752+bep*40;
  softShadow(bx,890,300*lerp(.4,1,roi),46,.45);
  const S=.84,h1=rieng2(bx,by,S,bx-104,ty+16),h2=rieng2(bx,by,S,bx+104,ty+16),cq=roi<1?[[-150,-372],[150,-372]]:[h1,h2];
  conDau(bx+lerp(0,8,ng),ty,1.24,{rot:.012*sin(s.t*31)*exp(-max(0,ha)*.7)+.05*ng});
  ba(bx,by,S,{lh:cq[0],rh:cq[1],kl:'mo',kr:'mo',look:[.2*sin(s.t*1.4)*(ha>1.2),ha<1.2?-1:.4*ng-.2],mood:ha<1?1:-.7,smile:-.5,open:ha<1.1?.7:.15,dau:.03*sin(s.t*20)*exp(-max(0,ha)),bong:0,nghieng:.05*ng});
  for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);if(ha>.5)dot(bx+(i%2?1:-1)*(96+46*q),ty+140+110*q*q*2-60*q,7*(1-q)+2,'#8fe0ff')}
  if(ha>0&&ha<.3)for(const d of[-1,1])for(let i=0;i<4;i++){const a=(-.5+i*.32),r=230+ha*500;line(bx+d*cos(a)*r,ty-10+sin(a)*r*.7,bx+d*cos(a)*(r+90*(1-ha*3)),ty-10+sin(a)*(r+90*(1-ha*3))*.7,D4,11)}buiGiay(ha,{n:18,y:820,r:1000});done()},
'hai-cot'(s){const p1=inOut((s.t-s.at('right page')+.5)/1.1),p2=inOut((s.t-s.at('two should')+.35)/.9),cx=lerp(lerp(560,1360,p1),960,p2),k=lerp(1.5,1.04,p2),cy=lerp(600,545,p2);
  bg('#0b2f2c','#0f4a44','#1b7a68');camera(cx*.35+624,540,1.1);rays(960,980,{c:D3,a:.13,n:20,r:1700,sp:.008});done();motes(34,{c:[D3,D4,X5],a:.5,r:6});camera(cx,cy,k);
  const lech=60*inOut((s.t-s.at('weighs'))/1);softShadow(960,1040,1000,70,.5);const P2=soNam(960,1020,1.02,{w:880,sau:700,cao:310,lech:lech});
  // trang trái: mọi thứ sáng bật lên từ gấp giấy
  const V=[[-.72,.82,1.25,0],[-.3,.86,1.0,1],[-.5,.5,1.25,2],[-.86,.32,1.0,3],[-.2,.34,1.02,4]];V.forEach(([u,v,q,kk],i)=>{const e=elastic((s.t+.35-i*.42)/1.1);if(e<=0)return;const b=P2(u,v),h=lerp(20,[210,150,190,130,120][i],min(1,e));poly([[b[0]-46,b[1]+4],[b[0]-10,b[1]-h],[b[0]+10,b[1]-h],[b[0]+46,b[1]+4]],i%2?G1:G0);oval(b[0],b[1]+6,64*q,13,'#7a552c44');doVat(kk,b[0]+3*sin(s.t*1.5+i),b[1]-h-26*q,q*min(1.05,e)*1.08,s.t)});
  // trang phải: cái cân, kim quay vượt mọi vạch
  const bb=P2(.5,.42),e=elastic((s.t-s.at('right page')+.55)/1.1);if(e>0){const sp=s.t-s.at('weighs')+.5,kim=sp<=0?.04:.04+2.86*(1-exp(-sp*1.5)),qs=1.16;at(bb[0],bb[1]+4,0,1,e);canLon(0,-392*qs,qs,{kim,rung:sp>.2?1:0,lun:10*smooth(sp*2)});for(let i=0;i<5;i++)doVat([4,1,0,3,2][i],-190+i*96,-392*qs-(i%2?62:42)-(i===2?16:0)+10*smooth(sp*2),.6,s.t);done()}
  done();
  if(p2>.3){const c1=s.on('match',.5,.2,x=>x);dauKhac(960,330,1.15,(p2-.3)*2.2,smooth((s.t-s.at('match')-.25)/.35))}},
'mot-phan-sau'(s){bg('#0a1038','#1f2f86','#5a3aa8');nebula(['#1c6fb8','#7a3ac0','#0f8f9a'],{seed:4,a:.5});stars({n:190,seed:7,dx:s.t*14});const g9=smooth((s.t-s.at('the auditor')+.2)/1.3);camera(lerp(960,820,g9),lerp(560,455,g9),lerp(1.12,1,outCubic(s.t/2.5))+.26*g9);thienHa(330,250,330,{mau:'lam',seed:2,tilt:.4,rot:-.4,spin:s.t*.12});earth(1790,150,92,{});matDa(930,'#4f8f8a',{seed:5,rx:2100,ry:900});
  const Y=560,q=1.16,na=s.at('receipt'),rong=i=>smooth((s.t-na-.25-i*.13)/.4),vt=[[-190,0],[0,0],[190,0],[-95,1],[95,1],[0,2]],roi=i=>clamp((s.t-.12-i*.3)/.32),den=vt.map((_,i)=>roi(i)>=1).filter(Boolean).length,lun=3*den;
  const nhay=max(0,...vt.map((_,i)=>{const z=s.t-.44-i*.3;return z>0?exp(-z*9)*8:0}));
  canLon(860,Y,q,{kim:den/6*.75+nhay*.004,lun:lun+nhay,rung:.3*(nhay>1)});
  vt.forEach(([dx,hg],i)=>{const r=roi(i);if(r<=0)return;const vang=i===0;qta(860+dx,lerp(-160,Y-4+(lun+nhay)*q-hg*140,inCubic(r)),1.08,{c:[D2,'#e8674a','#3aa7a0','#e59a3c','#c74f7b','#5b8be0'][i],rong:vang?0:rong(i)})});
  // hóa đơn duy nhất
  const e=clamp((s.t-na+.4)/.8);if(e>0){const k=outCubic(e),hx=lerp(100,452,k),hy=lerp(-200,430,k)+10*sin(s.t*2.4);line(hx+30,hy+8,642,Y-66+lun*q,SH,5);hoaDon(hx,hy,1.35,{rot:lerp(-.8,-.1,k)+.04*sin(s.t*2.4),dai:250,cuon:16*sin(s.t*2),dong:3});at(hx,hy,-.1+.04*sin(s.t*2.4));text(0,212,'1 kg',58,{c:MUC,w:900});done()}
  const g6=s.on('six kilos',.45);if(g6>0)tag(1330,230,'6 kg',{p:g6,size:92,b:SH2,c:'#ffffff',r:.03,pad:34});
  const nx=1560;softShadow(nx,964,210,24,.5);ba(nx,790,1.06,{dir:-1,look:[.7,s.t<na?-.2:.5],smile:s.t<na?.4:-.6,mood:s.t<na?0:.9,open:.12,lh:[-70,-34],rh:rieng2(nx,790,1.06,1310,560,-1),kr:'nam',hold:(l,r)=>{kinhSoi(r[0]+58,r[1]-58,62,2.36)}});done()},
'o-trong'(s){const ve=inOut((s.t-.05)/1.05),lon=elastic((s.t-s.at('bigger')+.28)/1.5),pre=.12*smooth((s.t-1.3)/1.6),z=clamp(lon,0,1.2),w=lerp(420*(1+pre),1560,z),h=lerp(300*(1+pre),900,z),cx=lerp(1240,970,z),cy=lerp(470,540,z);
  matBan();camera(lerp(1190,960,smooth(z)),lerp(500,540,smooth(z)),lerp(1.42,1,smooth(z)));soCai(960,560,1.0,{rot:-.02*(1-z)-.01,trai(w0,h0){for(let i=0;i<11;i++){const yy=88+i*64;box(60,yy-9,150+150*rand(i+3),16,'#3a5a78',8);box(560,yy-9,60+44*rand(i),16,'#3a5a78',8);dot(40+0,yy,7,D2)}},phai(){}});
  const day=(x,y,m=0)=>{const X=x-cx,Y=y-cy,qx=w/2+m,qy=h/2+m;if(abs(X)<qx&&abs(Y)<qy){const ax=qx-abs(X),ay=qy-abs(Y);return ax<ay?[cx+(X<0?-1:1)*qx,y]:[x,cy+(Y<0?-1:1)*qy]}return[x,y]};
  // các dòng ghi chép trên trang phải bị đẩy đi
  for(let i=0;i<11;i++){const b=[[1010,196],[1010,260],[1010,324],[1010,740],[1010,804],[1010,868],[1010,932],[1500,196],[1500,740],[1500,804],[1500,868]][i],q=day(b[0]+90,b[1],24),l=[210,170,240,260,180,220,150,90,100,80,110][i];at(q[0],q[1],(q[0]-b[0]-90)*.0009+(q[1]-b[1])*.001);box(-l/2,-9,l,17,'#3a5a78',8);done()}
  // đồ trên bàn
  const c1=day(1730,250,150);{const u=inCubic((s.t-s.at('everything else')+.1)/.9);if(u<1)tachCaPhe(c1[0]+40*z,c1[1]-60*z,1-0*u,{rot:z*1.2});};const c2=day(1700,800,110);at(c2[0]+60*z,c2[1]+90*z,.3+z*.9);hoaDon(0,-100,1.1,{});done();const c3=day(210,860,90);at(c3[0]-70*z,c3[1]+60*z,-.3-z);for(let i=0;i<5;i++){dot(-60+i*32,10*(i%2),30,D0);dot(-62+i*32,10*(i%2)-5,29,D2);dot(-64+i*32,10*(i%2)-8,19,D3)}done();
  // ô được kẻ rồi phình
  const x0=cx-w/2,y0=cy-h/2;if(ve>=1){box(x0+14,y0+20,w,h,'#1a08335a',18);oTrong(x0,y0,w,h,{t:s.t,lw:lerp(9,16,smooth(z))})}else{g.save();fade(smooth((ve-.75)*4));longO(x0,y0,w,h,{t:s.t});g.restore()}
  const per=2*(w+h);let d=ve*per,tip=[x0,y0];if(ve<1){Q(()=>{g.moveTo(x0,y0);for(const [u,v,l] of[[1,0,w],[0,1,h],[-1,0,w],[0,-1,h]]){const m=min(l,max(0,d));tip=[tip[0]+u*m,tip[1]+v*m];g.lineTo(tip[0],tip[1]);d-=l;if(d<=0)break}});pen(T3,10)}
  const van=smooth((s.t-1.15)/.5),bu=lon>0?outCubic((s.t-s.at('bigger')+.28)/.6):0;const ro=clamp((s.t-s.at('bigger')-.5)/2.2),bx2=lerp(tip[0],x0+w+30,van)+60*bu,by2=lerp(tip[1],y0+60,van)-120*bu;butMay(lerp(bx2,cx+10,ro)+220*sin(ro*5)*(1-ro),lerp(by2,cy,ro)+150*sin(ro*4)*(1-ro),1.12*pow(1-ro,1.3)+.0001,.62+.1*sin(s.t*16)*(ve<1)+1.2*bu+ro*9);
  {const e0=s.at('everything else')-.1,vat=[[c1[0]+40,c1[1]-60,0,k=>tachCaPhe(0,0,k)],[c2[0]+60,c2[1]+60,.35,k=>hoaDon(0,-100*k,1.1*k,{})],[c3[0]-40,c3[1]+30,.7,k=>{for(let i=0;i<5;i++){dot((-60+i*32)*k,10*(i%2)*k,30*k,D0);dot((-62+i*32)*k,(10*(i%2)-5)*k,28*k,D2)}}],[230,150,1.05,k=>{box(-110*k,-14*k,220*k,28*k,'#ffb52e',5);box(80*k,-14*k,30*k,28*k,SH,5)}]];for(const [x,y,d,f] of vat){const u=clamp((s.t-e0-d)/1.25);if(u<=0||u>=1)continue;const r=1-smooth(u),a=u*u*4.2;const X=(x-cx)*r,Y=(y-cy)*r;at(cx+X*cos(a)-Y*sin(a)*.6,cy+X*sin(a)*.6+Y*cos(a),u*7);f(1.15*pow(1-u,.7)+.001);done()}}
  done();if(z>.6){g.save();fade((z-.6)*2);vignette(.35,T0);g.restore()}},
'hai-dung-cu'(s){const t=s.t,gm=s.on('midnight',.6),bay=outCubic((t+.35)/1.5),bk=[lerp(400,960,bay),lerp(1220,950,bay)+14*sin(t*1.7)],ng=lerp(-.16,0,bay)+.018*sin(t*1.1);
  bg('#081040','#25308f','#8a3fa8',[1,'#ff8a6a']);nebula(['#1c6fb8','#c0468a','#5a2ab0'],{seed:9,a:.5});stars({n:210,seed:3,dx:-t*90,dy:t*10});
  thienHa(1500-t*14,230,300,{mau:'do_',seed:3,tilt:.36,rot:.3,spin:t*.12});sphere(150-t*5,720,120,'#3fb8a8',{draw:r=>{for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.4,2*r,r*.16,i%2?'#2a8f8a':'#7fe0cc')}});
  camera(lerp(1010,960,bay),lerp(600,540,bay),lerp(1.22,1,smooth(t/2.4)));
  // mặt trăng làm đồng hồ đêm nay
  const Mx=430,My=250;glow(Mx,My,330,'#ffe9b0',.4);moon(Mx,My,176,{c:'#f0e2c0'});dongHo(Mx,My,142,8.02+t*.02,{vung:gm});if(gm>0)shock(Mx,My,t-s.at('midnight')+.15,{r:360,c:D3,w:22});
  // sổ cái bay như tấm thảm, chở bà và hộp đồ nghề
  at(bk[0],bk[1],ng);for(let i=0;i<9;i++){const k=frac(t*1.1+i/9);g.save();fade(.5*(1-k));dot(-620-380*k,60*sin(i*3)+40*k,8+16*(1-k),i%2?D3:'#ff9fd0');g.restore()}
  const P2=soNam(0,0,1,{w:690,sau:560,cao:220,cong:34+16*sin(t*2.4)});const c0=P2(-.56,.42);cap(c0[0],c0[1],.92,smooth((t+.2)/.5));const c1=P2(.62,.34);for(let i=0;i<4;i++){box(c1[0]-120+i*5,c1[1]-34-i*32,240-i*12,30,['#a8353f','#2e4f9e','#c46a24','#1c7062'][i],6);box(c1[0]-108+i*5,c1[1]-28-i*32,216-i*12,7,G2,2)}
  const tk=s.at('two tools'),e1=elastic((t-tk+.1)/.9),e2=elastic((t-tk-.22)/.9),dt=t-s.at('small lamp')+.55,by=-262,bx=20,S=1.06,f=t*1.3-.6,dk=outCubic(dt/.9),dx=lerp(1100,bx+390*cos(f)+60,dk),dy=lerp(-900,by-170+260*sin(f),dk),nh=clamp((dx-bx)/330,-1,1);
  if(dt>0)glow(dx,dy+60,430,'#ffe46b',.34);softShadow(bx,by+190,170,20,.4);
  const m1=[bx-205,by-330],m2=[bx+215,by-190],L=e1>.05?rieng2(bx,by,S,lerp(bx-130,m1[0],min(1.05,e1)),lerp(by,m1[1],min(1.05,e1))):[-110,-10],R=e2>.05?rieng2(bx,by,S,lerp(bx+130,m2[0],min(1.05,e2)),lerp(by,m2[1],min(1.05,e2))):[110,-10];
  const D=()=>{if(dt>0)dom(dx,dy,.8,{dir:nh>0?-1:1,look:[.5,.2],glow:1,smile:1,open:.3})},sau=sin(f)<0&&dt>1;if(sau)D();
  ba(bx,by,S,{bong:0,look:dt>0?[nh*.9,clamp((dy-by+300)/260,-1,1)]:[sin(t*2)*.3,.1],smile:.7,mood:dt>0?.7:0,open:dt>0&&dt<1.2?.35:0,lh:L,rh:R,kl:'nam',kr:'nam',nghieng:.03*sin(t*1.1),hold:(l,r)=>{if(e1>.05)kinhSoi(l[0]-4,l[1]-80,60,1.5);if(e2>.05)qta(r[0],r[1]+116,.62,{c:D2})}});if(!sau)D();done();done();daTroi(t,{c:'#2a1650',n:3,seed:6,v:-120})},
'dem-anh-sang'(s){const M=[s.at('stars'),s.at('hot gas'),s.at('warm dust')],X=[420,960,1500],q0=inOut((s.t-M[0]+1.1)/1),px=lerp(lerp(lerp(130+30*sin(s.t*1.3),X[0],q0),X[1],inOut((s.t-M[1]+.55)/.6)),X[2],inOut((s.t-M[2]+.55)/.6)),py=300+26*sin(s.t*2.1);
  camera(lerp(790,1030,smooth((s.t-.6)/(s.d-1.4))),520,1.1);const ke=sg=>{box(-300,-200,2600,1500,sg?'#5a2f2a':'#10192a');for(let i=0;i<14;i++)box(-260+i*190,-200,8,1500,sg?'#6d3b31':'#141f33');for(const y of[790,1190]){box(-300,y,2600,46,sg?'#a05a38':'#1d2b42');box(-300,y,2600,12,sg?'#d98a4e':'#2a3b56');box(-300,y+46,2600,16,sg?'#3a1c20':'#0a111e')}for(const x of[-40,690,1230,1960]){box(x-16,-200,32,1500,sg?'#8a4a34':'#18263b');box(x-16,-200,10,1500,sg?'#c0703f':'#22334d')}};
  ke(0);clip(()=>g.arc(px,py+60,560,0,TAU),()=>{ke(1);g.save();Q(()=>g.rect(-400,-300,2800,1800));g.fillStyle=rgrad(px,py+60,120,560,'#10192a00','#10192aee');g.fill();g.restore()});glow(px,py+60,620,'#ffd75a',.3);
  X.forEach((x,i)=>loSao(x,790,1.3,i,smooth((s.t-M[i]+.12)/.45),s.t));for(const [x,i] of[[90,3],[1860,4]])loSao(x,790,1.0,i,i===3?s.on('light',.4,.1):0,s.t);
  // kệ dưới: những thứ không sáng, chẳng ai thấy
  for(let i=0;i<5;i++){const x=180+i*400;g.save();fade(.95);path2d(x,1190);g.restore()}
  dom(px,py,1.28,{look:[.2,.7],glow:1,smile:.9,open:.25*(s.t>M[0]),lh:[-70,70],rh:[70,70],dir:s.t>M[1]-.5?1:1});done();
  // máy đếm trong tay bà
  const n=floor(lerp(0,200000,pow(clamp((s.t-M[0])/(s.d-M[0])),2.2))*1000+ (s.t>M[0]?1:0)),e=outBack((s.t-.25)/.6);at(1580,lerp(1300,900,e),-.06);box(-250,-90,500,300,D0,34);box(-250,-100,500,300,D1,34);box(-236,-92,472,60,D2,26);box(-210,-34,420,104,'#0e1626',16);text(0,18,enNum(max(0,n)),64,{c:'#ffe27a',w:900,max:390});done();const bam=abs(sin(s.t*9))*(s.t>M[0]);at(1580,lerp(1300,900,e),-.06);box(60,-138+bam*14,130,52,SH2,14);box(60,-138+bam*14,130,20,SH,10);done();
  at(1800,lerp(1500,1060,e),0,2.2);line(260,40,30,-94+bam*6,BA.ao,60);line(44,-86+bam*6,26,-96+bam*6,G1,58);banTay(8,-104+bam*6,-2.7,BA.da,'nam',-1);done()}
});
function tachNgang(x,y,s){at(x,y,0,s);box(-60,-84,110,84,'#fff6e2',[8,8,34,34]);box(-60,-84,110,18,SH,[8,8,0,0]);Q(()=>g.arc(58,-46,24,-PI/2,PI/2));pen('#fff6e2',13);oval(-5,2,86,12,'#e9d6ae');for(let i=0;i<3;i++){const k=frac(T*.35+i/3);g.save();fade(.5*sin(k*PI));Q(()=>{g.moveTo(-34+i*26,-96-60*k);g.quadraticCurveTo(-22+i*26+10*sin(T*2+i),-122-60*k,-34+i*26,-150-60*k)});pen('#ffffff',8);g.restore()}done()}
// bóng vật phủ vải ở kệ dưới
function path2d(x,y){at(x,y);path('M-150 6C-160-120-120-250-20-262C90-274 150-150 156 6Z','#0c1424');curve(-96,-10,-90,-130,-50,-216,'#1a2740',9);curve(20,-10,40,-120,20,-230,'#1a2740',9);curve(110,-10,116,-90,84,-180,'#1a2740',9);done()}
// lọ thủy tinh đựng thứ phát sáng: 0 sao, 1 khí nóng, 2 bụi ấm, 3 thiên hà, 4 hành tinh; sg = độ sáng 0..1
function loSao(x,y,s,k,sg,t){at(x,y,0,s);const c=['#ffd75a','#ff6a3d','#d98a6a','#d08aff','#7fd0ff'][k];softShadow(0,0,150,18,.5);if(sg)glow(0,-160,330*sg,c,.6*sg);
  clip(()=>g.roundRect(-118,-320,236,320,[60,60,26,26]),()=>{box(-120,-330,240,340,mix('#16233a',dark(c,.55),sg));
    if(k===0)for(let i=0;i<34;i++){const q=[(rand(i)-.5)*210,-20-rand(i*3)*270];g.save();fade(.16+.84*sg*(.55+.45*sin(t*4+i*2)));spark(q[0]+5*sin(t+i),q[1]+6*cos(t*.8+i),(7+15*rand(i*7))*(.6+.4*sg),i%4?'#ffe58a':'#ffffff');g.restore()}
    else if(k===1)for(let i=0;i<12;i++){const a=t*1.1+i*.9;g.save();fade(.16+.7*sg);blob(70*cos(a+i),-150+100*sin(a*.7+i*2),52-i*2,['#c22f3a','#ff6a3d','#ffb03d','#ffe58a'][i%4],{seed:i,t});g.restore()}
    else for(let i=0;i<70;i++){const a=t*.5+i;g.save();fade(.14+.8*sg);dot((rand(i)-.5)*220+8*sin(a),-8-rand(i*5)*290*(.5+.5*rand(i*9))+6*cos(a),4+9*rand(i*2),['#b8624a','#e09a72','#8a4a52','#ffcf9e'][i%4]);g.restore()}
    box(-104,-300,26,260,'#ffffff26',13);box(-70,-300,9,240,'#ffffff20',5)});
  Q(()=>g.roundRect(-118,-320,236,320,[60,60,26,26]));pen(sg>.5?lite(c,.55):'#3d5578',7);box(-92,-364,184,50,sg>.5?D1:'#2a3a52',12);box(-92,-364,184,18,sg>.5?D3:'#3a4e6c',9);done()}

// ==== src/20-so-nha.js
// CẢNH 7–10: đo cân nặng bằng tốc độ, trang dễ (Hệ Mặt Trời)
KZ.enter({'sao-thuy':{type:'flash',c:'#ffd27a',len:.4},'sao-hai-vuong':{type:'push',dir:'left',len:.55},'so-khop':{type:'wipe',dir:'up',len:.5}});
const doc=(t,a,b)=>t<a?0:t<b?(t-a)*(t-a)/(2*(b-a)):t-a-(b-a)/2;             // tích phân của một cú tăng tốc, để góc quay liền mạch
// hành tinh có chân tay. bước = pha bước chân; gốc ở tâm quả cầu, bàn chân ở y = r+80*k
function hanhTinh(x,y,r,c,o={}){const {t=T,buoc=0,kieu='chay',look=[.6,0],smile=.4,open=0,mood=0,draw,khan,rot=0,mo=0}=o,k=r/150,w=buoc*TAU,nh=abs(sin(w))*(kieu==='chay'?34:9)*k,d=dark(c,.45),A=kieu==='chay'?104:46;at(x,y-nh,rot);
  for(const q of[1,-1]){const a=w+(q>0?PI:0),fx=A*cos(a)*k,fy=r+(kieu==='chay'?92:84)*k+nh-max(0,sin(a))*(kieu==='chay'?78:22)*k;limb(q*34*k,r*.8,fx,fy,(kieu==='chay'?76:62)*k,(kieu==='chay'?76:62)*k,-1,q>0?dark(d,.25):d,24*k);at(fx,fy,(kieu==='chay'?-.7:-.2)*max(0,sin(a)));path(`M${-20*k} ${10*k}V${-6*k}Q${-16*k} ${-20*k} ${4*k} ${-18*k}Q${40*k} ${-10*k} ${44*k} ${10*k}Z`,q>0?SH2:SH);done()}
  const tay=q=>{const a=w+(q>0?0:PI),hx=q*r*.7+(kieu==='chay'?86*cos(a):26*cos(a))*k+(q>0?70:-30)*k,hy=(kieu==='chay'?10-50*sin(a):58)*k;limb(q*r*.86,24*k,hx,hy,70*k,70*k,q>0?1:-1,d,22*k);dot(hx,hy,17*k,'#fff6e2')};tay(-1);
  sphere(0,0,r,c,{draw});if(khan)khan(r);eyes(26*k,-24*k,34*k,{gap:2.4,look,mood,bc:dark(c,.6),shut:blink(t,r*.01)*(1-mo)});mouth(34*k,44*k,54*k,{smile,open,c:dark(c,.65)});tay(1);done();return nh}
const HO_HOP=r=>{for(let i=0;i<9;i++){const a=rand(i+61)*TAU,q=r*.85*sqrt(rand(i+7));dot(cos(a)*q,sin(a)*q,r*(.07+.1*rand(i)),'#8c6f74')}};
// ------- tám hành tinh: [bán kính quỹ đạo vẽ, bán kính, màu, tốc độ thật km/s]
const HT=[[150,13,'#c9a59a',47.4],[205,19,'#ffcf7a',35],[268,20,'#3f9bff',29.8],[330,16,'#ff7048',24.1],[442,42,'#e7a15c',13.1],[560,35,'#f3d08a',9.7],[676,26,'#86e3e6',6.8],[790,25,'#4a78ff',5.4]];
function dongHoTocDo(x,y,r,k,s,o={}){dot(x+6,y+10,r*1.12,'#0b032255');dot(x,y,r*1.1,D1);dot(x-2,y-3,r*1.05,D2);dot(x,y,r*.93,'#1b1430');for(let i=0;i<=10;i++){const a=PI*.8+i/10*PI*1.4;line(x+cos(a)*r*.7,y+sin(a)*r*.7,x+cos(a)*r*.84,y+sin(a)*r*.84,i>7?SH:'#ffffff',r*.045)}const a=PI*.8+clamp(k)*PI*1.4+.015*sin(T*40);line(x,y,x+cos(a)*r*.66,y+sin(a)*r*.66,SH,r*.075);dot(x,y,r*.12,D3);if(s)text(x,y+r*.52,s,r*.3,{c:'#fff',w:900,max:r*1.2})}
KZ.film({
'can-bang-toc-do'(s){const t=s.t,cx=930,t0=s.at('gravity')-.35,t1=s.at('cannot always')-.1,t2=s.at('how fast')-.45,roi=clamp((t-t0)/.42),nang=t>t0+.42?1-exp(-(t-t0-.42)*3.4)*cos((t-t0-.42)*9):0,an=smooth((t-t1)/1),nh=smooth((t-t2)/1.1),D=560*nang*(1+.12*nh),
    ngh=lerp(.86,.40,inOut((t+.1)/1.8)),RX=1180,RY=RX*ngh,cy=lerp(540,400,inOut((t+.1)/1.8)),a0=.16,sau=r=>D/(1+(r/a0)**2)*(1-.9*(ngh-.4)),pt=(r,f)=>[cx+cos(f)*r*RX,cy+sin(f)*r*RY+sau(r)];
  bg('#06102e','#0d2a5e','#125a78');nebula(['#0f6f8a','#2a3ab0','#0a4a6a'],{seed:7,a:.45});stars({n:190,seed:18,dx:t*10});camera(960,540,lerp(1.16,1,smooth(t/2)));
  // tấm vải không gian: các vòng lõm dần
  const rs=[1.12,.98,.85,.73,.62,.52,.43,.35,.28,.22,.17,.125,.09,.06];rs.forEach((r,i)=>{Q(()=>{for(let k=0;k<=60;k++){const p=pt(r,k/60*TAU);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath()});g.save();fade(.9);fill(mix('#1a7f9a','#071038',i/12*(.4+.6*nang)));g.restore();pen(i%2?'#4fd0e0':'#8ff0f0',i%2?3:5)});
  for(let i=0;i<30;i++){const f=i/30*TAU;Q(()=>{for(let k=0;k<=16;k++){const p=pt(lerp(1.12,.06,k/16),f);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}});pen('#5fd8e855',3)}
  const day=[cx,cy+sau(.05)],by=lerp(-260,day[1]-70,inCubic(roi));
  // hòn bi chạy: xa thì chậm, gần thì nhanh
  const ph=r=>(.34*t+2.6*doc(t,t0+.4,t0+1.2)*.5+2.4*doc(t,t2,t2+1))*pow(r/.36,-1.5),bi=[[.24,'#ffd667',40],[.40,'#ff7aa8',46],[.60,'#8fe5ff',50],[.84,'#b6ff8a',46]].map(([r,c,b],i)=>({r,c,b,a:ph(r)*.62+i*1.9+.6})),ve=q=>{const L=min(2.6,(.25+1.5*nh)*pow(q.r/.36,-1.5)*.62)*nang;for(let i=20;i>0;i--){const p=pt(q.r,q.a-L*i/20);g.save();fade((1-i/20)*.65);dot(p[0],p[1]-q.b*.7,q.b*(1-i/20*.75),q.c);g.restore()}const p=pt(q.r,q.a);oval(p[0]+6,p[1]+6,q.b,q.b*.36,'#03102a88');sphere(p[0],p[1]-q.b*.8,q.b,q.c);eyes(p[0]-9*sin(q.a),p[1]-q.b*.95,q.b*.27,{gap:2.6,look:[-sin(q.a),.2],mood:nh,shut:0});mouth(p[0]-9*sin(q.a),p[1]-q.b*.45,q.b*.5,{smile:nh>.5?-.2:.7,open:nh*.6})};
  bi.filter(q=>sin(q.a)<0).forEach(ve);
  // vật nặng: rơi xuống, rồi biến khỏi mắt ta, vết lõm vẫn còn
  if(roi>0&&an<1){g.save();fade(1-an);softShadow(day[0],day[1]+20,150,40,.6*roi);sphere(cx,by,122,'#59627e');for(let i=0;i<6;i++)dot(cx+cos(i*1.05+.4)*92,by+sin(i*1.05+.4)*92,9,'#2c3350');box(cx-52,by-24,104,48,'#2c3350',10);for(const d of[-1,0,1])box(cx-5+d*28,by-12,10,24,D3,3);g.restore()}
  if(an>0){g.save();fade(an);khoiToi(cx,by,138,132,{t,a:.5,seed:4,n:3});g.setLineDash([26,18]);g.lineDashOffset=-t*40;ring(cx,by,130,T5,8);g.setLineDash([]);g.restore()}
  if(t>t0+.42)for(let i=0;i<2;i++)shock(day[0],day[1]-20,t-t0-.42-i*.14,{r:760,c:'#aaffff',w:20,dur:.9});
  bi.filter(q=>sin(q.a)>=0).forEach(ve);
  // bà nhìn qua mép vải, tay bấm giờ
  const px=1700,py=1030,S=1.18,b=frac(t*2)<.3?8:0;ba(px,py,S,{dir:-1,chan:0,look:[.75,.1+.3*sin(t*3)*nh],mood:nh?.7:.2,smile:.6,open:nh*.3,lh:[-90,-20],rh:rieng2(px,py,S,1470,780+b,-1),kr:'nam',hold:(l,r)=>{at(r[0]+6,r[1]-62);dot(0,0,60,D1);dot(-2,-3,55,D2);dot(0,0,46,'#fffaf0');box(-10,-80,20,22,D1,4);line(0,0,cos(t*5)*34,sin(t*5)*34,SH,8);done()}});done();vignette(.3,'#020820')},
'sao-thuy'(s){const v=1.9,rn=[5*sin(s.t*31),4*cos(s.t*27)];bg('#5a0f2e','#c42f2a','#ff7a2a');speedLines({n:26,c:'#ffd27a',a:.28,sp:2.4,len:420,t:s.t});const g7=bump(s.t,1.2,2.0,s.at('forty')-1.1,s.at('forty')-.2);camera(960+rn[0]+90*g7,540+rn[1]+40*g7,lerp(1.16,1,outCubic(s.t/2.2))+.85*g7,-.04*g7);
  sun(170,420,520,{t:s.t,halo:1.7});for(let i=0;i<7;i++){const a=-.9+i*.36+.05*sin(s.t+i),k=frac(s.t*.5+i*.37);g.save();fade(sin(k*PI));at(170+cos(a)*500,420+sin(a)*500,a+PI/2,1.1+k);path('M-70 20C-60-60-30-110 0-150C30-110 60-60 70 20Z','#ff9a2a');path('M-34 20C-30-30-14-70 0-96C14-70 30-30 34 20Z','#fff0a0');done();g.restore()}
  // đường quỹ đạo như đường chạy
  const yy=858;Q(()=>{g.moveTo(-200,yy+70);g.quadraticCurveTo(960,yy-40,2200,yy+90);g.lineTo(2200,1300);g.lineTo(-200,1300)});fill('#7d1838');Q(()=>{g.moveTo(-200,yy+70);g.quadraticCurveTo(960,yy-40,2200,yy+90)});pen('#ffb04a',14);Q(()=>{g.moveTo(-200,yy+170);g.quadraticCurveTo(960,yy+66,2200,yy+190)});g.setLineDash([120,90]);g.lineDashOffset=s.t*1500;pen('#ffd98a',12);g.setLineDash([]);
  for(let i=0;i<9;i++){const k=frac(s.t*1.3+i/9),x=lerp(2100,-200,k);rock(x,1010+40*(i%3),34+20*rand(i),{c:'#a8304a',seed:i,rot:-s.t*3})}
  const X=lerp(560,1090,outCubic((s.t+.25)/1.3))+20*sin(s.t*1.7),Y=600;softShadow(X,yy+2,190,26,.45);for(let i=0;i<8;i++){const k=frac(s.t*2.4+i/8);g.save();fade(.5*(1-k));dot(X-90-330*k,yy-14-60*k*rand(i+2),14+30*k,'#ffc27a');g.restore()}
  hanhTinh(X,Y,158,'#c9a59a',{buoc:s.t*2.9,t:s.t,look:[.8,.1],mood:.9,smile:-.3,open:.5,draw:HO_HOP,rot:.1});
  for(let i=0;i<5;i++){const k=frac(s.t*1.7+i/5);g.save();fade(1-k);at(X-60-240*k,Y-150-70*sin(k*PI)+30*i*k,-1.2);path('M0-22C16 0 16 16 0 18C-16 16-16 0 0-22','#8fe0ff');done();g.restore()}
  done();const e=s.on('forty-seven',.6,.3,x=>x),d=outBack(clamp((s.t-s.at('Mercury')+.1)/.5));dongHoTocDo(1640,lerp(1400,270,d),190,.12+.78*outCubic((s.t-s.at('runs')+.4)/1.6),null);if(e>0)tag(1640,500,'47 km/s',{p:e,size:78,b:'#1b1430',c:D3,pad:30});g.save();fade(.0);g.restore();v},
'sao-hai-vuong'(s){const z=inOut((s.t-s.at('The farther')+.35)/1.5),K=7.6*pow(1/7.6,z),cx=960,cy=520,tl=.42,gn=.62-s.t*.0;
  bg('#040a2c','#0a1f5e','#123a8c');nebula(['#1c4fb8','#0f7fae','#3a2a9a'],{seed:6,a:.4,t:s.t});stars({n:190,seed:5,dx:s.t*20});
  const goc=(i,t)=>{const [r,,,v]=HT[i];return [2.1,.4,3.6,5.2,1.1,4.2,2.7,.62][i]+t*v/r*7.2},vt=(i,t=s.t)=>{const a=i===7?gn-.22+t*5.4/790*7.2:goc(i,t);return[cx+cos(a)*HT[i][0]*1.12,cy+sin(a)*HT[i][0]*1.12*tl]},N=vt(7);
  const fx=N[0]-(N[0]-cx)*z/K,fy=N[1]+8*(1-z)-(N[1]-cy)*z/K;g.save();g.translate(lerp(1060,960,z),lerp(600,540,z));g.scale(K,K);g.translate(-fx,-fy);
  for(const [r] of HT){Q(()=>g.ellipse(cx,cy,r*1.12,r*1.12*tl,0,0,TAU));pen(alpha('#8fb8ff',lerp(.28,.4,z)),lerp(.9,3,z))}
  sun(cx,cy,62,{t:s.t,halo:2.4});
  const moi=i=>{const [r,b,c,v]=HT[i],p=vt(i),n=26,L=v*.030;for(let q=n;q>0;q--){const a=(i===7?gn-.22+s.t*5.4/790*7.2:goc(i,s.t))-L*q/n;g.save();fade((1-q/n)*.8*(i===7?smooth(z*8-7):1));dot(cx+cos(a)*r*1.12,cy+sin(a)*r*1.12*tl,b*(.75-.55*q/n),c);g.restore()}if(i<7||z>.86){if(i===5){Q(()=>g.ellipse(p[0],p[1],b*1.9,b*.5,-.3,PI*.93,PI*2.07));pen('#ffe8b8',7)}sphere(p[0],p[1],b,c,{ang:atan2(cy-p[1],cx-p[0])});if(i===5){Q(()=>g.ellipse(p[0],p[1],b*1.9,b*.5,-.3,-.07,PI*1.07));pen('#ffe8b8',7)}}};
  HT.map((_,i)=>i).sort((a,b)=>vt(a)[1]-vt(b)[1]).forEach(moi);g.restore();
  if(z<.88){const r=lerp(205,28,z),sx=lerp(1060,960,z)+(N[0]-fx)*K,sy=lerp(600,540,z)+(N[1]-fy)*K-r*.2;
    if(z<.55){g.save();fade(1-z*1.9);const yy=sy+r+118;Q(()=>{g.moveTo(-100,yy+30);g.quadraticCurveTo(960,yy-30,2100,yy+40);g.lineTo(2100,1300);g.lineTo(-100,1300)});fill('#0f2f7a');Q(()=>{g.moveTo(-100,yy+30);g.quadraticCurveTo(960,yy-30,2100,yy+40)});pen('#9fd0ff',10);for(let i=0;i<7;i++){const x=frac(rand(i)-s.t*.035)*2300-150;at(x,yy+90+50*(i%2),0,1);poly([[-70,20],[-20,-60-40*rand(i)],[30,-20],[60,-70],[100,20]],'#1d4fae');poly([[-20,-60-40*rand(i)],[30,-20],[10,20]],'#2f72d8');done()}softShadow(sx,yy-6,210,24,.5);g.restore()}
    hanhTinh(sx,sy,r,'#4a78ff',{buoc:s.t*.62,kieu:'di',t:s.t,look:[.3,-.3],smile:.7,rot:.02*sin(s.t*3.9),draw:R=>{box(-R,-R*.5,2*R,R*.2,'#5f8cff');box(-R,R*.12,2*R,R*.16,'#3a62dc');oval(-R*.35,-R*.02,R*.26,R*.12,'#2c4ab0');oval(R*.5,R*.5,R*.2,R*.06,'#cfe0ff')},khan:R=>{const k=R/150;Q(()=>{g.moveTo(-R*.93,R*.36);g.quadraticCurveTo(0,R*.98,R*.93,R*.36)});pen(SH2,36*k);Q(()=>{g.moveTo(-R*.93,R*.32);g.quadraticCurveTo(0,R*.93,R*.93,R*.32)});pen(SH,24*k);Q(()=>{g.moveTo(-R*.6,R*.66);g.quadraticCurveTo(-R*.95,R*.8,-R*1.2,R*.9+10*sin(s.t*2)*k)});pen(SH,34*k)}});
    if(z<.35)for(let i=0;i<30;i++){const k=frac(rand(i)+s.t*.09);g.save();fade(.7*(1-z*3));dot(frac(rand(i*5)-s.t*.03)*W,k*H,3+3*rand(i*3),'#dff0ff');g.restore()}}
  const e=s.on('five',.5,.2,x=>x),of=1-smooth(z*3);if(e>0&&of>0){g.save();fade(of);tag(1560,300,'5 km/s',{p:e,size:78,b:'#0a1238',c:'#9fd8ff',pad:30});g.restore()}},
'so-khop'(s){const sp=s.at('Stamp it'),nh=s.t-sp,k=clamp((s.t-sp+.42)/.42),nang=outCubic((nh-.55)/.7),bx=960,dn=nh>0?exp(-nh*7)*22:0;
  const pa=inOut((s.t-s.at('agree')+1.5)/1.2);camera(lerp(lerp(520,1400,smooth(s.t/(s.at('agree')-1.2))),960,pa),lerp(610,540,pa)+dn*sin(s.t*50),lerp(1.95,1.02,pa));phong({t:s.t,phaoHoa:3});banXien(640);const P2=soNam(960,1030,1.1,{w:900,sau:760,cao:340});
  // tám cái cân con, tám hành tinh, cùng một vạch
  HT.forEach(([,b,c],i)=>{const e=elastic((s.t+.3-i*.13)/.8),q=P2(-.87+i*.249,.9),S=.36;if(e<=0)return;const v=s.at('same weight'),kk=.62+(1-smooth((s.t-.7-i*.12)/.9))*.36*sin(s.t*(5+i)+i*2),r=min(50,b*1.5+18),y0=q[1]-392*S;at(q[0],q[1]+dn*(i%2?-1:1)*.5,0,1,min(1.1,e));canLon(0,-392*S,S,{kim:kk});const Y=-392*S-r-2;if(i===5){Q(()=>g.ellipse(0,Y,r*1.75,r*.42,-.2,PI*.95,PI*2.05));pen('#ffe8b8',8)}sphere(0,Y,r,c);if(i===5){Q(()=>g.ellipse(0,Y,r*1.75,r*.42,-.2,-.05,PI*1.05));pen('#ffe8b8',8)}eyes(0,Y-4,r*.23,{gap:2.6,look:[clamp((960-q[0])/700,-1,1),.6]});mouth(0,Y+r*.36,r*.5,{smile:s.t>s.at('agree')?1:.4,open:s.t>s.at('agree')?.5:0});if(s.t>v+i*.07){const p=outBack((s.t-v-i*.07)/.4);at(0,48,0,p*.62);dot(0,0,40,'#1a9d6c');duong([[-18,2],[-4,16],[20,-14]],'#fff',10);done()}done()});
  // dấu xanh rồi con dấu có người cưỡi
  const Y=940;if(nh>0){at(bx,Y-4,0,1.5,.62);dauMuc(0,0,1.05,-.1,'dat',1);done()}
  const cho=lerp(-200,330,outBack((s.t-s.at('agree')+1)/.9))+10*sin(s.t*3)-60*smooth((s.t-sp+.8)/.4),ty=nh<0?lerp(cho,Y-14,pow(clamp((s.t-sp+.22)/.22),2)):Y-14-(nang>0?1500*nang:0);if(pa>.3&&nang<1){softShadow(bx,Y+4,lerp(420,220,clamp(ty/Y)),40,.45);conDau(bx,ty,1.06,{rot:nh<0?.03*sin(s.t*2.4):0});const bs=.72,by=ty-395*1.06-84*1.06-30;ba(bx,by+20,bs,{lh:[-150,-230-30*sin(s.t*14)],rh:[150,-230+30*sin(s.t*14)],mood:.6,look:[0,.6],smile:1,open:.8,bong:0,chan:1})}
  shock(bx,Y,nh,{r:900,c:D4,w:34,dur:.6});buiGiay(nh,{n:22,y:900,r:1200,seed:9});done()}
});

// ==== src/30-tien-nu.js
// CHƯƠNG 3: thiên hà Tiên Nữ (cảnh 11–15)
KZ.enter({'dai-quan-sat':{type:'fade',len:.3,c:'#2a1a5a'},'du-doan':{type:'push',dir:'up',len:.55},'vong-ngua':{type:'iris',x:1200,y:520,len:.55},'quang-toi':{type:'zoom',x:960,y:540,len:.6},'cai-ten':{type:'wipe',dir:'right',len:.5}});
function xuongRong(x,y,s,c){at(x,y,0,s);for(const q of[0,1]){const k=q?lite(c,.13):c,w=q?22:46,d=q?-8:0;line(d,10,d,-230,k,w);Q(()=>{g.moveTo(d,-90);g.lineTo(-70+d,-90);g.lineTo(-70+d,-160)});pen(k,w*.72);Q(()=>{g.moveTo(d,-60);g.lineTo(66+d,-60);g.lineTo(66+d,-140)});pen(k,w*.72)}done()}
// đám mây phát sáng (vùng khí hydro nóng) có chân, quàng khăn
function mayHong(x,y,s,o={}){const {t=T,buoc=0,chay=0,look=[.6,0],mood=0,smile=.6,open=0,rot=0,khan=1}=o,w=buoc*TAU,nh=abs(sin(w))*(chay?22:7);at(x,y-nh,rot,s);glow(0,-110,240,'#ff6fae',.45);
  for(const q of[1,-1]){const a=w+(q>0?PI:0),A=chay?82:34;limb(q*28,-60,A*cos(a),nh-max(0,sin(a))*(chay?56:16)-8,44,44,-1,q>0?'#7a1d58':'#a32c70',17);const fx=A*cos(a),fy=nh-max(0,sin(a))*(chay?56:16)-8;path(`M${fx-14} ${fy+9}V${fy-4}Q${fx} ${fy-14} ${fx+16} ${fy-8}Q${fx+32} ${fy-2} ${fx+34} ${fy+9}Z`,q>0?'#2a5fd0':'#4f8dff')}
  const c=['#c2357c','#ff5f9e','#ff94bd'];for(let j=0;j<3;j++)for(const [a,b,r] of[[-78,-96,52],[-34,-146,62],[34,-150,58],[80,-100,54],[0,-92,72]])dot(a-j*7,b-j*9+3*sin(t*2+a),r*(1-j*.16),c[j]);
  if(khan){Q(()=>{g.moveTo(-92,-66);g.quadraticCurveTo(0,-20,94,-68)});pen('#1c56b8',26);Q(()=>{g.moveTo(-92,-70);g.quadraticCurveTo(0,-25,94,-72)});pen('#4f8dff',17);Q(()=>{g.moveTo(-84,-62);if(chay)g.bezierCurveTo(-130,-80+16*sin(t*14),-170,-40+16*sin(t*14+1.5),-224,-70+20*sin(t*14+3));else g.quadraticCurveTo(-112,-30,-104+8*sin(t*2),6)});pen('#4f8dff',24)}
  eyes(22,-112,21,{gap:2.5,look,mood,bc:'#5a0f3c'});mouth(26,-76,34,{smile,open,c:'#5a0f3c'});done()}
// đường tốc độ thành địa hình: x theo khung, m = 0 dốc kiểu Hệ Mặt Trời, 1 = gần phẳng (theo hình dạng số đo của Tiên Nữ, vẽ giản lược)
const doan0=x=>x<430?lerp(930,430,outCubic((x+60)/490)):430+440*(1-pow(430/max(430,x),.95))*1.18,that=x=>x<430?doan0(x):430+34*smooth((x-430)/900)+14*sin(x*.006),dat=(x,m)=>lerp(doan0(x),that(x),m);
function canhDo(m,t,o={}){const {tim=0,x1=2100}=o,f=(h)=>{Q(()=>{g.moveTo(-200,1300);for(let x=-200;x<=x1;x+=24)g.lineTo(x,dat(x,m)+h);g.lineTo(x1,1300);g.closePath()})};
  f(0);fill(vgrad(420,1080,'#19a08c','#0b4a5e'));if(tim>0){g.save();Q(()=>{for(let x=430;x<=x1;x+=20)g.lineTo(x,dat(x,m));for(let x=x1;x>=430;x-=20)g.lineTo(x,doan0(x)+6);g.closePath()});g.clip();g.globalAlpha*=tim;box(400,380,1800,700,vgrad(430,900,T3,T1));for(let i=0;i<7;i++){g.setLineDash([40,26]);g.lineDashOffset=-t*30*(i%2?1:-1);Q(()=>{for(let x=430;x<=x1;x+=30)g.lineTo(x,lerp(dat(x,m),doan0(x),(i+1)/8))});pen(alpha(T5,.55),4)}g.setLineDash([]);g.restore()}
  g.save();Q(()=>{g.moveTo(-200,1300);for(let x=-200;x<=x1;x+=24)g.lineTo(x,tim?max(doan0(x),dat(x,m)):dat(x,m));g.lineTo(x1,1300);g.closePath()});g.clip();for(let i=0;i<4;i++){Q(()=>{for(let x=-200;x<=x1;x+=30)g.lineTo(x,doan0(x)+90+i*95+10*sin(x*.01+i))});pen(i%2?'#0d5a68':'#22b59a',i%2?26:12)}for(let i=0;i<22;i++){const x=rand(i)*2000,y=doan0(x)+70+rand(i*3)*360;oval(x,y,22+20*rand(i),11,'#0a3f52');oval(x-4,y-4,14,6,'#2fd0ae')}g.restore();
  Q(()=>{for(let x=-200;x<=x1;x+=20)g.lineTo(x,dat(x,m))});pen('#d9ffe0',16);Q(()=>{for(let x=-200;x<=x1;x+=20)g.lineTo(x,dat(x,m)+13)});pen('#4fe0b0',12)}
function troiDo(t){bg('#1c1250','#5b2a9a','#ff6f8a');stars({n:120,seed:12,t});at(960,300,0,1);for(let i=0;i<3;i++){Q(()=>{g.moveTo(-1200,300+i*110);for(let k=0;k<=12;k++)g.quadraticCurveTo(-1100+k*200,170+i*120+60*sin(k*2.1+i*2),-1000+k*200,260+i*120+30*sin(k+i));g.lineTo(1400,900);g.lineTo(-1200,900)});fill(['#6a35a8','#8a3f9e','#a84a94'][i])}done()}
// trục: đồng hồ tốc độ đứng, mũi tên ra xa nằm ngang
function trucDo(p){if(p<=0)return;arrow(120,1010,120,170,'#ffffff',12,p);arrow(120,1010,1800,1010,'#ffffff',12,p);if(p>.6){dongHoTocDo(120,120,62,.8,null)}}
KZ.film({
'dai-quan-sat'(s){const v=s.at('Vera Rubin')-.35,z=inCubic((s.t-v+.75)/.85);if(s.t<v+.1){camera(lerp(960,545,z),lerp(540,585,z),lerp(1.02+.05*s.t/v,4.6,z));bg('#070d36','#2a2a86',[.8,'#b0487f'],'#ff9a5a');stars({n:230,seed:4});thienHa(1230,300,lerp(560,600,s.t/v),{tilt:.36,rot:-.5,mau:'lam',seed:1,spin:s.t*.05,hao:.8});
      stamp('samac',0,0,W,H,()=>{Q(()=>{g.moveTo(0,760);for(const [a,b] of[[200,690],[420,700],[520,640],[760,650],[860,740],[1120,760],[1260,690],[1500,700],[1640,770],[1920,740],[1920,1080],[0,1080]])g.lineTo(a,b)});fill('#5a2560');Q(()=>{g.moveTo(0,850);g.bezierCurveTo(300,740,700,760,1000,860);g.bezierCurveTo(1300,930,1600,860,1920,830);g.lineTo(1920,1080);g.lineTo(0,1080)});fill('#3c1a52');Q(()=>{g.moveTo(0,960);g.bezierCurveTo(500,890,1200,1010,1920,930);g.lineTo(1920,1080);g.lineTo(0,1080)});fill('#241043');xuongRong(1500,900,1.1,'#1a1038');xuongRong(1210,880,.6,'#2a1548');xuongRong(120,930,.8,'#1a1038')});
      // vòm đài thiên văn mở khe
      const mo=smooth((s.t-.2)/1.8),x=545,y=700;box(x-250,y-10,500,210,'#b9b4dc');box(x+90,y-10,160,210,'#8d86bd');box(x-262,y-26,524,30,'#e8e4ff',8);for(let i=0;i<4;i++)box(x-200+i*105,y+60,52,66,i===1?'#ffc86a':'#5a5390',6);box(x-40,y+90,80,110,'#4a4480',[40,40,0,0]);
      Q(()=>g.arc(x,y-26,240,PI,TAU));fill('#f3f0ff');Q(()=>{g.arc(x,y-26,240,-PI*.42,0);g.quadraticCurveTo(x+190,y-170,x+60,y-258)});fill('#c0badf');for(let i=1;i<5;i++)Q(()=>g.ellipse(x,y-26,240*cos(i*.33),240,0,PI,TAU)),pen('#cfcaec',4);
      clip(()=>g.arc(x,y-26,240,PI,TAU),()=>{const w=74*mo;box(x+6-w,y-300,2*w,280,'#1c1240');at(x,y-60,.36);box(-34,-190,68,230,'#ff7a5a',10);box(-34,-190,22,230,'#ffb08a',10);box(-42,-200,84,26,D2,6);done();for(const d of[-1,1])box(x+6+d*w-(d<0?18:0),y-300,18,280,'#ffffff')});
      glow(x-68,y+92,60,'#ffc86a',.6);// xe chở ống kính mới chạy lên đài
      {const u=clamp((s.t-.5)/(v-.7)),x=lerp(2060,900,(1-(1-u)*(1-u))),y=952-14*sin(u*PI)-3*abs(sin(s.t*13))*(u<1),xx=x;{const lg=g.createLinearGradient(xx-120,0,xx-540,0);lg.addColorStop(0,'rgba(255,233,160,.6)');lg.addColorStop(1,'rgba(255,233,160,0)');Q(()=>{g.moveTo(xx-120,y-46);g.lineTo(xx-540,y-88);g.lineTo(xx-540,y+34);g.lineTo(xx-120,y-30)});g.fillStyle=lg;g.fill()}glow(xx-124,y-40,70,'#fff0b0',.9);softShadow(xx,y+8,150,14,.5);path(`M${xx-124} ${y-14}V${y-52}Q${xx-120} ${y-66} ${xx-84} ${y-70}L${xx-50} ${y-116}H${xx+96}Q${xx+116} ${y-114} ${xx+120} ${y-66}V${y-14}Z`,'#e8584a');box(xx-124,y-30,244,16,'#a8323a',4);path(`M${xx-66} ${y-72}L${xx-40} ${y-104}H${xx+10}V${y-72}Z`,'#ffe2b0');box(xx+22,y-104,72,32,'#ffe2b0',6);dot(xx-22,y-84,11,'#4a2a2a');dot(xx-22,y-80,8,'#f2b78c');box(xx-50,y-150,150,30,D2,12);box(xx-50,y-150,150,11,D3,8);for(let k=0;k<3;k++)box(xx-24+k*44,y-154,9,38,D0,3);for(const w of[-70,70]){dot(xx+w,y-8,26,'#1a1038');dot(xx+w,y-8,13,'#d9d4f0');line(xx+w+cos(-x*.04)*11,y-8+sin(-x*.04)*11,xx+w-cos(-x*.04)*11,y-8-sin(-x*.04)*11,'#1a1038',4)}for(let k=0;k<4;k++)if(u>0&&u<.95){const q=frac(s.t*1.6+k/4);g.save();fade(.35*(1-q));dot(xx+130+130*q,y-4-30*q,10+22*q,'#b08ac0');g.restore()}}
      for(let i=0;i<9;i++)grassTuft(60+i*230,1075,1+rand(i),'#160a30');done();dim(z*.35)}
    else{const t2=s.t-v-.1,lap=s.at('new instrument'),q=inOut((s.t-lap+.7)/.8),sang=smooth((s.t-lap-.1)/.3);bg('#2a0a26','#5c1636','#8a2440');camera(960,540,lerp(1.18,1.0,outCubic(t2/1.4)));
      stamp('longvom',-200,-200,2320,1480,()=>{g.translate(200,200);box(-200,-200,2320,1480,vgrad(-200,1280,'#4a1034','#9a2d44'));for(let i=0;i<13;i++){const a=-PI*.98+i*PI*.96/12;Q(()=>{g.moveTo(960+cos(a)*260,1050+sin(a)*250);g.lineTo(960+cos(a)*1700,1050+sin(a)*1500)});pen(i%2?'#7a1f3e':'#b8404e',i%2?26:9)}for(const r of[520,820,1120])Q(()=>g.ellipse(960,1050,r*1.12,r,0,PI,TAU)),pen('#6a1836',14)});
      const khe=()=>{g.moveTo(1010,-220);g.lineTo(1560,-220);g.lineTo(1700,430);g.lineTo(1290,560);g.closePath()};clip(khe,()=>{g.fillStyle=vgrad(-200,560,'#0a1250','#4a3aa8');g.fillRect(900,-250,900,900);stars({n:160,seed:9});thienHa(1440,170,330,{tilt:.36,rot:-.5,mau:'lam',seed:1,spin:s.t*.05,hao:.8})});Q(khe);pen('#d9566a',18);Q(khe);pen('#ffb08a',5);
      // sàn
      oval(960,1120,1300,250,'#3a0f2c');oval(960,1096,1180,200,'#521634');
      // kính thiên văn
      const rk=-.62+.012*sin(s.t*.8);poly([[1000,1010],[1100,560],[1220,560],[1330,1010]],'#2e2660');poly([[1160,560],[1220,560],[1330,1010],[1230,1010]],'#1f1948');box(960,985,420,60,'#1a1440',14);at(1130,500,rk);box(-420,-128,900,256,'#e9e4ff',26);box(-420,40,900,88,'#a9a2d6',[0,0,26,26]);box(-420,-108,900,24,'#ffffff');for(const x of[-400,-120,180,430]){box(x,-142,54,284,D1,8);box(x,-142,54,110,D2,8)}box(-500,-80,90,160,'#7d74b8',12);dot(60,0,64,'#6a61a8');dot(60,0,44,'#8f86cf');for(let i=0;i<6;i++)dot(60+cos(i)*30,sin(i)*30,6,'#4a4286');
        // ống của Ford lắp vào đuôi kính
        const ox=lerp(-960,-700,q);if(sang)glow(ox+90,0,300,'#5ff0ff',.6*sang);box(ox,-58,210,116,D1,16);box(ox,-58,210,46,D2,16);for(let i=0;i<4;i++)box(ox+26+i*44,-64,16,128,i%2?D0:'#ffe9a8',5);box(ox-40,-34,50,68,'#2e2660',10);oval(ox+60,0,16,30,mix('#1d2a3f','#8ff6ff',sang));done();
      const F=[1130+cos(rk)*lerp(-900,-640,q),500+sin(rk)*lerp(-900,-640,q)+52];
      // Rubin ngồi ghế thang, Ford đẩy ống
      box(214,850,24,240,D1);box(420,850,24,240,D1);for(let i=0;i<3;i++)box(214,910+i*60,230,14,D2);box(180,836,300,30,'#c0532f',12);const R=[330,770];dang('r',R[0],R[1],1.12,{look:[.7,.1],smile:sang?1:.5,open:sang*.35,mood:sang*.8,chan:0,lh:[-40,30],rh:rieng2(R[0],R[1],1.12,572+8*sin(s.t*3),772),kr:'nam',hold:(l,r)=>{at(r[0],r[1]);box(-8,-8,80,14,D2,6);done()}});path('M242 782H440Q524 794 534 876L504 1090H232Z',VIEN.r);path('M250 790H440Q516 800 526 880L496 1090H240Z','#170d33');
      const fx=810,fy=930;dang('f',fx,fy,1.0,{dir:-1,chan:0,look:[.6,-.35],smile:.7,mood:sang*.6,lh:rieng2(fx,fy,1,F[0]+72,F[1]+34,-1),rh:rieng2(fx,fy,1,F[0]-6,F[1]+56,-1),kr:'nam'});
      if(sang)shock(F[0],F[1]-50,s.t-lap,{r:260,c:'#8ff6ff',w:18});motes(26,{c:['#ffb08a','#ff8f8f'],a:.5});done();vignette(.38,'#1a0418')}},
'sau-bay-dam-may'(s){const v=s.at('One by one')-.3;if(s.t<v){bg('#062536','#0c4a5c','#116e78');for(let i=0;i<9;i++){box(0,60+i*120,W,10,'#0b3d4e');dot(120+i*220,60+(i%2)*960,18,'#178a90')}const k=smooth(s.t/.6),Y=540;camera(960+30*sin(s.t*.6),540,1.03);
      // ống kính cắt ngang
      box(210,250,1500,580,'#03141f88',60);box(200,236,1500,580,'#0a2f3f',60);box(222,258,1456,536,'#071c2b',50);for(const x of[170,1640]){box(x,200,90,652,D1,20);box(x,200,40,652,D3,20)}g.save();fade(.14);box(240,276,1420,60,'#ffffff',30);g.restore();
      const M=[560,940,1320],n=[7,22,70,200];for(let j=0;j<4;j++){const a=j?M[j-1]:240,b=j<3?M[j]:1650;for(let i=0;i<n[j];i++){const q=frac(rand(i+j*50)+s.t*.62),x=lerp(a,b,q),y=Y+(rand(i*3+j*9)-.5)*(180+90*j)*(j?1-.35*q*(j<3):.7);glow(x,y,22+4*j,['#4fa8c0','#5fe0e8','#a8ffef','#ffffff'][j],.25+.13*j);dot(x,y,[6,7,7,7][j],['#7fc4d6','#9ff6f6','#d9fff4','#ffffff'][j]);line(x-16-10*j,y,x,y,alpha('#bffcff',.25+.12*j),4)}}
      M.forEach((x,j)=>{const f=.5+.5*sin(s.t*9+j*2);glow(x,Y,300,'#5ff0ff',.14+.12*f);oval(x,Y,44,238,'#0e5a66');oval(x-9,Y,38,226,mix('#1fb6b0','#c9fff2',.35*f+.12*j));oval(x-9,Y,26,170,mix('#0f7f86','#ffffff',.2*f+.1*j))});
      // vào mờ, ra sáng
      const nho=(x,a,l)=>{dot(x,Y,128,D1);dot(x-3,Y-4,120,D2);dot(x,Y,106,'#0a0c30');clip(()=>g.arc(x,Y,106,0,TAU),()=>{thienHa(x,Y,100,{mau:'lam',seed:1,a,hao:l,tilt:.45})})};nho(112,.28,0);if(s.t>.3)glow(1800,Y,320,'#bffcff',.5*smooth((s.t-s.at('brighter')+.4)/.6));nho(1806,lerp(.3,1,smooth((s.t-s.at('brighter')+.4)/.6)),1);done()}
    else{const t2=s.t-v,k=outCubic(t2/.7);bg('#0a0830','#1a1258','#2d1a72');stars({n:210,seed:14});camera(lerp(760,960,k),540,lerp(1.5,1,k)+.10*smooth((s.t-v-1)/4));const A={x:1010,y:500,R:830,tilt:.4,rot:-.26};thienHa(A.x,A.y,A.R,{tilt:A.tilt,rot:A.rot,mau:'lam',seed:3,spin:1.2,hao:.6});
      const N=67,pr=clamp((t2-.15)/(s.d-v-1.1)),cnt=min(N,floor(1+pow(pr,1.5)*N));for(let i=0;i<cnt;i++){const f=i*2.399,r=.2+.72*sqrt((i*17%67+.5)/67),p=trenDia(A.x,A.y,A.R,A.tilt,A.rot,r,f),m=i===cnt-1&&pr<1,e=trenDia(A.x,A.y,A.R,A.tilt,A.rot,r,f+.16/r*1.1),c=cos(f)>0?'#ff7a6a':'#7fd8ff';glow(p[0],p[1],40,'#ff6fae',.6);dot(p[0],p[1],12,'#ff6fae');dot(p[0]-3,p[1]-3,5,'#fff');arrow(p[0],p[1],e[0],e[1],c,7);if(m||i>cnt-4){const q=m?frac(t2*6):1;g.save();fade(m?1:.4);ring(p[0],p[1],34+26*(1-q),D3,6);for(let a=0;a<4;a++)line(p[0]+cos(a*PI/2)*40,p[1]+sin(a*PI/2)*40,p[0]+cos(a*PI/2)*62,p[1]+sin(a*PI/2)*62,D3,6);g.restore()}}done();
      const rx=230,ry=1010;dang('r',rx,ry,1.25,{chan:0,look:[.8,-.4],smile:.7,mood:.3,rim:'#7fd8ff',lh:[-90,-10],rh:rieng2(rx,ry,1.25,430,760+(frac(t2*6)<.4?10:0)),kr:'nam',hold:(l,r)=>{at(r[0]+8,r[1]-60);dot(0,0,58,D1);dot(-2,-3,53,D2);dot(0,0,44,'#fffaf0');box(-10,-78,20,22,D1,4);line(0,0,cos(t2*5)*32,sin(t2*5)*32,SH,7);done()}});tag(1650,170,String(cnt),{size:120,b:'#1b1044',c:D3,pad:44,r:.03})}},
'du-doan'(s){const t=s.t,sao5c=(x,y,r,c)=>{for(const [d,f] of[[4,dark(c,.35)],[0,c]]){Q(()=>{for(let k=0;k<10;k++){const a=-PI/2+k*PI/5,q=k%2?r*.62:r;g.lineTo(x+cos(a)*q,y+d+sin(a)*q)}g.closePath()});fill(f);pen(f,10)}},o=s.at('outer clouds'),nv=s.at('like Neptune'),cr=s.at('crowd'),q1=inOut((t-cr+.9)/.9),q2=inOut((t-o+.45)/.9),q3=inOut((t-nv-.75)/.8),X0c=lerp(lerp(lerp(980,470,q1),1330,q2),960,q3),k=lerp(lerp(lerp(1.0,1.75,q1),1.85,q2),1,q3),Yc=lerp(lerp(lerp(540,430,q1),670,q2),540,q3);
  troiDo(t);camera(960+(X0c-960)*.35,540+(Yc-540)*.35,1+(k-1)*.4);thienHa(1330,190,400,{tilt:.3,rot:-.16,mau:'lam',seed:1,spin:t*.12,hao:.8});done();camera(X0c,Yc,k);canhDo(0,t);if(k<1.4)trucDo(clamp((t+.2)/.8));
  for(let i=0;i<18;i++){const e=outBack((t-cr+1.0-i*.055)/.4);if(e<=0)continue;const hg=i<7?0:i<12?1:i<16?2:3,cot=[i,i-7,i-12,i-16][hg],x=196+hg*32+cot*62,y=(hg?dat(430,0)-34-hg*56:dat(x,0)-34)-6*abs(sin(t*6+i));at(x,y,.12*sin(t*5+i),e);glow(0,0,54,'#ffd75a',.4);sao5c(0,0,35,['#ffd75a','#ffe9a0','#ffb347'][i%3]);eyes(0,-2,6.5,{gap:2.7,look:[.6*sin(t*2+i),.3]});mouth(0,11,12,{smile:.7,open:.3*(i%2)});done()}
  // mây thong thả xuống dốc
  for(let i=0;i<3;i++){const u=clamp((t+.3)/(s.d-.2)),x=lerp(820,1010,u)+i*250,y=dat(x,0)+6,a=atan2(dat(x+30,0)-dat(x-30,0),60);mayHong(x,y,[.8,.92,1.02][i],{buoc:t*(.95-.17*i)+i*.3,rot:a*.55,look:[.6,.3],smile:.8,mood:0})}
  // Hải Vương đi trước làm mẫu
  const e=outBack((t-nv+.25)/.5);if(e>0){const x=1790+18*(t-nv),y=dat(x,0);at(x,y,0,e);softShadow(0,0,90,14,.4);hanhTinh(0,-126,82,'#4a78ff',{buoc:t*.8,kieu:'di',look:[-.7,.1],smile:.9,draw:R=>{box(-R,-R*.5,2*R,R*.2,'#5f8cff');box(-R,R*.12,2*R,R*.16,'#3a62dc')}});done()}
  g.save();g.setLineDash([26,20]);g.lineDashOffset=-t*30;Q(()=>{for(let x=620;x<=620+1300*smooth((t-o+.1)/1.6);x+=20)g.lineTo(x,dat(x,0)-250+x*.02)});pen('#ffffff',7);g.setLineDash([]);g.restore();done()},
'khong-cham'(s){const w=s.at('did not'),h=s.at('dropped only'),m=outBack((s.t-w-.05)/.7),[sx,sy]=shake(18*exp(-max(0,s.t-w-.1)*3)*(s.t>w+.1),s.t),f=smooth((s.t-w-.4)/.6);troiDo(s.t);camera(960+sx,540+sy,lerp(1,1.04,f));thienHa(1330,190,400,{tilt:.3,rot:-.16,mau:'lam',seed:1,spin:s.t*.12+1,hao:.8});canhDo(m,s.t,{tim:f});trucDo(1);
  if(f>0)speedLines({n:20,a:.3*f,sp:1.6,len:360,c:'#ffd9ec',t:s.t});
  // đường dốc dự đoán nứt ra, rơi
  const r=s.t-h+.3;for(let i=0;i<13;i++){const x=470+i*110,y=doan0(x)-8,q=max(0,r-i*.045);if(m>.3&&q<1.4){at(x,y+900*q*q,q*(i%2?2:-2)+atan2(doan0(x+30)-doan0(x-30),60));box(-46,-7,78,14,'#ffffff',7);done()}}
  for(let i=0;i<3;i++){const v0=[.8,.92,1.02][i],x=1160*0+[1010,1330,1660][i]*1+(f?26*sin(s.t*2.2+i*2):0)-140*(1-f),y=dat(x,m)+6;for(let j=0;j<6;j++)if(f>0){const q=frac(s.t*2.6+j/6+i*.3);g.save();fade(.5*(1-q)*f);dot(x-80-200*q,y-16-34*rand(j)*q,12+22*q,'#ffc4dc');g.restore()}mayHong(x,y,v0,{t:s.t,buoc:s.t*(f>0?3.1:.9)+i*.3,chay:f>.2,look:[.8,f?0:-.4],smile:f>.3?1:-.2,open:f>.2?.55:.3,mood:.8,rot:f*.12})}
  for(let i=0;i<10;i++){const x=520+i*150,e=outBack((s.t-h+.1-i*.07)/.3);if(e>0){dot(x,that(x)+4,17*e,'#1b1044');dot(x,that(x)+2,11*e,D3)}}done()},
'vong-ngua'(s){const sp=s.at('spinning'),fl=s.at('should fly'),st=s.at('stay on'),v=smooth((s.t-.1)/(sp+.5)),ph=1.1*s.t+5.2*doc(s.t,.2,sp+.8),giu=smooth((s.t-st+.15)/.5),ng=.22+.8*v,cx=960,cy=800,RX=640,RY=150;
  bg('#2a1660','#8a2f86','#ff8f5a');stars({n:80,seed:3});stamp('hoicho',0,0,W,H,()=>{for(let i=0;i<7;i++)glow(120+i*290,640,240,'#ffb35a',.35);hills(790,'#4a1f6a',{seed:3,amp:50});hills(880,'#33154f',{seed:6,amp:26});for(let i=0;i<9;i++){const x=i*260-60;Q(()=>{g.moveTo(x,250);g.quadraticCurveTo(x+130,340,x+260,250)});pen('#2a1040',6);for(let k=1;k<6;k++){const p=quad([x,250],[x+130,340],[x+260,250],k/6);dot(p[0],p[1]+12,10,['#ffd75a','#ff7aa8','#7fe8ff'][k%3])}}});
  for(const [x,y,q] of[[70,1000,2.0],[330,900,1.1],[1850,1000,2.1],[1600,905,1.15]])tree(x,y,q,{c:'#1d9a7a',tr:'#3a1a4a',seed:x,sway:.02+.05*v});
  const [qx,qy]=shake(6*v*(1-giu),s.t);const gn=bump(s.t,fl-.7,fl+.1,st-.35,st+.45);camera(cx+qx+470*gn,540+qy+50*gn,lerp(1.1,1.0,smooth(s.t/2))+.85*gn,.05*gn);
  if(giu>0)khoiToi(cx,560,900*giu,560*giu,{t:s.t,a:.6*giu,seed:5});
  oval(cx,cy+70,RX*1.12,RY*1.25,'#1a0a3088');oval(cx,cy+46,RX*1.04,RY*1.08,D0);oval(cx,cy+26,RX*1.04,RY*1.08,D1);oval(cx,cy,RX*1.04,RY*1.08,'#ffe9b8');oval(cx,cy,RX*.96,RY*.98,'#c9334f');for(let i=0;i<20;i++){const a=i/20*TAU+ph,b=a+.16;poly([[cx,cy],[cx+cos(a)*RX*.96,cy+sin(a)*RY*.98],[cx+cos(b)*RX*.96,cy+sin(b)*RY*.98]],'#ff6b5a')}
  const N=8,ds=Array.from({length:N},(_,i)=>{const a=i/N*TAU+ph;return{i,a,z:sin(a)}}).sort((a,b)=>a.z-b.z),ngua=q=>{const k=lerp(.62,1.04,(q.z+1)/2),x0=cx+cos(q.a)*RX*.72,y0=300+q.z*70,L=lerp(330,430,(q.z+1)/2),tl=-cos(q.a)*ng*.62,x=x0-sin(tl)*L,y=y0+cos(tl)*L+16*sin(q.a*3);const n=floor(6*v);for(let j=n;j>0;j--){const b=q.a-j*.05*v,xx=cx+cos(b)*(RX*.72)-sin(-cos(b)*ng*.62)*L,yy=300+sin(b)*70+cos(cos(b)*ng*.62)*L;g.save();fade(.1);nguaGo(xx,yy,k*.98,q.i,tl,sin(q.a)>0?-1:1,s.t);g.restore()}line(x0,y0,x,y+60*k,D1,13*k);line(x0-2,y0,x-2,y+60*k,D3,5*k);nguaGo(x,y,k,q.i,tl,sin(q.a)>0?-1:1,s.t);
    if(s.t>fl-.2&&giu<1&&q.i%2===0){const f=frac((s.t-fl+.2)*.9+q.i*.13),d=cos(q.a)>0?1:-1;g.save();fade(.5*(1-f)*(1-giu));const X=x+d*900*f,Y=y-420*f+300*f*f;g.setLineDash([18,16]);curve(x,y,x+d*450,y-330,X,Y,'#ffffff',6);g.setLineDash([]);nguaGo(X,Y,k*.9,q.i,f*4*d,d,s.t);g.restore()}
    if(giu>0){g.save();fade(giu);g.setLineDash([20,12]);g.lineDashOffset=s.t*60;curve(cx,560,(cx+x)/2,560+40,x,y,T5,8);g.setLineDash([]);g.restore()}};
  ds.filter(q=>q.z<0).forEach(ngua);box(cx-46,250,92,cy-240,D1,20);box(cx-46,250,34,cy-240,D3,20);for(let i=0;i<7;i++){const y=330+i*70;Q(()=>g.ellipse(cx,y,46,14,0,0,PI));pen('#c9334f',10)}
  ds.filter(q=>q.z>=0).forEach(ngua);
  // mái là một thiên hà
  oval(cx,300,RX*1.04,150,'#5a1238');for(let i=0;i<24;i++){const a=i/24*TAU+ph,b=a+TAU/48;poly([[cx,120],[cx+cos(a)*RX*1.04,286+sin(a)*140],[cx+cos(b)*RX*1.04,286+sin(b)*140]],'#ffe9b8')}oval(cx,286,RX*1.04,140,'#7a1a4a55');thienHa(cx,268,RX*1.1,{tilt:.22,rot:0,mau:'vang',seed:4,spin:ph,hao:.5,kieu:'nhieu'});for(let i=0;i<30;i++){const a=i/30*TAU+ph;if(sin(a)>-.2){const x=cx+cos(a)*RX*1.05,y=292+sin(a)*146;glow(x,y,34,'#ffe58a',.6);dot(x,y,11,i%2?'#fff6cf':'#ffd75a')}}
  done()}
});
function grassTuft(x,y,s,c){at(x,y,0,s);for(let i=0;i<7;i++)curve(0,0,(i-3)*9,-30,(i-3)*20,-46-10*(i%2),c,7);done()}
// ngựa gỗ có ngôi sao trên hông; gốc ở giữa thân
function nguaGo(x,y,s,i,rot,d,t){const c=['#fff3dc','#ffb0c4','#a9e6ff','#ffe08a'][i%4],b=dark(c,.22),m=['#ff5d55','#6b3de0','#1c7fd0','#d0457a'][i%4];at(x,y,rot,s*d,s);const h=8*sin(t*8+i);
  for(const [a,f,e,q] of[[-62,-118,64+h,0],[56,120,54-h,0],[-44,-60,84-h,1],[70,66,86+h,1]]){Q(()=>{g.moveTo(a,20);g.quadraticCurveTo(a+(f-a)*.2,62,f,e)});pen(q?c:b,23);dot(f,e,14,dark(c,.5))}
  Q(()=>{g.moveTo(-88,-22);g.quadraticCurveTo(-150,-30+h,-150,46+h);g.quadraticCurveTo(-120,20,-84,12)});fill(m);
  path('M-96-20C-86-62-20-52 20-50C46-52 66-92 84-128C96-150 128-152 142-134L170-100C176-88 160-76 146-82L122-92C112-60 112-20 92 14C70 48-70 48-92 18Z',c);path('M-92 18C-70 48 70 48 92 14C100 0 105-16 109-34C70 14-40 24-96-6Z',b);
  path('M84-128C60-124 40-96 22-52L48-56C66-80 84-110 104-140Z',m);path('M98-146L104-176L122-146Z',c);dot(134,-118,8,'#2a1040');curve(118,-100,140,-92,160,-88,m,6);path('M-46-54Q-10-34 26-52L20-6Q-12 10-42-8Z',m);path('M-46-54Q-10-34 26-52L25-42Q-10-24-45-43Z',D2);spark(-10,-14,24,D4);done()}

// ==== src/40-o-trong.js
// CẢNH 16–19: con số cuối cùng, 21 ngăn tủ, khối nặng không sáng, cái tên
// cái thùng rỗng: khung nét đứt, lòng tím. gốc ở giữa mép dưới mặt trước
function thungRong(x,y,s,o={}){const {t=T,w=760,h=430,sau=130}=o;at(x,y,0,s);softShadow(0,8,w*.62,34,.5);const f=[[-w/2,0],[w/2,0],[w/2,-h],[-w/2,-h]],b=f.map(([a,c])=>[a*.84,c-(c===0?sau*.62:sau*.8)]);
  poly([b[0],b[1],b[2],b[3]],T0);for(let i=0;i<6;i++){const k=i/6;g.save();fade(.5);poly(f.map((p,j)=>[lerp(p[0],b[j][0]*.7,k),lerp(p[1],lerp(b[j][1],-h*.6,.35),k)]),mix(T3,T0,k));g.restore()}
  if(o.trongLong)o.trongLong(w,h);
  g.save();fade(.34);poly(f,T2);g.restore();const net=(p,q,l=9)=>{line(p[0],p[1],q[0],q[1],T0,l+7);g.setLineDash([34,22]);g.lineDashOffset=-t*24;line(p[0],p[1],q[0],q[1],T4,l);g.setLineDash([])};net(b[3],b[2],6);net(f[3],b[3],6);net(f[2],b[2],6);for(let i=0;i<4;i++)net(f[i],f[(i+1)%4]);if(o.truoc)o.truoc(w,h);done()}
KZ.film({
'chuyen-gu'(s){const tu=s.at('refused to guess')-.2,vi=s.at('matter of taste'),ra=outCubic((s.t+.25)/1.5),ve=clamp((s.t-.7)/(tu-1.0)),nhac=smooth((s.t-tu)/.5),bd=s.at('beyond'),xoa=smooth((s.t-s.at('That, they')+.1)/.7);
  bg('#1f4f7a','#2f7fa0','#7fd0c4');stamp('xuongin',0,0,W,H,()=>{box(0,0,W,H,vgrad(0,1080,'#1b3f6b','#2b7a94'));for(let i=0;i<5;i++){box(i*400+20,60,340,600,'#17365e',14);for(let k=0;k<4;k++){box(i*400+44,96+k*140,292,112,['#d95a4e','#e8a23c','#f3e2bd','#3aa088'][(i+k)%4],6);for(let m=0;m<3;m++)box(i*400+64,120+k*140+m*26,250-60*rand(i+k+m),10,'#0f2440aa',4)}}box(0,900,W,200,'#132a4a');box(0,900,W,14,'#e8a23c')});
  camera(lerp(900,960,ra),540,lerp(1.14,1,smooth(s.t/2.6)));
  // hai trục lăn nhả trang giấy
  for(const [y,c] of[[70,D1],[1010,'#c9334f']]){box(60,y-52,1290,104,dark(c,.4),52);box(60,y-52,1290,64,c,40);box(90,y-42,1230,14,lite(c,.4),7);for(let i=0;i<9;i++){const q=frac(i/9+s.t*.25*(ra<1?3:.0));line(90+q*1230,y-50,60+q*1230,y+50,dark(c,.25),5)}for(const x of[40,1340]){dot(x,y,66,D0);dot(x-3,y-3,56,D2);dot(x,y,18,D0)}}
  const yT=lerp(-760,86,ra);g.save();Q(()=>g.rect(100,70,1210,940));g.clip();box(118,yT+10,1190,1000,'#0d1f3866');box(106,yT-20,1190,1000,G3);dongKe(1190,900,{cot:0});
  const px=x=>210+x*900,py=v=>yT+760-v*2.02,V=k=>k<.12?225*k/.1*.9:k<.25?lerp(243,205,smooth((k-.12)/.13)):k<.42?lerp(205,270,smooth((k-.25)/.17)):lerp(270,228,smooth((k-.42)/.42));
  arrow(210,yT+772,210,yT+130,MUC,9);arrow(200,yT+762,1230,yT+762,MUC,9);
  // ngoài con số cuối: trắng tím
  if(nhac>0){g.save();fade(nhac);longO(px(.845),yT+140,300,610,{t:s.t,r:10});g.restore();
    // ba cách đoán tiếp, rồi bị gạt đi
    const d=outCubic((s.t-bd+.5)/1.1);if(d>0&&xoa<1){g.save();fade(1-xoa);g.setLineDash([22,18]);g.lineDashOffset=-s.t*50;for(let j=0;j<3;j++){const f=j-1,n=20;Q(()=>{for(let i=0;i<=n*d;i++){const u=i/n;g.lineTo(px(.85)+u*265,py(222)+f*150*u*u-f*0+(j===1?10*sin(u*9+s.t*4):8*sin(u*5+s.t*5+j))+260*xoa*xoa*(1+j*.4))}});pen(['#8dffcb','#ffe27a','#ff9ac0'][j],10)}g.setLineDash([]);g.restore();if(xoa<=0)for(let j=0;j<3;j++){const e=outBack((d-.75-j*.07)*5);if(e>0){at(px(.85)+282,py(222)+(j-1)*150,.15*sin(s.t*5+j),e);dot(0,0,27,'#1a0848');curve(-9,-9,0,-20,9,-9,T5,6);curve(9,-9,8,0,0,4,T5,6);dot(0,15,4,T5);done()}}}}
  Q(()=>{for(let i=0;i<=80*ve;i++)g.lineTo(px(i/80*.82),py(V(i/80*.82)))});pen('#1f8fa6',10);const nD=22;for(let i=0;i<nD;i++){const k=.03+i/(nD-1)*.79;if(k<ve*.82+.004){dot(px(k),py(V(k)+(rand(i)-.5)*16),14,SH2);dot(px(k)-2,py(V(k)+(rand(i)-.5)*16)-2,8,SH)}}g.restore();
  // Rubin cầm bút tới điểm cuối rồi thôi
  const kx=min(.82,ve*.82),dt5=[px(kx),py(V(kx))],X=lerp(min(1600,dt5[0]+lerp(560,440,smooth(ve*2))),1640,nhac)+0,Y=960+(ve>0&&ve<1?8*abs(sin(s.t*7)):0),S=1.42,tip=[lerp(dt5[0],1235,nhac),lerp(dt5[1],505,nhac)],nhun=s.t>vi-.3?smooth((s.t-vi+.3)/.4):0,hand=[tip[0]+150,tip[1]+190];
  dang('r',X,Y-10*nhun,S,{dir:-1,chan:0,look:[lerp(.8,.2,nhun),lerp(.1,-.1,nhun)],smile:nhun?.9:.45,mood:nhun*.8,dau:-.1*nhun,lh:nhun>0?[lerp(-90,-190,nhun),lerp(-20,-170,nhun)]:[-90,-20],rh:rieng2(X,Y,S,lerp(hand[0],1330,nhac),lerp(hand[1],690,nhac),-1),kr:'nam',hold:(l,r)=>{const q=rieng2(X,Y,S,tip[0],tip[1],-1),dx=r[0]-q[0],dy=r[1]-q[1];butMay(q[0],q[1],max(.62,hypot(dx,dy)/235),atan2(dx,-dy),{c:'#ffb52e'})}});
  const e=s.on('nineteen seventy',.5,.2,x=>x);const mat=smooth((s.t-vi+.8)/.35);if(e>0&&mat<1){g.save();fade(1-mat);tag(1640,150,'1970',{p:e,size:96,b:SH2,c:'#fff',pad:36,r:.03});g.restore()}if(nhun>0)tag(1500,140,'a matter of taste',{p:nhun,size:66,b:T1,c:D4,pad:34,r:-.02});done()},
'hai-muoi-mot'(s){const t=s.t,a=s.at('twenty-one galaxies'),b=s.at('Not one')-.15,c=s.at('empty boxes')-.3,kq=['xoan','thanh','nhieu'],mm=['tim','vang','lam','ngoc','do_'],CX=i=>(i%7-3)*268,CY=i=>(floor(i/7)-1)*322,q1=inOut((t-.55)/.75),q2=inOut((t-1.4)/.7),q3=inOut((t-a+.05)/1.15),
    fx=lerp(lerp(lerp(CX(8)-60,CX(10),q1),CX(3),q2),0,q3),fy=lerp(lerp(0,CY(3)*0-CY(16)*0,q1),0,q3)+lerp(lerp(0,CY(16)*.5,q1),CY(3),q2)*(1-q3),k=lerp(3.1,1,q3),ng=.05*sin(t*.5)*(1-q3)+.0;
  bg('#0a0a34','#241263','#4a1670');nebula(['#2a2aa0','#a0308a','#0f6fa0'],{seed:12,a:.5});stars({n:190,seed:2,dx:fx*.5});g.save();g.translate(960,540);g.rotate(ng);g.scale(k,k);g.translate(-fx,-fy);
  for(let i=0;i<21;i++){const x=CX(i),y=CY(i),z=smooth((t-c-(i%7)*.05-floor(i/7)*.09)/.35);if(abs((x-fx)*k)>1300||abs((y-fy)*k)>900)continue;const nhun=5*sin(t*1.3+i);
    at(x,y+nhun,.02*sin(t*.8+i*2));box(-120+8,-144+14,240,288,'#05031c77',14);box(-120,-144,240,288,'#cfe8ff',14);box(-112,-136,224,272,mix('#0d0b34','#1d1a5a',rand(i)),9);clip(()=>g.roundRect(-112,-136,224,272,9),()=>{for(let j=0;j<12;j++)dot((rand(i*9+j)-.5)*216,(rand(i*7+j*3)-.5)*262,1.8,'#ffffffaa');
      if(z>0){g.save();fade(z);longO(-112,-136,224,272,{t:t+i,r:8});g.restore()}
      thienHa(0,-40,104,{tilt:.3+.55*rand(i+3),rot:(rand(i)-.5)*1.7,mau:mm[(i*3+floor(i/7))%5],seed:1+i%4,kieu:kq[(i*5+i%7)%3],spin:t*.8+i,hao:.7,N:i===7||i===9||i===3||i===16?700:260});
      box(-112,58,224,3,'#8fb8ff55');const l=clamp((t-(q3>.2?b+(i%7)*.05+floor(i/7)*.06:9))/.5),H=u=>118-52*(1-exp(-u*7))-8*u;if(l>0){const gay=clamp((t-b-.75)/.5);if(gay<1){g.save();fade(.9*(1-gay)*l);g.setLineDash([10,9]);Q(()=>{for(let u=.2;u<=l;u+=.05)g.lineTo(-98+196*u,H(.2)+ (u-.2)*70+90*gay*gay)});pen('#ff8a9a',5);g.setLineDash([]);g.restore()}
        Q(()=>{for(let j=0;j<=24*l;j++)g.lineTo(-98+196*j/24,H(j/24))});pen('#07051c',15);Q(()=>{for(let j=0;j<=24*l;j++)g.lineTo(-98+196*j/24,H(j/24))});pen('#8dffcb',8);dot(-98+196*l,H(l),9,'#ffffff')}});
    if(z>0){g.save();fade(z);g.setLineDash([22,14]);g.lineDashOffset=-t*30;Q(()=>g.roundRect(-114,-138,228,276,10));pen(T4,10);g.setLineDash([]);g.restore()}
    g.save();fade(.18);poly([[-112,-136],[-20,-136],[-90,136],[-112,136]],'#ffffff');g.restore();done()}
  g.restore();vignette(.3,'#0a0420')},
'quang-toi'(s){const q=s.at('giant ball'),z=inOut((s.t-q+1.1)/2.1),k=lerp(1.28,.40,z),dn=clamp((s.t-q+.7)/1.1);bg('#02031a','#0a0a3a','#191456');stars({n:240,seed:21,dx:s.t*10});nebula(['#2a1a80','#0f3a7a'],{seed:3,a:.3,t:s.t});
  // những thiên hà khác cũng có khối của mình
  for(const [x,y,r,m,i] of[[250,220,70,'lam',1],[1690,860,84,'do_',2],[1700,190,52,'ngoc',3],[190,880,60,'vang',4]]){const a=smooth((z-.55)*3);if(a>0){khoiToi(x,y,r*2.6*a,r*2.4*a,{t:s.t+i*7,a:.6*a,seed:i+4,n:4});thienHa(x,y,r,{mau:m,seed:i,spin:s.t*.5,tilt:.5,rot:i,a})}}
  camera(960,540,k);const R=620;if(dn>0)khoiToi(960,540,1220*outCubic(dn),1120*outCubic(dn),{t:s.t,a:.95,seed:8,n:6});thienHa(960,540,R,{mau:'tim',seed:1,tilt:.42,rot:-.22,spin:s.t*.32,hao:.9});
  // sao ngoài rìa bị kéo giữ bằng dây tím
  for(let i=0;i<12;i++){const f=i/12*TAU+s.t*.55,p=trenDia(960,540,R,.42,-.22,1.06,f),h=smooth((s.t-.2)/.8),c=['#ffd75a','#8fe5ff','#ff9ac0'][i%3],o=[960+(p[0]-960)*.3,540+(p[1]-540)*.3];if(dn<=0||1){g.save();fade(.85*h);g.setLineDash([26,16]);g.lineDashOffset=s.t*90;line(o[0],o[1],p[0],p[1],T5,7/max(.6,k));g.setLineDash([]);g.restore()}glow(p[0],p[1],90,c,.7);spark(p[0],p[1],50,c);dot(p[0],p[1],25,c);eyes(p[0],p[1]-3,7.5,{gap:2.6,look:[cos(f+1.57),.2],mood:.8});mouth(p[0],p[1]+10,14,{smile:.2,open:.4})}
  done();vignette(.3,'#02021a')},
'cai-ten'(s){const d=s.at('dark matter')-.1,n=s.at('It is not'),dan=clamp((s.t-d+.35)/.35),bong=smooth((s.t-n+.1)/.7);camera(960+20*sin(s.t*.4),560,lerp(1.1,1.02,smooth(s.t/2)));bg('#0a1a3a','#155a78','#3fb0a0');nebula(['#1fa0a0','#2a4ab0','#0f6f7a'],{seed:14,a:.5});stars({n:200,seed:15,dx:s.t*16});thienHa(1640,190,260,{mau:'vang',seed:2,tilt:.34,rot:-.3,spin:s.t*.12});sphere(170,240,130,'#ff9a6a',{draw:r=>{for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.4,2*r,r*.16,i%2?'#e0704a':'#ffc49a')}});matDa(860,'#7a5a9a',{seed:8,rx:2000,ry:800});
  const X=820,Y=868,lac=6*exp(-max(0,s.t-d)*5)*sin(s.t*40)*(s.t>d),chui=clamp((s.t-s.at('empty box')+.5)/.9),len=smooth((s.t-n-.1)/.7),dx=X+lerp(300,30,outCubic(chui)),dy=lerp(lerp(120,470+20*sin(s.t*2),inOut(chui)),180,len);
  const D=()=>dom(dx,dy,.95,{look:len>.4?[.6*sin(s.t*7),0]:[.4*sin(s.t*3),.5],glow:.9,smile:len>.3?-.4:.4,mood:.7,open:len>.3?.2:.35,lh:len>.4?[-110,-10]:[-80,70],rh:len>.4?[110,-10]:[80,70]});
  thungRong(X+lac,Y,1.05,{t:s.t,w:860,h:470,trongLong:(w,h)=>{if(chui>.4&&len<.5){at(-X/1.05,-Y/1.05,0,1/1.05);glow(dx,dy+80,330,'#ffe46b',.38);D();done()}},truoc:(w,h)=>{const p=dan;if(p>0){at(0,-h*.44+8,-.03+lerp(.18,0,p),lerp(1.35,1,outCubic(p)));fade(p*3);g.rotate(.045*bong*(1+.2*sin(s.t*5)));box(-370+10,-92+16,740,190,'#05021a66',10);box(-370,-96,740,190,G2,10);Q(()=>g.roundRect(-354,-80,708,158,6));pen(SH,6);text(0,2,'DARK MATTER',74,{c:MUC,w:900,max:520});if(bong>0){const c=62*bong*(1+.1*sin(s.t*5));poly([[376,-102],[370-c*1.6,-102],[376,-96+c*1.3]],T2);poly([[370-c*1.6,-98],[372,-96+c*1.3],[370-c*1.25,-96+c*1.05]],G0);poly([[370-c*1.6,-98],[370-c*1.4,-96+c*.9],[370-c*1.25,-96+c*1.05]],G1)}for(const [a,b] of[[-370,-96],[-370,94]]){at(a,b,-.7);box(-46,-15,92,30,'#8fe5c0cc',3);done()}done()}}});
  if(chui<=.4||len>=.5)D();
  const bx=1560,by=890,bs=1.3,vo=s.t<d?0:exp(-(s.t-d)*3);ba(bx,by,bs,{dir:-1,chan:0,look:[lerp(.8,.5,len),lerp(.2,-.5,len)],smile:len>.3?-.2:.6,mood:len>.3?.9:.1,open:.1,lh:s.t<n?rieng2(bx,by,bs,lerp(1330,1250,dan),lerp(560,700,dan)+vo*20,-1):[-160+0,-80],rh:s.t<n?rieng2(bx,by,bs,lerp(1300,1190,dan),lerp(540,640,dan),-1):[150,-90],kl:'mo'});
  done();vignette(.25,X0)}
});

// ==== src/50-cum.js
// CHƯƠNG 4: tờ giấy năm 1933 và cụm Coma (cảnh 20–24)
KZ.enter({'kho-luu-tru':{type:'fade',len:.3,c:'#5a3a1a'},'dan-ong':{type:'zoom',x:990,y:520,len:.65},'khi-nong':{type:'iris',x:560,y:480,len:.6},'van-chua-du':{type:'push',dir:'left',len:.5}});
function toGiay1933(x,y,s,rot,o={}){at(x,y,rot,s);box(-150+10,-190+14,300,380,'#1a100666',4);poly([[-150,-190],[118,-190],[150,-156],[150,190],[-150,190]],'#ead09a');poly([[118,-190],[118,-156],[150,-156]],'#b8925a');for(let i=0;i<4;i++)dot([-110,90,-60,120][i],[150,120,-160,-40][i],[26,34,18,22][i],'#c79a5a44');text(0,-138,'1933',62,{c:'#7a2a1c',w:900,qa:o.qa??true});for(let i=0;i<6;i++)box(-112,96+(i-3)*0+i*15,i%2?170:222,6,'#8a6a3e88',3);
  dot(0,-10,82,'#d9b878');for(let i=0;i<19;i++){const a=i*2.4,r=76*sqrt((i+.5)/19);const L=18+(o.song?16*o.song*(1+sin(T*5+i*2)):0);line(cos(a)*r,-10+sin(a)*r,cos(a)*r+cos(a*3)*L,-10+sin(a)*r+sin(a*3)*L,'#a8402a',3);oval(cos(a)*r,-10+sin(a)*r,11,6,'#6b3f22',a)}done()}
const CUM=Array.from({length:46},(_,i)=>({i,r:.12+.88*pow(rand(i*3+1),.7),a:rand(i)*TAU,e:.25+.6*rand(i*7),w:.8+1.5*rand(i*5),R:40+74*pow(rand(i*11),2),m:['tim','vang','lam','do_','ngoc'][i%5],k:['bau','xoan','thanh','bau','nhieu'][floor(rand(i*13)*5)],z:rand(i*17)}));
// thiên hà bay qua bay lại quanh tâm cụm, quỹ đạo dẹt
const viTri=(c,t,sp,RX,RY)=>{const f=c.w*t*sp+c.a*3,u=cos(f)*c.r,v=sin(f)*c.r*(1-c.e);return[u*cos(c.a)*RX-v*sin(c.a)*RX,u*sin(c.a)*RY+v*cos(c.a)*RY]};
KZ.film({
'kho-luu-tru'(s){const n=s.at('old note'),keo=inOut((s.t-n+1.3)/1),bay=outCubic((s.t-n-.05)/1.1),chi=s.on('nineteen thirty-three',.5,.2),k=lerp(1.35,1,outCubic(s.t/2.6)),gan=inOut((s.t-s.at('reported')+.4)/1.2),vong=inOut((s.t-n+1.1)/1.2);bg('#120d08');camera(lerp(lerp(960,1010,keo),1040,gan),lerp(540,455,gan),k*lerp(1,1.08,keo)*lerp(1,1.22,gan));
  const dx=lerp(lerp(560,700,smooth(s.t/2)),1440,vong)+26*sin(s.t*1.3),dy=lerp(lerp(180,330,smooth(s.t/2.2)),400,vong)-150*sin(vong*PI)+16*sin(s.t*2);
  // hành lang tủ sâu hút
  for(let j=7;j>=0;j--){const f=1/(1+j*.55-min(.5,s.t*.03)),w=1050*f,h=620*f,c=mix('#7a4a22','#1a120a',min(1,j*.15+.1));for(const d of[-1,1]){const f2=1/(1+(j+1)*.55-min(.5,s.t*.03)),w2=1050*f2,h2=620*f2;poly([[960+d*w,520-h],[960+d*w2,520-h2],[960+d*w2,520+h2],[960+d*w,520+h]],c);for(let r=0;r<6;r++)for(let q=0;q<2;q++){const u0=(q+.08)/2,u1=(q+.92)/2,v0=(r+.1)/6,v1=(r+.88)/6,p=(u,v)=>{const ww=1/lerp(1/w,1/w2,u),hh=ww*620/1050;return[960+d*ww,520-hh+2*hh*v]};poly([p(u0,v0),p(u1,v0),p(u1,v1),p(u0,v1)],mix(c,'#e0a050',.13));const m=p((u0+u1)/2,(v0+v1)/2);dot(m[0],m[1],11*f,D1)}}}
  poly([[960-1050,1140],[960+1050,1140],[960+190,640],[960-190,640]],'#241509');glow(960,520,260,'#ffd98a',.12);
  glow(dx,dy+80,760,'#ffd75a',.42);
  // ngăn kéo gần nhất bật ra
  const X=1080,Y=690,S=lerp(.86,1.12,keo);softShadow(X,Y+310*S,430,50,.6);at(X,Y,0,S);box(-330,-120+60*(1-keo),660,340,'#3a1f0e',10);poly([[-300,-96],[300,-96],[330,-210*keo-96],[-330+0,-210*keo-96]].map(([a,b],i)=>i>1?[a*.86,b]:[a,b]),'#1c0f07');if(keo>.1){for(let i=0;i<9;i++){const u=i/9;poly([[-268+u*30,-96-u*180*keo],[268-u*30,-96-u*180*keo],[262-u*30,-150-u*180*keo],[-262+u*30,-150-u*180*keo]],['#d9b878','#c79a5a','#e8cd98'][i%3]);box(-200+i*42,-160-u*180*keo,70,16,['#a8402a','#3a6a5a','#8a6a2a'][i%3],3)}}box(-330,-110,660,330,'#a8662e',12);box(-330,-110,660,40,'#d08a44',12);Q(()=>g.roundRect(-296,-54,592,240,8));pen('#7a4419',8);box(-110,-24,220,76,G1,6);box(-78,-2,110,10,'#8a6a3e',4);box(-78,20,156,10,'#8a6a3e',4);box(-80,96,160,34,D1,17);box(-80,92,160,20,D3,10);done();
  if(s.t>n-1.2){puff(X-200,Y-90,s.t-n+1.1,{r:240,c:'#d9b88a88',n:10,dur:1.8});puff(X+210,Y-90,s.t-n+1.05,{r:260,c:'#c9a87a88',n:10,dur:1.9,seed:8})}
  motes(50,{c:['#ffe0a0','#d9b88a'],a:.55,r:6});
  dom(dx,dy,1.05,{dir:vong>.6?-1:1,look:[.8,lerp(.6,.2,bay)],glow:1,smile:.7,mood:bay>.3?.8:0,open:bay>.3?.4:0,lh:[-70,70],rh:[96,40]});
  const bx=290,by=1010,bs=1.28;ba(bx,by,bs,{chan:0,look:[.8,-.1-.3*bay],mood:.5*bay,smile:.4,open:.25*bay,lh:[-80,-20],rh:bay>0?rieng2(bx,by,bs,560,760):rieng2(bx,by,bs,lerp(560,600,keo),800),kr:'mo'});
  if(bay>0){const q=lerp(.35,1.42,bay);glow(990,430,420,'#ffe9b0',.35*bay);toGiay1933(lerp(X,990,bay),lerp(Y-140,410,bay)+8*sin(s.t*2),q*(1+.06*bump(chi,0,.4,.5,1)),-.06+.05*sin(s.t*1.7)+(1-bay)*1.2,{song:gan})}
  done();vignette(.5,'#0a0602')},
'dan-ong'(s){const t=s.t,n=s.at('So fast')-.15,vo=smooth((t-n)/.8),st=s.at('should have'),lk=smooth((t-st-1.5)/.7),hg=s.at('hundreds'),z=inOut((t-hg+.3)/1.3)*(1-inOut((t-n+.35)/.9)),k=lerp(lerp(1.2,1,outCubic(t/1.8)),2.1,z);bg('#2a0838','#7a1660','#e0445a');for(let i=0;i<9;i++)glow(rand(i)*W,rand(i*3)*H,420,['#ff7a4a','#c02a8a','#5a1a8a'][i%3],.3);stars({n:110,seed:8,c:['#ffd9e8','#ffe9b8'],dx:-300*z});
  const [qx,qy]=shake(8*vo,t);camera(lerp(960,1240,z)+qx,lerp(540,330,z)+qy,k);const tt=t*.75+1.8*doc(t,n,n+.8),CX=1010,CY=450,RX=960,RY=500;
  if(lk>0)khoiToi(CX,CY,1000*lk,560*lk,{t,a:.8*lk,seed:3,n:5});
  CUM.slice().sort((a,b)=>a.z-b.z).forEach(c=>{const p=viTri(c,tt,1,RX,RY),q0=(.8+.7*c.z)*1.12,L=6;for(let j=L;j>0;j--){const q=viTri(c,tt-j*.035*(1+vo),1,RX,RY);g.save();fade(.03+(.05+.2*vo)*(1-j/L));dot(CX+q[0],CY+q[1],c.R*q0*.5*(1-j/L*.6),MAU_TH[c.m][3]);g.restore()}thienHa(CX+p[0],CY+p[1],c.R*q0,{mau:c.m,kieu:c.k,seed:1+c.i%4,tilt:.35+.6*rand(c.i),rot:rand(c.i*3)*3,spin:t,hao:.7,N:c.R>70?700:260});
    if(t>st-.2&&lk<1&&c.i%3===0){const d=atan2(p[1],p[0]),r0=hypot(p[0],p[1]),e=frac((t-st+.2)*.8+rand(c.i));g.save();fade((1-lk)*min(1,(1-e)*1.8));g.setLineDash([26,16]);line(CX+p[0],CY+p[1],CX+cos(d)*(r0+900*e),CY+sin(d)*(r0+900*e),'#ffffff',9);g.setLineDash([]);thienHa(CX+cos(d)*(r0+900*e),CY+sin(d)*(r0+900*e),c.R*q0,{mau:c.m,kieu:c.k,seed:1+c.i%4,N:260});g.restore()}});done();
  // đỉnh núi và bóng người bên kính, đứng ở tiền cảnh
  const dy=520*z;g.save();g.translate(-120*z,dy);Q(()=>{g.moveTo(-60,1200);g.lineTo(-60,900);g.lineTo(150,850);g.lineTo(420,880);g.lineTo(640,960);g.lineTo(980,1010);g.lineTo(1300,1090);g.lineTo(1300,1200)});fill('#1c0730');Q(()=>{g.moveTo(-60,900);g.lineTo(150,850);g.lineTo(420,880);g.lineTo(640,960);g.lineTo(980,1010);g.lineTo(1300,1090)});pen('#ff8fc0',7);
  const ax=430,ay=690,rk=-.62+.05*sin(t*(1.4+5*vo));for(const d of[-70,0,70])line(ax,ay,ax+d,880,'#120420',14);at(ax,ay,rk);box(-168,-40,440,80,'#ff9fd0',12);box(-160,-34,428,78,'#1c0a34',12);box(250,-52,34,112,D1,8);box(-200,-20,46,40,'#1c0a34',6);done();const zx=215,zy=760;dang('z',zx,zy,.82,{chan:1,rim:'#ff9fd0',nghieng:.12+.02*sin(t*3),lh:rieng2(zx,zy,.82,ax-120,ay+70),rh:rieng2(zx,zy,.82,ax-10,ay+30)});g.restore();vignette(.25,'#1a0420')},
'bon-tram-lan'(s){const b=s.at('four hundred')-.3,w=s.at('He wrote')-.25,h=inOut((s.t-w)/.45);
  if(h<1){g.save();g.translate(-W*h,0);bg('#d98a3c','#f2b95a','#ffe3a0');stamp('phongzw',0,0,W,H,()=>{box(0,0,W,H,vgrad(0,H,'#1a1a5e','#6a2f8a',[.72,'#e0607a'],'#ffb36a'));for(let i=0;i<150;i++)dot(rand(i)*W,rand(i*3)*700,1.5+3*rand(i*5),'#fff0d0');peaks(880,'#4a2a7a',{n:7,h:330,seed:4,snow:'#ffd9e8'});peaks(960,'#2f1c5e',{n:5,h:260,seed:9,snow:null});box(0,860,W,300,'#1d1240');box(0,852,W,12,'#ff9a7a')});
    const lech=lerp(0,.2,outBack((s.t-b)/.9)),cx=1010,cy=360,A=470,L=[cx-cos(lech)*A,cy-sin(lech)*A],Rr=[cx+cos(lech)*A,cy+sin(lech)*A];camera(960,540,lerp(1.12,1,smooth(s.t/2)));softShadow(cx,866,300,30,.4);path(`M${cx-170} 866Q${cx-150} 800 ${cx-40} 790V${cy}H${cx+40}V790Q${cx+150} 800 ${cx+170} 866Z`,D1);box(cx-40,cy,30,440,D3);line(L[0],L[1],Rr[0],Rr[1],D0,34);line(L[0],L[1]-4,Rr[0],Rr[1]-4,D2,22);dot(cx,cy,42,D1);dot(cx-3,cy-3,32,D3);
    for(const [p,k] of[[L,0],[Rr,1]]){for(const d of[-1,1])line(p[0],p[1],p[0]+d*150,p[1]+230,D0,6);const y=p[1]+230;if(!k){glow(p[0],y-70,300,'#ffe58a',.9);dot(p[0],y-88,46,'#fff6cf');dot(p[0],y-88,32,'#ffffff');box(p[0]-20,y-48,40,34,D1,6);for(let i=0;i<8;i++){const a=i*PI/4+s.t*.4;line(p[0]+cos(a)*64,y-88+sin(a)*64,p[0]+cos(a)*(92+8*sin(s.t*6+i)),y-88+sin(a)*(92+8*sin(s.t*6+i)),'#ffb52e',9)}}
      else{const N=30,cn=floor(clamp((s.t-b+.7)/1.5)*N);for(let i=0;i<cn;i++){const e=outBack((s.t-b+.7-i*.05)/.3),bw=230,bh=62,yy=y-8-(i+1)*bh;at(p[0]+10*sin(i*2.1)+3*sin(s.t*3+i*.4)*i*.12,yy+bh/2-60*(1-e),.03*sin(i*3));box(-bw/2,-bh/2,bw,bh-5,i%2?T3:T2,8);g.setLineDash([16,10]);Q(()=>g.roundRect(-bw/2+5,-bh/2+5,bw-10,bh-15,6));pen(T5,4);g.setLineDash([]);done()}}
      path(`M${p[0]-170} ${y}H${p[0]+170}Q${p[0]+130} ${y+62} ${p[0]} ${y+62}Q${p[0]-130} ${y+62} ${p[0]-170} ${y}Z`,D1);box(p[0]-176,y-10,352,18,D3,9)}
    const zx=300,zy=1000;dang('z',zx,zy,1.32,{chan:0,look:[.8,-.5*smooth((s.t-b)/.6)],smile:s.t>b?-.4:.4,mood:s.t>b?1:.1,open:s.t>b?.5:.1,lh:s.t>b?[-60,-250]:[-90,-30],rh:rieng2(zx,zy,1.32,540,790+10*sin(s.t*3)),kl:'mo'});
    const e=s.on('four hundred',.45,.1,x=>x);if(e>0&&s.t<w-.02)tag(1085,200,'× 400',{p:e*(1-smooth((s.t-w+.3)/.28)),size:130,b:T1,c:D4,pad:40,r:-.04});done();g.restore()}
  if(h>0){g.save();g.translate(W*(1-h),0);Q(()=>g.rect(0,0,W,H));g.clip();const t2=s.t-w,q=clamp((t2-1.1)/(s.d-w-1.5)),toi=smooth(q*1.6);bg('#2c4a4a','#40696a','#6a9a8c');for(let i=0;i<14;i++)box(i*150,0,70,820,'#36595a55');box(0,840,W,300,'#27383f');box(0,826,W,20,'#7a5a3a');
    // cửa sổ: ngày đêm xoay vòng
    const f=q*9;for(const x of[1330]){box(x-20,110,480,480,'#5a3a24',8);box(x,130,440,440,mix('#9fe0ff','#101a4a',.5+.5*cos(f*TAU+PI)));const a=frac(f)*TAU-PI;clip(()=>g.rect(x,130,440,440),()=>{dot(x+220+cos(a)*200,470+sin(a)*260,46,'#ffe58a');dot(x+220-cos(a)*200,470-sin(a)*260,38,'#e8ecff');const mua=floor(f)%4;hills(520,['#7bc96a','#4aa85a','#e08a3a','#e8f4ff'][mua],{amp:26,seed:4,base:900})});box(x+212,130,16,440,'#5a3a24');box(x,340,440,16,'#5a3a24')}
    dim(.28*toi,'#0c1c1c');
    // lịch bong từng tờ
    const nam=1933+floor(q*36.9);box(130,150,330,360,'#7a2a1c',10);box(118,140,330,360,G2,10);box(118,140,330,84,SH2,[10,10,0,0]);text(283,360,String(nam),118,{c:MUC,w:900,qa:h>=1});for(let i=0;i<8;i++){const u=frac(q*9+i/8);if(q>0&&q<1){g.save();fade(1-u);at(590+260*u+40*sin(i)*u,330+640*u*u-140*u,u*4+.3*i*u,1,.35+.65*abs(cos(u*7)));box(-80,-90,160,180,i%2?G2:G1,6);done();g.restore()}}
    // khay thư đến, một tờ giấy, mạng nhện
    softShadow(860,900,330,30,.5);box(600,700,520,190,'#6a3f24',12);box(620,690,480,150,'#2a1810',8);const ro=clamp(t2/.8);toGiay1933(860,lerp(-200,690,pow(ro,2))+(ro>=1?8*exp(-(t2-.8)*5)*sin(t2*30):0),1.0,lerp(.5,-.07,ro),{qa:ro>=1});box(580,790,560,120,'#8f5a34',12);box(580,790,560,26,'#b87a48',12);box(790,840,140,34,G1,4);
    g.save();fade(toi);g.save();g.translate(2230,130);g.scale(-1,1);for(let i=0;i<7;i++){const a=-.1-i*.24;line(1130,560,1130+cos(PI+a*1)*420,560-sin(PI+a)*-0+sin(-a)*330,'#ffffff99',3)}for(let r=1;r<6;r++)Q(()=>{for(let i=0;i<7;i++){const a=-.1-i*.24,x=1130-cos(a)*r*76,y=560+sin(-a)*r*60;i?g.quadraticCurveTo(x+14,y-10,x,y):g.moveTo(x,y)}}),pen('#ffffff88',3);const nx=950+20*sin(s.t),ny=620+70*sin(s.t*.8);line(950,470,nx,ny,'#ffffff99',3);dot(nx,ny+16,24,'#1b1430');dot(nx,ny-6,14,'#1b1430');for(const d of[-1,1])for(let i=0;i<3;i++)curve(nx+d*14,ny+10,nx+d*44,ny-14+i*18,nx+d*46,ny+16+i*18,'#1b1430',5);eyes(nx,ny-8,5,{gap:2.4});g.restore();for(let i=0;i<30;i++)oval(600+rand(i)*500,788-4*rand(i*3),16+16*rand(i*5),6,'#c9d4c8');g.restore();
    g.restore()}},
'khi-nong'(s){const x=s.at('X-ray')-.2,q=s.at('a receipt'),qu=inOut((s.t-x)/(q-x+.2)),X=lerp(lerp(-420,70,outCubic((s.t-.25)/1.3)),2350,qu),gk=smooth((s.t-s.at('gas between')+.3)/.8)*(1-smooth((s.t-s.at('tens of millions')+1)/.9)),tt=s.t*.35+4;bg('#0c0a2e','#1b1450','#2c1a66');stars({n:160,seed:31});
  const cum=()=>CUM.forEach(c=>{const p=viTri(c,tt,1,820,440),z=.7+.6*c.z;thienHa(960+p[0],530+p[1],c.R*z,{mau:c.m,kieu:c.k,seed:1+c.i%4,tilt:.35+.6*rand(c.i),rot:rand(c.i*3)*3,spin:s.t*.5,hao:.5,N:260})});
  camera(960-40*gk,540-30*gk,lerp(1,1.04,smooth((s.t-q)/3))*lerp(1,1.55,gk));
  // khí nóng chỉ hiện ở phần kính tia X đã quét qua
  const khi=()=>{box(-200,-200,2400,1500,'#4a0a3a');glow(960,530,1150,'#ff5a3a',.95);const cs=['#c21f4e','#ff4a3a','#ff8a2f','#ffc04a','#fff0b0'];for(let j=0;j<5;j++)for(let i=0;i<8-j;i++){const a=i/(8-j)*TAU+s.t*.12*(j%2?1:-1)+j,r=(560-j*125)*(.62+.38*rand(i+j*9)),k=250-j*34;g.save();fade(.62);blob(960+cos(a)*r*1.35,530+sin(a)*r*.78,k*(1+.05*sin(s.t*2+i)),cs[j],{seed:i+j*7,t:s.t,sp:1.1,amp:.11});g.restore()}for(let i=0;i<40;i++){const a=rand(i)*TAU,r=100+720*rand(i*3),z=s.t*(3+3*rand(i));dot(960+cos(a)*r*1.25+12*sin(z),530+sin(a)*r*.7+12*cos(z*1.2),4+4*rand(i*7),'#fff6cf')}};
  if(qu>0){g.save();fade(min(1,qu*30));Q(()=>g.rect(-200,-200,X+200,1600));g.clip();khi();g.restore()}cum();
  // kính thiên văn tia X bay ngang
  if(qu<1){const y=560+24*sin(s.t*1.6);g.save();fade(.35);poly([[X,y-20],[X+12,y-20],[X+60,-260],[X-60,-260]],'#8ff6ff');poly([[X,y+20],[X+12,y+20],[X+60,1340],[X-60,1340]],'#8ff6ff');g.restore();box(X-7,-260,14,1600,'#d9fdffcc');at(X+30,y,.0,1.25);for(const d of[-1,1]){box(-60,d>0?86:-86-190,96,190,'#1f56b8',8);for(let k=0;k<4;k++)box(-52,(d>0?96:-268)+k*45,80,34,'#4f9dff',4);box(-22,d>0?56:-90,22,40,'#c9d2ea')}box(-250,-66,390,132,'#e8ecff',26);box(-250,6,390,60,'#a9b2d8',[0,0,26,26]);box(-200,-66,70,132,D2);box(-200,6,70,60,D1);box(120,-84,52,168,'#c9d2ea',12);box(120,6,52,78,'#8f98c4',[0,0,12,12]);dot(172-20,0,46,'#1b1430');dot(152,0,30,'#5ff0ff');path('M-250-50L-330-92V92L-250 50Z','#ffb52e');done()}
  // nhiệt kế
  const e=s.on('tens of millions',.6,.3,x=>x);if(e>0){const k=outBack(e);at(1730,560,0,k);box(-52+8,-370+12,104,650,'#0b032288',52);box(-52,-370,104,650,G3,52);dot(0,270,92,G3);dot(0,270,70,SH2);dot(-6,264,56,SH);const l=lerp(60,560,outCubic((s.t-s.at('tens of millions'))/1.4));box(-22,-340,44,600,'#e8d9d0',22);box(-22,260-l,44,l,SH,22);for(let i=0;i<9;i++)line(28,-300+i*56,48,-300+i*56,MUC,5);done()}done()},
'van-chua-du'(s){const ad=s.at('adds it'),nho=s.at('gets smaller'),con=s.at('still huge'),co=inOut((s.t-nho+.1)/.8),day=clamp((s.t-ad+1.6)/2.6),w=lerp(980,800,co),h=lerp(800,690,co),X=1330,Y=960,x0=X-w/2,y0=Y-h,f0=.24*outCubic(day),tr=s.t>con-.1?smooth((s.t-con+.1)/.6):0;
  bg('#f2a23c','#f8c65a','#ffe7a0');stamp('kho',0,0,W,H,()=>{box(0,0,W,H,vgrad(0,H,'#d9782f','#f6bd58'));for(let i=0;i<12;i++){box(i*170,0,160,900,i%2?'#e08a38':'#e6964080');box(i*170+150,0,10,900,'#b85f28')}box(0,900,W,200,'#7a2f2a');box(0,900,W,16,'#c0532f');for(let i=0;i<8;i++)line(i*280,916,i*280-160,1080,'#5a1f22',6)});
  camera(960,540,lerp(1.06,1,smooth(s.t/3)));
  box(70,396,400,26,'#8f3f22',6);box(70,396,400,9,'#d9703a',6);for(const x of[110,410]){box(x,422,20,46,'#8f3f22',4)}for(let i=0;i<3;i++)loSao(140+i*130,396,.42,i,1,s.t);
  // đống khí nóng bên trái vơi dần
  const con2=1-.62*day;glow(210,840,420*con2+80,'#ffcf5a',.55);for(let i=0;i<34;i++){const l=i<14?0:i<26?1:2,r=(rand(i*3)-.5),hh=[330,260,170][l]*con2,wd=[520,360,200][l]*con2,y=930-rand(i*7)*hh*(1-abs(r)*1.5);blob(210+r*wd,max(y,620),(70-l*14)*(.5+.5*con2)*(.7+.5*rand(i)),['#d9362f','#ff7a2f','#ffc84a'][l],{seed:i,t:s.t,sp:1.4,amp:.16})}for(let i=0;i<9;i++){const u=frac(s.t*.55+i/9),x=210+(rand(i)-.5)*360*con2+22*sin(u*6+i);g.save();fade((1-u)*.75);blob(x,880-300*con2*.6-260*u,34*(1-u*.6),i%2?'#ffc84a':'#ff8a3a',{seed:i,t:s.t});g.restore()}
  // cái ô: đáy có một lớp khí
  softShadow(X,Y+6,w*.56,30,.45);oTrong(x0,y0,w,h,{t:s.t,lw:15});clip(()=>g.roundRect(x0,y0,w,h,14),()=>{const yy=Y-h*f0;Q(()=>{g.moveTo(x0-20,Y+20);for(let i=0;i<=16;i++)g.lineTo(x0-20+i*(w+40)/16,yy+12*sin(i*.9+s.t*2.4));g.lineTo(x0+w+20,Y+20);g.closePath()});fill(vgrad(yy,Y,'#ffd35a','#ff7a2f','#d93a2f'));for(let i=0;i<14;i++)blob(x0+rand(i)*w,Y-rand(i*3)*h*f0*.8,26+30*rand(i*5),['#ff9a3a','#ffc84a','#ff5f35'][i%3],{seed:i,t:s.t})});
  // các vì sao trong cụm: một nhúm bé tí
  for(let i=0;i<7;i++)spark(x0+70+i*24,Y-h*f0-14-6*sin(s.t*3+i),15,'#fff6cf');
  // bà xúc khí đổ vào
  const c=frac((s.t+.2)/1.15),lam=s.t<nho-.1,go=lam?c<.45?smooth(c/.45):1-smooth((c-.55)/.45):0,bx=lerp(560,640,go),by=768,bs=1.0,xe=lam?[lerp(400,840,go),lerp(840,560,sin(go*PI/2))]:[770,700],a=lam?lerp(-2.5,-.5,go):-1.5;
  ba(bx,by,bs,{look:lam?[lerp(-.7,.8,go),.3]:[.7,-.7],smile:tr?-.7:lam?1:.7,open:tr?.15:lam?.4:0,mood:tr?.9:.4,dau:tr*.1,lh:rieng2(bx,by,bs,lerp(lerp(bx,xe[0],.42)-10,bx-112,tr),lerp(lerp(by-90,xe[1],.42),by+34,tr)),rh:rieng2(bx,by,bs,lerp(lerp(bx,xe[0],.7),bx+112,tr),lerp(lerp(by-90,xe[1],.7),by+34,tr)),kl:'nam',kr:'nam',buoc:0,hold:()=>{}});
  const ro=inCubic((s.t-con+.05)/.42),na=s.t>con+.37?10*abs(sin((s.t-con-.37)*13))*exp(-(s.t-con-.37)*5):0;at(lerp(xe[0],820,ro),lerp(xe[1],968,ro)-na,lerp(atan2(xe[1]-(by-90),xe[0]-bx),.03,ro));box(-300,-10,300,20,'#8a4a24',9);box(-300,-10,300,8,'#c07a40',6);path('M-20-54H70Q130-50 146 0Q130 50 70 54H-20Z','#8d98b5');path('M-20-54H70Q130-50 146 0H-20Z','#c3cce0');if(lam&&c>.02&&go>.08&&c<.5){blob(50,-20,56,'#ff7a2f',{t:s.t});blob(44,-34,38,'#ffc84a',{t:s.t,seed:4})}done();
  if(lam&&c>.45&&c<.9){const u=(c-.45)/.45;for(let i=0;i<8;i++)dot(880+u*(260+40*i)+10*i,540+60*rand(i)-90*sin(u*PI*.6)+470*u*u,28*(1-u*.5),['#ff7a2f','#ffc84a','#ff5f35'][i%3])}
  for(let i=0;i<3;i++)if(tr>0){const u=frac(s.t*.9+i/3);dot(bx+96+20*u,by-330+90*u,8*(1-u)+2,'#7fd8ff')}done()}
});

// ==== src/60-hoa-don.js
// CẢNH 25–30: ánh sáng bị bẻ cong, rồi cuộc lục tìm hóa đơn thất lạc
KZ.enter({'be-cong':{type:'iris',x:1330,y:560,len:.6},'do-tat-den':{type:'fade',len:.3,c:'#0b1030'},'chop-sao':{type:'push',dir:'left',len:.5},'hoa-don-song-vo-tuyen':{type:'flash',c:'#ffffff',len:.35},'ba-phan-tu':{type:'fade',len:.3,c:'#4a2a6a'}});
// chum tia đi ngang, bị khối nặng ở (cx,cy) kéo cong về tiêu điểm phía phải
const tiaCong=(y0,x,cx,cy,m)=>{const b=y0-cy,k=smooth((x-cx+260)/520);return y0-m*k*(x-cx+90)*b/(abs(b)+60)*.52-(x>cx+260?0:0)};
KZ.film({
'be-cong'(s){const t=s.t,g1=s.at('weight bends')-.45,p=s.at('curved piece')-1.15,q=inOut((t-p)/1.0),same=s.at('same answer')-.3,di=clamp((t+.15)/1.5),m=.95*smooth((t-g1)/1);
  bg('#03081f','#0c1c55','#1d2f86');stars({n:240,seed:33});nebula(['#1c4fb8','#3a1a9a'],{seed:3,a:.35});
  if(q<1){g.save();fade(1-q*1.4);camera(lerp(960,900,q),540,lerp(1.05,1.9,q));const cx=900,cy=540;khoiToi(cx,cy,430,400,{t,a:.95,seed:6,n:5});for(let i=0;i<16;i++){const c=CUM[i],v=viTri(c,t*.4,1,330,270);thienHa(cx+v[0],cy+v[1],c.R*.5,{mau:'vang',kieu:c.k,seed:1+c.i%4,tilt:.5,rot:i,spin:t*.4,N:260})}
    // thiên hà xanh phía xa và các tia sáng
    thienHa(120,540,170,{mau:'lam',seed:3,tilt:.85,rot:-.3,spin:t*.3,hao:1});for(let i=-4;i<=4;i++){if(!i)continue;const y0=540+i*66,X=lerp(150,1720,di);Q(()=>{for(let x=150;x<=X;x+=14)g.lineTo(x,tiaCong(540+i*66*smooth((x-40)/520),x,cx,cy,m))});pen('#5fd8ff44',18);Q(()=>{for(let x=150;x<=X;x+=14)g.lineTo(x,tiaCong(540+i*66*smooth((x-40)/520),x,cx,cy,m))});pen('#a8f0ff',6);for(let j=0;j<4;j++){const x=lerp(150,1720,frac(t*.45+j/4+i*.07));if(x<X)dot(x,tiaCong(540+i*66*smooth((x-40)/520),x,cx,cy,m),9,'#ffffff')}}
    at(1760,540,PI);box(-20,-58,190,116,'#e9e4ff',16);box(-20,10,190,48,'#a9a2d6',[0,0,16,16]);box(-34,-70,40,140,D2,8);box(150,-36,60,72,'#7d74b8',8);done();oval(1740,540,14,54,'#0b1a4a');done();g.restore()}
  if(q>.35){const a=smooth((q-.35)/.5),e=smooth((t-same)/.6),z=lerp(1.35,1,outCubic((t-p-.4)/2));g.save();fade(a);bg('#03081f','#0c1c55','#1d2f86');stars({n:240,seed:35,t});camera(960,540,z);const cx=960,cy=540,R=330+10*sin(t*1.2);
    khoiToi(cx,cy,300,280,{t,a:.35+.5*e,seed:6});
    // kính cong: vành thủy tinh, sau đó ảnh thiên hà xanh kéo thành cung
    g.save();fade(.55*(1-e*.4));ring(cx,cy,470,'#bff4ff',10);ring(cx,cy,440,'#ffffff',4,PI*1.05,PI*1.42);dot(cx,cy,470,rgrad(cx,cy,280,470,'#8fe8ff00','#8fe8ff44'));g.restore();
    const mo=smooth((t-p-.5)/1.1);[[.2,1.15,1,0],[1.75,.75,1.16,1],[2.9,1.3,.95,2],[4.6,.95,1.1,3],[5.75,.5,1.22,4]].forEach(([b,L,k,i])=>{const l=L*mo,r=R*k,w=30+8*(i%3);for(const [c,ww,al] of[['#1f64d0',w*1.9,.45],['#39b6f2',w,1],['#d8f8ff',w*.32,1]]){g.save();fade(al);ring(cx,cy,r,c,ww,b-l/2+.05*sin(t*.5+i),b+l/2+.05*sin(t*.5+i));g.restore()}for(let j=0;j<3;j++){const f=b+(j-1)*l*.32;spark(cx+cos(f)*r,cy+sin(f)*r,16,'#ffffff')}});
    CUM.slice(0,30).forEach(c=>{const v=viTri(c,t*.3,1,400,300);thienHa(cx+v[0],cy+v[1],c.R*.62,{mau:c.i%4?'vang':'do_',kieu:c.k,seed:1+c.i%4,tilt:.6,rot:c.i,spin:t*.4,N:260})});
    // đáp số trùng nhau: ô trống khít khối tối
    if(e>0){const w=lerp(1500,720,outBack(e)),h=lerp(1200,650,outBack(e));g.save();fade(e);g.setLineDash([44,28]);g.lineDashOffset=-t*50;Q(()=>g.roundRect(cx-w/2,cy-h/2,w,h,30));pen(T0,26);Q(()=>g.roundRect(cx-w/2,cy-h/2,w,h,30));pen(T5,14);g.setLineDash([]);g.restore();shock(cx,cy,t-same-.35,{r:900,c:T5,w:22})}
    done();g.restore()}
  vignette(.35,'#02041a')},
'do-tat-den'(s){const t=s.t,a=s.at('dead stars'),b=s.at('lonely planets'),c=s.at('black holes'),V=[[620,520],[1900,470],[3120,560]],u=lerp(lerp(lerp(40,V[0][0]-450,inOut((t-a+1.5)/1.3)),V[1][0]-480,inOut((t-b+.65)/.8)),V[2][0]-600,inOut((t-c+.65)/.8)),dy=lerp(330,300,.5)+40*sin(t*1.7),cam=u+430;
  bg('#02040f','#060a22','#0b1030');stars({n:120,seed:41,dx:-cam*.12,a:.5});for(let i=0;i<5;i++)rock(i*760-cam*.35+400,150+(i%2)*760,90+30*(i%3),{c:'#10142e',seed:i+3,rot:t*.05+i});
  g.save();g.translate(960-cam,0);const L=[u+60,dy+90];glow(L[0]+140,L[1]+80,860,'#ffd75a',.42);
  const lo=(x,y)=>.10+.9*smooth(1.25-hypot(x-L[0]-140,y-L[1]-80)/760);
  // sao chết: cục than còn nứt đỏ
  {const [x,y]=V[0],k=lo(x,y);sphere(x,y,230,mix('#0a0c1c','#6a5566',k),{ang:-2.4,draw:R=>{for(let i=0;i<9;i++){const f=rand(i+2)*TAU,r=R*(.2+.6*rand(i*3));Q(()=>{g.moveTo(cos(f)*r,sin(f)*r);for(let j=1;j<5;j++)g.lineTo(cos(f+j*.16)*(r+(rand(i+j)-.5)*90),sin(f+j*.16)*(r+(rand(i*2+j)-.5)*90))});pen(alpha('#ff6a3a',.15+.75*k*(.6+.4*sin(t*3+i))),9)}}});g.save();fade(k);eyes(x+10,y-20,30,{gap:2.6,look:[.4,-.4],shut:.45+.5*(1-smooth((t-a+.2)/.4)),mood:.6,c:'#ffe9d0'});mouth(x+10,y+60,44,{smile:-.3});g.restore();for(let i=0;i<5;i++)dot(x-300+i*150,y+300-20*(i%2),16,mix('#0a0c1c','#54465a',lo(x-300+i*150,y+300)))}
  // hành tinh lạc: đóng băng, quàng chăn
  {const [x,y]=V[1],k=lo(x,y);sphere(x,y,250,mix('#080c1e','#4f86a8',k),{ang:-2.4,draw:R=>{for(let i=0;i<7;i++){poly([[-R+i*80,-R*.2+40*sin(i*2)],[-R+i*80+60,-R*.5+40*sin(i)],[-R+i*80+120,-R*.1]],mix('#0a1024','#a8dcec',k))}oval(0,R*.95,R*1.1,R*.42,mix('#0a1024','#e6f8ff',k))}});Q(()=>{g.moveTo(x-250,y+40);g.quadraticCurveTo(x,y+230,x+250,y+30);g.quadraticCurveTo(x+300,y+190,x+180,y+260);g.quadraticCurveTo(x,y+350,x-190,y+250);g.quadraticCurveTo(x-300,y+170,x-250,y+40)});fill(mix('#0c0a1c','#c9445a',k));for(let i=0;i<6;i++)line(x-200+i*80,y+110+30*sin(i*.6),x-190+i*76,y+260,mix('#0c0a1c','#ff8a7a',k),12);g.save();fade(k);eyes(x+3*sin(t*30),y-30,32,{gap:2.6,look:[-.4,-.4],mood:1});mouth(x+3*sin(t*30),y+36,40,{smile:-.4,open:.2});g.restore();for(let i=0;i<8;i++){const f=frac(t*.3+i/8);g.save();fade(k*sin(f*PI));spark(x-300+rand(i)*600,y-290+500*f,14,'#dff6ff',t+i);g.restore()}}
  // lỗ đen: đĩa mờ quanh hố, ánh đèn bị cong
  {const [x,y]=V[2],k=lo(x,y);glow(x,y,520,'#ff8a3a',.35*k);for(let i=0;i<9;i++){g.save();fade(.18+.7*k);Q(()=>g.ellipse(x,y,420-i*24,104-i*7,-.18,PI,TAU));pen(['#7a2a1a','#d9602a','#ffb04a','#fff0b0'][i>>1>3?3:i>>1],16);g.restore()}dot(x,y,190,'#000004');ring(x,y,198,alpha('#ffd9a0',.2+.8*k),12);for(let i=0;i<9;i++){g.save();fade(.18+.7*k);Q(()=>g.ellipse(x,y,420-i*24,104-i*7,-.18,0,PI));pen(['#7a2a1a','#d9602a','#ffb04a','#fff0b0'][i>>1>3?3:i>>1],16);g.restore()}for(let i=0;i<14;i++){const f=t*1.4+i*.45,r=1-frac(t*.25+i/14)*.55;spark(x+cos(f)*430*r,y+sin(f)*110*r-20*cos(f),13,'#ffe0a8')}}
  dom(u,dy,1.25,{look:[.8,.5],glow:1,smile:.5,mood:t>c?.9:.2,open:t>c-.1?.5:.15,lh:[-60,80],rh:[100,30]});g.restore();
  for(let i=0;i<3;i++)rock(i*1500-cam*1.5+1300,i%2?60:1040,170,{c:'#03050f',seed:i+20,rot:i});vignette(.45,'#01020a')},
'chop-sao'(s){const t=s.t,a=s.at('passes in front'),b=s.at('brighter'),u=lerp(-1,1,clamp((t-a+1.6)/(2*(b-a+1.6)))),mu=max(.035,hypot(u*1.25,.06)),A=(mu*mu+2)/(mu*sqrt(mu*mu+4)),sg=clamp((A-1)/7),sx=1060,sy=390;
  bg('#070a2c','#1b1e6a','#4a2f94',[1,'#c05a94']);stars({n:260,seed:51});nebula(['#2a4ab0','#8a3aa0'],{seed:8,a:.4});camera(960,540,lerp(1.0,1.12,smooth((t-1)/(b-1))*(1-smooth((t-b-.9)/1.2))));
  if(sg>.05)rays(sx,sy,{c:'#fff0b0',a:.3*sg,n:18,r:1700,sp:.02});glow(sx,sy,260+620*sg,'#ffe28a',.5+.5*sg);
  const r=120+26*sg,x=sx+u*1100,y=sy-u*120,ph=1-smooth((abs(u)-.22)/.15);
  // hai ảnh cong tách ra, khi thẳng hàng thì khép thành vòng
  if(ph<1){g.save();fade(1-ph);dot(sx,sy,r,rgrad(sx-20,sy-24,0,r,'#ffffff','#ffe58a','#ffb52e'));eyes(sx+8,sy-10,18,{gap:2.6,look:[clamp((x-sx)/500,-1,1),0]});mouth(sx+8,sy+28,30,{smile:.7,open:sg});g.restore()}
  if(ph>0){const L=PI*(.35+.65*smooth(1-abs(u)*4)),f0=atan2(y-sy,x-sx);g.save();fade(ph);for(const d of[0,PI])for(const [c,w] of[['#ffb52e',64],['#ffe58a',40],['#ffffff',16]])ring(sx,sy,226,c,w*(.7+.5*sg),f0+d-L,f0+d+L);g.restore()}
  // cục tối lướt ngang, có viền tím đứt
  softShadow(x,y,190,180,.35);sphere(x,y,128,'#1a1338',{draw:R=>{for(let i=0;i<8;i++)dot((rand(i)-.5)*R*1.5,(rand(i*3)-.5)*R*1.5,14+16*rand(i*5),'#120c2a')}});g.setLineDash([22,16]);g.lineDashOffset=-t*30;ring(x,y,136,T4,6);g.setLineDash([]);
  done();
  // người gác: máy ghi vẽ đường sáng dần, mỏm núi tiền cảnh
  Q(()=>{g.moveTo(-50,1200);g.lineTo(-50,860);g.quadraticCurveTo(300,780,620,850);g.quadraticCurveTo(1200,960,1970,820);g.lineTo(1970,1200)});fill('#140c36');Q(()=>{g.moveTo(-50,860);g.quadraticCurveTo(300,780,620,850);g.quadraticCurveTo(1200,960,1970,820)});pen('#7a5ac0',8);
  const n=clamp((t+.05)/(s.d-.5)),pt=k=>{const uu=lerp(-1,1,clamp((k*(s.d-.5)-a+1.6)/(2*(b-a+1.6)))),m=max(.035,hypot(uu*1.25,.13)),q=(m*m+2)/(m*sqrt(m*m+4));return[lerp(170,1750,k),1030-min(170,(q-1)*24)]};box(120,840,1680,220,'#0a0726ee',24);Q(()=>g.roundRect(120,840,1680,220,24));pen('#5a48b0',6);for(let i=1;i<14;i++)line(120+i*120,850,120+i*120,1050,'#2a2166',3);Q(()=>{for(let k=0;k<=n;k+=.006){const p=pt(k);g.lineTo(p[0],p[1])}});pen('#ffd75a66',22);Q(()=>{for(let k=0;k<=n;k+=.006){const p=pt(k);g.lineTo(p[0],p[1])}});pen('#ffe58a',9);const e=pt(n);glow(e[0],e[1],70,'#ffe58a',.9);dot(e[0],e[1],15,'#fff')},
'mot-lan-chop'(s){const t=s.t,q7=s.at('seven million'),y7=s.at('almost seven'),d=s.at('thirty-nine')-.6,o=s.at('one',2)-.12,nam=clamp((t-y7+.6)/(d-y7+.6))*7,mua=max(0,floor(nam))%4;
  // dải sao dày: đám mây Magellan
  bg('#050a30','#142470','#33318f');stamp('magellan',0,0,W,H,()=>{for(let i=0;i<14;i++)glow(500+rand(i)*1000,210+rand(i*3)*330,240+160*rand(i*5),['#5a6ad0','#a06ad0','#6fb0e0'][i%3],.35);for(let i=0;i<2600;i++){const a=rand(i)*TAU,r=pow(rand(i*1.7),.7);dot(1000+cos(a)*r*900+60*sin(i),370+sin(a)*r*330,.9+2.6*pow(rand(i*3),4),['#ffffff','#ffe9b8','#b9d8ff','#ffc9d9'][i%4])}});stars({n:70,seed:3});
  const zx=outCubic((t+.2)/2.2);camera(lerp(1080,960,zx),lerp(420,540,zx),lerp(1.6,1,zx));
  // đồi đổi mùa
  const cs=[['#2f8f6a','#1f6a58'],['#6a9a3a','#3f6f3a'],['#c0703a','#8a4030'],['#dfe9ff','#9fb0e0']][mua];hills(900,cs[1],{seed:5,amp:36});hills(980,cs[0],{seed:8,amp:22});for(let i=0;i<22;i++){const k=frac(rand(i)+t*(.35+.2*rand(i*3)));if(nam>0&&nam<7){const c=['#ffb3d0','#8fe08a','#ff9a4a','#ffffff'][mua];dot(frac(rand(i*7)-t*.1)*W,k*H,mua===3?6:9,c)}}
  // đài nhỏ và người gác ngủ gật, râu dài dần
  at(1560,900,0,1.05);box(-150,-90,300,110,'#c9c4ea');box(50,-90,100,110,'#9a92cc');Q(()=>g.arc(0,-90,160,PI,TAU));fill('#f3f0ff');Q(()=>{g.arc(0,-90,160,-PI*.4,0);g.lineTo(60,-90)});fill('#c0badf');at(-10,-120,-.6);box(-34,-190,68,200,'#ff7a5a',10);box(-42,-200,84,24,D2,6);done();box(-60,-40,44,60,'#4a4480',[22,22,0,0]);done();
  const zz=clamp(nam/1.2)*(1-smooth((t-o)/.15)),nx=560,ny=930;line(nx-150,ny+60,nx+30,ny-90,'#8a4430',18);line(nx+90,ny+60,nx-90,ny-60,'#8a4430',18);Q(()=>{g.moveTo(nx-190,ny-190);g.quadraticCurveTo(nx-60,ny+30,nx+140,ny-40)});pen('#e8c070',26);
  const nay=t>o?-60*abs(sin(clamp((t-o)/.6)*PI)):0;at(nx-90,ny-150+nay,-.35*zz);const F=FOLK[1];path('M-40 40C-50 100 60 150 150 120L160 80C80 80 60 60 50 20Z','#3f6fd0');limb(130,100,270,130,60,90,1,'#25306a',36);dot(0,0,64,F.hair);dot(6,8,56,F.skin);eyes(12,-2,11,{gap:3.2,look:[.4,-.8],shut:zz>.5?1:0});const rau=20+26*nam;path(`M-34 24Q8 40 46 24Q${50} ${40+rau*.6} ${10} ${50+rau}Q${-34} ${40+rau*.6} -34 24Z`,'#e6e2f4');if(t>o)mouth(8,30,30,{open:.8,c:'#5a1f2a'});box(-60,-64,120,26,'#c9334f',12);dot(0,-74,18,'#ffd667');limb(-20,50,t>o?60:90,t>o?-110:70,60,70,-1,'#3f6fd0',28);done();
  if(zz>.5)for(let i=0;i<3;i++){const k=frac(t*.45+i/3);at(nx-30+90*k,ny-240-170*k,.2*sin(t*2+i),.6+.8*k);g.save();fade(sin(k*PI));duong([[-16,-16],[16,-16],[-16,16],[16,16]],'#ffffff',9);g.restore();done()}
  // 39 vòng chờ chớp treo trên trời
  for(let i=0;i<39;i++){const e=outBack((t-d-i*.022)/.35);if(e<=0)continue;const x=250+(i%13)*120+(floor(i/13)%2)*50,y=130+floor(i/13)*140+18*sin(i*1.7),me=i===21,k=me?smooth((t-o)/.12)*(1-.35*smooth((t-o-.3)/.8)):0;at(x,y,0,e);if(me&&t>o-.02){glow(0,0,260*k,'#ffe58a',.9);spark(0,0,110*k,'#ffffff',t);dot(0,0,34*k,'#fff6cf')}g.setLineDash([12,9]);g.lineDashOffset=-t*20;ring(0,0,40,me&&k>0?'#ffffff':'#ffe58a',me&&k>0?8:5);g.setLineDash([]);done();if(me)shock(x,y,t-o,{r:620,c:'#fff0b0',w:26})}
  done();const e1=s.on('thirty-nine',.45,.1,x=>x),e2=clamp((t-o)/.4);if(e1>0&&e2<=0)tag(960,610,'39',{p:e1,size:130,b:'#1b1450',c:D3,pad:44});if(e2>0)tag(1000,660,'1',{p:e2,size:150,b:SH2,c:'#fff',pad:52,r:.04});vignette(.25,'#04061f')},
'hoa-don-song-vo-tuyen'(s){const t=s.t,h=s.at('half'),f=s.at('radio flashes')-.25,w=s.at('weighed')-.15,mo=clamp((t-f)/(w-f+.2)),L=lerp(180,1500,mo);
  bg('#070620','#150f45','#241a62');stars({n:170,seed:61});const FX=[430,640,860,1060,1260];
  const z0=smooth((t-h+.7)/1.1);camera(lerp(1330,960,z0),lerp(640,540,z0),lerp(1.6,1,z0));
  // mạng khí loãng: gần như vô hình, sáng lên khi chớp đi qua
  FX.forEach((x,i)=>{const sg=smooth((L-x)/120)*(t>f?1:0),a0=.09+.05*sin(t*2+i);for(let j=0;j<4;j++){const X=y=>x+70*sin(y*.004+i*1.7+j*.5+t*.15)+j*24-36;g.save();fade(a0+.62*sg*(1-j*.13));Q(()=>{for(let y=-60;y<=1140;y+=40)g.lineTo(X(y),y)});pen(['#ff9a3a','#ffc84a','#ffe9a0','#ff7a5a'][j],[70,40,14,26][j]);g.restore()}for(let k=0;k<9;k++){const y=frac(rand(i*9+k)+t*.02)*1160-40;g.save();fade(.15+.85*sg);hatVang(x+70*sin(y*.004+i*1.7+t*.15)+(rand(k+i)-.5)*70,y,12+7*rand(k),{mat:0});g.restore()}});
  // thiên hà nguồn và chớp trải thành bảy sắc
  thienHa(130,540,230,{mau:'ngoc',seed:4,tilt:.6,rot:.4,spin:t*.3,hao:.9});if(t>f-.1){const k=exp(-max(0,t-f)*3);glow(160,540,520*k+60,'#ffffff',.9*k+.3);shock(160,540,t-f,{r:700,c:'#d9ffff',w:30})}
  if(mo>0){const cs=['#7a5cff','#3f9bff','#38e0c0','#9cf05a','#ffe04a','#ff9a3a','#ff5d6a'];cs.forEach((c,i)=>{const tre=(i)*.016*(.4+1.6*mo)*1100*mo,X=min(1900,(mo<1?L:1500+(t-w)*900)-tre*1.6);if(X<180||X>1580)return;for(const [ww,al,cc] of[[58,.25,c],[26,.95,c],[8,1,'#ffffff']]){g.save();fade(al);Q(()=>{g.moveTo(X-20,540-230);g.quadraticCurveTo(X+40,540,X-20,540+230)});pen(cc,ww);g.restore()}});g.save();fade(.5);line(190,540,min(L,1500),540,'#ffffff',5);g.restore()}
  // mười phần vật chất thường: một nửa cứ như bốc hơi
  for(let i=0;i<10;i++){const e=outBack((t-h+.75-i*.07)/.4),x=360+(i%5)*190,y=390+floor(i/5)*250+14*sin(t*1.6+i),mat=i%2?smooth((t-h-.35-i*.09)/.4):0,di=smooth((t-f-.0)/.5),tr=smooth((t-w+.1)/.4);if(e<=0||di>=1)continue;at(x+di*(i%2?0:0),y-di*60,0,e*(1-di));if(mat<1){g.save();fade(1-mat);hatVang(0,0,72,{look:[.4*sin(t+i),0],mood:t>h?.7:0,smile:t>h+.4?-.2:.7});g.restore()}if(mat>0){g.save();fade(mat);g.setLineDash([18,13]);g.lineDashOffset=-t*26;ring(0,0,72,D3,7);g.setLineDash([]);g.restore();puff(0,0,t-h-.35-i*.09,{r:110,c:'#ffc84a99',n:7,dur:.8})}done()}
  // chảo hứng: bà kiểm toán và hóa đơn in ra
  const bx=1690,by=900;Q(()=>{g.moveTo(-100,1200);g.lineTo(1330,1060);g.quadraticCurveTo(1650,960,2060,1010);g.lineTo(2060,1200)});fill('#120c36');line(1500,1010,1545,780,'#8f98c4',26);at(1545,740,-.25);path('M-40-190Q90 0-40 190Q-120 0-40-190Z','#e9e4ff');path('M-40-190Q90 0-40 190Q30 0-40-190Z','#a9a2d6');line(-60,0,-170,0,'#c9d2ea',12);dot(-175,0,20,SH);done();
  ba(bx+60,by,1.02,{dir:-1,chan:0,look:[.7,-.2],smile:t>w?1:.3,open:t>w?.6:.1,mood:t>w?.7:t>h?.5:0,lh:t>w?[-90,-300]:t<h-.6?[-150,-250]:[-90,-20],rh:rieng2(bx+60,by,1.02,1575,860,-1)});
  if(t>w)FX.forEach((x,i)=>{const e=clamp((t-w-i*.13)/.75);if(e<=0)return;const k=outCubic(e);at(lerp(x,lerp(600,1240,i/4),k),lerp(540,190+60*(i%2),k),.15*sin(t*2+i)+(1-k)*4,.4+.95*k);hoaDon(0,-110,1,{dai:230,cuon:14*sin(t*2+i)});done()});done();vignette(.3,'#050418')},
'ba-phan-tu'(s){const t=s.t,F=[s.at('Found'),s.at('Counted'),s.at('Filed')],bo=s.at('big box')-.55,z=inOut((t-bo)/1),q=smooth((t-s.at('three quarters')+.5)/2.6);
  const k=lerp(lerp(1.0,1.22,smooth(t/(bo-.2))),.40,z);bg('#0a0830','#2a1a6a','#7a3a7a');stars({n:170,seed:71});
  // ô trống khổng lồ nằm phía sau mọi thứ
  camera(lerp(960,-140,z),lerp(540,470,z),k);if(z>0){g.save();fade(smooth(z*2));const w=3900,h=2060,rg=t>s.at('did not')-.1?5*sin(t*40)*exp(-(t-s.at('did not')+.1)*3):0;oTrong(960-w/2+rg,430-h/2,w,h,{t,lw:44});g.restore()}
  // sương vàng giữa các thiên hà
  for(let i=0;i<26;i++){const a=rand(i)*TAU,r=300+560*rand(i*3);g.save();fade(.2+.16*q);blob(960+cos(a)*r*1.1+20*sin(t+i),480+sin(a)*r*.55,150+90*rand(i*7),['#ff9a3a','#ffc84a','#ff7a5a'][i%3],{seed:i,t,amp:.14});g.restore()}for(let i=0;i<90;i++){const x=frac(rand(i)+t*.006)*1900,y=60+rand(i*3)*860;hatVang(x+8*sin(t+i),y,7+9*rand(i*5),{mat:0})}
  [[330,250,130,'lam'],[1570,300,150,'do_'],[1240,760,110,'tim'],[520,760,120,'ngoc'],[960,180,90,'vang']].forEach(([x,y,r,m],i)=>thienHa(x,y,r,{mau:m,seed:1+i%4,tilt:.5,rot:i,spin:t*.3+i}));
  // vòng ba phần tư khép lại rồi ba dấu tích đập xuống
  if(q>0){const R=250;g.save();fade(1-z);ring(960,500,R,'#1b0b3a99',70);ring(960,500,R,D3,46,-PI/2,-PI/2+TAU*.76*q);ring(960,500,R,'#fff6cf',12,-PI/2,-PI/2+TAU*.76*q);g.restore()}
  if(q>0&&z<1)for(let i=0;i<24;i++){const f=-PI/2+TAU*.76*q*i/24+.0;g.save();fade(1-z);if(q*24>i)hatVang(960+cos(f)*(250+70*sin(t*2+i*2)*.4),500+sin(f)*(250+28*sin(t*2+i*2)),15+5*sin(i),{mat:0});g.restore()}
  F.forEach((f,i)=>{const e=clamp((t-f+.1)/.22);if(e<=0)return;const x=600+i*360,y=500;at(x,y,-.08+.06*i,lerp(2.6,1,outCubic(e))*1.1);fade(e*2);dot(8,12,118,'#0b032266');dot(0,0,118,'#1a9d6c');ring(0,0,98,'#8fe5c0',8);duong([[-50,4],[-12,44],[56,-40]],'#ffffff',26);done();shock(x,y,t-f,{r:320,c:D4,w:20,dur:.5})});
  done();
  // bà đẩy cái ô, nó không nhích
  if(z>.45){const e=outCubic((z-.45)*1.82),g0=t>s.at('did not')-.2,bx=lerp(-200,392,e),by=905,d=8*sin(t*19)*(g0?1:.3);at(0,0);Q(()=>{g.moveTo(-100,1200);g.lineTo(-100,1030);g.quadraticCurveTo(900,1050,2100,1000);g.lineTo(2100,1200)});fill('#1a0f3c');done();ba(bx,by-30,.86,{nghieng:.3,look:[.9,-.1],smile:-.6,mood:.9,open:.3,lh:rieng2(bx,by-30,.86,598+d*.4,650),rh:rieng2(bx,by-30,.86,598+d*.4,775)});for(let i=0;i<4;i++){const k=frac(t*1.2+i/4);dot(bx+40+(i-1.5)*50*k,by-360-70*k+90*k*k,7*(1-k)+2,'#8fe0ff')}}vignette(.3,'#0a0420')}
});

// ==== src/70-trang-cu.js
// CẢNH 31–34: trang sổ cũ nhất: ánh sáng 380.000 năm sau Vụ Nổ Lớn
KZ.enter({'trang-dau':{type:'push',dir:'up',len:.5},'noi-sup':{type:'zoom',x:960,y:430,len:.6},'tong-vat-chat':{type:'wipe',dir:'up',len:.5}});
// bầu trời lốm đốm cổ nhất (tự vẽ, không phải bản đồ thật)
const CMBW=2600,CMBH=1400;
function troiCo(x,y,s=1){stamp('cmb',x,y,CMBW,CMBH,()=>{box(0,0,CMBW,CMBH,'#ee8a3e');for(let i=0;i<1500;i++){const u=rand(i)*CMBW,v=rand(i*3+.5)*CMBH,k=rand(i*11),r=(k>.72?26:38)+80*pow(rand(i*7),2),c=k<.42?'#ffd873':k<.56?'#fff0b8':k<.72?'#c9472a':k<.9?'#3fa0c8':'#2a5cb0';at(u,v,rand(i*5)*3,1+.6*rand(i),1);glow(0,0,r,c,k>.72?.75:.62);done()}},s)}
function planck(x,y,s,rot=0){at(x,y,rot,s);for(let i=0;i<8;i++){const a=i/8*PI;poly([[-170+i*42,60],[-128+i*42,60],[-134+i*36,96],[-164+i*36,96]],i%2?'#1f56b8':'#4f9dff')}path('M-176 60L-120-20H120L176 60Z','#d9b15a');path('M20-20H120L176 60H60Z','#a87a2a');for(let i=0;i<5;i++)line(-150+i*72,54,-104+i*50,-16,'#8a5f1c',4);path('M-150-30Q-128-190-60-216L132-150Q172-90 150-30Z','#dfe4f6');path('M40-182L132-150Q172-90 150-30H70Q92-120 40-182Z','#a9b2d8');oval(28,-168,112,40,'#5a648c',.34);oval(24,-176,92,30,'#1b1f3c',.34);oval(6,-178,50,17,'#8fe0ff',.34);box(-150,-34,300,18,'#fff1c4',8);done()}
KZ.film({
'trang-dau'(s){const t=s.t,o=s.at('oldest light')-.45,v=outCubic((t-o)/1.3),n=s.at('three hundred')-.1;
  // bay ngược qua từng trang: mỗi trang là một khung giấy, bên trong là vũ trụ trẻ hơn
  const nen=[['#0a0c34','#1a2a7a'],['#1a0f4a','#4a2a9a'],['#3a1050','#a0306a'],['#5a1238','#e0503a'],['#8a2a1a','#ffa03a'],['#c0581c','#ffd86a']],bay=i=>i*.62-(-.35+(t<o?t*.86*(3.6/max(.5,o)) :3.1+(t-o)*3.2)*.62*1.6);
  bg('#c0581c','#ffd86a');if(t>o-.6){const k=smooth((t-o+.6)/.5);g.save();fade(k);const kk=1+.05*max(0,t-o);g.translate(960,540);g.scale(kk,kk);g.translate(-960,-540);troiCo(-340-24*(t-o),-160+14*sin(t*.4));for(let i=0;i<9;i++){const q=frac((t-o)*.22+i/9),x=(i*337)%1900,y=(i*211)%820;g.save();fade(.5*sin(q*PI));ring(x,y,30+170*q,'#fff6d0',10*(1-q)+3);g.restore()}g.restore()}
  for(let i=6;i>=0;i--){const z=bay(i);if(z<-.9||z>4.4)continue;const f=1/(.28+max(-.2,z)*.62),w=1500*f*.55,h=860*f*.55,rt=.10*sin(i*2.1)*min(1.4,f*.5)+.02*sin(t+i),mo=smooth((z+.55)/.35);if(mo<=0)continue;at(960+30*sin(i*1.7)*f,540+16*cos(i*2.3)*f,rt);g.save();fade(mo);
    // tranh trong trang chỉ vẽ ở vành, giữa để hở cho trang sau
    Q(()=>{g.rect(-w,-h,2*w,2*h);g.rect(w*.66,-h*.62,-2*w*.66,2*h*.62)});g.fillStyle=lgrad(0,-h,0,h,nen[min(5,i)][0],nen[min(5,i)][1]);g.fill('evenodd');Q(()=>g.rect(-w,-h,2*w,2*h));pen(G1,60*f*.55);Q(()=>g.rect(-w,-h,2*w,2*h));pen(G3,34*f*.55);Q(()=>g.rect(-w*.66,-h*.62,2*w*.66,2*h*.62));pen(alpha(G3,.55),8*f*.55);
    for(let k=0;k<14;k++){const q=k%4,u=rand(i*20+k)*2-1,e=.68+.28*rand(i*9+k),X=q<2?u*w*.95:(q===2?-1:1)*w*(e*.17+.72),Y=q<2?(q?-1:1)*h*(e*.16+.68):u*h*.9,r=(26+38*rand(k+i))*f*.55;if(i<2)thienHa(X,Y,r*1.6,{mau:['lam','tim','vang'][k%3],seed:1+k%4,N:260,rot:k,spin:t});else if(i<4){glow(X,Y,r*1.6,'#ffd0a0',.5);spark(X,Y,r*.8,'#fff0d0',t*.3+k)}else blob(X,Y,r*1.1,['#ffd86a','#ff8a3a','#fff0b0'][k%3],{seed:k,t})}
    g.restore();done()}
  if(v>0){glow(960,470,900,'#fff3c0',.5*(1-smooth((t-o-.6)/1.2)));shock(960,540,t-o,{r:1300,c:'#ffffff',w:44})}
  // bà cưỡi sổ, tay che mắt; bóng nhỏ trước bầu trời rực
  const e=outCubic((t+.3)/1.1),bx=lerp(520,470,v)+60*sin((t-o)*.5)*v+14*sin(t*1.1),by=lerp(1250,905,e)+12*sin(t*1.6),S=.66;at(bx,by,.02*sin(t*1.1)-.03);soNam(0,60,.62,{w:560,sau:450,cao:180,cong:30+14*sin(t*2.4)});done();ba(bx,by-90,S,{bong:0,look:[.6,-.3],mood:v>0?.8:.3,smile:v>0?.8:-.1,open:v>0?.4:0,lh:v>0?[-150,-60]:[-120,-20],rh:v>0?[70,-330]:[170,-190+20*sin(t*3)],kr:v>0?'mo':'chi'});
  const p=clamp((t-n)/.5);if(p>0)tag(1260,850,'380,000 years',{p,size:100,b:'#3a0f1c',c:'#ffe58a',pad:44,r:-.02});vignette(.28,'#3a0a10')},
'noi-sup'(s){const t=s.t,a=s.at('squeezed'),b=s.at('pushed'),c=s.at('again and'),v=t<c-.1?bump(t,a-.35,a+.75,b-.1,b+.25)-.18*bump(t,b,b+.4,c-.5,c-.1):.5-.5*cos((t-c+.1)*TAU/.95),nen=max(0,v),xa=t<c?exp(-abs(t-b-.12)*5):max(0,-sin((t-c+.1)*TAU/.95));
  const [qx,qy]=shake(10*xa,t);bg('#a82a14','#f0702a','#ffc04a');for(let i=0;i<22;i++){g.save();fade(.32);blob(rand(i)*2100-90+40*sin(t*.5+i),rand(i*3)*1200-60,220+160*rand(i*5),['#ff9a3a','#ffd05a','#e0502a','#fff0a0'][i%4],{seed:i,t,amp:.16});g.restore()}
  camera(960+qx,540+qy,lerp(1.25,1,smooth(t/2.2))*(1+.10*nen));glow(960,540,900,'#fff6d0',.35+.5*nen);khoiToi(960,540,lerp(150,250,smooth(t/s.d)),lerp(140,230,smooth(t/s.d)),{t,a:.95,seed:5,n:5});
  const R=(r0)=>r0*(1-.50*nen*(1-.25*r0/1000))+r0*.10*max(0,-v)*4;
  for(let i=0;i<170;i++){const f=rand(i)*TAU+.05*t*(i%2?1:-1),r=R(290+820*sqrt(rand(i*3+1))),z=16+14*rand(i*7);hatVang(960+cos(f)*r+5*sin(t*7+i),540+sin(f)*r*.72+5*cos(t*6+i),z,{mat:0,c:['#ffd03a','#ffb02a','#ffe27a'][i%3]})}
  // ánh sáng: các tia trắng gấp khúc nảy giữa các hạt, bị nén thì dồn lại rồi bật ra
  for(let i=0;i<70;i++){const f=rand(i+300)*TAU+t*.7*(i%2?1:-1),r=R(230+760*rand(i*5+2)),x=960+cos(f)*r,y=540+sin(f)*r*.72,d=f+(xa>.25?0:t*3+i);at(x,y,d);duong([[-34,0],[-17,-11],[0,11],[17,-11],[34,0]],'#ffffff',6+4*nen);done()}
  if(xa>.05)for(let i=0;i<18;i++){const f=i/18*TAU+.1;const r1=300+420*(1-xa);arrow(960+cos(f)*r1,540+sin(f)*r1*.72,960+cos(f)*(r1+170),540+sin(f)*(r1+170)*.72,alpha('#ffffff',.9*xa),14)}
  if(nen>.15&&t<b)for(let i=0;i<12;i++){const f=i/12*TAU+.2,r1=820-240*nen;arrow(960+cos(f)*r1,540+sin(f)*r1*.7,960+cos(f)*(r1-170),540+sin(f)*(r1-170)*.7,alpha(T2,.9*smooth(nen*2)),16)}
  shock(960,540,t-b,{r:1200,c:'#fffbe0',w:60});for(let j=0;j<4;j++)shock(960,540,t-c+.1-.47-j*.95,{r:1100,c:'#fffbe0',w:44});
  // vài hạt có mặt ở gần máy bị ép má
  [[.35,360,96],[2.5,400,84],[4.1,390,90],[5.5,420,78]].forEach(([f,r0,z],i)=>{const r=R(r0+180),x=960+cos(f)*r,y=540+sin(f)*r*.78;at(x,y,f,1-.24*nen,1+.12*nen);g.rotate(-f);hatVang(0,0,z,{look:[-cos(f)*.8,-sin(f)*.8],mood:.4+nen*.6,smile:nen>.3?-.5:.6,open:.2+.6*max(nen,xa)});done()});done();vignette(.22,'#5a0a10')},
'hai-dau-van'(s){const t=s.t,m=s.at('two left')-.35,p=s.at('satellite')-.5,q=inOut((t-m)/.7);
  if(q<1){g.save();g.translate(0,-H*q);bg('#8a2014','#e8702a','#ffc85a');Q(()=>g.rect(0,0,W,H));g.clip();for(let i=0;i<14;i++){g.save();fade(.3);blob(rand(i)*2000,rand(i*3)*900,210+120*rand(i*5),['#ff9a3a','#ffd05a','#e0502a'][i%3],{seed:i,t});g.restore()}
    // giếng trọng lực: tím rơi thẳng, vàng bị ánh sáng hất lên
    const day=x=>700+300*exp(-(((x-960)/330)**2));Q(()=>{g.moveTo(-50,1200);for(let x=-50;x<=1970;x+=30)g.lineTo(x,day(x));g.lineTo(1970,1200)});fill(vgrad(680,1080,'#6a1f3a','#2a0c3c'));Q(()=>{for(let x=-50;x<=1970;x+=30)g.lineTo(x,day(x))});pen('#ffd08a',10);
    khoiToi(960,900,lerp(210,330,smooth(t/3)),lerp(110,170,smooth(t/3)),{t,a:1,seed:9,n:5});
    for(let i=0;i<46;i++){const k=frac(rand(i)+t*(.5+.25*rand(i*3))),x=lerp(960+(rand(i*7)-.5)*1500,960+(rand(i*7)-.5)*240,k*k),y=lerp(-80,900,k*k*.55+k*.45);g.save();fade(min(1,(1-k)*5));line(x+(960-x)*-.05,y-70,x,y,alpha(T4,.7),14);at(x,y,t+i);poly([[-22,-14],[6,-24],[24,4],[2,22],[-20,12]],T2);poly([[-12,-8],[4,-14],[8,4]],T4);done();g.restore()}
    glow(960,640,420,'#ffffff',.5);for(let i=0;i<16;i++){const f=-PI*(.1+.8*i/15);at(960+cos(f)*300,740+sin(f)*160,f);duong([[0,0],[24,-14],[48,14],[72,-14],[96,0]],'#ffffff',9);done()}
    for(let i=0;i<13;i++){const x=430+i*88,k=abs(sin(t*2.6+i*1.3)),y=560-90*sin((i-0)/12*PI)-190*k;at(x,y,.2*sin(t*3+i),1+.1*(1-k),1-.14*(1-k));hatVang(0,0,46+10*(i%3),{look:[0,.7],mood:.7*(1-k),smile:.4,open:.5*(1-k)});done()}g.restore()}
  if(q>0){g.save();g.translate(0,H*(1-q));Q(()=>g.rect(0,0,W,H));g.clip();const u=clamp((t-p)/(s.d-p-.4)),X=lerp(-260,2150,u);camera(960,540,lerp(1.2,1,smooth((t-m)/2)));bg('#0a0a2a','#1a1450');stars({n:170,seed:81});
    // hai dấu in: gợn vàng của vật chất thường, vết lún tím của vật chất tối
    const e1=outBack((t-m-.35)/.5),e2=outBack((t-m-.8)/.5),mo=1-.8*smooth(u*2.2);g.save();fade(mo);at(560,540,0,e1);for(let i=0;i<6;i++)ring(0,0,60+i*58+6*sin(t*3-i),['#fff0b0','#ffc83a','#ff9a2a'][i%3],26-i*2);done();at(1360,540,0,e2);dot(0,0,350,T3);khoiToi(0,0,345,345,{t,a:1,seed:12,n:6});for(let i=0;i<4;i++)dot(0,0,190-i*46,mix(T1,'#070220',i/3));done();if(t-m<1.4){shock(560,540,t-m-.5,{r:520,c:'#ffe58a',w:26});shock(1360,540,t-m-.95,{r:520,c:T5,w:26})}g.restore();
    // Planck quét tới đâu, bầu trời hiện tới đó
    if(u>0){const Y=300+40*sin(t*1.2);g.save();Q(()=>{g.moveTo(-300,-200);g.lineTo(X-60,-200);g.lineTo(X-230,1300);g.lineTo(-300,1300)});g.clip();troiCo(-340,-160);for(let i=0;i<9;i++){const x=170+(i%5)*400,y=210+floor(i/5)*560+(i%2)*120;for(let k=0;k<4;k++){g.save();fade(.5);ring(x,y,34+k*34,k%2?'#ffffff':'#ffe58a',9);g.restore()}g.save();fade(.75);dot(x,y,26,T1);g.restore()}g.restore();
      g.save();fade(.55);poly([[X-20,Y+60],[X-60,-200],[X-230,1300],[X-330,1300]],'#fff3c0');g.restore();line(X-60,-200,X-230,1300,'#ffffff',12);planck(X+90,Y+60,1.25,.12+.05*sin(t*1.4))}done();g.restore()}
  vignette(.25,'#200818')},
'tong-vat-chat'(s){const t=s.t,l=s.at('less than')-.5,f=s.at('Not just')-.35,al=s.at('All that')-.5,tach=outBack((t-l)/.7),z=inOut((t-f)/1.1),z2=inOut((t-al)/1.1),k=lerp(lerp(lerp(1.35,1,outCubic(t/1.4)),1.75,z),1.0,z2);
  bg('#070a2a','#141c5a','#34218a');nebula(['#1c4fb8','#6a2a9a'],{seed:15,a:.4});stars({n:220,seed:91,dx:t*8});const cx=960,cy=500,RX=720,RY=420,dy=130,G=.157*TAU,a0=PI/2-G/2;camera(lerp(lerp(960,1010,z),960,z2),lerp(lerp(540,740,z),540,z2),k);
  const pt=(a,r=1)=>[cx+cos(a)*RX*r,cy+sin(a)*RY*r],cung=(a,b,o,c,side)=>{const n=44;Q(()=>{g.moveTo(cx+o[0],cy+o[1]);for(let i=0;i<=n;i++){const p=pt(lerp(a,b,i/n));g.lineTo(p[0]+o[0],p[1]+o[1])}g.closePath()});fill(c);if(side){}},vanh=(a,b,o,c)=>{Q(()=>{for(let i=0;i<=44;i++){const p=pt(lerp(a,b,i/44));g.lineTo(p[0]+o[0],p[1]+o[1])}for(let i=44;i>=0;i--){const p=pt(lerp(a,b,i/44));g.lineTo(p[0]+o[0],p[1]+o[1]+dy)}g.closePath()});fill(c)};
  const xoay=1-outCubic(t/1.2),O=[0,96*tach];softShadow(cx,cy+RY+190,820,70,.5);at(cx,cy,xoay*.6);g.translate(-cx,-cy);
  // năm phần tím
  vanh(a0+G,PI,[0,0],T0);vanh(0,a0,[0,0],T0);poly([[cx,cy],pt(a0),[pt(a0)[0],pt(a0)[1]+dy],[cx,cy+dy]],T1);poly([[cx,cy],pt(a0+G),[pt(a0+G)[0],pt(a0+G)[1]+dy],[cx,cy+dy]],'#1b0d52');cung(a0+G,a0+TAU,[0,0],T2);
  g.save();Q(()=>{g.moveTo(cx,cy);for(let i=0;i<=60;i++){const p=pt(lerp(a0+G,a0+TAU,i/60));g.lineTo(p[0],p[1])}g.closePath()});g.clip();for(let i=0;i<5;i++){g.setLineDash([46,30]);g.lineDashOffset=-t*30*(i%2?1:-1);Q(()=>g.ellipse(cx,cy,RX*(.94-i*.17),RY*(.94-i*.17),0,0,TAU));pen(mix(T5,T3,i/5),6);g.setLineDash([])}for(let i=1;i<6;i++){const p=pt(a0+i*TAU/6+G*.5);line(cx,cy,p[0],p[1],alpha(T5,.35),5)}g.restore();
  // lát vàng: mọi thứ từng được tạo ra bằng nguyên tử
  vanh(a0,a0+G,O,'#a8641a');cung(a0,a0+G,O,'#ffc83a');g.save();Q(()=>{g.moveTo(cx+O[0],cy+O[1]);for(let i=0;i<=20;i++){const p=pt(lerp(a0,a0+G,i/20));g.lineTo(p[0]+O[0],p[1]+O[1])}g.closePath()});g.clip();for(let i=0;i<8;i++)Q(()=>g.ellipse(cx+O[0],cy+O[1],RX*(i*.13),RY*(i*.13),0,0,TAU)),pen('#ffe58a',5);g.restore();done();
  if(t>f)for(let i=0;i<26;i++){const e=clamp((t-f-.1-i*.12)/.7);if(e<=0)continue;const r=.34+.56*sqrt(rand(i*3+2)),a=a0+G*(.14+.72*rand(i*5+1)),p=pt(a,r),x=lerp(p[0]+(rand(i)-.5)*1500,p[0],e),y=lerp(-260,p[1]+O[1]-26,inCubic(e))-(e>=1?6*abs(sin(t*5+i)):0);at(x,y,(1-e)*4);doVat(i%6,0,0,.36+.12*rand(i*9),t);done()}
  if(t>.7){const e=outBack((t-.7)/.5),di=smooth((t-1.1)/2.6),dang2=di>0&&di<1;ba(lerp(430,690,di),lerp(520,615,di),.56*e,{buoc:dang2?t*1.6:0,look:[.8,.7],mood:.7,smile:-.2,bong:0,rh:[190,-70],kr:'chi'})}
  done();const e=clamp((t-s.at('one sixth')+.35)/.45),of=t<f?1:z2>.6?1:0;if(e>0&&of)tag(z2>.6?1560:1500,z2>.6?900:860,'< 1/6',{p:z2>.6?(z2-.6)*2.5:e*(1-clamp((t-f+.3)/.3)),size:130,b:'#8a3f0c',c:'#ffe58a',pad:44});vignette(.3,'#050620')}
});

// ==== src/75-can-sai.js
// CẢNH 35–38: biết đâu cái cân sai: hấp dẫn sửa đổi, chỗ mạnh và chỗ yếu
KZ.enter({'can-hong':{type:'push',dir:'left',len:.5},'milgrom':{type:'zoom',x:960,y:640,len:.6},'mot-duong-cong':{type:'wipe',dir:'left',len:.5},'cum-van-lech':{type:'push',dir:'down',len:.5}});
function banhRang(x,y,r,n,rot,c){at(x,y,rot);Q(()=>{for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=i%4<2?r:r*.84;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath()});fill(dark(c,.35));g.translate(-r*.03,-r*.04);Q(()=>{for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=i%4<2?r*.97:r*.81;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath()});fill(c);dot(0,0,r*.62,dark(c,.22));for(let i=0;i<5;i++){const a=i/5*TAU;dot(cos(a)*r*.4,sin(a)*r*.4,r*.14,dark(c,.5))}dot(0,0,r*.2,lite(c,.3));dot(0,0,r*.09,dark(c,.5));done()}
const loXo=(x,y,u,v,n,w,c,lw)=>{const a=atan2(v-y,u-x),L=hypot(u-x,v-y);at(x,y,a);Q(()=>{g.moveTo(0,0);for(let i=0;i<=n*8;i++){const k=i/(n*8);g.lineTo(L*k,w*sin(k*n*TAU))}});pen(dark(c,.4),lw+7);Q(()=>{g.moveTo(0,0);for(let i=0;i<=n*8;i++){const k=i/(n*8);g.lineTo(L*k,w*sin(k*n*TAU))}});pen(c,lw);done()};
const cVua=u=>[lerp(-60,1980,u),lerp(1010,120,pow(u,.86)*.55+smooth(u)*.45)+60*sin(u*PI)*(1-u)];
KZ.film({
'can-hong'(s){const t=s.t,w=s.at('What if')-.4,x=s.at('scale is wrong')-.35,z=inOut((t-w)/.9),no=clamp((t-x)/.5),run=1+1.5*z;
  bg('#0b2a3a','#146a78','#5fd0b8');stars({n:150,seed:101});nebula(['#1fa0a0','#0f5a8a'],{seed:4,a:.5});camera(960,lerp(540,650,z),lerp(1,1.62,z),.02*sin(t*24)*(no>0?1:0));matDa(930,'#2f8a80',{seed:4,rx:2200,ry:800});
  // các hành tinh quay hết sang nhìn
  HT.forEach(([,b,c],i)=>{const f=PI*(1.06+.88*i/7),r=b*1.4+44,X=960+cos(f)*830,Y=790+sin(f)*600+8*sin(t*2+i),q=outBack((t+.4-i*.07)/.45);at(X,Y,0,q);if(i===5){Q(()=>g.ellipse(0,0,r*1.7,r*.42,-.2,PI*.95,PI*2.05));pen('#ffe8b8',12)}sphere(0,0,r,c);if(i===5){Q(()=>g.ellipse(0,0,r*1.7,r*.42,-.2,-.05,PI*1.05));pen('#ffe8b8',12)}const n=smooth((t-.35-i*.05)/.3);eyes(-cos(f)*r*.2*n,-r*.1-sin(f)*r*.2*n,r*.26,{gap:2.5,look:[lerp(cos(f),-cos(f),n),lerp(0,-sin(f)*.8,n)],mood:-.5*n,shut:0});mouth(-cos(f)*r*.2*n,r*.42,r*.34,{smile:-.1});done()});
  const sx=960+5*sin(t*37)*run*.6,Y=430,q=1.3;canLon(sx,Y,q,{kim:.13+.1*sin(t*9)*run*.6,rung:1,mat:mix(G3,'#ffc9c0',z*.7)});
  // cân có mắt, đổ mồ hôi
  eyes(sx,Y+q*150,34,{gap:3,look:[.9*sin(t*3.4),-.5],mood:1,shut:0,bc:MUC});mouth(sx,Y+q*284,64,{smile:-.7,open:.15,c:MUC});for(let i=0;i<7;i++){const k=frac(t*1.1+i/7),d=i%2?1:-1;at(sx+d*(230+60*k),Y+60+260*k*k-60*k,.2*d,1.2*(1-k*.5));path('M0-22C16 0 16 16 0 18C-16 16-16 0 0-22','#8fe8ff');done()}
  // bật lò xo, văng ốc
  if(no>0){const e=elastic(no);loXo(sx+210,Y+q*330,sx+lerp(210,430,e),Y+q*330-lerp(0,300,e)+20*sin(t*12)*exp(-(t-x)*2),7,26,'#c9d2ea',11);dot(sx+lerp(210,430,e),Y+q*330-lerp(0,300,e)+20*sin(t*12)*exp(-(t-x)*2),26,D2);for(let i=0;i<7;i++){const d=t-x,X=sx+200+(rand(i)*700-160)*d*1.6,V=Y+420-(500+400*rand(i*3))*d+900*d*d;at(X,V,d*8+i);box(-14,-14,28,28,D3,5);line(-8,0,8,0,D0,5);done()}shock(sx+210,Y+430,t-x,{r:300,c:D3,w:20})}
  done();vignette(.3,'#04202a')},
'milgrom'(s){const t=s.t,y=s.at('extremely weak')-1.5,mb=s.at('maybe')-.2,q=inOut((t-y)/.8);
  if(q<1){g.save();g.translate(-W*q,0);Q(()=>g.rect(0,0,W,H));g.clip();bg('#0c2430','#17505a','#2f8f86');camera(960+20*sin(t*.4),540,lerp(1.2,1,smooth(t/3)));
    // bên trong cái cân: bánh răng, trục, ánh sáng lọt qua mặt số
    dot(1360,330,520,'#d9fff0');for(let i=0;i<24;i++){const a=i/24*TAU;line(1360+cos(a)*430,330+sin(a)*430,1360+cos(a)*(i%4?470:490),330+sin(a)*(i%4?470:490),'#2f8f86',i%4?8:18)}ring(1360,330,540,'#0c2c36',60);const R=t*.35+.9*doc(t,1.6,2.6)*.4;
    banhRang(250,250,300,16,R,'#c98a2a');banhRang(690,120,210,11,-R*1.45+.2,'#e0a83a');banhRang(1780,860,330,18,R*.9,'#a8641a');banhRang(1330,900,190,10,-R*1.56,'#d99a34');banhRang(1000,420,150,8,R*2+.1,'#f0be5a');
    // con ốc to và bóng người vặn cờ lê
    const v=.5*sin(t*2.2)+.35*t;at(770,640);dot(8,10,150,'#04141a88');dot(0,0,150,'#8f98c4');dot(-6,-8,138,'#c9d2ea');g.rotate(v);box(-120,-19,240,38,'#4a5480',8);done();const h=[770+cos(v*0-.6+.25*sin(t*2.2))*270,640+sin(-.6+.25*sin(t*2.2))*-150];line(770,640,h[0]-440*0-520,h[1],'#5f688f',34);
    box(-60,900,1200,34,D0);box(-60,892,1200,18,D2);for(let i=0;i<6;i++)box(60+i*190,934,22,260,D0);const X=300,Y=770;dang('m',X,Y,.92,{chan:1,rim:'#b9fff0',nghieng:.1+.05*sin(t*2.2),lh:rieng2(X,Y,.92,h[0]-520,h[1]+4),rh:rieng2(X,Y,.92,h[0]-440,h[1]+2)});done();const e=s.on('nineteen eighty-three',.5,.2,x=>x);if(e>0)tag(1520,300,'1983',{p:e,size:130,b:'#0c2c36',c:'#8fffd8',pad:44,r:.03});g.restore()}
  if(q>0){g.save();g.translate(W*(1-q),0);Q(()=>g.rect(0,0,W,H));g.clip();bg('#081436','#12306a','#1f6a86');stars({n:200,seed:103,dx:t*10});const cam=lerp(700,960,inOut((t-y)/2.2));camera(cam,540,lerp(1.4,1,inOut((t-y)/2.2)));thienHa(60,540,470,{mau:'vang',seed:4,tilt:.8,rot:-.3,spin:t*.12,hao:.8});
    // lực kéo theo khoảng cách: Newton (trắng) teo nhanh, bản sửa (xanh bạc hà) teo chậm
    for(let i=0;i<5;i++){const x=640+i*280,n=[1,.52,.27,.13,.05][i],m=[1,.56,.40,.31,.25][i],e=outBack((t-y-.5-i*.14)/.45),mo=smooth((t-mb-i*.12)/.6),y1=540+10*sin(t*1.5+i),r=[78,72,68,64,62][i];if(e<=0)continue;for(const [yy,L,c,a,w] of[[-120,n,'#ffffff',1,30-i*4],[120,lerp(n,m,mo),'#6fffc8',mo,30-i*1.5]]){if(a<=0)continue;g.save();fade(a);const l=max(20,300*L)*e;arrow(x+l*.5-r*.2,y1+yy*1.15,x-l*.5-r*.2,y1+yy*1.15,c,max(8,w*1.35));g.restore()}sphere(x,y1,r*e,['#8fe5ff','#7fb8ff','#a8a0ff','#ffb0d0','#ffd0a0'][i],{ang:PI});eyes(x-6,y1-8,r*.26,{gap:2.5,look:[-.8,0],mood:i>2&&mo<.5?.8:0});mouth(x-6,y1+r*.4,r*.45,{smile:i>2&&mo<.5?-.3:.7})}
    // vòng cổ tay lò xo ở ngôi sao xa nhất: vẫn căng
    if(t>mb)for(let i=0;i<3;i++){const k=frac(t*.6+i/3);g.save();fade((1-k)*smooth((t-mb)/.6));ring(1760,540,60+110*k,'#6fffc8',9*(1-k)+2);g.restore()}done();g.restore()}vignette(.28,'#041020')},
'mot-duong-cong'(s){const t=s.t,o=s.at('landed')-.3,h1=s.at('A hundred')-.2,ex=s.at('Experts')-.45,z=inOut((t-h1)/1.1),u0=clamp((t+.4)/(h1+1.2)),c0=cVua(lerp(.14,.60,u0));bg('#1a1050','#4a2a9a','#d0609a',[1,'#ffb08a']);nebula(['#6a3ac0','#e06a9a'],{seed:5,a:.35});stars({n:150,seed:111});
  camera(lerp(c0[0],960,z),lerp(c0[1]-90,540,z),lerp(1.9,1,z),lerp(-.10,0,z));
  // đường trượt cong
  Q(()=>{for(let i=-2;i<=60;i++){const p=cVua(i/58);g.lineTo(p[0],p[1])}g.lineTo(2100,1300);g.lineTo(-200,1300)});fill(vgrad(200,1100,'#3a1f8a','#1a0f4a'));for(let k=0;k<4;k++){Q(()=>{for(let i=-2;i<=60;i++){const p=cVua(i/58);g.lineTo(p[0]+k*30,p[1]+70+k*70)}});pen(alpha('#8f6af0',.35-.06*k),10)}Q(()=>{for(let i=-2;i<=60;i++){const p=cVua(i/58);g.lineTo(p[0],p[1])}});pen('#1b0b4a',34);Q(()=>{for(let i=-2;i<=60;i++){const p=cVua(i/58);g.lineTo(p[0],p[1])}});pen('#8dffcb',16);
  // 153 thiên hà rơi vào cùng một đường
  for(let i=0;i<153;i++){const u=.02+.96*frac(i*.6180339),R=24+20*rand(i*7),t0=u<.52&&i%3<2?u/.5*h1-1.1+.3*rand(i*3):h1-.2+rand(i*13)*(o-h1)*.92,e=clamp((t-t0)/.8),p=cVua(u),nx=(rand(i*11)-.5)*26;if(e<=0)continue;const y=lerp(p[1]-900-300*rand(i),p[1]-R*.55+nx,e<1?inCubic(e):1)-(e>=1?26*abs(sin((t-t0-.8)*9))*exp(-(t-t0-.8)*3):0);thienHa(p[0]+(1-e)*160*(rand(i*5)-.5),y,R*1.25,{mau:['tim','vang','lam','ngoc','do_'][i%5],kieu:['xoan','thanh','bau','nhieu'][i%4],seed:1+i%4,tilt:.4+.5*rand(i),rot:rand(i*3)*3+(1-e)*4,spin:t*.6+i,hao:.3,N:260})}
  {const e=clamp((t-s.at('fifty-three')+.2)/.45);if(e>0)tag(430,330,'153',{p:e,size:190,b:'#1b0b4a',c:'#8dffcb',pad:56,r:-.03})}
  // hai chuyên gia cãi nhau trên dốc
  if(t>ex)[[900,0,3],[1230,1,1]].forEach(([x,i,f])=>{const e=outBack((t-ex-i*.2)/.45),u=(x+60)/2040,y=cVua(u)[1];at(x,y-6,0,e);folk(f,0,0,1.15,{dir:i?-1:1,look:[.9,-.2],mood:-.5,open:.3+.4*abs(sin(t*8+i*1.6)),smile:-.3,rh:[70+20*sin(t*9+i),-120-24*sin(t*7+i)]});const b=outBack((t-ex-.15-i*.3)/.4);at(i?90:-90,-350,0,b);dot(6,8,92,'#0b032255');dot(0,0,92,'#ffffff');poly([[i?-60:60,60],[i?-90:90,130],[i?-10:10,86]],'#ffffff');if(i){oTrong(-46,-40,92,80,{t,lw:6})}else{banhRang(0,0,56,8,t,'#e0a83a')}done();done()});done();vignette(.22,'#1a0838')},
'cum-van-lech'(s){const t=s.t,m=s.at('miss again')-.2,u=s.at('Something unseen')-.4,hut=clamp((t-m)/.7),kim=lerp(.12,.44,smooth((t-1.0)/1.6))+.44*outBack(hut)+.012*sin(t*22),z=inOut((t-m+.1)/.8)*(1-inOut((t-u+.2)/.9));
  bg('#1a0a3a','#4a1a6a','#b03a6a');nebula(['#a0308a','#5a2ab0'],{seed:21,a:.5});stars({n:170,seed:121});const [qx,qy]=shake(16*exp(-max(0,t-m)*4)*(t>m),t);camera(lerp(960,900,z)+qx,lerp(lerp(620,540,outCubic(t/1.8)),700,z)+qy,lerp(lerp(1.25,1,outCubic(t/1.8)),1.55,z));
  // cụm thiên hà cuộn trên bàn cân
  const Y=560,lun=20*smooth((t-.6)/1);for(const c of CUM){const p=viTri(c,t*.7,1,520,230);thienHa(900+p[0],Y-255+lun+p[1],c.R*(.62+.3*c.z),{mau:c.m,kieu:c.k,seed:1+c.i%4,tilt:.4+.5*rand(c.i),rot:c.i,spin:t*.6,hao:.6,N:260})}
  const q=1.3;canLon(900,Y+lun,q,{kim,lun:0,rung:1});
  // miếng vá của lần sửa trước, vùng vạch xanh
  at(900,Y+lun+210*q);g.save();fade(.5);g.beginPath();g.moveTo(0,0);g.arc(0,0,120*q,-PI*.05,PI*.36);g.closePath();fill('#38d0a0');g.restore();const a=kim*TAU-PI/2;line(0,0,cos(a)*122,sin(a)*122,SH2,15);dot(0,0,21,MUC);done();at(1130,Y+430,.2);box(-70,-50,140,100,'#8fe5c0',10);g.setLineDash([12,10]);Q(()=>g.roundRect(-60,-40,120,80,8));pen('#1c7062',6);g.setLineDash([]);if(t<m){at(0,0,t*.6);dot(0,0,30,'#c9d2ea');box(-24,-5,48,10,'#4a5480',4);done()}done();
  if(t>m){const d=t-m;at(1130+420*d,Y+430-900*d+1000*d*d,d*11);dot(0,0,34,'#c9d2ea');box(-26,-6,52,12,'#4a5480',4);done();shock(1130,Y+430,d,{r:360,c:'#ffe58a',w:22});for(let i=0;i<5;i++)puff(1130,Y+420,d-.1*i,{r:80,c:'#ffffff66',n:5,dur:.9,seed:i})}
  // bà đỡ con ốc; ô tím nhỏ hiện lại
  const bx=1600,by=930;ba(bx,by,1.1,{dir:-1,chan:0,look:[.7,t<m?-.5:-.1],smile:t<m?.7:-.7,mood:t<m?.2:1,open:t>m&&t<m+1?.6:.1,lh:t<m?[-120,-20]:[-60,-300],rh:t<m?[150,-180]:[60,-310]});
  const e=outBack((t-u)/.6);if(e>0){const w=370*e,h=330*e;at(258,470+10*sin(t*1.6),-.03);oTrong(-w/2,-h/2,w,h,{t,lw:16});done()}done();const e2=clamp((t-s.at('two times')+.2)/.45);if(e2>0&&t<u-.05)tag(330,432,'× 2',{p:e2*(1-smooth((t-u+.35)/.3)),size:104,b:T1,c:D4,pad:36});vignette(.3,'#12041e')}
});

// ==== src/80-vien-dan.js
// CẢNH 39–44: cụm Viên Đạn, rồi hàng chữ ký
KZ.enter({'hai-cum-lao':{type:'flash',c:'#ff9ac0',len:.35},'can-o-dau':{type:'push',dir:'up',len:.5},'phan-xu-chua-xong':{type:'wipe',dir:'right',len:.5},'ky-ten':{type:'fade',len:.3,c:'#3a2470'}});
const DAN=[0,1].map(k=>Array.from({length:k?24:34},(_,i)=>({x:(rand(i*3+k*50)-.5)*2,y:(rand(i*7+k*31)-.5)*2,R:(k?26:30)+58*pow(rand(i*11+k),2),m:k?['lam','ngoc','tim'][i%3]:['vang','do_','tim'][i%3],k:['bau','xoan','thanh'][floor(rand(i*13+k)*3)],z:rand(i*17+k)})));
const dan=(k,cx,cy,rx,ry,t,s=1,o={})=>DAN[k].forEach((c,i)=>thienHa(cx+c.x*rx+12*sin(t+i),cy+c.y*ry+10*cos(t*.8+i),c.R*s*(.8+.4*c.z),{mau:c.m,kieu:c.k,seed:1+i%4,tilt:.4+.5*rand(i),rot:rand(i*5)*3,spin:t*.6+i,hao:.6,N:c.R*s>70?700:260,...o}));
// mây khí nóng: mui = hướng mũi (±1), nhon = độ nhọn của sóng xung kích
function khiNong(x,y,rx,ry,t,mui=1,nhon=0,a=1){at(x,y,0,mui,1);const cs=['#8a1450','#d0286a','#ff5a7a','#ff9a8a','#ffe0c0'];for(let j=0;j<5;j++){const k=1-j*.18;g.save();fade(a*(.55+.09*j));const n=40,pt=[];{for(let i=0;i<n;i++){const f=i/n*TAU,c=cos(f),d=c>0?lerp(1,1.25,nhon*c):lerp(1,1.5,nhon*c*c),w=1+.045*sin(f*3+t*2+j)+.03*sin(f*5-t*1.6+j);const X=c*rx*k*d*w,Y=sin(f)*ry*k*(c>0?1-.35*nhon*c:1)*w;pt.push([X,Y])}}smoothPts(pt);fill(cs[j]);g.restore()}
  if(nhon>0)for(let i=0;i<3;i++){g.save();fade(a*nhon*(.7-.2*i));Q(()=>{g.moveTo(rx*(.35+i*.08),-ry*(1.35+i*.12));g.quadraticCurveTo(rx*(1.75+i*.16),0,rx*(.35+i*.08),ry*(1.35+i*.12))});pen('#ffe0e8',12-3*i);g.restore()}done()}
KZ.film({
'hai-cum-lao'(s){const t=s.t,h=s.at('hit each other')-.05,u=clamp((t+.3)/(h+.3)),d=lerp(730,235,pow(u,2.2)),n=t-h,[qx,qy]=shake(n>0?46*exp(-n*2.2):6*u,t),z2=inOut((n-1.1)/1.5),z=n>0?lerp(1.05+.12*outCubic(n/.9),2.0,z2):lerp(1.0,1.12,u);
  bg('#050516','#160a34','#2a0f48');nebula(['#5a1f6a','#2a1f7a'],{seed:4,a:.35});stars({n:230,seed:131});if(n<1)speedLines({n:22,c:'#ff9ac0',a:.22+.3*u,sp:2+2*u,len:460,t});camera(960+qx,lerp(540,500,z2)+qy,z,.05*sin(t*.5)+.22*z2);
  const sau=n>0?outCubic(n/2.2):0,ep=n>0?.22*exp(-n*1.6)*cos(n*9)+.10*sin(n*3.2):0;for(const k of[0,1]){const m=k?-1:1,x=960-m*(d-(n>0?230*sau:0)),y=540+m*26;if(n<0)for(let i=0;i<16;i++){const f=frac(t*1.5+i/16);g.save();fade(.35*(1-f));dot(x-m*(300+560*f),y+(rand(i+k*20)-.5)*430,70*(1-f)+16,['#d0286a','#ff7a8a'][i%2]);g.restore()}
    khiNong(960-m*max(d-30,n>0?lerp(210,120,sau):0),y,(k?250:330)*(1-ep),(k?210:300)*(1+ep),t*(n>0?2:1),m,min(1,u*.7+(n>0)*.6),.92);dan(k,x,y,k?270:360,k?230:310,t,1.08)}
  // mặt va chạm: hạt nóng tóe dọc theo vách
  if(n>0)for(let i=0;i<70;i++){const q=frac(n*(.5+.5*rand(i))+rand(i*3)),m=i%2?1:-1,y0=(rand(i*7)-.5)*300;g.save();fade(sin(q*PI));dot(960+m*q*120*(.4+rand(i*11)),540+y0*(1+1.5*q),6+9*rand(i*5),['#fff3d0','#ffd0a0','#ff9ac0'][i%3]);g.restore()}
  if(n>-.05){glow(960,540,900*(1-clamp(n/1.6))+200,'#fff3e0',exp(-max(0,n)*2)*.95);for(let i=0;i<3;i++)shock(960,540,n-i*.16,{r:1500,c:['#ffffff','#ff9ac0','#ffd9a0'][i],w:56,dur:1.3});burst(960,540,n,{n:60,r:980,size:26,dur:1.5,c:['#fff7e0','#ff9ac0','#ffb35a']})}
  done();if(n>0&&n<.16){g.save();fade(1-n/.16);box(0,0,W,H,'#ffffff');g.restore()}vignette(.35,'#080210')},
'khi-ket-lai'(s){const t=s.t,c=s.at('The gas')-.4,l=s.at('left behind')-.6,z=inOut((t-c)/.8);
  // pha 1: đứng giữa đàn thiên hà, hai dòng lách qua nhau
  if(z<1){g.save();fade(1-z);bg('#0a0a30','#22124e','#4a1a5a');stars({n:200,seed:141,dx:-t*160});for(let j=0;j<3;j++)for(const k of[0,1])for(let i=0;i<[11,8,5][j];i++){const m=k?-1:1,sp=[150,300,560][j],R=[70,130,230][j],x=frac(rand(i*7+j*3+k*13)+m*t*sp/3000+3)*3000-540,y=[210,520,860][(i+j+k)%3]+(k?-90:90)+40*sin(i*3+t*.6),dv=26*sin(t*2+i);for(let q=1;q<5;q++){g.save();fade(.10);dot(x-m*q*R*.35,y+dv,R*(.62-q*.1),MAU_TH[k?'lam':'vang'][2]);g.restore()}thienHa(x,y+dv,R,{mau:k?['lam','ngoc'][i%2]:['vang','do_'][i%2],seed:1+i%4,kieu:['xoan','thanh'][i%2],tilt:.42,rot:m*.2+i,spin:t*.9*m,hao:.8,N:R>200?1400:700})}g.restore()}
  // pha 2: nhìn từ xa, khí đâm sầm và bị bỏ lại
  if(z>0){g.save();fade(z);bg('#050516','#160a34','#2a0f48');stars({n:230,seed:131});const u=smooth((t-c-.2)/(s.d-c)),d=lerp(120,600,u),ep=exp(-max(0,t-s.at('crashed'))*2.4)*(t>s.at('crashed'));const [qx,qy]=shake(26*ep,t);camera(960+qx,540+qy,lerp(1.25,1,smooth((t-c)/2)));
    for(const k of[0,1]){const m=k?-1:1;khiNong(960+m*lerp(-190,110,smooth((t-c)/1.8)),540+m*16,k?200:260,k?230:290,t,m,1,.95)}
    if(ep>.02)for(let i=0;i<16;i++){const f=i/16*TAU;at(960+cos(f)*(260+200*(1-ep)),540+sin(f)*(300+120*(1-ep)),f);box(0,-9,90*ep,18,'#fff0d8',9);done()}
    // khí kéo lê, thiên hà bứt lên trước
    for(const k of[0,1]){const m=k?-1:1,x=960+m*d;for(let i=0;i<9;i++){const f=frac(t*.9+i/9);line(x-m*(120+240*f),380+i*42,x-m*(200+240*f),380+i*42,alpha('#d9c8ff',.5*(1-f)),7)}dan(k,x,540+m*20,k?210:280,k?230:300,t,1.0)}
    if(t>l)for(const m of[-1,1]){const e=smooth((t-l)/.5);arrow(960+m*330,960,960+m*(330+330*e),960,'#ffffff',20,e)}done();g.restore()}vignette(.32,'#080210')},
'can-o-dau'(s){const t=s.t,w=s.at('the weight')-.6,sz=s.at('sit in the middle')-.35,dn=outCubic((t+.3)/1.0),z=smooth((t-w)/1.1);bg('#050516','#160a34','#2a0f48');stars({n:230,seed:131});const v1=inOut((t-.1)/1.5),v2=smooth((t-1.6)/2.2);camera(lerp(lerp(1560,960,v1),960,z),lerp(lerp(380,360,v1)+20*v2,540,z),lerp(lerp(1.75,2.0,v1)-.25*v2,1,z),lerp(lerp(-.12,.06,v1)+.05*v2,0,z));
  const nh=.5+.5*sin(t*3);for(const k of[0,1]){const m=k?-1:1;g.save();fade(lerp(1,.45,smooth((t-s.at('most of')+.2)/.6)*(1-z)));dan(k,960+m*610,360+m*16,k?190:250,k?190:240,t,.92);g.restore()}
  glow(960,360,520,'#ff7a9a',.25+.2*nh);for(const k of[0,1]){const m=k?-1:1;khiNong(960+m*(110+10*sin(t*1.7+k)),360,k?185:235,k?205:245,t,m,.8,.96)}
  // đếm khí: hạt vàng dồn vào giữa
  for(let i=0;i<40;i++){const f=rand(i)*TAU+t*.5,r=60+190*rand(i*3);g.save();fade(.9*smooth((t-.5)/.6));hatVang(960+cos(f)*r*1.25,360+sin(f)*r,9+8*rand(i*5),{mat:0});g.restore()}
  Q(()=>{g.moveTo(-100,1300);g.lineTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010);g.lineTo(2020,1300)});fill('#1c0f3e');Q(()=>{g.moveTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010)});pen('#8a5ac0',9);
  // ba cái cân; bà đẩy cân giữa vào dưới đám khí
  const e=[.3,1,.3];for(const [i,x] of[[0,350],[2,1570]]){const q=outBack((t-w-.1-i*.1)/.5);if(q>0){at(x,980,0,q);canLon(0,-392*.62,.62,{kim:.04+.01*sin(t*5+i)});done()}}
  const X=lerp(2500,960,inOut((t-w+.7)/1.7)),lan=t<w+.95;canLon(X,980-392*.72,.72,{kim:lerp(.04,.07,nh)+.0,rung:lan?3:.6});
  if(X<1880){const bx=X+lerp(330,360,z),by=980-176*.78;ba(bx,by,.78,{dir:-1,buoc:lan?t*1.7:0,look:[.6,z>0?-.9:0],smile:.7,nghieng:lan?.12:0,mood:.2,lh:rieng2(bx,by,.78,X+(lan?205:220),lan?800:760,-1),rh:lan?rieng2(bx,by,.78,X+205,850,-1):z>.4?[120,-330]:[110,-20]})}
  const a=smooth((t-sz)/.4);if(a>0){for(let i=0;i<3;i++){const f=frac(t*1.1+i/3);g.save();fade(a*sin(f*PI));poly([[960-70,545+100*f],[960,605+100*f],[960+70,545+100*f],[960+70,515+100*f],[960,575+100*f],[960-70,515+100*f]],D3);g.restore()}}done();vignette(.3,'#080210')},
'hai-ben'(s){const t=s.t,k0=s.at('It does not')-.1,b=s.at('bent light')-.4,h=s.at('two sides')-.4,x0=s.at('went straight')-.5,e=smooth((t-h)/.7),tut=outBack((t-k0-.1)/.6),z=inOut((t-x0)/1.1);
  bg('#050516','#160a34','#2a0f48');stars({n:230,seed:131});const c1=inOut((t-b+.35)/.9),c2=inOut((t-h+.1)/.8);camera(lerp(lerp(lerp(1010,1560,c1),960,c2),960,z),lerp(lerp(lerp(700,440,c1),540,c2),400,z),lerp(lerp(lerp(1.55,1.7,c1),1,c2),1.22,z),lerp(lerp(0,.07,c1),0,c2));
  // cung sáng xanh uốn quanh hai bên trước khi khối tím hiện
  const c=smooth((t-b)/.9);for(const k of[0,1]){const m=k?-1:1,x=960+m*(lerp(610,640,z)),y=360+m*16;if(e>0)khoiToi(x,y,(k?300:360)*lerp(1.4,1,outCubic(e)),(k?290:340)*lerp(1.4,1,outCubic(e)),{t,a:e,seed:7+k,n:5});
    if(c>0)for(let i=0;i<5;i++){const R=(k?235:290)+34*(i%2),f=i*1.27+.4*k,l=.62*c;for(const [cc,w] of[['#1f64d0',30],['#5fd8ff',16],['#e0faff',5]])ring(x,y,R,cc,w,f-l/2,f+l/2)}dan(k,x,y,k?170:225,k?170:215,t,.88)}
  glow(960,360,420,'#ff7a9a',.25);for(const k of[0,1]){const m=k?-1:1;khiNong(960+m*105,360,k?180:225,k?200:235,t,m,.8,lerp(.96,.7,e))}
  // khối tối đã đi xuyên qua nhau: vết đường đi
  if(z>0)for(const m of[-1,1])for(let i=0;i<4;i++){const f=frac(t*.7+i/4),x=960+m*lerp(-420,560,f);g.save();fade(z*sin(f*PI)*.75);arrow(x-m*110,360+m*(70+20*i-50),x+m*60,360+m*(70+20*i-50),T5,18);g.restore()}
  Q(()=>{g.moveTo(-100,1300);g.lineTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010);g.lineTo(2020,1300)});fill('#1c0f3e');Q(()=>{g.moveTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010)});pen('#8a5ac0',9);
  for(const [i,x] of[[0,350],[2,1570]]){canLon(x,980-392*.62+14*e,.62,{kim:.04+.72*outBack((t-h-.1-i*.05)/.8),rung:e*1.6});if(e>0)for(let j=0;j<3;j++){const f=frac(t*1.2+j/3);g.save();fade(e*sin(f*PI)*(1-z));poly([[x-60,560+90*f],[x,612+90*f],[x+60,560+90*f],[x+60,534+90*f],[x,586+90*f],[x-60,534+90*f]],T4);g.restore()}}
  canLon(960,980-392*.72,.72,{kim:lerp(.10,.03,tut)});const by=980-176*.78;ba(1320,by,.78,{dir:e>.3?1:-1,look:[.8,e>.3?-.8:.2],smile:-.2,mood:1,open:e>.3?.7:.4,lh:e>.3?[-232,-330]:rieng2(1320,by,.78,1185,760,-1),rh:e>.3?[232,-340]:[110,-20]});
  done();vignette(.3,'#080210')},
'phan-xu-chua-xong'(s){const t=s.t,k=s.at('does not kill')-.4,y=s.at('twenty twenty-one')-.4,ch=s.at('matched')-.6,day=outBack((t-k)/.9),di=smooth((t-k-.8)/2.2),a=smooth((t-ch)/.6);
  bg('#0c1436','#1f3f7a','#3f8fa8');stars({n:180,seed:151});nebula(['#1c6fb8','#1fa08a'],{seed:6,a:.45});thienHa(300,200,190,{mau:'tim',seed:2,tilt:.4,rot:.4,spin:t*.12});
  const dc=smooth((t-ch+.5)/1.2),dg=smooth((t-y+.5)/1.1);camera(lerp(lerp(lerp(900,760,smooth(t/1.5)),900,di),lerp(800,960,dc),dg),lerp(lerp(660,600,di),lerp(560,540,dc),dg),lerp(lerp(lerp(1.7,1.4,smooth(t/1.5)),1.15,di),lerp(1.62,1,dc),dg));
  // bầu trời cổ do cái cân tự chiếu ra
  if(a>0){g.save();fade(a);poly([[820,560],[1130,120],[1880,120],[1880,760],[1130,760]],'#fff3c022');Q(()=>g.roundRect(1110,110,740,600,26));g.save();g.clip();troiCo(620-30*(t-ch),-100-16*(t-ch),1);g.restore();Q(()=>g.roundRect(1110,110,740,600,26));pen('#fff3c0',14);g.restore();if(t>s.at('oldest light')-.2){const e=outBack((t-s.at('oldest light')+.2)/.4);at(1780,640,0,e);dot(6,8,74,'#0b032266');dot(0,0,74,'#1a9d6c');duong([[-34,2],[-8,30],[38,-28]],'#fff',18);done()}}
  matDa(880,'#3f7f8a',{seed:7,rx:2200,ry:900});
  // cái cân băng bó: nằm nghiêng, rồi tự đứng dậy chống nạng
  const X=lerp(620,600,di),rot=lerp(-1.28,0,day)+.03*sin(t*4)*di+.02*sin(t*2.4)*(1-day),q=.92,Y=930,y0=Y-392*q;
  if(day>.5){at(X-318,Y,lerp(.6,0,smooth((day-.5)*2)));line(0,0,62,y0-Y+66,dark('#a86a34',.3),26);line(-4,0,58,y0-Y+66,'#a86a34',18);box(14,y0-Y+34,96,28,'#c0532f',12);done()}
  softShadow(X,Y+6,300,34,.5);g.save();g.translate(X,Y);g.rotate(rot);g.translate(-X,-Y);canLon(X,y0,q,{kim:.13+.02*sin(t*6),c:'#1c7062'});
  eyes(X,y0+q*160,24,{gap:3,look:[lerp(-.6,.8,di),-.3],mood:.8,shut:t<k?.55:0,bc:MUC});mouth(X,y0+q*276,44,{smile:t<k?-.6:.7,c:MUC,open:a*.4});
  // băng quấn chéo thân dưới, một vòng quanh đầu cân
  const pq=clamp((t+.4)/1.6);g.save();Q(()=>{g.moveTo(X-150*q,y0+60*q);g.lineTo(X+150*q,y0+60*q);g.lineTo(X+228*q,y0+372*q);g.lineTo(X-228*q,y0+372*q)});g.clip();for(const [u,v,p] of[[362,-22,pq*2],[342,24,pq*2-1]]){const xe=lerp(X+300,X-300,clamp(p));if(p>0){line(X+300,y0+(u+v)*q,xe,y0+(u+v-2*v*clamp(p))*q,'#cdbfa8',36);line(X+300,y0+(u+v-4)*q,xe,y0+(u+v-4-2*v*clamp(p))*q,'#fffaf0',26)}}g.restore();
  at(X+150*q,y0+108,.7);box(-56,-17,112,34,'#ffc9a0',17);box(-17,-17,34,34,'#f0a070',4);done();
  const e=outBack((t-y)/.6);if(e>0){at(X+250*q,y0+20,.0,e);box(-40,-120,190,120,'#8fe5c0',18);box(-40,-120,190,36,'#c9ffe6',18);dot(150,-60,50,'#1c7062');dot(158,-60,34,a>0?'#fff6c0':'#5fd8b0');if(a>0)glow(170,-60,150,'#fff3c0',.8);banhRang(20,-140,34,8,t*2,D2);done()}g.restore();
  // bà băng xong, lùi ra; giật mình khi cái cân bật dậy
  {const ng=t>k,bx=lerp(1130,2300,inOut((t-k-.9)/2.2)),by=770,S=.86,m=Math.sin(t*5.2)*(t<k-.3);ba(bx,by-(ng?60*bump(t,k,k+.18,k+.25,k+.5):0),S,{dir:ng&&t>k+.9?1:-1,buoc:t>k+.9?t*1.7:0,look:[.8,.3],mood:ng?.9:.2,open:ng?.6:.1,smile:ng?.6:.2,lh:ng?[-232,-335]:rieng2(bx,by,S,905+16*m,800+26*m,-1),rh:ng?[232,-335]:rieng2(bx,by,S,925-10*m,700-20*m,-1)});if(!ng){at(925,720,t*2);dot(0,0,52,'#cdbfa8');dot(0,-3,48,'#fffaf0');for(let i=1;i<4;i++)ring(0,0,i*13,'#cdbfa8',4,0,5);done()}}
  const p=clamp((t-s.at('twenty twenty-one')+.1)/.45);done();if(p>0)tag(1480,930,'2021',{p,size:120,b:'#0f2f3a',c:'#8fffd8',pad:42,r:.02});vignette(.28,'#040c22')},
'ky-ten'(s){const t=s.t,b=s.at('But a signature')-.2,g0=s.at('So let us')-.3,q=inOut((t-g0)/.6);
  if(q<1){g.save();g.translate(0,-H*q);Q(()=>g.rect(0,0,W,H));g.clip();bg('#120a36','#2f1a6e');stars({n:200,seed:161});const cu=t*150;camera(960,540,lerp(1.15,1,smooth(t/2))+1.0*inOut((t-b-.5)/2.2),lerp(-.14,.10,inOut((t-b-.5)/2.2)));
    // dải giấy ký tên trôi qua, nhìn từ trên
    box(-400,250,2800,600,'#05021a66');box(-400,230,2800,600,G3);for(const y of[250,810])for(let i=0;i<34;i++)dot(((i*90-cu)%3060+3060)%3060-500,y,13,'#2a1a5e');for(let i=0;i<4;i++)line(-400,365+i*122,2400,365+i*122,'#7cc7a4aa',4);
    for(let r=0;r<4;r++)for(let i=0;i<9;i++){const id=i+r*9,x=((i*330+r*140-cu)%2970+2970)%2970-460,y=345+r*122,ky=clamp((1560-x+200*rand(id))/300);if(ky>0){Q(()=>{for(let k=0;k<=30*ky;k++){const u=k/30;g.lineTo(x+u*230,y-10+26*sin(u*(14+8*rand(id))+id)*(1-.5*u)-12*sin(u*5+id*2))}});pen(['#1d2a3f','#2f5fb0','#7a2a5a'][id%3],7)}if(ky>0&&ky<1){const u=ky;butMay(x+u*230,y-10+26*sin(u*(14+8*rand(id))+id)*(1-.5*u)-12*sin(u*5+id*2),.82,.55+.12*sin(t*16+id),{c:[SH,'#ffb52e','#38c0a0','#5b8be0'][id%4]})}}
    const e=outBack((t-b)/.5);if(e>0){at(960,540,.14,e);at(0,0,.0);box(-240+10,-190+16,480,380,'#0b032255',20);oTrong(-240,-190,480,380,{t,lw:18});done();done()}done();g.restore()}
  if(q>0){g.save();g.translate(0,H*(1-q));Q(()=>g.rect(0,0,W,H));g.clip();const d=t-g0-.4,mu=outBack((d-.25)/.45);bg('#2a1030','#8a3a3a','#ffb05a');for(let i=0;i<9;i++)glow(rand(i)*W,rand(i*3)*700,300,['#ff8a4a','#ffd07a'][i%2],.3);rays(960,900,{c:'#fff0b0',a:.16,n:18});camera(960,lerp(600,540,outCubic(d/1.2)),lerp(1.2,1,outCubic(d/1.2)));
    // cận mặt: đội mũ hầm có đèn, đốm lửa bám trên mũ
    const X=930,Y=1500,S=3.05;ba(X,Y,S,{chan:0,look:[.3*sin(d*3),-.5+.6*smooth(d)],smile:1,open:.3,mood:.2,mu:()=>muHam(lerp(-330,0,mu),mu>.9)});
    if(mu>.9){glow(960,1500-(196+168)*S,900,'#fff3c0',.25)}{const y=lerp(-330,0,mu)*S,xa=smooth((d-1.1)/.5);dom(X+140*S+120+70*xa,Y-(196+118)*S+y-70*xa,1.35,{dir:-1,look:[.8,.1],smile:1,open:.4,glow:1,rh:[lerp(98,84,xa),lerp(20,-70,xa)],lh:[-80,60]})}done();g.restore()}vignette(.25,'#1a0a20')}
});

// ==== src/85-ham.js
// CẢNH 45–53: xuống hầm chờ một cú chạm
KZ.enter({'goi-duong':{type:'iris',x:1180,y:560,len:.6},'xuong-ham':{type:'push',dir:'up',len:.5},'be-xenon':{type:'fade',len:.3,c:'#1a3a6a'},'cho-doi':{type:'wipe',dir:'left',len:.5},'mot-cu-va':{type:'fade',len:.35,c:'#0a1030'},'viet-but-chi':{type:'flash',c:'#e8dcff',len:.35},'ung-vien':{type:'zoom',x:1300,y:560,len:.6}});
const hatTim=(x,y,r)=>{dot(x,y,r*1.45,T1);dot(x,y,r,T5);dot(x-r*.25,y-r*.3,r*.35,'#ffffff')};
// túi giấy 1 ký, gốc giữa đáy
function tuiDuong(x,y,s=1,o={}){const {mo=0,rot=0}=o;at(x,y,rot,s);softShadow(0,4,130,22,.35);path('M-92 0L-104-214H104L92 0Q0 14-92 0Z','#efe2ff');path('M30-214H104L92 0Q66 6 40 7Z','#c9b2ee');path('M-92 0L-96-70H96L92 0Q0 14-92 0Z',T3);path('M34-70H96L92 0Q66 6 40 7Z',T2);for(let i=0;i<4;i++)curve(-80+i*50,-196,-74+i*50,-170,-82+i*50,-140,'#b79ce0',5);poly([[0,-168],[34,-130],[0,-92],[-34,-130]],T4);poly([[0,-168],[34,-130],[0,-92]],T3);line(-34,-130,34,-130,T5,4);
  if(mo<1){g.save();fade(1-mo);path('M-106-214L-84-262H84L106-214Z','#dccbf6');box(-88,-272,176,20,SH,8);g.restore()}else oval(0,-214,104,16,T1);done()}
// vệt tím lao xuyên khung, rất nhanh
function vetTim(t,o={}){const {n=26,ang=.5,len=520,a=.9,sp=2.3,seed=1}=o;g.save();g.translate(960,540);g.rotate(ang);fade(a);for(let i=0;i<n;i++){const z=.35+.9*rand(seed+i*3),y=(rand(seed+i)-.5)*2300,x=(frac(rand(seed+i*7)+t*sp*(.55+.6*rand(i)))-.5)*3600,l=len*z;box(x-l,y-5*z,l,10*z,hgrad(x-l,x,alpha(T3,0),alpha(T4,.85)),5*z);hatTim(x,y,11*z)}g.restore()}
// tia vũ trụ vàng rơi xuống mặt đất y0
function tiaRoi(t,y0,o={}){const {n=26,a=1,x0=-100,w=2120,sau=0,seed=1}=o;if(a<=0)return;for(let i=0;i<n;i++){const k=frac(t*(.8+.5*rand(seed+i))+rand(seed+i*3)),m=floor(t*(.8+.5*rand(seed+i))+rand(seed+i*3)),x=x0+rand(seed+i*7+m*3)*w,yd=y0+sau*rand(i+m),y=lerp(-200,yd,min(1,k*1.35));g.save();fade(a);if(k<.74){line(x-46,y-190,x,y,alpha('#ffd667',.55),9);line(x-20,y-84,x,y,'#fff6cf',7)}else{const q=(k-.74)/.26;for(let j=0;j<5;j++){const f=-PI*(j+.5)/5;dot(x+cos(f)*60*q,yd+sin(f)*60*q,8*(1-q)+1,'#ffd667')}}g.restore()}}
// nguyên tử xenon trong bể
function xe(x,y,r,o={}){const {c='#3fc4e8',sang=0}=o;if(sang>0)glow(x,y,r*3.2,'#e8f6ff',sang);dot(x,y,r,dark(c,.42));dot(x-r*.05,y-r*.07,r*.92,mix(c,'#ffffff',sang*.8));dot(x-r*.16,y-r*.2,r*.62,lite(c,.22+.6*sang));oval(x-r*.4,y-r*.48,r*.22,r*.13,'#ffffff',-.6);ring(x,y,r*.74,alpha('#e0fbff',.35),r*.05,.4,2.2)}
// một cảm biến: ống kính tròn, sang = độ sáng
function camBien(x,y,r,sang=0,look=[0,0]){dot(x,y+r*.08,r,'#0a1c30');dot(x,y,r*.96,'#8c9fc0');dot(x,y,r*.8,'#33476e');dot(x,y,r*.68,mix('#c9782a','#fff3b8',sang));dot(x+look[0]*r*.2,y+look[1]*r*.2,r*.36,mix('#4a1f1a','#ffb52e',sang*.6));dot(x-r*.24,y-r*.26,r*.13,'#ffffff');if(sang>0)glow(x,y,r*2,'#ffe9a0',sang*.7)}
// trần bể phủ kín cảm biến (nhìn ngang)
const tranBe=(y,sangFn,lk=[0,.8])=>{box(-300,y-900,2600,900,'#4f628c');box(-300,y-46,2600,46,'#7f94bf');box(-300,y-10,2600,16,'#253759');for(let i=0;i<15;i++)camBien(-60+i*146,y-10,62,sangFn?sangFn(i):0,lk)};
const longBe=(t,o={})=>{const {a='#0a5a86',b='#062a52',c='#041430'}=o;bg(a,b,c);lightShafts({n:5,c:'#8fe8ff',a:o.toi?.04:.12,t});motes(26,{c:'#bff6ff',r:5,a:.4,t})};
// con mèo ngồi, gốc giữa đáy
function meo(x,y,s=1,o={}){const {c='#ff9a4a',look=[0,0],dir=1,t=T}=o,d=dark(c,.28);at(x,y,0,s*dir,s);curve(60,-20,150,-10+14*sin(t*2),130,-96+16*sin(t*2),c,24);path('M-66 0C-84-90-56-150 0-150C56-150 84-90 66 0Z',c);path('M14-149C60-140 84-90 66 0H20C50-50 48-110 14-149Z',d);oval(0,-56,30,46,'#fff0d8');for(const k of[-1,1]){path(k<0?'M-62-214L-70-286L-16-250Z':'M62-214L70-286L16-250Z',k<0?c:d);oval(k*26,-4,26,14,k<0?c:d)}oval(0,-196,78,66,c);for(let i=-1;i<2;i++)line(i*16,-256,i*13,-232,d,8);eyes(0,-200,17,{gap:3.6,look});path('M-8-180H8L0-170Z','#e0506a');curve(-18,-162,-9,-154,0,-166,MUC,4);curve(18,-162,9,-154,0,-166,MUC,4);for(const k of[-1,1])for(const q of[-6,8])line(k*40,-174+q*.4,k*96,-178+q,'#fff6e8',3);done()}
// bà ngồi ghế xếp nhìn thẳng. gốc như ba() (hông)
function baNgoi(x,y,s,o={}){at(x,y,0,s);line(-104,-150,-84,176,'#8a94b8',14);line(104,-150,84,176,'#8a94b8',14);box(-112,-170,224,96,'#d9803a',14);box(-108,20,216,24,'#d9803a',10);done();ba(x,y,s,{...o,chan:0});at(x,y,0,s);for(const d of[-1,1]){limb(d*34,4,d*44,156,82,96,-d,BA.quan,56);path(`M${d*44-28} 178V160Q${d*44} 138 ${d*44+30} 160V178Z`,BA.giay);oval(d*62,46,36,30,lite(BA.quan,.12))}done()}
// mạng nhện ở góc, p = độ dày
function mang(x,y,r,p,sx=1){if(p<=0)return;at(x,y,0,sx,1);g.save();fade(.75);for(let i=0;i<6;i++){const f=i/5*PI/2;line(0,0,cos(f)*r*p,sin(f)*r*p,'#e6ecff',4)}for(let j=1;j<6;j++){const q=r*j/6*p;Q(()=>{for(let i=0;i<5;i++){const a=i/5*PI/2,b=(i+1)/5*PI/2,m=(a+b)/2;if(!i)g.moveTo(cos(a)*q,sin(a)*q);g.quadraticCurveTo(cos(m)*q*.84,sin(m)*q*.84,cos(b)*q,sin(b)*q)}});pen('#e6ecff',3)}g.restore();done()}
const DA_TANG=['#c9743a','#a84f3a','#8a3a4a','#6a2f5a','#4a2a66','#33245e','#241c50'];
KZ.film({
'goi-duong'(s){const t=s.t,o=s.at('the whole Earth')-.5,k=s.at('one kilo')-.9,mo=inOut((t-o)/1.0),z=inOut((t-k)/1.0);
  bg('#050a26','#14104a','#2a1668');stars({n:220,seed:171,dx:t*60});nebula(['#3a1f9a','#1c4fb8'],{seed:9,a:.4});if(t<o+1)vetTim(t*.45,{n:46,ang:.12,len:420,a:.95*(1-clamp(t-o)),seed:4});
  camera(lerp(1040,960,z),540,lerp(lerp(1.75,1.08,smooth((t+.2)/(o+.2))),1,z),lerp(-.10*(1-smooth((t+.2)/(o+.2))),0,z));const ex=lerp(1180,600,z),ey=lerp(560,470,z),R=lerp(400,360,z);
  glow(ex,ey,R*1.6,'#3f8fff',.5);earth(ex,ey,R,{spin:t*.05});
  // bổ một góc phần tư: vỏ, lớp phủ, lõi
  if(mo>0){const a0=-PI*.42,a1=a0+PI*.86*mo;g.save();Q(()=>{g.moveTo(ex,ey);g.arc(ex,ey,R+2,a0,a1);g.closePath()});g.clip();[['#5a2a3a',1],['#a83a2a',.95],['#e0602a',.8],['#ff9a2a',.56],['#ffd050',.40],['#fff3b8',.2]].forEach(([c,q])=>dot(ex,ey,R*q,c));for(let i=0;i<26;i++){const f=lerp(a0,a1,rand(i)),r=R*(.56+.34*rand(i*3));oval(ex+cos(f)*r,ey+sin(f)*r,18+16*rand(i*5),8,'#ffb04a88',f+1.57+.3*sin(t+i))}g.restore();for(const a of[a0,a1])line(ex,ey,ex+cos(a)*R,ey+sin(a)*R,'#ffe9b0',7);ring(ex,ey,R,'#ffe9b0',7,a0,a1)}
  // hạt tím: nằm rải trong cả Trái Đất, rồi gom vào một túi
  const bx=1400,by=640;if(z>0){const q=outBack((t-k-.05)/.6);matDa(890,'#4a3f8a',{seed:9,rx:2300,ry:800,cx:1200});canLon(bx,by,.82*q,{kim:.02+.12*smooth((t-k-1)/1.2),rung:1});tuiDuong(bx,by-4,1.05*q,{mo:t<k+1.9?1:0})}
  for(let i=0;i<110;i++){const f=rand(i)*TAU,r=R*.94*sqrt(rand(i*3)),px=ex+cos(f)*r+30*sin(t*1.4+i),py=ey+sin(f)*r+22*cos(t*1.2+i*2),w=clamp((t-k-.35-rand(i*7)*1.0)/.65);if(w>=1)continue;const [qx,qy]=quad([px,py],[(px+bx)/2,min(py,by)-420],[bx+(rand(i)-.5)*90,by-226],smooth(w));g.save();fade(min(1,mo*2+.25)*(1-pow(w,8)));hatTim(qx,qy,8+7*rand(i*5));g.restore()}
  const e=outBack((t+.3)/.5);dom(lerp(lerp(740,330,smooth((t+.2)/(o+.2))),1770,z)+20*sin(t),lerp(520,330,z),lerp(1.35,1.05,z)*e,{dir:z>.5?-1:1,look:[.8,.1],open:mo>.3?.5:.2,glow:.9,lh:[-90,-20],rh:[92,-40+20*sin(t*3)]});
  const p=clamp((t-s.at('one kilo'))/.45);if(p>0)tag(1400,910,'1 kg',{p,size:120,b:T1,c:'#ffffff',pad:42});done();vignette(.3,'#05031a')},
'xuyen-qua-ban'(s){const t=s.t,sp=s.at('spread')-.2,d0=s.at('the rock')-.55,b=s.at('the sea')-.45,c=s.at('and you')-.45,m0=inOut((t-d0+.6)/.7);
  if(m0<1){bg('#0a0a30','#241056','#4a1f8a');stars({n:180,seed:181});const e=outCubic((t-sp)/1.6),R=lerp(330,440,smooth(t/2.4))*(1+4*pow(m0,2));glow(960,540,R*1.5,'#5a9fff',.45);g.save();fade(.35+.65*smooth((t-sp)/.7));earth(960,540,R,{spin:t*.08});g.restore();g.save();fade(1-smooth((t-sp-.1)/.4));tuiDuong(960,780,2.1*(1+.06*sin(t*20)*smooth((t-sp+.5)/.4)),{mo:t>sp-.05?1:0,rot:.05*sin(t*9)});g.restore();for(let i=0;i<150;i++){const f=rand(i)*TAU,r=R*.95*sqrt(rand(i*3))*e;if(t<sp)continue;hatTim(960+cos(f)*r+8*sin(t*3+i),500+sin(f)*r+40*e,(7+7*rand(i*5))*(1+m0))}}
  if(m0>0){g.save();fade(smooth(m0*1.6));const X=lerp(lerp(1000,3000,inOut((t-b)/.75)),5010,inOut((t-c)/.75))+70*(t-d0)*(t<b?1:0);bg('#2a1040');const zn=smooth((t-c-.5)/2.4);camera(X+40*zn,540-10*zn,1+.32*zn);
    // 1. đá
    if(X<2700){for(let i=0;i<7;i++){Q(()=>{g.moveTo(-600,1300);for(let x=-600;x<=2300;x+=60)g.lineTo(x,-140+i*190+50*sin(x*.0032+i*.8)+26*sin(x*.009+i*2));g.lineTo(2300,1300)});fill(DA_TANG[i])}for(let i=0;i<60;i++){const x=rand(i)*2300-200,y=rand(i*3)*1080;rock(x,y,14+30*rand(i*5),{c:mix(DA_TANG[min(6,floor(y/190)+1)],'#ffb07a',.28),seed:i,rot:i})}for(const [x,y,r] of[[700,360,110],[1330,760,130]]){Q(()=>{for(let i=0;i<=80;i++){const f=i/80*TAU*2.6,q=r*(.08+.92*i/80);g.lineTo(x+cos(f)*q,y+sin(f)*q)}});pen('#5a2a4a',44);Q(()=>{for(let i=0;i<=80;i++){const f=i/80*TAU*2.6,q=r*(.08+.92*i/80);g.lineTo(x+cos(f)*q,y+sin(f)*q)}});pen('#ffd9a8',28)}for(let i=0;i<7;i++){at(1690+i*26,300+30*sin(i),-.5+i*.18);poly([[-16,0],[-12,-80-30*rand(i)],[0,-110-30*rand(i)],[12,-80],[16,0]],['#8ff0e0','#5fd0d0'][i%2]);done()}}
    // 2. biển
    if(X>1500&&X<4700){g.save();Q(()=>{g.moveTo(2050,-100);g.quadraticCurveTo(2260,500,2020,1200);g.lineTo(4300,1200);g.lineTo(4000,-100)});g.clip();g.fillStyle=vgrad(0,1080,'#3fd0f0','#1478c8',[.75,'#0a3f8a'],'#06225a');g.fillRect(1900,-100,2500,1300);for(let i=0;i<6;i++){g.save();fade(.13);poly([[2200+i*300,-20],[2290+i*300,-20],[2120+i*300,1100],[1900+i*300,1100]],'#ffffff');g.restore()}for(let i=0;i<8;i++)leafy(2150+i*250,1110,.8+.5*rand(i),0,{t,a:'#0f4a6a',b:'#17907a'});for(let i=0;i<26;i++)fish(2100+frac(rand(i)+t*.05)*2000,170+rand(i*3)*620+20*sin(t*2+i),.35+.3*rand(i*5),{c:['#ffb52e','#ff7a5a','#ffe07a'][i%3],f:'#ff5a7a',seed:i,t});fish(2920+60*t-60*b,560+20*sin(t*1.5),3.1,{c:'#ff8a3d',f:'#ffd34d',t:t*.4});for(let i=0;i<20;i++){const k=frac(rand(i)+t*.12);ring(2150+rand(i*3)*1800,1100-k*1150,8+14*rand(i),'#dffaff',4)}g.restore()}
    // 3. bữa mì với con mèo
    if(X>3400){g.save();Q(()=>g.rect(3930,-100,2400,1400));g.clip();box(3900,-100,2400,1400,'#c9504a');for(let i=0;i<16;i++)box(3940+i*150,-100,70,1300,'#d8625288');box(3930,-100,34,1300,'#7a2a3a');box(4200,150,420,430,D1,14);box(4224,174,372,382,'#16205a');for(let i=0;i<14;i++)dot(4240+rand(i)*340,190+rand(i*3)*300,3,'#fff');dot(4500,260,38,'#fff0cf');line(4410,174,4410,556,D1,12);denTran(5200,250,1.15,{day:500,lac:.03*sin(t)});
      folk(2,5030,1080,3.5,{pose:'sit',look:[.2,.7],smile:.7,open:.35+.25*abs(sin(t*7)),rh:[76,-120+5*sin(t*7)],lh:[-52,-66],hold(){line(0,0,-52,-6,'#8a4a2a',5);line(0,6,-52,4,'#a86a3a',5)}});
      for(let i=0;i<6;i++){const x=5096+i*9;curve(x,612+4*sin(t*12+i),x+22*sin(t*9+i),720,x-20+i*8,850,'#ffe9a8',9)}
      box(3950,900,2400,300,'#8a4a2a');box(3950,884,2400,34,'#b86a3a',10);path('M4920 838H5290C5280 930 5220 968 5104 968C4990 968 4930 930 4920 838Z','#f6f0ff');path('M5160 838H5290C5280 930 5220 968 5104 968C5180 930 5190 880 5160 838Z','#cfc4ee');oval(5104,838,186,24,'#ffcf6a');for(let i=0;i<7;i++)curve(4960+i*44,838,4980+i*44,822,5004+i*44,840,'#fff0b8',7);for(let i=0;i<3;i++){const k=frac(t*.5+i/3);g.save();fade(.35*sin(k*PI));curve(5010+i*80,800-120*k,5040+i*80,760-120*k,5000+i*80,700-150*k,'#ffffff',16);g.restore()}meo(5640,900,1.45,{dir:-1,look:[-.7,.1+.3*sin(t*2)],t});g.restore()}
    done();vetTim(t,{n:t>c+.6?70:54,ang:.42,len:760,sp:2.4,seed:3,a:1});g.restore()}
  vignette(.25,'#0a0520')},
'xuong-ham'(s){const t=s.t,m=s.at('under mountains')-.5,c=s.at('into an old')-.5,q=clamp((t-m)/1.1),z=inOut((t-c)/.6);
  if(q<1){bg('#1a1650','#5a2f8a','#ff8a6a');stars({n:120,seed:191,a:.6});peaks(760,'#5a3a9a',{n:5,h:420,seed:6});hills(800,'#3a2470',{amp:40,seed:3});box(-10,840,1940,300,'#241650');tiaRoi(t,850,{n:34,sau:120});{const zc=smooth((t-1.5)/1.6);camera(lerp(960,940,zc),lerp(540,470+300*0,zc),lerp(lerp(1.25,1,outCubic(t/1.5)),1.75,zc),.05*zc)}const y=860-150*.95;ba(900,y,.95,{look:[.2+.3*sin(t*5),-.7],mood:-.7,smile:-.6,open:.2,lh:[-108,-288],rh:[108,-288],nl:1,nr:1,dau:.05*sin(t*8)});dom(1230,560,1.15,{look:[-.4,-.8],mood:.8,smile:-.3,glow:.4,lh:[-70,-60],rh:[70,-60]});for(let i=0;i<3;i++){const k=frac(t*1.6+i/3);g.save();fade(1-k);ring(900,570,170+130*k,'#ffd667',10*(1-k)+2,-2.7,-.45);g.restore()}done()}
  if(q>0&&z<1)split(2,[cx=>{box(-100,0,1200,H,vgrad(0,700,'#ff9a6a','#ffd9a0'));dot(cx+230,190,70,'#fff3c8');poly([[cx-900,1100],[cx-420,430],[cx-250,520],[cx-10,170],[cx+240,470],[cx+420,390],[cx+800,1100]],'#8a5a6a');poly([[cx-100,300],[cx-10,170],[cx+92,292],[cx+30,270],[cx-20,320]],'#fff');for(let i=0;i<6;i++){poly([[cx-900,620+i*90+20*sin(i)],[cx+900,560+i*90],[cx+900,1100],[cx-900,1100]],mix('#7a3f4a','#2a1a40',i/5))}tiaRoi(t,600,{n:16,x0:cx-480,w:960,sau:60,seed:5});box(cx-560,846,1200,14,'#1a1030');Q(()=>{g.moveTo(cx-190,850);g.arc(cx+20,850,210,PI,TAU);g.closePath()});fill('#ffe2a0');Q(()=>{g.moveTo(cx-190,850);g.arc(cx+20,850,210,PI,TAU)});pen('#5a2a3a',20);box(cx-600,770,412,80,'#1a1030');box(cx-600,842,900,10,D1);{const x=cx-560+frac(t*.5)*330;box(x,800,76,34,SH,10);box(x+16,782,42,22,SH,8);dot(x+18,836,11,MUC);dot(x+58,836,11,MUC);glow(x+96,816,60,'#fff3c0',.8)}box(cx-60,700,160,150,'#7f94bf',14);box(cx-36,726,112,90,'#3fc4e8',10);folk(4,cx+158,850,.72,{t,look:[-.8,0]});for(let i=0;i<5;i++)tree(cx-420+i*190,610-10*(i%2),.42,{kind:'pine',c:'#2f7a5a',seed:i})},
    cx=>{box(cx-600,0,1300,H,vgrad(0,700,'#1f8fa6','#aef0d8'));for(let j=0;j<3;j++)for(let i=0;i<5;i++){const x=cx-460+i*230+j*70,h=520-j*110+120*rand(i+j*5);Q(()=>{g.moveTo(x-110,1100);g.quadraticCurveTo(x-60,1100-h*1.3,x,1100-h*1.6);g.quadraticCurveTo(x+66,1100-h*1.3,x+120,1100)});fill(['#6fc8b8','#3f9a9a','#1f6a7a'][j])}for(let i=0;i<4;i++){g.save();fade(.5);oval(cx-300+i*200+40*sin(t*.5+i),420+i*30,190,26,'#eafff6');g.restore()}for(let i=0;i<6;i++)poly([[cx-900,600+i*90],[cx+900,640+i*84],[cx+900,1100],[cx-900,1100]],mix('#1c5a6a','#0c1a3a',i/5));tiaRoi(t,620,{n:16,x0:cx-480,w:960,sau:50,seed:9});box(cx-190,800,1000,76,'#071228');Q(()=>g.roundRect(cx-260,690,420,220,60));fill('#bff4e0');Q(()=>g.roundRect(cx-260,690,420,220,60));pen('#0c2a4a',20);box(cx-120,752,140,150,'#e0b04a',14);box(cx-98,776,96,90,'#3fc4e8',10);folk(1,cx+90,902,.72,{t,dir:-1,look:[.8,0]});at(cx+170,618,0,.8);box(-60,-80,120,80,'#c9444a');for(let j=0;j<2;j++)path(`M${-110+j*24} ${-78-j*62}Q0 ${-104-j*62} ${110-j*24} ${-78-j*62}L${70-j*20} ${-124-j*62}H${-70+j*20}Z`,'#ffb52e');box(-40,-140,80,30,'#c9444a');done()}],{p:q,gap:18,lc:'#fff'});
  // giếng thang mỏ vàng: máy đi theo lồng
  if(z>0){g.save();g.translate(0,H*(1-z));Q(()=>g.rect(0,0,W,H));g.clip();const v=(t-c)*620,sau=clamp((t-c)/(s.d-c));bg(mix('#6a3a3a','#0a1038',sau),mix('#4a2440','#060a24',sau));for(let i=-1;i<9;i++){const yy=((i*170-v)%1530+1530)%1530-200,id=i+floor((v+1)/1530)*9;Q(()=>{g.moveTo(-50,yy);for(let x=0;x<=2000;x+=100)g.lineTo(x,yy+26*sin(x*.006+i*2));for(let x=2000;x>=0;x-=100)g.lineTo(x,yy+96+22*sin(x*.007+i))});fill(alpha(mix(['#c9743a','#8a3a4a','#a8583a'][(i+9)%3],'#1c2a6a',sau*.8),.55));for(let j=0;j<5;j++){const x=(j*443+i*197)%1900,k=.5+.5*sin(t*6+i+j);duong([[x,yy+30],[x+40,yy+56],[x+80,yy+40],[x+130,yy+74]],'#ffc93d',12);spark(x+60,yy+48,14+14*k,'#fff6cf')}}
    tiaRoi(t,1200,{n:18,a:.8*(1-smooth(sau*1.7)),seed:12});box(610,-20,700,1120,'#0a0820');box(590,-20,36,1120,'#7a4a2a');box(1294,-20,36,1120,'#7a4a2a');for(let i=0;i<6;i++){const yy=((i*260-v*1.5)%1560+1560)%1560-200;box(590,yy,740,34,'#9a6234',6);box(590,yy+24,740,10,'#5a3420');glow(650,yy+90,120,'#ffd98a',.7);dot(650,yy+90,16,'#fff3c0')}
    const ry=8*sin(t*22),rx=5*sin(t*17);camera(960,540,lerp(1.25,1.05,sau));at(960+rx,560+ry);line(-120,-1000,-120,-290,'#c9d0e6',9);line(120,-1000,120,-290,'#c9d0e6',9);box(-270,-300,540,36,D1,8);box(-250,-264,500,600,'#1a2348cc');glow(40,60,420,'#ffe58a',.45);ba(-60,166,.92,{bong:0,look:[.3,.5],mood:.5,lh:[-150,-150],rh:[120,-20],mu:()=>muHam()});dom(170,-10,.95,{look:[.2,.8],glow:1,dir:1});for(let i=0;i<6;i++)line(-250+i*100,-264,-250+i*100,336,alpha(D2,i%5?.35:1),i%5?6:18);box(-270,330,540,40,D1,8);box(-270,330,540,14,D3,6);box(-262,130,524,16,D2,6);done();done();g.restore()}vignette(.35,'#05021a')},
'be-xenon'(s){const t=s.t,v=s.at('If one')-.6,b=s.at('bumps')+.05,f=s.at('tiny flash')-.15,z=inOut((t-v)/.9);
  if(z<1){bg('#0a1a3a','#0c2a52');{const c1=inOut((t+.1)/2.0),c2=smooth((t-2)/(v-1.8));camera(lerp(lerp(lerp(560,960,c1),1010,c2),1110,z),lerp(lerp(700,540,c1),520,z),lerp(lerp(lerp(1.95,1,c1),1.14,c2),4.5,z*z),lerp(-.05,0,c1))}
    // vòm hang, đèn, sàn thép
    for(let i=0;i<4;i++){Q(()=>{g.moveTo(-200,1200);g.lineTo(-200+i*110,1000);g.quadraticCurveTo(80+i*110,-120+i*60,960,-150+i*70);g.quadraticCurveTo(1840-i*110,-120+i*60,2120-i*110,1000);g.lineTo(2120,1200);g.closePath()});fill(['#2a3f74','#22366a','#1a2b5a','#13214a'][i])}for(let i=0;i<7;i++){const x=250+i*240,y=190-90*sin((i+.5)/7*PI);line(x,y-90,x,y,'#0a1230',8);dot(x,y,20,'#fff3c0');glow(x,y,240,'#ffe9a0',.35)}
    box(-100,890,2200,300,'#0c1838');box(-100,880,2200,18,'#6a86c4');for(let i=0;i<14;i++)line(960+(i-7)*100,898,960+(i-7)*330,1100,'#1f3468',5);
    // bể: hai lớp vỏ, cửa kính
    const X=1110;softShadow(X,896,430,40,.6);box(X-370,150,740,740,'#5a6fa0',90);box(X+90,150,280,740,'#3f5080',[0,90,90,0]);box(X-346,176,60,688,'#8fa4d4',30);for(const y of[250,790]){box(X-392,y,784,40,'#31406e',10);for(let i=0;i<12;i++)dot(X-364+i*66,y+20,9,'#a9bce8')}for(const k of[-1,1]){curve(X+k*200,160,X+k*220,20,X+k*420,-40,'#c9782a',34);curve(X+k*200,160,X+k*220,20,X+k*420,-40,'#ffb04a',12)}
    dot(X,520,232,'#1f2c55');dot(X,520,212,D1);dot(X,520,190,'#0a5a86');clip(()=>g.arc(X,520,190,0,TAU),()=>{box(X-200,300,400,440,vgrad(330,710,'#5fe0ff','#0a6aa8'));for(let i=0;i<30;i++)xe(X-180+rand(i)*360+6*sin(t*2+i),350+rand(i*3)*350+6*cos(t*2+i),13);g.save();fade(.35);poly([[X-140,320],[X-60,320],[X-150,720],[X-230,720]],'#fff');g.restore()});for(let i=0;i<10;i++){const a=i/10*TAU;dot(X+cos(a)*212,520+sin(a)*212,11,D3)}glow(X,520,420,'#5fe0ff',.35);
    ba(440,784-60+16,.62,{look:[.8,-.7],mood:.7,open:.4,lh:[-120,-20],rh:[180,-210],nr:1,mu:()=>muHam()});dom(620,560,.7,{look:[.9,-.1],glow:.9});done();const p=clamp((t-s.at('ten tonnes')+.1)/.45);if(p>0&&z<.15){g.save();fade(1-z*8);tag(330,300,'10 tonnes',{p,size:110,b:'#062a52',c:'#9ff0ff',pad:42});g.restore()}}
  if(z>.55){g.save();fade(smooth((z-.55)/.4));const n=t-b,hit=n>0,pt=(t-v)/(b-v);longBe(t);camera(960,lerp(620,520,inOut((t-f+.1)/.8)),lerp(1.35,1,inOut((t-f+.1)/.8)));
    const sg=smooth((t-f)/.3)*(.75+.25*sin(t*9));tranBe(70,i=>sg*exp(-abs(i-7)*.12),[0,.8]);const cx=1010,cy=640;
    for(let i=0;i<34;i++){const x0=rand(i)*2100-90,y0=230+rand(i*3)*900,dd=hypot(x0-cx,y0-cy);if(dd<170)continue;const w=hit?26*exp(-n*2.4)*sin(max(0,n*9-dd/130))*(dd<900):0;xe(x0+8*sin(t*1.3+i)+w*(x0-cx)/dd,y0+8*cos(t*1.1+i)+w*(y0-cy)/dd,46+32*rand(i*7))}
    shock(cx-60,cy-20,n,{r:420,c:T5,w:30});if(hit){const e=exp(-n*1.1);const [qx,qy]=shake(30*exp(-n*3),t);xe(cx+70*outBack(n/.4)+qx,cy+30*outBack(n/.4)+qy,92,{sang:max(0,1-abs(t-f-.2)*.9)*.95});if(t>f){const q=t-f;glow(cx+60,cy+30,460*exp(-q*.9)+120,'#eaf8ff',.95*exp(-q*1.1)+.2);for(let i=0;i<4;i++)shock(cx+60,cy+30,q-i*.22,{r:900,c:'#dff6ff',w:20,dur:1.4});for(let i=0;i<14;i++){const a=-PI*(i+.5)/14,r=frac(q*.8+rand(i)*.2)*640;if(q<2.4)dot(cx+60+cos(a)*r,cy+30+sin(a)*r,9,'#fff')}}}else xe(cx,cy,92);
    // hạt tím: lách qua mấy nguyên tử rồi chạm đúng một cái
    const u=clamp(pt),hx=hit?cx-70+520*n*.8:lerp(-120,cx-104,u),hy=hit?cy-40-560*n*.8:lerp(250,cy-34,u)+30*sin(u*9)*(1-u);for(let i=9;i>0;i--){const q=max(0,u-i*.02),x=hit?hx-i*20*.8:lerp(-120,cx-104,q),y=hit?hy+i*22*.8:lerp(250,cy-34,q)+30*sin(q*9)*(1-q);g.save();fade(.5*(1-i/10));dot(x,y,20-i,T4);g.restore()}hatTim(hx,hy,22);done();g.restore()}vignette(.3,'#020a1c')},
'cho-doi'(s){const t=s.t,a=s.at('After two')-.2,n0=s.at('nothing')-.35,it=s.at('In Italy')-.4,k=smooth((t-a+.5)/(n0-a+.2)),ng=Math.floor(k*280),z=inOut((t-it)/.9),gan=bump(t,n0-.1,n0+.5,it-.1,it+.3);
  bg('#1a2a5a','#0f1c42');camera(960+1900*z,540,1);
  // ngoài kia: hang đá, hai ghế xếp
  const hang=(x0,c1,c2)=>{box(x0-40,-60,2000,1200,c1);for(let i=0;i<9;i++)rock(x0+120+i*220,60+60*(i%2),150,{c:c2,seed:i+3});for(let i=0;i<3;i++){dot(x0+360+i*560,250,18,'#fff3c0');glow(x0+360+i*560,250,300,'#ffe9a0',.4+.1*sin(t*3+i))}box(x0-40,880,2000,300,dark(c1,.35));box(x0-40,872,2000,14,'#6a86c4')};
  hang(1900,'#4a2a4a','#6a3f5a');hang(0,'#2c3f7a','#3a5090');
  const S=1.0+.75*gan,bx=780,by=lerp(700,900,gan),gu=k>.05&&k<.95?.35+.65*(sin(t*2.6)>0):0;
  // cốc cà phê chất thành chồng, mạng nhện dày lên
  for(let i=0;i<Math.floor(k*10.9);i++){const c=i%5,r=floor(i/5);at(1330+c*74+37*r,868-r*62);path('M-28 0L-34-62H34L28 0Z','#fff6e2');box(-36,-68,72,14,SH,5);box(-30,-38,60,16,'#1c7062');done()}
  baNgoi(bx,by,S,{look:gan>.4?[.5*sin(t*4),.1]:[.4*sin(t*1.3),.1],shut:gan>.4?0:gu,mood:gan>.4?.9:-.2,smile:gan>.4?0:-.2,open:gan>.4?.25:0,lh:[-96,-8],rh:gan>.4?[232,-335]:[100,-8],dau:gan>.4?0:.07*sin(t*2.6),mu:()=>muHam()});
  mang(1905,-6,460*lerp(.25,1,k),1,-1);const ngu=k>.3&&t<n0;dom(ngu?1640:1190+60*(t<a),ngu?300:lerp(520,430,gan),1.05,{fly:ngu?.2:1,shut:ngu?1:0,look:[-.4,.2],glow:ngu?.35:.8,mood:.3,smile:.1,open:ngu?.15+.1*sin(t*4):0});if(ngu)for(let i=0;i<3;i++){const q=frac(t*.5+i/3);g.save();fade(sin(q*PI));const x=1700+60*q,y=190-120*q,r=16+16*q;duong([[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]],'#dfe8ff',7);g.restore()}
  // Ý: cũng một người, cũng một cái bể, cũng nhún vai
  folk(4,2860,900,2.5,{look:[-.5,-.1],mood:.6,smile:-.2,lh:[-86,-86+8*sin(t*5)*z],rh:[86,-86+8*sin(t*5)*z]});mang(1960,-6,420,1,1);for(let i=0;i<7;i++){at(3150+(i%4)*76+38*floor(i/4),888-floor(i/4)*62);path('M-28 0L-34-62H34L28 0Z','#fff6e2');box(-36,-68,72,14,'#1a9d6c',5);done()}
  // kính và chất lỏng: ta đang ở TRONG bể
  for(const x0 of[0,1900]){g.save();fade(.2);box(x0,0,1900,H,vgrad(0,H,'#3fd0f0','#0a5aa8'));g.restore();for(let i=0;i<4;i++){g.save();fade(.10);poly([[x0+260+i*430,0],[x0+340+i*430,0],[x0+140+i*430,H],[x0+20+i*430,H]],'#fff');g.restore()}}
  box(1840,-20,120,1120,'#31406e');box(1852,-20,40,1120,'#7f94bf');for(let i=0;i<9;i++)dot(1920,60+i*120,13,D2);
  done();for(let i=0;i<9;i++)xe(((rand(i)*2100-900*z+30*sin(t*.6+i))%2100+2100)%2100-60,(i%3===0?60:1010)+50*rand(i*5)+16*cos(t*.8+i),i%3===0?56:70+60*rand(i*3));bubbles(10,{c:'#e0fbff',r:12,seed:7});
  Q(()=>{g.rect(-10,-10,W+20,H+20);g.roundRect(46,40,W-92,H-80,90)});g.fillStyle='#31406e';g.fill('evenodd');Q(()=>g.roundRect(46,40,W-92,H-80,90));pen('#8fa4d4',16);
  if(t>a-.4&&z<.3){const e=outBack((t-a+.4)/.45);g.save();fade(1-z*3.4);fade(clamp((t-a+.4)/.2));at(420,250,-.03,lerp(.8,1,e));box(-210+8,-120+12,420,240,'#04102a66',20);box(-210,-120,420,240,'#062a52',20);text(0,-26,String(ng),130,{c:'#9ff0ff',w:900});text(0,72,'days',52,{c:'#ffffff'});done();g.restore()}vignette(.22,'#020a1c')},
'mat-troi-go-cua'(s){const t=s.t,o=s.at('It was')-.2,c=s.at('The tank')-.35,bat=s.at('it caught')+.05,z=inOut((t-c)/.5),mo=outBack((t-o)/.6);
  if(z<1){const go=t<o?max(0,1-frac((t+.15)*2.1)*3.2):0,[qx,qy]=shake(18*go,t);bg('#0a3a66','#062048');camera(960+qx,540+qy-26*go,lerp(1.0,1.14,smooth(t/3)));
    // trần bể nhìn từ dưới lên: cảm biến xếp vòng, nắp tròn ở giữa
    dot(960,500,1300,'#3f5080');for(let j=0;j<4;j++)for(let i=0;i<14+j*7;i++){const a=i/(14+j*7)*TAU+j*.2,r=490+j*170;camBien(960+cos(a)*r,500+sin(a)*r,66,mo>0?.8*mo:.15+.5*go,[-cos(a),-sin(a)])}dot(960,500,404,'#1f2c55');ring(960,500,384,D1,40);ring(960,500,392,D3,8);
    if(mo>0){clip(()=>g.arc(960,500,364,0,TAU),()=>{box(500,60,920,900,vgrad(140,860,'#ffdf8a','#ff9a4a'));const y=lerp(980,560,mo);sun(960,y,280,{t});const w=t-o;eyes(960,y-40,46,{gap:3,look:[.2*sin(t*2),.3],mood:.6});mouth(960,y+60,110,{smile:1,open:.55});oval(810,y+40,40,22,'#ff6a5a88');oval(1110,y+40,40,22,'#ff6a5a88')});
      const hx=1290,hy=330;line(1190,540,hx,hy,'#ffb52e',46);at(hx,hy,.35*sin(t*9));dot(0,0,46,'#ffd24a');for(let i=0;i<4;i++){const a=-PI*.5+(i-1.5)*.42;line(0,0,cos(a)*92,sin(a)*92,'#ffd24a',28)}line(0,0,-70,-10,'#ffd24a',26);done();rays(960,500,{c:'#fff0b0',a:.22,n:16,r:1700,sp:.02,t})}
    // nắp tròn bật mở quanh bản lề bên trái
    {const w=mo>0?max(.12,1-mo*.88):1;at(600,500,0,w,1);at(360,0,0);dot(0,8,366,'#1a2648');dot(0,0,360,'#7f94bf');dot(0,0,322,'#5a6fa0');ring(0,0,200,'#8fa4d4',30);for(let i=0;i<5;i++){const a=i/5*TAU+t*.2*(mo>0);line(0,0,cos(a)*200,sin(a)*200,'#8fa4d4',26)}dot(0,0,60,D2);for(let i=0;i<12;i++)dot(cos(i/12*TAU)*340,sin(i/12*TAU)*340,13,'#c9d6f6');done();done()}
    if(go>0)for(let i=0;i<3;i++)ring(960,500,(240+90*i)*(1.3-go*.5),alpha('#ffffff',go*(1-i*.25)),16);done()}
  if(z>0){g.save();fade(z);// theo một hạt từ lõi Mặt Trời xuống tới bể
    const u=clamp((t-c)/(bat-c)),Y=lerp(-3300,540,inOut(u)),h=t-bat;bg(u<.4?'#2a0a3a':'#0a1a44');camera(960,Y,lerp(1.12,1,u));
    if(Y>-3000&&Y<-200){for(let i=0;i<130;i++)dot(rand(i)*2100-90,-2600+rand(i*3)*2300,2+4*rand(i*5),'#fff')}
    if(Y<-1200){glow(960,-3300,2000,'#ff7a1f',.9);[['#ff7a1f',1300],['#ff9a2a',1120],['#ffc53a',860],['#ffe27a',560],['#fff8d8',300]].forEach(([k,r],j)=>{smoothPts(blobPts(960,-3300,r,{seed:j+2,amp:.03,t,n:20}));fill(k)});for(let i=0;i<40;i++){const a=rand(i)*TAU,q=frac(t*.9+rand(i*3));spark(960+cos(a)*300*q,-3300+sin(a)*300*q,34*(1-q)+4,'#ff8a3a',t+i)}}
    if(Y>-1500){box(-200,-420,2320,420,vgrad(-420,0,'#5a9fff00','#7fd0ff'));for(let i=0;i<6;i++)box(-200,i*62-10,2320,80,DA_TANG[i]);peaks(8,'#7a4a8a',{n:6,h:260,seed:4});for(let i=0;i<24;i++)rock(rand(i)*1920,60+rand(i*3)*250,20+24*rand(i*5),{c:'#5a3a6a',seed:i,rot:i})}
    if(Y>-900){g.save();Q(()=>g.roundRect(330,330,1260,1100,120));fill('#7f94bf');g.save();Q(()=>g.roundRect(372,372,1176,1100,96));g.clip();box(330,330,1260,900,vgrad(372,1080,'#5fe0ff','#0a4f92'));for(let i=0;i<11;i++)camBien(420+i*112,392,46,h>0?.9*exp(-abs(i-5)*.2)*(.6+.4*sin(t*8+i)):0,[0,.8]);for(let i=0;i<40;i++)xe(390+rand(i)*1150+6*sin(t+i),500+rand(i*3)*600+6*cos(t*1.2+i),28+18*rand(i*5));if(h>0)for(let i=0;i<9;i++){const q=h-i*.24;if(q<0)continue;const x=i?450+rand(i*7+2)*1020:960,y=i?540+rand(i*5+1)*420:760;glow(x,y,170*exp(-q*1.2)+36,'#fff3b0',.35+.65*exp(-q*2));shock(x,y,q,{r:240,c:'#fff3b0',w:16});spark(x,y,30+20*exp(-q*3),'#ffffff',q)}g.restore();g.restore()}
    // dòng hạt từ lõi Mặt Trời
    for(let i=0;i<30;i++){const x=960+(rand(i)-.5)*1500,k=frac(t*1.4+rand(i*3)),y=Y-700+1500*k;line(x,y-120,x,y,alpha('#fff0a0',.5),6);dot(x,y,8,'#ffe27a')}
    if(h<.1){const y=lerp(-3300,760,inOut(u));for(let i=8;i>0;i--){g.save();fade(.5*(1-i/9));dot(960,y-i*26,26-2*i,'#ffe27a');g.restore()}hatVang(960,y,34,{look:[0,.8],smile:.8,open:.4,c:'#ffe27a'})}else{dom(190,640,1.2,{look:[.9,.2],open:.7,smile:1,glow:1,lh:[-70,-60],rh:[80,-60]})}done();g.restore()}vignette(.25,'#0a0520')},
'mot-cu-va'(s){const t=s.t,b=s.at('strange bump')-.05,m=s.at('Much harder')-.45,o=s.at('only one')-.6,z=inOut((t-m)/.7),y=inOut((t-o)/.8),n=t-b;
  if(z<1){const [qx,qy]=shake(n>0?70*exp(-n*2.2):0,t);const e1=s.at('the team')+.1;bg('#04203f','#031230','#02081c');camera(960+qx,560+qy,lerp(1.0,1.32,smooth((t-e1)/(b-e1)))*(n>0?1-.22*outCubic(n/.6):1));tranBe(60,i=>n>0?exp(-n*.5)*exp(-abs(i-8)*.1):.05+.05*sin(t*2+i));const cx=1080,cy=620;
    // bể tối, chỉ có Đom ở cửa kính phía xa; nguyên tử lặng yên
    for(let i=0;i<40;i++){const x=rand(i+2)*2200-140,yy=200+rand(i*3+1)*960,dd=max(40,hypot(x-cx,yy-cy));if(dd<150)continue;const w=n>0?230*outBack(min(1,n/.5))*exp(-n*.9)*exp(-dd/520):0;xe(x+w*(x-cx)/dd+6*sin(t+i),yy+w*(yy-cy)/dd+6*cos(t*.9+i),40+44*rand(i*7),{c:mix('#1f5f8a','#3fc4e8',n>0?exp(-n*.4):.12)})}
    if(n<0){const u=clamp((t-e1+.2)/(b-e1+.2)),hx=lerp(-60,cx-90,pow(u,1.5)),hy=lerp(980,cy+30,pow(u,1.5));g.save();fade(.35+.5*u);for(let i=10;i>0;i--)dot(hx-i*20,hy+i*7,16-i,alpha(T4,.4));hatTim(hx,hy,18);g.restore();xe(cx,cy,100,{c:'#2a6f9a'})}else{xe(cx+260*outCubic(n/1.2),cy-120*outCubic(n/1.2),100,{sang:exp(-n*.8)});glow(cx,cy,1500*exp(-n*.7)+160,'#e8dcff',.98*exp(-n*1.0)+.1);for(let i=0;i<5;i++)shock(cx,cy,n-i*.13,{r:1700,c:i%2?T5:'#ffffff',w:70,dur:1.5});burst(cx,cy,n,{n:54,r:1000,size:24,dur:1.6,c:['#ffffff',T5,'#9ff0ff']})}done();if(n>0&&n<.14)dim(1-n/.14,'#ffffff');
    // mở đầu: bay sau lưng một hạt tím, Trái Đất lớn dần trước mặt
    const a1=1-smooth((t-e1+.35)/.4);if(a1>0){g.save();fade(a1);bg('#0a0a30','#181050','#2a1668');const hx=960+90*sin(t*1.5),hy=600+40*sin(t*2.1),R=70+30*(exp(max(0,t+.3)*1.25)-1);glow(960,470,R*1.7,'#5a9fff',.6);for(let i=0;i<150;i++){const f=rand(i)*TAU,k=pow(frac(rand(i*3)+t*.5),2.2),r=60+1200*k;line(960+cos(f)*r,470+sin(f)*r,960+cos(f)*(r+20+190*k),470+sin(f)*(r+20+190*k),alpha(i%3?'#ffffff':T5,.25+.6*k),2+7*k)}earth(960,470,R,{spin:.6+t*.05});for(let i=16;i>0;i--){const q=i/16;g.save();fade(.55*(1-q));dot(hx+q*q*30*sin(t),hy+q*560,14+q*90,mix(T4,T2,q));g.restore()}glow(hx,hy,190,T4,.8);hatTim(hx,hy,40);g.restore()}}
  // dãy cột đèn: các cú chạm thường, và một cú cao vọt
  if(z>0){g.save();fade(z);bg('#050a24','#0a1c4a');const zz=lerp(1.7,1,inOut((t-m-.2)/1.3));camera(lerp(620,960,inOut((t-m-.2)/1.3)),lerp(800,540,inOut((t-m-.2)/1.3)),zz);box(-300,900,2600,400,'#13265a');box(-300,890,2600,16,'#6a86c4');for(let i=0;i<24;i++){const x=90+i*76,k=i===17,h=k?700*outBack((t-m-.35)/.8):50+80*pow(rand(i*3),2)+6*sin(t*6+i),l=k?1:.7*(1-y*.85);g.save();fade(l);box(x-24,900-h,48,h,k?vgrad(200,900,'#ffffff',T4,T3):vgrad(700,900,'#6ae0ff','#1f6fb8'),24);dot(x,900-h+22,24,k?'#ffffff':'#c9f6ff');if(k)glow(x,900-h,260+20*sin(t*5),T5,.9);g.restore()}
    const by=890-176*.72;ba(620,by,.72,{look:[.9,-.6],mood:.9,open:.35,smile:.1,lh:[-110,-20],rh:[176,-250],kr:'chi'});dom(860,500,.95,{look:[.8,-.4],mood:.8,open:.4,glow:1-.6*y});
    done();g.restore()}
  if(y>0){g.save();fade(y);bg('#02040f','#050a22');const q=t-o,sy=1.3*(1-.5*y);const x=1382,yy=lerp(220,470,y);for(let i=0;i<46;i++){const px=rand(i)*1920,py=rand(i*3)*1080;if(hypot(px-x,py-yy)<240)continue;xe(px,py,22+26*rand(i*5),{c:'#0e2340'})}glow(x,yy,420+30*sin(t*3),T4,.5);spark(x,yy,90+12*sin(t*5),'#ffffff',.2*sin(t));for(let i=0;i<2;i++)shock(x,yy,frac(q*.5+i/2)*1.4,{r:460,c:T5,w:10,dur:1.4});
    // hai bóng người nhỏ đứng ngước nhìn
    Q(()=>{g.moveTo(-50,1130);g.lineTo(-50,960);g.quadraticCurveTo(960,900,1970,960);g.lineTo(1970,1130)});fill('#0a1638');ba(600,930-176*.5,.5,{look:[.9,-.7],mood:.7,rh:[120,-20]});dom(720,740,.5,{look:[.9,-.5],glow:.6});g.restore()}vignette(.45,'#01020a')},
'viet-but-chi'(s){const t=s.t,n0=s.at('Known noise')-.5,h=s.at('one time')-.3,p0=s.at('So it goes')-.4,z1=inOut((t-n0)/.9),z2=inOut((t-p0)/.9);matBan({c:'#5a2f5a'});
  camera(lerp(lerp(1150,610,z1),1330,z2),lerp(lerp(560,560,z1),560,z2),lerp(lerp(1.0,1.42,z1),1.5,z2),lerp(lerp(.03,-.05,z1),.07,z2));
  const lit=smooth((t-h)/.4);soCai(960,560,1.08,{trai(w,hh){// 200 hạt: một hạt sáng lên
      const cl=16,k=clamp((t-n0-.1)/1.2);for(let i=0;i<200;i++){const c=i%14,r=floor(i/14),x=54+c*42,y=130+r*42,e=outBack((k*230-i)/26);if(e<=0)continue;const m=i===92,sw=max(0,1-abs((c+r)/28-frac((t-n0)*.55)*1.3+.1)*7)*(1-lit);dot(x+2,y+3,cl*e,'#0b032244');dot(x,y,cl*e*(m?1+.5*lit*(1+.12*sin(t*8)):1),m&&lit>0?mix('#9aa4bc',SH,lit):mix('#9aa4bc','#ffc93d',sw*.9));dot(x-5,y-5,4*e,'#fff');if(m&&lit>0)ring(x,y,34+4*sin(t*8),SH,6*lit,0,TAU*lit)}},
    phai(w,hh){oTrong(90,190,w-180,430,{t,lw:12});const k=clamp((t-p0-.6)/1.3);if(k>0){const pts=Array.from({length:11},(_,i)=>{const a=-PI/2+i*TAU/10,r=i%2?52:122;return[w/2+cos(a)*r,405+sin(a)*r]});const L=k*10;Q(()=>{pts.forEach((q,i)=>{if(i===0)g.moveTo(q[0],q[1]);else if(i<=L)g.lineTo(q[0],q[1]);else if(i-1<L){const f=L-(i-1),a=pts[i-1];g.lineTo(lerp(a[0],q[0],f),lerp(a[1],q[1],f))}})});pen('#e8e4f4',9);g.setLineDash([3,7]);pen('#8a86a8',4);g.setLineDash([])}}});
  // con dấu đỏ định đóng, bị Đom đẩy ra
  const d1=outBack((t+.3)/.6),day=inCubic((t-1.1)/.8);if(t<n0+.6){conDau(lerp(1330,2300,day),lerp(900,520,d1)+20*sin(t*7)*(1-day),1.05,{rot:lerp(-.06,.5,day)});dom(lerp(1060,1990,day),540,1.2,{look:[.8,0],mood:-.4,smile:-.2,open:.4,rh:[96,-10+14*sin(t*14)],lh:[90,30],dir:1,glow:.9})}
  // bút chì trong tay bà
  if(z2>0){const k=clamp((t-p0-.6)/1.3),L=k*10,i=min(9,floor(L)),pq=j=>{const a=-PI/2+j*TAU/10,r=j%2?52:122;return[960+(350+cos(a)*r)*1.08,560+(-430+405+sin(a)*r)*1.08]},a=pq(i),b=pq(i+1),f=L-i,q0=[lerp(a[0],b[0],min(1,f)),lerp(a[1],b[1],min(1,f))],e=1-outCubic((t-p0-.1)/.6),x=q0[0]+700*e+(k>=1?80*smooth((t-p0-1.9)/.5):0),y=q0[1]+500*e+(k>=1?60*smooth((t-p0-1.9)/.5):0);
    at(x+196,y+34,.62);box(-10,-40,760,120,'#0b032244',50);box(40,-56,760,112,'#fff3dc',50);box(20,-60,44,120,'#ffffff',16);line(170,-56,170,56,SH,26);done();at(x+138,y-14,.5);oval(8,12,86,68,dark(BA.da,.24));oval(0,4,84,64,BA.da);done();
    at(x,y,PI/2-.72);poly([[0,0],[-15,-50],[15,-50]],'#f4d9ae');poly([[0,0],[-6,-20],[6,-20]],'#3a3550');box(-17,-330,34,282,'#ffb52e');box(5,-330,12,282,'#d9861a');box(-17,-352,34,26,'#c9d0e6');box(-17,-392,34,42,'#ff8fa8',8);done();
    for(let j=0;j<4;j++){at(x+84+j*19,y-62+j*24,.18+j*.10);box(-20,-15,96,34,dark(BA.da,.22),17);box(-22,-18,96,31,BA.da,16);oval(-10,-8,9,6,lite(BA.da,.4));done()}at(x+112,y-104,.75);box(-26,-17,92,34,dark(BA.da,.18),17);box(-26,-19,92,31,lite(BA.da,.05),16);done();at(0,0);done()}done();vignette(.3,'#1a0820')},
'ung-vien'(s){const t=s.t,b=s.at('A very light')-.45,c=s.at('Tiny black holes')-.45,n=s.at('Nobody knows')-.35,X1=lerp(2100,640,inOut((t-b)/.6)),X2=lerp(2140,1280,inOut((t-c)/.6)),tat=smooth((t-n)/.45);bg('#0a0628');
  const dai=(a,b,f)=>{if(b-a<4||a>W+80)return;g.save();Q(()=>poly2([[a+45+(a>0?10:-200),0],[b+45-10,0],[b-45-10,H],[a-45+(a>0?10:-200),H]]));g.clip();f((max(0,a)+min(W,b))/2,a-60,b+60);g.restore()};bg('#ffffff');
  dai(0,X1,(cx,a,b)=>{// hạt nặng đi xuyên tường như không
      const rong=X1>1500;box(a-100,0,b-a+200,H,vgrad(0,H,'#c96a3a','#7a2a4a'));for(let r=0;r<13;r++)for(let i=-1;i<16;i++){const x=i*130+(r%2)*65;if(x>b)break;box(x-40,r*86,122,78,mix('#e0814a','#a03f4a',rand(r*7+i)*.7+r*.03),8)}const L=lerp(560,1160,clamp((X1-640)/1280)),u=frac(t*.36+.2),x=lerp(cx-L,cx+L,u),y=430+30*sin(t*3);for(let i=0;i<4;i++){const q=frac(t*1.3+i/4);g.save();fade((1-q)*.7);ring(x,y,170+150*q,T5,14*(1-q)+2);g.restore()}g.save();fade(.35);for(let i=5;i>0;i--)khoiToi(x-i*56,y,150,150,{t,a:.35,seed:3,vien:0,n:3});g.restore();khoiToi(x,y,200,200,{t,a:1,seed:3,n:6});
      const k=lerp(1.7,2.3,clamp((X1-640)/1280));folk(3,cx-40-lerp(0,330,clamp((X1-640)/1280)),1080+60,k,{look:[clamp((x-cx)/300,-1,1),-.8],mood:.8,open:.4,lh:[-70,-60],rh:[70,-150+10*sin(t*4)]});if(X1>1200){g.save();fade(clamp((X1-1200)/500));dom(cx+560,880,1.35,{dir:-1,look:[.6,-.6],mood:.7,open:.4,glow:.9});g.restore()}});
  dai(X1,X2,(cx,a,b)=>{// hạt nhẹ: sóng dài bằng cả thiên hà
      box(a-100,0,b-a+200,H,vgrad(0,H,'#0a2a5a','#0f6a8a'));for(let i=0;i<80;i++)dot(cx-700+rand(i)*1400,rand(i*3)*H,2+3*rand(i*5),'#dff6ff');const R=lerp(300,470,clamp((X2-1280)/640));thienHa(cx,520,R,{mau:'lam',seed:2,tilt:.45,rot:-.3,spin:t*.4});for(let j=0;j<9;j++){const y0=60+j*120;Q(()=>{for(let x=a-20;x<=b+20;x+=16)g.lineTo(x,y0+42*sin((x-cx)*.012+t*3.4+j*.7))});pen(alpha(j%2?T5:T4,.75),14)}for(let i=0;i<9;i++){const x=cx-700+frac(t*.2+i/9)*1400;hatTim(x,60+i*120+42*sin((x-cx)*.012+t*3.4+i*.7),9)}});
  dai(X2,2160,(cx,a,b)=>{// lỗ đen tí hon trong đám lửa thuở đầu
      cx=1600;box(a-100,0,1100,H,vgrad(0,H,'#fff0a8','#ff9a2a',[.7,'#e0402a'],'#8a1a3a'));for(let i=0;i<16;i++){g.save();fade(.5);blob(cx-380+rand(i)*800,rand(i*3)*1080,110+90*rand(i*5),['#ffd24a','#ff7a2a','#fff3c0'][i%3],{seed:i,t,amp:.2});g.restore()}for(let i=0;i<15;i++){const r=26+40*rand(i*7),x=cx-300+rand(i*11)*620+20*sin(t+i),y=80+(i*131)%940+20*cos(t*1.2+i);for(let j=0;j<6;j++){const a=t*4+j*TAU/6+i;ring(x,y,r*(1.5+.12*j),alpha('#fff6d0',.8),6,a,a+.6)}dot(x,y,r*1.12,'#ffb04a');dot(x,y,r,'#0a0418');ring(x,y,r,T4,4)}});
  // không ai biết: ba dải tối lại, chỉ còn nét viền trống
  if(tat>0){g.save();fade(tat*.93);box(0,0,W,H,'#0c0730');g.restore();g.save();fade(tat);for(let i=0;i<3;i++){const x=320+i*640,y=540+10*sin(t*2+i);oTrong(x-190,y-250,380,500,{t:t+i,lw:14})}const X=960+520*sin((t-n)*1.5-.6);dom(X,260+30*sin(t*3),1.25,{dir:cos((t-n)*1.5-.6)>0?1:-1,look:[.6,.8],mood:.6,smile:0,open:.15,glow:1,rh:[80,-20],lh:[-80,-20]});g.restore()}vignette(.25,'#0a0520')},
});

// ==== src/90-lat-so.js
// CẢNH 54–65: lật ngược cuốn sổ
KZ.enter({'trang-sau':{type:'fade',len:.3,c:'#5a2348'},'no-lam-gi':{type:'fade',len:.3,c:'#2a1a6e'},'qua-min':{type:'flash',c:'#ffe9a0',len:.4},'den-trong-nha':{type:'push',dir:'up',len:.5},'ban-do-webb':{type:'iris',x:960,y:540,len:.6},'xoay-so':{type:'fade',len:.3,c:'#5a2f7a'},'dem-xu':{type:'wipe',dir:'left',len:.5},'khong-dong-so':{type:'flash',c:'#ffd9a0',len:.4}});
// tay áo và bàn tay nhìn từ trên: ngón chỉ sang trái, tay áo kéo sang phải theo góc rot
function tayTren(x,y,rot,s=1){at(x,y,rot,s);box(76,-52,900,116,'#0b032244',50);box(70,-60,900,112,'#fff3dc',50);box(56,-64,44,120,'#ffffff',16);line(230,-60,230,52,SH,26);oval(24,6,72,62,dark(BA.da,.22));oval(20,0,70,58,BA.da);for(let j=0;j<4;j++){box(-74+abs(j-1.4)*10,-54+j*27,104,30,dark(BA.da,.2),15);box(-76+abs(j-1.4)*10,-57+j*27,104,27,BA.da,14);oval(-62+abs(j-1.4)*10,-48+j*27,9,6,lite(BA.da,.4))}done()}
// sảnh ngân hàng tím sâu hun hút. den(i) = 0..1 đèn của nhịp thứ i; di = đã đi vào bao xa
function sanh(t,o={}){const {den=()=>1,di=0,vy=430,n=15}=o;bg('#0a0424','#1a0d4a','#0d0630');for(let i=n;i>=0;i--){const z=.62+i*.62-frac(di)*.62,id=i+floor(di);if(z<.3)continue;const f=1/z,l=clamp(den(id)),k=clamp(1-(z-.6)/8.5),c0=mix('#12083a',T3,(.18+.62*l)*k),c1=mix('#0c0528',T2,(.15+.6*l)*k),X=940*f,ty=vy-560*f,by=vy+470*f;
    // nền sàn của nhịp, hai cột, vòm
    poly([[960-X*1.5,by],[960+X*1.5,by],[960+X*1.1,vy+470/(z+.62)],[960-X*1.1,vy+470/(z+.62)]],mix('#0c0528','#3a1f8f',(.2+.7*l)*k));
    for(const d of[-1,1]){const x=960+d*X;box(x-(d>0?0:150*f),ty+120*f,150*f,by-ty-120*f,c0);box(x+(d>0?0:-46*f),ty+120*f,46*f,by-ty-120*f,lite(c0,.12+.1*l));box(x-(d>0?16*f:166*f),by-60*f,182*f,60*f,c1);box(x-(d>0?16*f:166*f),ty+110*f,182*f,44*f,lite(c0,.18))}
    Q(()=>{g.rect(960-X-1400*f,ty-900*f,2*X+2800*f,1060*f);g.moveTo(960+X,ty+160*f);g.ellipse(960,ty+160*f,X,150*f,0,0,-PI,true);g.closePath()});g.fillStyle=c1;g.fill('evenodd');Q(()=>g.ellipse(960,ty+160*f,X,150*f,0,PI,TAU));pen(lite(c0,.25*l+.05),14*f);
    if(l>0)for(const d of[-1,1]){const x=960+d*(X-70*f),y=vy-70*f;glow(x,y,300*f,T4,.75*l*k);dot(x,y,26*f,mix(T3,'#f3ebff',l));}}
  }
// khay đồng để xu ở cạnh cửa. xu = số đồng đã rơi
function khay(x,y,s=1){at(x,y,0,s);softShadow(0,30,360,50,.5);oval(0,14,330,86,D0);oval(0,0,330,84,D1);oval(0,-4,304,70,D2);oval(0,4,280,56,'#8a5210');done()}
function xu(x,y,r,k,o={}){const {rot=0,ng=1,t=T}=o;at(x,y,rot,1,ng);dot(0,r*.12,r,D0);dot(0,0,r,D1);dot(0,0,r*.95,D2);ring(0,0,r*.82,D1,r*.05);for(let i=0;i<28;i++){const a=i/28*TAU;line(cos(a)*r*.87,sin(a)*r*.87,cos(a)*r*.94,sin(a)*r*.94,D1,r*.03)}
  if(k===0){sun(0,0,r*.36,{t,halo:1.2});eyes(0,-r*.03,r*.07,{gap:3});mouth(0,r*.13,r*.17,{smile:1})}
  else if(k===1)earth(0,0,r*.52,{spin:.3+t*.08});
  else if(k===2){dot(0,0,r*.72,'#ffb0a0');clip(()=>g.arc(0,0,r*.72,0,TAU),()=>{const q=r/230;folk(1,-44*q,152*q,1.02*q,{look:[.8,-.1],smile:1,rh:[66,-88],lean:.06,shut:1});folk(2,48*q,152*q,.96*q,{dir:-1,look:[.8,-.1],smile:1,rh:[70,-80],lean:.05,shut:1})})}
  else if(k===3)thienHa(0,0,r*.66,{mau:'tim',tilt:.55,seed:2,spin:t*.2,hao:0});
  g.save();fade(.35);Q(()=>g.arc(0,0,r*.9,PI*1.05,PI*1.42));pen('#ffffff',r*.07);g.restore();done()}
// mặt cắt đất tím: 3 thung lũng, k = độ sâu 0..1
const THUNG=[[430,190,470],[1010,250,660],[1560,170,400]];
const matDat=(x,k,t,j=0)=>{let y=430+j*92+14*sin(x*.006+t*.5+j);for(const [c,w,h] of THUNG)y+=h*k*(1-j*.13)*exp(-pow((x-c)/w,2));return y};
const datTim=(k,t,o={})=>{const cs=['#5a34c8','#43229f','#331a80','#241160','#180b44'];for(let j=0;j<5;j++){Q(()=>{g.moveTo(-200,1500);for(let x=-200;x<=2120;x+=20)g.lineTo(x,matDat(x,k,t,j)+j*20);g.lineTo(2120,1500)});fill(cs[j]);Q(()=>{for(let x=-200;x<=2120;x+=20)g.lineTo(x,matDat(x,k,t,j)+j*20)});g.setLineDash(j?[30,22]:[]);g.lineDashOffset=-t*30;pen(j?alpha(T4,.7-.1*j):T5,j?5:12);g.setLineDash([])}};
// mạng lưới vũ trụ: nút và sợi (tự vẽ theo ý, không phải bản đồ thật)
const GO=[-200,722,1318,2120];
const mucKhi=(i,k,t,d=1)=>{const [cx,w,h]=THUNG[i],yb=matDat(cx,k,t),bo=max(i?matDat(GO[i],k,t):0,i<2?matDat(GO[i+1],k,t):0);return max(yb-h*.62*d,bo+34)};
const NUT=Array.from({length:34},(_,i)=>({x:(i%7)*330-60+230*(rand(i*3+1)-.5)+(floor(i/7)%2)*150,y:floor(i/7)*270-20+190*(rand(i*7+2)-.5),r:26+52*pow(rand(i*11),2)}));
const SOI=[];NUT.forEach((a,i)=>{NUT.map((b,j)=>[hypot(a.x-b.x,a.y-b.y),j]).sort((p,q)=>p[0]-q[0]).slice(1,4).forEach(([d,j])=>{if(d<480&&!SOI.some(e=>e[0]===j&&e[1]===i))SOI.push([i,j,(rand(i*31+j)-.5)*90])})});
const diemSoi=([i,j,c],u)=>{const a=NUT[i],b=NUT[j];return quad([a.x,a.y],[(a.x+b.x)/2+c,(a.y+b.y)/2-c],[b.x,b.y],u)};
function mangLuoi(){for(const [c,w,al] of[[T2,64,.35],[T3,34,.55],[T4,15,.8],[T5,5,.9]]){for(const e of SOI){Q(()=>{for(let i=0;i<=16;i++){const p=diemSoi(e,i/16);g.lineTo(p[0],p[1])}});g.save();fade(al);pen(c,w*(.7+.6*rand(e[0]+e[1])));g.restore()}}for(const n of NUT){glow(n.x,n.y,n.r*3,T4,.8);dot(n.x,n.y,n.r,T4);dot(n.x,n.y,n.r*.6,T5)}}
KZ.film({
'trang-sau'(s){const t=s.t,w=s.at('and wishes')-.2,a=s.at('All matter')-.45,b=s.at('only about')-.2,z=inOut((t-w)/1.0),lat=inOut((t+.1)/(w+.3));
  if(z<1){bg('#2a1238','#5a2348');camera(lerp(1060,960,lat),lerp(640,520,z),lerp(1.5,1.15,lat)*(1+1.6*z*z),.05*(1-lat));for(let i=0;i<8;i++)glow(rand(i)*1920,rand(i*3)*500,240,'#ff9a5a',.2);box(-300,800,2600,500,'#7a2f34');box(-300,796,2600,14,'#b0503f');const P=soNam(960,980,1.05,{w:900,sau:680,cao:400});
    // tờ giấy khổng lồ cong lên theo tay
    const f=lat*PI,pt=(v,k)=>{const base=P(0,v),R=lerp(900,680,v)*1.05,q=f+(1-k)*.5*sin(f);return[base[0]+cos(q)*R*k,base[1]-sin(q)*R*k*.72]};Q(()=>{for(let i=0;i<=12;i++){const p=pt(0,i/12);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}for(let i=12;i>=0;i--){const p=pt(1,i/12);g.lineTo(p[0],p[1])}g.closePath()});fill(lat<.5?'#ffe9bf':'#fff6e0');for(let j=1;j<8;j++)duong(Array.from({length:12},(_,i)=>pt(j/8,(i+1)/12.5)),'#7cc7a4aa',4);const e=pt(.45,1);
    ba(1240,790,1.12,{dir:-1,look:[.6,lat>.6?.5:-.1],mood:lat>.7?1:.3,open:lat>.8?.6:.1,smile:lat>.8?-.2:.3,nghieng:-.03,lh:rieng2(1240,790,1.12,min(1420,max(1010,e[0])),max(e[1],430),-1),rh:lat>.8?[70,-300]:[120,-20],nr:1});done()}
  if(z>0){g.save();fade(z);bg('#07031c','#120a3a','#2a1668');stars({n:240,seed:211});nebula(['#3a1f9a','#1c4fb8'],{seed:14,a:.4});const e=outCubic((t-w-.2)/1.6),k=smooth((t-a)/.8),hz=360;const m0=smooth((t-b)/2.2);camera(lerp(960,1090,m0),lerp(540,520,m0),lerp(1.18,1,e)+.2*m0,.03*m0);
    // trang giấy trải tới tận chân trời, chia ba làn
    const PP=(u,q)=>[960+u*1500/q,hz+700/q],far=lerp(1.3,34,e),lan=(u0,u1,c)=>{const A=PP(u0,.8),B=PP(u1,.8),C=PP(u1,far),D=PP(u0,far);poly([A,B,C,D],c)};lan(-1.06,1.06,G0);lan(-1.04,1.04,G2);lan(-1,-1/3,mix(G2,T2,k));if(k>0){g.save();fade(k);lan(-1,-1+2/3*.16,D2);for(let i=0;i<26;i++){const q=.85+frac(rand(i)-t*.06)*11,p=PP(lerp(-.86,-.36,rand(i*3)),q);oval(p[0],p[1],60/q,12/q,T5)}g.restore()}
    const m=smooth((t-b)/.7);for(const [u0,u1] of[[-1/3,1/3],[1/3,1]]){g.save();fade(m);lan(u0,u1,'#101a44');g.restore()}for(let i=0;i<16;i++){const q=.8*pow(1.28,i+frac(-t*.25)+0);if(q<far&&q>.8)line(...PP(-1,q),...PP(1,q),alpha(m>.5?'#8f9ae0':'#7cc7a4',.6),8/q+1)}for(const u of[-1/3,1/3])line(...PP(u,.8),...PP(u,far),alpha(T0,k),14*k+.1);
    if(m>0)for(let i=0;i<14;i++){const q=1+frac(rand(i)+t*.09)*7,p=PP(lerp(-.28,.95,rand(i*3)),q);g.save();fade(m*.5);ring(p[0],p[1]-6/q,34/q,'#8f9ae0',4);g.restore()}
    ba(1270,770,.72,{look:[-.7,-.2],mood:.9,smile:-.3,open:.3,dir:1,lh:[-92,-296],rh:[92,-296],nl:1,nr:1});dom(1500,560,.8,{dir:-1,look:[.6,.2],mood:.8,open:.4});done();const p=clamp((t-s.at('a third')+.1)/.45);if(p>0)tag(330,720,'1/3',{p,size:170,b:T0,c:'#ffffff',pad:50,r:-.06});g.restore()}vignette(.3,'#05021a')},
'nang-luong-toi'(s){const t=s.t,g0=s.at('whatever')-.3,c=s.at('That audit')-.5,z=inOut((t-c)/.8),cl=clamp((t-c-.55)/.75),w=lerp(W+200,900,z),h=lerp(H+200,900,z);
  bg('#0c1f2c','#134a48');for(let i=0;i<4;i++)keSo(-60+i*520,1160,470,6,{seed:i*9+2,h:180});dim(.45,'#061418');const go=inCubic((t-c-1.9)/.8);camera(960-0,540,1);g.save();g.translate(0,-1100*go);
  if(z>0){box(960-w/2-30,540-h/2-20,w+70,h+50,'#04121077',30);box(960-w/2-24,540-h/2-24,w+48,h+48,X2,24)}
  clip(()=>g.rect(960-w/2,540-h/2,w,h),()=>{bg('#060a2a','#101a5a','#1a2a7a');const u=max(0,t+.4),zoom=exp(.05*u+.030*u*u),S=150*zoom;
    // lưới không gian giãn, ngày càng nhanh
    for(let i=-22;i<=22;i++){const x=960+i*S,y=540+i*S;if(abs(x-960)<1100)line(x,-20,x,1100,alpha('#7f8fff',.55),4+1.2*zoom);if(abs(y-540)<650)line(-20,y,1940,y,alpha('#7f8fff',.55),4+1.2*zoom)}
    for(let i=-7;i<=7;i++)for(let j=-4;j<=4;j++){if(rand(i*13+j*7+50)<.42)continue;const ox=(rand(i+j*3+9)-.5)*.5,oy=(rand(i*5+j+3)-.5)*.5,x=960+(i+ox)*S,y=540+(j+oy)*S;if(abs(x-960)>1080||abs(y-540)>640)continue;const dx=x-960,dy=y-540,v=(.10+.11*u)*.5;for(let q=1;q<7;q++){g.save();fade(.22*(1-q/7));dot(x-dx*v*q*.11,y-dy*v*q*.11,34-q*3,MAU_TH[['vang','lam','ngoc','do_'][abs(i+j*2)%4]][2]);g.restore()}thienHa(x,y,(66+26*rand(i*3+j))*pow(zoom,.45),{mau:['vang','lam','ngoc','do_'][abs(i+j*2)%4],seed:1+abs(i+j)%4,kieu:['xoan','thanh','nhieu'][abs(i*j)%3],tilt:.5+.4*rand(i+j),rot:i+j,spin:t*.7,N:260})}
    if(t>g0&&z<.5)for(let i=0;i<12;i++){const f=i/12*TAU+.2,r=230+frac(t*(.7+.1*u)+rand(i))*640;g.save();fade(.9*(1-(r-230)/640)*smooth((t-g0)/.5));arrow(960+cos(f)*r,540+sin(f)*r*.7,960+cos(f)*(r+130),540+sin(f)*(r+130)*.7,'#ffffff',18);g.restore()}
    if(z<.3){const k=1-z*3;g.save();fade(k);dom(960,520,1.5,{look:[sin(t*3),-.2],mood:.9,open:.6,smile:-.1,glow:1,lh:[-96,-20+10*sin(t*20)],rh:[96,-20-10*sin(t*20)]});g.restore()}});
  // bìa sổ gập lại, dải đánh dấu
  if(cl>0){const q=-cos(outCubic(cl)*PI);const L=960-w/2-24;at(L,540,0,1,1);g.save();g.scale(q,1);const W2=w+48;box(0,-h/2-24,W2,h+48,q<0?'#e9d6a6':'#2a3f9a',24);if(q>0){box(24,-h/2,W2-48,h,'#3a54c0',18);for(const a of[0,1])for(const b of[0,1]){at(a?W2:0,(b?1:-1)*(h/2+24),0,a?-1:1,b?-1:1);path('M0 0H130Q112 30 86 36Q36 44 34 92Q28 118 0 130Z',D2);done()}ring(W2/2,0,190,D2,16);for(let i=0;i<8;i++){const f=i/8*TAU;arrow(W2/2+cos(f)*60,sin(f)*60,W2/2+cos(f)*150,sin(f)*150,D3,16)}}g.restore();done();const r=outBack((cl-.75)/.25);if(r>0){path(`M1230 ${540-h/2-24}h70v${330*r}l-35 -40l-35 40z`,SH)}}
  g.restore();if(t>c+.9){const e=outBack((t-c-.9)/.5);ba(1640,lerp(1400,850,e),1.05,{dir:-1,look:[.7,go>0?-.8:0],smile:.6,mood:.2,lh:[-120,-20],rh:go>0?[200,-330]:[232,-200],nr:1})}done();vignette(.3,'#04101a')},
'no-lam-gi'(s){const t=s.t,e=s.at('Everyone')-.3,a=s.at('The auditor')-.45,v=s.at('what it has')-.35,z=inOut((t-v)/1.1);
  if(z<1){bg('#120a3a','#2a1a6e','#5a2f9a');stars({n:120,seed:221});camera(lerp(960,960,z),lerp(540,470,z),lerp(lerp(1.3,1,outCubic(t/1.6)),4.6,z*z));Q(()=>{g.moveTo(-100,1200);g.lineTo(-100,900);g.quadraticCurveTo(960,850,2020,900);g.lineTo(2020,1200)});fill('#160a40');glow(960,470,760,T3,.55);const w=620+14*sin(t*1.6),h=760+14*sin(t*1.6);oTrong(960-w/2,470-h/2,w,h,{t,lw:20});poly([[960-w/2,850],[960+w/2,850],[1420,1080],[500,1080]],alpha(T4,.22));
    // đám đông đứng quanh hỏi
    const X=[[150,0],[330,3],[500,1],[1420,4],[1600,2],[1780,0]];X.forEach(([x,i],j)=>{const q=outBack((t-e+.9-j*.14)/.45),r=smooth((t-a)/.6);if(q<=0)return;const d=j<3?1:-1;folk(i,x-d*r*50,1010+20*(j%2),1.55*q,{dir:d,look:[.7,-.6],mood:.5,open:.2+.4*abs(sin(t*7+j*2)),rh:[86,-120-20*sin(t*4+j)]});const k=clamp((t-e-.1-j*.13)/.35)*(1-r);if(k>0){at(x+d*30,560-30*(j%2)+10*sin(t*3+j),.1*d,outBack(k));dot(6,8,74,'#0b032255');dot(0,0,74,'#fff');poly([[-d*10,60],[d*30,60],[-d*30,118]],'#fff');curve(-24,-22,-20,-58,8,-50,T3,14);curve(8,-50,42,-34,4,0,T3,14);line(2,0,2,12,T3,14);dot(2,38,9,T3);done()}});
    // bà bước tới trước cửa, Đom cầm đèn
    const b=smooth((t-a+.1)/1.1);if(b>0&&z<.6){g.save();fade(1-z*1.7);const bx=lerp(2100,1130,b);ba(bx,850,.98,{dir:-1,buoc:b<1?t*1.6:0,look:[.8,-.3],smile:.5,mood:.3,lh:[-120,-20],rh:[150,-160]});dom(bx-230,600,1,{dir:-1,glow:1,look:[.8,0]});g.restore()}done()}
  if(z>.5){g.save();fade(smooth((z-.5)/.45));const q=t-v-.6;bg('#0a0424','#160a40');camera(960,540,lerp(1.25,1,outCubic(q/1.6)));for(let i=9;i>=0;i--){const f=pow(1.42,frac(q*.8)-i+3.2);if(f>5)continue;g.save();fade(min(1,(9-i+frac(q*.8))*.5));at(960,470,.05*sin(i+t*.4),f);Q(()=>g.roundRect(-300,-230,600,460,30));pen(mix(T4,T1,i/10),22);Q(()=>g.roundRect(-300,-230,600,460,30));g.setLineDash([30,20]);pen(T5,4);g.setLineDash([]);done();g.restore()}
    glow(960,470,430,'#ffe58a',.5);dom(960,450,1.35,{look:[.5*sin(t*2),.3],glow:1,open:.3,mood:.4,rh:[84,-50],lh:[-84,-50]});ba(700,930,1.1,{look:[.6,-.4],smile:.6,mood:.5,rh:[190,-260],lh:[-120,-20],nr:1});done();g.restore()}vignette(.35,'#05021a')},
'qua-min'(s){const t=s.t,l=s.at('and light')-.35,m=s.at('In our best')-.4,z1=inOut((t-l)/.8),z2=inOut((t-m)/.9);
  // đồng hạt vàng phẳng lì tới chân trời
  bg('#ffb04a','#ffd98a',[.45,'#fff0c0'],'#ffc85a');const hz=400,o1=smooth((t+.1)/2.1);if(z2<=0)camera(960,lerp(760,540,o1),lerp(1.9,1,o1),lerp(-.05,0,o1));else{const k9=smooth((t-m-1)/2.6);camera(lerp(960,1190,k9),lerp(540,600,k9),1+.38*k9)}if(z2>0){g.save();fade(z2);const cx=960,cy=430,R=470;dot(cx,cy,R+34,D0);dot(cx,cy,R+22,D2);dot(cx,cy,R,'#fff8e4');for(let i=0;i<24;i++){const a=i/24*TAU;line(cx+cos(a)*(R-50),cy+sin(a)*(R-50),cx+cos(a)*(R-18),cy+sin(a)*(R-18),MUC,i%2?7:16)}const k=(t-m)*5;at(cx,cy,k);box(-13,-R+90,26,R-50,MUC,13);done();at(cx,cy,k/9);box(-17,-R*.6,34,R*.6+30,SH2,17);done();dot(cx,cy,34,D1);g.restore()}else{glow(960,hz,900,'#ffffff',.8);rays(960,hz,{c:'#ffffff',a:.2,n:18})}
  if(z1<1||z2>0){const a=max(1-z1,z2);g.save();fade(a);g.fillStyle=vgrad(hz,1080,'#ffdf8a','#f09a2a');g.fillRect(-60,hz+40,2040,800);for(let r=0;r<17;r++){const q=.72*pow(1.27,16-r-frac(z2>0?0:t*.7)),y=hz+470/q+26,am=(z2>0?16:8)/q;if(y>1160)continue;const n=min(26,ceil2(12*q));for(let i=-n;i<=n;i++){const x=960+(i+(r%2)*.5)*160/q;if(x<-60||x>1980)continue;const yy=y+am*sin(i*.7+t*3+r);dot(x,yy+6/q,34/q,'#c9741a');dot(x,yy,34/q,'#ffc83a');if(34/q>7)oval(x-11/q,yy-13/q,9/q,5/q,'#fff6cf',-.6)}}g.restore()}
  if(z2>0){const e=outBack((t-m-.3)/.5);ba(1450,lerp(1400,860,e),1.0,{dir:-1,look:[.7,-.4],mood:-.4,smile:-.5,lh:[-110,-10],rh:[34,-190],dau:.05*sin(t*2),shut:(t-m)>2.2?.55:undefined});dom(1760,640,.9,{dir:-1,look:[.6,.1],smile:-.2,mood:.4,glow:.7})}
  // thước thợ xây: bọt nước đứng yên giữa vạch
  if(z1<1){const e=outBack((t-1.15)/.55);if(e>0){at(900,lerp(-300,690,e),-.012*sin(t*3)*exp(-max(0,t-1.7)));softShadow(0,96,620,34,.3);box(-600,-70,1200,150,'#c9333f',18);box(-600,-70,1200,126,'#ff5d55',18);box(-570,-54,1140,14,'#ff9a8a',7);for(const d of[-1,1]){dot(d*480,-6,42,'#a8222f');dot(d*480,-6,28,'#ffd9a0')}box(-190,-48,380,82,'#8a1a2a',41);box(-176,-36,352,58,'#b8f07a',29);box(-160,-30,320,14,'#e8ffc0',7);const bx=70*sin(t*5)*exp(-max(0,t-1.6)*1.6);oval(bx,-10,46,23,'#f6ffe0');oval(bx-12,-17,14,6,'#ffffff');for(const d of[-1,1])line(d*58,-36,d*58,22,MUC,6);done();const f=outBack((t-1.6)/.5);ba(1610,lerp(1400,800,f),1.05,{dir:-1,look:[.8,.2],smile:.5,mood:.3,open:.1,dau:.12,nghieng:-.06,lh:[-120,-20],rh:[170,-90],mu:()=>muHam(0,false)})}}
  // cận: vừa tụ lại đã bị ánh sáng đẩy tung
  if(z1>0&&z2<1){g.save();fade(z1*(1-z2));bg('#ff9a3a','#ffc85a','#ffe9a8');const q=(t-l-.4),ph=frac(q*.95),cum=ph<.55?smooth(ph/.55):1-outCubic((ph-.55)/.45);glow(960,540,900,'#fff',.35+.4*(1-cum));for(let i=0;i<13;i++){const f=i/13*TAU+.3,r=lerp(620,i<5?120:300,cum)*(i<5?1:1.1);hatVang(960+cos(f)*r,540+sin(f)*r*.72,i<5?92:78,{look:[-cos(f),-sin(f)*.7],smile:cum>.6?1:-.3,mood:cum>.6?0:.9,open:cum>.6?.1:.7})}if(ph>.5){const w=(ph-.5)*1.05;for(let i=0;i<3;i++)shock(960,540,w-i*.05,{r:1300,c:'#ffffff',w:90,dur:.6});for(let i=0;i<20;i++){const f=i/20*TAU,r=200+1500*w;at(960+cos(f)*r,540+sin(f)*r*.72,f);duong([[-60,0],[-30,-20],[0,20],[30,-20],[60,0]],'#ffffff',13);done()}}g.restore()}done();vignette(.2,'#7a3a0a')},
'dao-thung-lung'(s){const t=s.t,a=s.at('It started')-.4,b=s.at('and it dug')-.35,c=s.at('Then the ordinary')-.4,k=.10*smooth((t-a)/1)+.90*smooth((t-b)/2.0),h=t-c-.3;
  bg('#08031f','#1a0d4a','#3a1f8a');stars({n:180,seed:231});nebula(['#6b3de0','#2a1a9a'],{seed:7,a:.4});camera(lerp(lerp(700,960,smooth(t/2.4)),1010,smooth(h/2)),lerp(lerp(330,540,smooth(t/2.4)),640,smooth(h/2)),lerp(lerp(1.7,1,smooth(t/2.4)),1.22,smooth(h/2)));
  // vật chất tối chảy về ba chỗ
  for(let i=0;i<90;i++){const [cx]=THUNG[i%3],q=frac(t*(.25+.2*rand(i))+rand(i*3)),x0=cx+(rand(i*7)-.5)*1000,y0=-80+300*rand(i*11),x=lerp(x0,cx,smooth(q)),y=lerp(y0,matDat(cx,k,t)-20,q*q);g.save();fade(sin(q*PI)*.95*smooth((t+.6)/.8));line(lerp(x0,cx,smooth(max(0,q-.09))),lerp(y0,matDat(cx,k,t)-20,max(0,q-.09)**2),x,y,T4,10);hatTim(x,y,9+6*rand(i));g.restore()}
  datTim(k,t);
  for(const [i,[cx,w,hh]] of THUNG.entries()){const e=bump(t,b,b+.4,b+1.7,b+2.1);if(e>0)for(let j=0;j<3;j++){const f=frac(t*1.1+j/3),y=matDat(cx,k,t)-330+190*f;g.save();fade(e*sin(f*PI));poly([[cx-54,y],[cx,y+50],[cx+54,y],[cx+54,y-30],[cx,y+20],[cx-54,y-30]],'#ffffff');g.restore()}
    // khí vàng đổ xuống như thác rồi đọng ở đáy
    if(h>0){const d=smooth(h/2.6),yb=matDat(cx,k,t),yt=mucKhi(i,k,t,d);g.save();Q(()=>{g.moveTo(-200,-400);for(let x=-200;x<=2120;x+=20)g.lineTo(x,matDat(x,k,t)-6);g.lineTo(2120,-400)});g.clip();Q(()=>g.rect(GO[i],-400,GO[i+1]-GO[i],2000));g.clip();Q(()=>{g.moveTo(GO[i],1500);for(let x=GO[i];x<=GO[i+1];x+=20)g.lineTo(x,yt+9*sin(x*.02+t*4));g.lineTo(GO[i+1],1500)});fill(vgrad(yt,yb,'#ffe27a','#ff9a2a'));Q(()=>{for(let x=GO[i];x<=GO[i+1];x+=20)g.lineTo(x,yt+9*sin(x*.02+t*4))});pen('#fff6cf',12);g.restore();glow(cx,yb-60,320,'#ffd24a',.6*d);
      for(let j=0;j<70;j++){const q=frac(h*(.45+.3*rand(j))+rand(j*3)),sd=j%2?1:-1;if(h*(.45+.3*rand(j))+rand(j*3)<1&&q<rand(j*3))continue;const x=cx+sd*w*lerp(1.7,.12,q)*(1+.1*rand(j)),y=matDat(x,k,t)-26-16*rand(j*5);if(y>yt+20)continue;hatVang(x,y,17+11*rand(j*7),{mat:0})}}}
  const e=outBack((t+.25)/.5),dx=lerp(880,1290,smooth((t-1)/3));dom(dx,lerp(250,190,k)+20*sin(t*1.4),1.05*e,{look:[-.3,.9],mood:.7,open:k>.2?.5:.2,glow:1});done();vignette(.3,'#05021a')},
'den-trong-nha'(s){const t=s.t,b=s.at('and those')-.5,h=s.at('Every star')-.35,l=s.at('a small lamp')-.4,z=inOut((t-h)/1.0),z2=smooth((t-l)/1.4);
  if(z<1){bg('#08031f','#1a0d4a','#3a1f8a');stars({n:120,seed:231});camera(1010,lerp(860,760,smooth(t/3)),lerp(lerp(1.7,1.35,smooth(t/3)),.62,z),lerp(.04,-.02,t/3));datTim(1,t);THUNG.forEach(([cx,w,hh],i)=>{const yb=matDat(cx,1,t),on=clamp((t-.45-i*.5)/.5),yt=mucKhi(i,1,t);g.save();Q(()=>{g.moveTo(-200,-400);for(let x=-200;x<=2120;x+=20)g.lineTo(x,matDat(x,1,t)-6);g.lineTo(2120,-400)});g.clip();g.save();fade(1-.8*on);Q(()=>g.rect(GO[i],yt,GO[i+1]-GO[i],900));fill(vgrad(yt,yb,'#ffd86a','#ff9a2a'));g.restore();g.restore();if(on>0){glow(cx,yb-hh*.32,hh*.75,'#ffd98a',.5*on);shock(cx,yb-hh*.32,t-.45-i*.5,{r:460,c:'#fff',w:34});for(let j=0;j<16;j++){const f=t*.7+j*2.4,r=w*(.2+.5*rand(j+i*9));spark(cx+cos(f)*r,yb-hh*.32+sin(f)*r*.5,12+8*sin(t*5+j),'#fff6cf',t)}thienHa(cx,yb-hh*.32,w*.78*outBack(on),{mau:['vang','tim','lam'][i],seed:1+i,tilt:.45,rot:-.2+.2*i,spin:t*.5,kieu:['xoan','xoan','thanh'][i],hao:1})}});done()}
  // ngôi nhà tím khổng lồ, vài ô cửa vàng bé xíu; cả phố nhà như thế
  if(z>0){g.save();fade(z);bg('#0a0424','#1f0f5a','#4a2a9a');stars({n:120,seed:241,a:.5});camera(lerp(960,1130,z2),lerp(540,620,z2),lerp(lerp(1.5,1,z),1.75,z2));
    const nha=(x,y,s,c,sd,den)=>{at(x,y,0,s);box(-330,-620,660,640,c);poly([[-400,-610],[0,-900],[400,-610]],dark(c,.25));box(180,-880,90,190,dark(c,.25));box(60,-620,270,640,dark(c,.16));g.setLineDash([26,18]);g.lineDashOffset=-t*16;Q(()=>{g.moveTo(-330,20);g.lineTo(-330,-610);g.lineTo(-400,-610);g.lineTo(0,-900);g.lineTo(400,-610);g.lineTo(330,-610);g.lineTo(330,20)});pen(alpha(T5,.8),7);g.setLineDash([]);for(let r=0;r<5;r++)for(let i=0;i<6;i++){const wx=-286+i*98,wy=-580+r*112,on=den.includes(r*6+i);if(on){glow(wx+34,wy+38,130,'#ffd24a',.8)}box(wx,wy,68,76,on?'#ffd667':dark(c,.42),8);if(on){thienHa(wx+34,wy+38,27,{mau:['vang','tim','lam'][(r+i)%3],seed:1+i%4,tilt:.6,spin:t,N:260,hao:0});line(wx+34,wy,wx+34,wy+76,D0,3)}}box(-50,-90,100,110,dark(c,.5),[50,50,0,0]);done()};
    for(let i=0;i<9;i++)nha(-60+i*260,760+(i%2)*20,.42,mix('#2a1668','#1a0d4a',(i%3)*.3),i,[[7,20],[13],[4,22],[]][i%4]);Q(()=>{g.moveTo(-200,1300);g.lineTo(-200,830);g.quadraticCurveTo(960,780,2120,830);g.lineTo(2120,1300)});fill('#130838');nha(960,960,1.0,'#3a1f96',1,[8,16,21]);
    ba(1560,960-176*.44,.44,{dir:-1,look:[.7,-.8],smile:.6,mood:.5,rh:[150,-230],nr:1});dom(1440,760,.5,{dir:-1,look:[.8,-.4],glow:1});done();g.restore()}vignette(.32,'#05021a')},
'ban-do-webb'(s){const t=s.t,m=s.at('mapped')-.35,sh=s.at('more than twice')-.2,w=s.at('The weight')-.4,l=s.at('The lights')-.35,z=inOut((t-m)/.8);
  if(z<1){bg('#050820','#101a4a');stars({n:220,seed:251});nebula(['#3a1f9a','#a0306a'],{seed:3,a:.4});camera(lerp(1180,960,smooth(t/2.4)),lerp(420,520,smooth(t/2.4)),lerp(1.75,1,smooth(t/2.4))*(1+2.2*z*z),lerp(.16,-.05,smooth(t/2.4)));
    // tấm chắn nắng nhiều lớp và gương lục giác vàng
    for(let i=0;i<5;i++)poly([[260+i*16,900+i*30],[960,760+i*30],[1660-i*16,900+i*30],[960,1060+i*30]],['#e9a0c8','#c97ad0','#a060d0','#7a4ac0','#5a3aa0'][i]);line(960,780,960,640,'#8c9fc0',34);const hx=(q,r)=>[960+q*150*.87*1.0+r*0,430+r*0+q*0];const S=92,o=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(abs(q+r)>2||(!q&&!r))continue;o.push([960+S*1.76*(q+r/2),430+S*1.53*r])}for(const [x,y] of o){const p=k=>Array.from({length:6},(_,i)=>[x+cos(i*PI/3+PI/6)*S*k,y+sin(i*PI/3+PI/6)*S*k]);poly(p(1.03),'#5a3a10');poly(p(.94),lgrad(x-80,y-80,x+80,y+80,'#fff0a8','#ffc02a','#d9861a'));g.save();fade(.5);clip(()=>poly2(p(.94)),()=>{const sx=x-300+frac(t*.28+x*.0004)*600;poly([[sx,y-100],[sx+50,y-100],[sx-50,y+100],[sx-100,y+100]],'#ffffff')});g.restore()}
    for(const [x,y] of[[700,700],[1220,700],[960,60]])line(x,y,960,330,'#2a2f5a',14);dot(960,330,46,'#2a2f5a');dot(960,330,30,D2);dom(1590,380,1.1,{dir:-1,look:[.8,.1],glow:.9,open:.3});done()}
  if(z>0){g.save();fade(z);bg('#0a0424','#160a40','#0f0630');const q=smooth((t-sh)/1.4),k=smooth((t-w)/2.2);camera(lerp(960,1120,k)+40*sin(t*.5),lerp(540,470,k),lerp(1.02,1.5,k),.03*sin(t*.4));
    // bản đồ cũ: mảng ô thô mờ; vạch quét đi qua để lại bản nét
    const X=lerp(-80,2050,q);if(q<1)clip(()=>g.rect(X,-200,2600,1500),()=>{stamp('mo-cu',0,0,W,H,()=>{box(0,0,W,H,'#1a0d4a');for(let i=0;i<16;i++)for(let j=0;j<9;j++){const x=60+i*120,y=60+j*120;let v=0;for(const n of NUT)v+=n.r/60*exp(-(pow(x-n.x,2)+pow(y-n.y,2))/26000);box(i*120+4,j*120+4,112,112,mix('#1f0f5a',T4,min(1,v*.8)),22)}})});
    if(q>0)clip(()=>g.rect(-400,-300,X+400,1700),()=>{stamp('mang-net',-200,-150,2500,1500,()=>{g.translate(200,150);mangLuoi()})});if(q>0&&q<1){box(X-8,-200,16,1500,'#ffffff');glow(X,540,380,'#d2bdff',.5)}
    // hạt chảy dọc sợi về nút
    if(k>0)SOI.forEach((e,i)=>{for(let j=0;j<2;j++){const p=diemSoi(e,frac(t*.35+rand(i)+j/2)*.5+(i%2?.5:0));g.save();fade(k);hatTim(p[0],p[1],8);g.restore()}});
    if(t>l)NUT.forEach((n,i)=>{const e=outBack((t-l-rand(i)*.9)/.45);if(e<=0)return;glow(n.x,n.y,n.r*3.4,'#ffd24a',.75*min(1,e));for(let j=0;j<3;j++){const f=j*2.1+i;thienHa(n.x+cos(f)*n.r*.75*(j>0),n.y+sin(f)*n.r*.6*(j>0),(34+n.r*.45)*(j?.6:1)*e,{mau:['vang','lam','vang'][j],seed:1+(i+j)%4,tilt:.55,rot:i+j,spin:t*.5,N:260})}});
    done();g.restore()}vignette(.3,'#05021a')},
'xoay-so'(s){const t=s.t,a=s.at('turns')-.35,n=s.at('The big number')-.35,m=s.at('mistake')-.15,ac=s.at('is the account')-.2,x=inOut((t-a)/1.3),z=inOut((t-n)/1.0),z2=smooth((t-ac)/.9);
  matBan({c:'#4a2a6a'});camera(lerp(960,1060,z),lerp(540,520,z),lerp(1,1.32,z)+.22*z2,PI*(1-x)+.03*sin(t*.6));
  // toàn bộ mặt bàn quay theo cuốn sổ
  stamp('ban-xoay',-700,-900,3300,2900,()=>{g.translate(700,900);box(-700,-900,3300,2900,'#5a2f5a');for(let i=0;i<19;i++){box(-700,-900+i*160,3300,156,i%2?'#532a56':'#63345f')}});tachCaPhe(220,140,1);denTran(1750,980,1.5,{day:0});for(let i=0;i<5;i++)xu(230+i*62,960+20*(i%2),42,3,{t:0});
  soCai(960,540,.98,{trai(w,h){for(let i=0;i<5;i++){const y=130+i*118;dot(94,y,26,D2);box(150,y-9,240+80*rand(i),18,'#8a94a8',9);box(w*.78,y-9,90,18,'#8a94a8',9)}},phai(w,h){const e=lerp(0,26,z2);oTrong(80-e,150-e,w-160+2*e,440+2*e,{t,lw:16});const p=clamp((t-n-.1)/.5);if(p>0){at(w/2,370,0,outBack(p));glow(0,0,300,T4,.7*z2+.2);text(0,0,'5/6',230,{c:z2>.5?'#ffe58a':'#ffffff',w:900});done()}
      // khoanh đỏ báo sai, rồi bị tẩy
      const r=smooth((t-n-.25)/.6),xoa=smooth((t-m)/.9);if(r>0&&xoa<1){g.save();fade(1-xoa);Q(()=>g.ellipse(w/2,370,272,172,-.04,-.4,-.4+TAU*1.06*r));pen(SH,18);g.restore()}
      for(let i=0;i<3;i++)box(w*.2,680+i*50,w*.6*(1-.2*i),12,'#8a94a8',6)}});
  if(t>m-.35&&t<m+1.5){const q=clamp((t-m)/1),y0=540-430*.98;at(960+343+270*cos(q*13),y0+363+168*sin(q*13),.4);box(-60,-34,120,68,'#ff8fa8',14);box(6,-34,54,68,'#5b8be0',[0,14,14,0]);done();const ex=960+343+270*cos(q*13),ey=y0+363+168*sin(q*13);dom(ex+135*cos(q*13),ey-40+(sin(q*13)>0?190:150)*sin(q*13),.8,{dir:cos(q*13)>0?-1:1,look:[.8,.4],smile:.8,glow:.9,rh:[100,60],lh:[-70,40]})}
  // hai tay bà giữ hai mép sổ trong lúc xoay
  if(z<1){const o=900*inCubic(z*1.2);tayTren(1700+o,640,.35,1.5);at(220-o,440,PI+.35,1.5);g.scale(1,-1);done();tayTren(220-o,440,PI+.35,1.5)}
  if(z2>0)for(let i=0;i<16;i++){const f=i/16*TAU+t*.3,r=430+160*frac(t*.6+rand(i));spark(960+343+cos(f)*r*.8,490+sin(f)*r*.62,20*(1-frac(t*.6+rand(i))),T5,t)}done();vignette(.32,'#120428')},
'khoan-le'(s){const t=s.t,a=s.at('Every star')-.3,b=s.at('every ocean')-.25,c=s.at('everyone you')-.3,k=s.at('a few coins')-.45,z=inOut((t-k)/1.6);
  if(z<1){// đại cảnh khay xu: ba đồng rơi xuống, mỗi đồng là một phần của ta
    g.save();bg('#2a0f3a','#6a2a3a','#c9702a');for(let i=0;i<14;i++)glow(rand(i)*1920,rand(i*3)*700,200,['#ffb04a','#ff7a5a'][i%2],.22);const Z=lerp(1.0,.10,z);camera(960,lerp(540,-1100,z),Z*lerp(1.12,1,outCubic(t/1.5)));oval(960,830,1500,420,D0);oval(960,800,1500,420,D1);oval(960,790,1420,380,D2);oval(960,815,1340,340,'#7a4210');for(let i=0;i<12;i++)xu(-60+i*190,900+70*sin(i*2.2),120,3+i%2,{ng:.42,rot:.2*sin(i*3),t:0});
      [[a-.75,430,400,0],[b-.2,1490,440,1],[c-.1,960,560,2]].forEach(([q,x,r0,i])=>{const e=clamp((t-q)/.55),R=i===2?330:290;if(e<=0)return;const y=lerp(-500,i===2?560:480,e<1?inCubic(e):1)-(e>=1?60*abs(sin((t-q-.55)*8))*exp(-(t-q-.55)*4):0);softShadow(x,860,R,60,.4*e);xu(x,y,R,i,{t,rot:(1-e)*3+.05*sin(t*1.5+i),ng:e<1?.35+.65*abs(cos(t*9)):1});if(e>=1){const w=t-q-.55;for(let j=0;j<8;j++){const f=-PI*(j+.5)/8;if(w<.5)spark(x+cos(f)*(R+260*w),y+sin(f)*(R+260*w),44*(1-w*2),'#fff6cf',j)}}});
      if(t<a+.2){const u=t+.35;for(let j=0;j<16;j++){const q=u*1.5-rand(j)*.8;if(q<0||q>1.2)continue;xu(200+rand(j*3)*1520,-200+q*q*1150,60+26*rand(j*5),3,{rot:t*8+j,ng:abs(cos(t*12+j)),t:0})}}done();g.restore()}
  if(z>0){g.save();fade(smooth((z-.25)/.6));const y=lerp(.0,1,outCubic((t-k)/2.4));camera(960,lerp(700,540,y),lerp(2.3,1,y));sanh(t,{den:i=>.35+.15*sin(t*1.2+i),di:0});
    // cửa trước: vệt sáng ấm, bàn nhỏ, khay xu, bà và Đom
    poly([[330,1120],[880,1120],[760,850],[560,850]],'#ffb04a33');softShadow(660,1010,240,34,.5);box(548,850,20,170,'#7a3a2a');box(752,850,20,170,'#7a3a2a');box(500,828,320,30,'#b0503f',10);box(500,828,320,9,'#e07a5a',5);at(660,816,0,.42);khay(0,0,1);for(let i=0;i<9;i++)xu(-200+i*50,-16+14*sin(i*2),44,i<3?i:3,{ng:.45,t:0});done();glow(660,800,300,'#ffd24a',.65);
    ba(1010,1010-176*.6,.6,{dir:-1,look:[.7,.2],smile:.5,mood:.4,rh:[190,-190],nr:1,lh:[-110,-20]});dom(860,650,.6,{dir:-1,look:[.7,.5],glow:1});done();g.restore()}vignette(.3,'#0a0320')},
'dem-xu'(s){const t=s.t,a=s.at('for thousands')-.2,k=s.at('and thought')-.4,z=inOut((t-k)/1.6),buoc=clamp((t+.2)/(k+.2))*3,xa=smooth((t-k-.8)/2.2);
  camera(960,lerp(700,540,z),lerp(1.95,1,z));sanh(t,{den:i=>i<1?.35+.1*sin(t):clamp((t-k-.35-i*.11)/.25),di:0});
  // bàn khay giữa sảnh, ba thời đại lần lượt cúi đếm
  const X=960,Y=960;glow(X,Y-230,520*(1-.4*z),'#ffb04a',.6);softShadow(X,Y+10,300,30,.5);box(X-120,Y-130,22,140,'#7a3a2a');box(X+98,Y-130,22,140,'#7a3a2a');box(X-170,Y-150,340,28,'#b0503f',10);box(X-170,Y-150,340,8,'#e07a5a',5);at(X,Y-166,0,.45);khay(0,0);for(let i=0;i<9;i++)xu(-200+i*50,-18+14*sin(i*2),46,i<3?i:3,{ng:.45,t:0});done();
  for(let i=0;i<3;i++){const q=buoc-i,al=i<2?bump(q,0,.16,.94,1.06):smooth(q/.16);if(al<=0)continue;g.save();fade(al);const x=X-250,y=Y-176*.62,rim='#ffc27a',hop=10*abs(sin(t*6));
    const L=rieng2(x,y,.62,X-60+40*sin(t*5),Y-190-hop);
    if(i===0){dang('m',x,y,.62,{c:'#2a1040',rim,chan:1,rh:L,lh:[-120,-150],nghieng:.06,hold(l){line(l[0],l[1]+330,l[0],l[1]-190,'#c9743a',14);spark(l[0],l[1]-215,34,'#ffe58a',t)}});for(let j=0;j<6;j++)spark(X+120+j*70,Y-560+40*sin(j*2),16+5*sin(t*4+j),'#ffe58a',0)}
    if(i===1){dang('z',x,y,.62,{c:'#1a1450',rim,chan:1,rh:L,lh:[-110,-20],nghieng:.06});const px=X+300;line(px,Y,px-70,Y-250,'#7a3a2a',12);line(px,Y,px+70,Y,'#7a3a2a',0.1);line(px+60,Y,px-20,Y-250,'#7a3a2a',12);at(px-40,Y-270,-.55);box(-130,-26,260,52,D1,12);box(-150,-32,50,64,D2,8);box(110,-34,60,68,D2,8);done()}
    if(i===2){dang('f',x,y,.62,{c:'#0f2a50',rim:'#8fe8ff',chan:1,rh:L,lh:[-110,-20],nghieng:.06});const px=X+300;line(px,Y,px,Y-150,'#4f628c',14);at(px,Y-210,.0);path('M-120-80Q0 60 120-80Q0-50-120-80Z','#dfe4f6');path('M-120-80Q0-110 120-80Q0-50-120-80Z','#8c9fc0');line(0,-60,0,-150,'#c9d6f6',8);dot(0,-154,12,SH);done();glow(px,Y-370,90,'#8fe8ff',.5+.4*sin(t*7))}
    g.restore()}
  if(z>0){dom(1340,lerp(900,700,z),.7,{look:[-.3,-.9],mood:1,open:.7*z,glow:1})}done();if(xa>0){g.save();fade(xa*.5);rays(960,430,{c:T5,a:.16,n:20,t});g.restore()}vignette(.32,'#05021a')},
'khong-dong-so'(s){const t=s.t,st=s.at('The stamp')-.3,b=s.at('In the empty')-.5,n=s.at('and she leaves')-.2,z=inOut((t-b)/.8),kr2=s.at('writes a weight')-.4;
  if(z<1){g.save();camera(lerp(1330,900,inOut((t-.35)/1.1)),lerp(360,540,inOut((t-.35)/1.1)),lerp(1.9,1.06,inOut((t-.35)/1.1))*(1+.8*z*z));phong({t,phaoHoa:9});denTran(700,220,1,{day:300,lac:.02*sin(t)});for(let i=0;i<4;i++)shock(1390,300,t-.1-i*.5,{r:300,c:D3,w:12,dur:.9});
    // giá treo con dấu
    box(150,300,26,600,D0);box(120,880,220,26,D1,8);line(163,310,470,310,D1,24);line(163,420,280,312,D1,14);dot(470,310,17,D3);const tr=outBack((t-st-.35)/.5),bx=1000;const lac=.16*sin((t-st)*5)*exp(-max(0,t-st)*.8);if(tr>0){at(450,320,lac);line(0,0,0,64,D2,9);at(0,400,0,.72);conDau(0,30,1);done();done()}banGo(560,1980,880);ba(bx,872,1.12,{dir:-1,look:[.7,-.2],smile:.7,mood:.2,chan:0,lh:[-120,-20],rh:tr>.3?[120,-60]:[210,-240],nr:tr<=.3,hold(l,r){if(tr<=.3){at(r[0],r[1]+330*.62,.1*sin(t*3),.62);conDau(0,60,1);done()}}});soNam(1240,905,.55,{w:520,sau:420,cao:150});dom(1560,560,1.1,{dir:-1,look:[.8,-.3],smile:1,open:.3,glow:1});done();g.restore()}
  if(z>0){g.save();fade(z);matBan({c:'#7a3040'});camera(lerp(1100,1290,smooth((t-b)/2)),lerp(560,560,z),lerp(1.15,1.55,smooth((t-b)/2)),-.05+.04*smooth((t-n)/1.2));const ph=frac(t*.7);for(let i=0;i<5;i++)glow(300*i+100,140,300,[D3,'#ff8fb8','#7fe8ff'][(i+floor(t*1.4))%3],.25*(1-ph));
    const w1=clamp((t-kr2)/1.0),Yo=560-430*1.08,Xo=960;soCai(960,560,1.08,{trai(w,h){for(let i=0;i<5;i++){const y=130+i*118;dot(94,y,26,D2);box(150,y-9,240+80*rand(i),18,'#8a94a8',9);box(w*.78,y-9,90,18,'#8a94a8',9)}},phai(w,h){oTrong(80,120,w-160,400,{t,lw:14});if(w1>0){g.save();Q(()=>g.rect(w/2-260,120,520*w1,400));g.clip();text(w/2,320,'5/6',230,{c:'#ffffff',w:900,qa:w1>=1});g.restore()}const nl=smooth((t-n)/.6);line(120,640,w-120,640,MUC,7);g.save();fade(nl*(.5+.5*sin(t*5)));line(120,640,w-120,640,T4,14);g.restore();if(nl>0)for(let i=0;i<3;i++){const f=frac(t*.7+i/3);g.save();fade(nl*sin(f*PI)*.6);Q(()=>g.roundRect(120-20*f,560-20*f,w-240+40*f,96+40*f,20));pen(T4,5);g.restore()}}});
    const nx=w1<1?Xo+(350-230+460*w1)*1.08:Xo+lerp(580,760,smooth((t-n)/.7))*1.08,ny=Yo+(w1<1?320+90*sin(w1*19):lerp(400,760,smooth((t-n)/.7)))*1.08;{const e=1-outCubic((t-kr2+.7)/.6);butMay(nx+700*e,ny+500*e,1.0,.85);tayTren(nx+130+700*e,ny-50+500*e,.62,.95)}done();g.restore()}vignette(.3,'#1a0820')},
'dong-nho-nhat'(s){const t=s.t,c=s.at('It is the smallest')-.2,al=s.at('It is also')-.1,as=s.at('asked')-.3,q0=clamp((t-c)/(as-c-.3)),u=5*lerp(smooth(q0),q0,.55)*smooth(q0*6),R0=2.5,lop=[
    // 0: trang sổ, ngòi bút thêm một dòng tí hon
    ()=>{matBan({c:'#7a3040'});soCai(330,300,2.0,{phai(w,h){oTrong(60,-60,w-120,320,{t,lw:12});line(90,330,w-90,330,MUC,5)}});const k=clamp((t-.45)/1.1),x=720;for(let i=0;i<3;i++){const e=outBack((t-.35-i*.18)/.3);if(e>0)xu(x+i*64,640,28*e,i,{t})}box(x+190,632,300*k,14,D1,7);box(x+190,632,300*k,6,D3,4);if(u<.4){const px=x+190+300*k+(k>=1?90*smooth((t-1.6)/.5):0),py=640+(k>=1?80*smooth((t-1.6)/.5):0);butMay(px,py,1.15,.8);tayTren(px+146,py-62,.6,1.05)}glow(x+250,640,300,'#ffd24a',.35)},
    // 1: bà bên bàn, dưới đèn
    ()=>{bg('#07231f');g.translate(0,-300);phong({t,phaoHoa:7});denTran(960,250,1.2,{day:300});ba(960,860,1.05,{chan:0,look:[.1,.5],smile:.8,lh:[-110,-20],rh:[90,-30]});banGo(300,1620,880,{h:700});box(-1500,1190,4900,1200,'#051a17');soNam(960,930,.62,{w:560,sau:440,cao:150});dom(1290,560,1,{dir:-1,look:[.6,.4],glow:1,smile:1})},
    // 2: thành phố đêm giao thừa
    ()=>{bg('#141a52','#4b2a86','#b8447f');stars({n:120,seed:261});for(let i=0;i<7;i++){const k=t*.7+i*.37;phao(200+rand(i*3+floor(k))*1520,120+rand(i*7+floor(k))*260,frac(k)/.7*1.4,{r:190,c:[D3,'#7fe8ff','#ff8fb8'][i%3],c2:'#fff'})}for(const k of[-1,1,0]){g.save();g.translate(k*1920,0);city(860,{c:'#5a3292',n:15,h:420,seed:4,lit:.4});g.restore()}box(-3000,1000,8000,2500,'#22154e');box(860,330,200,900,'#2c1c62');box(1020,330,40,900,'#22154e');for(let r=0;r<9;r++)for(let i=0;i<3;i++)box(884+i*50,360+r*74,30,44,(r*3+i)%4?'#ffd97866':'#3a2a7a');box(920,500,80,84,'#ffe58a',30);glow(960,540,260,'#ffd24a',.9);for(const k of[-1,1,0]){g.save();g.translate(k*1920,0);city(960,{c:'#2c1c62',n:12,h:250,seed:9,lit:.6});g.restore()}box(-3000,1300,8000,2500,'#22154e')},
    // 3: Trái Đất
    ()=>{space({c:['#050a26','#101a5a','#1a2a7a'],seed:27});glow(960,540,560,'#5a9fff',.6);earth(960,540,330,{spin:t*.05});dot(960,540,9,'#ffe58a');glow(960,540,70,'#ffd24a',.9)},
    // 4: thiên hà
    ()=>{bg('#0a0628','#1a0d4a');stars({n:240,seed:28});thienHa(960,540,620,{mau:'tim',seed:2,tilt:.55,rot:-.25,spin:t*.06,hao:1,N:1400});for(let i=0;i<14;i++){const f=rand(i)*TAU;thienHa(960+cos(f)*(800+200*rand(i*3)),540+sin(f)*(440+100*rand(i*5)),34,{mau:['lam','vang','ngoc'][i%3],spin:t,N:260,seed:1+i%4})}},
    // 5: trang tím mênh mông, một chấm vàng
    ()=>{bg('#1a0c52','#2a1580','#150a40');for(let j=0;j<4;j++)khoiToi(960+(j%2?1:-1)*(300+j*160),540+(j<2?-1:1)*(180+j*60),620,430,{t,a:.5,seed:j*3+1,n:5});for(let i=0;i<13;i++)line(-50,40+i*86,1970,40+i*86,alpha(T5,.16),4)}];
  const i0=min(4,floor(u)),f=u-i0;
  const ve=(i,k)=>{const z=exp(-(u-i)*R0);at(960,540,0,z);g.translate(-960,-540);if(k<1){fade(k);Q(()=>{g.arc(960,540,lerp(520,1150,clamp((k-.0)*1.0)),0,TAU)});g.clip()}lop[i]();done()};
  ve(min(5,i0+1),1);if(u<5){const k=1-smooth((f-.30)/.45);if(f<.02)ve(i0,1);else if(k>0)ve(i0,k)}
  // chấm vàng nhỏ giơ đèn, hỏi xin xem tổng số
  const m=smooth((u-4.25)/.4);if(m>0){const h=outBack((t-as+.1)/.6),r=smooth((t-as-.7)/1.6),zc=lerp(.45,1.9,smooth((t-as+1.1)/1.2))*lerp(1,.62,r);if(r>0){const w=1720,hh=900;glow(960,520,1500*r,'#ffd98a',.42*r);g.save();fade(r);g.setLineDash([64,40]);g.lineDashOffset=-t*40;Q(()=>g.roundRect(960-w/2,540-hh/2,w,hh,30));pen(T0,30);Q(()=>g.roundRect(960-w/2,540-hh/2,w,hh,30));pen(T5,17);g.setLineDash([]);g.restore();for(let i=0;i<4;i++){const f=frac(t*.35+i/4);g.save();fade(r*.5*sin(f*PI));Q(()=>g.roundRect(960-w/2*f,540-hh/2*f,w*f,hh*f,30));pen(T4,7);g.restore()}}g.save();fade(m);at(960,560,0,zc);glow(0,0,300+260*h,'#ffd24a',.5+.25*h);softShadow(0,64,80,14,.4);line(-20,34,-24,62,'#e09a1a',9);line(20,34,24,62,'#e09a1a',9);hatVang(0,0,46,{look:[.2,-.9],smile:.9,open:.25});const hy=lerp(24,-104,h);duong([[38,4],[62,lerp(24,-40,h)],[66,hy]],'#e09a1a',10);duong([[-38,4],[-60,20],[-48,36]],'#e09a1a',10);line(66,hy,66,hy+12,D1,5);glow(66,hy+34,150+16*sin(t*4),'#fff0a0',.9*h);path(`M48 ${hy+14}H84L90 ${hy+52}H42Z`,D2);box(52,hy+20,28,28,'#fff8d0',6);for(let i=0;i<14;i++){const a=i/14*TAU+t*.15,r=170+180*h+16*sin(t*2+i);g.save();fade(.8*h);line(cos(a)*r,sin(a)*r-40,cos(a)*(r+60),sin(a)*(r+60)-40,alpha('#ffe58a',.55),7);g.restore()}done();g.restore()}vignette(.32,'#0a0320')}
});
const ceil2=x=>Math.ceil(x);

})();
