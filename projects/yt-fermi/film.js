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
const alpha=(c,a)=>c.slice(0,7)+round(clamp(a)*255).toString(16).padStart(2,'0');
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
const _tr=s=>(KZ.tr&&KZ.tr[String(s)])||s;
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
// ===== Vật và nhân vật riêng của "Phiên tòa xử Sự Im Lặng". Mọi tên hàm bắt đầu bằng f để khỏi trùng bộ vẽ chung. =====
const FM={cham:'#1c1259',cham2:'#2c1c86',tim:'#4a2aa8',hong:'#f2478f',hong2:'#a92a78',san:'#ff8fb4',vang:'#ffc93d',vang2:'#d98a1f',kem:'#fff1cf',den:'#0b0530'};
const fTay=(x,y,r,c,o={})=>{const d=o.dir||1;dot(x,y,r,c);oval(x+d*r*.75,y-r*.45,r*.32,r*.55,c,d*.7);dot(x-r*.25,y-r*.3,r*.3,lite(c,.35))};       // bàn tay tròn có ngón cái
const fDay=(pts,c,w)=>{smoothPts(pts,false);pen(c,w)};                                                            // dây cong qua nhiều điểm

// ---------- Dải Ngân Hà nhìn từ trên: đĩa xoắn vẽ sẵn, quay bằng rot, bẹt bằng sq ----------
function fNganHa(x,y,r,o={}){const {rot=T*.05,sq=1,tilt=0,c=['#6a4bff','#ff6fb5','#ffd98a'],key='nh'}=o;
  const L=layer(key,1400,1400,()=>{g.translate(700,700);dot(0,0,690,rgrad(0,0,0,690,alpha(c[1],.42),alpha(c[0],.3),alpha(c[0],0)));
    for(let a=0;a<4;a++)for(const [w,col,off,al] of [[150,c[0],0,.5],[92,mix(c[0],c[1],.55),.1,.75],[44,mix(c[1],c[2],.35),.17,.95],[15,'#fff3df',.21,.9]]){g.save();g.globalAlpha=al;const pts=[];for(let i=0;i<=44;i++){const k=i/44,th=a*PI/2+off+k*3.5,R=70+560*pow(k,.86);pts.push([cos(th)*R,sin(th)*R])}
      for(let i=0;i<44;i++){const k=i/44;g.beginPath();g.moveTo(...pts[i]);g.lineTo(...pts[i+1]);pen(col,w*(1-k*.82))}g.restore()}
    for(let i=0;i<900;i++){const a=rand(i)*TAU,q=640*pow(rand(i+400),.7);dot(cos(a)*q,sin(a)*q,1.2+3*rand(i+900)**3,['#ffffff','#ffe3a6','#bcd4ff','#ffb8d8'][i%4])}
    dot(0,0,170,rgrad(0,0,0,170,'#fffbe6',c[2],alpha(c[1],0)));dot(0,0,62,'#fffdf2')});
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(1,sq);g.rotate(rot);g.drawImage(L,-r,-r,2*r,2*r);g.restore()}

// ---------- hành tinh nhiều kiểu. k: dung nham, băng, khí, xốp, vành, biển, rừng, nhớt, đá ----------
const FHT=['lava','bang','khi','xop','vanh','bien','rung','nhot','da'];
function fHanhTinh(k,x,y,r,o={}){if(typeof k==='number')k=FHT[k%FHT.length];const {rot=0,ang=-2.3,mat,look=[.2,0],smile=.6,mood=0,open=0,seed=1,hat,shut}=o;
  const col={lava:'#5b1f38',bang:'#9fe3ff',khi:'#ff9d5c',xop:'#ffd7a8',vanh:'#e8a13a',bien:'#2384e8',rung:'#35b56a',nhot:'#8fd62f',da:'#b98a7a'}[k];
  if(k==='vanh'){at(x,y,-.35);g.save();g.beginPath();g.rect(-r*3,-r*3,r*6,r*3);g.clip();g.scale(1,.3);ring(0,0,r*1.75,'#ffe1a0',r*.22);ring(0,0,r*1.42,'#c9772e',r*.12);g.restore();done()}
  sphere(x,y,r,col,{ang,atmo:o.atmo===undefined?lite(col,.3):o.atmo,draw(R){g.rotate(rot);
    if(k==='lava'){for(let i=0;i<9;i++){const a=rand(seed+i)*TAU,q=R*.8*rand(seed+i+20);blob(cos(a)*q,sin(a)*q,R*(.12+.16*rand(i)),'#ff5a2a',{seed:i});blob(cos(a)*q,sin(a)*q,R*(.06+.09*rand(i)),'#ffc84a',{seed:i})}for(let i=0;i<5;i++)curve(-R,R*(rand(i)*2-1),0,R*(rand(i+4)*2-1),R,R*(rand(i+9)*2-1),'#ff7a35',R*.035)}
    else if(k==='bang'){oval(0,-R*.92,R*.8,R*.42,'#ffffff');oval(0,R*.95,R*.7,R*.35,'#ffffff');for(let i=0;i<7;i++)curve(-R*(rand(i)+.1),R*(rand(i+3)-.5),0,R*(rand(i+5)-.5)*1.4,R*rand(i+9),R*(rand(i+7)-.5)*1.4,'#5fb8ea',R*.03)}
    else if(k==='khi'||k==='vanh'){const cs=k==='khi'?['#ffbe85','#e86f4e','#ffd9a6','#d85a5a','#ffb070']:['#ffcf6e','#c9772e','#ffe3a0','#d98a35','#f3b34d'];for(let i=0;i<7;i++)box(-R*1.2,-R+i*R*.3,R*2.4,R*(.1+.12*rand(i+seed)),cs[i%5],R*.05);if(k==='khi'){oval(R*.35,R*.32,R*.24,R*.14,'#b83b4f');oval(R*.35,R*.32,R*.15,R*.08,'#ff9d7a')}}
    else if(k==='xop'){for(let i=0;i<22;i++){const a=rand(seed+i)*TAU,q=R*.92*sqrt(rand(seed+i+33)),z=R*(.05+.12*rand(i));dot(cos(a)*q,sin(a)*q,z,'#e0a56c');dot(cos(a)*q+z*.15,sin(a)*q+z*.2,z*.7,'#b97b48')}}
    else if(k==='bien'){for(let i=0;i<4;i++)blob(R*(rand(seed+i)*1.5-.75),R*(rand(seed+i+6)*1.5-.75),R*(.14+.14*rand(i+seed)),'#7fe0a0',{seed:i,t:0});for(let i=0;i<6;i++)box(-R+rand(i+seed)*R*1.4,R*(rand(i+8)*1.6-.8),R*.55,R*.07,'#ffffffcc',R*.04)}
    else if(k==='rung'){for(let i=0;i<12;i++){const a=rand(seed+i)*TAU,q=R*.85*rand(seed+i+3);blob(cos(a)*q,sin(a)*q,R*(.13+.17*rand(i)),i%2?'#1d8a58':'#6fdc6a',{seed:i,t:0})}box(-R*.7,-R*.4,R*.8,R*.07,'#ffffffcc',R*.04);box(-R*.1,R*.35,R*.7,R*.07,'#ffffffcc',R*.04)}
    else if(k==='nhot'){for(let i=0;i<8;i++){const a=rand(seed+i)*TAU,q=R*.8*rand(seed+i+3);dot(cos(a)*q,sin(a)*q,R*(.07+.12*rand(i)),'#5fa81a');dot(cos(a)*q-R*.03,sin(a)*q-R*.03,R*(.03+.05*rand(i)),'#d8ff7a')}}
    else for(let i=0;i<9;i++){const a=rand(seed+i)*TAU,q=R*.85*sqrt(rand(seed+i+3)),z=R*(.07+.12*rand(i));dot(cos(a)*q,sin(a)*q,z,'#8f6357');ring(cos(a)*q,sin(a)*q,z,'#dcb2a2',R*.02,.3,2.4)}}});
  if(k==='vanh'){at(x,y,-.35);g.save();g.beginPath();g.rect(-r*3,0,r*6,r*3);g.clip();g.scale(1,.3);ring(0,0,r*1.75,'#ffe1a0',r*.22);ring(0,0,r*1.42,'#c9772e',r*.12);g.restore();done()}
  if(mat){eyes(x+r*.06,y-r*.06,r*.17,{gap:2.6,look,mood,shut:shut??blink(T,seed)});mouth(x+r*.06,y+r*.26,r*.34,{smile,open})}
  if(hat){at(x,y-r*.92,0,r/100);hat();done()}}

// ---------- SỰ IM LẶNG: khối đêm có mũ trùm. Gốc tọa độ ở giữa đáy, cao khoảng 640 ----------
function fIm(x,y,s,o={}){const {look=[0,0],lid=.25,shut,cong=1,lh,rh,rong=1,sang=0,mat=1,t=T}=o;at(x,y,0,s);
  const nho=6*sin(t*.9),w=380*rong,than=()=>{g.beginPath();g.moveTo(26+nho,-668);g.bezierCurveTo(-60,-672,-196*rong,-560,-206*rong,-400);g.bezierCurveTo(-226*rong,-320,-352*rong,-280,-w,0);
    for(let i=0;i<8;i++){const a=-w+i*w/4,b=a+w/4;g.quadraticCurveTo((a+b)/2,34+16*sin(t*1.6+i*1.9),b,0+(i<7?6*sin(t*1.3+i):0))}
    g.bezierCurveTo(352*rong,-280,226*rong,-320,206*rong,-400);g.bezierCurveTo(196*rong,-540,150,-600,92+nho,-640);g.quadraticCurveTo(76+nho*2,-692,26+nho,-668);g.closePath()};
  glow(0,-330,560,'#8a5bff',.35);
  const tay=(d,p)=>{const vx=d*196*rong,vy=-300,[u,v]=p,mx=(vx+u)/2+d*70,my=(vy+v)/2+30;for(const [c,k] of [['#0a052e',1],['#231762',.8]]){g.beginPath();g.moveTo(vx,vy-60*k);g.quadraticCurveTo(mx,my-70*k,u,v-34*k);g.quadraticCurveTo(u+d*14,v,u,v+34*k);g.quadraticCurveTo(mx-d*30,my+90*k,vx-d*20,vy+90*k);g.closePath();fill(c)}
    for(let i=-1;i<2;i++){at(u,v,(d>0?0:PI)+i*.42*d+(o.xoe||0)*i*.25);box(0,-13,58,26,'#5c49b8',13);box(4,-10,46,9,'#8d7ae0',5);done()}dot(u,v,27,'#5c49b8')};
  if(lh)tay(-1,lh);
  than();fill(vgrad(-680,20,'#24186e','#130a45','#070320'));
  clip(()=>{g.save();than();g.restore()},()=>{glow(-190,-150,260,'#6a35d8',.55);glow(180,-420,220,'#d2408f',.32);glow(60,-60,260,'#2b5fe0',.4);
    for(let i=0;i<90;i++){const a=rand(i+3)*2-1,b=rand(i+77),k=.35+.65*sin(t*(1+rand(i))+i)**2;g.save();fade(k);i%11===0?spark(a*w,-b*660,8+8*rand(i),'#ffffff'):dot(a*w,-b*660,1.4+3*rand(i+50),['#fff','#ffd9f0','#bcd0ff'][i%3]);g.restore()}
    than();pen(lgrad(-w,-600,w,0,'#ff7ac0','#8f7bff','#4fc3ff'),20);
    for(const d of[-1,1])curve(d*118*rong,-300,d*168*rong,-170,d*150*rong,10,'#04021a88',12)});
  // hốc mũ và mắt
  g.beginPath();g.moveTo(0,-590);g.bezierCurveTo(-150,-580,-172,-420,-128,-346);g.quadraticCurveTo(0,-268,128,-346);g.bezierCurveTo(172,-420,150,-580,0,-590);g.closePath();fill('#04021c');pen('#6a55d6',7);
  if(mat>0){const q=shut??blink(t,2);for(const d of[-1,1]){glow(d*58,-438,92,'#b9a6ff',.5*mat*(1-q));eye(d*58,-438,43*mat,{look,shut:q,lid:lid,lidc:'#04021c',c:'#efe9ff',iris:'#2a1a6e'})}}
  if(cong){ring(-0,-228,0,'#fff')}
  if(rh)tay(1,rh);
  if(sang>0)glow(0,-300,420,'#ffe39a',sang);done()}

// ---------- THẨM PHÁN CÁN CÂN: chính là một cái cân biết nói. Gốc ở giữa đáy áo ----------
function fCanCan(x,y,s,o={}){const {tilt=.02*sin(T*1.3),l,r,look=[0,.1],mood=0,open=0,smile=.1,rh,bua=1,shut,toc=0,dau=0}=o;at(x,y,0,s);
  // đòn cân sau đầu
  const L=330,by=-392,px=cos(tilt)*L,py=sin(tilt)*L;
  at(0,by,tilt);path('M-340-12Q-170-40 0-16Q170-40 340-12L340 8Q170-10 0 18Q-170-10-340 8Z','#d98a1f');path('M-340-12Q-170-40 0-16Q170-40 340-12L340-4Q170-28 0-6Q-170-28-340-4Z','#ffe08a');dot(-338,-2,17,'#ffc93d');dot(338,-2,17,'#ffc93d');done();
  for(const [d,f] of [[-1,l],[1,r]]){const X=d*px,Y=by+d*py,sw=.03*sin(T*1.7+d);at(X,Y,sw);for(const e of[-1,1])line(0,0,e*104,190,'#ffd978',6);line(0,0,0,190,'#c9851f',5);if(f){g.save();g.translate(0,188);f();g.restore()}
    path('M-122 188Q0 208 122 188Q100 258 0 260Q-100 258-122 188Z','#e89a26');path('M-122 188Q0 208 122 188Q116 212 96 226Q0 236-96 226Q-116 212-122 188Z','#ffd35c');oval(0,190,122,11,'#b56a14');done()}
  // áo thẩm phán
  path('M-60-300C-190-280-214-150-226 0H226C214-150 190-280 60-300Z','#2a1470');path('M20-300C150-290 200-150 226 0H70C90-130 70-230 20-300Z','#1c0c52');path('M-60-300C-150-286-190-200-206-90Q-150-210-40-262Z','#4a2aa8');
  path('M-74-290Q0-250 74-290L58-150Q0-120-58-150Z','#ffffff');for(let i=0;i<3;i++)path(`M${-52+i*6} ${-250+i*38}Q0 ${-216+i*38} ${52-i*6} ${-250+i*38}Q0 ${-196+i*38} ${-52+i*6} ${-250+i*38}`,'#c9bdf0');
  // đầu
  at(0,-392+dau,toc*.2);for(const d of[-1,1])for(let i=0;i<5;i++){dot(d*(100+8*sin(i*1.4)),-52+i*42,34-i*1.6,'#d8cdf2');dot(d*(97+8*sin(i*1.4)),-57+i*42,26-i*1.6,'#f8f3ff');ring(d*(97+8*sin(i*1.4)),-57+i*42,12,'#cabcec',5,.5,4.6)}done();
  dot(0,-392+dau,104,'#d98a1f');dot(-3,-396+dau,98,'#ffc93d');clip(()=>g.arc(-3,-396+dau,98,0,TAU),()=>{dot(-34,-436+dau,84,'#ffe08a');dot(30,-372+dau,96,'#ffc93d')});
  oval(-56,-362+dau,15,10,'#ff8a4a77');oval(56,-362+dau,15,10,'#ff8a4a77');eyes(0,-404+dau,24,{gap:2.9,look,mood,shut:shut??blink(T,5),bc:'#8a4d0c'});mouth(0,-350+dau,40,{smile,open,c:'#7a3c08'});
  at(0,-392+dau+toc*10,toc*.32);path('M-108-26C-128-120-60-150 0-148C60-150 128-120 108-26C92-74 52-88 0-86C-52-88-92-74-108-26Z','#d8cdf2');path('M-104-40C-112-116-56-142 0-140C50-142 92-122 104-66C80-104 44-110 0-108C-46-110-82-88-104-40Z','#f8f3ff');for(let i=0;i<6;i++)ring(-70+i*28,-116+abs(i-2.5)*9,12,'#cabcec',5,.4,4.4);done();
  // tay cầm búa
  if(bua){const R=rh||[250,-150];const h=limb(150,-206,R[0],R[1],96,96,-1,'#1c0c52',52);limb(150,-206,R[0],R[1],96,96,-1,'#2a1470',40);at(h[0],h[1],o.gocBua??-.5);box(-9,-128,18,150,'#a3542a',8);box(-62,-176,124,62,'#8a3a22',14);box(-62,-176,124,22,'#c9683a',11);box(-46,-180,14,70,'#ffc93d',5);box(32,-180,14,70,'#ffc93d',5);done();fTay(h[0],h[1],27,'#ffc93d')}
  done()}

// ---------- CÔNG TỐ VIÊN BÀN TÍNH. Gốc ở giữa hai bàn chân ----------
function fBanTinh(x,y,s,o={}){const {chay=0,look=[.3,0],mood=0,open=0,smile=.5,lh,rh,rot=0,di=0,kinh=1,la=-1,shut,dir=1}=o;at(x,y,rot,s*dir,s);softShadow(0,6,230,30,.4);
  const b=di?abs(sin(di*TAU))*14:0;for(const d of[-1,1]){const f=di?cos(di*TAU+(d>0?PI:0))*44:0;limb(d*92,-86-b,d*98+f,-10-(di?max(0,sin(di*TAU+(d>0?PI:0)))*30:0),44,46,-1,'#7a3a14',22);box(d*98+f-26,-16-(di?max(0,sin(di*TAU+(d>0?PI:0)))*30:0),68,24,'#1c1259',12)}
  g.translate(0,-b);const L=lh||[-300,-190+10*sin(T*2)],R=rh||[300,-190+10*sin(T*2+1)];limb(-200,-330,L[0],L[1],100,100,1,'#a8571c',24);fTay(L[0],L[1],28,'#fff3dc',{dir:-1});
  box(-222,-566,444,500,'#a8571c',34);box(-222,-574,444,496,'#ffb52e',34);box(-222,-574,444,40,'#ffdc7a',20);box(-190,-386,380,280,'#4a1f6b',14);box(-190,-386,380,16,'#2b0f45',8);
  const cs=['#ff4f8f','#23c4c9','#fff1cf','#ff8a3d','#7a6cf0'];for(let i=0;i<5;i++){const yy=-356+i*56;line(-190,yy,190,yy,'#ffe3a6',6);for(let j=0;j<7;j++){const k=smooth(clamp(chay*7*(.7+.5*rand(i))+.9*rand(i*3+1)-j*.55)),xx=lerp(-160+j*37,-60+j*37,1-frac(rand(i*7)+0)*0-(1-k)*1);
      if(i===la&&j===3)continue;const c=cs[i];oval(xx,yy+3,17,23,dark(c,.35));oval(xx-1,yy,16,22,c);oval(xx-5,yy-8,6,7,lite(c,.55))}}
  path('M-222-120Q0-104 222-120V-96Q222-78 188-78H-188Q-222-78-222-96Z','#d97b1c');
  eyes(0,-462,36,{gap:2.9,look,mood,shut:shut??blink(T,1),bc:'#5a2408'});if(kinh){for(const d of[-1,1]){ring(d*52,-462,50,'#5b1a52',9);ring(d*52,-462,50,'#ff8fb4',3,3.6,5)}line(-6,-462,6,-462,'#5b1a52',9)}mouth(0,-412,54,{smile,open,c:'#5a2408'});
  path('M-40-84L0-66L40-84L40-46L0-62L-40-46Z','#f2478f');dot(0,-65,10,'#a92a78');
  const h=limb(200,-330,R[0],R[1],100,100,-1,'#c96f22',24);fTay(h[0],h[1],28,'#fff3dc');if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}done()}

// ---------- LUẬT SƯ CẶP TÁP: miệng là nắp cặp. Gốc ở giữa đáy ----------
function fCapTap(x,y,s,o={}){const {mo=0,look=[-.3,0],mood=0,sang='#7dffb0',lh,rh,rot=0,trong,shut,chan=1}=o;at(x,y,rot,s);softShadow(0,6,260,30,.4);const h=chan?54:0,up=mo*235;
  if(chan)for(const d of[-1,1]){box(d*110-13,-62,26,52,'#4a1040',10);box(d*110-30,-18,70,24,'#1c1259',12)}
  g.translate(0,-h);
  // trong miệng
  if(mo>.02){at(0,-196);path(`M-236 12L-214 ${-up-6}H214L236 12Z`,'#3a0b34');clip(()=>poly2([[-228,12],[-206,-up],[206,-up],[228,12]]),()=>{glow(0,10,330,sang,.95*mo);glow(0,20,170,'#ffffff',.7*mo);rays(0,40,{n:12,r:420,c:sang,a:.4*mo,sp:.05});if(trong)trong()});done()}
  // thân
  box(-240,-204,480,204,'#7d1750',34);box(-240,-210,480,200,'#d92f7c',34);box(-240,-210,480,54,'#f2478f',26);for(let i=0;i<16;i++){box(-208+i*27,-34,15,6,'#ffb0d0',3)}box(-240,-120,480,10,'#a51f5f');
  for(const d of[-1,1]){box(d*150-24,-218,48,122,'#5b1a52',10);box(d*150-20,-150,40,44,'#ffc93d',9);box(d*150-20,-150,40,14,'#ffe9a0',7);dot(d*150,-126,7,'#a86a14')}
  for(let i=0;i<20;i++)box(-222+i*22.4,-221,13,17,i%2?'#ffd35c':'#ffeaa8',4);
  // nắp
  at(0,-214-up,-mo*.05);for(let i=0;i<20;i++)box(-222+i*22.4,-6,13,17,i%2?'#ffd35c':'#ffeaa8',4);path('M-240 0V-96Q-240-150-186-150H186Q240-150 240-96V0Z','#b8246a');path('M-240-4V-100Q-240-154-186-154H186Q240-154 240-100V-60Q0-20-240-60Z','#f2478f');path('M-226-104Q-222-142-184-142H60Q-120-136-226-104Z','#ff8fbd');
  path('M-74-150C-78-214 78-214 74-150','#5b1a52',26);path('M-74-150C-78-214 78-214 74-150','#8a2a72',10);eyes(0,-78,34,{gap:3.2,look,mood,shut:shut??blink(T,3),bc:'#5b1a52'});done();
  path('M-52-10L0 12L52-10L52 34L0 14L-52 34Z','#ffc93d');dot(0,12,11,'#d98a1f');
  if(lh){limb(-232,-120,lh[0],lh[1],90,90,1,'#8a1c56',22);fTay(lh[0],lh[1],25,'#ffd0a1',{dir:-1})}if(rh){limb(232,-120,rh[0],rh[1],90,90,-1,'#8a1c56',22);fTay(rh[0],rh[1],25,'#ffd0a1')}done()}

// ---------- CHIẾC GHẾ TRỐNG: vật dẫn xuyên phim. Gốc ở giữa chân ghế, cao khoảng 620 ----------
function fGhe(x,y,s,o={}){const {bien=1,sang=0,lac=0,c='#c2266b',go='#d98a1f',chu='',ve}=o;at(x,y,0,s);softShadow(0,4,210,34,.5);if(sang)glow(0,-300,460,'#ffd978',.5*sang);
  const g1=go,g2=lite(go,.35),g3=dark(go,.35);
  for(const d of[-1,1]){path(`M${d*150} -210L${d*132} -10H${d*164}L${d*176} -210Z`,g3)}
  // lưng ghế
  path('M-150-196V-470C-150-560-70-572-58-600C-40-644 40-644 58-600C70-572 150-560 150-470V-196Z',g3);path('M-142-196V-466C-142-548-64-566-50-596C-34-632 34-632 50-596C64-566 142-548 142-466V-196Z',g1);path('M-142-300V-466C-142-548-64-566-50-596C-34-632 34-632 50-596Q-10-590-40-560C-100-530-112-480-112-300Z',g2);
  path('M-108-206V-452C-108-516-48-530 0-530C48-530 108-516 108-452V-206Z',dark(c,.3));path('M-100-206V-448C-100-506-44-520 0-520C30-520 62-514 80-496C-20-490-70-440-76-206Z',c);for(let i=0;i<3;i++)for(let j=0;j<3-(i%2);j++)dot(-52+j*52+(i%2?26:0),-450+i*74,7,'#ffd35c');
  // chạm khắc: hành tinh có vành và hai ngôi sao
  dot(0,-592,19,'#fff1cf');at(0,-592,-.3);oval(0,0,33,8,'#7a3c08');oval(0,-2,30,5,'#ffe9a0');done();dot(0,-597,14,'#fff1cf');spark(-72,-540,13,'#fff1cf');spark(72,-540,13,'#fff1cf');dot(-146,-486,15,g2);dot(146,-486,15,g1);
  // đệm, tay ghế, chân trước
  path('M-176-214Q0-262 176-214L190-160Q0-132-190-160Z',dark(c,.35));path('M-176-222Q0-268 176-222L186-184Q0-160-186-184Z',c);path('M-160-222Q-20-256 110-238Q-40-232-150-198Z',lite(c,.3));path('M-196-172Q0-142 196-172V-128Q0-98-196-128Z',g1);path('M-196-172Q0-142 196-172V-158Q0-128-196-158Z',g2);path('M0-150Q100-152 196-172V-128Q100-104 0-107Z',alpha('#7a3c08',.25));
  for(const d of[-1,1]){path(`M${d*142} -384Q${d*216} -392 ${d*222} -350Q${d*220} -328 ${d*198} -330L${d*196} -170H${d*170}L${d*172} -338L${d*142} -346Z`,d<0?g1:g3);dot(d*206,-356,20,d<0?g2:g1);dot(d*206,-356,9,g3);path(`M${d*194} -136Q${d*216} -60 ${d*188} -14Q${d*214} -10 ${d*216} 6H${d*150}Q${d*150} -14 ${d*166} -22Q${d*182} -70 ${d*156} -124Z`,d<0?g1:g3)}
  if(bien){at(0,-420,lac);line(-62,-34,-62,-2,'#ffe9a0',4);line(62,-34,62,-2,'#ffe9a0',4);box(-112,-2,224,92,'#7a3c08',10);box(-108,-6,216,88,'#fff1cf',10);ring(-62,12,0,'#fff');if(ve)ve();else if(chu)text(0,39,chu,30,{c:'#5b1a52',w:900});done()}done()}

// ---------- PHÒNG XỬ ÁN giữa vũ trụ ----------
const FKH=[['moon','#cdbff0'],['sao','#ffcf5a'],['vanh','#ff9d6b'],['choi','#7ad7ff'],['moon','#ff9cc4'],['da','#a58be8'],['sao','#ff8a5a']];
function fKhach(i,x,y,s,o={}){const [k,c]=FKH[i%FKH.length],b=4*sin(T*1.7+i*1.3),look=o.look||[.5*sin(T*.5+i),.1];at(x,y+b,.05*sin(T*.9+i),s);
  if(k==='sao'){g.beginPath();for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,q=j%2?36:62;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath();fill(c);g.lineJoin='round';pen(c,16);dot(-12,-12,24,lite(c,.35))}
  else if(k==='choi'){path('M-20-30Q50-100 120-110Q90-40 20 34Z',alpha(c,.5));dot(0,0,48,c);dot(-12,-12,30,lite(c,.4))}
  else{if(k==='vanh'){at(0,0,-.3);oval(0,0,86,20,'#ffe0a0');done()}dot(0,0,52,dark(c,.25));dot(-4,-4,48,c);dot(-16,-16,28,lite(c,.25));if(k==='vanh'){at(0,0,-.3);g.save();g.beginPath();g.rect(-90,0,180,30);g.clip();ring(0,0,0,'#fff');g.scale(1,.24);ring(0,0,80,'#ffe0a0',14);g.restore();done()}if(k==='moon'){dot(24,20,8,dark(c,.2));dot(-26,26,6,dark(c,.2))}}
  eyes(0,-4,11,{gap:2.8,look,shut:o.shut??blink(T,i)});mouth(0,20,18,{smile:o.smile??.3,open:o.open||0});done()}
function fTroi(o={}){const {c=['#1a0f5c','#5b2399','#d9488f','#ffae6b'],nh=1}=o;bg(...c);nebula(['#7a3bd8','#ff5fa2','#3a5be8'],{seed:6,a:.5,n:7});stars({seed:9});if(nh)fNganHa(960+(o.dx||0),300,430,{sq:.42,tilt:-.25,rot:T*.04})}
function fToaLop(){return layer('toa',2400,1350,()=>{g.scale(1.25,1.25);const w=['#2b1a83','#4b259c','#6b2f9f'];
  // tường, khoét vòm giữa và hai vòm bên
  g.beginPath();g.rect(0,0,W,H);const vom=(cx,y0,r,y1)=>{g.moveTo(cx+r,y1);g.lineTo(cx+r,y0);g.arc(cx,y0,r,0,PI,true);g.lineTo(cx-r,y1);g.closePath()};vom(960,330,310,760);vom(330,380,150,700);vom(1590,380,150,700);g.fillStyle=vgrad(0,860,...w);g.fill('evenodd');
  for(const [cx,r,y0,y1] of [[960,310,330,760],[330,150,380,700],[1590,150,380,700]]){for(const [e,c,l] of [[14,'#ffc93d',12],[34,'#a92a78',22],[52,'#ff8fb4',7]]){g.beginPath();g.moveTo(cx-r-e,y1);g.lineTo(cx-r-e,y0);g.arc(cx,y0,r+e,PI,0);g.lineTo(cx+r+e,y1);pen(c,l)}for(let i=0;i<13;i++){const a=PI+PI*i/12;dot(cx+cos(a)*(r+34),y0+sin(a)*(r+34),5,'#ffe08a')}}
  // chấn song vòm giữa
  for(const a of [-1.05,-.52,.52,1.05])line(960+sin(a)*150,330-cos(a)*150,960+sin(a)*306,330-cos(a)*306,'#ffc93d',7);g.beginPath();g.arc(960,330,150,PI,0);pen('#ffc93d',7);
  // cột
  for(const [cx,k] of [[70,1.1],[566,1],[1354,1],[1850,1.1]]){const q=46*k;box(cx-q,70,q*2,760,'#c23a86');box(cx-q,70,q*.7,760,'#f06fae');box(cx+q*.45,70,q*.55,760,'#8a2470');for(let i=0;i<3;i++)box(cx-q*.35+i*q*.42,120,5,640,'#a92a7888');box(cx-q*1.35,40,q*2.7,30,'#ffe08a',8);box(cx-q*1.2,68,q*2.4,24,'#d98a1f',6);box(cx-q*1.3,770,q*2.6,30,'#ffc93d',8);box(cx-q*1.5,798,q*3,40,'#d98a1f',8);ring(cx-q*1.1,82,17,'#ffc93d',8);ring(cx+q*1.1,82,17,'#ffc93d',8)}
  // diềm trên
  box(0,0,W,44,'#1c1259');box(0,40,W,9,'#ffc93d');for(let i=0;i<40;i++)path(`M${i*48} 49h48l-24 26z`,i%2?'#f2478f':'#7a2a9c');
  // cờ
  for(const cx of [450,1470]){path(`M${cx-48} 96H${cx+48}V430L${cx} 392L${cx-48} 430Z`,'#1c1259');path(`M${cx-40} 96H${cx+40}V412L${cx} 378L${cx-40} 412Z`,'#f2478f');path(`M${cx-40} 96H${cx-8}V384L${cx-40} 412Z`,'#ff7fb0');line(cx,190,cx,280,'#ffe08a',7);line(cx-30,206,cx+30,206,'#ffe08a',6);for(const d of[-1,1]){g.beginPath();g.arc(cx+d*28,232,15,0,PI);fill('#ffe08a')}box(cx-18,278,36,8,'#ffe08a',4)}
  // khán đài hai bên
  for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<3;i++){const y=640+i*92,x=540-i*62;path(`M0 ${y}H${x}Q${x+38} ${y} ${x+38} ${y+40}V${y+110}H0Z`,['#8a2a8a','#a5307f','#c23a7a'][i]);box(0,y,x+20,13,'#ffc93d',6);for(let j=0;j<6;j++)box(18+j*84,y+34,62,46,alpha('#5b1a66',.55),8)}g.restore()}
  // sàn
  path('M0 860H1920V1080H0Z','#2b1a83');for(let i=0;i<18;i++)if(i%2)poly([[960+(i-9)*120,860],[960+(i-8)*120,860],[960+(i-8)*330,1080],[960+(i-9)*330,1080]],'#3b249c');path('M760 860H1160L1420 1080H500Z','#d13478');path('M790 860H1130L1360 1080H560Z','#f2478f');line(790,860,560,1080,'#ffd35c',7);line(1130,860,1360,1080,'#ffd35c',7);box(0,852,W,12,'#ffc93d')})}
const fSanDuoi=()=>{box(-600,1078,3120,600,'#2b1a83');poly([[560,1076],[1360,1076],[1560,1400],[360,1400]],'#f2478f')};
function fToa(o={}){const {khach=1,troi=1,look,toi=0,ban=1,sao=1,nhay=0}=o;if(troi)fTroi(o);fSanDuoi();g.drawImage(fToaLop(),0,0,W,H);
  if(khach)for(const d of[0,1])for(let i=0;i<3;i++)for(let j=0;j<4-(i>0);j++){const x=78+j*126+(i%2)*40,y=606+i*92;fKhach(i*5+j*3+d*2,d?W-x:x,y-nhay*34*abs(sin(T*7+i*1.3+j*.9)),.72,{look:look||[d?-.7:.7,.1],smile:o.cuoi??.2,open:o.on?talk(T+i+j*2,o.on):0})}
  if(khach){for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<3;i++){const y=640+i*92,x=540-i*62;box(0,y-2,x+22,22,'#ffc93d',9);box(0,y+14,x+22,9,'#8a4a14',4)}g.restore()}}
  if(toi)dim(toi)}
// bục thẩm phán, vẽ sau thẩm phán
function fBuc(x=960,y=870,s=1){at(x,y,0,s);path('M-330-250H330L360 0H-360Z','#8a2470');path('M-330-250H330L336-200H-336Z','#ff7fb0');path('M-372-286H372Q386-286 386-268V-250Q386-238 372-238H-372Q-386-238-386-250V-268Q-386-286-372-286Z','#ffc93d');box(-378,-286,756,16,'#ffe9a0',8);path('M-250-206H250L264-30H-264Z','#a92a78');path('M-250-206H250L252-186H-252Z','#6b1a5a');for(const d of[-1,1]){box(d*296-26,-226,52,226,'#c23a86',8);box(d*296-26,-226,18,226,'#f06fae',8)}
  dot(0,-116,62,'#ffc93d');dot(0,-116,50,'#8a2470');line(0,-150,0,-84,'#ffe08a',8);line(-32,-138,32,-138,'#ffe08a',7);for(const d of[-1,1]){g.beginPath();g.arc(d*30,-118,15,0,PI);fill('#ffe08a')}box(-20,-88,40,9,'#ffe08a',4);done()}
const fDauKhan=(o={})=>{for(let i=0;i<9;i++){const x=-20+i*245,y=1090+30*rand(i+3)-(o.len||0),c=['#150b48','#1b0f58','#110838'][i%3];if(i%3===1){at(x,y,.1);g.beginPath();for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,q=j%2?62:104;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath();fill(c);pen(c,24);done()}else{dot(x,y,104,c);if(i%3===2)oval(x,y,164,30,c,-.25)}}};      // đầu khán giả tiền cảnh
function fDen(x,y,x1,w,a=.35,c='#fff0b8',y1=1000){g.save();fade(a);poly([[x-24,y],[x+24,y],[x1+w,y1],[x1-w,y1]],vgrad(y,y1,alpha(c,1),alpha(c,.12)));oval(x1,y1,w,w*.16,alpha(c,.55));g.restore()}


// ---------- QUÝ BÀ ĐẤT HIẾM ----------
function fBaHiem(x,y,s,o={}){const {look=[-.4,.1],open=0,kinhLen=0,lh,rh,mood=0}=o;at(x,y,.03*sin(T*1.2),s);
  for(let i=0;i<11;i++){const a=PI*.02+i*PI*.096;blob(cos(a)*232,sin(a)*206+20,58,i%2?'#fff1cf':'#f3d79a',{seed:i,amp:.1})}
  const L=lh||[-318,60],R=rh||[320,-60+10*sin(T*2)];limb(-190,70,L[0],L[1],100,100,1,'#0c5a4b',34);limb(-190,70,L[0],L[1],100,100,1,'#13806a',22);
  earth(0,0,225,{spin:.12,atmo:'#ffe08a',sea:'#1c8fd8',land:'#3ccf78'});
  // chuỗi ngọc = các mặt trăng nhỏ
  for(let i=0;i<9;i++){const k=i/8,q=quad([-196,104],[0,292],[196,104],k),z=17+13*sin(k*PI);dot(q[0],q[1]+3,z,'#c9b88a');dot(q[0]-1,q[1],z*.94,'#fffaf0');dot(q[0]-z*.3,q[1]-z*.3,z*.3,'#fff');if(i===4){at(q[0],q[1]+z+22,PI/4);box(-20,-20,40,40,'#18c78f',5);box(-20,-20,20,20,'#8bffd6',5);done()}}
  // mặt: kính râm, môi đỏ, má
  const ky=-46-kinhLen*70;eyes(0,-42,34,{gap:3,look,mood});for(const d of[-1,1])for(let i=0;i<3;i++)curve(d*(76+i*9),-60+i*4,d*(92+i*9),-72+i*4,d*(100+i*10),-84+i*8,'#0a3a34',5);
  at(0,ky);path('M-128-34H-14Q-8-34-10-18Q-16 46-66 46Q-120 46-128-34Z','#101e3a');path('M128-34H14Q8-34 10-18Q16 46 66 46Q120 46 128-34Z','#101e3a');box(-134,-42,268,15,'#ffc93d',7);for(const d of[-1,1]){path(`M${d*66-44} -20L${d*66-16} -20L${d*66-34} 30Q${d*66-46} 10 ${d*66-44} -20Z`,'#6fb8ff66');spark(d*122,-34,10,'#fff')}done();
  at(6,58,0,1+open*.2,1);path('M-44 0Q-22-24 0-10Q22-24 44 0Q0 12-44 0Z','#ff3d6e');path(`M-44 0Q0 ${6+open*30} 44 0Q22 ${34+open*36} 0 ${34+open*36}Q-22 ${34+open*36}-44 0Z`,'#d61f55');if(open>.1)oval(0,8+open*12,24,open*14,'#5a0a2a');oval(-14,-6,9,4,'#ffa0b8');done();oval(-118,22,24,13,'#ff8fa877');oval(122,22,24,13,'#ff8fa877');dot(74,66,6,'#0a3a34');
  // vương miện
  at(12,-206,.08);path('M-112 6L-128-104L-66-52L0-132L66-52L128-104L112 6Q0 34-112 6Z','#d98a1f');path('M-112 0L-128-108L-66-56L0-136L10-120V18Q-60 18-112 0Z','#ffd35c');for(const [a,b,c] of [[-128,-108,'#ff4f8f'],[0,-140,'#18c78f'],[128,-108,'#ff4f8f']]){dot(a,b,17,c);dot(a-5,b-5,6,'#fff')}for(let i=0;i<5;i++)dot(-72+i*36,2-abs(i-2)*-2,9,i%2?'#ff4f8f':'#8bffd6');done();
  limb(190,70,R[0],R[1],100,100,-1,'#0c5a4b',34);limb(190,70,R[0],R[1],100,100,-1,'#13806a',22);for(const p of[L,R]){fTay(p[0],p[1],27,'#13806a',{dir:p[0]>0?1:-1});ring(p[0],p[1]+18,24,'#ffd35c',9,-.3,3.4)}done()}

// ---------- THỦ MÔN BỘ LỌC LỚN. Gốc giữa hai bàn chân, cao khoảng 900 ----------
function fGang(x,y,r,s,rot=0,c='#ffd23a'){at(x,y,rot,s*(r<0?-1:1),s);for(let i=0;i<4;i++){const a=-.5+i*.32;at(0,-10,a);box(-27,-196+(i===0||i===3?24:0),54,170,dark(c,.25),27);box(-25,-198+(i===0||i===3?24:0),46,164,c,24);box(-17,-186+(i===0||i===3?24:0),14,92,lite(c,.45),7);done()}at(74,10,1.05);box(-27,-130,54,150,dark(c,.25),27);box(-25,-134,46,146,c,24);done();box(-98,-82,196,164,dark(c,.25),62);box(-98,-88,190,160,c,62);dot(-6,-14,54,'#ff6a2a');dot(-10,-18,40,'#ff9a4a');box(-88,72,176,56,'#8e1230',18);box(-88,72,176,18,'#ff4f5e',9);done()}
function fThuMon(x,y,s,o={}){const {look=[0,.3],lh=[-420,-420],rh=[420,-420],nhun=0,mood=-.5,smile=-.15,gl=0,gr=0,open=0}=o;at(x,y,0,s);softShadow(0,8,380,46,.5);const v=nhun*70;
  for(const d of[-1,1]){limb(d*110,-330+v,d*190,-26,170,170,d,'#ffb27d',86);limb(d*150,-190+v*.5,d*190,-40,80,80,d,'#8e1230',92);box(d*190-70+(d>0?0:-30),-46,170,56,'#16082e',26);box(d*190-60+(d>0?0:-30),-8,150,16,'#ff9a4a',6)}
  g.translate(0,v);path('M-210-420H210L230-270Q120-250 20-280L0-300L-20-280Q-120-250-230-270Z','#3a0a35');
  limb(-250,-690,lh[0],lh[1],200,200,1,'#8e1230',118);limb(-250,-690,lh[0],lh[1],200,200,1,'#d8203f',96);limb(250,-690,rh[0],rh[1],200,200,-1,'#8e1230',118);
  path('M-300-700C-250-780 250-780 300-700C300-600 260-480 236-392Q0-356-236-392C-260-480-300-600-300-700Z','#e02a45');path('M60-764C200-762 270-740 300-700C300-600 260-480 236-392Q160-378 90-374C150-500 150-660 60-764Z','#b0173a');path('M-300-700C-280-734-200-752-130-760C-180-650-200-520-190-380L-236-392C-260-480-300-600-300-700Z','#ff5a5e');box(-268,-560,0,0,'#fff');
  g.save();g.translate(0,-560);path('M-34-64L10-92H34V70H-4V-44L-34-28Z','#ffe9c8');g.restore();
  path('M-96-766Q0-700 96-766L70-796H-70Z','#ffd23a');box(-62,-850,124,90,'#e8925f',30);
  path('M-112-960C-112-1060 112-1060 112-960C112-850 70-800 0-800C-70-800-112-850-112-960Z','#ffb27d');path('M30-1034C100-1024 112-990 112-960C112-850 70-800 10-800C74-850 84-980 30-1034Z','#f0925e');path('M-60-836Q0-816 60-836Q52-796 0-794Q-52-796-60-836Z','#7a3b2a55');
  dot(-116,-930,22,'#ffb27d');dot(116,-930,22,'#f0925e');path('M-126-968C-132-1092 132-1092 126-968Q0-1004-126-968Z','#3a0a35');path('M-126-972Q0-1010 126-972L172-944Q30-972-120-946Z','#ff9a4a');path('M-108-994C-100-1064 0-1078 40-1070C-40-1050-70-1020-78-996Z','#6a1a55');
  eyes(0,-924,22,{gap:3,look,mood,bc:'#3a0a35'});path('M-12-912Q-18-880 6-880','#d87a48',7);mouth(0,-846,52,{smile,open,c:'#5a1a1a'});
  limb(250,-690,rh[0],rh[1],200,200,-1,'#d8203f',96);fGang(lh[0],lh[1],-1,1.05,gl);fGang(rh[0],rh[1],1,1.05,gr);done()}

// ---------- SHIPPER LIÊN SAO trên xe máy. Gốc ở mặt đường, giữa hai bánh ----------
function fBanh(x,y,r,q){dot(x,y,r,'#150a3a');dot(x,y,r*.72,'#ff9a3d');dot(x,y,r*.58,'#2a1a5e');for(let i=0;i<6;i++){const a=q+i*PI/3;line(x,y,x+cos(a)*r*.62,y+sin(a)*r*.62,'#ffd9a0',r*.08)}dot(x,y,r*.16,'#fff1cf');ring(x,y,r*.88,'#3d2a86',r*.07,3.6,5.2)}
function fShipper(x,y,s,o={}){const {q=T*14,rot=0,look=[.6,0],open=0,mood=.4,hang='#19c3c0',tay,chu=1,mu=0}=o;at(x,y,rot,s);const b=3*sin(T*22);
  fBanh(-190,-78,78,q);fBanh(214,-78,78,q);g.translate(0,b);
  path('M-40-120L-190-84','#5a4aa8',20);path('M150-300L214-80','#b9b2e8',22);path('M150-300L214-80','#ffffff',7);path('M214-172Q276-168 290-108Q250-140 176-128Z','#e84a1f');path('M-280-150Q-250-206-160-200L-110-150Q-200-172-262-104Z','#e84a1f');
  path('M-210-220Q-120-250-20-214L70-150Q110-140 130-190L150-300L196-292L186-170Q170-88 90-86H-60Q-130-90-150-160Z','#ff6a2a');path('M-210-220Q-120-250-20-214L70-150Q100-142 118-160Q80-112 20-118Q-60-130-110-190Z','#ff9a4a');path('M-60-86H90Q140-88 160-116L150-70Q90-50-40-62Z','#2a1a5e');dot(18,-108,34,'#b9b2e8');dot(18,-108,19,'#5a4aa8');box(-150,-98,150,20,'#8f88c8',10);
  path('M-216-226Q-110-262-14-216L-22-190Q-120-222-206-196Z','#1c1259');path('M140-300Q170-340 214-322L228-270Q190-262 160-276Z','#ff9a4a');dot(218,-296,20,'#fff6c8');glow(240,-292,90,'#ffe9a0',.8);line(150,-306,120,-344,'#b9b2e8',10);
  // thùng hàng
  box(-330,-420,190,190,dark(hang,.35),18);box(-330,-426,184,184,hang,18);box(-330,-426,184,42,lite(hang,.35),16);path('M-300-352L-238-384L-176-352V-282L-238-256L-300-282Z','#ffffff');path('M-300-352L-238-322L-176-352M-238-322V-256',alpha('#0b4a5e',1),7);
  // người
  limb(-86,-232,40,-112,100,96,-1,'#1c3f86',46);box(18,-122,78,30,'#150a3a',14);
  path('M-136-226C-150-330-120-420-60-432C0-436 34-380 22-300L-20-222Z','#0f8f96');path('M-60-432C0-436 34-380 22-300L-20-222H-70C-20-300-20-390-60-432Z','#0a6a78');path('M-118-330Q-50-300 26-318L24-292Q-50-272-124-302Z','#ffd23a');
  const H2=tay||[116,-342];const h=limb(-36,-392,H2[0],H2[1],92,92,1,'#0a6a78',38);limb(-36,-392,H2[0],H2[1],92,92,1,'#19b8bd',28);fTay(h[0],h[1],22,'#ffb27d');if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}
  // mũ phi hành
  at(-36,-520,.04*sin(T*3));dot(0,0,104,'#d9d4f5');dot(-4,-5,98,'#ffffff');dot(14,4,78,'#ffb27d');clip(()=>g.arc(14,4,78,0,TAU),()=>{path('M-90-40C-40-60 20-66 60-100L-60-110Z','#2a1746');path('M-66-30Q-20-52 20-52Q70-52 96-30V-100H-80Z','#2a1746');oval(66,26,14,9,'#ff7a5a77');eyes(28,2,17,{gap:3,look,mood,shut:o.shut});mouth(32,38,34,{open,smile:.4});if(o.mohoi)for(let i=0;i<3;i++){const k=frac(T*.8+i*.33);oval(-30+i*14,-30+k*90,6,10,'#8fe9ff')}});
  ring(14,4,82,'#ff9a4a',13);g.save();fade(.35);path('M-40-40Q-20-74 20-70L-10 60Q-46 20-40-40Z','#ffffff');g.restore();box(-14,-132,28,34,'#ff6a2a',9);line(0,-130,0,-168,'#b9b2e8',6);dot(0,-172,11,'#ff4f8f');done();done()}

// ---------- GIÁO SƯ BẠCH TUỘC. Gốc ở giữa đầu ----------
function fBachTuoc(x,y,s,o={}){const {look=[0,.1],open=0,c='#a56bff',tay=[],mood=0,kinh=1,smile=.5,rau=1,mu=1}=o;at(x,y,.03*sin(T*1.1),s);const d2=dark(c,.3),l2=lite(c,.3);
  const xt=(i,goc,o2)=>{const p=tay[i],a=goc,L=330,tx=p?p[0]:cos(a)*L+26*sin(T*1.4+i),ty=p?p[1]:sin(a)*L*.8+120+22*sin(T*1.7+i*2),d=tx<0?-1:1,sx=cos(a)*95,sy=120,mx=(sx+tx)/2+d*60,my=max(sy,ty)*.6+90;
    for(let k=0;k<=22;k++){const q=quad([sx,sy],[mx,my],[tx,ty],k/22),w=44*(1-k/22*.74);dot(q[0],q[1]+4,w,d2)}for(let k=0;k<=22;k++){const q=quad([sx,sy],[mx,my],[tx,ty],k/22),w=44*(1-k/22*.74);dot(q[0]-2,q[1]-3,w*.9,o2?d2:c)}for(let k=5;k<22;k+=3){const q=quad([sx,sy],[mx,my],[tx,ty],k/22),w=44*(1-k/22*.74);dot(q[0]+w*.1,q[1]+w*.5,w*.3,'#ffc4e8')}return[tx,ty]};
  const go=[2.9,2.45,.7,.25,2.0,1.1,1.75,1.4];[0,1,2,3].forEach(i=>xt(i,go[i],1));
  path('M-168 70C-250-60-220-330 0-336C220-330 250-60 168 70C130 160-130 160-168 70Z',d2);path('M-164 62C-244-66-214-328-4-330C120-326 190-240 196-130C200-40 170 40 140 90C80 140-130 140-164 62Z',c);oval(-86,-226,60,36,l2,-.6);dot(-150,-130,17,l2);for(let i=0;i<7;i++)dot(60+90*rand(i)-20,-290+130*rand(i+4),7+11*rand(i+8),d2);
  [4,5,6,7].forEach(i=>xt(i,go[i],0));
  oval(-112,42,28,16,'#ff8fc677');oval(112,42,28,16,'#ff8fc677');eyes(0,-20,42,{gap:3,look,mood,bc:'#3a1470'});if(kinh){for(const d of[-1,1]){ring(d*64,-20,59,'#ffd35c',9);ring(d*64,-20,59,'#fff3c0',3,3.5,5)}line(-6,-24,6,-24,'#ffd35c',9)}
  mouth(0,62,56,{open,smile,c:'#3a1470'});if(rau)path('M0 40Q-30 24-74 52Q-40 66 0 48Q40 66 74 52Q30 24 0 40Z','#efe4ff');
  if(!mu){done();return}at(0,-318,.1);path('M-96 18L0-22L96 18L0 54Z','#1c1259');path('M-96 14L0-26L96 14L0 50Z','#3b249c');line(0,12,84,22,'#ffd35c',5);line(84,22,86,70+6*sin(T*2),'#ffd35c',5);dot(86,74+6*sin(T*2),9,'#ffd35c');done();done()}

// ---------- CHẢO NGHE: kính thiên văn vô tuyến đã nhiều tuổi. Gốc ở giữa hai bàn chân, cao khoảng 760 ----------
function fChaoNghe(x,y,s,o={}){const {ngua=0,look=[0,.2],open=0,smile=.35,mood=.5,di=0,lh,rh,shut,khan=1,cui=0}=o;at(x,y,0,s);softShadow(0,6,240,32,.4);const w=di*TAU,b=di?abs(sin(w))*10:0;
  for(const d of[-1,1]){const f=di?cos(w+(d>0?PI:0))*40:0,u=di?max(0,sin(w+(d>0?PI:0)))*28:0;limb(d*66,-190-b,d*110+f,-20-u,96,96,d>0?-1:1,'#7f8fb8',26);dot(d*66,-190-b,20,'#c96f3a');path(`M${d*110+f-52} ${4-u}Q${d*110+f-46} ${-32-u} ${d*110+f} ${-34-u}Q${d*110+f+50} ${-30-u} ${d*110+f+54} ${4-u}Z`,'#4b5a8c')}
  g.translate(0,-b);const L=lh||[-196,-230+8*sin(T*2)],R=rh||[196,-230+8*sin(T*2+1)];limb(-70,-340,L[0],L[1],88,88,1,'#7f8fb8',22);
  // thân giàn thép
  path('M-64-420H64L92-180H-92Z','#5a6aa0');path('M-64-420H-10L-26-180H-92Z','#8ea0d0');for(let i=0;i<3;i++){const y0=-408+i*76,a=60+i*9;line(-a,y0,a+9,y0+72,'#dfe6ff',7);line(a,y0,-a-9,y0+72,'#dfe6ff',7);line(-a-3,y0,a+3,y0,'#dfe6ff',7)}box(-98,-196,196,30,'#4b5a8c',12);dot(38,-250,13,'#c96f3a');dot(-48,-330,9,'#c96f3a');
  // chảo
  at(0,-470+cui*46,ngua,1);path('M-250-60C-240 80-110 150 0 150C110 150 240 80 250-60Z','#6b7db4');path('M20 150C120 148 240 80 250-60H190C180 50 110 130 20 150Z','#4b5a8c');oval(0,-60,252,112,'#cfd9f7');oval(0,-54,236,99,'#f4f7ff');oval(10,-40,214,82,'#dbe4fb');for(let i=0;i<8;i++){const a=i*PI/4+.2;line(0,-46,cos(a)*232,-54+sin(a)*96,'#b9c6ea',4)}oval(0,-52,120,48,'#c6d2f2');oval(0,-52,118,46,'#e6ecfd');
  for(const d of[-1,1])line(d*196,-90,0,-232,'#8ea0d0',9);line(0,40,0,-232,'#a9b8e0',8);box(-24,-262,48,50,'#ff6f9f',14);box(-24,-262,48,17,'#ffb0cb',8);dot(0,-268-4,10+2*sin(T*4),'#ffd35c');
  // mặt nằm ở thân chảo
  eyes(0,62,27,{gap:3.2,look,mood,shut:shut??blink(T,4),bc:'#2f3b6b'});for(const d of[-1,1])curve(d*43-28,96,d*43,108,d*43+28,96,'#4b5a8c',5);mouth(0,112,44,{smile,open,c:'#2f3b6b'});done();
  if(khan){path('M-104-344Q0-290 104-344L112-300Q0-244-112-300Z','#c22f6e');path('M-104-344Q0-290 104-344L107-328Q0-274-107-328Z','#ff6f9f');at(60,-296,.16+.06*sin(T*1.8));box(-26,0,52,128,'#ff6f9f',10);box(-26,84,52,12,'#ffd35c');box(-26,104,52,12,'#ffd35c');for(let i=0;i<4;i++)line(-19+i*13,126,-19+i*13,148,'#ff6f9f',6);done()}
  limb(70,-340,R[0],R[1],88,88,-1,'#9fb0dd',22);fTay(L[0],L[1],22,'#dfe6ff',{dir:-1});fTay(R[0],R[1],22,'#dfe6ff');if(o.cam){g.save();g.translate(R[0],R[1]);o.cam();g.restore()}done()}

// ---------- TÀU VOYAGER 1 ----------
function fVoyager(x,y,s,rot=0,o={}){at(x,y,rot,s);const m='#c9cfe8',m2='#8d95bd';
  line(-60,30,-470,150,m2,9);for(let i=0;i<9;i++)line(-100-i*40,42+i*11.7,-122-i*40,30+i*11.7,m,5);dot(-470,150,13,'#ffc93d');                      // cần từ kế
  line(50,30,300,96,m2,12);for(let i=0;i<3;i++){at(222+i*52,76+i*14,.26);box(-22,-30,44,60,'#3a3560',9);box(-22,-30,14,60,'#6a62a0',7);for(let j=0;j<3;j++)box(-28,-20+j*17,56,5,'#8d95bd',2);done()}  // nguồn điện đồng vị
  line(-20,60,-120,270,m,6);line(20,60,130,262,m,6);line(30,40,190,-40,m2,10);box(170,-74,76,54,'#4a4478',10);dot(208,-46,17,'#1c1259');dot(204,-50,7,'#6fe3ff');
  poly([[-86,14],[86,14],[100,42],[86,96],[-86,96],[-100,42]],'#6d5a2a');poly([[-86,14],[10,14],[10,96],[-86,96],[-100,42]],'#d9a93a');for(let i=0;i<4;i++)line(-60+i*40,16,-60+i*40,94,'#8a6a1c',5);dot(-34,58,25,'#ffe08a');ring(-34,58,16,'#c98a1f',4);dot(-34,58,5,'#8a5a10');
  path('M-190-54Q0 78 190-54Q120 34 0 36Q-120 34-190-54Z',m2);oval(0,-56,192,50,'#ffffff');oval(0,-50,176,41,'#dfe3f5');oval(10,-46,120,25,'#c6cce6');for(const d of[-1,1])line(d*120,-62,0,-150,m,7);line(0,-40,0,-150,m,6);poly([[-26,-150],[26,-150],[16,-178],[-16,-178]],'#ffffff');if(o.mat){eyes(0,-48,17,{gap:3.4,look:o.look||[.5,0]})}done()}

// ---------- người bán thân ngồi bàn: đầu to, có tay. Gốc ở mép bàn ----------
function fNguoi(i,x,y,s,o={}){const D=[{da:'#f2b48a',toc:'#2b1b2e',ao:'#2f6f8f',ca:'#ffd35c',k:'hoi'},{da:'#f7c49c',toc:'#5a3422',ao:'#c4553a',ca:'#2f5f8f',k:'ray'},{da:'#eab08a',toc:'#8a8296',ao:'#5b6b3a',ca:'#e8743a',k:'kinh'},{da:'#ffd0aa',toc:'#e0a03a',ao:'#6a4a9c',ca:'#36c0b0',k:'tre'}][i%4],{look=[0,0],open=0,smile=.5,mood=0,lh,rh,nghieng=0,dir=1}=o;if(o.D)Object.assign(D,o.D);const b=3*sin(T*1.9+i);at(x,y,nghieng,s*dir,s);
  const L=lh||[-120,8],R=rh||[120,8];path('M-190 40C-190-110-140-176-60-186H60C140-176 190-110 190 40Z',D.ao);path('M40-186H60C140-176 190-110 190 40H90C120-60 100-140 40-186Z',dark(D.ao,.28));path('M-60-186C-140-176-190-110-190 40H-150C-140-80-120-150-40-186Z',lite(D.ao,.22));path('M-56-190L0-96L56-190Z','#fff6e6');path('M-13-160L0-172L13-160L20-60L0-34L-20-60Z',D.ca);path('M-62-192L-8-92L-52-108Z',dark(D.ao,.15));path('M62-192L8-92L52-108Z',dark(D.ao,.35));
  g.translate(0,b);box(-36,-236,72,66,dark(D.da,.2),24);dot(-122,-316,24,D.da);dot(122,-316,24,dark(D.da,.12));path('M-122-330C-126-446 126-446 122-330C122-240 70-198 0-198C-70-198-122-240-122-330Z',D.da);path('M40-412C110-400 122-360 122-330C122-240 70-198 6-198C80-236 96-350 40-412Z',dark(D.da,.1));
  if(D.k==='hoi'){oval(0,-392,104,54,D.da);oval(-30,-420,34,12,lite(D.da,.35),-.2);path('M-126-318C-146-420-96-452-60-440C-96-410-104-370-106-318Z',D.toc);path('M126-318C146-420 96-452 60-440C96-410 104-370 106-318Z',D.toc);for(let i=0;i<4;i++)curve(-92,-400-i*9,-10,-452-i*5,84,-398-i*8,D.toc,5)}
  else if(D.k==='ray'){path('M-128-320C-160-460-60-486 10-470C90-478 150-430 128-320C116-370 90-396 40-398C-20-392-60-410-80-420C-96-390-112-360-128-320Z',D.toc)}
  else if(D.k==='kinh'){path('M-128-326C-150-450-40-474 0-470C60-476 150-440 128-326C120-368 96-402 0-404C-96-402-120-368-128-326Z',D.toc);path('M-100-420C-60-456 20-462 60-446C0-446-50-432-70-408Z',lite(D.toc,.3))}
  else{path('M-126-330C-150-440-70-480-10-462C40-500 140-450 126-330C112-372 104-388 70-398C30-392-40-396-70-420C-90-396-110-372-126-330Z',D.toc);path('M-60-462Q-30-500 14-486Q-10-470-14-458Z',D.toc)}
  oval(-70,-276,20,12,'#ff6f5a55');oval(70,-276,20,12,'#ff6f5a55');eyes(0,-312,20,{gap:4.1,look,mood,shut:o.shut??blink(T,i*1.37+.6),bc:D.toc});if(D.k==='kinh')for(const d of[-1,1]){ring(d*41,-312,33,'#3a2a3a',6)}path('M-6-296Q-18-270 8-268',dark(D.da,.28),7);mouth(0,-240,48,{smile,open});if(D.k==='ray'&&i===1){for(const d of[-1,1])curve(d*66,-350,d*41,-360,d*18,-348,D.toc,12)}
  g.translate(0,-b);const h1=limb(-150,-110,L[0],L[1],100,100,1,dark(D.ao,.1),52);fTay(h1[0],h1[1],28,D.da,{dir:-1});const h2=limb(150,-110,R[0],R[1],100,100,-1,dark(D.ao,.3),52);fTay(h2[0],h2[1],28,D.da);if(o.cam){g.save();g.translate(h2[0],h2[1]);o.cam();g.restore()}done()}

// ==== src/05-vat2.js
// ===== Vật dùng cho nửa sau phim =====
// biểu tượng các chặng của sự sống
function fNao(x,y,s,o={}){at(x,y,o.rot||0,s);const c='#ff8fae';path('M0-78C-30-108-86-92-88-52C-124-40-124 12-92 26C-92 66-40 82 0 58C40 82 92 66 92 26C124 12 124-40 88-52C86-92 30-108 0-78Z','#c94a7a');path('M0-82C-30-110-84-94-86-56C-120-44-120 6-90 20C-88 58-40 72 0 50C40 72 88 58 90 20C120 6 120-44 86-56C84-94 30-110 0-82Z',c);line(0,-80,0,48,'#c94a7a',8);for(const d of[-1,1]){curve(d*26,-70,d*66,-60,d*48,-28,'#c94a7a',8);curve(d*88,-22,d*50,-24,d*40,8,'#c94a7a',8);curve(d*24,6,d*30,38,d*66,30,'#c94a7a',8)}if(o.mat)eyes(0,-6,16,{gap:3});done()}
function fBinh(x,y,s,o={}){at(x,y,o.rot||0,s);path('M-30-96H30V-40L86 60Q92 92 58 92H-58Q-92 92-86 60L-30-40Z','#dff6ff66');path('M-56 8H56L82 60Q88 88 58 88H-58Q-88 88-82 60Z','#2fd0a0');for(let i=0;i<6;i++){const k=frac(T*.5+i/6);dot(-46+i*18,78-90*k,5+6*rand(i),'#c8ffe8')}path('M-30-96H30V-40L86 60Q92 92 58 92H-58Q-92 92-86 60L-30-40Z','#ffffff',7);box(-42,-112,84,20,'#ffffff',8);done()}
function fBieuTuong(k,x,y,s){if(k===0)fBinh(x,y,s*.9);else if(k===1)fTeBao(x,y,92*s,{c:'#ffb04a',seed:3,phu:.5});else if(k===2)fNao(x,y,s*.9);else{at(x,y+20*s,.5,s*.72);rocket(0,0,1,0,{fire:1});done()}}
// người mặc đồ phi hành
function fPhiHanh(i,x,y,s,o={}){folk(i,x,y,s,{...o,c:{top:'#f4f0ff',leg:'#cfc8ea',...(o.c||{})},hat(){g.save();fade(.28);dot(2,-172,86,'#bff0ff');g.restore();ring(2,-172,86,'#ffffff',12);ring(2,-172,72,'#ffffff88',5,3.6,4.6);box(-50,-104,104,24,'#ff8a3d',11)}})}
// xe tự hành trên Sao Hỏa: đầu là máy quay, có tay khoan
function fXeSaoHoa(x,y,s,o={}){const {q=0,look=[-.6,.2],tay=[-420,-120],dir=1,nga=0,mood=0,shut}=o;at(x,y,0,s*dir,s);softShadow(0,6,330,34,.45);
  const w=(X)=>{at(X,-58,q);dot(0,0,58,'#1c1433');for(let i=0;i<10;i++){at(0,0,i*TAU/10);box(-9,-64,18,16,'#3a2f5a',3);done()}dot(0,0,38,'#b9b2d8');for(let i=0;i<6;i++){at(0,0,i*TAU/6);box(-4,-36,8,30,'#5a4f80',3);done()}dot(0,0,12,'#ff8a3d');done()};
  line(-210,-150,-230,-60,'#8d86b0',18);line(-210,-150,0,-120,'#8d86b0',18);line(0,-120,220,-60,'#8d86b0',18);line(0,-120,0,-60,'#8d86b0',18);w(-230);w(0);w(224);
  // thùng nhiệt điện phía sau
  at(262,-212,.35);for(let i=0;i<5;i++)box(-52+i*22,-46,13,92,'#4a4468',3);box(-56,-26,116,52,'#6a628c',10);done();
  path('M-250-196H250L226-120H-222Z','#b9b2d8');path('M-262-262H262V-190H-262Z','#ffffff');path('M60-262H262V-190H60Z','#e2dcf4');box(-262,-262,524,16,'#ffd35c');box(-210,-236,86,34,'#1c1259',5);box(-196,-229,58,20,'#6fe3ff',3);for(let i=0;i<4;i++)dot(40+i*46,-218,9,'#8d86b0');curve(170,-262,190,-330,236,-338,'#dfe3f5',7);dot(238,-338,12,'#ff4f8f');
  // cột và đầu
  box(-196,-440,34,184,'#d9d4ee',8);box(-184,-440,12,184,'#ffffff',5);at(-180,-470,nga);box(-108,-66,216,122,'#c9c2e4',24);box(-108,-72,216,118,'#ffffff',24);box(-108,-72,216,26,'#ff8a3d',14);eye(-44,-4,42,{look,shut:shut??blink(T,7)});eye(56,0,27,{look,shut:shut??blink(T,7)});ring(-44,-4,44,'#1c1433',9);ring(56,0,29,'#1c1433',7);if(mood)curve(-86,-62-10*mood,-44,-74-6*mood,-6,-54,'#1c1433',9);done();
  const h=limb(-240,-190,tay[0],tay[1],140,140,1,'#8d86b0',26);limb(-240,-190,tay[0],tay[1],140,140,1,'#dfe3f5',14);if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}else{dot(h[0],h[1],34,'#6a628c');dot(h[0],h[1],20,'#ff8a3d')}done()}
// đồng cỏ sân bóng dưới đèn
function fCo(y,o={}){const {dx=0,c1='#1f8a4a',c2='#279c55'}=o;box(-2600,y,9000,1400,c1);for(let i=-3;i<20;i++){const x=i*520-((dx%1040)+1040)%1040;poly([[x,y],[x+260,y],[x+180,y+900],[x-160,y+900]],c2)}box(-2600,y,9000,10,'#8fe8a0')}
function fKhanDai(y,o={}){const {dx=0,c=['#0f3f5a','#134a68'],n=17,im=0}=o;for(let r=0;r<4;r++){box(-400,y+r*64,2720,70,c[r%2]);for(let i=0;i<n;i++){const x=((i*125+r*62-dx)%2125+2125)%2125-100,yy=y+34+r*64-(im?0:14*abs(sin(T*5+i+r))),q=['#ffcf5a','#7ad7ff','#ff9cc4','#8fe8a0','#ffe9c0'][(i*3+r)%5];dot(x,yy,24,dark(q,.2));dot(x-6,yy-6,15,q);dot(x-7,yy,3.2,'#12304a');dot(x+7,yy,3.2,'#12304a')}}}
function fDenSan(x,y,s=1){at(x,y,0,s);line(0,0,0,700,'#0a2a40',22);box(-120,-50,240,130,'#0a2a40',14);for(let i=0;i<8;i++)dot(-81+i%4*54,-14+floor(i/4)*54,20,'#fffbe0');glow(0,10,330,'#fff6c0',.5);done()}
// tay găng từ trên trời vồ xuống
function fVo(x,y,s,o={}){const {rot=0,xoe=0}=o;at(x,y,rot,s);box(-58,-1500,116,1420,'#8e1230',30);box(-58,-1500,78,1420,'#d8203f',30);at(0,0,PI);fGang(0,0,1,1.3);done();done()}

// ==== src/10-mo-toa.js
// ===== CHƯƠNG 0: MỞ TÒA (chàm, hồng, vàng) =====
function fBien(x,y,s,rot=0,a='NGƯỜI NGOÀI\nHÀNH TINH',qa=true){at(x,y,rot,s);line(-62,-34,-62,-2,'#ffe9a0',4);line(62,-34,62,-2,'#ffe9a0',4);box(-114,2,232,96,'#7a3c08',10);box(-114,-6,228,94,'#fff1cf',10);box(-106,2,212,78,'#ffe2a0',7);text(0,41,a,28,{c:'#5b1a52',w:900,line:1.08,qa});done()}
// cửa tòa hai cánh, mo = 0..1
function fCuaToa(mo,trong){const y0=150,y1=930,r=330,cx=960;const vom=()=>{g.moveTo(cx-r,y1);g.lineTo(cx-r,y0+r);g.arc(cx,y0+r,r,PI,0);g.lineTo(cx+r,y1);g.closePath()};
  for(const [e,c] of [[86,'#7a2470'],[64,'#c23a86'],[40,'#ffc93d'],[24,'#8a4a14']]){g.beginPath();g.moveTo(cx-r-e,y1);g.lineTo(cx-r-e,y0+r);g.arc(cx,y0+r,r+e,PI,0);g.lineTo(cx+r+e,y1);g.closePath();fill(c)}
  clip(vom,()=>{box(0,0,W,H,'#05021c');trong();for(const d of[-1,1]){g.save();g.translate(cx+d*r,0);g.scale(1-mo*.86,1);const w=-d*r;poly([[0,y0-40],[w,y0-40],[w,y1+mo*40],[0,y1]],d<0?'#d9771f':'#b85c18');for(let i=0;i<3;i++){const x=min(w*.14,w*.86);box(x,y0+190+i*200,abs(w)*.72,160,d<0?'#b85c18':'#94450f',12);box(x+14,y0+204+i*200,abs(w)*.72-28,132,d<0?'#f0953a':'#cf7424',8);spark(w*.5,y0+270+i*200,26,'#ffd98a')}box(w-(d<0?16:-2),y0-40,14,900,'#8a3f0c');ring(w*.88,600,26,'#ffd35c',10);g.restore()}})}
KZ.enter({'bi-cao':{type:'push',dir:'left',len:.6},'mo-noc':{type:'push',dir:'down',len:.7},'cong-to':{type:'push',dir:'up',len:.6}});
KZ.film({
'ghe-trong'(s){const lui=s.on('và nó',1.5,.2,inOut),z=lerp(lerp(2.15,1.5,seg(s.t,0,s.at('Ghế nhân chứng')+.6,inOut)),1.02,lui),cy=lerp(lerp(470,650,seg(s.t,0,s.at('Ghế nhân chứng')+.6,inOut)),548,lui);
  camera(960,cy,z);fToa({cuoi:0,look:[0,.2]});fBuc(960,872,.86);fDen(960,-60,960,300,.42,'#fff0b8',1010);
  const b=s.at('Ghế nhân chứng'),k=seg(s.t,b-.2,b+1,outCubic),treo=s.t>b+1,rung=treo?.16*exp(-(s.t-b-1)*2.2)*sin((s.t-b-1)*9):0;
  fGhe(960,1010,.93,{bien:0,sang:.9+.1*sin(s.t*3)});const bx=lerp(1700,960,k),by=lerp(260,1010-420*.93,k)-90*sin(k*PI);
  if(treo)fBien(960,1010-420*.93,.93,rung);else if(k>0){fBien(bx,by,.93,.12*sin(s.t*8)*(1-k))}
  const v=seg(s.t,b+1.15,b+2.5,inOut);if(k>0){const dx=treo?lerp(960,1370,v):bx,dy=treo?lerp(by-150,640,v)-120*sin(v*PI):by-150;dom(dx,dy,.82,{look:treo&&v>.9?[-.8,.1]:[0,.7],smile:.8,lh:treo?undefined:[-70,130],rh:treo?undefined:[70,130],open:0,glow:.8})}
  motes(26,{c:'#ffe9a8',x0:560,w:800,y0:100,h:900,a:.7,r:6});fDauKhan({len:-40});done();vignette(.35)},
'bi-cao'(s){const m=s.on('bước vào',.8,.5,outBack),to=s.on('to hơn',2.2,.1,inOut),rg=max(0,s.hit('to hơn')),[qx,qy]=rg>0&&rg<2.4?shake(16*min(1,rg)*(1-rg/2.6)):[0,0];
  camera(960+qx,540+qy,lerp(1.06,1,to));bg('#3b2397','#6b2f9f');for(let i=0;i<8;i++){box(i*250-30,0,120,900,i%2?'#4b259c':'#432296');}box(0,0,W,60,'#1c1259');box(0,56,W,10,'#ffc93d');
  for(const x of[150,1770]){box(x-60,70,120,800,'#c23a86');box(x-60,70,42,800,'#f06fae');box(x+22,70,38,800,'#8a2470');box(x-84,60,168,40,'#ffc93d',8);box(x-84,850,168,50,'#d98a1f',8)}
  for(const x of[330,1590]){const f=1-to*.7;glow(x,330,170,'#ffb04a',.8*f);path(`M${x-14} 360h28l-8 90h-12z`,'#d98a1f');flame(x,356,.62*f+.05,{seed:x})}
  path('M0 900H1920V1080H0Z','#2b1a83');path('M640 900H1280L1560 1080H360Z','#f2478f');
  fCuaToa(m,()=>{g.save();g.globalAlpha=1;box(0,0,W,H,vgrad(100,950,'#0a0530','#2a1470'));stars({seed:3});if(to<=0)fIm(960,lerp(1160,1010,m),lerp(.8,1.15,m),{look:[0,.2],shut:1-s.on('to hơn',.3)*.999,cong:0});g.restore()});
  // màn đêm tràn khỏi cửa, vượt qua khung nhà
  if(to>0){for(let i=0;i<9;i++){const a=i/8*PI,q=420+560*to;blob(960+cos(a)*q*.9,930-sin(a)*q*.55,190*to,'#0a0530',{seed:i,amp:.14})}
    fIm(960,1130+60*(1-to),lerp(1.15,1.75,to),{look:[.35*sin(s.t*1.3),.35],shut:s.t>s.at('Tên nó')+.8?undefined:0,lh:[lerp(-250,-420,to),-90],rh:[lerp(250,420,to),-90],lid:.18})}
  for(let i=0;i<14;i++){const h=rg-.4*rand(i);if(h>0){const x=150+i*125,y=60+h*h*620;if(y<1200)rock(x,y,16+26*rand(i+4),{c:'#a04a9c',seed:i,rot:h*4})}}
  done();fDauKhan({len:20*to});tag(960,140,'SỰ IM LẶNG',{p:s.on('Sự Im Lặng',.5),size:84,pad:46})},
'cao-trang'(s){const k=s.on('Cáo trạng',1.5,.25,inOut),lan=s.on('tung tích',.9,.9,outCubic),giau=s.on('giấu nhẹm',.7,.1,inOut),hoi=s.on('Bị cáo có',.75,.25,inOut),soc=s.on('giấu nhẹm',.4,-.5)*s.off('Bị cáo có',.4,.1),im=s.hit('nhận tội')-.55;
  // ba góc máy: cận Đom thả cuộn giấy, theo cuộn giấy sang gấu áo bị cáo, rồi dí sát mặt bị cáo
  let cx=lerp(505,745,k),cy=lerp(470,635,k),cz=lerp(1.95,1.31,k);cx=lerp(cx,985,giau);cy=lerp(cy,600,giau);cz=lerp(cz,1.13,giau);cx=lerp(cx,1200,hoi);cy=lerp(cy,470,hoi);cz=lerp(cz,1.95+.12*seg(im,0,2),hoi);
  camera(cx,cy,cz);fToa({cuoi:soc>.3?-.7:-.1,look:hoi>.5?[0,.1]:[.5,.2],on:soc,nhay:soc});
  fIm(1360,1060,1.32,{look:hoi>.4?[lerp(-.7,-.95,hoi),.1+.25*bump(im,.5,.7,1.2,1.4)]:[-.5,lerp(.1,.75,soc)],lh:[-230,-60],rh:[240,-70],lid:.22,shut:im>1.35&&im<1.6?1:im>0?0:undefined});
  { // hàng xóm bị giấu dưới gấu áo ló ra rồi bị kéo vào
    const g0=s.on('giấu nhẹm',.5,-.35,outBack),g1=s.on('trong vũ trụ',.5,-.25,inCubic);[['bien',-330,66],['nhot',-205,52],['lava',-430,44],['khi',330,60]].forEach(([k,dx,r],i)=>{const u=clamp(g0*1.5-i*.16)-g1;if(u>.01)fHanhTinh(k,1360+dx*(.7+.6*u),1004-36*u+9*sin(s.t*7+i),r*u+1,{mat:1,look:[-.6,-.6],mood:.7,smile:-.4,open:.4*abs(sin(s.t*8+i)),atmo:null})});if(g1>0&&g1<1)for(const d of[-1,1])puff(1360+d*330,1040,g1*.7,{r:110,n:7,c:'#8d7ae0'})}
  // bục nhỏ và cuộn giấy đổ xuống bậc, lăn qua thảm
  path('M150 760H560L600 1080H110Z','#8a2470');path('M150 760H560L564 800H146Z','#ff7fb0');box(120,730,470,40,'#ffc93d',12);
  const day=560+440*min(1,k*1.25),q=k>.78?lerp(0,520,lan)+60*smooth((k-.78)/.22):0;g.beginPath();g.moveTo(300,560);g.lineTo(560,560);g.lineTo(560,day);if(q>0){g.lineTo(560+q,1032);g.lineTo(560+q-50,1078);g.lineTo(330,1078)}g.lineTo(300,day);g.closePath();fill('#fff1cf');box(300,560,34,day-560,'#ead4a0');
  for(let i=0;i<4;i++){const yy=640+i*98;if(yy+40<day){const c=['#19c3c0','#ff8a3d','#7a6cf0','#f2478f'][i];dot(376,yy,29,c);eyes(376,yy-4,7,{gap:2.8,shut:0});line(352,yy+24,400,yy-24,'#e8303f',7);path(`M430 ${yy-16}h96v12h-96zM430 ${yy+8}h${50+i*9}v12h-${50+i*9}z`,'#b89a66')}}
  for(let i=0;i<4;i++)if(q>130+i*120)path(`M${600+i*120} 1046h74l-8 18h-74z`,['#7a6cf0','#19c3c0','#ff8a3d','#f2478f'][i]);
  if(q>0){at(560+q,1046,q*.02);dot(0,0,44,'#ead4a0');ring(0,0,28,'#b89a66',6);ring(0,0,13,'#b89a66',5);done()}else{at(430,day,0);box(-130,-20,260,40,'#ead4a0',20);done()}
  box(276,540,310,34,'#a8571c',17);dot(276,557,24,'#ffc93d');dot(586,557,24,'#ffc93d');
  // Đom đọc, rồi bay tới dí micro vào mặt bị cáo
  const X=lerp(430,985,hoi),Y=lerp(430,560,hoi)-140*sin(hoi*PI),dua=s.on('nhận tội',.35,.25,outBack);dom(X,Y,lerp(1.35,1.05,hoi),{look:hoi>.5?[1,-.35]:[.2,.7],lh:hoi>.3?[-96,40]:[-92,92],rh:hoi>.3?[lerp(92,158,dua),lerp(60,-34,dua)]:[92,92],open:im<0?talk():0,mood:hoi*.6,glow:.75});
  if(hoi>.3){at(X+lerp(92,158,dua)*1.05,Y+lerp(60,-34,dua)*1.05,.75);box(-10,-8,20,78,'#1c1259',9);dot(0,-26,30,'#dfe3f5');dot(-6,-32,18,'#ffffff');box(-28,-14,56,12,'#f2478f',6);done()}
  if(im>.35)for(let i=0;i<3;i++){const h=clamp((im-.35-i*.4)*4);dot(1130+i*62,250,17*outBack(h),'#ffd35c')}
  motes(20,{a:.5,c:'#ffd9f0'});done();vignette(.3)},
'ghi-nhan'(s){const h=s.hit('Tòa ghi nhận'),dap=h<0?1-seg(h,-.35,0,inCubic):h<.12?0:min(1,(h-.12)/.5)*.55,no=h>0?exp(-h*2.6):0,[qx,qy]=shake(22*no);
  camera(960+qx,500+qy,lerp(1.5,1.62,s.p));fToa({cuoi:.6,look:[0,-.1]});
  fCanCan(930,800,1.02,{tilt:.12*no*sin(h*13),toc:no*.5*sin(h*10+1),dau:-24*no,look:s.on('bị cáo')>.5?[.9,.2]:[0,.2],mood:-.3+s.on('bị cáo')*.7,open:s.t<s.d-.9?talk()*.6:0,rh:[lerp(268,330,dap),lerp(-62,-330,dap)],gocBua:lerp(1.35,.1,dap)});
  fBuc(960,1010,1);shock(1262,730,h,{r:260,w:26,dur:.5});puff(1262,740,h,{r:110,n:8,c:'#ffe9b8',dur:.7});done();
  // nhân viên ghi biên bản: trang giấy trắng tinh
  const k=s.on('không nói gì',.5,.1,outBack);if(k>0){at(300,lerp(1400,800,k),-.1);box(-210,-250,430,540,'#0d052455',14);box(-220,-260,430,540,'#fff6e0',14);box(-220,-260,430,70,'#f2478f',14);dot(-170,-225,12,'#ffd35c');for(let i=0;i<5;i++)line(-170,-120+i*78,160,-120+i*78,'#e6d3a8',5);at(lerp(-170,60,frac(s.t*.9)),60+8*sin(s.t*20),.5);box(-9,-170,20,150,'#19c3c0',8);poly([[-9,-22],[11,-22],[1,8]],'#ffd0a1');done();text(-6,-226,'BIÊN BẢN',38,{w:900});done()}vignette(.3)},
'mo-noc'(s){const m=seg(s.t,s.at('Mái vòm')-.05,s.at('Hiện trường')+.5,inOut),z=s.on('toàn bộ',2.2,.2,inOut);
  space({c:['#12073f','#3a1a86','#7a2f9c'],neb:['#8a3bd8','#ff5fa2','#3a6be8'],seed:4});camera(960,lerp(560,430,z),lerp(.94,1.22,z));
  fNganHa(960,430,700,{sq:.62,tilt:-.35,rot:s.t*.09});fHanhTinh('vanh',1500,190+20*sin(s.t),62);fHanhTinh('lava',330,250,46);fHanhTinh('bang',1640,640,38);
  for(let i=0;i<5;i++){const k=frac(s.t*.22+i*.2);g.save();fade(sin(k*PI));at(lerp(-100,1700,k)+i*60,lerp(60,520,k)-i*90+i*i*20,.33);box(-190,-3,190,6,'#ffffff88',3);dot(0,0,8,'#fff');done();g.restore()}
  done();
  // cánh mái vòm: 10 múi rút ra ngoài
  g.save();g.translate(960,430);const zz=lerp(1,1.4,z);g.scale(zz,zz);for(let i=0;i<10;i++){const a=i*TAU/10+.1+m*.45;g.save();g.rotate(a);g.translate(m*930,0);g.beginPath();g.moveTo(-4,0);g.lineTo(1350,-440);g.lineTo(1350,440);g.closePath();fill(i%2?'#5a2aa8':'#472097');for(let j=1;j<7;j++){const x=j*150;line(x,-x*.325,x,x*.325,i%2?'#7a3bc8':'#6430b4',10)}line(0,0,1350,-440,'#ffc93d',13);line(0,0,1350,-440,'#fff0b0',4);for(let j=1;j<6;j++)spark(j*180+60,0,20,'#ffb0d6');g.restore()}
  if(m<.05){dot(0,0,60,'#ffc93d');dot(0,0,44,'#8a2470');spark(0,0,36,'#ffe9a0')}g.restore();
  // viền tường tròn nhìn từ dưới lên, cột chụm
  g.beginPath();g.rect(-200,-200,W+400,H+400);g.ellipse(960,430,lerp(1060,1330,z),lerp(640,860,z),0,0,TAU,true);fill('#2b1a83');g.beginPath();g.ellipse(960,430,lerp(1060,1330,z),lerp(640,860,z),0,0,TAU);pen('#ffc93d',26);g.beginPath();g.ellipse(960,430,lerp(1034,1304,z),lerp(616,836,z),0,0,TAU);pen('#ff7fb0',9);
  if(m>0)rays(960,430,{n:16,r:1300,c:'#ffe3ff',a:.1*m});
  // người ngước nhìn
  g.save();g.translate(0,120*z);fCanCan(500,1130,.72,{look:[.4,-1],mood:.6*m,open:.5*m,bua:0,smile:.6});fBanTinh(1010,1190,.62,{look:[0,-1],mood:.6*m,open:.4*m,lh:[-280,-300],rh:[280,-300]});fCapTap(1450,1130,.72,{mo:.25*m,look:[-.2,-1],chan:0});g.restore();dom(800,760+140*z,.66,{look:[.3,-.9],open:.6*m,mood:.5});motes(34,{c:['#ffffff','#ffd9f0'],dy:.02,a:.7});vignette(.25)}
});

// ==== src/20-cong-to.js
// ===== CHƯƠNG 1: CÔNG TỐ ĐƯA VẬT CHỨNG (mỗi vật chứng một nơi chốn) =====
KZ.enter({'tram-ty-sao':{type:'iris',x:960,y:300,len:.8},'ba-tram-trieu':{type:'wipe',dir:'left',len:.6},'tuoi-gia':{type:'iris',x:960,y:620,len:.6},'voyager':{type:'flash',len:.4},'bo-cong-anh':{type:'wipe',dir:'right',len:.7},'cua-nha':{type:'push',dir:'up',len:.7}});
// hành tinh nhỏ vẽ sẵn (không mặt), dùng cho đám đông
const fHTnho=(i,x,y,r,rot=0)=>{const k=i%9,L=layer('htn'+k,320,200,()=>{g.translate(160,100);fHanhTinh(k,0,0,FHT[k]==='vanh'?52:78,{atmo:null,seed:3})}),q=r/78;at(x,y,rot,q);g.drawImage(L,-160,-100);done()};
// kính Kepler: ống, tấm chắn nắng, bánh lái
function fKepler(x,y,s,rot){at(x,y,rot,s);path('M-210-84L-120-128V128L-210 84Z','#7a6330');path('M-226-96L-196-110V110L-226 96Z','#ffd35c');for(let i=0;i<5;i++)box(-218,-88+i*37,14,26,'#3b57c8',2);
  box(-124,-104,250,208,'#8a93c0',18);box(-124,-108,250,200,'#dfe5fa',18);box(-124,-108,250,54,'#ffffff',18);box(-124,40,250,52,'#aeb8de',14);for(let i=0;i<3;i++)box(-70+i*70,-108,12,200,'#b9c3e6');box(-40,-52,96,62,'#ffc93d',8);box(-40,-52,96,20,'#ffe9a0',8);
  path('M126-112L236-176V176L126 112Z','#5a6296');path('M126-112L236-176V-20L126-10Z','#8a93c0');oval(236,0,40,176,'#1c1259');oval(240,0,28,150,'#2f49c8');oval(246,-40,12,60,'#9fd0ff');eyes(20,-24,0,{});done()}
// rùa đeo ăng-ten
function fRua(x,y,s,q,o={}){at(x,y+abs(sin(q))*-8,.03*sin(q*2),s);softShadow(0,8+abs(sin(q))*8,210,24,.4);for(const [dx,p,c] of [[-110,0,'#2f8a4a'],[110,PI,'#2f8a4a'],[-70,PI,'#55c260'],[140,0,'#55c260']]){const a=.55*sin(q+p);at(dx,-56,a);box(-26,-6,52,66,c,24);oval(6,56,34,16,c);done()}
  path('M-176-60Q-230-40-250-66Q-216-86-176-86Z','#55c260');path('M130-86C170-150 180-214 236-226C312-238 326-150 270-126C230-112 214-60 160-48Z','#55c260');path('M190-60Q232-90 262-122Q230-112 214-60Z','#2f8a4a');oval(228,-206,26,12,'#9bea8f',-.4);eye(262,-182,21,{look:[.5,.1]});curve(238,-214,262,-222,284,-210,'#1d5a34',7);mouth(284,-150,34,{smile:.4,open:o.open||0,c:'#1d5a34'});for(let i=0;i<2;i++){const k=frac(T*1.2+i*.5);g.save();fade(1-k);oval(200-k*60,-230-k*30,7,12,'#bff2ff',.6);g.restore()}
  path('M-190-66C-180-230 150-240 172-66Q0-34-190-66Z','#8a4a1c');path('M-190-72C-180-236 150-246 172-72Q0-44-190-72Z','#e08a2e');clip(()=>g.ellipse(-8,-74,182,132,0,PI,TAU),()=>{for(let i=-2;i<3;i++)for(let j=0;j<2;j++){const X=-8+i*84+(j?42:0),Y=-104-j*66;poly([0,1,2,3,4,5].map(a=>[X+38*cos(a*PI/3+.52),Y+36*sin(a*PI/3+.52)]),'#a85a1e');poly([0,1,2,3,4,5].map(a=>[X-2+30*cos(a*PI/3+.52),Y-3+28*sin(a*PI/3+.52)]),'#ffb84a')}});path('M-190-72Q0-44 172-72L166-52Q0-22-184-52Z','#ffd98a');
  line(-20,-198,-20,-250,'#8d95bd',12);at(-20,-262,-.25+.06*sin(q));path('M-104-40Q0 60 104-40Q60 14 0 14Q-60 14-104-40Z','#8d95bd');oval(0,-42,106,28,'#ffffff');oval(0,-38,92,20,'#d3d9f2');line(0,-36,0,-92,'#c9cfe8',7);dot(0,-94,10,'#ff4f8f');done();line(-60,-190,-190,-250,'#c9cfe8',7);dot(-190,-250,9,'#ffc93d');done()}
// bông bồ công anh; roi = 0..1 số hạt đã bay
function fBongBay(x,y,s,rot=0,a=1){at(x,y,rot,s);g.save();fade(a);line(0,0,0,54,'#fff6d8',3);oval(0,60,5,13,'#a8683a');for(let i=0;i<11;i++){const q=-PI/2+(i-5)*.27;line(0,0,cos(q)*42,sin(q)*42,'#ffffff',2.4);dot(cos(q)*42,sin(q)*42,3.6,'#ffffff')}g.restore();done()}
function fBoCongAnh(x,y,s,roi,o={}){const n=46,cao=o.cao??420,ng=(o.ng||0)+10*sin(T*1.3);at(x,y,0,s);fDay([[0,0],[-14,-cao*.35],[ng*.5,-cao*.7],[ng,-cao]],'#1f8a5c',18);fDay([[-4,0],[-18,-cao*.35],[ng*.5-4,-cao*.7],[ng-4,-cao]],'#6fdc8a',6);for(const d of[-1,1])for(let i=0;i<2;i++){at(0,0,d*(.75+i*.45));path('M0 0Q-30-40-16-76L-34-84Q-30-130-8-140L-22-160Q0-200 6-230Q26-150 22-90Q18-30 0 0Z',i?'#1f8a5c':'#37b574');done()}
  at(ng,-cao);dot(0,0,28,'#c98f3a');dot(-3,-3,22,'#ffd98a');for(let i=0;i<n;i++){if((i*17%n)/n<roi)continue;const a=i*2.399,q=.35+.65*sqrt((i+.5)/n),R=150*q;line(0,0,cos(a)*R,sin(a)*R,'#fff2cf99',2.5);for(let j=0;j<7;j++){const b=a+(j-3)*.34;line(cos(a)*R,sin(a)*R,cos(a)*R+cos(b)*28,sin(a)*R+sin(b)*28,'#ffffff',2.2)}dot(cos(a)*R,sin(a)*R,4,'#fff')}done();done()}
// Ngân Hà cụ già: đĩa xoắn có mặt, râu, gậy
function fCuNganHa(x,y,s,o={}){at(x,y,o.rot||0,s);fNganHa(0,0,300,{rot:T*.12,key:'nh2',c:['#7b52ff','#ff7ab8','#ffd98a']});dot(0,0,128,rgrad(-20,-30,10,150,'#fffbe6','#ffdf9a','#ffb86b'));
  path('M-104 34C-120 150-70 236 6 262C76 236 124 150 104 34C70 70 30 60 0 56C-30 60-70 70-104 34Z','#e6defa');path('M-104 30C-112 130-70 206-8 236C-20 180-50 160-40 110C-20 150 20 150 34 108C44 150 40 190 30 226C86 196 116 130 104 30C70 66 30 58 0 52C-30 58-70 66-104 30Z','#ffffff');path('M0 44C-30 24-76 34-92 62C-60 72-24 74 0 58C24 74 60 72 92 62C76 34 30 24 0 44Z','#ffffff');
  eyes(0,-28,24,{gap:3.3,look:o.look||[-.5,0],shut:o.shut,mood:o.mood||0});for(const d of[-1,1])path(`M${d*14} -64Q${d*46} -96 ${d*84} -58Q${d*46} -76 ${d*14} -64Z`,'#ffffff');for(const d of[-1,1])ring(d*40,-28,36,'#d98a1f',6);line(-5,-30,5,-30,'#d98a1f',6);mouth(0,70,34,{smile:.6,open:o.open||0,c:'#8a3a5a'});if(o.non!==0){path('M-64-112Q0-150 64-112L10-232Z','#19c3c0');path('M10-232L64-112Q40-126 16-130Z','#0f8f96');for(let i=0;i<3;i++)dot(-18+i*20,-134-i*22,9,'#ffd35c');dot(10,-234,17,'#ff4f8f')}done()}
function fNen(x,y,s,c,chay=1,seed=0){at(x,y,0,s);box(-13,-92,26,92,c,8);for(let i=0;i<3;i++)path(`M-13 ${-20-i*28}L13 ${-34-i*28}v11L-13 ${-9-i*28}Z`,'#ffffffaa');line(0,-92,0,-106,'#3a1a4a',5);if(chay>0){flame(0,-102,.42*chay,{seed});glow(0,-130,80,'#ffc94a',.6*chay)}done()}
// đám sao có mặt: bay ra khỏi túi về phía máy quay, và kính lúp soi vào thì thấy đông nghẹt
function fMatTroi(i,x,y,r){const c=[['#ffd35c','#ff9a2f'],['#8fe0ff','#3a9be8'],['#ff9a7a','#e0453a'],['#fff6d8','#ffc93d'],['#ffb0d8','#e0508f']][i%5];for(let j=0;j<9;j++){at(x,y,j*TAU/9+T*.4*(i%2?1:-1));path(`M${-r*.28} ${-r*.92}L0 ${-r*1.42}L${r*.28} ${-r*.92}Z`,c[1]);done()}dot(x,y,r,c[1]);dot(x-r*.05,y-r*.06,r*.9,c[0]);dot(x-r*.3,y-r*.34,r*.3,'#ffffff77');if(r>13){eyes(x,y-r*.05,r*.2,{gap:3,look:[.5*sin(T+i),.1],seed:i*.7});mouth(x,y+r*.3,r*.5,{smile:.8,open:i%3?0:.4})}}
function fDanSao(s,tui,d){const o=1-smooth(d*1.6);if(tui<=.05||o<=0)return;const u=s.t-s.at('riêng dải')+.2;for(let i=0;i<26;i++){const k=frac(rand(i)+u*.2),a=rand(i+40)*TAU,z=pow(k,2.2),q=120+1500*z;if(u<rand(i+9)*.8)continue;g.save();fade(min(1,k*5)*o);fMatTroi(i,960+cos(a)*q,520+sin(a)*q*.72,8+120*z*(.5+.7*rand(i+3)));g.restore()}
  const l=s.on('Ngân Hà đã có',.8,.2,outBack)*o;if(l>.01){const X=lerp(2300,1330,l)+16*sin(s.t*1.1),Y=lerp(1100,520,l)+12*sin(s.t*1.5),R=350;line(X+230,Y+270,X+560,Y+700,'#0a2a44',86);line(X+230,Y+270,X+560,Y+700,'#c96f22',62);dot(X+8,Y+10,R+44,'#0a2a4488');dot(X,Y,R+38,'#ffc93d');dot(X,Y,R+12,'#8a4a14');clip(()=>g.arc(X,Y,R,0,TAU),()=>{dot(X,Y,R,rgrad(X,Y,20,R,'#3a5bd8','#1a2a8a','#0a1450'));for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=X-R+45+i*92+(r%2)*46-frac(s.t*.12)*92+20,y=Y-R+40+r*88+7*sin(s.t*3+i*2+r);if(hypot(x-X,y-Y)<R+50)fMatTroi(i*3+r*2,x,y,33+9*rand(i+r*9))}g.save();fade(.22);path(`M${X-300} ${Y-60}Q${X-220} ${Y-300} ${X+40} ${Y-320}L${X-20} ${Y-190}Q${X-170} ${Y-160} ${X-210} ${Y-10}Z`,'#ffffff');g.restore()});fTay(X+400,Y+470,56,'#fff3dc',{dir:-1})}}
KZ.film({
'cong-to'(s){const n=s.hit('đứng dậy'),nhay=n>0&&n<.7?sin(n/.7*PI):0,kc=s.on('lách cách',1.4,.2,x=>x),ve=s.hit('rất nhiều');
  camera(lerp(820,900,s.p),lerp(600,470,seg(ve,-.2,1)),lerp(1.35,1.12,seg(ve,-.3,1.1,inOut)));fToa({look:[.5,-.1],cuoi:.2});fDen(880,-60,880,360,.3);
  const S=1.08,by=n<0?1230:lerp(1230,985,outBack(n/.6))-70*nhay,xo=frac(kc*4);
  fBanTinh(880,by,S,{chay:kc<1?.5+.5*sin(kc*TAU*2.5):.5+.5*sin(s.t*2.2),look:ve>-.4?[0,-.8]:[.2+.6*sin(s.t*2),.1],mood:-.35,open:kc>0&&kc<1?talk()*.6:ve>0?.6:0,smile:.7,lh:ve>-.2?[-300,lerp(-190,-640,outBack((ve+.2)/.5))]:[-270,-330+24*sin(s.t*9)],rh:ve>-.2?[300,lerp(-190,-640,outBack((ve+.2)/.5))]:[290,-430+26*sin(s.t*9+2)]});
  // bàn công tố
  path('M380 900H1400L1440 1140H340Z','#8a2470');path('M380 900H1400L1406 950H374Z','#ff7fb0');box(340,868,1100,42,'#ffc93d',14);box(340,868,1100,13,'#ffe9a0',8);for(let i=0;i<6;i++){at(470+i%2*8,858-i*22,(rand(i)-.5)*.08);box(-90,-22,180,22,['#fff1cf','#19c3c0','#ff8a3d'][i%3],5);done()}for(let i=0;i<4;i++){at(1290+i%2*6,858-i*22,(rand(i+5)-.5)*.1);box(-80,-22,160,22,['#7a6cf0','#fff1cf'][i%2],5);done()}
  // con số nó tin: hạt tính tung lên thành sao và hành tinh
  if(ve>0)for(let i=0;i<34;i++){const h=ve-rand(i)*.5;if(h>0){const a=-PI/2+(rand(i+3)-.5)*2.6,q=outCubic(h/1.8)*(300+700*rand(i+9)),X=880+cos(a)*q*1.3,Y=560+sin(a)*q,r=(10+44*rand(i+20))*outBack(h/.6);i%3?spark(X,Y,r*.9,['#ffd35c','#fff','#ff9ad0'][i%3],h):fHTnho(i,X,Y,r,h)}}
  shock(880,560,ve,{r:700,c:'#ffe9a0'});done();fDauKhan({len:-30});vignette(.3)},
'tram-ty-sao'(s){const m=s.on('không ăn',2.6,.1,x=>smooth(x)),gio=T;space({c:['#052a4e','#0b4f73','#1b8a8f'],neb:['#0f7fa8','#7a5bff','#19c3c0'],seed:12});
  camera(960,540,lerp(1.12,1,seg(s.t,0,3)));const d=s.on('Đếm mỗi giây',1.4,.3,inOut);const tui=s.on('riêng dải',1.1,.35,inOut);fNganHa(lerp(960,1310,d),lerp(lerp(560,480,tui),330,d),lerp(lerp(300,660,tui),560,d),{sq:lerp(.8,.55,tui),tilt:-.4,rot:s.t*lerp(.5,.06,0),c:['#3a6bff','#ff8fc0','#ffe08a'],key:'nh3'});
  fDanSao(s,tui,d);
  // túi vật chứng: Ngân Hà nằm trong túi có khóa kéo, tuột ra khi gọi tên
  if(tui<1){const ty=lerp(0,900,inCubic(tui));at(960,560+ty,.05*sin(s.t*2.4)*(1-tui));g.save();fade(.26);box(-370,-360,740,760,'#dff6ff',34);g.restore();g.beginPath();g.roundRect(-370,-360,740,760,34);pen('#dff6ff',10);path('M-330-300L-200-330L-300 300L-340 340Z','#ffffff44');box(-392,-420,784,84,'#ff6f3d',18);box(-392,-420,784,26,'#ffa27a',14);for(let i=0;i<24;i++)box(-372+i*31.5,-352,17,18,i%2?'#ffd35c':'#fff1cf',4);text(0,-378,'VẬT CHỨNG 1',50,{w:900});for(const d of[-1,1]){limb(d*640,-700-ty,d*380,-380-ty-700*tui,220,220,d<0?1:-1,'#c96f22',46);fTay(d*384,-380-ty-700*tui,52,'#fff3dc',{dir:-d})}done()}
  // trăng khuyết bập bênh
  const lac=.05*sin(s.t*1.2),x=lerp(-700,640,d);at(x,640,lac);glow(-60,20,520,'#ffe9a0',.35);
  g.beginPath();g.arc(0,0,400,.35,PI+.75);g.quadraticCurveTo(-190,330,0+400*cos(.35),400*sin(.35));g.closePath();fill('#f3b34d');g.save();g.clip();dot(-90,-70,400,'#ffe08a');for(let i=0;i<9;i++)dot(-330+rand(i)*560,60+rand(i+4)*330,12+22*rand(i+8),'#e8a33e');g.restore();
  // râu dài buông xuống
  const by=120,rau=lerp(26,760,m);folk(1,-40,212,2.15,{pose:'sit',look:[.9,-.6],open:talk()*.6*d,smile:.5,mood:m*.6,rh:[lerp(92,112,abs(sin(s.t*PI))),-122-14*abs(sin(s.t*PI))],c:{hair:mix('#1c123b','#f2efff',m),top:'#ff6f9f',leg:'#3b249c'}});
  if(m>0){at(8,-196);const w=.5+.5*m,z=k=>14*sin(s.t*1.1+k*3)*k;g.beginPath();g.moveTo(-62*w,-20);g.quadraticCurveTo(0,30,76*w,-26);for(let i=1;i<=10;i++){const k=i/10;g.lineTo(lerp(76*w,16,k)+z(k)+(i%2?10:0),lerp(-26,rau,k))}for(let i=9;i>=0;i--){const k=i/10;g.lineTo(lerp(-62*w,-4,k)+z(k)-(i%2?10:0),lerp(-20,rau,k))}g.closePath();fill('#f4f0ff');for(let i=0;i<4;i++)fDay([0,.3,.6,.95].map(k=>[lerp(-30+i*24,2,k)+z(k),lerp(4,rau,k)]),'#c9c0ee',5);for(let i=0;i<6;i++)if(rau>i*100+80)spark(-20+30*rand(i)+z(i/6),70+i*98,13,'#ffd35c',s.t+i);mouth(8,-14,40,{open:.3+.3*abs(sin(s.t*6)),smile:.4});done()}
  done();
  // ngôi sao được đếm: mỗi giây một ngôi bật sáng
  if(d>.4)for(let i=0;i<9;i++){const t0=s.at('Đếm mỗi giây')+.5+i*.62,h=s.t-t0;if(h>0){const X=1010+(i%5)*190+40*rand(i),Y=150+floor(i/5)*270+70*rand(i+5);glow(X,Y,90,'#fff0a0',.7);spark(X,Y,34*outBack(h/.4),'#fff6c8',.2*sin(s.t+i));eyes(X,Y+2,4,{gap:3});}}
  done();const b=s.on('một trăm tỉ',.5)*s.off('Đếm mỗi giây',.4,.3);if(b>0){g.save();fade(b*b);at(500,500,-.03,.7+.3*outBack(b));box(-330,-170,660,350,'#062a4acc',40);text(0,-46,'100 tỉ',180,{w:900});text(0,112,'ngôi sao',68,{c:'#ffd84d',w:800});done();done()};tag(1430,880,'hơn 3.000 năm',{p:s.on('hơn ba nghìn năm',.5),size:72,b:'#ff6f3d',pad:34});motes(20,{a:.5})},
'sau-nghin'(s){const c2=s.on('Và đó mới',2.6,.15,inOut),x0=lerp(0,520,smooth(s.t/s.d*1.3))+c2*900,z=lerp(1,.46,c2);bg('#ff9d4a','#ff6f6a','#c2418f');
  // sạp hàng: tủ kệ kéo dài hai phía và lên cao
  camera(960+x0,lerp(470,40,c2),z);const cs=430,ia=floor((960+x0-W/2/z)/cs)-1,ib=ceilx((960+x0+W/2/z)/cs)+1,ha=c2>.02?-7:-1;
  for(let r=ha;r<3;r++)for(let i=ia;i<=ib;i++){const X=i*cs,Y=r*300,q=((i*7+r*13)%2+2)%2;box(X,Y,cs,300,q?'#0f6a72':'#147a80');box(X,Y,cs,40,'#0a454f');box(X+cs-14,Y,28,300,'#ffb04a');box(X+cs-14,Y,9,300,'#ffd98a');
    const t0=c2>0?-9:.12*((i-ia)*1.2+(2-r)*.9)-.1,k=outBack((s.t-t0)/.45),id=((i*5+r*3)%9+9)%9,big=r===1&&i%2===0;glow(X+cs/2,Y+150,140,'#ffd98a',.28);const jy=10*abs(sin(s.t*2.4+i+r*2));if(k>0){if(z>.75&&r>=0)fHanhTinh(id,X+cs/2,Y+176-jy,(FHT[id]==='vanh'?62:92)*k,{mat:1,look:[.6*sin(s.t+i),-.2],smile:.6,seed:i+r*5+40,rot:s.t*.2,atmo:null,open:big?talk(T+i,.6):0});else fHTnho(id,X+cs/2,Y+176-jy,(FHT[id]==='vanh'?70:92)*k,s.t*.1)}
    box(X,Y+272,cs,28,'#ffc93d');box(X,Y+272,cs,9,'#ffe9a0');box(X+cs/2-46,Y+262,92,40,'#fff1cf',8);for(let j=0;j<3;j++)dot(X+cs/2-22+j*22,Y+282,6,['#f2478f','#19c3c0','#7a6cf0'][(id+j)%3])}
  // quầy trước
  box(ia*cs,900,(ib-ia+1)*cs,500,'#a92a78');box(ia*cs,880,(ib-ia+1)*cs,34,'#ffe9a0');for(let i=ia*2;i<ib*2+2;i++)path(`M${i*215} 914h215v70q-107 80-215 0z`,i%2?'#ff7fb0':'#fff1cf');done();
  // mái che sọc, người bán
  g.save();g.translate(0,-260*c2);for(let i=0;i<13;i++)path(`M${i*160-60} -20h160v130q-80 76-160 0z`,i%2?'#f2478f':'#fff1cf');box(-20,-30,W+40,40,'#a92a78');g.restore();
  g.save();g.translate(-900*c2,300*c2);fBanTinh(300,1200,.98,{chay:.5+.5*sin(s.t*2.4),look:[.7,-.2],open:talk()*.5,smile:.8,rh:[330,-470+20*sin(s.t*3)],lh:[-290,-200]});g.restore();
  tag(1240,92,'hơn 6.000 hành tinh',{p:s.on('sáu nghìn',.5)*(1-c2),size:66,b:'#1c1259',pad:34});if(c2>.7)for(let i=0;i<24;i++){const k=frac(s.t*.5+rand(i));g.save();fade(sin(k*PI));spark(W*rand(i+3),H*rand(i+9),18,'#fff6c8');g.restore()}vignette(.3)},
'ba-tram-trieu'(s){const nc=s.on('nước lỏng',1,.8,inOut),q=s.on('ít nhất',2.4,1.2,x=>smooth(x));bg('#07123f','#133a8f','#2a7fd0');nebula(['#1c4fd8','#7a3bd8'],{seed:3,a:.5});stars({seed:21});
  // cánh đồng hành tinh theo phối cảnh, luồng nhìn quét qua thì bật xanh
  const quet=lerp(-.05,1.1,q),kx=330,ky=850;camera(960,540,lerp(1,1.05,s.p));
  const a0=lerp(-1.25,.12,q);g.save();fade(.34);poly([[kx+150,ky-110],[kx+cos(a0-.17)*2200,ky+sin(a0-.17)*2200],[kx+cos(a0+.17)*2200,ky+sin(a0+.17)*2200]],rgrad(kx,ky,60,1900,'#c8f2ff','#7fd8ff55','#7fd8ff00'));g.restore();
  for(let i=0;i<46;i++){const X=130+(i%9)*215+90*rand(i*2+1)+(floor(i/9)%2)*70,Y=90+floor(i/9)*205+70*rand(i*3+7);if(hypot(X-kx,Y-ky)<470)continue;const r=34+44*rand(i+60),an=atan2(Y-ky,X-kx),k=smooth((a0-an+.06)/.12),b=10*sin(s.t+i);if(i%3===0){if(k>0)glow(X,Y+b,r*2.3,'#8ff5ff',.5*k);g.save();moon(X,Y+b,r,{c:'#5a6496'});if(k>0){fade(k);earth(X,Y+b,r,{spin:s.t*.05+rand(i),clouds:0,atmo:null,sea:'#23b0ff',land:['#7fe88a','#ffd35c','#ff9ad0'][i%9/3|0]})}g.restore();if(k>.02&&k<1)ring(X,Y+b,r*(1+k),'#ffffff',5*(1-k))}else moon(X,Y+b,r*.8,{c:['#5a6496','#6a4a7a','#7a5a5a'][i%3]})}
  fKepler(kx-40,ky+30,1.35,a0*.75);tag(1230,960,'≥ 300 triệu nơi',{p:s.on('ba trăm triệu',.5)*(1-clamp(nc*5)),size:74,b:'#ff6f3d',pad:34});done();
  if(nc>0){ // chui vào một nơi: bãi biển dưới hai mặt trời
    g.save();g.beginPath();g.arc(1250,470,max(.01,nc*1750),0,TAU);g.clip();bg('#ff9a7a','#ffcf8a','#fff0c0');const h=s.hit('nước lỏng');sun(1330,350,130,{halo:1.8});sun(1610,250,56,{c:'#ff8fb0',edge:'#ff4f8f',hot:'#ffe0ea',halo:1.8});clouds(5,{c:'#ffe9f0',y0:120,y1:380,a:.8,s:.8});
    peaks(700,'#a85aa8',{h:330,snow:'#ffe0ea',seed:6,n:5});hills(700,'#8a3f96',{seed:5,amp:50});water(690,'#18b3c7',{amp:8,h:900});water(780,'#0f93b8',{amp:12,h:900});
    for(let i=0;i<3;i++){const k=frac(s.t*.35+i*.33),y=930-60*sin(k*PI)-i*4;g.save();fade(sin(k*PI));path(`M-60 ${y+40}Q400 ${y-30} 960 ${y+20}Q1500 ${y+70} 1980 ${y-10}V${y+16}Q1500 ${y+96} 960 ${y+46}Q400 ${y-4}-60 ${y+66}Z`,'#ffffff');g.restore()}
    path('M-50 1000Q400 900 960 960Q1500 1030 1980 930V1200H-50Z','#e8916a');path('M-50 1030Q400 940 960 996Q1500 1066 1980 972V1200H-50Z','#c96f6a');rock(260,930,120,{c:'#7a3a7a',seed:3});rock(410,985,64,{c:'#94508a',seed:5});rock(1700,960,90,{c:'#7a3a7a',seed:8});
    const dr=clamp(h/.75);if(h>-.4&&dr<1){const y=lerp(-80,760,inCubic(dr));at(900,y);path('M0-120C36-50 64-20 64 18C64 56 34 80 0 80C-34 80-64 56-64 18C-64-20-36-50 0-120Z','#8ff0ff');path('M0-120C36-50 64-20 64 18C64 56 34 80 6 80C44 40 30-30 0-120Z','#39c4e6');oval(-26,18,11,24,'#ffffff',.2);done()}burst(900,770,h-.75,{c:['#ffffff','#8ff0ff','#39c4e6'],r:260,grav:160,size:20});for(let i=0;i<3;i++){const u=h-.75-i*.22;if(u>0&&u<1.2){g.save();fade(1-u/1.2);g.beginPath();g.ellipse(900,790,420*u/1.2,60*u/1.2,0,0,TAU);pen('#ffffff',9);g.restore()}}g.restore()}vignette(.25)},
'tuoi-gia'(s){const c2=s.on('Ngân Hà thì',1,.35,inOut),thoi=s.on('bốn tỉ rưỡi',.6,.5);bg('#ffcf6a','#ffb04a','#e0607a');camera(lerp(660,1500,c2),lerp(560,540,c2),lerp(1.12,1.02,c2));
  // phòng khách: giấy dán tường, cửa sổ, dây cờ
  box(-400,-200,3200,1040,'#ffc65a');for(let i=0;i<26;i++){box(-400+i*124,-200,62,1040,'#ffd379');spark(-370+i*124,120+(i%3)*220,14,'#f5a83a');spark(-308+i*124,240+(i%3)*220,10,'#ff8f6a')}box(-400,800,3200,40,'#1f8a80');box(-400,840,3200,600,'#a8413f');for(let i=0;i<14;i++)box(-400+i*240,840,8,600,'#8a2f3a');
  g.save();g.beginPath();g.roundRect(960,110,330,430,160);g.fillStyle='#ffc93d';g.fill();g.beginPath();g.roundRect(984,134,282,382,138);g.clip();g.fillStyle=vgrad(130,520,'#0f1452','#4a2aa8');g.fillRect(900,100,460,460);for(let i=0;i<24;i++)dot(990+rand(i)*270,140+rand(i+5)*360,2+3*rand(i+8),'#fff');g.restore();line(1125,130,1125,520,'#ffc93d',14);line(980,330,1270,330,'#ffc93d',14);
  for(let i=0;i<20;i++){const x=-60+i*130,y=70+44*sin((i%6)/6*PI);path(`M${x} ${y}l58 0l-29 66z`,['#ffd35c','#19c3c0','#ff6f9f','#fff1cf'][i%4]);line(x-14,y,x+116,70+44*sin(((i+1)%6)/6*PI),'#fff1cf',4)}
  for(let i=0;i<6;i++){const x=[90,190,1420,1880,1990,2090][i],y=[330,250,250,300,220,340][i]+14*sin(s.t*1.4+i);fDay([[x,y+80],[x+14,y+200],[x-10,y+340]],'#ffffff88',3);oval(x,y,62,76,['#ff6f9f','#ffd35c','#19c3c0','#7a6cf0','#ff8a3d','#ff6f9f'][i]);oval(x-20,y-26,15,22,'#ffffff88',.4)}
  // Trái Đất và bánh
  softShadow(560,985,330,44,.4);earth(560,650,240,{spin:.1+s.t*.01});eyes(570,620,44,{gap:3,look:[.7,.5],mood:.3});mouth(610,740,60,{open:thoi>.05&&c2<.3?.35+.3*thoi:0,smile:.8});oval(440,712,30,17,'#ff8fa877');oval(706,712,30,17,'#ff8fa877');at(540,425,-.12);path('M-92 14Q0-30 92 14L4-196Z','#ff4f8f');path('M4-196L92 14Q50-6 26-8Z','#c22a6a');for(let i=0;i<5;i++)dot(-40+i*20,-24-i%3*48,10,['#ffd35c','#8bffd6'][i%2]);dot(4,-200,22,'#ffd35c');done();limb(360,740,330,900,80,90,1,'#1f7fe0',26);limb(780,720,880,800,80,90,-1,'#1f7fe0',26);
  const tat=smooth((s.t-s.at('bốn tỉ rưỡi')-.35)/.3);box(810,950,330,30,'#e8e0ff',12);path('M840 850H1110V950H840Z','#ff9ac0');path('M840 850H1110V884Q1090 916 1066 884Q1040 922 1014 884Q990 916 962 884Q936 922 908 884Q884 912 840 884Z','#fff6ff');box(870,770,210,84,'#fff1cf',10);path('M870 780H1080V806Q1060 832 1036 806Q1010 834 984 806Q958 832 930 806Q900 830 870 806Z','#ff6f9f');for(let i=0;i<5;i++)fNen(900+i*38,772,.8,['#19c3c0','#ffd35c','#7a6cf0','#19c3c0','#ffd35c'][i],1-tat*.999,i);if(tat>0)for(let i=0;i<5;i++)smoke(900+i*38,690,{n:4,h:150,w:16,c:'#e8d8ff'});if(thoi>0&&tat<1)for(let i=0;i<5;i++){const k=frac(s.t*2+i*.2);g.save();fade(.7*(1-k));line(690+k*180,744+(i-2)*14,740+k*180,740+(i-2)*18,'#ffffff',6);g.restore()}
  // cụ Ngân Hà trên ghế bập bênh, bánh như đuốc
  const r=.09*sin(s.t*2.1);at(1660,985,r);path('M-250-10Q0 74 260-20L262-2Q0 100-256 8Z','#5a2412');for(const d of[-1,1])line(d*150,10,d*130,-240,'#8a3f1c',22);path('M-190-250H190L176-206H-176Z','#a8571c');path('M130-250L210-720H250L190-240Z','#8a3f1c');box(-176,-292,350,50,'#19a08f',24);fCuNganHa(10,-470,1.02,{look:c2>.5?[-.7,.3]:[-.6,0],open:c2>.6?.25+.25*abs(sin(s.t*5)):0,mood:.2});for(const d of[-1,1]){limb(d*70,-250,d*120,-40,120,120,d>0?-1:1,'#7b52ff',30);box(d*120-46,-50,96,36,'#ff8a3d',18)}done();
  limb(1480,560,1400,700,90,90,1,'#7b52ff',28);line(1400,690,1372,985,'#8a3f1c',18);curve(1400,696,1404,630,1346,646,'#8a3f1c',18);dot(1400,696,24,'#c9b0ff');
  if(c2>0){path('M1880 860H2200V985H1880Z','#ffd35c');path('M1880 860H2200V900Q2170 936 2140 900Q2100 940 2070 900Q2030 936 2000 900Q1960 936 1930 900Q1900 926 1880 900Z','#fff6ff');for(let i=0;i<13;i++)fNen(1894+i*24,862-(i%2)*8,.72,['#ff4f8f','#19c3c0','#7a6cf0'][i%3],1+.4*c2,i);glow(2040,740,330,'#ff9a3a',.5);smoke(2040,700,{n:9,h:460,w:70,c:'#7a4a8a'})}
  done();tag(330,220,'4,5 tỉ tuổi',{p:s.on('bốn tỉ rưỡi',.5)*(1-c2),size:70,b:'#1f7fe0',pad:32});tag(420,200,'hơn 13 tỉ tuổi',{p:s.on('hơn mười ba tỉ',.5),size:76,b:'#7b3bd8',pad:34});vignette(.3)},
'dan-anh'(s){const chen=s.on('Ta gần như',.7,.45,outBack),chop=s.hit('đứa út'),khung=seg(chop,.12,.6,outCubic);bg('#0f7f86','#2ab5a5','#b8f0c8');
  const ve=()=>{box(-300,-200,2600,1100,'#128f92');for(let i=0;i<14;i++)path(`M${-300+i*180} -200Q${-210+i*180} 400 ${-300+i*180} 900H${-200+i*180}Q${-130+i*180} 400 ${-200+i*180}-200Z`,'#0d7a80');path('M-200 860H2200V1300H-200Z','#0a5a66');oval(960,960,860,110,'#0e6d76');box(-100,-20,2200,60,'#ffc93d');for(let i=0;i<12;i++)path(`M${i*180-60} 40h180q-90 120-180 0z`,'#ff7a5a');
    // hàng sau: các anh chị
    const A=[['da',360,430,150,'gay'],['khi',700,360,170,'ria'],['bang',1090,350,160,'kinh'],['lava',1450,380,150,'non'],['vanh',1690,560,104,'']];A.forEach(([k,x,y,r,p],i)=>{const v=seg(s.t,i*.16,.5+i*.16,outBack),b=8*sin(s.t*1.6+i),X=x,Y=lerp(-300,y,v)+b;fHanhTinh(k,X,Y,r,{mat:1,look:[(960-x)/900+(chen>.3?0:.3*sin(s.t+i)),chen>.3?.8:.2],smile:.5,seed:i+2,mood:0,atmo:null});
      {const rau=clamp((s.t-s.at('ra đời trước ta')-i*.16)/.4);if(rau>0&&p!=='gay'){at(X+r*.06,Y+r*.3,0,r/150*outBack(rau));path('M-86-20q86 60 172 0q-10 150-86 190q-76-40-86-190z','#fff6ea');path('M-60 20q60 50 120 0q-10 90-60 140q-50-50-60-140z','#e3dcf2');mouth(0,14,40,{smile:.6});done()}}
      if(p==='ria')path(`M${X+10} ${Y+34}q-50-30-92 6q50 16 92-2q42 18 92 2q-42-36-92-6z`,'#5a1f1a');if(p==='gay'){path(`M${X-86} ${Y+46}q90 90 186 0q-10 150-90 170q-90-30-96-170z`,'#fff6ea');curve(X-44,Y-60,X-20,Y-78,X,Y-62,'#fff6ea',12);curve(X+26,Y-62,X+48,Y-78,X+70,Y-60,'#fff6ea',12)}if(p==='kinh')for(const d of[-1,1]){ring(X+10+d*35,Y-10,38,'#2a1a5e',8)}if(p==='non'){at(X,Y-r*.86,.12);box(-66,-104,132,104,'#1c1259',10);box(-106,-14,212,24,'#1c1259',12);box(-66,-44,132,22,'#ff4f8f');done()}});
    // hàng giữa: hai anh chị nữa
    [['rung',500,740,150],['xop',1430,740,150]].forEach(([k,x,y,r],i)=>{const v=seg(s.t,.8+i*.18,1.3+i*.18,outBack),lan=chen*(i?70:-70);fHanhTinh(k,x+lan,lerp(1500,y,v),r,{mat:1,look:[i?-.6:.6,.1+.5*chen],smile:.4,seed:i+7,mood:chen*.4,atmo:null});const rau=clamp((s.t-s.at('ra đời trước ta')-.9-i*.16)/.4);if(rau>0){at(x+lan+9,lerp(1500,y,v)+r*.3,0,r/150*outBack(rau));path('M-86-20q86 60 172 0q-10 150-86 190q-76-40-86-190z','#fff6ea');path('M-60 20q60 50 120 0q-10 90-60 140q-50-50-60-140z','#e3dcf2');mouth(0,14,40,{smile:.6});done()}});
    // Trái Đất út chen vào giữa
    if(chen>0){const X=960,Y=lerp(1400,800,chen);earth(X,Y,128,{spin:.1,atmo:null});eyes(X+4,Y-14,25,{gap:2.9,look:[0,-.3],mood:.4,shut:chop>.02&&chop<.8?1:undefined});dot(X+4,Y+52,30,'#ff9ac0');dot(X+4,Y+52,17,'#ffd35c');ring(X+4,Y+76,20,'#ff9ac0',8);path(`M${X-30} ${Y-122}q30-60 60-20q-30-8-22 26z`,'#45c46a');limb(X-116,Y+30,X-196,Y-60-20*sin(s.t*9),70,70,1,'#1f7fe0',20);limb(X+116,Y+30,X+196,Y-60+20*sin(s.t*9),70,70,-1,'#1f7fe0',20)}};
  if(khung<=0){camera(960,540,lerp(1,1.08,s.p));ve();done();tag(960,960,'già hơn ≈ 2 tỉ năm',{p:s.on('trung bình',.5)*(1-s.on('Ta gần như',.3,.45)),size:62,b:'#1c1259',pad:30});
    // khung ngắm của máy ảnh
    const a=.7+.3*sin(s.t*6);for(const [x,y,u,v] of [[90,80,1,1],[1830,80,-1,1],[90,1000,1,-1],[1830,1000,-1,-1]])path(`M${x} ${y}h${u*110}v${v*14}h${-u*96}v${v*96}h${-u*14}z`,'#ffffff');dot(1760,140,17,alpha('#ff3d5e',a))}
  else{bg('#ffb84a','#ff7a5a');rays(960,540,{n:18,c:'#fff',a:.18});at(960,lerp(560,560,khung),-.05*khung,lerp(1.04,.74,khung));box(-1010,-610,2020,1400,'#7a2a3a55',12);box(-1030,-630,2020,1400,'#fffaf0',12);clip(()=>g.rect(-960,-560,1880,1060),()=>{g.save();g.translate(-960,-550);ve();g.restore()});for(const d of[-1,1])box(d*830-120,-690,240,90,'#ffe9a0cc',6);done();tag(960,975,'ẢNH GIA ĐÌNH',{p:seg(chop,.5,.95),size:64,b:'#0f7f86',r:-.05,pad:30})}
  const f=chop>0?exp(-chop*5):0;if(f>.01)dim(f,'#ffffff')},
'voyager'(s){const lui=s.on('sẽ đi hết',2.6,.35,inOut);space({c:['#04173a','#0c4a78','#1f8fa0'],neb:['#ff7a3d','#0f8fb8','#ffb04a'],seed:15,dx:-s.t*60});
  if(lui<1){g.save();fade(1-smooth((lui-.55)/.4));for(let i=0;i<5;i++){const x=W+400-frac(s.t*.05+i*.2)*(W+900);glow(x,200+i*190,300,'#ff9a5a',.25)}fHanhTinh('vanh',2700-420*s.t,250,150,{seed:9});fHanhTinh('khi',1560-300*s.t,930,430,{atmo:'#ff9a5a',seed:4,rot:.2+s.t*.03});fHanhTinh('bang',3150-560*s.t,900,210,{seed:6});for(let i=0;i<3;i++){const k=frac(s.t*.5+i/3);g.save();fade((1-k)*.7);g.translate(880,190);g.rotate(-.16-PI/2);ring(0,0,60+k*620,'#7df3ff',9*(1-k)+1,-.5,.5);g.restore()}speedLines({n:16,a:.22,sp:.9,ang:-.12});
    const z=lerp(1.7,.03,lui);fVoyager(lerp(1000,300,lui),lerp(500,640,lui)+14*sin(s.t*1.2),z,-.16+.04*sin(s.t*.8),{mat:1,look:[.7,-.1]});g.restore()}
  if(lui>0){const a=smooth((lui-.15)/.5);g.save();fade(a);const R=lerp(2600,900,lui);fNganHa(960,560,R,{sq:.42,tilt:-.1,rot:.5+s.t*.03,c:['#8a3bff','#ff6f7a','#ffd98a'],key:'nh4'});g.restore();const k=s.on('bề ngang Ngân Hà',2.3,.2,x=>smooth(x));if(lui>.6){const x0=170,y0=650,x1=1750,y1=490,X=lerp(x0,x1,k),Y=lerp(y0,y1,k);g.save();fade((lui-.6)/.3);g.setLineDash([26,20]);line(x0,y0,x1,y1,'#ffffff66',6);g.setLineDash([]);line(x0,y0,X,Y,'#7df3ff',13);line(x0,y0,X,Y,'#ffffff',4);dot(x0,y0,18,'#fff');dot(x1,y1,18,'#ffffffaa');glow(X,Y,120,'#7df3ff',.9);fVoyager(X,Y-46,.42,-.1);g.restore()}
    tag(960,930,'chưa tới 2 tỉ năm',{p:s.on('chưa tới',.5),size:72,b:'#1c1259',pad:34})}vignette(.3)},
'bay-luot'(s){const v=s.t*9,vong=s.at('hơn bảy lượt'),n=clamp(floor(lerp(1,7.99,clamp(s.t/(vong+.35)))),1,7);bg('#0a3f6a','#1f93a8','#ffd58a');stars({seed:30,n:90,a:.8});fNganHa(1240,300,560,{sq:.34,tilt:-.12,rot:-s.t*.5,c:['#6a4bff','#ff8fd0','#fff0a0'],key:'nh5'});
  // khán đài sao và đường đua
  const dx=s.t*620;path('M0 560H1920V760H0Z','#0c3a66');for(let r=0;r<2;r++)for(let i=0;i<13;i++){const x=((i*170+r*85-dx*.35)%2210+2210)%2210-140;fKhach(i+r*3,x,600+r*76-14*abs(sin(s.t*6+i)),.62,{look:[0,.6],open:.4+.3*sin(s.t*8+i),smile:.8})}
  box(0,706,W,26,'#ffc93d');for(let i=0;i<14;i++)box(((i*190-dx*.6)%2470+2470)%2470-260,732,120,50,i%2?'#f2478f':'#19c3c0',8);path('M0 780H1920V1080H0Z','#c9603f');path('M0 780H1920V800H0Z','#ffe0b0');for(let j=0;j<2;j++)for(let i=0;i<9;i++)box(((i*300-dx*(1+j*.35))%2700+2700)%2700-360,870+j*110,170,14+j*6,'#ffd9b8',7);
  for(let i=0;i<7;i++){const k=frac(s.t*2.2+i/7);g.save();fade((1-k)*.7);dot(660-k*330,985-k*70-20*rand(i),20+34*k,'#ffcfa0');g.restore()}
  fRua(900,1000,1.5,v,{open:.4});
  // bảng số vòng
  const nh=frac(clamp(s.t/(vong+.35))*7),lat=n<7?smooth(nh/.16):1;at(330,330,-.03);box(-210,-190,430,400,'#0d052466',26);box(-220,-200,430,400,'#1c1259',26);box(-220,-200,430,84,'#f2478f',26);box(-220,-150,430,34,'#f2478f');text(-5,-158,'SỐ LƯỢT',48,{w:900});box(-120,-90,232,256,'#fff1cf',18);box(-120,34,232,6,'#c9b088');at(-4,38,0,1,max(.05,abs(cos((1-lat)*PI/2))));text(0,0,(vong+.35<s.t?'7+':String(n)),190,{c:'#1c1259',w:900});done();for(const d of[-1,1])box(d*150-22,196,40,360,'#3b249c');done();
  if(s.t>vong+.3)for(let i=0;i<40;i++){const h=s.t-vong-.3-rand(i)*.3;if(h>0)box(W*rand(i+4),-40+h*(420+300*rand(i+2)),18,28,['#ffd35c','#ff6f9f','#7df3ff','#fff'][i%4],4)}vignette(.25)},
'bo-cong-anh'(s){const thoi=s.on('như bồ công anh',2.4,1.5,x=>x),phu=s.on('phủ kín',1.6,.5,x=>smooth(x));bg('#0f5a7a','#4fb8a8','#ffe6a0');camera(lerp(900,960,s.p),540,lerp(1.1,.98,smooth(s.p)));g.save();fade(.75);stars({seed:41,n:120});g.restore();glow(1500,1000,900,'#fff0a0',.6);fNganHa(1300,240,520,{sq:.3,tilt:-.2,rot:s.t*.05,c:['#7ad8ff','#ffb0e0','#fff6c8'],key:'nh6'});
  // các thế giới kế bên nảy hoa theo lượt
  const TG=[[1010,420,84,'da',.1],[1420,590,120,'xop',.3],[1660,250,70,'bang',.42],[1190,820,96,'khi',.38],[760,190,54,'lava',.25],[1800,800,86,'da',.6],[470,160,44,'bang',.5],[1470,960,60,'xop',.72],[1500,90,40,'da',.8]];
  TG.forEach(([x,y,r,k,t0],i)=>{const h=clamp((thoi*.55+phu*.6-t0)/.22),b=8*sin(s.t+i);if(h>0)glow(x,y+b,r*2.6,'#ffe98a',.55*h);fHanhTinh(k,x,y+b,r,{atmo:null,seed:i+3});if(h>0){clip(()=>g.arc(x,y+b,r,0,TAU),()=>{g.save();fade(.85);blob(x,y+b-r*.95,r*1.05*h,'#4fd07a',{seed:i});g.restore()});for(let j=-1;j<2;j++){const a=-PI/2+j*.5,q=outBack(clamp(h*1.6-abs(j)*.4));if(q>0){at(x+cos(a)*r*.96,y+b+sin(a)*r*.96,a+PI/2,r/100);line(0,0,0,-90*q,'#2f9a5c',11);for(let p=0;p<12;p++){at(0,-92*q,p*TAU/12);oval(0,-26*q,9*q,24*q,p%2?'#ffc93d':'#ffe27a');done()}dot(0,-92*q,13*q,'#ff9a3d');done()}}}});
  // hạt nối các thế giới
  const di=(x0,y0,x1,y1,k,i)=>{if(k<=0||k>=1)return;const q=smooth(k),x=lerp(x0,x1,q),y=lerp(y0,y1,q)-120*sin(q*PI)+16*sin(s.t*3+i);fBongBay(x,y,1.25-.5*q,.35+.3*sin(s.t*2+i),min(1,k*8,(1-k)*8))};for(let i=0;i<26;i++){const q=TG[i%5],k=clamp((thoi*1.3-rand(i)*.55)/.62);di(430+100*rand(i+3),330+160*rand(i+5),q[0]+60*(rand(i+8)-.5),q[1]-q[2],k,i)}for(let i=0;i<22;i++){const a=TG[i%4],b=TG[4+i%5],k=clamp((phu*1.4-rand(i+30)*.5)/.8);di(a[0],a[1]-a[2]*1.7,b[0],b[1]-b[2],k,i+40)}
  // gió
  if(thoi>0&&thoi<1)for(let i=0;i<4;i++){const k=frac(s.t*.55+i*.25);g.save();fade(.6*sin(k*PI));fDay([0,1,2,3,4].map(j=>[-300+k*1500+j*110,360+i*70+22*sin(j*1.5+s.t*4)]),'#ffffff',7);g.restore()}
  // hành tinh nhà của bông hoa
  dot(330,1460,680,'#0f6a5a');dot(330,1468,664,'#1f9a72');clip(()=>g.arc(330,1468,664,0,TAU),()=>{dot(200,1400,620,'#37b57a');for(let i=0;i<9;i++)oval(-120+i*110,900+40*rand(i),40+30*rand(i+2),14,'#1f8a62')});fBoCongAnh(700,890,.5,clamp(thoi*1.4),{cao:300,ng:20*thoi});fBoCongAnh(110,900,.62,clamp(thoi*1.2-.1),{cao:360,ng:26*thoi});fBoCongAnh(400,850,1.28,clamp(thoi*1.15),{cao:380,ng:36*bump(thoi,0,.2,.7,1)});done();leafy(1900,1130,1.2,-.6,{a:'#0a4a4e',b:'#128f7a'});vignette(.2)},
'cua-nha'(s){const mo=s.on('không một vị khách',.8,.4,outBack),dong=s.on('Đến một mẩu',1,-1.6,inOut),m=mo-dong,rac=s.on('mẩu rác',3.2,.4,x=>x);bg('#070a2e','#13205e','#2a3f8f');stars({seed:50,n:200});nebula(['#1c3fa8','#3a2a8f'],{seed:9,a:.4});camera(lerp(900,980,s.p),lerp(560,530,s.p),lerp(1.2,1.02,smooth(s.p*1.2)));
  // con đường bậc đá trôi ra xa, không có ai
  for(let i=0;i<14;i++){const k=i/13,x=lerp(1060,1840,k),y=lerp(930,340,pow(k,.8)),w=lerp(210,12,k);oval(x,y+lerp(18,2,k),w,w*.24,'#0a1040');oval(x,y,w,w*.24,mix('#7a8fd8','#33479a',k))}spark(1850,320,14,'#fff');
  // nhà = Trái Đất
  const X=560,Y=590,R=330;glow(X,Y,560,'#4fb0ff',.35);earth(X,Y,R,{spin:.05+s.t*.006,ang:-.5});
  // mái ngói và ống khói, ăng-ten
  box(330,190,64,130,'#c9553f',6);box(320,180,84,26,'#8a2f3a',6);path('M150 380L560 130L970 380Q560 250 150 380Z','#8a2f3a');path('M150 366L560 116L970 366Q560 236 150 366Z','#e8604a');for(let i=0;i<7;i++)curve(250+i*92,330-abs(3-i)*-6-(3-abs(3-i))*32,290+i*92,350-(3-abs(3-i))*32,330+i*92,330-(3-abs(3-i))*32,'#b8403a',9);line(700,210,720,60,'#c9cfe8',10);at(720,58,.5*sin(s.t*1.1));for(let i=0;i<4;i++)line(-70+i*12,-i*22,70-i*12,-i*22,'#c9cfe8',7);done();
  // mặt: hai cửa sổ làm mắt
  for(const d of[-1,1]){box(X-170+d*92-62,Y-120,124,124,'#8a4a1c',14);box(X-170+d*92-50,Y-108,100,100,'#ffe9a0',8)}eyes(X-170,Y-58,35,{gap:5.25,look:[lerp(.9,-.2,.5+.5*sin(s.t*.9)),.1],mood:.6});mouth(X-170,Y+70,70,{smile:lerp(.3,-.5,smooth(s.p*1.3))});
  // cửa ra vào và đèn hiên
  const cx=790,cy=860;box(cx-116,cy-330,232,336,'#8a4a1c',14);clip(()=>g.rect(cx-96,cy-310,192,310),()=>{box(cx-96,cy-310,192,310,'#ffd98a');glow(cx,cy-140,190,'#fff6c8',.9);dom(cx+4,cy-150,.86,{look:[.8,-.1],mood:.6,smile:-.1,fly:.6,glow:.9})});g.save();g.translate(cx-96,0);g.scale(1-.82*clamp(m,0,1.05),1);box(0,cy-310,192,310,'#d9483f');box(20,cy-286,152,110,'#b8322f',8);box(20,cy-150,152,120,'#b8322f',8);dot(168,cy-150,11,'#ffd35c');g.restore();box(cx-170,cy,340,34,'#c9a27a',8);box(cx-130,cy+34,390,30,'#a8805a',8);
  if(m>.05){g.save();fade(.35*m);poly([[cx-90,cy],[cx+96,cy],[cx+560,cy+230],[cx+60,cy+230]],hgrad(cx,cx+520,'#ffe9a0',alpha('#ffe9a0',0)));g.restore()}at(cx+170,cy-300,.12*sin(s.t*1.7));line(-60,-64,6,-64,'#8a4a1c',12);line(0,-60,0,0,'#8a4a1c',8);path('M-40 0H40L26 70H-26Z','#ffd35c');glow(0,46,200,'#ffd35c',.6);done();
  at(cx+90,cy+20);path('M-120 6H130L170 44H-100Z','#19a08f');path('M-104 11H124L150 38H-86Z','#5fe0c0');done();
  // hòm thư rỗng
  line(1240,980,1240,800,'#8a4a1c',18);path('M1150 720Q1150 660 1210 660H1310Q1370 660 1370 720V806H1150Z','#f2478f');path('M1310 660Q1370 660 1370 720V806H1340V720Q1340 670 1290 660Z','#a92a78');oval(1200,738,40,58,'#2a0a3a');at(1150,800,-.9-.1*sin(s.t*2));box(-6,-4,92,12,'#ff8fbd',5);done();if(s.on('Không tín hiệu')>0){const k=s.on('Không tín hiệu',.7);for(let i=0;i<7;i++){const a=i*TAU/7;line(1200,738,1200+cos(a)*38*k,738+sin(a)*54*k,'#ffffffaa',2)}for(let j=1;j<4;j++){g.beginPath();g.ellipse(1200,738,11*j*k,16*j*k,0,0,TAU);pen('#ffffff88',2)}dot(1206,lerp(690,744+6*sin(s.t*2),k),9,'#1b0b3a')}
  // cọng cỏ khô lăn qua rồi đi mất
  if(rac>0){const x=lerp(2050,1080,smooth(rac*1.02)),y=930-60*abs(sin(rac*9));at(x,y,-rac*14);for(let i=0;i<11;i++){g.beginPath();g.ellipse(0,0,64,24+34*rand(i),i*.29,0,TAU);pen(i%2?'#d9a86a':'#a8743f',5)}done();softShadow(x,1000,60,10,.4)}
  done();vignette(.45)}
});
const ceilx=Math.ceil;

// ==== src/30-bua-trua.js
// ===== CHƯƠNG 2: BỮA TRƯA 1950 (ngọc, cam nắng), hồ sơ giấy (kem), nhà hát tắt đèn (đỏ rượu) =====
KZ.enter({'bua-trua':{type:'iris',x:960,y:560,len:.8},'dinh-chinh':{type:'push',dir:'up',len:.6},'ong-hart':{type:'wipe',dir:'left',len:.6}});
const FNG=[[560,0],[980,1],[1340,2],[1700,3]];
function fCanTin(s,o={}){const {dem=0,cuoi=0,buong=0,nhin=0,noi=0,ghe=0}=o;
  // tường, cửa sổ nhìn ra núi bàn miền sa mạc
  box(-300,-200,2600,1100,mix('#1fa39a','#123a6e',dem));for(let i=0;i<22;i++)box(-300+i*120,560,60,330,mix('#188b86','#0f2f5c',dem));box(-300,540,2600,22,'#fff1cf');
  for(const [x,w] of [[110,520],[700,520],[1290,520]]){box(x-22,60,w+44,430,'#fff1cf',14);clip(()=>g.rect(x,82,w,386),()=>{box(x,82,w,386,vgrad(82,468,mix('#59c9f0','#0b0a3a',dem),mix('#ffe2a0','#5b2aa0',dem)));if(dem<1)dot(x+390,170,44,alpha('#fff6c8',1-dem));if(dem>0){g.save();fade(dem);for(let i=0;i<40;i++)dot(x+rand(i+x)*w,90+rand(i*3+x)*300,1.5+3*rand(i),'#fff');if(x===700)fNganHa(960,250,250,{sq:.4,tilt:-.3,rot:s.t*.1});g.restore()}
      const m=mix('#f0803c','#3a1a6e',dem),m2=mix('#c9553a','#29115a',dem);path(`M${x-20} 480V350L${x+60} 330L${x+90} 270H${x+230}L${x+260} 350L${x+330} 380L${x+380} 320H${x+w+20}V480Z`,m);path(`M${x+170} 270H${x+230}L${x+260} 350L${x+330} 380V480H${x+190}Z`,m2);for(let i=0;i<5;i++){const cx2=x+60+i*100;line(cx2,470,cx2,430-10*(i%2),mix('#2f8a5a','#1a2f5a',dem),12)}});line(x+w/2,82,x+w/2,468,'#fff1cf',12);path(`M${x-34} 62H${x+w+34}L${x+w+20} 130Q${x+w*.75} 160 ${x+w/2} 128Q${x+w*.25} 160 ${x-20} 130Z`,mix('#ff8a4a','#8a2a6a',dem));}
  // quạt trần
  for(const x of [640,1310]){line(x,-60,x,28,'#fff1cf',10);const q=s.t*6;for(let i=0;i<4;i++){const c=cos(q+i*PI/2);box(min(x,x+c*150),24,abs(c)*150,14,'#8a4a1c',6)}dot(x,34,20,'#ffc93d')}}
function fBanAn(s,o={}){const y=880;box(-300,y,2600,400,'#c9443a');path(`M-300 ${y}H2300V${y+34}H-300Z`,'#fff1cf');for(let i=0;i<26;i++){path(`M${-300+i*100} ${y+34}h50v70h-50zM${-250+i*100} ${y+104}h50v70h-50z`,'#e8705a')}
  [560,980,1340,1700].forEach((x,i)=>{oval(x,y+16,124,22,'#0d052433');oval(x,y+6,120,24,'#e8f4ff');oval(x,y+2,92,16,'#c9dff5');[()=>{oval(x-20,y-10,56,26,'#c9702f');oval(x-24,y-16,48,18,'#f0a04a');oval(x+44,y-6,28,14,'#5fc46a')},()=>{for(let j=0;j<5;j++)curve(x-50+j*16,y-2,x-30+j*14,y-34,x+j*14,y-4,'#ffd35c',9);dot(x+14,y-20,14,'#c9443a')},()=>{path(`M${x-56} ${y}q56-70 112 0z`,'#f0c060');path(`M${x-60} ${y+2}h120v-12h-120z`,'#5fc46a')},()=>{oval(x,y-8,50,22,'#fff1cf');dot(x-12,y-14,15,'#ffc93d')}][i]()});
  for(const x of [770,1160,1520]){path(`M${x-26} ${y-86}H${x+26}L${x+20} ${y+4}H${x-20}Z`,'#dff6ffcc');path(`M${x-24} ${y-56}H${x+24}L${x+20} ${y+4}H${x-20}Z`,'#8fdcff')}}
KZ.film({
'bua-trua'(s){const v=s.on('ngồi ăn',.6,.2);camera(lerp(1040,960,smooth(s.p*1.3)),lerp(600,560,smooth(s.p*1.3)),lerp(1.32,1.0,smooth(s.p*1.3)));fCanTin(s);
  // ghế thứ năm bỏ trống
  fGhe(210,1075,.86,{bien:0,c:'#1fa39a',go:'#c9702f',sang:0});
  FNG.forEach(([x,i])=>{const an=(.5+.5*sin(s.t*2.6+i*1.7)),mm=an>.86;fNguoi(i,x,905,.95,{look:[i===0?.5:i===3?-.7:.4*sin(s.t*.7+i*2),.1],open:i===1||i===2?talk(s.t+i*3,sin(s.t*.8+i)>0?1:.1):mm?.35:0,smile:.6,rh:[lerp(150,52,an),lerp(-6,-188,an)],lh:[-126,-4],cam:()=>{at(0,-4,-.5+an*.5);line(0,20,0,-50,'#e8eefc',8);path('M-13-86h6v26h4v-26h6v26h4v-26h6v36q-4 12-13 12t-13-12z','#e8eefc');done()}})});
  fBanAn(s);tag(960,196,'KHOẢNG 1950',{p:s.on('một nghìn chín trăm',.5)*(s.t<s.d-.5?1:1),size:66,b:'#e8503a',pad:32});
  for(let i=0;i<4;i++)smoke([560,980,1340,1700][i],870,{n:4,h:130,w:14,c:'#ffffff',sp:.25,lean:20});done();lightShafts({n:4,a:.1,c:'#fff0b0',lean:420});motes(18,{c:'#fff6c8',a:.6});leafy(1905,1120,1,-.5);vignette(.25)},
'dau-ca-roi'(s){const hoi=s.on('thế mọi người',.8,.3,inOut),h=s.hit('thế mọi người'),cuoi=s.hit('cười ồ'),cu=cuoi>0,ro=s.on('ông đang nói về ai',.9,.3,inOut);
  camera(lerp(lerp(700,600,s.p),960,seg(cuoi,-.25,.5,inOut)),lerp(lerp(600,560,hoi),560,seg(cuoi,-.25,.5,inOut)),lerp(lerp(1.35,1.62,hoi),1.0,seg(cuoi,-.25,.5,inOut)));fCanTin(s,{dem:hoi});
  // đĩa bay lượn qua cửa sổ khi ai cũng hiểu ông nói ai
  if(ro>0){const x=lerp(-200,960,outCubic(ro)),y=250+20*sin(s.t*3);glow(x,y+20,190,'#8bffd6',.7);oval(x,y-26,58,52,'#c8fff0aa');at(x,y-14,0,.5);dot(0,0,40,'#7fd84a');eyes(0,-6,14,{gap:2.6,look:[.3,.4]});done();path(`M${x-150} ${y+6}Q${x} ${y-50} ${x+150} ${y+6}Q${x} ${y+70} ${x-150} ${y+6}Z`,'#8d7ae0');path(`M${x-150} ${y+4}Q${x} ${y-50} ${x+150} ${y+4}Q${x} ${y+24} ${x-150} ${y+4}Z`,'#c9b8ff');for(let i=0;i<5;i++)dot(x-90+i*45,y+22-abs(2-i)*7,9,(i+floor(s.t*6))%2?'#ffd35c':'#ff6f9f')}
  const lit=seg(h,.7,1.5);fGhe(210,1075,.86,{bien:0,c:'#1fa39a',go:'#c9702f',sang:lit});if(lit>0)fDen(210,-60,210,210*lit,.45*lit,'#fff0b8',1060);
  FNG.forEach(([x,i])=>{const fr=i===0,rung=cu?14*abs(sin(s.t*13+i))*exp(-max(0,cuoi-1.6)*.8):0;fNguoi(i,x,905-rung,.95,{nghieng:cu?(.05+.03*i)*sin(s.t*6+i)*exp(-max(0,cuoi-1.6)*.6):0,look:cu?(ro>.4?[(960-x)/600,-.9]:[-.4,0]):fr?[lerp(.4,-.1,hoi),lerp(.1,-.9,hoi)]:[(560-x)/700,.1],mood:!cu&&hoi>.2?.8:0,open:cu?.55+.45*abs(sin(s.t*8+i)):fr?(hoi>.1&&h<2?talk():0):0,smile:cu?1:.5,rh:fr?[lerp(60,150,hoi),lerp(-150,-255,hoi)]:cu?[90,-40-20*abs(sin(s.t*9+i))]:[130,-6],lh:cu&&i%2?[-60,-20]:[-126,-4],cam:fr?()=>{at(0,-4,lerp(-.3,.35,hoi));line(0,20,0,-50,'#e8eefc',8);path('M-13-86h6v26h4v-26h6v26h4v-26h6v36q-4 12-13 12t-13-12z','#e8eefc');done()}:0})});
  fBanAn(s);
  // cái thìa rơi leng keng
  if(h>.2&&h<1.6){const k=clamp((h-.2)/.35);at(1150,lerp(620,884,inCubic(k))-(k>=1?60*abs(sin((h-.55)*9))*exp(-(h-.55)*4):0),s.t*4*(k<1?1:.15));oval(0,-30,15,21,'#e8eefc');line(0,-10,0,50,'#e8eefc',8);done()}
  done();
  // bóng nói: chỉ một dấu hỏi giữa trời sao
  const b=bump(s.t,s.at('đâu cả rồi')-.3,s.at('đâu cả rồi')+.1,s.at('cười ồ')-.4,s.at('cười ồ')-.1);if(b>0){at(1310,300,0,outBack(b));oval(8,12,330,210,'#0d052455');oval(0,0,330,210,'#ffffff');path('M-220 120L-360 250L-120 180Z','#ffffff');clip(()=>g.ellipse(0,0,304,186,0,0,TAU),()=>{box(-330,-220,660,440,vgrad(-200,200,'#12073f','#5b2aa0'));for(let i=0;i<30;i++)dot(-300+600*rand(i),-180+360*rand(i+9),2+3*rand(i+4),'#fff');for(let i=0;i<3;i++)fHTnho([5,2,7][i],-180+i*180,30*sin(s.t*2+i*2),56,s.t*.4)});for(let i=0;i<3;i++)text(-180+i*180,30*sin(s.t*2+i*2),'?',84,{w:900,outline:12});done()}vignette(.25)},
'dinh-chinh'(s){const cat=s.at('giữa các vì sao')+.35,h=s.t-cat,mo=seg(s.t,.1,.9,outBack),dau=s.hit('đính chính'),con=s.on('không hẳn',.7,.1,outBack);bg('#e8503a','#ff8a4a','#ffc06a');
  // mặt bàn, bút, kẹp giấy
  for(let i=0;i<12;i++)box(-100,i*100,W+200,48,'#ffffff10');at(230,900,-.5);box(-20,-260,40,420,'#1fa39a',16);poly([[-20,160],[20,160],[0,220]],'#ffd0a1');done();oval(1740,900,120,40,'#8a2a2a55');dot(1740,860,96,'#fff1cf');dot(1740,860,76,'#7a3c1a');ring(1840,860,40,'#fff1cf',20,-1.3,1.3);
  camera(960,560,lerp(.96,1.06,s.p),-.015);
  // sách pop-up: trang trời đêm dựng đứng, trang đất nằm
  path('M190 1010L1730 1010L1560 640H360Z','#c9a26a');path('M200 990L1720 990L1552 640H368Z','#fff1cf');path('M330 980L1590 980L1490 690H430Z','#7fd0a0');for(let i=0;i<9;i++)path(`M${420+i*130} ${900-(i%3)*60}l26-60l26 60z`,'#4fae7c');
  g.save();g.translate(0,650);g.scale(1,mo);box(352,-560,1216,560,'#c9a26a',10);box(368,-552,1184,544,'#1b1464',8);for(let i=0;i<60;i++)dot(390+1140*rand(i),-540+500*rand(i+5),2+3*rand(i+2),'#fff1cf');for(let i=0;i<7;i++){const x=450+i*170,l=70+110*rand(i+3)+0,yy=-552+l+6*sin(s.t*1.6+i);line(x,-552,x,yy,'#fff1cf88',3);spark(x,yy,34+10*(i%2),i%2?'#ffd35c':'#ff9ad0',.1*sin(s.t*2+i))}at(1400,-370);dot(4,6,74,'#0d052455');dot(0,0,74,'#ff8a4a');dot(-8,-8,60,'#ffb06a');done();g.restore();
  // đĩa bay giấy treo dây, kéo cắt đứt
  const sw=.12*sin(s.t*2),roi=h>0?min(h*h*900,470):0,X=850+90*sin(s.t*1.1)*(h>0?exp(-h*3):1),Y=330+roi,nam=roi>=470;if(h<=0)line(X,110,X,Y-70,'#fff1cf',4);else line(X,110,X+30*sin(s.t*7)*exp(-h),190,'#fff1cf',4);
  if(mo>.7){at(X,Y,nam?.22:sw+(h>0?h*1.2:0)*0);path('M-190 14Q0-70 190 14Q0 90-190 14Z','#0d052444');path('M-190 0Q0-84 190 0Q0 76-190 0Z','#7a6cf0');path('M-190 0Q0-84 190 0Q0 26-190 0Z','#a99cff');path('M-80-34Q0-150 80-34Q0-10-80-34Z','#c8fff0');for(let i=0;i<5;i++)dot(-110+i*55,18-abs(2-i)*7,11,'#ffd35c');line(0,-108,0,-70,'#fff1cf',4);done()}puff(X,840,h-.72,{r:170,c:'#fff1cf'});
  const kk=bump(s.t,cat-.9,cat-.35,cat+.25,cat+.7);if(kk>0){const d=h<0?.42:.04;at(lerp(1500,X+30,kk),170,PI);for(const e of[-1,1]){at(0,0,e*d);poly([[0,-9*e],[-170,-3],[-170,3],[0,14*e]],'#dfe6ff');line(0,0,90,0,'#ff4f8f',20);ring(134,e*8,42,'#ff4f8f',20);done()}dot(0,0,11,'#8d95bd');done()}
  // Fermi bằng giấy bật dậy, nhìn đĩa bay, lắc đầu
  const fe=s.on('Theo lời kể lại',.6,.1,outBack);if(fe>0){at(640,905,0,1,max(.02,fe));path('M-150 16H150L120-26H-120Z','#c9a26a');fNguoi(0,0,0,.72,{look:[h>0?.6:.7+.3*sin(s.t*5),h>0?.5:-.9],mood:.5,open:h<0?talk()*.7:0,smile:h>0?.9:-.2,nghieng:h<0?.05*sin(s.t*5):0,rh:[h>0?120:170,h>0?-20:-230],lh:[-120,-8]});done()}
  // người xanh vẫn đứng nguyên, vẫy tay
  const qx=1290;at(qx,935,0,1.15,1.15*lerp(.02,1,seg(s.t,.5,1.1,outBack)));const nn=con>0?14*abs(sin(s.t*7)):0;g.translate(0,-nn);softShadow(0,6+nn,90,16,.3);path('M-60 0C-70-120-40-150 0-150C40-150 70-120 60 0Z','#5fb82f');path('M10-150C44-146 70-116 60 0H24C34-60 34-120 10-150Z','#45901f');limb(44,-110,con>.1?120:92,con>.1?-190+30*sin(s.t*12):-40,64,64,-1,'#5fb82f',20);limb(-44,-110,-90,-40,50,50,1,'#5fb82f',20);dot(0,-214,88,'#7fd84a');dot(-14,-226,66,'#a5ee6a');for(const d of[-1,1]){curve(d*30,-290,d*40,-340,d*66,-346,'#5fb82f',9);dot(d*66,-346,14,'#ffd35c')}eyes(0,-216,26,{gap:2.7,look:h>0&&!con?[-.9,.3]:[0,.1],mood:h>0&&con<.1?.8:0});mouth(0,-168,46,{smile:.8,open:con*.5});done();
  done();
  // con dấu ĐÍNH CHÍNH
  if(dau>-.35){const k=seg(dau,-.35,0,inCubic),dx=dau>1.1?0:0;if(dau>0)tag(1420,985,'ĐÍNH CHÍNH',{p:1,size:76,b:'#c22f3a',r:-.14,pad:30});const len=dau<0?lerp(-700,0,k):lerp(0,-900,smooth((dau-.18)/.5));if(len>-890){at(1420,945+len,-.14);box(-250,-70,500,90,'#5b1a2a',16);box(-250,-70,500,30,'#8a2f3f',14);box(-50,-240,100,180,'#c9702f',30);dot(0,-260,74,'#e8944a');dot(-18,-280,40,'#ffc07a');done()}shock(1420,985,dau,{r:420,c:'#fff1cf',w:30,dur:.5})}vignette(.25)},
'ong-hart'(s){const tat=s.on('không ở đây',3,-.1,x=>x),ket=s.on('không tồn tại',.5),nhay=s.hit('không tồn tại');bg('#2a0818','#5a0f2a','#8a1f2f');const zo=s.on('Mai-cồ Hát',2.6,.2,inOut);camera(lerp(960,1010,zo),lerp(540,580,zo),lerp(1,1.12,zo));
  // rèm sân khấu
  for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<5;i++){path(`M${i*74-20} -20H${i*74+70}Q${i*62+40} 500 ${i*50+20} 1100H${i*50-60}Q${i*62-30} 500 ${i*74-20} -20Z`,i%2?'#a81f3a':'#c93348')}g.restore()}for(let i=0;i<13;i++)path(`M${i*160-60} -20h160v120q-80 90-160 0z`,i%2?'#a81f3a':'#c93348');for(let i=0;i<13;i++)curve(i*160-60,104,i*160+20,196,i*160+100,104,'#ffc93d',9);
  // các thế giới có người, thắp như bóng đèn, tắt lần lượt
  const B=[[430,300,82,'nhot'],[640,440,64,'lava'],[800,250,72,'xop'],[1080,250,66,'bang'],[1260,430,84,'khi'],[1470,280,70,'da'],[620,640,52,'bang'],[1420,620,56,'rung'],[960,440,50,'da']];
  B.forEach(([x,y,r,k],i)=>{const on=tat*B.length>i+.5?0:1,sw=10*sin(s.t*1.3+i),fl=on&&tat*B.length>i?(sin(s.t*40)>0?1:.3):on;line(x,-20,x+sw,y-r,'#2a0818',5);box(x+sw-17,y-r-20,34,26,'#d98a1f',5);if(fl>0)glow(x+sw,y,r*2.4,'#ffe08a',.75*fl);if(fl>.5)fHanhTinh(k,x+sw,y,r,{mat:1,look:[(960-x)/700,.6],smile:.7,atmo:null,seed:i+3});else{fHanhTinh(k,x+sw,y,r,{atmo:null,seed:i+3});g.save();fade(.86);dot(x+sw,y,r+1,'#1a0512');g.restore();ring(x+sw,y,r,'#5a2a3a',4);for(const d of[-1,1])curve(x+sw+d*r*.3-r*.16,y,x+sw+d*r*.3,y+r*.12,x+sw+d*r*.3+r*.16,y,'#7a4a5a',5)}});
  // sàn, bàn công tắc và Hart
  path('M-20 850H1940V1100H-20Z','#3a0a1c');path('M-20 850H1940V872H-20Z','#ffc93d');for(let i=0;i<14;i++)line(960+(i-6.5)*130,872,960+(i-6.5)*260,1080,'#5a1428',5);
  const gat=frac(tat*B.length),kg=tat>0&&tat<1?bump(gat,.05,.35,.5,.95):0,hx=lerp(560,560,1);fDen(hx+100,-40,hx+120,330,.24,'#ffd9a0',980);
  fNguoi(0,hx,945,1.0,{D:{da:'#eab08a',toc:'#5a3a24',ao:'#3b4a7a',ca:'#ffc93d',k:'kinh'},look:[lerp(.8,.2,ket),lerp(-.6,.1,ket)],mood:-.4,open:talk()*(s.p<.95?.6:0),smile:.1,lh:[-126,-6],rh:[214,-120+70*kg]});
  path('M600 900H1010L1050 1100H560Z','#7a3a14');path('M600 900H1010L1018 940H592Z','#c9702f');box(584,884,444,30,'#ffc93d',10);for(let i=0;i<9;i++)dot(640+i*42,985,13,tat*9>i+.5?'#5a1420':'#8bff9a');at(782,884,lerp(-.35,.45,kg));box(-9,-62,18,70,'#dfe6ff',8);dot(0,-68,22,'#ff4f5e');done();
  // chỉ còn Trái Đất dưới đèn
  const e=smooth(ket);fDen(1380,-40,1380,lerp(150,230,e),.3+.4*e,'#fff0b8',930);fGhe(1690,985,.62,{bien:0,sang:0,c:'#7a1a3a',go:'#8a4a1c'});earth(1380,800+8*sin(s.t*2),118,{spin:.1,atmo:e>.1?'#6fd0ff':null});eyes(1384,784+8*sin(s.t*2),24,{gap:2.8,look:[-.6*sin(s.t*1.5),-.4],mood:.9});mouth(1384,846+8*sin(s.t*2),34,{smile:-.6});
  dim(.1*e,'#0a0210');
  // tấm bảng sập xuống: không thấy dấu chân thì gạch luôn người
  if(zo>0){const by=lerp(-420,395,outBack(clamp(zo*1.25)));for(const d of[-1,1])line(1090+d*300,-60,1090+d*300,by-150,'#d98a1f',9);box(748,by-172,700,364,'#0d0524aa',26);box(740,by-180,700,364,'#ffc93d',26);box(762,by-158,656,320,'#0f5a5a',16);const x1=930,x2=1260;for(let i=0;i<4;i++){at(x1-70+i*46,by+40-i*30+(i%2)*34,.5);oval(0,0,17,27,'#bff5e0');for(let j=0;j<3;j++)dot(-12+j*12,-34,6,'#bff5e0');done()}for(const e of[-1,1])box(1062,by-6+e*20,66,15,'#ffe08a',7);at(x2,by+16,.05*sin(s.t*2));path('M-70-20C-80-110 80-110 70-20C64 50 26 84 0 84C-26 84-64 50-70-20Z','#8fd62f');for(const e of[-1,1]){curve(e*24,-84,e*30,-112,e*52,-120,'#8fd62f',8);dot(e*52,-120,10,'#ffd35c');oval(e*28,-18,17,25,'#1c2a10',-e*.3)}mouth(0,36,30,{smile:-.4});done();const k1=s.on('Mai-cồ Hát',.35,-.55),k2=s.on('Mai-cồ Hát',.35,-.95);for(const [x,k] of [[x1,k1],[x2,k2]]){if(k>0){line(x-90,by-90,x-90+180*min(1,k*2),by-90+180*min(1,k*2),'#ff4f5e',22);if(k>.5)line(x+90,by-90,x+90-180*(k*2-1),by-90+180*(k*2-1),'#ff4f5e',22)}}}
  done();tag(300,170,'1975',{p:s.on('năm một nghìn',.5),size:88,b:'#1c0a2e',pad:36});vignette(.3,'#0a0210')}
});

// ==== src/40-dat-hiem.js
// ===== CHƯƠNG 3: LUẬT SƯ CẶP TÁP VÀ QUÝ BÀ ĐẤT HIẾM (lục bảo, vàng) =====
KZ.enter({'cap-tap':{type:'push',dir:'left',len:.6},'ba-hiem':{type:'iris',x:960,y:520,len:.8},'nhot-xanh':{type:'push',dir:'left',len:.6},'mot-lan':{type:'iris',x:960,y:760,len:.7},'doc-dac':{type:'flash',len:.4},'mot-ve':{type:'wipe',dir:'left',len:.6}});
// tế bào vẽ riêng cho phim này: màng hai lớp, nhân có hạt, bào quan trôi
function fTeBao(x,y,r,o={}){const {c='#ff8f5a',nuc='#7a2fb0',seed=1,phu=1}=o;blob(x,y,r*1.04,dark(c,.35),{seed,amp:.045,n:16});blob(x,y,r*.98,lite(c,.25),{seed,amp:.045,n:16});blob(x,y,r*.92,c,{seed,amp:.045,n:16});blob(x-r*.1,y-r*.12,r*.74,lite(c,.14),{seed:seed+3,amp:.05});for(let i=0;i<26*phu;i++){const a=rand(i+seed)*TAU+T*.08*(i%2?1:-1),q=r*(.5+.38*rand(i+9));dot(x+cos(a)*q,y+sin(a)*q,r*(.012+.02*rand(i+4)),i%3?dark(c,.2):'#fff1cf')}
  if(nuc){const X=x-r*.48,Y=y+r*.14;dot(X,Y,r*.29,dark(nuc,.3));dot(X-r*.01,Y-r*.01,r*.27,nuc);dot(X-r*.05,Y-r*.06,r*.13,lite(nuc,.3));for(let i=0;i<5;i++)dot(X+cos(i*1.26)*r*.19,Y+sin(i*1.26)*r*.19,r*.022,'#ffd0ff')}}
function fTiThe(x,y,s,rot,lua=0){at(x,y,rot,s);glow(0,0,190,'#ffd35c',.8*lua);box(-112,-62,224,130,'#8a1f4a',62);box(-108,-64,216,122,mix('#3fc0c9','#ff5a4a',lua),60);box(-92,-50,184,92,mix('#8be8ea','#ffb04a',lua),46);g.beginPath();g.moveTo(-84,-2);for(let i=1;i<=9;i++)g.lineTo(-84+i*18.6,i%2?-34:30);pen(mix('#1f8f9c','#d9303f',lua),11);done()}
// mặt nhớt xanh có tay
function fNhot(x,y,s,o={}){const {look=[0,.2],smile=.3,open=0,lh,rh,mood=.4,c='#8fd62f',seed=1}=o;at(x,y,0,s);softShadow(0,8,130,20,.35);const q=5*sin(T*3+seed);path(`M-130 6C-150-60-110-${150+q} -40-${166+q}C-20-${196+q} 30-${190+q} 50-${160+q}C120-${150-q} 150-60 130 6Q100 26 70 8Q40 30 6 10Q-30 30-64 8Q-100 26-130 6Z`,dark(c,.28));path(`M-122 0C-142-60-104-${142+q} -38-${158+q}C-18-${188+q} 26-${182+q} 44-${152+q}C100-${142-q} 118-70 106-10Q0 14-122 0Z`,c);oval(-60,-116,26,15,lite(c,.55),-.6);for(let i=0;i<5;i++)dot(-70+i*34,-30-22*(i%2),7+4*(i%3),dark(c,.18));eyes(4,-86,23,{gap:2.7,look,mood,bc:dark(c,.6)});mouth(4,-40,36,{smile,open,c:'#2f5a0a'});if(lh){limb(-100,-60,lh[0],lh[1],52,52,1,dark(c,.12),19);dot(lh[0],lh[1],15,c)}if(rh){limb(96,-60,rh[0],rh[1],52,52,-1,dark(c,.12),19);dot(rh[0],rh[1],15,c)}done()}
// tờ vé số
function fVe(x,y,s,rot,o={}){at(x,y,rot,s);box(-184,-104,376,216,'#0d052444',14);box(-190,-110,380,220,'#fff1cf',14);box(-190,-110,380,54,o.c||'#e8503a',14);box(-190,-76,380,20,o.c||'#e8503a');for(let i=0;i<9;i++)dot(-190,-88+i*22,7,o.nen||'#6a2fa8');for(let i=0;i<9;i++)dot(190,-88+i*22,7,o.nen||'#6a2fa8');if(o.ve)o.ve();else{for(let i=0;i<6;i++)box(-150+i*52,-20,40,58,'#ffd98a',8);for(let i=0;i<6;i++)dot(-130+i*52,8,12,'#d98a1f')}done()}
KZ.film({
'cap-tap'(s){const mo=s.on('há miệng',.7,.15,outBack),h=s.hit('há miệng'),n=s.t-.35,nh=n>0?exp(-n*3)*abs(sin(n*8)):0,z=s.on('lần lượt',1.8,-.1,inOut);
  const go=[.15,.62,1.02].map(x=>s.hit('Luật sư')-x),gk=go.reduce((a,x)=>a+(x>0&&x<.4?exp(-x*9)*sin(x*40):0),0),vao=seg(s.t,0,.5),kh=s.on('Luật sư',.8,.45,inOut);camera(lerp(lerp(960,1000,kh),960,z),lerp(lerp(760,620,kh),590,z),lerp(lerp(lerp(1.05,1.0,vao),1.5,kh*(1-mo)),1.42,z));fToa({look:[0,.1],cuoi:-.1,nhay:n>0?exp(-n*2.4):0});
  fIm(1690,1010,.86,{look:[-.8,.1]});fBanTinh(290,1010,.62,{look:[.8,.1],mood:-.6,smile:-.3,lh:[-60,-250],rh:[60,-230],chay:.3});
  path('M520 930H1400L1460 1140H460Z','#8a2470');path('M520 930H1400L1406 974H514Z','#ff7fb0');box(480,900,960,40,'#ffc93d',14);box(480,900,960,12,'#ffe9a0',8);
  const y=lerp(-320,902,seg(s.t,-.1,.35,inCubic))-70*nh;fCapTap(960,y,1.02,{mo:mo*(1+.04*sin(s.t*5)),look:[lerp(-.6,0,mo),lerp(0,.6,mo)],rot:.03*sin(s.t*2.2)+.09*gk,lh:[lerp(-330,-360,mo),lerp(-200,-330,mo)+14*sin(s.t*3)],rh:[lerp(330,360,mo),lerp(-200,-330,mo)+14*sin(s.t*3+1)],chan:1});puff(960,905,s.t-.35,{r:300,n:11,c:'#ffd9f0'});
  // giấy tờ trên bàn bật tung khi cặp rơi xuống; có thứ gì đó gõ từ trong ra
  if(n>0&&n<2.4)for(let i=0;i<14;i++){const a=(i/13-.5)*2.6,u=n*(.7+.5*rand(i)),X=960+sin(a)*620*u,Y=880-900*u*(.7+.5*rand(i+4))+620*u*u;at(X,Y,a+s.t*(3+3*rand(i))*(i%2?1:-1));box(-44,-56,88,112,i%3?'#fff6e0':'#ffe0a0',6);for(let j=0;j<4;j++)box(-30,-38+j*20,60-14*(j%2),7,'#d9b98a');done()}
  go.forEach((x,i)=>{if(x>0&&x<.55){const X=960+[-120,130,0][i],Y=[800,760,830][i],k=x/.55;g.save();fade(1-k);for(let j=0;j<8;j++){const a=j*PI/4+.3;line(X+cos(a)*(40+90*k),Y+sin(a)*(40+90*k),X+cos(a)*(80+130*k),Y+sin(a)*(80+130*k),'#fff6c8',11)}blob(X,Y,54*(1-k),'#ff9ac8',{seed:i});g.restore()}});
  // bóng dáng nhân chứng nhảy ra theo cung
  const N=['gang','mu','xuctu','matna','nhan'];if(h>.4)N.forEach((k,i)=>{const u=(h-.45-i*.34)/1.15;if(u<=0||u>=1)return;const d=[-1,1,-.75,.8,-1.3][i],X=960+d*760*u,Y=700-1080*u+980*u*u;at(X,Y,d*u*2.2,(.9+.8*u));if(k==='gang')fGang(0,0,1,.8);else if(k==='mu'){dot(0,0,84,'#fff');dot(8,2,62,'#ffb27d');ring(8,2,66,'#ff9a4a',12);eyes(14,0,13,{gap:3})}else if(k==='xuctu'){for(let j=0;j<18;j++){const q=quad([-80,90],[70,60],[10,-110],j/17);dot(q[0],q[1],38*(1-j/17*.7),'#a56bff')}for(let j=2;j<16;j+=3){const q=quad([-80,90],[70,60],[10,-110],j/17);dot(q[0]+8,q[1]+6,10*(1-j/22),'#ffc4e8')}}else if(k==='matna'){path('M-90-60Q0-100 90-60Q100 50 0 100Q-100 50-90-60Z','#ff4f8f');for(const e of[-1,1])oval(e*38,-10,24,15,'#2a0a3a',e*.2);curve(-36,40,0,66,36,40,'#2a0a3a',10)}else{path('M-60 30L0 100L60 30L36-10H-36Z','#8bffd6');path('M-60 30L0 100L-16 30L-36-10Z','#d8fff0');ring(0,40,0,'#fff')}done()});
  if(mo>.5)motes(24,{c:'#a8ffd0',x0:560,w:800,y0:200,h:600,dy:-.12,a:.9,r:8});done();fDauKhan({len:-50});vignette(.3)},
'ba-hiem'(s){const noi=s.on('Bà nói',.4),mot=s.on('chỉ có một',.5,.15,outBack),h=s.hit('Đất Hiếm');bg('#053a34','#0b6a55','#0f8a68');
  // phòng trưng bày: rèm nhung, tủ kính, bục
  for(let i=0;i<16;i++){const x=i*130-40;path(`M${x} -20H${x+130}Q${x+110+14*sin(s.t*.8+i)} 500 ${x+130} 900H${x}Q${x+26+14*sin(s.t*.8+i)} 500 ${x} -20Z`,i%2?'#0c5a4b':'#0f6e59')}for(let i=0;i<9;i++){path(`M${i*240-80} -20h240v80q-120 130-240 0z`,'#0a4a3e');curve(i*240-80,62,i*240+40,190,i*240+160,62,'#ffd35c',10);line(i*240-80,60,i*240-80,150,'#ffd35c',8);dot(i*240-80,156,13,'#ffd35c')}
  camera(lerp(960,980,s.p),lerp(lerp(600,540,smooth(s.t/2.2)),610,noi*(1-mot)),lerp(lerp(1.28,1.04,smooth(s.t/2.4)),1.42,s.on('Bà nói',.9,.1,inOut)*(1-mot)*(1-s.on('tìm không ra',.6,.5,inOut)))+.05*mot);for(const [x,a] of [[560,.3],[1360,.3],[960,.22]])fDen(960+(x-960)*1.6,-200,960,360,a+.08*sin(s.t*3+x),'#fff6c8',960);
  path('M-100 900H2020V1300H-100Z','#063a33');path('M-100 900H2020V916H-100Z','#ffd35c');for(let i=0;i<16;i++)line(960+(i-7.5)*140,916,960+(i-7.5)*330,1180,'#0c5a4b',5);
  // tủ kính trống hai bên: chẳng có món thứ hai
  for(const d of[-1,1]){const x=960+d*690;box(x-130,780,260,240,'#0a4a3e',10);box(x-146,760,292,34,'#ffd35c',8);g.save();fade(.24);box(x-120,480,240,280,'#c8fff0',12);g.restore();g.beginPath();g.roundRect(x-120,480,240,280,12);pen('#c8fff0',6);path(`M${x-90} 740Q${x} 690 ${x+90} 740Z`,'#c22a6a');dot(x,722,8,'#ffd35c');line(x-80,520,x-20,500,'#ffffffaa',7)}
  // hai kẻ đi tìm chiếu đèn pin vào tủ rỗng
  const tim=s.on('tìm không ra',.6,.3);if(tim>0)for(const d of[-1,1]){const x=960+d*690,lx=x+60*sin(s.t*3+d);g.save();fade(.5*tim);poly([[960+d*380,1090],[lx-90,520],[lx+90,520]],'#fff6c8');g.restore()}
  const nay=8*sin(s.t*2.2);path('M700 1080L740 880H1180L1220 1080Z','#0a4a3e');path('M740 880H1180L1186 916H734Z','#18a07a');oval(960,880,250,44,'#ffd35c');oval(960,872,236,36,'#c22a6a');oval(960,866,210,26,'#e84a8a');
  fBaHiem(960,590+nay,1.12,{look:mot>.3?[0,.1]:[.5*sin(s.t*1.1),0],kinhLen:-1.05*mot,open:noi>.2?talk():0,rh:mot>.2?[250,-250]:[330,-70+30*sin(s.t*2)],lh:noi>.3?[-300,-30+20*sin(s.t*3)]:[-320,70]});
  if(mot>0){const X=960+250*1.12,Y=590+nay-250*1.12;at(X,Y-34);box(-13,-66*mot,26,70*mot,'#13806a',13);done()}
  // chớp đèn máy ảnh
  for(let i=0;i<8;i++){const u=frac(s.t*.9+rand(i)),X=80+i*250,Y=1000-60*rand(i+3);path(`M${X-70} 1200V${Y+40}Q${X} ${Y-30} ${X+70} ${Y+40}V1200Z`,'#032a26');if(u<.12){glow(X,Y-20,300,'#ffffff',.9*(1-u/.12));spark(X,Y-20,70*(1-u/.12),'#ffffff',i)}}
  for(let i=0;i<10;i++){const a=i*.63+s.t*.3,q=390+50*rand(i);spark(960+cos(a)*q*1.1,560+sin(a)*q*.8,18*(.5+.5*sin(s.t*4+i*2)),'#fff6c8')}
  if(tim>.6)for(const d of[-1,1]){const x=960+d*690;at(x,640,0,outBack(seg(tim,.6,1))*.3+.7);dot(0,0,84,'#c22a6a');ring(0,0,84,'#ffd35c',8);text(0,0,'0',120,{c:'#ffffff',w:900});done()}done();
  tag(340,170,'QUÝ BÀ ĐẤT HIẾM',{p:seg(h,-.1,.4)*s.off('Bà nói',.3),size:58,b:'#c22a6a',pad:32});vignette(.35,'#021f1c')},
'nhot-xanh'(s){const xuong=s.on('trong đá gần',1.8,.1,inOut),lon=smooth((s.t+.8)/(s.d*.6)),cy=lerp(520,985,xuong);camera(960,cy,lerp(1.02,1.16,xuong));
  bg('#ffb35a');box(-400,-400,2800,1200,vgrad(-60,720,'#e8703f','#ffb35a','#ffe49a'));moon(1450,250,215,{c:'#ffe3c0'});sun(420,260,74,{halo:2.4});clouds(5,{c:'#ffd9a8',y0:90,y1:330,a:.75,s:.9});
  // núi lửa xa và chớp
  path('M-60 700L230 330L300 330L560 700Z','#a8435a');path('M270 330H300L560 700H380Z','#8a2f50');path('M222 340Q262 322 306 340L296 380Q276 360 262 420Q250 360 236 372Z','#ffcf4a');smoke(262,326,{n:12,h:330,w:56,c:'#c9606a',lean:-120});hills(690,'#8a2f50',{amp:26,seed:4,base:760});
  water(690,'#19a89a',{amp:7,h:2200});water(760,'#128f8c',{amp:9,h:2200});
  // dưới nước: tia sáng, đáy cát
  g.save();g.translate(0,860);lightShafts({n:7,c:'#c8ffd8',a:.2,h:1000});g.restore();path('M-300 1330Q300 1250 960 1300Q1500 1340 2300 1260V2200H-300Z','#c9a04a');path('M-300 1370Q300 1300 960 1350Q1500 1390 2300 1310V2200H-300Z','#a87a3a');
  // gò stromatolite: lớn dần từng lớp
  const G=[[250,1360,190,640],[640,1390,150,500],[1010,1370,230,800],[1420,1390,170,560],[1740,1360,200,730],[830,1430,110,250],[1230,1440,120,270]];G.forEach(([x,y,w,h],i)=>{const n=9,hh=h*(.35+.65*lon);for(let j=0;j<n;j++){const k=j/n,l=clamp(lon*n*1.25-j*.9);if(l<=0&&j>2)continue;const yy=y-hh*k,ww=w*(1-.36*k*k);path(`M${x-ww} ${yy}Q${x-ww*1.12} ${yy-hh/n*1.5} ${x} ${yy-hh/n*1.9}Q${x+ww*1.12} ${yy-hh/n*1.5} ${x+ww} ${yy}Q${x} ${yy+26} ${x-ww} ${yy}Z`,['#8a5a3a','#b87f4a','#d9a45e','#7a6a3a'][(j+i)%4]);curve(x-ww*.9,yy-hh/n*.9,x,yy-hh/n*1.9,x+ww*.5,yy-hh/n*1.3,'#f0cf8a88',6)}
    const top=y-hh*(1)-0;for(let j=0;j<7;j++){const a=PI+(j+.5)*PI/7;blob(x+cos(a)*w*.62,top+sin(a)*20+14,w*.17,j%2?'#5fc43a':'#8be04a',{seed:i*7+j,amp:.12})}});
  water(764,'#19c3b0',{amp:9,h:2200,a:.22});
  // vi khuẩn có mặt, bơi khi máy lặn xuống
  if(xuong>0)for(let i=0;i<9;i++){const k=outBack(clamp(xuong*2-.2-i*.1)),x=180+i*205+40*sin(s.t*.9+i*2),y=830+((i*137)%330)+30*sin(s.t*1.4+i);if(k>0)bacteria(x,y,(.85+.4*(i%3===1))*k,{c:['#8be04a','#2fd0a0','#ffd35c'][i%3],seed:i*2,rot:.3*sin(s.t*.7+i),len:46,mood:0,open:.25+.2*sin(s.t*5+i)})}
  g.save();g.translate(0,0);for(let i=0;i<26;i++){const k=frac(rand(i)+s.t*.12*(.5+rand(i+3))),x=2000*rand(i+7)-40,y=1440-k*640;g.save();fade(.6*sin(k*PI));ring(x,y,6+12*rand(i+2),'#e8fff0',3.5);g.restore()}g.restore();done();
  tag(420,150,'≈ 3,5 tỉ năm trước',{p:s.on('gần ba tỉ rưỡi',.5)*(1-seg(xuong,.7,1)),size:64,b:'#0c5a4b',pad:32});if(xuong>.5){leafy(30,1120,.9,.5,{a:'#0a4a4e',b:'#0f7a5c'});}vignette(.25,'#02302c')},
'mot-lan'(s){const nuot=seg(s.t,.35,1.75,inOut),chay=s.on('thứ làm nên',.8,-.15),W4=['cây','nấm','con mực','và bạn'],gom=s.on('chỉ nảy ra',.8,.1,inOut),mot=s.on('đúng một lần',.5,.05,outBack);bg('#04303f','#0d6a6c','#7ac08a');glow(960,560,900,'#8fffd0',.4);
  for(let i=0;i<18;i++){const x=W*frac(rand(i)+s.t*.008*(i%2?1:-1)),y=H*rand(i+20)+20*sin(s.t*.6+i);g.save();fade(.32);blob(x,y,40+70*rand(i+5),i%2?'#19a090':'#0a4a6a',{seed:i});g.restore()}for(let i=0;i<8;i++){const x=(rand(i+40)*2200+s.t*24)%2200-140,y=H*rand(i+44);bacteria(x,y,.42,{c:'#5fd0b0',seed:i,face:false,rot:.4*sin(i)})}
  const cx=960,cy=lerp(560,640,s.on('thứ làm nên',.8)),R=lerp(330,270,s.on('thứ làm nên',.8))*(1+.05*chay*sin(s.t*7)+.08*mot*exp(-max(0,s.hit('đúng một lần'))*3));
  // cành đời: mỗi cành mọc ra khi gọi tên
  const D=[[330,330],[660,190],[1270,190],[1600,330]];D.forEach(([x,y],i)=>{const k=s.on(W4[i],.55,.25,outCubic);if(k<=0)return;const a=[cx+(x-cx)*.3,cy-R*.6],m=[lerp(cx,x,.45)+(i<2?-60:60),lerp(cy,y,.35)],pts=[];for(let j=0;j<=16;j++)pts.push(quad(a,m,[x,y+90],j/16*k));smoothPts(pts,false);pen('#7a1f5a',46);smoothPts(pts,false);pen('#ffb04a',32);smoothPts(pts,false);pen('#ffe08a',9);
    const q=outBack(clamp((s.hit(W4[i])+.05)/.45)),bb=8*sin(s.t*2+i);if(q>0){dot(x,y+bb+4,158*q,'#3a0f4e');dot(x,y+bb,152*q,['#7fdcf0','#ffd35c','#4a6cf0','#ff9ac0'][i]);clip(()=>g.arc(x,y+bb,146*q,0,TAU),()=>{at(x,y+bb,0,q);if(i===0){box(-160,60,320,120,'#3fae5c');tree(0,96,.78,{seed:2})}else if(i===1){box(-160,76,320,90,'#8a5a2a');for(const [a1,b1,c1] of [[-62,90,.62],[60,92,.74],[0,100,1.1]]){at(a1,b1,.04*sin(s.t*2+a1),c1);path('M-24 0Q-14-60-20-96H20Q14-60 24 0Z','#fff1cf');path('M-84-84C-84-170 84-170 84-84Q0-60-84-84Z','#e8403f');for(let j=0;j<4;j++)dot(-46+j*30,-104-22*(j%2),10,'#fff');eyes(0,-48,9,{gap:3});done()}}
        else if(i===2){for(let j=0;j<9;j++)ring(-130+rand(j)*260,-120+rand(j+4)*240,8+9*rand(j),'#ffffff88',3);at(0,-6,.12*sin(s.t*2),.86);for(let j=0;j<6;j++)fDay([[-46+j*18,30],[-60+j*24+10*sin(s.t*4+j),84],[-66+j*26+16*sin(s.t*4+j+1),136]],'#e85a7a',15);path('M-62 40C-76-60-40-140 0-168C40-140 76-60 62 40Q0 62-62 40Z','#ff7a8f');path('M-38-116L-96-66L-54-60ZM38-116L96-66L54-60Z','#e85a7a');eyes(0,0,22,{gap:2.7,look:[.2,.1]});done()}
        else{folk(0,0,226,1.12,{look:[-.4,.3],open:talk()*.5,smile:.9,rh:[104,-66+12*sin(s.t*8)]})}done()});ring(x,y+bb,152*q,'#fff1cf',9)}});
  fTeBao(cx,cy,R,{c:'#ff8f5a',seed:2});
  // hạt đậu nhỏ bị nuốt rồi cháy sáng như bếp lò
  const mx=lerp(1700,cx+R*.12,nuot),my=lerp(300,cy+R*.42,nuot);if(nuot<.98&&nuot>.45)glow(mx,my,R*.7,'#ffd9b0',.5);fTiThe(mx,my,lerp(1,.92,nuot),lerp(1.2,.25,nuot)+.05*sin(s.t*3),chay);if(chay>.4)for(let i=0;i<3;i++)fTiThe(cx+[.56,.66,-.12][i]*R,cy+[-.3,.18,.74][i]*R,.4*outBack((chay-.4)*2-i*.2),i*1.3,1);
  eyes(cx-R*.05,cy-R*.52,R*.1,{gap:3,look:nuot<1?[.9,-.4]:[0,-.6],mood:nuot<1?.3:0});mouth(cx-R*.05,cy-R*.27,R*.24,{smile:.7,open:nuot<.95?.2+.8*nuot:chay*.2});
  if(nuot<1&&nuot>.1){for(const d of[-1,1])curve(cx+R*.7,cy+d*R*.5,lerp(cx+R*1.2,mx,.6),my+d*150,mx+20,my+d*lerp(150,70,nuot),dark('#ff8f5a',.1),46*sin(nuot*PI))}shock(cx,cy,s.hit('thứ làm nên')-.3,{r:760,c:'#ffe08a',w:36});if(mot>0){rays(cx,cy,{n:16,r:1300,c:'#fff0a0',a:.16*mot});tag(960,980,'1 LẦN',{p:mot,size:92,b:'#1c0a4e',pad:44})}vignette(.35,'#02202c')},
'doc-dac'(s){const ra=s.hit('bốn tỉ năm'),tran=s.on('đầy nhớt xanh',1,.5,inOut),thu=s.on('mà chẳng có',.9,.3,inOut);bg('#ffcf3a','#ff9a3a','#ff6a5a');rays(960,420,{n:20,c:'#fff',a:.2});for(let i=0;i<11;i++){path(`M${i*190-60} -20h190v110q-95 90-190 0z`,i%2?'#e8407a':'#fff1cf')}for(let i=0;i<24;i++)dot(20+i*82,28,12,(i+floor(s.t*5))%2?'#fff6c8':'#ff8a3d');
  camera(lerp(960,1000,thu),lerp(540,620,thu),lerp(1,1.12,thu));path('M-200 900H2200V1300H-200Z','#a82f6a');box(-200,890,2400,22,'#ffe9a0');
  // lồng quay số
  g.save();fade(1);g.translate(-760*thu,0);const q=s.t*2.6*(1-.6*seg(ra,-.4,.5));path('M560 930L700 470H740L640 930ZM1240 930L1100 470H1060L1160 930Z','#7a1f5a');box(500,900,800,50,'#5b1a52',14);dot(900,470,318,'#7a1f5a');dot(900,470,304,'#fff6e044');dot(900,470,300,'#5a2a9a');for(let i=0;i<14;i++){const a=q*(i%2?1:-1)*.8+i*1.7,R=80+190*rand(i+3),x=900+cos(a)*R,y=470+sin(a)*R*.95+20*sin(s.t*9+i);fHTnho(i===5?5:i%3?7:[0,1,3,8][i%4],x,y,50,a*2)}
  for(let i=0;i<8;i++){const a=q*.5+i*PI/8;g.beginPath();g.ellipse(900,470,abs(cos(a))*300,300,0,0,TAU);pen('#ffd35c',8)}ring(900,470,302,'#ffc93d',22);ring(900,470,310,'#ffe9a0',6);line(1202,470,1300,470,'#d98a1f',24);const tq=q*1.5;line(1300,470,1300+cos(tq)*20,470+sin(tq)*110,'#d98a1f',22);dot(1300+cos(tq)*20,470+sin(tq)*110,28,'#e8407a');path('M800 760H1000L1040 880H760Z','#d98a1f');box(830,770,140,90,'#5b1a52',12);
  // viên trúng: Trái Đất
  if(ra>-.3&&tran<1){const u=clamp((ra+.3)/.6),x=lerp(900,1500,outCubic(u)),y=lerp(800,640,outCubic(u))-240*sin(u*PI);earth(x,y,lerp(50,190,u),{spin:.1});if(u>.8){eyes(x+8,y-24,34,{gap:3,look:[-.3,.2],mood:.5});mouth(x+8,y+54,54,{open:.8,smile:1})}for(let i=0;i<46;i++){const h=ra-.2-rand(i)*.3;if(h>0){const a=-PI/2+(rand(i+5)-.5)*2.4,v2=500+700*rand(i+8);at(1500+cos(a)*v2*h,560+sin(a)*v2*h+620*h*h,h*8*(i%2?1:-1));box(-9,-15,18,30,['#e8407a','#19c3c0','#fff','#7a3bd8'][i%4],4);done()}}}g.restore();
  // nhớt xanh tràn sân khấu
  if(tran>0){const yy=lerp(1300,800,tran);for(let r=0;r<2;r++)for(let i=0;i<11;i++){const x=i*200+r*100-60,jy=26*abs(sin(s.t*4+i*1.3+r));if(thu>.1&&r===1&&i>=3&&i<=6)continue;fNhot(x,yy+r*150-jy+90*(1-outBack(clamp(tran*1.8-rand(i+r)*.6))),.92+.3*rand(i+r*20),{seed:i+r*9,c:['#8fd62f','#5fc46a','#b8e03a'][(i+r)%3],look:thu>.3?[(1000-x)/800,.3]:[.5*sin(s.t+i),-.2],smile:.2,mood:.2})}}
  if(thu>0){const x=1000,y=lerp(1500,930,outBack(thu)),nh=sin(s.t*9);box(x-330,y-30,660,50,'#7a3a14',12);path(`M${x-300} ${y+20}h40v300h-40zM${x+260} ${y+20}h40v300h-40z`,'#5a2a0c');fNhot(x+40,y-28,2.15,{seed:33,look:[-.35,.75],mood:.9,smile:-.3,open:.25+.15*nh,rh:[82+3*nh,-44],lh:[-92,-14]});at(x+48+104+5*nh,y-28-40*2.15,PI/2+.08*nh);box(-14,-150,28,220,'#ffc93d',6);box(-14,-150,10,220,'#ffe9a0',5);poly([[-14,-150],[14,-150],[0,-190]],'#ffd0a1');poly([[-5,-176],[5,-176],[0,-190]],'#1c1259');box(-15,62,30,34,'#ff7fb0',8);done();at(x-190,y-56,-.12);box(-130,-80,260,150,'#c9b8a0',8);box(-134,-88,260,150,'#fffaf0',8);path('M-134-86L-4 14L126-86','#d9c8b0',7);dot(-4,8,20,'#e8407a');done()}
  done();vignette(.22,'#5a0f2a')},
'mot-ve'(s){const gio=s.on('đúng một hành tinh',.7,.3,outBack),lui=s.on('sao biết',2,.4,inOut);bg('#063a4a','#0f6a6a');
  // tường vé úp kín: chưa ai lật
  const z=lerp(1.15,.62,lui);camera(960,lerp(560,430,lui),z);const L=layer('ve-up',400,260,()=>{g.translate(200,130);box(-184,-104,376,216,'#02202c66',14);box(-190,-110,380,220,'#22a08f',14);box(-176,-96,352,192,'#178a80',10);for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2)spark(-154+i*44,-72+j*48,13,'#5fcdb8');dot(0,0,46,'#0b5a5e')});
  for(let r=-3;r<6;r++)for(let i=-3;i<8;i++){const x=i*410+(r%2?205:0)-80,y=r*250-20,l=.025*sin(s.t*1.6+i*1.3+r*2),ng=(i*7+r*3)%11===0?abs(sin(s.t*2.2+i)):0;at(x,y-14*ng,l,1);g.drawImage(L,-200,-130);text(0,3,'?',62,{c:'#c8fff0',w:900,qa:false});done()}
  done();fDen(420,-60,560,420,.22);fDen(1500,-60,1360,420,.16);
  // bàn tính giơ tấm vé duy nhất đã lật
  const X=lerp(560,520,lui),S=lerp(1.32,1.06,lui),Y=1130,phan=s.hit('phản đối'),dap=phan>0&&phan<.5?sin(phan/.5*PI):0,R=[lerp(300,335,gio),lerp(-200,-560,gio)-20*dap+8*sin(s.t*2)];
  fBanTinh(X,Y-40*dap,S,{chay:.4+.6*s.on('Cầm một',1.5)*(.5+.5*sin(s.t*3)),look:gio>.4?(lui>.4?[.6*sin(s.t*2),-.5]:[.8,-.7]):[.2,0],mood:lui>.3?.7:-.8,open:talk()*(s.p<.9?.7:0),smile:lui>.3?-.4:.1,rh:R,lh:lui>.3?[-120,-470]:[-300,-200+18*sin(s.t*6)]});
  if(gio>.02){const vx=X+R[0]*S+150*gio,vy=Y-40*dap+R[1]*S-60;glow(vx,vy,420,'#fff0a0',.5);fVe(vx,vy,lerp(.2,1.45,gio)*lerp(1,.86,lui),.08*sin(s.t*1.8)+.06,{c:'#1fa36a',nen:'#178a80',ve(){earth(-92,16,68,{spin:.1,atmo:null});eyes(-90,6,12,{gap:3});mouth(-90,36,20,{});text(66,-82,'VÉ SỐ 1',30,{w:900});for(let i=0;i<3;i++)spark(10+i*58,24,24,'#ffc93d',s.t*.6+i);box(-12,62,164,15,'#e0c890',7)}});fTay(X+R[0]*S+6,vy+60*S*.8,28*S,'#fff3dc')}
  if(lui>.5){const k=outBack((lui-.5)*2);tag(1400,850,'dễ?  khó?',{p:k,size:84,b:'#e8503a',pad:40})}vignette(.35)}
});

// ==== src/50-nhan-chung.js
// ===== Nhân chứng 2, 3, 5 và nhân chứng cuối: cảnh ra mắt (phần còn lại của các chương làm ở lô 2) =====
KZ.enter({'bo-loc':{type:'flash',len:.5,c:'#ffb04a'},'shipper':{type:'wipe',dir:'left',len:.5},'bach-tuoc':{type:'iris',x:960,y:420,len:.8},'chao-nghe':{type:'wipe',dir:'right',len:.6}});
// sân vận động đỏ cam giữa vũ trụ
function fSan(o={}){const {song=1}=o;bg('#4a0a2a','#a5172f','#ff7a2a');stars({seed:60,n:70,a:.6});for(let r=0;r<5;r++){const y=250+r*74;path(`M-100 ${y+20}Q960 ${y+110} 2020 ${y+20}V${y+120}Q960 ${y+210}-100 ${y+120}Z`,r%2?'#7a1230':'#92183a');for(let i=0;i<30;i++){const x=-40+i*69+(r%2)*34,yy=y+34+44*(1-((x-960)/1060)**2)-song*22*max(0,sin(T*3-i*.35+r*.4)),c=['#ffcf5a','#ff8a5a','#ff9cc4','#ffe9c0','#e8506a'][(i*3+r)%5];dot(x,yy,25,c);dot(x-7,yy-7,12,lite(c,.35));dot(x-6,yy,3.4,'#3a0a20');dot(x+8,yy,3.4,'#3a0a20')}}
  for(const x of[150,1770]){line(x,-20,x,640,'#3a0a20',26);box(x-120,40,240,120,'#3a0a20',14);for(let i=0;i<8;i++)dot(x-84+i%4*56,72+floor(i/4)*54,19,'#fff6c8');glow(x,100,360,'#ffe9a0',.55)}
  path('M-100 700Q960 760 2020 700V1200H-100Z','#e85a1f');path('M-100 716Q960 776 2020 716V1200H-100Z','#ff8a2f');for(let i=0;i<9;i++)if(i%2)poly([[960+(i-4.5)*250,742],[960+(i-3.5)*250,742],[960+(i-3.5)*560,1200],[960+(i-4.5)*560,1200]],'#ff9d45')}
function fKhungThanh(x,y,w,h){for(let i=0;i<=16;i++)line(x-w/2+i*w/16,y-h,x-w/2+60+i*(w-120)/16,y-40,'#ffe9d088',4);for(let i=0;i<=8;i++)line(x-w/2+i*7,y-h+i*(h-40)/8,x+w/2-i*7,y-h+i*(h-40)/8,'#ffe9d088',4);path(`M${x-w/2-18} ${y}V${y-h-18}H${x+w/2+18}V${y}H${x+w/2-10}V${y-h+10}H${x-w/2+10}V${y}Z`,'#ffffff');path(`M${x+w/2-10} ${y}V${y-h+10}H${x+w/2+4}V${y}Z`,'#e0c8d0')}
KZ.film({
'bo-loc'(s){const R=s.at('sân đã rung'),b1=s.t-R,buoc=[R*.34,R*.67,R],nb=buoc.filter(x=>s.t>=x).length,t0=nb?buoc[nb-1]:-R*.1,t1=nb<3?buoc[nb]:R,ku=nb<3?clamp((s.t-t0)/(t1-t0)):1,nay=nb<3?sin(ku*PI):0,bx=nb<3?lerp([210,460,710][nb],[460,710,960][nb],smooth(ku)):960,dl=nb?s.t-t0:9,ten=s.hit('Bộ Lọc Lớn'),[qx,qy]=shake((b1>0?34*exp(-b1*2.4):nb?26*exp(-dl*6):0)+(ten>0?22*exp(-ten*3):0));
  const ra=smooth((b1+.25)/.9);camera(lerp(bx*.6+300,960,ra)+qx,lerp(800,lerp(540,500,s.p),ra)+qy,lerp(1.55,lerp(1.0,1.1,s.on('Anh tên',1.6,0,inOut)),ra));fSan({});fKhungThanh(960,860,1480,560);
  if(b1<0){g.save();fade(.35);oval(bx,1046,330*(1-.35*nay),34*(1-.3*nay),'#3a0a20');g.restore()}
  // bóng đen đáp xuống rồi đứng thẳng dậy
  for(let i=0;i<2;i++){const u=s.t-buoc[i];puff([460,710][i],1036,u,{r:300,n:10,c:'#ffd9a0',dur:.9,rise:90});shock([460,710][i],1040,u,{r:520,c:'#ffe9c0',w:26,dur:.5})}
  const y=1040-170*nay,nh=b1<0?0:bump(b1,0,.08,.25,.9),vo=ten>-.2?seg(ten,-.2,.05,inCubic)-seg(ten,.35,.8):0;fThuMon(bx+(ten>1?90*sin((ten-1)*2.6):0),y,.95,{nhun:nh*1.1,look:[b1>.9?.3*sin(s.t*1.6):0,.2],lh:[lerp(lerp(-470,-430,nh),-120,vo),lerp(lerp(-430,-240,nh),-560,vo)],rh:[lerp(lerp(470,430,nh),120,vo),lerp(lerp(-430,-240,nh),-560,vo)],gl:lerp(-.35,.6,vo),gr:lerp(.35,-.6,vo)});
  if(b1>0){for(const d of[-1,1])puff(960+d*190,1030,b1,{r:420,n:12,c:'#ffd9a0',dur:1.3,rise:120});shock(960,1040,b1,{r:1100,c:'#ffe9c0',w:50});for(let i=0;i<16;i++){const h=b1*1.1,v=520+380*rand(i),a=-PI/2+(rand(i+4)-.5)*1.7;if(h<1.6)rock(960+cos(a)*v*h*1.3,1030+sin(a)*v*h+900*h*h,18+22*rand(i+7),{c:'#b8431a',seed:i,rot:h*6})}
    for(let i=0;i<6;i++){const a=PI*(.08+i*.168),q=clamp(b1*4);let p=[[960+cos(a)*230,1046+sin(a)*20]];for(let j=1;j<5;j++)p.push([960+cos(a)*(230+j*150*q)+20*(j%2),1046+sin(a)*(20+j*30*q)]);poly(p,'#8a2a10',9,false)}}
  { // thử tài: tóm gọn một hành tinh bay tới
    const tm=s.hit('thủ môn')-.05;if(tm>0){const k=clamp(tm/.5),kk=inCubic(k),X=lerp(150,bx+90*sin((ten-1)*2.6)+452,kk),Y=lerp(1250,600,k)-260*sin(k*PI);fHanhTinh('khi',X,Y,lerp(210,74,k),{mat:1,look:[.6,-.6],mood:1,smile:-.6,open:.7,rot:s.t*(k<1?6:0),atmo:null});if(k>=1){shock(X,Y,tm-.5,{r:300,w:26,dur:.5});for(let i=0;i<4;i++)curve(X-66+i*40,Y+74,X-70+i*42,Y+30,X-60+i*40,Y+8,'#ffd23a',30)}}}
  burst(960,1040-560*.95,ten-.05,{r:520,n:30,c:['#fff6c8','#ffd23a','#ff6a2a']});done();
  // hành tinh nhỏ xíu ở tiền cảnh nuốt nước bọt
  for(let i=0;i<4;i++){const x=[210,470,1480,1730][i],yy=1000-(b1>0?70*abs(sin(b1*9+i))*exp(-b1*2):nb?80*abs(sin(dl*9+i))*exp(-dl*3):0)+(i%2)*26;i===1?(earth(x,yy,62,{spin:.1,atmo:null}),eyes(x,yy-8,13,{gap:3,look:[.6,-1],mood:.9}),mouth(x,yy+24,20,{smile:-.5})):fHanhTinh(['nhot','','xop','bang'][i],x,yy,58,{mat:1,look:[x<960?.7:-.7,-1],mood:.9,smile:-.5,atmo:null,seed:i+5})}
  tag(960,975,'BỘ LỌC LỚN',{p:s.on('Bộ Lọc Lớn',.4),size:88,b:'#1c0a2e',pad:40});vignette(.35,'#3a0618')},
'shipper'(s){const vao=seg(s.t,.1,s.at('tới muộn')+.35,outCubic),ph=s.t-s.at('tới muộn')-.1,th=ph>0?exp(-ph*2.4):1,gi=s.on('giao hàng',.5,.2,outBack);bg('#04364f','#0a6f86','#19b0a8','#ffb25a');nebula(['#0f8fa8','#ff8a3d'],{seed:14,a:.35});stars({seed:70,n:150,dx:-s.t*80});
  fNganHa(1420,240,380,{sq:.36,tilt:-.2,rot:s.t*.05,c:['#1fb0c9','#ffb06a','#fff0b0'],key:'nh7'});fHanhTinh('vanh',330,250,90,{seed:2});
  // xa lộ sao uốn cong
  const D=(o,c)=>{g.beginPath();g.moveTo(-100,760+o);g.bezierCurveTo(400,1010+o,900,1010+o,1300,900+o);g.bezierCurveTo(1620,810+o,1800,640+o*.6,1990,470+o*.3);g.lineTo(1990,520+o*.3+200);g.bezierCurveTo(1800,760+o,1700,1100,1500,1200);g.lineTo(-100,1200);g.closePath();fill(c)};D(-16,'#ffd98a');D(0,'#2a1a5e');D(60,'#33226e');
  for(let i=0;i<12;i++){const k=frac(i/12-s.t*.16*th),q=k<.7?quad([-100,930],[640,1170],[1300,1010],k/.7):quad([1300,1010],[1680,900],[1960,600],(k-.7)/.3);at(q[0],q[1],lerp(.35,-.9,k));box(-50,-7,100*(1-k*.5),14*(1-k*.5),'#ffe9a0',7);done()}
  // cột mốc và biển quán phở vũ trụ
  for(let i=0;i<3;i++){const x=1560+i*130,y=770-i*120,q=.8-i*.2;line(x,y,x,y-190*q,'#ffd98a',12*q);glow(x,y-200*q,100*q,'#fff0b0',.8);dot(x,y-200*q,20*q,'#fff6c8')}
  const X=lerp(-560,900,vao),Y=1050;if(ph>-.6&&ph<1.4){g.save();fade(.8*(1-clamp(ph/1.4)));path(`M${X-900} 1060Q${X-400} 1076 ${X-200} 1052L${X-200} 1070Q${X-400} 1096 ${X-900} 1080Z`,'#140a38');g.restore();for(let i=0;i<8;i++){const u=frac(s.t*1.6+i/8);g.save();fade((1-u)*.7);dot(X-260-u*420,1040-u*110-30*rand(i),26+70*u,'#d9f2ff');g.restore()}}
  if(vao<.98)speedLines({n:26,a:.4,sp:2.6,c:'#c8fff6'});
  const lac=ph>0?-.1*exp(-ph*3)*cos(ph*11):-.05;fShipper(X,Y,1.42,{q:X/110,rot:lac,mohoi:1,look:ph>.3?[.6*sin(s.t*2),.1]:[.8,0],open:ph>0?.3+.3*abs(sin(s.t*7))*(1-gi*.4):.5,mood:.8,tay:gi>0?[lerp(116,96,gi),lerp(-342,-470,gi)]:null,cam:gi>0?()=>{at(14,-60,.12*sin(s.t*3),gi);box(-66,-66,132,132,'#a8672a',10);box(-66,-66,132,30,'#d9924a',10);box(-14,-66,28,132,'#fff1cf');spark(0,14,34,'#e8503a');done()}:0});
  // đồng hồ trễ: đếm bằng nghìn năm
  const b=s.on('tới muộn',.5,-.2);if(b>0){at(1500,360,.05*sin(s.t*2));g.save();fade(clamp(b*3));at(0,0,0,.72+.28*outBack(b));box(-250,-96,508,200,'#0d052455',24);box(-256,-104,508,200,'#fff1cf',24);box(-256,-104,508,62,'#e8503a',24);text(-2,-72,'TRỄ HẸN',40,{w:900});for(let i=0;i<3;i++){dot(-160+i*158,28,54,'#1c1259');dot(-160+i*158,28,44,'#ffffff');const w=s.t*(6-i*2.4);line(-160+i*158,28,-160+i*158+cos(w)*32,28+sin(w)*32,'#e8503a',7);line(-160+i*158,28,-160+i*158+cos(w*.2)*20,28+sin(w*.2)*20,'#1c1259',8)}done();g.restore();done()}
  { // khách đợi hàng tới mọc râu
    const kh=s.on('Nghề của anh',.7,.2,outBack);if(kh>0){const kx=1590,ky=lerp(1400,850,kh)+10*sin(s.t*3);fHanhTinh('rung',kx,ky,150,{mat:0,seed:4,atmo:null});limb(kx-130,ky+20,lerp(kx-200,1230,gi),lerp(ky+90,ky-120,gi)+14*sin(s.t*6),130,130,1,'#1d8a58',26);limb(kx+130,ky+20,kx+190,ky-80-20*sin(s.t*7),80,80,-1,'#1d8a58',26);at(kx-10,ky+36);path('M-96-20q96 60 192 0q-6 190-96 250q-90-60-96-250z','#fff6ea');path('M-64 30q64 50 128 0q-10 110-64 170q-54-60-64-170z','#e3dcf2');mouth(0,14,50,{smile:.9,open:.5});done();eyes(kx-10,ky-24,27,{gap:2.8,look:[-.8,-.2],mood:.3})}}
  leafy(40,1120,.9,.5,{a:'#04283f',b:'#0a5a6a'});vignette(.3,'#021b2a')},
'bach-tuoc'(s){const lo=s.on('lỗ băng',.7,.2,outBack),xu=s.on('sống dưới',1.8,.2,inOut);camera(960,lerp(430,640,xu),lerp(1.12,.96,xu));bg('#0a0f4a');box(-500,-400,3000,800,vgrad(-300,260,'#0b0a3a','#2b2a8a','#7a5ad8'));g.save();stars({seed:80,n:130});g.restore();fHanhTinh('khi',1560,60,250,{atmo:'#ffb06a',seed:3});
  // nước sâu
  box(-500,520,3000,1500,vgrad(520,1500,'#1f8fe0','#1a4fb8','#2a1a7a'));for(let i=0;i<7;i++){const x=120+i*290,w=60+50*rand(i);g.save();fade(.16+.05*sin(s.t+i));poly([[x-w*.4,520],[x+w*.4,520],[x+w*2,1500],[x-w*2+160,1500]],vgrad(520,1400,'#c8f6ff',alpha('#c8f6ff',0)));g.restore()}
  // thành phố phát sáng dưới đáy
  for(let i=0;i<13;i++){const x=-60+i*165,h=150+200*rand(i+3),y=1330;path(`M${x-56} ${y}V${y-h+50}Q${x-56} ${y-h-20} ${x} ${y-h-40}Q${x+56} ${y-h-20} ${x+56} ${y-h+50}V${y}Z`,i%2?'#3a2a9a':'#4a35b8');for(let j=0;j<h/52-1;j++)for(const d of[-1,1])dot(x+d*22,y-h+50+j*50,11,(i+j+floor(s.t*1.5))%4?'#7dffe0':'#ffb0e8');glow(x,y-h-40,80,'#7dffe0',.5);dot(x,y-h-46,10,'#d8fff6')}
  for(let i=0;i<5;i++)fish(((i*430+s.t*70*(1+i%2))%2500)-260,860+i*76,.7,{c:['#ff9ac0','#ffd35c','#7dffe0'][i%3],f:'#fff1cf',seed:i});
  path('M690 246H1230V560H690Z',vgrad(246,420,'#8fd4ff','#4a9fe0'));path('M640 330Q850 316 960 332Q1080 348 1290 328V700H640Z',vgrad(330,690,'#5fd0f0','#2f9fe6',alpha('#1f8fe0',0)));curve(700,332,960,316,1220,330,'#ffffff',8);
  // vỏ băng dày có lỗ tròn cắt xuyên
  const by=(x)=>560+26*sin(x*.008)+18*sin(x*.021);g.beginPath();g.moveTo(-500,250);for(let x=-500;x<=2500;x+=100)g.lineTo(x,250+12*sin(x*.013));for(let x=2500;x>=1240;x-=60)g.lineTo(x,by(x)+(floor(x/60)%2?34:0));g.lineTo(1190,250);g.lineTo(730,250);for(let x=680;x>=-500;x-=60)g.lineTo(x,by(x)+(floor(x/60)%2?34:0));g.closePath();fill(vgrad(240,600,'#f4fdff','#a8e6ff','#5fb4f0'));for(let i=0;i<14;i++){const x=-300+i*200;if(x>640&&x<1280)continue;poly([[x,270],[x+60,330],[x+20,420],[x+80,540],[x+34,540],[x-20,420],[x+20,330]],'#ffffff66')}
  path('M700 238Q960 286 1220 238L1190 262Q960 306 730 262Z','#ffffff');for(let i=0;i<9;i++)path(`M${(i<5?-200:440)+i*180} 570l24 ${70+60*rand(i)}l24-66z`,'#a8e6ff');
  // giáo sư thò lên qua lỗ
  const y=lerp(900,330,lo)+12*sin(s.t*1.8)+lerp(0,40,xu),noi=talk()*(s.p<.93?1:0);fBachTuoc(960,y,1.12,{look:xu>.5?[.2,.8]:[.5*sin(s.t),.1],open:noi,mood:.2,tay:[[-470,-60+20*sin(s.t*2)],[-400,130],[430,120+16*sin(s.t*2.4)],[470,-90+26*sin(s.t*3)],[-270,250+20*sin(s.t*1.5)],[270,270+20*sin(s.t*1.7)],[-90,330],[110,330]]});
  // đồ cầm trên tay: sách, phấn, tách trà, bản đồ
  const O=(a,b)=>[960+a*1.12,y+b*1.12];let [a,b]=O(-470,-60+20*sin(s.t*2));at(a,b-40,-.2);box(-76,-56,152,112,'#c22a6a',8);box(-66,-50,62,100,'#fff6e0',4);box(4,-50,62,100,'#fff1cf',4);for(let i=0;i<4;i++){box(-58,-36+i*22,44,6,'#c9b088');box(12,-36+i*22,44,6,'#c9b088')}done();[a,b]=O(430,120+16*sin(s.t*2.4));at(a,b-34);path('M-44-34H44Q42 34 0 36Q-42 34-44-34Z','#fff1cf');ring(50,-8,18,'#fff1cf',9,-1.4,1.4);oval(0,-34,44,10,'#c9702f');smoke(0,-40,{n:4,h:90,w:12,c:'#ffffff'});done();[a,b]=O(470,-90+26*sin(s.t*3));at(a,b-20,.4);box(-9,-70,18,96,'#ffffff',8);done();
  // thước đo độ dày băng
  const k=s.on('dày hàng chục',.6);if(k>0){const x=1470;line(x,262,x,lerp(262,590,k),'#1c1259',10);line(x-26,262,x+26,262,'#1c1259',10);if(k>.9)line(x-26,590,x+26,590,'#1c1259',10);tag(1650,424,'≈ 20 km',{p:k,size:58,b:'#1c1259',pad:26,r:0})}
  bubbles(26,{c:'#c8f6ff',a:.6,r:12});done();vignette(.3,'#0a0a3a')},
'chao-nghe'(s){const di=seg(s.t,s.at('một nhân chứng')-.2,s.at('Đó là Chảo Nghe')+.1,x=>smooth(x)),to=s.on('Đó là Chảo Nghe',.9,.1,inOut);camera(lerp(960,1010,to),lerp(560,500,to),lerp(1,1.34,to));fToa({toi:.35,look:[0,.3],cuoi:-.05});
  fCanCan(960,690,.66,{look:[lerp(-.9,0,di),.6],mood:.5,bua:0,dau:0});fBuc(960,872,.76);g.save();fade(.28);box(-200,-200,2400,1500,'#0d0630');g.restore();
  // cửa bên trái hắt sáng, thảm đèn dẫn lên giữa phòng
  g.save();fade(.5);poly([[-60,520],[-60,1090],[900,1090],[620,960]],hgrad(-60,900,'#bfe9ff',alpha('#bfe9ff',0)));g.restore();const X=lerp(-260,1010,di),chan=di*4.5;fDen(X,-120,X,360,.42,'#dff2ff',1040);
  fIm(1690,1060,.92,{look:[lerp(-.9,-.6,di),.2],lid:.1});fBanTinh(1400,985,.46,{look:[lerp(-.9,-.5,di),-.1],mood:.5,smile:-.1,lh:[-60,-240],rh:[60,-220]});
  fChaoNghe(X,1010,1.0,{di:di>0&&di<1?chan:0,ngua:.05*sin(chan*TAU),look:[lerp(.6,0,to),.1],open:0,smile:lerp(.1,.5,to),mood:.6,lh:[-150,-190+8*sin(s.t*2)],rh:[176,-300]});
  // gậy chống và tiếng cọt kẹt
  const hx=X+176,hy=1010-300;line(hx,hy-10,hx+6,1010,'#8a4a1c',15);curve(hx-44,hy,hx-30,hy-56,hx+4,hy-10,'#8a4a1c',15);fTay(hx,hy,22,'#dfe6ff');for(let i=0;i<3;i++){const u=di*4.5-i-.5;if(u>0&&u<.5){g.save();fade(1-u*2);for(let j=-1;j<2;j++)line(X-120+j*40,1000,X-130+j*60,960-u*60,'#dff2ff',6);g.restore()}}
  // sóng cũ còn vương trên chảo
  if(to>0)for(let i=0;i<4;i++){const k=frac(s.t*.3+i/4);g.save();fade(.6*sin(k*PI)*to);g.beginPath();g.ellipse(X,300-(1-k)*260,60+(1-k)*260,20+(1-k)*60,0,0,TAU);pen('#9fe9ff',6);g.restore()}
  motes(24,{c:'#dff2ff',a:.6});done();fDauKhan({len:-20});tag(330,170,'CHẢO NGHE',{p:s.on('Chảo Nghe',.5),size:72,b:'#2f5fb8',pad:36});tag(330,300,'từ 1960',{p:s.on('sáu mươi năm',.5),size:48,b:'#c22f6e',pad:24});vignette(.45)}
});

// ==== src/60-thu-mon.js
// ===== BỘ LỌC LỚN, phần sau: cỏ xanh dưới đèn, rồi Sao Hỏa =====
KZ.enter({'cu-sut':{type:'push',dir:'left',len:.5},'hai-nga':{type:'wipe',dir:'left',len:.5},'tin-buon':{type:'push',dir:'up',len:.6},'vien-da':{type:'push',dir:'left',len:.6}});
KZ.film({
'cu-sut'(s){const M=[s.at('cú sút'),s.at('hóa chất'),s.at('tế bào'),s.at('bộ não'),s.at('tàu liên sao'),s.at('chực vồ')],X=[200,900,1800,2700,3600,4300];let xb=200;for(let i=0;i<5;i++)if(s.t>M[i])xb=lerp(X[i],X[i+1],i?smooth((s.t-M[i])/(M[i+1]-M[i])):outCubic((s.t-M[i])/(M[i+1]-M[i])));
  const sut=s.t-M[0],gd=M.slice(1).filter(m=>s.t>=m-.15).length,cx=lerp(480,max(480,xb+190),smooth((s.t-M[0])/.5)),bat=s.on('chực vồ',.28,.02,inCubic),dam=s.hit('chực vồ')-.26,[qx,qy]=dam>0?shake(26*exp(-dam*5)):[0,0];
  bg('#06203f','#0f5a78','#7ad0a0');stars({seed:61,n:80,a:.7});fDenSan(220-(cx*.12)%500,150,.9);fDenSan(1650-(cx*.12)%500,120,1);fKhanDai(430,{dx:cx*.35});camera(cx+qx,540+qy,1);fCo(686,{dx:0});
  for(let i=-1;i<16;i++)box(-200+i*380,930,210,16,'#ffffffaa',7);
  // bốn cổng, mỗi cổng một chặng
  for(let j=0;j<4;j++){const x=X[j+1],k=outBack((s.t-M[j+1]+.55)/.5),qua=s.t-M[j+1]-.12;box(x-22,330,30,560,'#dfe8f5',8);box(x+150,250,34,700,'#ffffff',8);path(`M${x-22} 330L${x+150} 250H${x+184}L${x+8} 330Z`,'#ffffff');for(let i=0;i<5;i++)line(x-8,400+i*96,x+160,340+i*122,'#ffffff55',5);
    if(k>0){dot(x+70,176,118*k,'#0a2a40');dot(x+70,170,112*k,['#0f6a7a','#c2502f','#5a2f8a','#1f3f8f'][j]);ring(x+70,170,106*k,'#ffd35c',9);fBieuTuong(j,x+70,172,.86*k)}
    // găng vồ trượt quả chính nhưng tóm quả theo sau
    const v=qua>-.1&&qua<1.4?bump(qua,.12,.34,.75,1.25):0;if(v>0){const vy=lerp(-420,760,v);fVo(x-150,vy,.86,{rot:.05});if(qua>.34)fHanhTinh(['nhot','bang','xop','lava'][j],x-150,vy+150,70,{mat:1,mood:1,smile:-.8,open:.5,atmo:null});if(qua>.34)puff(x-150,920,qua-.34,{r:190,n:9,c:'#c8ffd0'})}
    if(qua<.34){const fx=lerp(x-1050,x-150,smooth((qua+1.1)/1.44));if(qua>-1.1)fHanhTinh(['nhot','bang','xop','lava'][j],fx,890-150*abs(sin(qua*5+j)),64,{mat:1,look:[.8,0],mood:.5,open:.3,rot:s.t*5,atmo:null})}}
  // giày sút
  const g0=sut<0?lerp(-.2,.9,smooth((sut+.7)/.45)):lerp(.9,-.9,outCubic(sut/.22));if(sut<1.2){at(-120,420,g0);box(-70,-500,140,760,'#1f3f8f',50);box(-62,60,124,220,'#ffffff',30);path('M-84 260H70Q190 280 226 356Q226 396 180 396H-84Z','#ff6a2a');path('M-84 260H70Q120 268 150 292Q40 330-84 316Z','#ff9a4a');for(let i=0;i<5;i++)box(-70+i*56,392,30,26,'#1c1433',6);done();if(sut>0)burst(130,850,sut,{r:300,n:18,c:['#fff','#ffe08a','#8fe8a0']})}
  // Trái Đất là quả bóng chính
  const by=sut<0?880:880-210*abs(sin((s.t-M[0])*4.2))*(1-bat),sq=dam>0?.72+.28*smooth(dam*3):1;if(sut>0)for(let i=1;i<5;i++){g.save();fade(.16*(5-i)/4);dot(xb-i*62,by+i*8,86-i*10,'#c8f6ff');g.restore()}
  at(xb,by+(1-sq)*90,0,1/sq,sq);earth(0,0,96,{spin:s.t*.6,atmo:null});eyes(6,-10,22,{gap:2.9,look:[.8,bat>.3?-.9:0],mood:.6,seed:3});mouth(6,34,34,{open:.35+.3*bat,smile:sut<0?-.2:.5});done();
  if(bat>0){oval(xb,980,lerp(420,240,bat),34,'#06203f77');fVo(xb+(dam>.7?14*sin(dam*26)*exp(-(dam-.7)*2):0),lerp(-520,690,bat)-(dam>.5?70*abs(sin((dam-.5)*5)):0),1.1);if(dam>.5)eyes(xb+4,905,24,{gap:2.9,look:[0,-.9],mood:1,seed:3});puff(xb,950,dam,{r:380,n:12,c:'#c8ffd0'})}
  done();vignette(.28,'#04182c')},
'truoc-hay-sau'(s){const xu=s.on('Vậy Trái Đất',1.1,.5,inOut),qua=s.on('lọt qua anh rồi',.8,.45,inOut),hay=s.on('hay anh còn',.7,.15,inOut),phia=s.on('phía trước',.6,.25,outBack);
  bg('#041a2c','#0c4a52','#2f8a6a');stars({seed:62,n:120});camera(960,lerp(360,640,xu),lerp(1.05,1.12,xu)+.05*s.p);
  fKhanDai(250,{im:1,c:['#0a3040','#0d3a4a']});fCo(520,{c1:'#14643c',c2:'#1a7345'});fDenSan(120,-10,.9);fDenSan(1800,-10,.9);
  // bảng điểm trống trơn, nhện giăng tơ
  const b=1-xu;box(560,-20,800,300,'#0a2a40',24);box(576,-4,768,268,'#04141f',16);for(const x of[720,960,1200])ring(x,130,70,'#1f6a5a',5);for(const x of[720,960,1200])text(x,134,'0',150,{c:'#8bffb0',w:900,qa:x===720&&b>.6});for(const d of[-1,1])box(960+d*330-14,280,28,260,'#0a2a40');for(let i=0;i<4;i++){line(1356,-10,1356-150+i*46,130-i*8+i*i*6,'#ffffff66',3)}for(let i=1;i<4;i++)curve(1356-i*46,-10,1356-i*30,20+i*24,1356,i*44,'#ffffff66',3);{const ny=120+50*sin(s.t*1.4);line(1290,0,1290,ny,'#ffffff88',3);dot(1290,ny,16,'#2a1a3a');eyes(1290,ny,5,{gap:3});for(const d of[-1,1])for(let i=0;i<3;i++)curve(1290+d*12,ny,1290+d*30,ny-14+i*8,1290+d*34,ny+10+i*8,'#2a1a3a',3)}
  // đống bóng vỡ hai bên khung thành, cỏ khô lăn
  fKhungThanh(960,650,900,300);for(let i=0;i<9;i++){const d=i%2?1:-1,x=960+d*(520+60*(i%4)),y=650-(i>5?70:0)-20*rand(i);fHanhTinh(i*2+1,x,y,46+14*rand(i),{mat:1,shut:1,smile:-.5,atmo:null,rot:i})}
  { // một quả nữa lăn tới, sắp vào thì bị vớt mất
    const q=s.t-.5,R=1.7;if(q>0&&b>.02){const k=clamp(q/R),X=lerp(-60,940,smooth(k)),Y=655-190*abs(sin(k*PI*2.5))*(1-k*.5),v=bump(q,R-.32,R,R+.5,R+1.1),bat=q>R;if(!bat)fHanhTinh('khi',X,Y,56,{mat:1,look:[.9,0],open:.5,smile:.8,rot:s.t*5,atmo:null});if(v>0){const vy=lerp(-500,570,v);fVo(950,vy,.8);if(bat)fHanhTinh('khi',950,vy+140,56,{mat:1,shut:0,mood:1,smile:-.8,open:.4,atmo:null})}puff(950,650,q-R,{r:200,n:9,c:'#c8ffd0'})}}
  { const k=frac(s.t*.22),x=lerp(-100,2050,k),y=680-60*abs(sin(s.t*3));at(x,y,s.t*4);for(let i=0;i<7;i++)ring(8*cos(i),8*sin(i*2),34-i*2,'#c9a05a',4,i,i+4.6);done()}
  // Trái Đất lăn giữa sân
  if(xu>0){const X=960+110*sin(s.t*.8),Y=lerp(1500,830,outCubic(xu));
    // kẻ đứng phía sau: bóng thủ môn nhỏ dần ở bên trái
    const a=qua*(1-hay);if(a>0){g.save();fade(a);g.save();g.translate(330,900);g.scale(.62,.62);fThuMon(0,0,1,{look:[1,.2],lh:[-330,-300],rh:[330,-300],mood:.4,smile:-.3});g.restore();for(let i=0;i<4;i++)curve(X-190-i*60,Y+90,X-215-i*60,Y+76,X-240-i*60,Y+92,'#c8ffd0',7);g.restore()}
    // kẻ đứng phía trước: găng khổng lồ từ sương mù bên phải
    if(phia>0||hay>0){g.save();fade(hay);const gx=lerp(2500,1560,phia);oval(X+60,Y+150,lerp(200,640,phia),60,'#021018aa');for(const [dy,r] of [[-330,-.85],[60,-1.35]]){at(gx,Y+dy+14*sin(s.t*3+dy),r);box(-80,60,160,900,'#8e1230',40);box(-80,60,100,900,'#d8203f',40);fGang(0,0,-1,1.9);done()}g.restore()}
    softShadow(X,Y+160,190,28,.5);earth(X,Y,168,{spin:s.t*.2,atmo:'#8fe8ff'});const lk=hay>.3?[.95,-.2]:qua>.2?[-.95,0]:[.7*sin(s.t*2.4),-.1];eyes(X+30*lk[0],Y-20,38,{gap:2.8,look:lk,mood:.5+.5*hay,seed:2});mouth(X+30*lk[0],Y+58,54,{smile:hay>.3?-.7:qua>.3?.7:-.1,open:hay>.3?.5:0});for(const d of[-1,1])limb(X+d*150,Y+40,X+d*(210-60*hay),Y+40-80*hay+10*sin(s.t*9)*hay,60,60,d,'#1f7fe0',24)}
  for(let i=0;i<9;i++){const x=(rand(i+3)*2500+s.t*(30+20*i))%2500-300;g.save();fade(.16+.12*xu);oval(x,960+40*sin(i),330,60,'#c8ffe8');g.restore()}
  done();vignette(.4,'#02121c')},
'hai-nga'(s){const k=s.on('Nếu anh ở phía trước',.8,.35,inOut),n=s.t-.2;
  const A=cx=>{bg('#ffcf5a','#ffe9a0','#8fd87a');rays(cx,560,{n:16,r:1500,c:'#ffffff',a:.3});box(-100,760,2200,400,'#3fae5c');for(let i=0;i<16;i++)if(i%2)poly([[cx+(i-8)*140,760],[cx+(i-7)*140,760],[cx+(i-7)*300,1100],[cx+(i-8)*300,1100]],'#4fc06c');
    const k2=smooth(k),ex=cx+lerp(90,-190,k2);at(cx-60,770,0);g.save();g.translate(lerp(330,10,k2),20-30*k2);g.rotate(PI/2*.98);const z0=lerp(.62,.5,k2);g.scale(z0,z0);fThuMon(0,0,1,{look:[0,1],lh:[-420,-560],rh:[420,-560],mood:.8,smile:-.4,open:.3});g.restore();done();for(let i=0;i<5;i++){const a=s.t*3+i*TAU/5;const hx=lerp(cx+880,cx+420,k2);spark(hx+110*cos(a),660+30*sin(a),26,'#fff')}
    const j=170*abs(sin(s.t*4.2)),y=790-j;softShadow(ex,985,170-j*.4,26,.35);earth(ex,y,160,{spin:.12,atmo:'#ffffff'});eyes(ex+6,y-26,36,{gap:2.8,look:[0,-.2],mood:.2});mouth(ex+6,y+38,66,{open:.7,smile:1});for(const d of[-1,1])limb(ex+d*146,y+10,ex+d*220,y-150+20*sin(s.t*12),90,90,d,'#1f7fe0',26);path(`M${ex-60} ${y+130}L${ex} ${y+210}L${ex+60} ${y+130}Z`,'#e8303f');dot(ex,y+216,42,'#d98a1f');dot(ex-4,y+212,36,'#ffd35c');spark(ex-2,y+213,24,'#fff');
    for(let i=0;i<46;i++){const h=frac(rand(i)+s.t*.35);at(cx-1000+2000*rand(i+7),-60+1200*h,s.t*4+i);box(-9,-15,18,30,['#ff4f8f','#19c3c0','#fff','#7a6cf0'][i%4],3);done()}};
  const B=cx=>{bg('#22040a','#6a0f14','#e0481f');for(let i=0;i<7;i++)smoke(cx-700+i*230,760,{n:7,h:600,w:90,c:'#3a0a12'});box(-100,820,3000,400,'#2a060c');for(let i=0;i<9;i++)poly([[cx-900+i*220,820],[cx-820+i*220,760-60*rand(i)],[cx-740+i*220,820]],'#2a060c');
    // hai găng chờ sẵn ở phía trước
    for(const d of[-1,1]){at(cx+d*270,250+16*sin(s.t*2.6),PI+d*.42);box(-90,60,180,900,'#5a0a1e',40);fGang(0,0,-d,2);done()}
    const y=800;softShadow(cx,y+165,180,26,.5);const q=6*sin(s.t*30);earth(cx+q*.3,y,150,{spin:.4,atmo:null,burn:.1});eyes(cx+6,y-22,34,{gap:2.8,look:[.6,.7],mood:.9});mouth(cx+6,y+44,56,{smile:.3,open:.25});
    const bx=cx+250,by=y+50;limb(cx+130,y+20,bx-60,by,80,80,-1,'#1f7fe0',26);dot(bx+10,by,92,'#120a1c');dot(bx,by-8,82,'#33284a');dot(bx-28,by-38,24,'#8d7ab0');box(bx-24,by-112,48,34,'#6a5a86',8);const cg=clamp(s.p*1.2-.1);fDay([[bx,by-112],[bx+26,by-160],[bx+lerp(74,30,cg),by-lerp(176,150,cg)]],'#ffd9a0',9);const ex=bx+lerp(78,32,cg),ey=by-lerp(178,152,cg);glow(ex,ey,130,'#ffb04a',.9);for(let i=0;i<6;i++)line(ex,ey,ex+50*cos(s.t*20+i),ey+50*sin(s.t*20+i),'#fff0a0',6);spark(ex,ey,36,'#fff',s.t*9);
    limb(cx-130,y+20,cx-206,y-96,80,80,1,'#1f7fe0',26);line(cx-206,y-96,cx-226,y-170,'#ffd9a0',10);flame(cx-227,y-172,.36);};
  if(k<1){A(lerp(960,470,k))}else{g.save();g.beginPath();poly2([[0,0],[1040,0],[880,H],[0,H]]);g.clip();A(470);g.restore()}
  if(k>0){const x=lerp(2100,960,k);g.save();g.beginPath();poly2([[x+80,0],[2000,0],[2000,H],[x-80,H]]);g.clip();B(lerp(2400,1440,k));g.restore();line(x+80,-10,x-80,H+10,'#ffffff',16)}
  vignette(.22)},
'tin-buon'(s){const lo=s.hit('hóa thạch'),nhin=s.on('Sự sống càng',1.2,.3,inOut),them=s.on('dễ nảy sinh',2.6,.3,x=>x),tm=s.on('thủ môn càng',2,.4,x=>smooth(x));
  bg('#c97a4a','#eab07a','#f7d9a8');glow(1500,240,420,'#dff2ff',.75);dot(1500,240,46,'#ffffff');clouds(4,{c:'#f7d0a0',a:.5,y0:60,y1:260});camera(lerp(880,1000,nhin),lerp(660,540,nhin),lerp(1.32,1,nhin));
  peaks(700,'#b85f3c',{h:260,snow:null,seed:9,n:5});
  // thủ môn đứng chờ sau dãy đồi, càng nhiều hóa thạch càng nhô cao
  if(nhin>0){g.save();g.translate(1420,lerp(1700,1130,tm));fThuMon(0,0,.92,{look:[-.8,.5],lh:[-440,-560],rh:[440,-560],gl:-.2,gr:.2});g.restore()}
  hills(740,'#a34a2c',{seed:3,amp:60});hills(830,'#c25e34',{seed:7,amp:40});path('M-300 900Q960 850 2300 910V1500H-300Z','#dc7a44');for(let i=0;i<14;i++)oval(-100+i*170,960+110*rand(i),70+50*rand(i+4),13,'#b8552e');rock(160,950,70,{c:'#8a3f2a',seed:3});rock(1840,1000,110,{c:'#8a3f2a',seed:5});
  const amo=(x,y,r,k,i)=>{if(k<=0)return;at(x,y-r*.7*k,.08*sin(s.t*5+i),1);dot(0,0,r,'#8f7a5a');dot(-3,-4,r*.94,'#ecdcb4');g.beginPath();for(let j=0;j<=60;j++){const a=j*.24,q=r*.86*(1-j/62);g.lineTo(cos(a)*q,sin(a)*q)}pen('#a88f62',r*.09);for(let j=0;j<14;j++){const a=j*.45;line(cos(a)*r*.72,sin(a)*r*.72,cos(a)*r*.93,sin(a)*r*.93,'#c9b286',r*.06)}eyes(0,-r*.1,r*.2,{gap:2.6,look:[.2,-.5],seed:i});mouth(0,r*.3,r*.34,{smile:.8});done()};
  // hóa thạch thứ nhất lòi lên, triết gia hất cát lấp vội
  const len=outBack(clamp((lo+.35)/.4)),hat=lo>.5?clamp((lo-.5)/2):0;amo(1030,930,96,len*(1-.35*abs(sin(hat*PI*3))),1);
  if(lo>.45&&lo<5)for(let i=0;i<16;i++){const u=frac((lo-.45)*1.5+i/16);g.save();fade(1-u*.6);dot(lerp(790,1010+60*rand(i),u),840-230*sin(u*PI)*(.6+.6*rand(i+3))+70*u,9+9*rand(i),i%2?'#f2a066':'#b8552e');g.restore()}
  path(`M880 ${990}Q1030 ${960-90*hat} 1180 ${990}Z`,'#e88d54');
  const xc=lo>.45?sin((lo-.45)*9.4):0;fPhiHanh(1,680,980,2,{look:nhin>.5?[.8,-.5]:[.9,.3],mood:1,smile:-.6,open:lo>-.2?.5:0,lean:lo>.4?.22+.1*xc:0,lh:[70,-30+20*xc],rh:[104,-50+30*xc]});if(lo>.35){at(680+2*108,980+2*(-50+30*xc),.95-.35*xc);box(-9,-150,18,200,'#7a4a2a',7);path('M-46 44H46V96Q0 140-46 96Z','#dfe3f5');done()}
  // hóa thạch mới cứ nảy lên chỗ khác
  [[1290,960,70],[420,1000,60],[1500,1010,84],[230,1030,70],[1690,950,56],[1180,1050,66]].forEach(([x,y,r],i)=>{const k=outBack(clamp((them*7-i)/.8));amo(x,y,r,k,i+3);if(k>0)puff(x,y,them*2.6*.9-i*.36,{r:120,n:7,c:'#f2b080',dur:.8})});
  fXeSaoHoa(1540,900,.5,{look:nhin>.4?[-.6,.6]:[-1,.4],tay:[-380,-190],mood:1,nga:-.1+.06*sin(s.t*2),q:0});
  motes(26,{c:'#ffe0b8',dx:.05,a:.6});done();vignette(.25,'#5a1f12')},
'vien-da'(s){const sang=s.on('dấu hiệu khả nghi',.8,.2),lui=s.on('Mới là khả nghi',1,.3,inOut),kt=s.on('chưa ai dám',.7,.2,outBack),quet=s.on('NASA',2.2,.2,inOut);
  // hoàng hôn trên Sao Hỏa có màu xanh
  bg('#2a3a5a','#6a86a0','#c98a6a');stars({seed:70,n:60,a:.5});glow(1430,430,620,'#9fe0ff',.8);glow(1430,430,220,'#ffffff',.8);dot(1430,430,34,'#ffffff');{const ex=520,ey=170;glow(ex,ey,60,'#8fd0ff',.8);earth(ex,ey,26,{atmo:null})}
  camera(lerp(870,960,lui),lerp(640,540,lui),lerp(1.42,1,lui)+.03*sin(s.t*.6));peaks(720,'#5a4458',{h:240,snow:null,seed:11,n:5});hills(740,'#6f4a4a',{seed:12,amp:40});path('M-300 820Q960 780 2300 830V1500H-300Z','#9a553f');for(let i=0;i<12;i++)oval(-100+i*190,900+140*rand(i),90,14,'#7a3f34');
  // viên đá hình mũi tên, đốm da báo
  at(820,850,-.05+.01*sin(s.t*20)*sang*(1-lui));path('M-330 70L-210-190L60-250L330-90L350 60L180 130L-240 126Z','#6a3a30');path('M-330 60L-210-198L60-258L330-98L342 40L160 100L-240 100Z','#b9765a');path('M-210-198L60-258L330-98L110-70Z','#d99a78');path('M-300 20Q0-30 336-10L338 16Q0 6-316 46Z','#e8d9c0');
  const D=[[-190,-60,34],[-110,-130,26],[-90,30,30],[-20,-70,40],[60,-150,28],[70,40,36],[150,-60,30],[220,20,26],[-230,20,22],[250,-80,22],[0,60,20],[140,-140,18]];D.forEach(([x,y,r],i)=>{const k=clamp(sang*1.6-i*.05);if(k>0)glow(x,y,r*2.4,'#8bffb0',.75*k*(.7+.3*sin(s.t*4+i)));blob(x,y,r,'#3a1f2a',{seed:i,amp:.14,t:0});blob(x,y,r*.66,mix('#d9b090','#c8ffd8',k),{seed:i+4,amp:.14,t:0})});
  if(lui>.2){eyes(20,-30,30,{gap:3,look:[.7*sin(s.t*1.4),-.3],mood:.4});mouth(20,36,40,{smile:0})}done();
  // cánh tay soi
  const qx=lerp(560,1040,quet)+30*sin(s.t*1.6)*(1-lui),qy=640+40*sin(quet*PI*3);const X=1500,Y=930,S=1,rx=lerp((qx-X)/S,-330,lui),ry=lerp((qy-Y)/S,-420,lui);limb(1290,740,X+rx*S,Y+ry*S,460,460,1,'#6f688f',34);limb(1290,740,X+rx*S,Y+ry*S,460,460,1,'#dfe3f5',18);
  if(lui<.6){g.save();fade((1-lui)*.55);poly([[qx-14,qy+20],[qx+14,qy+20],[qx+110,qy+210],[qx-110,qy+210]],'#8bffd0');g.restore()}at(X+rx*S,Y+ry*S);box(-52,-60,104,84,'#6a628c',16);box(-52,-60,104,26,'#ff8a3d',12);dot(0,26,34,'#1c1433');dot(0,26,22,'#8bffd0');done();
  fXeSaoHoa(X,Y,S,{look:lui>.4?[.2+.6*sin(s.t*1.8),.3]:[-.9,.5],tay:[-240,-190],mood:1,nga:lui>.4?.12*sin(s.t*2.2):-.12});
  // các nhà khoa học ló lên, nhìn nhau, không ai dám nói
  if(kt>0){[[130,'kinh'],[400,'ray'],[1190,'hoi']].forEach(([x,k],i)=>{const kk=outBack(clamp(kt*1.5-i*.22));fNguoi([2,1,0][i],x,1290-190*kk,.72,{D:{ao:'#f4f0ff',ca:['#19c3c0','#ff8a3d','#7a6cf0'][i]},look:[.9*sin(s.t*2.2+i*2.1),0],mood:.8,smile:-.1,lh:[-60,-226],rh:[60,-226]})})}
  done();tag(330,150,'KHẢ NGHI',{p:s.on('khả nghi',.45),size:78,b:'#1f7a5a',pad:38});vignette(.35,'#1a1230')},
});

// ==== src/62-giao-hang.js
// ===== SHIPPER LIÊN SAO, phần sau =====
KZ.enter({'mot-ngay':{type:'push',dir:'left',len:.6},'doi-tra-loi':{type:'iris',x:960,y:620,len:.7},'vung-trong':{type:'wipe',dir:'right',len:.5}});
// bát phở: nong 1 = bốc khói, bang 1 = đóng băng
function fBatPho(x,y,s,o={}){const {bang=0,mat=1,look=[0,0]}=o,B=(a,b)=>mix(a,b,bang);at(x,y,o.rot||0,s);if(bang<.6)for(let i=0;i<3;i++)smoke(-110+i*110,-120,{n:7,h:300,w:34*(1-bang),c:'#fff6e0',lean:60});
  oval(0,-60,300,82,B('#c9d6f0','#a8dcf5'));oval(0,-64,278,70,B('#e8a04a','#bfeaff'));for(let i=0;i<9;i++)curve(-230+i*50,-70+10*sin(i),-190+i*46,-110-16*(i%2),-150+i*42,-58+8*sin(i*2),B('#fff3d0','#f2fcff'),15);
  for(const [a,b,r] of[[-120,-84,.3],[20,-52,-.2],[130,-88,.5]]){at(a,b,r);path('M-60 0Q-40-30 0-26Q50-30 62 4Q20 26-20 20Q-50 24-60 0Z',B('#b8503a','#9fc4e0'));path('M-44-4Q0-20 44 0',B('#e88a6a','#dff6ff'),6);done()}for(let i=0;i<14;i++)ring(-200+rand(i)*400,-100+70*rand(i+4),9+5*rand(i),B('#4fb84a','#8fe0d0'),6);dot(-30,-104,30,B('#e8303f','#c0a8e0'));dot(60,-98,22,B('#5fc84a','#b0f0e0'));
  path('M-300-60C-296 60-190 150-110 162H110C190 150 296 60 300-60C200 40-200 40-300-60Z',B('#f4f7ff','#cfeeff'));path('M40 20C180 14 260-20 300-60C296 60 190 150 110 162H20C80 120 80 60 40 20Z',B('#cdd6ee','#9fd0f0'));path('M-268 20Q0 120 268 20',B('#2f5fb8','#6fb0e0'),12);for(let i=0;i<7;i++)spark(-180+i*60,92-abs(i-3)*8,13,B('#2f5fb8','#6fb0e0'));path('M-120 162H120L104 192H-104Z',B('#cdd6ee','#9fd0f0'));
  if(bang>0){for(let i=0;i<11;i++){const xx=-270+i*54,h=(60+80*rand(i))*bang;path(`M${xx-17} ${-36+abs(i-5)*-5}L${xx} ${h-30+(5-abs(i-5))*14}L${xx+17} ${-36+abs(i-5)*-5}Z`,'#e8faff')}g.save();fade(bang*.5);path('M-230-20L-150 40L-170 100M-150 40L-90 30M190 0L140 60L170 110','#ffffff',7);g.restore()}
  if(mat){eyes(0,50,34,{gap:3.2,look,mood:bang,shut:o.shut});mouth(0,104,48,{smile:lerp(.8,-.4,bang),open:bang>.5?0:.3})}
  // đũa
  for(const d of[0,1]){line(150+d*34,-80,330+d*40,-330+d*30,B('#a8571c','#8fb0d0'),15);if(bang>.5)dot(330+d*40,-330+d*30,16,'#ffffff')}done()}
KZ.film({
'mot-ngay'(s){const dai=s.on('hóa đơn',1.3,.3,inOut),sang=s.on('Tháng mười một',1.5,.4,inOut),di=s.on('sau bốn mươi chín',2.2,.1,x=>smooth(x)),tia=s.on('đúng một ngày',1.7,.5,x=>x),lui=s.on('mới cách ta',1,.3,inOut);
  bg('#042f36','#0c6a62','#e8d07a');stars({seed:75,n:130,dx:-sang*300});glow(960,1100,900,'#ffe08a',.35);
  // đồng hồ ngày và đêm quay đúng một vòng ở nền
  {const X=960,Y=lerp(-500,420,lui),q=tia*TAU,R=330;if(lui>0){dot(X,Y,R+30,'#0a4a4a');dot(X,Y,R+16,'#ffd98a');g.save();g.translate(X,Y);g.rotate(q);g.beginPath();g.arc(0,0,R,-PI/2,PI/2);fill('#ffb84a');g.beginPath();g.arc(0,0,R,PI/2,PI*1.5);fill('#16316a');for(let i=0;i<10;i++)dot(-60-200*rand(i),(rand(i+4)-.5)*340,4+3*rand(i),'#fff');g.save();g.translate(180,0);g.rotate(-q);sun(0,0,62,{halo:1.4});done();g.save();g.translate(-180,0);g.rotate(-q);dot(0,0,58,'#dfe6ff');dot(24,-10,50,'#16316a');done();g.restore();for(let i=0;i<24;i++){const a=i*TAU/24;line(X+cos(a)*(R-6),Y+sin(a)*(R-6),X+cos(a)*(R-(i%6?30:56)),Y+sin(a)*(R-(i%6?30:56)),'#ffffff',i%6?5:10)}line(X,Y,X,Y-R+70,'#1c1433',18);dot(X,Y,26,'#1c1433')}}
  // pha một: shipper xòe hóa đơn
  if(sang<1){const X=lerp(560,-900,sang),Y=1180;g.save();g.translate(X-560,0);const rx=940,ry=560;for(let i=0;i<4;i++){const k=frac(s.t*.9+i/4);g.save();fade((1-k)*.4);dot(130-k*200,980-k*60,30+50*k,'#d9f2ff');g.restore()}fShipper(560,Y-60,1.72,{q:s.t*2,look:[.8,.1],open:s.t>.6?talk():.3,mood:.3,mohoi:1,tay:[196,-342]});g.restore()}
  const zm=smooth(sang*1.2-.2)*(1-lui),vxx=lerp(520,1690,di);camera(lerp(960,vxx+40,zm),lerp(540,720,zm),lerp(1,1.75,zm));if(sang>0&&lui<1){g.save();fade(min(1,sang*2)*(1-lui));fHanhTinh('khi',900,520,170,{seed:4,atmo:'#ffb06a',rot:.1});fHanhTinh('vanh',1330,500,92,{seed:9});fHanhTinh('bang',1640,560,64,{seed:6});fHanhTinh('da',560,560,40,{seed:2});g.restore()}
  // tờ hóa đơn: cuộn ra, dài mãi, thành con đường nối Trái Đất với Voyager
  const x0=lerp(905,210,sang),y0=lerp(500,820,sang),x1=lerp(lerp(1010,1900,dai),1700,sang),h=lerp(270,150,sang);const f=x=>y0+lerp(26,20,sang)*sin((x-x0)*.006+s.t*1.6)+lerp(0,-110,sang)*sin(clamp((x-x0)/(1700-x0))*PI)*-.35;
  g.beginPath();for(let x=x0;x<=x1;x+=20)g.lineTo(x,f(x)+12);for(let x=x1;x>=x0;x-=20)g.lineTo(x,f(x)+h+12);g.closePath();fill('#04202a55');g.beginPath();for(let x=x0;x<=x1;x+=20)g.lineTo(x,f(x));for(let x=x1;x>=x0;x-=20)g.lineTo(x,f(x)+h);g.closePath();fill('#fff6e0');
  for(let i=0;i<49;i++){const x=x0+60+i*(lerp(1900,1700,sang)-x0-130)/49;if(x>x1-20)break;const on=di*49>i;if(sang>.5)line(x,f(x)+h-20,x,f(x)+h-(i%10===9?74:48),on?'#ff6a2a':'#d9c6a0',9);else if(i%3===0){box(x,f(x)+36,40,18,'#19a090',4);box(x,f(x)+78,60,12,'#d9b98a',4);box(x,f(x)+106,44,12,'#d9b98a',4);box(x,f(x)+h-64,54,20,'#ff6a2a',4)}}
  if(sang<.95){at(x1,f(x1)+h/2,0);box(-26,-h/2-10,60,h+20,'#ead4a0',26);ring(4,0,20,'#b89a66',6);done()}
  if(sang>.2){const k=outBack((sang-.2)/.8),ex=210,vx=lerp(520,1690,di);earth(ex,f(230)-20,150*k,{spin:s.t*.05,atmo:'#8fe8ff'});eyes(ex+14,f(230)-44,30*k,{gap:2.8,look:[.9,-.1]});mouth(ex+14,f(230)+24,46*k,{smile:.6,open:tia>0?.5:0});
    const vy=f(vx)-150;g.save();fade(.6);for(let i=1;i<8;i++)dot(vx-150-i*46,vy+60+8*sin(i+s.t*4),9-i,'#ffffff');g.restore();fVoyager(vx,vy,.95*k,-.1+.05*sin(s.t*1.4),{mat:1,look:[-.6,.1]});if(di>.5){path(`M${vx-40} ${vy-20}Q${vx} ${vy+70+50*(di-.5)} ${vx+40} ${vy-20}Q${vx} ${vy+10} ${vx-40} ${vy-20}Z`,'#ffffff')}
    // hạt ánh sáng chạy thi với kim đồng hồ
    if(tia>0){const x=lerp(360,1600,tia),y=f(x)+34;line(360,f(360)+34,x,y,'#ffd23a',16);glow(x,y,130,'#ffe98a',1);dot(x,y,34,'#ffd23a');dot(x-6,y-6,22,'#fff6c8');eyes(x+4,y-4,9,{gap:2.8,look:[1,0]});for(let i=0;i<4;i++)line(x-60-i*26,y-22+i*14,x-120-i*30,y-22+i*14,'#fff6c8',6);if(tia>=1)burst(1610,y,s.hit('đúng một ngày')+.5-1.7,{r:300})}}
  done();  tag(960,1000,'1 ngày ánh sáng',{p:s.on('đúng một ngày',.45),size:74,b:'#0a4a4a',pad:36});tag(470,130,'11/2026',{p:s.on('hai nghìn không trăm',.45),size:64,b:'#e8503a',pad:30});vignette(.25,'#021f24')},
'bat-pho'(s){const mo=s.on('Cỡ tốc độ ấy',1.2,.3,inOut),bang=s.on('bát phở',2.2,.1,x=>smooth(x)),dem=s.on('bảy mươi ba nghìn',.6,.1);
  bg('#03143a','#0a4a8a','#5fc0e8');stars({seed:80,n:200,dx:-s.t*30});nebula(['#1f6fd8','#19b0c8'],{seed:19,a:.45});
  // ngôi sao gần nhất ở cuối con đường
  const k=1-mo;{const X=lerp(1500,1690,mo),Y=lerp(300,170,mo),r=lerp(90,52,mo);sun(X,Y,r,{c:'#ff6a4a',hot:'#ffc0a0',edge:'#c2202f',halo:2.4});eyes(X,Y-6,r*.17,{gap:3,look:[-.6,.4]});mouth(X,Y+r*.35,r*.36,{smile:.5,open:.3*abs(sin(s.t*2))})}
  if(k>0){g.save();fade(k);for(let i=0;i<34;i++){const q=i/33,x=lerp(-200,1450,1-pow(1-q,2)),y=lerp(1060,345,1-pow(1-q,2))+60*sin(q*7);at(x,y,-.38);box(-60*(1-q)-4,-11*(1-q)-2,120*(1-q)+8,22*(1-q)+4,'#ffd98a',8);done()}const mk=s.on('cách hơn',.9,.1);for(let i=0;i<4;i++){const h=outBack(clamp(mk*2-i*.3)),q=[.18,.38,.6,.82][i],x=lerp(-200,1450,1-pow(1-q,2)),y=lerp(1060,345,1-pow(1-q,2))+60*sin(q*7),z=(1-q)*1.3+.25;if(h>0){at(x,y,0,z*h);line(0,0,0,-190,'#dfe8ff',14);path('M0-190L130-150L0-104Z',['#ff6a2a','#ffd23a','#19c3c0','#ff4f8f'][i]);done()}}
    fShipper(lerp(560,760,s.t/3),1040,1.25,{q:s.t*16,rot:-.1,look:[.9,-.6],open:.3,mood:.8,mohoi:1});g.restore()}
  // bát phở trong thùng hàng, đông dần thành băng
  if(mo>0){const z=outBack(clamp(mo*1.1)),y=lerp(1500,650,mo);at(960,y,.03*sin(s.t*1.2),1);path('M-560-330L-430-430H430L560-330V330H-560Z','#0b5f68');path('M-520-300H520V330H-520Z','#0a3f4a');for(let i=0;i<8;i++)line(-460+i*130,-300,-460+i*130,320,'#0c4c58',8);const fr=bang;if(fr>0){g.save();fade(fr);for(let i=0;i<20;i++){const x=-500+i*52;path(`M${x-26} -300L${x} ${-300+(70+130*rand(i))*fr}L${x+26} -300Z`,'#dff8ff')}g.restore()}
    glow(0,20,460,mix('#ffb84a','#8fe8ff',bang),.6);softShadow(0,300,330,40,.5);fBatPho(0,110,1.12,{bang,look:[.6*sin(s.t*1.6),-.4+.3*bang],rot:.02*sin(s.t*30)*bang*(1-bang)*4});
    path('M-600 250H600V420H-600Z','#19c3c0');path('M-600 250H600V286H-600Z','#8ff0ee');for(const d of[-1,1])path(`M${d*560} -330L${d*(760)} -250L${d*760} 210L${d*600} 300Z`,'#12909a');
    if(fr>0)for(let i=0;i<26;i++){g.save();fade(fr);dot(-590+i*47,250,20+14*rand(i),'#ffffff');g.restore()}done();
    shock(960,y+60,s.hit('bát phở')-1.6,{r:900,c:'#dff8ff',w:40});for(let i=0;i<22;i++){const u=frac(s.t*.12+rand(i));g.save();fade(bang*.9);spark(W*rand(i+3),-40+u*1200,12+14*rand(i+9),'#ffffff',s.t+i);g.restore()}
    // tay shipper hà hơi ở mép
    if(bang>.4){const q=outBack((bang-.4)/.4);at(lerp(2300,1700,q),980,-.1,1.5);dot(-36,-40,104,'#d9d4f5');dot(-40,-45,98,'#fff');dot(-26,-36,78,'#ffb27d');eyes(-30,-40,17,{gap:3,look:[-.9,-.2],mood:1});path('M-90-14Q-30 10 30-14Q30 110-30 150Q-90 100-90-14Z','#ffffff');for(let i=0;i<4;i++)path(`M${-80+i*30} 60l12 ${60+20*(i%2)}l12-60z`,'#bfeaff');mouth(-30,8,30,{open:.3+.2*sin(s.t*20)});ring(-26,-36,82,'#ff9a4a',13);done()}}
  if(mo>.3)tag(520,190,'73.000 năm',{p:dem,size:96,b:'#e8503a',pad:42});vignette(.3,'#021033')},
'doi-tra-loi'(s){const gui=s.hit('Nhắn tin')+.1,doi=s.on('đợi trả lời',s.d-s.at('đợi trả lời')-.9,.6,x=>x),t1=clamp((doi-.02)/.18),t2=clamp((doi-.25)/.2),t3=clamp((doi-.5)/.22),reo=s.p>.93;
  // bốn mùa rồi băng hà, rồi rêu
  const tr=(a,b,c,d)=>mix(mix(mix(a,b,t1),c,t2),d,t3),nh=doi>0&&doi<.9?doi*34:0,ng=nh?.5+.5*cos(nh*1.4):1;bg(tr('#5fc8f0','#ff9a5a','#a8cfe8','#ffd98a'),tr('#c8f0e0','#ffd9a0','#e8f6ff','#dff0c0'));
  if(nh){const a=nh*1.4;sun(960+900*sin(a),620-520*cos(a),70,{halo:1.8});g.save();fade(.45*(1-ng));box(-10,-10,1940,1100,'#0a1a4a');g.restore()}else sun(1540,240,90);
  g.save();fade(.55);fNganHa(1180,230,420,{sq:.36,tilt:-.25,rot:s.t*.05+nh*.1,c:['#7a8bff','#ff9fc8','#fff0b0'],key:'nh9'});g.restore();clouds(5,{y0:60,y1:300,a:.7*(1-t2*.4),sp:.006+(nh?.05:0),t:s.t+nh});
  peaks(700,tr('#5a9a8a','#b0704a','#8fb0cc','#6a9a7a'),{h:260,seed:5,n:5,snow:t2>.3?'#ffffff':null});hills(720,tr('#4fbf6a','#d98a3a','#e8f4ff','#7ab84a'),{seed:21,amp:50});
  // sông băng tràn tới rồi rút
  const ba=t2*(1-t3);if(ba>0){const x=lerp(2300,1230,ba);path(`M${x} 1100L${x+60} 560L${x+190} 430L${x+300} 520L${x+430} 360L${x+620} 470L2600 400V1100Z`,'#8fd0f0');path(`M${x} 1100L${x+60} 560L${x+190} 430L${x+240} 760L${x+200} 1100Z`,'#dff6ff');path(`M${x+300} 520L${x+430} 360L${x+480} 700L${x+400} 1100H${x+300}Z`,'#c0eaff')}
  path('M-300 840Q900 780 2300 850V1300H-300Z',tr('#3aa85a','#c9702f','#ffffff','#5a9a3a'));if(t2<.5)grass(860,tr('#5fd07a','#e8a04a','#ffffff','#7ab84a'),{n:70,h:46});
  // cây đổi mùa
  for(const [x,z] of[[250,1.5],[1690,1.25]]){at(x,870,.02*sin(s.t*2),z);path('M-18 0L-10-180H10L18 0Z','#6b3f3c');for(const d of[-1,1])curve(0,-100,d*40,-140,d*70,-200,'#6b3f3c',11);const la=(1-t2)+t3*.7;if(la>.05){dot(-58,-210,72*la,dark(tr('#2fbf71','#e8702a','#e8702a','#5fae3a'),.15));dot(60,-200,66*la,dark(tr('#2fbf71','#e8702a','#e8702a','#5fae3a'),.2));dot(0,-260,94*la,tr('#2fbf71','#ff8f3a','#ff8f3a','#7ac84a'))}else{}if(ba>.4)for(const d of[-1,0,1])oval(d*60,-206-(d?0:40),46,13,'#ffffff');done()}
  if(t1>0&&t2<.8)for(let i=0;i<22;i++){const u=frac(s.t*.5+rand(i));g.save();fade(t1*(1-t2));at(W*frac(rand(i+4)+u*.3),200+u*800,s.t*4+i);oval(0,0,17,9,['#ff8f3a','#e8502a','#ffc93d'][i%3]);done();g.restore()}
  if(ba>.1)for(let i=0;i<60;i++){const u=frac(s.t*.6+rand(i));g.save();fade(ba);dot(W*frac(rand(i+4)+u*.2),-20+u*1120,5+7*rand(i),'#ffffff');g.restore()}
  // người đợi trên gốc cây, dần hóa tượng
  const da=smooth(t3*1.6),px=820,py=930;box(px-80,py-120,160,130,'#8a5a3a',12);oval(px,py-120,80,20,'#d9a66a');ring(px,py-120,0,'#fff');
  const st=c=>mix(c,'#9aa39a',da);folk(4,px,py,2,{pose:'sit',look:doi>0?[1,.2]:[.7,-.5],open:gui>0&&gui<1.2?.5:0,smile:lerp(.8,-.3,clamp(doi*3)),mood:.5,shut:da>.5?1:undefined,t:da>.5?0:undefined,rh:doi>0?[46,-58]:[96,-150],lh:doi>0?[36,-150]:[-40,-40],c:{skin:st('#f39a72'),hair:st(mix('#40245c','#f4f0ff',t1)),top:st('#e8503a'),leg:st('#2f5fb8')}});
  if(t1>.2&&da<.9){const L=lerp(20,150,t1);g.save();fade(1-da);path(`M${px-44} ${py-316}Q${px+20} ${py-270} ${px+72} ${py-316}Q${px+50} ${py-316+L*1.6} ${px+10} ${py-300+L*1.9}Q${px-40} ${py-316+L*1.4} ${px-44} ${py-316}Z`,'#f4f0ff');g.restore()}
  if(ba>.3){oval(px+6,py-452,66,22*ba,'#ffffff');oval(px-20,py-206,60,16*ba,'#ffffff')}
  if(da>0){for(const [x,y,r] of[[-30,-440,44],[40,-410,26],[-70,-190,34],[60,-110,30],[-90,-20,60],[90,0,50]])blob(px+x,py+y,r*da,x%20?'#4f9a3a':'#7ac84a',{seed:r,amp:.16,t:0});if(da>.7){const sx=px-60+60*frac(s.t*.2);at(sx,py-484,0,.8);oval(6,-4,34,10,'#ffcf9a');dot(-4,-24,24,'#c2703a');ring(-4,-24,13,'#7a3f1c',5,0,5);line(34,-8,44,-30,'#ffcf9a',5);dot(44,-31,5,'#3a1a1a');done()}}
  // điện thoại bàn
  const rx=1090,rr=reo?.09*sin(s.t*44):0;box(rx-90,py-150,180,24,'#a8683a',8);for(const d of[-1,1])box(rx+d*70-9,py-130,18,140,'#7a4a2a',4);at(rx,py-150,rr);path('M-84 0L-62-84H62L84 0Z',mix('#e8303f','#a8705a',da*.6));path('M-84 0L-62-84H-10L-20 0Z',mix('#ff6a6a','#c08a70',da*.6));dot(0,-38,32,'#fff6e0');for(let i=0;i<8;i++)dot(22*cos(i*TAU/8),-38+22*sin(i*TAU/8),4.5,'#5a1a1a');path('M-92-92Q-92-132 0-132Q92-132 92-92L56-84Q50-106 0-106Q-50-106-56-84Z',mix('#c2202f','#8a5a4a',da*.6));if(da>.4)blob(-40,-126,26*da,'#5fae3a',{seed:3,t:0});done();if(reo)for(const d of[-1,1])for(let i=0;i<3;i++)curve(rx+d*(120+i*34),py-290,rx+d*(150+i*40),py-230,rx+d*(120+i*34),py-170,'#ff6a2a',9);
  // tin nhắn bay lên trời
  if(gui>0&&gui<3.4){const k=clamp(gui/2.6),p=quad([1080,640],[1500,360],[1180,230],inOut(k)),z=lerp(1.2,.12,k);if(k<1){at(p[0],p[1],.2*sin(s.t*4),z);box(-80,-56,160,112,'#ffffff',14);path('M-80-50L0 16L80-50','#ff8a3d',10);done();for(let i=0;i<3;i++)ring(p[0],p[1],(60+i*40)*z*1.6,'#ffffff',7*z,-2.6,-.6)}else burst(1180,230,(gui-2.6),{r:160,c:['#fff','#ffe08a']})}
  tag(1500,170,'≈ 150.000 năm',{p:s.on('một trăm năm mươi',.5),size:78,b:'#1c3a5a',pad:36});vignette(.2)},
'vung-trong'(s){const ban=s.on('Nhưng có mô hình',1.1,.3,inOut),dong=s.on('đông khách',1.8,.7,x=>smooth(x)),vang=s.on('chỉ là ta',1.5,.2,inOut);
  if(ban<1){ // Bàn Tính ôm đồng hồ cát cãi
    bg('#0b4a3a','#1f8f5a','#e8e07a');for(let i=0;i<7;i++){g.save();fade(.18);poly([[i*320-200,-20],[i*320-40,-20],[i*320-240,1100],[i*320-400,1100]],'#f8ffb0');g.restore()}camera(lerp(960,1100,ban),540,lerp(1.02,1.3,ban)+.03*s.p);
    path('M-100 900H2020V1200H-100Z','#0f5a3f');path('M-100 900H2020V920H-100Z','#ffd35c');const lt=1.1+.02*sin(s.t*2),kk=frac(s.t*.18);at(1330,900,.04*sin(s.t*1.6)*(s.hit('thời gian')>0?2:1),1.25);for(const y of[-620,-40])box(-190,y,380,46,'#a8571c',16);for(const y of[-620,-40])box(-190,y,380,15,'#e0904a',10);for(const d of[-1,1])box(d*160-12,-580,24,550,'#c9702f',8);
      path('M-130-574H130C130-430 30-380 22-320C30-260 130-200 130-40H-130C-130-200-30-260-22-320C-30-380-130-430-130-574Z','#e8fff266');path(`M${-118+kk*50} ${-500+kk*100}H${118-kk*50}C90-400 24-376 16-324H-16C-24-376-90-400 ${-118+kk*50} ${-500+kk*100}Z`,'#ffc93d');path(`M-128-44Q0 ${-160-130*kk} 128-44Z`,'#ffc93d');for(let i=0;i<9;i++)dot(3*sin(i*3+s.t*9),-320+frac(s.t*1.5+i/9)*230,5,'#ffe08a');path('M-130-574H130C130-430 30-380 22-320C30-260 130-200 130-40H-130C-130-200-30-260-22-320C-30-380-130-430-130-574Z','#ffffff',9);done();
    const dp=s.hit('thời gian');fBanTinh(640,985,1.2,{chay:.5+.5*sin(s.t*3),look:[.8,.1+.3*sin(s.t*3)],mood:-.6,open:talk(),smile:.1,lh:[-250,-160+20*sin(s.t*5)],rh:[380,-330+30*sin(s.t*8)]});leafy(40,1130,1.1,.4,{a:'#0a3a2a',b:'#1f7a4a'});done()}
  if(ban>0){ // bản đồ Ngân Hà ban đêm như thành phố nhìn từ trên cao
    g.save();g.beginPath();g.arc(960,540,ban*1150,0,TAU);g.clip();bg('#03101f','#06223a','#0a3348');const vx=1420,vy=720;camera(lerp(960,vx,vang),lerp(540,vy,vang),lerp(1,3.1,vang));
    g.save();fade(1-vang*.6);fNganHa(960,540,900,{sq:.62,tilt:-.12,rot:.4,c:['#0f5a7a','#1f8f8a','#ffd98a'],key:'nh10'});g.restore();
    const P=[];for(let a=0;a<4;a++)for(let i=0;i<13;i++){const k=i/12,th=a*PI/2+.5+k*3.3+.4,R=130+640*k;P.push([960+cos(th)*R,540+sin(th)*R*.62,a,i])}
    P.forEach(([x,y,a,i],j)=>{const dd=hypot(x-vx,(y-vy)*1.3);if(dd<230)return;const on=clamp(dong*2.4-rand(j)*1.3);if(i&&j){const [u,v]=P[j-1];if(hypot(u-vx,(v-vy)*1.3)>=230&&on>.2){line(u,v,x,y,alpha('#ffb84a',.55*on),5);const q=frac(s.t*.35+rand(j));dot(lerp(u,x,q),lerp(v,y,q),6,'#ffffff')}}if(on>0){glow(x,y,95*on,'#ffb04a',.7);for(let n=0;n<13;n++){const an=rand(j*13+n)*TAU,qq=62*sqrt(rand(j+n*7));dot(x+cos(an)*qq,y+sin(an)*qq*.7,(3+5*rand(n+j))*outBack(on),['#ffd98a','#fff6d0','#8fffe0','#ff9a5a'][(n+j)%4])}}});
    // xóm vắng: một ngọn đèn đường, một ngôi nhà
    g.save();g.setLineDash([12,12]);g.beginPath();g.ellipse(vx,vy,205,150,0,0,TAU);pen(alpha('#8fd8ff',.7*clamp(dong*3-1)),4);g.setLineDash([]);g.restore();
    glow(vx,vy-6,60,'#ffd98a',.5+.12*sin(s.t*9));dot(vx,vy,13*(1-vang)+.1,'#6fd0ff');if(vang>0){at(vx,vy+30,0,vang*.32);oval(0,150,560,70,'#0d3f3a');oval(0,140,540,60,'#145a4a');for(let i=0;i<7;i++)curve(-420+i*130,140,-410+i*130,110,-396+i*130+6*sin(s.t*2+i),94,'#2f8a5a',9);earth(0,10,150,{spin:.12,atmo:null});eyes(8,-14,30,{gap:2.8,look:[.9*sin(s.t*1.3),-.4],mood:.8});mouth(8,50,40,{smile:-.4});line(250,150,250,-190,'#dfe8ff',14);curve(250,-190,250,-240,180,-236,'#dfe8ff',14);poly([[150,-220],[206,-220],[330,140],[-20,140]],'#ffe9a033');dot(180,-222,24,'#fff6c8');glow(180,-216,130,'#ffe08a',.8);for(let i=0;i<3;i++)dot(180+50*cos(s.t*4+i*2),-200+30*sin(s.t*5+i*2),5,'#fff');box(-330,60,120,14,'#a8683a',4);box(-320,74,12,70,'#7a4a2a');box(-232,74,12,70,'#7a4a2a');box(-330,10,120,14,'#a8683a',4);done()}
    done();g.restore()}
  vignette(.35,'#02101c')},
});

// ==== src/64-dom.js
// ===== ĐOM RA LÀM CHỨNG: đồng lúa đêm, xanh lục và lam =====
KZ.enter({'mot-phan-nghin':{type:'push',dir:'left',len:.6},'lo-nhau':{type:'zoom',x:960,y:470,len:.8},'mat-trang-bang':{type:'push',dir:'up',len:.7},'cai-tran':{type:'iris',x:960,y:760,len:.7}});
const fLua=(y,o={})=>{const {n=70,h=230,c='#0f5a4a',b='#c9b45a',dx=0,seed=1}=o;for(let i=0;i<n;i++){const x=(i+rand(seed+i))*(W+300)/n-150-dx,hh=h*(.65+.6*rand(seed+i*3)),v=22*sin(T*1.1+i*.35+x*.004);g.beginPath();g.moveTo(x-7,y);g.quadraticCurveTo(x+v*.3,y-hh*.6,x+v+22,y-hh);g.quadraticCurveTo(x+v*.3+8,y-hh*.5,x+7,y);fill(i%3?c:lite(c,.14));for(let j=0;j<5;j++)oval(x+v+22+j*7,y-hh+j*13-6,9,5,b,.9)}};
function fDongQue(o={}){const {c=['#03152e','#0a3f5a','#1f8a7a'],trang=1,nui=1}=o;bg(...c);stars({seed:90,n:170});if(trang){glow(1500,220,300,'#dff6d0',.45);dot(1500,220,74,'#f6f8dc');dot(1480,204,16,'#dfe4b8');dot(1526,240,11,'#dfe4b8')}
  if(nui){hills(660,'#0a4654',{seed:31,amp:70});hills(720,'#0b5250',{seed:33,amp:40})}
  // rặng tre, nhà sàn sáng đèn, đống rơm
  for(let i=0;i<9;i++){const x=90+i*34,v=10*sin(T*.8+i);fDay([[x,800],[x+v*.3,620],[x+v+20,420-30*(i%3)]],'#0c3f3a',11);for(let j=0;j<5;j++)oval(x+v*.6+14+(j%2?26:-20),470+j*52-30*(i%3),32,7,'#0f5a48',j%2?.5:-.5)}
  poly([[1130,640],[1240,560],[1350,640]],'#07302f');box(1156,640,168,86,'#0a3a38');box(1186,662,36,40,'#ffd98a',4);box(1256,662,36,64,'#ffb84a',4);glow(1230,690,150,'#ffc96a',.4);for(let i=0;i<4;i++)box(1160+i*50,726,9,50,'#07302f');
  path('M420 800Q430 640 520 640Q610 640 622 800Z','#8a7a3a');path('M420 800Q430 640 520 640Q540 700 500 800Z','#a8964a');line(520,640,520,596,'#6b5a2a',9)}
const fDauRom=(x,y,z)=>{at(x,y,0,z);path('M-110 0Q-100-190 0-190Q100-190 112 0Z','#8a7a3a');path('M-110 0Q-100-190 0-190Q26-110-20 0Z','#b8a050');for(let i=0;i<5;i++)curve(-80+i*36,-20,-60+i*30,-90,-30+i*16,-160,'#6b5a2a',5);line(0,-190,0,-236,'#6b5a2a',9);done()};
KZ.film({
'dom-khai'(s){const ha=s.on('Đom xin kể',1.5,.35,inCubic),len=s.on('cậu thư ký',.9,.2,inOut),ve=s.hit('Đom xin kể');fDongQue();fLua(1120,{h:300,seed:4});
  // hai nửa phòng xử đổ xuống như phông sân khấu, để lộ cánh đồng
  if(ha<1)for(const d of[0,1]){g.save();if(ha>0){g.translate(d?W:0,1080);g.rotate((d?1:-1)*ha*1.5);g.translate(d?-W:0,-1080)}g.beginPath();g.rect(d?960:-700,-300,1660,1700);g.clip();camera(960,540,1.06);fToa({look:[0,.1],cuoi:.4});if(!d)fCanCan(960,690,.66,{look:[-.2,.8],bua:0,smile:.4});else fCanCan(960,690,.66,{look:[-.2,.8],bua:0,smile:.4});fBuc(960,872,.76);done();if(ha>0){line(960,-300,960,1100,'#ffc93d',14)}g.restore()}
  if(ha>.6)for(const d of[-1,1])puff(960+d*760,1060,(ha-.6)*2.4,{r:360,n:11,c:'#8fd8c0'});
  // bục nhân chứng nhỏ: Đom đặt sổ bút, bay lên
  const by=lerp(1080,1090,ha);path(`M730 ${by-210}H1190L1230 ${by+60}H690Z`,'#8a4a1c');path(`M730 ${by-210}H1190L1196 ${by-170}H724Z`,'#c9702f');box(700,by-250,520,44,'#ffc93d',14);box(700,by-250,520,14,'#ffe9a0',8);
  const sx=lerp(1010,1080,len),so=smooth((s.hit('cậu thư ký')+.1)/.4);at(sx,by-lerp(330,262,so),lerp(-.5,0,so)+.0,1);box(-90,-22,180,24,'#e8503a',6);box(-84,-30,168,14,'#fff6e0',4);line(40,-40,120,-52,'#19c3c0',10);done();
  const X=lerp(560,940,len),Y=lerp(560,520,len)-130*sin(len*PI)-40*smooth(ha);glow(X,Y+70,520*(.4+.6*ha),'#ffe04a',.5);dom(X,Y,lerp(1.5,2.1,len),{look:len<1?[.9,.1]:[.1,0],open:ve>0?talk():0,smile:.9,mood:.2,glow:.35+.6*ha,lh:ve>.2?[-96,-40+16*sin(s.t*6)]:undefined,rh:so<.9?[92,70]:ve>.2?[96,-46+16*sin(s.t*6+1)]:undefined});
  if(ha>.3)for(let i=0;i<16;i++){const k=max(0,sin(s.t*2+i*2.4)),x=W*rand(i+3),y=560+420*rand(i+8);glow(x,y,40*k*ha,'#ffe86a',.9);dot(x,y,6*k*ha,'#fffbd0')}vignette(.35,'#02101c')},
'dong-dem'(s){const tat=s.at('vừa tắt'),loe=s.at('mới lóe'),mot=s.at('mỗi con đom đóm');fDongQue();camera(lerp(900,1010,s.p),lerp(600,560,s.p),lerp(1.2,1.05,s.p));fLua(960,{h:210,seed:9,c:'#0d4f48'});
  // họ hàng xa: chớp lệch nhịp, chẳng con nào trùng con nào
  for(let i=0;i<38;i++){const k=pow(max(0,sin(s.t*1.9+i*2.399)),5),x=-60+2040*rand(i+3),y=470+430*rand(i+8)+16*sin(s.t+i);if(k>.02){glow(x,y,95*k,'#e8ff6a',.9);dot(x,y,9*k,'#fffde0')}else dot(x,y,3.5,'#07282a')}
  const A=bump(s.t,mot-.1,mot+.25,tat-.05,tat+.15),B=seg(s.t,loe-.1,loe+.2),D=(x,y,z,on,dir,hat,t0)=>{if(on>0)glow(x,y+90*z,620*on,'#ffe85a',.55);dom(x,y,z,{glow:on,shut:on<.35?1:0,look:[.7*dir,.1],smile:on>.4?.9:.05,open:on>.6?.5:0,mood:on>.4?.3:0,dir,hat,t:s.t+t0})};
  const nonla=()=>{path('M-128-92Q0-150 128-92L0-200Z','#d9b96a');path('M-128-92Q0-150 128-92Q0-122-128-92Z','#a8863a');path('M-128-92L0-200L-30-118Z','#f0d890')};const khan=()=>{path('M-88-70C-84-140 84-140 88-70Q0-110-88-70Z','#e8503a');for(let i=0;i<5;i++)dot(-52+i*26,-98-8*(i%2),6,'#fff1cf')};
  D(610,520+10*sin(s.t*2),1.7,A,1,nonla,0);D(1370,470+12*sin(s.t*1.7),1.75,B,-1,khan,3);
  // Đom nhỏ của tòa tất tả chạy giữa hai người bà con, tới nơi thì họ đã tắt
  const k=smooth((s.t-tat+.25)/(loe-tat+.1)),X=s.t<tat-.25?lerp(1050,840,smooth((s.t-mot)/(tat-mot-.3))):lerp(840,1130,k),Y=760-80*abs(sin(s.t*6));dom(X,Y,.8,{dir:s.t<tat-.25?-1:1,look:[.8,-.4],mood:.8,open:.5,glow:.6});for(let i=0;i<3;i++)line(X-(s.t<tat-.25?-1:1)*(110+i*34),Y+i*24,X-(s.t<tat-.25?-1:1)*(160+i*40),Y+i*24,'#ffffff77',6);
  done();fLua(1180,{h:330,n:46,seed:14,c:'#07383a',b:'#8a8a3a'});vignette(.35,'#02101c')},
'mot-phan-nghin'(s){const dem=s.on('vào một đêm',s.at('chưa tới')-s.at('vào một đêm')-.2,.5,x=>x),soi=s.on('chưa tới',1.1,.35,inOut),loe=s.hit('một phần nghìn giây'),k=smooth(dem);
  const sang=smooth((k-.8)/.2);bg(mix('#02101f','#1f6a8a',sang),mix('#08384f','#ff9a5a',sang),mix('#1a7a70','#ffe08a',sang));
  // vòm sao quay kéo thành vệt quanh cực trời
  g.save();fade(1-.75*sang);for(let i=0;i<90;i++){const R=90+1150*sqrt(rand(i+2)),a=rand(i+40)*TAU+k*2.6,l=.05+.5*bump(k,.02,.2,.8,1);g.beginPath();g.arc(960,980,R,a-l,a);pen(alpha(['#ffffff','#ffe9b8','#9fe8ff'][i%3],.75),2+3*rand(i+9));dot(960+cos(a)*R,980+sin(a)*R,3+3*rand(i+5),'#fff')}g.restore();
  const tc=Math.PI*(1.06-1.12*k),mx=960+800*cos(tc),my=900-720*sin(tc);
  // vệt cung của cả đêm: Ngân Hà từ bé tới già
  g.beginPath();g.arc(960,900,0,0,.01);for(let i=0;i<=80;i++){const a=PI*(1.06-1.12*i/80);if(i/80<=k)dot(960+800*cos(a),900-720*sin(a),i%10?4:11,'#ffe98a')}
  if(soi<1){for(const [q,r] of[[.1,120],[.42,210],[.76,270]]){const h=outBack(clamp((k-q)/.08));if(h>0){const a=PI*(1.06-1.12*q);fNganHa(960+800*cos(a),900-720*sin(a),r*h,{sq:.7,tilt:-.3,rot:s.t*.2,c:['#3a8bff','#ffb0c8','#fff0b0'],key:'nh11'})}}glow(mx,my,300,'#f6ffd8',.6);dot(mx,my,96,'#f6f8dc');dot(mx-40,my+34,17,'#dfe4b8');dot(mx+46,my-40,13,'#dfe4b8');mouth(mx,my+26,34,{smile:.6});eyes(mx,my-8,17,{gap:3,shut:sang>.6?0:.0,look:[.6,.2]})}
  hills(860,mix('#07303a','#2a6a4a',sang),{seed:31,amp:50});path('M-100 900Q900 850 2020 910V1200H-100Z',mix('#062a2c','#3a8a4a',sang));
  // nhà, người ngủ gật dưới hiên với đồng hồ quả lắc
  if(soi<1){fDauRom(330,960,1.1);fDauRom(1640,950,.8);at(960,950,0,1.5);poly([[-230,-170],[0,-330],[230,-170]],'#7a3a1c');poly([[-230,-170],[0,-330],[-30,-170]],'#a8571c');box(-180,-170,360,170,'#c9905a');box(-150,-130,90,130,'#5a2f14',5);box(60,-130,90,80,'#ffd98a',5);line(105,-130,105,-50,'#7a3a1c',6);line(60,-90,150,-90,'#7a3a1c',6);dot(0,-216,40,'#fff6e0');ring(0,-216,40,'#ffc93d',8);line(0,-216,24*sin(k*TAU*5),-216-24*cos(k*TAU*5),'#1c1433',6);line(0,-216,15*sin(k*TAU*.8),-216-15*cos(k*TAU*.8),'#1c1433',8);done()}
  fLua(1120,{h:200,n:60,seed:5,c:mix('#08403a','#4fa83a',sang),b:mix('#8a8a3a','#ffd35c',sang)});
  // kính lúp soi đúng khoảnh khắc cuối đêm
  if(soi>0){const R=430,z=outBack(soi),X=960,Y=470;at(X,Y,0,z);dot(10,14,R+34,'#02101f66');dot(0,0,R+30,'#ffc93d');dot(0,0,R,'#02101f');clip(()=>g.arc(0,0,R,0,TAU),()=>{box(-R,-R,2*R,2*R,vgrad(-R,R,'#03152e','#0a3f5a'));const fl=loe>-.05?exp(-max(0,loe)*1.2):0;for(let i=0;i<9;i++){const x=-400+i*100;line(x,190,x,i%4?230:260,'#8fe8ff',i%4?5:9)}line(-420,190,420,190,'#8fe8ff',7);glow(0,-20,420*(.35+.65*fl),'#fff6a0',.35+.6*fl);const q=loe>-.05?1:.5;at(0,20,0,.92);earth(0,0,118,{spin:.1+s.t*.03,atmo:'#ffe98a'});eyes(4,-6,26,{gap:2.8,look:[0,-.8]});mouth(4,48,40,{open:.4,smile:.7});at(0,-112,.12*sin(s.t*4));line(0,0,0,-46,'#dfe6ff',11);path('M-86-108Q0 14 86-108Q0-74-86-108Z','#dfe6ff');oval(0,-108,86,20,'#ffffff');line(0,-100,0,-150,'#dfe6ff',6);dot(0,-154,10,'#ff4f8f');done();for(let i=0;i<3;i++){const u=frac(s.t*.7+i/3);ring(0,-262,40+u*160,alpha('#8fffe0',.9*(1-u)),8,-2.5,-.6)}done()});ring(0,0,R+15,'#fff0b0',5,3.4,5);done();shock(960,470,loe,{r:900,c:'#fff6c0',w:46});tag(960,975,'< 1/1.000 giây',{p:s.on('một phần nghìn',.45),size:84,b:'#0a4a5a',pad:40})}
  vignette(.3,'#02101c')},
'lo-nhau'(s){const sg=s.at('sáng lên'),tt=s.at('rồi tắt'),ch=s.at('chưa từng'),a=bump(s.t,.05,.5,tt-.05,tt+.5),b=seg(s.t,ch-.1,ch+.6)*(1-seg(s.t,s.d-1.1,s.d-.5)),lui=smooth((s.t-ch)/2.5);
  bg('#010b14','#052a35','#0a4a4a');nebula(['#0f5a6a','#0a3f5a','#1f6a4a'],{seed:23,a:.45});stars({seed:95,n:120,a:.6});
  // hàng nghìn ngọn đèn khác chớp rồi tắt, không cái nào cùng lúc
  for(let i=0;i<60;i++){const k=pow(max(0,sin(s.t*1.5+i*2.399)),9)*smooth(s.t/2),x=W*rand(i+5),y=H*rand(i+15);if(k>.03){glow(x,y,60*k,i%2?'#ffd96a':'#7dffe0',.8);dot(x,y,6*k,'#fff')}}
  camera(lerp(780,960,lui),540,lerp(1.28,1,lui));
  const HT=(x,y,r,d,on,c1,c2,win,seed)=>{glow(x,y,r*1.7,win,.5*on);const goc=d>0?-.35:PI+.35;
    // thành phố mọc ở rìa hướng về nhau
    for(let i=-5;i<=5;i++){const an=goc+i*.125,h=r*(.22+.3*rand(seed+i+9));at(x+cos(an)*r*.97,y+sin(an)*r*.97,an+PI/2);box(-r*.055,-h,r*.11,h+12,mix('#06202a',c2,.25+.5*on),4);for(let j=0;j<h/18-1;j++)for(const e of[-1,1])if(rand(seed+i*7+j*3+e)<.8){const lit=on*2.2-rand(seed+i+j*5)>.4;box(e*r*.026-4,-h+10+j*18,8,10,lit?win:'#04141c',2)}if(i%3===0){line(0,-h,0,-h-24,'#0a2a35',4);if(on>.5)dot(0,-h-26,6,'#ff4f5e')}done()}
    sphere(x,y,r,mix('#0a2a35',c1,.22+.7*on),{ang:d>0?-2.6:-.6,draw(R){for(let i=0;i<8;i++){const q=rand(seed+i)*TAU,w=R*.8*rand(seed+i+5);blob(cos(q)*w,sin(q)*w,R*(.13+.15*rand(i)),mix('#06202a',c2,.25+.6*on),{seed:i,t:0});if(on>0)for(let j=0;j<4;j++)dot(cos(q)*w+30*rand(j+i),sin(q)*w+26*rand(j+i+4),5*on,win)}}});
    eyes(x+d*r*.2,y-r*.08,r*.15,{gap:2.7,look:[d*.9,-.1],mood:on>.5?.2:.8,shut:on<.12?1:undefined,seed});mouth(x+d*r*.2,y+r*.26,r*.3,{smile:on>.5?.9:-.3,open:on>.6?.5:0});
    // vẫy đèn về phía bên kia
    const hx=x+d*r*1.42,hy=y-r*.5+(on>.3?46*sin(s.t*8):60);limb(x+d*r*.86,y+r*.35,on>.15?hx:x+d*r*1.1,on>.15?hy:y+r*.8,r*.5,r*.5,d>0?1:-1,mix('#0a2a35',c1,.3+.6*on),r*.14);if(on>.15){glow(hx,hy-30,210*on,win,.9);box(hx-24,hy-66,48,60,'#7a4a14',8);box(hx-17,hy-58,34,44,win,5)}};
  HT(400,640,290,1,a,'#e8703a','#ffb04a','#ffe08a',3);HT(1520,430,270,-1,b,'#1f9a9a','#6fe8d0','#c8fff0',21);
  // tia đèn đi được nửa đường thì chỉ còn bóng tối
  if(a>.2){g.save();fade(.32*a);poly([[830,470],[1330,250],[1330,560]],hgrad(830,1330,'#ffe08a',alpha('#ffe08a',0)));g.restore()}if(b>.2){g.save();fade(.32*b);poly([[1110,340],[600,240],[600,640]],hgrad(1110,600,'#c8fff0',alpha('#c8fff0',0)));g.restore()}
  if(b>.1&&a<.1)for(let i=0;i<3;i++)smoke(560+i*40,450-i*20,{n:4,h:130,w:14,c:'#3a5a60'});
  done();vignette(.45,'#01060c')},
'mat-trang-bang'(s){const mo=s.on('Ơ-rô-pa',.55,.1,outBack),rot=s.on('có lẽ giấu',1,.1,inOut),day=s.on('gấp đôi',1.8,.9,x=>x);
  bg('#ffd9a0','#ff9f5f','#e0603f');for(let i=0;i<8;i++){const y=-40+i*150;path(`M-100 ${y}Q960 ${y+90+30*sin(s.t*.4+i)} 2020 ${y}V${y+90}Q960 ${y+190+30*sin(s.t*.4+i)}-100 ${y+90}Z`,['#ffe9c0','#f2a066','#fff1d8','#e8805a'][i%4])}g.save();fade(.9);oval(1580,840,310,130,'#c2483a');oval(1580,840,230,90,'#e8705a');oval(1560,825,130,46,'#ffb08a');g.restore();
  camera(960,lerp(520,560,rot),lerp(1.12,1,rot));
  const X=960,Y=lerp(500,330,rot),R=lerp(310,225,rot),g2=mo*.42;glow(X,Y,R*1.8,'#ffffff',.45);
  // bên trong: đại dương xanh, lõi đá
  if(mo>0){dot(X,Y,R*.94,'#0f6fc8');dot(X-R*.05,Y-R*.06,R*.86,'#2fa8f0');for(let i=0;i<5;i++)fish(X-R*.6+((i*97+s.t*60)%(R*1.2)),Y-R*.4+i*R*.18,.26,{c:['#ffd35c','#ff8a7a'][i%2],f:'#fff',seed:i});dot(X,Y,R*.42,'#8a4a3a');dot(X-R*.05,Y-R*.06,R*.36,'#b8653f');glow(X,Y+R*.1,R*.4,'#ffb04a',.5)}
  for(const d of[-1,1]){at(X+d*R*g2*1.5,Y+R*g2*.2,d*g2*.9);g.beginPath();g.moveTo(0,-R);for(let i=1;i<9;i++)g.lineTo((i%2?16:-16)*R/260,-R+i*R*2/9);g.lineTo(0,R);g.arc(0,0,R,PI/2,-PI/2,d>0);g.closePath();g.save();g.clip();dot(0,0,R,'#cfe6f2');dot(-R*.12,-R*.14,R*.9,'#f4fbff');for(let i=0;i<9;i++){const q=rand(i+3)*TAU,w=R*.8*sqrt(rand(i+12));oval(cos(q)*w,sin(q)*w,R*(.1+.14*rand(i)),R*.05,'#d8c0b0',rand(i)*3)}for(let i=0;i<17;i++){const a=rand(i*3+1)*TAU,b=a+PI*(.6+.7*rand(i+20)),m=(rand(i+9)-.5)*R*1.1;curve(cos(a)*R,sin(a)*R,m,(rand(i+31)-.5)*R*1.1,cos(b)*R,sin(b)*R,i%3?'#b8603f':'#dc9a78',(i%4?5:11)*R/260)}g.restore();if(mo>.05){g.beginPath();g.moveTo(0,-R);for(let i=1;i<9;i++)g.lineTo((i%2?16:-16)*R/260,-R+i*R*2/9);g.lineTo(0,R);pen('#ffffff',16)}done()}
  if(mo<.4){eyes(X,Y-10,42,{gap:2.9,look:[.4*sin(s.t),.1]});mouth(X,Y+90,60,{smile:.7})}burst(X,Y,s.hit('Ơ-rô-pa')+.05,{r:560,n:30,c:['#fff','#c8ecff','#6fc8ff']});
  // rót: Trái Đất vắt được một ly, Ơ-rô-pa rót đầy hai ly
  const ly=(x,y,k,c)=>{path(`M${x-120} ${y-260}H${x+120}L${x+92} ${y}H${x-92}Z`,'#ffffff44');if(k>0){const h=232*k,w=lerp(94,118,k);g.beginPath();g.moveTo(x-94,y-10);g.lineTo(x-w,y-10-h);for(let i=0;i<=8;i++)g.lineTo(x-w+i*w/4,y-10-h+6*sin(s.t*5+i));g.lineTo(x+94,y-10);g.closePath();fill(vgrad(y-h,y,'#5fd0ff','#0f6fc8'));fish(x+30*sin(s.t*1.3+x),y-h*.45,.3*min(1,k*2),{c,f:'#fff',seed:x})}path(`M${x-120} ${y-260}H${x+120}L${x+92} ${y}H${x-92}Z`,'#ffffff',9);line(x-84,y-226,x-66,y-60,'#ffffffaa',11)};
  if(rot>0){const y=925+300*(1-rot);box(-100,y,2200,300,'#8a3a2a');box(-100,y,2200,20,'#ffe0b0');const k1=clamp(day*2.6),k2=clamp(day*2.2-.35),k3=clamp(day*2.2-1);
    ly(560,y,k1*.98,'#ff8a3d');ly(1190,y,k2*.98,'#ffd35c');ly(1480,y,k3*.98,'#ff9ac0');
    const ex=350,ey=y-420;if(k1>0&&k1<1)fDay([[ex+130,ey+60],[ex+200,ey+100],[560,y-200]],'#3fb8f8',30);const vat=k1>0&&k1<1?.12*sin(s.t*24):0;at(ex,ey,.25+vat,1-.12*k1,1+.05*k1);earth(0,0,140,{spin:.1,atmo:null,sea:mix('#1f7fe0','#c9a06a',k1)});eyes(8,-14,28,{gap:2.8,look:[.9,.5],mood:k1>.8?1:.2});mouth(8,40,40,{smile:k1>.8?-.5:.4,open:.3});done();
    for(const [x,k,q] of[[1190,k2,-1],[1480,k3,1]])if(k>0&&k<1)fDay([[X+q*30+60,Y+R*.8],[lerp(X,x,.7),Y+R+60],[x,y-240]],'#3fb8f8',36)}
  done();tag(1335,1010,'≈ 2 lần',{p:s.on('mọi biển',.45),size:76,b:'#0f4f9a',pad:36});vignette(.18,'#7a1f1f')},
'cai-tran'(s){const cham=s.hit('cái trần'),len=s.on('Không sao',2.2,.1,inOut),ngo=s.on('ngước nhìn',.6,.2);
  // cột cảnh cao: đáy nước y 2300, trần băng y 1100–1700, trời sao phía trên
  const cy=lerp(lerp(2140,2030,smooth(s.t/2)),1330,len),z=lerp(1.12,.52,len);bg('#021a24');camera(960,cy,z);
  box(-1200,-900,4400,2060,vgrad(-900,1160,'#050a30','#122a7a','#2f6fc0'));for(let i=0;i<230;i++){const k=.4+.6*sin(s.t*2+i)**2;g.save();fade(k);i%9?dot(-1000+3900*rand(i),-100+1200*rand(i+40),3+5*rand(i+7),'#fff'):spark(-1000+3900*rand(i),-100+1200*rand(i+40),30,'#fff6c8');g.restore()}fNganHa(860,640,1050,{sq:.34,tilt:-.3,rot:s.t*.04,c:['#5a7bff','#ffb0a0','#fff0b0'],key:'nh12'});fHanhTinh('khi',2130,640,300,{atmo:'#ffb06a',seed:3});for(let i=0;i<3;i++){const k=frac(s.t*.4+i*.36);g.save();fade(sin(k*PI));at(200+1500*k,60+i*160+300*k,.35);box(-170,-4,170,8,'#ffffffaa',4);dot(0,0,9,'#fff');done();g.restore()}
  // nước
  box(-1200,1640,4400,1700,vgrad(1640,2500,'#0f7a8a','#064a5a','#02222c'));for(let i=-3;i<12;i++){const x=-100+i*270,h=150+190*rand(i+3),y=2620;path(`M${x-50} ${y}V${y-h+44}Q${x-50} ${y-h-20} ${x} ${y-h-36}Q${x+50} ${y-h-20} ${x+50} ${y-h+44}V${y}Z`,i%2?'#0a4f5a':'#0d6068');for(let j=0;j<h/46-1;j++)for(const d of[-1,1])dot(x+d*19,y-h+48+j*44,9,(i+j)%3?'#8fffd0':'#ffd35c');glow(x,y-h-36,70,'#8fffd0',.5)}
  // vỏ băng dày nhiều lớp
  g.beginPath();g.moveTo(-1200,1120);for(let x=-1200;x<=3200;x+=80)g.lineTo(x,1120+16*sin(x*.01));for(let x=3200;x>=-1200;x-=60)g.lineTo(x,1700+30*sin(x*.007)+(floor(x/60)%2?36:0));g.closePath();fill(vgrad(1110,1740,'#ffffff','#b8ecf8','#4fb0d0'));for(let i=0;i<4;i++)curve(-1200,1240+i*110,900,1200+i*120+40*rand(i),3200,1250+i*110,'#ffffff77',12);for(let i=0;i<16;i++){const x=-500+i*190;poly([[x,1180],[x+40,1300],[x-10,1440],[x+46,1640],[x+6,1640],[x-40,1440],[x+6,1300]],'#ffffff55')}
  // bạch tuộc con đội mũ giấy có kính viễn vọng, bơi lên và cộc đầu
  const nhay=cham>-.35?(cham<0?inCubic((cham+.35)/.35):1-.22*bump(cham,0,.12,.3,.7)):0,by=lerp(2170,2020,nhay),va=cham>0?exp(-cham*4):0;at(960,by,.06*sin(s.t*2),1+.14*va,1-.16*va);g.save();g.translate(0,0);fBachTuoc(0,0,.92,{c:'#ff8a6a',kinh:0,rau:0,look:[0,-1],mood:cham>.3?.9:.3,smile:cham>.2?-.5:.7,open:cham>0&&cham<.6?.8:ngo*.3,tay:[[-300,lerp(60,-300,smooth(cham*2))],[-260,220],[260,220],[300,lerp(60,-300,smooth(cham*2))],[-180,300],[180,300],[-60,330],[70,330]]});g.restore();done();
  if(cham>0){shock(960,1712,cham,{r:420,c:'#ffffff',w:30});for(let i=0;i<9;i++)rock(960+(i-4)*66,1740+cham*cham*240*(.6+rand(i)),12+10*rand(i+3),{c:'#c8f0fa',seed:i,rot:cham*3})}
  for(const [x,i] of[[430,1],[1500,2]]){fBachTuoc(x,2260+20*sin(s.t*1.4+i),.5,{c:i>1?'#ffd35c':'#7ad7a0',kinh:0,rau:0,look:[0,-1],smile:.2,mood:.4})}
  g.save();g.translate(0,1700);bubbles(18,{c:'#c8fff0',a:.6});g.restore();done();vignette(.35,'#011017')},
});

// ==== src/66-mat-na.js
// ===== BA MẶT NẠ: ba chuyện nghe cũng hay =====
KZ.enter({'ba-mat-na':{type:'flash',len:.4,c:'#ffe08a'},'rung-toi':{type:'iris',x:560,y:560,len:.7},'vuon-thu':{type:'wipe',dir:'left',len:.6},'ngu-dong':{type:'wipe',dir:'right',len:.6},'khong-nhich':{type:'push',dir:'up',len:.6}});
// mặt nạ giấy có tay chân, sau lưng rỗng. k: 0 rừng tối, 1 vườn thú, 2 ngủ đông
function fMatNa(k,x,y,s,o={}){const {open=0,look=[0,0],lh=[-190,20],rh=[190,20],rot=0,lung=0,shut}=o,C=['#e8303f','#8fd02f','#4f8ff0'][k];at(x,y,rot,s);for(const d of[-1,1]){limb(d*46,96,d*58,214,64,64,-d,'#2a1433',17);oval(d*66,220,34,15,'#2a1433')}const w=max(.06,abs(cos(lung*PI)));
  if(lung<=.5){limb(-120,10,lh[0],lh[1],90,90,1,dark(C,.35),19);fTay(lh[0],lh[1],22,'#fff1cf',{dir:-1})}g.save();g.scale(w,1);
  path('M-150-90C-140-150 140-150 150-90C166 30 90 130 0 136C-90 130-166 30-150-90Z',dark(C,.35));path('M-146-94C-136-152 136-152 146-94C160 22 86 122 0 128C-86 122-160 22-146-94Z',lung>.5?'#a8763f':C);
  if(lung>.5){path('M-116-80C-106-118 106-118 116-80C126 12 66 92 0 98C-66 92-126 12-116-80Z','#6b4420');for(let i=0;i<5;i++)line(-90+i*8,-60+i*32,90-i*8,-60+i*32,'#8a5a2c',5);curve(-140,-20,0,60,140,-20,'#ffe9c0',8);text(0,-6,'?',120,{c:'#ffe9c0',w:900,qa:false})}
  else{path('M-146-94C-136-152 40-150 60-140C-20-120-90-60-110 40C-140 0-152-50-146-94Z',lite(C,.3));for(const d of[-1,1]){path(`M${d*16} -18Q${d*50} -74 ${d*108} -34Q${d*62} 16 ${d*16} -18Z`,'#1c0a24');const q=shut??(k===2?.6:blink(T,k*3));if(q<.9)eye(d*60,-28,20,{look,shut:q})}
    at(0,56,0,1);path(`M-62-6Q0 ${10-open*8} 62-6Q${54} ${20+open*52} 0 ${26+open*56}Q-54 ${20+open*52}-62-6Z`,'#1c0a24');if(open>.2)oval(0,22+open*34,26,8+open*8,'#ff6b81');for(let i=0;i<3;i++)if(k===0)path(`M${-36+i*30} 2l11 ${15}l11-15z`,'#fff');done()}
    if(k===0){for(const d of[-1,1])path(`M${d*150} -96Q${d*190} -200 ${d*120} -240Q${d*120} -170 ${d*70} -136Z`,'#1f0a14');for(let i=0;i<3;i++)path(`M${-26+i*26} -132l13-40l13 40z`,'#ffb04a')}
    if(k===1){path('M-130-116Q0-150 130-116L112-190Q0-214-112-190Z','#d9b06a');path('M-196-104Q0-160 196-104Q0-124-196-104Z','#a8763f');box(-112,-146,224,22,'#7a3a1c',6);oval(0,-160,20,16,'#ffe08a')}
    if(k===2){path('M-134-110Q0-150 134-110Q110-240 10-236Q-90-230-134-110Z','#fff1cf');for(let i=0;i<3;i++)curve(-116+i*18,-140-i*34,0,-170-i*34,116-i*20,-140-i*34,'#ff8a3d',12);const v=8*sin(T*2);fDay([[20,-230],[110+v,-230],[158+v,-150]],'#fff1cf',44);dot(160+v,-138,28,'#ff8a3d')}g.restore();if(lung<=.5){limb(120,10,rh[0],rh[1],90,90,-1,C,19);fTay(rh[0],rh[1],22,'#fff1cf')}done()}
const fMicro=(x,y,s,r,c)=>{at(x,y,r,s);box(-15,20,30,260,'#1c1433',10);dot(0,0,52,'#8d86b0');dot(-5,-6,44,'#dfe3f5');for(let i=-2;i<3;i++){line(-42,i*16,42,i*16,'#8d86b0',4);line(i*16,-42,i*16,42,'#8d86b0',4)}box(-46,22,92,36,c,8);done()};
KZ.film({
'ba-mat-na'(s){const r=s.hit('Rồi ba nhân chứng')+.1,u=s.hit('ùa vào'),tr=s.on('tranh nhau',.5,.2),[qx,qy]=shake(12*tr*(1-s.p*.5));
  bg('#ffc93d');const cs=['#ff5a4a','#b8e04a','#4fb8f0'];for(let i=0;i<3;i++){const w=.7+.06*sin(s.t*2+i);poly([[960,1300],[960+2600*sin(-.98+i*.66),1300-2600*cos(-.98+i*.66)],[960+2600*sin(-.98+(i+1)*.66),1300-2600*cos(-.98+(i+1)*.66)]],cs[i]);for(let j=0;j<9;j++)for(let q=0;q<5;q++){const a=-.98+(i+.12+q*.19)*.66,R=420+j*130+30*sin(s.t*2);dot(960+R*sin(a),1300-R*cos(a),15,lite(cs[i],.22))}}
  camera(960+qx,540+qy,lerp(1.14,1,smooth(s.t/1.2)));
  // miệng cặp táp dưới đáy khung nhả ba mặt nạ ra như bánh nướng bật khỏi lò
  fCapTap(960,1330,1.75,{mo:.85+.15*sin(s.t*9)*exp(-s.t),look:[0,-.6],sang:'#ffe08a',chan:0});
  const X=[470,960,1450];for(let i=0;i<3;i++){const h=clamp((r-i*.16)/.55),k=outBack(h),j=(u>0?60*abs(sin(s.t*6+i*2)):0),ch=tr*46*sin(s.t*7+i*2.1);const x=lerp(960,X[i],k)+ch,y=lerp(1000,i===1?430:480,k)-160*sin(h*PI)-j*.6;if(h>0)fMatNa(i,x,y,1.35*k,{open:tr>0?talk(T+i*.9):.5,look:[(960-x)/600,.3],rot:.1*sin(s.t*5+i)*(1+tr),lh:[-190+60*tr*sin(s.t*8+i),lerp(20,-60,tr)],rh:[190+50*tr*sin(s.t*9+i),lerp(20,-70,tr)]})}
  const m=s.on('ùa vào',.5,.2,outBack);if(m>0)for(let i=0;i<5;i++)fMicro(300+i*330+18*sin(s.t*6+i),lerp(1500,900+50*(i%2),m),1.15,(i-2)*-.13,['#f2478f','#19c3c0','#ff8a3d','#7a6cf0','#1fa36a'][i]);done();vignette(.15,'#7a2a0a')},
'rung-toi'(s){const len=s.hit('Ai lên tiếng'),chet=s.hit('chết trước'),nin=s.on('tất cả nín thở',.5,.1),hat=nin<.3?1:0;bg('#0a0206','#3a0a10','#8a1f1a');glow(960,1000,1000,'#e8502a',.35);dot(1510,210,96,'#e8604a');dot(1482,186,86,'#ff8a5a');
  camera(lerp(960,980,s.p),lerp(560,540,s.p),lerp(1.12,1,s.p));
  // ba lớp cây
  for(let L=0;L<3;L++){const c=['#3a0c14','#240810','#12040a'][L];for(let i=0;i<9;i++){const x=-60+i*250+L*90+20*rand(i+L*9),w=36+30*L+22*rand(i+L);if(L===2&&x>420&&x<1500)continue;path(`M${x-w} 1200Q${x-w*.4} 600 ${x-w*.5} -40H${x+w*.5}Q${x+w*.4} 600 ${x+w} 1200Z`,c);for(let j=0;j<3;j++){const d=j%2?1:-1,y=170+j*190+60*rand(i+j);curve(x,y+80,x+d*70,y+40,x+d*(130+60*rand(j+i)),y-60,c,16+L*5)}}
    // mắt trong bụi: trò chuyện thì mở, có động thì nhắm tịt
    for(let i=0;i<15;i++){const x=60+1840*rand(i+L*31),y=300+520*rand(i+L*17+4);if(abs(x-960)<330&&y>360)continue;const sh=nin>.2?1:blink(T,i+L*5);eyes(x,y,13+L*5,{gap:2.7,look:[clamp((960-x)/500,-1,1),clamp((760-y)/400,-1,1)],shut:sh,c:['#ffd35c','#b8ff7a','#ffffff'][(i+L)%3],iris:'#1c0408'})}}
  hills(900,'#1a060c',{seed:44,amp:40});oval(960,970,560,120,'#7a2a1a');oval(960,960,500,96,'#b8502a');
  // hành tinh nhỏ rụt rè lên tiếng chào, lập tức trăm tia ngắm chĩa vào
  const px=1500,py=800;if(len>-.3&&chet<.25){const k=outBack((len+.3)/.4);fHanhTinh('bien',px,py-20*k,86*k,{mat:1,look:[-.7,.1],smile:.9,open:len>0?talk():0,atmo:null});limb(px-70,py,px-130,py-120+16*sin(s.t*12),60,60,-1,'#2384e8',18);if(len>.1){const q=outBack((len-.1)/.3);at(px-150,py-230,-.05,q);path('M-110-60H110Q130-60 130-40V30Q130 50 110 50H60L70 96L10 50H-110Q-130 50-130 30V-40Q-130-60-110-60Z','#ffffff');for(let i=0;i<3;i++)dot(-56+i*56,-4,16,'#e8303f');done()}}
  if(chet>-.55&&chet<.25)for(let i=0;i<15;i++){const h=clamp((chet+.55-i*.02)*5);const a=-PI*(.02+i*.068),x=px+cos(a)*1500,y=py+sin(a)*1100;line(lerp(x,px+30*rand(i)-15,h),lerp(y,py+30*rand(i+4)-15,h),x,y,'#ff3040',5);dot(px+60*(rand(i)-.5),py+60*(rand(i+5)-.5),8*h,'#ff3040')}
  burst(px,py,chet-.2,{r:380,n:34,c:['#fff','#ffd35c','#ff5a2a']});puff(px,py,chet-.2,{r:210,n:12,c:'#4a1a1a',dur:1.8});if(chet>.5){path(`M${px-60} ${py+66}Q${px} ${py+30} ${px+60} ${py+66}Z`,'#1a060c');smoke(px,py+40,{n:5,h:170,w:16,c:'#5a2a2a'})}
  // Trái Đất hát karaoke giữa trảng, không biết gì
  const j=hat?22*abs(sin(s.t*5)):0,ex=900;box(ex-440,760,190,230,'#1c1433',16);dot(ex-345,900,66,'#4a4468');dot(ex-345,900,40+8*abs(sin(s.t*10))*hat,'#1c1433');dot(ex-345,810,30,'#4a4468');dot(ex-345,810,16,'#1c1433');softShadow(ex,985,200,28,.5);earth(ex,790-j,172,{spin:.12+s.t*.01,atmo:'#ffb08a'});eyes(ex+8,762-j,38,{gap:2.8,look:hat?[.2,-.5]:[.95,.1],shut:hat?(frac(s.t*.6)<.55?1:0):0,mood:hat?.3:1});mouth(ex+10,834-j,60,{open:hat?.4+.5*abs(sin(s.t*5)):0,smile:hat?.9:-.4});limb(ex+150,810-j,ex+96,lerp(850,960,nin)-j,80,80,1,'#1f7fe0',26);at(ex+92,lerp(842,952,nin)-j,-.6);box(-11,0,22,86,'#1c1433',8);dot(0,-8,28,'#dfe3f5');done();limb(ex-150,800-j,ex-236,700-j+20*sin(s.t*5),80,80,1,'#1f7fe0',26);
  if(hat)for(let i=0;i<8;i++){const u=frac(s.t*.5+i/8),x=ex-300+u*520*(i%2?1:-1)+100*sin(i),y=700-u*520;g.save();fade((1-u)*min(1,u*6));at(x,y,.2*sin(s.t*4+i),1+.4*(i%3));dot(0,0,19,['#ffd35c','#ff8ac0','#8fffe0'][i%3]);line(16,0,16,-66,['#ffd35c','#ff8ac0','#8fffe0'][i%3],8);curve(16,-66,44,-60,46,-30,['#ffd35c','#ff8ac0','#8fffe0'][i%3],9);done();g.restore()}
  // người kể: mặt nạ đỏ ghé sát ống kính, tay che miệng
  const m=s.off('Ai lên tiếng',.6,.2);if(m>0)fMatNa(0,lerp(-400,330,m),650,1.9,{open:talk()*.6,look:[.8,.1],lh:[-150,120],rh:[110,60]});
  done();leafy(1880,1140,1.3,-.5,{a:'#0a0206',b:'#2a0a10'});vignette(.45,'#050103')},
'vuon-thu'(s){const bien=s.on('treo biển',.5,.2,outBack),bh=s.hit('treo biển'),lui=s.on('họ biết ta',1.2,.2,inOut);bg('#6fd0f0','#c8f0d8','#fff0b0');sun(1700,130,80);clouds(5,{y0:50,y1:240});camera(lerp(860,960,lui),lerp(600,540,lui),lerp(1.4,1,lui));
  for(const [x,z] of[[60,1.5],[330,1.2],[1640,1.3],[1880,1.6]])tree(x,760,z,{seed:x,c:x%4?'#4fb84a':'#2f9f6a'});hills(740,'#7fcf5a',{seed:51,amp:30});box(-300,820,2600,500,'#f0c878');for(let i=0;i<22;i++)oval(-100+i*110,850+200*rand(i),40,9,'#d9a858');
  // chuồng kính có Trái Đất
  const X=960;box(X-420,240,840,620,'#d8fff0');box(X-420,240,840,620,vgrad(240,860,'#1c3f8a','#4f9fe0'));g.save();g.beginPath();g.rect(X-420,240,840,620);g.clip();for(let i=0;i<40;i++)dot(X-420+840*rand(i),250+400*rand(i+4),2+3*rand(i),'#fff');hills(760,'#4fb84a',{seed:9,amp:20});tree(X-330,800,.8,{seed:3});box(X+230,770,130,24,'#a8683a',6);at(X+290,650+0*bh,.1*sin(s.t*2));line(0,-420,0,0,'#c9905a',9);ring(0,56,56,'#1c1433',24);done();
    const q=6*sin(s.t*2),wb=lerp(X-90,X+30,smooth(s.p));softShadow(wb,830,170,22,.4);earth(wb,670+q,158,{spin:.1+s.t*.02});eyes(wb+8,640+q,36,{gap:2.8,look:[.8*sin(s.t*1.4),.1],mood:.6});mouth(wb+8,716+q,54,{smile:.2,open:.2});limb(wb-140,690+q,wb-200,560+q+16*sin(s.t*8),80,80,1,'#1f7fe0',24);limb(wb+140,690+q,wb+205,600+q,80,80,-1,'#1f7fe0',24);g.restore();
  g.save();fade(.35);poly([[X-380,240],[X-240,240],[X-420,560],[X-420,340]],'#fff');poly([[X+120,240],[X+190,240],[X-160,860],[X-230,860]],'#fff');g.restore();g.beginPath();g.rect(X-420,240,840,620);pen('#a8683a',28);g.beginPath();g.rect(X-420,240,840,620);pen('#e0a868',10);path(`M${X-480} 250L${X} 90L${X+480} 250Z`,'#c2503a');path(`M${X-480} 250L${X} 90L${X-120} 250Z`,'#e8705a');
  // khách tham quan
  const K=[[300,960,'nhot',1.15],[1560,960,'xuc',.9],[1250,1010,'ba',1]];const an=s.t*3;
  fNhot(270,1010,1.7,{look:[.8,-.6],smile:.9,open:.3+.3*abs(sin(an)),rh:[120,-120+10*sin(an)],lh:[-120,-20],c:'#ff8fc0'});at(270+1.7*124,1010-1.7*(138-10*sin(an)));path('M-26 10L0 92L26 10Z','#d9964a');dot(0,-8,34,'#fff1cf');dot(-14,-34,26,'#ff9ac0');dot(16,-38,24,'#8fe8c8');done();
  fBachTuoc(1610,890+8*sin(s.t*1.8),.78,{c:'#ffb03a',kinh:0,rau:0,mu:0,look:[-.8,-.2],open:.3,smile:.9,tay:[[-300,-40],[-260,200],[240,200],[260,30],[-170,240],[170,250],[-60,260],[70,260]]});at(1610-.78*300,890-.78*44,-.1);box(-60,-44,120,84,'#1c1433',12);dot(0,0,32,'#4a4468');dot(0,0,20,'#8fe8ff');box(-46,-60,36,18,'#e8303f',4);done();if(frac(s.t*.7)<.09)glow(1376,856,420,'#ffffff',.95);
  fHanhTinh('xop',1250,985,86,{mat:1,look:[-.7,-.9],open:.5,smile:.8,atmo:null});for(let i=0;i<3;i++){const u=frac(s.t*.6+i*.33);if(bh<0){dot(lerp(1200,1000,u),lerp(930,560,u)-160*sin(u*PI),13,'#ffd35c')}}
  // mặt nạ quản vườn treo biển
  const mx=lerp(560,600,bien);fMatNa(1,620,900,1.05,{open:talk()*(bh<.8?.8:.3),look:[.2,.1],lh:[-170,-70],rh:bien>0?[150,-200+60*bien]:[180,20]});
  if(bien>0){const by=lerp(-300,480,bien),v=bh>0?.16*exp(-bh*2)*sin(bh*10):0;at(X+190,by-150,v);for(const d of[-1,1])line(d*150,-60,0,-190,'#7a4a2a',7);box(-222,-60,452,196,'#5a2f1455',14);box(-230,-70,452,196,'#fff6d8',14);box(-218,-58,428,172,'#e8303f',10);text(-4,28,'CẤM\nCHO ĂN',70,{w:900,line:1.02});done()}
  done();vignette(.15,'#5a3a0a')},
'ngu-dong'(s){const lui=s.on('ngủ đông cả rồi',1.4,.2,inOut),ng=s.on('nguội bớt',1.4,.2,x=>smooth(x)),may=s.on('chạy máy tính',.6,.1);bg('#07243f','#0f4f6f','#7ab8c8');stars({seed:101,n:120});nebula(['#1f8fb0','#2f5fb0'],{seed:25,a:.4});
  camera(lerp(760,1000,lui),lerp(600,540,lui),lerp(1.5,1,lui));path('M-400 830H2600V1300H-400Z','#0a3a54');path('M-400 830H2600V850H-400Z','#bff0ff');for(let i=0;i<14;i++)oval(-200+i*180,930+90*rand(i),90,12,'#0f4a66');
  // dãy máy chủ khổng lồ đắp chăn hoa, thở phập phồng
  const HOA=(x,y,w,h,c,c2,i)=>{const th=8*sin(s.t*1.6+i);g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h-th);for(let j=0;j<=6;j++)g.quadraticCurveTo(x-w/2+(j-.5)*w/6,y-h-th-22,x-w/2+j*w/6,y-h-th);g.lineTo(x+w/2,y);for(let j=6;j>0;j--)g.quadraticCurveTo(x-w/2+(j-.5)*w/6,y+26,x-w/2+(j-1)*w/6,y);g.closePath();g.save();fill(c);g.clip();for(let r=0;r<5;r++)for(let q=0;q<5;q++){const X=x-w/2+30+q*w/4.6+(r%2)*26,Y=y-h+20+r*62-th;for(let p=0;p<5;p++)dot(X+14*cos(p*TAU/5),Y+14*sin(p*TAU/5),10,c2);dot(X,Y,8,'#ffd35c')}box(x-w/2,y-h-th-24,w,34,'#fff1cf');g.restore()};
  for(let i=0;i<7;i++){const x=80+i*330,w=250,b=6*sin(s.t*1.6+i);const cao=60+90*rand(i+2);box(x-w/2,cao,w,840-cao,'#12283f',22);box(x-w/2,cao,w*.32,840-cao,'#1f4060',22);for(let r=-4;r<4;r++)if(330+r*52>cao+14){box(x-w/2+22,330+r*52,w-44,34,'#0a1a2c',7);for(let q=0;q<4;q++)dot(x-w/2+44+q*26,347+r*52,6,may>0&&frac(s.t*2+rand(i*9+r*4+q))<.35*may?'#8bffb0':'#2f5f7a')}
    dot(x,592,64,'#dfe8f5');dot(x-4,588,56,'#fff6e0');eyes(x,584,13,{gap:3.2,shut:1});mouth(x,612,20,{open:.25+.2*sin(s.t*1.6+i),smile:.3});path(`M${x-66} 566Q${x} 520 ${x+66} 566Q${x+56} 484 ${x+4} 486Q${x-52} 486 ${x-66} 566Z`,['#ff8a3d','#19c3c0','#f2478f'][i%3]);dot(x+68,506+b,17,'#fff1cf');fDay([[x+4,488],[x+50,480],[x+66,500+b]],['#ff8a3d','#19c3c0','#f2478f'][i%3],26);HOA(x,838,w+34,196,['#c2303f','#1f7a6a','#d9742a','#6a4ab0'][i%4],['#ffb0c0','#b8f0d0','#ffe0a0','#e0c8ff'][i%4],i);
    for(let j=0;j<3;j++){const u=frac(s.t*.35+j/3+i*.21);g.save();fade(sin(u*PI)*.9);path(`M${x+70+u*50} ${520-u*190}h${20+u*22}l-${20+u*22} ${24+u*24}h${20+u*22}`,'#ffffff',6);g.restore()}}
  // nhiệt kế vũ trụ tụt chậm rì
  {const x=1690,k=1-ng*.62;at(x,300,0,lui);box(-46,-230,92,430,'#ffffff',46);dot(0,200,72,'#ffffff');box(-18,lerp(150,-190,k),36,220-lerp(150,-190,k),mix('#4fb8ff','#ff4f3f',k),18);dot(0,200,50,mix('#4fb8ff','#ff4f3f',k));for(let i=0;i<7;i++)line(22,-180+i*50,42,-180+i*50,'#8d9ab0',6);eyes(0,196,13,{gap:2.8,look:[-.5,-.5]});done()}
  // người kể ngáp, ôm gối
  const m=1-lui*.0,ngap=bump(s.hit('ngáp'),-.3,.1,.8,1.2);fMatNa(2,lerp(720,330,lui),lerp(650,850,lui),lerp(1.4,1.05,lui),{open:ngap*1.1+(1-ngap)*talk()*.5,look:[.3,.2],shut:ngap>.4?1:.5,lh:[-150,60],rh:ngap>.2?[96,40]:[170,60],rot:.06*sin(s.t*1.4)});
  // mũi đồng hồ báo thức nằm xa tít, mạng nhện
  if(may>0){at(1000,lerp(1300,985,outBack(may)),.03*sin(s.t*3),1.2);dot(0,0,92,'#e8503a');dot(0,0,74,'#fff6e0');for(const d of[-1,1]){dot(d*56,-90,28,'#ffc93d');line(d*56,74,d*78,104,'#a8321f',14)}for(let i=0;i<12;i++)dot(58*cos(i*TAU/12),58*sin(i*TAU/12),5,'#1c1433');line(0,0,-30,-34,'#1c1433',9);line(0,0,46*cos(s.t*.4),46*sin(s.t*.4),'#1c1433',6);for(const d of[-1,1])eyes(0,16,0,{});done()}
  for(let i=0;i<40;i++){const u=frac(s.t*.16+rand(i));g.save();fade(.8*ng);dot(-60+2100*rand(i+3)+30*sin(s.t+i),-30+u*1150,4+6*rand(i),'#ffffff');g.restore()}done();vignette(.3,'#021624')},
'khong-nhich'(s){const nh=[.1,.45,.8].map(x=>s.t-x),hoi=s.on('làm sao chứng minh',.9,.2,inOut),im=s.on('Cái cân',.8,.1,inOut);bg('#fff0c8','#ffd08a','#ff9a6a');rays(960,420,{n:18,r:1700,c:'#ffffff',a:.25,sp:.01});camera(lerp(1120,960,im),lerp(600,540,im),lerp(1.3,1,im));for(let i=0;i<7;i++)cloud(120+i*310,880+30*sin(i),1.3,'#fff6e0');
  const cx=700,cy=1040,S=1.5;const dia=()=>{};
  // cân khổng lồ là chính thẩm phán; ba mặt nạ nhảy trên đĩa phải mà đòn cân đứng im
  fCanCan(cx,cy,S,{tilt:.004*sin(s.t*30)*(im>0?0:.4),look:im>.4?[0,.0]:[.9,.3],mood:im>.4?-.9:.2,smile:im>.4?-.25:.05,bua:0,open:0});
  const px=cx+330*S,py=cy+(-392+188)*S;for(let i=0;i<3;i++){const h=nh[i];if(h<0)continue;const k=clamp(h/.4),j=im>.5?0:120*abs(sin(s.t*5+i*1.1)),x=lerp(2100+i*100,px+[-118,0,118][i],k),y=lerp(-200,py-172,inCubic(k))-(k>=1?j:0),lg=clamp(hoi*1.6-i*.3);fMatNa(i,x,y,.76,{open:k<1?.8:hoi>.4?.05:talk(T+i)*.8,look:[-.5,.2],lung:hoi>.05?lg:0,rot:.12*sin(s.t*6+i)*(1-im)});if(k>=1&&h<.9)puff(x,py-10,h-.4,{r:90,n:6,c:'#fff'})}
  for(let i=0;i<6;i++)cloud(60+i*380,1075+18*sin(i*2),1.5,'#fff6e0');
  // kim chỉ đứng yên ở số không
  at(1610,270,0,outBack(im));dot(6,10,190,'#7a3a1c44');dot(0,0,184,'#fff6e0');ring(0,0,184,'#d98a1f',18);for(let i=0;i<9;i++){const a=PI+i*PI/8;line(cos(a)*140,sin(a)*140+40,cos(a)*(i%4?120:104),sin(a)*(i%4?120:104)+40,'#7a3a1c',i%4?6:11)}line(0,40,1.2*sin(s.t*40),-84,'#e8303f',12);dot(0,40,18,'#7a3a1c');text(0,106,'0',66,{c:'#7a3a1c',w:900,qa:im>.6});done();
  done();vignette(.2,'#7a2a0a')},
});

// ==== src/70-don-nang.js
// ===== ĐÒN NẶNG CỦA BÀN TÍNH và CÚ PHẢN ĐÒN: hồng ngoại, vàng–lam, đá lửa, Oxford chạng vạng =====
KZ.enter({'tram-nghin':{type:'flash',len:.4,c:'#ff5a2a'},'khong-de-che':{type:'push',dir:'left',len:.6},'hat-la':{type:'wipe',dir:'left',len:.6},'da-nuoc-set':{type:'zoom',x:960,y:540,len:.9},'ox-pho':{type:'push',dir:'up',len:.6},'tu-tin':{type:'iris',x:960,y:560,len:.7}});
const fTHNho=(nong,x,y,r,rot,sq=.62,tilt=-.3)=>{const L=layer('thn'+nong,320,320,()=>fNganHa(160,160,156,{rot:0,key:'thg'+nong,c:nong?['#c2202f','#ff7a1f','#fff0a0']:['#3a6bd8','#8fc8ff','#fff6e0']}));g.save();g.translate(x,y);g.rotate(tilt);g.scale(1,sq);g.rotate(rot);g.drawImage(L,-r,-r,2*r,2*r);g.restore()};
const fVuongMien=(x,y,s,r=0,mat=1)=>{at(x,y,r,s);path('M-230 70L-262-150L-136-46L0-210L136-46L262-150L230 70Q0 130-230 70Z','#c9771f');path('M-230 58L-262-158L-136-54L0-218L30-180V98Q-120 104-230 58Z','#ffd35c');path('M30-180L136-54L262-158L230 58Q140 92 30 98Z','#f2b03a');box(-236,40,472,46,'#e89a26',20);for(const [a,b,c] of[[-262,-160,'#ff4f5e'],[0,-222,'#19c3c0'],[262,-160,'#ff4f5e'],[-136,-52,'#8fe8ff'],[136,-52,'#8fe8ff']]){dot(a,b,25,c);dot(a-7,b-8,8,'#fff')}for(let i=0;i<7;i++)dot(-180+i*60,64,12,i%2?'#ff4f5e':'#19c3c0');if(mat){eyes(0,-16,27,{gap:3,look:[0,.7],mood:-.5});mouth(0,28,46,{smile:-.2})}done()};
KZ.film({
'tram-nghin'(s){const dam=s.hit('đòn nặng')-.05,mo=s.on('Các nhà thiên văn',.7,.15,inOut),quet=s.on('đã soi',3.2,.1,x=>x),soi=s.on('tìm hơi nóng',.8,.1,inOut),[qx,qy]=dam>0&&dam<1?shake(40*exp(-dam*4)):[0,0];
  if(mo<1){bg('#2a0408','#a81f1a','#ff8a2a');rays(960,520,{n:20,r:1700,c:'#ffd23a',a:.35,sp:.05});for(let i=0;i<26;i++)dot(60+i*74,960+20*sin(i*2+s.t*4),50,['#3a0a10','#4a0e14'][i%2]);const lay=dam<0?smooth((dam+.6)/.5):0,ra=dam>0?outBack(dam/.18):0;camera(960+qx,540+qy,1.05+.12*ra*exp(-max(0,dam)));path('M-100 900H2020V1200H-100Z','#5a0f14');for(let i=0;i<3;i++)line(-100,700+i*76,2020,690+i*80,'#ffe9c0',12);
    const X=lerp(860,820,lay)+130*ra;fBanTinh(X,1050,1.38,{rot:-.12*lay+.1*ra,look:[.7,.1],mood:-1,open:ra>0?.8:.3,smile:-.2,chay:.5+.5*sin(s.t*8),lh:[-250,-330],rh:[lerp(260,130,lay)+60*ra,-360],di:0});
    const gl=(x,y,r,sx)=>{at(x,y,0,sx*r,r);path('M-90 60C-130-40-90-130 10-126C110-124 130-40 112 40C100 96-70 106-90 60Z','#a8121f');path('M-90 50C-126-44-86-128 10-124C100-122 118-50 104 20C60 70-60 80-90 50Z','#ff3f4f');oval(-20,-74,38,20,'#ff9a9a',-.4);path('M-84 26Q-120-30-70-50Q-20-46-24 10Z','#d9202f');box(-70,56,150,52,'#fff1cf',12);done()};gl(X-250*1.38,1050-330*1.38,1.05,-1);gl(lerp(X+300,X+140,lay)+(ra>0?lerp(0,420,ra):0),lerp(560,560,ra),lerp(1,lerp(.9,3.1,clamp(ra)),ra>0?1:lay*.5),1);if(ra>0){for(let i=0;i<14;i++){const a=i*TAU/14;line(1480+cos(a)*420,560+sin(a)*400,1480+cos(a)*(560+60*(i%2)),560+sin(a)*(540+60*(i%2)),'#fff6c8',18)}shock(1480,560,dam,{r:1200,c:'#fff',w:60})}done()}
  if(mo>0){ // bức tường thiên hà, dải hồng ngoại quét qua đổi sang màu nhiệt
    g.save();g.beginPath();g.rect(0,H*(1-mo),W,H*mo+2);g.clip();g.translate(0,H*(1-mo));bg('#010a1f','#041a3a','#07284a');camera(lerp(960,1118,soi),lerp(540,400,soi),lerp(lerp(1.3,1,mo),1.75,soi));const Q=lerp(-200,2300,quet);
    box(-600,-600,Q+600,2300,'#1a0206');if(quet>0&&quet<1){poly([[Q-200,-300],[Q,-300],[Q-60,1400],[Q-260,1400]],hgrad(Q-260,Q,alpha('#ff5a1f',0),alpha('#ff8a2a',.8)));line(Q,-300,Q-60,1400,'#fff0a0',10)}
    for(let r=-1;r<8;r++)for(let i=-1;i<13;i++){const x=i*172+(r%2)*86,y=r*146+8*sin(s.t+i+r),n=x<Q-30?1:0;const sq=.35+.6*rand(i*3+r*17+60);if(n)glow(x,y,70,'#ff5a1f',.35);fTHNho(n,x,y,62+22*rand(i+r*13+50),s.t*.15+i,sq,rand(i+r*5+30)*3)}
    if(soi>0){const x=1118,y=438+8*sin(s.t+9);at(x,y,0,outBack(soi));ring(0,0,122,'#8fffe0',8);for(let i=0;i<4;i++){const a=i*PI/2+s.t*.3;line(cos(a)*104,sin(a)*104,cos(a)*158,sin(a)*158,'#8fffe0',9)}done();const e=smooth((s.hit('đế chế')+.2)/.6);if(e>0){for(let i=0;i<3;i++)ring(x,y,90+46*frac(s.t*.9+i/3)*e,alpha('#ff9a4a',1-frac(s.t*.9+i/3)),9);fVuongMien(x,y-128,.36*outBack(e),.05*sin(s.t*3))}}
    done();g.restore();tag(1530,130,'≈ 100.000 thiên hà',{p:s.on('một trăm nghìn',.5)*s.off('tìm hơi nóng',.4),size:66,b:'#c2202f',pad:32})}vignette(.35,'#0a0206')},
'khong-de-che'(s){const p2=s.on('những kẻ',.7,.35,inOut),nuot=s.on('nuốt trọn',.35,.1,inCubic),vo=s.hit('nuốt trọn')-.55,can=s.on('nếu có',.9,.2,inOut),t1=s.at('những kẻ')-.35;
  bg('#02142e','#063a5a','#0f7a8a');stars({seed:110,n:140});nebula(['#0f6fa8','#1fa890'],{seed:29,a:.45});
  if(p2<1&&vo<.2){g.save();g.translate(-2200*p2,0); // vương miện thử úp lên từng thiên hà rồi bị bật ra
    const n=3,u=clamp(s.t/t1)*n,i0=min(n-1,floor(u)),f=u-i0;for(let i=0;i<5;i++){const x=960+(i-lerp(max(0,i0-0),i0,1))*760-lerp(0,760,i0<n-1?smooth((f-.72)/.28):0),j=i===i0?26*exp(-max(0,f-.42)*14)*sin((f-.42)*60)*(f>.42?1:0):0;fNganHa(x,680+j,310,{sq:.42,tilt:-.12,rot:s.t*.12+i,c:[['#4a7bff','#8fe0ff','#fff6d0'],['#1fa8a0','#a8ffd0','#fff6d0'],['#e8703a','#ffc08a','#fff6d0']][i%3],key:'nhk'+i%3});eyes(x,650+j,24,{gap:3,look:[0,i===i0?-.9:-.3],mood:i===i0?-.4:.3,seed:i});mouth(x,706+j,34,{smile:i===i0&&f>.42?-.4:.5})}
    const ha=f<.42?inCubic(f/.42):0,ba=f>=.42?(f-.42)/.58:0,cy=f<.42?lerp(150,460,ha):460-330*sin(clamp(ba*1.5)*PI/2),cr=f<.42?.05*sin(s.t*8):.5*sin(ba*PI)*(i0%2?1:-1);fVuongMien(960,cy,1.12,cr);if(f>.42)burst(960,560,(f-.42)*t1/n,{r:360,n:20,c:['#fff','#ffd35c','#8fe8ff']});g.restore()}
  // kẻ nuốt thiên hà: chỉ là hình nộm kính, cắn xuống thì vỡ tan
  if(p2>0&&vo<1.6){g.save();g.translate(2200*(1-p2),0);const X=960,Y=610,m=vo<0?lerp(1,.0,nuot):0,rong=vo>0?0:1;if(vo<0){fNganHa(X,Y+20,330*(1-.2*nuot),{sq:.45,tilt:-.1,rot:s.t*.3,key:'nhk0',c:['#4a7bff','#8fe0ff','#fff6d0']});const up=200*m+60;for(const d of[-1,1]){at(X,Y+d*up+(d>0?40:-10),0,1,d);path('M-560-20C-560 380-300 520 0 520C300 520 560 380 560-20Q0 60-560-20Z','#7a1420');path('M-560-20C-560 340-300 470 0 470C300 470 560 340 560-20Q0 60-560-20Z','#d93a2a');for(let i=0;i<9;i++)path(`M${-500+i*112} ${4+24*sin((i+.5)/9*PI)}l50-100l50 100z`,'#fff6e0');done()}eyes(X,Y-up-190,70,{gap:3.4,look:[0,.8],mood:-1})}
    else{burst(X,Y,vo,{r:900,n:46,size:30,dur:1.4,c:['#fff','#ffd35c','#ff6a4a','#8fe8ff']});for(let i=0;i<34;i++){const a=rand(i)*TAU,v=500+700*rand(i+4),x=X+cos(a)*v*vo,y=Y+sin(a)*v*vo*.8+600*vo*vo;at(x,y,a+vo*6*(rand(i)-.5));poly([[-44,-20],[30,-46],[52,30],[-16,44]],['#d93a2a','#ff8a5a','#fff6e0','#ffd35c'][i%4]);done()}shock(X,Y,vo,{r:1200,c:'#fff',w:60})}g.restore()}
  // lần đầu cân nghiêng
  if(can>0){const k=outBack(clamp(can)),ng=s.on('rất hiếm',.8,.1,outBack);g.save();fade(clamp(can*2));for(let i=0;i<9;i++)fNganHa(120+i*215,[250,620,140,470,120,860,180,640,330][i],150+60*rand(i),{sq:.4,tilt:rand(i+3)-.5,rot:s.t*.12+i,key:'nhk'+i%3,c:[['#4a7bff','#8fe0ff','#fff6d0'],['#1fa8a0','#a8ffd0','#fff6d0'],['#e8703a','#ffc08a','#fff6d0']][i%3]});dim(.35,'#02142e');g.restore();g.save();g.translate(0,900*(1-k));fCanCan(960,1130,1.35,{tilt:.2*ng+.01*sin(s.t*3),bua:0,look:[.7*ng,.3],mood:.5*ng,open:.4*ng,smile:.5,r(){for(let i=0;i<9;i++)fTHNho(0,-70+(i%4)*46+(i>6?40:0),-18-floor(i/4)*34,30,s.t*.3+i,.6)},l(){at(0,-26,.12*sin(s.t*3),.24);fVuongMien(0,0,1,.4,0);done()}});g.restore()}
  vignette(.3,'#011022')},
'hat-la'(s){const vao=s.on('Trong phép nhân',.9,.3,inOut),chi=s.on('chỉ vào',.4,.1,outBack),ro=s.on('có một hạt',1.4,.1,inOut),hoi=s.on('chưa ai biết',.6,.1,outBack),cuoi=1-vao;
  if(vao<1){bg('#19b0a0','#8fe0a0','#fff0a0');rays(500,600,{n:16,r:1800,c:'#ffffff',a:.22});for(let i=0;i<24;i++)dot(80+(i%8)*250+(floor(i/8)%2)*120,130+floor(i/8)*330,26,'#ffffff33');camera(lerp(960,1420,vao),lerp(560,640,vao),lerp(1.04,3.2,vao));path('M-300 910H2300V1300H-300Z','#0f6a6a');path('M-300 910H2300V930H-300Z','#fff0a0');
    const c=abs(sin(s.t*11));fCapTap(560,960-18*c,1.25,{mo:(.18+.34*c)*cuoi,look:[.7,.2],rot:.04*sin(s.t*11),shut:chi>.3?undefined:.8,sang:'#7dffb0',lh:[-300,-60+20*c],rh:chi>0?[lerp(290,400,chi),lerp(-90,-190,chi)]:[230,-60]});for(let i=0;i<5;i++){const u=frac(s.t*1.1+i/5);g.save();fade((1-u)*.9);text(560+(i-2)*(190+110*u),330-150*u+40*abs(i-2),'ha',78+22*(i%2),{c:'#0f5a5a',w:900,qa:false});g.restore()}
    fBanTinh(1400,985,1.22,{la:2,chay:.55,look:[-.8,.4],mood:.6,smile:-.3,open:.1,lh:[-60,-250],rh:[230,-150]});done()}
  if(vao>0){g.save();fade(smooth(vao*1.6-.5));bg('#5a2408','#c9641f','#ffc04a');glow(960,540,900,'#ffe9a0',.5);camera(960,540,lerp(1.2,1,ro)+.03*s.p);for(const x of[-40,1960])box(x-90,-100,180,1300,'#8a4214',30);
    // hàng hạt cận cảnh, lăn lạch cạch; một hạt thủy tinh mờ đứng giữa
    const cs=['#ff4f6f','#23b0b9','#fff1cf','#ff8a3d','#3f9a4a'];for(let r=0;r<3;r++){const y=[120,540,960][r];line(-100,y,2020,y,'#8a5a1a',30);line(-100,y-6,2020,y-6,'#ffe9b0',12);for(let i=0;i<9;i++){if(r===1&&i===4)continue;const x=960+(i-4)*236+(r===1?(i<4?-60:60)*ro:30*sin(s.t*3+r*2))+(r===1?0:(r-1)*60),R=r===1?170:150;oval(x+8,y+14,R*.62,R,'#5a240866');oval(x,y,R*.62,R,dark(cs[(i+r)%5],.32));oval(x-8,y-8,R*.55,R*.92,cs[(i+r)%5]);oval(x-30,y-R*.45,R*.15,R*.26,lite(cs[(i+r)%5],.6),.2);oval(x+4,y,12,R*.3,dark(cs[(i+r)%5],.45))}}
    const R=lerp(150,300,ro),z=.03*sin(s.t*1.5);glow(960,540,R*1.8,'#c8f6ff',.7);at(960,540,z);dot(12,18,R,'#5a240855');dot(0,0,R,rgrad(-R*.3,-R*.3,R*.1,R*1.1,'#f2feff','#a8dff0','#4f9fc8'));clip(()=>g.arc(0,0,R*.95,0,TAU),()=>{for(let i=0;i<11;i++){const a=i*.57+s.t*.35*(i%2?1:-1);blob(cos(a)*R*.5,sin(a*1.3)*R*.5,R*(.28+.14*rand(i)),i%2?'#ffffffaa':'#7fc0dcaa',{seed:i,amp:.14})}});if(hoi>0)text(0,8,'?',R*1.15*min(1.05,hoi),{c:'#1c4a6a',w:900,qa:hoi>.9});ring(0,0,R*.97,'#ffffff',10,3.4,5.2);oval(-R*.42,-R*.52,R*.2,R*.1,'#ffffff',-.7);done();done();g.restore()}
  vignette(.25,'#3a1404')},
'da-nuoc-set'(s){const D=s.hit('đá'),N=s.hit('nước'),S=s.hit('sét'),A=s.on('gần như chắc chắn',.8,.7,inOut),B=s.on('Cũng có thể',.8,.25,inOut),mot=s.on('phép màu',.6,.4,outBack);
  const song=(x,y,r,t0)=>{fTeBao(x,y,r,{c:['#8fe04a','#ffb04a','#5fe0c0'][t0%3],nuc:'#1f6a3a',seed:t0+1,phu:.4});eyes(x,y-r*.1,r*.2,{gap:3,seed:t0});mouth(x,y+r*.4,r*.4,{smile:.8})};
  const ho=(x,y,z,on,i)=>{at(x,y,0,z);oval(0,8,210,72,on?'#2a5a3a':'#1a2a38');oval(0,0,190,60,on?'#1fb0a0':'#2a4454');oval(-30,-8,120,26,on?'#7dffd8':'#3a5666');if(on)for(let j=0;j<4;j++){const u=frac(s.t*.8+j/4+i*.3);ring(-90+j*60,-10-u*70,12*(1-u*.5),'#c8fff0',5)}done()};
  if(A<1){ // hồ nguyên thủy
    const lo=S>0&&S<.5?(sin(S*50)>0?1:.4)*(1-S*2):0;bg(lo>.3?'#5a8fa8':'#0a2430',lo>.3?'#a8d8e0':'#1f5a5a','#e8803a');for(let i=0;i<7;i++)cloud(100+i*300+20*sin(s.t+i),130+40*(i%2),1.9,i%2?'#1a3440':'#24444f',{b:'#122630'});
    camera(960,lerp(560,540,s.p),1.06);for(const [x,w,h] of[[300,560,430],[1650,640,520]]){poly([[x-w/2,760],[x-50,760-h],[x+50,760-h],[x+w/2,760]],'#2a1c24');poly([[x,760-h],[x+50,760-h],[x+w/2,760]],'#1c1018');path(`M${x-50} ${760-h}Q${x} ${780-h} ${x+50} ${760-h}L${x+20} ${860-h}L${x+6} ${980-h}L${x-14} ${850-h}Z`,'#ff6a2a');glow(x,750-h,150,'#ff8a3a',.8);smoke(x,740-h,{n:8,h:330,w:50,c:'#4a3a40'})}
    path('M-300 740Q960 690 2220 740V1400H-300Z','#4a3430');const day=smooth((N+.15)/.7);oval(960,900,640,150,'#2a1c1c');if(day>0){oval(960,900+50*(1-day),620*day,136*day,'#1f8f8a');oval(930,884+50*(1-day),470*day,80*day,'#3fc0b0');for(let i=0;i<8;i++)box(560+rand(i)*700,850+90*rand(i+3),90*day,6,'#c8fff0',3)}if(N>-.1&&N<1.2)for(let i=0;i<40;i++){const u=frac(s.t*2+rand(i));line(500+920*rand(i+7),-20+u*900,494+920*rand(i+7),30+u*900,'#a8f0ff',6)}
    for(let i=0;i<5;i++){const h=D+.55-i*.12;if(h>0){const x=[470,1420,620,1300,960][i],y0=[880,870,990,1000,780][i],y=lerp(-200,y0,inCubic(h/.4)),r=[120,140,90,100,70][i];rock(x,y,r,{c:['#a87a5a','#8a6a6a','#b8906a'][i%3],seed:i+2,rot:h<.4?h*4:1.6});if(h>.4)puff(x,y0+50,h-.4,{r:170,n:7,c:'#c9a08a'})}}
    if(S>-.05&&S<.6){const pts=[[1010,60],[930,260],[1040,300],[900,520],[1010,560],[950,880]];poly(pts,'#fff6c0',34,false);poly(pts,'#ffffff',14,false);glow(950,880,520*(1-S),'#fff6c0',.9)}burst(950,860,S-.05,{r:460,n:30,c:['#fff','#8fffe0','#ffe08a']});if(S>.35){const k=outBack((S-.35)/.4);song(950,820-16*sin(s.t*3),104*k,1)}
    done();dim(0)}
  if(A>0){ // vế một: hồ nào cũng sủi; vế hai: chỉ một hồ sáng giữa vô vàn hồ chết
    const x=lerp(1920,960,B);const ve=(on,cx)=>{bg(...(on?['#fff0a0','#a8e07a','#2f9a6a']:['#04101c','#0a2434','#143a48']));if(on)rays(cx,300,{n:16,r:1500,c:'#fff',a:.3});else stars({seed:120,n:90,a:.6});path('M-300 330Q960 280 2220 330V1300H-300Z',on?'#4fae5a':'#0f2430');for(let r=0;r<5;r++)for(let i=0;i<9;i++){const z=.42+r*.2,X=cx+(i-4+(r%2)*.5)*430*z,Y=400+r*r*22+r*92,la=!on&&r===2&&i===4;ho(X,Y,z,on||la,i+r*3);if(on&&(i+r)%2===0){const h=70*abs(sin(s.t*3+i*1.7+r));song(X,Y-40*z-h*z,64*z,i+r)}if(la){glow(X,Y-40,360,'#ffe08a',.8*(.8+.2*sin(s.t*4)));song(X,Y-60-14*sin(s.t*2),lerp(64,120,mot),1);if(mot>0)for(let q=0;q<7;q++)spark(X+190*cos(s.t+q*.9),Y-70+150*sin(s.t*1.2+q*.9),20*mot,'#fff6c8',s.t+q)}}};
    g.save();fade(A);if(x>0){g.save();g.beginPath();poly2([[0,0],[x+70,0],[x-70,H],[0,H]]);g.clip();ve(1,lerp(960,480,B));g.restore()}if(B>0){g.save();g.beginPath();poly2([[x+70,0],[W+80,0],[W+80,H],[x-70,H]]);g.clip();ve(0,lerp(1900,1440,B));g.restore();line(x+70,-10,x-70,H+10,'#ffffff',16)}g.restore()}
  vignette(.25,'#04141c')},
'ox-pho'(s){const may=s.on('đưa hết',1,.2,inOut),nen=s.on('vào phép tính',1.2,.1),xu=s.on('Theo họ',1,.15,inOut),tung=s.hit('tung đồng xu');
  bg('#0a1f4a','#2f5f9a','#ffb86a');stars({seed:130,n:120});dot(1610,180,58,'#fff6d8');dot(1586,168,50,mix('#0a1f4a','#2f5f9a',.2));for(let i=0;i<4;i++)cloud(200+i*560+20*s.t,250+50*(i%2),1.1,'#6a8fc0');
  camera(960,lerp(560,500,xu),lerp(1.04,1.1,s.p));
  // tháp nhọn và mái vòm bằng đá mật ong
  const da='#e0b070',d2='#b8824a',d3='#8a5a34';for(let i=0;i<11;i++){const x=-60+i*200,h=210+150*rand(i+4);box(x-70,820-h,140,h+100,i%2?d2:'#a87340');poly([[x-22,820-h],[x,820-h-150-60*rand(i)],[x+22,820-h]],d3);for(const d of[-1,1])poly([[x+d*58-12,820-h],[x+d*58,820-h-70],[x+d*58+12,820-h]],d3);for(let j=0;j<3;j++)for(const d of[-1,1]){path(`M${x+d*30-12} ${870-h+j*90+50}v-34q12-20 24 0v34z`,rand(i*5+j+d)<.65?'#ffe08a':'#5a3a2a')}}
  {const x=960;box(x-330,560,660,340,da);box(x-330,560,190,340,lite(da,.2));box(x+200,560,130,340,d2);for(let i=0;i<8;i++){box(x-310+i*82,580,24,300,lite(da,.3),6);path(`M${x-278+i*82} 800v-120q22-34 44 0v120z`,i%3?'#ffe08a':'#5a3a2a')}box(x-352,540,704,34,lite(da,.35),6);box(x-240,430,480,116,da);for(let i=0;i<7;i++)path(`M${x-212+i*64} 534v-60q18-26 36 0v60z`,'#5a3a2a');path(`M${x-250} 432C${x-250} 250 ${x-110} 180 ${x} 180C${x+110} 180 ${x+250} 250 ${x+250} 432Z`,'#6f9a9a');path(`M${x-250} 432C${x-250} 250 ${x-110} 180 ${x} 180C${x-90} 230 ${x-130} 330 ${x-130} 432Z`,'#9fc8c0');box(x-34,110,68,80,da);path(`M${x-44} 112Q${x} 50 ${x+44} 112Z`,'#6f9a9a');line(x,70,x,30,d3,7)}
  path('M-300 890Q960 860 2220 890V1400H-300Z','#1f4a3a');for(let i=0;i<9;i++){const x=80+i*230;line(x,900,x,800,'#1a2a3a',9);dot(x,792,17,'#fff0a0');glow(x,792,80,'#ffe08a',.6)}
  // ba nhà nghiên cứu bơm sương mù vào cỗ máy tính
  if(xu<1){g.save();g.translate(0,500*xu);const my=960;for(let i=0;i<9;i++){const a=i*.7+s.t*.9,u=may>0?frac(s.t*.55+i/9):0,k=(1-nen*.6)*(may>0?lerp(1,.32,u*may):1),X=lerp(300+190*cos(a),lerp(380,960,u),may),Y=lerp(420+120*sin(a*1.4),lerp(430,600,u*u)-150*sin(u*PI),may);blob(X,Y,(110+40*rand(i))*k,i%2?'#dfeaf5cc':'#b8cce0cc',{seed:i,amp:.14});if(i%3===0&&may<.7)text(X,Y+6,'?',84,{c:'#3a5a8a',w:900,qa:false})}
    path(`M760 560H1160L1030 720H890Z`,'#c9771f');path('M760 560H1160L1150 590H772Z','#ffd35c');box(700,710,520,270,'#8a3a2a',26);box(700,710,520,60,'#c2553a',26);box(750,800,420,96,'#0a2a30',12);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const h=12+60*abs(sin(s.t*7+i*2+j));box(772+i*80+j*20,888-h,14,h,['#8bffb0','#ffd35c','#ff8a5a'][j],3)}for(const d of[-1,1]){at(960+d*300,850,s.t*3*d);for(let i=0;i<8;i++){at(0,0,i*PI/4);box(-13,-84,26,34,'#ffc93d',4);done()}dot(0,0,62,'#d98a1f');dot(0,0,24,'#5a2f14');done()}
    [[380,1],[560,2],[1500,3]].forEach(([x,i],j)=>folk(i,x,1010,1.35,{dir:j<2?1:-1,look:[.8,-.5],open:.4,c:{top:'#f4f0ff'},rh:[84,-130+18*sin(s.t*9+j)],lh:[60,-118+18*sin(s.t*9+j)],pose:'stand'}));g.restore()}
  // đồng xu
  if(xu>0){const nay=tung>0?460*sin(clamp(tung/1.5)*PI):0,X=960,Y=lerp(1400,560,outBack(xu))-nay*.35,v0=max(0,s.t-s.at('Theo họ')+.1)/1.15,q=tung>0?tung*9*(1-.35*clamp(tung/2)):PI*(floor(v0)+smooth((frac(v0)-.62)/.38)),c=cos(q),R=300;glow(X,Y,560,'#ffe08a',.55);at(X,Y,0,1,1);const w=max(.05,abs(c));g.save();g.translate(0,0);oval(R*.09*(1-w)*sign(sin(q)),0,R*w+22*(1-w),R,'#9a6a1f');g.scale(w,1);dot(0,0,R,'#d99a2f');dot(0,0,R*.93,'#ffd35c');ring(0,0,R*.82,'#d99a2f',9);for(let i=0;i<36;i++)dot(cos(i*TAU/36)*R*.885,sin(i*TAU/36)*R*.885,6,'#b87a1f');
    if(c>0){for(let i=0;i<9;i++){const a=i*2.4,qq=i?R*.5:0,x=cos(i*TAU/8)*qq,y=sin(i*TAU/8)*qq;fHanhTinh(['rung','nhot','khi','xop','bang','lava','da','bien','khi'][i],x,y,i?50:64,{mat:1,atmo:null,smile:.8,look:[0,0],seed:i})}}else{earth(0,6,92,{spin:.12,atmo:null});eyes(4,-4,20,{gap:2.8,look:[.8*sin(s.t*2),0],mood:.8});mouth(4,42,26,{smile:-.4})}g.restore();done();for(let i=0;i<8;i++)spark(X+cos(i*.8+s.t)*430,Y+sin(i*.8+s.t)*350,18*abs(sin(s.t*3+i)),'#fff6c8')}
  done();tag(300,150,'2018',{p:s.on('Năm hai nghìn',.5,-.2)*s.off('Theo họ',.4),size:78,b:'#8a3a2a',pad:34});tag(960,985,'53% – 99,6%',{p:s.on('ít nhất cũng',.5),size:84,b:'#1c3a6a',pad:40});vignette(.28,'#06122a')},
'tu-tin'(s){const bat=s.on('chưa chắc',.7,.1,inOut),sang2=s.on('Có khi ta',.9,.2,inOut),lo=s.on('chưa hề biết',.5,.3,outBack),roi=s.hit('chưa hề biết')-.1;
  camera(lerp(lerp(1180,1050,bat),820,sang2),lerp(lerp(500,560,bat),560,sang2),lerp(lerp(1.35,1.14,bat),1.26,sang2));fToa({look:[sang2>.5?-.3:.4,.1],cuoi:bat*.6});dim(.5*(1-bat),'#04142a');g.save();fade(.3*bat);box(-400,-400,2800,2000,vgrad(0,1080,'#ffe9a0','#19b0a8'));g.restore();if(bat>0)for(const x of[330,960,1590])fDen(x,60,x-160,260,.3*bat,'#fff6c8',1000);
  // bật đèn lên thì cái bóng khổng lồ chỉ là một kẻ nhút nhát
  if(bat<1){g.save();fade(1-bat);at(1330,1120,0,1.9);path('M0-700C-90-690-210-560-210-400C-240-300-380-260-420 20H420C380-260 240-300 210-400C200-560 90-690 0-700Z','#02040f');done();for(const d of[-1,1])glow(1330+d*110,300,150,'#ff5a4a',.8);g.restore()}
  fIm(1330,1020,lerp(1.45,.86,bat),{look:bat>.5?[-.7*sin(s.t*1.4),.4]:[-.4,.5],lid:.2*(1-bat),lh:bat>.5?[-120,-190]:[-300,-120],rh:bat>.5?[120,-190]:[300,-120]});
  // Bàn Tính khoe hạt thủy tinh như cúp vàng, rồi nhìn kỹ bên trong
  box(560,850,300,260,'#1f8a8a',14);box(540,830,340,40,'#ffd35c',12);const hx=710,hy=lerp(740,700,lo);fBanTinh(400,1010,.92,{chay:lerp(.9,.1,lo),look:lo>.3?[.9,-.3]:[.2,-.4],mood:lo>.3?1:-.3,smile:lo>.3?-.6:.9,open:lo>.3?.4:.2,kinh:lo<.5,lh:[-250,-150],rh:[270,-300+10*sin(s.t*4)]});if(lo>.5){at(200,820,.4+.1*sin(s.t*3),.9);for(const d of[-1,1])ring(d*52,0,46,'#5b1a52',9);line(-6,0,6,0,'#5b1a52',9);done()}
  glow(hx,hy,230,'#c8f6ff',.7);dot(hx,hy,96*(1+.25*lo),rgrad(hx-30,hy-34,10,130,'#f2feff','#a8dff0','#3f8fb8'));for(let i=0;i<5;i++){const a=i*1.3+s.t*.5;dot(hx+40*cos(a),hy+40*sin(a*1.3),30,'#ffffff66')}if(lo<.3)for(let i=0;i<5;i++)spark(hx+150*cos(i*1.26+s.t),hy+130*sin(i*1.26+s.t),22,'#ffd35c');if(lo>.2)text(hx,hy+6,'?',170*min(1,lo),{c:'#0f4a6a',w:900});ring(hx,hy,92*(1+.25*lo),'#ffffff',7,3.5,5.1);
  if(roi>0)for(let i=0;i<18;i++){const h=roi-.05*i*rand(i);if(h>0){const x=300+200*rand(i)+(rand(i+5)-.5)*500*h,y=min(985,720+700*h*h-160*h+60*rand(i+3)),n=y>=985?18*abs(sin(h*9))*exp(-h*2):0;oval(x,y-n,19,24,['#ff4f8f','#23c4c9','#fff1cf','#ff8a3d','#7a6cf0'][i%5],h*3)}}
  done();vignette(.28,'#04142a')},
});
const sign=x=>x<0?-1:1;

// ==== src/75-chao.js
// ===== CHẢO NGHE KỂ CHUYỆN: phòng máy 1977 ô liu–nâu, đại dương nắng, lòng biển, Trái Đất sinh đôi cam–lục, cánh cửa hổ phách =====
KZ.enter({'wow':{type:'wipe',dir:'right',len:.6},'tim-ky-chua':{type:'push',dir:'left',len:.6},'ca-dai-duong':{type:'iris',x:960,y:930,len:1},'khong-ca':{type:'cut'},'trai-dat-sinh-doi':{type:'push',dir:'up',len:.7},'im-hay-diec':{type:'iris',x:560,y:560,len:.8}});
// điện thoại quay số để bàn
function fDienThoai(x,y,s,o={}){const {reo=0,nhen=0}=o;at(x,y,reo*.05*sin(T*60),s);softShadow(0,6,190,24,.5);path('M-150 0Q-160-110-84-150H84Q160-110 150 0Z','#7a2a14');path('M-150-8Q-156-112-84-154H40Q-60-130-70-8Z','#c9562a');dot(0,-78,62,'#f3e2b8');dot(0,-78,24,'#c9562a');for(let i=0;i<10;i++){const a=-1.1+i*.52;dot(cos(a)*43,-78+sin(a)*43,9,'#7a2a14')}
  at(0,-172-reo*16*abs(sin(T*30)));path('M-176 26Q-184-34-120-38H120Q184-34 176 26Q176 40 132 40Q104 40 100 4Q0-22-100 4Q-104 40-132 40Q-176 40-176 26Z','#5a1c0c');path('M-176 14Q-184-46-120-50H120Q184-46 176 14Q176 28 132 28Q104 28 100-8Q0-34-100-8Q-104 28-132 28Q-176 28-176 14Z','#d9682f');box(-110,-42,220,10,'#ff9a5a',5);done();
  if(nhen>0){g.save();fade(nhen*.85);for(let i=0;i<5;i++)line(150,-160,150+120*cos(.5+i*.34),-160-10+190*sin(.1+i*.36),'#fff6e0',3);for(let r=1;r<4;r++){g.beginPath();for(let i=0;i<5;i++){const u=150+120*cos(.5+i*.34)*r/3.4,v=-160+(-10+190*sin(.1+i*.36))*r/3.4;i?g.lineTo(u,v):g.moveTo(u,v)}pen('#fff6e0',3)}g.restore()}done()}
// tủ máy tính có cuộn băng từ
function fTuMay(x,y,w,h,i){box(x,y,w,h,'#3f4a1c',12);box(x,y,w-16,h,'#7a8a34',12);box(x,y,w-16,26,'#a5b552',12);box(x+22,y+44,w-60,h*.46,'#23290e',14);for(const d of[0,1]){const cx=x+w/2-8+(d?1:-1)*(w*.2),cy=y+44+h*.23;at(cx,cy,T*(1.6+i*.3)*(d?1:1));dot(0,0,w*.165,'#e8dcb0');dot(0,0,w*.12,'#4a2a14');for(let j=0;j<3;j++){at(0,0,j*TAU/3);box(-9,-w*.15,18,w*.1,'#e8dcb0',6);done()}dot(0,0,w*.05,'#e8743a');done()}for(let j=0;j<12;j++)dot(x+42+(j%6)*(w-100)/5,y+h*.62+floor(j/6)*40,11,frac(T*(1+rand(i*9+j))+rand(j))<.5?'#ffb03a':'#4a3a14');box(x+34,y+h*.78,w-84,h*.14,'#5a6826',8)}
// bồn tắm gỗ tròn
function fBon(x,y,s,o={}){const {trong,truoc=1,rot=0}=o;at(x,y,rot,s);oval(0,-250,350,92,'#7a4018');oval(0,-250,318,78,'#2fb8c8');oval(-40,-262,220,40,'#8ff0f0');for(let i=0;i<9;i++){const k=frac(T*.7+i/9);ring(-230+i*56,-252+22*sin(i*2),8+26*k,alpha('#ffffff',.8*(1-k)),6)}if(trong)trong();
  if(truoc){path('M-350-250C-350-180 350-180 350-250L318 10C300 70-300 70-318 10Z','#c9762f');for(let i=0;i<9;i++){const a=-1+i*.25;path(`M${a*350} ${-250+52*(1-a*a)}L${a*318} ${10+46*(1-a*a)}`,'#8a4a1a',7)}path('M150-200C250-206 350-226 350-250L318 10C290 60 200 56 120 56Z','#a8571c88');for(const v of[-150,-34])path(`M${-338+(v+150)*.12} ${v-30}Q0 ${v+92} ${338-(v+150)*.12} ${v-30}V${v}Q0 ${v+122} ${-338+(v+150)*.12} ${v}Z`,'#ffd35c');path('M-350-250C-350-176 350-176 350-250','#ffc98a',14)}done()}
const fKhanTam=()=>{at(-30,-470);path('M-150-10C-170-120-70-190 0-180C90-196 170-110 150-10Q0 50-150-10Z','#fff6e0');path('M-150-10Q0 60 150-10L144 30Q0 92-144 30Z','#ff6f8a');for(let i=0;i<4;i++)curve(-110+i*60,-20,-80+i*50,-120,-10+i*24,-172,'#e8cfa8',7);done()};
// cá voi khổng lồ nhìn ngang
function fCaVoi(x,y,s,o={}){const {look=[0,-.4],shut}=o,q=sin(T*1.3);at(x,y,.03*q,s);
  g.save();g.translate(-820,-30);g.rotate(.22*q);path('M0-40C-120-60-240-170-330-190C-300-90-250-20-190 10C-260 40-300 110-320 200C-220 170-110 80 0 50Z','#1a4a86');path('M0-30C-120-50-220-140-310-176C-270-80-200-20-120 0Z','#2f6fb0');g.restore();
  path('M-860-60C-560-150-420-330 60-350C480-366 800-240 880-40C900 60 780 220 420 262C40 300-400 160-860 40Z','#1f5796');path('M-860-60C-560-150-420-330 60-350C480-366 800-240 880-40C600-120 100-60-860-10Z','#3a80c4');
  path('M880-30C900 60 780 220 420 262C100 290-160 214-380 150C-40 170 500 130 880-30Z','#dff1fa');for(let i=0;i<8;i++)curve(850-i*36,20+i*14,480-i*60,170+i*8,20-i*50,170+i*6,'#9cc6de',7);path('M880-34C700 60 500 110 300 116','#12335f',12);
  g.save();g.translate(180,150);g.rotate(.5+.22*sin(T*1.3+1));path('M-70-30C-120 90-260 210-380 240C-330 110-200-10 40-40Z','#1a4a86');path('M-60-30C-120 60-230 170-350 222C-280 90-180 0 0-40Z','#2f6fb0');g.restore();
  eye(560,-20,50,{look,shut:shut??blink(T,9)});ring(560,-20,56,'#12335f',9,3.4,6);for(let i=0;i<26;i++)dot(-200+rand(i)*820,-300+rand(i+5)*130+abs(rand(i)-.6)*120,6+11*rand(i+9),'#8fc4ea88');done()}
const fSua=(x,y,s,c,i)=>{const p=1+.12*sin(T*2.2+i);at(x,y,.1*sin(T+i),s);for(let j=0;j<6;j++)curve(-60+j*24,0,-70+j*28+22*sin(T*2+j+i),90,-50+j*20+30*sin(T*1.7+j),190,alpha(c,.7),9);path(`M${-90*p} 6C${-96*p}-130 ${96*p}-130 ${90*p} 6Q60 26 30 6Q0 26-30 6Q-60 26${-90*p} 6Z`,alpha(c,.88));oval(-34,-56,24,14,'#ffffffaa',-.5);done()};
KZ.film({
'wow'(s){const nghe=s.on('bà nghe thấy',.5,.2,outBack),giay=s.on('bà nghe thấy',1,.1)*s.off('Mấy hôm sau',.3,.4),in2=s.on('Mấy hôm sau',.7,.3,inOut),kh=s.on('khoanh bút đỏ',.9,.15,inOut),chu=s.on('chữ Oao',.45,.15,outCubic),cho=s.on('Nó chưa',.7,.25,inOut);
  if(in2<1){camera(lerp(lerp(620,960,smooth(s.t/2.2)),700,nghe),lerp(560,500,nghe),lerp(lerp(1.5,1.08,smooth(s.t/2.2)),1.3,nghe));bg('#8a5a2c');for(let i=-1;i<17;i++){box(i*130,-100,122,1000,i%2?'#a06c36':'#935f2f');}box(-200,860,2400,400,'#5a3a1c');for(let i=0;i<9;i++)poly([[i*260-160,860],[i*260-40,860],[i*300-220,1250],[i*300-400,1250]],'#6a4622');
    // cửa sổ: đồi đêm, Chảo Nghe đứng ngoài hứng tia lạ
    box(70,110,790,690,'#4a2a10',20);clip(()=>g.rect(94,134,742,642),()=>{box(90,130,760,660,vgrad(130,780,'#0c2a4a','#1f5a6a','#e8a05a'));g.save();g.translate(0,-120);stars({n:80,seed:77});g.restore();path('M60 720Q470 580 900 730V900H60Z','#27401c');for(let i=0;i<7;i++)tree(130+i*116,740+20*sin(i*3),.34,{c:'#3a5a24',kind:'pine',seed:i});
      if(nghe>0){g.save();fade(.75*giay*(.7+.3*sin(s.t*16)));poly([[820,130],[850,190],[390,430],[540,330]],'#ffe98a');g.restore()}fChaoNghe(465,740,.62,{ngua:lerp(-.05,.28,nghe),look:nghe>.4?[.7,-.9]:[0,.4],mood:nghe>.4?1:-.2,shut:nghe<.1?.8:undefined,open:nghe>.4?.5:0,smile:.7,lh:[-150,lerp(-190,-420,nghe)],rh:[150,lerp(-190,-430,nghe)]});for(let i=0;i<4;i++){const k=frac(s.t*1.3+i/4);if(nghe>.3)ring(500,440,40+k*170,alpha('#ffe98a',giay*(1-k)),8)}});line(465,134,465,150,'#4a2a10',14);box(70,790,790,28,'#d98a3a',8);
    fTuMay(930,190,330,640,1);fTuMay(1270,190,330,640,2);fTuMay(1610,190,360,640,3);
    // máy in phun giấy
    const cx=1290;box(cx-260,700,520,230,'#b8a878',22);box(cx-260,700,520,60,'#e8dcb0',22);box(cx-210,750,420,20,'#3a2a14',8);const n=frac(s.t*2.2);for(let i=0;i<6;i++)box(cx-190,768+i*46+n*46-46,380,47,i%2^(floor(s.t*2.2)%2)?'#fff9e2':'#cfe6b0');for(let i=0;i<5;i++){const y=1010+i*16;poly([[cx-190,y],[cx+190,y],[cx+220-(i%2)*50,y+16],[cx-220+(i%2)*50,y+16]],i%2?'#fff9e2':'#cfe6b0')}box(cx-260,740,520,16,'#8a7a4a',6);
    done();tag(1540,150,'1977',{p:s.on('năm một nghìn',.5)*s.off('bà nghe thấy',.35,.35),size:84,b:'#3f4a1c',pad:36});const g2=clamp((s.t-s.at('bà nghe thấy'))/(s.at('hai giây')-s.at('bà nghe thấy')+.35));tag(1540,150,`${round(72*g2)} giây`,{p:giay,size:76,b:'#c93a1f',pad:34})}
  if(in2>0&&cho<1){g.save();g.translate(0,1100*(1-in2));bg('#6a4622');camera(960,540,lerp(1.02,1.1,s.p),-.025);box(180,-200,1560,1500,'#3a240e88');box(160,-220,1560,1500,'#fff9e2');for(let i=-1;i<9;i++)box(160,i*150-60,1560,75,'#d2e8b2');for(let i=-2;i<16;i++)for(const x of[200,1680])dot(x,i*78+10,17,'#6a4622');
    for(let r=0;r<13;r++)for(let c=0;c<17;c++){const v=rand(r*31+c*7),x=300+c*82,y=20+r*86;if(c===7&&r>=3&&r<9)continue;g.save();fade(.75);text(x,y,v<.5?'':v<.75?'1':v<.9?'2':v<.96?'3':'4',46,{c:'#7a6a4a',w:600,qa:false});g.restore()}
    [...'6EQUJ5'].forEach((c,i)=>text(874,278+i*86,c,72,{c:'#2a1a0a',w:900,qa:(kh<=0||chu>.5)&&cho<=0}));
    // nét bút đỏ
    if(kh>0){g.beginPath();for(let i=0;i<=60*kh;i++){const a=-1.9+i/60*TAU*1.05,X=874+(100+i*.12)*cos(a),Y=494+(300+i*.2)*sin(a);i?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#e0241a',15)}
    const ds=['M1090 420L1130 600L1180 470L1226 600L1280 410','M1330 545m-46 0a46 56 0 1 0 92 0a46 56 0 1 0-92 0','M1410 500L1440 600L1474 520L1506 600L1540 490','M1600 400L1588 545M1583 594L1585 598'];ds.forEach((d,i)=>{const k=clamp(chu*4-i);if(k>0){g.save();g.setLineDash([900*k,2000]);path(d,'#e0241a',19);g.restore()}});
    const a=-1.9+kh*TAU*1.05,px=chu>0?lerp(1090,1610,chu):874+107*cos(a),py=chu>0?500+80*sin(chu*26):494+312*sin(a);if(kh>0||s.hit('khoanh bút đỏ')>-1){const vao=smooth((s.hit('khoanh bút đỏ')+1)/.7),X=lerp(1700,px,vao),Y=lerp(1300,py,vao);at(X,Y,.6);path('M0 0L-15-44H15Z','#e0241a');box(-22,-330,44,290,'#e0241a',10);box(-22,-330,16,290,'#ff6a5a',10);box(-22,-80,44,18,'#ffd35c');done();const hx=X+110,hy=Y-150;line(hx+90,hy+80,hx+1100,hy+760,'#a8571c',168);line(hx+90,hy+74,hx+1100,hy+740,'#d98a3a',140);line(hx+118,hy+44,hx+66,hy+126,'#fff1cf',34);dot(hx+50,hy+40,86,'#ffd0a1');for(let i=0;i<3;i++)oval(hx-6+i*12,hy+4+i*42,58,23,'#f2b48a',-.35);oval(hx-10,hy-30,62,24,'#ffd0a1',-.8)}
    done();g.restore()}
  if(cho>0){g.save();fade(cho);bg('#3a4a1c','#6a5a24','#8a4a1c');camera(960,560,lerp(1.18,1.04,smooth((s.hit('Nó chưa')+.2)/2.6)));glow(960,300,760,'#ffd98a',.35);box(-200,820,2400,500,'#5a3214');box(-200,820,2400,24,'#c9762f');
    // cửa sổ sau lưng: ngày đêm chạy vèo vèo
    const nd=.5+.5*sin(s.hit('Nó chưa')*7);box(1160,130,560,460,'#4a2a10',16);clip(()=>g.rect(1184,154,512,412),()=>{box(1180,150,520,420,mix('#0c2a4a','#8fd8f0',nd));const a=s.hit('Nó chưa')*3.5;sun(1440+240*cos(a),560-300*sin(a),42);moon(1440-240*cos(a),560+300*sin(a),36);path('M1180 560Q1440 440 1700 540V600H1180Z',mix('#1a2a14','#7ab04a',nd))});line(1440,154,1440,566,'#4a2a10',14);
    fChaoNghe(560,1090,1.25,{look:[.9,.1],mood:1,smile:-.2,cui:.6,lh:[-120,-200],rh:[250,-230]});fDienThoai(1180,850,1.5,{nhen:smooth((s.hit('Nó chưa')-.6)/1.4)});done();g.restore()}
  vignette(.35,'#1a0f04')},
'tim-ky-chua'(s){const h2=s.on('bà đã tìm',.6,.2,inOut),cui=s.on('Bà nhìn',1.1,.1,inOut),roi=s.hit('rất lâu')-.1,z=lerp(1.02,1.75,h2);
  bg('#0a1838','#1f3f78','#4a78b0');for(let i=0;i<7;i++){const x=80+i*300;box(x-46,-100,92,1100,'#2a4f8c');box(x-46,-100,30,1100,'#4a78bc')}
  camera(lerp(960,1040,h2)-95*cui,lerp(560,lerp(470,640,cui),h2),lerp(z,1.42,cui));for(let r=0;r<2;r++)for(let i=0;i<13;i++){const x=-60+i*170+r*80,y=690+r*110;fKhach(i*3+r,x,y,1.0,{look:[clamp((1040-x)/500,-1,1),-.1],smile:-.05})}g.save();fade(.38);box(-600,-600,3200,2400,'#0a1838');g.restore();box(-600,900,3200,800,'#16305e');fDen(1040,-200,1040,420,.5,'#dff2ff',980);
  // thẩm phán chồm từ trên bục xuống
  fCanCan(430,1040,1.02,{look:[.8,lerp(.1,.4,cui)],mood:-.4+cui*.9,open:talk(s.t,1-h2*.9)*(s.t<s.at('Bà nhìn')?1:0),bua:0,tilt:.03*sin(s.t*1.5)});
  fChaoNghe(1040,1000,1.12,{cui:cui*1.5,ngua:.03*sin(s.t*2)*(1-cui),look:cui>.3?[-.1,1]:[-.8,-.3],lid:.2,mood:1,smile:lerp(.1,-.45,cui),lh:[lerp(-196,-70,cui),-215],rh:[lerp(196,70,cui),-215],shut:s.hit('rất lâu')>.9&&s.hit('rất lâu')<1.15?1:undefined});
  // giọt dầu rơi xuống loang thành vũng
  if(cui>.3){const h=max(0,roi),y=min(985,690+900*h*h),v=smooth((h-.55)/1.4);if(h<.58){at(1104,y,0,h>0?1:clamp(cui));path('M0-40C16-10 26 4 26 20A26 26 0 0 1-26 20C-26 4-16-10 0-40Z','#8fe9ff');dot(-9,16,7,'#fff');done()}else{oval(1040+64*(1-v),998,330*v+30,46*v+8,'#1f7fc0');oval(1030+64*(1-v),994,260*v,28*v,'#6fd8ff');for(let i=0;i<3;i++){const k=frac((h-.58)*.7+i/3);g.save();fade((1-k)*v);g.beginPath();g.ellipse(1050,996,300*k*v,34*k*v,0,0,TAU);pen('#ffffff',5);g.restore()}}}
  done();vignette(.5,'#050c22')},
'ca-dai-duong'(s){const a=s.at('mọi nơi'),b=s.at('mọi tần số'),c=s.at('mọi kiểu sóng'),xuong=s.on('cần dò',.9,.2,inOut),ra=s.on('toàn bộ đại dương',1.7,.2,inOut);
  if(ra<1){bg('#1f9fe8','#8fe0ff','#fff3b8');camera(960,lerp(560,620,ra),lerp(1.05,.86,ra));sun(1560,220,92,{c:'#fff0a0',hot:'#ffffff',edge:'#ffd35c',halo:3});clouds(6,{y0:60,y1:330,s:1.1});
    water(640,'#2fa8e0',{amp:8});box(-400,640,2800,10,'#ffffff88');
    // sóng vô tuyến đủ kiểu là những dải lụa, đổ xuống thành sóng biển
    const ks=[['#ff5a4a',a,.9,86],['#ffc93d',a+.15,.5,120],['#ffffff',b,3.2,46],['#ff8ac0',b+.15,5.4,30],['#7a4ae8',c,1.7,70],['#1fc8a0',c+.15,8,22]];ks.forEach(([col,t0,f,A],i)=>{const k=outCubic((s.t-t0+.3)/.9);if(k<=0||xuong>=1)return;const y=lerp(150+i*92,700+i*66,xuong);g.save();fade(1-xuong*.75);g.beginPath();for(let x=-120;x<=2040*k;x+=10){const env=i===4?abs(sin(x*.004+s.t)):i===5?(sin(x*.006-s.t*3)>0?1:.15):1,Y=y+A*env*sin(x*.006*f-s.t*(3+i));x===-120?g.moveTo(x,Y):g.lineTo(x,Y)}pen(alpha(dark(col,.2),.5),30);pen(col,20);g.restore()});
    for(let i=0;i<5;i++)water(720+i*84,['#2490d4','#1c7fc4','#1770b4','#1260a0','#0d508c'][i],{amp:16+i*6,t:s.t+i});
    // thuyền bé tí chở Chảo Nghe
    const Y=812+16*sin(s.t*1.7);at(760+30*sin(s.t*.5),Y,.05*sin(s.t*1.4));fChaoNghe(0,20,.62,{look:[.6*sin(s.t),-.8],mood:1,open:.4,ngua:.12*sin(s.t*1.1),lh:[-150,-300],rh:[150,-300]});path('M-210-20H210Q180 90 110 96H-110Q-180 90-210-20Z','#8a3a1c');path('M-210-26H210L200 14H-200Z','#ff8a4a');done();water(890,'#1770b4',{amp:18,t:s.t+2,a:.9});done()}
  if(ra>0){const k=smooth((ra-.25)/.75);g.save();fade(clamp(k*1.6));bg('#071c44','#0f3f7a','#1f6fae');stars({seed:140});sun(1700,190,110,{halo:2.8});const R=lerp(2600,430,k),Y=lerp(H+2100,560,k);earth(960,Y,R,{spin:.45+s.t*.03,sea:'#1f8fe8'});if(k>.6){const q=(k-.6)/.4;for(let i=0;i<5;i++){const u=frac(s.t*.35+i/5);ring(960,560,440+u*300,alpha('#8fe9ff',(1-u)*.5*q),8)}eyes(900,500,52,{gap:3,look:[0,.1]});mouth(900,610,70,{smile:.7})}g.restore()}
  vignette(.18,'#06234a')},
'bon-tam'(s){const roi=s.hit('Theo một')+.75,rung=s.on('phần sóng',.7,.1,inOut),lit=s.on('tám nghìn lít',.5,.15),kh=s.on('Một bồn',.8,.2,inOut),h=clamp(roi/.62),cham=roi-.62;
  bg('#ff9a5a','#ffd98a','#8fe8e0');sun(420,430,120,{halo:2.6});clouds(5,{c:'#fff3dc',y0:70,y1:300,s:1,seed:12});camera(960,lerp(540,600,kh),lerp(lerp(1,1.1,rung),1.24,kh));water(560,'#2fb8c8',{amp:8});for(let i=0;i<14;i++)box(300+rand(i)*260-60*rand(i+2),570+i*15,120+90*rand(i+5),7,'#fff0b0',4);water(660,'#1f9fb8',{amp:14,t:s.t+1});
  const bob=cham>0?14*sin(s.t*2)+70*exp(-cham*3)*cos(cham*9):0,Y=lerp(-420,900,inCubic(h))+bob,ti=.05*sin(s.t*1.5);
  // cá nhảy sau lưng mà bà không hay
  for(const [q,c,d] of[[s.at('hai nghìn')-.1,'#ff5a7a',1],[s.at('mười tám')+.2,'#7a4ae8',-1],[s.at('ta đã dò')+.1,'#ff5a7a',1]]){const u=(s.t-q)/1.1;if(u>0&&u<1){const x=960-d*(620-420*u),y=800-560*sin(u*PI);at(x,y,d*(-1+2*u));fish(0,0,1.7,{c,dir:d});done()}burst(960-d*620,800,s.t-q,{r:150,n:12,c:'#ffffff',dur:.5});burst(960-d*200,800,s.t-q-1.05,{r:150,n:12,c:'#ffffff',dur:.5})}
  fBon(960,Y,1.0,{rot:ti,trong(){fChaoNghe(-30,20,.98,{khan:0,cui:0,look:kh>.5?[.2,.6]:[.7,-.4],smile:.9,mood:.6,shut:kh>.4&&kh<1?1:undefined,lh:[-300,-270],rh:[262,-330]});fKhanTam()}});
  // cần câu và hơi nước
  const qx=960+262,qy=Y-330;line(qx,qy,qx+300,qy-230,'#7a3c14',13);line(qx+300,qy-230,qx+330,850+8*sin(s.t*3),'#ffffff',4);at(qx+330,852+10*sin(s.t*3));dot(0,0,24,'#ff4a3a');path('M-24 0A24 24 0 0 1 24 0Z','#ffffff');done();fTay(qx,qy,24,'#dfe6ff');for(let i=0;i<5;i++)smoke(720+i*120,Y-270,{n:6,h:330,w:26,c:'#ffffff66',lean:50});
  if(cham>0){for(let i=0;i<30;i++){const a=-PI*rand(i),v=500+700*rand(i+3),x=960+cos(a)*v*cham*1.2,y=900+sin(a)*v*cham+900*cham*cham;if(y<960)dot(x,y,10+18*rand(i+6),i%2?'#ffffff':'#8ff0f0')}}
  water(910,'#178aa8',{amp:18,t:s.t+2});water(1000,'#10708f',{amp:20,t:s.t+4});done();tag(400,170,'≈ 8.000 lít',{p:lit,size:92,b:'#0f5a78',pad:38});vignette(.2,'#0a3a4a')},
'khong-ca'(s){const cam=s.on('rồi tuyên bố',.55,.1,outBack),lan=s.on('không có cá',1.5,-.15,inOut),wx=s.hit('không có cá');
  bg('#ff9a5a','#ffd98a','#8fe8e0');const cy=lerp(560,2050,lan);camera(lerp(1010,960,cam),lerp(lerp(700,520,clamp(cam)),cy,lan),lerp(lerp(1.72,1,cam),1,lan));sun(420,430,120,{halo:2.6});clouds(5,{c:'#fff3dc',y0:70,y1:300,s:1,seed:12});box(-600,560,3200,3000,vgrad(560,2700,'#2fb8c8','#1f8fc0','#0f5fa0','#082f6a'));for(let i=0;i<14;i++)box(300+rand(i)*260-60*rand(i+2),575+i*13,120+90*rand(i+5),7,'#fff0b0',4);
  // dưới mặt nước
  g.save();g.translate(0,1000);lightShafts({a:.22,h:1700,y:-60});g.restore();for(let i=0;i<46;i++){const g0=floor(i/16),x=((i*61+s.t*(130+g0*50))%2600)-300,y=1420+g0*330+110*sin(i*1.7)+20*sin(s.t*2+i);fish(x,y,.55+.35*rand(i),{c:['#ffb03a','#ff6a8a','#7ff0d0'][g0],f:['#fff0a0','#ffd0e0','#ffffff'][g0],seed:i})}for(let i=0;i<5;i++)fSua(180+i*420,1650+260*(i%2)+30*sin(s.t+i),.9+.3*rand(i),['#ffb0d8','#c0a8ff','#fff0b0'][i%3],i);
  const X=lerp(-1500,1500,clamp((wx+.1)/4.2)),Y=2150-50*smooth(wx/3);fCaVoi(X,Y,1.15,{look:[lerp(.8,-.6,smooth((wx-1.4)/1)),-.7]});for(let i=0;i<9;i++)leafy(-60+i*260,2720,1.15,.1*sin(s.t+i),{a:'#06244f',b:'#0b4a6a'});g.save();g.translate(0,1500);bubbles(26,{r:18,a:.5});g.restore();
  // bồn rỗng và tấm biển hùng hồn
  const bob=14*sin(s.t*2);fBon(960,900+bob,1.0,{rot:.05*sin(s.t*1.5),trong(){fChaoNghe(-30,20,.98,{khan:0,cui:lerp(1.4,0,cam),look:cam>.4?[0,.2]:[.8*sin(s.t*3),1],smile:cam>.4?.95:-.2,mood:cam>.4?.5:-.4,open:cam*.3,lh:[-290,-275],rh:[lerp(210+40*sin(s.t*2.6),270,cam),lerp(-300,-470,cam)]});fKhanTam()}});
  const hx=960+lerp(210+40*sin(s.t*2.6),270,cam)*.98,hy=900+bob+lerp(-300,-470,cam)*.98;if(cam<.4){at(hx,hy);line(0,0,150,110,'#7a3c14',12);g.beginPath();g.ellipse(190,140,66,30,.3,0,TAU);pen('#ffd35c',10);path('M130 134Q190 250 250 156Z','#ffffff88');done()}else{at(hx+20,hy-60,.06*sin(s.t*4),clamp(cam));line(0,60,0,-110,'#7a3c14',16);box(-210,-310,440,210,'#8a4a1a',14);box(-200,-300,420,190,'#fff3dc',10);fish(6,-205,1.5,{c:'#2f8fc0',f:'#7fd0e8'});dot(0,0,0,'#fff');ring(8,-205,84,'#e0301f',17);line(-52,-265,68,-145,'#e0301f',17);done()}
  g.save();fade(.5);water(905,'#2fb8c8',{amp:16,t:s.t+2,h:1040});g.restore();done();vignette(lerp(.2,.45,lan),'#04204a')},
'trai-dat-sinh-doi'(s){const ta=s.on('mười năm ánh sáng',.8,.1,outCubic),may=s.on('máy tốt nhất',.9,.25,inOut),tat=s.on('vẫn chưa nghe',1,.1,inOut),kem=s.on('Đặt một',.7,.1,outBack);
  bg('#06281f','#0f5a40','#e88a3a');stars({seed:150,n:120});nebula(['#1fa87a','#ff9a3a','#0f7a6a'],{seed:41,a:.45});camera(lerp(1010,880,may),540,lerp(lerp(1.14,1,ta),1.1,may));
  // Trái Đất sinh đôi: ồn như chợ
  const X=1500,Y=530,nh=1+.02*sin(s.t*14);glow(X,Y,560,'#ffb04a',.6);if(kem>0){at(X,Y,.03*sin(s.t*9),kem*nh);for(let i=0;i<12;i++){const a=i*TAU/12+s.t*.08;at(cos(a)*268,sin(a)*268,a+PI/2);if(i%3===0){box(-26,-60,52,92,'#1c2a3a',10);box(-20,-52,40,66,['#ffcf5a','#7ff0d0','#ff8a9a'][i%2],5);dot(0,22,5,'#fff')}else if(i%3===1){path('M-14 20V-14L-46-62H46L14-14V20Z','#e8503a');oval(0,-62,46,13,'#ffd98a')}else{line(0,30,0,-70,'#dfe6ff',9);for(let j=0;j<3;j++)line(-24+j*5,-14-j*24,24-j*5,-14-j*24,'#dfe6ff',6);dot(0,-74,9,frac(s.t*2+i)<.5?'#ff4a3a':'#ffd35c')}done()}earth(0,0,240,{spin:s.t*.04+.3,land:'#6fcf4a',atmo:'#ffd98a'});for(let i=0;i<26;i++){const a=rand(i)*TAU,q=200*sqrt(rand(i+9));dot(cos(a)*q,sin(a)*q,5,'#fff3a0')}eyes(-10,-20,42,{gap:3,look:[-.7,0],mood:.6});mouth(-10,74,74,{open:talk(s.t,1),smile:.8});done()}
  // sóng điện thoại chạy sang trái, yếu dần rồi tan thành bụi
  for(let i=0;i<9;i++){const k=frac(s.t*.22+i/9),x=X-300-k*900,A=130*pow(1-k,1.7)*kem,al=pow(1-k,1.3)*(1-tat*.55*(k>.4?1:0));if(k<.86&&al>.03){g.save();fade(al);g.beginPath();g.arc(x+170,Y,170+k*120,PI-.62,PI+.62);pen('#ffe08a',4+18*(1-k));g.restore()}else for(let j=0;j<5;j++)dot(x+rand(j+i)*70-30,Y+(rand(j*3+i)-.5)*260,5*(1-k)*4,'#ffe08a88')}
  // phía ta: Chảo Nghe đứng trên Trái Đất, cùng cả dàn kính tương lai
  const ex=330,ey=900;earth(ex,ey+90,300,{spin:.12});const n=may;for(let i=0;i<4;i++){const a=-PI/2+(i-1.5)*.42,k=outBack(clamp(n*2-i*.25));if(k>0&&i!==1&&i!==2){at(ex+cos(a)*300,ey+90+sin(a)*300,a+PI/2,k*.55);line(0,0,0,-110,'#8ea0d0',18);path('M-110-190Q-90-80 10-96Q110-110 116-230Z','#dfe6ff');line(0,-140,60,-240,'#fff',8);dot(60,-240,12,'#ff6f9f');done()}}
  fChaoNghe(ex+20,ey-196,.72,{ngua:lerp(.12,.3,may),look:[.9,-.2],mood:tat>.4?1:.2,smile:tat>.4?-.3:.2,lh:[-140,-200],rh:[250,lerp(-250,-440,may)]});if(may>0){at(ex+20+180,ey-196-lerp(250,440,may)*.72,-.1,may);path('M-10-16L150-70V70L-10 16Z','#ffd35c');oval(150,0,22,70,'#c9851f');done()}if(tat>.3)text(ex+190,ey-650+8*sin(s.t*3),'?',130*outBack(tat),{c:'#ffe08a',w:900});
  if(ta>0){const y=250;g.save();fade(1-may);line(lerp(1230,560,ta),y,1230,y,'#ffffff',7);line(1230,y-22,1230,y+22,'#fff',7);line(lerp(1230,560,ta),y-22,lerp(1230,560,ta),y+22,'#fff',7);g.restore()}done();tag(895,170,'10 năm ánh sáng',{p:ta*(1-may),size:60,b:'#c2562a',pad:28});vignette(.3,'#03180f')},
'im-hay-diec'(s){const tai=s.on('hay ta mới',.8,.2,inOut),gan=s.on('áp tai',1.1,.4,inOut),bong=s.hit('một giây');
  bg('#04161c','#0a2f38','#134a4a');for(let i=0;i<9;i++)glow(140+i*220,960,260,'#1f6a6a',.25);camera(lerp(960,1020,gan),lerp(540,765,gan),lerp(lerp(1.02,1.08,s.p),1.95,gan));
  // cánh cửa cao ngất mang dáng Sự Im Lặng, khe giữa hắt sáng
  const x=960,rung=.6+.4*sin(s.t*2.1),be=bong>.1&&bong<.9?sin((bong-.1)/.8*PI):0;glow(x,700,820,'#ffb03a',.28*rung);path('M560 1010V480C560 190 760 20 960 20C1160 20 1360 190 1360 480V1010Z','#02080c');path('M596 1010V484C596 216 780 56 960 56C1140 56 1324 216 1324 484V1010Z','#ffb03a');path('M610 1010V486C610 226 790 72 948 70V1010Z','#123a5a');path('M1310 1010V486C1310 226 1130 72 972 70V1010Z','#0d2c48');
  for(const d of[-1,1]){for(let i=0;i<3;i++){const y=470+i*180;box(x+d*195-118,y,236,146,'#071c30',14);box(x+d*195-106,y+12,212,122,d<0?'#1c4f78':'#174266',10);spark(x+d*195,y+73,26*(.7+.3*sin(s.t*2+i+d)),'#8fd8ff')}ring(x+d*52+be*8*sin(s.t*30),760+be*10,24,'#ffd35c',9)}for(let i=0;i<26;i++)spark(660+rand(i)*600,130+rand(i+3)*280+abs(rand(i)-.5)*180,7+6*rand(i+5),'#bfe9ff');
  // mắt Sự Im Lặng nằm ngay trên cửa
  for(const d of[-1,1]){glow(x+d*120,300,120,'#b9a6ff',.5);eye(x+d*120,300,58,{shut:blink(T,2),look:[lerp(0,.2,tai),lerp(.1,1,tai)],lid:.2,lidc:'#123a5a',c:'#efe9ff',iris:'#2a1a6e'})}
  g.save();fade(.75*rung+.25);poly([[950,1010],[970,1010],[1190,1180],[730,1180]],vgrad(1010,1180,'#ffd98a',alpha('#ffb03a',0)));g.restore();box(948,70,24,940,'#fff0b0');if(bong>.1&&bong<1.3){const u=(bong-.1)/1.2;box(948,lerp(-200,1010,u),24,300,'#3a1a06')};box(-600,1008,3200,700,'#0a2a30');poly([[944,1008],[976,1008],[1360,1500],[560,1500]],'#ffb03a55');
  // Trái Đất nhón chân áp tai vào khe
  const ex=lerp(330,1062,tai),ey=900+(tai>0&&tai<1?-46*abs(sin(tai*PI*4)):0),r=74;for(const d of[-1,1]){limb(ex+d*26,ey+58,ex+d*30,1008,30,30,1,'#1c5fa8',15);oval(ex+d*30+6,1006,22,10,'#0d2347')}softShadow(ex,1012,100,14,.6);earth(ex,ey,r,{spin:.12});oval(ex-74,ey-8,17,25,'#45c46a');oval(ex-76,ey-8,9,15,'#2a8a4a');limb(ex-50,ey+30,ex-lerp(90,86,tai),ey-46,44,44,1,'#1c5fa8',13);dot(ex-88,ey-46,13,'#7fd0ff');limb(ex+56,ey+26,ex+88,ey+lerp(60,10,gan),40,40,-1,'#1c5fa8',13);eyes(ex+8,ey-8,17,{gap:2.9,look:tai>.8?[-.9,-.1]:[.5,-.7],shut:gan>.5&&bong<.1?.75:undefined,mood:.7});mouth(ex+8,ey+30,24,{smile:gan>.5?-.1:.2,open:be*.7});if(gan>.6)for(let i=0;i<3;i++){const k=frac(s.t*.8+i/3);g.save();fade((1-k)*.9);g.beginPath();g.arc(964,ey-10,20+k*70,-.6,.6);pen('#ffe08a',6);g.restore()}
  done();vignette(.5,'#020a0c')},
});

// ==== src/80-phan-quyet.js
// ===== PHÁN QUYẾT VÀ PHÒNG XỬ BÊN KIA: vàng–ngọc, nắng giấy bay, quỹ đạo Sao Mộc, lam khuya, san hô ngọc =====
KZ.enter({'can-dong':{type:'wipe',dir:'up',len:.6},'phan-quyet':{type:'flash',len:.35,c:'#fff6c8'},'dieu-tra':{type:'iris',x:960,y:500,len:.7},'con-lai':{type:'push',dir:'right',len:.7},'ghe-kia':{type:'cut'},'ten-ta':{type:'cut'}});
// tàu thăm dò hai cánh pin mặt trời dài, đội mũ thám tử
function fTauDo(x,y,s,rot=0,o={}){const {xoe=1,look=[.6,0],mu=1}=o;at(x,y,rot,s);
  for(const d of[-1,1]){line(0,0,d*130,0,'#8a93c0',14);for(let i=0;i<4;i++){const w=112*xoe,X=d*(130+i*(w+8));g.save();g.translate(X,0);g.scale(d,1);box(0,-78,w,156,'#5a2f14',6);box(6,-72,w-12,144,i%2?'#2f58c8':'#3f6ae0',4);for(let j=1;j<4;j++)line(6,-72+j*36,w-6,-72+j*36,'#8fb0ff',3);line(w/2,-72,w/2,72,'#8fb0ff',3);g.restore()}}
  box(-86,-118,172,236,'#a8641c',22);box(-86,-124,172,230,'#ffc93d',22);box(-86,-124,172,50,'#ffe9a0',22);path('M-116 118Q0 196 116 118Z','#dfe6ff');path('M20 158Q80 150 116 118H40Z','#a9b8e0');line(0,150,0,206,'#a9b8e0',9);dot(0,210,14,'#ff6a4a');for(const d of[-1,1])line(d*40,-120,d*96,-210,'#a9b8e0',7);
  eyes(0,-20,30,{gap:2.7,look,mood:.4,bc:'#5a2f14'});mouth(0,42,44,{smile:.6});if(mu){at(0,-120,-.05);path('M-128 6Q0-34 128 6Q60 30 0 26Q-60 30-128 6Z','#6a3a1a');path('M-84-2C-84-104 84-104 84-2Q0 26-84-2Z','#a8642c');path('M-86-14Q0 12 86-14V6Q0 34-86 6Z','#3a1e0c');done()}
  if(o.kinh){const h=limb(84,30,o.kinh[0],o.kinh[1],110,110,-1,'#8a93c0',14);at(h[0],h[1],.6);box(-9,0,18,86,'#6a3a1a',7);dot(0,-56,58,'#cfeeff55');ring(0,-56,60,'#ffd35c',13);ring(0,-56,44,'#ffffff',6,3.4,4.6);done()}done()}
// kính thiên văn gương vàng lục giác, có mũi để ngửi
function fKinhVang(x,y,s,rot=0,o={}){const {look=[.7,0],hit=0}=o;at(x,y,rot,s);for(let i=0;i<5;i++)poly([[-330+i*8,150+i*24],[330-i*8,150+i*24],[250,176+i*24],[-250,176+i*24]],['#e8c8ff','#c79af0','#a874dc','#8a56c4','#6f3fa8'][i]);
  const hex=(a,b,r,c)=>{const p=[];for(let i=0;i<6;i++){const q=i*PI/3+PI/6;p.push([a+cos(q)*r,b+sin(q)*r])}poly(p,c)};box(-40,60,80,110,'#4a4478',10);const R=66;for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(abs(q+r)>2)continue;const X=(q+r/2)*R*1.78,Y=r*R*1.54-70;hex(X,Y,R+3,'#8a5a14');hex(X,Y,R-3,q||r?((q+r)%2?'#ffc93d':'#ffd86a'):'#e8a01f');poly([[X-30,Y-34],[X+6,Y-46],[X-22,Y+22]],'#fff3c088')}
  for(const [a,b] of[[-150,-280],[150,-280],[0,140]])line(a*.7,b*.7-20,0,-70,'#4a447866',7);eyes(0,-112,40,{gap:3,look,mood:.5,bc:'#7a4a0c'});const p=1+.14*hit*sin(T*13);at(0,-28,0,p,1/p);path('M-46 24C-58-10-22-46 0-60C22-46 58-10 46 24Q0 54-46 24Z','#e8743a');oval(-17,20,9,13,'#7a2a14');oval(17,20,9,13,'#7a2a14');done();mouth(0,44,50,{smile:.5});done()}
// những khán giả của phòng xử bên kia: không ai giống ai
const FLA=[['#ff7a5a','#ffd0a0'],['#ffc93d','#fff0a8'],['#ff9cc8','#ffe0ee'],['#a8f05a','#efffc0'],['#c88aff','#f0dcff']];
function fNguoiLa(i,x,y,s,o={}){const [c,c2]=FLA[i%5],k=i%4,look=o.look||[0,0],b=5*sin(T*1.8+i*1.3);at(x,y+b,.04*sin(T*1.1+i),s);
  if(k===0){for(const d of[-1,1])curve(d*30,-120,d*50,-210,d*(74+8*sin(T*2+i)),-236,c,15);path('M-86 60C-110-60-70-140 0-140C70-140 110-60 86 60Z',c);path('M-30 60C-44-20-24-70 0-70C24-70 44-20 30 60Z',c2);for(const d of[-1,1])eye(d*(74+8*sin(T*2+i)),-244,27,{look,shut:o.shut??blink(T,i)});mouth(0,-88,38,{smile:.4})}
  else if(k===1){blob(0,-40,98,c,{seed:i,amp:.05});for(let j=0;j<7;j++){at(0,-40,-1.2+j*.4);path('M-15-88L0-138L15-88Z',dark(c,.15));done()}eye(0,-56,46,{look,shut:o.shut??blink(T,i)});mouth(0,16,44,{smile:.5})}
  else if(k===2){for(let j=0;j<5;j++)curve(-50+j*25,20,-60+j*30+12*sin(T*2+j),60,-46+j*24,96,dark(c,.2),15);path('M-100 30C-118-120-60-170 0-170C60-170 118-120 100 30Q0 74-100 30Z',c);for(let j=-1;j<2;j++)eye(j*46,-70-(j?0:26),21,{look,shut:o.shut??blink(T,i)});oval(-46,-128,26,13,c2,-.5);mouth(0,-8,36,{smile:.4})}
  else{path('M-60 70C-70-40-54-190 0-210C54-190 70-40 60 70Z',c);for(let j=0;j<4;j++)oval(0,-10-j*2+j*24-20,44,7,c2);for(const d of[-1,1])path(`M${d*40} -150Q${d*110} -210 ${d*100} -120Q${d*70} -110 ${d*46} -118Z`,dark(c,.15));eyes(0,-120,23,{gap:2.5,look,shut:o.shut??blink(T,i)});mouth(0,-76,32,{smile:.4})}done()}
// phòng xử san hô trong một thế giới khác
function fToaLa(o={}){const {look}=o;bg('#06303a','#0f7a7a','#6fe0b0');glow(960,300,900,'#c8ffd8',.35);
  sphere(420,250,130,'#ff8a5a',{atmo:'#ffb08a',draw(R){for(let i=0;i<5;i++)box(-R,-R+i*R*.42,2*R,R*.16,'#ffb07a')}});dot(610,140,36,'#fff0c0');stars({seed:160,n:60,a:.7});
  // vòm san hô uốn
  for(let l=0;l<3;l++){const c=['#0c5a62','#137a78','#1f9a8a'][l],q=l*150;for(const d of[-1,1])for(let j=0;j<4;j++){const x=960+d*(900-q*.9-j*70),w=74-j*12-l*4;g.beginPath();g.moveTo(x,1100);g.bezierCurveTo(x+d*70,700,x-d*(20+j*50),420,960+d*(180+j*120-l*20),90+l*70+j*50);pen(c,w);dot(960+d*(180+j*120-l*20),90+l*70+j*50,w*.8,c);dot(960+d*(180+j*120-l*20),90+l*70+j*50,w*.36,['#ff9cc8','#ffc93d','#ff7a5a'][(j+l)%3])}}
  for(let i=0;i<9;i++){const x=180+i*195,y=120+50*sin(i*2.1)+10*sin(T+i);line(x,-50,x,y,'#0a4a50',6);path(`M${x-34} ${y+36}Q${x-38} ${y-26} ${x} ${y-28}Q${x+38} ${y-26} ${x+34} ${y+36}Q${x} ${y+20} ${x-34} ${y+36}Z`,['#ff9cc8','#ffc93d'][i%2]);glow(x,y+30,110,'#ffe9a0',.5)}
  for(let r=0;r<2;r++)for(const d of[-1,1])for(let i=0;i<4;i++){const x=960+d*(330+i*175+r*70),y=700+r*170;if(i===0)path(`M${960+d*(250+r*70)} ${y+60}Q${960+d*620} ${y+20} ${960+d*1040} ${y+60}V1200H${960+d*(250+r*70)}Z`,r?'#0a4a50':'#0d6064');fNguoiLa(i+r*3+(d>0?2:0),x,y,.86+.16*r,{look:look||[-d*.8,.2]})}
  path('M-200 940Q960 890 2120 940V1300H-200Z','#0a5a5a');oval(960,1010,430,86,'#ff9a7a');oval(960,1004,390,72,'#ffc0a0');fDen(960,-60,960,300,.45,'#fff6c8',1010);
  fGhe(960,1010,.93,{bien:0,sang:.8,c:'#ff7a5a',go:'#2fb89a'})}
// tấm biển bên kia; q 0..1 lật từ lưng trống sang mặt có hình
function fBienLa(x,y,s,q,qa=true){const c=cos(q*PI),k=max(.03,abs(c));at(x,y,.05*sin(T*1.4)*(q<=0||q>=1?1:0),s);line(-62,-34,-62,-2,'#ffe9a0',4);line(62,-34,62,-2,'#ffe9a0',4);g.scale(1,k);box(-134,-2,268,196,'#7a3c08',12);box(-130,-8,260,194,'#fff1cf',12);
  if(c<0){ // nét sáp màu trẻ con: quả cầu xanh, cỏ, người que nắm tay
    clip(()=>g.roundRect(-130,-8,260,194,12),()=>{for(let i=0;i<20;i++)line(-126+i*14,0,-140+i*14,150,'#bfe6ff',6)});const nh=(d,co,w)=>{path(d,co,w);g.save();fade(.5);g.translate(2,2.5);path(d,co,w*.5);g.restore()};dot(0,70,57,'#4fa8f0');for(let i=0;i<9;i++)line(-46+i*11,34+abs(i-4)*4,-54+i*11,104-abs(i-4)*4,'#2f86d8',5);nh('M0 12C36 10 60 38 58 70C58 104 30 130 0 128C-34 128-58 102-57 70C-58 38-32 12 0 12','#1f5fb0',6);path('M-40 40Q-20 22-4 40Q-10 62-26 64Q-46 60-40 40Z','#5fc04a');path('M10 66Q34 50 46 74Q38 104 18 106Q2 88 10 66Z','#5fc04a');dot(-14,66,5.5,'#1b0b3a');dot(16,66,5.5,'#1b0b3a');curve(-18,84,2,102,22,82,'#1b0b3a',5);
    for(const [d,cl] of[[-1,'#e8503a'],[1,'#8a4ae8']]){const X=d*96;ring(X,74,13,cl,6);line(X,88,X,122,cl,6);line(X,122,X-12,146,cl,6);line(X,122,X+12,146,cl,6);line(X,98,X-d*30,86,cl,6);line(X,98,X+d*16,80,cl,6)}spark(-100,26,14,'#ffb03a');dot(98,24,13,'#ffc93d');for(let i=0;i<8;i++){const a=i*PI/4;line(98+cos(a)*18,24+sin(a)*18,98+cos(a)*25,24+sin(a)*25,'#ffc93d',4)}text(0,162,'TRÁI ĐẤT',33,{c:'#5b1a52',w:900,qa})}
  done()}
KZ.film({
'can-dong'(s){const t0=s.at('đặt mọi'),t1=s.at('Nó nghiêng'),t2=s.at('rồi bên kia'),t3=s.at('rồi dừng lại'),mo=s.on('Nó nghiêng',.8,.35,inOut),kt=s.on('rồi dừng lại',1.6,0,x=>x);
  bg('#0f6a66','#2fb8a0','#ffe08a');rays(960,420,{n:22,r:1800,c:'#fff6c8',a:.22,sp:.02});for(let i=0;i<5;i++)ring(960,430,300+i*150,'#ffffff18',26);
  let ng=.09*sin(s.t*2.6);if(s.t>t1-.2)ng=lerp(ng,-.34,smooth((s.t-t1+.2)/.6));if(s.t>t2-.15)ng=lerp(-.34,.34,inOut((s.t-t2+.15)/.75));if(s.t>t3-.1)ng=.34*exp(-(s.t-t3+.1)*2.4)*cos((s.t-t3+.1)*8);
  const L=330*1.55,X0=960,Y0=1190,by=Y0-392*1.55;camera(lerp(lerp(700,1220,smooth((s.t-.2)/(t1-.4))),960,mo),lerp(700,560,mo),lerp(1.32,.98,mo));
  const vat=(f,i,ben,x,y)=>{const h=s.t-t0+.75-i*.34;if(h<=0)return;const k=clamp(h/.4),yy=lerp(-900,y,inCubic(k)),n=h>.4?-30*abs(sin((h-.4)*9))*exp(-(h-.4)*4):0;g.save();g.translate(x,yy+n);f();g.restore()};
  fCanCan(X0,Y0,1.55,{tilt:ng,bua:0,look:[clamp(ng*2.6,-1,1)*(kt>0?1-kt:1),mo>.5?.1:.6],mood:kt>.4?.8:0,smile:kt>.4?-.05:.2,open:s.t>t1&&s.t<t3?.25:0,l(){vat(()=>{at(0,-34,-.2,.42);fVe(0,0,1,0);done()},0,-1,-56,0);vat(()=>{at(0,-30,.3,.42);fGang(0,0,1,1);done()},2,-1,62,0);vat(()=>fBatPho(0,-34,.24,{bang:1}),4,-1,-20,-58);vat(()=>{at(0,0,.2);rock(0,-22,30,{c:'#c2552e',seed:4});done()},6,-1,54,-104)},
    r(){vat(()=>fBon(0,-14,.26),1,1,-44,0);vat(()=>{fTeBao(0,-32,34,{c:'#8fd62f',seed:2});eyes(0,-36,8,{gap:3})},3,1,66,0);vat(()=>{for(let i=0;i<6;i++)spark(-50+i*20,-20-24*(i%2),21,['#fff','#ffe08a'][i%2],T+i)},5,1,20,-66);vat(()=>{glow(0,-40,90,'#ffe04a',.6+.4*sin(T*3));box(-30,-78,60,78,'#dff6ff88',14);box(-34,-92,68,18,'#8a5a1c',6);for(let i=0;i<3;i++)dot(-14+i*14+4*sin(T*2+i),-34-12*sin(T*1.7+i*2),7,'#ffe04a');curve(-22,-62,-26,-36,-20,-14,'#ffffff',5)},7,1,-46,-76)}});
  // bụi vàng rơi ở hai đĩa
  for(let i=0;i<34;i++){const u=frac(s.t*.35+rand(i)),d=i%2?1:-1;g.save();fade(1-u);dot(960+d*(420+160*rand(i+3)),500+u*560,5+5*rand(i+6),'#fff0b0');g.restore()}done();
  if(kt>.75)for(const d of[-1,1])ring(960,540,0,'#fff');vignette(.22,'#04302e')},
'phan-quyet'(s){const go=s.hit('Phán quyết')+.02,dau=s.hit('chưa đủ')-.02,p2=s.on('Phán quyết',.3,-.55,inOut),p3=s.on('Không kết tội',.8,.3,inOut),tuyet=max(0,s.hit('Không kết tội')+.1),dg=s.on('Phiên tòa tạm hoãn',.9,.1,inOut);
  if(p2<1){const [a,b]=go>0?shake(34*exp(-go*6)):[0,0];bg('#ff8a3a','#ffc04a','#fff0a0');rays(1080,830,{n:18,r:1900,c:'#fff',a:.35});camera(960+a,560+b,1.06);box(-300,850,2600,600,'#8a3f14');box(-300,850,2600,30,'#ffb05a');box(760,772,640,90,'#5a2408',30);box(760,762,640,70,'#c9682a',30);const r=go<0?-.75+.1*sin(s.t*20)*0:-.75*(1-1);const gc=go<0?lerp(-.55,0,inCubic((go+.35)/.35)):-.16*exp(-go*4)*abs(sin(go*16));at(300,900,gc);box(0,-240,700,56,'#a3542a',26);box(0,-240,700,20,'#d98a4a',12);box(620,-420,330,290,'#7a3018',40);box(620,-430,330,130,'#c9683a',40);for(const x of[650,890])box(x,-434,34,300,'#ffd35c',10);dot(40,-206,96,'#ffe0b0');for(let i=0;i<4;i++)oval(10+i*44,-222,30,60,'#ffc98a',.1);done();path('M-200 1200C-120 900 160 640 330 640L380 760C260 860 200 1000 180 1200Z','#2a1470');path('M250 610L390 640L410 780L300 790Z','#ffffff');shock(1080,770,go,{r:1100,c:'#fff',w:60});burst(1080,770,go,{r:620,n:34,c:['#fff','#ffd35c','#ff6a3a'],size:24});done()}
  if(p2>0&&p3<1){g.save();fade(p2);bg('#f0b04a','#d9782f');for(let i=0;i<14;i++)box(-100,i*84-20,2200,10,'#c9682a55');const j=dau>0?shake(26*exp(-dau*6)):[0,0];camera(960+j[0],540+j[1],lerp(1.02,1.1,s.p*2),-.05);box(330,-60,1300,1300,'#8a3f1466',14);box(300,-90,1300,1300,'#fffaf0',14);box(300,-90,1300,120,'#19b0a8',14);for(let i=0;i<11;i++)box(400,130+i*86,1100-260*rand(i),20,i%4?'#e8dcc4':'#cfc0a0',10);
    // con dấu giáng xuống
    const k=clamp((dau+.28)/.28),hien=dau>0;if(hien){at(960,540,-.09,1+.35*exp(-dau*12));g.strokeStyle='#d9281f';g.lineWidth=20;g.beginPath();g.roundRect(-520,-190,1040,380,34);g.fillStyle='#fffaf0';g.fill();g.stroke();ring(0,0,0,'#fff');g.beginPath();g.roundRect(-488,-158,976,316,22);pen('#d9281f',7);text(0,4,'CHƯA ĐỦ\nBẰNG CHỨNG',124,{c:'#d9281f',w:900,line:1.08,qa:p3<=0&&dau>.55});done();burst(960,540,dau,{r:760,n:26,c:['#d9281f','#ffd35c','#fff']})}
    const up=dau>0?outCubic((dau-.12)/.5):0,sy=dau<0?lerp(-900,0,inCubic(k)):lerp(0,-1300,up);at(960,540+sy,-.09);box(-500,-200,1000,170,'#5a2408',30);box(-500,-210,1000,120,'#c9682a',30);path('M-90-200C-60-330-130-420-110-520H110C130-420 60-330 90-200Z','#8a3f14');dot(0,-560,130,'#a8501c');dot(-34,-596,48,'#e0905a');done();done();g.restore()}
  if(p3>0){g.save();g.translate(0,1100*(1-p3));g.beginPath();g.rect(-10,-10,W+20,H+20);g.clip();bg('#8fe0ff','#fff0c0','#ffb04a');camera(960,lerp(600,520,s.p),lerp(1.12,1,smooth((s.t-s.at('Không kết tội'))/3)));fToa({troi:1,c:['#5ac8f0','#a8e8f0','#fff0b0','#ffb04a'],nhay:exp(-tuyet*.5),cuoi:.7,look:[0,-.6],on:.4});g.save();fade(.24);box(-300,-300,2600,1800,'#ffe08a');g.restore();for(let i=0;i<4;i++)fDen(300+i*440,-80,140+i*520,190,.3,'#fffbe0',1000);
    fCanCan(960,700,.72,{look:[.3*sin(s.t*2),-.4],smile:.8,mood:.6,bua:1,rh:[230,-330],gocBua:-.2});fBuc(960,872,.8);fBanTinh(400,1040,.66,{chay:s.t*.5,look:[.5,-.8],smile:.3,open:.2,lh:[-260,-520],rh:[260,-520]});fCapTap(1530,1050,.66,{mo:.25+.1*sin(s.t*6),look:[-.4,-.8],smile:1,lh:[-300,-330],rh:[300,-330]});fIm(960,1078,.4,{look:[.2*sin(s.t),-.8],lid:.1});
    // giấy tung như tuyết
    for(let i=0;i<64;i++){const z=.5+rand(i+7),x=rand(i)*2100-90+70*sin(s.t*1.3+i),y=-120-900*rand(i+3)+tuyet*(330+230*rand(i+9))+(rand(i+2)<.6?700*tuyet/(tuyet+1.2):0);if(y>1250)continue;at(x,y,sin(s.t*1.6+i)*.9,z,z*(.35+.65*abs(cos(s.t*2.1+i*1.7))));box(-34,-44,68,88,i%5?'#ffffff':'#ffe9b0',4);for(let j=0;j<4;j++)box(-24,-30+j*17,48-14*(j%2),6,'#c9d6e8',3);done()}done();g.restore();
    // đèn hạ dần, treo biển tạm hoãn
    if(dg>0){const y=lerp(-260,205,outBack(dg));at(960,y,.03*sin(s.t*2.5));for(const d of[-1,1])line(d*300,-600,d*300,-70,'#8a4a14',12);box(-420,-96,840,190,'#7a3c08',22);box(-412,-106,824,186,'#fff1cf',22);text(0,-10,'TẠM HOÃN',118,{c:'#0f6a66',w:900});done()}}
  vignette(.22,'#5a2408')},
'dieu-tra'(s){const p2=s.on('Những chiếc kính',.8,.3,inOut),bay=smooth(s.t/s.at('Những chiếc kính')),soi=s.on('để soi',.9,.1,inOut),ngui=s.on('cách ngửi',.8,.1),nam=s.on('Năm hai nghìn',.5,-.1)*s.off('Những chiếc kính',.3,.75);
  if(p2<1){g.save();g.translate(-2000*p2,0);bg('#2a0f14','#7a2f1a','#e88a3a');stars({seed:170,n:120});camera(lerp(960,1080,soi),lerp(540,500,soi),lerp(1.02,1.34,soi));
    // Sao Mộc choán góc, Europa băng nứt
    sphere(1720,980,700,'#f0b878',{atmo:'#ffb070',draw(R){for(let i=0;i<11;i++){const y=-R+i*R*.19;g.beginPath();g.moveTo(-R,y);for(let x=-R;x<=R;x+=60)g.lineTo(x,y+12*sin(x*.012+i*2+s.t*.6));for(let x=R;x>=-R;x-=60)g.lineTo(x,y+R*.1+10*sin(x*.014+i+s.t*.5));fill(['#c9682f','#ffe0b0','#d98a4a','#fff0d0','#b8522a'][i%5])}oval(-R*.42,-R*.3,R*.17,R*.09,'#b8362a');oval(-R*.42,-R*.3,R*.1,R*.05,'#e0603a')}});
    const ex=1330,ey=330,R=150;glow(ex,ey,260,'#cfeeff',.5);sphere(ex,ey,R,'#dff0f8',{draw(r){for(let i=0;i<13;i++){const a=rand(i)*PI,b=rand(i+20)*r*1.3-r*.65;g.save();g.rotate(a);curve(-r,b,0,b+r*(rand(i+4)-.5)*.7,r,b+20,i%3?'#c9785a':'#a8503a',4+5*rand(i));g.restore()}}});eyes(ex+4,ey-10,24,{gap:3,look:[-.8,.3],mood:.6});mouth(ex+4,ey+38,30,{smile:.3,open:soi*.4});
    const X=lerp(-260,870,outCubic(bay*1.1)),Y=lerp(820,520,bay);for(let i=0;i<14;i++){const u=i/14;dot(X-60-i*52,Y+40+i*18+6*sin(s.t*6+i),12*(1-u),alpha('#fff0b0',.7*(1-u)))}fTauDo(X,Y,.8,-.16+.04*sin(s.t*1.4),{xoe:smooth((s.t-.3)/1.1)*.85+.15,look:[.8,-.5],kinh:[lerp(170,250,soi),lerp(-40,-130,soi)]});
    if(soi>0){g.save();fade(.55*soi*(.8+.2*sin(s.t*7)));poly([[X+190,Y-170],[ex-120,ey-90],[ex-70,ey+130]],'#8ff0ff');g.restore();const q=.5+.5*sin(s.t*3);line(ex-R+2*R*q,ey-R*.9*sin(q*PI),ex-R+2*R*q,ey+R*.9*sin(q*PI),'#8ff0ff',8)}done();tag(360,190,'2030',{p:nam,size:104,b:'#c2361f',pad:42});g.restore()}
  if(p2>0){g.save();g.translate(2000*(1-p2),0);bg('#1a0a3a','#0f3a5a','#1f7a8a');stars({seed:180,n:140});nebula(['#2f9ad0','#1fc8a0','#4a5ae0'],{seed:51,a:.5});const X=1390,Y=470;camera(lerp(900,960,p2),540,1.02+.04*s.p);sun(1800,150,90,{c:'#ff7a4a',hot:'#ffd0a0',edge:'#d9302a',halo:2.6});
    glow(X,Y,420,'#8fffd0',.55);ring(X,Y,262,'#8fffd055',34);sphere(X,Y,236,'#2fa88a',{draw(R){for(let i=0;i<8;i++)blob(R*(rand(i)*1.8-.9),R*(rand(i+5)*1.8-.9),R*(.16+.2*rand(i+2)),i%2?'#5fd0a0':'#1c7a7a',{seed:i,t:0});for(let i=0;i<5;i++)box(-R+rand(i)*R,-R*.7+i*R*.36,R*.9,R*.07,'#e8fff4cc',R*.04)}});
    // từng làn khí nhiều màu bị hít vào mũi
    ['#ff6a8a','#ffc93d','#7dffb0','#7ad7ff','#c79aff'].forEach((c,j)=>{for(let i=0;i<16;i++){const u=frac(s.t*.42+i/16+j*.13),q=quad([X-200,Y-170+j*85],[900,250+j*130],[526,560],u);g.save();fade(sin(u*PI)*.85*smooth(ngui+.25));dot(q[0]+10*sin(u*9+j+s.t*3),q[1]+18*sin(u*8+j),lerp(28,8,u),c);g.restore()}});
    fKinhVang(500,590+8*sin(s.t*1.6),1.12,.06*sin(s.t*1.1),{look:[.8,-.1],hit:ngui});done();g.restore()}
  vignette(.3,'#0a0418')},
'con-lai'(s){const vang=s.at('Chỉ còn'),toi=smooth((s.t-.5)/(vang+.6)),gan=s.on('Chỉ còn',1.8,.2,inOut),dm=s.on('trông nó',1.1,.3,inOut),di=s.on('đắc thắng',1.1,-.35,inOut);
  camera(lerp(960,1090,gan),lerp(540,770,gan),lerp(1,1.72,gan));fToa({khach:0,c:['#050d2a','#0f2a5a','#2a5a8a','#5a8ab0']});g.save();fade(.55);box(-400,-400,2800,2000,'#061a3a');g.restore();
  // khán giả lục tục rời ghế, đèn tắt từng dãy
  for(const d of[0,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x0=90+j*140+(i%2)*40,h=s.t*(.8+.4*rand(i+j*3))-.15*j,x=x0-max(0,h)*330,y=606+i*92-14*abs(sin(max(0,h)*9));if(x>-90)fKhach(i*5+j*3+d*2,d?W-x:x,y,.72,{look:[d?.9:-.9,.1],smile:-.1})}
  for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<3;i++){const y=640+i*92,x=540-i*62;box(0,y-2,x+22,22,'#6a7aa8',9)}g.restore()}for(let i=0;i<5;i++){const on=1-smooth((s.t-.3-i*.35)/.25);fDen(160+i*400,-60,160+i*400,150,.4*on,'#fff0b8',980)}dim(.25*toi,'#040c24');
  for(let i=0;i<9;i++){at(300+rand(i)*1300,960+100*rand(i+3),rand(i)*3,1,.5);box(-32,-42,64,84,'#5a78a8',4);done()}
  const lx=1062,ly=1030;glow(lx,ly-60,620*dm,'#ffb84a',.7);fGhe(840,1030,.62,{bien:0});fBien(840,1030-420*.62,.62,.03*sin(s.t),undefined,gan>.95);
  // Sự Im Lặng nhỏ xíu ôm gối, liếc sang chiếc ghế
  fIm(1240,1040,.52,{rong:.92,look:dm>.5?[-.7,.7]:[-.9*smooth((s.t-vang-.6)/.5),.5],lid:.42,mood:1,lh:[-60,-120+5*sin(s.t*1.3)],rh:[60,-120+5*sin(s.t*1.3)]});oval(1240,1000,120,36,'#1a1258');curve(1130,1004,1240,930,1350,1004,'#3a2f8a',26);
  // Đom đặt cây đèn rồi lùi ra
  const dx=lerp(lerp(1090,1010,dm),1064,di),dy=lerp(lerp(330,860,dm),600,di)-60*sin(dm*PI);const treo=dm<.98;at(treo?dx+44:lx,treo?dy+96:ly,0,.8);path('M-34 0V-14H34V0Z','#8a5a1c');box(-26,-86,52,74,'#ffe9a0',12);flame(0,-16,.34,{seed:2});box(-30,-98,60,16,'#8a5a1c',6);g.beginPath();g.arc(0,-98,24,PI,0);pen('#c98a2f',6);done();glow(treo?dx+44:lx,(treo?dy+60:ly-40),150,'#ffd36a',.8);if(dm>0)dom(dx,dy,.52,{look:di>.2?[.7,.6]:[.4,.8],rh:treo?[80,120]:undefined,glow:.7,smile:.4,mood:.6});
  done();vignette(lerp(.35,.62,gan),'#030a1c')},
'ghe-kia'(s){const vao=s.t/s.at('trong một phòng xử'),z=inOut(vao*1.05),den=s.on('trong một phòng xử',1.1,.55,inOut),lai=s.on('một chiếc ghế trống',1.6,.3,inOut);
  if(den<1){camera(960,lerp(700,560,z),1);bg('#050d2a','#0f2a5a','#16406a');const k=1+pow(z,2.4)*26;
    // vẫn là chiếc ghế nhà mình, nhưng nền phía sau mở thành vũ trụ
    stars({seed:190,n:240,a:.5+z*.5});for(let i=0;i<9;i++){const u=frac(rand(i+2)+z*.95),r=30+u*u*900,a=i*2.4+.4;g.save();fade(min(1,z*3)*sin(u*PI));fNganHa(960+cos(a)*u*u*1500,540+sin(a)*u*u*1000,r*.6,{sq:.45+.4*rand(i),tilt:rand(i+4)*3,rot:s.t*.2+i,key:'nhk'+i%3,c:[['#4a7bff','#8fe0ff','#fff6d0'],['#1fa8a0','#a8ffd0','#fff6d0'],['#e8703a','#ffc08a','#fff6d0']][i%3]});g.restore()}
    if(z>.05)speedLines({n:Math.round(24*z),a:.2,sp:1.5});fNganHa(960,540,60+z*z*760,{sq:.55,tilt:-.3,rot:s.t*.2,key:'nhla',c:['#1fa88a','#8fffd0','#fff0c0']});
    if(k<14){at(960,700,0,k);g.save();fade(1-smooth((k-4)/9));fDen(0,-700,0,220,.35,'#ffd36a',320);fGhe(0,320,1.02,{bien:0,sang:.7});fBien(0,320-420*1.02,1.02,.03*sin(s.t));g.restore();done()}done()}
  if(den>0){g.save();g.beginPath();g.arc(960,540,den*1140,0,TAU);g.clip();camera(960,lerp(540,610,lai),lerp(1.35-.35*den,1.32,lai));fToaLa();fBienLa(960,1010-420*.93-40,.93,0);
    // thầy cãi của bên họ cũng gãi đầu nhìn chiếc ghế
    fNguoiLa(1,470,960,1.35,{look:[.9,.1]});fNguoiLa(4,1450,960,1.3,{look:[-.9,.1]});motes(30,{c:'#d8ffe8',a:.7});done();g.restore()}
  vignette(.35,'#021a20')},
'ten-ta'(s){const lat=s.on('tấm biển',.8,.05,inOut),ra=seg(s.t,s.at('tên chúng ta')+1.25,s.at('tên chúng ta')+4.1,inOut),k=lerp(2.75,.03,pow(ra,.34)),nho=1-smooth((ra-.56)/.2);
  if(nho>0){const kk=ra>0?2.75*pow(.012,ra*1.1):lerp(2.55,2.75,s.p*3);bg('#04142a','#06303a');stars({seed:200,n:200});g.save();const mo=smooth((.16-kk)/.12);if(kk<1.25){ // phòng xử nhỏ dần trên một hành tinh ngọc
      const R=lerp(1500,46,clamp((1.25-kk)/1.22));sphere(960,540,max(46,R),'#2fb89a',{atmo:'#8fffd0',draw(r){for(let i=0;i<7;i++)blob(r*(rand(i)*1.6-.8),r*(rand(i+5)*1.6-.8),r*(.15+.2*rand(i+2)),i%2?'#ff9a7a':'#1c8a7a',{seed:i,t:0})}})}
    fade(1-mo);if(kk<1.2){const r=1150*pow(kk/1.2,1.6);glow(960,540,r*1.5,'#c8ffe8',.6);dot(960,540,r+16,'#c8ffe8');dot(960,540,r+4,'#0f7a7a');g.beginPath();g.arc(960,540,r,0,TAU);g.clip()}camera(960,lerp(640,560,ra),max(.02,kk));fToaLa({look:undefined});fBienLa(960,1010-420*.93-40,.93,lat,kk>1.2);
    // cánh tay lạ với vào lật biển
    const w=smooth((s.t+.35)/.5)*(1-smooth((s.hit('tấm biển')-.7)/.5)),tx=lerp(1420,1112,w),ty=lerp(1000,690+70*sin(lat*PI),w);if(w>0){for(let i=0;i<=26;i++){const q=quad([1560,1040],[1330,600],[tx,ty],i/26);dot(q[0],q[1]+4,40*(1-i/26*.62),'#c9502f')}for(let i=0;i<=26;i++){const q=quad([1560,1040],[1330,600],[tx,ty],i/26);dot(q[0]-2,q[1]-3,36*(1-i/26*.62),'#ff8a5a')}for(let i=4;i<26;i+=4){const q=quad([1560,1040],[1330,600],[tx,ty],i/26);dot(q[0],q[1]+12*(1-i/26*.6),9*(1-i/26*.5),'#ffd0a0')}for(let i=-1;i<2;i++){at(tx,ty,PI+i*.5);box(0,-9,44,18,'#ff8a5a',9);dot(44,0,12,'#ffd0a0');done()}}
    done();g.restore()}
  // hai đốm sáng cách nhau cả thiên hà, nháy lệch nhịp rồi cùng sáng
  if(ra>.54){const a=smooth((ra-.54)/.2),q=s.t-s.at('tên chúng ta')-1.25,cung=smooth((q-4.3)/.5);g.save();fade(a);bg('#030818','#071a3a','#0a2a4a');stars({seed:210,n:240});fNganHa(960,560,lerp(1500,860,smooth((ra-.54)/.46)),{sq:.5,tilt:-.18,rot:s.t*.02,key:'nhcuoi',c:['#2a5ad0','#4fb8d8','#ffe6b0']});
    for(const [x,y,c,ph] of[[470,700,'#6fd0ff',0],[1440,380,'#7dffc0',.5]]){const n=max(cung,pow(max(0,sin((q*.62+ph)*TAU)),2));glow(x,y,170*n+30,c,.95);dot(x,y,9+13*n,'#ffffff');ring(x,y,20+60*frac(q*.62+ph),alpha(c,.7*(1-frac(q*.62+ph))),5)}g.restore()}
  vignette(.4,'#02060f')},
});

})();
