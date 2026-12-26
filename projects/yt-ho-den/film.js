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
// VẬT CHỦ ĐẠO của video hố đen: hố đen (đường đi ánh sáng tính thật theo Schwarzschild), nền sao bị bẻ cong,
// lưới không–thời gian, Cục Tẩy, Tí phi hành gia, các ngôi sao có mặt, Trái Đất có mặt, bảng + sân thượng, xe máy, đám lửa, bàn tay trọng lực.
// ==================== 1. HỐ ĐEN ====================
// Đơn vị: khối lượng = 1, bán kính chân trời = 2, bóng = 5,196. Bảng tia sáng tính một lần rồi dùng lại.
const LUA=['#3d0b33','#7d1440','#c4283a','#f0531f','#ff8a1c','#ffbe3a','#ffe88f','#fffbe8'],LAM=['#0c1450','#14307f','#1a5fc4','#1f97ee','#46c8ff','#8fe9ff','#d6f8ff','#ffffff'];
const BC=sqrt(27);let _tia=null;
function bangTia(){if(_tia)return _tia;const N=240,bs=[];for(let i=1;i<=40;i++)bs.push(BC*i/40.2);for(let i=0;i<=150;i++)bs.push(BC+pow(10,-4+i/150*5.55));
  const cot=bs.map(b=>{let u=0,v=1/b;const h=TAU/N,o=[0],f=u=>-u+3*u*u;for(let i=0;i<N;i++){if(u>1.2||(u<=0&&i>2)){o.push(u>1?9:-9);continue}const a1=v,b1=f(u),a2=v+h/2*b1,b2=f(u+h/2*a1),a3=v+h/2*b2,b3=f(u+h/2*a2),a4=v+h*b3,b4=f(u+h*a3);u+=h/6*(a1+2*a2+2*a3+a4);v+=h/6*(b1+2*b2+2*b3+b4);o.push(u)}return o});
  return _tia={bs,cot,N}}
function timB(gm,r,tu){const{bs,cot,N}=bangTia(),q=gm/TAU*N,i=min(N-1,floor(q)),k=q-i,U=c=>{const a=c[i],b=c[i+1];return a>5||b>5?9:lerp(a,b,k)},m=1/r;let pu=9;for(let j=tu;j<bs.length;j++){const u=U(cot[j]);if(u<=m){const z=j&&pu<5?clamp((pu-m)/((pu-u)||1)):1;return j>tu?lerp(bs[j-1],bs[j],z):bs[j]}pu=u}return bs[bs.length-1]}
const _dia={},DR=[6,6.4,6.9,7.4,8,8.7,9.4,10.2,11.1,12.1,13.3,14.7,16.2,18,20.2],DN=192,_cg=i=>pow(cos(i),.55);
function diaBang(inc){const K=round(inc*10);if(_dia[K])return _dia[K];const i=inc*PI/180,D=[],S=[];for(const r of DR){const d=[],s=[];for(let n=0;n<=DN;n++){const u=n/DN*TAU,f=atan2(sin(u)*_cg(i),cos(u)),gm=Math.acos(sin(i)*cos(f)),ex=sin(f),ey=-cos(i)*cos(f),L=hypot(ex,ey)||1,b=timB(gm,r,0),b2=timB(TAU-gm,r,40),X=ex/L,Y=-ey/L;
    const gd=sqrt(1-3/r)/(1+pow(r,-1.5)*b*sin(i)*X),g2=sqrt(1-3/r)/(1-pow(r,-1.5)*b2*sin(i)*X);d.push([X*b/BC,Y*b/BC,gd]);s.push([-X*b2/BC,-Y*b2/BC,g2])}D.push(d);S.push(s)}D.cg=_cg(i);return _dia[K]={D,S}}
function diemDia(G,r,f){const n=frac(atan2(sin(f)/G.cg,cos(f))/TAU)*DN,i=min(DN-1,floor(n)),k=n-i;let j=0;while(j<DR.length-2&&r>DR[j+1])j++;const q=(r-DR[j])/(DR[j+1]-DR[j]),A=G[j],B=G[j+1],o=[];for(let c=0;c<3;c++)o.push(lerp(lerp(A[i][c],A[i+1][c],k),lerp(B[i][c],B[i+1][c],k),q));return o}
// hố đen. R = bán kính cái bóng (px). inc = góc nhìn (90 = ngang mép đĩa). o.dia=0..1 độ đầy của đĩa, o.quet = phần góc đã hiện
function hoDen(x,y,R,o={}){const {inc=80,rot=0,t=T,mau=LUA,dia=1,quet=1,vien=1,hao=1,sp=1,nhe=0,mat}=o;at(x,y,rot,R);
  if(hao&&dia){g.save();g.scale(1,.62);glow(0,0,5.6,mau[3],.42*hao*dia);g.restore();glow(0,-.2,2.6,mau[4],.5*hao*dia)}
  dot(0,0,1.005,'#030008');if(vien){ring(0,0,1.02,alpha(mau[5],.9*vien),.035);if(!dia){g.save();fade(.5*vien);dot(0,0,1.5,rgrad(0,0,.98,1.5,alpha(mau[5],.55),alpha(mau[4],0)));g.restore();dot(0,0,1.005,'#030008')}}
  if(dia>.01){const {D,S}=diaBang(inc);if(quet>=1){g.save();fade(dia);g.beginPath();D[0].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));S[0].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));fill('#0d0312');g.restore();dot(0,0,1.005,'#030008')}const lop=(G,j,phu)=>{const A=G[j],B=G[j+1],pr=1-(j/(DR.length-2)),step=2;let n=0;const lvl=n=>{const k=A[min(DN,n+1)][2];return clamp(round((.9+5.2*pow(pr,.8))*pow(k*1.28,1.7)*(phu?.8:1)),0,7)};
      while(n<DN*quet){const c=lvl(n);let m=n+step;while(m<DN*quet&&lvl(m)===c)m+=step;m=min(m,DN);g.beginPath();const nh=(q,z)=>{const i=((q%DN)+DN)%DN;return lerp(A[i][z],B[i][z],.5)},ria=(q,k,z,E)=>{const i=((q%DN)+DN)%DN;return lerp(E[i][z],nh(q,z),k)},e=quet<1||m-n>=DN?0:5+floor(9*rand(j*7+n));for(let q=n;q<=m;q++)q===n?g.moveTo(A[q][0],A[q][1]):g.lineTo(A[q][0],A[q][1]);for(let q=1;q<=e;q++)g.lineTo(ria(m+q,q/e,0,A),ria(m+q,q/e,1,A));for(let q=e-1;q>0;q--)g.lineTo(ria(m+q,q/e,0,B),ria(m+q,q/e,1,B));for(let q=m;q>=n;q--)g.lineTo(B[q][0],B[q][1]);for(let q=1;q<=e;q++)g.lineTo(ria(n-q,q/e,0,B),ria(n-q,q/e,1,B));for(let q=e-1;q>0;q--)g.lineTo(ria(n-q,q/e,0,A),ria(n-q,q/e,1,A));g.closePath();g.save();fade(dia*(j>10?.82-.24*(j-10):1));fill(mau[c]);if(j<11){g.strokeStyle=mau[c];g.lineWidth=.012;g.stroke()}g.restore();n=m}};
    for(let j=DR.length-2;j>=0;j--)lop(S,j,1);ring(0,0,1.012,alpha(mau[7],.85*dia),.022);for(let j=DR.length-2;j>=0;j--)lop(D,j,0);
    const ns=nhe?44:100;for(let i=0;i<ns;i++){const r=6.2+13.6*pow(rand(i*3.7+1),1.35),w=5.4*sp*pow(6/r,1.5),f0=rand(i*1.9+4)*TAU+t*w*.62,L=.22+.75*rand(i*5.3);if(frac(f0/TAU)>quet)continue;const m=16,a=diemDia(D,r,f0),lv=clamp(round((1+5.2*pow(1-(r-6)/14.5,.8))*pow(a[2]*1.28,1.7)),0,7),c=mau[clamp(lv+(i%3===0?-2:1),0,7)];
      g.beginPath();for(let q=0;q<=m;q++){const p=diemDia(D,r,f0-L*q/m);q?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}const th=abs(diemDia(D,min(20,r+.7),f0-L/2)[1]-diemDia(D,r,f0-L/2)[1]);g.save();fade(dia*(r>15?.55:.85));pen(c,clamp(th*.8,.008,.05));g.restore()}
    }
  if(mat)mat();done()}
// nền sao bị khối nặng bẻ cong. E = bán kính Einstein (px)
function saoCong(x,y,E,o={}){const {n=230,seed=1,dx=0,dy=0,c=['#ffffff','#ffe9b8','#9fd4ff','#ffb3d1'],a=1,t=T,min:mn=0}=o;for(let i=0;i<n;i++){const z=.3+.7*rand(seed+i*4.7),sx=frac(rand(seed+i)+dx*z/W)*(W+200)-100,sy=frac(rand(seed+i*2.9+5)+dy*z/H)*(H+200)-100,be=hypot(sx-x,sy-y)||1,an=atan2(sy-y,sx-x),th=(be+sqrt(be*be+4*E*E))/2,k=th/be,r=1.2+2.3*z,tw=.55+.45*sin(t*(1+2*rand(i))+i)**2;g.save();fade(a*tw*(.45+.55*z));const C=c[i%c.length];
    if(k>1.25){const L=min(1.1,(k-1)*r*4.2/th);ring(x,y,th,C,r*1.35,an-L/2,an+L/2);if(k>1.8){const t2=E*E/th;if(t2>mn)ring(x,y,t2,C,r*.8,an+PI-L*.4,an+PI+L*.4)}}else{const X=x+cos(an)*th,Y=y+sin(an)*th;i%29===0?spark(X,Y,9*z+5,C):dot(X,Y,r,C)}g.restore()}}
// ==================== 2. LƯỚI KHÔNG–THỜI GIAN ====================
// khoi = [{x,z,m,w}] ; x,z theo đơn vị ô lưới (0,0 giữa). Trả về hàm chiếu (x,z,cao)→[px,py,tỉ lệ]
function luoi(o={}){const {khoi=[],y0=250,cao=5.2,xa=9,f=1150,c1='#28e0ff',c2='#6a4bff',nx=13,z0=-7,z1=7,rot=0,a=1,w=4}=o,lun=(X,Z)=>khoi.reduce((s,k)=>s+k.m/sqrt((X-k.x)**2+(Z-k.z)**2+k.w*k.w),0),cr=cos(rot),sr=sin(rot);
  const ch=(X,Z,h=0,bo=0)=>{const x=X*cr-Z*sr,z=X*sr+Z*cr,d=xa-z,k=f/d;return[960+x*k,y0+(cao+(bo?0:lun(X,Z))-h)*k,k/100]};ch.lun=lun;
  g.save();fade(a);for(let d=0;d<2;d++)for(let i=-nx;i<=nx;i++){const m=44;for(let q=0;q<m;q+=1){const p=lerp(-nx,nx,q/m),p2=lerp(-nx,nx,(q+1)/m),A=d?[i,p]:[p,i],B=d?[i,p2]:[p2,i],za=A[0]*sr+A[1]*cr,zb=B[0]*sr+B[1]*cr;if(max(za,zb)>xa-2.2)continue;const P1=ch(...A),P2=ch(...B),s=lun(...A);g.save();fade(clamp((za+nx)/8+.08)*(.55+.45*clamp(s)));line(P1[0],P1[1],P2[0],P2[1],mix(c2,c1,clamp(s*1.1)),w*clamp(P1[2],.4,3));g.restore()}}g.restore();return ch}
// ==================== 3. CỤC TẨY ====================
// Cái lau bảng: lưng gỗ, bụng nỉ sọc. Gốc tọa độ ở giữa thân, chân chạm y=+112
function tay(x,y,s=1,o={}){const {t=T,dir=1,look=[.3,0],mood=0,smile=.5,open=0,shut,lh,rh,rot=0,bep=0,chan=1,buoc=0,bui=.5,hat,san=1}=o,sq=1-bep*.18,sx=1+bep*.12;at(x,y,rot,s*dir,s);
  if(chan){if(san)softShadow(0,116,130,16,.35);for(const d of[-1,1]){const w=buoc*TAU+(d>0?PI:0),fx=d*46+(buoc?26*cos(w):0),fy=104-(buoc?max(0,sin(w))*20:0);limb(d*44,58,fx,fy,26,26,-d*.4,'#3a2152',15);path(`M${fx-15} ${fy+8}q-2-18 15-18q22 1 27 18z`,'#ff4f6d');box(fx-17,fy+5,31,7,'#ffffff',3)}}
  const L=lh||[-150,26+6*sin(t*2.1)],Rr=rh||[150,26+6*sin(t*2.1+1)];limb(-108,4,L[0],L[1],46,46,1,'#3a2152',15);
  g.save();g.translate(0,bep*22);g.scale(sx,sq);
  // bụng nỉ
  const soc=['#ff5d73','#fff1d6','#3f7bff','#fff1d6','#ff5d73','#fff1d6','#3f7bff','#fff1d6','#ff5d73'];clip(()=>g.roundRect(-118,6,236,64,[8,8,22,22]),()=>{box(-118,6,236,64,'#e9d9b8');soc.forEach((c,i)=>{box(-118+i*26.3,6,27,64,c);box(-118+i*26.3+19,6,7,64,dark(c,.22))});box(-118,6,236,12,'#2a124055');for(let i=0;i<26;i++)if(rand(i+3)<bui)dot(-110+rand(i)*220,26+rand(i*3)*42,3+7*rand(i*7),'#ffffffb0')});
  // lưng gỗ
  g.beginPath();g.roundRect(-126,-74,252,88,[40,40,14,14]);fill('#c9702f');clip(()=>g.roundRect(-126,-74,252,88,[40,40,14,14]),()=>{box(-126,-74,252,50,'#e58a3c');box(-126,-74,252,14,'#ffb061');for(let i=0;i<5;i++)curve(-130,-44+i*14,-20+30*sin(i*2),-58+i*16,130,-46+i*14,'#a4551f66',4);box(70,-80,70,100,'#7a35173a')});
  oval(-68,-14,15,9,'#ff6a5a88');oval(70,-14,15,9,'#ff6a5a88');eyes(0,-36,21,{gap:3.1,look,mood,shut:shut??blink(t,.4),bc:'#4a1d12'});mouth(0,-9,38,{smile,open,c:'#4a1d12'});if(hat)hat();g.restore();
  limb(108,4,Rr[0],Rr[1],46,46,-1,'#3a2152',15);for(const p of[L,Rr]){dot(p[0],p[1],17,'#ffffff');curve(p[0]-7,p[1]-6,p[0],p[1]-11,p[0]+8,p[1]-6,'#cfd3ec',4)}done()}
// viên phấn
function phanVien(x,y,s=1,rot=0,c='#fff9ea'){at(x,y,rot,s);box(-9,-52,18,96,dark(c,.12),7);box(-9,-52,11,96,c,6);poly([[-8,40],[9,40],[3,54],[-4,52]],c);box(-10,-30,20,34,'#ff9f43',3);box(-10,-30,8,34,'#ffc27a',3);done()}
// ==================== 4. TÍ PHI HÀNH GIA ====================
// lưng quay lại: lung=1. Gốc ở hông. keo = độ dài kéo sợi (1 = bình thường)
function ti(x,y,s=1,o={}){const {t=T,dir=1,rot=0,lh=[-74,-22],rh=[74,-22],lf=[-26,112],rf=[26,112],look=[.2,0],mood=0,smile=.6,open=0,lung=0,keo=1,ao='#f4f1ff',vien='#ff7a2f',kinh='#7fe0ff',shut}=o,b=dark(ao,.22),n=dark(ao,.4);at(x,y,rot,s*dir,s*keo);
  const balo=()=>{box(-52,-108,104,112,'#5a55a0',18);box(-52,-108,40,112,'#7d78c9',18);box(-38,-122,20,22,vien,5);box(18,-122,20,22,'#ffd23f',5);box(-30,-60,60,10,'#2c2766',5);box(-30,-40,60,10,'#2c2766',5);dot(30,-82,7,sin(t*6)>0?'#ff4f6d':'#7a1c3a')};
  if(!lung)balo();
  for(const[d,f]of[[-1,lf],[1,rf]]){limb(d*22,-4,f[0],f[1],58,58,-d*.5,d>0?b:ao,36);const a=.0;at(f[0],f[1],a);box(-24,-8,50,28,n,11);box(-24,10,50,12,'#3b3570',5);box(-20,-22,38,13,vien,5);done()}
  limb(-42,-78,lh[0],lh[1],44,44,1,b,30);dot(lh[0],lh[1],18,vien);
  path('M-50 8C-58-40-54-104 0-106C54-104 58-40 50 8Q0 26-50 8Z',ao);path('M14-105C52-98 56-40 50 8Q34 15 18 17C38-30 36-74 14-105Z',b);box(-46,-8,92,14,vien,6);if(!lung){box(-26,-70,52,38,'#3b3570',8);dot(-12,-51,7,'#ff4f6d');dot(8,-51,7,'#38e0a0');box(-20,-62,38,4,'#8f89e0',2)}
  if(lung)balo();
  // mũ
  dot(0,-158,64,n);dot(-3,-161,61,ao);if(lung){path('M20-218C62-196 72-132 30-104C46-140 44-186 20-218Z',b);box(-12,-222,24,18,vien,6);curve(-44,-190,-30,-208,-10,-212,'#ffffff',7)}
  else{oval(5,-156,50,44,'#241a5c');clip(()=>g.ellipse(5,-156,46,40,0,0,TAU),()=>{oval(5,-156,46,40,'#35297c');oval(6,-146,33,32,'#ffbf8e');path('M-32-160C-26-196 34-200 42-158C26-172 10-166-2-178C-8-166-22-162-32-160Z','#2a1640');eyes(7,-150,8.5,{gap:3.3,look,mood,shut:shut??blink(t,.7),bc:'#2a1640'});mouth(7,-130,17,{smile,open});oval(-14,-137,6,4,'#ff7d7d77');oval(28,-137,6,4,'#ff7d7d77');g.save();fade(.3);path('M-44-150C-42-190-10-200 10-196C-14-184-28-164-28-128Z',kinh);g.restore()});g.beginPath();g.ellipse(5,-156,50,44,0,0,TAU);pen(vien,7);curve(-52,-188,-40,-210,-14,-219,'#ffffff',6)}
  dot(60,-160,9,vien);line(60,-168,66,-196,n,5);dot(66,-198,6,sin(t*5)>0?'#ff4f6d':'#ffd23f');
  limb(42,-78,rh[0],rh[1],44,44,-1,ao,30);dot(rh[0],rh[1],18,vien);if(o.hold){g.save();g.translate(rh[0],rh[1]);o.hold();g.restore()}done()}
// ==================== 5. CÁC NGÔI SAO ====================
const SAO={lam:{a:'#2f7dff',b:'#59c3ff',c:'#c8f4ff',v:'#1b3fd0',q:'#38a0ff'},vang:{a:'#ffb01f',b:'#ffd84a',c:'#fff6b8',v:'#ff7a1f',q:'#ff9a2a'},cam:{a:'#ff6a2a',b:'#ff9a3d',c:'#ffdf8a',v:'#d6283a',q:'#ff5a2a'}};
function ngoiSao(x,y,r,o={}){const {m='vang',t=T,seed=1,look=[0,0],mood=0,smile=.6,open=0,shut,mat=1,tua=1,bep=0,hao=1,my,tron=0}=o,C=SAO[m];if(hao){glow(x,y,r*1.95,C.q,.55*hao);glow(x,y,r*1.35,C.b,.5*hao)}at(x,y,0,1+bep*.12,1-bep*.14);
  if(tua)for(let L=0;L<2;L++){const n=22,p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+(L?-1:1)*t*.05,k=r*(i%2?(L?1.1:1.17)+.045*sin(t*2.2+i*1.9+seed):.97);p.push([cos(a)*k,sin(a)*k])}smoothPts(p);fill(L?C.a:C.v)}
  dot(0,0,r,C.a);clip(()=>g.arc(0,0,r,0,TAU),()=>{dot(-r*.1,-r*.12,r*.92,C.b);g.save();fade(.5);dot(-r*.2,-r*.24,r*.7,mix(C.b,C.c,.55));g.restore();for(let i=0;i<11;i++){const a=rand(seed+i*2)*TAU+t*.04,q=r*(.35+.58*rand(seed+i*5));if(mat&&abs(sin(a)*q)<r*.34&&abs(cos(a)*q)<r*.55)continue;g.save();fade(.55);oval(cos(a)*q,sin(a)*q,r*(.05+.1*rand(i+seed)),r*.04,i%2?C.a:C.c,a+1);g.restore()}
    for(let i=0;i<5;i++){const yy=r*(.55+.1*i),xx=r*(frac(rand(i+seed)+t*.03)*2.6-1.3);g.save();fade(.35);box(xx,yy,r*.5,r*.045,C.v,r*.03);g.restore()}ring(0,0,r*.97,alpha(C.c,.7),r*.035,PI*.95,PI*1.75)});
  if(mat){oval(-r*.5,r*.2,r*.13,r*.08,alpha(C.v,.45));oval(r*.5,r*.2,r*.13,r*.08,alpha(C.v,.45));eyes(0,-r*.06,r*.16,{gap:3.5,look,mood,shut:shut??blink(t,seed),bc:'#3a1230'});if(my)my(r);if(tron){oval(0,r*.34,r*.15,r*.2*tron,'#3a1230');oval(0,r*.34+r*.1*tron,r*.09,r*.07*tron,'#ff6b81')}else mouth(0,r*.22,r*.34,{smile,open,c:'#3a1230'})}done()}
// mặt cắt sao to: các lớp như củ hành. lop = số lớp hiện (0..6)
const LOP=[['#2f7dff',1],['#19b7e8',.8],['#1fd19a',.64],['#ffd23f',.5],['#ff8f2a',.37],['#f0424f',.25]];
function saoCat(x,y,r,o={}){const {t=T,lop=6,loi=1}=o;glow(x,y,r*1.6,'#38a0ff',.5);const n=26,p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+t*.05,k=r*(i%2?1.1+.03*sin(t*2+i):1);p.push([x+cos(a)*k,y+sin(a)*k])}smoothPts(p);fill('#1b3fd0');
  LOP.forEach(([c,k],i)=>{if(i>=lop)return;const q=clamp(lop-i),R=r*k*(1+.008*sin(t*3+i))*lerp(.8,1,q);g.save();fade(q);dot(x,y,R,c);ring(x,y,R-r*.02,lite(c,.4),r*.016,PI*.9,PI*1.8);for(let j=0;j<9;j++){const a=j/9*TAU+i+t*(.05+.03*i)*(i%2?-1:1);ring(x,y,R*.9,dark(c,.2),r*.018,a,a+.22+.2*rand(j+i*7))}g.restore()});if(loi)glow(x,y,r*.3,'#fff3c0',.8)}
// ==================== 6. TRÁI ĐẤT CÓ MẶT ====================
function traiDat(x,y,r,o={}){const {t=T,look=[0,0],mood=0,smile=.5,open=0,shut,khan=0,ret=0,phong=0,spin=.12,rung=0}=o,q=rung*sin(t*46);at(x+q,y,0,1+phong*.07,1+phong*.02);earth(0,0,r,{spin,clouds:1,sea:mix('#1f7fe0','#8fc4ea',ret*.7),land:mix('#45c46a','#dff3ff',ret*.75),atmo:ret?'#bfe8ff':'#6fd0ff'});
  if(phong)for(const d of[-1,1])dot(d*r*.52,r*.2,r*.2*phong,'#ff8f9e');else for(const d of[-1,1])oval(d*r*.52,r*.16,r*.13,r*.08,'#ff7d8a88');eyes(0,-r*.1,r*.18,{gap:3,look,mood,shut:shut??blink(t,.2),bc:'#0b2a5c'});mouth(0,r*.24,r*(phong?.12:.3),{smile,open,c:'#0b2a5c'});
  if(khan){const k=khan;g.save();fade(k*2);path2(()=>{g.moveTo(-r*.86,r*.42);g.quadraticCurveTo(0,r*.98,r*.86,r*.42);g.lineTo(r*.78,r*.7);g.quadraticCurveTo(0,r*1.24,-r*.78,r*.7);g.closePath()},'#f2355b');for(let i=-3;i<=3;i++)line(i*r*.2-r*.03,r*(.84-.035*i*i),i*r*.2+r*.03,r*(1.0-.035*i*i),'#ffd9e0',r*.045);path2(()=>{const w=r*.06*sin(t*3);g.moveTo(r*.34,r*.72);g.lineTo(r*.62,r*.66);g.lineTo(r*.66+w,r*1.32);g.lineTo(r*.36+w,r*1.34);g.closePath()},'#d11f48');
    path2(()=>{g.moveTo(-r*.62,-r*.72);g.quadraticCurveTo(-r*.4,-r*1.36,0,-r*1.36);g.quadraticCurveTo(r*.4,-r*1.36,r*.62,-r*.72);g.closePath()},'#f2355b');box(-r*.7,-r*.86,r*1.4,r*.2,'#ffd9e0',r*.1);dot(0,-r*1.38,r*.15,'#ffffff');g.restore()}done()}
const path2=(f,c,w=0)=>{g.beginPath();f();w?pen(c,w):fill(c)};
// ==================== 7. BẢNG VÀ SÂN THƯỢNG ====================
// nét phấn: pts, p = phần đã vẽ, dut = nét đứt
function netPhan(pts,p=1,o={}){const {c='#fff6e0',w=9,dut=0}=o;if(p<=0)return;let L=0;const d=[0];for(let i=1;i<pts.length;i++)d.push(L+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const m=L*clamp(p);g.save();if(dut)g.setLineDash([w*2.6,w*2.1]);
  for(let k=0;k<2;k++){g.beginPath();g.moveTo(pts[0][0]+k*2,pts[0][1]-k*2);for(let i=1;i<pts.length;i++){if(d[i]<=m)g.lineTo(pts[i][0]+k*2,pts[i][1]-k*2);else{const q=(m-d[i-1])/(d[i]-d[i-1]);g.lineTo(lerp(pts[i-1][0],pts[i][0],q)+k*2,lerp(pts[i-1][1],pts[i][1],q)-k*2);break}}g.save();fade(k?.55:.95);pen(c,k?w*.45:w);g.restore()}g.restore()}
const diemNet=(pts,p)=>{let L=0;const d=[0];for(let i=1;i<pts.length;i++)d.push(L+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const m=L*clamp(p);for(let i=1;i<pts.length;i++)if(d[i]>=m){const q=(m-d[i-1])/((d[i]-d[i-1])||1);return[lerp(pts[i-1][0],pts[i][0],q),lerp(pts[i-1][1],pts[i][1],q)]}return pts[pts.length-1]};
const vongTron=(x,y,a,b=a,r=0,n=48,s=0,e=TAU)=>Array.from({length:n+1},(_,i)=>{const q=s+(e-s)*i/n,X=cos(q)*a,Y=sin(q)*b;return[x+X*cos(r)-Y*sin(r),y+X*sin(r)+Y*cos(r)]});
const xoan=(x,y,r,v=4,n=90)=>Array.from({length:n+1},(_,i)=>{const k=i/n;return[x+cos(k*v*TAU)*r*(1-k*.92),y+sin(k*v*TAU)*r*.62*(1-k*.92)]});
// bảng: gốc ở giữa mặt bảng, 1240×690. ve() vẽ nội dung trong tọa độ bảng
function bang(x,y,s,ve,o={}){const {chan=1,rot=0,may=1}=o;at(x,y,rot,s);if(chan){for(const d of[-1,1]){line(d*560,300,d*610,560,'#7a3b1c',30);line(d*560,300,d*600,560,'#a9572a',14);dot(d*612,566,24,'#2a1746');dot(d*612,566,9,'#8a84c8')}line(-585,440,585,440,'#7a3b1c',20)}
  box(-660,-378,1320,756,'#0b032244',26);box(-656,-386,1312,756,'#8f4a22',24);box(-656,-386,1312,26,'#d98a48',20);box(-656,-386,26,756,'#b9692f',18);box(-620,-350,1240,686,'#123f3c',10);
  clip(()=>g.roundRect(-620,-350,1240,686,10),()=>{path2(()=>{g.moveTo(-620,-350);g.lineTo(300,-350);g.lineTo(-240,340);g.lineTo(-620,340);g.closePath()},'#17504a');if(may)for(let i=0;i<9;i++){g.save();fade(.055);oval(-560+rand(i+2)*1100,-300+rand(i*3+1)*600,170+130*rand(i),46+40*rand(i+7),'#ffffff',-.35+.3*rand(i));g.restore()}ve()});
  box(-600,352,1200,30,'#d98a48',8);box(-600,374,1200,14,'#7a3b1c',6);for(let i=0;i<4;i++){const c=['#fff9ea','#ffd23f','#6fd8ff','#ff8fa8'][i];box(300+i*64,340,48,13,c,6);box(300+i*64,348,48,5,dark(c,.2),4)}done()}
const TROI={sang:{t:['#28b8d6','#8fe6d8','#fff0b8'],m:'#fff3b0',v:[1560,250,70],x:'#4fb4c9',g:'#2f8fb0',nen:'#f3a45c',nd:'#d97f45',tg:'#ffcf8a'},trua:{t:['#1a8df0','#5cc6ff','#c9f3ff'],m:'#ffffff',v:[1500,130,76],x:'#64b7ea',g:'#3f8fd2',nen:'#f7c56b',nd:'#e09d43',tg:'#ffe3a0'},chieu:{t:['#ff7a3d','#ffb347','#ffe58a'],m:'#fff3c0',v:[1540,430,110],x:'#e2703f',g:'#b84a48',nen:'#c9603f',nd:'#9c4238',tg:'#f2955a'},toi:{t:['#2c1670','#9a2f8f','#ff7f6a'],m:'#ffd0a0',v:[1540,560,90],x:'#6b2c84',g:'#45206e',nen:'#6a2f78',nd:'#4d2163',tg:'#8f4590'},dem:{t:['#07103f','#152a78','#2f4fae'],m:'#f4f0ff',v:[1560,190,64],x:'#1d2f7a',g:'#142258',nen:'#2f3f8f',nd:'#223072',tg:'#4757ab'}};
function bonNuoc(x,y,s){at(x,y,0,s);line(-60,60,-74,150,'#5b6a86',10);line(60,60,74,150,'#5b6a86',10);line(-68,110,68,110,'#5b6a86',7);box(-110,-50,220,110,'#8fa6bd',52);box(-110,-50,220,44,'#d5e4f0',40);for(let i=-2;i<=2;i++)box(i*38-4,-50,8,110,'#6f86a266');box(-26,-66,52,20,'#6f86a2',6);done()}
function phoiDo(x,y,x2,y2,t=T){curve(x,y,(x+x2)/2,(y+y2)/2+46,x2,y2,'#ffffffcc',5);const c=['#ff5d73','#ffffff','#ffd23f','#2ec4b6','#8a6cff'];for(let i=0;i<5;i++){const k=.12+i*.19,p=quad([x,y],[(x+x2)/2,(y+y2)/2+46],[x2,y2],k);at(p[0],p[1],.09*sin(t*1.6+i));if(i%2)box(-30,0,60,86,c[i],6),box(8,0,22,86,dark(c[i],.12),6);else{path('M-40 6L-16 0Q0 12 16 0L40 6L48 40L28 44V96H-28V44L-48 40Z',c[i]);path('M10 4L16 0L40 6L48 40L28 44V96H8Z',dark(c[i],.14))}done()}}
function chauCay(x,y,s,k=0,t=T){at(x,y,0,s);for(let i=0;i<7;i++){at(0,-60,-1+i*.33+.05*sin(t*1.3+i+x));path(k?'M0 0Q-26-70 0-150Q26-70 0 0':'M0 0Q-44-50-8-118Q40-60 0 0',i%2?(k?'#1c9e68':'#2fb86a'):(k?'#0f7f60':'#1a8f5c'));done()}if(k)for(let i=0;i<4;i++)dot(-50+i*34,-130-26*(i%2),15,['#ff5d8a','#ffd23f'][i%2]);path('M-56-64H56L42 40H-42Z','#e2603c');path('M12-64H56L42 40H18Z','#b9432f');box(-64,-76,128,24,'#ff8457',6);done()}
// sân thượng: k = khóa giờ trong TROI. Nền xa tĩnh lưu sẵn
function sanThuong(k='sang',o={}){const {san=850,px=0}=o,C=TROI[k];bg(...C.t);if(k==='dem'||k==='toi')stars({n:90,a:k==='dem'?1:.5});glow(C.v[0],C.v[1],C.v[2]*3.4,C.m,.6);dot(...C.v,C.m);if(k!=='dem')clouds(5,{c:k==='chieu'?'#ffd9a0':k==='toi'?'#c4568f':'#ffffff',y0:90,y1:330,a:.75});
  g.save();g.translate(-px*.3,0);stamp('pho'+k,-60,300,2040,640,()=>{const R=i=>rand(i*3.3+2);for(let L=0;L<2;L++)for(let i=0;i<(L?13:19);i++){const w=L?150+90*R(i):95+70*R(i+40),x=L?i*160-20*R(i):i*108,h=L?190+230*R(i+9):330+240*R(i+77),c=L?C.g:C.x,y=640-h;box(x,y,w,h+40,c,4);box(x+w*.72,y,w*.28,h+40,dark(c,.16));if(i%3===0){box(x+w*.2,y-36,w*.4,36,dark(c,.1),4)}if(L&&i%4===1)line(x+w*.5,y,x+w*.5,y-70,dark(c,.2),6);for(let r=0;r<h/52-1;r++)for(let q=0;q<floor(w/40);q++)if(R(i*31+r*7+q*3)<.62)box(x+14+q*38,y+22+r*52,20,26,(k==='dem'||k==='toi')&&R(i+r*5+q*11)<.55?'#ffd978':lite(c,.2),3)}});g.restore();
  bonNuoc(150-px*.6,640,1.05);bonNuoc(1790-px*.6,690,.85);
  box(-200,san-130,W+400,140,C.tg);box(-200,san-146,W+400,26,lite(C.tg,.35));for(let i=-1;i<13;i++)box(i*170-px%170,san-104,96,88,dark(C.tg,.12),10);
  g.fillStyle=vgrad(san,H,C.nen,C.nd);g.fillRect(-200,san,W+400,H);for(let i=0;i<5;i++)line(-100,san+i*i*13+12,W+100,san+i*i*13+12,alpha(dark(C.nd,.2),.5),3);for(let i=-9;i<=9;i++)line(960+i*150-px,san,960+i*330-px*1.6,H+60,alpha(dark(C.nd,.2),.5),3)}
// NỘI DUNG BẢNG. w = {lo,den,hut,mai}: mỗi mục 0 = chữ cũ, 1 = chữ mới; xoa = 0..1 phần đang xóa; ghi = 0..1 phần đang viết
const CHU={lo:['CÁI LỖ','CÓ ĐI KHÔNG VỀ',-228],den:['ĐEN','TỐI GIỮA, SÁNG QUANH',-86],hut:['HÚT MỌI THỨ','KÉO NHƯ VẬT NẶNG',56],mai:['MÃI MÃI','CÓ LẼ SẼ TAN',198]};
function chuBang(id,o={}){const {moi=0,ghi=1,xoa=0,x=-560,c}=o,[a,b,y]=CHU[id],s=moi?b:a,sz=moi?(s.length>16?48:60):96,W0=measure(s,sz);if(ghi<=0||xoa>=1)return W0;g.save();g.beginPath();g.rect(x-20+(W0+60)*xoa,y-70,(W0+50)*ghi-(W0+60)*xoa,150);g.clip();text(x,y,s,sz,{align:'left',c:c||(moi?(id==='mai'?'#7fe0ff':'#fff6e0'):'#ffe9a8'),max:640,qa:ghi>=1&&xoa<=0});g.restore();return W0}
// bụi phấn còn lại sau khi lau
function vetLau(x,y,w,h,p=1,seed=1){if(p<=0)return;g.save();if(p<1){g.beginPath();g.rect(x-60,y-h*1.5,(w+120)*p,h*3);g.clip()}for(let i=0;i<9;i++){g.save();fade(.045+.03*rand(seed+i));const yy=y-h*.36+rand(seed*3+i)*h*.72,q=w*(.5+.5*rand(seed+i*5)),x0=x+(w-q)*rand(seed+i*2);g.beginPath();g.moveTo(x0,yy);g.quadraticCurveTo(x0+q*.5,yy-24+40*rand(seed+i),x0+q,yy+12*rand(i));pen('#ffffff',h*(.18+.2*rand(i+seed)));g.restore()}g.restore()}
// hình vẽ trên bảng (gốc = giữa hình, rộng ~480)
const _RB=128;
function hinhLo(p=1,xoa=0){g.save();if(xoa>0){g.beginPath();g.rect(-300+600*xoa,-330,700,700);g.clip()}netPhan(vongTron(0,60,165,76),p*2.2);netPhan(xoan(0,60,150,5),p*1.6-.5,{w:7});g.restore()}
function hinhVoi(p=1,xoa=0){g.save();if(xoa>0){g.beginPath();g.rect(-340,-340,700,680*(1-xoa));g.clip()}
  const V=Array.from({length:31},(_,i)=>{const k=i/30;return[70*sin(k*7.2)*(1-k*.35),-330+290*k]});netPhan(V,p*1.6,{c:'#ffd23f',w:44});netPhan(V,p*1.6,{c:'#164a44',w:28});for(let i=1;i<30;i+=3)if(p*1.6>i/30){const q=V[i],n=V[i+1],a=atan2(n[1]-q[1],n[0]-q[0])+PI/2;line(q[0]-cos(a)*20,q[1]-sin(a)*20,q[0]+cos(a)*20,q[1]+sin(a)*20,'#ffd23f',7)}if(p>.6)netPhan([[-20,-46],[-62,6],[78,6],[36,-46]],(p-.6)*3,{c:'#ffd23f',w:12});
  for(let i=0;i<3;i++){const a=[-215,-140,190][i],q=clamp(p*3-1-i*.4);netPhan([[a,-150-30*(i%2)],[a*.8,-90],[a*.52,-20]],q,{c:'#ff9fb2',w:7});if(q>.9)poly([[a*.52,0],[a*.52-16,-30],[a*.52+18,-28]],'#ff9fb2')}g.restore()}
function hinhQuyDao(p=1,t=T){const e=vongTron(0,60,212,104,-.14);netPhan(e,p*1.4);if(p>.6){const k=frac(t*.16),q=e[floor(k*48)],b=e[min(48,floor(k*48)+1)],f=k*48%1;const X=lerp(q[0],b[0],f),Y=lerp(q[1],b[1],f);dot(X,Y,22,'#123f3c');ring(X,Y,20,'#fff6e0',7);line(X-10,Y+4,X+8,Y-6,'#fff6e0',5)}}
// ==================== 8. MÁY HÚT BỤI VŨ TRỤ ====================
function mayHut(x,y,s,o={}){const {t=T,mieng=[-560,-120],rung=1}=o;at(x+rung*4*sin(t*39),y+rung*3*sin(t*47),0,s);
  // vòi: đường cong từ thân tới miệng
  const A=[-60,-170],B=[-150,-520],C=[mieng[0]+250,-430],D=[mieng[0]+70,mieng[1]-10],P=k=>{const q=1-k;return[0,1].map(i=>q*q*q*A[i]+3*q*q*k*B[i]+3*q*k*k*C[i]+k*k*k*D[i])};g.lineCap='butt';for(let pass=0;pass<2;pass++){g.beginPath();for(let i=0;i<=40;i++){const p=P(i/40);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen(pass?'#7a4dff':'#3b1d8f',pass?92:112)}
  for(let i=0;i<34;i++){const k=frac(i/34+t*.0),p=P(k),q=P(min(1,k+.01)),a=atan2(q[1]-p[1],q[0]-p[0]),b=1+.22*exp(-pow((frac(t*.9)-k)*9,2));at(p[0],p[1],a);box(-6,-50*b,13,100*b,i%2?'#a98bff':'#5d33d6',6);done()}g.lineCap='round';
  // thân máy
  oval(60,214,330,34,'#0b032255');for(const d of[-1,1]){dot(60+d*190,170,66,'#241152');dot(60+d*190,170,40,'#ffd23f');dot(60+d*190,170,16,'#241152')}
  path('M-210 150C-250-60-120-200 80-200C290-200 350-60 330 150Q60 200-210 150Z','#ff4a3d');path('M120-198C300-190 350-50 330 150Q250 172 180 172C240 40 220-110 120-198Z','#c4243f');path('M-168 40C-160-80-80-156 40-164C-40-110-90-40-104 60Z','#ff8a6a');box(-206,96,536,34,'#ffd23f',14);box(-60,-216,120,54,'#3b1d8f',16);dot(150,-40,58,'#3b1d8f');dot(150,-40,46,'#fff3d0');const a=-2.3+2.8*(.75+.2*sin(t*13));line(150,-40,150+cos(a)*38,-40+sin(a)*38,'#f2245f',8);dot(150,-40,9,'#3b1d8f');box(20,30,96,26,'#ffb3a0',13);dot(20+13+58*(.5+.5*sin(t*2)),43,11,'#fff');
  // miệng
  at(mieng[0],mieng[1]);g.beginPath();g.moveTo(96,-70);g.lineTo(-60,-190);g.lineTo(-60,190);g.lineTo(96,70);g.closePath();fill('#ffb21f');path2(()=>{g.moveTo(96,0);g.lineTo(-60,30);g.lineTo(-60,190);g.lineTo(96,70);g.closePath()},'#e07a12');box(74,-78,44,156,'#3b1d8f',12);oval(-62,0,64,196,'#ffd96a');oval(-64,0,50,178,'#08020f');for(let i=0;i<5;i++){g.save();fade(.8-.13*i);g.beginPath();g.ellipse(-64,0,44-i*8,160-i*30,0,t*5+i,t*5+i+3.6);pen(['#ff8a1c','#ffbe3a','#c4283a','#7d1440','#3d0b33'][i],9);g.restore()}done();done()}
// ==================== 9. XE MÁY, NÓN, ĐỒ VẬT ====================
function xeMay(x,y,s=1,o={}){const {t=T,c='#ff3f5e',rot=0,v=1,khoi=1}=o;at(x,y,rot,s);if(khoi)for(let i=0;i<4;i++){const k=frac(t*2.4+i/4);g.save();fade(.5*(1-k));dot(-112-70*k,-16-14*k,8+16*k,'#ffffff');g.restore()}
  for(const d of[-1,1]){dot(d*78,-34,36,'#1c1338');dot(d*78,-34,25,'#b9c3e0');dot(d*78,-34,20,'#4a4370');for(let i=0;i<5;i++){const a=i/5*TAU+t*16*v;line(d*78,-34,d*78+cos(a)*22,-34+sin(a)*22,'#dfe6ff',4)}dot(d*78,-34,7,'#ffd23f')}
  line(78,-34,54,-128,'#8a94b8',11);line(-78,-34,-30,-52,'#5b5488',12);box(-118,-32,80,13,'#c9d2ea',6);path('M-104-92C-60-104-40-86-20-62L16-56C34-60 42-92 44-120L66-126C74-90 60-34 26-30H-26C-40-60-70-70-104-70Z',c);path('M-26-30H26C48-34 60-60 66-96C60-70 40-48 16-46L-34-50Z',dark(c,.25));path('M40-122Q66-138 78-104L62-70Q50-84 40-122Z','#ffffff');box(-96,-108,92,18,'#2a1746',9);box(-110,-88,18,12,'#ffd23f',4);dot(72,-112,11,'#fff3b0');line(54,-128,34,-150,'#5b5488',9);line(34,-150,24,-150,'#1c1338',11);done()}
const _vatHut=[(s)=>xeMay(0,30,s*.9,{khoi:0,v:0}),(s)=>{box(-46*s,-80*s,92*s,160*s,'#7fe0ff',12*s);box(10*s,-80*s,36*s,160*s,'#3fb4e0',12*s);box(-46*s,-22*s,92*s,6*s,'#2a7fae');box(-34*s,-60*s,8*s,30*s,'#fff',4*s);box(-34*s,-6*s,8*s,46*s,'#fff',4*s)},(s)=>moon(0,0,62*s),(s)=>{sphere(0,0,66*s,'#ff8a5c',{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,2*r,r*.16,i%2?'#ffd29a':'#d94f4a')}});g.beginPath();g.ellipse(0,0,112*s,26*s,-.3,-.2,PI+.2);pen('#ffe0a0',12*s)},(s)=>{sphere(0,0,52*s,'#35d6a8',{draw(r){dot(-r*.3,r*.2,r*.3,'#1fa07c');dot(r*.4,-r*.3,r*.2,'#1fa07c')}})},(s)=>{path2(()=>{g.moveTo(-70*s,10*s);g.lineTo(0,-46*s);g.lineTo(70*s,10*s);g.closePath()},'#ffe6a6');path2(()=>{g.moveTo(0,-46*s);g.lineTo(70*s,10*s);g.lineTo(14*s,10*s);g.closePath()},'#e8b95c')},(s)=>{box(-60*s,-10*s,120*s,26*s,'#ff5d9a',10*s);box(-60*s,-60*s,24*s,76*s,'#d93a7c',10*s);for(const d of[-1,1])box(d*46*s-6*s,16*s,12*s,46*s,'#7a2150',4*s)},(s)=>rock(0,0,54*s,{seed:4})];
// ==================== 10. LỬA TÍ HON, BÀN TAY TRỌNG LỰC ====================
function lua(x,y,s,o={}){const {t=T,seed=0,rot=0,mood=0,look=[0,0],smile=.6,open=0,m=['#ff4b1f','#ff9a26','#ffe48a'],lh=[-62,-40],rh=[62,-40],lf=[-24,36],rf=[24,36],song=1}=o;at(x,y,rot,s);limb(-18,-6,lf[0],lf[1],24,24,1,'#8f1d1d',11);limb(18,-6,rf[0],rf[1],24,24,-1,'#8f1d1d',11);oval(lf[0]+4,lf[1]+4,15,8,'#5c1030');oval(rf[0]+4,rf[1]+4,15,8,'#5c1030');limb(-40,-50,lh[0],lh[1],30,30,1,m[0],12);limb(40,-50,rh[0],rh[1],30,30,-1,m[0],12);dot(lh[0],lh[1],11,'#fff0b0');dot(rh[0],rh[1],11,'#fff0b0');g.save();g.scale(1.05,lerp(.35,1,song));flame(0,0,1.05,{c:m,t:t+seed,seed});g.restore();if(song>.5){eyes(0,-44,11,{gap:2.6,look,mood,shut:blink(t,seed),bc:'#7a1c14'});mouth(0,-24,20,{smile,open,c:'#7a1c14'})}done()}
// bàn tay to đẩy sang phải (+x). Gốc = lòng bàn tay chạm vật
function banTay(x,y,s,rot,c='#7b4dff'){const d=dark(c,.28),l=lite(c,.28);at(x,y,rot,s);path('M-420-58C-300-70-220-60-150-70L-150 74C-220 66-300 74-420 62Z',d);path('M-420-58C-300-70-220-60-150-70L-150 0C-240-6-320 0-420-4Z',c);box(-196,-84,56,168,'#ffd23f',14);box(-196,-84,56,56,'#ffe88f',14);path('M-150-70C-90-100-30-96-8-60C6-30 6 40-10 66C-40 96-100 92-150 74Z',c);for(let i=0;i<4;i++){const yy=-66+i*38;g.beginPath();g.moveTo(-66,yy);g.quadraticCurveTo(-20,yy-6,-8,yy-(1.5-i)*18);pen(d,38);g.beginPath();g.moveTo(-66,yy-3);g.quadraticCurveTo(-20,yy-9,-8,yy-(1.5-i)*18-2);pen(i%2?c:l,28)}g.beginPath();g.moveTo(-110,66);g.quadraticCurveTo(-60,120,-18,104);pen(d,40);g.beginPath();g.moveTo(-110,64);g.quadraticCurveTo(-60,116,-18,101);pen(l,29);done()}
// đeo mặt nạ trộm: vẽ dải đen rồi vẽ lại mắt. dùng làm hat() của dom/tay
const matNa=(y,r,gap,look=[.4,0])=>()=>{g.beginPath();g.moveTo(-r*3.1,y-r*.5);g.quadraticCurveTo(0,y-r*2,r*3.1,y-r*.5);g.quadraticCurveTo(r*3.1,y+r*1.5,r*1.5,y+r*1.45);g.quadraticCurveTo(0,y+r*.6,-r*1.5,y+r*1.45);g.quadraticCurveTo(-r*3.1,y+r*1.5,-r*3.1,y-r*.5);fill('#1a1030');poly([[r*2.9,y-r*.3],[r*4.1,y-r*1.1],[r*3.9,y+r*.1],[r*4.3,y+r*.7]],'#1a1030');eyes(0,y,r*.92,{gap,look,shut:blink(T,.3)})};
// đưa điểm thế giới về tọa độ riêng của vật đặt tại (x,y) cỡ s, hướng d
const rieng=(x,y,s,d,u,v)=>[(u-x)/(s*d),(v-y)/s];
// máy phóng vào điểm (hx,hy): z=1 thì điểm đó nằm giữa khung, z=0 là khung thường
function mayToi(hx,hy,k,z){const e=smooth(z*1.5),px=lerp(hx,960,e),py=lerp(hy,540,e);camera(hx-(px-960)/k,hy-(py-540)/k,k)}

// ==== src/10-mo.js
// CẢNH 1–5: đáp án ngây thơ, bảng, Cục Tẩy, luật chơi, hố đen thật
KZ.enter({'bang-dau':{type:'fade',len:.5,c:'#08020f'},'luat-choi':{type:'push',dir:'left',len:.5},'lo-dien':{type:'iris',x:1480,y:470,len:.7},trom:{type:'wipe',dir:'left',len:.6}});
const BX=1080,BY=420,BS=.92;                                                  // chỗ đặt bảng trên sân thượng
const tuBang=(x,y)=>[BX+x*BS,BY+y*BS];
KZ.film({
'may-hut'(s){const z=s.on('nuốt sạch',2.3,.1,inCubic),mx=735,my=545,cx=lerp(960,mx-20,smooth(z*1.4)),cy=lerp(540,my,smooth(z*1.4)),k=1+4.6*z;camera(cx,cy,k);
  bg('#35115f','#b02a78','#ff8246');nebula(['#ff5a3d','#7a2bd1','#ffb03a'],{seed:6,a:.55});stars({n:120,dx:-s.t*90,seed:3});
  // hành tinh xa bị kéo nghiêng
  for(let i=0;i<3;i++)sphere(170+i*520,150+90*(i%2)+16*sin(s.t+i),[70,38,54][i],['#ffb347','#35d6a8','#8a6cff'][i],{draw(r){for(let j=0;j<4;j++)box(-r,-r*.7+j*r*.45,2*r,r*.14,'#ffffff30')}});
  for(let i=0;i<26;i++){const q=frac(rand(i+3)+s.t*.8),a=PI+(rand(i*7)-.5)*2.1,d0=1100*(1-q);g.save();fade(.5*q);line(mx+cos(a)*d0,my+sin(a)*d0,mx+cos(a)*(d0+130*(1-q)+30),my+sin(a)*(d0+130*(1-q)+30),'#ffe9b8',5);g.restore()}
  oval(960,1330,1700,470,'#5c1766');oval(960,1352,1700,470,'#7d2170');for(let i=0;i<9;i++)oval(120+i*230,945+50*abs(i-4)*.3+30*(i%2),50+30*rand(i),11,'#4a1258');
  mayHut(1370,665,1.13,{mieng:[-500,-100],t:s.t});
  // đồ vật bị hút: mỗi món bay cong, xoay, nhỏ dần
  for(let i=0;i<13;i++){const st=i<8?-.35*i+.1:.5*(i-7),c=2.9,u=(s.t-st)/c,q=i<8?frac(u):u;if(q<0||q>1)continue;const e=q*q*(1.6-.6*q),n=floor(max(0,u)),yy=lerp(120,960,rand(i*3+n)),xx=-160+260*rand(i+n*5),X=lerp(xx,mx-6,e),Y=lerp(yy,my,e)+90*sin(q*PI)*(i%2?1:-1),sc=lerp(1.55,.12,pow(q,2.2));at(X,Y,q*7*(i%2?1:-1)+i,sc);_vatHut[i%8](1);done()}
  for(let i=0;i<4;i++)rock(120+i*620-s.t*40,1040+20*(i%2),120+40*rand(i),{seed:i+2,c:'#4d1a5e'});done();
  dim(smooth((z-.8)/.2),'#08020f')},

'bang-dau'(s){const z=1-outCubic(s.t/1.5),hc=tuBang(330,60);mayToi(hc[0],hc[1],1+5*z,z);sanThuong('sang');phoiDo(-60,210,430,120);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  const L=['lo','den','hut','mai'],ph=['cái lỗ','đen','hút mọi','mãi mãi'],tm=['cái lỗ','lỗ đen','hút mọi','mãi mãi'],dur=[.55,.4,.75,.6],pr=L.map((l,i)=>clamp((s.t-s.at(tm[i])+.25-(i===1?.2:0))/dur[i]));
  bang(BX,BY,BS,()=>{at(330,0);hinhLo();hinhVoi();done();L.forEach((l,i)=>chuBang(l,{ghi:pr[i]}))});
  // Đom viết: đầu phấn chạy theo chữ
  let i=0;for(let j=0;j<4;j++)if(pr[j]>0)i=j;const y0=CHU[L[i]][2],w=[300,180,610,400][i],tip=tuBang(-560+w*pr[i],y0),nx=i<3&&pr[i]>=1?tuBang(-560,CHU[L[i+1]][2]):null,kk=nx?smooth((s.t-s.at(tm[i])-dur[i]+.25)/.25):0,px=nx?lerp(tip[0],nx[0],kk):tip[0],py=nx?lerp(tip[1],nx[1],kk):tip[1];
  const bay=smooth((s.t-s.at('mãi mãi')-.38)/.6),ds=1.05,dx=lerp(px+190,1600,bay),dy=lerp(872,650,bay),dau=[px+10,py+6+8*sin(s.t*30)],g0=[dx-96,dy-96],tay1=bay<.05?rieng(dx,dy,ds,-1,...g0):[86,40];
  // Đom đứng dưới bảng, cầm sào tre gắn phấn viết từ xa nên không che chữ
  if(bay<.05){line(g0[0]+30,g0[1]+84,dau[0]+6,dau[1]+20,'#8a6a1c',15);line(g0[0]+28,g0[1]+82,dau[0]+4,dau[1]+20,'#d9b84a',8)}
  dom(dx,dy,ds+.35*bay,{dir:-1,look:bay>.4?[.3,.2]:[.6,.1],rh:bay>.4?[70,-30+10*sin(s.t*9)]:tay1,open:talk(s.t,1)*.7,smile:1,glow:.6+.4*bay});if(bay<.05){at(dau[0],dau[1],atan2(g0[1]-dau[1],g0[0]-dau[0])-PI/2);box(-9,-4,18,40,'#fff9ea',6);box(-12,30,24,20,'#ff9f43',4);done();dot(g0[0],g0[1],13,'#ffd9a0')}
  // Tẩy ngủ trên máng phấn
  const [tx,ty]=tuBang(-430,300),wake=s.on('tan học',.4,.1);tay(tx,ty,.62,{chan:0,rot:-.05*(1-wake)+.03*sin(s.t*1.7),shut:wake>.5?.35:1,look:[.6,-.4],mood:-.8*wake,smile:wake>.5?-.5:.3,lh:[-120,60],rh:[120,60],bep:.2+.15*sin(s.t*1.7)*(1-wake)});
  if(s.t<s.at('mãi mãi')-.5)for(let k=0;k<3;k++){const q=frac(s.t*.45+k/3);g.save();fade(sin(q*PI));path2(()=>{const a=tx-110-60*q,b=ty-60-110*q,c=16+14*q;g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',5);g.restore()}
  leafy(-20,1120,1.25,.5,{a:'#0f6b5a',b:'#1f9a6c'});done()},

'cuc-tay'(s){const k=1+.05*s.p;camera(960,540,k);bg('#1b5c54','#123f3c');for(let i=0;i<10;i++){g.save();fade(.05);oval(rand(i)*W,rand(i*3)*H,380,90,'#fff',-.4);g.restore()}
  at(790,430,-.035,1.18);for(const l of['lo','den','hut','mai'])chuBang(l,{x:-500});
  const ph=[0,.33,.66,1],w=[300,180,610,400];['lo','den','hut','mai'].forEach((l,i)=>{const q=clamp((s.t-s.at('sai')-i*.42)/.4);if(q>0)netPhan(vongTron(-500+w[i]/2,CHU[l][2],w[i]/2+44,68,.02*(i%2?1:-1),40,-2.6,-2.6+TAU*1.06),q,{c:'#ff4f6d',w:11})});done();
  at(1430,430,.03,1.35);hinhLo();hinhVoi();netPhan([[-250,-260],[250,220]],s.on('bốn chỗ',.3),{c:'#ff4f6d',w:16});netPhan([[250,-260],[-250,220]],clamp(s.on('bốn chỗ',.6)*2-1),{c:'#ff4f6d',w:16});done();
  // máng phấn
  box(-100,930,W+200,220,'#8f4a22');box(-100,930,W+200,34,'#e79a55');for(let i=0;i<5;i++){box(80+i*190,900+(i%2)*8,150,36,['#fff9ea','#ffd23f','#6fd8ff','#ff8fa8','#fff9ea'][i],16);box(80+i*190,920+(i%2)*8,150,14,'#00000022',8)}
  const be=s.on('ngứa tay',.35,.1),kn=be?abs(sin((s.t-s.at('ngứa tay'))*7))*be:0,b=s.on('Cục Tẩy',.6,.2,outBack);
  at(1480,lerp(1250,700,b));tay(0,0,2.05,{look:[-.75,-.25+.2*kn],mood:-1,smile:be>.5?.9:-.35,bep:.1*kn+.05*sin(s.t*3),lh:be?[lerp(-150,-26+10*kn,be),lerp(26,62,be)]:[-150,26],rh:be?[lerp(150,26-10*kn,be),lerp(26,62,be)]:[150,26],bui:.8});
  if(kn>.8)for(let i=0;i<6;i++){const a=i/6*TAU;line(cos(a)*70,130+sin(a)*50,cos(a)*(110),130+sin(a)*84,'#ffe88f',9)}done();
  motes(26,{c:'#ffffff',r:6,a:.5,dy:-.03});done()},

'luat-choi'(s){const a=s.on('Cái gì con người',.6,.25,inOut),b=s.on('Cái gì mới',.6,.25,inOut),xo=clamp((s.t-s.at('xóa chỗ đó')+.1)/.75);
  bg('#1b5c54','#123f3c');for(let i=0;i<10;i++){g.save();fade(.05);oval(rand(i+4)*W,rand(i*3+1)*H,400,90,'#fff',-.35);g.restore()}
  // nét vẽ cũ còn mờ trên bảng, trượt chậm hơn vật chính
  g.save();fade(.3);g.translate(-W*.45*a,0);for(let k=0;k<2;k++){const X=k*1260;netPhan(vongTron(X+170,190,96,96,0,30),1,{w:6});for(let i=0;i<8;i++){const q=i/8*TAU;netPhan([[X+170+cos(q)*122,190+sin(q)*122],[X+170+cos(q)*158,190+sin(q)*158]],1,{w:6})}netPhan([[X+400,740],[X+400,540],[X+640,740],[X+400,740]],1,{w:6});netPhan([[X+400,710],[X+430,710],[X+430,740]],1,{w:5});netPhan(Array.from({length:40},(_,i)=>[X+760+i*9,150+46*sin(i*.42)]),1,{w:6});netPhan(xoan(X+1080,650,110,3),1,{w:6});for(let i=0;i<5;i++)netPhan(vongTron(X+60+i*58,560+40*(i%2),20,20,0,14),1,{w:5});netPhan([[X+1130,260],[X+1230,120],[X+1330,260],[X+1330,400],[X+1130,400],[X+1130,260],[X+1330,260]],1,{w:6})}g.restore();
  // phần 1: 1 + 1 = 3
  at(-W*a,0);if(a<1){text(640,460,'1 + 1 =',270,{c:'#fff6e0',qa:a<=0});if(xo<1){g.save();g.beginPath();g.rect(1110+430*xo,150,900,700);g.clip();text(1330,460,'3',320,{c:'#ffe9a8',qa:xo<=0});g.restore()}vetLau(1180,470,310,320,xo,3);if(xo<=0){const q=s.on('Sai chỗ',.4);if(q)netPhan(vongTron(1330,450,170,200,0,40,-2.4,-2.4+TAU*1.05),q,{c:'#ff4f6d',w:15})}
    const v2=clamp((s.t-s.at('xóa chỗ đó')-.75)/.4);if(v2>0)text(1330,460,'2',320*outBack(v2),{c:'#fff6e0',qa:v2>=1&&a<=0});
    const cho=lerp(1980,1660,outBack(s.t/.5)),X=xo>0?lerp(1130,1540,xo)+40:cho,Y=xo>0?480+70*sin(xo*PI*5):760,g1=s.on('xóa chỗ đó',.2,.35),v3=smooth(v2);tay(lerp(lerp(cho,X,g1),1690,v3),lerp(lerp(760,Y,g1),780,v3),1.75,{rot:xo>0&&xo<1?-.25+.12*sin(xo*30):0,buoc:xo>0?0:s.t*2*(s.t<.6),mood:-.8,smile:.7,look:[-.7,-.4],lh:[-120,-50],rh:[120,-50+20*sin(s.t*8)],san:0});for(let i=0;i<3;i++)puff(1200+i*130,560,s.t-s.at('xóa chỗ đó')-i*.22,{r:150,c:'#e8f4ee',seed:i})}done();
  // phần 2: phấn trắng nét liền, Tẩy dựng thước đo hành tinh
  if(a>0){at(W*(1-a)+430*(1-b),0);const d=clamp((s.t-s.at('đo được')+.45)/1.5),cx=560,cy=430,P=vongTron(cx,cy,205,205,0,40,-1.2,-1.2+TAU),Q=vongTron(cx,cy,350,86,-.3,40,-.35,PI+.35),pt=d<.55?diemNet(P,d/.55):diemNet(Q,(d-.55)/.45);
    if(d>=1){g.save();fade(.16*s.on('phấn trắng',.4));dot(cx,cy,200,'#ffffff');g.restore()}netPhan(P,d/.55,{w:15});netPhan(Q,(d-.55)/.45,{w:15});if(d>.2)for(const [x,y,r]of[[-70,-70,42],[74,70,56],[50,-96,26]])netPhan(vongTron(cx+x,cy+y,r,r*.8,0,16),(d-.2)*3,{w:8});phanVien(pt[0]+30,pt[1]-50,2,.55+.1*sin(s.t*25)*(d<1&&d>0));
    for(let i=0;i<6;i++){const q=s.hit('phấn trắng')-i*.09;if(q>0){const w2=i/6*TAU+.4;netPhan([[cx+cos(w2)*262,cy+sin(w2)*262],[cx+cos(w2)*318,cy+sin(w2)*318]],q*5,{c:'#ffe88f',w:9})}}
    const th=outBack(clamp((s.t-s.at('đo được')-.1)/.5)),h0=640*th;box(176,800-h0,50,h0,'#ffd23f',6);box(210,800-h0,16,h0,'#e09d1c',6);for(let i=1;i<21;i++)if(i*31<h0)line(176,800-i*31,176+(i%2?18:30),800-i*31,'#5a2a12',5);tay(128,852,1.05,{look:[.7,-.7],mood:-.2,smile:.9,open:s.on('phấn trắng',.3)*.3,lh:[-128,40],rh:[69,lerp(20,-80,min(1,th))],san:0});
    text(600,850,'ĐO ĐƯỢC RỒI',74,{c:'#fff6e0',qa:a>=1});done()}
  // phần 3: phấn xanh nét đứt, con ma vẽ xong thì bay chập chờn
  if(b>0){at(W*(1-b),0);line(990,110,990,930,'#ffffff44',5);const d=clamp((s.t-s.at('trên giấy')+.5)/1.4),fx=d>=1?26*sin((s.t-s.at('trên giấy'))*3.1):0,fy=d>=1?-20*abs(sin((s.t-s.at('trên giấy'))*2.6)):0;at(1450+fx,410+fy);const P=[...vongTron(0,-20,195,170,0,30,PI,TAU),[195,230],[130,166],[65,230],[0,166],[-65,230],[-130,166],[-195,230],[-195,-20]],pt=diemNet(P,d);g.save();fade(.2*smooth(d*3-2));poly(P,'#7fe0ff');g.restore();netPhan(P,d,{c:'#7fe0ff',w:15,dut:1});if(d>.75){const e=outBack((d-.75)*4);for(const q of[-1,1]){dot(q*68,-10,26*e,'#7fe0ff');dot(q*68+8*sin(s.t*2),-10,11*e,'#123f3c')}netPhan(vongTron(0,70,34,26*e,0,14),1,{c:'#7fe0ff',w:9})}if(d<1)phanVien(pt[0]+30,pt[1]-50,2,.55+.1*sin(s.t*25)*(d>0),'#7fe0ff');done();text(1450,850,'MỚI TRÊN GIẤY',74,{c:'#7fe0ff',qa:b>=1});done()}
  // máng phấn và đồ lặt vặt
  box(-100,980,W+200,200,'#8f4a22');box(-100,980,W+200,28,'#e79a55');for(let i=0;i<9;i++){const x=((i*330-W*a*.9)%2970+2970)%2970-400;if(i%3===0){box(x,900,110,86,'#3f7bff',14);box(x,900,110,22,'#8fb4ff',12)}else box(x,958,96,26,['#ffd23f','#ff8fa8','#fff9ea','#6fd8ff'][i%4],12)}motes(20,{a:.35})},

'lo-dien'(s){const z=1-inOut(s.t/(s.d*.86)),hx=1060,hy=430;bg('#04030f','#0a1440','#12306b');
  camera(lerp(960,hx+40,z),lerp(540,hy-10,z),lerp(1,3.1,z),.05*z);nebula(['#123a9c','#0c6fb8','#5a1d8f'],{seed:9,a:.5});saoCong(hx,hy,290,{n:300,dx:s.t*26,seed:5});hoDen(hx,hy,136,{inc:81,rot:-.14,t:s.t+4,sp:1.2});
  // hành tinh nhỏ trôi trước
  moon(260+14*s.t,250,46,{c:'#8fa8e0'});rock(1700-20*s.t,180,40,{seed:3,rot:s.t*.2,c:'#3b4a8f'});
  peaks(1010,'#0d1a55',{n:5,h:260,snow:null,seed:7});peaks(1060,'#0a1240',{n:7,h:240,snow:null,seed:11});
  box(-300,1050,2600,400,'#0a1240');
  // mỏm đá tiền cảnh + Tí nhìn từ sau, viền cam vì sáng đĩa
  path('M-200 1300V980L120 930L260 860L420 880L560 830L760 850L900 905L1040 900L1160 1000L1400 1060V1300Z','#0a0c2e');path('M120 930L260 860L420 880L560 830L760 850L900 905L1040 900L1000 930L880 930L740 880L570 862L430 912L270 892L130 956Z','#e0672a');path('M1500 1300L1560 1030L1700 960L1820 1000L2000 900V1300Z','#070822');path('M1560 1030L1700 960L1820 1000L2000 900V930L1822 1026L1702 988L1566 1052Z','#a8432c');
  at(640,800);softShadow(0,52,90,14,.6);ti(0,-58,.78,{lung:1,lh:[-72,-14],rh:[lerp(74,104,s.on('kỳ lạ',.5)),lerp(-14,-150,s.on('kỳ lạ',.5))],san:0});done();g.save();g.globalCompositeOperation='screen';glow(660,690,150,'#ff8a1c',.22);g.restore();
  done();vignette(.45,'#020110')}
});

// ==== src/20-hut.js
// CẢNH 6–12: chữ HÚT, phần 1
KZ.enter({'van-quay':{type:'zoom',x:470,y:440,len:.7},'tra-da':{type:'wipe',dir:'up',len:.5},'hai-cau':{type:'push',dir:'left',len:.5},'mo-to-bay':{type:'zoom',x:960,y:560,len:.7}});
const LEN='#f4ecff';
// kính lúp: r bán kính mặt kính, ve() vẽ hình phóng to trong mặt kính (gốc giữa kính)
function kinhLup(x,y,r,rot,ve){at(x,y);at(0,0,rot);box(r*.96,-r*.13,r*1.15,r*.26,'#7a3b1c',r*.1);box(r*1.02,-r*.13,r*1.08,r*.1,'#d98a48',r*.05);box(r*.9,-r*.09,r*.2,r*.18,'#ffd23f');done();clip(()=>g.arc(0,0,r,0,TAU),()=>ve());ring(0,0,r,'#c98a1c',r*.13);ring(0,0,r+r*.02,'#ffd95a',r*.07);g.save();fade(.35);ring(0,0,r*.82,'#ffffff',r*.07,PI*1.05,PI*1.4);g.restore();done()}
// lon sao ngủ
const mu=(r)=>{path2(()=>{g.moveTo(-r*.7,-r*.62);g.quadraticCurveTo(-r*.3,-r*1.3,r*.3,-r*1.42);g.quadraticCurveTo(r*1.0,-r*1.4,r*1.12,-r*.7);g.quadraticCurveTo(r*.8,-r*1.0,r*.72,-r*.6);g.quadraticCurveTo(0,-r*.95,-r*.7,-r*.62)},'#6a4bff');for(let i=0;i<3;i++)dot(-r*.1+i*r*.3,-r*(1.0+.08*i),r*.05,'#ffe88f');dot(r*1.12,-r*.66,r*.13,'#fff');path2(()=>{g.moveTo(-r*.8,-r*.56);g.quadraticCurveTo(0,-r*.98,r*.8,-r*.56)},'#ffffff',r*.14)};
function sao5(x,y,r,c){poly(Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,k=i%2?r*.45:r;return[x+cos(a)*k,y+sin(a)*k]}),c)}
// giao lộ quầy cân
function gioTraiCay(x,y,s,c){at(x,y,0,s);for(let i=0;i<7;i++)sphere(-90+i*30,-34-22*((i*3)%2),30,c[i%c.length]);path('M-140-30H140L112 60H-112Z','#b9692f');for(let i=0;i<6;i++)line(-118+i*47,-26,-96+i*38,56,'#8f4a22',7);box(-150,-42,300,22,'#e58a3c',8);done()}
KZ.film({
'trom'(s){bg('#060a35','#16247e','#2f3fb5');nebula(['#2a49d9','#6a2bd1','#0f86c9'],{seed:4,a:.4});stars({n:150,seed:8});
  const be=s.at('bê'),dat=s.at('đặt vào'),keo=clamp((s.t-be)/(dat-be)),X0=960,Y0=470,q=pow(keo,2.2),sx=X0+q*1500,sy=Y0-60*sin(keo*PI)-16*abs(sin(keo*18))*(keo<.7&&keo>0),bat=inOut((s.t-.5)/2.1);
  // quỹ đạo mờ
  g.save();fade(.5);for(let i=0;i<3;i++){g.beginPath();g.ellipse(X0,Y0+30,430+i*240,130+i*80,0,0,TAU);g.setLineDash([22,20]);pen('#8fa8ff',4);g.setLineDash([])}g.restore();
  // ánh sáng còn lại chỗ Mặt Trời: vòng nét đứt
  if(keo>.25){g.save();fade((keo-.25)*2);g.setLineDash([26,20]);ring(X0,Y0,205,'#ffd84a',6);g.setLineDash([]);g.restore()}
  // hố đen được thả xuống bằng cần câu
  const ha=clamp((s.t-dat+.35)/.7),hy=lerp(-260,Y0,outBack(ha));dim(.32*smooth(keo*1.5),'#050830');if(ha>0){const tha=s.on('nặng y như',.8,0,inOut),dx2=X0+130+420*tha,dy2=hy-300-40*tha;line(X0+420*tha,dy2+95,X0+420*tha,hy-70-60*tha,'#c9d2ea',6);if(tha>0)tay(lerp(2150,1650,outBack(tha)),430,1.1,{dir:-1,look:[.7,.2],smile:1,open:.3,rot:.12,san:0,lh:[-150,-40],rh:[140,-70+16*sin(s.t*9)],hat:matNa(-36,21,3.1,[.7,.2])});dom(dx2,dy2,1.2,{dir:-1,look:[.4,.8],lh:[86,60],rh:rieng(dx2,dy2,1.2,-1,X0+420*tha,dy2+95),glow:.8,smile:1,open:.3*(s.t>dat+.4),hat:matNa(-52,23,2.7,[.4,.7])});path2(()=>{g.arc(X0+420*tha,hy-52-60*tha,20,-PI/2,PI*.9)},'#c9d2ea',9);hoDen(X0,hy,38,{dia:0,t:s.t});shock(X0,Y0,s.t-dat-.25,{r:340,c:'#ffe88f',w:26})}
  // Trái Đất ngái ngủ góc dưới
  traiDat(1650,900,150,{shut:keo<.5?1:.15,look:[-.8,-.6],mood:keo>.5?.8:0,smile:keo>.5?-.3:.3,open:keo>.6?.35:0,spin:.4});
  // Mặt Trời ngủ, bị bó dây
  const rung=keo>0&&keo<1?5*sin(s.t*40):0;ngoiSao(sx+rung,sy,190,{m:'vang',shut:1,smile:.3,open:.2+.15*sin(s.t*2.4),my:mu,t:s.t,bep:.12*sin(keo*30)*(1-keo)*(keo>0)});
  if(bat>.6){for(const d of[-34,34])path2(()=>{g.moveTo(sx-186,sy+d-10);g.quadraticCurveTo(sx,sy+d+46,sx+186,sy+d-10)},'#e8b95c',14)}
  // hai tên trộm: Đom bay kéo phía trước, Tẩy đẩy phía sau
  const D=[lerp(2150,sx+430,bat),sy-80+20*sin(s.t*3)],TT=[lerp(-300,sx-285,bat),sy+70];
  if(bat>.6){line(sx+180,sy+24,D[0]-60,D[1]+70,'#e8b95c',10)}
  dom(D[0],D[1],1.15,{dir:1,look:[keo>0?.7:-.7,.1],lh:[-52,78],rh:[-36,84],glow:.25,smile:.9,hat:matNa(-52,23,2.7,[keo>0?.6:-.7,0])});
  tay(TT[0],TT[1],1.15,{look:[.8,0],smile:.8,mood:-.4,buoc:s.t*(bat<1?2.6:keo>0?3:0),san:0,lh:[100,-20],rh:[128,20+6*sin(s.t*12)],hat:matNa(-36,21,3.1,[.7,0]),rot:.08});
  for(let k=0;k<3;k++)if(keo<.4){const q=frac(s.t*.5+k/3),a=sx+150+60*q,b=sy-250-110*q,c=22+18*q;g.save();fade(sin(q*PI)*(1-keo*2.5));path2(()=>{g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',7);g.restore()}
  rock(90,1010,150,{seed:3,c:'#1b2a6e'});rock(330,1080,110,{seed:5,c:'#141f58'});vignette(.4)},

'nin-tho'(s){bg('#0b2f63','#0f7c96','#3fd0b0');nebula(['#12b0b8','#0b5bb8','#7affc9'],{seed:3,a:.35});stars({n:110,seed:4});const nin=s.on('nín thở',.35,.1),nham=s.on('nhắm tịt',.2,.1),lup=s.on('rộng chừng',.5,.5,outBack),hx=430,hy=470;
  g.save();fade(.35);for(let i=0;i<4;i++){g.beginPath();g.ellipse(hx,hy,700+i*200,300+i*120,-.12,-1.2,1.3);pen('#d6fff2',4)}g.restore();
  rays(hx,hy,{c:'#ffffff',a:.06,n:12});
  hoDen(hx,hy,12,{dia:0});tay(330,880,1.35,{look:[.2,-.9],mood:0,smile:.2,lh:[-120,70],rh:[150,-130],san:0});
  if(lup>.02){at(hx,hy,0,lup);kinhLup(0,0,235,.95,()=>{bg('#071a4a','#0f3f7a');saoCong(0,0,150,{n:60,seed:6});hoDen(0,0,92,{dia:0});const q=s.on('sáu cây số',.6,.2);ruler(-92,150,184,'',{p:q});});done();text(hx,hy-300,'6 km',86,{c:'#ffe88f',qa:lup>=1})}
  const run=nin*3.2+nham*1.3;traiDat(1340,600,lerp(300,318,nin),{shut:nham,phong:nin,rung:run,look:[-.9,-.1],mood:.9,smile:nin?0:-.5,open:nham?0:.15+.1*sin(s.t*8),spin:.1});
  for(let i=0;i<5;i++){const q=frac(s.t*.8+i*.23);g.save();fade(nham*(1-q));at(1340+[-330,330,-280,300,-350][i],420+i*46+150*q,[-.5,.5,-.4,.4,-.6][i],1.6);path('M0-22Q18 4 0 16Q-18 4 0-22','#d6f8ff');done();g.restore()}
  // chim giữ nón: vệ tinh bay ngang cũng nín thở
  at(1340+470*cos(s.t*.35-1.4),600+470*sin(s.t*.35-1.4)*.9,s.t*.35);box(-70,-16,46,32,'#3f7bff',4);box(24,-16,46,32,'#3f7bff',4);box(-22,-24,44,48,'#fff1d6',8);dot(0,0,10,'#ff5d73');done();
  rock(1880,1060,190,{seed:8,c:'#0d4a6e'});rock(-10,1080,160,{seed:2,c:'#0d4a6e'});vignette(.3,'#06214a')},

'van-quay'(s){bg('#2a1070','#8a2f9e','#ff6f91');nebula(['#ff4f8a','#7a3bff','#ffb03a'],{seed:7,a:.45});stars({n:130,seed:2});const cx=960,cy=470,RX=[250,430,690,1010],RY=[62,112,196,318];
  for(let i=0;i<4;i++){g.beginPath();g.ellipse(cx,cy,RX[i],RY[i],0,0,TAU);pen(i===2?'#ffe88f':'#ffffff55',i===2?9:5)}
  const di=s.on('vẫn quay',.6,.1),t0=s.at('vẫn quay'),a0=2.05,ang=a0-max(0,s.t-t0)*1.55-.12*(s.t<t0?0:1)*di;
  // 12 vạch tháng sáng dần
  for(let i=0;i<12;i++){const a=a0-i/12*TAU,on=(a0-ang)/TAU*12>i,X=cx+RX[2]*cos(a),Y=cy+RY[2]*sin(a),k=lerp(.7,1.35,(sin(a)+1)/2);dot(X,Y,(on?17:10)*k,on?'#ffe88f':'#c46ab0')}
  const HT=[{r:0,c:'#c9b8a8',R:26,w:3.1,o:1},{r:1,c:'#ffb866',R:44,w:2,o:4},{r:3,c:'#ff8a5c',R:92,w:.42,o:2.9}],ds=HT.map(p=>{const a=p.o-s.t*p.w*.6;return{a,z:sin(a),f(){const k=lerp(.62,1.25,(sin(a)+1)/2);sphere(cx+RX[p.r]*cos(a),cy+RY[p.r]*sin(a),p.R*k,p.c,p.r===3?{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,2*r,r*.15,i%2?'#ffd29a':'#d94f4a')}}:{})}}});
  const ek=lerp(.75,1.6,pow((sin(ang)+1)/2,1.2)),liec=s.on('Chẳng có gì',.4,.1);ds.push({z:sin(ang),f(){traiDat(cx+RX[2]*cos(ang),cy+RY[2]*sin(ang),150*ek,{shut:liec<.5?1:s.t<t0-.2?.0:undefined,look:[s.t<t0?(sin(s.t*5)>0?.8:-.8):-.7*sin(ang)-.1,-.1],mood:s.t<t0?.6:0,smile:s.t<t0?.05:.9,open:s.t>t0+.3?.25:0,spin:s.t*.3,rung:(1-liec)*2})}});
  ds.push({z:0,f(){saoCong(cx,cy,60,{n:0});hoDen(cx,cy,30,{dia:0});ring(cx,cy,58+14*sin(s.t*4),'#ffffff66',4)}});ds.sort((a,b)=>a.z-b.z).forEach(d=>d.f());
  rock(1820,1000,130,{seed:6,c:'#5a1f6e',rot:s.t*.05});rock(80,130,80,{seed:9,c:'#5a1f6e',rot:-s.t*.07})},

'tra-da'(s){const toi=s.on('tối om',.35,.2),bang2=s.on('trà đá',.8,.1),nut=s.hit('đá thật'),C=(a,b)=>mix(a,b,toi);bg(C('#35b8f0','#0a1238'),C('#a8ecff','#152a66'),C('#fff0b8','#27488f'));if(toi>.5)stars({n:120,a:toi,seed:3});
  // bóng đèn Mặt Trời treo dây
  const sw=.05*sin(s.t*2)+.32*s.on('mất đèn',.15)*sin((s.t-s.at('mất đèn'))*5)*exp(-max(0,s.hit('mất đèn'))*.9);at(1480,-30,sw);line(0,0,0,170,C('#2a4a6e','#0a0f2e'),10);if(toi<1)glow(0,280,420*(1-toi),'#ffd84a',.9*(1-toi));box(-34,160,68,54,'#8a94b8',8);dot(0,290,92,C('#ffd23f','#3c4a7e'));dot(-14,276,72,C('#fff0a0','#4c5b92'));path2(()=>{g.moveTo(-24,215);g.lineTo(-18,300);g.lineTo(0,270);g.lineTo(18,300);g.lineTo(24,215)},C('#ff8a1c','#1c2550'),7);line(60,170,60,330+18*sin(s.t*3),C('#2a4a6e','#8a94b8'),4);dot(60,340+18*sin(s.t*3),11,'#ff5d73');done();
  city(800,{c:C('#4fb0d6','#141d52'),win:C('#d9f6ff','#2f4a8f'),h:420,seed:5,lit:.5});
  // dãy nhà ống + mái che
  box(-50,300,760,620,C('#ffb866','#2b2f6e'));box(-50,300,760,30,C('#e58a3c','#1f2458'));for(let i=0;i<3;i++){box(40+i*220,380,130,170,C('#7a3b1c','#151a48'),6);box(54+i*220,394,102,142,C('#8fe6ff','#24367a'),4);line(105+i*220,394,105+i*220,536,C('#7a3b1c','#151a48'),6)}for(let i=0;i<9;i++)path2(()=>{g.moveTo(-40+i*90,600);g.lineTo(50+i*90,600);g.lineTo(80+i*92,700);g.lineTo(-16+i*92,700);g.arc(32+i*92,700,48,0,PI)},i%2?C('#ffffff','#8fa0d6'):C('#ff4f5e','#4a2a6e'));
  box(-100,860,W+200,300,C('#d9a47a','#26336e'));box(-100,860,W+200,18,C('#f5d0a8','#3b4a8f'));for(let i=0;i<9;i++)line(i*260-100,880,i*300-260,1100,C('#b9805a','#1c2658'),4);
  tree(1700,880,1.9,{c:C('#2fbf71','#2f5c8f'),seed:2});if(bang2>0)for(let i=0;i<7;i++){at(1560+i*46,560+30*(i%2),0,1);poly([[-12,0],[12,0],[0,70*bang2]],'#d6f8ff');done()}
  // Tẩy rọi đèn pin lên bóng đèn tắt: mất đèn, không phải bị hút
  const dp=s.on('Nhưng đó là',.6,.1),sg=dp>=1?(s.t<s.at('không phải')||sin(s.t*26)>-.75?1:.25):0;if(sg>0){g.save();fade(.38*sg);g.beginPath();g.moveTo(1206,872);g.lineTo(1343,202);g.arc(1480,262,150,PI+.41,TAU+.41);g.closePath();fill('#fff3a0');g.restore();glow(1480,262,190,'#fff0a0',.55*sg)}
  // hai người khách
  const lanh=s.on('tối om',.7,-.3),run=lanh*3*sin(s.t*50),mo=q=>()=>{};for(const[i,x,d]of[[1,560,1],[0,1330,-1]]){box(x-62,840,124,18,C('#ff5d73','#a33a6e'),6);for(const k of[-1,1])box(x+k*46-7,852,14,64,C('#d93a50','#7a2a5e'),4);folk(i,x+run*(i?1:-1),905,1.95,{pose:'sit',dir:d,look:[.5,.2],smile:lanh>.5?-.4:.7,mood:lanh*.9,open:lanh>.5?.2+.2*abs(sin(s.t*22)):talk(s.t)*(i),lh:lanh>.5?[24,-60]:[-20,-40],rh:lanh>.5?[30,-52]:[66,-70],c:lanh>.5?{skin:mix(['#ffb27d','#b9694c'][i],'#8fb8ff',.4*lanh)}:{}});
    if(lanh>0){g.save();fade(lanh*2);at(x+run*(i?1:-1),905,0,1.95*d,1.95);path('M-62-52C-74-120-40-142 0-126C46-140 76-116 74-50Q90 10 60 14Q0 26-58 12Q-76-8-62-52Z',i?'#8a5cff':'#ff8a3d');path('M10-126C50-138 76-116 74-50Q90 10 60 14Q40 20 20 18C46-20 40-90 10-126Z',i?'#6a3bd9':'#e06a20');for(let k=0;k<3;k++)curve(-58,-90+k*34,0,-74+k*34,66,-90+k*34,'#ffffff77',6);done();g.restore();for(let k=0;k<3;k++){const q=frac(s.t*.7+k/3+i*.2);g.save();fade(.6*lanh*sin(q*PI));dot(x+d*(110+90*q),575-30*q,14+26*q,'#ffffff');g.restore()}}}
  // bàn trà đá
  box(800,800,290,20,C('#3fa0e0','#3f6ac4'),8);for(const k of[-1,1])box(945+k*112-9,815,18,100,C('#2a7fc0','#2c4a9c'),4);for(let i=0;i<2;i++){const x=870+i*150,y=800;g.save();path2(()=>{g.moveTo(x-44,y-122);g.lineTo(x+44,y-122);g.lineTo(x+34,y);g.lineTo(x-34,y)},'#d6f3ff88');path2(()=>{g.moveTo(x-41,y-96);g.lineTo(x+41,y-96);g.lineTo(x+33,y-4);g.lineTo(x-33,y-4)},mix('#e0a030','#8fe0ff',bang2));for(let k=0;k<3;k++)box(x-26+k*18,y-86+k*18,22,22,'#ffffffb0',4);if(bang2>0){fade(bang2);poly([[x-52,y-108],[x-30,y-150],[x-8,y-118],[x+14,y-164],[x+30,y-120],[x+54,y-138],[x+46,y-60],[x+40,y+2],[x-42,y+2]],'#bfeeffc0');poly([[x-30,y-150],[x-8,y-118],[x-20,y-40]],'#ffffffaa');if(nut>0){const q=min(1,nut*5);netPhan([[x-6,y-140],[x+10,y-104],[x-12,y-70],[x+12,y-34],[x-2,y]],q,{c:'#2a6fc4',w:7})}}g.restore()}
  if(dp>0){const x=lerp(1000,1080,outCubic(dp)),y=lerp(1250,936,outBack(dp));tay(x,y,1.05,{look:s.t>s.at('không phải')?[.8*sin(s.t*8),-.2]:[.7,-.8],mood:-.4,smile:.6,open:talk(s.t)*.4,rh:[124,-66],lh:s.t>s.at('không phải')?[-140,-70+26*sin(s.t*14)]:[-140,20]});at(x+134,y-84,.42,1);box(-17,-58,34,84,'#ff5d73',8);path('M-30-58H30L22-90H-22Z','#ffd23f');done()}
  if(nut>0)for(let i=0;i<12;i++){const a=-PI*rand(i+2),q=min(1,nut/.7);at(945+cos(a)*230*q,730+sin(a)*190*q+190*q*q,nut*6+i,1-q);poly([[-14,8],[0,-16],[14,8]],'#d6f8ff');done()}
  if(lanh>0)for(let i=0;i<46;i++){const x=frac(rand(i)+s.t*.05*(1+rand(i+3)))*2000-40,y=frac(rand(i*3)+s.t*.13*(.6+rand(i)))*1140-30;g.save();fade(lanh*.85);dot(x,y,3+5*rand(i*5),'#ffffff');g.restore()}
  leafy(1930,1130,1.3,-.5,{a:C('#0f6b5a','#0c1a4e'),b:C('#1f9a6c','#1a3278')})},

'hai-cau'(s){const nang=s.on('Nặng bao nhiêu',.4,.2),xa=s.on('cách bao xa',.6,.15,outCubic),z1=s.on('Nặng bao nhiêu',.55,.35,inOut),z2=s.on('cách bao xa',.6,.35,inOut),dat=.95,t1=s.t-dat,cx=600,cy=330,L=390;
  camera(lerp(lerp(960,690,z1),1300,z2),lerp(lerp(540,560,z1),560,z2),lerp(lerp(1,1.3,z1),1.17,z2));bg('#ffd76a','#ffb257');rays(960,420,{c:'#fff3c0',a:.5,n:16,sp:.012});
  // dãy sạp xa và cờ dây
  for(let i=0;i<7;i++){const x=i*330-60;box(x,560,270,340,i%2?'#ff9a5a':'#ffab5e',10);box(x,540,270,40,i%2?'#ff7a5c':'#fff1d0',10);for(let j=0;j<4;j++)dot(x+46+j*60,700,30,['#ff7a5c','#ffd23f','#7ecb7a','#ff9fb2'][(i+j)%4]);box(x,716,270,190,'#d9723f',6)}
  for(let i=0;i<22;i++){const x=i*96-60,y=196+46*sin((i%11)/10*PI);poly([[x-30,y],[x+30,y],[x+6*sin(s.t*3+i),y+58]],['#ff5d73','#3f7bff','#2ec4b6','#ffffff'][i%4])}
  // mái chợ
  for(let i=-3;i<15;i++)path2(()=>{g.moveTo(i*164,-160);g.lineTo(i*164+164,-160);g.lineTo(i*164+164,90);g.arc(i*164+82,90,82,0,PI)},i%2?'#fff6e0':'#ff5d5d');
  // cân: nghiêng hẳn về Mặt Trời, tay trọng lực đặt hố đen xuống thì cân bật lên rồi đứng yên
  const ng=t1<0?-.3+.02*sin(s.t*6):-.3*exp(-t1*1.5)*cos(t1*5.2),A=[cx-cos(ng)*L,cy-sin(ng)*L],B=[cx+cos(ng)*L,cy+sin(ng)*L];
  box(-400,900,W+900,440,'#b9572f');box(-400,900,W+900,30,'#f08a4a');for(let i=-1;i<11;i++)line(i*240,934,i*240-30,1290,'#933f22',7);
  softShadow(cx,905,260,22,.35);path(`M${cx-170} 900Q${cx-150} 840 ${cx-40} 832L${cx-22} ${cy}H${cx+22}L${cx+40} 832Q${cx+150} 840 ${cx+170} 900Z`,'#2f6fd6');path(`M${cx+6} ${cy}H${cx+22}L${cx+40} 832Q${cx+150} 840 ${cx+170} 900H${cx+60}Q${cx+50} 850 ${cx+14} 838Z`,'#1f4fa8');
  line(A[0],A[1],B[0],B[1],'#1b3a8a',34);line(A[0],A[1]-5,B[0],B[1]-5,'#5a9bff',16);dot(cx,cy,48,'#ffd23f');dot(cx,cy,26,'#ff8a1c');line(cx,cy,cx+ng*330,cy-130,'#c43a4a',12);dot(cx,cy-150,12,'#c43a4a');
  for(const[p,k]of[[A,0],[B,1]]){const y=p[1]+250;line(p[0],p[1],p[0]-150,y,'#1b3a8a',6);line(p[0],p[1],p[0]+150,y,'#1b3a8a',6);path2(()=>{g.moveTo(p[0]-180,y);g.quadraticCurveTo(p[0],y+110,p[0]+180,y)},'#2f6fd6');path2(()=>{g.moveTo(p[0]+20,y);g.lineTo(p[0]+180,y);g.quadraticCurveTo(p[0]+110,y+52,p[0]+40,y+56)},'#1f4fa8');box(p[0]-188,y-12,376,20,'#8fc0ff',10);
    if(!k)ngoiSao(p[0],y-168,150,{m:'vang',look:[.8,.2+ng],mood:t1>0&&t1<1?.8:nang?.4:0,smile:nang?-.1:.6,open:t1>0&&t1<.9?.5:0,t:s.t,hao:.5});
    else{const q=clamp(s.t/dat),hy=lerp(120,y-46,inCubic(q)),hx=lerp(p[0]+60,p[0],q);hoDen(hx,hy,34,{dia:0});const r=clamp((s.t-dat-.25)/.6);if(r<1)banTay(hx+8+30*r,hy-26-760*inCubic(r),.8,PI*.58+.1*sin(s.t*8)*(1-r));if(t1>0)shock(p[0],y-10,t1,{r:300,c:'#ffffff',w:22})}}
  if(nang)tag(cx,770,'NẶNG BAO NHIÊU?',{p:min(nang,s.off('cách bao xa',.3,.35)),size:56,b:'#c4243f'});
  // thước dây kéo tới Trái Đất, Tẩy cầm hộp thước
  const ex=1640+18*elastic(clamp(s.hit('cách bao xa')*1.4-.5)),ey=560,mx=B[0]+260,my=B[1]+206;traiDat(ex,ey,140,{look:[-.9,xa>0?.1:0],smile:.8,mood:xa>0&&xa<1?.8:0,open:xa>.3&&xa<1?.5:0,spin:.2});
  for(let i=0;i<2;i++){const q=i*4;box(mx-104+q,my+274+i*0,190-q*2,110,i?'#d98a48':'#a4551f',8)}for(let i=0;i<3;i++)box(mx-92,my+284+i*32,166,22,'#f0a860',5);tay(mx-14,my+172,.86,{look:[xa>0?.8:-.5,-.5],lh:[-128,40],rh:[16,-150],smile:.8,buoc:0});
  if(xa>0){const u=lerp(mx,ex-150,xa);line(mx,my,u,my,'#ffd23f',36);line(mx,my+13,u,my+13,'#e09d1c',10);for(let i=0;i<16;i++){const x=mx+20+i*26;if(x<u-10)line(x,my-17,x,my-(i%4?6:-4),'#5a2a12',5)}box(u-6,my-28,18,56,'#8a94b8',4);tag(1440,356,'CÁCH BAO XA?',{p:s.on('cách bao xa',.4,.1),size:56,b:'#1f4fa8'})}
  box(mx-60,my-50,96,100,'#c4243f',22);dot(mx-12,my,26,'#fff1d6');
  gioTraiCay(150,1000,1.25,['#ff5d73','#ff9a3d','#ffd23f']);gioTraiCay(1790,1020,1.3,['#7bd84a','#35d6a8','#ffd23f']);done()},

'cung-luc'(s){bg('#032b45','#065a78','#0fa08f');nebula(['#0fb8a0','#0a5cb8','#19d3c5'],{seed:5,a:.4});stars({n:90,seed:9});const A=s.at('khí nóng'),B=s.at('là đá'),C=s.at('khối tối đen'),pt=1+.0*s.t,ch=luoi({khoi:[{x:0,z:0,m:2.9,w:1.15}],y0:-30,cao:4.5,xa:10.6,f:1230,c1:'#7dffe0',c2:'#1f9fd0',rot:.12+.1*s.p,nx:13,w:4});
  const keo=s.on('cùng một lực',.4,.1),cg=ch(0,0,1.25),ea=s.t*.85+.9,er=4.7,EP=[cos(ea)*er,sin(ea)*er*.95],pe=ch(EP[0],EP[1],.42),sau=sin(ea+.12)<0;
  // quỹ đạo trên lưới
  g.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,p=ch(cos(a)*er,sin(a)*er*.95,.06);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen('#ffe88f',7);
  const R=118,sc=k=>outBack(clamp(k)),v1=s.t<B-.15,v2=!v1&&s.t<C-.15,kk=v1?sc(s.t/.5+.3):v2?sc((s.t-B+.15)/.4):sc((s.t-C+.15)/.4),ve=()=>{if(v1)ngoiSao(cg[0],cg[1]-20,R*kk,{m:'cam',mat:0,t:s.t});else if(v2)rock(cg[0],cg[1]-10,R*1.05*kk,{c:'#a98a76',seed:5,rot:s.t*.2});else{hoDen(cg[0],cg[1]+20,46*kk,{dia:0})}for(const q of[B,C])puff(cg[0],cg[1],s.t-q+.15,{r:230,c:'#d6fff2',seed:q,dur:.6})};
  const td=()=>{traiDat(pe[0],pe[1]-20,72*pe[2]/1.15,{look:[cg[0]>pe[0]?.9:-.9,0],smile:.8,spin:s.t*.3});if(keo){const a=atan2(cg[1]-pe[1],cg[0]-pe[0]),r=96*pe[2]/1.15,L=110+16*sin(s.t*6);arrow(pe[0]+cos(a)*r,pe[1]-20+sin(a)*r,pe[0]+cos(a)*(r+L),pe[1]-20+sin(a)*(r+L),'#ff5d73',18,keo)}};
  if(sau){td();ve()}else{ve();td()}
  const d=s.on('Cùng khối lượng',.4),e=s.on('cùng khoảng cách',.4);if(d)tag(430,150,'CÙNG KHỐI LƯỢNG',{p:d,size:48,b:'#0b3b6e'});if(e)tag(1480,150,'CÙNG KHOẢNG CÁCH',{p:e,size:48,b:'#0b3b6e'});vignette(.3,'#021a30')},

'mo-to-bay'(s){bg('#3a0d3f');const cx=960,cy=560;for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU;poly([[cx,cy],[cx+cos(a)*1500,cy+sin(a)*1500],[cx+cos(b)*1500,cy+sin(b)*1500]],i%2?'#ff4f5e':'#ffe2a8')}g.save();fade(.35);dot(cx,cy,1400,rgrad(cx,cy,500,1300,'#3a0d3f00','#3a0d3f'));g.restore();
  // khán giả quanh miệng thùng, xoay đầu theo xe
  const w=2.5,ang=-s.t*w+2.4,roi=clamp((s.t-s.at('dừng lại')+.3)/1.25);for(let i=0;i<22;i++){const a=(i+.5)/22*TAU,x=cx+cos(a)*612,y=cy+sin(a)*560,f=FOLK[i%5];const ne=.5+.5*cos(a-ang);at(x,y-10*ne*abs(sin(s.t*8+i)));dot(0,58,58,f.top);oval(0,0,46,45,f.hair);oval(0,9,39,37,f.skin);const la=atan2(cy+430*sin(ang)-y,cx+430*cos(ang)-x);eyes(0,6,8,{gap:3.4,look:[cos(la),sin(la)],shut:blink(s.t,i)});mouth(0,24,16,{smile:.8,open:ne>.7?.6:0});done()}
  // thùng gỗ
  dot(cx+10,cy+14,520,'#1c0626');dot(cx,cy,512,'#7a3b1c');for(let i=0;i<48;i++){const a=i/48*TAU,b=(i+1)/48*TAU;path2(()=>{g.arc(cx,cy,500,a,b);g.arc(cx,cy,196,b,a,true);g.closePath()},i%2?'#d98a48':'#c97838')}g.save();fade(.32);dot(cx,cy,500,rgrad(cx,cy,190,500,'#3a0d1f','#3a0d1f00'));g.restore();ring(cx,cy,506,'#ffd23f',18);for(const r of[300,400])ring(cx,cy,r,'#a4551f',6);ring(cx,cy,452,'#ffffffaa',7);
  dot(cx,cy,196,'#f7c56b');ring(cx,cy,196,'#8f4a22',14);sao5(cx,cy,120,'#ff5d5d');hoDen(cx,cy,52,{dia:0});
  const xe=(a,r,sp,c,ai,ro=0)=>{const x=cx+cos(a)*r,y=cy+sin(a)*r;at(x,y,a-PI/2+ro,1.28);at(0,86,0,-1,1);xeMay(0,0,1,{c,t:s.t*sp,v:1});done();at(0,40);ai();done();done()};
  for(let i=1;i<9;i++){g.save();fade(.35*(1-i/9));const a=ang+i*.075;ring(cx,cy,418,'#ffffff',44*(1-i/10),a,a+.08);g.restore()}
  xe(ang,398,1,'#2f7dff',()=>dom(0,-86,.82,{fly:0,dir:-1,lh:[60,28],rh:[72,20],look:[.7,0],smile:1,open:.4,glow:.9,shut:0,hat(){path('M-86-62C-90-150 90-150 86-62Z','#ff4f5e');box(-90,-74,186,18,'#ffffff',9)}}));
  // Tẩy đi chậm rồi tuột vào giữa
  const a2=ang+PI-1.0*roi*roi+(-0)*w,r2=lerp(398,150,pow(roi,1.7));xe(a2,r2,1-roi,'#38c172',()=>tay(0,-64,.62,{chan:0,dir:-1,lh:[60,54],rh:[120,30],mood:roi>0?1:-.5,smile:roi>.1?-.6:.6,open:roi>.1?.6:0,look:[roi>.1?0:.7,0]}),.5*sin(roi*14)*roi);
  if(roi>=1)for(let i=0;i<5;i++)spark(cx+cos(s.t*4+i*1.26)*150,cy-20+sin(s.t*4+i*1.26)*70,20,'#ffe88f');puff(cx+cos(a2)*150,cy+sin(a2)*150,s.t-s.at('dừng lại')-.9,{r:150,c:'#ffe6c0'})}
});

// ==== src/30-lo.js
// CẢNH 13–22
KZ.enter({'gaia':{type:'iris',x:960,y:560,len:.6},'chin-cay':{type:'wipe',dir:'right',len:.55},'an-do':{type:'zoom',x:1330,y:480,len:.7},'xoa-hut':{type:'push',dir:'up',len:.5},'lo-gi':{type:'wipe',dir:'left',len:.55},'keo-co':{type:'zoom',x:1240,y:560,len:.7},'bep':{type:'zoom',x:960,y:540,len:.6}});
KZ.film({
'gaia'(s){bg('#03241f','#0a4d45','#0e6b52');nebula(['#16a37a','#0b6e8a','#7ad13f'],{seed:8,a:.42});const hx=930,hy=500,w=.52,a=2.5-s.t*w,RX=600,RY=170,k=(sin(a)+1)/2,sau=sin(a)<0,sx=hx+RX*cos(a),sy=hy+30+RY*sin(a),r=lerp(120,205,k),E=250,nang=s.on('nặng gấp',.5,.1);
  camera(960,540,1.0+.06*s.p);saoCong(hx,hy,E,{n:260,seed:12,dx:s.t*10,c:['#ffffff','#d9ffe8','#ffe9b8','#8ff0ff']});
  g.save();g.setLineDash([26,22]);g.beginPath();g.ellipse(hx,hy+30,RX,RY,0,0,TAU);pen('#c8ffd855',6);g.setLineDash([]);g.restore();
  const ve=()=>ngoiSao(sx,sy,r,{m:'vang',look:[cos(a)>0?-.8:.8,sin(a)>0?-.3:.4],smile:.9,open:.15+.12*sin(s.t*2),t:s.t,seed:3});
  if(sau){ve();const gan=clamp(1-abs(sx-hx)/430);if(gan>0){g.save();fade(gan);const an=atan2(sy-hy,sx-hx);ring(hx,hy,205,'#ffd84a',30*gan,an-1.9*gan,an+1.9*gan);ring(hx,hy,205,'#fff6b8',12*gan,an-1.7*gan,an+1.7*gan);ring(hx,hy,150,'#ffb01f',12*gan,an+PI-1.2*gan,an+PI+1.2*gan);g.restore()}}
  dot(hx,hy,126,'#02110f88');hoDen(hx,hy,118,{dia:0,t:s.t});if(!sau)ve();
  // mười Mặt Trời đếm khối lượng
  if(nang>0)for(let i=0;i<10;i++){const q=outBack(clamp((s.t-s.at('nặng gấp')-i*.09)/.35));if(q>0)at(470+i*102,150+10*sin(s.t*3+i),0,q),ngoiSao(0,0,34,{m:'vang',hao:.3,seed:i,t:s.t,smile:.6}),done()}
  callout(420,900,hx-70,hy+100,'GAIA BH1',{p:s.on('một hố đen',.6,.1),size:52,b:'#06392f'});rock(1850,980,150,{seed:3,c:'#0b3a34'});done();vignette(.35,'#021512')},

'gaia-khoe'(s){const v=s.on('nguyên vẹn',.45,.15),toa=s.on('tỏa sáng',.45,.15),vay=s.on('chẳng bị hút',.5,.15),z1=s.on('nguyên vẹn',.6,.35,inOut)*(1-s.on('chẳng bị hút',.6,.3,inOut)),hx=1540,hy=420,sx=600,sy=570;
  camera(lerp(960,690,z1),lerp(540,560,z1),lerp(1,1.38,z1));bg('#0e5a4c','#1b9a72','#b8e86a');nebula(['#27c08a','#e8ff8a','#0b8a8a'],{seed:4,a:.4});stars({n:90,seed:6});
  saoCong(hx,hy,150,{n:110,seed:3});rays(sx,sy,{c:'#fff6b8',a:.12+.22*toa,n:14});for(let i=0;i<3;i++){const q=frac(s.t*.55+i/3);if(toa>0){g.save();fade(toa*.5*(1-q));ring(sx,sy,320+520*q,'#fff6b8',26*(1-q)+4);g.restore()}}
  hoDen(hx,hy,128,{dia:0,t:s.t});for(let k=0;k<3;k++){const q=frac(s.t*.4+k/3);g.save();fade(sin(q*PI));path2(()=>{const a=hx+110+70*q,b=hy-110-100*q,c=20+20*q;g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',6);g.restore()}
  // thước dây: Trái Đất chạy kéo đầu thước sang tận hố đen
  const th=s.on('cách nhau',1.1,.25,inOut),x0=sx+40,x1=lerp(x0+30,hx,th);if(th>0){line(x0,195,x1,195,'#ffffff',9);line(x0,165,x0,225,'#ffffff',9);for(let i=1;i<12;i++){const x=x0+i*80;if(x<x1)line(x,195,x,i%2?212:222,'#ffffff',5)}line(x1,165,x1,225,'#ffffff',9);if(th>.6)tag(1070,92,'CỠ TRÁI ĐẤT–MẶT TRỜI',{p:(th-.6)/.4,size:50,b:'#0b3f38'})}
  const b=.5+.5*sin(s.t*3),R=270+16*toa*abs(sin(s.t*4));softShadow(sx,sy+400,260,26,.25);for(const d of[-1,1]){limb(sx+d*90,sy+235,sx+d*(120+10*b),sy+385,80,80,-d*.4,'#c4541a',26);path(`M${sx+d*(120+10*b)-34} ${sy+400}q0-34 34-34q46 0 56 34z`,'#ff4f6d')}
  ngoiSao(sx,sy,R,{m:'vang',look:vay>.3?[.9,-.2]:v>.3?[-.9,.2]:[.8,-.4],smile:1,open:v>.3?.35:.1,t:s.t,bep:.06*sin(s.t*3),seed:2,hao:1+.4*toa,my:toa>.02?r=>{const y=lerp(-r*1.6,-r*.06,outBack(toa));for(const d of[-1,1]){path2(()=>g.roundRect(d*r*.3-r*.24,y-r*.15,r*.48,r*.32,r*.1),'#1b0b3a');line(d*r*.3-r*.12,y+r*.06,d*r*.3-r*.02,y-r*.08,'#8fe9ff',r*.045)}line(-r*.1,y-r*.06,r*.1,y-r*.06,'#1b0b3a',r*.06)}:0});
  // gương cầm tay trái
  const gx=lerp(sx-300,sx-415,v),gy=lerp(sy+170,sy-10,v);limb(sx-225,sy+70,gx,gy+70,110,110,1,'#ff9a2a',30);if(v>.05){at(gx,gy,-.12,v);box(-12,60,24,90,'#7a4dff',10);oval(0,0,84,104,'#7a4dff');oval(0,0,66,86,'#c8f4ff');clip(()=>g.ellipse(0,0,66,86,0,0,TAU),()=>{ngoiSao(8,16,58,{m:'vang',smile:1,open:.3,t:s.t,hao:0,look:[.8,0]});poly([[-60,60],[-10,-100],[16,-100],[-34,80]],'#ffffff66')});done()}dot(gx,gy+72,24,'#ffe88f');
  const wx=lerp(sx+290,sx+400,vay),wy=lerp(sy+150,sy-150,vay)+(vay?26*sin(s.t*12):0);limb(sx+225,sy+70,wx,wy,130,130,-1,'#ff9a2a',30);dot(wx,wy,26,'#ffe88f');
  for(let i=0;i<5;i++){const q=s.hit('nguyên vẹn')-i*.14;if(q>0)spark(sx+[-250,-60,190,250,40][i],sy+[-230,-310,-250,120,300][i],34*(.6+.4*sin(s.t*6+i))*min(1,q*4),'#ffffff')}
  const chay=clamp(th),ex=th>0&&th<1?x1-10:lerp(x1-10,1180,s.on('Vậy mà',.7,.1)),ey=th<1?285-14*abs(sin(s.t*14))*(th>0):lerp(285,880,s.on('Vậy mà',.7,.1));traiDat(lerp(720,ex,smooth(s.t/.4)),lerp(330,ey,smooth(s.t/.4)),84,{look:[th>0&&th<1?.9:-.7,vay>.3?-.5:0],smile:.7,open:th>0&&th<1?.4:.1,spin:.2});
  rock(1880,1040,170,{seed:7,c:'#0e4a44'});rock(-10,1060,140,{seed:5,c:'#0e4a44'});rock(1420,1110,150,{seed:9,c:'#15604f'});done()},

'chin-cay'(s){bg('#3b1a6e','#c43f7f','#ff9a4a','#ffd97a');glow(420,560,520,'#ffe88f',.6);dot(420,600,120,'#fff0b0');const lai=s.on('Khi lại quá gần',.4),v=s.on('phải vào trong',1,.1,outCubic),cua=s.at('cuốc xe ôm'),hx=1240,hy=330,chay=min(s.t,cua+.45),px=chay*620-(s.t>cua?0:0);
  clouds(5,{c:'#ffb38a',y0:80,y1:300,a:.6});g.save();g.translate(-px*.12%(W/2),0);city(800,{c:'#8a2f7a',win:'#ffe08a',h:430,seed:3,lit:.4,n:32});g.restore();for(let i=0;i<14;i++){const x=((i*250-px*.35)%3500+3500)%3500-300,h=190+200*rand(i+4);box(x,870-h,200,h+60,i%2?'#4a1f66':'#5e2572',6);box(x+150,870-h,50,h+60,'#35134f');for(let r=0;r<4;r++)for(let q=0;q<3;q++)if(rand(i*9+r*3+q)<.6)box(x+22+q*42,890-h+r*46,20,26,'#ffd978',3);if(i%3===0)bonNuoc(x+80,840-h-40,.45)}
  // vòng 9 km
  const R=lerp(0,560,v),nh=.6+.4*sin(s.t*5);if(v>0){g.save();fade(.22+.1*nh);dot(hx,hy,R,'#ff2f4f');g.restore();g.setLineDash([34,22]);g.lineDashOffset=-s.t*60;ring(hx,hy,R,'#ff3f5e',12);ring(hx,hy,R,'#ffd9d0',4);g.setLineDash([]);g.lineDashOffset=0}
  saoCong(hx,hy,90,{n:0});for(let i=0;i<9;i++){const a=i/9*TAU+s.t*.8;ring(hx,hy,86+12*(i%3),'#ffe0b0',5,a,a+.35)}hoDen(hx,hy,48,{dia:0});if(lai)shock(hx,hy,s.hit('quá gần'),{r:380,c:'#ffd9d0',w:26});
  if(v>.4){line(hx,hy,hx-R*cos(.38),hy+R*sin(.38)*.0,'#ffffff',6);}
  // trong vòng: rơi xoắn vào; ngoài vòng: con diều vẫn bay vòng yên ổn
  if(v>.9){for(let i=0;i<5;i++){const q=frac(s.t*.3+i*.2),rr=R*.92*pow(1-q,.8)+20,a=i*2.4+4.2*q/(1.05-q*.8),n=[5,0,3,6,1][i];at(hx+cos(a)*rr,hy+sin(a)*rr*.8,a*1.5,lerp(.85,.1,q*q));_vatHut[n](1);done()}}
  if(v>.4)tag(hx-300,hy-52,'9 km',{p:(v-.4)/.6,size:62,b:'#c4183f'});
  // đường phố
  box(-50,870,W+100,260,'#3a2258');box(-50,870,W+100,16,'#ffb36b');for(let i=0;i<9;i++)box(((i*300-px)%2700+2700)%2700-300,985,150,14,'#ffd978',6);
  // vạch dừng + xe ôm: phanh đúng mép vòng đỏ
  const ph=clamp((s.t-cua+.35)/.5),bx=lerp(420,560,smooth(s.t/2.5))+0,nghieng=ph>0?.12*exp(-max(0,s.t-cua)*4)*1:0,ry=960+3*sin(s.t*30)*(1-ph);const vx=lerp(2300,770,clamp((s.t-cua+1.3)/1.5));poly([[vx,872],[vx+46,872],[vx-20,1080],[vx-80,1080]],'#ff3f5e');
  softShadow(bx,ry+4,230,20,.4);at(bx,ry,nghieng);xeMay(0,0,1.75,{c:'#2ec4b6',t:min(s.t,cua+.2),v:1,khoi:1});tay(26,-245,.78,{chan:0,look:[.8,-.2],mood:ph>.3?.9:-.4,smile:ph>.3?-.4:.6,open:ph>.3?.35:0,lh:[60,40],rh:[126,8],san:0,hat(){path('M-112-70C-112-168 112-168 112-70Z','#ffd23f');box(-118,-84,250,18,'#e09d1c',10)}});done();
  at(bx-150,ry-322,nghieng);dom(0,0,.98,{fly:0,look:[.8,ph>.3?-.5:0],lh:[40,70],rh:[86,64],open:ph>.3?.8:.1,smile:ph>.3?-.2:.8,mood:ph>.3?1:0,glow:.5,hat(){path('M-84-66C-88-150 88-150 84-66Z','#ff4f5e');box(-88,-78,184,18,'#fff',9)}});done();
  if(ph>0)puff(bx-110,ry-6,s.t-cua+.3,{r:150,c:'#ffd9b0'});leafy(1900,1130,1.1,-.4,{a:'#2a1046',b:'#5a1f6e'})},

'soi-mi'(s){bg('#1a0633','#5a0f5e','#c4283f');nebula(['#ff4b2f','#7a1fd1','#ff8a3d'],{seed:11,a:.5});const hx=1330,hy=480,kt=s.at('kéo thành sợi'),k=clamp((s.t-kt+.35)/1.6),lo=s.on('lỡ bước',.7,.2),R=150;saoCong(hx,hy,320,{n:200,seed:14});
  const N=70,sx=lerp(200,430,lo)+16*sin(s.t*2),sy=lerp(430,470,lo),P=q=>{const e=q*q*(3-2*q),a=lerp(PI,PI+TAU*1.12,pow(q,1.4)),rr=lerp(hypot(sx-hx,(sy-hy)/.55),R*2.35,1-pow(1-q,1.9));return[hx+cos(a)*rr,hy+sin(a)*rr*.55+lerp((sy-hy),0,min(1,q*3))]};
  const ve=(tu,den)=>{const tone=[['#7d1440',1.25],['#f0531f',1],['#ff9a2a',.72],['#ffe06a',.42],['#fff8d0',.16]];for(const[c,w0]of tone){g.beginPath();const L=[],Rr=[];for(let i=tu;i<=den;i++){const q=i/N;if(q>k)break;const p=P(q),p2=P(min(1,q+.01)),a=atan2(p2[1]-p[1],p2[0]-p[0])+PI/2,w=(lerp(150,34,pow(q,.55))*(1-.12*k)*(1-.3*(1-q)*clamp((s.t-kt-1.1)/1.8))+11*sin(q*30-s.t*11))*w0*min(1,(k-q)*6+.02)*min(1,(1-q)*5);L.push([p[0]+cos(a)*w,p[1]+sin(a)*w]);Rr.push([p[0]-cos(a)*w,p[1]-sin(a)*w])}if(L.length>2){[...L,...Rr.reverse()].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();fill(c)}}};
  // phần sau lưng hố đen vẽ trước
  const cut=[0,.44,.8,1].map(q=>round(q*N));const qd=smooth((k-.5)/.5);if(qd<1)hoDen(hx,hy,R,{dia:0});if(qd>0){g.save();if(qd<1){g.beginPath();g.moveTo(hx,hy);g.arc(hx,hy,1500,-.35,-.35+TAU*qd);g.closePath();g.clip()}hoDen(hx,hy,R,{inc:76,t:s.t,sp:1.4});g.restore()}
  if(k>.02){ve(cut[0],cut[1]);if(k>.44)ve(cut[1],cut[2]);dot(hx,hy-6,0,'#000');if(k>.79)ve(cut[2],cut[3])}
  const keo=k>0?.5*smooth(k*1.6):0;at(sx-60*k,sy,-.05*sin(s.t*9)*(lo)+.02,1);g.scale(1+keo*.55,1-keo*.42);ngoiSao(0,0,205*(1-.12*k)*(1-.42*clamp((s.t-kt-1.1)/1.8)),{m:'cam',look:[.9,.1],mood:1,tron:.8+.3*smooth(k*2)+.12*sin(s.t*14),shut:0,t:s.t*2,seed:5});for(const d of[-1,1])limb(d*190,50,d*250-(70*k),-70+22*sin(s.t*15+d),80,80,-d,'#d6283a',22);done();
  for(let i=0;i<18;i++){const q=frac(rand(i)+s.t*.35);if(q<k){const p=P(q);dot(p[0]+(rand(i*3)-.5)*220*(1-q),p[1]+(rand(i*5)-.5)*190*(1-q),5+9*rand(i),'#ffd84a')}}
  rock(1840,1010,170,{seed:4,c:'#3a0a3f'});rock(960,1100,130,{seed:6,c:'#2e0838'});vignette(.35,'#12031f')},

'an-do'(s){// quán phở vũ trụ
  bg('#0f8a86','#14b39a');for(let x=0;x<14;x++)for(let y=0;y<6;y++)if((x+y)%2)box(x*150-60,y*118-20,150,118,'#0c7c7a');box(-50,640,W+100,24,'#ffd23f');for(let i=0;i<3;i++){const x=300+i*660;line(x,-20,x,70,'#083f48',8);path2(()=>{g.moveTo(x-110,140);g.quadraticCurveTo(x,20,x+110,140)},'#ff5d5d');glow(x,190,190,'#ffe88f',.4)}
  const hx=930,hy=500,R=240,ph=s.on('chỉ nuốt',.4,.2),va=s.at('văng tung tóe'),v=clamp((s.t-va+.2)/.5),an=s.t<va?1:1-smooth((s.t-va-.6)/.6),nh=abs(sin(s.t*7.5)),zz=s.on('rất bừa',.7,.2,inOut)*(1-inOut((s.t-s.at('chỉ nuốt')+.6)/.6));
  const M=[hx,hy+92];
  camera(...[[960,540],[930,560]].reduce((a,b)=>a.map((v,i)=>lerp(v,b[i],zz))),1+.32*zz);
  // hố đen có mặt, đeo yếm
  glow(hx,hy,R*1.7,'#ff8a1c',.55);const B=1+.03*sin(s.t*7.5);at(hx,hy,.03*sin(s.t*5),B,2-B);for(let i=0;i<3;i++)ring(0,0,R+16+i*17,['#fff0a0','#ff9a2a','#e0402a'][i],17);dot(0,0,R+4,'#0a0414');g.save();fade(.6);oval(-R*.42,-R*.55,60,26,'#3a2458',-.7);g.restore();
  eyes(0,-66,50,{gap:2.7,look:s.t>va?[.5,.4]:[-.6,.7],mood:s.t>va+.3?.8:0,shut:blink(s.t,2)});for(const d of[-1,1])oval(d*150,30,30,18,'#ff5d7388');const mo=s.t<va?.45+.5*nh:.9;at(0,58);path2(()=>g.ellipse(0,34,96,lerp(14,72,mo),0,0,TAU),'#ff4f3d');path2(()=>g.ellipse(0,34,80,lerp(6,56,mo),0,0,TAU),'#7d1020');oval(0,34+36*mo,44,18*mo,'#ff8a8a');done();
  path2(()=>{g.moveTo(-170,176);g.quadraticCurveTo(0,250,170,176);g.lineTo(150,372);g.quadraticCurveTo(0,420,-150,372);g.closePath()},'#ffffff');for(let i=0;i<4;i++)curve(-160+i*3,226+i*42,0,284+i*42,160-i*3,226+i*42,'#ff8fa8',8);sao5(0,306,46,'#ffd23f');for(let i=0;i<9;i++)dot(-120+rand(i)*240,230+rand(i*3)*120,8+15*rand(i*7),'#ff9a2a');done();
  // sợi sao từ bát bên trái bay vào miệng
  if(an>0)for(let i=0;i<6;i++){g.beginPath();for(let q=0;q<=20;q++){const k=q/20,p=quad([330+i*22,850],[430+i*34,470+i*20],[M[0]-34+i*13,M[1]+10],k);const y=p[1]+20*sin(k*9-s.t*11+i)*sin(k*PI);q?g.lineTo(p[0],y):g.moveTo(p[0],y)}g.save();fade(an);pen(['#ff8a1c','#ffbe3a','#ffe06a','#ff6a2a','#ffd23f','#ffb347'][i],19);g.restore()}
  if(an>0)for(let i=0;i<12;i++){const q=frac(s.t*(.9+.4*rand(i))+rand(i*3)),a=-2.6+rand(i*5)*2.2,d=60+330*q;g.save();dot(M[0]+cos(a)*d,M[1]+sin(a)*d*.8+260*q*q,(12+18*rand(i))*(1-q*q)*an,i%2?'#ff9a2a':'#ffd23f');g.restore()}
  const tv0=s.t-va+.1;
  // tay cầm đũa
  limb(hx+236,hy+70,1290,760+30*nh,190,190,-1,'#1a0f30',44);line(1290,760+30*nh,1110,560+30*nh,'#d98a48',13);line(1300,740+30*nh,1140,540+30*nh,'#ffb061',13);dot(1290,760+30*nh,36,'#1a0f30');
  // bàn + bát sao
  box(-50,880,W+100,240,'#d93a50');box(-50,880,W+100,26,'#ff7a80');softShadow(400,910,250,24,.4);oval(400,800,215,54,'#ffe88f');for(let i=0;i<9;i++)curve(230+i*36,806,260+i*36,760-20*(i%2),300+i*34,806,['#ff8a1c','#ffbe3a','#ff6a2a'][i%3],18);path('M178 800C190 880 270 920 320 926H480C530 920 610 880 622 800Q400 880 178 800Z','#ffffff');path('M470 850C560 846 610 826 622 800C610 880 530 920 480 926H410C450 906 470 880 470 850Z','#c9dbf5');curve(196,840,400,914,604,840,'#3f7bff',10);
  // Tẩy ló lên sau bàn, dòm ống nhòm rồi ghi sổ: ngôi sao vơi dần tới một nửa
  const lo2=s.on('Có lần',.5,.15,outBack),voi=.5*s.on('chỉ nuốt',1.1,.1,inOut),di=tv0>0?inCubic(tv0/.5):0;if(lo2>0){const X=1610+700*di,Y=lerp(520,300,lo2)-200*di,q=1-voi;g.save();fade(lo2);dot(X,Y,176,'#083f48');g.setLineDash([24,18]);ring(X,Y,150,'#ffe88f',7);g.setLineDash([]);clip(()=>g.rect(X-300,Y-300+600*0,300+300*(1-2*voi),600),()=>ngoiSao(X,Y,138,{m:'cam',look:[-.8,.3],mood:1,smile:-.5,tron:.6,t:s.t,shut:0,hao:.2}));line(X+300*(1-2*voi),Y-150,X+300*(1-2*voi),Y+150,voi>.02&&voi<.5?'#ffffff':'#ffffff00',8);g.restore();
    const ty=lerp(1080,800,lo2);if(tv0<.1){tay(1600,ty,1.25,{dir:-1,look:[.6,-.6],mood:-.3,smile:.5,chan:0,san:0,lh:[-60,70],rh:[80,66]});box(1510,ty+50,180,120,'#ffd23f',10);box(1522,ty+62,156,96,'#fff8e8',6);for(let i=0;i<3;i++)line(1540,ty+84+i*26,lerp(1540,1650,clamp(s.hit('chỉ nuốt')*1.4-i*.4)),ty+84+i*26,'#c4283a',7)}}
  if(lo2>0&&tv0<.1)box(1350,880,620,240,'#d93a50'),box(1350,880,620,26,'#ff7a80');
  done();if(ph&&tv0<0)tag(400,985,'NUỐT ≈ MỘT NỬA',{p:ph,size:46,b:'#1b0b3a'});
  // nửa kia văng ra, đập vào ống kính
  const tv=s.t-va+.1;if(tv>0){for(let i=0;i<44;i++){const a=-2.7+rand(i+2)*2.9+(i%4?0:2.6),q=tv/(.5+.5*rand(i)),d=1500*rand(i*3+1)*outCubic(q)+100*q,sz=(24+58*rand(i*7))*min(1,q*2);if(q<3.2){const X=hx+40+cos(a)*d,Y=M[1]+sin(a)*d*.75+120*q*q;dot(X+sz*.12,Y+sz*.14,sz,'#c4481a');dot(X,Y,sz,i%3?'#ff8a1c':'#ffbe3a');dot(X-sz*.3,Y-sz*.34,sz*.26,'#fff3c0')}}
    for(let i=0;i<7;i++){const q=tv-.18-i*.1;if(q<=0)continue;const x=[1560,180,1730,1300,560,1480,90][i],y=[230,260,640,120,130,480,560][i]+max(0,q-.4)*46,z=[150,120,125,85,90,70,85][i]*outBack(q*5);blob(x,y+10,z*1.06,'#c4481a',{seed:i,amp:.2,t:0});blob(x,y,z,'#ff9a2a',{seed:i,amp:.2,t:0});box(x-z*.16,y,z*.32,z*(1.1+q*.7),'#ff9a2a',z*.16);dot(x-z*.3,y-z*.3,z*.2,'#fff3c0')}
    tag(400,985,'NUỐT ≈ MỘT NỬA',{p:1,size:46,b:'#1b0b3a'});if(tv>.5)tag(1440,985,'PHẦN CÒN LẠI',{p:min(1,(tv-.5)*3),size:46,b:'#1b0b3a'})}},

'xoa-hut'(s){sanThuong('trua');phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);const v=s.at('vung tay'),x1=clamp((s.t-s.at('chữ hút')+.35)/.9),x2=clamp((s.t-s.at('đi chỗ khác')+.05)/.95),gh=clamp((s.t-s.at('nó kéo')+.1)/1.1),qd=clamp((s.t-s.at('Viết lại')+.1)/1.8);
  const nhay=clamp((s.t-s.at('chữ hút')+.95)/.62);bang(BX,BY,BS,()=>{at(330,0);hinhLo();if(x2<1)hinhVoi(1,x2);vetLau(-220,-170,440,220,x2,5);if(qd>0)hinhQuyDao(qd,s.t);done();chuBang('lo');chuBang('den');chuBang('mai');chuBang('hut',{xoa:nhay>.5?max(x1,.001):0});g.save();fade(gh>0?.35:1);vetLau(-560,CHU.hut[2],600,90,x1,2);g.restore();if(gh>0)chuBang('hut',{moi:1,ghi:gh})});
  // Tẩy: rình → lao ngang xóa chữ → vọt lên xóa vòi → đáp xuống
  const A=[400,900],P1=tuBang(-560+640*x1,66+14*sin(x1*PI*6)),P2=tuBang(330+170*sin(x2*PI*5),lerp(-300,-10,x2)),E=[1190,905],xg=clamp((s.t-s.at('đi chỗ khác')+.35)/.3),vv=clamp((s.t-s.at('Viết lại'))/.6);
  let X=lerp(A[0],P1[0],pow(nhay,3.5)),Y=lerp(A[1],P1[1],smooth(nhay))-160*sin(nhay*PI),rt=.0;if(x1>0&&x1<1)rt=.16*sin(x1*20);if(xg>0){X=lerp(X,P2[0],smooth(xg));Y=lerp(Y,P2[1],smooth(xg))}if(vv>0){X=lerp(P2[0],E[0],smooth(vv));Y=lerp(P2[1],E[1],smooth(vv))-140*sin(vv*PI)}
  const lam=(x1>0&&x1<1)||(x2>0&&x2<1);for(let i=0;i<6;i++){puff(tuBang(-460+i*100,56)[0],tuBang(0,52)[1],s.t-s.at('chữ hút')+.3-i*.14,{r:62,c:'#e6f6ef',seed:i,rise:10})}for(let i=0;i<4;i++)puff(tuBang(330+(i%2?120:-120),0)[0],tuBang(0,-240+i*70)[1],s.t-s.at('đi chỗ khác')-i*.22,{r:150,c:'#e6f6ef',seed:i+9,rise:40});
  // Đom cổ vũ rồi viết chữ mới
  const tip=tuBang(-560+measure(CHU.hut[1],58)*gh,56),dv=gh>0&&gh<1,dx=1690,dy=690-60*smooth((s.t-s.at('Viết lại'))/.5);
  dom(dx,dy,1.15,{dir:-1,look:[.7,.1],open:lam?.7:.2,smile:1,lh:lam?[-80,-70+20*sin(s.t*16)]:[-86,50],rh:dv?[96,-40+30*sin(s.t*8)]:lam?[80,-70+20*sin(s.t*16+2)]:[86,50],glow:lam?.9:.6});if(gh>0&&gh<1)phanVien(tip[0]+24,tip[1]-30+5*sin(s.t*34),1,.55);
  tay(X,Y,lerp(1.12,.86,smooth(nhay)*(1-smooth(vv))),{chan:lam?0:1,rot:rt,look:lam?[.6,-.5]:vv>=1?[.6,-.6]:[.6,-.7],mood:nhay>0&&vv<1?-1:-.2,smile:.9,open:lam?.4:0,lh:lam?[-140,-60]:vv>=1?[-128,40]:[-150,26],rh:lam?[150,-70+30*sin(s.t*20)]:vv>=1?[128,40]:[150,-10+16*sin(s.t*9)],bui:lam||vv>0?1:.5,san:nhay<=0||vv>=1,buoc:lam?s.t*3:0});leafy(-20,1120,1.25,.5,{a:'#0f6b5a',b:'#1f9a6c'})},

'lo-gi'(s){// xưởng: tấm vải vũ trụ căng trên khung thêu
  bg('#ffcf5a','#ffe9a0');for(let i=0;i<9;i++)box(i*240-40,0,120,760,'#ffd978');box(-50,760,W+100,400,'#e0764a');box(-50,760,W+100,22,'#ffab73');for(let i=-8;i<=8;i++)line(960+i*160,782,960+i*330,1090,'#b9572f',5);
  box(70,130,300,24,'#a4551f',6);box(70,330,300,24,'#a4551f',6);moon(140,82,46);sphere(236,90,38,'#ff8a5c');sphere(316,96,32,'#35d6a8');for(let i=0;i<4;i++)box(96+i*62,[220,200,234,210][i],50,[110,130,96,120][i],['#ff5d73','#3f7bff','#8a6cff','#2ec4b6'][i],10);at(1690,150);ring(0,60,86,'#7a3b1c',16);dot(0,60,78,'#fff8e8');line(0,60,0,8,'#2a1746',8);line(0,60,36,80,'#2a1746',8);done();
  const kh=s.at('khoét thủng'),k=outBack(clamp((s.t-kh+.12)/.4)),nn=s.at('nặng hơn'),keo=clamp((s.t-s.at('còn thứ này')+.2)/1.2),roi=clamp((s.t-nn+.1)/.3),cx=960,cy=430,rung=6*exp(-max(0,s.t-nn-.15)*5)*sin(s.t*60)*(s.t>nn+.15);
  camera(960,540+rung,1);softShadow(cx,850,640,30,.3);for(const d of[-1,1]){line(cx+d*560,760,cx+d*640,960,'#7a3b1c',34)}box(cx-650,60,1300,760,'#b9572f',22);box(cx-650,60,1300,30,'#f08a4a',16);
  clip(()=>g.roundRect(cx-600,110,1200,660,10),()=>{bg('#0a0c3f','#1f1a78','#4a1f96');glow(cx-300,250,380,'#ff4f9a',.35);glow(cx+330,600,420,'#1fa0ff',.35);const S=90+90*keo;for(let i=0;i<150;i++){const x=cx-600+rand(i)*1200,y=110+rand(i*3)*660,d=hypot(x-cx,y-cy),u=k*34*exp(-d*d/60000);dot(x+(x-cx)/(d||1)*u,y+(y-cy)/(d||1)*u+keo*70*exp(-d*d/90000),1.5+3*rand(i*7),i%4?'#ffffff':'#ffe88f')}
    for(let i=-5;i<=5;i++){for(const h of[0,1]){g.beginPath();for(let q=0;q<=30;q++){let x=h?cx-600+q*40:cx+i*120,y=h?cy+i*110:110+q*22;const d=hypot(x-cx,y-cy)||1,u=k*46*exp(-d*d/52000),L=keo*110*exp(-pow(x-cx,2)/70000)*clamp((y-110)/300);x+=(x-cx)/d*u;y+=(y-cy)/d*u+L*(1-clamp((y-560)/210));q?g.lineTo(x,y):g.moveTo(x,y)}pen('#8f8aff55',4)}}});
  // cái kéo chạy theo đường cắt
  if(k<.6){const c=clamp((s.t-.45)/(kh-.6)),a=-PI/2+c*TAU,X=cx+cos(a)*168,Y=cy+sin(a)*168;g.setLineDash([20,16]);ring(cx,cy,168,'#ffffff66',5);g.setLineDash([]);if(c>0)ring(cx,cy,168,'#ffe88f',11,-PI/2,a);const mo=.32+.26*sin(s.t*16);at(X,Y,a+PI);for(const d of[-1,1]){at(0,0,d*mo);path2(()=>{g.moveTo(-9,20);g.lineTo(0,-92);g.lineTo(11,20);g.closePath()},'#dfe6ff');ring(d*14,62,30,'#ff4f6d',15);line(0,14,d*9,40,'#ff4f6d',15);done()}dot(0,12,9,'#5b5488');done();const bp=.5+.5*sin(s.t*4);glow(cx,cy,150*bp+60,'#ffe88f',.25)}
  // lỗ thủng + Đom thò đầu
  if(k>.01){const R=175*k,pts=Array.from({length:22},(_,i)=>{const a=i/22*TAU,r=R*(i%2?1.12:.94)*(1+.05*sin(i*3+s.t*3));return[cx+cos(a)*r,cy+sin(a)*r+30*keo]});for(let i=0;i<22;i+=2){const p=pts[i],q=pts[i+1],n=pts[(i+2)%22];poly([p,[lerp(cx,q[0],1.26),lerp(cy+30*keo,q[1],1.26)],n],'#6a5ae0')}poly(pts,'#fff3d0');clip(()=>poly2(pts),()=>{bg('#ffe9a0','#ffcf5a');for(let i=0;i<5;i++)box(cx-200+i*90,cy-220,44,460,'#ffd978');
      const nh=outBack(clamp((s.t-kh-.12)/.45));dom(cx,cy+lerp(330,64,nh)+30*keo,1.5,{look:keo>0?[0,.9]:[sin(s.t*2.2),sin(s.t*3)*.3],open:keo>.2?.3:.5,mood:keo>.2?.8:0,smile:keo>.2?-.2:.8,lh:[-60,60],rh:[60,60],glow:.6,fly:.3})})}
  // kéo ra quả cầu đen
  if(keo>0){const gx=cx,gy=lerp(cy+120,610,smooth(keo))+lerp(0,250,inCubic(roi)),rr=lerp(20,112,smooth(keo));for(const d of[-1,1]){const X=cx+d*70,Y=cy+110+30*keo;curve(X,Y,X+d*46,(Y+gy)/2,gx+d*rr*.86,gy-rr*.45,d>0?'#143a66':'#1c4e80',26);dot(gx+d*rr*.86,gy-rr*.45,24,'#ffd9a0')}glow(gx,gy,rr*1.8,'#ff8a1c',.35);hoDen(gx,gy,rr,{dia:0,vien:1.2});if(roi<1)for(let i=0;i<3;i++)path(`M${gx-150-i*20} ${gy-60+i*50}q-14 24 0 40q14-16 0-40`,'#7fe0ff');
    if(s.t>nn+.15){const q=min(1,(s.t-nn-.15)*5);for(let i=0;i<8;i++){const a=PI*(.02+.96*i/7),L=q*(90+80*rand(i));netPhan([[gx+cos(a)*rr*.8,960+sin(a)*10],[gx+cos(a)*(rr+L*.6),968+sin(a)*L*.28],[gx+cos(a+.12)*(rr+L*1.4),976+sin(a)*L*.42]],q,{c:'#a8482a',w:9})}puff(gx-130,950,s.t-nn-.15,{r:150,c:'#ffe6c0'});puff(gx+130,950,s.t-nn-.15,{r:150,c:'#ffe6c0',seed:8})}}
  done();const tw=s.on('phải rỗng',.4);tay(1690,870,1.35,{dir:-1,look:[.8,keo>.5?.4:-.4],mood:keo>.6?.9:-.5,smile:keo>.6?-.2:.4,open:roi>.5?.6:0,lh:[-150,26],rh:tw?[130,-60+10*sin(s.t*8)]:[150,26],rot:roi>=1?.05*sin(s.t*30)*exp(-(s.t-nn)*3):0});at(250,1000);path('M-90-110H90L70 80H-70Z','#3f7bff');path('M20-110H90L70 80H30Z','#2a57c4');for(let i=0;i<4;i++)at(-50+i*34,-110,-.2+i*.13),box(-8,-120,16,130,['#ffd23f','#ff5d73','#2ec4b6','#ffffff'][i],7),done();done()},

'sao-lon'(s){bg('#0a1a8f','#1c5fe8','#5ad0ff');nebula(['#38a0ff','#7a4dff','#8ff0ff'],{seed:10,a:.5});stars({n:130,seed:15});const k=s.on('khổng lồ',.8,.35,outBack),x=lerp(2300,1240,inOut((s.t+.25)/1.9)),R=lerp(430,520,k),T2=s.on('hai mươi',.4,.1);rays(x,560,{c:'#ffffff',a:.12,n:18});
  // khí quanh sao
  for(let i=0;i<4;i++){g.save();fade(.3);ring(x,560,R*1.28+i*52+14*sin(s.t*1.5+i),'#c8f4ff',10-2*i);g.restore()}
  ngoiSao(x,560,R,{m:'lam',t:s.t,look:[-.85,s.t>s.at('Mặt Trời')-.3?.35:.05],mood:-.9,smile:.55,open:k>.5&&s.t<s.at('nặng cỡ')?.25+.2*abs(sin(s.t*8)):0,seed:6,hao:.8});
  // vương miện lửa
  for(let i=0;i<9;i++){const a=-PI/2-.62+i*.155;at(x+cos(a)*R*.99,560+sin(a)*R*.99,a+PI/2,1.35*k+.25);flame(0,14,1+.35*(i%2),{c:['#1b3fd0','#59c3ff','#ffffff'],seed:i,t:s.t});done()}
  // Mặt Trời tí hon nhảy cẫng
  const ss=s.at('Mặt Trời'),nh=abs(sin(s.t*4.2))*36,xx=300,yy=800-nh;softShadow(xx,900,90,14,.3);ngoiSao(xx,yy,72,{m:'vang',look:[.9,-.5],smile:.2,open:.35,mood:.7,t:s.t,bep:nh<5?.5:0,seed:1});
  // cân nặng: chồng 20 mặt trời
  if(T2>0)for(let i=0;i<20;i++){const q=outBack(clamp((s.t-s.at('hai mươi')+.2-i*.045)/.3)),c=i%5,r=floor(i/5);if(q>0)at(180+c*92,470-r*92,0,q),ngoiSao(0,0,36,{m:'vang',hao:.25,seed:i,t:s.t,mat:1}),done()}
  path('M-60 1140V960Q160 880 420 900Q700 930 860 1010Q1200 1060 1980 1000V1140Z','#0a1a6e');path('M-60 960Q160 880 420 900Q700 930 860 1010L850 1024Q690 950 420 922Q160 904-60 986Z','#4a8fff');for(let i=0;i<7;i++)oval(60+i*120,990+20*(i%2),34+20*rand(i),9,'#081455')},

'keo-co'(s){bg('#3a0a5e','#8a1f86','#ff5f7a');nebula(['#ff4f9a','#5a1fd1','#ff9a5a'],{seed:13,a:.45});const cx=960,cy=545,ep=s.at('ép vào'),da=s.at('đẩy ra'),e1=clamp((s.t-ep+.25)/.35),e2=clamp((s.t-da+.25)/.4),thu=e1*(1-.72*e2)+.10*e1*sin(s.t*7),R=lerp(395,300,thu);
  rays(cx,cy,{c:'#ffd9f0',a:.08,n:16,sp:-.02});saoCat(cx,cy,R,{t:s.t});
  // tám bàn tay trọng lực
  const n=8;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,vao=outBack(clamp((s.t-.25-i*.07)/.5)),d=lerp(1300,R*1.12+lerp(120,4,e1)+(e1?10*sin(s.t*22+i*2):26*sin(s.t*2+i)),vao);banTay(cx+cos(a)*d,cy+sin(a)*d,1.05,a+PI,i%2?'#7b4dff':'#9a5cff')}
  // đội lửa đứng trên lõi đạp ra
  const m=6,r0=R*.25;dot(cx,cy,r0,'#fff0b0');for(let i=0;i<m;i++){const a=i/m*TAU+.26+.05*sin(s.t),p=e2,rr=r0+lerp(36,62,p)*R/395+4*sin(s.t*16+i);at(cx+cos(a)*rr,cy+sin(a)*rr,a+PI/2,R/395);lua(0,-14,1.18,{seed:i,t:s.t,mood:-1,open:p?.5+.3*sin(s.t*12+i):.15,smile:.2,lh:[-44,lerp(-60,-112,p)],rh:[44,lerp(-60,-112,p)],look:[0,-.6],lf:[-26,34],rf:[26,34]});done()}
  if(e2>0)for(let i=0;i<12;i++){const a=i/12*TAU+.13,q=frac(s.t*1.4+i*.31),d1=lerp(R*.52,R*.96,q);g.save();fade(e2*sin(q*PI));arrow(cx+cos(a)*d1,cy+sin(a)*d1,cx+cos(a)*(d1+54),cy+sin(a)*(d1+54),'#ffffff',12);g.restore()}
  shock(cx,cy,s.t-ep,{r:760,c:'#d9b8ff',w:30});shock(cx,cy,s.t-da,{r:700,c:'#fff0b0',w:34});tag(300,120,'TRỌNG LỰC',{p:s.on('Trọng lực',.4),size:56,b:'#5a2bd9'});tag(1620,120,'LÒ PHẢN ỨNG',{p:s.on('Lò phản ứng',.4),size:56,b:'#f0531f'})},

'bep'(s){// bếp trong lòng sao
  bg('#5e0f3a','#b3243f','#ff6a2f');for(let i=0;i<6;i++){g.beginPath();g.ellipse(960,1500,1500-i*110,1420-i*130,0,PI,TAU);fill(['#7d1440','#96193f','#b0233d','#cc3438','#e54a33','#ff6a2f'][i])}
  for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.12*(.5+rand(i*3)));g.save();fade(.6*sin(q*PI));dot(rand(i*7)*W,1080-q*900,5+8*rand(i),'#ffd84a');g.restore()}
  const nang2=s.at('món nặng'),H=s.at('Hi đrô'),SI=s.at('Tới xi líc'),het=s.on('hai tuần',.4,.1),nn=s.t<SI?1:lerp(1,.62,clamp((s.t-SI)/2));
  // lò lớn
  const lx=1010,ly=560;path2(()=>{g.moveTo(lx-330,930);g.lineTo(lx-330,470);g.arc(lx,470,330,PI,TAU);g.lineTo(lx+330,930)},'#3b1d5e');path2(()=>{g.moveTo(lx+120,930);g.lineTo(lx+120,165);g.arc(lx,470,330,-1.2,0);g.lineTo(lx+330,930)},'#2a1246');box(lx-60,20,120,140,'#4d2a78',10);box(lx-80,120,160,34,'#ffd23f',10);for(let i=0;i<9;i++){const a=PI+i/8*PI;dot(lx+cos(a)*296,470+sin(a)*296,11,'#ffd23f')}
  dot(lx,ly,232,'#ffd23f');dot(lx,ly,208,'#2a0a24');clip(()=>g.arc(lx,ly,200,0,TAU),()=>{bg('#ff5a1f','#ffb01f');for(let i=0;i<7;i++)flame(lx-180+i*60,ly+230,(1.5+.5*(i%2))*nn*(1+.08*sin(s.t*9+i)),{seed:i,t:s.t,c:s.t<SI?['#ff4b1f','#ffa526','#fff0a0']:['#8a2be0','#ff4f9a','#ffd0f0']});});ring(lx,ly,204,'#8f4a22',10);
  // băng chuyền đưa nguyên liệu từ trái, nặng dần: xanh nhạt → đỏ sẫm
  box(-50,770,lx-430+50+130,40,'#8a94b8',20);for(let i=0;i<8;i++){const x=40+i*90;dot(x,790,20,'#4a4370');const a=s.t*4;line(x,790,x+cos(a)*16,790+sin(a)*16,'#dfe6ff',5)}const mon=[['#8fe9ff',56],['#35d6a8',62],['#ffd23f',68],['#8a6cff',74],['#ff8a5c',80],['#c4283a',88]];for(let i=0;i<9;i++){const tt=s.t*.9+i*.72,q=tt%6.48,n2=floor(tt/6.48),idx=min(5,max(0,floor((s.t+.6-q/.9+.2)/1.25))),X=lerp(-120,lx-250,q/3.6);if(q<3.6){const[c,z]=mon[idx];at(X,770-z/2);box(-z/2-6,-z/2-6,z+12,z+12,dark(c,.35),16);box(-z/2,-z/2,z,z,c,12);box(-z/2+8,-z/2+8,z*.4,z*.18,'#ffffff99',6);eyes(0,-2,z*.12,{gap:2.8,look:[.8,0]});done()}}
  path('M560 700L760 640V820H560Z','#4d2a78');path('M560 700L760 640V672L560 730Z','#7a4db0');
  // hai anh lửa xúc
  box(-50,930,W+100,200,'#4a0f3a');box(-50,930,W+100,20,'#ff9a5a');const hoang=s.t>SI?1:0;for(let i=0;i<2;i++){const x=i?1510+(hoang?70*sin(s.t*7):0):650;lua(x,900,1.75,{seed:i*3,t:s.t,mood:hoang?1:0,look:[i?-.8:.8,-.1],smile:hoang?-.4:.8,open:hoang?.7:.15,lh:hoang?[-60,-100+14*sin(s.t*18)]:[-66,-44],rh:hoang?[60,-100+14*sin(s.t*18+2)]:[66,-44+20*sin(s.t*6)],m:i?['#ff4b1f','#ff9a26','#ffe48a']:['#ff2f5a','#ff7a3d','#ffd84a']})}
  // lịch: hiđrô rất dài, silic hai tuần
  const p1=bump(s.t,H-.1,H+.3,SI-.25,SI),p2=s.on('Tới xi líc',.4,.05),ve=(p,t1,t2,c,day)=>{if(p<=0)return;at(1610,410,.03,outBack(p));box(-226,-196,460,420,'#0b032255',20);box(-232,-206,464,420,'#fff8e8',20);box(-232,-206,464,96,c,20);box(-232,-140,464,30,c);for(const d of[-1,1])box(d*130-10,-236,20,60,'#4a4370',8);const qa=p>=1;text(0,-156,t1,56,{c:'#ffffff',qa});text(0,day?-20:-30,t2,day?120:96,{c:'#2a1246',w:900,qa});if(!day)text(0,70,'triệu năm',56,{c:'#c4283a',qa});done()};
  if(p1>0){for(let i=0;i<5;i++){const q=frac(s.t*1.7+i/5);at(1610+260*q+40*sin(i),330-190*sin(q*PI)*1.1+420*q*q,q*3+i,.55*p1*(1-q*.4));box(-90,-70,180,140,i%2?'#fff1d6':'#ffd9e0',12);box(-90,-70,180,34,'#3f7bff',12);done()}}ve(p1,'HIĐRÔ','10','#3f7bff');ve(p2,'SILIC','2 tuần','#c4283a',1);
  if(p2>.9)for(let i=0;i<14;i++){const x=1610-180+(i%7)*60,y=(i<7?510:570)+(i%7)*1.8,q=clamp((s.t-s.at('hai tuần')+.3-i*.05)/.16);box(x-23,y-23,46,46,'#ffe0c0',8);if(q>0){netPhan([[x-15,y-15],[x+15,y+15]],q,{c:'#c4283a',w:10});netPhan([[x+15,y-15],[x-15,y+15]],q*2-1,{c:'#c4283a',w:10})}}
  }
});

// ==== src/40-sinh.js
// CẢNH 23–31: sắt, lõi sụp, siêu tân tinh hụt, ép Trái Đất, chân trời sự kiện, thác nước
KZ.enter({sat:{type:'zoom',x:1010,y:560,len:.6},sup:{type:'flash',len:.4,c:'#cfe0ff'},'tien-nu':{type:'fade',len:.5,c:'#0b0630'},'don-nha':{type:'push',dir:'up',len:.55},'ep-mia':{type:'wipe',dir:'left',len:.55},'chay-thoat':{type:'zoom',x:1015,y:800,len:.7},'thac-nuoc':{type:'iris',x:700,y:520,len:.6}});
// khối sắt mặt lì. Gốc giữa khối, cạnh 320
function satKhoi(x,y,s,o={}){const {t=T,look=[0,0],mood=-.4,smile=-.1,open=0,rot=0,nong=0,shut=.35,dap=1}=o,a=mix('#8a9bb8','#ff7a3d',nong),b=mix('#5d6c8c','#d6402a',nong),c=mix('#c3d0e6','#ffc27a',nong);at(x,y,rot,s);path('M-160-110L-90-190H230L160-110Z',c);path('M160-110L230-190V100L160 180Z',b);box(-160,-110,320,290,a,14);box(-160,-110,320,26,c,12);box(-148,-70,18,220,c,9);for(const[u,v]of[[-128,-78],[128,-78],[-128,148],[128,148]]){dot(u,v,13,b);dot(u-3,v-3,6,c)}for(let i=0;i<5;i++)line(-60+i*40,150,-80+i*40,176,b,5);
  if(dap){g.save();g.translate(0,-8);text(0,128,'Fe',64,{c:b,w:900,qa:false});g.restore()}eyes(0,-6,34,{gap:3,look,mood,shut,bc:'#22304f'});mouth(0,56,56,{smile,open,c:'#22304f'});done()}
// thiên hà xoắn vẽ sẵn, dẹt theo k, xoay rot
function thienHa(x,y,R,k,rot,o={}){const {c=['#bfe0ff','#ffd9f0','#ffffff','#8fb8ff'],loi='#fff0c0',quay=0,a=1,key='tn',N=1200}=o;g.save();fade(a);glow(x,y,R*1.1,c[0],.28);g.translate(x,y);g.rotate(rot);g.scale(1,k);g.rotate(quay);g.drawImage(layer('th-'+key,N,N,()=>{g.scale(N/1200,N/1200);g.translate(600,600);for(let A=0;A<2;A++)for(let i=0;i<900;i++){const u=pow(rand(i+A*977),.7),th=A*PI+u*7.2+(rand(i*3+A)-.5)*(.35+.8*(1-u)),r=70+500*u+(rand(i*7+A)-.5)*70;g.save();fade(.35+.6*rand(i*5));dot(cos(th)*r,sin(th)*r,1.6+5.5*rand(i*11)*(1.1-u*.5),c[i%c.length]);g.restore()}for(let A=0;A<2;A++)for(let i=0;i<40;i++){const u=i/40,th=A*PI+u*7.2,r=70+500*u;glow(cos(th)*r,sin(th)*r,120-40*u,c[A?1:0],.16)}for(let i=0;i<26;i++){const u=.25+.7*rand(i+3),th=(i%2)*PI+u*7.2+.12,r=70+500*u;dot(cos(th)*r,sin(th)*r,5+6*rand(i),'#ff6fa8')}glow(0,0,260,loi,1);glow(0,0,120,'#ffffff',.9)}),-R,-R,2*R,2*R);g.restore()}
// kính thiên văn đài quan sát: vòm có khe, ống kính ló ra góc a
function daiKinh(x,y,s,a,o={}){const {c='#d7e0ff',n='#8b98d6',mo='#1b1450'}=o;at(x,y,0,s);box(-170,-30,340,190,n,8);box(60,-30,110,190,dark(n,.25),8);box(-190,-50,380,34,c,8);path2(()=>{g.moveTo(-165,-50);g.arc(0,-50,165,PI,TAU);g.closePath()},c);clip(()=>{g.moveTo(-165,-50);g.arc(0,-50,165,PI,TAU)},()=>{dot(70,-20,170,dark(c,.2));dot(-30,-70,140,c)});at(0,-60,a);box(20,-46,170,92,mo,8);box(20,-30,250,60,'#ffffff',10);box(20,4,250,26,'#b9c3ef',10);box(236,-40,46,80,'#ff5d73',8);done();box(-40,60,80,100,'#2c2766',8);for(const d of[-1,1])box(d*110-22,40,44,52,'#ffd978',6);done()}
KZ.film({
'sat'(s){const ds=s.at('Đốt sắt'),tat=s.on('Bếp tắt',.5,.1),lua1=clamp((s.t-ds+.3)/.5)*(1-tat),nh=.5+.5*sin(s.t*9),C=(a,b)=>mix(a,b,tat),z=s.on('không lời',.6,.2,inOut)*(1-tat);
  camera(960,lerp(540,520,z),lerp(1,1.17,z)+.03*s.p);bg(C('#1c3f6e','#0a1230'),C('#2c7a9e','#13204a'),C('#ff8a4a','#1d2a5c'));
  // trong lòng lò: vòm gạch, cửa lò, xích móc
  stamp('lo-gach',-60,-60,2040,1000,()=>{for(let r=0;r<11;r++)for(let i=-1;i<13;i++){const x=i*170+(r%2)*85,y=r*92;box(x+4,y+4,162,84,['#2f5f8e','#28527e','#366a9b','#2b5986'][floor(rand(i*7+r*3)*4)],10);box(x+4,y+4,162,16,'#ffffff18',10)}},1);dim(.62*tat,'#080c28');
  path2(()=>{g.rect(-300,-300,2600,1700);g.moveTo(1560,960);g.lineTo(1560,470);g.arc(960,470,600,0,PI,true);g.lineTo(360,960);g.closePath()},C('#16335c','#070d26'));g.save();g.beginPath();g.arc(960,470,600,PI,TAU);pen(C('#ff9a5a','#26345f'),14);g.restore();for(let i=0;i<13;i++){const a=PI+i/12*PI;at(960+cos(a)*640,470+sin(a)*640,a);box(-36,-66,72,132,i%2?C('#3f6fa3','#1a2650'):C('#356194','#162048'),8);done()}
  glow(960,820,700,'#ff8a3d',.55*lua1);box(-200,930,2400,300,C('#0f2547','#060a20'));for(let i=0;i<13;i++)box(360+i*95,905,60,44,C('#46618c','#1a2548'),8);box(330,890,1260,24,C('#6f8bb8','#243159'),10);
  // lửa đốt hết sức dưới đáy
  for(let i=0;i<9;i++){const h=(1.6+.8*nh*(i%2)+.5*rand(i))*max(.0,lua1);if(h>.02)flame(560+i*100,930,h,{seed:i,t:s.t,c:i%2?['#ff4b1f','#ffa526','#fff0a0']:['#ff2f5a','#ff8a3d','#ffe06a']})}
  const vao=outBack(clamp((s.t+.35)/.55)),y=lerp(180,700,vao),run=lua1*3*sin(s.t*50);satKhoi(960+run,y,1.22,{nong:.34*lua1,look:tat?[0,0]:lua1>.3?[.9*sin(s.t*1.3),-.1]:[0,.2],shut:tat>.5?.1:lua1>.3?.45:.3,mood:-.3,smile:-.12,open:bump(s.t,ds+1.2,ds+1.5,ds+2.2,ds+2.5)*.9});if(vao>=1)puff(960,900,s.t-.12,{r:330,c:'#b9cdea'});
  // đội lửa: quạt, thổi, rồi kiệt sức
  for(let i=0;i<2;i++){const X=i?1660:260,d=i?-1:1,met=tat;lua(X,930-6*nh*lua1,2.1*(1-.12*met),{seed:i*3,t:s.t,song:lerp(1,.32,met),mood:lua1>.5?-1:.8,look:[d*.8,-.2],smile:-.2,open:lua1*(.4+.4*nh),lh:[-66,i?-44+30*nh*lua1:-30],rh:[66,i?-30:-44+30*nh*lua1],m:i?['#ff4b1f','#ff9a26','#ffe48a']:['#ff2f5a','#ff7a3d','#ffd84a']});if(!met){at(X+d*138,930-104+40*nh,d*(.5-.7*nh));path('M-10 0Q-90-70-60-120Q0-150 60-120Q90-70 10 0Z','#ffe0a0');for(let k=-2;k<=2;k++)line(0,0,k*24,-124,'#d98a48',5);done()}}
  // đồng hồ lời lãi: kim chỉ số không
  const dh=s.on('không lời',.45,.15);if(dh>0){at(1390,300,.03*sin(s.t*3),outBack(dh));line(0,-400,0,-120,'#8fa6cc',10);dot(0,0,132,'#0b1a3a');dot(0,0,118,'#fff8e8');for(let i=0;i<9;i++){const a=PI*.8+i/8*PI*1.4;line(cos(a)*92,sin(a)*92,cos(a)*110,sin(a)*110,i?'#8a9bb8':'#c4283a',8)}const a=PI*.8+.06*abs(sin(s.t*8))*(1-tat);line(0,0,cos(a)*88,sin(a)*88,'#c4283a',12);dot(0,0,15,'#22304f');text(14,66,'LỜI: 0',36,{c:'#c4283a',w:900,qa:dh>=1&&tat<=0});done()}
  // tắt: khói
  if(tat>0){for(const[i,x]of[[0,470],[1,640],[2,1330],[3,1480]])smoke(x,930,{n:9,h:470,w:52,c:'#4a5a86',sp:.3,lean:30*(i%2?1:-1)});for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.3);dot(400+i*84,930-160*q,5*(1-q),'#ff7a3d')}}done();vignette(.3+.3*tat,'#050920')},

'sup'(s){const sp=s.at('sụp xuống'),no=s.at('Nó rơi'),k=clamp((s.t-sp+.2)/.55),v=smooth((s.t-no+.35)/.4),cx=960,cy=560,rung=(s.t<sp?3+5*s.on('Chưa đầy',.8):16*(1-smooth((s.t-sp-.3)/.5)))*sin(s.t*50);
  if(v<1){camera(cx,cy,1+.25*seg(s.t,0,sp)+2.2*inCubic((s.t-no+.8)/.8));at(rung,rung*.6);bg('#1a0a5e','#4b1fa8','#a63bd1');nebula(['#6a4bff','#ff4fb0','#2a7bff'],{seed:21,a:.5});stars({n:150,seed:17});
    // ánh sáng bị hút về theo các lớp
    for(let i=0;i<40;i++){const a=rand(i)*TAU,q=frac(rand(i*3)+s.t*(k>0?2.2:.4)),d=lerp(1250,240,q);g.save();fade(.6*q);line(cx+cos(a)*d,cy+sin(a)*d,cx+cos(a)*(d+(k>0?170:50)),cy+sin(a)*(d+(k>0?170:50)),'#d9b8ff',5);g.restore()}
    // vỏ ngoài còn ngơ ngác, lõi rơi trước
    const R=430;glow(cx,cy,R*1.6,'#38a0ff',.55);const n=26,p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+s.t*.05,q=R*(i%2?1.1:1)*(1-.05*k);p.push([cx+cos(a)*q,cy+sin(a)*q])}smoothPts(p);fill('#1b3fd0');
    LOP.forEach(([c,w],i)=>{const st=(5-i)*.05,q=inCubic((s.t-sp+.15-st)/.32),r=R*w*(i===0?1-.04*k:lerp(1,[1,.72,.48,.28,.13,.05][i],q));dot(cx,cy,r+5,'#0d0a3f');dot(cx,cy,r,k>0&&i>0?mix(c,'#ffffff',.25*bump(s.t,sp,sp+.15,sp+.4,sp+.8)):c);ring(cx,cy,r*.97,lite(c,.4),R*.016,PI*.9,PI*1.8);for(let j=0;j<9;j++){const a=j/9*TAU+i+s.t*.1*(i%2?-1:1);if(r>40)ring(cx,cy,r*.9,dark(c,.2),R*.018,a,a+.3)}});
    if(k<=0){at(cx,cy);satKhoi(0,4,.42,{look:[0,.3],mood:.8,smile:-.4,shut:.05,dap:0});done();}
    // tay trọng lực ấn
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,d=R*1.1*(1-.05*k)+8*sin(s.t*22+i)+(k>0?-18:0);banTay(cx+cos(a)*d,cy+sin(a)*d,1.02,a+PI,i%2?'#7b4dff':'#9a5cff')}
    if(k>0){glow(cx,cy,300*bump(s.t,sp,sp+.2,sp+.5,sp+1),'#ffffff',.9);shock(cx,cy,s.t-sp-.15,{r:900,c:'#ffffff',w:50})}
    done();done()}
  // lao theo vào giếng: khối sắt rơi cùng mảnh vỡ
  if(v>0){g.save();g.beginPath();g.arc(960,540,1150*v,0,TAU);g.clip();const u=s.t-no;bg('#0a0a4a');const ox=60*sin(u*1.7),oy=40*cos(u*1.3);for(let i=15;i>=0;i--){const q=frac(i/16+u*.95),z=pow(q,2.6),r=30+1500*z,c=['#2b1a9e','#5a2bd9','#1f6fe0','#28b8ff'][((i-floor(i/16+u*.95))%4+8)%4];g.save();at(960+ox*(1-z),540+oy*(1-z),i*.3+u*.25);const m=14;g.beginPath();for(let j=0;j<m;j++){const a=j/m*TAU,rr=r*(.94+.12*rand(i*5+j));j?g.lineTo(cos(a)*rr,sin(a)*rr):g.moveTo(cos(a)*rr,sin(a)*rr)}g.closePath();fade(clamp(q*5));pen(c,16+150*z);done();g.restore()}
    glow(960+ox,540+oy,240,'#fff3c0',1);for(let i=0;i<46;i++){const a=rand(i)*TAU,q=frac(rand(i*3)+u*(1.1+rand(i*7))),d=1200*pow(1-q,1.6)+30;line(960+cos(a)*d,540+sin(a)*d,960+cos(a)*d*1.22,540+sin(a)*d*1.22,i%3?'#d6f3ff':'#ffd84a',2+7*(1-q))}
    for(let i=0;i<11;i++){const q=frac(rand(i*3+2)+u*.75),a=rand(i+4)*TAU,d=1050*pow(1-q,1.4)+60;rock(960+cos(a)*d,540+sin(a)*d,14+95*pow(1-q,1.4),{seed:i,rot:u*4+i,c:i%2?'#5a4bb0':'#8a5cd6'})}
    const rr=8*sin(s.t*47);satKhoi(980+rr+50*sin(u*2.1),560+30*sin(u*2.9),1.22,{rot:.22*sin(u*2.6),look:[0,-.7],mood:1,smile:-.4,open:.9+.2*sin(s.t*23),shut:0,dap:0});for(const d of[-1,1])for(let i=0;i<3;i++)curve(980+rr+d*(215+i*34),720-i*40,980+d*(235+i*40),500-i*50,980+d*(205+i*30),260-i*30,'#ffffffaa',9);
    // đồng hồ tốc độ
    const q=s.on('một phần tư',.7,.1),sf=clamp((s.t-no)/1.6);at(330,790,-.05);dot(0,0,226,'#0b0838');ring(0,0,206,'#5a4bd9',22,PI*.8,PI*2.2);ring(0,0,206,'#ff4f6d',22,PI*.8,PI*(.8+1.4*(.25+.7*smooth(sf))));const a=PI*(.8+1.4*(.25+.7*smooth(sf)))+.03*sin(s.t*40);line(0,0,cos(a)*170,sin(a)*170,'#ffffff',12);dot(0,0,20,'#ffd84a');done();if(q>0){tag(1480,900,'1/4 TỐC ĐỘ ÁNH SÁNG',{p:q,size:58,b:'#c4183f'})}g.restore()}},

'no-tung'(s){const c2=s.on('Nhưng có khi',.5,.3,inOut),t=s.t-.02,no=s.at('nổ tung');
  if(c2<1){const cx=960,cy=540,e=s.t-no+.25,z=e>0?1-.25*exp(-e*3):1;camera(cx+10*sin(s.t*60)*exp(-max(0,e)*2.5)*(e>0),cy,z);bg('#3a0a6e','#c42a8f','#ff8a4a');nebula(['#ff4fb0','#ffb03a','#6a4bff'],{seed:31,a:.55});stars({n:120,seed:23});
    if(e<0){const q=clamp((s.t+.2)/(no-.05)),R=430*(1+.04*sin(s.t*36))+40*inCubic(q);glow(cx,cy,R*1.9,'#fff3c0',.3+.6*q);saoCat(cx,cy,R,{t:s.t*3});dot(cx,cy,60+150*q,'#ffffff');for(let i=0;i<9;i++){const a=i/9*TAU+.3;netPhan([[cx+cos(a)*90,cy+sin(a)*90],[cx+cos(a+.1)*R*.5,cy+sin(a+.1)*R*.5],[cx+cos(a-.06)*R*.98,cy+sin(a-.06)*R*.98]],q*1.2,{c:'#ffffff',w:14})}}
    else{rays(cx,cy,{c:'#fff3c0',a:.4*exp(-e*.6),n:20,sp:.05});for(let L=0;L<6;L++){const r=(150+L*150)*outCubic(e/1.5)+e*(60+40*L),n=20,pt=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+L*.3+e*.05,q=r*(1+(i%2?.16:-.05)+.12*(rand(i+L*31)-.5));pt.push([cx+cos(a)*q,cy+sin(a)*q])}g.save();fade(clamp(1.1-e*.12));smoothPts(pt);pen(['#fff8d0','#ffd84a','#ff8a2f','#ff4f7a','#b03bd9','#38a0ff'][L],(110-10*L)*(1-.25*clamp(e/3)));g.restore()}
      for(let i=0;i<70;i++){const a=rand(i)*TAU,d=(300+1300*rand(i*3))*outCubic(e/(1+.8*rand(i*5)))+e*60,r=(10+34*rand(i*7));at(cx+cos(a)*d,cy+sin(a)*d,a);oval(0,0,r*2.4,r*.8,['#fff3c0','#ff9a2a','#ff5d8a','#8fd4ff'][i%4]);done()}
      glow(cx,cy,560*exp(-e*1.2)+260,'#ffffff',1);dot(cx,cy,58,'#ffffff');for(let i=0;i<3;i++)shock(cx,cy,e-i*.22,{r:1500,c:['#ffffff','#ffe88f','#ff9fd0'][i],w:70,dur:1.3});dim(clamp(1-e*6),'#ffffff')}done()}
  if(c2>0){g.save();g.beginPath();g.rect(0,H*(1-c2),W,H*c2);g.clip();at(0,H*(1-c2)*.5);const xi=s.at('không nổ'),pf=s.at('sân khấu'),day=clamp((s.t-pf)/(xi-pf));bg('#12083f','#3a1a78','#7a2f8f');stars({n:110,seed:5});moon(1650,170,64);city(760,{c:'#2a1766',win:'#ffc96a',h:300,seed:8,lit:.35});
    // sân khấu
    box(260,250,1400,620,'#5a1246');for(let i=0;i<22;i++)box(260+i*64,250,34,620,i%2?'#8a1d52':'#741747');for(const d of[-1,1])for(let i=0;i<6;i++)path2(()=>{const x=960+d*(700-i*46);g.moveTo(x,230);g.quadraticCurveTo(x-d*20,560,x+d*(60-i*18),870);g.lineTo(x-d*40,870);g.quadraticCurveTo(x-d*50,560,x-d*46,230)},i%2?'#ff3f5e':'#d6284f');for(let i=0;i<11;i++)path2(()=>{g.arc(260+70+i*127,240,70,0,PI)},i%2?'#ff4f6d':'#ffb03a');box(230,170,1460,76,'#ffb03a',14);for(let i=0;i<24;i++)dot(262+i*61,208,12,(i+floor(s.t*5))%2?'#fff8d0':'#c4672a');
    box(180,850,1560,60,'#c9702f');box(180,850,1560,16,'#ffb061');box(200,910,1520,240,'#5e2a5a');
    for(const d of[-1,1]){at(960+d*560,240);poly([[-30,0],[30,0],[-d*260+150,640],[-d*260-150,640]],vgrad(0,640,'#fff3c055','#fff3c008'));done()}
    // quả pháo hoa: ngòi cháy, rồi xì
    const qy=816,xit=clamp((s.t-xi+.05)/.7),xq=xit>0?.25*sin(s.t*30)*(1-xit)+.75*smooth(xit*1.3-.3):.03*sin(s.t*20)*day,phinh=1+.08*sin(s.t*26)*(day>.7&&xit<=0)-.18*xit;at(960,qy,xq,2.1*(2-phinh),2.1*phinh);line(0,0,0,40,'#7a3b1c',10);box(-62,-190,124,200,'#ff4f6d',16);for(let i=0;i<4;i++)path2(()=>{g.moveTo(-62,-170+i*52);g.lineTo(62,-196+i*52);g.lineTo(62,-172+i*52);g.lineTo(-62,-146+i*52)},'#ffe88f');box(30,-190,32,200,'#00000022',16);path2(()=>{g.moveTo(-82,-186);g.lineTo(0,-280);g.lineTo(82,-186);g.closePath()},'#3f7bff');eyes(0,-100,20,{gap:2.7,mood:xit>.2?.9:-.6,look:xit>0?[0,.6]:[-.6,.4],shut:xit>.6?.4:0});mouth(0,-52,34,{smile:xit>0?-.5:.8,open:day>.6&&xit<=0?.5:0});
      const ng=[[60,0],[110,30],[170,10],[220,34]],pd=diemNet(ng,1-day);netPhan(ng,1-day,{c:'#fff1d6',w:7});if(xit<=0){spark(pd[0],pd[1],26+8*sin(s.t*40),'#ffe88f',s.t*9);glow(pd[0],pd[1],60,'#ff9a2a',.8)}done();
    if(xit>0){for(let i=0;i<4;i++)puff(960+60*(i-1.5),330,s.t-xi-i*.18,{r:170,c:i%2?'#c9b8e6':'#e6d9f5',seed:i,rise:130});for(let i=0;i<5;i++){const q=clamp((s.t-xi-.1-i*.06)/1),x=960+(i-2)*66*q;if(q<1&&q>0)dot(x,330+400*q*q-90*q,9,'#ffd84a')}}
    // khán giả nhìn từ sau lưng
    for(let r=0;r<2;r++)for(let i=0;i<(r?9:11);i++){const x=(r?i*240+20:i*186+40),y=1010+r*110-8*abs(sin(s.t*(xit>0?1:5)+i*1.7)),f=FOLK[(i*3+r)%5],sc=r?1.2:.95;at(x,y,xit>.4?.12*(i%2?1:-1):0,sc);box(-74,60,148,160,f.top,50);oval(0,0,62,66,f.hair);dot(0,-62,i%2?22:0,f.hair);for(const d of[-1,1])dot(d*62,8,14,f.skin);if(xit<=0&&i%2===0&&r)for(const d of[-1,1]){limb(d*60,90,d*100,-70+16*sin(s.t*9+i),90,90,d*.4,f.top,26);dot(d*100,-74+16*sin(s.t*9+i),17,f.skin)}done()}
    done();g.restore()}},

'tien-nu'(s){const sang=s.at('sáng lên'),lim=s.at('lịm đi'),n2=s.at('Tới năm'),z=inOut((s.t-1.55)/1),gx=1180,gy=330,b=clamp((s.t-sang+.3)/.6)*(1-smooth((s.t-lim+.2)/2.6)),nam=s.t<lim?2014:min(2023,2014+floor(9*clamp((s.t-lim+.1)/(n2-lim+1.7))));
  const K=1+4.2*z,CX=lerp(960,gx+150,z),CY=lerp(540,gy+22,z);
  if(z<1){camera(CX,CY,K);bg('#070a3a','#1b2a8a','#3f5fd0');nebula(['#2a49d9','#7a3bff','#1f9ad6'],{seed:41,a:.4});stars({n:190,seed:31});thienHa(gx,gy,520,.36,-.38,{quay:s.t*.02});
    peaks(900,'#162a7a',{n:6,h:260,snow:'#8fb0ff',seed:5});hills(880,'#122062',{seed:3,amp:40});hills(960,'#0c1548',{seed:6,amp:30});for(let i=0;i<9;i++)tree(80+i*70+(i>4?1000:0),960+20*(i%3),.7+.3*rand(i),{c:'#1c4a7a',tr:'#152050',kind:'pine',seed:i});
    daiKinh(520,840,1.45,-.72);folk(3,870,1000,1.35,{look:[.5,-.8],lh:[-54,-6],rh:[74,-150],open:.3,c:{top:'#ff8a3d'}});line(520+280,840-330,gx-120,gy+80,'#ffffff18',26);done()}
  // trong ống kính: ngôi sao ấy
  if(z>.45){g.save();fade((z-.45)/.45);bg('#0b0f4f','#2a2f9e','#6a4fd0');thienHa(960,540,1500,.62,-.38,{quay:.3+s.t*.03,a:.42,key:'to',N:2600});stars({n:160,seed:33});for(let i=0;i<34;i++){const a=rand(i+2)*TAU,d=430+620*rand(i*3);spark(960+cos(a)*d*1.2,540+sin(a)*d*.8,8+16*rand(i*7),['#ffffff','#ffe9b8','#9fd4ff'][i%3])}
    const X=960,Y=500,R=lerp(150,250,b)*lerp(.72,1,smooth((s.t-lim+3)/1)),toi=smooth((s.t-lim)/2.6);if(b>.05)rays(X,Y,{c:'#fff3c0',a:.35*b,n:16,sp:.04});glow(X,Y,R*2.6,'#ffb03a',.7*b);
    g.setLineDash([26,20]);ring(X,Y,262,alpha('#ffffff',.6*toi),6);g.setLineDash([]);
    g.save();fade(1-toi*.93);ngoiSao(X,Y,R*(1-.3*toi),{m:'cam',look:[0,toi>.2?.5:-.2],mood:toi>.1?.9:0,smile:toi>.1?-.2:1,open:b>.6&&toi<.1?.7:0,shut:toi>.45?1:undefined,t:s.t,hao:1-toi,seed:4});g.restore();
    // vòng ngắm
    for(let i=0;i<4;i++){const a=i*PI/2+.785;ring(X,Y,330,'#8fe9ff',8,a-.32,a+.32)}line(X-420,Y,X-300,Y,'#8fe9ff',6);line(X+300,Y,X+420,Y,'#8fe9ff',6);
    // cột độ sáng tụt
    const cot=clamp(lerp(.45,1,b)*(1-toi)+.004),cy0=850;box(1500,cy0-600,110,620,'#0b0838',22);const h=590*cot;box(1510,cy0+10-h,90,h,vgrad(cy0-590,cy0,'#fff6b8','#ff8a1c'),16);for(let i=0;i<7;i++)line(1500,cy0-590+i*98,1474,cy0-590+i*98,'#ffffff88',5);ngoiSao(1555,cy0-660,44,{m:'vang',hao:.4,mat:0,t:s.t});
    // lịch năm
    at(370,470,-.04);box(-190,-150,392,320,'#07062a66',24);box(-200,-164,400,320,'#fff8e8',24);box(-200,-164,400,86,'#ff4f6d',24);box(-200,-110,400,34,'#ff4f6d');for(const d of[-1,1])box(d*110-11,-192,22,60,'#4a4370',9);const fl=s.t>lim?frac(9*clamp((s.t-lim+.1)/(n2-lim+1.7))):0;text(0,40,String(nam),150,{c:'#2a1246',w:900,qa:nam===2014||nam===2023});if(nam<2023&&s.t>lim&&fl<.4){g.save();fade(.8);g.scale(1,1-fl*2.5);box(-200,-76,400,232,'#ffe9d0',12);g.restore()}done();
    // mười nghìn bóng đèn, tắt dần chỉ còn một
    const den=s.on('ánh sáng nhìn thấy',.5,.1);if(den>0){const q=clamp((s.t-s.at('giảm hơn')+.1)/1.1),L=640,ve2=(k,c)=>stamp('den-'+k,-L/2,-L/2,L,L,()=>{for(let i=0;i<100;i++)for(let j=0;j<100;j++)dot(3.2+i*6.4,3.2+j*6.4,2.5,c)});at(960,470,0,lerp(.6,1,outBack(den)));fade(den);box(-L/2-26,-L/2-26,L+52,L+52,'#07062a',26);box(-L/2-26,-L/2-26,L+52,L+52,'#8fe9ff22',26);ve2('tat','#26285f');if(q<1){glow(0,0,480,'#ffd84a',.35*(1-q));clip(()=>{g.rect(-L/2,-L/2,L*(1-q),L)},()=>ve2('sang','#ffe88f'))}if(q>.05){dot(-L/2+6.4*41+3.2,-L/2+6.4*55+3.2,5,'#fff3a0');glow(-L/2+6.4*41+3.2,-L/2+6.4*55+3.2,46+10*sin(s.t*5),'#ffd84a',.9);const v=s.t-s.at('giảm hơn')-1;if(v>0)ring(-L/2+6.4*41+3.2,-L/2+6.4*55+3.2,60+20*(1-outBack(v*2)),'#ff4f6d',8)}done()}
    tag(960,930,'TỐI ĐI HƠN 10.000 LẦN',{p:s.on('giảm hơn',.45,.1),size:60,b:'#1b0b3a'});g.restore()}},

'don-nha'(s){const sup=s.at('sụp thành'),tat=s.at('tắt đèn'),bui=s.at('Vài người'),toi=s.t>tat,u=clamp((s.t-tat-.05)/2.2),c2=s.on('Vài người',.7,.3,inOut);camera(lerp(900,1010,c2),lerp(540,560,c2),lerp(1.04,1.2,c2));
  bg('#170a4a','#41208a','#b5488f');stars({n:120,seed:13});thienHa(1500,150,330,.34,-.4,{a:.6,quay:s.t*.02});clouds(4,{c:'#7a3fa8',y0:160,y1:320,a:.55});city(720,{c:'#2c1768',win:'#ffb86a',h:260,seed:14,lit:.3});
  // dãy nhà ống của các ngôi sao
  const nha=(x,w,h,c,i,den)=>{box(x,860-h,w,h,c);box(x+w*.8,860-h,w*.2,h,dark(c,.22));box(x-10,860-h-26,w+20,34,lite(c,.25),8);const n=floor(h/170);for(let r=0;r<n;r++){const y=860-h+50+r*165;box(x+36,y,w-72,92,'#1b0f45',10);box(x+42,y+6,w-84,80,den?'#ffd978':'#150b3a',8);if(den){if(r===0||i%2)ngoiSao(x+w/2+14*sin(s.t+i*2+r),y+64,34,{m:['vang','lam','cam'][(i+r)%3],hao:0,seed:i,t:s.t})}line(x+w/2,y+6,x+w/2,y+86,'#1b0f45',5);box(x+26,y+92,w-52,12,lite(c,.35),4)}};
  const D=[[-120,'#e0567a',560],[110,'#3f8fd6',430],[340,'#ff9a4a',600],[1130,'#2ec4a6',470],[1360,'#8a5cf0',620],[1590,'#ff6f6f',450],[1820,'#3f8fd6',560]];D.forEach(([x,c,h],i)=>nha(x,220,h,c,i,1));
  // căn nhà ở giữa
  const dn=!toi,cs=[s.t<1.5,s.t<2.5],mai=s.t<3.3;box(590,240,500,620,'#ffcf5a');box(980,240,110,620,'#e0a02f');path2(()=>{g.moveTo(560,250);g.lineTo(840,90);g.lineTo(1120,250);g.closePath()},'#d6284f');path2(()=>{g.moveTo(840,90);g.lineTo(1120,250);g.lineTo(960,250);g.closePath()},'#a81c40');dot(840,185,30,mai?'#fff3c0':'#2a1246');for(const d of[-1,1]){box(840+d*145-75,310,150,160,'#7a3b1c',10);box(840+d*145-64,321,128,138,cs[d<0?0:1]?'#fff0a8':'#150b3a',6);line(840+d*145,321,840+d*145,459,'#7a3b1c',8);if(cs[d<0?0:1])glow(840+d*145,390,170,'#ffe88f',.45);puff(840+d*145,400,s.t-(d<0?1.5:2.5),{r:90,c:'#ffe88f',dur:.4})}
  box(740,560,200,300,'#7a3b1c',10);box(752,572,176,288,dn?'#fff0a8':'#0d0724',6);
  // hố đen còn lại trong khung cửa
  if(s.t>sup-.2){const q=outBack(clamp((s.t-tat-.3)/.5));if(q>0){glow(840,716,150*q,'#ff8a1c',.4);hoDen(840,716,66*q,{dia:0,vien:1.2})}}
  box(-300,860,2600,400,'#3a1c6e');box(-300,860,2600,20,'#8a5ac4');box(-300,960,2600,14,'#2a1256');for(let i=0;i<13;i++)box(-160+i*190,1020,100,12,'#8a5ac4',6);
  // cột điện và dây
  line(500,1000,500,140,'#231050',18);line(440,190,560,190,'#231050',12);for(let i=0;i<3;i++){curve(450+i*50,190,900,300+i*18,1500,150+i*20,'#231050',4);curve(450+i*50,190,200,290+i*18,-120,170+i*20,'#231050',4)}
  // chủ nhà: đứng ở cửa, tắt đèn, xách va li rón rén đi về phải
  if(s.t<tat+2.7){const ra=clamp((s.t-tat+.6)/.5),x=lerp(840,1000,smooth(ra))+(u>0?620*u:0),y=lerp(752,800,smooth(ra))-22*abs(sin(u*22)),R=lerp(76,112,ra);const kx=x+R*1.45,ky=y+58;for(const d of[-1,1])limb(x+d*36,y+R*.8,x+d*40+(u>0?34*sin(u*22+(d>0?PI:0)):0),930-(u>0?max(0,cos(u*22+(d>0?PI:0)))*20:0),46,46,-d*.4,'#d6402a',15);ngoiSao(x,y,R,{m:'cam',look:u>0?[sin(s.t*5)>0?.9:-.9,.1]:[.5,.2],mood:.3,smile:.2,shut:s.t<sup?undefined:0,t:s.t,hao:toi?.25:.8,seed:4,my:r=>mu(r)});limb(x+R*.86,y+18,kx,ky,44,44,-1,'#ff9a3d',15);if(ra>.2){box(kx-56,ky+6,112,86,'#3f7bff',12);box(kx-56,ky+38,112,12,'#1f4fb8');box(kx-20,ky-10,40,22,'#ffd23f',8)}limb(x-R*.86,y+18,x-R*.95,y-60,44,44,1,'#ff9a3d',15);if(u>0){line(x-R*.95,y-70,x-R*.95,y-110,'#ffffff',7);dot(x-R*.95,y-60,12,'#fff')}}
  if(toi){for(let i=0;i<3;i++)puff(840,600,s.t-tat,{r:150,c:'#ffe88f',dur:.5,seed:i})}
  // hai nhà khoa học: người cầm chổi quét mây bụi, người soi kính
  if(c2>0){const x1=lerp(-200,520,c2),q=sin(s.t*7),che=s.on('bụi che',.8,.5);for(let i=0;i<9;i++){const a=i/9*TAU;g.save();fade(che*.93);dot(840+cos(a)*(150+20*sin(s.t+i))-30*q,690+sin(a)*120,92+16*sin(s.t*2+i),i%2?'#b98ad6':'#9a6cc4');g.restore()}if(che>0){g.save();fade(che*.93);dot(840-20*q,690,150,'#a87acc');g.restore();for(let i=0;i<10;i++){const k=frac(s.t*.9+i/10);g.save();fade(che*(1-k));dot(720-330*k*(rand(i)+.4),800-260*k*rand(i*3),12+20*k,'#d9b8ec');g.restore()}}
    folk(0,x1,985,1.75,{look:[.8,-.1],mood:-.6,smile:-.1,rh:[78,-60+16*q],lh:[34,-34+10*q],c:{top:'#f4f1ff'},hold(){at(0,0,1.15+.3*q);line(0,90,0,-96,'#d98a48',10);path('M-34-96H34L52-180H-52Z','#ffd23f');for(let i=-3;i<=3;i++)line(i*9,-98,i*14,-178,'#c98a1c',4);done()}});
    folk(1,lerp(2300,1240,c2),985,1.75,{dir:-1,look:[.8,-.1],mood:-.4,smile:.1,open:talk(s.t)*.5,rh:[84,-150],c:{top:'#f4f1ff'},hold(){at(16,-26);line(0,30,-14,74,'#7a3b1c',11);dot(0,0,38,'#bfefff99');ring(0,0,38,'#ffd23f',9);done()}})}
  done();vignette(.3,'#0d0530')},

'ep-mia'(s){const ep=s.at('Ép cả'),vb=s.at('viên bi'),hd=s.at('thành hố đen'),k=clamp((s.t-ep+.1)/2.6),ra=clamp((s.t-ep-2.3)/.55),z=smooth((s.t-ep-2.6)/.7);
  camera(lerp(960,1015,z),lerp(540,745,z),lerp(1,2.05,z));bg('#3fc4f0','#b5f0ff','#fff3c4');glow(300,120,360,'#fff3c0',.9);clouds(5,{y0:60,y1:220,a:.9});city(700,{c:'#7ccbe6',win:'#e6fbff',h:330,seed:21,lit:.5});
  for(let i=0;i<4;i++){box(-60+i*560,330,430,560,['#ffb866','#ff8a7a','#8fd6a0','#ffcf5a'][i],6);box(-60+i*560,330,430,34,'#ffffff66');for(let j=0;j<2;j++){box(-10+i*560+j*180,420,130,170,'#2f7fae',8);box(0+i*560+j*180,430,110,150,'#8fe6ff',6)}}tree(1780,890,1.7,{c:'#2fbf71',seed:3});tree(60,900,1.9,{c:'#25ab64',seed:6});
  box(-200,870,2400,400,'#e8b98a');box(-200,870,2400,22,'#ffe0b8');for(let i=0;i<14;i++)line(i*190-120,892,i*230-400,1180,'#cf9a68',5);
  // dù che và xe nước mía
  line(960,170,960,640,'#8a94b8',18);for(let i=-3;i<3;i++)path2(()=>{g.moveTo(960,60);g.quadraticCurveTo(960+i*150-10,100,960+i*180,250);g.quadraticCurveTo(960+i*180+90,290,960+(i+1)*180,250);g.quadraticCurveTo(960+(i+1)*150+10,100,960,60)},i%2?'#ffffff':'#ff4f5e');dot(960,58,16,'#ffd23f');
  box(560,640,800,250,'#2f9e6a',18);box(560,640,800,34,'#6fe0a0',14);box(560,850,800,40,'#1c7048',10);for(let i=0;i<5;i++)line(620+i*170,690,620+i*170,840,'#1c7048',8);for(const x of[660,1260]){dot(x,900,72,'#1c1338');dot(x,900,50,'#c9d2ea');for(let i=0;i<8;i++){const a=i/8*TAU;line(x,900,x+cos(a)*48,900+sin(a)*48,'#7a86a8',6)}dot(x,900,13,'#ff5d73')}
  // bó mía
  for(let i=0;i<7;i++){at(640+i*17,640,-.12+i*.04);box(-10,-330,20,340,i%2?'#7bc04a':'#9ad65a',6);for(let j=0;j<5;j++)box(-12,-300+j*66,24,8,'#4f8a2a',3);path(`M0-330Q-40-400-70-380M0-330Q30-420 70-400`,'#3fa04a',9);done()}
  // Trái Đất bị cuốn vào khe hai trục
  const q=s.t*2.4*(s.t>ep-.2?1.6:.5),tx=1010,Y1=330,Y2=560,tdv=1-clamp(k*1.35),rung=k>0&&k<1?6*sin(s.t*52):0;
  const tdY=lerp(320,455,smooth(k*1.3));if(k<.98){const r=165,sx=lerp(1,.2,inCubic(clamp(k*1.25)));clip(()=>g.rect(-300,-400,2600,845),()=>{at(tx+rung,tdY-20,0,lerp(1,.42,smooth(k*1.2)),lerp(1,1.25,smooth(k*1.2)));traiDat(0,k<=0?-30+10*sin(s.t*3):-40*(1-k)+200*inCubic(k),r,{mood:k>0?1:.6,look:[0,.9],smile:-.4,open:k>0?.8:.15,shut:0,spin:.2});done()})}
  // khung máy + hai trục quay
  box(790,420,440,240,'#8a94b8',18);box(790,420,440,26,'#dfe6ff',14);box(812,452,396,186,'#3a4468',12);for(const[x,d]of[[915,1],[1105,-1]]){dot(x,540,92,'#5b6a94');dot(x,540,82,'#c9d2ea');for(let i=0;i<14;i++){const a=i/14*TAU+q*d;line(x+cos(a)*52,540+sin(a)*52,x+cos(a)*80,540+sin(a)*80,'#7a86a8',9)}dot(x,540,42,'#ffd23f');dot(x,540,16,'#8a4a1c')}
  if(k>.15&&k<1)for(let i=0;i<16;i++){const f=frac(rand(i)+s.t*2),a=-PI/2+(rand(i*3)-.5)*2.6;dot(tx+cos(a)*230*f,470+sin(a)*170*f+160*f*f,11*(1-f)+3,i%3?'#5fb8ff':'#6fd87a')}
  box(975,636,80,46,'#8a94b8',8);poly([[985,682],[1045,682],[1030,712],[1000,712]],'#5b6a94');
  // tay quay lớn do Cục Tẩy quay
  const wa=q*1.1,wx=1330,wy=540;line(1210,540,wx,wy,'#5b6a94',26);ring(wx,wy,128,'#ff4f5e',22);for(let i=0;i<3;i++)line(wx+cos(wa+i*2.09)*126,wy+sin(wa+i*2.09)*126,wx-cos(wa+i*2.09)*20,wy-sin(wa+i*2.09)*20,'#ff8a7a',14);const hx=wx+cos(wa)*126,hy=wy+sin(wa)*126;const TX=1560,TY=690;box(1440,790,250,100,'#d98a48',10);box(1440,790,250,20,'#ffb061',8);dot(hx,hy,18,'#ffd23f');tay(TX,TY,1.25,{dir:-1,look:[.7,-.2],mood:k>0&&k<1?-1:-.2,smile:.8,open:k>0&&k<1?.4:0,lh:[-140,20],rh:(()=>{const p=rieng(TX,TY,1.25,-1,hx,hy);const d=hypot(p[0]-108,p[1]-4),m=min(1,90/d);return[108+(p[0]-108)*m,4+(p[1]-4)*m]})(),san:0,hat(){path2(()=>{g.moveTo(-130,-66);g.lineTo(0,-150);g.lineTo(130,-66);g.closePath()},'#ffe6a6');path2(()=>{g.moveTo(0,-150);g.lineTo(130,-66);g.lineTo(30,-66);g.closePath()},'#e8b95c')}});
  // ly hứng: viên bi đen rơi xuống
  const gx=1015,gy=830;path2(()=>{g.moveTo(gx-62,gy-96);g.lineTo(gx+62,gy-96);g.lineTo(gx+50,gy+34);g.lineTo(gx-50,gy+34)},'#e6fbff66');if(ra>0){const by=lerp(700,gy+10,ra<1?inCubic(ra):1)-(ra>=1?34*abs(sin((s.t-ep-2.85)*9))*exp(-(s.t-ep-2.85)*3):0),nb=s.on('thành hố đen',.4,.2);glow(gx,by,70+40*nb,'#ff9a2a',.35+.4*nb);saoCong(gx,by,26,{n:0});hoDen(gx,by,21,{dia:0,vien:1.4});for(let i=0;i<3;i++){const f=frac(s.t*.8+i/3);if(nb>0){g.save();fade(nb*(1-f));ring(gx,by,24+60*f,'#ffd84a',4);g.restore()}}}
  path2(()=>{g.moveTo(gx-62,gy-96);g.lineTo(gx-50,gy+34);g.lineTo(gx+50,gy+34);g.lineTo(gx+62,gy-96)},'#ffffffcc',7);line(gx-44,gy-76,gx-38,gy+4,'#ffffffaa',7);box(gx-110,gy+38,220,14,'#ffd23f',6);
  const nh=s.on('chín mi li mét',.4,-.1);if(nh>0&&z>.6){callout(gx+215,gy-70,gx+18,gy+4,'9 mm',{p:nh*z,size:40,b:'#c4243f'})}
  done()},

'chay-thoat'(s){const u1=s.at('muốn thoát'),u2=s.at('Tới một cỡ'),u3=s.at('Mà nhanh hơn'),k1=s.on('càng bị ép nhỏ',.8,.1,inOut),k2=s.on('Tới một cỡ',.6,.15,inOut),R=lerp(lerp(330,190,k1),84,k2),cx=760,cy=720;
  camera(960,540,1+.05*s.p);bg('#06302e','#0b6a5c','#7ad13f');nebula(['#1fd19a','#0b8a8a','#d9f04a'],{seed:51,a:.45});stars({n:130,seed:41});sphere(1330,170,70,'#ff8a5c',{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,2*r,r*.16,'#ffffff30')}});
  // mặt đất cong xa làm nền
  oval(760,1500,1500,520,'#063f3a');oval(760,1520,1500,520,'#04302c');for(let i=0;i<8;i++)rock(-60+i*290,1040+18*(i%2),50+30*rand(i),{seed:i,c:'#0e5a50'});
  // tay ép hai bên
  const an=bump(s.t,.1,.5,s.d-1.2,s.d-.8);if(an>0)for(const d of[-1,1])banTay(cx+d*(R+8+500*(1-an)),cy+10*sin(s.t*20),1.0,d>0?PI:0,'#7b4dff');
  glow(cx,cy,R*2,'#ffd84a',.3);if(k2<.9)traiDat(cx,cy,R,{mood:.9,look:[.3,-.8],smile:-.3,open:.35+.2*sin(s.t*12),rung:3,ret:0,spin:.1});if(k2>.1){g.save();fade(k2*1.4-.2);saoCong(cx,cy,130,{n:0});hoDen(cx,cy,R,{dia:0,vien:1.3});g.restore();for(let i=0;i<5;i++)ring(cx,cy,R+26+i*22+6*sin(s.t*5-i),alpha('#ffd84a',.5-.09*i),5)}
  // đường bay dự kiến. phase 1: bóng thoát; phase 2: tên lửa phun hết ga; phase 3: tia sáng vòng lại
  const bay=(t0,len,cao,ve)=>{const q=(s.t-t0)/len;if(q>=0&&q<=1)ve(q,cao)};
  bay(.15,1.7,1,q=>{const x=cx+80+640*q,y=cy-330-520*outCubic(q)+80*q*q;for(let i=1;i<6;i++){const r=max(0,q-i*.03);dot(cx+80+640*r,cy-330-520*outCubic(r)+80*r*r,12-2*i,'#ffffff88')}at(x,y,q*9);dot(0,0,40,'#ffffff');for(let i=0;i<5;i++)dot(cos(i*1.257)*24,sin(i*1.257)*24,10,'#1b0b3a');dot(0,0,11,'#1b0b3a');done()});
  {const q=(s.t-u1)/(u2-u1+.1);if(q>=0&&q<1.05){const y=cy-R-110-660*pow(clamp(q),1.7),x=cx+30*sin(q*5)+250*q*q;smoke(cx+20,cy-R+20,{n:10,h:min(520,cy-R-y),w:44,c:'#e6ffe0',sp:.8,lean:120*q});rocket(x,y,1.15,.32*q,{fire:1.6+.3*sin(s.t*30)});for(let i=0;i<4;i++){const f=frac(s.t*2+i/4);g.save();fade(1-f);line(x+70+30*f,y-70+i*30,x+110+60*f,y-90+i*30,'#8fe9ff',7);g.restore()}}}
  {const q0=s.t-u2-.7;if(q0>0){const L=1.55,n=floor(q0/L),q=q0/L-n,H0=[360,430,300,330][n%4],d=n%2?-1:1,P=f=>{const a=PI*f;return[cx+d*(20+300*sin(a*.5)*sin(a)*.9+f*40),cy-R*.8-H0*sin(a)]};const pts=[];for(let i=0;i<=24;i++){const f=max(0,q-.42)+(q-max(0,q-.42))*i/24;pts.push(P(f))}for(let i=1;i<pts.length;i++){g.save();fade(i/24);line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],'#ffe06a',8+22*i/24);line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],'#ffffff',3+9*i/24);g.restore()}const p=pts[24],p2=P(q+.02),a=atan2(p2[1]-p[1],p2[0]-p[0]);if(q<.95){glow(p[0],p[1],130,'#fff3a0',.9);spark(p[0],p[1],86,'#fff8d0',a);dot(p[0],p[1],36,'#ffffff');eyes(p[0],p[1]-6,12,{gap:2.6,look:[cos(a),sin(a)],mood:q>.45?1:-1,shut:0});mouth(p[0],p[1]+15,20,{open:q>.45?.6:.1,smile:q>.45?-.4:.8})}else shock(cx,cy,(q-.95)*L,{r:220,c:'#ffe06a',w:22})}}
  // thang tốc độ: vạch ánh sáng là trần
  const sp=clamp(.12+.38*k1+.5*k2+(k2>=1?.03*sin(s.t*20):0)),x0=1500,y0=940,h=720;box(x0-10,y0-h-10,120,h+20,'#04211f',22);const hh=h*sp;box(x0,y0-hh,100,hh,vgrad(y0-h,y0,'#ff4f6d','#ffd84a','#38e0a0'),14);for(let i=0;i<9;i++)line(x0+110,y0-i*h/8,x0+136,y0-i*h/8,'#ffffffaa',6);for(let i=0;i<2;i++)poly([[x0-60,y0-hh-26],[x0-14,y0-hh],[x0-60,y0-hh+26]],'#ffffff');line(x0-40,y0-h,x0+190,y0-h,'#fff3a0',9);spark(x0+150,y0-h,30,'#fff8d0',s.t);tag(1560,150,'TỐC ĐỘ ÁNH SÁNG',{p:s.on('nhanh hơn ánh sáng',.45,.2),size:50,b:'#c4183f'});text(1620,1000,'TỐC ĐỘ THOÁT',44,{c:'#ffffff'});
  done()},

'chan-troi'(s){const go=s.at('gõ cửa'),tg=s.at('bức tường'),cx=1790,cy=560,R=820,ten=s.on('chân trời sự kiện',.45,.1),mx=cx-R;
  // tay Tí: gõ vào hư không, tay xuyên qua, ngã chúi
  const k1=clamp((s.t-tg+.5)/.35),go2=clamp((s.t-tg-.1)/.4),nga=s.on('gõ cửa',.7,.1),z=smooth((s.t-tg+.9)/.7);
  camera(lerp(960,880,z),lerp(540,560,z),lerp(1,1.34,z));bg('#1a0436','#6a1246','#ff6a2a');nebula(['#ff7a2a','#c42a6e','#5a1fd1'],{seed:61,a:.5});saoCong(cx,cy,R*1.25,{n:330,seed:42,dx:s.t*22,min:R});
  for(let i=0;i<7;i++){const a0=s.t*(.25+.05*i)+i*1.1;ring(cx,cy,R+34+i*24,['#fff3c0','#ffd84a','#ff9a2a','#ff6a2a','#d6283a','#8a1d5e','#4a1050'][i],22-i,a0,a0+3.6);ring(cx,cy,R+34+i*24,['#fff3c0','#ffd84a','#ff9a2a','#ff6a2a','#d6283a','#8a1d5e','#4a1050'][i],12-i,a0+3.9,a0+5.6)}
  dot(cx,cy,R+14,'#1a0418');dot(cx,cy,R,'#020006');
  // vạch ranh giới sáng dần rồi chạy dọc theo mép
  g.save();fade(.45+.55*ten);g.setLineDash([46,26]);g.lineDashOffset=-s.t*90;ring(cx,cy,R,'#ffffff',10);g.setLineDash([]);g.lineDashOffset=0;g.restore();
  for(let i=0;i<3;i++){const q=s.t-tg-.1-i*.28;if(q>0&&q<1.1){g.save();fade(1-q/1.1);ring(mx+16,590,50+230*q,'#ff9a6a',12*(1-q)+2,PI*.5,PI*1.5);g.restore()}}
  // mỏm đá trôi để đứng
  const lac=6*sin(s.t*1.6),tx=mx-190+36*nga,ty=600+lac,di=1-smooth((s.t-.2)/1.7),bc=di>0&&s.t>.2?s.t*9:0;path(`M${tx-330} ${ty+132}L${tx+130} ${ty+128}L${tx+90} ${ty+210}L${tx-40} ${ty+290}L${tx-220} ${ty+240}Z`,'#5a1f52');path(`M${tx-330} ${ty+132}L${tx+130} ${ty+128}L${tx+110} ${ty+160}L${tx-300} ${ty+164}Z`,'#c4567a');for(let i=0;i<4;i++)rock(120+i*150,250+520*rand(i+2)+16*sin(s.t+i),26+22*rand(i),{seed:i+3,c:'#7a2a56',rot:s.t*.2+i});
  const gx=k1<=0?70:lerp(70,go2>0?170:134+10*sin(s.t*22),k1),gy=lerp(-30,-70,k1);ti(tx-210*di,ty-6*abs(sin(bc)),1.42,{rot:.05+.32*nga,look:[s.t<s.at('Nó')?.8*sin(s.t*2.2):.9,go2>.5?-.1:s.t<s.at('Nó')?-.7:.1],mood:go2>.4?.9:-.2,smile:go2>.4?-.2:.7,open:nga>.3?.8:go2>.4?.4:0,shut:0,rh:[gx,gy],lh:[-80,lerp(-22,-120,nga)],lf:[-30-20*nga+28*sin(bc)*di,92-6*nga-14*max(0,cos(bc))*(bc>0)*di],rf:[30-28*sin(bc)*di,92-22*nga-14*max(0,-cos(bc))*(bc>0)*di]});
  // phần tay đã lọt qua vạch: tối đỏ
  if(go2>0){g.save();g.beginPath();g.arc(cx,cy,R-4,0,TAU);g.clip();glow(mx+90,ty-80,250,'#5a0a14',.75*go2);g.restore()}
  if(nga>.1)for(let i=0;i<5;i++){const a=-2.4+i*.32;line(tx+110+cos(a)*150,ty-260+sin(a)*60,tx+110+cos(a)*200,ty-260+sin(a)*110,'#ffe88f',10)}
  tag(lerp(560,640,z),lerp(150,240,z),'CHÂN TRỜI SỰ KIỆN',{p:ten,size:lerp(66,52,z),b:'#c4183f'});done();vignette(.3,'#12021f')},

'thac-nuoc'(s){const xa=s.at('Ở xa'),qua=s.at('Qua một vạch'),nh=s.at('nước chảy'),dg=s.at('và đường nào'),het=s.d;
  // vị trí thuyền trên sông (thế giới rộng 3400), mép thác ở 2500, vạch ở 1500
  const v1=clamp((s.t-qua)/(dg-qua)),bx=s.t<qua?700+230*sin((s.t)*1.25)*smooth(s.t/1.2)+360*smooth((s.t-qua+1.1)/1.1):lerp(1060+230*sin(qua*1.25),2050,v1*v1*.55+v1*.45)+(s.t>dg?390*inCubic((s.t-dg)/(het-dg-.35)):0),by=720+(s.t<qua?60*sin(s.t*1.9):60*sin(qua*1.9)*(1-v1)),X=2500,roi=clamp((s.t-het+.55)/.5);
  const camX=clamp(bx+140,960,2260),kk=lerp(1,1.12,s.on('nước chảy',1));camera(camX,lerp(540,570,v1),kk);bg('#2ab7c9','#a8f0d8','#fff0b0');glow(camX-500,170,300,'#fff8d0',.9);
  g.save();g.translate((camX-960)*.8,0);clouds(6,{y0:50,y1:210,a:.95});peaks(520,'#58b8a8',{n:6,h:300,snow:null,seed:6});g.restore();g.save();g.translate((camX-960)*.5,0);hills(470,'#2f9e7a',{seed:9,amp:46,n:12});g.restore();
  // bờ xa với cây
  box(-300,500,2820,80,'#1f8a5c');for(let i=0;i<26;i++){const x=-200+i*108;tree(x,520+10*(i%2),.75+.35*rand(i),{c:i%3?'#2fae66':'#1c8f58',seed:i,kind:i%4?'round':'pine'})}for(let i=0;i<14;i++)rock(-150+i*200,566,26+14*rand(i),{seed:i,c:'#6a8f8a'});
  // mặt nước, vệt chảy nhanh dần về phía thác
  g.beginPath();g.moveTo(-400,560);g.lineTo(X-40,560);g.quadraticCurveTo(X+30,600,X+40,1000);g.lineTo(X+40,1300);g.lineTo(-400,1300);g.closePath();fill(hgrad(0,X,'#16a7c9','#1f7fe0','#1656c4'));
  for(let i=0;i<90;i++){const y=580+440*rand(i*3),f=frac(rand(i)+s.t*(.055+.05*rand(i*5))),x=-300+(X+330)*pow(f,1.0+.0)+0,w=clamp((x-600)/1700),L=40+230*w*w+40*rand(i*7);g.save();fade(.55*min(1,(X-x)/60)*min(1,f*8));const xx=-300+(X+330)*lerp(f,f*f*(.6+.4*f)+0,.55);box(xx,y,min(L,X+20-xx),5+5*w,i%4?'#8fe9ff':'#ffffff',4);g.restore()}
  // thác đổ
  for(let i=0;i<20;i++){const y=575+i*24;g.beginPath();g.moveTo(X-70,y);g.quadraticCurveTo(X+30+i*5,y+10,X+60+i*9,1300);pen(i%3?'#5fc8ff':'#ffffff',22)}for(let i=0;i<30;i++){const q=frac(rand(i)+s.t*1.3);g.save();fade(.8*(1-q));dot(X+80+220*rand(i*3),620+640*q,16+34*q,'#ffffff');g.restore()}for(let i=0;i<12;i++){const q=frac(rand(i+3)+s.t*.35);g.save();fade(.55*sin(q*PI));dot(X+140+260*rand(i),1050-420*q,80+70*q,'#ffffff');g.restore()}
  path(`M${X+330} 1400V640Q${X+420} 560 ${X+560} 600L${X+1300} 520V1400Z`,'#2a6f5a');path(`M${X+330} 700V640Q${X+420} 560 ${X+560} 600L${X+1300} 520V580L${X+560} 660Q${X+420} 620 ${X+330} 700Z`,'#4fc47a');
  // vạch vô hình
  const va=bump(s.t,qua-.5,qua-.1,het,het+1);g.save();fade(.35+.65*va);g.setLineDash([34,24]);line(1560,575,1470,1040,'#ffe88f',12);g.setLineDash([]);g.restore();
  // mũi tên: xa thì đủ hướng, gần thì mọi hướng đều cong về thác
  const m1=bump(s.t,xa-.1,xa+.4,qua-.5,qua-.1);for(let i=0;i<6;i++){const a=i/6*TAU+.3;if(m1>0)arrow(bx+cos(a)*250,by+30+sin(a)*130,bx+cos(a)*(390+14*sin(s.t*6)),by+30+sin(a)*205,'#fff8d0',22,m1)}
  const m2=s.on('và đường nào',.6,.2);if(m2>0)for(let i=0;i<5;i++){const y=610+i*92,f=frac(s.t*.8+i*.23),x=1650+560*f;g.save();fade(m2*sin(f*PI));arrow(x,y,x+150,y+(780-y)*.12,'#ff4f6d',18);g.restore()}
  // thuyền thúng của Tẩy
  const cheo=s.t<qua?sin(s.t*5):sin(s.t*17),nghi=s.t<qua?.05*sin(s.t*2.4):.06*sin(s.t*9)+1.1*inCubic(roi),yb=by+520*inCubic(roi)-40*sin(roi*PI*.5);
  g.save();fade(.45);oval(bx,yb+78,215,34,'#0b3f9e');g.restore();for(let i=0;i<3;i++){const q=frac(s.t*(s.t<qua?.8:2.2)+i/3);g.save();fade(.8*(1-q));ring(bx,yb+70,0,'#fff');g.beginPath();g.ellipse(bx-(s.t>qua?70*q:0),yb+74,190+110*q,34+22*q,0,0,TAU);pen('#ffffff',7);g.restore()}
  at(bx,yb,nghi);path2(()=>g.ellipse(0,10,190,46,0,0,TAU),'#7a4a1c');tay(0,-62,1.12,{chan:0,san:0,look:s.t<qua?[.5+.3*sin(s.t),0]:[s.t>dg?.9:-.8,.1],mood:s.t<qua?0:1,smile:s.t<qua?.9:-.4,open:s.t<qua?0:.5+.4*abs(sin(s.t*8)),shut:s.t<qua?undefined:0,lh:[-138,20+16*cheo],rh:[150,10-18*cheo],hat(){path2(()=>{g.moveTo(-140,-62);g.lineTo(0,-156);g.lineTo(140,-62);g.closePath()},'#ffe6a6');path2(()=>{g.moveTo(0,-156);g.lineTo(140,-62);g.lineTo(34,-62);g.closePath()},'#e8b95c')}});
    path2(()=>{g.moveTo(-190,10);g.quadraticCurveTo(-170,112,0,116);g.quadraticCurveTo(170,112,190,10);g.quadraticCurveTo(0,86,-190,10)},'#c98a3d');for(let i=0;i<9;i++)curve(-160+i*40,38-abs(i-4)*3,-140+i*36,80,-110+i*28,104,'#8f5a22',5);g.beginPath();g.ellipse(0,10,190,46,0,0,PI);pen('#ffc27a',13);
    // mái chèo
    for(const d of[-1,1]){const px=d*(d>0?168:155),py=d>0?-52-20*cheo:-40+18*cheo;at(px,py,d*(.5+.5*cheo*d));line(0,-90,0,130,'#a4551f',13);oval(0,150,24,48,'#ffd23f');done()}done();
  if(s.t>qua)for(let i=0;i<8;i++){const q=frac(s.t*3+i/8);g.save();fade(1-q);dot(bx+(i%2?170:-170)+(rand(i)-.5)*160*q,yb+50-120*q+160*q*q,13*(1-q)+4,'#ffffff');g.restore()}
  done();leafy(-10,1130,1.15,.5,{a:'#0f6b4a',b:'#22a05c'});leafy(1940,1140,1.0,-.5,{a:'#0f6b4a',b:'#1c8f58'})},
});

// ==== src/50-lo2.js
// CẢNH 32–40: Tí qua chân trời, quả cầu, cái phễu, xóa chữ LỖ, ngôi sao S2
KZ.enter({'ti-roi':{type:'push',dir:'up',len:.55},'ti-do':{type:'wipe',dir:'left',len:.55},'qua-cau':{type:'fade',len:.5,c:'#ff7ab8'},'cai-pheu':{type:'iris',x:960,y:560,len:.6},'nghi-ngo':{type:'fade',len:.45,c:'#021a1a'},'s-hai':{type:'zoom',x:960,y:560,len:.7}});
// Tí bị kéo sợi: đầu ở (x,y), chân cách L px phía dưới, thân thành sợi lượn
function tiMi(x,y,s,L,o={}){const {t=T,mood=0,smile=.8,open=0,look=[0,.4],cam=1,song=1}=o;at(x,y,.05*sin(t*3),s);const k=clamp(L/900),n=44,w=q=>lerp(lerp(52,20,k),lerp(30,13,k),q),P=q=>[song*(14+46*k)*sin(q*9-t*6)*q*(1-.25*q),60+L*q],a=[],b=[];for(let i=0;i<=n;i++){const q=i/n,p=P(q);a.push([p[0]-w(q),p[1]]);b.push([p[0]+w(q),p[1]])}
  limb(-34,40,-96,-30-20*cam,52,52,1,'#c8c2e6',26);dot(-96,-30-20*cam,18,'#ff7a2f');g.beginPath();[...a,...b.reverse()].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();fill('#f4f1ff');b.reverse();g.beginPath();b.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));[...b].reverse().forEach((p,i)=>g.lineTo(p[0]-w(1-i/n)*.8,p[1]));g.closePath();fill('#bcb6de');
  for(let i=1;i<9;i++){const q=i/9,p=P(q);box(p[0]-w(q),p[1],2*w(q),12+10*k,i%3?'#5a55a0':'#ff7a2f',4)}const e=P(1);for(const d of[-1,1]){box(e[0]+d*24-24,e[1]-6,50,34,'#8f89c4',10);box(e[0]+d*24-24,e[1]+18,52,13,'#3b3570',5)}
  path('M-56 70C-62 0-50-30 0-34C50-30 62 0 56 70Q0 96-56 70Z','#f4f1ff');path('M16-32C54-26 62 6 56 70Q40 78 22 82C38 40 34 0 16-32Z','#c8c2e6');box(-26,4,52,38,'#3b3570',8);dot(-12,23,7,'#ff4f6d');dot(8,23,7,'#38e0a0');
  dot(0,-86,64,'#9a94c4');dot(-3,-89,61,'#f4f1ff');oval(5,-84,50,44,'#241a5c');clip(()=>g.ellipse(5,-84,46,40,0,0,TAU),()=>{oval(5,-84,46,40,'#35297c');oval(6,-74,33,32,'#ffbf8e');path('M-32-88C-26-124 34-128 42-86C26-100 10-94-2-106C-8-94-22-90-32-88Z','#2a1640');eyes(7,-78,8.5,{gap:3.3,look,mood,bc:'#2a1640',seed:.7});mouth(7,-58,17,{smile,open})});g.beginPath();g.ellipse(5,-84,50,44,0,0,TAU);pen('#ff7a2f',7);curve(-52,-116,-40,-138,-14,-147,'#ffffff',6);line(56,-104,64,-134,'#9a94c4',5);dot(64,-136,6,sin(t*5)>0?'#ff4f6d':'#ffd23f');
  // tay phải giơ ngón cái
  limb(36,40,lerp(70,104,cam),lerp(60,-56,cam),56,56,-1,'#f4f1ff',28);const X=lerp(70,104,cam),Y=lerp(60,-56,cam);dot(X,Y,20,'#ff7a2f');box(X-10,Y-40,18,36,'#ff7a2f',9);for(let i=0;i<3;i++)curve(X+4,Y-6+i*10,X+18,Y-4+i*10,X+18,Y+2+i*10,'#c4501a',5);done()}
// hình đang có trên bảng sau khi xóa chữ LỖ: quả cầu, quỹ đạo, vầng sáng, tia rỉ, dấu hỏi (mỗi mục 0..1)
function hinhMoi(o={},t=T){const {cau=1,vao=1,sang=0,tan=0,hoi=0}=o;hinhQuyDao(1,t);if(sang>0){for(let i=0;i<26;i++){const a=i/26*TAU,q=clamp(sang*1.5-i/52);if(q>0){const r1=98,r2=122+16*(i%2)+5*sin(t*4+i);line(cos(a)*r1,60+sin(a)*r1,cos(a)*lerp(r1,r2,q),60+sin(a)*lerp(r1,r2,q),i%2?'#ffd23f':'#ff9f43',9)}}netPhan(vongTron(0,60,90,90,0,40,-1.6,-1.6+TAU),sang*1.3,{c:'#ffb347',w:11})}
  if(cau>0){g.save();fade(smooth(cau*2-1));dot(0,60,74,'#06211f');g.restore();netPhan(vongTron(0,60,75,75,0,40,-1.6,-1.6+TAU*1.02),cau*1.3,{w:9})}if(vao>0)for(let i=0;i<3;i++){const a=[-2.5,-.75,1.6][i],q=clamp(vao*2-i*.4);if(q>0&&!sang){netPhan([[cos(a)*200,60+sin(a)*170],[cos(a)*100,60+sin(a)*96]],q,{w:8});if(q>=1){at(cos(a)*92,60+sin(a)*88,a+PI);poly([[0,0],[-26,-16],[-26,16]],'#fff6e0');done()}}}
  if(tan>0)for(let i=0;i<10;i++){const a=i/10*TAU+.3,q=clamp(tan*2-i*.1),f=frac(t*.35+i*.37);netPhan([[cos(a)*132,60+sin(a)*132],[cos(a+.12)*165,60+sin(a+.12)*165],[cos(a)*205,60+sin(a)*200]],q,{c:'#7fe0ff',w:7,dut:1});if(q>=1)dot(cos(a)*lerp(130,215,f),60+sin(a)*lerp(130,212,f),7*(1-f)+2,'#7fe0ff')}
  if(hoi>0){netPhan([[-28,34],[-22,12],[0,4],[24,14],[27,36],[12,54],[0,66],[0,80]],hoi*1.2,{c:'#7fe0ff',w:12});if(hoi>.85)dot(0,102,8,'#7fe0ff')}}
KZ.film({
'ti-roi'(s){const qv=s.at('trôi qua'),ch=s.at('chuông báo'),du=s.at('dưới chân'),yv=lerp(1120,-140,clamp((s.t-qv+.9)/2)),z=s.on('dưới chân',.7,.5,inOut),fl=s.t*300;
  camera(lerp(960,1010,z),lerp(540,640,z),lerp(1,1.42,z));bg('#123a9c','#0c1f6a','#030414');nebula(['#1fb8e0','#5a4bff','#ff6fa8'],{seed:71,a:.45});
  // bầu trời bị dồn lên phía trên, sao trôi ngược lên
  for(let i=0;i<150;i++){const z2=.3+.7*rand(i*3),y=((rand(i*5)*1300-fl*z2*.35)%1300+1300)%1300-160,x=960+(rand(i)-.5)*2300*(1.05-.35*clamp(y/1100)),a=clamp(1.15-y/900);if(a>0){g.save();fade(a);i%19===0?spark(x,y,10+14*z2,'#ffe9b8'):line(x,y,x,y+10+16*z2,i%3?'#ffffff':'#9fd4ff',2+2.4*z2);g.restore()}}
  for(let i=0;i<4;i++){g.beginPath();g.ellipse(960,1420+i*26,1500-i*40,640-i*30,0,PI,TAU);fill(['#1a1d5e','#11123f','#090a28','#020208'][i])}
  // đá và đồ lề cùng rơi
  for(let i=0;i<8;i++){const y=((rand(i+3)*1500-fl*(.5+.3*rand(i)))%1500+1500)%1500-200,x=[160,420,1500,1760,300,1640,90,1840][i];g.save();fade(clamp(1.3-y/900));rock(x,y,34+34*rand(i*3),{seed:i,rot:s.t*.6+i,c:'#4a5cc0'});g.restore()}
  const xb=430,yb=600+16*sin(s.t*1.4);// chuông báo ngủ gật
  const co=s.on('chẳng có chuông',.5,.3,outBack)*(1-z);if(co>0){at(xb,yb,-.12+.03*sin(s.t*1.5),1.25*co);line(0,60,0,250,'#6a78d0',18);box(-90,-150,180,230,'#ffd23f',22);box(-90,-150,180,40,'#fff0a0',20);path2(()=>{g.moveTo(-58,30);g.quadraticCurveTo(-54,-80,0,-84);g.quadraticCurveTo(54,-80,58,30);g.closePath()},'#ff4f5e');dot(0,42,16,'#c4243f');oval(0,30,70,14,'#d6284f');eyes(0,-26,15,{gap:2.7,shut:1,bc:'#5a0f2a'});mouth(0,2,20,{smile:.2,open:.2+.2*sin(s.t*3),c:'#5a0f2a'});done();for(let k=0;k<3;k++){const q=frac(s.t*.45+k/3);g.save();fade(sin(q*PI));path2(()=>{const a=xb+110+60*q,b=yb-150-110*q,c=22+20*q;g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',6);g.restore()}}
  // vạch chân trời quét ngược lên qua người Tí
  if(yv>-120&&yv<1110){g.save();fade(.9);glow(960,yv,900,'#ffd84a',.12);g.setLineDash([50,30]);g.lineDashOffset=-s.t*60;g.beginPath();g.moveTo(-300,yv+50);g.quadraticCurveTo(960,yv-50,2220,yv+50);pen('#fff0a0',13);g.setLineDash([]);g.restore()}
  const cui=s.on('khác lạ',.6,.2),ng=s.on('Với Tí',.5,.1)*(1-cui);const tx=1010,ty=600+12*sin(s.t*1.7);ti(tx,ty,1.65,{rot:.1*sin(s.t*.9)+.12*cui,look:cui>.4?[.2*sin(s.t*3),.95]:ng>.3?[-.8+.8*(sin(s.t*2)>0),.1]:[.2,-.3],smile:.7,open:s.t<qv+.6?.35:.05,mood:cui>.4?.3:0,lh:ng>.1?[lerp(-74,-108,ng),lerp(-22,-86,ng)]:[-86,-50+8*sin(s.t*2)],rh:cui>.1?[lerp(74,66,cui),lerp(-60,38,cui)]:ng>.1?[lerp(74,108,ng),lerp(-22,-86,ng)]:[88,-46+8*sin(s.t*2+1)],lf:[-34+6*sin(s.t*2),104],rf:[34+10*sin(s.t*1.6),100-10*cui],hold:cui>.1?()=>{at(10,24,.4,cui);line(0,0,0,46,'#7a3b1c',10);dot(0,84,40,'#bfefff66');ring(0,84,40,'#ffd23f',9);done()}:0});
  if(yv>200&&yv<900){g.save();g.beginPath();g.rect(-300,yv-14,2600,20);g.clip();glow(tx,yv,240,'#fff6c0',.9);g.restore()}
  done();vignette(.35,'#02031a')},

'ti-do'(s){const cd=s.at('Tí chậm dần'),dd=s.at('đỏ dần'),md=s.at('mờ dần'),kb=s.at('không bao giờ'),u=clamp((s.t-.5)/(kb-.2)),z=s.on('không bao giờ',.8,.2,inOut);
  // ngoài cửa kính: hố đen và Tí
  const cx=1500,cy=420,R=430,px=q=>lerp(470,cx-R-52,1-pow(1-q,2.6));bg('#0c3a5a','#1a6a8a','#2fa5a0');
  camera(lerp(960,1090,z),lerp(540,470,z),lerp(1,1.35,z));bg('#071a4a','#143a8a','#1f6fae');nebula(['#1f9ad6','#6a4bff','#2fd6c0'],{seed:81,a:.45});saoCong(cx,cy,R*1.2,{n:240,seed:51,min:R});for(let i=0;i<5;i++)ring(cx,cy,R+18+i*18,['#fff3c0','#ffd84a','#ff9a2a','#e0402a','#7d1440'][i],15-i*2,s.t*.3+i,s.t*.3+i+4.6);dot(cx,cy,R+8,'#160316');dot(cx,cy,R,'#020006');g.setLineDash([34,22]);g.lineDashOffset=-s.t*40;ring(cx,cy,R,'#ffffffcc',7);g.setLineDash([]);
  // các ảnh cũ của Tí dồn lại sát vạch
  const nhin=clamp((s.t-cd)/(md-cd+1)),A=.96*(1-.8*smooth((s.t-md+.2)/2.2));const tiX=px(u),mauDo=q=>mix('#f4f1ff','#c4182a',q);for(let i=0;i<6;i++){const q=(i+1)/7;if(u>q&&s.t>cd-.4){g.save();fade(.3*A*(1-.08*i));ti(px(q),430,.72,{ao:mauDo(q*.9),vien:'#ff5a2a',shut:0,rh:[70,-60-60*frac(i*.4)]});g.restore()}}
  const rn=smooth((s.t-dd+.3)/1.6),pha=(()=>{let k=clamp((s.t-cd)/(kb-cd));return s.t<cd?s.t*7:cd*7+7*(kb-cd)*(k-k*k*.5)})();g.save();fade(A);glow(tiX,400,190,mix('#8fe9ff','#ff2f2f',rn),.45);ti(tiX,430,1.25,{ao:mauDo(rn*.95),vien:mix('#ff7a2f','#8a0f1c',rn),kinh:mix('#7fe0ff','#ff5a4a',rn),rh:[88,-96+26*sin(pha)],lh:[-80,-30+10*sin(pha*.7)],look:[-.7,.2],smile:.8,open:.3,shut:0});g.restore();if(rn>.2){g.save();g.globalCompositeOperation='multiply';fade(rn*.0);g.restore()}
  // đồng hồ của Tí đứng dần
  const dh=s.on('Tí chậm dần',.45,.2);if(dh>0){const X=lerp(620,820,smooth(u)),Y=150;at(X,Y,0,outBack(dh));dot(0,0,92,'#0b0838');dot(0,0,80,mix('#ffffff','#ffb0a0',rn));for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*64,sin(a)*64,cos(a)*73,sin(a)*73,'#2a1246',5)}line(0,0,cos(pha*.9-1.5)*58,sin(pha*.9-1.5)*58,'#ff3f5e',8);line(0,0,cos(pha*.08-1)*38,sin(pha*.08-1)*38,'#2a1246',11);dot(0,0,9,'#2a1246');done()}
  done();
  // khoang tàu: khung cửa kính, bảng điều khiển, Tẩy ngồi xem ăn bắp rang
  const kx=lerp(0,-60,z);at(kx*0,0);g.beginPath();((v)=>v())(()=>{g.rect(-100,-100,W+200,H+200);g.moveTo(1800,90);g.quadraticCurveTo(1850,90,1850,150);g.lineTo(1810,700);g.quadraticCurveTo(1800,770,1730,770);g.lineTo(190,770);g.quadraticCurveTo(120,770,110,700);g.lineTo(70,150);g.quadraticCurveTo(70,90,120,90);g.closePath()});g.fillStyle='#d6dcf5';g.fill('evenodd');path2(()=>{g.moveTo(1800,90);g.quadraticCurveTo(1850,90,1850,150);g.lineTo(1810,700);g.quadraticCurveTo(1800,770,1730,770);g.lineTo(190,770);g.quadraticCurveTo(120,770,110,700);g.lineTo(70,150);g.quadraticCurveTo(70,90,120,90);g.closePath()},'#7f8cc4',22);for(let i=0;i<14;i++)dot(150+i*125,45,10,'#7f8cc4');
  poly([[210,120],[430,120],[250,740],[160,740]],'#ffffff14');poly([[-100,1080],[-100,900],[120,820],[1800,820],[2020,900],[2020,1080]],'#5a66b0');poly([[-100,930],[120,850],[1800,850],[2020,930],[2020,960],[1800,880],[120,880],[-100,960]],'#8f9be0');for(let i=0;i<16;i++)box(840+(i%8)*110,920+floor(i/8)*70,72,38,['#ff5d73','#ffd23f','#2ec4b6','#8a6cff'][floor(rand(i+floor(s.t*2+i*.37))*4)],8);
  // đồng hồ trên tàu vẫn chạy đều
  at(1690,960);dot(0,0,104,'#1b1450');dot(0,0,90,'#ffffff');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*72,sin(a)*72,cos(a)*82,sin(a)*82,'#2a1246',5)}line(0,0,cos(s.t*6.3-1.5)*66,sin(s.t*6.3-1.5)*66,'#ff3f5e',8);line(0,0,cos(s.t*.5-1)*44,sin(s.t*.5-1)*44,'#2a1246',12);dot(0,0,10,'#2a1246');done();
  box(150,800,540,330,'#3b2a7a',70);box(180,830,480,300,'#5a45a8',50);const nhai=s.t<cd?abs(sin(s.t*9)):0;tay(420,855,1.55,{chan:0,san:0,look:[.75,-.65],mood:s.t>cd?.8:0,smile:s.t>cd?-.1:.6,open:s.t>kb?.7:nhai*.35,shut:s.t>cd?0:undefined,lh:[-134,52],rh:s.t<cd?[lerp(120,62,nhai),lerp(40,2,nhai)]:[150,30+6*sin(s.t*20)]});at(660,985,.05);for(let i=0;i<9;i++)dot(-52+i*13,-88-12*(i%3),17,i%2?'#fff6d0':'#ffe48a');path('M-70-86H70L52 80H-52Z','#ffffff');for(let i=0;i<4;i++)path2(()=>{const a=-70+i*40,b=-52+i*30;g.moveTo(a,-86);g.lineTo(a+20,-86);g.lineTo(b+15,80);g.lineTo(b,80);g.closePath()},'#ff4f5e');done();done()},

'ti-mi'(s){const ps=s.at('Theo mô phỏng'),m=s.at('chừng mười ba'),sm=s.at('thành sợi mì'),L=lerp(150,330,s.on('kéo chân',1,.1))+s.on('Theo mô phỏng',1.6,.1)*170+s.on('chừng mười ba',1.5,.1)*330+40*sin(s.t*3)*s.on('kéo chân',.4),z=s.on('thành sợi mì',.7,.35,inOut),q13=clamp((s.t-m+.9)/(sm-m+.7));
  bg('#4a0a5e','#c4256e','#ff7a3a');nebula(['#ff4f8a','#ffb03a','#7a2bff'],{seed:91,a:.5});
  // đường hầm sáng chảy xuống
  for(let i=0;i<60;i++){const q=frac(rand(i*3)+s.t*(.5+.8*rand(i))),x=960+(rand(i)-.5)*2100*(1-.35*q);g.save();fade(.55*sin(q*PI));line(x,q*1300-100,lerp(x,960,.04),q*1300+20+80*q,i%3?'#ffd9a0':'#ffffff',4+4*rand(i));g.restore()}for(let i=0;i<5;i++){const q=frac(i/5+s.t*.35);g.save();fade(.5*sin(q*PI));g.beginPath();g.ellipse(960,lerp(-200,1250,q),lerp(1300,520,q),lerp(210,90,q),0,0,TAU);pen('#ffd0e0',9);g.restore()}
  glow(960,1230,700,'#ffcf5a',.7);dot(960,1330,300,'#12021a');ring(960,1330,304,'#ffe88f',12);
  if(z<1){at(lerp(0,-1400,z),0);// tay to kéo chân, tay bé níu đầu
    const X=960,Y=250,e=60+L,wx=X+1.35*(14+46*clamp(L/900))*sin(9-s.t*6)*.75;at(0,0);const k1=s.on('kéo chân',.5,.3,outBack);tiMi(X,Y,1.35,min(L,470),{mood:.7*(1-s.on('Theo mô phỏng',.4))+.0,smile:.6,open:s.t<ps?.5+.2*sin(s.t*12):.1,cam:s.on('Theo mô phỏng',.5),look:[0,s.t<ps?.9:.1]});
    const fy=Y+1.35*(60+min(L,470))+40;banTay(wx-10,fy+lerp(500,22,k1),1.35,-PI/2,'#7b4dff');const k2=s.on('kéo đầu',.5,.3,outBack);if(k2>0)banTay(X,Y-1.35*150-lerp(300,2,k2),.5,PI/2,'#c9a0ff');
    if(k1>.5)for(let i=0;i<3;i++){const f=frac(s.t*1.1+i/3);g.save();fade(sin(f*PI));arrow(X+330,520+220*f,X+330,660+220*f,'#ffffff',30);g.restore()}if(k2>.5){const f=frac(s.t*1.1);g.save();fade(sin(f*PI));arrow(X+330,250+30*f,X+330,300+30*f,'#ffffff',12);g.restore()}done();done()}
  // đồng hồ bấm giờ
  const dh=s.on('chừng mười ba',.45,1);if(dh>0){at(lerp(420,390,z),lerp(520,330,z),-.06+.05*sin(s.t*22)*(q13<1),outBack(dh)*lerp(1,.8,z));box(-24,-216,48,50,'#ffd23f',8);box(-46,-240,92,34,'#ff8a1c',10);dot(0,0,182,'#1b0b3a');dot(0,0,160,'#fff8e8');path2(()=>{g.moveTo(0,0);g.arc(0,0,146,-PI/2,-PI/2+TAU*q13*13/60);g.closePath()},'#ff9a5a');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*132,sin(a)*132,cos(a)*150,sin(a)*150,'#2a1246',7)}const a=-PI/2+TAU*q13*13/60;line(0,0,cos(a)*130,sin(a)*130,'#e0283f',11);dot(0,0,14,'#2a1246');text(0,76,'≈'+floor(q13*13)+' giây',54,{c:'#2a1246',w:900,qa:q13>=1});done()}
  // cuối: sợi mì Tí trong tô, đôi đũa gắp
  if(z>0){at(lerp(1400,0,z),0);const cx=1080,by=820;box(-1500,985,5000,300,'#7a1f5e');box(-1500,985,5000,20,'#ff9ac0');softShadow(cx,1040,470,40,.5);oval(cx,by,430,110,'#ffe0a0');const N=7;for(let i=0;i<N;i++){const r=1-i*.12;g.beginPath();for(let j=0;j<=60;j++){const a=j/60*TAU*1.0+i,x=cx+cos(a)*390*r*(1+.03*sin(a*5+i+s.t*2)),y=by-6-i*7+sin(a)*88*r;j?g.lineTo(x,y):g.moveTo(x,y)}pen(i%3===1?'#ff7a2f':i%2?'#c8c2e6':'#f4f1ff',24)}
    const ny=250+18*sin(s.t*2.2);at(0,0);tiMi(cx-30,ny,1.25,400,{cam:1,smile:.9,open:.25,look:[.4,.1],song:.7});done();for(let i=0;i<4;i++)oval(cx-30+(i-1.5)*50,by-30,60,18,i%2?'#f4f1ff':'#c8c2e6');
    path2(()=>{g.moveTo(cx-440,by);g.quadraticCurveTo(cx-400,1060,cx-130,1070);g.lineTo(cx+130,1070);g.quadraticCurveTo(cx+400,1060,cx+440,by);g.quadraticCurveTo(cx,by+190,cx-440,by)},'#2f8fd6');path2(()=>{g.moveTo(cx+140,by+92);g.quadraticCurveTo(cx+380,by+70,cx+440,by);g.quadraticCurveTo(cx+400,1060,cx+130,1070);g.closePath()},'#1f62a8');for(let i=0;i<9;i++){const a=PI-.35-i*.3;dot(cx+cos(a)*395,by+78+sin(a)*92,17,'#ffffff')}for(let i=0;i<3;i++)smoke(cx-240+i*240,by-60,{n:6,h:360,w:30,c:'#ffe9d0',sp:.3});
    done()}vignette(.25,'#2a0533')},

'qua-cau'(s){const T1=[s.at('từ trên'),s.at('từ dưới'),s.at('từ bên hông')],qc=s.on('một quả cầu',.5,.15),mg=s.on('miệng giếng',.45,.2),cx=1090,cy=530,R=260;bg('#ff8fb8','#ffb98a','#ffe9a0');nebula(['#ff6fae','#ffd84a','#ff9a6a'],{seed:101,a:.4});clouds(7,{c:'#fff0e0',y0:60,y1:980,a:.55,seed:9,sp:.012});
  for(let i=0;i<26;i++)spark(rand(i)*W,rand(i*3)*H,9+12*rand(i*7),'#ffffff',s.t*.3);
  // hình cầu bằng các vòng: thấy rõ là khối
  const quay=s.t*.7;glow(cx,cy,R*1.9,'#fff3c0',.8);for(let L=0;L<2;L++){if(L)hoDen(cx,cy,R,{dia:0,vien:1.3});for(let i=0;i<7;i++){const a=quay+i/7*PI,w=cos(a);g.beginPath();g.ellipse(cx,cy,abs(w)*(R+26),R+26,0,(w>0)===(L===1)?-PI/2:PI/2,(w>0)===(L===1)?PI/2:PI*1.5);pen(L?'#ffffffcc':'#c4487a66',5)}for(let i=-2;i<=2;i++){const y=i*.36*(R+26),r=sqrt((R+26)**2-y*y);g.beginPath();g.ellipse(cx,cy+y,r,r*.2,0,L?0:PI,L?PI:TAU);pen(L?'#ffffffcc':'#c4487a66',5)}}
  g.save();fade(.9*qc*(.6+.4*sin(s.t*5)));ring(cx,cy,R+52,'#ff4f6d',12);g.restore();
  // Tẩy lái đĩa bay vòng quanh, chụp ảnh từng phía
  const key=[[0,-.55],[T1[0]-.1,-PI/2],[T1[1]-.1,-PI*1.5],[T1[2]-.05,-TAU+.02],[T1[2]+1.4,-TAU-.35]];let a=key[0][1];for(let i=1;i<key.length;i++)a+= (key[i][1]-key[i-1][1])*inOut((s.t-(i===1?0:key[i-1][0]+.25))/max(.3,key[i][0]-(i===1?0:key[i-1][0]+.25)));const ux=cx+cos(a)*520*1.18,uy=cy+sin(a)*360,ng=.1*sin(s.t*3);
  for(let i=0;i<3;i++){const f=s.t-T1[i];if(f>-.05&&f<.35){g.save();fade(1-f/.35);const an=atan2(cy-uy,cx-ux);poly([[ux,uy],[cx+cos(an+PI/2)*R,cy+sin(an+PI/2)*R],[cx-cos(an+PI/2)*R,cy-sin(an+PI/2)*R]],'#ffffffcc');g.restore()}}
  at(ux,uy,ng,.8);glow(0,70,190,'#7fe0ff',.5);tay(0,-58,.86,{chan:0,san:0,look:[(cx-ux)/600,(cy-uy)/400],smile:.8,lh:[-60,40],rh:[60,40],hat(){path('M-104-72C-104-150 104-150 104-72Z','#ff4f5e');box(-112,-82,224,16,'#fff',8)}});g.save();fade(.2);path2(()=>{g.arc(0,-10,128,PI,TAU);g.closePath()},'#bff6ff');g.restore();g.beginPath();g.arc(0,-10,128,PI*1.1,PI*1.55);pen('#ffffff',8);oval(0,14,220,56,'#5a45a8');oval(0,2,220,48,'#8a6cff');oval(0,-6,140,24,'#c4b0ff');for(let i=0;i<6;i++)dot(-160+i*64,24+10*cos((i-2.5)*.6),11,(i+floor(s.t*6))%2?'#ffd23f':'#ff5d73');done();
  // ba tấm ảnh rơi vào cột trái: tấm nào cũng tròn
  for(let i=0;i<3;i++){const f=outBack(clamp((s.t-T1[i]-.12)/.45));if(f>0){const X=lerp(ux,250,f),Y=lerp(uy,190+i*330,f)-0;at(X,Y,[-.07,.05,-.04][i],f*(1+.03*sin(s.t*4+i)*qc));box(-128,-142,268,308,'#7a2a4a44',10);box(-134,-150,268,308,'#ffffff',10);box(-112,-128,224,196,['#5a3fc0','#1f8fae','#d6487a'][i],6);dot(0,-30,74,'#0a0414');ring(0,-30,78,'#ffe88f',5);const m=[[0,1],[0,-1],[1,0]][i];arrow(-m[0]*30-(i===2?40:0),112-m[1]*24,m[0]*30-(i===2?-20:0),112+m[1]*24,'#e0406a',13);if(qc>0){netPhan([[60,96],[82,120],[118,72]],qc*2-i*.3,{c:'#1fa86a',w:13})}done()}}
  // miệng giếng bị gạch bỏ
  if(mg>0){at(1660,815,.04,outBack(mg));box(-190,-210,390,410,'#7a2a4a33',20);box(-200,-220,390,410,'#fff8e8',20);path2(()=>{g.moveTo(-110,-20);g.lineTo(-96,120);g.quadraticCurveTo(0,170,96,120);g.lineTo(110,-20)},'#b98a6a');for(let r=0;r<3;r++)for(let i=0;i<4;i++)box(-100+i*50+(r%2)*14,10+r*36,42,28,'#8f6248',6);oval(0,-24,122,44,'#d9ab86');oval(0,-24,96,32,'#0a0414');line(-110,-24,-110,-150,'#7a3b1c',12);line(110,-24,110,-150,'#7a3b1c',12);path('M-150-140L0-210L150-140Z','#d6284f');const q=s.t-s.at('miệng giếng')-.2;netPhan([[-160,-170],[150,150]],q*5,{c:'#ff2f4f',w:24});netPhan([[150,-170],[-160,150]],q*5-1,{c:'#ff2f4f',w:24});done()}},

'cai-pheu'(s){const bat=s.at('Thật ra'),k=s.on('Thật ra',1,.3,inOut),cc=s.at('về cùng'),q2=s.on('từ mọi phía',.8,.2);
  if(k<1){camera(960,lerp(540,500,k),1.06+.9*k*k);bg('#ffd98a','#ffb56a');// bàn học sáng cạnh cửa sổ
    box(-100,-100,2200,720,'#ffe6b0');for(let i=0;i<13;i++)box(i*170-60,-100,60,720,'#ffdc98');box(1240,-40,560,420,'#ffffff',12);box(1260,-20,520,380,'#7fd6f5',6);cloud(1430,200,.7);cloud(1680,120,.5);line(1520,-20,1520,360,'#ffffff',16);tree(1330,372,.7,{seed:3});for(let i=0;i<8;i++){const h=170+50*rand(i);box(70+i*62,430-h,54,h,['#ff5d73','#3f7bff','#2ec4b6','#ffd23f','#8a6cff'][i%5],6);box(70+i*62,450-h,54,12,'#ffffff88')}box(40,430,560,26,'#a4551f',6);
    box(-200,600,2400,600,'#c9702f');box(-200,600,2400,22,'#f0a058');for(let i=0;i<7;i++)curve(-200,680+i*70,900,650+i*78,2200,700+i*66,'#a4551f55',7);
    // sách mở, trang có cái phễu
    softShadow(960,960,720,50,.35);path('M280 900L360 420Q660 360 960 430Q1260 360 1560 420L1640 900Q1300 850 960 930Q620 850 280 900Z','#7a2a5e');path('M310 876L384 420Q670 370 960 436L960 908Q640 832 310 876Z','#fffaf0');path('M1610 876L1536 420Q1250 370 960 436L960 908Q1280 832 1610 876Z','#fff1d6');line(960,436,960,908,'#d9c0a0',7);for(let i=0;i<7;i++)curve(410-i*8,480+i*52,640,455+i*52,880,490+i*54,'#c9b8a0',9);
    at(1255,640,.03);const P=(X,Z)=>{const l=1.6/sqrt(X*X+Z*Z+.35);return[X*62+Z*14,Z*30+l*58-50]};for(let d=0;d<2;d++)for(let i=-4;i<=4;i++){g.beginPath();for(let q=0;q<=40;q++){const v=-4+q*.2,p=d?P(i,v):P(v,i);q?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen(d?'#3f7bff':'#1f4fb8',4.5)}dot(0,72,30,'#12021a');ring(0,72,32,'#ff8a1c',6);const lan=frac(s.t*.6)*TAU*2;sphere(cos(lan)*150*(1-.0),sin(lan)*66-10,20,'#ff5d73');done();
    const chi=s.on('chỉ là',.45,.1);tay(360,560,1.15,{san:1,look:[.8,.2],mood:.2,smile:-.1,open:talk(s.t)*.4,lh:[-140,30],rh:[150,-10-30*chi],buoc:0});if(chi>0)tag(1300,330,'CÁCH VẼ CHO DỄ',{p:min(chi,1-k*5),size:58,b:'#c4243f'});path('M1660 1000L1800 700L1826 712L1690 1010L1650 1040Z','#ffd23f');path('M1660 1000L1690 1010L1650 1040Z','#2a1246');done()}
  if(k>0){g.save();fade(smooth(k*1.5-.3));bg('#0a2a4a','#0f5a7a','#18a090');nebula(['#1fd6c0','#2a7bff','#ffd84a'],{seed:111,a:.35});stars({n:90,seed:61});const cx=960,cy=540,ry=.5+s.t*.35,rx=.38+.12*sin(s.t*.5),be=lerp(.25,1.15,q2)*(1+.05*sin(s.t*3)),pr=(X,Y,Z)=>{const r=sqrt(X*X+Y*Y+Z*Z)+.001,m=max(.24,1-be*1.05/pow(r+.35,1.35));X*=m;Y*=m;Z*=m;const x=X*cos(ry)+Z*sin(ry),z=-X*sin(ry)+Z*cos(ry),y=Y*cos(rx)-z*sin(rx),z2=Y*sin(rx)+z*cos(rx),f=1500/(9.2-z2);return[cx+x*f,cy+y*f,z2]};
    const ds=[];const G=[-3,-1.5,0,1.5,3];for(const a of G)for(const b of G)for(let ax=0;ax<3;ax++){if(!a&&!b)continue;const pts=[];for(let q=0;q<=26;q++){const v=-3+q*6/26,p=ax===0?pr(v,a,b):ax===1?pr(a,v,b):pr(a,b,v);pts.push(p)}ds.push({z:pts.reduce((m,p)=>m+p[2],0)/27,pts,c:['#5fe8ff','#8fffd0','#ffe88f'][ax]})}ds.sort((a,b)=>a.z-b.z);let ve=0;const den=()=>{glow(cx,cy,260,'#ff9a2a',.55);hoDen(cx,cy,98,{dia:0,vien:1.4})};for(const l of ds){if(!ve&&l.z>0){den();ve=1}g.beginPath();l.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.save();fade(clamp(.3+(l.z+3.5)*.11));pen(l.c,lerp(3,8,clamp((l.z+3)/6)));g.restore()}
    // mũi tên từ mọi phía
    if(q2>0)for(let i=0;i<10;i++){const a=i/10*TAU+.2,f=frac(s.t*.55+i*.17),d=lerp(700,230,f);g.save();fade(q2*sin(f*PI));arrow(cx+cos(a)*d*1.15,cy+sin(a)*d*.75,cx+cos(a)*(d-120)*1.15,cy+sin(a)*(d-120)*.75,'#ff5d73',22);g.restore()}
    const vq=s.t*1.2;traiDat(cx+cos(vq)*640,cy+sin(vq)*250-40,58,{look:[-cos(vq),0]});g.restore()}},

'xoa-lo'(s){const x1=clamp((s.t-s.at('Chữ lỗ')+.02)/.75),x2=clamp((s.t-s.at('đi')+.0)/.8),gh=clamp((s.t-s.at('một vùng')+.15)/1.15),cau=clamp((s.t-s.at('Viết lại')-.1)/.9),vao=clamp((s.t-s.at('không có về')+.4)/.6),z=smooth(s.t/.8);
  camera(lerp(1150,1010,z),lerp(420,530,z),lerp(1.45,1.08,z));sanThuong('chieu');phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  bang(BX,BY,BS,()=>{at(330,0);hinhQuyDao(1,s.t);if(x2<1)hinhLo(1,x2);vetLau(-200,60,400,190,x2,7);if(x2>=1||cau>0)hinhMoi({cau,vao},s.t);done();chuBang('den');chuBang('hut',{moi:1});chuBang('mai');chuBang('lo',{xoa:max(x1,.001)});g.save();fade(gh>0?.35:1);vetLau(-560,CHU.lo[2],340,90,x1,3);g.restore();if(gh>0)chuBang('lo',{moi:1,ghi:gh})});
  for(let i=0;i<4;i++)puff(tuBang(-480+i*90,CHU.lo[2])[0],tuBang(0,CHU.lo[2])[1],s.t-s.at('Chữ lỗ')-.1-i*.15,{r:70,c:'#ffe9d0',seed:i,rise:10});for(let i=0;i<4;i++)puff(tuBang(330+(i%2?110:-110),60)[0],tuBang(0,10+i*34)[1],s.t-s.at('đi')-.1-i*.16,{r:140,c:'#ffe9d0',seed:i+9,rise:30});
  // Tẩy trượt như ván lướt: xóa chữ, rồi xoáy tròn xóa cái lỗ, rồi đáp xuống sàn
  const P1=tuBang(-560+440*x1,CHU.lo[2]+10*sin(x1*20)),P2=tuBang(330+150*cos(x2*11)*(1-x2*.4),60+80*sin(x2*11)*(1-x2*.4)),dp=clamp((s.t-s.at('Viết lại')+.25)/.55),E=[1230,868],m=smooth((s.t-s.at('đi')+.18)/.25);let X=lerp(P1[0],P2[0],m),Y=lerp(P1[1],P2[1],m);X=lerp(X,E[0],smooth(dp));Y=lerp(Y,E[1],smooth(dp))-130*sin(dp*PI);const lam=dp<=0;
  tay(X,Y,lerp(.86,1.1,smooth(dp)),{chan:lam?0:1,rot:lam?(m>0?x2*TAU*1.5:.12*sin(s.t*26)):0,look:lam?[.6,-.3]:[-.5,-.75],mood:lam?-1:0,smile:.9,open:lam?.5:0,lh:lam?[-140,-60]:[-130,30],rh:lam?[150,-60+30*sin(s.t*20)]:[128,-40+20*sin(s.t*7)*(gh>=1)],bui:1,san:dp>=1});
  if(gh>0&&gh<1){const w=measure(CHU.lo[1],60),tip=tuBang(-560+w*gh,CHU.lo[2]);phanVien(tip[0]+26,tip[1]-34+6*sin(s.t*34),1,.55)}if(cau>0&&cau<.8){const p=diemNet(vongTron(0,60,75,75,0,40,-1.6,-1.6+TAU),cau*1.3),q=tuBang(330+p[0],p[1]);phanVien(q[0]+24,q[1]-32,1,.5)}
  leafy(-20,1120,1.25,.5,{a:'#7a2f3a',b:'#a8482f'});done()},

'nghi-ngo'(s){const sg=s.at('không phát sáng'),cv=s.at('chui vào'),va=s.at('Vậy ai'),kd=s.at('Khoan'),bx=1190,by=430,lt=s.on('không phát sáng',.5,.25);bg('#06302e','#0b4a44','#083632');
  // phòng trưng bày tối: tranh, cột, dây chắn
  for(let i=0;i<6;i++){const x=i*360-60;box(x,-20,70,820,'#0f5a52');box(x,-20,22,820,'#1a7468');box(x-18,760,106,40,'#1a7468',6)}for(const[x,c,f]of[[130,'#ffb03a',0],[1590,'#7fb8ff',2]]){box(x-6,170,226,286,'#0008',6);box(x-16,156,232,292,'#c98a1c',8);box(x+4,176,192,252,'#123f5a',4);if(f===0)sun(x+100,300,56,{halo:1.3});else if(f===1)sphere(x+100,300,60,'#ff8a5c',{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,2*r,r*.16,'#ffd29a')}});else moon(x+100,300,58)}
  box(-100,800,W+200,400,'#0a4038');for(let i=-8;i<=9;i++)line(960+i*150,800,960+i*330,1100,'#12574c',5);box(-100,796,W+200,14,'#1a7468');
  // bệ trưng bày với tủ kính trống
  softShadow(bx,930,330,36,.5);box(bx-190,650,380,270,'#e8dcc0',8);box(bx+90,650,100,270,'#c0b08a',8);box(bx-215,630,430,40,'#fff6dc',8);box(bx-215,900,430,40,'#c0b08a',8);
  const beam=lt>0?1:0,TX=430,TY=780,tx=TX+150,ty=TY-60;
  hoDen(bx,by,104,{dia:0,vien:.25+.0*lt});
  g.save();fade(.22);box(bx-195,190,390,440,'#bff6ff',10);g.restore();g.beginPath();g.roundRect(bx-195,190,390,440,10);pen('#dffcff',8);line(bx-160,230,bx-160,560,'#ffffff88',12);line(bx-130,230,bx-130,380,'#ffffff66',8);
  // đèn pin: chùm sáng chiếu vào thì chui tọt, không dội lại
  if(lt>0){const lac=30*sin(s.t*2.4)*(s.t<cv?1:.2),ay=by+lac;g.save();fade(.62*lt);path2(()=>{g.moveTo(tx+70,ty-40);g.lineTo(bx-60,ay-86);g.quadraticCurveTo(bx,ay-40,bx,by);g.quadraticCurveTo(bx,ay+60,bx-66,ay+90);g.lineTo(tx+80,ty-6);g.closePath()},lgrad(tx,ty,bx,by,'#fff3a0','#fff3a088','#fff3a000'));g.restore();hoDen(bx,by,104,{dia:0,vien:.25})}
  text(bx,790,'HỐ ĐEN',72,{c:'#0b3a34',w:900});
  // dấu giày đi vào, không có dấu quay ra
  const n=9,db=clamp((s.t-cv+.2)/1.5);for(let i=0;i<n;i++){const q=i/(n-1);if(db*n>i){const x=lerp(1830,bx+250,q),y=lerp(1030,890,q)+(i%2?26:-14);at(x,y,-PI/2-.35,.95);oval(0,0,20,34,'#ffd23f');oval(0,34,16,14,'#ffd23f');box(-20,14,40,7,'#0a4038');done()}}
  if(db>0){const q=clamp((s.t-cv-1.25)/.45);if(s.t<cv+1.7){const x=lerp(1900,bx+290,smooth(db)),y=lerp(860,740,smooth(db));if(q<=0)ti(x,y-10*abs(sin(s.t*12)),.95,{dir:-1,look:[.7,0],lf:[-26+26*sin(s.t*12),110],rf:[26-26*sin(s.t*12),110],rh:[84,-60+20*sin(s.t*8)]});else{at(lerp(x,bx,q),lerp(y,by,q)-90*sin(q*PI),-q*4,1-q*.95);ti(0,0,.95,{shut:0,open:.6});done()}}}
  // dây chắn
  for(const x of[760,1610]){line(x,1010,x,800,'#ffd23f',16);dot(x,794,20,'#ffe88f');oval(x,1014,54,14,'#c98a1c')}curve(760,820,960,930,1010,900,'#d6284f',16);
  // Cục Tẩy thám tử: phanh kít, soi đèn, rồi giơ tay đòi xóa
  const dg=outBack(clamp((s.t+.15)/.5)),dv=s.on('Vậy ai',.4,.1);tay(lerp(-200,TX,dg),TY,1.5,{look:dv>.4?[.2,-.2]:[.8,-.5],mood:dv>.4?-1:-.6,smile:-.3,open:s.t<kd+.7||dv>.3?.35+.3*abs(sin(s.t*8)):0,rot:.12*(1-clamp(s.t/.6)),lh:dv>.2?[-120,-70+16*sin(s.t*12)]:[-150,20],rh:lt>0?[82,-30]:[120,-70],hold:0,hat(){path('M-120-60C-110-150 110-150 120-60Z','#a4754a');for(let i=0;i<4;i++)line(-80+i*52,-124+abs(i-1.5)*10,-88+i*58,-62,'#7a5230',6);oval(0,-60,170,20,'#8a5f38')}});
  if(lt>0){const X=TX+1.5*82,Y=TY-45;at(X,Y,-.42,outBack(lt));box(-40,-24,120,48,'#ff5d73',10);box(70,-36,40,72,'#ffd23f',6);oval(112,0,10,34,'#fffbe0');done();dot(X+4,Y,24,'#ffffff')}
  if(dv>0)for(let i=0;i<3;i++){const q=clamp(dv*3-i);if(q>0)at(500+i*150,340-60*(i===1)+8*sin(s.t*4+i),(i-1)*.2,outBack(q)),text(0,0,'?',[130,190,130][i],{c:['#ffd23f','#ff8a5a','#7fe0ff'][i],w:900,qa:q>=1}),done()}vignette(.42,'#01100f')},

's-hai'(s){const n9=s.at('Từ những năm'),tt=s.at('chỗ trống trơn'),z=inOut((s.t-n9+1.1)/1.1),cx=960,cy=600;
  if(z<1){const K=1+7*z*z;camera(960,540,K);bg('#120a4a','#2a1a8a','#5a2fae');nebula(['#5a4bff','#ff6fa8','#1f9ad6'],{seed:121,a:.4});stars({n:170,seed:71});thienHa(960,540,980,.46,-.2,{quay:s.t*.06,c:['#ffe0b0','#bfd8ff','#ffffff','#ffb0c8'],loi:'#ffe08a',key:'nh',N:1800});const q=outBack(clamp((s.t-.7)/.45));if(q>0){const y=540-26*abs(sin(s.t*4));at(960,y,0,q*(1-z));path('M0 0C-20-46-62-70-62-118A62 62 0 0 1 62-118C62-70 20-46 0 0Z','#ff3f5e');dot(0,-118,28,'#ffffff');done();ring(960,540,70*frac(s.t*.9),'#ffffff',6*(1-frac(s.t*.9)))}tag(960,940,'GIỮA NGÂN HÀ',{p:s.on('giữa Ngân Hà',.4,.1)*(1-z>.6),size:64,b:'#5a1fae'});done()}
  if(z>0){g.save();fade(smooth(z*1.8-.6));camera(960,540,lerp(.8,1,z)+.05*s.p);bg('#2a0f5e','#7a2a7a','#e0703a');nebula(['#ffb03a','#ff5a7a','#7a3bff'],{seed:131,a:.45});stars({n:150,seed:73});
    // tiêu điểm: chỗ trống
    const fx=720,fy=590,ell=(A,B,r,an)=>{const c=sqrt(A*A-B*B),X=c+cos(an)*A,Y=sin(an)*B;return[fx+X*cos(r)-Y*sin(r),fy+X*sin(r)+Y*cos(r)]},ke=(A,B,m)=>{const e=sqrt(1-B*B/(A*A));let E=m;for(let i=0;i<8;i++)E=E-(E-e*sin(E)-m)/(1-e*cos(E));return E+PI};
    const Os=[[430,250,2.2,.55,'lam',46,1],[330,210,-1.1,.8,'vang',40,2.5],[500,250,.9,.38,'cam',52,4]];for(const[A,B,r]of Os){g.beginPath();for(let i=0;i<=70;i++){const p=ell(A,B,r,i/70*TAU);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen('#ffffff30',5)}
    const A=540,B=290,R0=-.2,t0=s.t-n9;g.save();g.setLineDash([28,20]);g.beginPath();for(let i=0;i<=90;i++){const p=ell(A,B,R0,i/90*TAU);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen('#ffe88f',8);g.restore();
    const cho=s.on('chỗ trống trơn',.45,.15);for(let i=0;i<Os.length;i++){const o=Os[i],p=ell(o[0],o[1],o[2],ke(o[0],o[1],s.t*o[3]*1.4+o[6]));ngoiSao(p[0],p[1],o[5],{m:o[4],hao:.5,seed:i,t:s.t})}
    if(cho>0){g.setLineDash([22,16]);g.lineDashOffset=-s.t*50;ring(fx,fy,86*outBack(cho),'#ffffff',9);g.setLineDash([]);text(fx,fy+4,'?',110*outBack(cho),{c:'#ffffff',w:900,qa:cho>=1})}
    const an=ke(A,B,1.15*t0+2.4),p=ell(A,B,R0,an);for(let i=1;i<16;i++){const q=ell(A,B,R0,ke(A,B,1.15*t0+2.4-i*.05));g.save();fade(.6*(1-i/16));dot(q[0],q[1],74*(1-i/18),'#59c3ff');g.restore()}ngoiSao(p[0],p[1],92,{m:'lam',look:[clamp((fx-p[0])/300,-1,1),clamp((fy-p[1])/200,-1,1)],smile:.6,open:.3,t:s.t,seed:3});
    const te=s.on('tên ét hai',.4,.1);if(te>0)tag(clamp(p[0],240,1680),p[1]<300?p[1]+160:p[1]-160,'S2',{p:te,size:64,b:'#1f4fd0'});
    // đài quan sát dõi theo ở góc dưới
    oval(960,1330,1500,330,'#1c0a44');daiKinh(1560,960,1.0,atan2(p[1]-900,p[0]-1560)+PI>PI?-2.4:-2.4,{c:'#e8dcff'});daiKinh(260,980,.8,-.95,{c:'#e8dcff'});tree(1790,1040,.7,{c:'#3a1f6e',tr:'#1c0a44',kind:'pine'});tree(80,1060,.8,{c:'#3a1f6e',tr:'#1c0a44',kind:'pine',seed:4});done();g.restore()}},

's-hai-nhanh'(s){const mu2=s.at('Muốn giữ'),c2=s.on('Muốn giữ',.55,.3,inOut);
  if(c2<1){const u=s.t,fx=960,fy=430,an=PI*.5+.75-1.15*smooth(u/1.0)-.42*max(0,u-1.0),A=700,B=360,x=fx+cos(an)*A,y=fy+sin(an)*B*1.05,k=1.0;camera(960,540,1.04);bg('#5a0f3a','#d6382f','#ff9a2a');speedLines({n:46,c:'#ffe9b0',a:.4,sp:2.4,ang:-.12,len:420});
    // đường đua cong quanh chỗ trống
    const dai=(r,c,w)=>{g.beginPath();g.ellipse(fx,fy,A*r,B*1.05*r,0,0,TAU);pen(c,w)};dai(1.05,'#2a0a2e',270);dai(1.05,'#43163f',240);for(let i=0;i<54;i++){const a=i/54*TAU+s.t*2.2,q=i%2?'#ffffff':'#ff3f5e';for(const r of[.83,1.29]){g.beginPath();g.ellipse(fx,fy,A*r,B*1.05*r,0,a,a+TAU/54);pen(q,24)}}for(let i=0;i<20;i++){const a=i/20*TAU+s.t*2.2;g.beginPath();g.ellipse(fx,fy,A*1.06,B*1.11,0,a,a+.16);pen('#ffe88f',9)}
    g.setLineDash([22,16]);g.lineDashOffset=-s.t*60;ring(fx,fy,120,'#ffffff',10);g.setLineDash([]);dot(fx,fy,112,'#2a0a2e88');text(fx,fy+6,'?',150,{c:'#ffffff',w:900,qa:c2<=0});
    // S2 đội mũ bảo hiểm, nghiêng người ôm cua
    const ta=an-PI/2+PI,ng=-.32+.05*sin(s.t*30);for(let i=0;i<16;i++){const a=an+i*.05+.1,q=1-i/16;g.save();fade(.75*q);dot(fx+cos(a)*A*1.05,fy+sin(a)*B*1.1+20*sin(i*2+s.t*20)*.6,170*q,i%2?'#59c3ff':'#c8f4ff');g.restore()}
    at(x,y+4*sin(s.t*44),ng);ngoiSao(0,0,185,{m:'lam',look:[.8,-.2],mood:-1,smile:.5,open:.5+.2*sin(s.t*20),t:s.t*2,seed:3,my:r=>{path2(()=>{g.arc(0,-r*.3,r*.98,PI*1.04,PI*1.96);g.quadraticCurveTo(0,-r*.62,-r*.96,-r*.42);g.closePath()},'#ffd23f');path2(()=>{g.moveTo(-r*.16,-r*1.26);g.lineTo(r*.16,-r*1.26);g.lineTo(r*.12,-r*.5);g.lineTo(-r*.12,-r*.5);g.closePath()},'#ff3f5e');box(-r*.95,-r*.5,r*1.9,r*.12,'#c98a1c',r*.06)}});for(const d of[-1,1])limb(d*168,50,d*150+70,120,60,60,-d,'#2f7dff',24);done();
    for(let i=0;i<14;i++){const f=frac(s.t*2.6+i/14);g.save();fade(1-f);spark(x-120-260*f,y+110+80*rand(i)-90*f,18*(1-f)+5,'#ffe88f');g.restore()}
    tag(1450,960,'≈ 3% TỐC ĐỘ ÁNH SÁNG',{p:min(s.on('gần ba phần trăm',.45,.1),1-c2*5),size:56,b:'#1b0b3a'});done()}
  if(c2>0){g.save();g.translate(W*(1-c2),0);g.beginPath();g.rect(0,0,W,H);g.clip();const b=s.at('bốn triệu'),do2=clamp((s.t-mu2-.3)/(b-mu2)),dn=s.on('bốn triệu',.5,.1);bg('#ffcf5a','#ff9a5a','#e0567a');rays(960,300,{c:'#fff3c0',a:.35,n:18});for(let i=0;i<5;i++)hills(820+i*8,'#c4487a',{seed:i,amp:20});hills(820,'#b03a6e',{seed:3,amp:50});box(-100,900,W+200,300,'#6a1f5e');box(-100,900,W+200,18,'#ff9ac0');
    // bập bênh: chỗ trống đè bẹp, núi Mặt Trời đổ xuống bên kia tới khi thăng bằng
    const ng=lerp(-.17,0,do2)+.03*sin(s.t*9)*(1-dn)+.05*exp(-max(0,s.t-b)*4)*sin((s.t-b)*22)*(s.t>b),px=960,py=770;poly([[px-110,905],[px,py],[px+110,905]],'#3f1a6e');poly([[px,py],[px+110,905],[px+30,905]],'#2a1050');at(px,py,ng);box(-800,-20,1600,40,'#7a4dff',16);box(-800,-20,1600,14,'#b89aff',10);
      box(-770,-36,420,22,'#ffd23f',8);box(350,-36,420,22,'#ffd23f',8);// chỗ trống
      g.setLineDash([26,18]);g.lineDashOffset=-s.t*50;ring(-560,-190,150,'#2a1050',11);g.setLineDash([]);dot(-560,-190,142,'#2a105018');text(-560,-184,'?',190,{c:'#2a1050',w:900,qa:do2>=1&&s.t>b+1});
      const N=190;for(let i=0;i<N;i++){const row=floor((sqrt(8*(N-i)+1)-1)/2),h=18-row,r=h,w=row+1,idx=N-i-1-(row*(row+1)/2),X=560+(idx-row/2)*25,Y=-50-h*20,f=clamp((do2*1.15*N-i)/24);if(f>0)dot(X,Y-700*(1-outCubic(f)),16.5,['#ffb01f','#ffd84a','#ff9a2a'][i%3])}
      for(let i=0;i<5;i++){const f=clamp(do2*5-i);if(f>0)ngoiSao(430+i*66,-64-4*abs(sin(s.t*7+i)),34,{m:'vang',hao:.2,seed:i,t:s.t})}done();
    for(let i=0;i<16;i++){const f=frac(s.t*1.4+rand(i)),q=do2>0&&do2<1;if(q)dot(1520+(rand(i*3)-.5)*220,-40+500*f,17,'#ffd84a')}
    tag(1420,160,'≈ 4 TRIỆU MẶT TRỜI',{p:dn,size:64,b:'#5a1fae'});tay(960,620,1.15,{look:[s.t<b?.8*sin(s.t*3):0,.2],mood:s.t<b?.8:0,smile:s.t<b?-.2:1,open:s.t<b?.3:.3,rot:ng*1.1,lh:[-150,-50+30*sin(s.t*9)*(1-dn)],rh:[150,-50-30*sin(s.t*9)*(1-dn)],san:0});g.restore()}}
});

// ==== src/60-sang.js
// CẢNH 41–54: sóng hấp dẫn, đĩa lửa, tấm ảnh, xóa chữ ĐEN
KZ.enter({'xoay-nhau':{type:'zoom',x:460,y:560,len:.7},ligo:{type:'wipe',dir:'left',len:.55},'ba-mat-troi':{type:'flash',len:.4,c:'#fff3c0'},'chu-den':{type:'push',dir:'left',len:.5},'bung-binh':{type:'zoom',x:960,y:470,len:.65},'bep-khoe':{type:'wipe',dir:'up',len:.5},'be-cong':{type:'fade',len:.45,c:'#eafcff'},'anh-dau':{type:'push',dir:'up',len:.5},loang:{type:'iris',x:960,y:520,len:.6},'xoa-den':{type:'wipe',dir:'right',len:.55}});
// tấm lưới có độ cao tùy ý h(X,Z): dùng cho sóng. Trả hàm chiếu
function matSong(h,o={}){const {y0=-10,cao=4.6,xa=10.8,f=1230,nx=12,c1='#ffe88f',c2='#ff5fa8',a=1,w=4}=o,ch=(X,Z,l=0)=>{const k=f/(xa-Z);return[960+X*k,y0+(cao-h(X,Z)-l)*k,k/100]};g.save();fade(a);for(let d=0;d<2;d++)for(let i=-nx;i<=nx;i++)for(let q=0;q<48;q++){const p=lerp(-nx,nx,q/48),p2=lerp(-nx,nx,(q+1)/48),A=d?[i,p]:[p,i],B=d?[i,p2]:[p2,i];if(max(A[1],B[1])>xa-2.3)continue;const P1=ch(...A),P2=ch(...B),v=h(...A);g.save();fade(clamp((A[1]+nx)/9+.1)*.85);line(P1[0],P1[1],P2[0],P2[1],mix(c2,c1,clamp(.5+v*1.5)),w*clamp(P1[2],.4,3));g.restore()}g.restore();return ch}
// ảnh nhòe kiểu kính vô tuyến: vòng cam sáng hơn ở đáy. p = 0..1 độ hiện
function anhVong(x,y,R,p,o={}){const {sang=PI*.55,seed=1}=o;if(p<=0)return;g.save();fade(p);glow(x,y,R*2.3,'#8a1f12',.75);for(let i=0;i<48;i++){const a=i/48*TAU,b=pow((cos(a-sang)+1)/2,1.4),r=R*(1+.03*sin(a*3+seed));glow(x+cos(a)*r,y+sin(a)*r,R*(.36+.12*b),mix('#d6401a','#ffb03a',b),.16+.26*b)}for(let i=0;i<30;i++){const a=sang-1.25+i/29*2.5;glow(x+cos(a)*R,y+sin(a)*R,R*.26,'#ffe9a0',.24*sin(i/29*PI))}dot(x,y,R*.78,rgrad(x,y,0,R*.78,'#0c0205','#0c0205','#0c020500'));g.restore()}
// chảo vô tuyến
function chao(x,y,s,rot,ng=0,o={}){const {c='#f4f1ff',n='#9aa3d9'}=o;at(x,y,rot,s);poly([[-26,0],[26,0],[12,-46],[-12,-46]],n);box(-34,-6,68,14,dark(n,.2),4);at(0,-52,ng);path('M-62-34Q0 46 62-34Z',n);oval(0,-34,62,17,c);oval(0,-32,44,10,mix(c,n,.45));line(-34,-34,0,-86,n,5);line(34,-34,0,-86,n,5);dot(0,-88,9,'#ff5d73');done();done()}
// hố đen có mặt: dùng khi cần nhân vật
function hoMat(x,y,R,o={}){const {look=[0,0],mood=0,smile=.6,open=0,shut,m=['#fff0a0','#ff9a2a','#e0402a'],t=T,ph=1}=o;glow(x,y,R*1.8,m[1],.5);for(let i=0;i<3;i++)ring(x,y,R*(1.05+i*.075),m[i],R*.08);dot(x,y,R*1.02,'#0a0414');g.save();fade(.55);oval(x-R*.42,y-R*.55,R*.26,R*.11,'#4a3068',-.7);g.restore();eyes(x,y-R*.16,R*.2,{gap:2.7,look,mood,shut:shut??blink(t,x*.001),bc:'#ffb03a'});if(ph)for(const d of[-1,1])oval(x+d*R*.6,y+R*.12,R*.13,R*.08,'#ff5d7388');if(open>.05){at(x,y+R*.26,0,R/100);path2(()=>{g.moveTo(-26,0);g.quadraticCurveTo(0,8*smile,26,0);g.quadraticCurveTo(22,36*open+6,0,36*open+8);g.quadraticCurveTo(-22,36*open+6,-26,0)},'#ff4f5d');done()}else curve(x-R*.2,y+R*.24,x,y+R*(.24+.2*smile),x+R*.2,y+R*.24,'#ffb03a',R*.055)}
KZ.film({
'xoay-nhau'(s){const xv=s.at('xoáy vào'),nl=s.at('nhập làm một'),u=clamp((s.t-xv+.6)/(nl-xv+.6)),mg=s.t-nl-.05,D=mg>0?0:lerp(4.6,.95,pow(u,1.7)),wt=(()=>{const n=24,T0=min(s.t,nl+.05);let a=0;for(let i=0;i<n;i++){const q=T0*(i+.5)/n,uu=clamp((q-xv+.6)/(nl-xv+.6));a+=T0/n*lerp(1.25,8.5,pow(uu,2.6))}return a})(),am=mg>0?1.35*exp(-mg*.22):.18+.55*u*u,k=lerp(1.5,2.6,u);
  bg('#3a0a4a','#a82a6e','#ff9a5a');nebula(['#ff6fa8','#ffb03a','#7a3bff'],{seed:141,a:.4});stars({n:120,seed:81});camera(960+(mg>0?14*sin(s.t*60)*exp(-mg*3):0),540,1+.05*s.p+.12*seg(s.t,xv,nl)-.1*seg(s.t,nl,nl+.6));
  const H1=(X,Z)=>{const r=hypot(X,Z),a=atan2(Z,X),x1=cos(wt)*D/2,z1=sin(wt)*D/2,m=1.25/sqrt((X-x1)**2+(Z-z1)**2+.8)+1.25/sqrt((X+x1)**2+(Z+z1)**2+.8);return-m*.62+am*.62*sin(r*k-wt*2*(mg>0?1:1)-(mg>0?mg*13:0)+(mg>0?0:2*a))*clamp((r-1.2)/2)*exp(-r*.07)};
  const ch=matSong(H1,{y0:-60,cao:4.4});if(mg<0){const L=[[1,'#fff0a0','#ff9a2a','#e0402a'],[-1,'#e6fbff','#5fc8ff','#2f5fe0']].map(([d,...m])=>{const X=d*cos(wt)*D/2,Z=d*sin(wt)*D/2,p=ch(X,Z,1.0);return{Z,f(){hoMat(p[0],p[1],132*p[2]/1.12,{m,look:[-d*cos(wt)*.8,.1],smile:u>.8?-.2:.9,open:u>.6?.5:.15,mood:u>.75?1:0,t:s.t})}}}).sort((a,b)=>a.Z-b.Z);// vệt quay vẽ dưới hai nhân vật
      if(u<.5){const p=ch(0,0,1.0);g.save();fade(1-u*2);for(let i=0;i<3;i++){const a=wt*1+i*2.1;g.beginPath();g.ellipse(p[0],p[1]+40,430+44*i,150+18*i,0,a,a+1.1);pen('#ffffff88',7)}g.restore()}L.forEach(l=>l.f())}
  else{const p=ch(0,0,1.05);for(let i=0;i<4;i++)shock(p[0],p[1],mg-i*.2,{r:1500,c:['#ffffff','#ffe88f','#8fe9ff','#ff9fd0'][i],w:60,dur:1.3});const q=1+.13*sin(mg*26)*exp(-mg*2.4);at(p[0],p[1],0,q,2-q);hoMat(0,0,205,{smile:.8,open:mg<1?.8:.2,mood:mg<.8?1:0,look:[.6*sin(s.t*4)*exp(-mg),0],shut:mg<.6?0:undefined});done();dim(clamp(1-mg*5),'#ffffff')}
  done();vignette(.28,'#22052e')},

'ligo'(s){const nh=s.at('nhỏ hơn'),bat=s.at('bắt được'),ct=s.at('chạm tới'),z=s.on('nhỏ hơn hạt nhân',.6,.3,inOut)*(1-s.on('Vậy mà',.5,.2,inOut)),song=bump(s.t,ct-.5,ct,s.d,s.d+1),ph=s.t*9,dl=9*song*sin(ph);
  camera(960,540+6*song*sin(ph*1.3),1+.03*s.p);bg('#2fa8e8','#a8e6ff','#fff6c8');glow(300,150,360,'#fff8d0',.9);dot(300,150,66,'#fffbe0');clouds(6,{y0:60,y1:240});
  // sóng quét ngang trời xuống đất
  for(let i=0;i<7;i++){const q=frac(s.t*.42+i/7);if(song>0){g.save();fade(song*.55*sin(q*PI));g.beginPath();g.ellipse(1500,-300,300+1900*q,220+1300*q,0,0,TAU);pen(i%2?'#ffffff':'#ffd9f0',20);g.restore()}}
  peaks(560,'#7cb8d8',{n:7,h:200,snow:null,seed:12});hills(560,'#4fb86a',{seed:15,amp:26});g.fillStyle=vgrad(560,1080,'#7fd35a','#3fa84a');g.fillRect(-100,600,W+200,600);for(let i=0;i<9;i++)oval(120+i*230,650+40*(i%3)+260*rand(i),150+90*rand(i),16+14*rand(i),'#5fbf4a',0);for(let i=0;i<16;i++)tree(rand(i)*W*1.05,600+18*rand(i*3),.32+.2*rand(i*5),{seed:i,c:i%2?'#2f9e4f':'#3fb060'});
  // hai cánh tay dài của máy đo: gốc chữ L ở giữa dưới
  const O=[900,850],A=[70+dl*2.2,650+dl*.3],B=[1850+dl*2.2,622-dl*.3],ong=(P,Q,w1,w2)=>{const a=atan2(Q[1]-P[1],Q[0]-P[0])+PI/2,c=cos(a),n=sin(a);poly([[P[0]-c*w1,P[1]-n*w1+14],[Q[0]-c*w2,Q[1]-n*w2+8],[Q[0]+c*w2,Q[1]+n*w2+8],[P[0]+c*w1,P[1]+n*w1+14]],'#2b7a3a88');poly([[P[0]-c*w1,P[1]-n*w1],[Q[0]-c*w2,Q[1]-n*w2],[Q[0]+c*w2,Q[1]+n*w2],[P[0]+c*w1,P[1]+n*w1]],'#dfe6f5');poly([[P[0],P[1]],[Q[0],Q[1]],[Q[0]+c*w2*(c>0?1:1),Q[1]+n*w2],[P[0]+c*w1,P[1]+n*w1]],'#a9b5d6');for(let i=1;i<16;i++){const k=1-pow(1-i/16,1.5),x=lerp(P[0],Q[0],k),y=lerp(P[1],Q[1],k),w=lerp(w1,w2,k);line(x-c*w,y-n*w,x+c*w,y+n*w,'#7f8cb8',lerp(7,3,k))}const f=frac(s.t*1.6);for(let i=0;i<5;i++){const k=1-pow(1-frac(f+i/5),1.5);line(lerp(P[0],Q[0],k),lerp(P[1],Q[1],k),lerp(P[0],Q[0],min(1,k+.1)),lerp(P[1],Q[1],min(1,k+.1)),'#ff2f4f',lerp(15,7,k))}box(Q[0]-34,Q[1]-40,68,56,'#ffffff',6);box(Q[0]+8,Q[1]-40,26,56,'#b9c3e0',6);box(Q[0]-40,Q[1]-50,80,14,'#ff8a3d',4)};ong(O,A,42,15);ong(O,B,42,15);
  box(O[0]-190,O[1]-150,400,230,'#ffffff',12);box(O[0]+90,O[1]-150,120,230,'#c3cde6',12);box(O[0]-206,O[1]-172,432,40,'#ff8a3d',10);for(let i=0;i<3;i++)box(O[0]-160+i*86,O[1]-100,60,56,'#3f8fd6',6);box(O[0]-30,O[1]-10,60,90,'#7a3b1c',6);text(O[0]-60,O[1]-152,'MÁY ĐO',34,{c:'#ffffff',w:900,qa:false});
  // bò gặm cỏ rung theo sóng
  for(const[x,y,sc,d,sd]of[[380,930,1.05,1,1],[1560,880,.85,-1,2],[1250,1010,1.2,1,3]]){at(x+dl*1.6,y,.02*dl*.4,sc*d,sc);softShadow(0,74,120,14,.3);for(const q of[-62,-30,38,68])box(q-9,18,18,56,'#fff4e6',6),box(q-9,62,18,14,'#3a2152',4);box(-92,-54,188,96,'#ffffff',42);oval(-40,-26,30,22,'#3a2152');oval(38,4,34,20,'#3a2152');at(110,-46+14*abs(sin(s.t*2+sd))*(1-song));oval(0,0,40,32,'#ffffff');oval(18,10,24,18,'#ffb0b8');dot(14,8,3,'#7a2f4a');dot(26,8,3,'#7a2f4a');for(const q of[-1,1])oval(-22+q*4,-28,16,8,'#3a2152',q*.6);eyes(4,-8,8,{gap:2.7,look:[song>0?.0:.4,song>0?-.7:.5],mood:song>0?1:0,shut:song>0?0:undefined});done();curve(-92,-30,-130,-10,-124+10*sin(s.t*4),30,'#ffffff',9);done()}
  // máy reo: màn hình sóng vọt lên
  const m=s.on('máy đo vẫn',.45,.15,outBack);if(m>0){at(O[0]+10,O[1]-400,0,m);poly([[-40,180],[40,180],[0,226]],'#123a5a');box(-330,-190,660,380,'#123a5a',26);box(-306,-166,612,332,'#06222f',16);for(let i=1;i<6;i++)line(-306,-166+i*55,306,-166+i*55,'#1a5a6a',3);const p=clamp((s.t-s.at('máy đo vẫn')+.0)/1.05),pt=[];for(let i=0;i<=160;i++){const q=i/160;pt.push([-290+580*q,(q<.72?-110*pow(q/.72,2.2)*sin(q*q*70+q*14):-110*exp(-(q-.72)*26)*sin(q*q*70+q*14))])}netPhan(pt,p,{c:'#ffe88f',w:11});const d=diemNet(pt,p);glow(d[0],d[1],60,'#ffe88f',.9);done();for(const d2 of[-1,1]){const w=s.t>bat-.1?sin(s.t*16):0;at(O[0]+10+d2*360,O[1]-590,d2*.2,m);path('M-46 40Q-46-46 0-50Q46-46 46 40Z','#ff3f5e');box(-56,38,112,18,'#7a1c3a',6);for(let i=0;i<3;i++)if(w>0)line(-70+i*70,-70-10*(i===1),-84+i*84,-108-14*(i===1),'#ffe88f',10);done()}}
  tag(1560,300,'2015',{p:s.on('mười lăm',.4,.15)*(1-z)*(s.t<nh?1:0),size:90,b:'#c4243f'});
  // kính phóng: hạt nhân và dấu chấm li ti
  if(z>0){dim(.35*z,'#0a2a4a');at(960,520,0,outBack(z));dot(0,0,410,'#0d1a4a');ring(0,0,410,'#ffd23f',30);ring(0,0,392,'#fff3a0',8);clip(()=>g.arc(0,0,390,0,TAU),()=>{nebula(['#3f2fd0','#1f7fe0'],{seed:3,a:.0});for(let i=0;i<9;i++)ring(0,0,60+i*50+8*sin(s.t*3-i),'#3f5fe055',4);for(let i=0;i<19;i++){const a=i*2.4,r=26*sqrt(i),q=5*sin(s.t*7+i);sphere(-120+cos(a)*r*1.15+q,-20+sin(a)*r*1.15,38,i%2?'#ff5d73':'#5f9bff')}const b=s.on('chục nghìn',.4,.2);if(b>0){at(236,-20,0,b);dot(0,0,4,'#ffffff');ring(0,0,40+8*sin(s.t*6),'#ffe88f',7);line(-22,104,-4,52,'#ffe88f',8);done()}});done();const q=s.on('chục nghìn',.4,.2);if(z>.9){tag(790,250,'HẠT NHÂN NGUYÊN TỬ',{p:1,size:40,b:'#c4243f',r:0});if(q>0)tag(1190,650,'CÚ RUNG',{p:q,size:40,b:'#1b0b3a',r:0})}}
  done()},

'ba-mat-troi'(s){const bh=s.at('biến hết'),c2=s.on('Hai bằng chứng',.55,.3,inOut),e=s.t-bh+.1;if(c2<1){camera(960,540,1.0+.05*s.p);bg('#0a1a6e','#2a4fd0','#3fd0e0');nebula(['#2a7bff','#8a4dff','#3fe0d0'],{seed:151,a:.45});stars({n:120,seed:91});peaks(980,'#2a55c8',{n:7,h:260,seed:12,snow:'#bfe8ff',dx:30*s.t});hills(900,'#1f3fae',{amp:46,seed:3,dx:60*s.t});hills(985,'#16308a',{amp:34,seed:8,dx:110*s.t});
    for(let i=0;i<3;i++){const x=400+i*560,y=520+(i===1?-50:40),st=e-i*.13,q=clamp(st/.55);for(let k=0;k<7;k++){const f=st-k*.17;if(f>0&&f<2.2){g.save();fade(clamp(1.1-f*.5));const n=60;g.beginPath();for(let j=0;j<=n;j++){const a=j/n*TAU,r=60+700*f*(1-f*.12)+16*sin(a*10+f*9);j?g.lineTo(x+cos(a)*r,y+sin(a)*r*.86):g.moveTo(x+cos(a)*r,y+sin(a)*r*.86)}g.closePath();pen(['#fff3a0','#ffd84a','#8ff6ff','#ffffff'][(k+i)%4],26*(1-f*.35)+3);g.restore()}}
      if(q<1){const w=st>0?1+.5*sin(st*60)*(1-q):1;at(x,y,.0,(1-inCubic(q))*(st>0?w:1),(1-inCubic(q))*(st>0?2-w:1));ngoiSao(0,-14*abs(sin(s.t*4+i)),190,{m:'vang',look:[i-1?-(i-1)*.7:0,e>-.8?-.4:.2],mood:e>-.9?1:0,smile:e>-.9?-.2:1,open:e>-.9?.7:.2,shut:e>-.9?0:undefined,seed:i,t:s.t});done()}else{glow(x,y,160*(1-clamp(st-.6)),'#ffffff',.9)}}
    tag(960,930,'3 MẶT TRỜI → SÓNG',{p:min(s.on('ba Mặt Trời',.45,.1),1-c2*5),size:64,b:'#1b0b6e'});done()}
  if(c2>0){g.save();g.beginPath();const e2=c2*1.35;poly2([[0,0],[W*e2,0],[W*e2-W*.3,H],[0,H]]);g.clip();bg('#1b5c54','#123f3c');for(let i=0;i<10;i++){g.save();fade(.05);oval(rand(i+9)*W,rand(i*3+4)*H,400,90,'#fff',-.35);g.restore()}
    const d1=clamp((s.t-s.at('Hai bằng chứng')+.05)/.9),d2=clamp((s.t-s.at('Hai bằng chứng')-.35)/.9);netPhan(vongTron(480,400,330,170,-.2,50),d1,{w:14});netPhan(vongTron(270,440,50,50,0,20),d1*2-1,{w:11});if(d1>.8){const a=s.t*2.2,p=[480+cos(a)*330*cos(-.2)-sin(a)*170*sin(-.2),400+cos(a)*330*sin(-.2)+sin(a)*170*cos(-.2)];dot(p[0],p[1],46,'#17504a');netPhan(vongTron(p[0],p[1],42,42,0,16),1,{w:11});for(let i=0;i<8;i++){const q=i/8*TAU;line(p[0]+cos(q)*56,p[1]+sin(q)*56,p[0]+cos(q)*72,p[1]+sin(q)*72,'#fff6e0',8)}}
    netPhan(Array.from({length:120},(_,i)=>{const q=i/119;return[1090+680*q,400-190*pow(min(1,q/.74),2)*(q<.74?1:exp(-(q-.74)*20))*sin(q*q*46+q*8+s.t*0)]}),d2,{w:14});
    for(let i=0;i<2;i++){const q=clamp((s.t-s.at(i?'nét liền':'phấn trắng')+.15)/.4),x=[480,1430][i];if(q>0)netPhan([[x-90,700],[x-20,770],[x+120,600]],q,{c:'#7dffb0',w:30})}line(960,150,960,860,'#ffffff33',6);
    box(-100,960,W+200,200,'#8f4a22');box(-100,960,W+200,28,'#e79a55');for(let i=0;i<4;i++)box([150,300,1560,1700][i],936,100,28,['#ff8fa8','#ffd23f','#6fd8ff','#fff9ea'][i],13);const vx=outBack(clamp((s.t-s.at('Hai bằng chứng')-.1)/.5));tay(960,lerp(1250,846,vx),1.15,{look:[sin(s.t*2.4),-.6],smile:1,open:.35,lh:[-120,-72+10*sin(s.t*9)],rh:[120,-72+10*sin(s.t*9+2)],mood:0});phanVien(960+138,770+10*sin(s.t*9+2),1.3,.4);g.restore()}},

'chu-den'(s){const dt=s.at('đen thật'),mo2=s.on('Nhưng quanh nó',.95,.05,inOut),ch=s.at('chói nhất'),cx=960,cy=440,k2=s.on('chói nhất',.35,.3);bg(mix('#1b0b3a','#3a0a1e',mo2),mix('#2a1250','#8a1f1a',mo2),mix('#3a1a5e','#ff6a1f',mo2));camera(960,540,1+.07*mo2+.012*sin(s.t*30)*k2*.3);
  if(mo2>0){g.save();fade(mo2);nebula(['#ff5a1f','#ffb03a','#c4283f'],{seed:161,a:.5});rays(cx,cy,{c:'#ffe9a0',a:.28*mo2,n:20,sp:.03});for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.6),a=rand(i*3)*TAU;g.save();fade(mo2*(1-q));dot(cx+cos(a)*(260+700*q),cy+sin(a)*(140+420*q),12*(1-q)+4,'#ffe06a');g.restore()}hoDen(cx,cy,150,{inc:79,rot:-.1,t:s.t*1.4,sp:1.3});g.restore();}
  // rèm nhung có khoét tròn, ngôi sao sân khấu là một khối đen
  for(const d of[-1,1]){const dx=d*1080*mo2;g.save();g.beginPath();g.rect(d<0?-200:cx,-100,cx+200,1100);if(1){g.moveTo(cx+158,cy);g.arc(cx,cy,158,0,TAU,true)}g.translate(dx,0);g.beginPath();if(d<0){g.moveTo(-200,-100);g.lineTo(cx+3,-100);g.lineTo(cx+3,900);g.lineTo(-200,900)}else{g.moveTo(cx-3,-100);g.lineTo(W+200,-100);g.lineTo(W+200,900);g.lineTo(cx-3,900)}g.closePath();g.clip();for(let i=0;i<13;i++){const x=(d<0?cx-(i+1)*92:cx+i*92),w=92,sw=8*sin(s.t*1.6+i)*(1+3*mo2);box(x+sw-3,-100,w+8,1000,i%2?'#5a1fb0':'#6d2bd0');box(x+sw+w*.6,-100,w*.34,1000,'#3f1490')}box(-200,846,2400,54,'#ffd23f');for(let i=0;i<44;i++)line(-180+i*50,896,-184+i*50,930,'#e0a02f',9);g.restore()}
  if(mo2<1){dot(cx,cy,164*(1),'#ffd23f');hoDen(cx,cy,150,{dia:0,vien:.6});const q=s.on('đen thật',.35,.1);if(q>0)for(let i=0;i<5;i++)spark(cx+[-230,220,-190,250,0][i],cy+[-120,-150,130,90,-230][i],30*q*(.6+.4*sin(s.t*7+i)),'#ffffff')}
  path2(()=>{g.moveTo(-100,-60);g.lineTo(W+100,-60);g.lineTo(W+100,60);for(let i=12;i>=0;i--)g.arc(i*160,60,80,0,PI);g.closePath()},'#4a168f');for(let i=0;i<13;i++)path2(()=>{g.arc(i*160,60,80,0,PI)},i%2?'#7a35e0':'#5f24ba');box(-100,30,W+200,18,'#ffd23f');
  box(-100,900,W+200,300,mix('#3a1a5e','#7a2a2a',mo2));box(-100,900,W+200,16,mix('#8a5ad0','#ffb060',mo2));for(let i=-8;i<=8;i++)line(960+i*150,916,960+i*330,1100,mix('#2a1048','#5a1a1e',mo2),5);if(mo2>0)clip(()=>g.rect(-200,900,2400,400),()=>glow(cx,900,900,'#ffb03a',.35*mo2));
  // Tẩy kéo dây rèm rồi lóa mắt, đeo kính râm
  const keo=clamp(s.on('Nhưng quanh nó',.7,.25)),TX=1560,TY=850,dy=lerp(-90,40,keo),kr=outBack(clamp((s.t-ch+.25)/.3));if(mo2<1){line(TX-150*0+128*1.35,-60,TX+128*1.35,TY+dy*1.35,'#ffd23f',13);path2(()=>{g.moveTo(TX+160,TY+dy*1.35);g.lineTo(TX+186,TY+dy*1.35);g.lineTo(TX+196,TY+60+dy*1.35);g.lineTo(TX+150,TY+60+dy*1.35)},'#ff5d73')}
  tay(TX,TY,1.35,{look:mo2>.3?[-.8,-.5]:s.t<dt?[.2,-.5]:[-.8,-.5],mood:mo2>.4&&kr<=0?1:s.t<dt?-.4:0,smile:kr>0?1:.4,open:mo2>.4&&kr<=0?.8:.15,shut:mo2>.45&&kr<=0?.75:undefined,lh:mo2>.4&&kr<.5?[-60,-62]:[-150,10+10*sin(s.t*5)],rh:mo2<.9?[128,dy]:[138,-40+16*sin(s.t*7)],rot:.12*keo*(1-mo2),hat(){if(kr>0){const y=lerp(-150,-38,kr);for(const d of[-1,1])box(d*36-32,y-20,64,40,'#12062e',13),line(d*36-14,y+8,d*36-2,y-10,'#ff9a2a',6);line(-10,y-8,10,y-8,'#12062e',8)}}});
  done();vignette(.3*(1-mo2)+.1,'#0d0420')},

'bung-binh'(s){const cv=s.at('Chúng chạy'),xm=s.on('như xe máy',.9,.2),cx=960,cy=500;camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(s.t/2))+.0);bg('#ff9a5a');
  // thành phố nhìn chếch từ trên
  stamp('bb-nen',-160,-160,2240,1400,()=>{box(0,0,2240,1400,'#f0885a');for(let r=0;r<8;r++)for(let i=0;i<13;i++){const x=i*180+(r%2)*60-40,y=r*176-20;if(hypot((x-1050)/1.75,y-600)<560)continue;const c=['#ffcf5a','#ff6f7a','#5fc0d6','#a37cf0','#7fd38a'][floor(rand(i*3+r*7)*5)],h=60+70*rand(i+r*5);box(x+16,y+26,140,120,'#a8483a',6);box(x,y-h*.4,140,120,lite(c,.12),6);box(x,y+120-h*.4,140,h*.5+10,dark(c,.22),4);for(let q=0;q<3;q++)box(x+16+q*42,y+128-h*.4,24,h*.26,'#ffe9a0',3);if((i+r)%3===0){box(x+20,y-h*.4+18,44,34,'#8fa6bd',8)}if((i+r)%4===1)dot(x+100,y+30,24,'#2f9e5a')}});
  const duong=(x,y)=>{const a=atan2(y-cy,x-cx);line(cx+cos(a)*430,cy+sin(a)*250,x,y,'#4a2a5e',190);line(cx+cos(a)*430,cy+sin(a)*250,x,y,'#5a3570',170);g.setLineDash([46,40]);line(cx+cos(a)*430,cy+sin(a)*250,x,y,'#ffe88f',8);g.setLineDash([])},C=[[-160,40],[2080,60],[-160,1100],[2080,1080]];C.forEach(p=>duong(...p));
  oval(cx,cy+16,740,450,'#3a1f4e');oval(cx,cy,740,440,'#5a3570');g.setLineDash([50,40]);for(const r of[.55,.76]){g.beginPath();g.ellipse(cx,cy,740*r,440*r,0,0,TAU);pen('#ffe88f88',7)}g.setLineDash([]);
  // cả đĩa nóng dần
  if(xm>0){g.save();fade(xm*.0);g.restore()}for(let i=0;i<5;i++){g.save();fade(.34+.2*xm);g.beginPath();g.ellipse(cx,cy,300+i*96,(300+i*96)*.594,0,s.t*(2.4-i*.35)+i,s.t*(2.4-i*.35)+i+3.4);pen(['#fff3a0','#ffd84a','#ff9a2a','#ff6a2a','#d6382f'][i],26);g.restore()}
  oval(cx,cy+14,228,140,'#2a1246');oval(cx,cy,228,136,'#3f8f4a');oval(cx,cy,190,110,'#57b85c');glow(cx,cy-40,190,'#ff9a2a',.6);
  const it=[];const RR=[300,410,530,650];for(let i=0;i<30;i++){const L=i%4,r=RR[L]+14*sin(i*3+s.t*3),a=i*.84+s.t*[1.5,1.12,.86,.66][L]*(1-.18*(sin(s.t*2+i)>.6));it.push([cx+cos(a)*r,cy+sin(a)*r*.594,a,i])}
  // từ bốn ngả đường, xe lao tới rồi buộc phải nhập làn
  for(let i=0;i<8;i++){const p=C[i%4],q=frac(s.t*.32+i*.29),a0=atan2(p[1]-cy,p[0]-cx),ex=cx+cos(a0)*690,ey=cy+sin(a0)*410;if(q<.72){const k=q/.72;it.push([lerp(p[0],ex,k),lerp(p[1],ey,k),p[0]<cx?-PI/2:PI/2,40+i])}}
  it.push([cx,cy,0,99]);it.sort((a,b)=>a[1]-b[1]).forEach(([x,y,a,i])=>{if(i===99){hoDen(cx,cy-46,118,{dia:0,vien:1.3});return}const dir=i>=40?(a<0?1:-1):(-sin(a)>0?1:-1),z=.8+.45*((y-60)/900),h=['#ff3f5e','#2ec4b6','#3f7bff','#ffd23f','#a86cff'][i%5];softShadow(x,y+4,100*z,12,.35);at(x,y+3*sin(s.t*20+i),.0,dir*z,z);xeMay(0,0,1,{c:h,t:s.t+i*.1,khoi:i%2===0});const f=FOLK[i%5];limb(-8,-112,22,-64,34,34,-1,f.leg,17);box(-34,-186,46,80,f.top,18);limb(-6,-164,34,-150,30,30,1,dark(f.top,.15),13);dot(0,-210,30,f.skin);path2(()=>{g.arc(0,-216,34,PI*.98,TAU*1.02);g.closePath()},['#ffffff','#ff5d73','#ffd23f'][i%3]);box(-6,-220,44,9,'#2a1246',4);dot(14,-206,4,'#1b0b3a');if(i%5===2)line(6,-192,18,-196,'#7a2f4a',4);done()});
  // tiếng còi
  for(let i=0;i<4;i++){const q=frac(s.t*.8+i*.27),x=[430,1480,620,1330][i],y=[330,300,860,820][i];if(s.t>cv){g.save();fade(sin(q*PI));for(let k=0;k<3;k++)ring(x,y,26+k*22+20*q,'#ffffff',8,-.7,.7);g.restore()}}
  leafy(-10,1150,1.1,.5,{a:'#1c6b4a',b:'#2fae66'});leafy(1940,1150,1.1,-.5,{a:'#1c6b4a',b:'#2fae66'});done()},

'chen-nong'(s){const nong=s.on('thì nóng',.8,.3),td=s.on('hàng triệu độ',.5,.2),tx=s.at('tia ích'),x=s.on('tia ích',.3,.45);const q0=smooth(s.t/s.d);bg(mix('#7a1440','#c4301f',nong),mix('#c4283f','#ff8a1c',nong),mix('#ff7a3d','#ffe06a',nong));
  camera(960+6*sin(s.t*40)*nong,540,1.03);
  // năm làn khí chạy khác tốc độ, làn trong nhanh hơn, cọ vai nhau
  const m=[['#5a0f3a',.5],['#8a1a3f',.8],['#c4283a',1.15],['#f0531f',1.6],['#ff9a2a',2.2]];for(let L=0;L<5;L++){const y=130+L*195,h=230,c=mix(m[L][0],['#d6382f','#f0531f','#ff8a1c','#ffbe3a','#ffe88f'][L],nong);path2(()=>{g.moveTo(-60,y-60);for(let i=0;i<=20;i++)g.lineTo(-60+i*104,y-56+16*sin(i*1.1+s.t*5*m[L][1]+L));g.lineTo(2080,y+h);g.lineTo(-60,y+h);g.closePath()},c);for(let i=0;i<9;i++){const X=((i*260+rand(i+L*9)*160+s.t*330*m[L][1])%2340)-200;box(X,y+18+70*rand(i*3+L),170+90*rand(i),12,lite(c,.28),6)}}
  const X0=L=>i=>((i*322+L*170+190*rand(i*3+L*7)+s.t*330*m[L][1])%2576)-300;for(let L=0;L<5;L++)for(let i=0;i<8;i++){const X=X0(L)(i),y=165+L*195+90*(rand(i*5+L)-.5),r=78+52*rand(i*9+L*3),c=mix(['#b8326a','#d6446a','#ff5f5a','#ff8a3d','#ffb84a'][L],['#ff7a3d','#ff9a3d','#ffbe4a','#ffd86a','#fff0a0'][L],nong),e=1+.07*sin(s.t*13+i*2+L);at(X,y+7*sin(s.t*15+i*3+L),.08*sin(s.t*9+i),e,2-e);blob(0,8,r,dark(c,.25),{seed:i+L*7,amp:.06});blob(0,0,r*.95,c,{seed:i+L*7,amp:.06});oval(-r*.4,-r*.5,r*.26,r*.12,lite(c,.5),-.5);const b=(i+L)%3;eyes(6,-10,16,{gap:2.6,look:[.7,b?.4:-.6],mood:nong>.3?(b?-1:1):-.3,seed:i*.3+L});mouth(6,24,28,{smile:nong>.3?-.5:.2,open:nong*(b?.7:.35)});if(nong>.4)for(let k=0;k<2;k++){const f=frac(s.t*1.3+k*.5+i*.2);g.save();fade(1-f);path2(()=>{const a=-r*.8+k*r*1.6,b2=-40-60*f;g.moveTo(a,b2-20);g.quadraticCurveTo(a+15,b2+8,a,b2+10);g.quadraticCurveTo(a-15,b2+8,a,b2-20)},'#bff6ff');g.restore()}done()}
  // tia lửa ở đường ranh hai làn
  for(let L=0;L<4;L++)for(let i=0;i<9;i++){const f=frac(s.t*2.1+i*.13+L*.31),X=rand(i+L*11+floor(s.t*2.1+i*.13+L*.31))*W,y=275+L*195;if(nong>.1){g.save();fade(nong*(1-f));for(let k=0;k<5;k++){const a=-PI+k*.75;line(X+cos(a)*20*f,y+sin(a)*20*f,X+cos(a)*(40+70*f),y+sin(a)*(40+70*f),k%2?'#ffffff':'#fff3a0',9*(1-f)+2)}g.restore()}}
  // nhiệt kế vọt vỡ
  const n=outBack(clamp((s.t-.25)/.5));at(1660,560,.05,n);box(-62,-400,124,640,'#ffffff',62);dot(0,270,118,'#ffffff');dot(0,270,92,'#ff2f4f');box(-34,-370,68,600,'#ffd9e0',34);const hh=lerp(120,620,nong*.7+td*.3);box(-34,240-hh,68,hh,'#ff2f4f',30);for(let i=0;i<9;i++)line(40,190-i*62,62,190-i*62,'#c4283f',7);eyes(0,262,22,{gap:2.6,look:[0,-.6],mood:1,shut:0});mouth(0,308,34,{smile:-.5,open:.6});done();if(td>0)for(let i=0;i<14;i++){const f=frac(s.t*1.4+i/14);dot(1660+(rand(i)-.5)*260*f+20,170-240*f+420*f*f,17*(1-f)+4,'#ff2f4f')}
  if(td>0&&x<=0)tag(960,930,'HÀNG TRIỆU ĐỘ',{p:td,size:70,b:'#5a0f2a'});
  // tia X soi Cục Tẩy: bên trong có xương
  if(x>0){g.save();fade(x);poly([[-60,-60],[W+60,-60],[W+60,H+60],[-60,H+60]],'#061a3ae6');for(let i=0;i<9;i++){g.save();fade(.22);const a=s.t*.6;poly([[960,-300],[-300+i*320+60*sin(a+i),1200],[-160+i*320+60*sin(a+i),1200]],'#6fd8ff');g.restore()}box(480,150,960,790,'#02102a',30);box(480,150,960,790,'#0f3a6a55',30);g.beginPath();g.roundRect(480,150,960,790,30);pen('#8fe9ff',14);const bn=10*sin(s.t*30)*(1-clamp(s.t-tx));at(960+bn,560,.04*sin(s.t*4),2.35);g.save();fade(.34);g.beginPath();g.roundRect(-126,-74,252,146,[40,40,22,22]);fill('#8fe9ff');g.restore();const xw='#e6fbff';box(-96,-6,192,13,xw,7);for(let i=0;i<6;i++){const X=-80+i*32;path2(()=>{g.moveTo(X,0);g.quadraticCurveTo(X-14,34,X+4,58)},xw,9);path2(()=>{g.moveTo(X,0);g.quadraticCurveTo(X-14,-22,X,-46)},xw,7)}for(const d of[-1,1]){dot(d*34,-34,20,'#02102a');ring(d*34,-34,20,xw,7);dot(d*34+7*sin(s.t*3),-34,6,xw);line(d*120,4,d*152,-44-10*sin(s.t*8),xw,9);dot(d*120,4,9,xw);dot(d*152,-44-10*sin(s.t*8),12,xw);for(let k=-1;k<2;k++)line(d*152,-44-10*sin(s.t*8),d*(158+k*3)+k*12,-74-10*sin(s.t*8),xw,5);line(d*46,70,d*46,104,xw,10);line(d*46-6,106,d*46+20,106,xw,9)}for(let i=0;i<6;i++)box(-24+i*8,-12,6,12,'#02102a');done();text(600,860,'TIA X',62,{c:'#8fe9ff',w:900,qa:x>=1});g.restore()}done()},

'bep-khoe'(s){const mk=s.at('Cùng một ký'),nha=s.at('nhả ra'),l=s.on('gấp hơn mười lần',.45,.1),a1=clamp((s.t-mk-.9)/.4),a2=smooth((s.t-nha+.25)/.7),rung=a2*5*sin(s.t*55);camera(960+rung,lerp(540,500,a2),1);bg('#2ec4b6','#a8f0d0');
  for(let x=-1;x<15;x++)for(let y=-3;y<7;y++){const c=(x+y)%2?'#4fd2c2':'#6fdfcc';box(x*140-20,y*110+10,132,102,c,8)}box(-200,700,2400,500,'#ffe0a0');box(-200,700,2400,26,'#ffffff');box(-200,900,2400,400,'#e07a4a');for(let i=0;i<14;i++)box(i*170-180,920,150,240,'#f09a62',10);
  // kệ gia vị phía sau
  box(560,250,800,20,'#a4551f',6);for(let i=0;i<8;i++){const x=600+i*92,h=80+30*rand(i);box(x,250-h,62,h,['#ff5d73','#ffd23f','#8a6cff','#3f7bff','#ff8a3d'][i%5],10);box(x+6,238-h,50,18,'#7a3b1c',5)}
  const bepV=(x,c)=>{box(x-250,720,500,220,c,20);box(x-250,720,500,40,lite(c,.3),16);for(let i=0;i<3;i++){dot(x-150+i*150,860,34,'#ffffff');line(x-150+i*150,860,x-150+i*150+20*cos(s.t+i),860-26,'#2a1246',8)}box(x-150,690,300,34,'#2a1246',8);for(let i=-2;i<=2;i++)line(x+i*60,690,x+i*60,660,'#2a1246',12)};bepV(480,'#ffb03a');bepV(1440,'#3a2468');
  // chủ bếp: Mặt Trời và hố đen
  if(a2>0)glow(1440,400,620*a2,'#fff3a0',.6);ngoiSao(150,560,120,{m:'vang',look:[a2>.3?.9:.6,a2>.3?-.3:.4],mood:a2>.3?1:0,open:a2>.3?.7:.1,smile:a2>.3?-.1:.8,t:s.t,seed:2});hoMat(1762,585,104,{look:[-.8,.1+.3*sin(s.t)],mood:-.7,smile:1,open:.2+.3*a2*abs(sin(s.t*8)),t:s.t});
  // nguyên liệu 1 kg rơi vào hai lò
  for(const X of[480,1440]){const y=lerp(-140,640,inCubic(clamp((s.t-mk-.1)/.75)))-0,q=1-clamp((s.t-mk-.95)/.35);if(s.t>mk+.05&&q>0){at(X,y,.06*sin(s.t*8),q);path('M-70 60L-52-40H52L70 60Z','#5b6a94');path('M20-40H52L70 60H30Z','#414d72');ring(0,-56,26,'#5b6a94',14);text(0,18,'1 kg',42,{c:'#ffffff',w:900,qa:s.t<mk+.85&&s.t>mk+.5});done()}}
  // lửa Mặt Trời: đều và nhỏ; lửa hố đen: thổi bay cái nồi
  const f1=.35+.45*a1;for(let i=0;i<4;i++)flame(390+i*60,680,f1*(1+.15*(i%2)),{seed:i,t:s.t});at(480,lerp(600,580,a1),.012*sin(s.t*20)*a1);path('M-150-110H150L132 30Q0 56-132 30Z','#ff5d73');path('M60-110H150L132 30Q90 44 50 46Z','#c4283f');box(-168,-126,336,26,'#ff9aa8',12);box(-20,-158,40,34,'#2a1246',10);box(-200,-90,50,22,'#2a1246',10);box(150,-90,50,22,'#2a1246',10);done();if(a1>0)for(let i=0;i<3;i++)smoke(420+i*60,450,{n:5,h:150,w:22,c:'#ffffff',sp:.4});
  const H2=lerp(.4,1,a1)+4.6*a2;for(const i of[0,6,1,5,2,4,3]){const h=H2*(1-.13*abs(i-3))*(1+.1*sin(s.t*20+i*2));at(1290+i*50,690,0,lerp(.5,1.5,a2)*(1-.08*abs(i-3)),h*.78);flame(0,0,1,{seed:i+5,t:s.t,c:i%2?['#2f6fff','#6fd0ff','#ffffff']:['#ff3f1f','#ffb02a','#fff6c0']});done()}
  const by=lerp(590,250,outBack(a2))-0+10*sin(s.t*30)*a2;at(1440,by,.09*sin(s.t*17)*a2+.02);path('M-150-110H150L132 30Q0 56-132 30Z','#3f7bff');path('M60-110H150L132 30Q90 44 50 46Z','#1f4fb8');box(-200,-90,50,22,'#2a1246',10);box(150,-90,50,22,'#2a1246',10);eyes(0,-46,22,{gap:3,look:[0,.8],mood:a2,shut:a2>.2?0:undefined});mouth(0,-6,40,{open:a2*.8,smile:a2>.2?-.4:.6});done();at(1440+190*a2,by-150-170*a2,.8*a2+.2*sin(s.t*9)*a2);box(-168,-14,336,26,'#8fb4ff',12);box(-20,-46,40,34,'#2a1246',10);done();if(a2>0)for(let i=0;i<14;i++){const f=frac(s.t*1.5+i/14);dot(1440+(rand(i)-.5)*620*f,by-120-260*f+320*f*f,18*(1-f)+5,i%2?'#ffd84a':'#8fe9ff')}
  if(l>0){tag(960,560,'HƠN 10 LẦN',{p:l,size:82,b:'#c4183f'})}done()},

'chuan-tinh'(s){const sh=s.at('sáng hơn'),lui=inOut((s.t-.7)/1.9),k=lerp(2.5,1,lui)*(1+.35*s.on('Người ta gọi',1.3,.2,inOut)),day=s.on('Người ta gọi',1.3,.2,inOut),j=s.on('ăn khỏe',.9,.1),ct=s.on('chuẩn tinh',.45,.15),cx=960,cy=540;bg('#020a3a','#0a2a8f','#1fa0e0');nebula(['#1f7fe0','#3fd0ff','#5a3bff'],{seed:171,a:.5});stars({n:200,seed:101});camera(cx,cy,k);
  thienHa(cx,cy,980,.42,-.22,{quay:s.t*.07,c:['#8fd8ff','#ffffff','#c8b0ff','#5fb0ff'],loi:'#e6fbff',key:'ct',N:1800,a:.95});
  // hai tia phụt
  if(j>0)for(const d of[-1,1]){at(cx,cy,-.22+(d<0?0:PI));for(let L=0;L<4;L++){const w=[150,96,52,20][L],h=1000*j;g.save();fade([.25,.4,.7,1][L]);path2(()=>{g.moveTo(-12,0);g.quadraticCurveTo(-w*.35,-h*.5,-w*(1+.08*sin(s.t*9+L)),-h);g.lineTo(w*(1+.08*sin(s.t*8+L)),-h);g.quadraticCurveTo(w*.35,-h*.5,12,0);g.closePath()},['#2f6fff','#5fc8ff','#b8f0ff','#ffffff'][L]);g.restore()}for(let i=0;i<9;i++){const f=frac(s.t*.9+i/9);dot((rand(i)-.5)*200*f,-960*f*j,9+16*f,'#ffffffcc')}done()}
  const nh=1+.08*sin(s.t*11);rays(cx,cy,{c:'#dff8ff',a:.3*smooth((s.t-sh+.3)/.6),n:22,sp:.05});glow(cx,cy,420*nh,'#8fe9ff',.8);glow(cx,cy,210*nh,'#ffffff',.9);hoDen(cx,cy,62,{inc:77,rot:-.22,mau:LAM,t:s.t*2,sp:1.6});
  // các ngôi sao láng giềng chói mắt, giơ tay che, đeo kính râm
  const che=smooth((s.t-sh+.1)/.4),V=[[300,300,80,'vang'],[1640,330,92,'cam'],[330,830,96,'cam'],[1600,840,84,'vang'],[620,190,50,'lam'],[1330,900,54,'lam'],[140,560,58,'vang'],[1800,600,56,'lam']];V.forEach(([x,y,r,m],i)=>{const q=outBack(clamp((s.t-1.3-i*.09)/.4));if(q<=0)return;const a=atan2(cy-y,cx-x),X=x-cos(a)*(18*che*(1+sin(s.t*12+i)*.3)-150*day),Y=y-sin(a)*(18*che-110*day);ngoiSao(X,Y+6*sin(s.t*2+i),r*q,{m,look:[cos(a),sin(a)],mood:che>.4?1:0,smile:che>.4?-.3:.7,open:che*.4,shut:che>.4&&i%2?.7:undefined,seed:i,t:s.t,hao:.35,my:che>.3&&i%2===0?R=>{for(const d of[-1,1])box(d*R*.28-R*.23,-R*.2,R*.46,R*.3,'#0a0a3a',R*.1);line(-R*.08,-R*.1,R*.08,-R*.1,'#0a0a3a',R*.07)}:0});if(i%2){const d=cos(a)>0?1:-1;limb(X+d*r*.8,Y+r*.35,X+d*r*.75,Y-r*.25*che-10,r*.6,r*.6,-d,'#ff9a2a',r*.14);dot(X+d*r*.75,Y-r*.25*che-10,r*.16,'#ffffff')}});
  done();if(ct>0)tag(960,950,'CHUẨN TINH',{p:ct,size:84,b:'#1f2fae'})},

'be-cong'(s){const N=s.at('Nên phần'),h=s.at('hiện lên'),v=s.on('hiện lên',.6,.45,inOut);bg('#2a0a3e','#7a1f5a','#e0603a');nebula(['#ff8a3d','#c42a8f','#5a2bd9'],{seed:181,a:.45});stars({n:120,seed:111});
  if(v<1){camera(960+500*v,540,1.03+.5*v);g.save();fade(1-v);const cx=850,cy=560,R=150;// nhìn từ bên hông: đĩa là một vạch, sau lưng là bên trái
    glow(cx,cy,560,'#ff8a1c',.35);for(let i=0;i<6;i++){const w=[640,560,480,400,330,270][i];box(cx-w,cy-22+i*3.4,2*w,44-i*6.8,['#7d1440','#c4283a','#f0531f','#ff8a1c','#ffbe3a','#fff3c0'][i],22)}const sau=s.on('khuất sau lưng',.4,.4);if(sau>0){g.save();fade(sau*(.6+.4*sin(s.t*6)));box(cx-660,cy-40,480,80,'#7dffd8',40);g.restore();box(cx-640,cy-22,440,44,'#ffd84a',22);tag(cx-420,cy+130,'PHẦN BỊ KHUẤT',{p:min(sau,1-v*5),size:48,b:'#0f6b5a'})}
    dot(cx,cy,R+12,'#ff9a2a');dot(cx,cy,R,'#06010c');
    // các tia: đáng lẽ đi thẳng, lại vòng qua đỉnh tới mắt người xem
    const mx=1610,my=520,f=q=>{const P=[[cx-430,cy],[cx-330,cy-300],[cx-20,cy-345],[cx+330,cy-245],[mx-120,my-40]];const n=P.length-1;let pt=P.map(p=>p.slice());for(let r=n;r>0;r--)for(let i=0;i<r;i++)pt[i]=[lerp(pt[i][0],pt[i+1][0],q),lerp(pt[i][1],pt[i+1][1],q)];return pt[0]};
    for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<=40;i++){const p=f(i/40);const e=(k-1)*22*sin(i/40*PI);i?g.lineTo(p[0],p[1]+e):g.moveTo(p[0],p[1]+e)}g.setLineDash([26,20]);g.lineDashOffset=-s.t*120;pen('#fff3a066',7);g.setLineDash([]);g.lineDashOffset=0}
    for(let i=0;i<4;i++){const q=frac(s.t*.42+i/4),p=f(q),p2=f(min(1,q+.02)),a=atan2(p2[1]-p[1],p2[0]-p[0]);for(let j=1;j<9;j++){const b=f(max(0,q-j*.012));g.save();fade(.7*(1-j/9));dot(b[0],b[1],26*(1-j/10),'#ffe06a');g.restore()}glow(p[0],p[1],90,'#fff3a0',.8);spark(p[0],p[1],56,'#fffbe0',a);dot(p[0],p[1],25,'#ffffff');eyes(p[0],p[1]-3,8,{gap:2.6,look:[cos(a),sin(a)],shut:0,mood:q>.3&&q<.6?1:0});mouth(p[0],p[1]+11,14,{open:q>.3&&q<.6?.5:.1})}
    // Tí ngồi máy ảnh ở bên phải
    path('M1420 1140L1470 860L1760 830L1990 870V1140Z','#3a0f3e');path('M1470 860L1760 830L1990 870V900L1760 862L1474 890Z','#ff9a5a');ti(1750,720,1.25,{dir:-1,look:[.8,-.2],smile:.8,open:.15,rh:[96,-96],lh:[60,-60],lf:[-30,100],rf:[26,100]});at(1600,585,-.05);box(-60,-52,130,104,'#1b0b3a',14);box(-104,-34,54,68,'#5a4bb0',8);oval(-104,0,14,34,'#8fe9ff');box(-10,-74,50,26,'#1b0b3a',6);dot(48,-30,8,sin(s.t*7)>0?'#ff4f6d':'#7a1c3a');done();line(1600,640,1560,850,'#1b0b3a',12);line(1600,640,1640,850,'#1b0b3a',12);g.restore();done()}
  // chính diện: quầng sáng vồng lên trên đầu
  if(v>0){g.save();fade(v);const cx=960,cy=580,R=175,q=clamp((s.t-h+.35)/1.5);camera(960,540,lerp(1.25,1,v)+.05*seg(s.t,h,s.d));bg('#16042a','#4a0f3a','#b8402a');nebula(['#ff6a2a','#c42a6e'],{seed:183,a:.4});saoCong(cx,cy,380,{n:200,seed:112});g.save();g.beginPath();g.rect(-200,cy-46-40*q,2400,900);if(q>0){const w=PI*.5*(1-smooth(q));g.moveTo(cx,cy);g.arc(cx,cy,900,PI,PI+PI/2-w);g.closePath();g.moveTo(cx,cy);g.arc(cx,cy,900,-PI/2+w,0);g.closePath()}g.clip();hoDen(cx,cy,R,{inc:84,t:s.t,sp:1.3});g.restore();if(q<1){dot(cx,cy,R*.985,'#030007')}if(q<1&&q>0)for(const d of[-1,1]){const w=PI*.5*(1-smooth(q)),a=-PI/2+d*w,r=R*1.32;glow(cx+cos(a)*r,cy+sin(a)*r,150,'#fff3c0',.9);spark(cx+cos(a)*r,cy+sin(a)*r,60,'#ffffff',s.t*3)}
    const vq=s.on('hào quang',.5,.1);if(vq>0){for(let i=0;i<11;i++){const a=-PI+.35+i*(PI-.7)/10,r0=R*1.95+10*sin(s.t*6+i);line(cx+cos(a)*r0,cy+sin(a)*r0,cx+cos(a)*(r0+60*vq),cy+sin(a)*(r0+60*vq),'#ffe88f',13)}tag(960,960,'NỬA SAU HIỆN LÊN TRÊN',{p:vq,size:56,b:'#7a1440'})}done();g.restore()}vignette(.28,'#12021a')},

'anh-dau'(s){const tk=s.at('Tám kính'),ng=s.at('cùng ngắm'),em=s.at('ở thiên hà'),z=s.on('ở thiên hà',.8,.25,inOut),ex=720,ey=1010,R=590;camera(lerp(960,1420,z),lerp(540,330,z),lerp(1,1.55,z));bg('#07123f','#123a8a','#2f8fc0');nebula(['#2a7bff','#3fd0c0','#7a4dff'],{seed:191,a:.42});stars({n:190,seed:121,dx:-s.t*10});
  // M87: đốm mờ có một tia nhỏ
  const gx=1560,gy=250;glow(gx,gy,250,'#ffd9a0',.9);glow(gx,gy,120,'#fff6d8',1);for(let i=0;i<60;i++){const a=rand(i)*TAU,r=230*sqrt(rand(i*3));dot(gx+cos(a)*r,gy+sin(a)*r*.86,2+3*rand(i*7),'#ffe9c8')}at(gx,gy,.95);for(let i=0;i<3;i++){g.save();fade(.6);path2(()=>{g.moveTo(0,-4);g.quadraticCurveTo(120,-10-6*i,250-20*i,-20+7*i);g.lineTo(250-20*i,20-7*i);g.quadraticCurveTo(120,10,0,4)},['#5fc8ff','#a8e6ff','#ffffff'][i]);g.restore()}done();dot(gx,gy,15,'#12021a');ring(gx,gy,18,'#ff8a1c',7);
  // khung ngắm khép lại
  const kh=s.on('cùng ngắm',.8,.0,outBack);if(kh>0){const w=lerp(420,190,kh);for(const a of[-1,1])for(const b of[-1,1]){line(gx+a*w,gy+b*w,gx+a*(w-70),gy+b*w,'#ffffff',10);line(gx+a*w,gy+b*w,gx+a*w,gy+b*(w-70),'#ffffff',10)}}
  // chùm nhìn từ tám chảo
  const vt=Array.from({length:8},(_,i)=>{const a=-PI/2+(i-3.1)*.265;return[ex+cos(a)*(R+6),ey+sin(a)*(R+6),a]});vt.forEach((p,i)=>{const q=clamp((s.t-ng+.05-i*.05)/.5);if(q>0){g.save();fade(.35+.25*sin(s.t*6+i));line(p[0]+cos(p[2])*70,p[1]+sin(p[2])*70,lerp(p[0],gx,outCubic(q)),lerp(p[1],gy,outCubic(q)),i%2?'#8fffe0':'#ffe88f',9);g.restore();const f=frac(s.t*.8+i*.13);if(q>=1)dot(lerp(gx,p[0],f),lerp(gy,p[1],f),11,'#ffffff')}});
  traiDat(ex,ey,R,{look:s.t>ng?[.8,-.8]:[.3*sin(s.t*2),-.5],smile:.9,open:s.t>tk?.12:.35,spin:.1+s.t*.012,mood:0});
  vt.forEach((p,i)=>{const q=outBack(clamp((s.t-tk+.1-i*.12)/.35));if(q>0){const a=atan2(gy-p[1],gx-p[0]),r=p[2]+PI/2;chao(p[0]-cos(p[2])*8,p[1]-sin(p[2])*8,1.35*q,r,s.t>ng?lerp(0,clamp(a-p[2],-1,1.2),smooth((s.t-ng+.1)/.5)):.3*sin(s.t*2+i))}if(q>0&&q<1.0)puff(p[0],p[1],s.t-tk+.1-i*.12,{r:70,seed:i,dur:.6})});
  // tấm ảnh trống lúc mở đầu
  const an=1-s.on('Tám kính',.5,.2);if(an>0){at(lerp(2100,1130,outBack(clamp((s.t+.1)/.5))),lerp(-500,470,an),.08+.03*sin(s.t*2),1);box(-220,-256,460,540,'#04103a66',14);box(-230,-270,460,540,'#ffffff',14);box(-196,-236,392,392,'#20305e',8);text(0,-36,'?',250,{c:'#8fb4ff',w:900,qa:s.t>.5&&an>=1});done()}
  if(z<=0)tag(1500,560,'55 triệu năm ánh sáng',{p:s.on('năm mươi lăm',.45,.1),size:52,b:'#c4243f'});if(z>.7)tag(gx,gy+185,'M87',{p:(z-.7)/.3,size:52,b:'#c4243f'});done()},

'anh-hien'(s){const hi=s.at('ảnh hiện ra'),vl=s.at('Một vòng lửa'),bo=s.at('Bóng ấy'),p=clamp((s.t-hi+.6)/1.7),z=s.on('Một vòng lửa',.9,.1,inOut);
  if(z<1){camera(960,lerp(540,690,z),1+1.5*z);bg('#3a0612','#7a0f1c','#a81f1f');// phòng tối rửa ảnh, đèn đỏ
    for(let i=0;i<12;i++)box(i*180-60,-20,86,800,'#5a0a18');line(960,-20,960,90,'#2a0408',10);path2(()=>{g.moveTo(840,170);g.quadraticCurveTo(960,40,1080,170)},'#2a0408');dot(960,178,46,'#ff6a4a');glow(960,190,620,'#ff3f2f',.55);curve(-60,230,960,330,1980,220,'#ffb0a0',6);for(let i=0;i<7;i++){const x=120+i*280;if(i===3)continue;const y=262+22*sin(i*.9);at(x,y,.05*sin(s.t*1.5+i));box(-80,0,160,196,'#ffd9d0',6);box(-68,14,136,136,'#4a0a18',4);[()=>sun(0,82,34,{halo:1.4}),()=>moon(0,82,46),()=>sphere(0,82,42,'#ff8a5c'),()=>0,()=>thienHa(0,82,66,.5,.3),()=>rock(0,82,44,{seed:3}),()=>sphere(0,82,40,'#ffb03a')][i]();box(-10,-16,20,34,'#d6a02f',4);done()}
    box(-100,760,W+200,400,'#4a0a14');box(-100,760,W+200,20,'#d6483a');// khay thuốc
    path('M500 640H1420L1340 960H580Z','#ffb0a0');path('M540 660H1380L1312 930H608Z','#c43a3a');const w=6*sin(s.t*5);at(960,795+w*.6,.015*sin(s.t*3),1,.72);box(-250,-170,500,340,'#fff1e8',8);box(-226,-150,452,300,'#1a0408',6);clip(()=>g.rect(-226,-150,452,300),()=>anhVong(0,0,78,p));done();for(let i=0;i<5;i++){g.save();fade(.35);curve(570+i*160,850+w,660+i*160,836-w,740+i*160,852+w,'#ffd9d0',6);g.restore()}
    // Tẩy cầm kẹp lắc khay
    tay(300,800,1.35,{look:[.8,.2],mood:p<.6?.5:0,smile:p>.6?1:.1,open:p>.6?.7:0,lh:[-140,30],rh:[150,10+8*sin(s.t*5)],san:0,hat(){box(-130,-86,262,20,'#2a0408',10)}});line(500,812+8*sin(s.t*5),640,770,'#ffd23f',14);line(500,824+8*sin(s.t*5),640,786,'#d6a02f',10);
    tag(1600,560,'2019',{p:min(s.on('mười chín',.4,.1),1-z*5),size:88,b:'#2a0408'});done()}
  if(z>0){g.save();fade(smooth(z*1.6-.4));const c=s.on('Bóng ấy',.6,.1,inOut),R=lerp(300,330,s.p),cx=lerp(960,900,c),cy=520;bg('#0c0205','#1a0508','#2a0a08');glow(cx,cy,1100,'#8a1f0a',.35);anhVong(cx,cy,R,1,{sang:PI*.55+.08*sin(s.t*1.5)});for(let i=0;i<40;i++){const a=rand(i)*TAU+s.t*(.3+.3*rand(i*3)),r=R*(.92+.5*rand(i*5));g.save();fade(.5*abs(sin(s.t*2+i)));dot(cx+cos(a)*r,cy+sin(a)*r,4+7*rand(i*7),'#ffd9a0');g.restore()}
    const bd=s.on('cái bóng đen',.5,.15)*(1-c*.999);if(bd>0){g.save();fade(bd);for(let i=0;i<8;i++){const a=i/8*TAU+s.t*.3,r=R*.62;arrow(cx+cos(a)*40,cy+sin(a)*40,cx+cos(a)*r*.8,cy+sin(a)*r*.8,'#ffffffb0',12)}g.restore()}
    if(c>0){const rb=R*.8;g.setLineDash([30,20]);g.lineDashOffset=-s.t*30;ring(cx,cy,rb,alpha('#ffffff',c),8);g.setLineDash([]);g.lineDashOffset=0;const q=outBack(clamp((s.t-s.at('hai lần rưỡi')+.5)/.5));if(q>0){glow(cx,cy,rb/2.5*1.5*q,'#5fc8ff',.8);dot(cx,cy,rb/2.5*q,'#000000');ring(cx,cy,rb/2.5*q,'#8fe9ff',9)}
      const y1=cy+R+120,th=s.on('Bóng ấy',.7,-.2,outCubic);if(th>0){g.setLineDash([12,12]);for(const d of[-1,1])line(cx+d*rb,cy,cx+d*rb,y1,'#ffffff88',4);g.setLineDash([]);ruler(cx-rb,y1-20,rb*2,'2,5',{p:min(th,q>0?1:.39),up:false,size:50})}if(q>0)ruler(cx-rb/2.5,cy-rb/2.5-26,rb*.8,'1',{p:min(1,q),size:50,c:'#8fe9ff'});
      const TX=1560;callout(TX,330,cx+rb*.72,cy-rb*.7,'CÁI BÓNG',{p:c,size:54,b:'#c4401a'});if(q>0)callout(TX,560,cx+rb/2.5*.9,cy+10,'HỐ ĐEN THẬT',{p:min(1,q),size:54,b:'#1f5fae'});tag(TX,860,'≈ 2,5 LẦN',{p:s.on('hai lần rưỡi',.45,.1),size:88,b:'#5a0f2a'})}g.restore()}},

'loang'(s){const va=s.at('Vậy mà'),cd=s.at('chia đều'),lo=s.at('loãng hơn'),c2=s.on('nếu đem',.6,.3,inOut);
  if(c2<1){const u=s.on('to quá',1.2,.5,inOut);camera(960,540,1);bg('#ff8a4a','#ffc25a','#fff0b0');clouds(5,{c:'#fff3dc',y0:80,y1:420});hills(840,'#e0603a',{seed:4,amp:40});hills(910,'#b8402f',{seed:8,amp:30});city(960,{c:'#8a2a3a',win:'#ffe08a',h:150,seed:4,n:26,lit:.4});box(-100,950,W+200,300,'#6a1a30');
    const R=lerp(230,400,u),cy=lerp(520,470,u);// lực sĩ hố đen nâng tạ
    for(let i=0;i<5;i++)ring(960,cy,R+22+i*20,['#fff3c0','#ffd84a','#ff8a1c','#e0402a','#7d1440'][i],16,s.t*.4+i,s.t*.4+i+5);hoMat(960,cy,R,{look:[.5*sin(s.t*1.4),.4],smile:.8,open:.15,t:s.t});
    const kg=s.on('sáu phẩy năm tỷ',.5,.15,outBack);if(kg>0&&u<1){g.save();fade(1-u);at(960,cy-R-70,0,kg);box(-430,-14,860,28,'#5b6a94',10);for(const d of[-1,1]){box(d*430-44,-120,88,240,'#2a1246',18);box(d*344-30,-90,60,180,'#4a2f7a',14)}done();for(const d of[-1,1])limb(960+d*R*.86,cy-60,960+d*230,cy-R-70,170,170,d*.5,'#0a0414',44),dot(960+d*230,cy-R-70,34,'#ff9a2a');g.restore()}
    tag(960,985,'6,5 TỶ MẶT TRỜI',{p:min(kg,1-c2*5),size:70,b:'#5a0f3a'});for(let i=0;i<5;i++){const a=PI*1.1+i*.2;ngoiSao(250+i*34,870-20*(i%2),30,{m:'vang',hao:.2,seed:i,t:s.t,look:[.8,-.8],mood:1,open:.4})}done()}
  if(c2>0){g.save();g.beginPath();g.arc(960,540,1150*c2,0,TAU);g.clip();const cat=clamp((s.t-cd+.35)/1.1),x2=s.on('loãng hơn',.6,.35,inOut);bg('#4fc3f7','#c8f3ff','#fffbe0');clouds(7,{y0:60,y1:620,a:.95,seed:12});hills(880,'#6fcf5a',{seed:21,amp:36});hills(950,'#4fb04a',{seed:24,amp:26});for(let i=0;i<8;i++)tree(40+i*270,930+20*(i%2),.5+.2*rand(i),{seed:i});
    if(x2<1){g.save();g.translate(-W*x2,0);// cắt hố đen thành từng hộp một mét khối đều nhau
      const n=6,sz=104,tach=cat*30;for(let r=0;r<n;r++)for(let c=0;c<n;c++){const X=960+(c-2.5)*(sz+tach),Y=450+(r-2.5)*(sz+tach*.7),d=hypot(c-2.5,r-2.5);if(d>3.4)continue;at(X,Y+5*sin(s.t*4+r+c)*cat,.04*sin(s.t*3+c*2+r)*cat);box(-sz/2,-sz/2,sz,sz,mix('#0a0414','#6a4fb0',cat*.55),cat*16);if(cat>.3){box(-sz/2,-sz/2,sz,14,'#ffffff44',7);g.beginPath();g.roundRect(-sz/2,-sz/2,sz,sz,16);pen('#ffffffcc',5);for(let k=0;k<3;k++)dot((rand(k+r*7+c)-.5)*70,(rand(k*3+r+c*5)-.5)*70,4,'#ffe88f')}done()}
      if(cat<.2&&cat>=0){eyes(960,410,70,{gap:2.6,look:[0,-.3],mood:1,shut:0});}for(const d of[-1,1])banTay(960+d*(470+60*(1-cat)),450,1.1,d>0?PI:0,'#7b4dff');g.restore()}
    if(x2>0){g.save();g.translate(W*(1-x2),0);// cân một hộp hố đen với một hộp không khí
      const ng=.2*(1-exp(-max(0,s.t-lo)*2.6)*cos((s.t-lo)*5))*(s.t>lo?1:0),px=960,py=360,L=470;softShadow(px,965,260,24,.3);path(`M${px-150} 960Q${px-120} 900 ${px-24} 890L${px-16} ${py}H${px+16}L${px+24} 890Q${px+120} 900 ${px+150} 960Z`,'#ff5d73');dot(px,py,40,'#ffd23f');const A=[px-cos(ng)*L,py-sin(ng)*L],B=[px+cos(ng)*L,py+sin(ng)*L];line(A[0],A[1],B[0],B[1],'#c4283f',28);line(A[0],A[1]-5,B[0],B[1]-5,'#ff9aa8',11);dot(px,py,22,'#ff8a1c');
      [A,B].forEach((p,i)=>{const y=p[1]+330,sw=8*sin(s.t*2+i*2);line(p[0],p[1],p[0]-150+sw,y,'#8a94b8',6);line(p[0],p[1],p[0]+150+sw,y,'#8a94b8',6);box(p[0]-180+sw,y,360,24,'#ffd23f',12);at(p[0]+sw,y-126);if(i)box(-118,-118,236,236,'#bff0ff88',20);else box(-118,-118,236,236,'#3a2468cc',20);const n=i?34:12;for(let k=0;k<n;k++){const a=s.t*(.5+rand(k))+k*2;dot((rand(k)-.5)*190+10*cos(a),(rand(k*3)-.5)*190+10*sin(a),i?9:9,i?['#ffffff','#5fb8ff'][k%2]:'#ffbe3a')}g.beginPath();g.roundRect(-118,-118,236,236,20);pen(i?'#3f9fe0':'#1b0b3a',10);if(i){eyes(0,-14,20,{gap:2.8,look:[-.7,ng>.1?-.6:0]});mouth(0,30,36,{smile:1,open:.3})}else{eyes(0,-14,20,{gap:2.8,look:[.7,ng>.1?.6:0],mood:1,shut:0,bc:'#ffbe3a'});mouth(0,30,36,{smile:-.5,open:.3,c:'#ffbe3a'})}done()});
      tag(A[0],930,'HỐ ĐEN CHIA ĐỀU',{p:x2,size:44,b:'#3a2468',r:0});tag(B[0],1000,'KHÔNG KHÍ',{p:x2,size:44,b:'#1f7fae',r:0});for(let i=0;i<6;i++){const f=frac(s.t*.35+i/6);g.save();fade(.5*sin(f*PI));curve(1100+700*f,240+i*110,1200+700*f,210+i*110,1290+700*f,240+i*110,'#ffffff',9);g.restore()}g.restore()}g.restore()}},

'banh-vong'(s){const nd=s.at('Nhìn từ đây'),bv=s.at('cái bánh vòng'),z=inOut((s.t-nd+.2)/1.5),c2=s.on('Nhìn từ đây',.5,.35,inOut);
  if(c2<1){camera(960,540,1.02+.04*s.p);bg('#8a5cf0','#b98aff','#e6c8ff');for(let i=0;i<15;i++)box(i*150-60,-20,75,900,'#a678ff55');box(-100,860,W+200,300,'#5a2fae');box(-100,860,W+200,26,'#d9b8ff');
    // tường treo ảnh gia đình: M87* và hố đen nhà mình
    const f2=clamp((s.t-.55)/.5),lac=.12*exp(-max(0,s.t-1.05)*3)*sin((s.t-1.05)*14)*(s.t>1.05);const khung=(x,y,w,rot,fn,c)=>{at(x,y,rot);box(-w/2-22,-w/2-10,w+64,w+64,'#3a1a7a55',10);box(-w/2-32,-w/2-32,w+64,w+64,c,12);box(-w/2-10,-w/2-10,w+20,w+20,'#fff6e0',6);box(-w/2,-w/2,w,w,'#0c0205',4);clip(()=>g.rect(-w/2,-w/2,w,w),fn);done();line(x,y-w/2-34,x,y-w/2-60,'#3a1a7a',6);dot(x,y-w/2-64,9,'#ffd23f')};
    khung(560,400,400,-.02,()=>anhVong(0,0,96,1),'#c98a1c');at(1250,lerp(-700,420,outBack(f2)),lac);khung(0,0,440,0,()=>{anhVong(0,0,112,1,{sang:PI*.1,seed:4});for(const a of[.5,2.6,4.6])glow(cos(a)*112,sin(a)*112,62,'#ffd08a',.75)},'#ff5d73');done();
    tag(560,735,'2019',{p:1-min(1,c2*5),size:54,b:'#7a4a0c',r:0});tag(1250,770,'2022',{p:min(s.on('Ba năm sau',.4,-.3),1-c2*5),size:60,b:'#c4243f',r:0});
    tay(1660,770,1.2,{dir:-1,look:[.7,-.6],smile:1,open:.3,lh:[-140,20],rh:[lerp(130,120,f2),-60+12*sin(s.t*12)*(f2<1)]});box(120,800,170,70,'#ffd23f',12);chauCay(205,800,1.0,1);done()}
  if(c2>0){g.save();g.beginPath();g.rect(0,0,W*c2,H);g.clip();// đêm trên mái, chỉ lên trăng, rồi lao tới Mặt Trăng
    const mx=1290,my=330,K=1+5.2*z*z;const e=smooth(z*1.4);if(z<1){camera(lerp(960,mx,e),lerp(540,my,e),K);bg('#0a1a5e','#2a4fb0','#7fb0e8');stars({n:150,seed:131});glow(mx,my,330,'#fff6d8',.6);moon(mx,my,150);clouds(4,{c:'#6f8fd6',y0:560,y1:700,a:.6});city(900,{c:'#14246e',win:'#ffd978',h:260,seed:31,lit:.4});box(-100,900,W+200,300,'#1f2f7a');box(-100,900,W+200,16,'#5a78d0');folk(0,420,985,1.7,{look:[.7,-.9],rh:[96,-190],open:.4});folk(1,680,1000,1.55,{look:[.7,-.9],lh:[-30,-60],rh:[70,-170],hold(){at(8,-14,-.75);box(-20,-16,110,32,'#ff5d73',8);box(80,-22,30,44,'#ffd23f',5);done()}});done()}
    if(z>.55){g.save();fade((z-.55)/.35);bg('#060a2e','#1a2468','#3a3f9e');stars({n:180,seed:133});camera(960,540,lerp(1.3,1,smooth((z-.55)/.45))+.03*s.p);traiDat(360,270,150,{look:[.8,.5],smile:.7,mood:s.t>bv+1?.5:0,open:.2,spin:.2+s.t*.03});
      path('M-300 1300V860Q300 760 960 790Q1600 800 2220 880V1300Z','#8f88b0');path('M-300 900V860Q300 760 960 790Q1600 800 2220 880V920Q1600 838 960 826Q300 800-300 900Z','#e4dff0');for(let i=0;i<9;i++){const x=90+i*225,y=900+60*rand(i);oval(x,y,70+50*rand(i*3),18+10*rand(i),'#746d98');g.beginPath();g.ellipse(x,y,70+50*rand(i*3),18+10*rand(i),0,.1,PI-.1);pen('#c9c3dc',5)}
      const dx=1060,dy=560,hq=outBack(clamp((s.t-bv+.15)/.45));// bánh vòng phủ đường cam, phát sáng như bức ảnh
      const banh=(X,Y,r,can)=>{glow(X,Y,r*2.3,'#ff9a2a',.55);softShadow(X,Y+r*1.3,r*.9,r*.12,.4);ring(X,Y+r*.06,r*.76,'#b8652f',r*.62);ring(X,Y,r*.76,'#e8a05a',r*.58);const p=[];for(let i=0;i<28;i++){const a=i/28*TAU;p.push([X+cos(a)*r*(1.0+.05*sin(i*2.4)),Y+sin(a)*r*(1.0+.05*sin(i*2.4))-r*.03])}g.save();g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.moveTo(X+r*.5,Y);g.arc(X,Y-r*.02,r*.5,0,TAU,true);g.fillStyle=lgrad(X,Y-r,X,Y+r,'#ff6a2a','#ff9a2a','#ffe06a');g.fill();g.restore();for(let i=0;i<22;i++){const a=i/22*TAU+.1,q=r*(.6+.3*rand(i));at(X+cos(a)*q,Y+sin(a)*q,rand(i*3)*6);box(-r*.07,-r*.02,r*.14,r*.045,['#ffffff','#ff5d73','#8fe9ff','#fff3a0'][i%4],4);done()}ring(X,Y,r*.94,'#ffffff66',r*.04,PI*1.1,PI*1.6)};
      if(hq>0){banh(1150,600,175*hq)}ti(800,lerp(690,680,hq),1.5,{look:[.85,.1],smile:.9,open:s.t>bv?.5:.1,rh:[hq>0?112:80,hq>0?-60:-30],lh:[-88,-60+20*sin(s.t*6)],mood:0});if(s.t>bv+.35)for(let i=0;i<5;i++)spark(1150+[-230,210,-160,250,20][i],590+[-150,-170,170,90,-240][i],34*(.6+.4*sin(s.t*6+i)),'#ffffff');done();g.restore()}
    g.restore()}},

'xoa-den'(s){const x1=clamp((s.t-.12)/.6),gh=clamp((s.t-s.at('tối ở giữa')+.35)/1.5),sg=clamp((s.t-s.at('rực rỡ')+.15)/1),lam=x1<1,z=smooth(s.t/.9);camera(lerp(880,1010,z),lerp(400,530,z),lerp(1.4,1.08,z));sanThuong('toi');phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  // dây đèn lồng bật lên khi chữ mới sáng
  for(let i=0;i<9;i++){const x=60+i*225,y=70+60*sin((i%4)/4*PI);if(i<8)curve(x,y,x+112,y+70,x+225,70+60*sin(((i+1)%4)/4*PI),'#2a1050',5);glow(x,y+34,90,'#ffd84a',.5*sg);oval(x,y+34,24,30,sg>i/12?'#ffb03a':'#8a3f5e')}
  bang(BX,BY,BS,()=>{at(330,0);hinhMoi({sang:sg},s.t);done();chuBang('lo',{moi:1});chuBang('hut',{moi:1});chuBang('mai');chuBang('den',{xoa:max(x1,.001)});g.save();fade(gh>0?.35:1);vetLau(-560,CHU.den[2],220,90,x1,4);g.restore();if(gh>0)chuBang('den',{moi:1,ghi:gh})});
  for(let i=0;i<4;i++)puff(tuBang(-500+i*70,CHU.den[2])[0],tuBang(0,CHU.den[2])[1],s.t-.2-i*.12,{r:66,c:'#ffd9ec',seed:i,rise:10});if(sg>0){const q=tuBang(330,60);g.save();g.globalCompositeOperation='screen';glow(q[0],q[1],330*sg,'#ff9a2a',.2);g.restore()}
  const P=tuBang(-560+300*x1,CHU.den[2]+12*sin(x1*18)),dp=clamp((s.t-.75)/.55);tay(lerp(P[0],1130,outCubic(clamp(dp*1.5))),lerp(P[1],868,inCubic(dp))-60*sin(dp*PI),lerp(.8,1.1,smooth(dp)),{chan:lam?0:1,rot:lam?.14*sin(s.t*28):0,look:lam?[.6,-.2]:[sg>0?.5:-.5,-.75],mood:lam?-1:0,smile:.9,open:lam||sg>.3?.45:0,lh:lam?[-140,-60]:[-130,30],rh:lam?[150,-60+30*sin(s.t*20)]:[128,-50+20*sin(s.t*7)],bui:1,san:dp>=1,hat:s.t>s.at('rực rỡ')?()=>{const y=lerp(-150,-38,outBack(clamp((s.t-s.at('rực rỡ'))/.3)));for(const d of[-1,1])box(d*36-32,y-20,64,40,'#12062e',13),line(d*36-14,y+8,d*36-2,y-10,'#ff9a2a',6);line(-10,y-8,10,y-8,'#12062e',8)}:0});
  if(gh>0&&gh<1){const w=min(640,measure(CHU.den[1],48)),tip=tuBang(-560+w*gh,CHU.den[2]);phanVien(tip[0]+22,tip[1]-32+6*sin(s.t*34),.9,.55)}leafy(-20,1120,1.25,.5,{a:'#2a1450',b:'#5a2a7a'});done()}
});

// ==== src/70-tan.js
// CẢNH 55–65: MÃI MÃI, Hawking, dãy số không, cú lóe, tâm hố đen, đọc lại, kết
KZ.enter({'mai-mai':{type:'fade',len:.45,c:'#062a22'},hawking:{type:'push',dir:'left',len:.5},'sau-bay':{type:'wipe',dir:'left',len:.55},'dang-beo':{type:'fade',len:.45,c:'#0a1a4a'},'chua-thay':{type:'flash',len:.5,c:'#ffffff'},'chinh-giua':{type:'zoom',x:tuBang(330,60)[0],y:tuBang(330,60)[1]*1.08-43,len:.8},'vo-han':{type:'iris',x:960,y:560,len:.55},'dau-hoi':{type:'fade',len:.45,c:'#0a2f3a'},ket:{type:'fade',len:.7,c:'#ffd9b0'}});
TROI.binhminh={t:['#5fa8ff','#ffb3c8','#ffe6a0'],m:'#fff6d0',v:[330,520,96],x:'#c98ac4',g:'#9a68b8',nen:'#f4a878',nd:'#d9805e',tg:'#ffd0a8'};
// số lớn có mũ: vẽ '10' rồi số mũ nhỏ phía trên, trả bề rộng
function luyThua(x,y,co,mu2,size,c,qa=true){const w=measure(co,size,900);text(x-w*.32,y,co,size,{c,w:900,qa});text(x+w*.5,y-size*.36,mu2,size*.55,{c,w:900,qa})}
KZ.film({
'mai-mai'(s){const ca=s.at('Chỗ này'),vd=s.at('Vào được'),day=bump(s.t,ca-.1,ca+.3,vd-.5,vd-.2),z=s.on('Vào được',.8,.3,inOut);camera(lerp(900,1130,z),lerp(540,560,z),lerp(1,1.25,z));bg('#0a4a3c','#1f8a68','#bfe88a');glow(1500,260,430,'#fff6c0',.7);dot(1500,260,92,'#fffbe0');
  // núi, mây, sân đá cổ
  for(let i=0;i<3;i++)peaks(700+i*50,['#2f9a80','#1f7f68','#146450'][i],{n:5+i,h:420-90*i,snow:null,seed:14+i*3});for(let i=0;i<7;i++){g.save();fade(.75);const x=frac(rand(i)+s.t*.012)*2500-300;box(x,560+36*i,430,34,'#e6fff0',17);box(x+90,536+36*i,230,34,'#e6fff0',17);g.restore()}
  box(-200,860,2500,400,'#3f7a5a');box(-200,860,2500,18,'#a8dcA0'.toLowerCase());for(let i=-9;i<=9;i++)line(960+i*160,878,960+i*340,1120,'#2f6248',5);for(const y of[930,1010])line(-200,y,2200,y,'#2f6248',5);tree(80,880,1.8,{c:'#1c8f58',kind:'pine',seed:3});tree(1850,890,1.6,{c:'#23a064',kind:'pine',seed:5});
  // bia đá khắc chữ
  const rg=day*2.5*sin(s.t*40),sx=520;softShadow(sx,900,330,34,.4);box(sx-300,800,600,96,'#6f8a80',10);box(sx-300,800,600,20,'#a8c4b8',10);path(`M${sx-240+rg} 810V330Q${sx+rg} 210 ${sx+240+rg} 330V810Z`,'#8fa89c');path(`M${sx+130+rg} 810V262Q${sx+200+rg} 286 ${sx+240+rg} 330V810Z`,'#6f8a80');for(let i=0;i<6;i++)line(sx-190+i*70+rg,360+90*(i%3),sx-160+i*70+rg,384+90*(i%3),'#7a958a',6);text(sx-20+rg,480,'MÃI',150,{c:'#ffe08a',w:900,qa:day<=0&&z<=0,outline:12,oc:'#4a6258'});text(sx-20+rg,650,'MÃI',150,{c:'#ffe08a',w:900,qa:day<=0&&z<=0,outline:12,oc:'#4a6258'});
  // Tẩy thử xô cái bia
  {const px=lerp(980,sx+300+122,smooth((s.t-ca+.7)/.6));tay(px,858,1.15,{dir:-1,rot:-.16*day,look:day>0?[.7,-.1]:s.t>vd-.3?[-.6,-.8]:[.6,-.6],mood:day>0?-1:0,smile:day>0?-.1:.4,open:day*.3,buoc:day>0?s.t*2.4:s.t<ca-.1&&s.t>ca-.7?s.t*2:0,lh:day>0?[lerp(-150,150,.0),20]:[-150,26],rh:day>0?[122,-20]:[150,26]});if(day>0)for(let i=0;i<3;i++){const f=frac(s.t*1.6+i/3);g.save();fade(1-f);path2(()=>{const a=px+40+i*34,b=760-90*f;g.moveTo(a,b-20);g.quadraticCurveTo(a+15,b+8,a,b+10);g.quadraticCurveTo(a-15,b+8,a,b-20)},'#bff6ff');g.restore()}}
  // cụ hố đen râu bạc ngồi trên mây, đồ bay vào không trở ra
  const hx=1300,hy=560+12*sin(s.t*1.5),R=170;for(let i=0;i<6;i++)dot(hx-230+i*92,hy+R+30+16*sin(i*2+s.t),76,i%2?'#ffffff':'#e0f6e8');hoMat(hx,hy,R,{shut:s.t>vd+.3?undefined:.55,smile:.6,open:s.t>vd?.35+.2*sin(s.t*9):0,look:[-.7,.2],m:['#fff6c0','#ffd84a','#e0a02f'],t:s.t});for(const d of[-1,1])curve(hx+d*18,hy-70,hx+d*50,hy-96,hx+d*88,hy-60,'#ffffff',17);path2(()=>{g.moveTo(hx-96,hy+48);g.quadraticCurveTo(hx,hy+20,hx+96,hy+48);g.quadraticCurveTo(hx+80,hy+190,hx+14*sin(s.t*2),hy+300);g.quadraticCurveTo(hx-80,hy+190,hx-96,hy+48)},'#ffffff');for(let i=-2;i<=2;i++)curve(hx+i*30,hy+90,hx+i*24,hy+170,hx+i*9,hy+240,'#cfe6d8',6);if(s.t>vd)oval(hx,hy+50,30,14+10*abs(sin(s.t*9)),'#7a1c3a');else curve(hx-22,hy+48,hx,hy+60,hx+22,hy+48,'#7a1c3a',7);
  const gx=hx+R+46;line(gx,hy-120,gx+20,hy+280,'#a4551f',18);curve(gx,hy-120,gx-8,hy-184,gx+44,hy-176,'#a4551f',18);dot(gx+4,hy+20,24,'#0a0414');
  for(let i=0;i<7;i++){const q=(s.t-vd+.35-i*.3)/1.1;if(q>0&&q<1){const e=q*q,p=quad([hx-820,300+90*(i%3)],[hx-420,60+120*(i%4)],[hx,hy+40],e);at(p[0],p[1],q*6*(i%2?1:-1),lerp(1.05,.08,e*e));_vatHut[(i*3)%8](1);done()}}
  // đồng hồ cát khổng lồ
  at(1680,730,0,1.05);box(-86,-190,172,26,'#a4551f',8);box(-86,130,172,26,'#a4551f',8);for(const d of[-1,1])line(d*70,-166,d*70,134,'#c9702f',12);path2(()=>{g.moveTo(-56,-164);g.quadraticCurveTo(-56,-60,-8,-18);g.quadraticCurveTo(-56,30,-56,130);g.lineTo(56,130);g.quadraticCurveTo(56,30,8,-18);g.quadraticCurveTo(56,-60,56,-164);g.closePath()},'#e6fff699');const c=s.p*.5;path2(()=>{g.moveTo(-46+18*c,-110+50*c);g.lineTo(46-18*c,-110+50*c);g.quadraticCurveTo(34,-46,0,-20);g.quadraticCurveTo(-34,-46,-46+18*c,-110+50*c)},'#ffd23f');path2(()=>{g.moveTo(-52,130);g.quadraticCurveTo(0,60-90*c,52,130);g.closePath()},'#ffd23f');line(0,-18,0,110,'#ffd23f',5);done();done()},

'hawking'(s){const nd=s.at('ngược đời'),rr=s.at('rò rỉ'),nh=s.at('nhẹ dần'),z=s.on('Theo ông',.8,.35,inOut),v=smooth((s.t-nh+.4)/1.2);camera(lerp(900,1030,z),lerp(540,520,z),lerp(1,1.28,z));bg('#ffe3b0','#ffc98a');
  box(-200,-200,2400,1500,'#b9692f');for(let i=0;i<11;i++)curve(-200,-60+i*120,900,-90+i*124+20*sin(i),2200,-40+i*118,'#a4581f',7);// mặt bàn nhìn từ trên
  for(const[x,y,r,c]of[[180,200,-.3,'#fff8e8'],[1750,240,.24,'#fff1d6'],[230,880,.2,'#fff1d6'],[1790,900,-.2,'#fff8e8']]){at(x,y,r);box(-190,-240,390,490,'#5a2a1244',6);box(-200,-250,390,490,c,6);for(let i=0;i<9;i++)netPhan(Array.from({length:14},(_,k)=>[-160+k*24*(.6+.4*rand(i*3+x)),-200+i*48+9*sin(k*1.7+i*3+x)]),1,{c:'#8a94c4',w:4});done()}
  // tờ giấy xanh vẽ kỹ thuật
  at(960,540,-.015);box(-560,-440,1140,900,'#5a2a1255',10);box(-570,-450,1140,900,'#1f4fae',10);for(let i=-9;i<=9;i++)line(i*60,-440,i*60,440,'#3a6fd0',2);for(let i=-7;i<=7;i++)line(-560,i*60,560,i*60,'#3a6fd0',2);done();
  // công thức chạy ra
  const f=clamp((s.t-.7)/1.6);if(f>0){g.save();g.beginPath();g.rect(440,120,1060*f,200);g.clip();text(960,215,'T = ħc³ / 8πGMk',92,{c:'#cfeaff',w:700,qa:f>=1&&z<=0});g.restore();if(f<1)phanVien(440+1060*f*.93,190+10*sin(s.t*30),1.4,.5,'#7fe0ff')}
  // hố đen nét đứt trên cái cân, rỉ hạt, nổi dần lên
  const cx=960,R=lerp(180,150,v),cy=lerp(560,520,v)+4*sin(s.t*3),kv=clamp((s.t-.25)/1);dot(cx,cy,R,'#0a1a4a');netPhan(vongTron(cx,cy,R,R,0,60,-1.6,-1.6+TAU),kv,{c:'#7fe0ff',w:14,dut:1});if(kv>=1){eyes(cx,cy-24,32,{gap:2.7,look:s.t>rr-.2?[.8*sin(s.t*3),.5]:[0,-.6],mood:s.t>nd?1:0,c:'#e6fbff',iris:'#0a1a4a',shut:s.t>rr-.2?0:undefined});mouth(cx,cy+42,44,{c:'#7fe0ff',smile:s.t>rr-.2?-.3:.5,open:s.t>nd?.4:0})}
  const cn=outBack(clamp((s.t-.5)/.5));at(cx,850,0,cn);box(-240,-60,480,110,'#ffd23f',20);box(-240,-60,480,28,'#fff0a0',16);box(-210,-84,420,28,'#5b6a94',10);dot(0,0,64,'#fff8e8');for(let i=0;i<7;i++){const a=PI*1.1+i/6*PI*.8;line(cos(a)*46,sin(a)*46+8,cos(a)*57,sin(a)*57+8,'#2a1246',5)}const a=PI*lerp(1.82,1.2,v)+.03*sin(s.t*9);line(0,14,cos(a)*48,14+sin(a)*48,'#e0283f',8);dot(0,14,8,'#2a1246');done();if(v<.98)limb(0,0,0,0,1,1,1,'#fff',.01);
  if(s.t>rr-.3)for(let i=0;i<26;i++){const q=frac(s.t*(.35+.3*rand(i))+rand(i*3)),a2=rand(i*7)*TAU,r=R+10+330*q,en=smooth((s.t-rr+.3)/.5);g.save();fade(en*sin(q*PI));const X=cx+cos(a2+.4*q)*r,Y=cy+sin(a2+.4*q)*r*.8;netPhan([[X,Y],[X+cos(a2)*34,Y+sin(a2)*28]],1,{c:'#7fe0ff',w:7});dot(X+cos(a2)*34,Y+sin(a2)*28,8,'#ffffff');g.restore()}
  tag(560,900,'HAWKING · 1974',{p:min(s.on('Xti phần',.45,.1),1-z*4),size:58,b:'#c4243f'});
  // đèn bàn, cốc bút chì, Tẩy ngó sang
  at(1560,430);softShadow(20,40,150,30,.4);dot(0,0,96,'#ffffff');dot(0,0,78,'#7a3b1c');oval(-20,-16,34,20,'#a4551f');ring(106,0,38,'#ffffff',20,-1.2,1.2);done();for(let i=0;i<4;i++){const q=frac(s.t*.35+i/4);g.save();fade(.35*sin(q*PI));dot(1560+20*sin(q*7+i),430-60*q,26+30*q,'#ffffff');g.restore()}
  tay(490,690,1.2,{look:[.8,s.t>nd?-.1:-.6],mood:s.t>nd?1:.2,smile:s.t>nd?-.2:.5,open:s.t>nd&&s.t<nd+1.4?.8:0,rh:[140,-30+10*sin(s.t*5)],lh:[-150,26],rot:-.05+(s.t>nd?.05*sin(s.t*20)*exp(-(s.t-nd)*2):0)});done()},

'sau-bay'(s){const t1=s.at('Hố đen nặng'),m1=s.at('Số một'),ms=s.at('rồi sáu mươi'),tv=s.at('Tuổi vũ trụ'),z=s.on('Số một',1.6,.2,inOut),c3=s.on('Tuổi vũ trụ',.7,.3,inOut);bg('#ff9a5a','#ffcf6a','#fff0b8');const cs=['#ff5d73','#3f7bff','#2ec4b6','#8a6cff','#ff8a3d','#ffd23f'];
  // toa tàu: bánh xe và số không có mặt
  const toa=(x,y,k,i)=>{at(x,y,0,k);const c=cs[i%6];box(-78,40,156,34,'#5a2a4a',10);for(const d of[-1,1]){dot(d*44,82,24,'#2a1246');dot(d*44,82,11,'#ffd23f')}line(78,60,104,60,'#5a2a4a',10);oval(0,-36,66,84,dark(c,.22));oval(-4,-40,62,80,c);oval(-2,-38,30,46,'#fff1c8');at(-2,-46);if(k>.55){eyes(0,-6,10,{gap:2.6,look:[-.7,0],seed:i*.37});mouth(0,16,16,{open:i%3===0?.4:0,smile:.7})}done();done()},dau=(x,y,k)=>{at(x,y,0,k);box(-110,30,230,48,'#7a1c3a',12);for(const[q,r]of[[-70,30],[0,30],[76,36]]){dot(q,84,r,'#2a1246');dot(q,84,r*.5,'#ffd23f');line(q,84,q+cos(-s.t*7)*r*.7,84+sin(-s.t*7)*r*.7,'#ffffff',5)}poly([[-110,40],[-160,86],[-110,86]],'#ffd23f');path('M-34 34V-96L-66-74V-124L-10-160H44V34Z','#ff3f5e');path('M16 34V-160H44V34Z','#c4243f');eyes(-2,-64,17,{gap:2.1,look:[-.8,0]});mouth(0,-24,26,{open:.4+.2*sin(s.t*9)});box(66,-84,34,120,'#7a1c3a',8);box(58,-100,50,24,'#ffd23f',6);line(118,60,150,60,'#5a2a4a',10);done()};
  if(z<1){g.save();const cam=s.t*430,k=lerp(1,.4,z);camera(960,lerp(540,620,z),k);const L=2400,wx=(p,sp)=>((p+cam*sp)%5200+5200)%5200-2000;sun(1450,230,110,{halo:1.8});for(let i=0;i<11;i++)peaks(0,'#fff',{n:0});for(let i=0;i<9;i++){const x=wx(i*640,.12);poly([[x-420,760],[x-60,330+90*(i%3)],[x+380,760]],'#f28a5a');poly([[x-60,330+90*(i%3)],[x+380,760],[x+60,760]],'#d96f4c')}box(-3000,740,9000,1400,'#e8a04a');for(let i=0;i<26;i++){const x=wx(i*200,.55);at(x,780+14*(i%3),0,.8+.5*rand(i));box(-15,-120,30,130,'#3f9a5a',15);box(-54,-84,24,58,'#3f9a5a',12);box(-54,-42,50,22,'#3f9a5a',10);box(28,-98,24,54,'#2f8248',12);box(4,-62,46,22,'#2f8248',10);done()}box(-3000,868,9000,20,'#7a3b2a');for(let i=0;i<70;i++){const x=wx(i*76,1);box(x,880,40,24,'#a4552f',4)}box(-3000,862,9000,10,'#dfe6ff');box(-3000,910,9000,1200,'#d98a3a');for(let i=0;i<20;i++){const x=wx(i*260,1.25);rock(x,980+40*(i%2),24+20*rand(i),{seed:i,c:'#b8682f'})}
    // đoàn tàu chạy sang trái, số một đi đầu
    const x0=lerp(700,-600,z)-120*sin(s.t*.6)*(1-z),nz=min(67,floor(4+max(0,s.t-t1+.6)*8));smoke(x0+84,730-110,{n:9,h:330,w:34,c:'#ffffff',sp:.5,lean:320});for(let i=min(nz,40);i>=0;i--)toa(x0+262+i*182,768+3*sin(s.t*22+i),.98,i);ti(x0+42,768-150+3*sin(s.t*22),.8,{dir:-1,look:[.6,.1],smile:1,open:.4,rh:[92,-96+26*sin(s.t*8)],lh:[-76,-10]});dau(x0,768+3*sin(s.t*22),1.1);
    g.restore();
    const p=min(s.on('mười mũ',.5,.1,outBack),1-z*4);if(p>0){at(1330,210,-.03,p);box(-330,-104,680,214,'#5a1f3a44',26);box(-340,-114,680,214,'#c4183f',26);luyThua(-96,-4,'10','67',170,'#ffffff',p>=1&&z<=0);text(190,16,'năm',84,{c:'#ffe08a',w:900,qa:p>=1&&z<=0});done()}}
  // nhìn từ xa: cả dãy sáu mươi bảy số không xếp thành bảy hàng
  if(z>0){g.save();fade(smooth(z*1.7-.6));bg('#ffd98a','#ffc05a');for(let i=0;i<24;i++)oval(rand(i)*W,rand(i*3)*H,60+80*rand(i*7),9,'#eda63f');const n=67*clamp((s.t-ms+.5)/2.2),SX=lerp(1,.74,c3);at(960,lerp(540,352,c3),0,SX);const P=i=>{const r=floor(i/14),c=i%14,rv=r%2;return[-812+(rv?13-c:c)*125,-352+r*172]};// đường ray rắn bò
      for(let r=0;r<5;r++){const y=-352+r*172+62;for(let i=0;i<40;i++)box(-890+i*45,y-10,20,26,'#a4552f',4);line(-880,y-4,900,y-4,'#8a5030',6);line(-880,y+10,900,y+10,'#8a5030',6);if(r<4){const d=r%2?-1:1;ring(d*870,y+88,84,'#8a5030',7,d>0?-PI/2:PI/2,d>0?PI/2:PI*1.5)}}
      const cut=c3;for(let i=67;i>=0;i--){if(i>n+.01)continue;const p=P(i),b=4*sin(s.t*9+i);g.save();if(i===0)dau(p[0],p[1]+b,.62);else toa(p[0],p[1]+b+6,.6,i-1);g.restore()}done();
      if(n>=1)tag(960,lerp(960,1000,c3)+60*c3*0,'67 SỐ 0',{p:min(clamp((s.t-ms)/.4),1-c3*4),size:66,b:'#c4183f'});g.restore()}
  // tuổi vũ trụ: một xe goòng con con
  if(c3>0){const y=lerp(1400,860,outBack(c3));g.save();fade(min(1,c3*2));box(-100,y-190,2200,900,'#3a1a6e');box(-100,y-190,2200,20,'#8a5cf0');g.restore();stars({n:0});for(let i=0;i<40;i++)spark(rand(i)*W,y-150+rand(i*3)*330,5+7*rand(i*5),'#ffe9b8');box(560,y+96,1000,14,'#8a5cf0');const q=clamp((s.t-tv-.35)/1);box(690,y-86,800,140,'#ff8a3d',22);box(690,y-86,800,36,'#ffc27a',18);for(let i=0;i<4;i++){dot(770+i*214,y+76,34,'#120a3a');dot(770+i*214,y+76,15,'#ffd23f')}g.save();g.beginPath();g.rect(690,y-90,810*q,160);g.clip();text(1090,y,'13.800.000.000',92,{c:'#2a1246',w:900,qa:q>=1});g.restore();tay(500,y+16,.92,{look:[.8,-.1],mood:-.6,smile:.6,buoc:s.t*1.4,rh:[lerp(150,160,1),10],lh:[-140,20]});tag(1690,y-20,'11 CHỮ SỐ',{p:s.on('mười một',.4,.1),size:52,b:'#c4183f'})}},

'dang-beo'(s){const am=s.at('vẫn ấm'),nv=s.on('nhận vào',.6,.2),beo=1+.16*s.on('nhận vào',2,.1)+.03*sin(s.t*3),om=s.on('Vũ trụ quanh',.9,.25,inOut);camera(960,540,1.02+.05*s.p);bg(mix('#123a8a','#ff8a6a',om*.75),mix('#1f6fc0','#ffb86a',om*.75),mix('#8fd8ff','#ffe6b0',om*.75));
  for(let i=0;i<9;i++)box(i*230-60,-20,115,900,'#ffffff10');box(-100,850,2200,400,mix('#2a5a9e','#c4604a',om));box(-100,850,2200,18,mix('#8fd0ff','#ffd0a0',om));for(let i=0;i<13;i++)box(-80+i*170+(0),890,150,70,'#ffffff14',8),box(-160+i*170,970,150,90,'#ffffff14',8);
  // phòng tập: tạ, gương, cửa sổ sao
  box(120,150,330,420,'#ffffff',12);box(136,166,298,388,'#0f1f5e',6);for(let i=0;i<22;i++)dot(140+rand(i)*290,170+rand(i*3)*380,2+4*rand(i*5),'#ffe9b8');moon(330,260,40);box(1500,470,330,20,'#3a2a6e',8);for(let i=0;i<4;i++){const x=1540+i*82;box(x-10,440,54,20,'#8a94b8',4);dot(x-8,450,24,'#ff5d73');dot(x+44,450,24,'#ff5d73')}line(1520,490,1520,850,'#3a2a6e',14);line(1810,490,1810,850,'#3a2a6e',14);sphere(1660,790,64,'#2ec4b6');
  const cx=960,R=205*beo,cy=690-R;
  // vũ trụ: tấm chăn ấm đầy sao, có mặt, ôm lấy từ phía sau
  if(om>0){const w=lerp(300,640,om),h=lerp(200,470,om);g.save();fade(min(1,om*2));glow(cx,cy+40,900,'#ffb03a',.5);const pts=blobPts(cx,cy+30,1,{n:16,amp:.05,seed:4}).map(([x,y])=>[cx+(x-cx)*w,cy+30+(y-cy-30)*h]);smoothPts(pts);fill('#e0457a');const p2=pts.map(([x,y])=>[cx+(x-cx)*.93,cy+30+(y-cy-30)*.92]);smoothPts(p2);fill('#ff7a8a');g.save();smoothPts(p2);g.clip();for(let i=0;i<40;i++)spark(cx+(rand(i)-.5)*1300,cy+(rand(i*3)-.5)*960,9+13*rand(i*7),i%2?'#ffe88f':'#ffffff',s.t*.4);for(let i=-5;i<=5;i++)curve(cx+i*130,cy-500,cx+i*130+40*sin(s.t+i),cy,cx+i*130,cy+560,'#ffffff30',6);g.restore();g.restore()}
  // cái cân
  box(cx-230,810,460,70,'#ffd23f',18);box(cx-230,810,460,20,'#fff0a0',14);softShadow(cx,884,300,22,.35);box(cx-200,776,400,34,'#3a4a8a',12);
  // hố đen đội mũ len run cầm cập
  const run=(1-om)*5*sin(s.t*48);at(cx+run,cy);hoMat(0,0,R,{look:nv>.3?[0,.9]:[.4*sin(s.t*2),-.1],mood:nv>.3?1:om>.5?0:.8,smile:om>.5?.7:-.3,open:nv>.3?.5:om<.5?.3+.2*abs(sin(s.t*22)):.1,m:om>.5?['#fff0a0','#ff9a2a','#e0402a']:['#e6fbff','#6fd0ff','#2f6fe0'],t:s.t});path2(()=>{g.moveTo(-R*.8,-R*.66);g.quadraticCurveTo(-R*.62,-R*1.5,0,-R*1.52);g.quadraticCurveTo(R*.62,-R*1.5,R*.8,-R*.66);g.quadraticCurveTo(0,-R*1.02,-R*.8,-R*.66)},'#3f7bff');for(let i=-3;i<=3;i++)line(i*R*.2,-R*1.4+abs(i)*R*.09,i*R*.22,-R*.92,'#8fb4ff',10);path2(()=>{g.moveTo(-R*.86,-R*.56);g.quadraticCurveTo(0,-R*1.02,R*.86,-R*.56);g.lineTo(R*.8,-R*.8);g.quadraticCurveTo(0,-R*1.2,-R*.8,-R*.8);g.closePath()},'#ffffff');dot(0,-R*1.56,34,'#ffffff');done();
  for(const d of[-1,1]){const w2=nv>.3?1:0;limb(cx+run+d*R*.84,cy+60,cx+run+d*lerp(R*.55,R*1.12,w2),cy+lerp(110,150,w2),90,90,d>0?1:-1,'#0a0414',28);dot(cx+run+d*lerp(R*.55,R*1.12,w2),cy+lerp(110,150,w2),22,'#ffbe3a')}
  // nhận vào nhiều, nhả ra một tí
  if(nv>0){for(let i=0;i<8;i++){const a=PI*.86+i/7*PI*1.28,f=frac(s.t*.7+i*.21),d=lerp(R+430,R+90,f);g.save();fade(nv*sin(f*PI));arrow(cx+cos(a)*d,cy+sin(a)*d,cx+cos(a)*(d-100),cy+sin(a)*(d-100),'#fff3a0',26);g.restore()}const f=frac(s.t*.6),r2=s.on('nhả ra',.4,.2);g.save();fade(r2*sin(f*PI));arrow(cx+R*.9+60*f,cy+R*.75+30*f,cx+R*.9+60+60*f,cy+R*.75+36+30*f,'#7fe0ff',12);g.restore()}
  // kim cân
  at(cx,845);const a=PI*lerp(1.2,1.72,(beo-1)/.19);dot(0,-2,46,'#ffffff');line(0,14,cos(a)*36,14+sin(a)*36,'#e0283f',8);dot(0,14,7,'#2a1246');done();
  // hai nhiệt kế so nhau
  const nk=s.on('vẫn ấm hơn',.5,.2,outBack);if(nk>0)for(const[x,h,c,l]of[[250,250,'#ff3f5e','VŨ TRỤ'],[1690,40,'#3f9fff','HỐ ĐEN']]){at(x,700,0,nk);box(-46,-420,92,470,'#ffffff',46);dot(0,60,78,'#ffffff');dot(0,60,60,c);box(-24,-396,48,430,'#d9e6ff',24);box(-24,34-h-20,48,h+40,c,20);for(let i=0;i<6;i++)line(28,-20-i*62,46,-20-i*62,'#5b6a94',6);done();tag(x,950,l,{p:min(1,nk),size:50,b:c==='#ff3f5e'?'#c4183f':'#1f4fb8',r:0})}done()},

'loe-sang'(s){const te=s.at('bắt đầu teo'),nho=s.at('Càng nhỏ'),nn=s.at('càng nóng càng'),lo=s.at('cú lóe'),k=clamp((s.t-te+.2)/(lo-te)),e=s.t-lo+.02,n1=clamp((s.t-nho+.3)/(lo-nho)),cx=960,cy=520;const R=lerp(250,9,pow(k,.75)),c0=mix(mix('#c4283a','#ff9a2a',clamp(n1*2)),'#ffffff',clamp(n1*2-1));
  camera(cx+n1*n1*9*sin(s.t*61),cy+20+n1*n1*9*cos(s.t*53),1+.5*n1*n1*(e<0?1:exp(-e*2)));bg('#03030f','#0a0a2a','#1a1040');// vũ trụ già: sao tắt gần hết
  for(let i=0;i<34;i++){const x=rand(i)*W,y=rand(i*3)*H;g.save();fade(.25+.3*rand(i*7));dot(x,y,3+5*rand(i*5),['#7a2a3a','#5a3a6a','#8a4a3a'][i%3]);g.restore()}for(let i=0;i<5;i++)ngoiSao([200,1690,360,1560,1780][i],[260,200,860,880,560][i],[46,38,34,48,30][i],{m:'cam',shut:1,smile:0,hao:.08,seed:i,t:s.t*.3});nebula(['#2a1050','#3a1030'],{seed:201,a:.45});
  if(e<0){glow(cx,cy,R*2.2+520*n1,c0,.25+.5*n1);// hạt phun ngày càng nhanh, nét phấn xanh
    const N=floor(14+80*n1);for(let i=0;i<N;i++){const v=.25+1.6*n1*rand(i*3)+.2*rand(i),q=frac(s.t*v+rand(i)),a=i*2.399+.6*q,d=R+12+lerp(260,820,n1)*q;g.save();fade((1-q)*(.5+.5*smooth((s.t-te)/1)));line(cx+cos(a)*d,cy+sin(a)*d,cx+cos(a)*(d+26+90*n1),cy+sin(a)*(d+26+90*n1),i%3?mix('#7fe0ff',c0,n1):'#ffffff',5+6*n1);g.restore()}
    for(let i=0;i<4;i++)ring(cx,cy,R*(1.08+.1*i)+3,mix(['#ffd84a','#ff8a1c','#e0402a','#7d1440'][i],'#ffffff',n1*.7),max(3,R*.07));dot(cx,cy,R,'#05020c');if(R>60){const r=R;eyes(cx,cy-r*.16,r*.2,{gap:2.7,look:[.5*sin(s.t*2),s.t>te?.7:-.3],mood:s.t>te-.1?1:0,shut:s.t<te-.1?.5:0,bc:'#ffb03a'});if(s.t<te)curve(cx-r*.2,cy+r*.26,cx,cy+r*.34,cx+r*.2,cy+r*.26,'#ffb03a',r*.05);else dot(cx,cy+r*.36,r*.1,'#ff4f5d')}
    // nhiệt kế lửa quanh: vành số đỏ → trắng
    const q=s.on('Càng nhỏ',.5,.1);if(q>0){at(1590,540,0,outBack(q));box(-50,-320,100,560,'#ffffff',50);dot(0,260,86,'#ffffff');dot(0,260,66,c0);box(-26,-294,52,540,'#2a1a4a',26);const h=lerp(60,530,n1);box(-26,246-h,52,h,vgrad(-294,246,'#ffffff','#ffd84a','#ff5a2a','#c4283a'),24);done();at(330,540,0,outBack(q));for(let i=0;i<4;i++){const rr=[150,106,66,28][i];g.save();fade(n1*4>=i?1:.25);ring(0,0,rr,i===floor(min(3,n1*4))?'#ffffff':'#8a6cff',i===floor(min(3,n1*4))?13:6);g.restore()}dot(0,0,lerp(140,14,n1),'#0a0414');ring(0,0,lerp(140,14,n1),c0,8);done()}}
  else{rays(cx,cy,{c:'#fff6d8',a:.8*exp(-e*1.1),n:26,sp:.05});for(let i=0;i<5;i++)shock(cx,cy,e-i*.16,{r:1700,c:['#ffffff','#fff0a0','#7fe0ff','#ff9fd0','#b89aff'][i],w:110,dur:1.5});for(let i=0;i<110;i++){const a=rand(i)*TAU,q=outCubic(e/(1.1+1.4*rand(i*5))),d=1250*rand(i*3+1)*q+30;spark(cx+cos(a)*d,cy+sin(a)*d,(12+36*rand(i*7))*(1-.55*q),['#ffffff','#fff0a0','#7fe0ff','#ffb3d9'][i%4],a+e*2)}glow(cx,cy,1300*exp(-e*1.3)+200,'#ffffff',1);dim(clamp(1-e*3),'#ffffff')}
  done()},

'chua-thay'(s){const tg=s.at('Nhưng tới giờ'),bt=s.at('bắt được'),ve=s.at('phấn xanh'),lui=inOut((s.t-.3)/1.0),x1=clamp((s.t-ve+.95)/.55),gh=clamp((s.t-ve+.35)/1.25),tan=clamp((s.t-ve+.5)/1.4),hc=tuBang(330,60);camera(lerp(hc[0],1000,lui),lerp(hc[1],530,lui),lerp(4.2,1.05,lui));sanThuong('dem');for(let i=0;i<3;i++){const q=frac(s.t*.3+i*.37);if(q<.18){const x=300+i*560+q*900,y=70+q*700;line(x,y,x-120,y-90,'#ffffff',6*(1-q*5))}}phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  bang(BX,BY,BS,()=>{at(330,0);hinhMoi({sang:1,tan},s.t);const lo2=1-smooth((s.t-.2)/1.4);if(lo2>0){for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*30,60+sin(a)*30,cos(a)*(120+60*(i%2)),60+sin(a)*(120+60*(i%2)),alpha('#ffffff',lo2),9)}glow(0,60,260,'#ffffff',lo2)}done();chuBang('lo',{moi:1});chuBang('den',{moi:1});chuBang('hut',{moi:1});if(x1<1)chuBang('mai',{xoa:s.t>ve-1.35?max(x1,.001):0});vetLau(-560,CHU.mai[2],380,90,x1*(gh>0?.5:1),6);if(gh>0)chuBang('mai',{moi:1,ghi:gh})});
  // Tẩy cầm vợt chạy bắt tia mà toàn hụt
  const v=s.t>tg-.3&&s.t<ve-1.7,sw=v?sin((s.t-tg)*6.5):0,TX=v?lerp(1130,1400,.5-.5*cos((s.t-tg+.3)*2.1)):null;if(v){tay(TX,850-26*abs(sin(s.t*8)),1.05,{look:[.6,-.9],mood:-.6,smile:.2,open:.4,buoc:s.t*2.4,lh:[-130,-20],rh:[118,-62]});const hx=TX+118*1.05,hy=850-65-26*abs(sin(s.t*8));at(hx,hy,.5+.6*sw);line(0,0,0,-190,'#ffd23f',13);g.save();fade(.55);path2(()=>{g.moveTo(-68,-250);g.quadraticCurveTo(-30+40*sw,-110,10+60*sw,-120);g.quadraticCurveTo(60,-160,68,-250);g.closePath()},'#bff6ff');g.restore();g.beginPath();g.ellipse(0,-250,70,28,0,0,TAU);pen('#ffffff',9);done();
    for(let i=0;i<4;i++){const q=frac(s.t*.8+i/4),a=-1.1-.5*i;g.save();fade(1-q);spark(hx+cos(a)*(240+260*q),hy-200+sin(a)*(60+200*q),20,'#7fe0ff',s.t*4);g.restore()}}
  else if(s.t>=ve-1.7){const ch=smooth((s.t-ve+1.7)/.75);const lam=x1<1,P=tuBang(-560+440*x1,CHU.mai[2]+10*sin(x1*18)),dp=clamp((s.t-ve+.4)/.5);tay(ch<1?lerp(1330,P[0],ch):lerp(P[0],1150,smooth(dp)),ch<1?lerp(850,P[1],inCubic(ch))-40*sin(ch*PI):lerp(P[1],868,smooth(dp))-90*sin(dp*PI),lerp(.8,1.1,smooth(dp)),{chan:lam?0:1,rot:lam?.14*sin(s.t*28):0,look:[-.4,-.75],mood:lam?-1:.3,smile:.7,open:lam?.4:0,lh:lam?[-140,-60]:[-130,30],rh:lam?[150,-60]:[128,-50+14*sin(s.t*6)],bui:1,san:dp>=1})}
  for(let i=0;i<4;i++)puff(tuBang(-490+i*100,CHU.mai[2])[0],tuBang(0,CHU.mai[2])[1],s.t-ve+.9-i*.12,{r:70,c:'#d6e6ff',seed:i,rise:10});if(gh>0&&gh<1){const w=measure(CHU.mai[1],60),tip=tuBang(-560+w*gh,CHU.mai[2]);phanVien(tip[0]+26,tip[1]-34+6*sin(s.t*34),1,.55,'#7fe0ff')}
  leafy(-20,1120,1.25,.5,{a:'#101f5a',b:'#1f3f8a'});done()},

'chinh-giua'(s){const pt=s.at('Phương trình'),dn=s.at('dồn về'),vh=s.on('vô hạn',.5,.15),k=clamp((s.t-dn+.5)/1.6),cx=960,cy=540;bg('#04142a','#0a2f4a','#062038');camera(cx,cy,1+.05*s.p);
  // giếng vành khuyên lao vào, xoáy
  for(let i=17;i>=0;i--){const q=frac(i/18+s.t*.17),z=pow(q,2.3),r=20+1350*z,id=((i-floor(i/18+s.t*.17))%3+3)%3;g.save();at(cx+40*sin(s.t*.8)*(1-z),cy+26*cos(s.t*.7)*(1-z),i*.25+s.t*.35);fade(clamp(q*4));const m=16;g.beginPath();for(let j=0;j<=m;j++){const a=j/m*TAU;j?g.lineTo(cos(a)*r,sin(a)*r):g.moveTo(cos(a)*r,sin(a)*r)}pen(['#1fd6c0','#1f8fe0','#7a5cff'][id],4+20*z);for(let j=0;j<m;j++){const a=j/m*TAU;line(cos(a)*r,sin(a)*r,cos(a+.1)*r*1.32,sin(a+.1)*r*1.32,alpha(['#1fd6c0','#1f8fe0','#7a5cff'][id],.55),3+9*z)}done();g.restore()}
  glow(cx,cy,340+160*k,'#8fffe6',.45);
  // chỗ trống nét đứt ở chính giữa, rồi mọi thứ bị nhồi vào
  const tr=1-s.on('dồn về',.6,.2);if(tr>0){dot(cx,cy,130*tr,'#04142acc');g.setLineDash([26,20]);g.lineDashOffset=-s.t*60;ring(cx,cy,130*tr,'#ffffff',10);g.setLineDash([]);if(s.t<pt+1)for(let i=0;i<4;i++){const a=i*PI/2+.785,d=250+26*sin(s.t*6);arrow(cx+cos(a)*(d+120),cy+sin(a)*(d+120),cx+cos(a)*d,cy+sin(a)*d,'#ffe88f',20,s.on('chính giữa',.4,.15))}}
  for(let i=0;i<20;i++){const q=frac(s.t*(.22+.12*rand(i))+rand(i*3)),st=s.t>pt-1?1:0,e=pow(q,1.8),a=rand(i*5)*TAU+e*4,d=lerp(1150,10,e);if(!st)continue;at(cx+cos(a)*d,cy+sin(a)*d*.8,a*2+s.t,lerp(1.7,.05,e));_vatHut[i%8](1);done()}
  if(k>0&&vh<1){const n=1-k*.8;for(let i=0;i<9;i++){const a=i*2.4+s.t*5,r=70*n*sqrt(i/9);at(cx+cos(a)*r,cy+sin(a)*r,a,.55*n);_vatHut[(i*3)%8](1);done()}}
  if(k>.2){const b=26*(1.2-k)+9;glow(cx,cy,130+60*sin(s.t*20)*k,'#ffffff',.9);dot(cx,cy,b,'#ffffff');for(let i=0;i<4;i++){const a=i*PI/2+s.t*.6;banTay(cx+cos(a)*(b+30),cy+sin(a)*(b+30),.72,a+PI,'#7b4dff')}}
  // kim đo độ đặc chạy quá vạch, bật ra dấu vô hạn
  const gg=s.on('Phương trình',.5,.1,outBack);if(gg>0){const v=clamp((s.t-dn)/(s.at('vô hạn')-dn));at(1590,790,0,gg);dot(0,0,190,'#0b0838');ring(0,0,166,'#3f3a8e',22,PI*.85,PI*2.15);ring(0,0,166,'#ff4f6d',22,PI*.85,PI*(.85+1.3*v));const a=PI*(.85+1.3*v)+.06*sin(s.t*50)*v;line(0,0,cos(a)*142,sin(a)*142,'#ffffff',12);dot(0,0,18,'#ffd84a');text(0,94,'ĐỘ ĐẶC',36,{c:'#ffffff',qa:gg>=1&&vh<=0});done()}
  if(vh>0){const pts=Array.from({length:81},(_,i)=>{const t=i/80*TAU+PI/2,d=1+sin(t)**2;return[cx+cos(t)*470/d,cy+sin(t)*cos(t)*470/d]});dim(.35*vh,'#04142a');glow(cx,cy,620*vh,'#ffd84a',.35);netPhan(pts,vh,{c:'#1b0b3a',w:74});netPhan(pts,vh,{c:'#ffe06a',w:46})}
  done();vignette(.35,'#020a18')},

'vo-han'(s){const kp=s.at('không phải'),bl=s.at('máy tính'),mt=s.on('máy tính',.6,.4,inOut),loi=s.t>bl-.1,e=s.t-bl+.1;camera(lerp(960,1010,mt)+(loi?10*sin(s.t*55)*exp(-e*1.6):0),lerp(540,528,mt),lerp(1,1.08,mt));bg('#ffd23f','#ffb03a');for(let i=0;i<18;i++)for(let j=0;j<10;j++)if((i+j)%2)box(i*130-160,j*130-120,130,130,'#ffdc62');
  box(-200,890,2400,400,'#c4552f');box(-200,890,2400,22,'#ff9a6a');for(let i=0;i<8;i++)line(i*290-100,914,i*330-260,1150,'#a4401f',6);
  // máy tính cầm tay to đùng, có mặt
  const X=1080,Y=520,rg=loi?.05*sin(s.t*40)*exp(-e*.8):.012*sin(s.t*2);softShadow(X,900,330,34,.45);at(X,Y,rg);box(-256,-430,540,810,'#1a5a6e',46);box(-270,-440,540,810,'#1fa0a8',46);box(-270,-440,540,60,'#6fe0dc',40);box(-226,-380,452,220,'#0f3a44',22);box(-208,-362,416,184,loi?(sin(s.t*22)>-.3?'#ff5a4a':'#d92f3f'):'#c8f08a',14);
    if(!loi){const pts=Array.from({length:61},(_,i)=>{const t=i/60*TAU,d=1+sin(t)**2;return[cos(t)*118/d,-270+sin(t)*cos(t)*118/d]});netPhan(pts,1,{c:'#1f4a2a',w:19});const gx=s.on('không phải',.35,.15);if(gx>0){netPhan([[-110,-330],[110,-206]],gx*2,{c:'#e0283f',w:22});if(gx>.5)netPhan([[110,-330],[-110,-206]],gx*2-1,{c:'#e0283f',w:22})}}else text(0,-268,'LỖI',130,{c:'#ffffff',w:900,qa:abs(rg)<.02});
    eyes(0,-94,30,{gap:3.2,look:loi?[sin(s.t*24),cos(s.t*19)]:[-.7,.1],mood:loi||s.t>kp?1:0,shut:loi?0:undefined});mouth(0,-46,56,{smile:loi?-.5:.4,open:loi?.6:0});for(let r=0;r<4;r++)for(let c=0;c<4;c++){const bat=loi&&(r*4+c)%5===2,q=bat?clamp(e/.9):0,x=-168+c*112,y=36+r*82;box(x-42,y-30,84,62,'#127078',14);if(bat&&q<1)at(x+(c-1.5)*200*q,y-520*q+760*q*q,q*8);else if(!bat)at(x,y+(s.t>kp&&(floor(s.t*6)%16)===r*4+c?8:0));else continue;box(-42,-38,84,62,c===3?'#ff8a3d':r===3&&c===0?'#ff4f6d':'#fff8e8',14);box(-42,-38,84,18,'#ffffff66',12);[()=>{line(-14,-6,14,-6,'#2a1246',8)},()=>{line(-14,-6,14,-6,'#2a1246',8);line(0,-20,0,8,'#2a1246',8)},()=>{line(-11,-17,11,5,'#2a1246',8);line(11,-17,-11,5,'#2a1246',8)},()=>dot(0,-6,9,'#2a1246')][(r+c)%4]();done()}done();
  if(loi){for(let i=0;i<3;i++)smoke(X-150+i*160,140,{n:7,h:260,w:46,c:'#7a5a7a',sp:.5,lean:80*(i-1)});for(let i=0;i<16;i++){const f=frac(s.t*1.7+i/16),a=-PI*rand(i);spark(X+cos(a)*(200+260*f),Y-300+sin(a)*(120+160*f),22*(1-f)+4,'#ffffff',s.t*6)}// lò xo bật ra
    const q=outBack(clamp(e/.5));netPhan(Array.from({length:60},(_,i)=>[X+240+30*cos(i*.8)+i*2.4*q,Y-260-i*3.2*q+14*sin(i*.8)+12*sin(s.t*14)*i/60]),1,{c:'#5b6a94',w:10})}
  // Tẩy bấm phím, hai nhà vật lý lắc đầu
  const bam=!loi&&s.t>.4?abs(sin(s.t*7)):0;tay(560,790,1.4,{look:loi?[.7,-.6]:[.8,-.3],mood:loi?1:-.3,smile:loi?-.3:.3,open:loi?.8:0,rh:loi?[130,-60]:[150,-10-30*bam],lh:loi?[-130,-60]:[-150,30],rot:loi?-.08:0});
  const lac=s.on('không phải',.3,.1)*(1-s.on('Nó giống',.3));for(const[i,x,d]of[[3,210,1],[4,1660,-1]]){at(x,0);folk(i,0,960+30*(i%2),1.75,{dir:d,look:[loi?.7:lac?sin(s.t*9):.6,-.3],mood:loi?1:.4,smile:loi?-.3:lac?-.3:.2,open:loi?.6:lac*.3,lh:lac||loi?[-70,-120+16*sin(s.t*9)]:[-40,-40],rh:lac||loi?[74,-120+16*sin(s.t*9+1)]:[44,-50],c:{top:i===3?'#f4f1ff':'#8a6cff'}});done()}done()},

'dau-hoi'(s){const vx=s.at('chưa ai viết'),dm=s.at('Đom chỉ'),c2=s.on('Nên ở đó',.6,.3,inOut);
  if(c2<1){camera(960,540,1.02+.04*s.p);bg('#0f4a5e','#1f8a8a','#8fe0b0');for(let i=0;i<6;i++){for(let j=0;j<12;j++){const h=120+50*rand(i*9+j);box(j*170-60+20*rand(i+j),40+i*200-h+150,60+50*rand(j*3+i),h,['#17606e','#1f7a80','#14505e','#2a8f8a'][floor(rand(i*7+j*3)*4)],6)}box(-60,190+i*200,2100,18,'#0c3a48')}dim(.25,'#0a2f3a');glow(960,420,760,'#fff0b0',.45);
    // cuốn sách dở dang: trang trái đầy chữ, trang phải mới viết vài dòng rồi bỏ trống
    box(-100,905,2200,400,'#8f4a22');box(-100,905,2200,24,'#e79a55');for(let i=0;i<5;i++)curve(-100,960+i*34,900,950+i*36,2100,966+i*34,'#7a3b1c',6);softShadow(960,960,800,40,.5);path('M190 930L280 330Q640 250 960 350Q1280 250 1640 330L1730 930Q1330 860 960 960Q590 860 190 930Z','#5a1f3a');path('M226 900L306 334Q650 264 960 360L960 934Q600 836 226 900Z','#fffaf0');path('M1694 900L1614 334Q1270 264 960 360L960 934Q1320 836 1694 900Z','#fff1d6');line(960,360,960,934,'#d9c0a0',8);for(let i=0;i<9;i++)curve(360-i*7,400+i*52,640,360+i*53,900,430+i*54,'#b9a88f',10);
    const n=clamp((s.t-.2)/(vx-.1));for(let i=0;i<4;i++){const q=clamp(n*4-i);if(q>0)netPhan(Array.from({length:24},(_,k)=>[1030+k*24,440+i*54-24*sin(k/23*PI)+9*sin(k*1.9+i*4)]),q*(i===3?.55:1),{c:'#5f7ad0',w:8})}
    const r=min(3,floor(n*4)),q=clamp(n*4-r)*(r===3?.55:1),nx=1030+q*23*24,ny=440+r*54-24*sin(q*PI),ng=s.t>vx+.15;at(nx+(ng?24:0),ny+(ng?14*sin(s.t*4):4*sin(s.t*30)),.55+(ng?.1*sin(s.t*3):0));path('M0 0L-16-44L16-44Z','#2a1246');box(-17,-180,34,138,'#ff5d73',8);box(4,-180,13,138,'#c4243f',6);box(-17,-196,34,24,'#ffd23f',8);done();
    if(ng)for(let i=0;i<3;i++){const e=outBack(clamp((s.t-vx-.2-i*.15)/.3));dot(1200+i*110,760,20*e,'#8fb0e0')}for(let i=0;i<3;i++){const e=s.on('một lý thuyết',.5,.1);if(e>0)netPhan(vongTron(1330,730,300,96,0,50),e,{c:'#7f9ae0',w:8,dut:1})}
    tay(250,858,1.2,{look:[.8,-.3],mood:.4,smile:.1,rh:[126,-40],lh:[-150,26]});done()}
  if(c2>0){g.save();g.translate(0,H*(1-c2));g.beginPath();g.rect(0,0,W,H);g.clip();// cận bảng: giữa quả cầu, Đom vẽ dấu hỏi
    bg('#1b5c54','#123f3c');for(let i=0;i<10;i++){g.save();fade(.05);oval(rand(i+9)*W,rand(i*3+4)*H,400,90,'#fff',-.35);g.restore()}const q=clamp((s.t-dm+.1)/1.1),cx=960,cy=500,k=3.5;at(cx,cy-60*k,0,k);hinhMoi({sang:1,tan:1,hoi:q},s.t);done();
    const pts=[[-28,34],[-22,12],[0,4],[24,14],[27,36],[12,54],[0,66],[0,80]],p=q<.83?diemNet(pts,q*1.2):[0,102],px=cx+p[0]*k,py=cy-60*k+p[1]*k,xong=smooth((q-.96)/.04)*smooth((s.t-dm-1)/.4),dx=lerp(px+230,1480,xong),dy=lerp(py+90,560,xong);dom(dx,dy,1.7,{dir:-1,look:xong>.5?[.8,-.1]:[.7,0],mood:.3,smile:xong>.5?.6:.3,open:0,rh:xong>.5?[56,-6]:rieng(dx,dy,1.7,-1,px+34,py-30),glow:.35+.25*sin(s.t*3)});if(xong<.5)phanVien(px+30,py-46,2,.55,'#7fe0ff');
    box(-100,1000,W+200,200,'#8f4a22');box(-100,1000,W+200,28,'#e79a55');for(let i=0;i<4;i++)box([160,330,1500,1680][i],976,120,28,['#ff8fa8','#ffd23f','#6fd8ff','#fff9ea'][i],13);g.restore()}},

'doc-lai'(s){const L=[['lo','Một vùng'],['hut','Kéo như'],['den','Tối ở giữa'],['mai','Và có lẽ']],ts=L.map(l=>s.at(l[1])),bay=smooth((s.t-ts[1]+.6)/1.5),sang=smooth((s.t-ts[2]+.2)/.9),tan=smooth((s.t-s.at('sẽ tan')+.9)/2.1),hc=tuBang(330,60),z=smooth((s.t-ts[1]+.3)/1.6);
  camera(lerp(1000,960,z),lerp(530,470,z),lerp(1.08,.84,z));const HX=lerp(hc[0],1400,bay),HY=lerp(hc[1],85,bay),HR=lerp(69,165,bay);
  sanThuong('dem');stars({n:130,seed:211});glow(HX,HY,900*sang,'#ff8a1c',.32*sang*(1-tan));box(-600,1080,3200,500,'#223072');
  phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  bang(BX,lerp(BY,BY+118,z),BS,()=>{at(330,0);if(bay<=0)hinhMoi({sang:1,tan:1,hoi:1},s.t);else{vetLau(-200,60,400,220,1,7);netPhan(vongTron(0,60,212,104,-.14),1,{w:5,c:'#fff6e055'});for(let i=0;i<20;i++){const q=clamp((s.t-ts[1]+.6)/1.4);if(q<1){const a=rand(i)*TAU;dot(cos(a)*90*(1+q),60+sin(a)*90*(1+q)-200*q*q,7*(1-q),'#ffe9a8')}}if(tan>.6){g.save();fade(smooth((tan-.6)/.4));hinhMoi({sang:1,tan:1,hoi:1},s.t);g.restore()}}done();
    L.forEach(([id,ph],i)=>{const on=clamp((s.t-ts[i]+.1)/.35),het=i<3?smooth((s.t-ts[i+1])/.4):0,c=id==='mai'?'#7fe0ff':'#fff6e0';if(on>0&&het<1){const y=CHU[id][2],w=measure(CHU[id][1],CHU[id][1].length>16?48:60);g.save();fade(.28*on*(1-het));box(-590,y-46,min(640,w)+60,88,c,16);g.restore()}chuBang(id,{moi:1})})});
  // hố đen phấn cháy thành thật, bay lên trên sân thượng
  if(bay>0){if(tan<1){const phan=1-smooth((s.t-ts[1]-.1)/1);g.save();fade(1-tan);saoCong(HX,HY,HR*1.7,{n:70,seed:212});if(sang<1)hoDen(HX,HY,HR,{dia:0,vien:1.2});if(sang>0){g.save();if(sang<1){g.beginPath();g.moveTo(HX,HY);g.arc(HX,HY,1600,-PI*.5,-PI*.5+TAU*sang);g.closePath();g.clip()}hoDen(HX,HY,HR,{inc:80,rot:-.1,t:s.t,sp:1.2});g.restore()}g.restore();if(phan>0)netPhan(vongTron(HX,HY,HR*1.06,HR*1.06,0,40),1,{w:9,c:alpha('#fff6e0',phan)});
      if(sang<=.4&&s.t>ts[1]-.2){const a=s.t*2.4;traiDat(HX+cos(a)*HR*2.3,HY+sin(a)*HR*.8,46,{look:[-cos(a),0],smile:.9})}}
    if(tan>0){for(let i=0;i<150;i++){const a=rand(i)*TAU,r0=HR*(.4+2.6*rand(i*3)),q=clamp(tan*1.4-rand(i*5)*.4),X=HX+cos(a)*r0+q*(260*(rand(i*7)-.3)),Y=HY+sin(a)*r0*.55-q*q*420*rand(i*9)+30*q*sin(s.t*2+i);g.save();fade(bump(q,0,.12,.8,1.3));spark(X,Y,12+16*rand(i*11),i%3?'#7fe0ff':'#ffe9a8',s.t+i);g.restore()}g.save();fade(tan*(1-tan)*3);g.setLineDash([26,20]);ring(HX,HY,HR*(1+.25*tan),'#7fe0ff',10);g.setLineDash([]);g.restore()}}
  // ba khán giả nhìn từ sau lưng trên lan can
  const vao=outBack(clamp((s.t-ts[1])/.6));if(vao>0){const y=lerp(1500,1010,vao),as=.35*sang*(1-tan);ti(400,y-46,1.15,{lung:1,lh:[-74,-14],rh:[lerp(74,96,sang),lerp(-14,-140,sang*(1-tan))]});at(960,y-46);softShadow(0,110,150,16,.4);const S=1.15;at(0,0,.03*sin(s.t*2),S);for(const d of[-1,1])box(d*46-17,84,34,26,'#ff4f6d',8);box(-118,6,236,64,'#e9d9b8',14);['#ff5d73','#fff1d6','#3f7bff','#fff1d6','#ff5d73','#fff1d6','#3f7bff','#fff1d6','#ff5d73'].forEach((c,i)=>box(-118+i*26.3,6,26,64,c));g.beginPath();g.roundRect(-126,-74,252,88,[40,40,14,14]);fill('#c9702f');box(-120,-74,240,40,'#e58a3c',30);for(const d of[-1,1]){limb(d*112,4,d*(134+8*sin(s.t*2)),50,40,40,d,'#3a2152',15);dot(d*(134+8*sin(s.t*2)),50,15,'#ffffff')}done();done();}
  leafy(-120,1230,1.25,.5,{a:'#101f5a',b:'#1f3f8a'});done()},

'ket'(s){const kh=s.at('khó thuộc'),sai=s.at('chỗ sai'),ks=s.at('Không sao'),vp=s.at('Viên phấn'),ct=s.at('Cục Tẩy'),z=smooth((s.t-ks+.3)/1.6);const [mx,my]=[1112,752];// máng phấn: nơi Tẩy nằm
  camera(lerp(960,1074,z),lerp(530,676,z),lerp(1.06,1.76,z));sanThuong('binhminh');glow(330,520,620,'#fff0b0',.6);for(let i=0;i<6;i++){const x=((i*330+s.t*46)%2300)-200,y=150+50*sin(i*2)+12*sin(s.t*2+i);g.save();fade(.8);dot(x,y,0,'#fff');g.restore()}phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  bang(BX,BY,BS,()=>{at(330,0);hinhMoi({sang:1,tan:1,hoi:1},s.t);done();['lo','den','hut','mai'].forEach((l,i)=>chuBang(l,{moi:1,ghi:i<2&&z>0?.999:1}));const q=s.on('vẫn còn chỗ sai',.6,.1);if(q>0&&z<.8){g.save();fade(1-z*1.25);netPhan(vongTron(-250,CHU.den[2],330,50,0,50,-2.6,-2.6+TAU*1.04),q*1.5,{c:'#ff8fa8',w:7,dut:1});if(q>.7)text(120,CHU.lo[2]+10,'?',110*outBack((q-.7)*3.3),{c:'#ff8fa8',w:900,qa:q>=1&&z<=0});g.restore()}});
  // máy hút bụi thật, bé xíu, đang hút bụi phấn dưới sàn rồi hắt hơi
  const hh=s.t-vp+.2,hx2=s.t<vp-.2?lerp(1560,1420,smooth(s.t/2.4))+40*sin(s.t*1.8):1420,hut=s.t<vp-.4?1:0,ho=hh>0&&hh<.7?sin(hh/.7*PI):0;for(let i=0;i<16;i++){const q=frac(rand(i)+s.t*.7),x0=hx2-420+150*rand(i*3);if(hut){g.save();fade(.9*(1-q));dot(lerp(x0,hx2-196,q*q),lerp(985+20*rand(i*5),950,q*q),8*(1-q*.6),'#fff6e0');g.restore()}}at(hx2,935-14*ho,-.1*ho,.4*(1+.12*ho));mayHut(0,0,1,{mieng:[-440,40],rung:hut,t:hut?s.t:vp-.4});eyes(-20,-70,34,{gap:2.6,look:hut?[-.7,.6]:[-.6,-.6],mood:ho>0?1:0,shut:ho>.4?1:undefined,seed:2});done();for(let i=0;i<4;i++)puff(hx2-230-i*36,945-i*16,hh-.12-i*.04,{r:110,c:'#fff6e0',seed:i,rise:70});
  // Tẩy nằm gối đầu lên viên phấn trên máng, hé một mắt nhìn bảng
  const ngu=smooth((s.t-1.1)/.9),mat=s.on('Cục Tẩy cũng',.45,-.35),lan=s.on('Viên phấn',.7,.1),X0=lerp(1150,mx,ngu),Y0=lerp(648,my-78,ngu);// viên phấn lăn tới
  const px=lerp(1500,mx+186,lan<=0&&s.t<vp-.1?smooth((s.t-.2)/1.2):1);at(px,my-34,PI/2,1.35);box(-15,-70,30,140,'#d9cfb8',10);box(-15,-70,20,140,'#fff9ea',9);box(-15,-26,30,46,'#ff9f43',4);box(-15,-26,13,46,'#ffc27a',4);done();if(lan>0&&lan<1)for(let i=0;i<5;i++){const a=-PI+.4+i*.58;line(px+cos(a)*96,my-30+sin(a)*56,px+cos(a)*128,my-30+sin(a)*84,'#ffe88f',8)}
  const tho=.05*sin(s.t*1.9);at(X0,Y0,lerp(0,.1,ngu),1.0);tay(0,0,1,{chan:0,san:0,shut:1,smile:mat>.3?1:.5,mood:0,look:[.1,-.9],bep:.12+tho,lh:[-122,56],rh:[116,lerp(40,18,ngu)],bui:1});if(ngu<.6||mat>0){const m=ngu<.6?1-ngu/.6:mat;at(0,(.12+tho)*22,0,1);at(0,0,0,1,1-(.12+tho)*.18);const xs=ngu<.6?[-1,1]:[1];for(const d of xs){dot(d*21*1.55,-36,22.5,'#e58a3c');eye(d*21*1.55,-36,21,{look:[.35,-.85],shut:1-m*(ngu<.6?.8:.72)})}done();done()}done();
  if(ngu>.8&&mat<=0)for(let k=0;k<3;k++){const q=frac(s.t*.42+k/3);g.save();fade(sin(q*PI));path2(()=>{const a=X0+70+50*q,b=Y0-90-100*q,c=13+13*q;g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',5);g.restore()}
  if(z<1)ti(330,850,1.25,{look:s.t<sai?[.9,-.4]:[.7,-.1],smile:.9,open:s.t<sai?talk(s.t)*.6:0,mood:s.t>kh&&s.t<ks?.5:0,rh:s.t>kh-.2&&s.t<ks?[104,-84+10*sin(s.t*8)]:[74,-10],lh:s.t>kh-.2&&s.t<sai?[-52,-100]:[-74,-16]});
  leafy(-20,1120,1.25,.5,{a:'#8a3f6a',b:'#c4608a'});motes(18,{c:'#fff6d0',a:.5,dy:-.02});done()}
});

})();
