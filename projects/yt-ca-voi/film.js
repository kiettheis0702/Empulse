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
// ===== VẬT RIÊNG CỦA PHIM "VỤ ÁN CÁ VOI" =====
// Màu theo nơi chốn
const BIEN={sang:'#7fe3ea',nuoc:'#1fa9d8',giua:'#1277c0',sau:'#0c4a9a',day:'#0a2f73'},SH={c:'#ff6b57',d:'#d63a4e',l:'#ffb08f',h:'#ffe0c2'};
const PT={tuong:'#5f7a3c',tuong2:'#6d8a45',toi:'#33472a',toi2:'#25351f',mu:'#e6a91f',mu2:'#c98613',kem:'#fbeec2',go:'#8a5a2b',go2:'#6b4320',chi:'#e8263c'};
// khối có mảng tối ở mép: vẽ hình bằng màu tối rồi cắt trong hình, dời màu sáng đi (dx,dy)
function khoi(d,c,o={}){const {dx=-8,dy=-8,sh=dark(c,.24),rim=0,rc=lite(c,.45)}=o,p=typeof d==='string'?P(d):d;g.fillStyle=sh;g.fill(p);g.save();g.clip(p);g.translate(dx,dy);g.fillStyle=c;g.fill(p);g.translate(-dx,-dy);if(rim){g.save();g.translate(-dx*.5,-dy*.5);g.strokeStyle=rc;g.lineWidth=rim;g.stroke(p);g.restore()}g.restore()}
const pathOf=pts=>{const p=new Path2D(),n=pts.length;let a=pts[n-1],b=pts[0];p.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const u=pts[i],q=pts[(i+1)%n];p.quadraticCurveTo(u[0],u[1],(u[0]+q[0])/2,(u[1]+q[1])/2)}p.closePath();return p};
// ống thuôn theo dãy điểm (vòi, đuôi, tua): bề rộng w0→w1
function ong(pts,w0,w1,c,o={}){const n=pts.length,L=[],R=[];for(let i=0;i<n;i++){const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],m=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/m,ny=(b[0]-a[0])/m,w=lerp(w0,w1,i/(n-1))/2;L.push([pts[i][0]+nx*w,pts[i][1]+ny*w]);R.unshift([pts[i][0]-nx*w,pts[i][1]-ny*w])}
  const p=new Path2D();[...L].forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));const e=pts[n-1];p.lineTo(e[0],e[1]);R.forEach(q=>p.lineTo(q[0],q[1]));p.closePath();dot(e[0],e[1],w1/2,o.tip||c);
  if(o.sh)khoi(p,c,{dx:o.dx??-w0*.16,dy:o.dy??-w0*.12,sh:o.sh});else{g.fillStyle=c;g.fill(p)}return{L,R,p}}
const bez=(a,b,c,d,n=22)=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=1-t;return[q*q*q*a[0]+3*q*q*t*b[0]+3*q*t*t*c[0]+t*t*t*d[0],q*q*q*a[1]+3*q*q*t*b[1]+3*q*t*t*c[1]+t*t*t*d[1]]});
const spl=(k,u)=>{let i=0;while(i<k.length-2&&u>k[i+1][0])i++;const a=k[i],b=k[i+1],z=k[max(0,i-1)],e=k[min(k.length-1,i+2)],h=b[0]-a[0],m0=(b[1]-z[1])/(b[0]-z[0]||1)*h,m1=(e[1]-a[1])/(e[0]-a[0]||1)*h,t=clamp((u-a[0])/h),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*m1};
// ---------- CÁ VOI (thân uốn theo sống lưng). Dài 1000 đơn vị, mũi bên phải. o.tren(pt) vẽ thêm trong tọa độ cá voi: pt(u,v) u 0 mũi→1 đuôi, v −1 lưng→1 bụng
const LOAI_CA={
 xanh:{top:[[0,3],[.03,20],[.1,36],[.18,50],[.24,60],[.36,74],[.5,72],[.66,52],[.8,32],[.92,15],[1,9]],bot:[[0,5],[.03,34],[.1,66],[.2,92],[.32,102],[.45,88],[.6,58],[.78,30],[.92,13],[1,9]],
   mieng:u=>.12+.5*pow(u/.2,1.5),hinge:.2,c:'#3f92d8',lung:'#2a6fc0',bung:'#c9ecf4',ranh:'#7fb9dc',dom:'#8ccbf0',vay:'#2f7fcb',eyeV:.32,eyeU:.215,arch:0,dorsal:1},
 cong:{top:[[0,6],[.03,40],[.09,86],[.17,118],[.25,112],[.31,92],[.42,112],[.55,104],[.7,68],[.84,34],[.94,16],[1,10]],bot:[[0,8],[.03,58],[.1,104],[.2,130],[.34,134],[.5,116],[.66,74],[.8,38],[.93,15],[1,10]],
   mieng:u=>-.35-.75*sin(clamp(u/.27)*PI*.62)+1.35*pow(clamp(u/.27),2.2),hinge:.27,c:'#3a4a86',lung:'#28336a',bung:'#eef6fb',ranh:'#c4d6ea',dom:'#6d80bd',vay:'#303d78',eyeV:.42,eyeU:.285,arch:0,dorsal:0}};
function caVoi(x,y,s=1,o={}){const {dir=1,t=T,amp=1,sp=.26,rot=0,loai='xanh',look=[.3,.1],shut,gape=0,lod=2,smile=.5,vay=0,mau=0,cm='#ff8a70',phase=0,mi=0}=o,K=LOAI_CA[loai],ph=t*sp*TAU+phase,H0=K.hinge;
  const C=c=>mau?mix(c,cm,mau):c,sy=u=>amp*(-9*sin(ph)*(1-u)+66*u*u*sin(ph-2.1*u)),pouch=u=>gape*150*sin(PI*clamp(u/.58))**1.2;
  const pt=(u,v,ex=0)=>{const h=(v<0?spl(K.top,clamp(u))*v:(spl(K.bot,clamp(u))+(v>0?pouch(u)*v:0))*v)+ex,m=(sy(u+.01)-sy(u-.01))/-20,q=hypot(1,m);return[500-1000*u-m/q*h,sy(u)+h/q]};
  const drop=u=>gape*185*pow(clamp(1-u/H0),.85),mv=K.mieng,jaw=u=>{const p=pt(u,min(mv(u),.98));return[p[0]-gape*36*clamp(1-u/H0),p[1]+drop(u)]};
  at(x,y,rot,s*dir,s);
  const mL=pt(.31,.55);at(mL[0]-14,mL[1]-22,.55+.18*sin(ph+1)+vay,.62,.62);khoi('M0 0C-30 40-90 110-190 150C-176 80-110 6-44-22Z',C(dark(K.vay,.28)));done();        // vây xa
  const tl=pt(1,0),ta=atan2(sy(.98)-sy(1),20),fl=.62+.38*cos(ph-1.2);at(tl[0]+6,tl[1],ta);at(0,0,0,1.3,fl*1.35);khoi('M16-8C-30-14-70-58-150-128C-164-84-146-34-104-4C-60 6-20 6 16 8Z',C(dark(K.c,.16)));khoi('M16-8C-20 6-66 50-140 116C-158 78-146 30-104 2C-70-10-20-10 16 8Z',C(K.lung),{dx:6,dy:-7});done();done();   // đuôi
  const N=lod>1?40:22,up=[],lo=[],mo=[],nU=loai==='xanh'?.56:.36,noi=(i,n,e=0)=>{const u=lerp(H0,nU,i/n);return pt(u,min(1,lerp(mv(H0),.92,pow(i/n,1.3))+e))};for(let i=0;i<=N;i++)up.push(pt(i/N,-1));for(let i=N;i/N>=nU;i--)lo.push(pt(i/N,1));for(let i=10;i>0;i--)lo.push(noi(i,10,.14));const Hn=pt(H0,mv(H0));for(let i=0;i<=8;i++)mo.push(pt(H0*(1-i/8),min(mv(H0*(1-i/8)),.98)));
  if(gape>.02){const inn=[...mo.slice().reverse(),...Array.from({length:9},(_,i)=>jaw(H0*(1-i/8)))];g.beginPath();poly2(inn);fill('#8e1c4a');clip(()=>poly2(inn),()=>{const a=pt(.02,.1),b=Hn;for(let i=0;i<26;i++){const k=i/25,q=pt(H0*k,min(mv(H0*k),.98));poly([[q[0]-5,q[1]-6],[q[0]+5,q[1]-6],[q[0]-3,q[1]+60*gape*(1-k*.6)]],i%2?'#f3dcae':'#d9b878')}})}
  const pp=new Path2D();[...up,...lo,Hn,...mo].forEach((q,i)=>i?pp.lineTo(q[0],q[1]):pp.moveTo(q[0],q[1]));pp.closePath();
  g.fillStyle=C(K.c);g.fill(pp);g.save();g.clip(pp);
  const back=[];for(let i=0;i<=N;i++)back.push(pt(i/N,-1.1));for(let i=N;i>=0;i--)back.push(pt(i/N,-.42+.12*sin(i/N*21)));poly(back,C(K.lung));
  if(lod>0)for(let i=0;i<(lod>1?46:16);i++){const u=.24+.68*rand(i*3.1+2),v=-.85+1.35*rand(i*1.9+7),q=pt(u,v),r=(4+11*rand(i*5.3))*(1.15-u*.6);g.save();fade(.28+.3*rand(i));oval(q[0],q[1],r*1.5,r*.75,C(K.dom),.4*rand(i)-.2);g.restore()}
  const bl=[];for(let i=0;i<=N;i++)bl.push(pt(i/N,1.15));for(let i=N;i>=0;i--)bl.push(pt(i/N,lerp(.5,.72,i/N)));poly(bl,C(K.bung));                                       // bụng sáng
  const rim=[];for(let i=0;i<=N;i++)rim.push(pt(i/N,-1));g.beginPath();rim.forEach((q,i)=>i?g.lineTo(q[0],q[1]+3):g.moveTo(q[0],q[1]+3));pen(alpha(lite(C(K.c),.6),.75),7);g.restore();
  // hàm dưới + túi họng
  const J=[];for(let i=0;i<=8;i++)J.push(jaw(H0*i/8));const jn=[];for(let i=0;i<=10;i++)jn.push(noi(i,10));const jb=[];for(let i=14;i>=0;i--){const u=nU*i/14,q=pt(u,1);jb.push([q[0]-gape*36*clamp(1-u/H0),q[1]+drop(u)])}
  const jp=new Path2D();[...J,...jn,...jb].forEach((q,i)=>i?jp.lineTo(q[0],q[1]):jp.moveTo(q[0],q[1]));jp.closePath();g.fillStyle=C(loai==='xanh'?K.bung:'#34427c');g.fill(jp);g.save();g.clip(jp);
  if(loai==='xanh'){for(let k=0;k<(lod>1?8:4);k++){const z=(k+.6)/(lod>1?8:4),gr=[];for(let i=0;i<=14;i++){const u=nU*i/14,a=u<H0?jaw(u):pt(u,lerp(mv(H0),.92,pow((u-H0)/(nU-H0),1.3))),q=pt(u,1),b=[q[0]-gape*36*clamp(1-u/H0),q[1]+drop(u)];gr.push([lerp(a[0],b[0],z),lerp(a[1],b[1],z)])}for(let q=0;q<2;q++)for(let i=1;i<14;i++)gr[i]=[gr[i][0],(gr[i-1][1]+gr[i][1]*2+gr[i+1][1])/4];smoothPts(gr,false);pen(C(K.ranh),lod>1?lerp(2.4,5,clamp(gape*2)):5)}
    poly([...J,...J.map((q,i)=>[q[0],q[1]+19*pow(1-i/8,.6)]).reverse()],C(K.c))}
  else{const q=pt(.07,.78);g.beginPath();g.ellipse(q[0]+4,q[1]+drop(.07)+6,96,44,-.5,0,TAU);fill(C(K.bung));for(let i=0;i<7;i++){const w=pt(.03+.02*i,.74+.05*(i%3));dot(w[0],w[1]+drop(.05),5,C('#2b3870'))}}
  g.restore();
  if(gape<=.02){g.beginPath();[...mo].reverse().forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));const c2=pt(H0+.022,min(1,mv(H0)+.1-.35*smile));g.quadraticCurveTo(Hn[0]-8,Hn[1]+5,c2[0],c2[1]);pen(C(dark(K.lung,.35)),6)}
  if(K.dorsal){const d=pt(.765,-1);at(d[0],d[1]+3,ta*.8);khoi('M22 2C2-4-10-26-34-32C-30-14-34-4-40 6Z',C(K.lung),{dx:4,dy:-2});done()}
  if(loai==='cong'&&lod>0){for(const[u,v,l,r]of[[.45,-.4,60,.3],[.52,-.1,44,-.3],[.38,-.62,36,.8]]){const q=pt(u,v);at(q[0],q[1],r);line(-l/2,0,l/2,0,'#a9b8e6',4);done()}const q=pt(.9,-.2);oval(q[0],q[1],34,8,'#cfdcf5',.05)}
  const e=pt(K.eyeU,K.eyeV-.05);at(e[0],e[1]);oval(0,0,30,24,C(dark(K.c,.2)));eye(0,0,17,{look,shut:shut??blink(t,3),lid:mi,lidc:C(K.lung)});curve(-22,-17,0,-29,22,-15,C(dark(K.lung,.3)),5);done();
  const f=pt(.33,.62);at(f[0],f[1],.12+.22*sin(ph+.6)+vay);khoi('M14-14C-20 20-90 116-216 168C-200 96-132 10-56-26C-30-38 4-36 14-14Z',C(K.vay),{dx:5,dy:-9,rim:4});done();
  if(o.tren)o.tren(pt);done();return(u,v)=>{const p=pt(u,v),c=cos(rot),z=sin(rot);const a=p[0]*s*dir,b=p[1]*s;return[x+a*c-b*z,y+a*z+b*c]}}
// ---------- VOI nhìn ngang, mặt phải. Chân chạm y=0, cao ~520. o.voi=[x,y] đầu vòi (tọa độ riêng), o.tai = độ vẫy tai
function voi(x,y,s=1,o={}){const {dir=1,t=T,pose='stand',sp=.55,look=[.3,.1],shut,smile=.6,c='#7d9bc4',tai=0,voi:V,nga=1,mi=0,cui=0,open=0}=o,D=dark(c,.24),L=lite(c,.18),w=t*sp*TAU,wk=pose==='walk',bob=wk?6*abs(sin(w)):3*sin(t*1.6);
  at(x,y,0,s*dir,s);softShadow(0,4,330,34,.32);
  const leg=(hx,p,col,near)=>{const q=w+p,fx=wk?hx+46*cos(q):hx,fy=wk?-max(0,sin(q))*34:0,kx=(hx+fx)/2+(wk?14*max(0,sin(q)):0),ky=-112;const pts=bez([hx,-270+bob],[hx,-190],[kx,ky-30],[fx,fy-26],10);dot(hx,-268+bob,52,col);ong(pts,104,80,col,near?{sh:dark(c,.13),dx:9,dy:0}:{});box(fx-42,fy-40,84,40,col,14);for(let i=0;i<3;i++)oval(fx+30-i*22,fy-8,10,9,'#f4e6cf')};
  leg(-150,PI*1.0,D);leg(76,.4,D);
  const tl=bez([-268,-350+bob],[-310,-320],[-306,-250],[-300+18*sin(t*2.3),-190],10);ong(tl,20,10,D);at(-300+18*sin(t*2.3),-190,.2*sin(t*2.3));path('M-8-6C-20 20-14 46 0 58C14 46 20 20 8-6Z','#3c3f73');done();
  khoi(P('M-284-330C-292-452-160-512-20-500C120-512 214-460 214-350C214-240 176-176 60-170C-20-150-120-150-196-178C-262-204-282-262-284-330Z'),c,{dx:-6,dy:-26+bob*.2,sh:D});
  for(let i=0;i<6;i++){const a=-230+i*34;curve(a,-270+i*6,a+14,-250,a+40,-262+i*5,alpha(D,.55),4)}
  leg(-196,0,c,1);leg(140,PI+.4,c,1);
  at(236,-420+bob,cui);                                                    // ĐẦU
  const R=V||[150+10*sin(t*1.1),270+10*sin(t*1.7)],tr=bez([92,34],[170,110],[R[0]+(V?-10:20),R[1]-(V?90:120)],R,26);
  if(nga)path('M70 74C96 128 150 150 204 128C170 126 132 104 112 60Z','#e3cfa8');
  ong(tr,104,34,c,{sh:D,dx:9,dy:-6});for(let i=5;i<24;i+=2){const a=tr[i],b=tr[i+1],m=atan2(b[1]-a[1],b[0]-a[0])+PI/2,wd=lerp(104,34,i/26)*.36;line(a[0]-cos(m)*wd,a[1]-sin(m)*wd,a[0]+cos(m)*wd*.4,a[1]+sin(m)*wd*.4,alpha(D,.6),4)}
  khoi(P('M-96-20C-110-104-30-142 44-126C116-110 150-40 138 30C130 84 84 104 40 98C-20 100-84 60-96-20Z'),c,{dx:8,dy:-14,sh:D,rim:5});
  if(nga)khoi('M52 72C74 134 142 164 206 142C222 136 214 122 200 126C156 134 116 108 100 58Z','#fff3d6',{dx:-3,dy:-6,sh:'#e3cfa8'});
  if(open>.05){at(44,92);mouth(0,0,54,{open,smile:.6});done()}else curve(28,86,48,98+8*smile,72,84,D,6);
  oval(62,-26,30,28,D);eye(62,-26,19,{look,shut:shut??blink(t,5),lid:mi,lidc:D});curve(36,-54,62,-66,88,-48,D,6);oval(84,20,16,10,'#ff9d8f88');
  at(-44,-60,.10*sin(t*1.9)+tai,1+.05*sin(t*1.9),1);khoi(P('M20-28C-20-92-124-104-170-44C-206 10-186 104-130 168C-104 194-78 176-66 138C-52 92 6 96 26 40Z'),L,{dx:6,dy:-10,sh:D});path('M-6-14C-40-60-112-66-140-22C-164 22-148 86-116 128C-98 96-84 70-52 58C-22 48-2 30-6-14Z',mix(c,'#ff9f9a',.42));done();
  if(o.dau)o.dau();done();done()}
// ---------- CHUỘT NHẮT đứng hai chân, mặt phải; chân ở y=0, cao ~260
function chuot(x,y,s=1,o={}){const {dir=1,t=T,c='#b98b6a',look=[.4,0],smile=.6,open=0,mood=0,lh,rh,ngoi=0,shut,nghieng=0}=o,D=dark(c,.24),B=lite(c,.55);at(x,y,nghieng,s*dir,s);softShadow(0,4,96,14,.3);
  ong(bez([-50,-26],[-150,10],[-170,-90],[-120-16*sin(t*2.1),-150],20),16,5,'#f29a9a');
  oval(-34,-8,42,14,'#f29a9a');khoi(P('M-74-60C-82-150-40-176 4-176C52-176 78-130 76-62C74-14 40-4 0-4C-46-4-70-16-74-60Z'),c,{dx:-6,dy:-10,sh:D});oval(16,-66,42,54,B);oval(36,-8,42,13,'#ffb0a8');
  const Lh=lh||[4,-92+3*sin(t*3)],Rh=rh||[62,-92+3*sin(t*3+1)];limb(-30,-128,Lh[0],Lh[1],40,40,1,D,17);dot(...Lh,11,'#ffb0a8');
  for(const[ex,k]of[[-52,.86],[34,1]]){at(ex,-246,.08*sin(t*2.7+ex),k);dot(0,0,50,D);dot(3,3,44,c);dot(6,8,30,'#ffa9a4');done()}
  khoi(P('M-66-190C-70-248-20-262 22-256C74-250 120-206 134-176C138-160 122-150 96-146C50-136-60-134-66-190Z'),c,{dx:-3,dy:-9,sh:D,rim:4});path('M34-146C70-138 122-148 134-172C120-168 80-172 34-146Z',B);
  dot(134,-176,13,'#ff6f7d');dot(130,-180,4,'#ffd0d0');for(const k of[-1,0,1])curve(108,-164+k*5,150,-168+k*12,176,-172+k*22+3*sin(t*9),'#fff3e2',3);
  eyes(46,-204,17,{gap:2.7,look,mood,shut:shut??blink(t,7),bc:D});if(open>.05)mouth(98,-146,30,{open});else curve(78,-146,96,-140+8*smile,116,-150,D,5);if(smile>.3&&open<.3)box(100,-146,9,11,'#fff',2);
  limb(34,-126,Rh[0],Rh[1],40,40,-1,c,17);dot(...Rh,11,'#ffb0a8');if(o.dau)o.dau();done()}
// ---------- CHUỘT DŨI TRỤI LÔNG nằm ngang, mặt phải. Dài ~380, chân ở y=0
function chuotDui(x,y,s=1,o={}){const {dir=1,t=T,c='#f2a7a0',pose='stand',look=[.5,0],smile=.6,rot=0,sp=2,cap=0,mui=0}=o,D=dark(c,.2),w=t*sp*TAU,wk=pose==='walk';at(x,y,rot,s*dir,s);softShadow(0,4,190,18,.3);
  const leg=(hx,p,col)=>{const f=wk?hx+20*cos(w+p):hx,fy=wk?-14*max(0,sin(w+p)):0;limb(hx,-52,f,fy-8,30,30,-1,col,22);for(let i=-1;i<2;i++)line(f+4,fy-6,f+18,fy-4+i*5,'#ffd9d2',5)};
  leg(-104,0,D);leg(76,PI,D);ong(bez([-150,-60],[-200,-50],[-222,-30],[-240,-44+6*sin(t*3)],12),20,8,D);
  khoi(P('M-168-70C-172-132-100-152-20-146C60-146 120-150 170-128C206-112 214-74 196-54C170-26 90-20 0-18C-90-16-160-20-168-70Z'),c,{dx:-4,dy:-14,sh:D,rim:5});
  for(let i=0;i<9;i++){const a=-140+i*30;curve(a,-134+abs(i-4)*3,a-12+3*sin(t*2+i),-96,a+2,-52,alpha(D,.55),4)}
  leg(-132,PI,c);leg(110,0,c);
  dot(96,-128,9,D);oval(202,-88,16,20,'#ff8f95');dot(206,-94,3.5,'#8a3f52');dot(206,-82,3.5,'#8a3f52');
  for(const k of[-1,0,1])curve(188,-74+k*8,216,-70+k*14,236,-64+k*22,'#fff',2.5);
  at(150,-104);eye(0,0,10,{look,shut:o.shut??.35});curve(-12,-16,0,-20,12,-14,D,4);done();
  at(188,-60,cap);path('M-8 0C-2 34 6 44 14 44C20 42 20 20 16-4Z','#fff7dc');path('M10-2C16 30 24 40 32 38C38 34 34 14 30-6Z','#ffeec0');done();curve(130,-50,152,-40+6*smile,180,-52,D,5);if(o.dau)o.dau();done()}
// ---------- HƯƠU CAO CỔ (chân ở y=0). dauX,dauY = vị trí đầu
function huou(x,y,s=1,o={}){const {dir=1,t=T,dauX=250,dauY=-900,look=[.2,.5]}=o,c='#ffc04d',D='#e08a2a',N='#a8501f';at(x,y,0,s*dir,s);softShadow(0,4,230,26,.3);
  for(const[a,k]of[[-120,D],[96,D],[-150,c],[130,c]]){ong([[a,-430],[a+4,-240],[a,-20]],46,30,k);box(a-20,-26,42,26,N,6)}
  khoi(P('M-200-470C-210-560-120-590-20-600C80-620 180-600 180-500C180-420 100-390 0-390C-110-384-190-390-200-470Z'),c,{dx:-4,dy:-22,sh:D});
  const nk=bez([110,-520],[190,-640],[dauX-60,dauY+260],[dauX-20,dauY+20],20);ong(nk,130,66,c,{sh:D});for(let i=1;i<20;i+=2){const p=nk[i];at(p[0],p[1],.4*i);poly([[-17,-13],[10,-18],[20,4],[2,17],[-18,10]],N);done()}
  for(let i=0;i<10;i++){at(-158+(i%5)*66+22*(i>4)+10*rand(i),-(i>4?450:535)+14*rand(i+4)-8*(i%5),i);poly([[-24,-18],[14,-24],[26,6],[4,22],[-22,14]],N);done()}
  ong(bez([-196,-500],[-250,-470],[-240,-400],[-236+14*sin(t*2),-330],8),12,6,D);oval(-236+14*sin(t*2),-318,10,24,N);
  at(dauX,dauY,.35);for(const d of[-22,10]){line(d,-40,d-6,-86,D,12);dot(d-6,-90,12,N)}at(-54,-16,-.4+.1*sin(t*2));oval(-20,0,40,16,D);done();
  khoi(P('M-56-20C-50-64 10-66 40-40C70-18 128 4 136 34C140 62 96 70 60 58C10 50-60 40-56-20Z'),c,{dx:-3,dy:-9,sh:D});path('M92 14C122 14 140 30 136 44C130 66 98 68 78 60Z','#ffe3ad');dot(122,30,5,N);curve(80,54,104,60,128,50,N,4);oval(14,-14,22,20,D);eye(14,-14,16,{look});for(let i=-1;i<2;i++)line(14+i*9,-30,14+i*13,-40,N,4);done();done()}
// ---------- TẾ BÀO HIỀN & KẺ NỔI LOẠN
const TB={lam:{c:'#54b9ee',n:'#2a5fc4'},ngoc:{c:'#38cfc0',n:'#0f7f8c'},hong:{c:'#ffa6b4',n:'#c44a84'},vang:{c:'#ffcf5c',n:'#d9822b'}};
function tbHien(x,y,r,o={}){const {k='lam',seed=1,look=[0,.1],smile=.7,mood=0,t=T,mat=1,open=0,sx=1,sy=1,shut}=o,q=TB[k];at(x,y,0,sx,sy);const p=pathOf(blobPts(0,0,r,{seed,t,amp:.045,n:11}));khoi(p,q.c,{dx:-r*.09,dy:-r*.11,sh:dark(q.c,.26),rim:r*.05});
  for(let i=0;i<5;i++){const a=rand(seed+i)*TAU,d=r*(.62+.16*rand(i+seed*2));oval(cos(a)*d,sin(a)*d,r*.09,r*.05,alpha(lite(q.c,.5),.8),a+.8)}
  dot(r*.02,r*.12,r*.5,q.n);dot(-r*.04,r*.05,r*.42,lite(q.n,.16));shine(0,0,r,.5);if(mat){eyes(-r*.02,-r*.02,r*.15,{gap:2.7,look,mood,bc:dark(q.n,.4),shut});mouth(-r*.02,r*.24,r*.2,{smile,open,c:dark(q.n,.5)})}done()}
function keNoiLoan(x,y,r,o={}){const {seed=2,t=T,gai=1,look=[.3,0],k=1,cuoi=1,open=0,tua=1,sx=1,sy=1,rot=0}=o,c=mix('#54b9ee',SH.c,k),n=mix('#2a5fc4','#7a1450',k);at(x,y,rot,sx,sy);
  if(tua*k>.05)for(let i=0;i<9;i++){const a=i/9*TAU+.25*sin(seed+i),l=r*(.5+.42*rand(seed+i*3))*tua*k,b=a+.35*sin(t*1.9+i*1.7);ong(bez([cos(a)*r*.8,sin(a)*r*.8],[cos(a)*(r+l*.4),sin(a)*(r+l*.4)],[cos(b)*(r+l*.7),sin(b)*(r+l*.7)],[cos(b+.3)*(r+l),sin(b+.3)*(r+l)],8),r*.24,r*.05,mix(c,'#a11d4f',.5))}
  const N=22,pts=[];for(let i=0;i<N;i++){const a=i/N*TAU,q=r*(1+.04*sin(a*3+t*2+seed)+(i%2?.11:-.05)*gai*k);pts.push([cos(a)*q,sin(a)*q])}khoi(pathOf(pts),c,{dx:-r*.1,dy:-r*.12,sh:mix(dark(c,.2),'#9c1a4c',.45*k),rim:r*.05,rc:lite(c,.5)});
  for(let i=0;i<7;i++){const a=rand(seed+i*2)*TAU,d=r*(.55+.28*rand(i+seed));dot(cos(a)*d,sin(a)*d,r*(.05+.05*rand(i))*k,mix(c,'#a11d4f',.6))}
  const np=pathOf(blobPts(r*.04,r*.14,r*.52,{seed:seed+4,t,amp:.09,n:9}));g.fillStyle=n;g.fill(np);dot(-r*.04,r*.02,r*.36,lite(n,.12));shine(0,0,r,.4);
  const er=r*.16;eye(-er*1.45,-r*.08,er*1.12,{look,iris:'#2b0a2e',lid:.25*k,lidc:c});eye(er*1.55,-r*.1,er*.88,{look,iris:'#2b0a2e',lid:.1*k,lidc:c});
  line(-er*2.6,-r*.08-er*lerp(1.5,1.75,k),-er*.5,-r*.08-er*lerp(1.5,.95,k),dark(n,.4),er*.36);line(er*.7,-r*.1-er*lerp(1.4,.85,k),er*2.6,-r*.1-er*lerp(1.4,1.8,k),dark(n,.4),er*.36);
  at(0,r*.27,.08,r/100);if(cuoi>0){const w=30+10*cuoi;path(`M${-w}-8Q0 ${16+20*open} ${w}-14Q${w*.7} ${30+30*open} 0 ${28+34*open}Q${-w*.7} ${26+26*open} ${-w}-8Z`,'#3a0a2e');clip(()=>{g.moveTo(-w,-8);g.quadraticCurveTo(0,16+20*open,w,-14);g.quadraticCurveTo(w*.7,30+30*open,0,28+34*open);g.quadraticCurveTo(-w*.7,26+26*open,-w,-8)},()=>{for(let i=-4;i<5;i++)poly([[i*9-6,-10],[i*9+6,-10],[i*9,13+(i%2?5:0)]],'#fff')})}done();done()}
// ---------- CHUỖI DNA: từ (x,y) tới (u,v); dut = độ hở ở giữa; sai = số thứ tự nấc bị sai
const BAZO=[['#ffd24a','#ff6b57'],['#45d6c4','#6a7dff'],['#ff6b57','#ffd24a'],['#6a7dff','#45d6c4']];
function dna(x,y,u,v,o={}){const {r=70,n=26,t=T,sp=.18,w=14,a='#ffffff',b='#cfe3ff',tw=2.2,sai=-1,p=1,ph=0,mo=0}=o,L=hypot(u-x,v-y);at(x,y,atan2(v-y,u-x));const N=n,K=i=>i/N*tw*TAU+t*sp*TAU+ph,A=[],B=[];
  for(let i=0;i<=N*p;i++){const X=i/N*L,k=K(i),op=typeof mo==='function'?mo(i/N):mo;A.push([X,sin(k)*r-op,cos(k)]);B.push([X,-sin(k)*r+op,-cos(k)])}
  const seg2=(S,c,front)=>{for(let i=0;i<S.length-1;i++)if((S[i][2]>=0)===front)line(S[i][0],S[i][1],S[i+1][0],S[i+1][1],front?c:mix(c,'#3553b8',.35),front?w:w*.8)};
  seg2(A,a,false);seg2(B,b,false);for(let i=0;i<A.length;i++){const c=BAZO[floor(rand(i+3)*4)],op=typeof mo==='function'?mo(i/N):mo,ya=A[i][1],yb=B[i][1],m=(ya+yb)/2,g1=op>4?.32:.5;line(A[i][0],ya,A[i][0],lerp(ya,yb,g1),i===sai?SH.c:c[0],w*.62);line(A[i][0],yb,A[i][0],lerp(yb,ya,g1),i===sai?'#3a0a2e':c[1],w*.62)}
  seg2(A,a,true);seg2(B,b,true);done()}
// ---------- NGƯỜI GÁC TP53: tròn, mũ kê pi, còi, gậy chỉ đường
function nguoiGac(x,y,s=1,o={}){const {t=T,look=[.2,.1],lh,rh,open=0,mood=0,seed=0,c='#2fb7a8',hold}=o,b=3*sin(t*2.4+seed);at(x,y+b,0,s);softShadow(0,96-b,60,12,.3);
  for(const d of[-1,1]){line(d*22,70,d*24,92-b,'#1c5b66',18);oval(d*28,94-b,20,9,'#123c4a')}
  khoi(P('M-62 0C-66-58-30-72 0-72C34-72 66-56 62 4C60 56 34 80 0 80C-38 80-60 52-62 0Z'),c,{dx:-6,dy:-9,sh:dark(c,.26),rim:4});box(-60,24,120,15,'#12505c',4);box(-10,21,22,21,'#ffd24a',4);
  const Lh=lh||[-78,34],Rh=rh||[78,34];limb(-50,-4,...Lh,32,32,1,dark(c,.22),18);limb(50,-4,...Rh,32,32,-1,c,18);dot(...Lh,12,'#fff');dot(...Rh,12,'#fff');if(hold){at(...Rh);hold();done()}
  eyes(4,-22,13,{gap:2.6,look,mood,bc:'#123c4a',shut:blink(t,seed)});mouth(4,2,22,{open,smile:.5,c:'#123c4a'});
  path('M-56-56C-54-106 54-110 58-58C30-72-28-72-56-56Z','#1f6fae');path('M-60-52C-30-76 34-76 62-52C44-44 20-50 0-50C-22-50-44-44-60-52Z','#123c6a');dot(2,-80,10,'#ffd24a');done()}
// ---------- ĐOM THÁM TỬ: mũ dạ mù tạt, khăn quàng, kính lúp / đèn pin
function domTT(x,y,s=1,o={}){dom(x,y,s,{fly:o.fly??1,...o,hat(){path('M-52 24C-20 44 24 44 54 22L50 44C22 60-22 60-50 46Z',SH.c);path('M-44 42L-58 86L-34 92L-26 50Z',SH.d);
   at(0,-100,o.mu||-.05);path('M-100 6C-60-14 60-14 100 6C64 26-64 26-100 6Z','#9a6410');path('M-62 0C-66-64-34-78-6-66C18-80 62-66 60 0C30 12-30 12-62 0Z',PT.mu);path('M24-72C52-66 62-40 60 0C48 5 36 8 24 9C40-20 40-50 24-72Z',PT.mu2);path('M-63-14C-30 0 30 0 61-14L60 4C30 15-30 15-62 4Z','#7a2338');path('M-100 6C-60-10 60-10 100 6C60 2-60 2-100 6Z',lite(PT.mu,.25));done();
   if(o.hold){g.save();const R=o.rh||[86,50];g.translate(...R);o.hold();g.restore()}if(o.them)o.them()}})}
function kinhLup(r=46){line(6,8,r*1.05,r*1.5,'#5a3417',15);dot(-r*.45,-r*.65,r+8,'#c98613');dot(-r*.45,-r*.65,r,'#c9f4ff');g.save();fade(.6);path(`M${-r*1.1} ${-r*.9}Q${-r*.7} ${-r*1.4} ${-r*.1} ${-r*1.35}`,'#ffffff',8);g.restore()}
// ---------- SỢI CHỈ ĐỎ (vật dẫn): võng nhẹ, rung; p = độ dài đã căng
function chiDo(x,y,u,v,p=1,o={}){if(p<=0)return;const {sag=40,w=7,c=PT.chi}=o,m=[(x+u)/2,(y+v)/2+sag+4*sin(T*2+x)],N=24;for(const[dy,k,ww]of[[7,'#00000033',w],[0,c,w],[-1.5,lite(c,.35),w*.3]]){g.beginPath();for(let i=0;i<=N*clamp(p);i++){const q=quad([x,y],m,[u,v],i/N);i?g.lineTo(q[0],q[1]+dy):g.moveTo(q[0],q[1]+dy)}pen(k,ww)}return quad([x,y],m,[u,v],clamp(p))}
function ghim(x,y,c=SH.c){dot(x+3,y+5,11,'#00000030');dot(x,y,11,c);dot(x-3,y-4,4,lite(c,.6))}
// ảnh chụp ghim trên bảng: ve(w,h) vẽ trong khung, gốc ở giữa
function anh(x,y,w,h,r,ve,o={}){const {p=1,nen='#bfe8ee',vien='#fffdf0'}=o;if(p<=0)return;at(x,y,r,outBack(p));g.save();fade(.28);box(-w/2+7,-h/2+11,w,h,'#1c1408',4);g.restore();box(-w/2,-h/2,w,h,vien,4);clip(()=>g.rect(-w/2+12,-h/2+12,w-24,h-46),()=>{g.fillStyle=nen;g.fillRect(-w/2,-h/2,w,h);ve(w,h)});if(o.sau)o.sau();ghim(0,-h/2+4,o.gc);done()}
function dauLoai(x,y,t,s=1,r=-.2,qa=true){if(t<0)return;const k=t<.12?lerp(3,1,t/.12):1+.06*exp(-t*9)*sin(t*50);at(x,y,r,s*k);fade(min(1,t/.08));g.beginPath();g.roundRect(-150,-62,300,124,14);pen('#d61f3c',13);text(0,4,'LOẠI',92,{c:'#d61f3c',w:900,qa});done()}
// ---------- PHÒNG THÁM TỬ (nền tĩnh)
function phongVe(){g.fillStyle=vgrad(0,1080,'#7d9648',PT.tuong,'#46602f');g.fillRect(0,0,W,H);for(let i=0;i<24;i++)box(i*84,0,42,760,'#ffffff0d');box(0,700,W,16,PT.mu2);box(0,716,W,400,'#4c3a1e');box(0,716,W,14,'#6b5228');
  // cửa sổ
  box(118,96,450,470,PT.go2,10);box(138,116,410,430,'#ffb46b');clip(()=>g.rect(138,116,410,430),()=>{g.fillStyle=vgrad(116,546,'#ff9a6b','#ffd08a','#ffe8b0');g.fillRect(138,116,410,430);dot(420,300,64,'#fff1c4');for(let i=0;i<9;i++){const h=90+130*rand(i+2);box(130+i*48,546-h,46,h,i%2?'#a4546a':'#8a4566');for(let r=0;r<h/34-1;r++)for(let q=0;q<2;q++)if(rand(i*7+r*3+q)<.6)box(138+i*48+q*18,556-h+r*32,9,14,'#ffe28a')}});box(334,116,16,430,PT.go2);box(138,320,410,14,PT.go2);
  for(let i=0;i<7;i++)box(130,104+i*17,426,11,i%2?'#f2c14a':'#e6a91f',3);line(520,220,520,330,PT.kem,4);dot(520,334,9,PT.kem);
  // kệ sách
  box(1500,60,380,656,PT.go2,8);for(let r=0;r<4;r++){box(1520,80+r*160,340,140,'#3d2712');let x=1528;for(let i=0;x<1830;i++){const w=16+22*rand(r*9+i),h=78+48*rand(r*5+i*3);if(rand(r*3+i*7)<.86)box(x,220+r*160-h,w,h,['#e8b33a','#c9503f','#4f8c7a','#f3e2b0','#7a9a4a','#a35a2a'][floor(rand(r*11+i)*6)],2),box(x+3,220+r*160-h*.72,w-6,5,'#ffffff66');x+=w+3}}
  // tủ hồ sơ
  box(1300,420,180,296,'#8a9a52',6);for(let i=0;i<3;i++){box(1312,432+i*94,156,84,'#a3b264',5);box(1362,448+i*94,56,18,PT.kem,3);box(1366,486+i*94,48,9,'#4d5a2c',4)}}
const phong=()=>stamp('phong',0,0,W,H,phongVe);
function denBan(x,y,s,sang=1){at(x,y,0,s);if(sang>0){g.save();fade(.5*sang);poly([[-120,-232],[60,-232],[330,60],[-420,60]],vgrad(-232,60,'#fff3b0',alpha('#ffe27a',0)));g.restore()}path('M-70 0h140v-14q-70-22-140 0z','#2d4a34');line(0,-14,30,-120,'#c98613',12);line(30,-120,-30,-220,'#c98613',12);path('M-130-214C-120-286 40-296 66-214Z','#2f8f5f');path('M20-276C50-262 62-240 66-214H10Z','#226b48');box(-132,-218,200,12,'#ffd24a',5);if(sang>0){glow(-32,-200,190,'#ffe88a',.6*sang);oval(-32,-208,42,13,'#fffbe0')}done()}
function banLam(y=820,o={}){box(-40,y,W+80,H,'#7a4c22');box(-40,y,W+80,26,'#a96d35');g.save();fade(.35);for(let i=0;i<9;i++)curve(-40,y+60+i*30,900,y+48+i*34,1960,y+66+i*29,'#5d3817',4);g.restore()}
// bìa hồ sơ, mo 0..1 mở nắp. gốc = giữa
function hoSo(x,y,s,r=0,mo=0,o={}){at(x,y,r,s);g.save();fade(.3);box(-292,-196,600,420,'#1c1408',12);g.restore();khoi(P('M-300-190H-110L-86-222H60L84-190H300V206H-300Z'),'#d99a34',{dx:-5,dy:-7,sh:'#b3771c'});if(mo>0){box(-276,-168,552,350,'#fffaf0',4);if(o.trong)o.trong()}
  const k=1-mo*1.0;if(mo<1){g.save();g.translate(0,206);g.scale(1,max(.02,k));g.translate(0,-206);khoi(P('M-300-170H300V206H-300Z'),'#efb548',{dx:-5,dy:-6,sh:'#cf8d26'});if(mo<.5){box(-210,-96,420,150,PT.kem,8);g.beginPath();g.roundRect(-198,-84,396,126,5);pen('#c98613',4);if(o.bia)o.bia()}g.restore()}done()}
// ---------- nền biển nhiều lớp
function bienSau(o={}){const {c=[BIEN.day,BIEN.sau,BIEN.giua,BIEN.nuoc,BIEN.sang],shaft=1,n=26,ran=1,bub=1}=o;bg(...c);if(shaft)lightShafts({a:.17*shaft,h:1000});if(ran){hills(930,'#0d3f8e',{seed:21,amp:70});hills(1010,'#0a2f73',{seed:33,amp:50})}if(bub)bubbles(n,{a:.4,r:9})}
function sanHo(x,y,s,c=SH.c,seed=1){at(x,y,.03*sin(T*1.1+seed),s);const nh=(a,b,l,w,d)=>{const u=a+cos(l)*w*6,v=b+sin(l)*w*6;line(a,b,u,v,d%2?c:dark(c,.12),w);if(d>0){nh(u,v,l-.42-.2*rand(seed+d),w*.76,d-1);nh(u,v,l+.38+.2*rand(seed*2+d),w*.76,d-1)}else dot(u,v,w*.8,lite(c,.35))};nh(0,0,-PI/2,26,4);done()}
function dan(x,y,n,s,c,seed=1,sp=60){for(let i=0;i<n;i++){const a=x+rand(seed+i)*420+T*sp,b=y+rand(seed+i*3)*180+12*sin(T*2+i);fish((a+300)%(W+600)-300,b,s*(.7+.5*rand(i)),{c,f:lite(c,.4),seed:i,dir:sp>0?1:-1})}}
function tom(x,y,s,seed=0,rot=0){at(x,y,rot+.25*sin(T*8+seed),s);curve(-20,0,0,-16,20,2,'#ff7a5c',11);curve(-20,0,-30,4,-36,-6,'#ffb08f',6);for(let i=0;i<4;i++)line(-10+i*8,0,-14+i*8,12+3*sin(T*14+i+seed),'#ffc7a6',3);dot(17,-1,3.4,'#2b0a2e');line(20,0,36,-8,'#ffc7a6',2.5);done()}
function nguoiTi(x,y,s,i,o={}){const c=['#ff6b57','#ffd24a','#2fb7a8','#ff9f43','#8f6cf0','#fff3d6'][i%6],k=['#ffcf9f','#c98457','#8b5148'][i%3];at(x,y,o.r||0,s);line(-3,0,-3,-10,'#25306b',5);line(3,0,3,-10,'#25306b',5);box(-7,-27,14,19,c,6);dot(0,-33,6.5,k);g.beginPath();g.arc(0,-34.5,6.8,PI,TAU);fill('#2a1746');if(o.gio){line(5,-22,11,-40,c,4.5)}if(o.du){line(9,-24,9,-70,'#5a3417',2);path('M-18-66C-14-92 32-92 36-66C28-71 20-71 9-66C0-71-10-71-18-66Z',c)}done()}

// ==== src/10-hien-truong.js
// ===== CHƯƠNG 1: HIỆN TRƯỜNG (lam biển – san hô, rồi phòng thám tử mù tạt – rêu)
function bangHienTruong(x0,x1,y,s){           // dây băng vàng đen, cá con kéo
  const N=30,py=x=>y+22*sin(x*.006+T*1.6)+(x-960)*-.035,L=[],R=[];for(let i=0;i<=N;i++){const x=lerp(x0,x1,i/N);L.push([x,py(x)-46]);R.unshift([x,py(x)+46])}
  g.beginPath();poly2([...L,...R]);fill('#ffd21f');clip(()=>poly2([...L,...R]),()=>{for(let x=-200;x<W+300;x+=150)if(abs(x-1010)>390)poly([[x,y-90],[x+60,y-90],[x-10,y+90],[x-70,y+90]],'#23203a')});
  return py}
function chum(x,y,a,len,w,c='#fff6b8',al=.5){g.save();g.translate(x,y);g.rotate(a);fade(al);poly([[0,-14],[len,-w],[len,w],[0,14]],hgrad(0,len,c,alpha(c,.35),alpha(c,0)));g.restore()}
function denPin(){at(8,0,-.1);box(-22,-11,40,22,'#2b3350',6);poly([[16,-11],[36,-20],[36,20],[16,11]],'#46527c');box(34,-20,8,40,'#fff2a8',4);done()}
const LICH=[['0',0],['50',.5],['80',1]];
const bongTuong=i=>layer('bong'+i,900,700,()=>{if(i===0)voi(400,690,1.15,{t:1.2,look:[.5,0]});else if(i===1)chuot(430,690,2.1,{t:1});else chuotDui(440,690,1.75,{t:1});g.globalCompositeOperation='source-in';g.fillStyle='#1c2a16';g.fillRect(-50,-50,1100,900);g.globalCompositeOperation='source-over'});
KZ.enter({'ca-voi-xanh':{type:'iris',x:960,y:540,len:.7},'mot-te-bao':{type:'zoom',x:900,y:600,len:.8},'van-boi':{type:'wipe',dir:'left',len:.6},'van-phong':{type:'iris',x:1180,y:560,len:.7},'nghich-ly-peto':{type:'zoom',x:960,y:850,len:.7}});
KZ.film({
'hien-truong'(s){
  const lo=s.on('hiện trường sạch bong',2.6,.2,inOut),mo=s.on('đáng ngờ',.5,.25),giat=outBack(clamp(s.hit('đáng ngờ')/.35));
  bienSau({c:['#0b3f94','#1277c0','#1fa9d8','#6fdfe8'],n:20});
  camera(lerp(-560+s.p*260,1650,lo),lerp(30,215,lo),lerp(1.22,.86,lo));
  caVoi(0,0,7,{amp:.35,sp:.12,look:[lerp(-.6,-1,mo),.35],shut:1-mo,mi:.22*(1-mo),smile:.4});done();
  dan(200,170,7,.5,'#ffcf5c',4,46);
  const x=lerp(560,500,lo)-giat*70+10*sin(s.t),y=lerp(590,610,lo)-giat*30,a=lerp(-.25,-.12,lo)+.12*sin(s.t*1.3)*(1-lo);
  chum(x+200,y+48,a,1100,250,'#fff6b8',.42*(1-mo*.6));
  glow(x+10,y-10,330,'#e6fbff',.18);
  domTT(x,y,1.55,{look:[lerp(.8,1,mo),lerp(.1,-.25,mo)],mood:mo,open:mo*.75,smile:.5,rh:[118,30],hold:denPin,mu:-.05-giat*.22});
  g.save();fade(.9);ring(x+4,y+4,262,'#e9fdff',8);curve(x-190,y-150,x-130,y-215,x-40,y-238,'#ffffff',13);g.restore();for(let i=0;i<5;i++){const k=frac(s.t*.45+i/5);ring(x-120+30*sin(i*2+s.t*2),y-270-k*300,9+8*rand(i),'#eafcff',4)}
  const k=s.on('vụ án',1.1,.7,inOut),fx=lerp(1560,2400,k);const py=bangHienTruong(-200,min(fx,2200),922);if(k<1)fish(fx+70,py(fx),1.9,{c:'#ff6b57',f:'#ffd24a'});at(985,py(985)+3,-.035);text(0,0,'HIỆN TRƯỜNG',76,{c:'#23203a',w:900});done();
  sanHo(130,1120,1.05,SH.c,3);sanHo(1800,1130,1.2,'#ff8fa0',5)},
'ca-voi-xanh'(s){
  const len=s.on('nặng tới',1.3,.3,inOut),nk=s.on('Con to',.5),ng=s.at('bằng khoảng')-.35,sd=s.on('hai nghìn',.5),WL=lerp(170,560,len);
  const lc=1-len;camera(lerp(960,1010,lc)+30*sin(s.t*.4)*lc,lerp(540,610,lc),lerp(1,1.26,lc));bg('#ff8f6b','#ffc08a','#ffe6b0');dot(1560,WL-120,150,'#fff3c9');glow(1560,WL-120,420,'#fff0b0',.6);clouds(7,{y0:WL-470,y1:WL-150,c:'#fff1dc',seed:9,s:.9});
  g.fillStyle=vgrad(WL,H,'#4fd3dd','#1fa9d8','#0f6fba','#0a3f8c');g.fillRect(-W,WL,W*3,H);
  clip(()=>g.rect(0,WL,W,H),()=>{lightShafts({y:WL-20,h:900,a:.2});hills(1000,'#0d4f9e',{seed:12,amp:60});dan(0,860,9,.55,'#ffb04d',11,70)});
  const lun=sin(clamp(s.hit('hai nghìn')/.5)*PI)*16,wy=lerp(600,640,len)+lun+8*sin(s.t*1.4),P0=caVoi(lerp(840,955,s.p),wy,1.66,{amp:lerp(.95,.4,len),sp:.3,look:[.2,lerp(.1,-.9,s.on('hai nghìn',.4))],mi:.3*sd,smile:lerp(.7,-.1,sd),
   tren(pt){if(s.t<ng)return;for(let r=2;r>=0;r--)for(let i=0;i<52;i++){const j=r*52+i,u=.27+.58*(i+.5*(r%2))/52,q=pt(u,-1),t0=ng+.9*rand(j*1.7)+.12*r,k=clamp((s.t-t0)/.75),e=1-pow(1-k,2);if(k<=0)continue;nguoiTi(q[0],q[1]-r*17+3-(1-e)*430,.66,j,{du:k<.96,gio:k<1||frac(j*.37+T*.5)<.4,r:(1-e)*.4*sin(T*5+j)})}}});
  g.save();fade(.14);clip(()=>g.rect(0,WL,W,H),()=>{g.fillStyle=vgrad(WL,H,'#5fdbe2','#1787c9');g.fillRect(0,WL,W,H)});g.restore();
  g.beginPath();for(let i=0;i<=40;i++){const x=i*W/40,y=WL+8*sin(i*.8+T*1.8);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#eafcff',9);
  if(len<1)bubbles(16,{a:.5*(1-len)});done();
  tag(430,205,'150 TẤN',{p:s.on('một trăm năm mươi',.45),size:78,b:'#1b4f9c'});tag(1330,205,'≈ 2.000 NGƯỜI',{p:sd,size:78,b:SH.d,r:.02})},
'mot-te-bao'(s){                                 // một ô vàng = phần tế bào của một người; máy lùi ra còn hơn nghìn ô lam
  const a=s.at('gấp ta cả nghìn'),b=s.at('Mà về lý'),ra=inOut((s.t-.7)/(a+.1)),vao=inOut((s.t-b+.2)/2),thuc=s.on('tế bào nào cũng',.6),nl=s.on('nổi loạn',.8,.1),Lg=Math.log;
  const z=exp(lerp(lerp(Lg(1.5),Lg(.15),ra),Lg(1.1),vao))+.5*s.on('nổi loạn',1.6,.1,inOut),ox=960-5*318,oy=540-2*276,cx=lerp(ox+40,960,smooth(ra*1.05)),cy=lerp(oy,540,smooth(ra*1.05));bg('#0f5fae','#1b86cf');
  camera(cx,cy,z,.05*sin(s.t*.4));const vx=1000/z+200,vy=580/z+200,song=(s.t-a+.6)*9000;
  for(let r=-13;r<=13;r++)for(let q=-20;q<=20;q++){const x=960+q*318+(r&1?159:0),y=540+r*276;if(abs(x-cx)>vx||abs(y-cy)>vy)continue;const m=r===0&&q===0,ta=r===-2&&q===-5,d=hypot(x-960,y-540),seed=r*13+q*5+80;if(m)continue;
    if(z<.42){const i=abs(seed)%3,w=hypot(x-ox,y-oy)-song,nh=ra>.5&&abs(w)<900?1-abs(w)/900:0;if(!ta){if(nh>0){g.save();fade(.55*nh);dot(x,y,182,'#c8f4ff');g.restore()}g.drawImage(layer('tb'+i,360,360,()=>tbHien(180,180,162,{seed:i*4+3,k:'lam',shut:1,t:1})),x-180,y-180);continue}}
    const day=nl*28*max(0,1-d/700),a2=atan2(y-540,x-960);
    tbHien(x+cos(a2)*day,y+sin(a2)*day,162,{seed,k:ta?'vang':'lam',mat:!ta,shut:thuc>.5?undefined:1,look:nl>.3?[-cos(a2),-sin(a2)]:[.6*sin(T*.8+seed),.2],mood:nl*(d<420?1:.4),smile:nl>.4&&d<420?-.5:.7,open:nl>.4&&d<420?.35:0});
    if(ta)folk(0,x,y+128,.92,{look:[.5+.4*sin(s.t*2),-.4*ra],bun:true,mood:ra>.2?1:0,open:ra>.3?.5:0,rh:[70,-120+20*sin(s.t*8)]})}
  const nb=1+.06*nl*sin(s.t*9)*exp(-max(0,s.hit('nổi loạn'))*.9);if(z<.42)tbHien(960,540,162,{seed:9,k:'lam',shut:1});else keNoiLoan(960,540,158*lerp(1,1.2,nl)*nb,{k:nl,gai:nl,tua:nl*.75,look:[sin(s.t*1.6)*nl,.1],cuoi:nl});done();
  const kb=bump(s.t,a-.5,a-.1,b-.1,b+.25);if(kb>0){const X=960+(ox-cx)*z,Y=540+(oy-cy)*z;ring(X,Y,44+8*sin(s.t*6),alpha('#ffffff',kb),8);tag(X-190,Y-96,'BẠN',{p:kb,size:64,b:'#d9822b'})}
  shock(960,540,s.hit('nổi loạn')-.1,{r:900,c:'#ffd0b8'});vignette(.35,'#0a2f73')},
'phep-tinh'(s){                                  // bản vẽ tính toán: mọi thứ ở đây là giả định
  stamp('giayxanh',0,0,W,H,()=>{g.fillStyle=vgrad(0,H,'#1f6fc4','#164f9f');g.fillRect(0,0,W,H);for(let i=0;i<49;i++)box(i*40,0,i%5?1.5:3.5,H,i%5?'#ffffff1c':'#ffffff38');for(let i=0;i<28;i++)box(0,i*40,W,i%5?1.5:3.5,i%5?'#ffffff1c':'#ffffff38')});
  const a=s.at('năm mươi tuổi'),b=s.at('tám mươi tuổi'),nam=s.t<a?lerp(0,50,smooth((s.t-.2)/(a-.2))):s.t<b?lerp(50,58,(s.t-a)/(b-a)):lerp(58,80,smooth((s.t-b)/.5));
  const nh=1;box(210,150,1400*nh,14,'#ffffff55',7);box(210,150,1400*nam/80*nh,14,SH.c,7);for(const[m,k]of[[0,0],[50,50/80],[80,1]])if(nam>=m-.01&&nh>.8){dot(210+1400*k,157,18,m?SH.c:'#fff')}
text(1780,157,'TUỔI',52,{c:'#ffffff'});
  for(const lop of[0,1])for(let i=11;i>=0;i--){const r=floor(i/3),q=i%3,x=385+q*605+10*sin(s.t*.8+r),y=338+r*196+7*sin(s.t*1.1+r*1.7+q),th=[44,12,69,27,74,36,63,49,20,40,66,77][i],m=smooth((nam-th)/3),v=lerp(.94,1,outBack((s.t-i*.05)/.4));
    at(x,y,0,v*.72);if(!lop){g.save();fade(.16);caVoi(14,18,.76,{lod:0,phase:i*1.3,mau:1,cm:'#0a2f73',shut:1});g.restore();caVoi(0,0,.76,{lod:1,phase:i*1.3,mau:m*.72,cm:'#c9d3e6',shut:m>.5?.45:undefined,smile:.6-m*1.2})}else if(m>0){glow(60,10,120*m,SH.c,.95);dot(60,10,(19+4*sin(s.t*6+i))*m,SH.c);at(60,-84,0,outBack(m)*.95);dot(0,0,40,SH.d);poly([[-14,30],[14,30],[0,62]],SH.d);text(0,2,'?',54,{w:900,qa:false});done()}done()}
  const mx=210+1400*nam/80;at(mx,157,0,nh);dot(0,0,74,'#fff');dot(0,0,62,SH.d);if(nh>.6)text(0,2,String(floor(nam)),62,{w:900});done();
  // bút chì của người tính
  const px=mx+50,py=lerp(20,96,smooth(s.t/.5));at(px+7*sin(s.t*7),py+4*cos(s.t*9),PI+.62);g.translate(0,110);poly([[0,-120],[-24,-70],[24,-70]],'#ffe0b8');poly([[0,-120],[-8,-103],[8,-103]],'#23203a');box(-24,-70,48,300,'#ffd24a');box(-24,-70,16,300,'#ffe58a');box(8,-70,16,300,'#e0a020');box(-24,230,48,26,'#cfd6e4');box(-24,256,48,46,'#ff8fa0',8);done()},
'van-boi'(s){
  const g0=s.at('đớp tôm'),k=bump(s.t,g0-1.1,g0-.15,g0+.35,g0+.95),v=smooth((s.t-g0+1.1)/2.2),nhai=s.t>g0+.9?1:0,sau=max(0,s.t-g0-.9);
  bg('#0a4a94','#1493c9','#58d8cf','#d6f58a');rays(300,-160,{n:16,a:.13,c:'#fff7b0',r:2200});hills(960,'#0c5f8f',{seed:5,amp:80});hills(1040,'#0a4274',{seed:9,amp:40});for(let i=0;i<4;i++)sanHo(1240+i*210,1110,.7+.3*rand(i),[SH.c,'#ffb04d','#ff8fa0'][i%3],i);
  const cx=lerp(60,600,smooth(s.t/g0))+200*smooth((s.t-g0+.3)/1.2),cy=lerp(690,560,v)+14*sin(s.t*1.3),rt=lerp(-.02,-.13,bump(s.t,g0-1,g0,g0+.8,g0+1.6));
  const jx=cx+790,jy=cy-20,eat=smooth((s.t-g0+.18)/.45);
  const ve=(front)=>{for(let i=0;i<64;i++){const x=1530+rand(i)*360-12*s.t,y=300+rand(i*3.3)*520+16*sin(s.t*2+i),e=smooth((s.t-g0+.32-.4*(x-1500)/400+.12*rand(i))/.42);if((e>.3)!==front)continue;const X=lerp(x,jx-110,e),Y=lerp(y,jy+130,e);if(e<.97)tom(X,Y,1.05*(1-e*.5),i,.2*sin(i))}};
  ve(false);const pX=lerp(1700+20*sin(s.t),jx-130,eat),pY=lerp(560+26*sin(s.t*1.2),jy+120,eat);
  const to=()=>{if(eat>.96)return;at(pX,pY,.18*sin(s.t*1.4)+eat*1.4,1-eat*.68);box(-150,-190,300,380,'#fffaf0',8);for(let i=0;i<6;i++)box(-116,-150+i*34,[190,140,220,170,110,200][i],10,'#9db4d4',5);line(-116,140,-116,66,'#1f6fc4',7);line(-116,140,120,140,'#1f6fc4',7);curve(-110,134,30,128,110,72,SH.d,10);done()};if(eat<.25)to();
  caVoi(cx,cy,1.7,{gape:k*1.05,rot:rt,look:[.7,lerp(0,-.3,k)],shut:nhai&&sau<1.3?.75:undefined,smile:nhai?1:.7,sp:.36});if(eat>=.25)to();ve(true);
  if(s.t>g0+.5&&s.t<g0+1.6)burst(cx+800,cy+40,s.t-g0-.5,{c:['#eafcff','#bff3ff'],n:20,r:260,size:18});
  const h=s.t-s.at('phép tính');if(h>-.3){const q=outBack((h+.3)/.7);const X=cx+500+max(0,h)*70+16*sin(s.t*2),Y=cy-250-max(0,h)*46,r=150*q*(1+.05*sin(s.t*9));dot(X,Y,r,'#ffffff30');ring(X,Y,r,'#ffffff',7);shine(X,Y,r,.8);at(X,Y,.4+h*.5,q*.5);box(-110,-140,220,280,'#fffaf0',8);curve(-80,90,10,86,80,20,SH.d,14);for(let i=0;i<4;i++)box(-80,-110+i*36,[150,110,160,90][i],12,'#9db4d4',5);done()}
  for(let i=0;i<3;i++){const z=s.t-s.at('Vẫn hát')-i*.28;if(z>0&&z<1.6){g.save();fade(1-z/1.6);ring(cx+810,cy-10,60+z*260,'#eafcff',9*(1-z/1.6)+2,-.8,.8);g.restore()}}bubbles(16,{a:.4})},
'van-phong'(s){
  const den=s.on('Vậy ai',.18,-.35),hx=s.at('nhận hồ sơ'),f=clamp((s.t-(hx-1.5))/1.5),dap=s.t-hx,Dv=s.on('Thám tử Đom',.9,.7,outBack),z=lerp(1.1,1,outCubic(s.t/2.5));
  camera(960,540+20*(z-1),z);phong();
  // bảng chứng cứ trống, chờ
  box(664,120,560,400,PT.go,8);box(682,138,524,364,'#d9a25a');for(let i=0;i<60;i++)dot(690+rand(i)*508,146+rand(i*3)*348,2.6,i%2?'#c48a44':'#e8b878');for(let i=0;i<4;i++)ghim(760+i*120,190+30*(i%2),i%2?'#2fb7a8':SH.c);
  // "ai?": bóng của ba nhân chứng lướt qua tường dưới ánh đèn
  if(s.t<hx-.7)[0,1,2].forEach(i=>{const k=(s.t-.1-i*.75)/1.35;if(k>0&&k<1){g.save();fade(.42*sin(k*PI)**.5);g.drawImage(bongTuong(i),lerp(560,1240,k)-450,770-700,900,700);g.restore()}});
  if(den<1){g.save();fade((1-den)*.55);g.fillStyle='#1f2a3a';g.fillRect(-200,-200,W+400,H+400);g.restore()}
  banLam(790);denBan(330,826,1.35,den);
  box(1530,730,150,96,'#c9503f',10);box(1548,700,18,40,'#fff3d6',3);box(1580,690,18,50,'#ffd24a',3);box(1612,704,18,34,'#2fb7a8',3);      // ống bút
  at(720,842);oval(0,8,86,18,'#00000033');path('M-56-70H56C56-10 40 6 0 6C-40 6-56-10-56-70Z',PT.kem);oval(0,-70,56,14,'#6b3a1c');ring(70,-40,24,PT.kem,12,-1.6,1.6);done();for(let i=0;i<3;i++){const k=frac(s.t*.35+i/3);g.save();fade(.5*sin(k*PI));curve(700+i*18,756-k*90,716+i*18+14*sin(s.t*2+i),730-k*90,700+i*18,700-k*90,'#fff6dd',9);g.restore()}
  if(Dv>0)domTT(lerp(2150,1390,Dv),lerp(300,560,Dv),1.7,{dir:-1,look:[lerp(.9,.6,f),lerp(-.2,.8,f)],lh:[-70,70],rh:dap>.15?[lerp(86,150,smooth((dap-.15)/.3)),lerp(50,120,smooth((dap-.15)/.3))]:[110,-10],open:.25*(dap>.1),mood:dap>0&&dap<.5?1:0});
  if(f>0){const px=lerp(350,1010,f),py=lerp(280,850,f*f)-sin(f*PI)*210,sq=dap>0?exp(-dap*7)*sin(dap*32)*.08:0;at(px,py,0,1+sq,1-sq);hoSo(0,0,lerp(.28,.86,f),lerp(-5.8,-.05,outCubic(f)),0,{bia(){line(-150,-40,150,-40,'#c98613',9);line(-150,0,90,0,'#c98613',9)}});done()}
  puff(1010,980,dap,{c:'#f4dca4',r:380,n:14,rise:20,dur:.9});motes(26,{c:'#fff3b0',a:.5,r:4});done();vignette(.3,'#1a2410')},
'nghich-ly-peto'(s){
  const t2=s.at('Tên của'),c=s.at('người chỉ ra')-.3,mo=s.on('Tên của nhà khoa học',.7,.2,inOut),ten=s.on('nghịch lý',.4,.3);
  const ban=()=>{const z=lerp(1.12,1.02,clamp(s.t/c));camera(960,560,z,-.015);
  stamp('mattban',-100,-100,W+200,H+200,()=>{g.fillStyle='#8a5728';g.fillRect(0,0,2200,1400);for(let i=0;i<7;i++){box(0,i*186,2200,182,i%2?'#93602e':'#855226');for(let j=0;j<5;j++)curve(0,i*186+20+j*34,1100,i*186+(j%2?6:50)+j*34,2200,i*186+24+j*34,'#6f4320',3)}});
  glow(300,100,900,'#ffe88a',.38);ring(1640,820,96,'#5d3817',10);
  hoSo(900,600,1.62,-.03,mo,{bia(){if(ten>0&&mo<.35){g.save();fade(ten);text(0,-58,'NGHỊCH LÝ',42,{c:'#7a2338',w:900});text(0,10,'PETO',62,{c:'#7a2338',w:900});g.restore()}},
   trong(){for(let i=0;i<7;i++)box(-236,-110+i*38,[180,230,150,210,190,120,200][i]*clamp(mo*2-1-i*.05+.3),9,'#d8cbb0',4)}});
  const q=i=>outCubic((s.t-t2-.15-i*.22)/.5);
  anh(lerp(900,560,q(0)),lerp(600,470,q(0)),440,350,-.1,(w)=>{g.fillStyle=vgrad(-170,170,'#0f6fba','#6fdfe8');g.fillRect(-250,-200,500,400);caVoi(0,-10,.4,{lod:1})},{p:q(0)});
  anh(lerp(900,1010,q(1)),lerp(600,430,q(1)),400,350,.06,()=>{g.fillStyle=vgrad(-170,170,'#ff9a4d','#ffe0a0');g.fillRect(-250,-200,500,400);box(-250,96,500,100,'#7fae5a');voi(-24,130,.44,{t:T})},{p:q(1)});
  anh(lerp(900,1340,q(2)),lerp(600,640,q(2)),320,330,.12,()=>{g.fillStyle='#ffd766';g.fillRect(-250,-200,500,400);box(-250,86,500,100,'#e3a92a');chuot(-14,116,.82)},{p:q(2)});
  const r=smooth((s.t-t2-.9)/1.3);if(r>0){const x=lerp(1050,1580,r),y=lerp(780,900,r);g.beginPath();g.moveTo(1050,756);g.bezierCurveTo(1150,1004,1330,794,x-10,y+46);pen(PT.chi,9);at(x,y,r*7);dot(5,8,62,'#00000033');dot(0,0,60,'#e3b06a');dot(0,0,50,PT.chi);for(let i=0;i<5;i++)ring(0,0,46-i*7,i%2?'#ff5b69':'#b81a30',4);dot(0,0,13,'#6b4320');done()}
  const tay=smooth((s.t+.35)/.6)*(1-smooth((s.t-t2-.6)/.5));if(tay>0){const hx=lerp(1480,1180,mo*.3),hy=lerp(1300,905,tay)-mo*380*(1-mo*.4);limb(1560,1300,hx,hy,330,330,1,'#1c4e80',64);dot(hx,hy,46,'#ffd9a0');dot(hx-34,hy-24,20,'#ffd9a0');dot(hx-44,hy+6,20,'#ffd9a0')}done()};
  // giảng đường 1977: bảng phấn, đường dự đoán dốc lên, dấu chấm thật nằm ngang
  const giang=()=>{const u=s.t-c,v1=smooth((u-.35)/1.1),v2=smooth((u-1.35)/1.7);camera(lerp(900,960,smooth(u/3)),lerp(500,540,smooth(u/3)),lerp(1.14,1,smooth(u/3)));
    bg('#d9772f','#e89a4a');for(let i=0;i<26;i++)box(i*80-60,-60,34,900,'#c4602299');box(-60,770,W+120,20,'#7a3a1c');box(-60,790,W+120,400,'#8f4a26');
    box(296,86,1330,640,'#7a4322',10);box(320,110,1282,592,'#2f6b57',4);for(let i=0;i<7;i++)oval(480+i*170,300+140*sin(i*2),150,26,'#ffffff0a',.4*i);
    line(430,610,1520,610,'#f3f7ea',8);line(430,610,430,170,'#f3f7ea',8);
    for(const[x,f]of[[560,()=>chuot(560,602,.3,{t:1})],[800,()=>folk(1,800,602,.34,{bun:false})],[1060,()=>voi(1045,602,.2,{t:1})],[1370,()=>caVoi(1370,556,.27,{lod:1,amp:.3})]])f();
    g.setLineDash([30,20]);g.beginPath();for(let i=0;i<=30*v1;i++){const k=i/30,x=470+k*1020,y=lerp(455,175,k*k);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#ffe27a',11);g.setLineDash([]);
    const P=[[560,448],[800,436],[1060,444],[1370,432]];const ve=smooth((u-3.15)/.7),tx=lerp(500,1400,v2)+ve*440,ty=lerp(442+10*sin(u*7),900,ve);for(const[x,y]of P){const k=outBack((tx-x+30)/60);if(k>0){dot(x,y,24*k,SH.c);dot(x-6,y-7,8*k,'#ffd0c0')}}
    tag(1390,150,'DỰ ĐOÁN',{p:smooth((u-1.1)/.4),size:44,c:'#2f4a26',b:'#ffe27a'});
    at(250,330,-.05);box(-105,-130,210,270,'#fff6dd',6);box(-105,-130,210,70,SH.d,6);text(0,40,'1977',74,{c:'#7a2338',w:900});dot(0,-138,12,'#5a2a1a');done();
    // người giảng quay lưng, tay cầm phấn
    const lx=tx-190,bob=5*abs(sin(u*5));softShadow(lx,1010,150,26,.4);line(lx-46,960,lx-50,1180,'#3c2a4a',60);line(lx+46,960,lx+50,1180,'#3c2a4a',60);limb(lx+84,690-bob,tx,ty,150,150,-1,'#a85a3a',50);dot(tx,ty,25,'#ffcfa6');box(tx+6,ty-26,11,34,'#ffffff',4);
    at(lx,0);khoi('M-120 990C-140 760-110 640 0 636C110 640 140 760 120 990Z','#c0703f',{dx:-12,dy:-10});done();line(lx,700,lx,985,'#8f4a26',5);box(lx-28,600-bob,56,56,'#e8b088',10);limb(lx-88,700,lx-120,900,110,110,1,'#a85a3a',50);
    at(lx,548-bob);khoi('M-84 60C-104-40-70-104 0-106C70-104 104-40 84 60C50 86-50 86-84 60Z','#5b3a24',{dx:-10,dy:-12});done();for(let i=-2;i<3;i++)curve(lx+i*22,480-bob,lx+i*34,550,lx+i*30,618-bob,'#432818',5);
    // sinh viên hàng đầu
    for(let i=0;i<6;i++){const x=120+i*340,y=1010+(i%2)*26+4*sin(s.t*2+i);oval(x,y+130,150,110,['#e0a020','#2f8f8a','#8a4a7a'][i%3]);dot(x,y,82,['#3a2230','#6b3f22','#1f1a3a','#8a4a22'][i%4]);if(i%3===1)dot(x-60,y-60,36,'#6b3f22')}
    const gt=smooth((u-2.4)/.4);if(gt>0){limb(1120,1100,1140,lerp(1100,800,gt),180,180,1,'#8a4a7a',46);dot(1140,lerp(1100,800,gt),28,'#ffcfa6')}done()};
  const w=clamp((s.t-c)/.45);if(w<1)ban();if(w>0){g.save();if(w<1){const X=W*1.3*(1-inOut(w))-W*.3;g.beginPath();poly2([[X+300,0],[W+20,0],[W+20,H],[X,H]]);g.clip()}giang();g.restore()}vignette(.3,'#1c1408')},
'ton-trong'(s){
  const co=s.at('Có thể nhà'),o=s.at('Ở đây'),diu=smooth((s.t-.7)/.9),vao=smooth((s.t-co+.5)/1.8),lui=smooth((s.t-o+.75)/1.1),z=lerp(1,2.05,vao*(1-lui)),kin=inOut((s.t-o+.35)/1),chan=s.on('người mang',1.5,.3);
  bg('#2b2f6b','#6a4a8f','#e8838a','#ffc79a');dot(420,560,120,'#ffe3b8');clouds(5,{y0:120,y1:420,c:'#f3a6a8',a:.6,seed:14,sp:.002});
  camera(lerp(960,1120,min(1,(z-1)*1.4)),lerp(540,560,min(1,(z-1)*1.4)),z);city(900,{c:'#54427f',h:430,n:13,seed:4,lit:.35,win:'#ffd98a'});
  box(690,150,900,1100,'#c46a6b');box(1450,150,140,1100,'#a9525c');box(660,120,960,46,'#8f4358');for(let r=0;r<9;r++)for(let q=0;q<11;q++)if(rand(r*13+q)<.3)box(712+q*80,190+r*104,54,16,'#d88180',3);
  for(const[x,y]of[[740,170],[1380,170],[750,820],[1330,820]]){box(x-10,y-10,180,200,'#f0d0b0',5);box(x,y,160,180,'#3d3768');box(x+76,y,8,180,'#f0d0b0')}
  box(870,330,500,430,'#f7dcb8',8);box(890,350,460,390,'#ffd58a');glow(1120,560,520,'#ffd98a',.35+.25*diu);
  clip(()=>g.rect(890,350,460,390),()=>{g.fillStyle=vgrad(350,740,'#ffc46b','#ffe3a3');g.fillRect(890,350,460,390);box(940,380,90,110,'#e58a5c',4);path('M950 480L978 430L1000 462L1012 446L1024 480Z','#fff1c4');line(1270,350,1270,420,'#8f4358',5);path('M1224 446Q1230 404 1270 402Q1310 404 1316 446Z',SH.c);glow(1270,456,130,'#fff6cf',.8);
    box(920,590,400,200,'#5f9a86',44);box(940,560,170,150,'#6fae98',36);box(1130,560,170,150,'#6fae98',36);
    // một người choàng chăn cho người kia, rồi tựa đầu
    const nga=.12*chan;folk(2,1050,770,1.05,{pose:'sit',look:[.5,lerp(.1,.5,chan)],smile:.75,lean:nga,rh:[62,-36],lh:[-30,-20],bun:false,shut:chan>.9?.8:undefined,c:{hair:'#d9596e',top:'#8f7be0'}});
    if(chan>0){g.save();fade(min(1,chan*3));khoi(`M${round(1120-86*chan)} ${round(694-20*chan)}C${round(1110-60*chan)} 640 1100 636 1130 650L1140 760H${round(1120-110*chan)}Z`,'#ffb13d',{dx:-4,dy:-5});for(let i=0;i<3;i++)line(1040+i*30,690+i*4,1036+i*32,752,'#e07f2f',6);g.restore()}
    folk(1,1205,770,1.05,{dir:-1,pose:'sit',look:[.5,.2],smile:.8,lean:nga*.8,rh:[lerp(60,118,sin(chan*PI)*.6+chan*.4),lerp(-36,-70,chan)],lh:[-30,-30],bun:false});
    box(900,690,440,120,'#e8a05a',30);for(let i=0;i<7;i++)box(930+i*60,690,26,120,'#f4bd74');box(880,722,480,40,'#7fc0a6',18);
    box(1268,664,44,44,'#fff6e6',6);ring(1316,684,12,'#fff6e6',6);for(let i=0;i<2;i++){const k=frac(s.t*.4+i/2);g.save();fade(.7*sin(k*PI));curve(1280+i*16,656-k*50,1290+i*16+8*sin(s.t*3),640-k*50,1282+i*16,622-k*50,'#fff',5);g.restore()}});
  box(890,448,460,12,'#f7dcb8');for(const x of[1036,1192])box(x,350,12,98,'#f7dcb8');box(846,744,548,34,'#fbe7cb',6);for(let i=0;i<9;i++){const x=876+i*62;line(x,744,x+6*sin(s.t+i),706,'#3d8f5f',6);dot(x+6*sin(s.t+i),700,14,i%2?'#ff8fa0':'#ffd24a')}
  // khung cửa sổ và rèm phòng thám tử; rèm khép lại, trả họ sự riêng tư
  if(kin>0){g.save();fade(kin);glow(1110,540,430,'#ffd98a',.5);g.restore()}
  const rem=(d)=>{const x0=d<0?-60:W+60,mep=d<0?lerp(230,975,kin):lerp(W-230,945,kin);poly([[x0,0],[mep,0],[mep-d*-14*sin(s.t*2),470],[lerp(d<0?60:W-60,mep,kin),960],[x0,960]],kin>.02?hgrad(min(x0,mep),max(x0,mep),PT.toi2,'#4d6a35',PT.toi2,'#567539',PT.toi2,'#567539'):PT.toi);for(let i=1;i<7;i++){const x=lerp(x0,mep,i/7);curve(x,0,x+16*d,480,lerp(lerp(x0,d<0?60:W-60,i/7),x,kin),960,'#1c2a18',9)}};rem(-1);rem(1);if(kin>.6)glow(1110,520,420,'#ffcf7a',.42*kin);
  box(-60,-60,W+120,106,PT.go2);box(-60,950,W+120,240,'#7a4c22');box(-60,950,W+120,20,'#a96d35');
  // chân dung nghi phạm: một tế bào, không phải một con người
  const np=outBack((s.t-s.at('kẻ bị điều tra')+.2)/.6);if(np>0){at(1130,1010+(1-np)*760,-.02);box(-290,-690,580,600,'#00000035',10);box(-300,-706,580,600,'#f3e6c4',10);for(let i=0;i<7;i++)box(-300,-660+i*78,580,5,'#c9b88a');line(-120,-110,-150,40,PT.go2,20);line(110,-110,140,40,PT.go2,20);const sx=s.on('không bao giờ',.6,-.3);keNoiLoan(-10+sx*70+sx*5*sin(s.t*30),-440+sx*26,150-sx*34,{look:[-.9,.1],cuoi:.5*(1-sx),tua:.5,gai:1-sx*.6});khoi('M-190-226H170V-130H-190Z','#23203a',{dx:-3,dy:-4});if(np>.7)text(-10,-176,'TẾ BÀO',68,{c:'#ffe0b0',w:900});done()}
  denBan(1640,985,1.0,lerp(lerp(1,.25,diu),1.2,kin));const ch=smooth((s.t-o)/.8);
  const xet=s.on('không bao giờ',.8,.1);domTT(lerp(395,470,ch)+xet*200,lerp(770,740,ch)-xet*60,1.45,{look:[lerp(.8,.9,ch),lerp(-.2,-.05,ch)],smile:.35,mood:ch>.5?-.4:0,glow:lerp(.8,.35,diu)+.4*ch,fly:.35,rh:[lerp(60,122,ch),lerp(64,6,ch)],lh:[-60,64],mu:-.05,hold(){if(ch>.6)kinhLup(50)}});done();vignette(.3,'#1b1440')}
});

// ==== src/20-ke-phan.js
// ===== CHƯƠNG 2: TRONG TẾ BÀO (hồng san hô – ngọc)
const TBN={xa:'#ff9fb0',giua:'#ff7f95',gan:'#e2547c',toi:'#8f2a63',ngoc:'#2fd0c0',vang:'#ffd24a'};
function tiThe(x,y,s,rot=0,o={}){const {c='#ff9b3d',sang=1,mat=0}=o;at(x,y,rot,s);khoi('M-130-10C-134-74-70-86 0-82C80-88 136-66 132 0C130 66 70 82 0 80C-74 86-128 62-130-10Z',c,{dx:-6,dy:-11,sh:dark(c,.28),rim:5});khoi('M-106-8C-108-56-60-64 0-62C64-66 110-48 108 0C106 48 60 62 0 60C-60 64-104 46-106-8Z','#a83a4e',{dx:5,dy:8,sh:'#7c2544'});
  g.beginPath();g.moveTo(-96,34);for(let i=0;i<7;i++){const a=-96+i*28;g.bezierCurveTo(a+2,-66,a+14,-66,a+15,i%2?20:34);g.bezierCurveTo(a+16,48,a+24,48,a+28,30)}pen(c,11);if(sang)for(let i=0;i<5;i++){const k=.4+.6*sin(T*3+i*1.7)**2;glow(-70+i*36,-4+14*(i%2),34*k,'#fff2a0',.9*sang);dot(-70+i*36,-4+14*(i%2),6*k,'#fffbe0')}if(mat){eyes(20,-20,15,{look:[.3,.2]})}done()}
function luoiNoi(x,y,s,c=TBN.ngoc,seed=0){at(x,y,0,s);for(let i=5;i>=0;i--){const w=130+i*62,h=54+i*50;g.beginPath();g.ellipse(0,0,w,h,0,PI*1.02,PI*1.98);pen(i%2?dark(c,.26):c,30);for(let j=0;j<7+i;j++){const a=PI*1.06+j*PI*.88/(6+i);dot(cos(a)*w,sin(a)*h-12,7,i%2?'#ffe08a':'#fff3c4')}}done()}
function golgi(x,y,s,rot=0){at(x,y,rot,s);for(let i=0;i<5;i++){const w=190-abs(i-2)*26;khoi(`M${-w} ${-60+i*32}Q0 ${-16+i*34} ${w} ${-60+i*32}Q${w+22} ${-46+i*32} ${w} ${-34+i*32}Q0 ${12+i*34} ${-w} ${-34+i*32}Q${-w-22} ${-46+i*32} ${-w} ${-60+i*32}Z`,['#8f6cf0','#a583ff','#8f6cf0','#a583ff','#7a55db'][i],{dx:0,dy:-6})}for(let i=0;i<4;i++){const k=frac(T*.25+i/4);dot(200+k*150,-40+i*26-k*30,16*(1-k*.5),'#c3aaff')}done()}
function thuVien(x,y,s,o={}){const {sang=1}=o;at(x,y,0,s);glow(0,-120,620,'#ffe58a',.4*sang);                      // nhân tế bào = thư viện mái vòm
  khoi('M-330 30C-344-230-190-380 0-384C190-380 344-230 330 30C330 60 310 74 280 74H-280C-310 74-330 60-330 30Z','#5a3fc0',{dx:-14,dy:-14,sh:'#3d2790',rim:7});for(let i=0;i<9;i++){const a=PI+(.12+i*.095)*PI;dot(cos(a)*300,sin(a)*340+20,12,'#ffd24a')}
  for(let i=-2;i<3;i++){curve(i*10,-374,i*92,-250,i*118,-40,'#7c61e6',7)}box(-300,-46,600,30,'#ffe3a0',6);box(-300,-20,600,10,'#d79a3a');
  for(let i=0;i<6;i++){const X=-262+i*104.8;box(X-24,-12,48,150,'#fff3d0',4);box(X+8,-12,16,150,'#e7c98e',3);box(X-32,-16,64,18,'#ffe3a0',4);box(X-32,126,64,20,'#ffe3a0',4)}box(-230,-6,460,146,'#38207f');for(let i=0;i<6;i++){const X=-262+i*104.8;if(i>0&&i<5){box(X-24,-12,48,150,'#fff3d0',4);box(X+8,-12,16,150,'#e7c98e',3)}}
  path('M-40 140V50Q0 6 40 50V140Z','#ffd24a');path('M-30 140V56Q0 20 30 56V140Z','#fff6c8');box(-340,142,680,22,'#ffe3a0',5);box(-370,162,740,22,'#e7c98e',5);box(-400,182,800,24,'#d0ab6a',5);
  g.save();fade(.9);dna(-120,-170,120,-170,{r:34,n:12,w:7,tw:1.1,sp:.2});g.restore();done()}
function xeTui(x,y,s,i,dir=1){at(x,y,.05*sin(T*5+i),s*dir,s);line(-14,34,-20+10*sin(T*9+i),62,'#7a2a63',8);line(14,34,20-10*sin(T*9+i),62,'#7a2a63',8);dot(0,-6,44,'#5e1f52');const c=['#2fd0c0','#ffd24a','#8f6cf0','#6fd3ff'][i%4];dot(-3,-10,40,c);shine(-3,-10,40,.6);box(-15,-22,30,26,'#ffffffcc',4);line(0,-22,0,4,dark(c,.2),4);done()}
function nenBao(o={}){const {c=['#8f2a63','#d4487a','#ff8f9f','#ffc3b0']}=o;bg(...c);for(let i=0;i<14;i++){const x=rand(i+3)*W,y=rand(i*2+1)*H;blob(x+20*sin(T*.3+i),y,60+110*rand(i+9),'#ffffff14',{seed:i,amp:.12})}}
KZ.enter({'vao-te-bao':{type:'iris',x:1120,y:560,len:.8},'cuon-sach':{type:'zoom',x:1040,y:520,len:.8},'hong-nut':{type:'zoom',x:960,y:760,len:.7},'ve-so-xui':{type:'push',dir:'left',len:.55}});
KZ.film({
'vao-te-bao'(s){
  const k=inOut((s.t-s.at('phải chui')+.3)/2.1),tv=s.on('thư viện',1.6,.8,inOut),X=lerp(0,180,s.p),z=lerp(1,1.42,tv);nenBao();
  camera(lerp(960,1050,tv),lerp(560,500,tv),lerp(.93,1,k)*z);
  // xa: mái phố bào quan
  for(let i=0;i<9;i++){at(-160+i*280-X*.35,720+30*sin(i*2),0,1);khoi('M-110 200V-20C-110-90-50-120 0-120C50-120 110-90 110-20V200Z',i%2?'#f06a8a':'#e85c86',{dx:-9,dy:-7});for(let r=0;r<3;r++)for(let q=0;q<3;q++)if(rand(i*9+r*3+q)<.7)box(-68+q*48,-50+r*58,26,32,'#ffd9a0',12);done()}
  luoiNoi(430-X*.6,840,1.25);golgi(1640-X*.6,560,1.05,-.12);thuVien(1050,690,1.18,{sang:.6+.4*tv});
  // mặt đường, ray
  g.beginPath();g.moveTo(-300,H+300);g.lineTo(-300,900);for(let i=0;i<=20;i++)g.lineTo(-300+i*130,892+18*sin(i*.7));g.lineTo(2300,H+300);g.closePath();fill(vgrad(880,1200,'#c23d74','#7c2360'));
  for(const[y,sp,sc,n]of[[936,90,.9,6],[1040,-130,1.25,5]]){line(-300,y+58,2300,y+58,'#ffc3b0',9);for(let i=0;i<26;i++)box(-300+i*100,y+56,46,18,'#6d1d56',4);for(let i=0;i<n;i++)xeTui(((i*2600/n+s.t*sp)%2600+2600)%2600-300,y,sc,i,sp>0?1:-1)}
  tiThe(250-X,560,1.0,-.35);tiThe(1690-X,250,.8,.3);tiThe(520-X*.7,250,.62,.2);
  done();
  // cổng màng tế bào: hai lớp hạt, mở ra
  if(k<1){const r=lerp(330,1500,k*k);for(let l=2;l>=0;l--){const R=r+l*150*lerp(.8,2,k),N=34+l*4;g.beginPath();g.rect(0,0,W,H);g.arc(960,560,max(1,R-30),0,TAU,true);fill(['#2b8fd0','#1f74bd','#155a9f'][l]);for(let i=0;i<N;i++){const a=i/N*TAU+s.t*.05*(l%2?1:-1),sz=lerp(30,64,k)*(1+l*.12);const x=960+cos(a)*(R+10),y=560+sin(a)*(R+10);line(x,y,x+cos(a+.08)*sz*2.2,y+sin(a+.08)*sz*2.2,'#0f4685',9);line(x,y,x+cos(a-.12)*sz*2.2,y+sin(a-.12)*sz*2.2,'#0f4685',9);dot(x,y,sz,['#6fd3ff','#4fb6ee','#3a9ddd'][l]);dot(x-sz*.25,y-sz*.3,sz*.3,'#d6f4ff')}}}
  tag(1050,150,'NHÂN TẾ BÀO',{p:s.on('nhân tế bào',.4),size:58,b:'#5a3fc0'});vignette(.28,'#5c1548')},
'cuon-sach'(s){
  const ch=s.at('Mỗi lần'),k=smooth((s.t-ch)/(s.d-ch-.5)),dn=s.on('DNA',.45);
  bg('#2b1670','#5a3fc0','#9b7cf2');glow(960,420,900,'#ffd98a',.5);
  // vòm kệ sách cong
  for(let r=0;r<4;r++)for(let sd=-1;sd<=1;sd+=2){const X=960+sd*(560+r*150),Y=150+r*20;box(X-66,Y,132,980,r%2?'#3d2790':'#4a31a6',10);for(let i=0;i<9;i++){box(X-56,Y+30+i*104,112,84,'#241062',4);for(let b=0;b<6;b++)if(rand(r*50+i*7+b+sd)<.88)box(X-52+b*18,Y+44+i*104+16*rand(b+i),15,70-16*rand(b+i),['#ff8fa0','#ffd24a','#2fd0c0','#c3aaff'][floor(rand(r*3+i*5+b)*4)],2)}}
  for(let i=0;i<5;i++){g.beginPath();g.ellipse(960,170,1100-i*110,300-i*34,0,PI,TAU);pen(i%2?'#7c61e6':'#5a3fc0',24)}
  g.beginPath();g.ellipse(960,1060,1300,190,0,0,TAU);fill('#3d2790');g.beginPath();g.ellipse(960,1046,980,130,0,0,TAU);fill('#5a3fc0');
  // chuỗi mẹ thẳng đứng; máy chép kéo xuống, sau máy tách làm hai
  const My=lerp(-120,930,k),run=s.t>ch;
  camera(960,540,lerp(1.08,1,smooth(s.t/2)));
  if(!run)dna(960,-140,960,1200,{r:150,n:34,w:26,tw:2.6,sp:.14});
  else{const f=(My+140)/1340;clip(()=>g.rect(0,My,W,H*2),()=>dna(960,-140,960,1200,{r:150,n:34,w:26,tw:2.6,sp:.14}));
    clip(()=>g.rect(0,-200,W,My+200),()=>{const mo=min(330,(s.t-ch)*300);dna(960-mo,-140,960-mo,1200,{r:112,n:34,w:21,tw:2.6,sp:.14});dna(960+mo,-140,960+mo,1200,{r:112,n:34,w:21,tw:2.6,sp:.14,ph:.0,b:'#ffe3a0'})});
    at(960+3*sin(s.t*37),My);softShadow(0,150,470,40,.35);khoi('M-470-50C-470-100-440-120-390-120H390C440-120 470-100 470-50V56C470 104 440 124 390 124H-390C-440 124-470 104-470 56Z','#ff7f6b',{dx:-8,dy:-14,sh:'#c63d55',rim:6});box(-380,-70,760,110,'#4d1748',50);for(let i=0;i<6;i++){at(-310+i*124,-15,s.t*(i%2?6:-6));for(let q=0;q<8;q++){g.save();g.rotate(q*PI/4);box(-9,-46,18,20,'#ffd24a',3);g.restore()}dot(0,0,34,'#ffd24a');dot(0,0,14,'#c98613');done()}
      eyes(0,-150,30,{gap:3,look:[.2*sin(s.t*3),.7]});for(const d of[-1,1]){dot(d*420,86,13,sin(s.t*9)*d>0?'#8dff9a':'#2f7f4a');const L=d*430,hx=d*(330+30*sin(s.t*8+d)),hy=170+22*cos(s.t*8);limb(L,60,hx+d*60,hy,80,80,d>0?1:-1,'#c63d55',26);dot(hx+d*60,hy,24,'#ffb08f')}done()}
  done();if(dn>0&&!KZ.inTransition)tag(370,250,'DNA',{p:dn*(1-s.on('chép lại',.4)),size:110,b:'#ff5f6b'});motes(40,{c:['#ffd24a','#fff'],a:.7,r:6})},
'chep-sai'(s){                                   // quán phở
  const loi=s.on('in nhầm',.4),nh=s.at('in nhầm'),nga=s.on('một chữ',.5,0),an=s.on('khách vẫn',.5);
  const cm=smooth((s.t-s.at('như quán phở')+.5)/1.1),dat=outCubic(s.t/.9),nay=s.t>.8?abs(sin((s.t-.8)*14))*exp(-(s.t-.8)*6)*16:0;camera(lerp(900,960,cm),lerp(800,540,cm),lerp(1.62,1,cm)+.03*sin(s.p*PI));bg('#ffd27a','#ffb25c');g.fillStyle='#2f9c8f';g.fillRect(0,0,W,700);for(let i=0;i<16;i++)box(i*124,0,8,700,'#278578');box(0,600,W,110,'#ffe9bf');for(let i=0;i<26;i++)box(i*76+4,606,68,98,i%2?'#ffd98a':'#fff5da',4);
  // bảng thực đơn
  const rung=nh?sin(s.t*40)*6*exp(-max(0,s.t-nh)*5)*(s.t>nh):0;const lat=clamp((s.t-(s.at('như quán phở')+.6))/.34),lx=max(.02,abs(cos(lat*PI)));at(925+rung,262,-.02);line(-300,-210,-330,-330,'#6b4320',7);line(300,-210,330,-330,'#6b4320',7);g.save();g.scale(lx,1);box(-430,-206,860,400,'#5b3418',14);if(lat<.5){box(-406,-184,812,356,'#c98a4a',6);for(let i=0;i<5;i++)curve(-400,-130+i*70,0,-110+i*66,400,-134+i*70,'#a96d35',5);path('M-120-30H120Q110 90 0 90Q-110 90-120-30Z','#7a4c22');for(let i=-1;i<2;i++)curve(i*50,-60,i*50+24,-90,i*50,-124,'#7a4c22',10)}else{box(-406,-184,812,356,'#fff6dd',6);text(0,-100,'THỰC ĐƠN',50,{c:'#c63d3d',w:900});
   {const w=measure('PHỞ BÒ T',104,900),W2=measure('PHỞ BÒ TÁI',104,900),x0=-W2/2;text(x0,40,'PHỞ BÒ T',104,{c:'#4a2412',w:900,align:'left'});const f=max(0,s.t-nh);if(loi<=0)text(x0+w,40,'ÁI',104,{c:'#4a2412',w:900,align:'left'});else{if(f<.9){at(x0+w+60,40+f*f*900,f*2.4);text(0,0,'ÁI',104,{c:'#4a2412',w:900,qa:false});done()}at(x0+w,40,0,1,outBack(f/.4));text(0,0,'ỎI',104,{c:SH.d,w:900,align:'left'});done()}}
   for(let i=0;i<5;i++)box(-330+i*140,128,110,8,'#d9c08f',4)}g.restore();done();
  // đèn lồng
  for(let i=0;i<4;i++){at(120+i*190+(i>1?1130:0),0,.05*sin(s.t*1.4+i));line(0,0,0,70+20*(i%2),'#6b4320',5);oval(0,140+20*(i%2),58,68,'#c63d3d');oval(-8,136+20*(i%2),44,62,'#ff6b57');box(-22,70+20*(i%2),44,14,'#ffd24a',4);line(0,208+20*(i%2),0,240+20*(i%2),'#ffd24a',7);done()}
  // cây, tủ kính quán
  box(60,420,330,300,'#8a5a2b',8);box(80,440,290,150,'#fff4d0',4);for(let i=0;i<4;i++){curve(110+i*66,446,104+i*66,500,118+i*66,560,'#e9a46a',18);box(96+i*66,436,40,12,'#6b4320',4)}
  // khách và bàn
  const nn=s.t-s.at('khách vẫn');folk(1,1330,1010,2.25,{dir:-1,pose:'sit',look:nn>.2?[.5,.8]:loi>0?[-.7,-.9]:[.4,.6],mood:loi>0&&nn<.2?1:0,open:nn>.3?.5+.4*sin(s.t*8):0,smile:.9,lh:[-20,-30],rh:nn>.2?[104,-92+6*sin(s.t*8)]:[92,-40],hold(){if(nn>.2){for(let i=0;i<4;i++)curve(-64+i*5,-32,-60+i*5+5*sin(s.t*8+i),20,-52+i*5,74,'#fff6dd',5);line(6,4,-68,-38,'#8a5a2b',6);line(10,-6,-60,-42,'#a96d35',6)}else{line(-4,-6,50,40,'#8a5a2b',6);line(4,-8,56,34,'#a96d35',6)}}});
  folk(0,420,1000,2.15,{pose:'sit',look:nn>.2?[.4,.8]:loi>0?[.8,-.9]:[.5,.5],mood:loi>0&&nn<.2?1:0,open:nn>.4?.4+.4*sin(s.t*7+2):loi*.4,smile:.8,rh:[96,-44],lh:nn>.2?[-90,-60]:[-40,-20]});
  box(-40,890,W+80,300,'#b8692f');box(-40,890,W+80,24,'#e08f45');
  at(lerp(1900,890,dat),850-nay,0,1.5);softShadow(0,74,210,26,.4);path('M-190-30C-180 60-90 84 0 84C90 84 180 60 190-30Z','#fff');path('M60 80C130 70 182 40 190-30H140C130 30 100 64 60 80Z','#d8e0ea');path('M-172 6Q0 60 172 6L166 24Q0 76-166 24Z','#3a7bd0');oval(0,-30,190,46,'#fff');oval(0,-28,172,37,'#e8a24a');for(let i=0;i<9;i++)curve(-130+i*28,-26+8*sin(i),-116+i*28,-48+6*sin(i*2),-98+i*28,-24,'#fff8e6',9);for(let i=0;i<5;i++){at(-80+i*40,-36+6*(i%2),i);oval(0,0,30,13,'#b35a45');oval(-3,-3,22,7,'#d98470');done()}for(let i=0;i<14;i++){at(-130+rand(i)*260,-34+22*rand(i*3)-8,i);box(-9,-4,18,8,i%3?'#58b04a':'#8fd46a',3);done()}
   for(let i=0;i<5;i++){const q=frac(s.t*.3+i/5);g.save();fade(.6*sin(q*PI));curve(-90+i*45,-60-q*170,-70+i*45+24*sin(s.t*2+i),-90-q*170,-90+i*45,-130-q*170,'#fff',15);g.restore()}done();
  at(1160,905,0,1);box(-34,-90,68,96,'#c63d3d',10);box(-24,-120,48,36,'#58b04a',8);done();box(560,860,60,60,'#6b4320',8);for(let i=0;i<5;i++)line(570+i*9,866,560+i*13,790,'#e3b06a',6);done()},
'hong-nut'(s){                                   // buồng lái tế bào
  const a=s.at('cái phanh'),b=s.at('cái ga'),c=s.at('nút tự hủy'),q=s.on('quên mất',.8,.1),h=(s.t>a)*.34+(s.t>b)*.33+(s.t>c)*.33,[jx,jy]=shake(7*(exp(-max(0,s.t-a)*4)*(s.t>a)+exp(-max(0,s.t-b)*4)*(s.t>b)+exp(-max(0,s.t-c)*4)*(s.t>c))),al=h>.9?.5+.5*sin(s.t*8):0;
  camera(960+jx,540+jy,1.03);bg(mix('#0f7f8c','#7a1450',h),mix('#19a7a8','#b5305e',h));
  // kính trước: hàng xóm hiền bên ngoài
  g.beginPath();g.roundRect(150,60,1620,560,200);fill('#0b3d52');clip(()=>g.roundRect(180,88,1560,504,176),()=>{g.fillStyle=vgrad(88,592,mix('#8fe9ef','#ffb08f',q),mix('#46c4dc','#ff6b57',q));g.fillRect(150,60,1700,560);for(let i=0;i<6;i++){const d=q*(i<3?-1:1)*120;tbHien(330+i*255+d+10*sin(s.t+i),350+60*(i%2)+90*q,120,{seed:i+3,k:i%2?'lam':'ngoc',look:[i<3?.7:-.7,.5],mood:q,smile:.7-1.3*q,open:q*.4})}
    // bóng mặt tế bào phản trên kính
    if(q>0){g.save();fade(q*.95);keNoiLoan(960,350,190,{k:1,tua:.5,look:[.3*sin(s.t*2),.1],cuoi:1,open:.2});g.restore()}if(s.t>c+.4){g.save();fade(.2*(.5+.5*sin(s.t*8)));g.fillStyle='#ff4b3e';g.fillRect(150,60,1700,560);g.restore()}});
  for(let i=0;i<3;i++)poly([[400+i*90,88],[460+i*90,88],[300+i*90,592],[240+i*90,592]],'#ffffff18');
  // bảng điều khiển
  g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,700);g.quadraticCurveTo(960,540,2020,700);g.lineTo(2020,1200);g.closePath();fill(mix('#175c74','#5c1548',h));g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,726);g.quadraticCurveTo(960,566,2020,726);g.lineTo(2020,1200);g.closePath();fill(mix('#1f7d92','#7d2258',h));
  for(let i=0;i<13;i++)dot(330+i*105,672-24*sin(i/12*PI)-14,13,(h>.9?sin(s.t*10+i)>0:rand(i+floor(s.t*2))<.6)?mix('#8dffb0','#ff5a4d',h):'#0b3d52');
  // cần phanh
  const nut=(x,l,o)=>{box(x-190,980,380,72,'#0b2f42',12);text(x,1016,l,42,{c:o?'#ffb08f':'#eafcff'})};
  const ka=clamp((s.t-a)/.5);at(420,930);box(-150,-30,300,60,'#0b3d52',30);line(0,0,-20,-90,'#cfe3ee',30);if(ka<=0){line(-20,-90,-50,-220,'#cfe3ee',30);dot(-52,-232,50,'#ff6b57');dot(-64,-246,16,'#ffc3b0')}else{poly([[-42,-86],[-28,-112],[-14,-92],[0,-108],[6,-80]],'#cfe3ee');at(-50-ka*150,-220-sin(ka*PI)*170+ka*330,-ka*3.6);line(0,60,0,-20,'#cfe3ee',30);dot(0,-40,50,'#ff6b57');done();burst(-20,-90,s.t-a,{r:190,c:['#ffd24a','#fff'],n:18})}done();nut(420,'PHANH',ka>0);
  // chân ga: kim đồng hồ vọt
  const kb=outBack(clamp((s.t-b)/.4));at(960,860);dot(0,0,152,'#0b3d52');dot(0,0,134,'#f4fbff');for(let i=0;i<9;i++){const w=PI*.8+i*PI*1.4/8;line(cos(w)*104,sin(w)*104,cos(w)*126,sin(w)*126,i>5?'#ff5a4d':'#0b3d52',9)}const kim=PI*.8+PI*1.4*(.22+.74*kb+.02*sin(s.t*30)*kb);line(0,0,cos(kim)*98,sin(kim)*98,'#e8263c',12);dot(0,0,18,'#0b3d52');if(kb>.5)for(let i=0;i<4;i++)curve(-180-i*22,-60-i*10,-200-i*26,0,-180-i*22,60+i*10,'#ffd24a',8);done();nut(960,'GA',kb>.1);
  const kc=clamp((s.t-c)/.7);at(1500,930);box(-150,-36,300,70,'#0b3d52',30);poly([[-120,-36],[120,-36],[90,-76],[-90,-76]],'#ffd24a');for(let i=0;i<4;i++)poly([[-96+i*54,-38],[-72+i*54,-38],[-62+i*50,-74],[-84+i*50,-74]],'#23203a');if(kc<=0){box(-62,-104,124,32,'#a11d3c',8);oval(0,-106,62,30,'#ff3b4e');oval(-10,-114,34,11,'#ff98a0')}else{const e=elastic(clamp(kc*1.1)),y=-110-112*e;g.beginPath();g.moveTo(0,-76);for(let i=1;i<=12;i++)g.lineTo((i%2?26:-26),-76+(y+76)*i/12);pen('#cfd8e4',9);at(0,y,.28*sin(s.t*9)*exp(-max(0,s.t-c)*.8));box(-62,2,124,32,'#a11d3c',8);oval(0,0,62,30,'#ff3b4e');oval(-10,-8,34,11,'#ff98a0');done()}done();nut(1500,'TỰ HỦY',kc>0);
  if(al>0){g.save();fade(al*.13);g.fillStyle='#ff2b3c';g.fillRect(-100,-100,W+200,H+200);g.restore()}done()},
'noi-loan'(s){
  const t0=s.at('Nó chia mãi'),l=s.on('lấn chỗ',1.4,.2),mm=s.on('mạch máu',1.4,.3,inOut),kh=s.at('Ung thư không phải'),nh=s.on('người nhà',.7,.2),n=clamp((s.t-t0-.15)/2.6)*3,z=lerp(1.25,.94,smooth(s.t/4))+.22*nh;
  bg('#ffc07a','#ff9f7a','#f0708a');camera(960,560,z);
  for(let r=-3;r<=3;r++)for(let q=-4;q<=4;q++){const x=960+q*270+(r&1?135:0),y=560+r*232,d=hypot(x-960,y-560),A=atan2(y-560,x-960);if(d<130)continue;const R=lerp(130,440,clamp(n/3)*.8+l*.2),pushed=max(d,R+130+(d-240)*.42),ep=clamp((R+260-d)/300);tbHien(960+cos(A)*pushed,560+sin(A)*pushed*.92,126,{seed:r*7+q+60,k:(r+q)&1?'vang':'hong',look:[-cos(A),-sin(A)],mood:ep,smile:.6-1.3*ep,open:ep*.35,mat:pushed<980,sx:1-.12*ep*abs(cos(A)),sy:1-.12*ep*abs(sin(A))})}
  // mạch máu bò tới
  if(mm>0)for(const[x0,y0,x1,y1,sd]of[[-400,900,700,650,1],[2300,260,1210,480,2],[1500,1500,1080,800,3]]){const p=bez([x0,y0],[lerp(x0,x1,.35),y0-160],[lerp(x0,x1,.6),y1+170],[x1,y1],40).slice(0,max(3,floor(41*mm)));ong(p,96,44,'#e8344f',{sh:'#9c1a3c',dx:-6,dy:-10});for(let i=0;i<9;i++){const j=floor(frac(i/9+s.t*.16)*p.length),w=p[j];oval(w[0],w[1],17,11,'#ff98a0',i)}const e=p[p.length-1];for(let i=-1;i<2;i++)ong(bez(e,[e[0]+(960-e[0])*.2,e[1]+i*30],[e[0]+(960-e[0])*.3,e[1]+i*46],[e[0]+(960-e[0])*.42*mm,e[1]+i*62],8),32,12,'#e8344f')}
  // chia đôi 1→2→4→8
  const V=[[0,0],[1,0],[0,1],[1,1],[.5,1.8],[.5,-.9],[-.7,.5],[1.8,.4]],g1=floor(n),f=smooth(frac(n)*1.4),cnt=pow(2,min(3,g1)),pos=(i,lv)=>lv<=0?[0,0]:[(V[i][0]-.5)*250*(lv>1||i<2?1:0)*(lv===1?.8:1),(V[i][1]-.45)*230*(lv>1?1:0)];
  if(n>=3){for(let i=0;i<8;i++){const p=pos(i,3);keNoiLoan(960+p[0],560+p[1],140*(1-.2*nh*(i!==0)),{seed:i+2,tua:.55,look:[.5*sin(s.t*1.3+i),.2],cuoi:.6+.4*rand(i),open:.3*rand(i+3),k:1})}}
  else for(let i=0;i<cnt;i++){const p=pos(i,g1),c=[[i,p],[i+cnt,p]];for(const[j,pp]of c){const e=pos(j,g1+1),m=n<=0?0:f,X=lerp(pp[0],e[0],m),Y=lerp(pp[1],e[1],m);if(j>=cnt&&m<=0)continue;keNoiLoan(960+X,560+Y,lerp(168,140,g1/3)*(1+.12*sin(m*PI)),{seed:j+2,tua:.5,look:[.3,.1],open:.4*sin(m*PI),sx:1+.14*sin(m*PI)})}}
  shock(960,560,s.hit('Nó chia mãi')-.1,{r:700,c:'#fff0c0'});
  // "người nhà làm phản": lộ lại màu lam của chính cơ thể trong khối đỏ
  if(nh>0){const k=nh*(.86+.14*sin(s.t*5));g.save();fade(nh);dot(960,560,262,'#7a1450');done();const kp=smooth((s.t-s.at('làm phản')+.1)/.35);if(kp<=0)tbHien(960,560,232*nh,{k:'lam',seed:2,smile:.8});else keNoiLoan(960,560,236*(1+.1*sin(clamp(kp)*PI)),{k:kp,tua:.5,seed:2,look:[0,.2],cuoi:.8})}
  done();vignette(.3,'#7a1450')}
});

// ==== src/30-phep-tinh.js
// ===== CHƯƠNG 3–4: PHÉP TÍNH SỤP, LOẠI DẦN LỜI GIẢI
function veSo(x,y,r,s=1,c='#ffd24a'){at(x,y,r,s);box(-46,-26,92,52,c,5);box(-46,-26,18,52,dark(c,.2),4);dot(8,-4,11,SH.d);box(-8,14,40,6,dark(c,.35),3);done()}
function xeTai(x,y,s,i,t=T){at(x,y+2*abs(sin(t*11+i)),0,s);softShadow(-20,8,240,18,.3);const c=['#ff6b57','#2fb7a8','#8f6cf0','#ff9f43'][i%4];for(let k=0;k<38;k++){const u=rand(k+i*50),h=rand(k*3+i);veSo(-226+u*290,-196-h*(120-90*abs(u-.5)*2),(rand(k*7)-.5)*2.2,.62,['#ffd24a','#fff3d6','#ffb08f'][k%3])}
  box(-250,-190,330,130,dark(c,.12),8);for(let k=0;k<6;k++)box(-240+k*54,-180,34,110,c,4);box(-250,-66,470,30,'#33304f',6);khoi('M92-60V-170Q94-186 112-186H176Q194-184 202-160L222-110V-60Z',c,{dx:-6,dy:-8});path('M120-164H170Q180-162 186-146L196-116H120Z','#c9f4ff');box(206,-86,20,18,'#fff2a8',5);for(const w of[-190,-110,160]){dot(w,-32,34,'#23203a');at(w,-32,t*9);dot(0,0,17,'#cfd6e4');box(-3,-16,6,32,'#7b86a0');done()}done()}
function nonLa(x,y,s,r=0){at(x,y,r,s);path('M-110 30Q-50-20 0-74Q50-20 110 30Q0 62-110 30Z','#f2dca0');path('M0-74Q50-20 110 30Q60 46 20 48Q24-20 0-74Z','#d9b96a');for(let i=1;i<4;i++)curve(-110+i*26,30-i*22,0,58-i*26,110-i*26,30-i*22,'#c9a552',3);done()}
// đầu thú ló khỏi ngăn kéo
function dauThu(k,x,y,s,o={}){at(x,y,.06*sin(T*3+k),s);const C=[['#f2a53a','#a8501f'],['#8a6a55','#5f4538'],['#f4efe6','#ffb0b8'],['#a9764a','#f0c79a'],['#9aa7b8','#6d7a8d'],['#ff9f43','#7a3a1a'],['#6fae58','#3f7a3a'],['#e9b0a6','#c97f7a']][k%8];
  if(k%8===0){for(let i=0;i<12;i++)dot(cos(i/12*TAU)*58,sin(i/12*TAU)*58,28,C[1]);dot(0,0,58,C[0])}
  else if(k%8===2){for(const d of[-1,1]){oval(d*24,-84,17,52,C[0],d*.12);oval(d*24,-84,8,38,C[1],d*.12)}dot(0,0,54,C[0])}
  else if(k%8===6){dot(-28,-44,24,C[0]);dot(28,-44,24,C[0]);oval(0,0,66,50,C[0])}
  else{for(const d of[-1,1]){dot(d*46,-40,24,C[1]);dot(d*46,-40,14,mix(C[0],'#ffffff',.3))}dot(0,0,58,C[0]);if(k%8===3)oval(0,10,44,38,C[1]);if(k%8===5)for(const d of[-1,1])for(let i=0;i<3;i++)line(d*56,-10+i*16,d*36,-8+i*14,C[1],7)}
  oval(0,22,26,19,lite(C[0],.5));oval(0,12,11,8,'#3a2230');eyes(0,-12,13,{gap:3.2,look:o.look||[.2,.2],shut:blink(T,k)});curve(-12,28,0,38,12,28,'#3a2230',4);done()}
// bảng chứng cứ lớn. o: {day:[p0,p1,p2], khan:[0..1 khăn rơi], gach:[giây đã qua], goc:0..1}
const TRIO=[[830,350],[1230,300],[1625,380]];
function bangChung(o={}){const {day=[0,0,0],khan=[0,0,0],gach=[-1,-1,-1],goc=0,hoi=[1,1,1]}=o;
  stamp('bang',0,0,W,H,()=>{g.fillStyle=vgrad(0,H,PT.tuong2,PT.tuong,'#46602f');g.fillRect(0,0,W,H);for(let i=0;i<24;i++)box(i*84,0,42,H,'#ffffff0c');box(96,52,1728,880,'#1c1408',18);box(84,36,1752,884,PT.go,18);box(84,36,1752,14,'#b57a3e',8);box(116,68,1688,820,'#dba45e');for(let i=0;i<900;i++)dot(120+rand(i)*1680,72+rand(i*3.7)*812,1.5+2.4*rand(i*5),i%3?'#c48a44':'#ecc184');box(116,68,1688,16,'#00000022')});
  // giấy ghi chú phụ
  for(const[x,y,w,h,r,c]of[[600,720,210,150,.05,'#fff3b0'],[1010,730,230,140,-.06,'#c9f0e4'],[1440,735,200,150,.04,'#ffd9c9']]){at(x,y,r);box(-w/2+5,-h/2+8,w,h,'#00000026',3);box(-w/2,-h/2,w,h,c,3);for(let i=0;i<4;i++)box(-w/2+20,-h/2+30+i*26,(w-40)*[.9,.6,.8,.4][i],8,'#8a7a5a99',4);ghim(0,-h/2+8,'#2fb7a8');done()}
  const pos=i=>i===2?[lerp(TRIO[2][0],1660,goc),lerp(TRIO[2][1],690,goc)]:TRIO[i];
  anh(350,400,430,380,-.05,()=>{g.fillStyle=vgrad(-170,170,'#0f6fba','#6fdfe8');g.fillRect(-250,-200,500,420);caVoi(0,-10,.4,{lod:1})},{gc:'#e8263c'});
  for(let i=0;i<3;i++){const[x,y]=pos(i);anh(x,y,330,350,[.04,-.05,.06][i],[()=>{g.fillStyle='#8fe3c9';g.fillRect(-200,-200,400,400);tbHien(0,0,104,{seed:3,k:'lam'})},()=>{g.fillStyle='#ffd98a';g.fillRect(-200,-200,400,400);box(-200,40,400,200,'#3fa9c9');at(0,66,.04*sin(T*2),1.0);path('M-110-20H110Q80 40 0 40Q-80 40-110-20Z','#8a5a2b');tbHien(0,-50,52,{k:'ngoc',shut:1,mood:0});done()},()=>{g.fillStyle=vgrad(-170,170,'#0c4a9a','#0a2f73');g.fillRect(-200,-200,400,400);at(0,-20,0,.62);thoLan(0,0,1);done()}][i],{});
    const k=khan[i];if(k<1){at(x,y+k*k*700,[.04,-.05,.06][i]+k*.7);khoi('M-176-172Q-90-160 0-172Q90-160 176-172C186-60 170 60 182 176Q120 150 70 178Q10 150-50 180Q-120 152-182 176C-168 60-186-60-176-172Z',['#2a8f9c','#23788f','#1d6380'][i],{dx:-8,dy:-10});for(let q=-1;q<2;q++)curve(q*70,-150,q*70+18,0,q*70-6,150,'#0b3d5266',8);if(hoi[i]>.02){at(0,0,0,hoi[i]);text(0,44,'?',150,{c:'#ffe0b0',w:900,qa:k<=0&&hoi[i]>.9});done()}done()}
    if(day[i]>0){chiDo(350,228,x,y-172,day[i],{sag:[40,16,26][i]*(1-goc*(i===2?.6:0))});if(day[i]>=1)ghim(x,y-172)}
    dauLoai(x,y-10,gach[i],.92,-.22,!o.nen)}
  ghim(350,228)}
function thoLan(x,y,s,o={}){const {t=T,dir=1,den=1,tay}=o;at(x,y,.06*sin(t*1.5),s*dir,s);const q=.3*sin(t*5);for(const d of[-1,1]){limb(d*16,64,d*26+20*sin(t*5+d),150,50,50,d,'#23366b',26);oval(d*26+20*sin(t*5+d),160,34,12,'#ffd24a',.3)}khoi('M-54-20C-60-60 60-60 54-20C62 40 50 82 0 82C-50 82-62 40-54-20Z','#ff9f43',{dx:-5,dy:-8,rim:4});box(-52,20,104,16,'#23366b');box(-86,-30,36,96,'#ffd24a',16);const h=tay||[96,10+8*sin(t*3)];limb(40,-14,h[0],h[1],42,42,-1,'#ff9f43',24);dot(h[0],h[1],14,'#23366b');
  dot(0,-78,62,'#cfd6e4');dot(0,-78,50,'#1b2b5c');clip(()=>g.arc(0,-78,50,0,TAU),()=>{dot(4,-70,40,'#ffcf9f');eyes(10,-78,8,{gap:4,look:[.6,0]});mouth(10,-58,16,{smile:.3});path('M-50-120H60V-96Q0-110-50-84Z','#2a1746')});path('M-34-110Q-20-124 0-124','#ffffff',7);if(den){dot(46,-126,15,'#fff2a8')}done()}
const xeMay=(x,y,s,c,i,rider)=>{at(x,y+3*abs(sin(T*16+i)),-.05+.02*sin(T*9+i),s);softShadow(0,12,150,16,.35);for(const w of[-92,96]){dot(w,-34,46,'#23203a');dot(w,-34,30,'#8a93ad');at(w,-34,T*16);for(let q=0;q<4;q++)line(0,0,cos(q*PI/2)*28,sin(q*PI/2)*28,'#4a5270',5);done()}khoi('M-140-96C-130-128-60-130-24-108C0-80 20-70 46-84L70-150L96-160L110-100C120-70 100-46 70-44H-60C-100-44-140-60-140-96Z',c,{dx:-6,dy:-9,rim:5});path('M-134-116C-120-144-50-142-22-116C-40-104-110-102-134-116Z','#33304f');line(76,-150,98,-198,'#33304f',11);line(98,-198,66,-206,'#33304f',10);dot(112,-132,15,'#fff2a8');glow(150,-130,70,'#fff2a8',.7);if(rider)rider();done()};
KZ.enter({'nguoi-cao':{type:'wipe',dir:'right',len:.55},'chuot-va-nguoi':{type:'cut'},'kho-ho-so':{type:'push',dir:'up',len:.55},'loi-giai-mot':{type:'zoom',x:830,y:350,len:.75},'loi-giai-hai':{type:'flash',len:.4,c:'#fff3d6'},'loi-giai-ba':{type:'wipe',dir:'up',len:.6},'loai-hai':{type:'iris',x:1330,y:700,len:.6}});
KZ.film({
've-so-xui'(s){
  const pan=smooth((s.t-s.at('Cá voi')+.75)/1.0),X=pan*1920;bg('#ff9f6b','#ffd07a','#fff0b8');rays(960,900,{n:22,a:.2,r:2000,c:'#fff7d0'});
  for(let i=0;i<4;i++)cloud(200+i*560-X*.15,150+60*(i%2),1,'#fff6e0');for(let j=0;j<9;j++){const x=-100+j*470-X*.45;box(x,430-60*(j%3),330,700,['#e8747a','#f29a5c','#c9608a'][j%3],10);for(let r=0;r<6;r++)for(let q=0;q<4;q++)if(rand(j*9+r*4+q)<.75)box(x+34+q*72,470-60*(j%3)+r*70,42,46,'#ffe9b0',5)}
  g.save();g.translate(-X,0);
  for(let i=0;i<24;i++){const x=i*170;curve(x,90,x+85,150,x+170,90,'#8f4358',4);poly([[x+50,122],[x+110,122],[x+80,186]],['#2fb7a8','#ff6b57','#8f6cf0'][i%3])}
  box(-100,900,4200,300,'#7a4a78');box(-100,900,4200,18,'#a9689c');for(let i=0;i<30;i++)box(-60+i*150,1000,84,12,'#ffd98a',5);
  // lồng quay
  const ca=s.t*1.5;at(560,540);line(-250,360,-120,40,'#6b4320',30);line(250,360,120,40,'#6b4320',30);line(-120,40,-280,360,'#8a5a2b',18);box(-320,346,640,32,'#6b4320',10);dot(0,0,304,'#c98613');dot(0,0,284,'#5b2a6e');clip(()=>g.arc(0,0,284,0,TAU),()=>{for(let i=0;i<30;i++){const a=ca+i*2.4,r=80+170*sqrt(rand(i+2)),bx=cos(a*.6+i)*r*.95,by=120-abs(sin(a+i))*230*rand(i*3+1)+60*rand(i);tbHien(bx,by,46,{seed:i+2,k:['lam','ngoc','vang','hong'][i%4],mat:1})}keNoiLoan(90*cos(s.t*1.1),40+120*sin(s.t*1.6),50,{tua:.4})});ring(0,0,294,'#ffd24a',14);for(let i=0;i<8;i++){const a=ca*.6+i*PI/4;line(cos(a)*284,sin(a)*284,cos(a)*60,sin(a)*60,'#ffd24a66',7)}shine(0,0,290,.5);const hx=cos(ca*2)*70,hy=sin(ca*2)*70;line(0,0,hx,hy,'#ffd24a',18);dot(hx,hy,24,SH.c);done();
  // bạn cầm một xấp
  const bk=s.on('Bạn cầm',.5,.2,outBack);folk(0,1220,960,2.3,{look:[-.4,-.1+.6*bk],smile:.7,mood:.3*bk,rh:[60,-60],lh:[34,-60],bun:false});if(bk>0){for(let i=0;i<7;i++)veSo(1220+88+i*7,960-92*2.3-110+80*(1-bk)-0,-.55+i*.17,1.5*bk)}
  // cá voi kéo xe tải
  const go=s.t-s.at('Cá voi'),wx=3080+max(0,go)*40,wy=420+16*sin(s.t*2);for(let i=0;i<3;i++)xeTai(3240-i*540+max(0,go)*40,900,1.18,i);
  const P=caVoi(wx,wy,1.35,{amp:.7,sp:.5,look:[-.5,.7],smile:.9});const m=P(.14,-1);nonLa(m[0]-110,m[1]-6,1.5,.08);chiDo(...P(.9,.9),3240+250+max(0,go)*40,770,1,{sag:60,w:11,c:'#e3b06a'});
  g.restore();for(let i=0;i<16;i++){const k=frac(rand(i)+s.t*.22);if(pan>.2)veSo(rand(i*3)*W+60*sin(s.t*2+i),-60+k*1200,s.t*2+i,.8*pan,i%2?'#ffd24a':'#ffb08f')}},
'nguoi-cao'(s){
  const cat=s.at('cứ cao thêm')-.12,C=[{top:'#ff6b57',leg:'#33407a',hair:'#3a1c4a'},{top:'#ffb13d',leg:'#5a2f7a',hair:'#1c123b'},{top:'#8f6cf0',leg:'#25407f',hair:'#7a2d4d'},{top:'#ff8fa0',leg:'#33407a',hair:'#24123f'},{top:'#3a8fe0',leg:'#4a2670',hair:'#5a2a1a'}];
  if(s.t<cat){const dg=s.at('hơn một triệu'),lui=smooth((s.t-dg+.7)/1.8);bg('#2fb7a8','#8fe3c9','#d8f7e0');camera(960,lerp(560,540,lui),lerp(1.06,.8,lui));
    for(let i=-2;i<7;i++){box(120+i*450,90,330,360,'#f3fff6',16);box(136+i*450,106,298,328,'#a8ecf2');cloud(230+i*450+20*sin(s.t*.4+i),250,.7,'#fff');box(278+i*450,90,14,360,'#f3fff6')}
    box(-900,520,W+1800,14,'#ffffff66');for(let i=0;i<13;i++)box(30,300+i*46,i%2?46:80,7,'#0f6f6a');box(-900,900,W+1800,700,'#f7c873');box(-900,900,W+1800,20,'#ffe0a0');
    for(let i=0;i<5;i++){const sc=1.72+.17*i;folk([2,1,2,3,4][i],420+i*300,944,sc,{bun:i%2===0,c:C[i],look:[.6*sin(s.t*.9+i),-.1+.6*lui],smile:.85})}
    // đám đông tràn vào phía trước
    for(let j=0;j<7;j++)for(let i=0;i<34;i++){const k=outBack((s.t-dg+.5-rand(i+j*30)*.7-j*.06)/.45);if(k>0)nguoiTi(-330+i*78+(j%2)*39,990+j*58+(1-k)*300+5*sin(s.t*4+i*2+j),3.5,i*5+j*7+(i%4),{gio:rand(i*3+j)<.18})}
    done();return}
  // cận cảnh: hai người lệch nhau 10 cm, hai chồng gạch nguy cơ 25 và 29 viên (25 × 1,16)
  const u=s.t-cat,do1=outCubic((u-.25)/.6),pc=s.at('nguy cơ'),pt=s.at('mười sáu phần trăm'),ba=s.at('không phải bản án'),nho=s.at('Mức tăng');
  camera(lerp(1010,960,smooth(u/3)),540,lerp(1.1,1,smooth(u/3)));bg('#5b3fb0','#8f6cf0','#ffb08f');for(let i=0;i<16;i++)box(-60+i*130,-60,60,900,'#ffffff0c');
  box(60,40,900,900,'#fff1d0',12);for(let i=0;i<19;i++)box(60,90+i*46,i%5?60:120,7,'#c9508a');for(let i=0;i<19;i++)box(i%5?900:840,90+i*46,i%5?60:120,7,'#c9508a');box(-60,930,W+120,260,'#3d2a80');box(-60,930,W+120,20,'#7a5bd8');
  const s1=2.35,s2=s1*1.1,y1=1010-330*s1,y2=1010-330*s2,vay=u>nho-cat;const nem=clamp((s.t-ba-.35)/1.1);
  folk(0,292,1010,s1,{bun:false,c:C[0],look:[.7,-.35],smile:.8,rh:vay?[72,-150+16*sin(s.t*9)]:undefined});folk(4,724,1010,s2,{bun:false,c:C[4],dir:vay?1:-1,look:vay?[.7,-.2]:[.6,.3],smile:.8,rh:vay?[lerp(80,96,nem),lerp(-120,-60-60*sin(nem*PI),nem)]:undefined});
  if(do1>0){box(130,y1-10,410*do1,9,'#c9508a',4);box(486,y2-10,400*do1,9,'#c9508a',4);if(do1>.9){arrow(512,y1-4,512,y2+2,SH.d,11,smooth((u-.8)/.4))}}tag(512,y2-62,'+10 CM',{p:s.on('mười xen ti mét',.4),size:64,b:'#c9508a'});
  // hai chồng gạch
  const gach=(x,n,p)=>{for(let i=0;i<n;i++){const k=outBack((p-i*.022)/.25);if(k<=0)continue;const q=i%5,r=floor(i/5),them=i>=25;box(x+q*64,868-r*62-(1-k)*300,58,56,them?SH.c:'#ffd24a',8);box(x+q*64+6,874-r*62-(1-k)*300,30,8,'#ffffff88',4)}};
  box(1010,300,870,632,'#ffffff1c',14);for(let i=1;i<10;i++)line(1030,930-i*62,1860,930-i*62,'#ffffff2a',3);{gach(1080,25,9);gach(1510,s.t>pt-.1?29:25,s.t<pt-.1?9:s.t-pt+.75);box(1060,926,350,18,'#fff1d0',6);box(1490,926,350,18,'#fff1d0',6)}
  tag(1670,440,'+16%',{p:s.on('mười sáu phần trăm',.45),size:84,b:SH.d});
  // tờ "bản án" rơi xuống, người cao bắt lấy, gấp máy bay ném đi
  const ro=smooth((s.t-nho)/.8);if(ro>0&&nem<1){const X=lerp(1130,724+96*s2,ro)+nem*1500,Y=lerp(-200,1010-(92+100)*s2+40,ro)-sin(nem*2.4)*300;at(X,Y,nem>0?-.15:.25*sin(s.t*4)*(1-ro),1);if(nem<=0){box(-70,-90,140,180,'#fffaf0',6);for(let i=0;i<4;i++)box(-48,-56+i*30,[96,70,90,50][i],8,'#b9a9d8',4);dot(34,62,17,SH.d)}else{path('M110 0L-90-52L-46 0L-90 40Z','#fffaf0');path('M110 0L-46 0L-90 40Z','#cfc2ea')}done()}
  leafy(-10,1130,1.0,.5,{a:'#2a1a66',b:'#5b3fb0'});leafy(1930,1130,1.0,-.5,{a:'#2a1a66',b:'#5b3fb0'});done()},
'chuot-va-nguoi'(s){
  const a=s.at('gấp cả nghìn lần'),n=1000*smooth((s.t-a+.5)/1.7),b=s.at('sống lâu'),nn=clamp((s.t-b+.1)/1.6)*30,sap=s.on('hỏng bét',.4);
  bg('#ffcf3d','#ffe07a');poly([[900,-20],[W+20,-20],[W+20,H+20],[700,H+20]],'#19a7c4');poly([[884,-20],[900,-20],[700,H+20],[684,H+20]],'#fff');for(let i=0;i<24;i++)dot(60+rand(i)*680,80+rand(i*3)*700,8+16*rand(i*7),'#ffffff40');
  // đúng 1.000 lọ tế bào bên người, 1 lọ bên chuột
  const lo=(x,y,r)=>{box(x-r*.72,y-r*.8,r*1.44,r*1.8,'#eafcff',r*.3);dot(x,y+r*.16,r*.58,'#3a8fe0');dot(x-r*.06,y+r*.12,r*.24,'#2a5fc4');box(x-r*.5,y-r*1.06,r,r*.32,'#ff6b57',r*.1)};
  for(let i=0;i<floor(n);i++){const c=i%40,r=floor(i/40),x=1880-c*24.6,y=844-r*29.5;const ed=900-(y+20)/1100*200;if(x<ed+30){continue}lo(x,y,11.5)}
  box(-20,880,W+60,220,'#e39a2c');poly([[721,880],[W+20,880],[W+20,H+20],[684,H+20]],'#0f7f9c');
  const nhay=abs(sin(s.t*5))*18*sap*(s.t<a);chuot(330,900-nhay,2.15,{look:[.8,-.3-.3*smooth((s.t-a)/1)],mood:smooth((s.t-a)/.6),open:s.t>a+.3&&s.t<b?.7:0,lh:[40,-70],rh:[78,-84]});at(330+58*2.15,900-nhay-84*2.15);lo(4,-10,62);done();
  folk(1,1240,930,2.15,{dir:-1,look:[.6,.1],smile:.7,rh:[62,-70],lh:[-60,-20]});
  // nến tuổi: 1 và 30
  const kc=s.on('sống lâu',.5,.3,outBack);if(kc>0){const nen=(x,y,h,i,on)=>{box(x-6,y-h,12,h,i%2?'#ff6b57':'#fff',4);if(on)flame(x,y-h,.17,{seed:i})};at(560,1000,0,kc);nen(0,-50,60,0,1);khoi('M-60-54H60V20Q0 34-60 20Z','#ff8fa0',{dx:-4,dy:-6});path('M-64-58H64V-34Q48-14 34-34Q18-10 0-34Q-18-10-34-34Q-48-14-64-34Z','#fff6e6');done();
    at(1330,1010,0,kc);for(let i=0;i<30;i++)nen(-480+i*33,-60,62,i,nn>i);khoi('M-510-64H510V34Q0 50-510 34Z','#ff8fa0',{dx:-4,dy:-8});g.beginPath();g.moveTo(-514,-68);g.lineTo(514,-68);g.lineTo(514,-40);for(let i=0;i<16;i++)g.quadraticCurveTo(514-(i+.5)*64.25,-6,514-(i+1)*64.25,-40);g.closePath();fill('#fff6e6');done()}
  tag(1390,96,'× 1.000 TẾ BÀO',{p:s.on('gấp cả nghìn lần',.45),size:70,b:'#0b4f6e'});const eq=s.t-s.at('hỏng bét');for(const d of[-1,1])if(eq<1.2){at(800+(eq>0?d*eq*130:0),300+(eq>0?eq*eq*900:0),eq>0?d*eq*1.6:0,outBack(s.t/.5));clip(()=>g.rect(d<0?-130:0,-130,130,260),()=>{dot(5,8,104,'#00000030');dot(0,0,104,'#fff');dot(0,0,88,'#7a2338');box(-48,-30,96,20,'#fff',6);box(-48,10,96,20,'#fff',6)});done()}burst(800,300,eq,{r:260,c:['#fff','#7a2338','#ffd24a']})},
'khong-hon-may'(s){                              // phòng lấy lời khai
  const a=s.at('gấp bội'),b=s.at('chẳng chênh'),up=outCubic((s.t-a+.5)/.5),dn=outBack((s.t-b+.1)/.6),h=lerp(150,1500,up)*(1-clamp((s.t-b+.1)/.35))+190*clamp((s.t-b+.1)/.35)*(dn>0?lerp(.85,1,dn):1),[jx,jy]=shake(12*exp(-max(0,s.t-a)*3)*(s.t>a-.35));
  camera(960+jx,540+jy,1.02);bg('#e0a93a','#c98a24');stamp('gach',-60,-60,W+120,820,()=>{g.fillStyle=vgrad(0,820,'#6f8a45','#8ea65a');g.fillRect(0,0,W+120,820);for(let r=0;r<11;r++)for(let q=0;q<17;q++)box(q*128-(r%2?64:0),r*76,120,68,(q+r*3)%5?'#ffffff10':'#00000014',4)});box(-60,756,W+120,20,'#4d5a2c');
  // bảng biểu đồ trên tường
  const s0=s.on('Đáng lẽ',.5,.1);box(1010,150,700,560,PT.go2,10);box(1026,166,668,528,'#fff6dd');for(let i=0;i<5;i++)line(1050,250+i*92,1670,250+i*92,'#e6d8ae',4);
  const cot=(x,hh,c)=>{box(x-85,610-hh,170,hh,c,8);box(x-85,610-hh,46,hh,lite(c,.25),8)};cot(1200,170*s0,'#c98a5a');if(h>560){for(let i=0;i<9;i++){const w=s.t-a+.3,aa=-PI*(.15+.7*i/8);if(w>0&&w<1.2)at(1520+cos(aa)*w*520,60+sin(aa)*w*260+w*w*520,w*7+i,1),poly([[-26,-16],[22,-20],[28,14],[-18,20]],'#8ea65a'),done()}poly([[1390,-60],[1650,-60],[1624,40],[1580,22],[1540,56],[1490,24],[1440,48],[1404,14]],'#2b351a')}cot(1520,h*s0,SH.c);line(1046,610,1674,610,'#4a2f1a',8);text(1200,652,'CHUỘT',42,{c:'#4a2412'});text(1520,652,'NGƯỜI',42,{c:'#4a2412'});
  if(s.t>b){const k=s.t-b;for(let i=0;i<3;i++){const q=clamp((k-.1*i)/.8);if(q>0&&q<1){g.save();fade(1-q);curve(1400-q*60,460-q*120+i*40,1380-q*90,430-q*120+i*40,1410-q*110,400-q*120+i*40,'#ff98a0',9);g.restore()}}}
  // đèn treo đung đưa
  const w=.16*sin(s.t*1.8);at(520,-110,w);line(0,0,0,260,'#2b351a',8);g.save();fade(.42);poly([[-90,300],[90,300],[420,1000],[-420,1000]],vgrad(300,1000,'#fff3b0',alpha('#fff3b0',0)));g.restore();path('M-110 300Q-90 220 0 220Q90 220 110 300Z','#2f8f5f');oval(0,302,60,15,'#fffbe0');done();
  const nv=s.on('ngơ ngác',.4,.3);chuot(520,930,2.2,{look:[lerp(.9*(h>600?1:.5),0,nv),h>600?-.9:-.1],mood:h>600||nv>0?1:0,lh:[lerp(-6,-66,nv),lerp(-70,-116,nv)],rh:[lerp(50,96,nv),lerp(-70,-116,nv)],open:h>600&&s.t<b?.8:0,smile:.2});
  box(-60,850,W+120,320,'#7a4c22');box(-60,850,W+120,26,'#a96d35');at(860,846);box(-46,-14,92,16,'#33304f',5);line(0,-14,0,-90,'#33304f',9);line(0,-90,-22,-112,'#33304f',9);dot(-28,-120,20,'#8a93ad');done();at(230,842);path('M-34-60H34L28 6H-28Z','#c9f4ff99');box(-28,-34,56,38,'#6fc6e8aa',4);done();done();vignette(.3,'#1a2410')},
'kho-ho-so'(s){
  const mo=s.at('mở hồ sơ'),bd=s.on('Tỉ lệ chết',1,.5,inOut),z=lerp(1.35,1,smooth(s.t/2.4));bg('#0f4f5c','#17808a');
  camera(960+bd*0,lerp(640,540,smooth(s.t/2.4)),z);const CW=214,CH=190;for(let r=-1;r<6;r++)for(let q=-1;q<10;q++){const id=r*10+q+20,x=q*CW+10,y=r*CH-20,t0=mo-1.7+.09*abs(q-4)+.12*abs(r-2)+.3*rand(id),op=(rand(id*3)<.62)?outBack((s.t-t0)/.45)*(1-bd*.0):0;
    box(x,y,CW-10,CH-12,'#0c3f4a',8);const c=['#1f9d9c','#249fae','#2fb29a'][id%3<0?0:id%3];if(op>0){box(x+6,y+8,CW-22,CH-30,'#062a33',6);dauThu(abs(id*7)%8,x+CW/2-4,y+CH*.62-op*92,.95*min(1,op),{look:[(960-x)/960*.7,bd>0?-.2:.3]})}const dy=op*46;khoi(P(`M${x+4} ${y+6+dy}h${CW-18}v${CH-24}h-${CW-18}Z`),c,{dx:-4,dy:-6});box(x+CW/2-50,y+36+dy,92,40,'#fff6dd',4);box(x+CW/2-38,y+50+dy,66,9,'#c9b88a',4);box(x+CW/2-34,y+104+dy,60,16,'#0c3f4a',8)}
  // thang trượt + Đom không cần; tủ thang
  const lx=lerp(-200,300,smooth(s.t/2))+40*sin(s.t*.6);for(const d of[0,120])line(lx+d,-60,lx+d-40,1150,'#e0a020',16);for(let i=0;i<11;i++)line(lx-3-i*4,30+i*100,lx+117-i*4,30+i*100,'#ffd24a',12);done();
  tag(1480,120,'> 110.000 CON',{p:s.on('một trăm mười nghìn',.5)*(1-s.on('Tỉ lệ chết',.3,.7)),size:72,b:SH.d});
  // cuộn giấy biểu đồ
  if(bd>0){const h=760*bd;box(330,130,1280,h,'#00000040',4);box(310,110,1280,h,'#fff6dd',4);box(280,84,1340,44,PT.go2,20);box(280,96+h,1340,40,PT.go,20);clip(()=>g.rect(310,110,1280,h),()=>{line(420,760,1520,760,'#0c3f4a',8);line(420,760,420,220,'#0c3f4a',8);chuot(500,856,.36,{t:T});voi(1420,852,.2,{});arrow(610,814,1270,814,'#0c3f4a',7,s.on('cân nặng',.6,1.2));text(950,176,'CHẾT VÌ UNG THƯ',40,{c:'#0c3f4a'});
      for(let i=0;i<70;i++){const k=outCubic((s.t-s.at('Tỉ lệ chết')-.3-.012*i)/.5);if(k<=0)continue;const x=470+rand(i*2.7)*1020,y=530+(rand(i*5.1)+rand(i*9.3)-1)*190;dot(lerp(950,x,k),lerp(1000,y,k),13,['#ff6b57','#2fb29a','#ffb13d','#8f6cf0'][i%4])}
      const kl=s.on('gần như',.8);if(kl>0){g.setLineDash([26,18]);line(450,534,lerp(450,1500,kl),526,SH.d,12);g.setLineDash([])}})}vignette(.25,'#062a33')},
'ba-nghi-pham'(s){
  const a=s.at('căng sợi chỉ'),b=s.at('dán lên'),k=i=>smooth((s.t-(b-.7+i*.55))/.55),z=lerp(1.08,1,smooth((s.t-.2)/2.6));camera(lerp(900,960,smooth(s.t/2.6)),lerp(480,540,smooth(s.t/2.6)),z);
  bangChung({day:[k(0),k(1),k(2)],hoi:[0,1,2].map(i=>outBack((s.t-b-1.45-i*.13)/.35))});const e=[350,228],i=s.t<b-.7?-1:min(2,floor((s.t-b+.7)/.55)),ki=i<0?0:k(i);let p;if(i<0){const u=smooth((s.t-a+.4)/.5);p=[lerp(700,560,u),lerp(560,470,u)];chiDo(350,228,p[0]+70,p[1]+40,smooth((s.t-a+.6)/.4),{sag:20})}else{const f=TRIO[i],fr=i>0?TRIO[i-1]:[540,430];p=[lerp(fr[0]-(i?130:0),f[0]-130,ki),lerp(fr[1]-172,f[1]-172,ki)+110-sin(ki*PI)*(i?300:0)]}
  const out=smooth((s.t-b-1.35)/.7);domTT(lerp(p[0]-60,560,out),lerp(p[1]+90,700,out),1.3,{look:[.7,out>.5?-.4:-.7],rh:[92,-38],lh:[-50,64],open:out*.6,smile:.9,glow:.7+.3*out,hold(){at(8,-4,s.t*6*(1-out));dot(0,0,26,'#e3b06a');dot(0,0,21,PT.chi);dot(0,0,6,'#6b4320');done()}});done();vignette(.35,'#1a2410')},
'loi-giai-mot'(s){                               // xưởng đóng cá voi bằng tế bào khổng lồ
  const gd=s.at('chẳng được mấy'),dat=smooth((s.t-s.at('tế bào cá voi')+.2)/1.1),dem=s.t-gd;bg('#ff9a7a','#ffcf8f','#fff0c0');dot(1500,300,130,'#fff6d6');clouds(5,{y0:80,y1:300,c:'#fff6e6',seed:3});for(let i=0;i<5;i++){const x=80+i*430;line(x,900,x,360,'#c9608a55',18);line(x,380,x+260,380,'#c9608a55',14);line(x+230,380,x+230,520,'#c9608a55',6)}
  box(-20,820,W+40,300,'#2a8f9c');box(-20,820,W+40,20,'#6fd9d6');box(140,770,1640,60,'#7a4c22',10);for(let i=0;i<8;i++)poly([[230+i*200,770],[300+i*200,770],[286+i*200,690],[244+i*200,690]],'#a96d35');
  // thân: khung cá voi, bên trong đúng 9 viên tế bào khổng lồ
  const wy=530,WX=940,WS=1.78;for(let i=0;i<7;i++){const x=250+i*250;line(x,770,x,410,'#e0a020',12);line(x,430,x+250,430,'#e0a020',9);line(x,770,x+250,430,'#e0a02066',6)}for(let i=0;i<8;i++)nguoiTi(120+i*250+40*sin(s.t*.8+i*2),428,1.5,i,{gio:sin(s.t*3+i)>.2});
  const U=[[.36,.0,86],[.475,-.02,80],[.585,-.02,62],[.675,0,46],[.75,0,34],[.813,0,25],[.866,0,18]];
  caVoi(WX,wy,WS,{amp:.12,sp:.3,look:[-.6,-.6],smile:.1,mi:.15,tren(pt){U.forEach(([u,v,r],i)=>{const last=i===0,q=pt(u,v),k=last?dat:1,ch=dem>0?bump(dem,i*.09,i*.09+.08,i*.09+.14,i*.09+.28):0,y=q[1]-(1-k)*560;dot(q[0],q[1],r+5,'#1b4f9c');if(last&&k<1)line(q[0],y-r,q[0],y-900,'#5b3418',7);if(k>0||!last)tbHien(q[0],y,r*(1+.2*ch),{seed:i+3,k:i%2?'vang':'ngoc',look:[-.4,.5],t:T*.4,smile:.9})})}});
  tag(640,150,'ÍT MÀ TO?',{p:s.on('chẳng được mấy',.4),size:78,b:'#0b4f6e'});
  const go=abs(sin(s.t*8))*(s.t>1?1:0);folk(4,1240,398,1.05,{dir:1,look:[.6,.7],smile:.8,rh:[92-20*go,-150+90*go],lh:[-40,-40],hat(){path('M-62-190Q-56-246 4-248Q66-246 70-190Z','#ffd24a');box(-70,-196,150,14,'#e0a020',6)},hold(){line(0,0,40,-36,'#6b4320',11);at(46,-44,.75);box(-18,-34,36,68,'#8a93ad',6);done()}});if(go>.92)spark(1378,352,30,'#fff')},
'loai-mot'(s){
  const nk=s.at('tế bào gan'),nh=s.on('nhiều gạch hơn',1.2,.2),lo=s.t-s.at('Loại'),[jx,jy]=shake(10*exp(-max(0,lo)*6)*(lo>0));camera(960+jx,540+jy,1.01);bg('#d8f0c9','#b8dc9a');for(let i=0;i<18;i++)for(let r=0;r<8;r++)box(i*120-40,r*100-30,112,92,'#ffffff30',6);
  // hai trường nhìn
  const vong=(x,lab,n,dir)=>{const op=outBack((s.t-.35-(x>960?.25:0))/.5);if(op<=0)return;at(x,300,0,op*.9);poly([[-60,210],[60,210],[dir*300+30,430],[dir*300-30,430]],'#ffffff77');dot(0,0,292,'#2f4a26');dot(0,0,270,'#fff4e2');clip(()=>g.arc(0,0,270,0,TAU),()=>{const z=lerp(1,n,nh);g.save();g.scale(1/z,1/z);const lk=clamp(floor((s.t-nk)/.62+1),0,3),M=ceil2(4*z);for(let r=-M;r<=M;r++)for(let q=-M;q<=M;q++){const X=q*150+(r&1?75:0),Y=r*130;if(hypot(X,Y)>270*z+80)continue;const kk=lk<=1?'hong':lk===2?'vang':'mau';if(kk==='mau')redCell(X,Y,.88,.3*sin(q+r));else tbHien(X,Y,70,{seed:q*3+r+20,k:kk,t:T*.5,look:[0,.2]})}g.restore()});ring(0,0,281,'#4f6b3a',22);shine(0,0,290,.35);done()};
  vong(500,'VOI',3.2,1);vong(1420,'CHUỘT',1,-1);
  // cùng cỡ: hai vạch đo
  const kd=bump(s.t,s.at('xêm xêm')-.2,s.at('xêm xêm')+.2,s.at('nhiều gạch hơn')-.2,s.at('nhiều gạch hơn')+.1);if(kd>0){g.save();fade(kd);for(const x of[500,1420]){box(x-64,356,128,12,SH.d,6);box(x-68,336,10,52,SH.d,4);box(x+58,336,10,52,SH.d,4)}g.restore();tag(960,250,'BẰNG NHAU',{p:kd,size:60,b:SH.d})}
  box(-40,930,W+80,200,'#5f7a3c');box(-40,930,W+80,22,'#8ea65a');
  // kính hiển vi hai thị kính
  at(960,930);box(-190,-34,380,40,'#23366b',14);path('M-40-34C-130-160-90-330 10-380L60-330C10-290-10-180 50-60V-34Z','#2f4f9c');box(-130,-130,250,26,'#ffd24a',8);at(0,-330);for(const d of[-1,1]){line(0,40,d*150,-30,'#3a63bd',58);line(d*110,-10,d*190,-46,'#ffd24a',50);line(d*168,-38,d*206,-54,'#23203a',62)}dot(0,50,66,'#2f4f9c');dot(0,50,34,'#6fd3ff');done();box(-34,-250,68,130,'#cfd6e4',10);box(-24,-130,48,34,'#8a93ad',5);done();
  voi(330,1160,1.0,{look:[.7,.3],voi:[330,150],smile:.6,tai:.1*sin(s.t*3)});for(let i=0;i<4;i++)if(i<3)box(1500+i*8,900-i*36,280-i*20,34,['#c9503f','#ffb13d','#2fb7a8','#8f6cf0'][i],5);chuot(1640,832,1.12,{dir:-1,look:[.7,-.1],rh:[76,-120],lh:[30,-90]});
  if(lo>-.05)dauLoai(960,430,lo,1.7,-.14);done()},
'loi-giai-hai'(s){
  const b=s.on('Tế bào cá voi',.7,.35,inOut),ga=s.at('rồ ga');
  const pho=()=>{const sp=s.t*(520+260*smooth((s.t-ga)/.5));bg('#ff5f6b','#ff9f5a','#ffd67a');for(let i=0;i<9;i++){const x=((i*330-sp*.25)%2970+2970)%2970-400;box(x,180+90*(i%3),290,800,['#b83a5e','#d1495b','#93305c'][i%3],6);for(let r=0;r<7;r++)for(let q=0;q<3;q++)if(rand(i*5+r+q*3)<.7)box(x+34+q*84,220+90*(i%3)+r*78,48,40,'#ffe28a',4);if(i%2)box(x+20,520,240,54,['#2fb7a8','#ffd24a'][i%4===1?0:1],6)}box(-50,790,W+100,320,'#5a3a6e');box(-50,790,W+100,16,'#8a5f9c');for(let i=0;i<12;i++)box(((i*260-sp)%3120+3120)%3120-400,960,140,14,'#ffe9b0',6);
    for(let i=0;i<5;i++){const x=((i*430+rand(i)*200-s.t*(60+80*rand(i))+400)%2300+2300)%2300-250;xeMay(x,850+16*(i%2),.92,['#2fb7a8','#8f6cf0','#ffb13d','#3a8fe0','#ff8fa0'][i],i,()=>tbHien(-20,-196,62,{seed:i+5,k:['vang','hong','ngoc'][i%3],look:[.6,.1],mood:.4}))}
    const boc=bump(s.t,ga-.1,ga+.15,ga+.5,ga+.9);const nh=7*sin(s.t*23)*smooth((s.t-ga)/.3);at(470,1010,-.34*boc);xeMay(190+60*sin(s.t*1.7),-10+nh*.4,1.95,'#ffd24a',9,()=>{ong([[40,-190],[74,-190],[98,-196]],18,14,'#3a9ddd');tbHien(-24,-206,84,{seed:2,k:'lam',look:[.7,.1],mood:-.5,open:.5,smile:.9});path('M-104-232C-108-316 58-318 58-234C10-250-60-250-104-232Z',SH.c);path('M-20-300L-6-244','#ffd24a',12)});done();for(let i=0;i<4;i++){const k=frac(s.t*1.6+i/4);g.save();fade(.6*(1-k));dot(360-k*230,960-k*50+16*sin(i*3),22+52*k,'#d9c0d9');g.restore()}speedLines({n:22,sp:3,a:.3,ang:0})};
  const song=()=>{bg('#1a8f9c','#5fd6c4','#e9f7a8');dot(1500,230,96,'#fff6c8');glow(1500,230,300,'#fff6c8',.6);peaks(560,'#3fae9a',{n:5,h:300,snow:null,seed:6,sh:'#2f9486'});hills(590,'#2c8f7e',{seed:4,amp:40});box(-50,620,W+100,600,'#2fb3c9');for(let i=0;i<20;i++){const y=640+i*i*1.3;box(frac(rand(i)+s.t*.008)*(W+300)-200,y,90+160*rand(i+3),6,'#bff3ee99',3)}
    for(let i=0;i<5;i++){at(1090+i*190,630+8*(i%2),0,.8);tree(0,0,1,{seed:i,c:i%2?'#2f9c5a':'#47b86a'});done()}
    const x=1290+34*sin(s.t*.5),y=880+12*sin(s.t*1.2);at(x,y,.03*sin(s.t*1.1),1.4);g.save();fade(.3);oval(0,60,330,26,'#0c5f7a');g.restore();khoi('M-330-30C-250 10-150 20 0 20C150 20 250 10 330-60C310 30 230 74 0 74C-220 74-300 40-330-30Z','#9a5f2e',{dx:0,dy:-14,sh:'#6b4320'});path('M-150-8C-150-190 130-190 130-8L104-8C104-150-124-150-124-8Z','#c9903f');path('M-150-8C-150-190 130-190 130-8','#e9bf6a',10);g.beginPath();g.moveTo(-120,-60);g.quadraticCurveTo(-10,20,104,-62);pen('#ff8f6b',16);tbHien(-8,-52+4*sin(s.t*1.4),64,{seed:7,k:'lam',shut:.9,smile:.9,sy:.9});nonLa(-10,-112,.62,.1);done();
    for(let i=0;i<3;i++){const k=frac(s.t*.22+i/3);g.save();fade(.9*sin(k*PI));text(1330+k*90+20*sin(k*7),760-k*200,'z',46+30*k,{c:'#fff',qa:false});g.restore()}for(let i=0;i<5;i++){at(1060+i*230+14*sin(s.t*.6+i),1010+10*(i%2));oval(0,0,74,20,'#2f9c5a');oval(-6,-4,60,14,'#58c47a');if(i%2){dot(10,-20,18,'#ff8fa0');dot(10,-24,10,'#ffd0d8')}done()}leafy(1900,1110,1.1,-.6,{a:'#0f6f6a',b:'#2fa88f'})};
  const b0=s.on('Tế bào chuột',.6,.35,inOut);{const xe=b>0?lerp(W+260,930,b):lerp(-260,W+260,b0);g.save();g.beginPath();poly2([[-10,0],[xe+90,0],[xe-90,H],[-10,H]]);g.clip();g.translate(-130*b,0);pho();g.restore();g.save();g.beginPath();poly2([[xe+90,0],[W+300,0],[W+300,H],[xe-90,H]]);g.clip();song();g.restore();line(xe+90,-20,xe-90,H+20,'#fff',16)}},
'loai-hai'(s){
  const a=s.at('Hươu cao cổ'),b=s.at('chuột dũi'),c=s.at('tích lỗi'),d=s.at('tuổi thọ'),cu=smooth((s.t-a+.2)/1.5),len=outBack((s.t-b+.35)/.6),z=lerp(1.12,1,smooth(s.t/2));
  camera(960,540,z);bg('#ff9d5c','#ffd58a','#d6f0b0');dot(330,260,120,'#fff3c4');glow(330,260,340,'#fff3c4',.5);peaks(640,'#e8935a',{n:4,h:180,snow:null,seed:8,sh:'#d67f4c'});hills(640,'#c9a24a',{seed:6,amp:26});for(let i=0;i<4;i++){const x=180+i*480;at(x,652,0,.55);line(0,0,8,-190,'#7a4a2a',22);line(4,-110,70,-190,'#7a4a2a',14);oval(0,-214,190,40,'#5f9a48');oval(70,-240,130,34,'#7ab85a');done()}
  // mặt cắt đất
  g.beginPath();g.moveTo(-60,1200);g.lineTo(-60,690);for(let i=0;i<=20;i++)g.lineTo(-60+i*104,690+8*sin(i*1.7));g.lineTo(2020,1200);g.closePath();fill('#a4502f');box(-60,682,2100,26,'#7ab04a');grass(690,'#8fc455',{h:46,n:70});for(let i=0;i<34;i++)oval(rand(i)*W,760+rand(i*3)*330,14+20*rand(i+7),9+10*rand(i),i%2?'#8a3f26':'#bf6a3c',rand(i)*3);
  g.beginPath();g.moveTo(1290,690);g.bezierCurveTo(1290,830,1360,850,1330,900);g.bezierCurveTo(1200,900,1000,950,980,1010);g.bezierCurveTo(1100,1060,1500,1060,1720,1010);g.bezierCurveTo(1740,920,1560,890,1450,880);g.bezierCurveTo(1440,800,1420,770,1420,690);g.closePath();fill('#5a2433');chuotDui(1120+20*sin(s.t*.8),1024,.62,{pose:'walk',dir:-1});chuotDui(1610-20*sin(s.t*.7),1020,.56,{pose:'walk'});
  huou(470,760,1.0,{dauX:lerp(300,640,cu),dauY:lerp(-760,-310,cu),look:[.7,lerp(-.2,.7,cu)]});
  if(len>0){const y=lerp(860,694,len);clip(()=>g.rect(1100,-200,520,904),()=>chuotDui(1360,y+132,1.45,{dir:-1,rot:PI*.40,look:[.3,-.6]}));dot(1290,700,34,'#7a3a22');dot(1440,702,40,'#7a3a22');oval(1364,712,110,20,'#7a3a22')}
  tag(520,90,'× 23.000 CÂN NẶNG',{p:s.on('gấp hai mươi ba nghìn',.45)*(1-s.on('tích lỗi',.3,.4)),size:58,b:'#7a2338'});
  // hai đồng hồ đếm lỗi quay cùng nhịp
  const kd=s.on('tích lỗi',.5,.5,outBack),kt=s.on('tuổi thọ',.5,.1);if(kd>0)for(const[x,v,ten,nam]of[[1040,99,'HƯƠU','24 NĂM'],[1670,93,'CHUỘT DŨI','25 NĂM']]){at(x,140,0,kd*.78);dot(6,10,152,'#00000030');dot(0,0,150,'#fff6dd');ring(0,0,142,'#7a2338',16);for(let i=0;i<12;i++){const w=i/12*TAU;line(cos(w)*108,sin(w)*108,cos(w)*124,sin(w)*124,'#7a2338',7)}const w=-PI/2+(s.t-c)*v/99*2.6;line(0,0,cos(w)*92,sin(w)*92,SH.c,12);dot(0,0,14,'#7a2338');done();if(kt<=0)tag(x,304,v+' LỖI/NĂM',{p:s.on('gần như nhau',.4,.6),size:44,b:'#7a2338'});else tag(x,304,'≈ '+nam,{p:kt,size:52,b:'#2a8f4a'})}
  done()},
'loi-giai-ba'(s){
  const q=s.at('Quả thật'),k=smooth((s.t-1.1)/(s.at('khám')-.9)),g1=s.on('Quả thật',1,.2,inOut);bienSau({c:['#061c52','#0a3f8c','#1277c0','#2aa5d8'],n:24,shaft:1});
  camera(lerp(-420,0,k)+g1*420,lerp(150,60,k),lerp(1.12,.262,k)*(1+.02*sin(s.t)));const PW=caVoi(0,0,6.2,{amp:.3,sp:.1,look:[-1,.5],mi:.2*(1-g1),smile:.5}),h=PW(.62,.25),dx=h[0]-250,dy=h[1]+10*sin(s.t*1.5),ax=h[0]+40,ay=h[1]+20,n=frac(s.t*.9);
  chum(dx+90,dy-60,.05*sin(s.t),620,170,'#fff6b8',.5);glow(ax,ay,lerp(200,420,k),'#fff6b8',.5);ring(ax,ay,40+n*lerp(130,420,k),alpha('#ffffff',1-n),lerp(6,20,k));thoLan(dx,dy,1.5,{tay:[104,14]});
  g.beginPath();g.moveTo(dx+20,dy-150);g.bezierCurveTo(dx+210,dy-250,dx+150,dy+170,ax,ay);pen('#23203a',11);dot(ax,ay,34,'#cfd6e4');dot(ax,ay,22,'#8a93ad');done();dan(100,120,7,.5,'#8fe3ff',3,40);
  // tờ hồ sơ trắng trơn
  if(g1>0){at(lerp(2300,1370,outCubic((s.t-q+.2)/.9)),560+14*sin(s.t*1.5),.06+.04*sin(s.t));box(-256,-330,540,700,'#00000033',14);box(-270,-346,540,700,'#8a5a2b',14);box(-240,-296,480,620,'#fffaf0',4);box(-90,-372,180,60,'#cfd6e4',12);at(0,-196,0,.38);caVoi(0,0,1,{lod:1});done();for(let i=0;i<4;i++){box(-196,-60+i*86,60,46,'#e8efe9',6);line(-110,-24+i*86,196,-24+i*86,'#c9d3c9',5)}const kq=s.on('chưa ai đếm',.5,.1,outBack);if(kq>0)text(20,70,'?',300*kq,{c:SH.d,w:900});done()}
  sanHo(60,1120,1,SH.c,4);vignette(.35,'#041540')},
'treo-goc-bang'(s){
  const a=s.at('treo nó'),k=smooth((s.t-a+.5)/.8),b=s.at('đi tìm'),r=inCubic((s.t-b+.25)/1.3),z=lerp(1.05,1,s.p);camera(960,540,z);bangChung({day:[1,1,1],khan:[1,1,1],gach:[9,9-0,-1],goc:k});
  if(s.t<a+.2){const x=lerp(1625,1660,k),y=lerp(380,690,k);domTT(x-96,y+30,1.2,{look:[.8,0],rh:[100,-10],lh:[-50,64],smile:.4})}else{const h=smooth((s.t-a-.2)/.7),x=lerp(1564,1230,h)-r*200+r*r*1400,y=lerp(720,690,h)-r*120;chiDo(1660,528,x-70,y+40,smooth((s.t-a-.2)/.5),{sag:lerp(120,30,r)});domTT(x,y,1.35,{look:[lerp(-.2,.9,h),lerp(.2,-.2,h)],rh:[104,-30],lh:[-86,30],smile:.9,open:.4*h,mu:-.05-.25*r,hold(){if(h>.5)kinhLup(34)}});if(r>0)speedLines({n:14,a:.3*r,sp:3})}done();vignette(.35,'#1a2410')}
});
const ceil2=x=>Math.ceil(x);

// ==== src/40-voi.js
// ===== CHƯƠNG 5: LỜI KHAI CỦA VOI (thảo nguyên cam – ngọc, rồi nhân tế bào tím)
function mic(x,y,h=300,s=1){at(x,y,0,s);oval(0,0,70,16,'#23203a');line(0,-4,0,-h,'#3b3a5c',11);line(0,-h,-34,-h-34,'#3b3a5c',10);at(-46,-h-48,-.7);box(-24,-46,48,74,'#8a93ad',24);for(let i=0;i<4;i++)line(-20,-34+i*14,20,-34+i*14,'#5b6484',3);box(-22,22,44,14,'#ffd24a',4);done();done()}
const voiNho=i=>layer('voinho'+i,360,300,()=>voi(150,280,.46,{t:i*1.3+1,c:['#7d9bc4','#8fabd0','#6f8cb6'][i],nga:1}));
const veVoiNho=(x,y,w,i=0,dir=1)=>{g.save();g.translate(x,y);g.scale(dir*w/360,w/360);g.drawImage(voiNho(i%3),-180,-284);g.restore()};
function thaoNguyen(o={}){const {c=['#ff8a5c','#ffb870','#ffe2a0'],dat='#e8a94a',dat2='#c98a3a',mt=[1480,300]}=o;bg(...c);if(mt){glow(mt[0],mt[1],520,'#fff3c4',.6);dot(mt[0],mt[1],150,'#fff1c4')}clouds(5,{y0:90,y1:300,c:'#ffe9cf',seed:22,s:.8,a:.8});peaks(560,'#d98a6a',{n:5,h:170,snow:null,seed:3,sh:'#c47558'});box(-W,540,W*3,900,dat);hills(600,dat,{seed:5,amp:16})}
function keo(x,y,s,c='#5f9a48'){at(x,y,0,s);line(0,0,8,-190,'#6b4326',22);line(4,-110,70,-190,'#6b4326',14);oval(0,-214,190,42,dark(c,.15));oval(10,-226,170,34,c);oval(80,-250,130,34,lite(c,.12));done()}
const hoaTrang=(x,y,s)=>{at(x,y,0,s);line(0,0,0,26,'#4f8c5a',4);for(let i=0;i<5;i++){const a=i/5*TAU;dot(cos(a)*8,sin(a)*8,7,'#ffffff')}dot(0,0,5,'#ffd24a');done()};
// nền trong nhân tế bào: kệ sách tím, sàn bóng
function nenNhan(o={}){const {c=['#2b1670','#5a3fc0','#a383f2'],x=0}=o;bg(...c);glow(960,380,900,'#ffd98a',.4);for(let i=0;i<9;i++){const X=-100+((i*260-x)%2340+2340)%2340;box(X,60,190,760,i%2?'#4a31a6':'#3d2790',12);for(let r=0;r<6;r++){box(X+14,84+r*120,162,98,'#241062',5);for(let b=0;b<8;b++)if(rand(i*31+r*7+b)<.85){const h=54+34*rand(i+b*3+r);box(X+20+b*19,180+r*120-h,15,h,['#ff8fa0','#ffd24a','#2fd0c0','#c3aaff'][floor(rand(r*3+i*5+b)*4)],2)}}}
  for(let i=0;i<4;i++){g.beginPath();g.ellipse(960,120,1200-i*120,260-i*40,0,PI,TAU);pen(i%2?'#7c61e6':'#5a3fc0',22)}box(-W,800,W*3,600,'#38207f');box(-W,800,W*3,16,'#7c61e6')}
function coStop(){line(0,20,0,-70,'#fff',10);dot(0,-110,54,'#fff');dot(0,-110,46,SH.d);box(-30,-119,60,18,'#fff',5)}
// người gác ghép từ hai nửa: nửa cha, nửa mẹ. h = khoảng hở
function gacDoi(x,y,s,h,o={}){for(const d of[-1,1]){g.save();g.translate(d*h,0);clip(()=>d<0?g.rect(x-200*s,y-200*s,200*s,400*s):g.rect(x,y-200*s,200*s,400*s),()=>nguoiGac(x,y,s,{...o,c:d<0?'#2fb7a8':'#ff9f43'}));g.restore()}}
KZ.enter({'gap-voi':{type:'wipe',dir:'left',len:.6},'nguoi-gac':{type:'cut'},'hai-muoi-bo':{type:'push',dir:'left',len:.55},'chieu-xa':{type:'flash',len:.35,c:'#eafcff'},'gen-song-lai':{type:'iris',x:960,y:560,len:.6},'to-giay-roi':{type:'wipe',dir:'right',len:.55},'khong-mien-nhiem':{type:'cut'}});
KZ.film({
'gap-voi'(s){                                    // voi bước lên bục nhân chứng; máy bay lên thấy đúng 644 con
  const h=s.at('hồ sơ'),k=smooth((s.t-h+.7)/1.5),nói=s.t>s.at('voi')-.3&&s.t<h-.6||s.t>s.at('đủ để'),b=s.at('voi');thaoNguyen({mt:[1540,250]});
  const [jx,jy]=shake(10*exp(-abs(s.t-b)*5));camera(960+jx,540+jy,1);
  if(k<1){g.save();fade(1-k);for(let i=0;i<4;i++)keo(120+i*560,610+20*(i%2),.7+.1*i);for(let i=0;i<7;i++)veVoiNho(((i*330+s.t*34)%2500)-260,690+30*(i%3),330+40*(i%3),i);g.restore()}
  // 28 × 23 = 644 con
  if(k>0){g.fillStyle='#e8a94a';const top=lerp(620,250,k);g.fillRect(-60,top,W+120,H);box(-60,top,W+120,8,'#f7cf86');const vao=(s.t-h+.5)/1.5;for(let r=0;r<23;r++){const u=r/22,y=lerp(top+30,1010,pow(u,1.35)),w=lerp(40,88,u),sp=lerp(56,82,u);for(let q=0;q<28;q++){const p=outBack((vao-u*.55-.25*rand(r*28+q))/.3);if(p>0)veVoiNho(960+(q-13.5)*sp+(r%2?sp/2:0)-sp/4,y+3*sin(s.t*4+q+r),w*p,r+q,q%5===2?-1:1)}}}
  const x=lerp(-300,560,outCubic(s.t/1.3))-k*160,y=1075+k*70,sc=lerp(1.62,1.32,k),noi=nói?1:0;
  if(k<.99){at(1650,1010,0,1-k*.999);box(-230,-60,460,200,PT.go2,10);box(-250,-84,500,34,PT.go,8);box(-160,-26,320,70,'#ffe0a0',6);text(0,10,'NHÂN CHỨNG 1',38,{c:'#6b4320',w:900,qa:k<=0&&s.t>.7});done()}
  g.save();voi(x,y,sc,{pose:s.t<1.3?'walk':'stand',sp:1.1,look:[.7,-.05],voi:[300+14*sin(s.t*2),60+20*sin(s.t*5)*noi],tai:.14*sin(s.t*3),open:noi*(.3+.5*abs(sin(s.t*8))),smile:.8});g.restore();mic(x+(236+330)*sc,y-10,lerp(450,360,k),sc*.8);
  tag(1430,150,'644 CON',{p:s.on('sáu trăm bốn mươi bốn',.5),size:104,b:'#0f6f6a'});grass(1090,'#b8792c',{h:80,n:60});done()},
'nam-phan-tram'(s){                              // hai bờ sông, mỗi bờ đúng 100; ai đã mất thì mờ đi, để lại bông hoa trắng
  const a=s.at('năm phần trăm'),b=s.at('mười một'),c=s.at('hai mươi lăm');bg('#4a3a8f','#c46a8f','#ffb08a');dot(960,360,130,'#ffe9c4');glow(960,360,480,'#ffe0b0',.6);clouds(5,{y0:60,y1:230,c:'#f0a6b8',a:.7,seed:31});peaks(430,'#7a4f95',{n:6,h:150,snow:null,seed:9,sh:'#65407f'});
  const qua=smooth((s.t-s.at('Ở người')+.4)/.9),rg=smooth((s.t-c+.3)/1);camera(lerp(lerp(640,1290,qua),960,rg),lerp(620,540,rg),lerp(1.42,1,rg));
  box(-200,420,2400,800,'#5f9a86');poly([[900,420],[1020,420],[1200,1140],[720,1140]],'#3fa9c9');poly([[930,420],[960,420],[930,1140],[800,1140]],'#8fdbe6');for(let i=0;i<9;i++){const y=440+frac(rand(i)+s.t*.07)*660,w=20+(y-420)*.22;box(960-w/2+20*sin(i*2),y,w,5,'#ffffff66',3)}
  for(const d of[-1,1])for(let i=0;i<5;i++)oval(960+d*(560+i*20),500+i*140,520,40,'#6fae92');
  for(let i=0;i<100;i++){const r=floor(i/10),q=i%10,y=505+r*57;
    const X=lerp(70,40,r/9)+q*lerp(82,80,r/9)+(r%2?22:0),bi=[23,41,57,78,86].indexOf(i),k=bi<0?0:smooth((s.t-a-.12*bi)/.5);g.save();fade(1-.78*k);veVoiNho(X,y+3*sin(s.t*3+i),66,i);g.restore();if(k>0){g.save();fade(k);dot(X,y-30,34,'#ffffff44');g.restore();hoaTrang(X,y-34,1.35*outBack(k))}
    const j=(i*37+11)%100,U=lerp(1100,1130,r/9)+q*80+(r%2?22:0),k2=j<11?smooth((s.t-b-.05*j)/.4):j<25?smooth((s.t-c-.05*(j-11))/.4)*.62:0;g.save();fade(1-.8*k2);nguoiTi(U,y+2*sin(s.t*3+i),1.45,i,{});g.restore();if(k2>0){g.save();fade(j<11?1:.8);hoaTrang(U,y-34,1.35*outBack(k2/(j<11?1:.62)));g.restore()}}
  tag(430,350,"≈ 5%",{p:s.on('năm phần trăm',.45),size:96,b:'#2f6f9c'});tag(1500,350,"11–25%",{p:s.on('mười một',.45),size:96,b:'#9c3f6a',r:.03});done()},
'nguoi-gac'(s){
  const vao=s.at('Trong nhân tế bào')-.25,hong=s.at('Thấy DNA'),sua=s.at('dừng lại sửa'),huy=s.at('Sửa không nổi'),no=s.at('tự hủy');
  if(s.t<vao){thaoNguyen({c:['#2f9f98','#7fd3b8','#ffe2a0'],mt:[340,260]});camera(lerp(940,1010,s.t/vao),540,lerp(1,1.12,s.t/vao));for(let i=0;i<3;i++)keo(1500+i*230,640,.8);grass(700,'#c98a3a',{h:50});voi(300,1560,2.5,{look:[.8,.1],voi:[330,190+10*sin(s.t*4)],open:.25+.5*abs(sin(s.t*7)),tai:.2*sin(s.t*3.4),smile:.9});mic(1720,1130,430,1.25);for(let i=0;i<3;i++){const k=frac(s.t*.9+i/3);g.save();fade(1-k);ring(1570,520,40+k*200,'#ffffff',9,-1,1);g.restore()}done();return}
  // hành lang nhân tế bào: DNA chạy trên giá, người gác đứng trước
  const chay=s.t<hong+.3?s.t:hong+.3,w1=clamp((s.t-hong)/.4),fix=smooth((s.t-sua+.1)/.7),h2=smooth((s.t-huy)/.35),sap=s.t-no,rung=bump(s.t,huy,huy+.2,no,no+.3);
  const [jx,jy]=shake(8*rung);camera(960+jx,540+jy,lerp(1.12,1,smooth((s.t-vao)/1.2)));nenNhan({x:chay*150});
  if(h2>0){g.save();fade(.45*h2);bg(SH.d);g.restore()}
  const dn=(x0)=>dna(x0,330,x0+2500,330,{r:112,n:46,w:24,tw:4,t:0,ph:chay*.9,sai:-1});const X0=-300-(chay*150)%200;dn(X0);
  for(let i=0;i<8;i++){const x=((i*330-chay*150)%2640+2640)%2640-300;line(x,460,x,800,'#7c61e6',16);oval(x,466,34,14,'#ffd24a')}
  // chỗ gãy
  if(w1>0){const bx=lerp(1700,1240,outCubic(w1)),mo=(1-fix)+h2;clip(()=>g.rect(bx-46*min(1,mo),180,92*min(1,mo),300),()=>nenNhan({x:chay*150}));if(mo>.1)for(const d of[-1,1])for(const y of[232,424]){poly([[bx+d*46,y-16],[bx+d*18,y+4*d],[bx+d*46,y+16]],'#ffe27a')}const f=.5+.5*sin(s.t*16);if(mo>.1){glow(bx,330,230,SH.c,.8*f);ring(bx,330,160,alpha('#ffffff',.8*f),9)}
    if(fix>0&&h2<=0){const w=s.t-sua;for(const d of[-1,1])if(w<1.3)tbTho(bx+d*210,480,1.5,d,w);for(let i=0;i<8;i++)if(w<1.1)spark(bx+90*(rand(i+floor(s.t*20))-.5),232+200*rand(i*3+floor(s.t*20)),16,'#fff2a0')}}
  const gx=lerp(520,720,smooth((s.t-hong+.2)/.7)),gy=770;
  nguoiGac(gx,gy,2.5,{look:[s.t>hong-.2?.9:.4,s.t>hong-.2?-.6:.1],mood:s.t>hong?-.6:0,open:s.t>hong&&s.t<hong+.8?1:0,rh:h2>0?[118,-10+46*smooth((s.t-no+.25)/.25)]:[s.t>hong?96:74,s.t>hong?-60:30],hold(){if(s.t>hong&&h2<=0){g.scale(.9,.9);coStop()}},lh:s.t>hong&&s.t<hong+.8?[-10,8]:[-74,30]});
  if(h2>0){at(gx+300,gy+150,0,1.5*outBack(h2));box(-70,-10,140,60,'#23203a',10);const a=lerp(-.9,.9,smooth((s.t-no+.25)/.25));line(0,0,sin(a)*110,-cos(a)*110,'#cfd6e4',16);dot(sin(a)*110,-cos(a)*110,24,SH.c);done()}
  // tự hủy: đèn tắt dần từng khoang, túi nhỏ bay lên
  if(sap>.1){g.save();fade(.55*smooth((sap-.1)/.5));bg('#1b0e4a');g.restore();for(let i=0;i<26;i++){const k=clamp((sap-.15-.02*i)/1.4);if(k>0&&k<1){const x=300+rand(i)*1400,y=lerp(700,120,k)+90*rand(i*3);g.save();fade(1-k);dot(x,y,34+30*rand(i*5),'#c3aaff');shine(x,y,34+30*rand(i*5),.7);g.restore()}}}
  tag(1450,900,'GEN TP53',{p:s.on('tê pê năm mươi ba',.45),size:70,b:'#12505c'});
  done()},
'hai-muoi-bo'(s){
  const v=s.at('Voi châu Phi'),k=inOut((s.t-v+.35)/.9),gh=smooth((s.t-s.at('nửa từ mẹ')+.1)/.45),x=k*W;
  g.save();g.translate(-x,0);
  g.fillStyle=vgrad(0,H,'#ff9a6b','#ffcf8a','#fff0c0');g.fillRect(-20,0,W+40,H);for(let i=0;i<5;i++)cloud(150+i*420,140+60*(i%2),.8,'#fff3dc');for(let i=0;i<8;i++)box(i*260-60,520-60*(i%3),220,500,i%2?'#e8747a':'#f29a5c',10);box(-20,860,W+40,240,'#c9608a');box(-20,860,W+40,18,'#ffb08f');
  thuVien(960,690,1.0,{sang:.7});box(1330,560,18,330,'#6b4320');box(1240,520,200,110,'#fff6dd',10);folk(1,1340,615,.3,{bun:false});
  const hh=lerp(lerp(620,190,smooth((s.t-s.at('một bộ'))/.7)),0,gh);gacDoi(960,800,2.1,hh,{look:[0,.1],open:gh>.9?.4:0,smile:1});if(gh>.95)burst(960,790,s.t-s.at('nửa từ mẹ')-.35,{c:['#fff','#ffd24a'],r:300,n:18});
  // cổng của voi: 20 người gác trên bậc thềm (4 hàng × 5)
  g.translate(W,0);g.fillStyle=vgrad(0,H,'#0f7f8c','#38cfc0','#d6f5b0');g.fillRect(-20,0,W+60,H);for(let i=0;i<3;i++)cloud(200+i*760,110,.8,'#e6fff0');keo(130,860,1.5);keo(1800,850,1.4);thuVien(960,470,1.34,{sang:.8});for(let r=0;r<4;r++){const y=700+r*100;box(-20,y,W+60,130,['#e7c98e','#d9b676','#cba463','#bb9250'][r]);box(-20,y,W+60,12,'#fff0c8')}
  const vv=s.at('hai mươi bộ');for(let r=0;r<4;r++)for(let q=0;q<5;q++){const i=r*5+q,p=clamp((s.t-v-.25-i*.045)/.4),n=max(0,s.t-vv),hop=abs(sin(clamp((n-.05*q)/.35)*PI))*36;if(p<=0)continue;gacDoi(960+(q-2)*(250+r*34)+(r%2?50:-50),lerp(-200,622+r*112,outCubic(p))-hop,.92+.1*r,0,{seed:i,look:[.3*sin(s.t+i),0],rh:n>0?[62,-96]:undefined,open:n>0?.5:0})}
  tag(960,96,'≥ 20 BỘ',{p:s.on('hai mươi bộ',.45),size:104,b:'#d63a4e'});g.restore()},
'chieu-xa'(s){                                   // hai đĩa, mỗi đĩa 28 tế bào; voi vỡ 4, người vỡ 2 (14,6% và 7,2%)
  const x=s.at('chiếu xạ'),h=s.at('tế bào voi'),gp=s.at('gấp đôi');bg('#0f3a5c','#17607f','#2fa3a8');for(let i=0;i<8;i++)box(i*260-40,0,130,700,'#ffffff08');for(let i=0;i<2;i++){box(60+i*1420,120,380,16,'#7fd3e0');for(let j=0;j<6;j++){const X=80+i*1420+j*60;box(X,60-10*(j%2),34,60+10*(j%2),['#ff8fa0','#ffd24a','#38cfc0'][j%3],8);box(X+8,40-10*(j%2),18,22,'#eafcff',4)}}
  camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(s.t/2)));box(-60,860,W+120,400,'#d6e6ea');box(-60,860,W+120,24,'#ffffff');
  const bat=smooth((s.t-x+.25)/.3)*(1-smooth((s.t-h-.2)/.5)),rung=bat*4;
  for(const[cx,n,k0,id]of[[500,4,0,'voi'],[1420,2,50,'nguoi']]){
    // đèn chiếu
    line(cx,-40,cx,90,'#4a5a7a',26);path(`M${cx-120} 200Q${cx-110} 80 ${cx} 80Q${cx+110} 80 ${cx+120} 200Z`,'#ffd24a');box(cx-128,196,256,22,'#c98613',6);dot(cx,140,30,'#23203a');for(let i=0;i<3;i++){const a=-PI/2+i*TAU/3;poly([[cx,140],[cx+cos(a-.4)*28,140+sin(a-.4)*28],[cx+cos(a+.4)*28,140+sin(a+.4)*28]],'#ffd24a')}
    if(bat>0){g.save();fade(.55*bat);poly([[cx-110,218],[cx+110,218],[cx+370,820],[cx-370,820]],vgrad(218,820,'#f6ff9a','#9affc6'));g.restore();for(let i=0;i<6;i++){const u=frac(s.t*2+i/6);g.save();fade(bat*(1-u));g.beginPath();for(let j=0;j<=8;j++){const X=cx-230+i*92+(j%2?9:-9),Y=230+u*380+j*14;j?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#ffffff',5);g.restore()}}
    // đĩa petri nhìn chếch
    oval(cx,800,440,150,'#00000030');oval(cx,770,430,176,'#bfe6ee');oval(cx,752,430,176,'#eafcff');oval(cx,752,404,158,id==='voi'?'#ffd9b0':'#ffc6d0');
    for(let i=0;i<28;i++){const r=[5,6,6,6,5],row=[0,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,4,4][i],st=[0,5,11,17,23][row],q=i-st,m=r[row],X=cx+(q-(m-1)/2)*118*(row===2?1.08:1)*.98+rung*sin(s.t*40+i),Y=640+row*56+rung*cos(s.t*37+i),vo=(id==='voi'?[7,13,20,25]:[9,19]).indexOf(i),t0=vo<0?99:(id==='voi'?h+.35+vo*.22:h+.9+vo*.5),u=s.t-t0;
      if(u<.18)tbHien(X,Y,40*(1+.35*clamp(u/.18)),{seed:i+k0,k:id==='voi'?'ngoc':'hong',look:[0,bat>0?-.8:.1],mood:bat>0?1:0,smile:bat>0?-.2:.7,open:bat*.4});else if(u<1.6){for(let j=0;j<7;j++){const a=j/7*TAU,d=20+70*outCubic(u/1.2);g.save();fade(1-u/1.6);dot(X+cos(a)*d,Y+sin(a)*d*.6-u*60,13-4*u,id==='voi'?'#8ff0e4':'#ffd0d8');g.restore()}burst(X,Y,u-.18,{r:110,n:12,size:10,dur:.5,c:['#fff','#ffd24a']})}if(u>.6){g.save();fade(.7*smooth((u-.6)/.4));ring(X,Y,30,id==='voi'?'#c97f3f':'#c95f7f',5);g.restore()}}
    g.beginPath();g.ellipse(cx,752,430,176,0,0,TAU);pen('#ffffff',10)}
  // ai là ai: tượng voi và người đứng cạnh đĩa
  voi(130,1020,.42,{look:[.8,-.3]});folk(1,1850,1020,.86,{dir:-1,look:[.6,-.2],bun:false,mood:.4});
  const g1=s.on('gấp đôi',.4);tag(960,470,'× 2',{p:g1,size:130,b:'#d63a4e'});if(g1>0)arrow(880,560,760,640,'#ffd24a',18,g1);done()},
'tha-mat'(s){                                    // ca làm: tế bào đội mũ khiêng dầm; một người xin nghỉ, người khác thế chỗ
  const a=s.at('thà mất'),c=s.at('thiếu gì'),doi=smooth((s.t-a+.5)/.6),tan=clamp((s.t-a-.35)/1.7),moi=outBack((s.t-c+.75)/.7);bg('#ff9f7a','#ffc98f','#fff0c4');for(let i=0;i<7;i++){const x=i*310-40;box(x,300-50*(i%3),230,700,['#f0808a','#e8a05a','#f29a7c'][i%3],10);for(let r=0;r<6;r++)for(let q=0;q<3;q++)box(x+30+q*64,340-50*(i%3)+r*80,40,46,'#ffe9b8',8)}
  camera(960,lerp(500,540,smooth(s.t/2)),lerp(1.16,1,smooth(s.t/2.4)));
  // giàn giáo + cần cẩu
  for(let i=0;i<9;i++){line(i*250-40,940,i*250-40,250,'#c9608a',12);line(i*250-40,250,i*250+210,480,'#c9608a66',8)}line(-60,250,2000,250,'#c9608a',14);box(-60,930,W+120,300,'#7a4a78');box(-60,930,W+120,20,'#c98ab8');for(let i=0;i<14;i++)poly([[i*150-40,950],[i*150+30,950],[i*150-10,1000],[i*150-80,1000]],'#ffd24a');
  const nhip=12*sin(s.t*5.2),mu=(x,y,r)=>{at(x,y,r,1.25);path('M-70 6C-66-66 66-66 70 6Z','#ffd24a');path('M10-48C46-44 66-26 70 6H36C36-16 26-34 10-48Z','#e0a020');box(-86,0,172,15,'#e0a020',7);box(-9,-56,18,58,'#fff0a8',6);done()};
  // dầm thép họ đang khiêng
  box(-100,318+nhip*.4,W+200,64,'#4a5a9c',6);box(-100,318+nhip*.4,W+200,14,'#7f93d6',4);for(let i=0;i<20;i++)dot(-60+i*110,352+nhip*.4,8,'#2b3570');
  for(let i=0;i<6;i++){const x=60+i*360,y=690+nhip*.4*(i%2?1:.6);if(i===3)continue;const giup=(i===2||i===4)?bump(s.t,a+.3,a+.7,c-.2,c+.3):0,kk=['lam','ngoc','vang','hong','ngoc','lam'][i];
    for(const d of[-1,1])limb(x+d*110,y-60,x+d*(120+(i===2&&d>0||i===4&&d<0?120*giup:0)),390+nhip*.4,170,170,d,dark(TB[kk].c,.15),34);for(const d of[-1,1])line(x+d*52,y+120,x+d*56,936,dark(TB[kk].c,.25),34);
    tbHien(x,y,142,{seed:i+3,k:kk,look:[giup>0?(i===2?.9:-.9):.4*sin(s.t+i),giup>0?.1:-.4],smile:.7,mood:giup>0?.6:0,t:T*.5});mu(x,y-124,.04*sin(s.t*3+i))}
  // tế bào ở giữa: chớm hỏng, cởi mũ, tự gói mình thành túi nhỏ
  const X=1140,Y=690;if(tan<1){if(tan<=.18){for(const d of[-1,1]){line(X+d*52,Y+120,X+d*56,936,'#b5566a',34)}for(const d of[-1,1])limb(X+d*110,Y-60,lerp(X+d*120,X+d*150,doi),lerp(390,Y-150,doi)+(d>0?20*sin(s.t*12)*doi:0),170,170,d,'#b5566a',34);at(X,Y,0,1-tan*.8);keNoiLoan(0,0,142,{k:.45*doi,gai:.3,tua:0,cuoi:0,look:[.2,.1]});mouth(0,42,50,{smile:.6});done();if(doi<1)mu(X,Y-124-doi*0,0)}
    else for(let i=0;i<13;i++){const k=clamp((tan-.18-.02*i)/.7),aa=i/13*TAU,R=40+90*k;g.save();fade(1-pow(k,3));const bx=X+cos(aa)*R*(.5+.5*rand(i+2))+40*sin(k*5+i),by=Y+sin(aa)*R*.7-k*620;dot(bx,by,48-18*k*rand(i),['#ff9f8a','#ffc3b0','#8f9ae0'][i%3]);shine(bx,by,48-18*k,.8);g.restore()}}
  // mũ bay lên rồi rơi xuống người mới
  if(doi>=1||tan>.0){const f=clamp((s.t-a-.1)/(c-a+.1)),my=Y-124-sin(f*PI)*300;if(doi>=1)mu(X,moi>0?Y-124:my,f*TAU)}
  if(moi>0){const x=lerp(1500,X,min(1,moi));for(const d of[-1,1])line(x+d*52,Y+120,x+d*56,936,'#1c9d92',34);for(const d of[-1,1])limb(x+d*110,Y-60,x+d*120,lerp(Y+60,390+nhip*.4,clamp(moi)),170,170,d,'#2fb0a4',34);tbHien(x,Y,142*min(1,.6+.4*moi),{seed:21,k:'ngoc',look:[0,-.5],open:.4,smile:1});if(doi>=1)mu(x,Y-124,.05*sin(s.t*5))}
  done()},
'gen-song-lai'(s){
  const hd=s.at('bỗng hoạt động'),l=s.at('ra lệnh'),nm=s.at('nhà máy')-.7,ks=s.at('kéo sập'),day=outBack((s.t-hd+.15)/.8);
  if(s.t<nm){// nghĩa địa gen trong nhân
    bg('#0f1f4f','#1f4f6f','#3fa38f');dot(1500,230,120,'#e8ffd0');glow(1500,230,420,'#c8ffb0',.5);for(let i=0;i<5;i++)cloud(((i*460+s.t*20)%2400)-200,200+70*(i%2),.8,'#2f5f7f');hills(700,'#163f57',{seed:8,amp:50});camera(lerp(1000,960,s.t/3),540,lerp(1.16,1,smooth(s.t/2.4)));
    for(let i=0;i<4;i++){const x=80+i*560;line(x,760,x+20,430,'#0c2a40',26);for(let j=0;j<4;j++)line(x+8+j*3,600-j*46,x+(j%2?-90:110),520-j*60,'#0c2a40',12)}hills(830,'#1f5f57',{seed:14,amp:26});box(-60,850,W+120,400,'#1f5f57');grass(860,'#2f8070',{h:60});
    const bia=(x,y,sc,r)=>{at(x,y,r,sc);khoi('M-100 0V-170Q-100-260 0-260Q100-260 100-170V0Z','#8fa3b8',{dx:-9,dy:-9,sh:'#5f738c'});g.save();fade(.85);dna(-54,-150,54,-150,{r:26,n:8,w:7,tw:.8,t:0,a:'#5f738c',b:'#5f738c'});g.restore();box(-60,-90,120,9,'#5f738c',4);box(-40,-66,80,9,'#5f738c',4);oval(0,4,140,22,'#17483f');done()};
    bia(230,900,.8,-.08);bia(560,880,.7,.06);bia(1690,900,.85,.07);bia(1400,870,.62,-.05);
    // gen LIF6: cuộn giấy DNA rách, trồi lên, chỉnh cổ áo
    const r0=rand(floor(s.t*18))*6*(s.t<hd?smooth((s.t-hd+1.2)/.8):0);bia(960+r0,900,1.25,-.02-.22*clamp(day));
    if(day>0){const y=lerp(1180,700,day);clip(()=>g.rect(0,-200,W,1100),()=>genLIF(1130,y,1.5,{t:s.t,rh:[86,-20+10*sin(s.t*9)],lh:[-20,-30],look:[s.t>l-.8?-.9:.2,0],open:.3}));for(let i=0;i<9;i++){const u=s.t-hd;const k=clamp(u/.9);if(k<1){dot(1130+(i-4)*40*(1+k),890-220*sin(k*PI)*(.4+.6*rand(i)),13+8*rand(i),'#2f8070')}}oval(1130,896,190,26,'#17483f')}
    const gx=lerp(-260,430,smooth((s.t-l+1.2)/.8));if(gx>-200){nguoiGac(gx,770,1.7,{look:[.9,0],open:s.t>l-.2?1:0,mood:-.3,rh:[104,-10],hold(){line(0,0,60,-6,'#ffd24a',12)}});for(let i=0;i<3;i++){const k=(s.t-l+.1)-i*.16;if(k>0&&k<.8){g.save();fade(1-k/.8);ring(gx+190,750,40+k*260,'#fff2a0',10,-.6,.6);g.restore()}}}
    for(let i=0;i<4;i++){g.save();fade(.22);oval(((i*620+s.t*50)%2700)-300,900+40*(i%2),420,46,'#c8ffd8');g.restore()}done();vignette(.35,'#071a35');return}
  // nhà máy năng lượng = ti thể; gen kéo sập
  const u=s.t-nm,sp=s.t-ks,sap=inCubic(clamp((sp+.05)/.6)),[jx,jy]=shake(sp>-.3?16*exp(-abs(sp-.3)*3):0);nenBao({c:sp>.2?['#4a1f5c','#7a2f6f','#a8486f']:['#8f2a63','#d4487a','#ffab8f']});camera(960+jx,540+jy,lerp(1.1,1,smooth(u/1.2)));
  for(let i=0;i<8;i++)box(-60+i*280,560-50*(i%3),220,600,i%2?'#c24a7a':'#b03f72',60);box(-60,900,W+120,300,'#6d1d56');box(-60,900,W+120,18,'#ff9fb0');
  at(1180,900);for(const d of[-1,1]){at(d*250,0,d*sap*.35,1,1-sap*.5);khoi('M-60 0L-44-560H44L60 0Z','#ffcf7a',{dx:-8,dy:0,sh:'#d9822b'});box(-50,-560,100,26,'#d63a4e',5);box(-54,-380,108,26,'#d63a4e',5);done();if(sap<.5)smoke(d*250,-570,{c:'#ffd9c8',h:260,w:46,sp:.3})}
  at(0,-230+sap*130,sap*.12,1,1-sap*.38);tiThe(0,0,2.9,0,{sang:1-sap});done();if(sp>.05)for(let i=0;i<14;i++){const k=clamp((sp-.02*i)/.9);if(k<1)at(-380+i*58,-300+k*k*330-90*sin(k*PI),k*5+i,1),poly([[-26,-18],[24,-22],[28,16],[-20,22]],i%2?'#ff9b3d':'#c94f3f'),done()}puff(0,-40,sp-.15,{r:620,c:'#ffd0b8',n:16,rise:80,dur:1.5});done();
  const gx=lerp(-260,560,outCubic(u/.8)),keoT=smooth((s.t-ks+.75)/.6);chiDo(gx+130,690,1010,560+sap*180,smooth((u-.6)/.25),{sag:lerp(90,4,keoT),w:15,c:'#ffd24a'});genLIF(gx-90*keoT,720,1.55,{t:s.t,rh:[92+30*(1-keoT),-20],lh:[60,-10],look:[.9,-.2],nghieng:-.32*keoT,mood:-.5});
  done();vignette(.3,'#3a0a3e')},
'to-giay-roi'(s){
  const r=s.at('rơi ra'),mo=s.at('Khám nghiệm')-.25,k64=s.at('sáu mươi bốn'),la=s.at('lành tính'),ko=s.at('không phải tất cả');
  if(s.t<mo){// trong lều dã chiến
    bg('#c9793a','#e8a95c','#ffd99a');for(let i=0;i<8;i++)poly([[960,-160],[i*300-200,1100],[i*300-60,1100]],'#ffffff14');poly([[1180,250],[1560,250],[1700,900],[1050,900]],'#3f9f98');clip(()=>poly2([[1180,250],[1560,250],[1700,900],[1050,900]]),()=>{dot(1400,420,70,'#fff1c4');box(1000,640,800,400,'#e8a94a');veVoiNho(1340,760,330,0,-1);keo(1600,680,.7)});line(960,-20,960,120,'#6b4320',10);at(960,120,.1*sin(s.t*1.7));path('M-60 0H60L40 90H-40Z','#23203a');box(-34,10,68,70,'#ffe88a',8);glow(0,50,300,'#ffe27a',.7);done();
    const [jx,jy]=[0,0];camera(960+jx,540+jy,lerp(1,1.08,s.t/mo));banLam(840);
    const gap=smooth((s.t-.15)/1),f=clamp((s.t-r+.7)/1.5);at(760,770,0,1);hoSo(0,0,1.0,-.04,1-gap*.94,{trong(){for(let i=0;i<6;i++)box(-220,-120+i*42,[300,220,340,180,280,200][i],10,'#d8cbb0',4)}});done();
    const px=lerp(860,1190,smooth(f))+90*sin(f*7)*(1-f),py=lerp(700,560,f)-sin(f*PI)*330;
    domTT(1330,lerp(600,590,f),1.65,{dir:-1,look:[.8,lerp(.6,-.4,sin(f*PI))],mood:f>0?1:0,open:f>0?.5:0,lh:[-60,60],rh:f>.55?[lerp(100,(1330-px-70)/1.65,smooth((f-.55)/.3)),lerp(40,(py-600)/1.65,smooth((f-.55)/.3))]:[110,60+20*gap]});
    if(f>0){at(px,py,lerp(1.2,.06,f)+.5*sin(f*9)*(1-f),lerp(.7,1,f));box(-104,-134,220,284,'#00000030',6);box(-110,-142,220,284,'#fffaf0',6);for(let i=0;i<20;i++)oval(-78+(i%5)*39,-100+floor(i/5)*46,12,14,i%4===2?'#c9d3c9':'#ffb13d');done()}done();vignette(.3,'#4a2410');return}
  // mặt giấy: đúng 80 dấu chân voi, 64 đổi màu; trong đó 11 con có loại ác tính
  const u=s.t-mo,z=lerp(1.18,1,outCubic(u/1.2));bg('#e8a95c','#c9793a');banLam(-60);camera(960,540,z,lerp(-.03,0,outCubic(u/1.2)));box(214,54,1512,1000,'#00000033',10);box(200,40,1512,1000,'#fffaf0',10);for(let i=0;i<14;i++)line(230,110+i*68,1682,110+i*68,'#efe4cc',3);
  const AC=[5,12,20,27,33,41,48,54,59,66,74];let n=0;for(let i=0;i<80;i++){const q=i%10,rr=floor(i/10),x=330+q*140,y=140+rr*111,v=outBack((u-.012*i)/.35),lanh=(i*7+3)%80>=16,ac=AC.includes(i);if(v<=0)continue;const co=lanh||ac,kk=co?smooth((s.t-k64+.35-.012*i)/.3):0,k3=ac?smooth((s.t-ko-.1)/.4):0,nh=kk*(1-k3)*bump(s.t,la-.2,la+.1,la+.3,la+.7);
    const c=mix(mix('#c3cbd6','#ffb13d',kk),SH.d,k3);at(x,y,(i%2?.12:-.12),v*(1+.16*nh+.14*k3));khoi('M-34 8C-40-26 34-28 36 6C38 40-30 44-34 8Z',c,{dx:-3,dy:-4});for(let j=0;j<4;j++)oval(-27+j*18,-30+abs(j-1.5)*5,8,10,c,-.3+.2*j);done()}
  const ph=u-1.2;if(ph>0){const f=clamp(ph/(ko-mo-1.2+.6)),qx=lerp(300,1560,frac(f*2.99)),qy=170+floor(f*2.99)*300;at(qx,qy,.1);line(70,90,150,190,'#5a3417',34);g.save();fade(.3);dot(0,0,104,'#c9f4ff');g.restore();ring(0,0,112,'#c98613',18);shine(0,0,104,.7);done()}
  tag(960,1000,'64 / 80',{p:s.on('sáu mươi bốn',.45),size:92,b:'#7a3a1c'});done();vignette(.28,'#4a2410')},
'khong-mien-nhiem'(s){                           // bầy kẻ nổi loạn dự đoán phủ cả trời, rồi tan, chỉ còn vài đứa thật
  const b=s.at('Nó vẫn có'),c=s.at('ít hơn hẳn'),d=s.at('cỡ người'),hien=smooth((s.t-.2)/1.2),tan=smooth((s.t-c+.2)/1.3);bg('#5b2a7a','#d9567a','#ff9f5c','#ffd98a');dot(1380,600,250,'#fff0b8');glow(1380,600,620,'#ffe08a',.6);clouds(5,{y0:80,y1:360,c:'#ff9fa0',a:.5,seed:41});
  camera(lerp(1040,960,smooth(s.t/2.5)),540,lerp(1.14,1,smooth(s.t/2.5)));
  // bầy bóng "dự đoán"
  for(let i=0;i<46;i++){const x=90+rand(i*2.3)*1760,y=70+rand(i*4.1)*520,r=46+50*rand(i*1.7),k=hien*(1-smooth((tan*1.5-rand(i)*.5)));if(k<=0)continue;g.save();fade(.62*k);at(x,y+14*sin(s.t*1.4+i),.2*sin(s.t+i),1+.5*(1-k));const N=16,p=[];for(let j=0;j<N;j++){const a=j/N*TAU,q=r*(j%2?1.22:.9);p.push([cos(a)*q,sin(a)*q])}smoothPts(p);fill('#4a1548');for(const e of[-1,1])poly([[e*r*.15,-r*.05],[e*r*.5,-r*.3],[e*r*.46,r*.06]],'#ffb08f');curve(-r*.35,r*.28,0,r*.5,r*.35,r*.28,'#ffb08f',r*.09);done();g.restore()}
  hills(820,'#a8486f',{seed:18,amp:40,dx:s.t*30});for(let i=0;i<4;i++)keo(((i*620-s.t*60)%2480+2480)%2480-240,850,.8,'#7a3f6a');hills(930,'#7a2f5f',{seed:4,amp:14,dx:s.t*110});box(-200,960,W+400,300,'#7a2f5f');
  voi(860,985,1.18,{pose:'walk',sp:.5,c:'#8f8fc4',look:[.4,lerp(-.7,.2,tan)],mood:0,mi:.2,voi:[190,300+20*sin(s.t*2)],smile:lerp(.1,.8,tan)});
  // vài khối u thật, bé, bám theo
  for(let i=0;i<3;i++){const k=outBack((s.t-b+.1-i*.18)/.45);if(k>0)keNoiLoan(330-i*130,900-26*abs(sin(s.t*5+i)),46*k,{seed:i+2,tua:.4,cuoi:.5,look:[.8,-.2]})}
  grass(1000,'#5c1f4f',{h:70,n:60});done();vignette(.25,'#3a0a3e')}
});
// thợ sửa DNA (CIRBP về sau dùng lại): mũ hàn, que hàn
function tbTho(x,y,s,d,t,o={}){at(x,y+4*sin(t*9),0,s*-d,s);const c=o.c||'#ffb13d';for(const e of[-1,1])line(e*22,60,e*24,104,dark(c,.35),17);khoi('M-58 0C-62-54-28-66 0-66C32-66 62-52 58 4C56 52 32 72 0 72C-36 72-56 48-58 0Z',c,{dx:-6,dy:-8,rim:4});limb(40,6,o.tx||104,o.ty||-40,46,46,-1,dark(c,.2),17);line(o.tx||104,o.ty||-40,(o.tx||104)+34,(o.ty||-40)-30,'#5b6484',10);limb(-40,6,-70,40,30,30,1,dark(c,.2),17);
  if(o.len){path('M-60-26C-62-104 62-104 60-26Z',o.len);box(-66,-40,132,24,lite(o.len,.45),12);dot(0,-96,18,lite(o.len,.6));eyes(4,-4,13,{gap:2.6,look:[.6,-.2],bc:dark(c,.6)});mouth(4,24,24,{smile:.8,c:dark(c,.6)})}else{path('M-58-20C-60-92 60-92 58-20Z','#5b6484');box(-20,-40,74,48,'#23203a',10);box(-12,-32,58,30,'#6fe3ff',6);mouth(8,30,24,{smile:.8,c:dark(c,.6)})}done()}
// gen LIF6 "sống lại": cuộn giấy rách vá chỉ, mắt lệch
function genLIF(x,y,s,o={}){const {t=T,look=[.2,0],lh=[-86,30],rh=[86,30],open=0,nghieng=0,mood=0}=o;at(x,y+5*sin(t*3),nghieng+.04*sin(t*2),s);for(const d of[-1,1]){line(d*28,110,d*30,164,'#3f8f6f',18);oval(d*34,166,24,10,'#23503f')}limb(-58,10,...lh,48,48,1,'#4fa583',20);
  khoi('M-70-120L-40-136L-16-118L14-138L44-120L72-132V104L48 118L22 104L-6 122L-34 106L-70 118Z','#a8e6b8',{dx:-7,dy:-9,sh:'#5fae86',rim:5});g.save();fade(.75);dna(-44,64,44,64,{r:20,n:8,w:6,tw:.8,t});g.restore();path('M-70-30L-34-14L-52 6L-20 20','#3f8f6f',6);for(let i=0;i<3;i++)line(-62+i*16,-34+i*13,-50+i*16,-10+i*12,'#23503f',4);
  limb(58,10,...rh,48,48,-1,'#5fb892',20);dot(...rh,13,'#a8e6b8');dot(...lh,13,'#a8e6b8');path('M-26 38L0 50L26 38L22 62L0 52L-22 62Z',SH.d);eye(-24,-66,25,{look});eye(30,-62,17,{look});if(mood<0){line(-50,-104,-8,-92,'#23503f',8);line(16,-86,50,-98,'#23503f',8)}mouth(4,-18,46,{open,smile:.7,c:'#23503f'});done()}

// ==== src/50-chuot.js
// ===== CHƯƠNG 6: CHUỘT NHẮT VÀ CHUỘT DŨI (bếp bạc hà – hồng, rồi lòng đất đỏ tím)
function gheGay(x,y,s,o={}){const {lanh=0}=o;at(x,y,lanh?0:-.1,s);const c=lanh?'#c98a4a':'#b5753c';box(-60,-120,120,20,c,6);box(-60,-240,16,130,c,5);box(44,-240,16,130,c,5);for(let i=0;i<3;i++)box(-52,-226+i*34,104,14,lite(c,.2),4);box(-56,-102,16,102,dark(c,.15),4);if(lanh)box(40,-102,16,102,dark(c,.15),4);else{box(40,-102,16,46,dark(c,.15),4);at(48,-52,.35);box(-8,0,16,50,dark(c,.15),4);done();at(48,-54,.2);box(-19,-13,38,26,'#dfe6ee',3);box(-19,-4,38,7,'#aab6c6');done();at(-46,-170,-.3);box(-19,-13,38,26,'#dfe6ee',3);done()}done()}
function venMuc(x,y,r,i,k){if(k<=0)return;at(x,y,i,outBack(k));dot(0,0,r,SH.d);for(let j=0;j<7;j++){const a=j*.9+i,d=r*(1.1+.5*rand(i*3+j));dot(cos(a)*d,sin(a)*d,r*(.14+.2*rand(i+j)),SH.d)}dot(-r*.3,-r*.3,r*.2,'#ff8f9a');done()}
function hamDat(o={}){const {c1='#6b2f4a',c2='#8a3f4f',c3='#a85a4a'}=o;bg(c3,c2,c1);for(let i=0;i<60;i++){const x=rand(i)*2200-140,y=rand(i*3)*1300-100;if(i%4===0)khoi(pathOf(blobPts(x,y,30+40*rand(i*5),{seed:i,t:0,amp:.14,n:8})),'#c97f6a',{dx:-5,dy:-7,sh:'#8f4a4f'});else oval(x,y,16+22*rand(i*7),9+10*rand(i),i%2?'#5a2740':'#b56a5a',rand(i)*3)}}
function long(pts,c='#3a1530',r='#2a0f26'){smoothPts(pts);pen(r,26);smoothPts(pts);fill(c)}       // khoang hầm
function denLong(x,y,s,c='#ffd24a'){at(x,y,.06*sin(T*1.6+x),s);line(0,-70,0,-30,'#2a0f26',6);glow(0,16,170,c,.6);khoi('M-34-20Q-46 16-30 48H30Q46 16 34-20Z',c,{dx:-4,dy:-4});box(-24,-32,48,14,'#7a2f3f',4);box(-24,46,48,12,'#7a2f3f',4);done()}
function tbDia(x,y,rx,ry,c,vien='#eafcff'){oval(x,y+24,rx+16,ry+10,'#00000030');oval(x,y+10,rx+14,ry+8,'#bfe6ee');oval(x,y-6,rx+14,ry+8,vien);oval(x,y-6,rx-8,ry-8,c)}
KZ.enter({'chuot-voi-vang':{type:'push',dir:'left',len:.5},'chuot-dui':{type:'wipe',dir:'down',len:.6},'chat-nhay':{type:'zoom',x:900,y:620,len:.75},'go-chat-nhay':{type:'cut'},'hai-ca-dau':{type:'push',dir:'up',len:.55},'khong-phai-can-nang':{type:'iris',x:960,y:600,len:.6}});
KZ.film({
'chuot-voi-vang'(s){
  const a=s.at('Tế bào ruột')-.2,b=s.at('Sống vội')-.2,n17=s.at('mười bảy lần');
  if(s.t<a){// chuột chạy vọt ra khỏi lỗ tường, đồ đạc bay
    const k=outCubic((s.t-.1)/.7);bg('#9fe3cf','#d2f3dd');for(let r=0;r<7;r++)for(let q=0;q<13;q++)box(q*160-((r%2)*80),r*120-30,152,112,(q+r)%2?'#b8ecd8':'#aee6d2',6);box(-60,800,W+120,60,'#fff6e6');box(-60,860,W+120,300,'#f2a07a');for(let i=0;i<9;i++)poly([[i*240-60,860],[i*240+60,860],[i*240-60,1140],[i*240-220,1140]],'#ffb890');
    camera(960,540,1.02);path('M330 860V600Q330 440 480 440Q630 440 630 600V860Z','#5a2b3f');path('M350 860V604Q350 462 480 462Q610 462 610 604V860Z','#3a1a2e');box(390,330,180,84,'#fff6dd',8);text(480,373,'CHUỘT',38,{c:'#7a2f3f',w:900});
    for(let i=0;i<7;i++){const u=clamp((s.t-.1-i*.05)/1.3);const x=480+u*(500+i*170),y=760-sin(u*PI)*(260+50*(i%3));at(x,y,u*7+i,1.2);if(i%3===0)box(-30,-22,60,44,'#ffd24a',6);else if(i%3===1){dot(0,0,26,'#ff8fa0');dot(0,0,10,'#fff')}else box(-12,-34,24,68,'#8f6cf0',6);done()}
    const nh=abs(sin(s.t*11))*46;for(let i=0;i<3;i++){const u=s.t-.85-i*.5;if(u>0)chuot(500+u*430,985-abs(sin(u*13))*34,.95,{nghieng:.12,look:[.9,-.2],smile:1,t:s.t+i,rh:[82,-90],lh:[24,-80]})}chuot(lerp(420,1080,k)+130*max(0,s.t-.8),950-nh,3.0,{nghieng:.14,look:[.9,0],open:.5,lh:[30+30*sin(s.t*22),-70],rh:[90-30*sin(s.t*22),-80]});for(let i=0;i<5;i++)puff(lerp(420,1080,k)-150-i*90,950,s.t-.15-i*.13,{c:'#fff6e6',r:90,dur:.7});if(k>.2)speedLines({n:16,a:.35,sp:3});done();return}
  if(s.t<b){// hai người chép: chuột đổ 17 vết mực, người 1 vết
    const u=s.t-a,N=17,xong=n17+.6-a;box(0,0,W,H,'#ffc3cf');for(let i=0;i<12;i++)box(i*170,0,80,H,'#ffffff20');poly([[1010,0],[W,0],[W,H],[910,H]],'#7fc6e8');for(let i=0;i<8;i++)poly([[1080+i*130,0],[1140+i*130,0],[1040+i*130,H],[980+i*130,H]],'#ffffff20');poly([[996,0],[1016,0],[916,H],[896,H]],'#fff');
    for(let i=0;i<N;i++)venMuc(90+(i%6)*140+30*(floor(i/6)%2),130+floor(i/6)*140,34+10*rand(i),i,(u-.15-(xong-.3)*i/N)/.2);venMuc(1500,250,42,4,(u-xong*.55)/.3);
    box(-20,900,W+40,200,'#a8506a');poly([[912,900],[W+20,900],[W+20,1100],[894,1100]],'#3a7fa8');
    // chuột gõ máy như bay
    chuot(330,1000,2.5,{look:[.6,.5],mood:-.3,lh:[70,-60+22*abs(sin(u*24))],rh:[116,-62+22*abs(cos(u*24))],smile:.2});box(520,900,330,40,'#7a2f4f',8);at(690,900+4*sin(u*48));box(-110,-90,220,90,'#8f6cf0',14);box(-90,-130,180,50,'#5a3fc0',8);for(let i=0;i<10;i++)dot(-80+(i%5)*40,-60+floor(i/5)*32,12,'#fff6dd');done();for(let i=0;i<8;i++){const k=frac(u*1.7+i/8);at(690+k*260*(i%2?1:-.6),760-sin(k*PI)*330,k*6+i);g.save();fade(1-k*k);box(-42,-54,84,108,'#fffaf0',4);dot(8,-10,14,SH.d);for(let j=0;j<3;j++)box(-28,10+j*13,50,6,'#c9b9d8',3);g.restore();done()}
    folk(3,1330,1010,2.5,{look:[.6,.5],smile:.6,bun:false,rh:[96+14*sin(u*2.2),-64],lh:[-40,-30],hold(){line(0,0,18,-52,'#ffd24a',8)}});box(1470,900,340,40,'#25506f',8);at(1640,890);box(-120,-20,240,24,'#fffaf0',4);path('M-120-20Q-60-50 0-20Q60-50 120-20V-34Q60-66 0-34Q-60-66-120-34Z','#fffaf0');done();
    tag(650,150,'× 17',{p:s.on('mười bảy lần',.4),size:110,b:'#7a2338'});return}
  // nhà chuột: đồ đạc dán băng keo, đàn con chạy qua
  const u=s.t-b;bg('#7a3f5f','#b5607a');for(let i=0;i<14;i++)box(i*150-40,0,70,800,'#ffffff10');box(-60,800,W+120,400,'#e8a05a');for(let i=0;i<14;i++)line(i*170-100,800,i*170-260,1140,'#c97f3f',6);camera(960,540,lerp(1.1,1,smooth(u/1.5)));
  box(180,170,330,250,'#fff6dd',8);clip(()=>g.rect(196,186,298,218),()=>{box(196,186,298,218,'#9fe3cf');chuot(345,410,.8,{t:1})});at(512,170,.5);box(-30,-12,60,24,'#dfe6ee');done();box(1370,560,470,240,'#ffcf5c',12);box(1370,560,470,50,'#fff6e6',12);box(1390,520,130,60,'#fff',18);poly([[1500,610],[1590,610],[1560,800],[1470,800]],'#ff8fa0');at(1600,560,-.25);box(-60,-18,120,36,'#dfe6ee',4);done();       // giường hộp diêm vá
  const den=.3*sin(u*2.4);at(980,-20,den);line(0,0,0,240,'#3a1a2e',8);path('M-90 300Q-80 230 0 230Q80 230 90 300Z','#38cfc0');box(-30,232,30,56,'#dfe6ee');glow(0,320,330,'#ffe88a',.6);done();
  gheGay(1150,940,1.45);const dap=abs(sin(u*8));chuot(860,950,2.2,{look:[.8,.4],mood:.3,rh:[106,-88-16*dap],lh:[40,-70],smile:.5});const bk=smooth((s.t-s.at('xài tạm')+.4)/.5);if(bk>0){line(860+110*2.2,950-92*2.2,1218,866,'#dfe6ee',20*bk)}
  for(let i=0;i<8;i++){const x=-200+((u+.6)*760-i*165);if(x>-190)chuot(x,1075-abs(sin(u*12+i))*34,.85,{nghieng:.12,look:[.9,0],smile:1,t:s.t+i,lh:[20,-70],rh:[80,-80]})}done();vignette(.25,'#3a1a2e')},
'chuot-dui'(s){
  const a=s.at('ngược hẳn'),b=s.at('Không đẹp'),c=s.at('không thấy mặt'),d=s.at('ba mươi năm'),e=s.at('mà thọ')-.35;hamDat();
  if(s.t<e){const pan=smooth((s.t-b+.35)/.8),dao=smooth(s.t/a);camera(lerp(760,1240,pan),lerp(600,560,pan),lerp(1.12,1.06,pan));
    box(-200,-200,2600,330,'#ff9f6b');dot(1500,-10,90,'#fff1c4');box(-200,120,2600,40,'#7ab04a');grass(128,'#8fc455',{h:44,n:80});
    long([[-300,520],[300,440],[800,480],[1250,430],[2000,400],[2300,640],[2000,880],[1200,900],[600,860],[100,900],[-300,860]]);long([[1560,460],[1500,300],[1540,120],[1680,120],[1650,300],[1720,460]]);for(let i=0;i<7;i++)oval(200+i*300,880+14*(i%2),190,40,'#4a1f3a');denLong(420,470,1.1);denLong(1250,450,1.1,'#ff9f6b');
    const x=lerp(150,560,dao);chuotDui(x,866,2.0,{pose:s.t<a?'walk':'stand',sp:3,look:[pan>.3?-.2:.7,0],cap:.12*sin(s.t*20)*(s.t<a),shut:.3});if(s.t<a+.2)for(let i=0;i<10;i++){const k=frac(s.t*2+i/10);dot(x+420+160*k*(rand(i)-.2),800-160*sin(k*PI)*rand(i+3),14*(1-k)+4,'#c97f6a')}
    chuot(1290,868-abs(sin(clamp((s.t-a+.1)/.4)*PI))*70,1.45,{dir:-1,look:[.7,0],mood:s.t>a-.2?1:0,open:s.t>a-.2&&pan<.5?.6:0,rh:[80,-110]});                        // chuột nhắt: người bà con cùng cỡ
    // soi gương, gương nứt
    at(1700,870,0,1.25);box(-14,-60,28,60,'#7a4a2a');oval(0,-190,120,150,'#c98a4a');oval(0,-190,100,130,'#bff0f5');clip(()=>g.ellipse(0,-190,100,130,0,0,TAU),()=>{const w=smooth((s.t-b+.2)/.5);if(w>0)chuotDui(-150+w*40,-100,1.25,{look:[.4,0],shut:.1,smile:1})});const nu=smooth((s.t-b-.35)/.15);if(nu>0)for(const q of[[[0,-190],[-40,-250],[-30,-310]],[[0,-190],[60,-230],[90,-270]],[[0,-190],[30,-130],[20,-70]],[[0,-190],[-60,-160],[-95,-150]]])poly(q.map(([u,v])=>[u*nu,-190+(v+190)*nu]),'#ffffff',5,false);done();
    // mặt trời thò tia xuống, nó kéo nắp hầm lại
    const nang=smooth((s.t-c+.3)/.4),nap=smooth((s.t-c-.25)/.35);if(nang>0&&nap<1){g.save();fade(.6*nang*(1-nap));poly([[1550,130],[1670,130],[1860,900],[1400,900]],vgrad(130,900,'#fff3b0',alpha('#fff3b0',0)));g.restore()}if(nap>0){at(lerp(1850,1610,nap),146);box(-120,-20,240,40,'#8a5a2b',8);for(let i=0;i<4;i++)box(-104+i*56,-14,40,28,'#a96d35',4);done()}done();vignette(.35,'#1f0a1c');return}
  // tiệc sinh nhật: đúng 31 ngọn nến
  const u=s.t-e;camera(960,540,lerp(1.12,1,outCubic(u/1)));long([[-300,200],[400,90],[1000,60],[1600,110],[2250,240],[2250,900],[1500,960],[500,960],[-300,900]],'#4a1f3f');for(let i=0;i<5;i++)denLong(220+i*370,180+30*(i%2),1.1,['#ffd24a','#ff9f6b','#38cfc0'][i%3]);for(let i=0;i<22;i++){const x=i*95;curve(x,120+20*(i%2),x+48,170,x+95,120+20*((i+1)%2),'#ff8fa0',4);poly([[x+30,140],[x+64,140],[x+47,180]],['#ffd24a','#38cfc0','#ff6b57'][i%3])}
  box(-60,900,W+120,300,'#2f1228');for(const[x,sc,dr]of[[180,1.1,1],[1760,1.1,-1],[420,.8,1],[1530,.8,-1]])chuotDui(x,930-24*abs(sin(s.t*6+x)),sc,{dir:dr,look:[.6,-.3],smile:1,rot:-.1*dr});
  at(960,960);oval(0,0,560,44,'#1f0a1c');const tang=(y,w,h,cc)=>{khoi(`M${-w} ${y-h}H${w}V${y}Q0 ${y+30} ${-w} ${y}Z`,cc,{dx:-8,dy:-6});g.beginPath();g.moveTo(-w-8,y-h-8);g.lineTo(w+8,y-h-8);g.lineTo(w+8,y-h+26);const m=round(w/36);for(let i=0;i<m;i++){const z=2*(w+8)/m;g.quadraticCurveTo(w+8-(i+.5)*z,y-h+66,w+8-(i+1)*z,y-h+26)}g.closePath();fill('#fff6e6')};
  const nenA=(x,y,i)=>{const on=(s.t-e-.15-i*.025)>0;box(x-7,y-58,14,60,i%2?'#ff6b57':'#38cfc0',4);if(on){flame(x,y-58,.2,{seed:i});glow(x,y-74,46,'#ffe27a',.5)}};
  for(let i=0;i<17;i++)nenA(-448+i*56,-160,i);tang(0,480,160,'#ff8fa0');for(let i=0;i<14;i++)nenA(-312+i*48,-290,i+17);tang(-160,340,130,'#ffb13d');done();
  chuotDui(870,680-26*abs(sin(s.t*5)),1.5,{look:[.5,.3],smile:1,shut:.15,rot:-.05,cap:.08*sin(s.t*8),dau(){at(80,-152,-.2);poly([[-44,0],[44,0],[0,-110]],'#8f6cf0');for(let i=0;i<3;i++)dot(-14+i*12,-22-i*22,8,'#ffd24a');dot(0,-112,14,'#fff');done()}});tag(1560,480,'> 30 NĂM',{p:s.on('ba mươi năm',.45),size:88,b:'#7a2338'});for(let i=0;i<30;i++){const k=frac(rand(i)+s.t*.35);at(rand(i*3)*W,-40+k*1150,s.t*3+i);box(-9,-6,18,12,['#ffd24a','#ff6b57','#38cfc0','#8f6cf0'][i%4]);done()}done();vignette(.3,'#1f0a1c')},
'chat-nhay'(s){
  const g5=s.at('gấp năm lần'),b=s.at('Tế bào vừa')-.25;const gel=()=>{bg('#ff8fb0','#ffb3a0','#ffe0b0');for(let i=0;i<16;i++)blob(rand(i)*W+30*sin(s.t*.4+i),rand(i*3)*H,90+130*rand(i*5),'#ffffff22',{seed:i,amp:.14});for(let j=0;j<7;j++){g.beginPath();for(let i=0;i<=24;i++){const x=-60+i*86,y=90+j*160+50*sin(i*.5+j*1.7+s.t*.5);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#ffffff38',22);g.beginPath();for(let i=0;i<=24;i++){const x=-60+i*86,y=90+j*160+50*sin(i*.5+j*1.7+s.t*.5);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#e8608a40',6)}};
  const chuoi=(x,y,n,c,p)=>{for(let i=0;i<n;i++){const k=clamp(p*n-i);if(k<=0)break;const X=x+i*62,Y=y+34*sin(i*.55+s.t*2.2);if(i)line(X-62,y+34*sin((i-1)*.55+s.t*2.2),X,Y,dark(c,.25),15);at(X,Y,PI/6+i*.2,k);g.beginPath();for(let a=0;a<6;a++)g.lineTo(cos(a*PI/3)*34,sin(a*PI/3)*34);g.closePath();fill(i%2?c:lite(c,.3));shine(0,0,34,.6);done()}};
  if(s.t<b){gel();camera(lerp(700,960,smooth((s.t-g5+.8)/1.2)),lerp(610,540,smooth((s.t-g5+.8)/1.2)),lerp(1.4,1,smooth((s.t-g5+.8)/1.2)));folk(0,190,520,1.15,{look:[.8,.2],bun:false});chuotDui(230,900,.95,{look:[.8,0],smile:.8});chuoi(470,400,4,'#3a9ddd',smooth((s.t-.1)/.6));chuoi(470,770,20,'#c23d8f',smooth((s.t-g5+.9)/1.3));
    // giọt nhờn chảy
    for(let i=0;i<9;i++){const x=120+i*220,l=90+110*abs(sin(i*2.3))+24*sin(s.t*1.1+i);box(x-28,-120,56,120+l,'#ffd0e0cc',28);dot(x,l,40,'#ffd0e0cc');shine(x,l,40,.8)}done();return}
  gel();const u=s.t-b,ch=s.at('chạm vai')-b,th=s.at('là thôi')-b;camera(960,540,lerp(1.12,1,smooth(u/1.5)));
  // hai tế bào phồng lên, chạm vai, khựng lại, lịch sự lùi
  const ap=smooth(u/ch),lui=smooth((u-ch-.12)/.5),sq=u>ch?.14*exp(-(u-ch)*5)*cos((u-ch)*26):0;for(let q=0;q<5;q++)for(const r of[0,2]){const x=240+q*360+(r?60:0),y=r?960:130;tbHien(x,y,120,{seed:q+r*7,k:q%2?'ngoc':'vang',look:[(960-x)/900,r?-.6:.6],smile:.7})}
  for(const d of[-1,1]){const x=960+d*(lerp(470,205,ap)+lui*62),y=545;tbHien(x,y,205,{seed:d+4,k:d<0?'ngoc':'vang',sx:1-sq,sy:1+sq,look:[-d*(lui>.5?.2:.9),lui>.5?.3:0],smile:lui>.5?.9:.4,mood:u>ch-.1&&u<ch+.5?1:0,open:u>ch-.05&&u<ch+.35?.6:0,shut:u>th&&u<th+.4?1:undefined});
    // khoanh tay
    if(lui>.2){const k=smooth((lui-.2)/.6);limb(x-150,y+60,lerp(x-150,x+50,k),y+118,110,110,-1,d<0?'#1c9d92':'#d99a2a',34);limb(x+150,y+60,lerp(x+150,x-50,k),y+150,110,110,1,d<0?'#25b3a6':'#eab040',34)}else for(const e of[-1,1])limb(x+e*150,y+60,x+e*170+(e===-d?-d*30:0),y-40*(e===-d?1:-1),70,70,e,d<0?'#1c9d92':'#d99a2a',34)}
  if(u>ch)shock(960,545,u-ch,{r:360,c:'#ffffff',dur:.5});const st=outBack((u-th+.1)/.45);if(st>0){at(960,300,0,st*1.15);line(0,40,0,170,'#fff',14);poly(Array.from({length:8},(_,i)=>[cos(PI/8+i*PI/4)*84,sin(PI/8+i*PI/4)*84]),'#fff');poly(Array.from({length:8},(_,i)=>[cos(PI/8+i*PI/4)*72,sin(PI/8+i*PI/4)*72]),SH.d);box(-44,-11,88,22,'#fff',6);done()}done()},
'go-chat-nhay'(s){
  const hut=s.at('rút chất nhờn'),u1=s.at('hóa thành khối u'),n2=s.at('Nhóm khác')-.25,u2=s.at('hóa u như')-.1,m=s.at('Vậy đây')-.25;
  const ban=(xoay)=>{const A=!xoay;bg(...(A?['#2f8f9c','#7fd3c4','#d6f5dc']:['#8a4a9c','#d987b0','#ffd9c0']));for(let i=0;i<6;i++){box(80+i*330,70,250,300,'#ffffff2a',10);for(let j=0;j<4;j++)box(104+i*330+j*54,(A?200:230)-20*(j%2),38,130+20*(j%2),[['#ff8fa0','#ffd24a','#8f6cf0','#fff'],['#38cfc0','#ffd24a','#fff','#ff9f43']][+!A][j],10)}box(-60,820,W+120,400,A?'#eaf6f4':'#fff0e6');box(-60,820,W+120,22,'#fff')};
  if(s.t<m){const hai=s.t>=n2,t0=hai?n2:0,k=smooth((s.t-hut+.25)/1.4),dv=hai?smooth((s.t-u2+.35)/.7):smooth((s.t-u1+.45)/.7);ban(hai);camera(960,lerp(590,540,smooth((s.t-t0)/1.2)),lerp(1.16,1,smooth((s.t-t0)/1.2)));
    if(hai)folk(3,1690,1010,2.1,{dir:-1,look:[.6,.3],bun:false,mood:dv,open:dv*.4,rh:[80,-80-40*dv],c:{top:'#fff6ee'}});else folk(2,230,1010,2.1,{look:[.6,.3],bun:true,rh:[108,-110],lh:[-40,-30],mood:dv,c:{top:'#f4fffd'}});
    const cx=hai?860:1040;tbDia(cx,760,650,230,hai?'#ffd9e6':'#d9f0ee');const muc=hai?1:1-k;
    // gel hồng đầy đĩa rồi bị hút cạn
    if(muc>.01){g.save();fade(.85);oval(cx,752,640*sqrt(muc),220*sqrt(muc),'#ff9fc0');for(let i=0;i<9;i++)oval(cx-420*sqrt(muc)+i*105*sqrt(muc),700+70*(i%3),40*muc,14*muc,'#ffffff88');g.restore()}
    for(let i=0;i<9;i++){const q=i%5,r=floor(i/5),sit=1-muc,x=cx+lerp((q-2+(r?.5:0))*230,(q-2+(r?.5:0))*180,sit),y=lerp(660,690,sit)+r*130,X=i===2;if(X)continue;tbHien(x,y,88,{seed:i+(hai?20:3),k:'hong',look:[dv>.3?(cx-x)/400:.3*sin(s.t+i),dv>.3?.1:0],mood:dv>.3?1:sit*.5,smile:dv>.3?-.4:.6,open:dv>.3?.4:0})}
    keNoiLoan(cx+4*sin(s.t*30)*dv*(1-dv)*4,lerp(660,650,dv),88+62*dv,{k:dv,gai:dv,tua:dv*.7,cuoi:dv,seed:hai?5:2,look:[.2,.2]});shock(cx,650,s.t-(hai?u2:u1)+.1,{r:420,c:'#ffd0b8'});
    if(!hai){// ống hút
      const vao=outCubic(s.t/.5)*(1-smooth((s.t-u1)/.6)),hx=lerp(700,560,0),ex=lerp(300,cx-430,vao),ey=lerp(200,690,vao)+6*sin(s.t*24)*bump(k,0,.1,.9,1);ong(bez([-100,120],[300,-60],[480,360],[ex,ey],24),70,54,'#4a5a9c',{sh:'#2f3a70'});at(ex,ey,.5);box(-38,-10,76,70,'#ffd24a',10);done();for(let i=0;i<10;i++){const q=frac(s.t*1.8+i/10);if(k>0&&k<1)dot(lerp(ex+300*rand(i),ex+20,q),lerp(ey+90*rand(i*3),ey+40,q),26*(1-q)+6,'#ff9fc0')}}
    if(hai){g.save();fade(.7);for(let i=0;i<5;i++)curve(cx-500+i*230,560,cx-430+i*230,520+10*sin(s.t*2+i),cx-360+i*230,560,'#ffffff',8);g.restore()}done();return}
  // túi chứng cứ: ghim lên bảng bằng chỉ nét đứt
  const u=s.t-m,k=outCubic(u/.6);bg('#5f7a3c');bangChung({day:[1,1,0],khan:[1,1,1],gach:[9,9,-1],goc:1});camera(960,540,1);at(1672,lerp(1500,540,k),-.05+.03*sin(s.t*2)*exp(-u),.84);box(-250,-330,520,680,'#00000040',20);box(-260,-340,520,680,'#eafcffee',20);box(-260,-340,520,90,SH.d,20);text(0,-294,'MANH MỐI',62,{w:900,qa:u>.7});khoi('M-120-160H120V-120C170-80 180 200 120 260H-120C-180 200-170-80-120-120Z','#ff9fc0',{dx:-14,dy:-10,sh:'#d95f8f',rim:6});box(-134,-200,268,56,'#8f6cf0',12);for(let i=0;i<8;i++){const X=-105+i*30,Y=40+30*sin(i*.8+s.t*2);dot(X,Y,18,i%2?'#c23d8f':'#e87fb5')}shine(0,40,150,.6);done();
  if(u>.55){g.setLineDash([24,20]);line(350,228,960,112,'#ffb0b8',9);line(960,112,1660,256,'#ffb0b8',9);g.setLineDash([]);ghim(1660,254,SH.c)}const h=outBack((s.t-s.at('chưa phải')+.05)/.5);if(h>0){at(1190,690,.12,h);dot(8,12,170,'#00000035');dot(0,0,170,'#ffd24a');text(0,14,'?',240,{c:'#7a2338',w:900});done()}done()},
'hai-ca-dau'(s){
  const y16=s.at('hai nghìn không trăm'),b=s.at('hai ca đầu'),lat=clamp((s.t-b+.1)/.5),im=smooth((s.t-b)/.8);hamDat({c1:'#2a2350',c2:'#4a3a7a',c3:'#7a4f8f'});
  const gn=smooth((s.t-b+.5)/.7),xg=smooth((s.t-s.at('Hiếm')+.3)/1);camera(lerp(960,1000,xg),lerp(lerp(540,440,gn),560,xg),lerp(lerp(lerp(1.1,1,smooth(s.t/3)),1.28,gn),1.12,xg));long([[-300,300],[500,210],[1300,190],[2250,320],[2250,980],[1300,1010],[400,1000],[-300,980]],'#ffcf8a','#1c1640');g.save();fade(.5);glow(960,560,900,'#fff3c4',.9);g.restore();
  // vườn thú: kính, ống hầm nhựa, người chăm sóc soi đèn
  for(let i=0;i<4;i++){box(60+i*520,420,300,250,'#ffe6b8',24);box(76+i*520,436,268,218,'#c97f5a',20);if(i<3)box(350+i*520,500,240,90,'#ffe6b8cc',30)}for(let i=0;i<4;i++)chuotDui(210+i*520+30*sin(s.t*(1-im*.9)+i),640,.55,{pose:im<.5?'walk':'stand',dir:i%2?-1:1,sp:1.5,t:im<.5?s.t+i:i,shut:im>.5?.8:.3,smile:im>.5?0:.7});
  // bảng số ca
  at(960,360);line(-150,-420,-150,-150,'#3a2a5a',14);line(150,-420,150,-150,'#3a2a5a',14);box(-300,-160,620,360,'#00000035',20);box(-310,-170,620,360,'#23306b',20);box(-290,-150,580,320,'#31438f',14);text(-120,14,'SỐ CA',74,{c:'#ffe0b0',w:900});const so=(n)=>{box(70,-110,190,240,'#fffaf0',12);text(165,16,n,200,{c:n==='0'?'#2a8f7a':SH.d,w:900,qa:lat<=0||lat>=1})};const hh=lat<.5?1-lat*2:lat*2-1;g.save();g.translate(0,10);g.scale(1,max(.03,hh));g.translate(0,-10);so(lat<.5?'0':'2');g.restore();box(60,6,210,6,'#1c2450');done();
  // đàn chuột dũi đang nhảy múa rồi lặng đi
  box(-60,930,W+120,300,'#5a3a6b');for(let i=0;i<5;i++){const x=180+i*390,hai=i===1||i===3;chuotDui(x,990-34*abs(sin(s.t*6+i))*(1-im),.8,{dir:x<960?1:-1,look:[.6,-.6],shut:im>.6?.5:.25,smile:lerp(1,-.1,im),rot:-.12*(1-im)*(x<960?1:-1)});if(hai&&im>.3){const k=outBack((im-.3)/.5);hoaTrang(x+(x<960?120:-120),884,2*k)}}
  const den=smooth((s.t-y16+.3)/.8);if(den>0){const x=lerp(2300,1640,den);folk(1,x,1040,1.7,{dir:-1,look:[.7,0],smile:.2,bun:false,rh:[100,-70],c:{top:'#5f9a86'},hat(){path('M-60-196Q0-262 66-196Z','#2f6f5a');box(-70,-204,150,14,'#24564a',6)},hold(){box(-6,-10,50,20,'#23203a',6);glow(60,0,130,'#fff6c0',.9)}});tag(420,140,'2016',{p:s.on('hai nghìn không trăm',.45),size:88,b:'#7a4f8f'})}done();vignette(.3,'#1c1640')},
'khong-phai-can-nang'(s){
  const b=s.at('Vậy manh mối')-.25,c=s.at('Con nào sống lâu')-.2,gg=s.at('giữ gìn')-.3;
  if(s.t<b){// trên đầu ngón tay, mặc giáp, giơ khiên
    bg('#ffb13d','#ffcf7a','#fff0c0');rays(960,430,{n:18,a:.22,r:1700,c:'#fff7d0'});camera(960,540,lerp(1.18,1,smooth(s.t/2.4)));const y=4*sin(s.t*2);khoi('M700 1300C690 900 730 690 800 620C870 555 1060 555 1130 620C1200 690 1240 900 1230 1300Z','#ffcfa6',{dx:-18,dy:-14,sh:'#e8a07a'});path('M860 628C900 590 1030 590 1070 628C1090 700 1060 760 965 762C870 760 840 700 860 628Z','#ffe6d6');curve(790,960,960,1000,1140,960,'#e8a07a',9);curve(800,1000,960,1036,1130,1000,'#e8a07a',7);
      khoi('M1290 1300C1290 1010 1330 900 1400 860C1480 820 1580 860 1600 940C1620 1050 1600 1200 1600 1300Z','#ffcfa6',{dx:-14,dy:-10,sh:'#e8a07a'});khoi('M330 1300C320 1090 360 970 440 940C520 915 600 960 610 1040C620 1130 610 1230 610 1300Z','#ffc296',{dx:-14,dy:-10,sh:'#dd946c'});
      chuotDui(930,612+y,1.45,{look:[.4,0],shut:.15,smile:.9,dau(){khoi('M-160-120C-140-176 60-176 90-128L86-60C40-84-110-84-158-58Z','#9fb3cc',{dx:-5,dy:-9,sh:'#6d829c',rim:5});for(let i=0;i<5;i++)dot(-130+i*50,-110,7,'#ffd24a');khoi('M100-150C120-206 200-200 206-140L198-116C170-134 130-134 104-118Z','#9fb3cc',{dx:-4,dy:-7,sh:'#6d829c'});path('M150-196Q120-262 60-240Q110-236 132-190Z',SH.d)}});
      const td=s.at('phòng thủ');for(let i=0;i<7;i++){const k=clamp((s.t-td+.5-i*.13)/.35);if(k<=0)continue;const a=-PI*.95+i*.31*1.0,px=940+cos(a)*lerp(1100,400,k),py=520+sin(a)*lerp(900,330,k),bn=k>=1?s.t-td+.5-i*.13-.35:0;if(bn<.7)keNoiLoan(px+cos(a)*bn*900,py+sin(a)*bn*700,46,{seed:i,tua:.4,rot:bn*9});if(bn>0&&bn<.3){ring(940,500,390,alpha('#ffffff',1-bn/.3),16,a-.5,a+.5)}}done();return}
  if(s.t<c){// cân: quả tạ TO nhường chỗ cho đồng hồ cát LÂU
    const u=s.t-b,ng=smooth((s.t-s.at('không chỉ')+.1)/.8),r=lerp(.2,-.2,ng);bg('#1f7f8c','#4fc4b8','#d6f5c0');for(let i=0;i<9;i++)box(i*240-60,0,110,900,'#ffffff12');camera(960,540,lerp(1.1,1,smooth(u/1.4)));box(-60,900,W+120,300,'#14606b');box(-60,900,W+120,18,'#7fe0d0');
    box(700,860,520,60,'#7a4a2a',14);box(930,330,60,540,'#c98a4a',10);dot(960,310,54,'#ffd24a');at(960,310,r);box(-640,-16,1280,32,'#c98a4a',14);dot(-620,0,24,'#ffd24a');dot(620,0,24,'#ffd24a');done();
    for(const d of[-1,1]){const x=960+d*620*cos(r),y=310+d*620*sin(r);line(x,y,x-190,y+260,'#e8c07a',7);line(x,y,x+190,y+260,'#e8c07a',7);path(`M${x-220} ${y+260}H${x+220}Q${x+150} ${y+340} ${x} ${y+340}Q${x-150} ${y+340} ${x-220} ${y+260}Z`,'#ffd24a');
      if(d>0){at(x,y+262);voi(-20,0,.62,{look:[-.6,.2],mood:0,mi:.3,smile:.1});done()}else{at(x,y+258,0,1.05);box(-90,-14,180,18,'#8a4a2a',6);box(-90,-262,180,18,'#8a4a2a',6);path('M-66-244H66C66-170 14-150 12-130C14-110 66-90 66-16H-66C-66-90-14-110-12-130C-14-150-66-170-66-244Z','#eafcffcc');path('M-44-200H44C40-160 10-150 0-132C-10-150-40-160-44-200Z','#ffb13d');path('M-56-18C-50-60 50-60 56-18Z','#ffb13d');line(0,-134,0,-40,'#ffb13d',6);done()}}
    for(const[x,t,on,bb]of[[1580,'TO',1-ng,'#5b6484'],[340,'SỐNG LÂU',ng,SH.d]])tag(x,820,t,{p:1,size:lerp(56,84,on),b:on>.5?SH.d:'#5b6484'});done();return}
  // ông lão chuột dũi chăm đồ đạc bóng loáng
  const u=s.t-c;hamDat({c1:'#5a2f3f',c2:'#8f4f4a',c3:'#c97f5a'});camera(960,540,lerp(1.1,1,smooth(u/1.5)));long([[-300,160],[600,80],[1400,90],[2250,200],[2250,960],[1200,1000],[-300,980]],'#ffe0a8','#4a2030');for(let i=0;i<20;i++)box(i*110-60,160,50,740,'#ffffff30');box(-60,900,W+120,300,'#a8603f');box(-60,900,W+120,18,'#e8a86a');
  // kệ đồ cổ còn nguyên
  box(1240,250,560,650,'#8a4a2a',12);for(let r=0;r<3;r++){box(1264,280+r*210,512,180,'#ffcf8a',6);for(let i=0;i<4;i++){const x=1330+i*122,y=458+r*210;at(x,y);if((i+r)%4===0){box(-34,-90,68,90,'#38a39c',10);dot(0,-50,18,'#fff6dd')}else if((i+r)%4===1){path('M-34 0C-60-60-20-80-22-112H22C20-80 60-60 34 0Z','#d9567a')}else if((i+r)%4===2){dot(0,-44,42,'#fff6dd');ring(0,-44,42,'#c98613',9);line(0,-44,0,-70,'#5a2b3f',6);line(0,-44,18,-36,'#5a2b3f',6)}else{for(let j=0;j<4;j++)box(-36,-24-j*24,72,22,['#8f6cf0','#ffd24a','#ff6b57','#2fb7a8'][j],3)}done();if(frac(s.t*.5+i*.27+r*.4)<.2)spark(x+20,y-84,22*sin(frac(s.t*.5+i*.27+r*.4)*5*PI),'#fff')}}
  gheGay(980,930,2.0,{lanh:1});const la=smooth((s.t-gg)/.5),lx=905+56*sin(s.t*7)*la;chuotDui(470,930,1.9,{look:[.6,-.2],shut:.35,smile:1,dau(){path('M120-122Q170-170 210-120','#fff6e6',14);for(const d of[0,1])ring(146+d*34,-104,17,'#7a2338',5)}});limb(620,800,lx,690,170,170,-1,'#f2a7a0',44);dot(lx,690,24,'#ffd9d2');at(lx+6,690,.2*sin(s.t*7));box(-40,-26,92,52,'#6fd3ff',14);done();if(la>.5)for(let i=0;i<4;i++)spark(900+i*52,560+70*rand(i),18+14*sin(s.t*8+i*2),'#fff');
  denLong(700,200,1.2);done();vignette(.28,'#3a1a24')}
});

// ==== src/60-bac-cuc.js
// ===== CHƯƠNG 7: BẮC CỰC, NHÂN CHỨNG GIÀ NHẤT (băng ngọc lam, cực quang hồng, san hô lửa hàn)
function cucQuang(o={}){const {c=['#0f1f5c','#27408f','#5b6fc4','#ffb8cf']}=o;bg(...c);stars({n:90,a:.8});for(let j=0;j<3;j++){const cc=['#5ff0c8','#ff7fc8','#b8ff9a'][j];for(let i=0;i<150;i++){const x=-20+i*13.2,q=i*.045+T*.35+j*2.1,y=300+j*70+80*sin(q)+34*sin(q*2.7+j),h=(210+90*sin(i*.21+j*2+T*.6)+50*rand(i+j*200));g.save();fade(.42+.22*sin(i*.5+j));box(x,y-h,13.6,h,vgrad(y-h,y,alpha(cc,0),alpha(cc,.55),cc));g.restore()}}}
function nuiBang(x,y,s,seed=1){at(x,y,0,s);poly([[-260,0],[-190,-150],[-90,-110],[-20,-300],[70,-210],[130,-250],[260,0]],'#bfeaf5');poly([[-20,-300],[70,-210],[130,-250],[260,0],[60,0],[20,-140]],'#8fcbe6');poly([[-190,-150],[-90,-110],[-120,0],[-260,0]],'#e6fbff');done()}
function bangTroi(y,o={}){for(let i=0;i<8;i++){const x=((i*330+T*8*(1+i%2))%2640)-300;at(x,y+8*sin(T*1.1+i)+20*(i%2));poly([[-140,0],[-100,-26],[110,-30],[160,-2],[90,30],[-90,34]],'#8fcbe6');poly([[-140,0],[-100,-26],[110,-30],[160,-2],[60,10],[-60,14]],'#f2fdff');done()}}
// thợ hàn CIRBP: đội mũ len
const LEN=['#ff6b57','#8f6cf0','#2fb7a8','#ffb13d','#e8608a'];
const thoHan=(x,y,s,d,t,i=0,o={})=>tbTho(x,y,s,d,t,{len:LEN[i%5],c:['#6fd3ff','#9be8dc','#ffd9a0'][i%3],...o});
const thoNho=i=>layer('thonho'+i,260,260,()=>thoHan(120,150,.9,-1,0,i));
KZ.enter({'bac-cuc':{type:'wipe',dir:'up',len:.6},'mui-lao':{type:'zoom',x:900,y:560,len:.7},'doan-sai':{type:'iris',x:960,y:540,len:.6},'tho-han':{type:'cut'},'cirbp':{type:'zoom',x:960,y:560,len:.6},'hai-cach':{type:'push',dir:'left',len:.55}});
KZ.film({
'bac-cuc'(s){
  const n=s.at('cá voi đầu cong'),b=s.at('Nặng hơn')-.2;
  if(s.t<b){const pho=smooth((s.t-n+.9)/.8),tr=outBack((s.t-n+.1)/.7),[jx,jy]=shake(13*bump(s.t,n-.8,n-.3,n+.4,n+1.2));cucQuang();for(let i=0;i<5;i++)nuiBang(120+i*430,640,.8+.3*(i%2),i);camera(960+jx,540+jy,lerp(1,1.06,s.t/b));
    box(-200,620,2400,40,'#ffffff');g.fillStyle=vgrad(620,1080,'#e6fbff','#9fdcee','#5fb6d8');g.fillRect(-200,630,2400,700);for(let i=0;i<9;i++)oval(120+i*230,700+40*(i%3),150,12,'#ffffffaa');
    // bóng cá voi lướt dưới lớp băng, chỉ đỏ đuổi theo
    if(tr<=.01){const kx=smooth((s.t+.5)/(n+.1));g.save();fade(.5*(1-pho*.5));at(lerp(150,960,kx),lerp(1010,850,kx),-.14,1,.5);const w=30*sin(s.t*2.4);smoothPts([[430,0],[380,-86],[220,-130],[-60,-120],[-300,-46+w*.3],[-420,-20+w*.7],[-560,-120+w],[-530,w],[-570,120+w],[-420,24+w*.7],[-300,50+w*.3],[-60,124],[220,134],[380,90]],true);fill('#1c4f8f');for(const d of[-1,1])poly([[190,d*110],[60,d*250],[-10,d*240],[70,d*110]],'#1c4f8f');done();g.restore();for(let i=0;i<5;i++){const q=frac(s.t*.7+i/5);g.save();fade(.6*(1-q));oval(lerp(150,960,kx)+300-i*40,lerp(1010,850,kx)-70,20+70*q,8+18*q,'#ffffff');g.restore()}}
    // chỉ đỏ chạy trên băng tới chỗ băng phồng
    const p=lerp(.3,1,smooth(s.t/(n-.6)));g.beginPath();for(let i=0;i<=40*p;i++){const k=i/40,x=lerp(-40,960,k),y=1010-250*k+40*sin(k*9);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#00000022',16);g.beginPath();for(let i=0;i<=40*p;i++){const k=i/40,x=lerp(-40,960,k),y=1002-250*k+40*sin(k*9);i?g.lineTo(x,y):g.moveTo(x,y)}pen(PT.chi,11);
    if(tr<=.01){at(960,800);oval(0,0,430*pho,90*pho,'#ffffff');oval(0,-20*pho,360*pho,80*pho,'#d6f5fc');for(let i=0;i<9;i++){const a=i/9*TAU+.3,l=480*pho;if(pho>.3){g.beginPath();g.moveTo(0,-20);g.lineTo(cos(a)*l*.5+14*sin(i),sin(a)*l*.16+8);g.lineTo(cos(a)*l,sin(a)*l*.28);pen('#2b7fae',9*pho)}}done()}
    else{oval(960,850,620,140,'#0c4a8a');oval(960,860,560,116,'#0a2f73');clip(()=>g.rect(0,-400,W,1262),()=>{caVoi(880,lerp(1500,1010,tr),1.9,{loai:'cong',rot:-1.02,dir:1,amp:.2,look:[.5,.5],mi:.18,smile:.9});for(let i=0;i<3;i++){at(lerp(960,1010,1)+(i-1)*150,lerp(900,250-60*(i%2),tr),.3*(i-1));poly([[-120,10],[-80,-40],[70,-46],[130,0],[60,40],[-70,44]],'#8fcbe6');poly([[-120,10],[-80,-40],[70,-46],[130,0],[40,14],[-50,18]],'#f2fdff');done()}});
      for(let i=0;i<11;i++){const x=960+(i-5)*118,y=862+66*sin((i+.5)/11*PI);at(x,y,(i-5)*.12);poly([[-80,0],[-40,-60],[50,-50],[84,4],[30,40],[-50,38]],'#7fc4e2');poly([[-80,0],[-40,-60],[50,-50],[84,4],[0,12]],'#eefcff');done()}
      const u=s.t-n+.1;for(let i=0;i<26;i++){const k=clamp(u/1.5);if(k<1){const a=-PI*(.1+.8*rand(i)),v=500+700*rand(i*3);at(960+cos(a)*v*k,820+sin(a)*v*k+900*k*k,u*6+i);poly([[-22,-14],[18,-20],[24,12],[-14,20]],i%2?'#eefcff':'#8fcbe6');done()}}puff(960,830,u,{r:560,c:'#ffffff',n:16,rise:120,dur:1.3})}
    motes(50,{c:'#fff',a:.8,r:6,dy:.05,dx:.03});done();return}
  // dưới băng: thấy trọn thân, đàn cá voi trắng bé xíu bơi cạnh
  const u=s.t-b;bg('#bff3f5','#4fb8d8','#1a6fb0','#0c3478');for(let i=0;i<9;i++){const x=-60+i*260;poly([[x,-20],[x+270,-20],[x+220,110+50*(i%2)],[x+120,150-60*(i%3)],[x+30,90]],'#eefcff');poly([[x+140,-20],[x+270,-20],[x+220,110+50*(i%2)],[x+120,150-60*(i%3)]],'#a8dff0')}lightShafts({a:.28,h:1000,y:90});hills(1010,'#0a2a66',{seed:9,amp:40});for(let i=0;i<5;i++)curve(-60,200+i*40,900,150+i*60+40*sin(s.t*.6+i),2000,210+i*44,i%2?'#ff9fd066':'#7fffd466',14);
  camera(lerp(1120,960,smooth(u/1.6)),540,lerp(1.25,1,smooth(u/1.6)));caVoi(lerp(860,1010,u/(s.d-b)),610,1.72,{loai:'cong',amp:1,sp:.3,look:[.3,.1],mi:.25,smile:.9});for(let i=0;i<5;i++){const x=300+i*330+u*70,y=300+60*sin(i*2)+12*sin(s.t*2+i);at(x,y,0,.42);khoi('M160 0C150-60 60-76-40-60C-120-46-180-20-220-6L-270-46L-262 0L-270 46L-220 8C-120 50 130 60 160 0Z','#eefcff',{dx:-4,dy:-9,sh:'#a8cfe6'});eye(104,-14,9,{look:[.3,.8]});curve(120,14,138,20,156,8,'#7f9fc0',5);done()}
  bubbles(22,{a:.5});tag(460,900,'> 80 TẤN',{p:s.on('tám mươi tấn',.45),size:88,b:'#1b4f9c'});tag(1480,900,'> 200 NĂM',{p:s.on('hai trăm năm',.45),size:88,b:'#c23d8f',r:.03});done()},
'mui-lao'(s){
  const b=s.at('Một con khác')-.25,c=s.at('Nếu đúng')-.25;
  if(s.t<b){// cận sườn: rọi đèn thấy mũi lao cũ nằm trong lớp mỡ
    const k=smooth((s.t+.2)/1.8),r=s.at('một trăm năm');bg('#28336a','#3a4a86');camera(lerp(900,960,k),540,lerp(1.18,1,k));box(-100,-100,2200,380,'#3a4a86');for(let i=0;i<40;i++){g.save();fade(.35);oval(rand(i)*W,rand(i*3)*250,30+30*rand(i),12,'#6d80bd',.2);g.restore()}line(-100,34,2000,20,'#a9b8e6',7);for(let i=0;i<3;i++)line(300+i*420,60+i*30,440+i*420,130+i*20,'#a9b8e6',6);
    smoothPts([[-600,300],[-100,280],[400,262],[960,290],[1500,262],[2020,284],[2600,300],[2600,1300],[-600,1300]],true);fill('#ffd9c4');smoothPts([[-600,350],[-100,330],[400,312],[960,340],[1500,312],[2020,334],[2600,350],[2600,900],[2020,900],[1500,930],[960,905],[400,935],[-100,900],[-600,900]],true);fill('#fff0dc');for(let r=0;r<6;r++)for(let q=0;q<17;q++){const x=q*124+(r%2?62:0)-20,y=400+r*92;blob(x,y,50,'#ffe3bf',{seed:r*20+q,amp:.08,t:0});dot(x-12,y-14,12,'#fffaf0')}g.fillStyle='#e8787a';g.fillRect(-100,925,2200,400);for(let i=0;i<14;i++)curve(-100,950+i*22,900,930+i*26,2020,960+i*22,'#c9505f',5);
    // mũi lao: đầu sắt, chuôi ngà
    const x=960,y=620;glow(x,y,lerp(200,620,k),'#fff6b8',.75);at(x,y,-.32+.02*sin(s.t*2),1.25);oval(0,8,360,86,'#e8a98a88');khoi('M340 0L190-74L214-20H-60V20H214L190 74Z','#8a93ad',{dx:-6,dy:-9,sh:'#5b6484',rim:5});for(let i=0;i<6;i++)oval(20+i*50,8*(i%2?1:-1),16,7,'#b5653c',.3);khoi('M-60-28H-330Q-352 0-330 28H-60Z','#f0dcae',{dx:-5,dy:-8,sh:'#c9a86a'});for(let i=0;i<5;i++)line(-300+i*46,-24,-290+i*46,24,'#a8834a',5);for(let i=0;i<4;i++)line(-76+i*9,-30,-76+i*9,30,'#7a2f3f',6);done();
    // nhíp của người nghiên cứu
    const nh=outCubic((s.t-r+.6)/.7),hx=lerp(1900,1290,nh),hy=lerp(-160,470,nh);for(const d of[-1,1])poly([[hx+d*4,hy+60],[hx+120+d*26,hy-240],[hx+160+d*26,hy-230],[hx+22+d*6,hy+66]],'#dfe6ee');limb(2000,-260,hx+150,hy-250,330,330,1,'#5f9a86',90);dot(hx+150,hy-250,56,'#6fd3ff');dot(hx+118,hy-216,24,'#6fd3ff');dot(hx+190,hy-206,24,'#6fd3ff');
    tag(420,170,'≈ 100 NĂM',{p:s.on('một trăm năm trước',.45),size:84,b:'#7a2338'});done();vignette(.3,'#1a1440');return}
  if(s.t<c){// con mắt: thời gian trôi ngược trong mắt nó
    const u=s.t-b,L=c-b,k=u/L;bg('#303d78');for(let i=0;i<60;i++){g.save();fade(.35);oval(rand(i)*W,rand(i*3)*H,40+50*rand(i),16+10*rand(i*2),'#6d80bd',.3);g.restore()}camera(960,540,lerp(1,1.16,smooth(k)));for(let i=0;i<5;i++)curve(300+i*40,180-i*36,960,-30-i*50,1620-i*40,190-i*36,'#28336a',22);for(let i=0;i<4;i++)curve(280+i*50,900+i*40,960,1090+i*46,1640-i*50,890+i*40,'#28336a',20);
    oval(960,540,700,500,'#1f2854');oval(960,540,640,440,'#eef6fb');dot(960,540,420,'#4a3a2a');dot(960,540,400,'#7a5a34');for(let i=0;i<44;i++){const a=i/44*TAU;line(960+cos(a)*230,540+sin(a)*230,960+cos(a)*385,540+sin(a)*385,i%2?'#a8834a':'#5a4024',9)}dot(960,540,300,'#0f1a3f');
    clip(()=>g.arc(960,540,292,0,TAU),()=>{const m=[['#6fd3ff','#cdf3ff'],['#ff9f6b','#ffe0a0'],['#8f6cf0','#ffb8cf']],q=k*3,j=min(2,floor(q)),f=smooth((q-j-.72)/.28);const tau=(i,dx)=>{const cc=m[i];g.fillStyle=vgrad(240,840,...cc);g.fillRect(600+dx,200,760,700);g.save();g.translate(dx,0);water(640,['#1f7fb8','#b5607a','#3a3a8f'][i],{amp:9});at(960,650+8*sin(s.t*2),.04*sin(s.t*1.6),1);
        if(i===0){path('M-190-20H200L160 50H-150Z','#e8505f');box(-90,-110,180,90,'#fff');for(let e=0;e<4;e++)dot(-62+e*42,-66,13,'#3a9ddd');box(20,-170,46,62,'#ffd24a');line(-60,-110,-60,-190,'#5b6484',8)}else if(i===1){path('M-200-10H190L150 54H-170Z','#4a2f3f');box(-70,-70,170,60,'#c98a4a');box(-20,-190,48,120,'#23203a');for(let e=0;e<5;e++){const w=frac(s.t*.5+e/5);g.save();fade(1-w);dot(4-w*150,-200-w*80,22+34*w,'#5a4a5a');g.restore()}line(130,-70,130,-180,'#4a2f3f',8)}else{path('M-190-20C-120 0 120 0 200-34L150 50H-150Z','#7a4a2a');line(0,-20,0,-250,'#5a3417',11);path('M10-240Q130-160 120-50H10Z','#fff6dd');path('M-10-230Q-110-150-120-50H-10Z','#f0dcae');for(let e=0;e<3;e++)curve(14,-190+e*48,70,-180+e*48,112-e*2,-166+e*48,'#d9b96a',4)}done();g.restore()};tau(j,-f*700);if(f>0&&j<2)tau(j+1,700-f*700)});
    dot(850,410,62,'#ffffff');dot(1080,690,24,'#ffffffaa');const cp=bump(frac(u/1.35)*1.35,.98,1.1,1.14,1.3);if(cp>0){clip(()=>g.ellipse(960,540,672,472,0,0,TAU),()=>{const yl=40+560*cp;g.beginPath();g.moveTo(200,0);g.lineTo(200,yl-120);g.quadraticCurveTo(960,yl+200,1720,yl-120);g.lineTo(1720,0);g.closePath();fill('#303d78');g.beginPath();g.moveTo(200,yl-120);g.quadraticCurveTo(960,yl+200,1720,yl-120);pen('#1f2854',24)})}
    tag(960,905,'≈ 211 TUỔI',{p:s.on('hai trăm mười một',.45),size:92,b:'#c23d8f'});done();return}
  // bờ biển thời trước 1802: cá voi con bơi ngang, trên bờ cờ lọng, trống
  const u=s.t-c;bg('#ff8f6b','#ffc98f','#fff0c0');dot(420,300,130,'#fff6d0');glow(420,300,400,'#fff0b0',.6);clouds(5,{y0:90,y1:290,c:'#fff3dc',seed:52});peaks(600,'#c97f8a',{n:5,h:230,snow:null,seed:13,sh:'#b56a7a'});camera(lerp(1060,960,smooth(u/1.8)),540,lerp(1.12,1,smooth(u/1.8)));
  box(1000,470,1100,330,'#e0a85a');hills(610,'#6fae58',{seed:3,amp:10,base:640});
  const mai=(x,y,w,h)=>{path(`M${x-w-56} ${y}Q${x-w*.6} ${y-14} ${x-w*.62} ${y-h}H${x+w*.62}Q${x+w*.6} ${y-14} ${x+w+56} ${y}Q${x+w+20} ${y+22} ${x+w} ${y+20}H${x-w}Q${x-w-20} ${y+22} ${x-w-56} ${y}Z`,'#d9553f');for(let i=-7;i<8;i++)line(x+i*w*.085,y-h+6,x+i*w*.135,y+12,'#b03f32',5);box(x-w*.64,y-h-14,w*1.28,18,'#ffd24a',6)};
  at(1400,700);box(-380,-60,760,120,'#c9956a',4);box(-400,-74,800,20,'#e8c08a',4);box(-300,-220,600,150,'#8a2f2f');for(let i=0;i<7;i++)box(-300+i*94,-220,26,150,'#c9503f',4);mai(0,-216,330,86);box(-190,-370,380,74,'#8a2f2f');for(let i=0;i<5;i++)box(-190+i*89,-370,20,74,'#c9503f',4);mai(0,-366,220,80);done();
  for(let i=0;i<5;i++){const x=1000+i*200;line(x,770,x,560,'#7a4a2a',8);const f=10*sin(s.t*5+i);path(`M${x} 564C${x+40} ${552+f} ${x+70} ${590-f} ${x+116} ${572+f}L${x+100} ${612+f}L${x+116} ${652+f}C${x+70} ${668-f} ${x+40} ${634+f} ${x} 646Z`,i%2?'#ffd24a':'#d63a4e')}
  for(let i=0;i<9;i++)nguoiTi(1010+i*106,786,2.1,i,{gio:i%3===0,du:i%4===1});
  water(790,'#2fa3b8',{amp:13});const jj=clamp((u-.15)/2),vq=lerp(120,820,jj)+max(0,u-2.15)*60,ny=jj<1?1010-470*sin(jj*PI):930;caVoi(vq,ny,.8,{loai:'cong',amp:1,sp:.7,rot:-.62*cos(jj*PI)*(jj<1),look:[.8,-.5],smile:1});g.save();fade(.62);water(860,'#1f86a8',{amp:15});g.restore();burst(330,860,u-.3,{c:['#fff','#bff3ff'],r:260,n:22});burst(980,860,u-1.8,{c:['#fff','#bff3ff'],r:320,n:28,size:20});water(980,'#17688f',{amp:16});
  tag(520,170,'TRƯỚC 1802',{p:s.on('Gia Long',.45,.5),size:84,b:'#8a2f2f'});done();vignette(.2,'#5a1f3f')},
'doan-sai'(s){
  const sai=s.at('Sai'),b=s.at('Trong phòng')-.25,it=s.at('cần ít')-.1;
  if(s.t<b){// trạm gác: hai mươi cái móc mũ, chỉ một chiếc có chủ
    const mo=outBack((s.t-s.at('thuê')+.15)/.5),[jx,jy]=shake(s.t>sai-.05?14*exp(-(s.t-sai+.05)*5):0);bg('#1f5f7f','#3fa9c4','#a8e6e0');camera(960+jx,540+jy,lerp(1.02,1.1,s.t/b));for(let i=0;i<13;i++)box(i*160-40,0,80,840,'#ffffff12');box(-60,840,W+120,300,'#164a66');box(-60,840,W+120,18,'#8fe0e6');
    box(560,120,1180,740,'#0f3a52',14);box(584,144,1132,700,'#ffe0a0');for(let i=0;i<9;i++)box(584+i*126,144,63,700,'#ffd58a');for(let i=0;i<20;i++){const x=650+(i%10)*110,y=230+floor(i/10)*120;line(x,y,x+20,y+14,'#8a5a2b',9);dot(x,y,8,'#8a5a2b');if(i===13){at(x+12,y+38,0,.62);path('M-56 2C-54-48 54-52 58 0C30-14-28-14-56 2Z','#1f6fae');path('M-60 6C-30-18 34-18 62 6C44 14 20 8 0 8C-22 8-44 14-60 6Z','#123c6a');done()}}
    // một người gác ngồi đan len; mạng nhện ở góc
    for(let i=0;i<5;i++)curve(1716,150+i*46,1650-i*12,170+i*30,1716-i*56-20,144,'#ffffffcc',4);line(1716,144,1560,300,'#ffffffcc',4);
    box(1090,740,190,30,'#8a5a2b',8);box(1104,770,20,74,'#6b4320');box(1246,770,20,74,'#6b4320');nguoiGac(1185,640,1.45,{look:[s.t>s.at('như voi')?-.9:0,.4],lh:[-26,30+8*sin(s.t*7)],rh:[26,30-8*sin(s.t*7)],mood:s.t>s.at('như voi')?1:0});line(1140,672,1210,700+10*sin(s.t*7),'#ffd24a',7);line(1230,672,1160,700-10*sin(s.t*7),'#ffd24a',7);khoi('M1140 706H1232L1244 800Q1190 830 1130 800Z','#ff6b57',{dx:-4,dy:-6});
    // cửa bật mở
    at(584,144);g.scale(max(.05,1-.95*clamp(mo)),1);box(0,0,560,700,'#c9503f',6);box(40,40,480,270,'#a83a34',6);box(40,360,480,290,'#a83a34',6);dot(500,350,24,'#ffd24a');done();if(mo<.9){at(1716,144);g.scale(-max(.05,1-.95*clamp(mo)),1);box(0,0,574,700,'#c9503f',6);box(40,40,490,270,'#a83a34',6);box(40,360,490,290,'#a83a34',6);dot(520,350,24,'#ffd24a');done()}
    const lui=smooth((s.t-sai+.1)/.35);domTT(lerp(330,250,lui),610,1.7,{look:[.9,.05],lh:[-70,50],rh:[lerp(130,80,lui),lerp(-10,-60,lui)],open:lui>.5?.6:.2,mood:lui,smile:lerp(1,-.4,lui),mu:-.05-.3*lui});
    if(s.t>sai-.05){const k=outBack((s.t-sai+.05)/.25);at(960,470,-.1,k);line(-190,-190,190,190,SH.d,74);line(190,-190,-190,190,SH.d,74);line(-190,-190,190,190,'#ff8f9a',18);line(190,-190,-190,190,'#ff8f9a',18);done()}done();return}
  // phòng thí nghiệm: hai cánh cửa chốt; búa gõ, bên cá voi bung sớm hơn (5 chốt và 3 chốt)
  const u=s.t-b,h0=.9,buoc=(s.d-b-1.5)/5;bg('#5b3fb0','#b56ac4','#ffc3cf');for(let i=0;i<14;i++)box(i*150-40,0,70,900,'#ffffff10');camera(960,500,lerp(1.03,.97,smooth(u/1.2)));box(-60,900,W+120,300,'#3d2a80');box(-60,900,W+120,18,'#c3aaff');
  for(const[cx,N,id]of[[520,5,0],[1400,3,1]]){const go=clamp((u-h0)/buoc,0,N),vo=floor(go),bung=id?smooth((u-h0-3*buoc)/.35):0;box(cx-330,130,660,770,id?'#1b4f9c':'#c9763f',16);box(cx-296,164,592,736,'#1c1140',10);
    if(bung>0){clip(()=>g.rect(cx-296,164,592,736),()=>{glow(cx,560,500,SH.c,.9);keNoiLoan(cx,560,150*bung+20,{seed:4,open:.6,look:[-.4,.1]})})}
    g.save();g.translate(cx-296,0);g.scale(1-.9*bung,1);box(0,164,592,736,id?'#6fb8e6':'#ffcf9f',8);box(36,200,520,660,id?'#8fd0f0':'#ffdcb8',8);
    for(let j=0;j<N;j++){const y=lerp(270,790,N===1?.5:j/(N-1)),dd=j<vo,k=dd?clamp((u-h0-(j+1)*buoc)/.7):0;box(430,y-32,100,64,'#5b6484',8);if(!dd)box(330,y-20,260,40,'#cfd6e4',10);else if(k<1){at(430+k*160,y+k*k*700-k*160,k*7);box(-120,-20,240,40,'#cfd6e4',10);done()}dot(480,y,14,dd?SH.c:'#38cfc0')}g.restore();
    if(id===0)folk(1,cx-90,650,.9,{bun:false,mood:vo>1?1:0,look:[.5,.2],smile:.5});else if(bung<.3)caVoi(cx-90,520,.33,{loai:'cong',lod:1,mood:1});
    // búa
    const f=frac(go),dang=go>0&&go<N||u<h0+.1,sw=u<h0?-.5:lerp(-.9,.35,pow(f,3)),j=min(N-1,vo),y=lerp(270,790,j/(N-1));if(dang){at(cx+330,y+130,sw);line(0,0,0,-250,'#8a4a2a',22);box(-90,-300,150,84,'#ffd24a',10);box(-90,-300,34,84,'#e0a020',10);done()}if(go>=1&&f<.18&&go<N+.1)burst(cx+190,lerp(270,790,max(0,vo-1)/(N-1)),f*buoc,{r:170,n:14,c:['#fff','#ffd24a']})}
  tag(520,70,'NGƯỜI',{size:58,b:'#a8501f'});tag(1400,70,'CÁ VOI ĐẦU CONG',{size:58,b:'#1b4f9c',r:.02});done();vignette(.22,'#1c1140')},
'tho-han'(s){                                    // cầu treo DNA đứt đôi; đội thợ kéo lại, hàn kín
  const d=s.at('đứt đôi'),n=s.at('nối lại'),k=s.at('nên cú hỏng')-.2,dut=outCubic((s.t-d+.05)/.45),keoL=inOut((s.t-d-.75)/(n+.35-d-.75)),ho=130*dut*(1-keoL),han=bump(s.t,n+.1,n+.3,k,k+.3),xong=smooth((s.t-n-.9)/.4),[jx,jy]=shake(12*exp(-max(0,s.t-d)*4)*(s.t>d));
  bg('#ff7f6b','#ffb38a','#ffe3b0');dot(960,360,170,'#fff3cf');glow(960,360,560,'#fff0b8',.6);clouds(7,{y0:120,y1:460,c:'#ffd9c0',seed:62,a:.8});peaks(760,'#c9608a',{n:5,h:330,snow:null,seed:4,sh:'#b34f7a'});camera(960+jx,lerp(500,540,smooth(s.t/2))+jy,lerp(1.12,1,smooth(s.t/2)));
  for(let i=0;i<4;i++)cloud(((i*640+s.t*40)%2700)-300,900+50*(i%2),1.6,'#ffe9d6');
  for(const e of[-1,1]){const x=960+e*820;poly([[x-e*160,460],[x+e*400,440],[x+e*400,1200],[x-e*40,1200],[x-e*90,800]],e<0?'#7a3f7f':'#6b3575');box(min(x-e*170,x+e*400),440,570,30,'#4fb89a',8);line(x,460,x,150,'#4a2a5f',34);line(x+e*110,460,x+e*110,150,'#4a2a5f',34);box(min(x-20,x+e*110-20),190,150,22,'#7a4f9c',6);
    g.beginPath();g.moveTo(x,160);g.quadraticCurveTo(960+e*330,420,960+e*(ho+6),470+ho*.9);pen('#4a2a5f',11);for(let i=1;i<8;i++){const q=quad([x,160],[960+e*330,420],[960+e*(ho+6),470+ho*.9],i/8);line(q[0],q[1],q[0],600+ho*.6*(i/8)*(i/8),'#4a2a5f',5)}}
  // hai nửa DNA
  for(const e of[-1,1]){const x0=960+e*860,x1=960+e*ho;dna(x0,620,x1,620+ho*.95,{r:70,n:20,w:19,tw:2,t:0,ph:e<0?0:PI*0,sp:0});if(ho>4)for(const y of[-60,60])poly([[x1,620+ho*.95+y-18],[x1-e*34,620+ho*.95+y],[x1,620+ho*.95+y+18]],'#ffe27a')}
  if(s.t>d-.05){burst(960,630,s.t-d+.05,{r:520,n:36,c:['#ffd24a','#ff6b57','#45d6c4','#fff'],grav:300,dur:1.2});shock(960,630,s.t-d+.05,{r:620})}
  // đội thợ kéo dây
  for(const e of[-1,1])for(let i=0;i<4;i++){const vao=outCubic((s.t-d-.2-i*.08)/.6);if(vao<=0)continue;const x=960+e*(ho+ (keoL<1?250:220)+i*118),y=lerp(-120,505+8*sin(s.t*8+i)*(keoL>0&&keoL<1),vao);const di=inCubic((s.t-k-.1-i*.05)/.8);if(di<1)thoHan(x+e*di*300,y-(xong>.5?20*abs(sin(s.t*7+i)):0)-di*800,1.12,e,s.t+i,i+(e>0?2:0),{tx:keoL<1?96:110,ty:keoL<1?30:-30-60*xong})}
  if(dut>=1&&keoL<1&&s.t>d+.8)for(const e of[-1,1])line(960+e*(ho+10),620+ho*.95-50,960+e*(ho+560),540,'#ffd24a',11);
  if(han>0){for(let i=0;i<16;i++){const a=rand(i+floor(s.t*24))*TAU,l=60+170*rand(i*3+floor(s.t*24));line(960+cos(a)*30,620+sin(a)*60,960+cos(a)*l,620+sin(a)*l,i%2?'#fff':'#ffe27a',6*han)}glow(960,620,300,'#fff6c0',han)}
  if(xong>0)for(let i=0;i<5;i++)spark(860+i*50,540+26*(i%2),26*abs(sin(s.t*4+i)),'#fff');
  // tàu bào quan chạy qua cầu; một đám lửa hỏng bị dập
  const tx=(s.t-k)*620;if(s.t>k)for(let i=0;i<5;i++){const x=-80+tx-i*210;if(x>-200)xeTui(x,508,1.35,i,1)}
  done()},
'cirbp'(s){
  const v=s.at('Cá voi đầu cong')-.25,l=s.at('Gặp lạnh')-.25,tr=s.at('gấp cả trăm');
  if(s.t<v){// thẻ tên thợ hàn
    bg('#0f5f7a','#2fa3b8','#bff0ea');for(let i=0;i<12;i++)box(i*170-20,0,85,H,'#ffffff10');camera(960,540,lerp(1.14,1,outCubic(s.t/1.2)));for(let i=0;i<4;i++){at(140+i*550,240,s.t*(i%2?.5:-.5));for(let q=0;q<10;q++){g.save();g.rotate(q*TAU/10);box(-22,-150,44,60,'#ffffff26',8);g.restore()}ring(0,0,86,'#ffffff26',50);done()}box(-60,880,W+120,300,'#0c4258');box(-60,880,W+120,18,'#7fe0e6');
    thoHan(720,560,3.6,-1,s.t,0,{tx:112,ty:-34+10*sin(s.t*8)});for(let i=0;i<12;i++){const f=floor(s.t*22),a=rand(i+f)*TAU,q=60+130*rand(i*3+f);line(1236,335,1236+cos(a)*q,335+sin(a)*q,i%2?'#fff':'#ffe27a',7)}glow(1236,335,240,'#fff6c0',.8);
    const p=outBack((s.t-s.at('đạm tên')+.1)/.6);if(p>0){at(1420,lerp(-300,670,p),.06+.03*sin(s.t*2));line(0,-900,-60,-170,'#d63a4e',14);line(0,-900,60,-170,'#d63a4e',14);box(-240,-176,490,360,'#00000030',20);box(-250,-186,490,360,'#fffaf0',20);box(-250,-186,490,84,'#1b4f9c',20);text(0,-142,'THỢ SỬA DNA',50,{w:900,qa:p>.95});text(0,-10,'CIRBP',122,{c:'#1b4f9c',w:900,qa:p>.95});dna(-190,112,190,112,{r:32,n:14,w:11,tw:1.6,sp:.25,a:'#1b4f9c',b:'#3a9ddd'});done()}done();return}
  // đúng 100 thợ bên cá voi, 1 thợ bên loài khác; lạnh thì cửa mở, thêm thợ
  const u=s.t-v,lanh=smooth((s.t-l)/.8);bg(mix('#7f6cf0','#4a7fd8',lanh),mix('#c3aaff','#a8dcf5',lanh),mix('#ffd9e6','#eafcff',lanh));for(let i=0;i<13;i++)box(i*160-20,0,80,800,'#ffffff14');camera(lerp(660,960,smooth((s.t-tr+.9)/1)),540,lerp(1.4,1,smooth((s.t-tr+.9)/1)));box(-300,830,2500,400,'#4a3a9c');box(-300,830,2500,18,'#fff');
  // bên trái: chuột và 1 thợ
  box(40,200,430,640,'#fff6e6',14);box(64,224,382,592,'#ffd58a',8);chuot(240,812,1.35,{look:[.4,-.3]});thoHan(255,330,.85,-1,s.t,3);
  // bên phải: 100 thợ trên giàn, sau lưng là cá voi
  caVoi(1260,300,1.05,{loai:'cong',look:[-.5,.8],smile:1,lod:1,amp:.5});for(let r=0;r<5;r++)box(560,528+r*120,1330,16,'#7a5bd8',4);
  for(let i=0;i<100;i++){const q=i%20,r=floor(i/20),p=outBack((s.t-tr+.55-i*.011)/.35);if(p<=0)continue;const x=600+q*65,y=486+r*120-(8*abs(sin(s.t*6+i)));g.save();g.translate(x,y);g.scale(p*.44,p*.44);g.drawImage(thoNho(i%5),-120,-150);g.restore()}
  tag(1010,130,'× 100',{p:s.on('cả trăm lần',.45),size:110,b:'#c23d8f'});
  if(lanh>0){// gió tuyết, cửa bên phải bật ra, thợ mới ùa vào
    for(let i=0;i<60;i++){const x=W-frac(rand(i)+s.t*(.35+.3*rand(i*2)))*(W+200)+60,y=frac(rand(i*3)+s.t*.12)*H;g.save();fade(lanh);dot(x,y,5+9*rand(i*5),'#fff');g.restore()}for(let i=0;i<8;i++){const y=235+i*108,f=frac(s.t*.9+i*.3);g.save();fade(.6*lanh*sin(f*PI));curve(W-f*1900,y,W-f*1900+140,y-40,W-f*1900+330,y,'#fff',9);g.restore()}
    for(let i=0;i<7;i++){const k=(s.t-s.at('gọi thêm')+.25)-i*.13;if(k>0){const x=lerp(2100,560+i*215,outCubic(k/1.1));thoHan(x,980-34*abs(sin(k*11))*(k<1.1),1.12,1,s.t+i,i)}}for(let i=0;i<10;i++){const x=540+i*150;if(x>680&&x<1330)continue;poly([[x,16+0],[x+60,16],[x+30,(70+50*(i%3))*lanh]],'#eafcff')}}
  done()},
'hai-cach'(s){
  const c2=s.at('Cá voi đầu cong')-.2,g3=s.at('cùng dập')-.35,k=outCubic((s.t-c2)/.55),gop=smooth((s.t-g3)/.5);
  const trai=()=>{g.fillStyle=vgrad(0,H,'#ff8a5c','#ffc27a','#ffe9b0');g.fillRect(-400,-60,W+800,H+120);dot(170,190,100,'#fff3c4');keo(760,800,1.0);box(-400,800,W+800,400,'#e0983f');grass(806,'#c97f2f',{h:60,n:60});const u=frac(s.t/1.9),hut=smooth(u/.3),thoi=clamp((u-.35)/.6);voi(180,1010,1.28,{look:[.8,-.3],voi:[250+16*sin(s.t*3),-40-40*hut],open:u>.33&&u<.7?.6:0,smile:.9,tai:.3*(u>.33&&u<.6)});
    const hx=180+(236+250)*1.28,hy=1010+(-420-80)*1.28;for(let i=0;i<9;i++){const kk=clamp(thoi*1.3-i*.03);if(kk>0&&kk<1){const a=-1.0+.12*(i-4);g.save();fade(1-kk*kk);const x=hx+cos(a)*kk*620,y=hy+sin(a)*kk*560;dot(x,y,(44-18*kk)*(.6+.5*rand(i)),i%2?'#ff9f8a':'#ffc3b0');shine(x,y,34,.7);g.restore()}}if(thoi<=0){keNoiLoan(hx+20,hy-60,66*(1-.1*sin(s.t*20)*hut),{k:.8,tua:.4,cuoi:.4})}};
  const phai=()=>{g.fillStyle=vgrad(0,H,'#7fe0ea','#2f9fd0','#0f4f9c');g.fillRect(-400,-60,W+800,H+120);for(let i=0;i<9;i++)poly([[300+i*200,-20],[520+i*200,-20],[440+i*200,90+40*(i%2)]],'#eefcff');lightShafts({a:.2});caVoi(1500,470,1.5,{loai:'cong',dir:-1,look:[.4,.6],smile:1,amp:.5});
    // tế bào bị rách, hai thợ khâu lại
    const u=frac(s.t/1.9),kh=smooth(u/.75);tbHien(1400,860,130,{seed:6,k:'hong',shut:kh<.6?.7:undefined,smile:lerp(-.3,1,kh),mood:1-kh,look:[0,-.4]});const n=7;for(let i=0;i<n;i++){const x=1400-60+i*20,y=770+18*sin(i*1.4);if(i/n>=kh)poly([[x-10,y-22],[x+10,y-22],[x+4,y+26],[x-6,y+26]],'#7a1450');else line(x-11,y-14,x+11,y+14,'#ffd24a',7),line(x+11,y-14,x-11,y+14,'#ffd24a',7)}thoHan(1200,820,1.15,-1,s.t,1,{tx:lerp(100,200,kh)});thoHan(1610,820,1.15,1,s.t+1,0);if(kh>=1)for(let i=0;i<4;i++)spark(1310+i*60,720,22*sin((u-.75)*4*PI),'#fff')};
  if(gop<1){trai();if(k>0){g.save();g.beginPath();const x=lerp(W+200,960,k);poly2([[x+70,-10],[W+300,-10],[W+300,H+10],[x-70,H+10]]);g.clip();phai();g.restore();line(x+70,-20,x-70,H+20,'#fff',18)}}
  if(gop>0){// hai nửa vòi rồng: voi phun, cá voi phun, đám cháy tắt
    g.save();fade(gop);const u=s.t-g3,tat=smooth((u-.75)/.9);bg('#4a2f8f','#c9608a','#ffb88a');clouds(4,{c:'#e88fa8',y0:80,y1:260,seed:71});city(900,{c:'#6b3f8f',n:12,h:360,seed:6,lit:.6});box(-60,880,W+120,300,'#3d2a6b');at(960,890);for(const[x,sc,i]of[[-150,2.4,1],[0,3.3,2],[150,2.5,3]])if(tat<1)flame(x,0,sc*(1-tat)*(1+.05*sin(s.t*20+i)),{seed:i});keNoiLoan(0,-150*(1-tat*.8),lerp(130,40,tat),{open:.3,look:[sin(s.t*9),.2],k:1,cuoi:1-tat*2,gai:1-tat});if(tat>0)smoke(0,-60,{c:'#d9c3e8',h:420,w:90});done();
    voi(130,1030,1.05,{look:[.9,0],voi:[210,30],smile:.9});caVoi(1700,880,1.15,{loai:'cong',dir:-1,rot:.18,look:[.6,0],smile:.9,amp:.4});water(985,'#2f7fc4',{amp:10});
    for(const[x0,y0,mx]of[[130+446*1.05,1030-390*1.05,740],[1210,800,1120]])for(let i=0;i<26;i++){const kk=frac(s.t*1.6+i/26),q=quad([x0,y0],[mx,380],[960+30*sin(i),700],kk);if(u>.15)dot(q[0]+8*sin(i*5),q[1]+8*cos(i*3),11+9*kk,i%3?'#8fe0ff':'#eafcff')}g.restore()}}
});

// ==== src/70-lat.js
// ===== CHƯƠNG 8: CÚ ĐIỆN THOẠI (đỏ mận – vàng, phố xanh cổ vịt, đồi hồng)
function dienThoai(x,y,s,rung=0){at(x+rung*8*sin(T*70),y-abs(rung*sin(T*31))*16,rung*.05*sin(T*60),s);oval(0,6,230,30,'#00000033');khoi('M-200 0C-210-70-150-150-90-170H90C150-150 210-70 200 0Z','#e8263c',{dx:-10,dy:-12,sh:'#a81a34',rim:6});dot(0,-78,62,'#fff6dd');for(let i=0;i<10;i++){const a=i/12*TAU-.6;dot(cos(a)*44,-78+sin(a)*44,8.5,'#7a2338')}dot(0,-78,22,'#ffd24a');box(-70,-196,28,40,'#a81a34',6);box(42,-196,28,40,'#a81a34',6);at(0,-206-abs(rung*sin(T*33))*34,rung*.12*sin(T*47));khoi('M-190 6C-200-50-150-66-110-60C-60-40 60-40 110-60C150-66 200-50 190 6C186 34 120 34 116 4C60-10-60-10-116 4C-120 34-186 34-190 6Z','#e8263c',{dx:-6,dy:-10,sh:'#a81a34',rim:5});done();done()}
function ech(x,y,s,o={}){const {t=T}=o,h=abs(sin(t*4))*24;at(x,y-h,-.06,s);softShadow(0,h+6,90,12,.3);for(const d of[-1,1])khoi(`M${d*30}-30C${d*100}-70 ${d*110}-10 ${d*70} 0H${d*20}Z`,'#3f9f4a',{dx:-3,dy:-5});khoi('M-70-40C-76-100-40-120 0-120C40-120 76-100 70-40C66-6 36 0 0 0C-36 0-66-6-70-40Z','#6fc85a',{dx:-5,dy:-8,rim:4});oval(0,-28,44,26,'#d6f5a8');for(const d of[-1,1]){dot(d*34,-118,25,'#6fc85a');eye(d*34,-120,17,{look:[.3,0]})}curve(-36,-74,0,-54,36,-74,'#2a6f3a',6);done()}
function vet(x,y,s,o={}){const {t=T}=o,h=4*sin(t*6);at(x,y,.04*sin(t*3),s);softShadow(0,4,60,10,.3);line(-10,0,-10,-26,'#c9803f',7);line(14,0,14,-26,'#c9803f',7);path('M-40-60L-120-10L-104 6L-30-30Z','#1f8fc9');khoi('M-50-70C-54-130-16-170 24-166C66-162 78-120 60-76C46-36-6-16-40-34C-50-42-50-56-50-70Z','#ff6b57',{dx:-4,dy:-7,rim:4});at(-4,-84,.3+.2*sin(t*8));khoi('M20-20C-10-46-60-20-70 40C-30 40 20 26 20-20Z','#ffb13d',{dx:-3,dy:-4});done();path('M58-140C92-146 96-112 74-98C66-106 58-120 58-140Z','#23203a');eye(36,-132+h*.3,13,{look:[.4,0]});done()}
function ran(x,y,s,o={}){const {t=T}=o,p=[];for(let i=0;i<=26;i++){const k=i/26;p.push([-190+k*300,-22+22*sin(k*13-t*5)*(1-k*.6)-(k>.78?(k-.78)*430:0)])}at(x,y,0,s);softShadow(-30,6,190,12,.3);ong(p,14,46,'#e8b02a',{sh:'#b57f14'});for(let i=2;i<24;i+=3)dot(p[i][0],p[i][1],9,'#7a4a1a');const e=p[26];khoi(P('M-30-22C-20-44 50-40 66-10C60 18-10 26-30 14Z'),'#e8b02a',{dx:0,dy:0});at(e[0],e[1]);oval(20,-8,46,28,'#e8b02a');eye(24,-16,12,{look:[.5,0]});if(frac(t*1.1)<.3){line(64,0,92,0,SH.d,4);line(92,0,104,-8,SH.d,4);line(92,0,104,8,SH.d,4)}done();done()}
function mayBay(x,y,s,r){at(x,y,r,s);path('M70 0L-60-34L-32 0L-60 26Z','#fffaf0');path('M70 0L-32 0L-60 26Z','#cfd6e4');done()}
KZ.enter({'dien-thoai':{type:'wipe',dir:'right',len:.55},'hai-tram-loai':{type:'push',dir:'up',len:.55},'thu-qua-lai':{type:'iris',x:960,y:620,len:.6},'nhich-chut':{type:'wipe',dir:'left',len:.6},'hoi-lai':{type:'cut'}});
KZ.film({
'dien-thoai'(s){
  const r=s.at('Điện thoại reo'),f=s.at('Năm hai nghìn')-.2,tb=s.at('tuyên bố')-.15,ch=s.at('chẳng thấy')-.1;
  if(s.t<f){// con dấu khựng lại ngay trên bản án
    const [jx,jy]=[0,0],giu=smooth(s.t/.7),ngh=s.t>r-.05?1:0,rg=ngh*(frac((s.t-r+.05)/.75)<.72?1:0);camera(lerp(900,980,ngh?smooth((s.t-r)/.5):0),540,lerp(1.02,1.12,ngh?smooth((s.t-r)/.5):0));phong();banLam(800);denBan(210,830,1.3,1);
    at(890,930,-.04);box(-250,-60,520,240,'#00000030',8);box(-260,-70,520,240,'#fffaf0',8);text(0,-20,'BẢN KẾT ÁN',46,{c:'#7a2338',w:900});for(let i=0;i<3;i++)box(-200,22+i*34,[400,340,240][i],10,'#d8cbb0',5);done();
    const hy=ngh?-10+5*sin(s.t*26)*rg:lerp(-60,-150+14*sin(s.t*3),giu);domTT(880,560,1.9,{look:ngh?[.95,.4]:[.1,.8],mood:ngh,open:ngh*.5,smile:ngh?-.2:.8,lh:[-70,60],rh:[70,hy],hold(){at(0,20,.05);box(-14,-30,28,50,'#6b4320',8);dot(0,-40,24,'#8a5a2b');box(-52,16,104,34,'#8a5a2b',6);box(-48,48,96,16,SH.d,4);done()}});
    dienThoai(1500,960,1.75,rg);if(rg)for(let i=0;i<3;i++){const k=frac((s.t-r)*2.2+i/3);g.save();fade(1-k);ring(1500,640,150+k*330,'#fff2a0',14*(1-k)+3,-2.6,-.5);g.restore()}done();vignette(.3,'#1a2410');return}
  if(s.t<ch){// máy fax nhả bản nghiên cứu: đồ thị dốc lên
    const u=s.t-f,p=clamp((u-.1)/(ch-f-.7));bg('#8a1f3f','#d9475a','#ff9f6b');for(let i=0;i<13;i++)poly([[i*180-200,0],[i*180-110,0],[i*180-310,H],[i*180-400,H]],'#ffffff10');camera(960+3*sin(s.t*60)*(p<1),lerp(600,520,smooth(u/2)),lerp(1.14,1,smooth(u/2)));box(-60,930,W+120,300,'#4a1530');box(-60,930,W+120,16,'#ff9f8a');
    const h=700*p;clip(()=>g.rect(300,-200,1320,960),()=>{box(470,760-h,980,900,'#fffaf0',6);for(let i=0;i<9;i++)box(470,760-h+i*100,14,60,'#e8dcc4');g.save();g.translate(0,760-h);text(960,70,'NGHIÊN CỨU 2025',58,{c:'#7a2338',w:900,qa:p>=1});line(600,600,1360,600,'#4a1530',9);line(600,600,600,150,'#4a1530',9);
      const vv=smooth((s.t-tb+.5)/.9);for(let i=0;i<44;i++){const x=640+rand(i*2.3)*680,y=540-(x-640)*.42+(rand(i*4.7)-.5)*130;const k=outBack((s.t-tb+.7-i*.018)/.3);if(k>0)dot(x,y,13*k,['#ff6b57','#2fb29a','#ffb13d','#8f6cf0'][i%4])}if(vv>0)arrow(630,560,630+700*vv,560-300*vv,SH.d,17,1);g.restore()});
    khoi('M300 960C290 860 320 760 380 750H1540C1600 760 1630 860 1620 960Z','#5b6484',{dx:-10,dy:-12,sh:'#3f4766',rim:6});box(430,740,1060,34,'#23203a',12);box(430,820,330,90,'#b8f0c8',10);box(456,846,220*frac(s.t*.9),14,'#2f8f5f',6);for(let i=0;i<8;i++)dot(880+(i%4)*64,840+floor(i/4)*54,20,'#cfd6e4');dot(1420,866,34,frac(s.t*3)<.5?'#ffd24a':'#a87f14');glow(1420,866,110,'#ffd24a',frac(s.t*3)<.5?.6:0);done();return}
  // bảng chứng cứ: chỉ đỏ đứt phựt, ảnh rơi
  const u=s.t-ch,[jx,jy]=shake(12*exp(-u*4));camera(960+jx,540+jy,lerp(1.1,1,outCubic(u/1)));bangChung({day:[0,0,0],khan:[1,1,1],gach:[9,9,-1],goc:1});
  camera(960,540,1+.05*smooth(u/3));const e=[350,228],Q=[[830,178],[1230,128],[1660,518]];Q.forEach((q,i)=>{const k=clamp((u-.12-i*.1)/.5),m=[(e[0]+q[0])/2,(e[1]+q[1])/2+20];if(k<=0)chiDo(...e,...q,1,{sag:20});else{const v=outCubic(k),dd=26*sin(u*9+i)*exp(-u*1.6);for(const[a,sg]of[[e,1],[q,-1]]){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(lerp((a[0]+m[0])/2,a[0]+sg*20,v),lerp(m[1],a[1]+170,v),lerp(m[0],a[0]+sg*30+dd,v),lerp(m[1],a[1]+230,v));pen(PT.chi,9)}if(k<.6)burst(m[0],m[1],u-.12-i*.1,{r:140,n:12,c:['#ff8f9a','#fff']})}});
  for(let i=0;i<3;i++){const t0=.5+i*.22,z=max(0,u-t0);if(z<1.4){const[x,y]=[[620,720],[1010,730],[1430,560]][i];at(x+40*sin(z*5),y+z*z*900-z*120,z*(2-i));box(-90,-70,180,140,['#fff3b0','#c9f0e4','#ffd9c9'][i],4);for(let j=0;j<3;j++)box(-66,-40+j*28,120-j*26,9,'#8a7a5a99',4);done()}}
  domTT(960,lerp(1300,830,outCubic((u-.2)/.6)),1.6,{look:[.1,-.8],mood:1,open:.6,smile:-.3,rh:[96,-70],lh:[-96,-70],mu:-.3});done();done();vignette(.35,'#1a2410')},
'hai-tram-loai'(s){
  const l=s.at('Loài to')-.1,ng=inOut((s.t-l)/.9),A=lerp(-.03,-.27,ng);bg('#5b3fb0','#d9679a','#ffc27a');dot(1500,300,170,'#fff0c0');glow(1500,300,520,'#fff0b0',.55);rays(1500,300,{n:18,a:.1,r:1900});clouds(5,{y0:80,y1:360,c:'#ffc3cf',a:.7,seed:81});peaks(800,'#7a3f9c',{n:6,h:280,snow:null,seed:5,sh:'#6b3589'});
  camera(lerp(760,960,smooth(s.t/2.4)),lerp(600,540,smooth(s.t/2.4)),lerp(1.25,1,smooth(s.t/2.4)));
  at(960,830,A);box(-1700,0,3400,1400,'#3d2a80');box(-1700,0,3400,26,'#a583ff');for(let i=0;i<30;i++){const x=((i*130-s.t*120)%3900+3900)%3900-1950;box(x,60,70,16,'#5b3fb0',6)}
  // đi lên dốc: từ bé tới to; số kẻ nổi loạn trên lưng tăng dần
  const buoc=x=>7*sin(s.t*7+x);const D=[[-880,()=>ech(0,0,.75),1,-104],[-690,()=>vet(0,0,.85),1,-160],[-490,()=>ran(0,0,.8),1,-130],[-270,()=>chuot(0,0,.62,{look:[.8,0],t:s.t}),1,-176],[-60,()=>folk(3,0,0,.8,{pose:'walk',sp:1,bun:false,look:[.6,0]}),2,-290],[420,()=>voi(0,0,1.05,{pose:'walk',sp:.6,look:[.5,0]}),5,-590]];
  D.forEach(([x,f,n,h],i)=>{at(x+18*s.t,buoc(x)*.4);f();for(let j=0;j<n;j++){const k=outBack((s.t-l-.15-i*.09-j*.07)/.35);if(k>0){const a=(j-(n-1)/2);keNoiLoan((i===5?-60:0)+a*88,h-34+abs(a)*14-6*abs(sin(s.t*6+j+i)),36*k,{seed:i*3+j,tua:.4,cuoi:.6})}}done()});done();done();
  tag(470,150,'263 LOÀI',{p:s.on('hai trăm sáu mươi ba',.45),size:104,b:'#7a2338'});leafy(-20,1120,1.1,.5,{a:'#2a1a66',b:'#5b3fb0'})},
'thu-qua-lai'(s){
  const ph=s.at('phản đối')-.35,a=s.at('tăng thì')-.2,b=s.at('Bên kia')-.2,c=s.at('Vụ này')-.2;
  const pho=(dem)=>{bg(...(dem?['#141f5c','#2f4a9c','#6f7fd0']:['#1f8f9c','#7fd3c4','#ffe9b0']));if(dem){stars({n:80});moon(960,190,80,{c:'#fff3cf'})}else clouds(4,{y0:60,y1:200,c:'#eafff5',seed:91});city(760,{c:dem?'#26357f':'#4fb0a8',win:dem?'#ffd98a':'#c9f5ea',n:14,h:300,seed:7,lit:.5});
    for(const d of[-1,1]){const x0=d<0?-80:1240,m=d<0?(dem?'#b5567a':'#ff9f7a'):(dem?'#c98a3a':'#ffd06b');box(x0,-60,760,1100,m);for(let i=0;i<9;i++)box(x0,-40+i*130,760,6,'#00000012');box(d<0?650:1240,-60,30,1100,dark(m,.16));const wx=x0+(d<0?230:110);box(wx-26,170,420,420,'#fff6e6',8);box(wx,196,368,368,dem?'#ffe08a':'#a8ecf2',4);if(dem)glow(wx+184,380,380,'#ffe08a',.5);for(const e of[-1,1])box(e<0?wx-116:wx+394,176,84,408,d<0?'#2f8f8a':'#3a6fb5',4);for(let i=0;i<3;i++){box(x0+60+i*230,700,150,190,dark(m,.22),6);box(x0+72+i*230,712,126,166,dem&&i%2?'#ffd98a':'#5a7f9c',4)}}
    box(-60,920,W+120,300,dem?'#1c2450':'#5a6f8f');box(-60,920,W+120,14,'#ffffff66');line(680,120,1240,150,'#23203a',5);for(let i=0;i<5;i++){const x=740+i*110,y=124+i*6;poly([[x-30,y],[x+34,y+3],[x+40,y+86+6*sin(s.t*2+i)],[x-36,y+82+6*sin(s.t*2+i)]],['#ff8fa0','#fff','#ffd24a','#8f6cf0','#38cfc0'][i])}};
  const nguoi=(d,o={})=>{const x=d<0?334:1534;clip(()=>g.rect(d<0?150:1350,196,368,368),()=>folk(d<0?2:3,x,860,1.75,{dir:d<0?1:-1,bun:d<0,look:[.8,.1],...o}));box(d<0?124:1324,560,420,34,'#fff6e6',5);for(let i=0;i<4;i++){const X=(d<0?170:1370)+i*108;box(X-26,520,52,44,'#c9703f',5);dot(X,510,28,'#3f9f5a')}};
  const bay=(d,u,i)=>{const k=clamp(u/.95);if(k<=0||k>=1)return;const x0=d<0?470:1450,x1=d<0?1500:420,x=lerp(x0,x1,k),y=lerp(370,380+60*sin(i*2),k)-sin(k*PI)*(170+60*(i%3));mayBay(x,y,1.15,d<0?-.5+k:PI+.5-k)};
  if(s.t<a){pho(0);camera(lerp(820,960,smooth(s.t/2)),540,lerp(1.18,1,smooth(s.t/2)));const nem=s.t>ph;nguoi(-1,{mood:-.4,open:nem?.4:0,rh:nem?[96,-90-50*sin((s.t-ph)*7)]:[60,-60]});nguoi(1,{mood:s.t>ph+.8?1:0,open:s.t>ph+.8?.4:0,smile:.2});for(let i=0;i<6;i++)bay(-1,s.t-ph-i*.42,i);done();return}
  if(s.t<b){// bức thư mở ra: con dốc nhẹ bên cạnh cú phóng nghìn lần
    const u=s.t-a,kx=s.at('kém xa')-a-.3,ro=inCubic((u-kx)/.9);bg('#2f8f9c','#8fe0cf');for(let i=0;i<11;i++)box(i*190-40,0,95,H,'#ffffff14');camera(960+ (u>kx?4*sin(u*50)*(1-ro):0),540,lerp(1.12,1,outCubic(u/.9)));at(960,560,-.015);poly([[-760,-430],[760,-450],[770,440],[-750,460]],'#00000028');poly([[-770,-444],[750,-462],[758,428],[-762,446]],'#fffaf0');line(-770,-444,-10,-150,'#e8dcc4',5);line(750,-462,-10,-150,'#e8dcc4',5);line(-640,330,640,330,'#14606b',10);
      // dốc nhẹ có chuột, người, voi đứng trên
      const v=smooth(u/1.1);poly([[-600,326],[-600,300],[lerp(-600,280,v),300-90*v],[lerp(-600,280,v),326]],'#ffb13d');if(v>.2)chuot(-480,290,.5,{look:[.6,0]});if(v>.55)folk(1,-250,264,.62,{bun:false});if(v>.95)voi(60,232,.48,{});
      // tên lửa: phép tính nghìn lần
      const ry=190-ro*1300;if(ro>0)for(let i=0;i<9;i++){g.save();fade(.7*(1-ro*.5));dot(500+30*sin(i*3),330-i*(520*ro/3)+20,34+8*(i%3),'#d6e6ea');g.restore()}rocket(500,ry,1.35,.03*sin(u*30)*(u>kx-.4),{fire:u>kx-.4?1:0});done();
      tag(470,250,'TĂNG NHẸ',{p:s.on('tăng nhẹ',.4),size:70,b:'#c9761a'});tag(1460,960,'PHÉP TÍNH × 1.000',{p:s.on('kém xa',.4),size:50,b:SH.d,r:.02});done();return}
  if(s.t<c){const u=s.t-b;pho(0);camera(lerp(1080,960,smooth(u/1)),540,lerp(1.16,1.02,smooth(u/1)));nguoi(-1,{mood:1,open:.4,smile:.2});nguoi(1,{mood:-.4,open:.5,rh:[96,-90-50*sin(u*8)]});for(let i=0;i<9;i++)bay(1,u+.35-i*.2,i);for(let i=0;i<4;i++)bay(-1,u-.7-i*.25,i+3);done();return}
  // đêm: hai người bê ghế xuống vỉa hè, vẫn cãi, thư ngập chân
  const u=s.t-c;pho(1);camera(960,lerp(560,600,smooth(u/3)),lerp(1,1.14,smooth(u/3)));glow(960,760,560,'#ffd98a',.45);line(960,930,960,560,'#23203a',14);path('M900 566Q910 500 960 500Q1010 500 1020 566Z','#23203a');oval(960,568,54,14,'#fff6c0');
  for(let i=0;i<46;i++){const x=560+rand(i)*800,y=990-rand(i*3)*60*(1-abs(x-960)/420);at(x,y,(rand(i*7)-.5)*2);if(i%3)box(-44,-28,88,56,'#fffaf0',3),line(-44,-28,0,4,'#cfd6e4',4),line(44,-28,0,4,'#cfd6e4',4);else{path('M50 0L-44-26L-24 0L-44 20Z','#fffaf0');path('M50 0L-24 0L-44 20Z','#cfd6e4')}done()}
  const noi=floor(u/.8)%2;for(const d of[-1,1]){const x=960+d*330;box(x-60,900,120,16,'#e8505f',5);for(const e of[-1,1])line(x+e*44,910,x+e*52,985,'#a81a34',12);folk(d<0?2:3,x,985,1.65,{dir:-d,pose:'sit',bun:d<0,look:[.8,0],mood:-.4,open:(noi===(d<0?0:1))?.3+.5*abs(sin(u*9)):0,rh:(noi===(d<0?0:1))?[90,-100+30*sin(u*10)]:[56,-20]})}done();vignette(.3,'#0c1440')},
'nhich-chut'(s){
  const b=s.at('nặng gấp mười')-.45,c=s.at('thì trong')-.2,h=s.at('có thêm');bg('#ff9fb0','#ffc9a8','#fff3c4');
  if(s.t<c){// cân: mười người = một con hươu cao cổ
    const v=s.t<b?0:1,u=s.t-b,r=s.t<b?lerp(-.13,-.10,abs(sin(s.t*1.5))):lerp(-.12,0,elastic(clamp(u/1.3)));clouds(5,{y0:90,y1:300,c:'#fff',seed:95});hills(800,'#7fcf9a',{seed:3,amp:40});box(-60,880,W+120,300,'#4fb07f');box(-60,880,W+120,16,'#b8f0c8');camera(960,540,lerp(1.1,1,smooth(s.t/2)));
    poly([[960,640],[1060,900],[860,900]],'#8f6cf0');poly([[960,640],[1060,900],[985,900]],'#6f4fd0');at(960,640,r);box(-860,-22,1720,40,'#5a3fc0',12);box(-860,-22,1720,12,'#a583ff',6);
    for(let i=0;i<10;i++){const k=outBack((s.t-.05-i*.1)/.4),q=i%5,rr=floor(i/5);if(k>0)folk(i,-800+q*132+rr*60,-22-(rr?0:0),rr?.95:.95,{look:[.7,-.4],mood:v&&u<.8?1:0,t:s.t+i})}done();
    if(v){const y=lerp(-900,0,inCubic(clamp(u/.4)));at(960,640,r);huou(480,y-22,.62,{dauX:240,dauY:-820+16*sin(s.t*2),look:[-.8,.6]});done();if(u>.35)for(const d of[-1,1])puff(1420+d*170,628,u-.38,{r:110,c:'#fff',n:8,rise:30})}
    tag(1420,960,'NẶNG × 10',{p:s.on('gấp mười',.4),size:78,b:'#7a3f9c'});done();return}
  // đúng 100 con; thêm 2 con
  const u=s.t-c,them=s.t-h;bg('#7f6cf0','#c39bff','#ffd0c0');dot(960,300,190,'#fff0c8');glow(960,300,520,'#fff0b8',.5);hills(420,'#8fcf9f',{seed:6,amp:20});box(-300,440,2600,800,'#6fb98a');camera(960,lerp(600,550,smooth(u/1.3)),lerp(1.18,1,smooth(u/1.3)));
  for(let i=0;i<100;i++){const r=floor(i/20),q=i%20,k=outBack((u+.35-.006*i)/.3),y=470+r*118,sc=.112+.008*r,x=960+(q-9.5)*lerp(84,96,r/4)+(r%2?30:-10),mk=[47,72].indexOf(i);if(k<=0)continue;const w=mk<0?0:outBack((them+.1-mk*.22)/.4);huou(x,y+62-6*abs(sin(s.t*3+i)),sc*k,{dauX:220,dauY:-830,t:s.t+i})}
  const w0=smooth((them+.25)/.4);if(w0>0){g.save();fade(.62*w0);box(-400,-300,2800,1700,'#3f2f8f');g.restore();[[7,2],[12,3]].forEach(([q,r],j)=>{const w=outBack((them+.1-j*.22)/.4),x=960+(q-9.5)*lerp(84,96,r/4)+(r%2?30:-10),y=470+r*118;if(w>0){dot(x+6,y-40,150*w,'#fff3c4');ring(x+6,y-40,150*w,SH.d,9);huou(x-10,y+74,.225*w,{dauX:220,dauY:-830,t:s.t});keNoiLoan(x-12,y-38,34*w,{seed:q,tua:.5,cuoi:.6})}})}
  const b2=s.on('hai con',.45);tag(960,150,'+ 2 / 100',{p:b2,size:112,b:SH.d});done()},
'hoi-lai'(s){
  const g0=s.at('gỡ câu hỏi'),m=s.at('Mà là')-.25,cx=s.at('chút xíu');
  if(s.t<m){const gi=smooth((s.t-g0+.1)/.4),vo=smooth((s.t-s.at('Không phải')-.1)/.9),nem=clamp((s.t-m+.75)/.7);camera(lerp(1040,960,smooth(s.t/2)),lerp(470,540,smooth(s.t/2)),lerp(1.2,1,smooth(s.t/2)));bangChung({day:[0,0,0],khan:[1,1,1],gach:[9,9,-1],goc:1,nen:1 /* dấu LOẠI cũ chỉ là phông sau tấm thẻ, bị thẻ và Đom che có chủ đích */});dim(.22,'#1a2410');
    // tấm thẻ câu hỏi cũ
    const X=lerp(720,1090,vo)+nem*900,Y=lerp(500,540,vo)-sin(nem*PI)*330+nem*200,sc=lerp(1,.26,vo);at(X,Y,lerp(-.03,-.14,gi)+vo*2+nem*9,sc);if(vo<.75){box(-396,-196,820,420,'#00000040',10);box(-410,-210,820,420,'#fffaf0',10);box(-410,-210,820,34,SH.d,10);text(0,-50,'VÌ SAO CON TO',76,{c:'#23203a',w:900,qa:gi<=0&&s.t>.6});text(0,70,'KHÔNG MẮC?',104,{c:SH.d,w:900,qa:gi<=0&&s.t>.6});if(vo>.05)for(let i=0;i<9;i++)line(-380+i*95,-190+60*sin(i*3),-320+i*90,190-60*cos(i*2),alpha('#b9a98a',vo),7);}else{poly(Array.from({length:13},(_,i)=>{const a=i/13*TAU,q=230+60*rand(i);return[cos(a)*q,sin(a)*q]}),'#fffaf0');for(let i=0;i<8;i++)line(200*cos(i*2),200*sin(i*2),120*cos(i*2+2),120*sin(i*2+2),'#cfc3a8',12)}done();if(gi<=0)ghim(720,306,SH.c);
    domTT(lerp(1360,1330,gi),lerp(600,590,gi)+20*vo,1.6,{dir:-1,look:[.8,.1],mood:gi>.5?-.5:0,smile:.4,rh:[lerp(80,lerp(66,190,1-vo),gi)+(nem>0?60*nem:0),lerp(20,lerp(-16,-10,vo),gi)-90*nem*(1-nem)*4],lh:[lerp(-80,60,vo),lerp(60,10,vo)]});done();vignette(.35,'#1a2410');return}
  // câu hỏi mới: một cú phóng tưởng tượng, và một nấc thềm bé tí ngoài đời
  const u=s.t-m,mo=outBack(u/.5);bg('#ffb13d','#ffd98a','#fff3cf');rays(960,560,{n:20,a:.16,r:1800});camera(960,540,lerp(1.1,1,outCubic(u/1)));box(-60,900,W+120,300,'#c9703f');box(-60,900,W+120,18,'#ffe0a0');
  // bậc thềm thật: con voi bước lên nhẹ tênh
  const buoc=smooth((s.t-s.at('chỉ mắc')+.2)/1.1),nh=s.on('chút xíu',.4);box(760,862,1300,60,'#38a39c',6);box(760,862,1300,14,'#8ff0e4',6);voi(lerp(380,1010,buoc),lerp(904,866,smooth((buoc-.35)/.3)),.95,{pose:buoc>0&&buoc<1?'walk':'stand',sp:1.1,look:[.3,buoc<.5?.7:-.2],smile:.9,open:nh*.4});
  if(nh>0){const x=700;for(const y of[862,904])line(x-46,y,x+46,y,'#7a2338',7);arrow(x,990,x,912,'#7a2338',9,nh);arrow(x,770,x,854,'#7a2338',9,nh)}
  // vách dự đoán nét đứt cao vút
  g.setLineDash([34,22]);line(1620,862,1620,-60,SH.d,12);line(1620,30,1980,30,SH.d,12);g.setLineDash([]);for(let i=0;i<5;i++){const k=frac(s.t*.5+i/5);g.save();fade(sin(k*PI));poly([[1740,760-k*640],[1790,810-k*640],[1690,810-k*640]],SH.d);g.restore()}
  tag(560,110,'VÌ SAO CHỈ',{p:mo,size:76,b:'#1b4f9c',r:-.02});tag(620,240,'NHÍCH CHÚT XÍU?',{p:s.on('nhiều hơn',.45),size:92,b:SH.d,r:-.02});done()}
});

// ==== src/80-ket.js
// ===== CHƯƠNG 9: SÁU Ổ KHÓA và KẾT (gạch cam – trời lam, giấy kẻ ô, tím mận, thảo nguyên, đêm chàm, bình minh)
KZ.enter({'khong-can-gioi':{type:'push',dir:'up',len:.55},'sau-o-khoa':{type:'wipe',dir:'left',len:.55},'nhan-len':{type:'zoom',x:1040,y:560,len:.7},'khong-phep-mau':{type:'cut'},'chon-loc':{type:'cut'},'moi-loai-mot-o':{type:'iris',x:960,y:560,len:.6},'chua-phai-thuoc':{type:'wipe',dir:'right',len:.55},'ca-dem':{type:'iris',x:960,y:420,len:.7},'soi-chi':{type:'cut'},'vu-an-hay-nhat':{type:'zoom',x:1650,y:560,len:.8}});
function gach(x,y,w,h,c='#e88a4f'){if(h<=0)return;box(x,y-h,w,h,c);const D=dark(c,.16);clip(()=>g.rect(x,y-h,w,h),()=>{for(let j=0;j*46<h+46;j++){box(x,y-j*46-5,w,6,D);for(let i=0;i<w/110+1;i++)box(x+i*110+(j%2?55:0),y-j*46-46,6,46,D)}box(x+w*.8,y-h,w*.2,h,'#00000018')});for(let i=0;i<=floor(w/92);i++)if(i%2===0)box(x+i*(w-46)/floor(w/92),y-h-40,46,44,c)}
// một ổ khóa số: mo 0..1 xoay mở
function oKhoa(x,y,r,rot=0,o={}){const {c='#d9a032',den='#48d6a0',hoi=0}=o;dot(x+r*.06,y+r*.1,r*1.12,'#00000033');dot(x,y,r*1.12,'#6b4a1c');dot(x,y,r,c);dot(x,y,r*.8,hoi?'#3f7f8c':'#23405c');at(x,y,rot);for(let i=0;i<20;i++){g.save();g.rotate(i/20*TAU);box(-r*.02,-r*.76,r*.045,r*(i%5?.1:.18),'#fff6dd');g.restore()}if(!hoi){dot(0,0,r*.46,c);dot(-r*.05,-r*.06,r*.38,lite(c,.3));box(-r*.09,-r*.5,r*.18,r,dark(c,.22),r*.08)}done();if(hoi)text(x,y+2,'?',r*1.05,{c:'#ffe08a',w:900,qa:false});dot(x+r*.92,y-r*.92,r*.17,den);glow(x+r*.92,y-r*.92,r*.4,den,.6)}
function ketSat(x,y,s,ve,o={}){at(x,y,o.r||0,s);softShadow(0,420,560,44,.35);for(const d of[-1,1])box(d*380-60,370,120,56,'#1f3a4f',10);khoi('M-540-400Q-540-430-510-430H510Q540-430 540-400V360Q540 390 510 390H-510Q-540 390-540 360Z',o.c||'#3f7f9c',{dx:-14,dy:-16,sh:'#2a5a75',rim:8});box(-490,-380,980,720,'#2f6a86',18);box(-478,-368,956,696,'#4a90ac',14);for(const e of[-1,1])for(const d of[-1,1])dot(d*448,e*318-20,15,'#d9a032');for(const e of[-1,1])box(-570,e*230-60,46,120,'#d9a032',10);ve();done()}
const OK6=[[-290,-190],[0,-190],[290,-190],[-290,130],[0,130],[290,130]];
KZ.film({
'khong-can-gioi'(s){
  const a=s.at('gấp nghìn lần, có')-.2,n=s.at('Hóa ra')-.15,len=inOut((s.t-a+.6)/2.2),xu=smooth((s.t-n)/.75),h=lerp(lerp(560,5200,len),96,xu),cy=lerp(lerp(560,900-h+60,smooth((s.t-a+.6)/2.2)),540,xu),al=clamp((560-cy)/4400);
  bg(mix('#3aa7e0','#0d1c5c',al),mix('#8fdcf0','#2f4aa8',al),mix('#ffe9c9','#7a8fe0',al));if(al>.4)stars({n:120,a:(al-.4)*1.6});
  const [jx,jy]=shake(xu>0&&xu<1?14:0);camera(960+jx,cy+jy,lerp(1,1.06,xu));
  dot(1530,220,120,'#fff3c4');glow(1530,220,360,'#fff0b0',.6);for(let i=0;i<16;i++)cloud(((i*430+s.t*30)%2500)-300,260-i*300,.9+.4*(i%3),'#ffffff');
  hills(700,'#6fcf9f',{seed:8,amp:40});box(-300,740,2700,900,'#2f9fd0');for(let i=0;i<12;i++)box(((i*260+s.t*26)%2600)-300,770+(i%4)*40,130,6,'#ffffff77',3);oval(960,1000,1300,170,'#e9c98a');
  gach(430,930,1060,h);for(let j=0;j<11;j++){const y=930-560-j*420,x=[620,1150,830][j%3];if(y<930-h+130)continue;path(`M${x-46} ${y+80}V${y-20}Q${x} ${y-80} ${x+46} ${y-20}V${y+80}Z`,'#7a3f2a');clip(()=>g.rect(x-46,y-80,92,158),()=>nguoiGac(x,y+58,.62,{seed:j,look:[j%2?-.6:.6,-.9],open:.3}));box(x-60,y+76,120,16,'#ffd9a0',4)}
  // dây tời kéo gạch lên
  if(h>900){line(1560,930,1560,930-h,'#6b4320',8);for(let j=0;j<9;j++){const y=900-((j*620+s.t*520)%(h));at(1560,y,.08*sin(s.t*4+j));line(0,-70,0,-20,'#6b4320',5);for(let q=0;q<3;q++)box(-60+q*8,-20+q*24,104-q*8,22,['#ffb070','#e88a4f','#f0a060'][q],3);done()}}
  // người gác ở trên đỉnh, phất cờ
  const ty=930-h-120,roi=xu>.02;nguoiGac(1330,ty,1.25,{look:roi?[0,.9]:[.2,-.5],mood:roi?1:0,open:roi&&xu<.98?1:0,rh:[74,-60],lh:roi&&xu<.98?[-86,-70]:[-70,40],hold(){line(0,40,0,-150,'#6b4320',9);const w=16*sin(s.t*7);path(`M0-148C40-${166+w} 70-${130-w} 118-150V-80C70-${60-w} 40-${96+w} 0-78Z`,SH.d)}});
  // cá voi trong vịnh, phía trước là tường thấp
  oval(960,930,520,92,'#1277c0');oval(960,922,500,76,'#1fa9d8');clip(()=>g.rect(200,300,1500,650),()=>caVoi(960,868,.92,{look:[xu>.5?.3:-.1,xu>.5?-.2:-.9],smile:xu>.5?1:.2,amp:.4,mood:0}));oval(960,985,520,48,'#1fa9d8');for(let i=0;i<5;i++)box(620+i*150+14*sin(s.t*2+i),966+(i%2)*14,90,6,'#ffffff99',3);
  if(xu>.6){const t=frac((s.t-n)*.55);for(let i=0;i<14;i++){const k=clamp(t*1.6-i*.02);if(k>0&&k<1){const q=(i/13-.5)*2;g.save();fade(1-k);dot(1190+q*150*k,850-300*sin(k*2.4)+20,20*(1-k*.4),'#eafcff');g.restore()}}}
  gach(400,1062,1120,56,'#f0a060');
  if(xu>0)for(const d of[-1,1])puff(960+d*560,960,s.t-n-.35,{r:240,c:'#ffe9c9',n:10});done()},
'sau-o-khoa'(s){
  const g2=s.at('Giống két')-.25,h=s.at('hỏng đủ')-.2;
  if(s.t<g2){// giấy kẻ ô: tế bào có sáu chốt quanh mình, bật từng chốt
    const n=clamp((s.t-h)/(g2-h-.55))*6;bg('#1d5fae','#2f86d0');for(let i=0;i<25;i++)box(i*80,0,i%5?2:5,H,'#ffffff2a');for(let i=0;i<14;i++)box(0,i*80,W,i%5?2:5,'#ffffff2a');for(let i=0;i<4;i++){at([170,1740,190,1720][i],[190,230,880,870][i],.15*(i%2?1:-1));curve(-90,60,-20,-90+i*20,90,-60,'#ffffff88',7);line(-100,70,110,70,'#ffffff88',6);line(-100,70,-100,-90,'#ffffff88',6);done()}
    const xong=smooth((n-5.7)/.3),[jx,jy]=shake(9*bump(frac(n),0,.04,.1,.4)*(n>0&&n<6));camera(960+jx,540+jy,lerp(1.16,1,smooth(s.t/1.6))+.08*xong);
    ring(960,540,330,'#ffffff55',12);if(xong<.5)tbHien(960,540,220*(1+.04*sin(n*PI*2)),{k:'lam',look:[cos(n-1.6),sin(n-1.6)],mood:n>0?1:0,smile:n>0?-.2:.8,open:n>3?.4:0,seed:4});else{glow(960,540,520,SH.c,.7);keNoiLoan(960,540,230*outBack(xong),{seed:4,cuoi:1,open:.4})}
    for(let i=0;i<6;i++){const a=i/6*TAU-PI/2,u=(n-i)*.3,x=960+cos(a)*330,y=540+sin(a)*330;if(u<=.18){const v=max(0,u)/.18;at(x,y,a+PI/2+.3*v*sin(v*40),1.25);box(-70,-30,140,60,'#c98613',12);box(-70,-34,140,54,'#ffd24a',12);dot(0,-6,17,'#7a4f10');box(-5,-6,10,24,'#7a4f10',3);done()}else{const q=u-.18;if(q<1.4){at(x+cos(a)*q*900,y+sin(a)*q*700+q*q*900,a+q*9,1.25);box(-70,-34,140,54,'#c9a24a',12);dot(0,-6,17,'#7a4f10');done()}burst(x,y,q*1.6,{r:190,n:12,c:['#fff','#ffd24a']})}}
    done();return}
  const u=s.t-g2,k=outBack(u/.55);bg('#0f6f74','#35b3a4','#c9f5d6');rays(960,520,{n:18,a:.1,r:1700});box(-60,930,W+120,300,'#0a4a55');box(-60,930,W+120,16,'#8ff0dc');camera(960,lerp(400,540,k),lerp(1.35,1,k));
  ketSat(960,lerp(-200,560,k),.98,()=>OK6.forEach(([x,y],i)=>{const t=outBack((u-.35-i*.1)/.4);if(t>0){oKhoa(x,y,112*t,.6*i+(u>1.1?1.6*sin(s.t*3+i*1.7)*.4:0),{})}}));if(u>.4)for(const d of[-1,1])puff(960+d*470,930,u-.42,{r:200,c:'#eafff5',n:9});
  // kẻ nổi loạn xoay thử, bất lực
  const q=outCubic((u-.8)/.6);keNoiLoan(lerp(2200,1690,q),760+10*sin(s.t*5),150,{look:[-.9,-.3],cuoi:-.2,seed:7,sx:1+.04*sin(s.t*12)});
  tag(960,92,'6 CHỐT',{p:outBack((u-.5)/.4),size:76,b:'#7a2338'});done()},
'nhan-len'(s){
  const a=s.at('Ba nhân ba')-.15,z=s.at('ra khoảng')-.1;
  if(s.t<a){// một chốt được nẹp dày thêm: từ 1 lên 3,2 phần
    const k=outBack((s.t-s.at('khó hỏng')+.1)/.6),r=lerp(.25,.8,clamp(k,0,1));bg('#35b3a4','#0f6f74');camera(lerp(1040,960,smooth(s.t/1.2)),540,lerp(1.18,1,smooth(s.t/1.2)));for(let i=0;i<8;i++)for(let j=0;j<5;j++)dot(120+i*240,100+j*220,14,'#ffffff18');
    box(150,170,700,740,'#2f6a86',30);box(170,190,660,700,'#4a90ac',24);const rg=.5*sin(s.t*9)*exp(-max(0,s.t-s.at('khó hỏng'))*2);oKhoa(500,540,250,rg,{});
    // thanh chốt dày gấp ~3,2
    for(let i=0;i<4;i++){const w=i===0?1:i<3?clamp(k*3.2-i,0,1):clamp((k*3.2-3)/.2,0,1)*.2,y=[720,600,480,384][i],hh=i===3?22:104;if(w>0)khoi(`M${lerp(1900,850,min(1,w*(i===3?5:1)))} ${y-hh}H1910V${y}H${lerp(1900,850,min(1,w*(i===3?5:1)))}Z`,i?'#ffd24a':'#d6e2ea',{dx:0,dy:-10,sh:i?'#c98613':'#93a8b8',rim:5})}box(1500,150,180,780,'#1f4a5f',18);box(1520,170,140,740,'#2f6a86',14);
    tag(1190,820,'× 3,2',{p:s.on('ba lần',.4),size:92,b:'#c23d8f'});done();return}
  // mỗi nhịp nhân, đám đông nở ra; kẻ nổi loạn bé dần
  const NN=[1,3,10,33,105,336,1000],L=['1','3','10','33','105','336','≈ 1.000'],tt=clamp((s.t-a)/(z-a)*6,0,6),i=min(6,floor(tt+.0001)),fr=outCubic((tt-i)*1.7),n0=NN[max(0,i-1)],n=i===0?1:lerp(n0,NN[i],i===6?outCubic((s.t-z)/.5):fr),q=470/sqrt(n+.6);
  bg('#4a1d8f','#9c3fb8','#ff8fae');const C=['#5f2aa5','#7a34b0','#8f3fb8'];for(let j=0;j<6;j++)ring(740,540,180+((j*220+s.t*60)%1320),'#ffffff14',50);camera(960,540,1+.03*bump(frac(tt),0,.06,.1,.5)*(tt<6));
  dot(740,540,506,'#ffffff1c');for(let j=min(1000,Math.ceil(n))-1;j>=1;j--){const w=sqrt(j+.5)*q*.93,b=j*2.39996,x=740+cos(b)*w,y=540+sin(b)*w,r=q*lerp(.6,.8,clamp((n-3)/9))*clamp(n-j);if(r<14){dot(x,y,r,'#2f8fd6');dot(x-r*.1,y-r*.12,r*.84,'#6fd0ff');dot(x,y,r*.4,'#2a5fc4')}else tbHien(x,y,r*.94,{seed:j,smile:.8,mat:r>26,k:'lam'})}
  const R=max(q*lerp(.62,.9,clamp((n-3)/12)),17);if(n>20){glow(740,540,R*3+30,SH.c,.8);dot(740,540,R*1.3,'#fff')}keNoiLoan(740,540,R,{seed:3,cuoi:n>5?-.3:1,look:[.3,-.3],tua:n>200?0:.7});
  if(i===6)burst(1580,520,s.t-z,{r:420,n:34,c:['#ffd24a','#fff','#ff8fae']});
  const nb=1+.12*bump(tt<6?frac(tt):(s.t-z)/.8,0,.08,.14,.5);at(1580,520,0,nb,nb);text(0,0,L[i],i===6?138:230,{c:'#fff3c4',w:900,qa:tt>=6});done();if(tt<6)text(1580,330,'× 3,2',92,{c:'#ffd24a',w:900,a:1-frac(tt)*.4,qa:false});
  if(i===6){const u=s.t-z;tag(1580,690,'LẦN KHÓ HƠN',{p:outBack((u-.25)/.4),size:62,b:'#1b4f9c'})}
  if(i<6)for(let j=0;j<6;j++)dot(1455+j*50,690,j<i?17:11,j<i?'#ffd24a':'#ffffff55');done()},
'khong-phep-mau'(s){
  const b=s.at('Chỉ có')-.25;
  if(s.t<b){// ảo thuật rỗng: mũ lộn ngược, chỉ rơi ra một con bướm đêm
    const u=s.t;bg('#2a1140','#6b1f5f');for(let i=0;i<9;i++){const x=i*240-60;smoothPts([[x,-40],[x+70,-40],[x+90+10*sin(u+i),540],[x+70,1000],[x,1000]],true);fill(i%2?'#a8234f':'#c43a5a')}box(-60,900,W+120,300,'#5a2a1a');box(-60,900,W+120,18,'#c98a4a');chum(960,-200,PI/2,1400,420,'#fff3c4',.55);oval(960,960,460,60,'#ffffff22');camera(960,540,lerp(1.14,1,outCubic(u/1.2)));
    const lat=inOut((u+.15)/.55),rg=lat>=1?.16*sin(u*17)*exp(-(u-.4)*1.4):0;at(960,560,PI*(1-lat)+rg);path('M-250 150Q0 220 250 150Q270 128 250 110H-250Q-270 128-250 150Z','#0f0b24');khoi('M-160 120L-180-170Q0-220 180-170L160 120Z','#2f2a55',{dx:-10,dy:-6,sh:'#1c183a',rim:6});path('M-164 66L-161 120H161L164 66Z',SH.d);done();
    const f=u-.35;if(f>0){const x=960+260*sin(f*2.6)*min(1,f*2),y=740+80*sin(f*5)-60*f;at(x,y,.3*sin(f*4));for(const d of[-1,1]){at(0,0,0,d*(.3+.7*abs(sin(u*16))),1);path('M0 0C30-70 110-80 110-20C110 10 60 16 0 8Z','#d9c9a8');path('M0 6C40 10 80 40 50 60C26 68 6 30 0 6Z','#b8a37a');dot(70,-34,10,'#8a7350');done()}oval(0,6,9,28,'#6b5638');done()}
    for(let i=0;i<8;i++)dot(960+(i-4)*40+20*sin(u*2+i),700+frac(u*.5+i*.13)*220,6,'#ffffff66');done();return}
  // con vật nhỏ đi qua hàng triệu năm, lớn dần thành voi; mỗi bậc thêm người gác
  const u=s.t-b,D=s.d-b,k=clamp(u/(D-.9)),L=5,q=k*4,i=min(4,floor(q)),fr=smooth((q-i)/.35),SC=[.24,.4,.62,.86,1.1],sc=lerp(SC[max(0,i-1)],SC[i],i?outBack((q-i)/.4):1),co=lerp(max(0,i-1),i,fr)/4,G=[1,2,4,6,9][i];
  bg(mix('#1f8f6a','#ff9a5c',co),mix('#8fe0b0','#ffc98a',co),mix('#eaffc9','#fff0c4',co));dot(1500,lerp(380,240,co),130,'#fff6d0');glow(1500,lerp(380,240,co),420,'#fff0b0',.6);
  hills(640,mix('#4fb08a','#e89a5c',co),{seed:5,amp:70,dx:u*60});for(let j=0;j<9;j++){const x=((j*330-u*170)%2970+2970)%2970-400;if(co<.5)tree(x,800,1.35+.4*(j%2),{c:mix('#1f8f5f','#8fa84a',co*2),seed:j});else keo(x,800,.9+.3*(j%2),'#7a9f48')}box(-60,790,W+120,400,mix('#3f9f5f','#e0a04a',co));grass(800,mix('#2f8a50','#c98a3a',co),{n:70,h:70});for(let j=0;j<14;j++){const x=((j*190-u*430)%2660+2660)%2660-300;oval(x,900+(j%3)*56,50,9,'#00000018')}
  camera(960,lerp(700,540,smooth(k)),lerp(1.35,1,smooth(k)));const vx=860,vy=960,yy=vy-500*sc;voi(vx,vy,sc,{pose:'walk',sp:.9,look:[.6,0],smile:1,nga:i>1?1:0,c:mix('#a8795a','#7d9bc4',co),voi:i<1?[130,118]:i<2?[140,170]:undefined});
  for(let j=0;j<G;j++){const nw=j>=[0,1,2,4,6][i]?outBack((q-i-.1-(j-[0,1,2,4,6][i])*.08)/.35):1;if(nw>0){const r=floor(j/5),m=r?G-5:min(G,5),x=vx-30*sc+((r?j-5:j)-(m-1)/2)*lerp(66,96,sc)-(r?0:0),y=yy-lerp(34,66,sc)-r*118*lerp(.45,.72,sc)-(1-nw)*260-6*abs(sin(s.t*6+j));nguoiGac(x,y,lerp(.36,.66,sc)*min(1.1,nw),{seed:j,look:[.7,0]})}}
  tag(430,150,'HÀNG TRIỆU NĂM',{p:s.on('triệu năm',.45),size:70,b:'#7a2338'});done()},
'chon-loc'(s){
  const b=s.at('Con nào')-.3,de=s.at('đẻ nhiều')-.5,tr=s.at('truyền cái')-.4;
  if(s.t<b){// gốc cây dán giấy "tuyển gác", chẳng ai ký: gió cuốn đi
    const u=s.t,bay=inCubic((u-b+1.35)/1.2);bg('#3aa7a0','#a8e6c0','#fff0c0');dot(420,240,120,'#fffbe0');hills(720,'#6fb98a',{seed:9,amp:50});box(-60,800,W+120,400,'#d9b04a');grass(806,'#b8903a',{n:70,h:80});camera(960,540,lerp(1.12,1,smooth(u/2)));
    path('M1190 860C1230 640 1210 300 1180-60H1500C1470 300 1490 640 1560 860Z','#8a5636');path('M1400-60C1390 300 1420 640 1470 860H1560C1490 640 1470 300 1500-60Z','#6b4028');for(const[x,y,r]of[[1050,10,200],[1340,-40,260],[1640,20,210]])dot(x,y,r,'#3f8f4f');voi(560,930,1.12,{look:bay>0?[.8,-.8]:[.7,-.2],voi:[lerp(250,300,smooth(u/.6)),lerp(140,-20+12*sin(u*4),smooth(u/.6))],smile:bay>.1?-.2:.6,open:bay>.1?.5:0});
    at(1330+bay*900,470-bay*520,.03+.03*sin(u*3)+bay*4,1-.2*bay);box(-160,-190,330,400,'#00000030',4);box(-170,-200,330,400,'#fffaf0',4);text(-5,-120,'LỆNH',84,{c:SH.d,w:900,qa:u>.5&&bay<=0});nguoiGac(-5,30,.9,{});line(-110,160,100,160,'#8a7a5a',6);if(bay<=0)ghim(0,-186,'#1b4f9c');done();if(bay>0)for(let i=0;i<9;i++){const x=300+i*190+bay*500,y=220+(i%5)*110;curve(x-160,y,x-40,y-40,x+90,y,'#ffffffaa',7)}done();return}
  // ba đời voi trên thảo nguyên; đốm sáng trong ngực được truyền đi
  if(s.t<tr){const u=s.t-b,sl=s.at('sống lâu')-b-.2,p=.5*smooth((u-sl)/.8)+.5*smooth((u-(de-b)-.15)/.8),X=p*2900;bg('#ff7f6a','#ffb27a','#ffe9b0');const gan=smooth(u/(sl+.1))*(1-smooth((u-sl)/.6));dot(1450-p*500,330,170,'#fff6d0');glow(1450-p*500,330,520,'#fff0b0',.6);hills(620,'#e88a6a',{seed:4,amp:60,dx:X*.25});hills(720,'#d97a4a',{seed:12,amp:40,dx:X*.5});box(-60,780,W+120,400,'#c9803a');
    camera(lerp(960,820,gan),lerp(560,720,gan),1+.42*gan);g.save();g.translate(-X,0);for(let i=0;i<12;i++)keo(-100+i*460,800,.8+.3*(i%3),'#8f8f3a');
    const dan=(x0,ds,t0)=>ds.forEach(([dx,y,w,i,sg],j)=>{const k=t0?outBack((u-t0-j*.09)/.45):1;if(k<=0)return;const mo=t0||sg?1:lerp(1,.0,smooth((u-sl-.05-j*.1)/.4)),x=x0+dx,yy=y-10*abs(sin(u*3+j));if(mo<=0)return;g.save();fade(mo);veVoiNho(x,yy,w*k,i,1);g.restore();if(!sg&&!t0){const z=outBack((u-1-j*.22)/.4);if(z>0){g.save();fade(mo);keNoiLoan(x-w*.05,yy-w*.36,w*.075*z,{seed:j,tua:.5,k:.9});g.restore()}}if(sg){const hx=x-w*.05,hy=yy-w*.36;glow(hx,hy,w*.42*k,'#fff27a',.95);dot(hx,hy,w*.055*k*(1+.15*sin(u*6+j)),'#fffbe0')}});
    dan(960,[[-560,900,400,0,0],[-160,880,400,1,0],[-300,1010,440,2,1],[250,900,420,1,0],[540,1000,430,0,0]],0);
    dan(2420,[[-520,890,360,1,1],[-120,880,380,2,0],[-330,1010,420,0,1],[120,1010,420,1,1],[480,920,380,2,0]],sl+.12);
    dan(3860,[[-600,890,330,0,1],[-330,880,330,1,1],[-60,890,330,2,1],[220,880,330,0,0],[500,890,330,1,1],[-480,1010,390,2,1],[-120,1015,390,0,1],[250,1010,390,1,1]],de-b+.3);g.restore();grass(1090,'#8f4f2a',{n:60,h:90});done();return}
  // cận: mẹ chạm vòi, đốm sáng chạy sang con
  const u=s.t-tr,k=smooth((u-.35)/.9);bg('#ff8f7a','#ffc08a','#fff0c4');dot(960,420,330,'#fff6d6');glow(960,420,760,'#fff0b0',.7);hills(760,'#d9804a',{seed:6,amp:40});box(-60,880,W+120,300,'#c06f34');grass(890,'#a85a2a',{n:70,h:80});camera(960,540,lerp(1,1.1,smooth(u/1.8)));
  voi(560,970,1.35,{look:[.5,.7],voi:[330,300],smile:1,shut:.25});voi(1430,970,.74,{dir:-1,look:[.5,-.6],smile:1,voi:[210,40+8*sin(s.t*3)],nga:0,open:k>.8?.5:0});
  const P0=[600,640],P1=[1405,752],m=[1010,480],pt=quad(P0,m,P1,k);glow(...P0,210,'#fff27a',.9);dot(...P0,30,'#fffbe0');for(let i=0;i<12;i++){const kk=k-i*.02;if(kk>0&&k<1){const w=quad(P0,m,P1,kk);dot(w[0],w[1],22-i*1.6,'#fff27a')}}if(k>0){glow(...pt,150,'#fff27a',.95);dot(...pt,24+(k>=1?5*sin(s.t*7):0),'#fffbe0')}if(k>=1)shock(...P1,u-1.25,{r:300,c:'#fff6b0'});motes(24,{c:'#fff3b0',a:.7,r:7});done()},
'moi-loai-mot-o'(s){
  const v=s.at('Voi gia cố')-.35,c=s.at('cá voi gia cố')-.35,d=s.at('chuột dũi')-.35,q=s.at('Chắc còn')-.2,on=x=>outCubic((s.t-x)/.55);
  bg('#ff8f7a','#ffb98f','#ffe6c0');for(let i=0;i<13;i++)poly([[i*180-300,0],[i*180-210,0],[i*180-60,H],[i*180-150,H]],'#ffffff18');box(-60,940,W+120,300,'#b8485f');box(-60,940,W+120,18,'#ffd0c0');
  const f=smooth((s.t-q)/.7);camera(lerp(960,1030,f),lerp(540,560,f),lerp(1.03,1.12,f));
  const xo=[on(v+.4)*5+.12*sin(s.t*3),.2*sin(s.t),on(c+.4)*-5,on(d+.4)*5,.3*sin(s.t*1.3),.3*sin(s.t*1.1+2)];
  ketSat(960,540,.98,()=>OK6.forEach(([x,y],i)=>{const cu={0:v,2:c,3:d}[i],dg=cu!==undefined&&s.t>cu+.75,h=i===1||i===4||i===5,nh=h?1+.1*sin((s.t-q)*7-i)*f:1;oKhoa(x,y,112*nh,xo[i],{hoi:h?1:0,c:dg?'#ffd24a':'#c9a05a',den:dg?'#48d6a0':h?'#ffb13d':'#d63a4e'});if(dg){ring(x,y,140,'#fff3a0',12);burst(x,y,s.t-cu-.75,{r:230,n:16,c:['#fff3a0','#48d6a0','#fff']})}}));
  caVoi(lerp(2700,1800,on(c)),372+10*sin(s.t*2),1.02,{loai:'cong',dir:-1,amp:.3,look:[.9,.1],smile:.9,vay:.2,rot:.05});
  const kv=on(v);voi(lerp(-700,30,kv),1010,1.22,{look:[.9,-.1],voi:kv>=1?[285+16*sin(s.t*9)*(s.t<v+1.1),-108+16*cos(s.t*9)*(s.t<v+1.1)]:undefined,smile:.9});
  const kd=on(d);box(560,940-0,240,0,'#7a2338');const by=lerp(1300,880,kd);box(470,by,420,260,'#8a5a2b',10);box(470,by,420,20,'#c98a4a',10);for(let i=0;i<3;i++)line(490,by+60+i*70,870,by+60+i*70,'#6b4320',6);chuotDui(650,by,1.0,{dir:1,rot:0,look:[.4,-.8],smile:1,cap:.1*sin(s.t*8)});
  for(let i=0;i<3;i++){const x=[980,1250,1000][i],u=s.t-q-.2-i*.15;if(u>0&&u<1.2)shock(x,[350,665,665][i],u,{r:190,c:'#fff3c4',w:16})}done()},
'chua-phai-thuoc'(s){
  const b=s.at('Mới có')-.25,c=s.at('Nhưng người')-.25;
  if(s.t<b){// con đường dài hun hút tới lọ thuốc bé tí
    const u=s.t;bg('#5fb6e8','#bfe8f0','#fff3dc');clouds(6,{y0:60,y1:300,c:'#fff',seed:14});peaks(560,'#8fa8d8',{n:5,h:330,seed:9});hills(600,'#7fcf9a',{seed:3,amp:30});g.fillStyle=vgrad(560,1080,'#8fdca0','#3f9f6f');g.fillRect(-100,600,W+200,600);camera(960,lerp(470,540,smooth(u/2.2)),lerp(1.9,1,inOut(u/2.2)));
    const R=k=>[960+lerp(0,430,k)*sin(k*7.5),lerp(1120,560,1-pow(1-k,2.1))];const L=[],Q=[];for(let i=0;i<=60;i++){const k=i/60,p=R(1-k),w=lerp(8,330,pow(k,2.4));L.push([p[0]-w,p[1]]);Q.unshift([p[0]+w,p[1]])}poly([...L,...Q],'#e9d3a0');for(let i=0;i<14;i++){const k=i/14,p=R(k);if(i%1===0)box(p[0]-lerp(20,1,k),p[1]-lerp(18,1,k),lerp(40,3,k),lerp(30,2,k),'#fffaf0',4)}
    const e=R(1);glow(e[0],e[1]-30,120,'#fff3a0',.9);at(e[0],e[1]+4,0,.3);box(-60,-170,120,170,'#ff8a3d',18);box(-70,-206,140,46,'#fffaf0',10);box(-60,-120,120,66,'#fffaf0');box(-10,-112,20,50,SH.d);box(-25,-97,50,20,SH.d);done();
    folk(2,620,1010,1.35,{pose:'walk',look:[.7,-.6],c:{top:'#fffaf0'},lean:.03});done();return}
  // phòng thí nghiệm bạc hà: ruồi giấm, đĩa tế bào; ngoài cửa sổ voi và cá voi ghé nhìn
  const u=s.t-b,w=s.t-c,mo=smooth(w/.6);bg('#c9f0e0','#eafbf0');for(let i=0;i<13;i++)box(i*160,0,4,820,'#ffffffaa');for(let i=0;i<6;i++)box(0,i*140,W,4,'#ffffffaa');camera(lerp(620,960,mo),lerp(700,540,mo),lerp(1.55,1,mo));
  box(700,20,1130,560,'#2f8f8a',16);g.save();g.translate(0,-80);clip(()=>g.rect(724,114,1082,532),()=>{g.fillStyle=vgrad(114,646,'#5fc3ea','#c9f0f5');g.fillRect(700,90,1130,600);cloud(900+s.t*10,220,.7);const e=outBack((w-.15)/.7);voi(lerp(100,640,e),1030,1.35,{look:[.6,.5],smile:1,open:.3*e,voi:[230,150]});box(700,600,1130,80,'#3aa7d8');caVoi(1745,lerp(1100,480,outBack((w-.4)/.7)),.95,{loai:'cong',dir:-1,look:[.7,.5],smile:1,rot:.24,amp:.3});box(1280,610,560,60,'#2f8fc4')});for(const x of[1240])box(x,124,22,522,'#2f8f8a');box(680,652,1170,34,'#1f6f70',8);
  // rèm lá
  const cv=1-mo;if(cv>.01)for(let i=0;i<12;i++)box(724,114+i*44*(cv),1082,42*max(.2,cv),i%2?'#ffe9b8':'#ffdf9a',4);g.restore();
  box(-300,800,2600,400,'#2f8f8a');box(-300,800,2600,24,'#bfeee0');
  // ống nghiệm và ruồi
  box(120,690,420,40,'#c98a4a',8);box(120,770,420,34,'#a86a34',8);for(let i=0;i<4;i++){const x=175+i*103;box(x-28,590,56,190,'#ffffff99',26);box(x-26,690,52,88,['#ff9f7a','#ffd24a','#8f6cf0','#48c9a0'][i],24);box(x-34,580,68,16,'#7fc4c4',6)}
  for(let i=0;i<4;i++){const x=230+i*110+60*sin(s.t*2.2+i*2),y=490+46*sin(s.t*3.1+i*1.4)+30*(i%2);at(x,y,.3*sin(s.t*3+i),1.5);for(const d of[-1,1]){at(-6,-10,d*.5,1,.4+.6*abs(sin(s.t*40+i)));oval(-22,-14,30,13,'#dff6ffdd',.4);done()}oval(-14,4,24,14,'#c98a3a',-.1);for(let j=0;j<3;j++)box(-30+j*11,-6,5,20,'#7a4a1a',2);dot(14,0,14,'#d9a05a');dot(20,-3,8,SH.d);dot(18,-5,2.5,'#fff');done()}
  for(let i=0;i<3;i++){const x=690+i*200;tbDia(x,770,86,26,['#ffb0b8','#ffe08a','#bfe8a0'][i]);for(let j=0;j<7;j++){const a=j*2.4+s.t*.3,r=10+j*8;dot(x+cos(a)*r,762+sin(a)*r*.28,8+2*sin(s.t*3+j),['#c44a6a','#d98a2b','#4f9f5a'][i])}}
  folk(2,1600+(1-mo)*320,1190,1.75,{dir:-1,look:mo>.4?[.2,-.9]:[.8,.3],open:mo>.5?.5:0,smile:1,c:{top:'#fffaf0'},rh:mo>.5?[92,-110-34*sin(s.t*9)]:[66,-70]});folk(4,1290+(1-mo)*320,1190,1.7,{dir:1,look:mo>.4?[-.5,-.9]:[-.6,.4],smile:1,c:{top:'#fffaf0'},lh:mo>.6?[-88,-130]:[-60,-20]});done()},
'ca-dem'(s){
  const g1=s.at('người gác vẫn')-.35,t1=s.at('thợ sửa')-.3,d1=s.at('Tế bào hỏng')-.3,k1=s.at('Không phải')-.3;
  const nhaTB=(x,y,r,i,sg=1)=>{dot(x+8,y+10,r,'#0c1244');blob(x,y,r,['#3f5fc4','#4a4fb8','#2f74b8','#6a4fb8'][i%4],{seed:i,amp:.05});blob(x-r*.06,y-r*.08,r*.86,['#5a7fe0','#6a6fd8','#4a94d8','#8a6fd8'][i%4],{seed:i,amp:.05});g.save();fade(sg);glow(x,y+r*.1,r*.7,'#ffd98a',.6);dot(x,y+r*.12,r*.34,'#ffe08a');dot(x-r*.03,y+r*.08,r*.25,'#fff6c9');g.restore();line(x-r*.34,y+r*.12,x+r*.34,y+r*.12,'#c98a3a',max(2,r*.035));line(x,y-r*.22,x,y+r*.46,'#c98a3a',max(2,r*.035))};
  const pho=(dx=0)=>{bg('#0f1650','#27358f','#5a5fc4');for(let r=0;r<3;r++)for(let i=0;i<14-r*2;i++){const w=[120,170,230][r],x=((i*w*1.75-dx*(r+1)*.3+r*90)%(W+800)+W+800)%(W+800)-400;g.save();fade([.45,.7,1][r]);nhaTB(x,[330,480,650][r]+30*sin(i*2),w*.86,i+r*3,1);g.restore()}};
  if(s.t<g1){// người bạn đang ngủ, trong ngực sáng đèn
    const u=s.t,k=inOut((u-.75)/(g1-.75));bg('#141b5c','#2f3f9c','#6a62b8');box(1180,90,520,470,'#23307f',12);box(1204,114,472,422,'#0f1650',6);clip(()=>g.rect(1204,114,472,422),()=>{stars({n:200});moon(1520,240,60,{c:'#fff3cf'});city(560,{c:'#1c2874',h:190,n:22,seed:5})});box(1432,114,14,422,'#23307f');camera(lerp(960,850,k),lerp(540,700,k),lerp(1,4.4,k));
      box(120,520,60,480,'#7a4a34',14);box(1640,680,56,320,'#7a4a34',14);box(150,800,1520,130,'#fff0dc',30);oval(380,770,190,70,'#fffaf0');dot(420,700,96,'#ffd0a1');path('M330 690C320 580 480 560 520 640C480 620 440 630 420 660C390 640 350 650 330 690Z','#2a1746');curve(408,712,426,724,444,712,'#7a3f3a',6);curve(476,712,490,722,504,712,'#7a3f3a',6);curve(440,752,458,762,476,750,'#7a3f3a',6);
      const n=10*sin(u*2.6);smoothPts([[520,770],[700,690-n],[900,650-n],[1150,700-n*.5],[1500,740],[1660,770],[1670,930],[500,930]],true);fill('#e86a7a');smoothPts([[520,770],[700,690-n],[900,650-n],[1150,700-n*.5],[1160,760],[900,720],[700,760],[540,820]],true);fill('#ff9f9a');glow(850,740-n,230,'#ffd98a',.9);dot(850,740-n,lerp(40,112,k),'#fff6c9');clip(()=>g.arc(850,740-n,lerp(34,104,k),0,TAU),()=>{g.fillStyle=vgrad(630,850,'#0f1650','#5a5fc4');g.fillRect(700,600,300,300);for(let i=0;i<9;i++)nhaTB(765+(i%5)*42+(i>4?20:0),700+(i>4?46:0),25,i);box(700,772,300,90,'#1c2470');nguoiGac(850,752,.3,{look:[.4,-.2]});});for(let i=0;i<3;i++){const p=frac(u*.4+i/3);g.save();fade(sin(p*PI));text(560+p*150,600-p*210,'z',50+p*40,{c:'#c9d3ff',w:900,qa:false});g.restore()}done();return}
  if(s.t<t1){// người gác cầm đèn đứng cổng
    const u=s.t-g1;pho(u*40);camera(lerp(900,960,smooth(u/1.6)),560,lerp(1.2,1.04,smooth(u/1.6)));box(-60,860,W+120,400,'#1c2470');box(-60,860,W+120,14,'#8f9cf0');for(const x of[560,1360]){box(x-60,330,120,540,'#6a4fb8',16);box(x+20,330,40,540,'#4f3a98',16);dot(x,310,64,'#ffe08a');glow(x,310,220,'#ffe08a',.7)}g.beginPath();g.arc(960,440,400,PI*1.0,TAU);pen('#8a6fd8',46);dna(640,70+100,1280,170,{r:34,n:22,w:11,tw:3,a:'#ffe08a',b:'#ff9fb0'});
    glow(1120,790,420,'#ffd98a',.8);nguoiGac(960,760,1.95,{look:[.6*sin(u*1.6),.1],rh:[84,10],lh:[-74,40],hold(){line(0,0,0,26,'#23203a',6);box(-24,26,48,56,'#ffe9a0',8);box(-28,20,56,12,'#c98a3a',4);box(-28,78,56,12,'#c98a3a',4)}});motes(22,{c:'#ffe9a0',a:.7});done();return}
  if(s.t<d1){// ca đêm: thợ sửa trên thang, hàn nấc DNA
    const u=s.t-t1;bg('#0a3a4a','#137a80','#48c0a8');for(let i=0;i<9;i++)box(i*230+20,0,110,H,'#ffffff0c');glow(1040,470,760,'#ffe9a0',.4);camera(lerp(1080,960,smooth(u/1.4)),540,lerp(1.2,1.03,smooth(u/1.4)));dna(-120,430,2040,430,{r:150,n:28,w:30,tw:2.3,sp:.06,a:'#eafcff',b:'#8fe0d8'});box(-60,950,W+120,200,'#0a2f3f');
    for(const[x,i,f]of[[560,1,.1],[1080,4,.6],[1540,3,.35]]){const y=700+6*sin(s.t*6+i);for(const d of[-1,1])line(x+d*60,960,x+d*48,y+80,'#c98a4a',14);for(let j=0;j<4;j++)line(x-56,y+120+j*42,x+56,y+120+j*42,'#c98a4a',10);thoHan(x,y-10,1.45,-1,s.t+f,i,{tx:92,ty:-92+8*sin(s.t*8+i)});const sx=x+126*1.45*.98,sy=y-10-122*1.45;for(let j=0;j<10;j++){const a=rand(j+floor(s.t*20)+i)*TAU,q=30+80*rand(j*3+floor(s.t*20));line(sx,sy,sx+cos(a)*q,sy+sin(a)*q,j%2?'#fff':'#ffe27a',5)}glow(sx,sy,120,'#fff6c0',.9)}done();return}
  if(s.t<k1){// tế bào hỏng tự gói mình thành túi, xe chở đi
    const u=s.t-d1,k=clamp((u-.5)/1.3);pho(200+u*60);camera(960,560,lerp(1.14,1,smooth(u/1.2)));box(-60,860,W+120,400,'#1c2470');box(-60,860,W+120,14,'#8f9cf0');glow(860,640,440,'#ffd98a',.55);if(k<1){const q=1-inCubic(k);keNoiLoan(860,690,170*q+10,{k:.55,cuoi:-.4,tua:.35*q,seed:5,rot:.05*sin(s.t*24)*(k>0),look:[.2,-.4]})}
    for(let i=0;i<8;i++){const kk=outBack((k-.35-i*.06)/.3),ro=smooth((u-1.75-i*.06)/1),x0=860+(i%4-1.5)*96,y0=790-floor(i/4)*92-40*sin(clamp(kk)*PI);if(kk>0){const x=lerp(x0,1500+(i%4-1.5)*62,ro),y=lerp(y0,730-floor(i/4)*52,ro)-160*sin(ro*PI);at(x,y,.1*sin(i+s.t*3),kk*lerp(1,.72,ro));khoi('M-44 6C-46-40 46-40 44 6C44 48-44 48-44 6Z',['#8f9cf0','#b58af0','#6fc0f0'][i%3],{dx:-4,dy:-6});path('M-14-30L-22-52L0-42L22-52L14-30Z','#ffd24a');done()}}
    nguoiGac(420,730,1.4,{look:[.9,0],rh:[100,-10-20*sin(s.t*5)]});const xx=1560+smooth((u-3)/1.2)*700;at(xx,870,0,1.5);box(-190,-36,300,26,'#ffd24a',6);for(const w of[-120,40,140])dot(w,0,30,'#0f1650');for(const w of[-120,40,140])dot(w,0,12,'#c9d3ff');box(96,-120,110,100,'#ff8a5c',12);box(140,-106,56,46,'#bff0ff',6);done();done();return}
  // rộng: trời hửng, cả phố vẫn sáng đèn; người gác ngáp rồi đứng thẳng lại, thợ mới tới thay ca
  const u=s.t-k1,D=s.d-k1,h=smooth(u/D);bg(mix('#1c2470','#4a5fc4',h),mix('#3f4aa8','#ff9f9a',h),mix('#7a6fc8','#ffe0a8',h));dot(1180,lerp(640,300,h),170,'#ffe9b0');glow(1180,lerp(640,300,h),700,'#ffd98a',.8);for(let r=0;r<3;r++)for(let i=0;i<12-r*2;i++){const w=[120,170,230][r];g.save();fade([.5,.75,1][r]);nhaTB(-60+i*w*1.75+r*70,[470,590,720][r]+24*sin(i*2),w*.8,i+r*3,(r===2&&i===2)?.12:1);g.restore()}
  camera(960,lerp(600,540,h),lerp(1.12,1,h));box(-300,880,2600,400,'#2a3390');box(-300,880,2600,16,'#ffc9a8');const ng=bump(u,.3,.7,1.1,1.5);nguoiGac(760,770,1.6,{look:[.5,-.2],open:ng,mood:0,lh:ng>.3?[-24,-10]:[-74,40],rh:[82,-70+10*sin(s.t*5)*(u>2)]});
  [0,1,2].forEach(i=>{const x=lerp(2200,1080+i*230,outCubic((u-.5-i*.18)/1.4)),y=800-14*abs(sin(s.t*7+i))*(u<2.4+i*.2);thoHan(x,y,1.4,1,s.t+i,i+2,{tx:104,ty:i?-20:-60-20*sin(s.t*8)})});motes(26,{c:'#fff3c4',a:.7});done()},
'soi-chi'(s){
  const a=s.at('Nó không')-.2,b=s.at('Nó nằm')-.25;
  if(s.t<b){// lần chỉ trên bảng, rồi chỉ tuột khỏi các tấm ảnh
    const roi=smooth((s.t-a-.35)/.8),k=smooth(s.t/a);bg('#3a1426','#6b1f3a');for(let i=0;i<24;i++)box(i*84,0,42,H,'#ffffff08');box(70,70,1780,900,'#8a5a2b',18);box(100,100,1720,840,'#c98a52');camera(lerp(620,960,k),lerp(600,540,k),lerp(1.5,1,k));
    const A=[[420,360],[960,300],[1500,360]];anh(420,430,430,360,-.05,()=>voi(-40,150,.52,{look:[.5,0]}),{nen:'#ffc98a'});anh(960,370,430,360,.03,()=>{at(-10,50,0,1);chuotDui(0,60,.86,{});done()},{nen:'#d98a7a'});anh(1500,430,430,360,.05,()=>caVoi(0,0,.38,{loai:'cong'}),{nen:'#5fb6e8'});
    const px=lerp(520,1240,k),py=760+20*sin(s.t*2);const D=roi*420;chiDo(-40,700,A[0][0],A[0][1]-90+D*1.1,1,{sag:60*(1-roi)+20,w:11});chiDo(A[0][0],A[0][1]-90+D*1.1,A[1][0],A[1][1]-90+D*1.25,1,{sag:70,w:11});chiDo(A[1][0],A[1][1]-90+D*1.25,A[2][0],A[2][1]-90+D*1.1,1,{sag:70,w:11});chiDo(A[2][0],A[2][1]-90+D*1.1,1960,720,1,{sag:40,w:11});for(const q of A)if(roi<.1)ghim(q[0],q[1]-90,'#ffd24a');
    domTT(px,820,1.45,{look:[.2,-.9],smile:.6,mood:roi>.2?.8:0,open:roi>.2?.4:0,rh:[72,lerp(-50,-30,k)+14*sin(s.t*4)],lh:[-72,-40-14*sin(s.t*4)],mu:-.2});done();vignette(.4,'#1c0814');return}
  // chỉ xoắn thành DNA, chạy trong từng nhân chứng, rồi trong chính Đom
  const u=s.t-b,k=smooth(u/1.7);bg('#1a0a3a','#4a1a6a','#a83a6a');stars({n:80,a:.6});glow(960,560,1000,'#ff6b7a',.35);camera(lerp(760,960,smooth(u/2)),540,lerp(1.25,1,smooth(u/2)));
  const mau=(ve)=>ve();voi(330,900,.92,{c:'#5a4fa8',look:[.6,-.2],smile:.9});caVoi(960,330,.92,{loai:'cong',look:[.5,.3],smile:.9});chuotDui(1010,900,1.25,{c:'#b85a8a',smile:1});
  const S=(x,y,u2,v,r,t0,n=16,tw=1.6)=>{const p=smooth((u-t0)/.7);if(p>0){for(let i=1;i<4;i++)glow(lerp(x,u2,i/4),lerp(y,v,i/4),r*4.2,'#ff5a6a',.5*p);dna(x,y,u2,v,{r,n,w:max(7,r*.24),tw,a:'#ff4a5c',b:'#ffd0c4',p,sp:.22})}};
  S(150,590,460,560,44,.1);S(860,808,1180,810,34,.45);S(520,350,1230,310,46,.75,24,2.6);
  // Đom sờ bụng mình, thấy nó cũng ở đó
  domTT(1600,640,1.9,{look:[-.1,.9],smile:1,mood:.6,open:u>1.5?.4:0,rh:[60,lerp(50,96,k)],lh:[-60,lerp(50,96,k)],glow:.5+.5*k});S(1586,740,1586,900,34,1.15,9,1.1);motes(40,{c:['#ff8f9a','#ffe08a'],a:.7,r:6});done()},
'vu-an-hay-nhat'(s){
  const b=s.at('Hồ sơ')-.25,c=s.at('Và ngoài khơi')-.35;
  if(s.t<b){// kẻ tình nghi vừa giơ búa thì bị vỗ vai; nó hạ búa, trở lại hiền
    const u=s.t,v=s.at('vì chưa kịp')-.2,ha=smooth((u-v)/.6),kk=1-smooth((u-v-.35)/.7);bg('#1f4aa0','#4a8fd8','#a8e0f0');for(let i=0;i<14;i++){g.save();fade(.35);cell(rand(i+2)*W,rand(i*3)*620,90+60*rand(i),{c:'#7fc4f0',nuc:'#4a7fd0',seed:i});g.restore()}box(-60,860,W+120,300,'#1f3a80');box(-60,860,W+120,16,'#a8d0ff');camera(lerp(1000,960,smooth(u/1.5)),560,lerp(1.24,1.05,smooth(u/1.5)));
    ketSat(1430,560,.62,()=>OK6.forEach(([x,y],i)=>oKhoa(x,y,112,i,{})));const y=690;keNoiLoan(860,y,175,{k:max(.0,kk*.85),tua:.4*kk,gai:kk,cuoi:kk>.4?.9:0,look:ha<.3?[.9,0]:[-.9,-.1],seed:6});if(kk<.45)mouth(858,y+52,54,{smile:.9,c:'#1b2a6a'});
    const r=lerp(-.9+.08*sin(u*20),1.5,ha),hx=1040,hy=lerp(640,760,ha);line(1000,700,hx,hy,mix('#54b9ee',SH.c,kk*.85),30);at(hx,hy,r);box(-10,-190,20,220,'#8a5a2b',6);khoi('M-80-250H80V-170H-80Z','#8a93ad',{dx:-4,dy:-8,sh:'#5b6484'});done();
    nguoiGac(530,700,1.75,{look:[.9,0],mood:ha<.2?-.4:0,lh:[-60,50],rh:[106,lerp(-60,-14,outBack((u-v+.35)/.3))+5*sin(u*9)*ha]});done();return}
  if(s.t<c){// phòng thám tử buổi sớm: ghế trống, hồ sơ mở, cửa sổ nhìn ra biển
    const u=s.t-b;phong();dim(.12,'#ff9a6b');banLam(800);denBan(260,820,1.25,0);glow(330,320,620,'#ffe0a0',.6);chum(330,320,.35,1500,330,'#fff0c0',.4);camera(lerp(900,820,smooth(u/2)),lerp(600,560,smooth(u/2)),lerp(1.12,1.26,smooth(u/2)));
    at(960,900,-.04,1.15);box(-420,-190,840,400,'#00000033',14);box(-430,-200,840,400,'#d99a34',14);box(-410,-184,390,366,'#fffaf0',6);box(6,-184,390,366,'#fff6e0',6);text(-215,-120,'PETO',74,{c:'#7a2338',w:900});for(let i=0;i<5;i++)box(-380,-54+i*42,[320,280,330,240,180][i],10,'#cfc3a8',5);text(200,20,'?',250,{c:SH.d,w:900,qa:false});const f=frac(u*.55);if(f<.7){const w=.3+.7*abs(cos(f/.7*PI));path(`M-6-184Q${200*w}-${230+70*sin(f/.7*PI)} ${390*w}-${184+60*sin(f/.7*PI)}V${182-60*sin(f/.7*PI)}Q${200*w} ${140-70*sin(f/.7*PI)}-6 182Z`,'#fffdf4')}done();
    // mũ thám tử treo ở góc đèn
    at(1500,790,.05*sin(u*2),1.7);path('M-100 6C-60-14 60-14 100 6C64 26-64 26-100 6Z','#9a6410');path('M-62 0C-66-64-34-78-6-66C18-80 62-66 60 0C30 12-30 12-62 0Z',PT.mu);path('M-63-14C-30 0 30 0 61-14V0C30 12-30 12-63 0Z',SH.d);done();motes(30,{c:'#fff3c4',a:.8});done();vignette(.25,'#3a1a10');return}
  // con mắt khổng lồ của hiện trường đầu phim: chớp, rồi lùi ra — nó bơi lên bình minh
  const u=s.t-c,D=s.d-c,lui=inOut((u-.75)/2.3),len=smooth((u-1.0)/2.6);const Z=lerp(2.3,1,lui),cx=0,sx=lerp(900,1010,lui),sy=lerp(560,640,lui),S=5.2*pow(1.3/5.2,lui),rot=lerp(0,-.25,lui),mat=lerp(-800,452,len),EX=lerp(1000,1330,lui),EY=lerp(520,452,lui),lx=285*S,ly=26*S;
  bg('#0c4a9a','#1277c0','#1fa9d8','#6fdfe8');lightShafts({a:.2,h:1100});
  if(len>0){// mặt biển hạ xuống: nửa trên là trời bình minh
    clip(()=>g.rect(-50,-50,W+100,mat+50),()=>{g.fillStyle=vgrad(mat-420,mat,'#ff8f8a','#ffc08a','#fff0c0');g.fillRect(-50,-50,W+100,mat+60);const sy2=mat-90;rays(1760,sy2-60,{n:20,a:.16,r:1500});glow(1760,sy2-60,560,'#fff3b0',.9);dot(1760,sy2-60,120,'#fffbe0');for(let i=0;i<5;i++)cloud(150+i*400+s.t*8,mat-250+50*(i%2),.7+.2*(i%3),'#ffe0d0')})}
  hills(1000,'#0d3f8e',{seed:21,amp:50});for(let i=0;i<3;i++)sanHo([90,1840,1640][i],[1130,1140,1180][i],[1.0,1.15,.7][i],[SH.c,'#ffcf5c','#ff8fa0'][i],i+2);dan(200,820,8,.45,'#ffcf5c',4,50);
  const mo=smooth((u-.15)/.45),ex=lerp(960-285*5.2+0,0,lui);const P=caVoi(EX-lx*cos(rot)+ly*sin(rot),EY-lx*sin(rot)-ly*cos(rot),S,{amp:lerp(.35,.8,lui),sp:.2,rot,look:[lerp(-.2,.6,lui),lerp(.1,-.5,lui)],shut:(1-mo)||bump(u,3.9,4.0,4.08,4.25),smile:1,
    tren(pt){const q=smooth((u-2.2)/1.6);if(q<=0)return;const A=[],B=[];for(let i=0;i<=60*q;i++){const v=.16+.74*i/60,h=.34*(1-i/90),w=i*.55-u*3;A.push(pt(v,-.12+h*sin(w)));B.push(pt(v,-.12-h*sin(w)))}for(let i=2;i<A.length;i+=3)line(...A[i],...B[i],'#ffb0a0',4);for(const[Q,cc]of[[A,'#ff3f56'],[B,'#ff8f7a']]){g.beginPath();Q.forEach((e,i)=>i?g.lineTo(...e):g.moveTo(...e));pen(alpha(cc,.35),22);g.beginPath();Q.forEach((e,i)=>i?g.lineTo(...e):g.moveTo(...e));pen(cc,9)}const e=A[A.length-1];glow(...e,70,'#fff0b0',.8)}});
  // băng HIỆN TRƯỜNG tuột ra, đàn cá kéo đi
  const go=inCubic((u-.45)/1.6);if(go<1){at(0,0,0);const py=bangHienTruong(-200+go*2500,2200,960);if(go<.3){at(985,py(985)+3,-.035);text(0,0,'HIỆN TRƯỜNG',76,{c:'#23203a',w:900});done()}fish(-200+go*2500-40,965,1.9,{c:'#ff6b57',f:'#ffd24a'});done()}
  if(len>.05){// vạch nước sóng sánh trước lưng cá
    g.beginPath();for(let i=0;i<=48;i++){const x=i*42-40,y=mat+12*sin(i*.7+s.t*2)+6*sin(i*1.6-s.t*1.3);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#eafcff',11);
    const th=u-3.1;if(th>0){const[hx,hy]=P(.13,-1);const cao=outCubic(th/.45)*320*(1-.1*sin(th*5)*exp(-th)),mo2=1-smooth((th-2.7)/.8);g.save();fade(.92*mo2);for(const d of[-1,1]){ong(bez([hx,hy+8],[hx+d*4,hy-cao*.6],[hx+d*34,hy-cao*1.05],[hx+d*130*min(1,th*1.6),hy-cao*.82],20),20,64,'#ffffff');for(let i=0;i<7;i++){const k=frac(th*.55+i/7),qx=hx+d*(96+70*k+16*sin(i*2)),qy=hy-cao*.86+k*150-30*sin(i*3);dot(qx,qy,(38-22*k)*min(1,th*1.5),i%2?'#ffffff':'#ffeadb')}}g.restore();for(let i=0;i<20;i++){const k=frac(th*.7+rand(i)),q=(rand(i*3)-.5)*2;g.save();fade((1-k)*mo2*min(1,th));dot(hx+q*230*k,hy-cao*sin(k*2.6),9,'#fff');g.restore()}}
    // Đom tí hon đứng trên lưng, vẫy mũ
    const dp=outBack((u-3.3)/.6);if(dp>0){const[ax,ay]=P(.5,-1);domTT(ax,ay-96*dp,.7*dp,{look:[.7,-.4],smile:1,open:.4,glow:1,lh:[-86,40],rh:[80,-96+22*sin(s.t*7)]})}}
  bubbles(16,{a:.4,r:9})}
});

})();
