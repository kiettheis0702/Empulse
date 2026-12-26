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
function text(x,y,s,size=48,o={}){
  const {c='#ffffff',w=800,align='center',max:mw=1700,line:lh=1.2,qa=true,outline=0,oc='#1b0b3a'}=typeof o==='string'?{c:o}:o;
  const lines=String(s).split('\n');g.font=`${w} ${size}px "Be Vietnam Pro"`;g.textBaseline='middle';g.textAlign=align;
  let ww=0;lines.forEach((l,i)=>{const yy=y+(i-(lines.length-1)/2)*size*lh;if(outline){g.strokeStyle=oc;g.lineWidth=outline;g.lineJoin='round';g.strokeText(l,x,yy,mw)}g.fillStyle=c;g.fillText(l,x,yy,mw);ww=max(ww,min(mw,g.measureText(l).width))});
  if(qa&&KZ.check){const hh=size*(lh*(lines.length-1)+1.02),x0=align==='center'?x-ww/2:align==='right'||align==='end'?x-ww:x,m=g.getTransform();
    const q=[[x0,y-hh/2],[x0+ww,y-hh/2],[x0+ww,y+hh/2],[x0,y+hh/2]].map(([a,b])=>[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f]),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
    const r={s:lines.join(' '),a:g.globalAlpha,px:size*hypot(m.a,m.b),x0:min(...xs),x1:max(...xs),y0:min(...ys),y1:max(...ys)};
    if(r.a>.5&&g.canvas===KZ.canvas){const X=max(0,floor(r.x0)),Y=max(0,floor(r.y0)),w2=min(W,round(r.x1))-X,h2=min(H,round(r.y1))-Y;if(w2>4&&h2>4){r.box=[X,Y,w2,h2];r.img=g.getImageData(X,Y,w2,h2).data}}
    KZ.texts.push(r)}
  return ww}
const measure=(s,size,w=800)=>{g.font=`${w} ${size}px "Be Vietnam Pro"`;return max(...String(s).split('\n').map(l=>g.measureText(l).width))};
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
function tag(x,y,s,o={}){                       // nhãn hộp hơi nghiêng. p = 0..1 độ hiện
  const {p=1,size=40,c='#ffffff',b='#f2245f',r=-.03,pad=26,align='center'}=o;if(p<=0)return;const w=measure(s,size)+pad*2,h=size*1.2*String(s).split('\n').length+pad*.9,k=outBack(p);
  const cx=align==='left'?x+w/2:align==='right'?x-w/2:x;g.save();g.translate(cx,y);g.rotate(r);g.scale(max(.01,k),max(.01,lerp(.6,1,k)));fade(p*3);
  box(-w/2+6,-h/2+9,w,h,'#0d052455',8);box(-w/2,-h/2,w,h,b,8);text(0,size*.03,s,size,{c});g.restore();return w}
function callout(x,y,tx,ty,s,o={}){             // nhãn có dây chỉ tới vật (tx,ty)
  const {p=1,c='#ffffff',size=38,b='#1b0b3a',lw=4}=o;if(p<=0)return;const k=outCubic(p*1.6);const mx=lerp(tx,x,k),my=lerp(ty,y,k);
  g.save();line(tx,ty,mx,my,c,lw);dot(tx,ty,9*outBack(p*2),c);g.restore();if(p>.35)tag(x,y,s,{p:(p-.35)/.65,size,c:o.tc||'#ffffff',b,r:0})}
const vn=(n,d=0)=>{const s=abs(n).toFixed(d).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return(n<0?'−':'')+s.join(',')};   // 12.345,6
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
// ================= YT-BIEN-SAU: nhân vật và vật riêng =================
const XANH='#6dff9e';                                    // đốm các-bon, đi suốt phim
// tô khối theo path SVG rồi vẽ phần trong bị cắt theo khối
const khoi=(d,c,trong)=>{path(d,c);if(trong){g.save();g.clip(P(d));trong();g.restore()}};
const nhip=(t,f,p=0)=>.5+.5*sin(t*f*TAU+p);
const rung=(k,t=T)=>[k*sin(t*53),k*cos(t*47+1)];
// vật nhỏ vẽ sẵn thành tranh, dán lại nhiều lần cho nhẹ
function dan(key,size,x,y,s,r,a,draw){if(a<=0)return;const c=layer(key,size,size,()=>{g.translate(size/2,size/2);const t0=T;T=1;draw();T=t0});g.save();fade(a);g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);g.drawImage(c,-size/2,-size/2);g.restore()}
// rải n vật trôi dọc (dy<0 là trôi lên) có thị sai; ve(i,x,y,z,xoay)
function rai(n,seed,dy,ve,o={}){const {m=260,t=T,z0=.4,dx=0}=o;for(let i=0;i<n;i++){const z=z0+(1-z0)*rand(seed+i*2.7),x=-m+frac(rand(seed+i*1.31)+t*dx*z/W)*(W+2*m)+18*sin(t*.6+i),y=-m+frac(rand(seed+i*3.7+4)+t*dy*z/(H+2*m))*(H+2*m);ve(i,x,y,z,rand(seed+i*9)*TAU+t*(rand(i+seed)-.5)*.6)}}

// ---------- ĐỐM XANH (các-bon) ----------
function dom0(x,y,r,o={}){const {a=1,t=T}=o;if(a<=0||r<=0)return;const p=1+.12*sin(t*4);glow(x,y,r*4.2*p,XANH,.55*a);g.save();fade(a);dot(x,y,r*p,'#23c777');dot(x,y,r*.78*p,XANH);dot(x-r*.25,y-r*.28,r*.3,'#f2fff0');g.restore()}

// ---------- VỤN ----------
const TAM={vui:{smile:.9},binh:{smile:.35},lo:{mood:1,smile:-.5,big:1.12},so:{mood:1,open:.75,smile:-.3,big:1.28},ngu:{shut:1,smile:.5},luom:{mood:-1,smile:-.35,lid:.42},khoai:{lid:.3,smile:1},choang:{choang:1,open:.3},haha:{open:.7,smile:1},chan:{lid:.62,smile:-.1}};
function vun(x,y,s=1,o={}){
  const {form='bong',tam='binh',look=[.3,.1],r=0,t=T,core=1,keo=0,bep=0,manh=1,mat=1}=o,q=TAM[tam]||TAM.binh,C=['#fff4d8','#ffd9ae','#f79d84','#c9607a'];
  at(x,y,r+.05*sin(t*1.7),s*(1+bep*.35),s*(1-bep*.35));
  if(form!=='vien'){                                      // sợi nhầy bay ngược phía sau khi rơi
    for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.42,L=(66+44*rand(i+3))*(1+keo*1.5);const x0=cos(a)*74,y0=sin(a)*70,w=sin(t*2.1+i*1.4)*18;curve(x0,y0,x0+cos(a)*L*.5+w,y0-L*.5,x0+cos(a)*L*.55-w*.6,y0-L,'#ffe9f3aa',5-.4*i);dot(x0+cos(a)*L*.55-w*.6,y0-L,5+5*rand(i),i%2?'#ff9fb8':'#fff4d8')}
    if(manh){at(-86,-58,-.6+.05*sin(t*1.3));path('M0 0L-16-104',C[0],7);path('M-16-104L-44-128M-16-104L8-132M-8-52L-40-66',C[0],4);done();   // que gai
      at(70,-74,.45+.06*sin(t*1.1));dot(0,0,52,'#1aa6b8');dot(0,0,45,'#7ff0e2');for(let i=0;i<14;i++)line(cos(i*TAU/14)*18,sin(i*TAU/14)*18,cos(i*TAU/14)*40,sin(i*TAU/14)*40,'#22a9b9',4);dot(0,0,15,'#f8ffcf');done()}      // mảnh tảo tròn
  }
  const ve=()=>{
    if(form==='vien'){const d='M-72-104C-20-134 48-130 78-88C104-46 106 50 78 98C46 138-36 138-74 100C-106 50-108-60-72-104Z';
      khoi(d,C[1],()=>{oval(44,40,92,132,C[2]);oval(-16,-12,86,128,C[1]);oval(-26,-26,62,96,C[0]);for(let i=-2;i<3;i++)curve(-110,i*52-6,0,i*52+34,110,i*52-14,'#f79d8477',7);
        dot(52,-66,17,'#7ff0e2');dot(-58,70,13,'#b98bff');box(28,72,40,16,'#ff8f5a',8)});
      path(d,'#ffffff66',5);for(const k of[-1,1]){at(0,k*112,0,1,k);path('M-22 4Q-30 26-46 34M0 8Q0 30 6 42M22 4Q34 22 48 26','#ffe9f3cc',5);done()}}
    else{for(let i=0;i<10;i++){const a=i/10*TAU+.2,k=78+7*sin(t*1.9+i*2.1);dot(cos(a)*k+5,sin(a)*k*.93+8,40+7*rand(i+2),C[3])}
      for(let i=0;i<10;i++){const a=i/10*TAU+.2,k=78+7*sin(t*1.9+i*2.1),R=40+7*rand(i+2);dot(cos(a)*k,sin(a)*k*.93,R,C[2]);dot(cos(a)*k-4,sin(a)*k*.93-5,R*.88,a>.2&&a<2.4?C[1]:C[0])}
      dot(0,2,90,C[1]);dot(-5,-5,84,C[0]);
      for(let i=0;i<9;i++){const a=rand(i+8)*TAU,k=66+30*rand(i+40);dot(cos(a)*k,sin(a)*k*.92,4+6*rand(i+5),['#ffb39a','#b98bff','#5fd9cf','#ffcf5a'][i%4])}
      if(manh){at(-78,44,.5);khoi('M-34 6C-30-34 26-38 36-4C24 6 6 12-4 26C-16 20-26 14-34 6Z','#ff8a4c',()=>{oval(10,14,40,16,'#d9543f')});path('M-24-6Q-2-22 24-10','#ffd2a0',5);done();                                  // mảnh vỏ giáp xác
        at(84,46,.3);poly([[-16,-10],[4,-20],[20,-4],[10,16],[-12,14]],'#8a5bd6');poly([[-16,-10],[4,-20],[8,-2],[-6,4]],'#c3a0ff');done()}}                                                                       // hạt bụi
    if(core>0){glow(0,58,58,XANH,.8*core);dom0(0,58,11*core,{t})}
    if(mat){const R=23*(q.big||1);
      if(q.choang)for(const d of[-1,1]){at(d*32,-14,t*5*d);dot(0,0,R,'#fff');g.beginPath();for(let a=0;a<13;a+=.4)g.lineTo(cos(a)*a*1.6,sin(a)*a*1.6);pen('#3a1645',5);done()}
      else eyes(0,-14,R,{gap:2.75,look,mood:q.mood||0,shut:q.shut??blink(t,3),lid:q.lid||0,lidc:C[1],bc:'#7a2f50',iris:'#3a1645'});
      oval(-58,14,13,8,'#ff7d8a88');oval(58,14,13,8,'#ff7d8a88');mouth(0,20,30,{smile:q.smile??.5,open:q.open||0,c:'#7a2f50'})}};
  if(form==='nua'){const CAN=[[142,-86,84],[118,34,72],[134,132,82]];g.save();for(const[a,b,R]of CAN){g.beginPath();g.rect(-260,-320,520,640);g.moveTo(a+R,b);g.arc(a,b,R,0,TAU,true);g.clip('evenodd')}g.beginPath();g.rect(-260,-320,392,640);g.clip();ve();g.restore();
    ring(142,-86,84,C[2],11,2.4,3.3);ring(118,34,72,C[2],11,2.75,3.6);ring(134,132,82,C[2],11,3.15,3.72)}
  else ve();
  done()}

// ---------- SINH VẬT PHÙ DU ----------
const TC=[['#ffd84d','#e28a1f','#fff6b8'],['#8df06a','#2a9d5c','#efffc0'],['#5ff0e0','#1590a8','#e8fff8'],['#ff9d6b','#d3476a','#ffe3c2'],['#c69bff','#6b3fc4','#f0e3ff']];
// tảo tròn: hộp kính 2 lớp. o.mo 0..1 mở nắp, o.mat mặt, o.xanh đốm xanh
function taoTron(x,y,s,o={}){const {c=0,mo=0,mat,r=0,t=T,xanh=0,nut=0,mau}=o,[a,b,l]=mau||TC[c%5];at(x,y,r,s);
  dot(5,9,128,alpha(dark(b,.35),.55));dot(0,0,128,alpha(l,.55));ring(0,0,124,'#ffffff',9);dot(0,0,110,b);
  for(let i=0;i<28;i++){const k=i/28*TAU;line(cos(k)*70,sin(k)*70,cos(k)*104,sin(k)*104,alpha(l,.65),i%2?4:7)}
  for(let i=0;i<9;i++){const k=i/9*TAU+.3;oval(cos(k)*74,sin(k)*74,25,17,a,k+PI/2);oval(cos(k)*72-3,sin(k)*72-4,14,8,l,k+PI/2)}
  dot(0,0,66,a);dot(-6,-8,56,mix(a,l,.45));if(xanh)dom0(0,40,13*xanh);
  if(mat){eyes(0,-10,19,{gap:2.6,bc:dark(b,.4),iris:'#2a1240',...mat});mouth(0,16,26,{c:dark(b,.45),...mat})}
  g.save();fade(.75);ring(0,0,117,'#ffffff',6,3.5,4.6);ring(0,0,117,'#ffffff',6,4.75,4.95);g.restore();
  if(nut>0){g.save();fade(nut);path('M-90-86L-52-50L-62-18L-24 4M-52-50L-20-62M96 40L62 28L48 56','#ffffff',6);g.restore()}
  if(mo>0){at(26*mo,-178*mo,.2*mo);const h=lerp(122,40,mo);oval(4,10,130,h,alpha(dark(b,.3),.5*mo));oval(0,0,130,h,alpha(l,.72));g.beginPath();g.ellipse(0,0,126,h-3,0,0,TAU);pen('#ffffff',9);if(mo>.4)for(let i=0;i<12;i++){const k=i/12*TAU;line(cos(k)*60,sin(k)*h*.46,cos(k)*104,sin(k)*h*.8,alpha(b,.6),5)}oval(-50,-h*.45,30,h*.14,'#ffffff');done()}done()}
function taoThuyen(x,y,s,r=0,c=1,mat){const [a,b,l]=TC[c%5];at(x,y,r,s);const d='M-210 0C-150-62 150-62 210 0C150 62-150 62-210 0Z';path(d,b);g.save();g.scale(.93,.86);khoi(d,alpha(l,.9),()=>{for(let i=-13;i<14;i++)line(i*15,-60,i*15+4,60,alpha(b,.5),4);oval(-84,2,74,26,a);oval(84,2,74,26,a);oval(-90,-6,50,11,l);oval(80,-6,50,11,l)});g.restore();line(-190,0,190,0,alpha(b,.6),4);dot(0,0,24,a);path(d,'#ffffff',5);if(mat){eyes(0,-6,15,{gap:2.6,...mat});mouth(0,14,20,mat)}done()}
function taoChuoi(x,y,s,r=0,c=1,n=5){const [a,b,l]=TC[c%5];at(x,y,r,s);for(let i=0;i<n;i++){const X=(i-(n-1)/2)*92,w=sin(T*1.2+i)*9;for(const k of[-1,1]){curve(X-34,k*34,X-60,k*90,X-120+w,k*170,alpha(l,.85),5);curve(X+34,k*34,X+60,k*90,X+120+w,k*170,alpha(l,.85),5)}}for(let i=0;i<n;i++){const X=(i-(n-1)/2)*92;box(X-38,-40,76,80,b,14);box(X-32,-34,64,64,alpha(l,.8),12);dot(X-12,2,17,a);dot(X+14,-8,13,a);dot(X+10,16,10,b)}done()}
function taoTamGiac(x,y,s,r=0,c=3){const [a,b,l]=TC[c%5],d='M0-130C22-60 60 4 122 66C40 60-40 60-122 66C-60 4-22-60 0-130Z';at(x,y,r,s);path(d,b);g.save();g.translate(0,4);g.scale(.84,.84);khoi(d,a,()=>{for(let i=0;i<7;i++)for(let j=0;j<7;j++)dot(-96+i*32+(j%2)*16,-110+j*28,7,alpha(l,.7))});g.restore();dot(0,8,22,l);path(d,'#ffffffcc',5);done()}
function taoSao(x,y,s,r=0,c=1){const [a,b,l]=TC[c%5];at(x,y,r,s);for(let i=0;i<8;i++){at(0,0,i*TAU/8);box(16,-9,130,18,b,9);box(20,-6,120,9,l,5);dot(140,0,15,a);done()}dot(0,0,20,a);done()}
function trungTia(x,y,s,o={}){const {c=3,r=0,t=T,sang=0}=o,[a,b,l]=TC[c%5];at(x,y,r,s);if(sang)glow(0,0,260,a,.5*sang);for(let i=0;i<14;i++){const k=i*TAU/14;line(cos(k)*80,sin(k)*80,cos(k)*(150+34*(i%2)+5*sin(t*2+i)),sin(k)*(150+34*(i%2)),i%2?l:a,i%2?4:7)}dot(0,0,98,b);dot(-5,-6,88,alpha(a,.9));for(let i=0;i<19;i++){const k=i<1?0:i<7?1:2,q=k?(i-(k<2?1:7))*TAU/(k<2?6:12)+.2*k:0,R=k*36;dot(cos(q)*R,sin(q)*R,15-2.6*k,b);dot(cos(q)*R-2,sin(q)*R-3,9-1.6*k,dark(b,.3))}ring(0,0,93,alpha(l,.8),6,3.3,5);done()}
function tao3Sung(x,y,s,r=0,c=0){const [a,b,l]=TC[c%5],d='M-14-60C-16-150-6-230 8-300C16-230 18-140 22-60C66-52 80-20 76 14C96 70 130 96 150 84C140 140 78 124 48 62C22 76-10 78-34 66C-50 124-92 150-130 130C-104 116-82 70-72 24C-84-20-60-52-14-60Z';at(x,y,r,s);path(d,b);g.save();g.translate(-3,-3);g.scale(.88,.93);path(d,a);g.restore();curve(-76,6,0,30,78,2,b,9);curve(-52,-30,0,-50,46,-34,l,7);dot(-20,34,9,l);dot(20,40,7,l);dot(4,-14,12,l);curve(-40,8,90,60+20*sin(T*3),120,-40+30*sin(T*2),alpha(l,.8),4);done()}
function phuDu(k,x,y,s,r=0,c=0){[()=>taoTron(x,y,s,{r,c}),()=>taoThuyen(x,y,s,r,c),()=>taoChuoi(x,y,s,r,c),()=>taoTamGiac(x,y,s,r,c),()=>taoSao(x,y,s,r,c),()=>trungTia(x,y,s,{r,c}),()=>tao3Sung(x,y,s*.8,r,c)][k%7]()}
const phuDuNho=(k,c,x,y,s,r,a)=>dan(`pd${k}-${c}`,520,x,y,s,r,a,()=>phuDu(k,0,0,.82,0,c));
const bongPD=(k,c,x,y,s,r,a)=>dan(`bpd${k}-${c}`,520,x,y,s,r,a,()=>{phuDu(k,0,0,.82,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(-300,-300,600,600)});   // bóng một màu

// ---------- GIÁP XÁC CHÂN CHÈO (hướng phải, dài ~900) ----------
// gap: 0 râu xoè, 1 râu gập; mieng 0..1; look; ruot(): vẽ trong bụng; chan: nhịp chân
function chanCheo(x,y,s,o={}){const {gap=0,mieng=.2,look=[.4,.3],r=0,dir=1,t=T,chan=1,trong=0,ruot,mood=0,mau=['#ff8a4c','#e2476b','#ffd07a','#8f2358'],matto=1}=o,[A,B,L,D]=mau;at(x,y,r,s*dir,s);
  const rau=(k,x0,y0)=>{const pts=[];for(let i=0;i<=10;i++){const u=i/10,w=sin(t*1.6-u*3+k)*22*u*(1-gap);pts.push([lerp(x0+u*150*(k?1.3:.9)-u*u*(k?620:760),x0-u*640,gap)+w*.4,lerp(y0-sin(u*2.3)*(k?300:430),y0-40-u*70*(1-u)+(k?26:0),gap)+w])}
    pts.forEach(([a,b],i)=>{if(i<2)return;const l=(20+50*(i/10))*(1-gap*.6);curve(a,b,a-10,b-l*.6,a-30,b-l,alpha(L,.8),4);if(i%2)curve(a,b,a+14,b+l*.5,a+8,b+l*.8,alpha(L,.6),3)});
    for(let i=0;i<10;i++)line(...pts[i],...pts[i+1],k?D:A,(k?20:24)-i*1.7);for(let i=1;i<10;i++)dot(pts[i][0],pts[i][1],(k?9:11)-i*.7,k?B:L)};
  rau(1,250,-96);
  // đuôi
  for(const k of[-1,1])for(let i=0;i<4;i++)curve(-560,6+k*14,-640,k*(20+i*16),-730-10*i,k*(24+i*34)+10*sin(t*3+i),alpha(L,.85),5);
  for(const k of[-1,1])at(-520,8+k*12,k*.14,1),box(-60,-9,80,18,k>0?B:A,9),done();
  for(let i=0;i<4;i++){box(-376-i*46,-34+i*5,58,74-i*11,i%2?B:A,16);box(-372-i*46,-30+i*5,46,20-i*2,L,9)}
  // chân chèo
  for(let i=0;i<5;i++){const X=130-i*74,q=sin(t*5*chan-i*.7)*.5*(chan?1:0)+.25;at(X,108-abs(i-1.5)*8,q);box(-15,-10,30,92,D,15);box(-11,-6,14,80,B,7);at(0,78,q*.7);box(-12,-8,24,86,B,12);for(let j=0;j<5;j++)curve(0,20+j*14,-24,40+j*16,-44,66+j*15,alpha(L,.8),4);done();done()}
  const d='M338-6C334-122 196-176 30-166C-150-156-310-88-346-26C-352-2-352 22-340 40C-286 96-140 142 20 142C206 142 340 104 338-6Z';
  g.save();if(trong)fade(1-trong*.45);khoi(d,A,()=>{oval(-20,120,420,112,B);oval(60,-70,330,88,mix(A,L,.55));oval(100,-104,230,40,L);
    for(const X of[120,-10,-130,-232]){curve(X,-190,X+58,0,X-10,170,alpha(D,.55),10);curve(X+12,-190,X+70,0,X+2,170,alpha(L,.5),6)}});g.restore();path(d,alpha('#fff3d0',.55),6);
  if(ruot){g.save();g.clip(P(d));ruot();g.restore()}
  else{khoi('M150-26C60-60-120-40-250 4C-120 44 60 50 150 26C172 10 172-10 150-26Z',alpha('#ffe07a',.55),()=>{for(let i=0;i<6;i++)dot(110-i*62,4+8*sin(i*2),19,alpha('#5fbf5a',.75))});oval(20,-52,110,26,alpha('#fff0b0',.6),-.05)}
  // miệng: chổi lông
  for(let i=0;i<4;i++){const q=(i-1.5)*.34+sin(t*7+i)*.16*(.4+mieng)-mieng*.35;at(262-i*26,92-i*3,q-.5);box(-9,-6,18,96+mieng*30,D,9);for(let j=0;j<6;j++)curve(0,20+j*13,26,30+j*14,46,24+j*18,alpha(L,.9),4);done()}
  if(mieng>.3){oval(286,66,46*mieng,38*mieng,'#4a0f3a',.4);oval(286,78,26*mieng,16*mieng,'#ff6b81',.4)}
  // mắt đỏ duy nhất
  if(matto){dot(246,-50,56,D);dot(246,-50,48,'#fff1dc');clip(()=>g.arc(246,-50,48,0,TAU),()=>{const X=246+look[0]*18,Y=-50+look[1]*18;dot(X,Y,31,'#ff2f4e');dot(X,Y,17,'#3a0626');dot(X-9,Y-11,9,'#fff');if(mood<0){at(246,-94,.32);box(-80,-40,160,62,D);done()}});if(blink(t,2)>.5)dot(246,-50,48,D)}
  rau(0,284,-80);done()}

// ---------- CÁ ĐÈN LỒNG (hướng phải, dài ~560) ----------
function caDen(x,y,s,o={}){const {mieng=0,dir=1,r=0,t=T,bung,look=[.4,0],c='#3f6be0',seed=0,taxi=0,mood=0,sang=1}=o,D=dark(c,.45),L=lite(c,.45),w=sin(t*7+seed);at(x,y,r,s*dir,s);
  at(-214,4,.2*w);khoi('M12 0C-20-14-60-86-116-92C-98-50-92-20-86 0C-92 24-98 56-116 96C-60 88-20 18 12 0Z','#ff7fb0',()=>{for(let i=0;i<6;i++)line(0,0,-130,-100+i*40,'#c23f86',5)});done();
  path('M-40-104C-30-166 30-184 84-150C70-128 60-114 54-96Z','#ff7fb0');path('M-30-96L10-160M0-96L46-156','#c23f86',5);path('M-60 92C-60 140-30 160 10 150C10 126 0 108-8 92Z','#ff7fb0');
  const d=`M236 ${-14-mieng*26}C196-92 96-124-10-112C-110-100-180-40-232-10C-240 0-240 12-232 20C-170 60-90 104 10 106C80 108 ${140-mieng*20} ${96+mieng*20} ${206-mieng*22} ${44+mieng*62}C${190-mieng*34} ${30+mieng*28} 150 24 120 12C170 10 210 0 236 ${-14-mieng*26}Z`;
  if(mieng>.05)khoi(`M120 10L236 ${-14-mieng*26}L${206-mieng*22} ${44+mieng*62}Z`,'#4a0f3a',()=>oval(150,40+mieng*40,50,20,'#ff6b81'));
  khoi(d,c,()=>{oval(0,80,260,66,L);oval(-10,-84,250,50,D);for(let i=0;i<7;i++)for(let j=0;j<3;j++)ring(-150+i*42+j*14,-34+j*30,20,alpha(L,.35),4,-1.2,1.2);if(bung){oval(0,34,120,58,'#20105a');bung()}});
  path(d,alpha('#d8f0ff',.55),5);if(bung){g.beginPath();g.ellipse(0,34,120,58,0,0,TAU);pen('#ffd1e6',7)}
  if(mieng>.2)for(let i=0;i<5;i++){poly([[140+i*19,4-i*(3+mieng*4)],[152+i*19,3-i*(3+mieng*4)],[147+i*19,20-i*2]],'#fff')}
  for(let i=0;i<9;i++){const X=-190+i*38,Y=54+26*sin((i+1)/10*PI);if(sang)glow(X,Y,26,'#7df6ff',.6*sang);dot(X,Y,7,'#e9ffff')}for(let i=0;i<5;i++)dot(-150+i*46,20-i*2,5,'#bff6ff');
  if(!bung)curve(40,40,24,64,-10,86,D,7);if(!bung)path(`M54 24C20 ${40+20*w} -10 ${60+24*w} -34 ${58+26*w}C-20 30 10 14 54 24Z`,'#ff9dc4');
  dot(142,-42,50,D);eye(142,-42,44,{look,iris:'#10143c'});if(mood<0)line(100,-96,190,-74,D,14);
  if(taxi>0){at(20,-126,0,taxi);box(-58,-40,116,46,'#ffd23a',10);box(-58,-40,116,12,'#fff0a0',6);if(dir>0&&taxi>.85)text(0,-14,'TAXI',32,{c:'#2a1240',w:900});done()}done()}

// ---------- CÁ RÌU ----------
function caRiu(x,y,s,o={}){const {den=1,dir=1,t=T,bong=0,r=0}=o,w=sin(t*5);at(x,y,r,s*dir,s);const d='M150-70C120-120 40-130-30-104C-80-60-110-20-196-8L-196 18C-130 24-90 60-60 128C-20 190 70 190 110 110C130 66 156 10 160-20C164-40 160-56 150-70Z',f='M-196 4C-230-40-250-52-270-50C-262-20-262 26-270 58C-250 60-226 40-196 4Z';
  if(bong){path(f,'#0a1a55');path(d,'#0a1a55');done();return}
  at(-196,4,.18*w);g.translate(196,-4);path(f,'#7fd8ff');done();path('M-20-104L20-170L60-120Z','#7fd8ff');khoi(d,'#b8d4ff',()=>{oval(60,150,150,90,'#6d86e8');oval(-60,-70,190,60,'#3a4fb8');oval(108,30,58,96,'#d2e4ff');for(let i=0;i<8;i++)line(120-i*28,-60+i*6,96-i*24,130,'#8fa8f088',6)});path(d,'#ffffffaa',5);
  for(let i=0;i<8;i++){const X=-56+i*24,Y=132+30*sin((i+1)/9*PI);if(den){glow(X,Y+8,54,'#6ff3ff',.8*den)}box(X-8,Y-14,16,30,den?mix('#4460c0','#e6ffff',den):'#4460c0',8)}
  dot(104,-76,46,'#1c2468');eye(104,-78,38,{look:[.1,-1],iris:'#140c3c'});path('M158-34C150 0 140 14 118 16','#2a3488',9);done()}

// ---------- MỰC MA CÀ RỒNG ----------
// xoe 0..1 mở áo, lat 0..1 lật ngược, look, chop: đầu tay chớp
function mucMa(x,y,s,o={}){const {xoe=.6,lat=0,look=[0,.4],t=T,r=0,chop=0,mood=0,shut=false,taySua}=o,A='#c22a4f',B='#7a1238',D='#3d0a2c',L='#ff7a6b',I='#24103f';at(x,y,r,s);
  const tip=i=>{const a=i*.36*(.5+xoe*.9),R=330+18*sin(t*1.5+i),n=[sin(a)*R*(.5+xoe*.85),70+cos(a)*R*(.95)],u=[sin(i*.5)*250,-330+abs(i)*62+12*sin(t*3+i)];return[lerp(n[0],u[0],lat),lerp(n[1],u[1],lat)]},N=[-3,-2,-1,0,1,2,3],tp=N.map(tip);
  const than=()=>{for(const d of[-1,1]){at(d*88,-196,d*(.3+.25*sin(t*3)),d,1);khoi('M0 26C40-30 116-34 140 4C112 40 40 54 0 26Z',A,()=>oval(80,34,90,26,B));done()}
    const m='M-118 30C-136-120-100-290 0-300C100-290 136-120 118 30Z';khoi(m,A,()=>{oval(70,-100,84,220,B);oval(-46,-170,40,96,L);for(let i=0;i<16;i++)dot(-90+rand(i)*180,-260+rand(i+20)*250,5+5*rand(i+4),i%2?'#ffb08a':'#8f1a44')})};
  const ao=(mau,trong)=>{g.beginPath();const y0=lerp(6,10,lat);g.moveTo(-112,y0-30);g.quadraticCurveTo(lerp(-150,-230,lat),lerp(110,-20,lat),tp[0][0],tp[0][1]);for(let i=0;i<6;i++){const p=tp[i],q=tp[i+1],k=lerp(-.2,-.32,lat),cx=(p[0]+q[0])/2*(1+k*.6),cy=lerp((p[1]+q[1])/2-88,(p[1]+q[1])/2+104,lat);g.quadraticCurveTo(cx,cy,q[0],q[1])}g.quadraticCurveTo(lerp(150,230,lat),lerp(110,-20,lat),112,y0-30);g.closePath();fill(mau);if(trong){g.save();g.clip();trong();g.restore()}};
  if(lat<.5){than();ao(B,()=>{dot(-60,60,300,A);for(let i=0;i<7;i++){const[a,b]=tp[i];curve(i*28-84,-10,a*.5+(i*28-84)*.5,b*.5,a,b,i%2?D:'#8f1a44',26);curve(i*28-90,-10,a*.5+(i*28-84)*.5-8,b*.5,a-6,b,L,5)}});
for(let i=1;i<6;i++){const[a,b]=tp[i];for(let j=2;j<6;j++){const u=j/6.4,p=quad([i*28-84,-10],[a*.5+(i*28-84)*.5,b*.5],[a,b],u);dot(p[0],p[1],7*xoe+2,'#ffb08a')}}}
  else{ao(I,()=>{for(let i=0;i<7;i++){const[a,b]=tp[i],bx=i*30-90;curve(bx,10,a*.6+bx*.4,b*.35,a,b,'#5b1f6e',34);for(let j=1;j<7;j++){const u=j/7,p=quad([bx,10],[a*.6+bx*.4,b*.35],[a,b],u);for(const d of[-1,1])curve(p[0],p[1],p[0]+d*16,p[1]-6,p[0]+d*30,p[1]+16*(d*0+1),'#ff8fa0',7);dot(p[0],p[1],7,'#ffd0c0')}}})
    ;oval(0,40,128,66,B);oval(-20,26,90,34,A)}
  if(chop)tp.forEach(([a,b],i)=>{const k=chop*(.25+.75*nhip(t,3.2,i*1.9));glow(a,b,120,'#4fd8ff',k);dot(a,b,17,'#e6ffff')});else tp.forEach(([a,b])=>dot(a,b,11,L));
  // mắt xanh lớn
  for(const d of[-1,1]){const X=d*62,Y=lerp(-18,34,lat);dot(X,Y,48,D);dot(X,Y,42,'#aef4ff');clip(()=>g.arc(X,Y,42,0,TAU),()=>{const a=X+look[0]*13,b=Y+look[1]*13;dot(a,b,30,'#1f7fe8');dot(a,b,17,'#0a1038');dot(a-9,b-11,8,'#fff');if(mood<0){at(X,Y-42,d*-.3);box(-60,-34,120,46,B);done()}});if(shut||blink(t,1)>.5){dot(X,Y,43,B);curve(X-30,Y+4,X,Y+22,X+30,Y+4,D,8)}}
  if(taySua)taySua(tp);done()}

// ---------- CÁ CẦN CÂU (hướng trái, rộng ~900) ----------
function canCau(x,y,s,o={}){const {ham=.6,den=1,look=[-.6,.1],t=T,dir=1,duc=0,r=0,lx=-360,ly=-300}=o,A='#7b2fa0',B='#3d1466',D='#210a40',L='#d15bc0',w=sin(t*2.2);at(x,y,r,s*dir,s);const dl=[lx+18*sin(t*1.7),ly+16*cos(t*2.1)];
  if(den)glow(dl[0],dl[1],520,'#b8ff6a',.42*den);
  at(330,10,.16*w);khoi('M-20-60C60-100 150-130 210-120C190-60 190 60 214 126C150 130 60 100-20 60Z',L,()=>{for(let i=0;i<7;i++)line(-20,-30+i*10,230,-150+i*50,A,8)});done();
  path('M90-250C130-330 230-330 270-260C250-220 220-190 190-170Z',L);path('M120-250L160-300M160-236L214-290M196-210L250-262',A,8);path('M120 230C150 300 230 310 270 250C250 220 220 200 180 190Z',L);
  const hm=ham*.62;                                      // góc mở
  {const X=150-440*cos(hm)+20*sin(hm),Y=90+440*sin(hm);g.beginPath();g.moveTo(-318,-40);g.lineTo(170,20);g.lineTo(200,170);g.lineTo(X,Y);g.quadraticCurveTo(lerp(-318,X,.5)+90,(Y-40)/2,-318,-40);g.closePath();fill('#5a0f3e');glow(20,90+200*hm,260,'#ff4f7a',.35)}
  at(150,70,-hm);khoi('M60-40C-60 40-260 60-404 14C-420 60-390 150-280 196C-140 244 60 220 110 100Z',A,()=>{oval(-150,190,280,80,B);oval(-250,60,180,30,L)});for(let i=0;i<7;i++){const X=-392+i*66,h=64+42*rand(i+3);path(`M${X} ${22+8*sin(i)}Q${X+6} ${-h*.5} ${X+22} ${-h}Q${X+36} ${-h*.3} ${X+34} ${26+6*sin(i)}Z`,'#f4ffe0');}for(let i=0;i<4;i++)curve(-300+i*70,190,-310+i*70,240,-290+i*70+12*sin(t*2+i),280,L,6);done();
  const d='M-330-30C-330-150-190-270 20-280C230-290 350-150 356 0C350 160 230 262 90 250C120 180 130 110 150 60C40 90-140 60-330-30Z';
  khoi(d,A,()=>{oval(170,190,270,150,B);oval(-60,-200,300,90,mix(A,L,.55));for(let i=0;i<24;i++){const a=-250+rand(i)*580,b=-240+rand(i+30)*440;dot(a,b,8+10*rand(i+9),i%2?D:L);dot(a-3,b-4,4,'#ffc2f0')}for(let i=0;i<3;i++)curve(150+i*34,-60,190+i*36,20,140+i*34,100,D,9)});path(d,den?alpha('#caff8a',.5*den):'#ffffff44',7);
  for(let i=0;i<7;i++){const u=i/6.4,X=lerp(-318,90,u),Y=lerp(-34,54,u)+20*sin(u*PI),h=58+50*rand(i+11);path(`M${X} ${Y-8}Q${X+4} ${Y+h*.5} ${X+20} ${Y+h}Q${X+38} ${Y+h*.3} ${X+40} ${Y+2}Z`,'#fbfff0')}
  at(210,40,.3+.2*w);khoi('M0 0C50-50 110-40 130 0C110 50 50 50 0 0Z',L,()=>{for(let i=0;i<4;i++)line(0,0,140,-50+i*34,A,7)});done();
  dot(-150,-130,46,D);eye(-150,-130,38,{look,c:'#f6ffd0',iris:'#1b0b3a'});
  // cần và đèn
  g.beginPath();g.moveTo(-90,-262);g.bezierCurveTo(-110,-420,-300,-430,dl[0],dl[1]-26);pen(L,16);g.beginPath();g.moveTo(-94,-262);g.bezierCurveTo(-114,-420,-300,-434,dl[0],dl[1]-28);pen('#ffb6ec',5);
  for(let i=0;i<5;i++)curve(dl[0],dl[1],dl[0]-30+i*15,dl[1]+50,dl[0]-44+i*22+8*sin(t*3+i),dl[1]+78,L,5);dot(dl[0],dl[1],38,'#4f7a1c');dot(dl[0],dl[1],32,den?mix('#4a5a2a','#eaff7a',den):'#4a5a2a');dot(dl[0]-9,dl[1]-10,10,'#ffffff');if(den)glow(dl[0],dl[1],130,'#f3ffb0',.75*den);
  if(duc>0){at(60,262,-.5,.42*duc);caDuc(0,0);done()}done()}
function caDuc(x,y,s=1){at(x,y,0,s);khoi('M-120 0C-110-70 20-84 90-20L160-60L150 60L90 20C20 84-110 70-120 0Z','#b05ad0',()=>oval(0,50,140,40,'#6a2a90'));path('M-120 0C-110-70 20-84 90-20L160-60L150 60L90 20C20 84-110 70-120 0Z','#ffc2f088',6);eye(-50,-16,34,{look:[-.3,-.6],lid:.3,lidc:'#b05ad0'});done()}

// ---------- SỨA ỐNG: f(u)→[x,y], u 0..1 ----------
function suaOng(f,o={}){const {n=60,s=1,t=T,sang=[1,1,1],c='#6ff3ff'}=o,pt=[];for(let i=0;i<=n;i++)pt.push(f(i/n));
  g.beginPath();pt.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));pen(alpha(c,.16),64*s);pen(alpha(c,.3),30*s);
  for(let i=n;i>=0;i--){const[x,y]=pt[i],q=pt[min(n,i+1)],p=pt[max(0,i-1)],a=atan2(q[1]-p[1],q[0]-p[0]),k=nhip(t,.6,-i*.35)**2;
    if(i>n*.14){const kind=i%3;at(x,y,a,s);const wv=sin(t*1.8+i*.5)*14;
      if(kind===0){for(let j=0;j<2;j++){const L=120+50*rand(i+j*7);g.beginPath();g.moveTo(j*16-8,10);g.quadraticCurveTo(-20+wv,L*.5,j*22-11+wv*1.8,L);pen(alpha('#ff9df0',.35+.5*sang[1]),4);for(let m=1;m<5;m++)dot(j*16-8+(wv*1.6)*(m/5)**2-8*sin(m),10+L*m/5,5+2*k,mix('#c04ab0','#ffe3ff',k*sang[1]))}}
      else if(kind===1){khoi('M-20 0C-30 30-22 66 0 74C22 66 30 30 20 0Z',mix('#7a3a1c','#ff9a4a',.4+.6*sang[2]),()=>oval(-8,30,8,30,'#ffe0a0'))}
      else{g.save();fade(.7);path('M-26-4C-20-60 20-60 26-4Z',mix('#1a4a8a',c,.35+.5*k));path('M-26-4C-20-60 20-60 26-4Z','#e6ffff',3);g.restore()}
      done()}}
  g.beginPath();pt.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));pen('#e9ffff',9*s);pen(c,4*s);
  for(let i=0;i<=n*.14;i+=1){const[x,y]=pt[i],q=pt[i+1],a=atan2(q[1]-y,q[0]-x);for(const d of[-1,1]){at(x,y,a+d*(1.05+.12*sin(t*6+i)),s);khoi('M0 0C-26-30-30-90 0-104C30-90 26-30 0 0Z',mix('#1c4ca0','#8ff6ff',.35+.45*sang[0]),()=>{oval(8,-44,12,36,'#e8ffff')});path('M0 0C-26-30-30-90 0-104C30-90 26-30 0 0Z','#eaffff',4);done()}}
  const[x,y]=pt[0];glow(x,y,120*s,c,.7);dot(x,y,26*s,'#ff7fb0');dot(x-6*s,y-8*s,9*s,'#fff')}

// ---------- LỢN BIỂN (hướng phải, dài ~520) ----------
function lonBien(x,y,s,o={}){const {t=T,di=1,hup=0,nuoc=0,dir=1,ruot=0,look=[.4,.4],mau=['#ff9db8','#d9507f','#ffe0e4','#8f2a62']}=o,[A,B,L,D]=mau,ph=t*1.1*di;at(x,y+4*sin(ph*TAU*2),0,s*dir,s);
  softShadow(0,196,260,26,.4);
  const chan=(X,i,c1,c2)=>{const q=frac(ph+i*.29),st=q<.6?lerp(34,-34,q/.6):lerp(-34,34,(q-.6)/.4),up=q<.6?0:sin((q-.6)/.4*PI)*34;const fx=X+st*di,fy=190-up;g.beginPath();g.moveTo(X-22,60);g.quadraticCurveTo(X-30,130,fx-14,fy-14);g.quadraticCurveTo(fx,fy+16,fx+18,fy-12);g.quadraticCurveTo(X+34,130,X+24,60);g.closePath();fill(c1);curve(X-10,80,X-14,130,fx-4,fy-24,c2,8);oval(fx+2,fy-2,24,11,c2)};
  for(let i=0;i<5;i++)chan(-170+i*82,i+.5,D,B);
  for(let i=0;i<4;i++){const X=[-150,-60,60,150][i],h=i%2?150:190,w=sin(t*1.7+i)*16;g.beginPath();g.moveTo(X-18,-70);g.quadraticCurveTo(X-20+w*.3,-70-h*.6,X+(i<2?-34:30)+w,-80-h);g.quadraticCurveTo(X+16+w*.3,-70-h*.5,X+20,-70);g.closePath();fill(i%2?B:A);dot(X+(i<2?-34:30)+w,-80-h,9,L)}
  const d='M-262 10C-270-70-190-122-40-124C120-126 236-96 262-20C276 50 210 104 60 110C-100 116-250 96-262 10Z';khoi(d,A,()=>{oval(-10,96,290,70,B);oval(-10,-78,220,46,L);if(ruot){g.save();fade(ruot);g.beginPath();for(let i=0;i<=20;i++)g.lineTo(230-i*23,10+24*sin(i*.9));pen('#7a4a2a',34);pen('#c08a50',18);g.restore()}for(let i=0;i<14;i++)dot(-220+rand(i)*440,-90+rand(i+9)*160,5+6*rand(i+3),alpha(L,.75))});path(d,'#ffffff77',6);
  for(let i=0;i<6;i++)chan(-206+i*82,i,mix(A,'#4fd0ff',nuoc),mix(L,'#e8ffff',nuoc));
  const m=hup*18*sin(t*9);for(let i=0;i<6;i++){const a=.15+i*.32,L2=74+m*(i%2?1:-1);curve(244,40,244+cos(a)*L2*.6,40+sin(a)*L2*.6,238+cos(a)*L2,52+sin(a)*L2*1.25,i%2?B:A,17);dot(238+cos(a)*L2,52+sin(a)*L2*1.25,14,L);for(let j=-1;j<2;j++)line(238+cos(a)*L2,52+sin(a)*L2*1.25,238+cos(a)*L2+j*10+6,66+sin(a)*L2*1.25,L,4)}
  eyes(196,-30,15,{gap:2.5,look,bc:D});done()}

// ---------- CÁ ỐC RÃNH SÂU (hướng phải, dài ~700) ----------
function caOc(x,y,s,o={}){const {t=T,dir=1,look=[.3,.1],r=0,cuoi=.7,vay=0,seed=0,tr=0}=o,A='#ffc3d8',B='#e079b0',L='#fff0f4';at(x,y,r,s*dir,s);const w=u=>sin(t*3.2+seed-u*4.2)*46*u*u;
  const up=[],dn=[];for(let i=0;i<=12;i++){const u=i/12,X=230-u*640,h=u<.3?118*sqrt(clamp(.12+u/.3)):max(5,118*pow(max(0,1-(u-.3)/.7),1.25));up.push([X,-h*.92+w(u)]);dn.unshift([X,h*.98+w(u)])}
  g.save();fade(.6);smoothPts([...up.slice(3).map(([a,b],i)=>[a-(i===9?40:0),b-(i?36:0)-6*sin(t*5-i)]),...dn.slice(0,9).map(([a,b],i)=>[a-(i?0:40),b+(i<8?34:0)+6*sin(t*5-i)])]);fill('#ffd9ec');g.restore();
  smoothPts([...up,...dn]);const base=()=>smoothPts([...up,...dn]);fill(alpha(A,1-tr*.4));g.save();base();g.clip();oval(20,110,330,74,B);oval(60,-78,210,40,L);oval(40,34,92,54,'#ff7f8a');oval(30,24,60,30,'#ffb09a');oval(-70,20,50,26,'#c65aa8');for(let i=0;i<14;i++)curve(-60-i*24,-60+w((290+i*24)/640),-74-i*24,0+w((290+i*24)/640),-60-i*24,56+w((290+i*24)/640),alpha('#ffffff',.5),5);line(60,-10,-380,w(.95),alpha('#ffffff',.6),7);g.restore();base();pen('#ffffffbb',6);
  at(96,58,.5+.35*sin(t*2.6)+vay*.8*sin(t*9));khoi('M0-20C-40 20-120 60-150 120C-110 130-90 118-76 140C-50 128-30 128-16 140C0 100 30 40 34 0Z',L,()=>{for(let i=0;i<6;i++)line(10,-10,-150+i*30,150,B,6)});path('M0-20C-40 20-120 60-150 120C-110 130-90 118-76 140C-50 128-30 128-16 140C0 100 30 40 34 0Z','#ffffffaa',5);done();
  eye(150,-34,19,{look,iris:'#241040'});eye(206,-30,15,{look,iris:'#241040'});mouth(196,24,52,{smile:cuoi,c:'#a03a78'});oval(134,8,18,10,'#ff7d9a88');done()}

// ---------- CÁ VOI: thit 1..0 (0 = chỉ còn xương), hướng phải, dài ~1700 ----------
function xuongVoi(o={}){const {c='#fff0cf',b='#d9a08a'}=o;
  for(let i=0;i<22;i++){const X=250-i*46,Y=-40+34*sin((i+3)/25*PI*1.1)*-1+i*2.4,k=1-i/30;if(i<11){const L=230*sin((i+2.2)/13*PI)+30;g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X-70,Y+40,X-86,Y+L*.8,X-20,Y+L);pen(b,24*k);g.beginPath();g.moveTo(X-3,Y);g.bezierCurveTo(X-74,Y+38,X-90,Y+L*.78,X-24,Y+L-4);pen(c,14*k)}
    box(X-19,Y-24*k,38,48*k,b,10);box(X-17,Y-24*k,32,34*k,c,9);poly([[X-10,Y-22*k],[X-20,Y-84*k],[X+8,Y-22*k]],c)}
  khoi('M250-90C340-140 460-120 560-60C660-10 760 30 830 40C700 70 560 60 470 50C400 50 300 60 262 30Z',c,()=>{oval(520,60,330,36,b);oval(350,-10,44,34,'#5a2348');oval(352,-4,30,20,'#2d0f38')});
  g.beginPath();g.moveTo(290,60);g.bezierCurveTo(420,210,660,190,840,70);pen(b,30);g.beginPath();g.moveTo(290,54);g.bezierCurveTo(420,200,660,180,838,64);pen(c,18);
  at(120,130,.5);for(let i=0;i<4;i++){box(i*8-20,40+i*4,14,110-i*12,c,7);box(i*8-20,160+i*2-i*10,14,44,c,7)}box(-24,-30,46,76,c,16);done()}
function caVoi(x,y,s,o={}){const {thit=1,r=0,dir=1,mat=1}=o,A='#5a7fd6',B='#2f3f98',L='#c9d8ff',D='#1f2468';at(x,y,r,s*dir,s);
  if(thit<1)xuongVoi();
  if(thit>0){g.save();fade(thit);khoi('M-760 20C-860-60-960-90-1010-60C-980-20-920 10-900 40C-950 70-980 120-960 160C-880 150-800 100-740 60Z',B,()=>oval(-900,-40,90,24,A));
    const d='M860 40C840-90 640-190 330-200C-60-210-480-110-780 10L-770 60C-520 130-260 220 60 240C420 262 820 220 860 40Z';khoi(d,A,()=>{oval(-60,-190,900,120,mix(A,L,.28));path('M880 60C700 40 460 60 200 110C-100 160-400 130-800 50L-600 300H900Z',L);path('M880 60C700 40 460 60 200 110C-100 160-400 130-800 50L-600 60C-300 100 0 90 200 60C460 20 700 10 880 30Z',alpha(D,.35));for(let i=0;i<11;i++)curve(850-i*8,92+i*13,480,130+i*17,60-i*24,140+i*11,'#8f9fe0',7);for(let i=0;i<20;i++)dot(-600+rand(i)*1200,-150+rand(i+7)*160,7+12*rand(i+3),alpha(D,.35))});path(d,'#ffffff55',8);
    path('M850 66C770 72 700 56 640 26',D,12);path('M-300-130L-360-200L-250-150Z',B);
    khoi('M330 130C280 220 180 320 90 350C100 260 150 170 230 110Z',B,()=>oval(180,220,40,140,A,.6));
    if(mat){curve(556,-22,586,2,616,-16,D,12);curve(546,-54,580,-74,616,-60,D,7)}g.restore()}
  done()}
// giun ăn xương
function giunXuong(x,y,s,o={}){const {t=T,seed=0,no=1}=o;at(x,y,.12*sin(t*1.4+seed),s);box(-7,-90*no,14,96*no,'#ffb0a0',7);for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.34+.08*sin(t*2+i+seed);curve(0,-86*no,cos(a)*50*no,-86*no+sin(a)*44*no,cos(a)*84*no+6*sin(t*2+i),-90*no+sin(a)*76*no,i%2?'#ff3f62':'#ff7f70',10)}done()}
function cua(x,y,s,o={}){const {t=T,c='#ff8a4c',seed=0}=o;at(x,y,0,s);for(const d of[-1,1])for(let i=0;i<4;i++)limb(d*46,6,d*(92+i*22)+5*sin(t*6+i+seed),46-abs(i-1.5)*6,50,60,-d,dark(c,.25),10);for(const d of[-1,1]){limb(d*40,-8,d*(76+8*sin(t*3+seed)),-64-12*sin(t*4+d),46,46,d,c,13);at(d*(76+8*sin(t*3+seed)),-66-12*sin(t*4+d),d*.4);path('M-16 8C-26-20-6-40 4-44L2-20L20-38C30-16 18 10 0 12Z',c);done()}khoi('M-66 6C-60-38 60-38 66 6C50 40-50 40-66 6Z',c,()=>{oval(0,34,80,20,dark(c,.3));oval(-14,-22,36,9,lite(c,.4))});eyes(0,-32,10,{gap:3.4});done()}
function trai(x,y,s,r=0,c='#f2b04a'){at(x,y,r,s);khoi('M-40 30C-52-20-20-60 0-62C22-58 50-20 40 30C20 44-20 44-40 30Z',c,()=>{for(let i=0;i<4;i++)ring(0,34,30+i*18,dark(c,.25),6);oval(-16,-24,9,20,lite(c,.5),.4)});done()}

// ---------- TÔM ĐỎ (hướng phải) ----------
function tom(x,y,s,o={}){const {t=T,c='#ff3b3f',toi=0,dir=1,look=[.4,0],r=0,mat=1}=o,C=k=>mix(k,'#142a78',toi),A=C(c),B=C(dark(c,.35)),L=C(lite(c,.45));at(x,y,r,s*dir,s);
  for(const k of[-1,1])curve(150,-36,280,-150+k*26,-60+k*60,-210+k*30+16*sin(t*2+k),L,5);for(let i=0;i<5;i++){const q=.35*sin(t*8-i*.8);at(-20-i*34,56-i*3,q);box(-7,0,14,56,B,7);done()}for(let i=0;i<5;i++)limb(110-i*24,48,140-i*32+8*sin(t*5+i),130,48,50,1,B,8);
  path('M-190 0L-280-44L-262 4L-284 46Z',A);path('M-190 0L-270-14L-268 22Z',L);const d='M210-20C170-76 60-86-40-70C-120-56-180-30-204 0C-190 40-110 52-30 56C60 62 160 50 210-20Z';khoi(d,A,()=>{oval(0,58,220,34,B);oval(30,-60,160,22,L);for(let i=0;i<5;i++)curve(30-i*46,-90,2-i*46,-10,24-i*46,80,B,8)});path('M150-58L268-50L160-30Z',A);if(mat){dot(146,-34,25,B);eye(146,-34,20,{look})}done()}
// bóng rùa biển đội tuyết
function rua(x,y,s,o={}){const {t=T,c=['#3fae8a','#1d6b6e','#b9f0a8'],tuyet=0}=o,w=sin(t*1.6);at(x,y,.04*w,s);at(70,40,.5+.5*w);path('M0 0C40 60 30 160-30 210C-50 130-60 60-30 0Z',c[1]);done();khoi('M150-20C190-70 260-70 280-30C284 10 220 30 160 24Z',c[0],()=>oval(220,20,70,20,c[1]));eye(238,-34,13,{look:[.4,.2]});path('M-190 30L-260 70L-200 60Z',c[1]);khoi('M-210 30C-190-90 60-150 176 0C170 60-150 80-210 30Z',c[1],()=>{for(let i=0;i<9;i++)rock(-150+(i%5)*76,-60+floor(i/5)*66+(i%2)*16,36,{c:c[0],seed:i+2,rot:i});oval(-20,56,200,22,c[2])});at(90,30,-.4-.6*w);khoi('M0 0C70 40 90 160 50 240C0 180-50 90-40 10Z',c[0],()=>oval(-20,120,30,130,c[1]));done();if(tuyet)for(let i=0;i<9;i++)dot(-150+i*34,-26-66*sin((i+1)/10*PI),16+8*rand(i),i%2?'#fff4d8':'#ffe3c2');done()}

// ĐOM lặn biển: đội bong bóng khí
function domBien(x,y,s,o={}){dom(x,y,s,{...o,fly:o.fly??.35,hat(){if(o.hat)o.hat();g.save();dot(0,-62,142,'#d8fbff2e');ring(0,-62,142,'#ffffffcc',7);ring(0,-62,124,'#ffffff',9,3.4,4.3);dot(-62,-150,11,'#fff');box(-44,64,88,20,'#ffffffaa',10);g.restore()}})}

// ---------- PHÔNG NƯỚC THEO TẦNG ----------
const dai=(y,c,o={})=>{const {amp=60,n=7,sp=.12,seed=1,h=300}=o;g.beginPath();g.moveTo(-60,y);for(let i=0;i<=n*4;i++){const u=i/(n*4);g.lineTo(-60+u*(W+120),y+amp*sin(u*n+seed*2.3+T*sp)+amp*.4*sin(u*n*2.3+seed-T*sp*1.4))}for(let i=n*4;i>=0;i--){const u=i/(n*4);g.lineTo(-60+u*(W+120),y+h+amp*.8*sin(u*n*.8+seed*1.1+T*sp*.8))}g.closePath();fill(c)};
function nenNgoc(o={}){const {v=60,dem=0,tia=1,da=1}=o;bg(mix('#f9f490','#3b4fb0',dem),mix('#8ff0a8','#2a4aa8',dem),mix('#22c9b4','#17328c',dem),mix('#0b86a6','#101d66',dem));dai(140,alpha(mix('#fffbc0','#6f8bff',dem),.32),{seed:2,h:120});dai(420,alpha('#ffffff',.10),{seed:5,h:170,n:5});dai(720,alpha(mix('#066f96','#0a1050',dem),.32),{seed:9,h:420,amp:80});if(tia&&dem<.6)lightShafts({a:.24*(1-dem),c:'#fffcc0',h:1080});
  if(da){rai(10,31,-v*.35,(i,x,y,z,r)=>bongPD(i,mix('#19a7a8','#22409c',dem),x,y,.5+.5*z,r,.45),{z0:.6});rai(26,71,-v*.6,(i,x,y,z)=>dot(x,y,3+5*z,alpha('#fffbe0',.7)))}}
function nenHong(o={}){const {v=60,dem=0}=o;bg(mix('#ff8fb4','#3a2f9a',dem),mix('#a35fe0','#2a2a94',dem),mix('#3a49cf','#151f78',dem),mix('#1b2794','#0b1250',dem));dai(60,alpha('#ffd0b0',.35*(1-dem)),{seed:3,h:130});dai(330,alpha('#ff7fc0',.22),{seed:6,h:180,n:5});dai(660,alpha('#111a78',.45),{seed:8,h:500,amp:90});rai(9,45,-v*.35,(i,x,y,z,r)=>bongPD(i+4,mix('#6a55d8','#2b3aa8',dem),x,y,.5+.5*z,r,.5),{z0:.6});rai(30,17,-v*.6,(i,x,y,z)=>dot(x,y,3+5*z,alpha(i%3?'#ffe6f2':'#9fe8ff',.75)))}
// đêm sâu: nền xanh đen có dải sáng sinh học, luôn đủ sáng để thấy hình
function nenDem(o={}){const {v=40,mau=['#0b1147','#120f4a','#1b1257'],anh='#19c9c9',seed=3}=o;bg(...mau);dai(200,alpha('#2c3fb0',.30),{seed,h:240,amp:80,n:5});dai(620,alpha('#4a1f8a',.38),{seed:seed+4,h:500,amp:110,n:4});glow(300,820,620,anh,.22);glow(1650,240,560,'#8a3df0',.25);rai(8,seed+60,-v*.3,(i,x,y,z,r)=>bongPD(i*3+5,'#2a3596',x,y,.55+.5*z,r,.55),{z0:.6});rai(46,seed+90,-v*.7,(i,x,y,z)=>{const k=nhip(T,.25+.3*rand(i),i);dot(x,y,2.5+4.5*z,alpha(['#7df6ff','#c69bff','#fff4d8','#8affb0'][i%4],.35+.6*k))})}
// tiền cảnh: sinh vật to mờ tối ở góc
function tienCanh(c,o={}){const {v=0,l=[[0,-60,980,1.5,.5],[6,1960,130,1.4,2.6]]}=o;l.forEach(([k,x,y,s,r],i)=>bongPD(k,c,x+14*sin(T*.5+i),y-v+12*cos(T*.4+i),s,r+.05*sin(T*.4+i),.92))}
const tuyetNho=(n,seed,v,o={})=>rai(n,seed,-v,(i,x,y,z)=>{const c=(o.c||['#fff4d8','#ffd9ae','#ffc0b0'])[i%3];g.save();fade((o.a||.9)*(.4+.6*z));const R=(o.r||13)*z;dot(x,y,R,c);dot(x+R*.8,y+R*.3,R*.7,c);dot(x-R*.6,y+R*.5,R*.6,c);dot(x-R*.2,y-R*.7,R*.5,'#fff');g.restore()},o);
// mặt nước nhìn ngang, y = mực nước
function matNuoc(y,o={}){const {c='#fffbd0',amp=9}=o;g.beginPath();for(let i=0;i<=40;i++)g.lineTo(i*W/40,y+amp*sin(i*.8+T*2)+amp*.6*sin(i*1.9-T*1.4));pen(c,8)}
// nón lá, mái bạt, hạt gạo
function nonLa(x,y,s,r=0){at(x,y,r,s);khoi('M-120 34Q0-10 120 34Q60-30 0-74Q-60-30-120 34Z','#f6d98a',()=>{for(let i=1;i<6;i++)curve(-20*i,-74+i*18,0,-74+i*26-10,20*i,-74+i*18,'#d9a84a',4);poly([[0,-80],[130,40],[30,40]],'#d9a84a55')});oval(0,28,112,12,'#c98f3a');done()}
function maiBat(x,y,w,c='#ff5f6d',c2='#fff4d8'){const n=round(w/46),k=w/n;for(let i=0;i<n;i++){const X=x-w/2+i*k;g.beginPath();g.moveTo(X+k*.1,y);g.lineTo(X+k*.9,y);g.lineTo(X+k,y+62);g.arc(X+k/2,y+62,k/2,0,PI);g.closePath();fill(i%2?c:c2)}box(x-w/2,y-10,w,16,dark(c,.25),6)}
function hatGao(x,y,s,r=0){at(x,y,r,s);khoi('M-470 0C-440-150-120-190 180-160C380-140 480-70 470 10C460 110 280 170 20 170C-240 170-480 130-470 0Z','#fff6e0',()=>{oval(60,150,480,110,'#ecc9a8');oval(-120,-110,260,50,'#ffffff');for(let i=0;i<4;i++)curve(-330+i*60,-60+i*30,0,-20+i*30,330,-50+i*34,'#f3dcbc',9);dot(430,-60,70,'#ecc9a8')});done()}
// ---------- ĐÁY BIỂN VÀ RÃNH ----------
function hueBien(x,y,s,o={}){const {t=T,c='#ffd23a',seed=0}=o;at(x,y,.05*sin(t+seed),s);curve(0,0,18*sin(t+seed),-130,6,-260,dark(c,.35),12);for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.33;curve(6,-260,6+cos(a)*70,-280+sin(a)*60,6+cos(a)*120+8*sin(t*1.6+i),-300+sin(a)*92,i%2?c:lite(c,.3),9)}dot(6,-262,20,dark(c,.2));done()}       // huệ biển
function nenDay(o={}){const {dx=0,y=700}=o;bg('#0b0630','#200c54','#561b66','#a8483f');glow(960,y+40,1000,'#ff9a5a',.34);rai(8,14,-16,(i,x,yy,z,r)=>bongPD(i*2+1,'#3f1c78',x,yy*.6,.5*z+.2,r,.5));hills(y-90,'#3a1766',{seed:4,amp:46,dx:dx*.15});hills(y-20,'#5e2168',{seed:9,amp:34,dx:dx*.35});
  hills(y+70,'#983a5c',{seed:12,amp:22,dx:dx*.7});hills(y+170,'#d2703f',{seed:7,amp:14,n:7,dx});rai(34,77,-26,(i,x,yy,z)=>dot(x,yy,2.5+4*z,alpha(['#ffe9c0','#ffb0c8','#ffd23a'][i%3],.8)))
  ;for(let i=0;i<22;i++){const x=frac(rand(i+4)-dx*.7/(W+300))*(W+300)-150,yy=y+130+rand(i+9)*46;oval(x,yy,22+22*rand(i),10+8*rand(i),'#7a2352');oval(x-4,yy-4,14+14*rand(i),5+4*rand(i),'#c04a72')}
  for(let i=0;i<5;i++)hueBien(frac(rand(i*7+2)-dx*.7/(W+400))*(W+400)-200,y+100,.7+.4*rand(i),{seed:i,c:['#ffd23a','#ff9fc8','#7df0d8'][i%3]})}
function matBun(y,dx=0){for(let i=0;i<26;i++){const x=frac(rand(i+31)-dx/(W+300))*(W+300)-150,yy=y+rand(i+3)*260;curve(x-50,yy,x,yy-12-10*rand(i),x+60,yy,i%2?'#ffb27a':'#c9583f',7)}}
function nenRanh(o={}){const {v=30,mo=1}=o;bg('#06031c','#150730','#34104a','#8a3c2a');glow(960,1120,860,'#ffb040',.5);const vach=(d,c,k,sd)=>{g.beginPath();g.moveTo(960+d*1100,-60);for(let i=0;i<=11;i++){const u=i/11;g.lineTo(960+d*(lerp(780,k,pow(u,1.15))*mo+70*(rand(sd+i)-.5)),-60+u*1240)}g.lineTo(960+d*1100,1200);g.closePath();fill(c)};
  for(const d of[-1,1]){vach(d,'#3a1762',210,3+d);vach(d,'#280f4c',420,9+d);vach(d,'#170836',640,17+d)}for(let i=0;i<14;i++){const d=i%2?1:-1,yy=60+i*72;box(960+d*(690-i*8)-60,yy,120+60*rand(i),12,'#5c2a80',6)}rai(40,55,-v,(i,x,y,z)=>dot(x,y,3+6*z,alpha(['#ffe08a','#ffd0a0','#ffb0d0'][i%3],.85)))}

// ==== src/05-vat2.js
// ================= VẬT LÔ 2 =================
// ---------- đàn đông: tranh lưu sẵn, lật được ----------
const DAN=[['cd0',640,.98,()=>caDen(20,0,1,{seed:1})],['cd1',640,.98,()=>caDen(20,0,1,{c:'#7a4fe0',seed:2})],['tm',640,.98,()=>tom(20,20,1)],['cc',1100,.95,()=>chanCheo(60,40,.78,{t:1})],['mn',560,.95,()=>mucNho(0,0,1)],['su',560,.95,()=>sua(0,-60,1,{mat:0})],['tm2',640,.98,()=>tom(20,20,1,{c:'#ff8a5a'})]];
function con(k,x,y,s,r=0,dir=1,a=1){const[key,z,q,ve]=DAN[k%DAN.length];g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(dir,1);dan('con-'+key,z,0,0,s,0,a,()=>{const t0=T;T=1;ve();T=t0});g.restore()}
// mực con (đầu hướng phải, dài ~420)
function mucNho(x,y,s,o={}){const {c='#ff7fb0',t=T,sang=0}=o,D=dark(c,.4),w=sin(t*4);at(x,y,0,s);for(let i=0;i<7;i++)curve(-60,-24+i*8,-130,-40+i*13+w*8,-200-10*(i%2),-54+i*18+w*14,i%2?D:c,11);khoi('M-80-46C-20-70 90-70 190 0C90 70-20 70-80 46C-96 20-96-20-80-46Z',c,()=>{oval(40,50,170,34,D);oval(40,-36,110,14,lite(c,.4));for(let i=0;i<9;i++)dot(-40+i*24,14*sin(i*2),6,lite(c,.5))});path('M110-30L150-92L196-10Z',c);path('M110 30L150 92L196 10Z',D);dot(-46,-6,27,D);eye(-46,-6,22,{look:[-.4,0]});if(sang)for(let i=0;i<6;i++){glow(-60+i*44,40,34,'#7df6ff',sang);dot(-60+i*44,40,7,'#e9ffff')}done()}
// sứa: o.gang = tay găng trắng (điểm [lx,ly],[rx,ry]), o.mu vẽ mũ
function sua(x,y,s,o={}){const {c='#ff9fd8',t=T,mat=1,sang=0,look=[0,.3],gang,mu,smile=.5,open=0,mood=0}=o,D=dark(c,.35),L=lite(c,.5),p=1+.06*sin(t*3);at(x,y,.04*sin(t*1.3),s);if(sang)glow(0,20,340,c,.55*sang);
  for(let i=0;i<9;i++){const X=-88+i*22,w=sin(t*2.2+i*.8)*20;g.beginPath();g.moveTo(X,0);g.quadraticCurveTo(X+w,110,X-w*.7,190+36*(i%3));pen(alpha(i%2?c:L,.8),i%2?5:7)}
  for(const d of[-1,0,1]){const w=sin(t*2+d)*14;g.beginPath();g.moveTo(d*26-14,0);g.bezierCurveTo(d*34-34+w,60,d*30+20-w,110,d*36+w,180);g.bezierCurveTo(d*30+34-w,110,d*34+2+w,60,d*26+16,0);fill(alpha(L,.75))}
  g.save();g.scale(p,2-p);const d='M-124 14C-138-158 138-158 124 14Q94 46 62 14Q31 46 0 14Q-31 46-62 14Q-94 46-124 14Z';path(d,alpha(D,.9));khoi(d,alpha(c,.95),()=>{oval(50,10,130,120,alpha(D,.35));oval(-44,-84,46,20,alpha('#ffffff',.75),-.5);for(let i=0;i<4;i++)oval(-48+i*32,-44,14,26,alpha(L,.7))});path(d,'#ffffffaa',5);g.restore();
  if(mat){eyes(0,-28,20,{gap:2.7,look,mood,iris:'#3a1050',bc:D});mouth(0,4,24,{smile,open,c:'#5a1450'})}if(mu)mu();
  if(gang)gang.forEach(([a,b],i)=>{const k=i?1:-1;const q=limb(k*104,-6,a,b,86,86,-k,L,17);dot(q[0],q[1],25,'#ffffff');for(let j=-1;j<2;j++)dot(q[0]+j*13,q[1]-22,10,'#ffffff')});done()}
const muBH=(c='#ff4f5e')=>{path('M-74-96C-74-176 74-176 74-96Z',c);path('M20-154C60-146 74-124 74-96H40Z',dark(c,.2));box(-82,-102,170,14,dark(c,.3),7);oval(-30,-140,20,9,'#ffffff88',-.5)};
// ---------- tàu, xe ----------
function tauChien(x,y,s,o={}){const {t=T,den=1}=o,A='#7d93b8',B='#4b5f8c',D='#2b3560',L='#b9cbe6';at(x,y,.014*sin(t*1.1),s);
  for(const X of[-250,250]){box(X-60,-66,120,46,B,8);box(X-60,-66,120,16,A,6);for(const k of[0,18])line(X+(X<0?-50:50),-48+k*.6,X+(X<0?-190:190),-70+k,D,11)}
  box(-160,-120,330,120,A,8);box(90,-120,80,120,B,6);box(-90,-210,190,96,L,8);box(60,-210,40,96,A,6);for(let i=0;i<5;i++)box(-76+i*32,-190,22,26,den?'#ffe27a':'#2b3560',4);for(let i=0;i<6;i++)dot(-130+i*42,-70,11,den?'#ffe27a':D);
  box(-20,-330,14,124,D);line(-60,-300,46,-300,D,7);line(-46,-262,32,-262,D,6);at(-13,-338,t*1.6,1,.5);box(-44,-10,88,16,L,6);done();box(120,-190,56,74,B,6);box(120,-190,56,16,'#e0566b',4);
  khoi('M-520-24L500-30C520-32 534-40 548-56L470 120H-430C-480 90-510 40-520-24Z',A,()=>{box(-560,56,1200,90,'#c9455c');box(-560,48,1200,10,'#ffffff');box(200,-40,400,100,alpha(B,.45));for(let i=0;i<9;i++)line(-460+i*110,-20,-440+i*110,44,alpha(B,.5),4)});for(let i=0;i<22;i++)line(-500+i*46,-52,-500+i*46,-26,L,4);line(-500,-52,480,-52,L,4);done()}
function xeBuyt(x,y,s,i=0,o={}){const {t=T}=o,c=['#ff7a4f','#ffc93d','#35c7a5','#5aa2ff'][i%4],D=dark(c,.3);at(x,y,0,s);box(-210,-186,420,170,D,26);box(-210,-190,420,160,c,26);box(-210,-92,420,18,'#fff4d8');for(let j=0;j<5;j++){box(-192+j*66,-168,56,62,'#1b1b52',9);box(-192+j*66,-168,56,30,'#ffe9a0',9);const k=(i*5+j)%4;if(k<3){dot(-164+j*66,-122,16,['#ffd0a1','#b9694c','#ffb27d'][k]);path(`M${-181+j*66}-126a17 17 0 0 1 34 0z`,'#2a1746')}}box(146,-168,52,120,'#1b1b52',9);box(146,-168,52,54,'#c8f0ff',9);dot(204,-50,10,'#fff6b0');for(const X of[-120,112]){dot(X,-22,36,'#160f38');dot(X,-22,17,'#b9c4e6');for(let k=0;k<4;k++)line(X,-22,X+cos(k*PI/2+t*2)*15,-22+sin(k*PI/2+t*2)*15,'#4a5588',4)}done()}
function xeMay(x,y,s,o={}){const {t=T,c='#ff4f6a',i=1,hat=1}=o;at(x,y,0,s);softShadow(0,6,170,16,.35);for(const X of[-104,112]){dot(X,-34,42,'#1b1438');dot(X,-34,26,'#c9cfe8');for(let k=0;k<5;k++)line(X,-34,X+cos(k*TAU/5+t*9)*24,-34+sin(k*TAU/5+t*9)*24,'#5a5f88',4)}
  at(-10,-96);folk(i,0,40,.98,{pose:'sit',look:[.7,0],rh:[96,-34],lh:[70,-28],smile:.7,hat(){if(hat){path('M-64-176C-66-250 74-250 70-176Z','#ffd23a');box(-70,-184,146,13,'#d99a1f',6)}}});done();
  path('M-150-86C-120-122-20-120 0-92L36-76L84-150L108-150L104-96L124-60C96-70 78-60 70-34H-52C-60-76-120-84-150-60Z',c);path('M-150-86C-120-122-20-120 0-92L-10-78H-140Z',dark(c,.45));line(80,-158,120,-164,'#2a1a4a',10);dot(112,-128,13,'#fff6b0');line(-150,-30,-196,-40,'#b9c4e6',13);done()}
// ---------- nhà nhầy và chủ nhà ----------
function nhaNhay(x,y,s,o={}){const {xep=0,ban=0,t=T,r=0,a=1}=o;at(x,y,r,s*lerp(1,.66,xep),s*lerp(1,.5,xep));g.save();fade(a);
  glow(0,0,560,'#7fd8ff',.22);const pts=[];for(let i=0;i<26;i++){const k=i/26*TAU,R=(i%2?1:1-.24*xep)*(330+16*sin(k*3+t*1.2)+(14+22*xep)*sin(k*7-t));pts.push([cos(k)*R*1.12,sin(k)*R*.9])}smoothPts(pts);fill('#bfeaff2e');pen('#e6f8ffcc',6);
  g.beginPath();smoothPts(pts);g.clip();for(const d of[-1,1]){at(0,10,0,d,1);const e='M10-20C60-190 220-230 290-120C330-30 250 120 130 130C60 130 10 60 10-20Z';khoi(e,'#8fdcff66',()=>{for(let i=0;i<13;i++)curve(10,10,90+i*14,-160+i*24,320,-220+i*36,'#ffffff88',4);for(let i=0;i<8;i++)ring(10,10,60+i*34,'#ffffff55',3,-1.5,1.5)});path(e,'#ffffffcc',5);done()}
  for(let i=0;i<46*ban;i++){const k=rand(i)*TAU,q=60+230*rand(i+50);dot(cos(k)*q*1.05,sin(k)*q*.7,8+13*rand(i+9),['#ffd9ae','#c98a5a','#ffb39a','#8fbf5a','#fff4d8'][i%5])}curve(-230,-180,-100,-270,60,-272,'#ffffffcc',12);g.restore();done()}
function auTrung(x,y,s,o={}){const {t=T,dir=1,look=[.3,0],smile=.6,open=0,tui=0,r=0,mood=0}=o;at(x,y,r,s*dir,s);const p=[];for(let i=0;i<=14;i++){const u=i/14;p.push([-40-u*330,34*sin(t*7-u*6)*u+10])}
  glow(0,0,260,'#6fdcff',.4);g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));pen('#9fe6ff',62);pen('#4aa8f0',26);g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]-12):g.moveTo(q[0],q[1]-12));pen('#ffffff99',6);
  khoi('M-90-6C-90-84 70-100 104-20C116 46 20 86-50 66C-84 54-92 26-90-6Z','#6fc4ff',()=>{oval(0,70,120,44,'#3f86e0');oval(-10,-58,60,16,'#d8f4ff');dot(-46,24,26,'#ff9d5a')});path('M-90-6C-90-84 70-100 104-20C116 46 20 86-50 66C-84 54-92 26-90-6Z','#ffffffaa',5);eyes(48,-22,17,{gap:2.4,look,mood,iris:'#102050',bc:'#143a7a'});mouth(56,10,24,{smile,open,c:'#123060'});
  if(tui){const q=limb(20,40,90,96,44,44,-1,'#4aa8f0',13);at(q[0],q[1]);box(-40,8,80,58,'#a0522d',8);box(-40,8,80,16,'#d98a4a',8);ring(0,8,15,'#5a2a14',7,PI,TAU);done()}done()}
// ---------- khách dự tiệc cá voi ----------
function caMapNgu(x,y,s,o={}){const {t=T,dir=1,mieng=.2,r=0}=o,A='#7f86b8',B='#474c86',L='#b9c2ea',w=sin(t*2.2);at(x,y,r,s*dir,s);at(-430,0,.14*w);khoi('M30-26C-40-40-90-150-150-190C-160-110-130-50-110 0C-120 40-120 80-140 120C-80 100-20 50 30 26Z',B,()=>oval(-80,-90,60,30,A));done();
  path('M-140-104L-196-170L-70-116Z',B);path('M170 96L90 220L236 110Z',B);const d='M470-6C430-96 260-140 60-136C-150-130-330-60-446-20V20C-300 80-100 130 120 124C260 122 330 100 380 74L440 40Z';
  g.beginPath();g.moveTo(300,20);g.lineTo(462,0);g.lineTo(428,64+mieng*70);g.lineTo(300,70+mieng*20);g.closePath();fill('#4a1030');khoi(d,A,()=>{oval(60,130,440,70,L);oval(120,-120,360,34,mix(A,L,.5));for(let i=0;i<4;i++)curve(180-i*28,-50,160-i*28,-6,184-i*28,44,B,8);for(let i=0;i<12;i++)dot(-300+rand(i)*620,-90+rand(i+5)*120,6+7*rand(i),alpha(B,.5))});path(d,'#dfe6ff99',6);
  poly([[290,56],[440,24],[424,54+mieng*60],[300,76+mieng*26]],'#4a1030');for(let i=0;i<7;i++){poly([[306+i*19,54-i*4],[322+i*19,50-i*4],[315+i*19,72-i*3]],'#fff');poly([[310+i*17,74+mieng*24+i*mieng*4],[324+i*17,73+mieng*24+i*mieng*4],[317+i*17,56+mieng*20]],'#fff')}
  dot(330,-40,24,B);eye(330,-40,19,{lid:.5,lidc:A,look:[.5,.4],c:'#d8ffe0'});done()}
function caNhay(x,y,s,o={}){const {t=T,dir=1,seed=0,r=0,c='#ff9d9d'}=o;at(x,y,r,s*dir,s);const p=[];for(let i=0;i<=18;i++){const u=i/18;p.push([-u*420,42*sin(t*4+seed-u*7)*(.2+u)])}for(const[cc,w,dy]of[[dark(c,.4),62,5],[c,52,0],[lite(c,.4),14,-13]]){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]+dy):g.moveTo(q[0],q[1]+dy));pen(cc,w)}for(let i=0;i<6;i++)curve(18,-12+i*6,40,-24+i*12,52+4*sin(t*5+i),-30+i*14,lite(c,.4),5);eye(-6,-10,9,{look:[.4,0]});done()}
// chân hai rãnh sâu (giáp xác), dài ~300, hướng phải
function chanHai(x,y,s,o={}){const {t=T,dir=1,r=0,seed=0,mieng=0,c='#ffcf6a',look=[.4,0]}=o,D=dark(c,.4),L=lite(c,.5);at(x,y,r,s*dir,s);for(let i=0;i<6;i++){const q=.4*sin(t*10-i*.9+seed);at(60-i*34,34-abs(i-2)*3,q+.2);curve(0,0,-8,40,-26,74,i%2?D:'#d98a3a',9);done()}for(const k of[0,1])curve(116,-34+k*10,180,-90+k*20,226,-60+k*34+10*sin(t*6+k+seed),L,5);
  for(let i=8;i>=0;i--){const u=i/8,X=100-u*230,Y=-30+u*u*66-34*sin(u*PI),R=54-26*u;oval(X+3,Y+5,R*.86,R,D,.25*u);oval(X,Y,R*.84,R*.94,i%2?c:mix(c,L,.3),.25*u);oval(X-4,Y-R*.42,R*.42,R*.22,L)}for(let i=0;i<3;i++)curve(-124,42,-160,40+i*14,-186,30+i*26,D,7);dot(118,-40,19,D);eye(118,-40,15,{look,iris:'#3a1020',lid:mieng?.3:0,lidc:c});if(mieng)oval(142,-14,13,10*mieng,'#4a1030');done()}
// ---------- đồ vật ----------
// vết đếm số lần bị ăn: n vạch, vạch cuối mọc theo p; nua = thêm nửa vạch
function vetDem(x,y,n,p,nh,nua=0){if(p<=0)return;for(let i=0;i<n;i++){const q=i<n-1||nua?1:clamp(p);line(x+i*58,y-90,x+i*58-14*q,y-90+180*q,'#1b0b3a',46);line(x+i*58,y-90,x+i*58-14*q,y-90+180*q,'#fff4d8',30)}if(nua>0){const X=x+n*58;line(X,y,X-7,y+90*nua,'#1b0b3a',46);line(X,y,X-7,y+90*nua,'#6dff9e',30)}if(p>.8&&nh)text(x+(n-1+(nua?1:0))*29,y+162,nh,72,{c:'#ffd23a',outline:14})}
function tuLanh(x,y,s,mo,trong){at(x,y,0,s);box(-250,-420,500,840,'#5c78b8',44);box(-262,-432,500,840,'#dff0ff',44);box(-226,-396,430,768,'#9fd4ff',26);g.save();g.beginPath();g.roundRect(-226,-396,430,768,26);g.clip();box(-226,-396,430,768,vgrad(-396,372,'#ffffff','#b8e8ff','#6fb4f0'));glow(-10,-360,520,'#ffffff',.8);for(const Y of[-150,110])box(-226,Y,430,16,'#5f8fd0');trong();g.restore();
  if(mo<1){const w=500*(1-mo);box(-262,-432,w,840,'#c3dcf6',44);box(-262+w*.1,-40,18,150,'#5c78b8',9)}else{poly([[238,-420],[520,-500],[520,470],[238,400]],'#b3cdf0');poly([[258,-390],[500,-460],[500,430],[258,370]],'#e6f3ff');for(const Y of[-200,60])poly([[262,Y],[498,Y-34],[498,Y+20],[262,Y+44]],'#8fb4e6')}done()}
function nhietKe(x,y,s,k,o={}){at(x,y,o.r||0,s);box(-34,-250,68,400,'#1b0b3a',34);dot(0,170,64,'#1b0b3a');box(-24,-240,48,390,'#f4fbff',24);dot(0,170,52,'#f4fbff');dot(0,170,40,'#ff4f5e');const h=lerp(120,300,k);box(-12,160-h,24,h,'#ff4f5e',12);for(let i=0;i<6;i++)line(12,-180+i*50,24,-180+i*50,'#1b0b3a',5);oval(-14,154,12,16,'#ffffffaa');done()}
const phanTu=(x,y,s,r=0)=>dan('co2',240,x,y,s,r,1,()=>{for(const d of[-1,1]){line(0,0,d*62,0,'#ffffff',13);dot(d*64,0,33,'#c9304f');dot(d*64-3,-4,27,'#ff5d74');dot(d*64-12,-13,8,'#fff')}dot(0,0,31,'#178a58');dot(-2,-3,25,XANH);dot(-9,-11,8,'#fff')});
// nền cắt dọc mọi tầng: off = độ sâu (px) đang ở mép trên khung, HT = tổng chiều cao biển
const MAUTANG=[[0,'#fbf59a'],[.035,'#8ff0a8'],[.10,'#22c9b4'],[.17,'#0b86a6'],[.24,'#a35fe0'],[.34,'#3a49cf'],[.45,'#151f78'],[.56,'#0b1147'],[.68,'#0d0730'],[.80,'#3a1560'],[.88,'#5a2050'],[.93,'#170833'],[1,'#07041f']];
function nenDoc(off,HT){const y0=-off;g.fillStyle=stops(g.createLinearGradient(0,y0,0,y0+HT),MAUTANG);g.fillRect(-W,-H,3*W,3*H);for(let i=0;i<60;i++){const y=y0+(i+.5)*HT/60+40*sin(i*3);if(y>-300&&y<H+300)bongPD(i,i<14?'#0f8f9a':i<28?'#5a4fd0':i<42?'#26308a':'#4a2a78',W*rand(i+5),y,.7+.5*rand(i),i,.5)}for(let i=0;i<300;i++){const z=.5+.5*rand(i),y=y0+rand(i+400)*HT+T*30*z;if(y>-20&&y<H+20)dot(W*rand(i+90),y,3+6*z,alpha(i%3?'#fff4d8':'#ffd9ae',.8))}}

// ==== src/10-mo.js
// ================= MỞ + CHƯƠNG 1 (nửa đầu) =================
KZ.enter({'ba-lan-ruoi':{type:'cut'},'bau-troi':{type:'push',dir:'down',len:.55},'dat-ten':{type:'iris',x:960,y:760,len:.6},'giot-nuoc':{type:'wipe',dir:'left',len:.6},'dom-xanh':{type:'wipe',dir:'left',len:.55},'nua-oxy':{type:'flash',c:'#eafff0',len:.4},'ra-doi':{type:'wipe',dir:'down',len:.5},'cham-chap':{type:'push',dir:'left',len:.5},'bao-tuyet':{type:'zoom',x:480,y:640,len:.7}});
// trái đất cắt nửa, dùng cho nua-oxy
const O2=(x,y,r,a=1)=>{g.save();fade(a);ring(x-r*.42,y,r*.55,'#ffffff',r*.13);ring(x+r*.42,y,r*.55,'#ffffff',r*.13);dot(x-r*.42,y,r*.5,'#ffffff66');dot(x+r*.42,y,r*.5,'#ffffff66');dot(x-r*.6,y-r*.2,r*.12,'#fff');g.restore()};
function co2(x,y,s,r=0,o={}){const {oa=1,tach=0}=o;at(x,y,r,s);for(const d of[-1,1]){g.save();fade(oa);line(d*20,-8,d*(74+tach),-8,'#fff',9);line(d*20,10,d*(74+tach),10,'#fff',9);dot(d*(88+tach),0,46,'#d8345a');dot(d*(88+tach)-5,-6,38,'#ff6a7c');dot(d*(88+tach)-16,-18,10,'#fff');g.restore()}dot(0,0,42,'#1f6b52');dom0(0,0,27);done()}
// người đi thuyền thúng; o.quat 0..1: cầm nón quạt
function thung(x,y,s,o={}){const q=o.quat||0,v=q*.5*sin(T*11);at(x,y,.03*sin(T*1.4),s);folk(1,-10,-6,.9,{pose:'sit',...o,rh:q>0?[78+16*v,-150]:[54,-20],hold(){if(q>0)nonLa(-4,-10,.62,-1.15+v)},hat(){if(q<=0)nonLa(4,-206,.62)}});khoi('M-150-46C-150 70 150 70 150-46Z','#b0713a',()=>{for(let i=0;i<8;i++){line(-160+i*42,-60,-120+i*42,60,'#7a4526',7);line(-120+i*42,-60,-160+i*42,60,'#d99a55',6)}});box(-160,-58,320,22,'#d99a55',11);done()}
KZ.film({
'mau-rac'(s){
  nenNgoc();const q=s.on('mẩu rác',.35,0),gao=s.on('hạt gạo',.9,.35,outCubic),mem=s.hit('mềm'),dinh=s.on('dính',.25,.25),lo=s.on('không ai',.4);
  at(lerp(2700,1330,gao)-40*s.p,lerp(640,560,gao),0);hatGao(0,0,1.35,-.32+.04*sin(s.t));done();tag(1330,250,'hạt gạo',{p:gao>.7?(gao-.7)/.3:0,b:'#d3476a',size:52});
  const kx=lerp(1700,2300,0),qx=seg(s.t,s.at('không ai'),s.d,x=>x);
  if(lo>0)tom(lerp(2250,-400,qx),120,.85,{dir:-1,look:[.9,-.8],t:s.t*1.4});
  // Vụn quay lại lườm
  const lat=q<=0?-1:lerp(-1,1,outBack(q)),X=lerp(900,660,gao),bep=mem>0?.7*exp(-mem*3.2)*abs(cos(mem*13)):0,[rx,ry]=q>0&&q<1?rung(16):[0,0];
  glow(X,560,560,'#fffbd0',.5);at(X+rx,570+ry,.03*sin(s.t*2),abs(lat)<.12?.12:abs(lat),1);
  vun(0,0,2.75*(1+.05*sin(s.t*2)),{mat:q>.5,tam:q<=.5?'binh':lo>.5?'lo':gao>.4?'chan':'luom',look:lo>.5?[qx<.55?-.9+qx*3:.9,-.2]:gao>.3?[1,-.1]:[.1,.2],bep});done();
  if(q<=.5&&s.t<s.at('mẩu rác')+.3)for(let i=0;i<3;i++)curve(780+i*90,420+i*10,820+i*90,470,790+i*96,520,'#f79d84',9);
  // sao tảo dính vào người
  if(dinh>0){const k=elastic(clamp((s.t-s.at('dính')+.1)/.8));taoSao(lerp(X-900,X-262,dinh),690+10*sin(s.t*3),.75*lerp(1.3,1,k),s.t*(1-dinh)*3,2)}
  // khách qua đường ngó lơ
  if(lo>0){caDen(lerp(-420,2350,qx),950,.8,{look:[.9,.6],seed:1});tuyetNho(5,3,60)}
  tienCanh('#0a6f86',{l:[[0,-40,1020,1.5,.5],[6,1950,90,1.3,2.8]]})},
'ba-lan-ruoi'(s){
  const t3=s.at('bị ăn ba lần rưỡi'),an=[t3-.1,t3+.35,t3+.8],nua=s.at('rưỡi'),th=s.at('thải ra'),roi=s.on('rơi xuống',.9,.1,inOut),dy=-roi*H*1.05;
  // cú rơi phía dưới
  if(roi>0){const v=max(0,s.t-s.at('rơi xuống')),cam=v*1500;g.save();g.translate(0,H*(1-roi));bg('#17328c','#1a1460');
    const L=['#22c9b4','#2f8fe0','#7a5fe8','#3a2fa0','#171a5c','#4a1f8a','#b0416a','#ff8a4c'];for(let i=0;i<L.length;i++){const y=i*620-cam*.92;if(y>H||y<-900)continue;dai(y,L[i],{seed:i+2,h:760,amp:46,n:6});for(let j=0;j<5;j++)bongPD(i+j*2,lite(L[i],.18),120+j*430+60*rand(i*7+j),y+240+200*rand(i+j*3),.6,j+i,.7)}
    speedLines({ang:PI/2,n:36,a:.5,sp:3.4,c:'#fff4d8',len:420});vun(960+26*sin(s.t*9),520+20*sin(s.t*5),1.9,{tam:'so',look:[0,1],keo:1.6,r:.12*sin(s.t*8)});
    const m=min(10.9,v*8.4);tag(1530,300,vn(round(m*10)/10,1)+' km',{p:roi,size:92,b:'#1b0b3a',c:'#ffe27a',r:.02});g.restore()}
  if(roi<1){g.save();g.translate(0,dy);g.beginPath();g.rect(0,0,W,H);g.clip();bg('#fff4d8');const P3=[['#0fa7a8','#7ff0c0'],['#5a3fd0','#ff8fc0'],['#d3476a','#ffb04d']];
    split(3,P3.map(([a,b],i)=>cx=>{bg(a);dai(520,alpha(b,.35),{seed:i+3,h:260});rays(cx,620,{c:b,a:.35,n:16,r:1100});const k=s.t-an[i],can=clamp(1-abs(k-.12)/.14),ng=k<0?1:k<.18?1-can*.9:.12+.05*sin(s.t*9),het=k>.12;
      if(i===2){box(cx-500,846,1000,400,'#8a2a52');dai(836,'#a8385a',{seed:4,h:60,amp:10})}
      if(i===0)chanCheo(cx-130,430,.98,{mieng:ng,look:[.6,.8]});else if(i===1)caDen(cx-120,560,1.28,{mieng:ng,seed:1});else{lonBien(cx-150,640,1.12,{di:.4,hup:1,look:[.8,.6]})}
      if(!het){const u=clamp((k+1.6)/1.6),Y0=[585,560,770][i];vun(cx+lerp(330,165,u),lerp(Y0-160,Y0,u),lerp(.9,.72,u),{tam:k>-.5?'so':'lo',look:[-1,0]})}
      if(het)burst(cx+110,570,k-.12,{c:['#fff4d8','#ffd9ae'],r:200,n:14,size:18});
      const p=s.t-th-i*.22+.1;if(p>0){puff(cx-170,860,p,{c:'#fff4d8',r:70,dur:.7});vun(cx-170,860+p*p*900,.62,{form:'vien',tam:'choang'})}
      tag(cx,150,String(i+1),{p:seg(k,.1,.4),size:96,b:'#1b0b3a',c:'#ffe27a',r:(i-1)*.06})}),{p:min(1,.34+s.t*1.5),slant:110});
    const n=s.on('rưỡi',.4,.05,x=>x);if(n>0){at(960,850,-.1,outBack(n));dot(8,12,190,'#0d052466');dot(0,0,190,'#ffe27a');dot(0,0,172,'#c22a4f');vun(-20,0,1.15,{form:'nua',tam:'chan',look:[1,0]});text(116,116,'½',110,{c:'#ffe27a',outline:16});done()}
    g.restore()}},
'bau-troi'(s){
  const thieu=s.on('Thiếu',1.2),k=s.on('khí các',2.4,.1),nong=s.on('nóng hơn',1,.5),Y=610;
  bg(mix('#3fb8ff','#86cfe8',nong),mix('#9fe6ff','#e8f0c8',nong),mix('#fff2b8','#ffe08a',nong));if(nong>0)glow(1500,250,900,'#ffb84a',.5*nong);
  sun(1500,250,lerp(84,112,nong),{halo:lerp(2,2.6,nong)});clouds(5,{y0:70,y1:300,a:.95*(1-k*.45),s:.9});
  hills(Y-40,mix('#4fb98f','#8fbf6a',nong*.6),{amp:60,seed:4,n:6});g.save();g.translate(-60,0);city(Y,{c:'#5a78c8',win:'#fff2b0',n:9,h:300,lit:.5,dx:0});g.restore();
  for(let i=0;i<5;i++)tree(1080+i*70,Y+10,.42+.1*rand(i),{c:mix('#2fbf71','#8fb83f',nong*.6),seed:i});
  // phân tử CO₂: thưa rồi chen kín bầu trời
  for(let i=0;i<54;i++){const co=i%8===0?1:outBack(clamp(k*1.7-rand(i+2)*.7));if(co<=0)continue;const x=(i%9)*214+50+130*(rand(i*3)-.5)+(floor(i/9)%2)*90+16*sin(s.t*1.3+i),y=62+floor(i/9)*92+56*(rand(i*5+1)-.5)+13*cos(s.t*1.6+i*2);phanTu(x,y,.62*co,.5*sin(s.t*.7+i*1.7))}
  box(-20,Y,W+40,H,vgrad(Y,H,'#1fc4b8','#1168b8','#1a2f8a'));for(let i=0;i<4;i++)dai(Y+90+i*110,alpha('#0a1c6a',.14+.05*i),{seed:i+3,h:500,amp:24});matNuoc(Y);
  g.save();g.beginPath();g.rect(0,Y+14,W,H);g.clip();rai(90,9,-90,(i,x,y,z)=>{const a=1-seg(thieu,rand(i)*.6,rand(i)*.6+.4);if(a<=0||y<Y)return;g.save();fade(a);dot(x,y,17*z,'#fff4d8');dot(x+13*z,y+5,12*z,'#ffd9ae');dot(x-11*z,y+7,10*z,'#ffc0b0');g.restore()},{z0:.5});g.restore();
  if(thieu<1){g.save();fade(1-thieu);vun(1240,830+20*sin(s.t),1.55,{tam:thieu>.1?'lo':'vui',look:[.2,-1]});g.restore()}
  if(thieu>.55){g.save();fade((thieu-.55)*2.2);g.setLineDash([18,16]);g.lineDashOffset=-s.t*24;const vien='#d8fff6';for(let i=0;i<16;i++){const x=90+(i*337)%1800,y=720+(i*173)%320;if((abs(x-1240)>240||abs(y-840)>200)&&abs(x-1690)>150)ring(x,y+6*sin(s.t*1.4+i),17+10*rand(i),alpha(vien,.75),5)}g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,q=172+13*cos(a*10);g.lineTo(1240+cos(a)*q,830+20*sin(s.t)+sin(a)*q*.94)}g.closePath();pen(vien,9);g.setLineDash([]);text(1240,832+20*sin(s.t),'?',150,{c:vien});g.restore()}
  thung(560,Y+6+7*sin(s.t*1.6),1.25,{look:[k>.2?.4:.2,-1],mood:nong>.2?1:0,open:nong>.3?.35:0,smile:nong>.2?-.2:.8,quat:nong});
  if(nong>0)for(let i=0;i<4;i++){const u=frac(s.t*.9+i/4);g.save();fade((1-u)*nong);path(`M${640+i*12} ${330+u*90}q-9 16 0 22q9-6 0-22Z`,'#5fc8ff');g.restore()}
  if(k>.1)nhietKe(1690,790,1.25*outBack(clamp(k*2)),.25+.5*nong+.02*sin(s.t*5),{r:.05})},
'dat-ten'(s){
  nenNgoc();const gan=s.on('là Vụn',.45,.35,inOut),roi=s.hit('chuyến đi'),rot=1500*seg(s.t,s.d-.55,s.d)**2,y=roi>.25?210*(1-exp(-(roi-.25)*1.6))+16*sin(roi*9)+rot:0,X=1230;
  glow(X,540,520,'#fffbd0',.45);const hx=lerp(700,X+20,gan),hy=lerp(640,700,gan);
  if(roi>.2)speedLines({ang:PI/2,n:16,a:.35*seg(roi,.2,.5),sp:3});
  vun(X,540+y+8*sin(s.t*2),2.15,{tam:roi>.1?'so':gan>=1?'haha':'binh',look:roi>.1?[0,1]:gan>=1?[-.8,.2]:[-1,0],keo:roi>.2?2:0,bep:gan>=1&&roi<0?.12*sin(s.t*12)*exp(-(s.t-s.at('là Vụn'))*2):0});
  // Đom cầm thẻ
  const S=1.75,DX=560+(roi>.9?110*smooth(seg(roi,.9,2)):0),DY=560+(roi>.7?150*(1-exp(-(roi-.7)*1.6))+rot:0),lx=(hx-150-DX)/S,ly=(hy-DY-20)/S;const tho=roi>.25;
  domBien(DX,DY,S,{look:tho?[.6,1]:[1,.2],open:tho?.8:talk(s.t,.7),smile:tho?-.2:.9,mood:tho?1:0,fly:.2,rh:gan<1?[clamp(lx,20,120),clamp(ly,-30,90)]:tho?[96,-10]:[86,20],lh:tho?[-96,-10]:undefined});
  const Tn=(x,y,r)=>{at(x,y,r);curve(-90,-60,0,-170,90,-60,'#7a2f50',7);box(-124,-62,248,120,'#0d052440',18);box(-130,-70,248,120,'#ffd23a',18);box(-120,-60,228,100,'#fff0a0',12);dot(-100,-44,8,'#7a2f50');dot(88,-44,8,'#7a2f50');text(-6,-8,'VỤN',82,{c:'#7a1f50',w:900});done()};
  if(gan>=1)burst(X,700,s.t-s.at('là Vụn')-.12,{c:['#ffd23a','#ffffff','#ff7fb0'],r:380,n:22});
  if(gan<1)Tn(DX+clamp(lx,20,120)*S+lerp(90,210,gan),hy-10,lerp(-.15,0,gan)+.05*sin(s.t*5));else Tn(X,722+y+8*sin(s.t*2),.06*sin(s.t*4)-min(.5,y*.001));
  tienCanh('#0a6f86',{l:[[2,120,1050,1.1,.2],[0,1900,1010,1.4,.5]]})},
'giot-nuoc'(s){
  const z=s.on('giọt nước',1.1,.2,inOut),v=s.on('thật gần',.9,.2);
  // mặt biển nắng
  const S=1+z*5.2;at(960,560,0,S);g.translate(-960,-560);bg('#ff9f7a','#ffd36a','#fff6b0');sun(420,330,130);rays(420,330,{a:.25,c:'#fff'});clouds(5,{y0:90,y1:300,s:.8,c:'#fff0d8'});hills(600,'#ffb36b',{seed:3,amp:40});
  for(let i=0;i<5;i++){const y=650+i*92,c=['#38d8c4','#1fbfc0','#149fb6','#0f82a6','#0d6794'][i];g.beginPath();g.moveTo(-50,H+200);for(let j=0;j<=26;j++)g.lineTo(-50+j*78,y+22*sin(j*.8+s.t*(1.5+i*.2)+i*2)-18*abs(sin(j*.5+i-s.t*.6)));g.lineTo(W+50,H+200);g.closePath();fill(c);for(let j=0;j<7;j++)box(frac(rand(i*7+j)+s.t*.02)*W,y+34+22*rand(j+i),110*rand(j+2)+30,7,'#ffffff66',4)}
  const by=560-150*(1-z)*0;for(let i=0;i<8;i++){const u=frac(s.t*.55+i/8);dot(960+(i-3.5)*70*(1+u),640-220*sin(u*PI)*(.5+.5*rand(i)),12+10*rand(i+4),'#bffbe8')}
  path('M960 380C1010 470 1080 520 1080 600A120 120 0 0 1 840 600C840 520 910 470 960 380Z','#7ff0d8');path('M960 420C1000 490 1056 540 1056 600A96 96 0 0 1 864 600C864 540 920 490 960 420Z','#c4fff0');oval(918,590,18,40,'#fff',.3);done();
  // chợ trong giọt nước
  if(z>.35){g.save();fade((z-.35)/.3);clip(()=>g.arc(960,560,lerp(60,1300,seg(z,.35,1)),0,TAU),()=>{at(960,560,0,lerp(.7,1.3,z)*lerp(1,1.1,v));g.translate(-960,-560);nenNgoc();
    const hang=(y,n,sp,sc,seed)=>{for(let i=0;i<n;i++){const x=frac(i/n+s.t*sp/W+rand(seed)*.3)*(W+500)-250,yy=y+16*sin(s.t*2+i*2),k=(i*3+seed)%7,c=(i+seed)%5;if(k===0||k===5){if(k===5)trungTia(x,yy,sc*.8,{c,t:s.t});else taoTron(x,yy,sc*.8,{c,mat:{look:[sp>0?.8:-.8,.1],smile:.8,open:talk(s.t+i*1.3,.7)}});if(i%2===0)nonLa(x,yy-112*sc*.8,sc*.95)}else phuDu(k,x,yy,sc*.62,sp>0?.1:-.1,c)}};
    for(let i=0;i<16;i++)bongPD(i,'#4fcfb4',frac(rand(i)+s.t*.02)*2000,180+rand(i+5)*800,.5,i,.6);hang(255,8,70,.72,3);for(let i=0;i<4;i++){const x=250+i*480;maiBat(x,372,330,['#ff5f6d','#ff9d3a','#7a5fe8','#12a58c'][i]);line(x-155,380,x-155,640,'#7a4526',9);line(x+155,380,x+155,640,'#7a4526',9);box(x-170,590,340,46,'#b0713a',10);box(x-170,590,340,14,'#d99a55',7);for(let j=0;j<4;j++)phuDu([1,3,4,0][(i+j)%4],x-112+j*74,566,.2,j,(i+j)%5);taoTron(x,500,.62,{c:(i+2)%5,mat:{look:[sin(s.t*1.5+i),.4],smile:1,open:talk(s.t+i,1)}})}
    hang(740,8,-120,.95,1);hang(900,7,170,1.15,2);done()});g.restore()}},
'tao-silic'(s){
  nenNgoc();const ho=s.on('chiếc hộp',.7,.2,outBack),kinh=s.hit('thủy tinh'),an=s.on('ăn ánh sáng',.5,.25),X=780,Y=590;
  taoChuoi(1500,240,1.05,.25+.03*sin(s.t),1);taoTamGiac(1640,640,1.25,.2*sin(s.t*.8),3);taoSao(330,240,.95,s.t*.2,4);taoThuyen(330,900,1,-.3+.03*sin(s.t),2,{look:[.8,-.5]});
  if(an>0){g.save();fade(an);poly([[X+340,-60],[X+620,-60],[X+70,Y+30],[X-60,Y+30]],vgrad(0,Y,'#fff9b0','#fff6a066'));g.restore();for(let i=0;i<9;i++){const u=frac(s.t*1.1+i/9);dot(lerp(X+470+40*sin(i*3),X+6,u),lerp(-40,Y+36,u),15*(1-u*.5),'#fffbd0')}glow(X,Y,620,'#fff27a',.5*an)}
  taoTron(X,Y,2.75+.08*an*sin(s.t*9),{mo:ho*.92,c:1,mat:{look:an>0?[.7,-.8]:[.2,.1],open:an>0?.55+.35*abs(sin(s.t*8)):0,smile:1,lid:an>.5?.2:0,lidc:'#c4f79a'},r:.03*sin(s.t)});
  if(kinh>-.1&&kinh<1){const u=clamp(kinh/.8);clip(()=>g.arc(X,Y,342,0,TAU),()=>{g.save();g.translate(X-500+u*1000,Y);g.rotate(.5);box(-40,-500,60,1000,'#ffffff99');box(46,-500,18,1000,'#ffffff88');g.restore()});spark(X+250,Y-230,70*sin(u*PI),'#fff',u*2)}
  tag(1390,900,'tảo silic',{p:s.on('tảo si-líc'),size:64,b:'#d3476a'});tienCanh('#0a6f86',{l:[[6,1900,1000,1.4,.4],[3,40,40,1.1,.4]]})},
'dom-xanh'(s){
  nenNgoc();const hut=s.on('hút khí',1.1,.1,inCubic),giu=s.on('giữ lại',.6,.1),nho=s.on('Nhớ đốm xanh',.7,.15,inOut),lai=s.hit('quay lại'),X=960,Y=600;
  camera(lerp(960,X,nho),lerp(540,Y+88,nho),lerp(1,2.1,nho));
  taoChuoi(330,300,.9,.3,4);trungTia(1620,820,.9,{c:0});taoSao(1580,240,.8,s.t*.2,3);
  for(let i=1;i<6;i++){const u=frac(i/6+s.t*.18);co2(lerp(-150,X-250,u)+0,260+i*120+30*sin(s.t+i),.42,s.t+i,{oa:1-u*.3})}
  taoTron(X,Y,2.7,{c:1,mat:{look:hut<1?[-.9,-.4]:[0,.9],open:hut<1?.25+.6*hut:0,smile:.9},r:.02*sin(s.t*1.4)});
  const P0=[-120,250],px=lerp(P0[0],X,hut),py=lerp(P0[1],giu>0?Y+100:Y+34,hut<1?hut:1);
  if(hut<1){const u=s.t/max(.1,s.at('hút khí'));co2(lerp(120,470,clamp(u))*(1-hut)+X*hut,lerp(300,400,clamp(u))*(1-hut)+(Y+40)*hut,lerp(1.15,.5,hut),s.t*.8+hut*5)}
  else{const a=clamp((s.t-s.at('hút khí')-.9)/.5);dom0(X,lerp(Y+40,Y+88,outBack(a)),lerp(20,30,a));const k=giu;if(k>0){const h=s.t-s.at('giữ lại');for(let i=0;i<3;i++)O2(X+230+i*120+30*sin(h*2+i),Y-80-h*150-i*90,46+8*i,clamp(h*3)*(1-seg(h,2,3.4)))}}
  if(nho>0){g.save();fade(nho);g.setLineDash([16,13]);g.lineDashOffset=-s.t*40;ring(X,Y+88,lerp(170,66,outCubic(nho)),'#fff',6);g.setLineDash([]);g.restore()}
  if(lai>0)burst(X,Y+88,lai,{c:[XANH,'#fff'],r:150,n:14,size:9});done();
  tag(1600,520,'CO₂ → carbon',{p:giu*(1-nho*2),size:62,b:'#12604a'});callout(1560,250,1012,494,'carbon',{p:seg(s.t-s.at('Nhớ đốm xanh'),.6,1.3),size:84,b:'#12604a',tc:'#b8ffd0'})},
'nua-oxy'(s){
  bg('#ffe45c','#ffd23a','#ffb43a');rays(960,560,{c:'#fff3a0',a:.5,n:20,sp:.012});const k=s.on('một nửa',.6,.2,outBack),R=330,kk=k*120,oxy=s.on('ô-xy',.4,.3);
  oval(960,1040,820,60,'#e8902a');
  for(const d of[-1,1]){at(960+d*kk,560+12*sin(s.t*1.8+d),d*.05*k);
    // vật mọc quanh nửa cầu
    for(let i=0;i<8;i++){const a=d<0?PI*.56+i*PI*.88/7:-PI*.44+i*PI*.88/7;at(cos(a)*R,sin(a)*R,a+PI/2,max(.01,outBack(seg(s.t,(d<0?1.1:.25)+i*.13,(d<0?1.1:.25)+i*.13+.4,x=>x))));if(d<0)tree(0,14,.52+.16*rand(i),{seed:i,c:['#1f9f5c','#37c070','#8bd94a'][i%3],kind:i%3?'round':'pine'});else phuDu([0,4,6,3,0,5,1,2][i],0,-66,i===7?.36:.55,.3*sin(s.t+i),[1,2,0,3,4,3,1,2][i]);done()}
    clip(()=>{g.beginPath();g.arc(0,0,R,d<0?PI/2:-PI/2,d<0?PI*1.5:PI/2);g.closePath()},()=>{if(d<0){dot(0,0,R,'#2f9f62');dot(-60,-60,R*.9,'#4fc878');for(let i=0;i<14;i++)blob(-60-rand(i)*230,-260+rand(i+9)*520,38,i%2?'#2f9f62':'#8be08a',{seed:i,t:0})}else{dot(0,0,R,'#1478c8');for(let i=0;i<7;i++){g.beginPath();for(let j=0;j<=20;j++)g.lineTo(j*18,-280+i*92+14*sin(j*.8+s.t*2+i));pen(i%2?'#59c8f0':'#2a96e0',26)}}});
    g.beginPath();g.arc(0,0,R,d<0?PI/2:-PI/2,d<0?PI*1.5:PI/2);pen('#ffffff',12);line(0,-R,0,R,'#fff',12);
    eyes(d*150,-30,36,{gap:2.4,look:[-d*.8,0]});mouth(d*150,50,60,{smile:.6,open:oxy*.5+.2*oxy*sin(s.t*5+d)**2,c:'#0d2347'});done();
    if(oxy>0){const h=s.t-s.at('ô-xy')+.3;for(let i=0;i<9;i++){const b=h-i*.22;if(b>0)O2(960+d*(kk+300+b*150+40*sin(b*3+i)),600-b*210-20*i%50,34+14*rand(i),min(1,b*4)*(1-seg(b,1.6,2.4)))}}}
  tag(470,985,'rừng, cây cỏ',{p:s.on('một nửa'),size:56,b:'#1f7f4c'});tag(1450,985,'sinh vật biển',{p:s.on('một nửa',.5,-.15),size:56,b:'#1458a8'})},
'tao-chet'(s){
  const k=s.on('ngắn lắm',.8),q=s.hit('vài ngày'),ch=seg(s.t,s.at('vài ngày')+.1,s.d,inCubic),nd=q>-.1&&q<1.6?.5-.5*cos(clamp((q+.1)/1.6)*TAU*3):0;
  nenNgoc({dem:max(nd*.85,ch*.35)});for(let i=0;i<3;i++){const u=clamp((q+.1)/1.6)*3-i;if(u>0&&u<1)sun(lerp(200,1720,u),230-150*sin(u*PI),58)}
  [[1,360,430,.95,2],[0,1560,400,1,3],[0,1330,800,.72,0]].forEach(([kd,x,y,sc,c],i)=>{const o={look:[x<960?.9:-.9,lerp(.1,.9,ch)],smile:lerp(.7,-.6,k),mood:k};kd?taoThuyen(x,y+8*sin(s.t+i),sc,-.1,c,o):taoTron(x,y+10*sin(s.t+i),sc,{c,mat:o})});
  const X=900,Y=520+ch*640,mau=[mix('#8df06a','#c9c08a',k),mix('#2a9d5c','#7a7a6a',k),mix('#efffc0','#f0ead0',k)];
  taoTron(X+20*sin(s.t*2)*(1-ch),Y,2.2,{mau,xanh:1,r:.05*sin(s.t*1.2)+ch*.9,nut:k,mat:{shut:k>.7?1:undefined,lid:k*.6,lidc:mau[2],smile:lerp(.8,-.4,k),look:[0,.6]}});
  for(let i=0;i<6;i++){const u=s.t-s.at('ngắn lắm')-i*.18;if(u>0)poly([[0,0],[26,8],[12,30]].map(([a,b])=>[X-180+i*72+a+cos(u*4)*8,Y+190*(1-ch)+u*u*170+b]),'#ffffffcc')}tienCanh('#0a5f86',{l:[[2,1880,1010,1.1,.3],[6,20,980,1.4,.4]]})},
});

// ==== src/20-roi.js
// ================= CHƯƠNG 1 (nửa sau): Vụn ra đời, rơi, bị ăn lần một =================
KZ.enter({'vet-mui':{type:'fade',c:'#063a52',len:.4},'phong':{type:'push',dir:'left',len:.4},'trong-ruot':{type:'fade',c:'#1a0418',len:.35},'chin-phan-muoi':{type:'wipe',dir:'up',len:.5}});
function xeDua(x,y,s,o={}){const {t=T,no=0}=o;at(x,y,0,s);softShadow(0,66,300,20,.4);path('M-250-20L-262-96L-200-96L-190-20Z','#b01238');box(-284,-112,104,20,'#ff2f4e',6);path('M-250 34C-262-10-200-36-120-40L-40-86C0-100 40-96 60-60L110-34C190-26 260 6 320 30L320 44H-250Z','#ff2f4e');path('M-250 34C-150 10 100 20 320 34V44H-250Z','#b01238');path('M-60-44L-20-74H26L44-44Z','#1b0b3a');box(270,34,100,14,'#ff6a7c',6);dot(4,-86,34,'#ffd23a');box(-2,-98,38,20,'#1b0b3a',9);if(s>.62)text(22,-14,'1',50,{c:'#fff',w:900});for(const X of[-170,210]){dot(X,34,56,'#1b0b3a');dot(X,34,44,'#3a2a66');dot(X,34,20,'#ffd23a');for(let i=0;i<5;i++)line(X,34,X+cos(i*TAU/5+t*no)*40,34+sin(i*TAU/5+t*no)*40,'#1b0b3a',5)}done()}
const nha=(x,y,w,h,c,i)=>{box(x,y-h,w,h,c,6);box(x+w*.8,y-h,w*.2,h,dark(c,.2));box(x+w*.12,y-h+34,w*.22,60,'#ffe9b0',6);box(x+w*.45,y-h+34,w*.22,60,'#ffe9b0',6);if(h>330){box(x+w*.12,y-h+130,w*.22,60,'#7ad8e8',6);box(x+w*.45,y-h+130,w*.22,60,'#ffe9b0',6)}maiBat(x+w*.4,y-140,w*.76,['#ff5f6d','#ff9d3a','#12a58c','#7a5fe8'][i%4]);box(x+w*.1,y-76,w*.26,76,dark(c,.4),6);box(x+w*.45,y-76,w*.3,50,'#fff4d8',6)};
KZ.film({
'ra-doi'(s){
  nenNgoc({v:30});dim(.12,'#043a5a');const X=960,Y=560,d=s.on('dính vào nhau',.9,.35,outCubic),v=s.on('vỏ cũ',.7,.3,outBack),b=s.on('hạt bụi',.6,.25,outBack),n=s.on('chất nhầy',1.1,.2),r=s.hit('ra đời'),R=clamp((r+.1)/.55);
  rays(X,Y,{c:'#fffbd0',a:.22+.2*R,n:18,r:1200});glow(X,Y,560,'#fffbd0',.35+.3*R);
  if(R<1){camera(X,Y,1.45+.06*sin(s.t*3)+.12*max(0,1-abs(s.hit('vỏ cũ')-.5)*2)+.12*max(0,1-abs(s.hit('hạt bụi')-.5)*2));const q=1-R;const xac=['#c9c08a','#7a7a6a','#f0ead0'];
    const M=[[-1,-.4,-104,-40,0],[1,-.7,96,-66,1],[-.7,.9,-46,86,2],[.9,.7,92,74,3]];
    M.forEach(([a,c,ex,ey,i])=>{const k=clamp(d*1.5-i*.16),x=lerp(X+a*860+40*sin(s.t+i),X+ex,k),y=lerp(Y+c*440+30*cos(s.t+i),Y+ey,k)-0;if(i<2)taoTron(x,y,1.15*q+.2,{mau:xac,r:s.t*(1-k)+i,nut:1,xanh:i===0?1:0,mat:{shut:1,smile:-.3}});else{at(x,y,s.t*(1-k)+i,q);i===2?taoThuyen(0,0,.85,0,1):taoTamGiac(0,0,.9,0,3);done()}});
    if(d>=1)for(let i=0;i<3;i++)shock(X,Y,s.t-s.at('dính vào nhau')-.55-i*.1,{r:300,c:'#fff',w:14});
    if(v>0){at(lerp(1980,X-150,v),lerp(140,Y+100,v),lerp(3,.4,v),2.2*q);khoi('M-34 6C-30-34 26-38 36-4C24 6 6 12-4 26C-16 20-26 14-34 6Z','#ff8a4c',()=>oval(10,14,40,16,'#d9543f'));path('M-24-6Q-2-22 24-10','#ffd2a0',5);for(let i=0;i<4;i++)curve(-20+i*14,14,-26+i*16,30,-34+i*20,40,'#ff8a4c',4);done()}
    for(let i=0;i<4;i++)if(b>0){const k=clamp(b*1.4-i*.13);at(lerp(200+i*300,X+[150,-30,60,170][i],k),lerp(-120,Y+[20,-150,140,-20][i],k),i+s.t*(1-k)*3,q*1.5);poly([[-16,-10],[4,-20],[20,-4],[10,16],[-12,14]],['#8a5bd6','#d9822b'][i%2]);poly([[-16,-10],[4,-20],[8,-2],[-6,4]],['#c3a0ff','#ffc06a'][i%2]);done()}
    if(n>0){for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=70*n;i++){const a=i/70*TAU*1.5+j*2.1+s.t*.8,q2=220+36*sin(a*3+j+s.t*2)-j*22;g.lineTo(X+cos(a)*q2,Y+sin(a)*q2*.86)}pen(['#ff9fc8','#ffd0e4','#ff7fb0'][j],[34,18,9][j]*(1-R*.6))}}done()}
  if(R>0){const k=elastic(R);vun(X,Y,2.5*k,{tam:r<.75?'choang':'haha',r:(1-R)*2});burst(X,Y,r,{r:640,n:40,size:26,c:['#ffffff','#ffd23a','#ff9fc8',XANH]});shock(X,Y,r,{r:900})}
  tienCanh('#0a5f86',{l:[[6,60,980,1.5,.5],[2,1860,1010,1.2,.2]]})},
'tuyet-bien'(s){
  bg('#ff7f8a','#ffa27a','#ffd08a');for(let i=0;i<9;i++)dai(120+i*120,i%2?'#ff8f8255':'#ffc07a55',{seed:i,h:70,amp:30});for(let i=0;i<14;i++)spark(90+rand(i)*1740,60+rand(i+7)*620,14+16*nhip(s.t,.7,i),'#fff4d8',s.t*.2);
  box(-20,850,W+40,260,'#8a2f6a');box(-20,850,W+40,20,'#c2508a');softShadow(960,880,420,40,.5);
  const f=s.on('cho tới khi',.75,.15,inOut),c=cos(f*PI),sau=f>.5,X=960,Y=430;
  // đế và quả cầu xoay lưng
  path('M650 868C660 780 720 740 770 730H1150C1200 740 1260 780 1270 868Z','#5a1f6e');path('M690 848C700 790 740 762 790 756H1130C1180 762 1220 790 1230 848Z','#7a3a9a');
  at(X,Y,0,abs(c)<.03?.03:abs(c),1);dot(0,0,366,'#ffffff55');
  clip(()=>g.arc(0,0,350,0,TAU),()=>{if(!sau){box(-400,-400,800,800,vgrad(-350,350,'#1a6fd0','#2fc6d8','#b6fff0'));for(let i=0;i<60;i++){const u=frac(rand(i)+s.t*(.05+.08*rand(i+3))),x=-340+rand(i+9)*680+20*sin(s.t+i),y=-360+u*720;dot(x,y,5+9*rand(i+4),i%3?'#fff':'#fff0c8');if(i%9===0)spark(x,y,20*nhip(s.t,1.5,i),'#fff')}oval(0,350,360,90,'#fff4d8');vun(0,30,1.75,{tam:'khoai',look:[.6,-.4],r:.12*sin(s.t*1.6)});
      }else{box(-400,-400,800,800,'#f7ecd0');box(-400,-400,800,120,'#e8d3a8');for(let i=0;i<3;i++){const p=seg(s.t,s.at('bảng thành phần')-.35+i*.32,s.at('bảng thành phần')+i*.32,x=>x);if(p<=0)continue;const y=-190+i*175;at(-190,y,0,outBack(p));if(i===0)taoTron(0,0,.55,{mau:['#c9c08a','#7a7a6a','#f0ead0'],nut:1,mat:{shut:1,smile:-.3}});else if(i===1){path('M-60-30C-20-70 40-60 56-20C74 10 60 40 66 64C50 78 44 40 30 34C20 60 10 70 0 66C-6 40-20 30-34 44C-40 80-60 78-58 50C-80 20-80-10-60-30Z','#ff9fc8');oval(-20,-24,24,9,'#fff',-.4)}else{at(0,0,.5);box(-62,-26,124,52,'#a8683a',26);box(-52,-20,96,16,'#d99a62',8);for(let j=0;j<3;j++)curve(-34+j*32,-26,-26+j*32,0,-34+j*32,26,'#7a4526',5);done()}done();text(72,y,['xác tảo','chất nhầy','phân'][i],72,{c:'#5a1f4a',w:900,align:'center',max:330});if(i<2)line(-270,y+88,270,y+88,'#d9c090',5)}}});
  ring(0,0,352,'#ffffff',12);if(!sau){ring(0,0,318,'#ffffffaa',16,3.4,4.3);dot(-120,-296,14,'#fff')}done();
  if(s.hit('bảng thành phần')>.9){const k=seg(s.hit('bảng thành phần'),.9,1.3);vun(lerp(960,1420,outBack(k)),690,1.15*k+.01,{tam:'luom',look:[-1,-.2],r:.15})}
  const e=s.hit('tuyết biển');tag(960,960,'TUYẾT BIỂN',{p:s.on('tuyết biển'),size:78,b:'#5a1f6e',c:'#ffe9b0',r:0})},
'cham-chap'(s){
  const d1=s.at('Mỗi ngày'),u=clamp((s.t-d1+.2)/(s.d-d1)),k=s.on('quãng đường',.6,.35,outCubic),mid=lerp(W+200,980,k);
  // trái: Vụn rơi, ngày đêm trôi
  const day=s.t*.33,dem=clamp(.5-.9*cos(day*TAU));nenNgoc({v:26,dem:dem*.75});const wl=170;box(0,-10,W,wl+10,vgrad(0,wl,mix('#bff0ff','#141a5a',dem),mix('#fff2c0','#5a4ab0',dem)));for(let i=0;i<2;i++){const a=frac(day+i*.5)*2;if(a<1){const x=lerp(80,lerp(1840,900,k),a),y=170-140*sin(a*PI);i?sun(x,y,48):moon(x,y,44)}}g.beginPath();g.moveTo(-20,wl+8);for(let i=0;i<=40;i++)g.lineTo(i*50,wl+9*sin(i*.8+s.t*2));g.lineTo(W+20,wl+50);g.lineTo(-20,wl+50);g.closePath();fill(mix('#8ff5d8','#4a6ad0',dem));
  const VX=lerp(960,470,k),VY=lerp(330,640,s.p);for(let i=0;i<9;i++){const y=240+i*96;line(VX-330,y,VX-(i%2?290:268),y,'#ffffffcc',7)}line(VX-330,240,VX-330,1010,'#ffffffcc',7);arrow(VX-240,240+20,VX-240,VY+30,'#ffe27a',14,1);
  tuyetNho(14,8,30);vun(VX,VY,1.75,{tam:s.t<d1?'vui':'chan',look:k>.5?[1,-.1]:[0,.8],keo:.5});
  // phải: đi bộ
  if(k>0){clip(()=>poly2([[mid,-10],[W+40,-10],[W+40,H+10],[mid-150,H+10]]),()=>{bg('#ff9a6a','#ffc87a','#ffe9b0');sun(1660,190,70);clouds(3,{y0:120,y1:260,s:.7,c:'#fff0d8'});const w=s.t*1.7,di=320*s.t;for(let i=-1;i<9;i++){const x=1000+i*290-frac(di*.9/290)*290,j=i+floor(di*.9/290);nha(x,840,262,300+130*rand(j),['#7a5fe8','#12a58c','#ff7f6a','#2f8fe0','#d3476a'][((j%5)+5)%5],((j%4)+4)%4)}
      box(700,840,1300,260,'#5a3a7a');box(700,840,1300,22,'#e8b48a');for(let i=0;i<8;i++)box(900+i*220-frac(di*1.1/220)*220,960,120,14,'#ffe9b0',6);folk(2,1440,930,1.95,{pose:'walk',t:s.t,sp:1.5,look:[.8,-.2],open:.3+.3*sin(s.t*5)})});
    g.beginPath();g.moveTo(mid,-10);g.lineTo(mid-150,H+10);pen('#ffffff',16)}
  tag(VX+290,290,'1 ngày',{p:s.on('Mỗi ngày'),size:66,b:'#12604a'});tag(VX+10,985,'100 m',{p:s.on('một trăm mét'),size:80,b:'#1b0b3a',c:'#ffe27a'});tag(1225,330,'hơn 1 phút',{p:s.on('hơn một phút',.5,.25),size:66,b:'#d3476a'})},
'bao-tuyet'(s){
  const k=s.on('Khắp đại dương',2.2,.4,inOut),dem=s.on('ngày đêm',1,.5),z=lerp(1.7,1,k);
  nenNgoc({v:70,dem});camera(960,lerp(700,540,k),z);
  const wl=130;box(-400,-500,W+800,630,vgrad(-200,wl,mix('#8fe0ff','#0e1450',dem),mix('#fff2c0','#4a3aa0',dem)));if(dem>.3){g.save();fade((dem-.3)*1.4);for(let i=0;i<40;i++)dot(rand(i)*W,rand(i+3)*110,2+3*rand(i+8),'#fff');moon(1500,64,40);g.restore()}if(dem<.8)sun(420,lerp(50,170,dem),52);
  g.beginPath();g.moveTo(-400,wl+60);for(let i=-6;i<=44;i++)g.lineTo(i*50,wl+10*sin(i*.8+s.t*2));g.lineTo(W+400,wl+60);g.closePath();fill(mix('#9ff7dc','#5a78e0',dem));
  g.save();g.beginPath();g.rect(-400,wl+20,W+800,1500);g.clip();
  tuyetNho(80,21,150,{r:9,a:.65,m:380});at(lerp(2150,300,s.p),430+30*sin(s.t),0,-1,1);rua(0,0,1.15,{tuyet:1});done();
  tuyetNho(60,51,230,{r:19,m:380});
  const B=[[360,300,.7,'binh',1],[1520,520,.85,'vui',2],[620,820,.8,'ngu',3],[1300,900,.65,'khoai',4]];B.forEach(([x,y,sc,tm,i])=>vun(x+30*sin(s.t+i),y+(s.t*36)%400-60,sc,{tam:tm,r:.2*sin(s.t+i),manh:0,core:0}));
  vun(960+20*sin(s.t*1.3),600,1.5,{tam:k>.4?'haha':'binh',look:[.9*sin(s.t*1.4),.1],keo:.6});tuyetNho(16,91,340,{r:44,a:.95,m:380,z0:.7});g.restore();done()},
'vet-mui'(s){
  bg('#c8e88a','#3fbf9a','#0f8a9a','#0a4f7a');dai(300,'#ffffff1c',{seed:3,h:180});dai(640,'#06406a66',{seed:7,h:500,amp:80});rai(8,33,-30,(i,x,y,z,r)=>bongPD(i,'#128a94',x,y,.6*z+.2,r,.5));lightShafts({a:.14,c:'#fffcc0'});
  const mui=s.on('vừa rơi',1.6,.1),ke=s.on('kẻ đang',1.1,.45,outCubic),lt=s.on('lần theo',1.2,.2),X=520,Y=lerp(560,760,s.p);
  const F=u=>[X+u*930+46*sin(u*7-s.t*2.2)*u,Y-30-u*560-60*sin(u*5+s.t*1.6)*u];
  // bóng kẻ rình
  if(mui>0){for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=40*mui;i++){const p=F(i/40);i?g.lineTo(p[0],p[1]+j*16-16):g.moveTo(p[0],p[1]+j*16-16)}pen(alpha('#ffe45c',[.35,.75,.35][j]),[70,20,40][j])}for(let i=0;i<16;i++){const u=frac(i/16+s.t*.1);if(u<mui){const p=F(u);dot(p[0]+20*sin(i*3),p[1]+24*cos(i*5),12*(1-u*.5),'#fff6b0')}}}
  if(ke>0){g.save();fade(.35+.65*ke);const cx=lerp(2500,1640,ke)-190*lt,cy=lerp(-60,280,ke)+90*lt;chanCheo(cx,cy,1.32,{dir:-1,r:-.36,mau:['#1a5a78','#0f3f60','#3f8fa0','#0a2c4a'],look:[.7,.6],mieng:.3+.3*lt,ruot(){}});g.restore();if(ke>.6)glow(cx-300,cy+60,150,'#ff2f4e',.5*(ke-.6)*2.5)}
  tuyetNho(12,5,50);vun(X,Y,2,{tam:lt>.2?'so':ke>.35?'lo':'vui',look:ke>.35?[1,-1]:[0,.6],keo:.8,r:lt>.2?.03*sin(s.t*40):0});
  tag(1120,880,'vệt mùi',{p:seg(s.hit('vệt mùi'),0,.4),size:62,b:'#8a5a12'});tienCanh('#073a5c',{l:[[5,40,1040,1.4,.2],[2,1840,1010,1.4,.1]]})},
'chan-cheo'(s){
  nenNgoc({v:20});const z=s.on('giáp xác chân chèo',1.1,.5,inOut),q=s.on('quái vật',.5,.2),d=s.on('đông nhất',1.3,.5);
  const vv=s.on('với Vụn',.8,.2,inOut)*(1-d),kk=lerp(lerp(1,1.5,vv),.6,d);camera(lerp(960,1330,vv),lerp(540,640,vv),kk);
  for(let i=0;i<30;i++){const k=clamp(d*2.4-(i%10)*.1);if(k>0){const x=-700+(i%6)*640+(floor(i/6)%2)*300,y=-330+floor(i/6)*430;if(abs(x-900)<760&&abs(y-520)<330)continue;dan('ccb'+i%3,1100,lerp(x+(i%2?2600:-2600),x+40*sin(s.t+i),outCubic(k)),y+20*sin(s.t*2+i),.62+.14*rand(i+4),.2*sin(i),1,()=>chanCheo(60,40,.72,{mau:[['#ffb04d','#e8703a','#fff0a0','#8f3a23'],['#5fd0c0','#1f8a9a','#d8fff0','#0f5068'],['#d98bff','#7a3fc0','#f6dcff','#3d1466']][i%3],t:1}))}}
  const S=lerp(3.1,1.42,z)*(1+.03*q*sin(s.t*30)*exp(-max(0,s.hit('quái vật'))*3));
  chanCheo(lerp(960-250*3.1,900,z),lerp(540+50*3.1,520,z),S,{look:[lerp(.2,.8,z),.8],mieng:.25+.6*q,mood:q>.4&&d<.3?-1:0,dir:1,r:.12*vv});
  const mm=s.on('một hai mi-li-mét',.6,.3)*(1-vv)*(1-d);if(mm>0)ruler(150,900,1400,'1–2 mm',{p:mm,size:78,up:false,c:'#fff'});
  if(z>.6)vun(1700,lerp(1200,800,outBack((z-.6)/.4)),.62,{tam:'so',look:[-1,-.6],r:.04*sin(s.t*38)});done()},
'phong'(s){
  const g0=s.hit('Lúc giật mình'),v=s.hit('phóng nhanh'),x5=s.on('Xe đua',.5,.2),di=v>0?v*2600:0,cam=v>0?min(1,v*3):0;
  if(v>.22&&x5<=0){                                       // máy lao theo
    const q=v-.22,vao=outCubic(q/.45),ph=q*5200,sh=shake(7);bg('#0f9fb0','#0b6fa0','#0a3f7c');for(let i=0;i<10;i++){const x=2300-((rand(i)*2600+ph*.35)%2900);oval(x,150+rand(i+4)*240,330,16,'#5ff0d055')}
    for(let i=0;i<9;i++){const x=2300-((i*330+ph*.7)%2970);at(x,330,0,1.9,.9);dot(0,0,60,['#ffd84d','#8df06a','#5ff0e0','#ff9d6b','#c69bff'][i%5]);done();oval(x+90,330,150,12,'#ffffff66')}box(0,385,W,34,'#ffe9b0');box(0,419,W,18,'#c99a5a');box(0,437,W,700,'#154f80');box(0,860,W,300,'#12406e');for(let i=0;i<6;i++){const x=2400-((i*480+ph*1.5)%2880);box(x-260,850,330,16,'#ffffffaa',8)}
    for(let i=0;i<30;i++){const x=2500-((rand(i)*3000+ph*(1.4+rand(i+3)))%3400);box(x-420,450+rand(i+7)*580,420,5+6*rand(i),i%3?'#bffbffaa':'#ffe45ccc',4)}
    // xe đua tụt lại, nhỏ dần
    const xx=lerp(560,250,smooth(q/1.4)),xs=lerp(1.1,.42,smooth(q/1.4));xeDua(xx,lerp(944,930,smooth(q/1.4)),xs,{no:9});if(q>.8)text(xx+90*xs,930-150*xs-40,'?!',74,{c:'#ffe27a'});
    // vệt thân: đếm từng lần chiều dài
    const X=lerp(700,1080,vao)+sh[0],Y=610+sh[1];for(let i=5;i>0;i--){g.save();fade(.34*(1-i/6)*vao);chanCheo(X-i*230,Y,.86,{chan:7,mieng:.1,look:[.8,0],gap:1,t:s.t-i*.02});g.restore()}for(let i=0;i<9;i++)box(X-1500,Y-120+i*30,1130,10,i%2?'#ffe45c':'#ffffffaa',5);
    glow(X,Y,460,'#ffe45c',.35);chanCheo(X,Y,1.02,{gap:1,chan:7,mieng:.12,look:[.8,-.1],r:-.05+.02*sin(s.t*40)});path(`M${X+430} ${Y-150}Q${X+560} ${Y} ${X+430} ${Y+150}`,'#ffffffcc',14);path(`M${X+470} ${Y-190}Q${X+640} ${Y} ${X+470} ${Y+190}`,'#ffffff66',9);
    tag(1330,210,'vài trăm lần/giây',{p:s.on('vài trăm lần',.5),size:104,b:'#d3476a'});return}
  const gx=x5>0?seg(s.t,s.at('Xe đua'),s.d,x=>clamp(x)):0;camera(lerp(x5>0?960:lerp(700,820,clamp(s.t)),1010,gx),lerp(x5>0?540:620,700,gx),x5>0?lerp(1,1.24,gx):1.22);
  bg('#0f9fb0','#0c7fa6','#0a5c94');dai(120,'#5ff0d044',{seed:2,h:120});for(let i=0;i<12;i++)bongPD(i,'#2fc0b8',frac(rand(i)-di*.0004*cam*(1-x5))*2300-190,90+rand(i+4)*250,.55,i,.5);
  // khán đài sinh vật phù du
  for(let i=0;i<13;i++){const x=80+i*150;taoTron(x,372+10*abs(sin(s.t*6+i)),.42,{c:i%5,mat:{look:[g0>0&&v<0?0:.8,.4],open:v>0?.6:.1,smile:1}})}box(-20,420,W+40,30,'#ffe9b0');box(-20,450,W+40,18,'#c99a5a');
  for(let j=0;j<2;j++){box(-20,468+j*300,W+40,300,j?'#12406e':'#154f80');for(let i=0;i<9;i++)box(i*240-(j?0:0)-40,468+j*300+288,130,12,'#ffffff88',6)}for(let i=0;i<10;i++)for(let j=0;j<20;j++)if((i+j)%2===0&&i<3)box(330+i*30,468+j*30,30,30,'#ffffff');
  // làn 1: chân chèo ; làn 2: xe
  const cx=v<0?560:560+di*2.4;
  if(v>0){for(let i=0;i<7;i++){const y=520+i*32;box(max(-10,cx-2600-i*70),y,min(cx-380,2600),9*(1-seg(v,.5,1.8)),'#ffe45c',4)}speedLines({n:26,a:.5*(1-seg(v,.8,2.2)),sp:4,c:'#bffbff'})}
  const giat=g0>0&&g0<.5?-40*sin(clamp(g0*2)*PI):0;if(cx<2900)chanCheo(cx,618+giat,.68,{gap:g0>0?outBack(clamp(g0/.35)):0,chan:v>0?6:1.2,mieng:.1,look:[.8,0]});
  if(g0>0&&v<.1)tag(930,560,'!',{p:g0*3,size:110,b:'#ff2f4e'});
  if(v>0&&x5<=0)for(const q of[.95,1.95,2.95]){const u=(v-q)/.42;if(u>0&&u<1.7){const x=lerp(-500,2500,u);for(let i=0;i<7;i++)box(x-1500-i*60,520+i*32,1300,9*(1-clamp(u-.7)),'#ffe45c',4);chanCheo(x,618,.66,{chan:6,mieng:.1,look:[.8,.6]})}}
  if(x5>0)chanCheo(lerp(2500,1560,outBack(x5)),618+8*sin(s.t*3),.66,{dir:-1,look:[.7,.8],gap:0,mieng:.1});
  const xx=x5>0?lerp(420,1180,gx):560+(v>0?v*300:0);xeDua(xx,944,1.12,{no:v>0?9:0});if(v>0)for(let i=0;i<5;i++)puff(xx-330-i*20,990,frac(s.t*1.4+i/5),{c:'#d8e8ff',r:60,dur:1,seed:i,n:5});if(x5>0)for(let i=0;i<4;i++){const u=frac(s.t*1.6+i/4);dot(xx+40+30*u,800-70*u,10*(1-u),'#9fe6ff')}
  tag(800,615,'khoảng 20 lần/giây',{p:s.on('chừng hai mươi',.5,.2),size:74,b:'#1b0b3a'});done()},
'bi-an-mot'(s){
  nenNgoc({v:20});const an=s.hit('bị ăn'),k=clamp((an+.35)/.4),dong=clamp((an+.05)/.28),X=960,Y=540;
  const cg=s.on('không có chân',.3,.3);if(cg>0&&an<-.2)speedLines({a:.18,n:14});
  const run=cg>0?26*sin(s.t*24)*(1-k):0;vun(X+run,Y+(cg>0?-abs(sin(s.t*24))*20:0),2.6,{tam:k>0?'so':cg>0&&s.hit('không có chân')>.55?'chan':'so',look:cg>0&&k<=0?[0,1]:[0,-.6],keo:0});
  if(cg>0&&k<.5)for(const d of[-1,1])for(let i=0;i<3;i++)curve(X+d*(90+i*30),Y+300+i*16,X+d*(120+i*30),Y+330+10*sin(s.t*24+i),X+d*(160+i*36),Y+310+i*14,'#ffffffcc',10);
  // hàm chổi khép
  if(k>0){for(const d of[-1,1])for(let i=0;i<7;i++){const x=X+d*lerp(1500,60+i*22,outCubic(k)),y=-60+i*200;at(x,y,0,d,1);khoi('M0-40C200-70 700-60 1100-20V200C700 170 240 150 0 90C-60 60-60-10 0-40Z',i%2?'#8f2358':'#e2476b',()=>oval(500,140,700,60,'#5a0f3e'));for(let j=0;j<9;j++)curve(20+j*60,70,-20+j*60,130,-60+j*60,170,'#ffd07a',9);done()}}
  if(dong>0){dim(dong,'#22041c');if(dong>=1){const h=an-.25;glow(960,790,300,'#5dffa0',.5*clamp(h/.1+1));dom0(960,790,20);rai(18,7,0,(i,x,y,z)=>dot(x,y,3*z,'#ff9fb855'));const m=seg(h,.25,.45);if(m>0){dom0(960,790,40*m);const o={look:[.7*sin(s.t*2.2),h>.9?-.9:0],mood:1,shut:h<.5?1-m:undefined};eyes(960,540,118,{gap:2.7,...o,bc:'#ffd9ae'})}
    const n=s.hit('thứ nhất');if(n>-.1){const q=clamp((n+.1)/.25);line(1480,300,lerp(1480,1455,q),lerp(300,620,q),'#fff4d8',36);if(q>=1)text(1670,460,'lần 1',104,{c:'#ffd23a',max:300})}}}},
'trong-ruot'(s){
  const bop=s.hit('bóp'),vat=s.hit('vắt'),goi=s.on('gói lại',.7,.2),ep=s.on('ép thành',.7,.2);bg('#ff9a5a','#ff6f6a','#d9406e');
  for(let i=0;i<9;i++)oval(frac(i/9-s.t*.03)*2300-190,540,60,700,i%2?'#ff855f':'#ffb06a88');
  // vách ruột nhu động
  const wall=(d,c,o,a)=>{g.beginPath();g.moveTo(-60,540+d*700);for(let i=0;i<=48;i++){const x=-60+i*43,w=pow(nhip(1,0,x*.0058-s.t*2.1),2);g.lineTo(x,540+d*(o-w*a))}g.lineTo(W+60,540+d*700);g.closePath();fill(c)};
  for(const d of[-1,1]){wall(d,'#c22f66',430,90);wall(d,'#8f1f56',480,90);wall(d,'#6a1448',530,80)}for(let i=0;i<16;i++)for(const d of[-1,1]){const x=60+i*124,w=pow(nhip(1,0,x*.0058-s.t*2.1),2);dot(x,540+d*(470-w*90),24,'#ff7f8a');dot(x-6,540+d*(470-w*90)-7,8,'#ffd0c0')}
  const X=lerp(420,1250,s.p),Y=540+20*sin(s.t*2);const sq=max(bop>0?exp(-bop*2.5)*abs(sin(bop*9)):0,vat>0?exp(-vat*2.5)*abs(sin(vat*9)):0);
  for(let i=0;i<7;i++){const x=X+[-420,-300,310,430,560,-560,680][i],y=Y+[-120,110,130,-90,60,-30,-140][i]*(1-goi*.5);if(goi<.95){g.save();fade(1-goi);phuDu(i,lerp(x,X,goi),lerp(y,Y,goi),.42*(1-.5*goi),s.t+i,i%5);g.restore()}}
  // giọt dinh dưỡng bay vào vách
  if(vat>0)for(let i=0;i<22;i++){const u=vat*.9-i*.09;if(u>0&&u<1){const d=i%2?1:-1,a=X+(rand(i)-.5)*300;dot(lerp(X,a,u),lerp(Y,540+d*400,outCubic(u)),20*(1-u*.4),['#ffe45c','#fff4d8','#b8ff8a'][i%3])}}
  const sx=1-.32*sq,sy=1+.2*sq;at(X,Y,.05*sin(s.t*8),sx,sy);if(ep<.5)vun(0,0,lerp(2.1,1.7,goi),{tam:bop>0?'choang':'lo',look:[1,0],bep:goi*.4,manh:goi<.5});else vun(0,0,2.05*elastic((ep-.4)/.6),{form:'vien',tam:'chan'});
  if(goi>0&&ep<.9)for(let j=0;j<6;j++){const u=clamp(goi*6-j);if(u<=0)continue;const y=-130+j*52,w=sqrt(max(0,1-(y/190)**2))*205;g.save();fade(.92-ep);g.beginPath();g.moveTo(-w,y-16);g.quadraticCurveTo(-w+w*u,y+50,-w+2*w*u,y-16+(1-u)*40);pen('#ffe9f3',36);g.beginPath();g.moveTo(-w,y-8);g.quadraticCurveTo(-w+w*u,y+58,-w+2*w*u,y-8+(1-u)*40);pen('#ffb8d4',9);g.restore()}done();burst(X,Y,s.hit('thành một viên')-.1,{r:420,n:18,c:['#fff4d8','#ffb04d']});vignette(.4,'#4a0f3a')},
'vien-dan'(s){
  nenNgoc({v:60});const th=s.hit('thải ra'),bt=s.on('bông tuyết',.5,.3),vd=s.hit('viên đạn'),ro=s.hit('lại rơi');
  const cy=th>1?lerp(290,-560,seg(th,1,2.2,inCubic)):290;chanCheo(960+(th>0&&th<.4?-30*sin(th*8):0),cy,1.12,{dir:-1,look:[th>0?-.4:.5,.7],chan:1.4,mieng:.1,t:s.t+(th>0?0:0)});
  if(th>0){const px=1560,ph=clamp(th/1.2),x=lerp(1530,960,seg(th,.9,1.8)),y=lerp(300,540,outBack(clamp(th/.7)));if(th<1.2)puff(1540,320,th,{c:'#ffe9c8',r:120});
    if(bt>0){const fy=lerp(-200,430,bt)-(vd>0?vd*vd*42:0);vun(470,fy,1.45,{tam:'khoai',r:.25*sin(s.t*1.3),look:[.8,.2],mat:1});tag(470,fy+280,'lúc vào',{size:60,b:'#12604a'})}
    if(vd>-.3){speedLines({ang:PI/2,a:.5*clamp(vd*3+1),n:34,sp:4.2,c:'#fffbd0'})}
    const yy=ro>.3?540+(ro-.3)**2*1900:y,k=clamp((vd+.3)*3);if(vd>-.2)for(let i=0;i<5;i++)line(x-90+i*45,yy-220-60*rand(i),x-90+i*45,yy-420-160*rand(i+3),'#ffffffaa',14);
    vun(x,yy,1.9,{form:'vien',tam:th<1.3?'choang':vd>0?'luom':'chan',look:[0,1],r:th<1?th*6*(1-th):.04*sin(s.t*14)*k});if(k>0&&ro<.35)tag(x+430,yy,'lúc ra',{p:k,size:60,b:'#d3476a'});const ch=s.hit('chắc hơn');if(ch>0&&ro<.3)for(const d of[-1,1])for(let i=0;i<3;i++)curve(x+d*(190+i*34),yy-90+60*0,x+d*(222+i*34),yy,x+d*(190+i*34),yy+90,alpha('#ffffff',.9*(1-clamp(ch/1.1))),12)}
  tienCanh('#0a5f86',{l:[[4,40,1040,1.4,.3],[6,1880,1000,1.4,.4]]})},
'chin-phan-muoi'(s){
  bg('#7ff0c0','#1fb8b4','#1478b0','#2a4ac0');lightShafts({a:.2,c:'#fffcc0'});dai(700,'#2a2f9a77',{seed:5,h:600,amp:60});rai(12,88,-40,(i,x,y,z,r)=>bongPD(i,'#1f9fb0',x,y,.5*z+.2,r,.45));
  const a0=s.at('mười phần'),a1=s.at('chừng chín phần'),a2=s.at('tầng trên');const Yr=lerp(140,430,seg(s.t,-.2,a0+.2,outBack)),dz=seg(s.t,a2+.55,a2+1.5,inOut);camera(lerp(960,1610,dz),lerp(540,640,dz),1+.62*dz);
  const xs=i=>150+i*180,B=[0,5,2,7,1,6,3,8,4];let con=10;
  for(let i=0;i<10;i++){const o=B.indexOf(i),ta=a1+.1+(o>=0?o*(max(1.4,a2-a1)/9.5):99),h=s.t-ta;if(h>.14&&i!==9){con--;burst(xs(i),Yr,h-.14,{r:120,n:9,size:14,c:['#fff4d8','#ffb39a']});}
    const kieu=i%3;if(i!==9){const nup=lerp(1300,1050+26*sin(s.t*2.4+i*2),outBack(clamp((s.t+.35-i*.05)/.6))),v=h<-.75?0:h<.14?outCubic((h+.75)/.89):1-inCubic((h-.14)/1.3),an=h>-.75&&h<.1?1:.05,y=lerp(h<.14?nup:lerp(nup,900+40*sin(s.t*2+i),clamp((h-.3)/1.2)),Yr+(kieu===0?110:60),v);if(kieu===0){at(xs(i),y,-PI/2+.1);caDen(-110,0,.72,{mieng:an,seed:i});done()}else if(kieu===1){at(xs(i)-20,y+40,-PI/2+.2);chanCheo(-90,0,.46,{mieng:an,mood:-1});done()}else{at(xs(i),y+30,-PI/2);tom(-60,0,.75,{look:[1,0]});done()}}
    if(i===9||h<.14){const last=i===9,go=last?seg(s.t,a2-.1,s.d+.2,inCubic)*900:0;vun(xs(i),Yr+8*sin(s.t*3+i)+go,last?.8:.74,{form:last?'vien':'bong',tam:last?(con<7?'so':'lo'):h>-.6?'so':['vui','binh','khoai'][i%3],look:last?[-1,.1]:[0,h>-.6?1:.3],manh:0,core:last?1:0})}}
  done();const n=10-con;if(n>0)tag(960,170,`${n}/10`,{p:s.on('chừng chín phần',.4),size:104,b:'#1b0b3a',c:'#ffe27a'})},
});

// ==== src/30-chang-vang.js
// ================= CHƯƠNG 2: CHẠNG VẠNG =================
KZ.enter({'hai-tram-met':{type:'cut'},'het-rau':{type:'push',dir:'up',len:.5},'vi-khuan':{type:'push',dir:'down',len:.5},'ma-ca-rong':{type:'fade',c:'#1a0630',len:.3}});
KZ.film({
'hai-tram-met'(s){
  const Yl=lerp(1180,360,inOut(s.t/1.5)),kh=s.on('không cây cỏ',.8,.2),yeu=s.on('Nắng ở đây',1.4,.1);nenHong({v:90});
  for(let i=0;i<5;i++){const x=260+i*370;poly([[x-70,Yl-20],[x+70,Yl-20],[x+190,Yl+420],[x+60,Yl+420]],vgrad(Yl,Yl+420,alpha('#ffe6b0',.55*(1-yeu*.6)),alpha('#ffe6b0',0)))}
  g.save();g.beginPath();g.moveTo(-10,-10);g.lineTo(W+10,-10);for(let i=40;i>=0;i--)g.lineTo(i*W/40,Yl+12*sin(i*.5+s.t*1.4));g.closePath();g.clip();nenNgoc({v:90});for(let i=0;i<6;i++)phuDu(i,140+i*330,Yl-130-90*rand(i)-30*sin(s.t+i),.62,.3*sin(s.t*.6+i),i%5);g.restore();
  g.beginPath();for(let i=0;i<=40;i++)g.lineTo(i*W/40,Yl+12*sin(i*.5+s.t*1.4));g.setLineDash([40,24]);pen('#ffffff',9);g.setLineDash([]);
  // tảo đánh bạo thò xuống dưới vạch
  const ty=Yl-120+290*kh,mau=[mix('#ffd84d','#a89ab8',kh),mix('#e28a1f','#6a5a8a',kh),mix('#fff6b8','#ded0ea',kh)];taoTron(420,ty,1.15,{mau,r:.5*kh+.05*sin(s.t*3),nut:kh,mat:{look:[.5,1],mood:1,smile:lerp(.6,-.7,kh),shut:kh>.9?1:undefined}});
  const bam=s.p,VY=600+18*sin(s.t*2);vun(1060,VY,1.9,{form:bam<.62?'vien':'bong',tam:bam<.62?'chan':'binh',look:[-.8,.1],keo:.8,bep:bam>=.62?.6*exp(-(bam-.62)*s.d*4)*cos((bam-.62)*s.d*14):0});
  if(bam<.62)for(let i=0;i<9;i++){const k=clamp(bam*2.4-i*.13),a=i*TAU/9;dot(lerp(1060+cos(a)*700,1060+cos(a)*165,outCubic(k)),lerp(VY+sin(a)*600,VY+sin(a)*205,outCubic(k)),44*(.7+.4*rand(i)),i%2?'#fff4d8':'#ffd9ae')}else burst(1060,VY,(bam-.62)*s.d,{r:380,n:16,c:['#fff4d8','#ffb39a']});
  tag(1560,Yl+110,'200 m',{p:s.t*2.2-.3,size:120,b:'#1b0b3a',c:'#ffe27a'});tienCanh('#1a1f7a',{l:[[6,1880,1020,1.4,.4],[2,60,1050,1.3,.2]]})},
'mau-do'(s){
  nenHong({v:20,dem:.55});const tat=s.on('tắt trước',1.1,.2),C=['#ff3b4a','#ff9a3d','#ffe04d','#4fe08a','#4fa8ff'],e=[300,470,640,860,1200];
  for(let i=0;i<5;i++){const x=300+i*170,y=lerp(1200,e[i],i?smooth(tat*1.3-i*.12):tat);g.save();fade(.8);poly([[x-78,-20],[x+78,-20],[x+78+y*.16,y],[x-78+y*.16,y]],vgrad(0,y,C[i],alpha(C[i],.75),alpha(C[i],0)));g.restore()}
  const vaoT=outCubic(clamp(s.t/1.1)),u=seg(s.t,s.at('Một con tôm')-.2,s.d-.7,x=>x),x=lerp(-420,300,vaoT)+lerp(0,560,smooth(u)),toi=smooth((x-380)/330),san=s.on('tàng hình',.4,.6);
  // kẻ săn lớn
  caDen(lerp(1640,1690,toi),lerp(1300,560,s.on('Một con tôm',.8)),1.35,{dir:-1,mieng:.1,seed:2,look:[toi<.5?.9:.9*sin(s.t*3.4),toi<.5?.1:.6*cos(s.t*2.1)],sang:.6,c:'#5a4fe0'});
  if(toi>.6)glow(x,690,420,'#0c1458',.7*(toi-.6)*2.5);tom(x,690+10*sin(s.t*6),1.55,{toi:toi*.96,look:[.9,toi>.6?-.3:0]});
  if(toi>.9){g.save();fade((toi-.9)*6);g.setLineDash([16,16]);g.lineDashOffset=-s.t*30;oval(0,0,0,0,'#fff');g.beginPath();g.ellipse(x-10,690,380,140,0,0,TAU);pen('#8fa8ff',5);g.setLineDash([]);g.restore();text(1560,210+8*sin(s.t*5),'?',190,{c:'#ffe27a'})}
  if(toi<.4)for(let i=0;i<3;i++)spark(x+rand(i)*300-150,580+i*70,26*nhip(s.t,2,i*2),'#fff0c0');tuyetNho(14,4,40);tienCanh('#10145c',{l:[[5,30,1030,1.5,.2],[1,1850,1030,1.4,-.4]]})},
'het-rau'(s){
  const k=s.on('Gần như cả thế giới',1.1,.35,inOut),heo=s.on('trồng rau',.8,.2),an=s.hit('rơi từ trên');
  bg('#e86aa8','#7a4fd8','#2f3fc0','#141c74');g.save();g.translate(0,-k*860);dai(420,'#4a3ac055',{seed:4,h:900,amp:70});
  // luống rau cuối cùng trên gờ đá
  g.beginPath();g.moveTo(-60,740);g.quadraticCurveTo(500,650,1060,720);g.quadraticCurveTo(1380,760,1420,900);g.quadraticCurveTo(900,1100,-60,1060);g.closePath();fill('#3a2a8f');g.beginPath();g.moveTo(-60,740);g.quadraticCurveTo(500,650,1060,720);g.quadraticCurveTo(1200,738,1290,776);g.quadraticCurveTo(700,740,-60,800);g.closePath();fill('#7a5fe0');
  for(let j=0;j<5;j++){const x=170+j*190,y=722-18*sin(j*.8),c=mix('#5fe07a','#8a7aa8',heo);oval(x,y+8,80,20,'#231866');at(x,y,.05*sin(s.t+j));for(const d of[-1,0,1]){const b=d*.5+(d||.3)*heo*1.35;at(0,0,b);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-46,-90,0,-190+50*heo);g.quadraticCurveTo(46,-90,0,0);fill(d?c:dark(c,.18));line(0,-10,0,-150+40*heo,alpha('#ffffff',.35),5);done()}if(heo<.5)eyes(0,-70,13,{gap:2.6,look:[.4,-.4]});else{curve(-26,-60,-16,-52,-6,-60,'#2a1b5a',5);curve(6,-60,16,-52,26,-60,'#2a1b5a',5)}done()}
  at(1130,700,.05+.25*heo);box(-9,-20,18,130,'#a0603a',6);box(-150,-150,300,140,'#c98a4a',14);box(-140,-140,280,120,'#f0c078',10);if(k*860<470)text(0,-80,'hết nắng',62,{c:'#5a2a1a'});done();
  domBien(1580,470+10*sin(s.t*2),1.45,{dir:-1,look:[.7,.7],mood:1,smile:-.4,glow:.5,hat(){nonLa(0,-112,.8)},lh:[-96,30],rh:[96,30]});
  // dàn miệng ngửa lên, ở tầng dưới
  g.translate(0,860);at(960,1080,0,1.28);g.translate(-960,-1080);const b=i=>-26*abs(sin(s.t*4+i*1.3)),m=i=>.55+.45*sin(s.t*8+i*2);dai(760,'#141a70',{seed:2,h:800,amp:50});
  at(180,900+b(0),-PI/2+.15);caDen(-60,0,1.05,{mieng:m(0),seed:1,look:[1,0]});done();at(480,960+b(1),-PI/2);tom(0,0,1.25,{toi:.35,look:[1,0]});done();
  at(830,890+b(2),1.35);canCau(-60,0,.78,{ham:m(2),look:[-.9,0]});done();at(1230,960+b(3),-1.2);caOc(-40,0,1,{look:[1,0]});done();at(1530,900+b(4),-PI/2-.1);caDen(-60,0,1.2,{mieng:m(4),c:'#8a4fe0',seed:4,look:[1,0]});done();at(1800,960+b(5),-1.35);chanCheo(-120,0,.62,{mieng:m(5),look:[1,0]});done();
  for(let i=0;i<26;i++){const X=[180,480,830,1230,1530,1800][i%6]+60*(rand(i)-.5),u=frac(rand(i+4)+s.t*.42),y=-160+u*900;dot(X,y,15+7*rand(i),i%2?'#fff4d8':'#ffc9a8');dot(X+12,y+4,11,'#ffe3c2')}done();g.restore();
  if(k<.3)tuyetNho(14,4,60)},
'vi-khuan'(s){
  nenHong({v:46,dem:.25});const ngu=s.on('ở trọ',.4,.2),kh=s.on('không trả tiền',.4,.2),an=s.on('ăn luôn',.4,.2),X=960,Y=1010,S=5.4,zm=seg(s.t,s.at('Trên lưng')-.2,s.at('Trên lưng')+1.5,inOut);camera(960,lerp(860,540,zm)+(1-zm)*20*sin(s.t*1.4),lerp(.44,1,zm)+.05*seg(s.t,s.at('ăn luôn'),s.d));
  at(X,Y,.012*sin(s.t*2),S);g.translate(-X,-Y);vun(X,Y,1,{tam:an>.5?'lo':kh>.3?'luom':zm<.3?'binh':'chan',look:[lerp(-.5,.5,nhip(s.t,.22)),-1],manh:0});done();
  // vết gặm
  for(let i=0;i<4;i++){const k=seg(s.t,s.at('ăn luôn')+i*.28,s.at('ăn luôn')+i*.28+.2);if(k>0){const x=[520,1420,760,1210][i],y=[560,600,440,450][i];dot(x,y,78*k,'#8a5bd0');dot(x+50,y+24,54*k,'#8a5bd0');ring(x,y,78*k,'#f79d84',10,.2,2.9)}}
  // dây phơi, dù, bàn
  if(ngu>0){const h=outBack(ngu);line(590,520,590,520-380*h,'#7a4526',14);line(1150,430,1150,430-330*h,'#7a4526',14);curve(590,150,860,250,1150,110,'#fff',6);for(let i=0;i<4;i++){const u=.18+i*.2,p=quad([590,150],[860,250],[1150,110],u);at(p[0],p[1],.12*sin(s.t*3+i),h);if(i%2)path('M-34 0H34L52 26L36 40L30 30V84H-30V30L-36 40L-52 26Z',['#ff7f8a','#ffd23a','#5fd9cf','#c69bff'][i]);else path('M-26 0H26L34 74H8L0 26L-8 74H-34Z',['#ff7f8a','#ffd23a','#5fd9cf','#c69bff'][i]);done()}
    at(1440,560,.12,h);line(0,0,0,-250,'#fff4d8',14);path('M-190-230C-150-370 150-370 190-230Z','#ff5f6d');path('M-70-230C-60-330 60-330 70-230Z','#fff4d8');done()}
  const vk=[[470,600,-.45,'#7bd84a'],[730,420,-.16,'#4fc8ff'],[1010,390,.06,'#ff8fd0'],[1290,450,.25,'#ffb04d'],[1590,640,.6,'#7bd84a']];vk.forEach(([x1,y1,r,c],i)=>{const u=clamp((s.t+.5-i*.3)/2.1),e=smooth(u),k=1,x=lerp(-1500-i*260,x1,e),y=lerp(500+(i%2)*260,y1,e)-420*sin(e*PI)*(1-i*.08);if(ngu<1){const vx=lerp(x+20,x+120,e),vy=y+(u<1?70+16*sin(s.t*9+i):-24);g.save();fade(1-ngu);at(vx,vy,.12*sin(s.t*8+i)*(1-e));box(-52,-40,104,80,dark(c,.45),12);box(-52,-12,104,14,'#ffe9b0');ring(0,-42,20,dark(c,.45),8,PI,TAU);done();g.restore()}const n=an>.3?18*abs(sin(s.t*13+i)):8*abs(sin(s.t*5+i*2));if(k>0)bacteria(x,y-46*k-n*.6+(1-k)*200,1.2*k,{c,rot:r+(an>.3?.22*sin(s.t*13+i):0),seed:i,mood:0,open:an>.3?.4+.6*abs(sin(s.t*13+i)):kh>.5?.5:.12})});
  // biển cho thuê
  at(255,560,-.10+.05*sin(s.t*2));box(-10,-190,20,420,'#7a4526',6);box(-165,-300,330,130,'#c98a4a',14);box(-155,-290,310,110,'#ffe9b0',10);text(0,-236,'cho thuê',66,{c:'#5a2a1a'});done();
  if(an>.3){[[520,560],[1420,600],[760,440],[1210,450]].forEach(([x,y],i)=>{const u=s.t-s.at('ăn luôn')-i*.28;if(u>0)burst(x,y,u,{r:190,n:9,size:15,grav:160,c:['#fff4d8','#ffb39a']})})}
  if(an>.3)for(let i=0;i<20;i++){const u=frac(s.t*1.1+i/20),v=vk[i%5];dot(v[0]+90+rand(i)*140*u,v[1]-60-120*sin(u*PI)*rand(i+3)+90*u,12*(1-u*.6),i%2?'#fff4d8':'#ffb39a')}
  if(kh>0&&an<.5){at(1610,lerp(-80,180,outBack(kh)),.06*sin(s.t*4));text(0,0,'0 đồng',110,{c:'#ffe27a',outline:18});done()}done()},
'ca-riu'(s){
  const cat=s.at('Còn bụng')-.12,den0=max(s.at('Còn bụng')+.75,s.at('tự phát sáng'));
  if(s.t<cat){nenHong({v:20,dem:.2});lightShafts({a:.25,c:'#ffe6f2'});const u=s.t/cat,mo=s.on('rình bóng',.5,.2);
    for(let i=0;i<4;i++){const x=lerp(500+i*380,300+i*380,u)+0,y=170+40*sin(i*2)+12*sin(s.t*3+i);tom(x,y,.52,{toi:.95,mat:0,dir:-1})}
    if(mo>0){g.save();fade(.35*mo);poly([[1010,500],[700,40],[1300,40]],vgrad(40,500,'#fff6b0','#fff6b000'));g.restore()}
    caRiu(860,640+14*sin(s.t*2),2.15,{den:.25,r:-.1-.14*mo});caRiu(230,850,.8,{den:.2});caRiu(1700,820,.95,{den:.2,dir:-1});tag(1530,430,'cá rìu',{p:s.on('Cá rìu'),size:72,b:'#1b0b3a'})}
  else{const d=seg(s.t,den0,den0+1),kr=s.on('kẻ rình',.6,.3);bg('#c9f4ff');dot(960,470,1300,rgrad(960,430,40,1250,'#f4ffff','#a8ecff','#4f9fe8','#2a4ac0','#141a6a'));for(let i=0;i<7;i++)ring(960+20*sin(s.t+i),430,130+i*96+14*sin(s.t*1.6+i),alpha('#ffffff',.42-.05*i),14);
    // nhìn từ dưới: bụng cá là vệt lá, đèn bật thì tan vào nền
    [[960,430,1.65,0],[470,300,.8,1],[1480,330,.9,2]].forEach(([x,y,sc,i])=>{const k=clamp(d*1.6-i*.3),c=mix('#142070',i?'#a4dcf8':'#dcfbff',k*.93);at(x+30*sin(s.t*.8+i),y+16*sin(s.t+i),.12*sin(s.t*.7+i)+[0,.5,-.4][i],sc);const w=sin(s.t*5+i)*18;path('M-190 0C-120-70 60-96 190-14Q206 0 190 14C60 96-120 70-190 0Z',c);g.beginPath();g.moveTo(-180,0);g.quadraticCurveTo(-240,-20+w,-300,-70+w);g.quadraticCurveTo(-270,w,-300,70+w);g.quadraticCurveTo(-240,20+w,-180,0);fill(c);path('M40-70L-10-130L-40-66ZM40 70L-10 130L-40 66Z',c);
      for(let j=0;j<9;j++)for(const e of[-1,1]){const px=-110+j*30,py=e*(16+26*sin((j+1)/10*PI));if(k>0)glow(px,py,34,'#ffffff',.9*k*(1-k*.35));dot(px,py,8,mix('#2a3aa0','#ffffff',k))}done()});
    // kẻ rình bên dưới, khán giả nhìn qua vai nó
    const y=lerp(1500,1010,outBack(kr));at(960,y);khoi('M-760 260C-700-60-420-230 0-240C420-230 700-60 760 260Z','#1a1250',()=>{oval(0,-190,520,70,'#33227a');for(let i=0;i<12;i++)dot(-500+i*92,-60+40*sin(i*2),14,'#33227a')});for(const e of[-1,1]){dot(e*300,-150,122,'#0f0a38');eye(e*300,-150,104,{look:[d>.6?.9*sin(s.t*3.2):0,-1],c:'#ffe9a0',iris:'#2a0f3a'})}done();if(kr>.9&&d>.8)text(960,640+8*sin(s.t*5),'?',150,{c:'#1b1560'})}},
'ma-ca-rong'(s){
  const ao=s.on('áo choàng',.8,.3),mo=s.on('mực ma cà rồng',.65,.35,outBack),vao=clamp(s.t/1.25),mm=s.t-1.35,gan=seg(s.t,1.5,1.95,inOut)*(1-seg(s.t,s.at('áo choàng')-.25,s.at('áo choàng')+.35,inOut)),cuoi=seg(s.t,s.at('mực ma cà rồng')+.9,s.d),X=960,Y=470;
  bg('#46146a','#2a1268','#140f50','#0a0a38');rai(9,61,-22,(i,x,y,z,r)=>bongPD(i+2,'#38206f',x,y,.6*z+.2,r,.6));
  camera(960+8*sin(s.t),lerp(lerp(500,440,gan),540,clamp(mo)),lerp(lerp(1.12,2.05,gan),1,clamp(mo))+.10*cuoi);glow(X,430,820,'#ff5f8a',.30+.3*mo);dot(X,430,390,alpha('#ff9fb8',.13));dot(X,430,300,alpha('#ffc2c8',.15));dai(230,'#7a2f9a44',{seed:3,h:200,n:5});dai(760,'#0c0b3c99',{seed:8,h:500,amp:80,n:4});tuyetNho(26,14,46,{r:11});
  if(mo>0){g.save();fade(clamp(mo));rays(X,Y,{c:'#ff5f7a',a:.20,n:16,r:1300,sp:.01});g.restore();for(let i=0;i<9;i++){const u=clamp((s.t-s.at('mực ma cà rồng')-i*.05)/1.5);if(u>0&&u<1){const a=i*TAU/9,x=X+cos(a)*(200+900*u),y=Y+sin(a)*(140+560*u);at(x,y,.3*sin(i),.8+.3*u);const w=26*sin(s.t*22+i);path(`M0-10Q-34 ${-46-w} -84 ${-18-w}Q-60-6-52 16Q-30 2-14 18Q0 6 14 18Q30 2 52 16Q60-6 84 ${-18-w}Q34 ${-46-w} 0-10Z`,alpha('#2a0a3c',1-u));done()}}}
  // lao vào khung như dơi, khép áo, rồi mở mắt cái phắt
  const e=outCubic(vao),x=lerp(-420,X,e),y=lerp(120,Y,e)-190*sin(e*PI)*(1-e)+14*sin(s.t*1.5);if(vao<1)for(let i=1;i<5;i++){g.save();fade(.16*(1-i/5));mucMa(x-i*70*(1-e)*2,y-i*12,1.1,{xoe:.12,shut:true,r:.5*(1-e)});g.restore()}
  mucMa(x,y,lerp(lerp(1.05,1.28,e),1.62,clamp(mo)),{xoe:max(0,.04+.34*(1-e)*nhip(s.t,2.6)+.10*nhip(s.t,.8)+.16*ao*nhip(s.t,.9)+mo*.9),look:mm<0?[0,0]:[lerp(.95,-.1,clamp(mo)),lerp(-.25,.5,clamp(mo))],r:lerp(.75,0,e)+.10*sin(s.t*1.5)*(1-gan)*(1-clamp(mo)),mood:mo>.5||gan>.5?-1:0,shut:mm<0,chop:clamp(mo)*.6});
  if(mm>0){for(const d of[-1,1])burst(X+d*78,Y-18,mm,{r:230,n:12,size:9,dur:.6,c:['#aef4ff','#ffffff']})}
  const giat=mm>0?90*exp(-mm*3)*abs(sin(mm*11)):0,vx=lerp(lerp(1500,1330,gan),1560,clamp(mo)),vy=lerp(lerp(230,400,clamp(s.t/1.4)),500,clamp(mo))-giat;vun(vx,vy,lerp(1.05,.8,gan)+.25*clamp(mo),{tam:mm>0?'so':'binh',look:[-1,.1],keo:.5,r:mm>0?.05*sin(s.t*40):0});done();
  tag(330,200,'700 m',{p:s.on('bảy trăm mét',.4,.5),size:104,b:'#1b0b3a',c:'#ffe27a'});tienCanh('#0b0a38',{l:[[6,40,1040,1.6,.4],[0,1900,1010,1.6,.2]]})},
});

// ==== src/35-tuong.js
// ================= CHƯƠNG 2b: BỨC TƯỜNG BIẾT BƠI =================
KZ.enter({'day-gia':{type:'wipe',dir:'right',len:.55},'buc-tuong':{type:'zoom',x:960,y:860,len:.6},'lon-nhat':{type:'iris',x:960,y:540,len:.6},'nguoc-chieu':{type:'push',dir:'up',len:.45},'bi-an-hai':{type:'cut'}});
const sonar=(x,y,t,o={})=>{const {c='#8affc8',up=0,n=4,R=900}=o;for(let i=0;i<n;i++){const k=frac(t*.55+i/n);g.save();fade((1-k)*.9);ring(x,y,60+R*k,c,14*(1-k)+4,up?-PI*.78:PI*.22,up?-PI*.22:PI*.78);g.restore()}};
KZ.film({
'day-gia'(s){
  const ve=s.on('chuyện quái lạ',.6,.3),toi=s.on('tối đến',1.3,.5),noi=s.on('đáy biển lại',1.9,.4,inOut),Y=430,cam=lerp(1.12,1,smooth(s.t/2.2));
  camera(960,lerp(490,560,s.p),cam);bg(mix('#ff9a6a','#0b0f3f',toi),mix('#ffd08a','#1c2470',toi),mix('#ffd9a0','#26308a',toi));if(toi>0){g.save();fade(toi);stars({n:70,a:.9});moon(1560,150,62);g.restore()}sun(1560,lerp(190,520,toi),86);clouds(4,{y0:60,y1:190,s:.7,c:mix('#fff0d8','#3a4696',toi),a:.8});
  // biển
  box(-200,Y,W+400,900,vgrad(Y,1080,mix('#2a8fc8','#1a3f9a',toi),mix('#23499c','#14226c',toi),mix('#141f66','#080c38',toi)));for(let i=0;i<3;i++)dai(Y+120+i*150,alpha('#0a1050',.25),{seed:i+2,h:420,amp:30});matNuoc(Y,{c:mix('#fff0d0','#8fb4ff',toi)});rai(24,8,-18,(i,x,y,z)=>{if(y>Y+30)dot(x,y,3+4*z,'#d8ecffaa')});
  // đáy thật ở rất sâu, đáy giả dâng lên
  hills(1010,'#0d0a34',{amp:26,seed:3});const Yb=lerp(1130,700,noi);if(noi>0){hills(Yb+8*sin(s.t*2),'#7a3fd0',{amp:42,seed:8,n:8});hills(Yb+44+8*sin(s.t*2+1),'#4d2799',{amp:36,seed:5,n:9});for(let i=0;i<26;i++){const x=(i+.5)*W/26;eye(x,Yb+92+34*sin(i*2.3),9,{look:[0,-1],shut:noi<.7?1:undefined})}}
  // sóng âm: xuống rồi dội về
  sonar(960,Y+120,s.t,{R:lerp(640,300,noi)});if(ve>0){const q=lerp(960,Yb,noi);g.save();fade(ve);sonar(960,q+30,s.t+.3,{up:1,c:'#ffd23a',R:lerp(420,240,noi),n:3});g.restore()}
  tauChien(900,Y+4+6*sin(s.t*1.3),1.28);
  // thủy thủ nhìn xuống
  at(1390,Y-62+6*sin(s.t*1.3),.05*sin(s.t*2)*(1+noi*3),.86);folk(2,0,0,1,{c:{top:'#f4f8ff',leg:'#24408f'},look:[noi>.2?.3:-.6,noi>.2?1:0],open:noi>.3?.8:0,mood:noi>.2?1:0,rh:noi>.2?[70,-120]:[56,-10],hat(){const b=noi>.35?1:0,h=b?-150*sin(clamp((noi-.35)/.65)*PI):0;at(4+b*40*clamp((noi-.35)/.65),-222+h,b*(noi-.35)*3);box(-46,-20,92,26,'#ffffff',12);box(-54,0,108,12,'#24408f',6);done()}});done();
  // màn dò âm
  const k=s.on('máy dò âm',.6,.3,outBack);if(k>0){at(300,840,0,k);dot(8,12,212,'#05082a99');dot(0,0,206,'#4b5f8c');dot(0,0,184,'#06331f');clip(()=>g.arc(0,0,184,0,TAU),()=>{for(let i=1;i<4;i++)ring(0,0,i*50,'#1f7a4a',4);line(-184,0,184,0,'#1f7a4a',4);line(0,-184,0,184,'#1f7a4a',4);const a=s.t*2.4;g.beginPath();g.moveTo(0,0);g.arc(0,0,184,a-.8,a);g.closePath();fill('#4dffa044');line(0,0,cos(a)*184,sin(a)*184,'#8affc8',7);
    const yy=lerp(120,-60,noi);g.beginPath();for(let i=0;i<=20;i++)g.lineTo(-190+i*19,yy+16*sin(i*1.4)+8*sin(s.t*6+i));pen('#ffe27a',13)});ring(0,0,184,'#dfe9ff',9);if(noi>.75)text(0,60,'đáy?!',70,{c:'#ffe27a'});done()}
  done()},
'buc-tuong'(s){
  const dl=seg(s.t,0,s.at('Đó là một')),vo=seg(s.t,s.at('Đó là một')-.25,s.at('Đó là một')+1,outCubic),doi=s.on('dội lại',.5,.5),k=lerp(1,1.12,doi);nenDem({v:16,mau:['#1c2f8f','#1a1f74','#120f4a'],anh:'#3aa0ff'});
  camera(lerp(960,930,doi),lerp(540,560,doi),k*(1+.03*sin(s.t*.8)));
  // đáy vỡ ra thành đàn
  if(vo<1){g.save();fade(1-clamp(vo*1.6));const rg=8*dl*sin(s.t*36);hills(300+rg,'#7a3fd0',{amp:58,seed:8,n:8});hills(420-rg,'#5c2fb4',{amp:50,seed:5,n:9});hills(700+rg,'#3f1f86',{amp:40,seed:12,n:7});for(let i=0;i<30;i++){const x=(i%10+.5+.35*(floor(i/10)%2))*W/10,y=520+floor(i/10)*190+70*rand(i);eyes(x,y+rg,26+16*rand(i+4),{gap:2.6,look:[.7*sin(s.t*2+i),-.4],shut:s.t<.12+rand(i)*.55?1:0,mood:-.4})}g.restore()}
  for(let i=0;i<46;i++){const c=i%8,r=floor(i/8),x0=120+c*245+70*rand(i),y0=560+r*100,z=.34+.3*rand(i+8),x=x0+(rand(i+3)-.5)*160+26*sin(s.t*.8+i),y=lerp(y0,60+r*185+50*rand(i+9),outBack(clamp(vo*1.3-rand(i)*.3)))+14*sin(s.t*1.4+i),a=clamp(vo*2.2-rand(i)*.6);if(a>0&&!(abs(x-960)<470&&abs(y-600)<250&&doi>0&&z<.5))con([0,1,2,6,0,4,1,5][i%8],x,y,z,.12*sin(s.t+i),i%3?1:-1,a)}
  // âm từ trên xuống, đập bong bóng hơi trong bụng cá
  const h=s.hit('dày tới'),q=clamp(h/.9);if(h>0&&h<1.1){for(let i=0;i<4;i++)ring(960,-200,260+q*640-i*70,alpha('#8affc8',.9-i*.2),20-i*3,.35,PI-.35)}
  const big=outBack(clamp(vo*1.2-.2));if(big>0){glow(960,610,620,'#7df6ff',.35);caDen(980,610+12*sin(s.t*2),1.75*big,{look:[-.2,-.9],mieng:.2+.2*doi,bung(){const p=1+.10*sin(s.t*24)*doi;dot(0,30,50*p,'#bff6ff');dot(-14,16,16,'#ffffff');ring(0,30,50*p,'#ffffff',5)}})}
  if(doi>0)for(let i=0;i<4;i++){const u=frac((s.t-s.at('dội lại'))*.8+i/4);g.save();fade((1-u)*doi);ring(980,640,130+u*760,'#ffd23a',22*(1-u)+5,-PI*.82,-PI*.18);g.restore()}
  if(doi>.4)text(400,960,'bong bóng hơi',66,{c:'#dff8ff',outline:14}),curve(620,930,820,900,915,745,'#dff8ff',8);
  done()},
'tan-tam'(s){
  const t1=s.at('Gần sáng'),lat=seg(s.t,t1-.1,t1+.7),nga=s.on('Y như ngã tư',.8,.3,inOut),v=300,off=s.t<t1?-v*s.t:-v*t1+v*1.15*(s.t-t1);bg(mix('#1a2f9a','#ff9ab8',lat),mix('#18237c','#8a6ae0',lat),mix('#0f1458','#2f3fc0',lat),mix('#080a36','#151f78',lat));lightShafts({a:.3*lat,c:'#ffe9c8'});
  camera(960,540,lerp(1.18,.94,nga));
  // hai làn dọc, một làn ngang
  for(const X of[420,960,1500]){g.save();fade(.22);box(X-230,-400,460,1900,'#ffffff');g.restore();for(let i=0;i<9;i++)box(X-236,-300+i*200+((off%200)+200)%200-200,12,110,'#ffe27a',6)}
  if(nga>0){g.save();fade(nga*.35);box(-400,430,2800,260,'#ffffff');g.restore();for(let i=0;i<12;i++){g.save();fade(nga);box(-300+i*220,556,120,10,'#ffe27a',5);g.restore()}}
  const LAN=[420,960,1500];for(let i=0;i<36;i++){const l=i%3,z=.42+.26*rand(i),y=frac(rand(i+20)+off*(.8+.5*rand(i+2))/1700)*1700-300,x=LAN[l]+(rand(i+40)-.5)*330;if(l===1&&abs(y-540)<260&&nga>.2)continue;const k=[0,2,1,4,6,0][i%6],up=lerp(-PI/2,PI/2,lat);con(k,x+10*sin(s.t*3+i),y,z,up+.1*sin(s.t*2+i),1)}
  if(nga>0)for(let i=0;i<8;i++){const x=frac(i/8+s.t*.12*(i%2?1:1))*2500-300,y=500+(i%2)*110;if(abs(x-960)<250)continue;con([2,1,6,0][i%4],x,y,.6*nga,0,1,nga)}
  // sứa cảnh sát giao thông
  const g1=lerp(0,1,seg(s.t,s.at('Trời tối')-.2,s.at('Trời tối')+.5)),w=sin(s.t*7)*24;at(960,lerp(760,560,g1)+10*sin(s.t*2),0,1.55);glow(0,0,300,lat>.5?'#ff6a7a':'#6dff9e',.55);sua(0,0,1,{c:'#c69bff',look:[.6*sin(s.t*2),-.2],open:nga>.3?.6*abs(sin(s.t*6)):0,mood:nga>.4?-1:0,smile:nga>.4?-.3:.6,gang:nga>.2?[[-190,-30+w],[190,-30-w]]:lat>.5?[[-150,110+w],[150,110-w]]:[[-140,-130+w],[140,-130-w]],mu(){path('M-84-92C-84-160 84-160 84-92Z','#2a5fd0');box(-92,-100,184,18,'#16327c',8);dot(0,-122,13,'#ffe27a')}});done();
  done();if(s.t<t1)tag(1660,130,'đêm: lên',{p:s.on('kiếm ăn',.5),size:70,b:'#1b3fae'});else tag(1590,950,'sáng: xuống',{p:seg(s.t,t1,t1+.5)*(1-seg(s.t,s.at('Y như ngã tư')-.2,s.at('Y như ngã tư'))),size:70,b:'#d3476a'})},
'lon-nhat'(s){
  const l=s.on('lớn nhất',1,.3,outBack),m=s.on('mỗi đêm',.8,.3),R=lerp(400,455,s.p),X=960,Y=560,q=s.t*.5+max(0,s.hit('Và nó'))*1.5;space({c:['#05041c','#0d0a38','#171056'],neb:['#3a1f8c','#0f5f9c'],seed:4});
  // hành trình ngày đêm: mặt trời quay quanh, nửa tối quét qua
  const a=q-2.4,sx=X+cos(a)*980,sy=Y+sin(a)*300;sun(sx,sy,92);earth(X,Y,R,{spin:q*.12,ang:a,clouds:.7});
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{at(X,Y,a);box(-R*2,-R*1.2,R*2,R*2.4,hgrad(-R*1.1,0,'#050726dd','#050726cc','#05072600'));done()});
  // chỗ nào tối thì đàn sinh vật dâng lên thành vầng sáng
  for(let i=0;i<150;i++){const b=i/150*TAU+rand(i)*.05,d=cos(b-a);if(d<.12){const k=clamp((.12-d)*2.2),h=(18+110*rand(i+7))*k*(.7+.3*sin(s.t*3+i))*(1+.35*l);const x=X+cos(b)*(R+4),y=Y+sin(b)*(R+4),x2=X+cos(b)*(R+h),y2=Y+sin(b)*(R+h);line(x,y,x2,y2,alpha(['#6ff3ff','#c69bff','#8affb0'][i%3],.55),6);dot(x2,y2,5+4*rand(i),['#c9fbff','#f0dcff','#dcffe6'][i%3])}}
  for(let i=0;i<70;i++){const r=R*.93*sqrt(rand(i+9)),b=rand(i+60)*TAU,x=cos(b)*r,y=sin(b)*r,d=x*cos(a)+y*sin(a);if(d<0){const k=nhip(s.t,1.1,i);glow(X+x,Y+y-10*k,26,'#6ff3ff',.8*k);dot(X+x,Y+y-10*k,4+3*k,'#e9ffff')}}
  ring(X,Y,R+2,'#8fd8ff66',6);
  // vài loài đại diện bơi thành vòng
  const n=9;for(let i=0;i<n;i++){const b=a+PI+(i-(n-1)/2)*.3*l+.04*sin(s.t*2+i),r=R+185+20*sin(s.t*2+i*2);if(l>0)con([0,2,4,1,5,6,0,2,1][i],X+cos(b)*r,Y+sin(b)*r,.36*l,b+(cos(b)<0?PI:0),cos(b)<0?-1:1)}
  if(m>0){const N=s.hit('mỗi đêm');for(let i=0;i<5;i++){const k=outBack(clamp((N+.3-i*.16)/.3));if(k>0){at(180+i*96,960,0,k);dot(0,0,38,'#1b0b3a');moon(0,0,32);done()}}}
  tag(960,110,'cuộc di cư lớn nhất',{p:s.on('lớn nhất',.5),size:72,b:'#3a2a9a'})},
'giao-hang'(s){
  const xuong=s.on('xuống dưới',.5,.2),doi=s.on('đội giao hàng',.8,.2),ca=s.on('làm ca đêm',.5),kl=s.on('không lương',.45,.1),dx=s.t*40;
  camera(960,lerp(420,560,xuong),lerp(1.16,1,xuong));bg('#7a5fe0','#3a49cf','#151f78','#070a34');dai(-20,'#ffd0f066',{seed:3,h:150});dai(700,'#0a0c3ecc',{seed:6,h:600,amp:50});
  // quầy các-bon ở trên: đốm xanh lơ lửng
  for(let i=0;i<26;i++)dom0(frac(rand(i)+s.t*.01)*2100-90,-40+rand(i+7)*250+8*sin(s.t*2+i),8+7*rand(i));
  // đàn phụ
  for(let i=0;i<14;i++){const x=frac(rand(i)+s.t*(.05+.03*rand(i)))*2500-300,z=.3+.16*rand(i+2),y=400+rand(i+4)*560,k=clamp(doi*2-rand(i));if(k>0){con([0,1,2,6][i%4],x,y,z*k,.25+.1*sin(s.t+i),1);dom0(x-20*z,y-120*z,14*k);if(rand(i+9)>.4){const u=frac(s.t*.6+rand(i));dom0(x-260*z,y+u*360,9*(1-u))}}}
  // ba nhân viên chính đeo thùng hàng
  [[560,430,1.05,0,'#3f6be0'],[1330,350,.9,1,'#7a4fe0'],[1120,760,1.12,2,'#2f8fd8']].forEach(([x,y,z,i,c])=>{const an=1-xuong,X=x+34*sin(s.t*.9+i*2)+dx*.4,Y=y+lerp(-170,60*sin(s.t*.7+i),xuong)+14*sin(s.t*2+i),r=lerp(-.35,.28,xuong)*(i===1?.8:1);caDen(X,Y,z,{c,seed:i,r,mieng:an>.3?.4+.4*sin(s.t*9+i):0,look:[.4,lerp(-.8,.5,xuong)],mood:0});
    at(X,Y,r,z);at(-40,-168,-.05);box(-96,-92,192,150,'#c8641f',14);box(-96,-92,180,142,'#ff9a3d',14);box(-96,-92,180,34,'#ffd23a',10);dom0(-6,2,26);done();done();
    if(xuong>.5){for(let j=0;j<2;j++){const u=frac(s.t*.55+i*.3+j*.5);at(X-240*z-40*u,Y+30+u*430,u*3,.42*(1-u*.4));vun(0,0,1,{form:'vien',mat:0});done()}}});
  if(ca>0){at(250,lerp(-120,170,outBack(ca)),0);moon(0,0,86);done()}
  // phiếu lương rỗng
  if(kl>0){at(1590,860,-.07+.04*sin(s.t*4),outBack(kl));box(-190,-120,390,260,'#05082a88',12);box(-200,-130,390,260,'#fff4d8',12);box(-200,-130,390,58,'#ff7f8a',12);text(-5,-100,'phiếu lương',46,{c:'#ffffff'});text(-5,12,'0 đồng',92,{c:'#7a1f50'});for(let i=0;i<2;i++)line(-160,86+i*22,150-i*90,86+i*22,'#d9b08a',7);done()}
  done()},
'nguoc-chieu'(s){
  const r=s.on('Riêng Vụn',.7,.4,outBack),x1=s.on('phải xin lỗi',.4,.1),v=430;nenHong({v:20,dem:.55});for(let i=0;i<10;i++)box(rand(i)*W,frac(rand(i+3)-s.t*1.1)*1500-200,6,170,'#ffffff44',3);
  const day=(n,z0,z1,a,sd)=>{for(let i=0;i<n;i++){const z=lerp(z0,z1,rand(sd+i)),y=1500-frac(rand(sd+i+30)+s.t*v*z/1900*1.5)*1900,x=W*((i+.5)/n)+60*(rand(sd+i+5)-.5),dx=(x-960)*(1-clamp(abs(y-540)/420))*(abs(x-960)<330?.8:0);con([0,1,2,4,6,0,1][i%7],x+dx,y,z,-PI/2+.12*sin(s.t*3+i)+dx*.0012,i%2?1:1,a)}};
  day(16,.3,.42,.75,3);
  const vy=lerp(150,570,r)+18*sin(s.t*3),va=.32*sin(s.t*3.4),vx=960+60*sin(s.t*2.1);glow(vx,vy,460,'#fff4d8',.35);
  day(9,.72,.95,1,60);const n=floor(s.t/1.0),kk=frac(s.t/1.0);vun(vx+(n%2?-1:1)*26*exp(-kk*5),vy,2.1,{tam:x1>.3?'lo':r<.3?'so':'choang',look:[n%2?-1:1,.2],r:va,keo:.9,bep:.25*exp(-kk*7)});
  if(x1>0){const T0=s.t-s.at('phải xin lỗi');for(let i=0;i<4;i++){const k=clamp((T0-i*.5)/.28),o=clamp((T0-i*.5-.95)/.2);if(k>0&&o<1){const X=[520,1420,560,1390][i],Y=[330,420,730,760][i];at(X,Y-30*k,[-.08,.07,.05,-.06][i],outBack(k)*(1-o));box(-150,-56,300,112,'#ffffff',50);poly([[X>960?-110:110,40],[X>960?-60:60,48],[X>960?-170:170,92]],'#ffffff');if(k>.5&&o<.35)text(0,2,'xin lỗi!',66,{c:'#7a1f50'});done()}}}},
'bi-an-hai'(s){
  const d=s.hit('đớp trúng'),ap=seg(s.t,0,s.at('đớp trúng'),x=>clamp(x)**2),an=d>0,L2=s.hit('hai'),nhe=s.on('đi nhờ xe',.6,.3),[a,b]=shake(an?34*exp(-d*5):0,s.t);nenHong({v:an?-10:60,dem:.6});
  for(let i=0;i<10;i++)con([0,1,2][i%3],frac(rand(i)+s.t*.05)*2400-240,120+rand(i+5)*840,.26,0,1,.55);if(an)speedLines({a:.22*nhe,n:20,sp:1.6});
  camera(960+a,540+b,an?1:1);const X=an?lerp(1000,900,clamp(d/.5)):lerp(-330,930,ap),z=lerp(1.7,2.15,ap),m=an?max(0,1-d/.12):lerp(.25,1,seg(ap,.35,.8));glow(X,560,760,'#4f8fff',.35);
  if(!an)vun(1420,540+16*sin(s.t*2),1.25,{tam:ap>.25?'so':'binh',look:[-1,0],keo:.4});
  caDen(X,560+(an?12*sin(s.t*3):0),z,{mieng:clamp(m,0,1),look:[.7,.1],taxi:nhe>0?outBack(nhe):0,bung:an?()=>{dot(0,34,140,'#3a1f7a');vun(lerp(90,0,clamp(d/.4)),38+3*sin(s.t*6),.42,{tam:d<.7?'choang':nhe>.3?'haha':'binh',look:[.8,-.2],manh:0})}:undefined});
  if(an){shock(X+430,560,d,{r:700,c:'#fff4d8'});burst(X+430,560,d,{r:520,n:30,c:['#fff4d8','#ffb39a','#ffffff']})}
  // đèn đường trôi qua như ngồi taxi
  if(nhe>0)for(let i=0;i<4;i++){const x=W+300-frac(i/4+s.t*.35)*(W+700);g.save();fade(nhe);glow(x,130,190,'#ffe27a',.5);dot(x,130,20,'#fff6c0');g.restore()}
  done();if(an)vetDem(1690,210,2,clamp((s.t-s.at('Lần thứ hai')+.1)/.3),'lần 2')},
'di-nho'(s){
  const t2=s.at('Tới nơi'),lan=clamp(s.t/(t2-.1)),toi=s.on('Tới nơi',.7,.2,inOut),ra=s.hit('theo cách'),v=1-toi;nenHong({v:lerp(240,30,toi),dem:.35+.6*lan});lightShafts({a:.3*(1-lan),c:'#ffd8c0'});
  // đàn cùng lặn
  for(let i=0;i<16;i++){const z=.3+.25*rand(i),x=rand(i+4)*2100-90,y=frac(rand(i+8)+s.t*.06*(rand(i)-.4))*1300-100;if(abs(x-960)<520&&abs(y-520)<330)continue;con([0,1,2,6,4][i%5],x+(1-v)*0,y,z,lerp(1.15,.05,toi)+.08*sin(s.t*2+i),1,.95)}
  if(v>.1)speedLines({ang:-PI/2,a:.4*v,n:26,sp:2.4,c:'#bfe0ff'});
  const r=lerp(1.0,0,toi),X=960,Y=lerp(500,470,toi)+14*sin(s.t*2);glow(X,Y,700,'#4f8fff',.35);const dang=ra>-.15&&ra<.2;
  caDen(X,Y,1.75*(dang?1.04:1),{r,look:[.6,.2],taxi:1,mood:0,bung:ra<.1?()=>{dot(0,34,140,'#3a1f7a');vun(0,38,.42,{tam:toi>.5?'lo':'khoai',look:[.6,.5],manh:0})}:()=>dot(0,34,140,'#3a1f7a'),mieng:toi>.8?.12:0});
  // trả khách
  if(ra>=.1){const k=ra-.1,x=X-560-130*outCubic(k/.8),y=Y+20+160*k*k;puff(X-500,Y+20,k,{r:170,c:'#ffd9ae',n:10});vun(x,min(y,760),1.25,{form:'vien',tam:k<.7?'choang':'chan',look:[1,-.4],r:-4*(1-clamp(k/.9))});if(k>.3)text(1060,900,'cảm ơn quý khách!',76,{c:'#ffe27a',outline:14})}
  // thước độ sâu trôi ngược
  g.save();fade(.9);for(let i=0;i<12;i++){const y=1180-frac(i/12+s.t*.22*0+lan*3)*1300;line(1790,y,1790+(i%3?40:80),y,'#ffffff',7)}line(1790,-20,1790,1100,'#ffffff',7);g.restore();if(v>.5)arrow(1700,330,1700,700,'#ffe27a',18,clamp(s.t*1.4));tienCanh('#0c0f48',{l:[[6,30,1040,1.6,.4],[2,1900,60,1.4,.4]]})},
});

// ==== src/37-ao-choang.js
// ================= CHƯƠNG 2c: ÁO CHOÀNG ĐỎ =================
KZ.enter({'cau-tuyet':{type:'cut'},'lon-ao':{type:'iris',x:1500,y:560,len:.5},'nua-lan':{type:'push',dir:'up',len:.45}});
const nenMa=(k=0)=>{bg(mix('#4a1670','#1c0d4a',k),mix('#2a1470','#140c44',k),mix('#140f50','#0a0a34',k),mix('#0a0a36','#050520',k));dai(230,'#7a2f9a33',{seed:3,h:200,n:5});dai(760,'#07062a99',{seed:8,h:500,amp:80,n:4});rai(9,61,-14,(i,x,y,z,r)=>bongPD(i+2,'#3a2080',x,y,.6*z+.2,r,.6));tuyetNho(22,14,40,{r:11})};
KZ.film({
'cau-tuyet'(s){
  const het=s.on('chẳng hút máu',.5,.1),tha=s.on('Nó thả',1.9,.15,inOut),tam=s.on('gấp tám lần',1.4,.2),cau=s.on('để câu tuyết',.6,.2);nenMa(.2);
  const k=lerp(1.5,1,smooth(tha*1.4));camera(lerp(560,960,smooth(tha*1.4)),lerp(470,540,smooth(tha*1.4)),k);const X=430,Y=380+12*sin(s.t*1.6),S=1.05;
  if(het<1){g.save();fade(1-het);glow(X,Y,700,'#ff2f4e',.45);for(let i=0;i<7;i++){const u=frac(s.t*.35+i/7),x=X+700*cos(u*TAU+i),y=Y-60+260*sin(u*TAU*1.0+i*2);at(x,y,.3*sin(s.t*3+i),.8);path('M0 10C-20-20-40-20-60 4C-70-14-100-20-120 0C-90-60-40-70-14-34L-8-52L0-36L8-52L14-34C40-70 90-60 120 0C100-20 70-14 60 4C40-20 20-20 0 10Z','#1a0830');done()}g.restore()}
  glow(X,Y,520,'#ff5f8a',.35);
  // sợi dây: cong khắp khung, đo bằng 8 lần thân
  const D=u=>{const a=[X+80,Y+230],b=[X+330,1010],c=[1180,940],d=[1620,470];const q=1-u;return[q*q*q*a[0]+3*q*q*u*b[0]+3*q*u*u*(c[0]+300)+u*u*u*d[0],q*q*q*a[1]+3*q*q*u*b[1]+3*q*u*u*(c[1]+200)+u*u*u*d[1]+14*sin(s.t*1.6+u*7)*u]};
  if(tha>0){g.beginPath();for(let i=0;i<=60;i++)g.lineTo(...D(i/60*tha));pen('#ff9fb833',30);g.beginPath();for(let i=0;i<=60;i++)g.lineTo(...D(i/60*tha));pen('#ffd1dc',9);
    for(let i=0;i<34;i++){const u=(i+1)/36;if(u>tha)break;const[x,y]=D(u),p=clamp((s.t-s.at('Nó thả')-u*1.5)*2);line(x,y,x+(i%2?14:-14),y+16,'#ffd1dc',4);if(i%2===0&&p>0){const R=(9+9*rand(i))*outBack(p);dot(x,y,R,'#fff4d8');dot(x+R*.7,y+R*.4,R*.7,'#ffd9ae')}}
    // tám đoạn thân
    if(tam>0)for(let i=0;i<8;i++){const q=outBack(clamp(tam*8-i)),[x,y]=D((i+.5)/8),[x2,y2]=D((i+.95)/8);if(q>0){dot(...D((i+1)/8),15*q,'#ffe27a');at(x,y,atan2(y2-y,x2-x),q);oval(0,0,86,40,'#ff5f8a55');done()}}
    if(tam>.13&&tam<.9){const n=clamp(floor(tam*8)+1,1,8),[x,y]=D((n-.5)/8);text(clamp(x+(n<4?-10:0),560,1700),n<4?y+(n<3?0:-110):y-120,String(n),110,{c:'#ffe27a',outline:18})}
    if(tha>.96){const[x,y]=D(1);vun(x+20,y+70,1.25+.1*cau,{tam:cau>.2?'so':'lo',look:[-1,.1],r:.12*sin(s.t*5)})}}
  mucMa(X,Y,S,{xoe:lerp(.75,.32,tha)+.06*sin(s.t*2),look:[lerp(0,.9,tha),lerp(.2,.7,tha)],mood:het<.5?-1:0,r:.13*sin(s.t*8)*bump(s.t,s.at('chẳng hút'),s.at('chẳng hút')+.15,s.at('ai')+.1,s.at('ai')+.4)});
  // răng nanh giả rớt ra
  const hr=s.hit('chẳng hút máu');if(hr<1.2){const y=Y+70+(hr>0?700*hr*hr:0);at(X,y,hr>0?hr*3:0);path('M-46 0H46L34 14L26 58L14 14H-14L-26 58L-34 14Z','#ffffff');done()}
  if(tam>.9)tag(1240,190,'dài gấp 8 thân',{p:clamp((tam-.9)*10),size:72,b:'#d3476a'});done()},
'lon-ao'(s){
  const vo=s.on('vo thành viên',.7,.25),bo=s.hit('một cái bóng'),lat=s.on('lật ngược',.8,.15,inOut),nh=s.on('đầu tay',.4,.3);
  const canh=s.at('Con mực lật')-.05;nenMa(.5);
  if(s.t<canh){ // cận hai đầu tay vo viên
    const q=s.t*4,X=960,Y=560;glow(X,Y,640,'#ff7fa0',.3);camera(960,540,1+.05*s.t);
    for(const d of[-1,1]){const ex=X+d*(210+26*cos(q)),ey=Y+d*46*sin(q);for(let j=3;j>=0;j--){g.beginPath();g.moveTo(X+d*1150,Y+330-j*4);g.bezierCurveTo(X+d*800,Y+500,X+d*560,Y+d*30*sin(q)+160,ex,ey);pen(['#ff7a6b','#c22a4f','#7a1238','#2a0720'][j],[26,96,124,140][j])}for(let i=1;i<7;i++){const u=i/7,a=ex+d*u*560,b=ey+u*u*280+40;dot(a,b-10,24-u*4,'#ffb08a');dot(a,b-10,11,'#7a1238')}dot(ex,ey,58,'#c22a4f');dot(ex-8,ey-10,38,'#ff7a6b')}
    // chất nhầy
    for(let i=0;i<9;i++){const a=i/9*TAU+q*.5,R=lerp(330,190,vo);curve(X+cos(a)*R,Y+sin(a)*R*.8,X+cos(a+.5)*R*1.15,Y+sin(a+.5)*R,X+cos(a+1)*R,Y+sin(a+1)*R*.8,i%2?'#ffc9e0cc':'#ffffffaa',lerp(18,34,vo))}
    vun(X+18*cos(q),Y+12*sin(q),lerp(2.1,1.5,vo),{form:vo>.55?'vien':'bong',tam:'choang',r:q*.25,bep:.25*sin(q)});if(vo>.3){dot(X,Y,lerp(320,205,vo),'#ffc9e044');ring(X,Y,lerp(320,205,vo),'#ffe9f3cc',9)}
    if(bo>-.2){const k=(bo+.2)/1.1,x=lerp(3300,-1500,k);g.save();fade(.82);at(x,430,0,2.9);path('M-420 0C-300-150 60-190 330-20L430-120L420 140L330 40C60 170-300 150-420 0Z','#04031a');done();g.restore();dim(.35*bump(bo,-.2,.1,.6,.9),'#04031a')}done()}
  else{const X=960,Y=640;glow(X,Y,720,'#3fb8ff',.25+.25*lat*nhip(s.t,1.6));if(lat>.5)rays(X,Y-120,{c:'#6fd8ff',a:.13,n:18});
    // kẻ săn khổng lồ lùi ra
    const lui=s.on('nhấp nháy',.9,.2);at(lerp(1500,2050,lui),300,0,1.6);canCau(0,0,1,{ham:.5*(1-lui),look:[-.9,.5],den:.7});done();
    mucMa(X-200,Y,1.55,{lat,xoe:.9,look:[.8,-.5],chop:lat>.6?max(.4,nh):0,mood:-1,r:.05*sin(s.t*24)*(1-lui)});
    vun(X-200+290,Y+250+20*sin(s.t*3),.9,{form:'vien',tam:'choang'})}},
'nua-lan'(s){
  const nu=s.on('nửa lần',.4,.1),mat=s.on('mất nửa người',.5,.2),con0=s.on('đốm xanh',.7,.2),v=s.t;nenMa(.75);
  // tay mực còn lại ở mép trên
  for(let i=0;i<4;i++){const x=300+i*430,w=20*sin(s.t*2+i),l=lerp(300,70,clamp(s.t/1.6));curve(x,-60,x+w,l*.5,x+w*2-20,l,'#7a1238',64);curve(x,-60,x+w-6,l*.5,x+w*2-26,l,'#c22a4f',40);dot(x+w*2-20,l,24,'#6fd8ff');glow(x+w*2-20,l,120,'#6fd8ff',.7)}
  const kx=lerp(1,1.12,s.p)+.24*con0;camera(lerp(960,900,con0),lerp(540,640,con0),kx);
  const y=lerp(80,600,outCubic(clamp(v/1.4)))+14*sin(s.t*2);
  // nửa kia vỡ vụn
  for(let i=0;i<16;i++){const k=clamp((v-.25-i*.03)/1.8),x=1030+k*(180+520*rand(i)),yy=lerp(260,y-60,clamp(k*2))+k*k*(300+300*rand(i+4))-120*k;g.save();fade(1-k);dot(x,yy,(22+20*rand(i+2))*(1-k*.4),['#fff4d8','#ffd9ae','#f79d84'][i%3]);g.restore()}
  if(con0>0){glow(880,y+110,760*con0,XANH,.55);rays(880,y+110,{c:XANH,a:.12*con0,n:16,r:900})}
  vun(880,y,2.3,{form:'nua',tam:v<1.2?'choang':con0>.4?'haha':mat>.2?'lo':'binh',look:con0>.1?[0,1]:mat>0?[1,.1]:[.4,0],core:1+con0*.5,r:v<1.2?(1.2-v)*2:0,keo:.4*(1-clamp(v/1.4))});
  done();if(nu>0)vetDem(1500,300,2,1,'2 lần rưỡi',nu)},
});

// ==== src/40-nua-dem.js
// ================= CHƯƠNG 3: NỬA ĐÊM =================
KZ.enter({'sua-ong':{type:'wipe',dir:'left',len:.6}});
KZ.film({
'sua-ong'(s){
  nenDem({v:26,anh:'#19c9a9'});const dai0=s.on('dài mãi',2,.2,inOut),ten=s.on('sứa ống',.5),b=s.on('lo bơi',.35),m=s.on('bắt mồi',.35),t=s.on('tiêu hóa',.35),vao=outCubic((s.t+.5)/1.8);
  const quay=s.t*.05,F=u=>{const a=-2.5+u*TAU*1.95+quay,r=lerp(1,.24,u);return[960+cos(a)*r*790+(1-vao)*900,545+sin(a)*r*430+10*sin(u*30-s.t*2)]};
  // máy: đầu dây → toàn thân → lướt dọc dây → ghé từng tổ làm việc
  const luot=seg(s.t,s.at('cả một tập thể')-.2,s.at('cả một tập thể')+.7,inOut),h=F(0),U=[.17,.075,.56,.30],mb=seg(s.t,s.at('lo bơi')-.45,s.at('lo bơi')+.15,inOut),mm=seg(s.t,s.at('bắt mồi')-.45,s.at('bắt mồi')+.15,inOut),mt=seg(s.t,s.at('tiêu hóa')-.45,s.at('tiêu hóa')+.15,inOut);
  let uc=lerp(.62,.30,seg(s.t,s.at('cả một tập thể')-.2,s.at('lo bơi')-.3));const pc=F(uc),p1=F(.07),p2=F(.545),p3=F(.30);let cx=lerp(lerp(h[0]+150,960,dai0),pc[0],luot),cy=lerp(lerp(h[1]+40,540,dai0),pc[1],luot),k=lerp(lerp(2.2,1,dai0),1.9,luot);
  cx=lerp(cx,p1[0]+40,mb);cy=lerp(cy,p1[1]+40,mb);k=lerp(k,2.3,mb);cx=lerp(cx,p2[0],mm);cy=lerp(cy,p2[1]+70,mm);k=lerp(k,2.6,mm);cx=lerp(cx,p3[0],mt);cy=lerp(cy,p3[1],mt);k=lerp(k,2.5,mt);camera(cx,cy,k);
  const on=b>0||m>0||t>0;suaOng(F,{n:104,s:lerp(.82,.9,dai0),sang:on?[b*(1-m)+.1+m*0,m*(1-t)+.1,t+.1]:[1,1,1]});
  if(mb>0&&mm<1)for(let i=0;i<14;i++){const u=frac(s.t*1.2+i/14),p=F(.01+.12*rand(i));g.save();fade((1-u)*mb*(1-mm));ring(p[0]+90*u,p[1]-(60+90*u)*(i%2?1:-1),7+9*u,'#d8ffff',3);g.restore()}
  if(mm>0&&mt<1){for(let i=0;i<3;i++){const q=clamp((s.t-s.at('bắt mồi')+.5-i*.12)/.7),x=p2[0]+[-70,60,0][i]+(1-q)*(i%2?260:-260),y=p2[1]+[96,118,64][i]+(q>=1?5*sin(s.t*30+i):0);tom(x,y,.15,{dir:i%2?-1:1,look:[0,-1]});if(q>=1)ring(x,y,30+4*sin(s.t*9),'#ffb0f0',4)}}
  if(mt>0)for(let i=0;i<16;i++){const u=frac(s.t*.5+i/16),p=F(lerp(.36,.24,u));dom0(p[0],p[1],4+3*rand(i),{a:mt*.9});dot(p[0]+5,p[1]+3,4,'#ffd9ae')}
  const vx=lerp(h[0]-40,1775,dai0),vy=lerp(h[1]+185,600,dai0)+24*sin(s.t);if(luot<.5)vun(vx,vy,lerp(.95,.8,dai0),{tam:dai0>.3?'haha':'binh',look:[-.9,.5*sin(s.t*1.6)],form:'nua'});else vun(cx+240/k*1.9+30,cy+150/k*1.9+10*sin(s.t*2),.36,{tam:m>0&&t<=0?'so':'haha',look:[-.9,-.7],form:'nua'});done();
  tag(300,930,'sứa ống',{p:ten*(1-mb),size:84,b:'#d3476a'});const L=[['bơi',m>0?0:b],['bắt mồi',t>0?0:m],['tiêu hóa',t]];L.forEach(([w,p],i)=>{if(p>0)tag(380,900,w,{p,size:120,b:['#1f6fc8','#a03a9e','#c8641f'][i]})})},
'ca-can-cau'(s){
  const mieng=s.on('cái miệng',.7,.3,outBack),nuoi=s.on('nuôi vi khuẩn',.7,.4,outBack),X=1230,Y=575,S=1.34;bg('#070b34','#0d1048','#190f4c');dai(640,'#2a1468aa',{seed:6,h:500,amp:90,n:4});rai(9,71,-20,(i,x,y,z,r)=>bongPD(i*2,'#232a80',x,y,.6*z+.2,r,.6));
  const th=s.t-s.at('cái miệng'),tap=max(bump(th,.95,1.15,1.2,1.5),bump(th,2.2,2.4,2.45,2.75)),lx=X-360*S+18*S*sin(s.t*1.7),ly=Y-300*S;glow(lx,ly,900,'#b8ff6a',.30+.2*mieng);
  // trước khi lộ mặt chỉ thấy viền
  g.save();fade(.06+.94*clamp(mieng));canCau(X,Y+10*sin(s.t*1.4),S,{ham:.12+.8*clamp(mieng)*(1-.75*tap)+.06*sin(s.t*3)*mieng,look:[-.9,mieng>.5?.7:0]});g.restore();if(mieng<.6){glow(lx,ly,200,'#f3ffb0',.8);dot(lx,ly,44,'#eaff7a');dot(lx-10,ly-12,13,'#fff')}
  const vx=lerp(560,640,s.p);vun(mieng>.4?590:640,mieng>.4?760-340*nuoi*0:560,.8,{form:'nua',tam:mieng>.3?'so':'khoai',look:mieng>.3?[1,-.2]:[.6,-1],r:mieng>.3?.05*sin(s.t*38):0});
  if(nuoi>0){const cx=300,cy=380,R=265*nuoi;poly([[lx-20,ly-40],[lx-20,ly+40],[cx+R*.7,cy+R*.6],[cx+R*.75,cy-R*.6]],'#eaff7a55');dot(cx+8,cy+12,R+16,'#05082a88');dot(cx,cy,R+14,'#eaff7a');clip(()=>g.arc(cx,cy,R,0,TAU),()=>{box(0,0,700,800,vgrad(110,650,'#3f7a1c','#a8d83a','#eaff7a'));for(let i=0;i<9;i++)dot(60+rand(i)*500,120+rand(i+4)*520,40+40*rand(i+2),'#c8f05a66');for(let i=0;i<9;i++){const x=cx-170+(i%3)*170+14*sin(s.t*2+i),y=cy-170+floor(i/3)*165+12*sin(s.t*3+i*2);glow(x,y,110,'#fffff0',.55+.4*nhip(s.t,1.4,i));bacteria(x,y,.62,{c:['#7df6ff','#fff27a','#9dffb0'][i%3],rot:.5*sin(i*2+s.t),seed:i,mood:0,open:.2+.3*nhip(s.t,2,i)})}});ring(cx,cy,R,'#ffffff',9)}
  vignette(.35,'#03041c')},
});

// ==== src/45-nua-dem-2.js
// ================= CHƯƠNG 3b: NỬA ĐÊM, CÁC CẢNH CÒN LẠI =================
KZ.enter({'mot-nghin':{type:'fade',c:'#050318',len:.32},'bay-sau':{type:'push',dir:'left',len:.5},'bon-xe-buyt':{type:'cut'},'nha-chuyen-phat':{type:'push',dir:'up',len:.5},'o-re':{type:'zoom',x:1330,y:880,len:.6},'ke-rang':{type:'cut'}});
const denDem=(o={})=>nenDem({mau:['#060a34','#090a36','#0b0830'],...o});
KZ.film({
'mot-nghin'(s){
  const khep=s.on('mặt trời',1.2,.6,inOut),tu=s.on('Nước lạnh',.7,.3,outBack),mo=seg(s.t,s.at('Nước lạnh')+.1,s.at('Nước lạnh')+.8);denDem({v:50});
  // khe sáng cuối cùng khép lại như mí mắt
  const h=lerp(330,2,khep);g.save();fade(1-tu);glow(960,60,1100,'#6fa8ff',.5*(1-khep));g.beginPath();g.moveTo(-60,60);g.quadraticCurveTo(960,60-h*1.2,1980,60);g.quadraticCurveTo(960,60+h*1.5,-60,60);g.closePath();fill(vgrad(-200,420,'#d8f4ff','#6fa8ff','#2a4ac0'));if(khep>.92)curve(-60,60,960,70,1980,60,'#6fa8ff',9);for(let i=0;i<11;i++){const x=200+i*152;curve(x,66+h*.7*sin((i+1)/12*PI),x,96+h*.7*sin((i+1)/12*PI),x+(i-5)*8,122+h*.7*sin((i+1)/12*PI),'#4f7ae0',8)}g.restore();
  const vx=lerp(960,960,tu);if(tu<=0){glow(vx,600,620,XANH,.18+.22*khep);vun(vx,600+20*sin(s.t*2),2.2,{form:'nua',tam:khep>.5?'so':'lo',look:[0,-1],keo:.5});tag(400,560,'1.000 m',{p:s.t*2.4-.2,size:110,b:'#1b0b3a',c:'#ffe27a'})}
  else{glow(960,560,900,'#9fd8ff',.45*mo);tuLanh(960,560,lerp(.2,1.06,tu),mo,()=>{ // kệ trên: rau, kệ giữa: Vụn, kệ dưới: dưa
      for(let i=0;i<3;i++){at(-150+i*130,-168);[()=>{oval(0,-44,46,46,'#5fd07a');oval(-10,-52,28,28,'#a6f08a');curve(0,-90,10,-110,26,-112,'#2a8a4a',8)},()=>{box(-34,-110,68,110,'#ff9a3d',10);box(-34,-84,68,30,'#fff4d8')},()=>{box(-26,-120,52,120,'#ff5f7a',12);box(-14,-146,28,30,'#ffffff',6)}][i]();done()}
      vun(-14,2+3*sin(s.t*22),.82,{form:'nua',tam:'lo',look:[.2,.1]});for(let i=0;i<5;i++){const u=frac(s.t*.6+i/5);g.save();fade((1-u)*.8);dot(40+u*110,10-u*50,10+22*u,'#ffffff');g.restore()}
      at(-20,330);khoi('M-160 0C-170-120 170-120 160 0Z','#2fae5a',()=>{for(let i=0;i<7;i++)line(-150+i*50,-130,-160+i*54,10,'#1a7a3f',14)});done()});
    if(mo>.7)tag(1590,300,'khoảng 4 °C',{p:(mo-.7)*3.3,size:80,b:'#1f6fc8'});for(let i=0;i<16;i++){const u=frac(rand(i)+s.t*.25);g.save();fade(mo*(1-u)*.8);spark(500+rand(i+3)*920+60*u,980+u*70-rand(i+8)*880,20,'#ffffff',s.t+i);g.restore()}}},
'co-nguoi-dap'(s){
  const thap=s.on('thắp một',.35,.1),tl=s.hit('cả bóng đêm'),R=max(0,tl+.25)*1500;denDem({v:12});const kz0=seg(s.t,s.at('thắp một')-.7,s.at('thắp một')+.1,inOut);camera(960,lerp(560,540,kz0),lerp(1.55+.1*s.t,1,kz0));
  const L=[[250,300,0,.95,'#6ff3ff'],[1660,260,1,1.0,'#c69bff'],[1420,850,2,.95,'#ff9df0'],[300,850,3,.9,'#8affb0'],[700,170,4,.6,'#ffe27a'],[1180,180,5,.6,'#6ff3ff'],[1760,620,6,.8,'#8affb0'],[80,560,2,.7,'#ff9df0'],[690,960,5,.7,'#c69bff'],[1130,980,4,.75,'#ffe27a']];
  for(let i=0;i<5;i++){const r=R-i*150;if(r>0&&r<1700)ring(960,560,r,alpha(['#6ff3ff','#c69bff','#8affb0','#ffe27a','#ff9df0'][i],.55*(1-r/1700)),26)}
  L.forEach(([x,y,k,z,c],i)=>{const d=hypot(x-960,y-560),a=smooth((R-d)/220),p=a*(.75+.25*sin(s.t*3+i*2));at(x,y+12*sin(s.t+i),0,z);if(a>0)glow(0,0,330,c,.6*p);const q=.16+.84*a;g.save();fade(q);
    [()=>caDen(0,0,.85,{dir:-1,seed:i,look:[.6,.1],c:'#2f8fd8'}),()=>sua(0,-40,1.15,{c:'#c69bff',smile:.8}),()=>mucNho(0,0,.95,{c:'#ff7fd0',sang:p}),()=>{suaOng(u=>[-230+u*470,50*sin(u*6+s.t)],{n:26,s:.62,c:'#8affb0'})},()=>trungTia(0,0,1.1,{c:0,sang:p}),()=>sua(0,-40,.95,{c:'#6fe0ff'}),()=>tom(0,0,.85,{dir:-1,c:'#3fd08a'})][k]();g.restore();if(a>0&&a<1)burst(0,0,a*.8,{r:260,c:[c,'#ffffff'],n:16});done()});
  const thu=thap>0?0:max(bump(s.t,.55,.65,.7,.95),bump(s.t,1.5,1.6,1.65,1.95)),b=max(thap,thu*.5)*(1+.1*sin(s.t*5));if(thu>0||s.t>.7&&s.t<1.5)puff(960,860,s.t-.72,{r:120,c:'#8f9ce0'});puff(960,860,s.t-1.7,{r:120,c:'#8f9ce0'});glow(960,700,760*b,'#ffe27a',.55);if(thap>0)rays(960,690,{c:'#ffe27a',a:.13*thap,n:14,r:760});domBien(960,560,2.15,{glow:lerp(.08+.6*thu,1.15,thap),shut:thu>0?1:undefined,look:tl>0?[sin(s.t*2.4),-.2]:[0,.7],open:tl>0?.7:.05,smile:1,rh:[lerp(86,60,thap),lerp(50,84,thap)]});
  // những cặp mắt lạ chớp trong bóng đêm, lúc Đom chưa bật được đèn
  if(tl<0)for(let i=0;i<8;i++){const q=bump(s.t,.15+i*.34,.3+i*.34,1.35+i*.34,1.55+i*.34),x=[560,1380,480,1450,640,1300,430,1490][i]+18*sin(s.t*1.3+i),y=[390,360,700,650,250,820,520,480][i];if(q>.02){g.save();g.translate(x,y);g.scale(1,q);eyes(0,0,24,{gap:2.6,look:[(960-x)/420,(560-y)/420],shut:0,c:['#b8ffe0','#ffe9a0','#ffc8f0'][i%3],iris:'#1a0f40'});g.restore()}}done()},
'bay-sau'(s){
  const cua=s.on('và nhận ra',.6,.3,inOut),ba=s.hit('thì ba con'),bi=s.on('ba con biết',.4,0);denDem({v:20,anh:'#2a7ad8'});
  if(cua<1){ // máy quay thả dây giữa biển đêm
    g.save();fade(1-cua);const X=700,Y=500+16*sin(s.t*1.4);line(X,-40,X,Y-170,'#c9d6f2',12);poly([[X+190,Y-60],[2300,Y-560],[2300,Y+560],[X+190,Y+60]],hgrad(X,1900,'#fff6c8cc','#fff6c800'));for(let i=0;i<6;i++){const x=2200-frac(i/6+s.t*.16)*1500,y=300+rand(i)*520;con([1,5,4,0,3,2][i],x,y,.62,0,-1,smooth((2050-x)/200)*smooth((x-880)/90))}
    at(X,Y);box(-230,-150,400,300,'#0d1a4a',40);box(-240,-160,400,300,'#ffc93d',40);box(-240,-160,400,70,'#fff0a0',40);box(-200,-60,170,150,'#1b1b52',18);clip(()=>g.roundRect(-190,-50,150,130,12),()=>{box(-200,-60,170,150,'#0f5f9c');fish(-115+20*sin(s.t*3),15,.55,{c:'#8affb0',f:'#ffffff'})});dot(170,0,104,'#26346e');dot(170,0,78,'#0a1038');dot(170,0,52,'#2f6fd8');dot(150,-22,17,'#ffffff');if(sin(s.t*6)>0)dot(-190,-116,17,'#ff2f4e');text(-96,-114,'REC',46,{c:'#7a1f1f'});for(const d of[-1,1])box(-120+d*90-20,140,40,70,'#b9861f',10);done();g.restore();
    if(cua<=.02)tag(520,900,'17 năm quay',{p:s.on('mười bảy năm',.5),size:84,b:'#1b0b3a',c:'#ffe27a'})}
  if(cua>0){const N=[[330,'#6ff3ff'],[750,'#c69bff'],[1170,'#ffe27a'],[1590,'#ff6a7a']];N.forEach(([x,c],i)=>{const k=outBack(clamp(cua*1.5-i*.16)),on=i<3?clamp((ba+.1-i*.28)/.3):0,ran=i===3?clamp((ba-.7)/.5):0;if(k<=0)return;const Y=lerp(1300,540+(i%2?50:-50),k)+8*sin(s.t*1.6+i);if(on>0)glow(x,Y,400,c,.75*on);dot(x+10,Y+14,222,'#02031c99');dot(x,Y,218,on>.5?c:i===3&&ran>.5?'#ff6a7a':'#6f7fb8');dot(x,Y,200,mix('#0a1038',c,.28*on));
      clip(()=>g.arc(x,Y,200,0,TAU),()=>{for(let j=0;j<8;j++)dot(x-180+rand(j+i*9)*360,Y-180+frac(rand(j+i)+s.t*.04)*360,4,'#ffffff77');g.save();fade(.35+.65*max(on,i===3?.8:0));if(on>0)glow(x,Y,190,c,.7*on);if(i===0)sua(x,Y-40,1.05,{c:'#6fe0ff',smile:on?.9:0,sang:on});if(i===1)mucNho(x+20,Y,.8,{c:'#c06bff',sang:on});if(i===2)canCau(x+34,Y+30,.36,{den:on,ham:.3+.3*on});g.restore();
        if(i===3){const w=ran*7*sin(s.t*40);at(x+w,Y,0,1+.10*ran);khoi('M-130 0C-120-110 60-130 120-20C130 80-60 120-130 0Z',mix('#8f9cc8','#ff4f5e',ran),()=>oval(0,70,140,50,mix('#5c6896','#c02040',ran)));path('M112-10L176-66L172 60Z',mix('#7a88b8','#e0405a',ran));eyes(-40,-22,26,{gap:2.6,shut:ran>.3?1:undefined,mood:-ran,look:[-.4,0]});mouth(-44,28,36,{smile:-.6*ran,open:0});done();if(ran>.2)for(let j=0;j<3;j++){const u=frac(s.t*1.4+j/3);dot(x+100+u*60,Y-90-u*50+j*20,9*(1-u),'#bfe6ff')}}});ring(x,Y,200,'#ffffff55',5)});
    const e=clamp((ba-.75)/.35);if(e>0)tag(960,960,'3 trên 4 con',{p:e,size:84,b:'#1b0b3a',c:'#ffe27a'})}},
'bon-xe-buyt'(s){
  const nam=s.on('ước chừng',1.2,.3,inOut),bus=s.at('bốn chiếc xe'),mot=s.on('tính là một con',.5,.3),dx=0;denDem({v:14,anh:'#1f8fd8'});box(-200,900,W+400,400,'#0c0f3c');box(-200,900,W+400,12,'#3a4aa8');for(let i=0;i<9;i++)box(-60+i*240-frac(s.t*.0)*240,985,130,12,'#ffe27a99',6);
  camera(lerp(620,960,nam),lerp(470,540,nam),lerp(1.65,1,nam));
  const L=lerp(700,1740,nam);suaOng(u=>[90+u*L,300+60*sin(u*7-s.t*1.1)+26*sin(u*13+s.t)],{n:86,s:.98,sang:[1,1,1]});
  for(let i=0;i<4;i++){const k=outBack(clamp((s.t-bus+.5-i*.17)/.4));if(k>0){const w=i===3?.92:1;xeBuyt(312+i*436-(i===3?6:0),lerp(1300,922,k),1.02,i)}}
  if(nam>.6)ruler(90,530,1740,mot>0?'':'khoảng 47 m',{p:(nam-.6)*2.5,size:92,up:false,c:'#ffe27a'});
  // thẻ căn cước: một con
  if(mot>0){at(960,560,-.05+.03*sin(s.t*3),outBack(mot)*1.05);box(-310,-170,640,360,'#02031c99',26);box(-320,-180,640,360,'#e8fbff',26);box(-320,-180,640,78,'#d3476a',26);if(mot>.6)text(0,-140,'giấy khai sinh',50,{c:'#ffffff'});box(-290,-80,190,230,'#0a1a5a',14);clip(()=>g.roundRect(-290,-80,190,230,14),()=>{suaOng(u=>[-270+u*330,30-90*u+30*sin(u*7+s.t*2)],{n:24,s:.5})});if(mot>.6)text(100,-10,'số con: 1',84,{c:'#123a6a'});for(let i=0;i<2;i++)line(-60,70+i*40,260-i*90,70+i*40,'#9fb8d8',10);done()}
  done()},
'nha-nhot'(s){
  const rt=s.at('rơi trúng'),d=s.t-rt,that=s.on('Nhà thật',.4,.1),nh=s.on('của một con vật',.8,.2,inOut);denDem({v:40});const[a,b]=shake(d>0?26*exp(-d*5):0,s.t);
  camera(lerp(960,960,nh)+a,540+b,1);
  if(nh<1){g.save();g.translate(-nh*1700,0);fade(1-nh*.6);const ny=d<0?lerp(-420,560,inCubic(clamp(s.t/rt))):600+30*exp(-d*3)*sin(d*14);glow(960,ny,620,'#7fd8ff',.3);vun(960,d<0?690+10*sin(s.t*3):720,1.8*(1),{form:'nua',tam:d<-.5?'binh':d<.7?'so':'chan',look:d<0?[0,-1]:[.4,-.8],bep:d>0?.6*exp(-d*4)*cos(d*16):0});nhaNhay(960,ny-40,1.55,{ban:.35,xep:d>0?.35*exp(-d*4):0});if(d>0){burst(960,560,d,{r:620,n:34,c:['#bfeaff','#ffffff','#ffd9ae']});shock(960,600,d,{r:900,c:'#bfeaff'})}
    if(that>0){at(1330,330,.12,outBack(that));box(-140,-60,280,120,'#ffd23a',14);box(-128,-48,256,96,'#fff0a0',10);if(that>.6)text(0,2,'số nhà 1',54,{c:'#7a1f50'});done()}g.restore()}
  if(nh>0){g.save();g.translate((1-nh)*1700,0);glow(960,500,800,'#6fdcff',.32);
    // ngón út so với chủ nhà
    at(700,1130,-.08,1.35);khoi('M-96 60C-104-160-104-330-84-470C-66-560 66-560 84-470C104-330 104-160 96 60Z','#ffc79a',()=>{oval(80,-200,60,420,'#f0a070');for(const Y of[-190,-170])curve(-90,Y,0,Y+26,90,Y,'#e08a5a',7)});khoi('M-52-420C-56-530 56-530 52-420C40-380-40-380-52-420Z','#ffe6d8',()=>oval(-14,-480,16,40,'#ffffff'));done();
    auTrung(1470,470+18*sin(s.t*2.4),1.42,{dir:1,look:[-.6,.4],smile:.9,open:.2});if(nh>.8)tag(1370,800,'cỡ ngón tay út',{p:(nh-.8)*5,size:80,b:'#1f6fc8'});g.restore()}
  done()},
'nha-chuyen-phat'(s){
  const ban=seg(s.t,0,s.at('lưới lọc tắc')+.3),di=s.on('chủ nhà bỏ đi',1.3,.1,inOut),xe=s.on('xẹp xuống',.8,.2,inOut),lao=s.hit('lao thẳng'),L=smooth((lao+.2)/.5);denDem({v:lerp(20,60,L)});
  if(L>0){speedLines({ang:-PI/2,a:.55*L,n:44,sp:4,c:'#bfeaff',len:420});for(let i=0;i<9;i++){const y=1200-frac(i/9+max(0,lao)*1.5)*1400;g.save();fade(L);line(1730,y,1730+(i%3?60:130),y,'#ffe27a',9);g.restore()}}
  // ngày và đêm trôi qua
  const [a,b]=shake(8*L,s.t),y=lerp(500,440,xe)+lerp(0,130,L)+16*sin(s.t*2);camera(960+a,540+b,lerp(1,1.12,L));
  if(di<1){const q=s.t/s.at('chủ nhà bỏ đi');g.save();fade(1-di);for(const k of[0,1]){const an=q*TAU*.5+k*PI+PI*1.1;const mx=960+cos(an)*860,my=560+sin(an)*560;if(sin(an)<0)k?moon(mx,my,52):sun(mx,my,52)}g.restore()}
  glow(960,y,760,'#7fd8ff',.35);vun(lerp(1180,960,xe),y+lerp(330,-230*0+330,xe),lerp(1.1,1.35,L),{form:'nua',tam:L>.3?'so':ban>.9?'luom':'binh',look:[lerp(-.6,0,xe),L>.3?1:-1],keo:2*L});
  nhaNhay(960,y,lerp(1.18,1.3,xe),{ban,xep:xe,r:.05*sin(s.t*(L>.3?16:2))});if(xe>.4)for(let i=0;i<5;i++)curve(960-240+i*120,y+110,960-120+i*60+20*sin(s.t*14+i),y+190,960+(i-2)*16,y+270,'#e6f8ffcc',8);
  if(di<1){const X=lerp(960,2300,inCubic(di)),Y=y-30-260*di;auTrung(X,Y,.95,{look:[di>.05?.9:-.3,.2],mood:di<=0&&ban>.8?1:0,smile:ban>.8&&di<=0?-.5:.7,tui:di>0?1:0,r:-.12*di})}
  // vết thử: tay phủi rác
  if(ban>.85&&di<.3)tag(420,250,'tắc rồi!',{p:(ban-.85)*7*(1-di*3),size:84,b:'#c8641f'});done()},
'den-cau'(s){
  const co=s.on('Có một',.4,.2),vay=s.on('vẫy vẫy',.4,.2);denDem({v:20,anh:'#0f4a6a'});dim(.35,'#02031a');const q=s.t*(vay>0?3.4:2),lx=930+90*sin(q)*(.5+vay*.7),ly=430+34*cos(q*2),p=.75+.25*sin(s.t*2.2);
  glow(lx,ly,1050,'#b8ff6a',.40*p);glow(lx,ly,430,'#eaff9a',.55);
  // bóng con cá: chỉ thấy viền và răng nhấp nháy
  g.save();fade(.10+.09*p);canCau(1330,770,1.5,{ham:.35,den:0,lx:(lx-1330)/1.5-18*sin(s.T*1.7),ly:(ly-770)/1.5-16*cos(s.T*2.1)});g.restore();for(let i=0;i<8;i++){const h=80+50*rand(i+11);g.save();fade(.32*p*smooth((s.p-.15)*3));path(`M${880+i*70} ${730+i*13}q6 ${h*.6} 24 ${h}q22-${h*.6} 24-${h-4}z`,'#d8ffb0');g.restore()}
  // cần câu từ trên thò xuống
  g.beginPath();g.moveTo(1195,377);g.bezierCurveTo(1165,140,880,125,lx,ly-40);pen('#5a2a78',20);g.beginPath();g.moveTo(1191,375);g.bezierCurveTo(1160,136,878,121,lx-4,ly-42);pen('#b86ad0',6);for(let i=0;i<5;i++)curve(lx,ly,lx-46+i*23,ly+70,lx-66+i*33+14*sin(s.t*4+i),ly+118,'#c8f06a',7);dot(lx,ly,60,'#4f7a1c');dot(lx,ly,52,'#eaff7a');dot(lx-14,ly-16,16,'#ffffff');eyes(lx,ly+4,11,{gap:2.6,iris:'#3a5a10'});mouth(lx,ly+22,18,{smile:1,c:'#3a5a10'});
  // hai kẻ mê đèn
  const f=smooth(s.t/2.6);fish(lerp(60,560,f),lerp(560,520,f)+10*sin(s.t*4),1.9,{c:'#ff9a5a',f:'#ffe27a'});if(f>.6)for(let i=0;i<2;i++)text(520+i*70,360-i*50+8*sin(s.t*4+i),'♥',50+i*14,{c:'#ff7fb0',qa:false});vun(300,850+12*sin(s.t*2),1.15,{form:'nua',tam:vay>.4?'lo':'khoai',look:[.8,-.7]});
  tag(340,190,'2.000 m',{p:s.t*2.4-.2,size:110,b:'#1b0b3a',c:'#ffe27a'})},
'o-re'(s){
  const can=s.hit('nó cắn vào'),d=can>0,mach=s.on('chung cả mạch máu',1.1,.2),re=s.on('Ở rể',.5,.2),nh=1+.05*max(0,sin(s.t*5.2))*mach;bg('#1a0a44','#2a0f5a','#120832');glow(960,200,1200,'#a83ac0',.35);
  // bụng cá cái: một ngọn đồi tím lớn phía trên
  at(960,40,0,nh,nh);khoi('M-1300-400H1300V120C1000 420 500 520 0 500C-500 520-1000 400-1300 100Z','#7b2fa0',()=>{oval(0,420,1300,170,'#3d1466');oval(-300,60,900,120,'#a84ac0');for(let i=0;i<30;i++){const x=-1000+rand(i)*2000,y=-20+rand(i+9)*420;dot(x,y,14+18*rand(i+3),i%2?'#d15bc0':'#210a40');dot(x-5,y-6,7,'#ffc2f0')}});path('M-1300 120C-1000 420-500 520 0 500C500 520 1000 400 1300 100','#ffb6ec99',12);
    if(mach>0){for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.42,L=(260+90*rand(i))*mach,x0=60,y0=470;g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(x0+cos(a)*L*.3,y0+sin(a)*L*.5,x0+cos(a+.4)*L*.8,y0+sin(a+.4)*L*.7,x0+cos(a)*L,y0+sin(a)*L);pen('#ff3f62',18);pen('#ff9fb0',6);for(let j=0;j<3;j++){const u=frac(s.t*.8+j/3+i*.2);if(u<mach){dot(x0+cos(a)*L*u+16*sin(u*6),y0+sin(a)*L*u,13,'#ffe0e6')}}}glow(60,470,300,'#ff4f7a',.6*mach)}done();
  // con đực
  const k=clamp((s.t+.2)/(s.at('nó cắn vào')+.2)),X=d?985:lerp(420,985,inOut(k)),Y=d?770+4*sin(s.t*3):lerp(820,790,inOut(k))+20*sin(s.t*4)*(1-k),r=lerp(0,-1.32,smooth((k-.6)/.4)),z=lerp(1.5,2.1,k);
  at(X,Y,r,(d?1+.35*exp(-can*6)*cos(can*20):1)*z*-1,z);caDuc(0,0);if(!d||re>0){}done();
  if(d){burst(1010,560,can,{r:420,n:24,c:['#ffb0d0','#ffffff','#ff5f7a']});if(can<.9)text(1330,690,'phập!',96,{c:'#ffe27a',outline:16})}
  if(!d)tag(560,610,'con đực',{p:s.t*2.4-.2,size:72,b:'#1b0b3a'});
  // khung ảnh cưới
  if(re>0){at(410,790,-.07,outBack(re)*1.1);box(-220,-160,450,330,'#05031c88',14);box(-230,-170,450,330,'#ffd23a',14);box(-206,-146,402,282,'#ffd9e8',8);clip(()=>g.rect(-206,-146,402,282),()=>{canCau(40,20,.42,{ham:.12,look:[-.3,.4]});at(-110,96,0,.46);caDuc(0,0);path('M-60-86H-6V-70H-60ZM-50-124H-16V-86H-50Z','#1b0b3a');done()});if(re>.6)text(-5,200,'ở rể trọn đời',62,{c:'#ffe27a',outline:12});done()}
  vun(1590,900+10*sin(s.t*2),1.15,{form:'nua',tam:re>.3?'chan':d?'so':'binh',look:[-.8,-.5]});tienCanh('#14062e',{l:[[6,1890,1050,1.4,.3]]})},
'ke-rang'(s){
  const h=s.t-max(.75,s.at('Hàm sập')),kh=clamp((h+.12)/.16),ngoai=s.t>s.at('rơi tiếp')-.45,roi=s.on('rơi tiếp',.9,.5,inCubic),ch=seg(s.t,max(.75,s.at('Hàm sập'))-.4,max(.75,s.at('Hàm sập'))+.7),[a,b]=shake(h>0?40*exp(-h*5):0,s.t);const lot=s.on('Còn Vụn',1.3,.2,inOut);
  if(ngoai){const q=s.t-(s.at('rơi tiếp')-.45);denDem({v:260});glow(700,250,900,'#b8ff6a',.35);canCau(1130,300-q*120,1.75,{ham:.05,look:[-.8,1],den:1});speedLines({ang:-PI/2,a:.35,n:26,sp:2.6,c:'#bfeaff'});glow(600,800,420,XANH,.4);vun(600,lerp(640,840,outCubic(q/.8)),1.7,{form:'nua',tam:q>.35?'haha':'choang',look:[.3,-.6],keo:1.3,r:.2*sin(s.t*5)});return}
  bg('#0a1044','#0b2a5a','#0a1a4a');glow(960,470,820,'#b8ff6a',.55);dot(960,430,46,'#eaff7a');dot(945,415,14,'#fff');for(let i=0;i<20;i++)dot(rand(i)*W,frac(rand(i+3)-s.t*.05)*H,4,'#d8ffb0aa');
  camera(960+a,540+b,1);
  // cá con phóng ra ngoài
  if(ch<1){const z=lerp(1.9,.35,ch);fish(lerp(1230,1420,ch),lerp(560,330,ch)+8*sin(s.t*9),z,{c:'#ff9a5a',f:'#ffe27a',dir:1})}
  // Vụn trôi qua khe răng, ra phía ngoài
  const vz=lerp(1.7,.95,lot),vx=lerp(700,866,lot)+(h>.2?24*sin(s.t*9)*(1-lot):0),vy=lerp(690,560,lot)+roi*720;if(lot>=.55)vun(vx,vy,vz,{form:'nua',tam:roi>.05?'haha':'so',look:[.2,roi>0?1:-.3],keo:roi*1.5});
  // hàm trên, hàm dưới nhìn từ trong họng
  const mo=h<0?1-kh:.0,ty=lerp(0,-360,mo),by=lerp(0,360,mo);
  const rang=(x,y,w,l,d)=>{g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.2,y+d*l*.6,x+w*.06,y+d*l);g.quadraticCurveTo(x+w*.36,y+d*l*.5,x+w/2,y);g.closePath();fill('#f4ffe0');g.beginPath();g.moveTo(x+w*.1,y);g.quadraticCurveTo(x+w*.2,y+d*l*.6,x+w*.06,y+d*l);g.quadraticCurveTo(x+w*.36,y+d*l*.5,x+w/2,y);g.closePath();fill('#b8d8a0')};
  for(let i=0;i<9;i++)rang(150+i*204,250+ty+36*cos((i-4)*.5),124,420+90*rand(i+2),1);at(0,ty);khoi('M-200-500H2120V200C1700 330 1300 270 960 280C600 270 260 330-200 200Z','#7a1f4a',()=>{for(let i=0;i<6;i++)curve(-100,40+i*44,960,110+i*44,2020,40+i*44,'#a83a68',14)});path('M-200 200C260 330 600 270 960 280C1300 270 1700 330 2120 200','#ff7fa0',22);done();
  for(let i=0;i<8;i++)rang(252+i*204,850+by-30*cos((i-3.5)*.5),118,390+80*rand(i+7),-1);at(0,by+(h>0?22*sin(s.t*5)*clamp(h):0));khoi('M-200 1700H2120V900C1700 780 1300 830 960 820C600 830 260 780-200 900Z','#7a1f4a',()=>{oval(960,1080,620,200,'#e0557f');oval(900,1010,420,90,'#ff8fae');line(960,900,960,1200,'#b83a62',10)});path('M-200 900C260 780 600 830 960 820C1300 830 1700 780 2120 900','#ff7fa0',22);done();
  if(lot<.55)vun(vx,vy,vz,{form:'nua',tam:'so',look:[.4,-.4],r:.05*sin(s.t*40)*(1-lot)});
  if(h>0)shock(960,540,h,{r:1100,c:'#ffffff'});done()},
});

// ==== src/50-day.js
// ================= CHƯƠNG 4: ĐÁY =================
KZ.enter({'lon-bien':{type:'push',dir:'left',len:.5}});
KZ.film({
'lon-bien'(s){
  const dx=s.t*150,hut=s.on('máy hút bụi',.6,.3),n=s.on('chân bơm',.7,.2);nenDay({dx});
  for(let i=0;i<3;i++)lonBien(lerp(-300,240,outCubic(s.t/2))+i*560+(i===1?40:0),760-i%2*24,.62,{di:1,t:s.t*1.05+i*.4,mau:['#e87fb0','#a83a78','#ffc2d8','#6a1f56']});
  const X=lerp(-700,820,outCubic((s.t+.2)/2.1)),Y=700;matBun(900,dx);
  if(hut>0)for(let i=0;i<30;i++){const u=frac(rand(i)+s.t*.95),a=X+1050+500*rand(i+3),b=930+70*rand(i+6);dot(lerp(a,X+400,u),lerp(b,Y+130,u)-90*sin(u*PI)*rand(i),16*(1-u*.6),['#ffd9ae','#ffb27a','#fff4d8'][i%3])}
  lonBien(X,Y,1.5,{di:1,t:s.t*1.05,hup:.3+hut,nuoc:n,look:[.8,.7]});if(n>0)for(let i=0;i<8;i++){const u=frac(s.t*.9+i/8);dot(X-300+i*84,Y+100+u*150,9*sin(u*PI),'#e8ffff')}
  vun(1620,880,1.15,{tam:hut>.4?'so':'binh',look:[-1,-.3],r:hut>.4?.05*sin(s.t*36):0,form:'nua'});tag(1500,250,'“lợn biển”',{p:s.on('một loài hải sâm',.5),size:76,b:'#5a1f6e'})
  ;hills(1040,'#5a1f5a',{seed:3,amp:26,dx:dx*1.5})},
'ca-voi-roi'(s){
  const h=s.at('hạ cánh')-.05,t=s.t-h,ru=s.on('rung lên',.5,.3),k=clamp(s.t/h),sh=t>0?46*exp(-t*2.4):8*ru,[a,b]=shake(sh,s.t);camera(960+a,540+b,1.05);nenDay({y:700});matBun(900);
  const y=t<0?(k<.45?lerp(-210,-10,inOut(k/.45)):lerp(-20,690,inCubic((k-.45)/.55))):690+18*exp(-t*3)*sin(t*16);softShadow(960,930,lerp(200,1000,k),lerp(20,90,k),.55*k);
  if(ru>0&&t<0)for(let i=0;i<26;i++){const u=frac(s.t*3+rand(i));dot(rand(i+3)*W,930+60*rand(i)-70*u,9*(1-u)*ru,'#ffd0a0')}
  const vv=t>0?max(0,1-abs(t-.75)/.75):0;
  caVoi(930,y,1.02,{r:t<0?lerp(.14,.03,k)+.02*sin(s.t*2):.03});if(t>-.05){g.beginPath();g.moveTo(-80,1010);for(let i=0;i<=20;i++)g.lineTo(i*100-40,935+(i%2)*16+26*sin(i*.7));g.lineTo(2000,1200);g.lineTo(-80,1200);g.closePath();fill('#f08a55');matBun(970)}
  if(t>0){for(const d of[-1,1])for(let i=0;i<13;i++){const e=outCubic(t/1.9),x=960+d*(260+i*88+e*(330+i*56)),yy=960-120*sin(clamp(t/1.8)*PI)*(1-i/18)-rand(i)*50;g.save();fade(1-seg(t,1.2,2.8));dot(x,yy,(70+66*rand(i+3))*(.4+e),i%3?'#ffb27a':'#e8707a');dot(x-14,yy-18,(40+36*rand(i+3))*(.4+e),'#ffd9b0');g.restore()}shock(960,900,t,{r:1500,c:'#ffe9c0',dur:1});burst(960,860,t,{r:900,n:46,size:26,grav:260,dur:1.6,c:['#ffd9ae','#ff9a5a','#fff4d8']})}
  const nay=t>0?-560*sin(clamp(t/1.5)*PI):0;vun(1720,915+nay,.95,{form:'nua',tam:t>0?'so':ru>.3?'lo':'binh',look:t>0?[-.6,.5]:[-.7,-1],r:t>0&&t<1.5?t*5.4:0});
  hills(1050,'#5a1f5a',{seed:3,amp:22});done();tag(330,170,'40 tấn',{p:s.on('bốn mươi tấn',.5,.1),size:110,b:'#1b0b3a',c:'#ffe27a'})},
});

// ==== src/55-day-2.js
// ================= CHƯƠNG 4b: ĐỒNG BẰNG ĐÁY =================
KZ.enter({'cham-day':{type:'fade',c:'#07041f',len:.35},'bun':{type:'push',dir:'up',len:.55},'hai-nghin-nam':{type:'wipe',dir:'left',len:.5},'giun-xuong':{type:'iris',x:900,y:560,len:.5},'dat-truot':{type:'cut'}});
const xLech=(x,y,n)=>y+.42*max(0,x-n);
KZ.film({
'cham-day'(s){
  const cd=s.at('chạm đáy')+.15,k=clamp(s.t/cd),h=s.t-cd,im=s.on('Không một tiếng',.8,.2),z=lerp(1.0,1.42,inOut(clamp((s.t-cd+.6)/2.6)));
  camera(lerp(960,1010,clamp((z-1)/.42)),lerp(540,690,clamp((z-1)/.42)),z);nenDay({y:690});matBun(900);tuyetNho(26,5,30,{r:9});
  // lợn biển và cua phía xa ngủ gật
  lonBien(330,770,.42,{t:.4,mau:['#b8608f','#7a2f68','#e8a8c0','#4a1a4a'],look:[.8,-.2]});cua(1590,850,.8,{c:'#c8603f',seed:3});
  const X=1010,Y=h<0?lerp(-160,850,1-pow(1-k,1.6)):850;softShadow(X,955,lerp(60,190,k),lerp(6,24,k),.6*k);glow(X,Y,420,XANH,.30);
  if(h>0){for(let i=0;i<4;i++){const u=clamp((h-i*.16)/2.6);if(u>0&&u<1){g.save();fade((1-u)*.75);at(X,950,0,1,.22);ring(0,0,80+u*620,'#ffc08a',30*(1-u)+4);done();g.restore()}}for(let i=0;i<22;i++){const u=clamp(h/2.4),a=rand(i)*PI,d=(90+330*rand(i+3))*outCubic(u);g.save();fade((1-u)*.8);dot(X+cos(a)*d,945-sin(a)*d*.32,(20+20*rand(i+6))*(1-u*.4),i%2?'#d98a62':'#f0b088');g.restore()}}
  vun(X+(h<0?46*sin(s.t*1.8):0),Y,1.35,{form:'nua',tam:h<0?'binh':im>.5?'lo':'khoai',look:h<0?[0,1]:[im>.3?.9*sin(s.t*2.2):0,-.2],keo:h<0?.5:0,bep:h>0?.5*exp(-h*4)*cos(h*12):0,r:h<0?.18*sin(s.t*1.8):0});
  if(im>0){for(let i=0;i<3;i++){const u=clamp(im*2-i*.4);if(u>0)dot(X+175+i*44,Y-150-i*6,11*outBack(u),'#ffffffcc')}}hills(1070,'#4a1a4a',{seed:3,amp:22});done();
  tag(400,190,'gần 4.000 m',{p:s.on('sâu gần',.5),size:104,b:'#1b0b3a',c:'#ffe27a'})},
'bun'(s){
  const xuong=s.on('làm từ vô số',4.2,.2,inOut),day=s.on('sáu mét',.8,.2),nam=s.on('một triệu năm',.6,.2),cy=lerp(0,430,xuong);bg('#1a0a3a');camera(960,540+cy,1);
  bg('#0b0630');box(-200,-300,2400,560,vgrad(-300,260,'#0b0630','#3a1560','#8a3f58'));glow(960,250,800,'#ff9a5a',.35);tuyetNho(24,5,40,{r:12});
  const C=['#d2703f','#a8483f','#7a2f56','#5a2468','#3f1b62','#2a1250'],Yt=[230,420,640,880,1130,1390];
  C.forEach((c,i)=>{hills(Yt[i],c,{seed:20+i,amp:i?26:18,n:9});for(let j=0;j<16;j++){const x=rand(i*20+j)*W,y=Yt[i]+50+rand(i*9+j)*140;oval(x,y,26+36*rand(j),7+6*rand(j+2),alpha(lite(c,.35),.6))}});
  // bông tuyết xưa ngủ trong từng lớp, mặt càng sâu càng dẹp
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){const x=130+j*276+(i%2)*130,y=Yt[i]+118+18*sin(j*3+i);if(i<4&&x>1560)continue;const k=1-i*.13,sq=1-i*.13;at(x,y,.12*sin(j*5+i),.62*k,.62*k*sq*(1+.04*sin(s.t*1.6+i+j)));g.save();fade(1-i*.13);vun(0,0,1,{form:j%3===1?'vien':'bong',manh:0,core:0,tam:'ngu'});g.restore();done()}
  // kỷ vật ngủ sâu hơn: xương cá, răng cá mập, vỏ ốc
  at(420,1330,-.15);g.save();fade(.9);line(-120,0,110,0,'#e6b9c8',12);for(let i=0;i<7;i++){line(-90+i*28,-34+i*2,-80+i*28,34-i*2,'#e6b9c8',8)}path('M108-34C160-40 190-10 196 6C170 30 130 34 108 30Z','#e6b9c8');dot(152,-8,8,'#3f1b62');path('M-118 0L-168-40L-156 0L-168 40Z','#e6b9c8');g.restore();done();
  at(980,1350,.3+.04*sin(s.t));path('M-60 40Q-40-20 0-80Q40-20 60 40Q30 22 0 30Q-30 22-60 40Z','#d9b8e8');path('M0-80Q40-20 60 40Q30 22 0 30Z','#a884c8');done();at(1330,1340,-.2);for(let i=0;i<4;i++)ring(i*9,0,56-i*14,'#c99ad0',11,0,TAU*.92);done();
  for(let i=0;i<4;i++){const u=frac(s.t*.35+i/4);g.save();fade((1-u)*xuong);text(430+i*330+30*u,Yt[1+i%3]+40-70*u,'z',44+26*u,{c:'#ffe9f3',qa:false});g.restore()}
  // Vụn nằm trên cùng
  glow(960,150,330,XANH,.35);vun(960,150+3*sin(s.t*2),1.35,{form:'nua',tam:xuong>.1?'lo':'khoai',look:[.1,1]});
  // thước sáu mét
  if(day>0){const y0=500,y1=lerp(500,1460,outCubic(day));line(1710,y0,1710,y1,'#1b0b3a',30);line(1710,y0,1710,y1,'#ffe27a',16);for(let i=0;i<=6;i++){const y=500+i*160;if(y<=y1)line(1660,y,1760,y,'#ffe27a',12)}if(day>.7)tag(1510,820,'6 m',{p:(day-.7)*3.3,size:130,b:'#1b0b3a',c:'#ffe27a'})}
  if(nam>0)tag(1440,1010,'mỗi 1 triệu năm',{p:nam,size:70,b:'#d3476a'});done()},
'bi-an-ba'(s){
  const hup=seg(s.t,.1,s.at('Vụn bị ăn')),t1=s.at('Vụn bị ăn')-.1,t2=s.at('rồi ra')+.1,k=clamp((s.t-t1)/(t2-t1)),ra=s.t-t2,quen=s.on('Giờ thì quen',.5,.2),X=1010,Y=600;nenDay({dx:-60+s.t*26});matBun(900,s.t*26);glow(X,Y,720,'#ff9db8',.22);const zb=bump(s.t,t1-.2,t1+.4,t2-.45,t2+.05);camera(lerp(960,X,zb),lerp(540,Y,zb),1+.75*zb);
  if(s.t<t1){for(let i=0;i<34;i++){const u=frac(rand(i)+s.t*1.2);dot(lerp(1760+120*rand(i+3),X+430,u),lerp(930+60*rand(i+6),Y+130,u)-110*sin(u*PI)*rand(i),17*(1-u*.6),['#ffd9ae','#ffb27a','#fff4d8'][i%3])}}
  lonBien(X,Y,1.62,{di:.55,t:s.t,hup:s.t<t1?1.2:.2,look:[s.t<t1?.8:ra>0?-.9:.2,.5],ruot:clamp(k*4)*(1-clamp(ra*1.5))*.95});
  if(s.t<t1)vun(lerp(1640,X+480,inCubic(hup)),lerp(850,Y+130,inCubic(hup)),lerp(1.15,.6,inCubic(hup)),{form:'nua',tam:hup>.6?'chan':'binh',look:[-1,-.2],r:-hup*1.6});
  else if(ra<0){const u=k,x=X+lerp(390,-390,u)*1,y=Y+16+36*sin((230-(390-780*u)/1.62*1)*.0391);glow(x,y,170,XANH,.6);vun(x,y,.62,{form:'nua',tam:'chan',manh:0,look:[-.6,0],r:-u*TAU})}
  else{const u=clamp(ra/.6),x=lerp(X-440,430,outCubic(u)),y=lerp(Y+30,850,u*u);puff(X-440,Y+40,ra,{r:140,c:'#ffb27a'});glow(x,y,300,XANH,.35);vun(x,y,1.5,{form:'nua',tam:quen>.2?'khoai':'chan',look:[.7,-.3],r:ra<.6?-3*(1-u):0});
    if(quen>.2){for(let i=0;i<8;i++){const v=frac(s.t*.9+i/8);g.save();fade(1-v);dot(x+(i%2?1:-1)*(120+90*v),y-20+rand(i)*110+40*v,11*(1-v*.5),'#ffc08a');g.restore()}at(x-4,y-22,0,1.5*outBack(quen));box(-58,-18,50,32,'#1b0b3a',10);box(2,-18,50,32,'#1b0b3a',10);line(-12,-8,6,-8,'#1b0b3a',8);line(-50,-10,-36,6,'#ffffff88',5);line(12,-10,26,6,'#ffffff88',5);done()}}
  done();if(s.t>t1)vetDem(1590,165,3,ra>0?1:clamp((s.t-t1)/.4),'lần 3');hills(1060,'#4a1a4a',{seed:3,amp:22,dx:s.t*40})},
'hai-nghin-nam'(s){
  const vao=s.on('trong một lần',.5,.25,inCubic),h=s.hit('trong một lần')-.25,can=s.on('bằng hai nghìn',1.2,.2,inOut),N=clamp((s.t-.1)/(s.at('trong một lần')-.1)),[a,b]=shake(h>0?22*exp(-h*4):0,s.t);bg('#0b0630','#241058','#5a1f66');for(let i=0;i<7;i++){at(960,560,0);poly([[0,0],[cos(i*.9+s.t*.03)*1700,sin(i*.9+s.t*.03)*1700],[cos(i*.9+.45+s.t*.03)*1700,sin(i*.9+.45+s.t*.03)*1700]],'#ffffff08');done()}
  hills(960,'#3a1766',{seed:4,amp:30});hills(1010,'#983a5c',{seed:8,amp:20});camera(960+a,540+b,1);
  // cân khổng lồ
  const ng=h<0?lerp(0,.20,N):lerp(.20-.55*exp(-h*3)*cos(h*9)*clamp(h*4),0,can),X=960,Yc=330;softShadow(960,1000,420,34,.5);poly([[900,990],[1020,990],[985,Yc],[935,Yc]],'#8a5a2a');poly([[985,Yc],[1020,990],[975,990]],'#5a3418');box(790,975,340,36,'#c98a4a',14);
  const L=600,ex=d=>[X+d*cos(ng)*L,Yc-d*sin(ng)*L*(d>0?1:1)];const A=[X-cos(ng)*L,Yc+sin(ng)*L],B=[X+cos(ng)*L,Yc-sin(ng)*L];line(...A,...B,'#5a3418',42);line(A[0],A[1]-5,B[0],B[1]-5,'#ffc93d',26);dot(X,Yc,46,'#c98a4a');dot(X,Yc,30,'#ffe27a');
  for(const[P,i]of[[A,0],[B,1]]){for(const d of[-1,1])line(P[0],P[1],P[0]+d*270,P[1]+300,'#ffe9b0',7);
    if(i===0){clip(()=>g.rect(P[0]-330,-200,660,P[1]+500),()=>{const n=floor(8+92*N);for(let j=0;j<n;j++){const r=floor(sqrt(j)),q=j-r*r,x=(q-r)*30,y=-(8-r)*0;const row=9-min(9,floor(j/11)),xx=((j%11)-5)*(44-(9-row)*2)+12*sin(j*3),yy=300-26-(9-row)*24;dot(P[0]+xx,P[1]+yy,24,j%3?'#fff4d8':'#ffd9ae');dot(P[0]+xx+10,P[1]+yy+8,17,j%2?'#ffe9d0':'#f7b89a')}});for(let j=0;j<7;j++){const u=frac(s.t*.9+j/7);if(h<0)dot(P[0]-150+rand(j)*300,lerp(-40,P[1]+80,u),14,'#fff4d8')}}
    else if(vao>0){const y=P[1]+300-120+(1-vao)*-900;at(P[0]-20,y+14,0,.34);caVoi(0,0,1,{});done()}
    g.beginPath();g.moveTo(P[0]-300,P[1]+296);g.quadraticCurveTo(P[0],P[1]+430,P[0]+300,P[1]+296);g.closePath();fill('#8a5a2a');g.beginPath();g.moveTo(P[0]-300,P[1]+296);g.quadraticCurveTo(P[0],P[1]+400,P[0]+300,P[1]+296);g.closePath();fill('#ffc93d')}
  if(h>0){shock(B[0],B[1]+260,h,{r:760,c:'#ffe9c0'});burst(B[0],B[1]+240,h,{r:520,n:34})}
  const nam=floor(2000*N/50)*50;tag(400,130,vn(nam)+' năm tuyết',{size:84,b:'#1b0b3a',c:'#fff4d8'});if(h>.15)tag(1500,130,'1 lần rơi',{p:(h-.15)*3,size:84,b:'#d3476a'});
  vun(960,205+6*sin(s.t*2),.8,{form:'nua',tam:h>0?'so':'binh',look:[h>0?1:-1,.5]});done()},
'tiec-thit'(s){
  const keo=s.on('kéo tới',1,1.2),nhieu=s.on('nhiều tháng',1.6,.6),ngoam=s.t*2.6;nenDay({y:700});matBun(900);glow(960,560,900,'#ffd0a0',.20);camera(960,560,lerp(1.08,1,s.p));
  caVoi(930,600,1.0,{thit:lerp(1,.12,clamp((s.p-.35)/.6)),mat:0,r:.03});for(let i=0;i<14;i++){const x=300+rand(i)*1150,y=470+rand(i+6)*240;if(s.p*1.3>rand(i+2)*.8+.2){dot(x,y,34+30*rand(i),'#8a2a4a');dot(x-6,y-6,20+18*rand(i),'#ff7f8a')}}
  // cá nhầy chui ra chui vào
  for(let i=0;i<6;i++){const u=frac(s.t*.22+i/6),x=430+i*190,y=470+(i%2)*190+70*sin(s.t*1.8+i*2),k=clamp(keo*2-i*.2);if(k>0)caNhay(lerp(i%2?2300:-300,x+80*sin(s.t*1.4+i),outCubic(k)),y,.72,{seed:i*2,dir:i%2?-1:1,r:.3*sin(s.t*1.5+i),c:['#ff9d9d','#ffb08a','#e58ac0'][i%3]})}
  // hai cá mập ngủ thay nhau xé
  const b1=max(0,sin(ngoam)),b2=max(0,sin(ngoam+2));caMapNgu(lerp(-700,330,outCubic(clamp(keo*1.2)))+40*b1,330+16*sin(s.t),1.1,{mieng:.2+.8*b1,r:.22+.06*b1});caMapNgu(lerp(2700,1560,outCubic(clamp(keo*1.2-.2)))-40*b2,390+16*sin(s.t+2),1.0,{dir:-1,mieng:.2+.8*b2,r:-.25-.06*b2});
  for(let i=0;i<18;i++){const u=frac(s.t*.7+rand(i)),l=i%2;dot((l?1120:760)+(rand(i+3)-.5)*300+(l?1:-1)*60*u,500+260*u*u-90*u,14*(1-u*.7),i%3?'#ff9f9f':'#ffe0d0')}
  for(let i=0;i<4;i++)cua(260+i*460+20*sin(s.t*2+i),940+12*(i%2),.8,{seed:i});done();
  tag(960,130,'40–60 kg mỗi ngày',{p:s.on('bốn mươi tới',.5)*(1-seg(s.t,s.at('Tiệc kéo'),s.at('Tiệc kéo')+.25)),size:84,b:'#1b0b3a',c:'#ffe27a'});
  // lịch lật từng tháng
  if(s.hit('Tiệc kéo')>.3){const q=s.hit('Tiệc kéo')-.3,n=clamp(floor(q/.32),0,6);at(960,150,.04*sin(s.t*6),outBack(clamp(q/.3)));box(-120,-110,240,220,'#fff4d8',18);box(-120,-110,240,64,'#ff4f5e',18);text(0,-78,'tháng',44,{c:'#ffffff'});text(0,34,String(n+1),110,{c:'#7a1f50',w:900});done()}},
'giun-xuong'(s){
  const re=s.on('Nó cắm rễ',1.4,.2,inOut),vk=s.on('nhờ vi khuẩn',.7,.3,outBack),mi=s.on('không có miệng',.4,.1),da=s.on('chẳng có dạ dày',.4,.1),gx=s.on('Giun ăn xương',.8,.5,outBack);bg('#12082e','#2a1048','#4a1a50');for(let i=0;i<9;i++)glow(rand(i)*W,rand(i+3)*500,260,i%2?'#ff5f8a':'#7a4fe0',.14);rai(20,9,-20,(i,x,y,z)=>dot(x,y,4+5*z,'#ffd0b0aa'));
  camera(960,lerp(500,590,re),lerp(1.1,1,re));
  // xương cắt ngang
  hills(610,'#d9a08a',{seed:14,amp:16});hills(636,'#fff0cf',{seed:14,amp:16});hills(730,'#f0cfa0',{seed:17,amp:18});for(let i=0;i<70;i++){const x=rand(i)*2000-40,y=790+rand(i+50)*420;oval(x,y,24+34*rand(i+2),16+22*rand(i+4),'#c98a6a',rand(i)*3);oval(x+4,y+5,17+24*rand(i+2),10+16*rand(i+4),i%4?'#8a4a4a':'#ffcf5a',rand(i)*3)}
  // rễ xanh luồn trong xương
  const gx0=[330,700,1130,1540];gx0.forEach((x,i)=>{const L=re*(290+60*rand(i));for(let j=0;j<5;j++){const a=PI/2+(j-2)*.42,ex=x+cos(a)*L*1.05,ey=650+sin(a)*L;g.beginPath();g.moveTo(x,630);g.bezierCurveTo(x+(j-2)*14,680+L*.2,ex+20*sin(j*3),ey-L*.4,ex,ey);pen('#1f7a4a',34*(1-abs(j-2)*.12)*clamp(re*2));pen('#5fe08a',18*(1-abs(j-2)*.12)*clamp(re*2));if(re>.9){const u=frac(s.t*.6+j*.2+i*.3);dot(lerp(ex,x,u)+(1-u)*u*30,lerp(ey,640,u),9,'#ffe27a')}}});
  gx0.forEach((x,i)=>{const k=.45+.12*sin(s.t*3+i)*(1-clamp(gx*2))+.55*outBack(clamp(gx*1.4-i*.12)),S=(i===1?3.1:2.3)*k,wd=i===1?2.3:1;at(x,640,.10*sin(s.t*1.6+i));box(-26*k*wd,-250*S/3.1,52*k*wd,262*S/3.1,'#ff9d8a',26);box(-22*k*wd,-250*S/3.1,20*k*wd,250*S/3.1,'#ffd0c0',10);for(let j=0;j<11;j++){const a=-PI/2+(j-5)*.27+.08*sin(s.t*2.2+j+i),l=78*S;curve(0,-236*S/3.1,cos(a)*l*.6,-236*S/3.1+sin(a)*l*.5,cos(a)*l+10*sin(s.t*2+j),-236*S/3.1+sin(a)*l*.95,j%2?'#ff2f5a':'#ff7f8a',22*k);dot(cos(a)*l+10*sin(s.t*2+j),-236*S/3.1+sin(a)*l*.95,12*k,'#ffd0d8')}
    if(i===1){const e=mi>0&&da<=0;eyes(0,-178*k,25,{gap:2.3,look:[da>0?.2:0,da>0?1:.4],mood:mi>0?1:0,iris:'#5a1030',bc:'#7a1f3a'});if(mi>0){g.setLineDash([9,9]);g.beginPath();g.ellipse(0,-118,36,17,0,0,TAU);pen('#7a1f3a',7);g.setLineDash([]);if(da<=0||1){line(-30,-138,30,-98,'#e0123a',11*mi);line(30,-138,-30,-98,'#e0123a',11*mi)}}if(da>0){g.setLineDash([9,9]);g.beginPath();g.ellipse(0,-42,34,32,0,0,TAU);pen('#7a1f3a',7);g.setLineDash([]);line(-28,-70,28,-14,'#e0123a',11*da);line(28,-70,-28,-14,'#e0123a',11*da)}}done()});
  if(vk>0)[[520,900,'#7bd84a'],[860,960,'#4fc8ff'],[1290,900,'#ffb04d'],[1660,950,'#7bd84a'],[250,970,'#ff8fd0']].forEach(([x,y,c],i)=>{glow(x,y,170,c,.45*vk);bacteria(x+8*sin(s.t*2+i),y,.82*vk,{c,seed:i,mood:0,rot:.3*sin(i*3+s.t),open:.3+.5*abs(sin(s.t*8+i))});for(let j=0;j<2;j++){const u=frac(s.t*.9+j/2+i*.2);dot(x+110*(1-u)+70,y-30*(1-u),13*(1-u*.5),'#ffcf5a')}});
  if(mi>0)tag(1130,190,'không miệng',{p:mi*(1-clamp(re*3)),size:66,b:'#d3476a'});if(da>0)tag(1200,320,'không dạ dày',{p:da*(1-clamp(re*3)),size:66,b:'#7a2fa0'});done()},
'thi-tran'(s){
  const den=s.on('nuôi cả một thị trấn',2.6,.5),loai=s.on('một trăm chín mươi',.5,.2),tro=s.on('ở trọ',.5,.2),pan=lerp(-60,-10,s.p);bg('#0a0630','#1f0e52','#4a1a5a','#a8483f');stars({n:0});glow(960,820,1100,'#ff9a5a',.30);hills(690,'#2a1258',{seed:4,amp:40});hills(800,'#5e2168',{seed:9,amp:26});hills(880,'#983a5c',{seed:12,amp:16});
  camera(960+pan,lerp(540,590,s.p),lerp(1.02,1.13,smooth(s.p)));at(900,560,.02,1.16);xuongVoi();done();
  // đèn dây mắc giữa các xương sườn
  const cot=[[210,430],[440,330],[700,300],[960,320],[1210,400],[1480,470],[1760,420]];for(let i=0;i<cot.length-1;i++){const[a,b]=cot[i],[c,d]=cot[i+1];curve(a,b,(a+c)/2,(b+d)/2+90,c,d,'#2a1240',6);for(let j=1;j<6;j++){const p=quad([a,b],[(a+c)/2,(b+d)/2+90],[c,d],j/6),k=clamp(den*3-i*.35-j*.05),C=['#ffe27a','#ff8fb0','#7df6ff','#8affb0'][(i+j)%4];if(k>0)glow(p[0],p[1]+16,70,C,.6*k*(.7+.3*sin(s.t*4+i+j)));dot(p[0],p[1]+16,14,k>.5?C:'#4a3a6a')}}
  // nhà: cửa sổ sáng trong xương
  for(let i=0;i<9;i++){const x=170+i*195,h=120+70*rand(i+3),y=900,c=['#c8543f','#e08a3a','#b83a6a','#6a3aa8'][i%4],k=clamp(den*2.2-i*.14);box(x-62,y-h,124,h+40,c,16);box(x+22,y-h,40,h+40,dark(c,.25),12);path(`M${x-84} ${y-h+8}Q${x} ${y-h-86} ${x+84} ${y-h+8}Z`,dark(c,.4));for(let j=0;j<2;j++){const X=x-36+j*48;if(k>0)glow(X,y-h+52,60,'#ffe27a',.5*k);box(X-15,y-h+34,30,36,k>.4?'#ffe9a0':'#2a1240',8)}box(x-18,y-34,36,74,'#2a1240',16);if(i%2)trai(x+80,y+16,.62,.2,'#f2b04a')}
  hills(945,'#d2703f',{seed:7,amp:10});for(let i=0;i<6;i++){const v=(i%2?1:-1)*(46+20*rand(i)),x=((rand(i)*2100+s.t*v)%2200+2200)%2200-130;if(i%3===2){at(x,975,0,1);giunXuong(0,20,.8,{seed:i});done()}else cua(x,965+22*(i%2),.95,{seed:i,c:['#ff8a4c','#ff5f7a','#ffcf5a'][i%3]})}
  for(let i=0;i<4;i++)con([2,6,4,5][i],230+i*300+60*sin(s.t*.7+i),200+30*sin(s.t+i*2),.42,0,i%2?1:-1);
  // Đom phát số phòng
  const t0=s.t;vun(1590,905,.82,{form:'nua',tam:tro>.2?'lo':'binh',look:[-.8,-.4]});domBien(300,560+10*sin(s.t*2),1.2,{dir:1,glow:1,look:[.7,.5],open:talk(s.t,.6),lh:[-96,20],rh:[86,30+20*sin(s.t*8)]});at(210,610,-.12);box(-52,-70,104,134,'#7a4526',10);box(-44,-58,88,114,'#fff4d8',6);for(let i=0;i<4;i++)line(-30,-36+i*24,30,-36+i*24,'#d9a08a',7);done();
  if(tro>0){for(let i=0;i<3;i++){const x=560+i*390;at(x,735,.06*sin(s.t*4+i),outBack(clamp(tro*1.5-i*.2)));box(-138,-46,276,92,'#1b0b3a',14);if(tro*1.5-i*.2>.45)text(0,2,'hết phòng',50,{c:'#ffe27a'});done()}}
  done();tag(1500,130,'tới 190 loài',{p:loai,size:104,b:'#1b0b3a',c:'#ffe27a'})},
'dat-truot'(s){
  const nut=s.at('mặt đất trượt')-.1,h=s.t-nut,tr=inCubic(clamp(h/3.2)),v=s.on('xuống vực',1.1,.7,inOut),[a,b]=shake(h>0?30*exp(-max(0,h-1.6)*.6):0,s.t);
  camera(960+a+lerp(0,260,v),540+b+lerp(0,170,v),1);at(960,900,h>0?.13*smooth(h/1.2):0);g.translate(-960,-900);
  bg('#0b0630','#200c54','#561b66','#a8483f');glow(700,760,900,'#ff9a5a',.32);hills(620,'#3a1766',{seed:4,amp:46});hills(700,'#5e2168',{seed:9,amp:34});
  // vực bên phải
  poly([[1330,760],[2600,820],[2600,2200],[1260,2200]],'#05031c');poly([[1330,760],[1420,1000],[1360,1300],[1440,2200],[1200,2200],[1200,760]],'#4a1a4a');for(let i=0;i<6;i++)line(1350+20*(i%2),860+i*90,1200,880+i*96,'#6a2a58',12);
  // mặt bùn
  g.beginPath();g.moveTo(-600,2200);g.lineTo(-600,800);for(let i=0;i<=20;i++){const x=-600+i*97;g.lineTo(x,800+14*sin(i*1.7+(h>0?s.t*9:0)))}g.lineTo(1340,790);g.lineTo(1300,2200);g.closePath();fill('#d2703f');matBun(850,h>0?-h*h*160:0);
  // vết nứt
  if(h>-.05){const k=clamp((h+.05)/.7);g.beginPath();g.moveTo(330,790);[[300,840],[370,890],[320,960],[400,1040],[350,1150]].forEach(([x,y],i)=>{if(k*5>i)g.lineTo(x,y)});pen('#2a0a2a',34*k+8);pen('#ff9a5a',8)}
  // căn nhà nhỏ Vụn vừa cắm bảng
  const X0=lerp(760,1610,tr),Yy=h<0?710:710+40*sin(h*8)*clamp(h)+(X0>1330?(X0-1330)**2*.0016:0);
  // sóng bùn đục
  if(h>.3){for(let i=0;i<44;i++){const u=frac(rand(i)+h*.55),x=lerp(-500,X0+260+300*rand(i+2),u),yy=790-(150+200*rand(i+4))*sin(u*PI)+(x>1330?(x-1330)*.9:0),R=70+90*rand(i+6);g.save();fade(clamp((h-.3)*1.6)*.95);dot(x,yy,R,['#e58a52','#c9583f','#f0a868','#8a3a52'][i%4]);dot(x-R*.2,yy-R*.25,R*.62,['#f7b27a','#e0704f','#ffcf98','#a84a62'][i%4]);g.restore()}}
  if(h<.8){const k=clamp(h/.8);at(1185,790,k*1.4);box(-9,-150,18,150,'#7a4526',6);box(-120,-230,240,96,'#ffd23a',12);box(-110,-220,220,76,'#fff0a0',8);text(0,-180,'nhà Vụn',50,{c:'#7a1f50'});done()}
  glow(X0,Yy,330,XANH,.4);vun(X0,Yy,1.55,{form:'nua',tam:h<-.2?'khoai':h<.4?'lo':'so',look:[h>0?-1:.6,0],r:h>0?h*2.4*clamp(h*.6):0});
  done();for(let i=0;i<10;i++){if(h>0){const u=frac(rand(i)+s.t*.8);rock(rand(i+3)*1900,-80+u*1300,22+30*rand(i),{c:'#7a3a58',seed:i,rot:s.t*3+i})}}done()},
});

// ==== src/60-ranh.js
// ================= CHƯƠNG 5: RÃNH SÂU =================
KZ.enter({'ca-oc':{type:'fade',c:'#160a3a',len:.35}});
KZ.film({
'ca-oc'(s){
  nenRanh({v:34});const l=s.on('Không răng',.5,.1,outBack),mem=s.hit('mềm nhũn'),th=s.on('miếng thạch',.6,.3,outBack),X=lerp(960,820,th),Y=590;
  // cái bóng dữ tợn trên vách
  if(l<1){g.save();fade(.92*(1-clamp(l)));const q=lerp(.72,1.12,inOut(clamp(s.t/s.at('Không răng'))))+.03*sin(s.t*2),hm=18+60*abs(sin(s.t*2.1));glow(960,980,900,'#ffd23a',.35);at(960,470,.03*sin(s.t*1.3),q*1.5);const c='#14073a';path('M-420 40C-380-170-120-250 120-200C330-160 420-60 470-150L500 150C420 80 330 170 110 200C-120 220-380 200-420 40Z',c);path('M-420 40C-380-170-120-250 120-200C330-160 420-60 470-150L500 150C420 80 330 170 110 200C-120 220-380 200-420 40Z','#b06ae0',7);for(let i=0;i<8;i++)poly([[-160+i*62,-190+abs(i-3)*7],[-130+i*62,-330-20*sin(i*2+s.t*3)],[-94+i*62,-180]],c);for(let i=0;i<7;i++){poly([[-400+i*52,54],[-374+i*52,130+12*(i%2)],[-352+i*52,54]],'#e8508a');}path(`M-410 ${70+hm}C-300 ${230+hm} -120 ${250+hm} 60 190L60 150C-120 ${190+hm*.6} -300 ${150+hm*.6} -410 ${70+hm}Z`,c);path('M-300-40L-200-80L-190-30Z','#ffcf3a');done();g.restore();vun(lerp(1480,1640,clamp(s.t/4)),820,1,{form:'nua',tam:'so',look:[-1,-.7],r:.05*sin(s.t*38)})}
  if(l>0){const w=mem>0?.10*sin(mem*9)*exp(-mem*.7):0;rays(X,Y,{c:'#ffe9b0',a:.16*clamp(l),n:16});glow(X,Y,520,'#ffc2dc',.4);at(X,Y+14*sin(s.t*2),.04*sin(s.t*1.4),clamp(l,.02,1.3)*(1+w),clamp(l,.02,1.3)*(1-w));caOc(20,0,1.75,{look:[.6*sin(s.t*1.1),.1],vay:.4,cuoi:.9});done();
    vun(330,850,.95,{form:'nua',tam:'haha',look:[.8,-.6]})}
  if(th>0){const q=.09*sin(s.t*8);at(1560,840,0,1.15*th);oval(0,70,240,46,'#fff4e0');oval(0,60,200,34,'#e8c8d8');at(0,60,0,1+q*.6,1-q);khoi('M-150 0C-140-90-120-170-100-200C-40-230 40-230 100-200C120-170 140-90 150 0C70 26-70 26-150 0Z','#ff9fc8dd',()=>{oval(40,-60,130,140,'#e86fa855');oval(-60,-120,26,70,'#ffffff99');for(let i=0;i<6;i++)line(-130+i*52,-200,-150+i*60,10,'#ffffff44',7)});oval(0,-204,100,24,'#ffd0e4');eyes(0,-100,15,{gap:3});done();done()}
  tag(430,180,'8.336 m',{p:s.on('tám nghìn ba trăm',.5),size:108,b:'#1b0b3a',c:'#ffe27a'})},
});

// ==== src/65-ranh-2.js
// ================= CHƯƠNG 5b: RÃNH SÂU =================
KZ.enter({'cai-pheu':{type:'fade',c:'#12062e',len:.32},'dat-giap-xac':{type:'push',dir:'up',len:.5},'day-ranh':{type:'wipe',dir:'down',len:.5},'bun-tho':{type:'iris',x:960,y:1000,len:.5}});
const sanRanh=(y,o={})=>{const {c=['#8a3c2a','#d98a2e','#ffc24a'],sd=5}=o;hills(y-46,c[0],{seed:sd+2,amp:26,n:8});hills(y,c[1],{seed:sd,amp:16,n:7});hills(y+46,c[2],{seed:sd+6,amp:14,n:8});for(let i=0;i<22;i++){const x=rand(i+sd)*W,yy=y+86+rand(i+3)*220;curve(x-46,yy,x,yy-13,x+54,yy,i%2?'#ffe08a':'#e09a34',7)}};
// giáp xác nhỏ đã vẽ sẵn, dùng cho đám đông
const chNho=(i,x,y,s,r=0,dir=1)=>{const j=i%4;g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(dir,1);dan('chn'+j,560,0,0,s,0,1,()=>chanHai(-10,0,1,{t:j*.31+.2,seed:j,c:['#ffcf6a','#ffb07a','#ffe0a0','#ff9d8a'][j],mieng:j%2}));g.restore()};
KZ.film({
'cai-pheu'(s){
  const ph=s.on('cái phễu',.9,.3,inOut),don=s.on('dồn thức ăn',2.2,.3),hep=s.on('hẹp dần',1.2,.2),Y0=300,w=y=>lerp(900,96,pow(clamp((y-Y0)/720),.72));
  camera(960,lerp(500,600,smooth(s.p)),lerp(1,1.16,smooth(s.p)));bg('#0a0526','#1a0a3e','#3a1258','#7a3a2a');glow(960,1080,760,'#ffb040',.55);
  rai(7,31,-16,(i,x,y,z,r)=>bongPD(i*2+1,'#26124e',x,y*.35,.5*z+.2,r,.7));
  for(const d of[-1,1])[['#2c1250',70],['#43206e',0],['#2f1454',-90],['#1f0c40',-230]].forEach(([c,o],k)=>{g.beginPath();g.moveTo(960+d*1500,Y0-30+k*26);for(let i=0;i<=16;i++){const y=Y0+i*56+(k*8);g.lineTo(960+d*(w(y)-o+30*(rand(i*3+k*7+d)-.5)+(i?0:60)),y)}g.lineTo(960+d*1500,1400);g.closePath();fill(c)});
  for(let i=0;i<14;i++){const d=i%2?1:-1,y=370+i*44;line(960+d*(w(y)+26),y,960+d*(w(y)+110+60*rand(i)),y-8,'#6a3a92',9)}
  // vạch 6.000 m
  const k6=s.on('sáu nghìn mét',.6,.2);if(k6>0){g.setLineDash([34,22]);line(960-1100*k6,Y0-34,960+1100*k6,Y0-34,'#ffe27a',7);g.setLineDash([])}
  // thức ăn trượt theo hai vách
  for(let i=0;i<70;i++){const d=i%2?1:-1,u=frac(rand(i)+s.t*(.13+.07*rand(i+5))),v=clamp(u*1.35-.3),y=v<=0?Y0-52-10*rand(i):lerp(Y0,1000,v),x=v<=0?960+d*lerp(1200,900,clamp(u/.23)):960+d*(w(y)-22-60*rand(i+9)*(1-v));const R=11+9*rand(i+2);dot(x,y,R,i%3?'#ffd9ae':'#fff4d8');dot(x+R*.8,y+4,R*.7,i%2?'#ffb39a':'#c69bff')}
  // phễu vàng ôm khít rãnh
  if(ph>0){g.save();fade(ph);for(const d of[-1,1]){g.beginPath();for(let i=0;i<=24;i++){const y=Y0-10+i/24*720*ph;g.lineTo(960+d*(w(y)-8),y)}pen('#1b0b3a',30);pen('#ffd23a',17)}g.beginPath();g.ellipse(960,Y0-10,890,38,0,0,TAU);pen('#ffd23a',10);g.restore()}
  // đống thức ăn và đám háo hức chờ dưới đáy
  const H0=lerp(10,110,don);path(`M840 1040Q960 ${1040-H0*2} 1080 1040Z`,'#ffd9ae');for(let i=0;i<16*don;i++)dot(870+rand(i)*180,1020-rand(i+4)*H0*.7,12,i%2?'#fff4d8':'#ffb39a');
  if(hep>0)for(let i=0;i<6;i++){const x=[800,1120,850,1070,900,1020][i],y=[960,955,1010,1012,1040,1044][i],e=outBack(clamp(hep*1.5-i*.12));eyes(x,y,15*e+.01,{gap:2.4,look:[(960-x)/200,-1],iris:'#5a1030',c:'#ffe9a0'})}
  const vy=lerp(180,640,inOut(s.p));glow(960,vy,300,XANH,.4);vun(960+34*sin(s.t*1.6),vy,1.35,{form:'nua',tam:ph>.3?'so':'binh',look:[.2*sin(s.t),1],keo:.8,r:.14*sin(s.t*2)});done();
  tag(370,150,'6.000 m',{p:k6,size:110,b:'#1b0b3a',c:'#ffe27a'})},
'ap-suat'(s){
  const vao=s.on('Trong tế bào',.8,.25,inOut),nen=s.on('ép mạnh',.7,.2),bop=s.hit('ép mạnh'),pt=s.on('phân tử đặc biệt',.9,.8,outBack),ch=s.on('chống đỡ',.4,.2);
  if(vao<1){nenRanh({v:30});const q=nhip(s.t,.9);for(let k=0;k<4;k++){const u=frac(s.t*.55+k/4);g.save();fade(.55*nen*sin(u*PI));g.beginPath();g.ellipse(930,560,lerp(1000,430,u),lerp(620,230,u),0,0,TAU);pen('#8fd8ff',18);g.restore()}
    for(let i=0;i<12;i++){const a=i/12*TAU+.13,c=cos(a),n=sin(a),R=lerp(1.3,1,nen)+.08*q;arrow(930+c*830*R,560+n*510*R,930+c*(560*R-20),560+n*(320*R-10),i%2?'#6fc8ff':'#b8e8ff',24*nen,nen)}
    glow(930,560,560,'#ffc2dc',.35);caOc(930,560+10*sin(s.t*2),1.62*(1-.03*q*nen),{look:[.7,.5],cuoi:.9,vay:.5});
    // lon sữa bẹp dúm, cá vẫn tỉnh bơ
    const b=clamp(bop/.5),sq=bop>0?1-.62*elastic(b):1,LX=1610,LY=850;at(LX,LY,.12*sin(s.t*1.4)+(bop>0?.25*b:0),1.25);const W2=70*(bop>0?1-.35*b:1),h2=96*sq;path(`M${-W2} ${-h2}Q${-W2*.45} ${-h2*.4} ${-W2*(1-.3*b)} 0Q${-W2*1.1} ${h2*.5} ${-W2} ${h2}H${W2}Q${W2*.5} ${h2*.45} ${W2*(1-.4*b)} ${-h2*.1}Q${W2*1.05} ${-h2*.5} ${W2} ${-h2}Z`,'#e8eefc');path(`M${-W2*.9} ${-h2*.6}Q${-W2*.5} ${-h2*.3} ${-W2*(.95-.3*b)} 0Q${-W2*.9} ${h2*.3} ${-W2*.95} ${h2*.6}H${W2*.95}Q${W2*.6} ${h2*.3} ${W2*(.95-.4*b)} 0Q${W2} ${-h2*.3} ${W2*.9} ${-h2*.6}Z`,'#ff5f6d');oval(0,-h2,W2,15,'#b9c4e6');oval(0,-h2,W2*.8,9,'#8a96c0');done();if(bop>0&&bop<1)burst(LX,LY,bop,{r:240,n:16,c:['#fff','#b8e8ff']});
    vun(330,850,.95,{form:'nua',tam:bop>0?'so':'binh',look:[1,-.2]});tag(1500,180,'gấp 800 lần',{p:s.on('tám trăm lần',.5)*(1-clamp(vao*3)),size:104,b:'#1b0b3a',c:'#8fe0ff'})}
  if(vao>0)clip(()=>g.arc(lerp(860,960,vao),540,lerp(20,1200,vao),0,TAU),()=>{const ep=.5+.5*sin(s.t*3.4),iw=lerp(250,150,pt)+lerp(120,24,pt)*ep;bg('#ff9fc0','#f0709f','#c23f86');rai(16,12,-14,(i,x,y,z)=>{dot(x,y,50*z,'#ffffff18');ring(x,y,50*z,'#ffffff2c',4)});cell(960,1010,190,{c:'#b04a9a',nuc:'#6a1f70',seed:4});
      // hai vách màng tế bào ép vào
      for(const d of[-1,1]){const bx=960+d*(960-iw);g.beginPath();g.moveTo(960+d*1100,-40);for(let i=0;i<=20;i++){const y=-40+i*60;g.lineTo(bx-d*46*sin(i/20*PI)*(1-.8*ch)+d*9*sin(i*1.4+s.t*4),y)}g.lineTo(960+d*1100,1200);g.closePath();fill('#5a2a9a');pen('#ffd9ec',14);for(let i=0;i<13;i++)for(const e of[0,1])dot(bx+d*(34+e*52),30+i*86+(e?40:0),28,e?'#8a5ad0':'#b48af0');for(let i=0;i<4;i++){const y=150+i*260;arrow(bx+d*230,y,bx+d*(120-22*ep),y,'#8fe0ff',26)}}
      // phân tử vàng có tay chống vách
      for(let i=0;i<3;i++){const k=outBack(clamp(pt*1.5-i*.22)),kb=lerp(.62+.05*sin(s.t*6+i),1,clamp(k));const y=230+i*300,sx=1-.07*ep,mx=960+[-90,110,-50][i]+14*sin(s.t*3+i*2);for(const d of[-1,1]){const bx=d*(960-iw-34);const m=[mx+d*60,y],e=[lerp(mx+d*60,960+bx,k),y-6+30*sin(i*2+d)];curve(m[0],m[1],(m[0]+e[0])/2,y+46+16*ep,e[0],e[1],'#c9761a',44);curve(m[0],m[1],(m[0]+e[0])/2,y+42+16*ep,e[0],e[1],'#ffd23a',30);dot(e[0],e[1],38*k,'#ffe98a')}
        at(mx,y,.05*sin(s.t*5+i),kb*sx,kb);glow(0,0,190,'#ffe98a',.6);dot(-66,-58,36,'#fff');dot(66,-58,36,'#fff');dot(0,86,36,'#fff');dot(0,0,92,'#d98a1e');dot(-5,-6,82,'#ffc93d');dot(-26,-32,24,'#fff0a0');eyes(0,-14,19,{gap:2.6,look:[.7*sin(s.t*1.5+i),0],mood:-1,iris:'#5a2a10',bc:'#8a4a10'});mouth(0,30,34,{smile:ch>.3?.9:-.2,open:ch>.3?.4:.15,c:'#6a2a10'});done()}
      for(let i=0;i<8;i++){const u=frac(s.t*1.3+i/8);if(pt>.5)dot(960+(i%2?1:-1)*(120+rand(i)*500),200+rand(i+4)*700+u*90,9*(1-u),'#dff6ff')}});},
'het-ca'(s){
  const v=s.on('kịch trần',.5,.2),xu=s.on('Xuống nữa',1.9,.2,inOut),mat=s.on('không còn con cá',1,.2),cy=xu*860,Yv=640;nenRanh({v:30+cy*.1});g.save();fade(xu*.6);bg('#040118');g.restore();
  g.save();g.translate(0,-cy);for(const d of[-1,1])for(let i=0;i<9;i++){const x=960+d*(800-24*i),y=80+i*230;box(x-110,y,220,16,'#4a2078',8);if(i%2)rock(x+d*40,y+60,60,{c:'#2c1250',seed:i})}
  // vạch trần
  g.setLineDash([40,26]);g.lineDashOffset=-s.t*18;line(60,Yv,1860,Yv,'#ff8fb0',10);g.setLineDash([]);
  const den=seg(s.t,.2,s.at('kịch trần')),brk=s.t-s.at('kịch trần'),X=lerp(300,820,outCubic(den)),Y=lerp(260,450,smooth(den))+(brk>0?26*exp(-brk*3)*sin(brk*14):0);
  glow(X,Y,460,'#ffc2dc',.35);caOc(X,Y,1.45,{look:v>.3?[.5,1]:[.6,.6],cuoi:v>.3?-.5:.7,vay:v>.3?1:.3,r:v>.3?-.05+.03*sin(s.t*3):.16*(1-den)});for(let i=0;i<2;i++)caOc(330+i*1240,210+60*i+12*sin(s.t+i),.55,{dir:i?-1:1,look:[.5,1],seed:i+3});
  if(v>.3)for(let i=0;i<3;i++){const u=frac(s.t*1.4+i/3);g.save();fade(1-u);ring(X+300+u*70,Y+120,30+u*60,'#fff',6,-.7,.7);g.restore()}
  // bóng cá không tồn tại, mờ dần
  if(xu>.4)for(let i=0;i<5;i++){const a=(1-mat)*clamp(xu*2-.8),x=[330,1580,430,1500,960][i],y=1010+[60,200,560,640,760][i];if(a>0){g.save();fade(a*.8);g.setLineDash([16,14]);at(x+20*sin(s.t+i),y,0,i%2?-1:1,1);g.beginPath();g.ellipse(0,0,130,54,0,0,TAU);pen('#b8a0ff',6);g.beginPath();g.moveTo(-124,0);g.lineTo(-190,-50);g.lineTo(-190,50);g.closePath();pen('#b8a0ff',6);done();g.setLineDash([]);g.restore()}}
  const vx=1340-lerp(0,380,smooth(xu)),vy=lerp(300,800,smooth(s.t/(s.at('Xuống nữa')+.6)))+610*xu;glow(vx,vy,340,XANH,lerp(.4,.75,xu));vun(vx,vy,lerp(1.15,1.5,xu),{form:'nua',tam:mat>.4?'lo':v>.4?'chan':'binh',look:mat>.4?[.9*sin(s.t*2.4),-.2]:[-.7,-.4],keo:.8});g.restore();
  tag(330,Yv-cy+105,'8.400 m',{p:s.on('tám nghìn bốn trăm',.5)*(1-clamp(xu*2.2)),size:104,b:'#1b0b3a',c:'#ffe27a'});if(mat>0)tag(420,250,'0 con cá',{p:mat*2,size:96,b:'#d3476a'});vignette(.45*xu,'#04010f')},
'dat-giap-xac'(s){
  const ra=s.on('bọn giáp xác',.8,.35),dong=s.on('đông nghịt',1.2,.4),moi=s.on('thứ gì rơi',.8,.5,inCubic),an=s.hit('rơi trúng đầu')+.05,nh=s.on('bữa tối',.4,.3),[a,b]=shake(an>0?12*exp(-an*4):0);camera(960+a,540+b,lerp(1.1,1,smooth(s.t/2.5)));nenRanh({v:30});sanRanh(800);
  for(let i=0;i<5;i++)rock([150,560,1010,1430,1800][i],[850,810,800,815,850][i],[150,95,80,100,150][i],{c:'#6a2a5a',seed:i+3,rot:i});
  for(let i=0;i<5;i++){const x=[210,580,1000,1420,1750][i],y=[800,790,776,790,800][i];oval(x,y,70,44,'#14062e');if(ra<.9)eyes(x,y,14,{gap:2.6,look:[sin(s.t*2+i),-.3],c:'#ffe9a0'})}
  // đám đông phía sau
  const N=floor(46*dong);for(let i=0;i<N;i++){const k=outBack(clamp(dong*46-i)),x=rand(i*3+1)*2040-60,y=770+rand(i+7)*250,near=an>0?clamp(an*1.6)*(i%3?1:0):0,tx=960+(rand(i+11)-.5)*620,ty=790-rand(i+5)*230;chNho(i,lerp(x+50*sin(s.t*2.4+i),tx,near),lerp(y,ty,near)-18*abs(sin(s.t*8+i)),(.44+.22*rand(i))*k,.25*sin(s.t*7+i)*(1+near),(i%2?1:-1))}
  // miếng mồi rơi, bị rỉa còn xương
  if(moi>0){const y=an<0?lerp(-260,640,moi):650+8*exp(-an*4)*sin(an*20),th=1-clamp((an-.5)/1.4);at(960,y,-.12+.05*sin(s.t*17)*clamp(an));line(-240,0,220,0,'#fff0cf',18);for(let i=0;i<9;i++)line(-180+i*42,-70+abs(i-4)*8,-170+i*42,70-abs(i-4)*8,'#fff0cf',11);path('M210-60C290-70 340-20 346 0C330 40 280 62 210 56Z','#fff0cf');dot(276,-12,15,'#5a2a4a');path('M-236 0L-330-80L-306 0L-330 80Z','#fff0cf');
    if(th>0){g.save();g.beginPath();g.rect(-400,-200,900,400);for(let i=0;i<9;i++){const q=clamp((1-th)*1.7-rand(i)*.7),X=-190+i*54,Y=(i%2?1:-1)*60;if(q>0){g.moveTo(X+110*q,Y);g.arc(X,Y,110*q,0,TAU,true)}}g.clip('evenodd');khoi('M-240-20C-130-140 150-140 330-10C340 6 330 20 316 30C170 140-130 130-240 24L-350 100L-320 0L-350-96Z','#5fb0e8',()=>{oval(40,80,320,70,'#cfeeff');oval(0,-100,260,30,'#2f6fc0')});eye(256,-22,20,{shut:1});g.restore()}done();
    if(an>0)for(let i=0;i<10;i++){const k=clamp(an*2.4-i*.09);if(k>0){const q=i/10*TAU;chNho(i+20,960+cos(q)*lerp(900,250,outCubic(k)),y+sin(q)*lerp(300,96,outCubic(k))+10*sin(s.t*15+i),.56,cos(q)>0?.4:-.4,cos(q)>0?-1:1)}}}
  // ba con tiền cảnh nhìn thẳng Vụn
  const nhin=nh>.3;for(let i=0;i<3;i++){const x=[430,130,760][i],y=[930,1000,1010][i],k=outBack(clamp(ra*1.4-i*.2));if(k>0)chanHai(x+(nhin?60:0)*smooth(nh),lerp(1200,y,k)-(nhin?14*abs(sin(s.t*9+i)):0),1.15,{seed:i,look:nhin?[1,-.2]:[.4,-.6],mieng:nhin?.6+.4*sin(s.t*12+i):0,c:['#ffcf6a','#ff9d8a','#ffe0a0'][i]})}
  const chay=s.on('cũng là bữa tối',1.1,-.25,inCubic);glow(1420,860,300,XANH,.4);vun(lerp(1420,1500,chay),lerp(lerp(120,850,outCubic(s.t/1.9)),1010,chay)-(nh>0?30*abs(sin(s.t*12)):0),1.25*(1-.25*chay),{form:'nua',tam:nh>.2?'so':an>0?'lo':'binh',look:[-1,0],r:nh>.2?.06*sin(s.t*36):0});done()},
'day-ranh'(s){
  const het=s.at('Hết đường rơi'),k=clamp(s.t/(het-.15)),lui=seg(s.t,s.at('chỗ sâu nhất')-.35,s.at('chỗ sâu nhất')+.75,outCubic),lao=lui>0?1-lui:seg(s.t,het-.45,het,x=>clamp(x)**2),h=s.t-het,ten=s.on('đáy rãnh',.5,.2),[a,b]=shake(h>0?26*exp(-h*4):0);
  if(h<0||lui>0){at(960,1080,0,1+lao*7);g.translate(-960,-1080);nenDoc(0,1080);for(const d of[-1,1])poly([[960+d*980,560],[960+d*500,640],[960+d*330,820],[960+d*150,1085],[960+d*980,1085]],'#1c0a3c');for(const d of[-1,1])poly([[960+d*980,600],[960+d*560,680],[960+d*400,860],[960+d*230,1085],[960+d*980,1085]],'#2c1452');
    // thước độ sâu
    line(300,36,300,1056,'#1b0b3a',26);line(300,36,300,1056,'#fff4d8',12);for(let i=0;i<=11;i++)line(270,36+i*92.7,330,36+i*92.7,'#fff4d8',i%5?7:12);
    [[0,560,90],[3,1420,60],[1,1500,170],[4,640,250],[5,1360,330],[2,560,400]].forEach(([j,x,y],i)=>con(j,x+40*sin(s.t+i),y+8*sin(s.t*2+i),.34,0,i%2?-1:1));at(700,585,0,.24);lonBien(0,0,1,{});done();caOc(960+330,800,.24,{});
    const u=lui>0?1:1-pow(1-k,1.7),y=lerp(50,1046,u);for(let i=1;i<9;i++){g.save();fade(.35*(1-i/9)*(1-k));dot(960,y-i*24*(1-k)-i*3,34-i*3,XANH);g.restore()}line(318,y,860,y,'#6dff9e',7);glow(960,y,190,XANH,.7);vun(960,y-20,.62,{form:'nua',tam:lui>0?'khoai':'so',look:[0,lui>0?-1:1],keo:1.6*(1-k)});if(lui>0){tauChien(1240,40,.16);for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade(1-q);ring(960,1046,40+q*170,'#ffe27a',8);g.restore()}line(960,70,960,lerp(70,930,lui),'#ffe27a99',6)}done();
    tag(560,lerp(150,900,u),vn(round(10935*u))+' m',{size:92,b:'#1b0b3a',c:'#ffe27a',p:1-lao*2});if(lui>.5)tag(1500,960,'sâu nhất đại dương',{p:(lui-.5)*2,size:62,b:'#ff4f5e'})}
  else{camera(960+a,540+b,lerp(1.25,1,outCubic(h/3)));nenRanh({v:18});rays(960,860,{c:'#ffd23a',a:.14,n:18});sanRanh(790,{c:['#8a3c2a','#e08e2c','#ffcf4a']});softShadow(960,935,240,30,.5);
    for(let i=0;i<26;i++){const u=clamp(h/2.6),q=rand(i)*PI,d=(120+520*rand(i+3))*outCubic(u);g.save();fade((1-u)*.9);dot(960+cos(q)*d*1.3,920-sin(q)*d*.42,(34+34*rand(i+6))*(1-u*.4),i%2?'#ffb84a':'#ffe08a');g.restore()}shock(960,910,h,{r:1100,c:'#ffe9a0'});
    glow(960,790,480,XANH,.35);const bp=.5*exp(-h*3.4)*cos(h*13);vun(960,800,1.75,{form:'nua',tam:h<.7?'choang':h<2.4?'khoai':'vui',look:[.4*sin(s.t*1.4),-.6],bep:bp});
    // cắm cờ nhỏ ở đáy
    if(ten>0){at(1370,860,.03*sin(s.t*3),outBack(ten));box(-9,-330,18,340,'#7a4526',6);g.beginPath();g.moveTo(8,-326);g.quadraticCurveTo(110,-370+16*sin(s.t*5),220,-326);g.quadraticCurveTo(330,-290+16*sin(s.t*5+1),430,-322);g.lineTo(430,-190);g.quadraticCurveTo(320,-160+16*sin(s.t*5+1),220,-196);g.quadraticCurveTo(110,-236+16*sin(s.t*5),8,-196);g.closePath();fill('#ff4f5e');text(218,-256,'Mariana',84,{c:'#fff4d8',w:900});done()}
    done();tag(960,160,'10.935 m',{p:1,size:128,b:'#1b0b3a',c:'#ffe27a'})}},
'bun-tho'(s){
  const tho=s.on('bùn vẫn thở',.6,.4),toi=s.on('Bữa tối',1.3,.25),dx=s.on('một đốm xanh',.8,.3),q=nhip(s.t,.42,-.2),ph=1+.15*tho*(q-.35);camera(960,lerp(560,600,dx),lerp(1,1.22,smooth(dx)));bg('#0a0424','#1c0a42','#4a1a4a');glow(960,520,760,'#ffb040',.3+.2*q*tho);rai(26,8,-20,(i,x,y,z)=>dot(x,y,4+7*z,'#ffe08acc'));
  // sườn đất phía sau rồi ngực bùn phồng xẹp
  hills(560,'#4a1f4a',{seed:4,amp:40});const Y=690,g0=(o,c)=>{g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=40;i++){const x=-200+i*58,u=(x-960)/900;g.lineTo(x,Y+o-150*(ph-1)*8*exp(-u*u*2.2)*.9+36*u*u*2+6*sin(i*1.3))}g.lineTo(2200,1300);g.closePath();fill(c)};g0(-26,'#a8522a');g0(0,'#ffc24a');g0(54,'#e8963a');g0(170,'#c46a34');g0(310,'#8a3f3a');
  const nang=-150*(ph-1)*8*.9;for(let i=0;i<30;i++){const x=rand(i)*W,y=Y+90+rand(i+5)*330;oval(x,y+nang*.3,16+20*rand(i),7,i%2?'#ffd98a66':'#7a2f3a66')}
  // hơi thở: bong bóng phì ra từ hai lỗ thông
  if(tho>0)for(const d of[-1,1]){oval(960+d*560,Y+34+nang*.35,56,17,'#5a2424');for(let i=0;i<6;i++){const u=frac(s.t*.42+i/6*.5);g.save();fade((1-u)*tho*1.2);const R=(16+22*u);dot(960+d*(560+30*sin(u*7+i)),Y+10-u*(320+40*i),R,'#ffe9c066');ring(960+d*(560+30*sin(u*7+i)),Y+10-u*(320+40*i),R,'#ffe9c0',4);g.restore()}}
  // vi khuẩn chui từ các hốc lên phía Vụn
  const C=['#7bd84a','#4fc8ff','#ff8fd0','#ffb04d','#c69bff'];for(let i=0;i<13;i++){const a=PI*(.06+.88*i/12),k=outCubic(clamp(toi*1.6-rand(i)*.5)),R=lerp(560+80*(i%2),330+90*(i%2),k),x=960+cos(a)*R*1.45,y=Y+90+nang*.6+sin(a)*R*.68;dot(960+cos(a)*(R+60)*1.45,Y+90+sin(a)*(R+60)*.68,58,'#7a3234aa');glow(x,y,120,C[i%5],.35+.35*k);const nh=k>.8?10*abs(sin(s.t*9+i)):0;bacteria(x,y-nh,.86,{c:C[i%5],rot:.25*sin(s.t*2+i)+(cos(a)>0?-.25:.25),seed:i,mood:0,open:k>.7?.3+.6*abs(sin(s.t*9+i)):.05})}
  const VY=Y-96+nang;glow(960,VY,lerp(330,560,dx),XANH,.4+.35*dx);if(dx>0)rays(960,VY+70,{c:XANH,a:.24*dx,n:14,r:700});vun(960,VY,1.45,{form:'nua',tam:toi>.6?'lo':tho>.3?'chan':'khoai',look:toi>.6?[.9*sin(s.t*2.6),.9]:[.2,.8],core:1+1.1*dx,r:.04*sin(s.t*2.6)});done()},
});

// ==== src/70-cu-lat.js
// ================= CHƯƠNG 6: CÚ LẬT =================
KZ.enter({'mot-phan-tram':{type:'fade',c:'#0b2a2a',len:.3},'tua-nguoc':{type:'flash',c:'#ffffff',len:.35},'tu-dau-ra':{type:'iris',x:960,y:560,len:.6},'tat-bom':{type:'push',dir:'left',len:.5},'ban-an':{type:'fade',c:'#1a1030',len:.3},'van-dang-roi':{type:'fade',c:'#2a1040',len:.3}});
// nhà nhỏ có bếp
function nhaBep(x,y,s,o={}){const {khoi:kh=1}=o;at(x,y,0,s);box(-260,-330,520,340,'#f2b27a',10);path('M-320-320L0-520L320-320Z','#c9455c');path('M0-520L320-320H190Z','#a02f4c');box(150,-560,70,170,'#a8584a',6);if(kh)smoke(186,-560,{h:360,w:44,c:'#fff4e0',sp:.3,n:9});box(-215,-275,430,250,'#7a3f4a',12);box(-205,-265,410,230,vgrad(-265,-35,'#ffe9a8','#ffc97a'),8);
  box(-60,-120,230,85,'#5a6aa8',8);box(-60,-120,230,16,'#8a9ad8',6);for(let i=0;i<5;i++){const q=.7+.3*sin(T*13+i*2);path(`M${2+i*22}-120q-12 ${-22*q} 0 ${-40*q}q12 ${18*q} 0 ${40*q}Z`,'#4fc8ff')}khoi('M-18-160H122Q120-128 96-124H8Q-16-128-18-160Z','#c9cfe8',()=>box(60,-170,80,60,'#9aa4d0'));box(-34,-170,172,14,'#e6ebff',7);line(122,-164,170,-176,'#2a1a4a',11);for(let i=0;i<3;i++){const u=frac(T*.6+i/3);g.save();fade(1-u);curve(20+i*34,-176-u*60,34+i*34,-192-u*60,20+i*34,-212-u*60,'#ffffff',7);g.restore()}
  at(-130,-36);folk(3,0,0,.92,{look:[.7,.2],rh:[92,-92],smile:.9});done();done()}
KZ.film({
'mot-phan-tram'(s){
  const roi=s.on('Trong số các-bon',2.9,-.15,x=>clamp(x)),mot=s.on('một phần trăm',.6,.2),hoi=s.on('Vậy phần kia',.6,.2),A=s.at('Trong số các-bon');nenDoc(0,1080);
  for(const d of[-1,1])poly([[960+d*980,760],[960+d*470,830],[960+d*300,930],[960+d*200,1085],[960+d*980,1085]],'#2c1452');hills(1030,'#d98a2e',{seed:5,amp:8});hills(1050,'#ffc24a',{seed:9,amp:6});
  // trăm đốm: xếp hàng ở mặt nước rồi rơi, bị đớp dọc đường
  const V=[[0,430,330,1],[1,1500,350,-1],[3,760,470,1],[4,1200,450,-1],[2,420,560,1],[5,1500,610,-1],[0,1080,640,1],[6,700,700,1]];let an=0;
  for(let i=0;i<100;i++){const c=i%20,r=floor(i/20),vao=outBack(clamp((s.t+.45-c*.03-r*.08)/.3)),x0=333+c*66,y0=210+r*62,la=i===53,v=V[i%8],tre=rand(i)*.42,u=clamp((roi-tre)/(1-tre)*1.35),yd=la?1002:min(880,v[2]+60*rand(i+7)+(i%9===0?160:0)),xd=la?960:lerp(x0,v[1]+v[3]*70,.85),q=la?clamp(roi*1.02):clamp(u*(1000/(yd+120)));if(q>=1&&!la){an++;continue}const w=q>0?18*sin(s.t*2+i):0;dom0(lerp(x0,xd,smooth(q))+w*(la?1-q:1),lerp(y0,yd,q*q*.4+q*.6),(la?lerp(17,26,q):17-3*q)*vao,{a:1})}
  V.forEach(([k,x,y,d],i)=>{const h=clamp(roi*4-i*.2),b=roi>.05&&roi<1?abs(sin(s.t*9+i*2)):0;con(k,lerp(d>0?-300:2220,x+50*sin(s.t*1.6+i*2),outCubic(h)),y+22*sin(s.t*2.2+i),.52*(1+.10*b),.1*sin(s.t*5+i),d)});
  if(mot>0){for(let i=0;i<3;i++){const u=frac(s.t*.7+i/3);g.save();fade((1-u)*.8);ring(960,1002,30+u*150,XANH,8);g.restore()}line(960,150,960,930,'#6dff9e55',6)}
  if(hoi>0){dim(.35*hoi);for(let i=0;i<99;i++){const a=i*2.399+s.t*.25,R=(60+31*sqrt(i))*outCubic(hoi);g.setLineDash([7,7]);ring(960+cos(a)*R*1.25,500+sin(a)*R*.86,13,alpha(XANH,.75),4);g.setLineDash([])}text(960,505,'?',330*outBack(hoi)+.1,{c:'#ffe27a',outline:26,w:900})}
  vun(960,975,.62*outBack(mot),{form:'nua',tam:hoi>.3?'lo':'khoai',look:[0,-1]});if(mot>0){glow(960,1000,140,XANH,.6)}
  if(roi<=0||s.t<A+.4)tag(960,610,'100 phần',{p:clamp((s.t-.5)*2),size:96,b:'#12604a',c:'#c8ffd8'});else tag(1560,880,'1%',{p:mot,size:170,b:'#12604a',c:'#c8ffd8'})},
'hoi-tho'(s){
  const tan=s.on('Hơi thở ấy',1,.3,inOut),th=s.on('thành hơi thở',.5,.4),nam=seg(s.t,s.at('có khi')-.1,s.at('gặp lại')+.2),len=s.on('gặp lại bầu trời',1,.15);
  if(tan<1){nenDem({v:20,anh:'#19c9a9'});hills(960,'#2a1258',{seed:3,amp:30});
    const D=[()=>chanCheo(0,0,.62,{mieng:.4*th,look:[.6,.4]}),()=>lonBien(0,0,1.15,{di:.2,look:[.6,-.2]}),()=>caOc(0,0,.95,{look:[.5,-.5],cuoi:.9}),()=>canCau(0,0,.78,{ham:.3+.3*th*nhip(s.t,.8),look:[-.6,.4]}),()=>caDen(0,0,1.15,{dir:-1,mieng:.4*th*nhip(s.t,.8,1),look:[.5,0]}),()=>chanHai(0,0,1,{dir:-1,mieng:.5*th})];
    [[380,310,240,-20],[430,800,290,20],[960,560,330,-10],[1500,740,-300,-40],[1510,270,-310,10],[960,900,-150,-30]].forEach(([x,y,mx,my],i)=>{const k=outBack(clamp((s.t+.35-i*.14)/.45)),hp=nhip(s.t,.8,i);glow(x,y,360,['#ff8a4c','#ff8fb0','#ffc2dc','#b8ff6a','#5a8aff','#ffcf6a'][i],.3);at(x,y+10*sin(s.t*1.6+i),0,k*(1+.03*hp));D[i]();done();
      if(th>0)for(let j=0;j<7;j++){const u=frac(s.t*.36+j/7+i*.13),X=x+mx*(1+u*.5)+30*sin(u*6+i),Y=y+my-u*330;dom0(X,Y,(9+13*u)*th,{a:(1-u)*1.4*th});}})
    ;vun(960,235+8*sin(s.t*2),.8,{form:'nua',tam:th>.4?'vui':'binh',look:[.9*sin(s.t*2),.7],core:1+.5*th})}
  if(tan>0){clip(()=>g.arc(960,560,1200*tan,0,TAU),()=>{bg('#0a0a3a','#141454','#0a0a3a');stars({n:150});const X=800,Y=560,R=420;glow(X,Y,640,'#4fa8ff',.4);
    const F=(u,k)=>[X-R*1.08+u*R*2.16,Y+(k?170:-110)+(k?-1:1)*(90*sin(u*5.2+.6+k)+30*sin(u*11))];
    earth(X,Y,R,{spin:s.t*.12});clip(()=>g.arc(X,Y,R,0,TAU),()=>{for(const k of[0,1]){for(const[c,w]of[['#0b2a80',92],[k?'#2f6fe8':'#35b8e8',70],['#ffffff55',8]]){g.beginPath();for(let i=0;i<=50;i++)g.lineTo(...F(i/50,k));pen(c,w)}for(let i=0;i<9;i++){const u=frac(i/9+(k?1:-1)*s.t*.11);dom0(...F(u,k),19,{})}for(let i=0;i<4;i++){const u=frac(i/4+(k?1:-1)*s.t*.11),d=k?1:-1,p=F(u,k),q=F(u+d*.02,k);at(p[0],p[1]+(k?0:0),atan2(q[1]-p[1],q[0]-p[0]));poly([[60,0],[34,-17],[34,17]],'#ffffffcc');done()}}shine(X,Y,R,.4)});
    // đốm về trời
    if(len>0){const p=F(.80,0),x=lerp(p[0],1560,len),y=lerp(p[1],300,outCubic(len));for(let i=1;i<9;i++)dom0(lerp(x,p[0],i*.1*len),lerp(y,p[1],i*.1*len),20-i*2,{a:.5-.05*i});dom0(x,y,lerp(20,44,len));if(len>.9)burst(1560,300,s.t-s.at('gặp lại bầu trời')-.7,{c:[XANH,'#fff'],r:230,n:18});cloud(1560,360,.9*outBack(len),'#e8f4ff')}
    if(nam>0){tag(1540,800,vn(round(1000*nam/10)*10)+' năm',{p:1,size:124,b:'#1b0b3a',c:'#ffe27a'})}})}},
'tua-nguoc'(s){
  const HT=6400,v=inOut(clamp((s.t+.25)/(s.at('Đốm xanh')+1.5))),off=lerp(HT-1080,0,v),z=s.on('từ đâu ra',.8,.55,inOut),sp=clamp(4*v*(1-v));camera(960,lerp(540,620,z),lerp(1,2.35,z));nenDoc(off,HT);
  // các bạn cũ vụt qua theo chiều ngược
  [[5900,1470,()=>chanHai(0,0,1.3,{dir:-1})],[5350,420,()=>caOc(0,0,1,{})],[4700,1500,()=>lonBien(0,0,.9,{dir:-1})],[4000,400,()=>canCau(0,0,.8,{dir:-1})],[3300,1500,()=>mucMa(0,0,.62,{xoe:.8})],[2550,420,()=>caRiu(0,0,1,{})],[1800,1500,()=>caDen(0,0,1.1,{dir:-1})],[1100,420,()=>chanCheo(0,0,.6,{})]].forEach(([y,x,f],i)=>{const Y=y-off;if(Y>-400&&Y<H+400){at(x,Y,.12*sin(s.t*3+i));f();done()}});
  speedLines({ang:-PI/2,n:34,a:.55*sp,sp:3.6,c:'#fff4d8',len:380});if(off<700)for(let i=0;i<6;i++)phuDu(i,180+i*330+(i>2?120:0),260+(i%2)*520-off*.8+12*sin(s.t+i),.6,.2*sin(s.t+i),i%5);
  // Vụn trở lại từng hình cũ
  const kq=clamp(v*1.02),doi=[.2,.45,.7,.93],n=doi.filter(a=>kq>a).length,g0=doi[n-1],nay=n?exp(-(kq-g0)*26):0,X=960,Y=560;glow(X,Y,460,XANH,.4);if(n&&nay>.02)ring(X,Y,lerp(420,200,nay),alpha('#ffffff',nay*.8),16*nay);
  if(n<4)vun(X+30*sin(s.t*9)*sp,Y,1.75*(1+.16*nay),{form:['nua','vien','bong','bong'][n],tam:n<3?(sp>.4?'choang':'binh'):'vui',look:[0,-1],manh:n<3?1:0,r:-.25*sin(s.t*6)*sp});else taoTron(X,Y,2.1*(1+.12*nay),{c:1,xanh:1,mat:{look:[0,z>.3?.9:-.2],smile:.9},r:.05*sin(s.t*1.4)});
  if(z>.2){g.setLineDash([14,12]);g.lineDashOffset=-s.t*36;ring(X,Y+85,46*z,'#fff',5);g.setLineDash([])}done();
  // nút tua trên máy
  const a=1-z;if(a>0){g.save();fade(a);const q=1+.06*sin(s.t*14);at(330,190,0,q);box(-170,-92,340,184,'#1b0b3acc',34);for(const d of[0,1])poly([[20-d*110+60,-54],[20-d*110-46,0],[20-d*110+60,54]],'#ffe27a');done();g.restore()}
  if(z>.6)text(1520,330+8*sin(s.t*4),'?',270*outBack((z-.6)*2.5)+.1,{c:'#ffe27a',outline:22,w:900})},
'tu-dau-ra'(s){
  // máy bám đốm xanh dọc bờ biển lúc bình minh
  const M=[[960,0],[2650,s.at('từ không khí')],[4250,s.at('khói xe')],[5750,s.at('bếp nhà ai')],[7300,s.at('một hơi thở ra')]];let cx=960;for(let i=1;i<5;i++)cx+=(M[i][0]-M[i-1][0])*seg(s.t,M[i][1]-.62,M[i][1]+.12,inOut);const Yd=760;
  bg('#7a5fd0','#ff8fa8','#ffc98a','#fff0b0');sun(1420-(cx-960)*.04,560,120,{halo:2.6});rays(1420-(cx-960)*.04,560,{a:.16,c:'#fff6d0'});clouds(7,{y0:70,y1:360,c:'#ffe3dc',a:.9,s:1});hills(690,'#c97ab8',{seed:3,amp:60,dx:cx*.12});hills(745,'#8a5fb8',{seed:8,amp:46,dx:cx*.28});
  g.save();g.translate(960-cx,0);
  // đất liền rồi biển bên trái
  hills(Yd+10,'#5fbf7a',{seed:5,amp:10});g.beginPath();g.moveTo(cx-1100,Yd+50);g.lineTo(cx+1100,Yd+50);g.lineTo(cx+1100,1200);g.lineTo(cx-1100,1200);g.closePath();fill('#3f9f68');box(3150,Yd+66,5600,150,'#5a4a7a');for(let i=0;i<46;i++)box(3200+i*122,Yd+134,66,12,'#ffe9a0',6);
  poly([[-400,Yd-20],[1900,Yd-20],[2160,1300],[-400,1300]],vgrad(Yd,1080,'#38d8c4','#0d6794'));g.beginPath();g.moveTo(1880,Yd-24);g.quadraticCurveTo(2000,Yd+40,2130,1200);g.lineTo(2500,1200);g.quadraticCurveTo(2320,Yd+20,2160,Yd+20);g.closePath();fill('#ffe0a0');
  for(let i=0;i<9;i++)curve(-60+i*210,Yd-20,30+i*210,Yd-46-8*sin(s.t*2+i),130+i*210,Yd-20,'#eafff4',9);
  // tảo khổng lồ nhô trong khung kính lúp
  const kl=1;dot(960,520,372,'#1b0b3a55');clip(()=>g.arc(960,510,360,0,TAU),()=>{box(500,100,900,900,vgrad(150,870,'#c8ffb0','#22c9b4','#0b86a6'));for(let i=0;i<10;i++)bongPD(i,'#12a59a',640+rand(i)*640,220+rand(i+3)*600,.5,i,.6);taoTron(960,510,1.95*kl,{c:1,mat:{look:[.9,-.4],smile:1,open:.3},r:.04*sin(s.t*2)})});ring(960,510,360,'#ffe9a0',26);ring(960,510,346,'#c9761a',8);line(1215,765,1370,925,'#7a4526',46);line(1215,765,1370,925,'#d99a55',26);
  for(let i=0;i<6;i++)tree(2330+i*150+(i%2)*40,Yd+44,.6+.3*rand(i),{seed:i,c:['#2f9f62','#5fc870'][i%2]});for(let i=0;i<15;i++)phanTu(1900+rand(i)*1500,110+rand(i+4)*470+16*sin(s.t*2+i),.55+.3*rand(i),.6*sin(s.t+i));
  // xe máy nhả khói
  xeMay(4350,Yd+170,1.95,{i:1});for(let i=0;i<12;i++){const u=frac(s.t*.6+i/12);g.save();fade((1-u)*.95);dot(3950-u*420,Yd+86-u*150+20*sin(i*2+u*5),30+76*u,['#8a7a9a','#a898b0','#75688a'][i%3]);g.restore()}for(let i=0;i<3;i++)tree(4850+i*150,Yd+40,.7,{seed:i+4});
  nhaBep(5900,Yd+66,1.2);
  // người thở ra
  at(7010,Yd+520);folk(2,0,0,3.4,{look:[.9,-.4],open:.55+.15*sin(s.t*6),smile:.2,lh:[-50,10],rh:[50,10]});done();for(let i=0;i<10;i++){const u=frac(s.t*.55+i/10);g.save();fade((1-u)*.8);dot(7180+u*460,Yd+520-480-60*u+26*sin(i+u*4),24+66*u,'#ffffffcc');g.restore()}
  g.restore();
  // đốm xanh nhảy ngược về từng nơi
  const P=[[960,600],[2650,360],[3985,Yd+60],[6122,Yd-620],[7330,Yd+30]];let px=P[0][0],py=P[0][1],nh=0;for(let i=1;i<5;i++){const k=seg(s.t,M[i][1]-.62,M[i][1]+.12,inOut);if(k>0){px=lerp(P[i-1][0],P[i][0],k);py=lerp(P[i-1][1],P[i][1],k)-260*sin(k*PI);nh=k}}
  const X=px-cx+960;for(let i=1;i<8;i++)dom0(X+i*(nh<1&&nh>0?-34:0),py+(nh<1&&nh>0?i*6:0),26-i*2.6,{a:nh<1&&nh>0?.6-.07*i:0});if(s.t>M[1][1]-.1&&s.t<M[2][1]-.5)phanTu(X,py,1.6,.3*sin(s.t*2));dom0(X,py+8*sin(s.t*3),34);
  const w=[['không khí',1],['khói xe',2],['bếp nhà ai',3],['hơi thở',4]];w.forEach(([t,i])=>{const p=clamp((s.t-M[i][1]+.1)/.4)*(i<4?1-clamp((s.t-M[i+1][1]+.7)/.2):1);if(p>0)tag(i===4?1420:960,i===4?880:960,t,{p,size:88,b:['','#1f6fc8','#5a3a7a','#c9455c','#12604a'][i]})})},
'bang-chuyen'(s){
  const xu=s.on('nằm ngoài đời ta',1.4,.9,inOut),ch=s.on('chuyển chừng',.8,.4),so=s.on('mười tỉ tấn',.6,.2);const z=lerp(1.35,.77,xu);const xd=s.on('từ bầu trời',1.7,.1,inOut);camera(960,lerp(lerp(430,772,xu),1130,xd),z+.25*xd);
  // toàn cảnh cao 1700: trời, phố, biển, tầng sâu
  bg('#3fb0ff');box(-400,-500,2800,1000,vgrad(-200,430,'#3f9fff','#9fe6ff','#fff2c8'));sun(330,130,80);clouds(5,{y0:20,y1:200,s:.8});hills(380,'#5fbf8f',{seed:4,amp:40});city(432,{c:'#5a78c8',win:'#fff2b0',n:12,h:230,lit:.4});
  box(-400,430,2800,2200,vgrad(430,1500,'#2fd0c0','#1487b8','#4a4fd0','#1a1c70','#0d0a3a','#4a1a50'));matNuoc(430);for(let i=0;i<14;i++)bongPD(i,i<5?'#1a9fb0':'#2a2f98',W*rand(i),520+i*66,.6,i,.6);
  // cầu tàu, người ngồi thả chân ngay trên thế giới bên dưới
  for(let i=0;i<4;i++)box(1180+i*170,400,22,150,'#7a4526',6);box(1130,380,700,30,'#c98a4a',10);at(1420,388,0,1.05);folk(3,0,0,1,{pose:'sit',look:[-.4,xu>.3?1:.2],smile:.8});done();at(1620,388,0,.8);folk(0,0,0,1,{pose:'sit',dir:-1,look:[.6,xu>.3?1:.2],smile:1,open:.3});done();
  // băng chuyền gầu: hai bánh răng, sinh vật đạp
  const cx=960,y0=500,y1=1360,L=y1-y0,Rk=96,quay=ch>0?(s.t-s.at('chuyển chừng')+.4):0,v=quay*150;for(const y of[y0,y1]){at(cx,y,v/Rk);for(let i=0;i<10;i++){at(0,0,i*TAU/10);box(-17,-Rk-24,34,50,'#c9761a',8);done()}dot(0,0,Rk,'#e0962a');dot(0,0,Rk*.72,'#ffc93d');dot(0,0,26,'#7a4526');done()}line(cx-Rk,y0,cx-Rk,y1,'#7a4526',18);line(cx+Rk,y0,cx+Rk,y1,'#7a4526',18);
  const per=2*L,nG=14;for(let i=0;i<nG;i++){const q=(i/nG*per+v)%per,xuong=q<L,X=cx+(xuong?Rk+52:-Rk-52),Y=xuong?y0+q:y1-(q-L),r=xuong?0:PI;at(X,Y,r);path('M-62-40H62L46 42H-46Z','#ff7a4f');path('M10-40H62L46 42H20Z','#d3476a');box(-70,-50,140,18,'#ffd0a1',8);done();if(xuong){for(let j=0;j<4;j++)dom0(X-36+j*24,Y-54-(j%2)*15,15)}}
  if(ch>0)for(let i=0;i<14;i++){const u=frac(s.t*.8+i/14);dom0(lerp(cx+Rk+60+(rand(i)-.5)*420,cx+Rk+52,u),lerp(210,y0-40,u*u),12,{a:ch})}
  chanCheo(560,640+8*sin(s.t*9),.62,{mieng:.3,look:[.9,.2],t:s.t*2});line(720,660,cx-Rk+10,y0+70,'#ffe27a',0.01);caDen(470,960+12*sin(s.t*2),1.1,{look:[.8,0],mieng:.2});con(4,1480,680+20*sin(s.t*2),.75,0,-1);con(5,1760,900+20*sin(s.t+1),.8,0,-1);con(6,1900,1180+20*sin(s.t*1.4),.7,0,-1);con(2,60,1080+16*sin(s.t*1.4),.8);con(0,40,700+16*sin(s.t*1.7),.6);lonBien(520,1300,.95,{di:1});caOc(1560,1310,.9,{dir:-1,look:[.6,-.2]});vun(cx+Rk+360,1040+10*sin(s.t*2),1.1,{form:'nua',tam:'haha',look:[-.9,-.2]});hills(1500,'#d98a2e',{seed:6,amp:16});g.restore();
  tag(420,120,'10 tỉ tấn mỗi năm',{p:so,size:80,b:'#12604a',c:'#c8ffd8'})},
'tat-bom'(s){
  const tat=s.on('tắt sự sống',.35,-.1),h=s.t-s.at('tắt sự sống')-.1,may=s.on('trên máy tính thôi',.8,.3,inOut),co=s.on('tăng hơn một nửa',1.4,.7),nong=s.on('nóng thêm',1.2,.2),A=[1020,455],ww=1240,hh=760;
  bg('#1c1450','#2a1c6a','#160f42');for(let i=0;i<9;i++)box(-40+i*230,0,200,1080,i%2?'#ffffff05':'#00000012');box(0,945,W,140,'#0d0830');box(0,935,W,20,'#4a3a9a');
  camera(lerp(1080,960,may),lerp(470,540,may),lerp(1.42,1,may));box(A[0]-ww/2-34,A[1]-hh/2-34,ww+68,hh+68,'#0d0830',44);box(A[0]-ww/2-22,A[1]-hh/2-22,ww+44,hh+44,'#8a9ad8',36);box(A[0]-90,A[1]+hh/2+20,180,90,'#5a68b0');box(A[0]-220,A[1]+hh/2+92,440,26,'#8a9ad8',12);
  g.save();g.beginPath();g.roundRect(A[0]-ww/2,A[1]-hh/2,ww,hh,20);g.clip();const x0=A[0]-ww/2,y0=A[1]-hh/2,Ym=y0+350;box(x0,y0,ww,360,vgrad(y0,Ym,mix('#4fb8ff','#f0b860',nong*.7),mix('#c8f0ff','#ffeab0',nong*.7)));sun(x0+170,y0+110,56);hills(Ym-20,'#5fbf8f',{seed:4,amp:26,base:Ym+20});box(x0,Ym,ww,500,vgrad(Ym,y0+hh,mix('#2fd0c0','#5a8a9a',tat*.7),mix('#1a3a9a','#2a2a5a',tat*.7),mix('#1a0f4a','#16102e',tat)));
    // lưới mô phỏng
    for(let i=0;i<13;i++)line(x0+i*104,y0,x0+i*104,y0+hh,'#ffffff1c',3);for(let i=0;i<9;i++)line(x0,y0+i*96,x0+ww,y0+i*96,'#ffffff1c',3);
    const tb=min(s.t,s.at('tắt sự sống'));for(let i=0;i<70;i++){const y=Ym+20+frac(rand(i)+tb*.16*(1+rand(i+3)))*420,a=1-clamp(h*1.3-rand(i+5));if(a>0){const x=x0+30+rand(i+9)*(ww-60);g.save();fade(a);dot(x,y,11,'#fff4d8');dot(x+9,y+3,8,'#ffd9ae');g.restore()}}for(let i=0;i<5;i++)con([0,3,4,2,5][i],x0+150+i*235,Ym+130+(i%2)*170+(tat<1?12*sin(s.t*2+i):0),.4,0,i%2?-1:1,1-clamp(h*1.2-i*.12));
    for(let i=0;i<44;i++){const k=i%3===0?1:outBack(clamp(co*1.5-rand(i)*.5));if(k>0)phanTu(x0+70+(i%11)*108+60*(rand(i*3)-.5)+(floor(i/11)%2)*40,y0+46+floor(i/11)*82+44*(rand(i*5)-.5)+8*sin(s.t*2+i),.5*k,.5*sin(s.t+i))}
    if(tat>=1)for(let i=0;i<5;i++){const a=clamp(h*1.4-.7-i*.12);if(a>0){g.save();fade(a*.8);g.setLineDash([13,11]);g.lineDashOffset=-s.t*20;const x=x0+130+i*140,y=Ym+110+(i%2)*170+8*sin(s.t+i);g.beginPath();g.ellipse(x,y,62,27,0,0,TAU);g.moveTo(x-60,y);g.lineTo(x-96,y-26);g.lineTo(x-96,y+26);g.closePath();pen('#b8d8ff',5);g.setLineDash([]);g.restore()}}
    for(let i=0;i<5;i++)line(x0,y0+frac(s.t*.13+i/5)*hh,x0+ww,y0+frac(s.t*.13+i/5)*hh,'#ffffff16',7);if(h>0&&h<.28){box(x0,y0,ww,hh,alpha('#ffffff',.85*(1-h/.28)))}g.restore();
  // Đom gạt cần
  const go=lerp(-.62,.62,outBack(tat)),px=250,py=930,tx=px+sin(go)*230,ty=py-cos(go)*230;box(px-130,py-40,260,70,'#5a68b0',16);box(px-130,py-40,260,20,'#8a9ad8',10);line(px,py-30,tx,ty,'#c9cfe8',24);dot(tx,ty,40,'#a81f3a');dot(tx-4,ty-5,34,tat>.5?'#ff4f5e':'#4fe08a');dom(230,440+8*sin(s.t*2),1.45,{look:tat>.5?[.9,.1]:[.3,.9],mood:co>.3?1:0,smile:co>.3?-.4:.5,open:co>.3?.4:0,fly:.3,rh:[clamp((tx-230)/1.45,10,96),clamp((ty-440)/1.45,20,150)],glow:.6});
  // cột CO₂ và nhiệt kế
  if(co>0||nong>0){const bx=1130,by=752,H1=205,w1=150;for(const[i,v,c,t]of[[0,1,'#5a8ae0','282'],[1,lerp(1,445/282,co),'#ff5d74',String(round(lerp(282,445,co)))]]){const hhh=H1*v,X=bx+i*190;box(X-8,by-hhh-8,w1+16,hhh+16,'#0d0830',14);box(X,by-hhh,w1,hhh,c,10);box(X,by-hhh,w1*.3,hhh,'#ffffff33',10);text(X+w1/2,by-40,t,68,{c:'#fff'})}text(bx+170,by+48,'CO₂ (ppm)',50,{c:'#ffffff',outline:12})}
  if(nong>0)nhietKe(1570,615,.92*outBack(clamp(nong*2)),.3+.55*nong);done();tag(1630,930,'+1,6 °C',{p:s.on('một phẩy sáu',.5,.2),size:112,b:'#ff4f5e'})},
'khong-phep-mau'(s){
  const mu=s.hit('phép màu'),ga=s.on('gánh giúp',.9,.7,inOut),pt=s.on('một phần tư',.5,.2),ch=s.on('tốc độ của tuyết',1.2,1.1),Y=560;bg('#5a8ae0','#a8d8ff','#ffe9c8');clouds(5,{y0:60,y1:260,s:.8,a:.8});hills(520,'#8a9ad0',{seed:4,amp:50});
  // nhà máy, xe ở bờ xả khí
  g.save();g.translate(0,0);for(let i=0;i<4;i++){box(1290+i*150,250+40*(i%2),62,330,['#8a4a6a','#a85a6a'][i%2],6);box(1290+i*150,290+40*(i%2),62,26,'#fff4e0');smoke(1321+i*150,250+40*(i%2),{h:320,w:46,c:'#7a6a92',seed:i,sp:.26,n:9})}box(1240,470,740,160,'#5a3a6a',10);for(let i=0;i<8;i++)box(1275+i*86,500,46,44,'#ffe27a',6);g.restore();
  box(-20,Y+30,W+40,900,vgrad(Y,H,'#2fd0c0','#1478b8','#1a2f8a','#120f4a'));matNuoc(Y+30);poly([[1180,Y+40],[1940,Y-10],[1940,1100],[1400,1100],[1300,820]],'#4a2f5a');poly([[1180,Y+40],[1940,Y-10],[1940,Y+50],[1210,Y+90]],'#6a4a7a');tuyetNho(40,8,50,{r:12});
  // bốn bao khí; biển đỡ một
  const bao=(x,y,sc,r,t)=>{at(x,y,r,sc);path('M-96-70C-130 20-120 110-70 118H70C120 110 130 20 96-70Q50-40 0-46Q-50-40-96-70Z','#4a3a6a');path('M-88-62C-120 20-110 100-64 108H60C100 100 112 20 84-62Q46-36 0-40Q-46-36-88-62Z','#7a6a9a');path('M-60-72Q-90-120-40-126Q0-100 40-126Q90-120 60-72Q0-52-60-72Z','#7a6a9a');line(-62,-74,62,-74,'#ffc93d',13);phanTu(0,26,.85,.1*sin(T*2+t));done()};
  const vai=s.on('Biển chỉ gánh',.7,.3);if(vai>0){for(let i=0;i<4;i++){const k=outBack(clamp(vai*1.6-i*.2));if(k<=0)continue;if(i<3)bao(1400+i*195,Y-62-(i%2)*8,k*.92,.04*sin(s.t*3+i),i);else{const x=lerp(1160,820,ga),y=lerp(Y-60,Y-205,ga)+10*sin(s.t*1.8);bao(x,y,k*1.12,.06*sin(s.t*1.8),i)}}}
  if(ch>0)for(let i=0;i<4;i++){const u=clamp(s.t-s.at('tốc độ của tuyết')+.9-i*.42),x=1500+(i%2)*200+(i>1?-90:0),y1=Y-215-(i>1?150:0);if(u>0)bao(x,lerp(-160,y1,inCubic(u*1.8)),.86,.05*sin(i*4+s.t*2),i+4)}
  // biển là một vai sóng có mặt, hai tay nước đỡ bao
  if(ga>0||vai>0){const u=vai,by=Y+30;at(820,Y+90,0,1,max(.01,outBack(u)));g.translate(-820,-Y-90);path(`M330 ${Y+60}C430 ${by-90} 620 ${by-150} 820 ${by-110}C1020 ${by-150} 1130 ${by-60} 1220 ${Y+60}Z`,'#2fc0c8');path(`M330 ${Y+60}C430 ${by-90} 620 ${by-150} 820 ${by-110}`,'#dffcff',10);for(let i=0;i<5;i++)curve(480+i*140,by+10,540+i*140,by-22,610+i*140,by+10,'#8fecec',8);eyes(780,by-20,30,{gap:2.7,look:ga>.5?[.1,-1]:[.8,-.4],iris:'#0d3a6a',bc:'#0d3a6a',mood:ga>.5?1:0});mouth(780,by+42,54,{smile:ga>.5?.15:.7,c:'#0d3a6a'});
    if(ga>.2)for(const d of[-1,1])limb(820+d*170,by-60,lerp(820+d*220,820+d*100,ga),lerp(by-120,Y-120,ga),110,110,d,'#2fc0c8',44);done()}
  if(pt>0)tag(350,210,'khoảng 1/4',{p:pt,size:100,b:'#12604a',c:'#c8ffd8'});
  // Vụn đội mũ phù thủy, mũ rơi; cuối cảnh chậm rãi chở đốm đi xuống
  const vx=lerp(620,430,vai),vy=lerp(lerp(480,780,vai),930,ch*.7);if(vai<.5&&mu<1.2){const e=clamp(s.t*2);for(let i=0;i<9;i++)spark(vx+cos(i*.7+s.t)*300,vy+sin(i*.7+s.t)*230,24*nhip(s.t,1.4,i)*(1-clamp(mu*2)),'#fff6c0')}
  glow(vx,vy,300,XANH,.4);const sc=lerp(2,1.25,vai);vun(vx,vy,sc,{tam:mu>0&&vai<.3?'lo':ch>.2?'khoai':'vui',look:ch>.2?[.4,.8]:[.5,-.5],manh:mu>.1?1:0});
  const mh=mu>0?mu:0,my=vy-sc*96+mh*mh*560,mxx=vx+mh*260;if(my<1300){at(mxx,my,-.12+mh*2.6,sc);path('M-92 6Q0 34 92 6Q60-8 44-14L18-150Q-8-120-46-14Q-66-6-92 6Z','#5a3ad0');path('M-46-14Q0 6 44-14L40-36Q0-18-40-36Z','#ffd23a');spark(4,-72,22,'#ffe27a');done()}
  if(ch>0){for(let i=0;i<4;i++){g.save();fade(ch*(.8-.18*i));line(vx-70+i*46,vy-190-10*i,vx-70+i*46,vy-250-10*i,'#ffffff',8);g.restore()}at(690,960,0,ch);khoi('M-86 20C-90-60-10-96 40-66C84-40 80 20 40 30H-86Z','#ffb04d',()=>{for(let i=0;i<3;i++)ring(6,-14,16+i*20,'#c9561a',8)});path('M30 30C70 34 100 20 120-8Q136-14 134 6C128 36 90 44 60 44H-110Q-90 24-60 26Z','#ffe0a8');line(122,-6,130,-46,'#ffe0a8',8);line(108,0,108,-42,'#ffe0a8',8);eye(130,-50,12,{look:[.6,0]});eye(108,-46,12,{look:[.6,0]});done()}},
'ban-an'(s){
  const xu=s.on('Cả thế giới tối om',1.5,.2,inOut),vb=s.on('vụn bánh',.8,.3),re=s.on('bàn ăn của ánh sáng',1.3,.3,inOut),cy=lerp(0,900,xu)-lerp(0,520,re),z=lerp(1,.78,re),Y=560;
  bg('#0b0630');at(960,540,0,z);g.translate(-960,-540-cy);
  // trên: mặt trời ngồi bàn
  box(-500,-700,2900,1400,vgrad(-300,Y,'#ff9f4a','#ffd45a','#fff4b0'));rays(960,220,{a:.28,c:'#ffffff',n:20});const mm=.35+.35*abs(sin(s.t*5));sun(960,210+6*sin(s.t*2),235,{halo:1.7});eyes(960,170,32,{gap:2.9,look:[.2*sin(s.t),.8],iris:'#7a2f10',bc:'#a84a10'});oval(840,232,34,18,'#ff7a4f88');oval(1080,232,34,18,'#ff7a4f88');mouth(960,250,92,{smile:.9,open:mm,c:'#8a2f10'});
  // dưới: bóng tối và những kẻ đang chờ
  box(-500,Y+70,2900,2200,vgrad(Y+70,2000,'#149fb0','#2a3aa8','#120f4a','#0b0630','#2a1040'));for(let i=0;i<16;i++)bongPD(i,'#241a68',W*rand(i),950+rand(i+4)*800,.8,i,.6);
  // khăn bàn là mặt biển
  g.beginPath();g.moveTo(-500,Y-20);for(let i=0;i<=48;i++)g.lineTo(-500+i*60,Y-20+9*sin(i*.7+s.t*2));for(let i=48;i>=0;i--)g.lineTo(-500+i*60,Y+78+(i%2)*40+10*sin(i*.7+s.t*1.5));g.closePath();g.save();fill('#fffbe6');g.clip();for(let i=0;i<48;i++)for(let j=0;j<3;j++)if((i+j)%2)box(-500+i*60,Y-34+j*52,60,52,'#38c8bcaa');g.restore();
  // ổ bánh, đĩa trên bàn
  for(const[x,r]of[[430,0],[1500,.05]]){oval(x,Y-24,220,34,'#ffffff');oval(x,Y-30,180,24,'#dff0ff')}at(430,Y-86,.04*sin(s.t*3));khoi('M-170 40C-190-40-90-90 0-90C100-90 190-40 170 40Q0 66-170 40Z','#e8963a',()=>{oval(-20,-60,150,40,'#ffc97a');for(let i=0;i<4;i++)curve(-110+i*66,-50,-90+i*66,-10,-104+i*66,20,'#b8601a',10)});done();for(let i=0;i<4;i++)taoTron(1400+i*66,Y-70-(i%2)*44,.42,{c:i,mat:{look:[-.6,-.2],smile:.9}});
  // tay nắng bẻ bánh
  for(const d of[-1,1])limb(960+d*190,330,960+d*(d<0?390:330)+8*sin(s.t*7),Y-120+14*sin(s.t*7+d),200,200,-d,'#ffc531',46);
  // vụn bánh rơi
  for(let i=0;i<60;i++){const u=frac(rand(i)+s.t*(.10+.05*rand(i+4))),x=160+rand(i+7)*1600+24*sin(s.t+i),y=Y+60+u*1220;dot(x,y,9+10*rand(i),i%3?'#ffd9ae':'#fff4d8');dot(x+9,y+3,8,'#e8a86a');if(i%6===0)dom0(x,y,10,{a:.9})}
  glow(960,1430,900,'#ffb86a',.30);const h=i=>.25+.6*abs(sin(s.t*4+i));hills(1840,'#4a1a50',{seed:4,amp:20,base:2600});
  canCau(1540,1360,.92,{ham:h(0),look:[-.4,-.9]});lonBien(420,1650,1.15,{di:.2,hup:.8,look:[.6,-1]});at(330,1220,-.25);caDen(0,0,1.25,{mieng:h(1),look:[.8,-.8]});done();mucMa(985,1290,.62,{xoe:.5+.2*sin(s.t*2),look:[0,-1]});caOc(1430,1730,1.05,{dir:-1,look:[.5,-1]});at(960,1700,-.5);chanCheo(-60,0,.6,{mieng:h(2),look:[.8,-.8]});done();cua(720,1810,1,{seed:2});chanHai(1040,1830,.8,{mieng:h(3),look:[.2,-1]});
  const vy=lerp(Y+110,1500,smooth(clamp((s.t-.4)/(s.d-.6))));vun(745,vy,1,{form:'nua',tam:'vui',look:[.4,.6],keo:.5});done();vignette(.3*xu*(1-re),'#05031c')},
'van-dang-roi'(s){
  const HT=6000,phu=clamp(s.t/s.at('Có thể nó')),z0=s.on('hàng triệu năm',.8,.2),bay=seg(s.t,s.at('Ngoài khơi')-1.1,s.at('Ngoài khơi')+.9,inOut),cu=s.on('tuyết vẫn đang rơi',1.4,.7),off=lerp(HT-1080,-470,bay),YS=-off;
  // cột nước ban đêm
  const zz=seg(s.t,s.at('tuyết vẫn')+.6,s.d);camera(lerp(960,1010,zz),lerp(540,600,zz),1+.16*zz);
  g.fillStyle=stops(g.createLinearGradient(0,YS,0,YS+HT),[[0,'#2a6fc0'],[.05,'#1f52a8'],[.12,'#1a3a8a'],[.25,'#15226a'],[.5,'#0d0e45'],[.75,'#120a3a'],[.9,'#2a1040'],[1,'#4a1f3a']]);g.fillRect(0,0,W,H);
  if(YS>-200){box(0,-20,W,YS+30,vgrad(0,470,'#0a0a3c','#1c2a7a','#3a5ab8'));g.save();g.beginPath();g.rect(0,0,W,YS);g.clip();g.translate(0,YS-470);stars({n:130});moon(1500,130,70);glow(1500,130,280,'#fff4d8',.35);hills(430,'#141a5a',{seed:4,amp:26,base:480});for(let i=0;i<22;i++){const x=60+i*88,q=nhip(s.t,.5,i);glow(x,440+6*sin(i*3),30,'#ffd27a',.5*q);dot(x,440+6*sin(i*3),5,'#ffe9a0')}g.restore();for(let i=0;i<9;i++)box(1430+(rand(i)-.5)*120-40,YS+16+i*22,80+60*rand(i+2)+14*sin(s.t*3+i),7,'#ffe9b066',4)}
  for(let i=0;i<46;i++){const y=YS+300+(i+.5)*(HT-600)/46;if(y>-300&&y<H+300)bongPD(i,i<14?'#245a9a':i<30?'#1c2470':'#2a1a5c',W*rand(i+5),y,.7+.5*rand(i),i,.55)}
  [[4700,1440,()=>caOc(0,0,.9,{dir:-1})],[3900,430,()=>canCau(0,0,.75,{dir:-1})],[3000,1480,()=>mucMa(0,0,.6,{xoe:.7})],[2100,440,()=>caDen(0,0,1,{})]].forEach(([y,x,f])=>{const Y=y-off;if(Y>-400&&Y<H+400){at(x,Y);f();done()}});
  // tuyết: rơi ở mọi tầng
  for(let i=0;i<460;i++){const z=.45+.55*rand(i),y=YS+30+frac(rand(i+400)+s.t*.011*z)*(HT-240);if(y>YS+14&&y>-20&&y<H+20){const x=W*rand(i+90)+20*sin(s.t*.7+i),R=(6+9*z)*(1+.25*bay);dot(x,y,R,i%3?'#fff4d8':'#ffd9ae');dot(x+R*.8,y+R*.3,R*.7,i%2?'#ffc0b0':'#fff4d8')}}
  // đáy: Vụn ngủ, tuyết đắp dần
  const D=YS+HT-1080;if(D<H){const sl=[lerp(1.55,1,z0*0)][0];g.save();g.translate(0,D);glow(960,760,520,XANH,.22+.1*nhip(s.t,.35));hills(800,'#7a3a3a',{seed:5,amp:18,base:1500});hills(850,'#c98a3a',{seed:7,amp:12,base:1500});vun(960,800,1.75*sl,{form:'nua',tam:s.t<1?'khoai':'ngu',look:[0,.6],core:1+.4*nhip(s.t,.35)});
    const hp=lerp(0,150,phu);g.beginPath();g.moveTo(-20,1200);for(let i=0;i<=40;i++){const x=i*48,u=(x-960)/420;g.lineTo(x,935-hp*(.45+.55*exp(-u*u))-8*sin(i*1.7))}g.lineTo(1940,1200);g.closePath();fill('#fff0d8');for(let i=0;i<60;i++){const x=rand(i)*W,u=(x-960)/420;dot(x,948-hp*(.45+.55*exp(-u*u))+rand(i+3)*90,14+12*rand(i+5),i%3?'#ffe0c0':'#ffffff')}
    for(let i=0;i<3;i++){const u=frac(s.t*.4+i/3);g.save();fade(1-u);text(1190+70*u+i*12,560-120*u,'z',60+40*u,{c:'#ffe9f3',qa:false});g.restore()}if(z0>0&&bay<.3)tag(470,250,'hàng triệu năm',{p:z0*(1-bay*3),size:92,b:'#1b0b3a',c:'#ffe27a'});g.restore()}
  // mặt biển đêm: thuyền thúng, Đom thở ra một đốm xanh
  if(YS>-100){const by=YS+4+6*sin(s.t*1.5);matNuoc(YS,{c:'#bfe0ff'});dom(560,by-128,.95,{look:[.5,.8],fly:.1,glow:1,smile:.7,open:cu<.6?.35:.1});at(560,by,.03*sin(s.t*1.3),1.2);khoi('M-150-46C-150 70 150 70 150-46Z','#b0713a',()=>{for(let i=0;i<8;i++){line(-160+i*42,-60,-120+i*42,60,'#7a4526',7);line(-120+i*42,-60,-160+i*42,60,'#d99a55',6)}});box(-160,-58,320,22,'#d99a55',11);done();
    const t0=s.at('Ngoài khơi')+.8,u=clamp((s.t-t0)/2.1),p=u<.45?quad([600,by-140],[760,by-300],[960,YS],u/.45):[960+20*sin(s.t*2),lerp(YS,YS+250,outCubic((u-.45)/.55))];if(u>0&&cu<.98){for(let i=1;i<6;i++)dom0(p[0]-i*13*(1-u),p[1]+i*5*(1-u),18-i*2.4,{a:.5-.08*i});dom0(p[0],p[1],22)}
    // một mẩu tuyết mới tượng hình, quay lưng như cảnh đầu rồi ngoái lại
    if(cu>0){const q=cu,la=seg(s.t,s.at('đang rơi')+.25,s.at('đang rơi')+.75,inOut),lat=lerp(-1,1,la),Y2=YS+280+lerp(0,70,clamp((s.t-s.at('tuyết vẫn'))/4));glow(960,Y2,420,XANH,.4);for(let i=0;i<9;i++){const a=i/9*TAU+1,R=lerp(560,120,outCubic(q));if(q<1)dot(960+cos(a)*R*1.3,Y2+sin(a)*R*.7,40*(1-q*.3),i%2?'#fff4d8':'#ffd9ae')}
      at(960,Y2,0,(abs(lat)<.12?.12:abs(lat))*outBack(clamp(q*1.6-.5)),outBack(clamp(q*1.6-.5)));vun(0,0,1.75,{mat:lat>0,tam:'vui',look:[.1,-.1]});done()}}done()},
});

})();
