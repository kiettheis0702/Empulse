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
// ===== dụng cụ vẽ =====
// đường cong đi QUA mọi điểm (Catmull-Rom). Điểm có phần tử thứ ba = 1 là góc nhọn.
function cr(p,close=true){const n=p.length,G=i=>close?p[(i+n)%n]:p[clamp(i,0,n-1)];g.beginPath();g.moveTo(p[0][0],p[0][1]);
  for(let i=0;i<(close?n:n-1);i++){const a=G(i-1),b=G(i),c=G(i+1),d=G(i+2),k=1/6;g.bezierCurveTo(b[2]?b[0]:b[0]+(c[0]-a[0])*k,b[2]?b[1]:b[1]+(c[1]-a[1])*k,c[2]?c[0]:c[0]-(d[0]-b[0])*k,c[2]?c[1]:c[1]-(d[1]-b[1])*k,c[0],c[1])}if(close)g.closePath()}
const khoi=(p,c)=>{cr(p);fill(c)};
function trong(p,fn){g.save();cr(p);g.clip();fn();g.restore()}
// đoạn thon hai đầu tròn bán kính khác nhau (đùi, cẳng, thân cây)
function thon(x,y,r,u,v,q,c){const a=atan2(v-y,u-x),d=hypot(u-x,v-y)||1,b=Math.acos(clamp((r-q)/d,-1,1));g.beginPath();g.arc(x,y,r,a+b,a-b+TAU);g.arc(u,v,q,a-b,a+b);g.closePath();fill(c)}
const tia=(n,f)=>{for(let i=0;i<n;i++)f(i,rand(i*3.7+n))};
// ===== ĐỒNG HỒ CÚC ĐÁ: bảy ngăn xoắn ốc, mỗi ngăn một cấp thời gian =====
const NGAN=['giây','phút','giờ','ngày','tháng','năm','triệu năm'],MAU=['#fff3b0','#ffb02e','#ff4a3d','#b0418f','#5f78b8','#9fe3d0','#a6e04a'];
const _RONG=[1.9,1.9,1.95,2,2.05,2.15,2.75],_TH0=-PI/2-.12-14.7,_B=.102;
const gocDH=k=>{let a=_TH0;for(let i=0;i<7;i++){const q=clamp(k-i);a+=_RONG[i]*q}return a};
const bkDH=(th,R)=>R*exp(_B*(th-(_TH0+14.7)));
const giuaDH=(k,R)=>{const th=gocDH(k),r=(bkDH(th,R)+bkDH(th-TAU,R))/2;return[cos(th)*r,sin(th)*r,th,r]};   // điểm giữa ngăn tại vị trí k
function nganDH(i,R){const a=gocDH(i),b=gocDH(i+1),n=26;for(let j=0;j<=n;j++){const t=lerp(a,b,j/n),r=bkDH(t,R);j?g.lineTo(cos(t)*r,sin(t)*r):g.moveTo(cos(t)*r,sin(t)*r)}for(let j=n;j>=0;j--){const t=lerp(a,b,j/n)-TAU,r=max(R*.1,bkDH(t,R));g.lineTo(cos(t)*r,sin(t)*r)}g.closePath()}
function hinhNgan(i,r,c){ // biểu tượng khắc trong ngăn
  if(i===0)spark(0,0,r,c);else if(i===1){for(const d of[-.35,.35])curve(-r*.8,d*r,0,d*r-r*.7,r*.8,d*r,c,r*.24)}
  else if(i===2)at(0,r*.75,0,r/95),path('M0 0C-60 0-66-60-24-100C-26-70-6-66 0-90C4-120-6-140 10-160C20-120 66-70 52-30C44-6 22 0 0 0',c),done();
  else if(i===3){dot(-r*.45,r*.1,r*.36,c);dot(r*.4,r*.12,r*.4,c);dot(0,-r*.2,r*.5,c);box(-r*.8,r*.1,r*1.6,r*.38,c,r*.18)}
  else if(i===4){g.beginPath();g.arc(0,0,r*.75,.7,TAU-.7+.0);g.arc(r*.42,0,r*.56,TAU-1.05,1.05,true);g.closePath();fill(c)}
  else if(i===5){line(0,r*.8,0,-r*.1,c,r*.16);at(0,-r*.05,0,r/60);path('M0 0C-14-34-52-32-56-30C-50-2-22 8 0 0M0-6C10-40 44-46 54-44C52-12 26 4 0-6',c);done()}
  else{poly([[-r*1.1,r*.6],[-r*.35,-r*.6],[r*.05,r*.05],[r*.4,-r*.35],[r*1.1,r*.6]],c)}}
function dongHo(x,y,R,o={}){const {k=0,lit=k,t=T,song=0,reu=0,hand=1,icon=1,rot=0,nhin=[.6,.1]}=o;at(x,y,rot);
  if(song>0){ // con cúc đá sống thò ra: xúc tu + mắt
    const a=gocDH(7),r=(bkDH(a,R)+bkDH(a-TAU,R))/2,u=R*.62*song;g.save();g.translate(cos(a)*r,sin(a)*r);g.rotate(.1);
    for(let i=0;i<9;i++){const q=(i-4)/4,w=sin(t*3+i*1.3)*R*.07;curve(u*.55,q*R*.16,u*1.05,q*R*.3+w,u*(1.5-.2*abs(q)),q*R*.42+w*2,i%2?'#ff7a8a':'#ff9f7a',R*.065*(1-abs(q)*.25))}
    khoi([[-R*.25,-R*.2],[u*.4,-R*.24],[u*.85,-R*.16],[u*.92,0],[u*.85,R*.16],[u*.4,R*.23],[-R*.25,R*.2]],'#ff8f7f');oval(u*.35,R*.12,u*.5,R*.08,'#e8606f');eye(u*.5,-R*.05,R*.1,{look:nhin,iris:'#4a1240'});g.restore()}
  g.save();g.save();g.translate(R*.03,R*.05);g.beginPath();for(let j=0;j<=90;j++){const th=gocDH(7)-TAU*j/90,rr=bkDH(th,R)*1.05;g.lineTo(cos(th)*rr,sin(th)*rr)}g.closePath();fill('#1b0b3a44');g.restore();
  // vỏ ngoài
  g.beginPath();for(let j=0;j<=90;j++){const th=gocDH(7)-TAU*j/90,rr=bkDH(th,R)*1.045+R*.012*sin(th*20);g.lineTo(cos(th)*rr,sin(th)*rr)}g.closePath();fill('#8a4a2f');
  g.beginPath();for(let j=0;j<=90;j++){const th=gocDH(7)-TAU*j/90,rr=bkDH(th,R)*1.02+R*.01*sin(th*20);g.lineTo(cos(th)*rr,sin(th)*rr)}g.closePath();fill('#f0b35a');
  for(let i=6;i>=0;i--){const on=clamp(lit-i),c=mix(mix('#5b2f8f',MAU[i],.07),MAU[i],on);
    g.save();g.beginPath();nganDH(i,R*.985);g.clip();g.fillStyle=c;g.fillRect(-R*1.1,-R*1.1,R*2.2,R*2.2);
    const a0=gocDH(i),a1=gocDH(i+1),m=floor((a1-a0)/.155);for(let j=0;j<=m;j++){const th=a0+(j+.5)*(a1-a0)/m,r1=bkDH(th,R),r0=max(R*.1,bkDH(th-TAU,R)),w=(r1-r0);g.beginPath();g.moveTo(cos(th)*r1,sin(th)*r1);const q=th-.05-.1*(1-i/9);g.quadraticCurveTo(cos(q)*(r0+w*.55),sin(q)*(r0+w*.55),cos(th)*r0,sin(th)*r0);pen(j%2?dark(c,.16):lite(c,.16),w*.055)}
    // mảng tối sát vòng trong, vệt sáng sát vòng ngoài
    g.beginPath();for(let j=0;j<=24;j++){const th=lerp(a0,a1,j/24),r=max(R*.1,bkDH(th-TAU,R));g.lineTo(cos(th)*r,sin(th)*r)}pen(alpha(dark(c,.6),.35),R*.05*exp(_B*(a1-gocDH(7)))*1.6);
    g.beginPath();for(let j=0;j<=24;j++){const th=lerp(a0,a1,j/24),r=bkDH(th,R)*.93;g.lineTo(cos(th)*r,sin(th)*r)}pen(alpha('#ffffff',.28),R*.022);g.restore();
    if(on>.02&&on<.999||floor(lit)===i&&on>0){const[p,q]=giuaDH(i+.5,R);glow(p,q,R*.34*on,MAU[i],.5)}}
  // vách ngăn uốn lượn như đường khớp cúc đá thật
  for(let i=0;i<=7;i++){const th=gocDH(i),r1=bkDH(th,R),r0=max(R*.1,bkDH(th-TAU,R));g.beginPath();for(let j=0;j<=14;j++){const r=lerp(r0,r1,j/14),q=th+.09*sin(j/14*TAU*1.5)*R*.2/max(r,R*.2);g.lineTo(cos(q)*r,sin(q)*r)}pen('#ffdf8e',R*.024);}
  g.beginPath();for(let j=0;j<=170;j++){const th=lerp(_TH0,gocDH(7),j/170),r=bkDH(th,R*.985);g.lineTo(cos(th)*r,sin(th)*r)}pen('#ffdf8e',R*.026);
  if(icon)for(let i=0;i<7;i++){const[p,q,,]=giuaDH(i+.5,R),r=R*[.05,.062,.075,.088,.1,.12,.14][i],on=clamp(lit-i);at(p,q);hinhNgan(i,r,on>.4?dark(MAU[i],.62):alpha('#ffe9c4',.55));done()}
  if(reu)for(let i=0;i<16;i++){const th=2.1+i*.13,r=bkDH(gocDH(7)-TAU+((th+PI/2+.12)%TAU),R)*1.02;dot(cos(th)*r,sin(th)*r,R*(.035+.04*rand(i))*reu,i%2?'#3fae5a':'#7bd06a')}
  if(hand){const[p,q,th,r]=giuaDH(k,R),L=r,sw=.02*sin(t*TAU);at(0,0,th+sw);g.save();g.translate(R*.014,R*.022);poly([[-R*.13,-R*.028],[L*.55,-R*.03],[L,0],[L*.55,R*.03],[-R*.13,R*.028]],'#1b0b3a66');g.restore();
    poly([[-R*.15,-R*.03],[L*.55,-R*.026],[L+R*.03,0],[-R*.15,0]],'#ffffff');poly([[-R*.15,R*.03],[L*.55,R*.026],[L+R*.03,0],[-R*.15,0]],'#e6d3ff');dot(-R*.15,0,R*.045,'#ff3d6e');done()}
  dot(0,0,R*.085,'#8a4a2f');dot(0,0,R*.07,'#ffdf8e');dot(-R*.015,-R*.02,R*.035,'#fff7da');g.restore();done()}
function beDa(x,y,s,o={}){const {c='#6b5a8e',m='#3fae5a'}=o;at(x,y,0,s);khoi([[-330,60,1],[-300,-10],[-210,-46],[-90,-34],[0,-60],[120,-38],[230,-52],[310,0],[340,60,1]],dark(c,.25));khoi([[-300,60,1],[-262,0],[-150,-26],[-40,-20],[60,-40],[170,-20],[260,-26],[300,60,1]],c);tia(9,(i,r)=>box(-240+i*56,-4+24*r,34,7,dark(c,.18),3));khoi([[-262,-6],[-180,-52],[-90,-36],[-60,-12],[-110,-10],[-140,12],[-180,-6],[-220,18]],m);khoi([[120,-40],[200,-56],[262,-30],[280,-2],[240,-8],[210,14],[180,-14]],dark(m,.12));done()}
// ===== CHỊ ĐẠI: khủng long bạo chúa =====
const TREX={c:'#3b4fb0',d:'#28347f',l:'#6d86e0',b:'#ffd9a3',s:'#ff6b5e',m:'#ffb25c'};
function banChanKL(x,y,r,c,d){at(x,y,r);path('M-34 4C-40-22-20-38 4-34C40-30 70-16 96 2Q98 8 90 8H-26Q-34 8-34 4Z',c);path('M-34 4C-30-6-10-6 0 8H-26Q-34 8-34 4Z',d);for(const i of[0,1,2]){const u=40+i*24;path(`M${u} -9q24 1 34 17q-22 3-36-2z`,'#fff0cf')}done()}
function chanKL(hx,hy,fx,fy,c,d,nang=0){ // hông → gối → cổ chân → bàn chân; fy<0 là nhấc chân
  const ax=fx-46-16*nang,ay=fy-88+16*nang,L1=172,L2=158,D=min(hypot(ax-hx,ay-hy),L1+L2-2),a=atan2(ay-hy,ax-hx),k=clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1),b=a-Math.acos(k),kx=hx+cos(b)*L1,ky=hy+sin(b)*L1;
  thon(kx,ky,42,ax,ay,22,d);thon(ax,ay,22,fx-8,fy-20,22,d);thon(hx,hy,92,kx,ky,44,c);thon(kx-4,ky-4,34,ax-4,ay,17,c);thon(ax-3,ay,17,fx-10,fy-22,18,c);banChanKL(fx,fy,nang*.45,c,d);
  g.save();fade(.5);thon(hx-22,hy-26,40,kx-14,ky-14,14,lite(c,.16));g.restore()}
const buocKL=(u,A)=>{u=frac(u);const q=(u-.56)/.44;return u<.56?[lerp(A,-A,u/.56),0,0]:[lerp(-A,A,smooth(q)),-74*sin(q*PI),sin(q*PI)]};     // nhịp bước: [x, y, độ nhấc]
function dauKL(o={}){ // gốc ở khớp cổ, nhìn sang phải
  const {open=0,mood=0,look=[.3,0],lid=0,shut,t=T,c=TREX,smile=0,ngu=0}=o,j=open*.42;
  // hàm dưới
  at(6,26,j);khoi([[-46,-34],[0,-22],[60,-14],[130,-16],[205,-16],[240,-14],[246,4],[214,24],[130,38],[50,46],[-6,40],[-44,18]],c.d);khoi([[-10,10],[60,18],[140,14],[238,4],[212,24],[130,38],[50,46],[-6,40]],c.b);
  if(open>.12)tia(6,(i)=>poly([[92+i*24,-14],[103+i*24,-37],[114+i*24,-14]],'#fff6df'));done();
  if(open>.05){g.save();g.beginPath();g.moveTo(20,20);g.lineTo(240,-6);g.lineTo(6+cos(j)*238+0,26+sin(j)*238-14);g.lineTo(30,44);g.closePath();fill('#5c1233');g.beginPath();g.ellipse(120,26+sin(j)*70,74*min(1,open*1.6),15*open+3,j*.7+.02,0,TAU);fill('#ff6f86');g.restore()}
  // sọ trên
  const up=[[-78,30],[-72,-30],[-34,-78],[14,-104],[56,-122],[88,-108],[130,-98],[190,-94],[238,-82],[268,-52],[272,-16],[254,-2],[206,2],[150,10],[92,14],[44,30],[0,44],[-40,50]];
  tia(7,(i)=>{const x=96+i*25;poly([[x,4-i*.9],[x+10,28-i*.6+(i%2)*6],[x+20,2-i*.9]],'#fff6df')});
  khoi(up,c.c);trong(up,()=>{khoi([[-90,60],[-60,10],[20,12],[90,-10],[180,-14],[290,-22],[290,30],[90,60]],c.d);khoi([[60,-126],[96,-104],[200,-92],[262,-66],[250,-74],[180,-84],[96,-92],[50,-96]],c.l);
    khoi([[-40,-90],[0,-110],[16,-60],[-6,-20],[-26,-56]],c.s);khoi([[126,-104],[156,-102],[150,-74],[138,-62]],c.s);khoi([[176,-100],[202,-98],[196,-78],[186,-68]],c.s);tia(5,i=>dot(100+i*26,-34+6*(i%2),5,c.l))});
  oval(242,-60,9,6,'#171c4a',-.5);
  // mắt
  dot(62,-66,27,c.d);eye(62,-66,21,{look,shut:shut??max(ngu,blink(t,3)),c:'#fff7d6',iris:'#3a1030'});
  g.save();g.translate(62,-66);g.rotate(-mood*.45);path('M-36-14C-24-38 20-40 40-20C34-10 20-14 2-15C-14-16-26-12-36-14Z',c.s);if(lid)box(-28,-26,56,14+lid*22,c.c,8);g.restore();
  if(smile)curve(20,28,34,24-18*smile,30,8,c.d,7);else curve(26,30,42,26,46,18,c.d,6)}
function trex(x,y,s,o={}){const {dir=1,t=T,di=null,A=92,lean=0,dau=0,co=0,tay,fan=0,c=TREX,bong=1,chan,bop=1}=o; // di = pha bước (vòng), null = đứng
  const w=di==null?0:di,wk=di!=null,b=wk?8*cos(w*TAU*2):3*sin(t*1.7)*bop,F=chan||(wk?[buocKL(w,A),buocKL(w+.5,A)]:[[62,0,0],[-44,0,0]]);
  at(x,y,0,s*dir,s);if(bong)softShadow(-20,8,330,30,.38);
  const hx=-34,hy=-338+b;
  at(hx,hy,lean);g.translate(-hx,-hy);
  const du=(xx)=>{const q=max(0,(-110-xx)/520);return pow(q,1.5)*(46*sin(t*1.5-q*1.6)+(wk?22*sin(w*TAU):0)-90*fan)},Y=(xx,yy)=>[xx,yy+b+du(xx)];
  const hu=[212+co*10,-548+co*26+b];
  // tay xa
  {const T2=tay?[tay[0]+22,tay[1]-12]:[262+3*sin(t*2+1),-318+b];limb(218,-398+b,T2[0],T2[1],44,40,1,c.d,20)}
  g.restore();chanKL(hx+26,hy+8,F[1][0]+20,F[1][1],c.d,dark(c.d,.3),F[1][2]);at(hx,hy,lean);g.translate(-hx,-hy);
  const than=[Y(150,-572),Y(84,-520),Y(0,-484),Y(-100,-470),Y(-210,-448),Y(-340,-424),Y(-480,-408),[...Y(-640,-404),1],Y(-480,-378),Y(-340,-364),Y(-220,-326),Y(-120,-272),Y(-40,-246),Y(60,-256),Y(150,-300),Y(214,-356),Y(252,-420),Y(268,-480),[hu[0]+48,hu[1]+30],[hu[0]+10,hu[1]-70]];
  // lông gáy
  for(let i=0;i<10;i++){const q=i/9,p=quad([hu[0]-26,hu[1]-70],[104,-560+b],[-30,-478+b],q),r=-2.25+.35*q+.1*sin(t*2.4+i*.7)-fan*.2;at(p[0],p[1],r,1-.25*q);path('M0-13C30-26 58-14 76 0C56 10 28 12 0 12Z',i%2?c.s:c.m);done()}
  khoi(than,c.c);trong(than,()=>{ // bụng sáng, mảng tối, sọc lưng
    khoi([Y(-660,-396),Y(-340,-392),Y(-200,-372),Y(-60,-330),Y(80,-330),Y(180,-390),Y(230,-470),Y(262,-560),Y(330,-470),Y(200,-220),Y(-60,-200),Y(-330,-320)],c.d);
    khoi([Y(-120,-262),Y(-20,-292),Y(80,-296),Y(170,-352),Y(222,-430),Y(248,-520),Y(320,-440),Y(200,-240),Y(20,-200)],c.b);tia(6,i=>curve(...Y(34+i*36,-286-i*i*5),...Y(60+i*36,-262-i*i*5),...Y(88+i*36,-268-i*i*8),'#eeb277',6));
    for(let i=0;i<9;i++){const xx=96-i*74,yy=-540+(i<3?i*28:56+(i-2)*10),h=lerp(118,40,i/8);khoi([Y(xx-26,yy),Y(xx+30,yy-10),Y(xx+10,yy+h*.6),[...Y(xx-10,yy+h),1],Y(xx-18,yy+h*.5)],c.s)}
    khoi([Y(140,-590),Y(80,-528),Y(-10,-492),Y(-120,-476),Y(-300,-442),Y(-300,-430),Y(-110,-460),Y(0,-474),Y(90,-508),Y(150,-560)],c.l);tia(16,(i,r)=>oval(...Y(-250+i*26,-400+40*r),9*(.5+r),5,c.l,-.2))});
  // tay gần
  {const T1=tay||[250+4*sin(t*2),-306+b],p=limb(196,-392+b,T1[0],T1[1],48,44,1,c.c,24);for(const q of[-.35,.35])at(p[0],p[1],atan2(T1[1]+392-b,T1[0]-196)*.4+q),path('M-4-7L24-3L30 4L-4 7Z','#fff0cf'),done();dot(p[0],p[1],12,c.c)}
  at(hu[0],hu[1],dau+(wk?.03*sin(w*TAU*2):0));dauKL({...o,t,c});done();
  g.restore();chanKL(hx-14,hy+16,F[0][0]-20,F[0][1],c.c,c.d,F[0][2]);done()}
// ===== KHOAI: thú nhỏ đào hang =====
const KH={c:'#d98f3e',d:'#a8602c',l:'#f4b968',b:'#ffe6bb',n:'#ff7d8f'};
function khoai(x,y,s,o={}){const {dir=1,t=T,look=[.4,0],mood=0,shut,open=0,lh,rh,tai=0,rung=0,rot=0,run=null,bong=1,to=1,c=KH,mo=0}=o,b=run==null?2.5*sin(t*3):0,r=rung*3*sin(t*63);
  at(x+r,y,0,s*dir,s);if(bong)softShadow(0,4,96,14,.35);
  if(run!=null)g.translate(0,-abs(sin(run*TAU))*20);g.rotate(rot+(run!=null?.22:0));
  const tw=sin(t*2.2)*14;g.beginPath();g.moveTo(-60,-28);g.bezierCurveTo(-130,-6,-150,-60+tw,-190,-70+tw);pen(c.d,13);oval(-196,-74+tw,24,13,c.d,.5);oval(-200,-77+tw,14,7,c.l,.5);
  for(const d of[-1,1]){const q=run==null?0:sin(run*TAU+(d>0?PI:0))*34;oval(d*34+10+q,-8,30,13,c.d);oval(d*34+16+q,-10,20,7,c.n)}
  const th=[[-86,-52],[-88,-112],[-66,-172],[-22,-212],[36,-214],[80,-186],[110,-148],[128,-124],[118,-104],[92,-92],[88,-52],[64,-14],[0,-4],[-58,-12]].map(([a,e])=>[a,e+(e<-60?b:0)]);
  for(const d of[-1,1])at(d*36-4+(d>0?18:0),-204+b,(d*.34)+tai*d*-.5+.06*sin(t*5+d)*(mood>0?1:.3),1,1+tai*.25),oval(0,-22,26,33,c.d),oval(2,-18,16,22,c.n),done();
  khoi(th,c.c);trong(th,()=>{khoi([[-100,-90],[-60,-40],[20,-30],[100,-60],[130,20],[-110,20]],c.d);khoi([[-30,-6],[-34,-70],[10,-104],[70,-96],[92,-60],[70,-4]],c.b);khoi([[-70,-150],[-36,-200],[20,-208],[-10,-190],[-50,-140]],c.l);for(const[a,e]of[[-66,-88],[-52,-64],[-70,-120],[-38,-104]])oval(a,e+b,6,4,c.d,.4);khoi([[60,-130],[100,-140],[140,-122],[118,-98],[70,-96]],c.b)});
  // mắt, mũi, răng, râu
  oval(26,-150+b,30,32,'#ffe6bb66');for(const[a,k]of[[6,1],[66,.92]])eye(a,-152+b,24*k*to,{look,shut:shut??blink(t,1),iris:'#2a1036'});
  if(mood)for(const[a,d]of[[6,-1],[66,1]])curve(a-18,-190+b+(mood<0?d*-9:d*5)*abs(mood),a,-198+b,a+18,-190+b+(mood<0?d*9:-d*5)*abs(mood),c.d,7);
  dot(126,-124+b,11,c.n);dot(123,-128+b,4,'#fff');oval(40,-116+b,12,7,'#ff8f7a77');
  if(open>.08){at(96,-104+b,.1,.55);mouth(0,0,50,{open});done()}else curve(78,-104+b,92,-98+b,108,-104+b,'#5c2a1e',5);box(96,-105+b,9,15+3*open*3,'#fff',3);box(106,-106+b,9,14+3*open*3,'#fff',3);
  for(const q of[-1,0,1])curve(104,-114+b+q*4,140,-118+b+q*12,166,-114+b+q*20+3*sin(t*6+q),'#fff3dc',2.6);
  const L=lh||[4,-62+b],Rr=rh||[66,-64+b];limb(-38,-84+b,L[0],L[1],32,32,1,c.d,17);limb(74,-80+b,Rr[0],Rr[1],30,30,-1,c.d,17);for(const p of[L,Rr])dot(p[0],p[1],10,c.n);done()}
// ===== BA SỪNG =====
const BS={c:'#ff9d42',d:'#d9622f',l:'#ffc56e',b:'#ffe2ad',f:'#f2447f',f2:'#ffd34d'};
function baSung(x,y,s,o={}){const {dir=1,t=T,dau=0,di=null,look=[.4,.2],mood=0,shut,open=0,c=BS,bong=1,nhai=0}=o;at(x,y,0,s*dir,s);if(bong)softShadow(0,6,330,30,.36);const w=di;
  const ch=(hx,ph,k,m)=>{const p=w==null?[0,0]:buocKL(w+ph,46);thon(hx,-190,62*k,hx+p[0]*.55,-80+p[1]*.5,38*k,m);thon(hx+p[0]*.55,-80+p[1]*.5,36*k,hx+p[0],-22+p[1],34*k,m);path(`M${hx+p[0]-40} ${p[1]+4}q0-40 40-42q42 0 46 42z`,m);for(const i of[0,1,2])oval(hx+p[0]-12+i*22,p[1]-2,10,8,c.b)};
  ch(-150,.5,.95,c.d);ch(150,0,.95,c.d);
  const b=3*sin(t*1.6),tw=16*sin(t*1.4),th=[[-250,-190],[-240,-290],[-150,-362],[-20,-384],[110,-366],[210,-320],[250,-240],[220,-150],[110,-108],[-60,-100],[-190,-118]].map(([a,e])=>[a,e+b]);
  khoi([[-180,-300+b],[-270,-250+b],[-370,-170+tw],[-440,-96+tw,1],[-350,-110+tw],[-250,-140],[-170,-150]],c.c);
  khoi(th,c.c);trong(th,()=>{khoi([[-280,-200],[-150,-170],[40,-160],[260,-210],[270,-60],[-280,-60]],c.d);khoi([[-160,-120],[0,-150],[170,-130],[200,-60],[-180,-60]],c.b);tia(8,(i,r)=>khoi([[-210+i*52,-390],[-176+i*52,-390],[-184+i*52,-300+20*r],[-196+i*52,-268+20*r,1]],c.f));khoi([[-230,-270],[-150,-346],[0,-366],[120,-350],[0,-352],[-140,-328]],c.l);tia(14,(i,r)=>oval(-190+i*27,-236+36*r,9,5,c.l))});
  ch(-90,0,1,c.c);ch(206,.5,1,c.c);
  at(206,-286+b,dau);
  // diềm cổ
  const dm=[];for(let i=0;i<=8;i++){const a=2.05+i*.355;dm.push([10+cos(a)*178,-40+sin(a)*182])}const vi=dm.map(([a,e])=>[a,e]);for(const[a,e]of vi)dot(a,e,19,c.b);khoi([...dm,[70,-10],[30,60]],c.f);trong([...dm,[70,-10],[30,60]],()=>{for(let i=0;i<5;i++){const a=2.4+i*.55,xx=10+cos(a)*118,yy=-40+sin(a)*120;oval(xx,yy,30,24,c.f2,a);oval(xx,yy,14,11,'#7a1450',a)}ring(10,-40,176,dark(c.f,.25),16)});
  // hàm + mặt
  at(60,60,open*.2+nhai*.1*(sin(t*9)+1));khoi([[-20,-20],[60,0],[134,14],[110,40],[40,42],[-30,20]],c.d);done();
  // sừng xa
  khoi([[56,-60],[110,-130],[196,-196],[236,-204,1],[190,-128],[110,-44]],'#e8cfa0');
  const mt=[[-40,-60],[10,-96],[70,-84],[120,-44],[170,-10],[196,40],[176,74],[146,62],[110,56],[40,64],[-20,50],[-52,0]];khoi(mt,c.c);trong(mt,()=>{khoi([[-60,20],[40,24],[140,10],[210,60],[40,100],[-60,80]],c.d);khoi([[146,-10],[204,20],[190,90],[140,66],[132,30]],c.b)});
  khoi([[126,-36],[150,-84],[168,-92,1],[172,-40],[158,-12]],'#fff3d4');khoi([[24,-76],[70,-150],[150,-226],[196,-240,1],[156,-160],[84,-62]],'#fff3d4');curve(60,-100,90,-136,150,-196,'#e8cfa0',8);
  oval(162,24,8,5,'#7a2f1a');eye(66,-22,19,{look,shut:shut??blink(t,2),iris:'#3a1030'});g.save();g.translate(66,-22);g.rotate(-mood*.4);curve(-24,-20,0,-34,28,-20,c.d,9);g.restore();done();done()}
// ===== CON CHIM ĐẤT: nhân vật giấu mặt từ cảnh đầu =====
const CD={c:'#c8503c',d:'#8d2f36',w:'#1f7f86',w2:'#3cb8a8',b:'#fff0d2',m:'#ffc23c'};
function chimDat(x,y,s,o={}){const {dir=1,t=T,mo=0,di=null,look=[.4,0],shut,canh=0,open=0,c=CD,bong=1}=o,b=di==null?1.5*sin(t*4):0;at(x,y,0,s*dir,s);if(chimDat.ghi){const m=g.getTransform();chimDat.ghi.push([m.e,m.f-62*abs(m.d),abs(m.d)])}if(bong)softShadow(0,3,62,9,.32);
  for(const d of[1,-1]){const p=di==null?[d*10,0]:buocKL(di+(d>0?.5:0),22),kx=d*8-6;g.beginPath();g.moveTo(d*8,-62);g.lineTo(kx-8+p[0]*.4,-32+p[1]*.3);g.lineTo(p[0],-3+p[1]*.4);pen(d>0?'#c98722':c.m,6);curve(p[0]-10,-2+p[1]*.4,p[0]+4,-8+p[1]*.4,p[0]+20,-2+p[1]*.4,d>0?'#c98722':c.m,5)}
  at(0,-80+b,mo*.5);path('M-40-16C-74-34-104-26-122-10C-100-10-92 0-108 10C-84 8-62 14-36 16Z',c.d);
  const th=[[-54,-4],[-30,-34],[10,-38],[36,-58],[42,-92],[60,-112],[84,-104],[88,-84],[72,-64],[66,-30],[46,14],[4,34],[-36,22]];khoi(th,c.c);trong(th,()=>{khoi([[20,40],[40,-20],[50,-60],[66,-78],[100,-70],[80,40]],c.b);khoi([[-60,10],[0,20],[60,0],[60,50],[-60,50]],dark(c.b,.1));khoi([[40,-118],[66,-122],[92,-104],[70,-98],[50,-96]],c.d)});
  at(-8,-14,-canh*1.4);path('M20-14C-6-30-50-20-84 14C-56 14-40 18-20 26C6 28 28 8 20-14Z',c.w);path('M8-8C-14-16-38-8-58 10C-34 8-20 12-8 16C8 14 14 2 8-8Z',c.w2);done();
  if(open)path('M80-88L104-80L84-78Z','#b87414');path(`M82-98C100-100 114-92 122-84C108-84 96-82 84-82Z`,c.m);eye(74,-94,8,{look,shut:shut??blink(t,5),c:'#fff',iris:'#1b0b3a'});done();done()}
// ===== THẰN LẰN BAY =====
function thanBay(x,y,s,o={}){const {t=T,dir=1,c='#8a2f7a',l='#ff8f6b',v=.8}=o,f=.35+.65*sin(t*v*TAU);at(x,y-14*f,-.06+.04*sin(t),s*dir,s);
  const canh=(u,m,vien)=>{const W1=[-10-40*(1-u),-150*f*u-20],TT=[-300*u-40,-150*f*u-110*f*u*cos(.4)+40*(1-abs(f))];khoi([[46,-10,1],[30,-60*f*u-14],[...W1,1],[-150*u,-190*f*u-6],[...TT,1],[-210*u,-70*f*u+4],[-150,-10*f],[-96,8,1]],m);g.beginPath();g.moveTo(40,-8);g.lineTo(...W1);g.quadraticCurveTo(-140*u,-200*f*u-16,...TT);pen(vien,11);curve(W1[0]-20,W1[1]+10,-90*u,-50*f*u,-110,0,alpha(vien,.4),4)};
  canh(.86,dark(l,.32),dark(c,.25));khoi([[-130,8],[-40,-20],[40,-22],[86,-34],[110,-26],[60,12],[-20,20]],c);canh(1,l,c);khoi([[78,-44],[110,-56],[150,-40],[270,-16,1],[150,-14],[100,-14]],'#ffd9a3');khoi([[104,-54],[60,-86],[24,-92,1],[80,-46]],c);dot(118,-38,6,'#2a1036');done()}
// ===== THIÊN THẠCH =====
function thienThach(x,y,r,o={}){const {rot=0,hot=0,seed=4,ang=-2.4,c='#5b4a86'}=o,N=16,pt=i=>{const a=i/N*TAU,k=r*(.86+.2*rand(seed*5+i)+(i%5===0?.05:0));return[cos(a)*k,sin(a)*k]},ps=Array.from({length:N},(_,i)=>pt(i));
  at(x,y,rot);const lx=cos(ang-rot),ly=sin(ang-rot);khoi(ps,c);trong(ps,()=>{
    khoi(ps.map(([a,b])=>[a*1.02-lx*r*.34,b*1.02-ly*r*.34]),dark(c,.34));khoi(ps.map(([a,b])=>[a*.86+lx*r*.2,b*.86+ly*r*.2]),c);
    g.save();fade(.9);khoi(ps.map(([a,b],i)=>[a*.52+lx*r*.36,b*.5+ly*r*.36]),lite(c,.13));g.restore();
    for(let i=0;i<13;i++){const a=rand(i*3+seed)*TAU,q=r*.84*sqrt(rand(i+seed*9)),k=r*(.05+.13*rand(i*7+seed)),X=cos(a)*q,Y=sin(a)*q;oval(X,Y,k,k*.86,dark(c,.42),a);oval(X-lx*k*.24,Y-ly*k*.24,k*.8,k*.66,dark(c,.16),a);g.save();fade(.7);const m=atan2(-ly,-lx);ring(X,Y,k*.98,lite(c,.42),k*.12,m-.9,m+.9);g.restore()}
    for(let i=0;i<9;i++){const a=rand(i+40)*TAU,q=r*rand(i+60)*.9;at(cos(a)*q,sin(a)*q,rand(i)*3);box(-r*.07,0,r*.14,r*.018,i%2?lite(c,.3):dark(c,.4),r*.01);done()}
    if(hot>0){const hx=cos(o.huong??2.1),hy=sin(o.huong??2.1);g.save();g.rotate(-rot);g.fillStyle=lgrad(-hx*r*.1,-hy*r*.1,hx*r,hy*r,alpha('#ff3d1f',0),alpha('#ff6a2a',.8*hot),alpha('#fff3b0',hot));g.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);g.restore()}});
  g.save();cr(ps);g.clip();g.lineJoin='round';cr(ps);pen(alpha('#c9b8ff',.55),r*.05);g.restore();done()}

// ===== RÙA nhỏ, CÁ TẦM, THẰN LẰN BIỂN, THÁP MÂY LÙA =====
function rua(x,y,s,o={}){const {dir=1,thut=0,t=T,di=0}=o;at(x,y,0,s*dir,s);softShadow(0,2,80,10,.3);for(const d of[-1,1])oval(d*40+8*sin(di*TAU+d),-6,20*(1-thut*.7),11,'#3f8f5a');at(58-46*thut,-26,-.1);khoi([[-20,-8],[14,-22],[40,-14],[44,4],[20,14],[-20,14]],'#5fbf6f');eye(24,-8,7,{shut:thut>.6?1:blink(t,4)});done();khoi([[-84,-10],[-70,-56],[-10,-82],[50,-60],[72,-14],[0,-2]],'#c9603c');trong([[-84,-10],[-70,-56],[-10,-82],[50,-60],[72,-14],[0,-2]],()=>{for(const[a,b]of[[-44,-44],[0,-58],[40,-40],[-20,-22],[26,-18]])dot(a,b,17,'#f0a04a');box(-90,-14,180,14,'#8d3a36')});done()}
const CTAM={c:'#5f86b8',d:'#36558c',b:'#ffe9cf',v:'#a8d0ea'};
function caTam(x,y,s,o={}){const {t=T,dir=1,open=0,c=CTAM,rot=0,xq=0,look=[.4,.1],shut,v=1}=o,q=i=>sin(t*3.2*v-i*.8)*(6+i*7);at(x,y,rot,s*dir,s); // đầu bên phải, mũi dài kiểu cá mái chèo/tầm
  const L=[];for(let i=0;i<8;i++)L.push([210-i*92,q(i)*.5]);const tr=[[430,-6],[330,-30],[236,-66],[130,-92],[10,-92],[-130,-70],[-270,-44],[-400,-24]],be=[[-400,18],[-270,34],[-130,62],[10,84],[130,86],[236,70],[290,46],[330,16]];
  const w=p=>[p[0],p[1]+(p[0]<120?q((120-p[0])/92)*.7:0)],th=[...tr.map(w),...be.map(w)],E=w([-410,0]);
  khoi([[E[0]+20,E[1]-20],[E[0]-70,E[1]-70],[E[0]-190,E[1]-160,1],[E[0]-120,E[1]-20],[E[0]-150,E[1]+80,1],[E[0]-50,E[1]+44],[E[0]+20,E[1]+20]],c.d);khoi([w([-150,-70]),w([-200,-150]),[...w([-280,-160]),1],w([-250,-50])],c.d);
  khoi(th,c.c);trong(th,()=>{khoi([[440,10],[240,30],[0,30],[-420,10],[-420,120],[300,140]].map(w),c.b);khoi([[330,-40],[130,-104],[-420,-60],[-420,-34],[-100,-70],[120,-76]].map(w),c.v);for(let i=0;i<13;i++){const p=w([200-i*46,-62+i*2.6]),r=w([200-i*46,8]);at(p[0],p[1]);poly([[-20,8],[0,-20],[20,8],[0,18]],'#e8f4ff');done();at(r[0],r[1]);poly([[-15,0],[0,-10],[15,0],[0,10]],'#e8f4ff');done()}});
  khoi([w([120,60]),w([60,130]),[...w([-20,150]),1],w([40,64])],c.d);khoi([w([-120,56]),w([-160,110]),[...w([-220,116]),1],w([-180,46])],c.d);
  if(open>.03){khoi([[250,44],[300,30],[346,14],[330,40+60*open],[290,60+84*open],[250,66+50*open]],'#4a1533');khoi([[236,62],[262,60+60*open],[300,70+88*open],[336,46+60*open],[330,62+66*open],[292,92+92*open],[240,84+40*open]],c.b)}else curve(262,52,300,44,338,18,c.d,6);
  for(const i of[0,1,2])curve(330+i*20,12-i*3,330+i*20+6*sin(t*3+i),44,322+i*20+10*sin(t*2+i),60,c.d,5);
  g.beginPath();g.moveTo(176,-66);g.quadraticCurveTo(110,0,176,64);pen(c.d,9);if(xq>0){g.save();fade(xq);khoi([[176,-60],[110,-40],[90,6],[112,50],[176,60],[150,0]],'#ff5f6f');for(let i=0;i<6;i++)curve(168-i*11,-48+i*3,128-i*11,0,168-i*11,50-i*3,'#a8203f',5);g.restore()}
  eye(256,-22,17,{look,shut:shut??blink(t,6),iris:'#1b1440'});done()}
function thanLanBien(x,y,s,o={}){const {t=T,dir=1,open=0,look=[.3,-.5],c='#6a4fc0',l='#9a86ea',b='#ffe2c4'}=o;at(x,y,0,s*dir,s);const th=[[-160,200],[-150,60],[-110,-20],[-50,-70],[30,-86],[130,-66],[250,-34],[262,-14],[140,4],[60,14],[20,60],[20,200]];at(40,10,open*.4);khoi([[-40,-20],[60,-6],[200,0],[210,14],[80,36],[0,40]],b);done();khoi(th,c);trong(th,()=>{khoi([[20,20],[-20,90],[-20,220],[60,220],[60,10]],b);for(let i=0;i<7;i++)khoi([[-170,-10+i*34],[-90,-6+i*34],[-60,8+i*34],[-120,16+i*34]],l);khoi([[-60,-76],[40,-92],[250,-40],[120,-54],[20,-66]],l)});tia(5,i=>poly([[110+i*28,2-i*3],[118+i*28,20-i*3],[126+i*28,1-i*3]],'#fff'));dot(40,-44,19,dark(c,.3));eye(40,-44,15,{look,shut:blink(t,8)});dot(236,-34,5,'#2a1450');done()}

// ==== src/05-canhquan.js
// ===== CẢNH QUAN kỷ Phấn Trắng: rừng nhiều lớp, mỗi bảng màu một không khí =====
const PAL={
 sang:{sky:['#ff8fab','#ffc2a8','#ffeec2','#8fe9d2','#25bfc0'],sun:'#fff6d0',cl:'#fff3e6',f1:'#7fdcc6',f2:'#43c0ae',m:'#1f9f97',m2:'#157f85',n:'#0d5f70',n2:'#0a4659',tr:'#8b3f66',tr2:'#5c2856',dat:'#ff8a7a',dat2:'#e8606f',co:'#2fc08a',co2:'#7be3a0',nuoc:'#19b9d4',nuoc2:'#8df0ea',hoa:'#ff5f8f',hoa2:'#ffe26a'},
 lam:{sky:['#ffc6a3','#ff9fb0','#a88be0','#4a6fd0'],sun:'#fff0c0',cl:'#ffe1d6',f1:'#8d8fe0',f2:'#5f7cd0',m:'#2f6cb0',m2:'#1f5596',n:'#163f78',n2:'#0f2c5c',tr:'#7a3a78',tr2:'#4a2460',dat:'#6f5fc0',dat2:'#4a3f96',co:'#2fa8a0',co2:'#7fe0c0',nuoc:'#2f8fe0',nuoc2:'#a8e0ff',hoa:'#ff7f9a',hoa2:'#ffd76a'},
 cam:{sky:['#ffe08a','#ffab5e','#f2617a','#7a3a96'],sun:'#fff6c8',cl:'#ffd0a0',f1:'#e0788a',f2:'#b8557f',m:'#8a3a78',m2:'#6a2c6c',n:'#4a1f5a',n2:'#331547',tr:'#5c2452',tr2:'#3a163f',dat:'#d95a4a',dat2:'#a83a52',co:'#7a7f3a',co2:'#e0b84a',nuoc:'#c85a90',nuoc2:'#ffc88a',hoa:'#ffd34d',hoa2:'#ff8f5a'}};
function giat(n,x0,y0,w,h,c,o={}){for(let i=0;i<n;i++){const z=.4+rand(i*3+n);box(x0+rand(i+n)*w,y0+rand(i*7+n)*h,(o.w||46)*z,o.h||6,c,3)}}         // vệt gạch ngang làm chất
function cayTung(x,y,s,c,tr,o={}){at(x,y,0,s);poly([[-26,0],[-12,-560],[12,-560],[26,0]],tr);poly([[4,0],[4,-560],[12,-560],[26,0]],dark(tr,.25));for(let i=0;i<9;i++){const w=lerp(168,34,i/8),yy=-170-i*56,d=i%2?1:-1;khoi([[-w,yy+16],[-w*.6,yy-18],[0,yy-40],[w*.7,yy-14],[w,yy+22],[w*.3,yy+12],[0,yy+26],[-w*.4,yy+10]],i%2?c:dark(c,.14));box(-w*.6,yy-6,w*.5,6,lite(c,.2),3);box(w*.1+d*10,yy-16,w*.34,5,lite(c,.12),3)}poly([[-30,-640],[0,-740],[30,-640]],c);done()}
function cayCo(x,y,s,c,tr,o={}){const {l=80,t=0,sway=0,n=9}=o;at(x,y,0,s);g.beginPath();g.moveTo(-20,0);g.quadraticCurveTo(-10+l*.2,-240,l-10,-430);g.lineTo(l+12,-430);g.quadraticCurveTo(28+l*.2,-240,24,0);g.closePath();fill(tr);for(let i=0;i<9;i++){const q=i/9,p=quad([2,0],[8+l*.2,-240],[l,-430],q);box(p[0]-16*(1-q*.4),p[1]-8,34*(1-q*.35),7,dark(tr,.22),3)}
  for(let i=0;i<n;i++){const a=-PI/2+(i-(n-1)/2)*.42+sway*sin(t*1.1+i*.6),L=210-14*abs(i-(n-1)/2);la(l,-436,a,L,i%2?c:dark(c,.16),lite(c,.2))}dot(l,-432,20,dark(tr,.2));done()}
function la(x,y,a,L,c,v){ // tàu lá cọ: sống cong, rìa xẻ
  const dx=cos(a),dy=sin(a),dr=L*.42*(1-abs(dy)*.3),e=[x+dx*L,y+dy*L+dr],m=[x+dx*L*.62,y+dy*L*.75-6],N=9,up=[],dn=[];for(let i=0;i<=N;i++){const q=i/N,p=quad([x,y],m,e,q),w=L*.17*sin(PI*min(1,q*1.05+.04)),j=i%2?1:.55;up.push([p[0]+dy*w*j*.2,p[1]-w*j*.8]);dn.unshift([p[0]-dy*w*.2,p[1]+w*(i%2?1.25:.5)])}poly([...up,...dn],c);curve(x,y,m[0],m[1],e[0],e[1],v,4)}
function cayMoc(x,y,s,c,tr,o={}){const {hoa,seed=1}=o;at(x,y,0,s);path('M-22 0C-12-90-16-160-60-230L-44-240C-10-200-6-190 0-150C10-200 30-230 74-262L84-248C40-210 22-130 24 0Z',tr);for(const[a,b,r,k]of[[-96,-268,82,.2],[92,-284,86,.26],[-30,-340,104,.08],[56,-372,84,0],[-86,-344,64,0]]){dot(a,b,r,dark(c,k))}khoi([[-120,-330],[-60,-420],[30,-440],[90,-420],[40,-400],[-40,-380]],lite(c,.16));giat(9,-140,-400,230,150,lite(c,.24),{w:34});if(hoa)for(let i=0;i<9;i++){const a=rand(seed+i)*TAU,q=110*sqrt(rand(seed+i*5));hoaMoc(cos(a)*q-6,-326+sin(a)*q*.8,14+6*rand(i),hoa)}done()}
function hoaMoc(x,y,r,c){for(let i=0;i<5;i++){const a=i/5*TAU-.3;oval(x+cos(a)*r*.6,y+sin(a)*r*.6,r*.62,r*.4,c,a)}dot(x,y,r*.32,'#ffe26a')}
function duongXi(x,y,s,o={}){const {a='#0f7f7a',b='#2fc08a',n=7,t=T,rot=0,sw=.05,cu=.9,seed=1}=o;at(x,y,rot,s);for(let i=0;i<n;i++){const k=(i-(n-1)/2)/((n-1)/2||1),A=-PI/2+k*1.15+sw*sin(t*1.2+i*1.3+seed),L=230+50*rand(seed+i)-40*abs(k),c=i%2?a:b;const E=[cos(A)*L+k*60*cu,sin(A)*L+abs(k)*90*cu],M=[cos(A)*L*.6,sin(A)*L*.72];
   for(let j=1;j<13;j++){const q=j/13,p=quad([0,0],M,E,q),p2=quad([0,0],M,E,q+.02),d=atan2(p2[1]-p[1],p2[0]-p[0]),w=46*sin(PI*pow(q,.7))*(1-q*.25)+6;for(const u of[-1,1])at(p[0],p[1],d+u*1.05),path(`M0-5Q${w*.55}-10 ${w} 0Q${w*.55} 8 0 5Z`,u<0?lite(c,.1):c),done()}curve(0,0,M[0],M[1],E[0],E[1],lite(c,.25),4)}done()}
function laTo(x,y,s,rot,c,o={}){const {t=T,v=lite(c,.18)}=o;at(x,y,rot+.03*sin(t*1.1+x),s);khoi([[0,0,1],[-70,-90],[-96,-230],[-60,-380],[0,-470,1],[70,-370],[100,-220],[66,-86]],c);trong([[0,0,1],[-70,-90],[-96,-230],[-60,-380],[0,-470,1],[70,-370],[100,-220],[66,-86]],()=>{g.fillStyle=dark(c,.16);g.fillRect(0,-480,120,480);for(let i=0;i<7;i++)for(const u of[-1,1])curve(0,-50-i*58,u*50,-90-i*58,u*110,-108-i*58,v,5)});curve(0,0,4,-240,0,-460,v,8);done()}
function nam(x,y,s,c='#ff5f6f'){at(x,y,0,s);path('M-14 0C-8-30-10-50-8-70H10C12-50 12-30 18 0Z','#ffe9cf');path('M-56-62C-50-116 50-116 58-62C30-48-28-48-56-62Z',c);for(const[a,b,r]of[[-22,-84,8],[10,-92,10],[34,-74,7]])oval(a,b,r,r*.7,'#fff3dc');done()}
function daReu(x,y,s,c,m){at(x,y,0,s);khoi([[-120,10,1],[-108,-50],[-50,-92],[30,-88],[96,-52],[124,10,1]],c);trong([[-120,10,1],[-108,-50],[-50,-92],[30,-88],[96,-52],[124,10,1]],()=>{khoi([[-10,20],[20,-60],[70,-80],[140,-60],[140,20]],dark(c,.2));khoi([[-120,-40],[-60,-100],[50,-100],[70,-72],[30,-62],[0,-74],[-30,-50],[-70,-62],[-100,-30]],m)});giat(4,-80,-34,120,30,lite(c,.18),{w:26});done()}
// ba lớp rừng tĩnh, mỗi lớp rộng 2700, lưu sẵn
function lopRung(ten,lop,yy){const p=PAL[ten],y=yy;
  if(lop===0){g.beginPath();g.moveTo(0,H);for(let i=0;i<=45;i++){const x=i*60;g.lineTo(x,y+26*sin(i*.7)-20)}g.lineTo(2700,H);g.fillStyle=p.f1;g.fill();for(let i=0;i<34;i++){const x=i*82+30*rand(i),s=.34+.2*rand(i+3);i%3===1?cayCo(x,y+20,s*1.1,p.f1,p.f1,{l:40}):i%3?cayTung(x,y+20,s,p.f1,p.f1):cayMoc(x,y+24,s*1.2,p.f1,p.f1)}
    for(let i=0;i<30;i++){const x=i*92+50*rand(i+9),s=.42+.25*rand(i+13);i%4===1?cayCo(x,y+60,s*1.15,p.f2,p.f2,{l:-30}):i%4===2?cayTung(x,y+60,s*.95,p.f2,p.f2):cayMoc(x,y+66,s*1.1,p.f2,p.f2)}box(0,y+44,2700,H,p.f2)}
  else if(lop===1){for(let i=0;i<17;i++){const x=70+i*160+50*rand(i+2),s=.72+.3*rand(i+23);i%4===0?cayTung(x,y+110,s,p.m,p.tr):i%4===2?cayCo(x,y+110,s*1.05,p.m2,p.tr,{l:i%3?60:-50}):cayMoc(x,y+116,s,i%2?p.m:p.m2,p.tr,{hoa:i%4===1?p.hoa:null,seed:i})}g.beginPath();g.moveTo(0,H);for(let i=0;i<=45;i++)g.lineTo(i*60,y+92+14*sin(i*1.1));g.lineTo(2700,H);fill(p.m2);for(let i=0;i<40;i++)oval(i*70,y+100+10*rand(i),60,30+20*rand(i+5),i%2?p.m:p.m2)}}
function rungXa(ten,o={}){const {y=560,dx=0,mt=[1420,250,92],l0=1,l1=1,mau}=o,p=PAL[ten];g.fillStyle=vgrad(0,y+120,...p.sky.slice().reverse());g.fillRect(-W,-H,W*3,H*3);
  if(mt){glow(mt[0]-dx*.03,mt[1],mt[2]*4.4,p.sun,.75);dot(mt[0]-dx*.03,mt[1],mt[2],p.sun)}
  for(let i=0;i<7;i++){const x=frac(rand(i+3)+T*.0028*(1+i%3)-dx*.00005)*2700-400,yy=90+i*52+20*rand(i);g.save();fade(.75-.06*i);const w=240+220*rand(i+8);box(x,yy,w,22,p.cl,11);box(x+w*.2,yy-20,w*.5,24,p.cl,12);box(x+w*.36,yy+18,w*.5,16,p.cl,8);g.restore()}
  if(l0)stamp(ten+'r0'+y,-390-dx*.18,0,2700,H,()=>lopRung(ten,0,y));if(l1)stamp(ten+'r1'+y,-390-dx*.45,0,2700,H,()=>lopRung(ten,1,y))}
// mặt sông: dòng chảy v (âm = chảy sang trái)
function song(y0,y1,ten,o={}){const {v=1,t=T,pha}=o,p=PAL[ten],s=pha??t*v;g.fillStyle=vgrad(y0,y1,p.nuoc2,p.nuoc,dark(p.nuoc,.12));g.fillRect(-300,y0,W+600,y1-y0);for(let i=0;i<34;i++){const q=rand(i+3),yy=lerp(y0+8,y1-14,q*q*.5+q*.5),k=(yy-y0)/(y1-y0),x=frac(rand(i*3)+s*.05*(.4+k))*(W+700)-350;g.save();fade(.35+.35*rand(i));box(x,yy,(70+120*rand(i+7))*(.4+k),4+6*k,i%3?p.nuoc2:'#ffffff',4);g.restore()}}
function bo(ten,pts,o={}){const p=PAL[ten];khoi(pts.map(([a,b,c])=>[a,b+16,c]),p.dat2);khoi(pts,p.dat);trong(pts,()=>{giat(o.n||26,-60,min(...pts.map(q=>q[1])),W+120,H,p.dat2,{w:60,h:8});const top=pts.slice().filter(q=>!q[2]);for(let i=0;i<top.length-1;i++);})}
function coBo(pts,ten,o={}){const p=PAL[ten],{h=34,t=T,n=9}=o;for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){const q=(j+rand(i*9+j))/n,x=lerp(pts[i][0],pts[i+1][0],q),y=lerp(pts[i][1],pts[i+1][1],q)+8,hh=h*(.6+.8*rand(j+i*5)),b=8*sin(t*1.6+x*.01);g.beginPath();g.moveTo(x-9,y);g.quadraticCurveTo(x-4+b*.3,y-hh*.6,x+b-4,y-hh);g.quadraticCurveTo(x+4+b*.3,y-hh*.5,x+9,y);fill(j%3?p.co:p.co2)}}
// mặt đất cận: đất hồng/tím, cỏ, đá, dương xỉ nhỏ; lưu sẵn, rộng 2700
function datCan(ten,y,o={}){const {dx=0,seed=1,co=1,h=H-y+60}=o,p=PAL[ten];stamp(ten+'d'+y+'_'+seed+co,-390-dx%2700,y-120,2700,h+120,()=>{g.translate(0,120);const f=x=>12*sin(x*TAU/2700*5+seed)+7*sin(x*TAU/2700*11);
   g.beginPath();g.moveTo(0,h);for(let i=0;i<=90;i++)g.lineTo(i*30,f(i*30));g.lineTo(2700,h);fill(p.dat);g.save();g.beginPath();g.moveTo(0,h);for(let i=0;i<=90;i++)g.lineTo(i*30,f(i*30)+80+10*sin(i));g.lineTo(2700,h);g.clip();g.fillStyle=mix(p.dat,p.dat2,.45);g.fillRect(0,0,2700,h);g.restore();
   giat(80,0,44,2700,h-60,p.dat2,{w:64,h:8});giat(36,0,30,2700,h-60,lite(p.dat,.22),{w:40,h:6});
   if(co){g.beginPath();g.moveTo(0,46);for(let i=0;i<=180;i++){const x=i*15;g.lineTo(x,f(x)-4);if(i%2)g.lineTo(x+7,f(x)+20+22*rand(i))}g.lineTo(2700,-10);g.lineTo(0,-10);const q=[];g.closePath();g.beginPath();g.moveTo(0,f(0)-6);for(let i=0;i<=180;i++)g.lineTo(i*15,f(i*15)-6);for(let i=180;i>=0;i--)g.lineTo(i*15,f(i*15)+(i%2?16:34)+16*rand(i));g.closePath();fill(p.co);
    for(let i=0;i<150;i++){const x=i*18+9*rand(i),hh=16+26*rand(i+7);poly([[x-6,f(x)],[x+6*(rand(i)-.5)*3,f(x)-hh],[x+6,f(x)]],i%3?p.co:p.co2)}
    for(let i=0;i<26;i++){const x=rand(i+seed)*2700,z=60+(h-140)*rand(i*3+seed);i%3?0:at(x,z,0,.36+.4*z/h),i%3||daReu(0,0,1,mix(p.dat2,p.tr2,.45),p.co),i%3||done();if(i%3===1)for(let j=0;j<6;j++)poly([[x+j*7-20,z],[x+j*10-28,z-34-20*rand(j+i)],[x+j*7-12,z]],j%2?p.co:p.co2);if(i%3===2)hoaMoc(x,z,13,i%2?p.hoa:p.hoa2)}}})}
function khungLa(ten,mo=1,o={}){const p=PAL[ten],{kieu=0}=o,k=(1-mo)*620; // tán lá tiền cảnh; mo 0→1 vén ra
  laTo(-10-k,1130,1.25,.42,p.n);laTo(150-k,1170,1.05,.75,p.n2);laTo(-60-k,1010,1.05,.12+.1,p.n2);duongXi(40-k,1120,1.5,{a:p.n2,b:p.n,rot:.25,seed:3});
  laTo(1930+k,1130,1.25,-.42,p.n);laTo(1780+k,1180,1.05,-.72,p.n2);duongXi(1880+k,1130,1.55,{a:p.n2,b:p.n,rot:-.2,seed:7});
  if(!kieu){laTo(-30-k,-70,1.05,2.2,p.n2);laTo(190-k,-90,.8,2.7,p.n);laTo(1950+k,-60,1.1,-2.2,p.n2);laTo(1760+k,-100,.8,-2.75,p.n)}}
function lo(x,y,s,ten){const p=PAL[ten];at(x,y,0,s);khoi([[-190,14,1],[-150,-34],[-70,-66],[30,-70],[120,-44],[190,14,1]],p.dat2);khoi([[-150,-30],[-70,-64],[30,-68],[110,-46],[60,-52],[-60,-46]],lite(p.dat,.2));oval(0,-14,104,34,dark(p.tr2,.45));oval(0,-6,92,24,'#1b0b2e');done()}
function loTruoc(x,y,s,ten){const p=PAL[ten];at(x,y,0,s);khoi([[-190,16,1],[-120,-6],[-96,-4],[-40,16],[40,17],[96,-4],[130,-8],[190,16,1]],p.dat2);giat(6,-120,12,220,0,lite(p.dat2,.2),{w:28});done()}
// chương mới: máy chui vào ngăn thứ i của đồng hồ rồi mở ra cảnh bên trong
function vaoNgan(s,i,nen,ve,len=1.5){const k=s.t/len;if(k<1){const R=470,[p,q]=giuaDH(i+.5,R),z=1+11*inCubic((k-.3)/.7),cx=lerp(960,960+p,smooth(k*1.5)),cy=lerp(540,540+q,smooth(k*1.5));camera(cx,cy,z);bg(...nen);rays(960,540,{c:MAU[i],a:.13,sp:.02});for(let j=0;j<6;j++)laTo(150+j*330,1190,1.2,(j-2.5)*-.14,j%2?dark(nen[0],.3):dark(nen[0],.45));dongHo(960,540,R,{k:lerp(max(0,i-.02),i+.5,outBack(k*2.4)),lit:i+smooth(k*3)});done();
   const m=inCubic((k-.42)/.58);if(m>0){g.save();g.beginPath();g.arc(960,540,m*1150,0,TAU);g.clip();ve();g.restore();ring(960,540,m*1150,MAU[i],30*(1-m)+2)}}else ve()}
// mặt cắt vỏ Trái Đất biến dạng: ho(x) = độ cao mặt đất tại x (px, dương = nhô lên). Tỉ lệ 18,7 px = 1 km
function matCat(y0,ho,o={}){const {bien=1,khoet=0,t=T,dx=0}=o,N=96,X=i=>-120+i*(W+240)/N,duong=(d,k)=>{const p=[];for(let i=0;i<=N;i++){const x=X(i),h=ho(x);p.push([x,y0+d-h*k])}return p},to=(p,c)=>{g.beginPath();g.moveTo(-140,H+400);p.forEach(q=>g.lineTo(q[0],q[1]));g.lineTo(W+140,H+400);g.closePath();fill(c)};
  if(bien){g.save();if(khoet>0){g.beginPath();g.rect(-200,-200,1160-khoet,H+400);g.rect(960+khoet,-200,1400,H+400);g.clip()}g.beginPath();g.moveTo(-140,y0+60);for(let i=0;i<=N;i++){const x=X(i);g.lineTo(x,y0-46+5*sin(x*.02+t*3))}g.lineTo(W+140,y0+60);g.closePath();g.save();fade(bien);fill('#22b8dc');g.restore();g.save();fade(bien);giat(18,-40,y0-34,W+80,14,'#8df0ea',{w:70,h:5});g.restore();g.restore();if(khoet>0)for(const d of[-1,1]){const q=960+d*khoet,z=10*sin(t*6);khoi([[q-d*30,y0+30,1],[q-d*60,y0-60],[q-d*30,y0-150-z,1],[q+d*10,y0-90],[q+d*50,y0-120+z,1],[q+d*70,y0-60],[q+d*130,y0-40],[q+d*130,y0+30,1]],'#bff3ff');khoi([[q-d*16,y0+30,1],[q-d*34,y0-50],[q-d*14,y0-110-z,1],[q+d*30,y0-56],[q+d*100,y0-36],[q+d*110,y0+30,1]],'#ffffff')}}
  to(duong(0,1),'#ffd76a');to(duong(24,.98),'#f2a24a');to(duong(46,.95),'#d96f4a');to(duong(74,.9),'#9a3f8a');to(duong(190,.8),'#7a3488');to(duong(330,.62),'#5e2a80');to(duong(520,.4),'#48216f');to(duong(690,.2),'#ff6a3d');to(duong(730,.17),'#ffa53d');
  g.save();g.beginPath();g.moveTo(-140,H+400);duong(80,.9).forEach(q=>g.lineTo(q[0],q[1]));g.lineTo(W+140,H+400);g.closePath();g.clip();for(let i=0;i<70;i++){const x=rand(i+2)*W,d=100+560*rand(i*3+1),y=y0+d-ho(x)*lerp(.88,.2,d/690);i%3?box(x,y,40+50*rand(i),7,'#ffffff16',3):(at(x,y,rand(i)*3),poly([[-26,6],[-8,-18],[20,-10],[24,12],[-4,20]],'#ffffff14'),done())}g.restore()}
const loTam=x=>{const q=(x-960)/800,a=abs(q);return a<1?-560*pow(1-q*q,1.25)+78*pow(a,10):78*exp(-(a-1)*6)},nuiTam=x=>{const d=(x-960);return 330*exp(-pow(d/235,2))-120*exp(-pow((abs(d)-560)/250,2))+40*exp(-pow((abs(d)-900)/90,2))},vanhTam=x=>{const d=abs(x-960);return 86*exp(-pow((d-400)/62,2))-92*(d<900?1:exp(-(d-900)/40))+34*exp(-pow((d-960)/70,2))-14*sin(x*.03)};

// ==== src/07-vat2.js
// ===== BẢNG MÀU cho các chương sau và cho ba cảnh cuối ngăn phút =====
Object.assign(PAL,{
 lanh:{sky:['#d8fbf6','#8fdce0','#4fa6c0','#2c6f98'],sun:'#f4fffb',cl:'#a8e4e8',f1:'#7cc4d0',f2:'#56a4b8',m:'#357f9a',m2:'#28688a',n:'#174a6e',n2:'#0f3655',tr:'#2f5a78',tr2:'#1f4460',dat:'#c4ecee',dat2:'#8cc6d4',co:'#d8f6f4',co2:'#ffffff',nuoc:'#4aa8c8',nuoc2:'#c8f8f8',hoa:'#ffffff',hoa2:'#c8f0ff'},
 heo:{sky:['#e8b8a0','#b88a92','#7a6484','#443a64'],sun:'#ffe8d0',cl:'#a88492',f1:'#94788e',f2:'#7a6280',m:'#5a4a6c',m2:'#4a3d5e',n:'#332a48',n2:'#241d38',tr:'#40324e',tr2:'#2c2240',dat:'#b39aa0',dat2:'#8f7888',co:'#a08a90',co2:'#cbb4b4',nuoc:'#7a7a9a',nuoc2:'#c0b8c8',hoa:'#e8a890',hoa2:'#ffe0b0'},
 reu:{sky:['#a8c8a0','#5f9a88','#2f6a6a','#174650'],sun:'#f0ffd8',cl:'#6fa898',f1:'#4f8a7c',f2:'#3c7570',m:'#28595c',m2:'#1f4a50',n:'#12363f',n2:'#0b2730',tr:'#2a4a4c',tr2:'#1c383c',dat:'#8fae98',dat2:'#688c80',co:'#a8c4a8',co2:'#d8e8c8',nuoc:'#3f8a8a',nuoc2:'#a8e0d0',hoa:'#c8e0a8',hoa2:'#fff0c0'},
 dat:{sky:['#fffbd0','#ffe27a','#f7b64a','#d98a3a'],sun:'#fffbe0',cl:'#fff0b8',f1:'#e3bf62',f2:'#bd9c3f',m:'#6f8f3f',m2:'#517438',n:'#2f5236',n2:'#20402c',tr:'#8a5530',tr2:'#5f3a22',dat:'#f0a85a',dat2:'#c67a3a',co:'#8fae3f',co2:'#d8dc60',nuoc:'#4fb8a0',nuoc2:'#c8f5d0',hoa:'#ff6f4f',hoa2:'#fff0a0'},
 bao:{sky:['#f0ffe8','#a8f0d4','#45bcb4','#16707f'],sun:'#f8fff0',cl:'#d8fff0',f1:'#7fd8c0',f2:'#4bb09f',m:'#278478',m2:'#1c6a68',n:'#0f4c55',n2:'#093742',tr:'#5f3c4c',tr2:'#3f2838',dat:'#d3985f',dat2:'#a06a48',co:'#46b46a',co2:'#a8e88a',nuoc:'#1b9cc4',nuoc2:'#a8f7f0',hoa:'#ff8a5f',hoa2:'#fff0a0'},
 hong:{sky:['#fffaf0','#ffd9dc','#ffabc6','#c77fc0'],sun:'#ffffff',cl:'#fff0f4',f1:'#fbbcd0',f2:'#eb95ba',m:'#cc74aa',m2:'#ad5f9c',n:'#7a4696',n2:'#5b3380',tr:'#9a5072',tr2:'#6d3560',dat:'#f8cfae',dat2:'#dd9d96',co:'#74c49c',co2:'#c8f0b4',nuoc:'#7fc8e8',nuoc2:'#e0faff',hoa:'#ffffff',hoa2:'#ffe26a'},
 lua:{sky:['#fff2a0','#ffb52e','#ff5a26','#b8193a'],sun:'#fffbe0',cl:'#ff9a4a',f1:'#e8553a',f2:'#bd3645',m:'#842748',m2:'#651d40',n:'#421436',n2:'#2b0c29',tr:'#4a1432',tr2:'#300a24',dat:'#99354a',dat2:'#6b213c',co:'#d9742a',co2:'#ffc04a',nuoc:'#c8403a',nuoc2:'#ffb84a',hoa:'#ffd34d',hoa2:'#ff7a3d'},
 tro:{sky:['#ffd9b0','#d9a59f','#94799c','#54487c'],sun:'#fff0d0',cl:'#c9aab0',f1:'#a98ba6',f2:'#876f95',m:'#64517c',m2:'#51406a',n:'#382b52',n2:'#271d3e',tr:'#40304f',tr2:'#2c2038',dat:'#b59caa',dat2:'#8b7590',co:'#99869a',co2:'#c6b4be',nuoc:'#8a7a9a',nuoc2:'#c8b8c8',hoa:'#ff8a4a',hoa2:'#ffd34d'},
 toi:{sky:['#6f94b4','#456a93','#2a4670','#172a4e'],sun:'#d8ecff',cl:'#5b7ea4',f1:'#4a6d95',f2:'#38587f',m:'#28426a',m2:'#1f3558',n:'#142543',n2:'#0c1830',tr:'#22304f',tr2:'#141f38',dat:'#7f9dba',dat2:'#56749a',co:'#93b0c9',co2:'#c8dcea',nuoc:'#4a7aa5',nuoc2:'#a8d4f0',hoa:'#9fc8f0',hoa2:'#ffffff'},
 bang:{sky:['#ffffff','#e4f7fc','#b4e2ee','#79b6d8'],sun:'#fffbe6',cl:'#ffffff',f1:'#bfe0ea',f2:'#98c6d8',m:'#6f9fbc',m2:'#5a88a8',n:'#33587c',n2:'#234463',tr:'#6a6480',tr2:'#4a4560',dat:'#e6f3f5',dat2:'#b0cfda',co:'#c6e6e4',co2:'#ffffff',nuoc:'#79c4e0',nuoc2:'#ffffff',hoa:'#ff9fb8',hoa2:'#ffe26a'},
 non:{sky:['#fffde0','#eaffb8','#9ff0c8','#56cfd9'],sun:'#fffbe0',cl:'#ffffff',f1:'#bdeb84',f2:'#93da66',m:'#60c254',m2:'#46a94e',n:'#1f804e',n2:'#146542',tr:'#a06c3c',tr2:'#754a2c',dat:'#efcf70',dat2:'#cfa44e',co:'#6cd45c',co2:'#d0f47e',nuoc:'#3cc0e0',nuoc2:'#c0fbf4',hoa:'#ff6fa8',hoa2:'#ffffff'}});
// ===== RỪNG CHÁY / RỪNG TRỤI =====
function cayChay(x,y,s,c,seed=1,o={}){const h=430+160*rand(seed),l=60*(rand(seed+3)-.5);at(x,y,0,s);thon(0,0,26,l*.6,-h*.55,15,c);thon(l*.6,-h*.55,15,l,-h,5,c);for(let i=0;i<6;i++){const q=.32+i*.115,d=i%2?1:-1,X=l*q,Y=-h*q,L=(130-i*13)*(.6+.6*rand(seed+i*3)),u=X+d*L,v=Y-L*.62;thon(X,Y,9-i,u,v,3,c);if(L>70){thon(lerp(X,u,.55),lerp(Y,v,.55),5,lerp(X,u,.62)+d*8,lerp(Y,v,.62)-L*.52,2,c)}}if(o.v)curve(-8,-20,l*.3-9,-h*.3,l*.6-6,-h*.55,o.v,6);for(let i=0;i<4;i++)curve(0,-8,(i-1.5)*34,-6,(i-1.5)*52,12,c,10);done()}
function lopTrui(ten,lop,y){const p=PAL[ten];if(lop===0){g.beginPath();g.moveTo(0,H);for(let i=0;i<=45;i++)g.lineTo(i*60,y+30*sin(i*.62)-26);g.lineTo(2700,H);fill(p.f1);for(let i=0;i<30;i++)cayChay(i*92+40*rand(i),y+30,.38+.2*rand(i+3),p.f1,i+4);g.beginPath();g.moveTo(0,H);for(let i=0;i<=45;i++)g.lineTo(i*60,y+42+18*sin(i*.9+1));g.lineTo(2700,H);fill(p.f2);for(let i=0;i<22;i++)cayChay(i*126+50*rand(i+7),y+70,.6+.2*rand(i+13),p.f2,i+31)}
  else{for(let i=0;i<13;i++)cayChay(90+i*212+60*rand(i+2),y+124,.92+.32*rand(i+23),i%2?p.m:p.m2,i+61,{v:lite(p.m,.14)});g.beginPath();g.moveTo(0,H);for(let i=0;i<=45;i++)g.lineTo(i*60,y+98+12*sin(i*1.1));g.lineTo(2700,H);fill(p.m2);giat(60,0,y+116,2700,200,p.m,{w:70,h:8})}}
function rungTrui(ten,o={}){const {y=560,dx=0,mt=[1420,250,92],than=0}=o;rungXa(ten,{y,dx,mt,l0:0,l1:0});stamp(ten+'t0'+y,-390-dx*.18,0,2700,H,()=>lopTrui(ten,0,y));stamp(ten+'t1'+y,-390-dx*.45,0,2700,H,()=>lopTrui(ten,1,y));if(than)for(let i=0;i<16;i++){const x=rand(i+3)*W,yy=y+60+70*rand(i);glow(x,yy,26+20*sin(T*3+i),'#ff7a2a',than);dot(x,yy,5,'#ffd34d')}}
function roi(n,o={}){const {c='#ffffff',r=8,sp=.12,seed=1,a=.9,dx=.02,t=T}=o;g.save();fade(a);for(let i=0;i<n;i++){const z=.35+.65*rand(seed+i*3.1),x=frac(rand(seed+i)+t*dx*z+.012*sin(t*1.1+i))*(W+160)-80,y=frac(rand(seed+i*1.7+9)+t*sp*z)*(H+120)-60;at(x,y,t*z+i,1,.7);dot(0,0,r*z,Array.isArray(c)?c[i%c.length]:c);done()}g.restore()}
function dongTro(x,y,w,h,c,l){khoi([[x-w,y+12,1],[x-w*.72,y-h*.42],[x-w*.3,y-h*.9],[x+w*.14,y-h],[x+w*.6,y-h*.52],[x+w,y+12,1]],c);khoi([[x-w*.62,y-h*.4],[x-w*.28,y-h*.86],[x+w*.12,y-h*.96],[x+w*.3,y-h*.8],[x,y-h*.72],[x-w*.32,y-h*.5]],l||lite(c,.22))}
// ===== CHỊ ĐẠI nằm xuống: k 0 đứng → 1 nằm =====
const TRO={c:'#565b8c',d:'#3a3c68',l:'#8287b0',b:'#e0c4a8',s:'#b8707a',m:'#c99a7a'};
function trexNam(x,y,s,k,o={}){const D=205*k;at(x,y,0,s*(o.dir||1),s);softShadow(-20,8,330+70*k,30,.38);g.translate(0,D);trex(0,0,1,{...o,dir:1,bong:0,chan:[[62+66*k,-D,0],[-44+150*k,-D,0]],co:(o.co||0)+4.4*max(0,k-.35)/.65,dau:(o.dau||0)+.1*k,tay:[262+34*k,-306+44*k],bop:1-k*.5});done()}
// ===== BỘ XƯƠNG khủng long bạo chúa nằm nghiêng, sọ bên phải =====
function xuongKL(x,y,s,o={}){const {c='#fff0d0',d='#d9b48a',dir=1,mat='#3a2440'}=o;at(x,y,0,s*dir,s);
  for(let i=0;i<20;i++){const q=i/19,X=lerp(-640,190,q),Y=-150-70*sin(q*PI)-(q>.85?(q-.85)*260:0),r=lerp(7,25,min(1,q*1.6));if(q<.52)thon(X,Y,r*.42,X-8,Y-r*1.7,3,d);thon(X-r*.7,Y,r*.72,X+r*.7,Y,r*.72,i%2?c:lite(c,.3))}
  for(let i=0;i<10;i++){const X=-60+i*27,Y=-216+i*1.5;g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+56,Y+30,X+50,Y+130-i*5,X-6,Y+168-i*7);pen(i%2?c:d,12)}
  khoi([[-170,-226],[-120,-250],[-60,-236],[-50,-190],[-96,-160],[-120,-96,1],[-140,-160],[-178,-184]],c);dot(-104,-198,15,d);
  thon(-104,-196,22,16,-60,16,c);thon(16,-60,15,-70,6,10,d);for(const a of[0,1,2])thon(-70,6,8,-24+a*10,16-a*7,4,c);thon(-116,-190,20,-210,-40,14,d);thon(-210,-40,12,-150,10,9,c);
  at(222,-206,.12);khoi([[-34,36],[-20,60],[60,74],[180,64],[236,40],[230,26],[120,34],[20,20]],d);for(let i=0;i<8;i++)poly([[70+i*20,42],[78+i*20,18],[86+i*20,42]],'#fff');khoi([[-60,20],[-52,-36],[-8,-84],[60,-96],[150,-74],[236,-46],[256,-6],[236,10],[120,14],[40,30],[-20,34]],c);for(let i=0;i<9;i++)poly([[60+i*21,8],[69+i*21,38+(i%2)*6],[80+i*21,6]],'#fff');oval(46,-46,25,28,mat,.2);oval(118,-34,30,17,mat,.25);oval(202,-32,12,7,mat,.2);oval(-14,-20,14,24,mat,.2);done();done()}
// ===== GIUN, ỐC, CÁNH CAM =====
function giun(x,y,s,o={}){const {t=T,dir=1,cao=1,look=[.4,0],c='#ff9fb0',d='#e0708f',mood=0,open=0,mu=0,sm=.7}=o;at(x,y,0,s*dir,s);const p=q=>[24*sin(q*3.2+t*2.4)*(1-q*.35)*(q),-190*cao*q];for(let i=0;i<=16;i++){const a=p(i/16);dot(a[0],a[1],30-5*sin(i*.9)*.6,i%2?c:d)}for(let i=0;i<=16;i+=2){const a=p(i/16);curve(a[0]-22,a[1]-2,a[0],a[1]+7,a[0]+22,a[1]-2,lite(c,.35),4)}const h=p(1);dot(h[0],h[1]-6,36,c);oval(h[0]-12,h[1]-22,13,8,lite(c,.4),-.4);eyes(h[0]+4,h[1]-10,11,{gap:2.6,look,mood,bc:'#7a2a4a'});mouth(h[0]+4,h[1]+10,20,{smile:sm,open,c:'#7a2a4a'});if(mu){path(`M${h[0]-38} ${h[1]-26}q0-34 38-34q38 0 38 34z`,'#ffc93d');box(h[0]-46,h[1]-30,92,9,'#e8932a',4);dot(h[0],h[1]-42,10,'#fff6c8');glow(h[0],h[1]-42,60,'#fff3b0',.7)}done()}
function oc(x,y,s,o={}){const {t=T,dir=1,look=[.4,0]}=o;at(x,y,0,s*dir,s);khoi([[-96,2,1],[-60,-20],[40,-22],[84,-56],[112,-50],[110,-10],[88,2,1]],'#ffd29a');for(const e of[0,1])curve(92+e*14,-52,96+e*18,-84,92+e*24+3*sin(t*2+e),-98,'#ffd29a',7),eye(92+e*24+3*sin(t*2+e),-100,10,{look});dot(0,-58,58,'#b0563f');for(let i=0;i<30;i++){const a=i*.42,r=54-i*1.75;dot(cos(a)*r*.62,-58+sin(a)*r*.62,3+r*.1,i%2?'#ffb25c':'#ffd08a')}ring(0,-58,55,'#7a3230',7);mouth(106,-26,12,{});done()}
function boCanh(x,y,s,o={}){const {t=T,dir=1,c='#3fae6a',look=[.4,0]}=o;at(x,y,0,s*dir,s);for(let i=0;i<3;i++)curve(-36+i*36,-16,-44+i*42,-4,-50+i*44+5*sin(t*9+i*2),4,'#2a1a3a',7);path('M-70-10C-70-84 40-92 52-14Z',c);curve(-8,-68,-14,-36,-10,-10,dark(c,.35),5);path('M-56-34C-46-62-20-70-2-68C-28-58-42-46-48-26Z',lite(c,.35));path('M40-14C34-60 88-62 92-22Q80-6 40-8Z','#2a1a3a');eye(70,-34,10,{look});curve(78,-50,92,-72,108,-70,'#2a1a3a',5);done()}
// ===== CÁ SẤU =====
function caSau(x,y,s,o={}){const {t=T,dir=1,open=0,shut,look=[.4,0],c='#4f9a5f',d='#2f6e50',b='#e8e0a8'}=o;at(x,y,0,s*dir,s);softShadow(-40,4,380,22,.3);
  for(const[a,e]of[[-190,1],[70,1]])thon(a,-50,30,a+30,-12,18,d),path(`M${a+6} 2q4-22 36-20q30 2 36 20z`,d);
  const w=18*sin(t*1.4);khoi([[150,-96],[60,-112],[-80,-116],[-210,-96],[-340,-66],[-460,-40+w*.4],[-580,-26+w,1],[-460,-14],[-330,-12],[-180,-8],[60,-8],[170,-22]],c);trong([[150,-96],[60,-112],[-80,-116],[-210,-96],[-340,-66],[-460,-40+w*.4],[-580,-26+w,1],[-460,-14],[-330,-12],[-180,-8],[60,-8],[170,-22]],()=>{box(-600,-34,800,60,b);for(let i=0;i<22;i++)oval(-440+i*28,-62+16*(i%3),9,6,d)});for(let i=0;i<15;i++){const q=i/14,X=130-q*620,Y=-104-10*sin(q*3)+q*62;poly([[X-17,Y+12],[X-6,Y-16],[X+14,Y+12]],d)}
  at(140,-40,open*.16);khoi([[-10,-10],[90,-4],[270,-6],[284,8],[220,20],[60,26],[-10,20]],b);for(let i=0;i<8;i++)poly([[90+i*22,-4],[98+i*22,-18],[106+i*22,-4]],'#fff');done();at(140,-50,-open*.42);khoi([[-34,20],[-30,-44],[10,-64],[56,-58],[90,-34],[210,-30],[272,-34],[288,-16],[270,2],[90,4],[10,16]],c);khoi([[60,-34],[210,-24],[280,-18],[270,2],[90,4]],dark(c,.12));for(let i=0;i<9;i++)poly([[84+i*21,0],[92+i*21,15],[100+i*21,0]],'#fff');dot(270,-26,6,d);dot(30,-52,24,c);eye(34,-54,16,{look,shut:shut??blink(t,7),c:'#fff3b0',iris:'#2a1a3a'});done();
  for(const[a]of[[-230],[30]])thon(a,-56,34,a+40,-16,20,c),path(`M${a+16} 4q4-24 38-22q32 2 38 22z`,c);done()}
// ===== BA KẺ CHE TRỜI: bụi, lưu huỳnh, bồ hóng =====
function hatBui(x,y,r,k,o={}){const {t=T,look=[.3,-.3],mood=0,open=0,mat=1,seed=0,shut}=o,C=[['#e8c9a0','#b98f6a'],['#ffe04a','#d99a1c'],['#4a3f66','#2c2442']][k];at(x,y,.06*sin(t*1.7+seed));
  if(k===0){const p=Array.from({length:10},(_,i)=>{const a=i/10*TAU,q=r*(.86+.24*rand(seed*3+i));return[cos(a)*q,sin(a)*q,1]});khoi(p,C[1]);khoi(p.map(([a,b])=>[a*.9-r*.05,b*.9-r*.06,1]),C[0]);poly([[-r*.6,-r*.5],[-r*.1,-r*.72],[-r*.2,-r*.4]],lite(C[0],.5));for(let i=0;i<4;i++)oval((rand(i+seed)-.5)*r*1.2,r*(.2+.5*rand(i+3)),r*.08,r*.05,C[1])}
  else if(k===1){for(let i=0;i<8;i++){const a=i/8*TAU+t*.3;dot(cos(a)*r*.6,sin(a)*r*.56,r*.46,C[1])}for(let i=0;i<8;i++){const a=i/8*TAU+t*.3;dot(cos(a)*r*.56-r*.05,sin(a)*r*.5-r*.07,r*.44,C[0])}dot(0,0,r*.7,C[0]);oval(-r*.4,-r*.5,r*.2,r*.12,'#fffbd0',-.5)}
  else{const p=[];for(let i=0;i<26;i++){const a=i/26*TAU,q=r*(i%2?1.06:.82)*(1+.05*sin(t*5+i));p.push([cos(a)*q,sin(a)*q,1])}khoi(p,C[1]);dot(0,0,r*.82,C[0]);oval(-r*.34,-r*.44,r*.24,r*.13,'#7a6c9c',-.5)}
  if(mat){eyes(0,-r*.1,r*.2,{gap:2.5,look,mood,bc:k===2?'#cdbfe8':'#4a2a2a',shut});mouth(0,r*.32,r*.42,{open,c:k===2?'#120a26':'#4a2a2a',smile:mood<0?-.3:.7})}done()}
// ===== CHÀO MÀO: con khủng long của thời nay =====
function chaoMao(x,y,s,o={}){const {t=T,dir=1,look=[.4,0],mo=0,open=0,canh=0,shut,duoi=0,ngoi=0}=o,b=1.5*sin(t*3.4);at(x,y,0,s*dir,s);
  at(-50,-46+b,.35+duoi+.05*sin(t*2.3));khoi([[10,-14],[-60,-12],[-160,-6,1],[-164,14,1],[-60,18],[10,16]],'#5a3f38');khoi([[-120,-6],[-160,-6,1],[-164,14,1],[-120,12]],'#fff6e6');done();
  if(!ngoi)for(const d of[-1,1])curve(d*13+6,-20,d*13+2,-8,d*13+4,0,'#4a3038',6),curve(d*13-8,2,d*13+6,-4,d*13+20,3,'#4a3038',6);
  at(0,-52+b,mo*.5);const th=[[-62,16],[-56,-14],[-20,-42],[22,-62],[52,-74],[76,-50],[78,-14],[60,20],[20,38],[-26,36]];khoi(th,'#8a6250');trong(th,()=>{khoi([[30,-70],[90,-60],[96,10],[60,44],[-10,46],[10,14],[40,-10]],'#fff3e0');khoi([[-70,14],[-30,14],[-14,44],[-70,44]],'#f2345f');khoi([[60,-20],[92,-34],[84,2],[70,-2]],'#4a3038')});
  at(-6,-20,-canh*1.5+.04*sin(t*3));khoi([[26,-18],[-10,-24],[-54,2],[-86,28,1],[-40,30],[6,22]],'#6b4a40');khoi([[14,-10],[-16,-12],[-46,8],[-20,12],[4,8]],'#a07a66');done();
  khoi([[34,-68],[36,-104],[58,-124],[70,-176,1],[84,-124],[102,-104],[104,-76],[86,-54],[56,-50]],'#3a2632');oval(84,-72,17,13,'#fff6e6',.2);oval(74,-84,10,6,'#f2345f',.1);
  if(open)path('M98-82L130-74L102-70Z','#1b1018');path('M98-98C116-98 130-88 138-78C122-80 110-80 98-80Z','#2a1822');eye(82,-98,10,{look,shut:shut??blink(t,5),iris:'#1b0b1a'});done();done()}
// thú cỡ lớn dần sau thảm họa
function thuTo(x,y,s,o={}){const {t=T,dir=1,di=null,look=[.4,0],c='#c07a4a',d='#8a4e34',l='#e8a86a',b='#ffe0b0',nhai=0,mood=0}=o,bb=2*sin(t*2);at(x,y,0,s*dir,s);softShadow(0,4,200,20,.34);const ch=(X,ph,m)=>{const p=di==null?[0,0]:buocKL(di+ph,30);thon(X,-92,40,X+p[0]*.6,-34+p[1]*.4,24,m);path(`M${X+p[0]*.7-28} ${4+p[1]*.5}q0-30 30-30q34 0 36 30z`,m)};ch(-90,.5,d);ch(96,0,d);
  curve(-150,-130,-190,-120,-206,-70+10*sin(t*2),d,18);const th=[[-160,-110],[-140,-176],[-70,-212],[30,-206],[120,-190],[150,-140],[130,-74],[20,-54],[-100,-58]].map(([a,e])=>[a,e+bb]);khoi(th,c);trong(th,()=>{khoi([[-170,-90],[0,-86],[160,-110],[160,-30],[-170,-30]],d);khoi([[-140,-160],[-70,-206],[30,-202],[60,-190],[-40,-184],[-110,-146]],l);for(let i=0;i<5;i++)khoi([[-96+i*42,-214],[-76+i*42,-214],[-80+i*42,-160],[-90+i*42,-150]],d)});ch(-54,0,c);ch(134,.5,c);
  at(140,-168+bb,.04*sin(t*1.5)+nhai*.05*sin(t*9));dot(-4,-62,19,d);dot(38,-68,19,c);dot(38,-66,10,b);khoi([[-40,-30],[-6,-66],[50,-62],[96,-26],[150,0],[156,32],[110,50],[30,44],[-34,20]],c);trong([[-40,-30],[-6,-66],[50,-62],[96,-26],[150,0],[156,32],[110,50],[30,44],[-34,20]],()=>khoi([[70,10],[160,-10],[170,60],[20,60],[-40,30]],b));eye(56,-24,15,{look,shut:blink(t,9),iris:'#2a1036'});if(mood)curve(38,-48,56,-56,74,-46,d,6);dot(150,8,10,'#5c2a3a');curve(96,34,116,42,140,32,'#7a3a2a',5);done();done()}

// ==== src/10-mo.js
KZ.enter({'chi-dai':{type:'wipe',dir:'left',len:.6},khoai:{type:'iris',x:1180,y:900,len:.7},'may-gio':{type:'wipe',dir:'right',len:.6},'dong-ho':{type:'zoom',x:960,y:520,len:.8}});
KZ.film({
'sang-ay'(s){const tr=s.at('chảy ngược')-.55,L=s.t-tr,nn=smooth(L/.7),ph=s.t<tr?s.t*1.0:tr-(L*L*.9)/(1+L*.35)*1.6,h=s.on('Vậy khủng long',1.1,.25,inOut),z1=s.on('Chưa đầy',1.4,.3,inOut)*(1-h),lx=840+ph*64;
  const z=1.03+.5*z1+.12*h,cx=lerp(lerp(960,lerp(960,lx,.55),z1),1040,h),cy=lerp(lerp(540,735,z1),430,h);camera(cx,cy,z);
  rungXa('sang',{y:520,dx:-60+s.p*70,mt:[500,190,80]});lightShafts({n:7,a:.14,h:1000,c:'#fff3c0'});
  // dấu hiệu: một chấm sáng lạ trên trời, lớn dần
  {const q=smooth((s.t-.5)/1.2),R=(9+16*s.p+26*h)*q,X=1330-60*s.p,Y=128+36*s.p;glow(X,Y,R*7,'#fff6c8',.9*q);glow(X,Y,R*3,'#ffb04a',.9*q);spark(X,Y,R*(2.6+.3*sin(s.t*9)),'#ffffff',.1*sin(s.t*2));dot(X,Y,R*.8,'#fff');if(h>0)ring(X,Y,R*3.4+70*frac(s.t*.9),alpha('#ffffff',1-frac(s.t*.9)),5)}
  for(let i=0;i<3;i++)thanBay(lerp([1000,1750,2050][i],[250,1080,1500][i],s.p)-h*500*(i+1)*.5,[210,300,95][i],[.62,.44,.32][i],{dir:-1,v:.8+.2*i+h*.8});
  bo('sang',[[-300,640,1],[-100,632],[300,650],[760,636],[1200,652],[1700,630],[2200,644,1],[2200,820,1],[-300,820,1]]);coBo([[-100,632],[300,650],[760,636],[1200,652],[1700,630],[2100,640]],'sang',{n:16,h:40});for(let i=0;i<5;i++)duongXi(80+i*480,676,.5+.12*(i%2),{seed:i});
  // Ba Sừng đi tới bờ, cúi uống, ngẩng lên nhai, uống tiếp, rồi giật mình
  const di=clamp(s.t/1.7),uong=.64*(bump(s.t,1.5,2.1,3.2,3.6)+bump(s.t,4.6,5,tr,tr+.4)),dau=uong-.3*nn*(1-h)-.42*h;baSung(lerp(250,570,di),742,.98,{di:di<1?s.t*1.17:null,dau,nhai:bump(s.t,3.3,3.6,4.4,4.7)+(uong>.3?.5:0),look:h>0?[.7,-.9]:nn?[.4,.9]:[.5,.6],mood:nn*.9,open:.5*nn*(1-h)+.25*h});
  rua(1560,668,.8,{dir:-1,thut:h,di:s.t*.3});
  song(748,990,'sang',{pha:ph*1.3});if(uong>.3)for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade((1-q)*.9);g.beginPath();g.ellipse(960,800,30+120*q,6+18*q,0,0,TAU);pen('#fff',4);g.restore()}
  at(lx,868+6*sin(s.t*2.4),.06*sin(s.t*2)+nn*.14*sin(s.t*14),1.25);khoi([[-86,0,1],[-40,-26],[30,-26],[86,-4,1],[30,20],[-40,18]],PAL.sang.hoa);curve(-80,0,0,-10,80,-4,'#ffc2d2',5);at(8,-8);khoi([[-22,-4],[-10,-26],[14,-24],[26,-2]],'#3b4fb0');for(let i=0;i<3;i++)dot(-6+i*9,-14,3,'#ffe26a');dot(28,-10,8,'#2a1450');done();done();
  if(nn>0){for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);g.save();fade((1-q)*nn);g.beginPath();g.ellipse(lx,880,80+200*q,14+34*q,0,0,TAU);pen('#ffffff',5);g.restore()}for(let i=0;i<4;i++){const q=frac(s.t*.8+i/4),X=1700-q*1500;g.save();fade(.9*sin(q*PI)*nn);curve(X+90,790+i*46,X,772+i*46,X-90,790+i*46,'#ffffff',9);poly([[X-120,792+i*46],[X-80,774+i*46],[X-82,806+i*46]],'#ffffff');g.restore()}}
  datCan('sang',968,{seed:2,dx:40});duongXi(1700,1010,1.1,{seed:8});nam(1190,1014,.7);nam(1640,1022,.6,'#ffb02e');const mo=s.t%2.2<.9?sin((s.t%2.2)/.9*PI):0;chimDat(1250+190*smooth((s.t-2.2)/1.1),1012,1.35,{dir:s.t<2.2||nn>0&&h===0?-1:1,di:s.t>2.2&&s.t<3.3?s.t*2.5:null,mo:nn?-.35*h:mo*1.4,look:h?[.4,-.9]:nn?[.5,-.4]:[.4,.3]});
  khungLa('sang',outCubic(.45+s.t/1.5));motes(26,{c:['#fff7c0','#ffb3c8'],r:6});done()},

'chi-dai'(s){const V=2*92*1.17/.56/1.15,ts=s.at('dài mười hai mét')-.5,vv=s.t<ts?s.t:ts+(1-exp(-(s.t-ts)*3.2))/3.2,D=V*vv,x=min(-230+D,770+0*D),dx=max(0,D-1000),w=vv/1.15,st=smooth((s.t-ts-.25)/.6);
  const st2=frac(w*2),sh=s.t<ts+.3?exp(-st2*9)*9:0,[a,b]=shake(sh);const run=s.hit('Khủng long bạo')+.2;
  g.save();g.translate(a,b);rungXa('sang',{y:600,dx:dx+260,mt:[1500,230,80]});
  // đường vắng: ai cũng né
  const ch=smooth((s.t-.7)/1.6);baSung(1560-dx+520*ch,850,.72,{dir:-1,di:ch>0&&ch<1?-s.t*1.6:null,mood:.8,look:[.6,-.2]});
  datCan('sang',800,{dx,seed:5});duongXi(420-dx,850,1,{seed:2});duongXi(1500-dx*1,860,1.1,{seed:5});
  const f=[buocKL(w,92),buocKL(w+.5,92)],stf=[[62,0,0],[-44,0,0]],F=f.map((q,i)=>q.map((v,j)=>lerp(v,stf[i][j],st)));
  const gt=s.hit('đường vắng'),nh=bump(s.t,s.at('đường vắng')-.1,s.at('đường vắng')+.25,s.d,s.d+1);
  trex(x,982,1.17,{di:s.t<ts+.25?w:null,chan:s.t<ts+.25?null:F,look:st>.5?[.1,.45*nh]:[.5,.1],mood:.25-.5*nh,dau:.16*nh-.05*st,lid:.25*st,open:bump(s.t,.4,.7,1.3,1.7)*.9+nh*.35*abs(sin(max(0,gt)*9)),smile:st});
  const q=x;
  tag(q+120,150,'8 tấn',{p:s.on('tám tấn',.45)*1,size:64,b:'#f2245f'});
  rua(1240-dx+0,1000,1.1,{thut:smooth((s.t-1.6)/.3)});const cb=max(0,s.t-.5);chimDat(1180-dx+cb*cb*210,930,1.15,{di:s.t*3,mood:1,canh:.6});
  if(st2<.4&&s.t<ts)puff(x+110,985,st2*1.15/2,{c:'#ffd0b8',r:90,n:7,dur:.5});khungLa('sang',1,{kieu:1});ruler(30,1044,1270,'',{p:s.on('mười hai mét',.6)});tag(300,968,'12 mét',{p:s.on('mười hai mét',.45),size:64,b:'#7a2f9a'});g.restore()},

khoai(s){const y=880,tp=s.at('Khoai')-.1,t1=s.at('Nặng')-.1,t2=s.at('quả chanh')-.45,t3=s.at('Nhát gan'),t4=s.at('đào hang')-.15,k=s.t;
  {const q=k-t3-.1,[a,b]=shake(q>0?26*exp(-q*5):0);camera(960-a,540-b,lerp(1.1,1,smooth(s.t/2)))}bg('#ff8f8a','#ffb59a','#ffe2b0','#8fe6cf');glow(1500,150,700,'#fff6c0',.8);lightShafts({n:6,a:.22,c:'#fffbe0',h:980});
  // rừng nhìn từ dưới đất: thân cỏ khổng lồ
  for(let i=0;i<9;i++){const x=i*250-60;laTo(x,900,1.5+.4*rand(i),(rand(i+2)-.5)*.5,i%2?'#5fd0b0':'#48bfa6')}for(let i=0;i<6;i++){const x=60+i*370;thon(x,900,34,x+40*(rand(i)-.5),-40,26,'#c04f77');box(x-26,300,16,300,'#d96a8a',8)}for(let i=0;i<8;i++)duongXi(i*280-20,900,1.35,{a:'#1f9f97',b:'#2fc08a',seed:i+2});
  nam(1660,890,2.6);nam(1810,900,1.7,'#ffb02e');nam(200,890,1.5,'#b05fd0');
  // bàn chân Chị Đại giẫm xuống ngay phía sau
  {const u=bump(k,t3-.25,t3+.12,t4+.15,t4+.8),yy=lerp(-900,846,inCubic(u));if(u>0){softShadow(1440,860,380*u,40,.5*u);at(1400,yy,0,3.1);thon(-26,-24,20,-80,-190,30,TREX.c);thon(-80,-190,34,60,-420,60,TREX.c);banChanKL(0,0,0,TREX.c,TREX.d);done();puff(1440,850,k-t3-.1,{c:'#ffd0b8',r:420,n:14,dur:.9})}}
  datCan('sang',850,{seed:9,co:1});
  lo(520,y+30,1.5,'sang');
  // cán bập bênh: Khoai nhẹ hơn quả chanh
  const hit=k-t2-.35,tl=hit<0?-.16:lerp(-.16,.2,outBack(hit/.35)),px=1090,py=y+30;
  const nhay=(a,b,u,h)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-h*sin(PI*u)],e=[px-250*cos(tl),py-54-250*sin(tl)],lem=[px+250*cos(tl),py-54+250*sin(tl)];
  let K=[520,y+60],hide=1,rot=0;const pop=outBack((k-tp)/.45);
  if(k<t1){K=[520,lerp(y+330,y+40,pop)]}else{const u=clamp((k-t1)/.5),v=clamp((k-t4)/.45);K=u<1?nhay([520,y+40],e,smooth(u),240):e;if(hit>0&&hit<.6)K=[e[0],e[1]-150*sin(PI*clamp(hit/.6))];if(v>0)K=nhay(e,[520,y+30+330*clamp((k-t4-.42)/.35)],smooth(v),260),K[1]+=330*inCubic((k-t4-.45)/.4);hide=k<t1+.25||k>t4+.35}
  const bong=bump(k,t3-.1,t3+.25,t4+.1,t4+.7);
  at(px,py-54,tl);box(-330,-10,660,20,'#8b4f3a',10);box(-330,-10,660,8,'#c07a50',5);done();poly([[px-60,py+10],[px,py-52],[px+60,py+10]],'#7a4a86');poly([[px,py-52],[px+60,py+10],[px+10,py+10]],'#5c336c');
  const ly=hit<0?lerp(-200,lem[1]-62,inCubic((k-t2)/.35)):lem[1]-62;if(k>t2){at(lem[0],ly,.2*sin(k*3)*exp(-max(0,hit)*2));oval(0,0,84,70,'#4fae3a');oval(-8,-8,72,58,'#8fdc4a');path('M72-10Q104-14 112 4Q92 18 72 14Z','#4fae3a');oval(-34,-28,20,11,'#d8ffa0',-.5);tia(8,i=>dot(-40+i*13,10+12*sin(i*2),3,'#5fb83f'));done();if(hit>0)burst(lem[0],lem[1],hit,{r:150,n:10,size:9,c:['#fff','#ffe26a'],dur:.5})}
  const Kv=()=>khoai(K[0],K[1],1.55,{mood:bong*1.0,look:bong?[-.2,-.7]:k<t1?[.3,-.1]:[.7,k>t2?-.4:.2],open:bong*.75+(hit>0&&hit<.8?.5:0),bong:0,rung:bong*(k<t4?1:0),tai:bong,lh:hit>0&&hit<.7?[-60,-150]:undefined,rh:hit>0&&hit<.7?[100,-150]:undefined});
  if(hide){g.save();g.beginPath();g.rect(-200,-400,W+400,y+400+6);g.clip();Kv();g.restore()}else Kv();loTruoc(520,y+30,1.5,'sang');
  if(k>t4+.3)for(let i=0;i<22;i++){const q=frac((k-t4)*1.9+i/22),a=-PI/2+(rand(i)-.5)*1.7,d=330*q*(.6+rand(i+3)*.7);dot(520+cos(a)*d,y+10+sin(a)*d+300*q*q,15*(1-q)+4,i%3?'#d9606f':'#8d3a56')}
  dim(.28*bong,'#2a1450');
  khungLa('sang',1);motes(20,{c:'#fffbe0',r:7});done()},

'may-gio'(s){const q=s.on('Khủng long chết',.5,.1),lt=s.on('đồng hồ',.9,.5,inOut),an=s.off('đồng hồ',.4,.7),wa=smooth(s.t/1.4);
  camera(960,lerp(560,540,s.p),lerp(1.02,1.12,smooth(s.p)));rungXa('lam',{y:470,dx:200,mt:[420,240,84]});
  for(const[x,w]of[[60,150],[1660,190]]){thon(x,1000,w,x+40,-60,w*.6,PAL.lam.tr2);box(x-30,200,26,400,PAL.lam.tr,13);box(x+30,420,18,260,PAL.lam.tr,9)}
  datCan('lam',830,{seed:3});
  // gốc cây ôm lấy đồng hồ
  for(const d of[-1,1])g.beginPath(),g.moveTo(960+d*620,-40),g.bezierCurveTo(960+d*640,300,960+d*470,560,960+d*470,900),pen(PAL.lam.tr2,86),g.beginPath(),g.moveTo(960+d*600,-40),g.bezierCurveTo(960+d*620,300,960+d*450,560,960+d*450,900),pen(PAL.lam.tr,22);
  glow(960,520,620,'#ffe04a',.15+.55*lt);beDa(960,890,1.35,{c:'#6b5ab8',m:'#2fa8a0'});if(lt>0)rays(960,520,{c:'#ffe88a',a:.16*lt});
  dongHo(960,540,340,{k:.02,lit:lt*7,reu:1,icon:1});
  // màn lá che, vén ra
  for(let i=0;i<11;i++){const d=i%2?1:-1,x=960+(i-5)*78,k=lt*(300+70*abs(i-5));laTo(x+d*k,1010-30*(i%3)+60*lt,1.45,(i-5)*.075+d*lt*.9,i%3===0?'#1f5596':i%3===1?'#2f7fb8':'#163f78')}
  for(let i=0;i<7;i++){const x=640+i*110;g.beginPath();g.moveTo(x,-40);const e=300+120*rand(i)-520*lt;g.quadraticCurveTo(x+20*sin(s.t+i),e*.5,x+14*sin(s.t*1.3+i),e);pen('#163f78',12);for(let j=1;j<6;j++)oval(x+(j%2?16:-16),e*j/6,18,10,'#2fa8a0',j%2?.5:-.5)}
  // Chị Đại thò đầu vào: "chết" là sao?
  trex(lerp(2620,2110,q)+lt*640,1130,1.35,{dir:-1,mood:-.75*q,look:[.7,-.3],dau:-.02+.05*sin(s.t*2.4),open:.22*q*bump(s.t,s.at('mấy giờ'),s.at('mấy giờ')+.2,s.at('mấy giờ')+.6,s.at('mấy giờ')+.9)+0});
  khoai(500,930,1.05,{look:[.5,lerp(-.2,-.7,lt)],mood:.7*lt,open:.5*lt,tai:lt});
  dom(lerp(-200,lerp(700,560,lt),wa),lerp(300,lerp(480,300,lt),wa),1.05,{look:[lt?.7:.4,lt?.4:-.2],glow:.35+.65*lt,open:lt*.5,rh:lt>.02?[110,-20]:undefined});
  if(an>.02)tag(1010,180,'Khủng long chết\nlúc mấy giờ?',{p:q*an,size:74,b:'#f2245f'});
  khungLa('lam',1,{kieu:1});motes(24,{c:'#ffe88a',r:6});done()},

'dong-ho'(s){const a=s.at('Bảy ngăn')-.25,b=s.at('ngăn trước')+.35,c=s.at('Ngăn đầu')-.15,d=s.at('ngăn cuối')-.3,k0=s.t;
  if(k0<a+.35){ // con cúc đá còn sống, giữa biển xưa
    camera(960,540,1.03);bg('#0f3f7a','#1f7fb0','#4fc8c8','#a8f0dc');lightShafts({n:7,a:.22,c:'#fffbe0',h:1100});hills(900,'#1c6f96',{amp:60,seed:3});for(let i=0;i<7;i++){const X=100+i*300;for(let j=0;j<4;j++){g.beginPath();g.moveTo(X+j*30,1100);g.quadraticCurveTo(X+j*30+44*sin(k0+i+j),880,X+j*30+30*sin(k0*1.3+i),700+90*rand(i+j*2));pen(j%2?'#e0588a':'#b8407f',20)}}hills(980,'#0f4a70',{amp:40,seed:8});
    for(let i=0;i<9;i++)fish(frac(rand(i)-k0*.05)*2100-90,300+430*rand(i+4),.45+.25*rand(i+2),{dir:-1,seed:i,c:['#ffb25c','#ff7f9a','#ffe26a'][i%3]});
    const j=frac(k0*.8),x=lerp(1000,830,k0/3)-40*smooth(j*3),h=s.on('họ hàng',.6,.35);for(let i=0;i<9;i++){const q=frac(j+i/9);dot(x+360+260*q,470+60*(rand(i)-.5)*q*3,16*(1-q)+3,'#e8fffb')}
    dongHo(x,560+16*sin(k0*2),330,{lit:0,song:1,hand:0,icon:0,rot:.06*sin(k0*1.6),nhin:h>.3?[.9,-.1]:[.3,.3]});
    // họ hàng: con mực bơi vào chào
    const mx=lerp(2300,1590,outBack(h)),my=520+18*sin(k0*2.4);at(mx,my,.12*sin(k0*2));for(let i=0;i<8;i++){const q=(i-3.5)/3.5;curve(-120,q*40,-220,q*70,-300-20*abs(q),q*100+18*sin(k0*4+i),i%2?'#ff8f9a':'#f26a86',18)}khoi([[-130,-60],[0,-84],[200,-54],[300,0,1],[200,54],[0,84],[-130,60]],'#ff8f9a');khoi([[180,-50],[250,-130],[330,-20,1],[330,20,1],[250,130],[180,50]],'#f26a86');khoi([[-110,-50],[0,-74],[190,-46],[100,-40],[-60,-30]],'#ffc2c6');for(let i=0;i<9;i++)dot(20+i*22,30*sin(i*2),7,'#d9486e');eyes(-70,-14,22,{gap:2.6,look:[-.8,0],bc:'#7a1f4a'});mouth(-70,30,40,{open:.4,c:'#7a1f4a'});curve(-110,-50,-190,-120,-200+20*sin(k0*9),-190,'#f26a86',20);done();
    hills(1060,'#0a3558',{amp:20,seed:5});bubbles(18,{a:.5});done()}
  if(k0>a-.1){const u=clamp((k0-a)/(b-a)),lit=k0<c?7*u:lerp(1,7,inOut((k0-d)/.9)),k=k0<c?.01:lerp(.45,6.55,inOut((k0-d)/.95)),z1=smooth(k0<c?0:(k0-c)/.6)*(1-inOut((k0-d+.1)/.7)),zz=smooth(u*1.6)-smooth((u-.72)/.28);
    g.save();const m=smooth((k0-a+.1)/.5);g.beginPath();g.arc(960,560,max(.01,m*1200),0,TAU);g.clip();
    const[fx,fy]=giuaDH(k0<c?min(6.5,lit):.5,430),Z=1+.75*zz+1.5*z1,F=max(zz*.75,z1);camera(lerp(960,930+fx,F),lerp(540,520+fy,F),Z,.012*sin(k0*.5));bg('#4a1f7a','#7a2f8f','#f2617a');glow(960,520,1000,'#ffb25c',.6);rays(960,520,{c:'#ffe26a',a:.13,n:18});
    for(let i=0;i<9;i++)laTo(i*245-30,1200,1.7,(i-4)*-.13,i%2?'#8f2f86':'#6d2278');for(let i=0;i<9;i++)laTo(i*245+60,-170,1.4,PI+(i-4)*.12,i%2?'#7a2680':'#591c6e');
    beDa(930,1010,1.9,{c:'#7a4ab8',m:'#2fc08a'});dongHo(930,520,430*(1+.012*sin(k0*2)),{k,lit});
    if(u>0&&u<1){spark(930+fx,520+fy,60+20*sin(k0*20),'#ffffff',k0*2);burst(930+fx,520+fy,frac(lit)*.4,{r:120,n:9,size:10,dur:.4})}
    if(z1>0)for(let i=0;i<8;i++){const A=i/8*TAU+k0;spark(930+fx+cos(A)*78,520+fy+sin(A)*78,9*z1,'#fff')}
    khoai(300,1040,.95,{look:[.7,-.6],mood:.5,open:.4*smooth((k0-d)/.4),lh:k0>d?[-60,-160]:undefined,rh:k0>d?[100,-160]:undefined});const hop=k0>d+.4?abs(sin((k0-d)*7))*26:0;if(hop){}motes(30,{c:['#ffe26a','#ff9fb0'],r:6});done();
    if(z1>0)callout(1420,250,lerp(1300,960,z1)+20,lerp(700,540,z1),'giây',{p:s.on('Ngăn đầu',.4,-.15)*(1-smooth((k0-d+.1)/.25)),size:84,b:'#f2245f'});const[U,V]=giuaDH(6.4,430);callout(330,190,930+U,520+V,'triệu năm',{p:s.on('triệu năm',.6,.35),size:64,b:'#2f8f5a'});vignette(.3);g.restore();if(m<1)ring(960,560,m*1200,'#ffe26a',20*(1-m)+2)}},

'doan-thu'(s){const c=s.at('ngăn đầu tiên'),no=s.hit('nổ to nhất'),pr=s.on('Chị Đại gục',.6,.2),R=440,X=690,Y=540,[p,q]=giuaDH(.5,R),tx=X+p,ty=Y+q,g1=smooth((s.t-c+.75)/.75),nhin=s.t<c-.6;
  const[a,b]=shake(no>0?14*exp(-no*4):0);camera(960-a,540-b,1.03);rungXa('lam',{y:520,dx:500,mt:[1500,220,80]});datCan('lam',880,{seed:7});for(let i=0;i<5;i++)duongXi(1000+i*230,930,1.1,{a:'#1f5596',b:'#2fa8a0',seed:i});
  beDa(690,1010,1.75,{c:'#6b5ab8',m:'#2fa8a0'});const kk=nhin?.5+6*(.5+.5*sin(s.t*2.1-1.5)):lerp(3.5,.5,g1);dongHo(X,Y,R,{k:kk,lit:nhin?7:7-6*g1,reu:.8});
  trex(lerp(2650,2030,pr),1180,1.42,{dir:-1,mood:lerp(.1,-.8,smooth(no/.3)),look:[.8,nhin?.1:.3],open:no>0?.28*exp(-no*1.2):.0,dau:.06*sin(s.t*2)+.08,lid:.2,smile:nhin?1:0});
  // Đom cắm cờ
  const lui=smooth((s.t-c-.15)/.6),fx=lerp(lerp(1240,tx+116,g1),1175,lui),fy=lerp(lerp(260,ty-96,g1),230,lui);dom(fx,fy,.95,{dir:-1,look:[.7,.4],open:.3,lh:lui>.6?[-60,-40]:[-86,40],rh:lui>.6?[60,-40]:[100,60],glow:.8,fly:1,mood:lui,shut:no>0&&no<.9?1:undefined});
  at(lerp(1145,tx,clamp(g1*1.02)),lerp(320,ty,g1),.08*sin(s.t*3)*(1-g1));box(-5,-150,10,154,'#fff3d4',5);const fl=8*sin(s.t*7);khoi([[4,-150,1],[50,-160+fl],[112,-138,1],[84,-112],[110,-84,1],[50,-90+fl],[4,-84,1]],'#f2245f');spark(48,-122+fl*.6,20,'#fff');done();
  burst(tx,ty,no+.1,{r:430,n:34,size:26,dur:1});shock(tx,ty,no+.1,{r:560,w:46,c:'#fff3b0'});khungLa('lam',1,{kieu:1});motes(18,{c:'#ffe88a'});done()}
});

// ==== src/20-giay.js
// ===== TRÁI ĐẤT cuối kỷ Phấn Trắng: Bắc Mỹ, vịnh Mê-hi-cô, thềm Yucatan. o.xoay dịch lục địa ngang =====
const _BM=[[-34,-78],[-6,-86],[16,-76],[8,-60],[14,-46],[2,-34],[6,-22],[-6,-10],[2,2],[-2,12],[10,24],[4,30],[-10,20],[-22,6],[-34,-8],[-40,-24],[-52,-38],[-60,-58]],_AP=[[26,-62],[44,-58],[54,-44],[46,-28],[34,-16],[30,-4],[22,-8],[18,-24],[20,-44]],_NM=[[26,38],[44,34],[62,46],[66,62],[54,86],[40,96],[34,76],[24,58]],_CA=[[84,-60],[104,-58],[116,-40],[100,-24],[86,-34]],_PH=[[92,4],[116,0],[132,20],[128,50],[108,60],[96,40]],_AS=[[-150,-60],[-112,-66],[-92,-50],[-98,-26],[-116,-8],[-146,-14]];
function diaCau(x,y,r,o={}){const {xoay=0,cl=1,ang=-2.3,sea='#1fa3e8',land='#5fce74',toi=0,ve,atmo='#7fe3ff'}=o,S=mix(sea,'#1b2350',toi),L=mix(land,'#39406b',toi);
  sphere(x,y,r,S,{ang,atmo,draw(R){const k=R/100;g.save();g.scale(k,k);
    for(let w=-1;w<=1;w++){const dx=xoay+w*330;g.save();g.translate(dx,0);const m=(a,e)=>{for(const z of[1.12]){const cx=a.reduce((q,p)=>q+p[0],0)/a.length,cy=a.reduce((q,p)=>q+p[1],0)/a.length;khoi(a.map(([p,q])=>[cx+(p-cx)*z,cy+(q-cy)*z]),mix(S,'#8ff5e0',.45*(1-toi)))}};
      for(const a of[_BM,_AP,_NM,_CA,_PH,_AS])m(a);oval(8,28,12,9,mix(S,'#8ff5e0',.6*(1-toi)));for(const a of[_BM,_AP,_NM,_CA,_PH,_AS]){khoi(a,L);trong(a,()=>{khoi(a.map(([p,q])=>[p+5,q+6]),dark(L,.16));const cx=a.reduce((q,p)=>q+p[0],0)/a.length,cy=a.reduce((q,p)=>q+p[1],0)/a.length;khoi(a.map(([p,q])=>[cx+(p-cx)*.7-3,cy+(q-cy)*.7-3]),L);tia(9,(i,z)=>oval(cx+(z-.5)*50,cy+(rand(i+5)-.5)*70,5,2.4,lite(L,.25)))})}
      if(ve)ve();g.restore()}g.restore();
    if(cl)for(let i=0;i<13;i++){const yy=(rand(i+7)-.5)*1.8*R,xx=(frac(rand(i)+T*.006+xoay/330)-.5)*3*R,w=R*(.28+.4*rand(i+3));g.save();fade(.85*cl*(1-toi*.6));box(xx,yy,w,R*.045,'#ffffff',R*.03);box(xx+R*.09,yy-R*.04,w*.5,R*.045,'#ffffff',R*.03);box(xx+R*.14,yy+R*.04,w*.55,R*.035,'#ffffff',R*.02);g.restore()}}})}
function duoiLua(x,y,r,h,L,o={}){ // đuôi lửa: h = hướng bay
  const {t=T,a=1}=o;g.save();fade(a);g.translate(x,y);g.rotate(h+PI);const f=(w,l,c,q)=>{const p=[[0,-w]];for(let i=1;i<=6;i++)p.push([l*i/6,-w*(1-i/6.4)+r*.09*sin(i*2.3-t*13+q)]);for(let i=6;i>=1;i--)p.push([l*i/6-r*.1,w*(1-i/6.4)+r*.09*sin(i*1.9-t*15+q)]);p.push([0,w]);khoi(p,c)};
  f(r*1.18,L,'#a3218f',0);f(r*1.02,L*.84,'#f2345f',1);f(r*.84,L*.66,'#ff7a2a',2);f(r*.62,L*.48,'#ffc93d',3);f(r*.4,L*.3,'#fff3b0',4);for(let i=0;i<14;i++){const q=frac(rand(i)+t*1.4);dot(L*q*1.1,(rand(i+4)-.5)*r*1.9*(1-q*.4),r*.07*(1-q)+2,i%2?'#ffd34d':'#ff8a3d')}g.restore()}
function epKhi(x,y,r,h,k){ // lớp khí bị nén trước mũi
  g.save();g.translate(x,y);g.rotate(h);for(const[q,c]of[[1.34,'#c7268f'],[1.25,'#ff4a4a'],[1.17,'#ff9a2a'],[1.09,'#ffe26a'],[1.03,'#ffffff']]){g.save();fade(k);const z=q+.012*sin(T*21+q*9);g.beginPath();g.moveTo(-r*.5,-r*z*1.02);g.quadraticCurveTo(r*z*1.02,-r*z*1.06,r*z*1.08,0);g.quadraticCurveTo(r*z*1.02,r*z*1.06,-r*.5,r*z*1.02);g.quadraticCurveTo(r*.2,0,-r*.5,-r*z*1.02);fill(c);g.restore()}g.restore()}
function khiCon(x,y,r,o={}){const {so=0,bep=0,h=0,c='#d8f7ff',seed=0}=o;at(x,y,h,1-bep*.7,1+bep*.35);for(let i=0;i<7;i++){const a=i/7*TAU;dot(cos(a)*r*.55,sin(a)*r*.5,r*.56,dark(c,.1))}for(let i=0;i<7;i++){const a=i/7*TAU;dot(cos(a)*r*.5-r*.05,sin(a)*r*.46-r*.08,r*.52,c)}g.rotate(-h);eyes(0,-r*.1,r*.2,{gap:2.3,look:[.8,-.7],shut:bep>.4?1:0,mood:so,bc:'#1b4a7a'});mouth(0,r*.32,r*.5,{open:.4+so*.5,c:'#1b4a7a'});done()}
// chợ Bến Thành nhìn từ cửa Nam: tháp đồng hồ mái chóp giữa mặt tiền thấp dài, cổng vòm, mái ngói
function benThanh(x,y,s,r=0){at(x,y,r,s);const V='#ffe9a8',V2='#e8c27a',N='#c8573f',N2='#973a35';
  poly([[-330,-92],[-300,-140],[300,-140],[330,-92]],N);for(let i=0;i<22;i++)line(-300+i*28,-138,-322+i*30,-94,N2,4);box(-316,-94,632,100,V,3);box(-316,-94,632,10,'#fff6d0');for(let i=0;i<10;i++){if(i===4||i===5)continue;const X=-288+i*60;box(X,-66,40,70,N2,4);box(X+4,-60,32,30,'#5fd0c0',2);poly([[X-8,-64],[X+48,-64],[X+54,-46],[X-14,-46]],i%2?'#ff7f5a':'#ffffff')}
  // khối giữa ba tầng
  box(-112,-170,224,176,V,3);box(40,-170,72,176,V2,0);box(-122,-178,244,14,'#fff6d0',3);
  g.beginPath();g.arc(0,-40,46,PI,0);g.lineTo(46,6);g.lineTo(-46,6);g.closePath();fill('#5c2a2a');g.beginPath();g.arc(0,-40,36,PI,0);g.lineTo(36,6);g.lineTo(-36,6);g.closePath();fill('#2f1630');for(const d of[-1,1])box(d*82-15,-60,30,66,N2,14);
  box(-104,-148,208,46,'#c8303f',5);text(0,-125,'CHỢ BẾN THÀNH',25,{c:'#fff3c0',w:900,qa:false});
  box(-76,-300,152,128,V,3);box(28,-300,48,128,V2);box(-86,-306,172,14,'#fff6d0',3);box(-86,-184,172,12,'#fff6d0',3);
  dot(0,-240,48,N2);dot(0,-240,40,'#ffffff');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*32,-240+sin(a)*32,cos(a)*37,-240+sin(a)*37,'#5c2a2a',4)}const w=T*1.2;line(0,-240,cos(w)*28,-240+sin(w)*28,'#1b0b3a',5);line(0,-240,cos(w/12-1)*19,-240+sin(w/12-1)*19,'#1b0b3a',6);
  // lầu nhỏ và mái chóp bốn dốc
  box(-60,-344,120,40,V2);for(let i=0;i<4;i++)box(-50+i*28,-338,18,34,N2,8);poly([[-104,-340],[-66,-392],[66,-392],[104,-340]],N);poly([[-104,-340],[104,-340],[96,-330],[-96,-330]],N2);poly([[-46,-390],[0,-452],[46,-390]],N);poly([[0,-452],[46,-390],[10,-390]],N2);line(0,-452,0,-486,N2,6);dot(0,-488,7,'#ffd34d');done()}
KZ.enter({'ha-noi-sai-gon':{type:'wipe',dir:'left',len:.5},'cham-bien':{type:'push',dir:'up',len:.5}});
KZ.film({
'tang-da'(s){vaoNgan(s,0,['#1b1250','#4a2a9a'],()=>{const u=s.p,t2=s.at('Mỗi giây'),v=smooth((s.t-t2+.35)/.8);
    g.save();space({c:['#120a3a','#2a1466','#5a2390'],neb:['#7a2fb0','#e0407f','#1f6fd0'],dx:-s.t*(30+700*v)});
    const er=lerp(230,330,u)+260*v;diaCau(lerp(330,250,u)-120*v,lerp(800,760,u),er,{xoay:-10+s.t*1.2});moon(lerp(620,520,u)-60*v,lerp(230,150,v),58);
    if(v>0)speedLines({n:34,c:'#cfd8ff',a:.5*v,sp:-3.2,ang:-.42,len:520});
    const X=lerp(2300,1240,outCubic((s.t-.9)/2))+90*v,Y=lerp(60,450,outCubic((s.t-.9)/2))-40*v,R=lerp(150,320,outCubic((s.t-.9)/2));
    for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.5),a=rand(i+4)*TAU;rock(X+cos(a)*R*.7+q*900,Y+sin(a)*R*.7-q*420,(5+13*rand(i+9))*(1-q*.6),{c:'#7a68a8',seed:i,rot:s.t*2+i})}
    thienThach(X,Y,R,{rot:s.t*.34,ang:2.6});
    if(v<1){g.save();fade(1-v);ruler(X-R*.98,Y+R+66,R*1.96,'10 km',{p:s.on('mười ki lô mét',.6),size:62,up:false});g.restore()}
    tag(1330,930,'20 km mỗi giây',{p:s.on('hai mươi ki lô mét',.45,.2),size:70,b:'#f2245f'});g.restore()},1.6)},

'ha-noi-sai-gon'(s){const c=s.at('Bạn còn')-.25;if(s.t<c){ // đường chân trời cong, hai đầu là hai thành phố
    const f=s.hit('nó mất')+.1,u=clamp(f/1.7),z=1.04;camera(960,540,z);bg('#ffb36b','#ff7f8f','#8a4ad0','#2f2a9a');stars({n:60,a:.5});sun(960,560,120,{halo:3});
    clouds(5,{c:'#ffd9c0',y0:250,y1:430,s:.9});const vong=(r,c)=>dot(960,540+r+0,r,c);
    at(0,0);peaks(860,'#a34f9f',{n:9,h:200,snow:null,seed:5});done();dot(960,3680,2900,'#7a3a98');dot(960,3730,2900,'#2f9f8a');dot(960,3790,2900,'#237a78');for(let i=0;i<46;i++){const a=-PI/2+(i-23)*.0145,x=960+cos(a)*2900,y=3730+sin(a)*2900;if(abs(x-960)<470)i%3?oval(x,y+8,26,18+8*rand(i),i%2?'#3cb88a':'#2a9180'):cayCo(x,y+10,.2+.06*rand(i),'#3cb88a','#7a3a5c',{l:20})}
    // Hà Nội: Tháp Rùa. Sài Gòn: chợ Bến Thành
    at(340,900,-.13,1.25);oval(0,14,190,34,'#4fd0e0');oval(0,4,92,22,'#7bd06a');const tr=(w,h,y,n)=>{box(-w/2,y-h,w,h,'#ffe3b0');box(w*.18,y-h,w*.32,h,'#e8b87f');for(let i=0;i<n;i++){const q=-w/2+w*(i+.5)/n;g.beginPath();g.arc(q,y-h*.42,w/n*.27,PI,0);g.rect(q-w/n*.27,y-h*.43,w/n*.54,h*.43);fill('#8a4a3a')}box(-w/2-8,y-h-9,w+16,10,'#c9785a',3)};tr(150,62,0,4);tr(112,50,-70,3);tr(74,44,-128,1);poly([[-52,-180],[0,-226],[52,-180]],'#c9785a');dot(0,-228,7,'#ffd34d');done();
    benThanh(1500,890,1.12,.1);
    tag(340,985,'Hà Nội',{p:s.on('Hà Nội',.4),size:56,b:'#7a2f9a'});tag(1470,985,'Sài Gòn',{p:s.on('Sài Gòn',.4),size:56,b:'#7a2f9a'});
    // máy bay cất cánh cùng lúc, hì hục; tảng đá vọt qua đầu
    const q0=s.t/3.8,PX=lerp(470,690,q0),PY=lerp(640,470,q0)+5*sin(s.t*9)+(f>0?22*sin(f*16)*exp(-f*2):0);at(PX,PY,-.3+(f>0?.25*sin(f*13)*exp(-f*2):0),.92);for(let i=0;i<5;i++){const z=frac(s.t*1.4+i/5);g.save();fade(.7*(1-z));dot(-150-130*z,14+20*z,12+20*z,'#fff0e0');g.restore()}khoi([[-150,-6],[-120,-34],[60,-40],[130,-20],[156,6],[120,26],[-60,28],[-140,12]],'#ffffff');khoi([[-150,6],[-40,10],[156,6],[120,26],[-60,28],[-140,12]],'#c8d4f0');khoi([[-146,-10],[-190,-90,1],[-150,-92,1],[-96,-28]],'#19b8a6');khoi([[20,4],[-60,78,1],[-26,80,1],[66,8]],'#8fa4d8');for(let i=0;i<6;i++)dot(-70+i*28,-12,7,'#2f7fe0');khoi([[104,-24],[130,-20],[142,-6],[108,-8]],'#2f7fe0');eye(120,-2,0,{});done();
    // cung bay
    const A=[330,560],M=[960,60],B=[1500,590];if(f>0){g.save();for(let i=0;i<40;i++){const q=i/40*u;if(q<u){const p=quad(A,M,B,q);dot(p[0],p[1],5+26*pow(q/max(u,.01),2),i%3?'#ff9a3d':'#ffe26a')}}g.restore()}
    const p=quad(A,M,B,u),p2=quad(A,M,B,u+.02),h=atan2(p2[1]-p[1],p2[0]-p[0]);if(f>0&&u<1){duoiLua(p[0],p[1],74,h,330);thienThach(p[0],p[1],78,{rot:s.t*3,hot:1,huong:h,ang:h})}
    else if(f<=0){const lay=smooth((f+1.2)/1);const[r1,r2]=shake(14*lay);const X=lerp(-160,330,outBack(s.t/.55))-70*lay+r1,Y=560+34*lay+r2;thienThach(X,Y,84,{rot:s.t*(1+5*lay),hot:lay*.8,huong:-.8});if(lay>0)for(let i=0;i<8;i++){const z=frac(s.t*2+i/8);dot(X-90-110*z,Y+50+30*rand(i)*z,14*(1-z)+3,'#ffd0a0')}}
    if(u>=1){burst(1500,590,f-1.7,{r:300,c:['#fff3b0','#ffd34d','#fff']});}
    tag(960,130,'< 1 phút',{p:s.on('chưa tới một phút',.4,.1),size:84,b:'#f2245f'});done()}
  else{ // trong khoang máy bay
    const t=s.t-c,q=s.hit('cài dây');const[a,b]=shake(q>0?16*exp(-q*3):0);camera(960-a,540-b,lerp(1.06,1.12,smooth(t/3)));bg('#ffd98f','#ffeec9','#fff6e0');for(let i=0;i<4;i++){const x=120+i*560;box(x-150,110,300,420,'#e8c48f',130);box(x-130,130,260,380,'#ffffff',116);g.save();g.beginPath();g.roundRect(x-112,148,224,344,100);g.clip();g.fillStyle=vgrad(148,492,'#2f7fe0','#8fe3ff');g.fillRect(x-120,140,240,360);cloud(x-60+30*sin(t+i),430,.7);if(q>0){const X=lerp(-500,2500,q*1.6);duoiLua(X,300+q*60,90,.12,900);dot(X,300+q*60,60,'#fff3b0')}g.restore();curve(x-90,200,x-60,170,x-20,166,'#ffffff',9)}
    box(-100,560,W+200,16,'#e8b87f');box(-100,576,W+200,600,'#7ac7c0');giat(30,-50,600,W+100,460,'#5fb0ac',{w:90});
    for(let i=0;i<5;i++){box(-60+i*430,-40,410,130,'#fff3d9',26);box(-60+i*430,70,410,20,'#e8c48f',10);box(100+i*430,40,90,14,'#c9a06a',7)}const seat=x=>{box(x-250,360,330,620,'#d9446a',60);box(x-250,360,80,620,'#a82f58',40);box(x-230,380,250,120,'#ff7f9a',40);box(x-280,800,520,240,'#d9446a',50);box(x-280,800,520,40,'#ff7f9a',20)};seat(250);folk(4,270,1010,2.2,{pose:'sit',shut:1,smile:.2,lean:-.06});if(q<=0)for(let i=0;i<3;i++){const z=frac(t*.5+i/3);g.save();fade(sin(z*PI));text(400+80*z,560-160*z,'z',38+34*z,{c:'#7a3a98',qa:false});g.restore()}seat(960);
    folk(0,980,1010,2.35,{pose:'sit',look:[.1,q>0?-.3:.9],mood:.9,open:q>0?.6:.15,lh:[-6+16*sin(t*9),-14+8*cos(t*7)],rh:[60-14*sin(t*8),-16+8*sin(t*11)],smile:-.3});
    const X=980+2.35*(-6+16*sin(t*9)),Y=1010+2.35*(-92-14+8*cos(t*7)),U=980+2.35*(60-14*sin(t*8)),V=1010+2.35*(-92-16+8*sin(t*11));curve(720,960,800,1000,X,Y,'#ffc23c',34);at(X,Y,.3);box(-44,-32,92,64,'#e6ebfa',10);box(-20,-15,48,30,'#7d86b0',5);done();curve(1290,960,1230,1010,U,V,'#ffc23c',34);at(U,V,-.3);box(-56,-20,84,40,'#e6ebfa',8);done();
    box(1500,330,520,760,'#d9446a',60);box(1500,330,80,760,'#a82f58',40);box(1600,560,300,240,'#b8395f',20);folk(3,1990,1160,2.1,{pose:'sit',dir:-1,mood:q>0?1:0,open:q>0?.8:0});done()}},

'khi-quyen'(s){const f=s.at('Trăm'),e=s.at('sáu giây')+.4,u=clamp((s.t-.1)/(s.d-.7)),h=100*(1-u),H0=2.094,dr=[cos(H0),sin(H0)];const[a,b]=shake(5+16*u);
  const mau=h>60?mix('#1a1258','#120a3a',(h-60)/40):h>25?mix('#2f5fe0','#1a1258',(h-25)/35):mix('#5fd8f0','#2f5fe0',h/25),duoi=h>60?mix('#3f3fc0','#2a1a80',(h-60)/40):h>25?mix('#5fc8f5','#3f3fc0',(h-25)/35):mix('#c8fff0','#5fc8f5',h/25);
  g.save();g.translate(a,b);bg(duoi,mau);stars({n:90,a:clamp((h-35)/40),dx:s.t*260,dy:-s.t*440});
  for(let i=0;i<20;i++){const z=.5+.9*rand(i),q=frac(rand(i*3)+s.t*(.5+.35*z)),x=lerp(-300,1500,rand(i+5))+q*900,y=lerp(1300,-300,q);g.save();fade(clamp((70-h)/40)*.95);cloud(x,y,z*1.1,h<25?'#ffffff':'#b8d8ff');g.restore()}
  speedLines({n:36,c:'#ffffff',a:.35,sp:3.4,ang:H0,len:460});
  const X=1090,Y=400,R=235,k=s.on('Không khí',.9,.3)*.75+.25*smooth(s.t);glow(X,Y,R*3.2,'#ff8a3d',.55*k);epKhi(X,Y,R,H0,k);duoiLua(X,Y,R*1.12,H0,1150,{a:k});thienThach(X,Y,R,{rot:s.t*.9,hot:k,huong:H0,ang:H0-1});
  // các cục khí chạy không kịp
  const kk=s.on('Không khí phía trước',.4,.2);if(kk>0)for(let i=0;i<11;i++){const q=frac(rand(i*2.3)+s.t*(.42+.2*rand(i))),d=lerp(980,R*1.12,q),w=(rand(i+6)-.5)*lerp(1050,430,q),px=X+dr[0]*d-dr[1]*w,py=Y+dr[1]*d+dr[0]*w,bp=smooth((q-.84)/.12);g.save();fade(kk*(1-smooth((q-.94)/.06))*smooth(q*8));khiCon(px+4*sin(s.t*30+i),py,46+26*rand(i+2),{so:1,bep:bp,h:H0,c:mix('#d8f7ff','#fff09a',bp)});g.restore()}
  tag(330,170,`Cao ${vn(max(0,h))} km`,{p:smooth(s.t/.4),size:78,b:'#1b1258',r:0});if(s.on('sáu giây')>0)tag(330,310,'≈ 6 giây',{p:s.on('sáu giây',.4),size:62,b:'#f2245f'});g.restore()},

'cham-bien'(s){const f=s.at('đáy đã đụng'),u=pow(clamp((s.t+.5)/(f+.55)),1.7),k=s.hit('đáy đã đụng'),R=372,sy=880,X=860+(1-u)*420,Y=sy-R+22-(1-u)*760,z=lerp(1.0,1,s.p);const[a,b]=shake(k>0&&k<.5?16:3);
  camera(960-a,540-b,z);bg('#d7fff0','#6fe3e6','#2f9fe0','#3f5fd0');glow(X,Y,900,'#ffd98a',.55);for(let i=0;i<8;i++){const y=lerp(730,250,rand(i*4)),x=frac(rand(i)+s.t*.004)*2300-200;cloud(x,y,.4+.5*rand(i+2),i%2?'#ffffff':'#e6fbff')}
  g.save();fade(s.on('đỉnh của nó',.6,.2));// Ê-vơ-rét dựng cạnh để so
  const m=lerp(700,0,s.on('đỉnh của nó',.7,.2,outCubic)),ex=1560,top=sy-R*2*.885;g.translate(0,m);const ne=[[1230,sy+20,1],[1330,sy-190],[1400,sy-300],[1470,sy-520],[ex,top,1],[1640,sy-500],[1700,sy-380],[1790,sy-230],[1900,sy+20,1]];khoi(ne,'#6a62c8');trong(ne,()=>{poly([[ex,top-10],[1680,sy-420],[1640,sy-200],[1760,sy+40],[1950,sy+40],[1950,top]],'#4a3f9f');poly([[ex,top-20],[1400,sy-330],[1450,sy-340],[1480,sy-440],[1510,sy-360],[1550,sy-470],[1590,sy-380],[1620,sy-450],[1660,sy-370],[1720,sy-380]],'#ffffff');poly([[ex,top-20],[1590,sy-380],[1620,sy-450],[1660,sy-370],[1720,sy-380]],'#c9d2f5')});box(ex-3,top-64,6,66,'#fff3d4');poly([[ex,top-64],[ex+54+5*sin(s.t*8),top-48],[ex,top-32]],'#f2245f');g.restore();
  epKhi(X,Y,R*.93,2.094,.9);duoiLua(X,Y,R*.97,2.094,1500);thienThach(X,Y,R,{rot:s.t*.1,hot:.9,huong:2.094,ang:-2.4,seed:4});
  song(sy,H+60,'sang',{v:1});if(k>-.05){for(const d of[-1,1])khoi([[X+d*40,sy+10],[X+d*(150+120*min(k,1)),sy-90*min(k*3,1)],[X+d*(270+150*min(k,1)),sy-150*min(k*3,1),1],[X+d*(330+130*min(k,1)),sy-40],[X+d*420,sy+12]],'#ffffff');glow(X,sy,430,'#fff3b0',.9);for(let i=0;i<18;i++){const q=frac(k*1.2+i/18),d=(i%2?1:-1);dot(X+d*(120+330*q+40*rand(i)),sy-240*q*(1-q)*3.2*rand(i+3),12*(1-q)+3,'#ffffff')}for(let i=0;i<4;i++){const q=frac(k*.8+i/4);g.save();fade(1-q);g.beginPath();g.ellipse(X,sy+20,260+760*q,18+50*q,0,0,TAU);pen('#ffffff',9*(1-q)+1);g.restore()}}
  const noi=(x,y,w,ve)=>{g.save();g.beginPath();g.rect(-200,-200,W+400,y+200);g.clip();ve();g.restore();for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y+i*9,w*(1+.22*i+.05*sin(s.t*3+i)),13+i*7,0,0,TAU);pen(i?'#8df0ea':'#ffffff',6-i*2)}};
  noi(290,sy+92,170,()=>thanLanBien(330,sy+16+8*sin(s.t*2),.92,{open:k>-.6?.8:.1,look:[.6,-.9]}));noi(700,1032,84,()=>{at(690,1000+6*sin(s.t*2+1),.1,1);dongHo(0,0,74,{hand:0,icon:0,lit:0,song:1,nhin:[-.7,-.8]});done()});
  const r1=s.on('đỉnh của nó',.5,-.1);tag(430,130,'Đá: 10 km',{p:r1,size:58,b:'#4a2a8a',r:0});tag(1560,min(1000,sy+70),'Everest: 8,8 km',{p:s.on('Ê vơ rét',.4,.3),size:52,b:'#4a2a8a',r:0});if(r1>0){g.setLineDash([18,14]);line(X-120,Y-R*.98,lerp(X-120,1840,r1),Y-R*.98,'#ffffff',6);g.setLineDash([])}done()},

'tich'(s){const a=s.at('Tích'),b=s.at('một nấc')+.45,k=s.t-b;if(k<.05){const R=1500,q=elastic((s.t-a-.1)/.5),ki=lerp(.02,.34,q),c=giuaDH(.35,R);camera(c[0]*.86+960,c[1]*.86+540,lerp(1.05,1.35,smooth(s.t/b)),0);bg('#2a1055','#7a2f8f');dongHo(960,540,R,{k:ki,lit:1,icon:0});for(let i=0;i<14;i++){const th=lerp(gocDH(0),gocDH(1),i/13),r=bkDH(th,R)*.985;line(960+cos(th)*r,540+sin(th)*r,960+cos(th)*r*.86,540+sin(th)*r*.86,'#5c2a1e',i%4?7:13)}done();vignette(.45);if(k>-.12){dim(.9*clamp((k+.12)/.14),'#ffffff');for(let i=0;i<5;i++)ring(960,540,120+i*190+500*(k+.12),'#ffd34d',26)}}
  else{const u=clamp(k/2.4);bg('#0d0730','#1d0f52','#3a1a7a');stars({a:clamp(k/1.2)});const[x,y]=shake(12*exp(-k));camera(960-x,540-y,lerp(1.25,1,outCubic(u)));diaCau(960,1150,900,{xoay:-6,ve(){dot(8,29,2+9*outCubic(u),'#ff5a2a')}});const X=1030,Y=1150-900+20+640*.62;const px=960+8*9,py=1150+29*9;
    // quả cầu lửa nhìn từ quỹ đạo
    const r=640*outCubic(u);for(let i=0;i<22;i++){const A=-PI+i/21*PI,l=r*(1.15+.55*rand(i+2));poly([[1030+cos(A-.03)*r*.4,640+sin(A-.03)*r*.4],[1030+cos(A)*l,640+sin(A)*l],[1030+cos(A+.03)*r*.4,640+sin(A+.03)*r*.4]],i%2?'#ffb02e':'#ff5a3d')}
    for(const[q,c]of[[1,'#c7268f'],[.86,'#ff4a4a'],[.7,'#ff9a2a'],[.52,'#ffe26a'],[.34,'#ffffff']])blob(1030,650,r*q,c,{n:16,amp:.045,seed:q*9,sp:1.2,sy:.84});for(let i=0;i<3;i++){g.save();fade((1-u)*.8);g.beginPath();g.ellipse(1030,680,r*(1.3+i*.4),r*(.4+i*.12),0,0,TAU);pen('#fff3b0',16*(1-u)+2);g.restore()}
    for(let i=0;i<40;i++){const A=-PI*rand(i),d=r*(1+.9*rand(i+8))*clamp(k*1.2);dot(1030+cos(A)*d,650+sin(A)*d,4+9*rand(i+3),i%2?'#ffd34d':'#ff7a3d')}done();dim(.9*(1-smooth(k/.75)),'#ffffff')}}
});

// ==== src/30-phut.js
KZ.enter({'nui-long':{type:'wipe',dir:'up',len:.4},'chua-biet':{type:'wipe',dir:'left',len:.6},'song-nguoc':{type:'push',dir:'left',len:.5},'ca-tam':{type:'push',dir:'up',len:.6},tanis:{type:'iris',x:1130,y:520,len:.8},'vong-xuong':{type:'zoom',x:1300,y:560,len:.8}});
const cauLua=(x,y,r,k)=>{glow(x,y,r*1.8,'#ff7a3d',.7*k);for(const[q,c]of[[1,'#d92f7a'],[.82,'#ff5a3d'],[.62,'#ff9a2a'],[.42,'#ffe26a'],[.24,'#ffffff']])blob(x,y,r*q*k,c,{n:14,amp:.06,seed:q*7,sp:.9})};
function manVang(x,y,h,ng,o={}){const {t=T,c='#ffb04a',a=1}=o;g.save();fade(a);for(const d of[-1,1]){const p=[[x+d*30,y+30],[x+d*(60+ng*.15),y-h*.5],[x+d*(60+ng*.6),y-h,1],[x+d*(120+ng),y-h*1.08,1],[x+d*(150+ng*.66),y-h*.5],[x+d*150,y+30]];khoi(p,dark(c,.28));khoi(p.map(([u,v,k],i)=>[u+(i>2?-d*46:0),v+8,k]),c);for(let i=0;i<34;i++){const q=frac(rand(i+d)+t*.5),z=rand(i*3+d),X=x+d*(70+ng*(.15+.95*z)*q+60*z),Y=y-h*1.25*q*(1.1-.5*z);rock(X,Y,8+26*rand(i+6)*(1-q*.4),{c:i%3?'#c9563f':'#7a3488',seed:i,rot:t*3+i})}}g.restore()}
// hố va chạm nhìn chếch từ trên: vành ngoài bậc thang, rãnh, vành núi giữa, hồ đá chảy
function vanhNui(s,t){const X=960,Y=600,e=(r,c,dy=0)=>oval(X,Y+dy,r,r*.44,c);bg('#7a2f1f','#c0522f','#ff9a4a','#ffd98a');for(let i=0;i<9;i++)dot(i*250-60+30*sin(t*.5+i),70+30*rand(i),170,'#8a3a4a');for(let i=0;i<9;i++)dot(i*250-60+30*sin(t*.5+i),40+30*rand(i),150,'#5f2848');
  e(1500,'#1f8fb8');for(let i=0;i<4;i++){const q=frac(t*.3+i/4);g.save();fade(1-q);g.beginPath();g.ellipse(X,Y,1010+520*q,(1010+520*q)*.44,0,0,TAU);pen('#c8fbff',12);g.restore()}
  const u=outBack(t/.7);e(1000,'#ffd98a',-14);e(1000,'#a04a3a',14);e(950,'#c9684a');e(890,'#8a3a4a');e(850,'#b0503f',10);e(780,'#6d2a48');e(740,'#8f3a4e',12);e(660,'#4a1c40');for(let i=0;i<50;i++){const a=rand(i)*TAU,r=lerp(690,960,rand(i+4));at(X+cos(a)*r,Y+sin(a)*r*.44,a*.4);box(-30,-4,60,8,'#ffffff1c',4);done()}
  // hồ đá chảy
  e(430,'#ff4a2a',-6);e(390,'#ff8a2a',-2);e(320,'#ffc93d');e(210,'#fff0a0');for(let i=0;i<16;i++){const a=rand(i)*TAU,r=330*sqrt(rand(i+3)),q=frac(t*.7+rand(i+9));g.save();fade(1-q);ring(X+cos(a)*r,Y+sin(a)*r*.44,6+34*q,'#fff6c8',5);g.restore()}
  // vành núi mọc lần lượt quanh hồ
  const N=26,M=Array.from({length:N},(_,i)=>i/N*TAU).sort((a,b)=>sin(a)-sin(b));for(const a of M){const k=outBack((t-.1-abs(a-PI)*.12)/.45);if(k<=0)continue;const x=X+cos(a)*500,y=Y+sin(a)*220+30,h=(120+70*rand(a*9))*k*(.8+.25*sin(a)),w=88;poly([[x-w,y],[x-w*.3,y-h*.72],[x,y-h],[x+w*.42,y-h*.6],[x+w,y]],'#c9785a');poly([[x,y-h],[x+w*.42,y-h*.6],[x+w,y],[x+w*.1,y],[x+w*.2,y-h*.5]],'#7a3048');poly([[x-w*.3,y-h*.72],[x,y-h],[x+w*.2,y-h*.8],[x,y-h*.62]],'#ffd98a');oval(x,y+3,w,15,'#7a304888')}
  for(let i=0;i<5;i++){const x=X-280+i*140,y=Y-10+30*(i%2);smoke(x,y,{n:7,h:300,w:30,c:i%2?'#8a4a5a':'#b0604f',t:t+i,sp:.3,lean:60})}for(let i=0;i<26;i++){const q=frac(rand(i)+t*.7);dot(X+(rand(i+3)-.5)*900,Y-420*q+60,5+6*rand(i),'#ffd34d')}vignette(.3)}
KZ.film({
'ho-sau'(s){vaoNgan(s,1,['#6a1f5e','#c23a5a'],()=>{const a=s.at('Vỏ Trái Đất')-.1,u=outCubic((s.t-a)/1.9),t3=s.at('Đá rắn')-.1,y0=370,[x,y]=shake(s.t<a+2.2?18*(1-u*.8):5);camera(960-x,540-y,1);
    bg('#ffb25c','#ff6f6a','#b03a8a','#4a2070');clouds(5,{c:'#ffb0a0',y0:60,y1:200,s:.8});rays(960,330,{c:'#fff3b0',a:.18*u,n:20,sp:.02});cauLua(960,y0-20+90*u,430,.35+.65*u);
    manVang(960,y0-30,520*u,760*u,{a:u>0?1:0});matCat(y0,x=>loTam(x)*u,{khoet:u>0?900*u:0});
    // lớp đá chảy lót đáy hố
    g.beginPath();for(let i=0;i<=60;i++){const X=170+i*1580/60,Y=y0-loTam(X)*u+4;i?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#ff4a2a',46*u+.1);g.beginPath();for(let i=0;i<=60;i++){const X=170+i*1580/60,Y=y0-loTam(X)*u-4;i?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#ffd34d',20*u+.1);
    for(let i=0;i<20;i++){const q=frac(rand(i)+s.t*.7);dot(960+(rand(i+4)-.5)*900*(1-q*.2),y0+430*u-520*q*u,16*(1-q)+4,i%2?'#ffd34d':'#ff7a3d')}
    const p=s.on('ba mươi ki lô mét',.6,.3);if(p>0){const k=outCubic(p),B=y0+560*u;line(1010,y0,1010,lerp(y0,B-20,k),'#ffffff',7);line(980,y0,1040,y0,'#ffffff',7);line(980,lerp(y0,B-20,k),1040,lerp(y0,B-20,k),'#ffffff',7);tag(1190,650,'sâu 30 km',{p,size:66,b:'#4a2070',r:0})}
    // ô tròn: xe tải qua vũng nước
    const w=outBack((s.t-t3)/.5);if(w>0){at(380,760,0,w);dot(0,0,282,'#ffffff');g.save();g.beginPath();g.arc(0,0,266,0,TAU);g.clip();box(-300,-300,600,430,'#7fd8f0');box(-300,-20,600,60,'#4fae7a');for(let i=0;i<5;i++)box(-280+i*130,-150-60*rand(i),84,200,i%2?'#f2b36b':'#e88a6a',4);box(-300,40,600,300,'#4a4f78');giat(5,-260,150,520,30,'#7f86b0',{w:80,h:9});const q=(s.t-t3-.35)/2.2,X=lerp(-640,360,clamp(q)),b2=3*sin(s.t*30);at(X,60+b2);box(-190,-190,240,150,'#ff9d42',10);box(-190,-190,240,34,'#ffc56e',10);box(56,-140,110,110,'#f2245f',16);box(96,-122,56,46,'#bff3ff',8);box(-196,-44,366,26,'#2a1f4a',6);for(const e of[-130,-40,110]){dot(e,-10,34,'#1b1236');dot(e,-10,15,'#a8b0d8')}done();const vg=X+40;if(q>.18&&q<1.2){for(const d of[-1,1]){const h=150*clamp((q-.18)*4)*(1-clamp((q-.8)*2));khoi([[vg-40+d*40,90],[vg+d*110,60-h*.6],[vg+d*190,50-h,1],[vg+d*200,74-h*.3],[vg+d*150,100]],'#d9b98a');for(let i=0;i<8;i++)dot(vg+d*(90+150*frac(rand(i)+s.t*2)),60-h*rand(i+3)*1.4,9,'#e8cfa0')}}oval(20,100,230,20,'#c9a06a');g.restore();done()}
    vignette(.25,'#2a0f3a');done()},1.4)},

'nui-long'(s){const a=s.at('bật ngược')-.2,b=s.at('Đá cứng')+.5,c=s.at('đã đổ')-.25,d=s.at('vành tròn')+.2,u=inOut((s.t-a)/(b-a+.3)),w=s.t>b&&s.t<c?.05*sin((s.t-b)*11)*exp(-(s.t-b)*1.2):0,v=inOut((s.t-c)/(d-c)),y0=470,ho=x=>lerp(lerp(loTam(x),nuiTam(x+w*400)*(1+w),u),vanhTam(x),v),[p,q]=shake(9+14*bump(s.t,c,c+.4,d,d+1));
  camera(960-p,540-q,lerp(1.16,1,smooth(s.t/b)));bg('#ff9a5c','#d9446a','#7a2a80','#2f1658');for(let i=0;i<34;i++){const z=frac(rand(i)+s.t*(.35+.3*rand(i+2)));const X=rand(i+9)*W;line(X,z*600-80,X+16,z*600-150,i%2?'#ffd34d':'#ff7a4a',5+5*rand(i))}
  for(let i=0;i<13;i++){const X=i*170-60+20*sin(s.t*.6+i),r=130+70*rand(i);dot(X,-10+30*rand(i+4),r+24,'#8a2a6a');}for(let i=0;i<13;i++){const X=i*170-60+20*sin(s.t*.6+i),r=130+70*rand(i);dot(X,-34+30*rand(i+4),r,'#5a2468')}glow(960,500,620,'#ffb04a',.5);matCat(y0,ho,{bien:0});
  // dung nham trong hố
  g.beginPath();const M=(k,e)=>{for(let i=0;i<=80;i++){const X=170+i*1580/80,Y=y0-ho(X)+e;i?g.lineTo(X,Y):g.moveTo(X,Y)}};M(0,6);pen('#ff4a2a',44);g.beginPath();M(0,-4);pen('#ffc93d',17);
  // mặt "núi": hai mắt bối rối khi lắc lư
  const ez=bump(s.t,b-.15,b+.15,c+.35,c+.7);if(ez>0){const Y=y0-ho(960)+120;g.save();fade(ez);at(960+w*500,Y,w*3);eyes(0,0,27,{gap:3,mood:s.t>c-.3?1:.2,look:[5*w,-.3],bc:'#2f1658'});mouth(0,54,54,{open:s.t>c-.3?.8:.1,c:'#2f1658'});done();g.restore()}
  if(v>0&&v<1)for(let i=0;i<26;i++){const D=i%2?1:-1;rock(960+D*(60+(180+620*rand(i+8))*v),y0-340*sin(v*PI)*rand(i+2)-30,14+24*rand(i+4),{c:i%3?'#7a3488':'#ff9a5c',seed:i,rot:s.t*5+i})}
  done();const V=smooth((s.t-d+.35)/.4);if(V>0){g.save();g.beginPath();g.ellipse(960,560,1250*V,760*V,0,0,TAU);g.clip();vanhNui(s,s.t-d+.35);g.restore();if(V<1){g.beginPath();g.ellipse(960,560,1250*V,760*V,0,0,TAU);pen('#ffe26a',18)}}tag(960,150,'chỉ vài phút',{p:s.on('vài phút',.45,.2),size:80,b:'#f2245f'})},

'tuong-nuoc'(s){const u=lerp(.34,1,inOut((s.t+.2)/(s.at('bức tường nước')+.3))),n=s.on('bốn cây rưỡi',.5,.25),b=s.at('Tòa nhà')-.2,z=1;const H1=lerp(120,800,u),y0=940,[p,q]=shake(5);const Z=1-inOut(s.t/2.2),Q=bump(s.t,b,b+.9,s.d-1.3,s.d-.5);camera(lerp(960,1230,Z)-p-430*Q,lerp(540,720,Z)-q+190*Q,1+.42*Z+.8*Q);
  bg('#ffe3b0','#ff9f8a','#c0508f','#3f2a80');glow(1700,860,900,'#ff7a3d',.7);clouds(9,{c:'#ffd0c0',y0:330,y1:640,s:.8,seed:9});for(let i=0;i<24;i++){const z=frac(rand(i)+s.t*.3),X=lerp(900,2000,rand(i+3));line(X-z*500,z*700-60,X-z*500+46,z*700-130,'#ffd34d',5)}
  // tường nước cuộn sang trái
  const x0=lerp(1500,820,u),ng=14*sin(s.t*1.8),S=[[W+260,y0+40],[x0-260,y0+40],[x0-40,y0-H1*.1],[x0+110,y0-H1*.42],[x0+70,y0-H1*.74],[x0-90+ng,y0-H1*.93],[x0-250+ng,y0-H1*.84],[x0-300+ng,y0-H1*.68,1],[x0-210+ng,y0-H1*.78],[x0-120+ng,y0-H1*1.03],[x0+130,y0-H1*1.1],[x0+480,y0-H1*1.02],[W+260,y0-H1*.8]];
  khoi(S.map(([a,e,k])=>[a+40,e-20,k]),'#0f3f8f');khoi(S,'#1c6fd0');trong(S,()=>{for(let i=0;i<19;i++){const e=i*62;g.beginPath();g.moveTo(x0-240+e*1.25,y0+60);g.bezierCurveTo(x0+90+e,y0-H1*.1,x0+190+e,y0-H1*.6,x0+40+e,y0-H1*(1.02));pen(i%2?'#3fa0f0':'#2a86e0',28)}khoi([[x0-300,y0+60],[x0-60,y0-H1*.05],[x0+90,y0-H1*.4],[x0+60,y0-H1*.72],[x0-90,y0-H1*.9],[x0+90,y0-H1*.72],[x0+140,y0-H1*.4],[x0,y0]],'#8fe3ff');
     at(x0+420,y0-H1*.5,-.7+.1*sin(s.t*2));thanLanBien(0,0,.6,{open:.7,look:[-.2,.8]});done();for(let i=0;i<5;i++)fish(x0+240+i*130,y0-H1*(.2+.62*rand(i)),.62,{dir:-1,seed:i,c:['#ff8a3d','#ffd34d','#f2557c'][i%3]});at(x0+640,y0-H1*.3,s.t);dongHo(0,0,58,{hand:0,icon:0,lit:0,song:1});done()});
  for(let i=0;i<15;i++){const k=i/14,P=quad([x0-300+ng,y0-H1*.67],[x0-190+ng,y0-H1*1.12],[x0+480,y0-H1*1.03],k);dot(P[0],P[1],24+18*rand(i)+4*sin(s.t*5+i),i%3?'#ffffff':'#d9f3ff')}for(let i=0;i<16;i++){const z=frac(rand(i)+s.t*.6);dot(x0-310+ng-70*z*rand(i+2),y0-H1*.68+190*z,11*(1-z)+3,'#ffffff')}
  song(y0-6,H+400,'lam',{v:-2});for(let i=0;i<4;i++){const e=s.t*.9-i*.12;thanBay(lerp(1250,-300,e/4.6)+i*150-900*smooth((e-3)/1.5)-i*i*20,330+70*(i%3)+20*sin(s.t*2+i),.5+.1*(i%2),{dir:-1,v:1.7,c:'#5c2a78'})}
  for(let i=0;i<7;i++){const q=frac(s.t*.55+i/7),X=lerp(1900,500,q);at(X,y0+20-150*sin(q*PI),q*7+i);i%2?poly([[-26,-16],[20,-24],[30,12],[-14,24]],'#7a5a86'):thon(-60,0,11,60,-5,8,'#7a4a3a');done()}
  // tòa nhà 830 m cùng tỉ lệ (800 px = 4,5 km)
  const v=outBack((s.t-b)/.5);if(v>0){const h=147*v;at(300,y0+4);for(const[w,hh]of[[58,.3],[46,.48],[34,.66],[22,.82],[10,.94],[4,1]])box(-w/2,-h*hh,w,h*hh,'#fff3d4',2);for(const[w,hh]of[[58,.3],[46,.48],[34,.66],[22,.82]])box(w*.1,-h*hh,w*.4,h*hh,'#d9a8c0',2);done();}
  if(n>0){const X=470,k=outCubic(n);g.save();line(X,y0,X,lerp(y0,y0-H1*1.0,k),'#ffffff',8);line(X-26,y0,X+26,y0,'#ffffff',8);line(X-26,lerp(y0,y0-H1,k),X+26,lerp(y0,y0-H1,k),'#ffffff',8);g.restore();}done();if(n>0&&Q<.98){g.save();fade(1-Q);tag(250,220,'4,5 km',{p:n,size:92,b:'#f2245f'});g.restore()}tag(620,990,'Burj Khalifa: 0,83 km',{p:clamp((s.t-b-.3)/.4),size:60,b:'#3f2a80',r:0})},

'chua-biet'(s){const c=s.at('Trái Đất cong')-.35,z=inOut((s.t-c)/1.0),b=s.at('thất bại'),k=s.t;
  if(z<1){const gai=k<b?1:0,ph=k*7.5,fz=smooth((k-b)/.4);g.save();const zz=lerp(1.42+.06*s.p,.36,z);camera(lerp(985,1120,z),lerp(430,900,z),zz,-.12*z);rungXa('sang',{y:560,dx:300,mt:[420,230,84]});datCan('sang',800,{seed:12});daReu(1610,900,1.7,'#c0607f','#2fc08a');
     trex(700,985,1.3,{tay:[lerp(300+20*sin(ph),280,fz),lerp(-452+30*cos(ph),-300,fz)],mood:lerp(.45,-.35,fz),dau:lerp(-.34+.04*sin(ph),-.02,fz),look:[lerp(.2,.7,fz),lerp(.9,.1,fz)],lid:.5*fz,co:-.9*(1-fz),open:lerp(.18,0,fz)});
     if(fz>.2&&fz<1.0001&&k<c){const q=(k-b-.2)/1.1;curve(1130,470,1170+20*q,500,1210+40*q,496,alpha('#ffffff',1-q),9)}chimDat(1610,768,1.5,{dir:-1,look:[.6,-.1],mo:.1*sin(k*2)});khungLa('sang',1);done();g.restore()}
  if(z>0){const q=clamp((z-.25)/.75);g.save();fade(smooth((z-.3)/.45));const S=lerp(2.4,1,outCubic(z));camera(lerp(700,960,z),lerp(350,540,z),S);space({c:['#1a1258','#3a1f80','#8a3a9a'],neb:['#7a2fb0','#ff6a6a']});stars({n:80});
     const R=520,cx=900,cy=860,A=-PI/2-.42,B=A+1.25;glow(cx+cos(B)*R,cy+sin(B)*R,520,'#ff7a3d',.8);const bx=cx+cos(B)*(R+20),by=cy+sin(B)*(R+20);at(bx,by,B+PI/2);for(const[w,h,c]of[[190,330,'#c7268f'],[150,280,'#ff4a4a'],[110,224,'#ff9a2a'],[66,160,'#ffe26a']])khoi([[-w*.35,30],[-w*.3,-h*.5],[-w,-h*.72],[-w*.7,-h],[0,-h*1.14+8*sin(s.t*4)],[w*.7,-h],[w,-h*.72],[w*.3,-h*.5],[w*.35,30]],c);done();
     diaCau(cx,cy,R,{xoay:8,atmo:'#7fe3ff'});for(let i=0;i<9;i++){const a=A-.42+i*.105;at(cx+cos(a)*(R-6),cy+sin(a)*(R-6),a+PI/2,.24);i%2?cayCo(0,0,1,'#1f9f97','#8b3f66',{l:30}):cayMoc(0,0,1,'#2fc08a','#8b3f66');done()}
     at(cx+cos(A)*(R-4),cy+sin(A)*(R-4),A+PI/2,.42);trex(0,0,1,{bong:0,look:[.8,.0],mood:.2,open:.12*(1+sin(s.t*3))});done();
     // tầm nhìn: đường thẳng tiếp tuyến, vụ nổ nằm dưới
     const e=[cx+cos(A)*(R+250)+90,cy+sin(A)*(R+250)-6],p=s.on('chưa thấy gì',.6,.5);if(p>0){g.setLineDash([22,16]);line(e[0]+70,e[1],lerp(e[0]+70,1880,outCubic(p)),e[1]+ .0+ 60*outCubic(p),'#fff3b0',8);g.setLineDash([])}
     tag(1560,900,'3.000 km',{p:smooth((z-.7)/.3),size:62,b:'#f2245f'});done();g.restore()}},

'phut-sau'(s){const a=s.at('Khoai nghe'),u=s.t,t2=s.at('Sóng địa chấn')-.2,z=inOut((s.t-t2-1.5)/1.1),n=s.t-a;
  if(z<1){ // trong lòng Trái Đất
    g.save();const Z=lerp(1,2.6,z);camera(lerp(960,470,z),lerp(540,250,z),Z);bg('#2a1055','#4a1a6a');stars({n:70,a:.6});const cx=960,cy=1180,R=1010;glow(cx,cy,R*1.12,'#7fd0ff',.5);for(const[q,c]of[[1,'#3fae7a'],[.985,'#8a3f8a'],[.95,'#c23f6a'],[.78,'#e85a4a'],[.6,'#ff8a3d'],[.42,'#ffb93d'],[.22,'#fff0a0']])dot(cx,cy,R*q,c);for(let i=0;i<60;i++){const A=-PI*rand(i),q=R*(.3+.62*rand(i+4));at(cx+cos(A)*q,cy+sin(A)*q,A+PI/2);box(-40,0,60+50*rand(i+2),9,'#ffffff1e',5);done()}
    const B=-.86,sx=cx+cos(B)*R,sy=cy+sin(B)*R;glow(sx,sy,240,'#fff3b0',1);burst(sx,sy,frac(s.t*.7),{r:210,dur:1});g.save();g.beginPath();g.arc(cx,cy,R,0,TAU);g.clip();for(let i=0;i<7;i++){const q=(s.t-.1)*330-i*92;if(q>0)ring(sx,sy,q,i%2?'#ffffff':'#ffe26a',i%2?10:17)}g.restore();
    const A2=-2.12,kx=cx+cos(A2)*R,ky=cy+sin(A2)*R;at(kx,ky,A2+PI/2,.5);for(let i=0;i<5;i++)cayMoc(-240+i*120,6,.6,'#2fc08a','#8b3f66');trex(10,0,.62,{bong:0});done();tag(960,960,'phút thứ 6',{p:smooth(s.t/.5)*(1-smooth(z*8)),size:72,b:'#f2245f'});done();g.restore()}
  if(z>0){g.save();fade(smooth((z-.35)/.5));const r=clamp(n+1.2)*(1+2*smooth(n/.8)),[p,q]=shake(5*r);camera(960-p,lerp(700,540,z)-q,lerp(.8,1.06,z));bg('#3a1650','#7a2f5e','#a8405f');
    g.fillStyle='#8fe6d0';g.fillRect(-100,-100,W+200,240);for(let i=0;i<9;i++)duongXi(i*240,150,.9,{seed:i});box(-100,130,W+200,60,PAL.sang.co);box(-100,170,W+200,40,PAL.sang.dat);giat(60,-40,230,W+80,840,'#5a2352',{w:80,h:9});for(let i=0;i<20;i++){const x=rand(i+3)*W,y=250+760*rand(i*2);rock(x,y,16+30*rand(i+7),{c:i%2?'#c9607a':'#6a3a78',seed:i})}for(let i=0;i<7;i++){const x=80+i*300;curve(x,190,x+60*sin(i),300,x+40*cos(i*2),420,'#e8a07a',9);curve(x,240,x-50,300,x-70,350,'#e8a07a',6)}
    // hang: đường hầm + buồng
    const hg=[[1380,150],[1330,300],[1390,420],[1350,560],[1240,620],[1210,560],[1220,430],[1190,300],[1250,150]];g.beginPath();g.moveTo(1330,140);g.bezierCurveTo(1260,320,1420,420,1180,600);pen('#c9507a',150);g.beginPath();g.moveTo(1330,140);g.bezierCurveTo(1260,320,1420,420,1180,600);pen('#2a0f3a',116);khoi([[420,700],[520,470],[800,390],[1100,430],[1260,600],[1240,820],[960,920],[620,900]],'#c9507a');khoi([[446,706],[540,492],[804,412],[1090,450],[1236,606],[1216,808],[956,898],[630,878]],'#2a0f3a');khoi([[470,760],[640,800],[960,820],[1210,770],[1200,812],[956,896],[630,876],[500,810]],'#e0b05a');tia(26,(i,z)=>curve(520+i*26,850-20*z,540+i*26,820,560+i*26,846-20*z,i%2?'#ffd98a':'#b8803a',6));
    const th=n>-.35,g1=outBack((n-.75)/.4)*(1-smooth((n-2.35)/.25)),ch=clamp((n-2.2)/1.1);
    // con giun hàng xóm chui ra khỏi vách, hai đứa nhìn nhau
    if(g1>0){at(560,560,1.05);g.save();g.beginPath();g.rect(-90,-320,200,322);g.clip();giun(0,60+190*(1-g1),1.05,{look:[.8,.1],mood:1,open:.5});g.restore();oval(0,2,50,16,'#c9507a');done();for(let i=0;i<6;i++){const q=clamp((n-.75)*1.6-i*.05);if(q>0&&q<1)dot(570+90*q*(.5+rand(i)),560+200*q*q-60*q,9*(1-q)+3,'#c9507a')}}
    const x9=840+95*smooth((n-.8)/.25),kx=ch<=0?x9:lerp(x9,1230,smooth(ch/.55)),ky=ch<=0?846-40*abs(sin(n*16))*bump(n,.9,1,1.5,1.7):lerp(846,ch<.55?800:190,smooth((ch-.5)/.5));khoai(kx,ky,1.75*lerp(1,.62,smooth(ch*2)),{dir:n>.9&&ch<=0?-1:1,run:ch>0?s.t*3:null,rot:ch>.5?-.9:0,shut:th?undefined:1,look:th?(n>.9?[.7,-.2]:[.6+.3*sin(s.t*9),-.7]):[0,0],tai:smooth((n+.5)/.3)*(1+.2*sin(s.t*40)),mood:th?1:0,rung:th?.8:0,open:n>.2?.4+.3*g1:0,bong:0});if(!th)for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade(sin(q*PI));text(980+90*q+i*10,600-170*q,'z',40+40*q,{c:'#ffe26a',qa:false});g.restore()}
    // rễ và đá rơi khi đất rung mạnh dần
    for(let i=0;i<9;i++){const q=(n-.4-i*.22)*1.7;if(q>0&&q<1.2){const Y=lerp(430,840-20*rand(i),min(1,q*q));rock(560+rand(i+3)*560,Y,16+22*rand(i),{c:i%2?'#c9607a':'#8a4a86',seed:i,rot:q*4})}}
    // sóng rung quét qua + sỏi rơi
    for(let i=0;i<6;i++){const q=frac(s.t*.55+i/6);g.save();fade(.5*(1-q)*clamp(r));ring(1500,1500,300+1500*q,'#ffe26a',10);g.restore()}for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.8);dot(560+rand(i+3)*620,440+380*q*q,5+8*rand(i),i%2?'#c9507a':'#e8a07a')}
    done();g.restore()}},

'rung-chuyen'(s){const a=s.at('đất rung')-.2,m=s.on('đất rung',.6,.2),n=s.on('độ mười',.45,.2),e=s.on('Trận mạnh nhất',.6,.1,outBack),[p,q]=shake(6+24*m);camera(960-p,540-q,1.05,.02*m*sin(s.t*9));rungXa('dat',{y:560,dx:140,mt:[1450,260,90]});
  for(let i=0;i<6;i++){const x=130+i*350,ng=m*.22*sin(s.t*7+i*1.4);at(x,780,ng);i%2?cayCo(0,0,1.15,PAL.dat.m,PAL.dat.tr,{t:s.t*4,sway:.1*m,l:50}):cayTung(0,0,.95,PAL.dat.m2,PAL.dat.tr);done()}
  for(let i=0;i<5;i++)thanBay(lerp(1500,200,s.p)+i*190,250-60*i+30*sin(i*2),.42+.08*i,{dir:-1,v:1.8,c:'#8a4a2a'});
  // mặt đất gợn như tấm thảm
  const y0=800,f=x=>y0+m*34*sin(x*.009-s.t*9)+8*sin(x*.013);const L=(d,c)=>{g.beginPath();g.moveTo(-100,H+100);for(let i=0;i<=70;i++){const x=-100+i*31;g.lineTo(x,f(x-d*2)+d)}g.lineTo(W+100,H+100);g.closePath();fill(c)};L(-16,PAL.dat.co2);L(0,PAL.dat.dat);L(120,mix(PAL.dat.dat,PAL.dat.dat2,.5));L(210,PAL.dat.dat2);for(let i=0;i<30;i++){const x=rand(i)*W,d=40+220*rand(i+4);box(x,f(x-d*2)+d,60,8,dark(PAL.dat.dat,.18),4)}
  // vết nứt
  const cr2=clamp((s.t-a-.4)/1.2);if(cr2>0){const P=[[980,f(980)+6],[1040,880],[990,930],[1080,985],[1040,1090]],k=P.length;g.beginPath();P.forEach(([x,y],i)=>i?i<=cr2*k&&g.lineTo(x,y):g.moveTo(x,y));pen('#2a0f3a',34*cr2);g.beginPath();P.forEach(([x,y],i)=>i?i<=cr2*k&&g.lineTo(x+8,y):g.moveTo(x+8,y));pen('#ff7a3d',9*cr2)}
  const lo=m*sin(s.t*6.5);trex(560,f(560)+118,1.12,{lean:.09*lo,dau:-.12*lo,mood:.9,look:[.2+.5*sin(s.t*5),.8],open:.35+.25*abs(lo),chan:m>.2?[[150+16*lo,0,0],[-120+16*lo,0,0]]:null,tay:[320+20*sin(s.t*16),-400+26*cos(s.t*13)],fan:.5*m});
  at(1420,f(1420)+80,.04*lo);baSung(0,0,.78,{dir:-1,mood:1,look:[.2,.6],open:.6});done();chimDat(800+20*lo,f(800)+176-60*abs(sin(s.t*8))*m,1.15,{canh:.5+.5*sin(s.t*30),mood:1,open:1});
  for(let i=0;i<14;i++){const z=frac(rand(i)+s.t*.6);at(rand(i+3)*W,-40+z*900,s.t*3+i);path('M0-20Q22-4 0 20Q-18 0 0-20',i%2?PAL.dat.hoa:PAL.dat.co2);done()}
  khungLa('dat',1,{kieu:1});done();
  if(e>0){g.save();g.translate(0,530+640*(1-e));box(-40,30,W+80,500,'#fff8e0');box(-40,530,W+80,16,'#5f3a2244');for(let i=0;i<48;i++){const X=i*44-(s.t*160%44);line(X,30,X,530,i%4?'#f6dcae':'#efc27a',2)}for(let i=0;i<8;i++)line(-40,60+i*62,W+40,60+i*62,'#f6dcae',2);for(let i=0;i<24;i++){dot(20+i*84-(s.t*160%84),46,9,'#20402c');dot(20+i*84-(s.t*160%84),514,9,'#20402c')}
    const ve=(y,A,c,w,px)=>{g.beginPath();for(let i=0;i<=230;i++){const X=-20+i*(px+20)/230,Y=y+A*(sin(i*2.63-s.t*3)*.4+sin(i*1.31+s.t*7)*.6)*(.35+.65*abs(sin(i*.071+s.t*.8)));i?g.lineTo(X,Y):g.moveTo(X,Y)}pen(c,w);const Y2=y+A*.6*sin(s.t*23);poly([[px,Y2],[px+150,Y2-16],[px+150,Y2+16]],c);box(px+140,Y2-12,900,24,dark(c,.2),8)};
    ve(150,17,'#2f7f8a',7,1330);ve(366,128,'#f2245f',9,1330);tag(290,150,'Chile 1960: 9,5',{p:s.on('Chi Lê',.4,.25),size:58,b:'#2f7f8a',r:0});tag(290,366,'độ 10–11',{p:clamp((e-.6)*3),size:84,b:'#f2245f',r:0});g.restore()}
  else tag(1500,150,'độ 10–11',{p:n,size:104,b:'#f2245f'})},

'song-nguoc'(s){const a=s.at('Rồi nó')-.7,u=inOut((s.t-a)/1.5),h=lerp(0,560,u),v=max(0,s.t-a),sl=(1-u)*sin(s.t*3.6),[p,q]=shake(5+9*u);camera(960-p,540-q,1.02);rungXa('bao',{y:470,dx:300+20*sl,mt:[380,220,80]});bo('bao',[[-300,600,1],[300,590],[900,606],[1500,588],[2200,600,1],[2200,800,1],[-300,800,1]]);coBo([[-100,592],[300,590],[900,606],[1500,588],[2050,600]],'bao',{n:14});
  const lui=smooth((v-.4)/2);trex(360-190*lui,770,.62,{dir:1,mood:1,look:[.9,.1],open:.25+.4*u,fan:.3,di:lui>0&&lui<1?-s.t*1.4:null});duongXi(860,650,.7,{seed:2});duongXi(1230,640,.6,{seed:4});
  // mặt sông sánh như chậu nước
  const f=x=>700+(x-960)*.085*sl+10*sin(x*.012+s.t*3),x0=lerp(2300,690,smooth(v/2.9));
  const top=x=>{const d=(x-x0);return f(x)-(d>-160?h*smooth((d+160)/220)*(1-.25*smooth(d/1700)):0)};const L=(e,c,k=0)=>{g.beginPath();g.moveTo(-100,H+100);for(let i=0;i<=110;i++){const x=-100+i*20;g.lineTo(x,top(x-k)+e)}g.lineTo(W+100,H+100);g.closePath();fill(c)};L(0,'#e8fffa');L(16,'#5fd8e0',8);L(70,'#2fb0d0',30);L(170,'#1c86b8',50);L(300,'#14609a',70);
  for(let i=0;i<40;i++){const x=frac(rand(i)-s.t*(.05+.3*u)*(.5+rand(i+2)))*(W+400)-200,d=30+360*rand(i+5);box(x,top(x)+d,90+100*rand(i+1),7,i%3?'#a8f7f0':'#ffffff',4)}
  if(u>.02){for(let i=0;i<19;i++){const k=i/18,X=x0-150+k*330,Y=top(X)-6;dot(X-10*sin(s.t*6+i),Y+4*cos(s.t*7+i),(26+20*rand(i))*u,i%3?'#ffffff':'#c8fbff')}for(let i=0;i<22;i++){const z=frac(rand(i)+s.t*.9);dot(x0-150-190*z*rand(i+2),lerp(top(x0+60),760,z)-120*sin(z*PI)*rand(i+6),13*(1-z)+3,'#ffffff')}
    for(let i=0;i<4;i++){const X=x0+190+i*270,Y=top(X)+22+12*sin(s.t*4+i);at(X,Y,-.35+.5*sin(s.t*2.3+i*2));thon(-150,0,24,150,-6,18,'#8a5440');box(-120,-14,170,8,'#c08460',4);thon(60,-6,10,110,-60,6,'#8a5440');done()}for(let j=0;j<4;j++){g.beginPath();for(let i=0;i<=30;i++){const q=i/30,X=x0-60+j*70+q*(1500+j*60),Y=lerp(760+j*30,top(x0+300)+90+j*95,smooth(q*3.2))+14*sin(q*16-s.t*5+j);i?g.lineTo(X,Y):g.moveTo(X,Y)}pen(j%2?'#7fe8ec':'#1c7ab0',16)}at(x0+800,top(x0+700)+330,.25*sin(s.t*2)-.9);cayCo(0,120,.62,'#7a7f3a','#8a5440',{l:30});done();for(let i=0;i<9;i++){const X=x0+150+i*135,Y=top(x0+300)+110+((i*197)%430)+14*sin(s.t*3+i);at(X,Y,.35*sin(s.t*2.2+i*1.9)-.15);caTam(0,0,.2+.1*rand(i),{dir:-1,open:.7,look:[.2,-.6],c:i%3?undefined:{c:'#e08a5a',d:'#a8503c',b:'#ffe9cf',v:'#ffc08a'}});done()}at(x0+480,top(x0+400)+250,-.3+.08*sin(s.t*2));thon(-330,0,30,330,-14,22,'#8a5440');box(-280,-20,480,9,'#c08460',4);thon(120,-10,12,200,-90,7,'#8a5440');for(let i=0;i<6;i++)curve(-330,0,-380,-30+i*14,-410-10*(i%2),-50+i*22,'#8a5440',8);done();at(x0+720,top(x0+700)-10,s.t*1.6);dongHo(0,0,56,{hand:0,icon:0,lit:0,song:1});done()}
  else{at(1150,f(1150)+8,.05*sl);khoi([[-86,0,1],[-40,-26],[30,-26],[86,-4,1],[30,20],[-40,18]],PAL.sang.hoa);done()}
  const k=s.on('mười mét',.5,.25);if(k>0){const X=1560,b=700;line(X,b,X,lerp(b,b-h*.94,k),'#ffffff',8);line(X-24,b,X+24,b,'#ffffff',8);line(X-24,lerp(b,b-h*.94,k),X+24,lerp(b,b-h*.94,k),'#ffffff',8);tag(X+10,108,'≈ 10 mét',{p:k,size:76,b:'#0f4c55'})}
  const m=s.on('chảy ngược',.5,.2);arrow(1240,960,640,960,'#ffffff',26,m);khungLa('bao',1,{kieu:1});done()},

'mua-thuy-tinh'(s){const a=s.at('rơi trở lại')-.4,m=smooth((s.t-a)/1.2),b=s.at('mưa bi'),k=1-m;camera(960,540,lerp(1.08,1,smooth(s.p)));rungXa('hong',{y:560,dx:420,mt:[960,300,70]});g.save();g.fillStyle=vgrad(0,700,alpha('#8a4ab0',.5),alpha('#ff8fb0',0));g.fillRect(-100,-100,W+200,900);g.restore();
  if(k>0){ // đá nóng vồng lên trên khí quyển
    for(let i=0;i<9;i++){const q=clamp(s.t/(a+.6)*1.15-.05*i),A=[2100,700],M=[1300-i*60,-520+i*30],B=[-100+i*170,500],p=quad(A,M,B,q),p2=quad(A,M,B,q+.02);if(q>0&&q<1){const h=atan2(p2[1]-p[1],p2[0]-p[0]);duoiLua(p[0],p[1],16+10*rand(i),h,170);dot(p[0],p[1],15+10*rand(i),'#fff3b0')}}}
  datCan('hong',800,{seed:4});duongXi(260,880,1.1,{a:'#7a4696',b:'#74c49c',seed:2});
  const hit=(s.t*1.25)%1;trex(1180,990,1.18,{dir:-1,look:[.55,-.75],mood:s.t>b?-.5:.7,dau:-.06+.03*(hit<.15?1:0),open:0,lid:s.t>b?.3:0});
  // mưa hạt thủy tinh: xa, giữa, gần
  const hat=(x,y,r,c)=>{dot(x,y,r,dark(c,.35));dot(x-r*.08,y-r*.08,r*.86,c);dot(x-r*.3,y-r*.34,r*.3,'#ffffff');ring(x,y,r*.62,alpha('#ffffff',.4),r*.12,.3,1.5)};const C=['#3fd0a0','#ffb84a','#8fe3ff','#7a5ae0'];
  if(m>0){for(let i=0;i<70;i++){const z=.35+.65*rand(i+3),q=frac(rand(i)+s.t*(.5+.55*z)),x=rand(i*7)*2100-100,y=-60+q*1040;if(rand(i+11)<m){line(x+6,y-90*z,x,y,alpha(C[i%4],.45),7*z);hat(x,y,15*z,C[i%4])}}
    for(let i=0;i<16;i++){const q=frac(rand(i+40)+s.t*.95),x=80+rand(i+20)*1780;const e=q*.8;if(rand(i)<m){hat(x+60*e*(rand(i)-.5)*2,905+60*rand(i+9)-90*sin(PI*q),11,C[i%4])}}
    // một hạt nảy trên mũi Chị Đại
    const X=836,Y=258;hat(X-150*hit,hit<.02?Y:Y-10-150*sin(PI*min(1,hit*1.1))*1+hit*120,20,'#8fe3ff')}
  for(let i=0;i<7;i++){const q=frac(rand(i+70)+s.t*1.1);if(m>.4)hat(120+i*290,-120+q*1380,40+26*rand(i),C[(i+1)%4])}
  khoai(560,1020,1.0,{look:[.4,-.9],mood:.9,tai:1,lh:[-20,-214],rh:[60,-216],open:.4});tag(430,170,'≈ phút thứ 15',{p:smooth(s.t/.4)*(1-smooth((s.t-a)/.4)),size:76,b:'#f2245f'});khungLa('hong',1,{kieu:1});done();
  // soi gần: hạt thủy tinh cạnh hạt vừng
  const z=bump(s.t,s.at('nhiều hạt')-.35,s.at('nhiều hạt')+.05,b-.35,b);if(z>0){const R=430*z;ring(700,560,R,'#ffffff',26);clip(()=>g.arc(700,560,R,0,TAU),()=>{bg('#ffd38a','#ffb0a0','#ff8fb0');giat(40,200,150,1000,850,'#ffffff40',{w:90,h:9});at(620,590,-.35);khoi([[-190,0],[-120,-92],[60,-104],[210,-14,1],[70,96],[-120,86]],'#e8c890');khoi([[-170,-6],[-110,-78],[50,-92],[170,-22],[40,-50],[-100,-36]],'#fff3d0');for(let i=0;i<4;i++)curve(-130+i*50,-30+i*8,-60+i*50,-46+i*10,0+i*46,-34+i*10,'#cfa468',6);done();const y=640-190*abs(sin(s.t*5))*exp(-(s.t-s.at('nhiều hạt'))*1.4);softShadow(930,716,90,18,.4);hat(930,y,70,'#5fd0ff')});tag(560,820,'hạt vừng',{p:z,size:50,b:'#9a5072'});tag(1000,430,'hạt thủy tinh',{p:z,size:50,b:'#2f6fc0'})}},

'ca-tam'(s){const a=s.at('hớp luôn'),b=s.at('kẹt trong mang')-.2,c=s.at('Sáu mươi sáu')-.1,m=clamp((s.t-c)/1.2),t=s.t<c?s.t:c,x=s.on('kẹt trong mang',.5,.3),C=['#3fd0a0','#ffb84a','#8fe3ff'];
  camera(960,540,lerp(1,1.1,smooth(s.p)));const ve=da=>{if(!da){bg('#0f3f7a','#1f86b0','#5fd0c0');lightShafts({n:7,a:.2,c:'#ffe0b0',h:1100});for(let i=0;i<7;i++){const X=i*300;for(let j=0;j<3;j++){g.beginPath();g.moveTo(X+j*36,1100);g.quadraticCurveTo(X+j*36+40*sin(s.t+i+j),850,X+j*36+30*sin(s.t*1.3+i),620+60*rand(i+j));pen(j%2?'#1f9f8a':'#157a80',22)}}hills(980,'#0f4a70',{amp:30,seed:3});hills(1030,'#0b3558',{amp:26,seed:6});bubbles(22,{a:.5})}
     else{bg('#8a5a3f','#c98f5a','#e8b87a');for(let i=0;i<9;i++)box(-100,i*130,W+200,60,i%2?'#d9a066':'#b87a4a');giat(90,-60,0,W+100,H,'#a86a40',{w:80,h:8});for(let i=0;i<16;i++)rock(rand(i)*W,rand(i+4)*H,14+20*rand(i+2),{c:'#a87050',seed:i})}
     const pc=da?{c:'#7a5038',d:'#5c3828',b:'#e8c890',v:'#a8744a'}:undefined;caTam(930,560+14*sin(t*1.6),1.6,{t,open:s.t<a-.5?.35+.2*sin(t*2):s.t<b?.55+.45*abs(sin((t-a)*4)):.25*(1-m),c:pc,xq:da?0:x,shut:da?0:undefined,look:[.3,-.3+.8*x],v:1});
     if(da){at(930,560);g.save();g.scale(1.6,1.6);for(let i=0;i<18;i++)curve(150-i*28,-54+i*1.6,138-i*28,0,150-i*28,46-i*1.2,'#e8c890',7);dot(256,-22+9*sin(c*1.6),18,'#3a2218');g.restore();done()}
     // hạt trong mang
     const kx=da?1:x;for(let i=0;i<9;i++){const X=930+1.6*(150-14*(i%3)),Y=560+14*sin(t*1.6)+1.6*(-40+i*10);if(kx>i/10){glow(X,Y,40,'#ffffff',.5);dot(X,Y,14,C[i%3]);dot(X-4,Y-5,5,'#fff')}}
     if(!da)for(let i=0;i<44;i++){const z=.4+.6*rand(i+3),q=frac(rand(i)+s.t*.16*(.7+z)),X0=rand(i*7)*2000,Y=-40+q*1150,mx=1480,my=640;const hut=s.t>a-.6&&s.t<b+.5?clamp(1-hypot(X0-mx,Y-my)/430):0;const X=lerp(X0,mx-60,hut*.8),YY=lerp(Y,my,hut*.6);if(hut<.86){dot(X,YY,17*z,dark(C[i%3],.3));dot(X-1,YY-1,14*z,C[i%3]);dot(X-5*z,YY-5*z,4*z,'#fff')}}};
  ve(0);if(m>0){g.save();g.beginPath();const X=-300+m*2700;g.moveTo(-200,-200);g.lineTo(X,-200);for(let i=0;i<=12;i++)g.lineTo(X+(i%2?70:-40)-i*30,i*110-100);g.lineTo(-200,1300);g.clip();ve(1);g.restore()}tag(420,150,'66 triệu năm sau',{p:s.on('Sáu mươi sáu',.5,-.4),size:66,b:'#7a2f1f'});done()},

'tanis'(s){const b=s.at('Vài chuyện')-.15,c=s.at('Còn hạt')-.2,x=s.on('chụp phim',.4,.15),t=s.t;
  if(t<c){camera(lerp(960,1010,smooth(t/c)),540,lerp(1.02,1.1,smooth(t/c)));bg('#ffe8b0','#8fe0f0','#3fa8e8');sun(300,190,70);clouds(5,{y0:90,y1:260,s:.7});
    for(let k=0;k<3;k++){const y=[520,600,690][k],cs=[['#e8b0a0','#d98f8a'],['#f0a070','#d97a5a'],['#e8845a','#c25f4a']][k];for(let i=-1;i<7;i++){const X=i*330+k*110,w=300+80*rand(i+k*5),h=130+110*rand(i*3+k),p=[[X-w*.62,y+90,1],[X-w*.4,y-h*.4],[X-w*.24,y-h,1],[X+w*.2,y-h,1],[X+w*.36,y-h*.45],[X+w*.62,y+90,1]];khoi(p,cs[0]);trong(p,()=>{for(let j=0;j<6;j++)box(X-w,y-h+j*46+14,w*2,18,j===2?'#7a3a4a':cs[1])})}box(-100,y+70,W+200,500,cs[0])}
    box(-100,770,W+200,500,'#d9925a');giat(50,-60,800,W+100,260,'#b86f45',{w:80,h:8});for(let i=0;i<30;i++){const X=rand(i)*W;poly([[X-8,800],[X+4,760-20*rand(i)],[X+8,800]],'#c9a84a')}
    // hố khai quật có con cá
    khoi([[640,900],[760,830],[1240,826],[1400,890],[1330,1010],[760,1016]],'#8a4a38');khoi([[676,910],[780,850],[1230,846],[1360,896],[1300,990],[780,996]],'#e0a870');at(1020,920);g.save();g.scale(.56,.56);caTam(0,0,1,{t:.5,c:{c:'#8a5a40',d:'#5c3828',b:'#e8c890',v:'#a8744a'},shut:0});g.restore();done();for(let i=0;i<5;i++)dot(1106-i*4,900+i*9,6,['#3fd0a0','#ffb84a','#8fe3ff'][i%3]);
    const cai=smooth((t-b)/.3);folk(1,430,985,1.75,{look:cai?[.8,-.1]:[.6,.7],mood:cai?-1:0,open:cai*(.2+.8*abs(sin(t*9))),smile:cai?-.4:.6,rh:cai?[96,-70+14*sin(t*11)]:[70+10*sin(t*5),-6]});folk(2,1560,985,1.75,{dir:-1,look:cai?[.8,-.1]:[.6,.7],mood:cai?-1:0,open:cai*(.2+.8*abs(sin(t*8+2))),smile:cai?-.4:.6,rh:cai?[96,-80+14*sin(t*12+1)]:[70+10*sin(t*5+1),-6]});
    for(const[X,S]of[[430,1],[1560,-1]]){at(X-8,985-1.75*318,0,1.75);oval(0,20,70,13,'#d9a84a');khoi([[-44,20],[-34,-26],[0,-34],[36,-26],[46,20]],'#f0c86a');box(-42,4,86,12,'#a8503c',3);done()}
    if(cai>0)for(const[X,S,sd]of[[640,1,0],[1340,-1,5]]){at(X,400+10*sin(t*3+sd),0,cai);khoi([[-150,-90],[0,-110],[150,-90],[170,10],[120,80],[-S*70,84],[-S*130,140,1],[-S*110,70],[-160,20]],'#ffffff');for(let r=0;r<3;r++){g.beginPath();for(let i=0;i<=22;i++){const xx=-110+i*10,yy=-56+r*46+(i%2?14:-14)*sin(i*2.3+floor(t*7)+sd+r);i?g.lineTo(xx,yy):g.moveTo(xx,yy)}pen(S>0?'#f2245f':'#3f5fd0',9)}done()}
    tag(960,130,'Tanis, Bắc Dakota',{p:s.on('Tanis',.4,.2)*(1-smooth((t-b)/.3)),size:66,b:'#7a3a4a'});done()}
  else{ // màn X-quang
    const f=t-s.at('chụp phim'),sc=frac((t-c)*.55);bg('#0f2a5a','#123a78');for(let i=0;i<14;i++)box(-20+i*150,0,4,H,'#1f4f9a');for(let i=0;i<8;i++)box(0,i*150,W,4,'#1f4f9a');box(90,90,1740,900,'#d8def0',40);box(130,130,1660,820,'#0a1838',24);g.save();g.beginPath();g.roundRect(130,130,1660,820,24);g.clip();g.save();g.translate(700,560);g.scale(2.5,2.5);const cx={c:'#1f5f9a',d:'#184a80',b:'#2a78b0',v:'#2a78b0'};caTam(0,0,1,{t:.4,c:cx,shut:0});for(let i=0;i<20;i++)curve(150-i*24,-60+i*1.5,130-i*24,0,150-i*24,54-i*1.3,'#bfeaff',5);curve(200,-6,-100,0,-420,0,'#bfeaff',8);ring(256,-22,20,'#bfeaff',5);g.restore();
     const C=['#7fffd0','#ffd34d','#ffffff'];for(let i=0;i<16;i++){const X=1130-38*(i%3)-10*rand(i),Y=440+(i*16),k=outBack((f-i*.05+.1)/.3);if(k>0){glow(X,Y,70*k,C[i%3],.7);dot(X,Y,(15+7*rand(i+5))*k,C[i%3])}}box(130+1660*sc,130,12,820,'#8fffe8');g.fillStyle=hgrad(130+1660*sc-240,130+1660*sc,'#8fffe800','#8fffe855');g.fillRect(130+1660*sc-240,130,240,820);g.restore();callout(1450,270,1120,470,'thủy tinh',{p:smooth((f-.5)/.6),size:64,b:'#f2245f'});dom(260,820,.8,{look:[.8,-.4],glow:.9,open:.2});dim(1-smooth(f/.3)>0&&f>0?.7*(1-smooth(f/.3)):0,'#ffffff')}},

'vong-xuong'(s){const a=s.at('Nó lớn')-.2,b=s.at('Có nhóm soi')-.2,c=s.at('mùa xuân'),t=s.t,V=['#ffe0a8','#e89a5a'],X=1090,Y=560,n=6,u=clamp((t-a)/(b-a-.2)),R0=430,z=smooth((t-b)/.8);
  camera(lerp(960,1190,z),lerp(540,430,z),lerp(1,1.42,z));bg('#ff9fb0','#ffc98a','#8fe0c8');rays(X,Y,{c:'#ffffff',a:.2,n:16,sp:.012});for(let i=0;i<9;i++)laTo(i*250-20,1180,1.35,(i-4)*-.1,i%2?'#e0708f':'#c9587f');
  // lát cắt xương: mỗi năm một dải sáng (mùa no) + một vạch tối (mùa đói)
  softShadow(X+20,Y+40,R0*1.12,R0*1.1,.35);const r=(i,x=0)=>R0*(.3+.7*pow(i/n,.8))+x,hinh=(q,c)=>{const p=[];for(let i=0;i<18;i++){const A=i/18*TAU;p.push([X+cos(A)*q*(1+.05*sin(A*3+1)),Y+sin(A)*q*(.94+.04*cos(A*2))])}khoi(p,c)};
  hinh(R0*1.07,'#8a4a3a');const k=t<a?n:max(1,u*n);for(let i=n;i>=1;i--){const q=clamp(k-i+1);if(q<=0)continue;hinh(lerp(r(i-1),r(i),q),i===n?mix(V[0],'#7be35a',z):V[0]);if(q>.0)hinh(lerp(r(i-1),r(i),q)-(i===n?R0*.055:R0*.035),i===n?mix('#f7c98a','#b8f07a',z):'#f7c98a');hinh(r(i-1)+R0*.022,'#a8583f')}
  hinh(r(0),'#ffe9c8');for(let i=0;i<26;i++){const A=rand(i)*TAU,q=r(0)*.8*sqrt(rand(i+4));oval(X+cos(A)*q,Y+sin(A)*q,12+8*rand(i),8,'#e0a070',A)}for(let i=0;i<120;i++){const A=rand(i+9)*TAU,j=1+floor(rand(i+3)*n);if(j<=k){const q=(r(j-1)+r(j))/2+10*rand(i);at(X+cos(A)*q*(1+.05*sin(A*3+1)),Y+sin(A)*q*(.94+.04*cos(A*2)),A+PI/2);oval(0,0,9,4,'#c9785a');done()}}
  if(z>0){for(let i=0;i<13;i++){const A=-2.3+i*.24,q=R0*1.02,k2=outBack((t-c+.2-i*.05)/.4);if(k2>0){const x=X+cos(A)*q,y=Y+sin(A)*q*.95;at(x,y,A+PI/2,k2);path('M0 0C-6-20-4-34 0-46','#2f9f5a',0);line(0,4,0,-34,'#2f9f5a',7);oval(-14,-16,14,7,'#5fc86a',.5);hoaMoc(0,-46,22,i%2?'#ff5f8f':'#ffffff');done()}}}
  // Đom cầm kính lúp soi dần ra vòng ngoài
  const A=-2.5,m=lerp(r(0)*.6,R0*.93,t<a?0:u),lx=X+cos(lerp(A,-.8,z))*m*1,ly=Y+sin(lerp(A,-.8,z))*m;const dx=lerp(420,1590,z),dy=lerp(470,250,z);
  dom(dx,dy,lerp(1.25,.9,z),{dir:z>.5?-1:1,look:[.8,.3],open:.25+.3*z,glow:.6+.4*z,rh:[86,30],mood:0});const hx=dx+(z>.5?-1:1)*86*lerp(1.25,.9,z),hy=dy+36*1.1;line(hx,hy,lx,ly,'#7a3a52',20);dot(lx,ly,96,'#7a3a52');g.save();g.beginPath();g.arc(lx,ly,80,0,TAU);g.clip();g.fillStyle='#fff3d8';g.fillRect(lx-90,ly-90,180,180);for(let i=0;i<5;i++)box(lx-90,ly-80+i*38+8*sin(t),180,18,i%2?'#e89a5a':'#c9785a');if(z>.4)g.fillStyle='#b8f07a',g.fillRect(lx-90,ly-90,180,110);g.restore();shine(lx,ly,78,.8);
  tag(X-20,Y+30,'mùa xuân',{p:s.on('mùa xuân',.45,.15),size:62,b:'#2f9f5a'});motes(24,{c:'#ffffff'});done()}
});

// ==== src/40-gio.js
// ===== NGĂN GIỜ: lửa =====
KZ.enter({'khoai-chui':{type:'wipe',dir:'down',len:.45},'tieng-no-muon':{type:'push',dir:'left',len:.5},'song-vong-quanh':{type:'push',dir:'down',len:.55}});
function banhMi(x,y,s,r=0,chin=1){at(x,y,r,s);softShadow(0,64,330,26,.45);khoi([[-330,10],[-270,-52],[-120,-84],[80,-88],[250,-60],[334,4],[250,52],[60,66],[-160,62],[-290,48]],mix('#f7d79a','#c9732f',chin));khoi([[-300,0],[-240,-44],[-110,-70],[80,-74],[230,-50],[290,-8],[120,-20],[-120,-20]],mix('#ffeec2','#efa24f',chin));for(let i=0;i<4;i++){const X=-190+i*118;khoi([[X-50,6],[X-10,-54],[X+46,-72],[X+20,-22]],mix('#fff8e0','#ffdf9e',chin));curve(X-50,6,X-20,-24,X+20,-22,mix('#e8c488','#9a4f22',chin),6)}done()}
// hạt lao xuống đỏ rực
function hatRoi(n,a,o={}){const {t=T,y1=1000,sp=.9,seed=0}=o;for(let i=0;i<n;i++){if(rand(i+seed+11)>a)continue;const z=.35+.65*rand(i+3+seed),q=frac(rand(i+seed)+t*sp*(.5+.5*z)),x=rand(i*7+seed)*2300-200,y=-120+q*(y1+240),L=170*z;line(x+L*.35,y-L,x,y,i%3?'#ff8a3d99':'#ffd34d99',7*z);dot(x,y,8*z,'#fff3b0')}}
KZ.film({
'troi-lo-nuong'(s){vaoNgan(s,2,['#5f1230','#b8233a'],()=>{const a=s.at('Cả bầu trời')-.5,b=s.at('mặt trong')-.35,m=inOut((s.t-a)/.8),z=inOut((s.t-b)/1.1);
  const troi=()=>{ // rừng dưới bầu trời lò nướng
    g.save();const v=smooth((s.t-a)/1.2);rungXa('lua',{y:560,dx:120,mt:null});glow(960,-60,1300,'#fff0a0',.35+.45*v);hatRoi(70,1,{sp:1.1});
    for(let i=0;i<11;i++)glow(i*190,40+20*sin(s.t*2+i),260,'#ff5a26',.4*v);trex(560,960,.98,{mood:.8,look:[.3,-.9],dau:-.3,open:.35+.15*sin(s.t*6),tay:[300+10*sin(s.t*9),-420]});baSung(1330,900,.78,{dir:-1,mood:1,look:[.3,-.9],dau:-.25,open:.4});datCan('lua',900,{seed:4});hatRoi(20,1,{sp:1.4,seed:50});khungLa('lua',1,{kieu:1});g.restore()};
  if(m<1){ // rìa khí quyển nhìn từ trên: hàng nghìn vệt cùng lao trở lại
    const k=s.t;camera(960,540+200*m,1+.25*m);space({c:['#2a0f3a','#1a0a3a','#0a0628'],neb:['#ff5a26','#b8193a','#5a1f9c']});glow(960,1900,1500,'#ff7a2a',.9);diaCau(960,1750,1250,{xoay:-20+k*1.5,cl:.6,sea:'#3a6fd0',atmo:'#ff9a4a'});for(const[q,c]of[[1295,'#ff5a2655'],[1330,'#ff8a3d44'],[1375,'#ffd34d2a']])ring(960,1750,q,c,46);
    const n=clamp((k-.6)/1.6);for(let i=0;i<120;i++){if(rand(i+5)>n)continue;const A=-PI/2+(rand(i)-.5)*1.5,q=frac(rand(i*3)+k*(.35+.3*rand(i+2))),R=lerp(2300,1265,q),x=960+cos(A)*R,y=1750+sin(A)*R,L=60+150*q,h=smooth((q-.45)/.35);line(x+cos(A+.25)*L,y+sin(A+.25)*L,x,y,mix('#8a7ab0','#ff8a2a',h)+'cc',5+5*h);dot(x,y,6+5*h,mix('#cbbde8','#fff3b0',h));if(q>.93)glow(x,y,70*(q-.93)*14,'#ffd34d',.8)}done()}
  if(m>0){g.save();g.beginPath();g.rect(-100,1180*(1-m)-100,W+200,1400);g.clip();if(z<=0)troi();else{ // lùi ra: cả khu rừng nằm trong lò nướng bánh mì
    const Z=lerp(1.62,1,z);camera(960,lerp(520,540,z),Z);bg('#ffd9a0','#ffe8c0');for(let i=0;i<14;i++)for(let j=0;j<8;j++)box(-140+i*160+(j%2)*80,j*150-40,150,140,(i+j)%3?'#ffcf8f':'#ffc27a',8);box(150,30,1620,1060,'#c8404a',50);box(150,30,1620,150,'#e85a5a',50);box(1690,60,80,1030,'#9a2a40',30);for(let i=0;i<4;i++){const x=1130+i*140;dot(x,106,46,'#8a2338');dot(x,102,40,'#fff0d8');at(x,102,i*1.3+(i===3?2.2*z:0));box(-6,-38,12,42,'#8a2338',6);done()}box(260,78,560,66,'#5c1230',16);text(540,113,'NƯỚNG',46,{c:'#ffd34d',w:900});
    box(236,206,1448,820,'#5f1a30',44);g.save();g.beginPath();g.roundRect(270,240,1380,750,30);g.clip();g.save();g.translate(960,600);g.scale(.78,.78);g.translate(-960,-540);troi();g.restore();
    // dây nung ở trần lò
    for(let j=0;j<2;j++){g.beginPath();for(let i=0;i<=60;i++){const X=270+i*23,Y=286+j*46+15*sin(i*1.05+j);i?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#ff3d1f',24);pen('#ffd34d',9+3*sin(s.t*12+j))}
    banhMi(960,900,1.15,-.03,clamp(z*1.2));g.fillStyle=lgrad(270,240,900,990,'#ffffff2e','#ffffff00');g.beginPath();g.moveTo(300,240);g.lineTo(620,240);g.lineTo(320,990);g.lineTo(270,990);g.lineTo(270,240);g.fill();g.restore();g.beginPath();g.roundRect(270,240,1380,750,30);pen('#ffb06a',10);box(420,1010,1080,34,'#fff0d8',17);for(let i=0;i<5;i++){const q=frac(s.t*.5+i/5);g.save();fade(.35*sin(q*PI));curve(400+i*280,220-120*q,430+i*280,180-120*q,400+i*280,140-120*q,'#ffffff',12);g.restore()}done()}g.restore()}},1.4)},

'cai-nhau-lo'(s){const a=s.at('Có nhóm tính')-.2,b=s.at('Nhóm khác')-.2,c=s.at('cái vung')-.35,u=smooth((s.t-a)/.8)*(1-smooth((s.t-b)/.8)),v=smooth((s.t-b)/.8),X=960+560*u-560*v;
  // hai phe, mỗi phe một nửa bầu trời
  const nua=(L)=>{rungXa(L?'cam':'lua',{y:560,dx:L?40:500,mt:null});glow(960,0,1300,L?'#ffc27a':'#fff0a0',.5);hatRoi(46,1,{seed:L?0:70,y1:L?330:900,sp:.9});
    if(L){ // lớp hạt lắng xuống thành cái dù
      for(let j=0;j<3;j++)for(let i=0;i<26;i++){const x=i*80-40+(j%2)*40,y=330+j*52+9*sin(s.t*2+i+j);dot(x,y,27,['#7a3a6a','#8f4a72','#a85a78'][j]);dot(x-6,y-7,19,['#a85a86','#c06a86','#d98490'][j])}for(const[i,q]of[[4,0],[9,1],[14,2],[19,0]]){const x=i*80,y=330+52;dot(x,y,44,'#c06a86');dot(x-5,y-6,36,'#ffc2a0');eyes(x,y-4,9,{gap:2.4,look:[0,.3]});mouth(x,y+15,17,{})}
      for(let i=0;i<9;i++){const q=frac(s.t*.7+i/9),x=130+i*215;g.save();fade(1-q);arrow(x,300-60*q-20,x+40,190-120*q,'#ffe26a',13);g.restore()}
      datCan('cam',850,{seed:6});for(let i=0;i<7;i++){const x=90+i*150;oval(x,905,46,13,'#7a3a2a');flame(x,900,.34+.08*sin(s.t*7+i),{seed:i})}duongXi(260,880,.9,{a:'#6a2c6c',b:'#7a7f3a',seed:2});duongXi(820,880,.9,{a:'#6a2c6c',b:'#7a7f3a',seed:5})}
    else{ // cái vung bụi úp xuống, nhiệt quẩn ở dưới
      const k=outBack((s.t-c)/.5),y=lerp(-420,170,k);datCan('lua',850,{seed:8});for(let i=0;i<13;i++)flame(760+i*98,890+24*(i%3),.75+.55*rand(i),{seed:i});for(let i=0;i<8;i++){const q=frac(s.t*.55+i/8),x=720+i*160;g.save();fade(sin(q*PI));curve(x,780-300*q,x+50,700-300*q,x,620-300*q,'#ffd34d',14);g.restore()}
      if(s.t>c-.1){at(960,y);g.beginPath();g.moveTo(-1150,330);g.quadraticCurveTo(-1000,-120,0,-130);g.quadraticCurveTo(1000,-120,1150,330);g.closePath();fill('#6f5a74');clip(()=>{g.moveTo(-1150,330);g.quadraticCurveTo(-1000,-120,0,-130);g.quadraticCurveTo(1000,-120,1150,330);g.closePath()},()=>{khoi([[-1100,300],[-900,20],[-100,-110],[300,-120],[-300,20],[-800,330]],'#8f7690');for(let i=0;i<150;i++)dot((rand(i)-.5)*2200,-110+430*rand(i+5),4+7*rand(i+9),i%2?'#a58ca4':'#574560')});box(-1200,316,2400,46,'#574560',23);box(-1200,316,2400,14,'#8f7690',7);box(-80,-190,160,76,'#3f3050',30);done();puff(400,y+350,s.t-c-.25,{c:'#a58ca4',r:200});puff(1500,y+350,s.t-c-.25,{c:'#a58ca4',r:200})}}};
  const[p,q]=shake(s.t>c+.15?13*exp(-(s.t-c-.15)*5):0);camera(960-p,540-q,1.02);nua(0);g.save();g.beginPath();g.moveTo(-200,-200);g.lineTo(X+140,-200);g.lineTo(X-140,1300);g.lineTo(-200,1300);g.clip();nua(1);g.restore();line(X+140,-200,X-140,1300,'#fff3d4',16);
  // Khoai đứng đúng ranh giới, ngó hai bên
  khoai(clamp(X-10,400,1500),1040,1.25,{dir:u>.5?-1:1,look:[.6,-.7],mood:1,tai:v,open:.3*v,rung:v});tag(430,120,'hạt che bớt?',{p:s.on('tự che bớt',.4,.2)*(1-smooth((s.t-b)/.3)),size:66,b:'#7a3a96'});tag(1440,lerp(700,640,v),'bụi giữ nhiệt?',{p:s.on('bụi mịn',.4,.1),size:66,b:'#5f1a30'});done()},

'khoai-chui'(s){const d=s.at('Khoai chui')-.55,h=s.at('mười phân')-.2,k=s.t,q=clamp((k-d)/1.1),zz=smooth((k-d-.6)/1.3);camera(lerp(960,1040,zz),lerp(420,640,zz),lerp(1.02,1.14,zz));
  const Y=470;rungTrui('lua',{y:250,dx:60,mt:null});glow(960,-100,1300,'#fff0a0',.7);hatRoi(40,1,{y1:430});
  // sóng nóng quét ngang mặt đất
  const w=frac(k*.42);for(let j=0;j<3;j++)for(let i=0;i<9;i++){const x=(frac(i/9+k*.12*(1+j*.4)))*2300-190;curve(x,Y-40-j*90,x+70,Y-80-j*90,x+140,Y-40-j*90,['#ffe26a','#ffb52e','#ff7a3d'][j],16-j*4)}
  g.save();g.fillStyle=vgrad(Y,1200,'#b5503a','#6b2a42','#451a38');g.fillRect(-200,Y,W+400,900);g.restore();giat(70,-60,Y+40,W+120,640,'#8a3a40',{w:80,h:9});for(let i=0;i<18;i++)rock(rand(i+2)*W,Y+190+420*rand(i*3),18+34*rand(i+7),{c:i%2?'#8a4450':'#5f2a48',seed:i});for(let i=0;i<9;i++){const x=70+i*225;curve(x,Y+10,x+40*sin(i),Y+90,x-30*cos(i),Y+170,'#d9986a',8)}
  // nhiệt ngấm xuống rồi dừng ở 10 cm
  const am=170*smooth((k-d)/2.6);g.fillStyle=vgrad(Y,Y+am+30,alpha('#ffd34d',.95),alpha('#ff6a26',.8),alpha('#ff5a26',0));g.fillRect(-200,Y,W+400,am+30);for(let i=0;i<24;i++){const x=i*84+20,e=am*(.7+.3*sin(i*2.1+k*3));g.beginPath();g.moveTo(x-16,Y);g.quadraticCurveTo(x+8*sin(k*4+i),Y+e*.6,x,Y+e);g.quadraticCurveTo(x+22,Y+e*.5,x+22,Y);fill('#ffb02ebb')}
  giat(26,-60,Y-4,W+120,22,'#ffd34d',{w:90,h:12});for(let i=0;i<10;i++)if(abs(i*215-1040)>130)flame(i*215+30,Y+8,.55+.3*rand(i),{seed:i});
  // hang thẳng đứng và buồng bên dưới
  const day=[[930,Y-6,1],[960,Y+140],[930,Y+260],[800,Y+320],[770,Y+430],[880,Y+510],[1110,Y+520],[1290,Y+450],[1300,Y+350],[1170,Y+280],[1110,Y+160],[1130,Y-6,1]];khoi(day.map(([a,b,c])=>[a+(a<1030?-20:20),b+(b>Y+400?18:0),c]),'#d9785a');khoi(day,'#331030');trong(day,()=>{khoi([[760,Y+440],[900,Y+486],[1120,Y+494],[1300,Y+430],[1320,Y+560],[740,Y+560]],'#c98a5a')});
  // Khoai chạy tới, lao xuống, thở phào
  const nga=k-d-1.05,X0=lerp(120,900,clamp(k/(d+.1)));if(q<=0)khoai(X0,Y+6,1.25,{run:k*3.2,mood:1,open:.5,tai:-.6});else{const f=smooth(q);const Xq=lerp(900,1030,min(1,q*2)),Yq=q<.35?Y+6-120*sin(q/.35*PI*.5):lerp(Y-114,Y+500,inCubic((q-.35)/.65)*.2+.8*smooth((q-.35)/.65));khoai(Xq,Yq,lerp(1.25,1.42,f),{rot:q<1?1.25*bump(q,.2,.45,.85,1):0,mood:nga>0&&nga<9?.6:1,look:[.1,-.8],open:nga>0?.35+.3*abs(sin(k*8)):.6,bong:0,lh:nga>.5?[-20,-190]:undefined,tai:q<1?-.8:.2});if(nga>0&&nga<.7)puff(1030,Y+490,nga,{c:'#d9785a',r:190,n:9})}
  if(nga>.6)for(let i=0;i<3;i++){const z=frac(k*.8+i/3);g.save();fade(1-z);path('M0-16Q12 0 0 12Q-12 0 0-16','#8fe3ff');g.translate(960-40*z,Y+270+60*z);path('M0-16Q12 0 0 12Q-12 0 0-16','#8fe3ff');g.restore()}
  const p=s.on('mười phân',.5,.2);if(p>0){const x=1400;line(x,Y,x,lerp(Y,Y+170,outCubic(p)),'#ffffff',9);line(x-30,Y,x+30,Y,'#ffffff',9);line(x-30,lerp(Y,Y+170,outCubic(p)),x+30,lerp(Y,Y+170,outCubic(p)),'#ffffff',9);tag(1580,Y+86,'10 cm đất',{p,size:66,b:'#5f1a42'})}done()},

'chi-dai-tron'(s){const a=s.at('Nhưng cả vùng')-.35,k=s.t;
  if(k<a){ // chúi đầu vào cái lỗ bằng nắm tay
    const z=smooth(k/1.1),u=lerp(.35,1,outBack(z)),day=s.hit('muốn trốn')+.1,thuc=k>1.1?.03*sin(k*17):0;const[p,q]=shake(k>1.1?6:0);camera(1010-p,560-q,1.05);rungTrui('lua',{y:560,dx:300,mt:null,than:.6});glow(960,-100,1300,'#fff0a0',.55);hatRoi(50,1);datCan('lua',850,{seed:12,co:0});for(let i=0;i<6;i++)flame(130+i*370+(i>2?80:0),880,.5+.3*rand(i),{seed:i});lo(1130,950,.95,'lua');
    trex(870,960,1.05,{lean:1.02*u+thuc,dau:.62*u-thuc*2,co:1.5*u,mood:1,shut:k>1.2?1:0,open:0,fan:.6+.4*sin(k*11),tay:[330+30*sin(k*19),-300+30*cos(k*17)],chan:[[96,0,0],[-90,0,0]]});loTruoc(1130,955,.95,'lua');for(let i=0;i<12;i++){const q2=frac(k*1.6+i/12),A=-PI*rand(i+2);if(k>1)dot(1130+cos(A)*240*q2,950+sin(A)*170*q2+150*q2*q2,12*(1-q2)+4,i%2?'#d9786a':'#8a3a4a')}khungLa('lua',1,{kieu:1});done()}
  else{ // nhìn từ trong hang: cái mũi lấp kín cửa
    const n=k-a,ph=1+.045*sin(n*7),chen=lerp(420,0,outBack(n/.5)),b=s.at('cái hang nào');camera(960,540,1.04);bg('#5f2342','#8a3a4a','#b5563f');giat(80,-60,0,W+120,H,'#7a2f45',{w:80,h:9});for(let i=0;i<22;i++)rock(rand(i)*W,rand(i+4)*H,20+30*rand(i+2),{c:i%2?'#c96a5a':'#6b2a48',seed:i});khoi([[-120,240],[300,170],[800,150],[1320,120],[1800,60],[2100,200],[2100,820],[1700,900],[1100,930],[500,950],[-120,900]],'#d9785a');khoi([[-120,280],[300,206],[800,184],[1320,156],[1800,100],[2100,240],[2100,790],[1700,866],[1100,896],[500,914],[-120,860]],'#2b0c29');khoi([[-120,800],[500,850],[1100,840],[1700,800],[2100,740],[2100,1000],[-120,1000]],'#c98a5a');
    // mũi Chị Đại: hai lỗ mũi phập phồng, răng, một chút mắt không thấy
    const day=smooth((k-b+.35)/.5),dy2=day*(120+34*sin(n*9));at(1500+chen+dy2+10*sin(n*17),470,-.02,1,ph);const M=[[760,-420],[300,-390],[-60,-330],[-330,-210],[-420,-20],[-390,150],[-260,240],[60,290],[460,320],[760,330]];khoi(M,TREX.c);trong(M,()=>{khoi([[-440,40],[-300,70],[0,110],[760,130],[760,400],[-440,400]],TREX.d);khoi([[-300,-230],[-40,-330],[400,-380],[760,-400],[400,-300],[0,-250],[-250,-160]],TREX.l);for(let i=0;i<3;i++)khoi([[40+i*200,-420],[170+i*200,-420],[120+i*200,-220],[70+i*200,-200]],TREX.s);for(let i=0;i<10;i++)dot(-120+i*70,-60+30*(i%2),13,TREX.l)});for(let i=0;i<8;i++)poly([[-330+i*118,150+i*14],[-275+i*118,250+i*14],[-215+i*118,156+i*14]],'#fff6df');for(const[x,y]of[[-300,-90],[-180,-130]]){oval(x,y,40*ph*ph,58*ph,'#171c4a',.35);oval(x+8,y+14,24,34,'#0b0f30',.35)}done();
    for(let i=0;i<7;i++){const q=frac(n*1.05+i/7);g.save();fade(.7*sin(q*PI));cloud(1130-650*q,400+60*sin(i*2)+40*q,.35+.7*q,'#e8c2c8');g.restore()}
    const run=sin(n*7)>0?1:0;khoai(lerp(430,880,day)+dy2*day*.9-120*day,850,1.7,{look:[.9,-.4],mood:day>.5?-.8:1,open:.55*(1-day)+.15,tai:-1,rung:.7,rot:.16*day,lh:day>.3?[150,-128]:[-96,-150],rh:day>.3?[160,-84]:[120,-120]});tag(1500,985,'dài 12 mét',{p:s.on('mười hai mét',.4,.2),size:72,b:'#7a2f9a',r:0});done()}},

'tieng-no-muon'(s){const a=s.at('Cả khu rừng')-.25,b=s.at('tiếng ầm'),k=s.t,n=k-b+.1;
  if(k<a){ // cuộc đua quanh Trái Đất: địa chấn tới từ lâu, âm thanh vẫn còn đi
    const u=clamp(k/(a+.1));camera(960,540,1.02);bg('#ff9a4a','#c8354a','#5f1a4a','#2a0f3a');stars({n:60,a:.5});const cx=960,cy=2150,R=1500,P=q=>{const A=-PI/2+lerp(.5,-.42,q);return[cx+cos(A)*R,cy+sin(A)*R,A]};glow(cx,cy-R,900,'#ff8a3d',.5);dot(cx,cy,R+26,'#ffb04a55');dot(cx,cy,R,'#e8703a');dot(cx,cy,R-30,'#8a2f4a');dot(cx,cy,R-150,'#5f1f42');for(let i=0;i<22;i++){const A=-PI/2+(i-11)*.05;at(cx+cos(A)*R,cy+sin(A)*R,A+PI/2);if(i%3===0)cayChay(0,6,.3+.1*rand(i),'#5f1f42',i);done()}
    // vạch xuất phát: hố; đích: Chị Đại
    {const[x,y,A]=P(0);at(x,y,A+PI/2);khoi([[-150,14,1],[-110,-60],[-60,-20],[0,10],[60,-20],[110,-60],[150,14,1]],'#ff5a26');smoke(0,-10,{n:9,h:420,w:60,c:'#7a2a52'});done()}
    {const[x,y,A]=P(1);at(x,y,A+PI/2,.5);trex(-60,6,1,{look:[.8,.1],mood:.3,lid:.3,open:.15*(1+sin(k*3))});done()}
    // địa chấn: tia chớp đang ngồi đọc báo ở đích
    {const[x,y,A]=P(.8);at(x,y-8,A+PI/2,.95);box(-56,-52,112,52,'#6b2a5a',10);khoi([[14,-196,1],[-62,-92,1],[-12,-96,1],[-40,-20,1],[60,-126,1],[8,-124,1],[52,-196,1]],'#ffe26a');eyes(2,-140,11,{gap:2.3,look:[-.3,.7],lid:.4,lidc:'#ffe26a'});box(-70,-96,110,66,'#fff8e0',4);line(-15,-96,-15,-30,'#d9c090',4);for(let i=0;i<4;i++){box(-62,-86+i*14,40,5,'#b0909a');box(-8,-86+i*14,40,5,'#b0909a')}done()}
    // âm thanh: ba vòng cung lạch bạch
    {const q=lerp(.13,.62,u),[x,y,A]=P(q),w=k*9;at(x,y,A+PI/2,1.15);for(const d of[-1,1]){const f=[d*16-16*cos(w+(d>0?PI:0)),-max(0,sin(w+(d>0?PI:0)))*14];limb(d*12,-52,f[0],f[1],28,28,1,'#8a2f6a',10);oval(f[0]-8,f[1],17,8,'#5c1a4a')}for(let i=0;i<3;i++){g.beginPath();g.arc(60,-104,54+i*46,PI*.72,PI*1.28);pen(['#ffffff','#8fe3ff','#4fb0f0'][i],24-i*3)}dot(6,-104,46,'#ffffff');eyes(-4,-110,12,{gap:2.3,look:[-.7,.1],mood:.8});mouth(-6,-86,20,{open:.4+.3*sin(k*8)});path('M44-140Q56-124 44-114Q32-124 44-140','#8fe3ff');done();const gi=s.on('Gần ba tiếng',.4,.1);tag(x,y-330,`+ ${vn(max(1,floor(1+u*1.9)))} giờ`,{p:gi,size:64,b:'#7a1f5a',r:0})}
    done()}
  else{ // tiếng ầm: cả rừng rạp xuống
    const m=n>0?exp(-n*1.1):0,[p,q]=shake(n>0?46*exp(-n*2.2):0),ng=n>0?m*(.5+.25*sin(n*14)):0,rap=n>0?.95*outBack(n/.4)+.05*sin(n*9)*m:0,sat=n<0?smooth((k-a)/.5):0;camera(960-p,540-q,1.04+.08*m);rungXa('lua',{y:560,dx:260,mt:[300,220,70]});for(let i=0;i<8;i++){at(70+i*265,790,-rap*(.8+.35*rand(i)));i%2?cayCo(0,0,1.05,PAL.lua.m,PAL.lua.tr,{t:k,l:-40}):cayChay(0,0,1.15,PAL.lua.m2,i);done()}datCan('lua',800,{seed:5});
    if(n>-.1&&n<1.3){const X=2300-n*2600;for(let i=0;i<4;i++){g.save();fade(.8-i*.18);g.beginPath();g.arc(X+900+i*110,560,900,PI*.7,PI*1.3);pen(['#ffffff','#ffe9b0','#ffc27a','#ff9a4a'][i],44-i*9);g.restore()}}
    trex(560,960,1.06,{dir:1,lean:n>0?-.34*m*(1+.2*sin(n*20)):.03,dau:n>0?-.35*m:.12*sat,mood:1,look:n>0?[.9,0]:[.2,.5],open:n>0?.9*m+.1:.05,shut:n>0&&n<.5?1:undefined,fan:n>0?m:0,tay:n>0?[330,-430]:null});at(1340,940,ng*.3);baSung(0,-60*bump(n,0,.12,.14,.35),.86,{dir:-1,mood:1,open:n>0?.8*m:.1,look:[.2,-.3]});done();chimDat(960,1010-240*sin(clamp(n/1.1)*PI),1.25,{canh:n>0?.5+.5*sin(k*38):0,open:n>0?1:0,dir:-1});
    for(let i=0;i<30;i++){const q2=n>0?clamp(n*.9-.2*rand(i)):0;if(q2>0&&q2<1){at(lerp(1900+300*rand(i),-200,q2),200+700*rand(i+3)+80*sin(q2*9+i),q2*12+i);path('M0-26Q26-4 0 26Q-20 0 0-26',i%2?'#ffb52e':'#842748');done()}}
    if(n>0){at(1330,240,-.05,outBack(n/.25)*(1+.03*sin(k*40))*.86);for(let i=0;i<14;i++){const A=i/14*TAU;poly([[cos(A)*250,sin(A)*120],[cos(A+.2)*430,sin(A+.2)*215],[cos(A+.42)*250,sin(A+.42)*120]],'#ffe26a')}oval(0,0,300,150,'#ffe26a');text(0,4,'ẦM',190,{c:'#b8193a',w:900});done()}khungLa('lua',1,{kieu:1});done()}},

'song-vong-quanh'(s){const a=s.at('Bốn giờ')-.3,b=s.at('Hai ngày')-.3,c=s.at('gõ cửa')-.5,k=s.t;
  if(k<c){const u=k<a?.34*smooth(k/a):k<b?lerp(.34,.62,smooth((k-a)/1.2)):lerp(.62,1,smooth((k-b)/1)),R=470,X=860,Y=560,xo=-10-k*13;camera(960,540,lerp(1.1,1,smooth(k/2)));space({c:['#3a1040','#7a1f4a','#d9543a'],neb:['#ff7a3d','#7a2fb0'],dx:k*20});glow(X,Y,R*1.5,'#ffb04a',.5);diaCau(X,Y,R,{xoay:xo,cl:.5,atmo:'#ffd08a',ve(){for(let i=0;i<5;i++){const r=u*215-i*17;if(r>0){g.save();fade(1-i*.17);g.beginPath();g.ellipse(8,29,r,r*.86,0,0,TAU);pen(i%2?'#5fd8ff':'#ffffff',i?4.5:9);g.restore()}}dot(8,29,6,'#ff5a26');glow(8,29,22,'#ff8a3d',.9)}});
    // sóng nhô khỏi vành địa cầu, chạy vòng
    for(let i=0;i<5;i++){const A=-2.6+k*.75-i*.16;at(X+cos(A)*(R-4),Y+sin(A)*(R-4),A+PI/2,1-.13*i);khoi([[-90,8,1],[-70,-40],[-10,-86],[56,-78],[80,-46,1],[40,-54],[14,-30],[34,8,1]],i?'#5fc8f0':'#8fe8ff');dot(64,-62,13,'#fff');dot(40,-80,15,'#fff');dot(10,-86,13,'#fff');if(!i){eyes(-4,-44,9,{gap:2.3,look:[.6,0]})}done()}
    const g1=k<b?s.on('Bốn giờ',.4,.2):1,tx=k<b?'4 giờ':'2 ngày';dongHo(1580,560,190,{k:k<b?lerp(1.6,2.4,smooth((k-a)/1)):lerp(2.4,3.45,smooth((k-b)/.8)),lit:k<b?3:4});tag(1580,850,tx,{p:k<b?g1:clamp((k-b)/.35),size:92,b:'#1c6fb0'});done()}
  else{ // bờ biển có cánh cửa, con sóng lịch sự gõ
    const n=k-c,go=n>.35?abs(sin((n-.35)*9)):0,[p,q]=shake(n>.35?7*exp(-frac((n-.35)*9/PI)*5):0);camera(960-p,540-q,1.04);bg('#ffd98a','#ffb35a','#f2715a','#b03a5a');glow(1500,260,420,'#fff3c0',.8);dot(1500,260,90,'#fff3c0');clouds(5,{c:'#ffd9b0',y0:90,y1:300,s:.7});for(let i=0;i<3;i++)g.save(),g.translate(0,40*i),hills(560,['#d9546a','#b83f62','#8a2f58'][i],{amp:46,seed:i+4,dx:0}),g.restore();song(640,1100,'lam',{v:-1.5});bo('cam',[[1050,1200,1],[1010,980],[1130,860],[1400,800],[1800,790],[2200,800,1],[2200,1200,1]]);coBo([[1140,860],[1400,802],[1800,792],[2050,798]],'cam',{n:12});cayCo(1730,820,1.35,'#c95a4a','#7a2f52',{l:-70,t:k,sway:.06});
    // cửa gỗ có khung, chuông
    at(1310,830);box(-140,-430,280,440,'#8a3f3a',12);box(-116,-406,232,416,'#e8703a',6);box(-116,-406,60,416,'#f2934f',6);for(const y of[-370,-180])box(-84,y,168,150,'#c9552f',8),box(-84,y,168,20,'#a8402a',8);dot(84,-200,15,'#ffe26a');box(-160,-450,320,30,'#6b2a3a',8);box(-150,0,300,24,'#6b2a3a',6);if(n>1.2){}done();
    // sóng có tay
    const x=lerp(100,700,outBack(n/.45)),w=6*sin(k*4);khoi([[x-900,1200,1],[x-700,760],[x-380,560],[x-120,430+w],[x+110,420+w],[x+210,500,1],[x+90,520],[x+40,640],[x+120,800],[x+330,940],[x+330,1200,1]],'#1c6fd0');khoi([[x-900,1200,1],[x-640,840],[x-330,640],[x-100,520+w],[x+30,520+w],[x-10,660],[x+70,820],[x+280,960],[x+280,1200,1]],'#3f9ff0');for(let i=0;i<12;i++)dot(x-330+i*48,560-150*sin((i+2)/13*PI*.62)+w,24+12*rand(i),i%3?'#fff':'#d9f3ff');eyes(x-90,560+w,30,{gap:2.6,look:[.8,.1]});mouth(x-90,626+w,60,{smile:.9,open:.2});const hx=lerp(1080,1176,1-go),hy=600+30*go;limb(x+20,690,hx,hy,250,250,-1,'#5fc8f5',56);dot(hx+4,hy,46,'#8fe3ff');for(let i=0;i<3;i++)dot(hx+34,hy-28+i*26,15,'#c8f3ff');if(go<.25&&n>.35)for(let i=0;i<3;i++){const A=-.9+i*.6;line(1230+cos(A)*40,580+sin(A)*40,1230+cos(A)*90,580+sin(A)*90,'#fff3c0',10)}
    khoai(1560,866,.9,{dir:-1,look:[.8,-.2],mood:1,tai:-.5});done()}},

'ho-day'(s){const a=s.at('đá vụn')-.6,b=s.at('Bằng tòa nhà')-.35,k=s.t,u=lerp(.1,1,clamp((k-a+.4)/(b-a+.6))),H1=560,day=930,x0=520;
  // máy nhìn vào lòng hố, từng lớp đá vụn trút xuống
  camera(lerp(900,960,smooth(k/3)),lerp(500,540,smooth(k/3)),lerp(1.12,1,smooth(k/3)));bg('#ffc88a','#ff8f5a','#c8435a','#5f1f4a');glow(300,860,900,'#ffd34d',.5);for(let i=0;i<10;i++)dot(i*220-60+20*sin(k*.6+i),20+40*rand(i),150,'#4a1840');hatRoi(24,.6,{sp:.8});
  // vách hố bên trái, phải; bậc thang
  khoi([[-300,1300,1],[-300,170,1],[60,210],[130,360],[210,380],[260,560],[330,590],[380,800],[430,940],[430,1300,1]],'#6b2348');khoi([[-300,1300,1],[-300,210,1],[30,250],[90,400],[170,430],[215,600],[290,640],[340,840],[380,1300,1]],'#8a3352');khoi([[2300,1300,1],[2300,120,1],[1900,190],[1830,330],[1760,350],[1720,520],[1690,960],[1690,1300,1]],'#6b2348');khoi([[2300,1300,1],[2300,170,1],[1930,240],[1870,390],[1800,420],[1765,620],[1740,1300,1]],'#8a3352');giat(22,-60,300,330,600,'#a8475a',{w:60,h:8});box(-200,day,W+400,400,'#3f1436');giat(30,-60,day+30,W+120,140,'#5f1f4a',{w:90,h:9});for(let i=0;i<8;i++)glow(500+i*170,day+10,110,'#ff7a2a',.5);
  // tảng lớn lăn từ vách
  if(u<1)for(let i=0;i<4;i++){const q=frac(k*.45+i/4),X=i%2?lerp(60,560,q):lerp(1880,1500,q),Y=lerp(150,day-H1*u-30,q)-110*sin(q*PI*3)*(1-q);rock(X,Y,60+18*rand(i),{c:i%2?'#a84a5a':'#c9643f',seed:i+3,rot:q*9*(i%2?1:-1)})}
  // các lớp chồng lên nhau, giữa hai vách
  const L=['#c9543f','#e88a4a','#8a3f5a','#d9704a','#f2b05a','#a84a5a','#e0925a'],n=7,hh=H1/n;for(let i=0;i<n;i++){const q=clamp(u*n-i),y=day-i*hh;if(q<=0)continue;g.save();g.beginPath();g.rect(300,y-hh*q-14,1500,hh*q+16);g.clip();const pt=[];for(let j=0;j<=16;j++)pt.push([290+j*95,y-hh+9*sin(j*1.7+i*2)]);g.beginPath();g.moveTo(290,y+20);pt.forEach(p=>g.lineTo(...p));g.lineTo(1812,y+20);g.closePath();fill(L[i]);for(let j=0;j<34;j++){const X=330+rand(j+i*40)*1420,Y=y-hh*.5+(rand(j*3+i)-.5)*hh*.7;j%2?rock(X,Y,9+17*rand(j+i),{c:lite(L[i],.22),seed:j,rot:j}):box(X,Y,40,6,dark(L[i],.18),3)}g.restore()}
  const top=day-H1*u;for(let i=0;i<30;i++){const q=frac(rand(i)+k*(.9+.4*rand(i+3)));if(u<.995)rock(440+rand(i+7)*1250,lerp(-80,top,q*q),16+34*rand(i+2),{c:i%3?'#a84a5a':'#f2b05a',seed:i,rot:k*4+i})}if(u>0&&u<1)for(let i=0;i<8;i++){const q=frac(k*1.5+i/8);g.save();fade(.5*(1-q));dot(470+i*170,top-30*q,60+50*q,'#e8a07a');g.restore()}
  // chung cư bốn chục tầng mọc lên cạnh lớp đá, cùng chiều cao
  const v=outBack((k-b)/.7);if(v>0){const hT=H1*v;at(1370,day);g.save();g.beginPath();g.rect(-200,-900,400,900);g.clip();g.translate(0,H1-hT);box(-150,-H1,300,H1,'#fff0d0',6);box(60,-H1,90,H1,'#e0b89a');box(-164,-H1-14,328,22,'#d9446a',6);const N=20;for(let i=0;i<N;i++)for(let j=0;j<6;j++){const X=-136+j*46,Y=-H1+14+i*27;box(X,Y,34,17,(i*7+j*3)%5===0?'#ffd34d':'#4fa8d0',2);if(j%2===0)box(X-3,Y+17,40,5,'#d9446a')}box(-34,-46,68,46,'#8a3352',4);g.restore();for(const x of[-110,-20,90]){box(x-12,-H1*v-44,24,34,'#8fa4d8',4)}done();puff(1370,day,k-b,{c:'#e8a07a',r:260,n:10});
   khoi([[1130,day+4,1],[1150,day-60],[1180,day-60],[1200,day+4,1]],'#8a3352')}
  const p=s.on('một trăm ba mươi mét',.5,.2);if(p>0){const X=760,q=outCubic(p);line(X,day,X,day-H1*min(u,1)*q,'#ffffff',10);line(X-30,day,X+30,day,'#ffffff',10);line(X-30,day-H1*u*q,X+30,day-H1*u*q,'#ffffff',10);tag(X,day-H1/2,'130 mét',{p,size:92,b:'#7a1f4a'})}tag(1370,1010,'40 tầng',{p:s.on('bốn chục tầng',.4,.2),size:64,b:'#1c6fb0',r:0});done()}
});

// ==== src/50-ngay.js
// ===== NGĂN NGÀY: tro =====
KZ.enter({'mat-troi-nho':{type:'wipe',dir:'left',len:.5},'ai-che':{type:'wipe',dir:'up',len:.5},'lui-kim':{type:'push',dir:'right',len:.45},'cho-khac':{type:'iris',x:960,y:540,len:.6}});
// dữ liệu cho cảnh cuối và cảnh tua: vẽ lại một cảnh cũ tại giây t, không kiểm chữ
function canhCu(id,t){const sc=KZ.order.find(x=>x.id===id);if(!sc)return;const ck=KZ.check,T0=T;KZ.check=false;T=sc.start+t;g.save();_draw(sc,sc.start+t);g.restore();T=T0;KZ.check=ck}
KZ.film({
'con-dung'(s){vaoNgan(s,3,['#4a2450','#8a4a78'],()=>{const k=s.t,a=s.at('qua được đi')-.55,n=k-a,b=s.at('Bỏng lưng')-.1,sang=smooth((k-a+.6)/1.6),gu=n>0?exp(-n*1.6)*sin(n*30):0,[p,q]=shake(n>0?18*exp(-n*2.5):0);
    camera(960-p,lerp(600,530,sang)-q,lerp(1.18,1.02,sang));rungTrui('tro',{y:560,dx:160,mt:[1480,240+60*(1-sang),92],than:.8});dim(.5*(1-sang),'#1a1035');for(let i=0;i<4;i++)smoke(250+i*480,640,{n:9,h:520,w:46,c:'#7f6b8e',t:k+i*3,sp:.12,lean:90});datCan('tro',840,{seed:4,co:0});
    // đống tro phồng lên rồi vỡ ra: chị đứng dậy
    const u=n<0?1+.02*sin(k*5)*smooth((k-1.6)/1):0;if(n<.02){dongTro(900,985,560,330*u,'#a18a9f','#bfaabb');for(let i=0;i<9;i++)thon(560+i*90,960-40*rand(i),7,600+i*90+40*rand(i+2),900-90*rand(i),4,'#51406a');glow(940,800,170,'#ff7a2a',.35+.2*sin(k*4));
      const m=smooth((k-2.2)/.4);if(m>0){eye(1090,770,24*m,{look:[.4*sin(k*2),-.2],c:'#fff7d6',iris:'#3a1030',shut:blink(k,3)})}}
    else{const d=outBack(n/.5);trexNam(860,990,1.12,.9*(1-d),{c:{...TREX,s:'#d9705f'},mood:n>b-a?-.9:.1,lid:.3,look:[.6,.1],dau:.1*gu,lean:.05*gu,fan:.35*exp(-n)+.12*sin(k*9)*exp(-n*.5),open:.3*bump(k,b+.9,b+1.1,b+1.5,b+1.9),smile:0});
      const lx=700,ly=520;for(let i=0;i<3;i++)smoke(lx-120+i*120,ly+20*i-10,{n:8,h:330,w:24,c:'#cdbcc8',t:k*1.6+i*2,sp:.35,lean:-60});for(let i=0;i<7;i++){const X=lx-150+i*62,Y=ly+4+18*sin(i);glow(X,Y,34,'#ff6a26',.55+.35*sin(k*6+i))}dongTro(860,995,460,90,'#a18a9f','#bfaabb');puff(860,860,n,{c:'#cbb8c6',r:620,n:16,dur:1.5,rise:120});for(let i=0;i<34;i++){const z=clamp(n*1.1-.1*rand(i));if(z>0&&z<1){const A=-PI*rand(i+3);dot(860+cos(A)*620*z,760+sin(A)*520*z+420*z*z,14*(1-z)+4,i%2?'#cbb8c6':'#8b7590')}}}
    roi(70,{c:['#d9cbd4','#a894ac','#f0e4ea'],r:9,sp:.09});khungLa('tro',1,{kieu:1});done()},1.4)},

'mat-troi-nho'(s){const a=s.at('Nhìn lên')-.2,b=s.at('Mặt Trời hôm nay')-.25,c=s.at('Ngày mai')-.25,d=s.at('mờ hơn nữa'),k=s.t,ng=k<b?0:k<c?1:2,n0=[0,b,c][ng],n1=[b,c,s.d][ng],q=clamp((k-n0)/(n1-n0)),toi=[.05,.38,.7][ng]+(ng<2?.0:.12*smooth((k-d)/1));
  // ba ngày: Mặt Trời đi ba vòng, vòng sau mờ hơn vòng trước
  camera(960,540,lerp(1.02,1.07,s.p));const sk=mix;bg(sk('#e8a98a','#4a5070',toi),sk('#b9828f','#363c5c',toi),sk('#6f5a86','#1f2444',toi));for(let j=0;j<3;j++){g.save();g.translate(0,j*70);hills(700,sk(['#a3819c','#83698f','#64517c'][j],'#20284a',toi*.9),{amp:50,seed:j+3});g.restore()}for(let i=0;i<7;i++)cayChay(1000+i*160,900,.6+.25*rand(i),sk('#51406a','#161c38',toi),i+3);
  const A=lerp(-1.95,-.75,ng===0?lerp(.3,.7,q):lerp(.12,.95,q)),sx=1330+cos(A)*470,sy=700+sin(A)*500,R=[104,92,76][ng],cs=mix(['#ffe9a8','#f7b98a','#b98a9a'][ng],'#6a6a90',ng===2?.5*smooth((k-d)/.8):0);glow(sx,sy,R*[4.4,3,2][ng],cs,[.9,.55,.3][ng]);dot(sx,sy,R,cs);dot(sx,sy,R*.82,lite(cs,.22));
  // màn khói dày dần, trôi
  for(let j=0;j<3;j++){g.save();fade([.2,.42,.6][ng]*(j<=ng?1:.45));const c=sk(['#a5889c','#93788f','#83698a'][j],['#39416a','#2c3354','#242b4c'][j],toi);g.beginPath();g.moveTo(-200,-200);for(let i=0;i<=26;i++){const x=-200+i*92+(k*14*(j+1)%92);g.arc(x,120+j*105+34*sin(i*1.9+j),78+22*rand(i%9+j),PI,0,true)}g.lineTo(2400,-200);g.closePath();fill(c);g.restore()}
  const nh=smooth((k-a)/.6);trex(210,1500,2.1,{look:[lerp(.3,.75,nh),lerp(.4,-.85,nh)],dau:lerp(.1,-.22+.05*cos(A),nh),mood:lerp(-.6,.7,smooth((k-b)/.5)),lid:nh<.5?.3:0,open:ng===2?.18:0,c:{...TREX,c:sk('#3b4fb0','#26305f',toi*.8),d:sk('#28347f','#1a2148',toi*.8),l:sk('#6d86e0','#40508c',toi*.8),b:sk('#ffd9a3','#7f7896',toi*.8),s:sk('#ff6b5e','#7a4a6a',toi*.8),m:sk('#ffb25c','#7f6078',toi*.8)}});roi(60,{c:['#c8b8c8','#8f7fa0'],r:9,sp:.08});
  tag(1240,985,ng===0?'hôm qua':ng===1?'hôm nay':'ngày mai',{p:smooth(clamp((k-n0-.05)/.35)),size:70,b:['#c9643f','#7a4a86','#2f3a66'][ng],r:0});done()},

'bui-min'(s){const a=s.at('nhỏ hơn bề ngang')-.45,b=s.at('Kèm lưu huỳnh')-.15,c=s.at('Thứ nặng')-.3,k=s.t;
  if(k<a){ // cối xay khổng lồ nghiền đá thành bụi
    const[p,q]=shake(9);camera(960-p,540-q,lerp(1.06,1.14,k/a));bg('#6b3f6a','#a85a6a','#e89a6a');rays(960,520,{c:'#ffd9a0',a:.14});for(let i=0;i<8;i++)dot(i*280-60,60+30*rand(i),170,'#4f2c55');
    for(let i=0;i<7;i++){const z=frac(k*.8+i/7);rock(960+(rand(i)-.5)*420*(1-z*.6),lerp(-120,470,z),(80-30*z)*(.8+.4*rand(i+2)),{c:i%2?'#8a5a7a':'#c97a5a',seed:i,rot:k*3+i})}
    for(const d of[-1,1]){at(960+d*330,600,d*k*2.2);const N=14,P=[];for(let i=0;i<N*2;i++){const A=i/(N*2)*TAU,r=i%2?300:340;P.push([cos(A-.05)*r,sin(A-.05)*r],[cos(A+.05)*r,sin(A+.05)*r])}poly(P,'#3f3158');dot(0,0,280,'#5a4a78');dot(0,0,230,'#6f5d90');for(let i=0;i<6;i++){at(0,0,i/6*TAU);box(60,-12,160,24,'#5a4a78',12);done()}dot(0,0,70,'#3f3158');dot(0,0,34,'#ffd34d');done()}
    for(let i=0;i<70;i++){const z=frac(rand(i)+k*1.1),X=960+(rand(i+3)-.5)*(120+900*z);dot(X,680+420*z,(5+9*rand(i+6))*(1-z*.4),i%3?'#f0cfa6':'#c99a7a')}for(let i=0;i<6;i++){const z=frac(k*.7+i/6);g.save();fade(.5*(1-z));dot(960+(i-2.5)*200,960-60*z,110+60*z,'#e8c4a0');g.restore()}done()}
  else if(k<c){ // cạnh sợi tóc
    const n=k-a;camera(lerp(1010,960,smooth(n/1)),540,lerp(1.1,1,smooth(n/2)));bg('#3f8fa8','#7fd0c0','#ffe9b8');for(let i=0;i<14;i++)glow(rand(i)*W,rand(i+3)*H,120+80*rand(i+6),'#ffffff',.25);
    // sợi tóc phóng to: thân có vảy, chiếm một phần ba khung
    g.save();fade(.35);at(1700,540,-.3);box(-90,-1000,180,2100,'#5f3a3a');box(-60,-1000,40,2100,'#8a5240');done();g.restore();
    at(520,540,.16);const w=230;g.fillStyle=hgrad(-w,w,'#3a2030','#8a5240','#c98a5a','#6b3a38','#2a1626');g.fillRect(-w,-900,w*2,1900);for(let i=0;i<19;i++){const y=-880+i*104+((n*12)%104);g.beginPath();g.moveTo(-w,y);for(let j=0;j<=8;j++)g.lineTo(-w+j*w/4,y+34*sin(j/8*PI)+12*sin(j*2.7+i));pen('#2a162688',10);g.beginPath();for(let j=0;j<=8;j++){const X=-w+j*w/4,Y=y+12+34*sin(j/8*PI)+12*sin(j*2.7+i);j?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#ffd0a055',5)}done();
    tag(330,140,'sợi tóc',{p:s.on('sợi tóc',.4,.25),size:72,b:'#6b2a3a'});
    for(let i=0;i<9;i++){const X=900+(i%3)*330+130*rand(i)+26*sin(n*1.3+i),Y=150+floor(i/3)*300+130*rand(i+4)+26*cos(n*1.1+i*2);hatBui(X,Y,20+8*rand(i),0,{seed:i,mat:1})}for(let i=0;i<30;i++)dot(850+rand(i+20)*1050+14*sin(n+i),rand(i+33)*H,5+5*rand(i),'#d9b080');
    const m=k-b;if(m>0){const u1=outBack(m/.5),u2=outBack((k-s.at('bồ hóng')+.25)/.5);if(u1>0)hatBui(lerp(2200,1240,u1),360+14*sin(k*2),128,1,{look:[-.6,.1],open:.3,seed:2});if(u2>0)hatBui(lerp(2200,1580,u2),640+14*sin(k*2+1),138,2,{look:[-.6,-.2],seed:3});callout(1010,900,1130,770,'bụi đá',{p:0});if(u1>.5)tag(1240,560,'lưu huỳnh',{p:clamp(u1*2-1),size:58,b:'#a8701a',r:0});if(u2>.5)tag(1580,850,'bồ hóng',{p:clamp(u2*2-1),size:58,b:'#2c2442',r:0})}done()}
  else{ // thứ nặng rơi, thứ nhẹ ở lại
    const n=k-c,u=smooth(n/2.2);camera(960,540,1.02);bg('#5f4a78','#8f6f90','#d9a08f','#f7d0a8');for(let j=0;j<3;j++){g.save();g.translate(0,j*66);hills(700+j*50,['#a5889c','#83698f','#4a3a66'][j],{amp:54,seed:j+6});g.restore();if(j===1)for(let i=0;i<9;i++)cayChay(90+i*230,860,.7+.3*rand(i),'#64517c',i+3)}
    for(let i=0;i<15;i++){const q=clamp(n*1.1-.12*i),X=100+i*125,Y=lerp(-120,930+40*rand(i),q*q)-60*abs(sin(q*9))*(q>=1?0:0);if(q>0&&q<1){line(X,Y-150,X,Y-40,'#ffffff66',9)}rock(X,q>=1?940+40*rand(i):Y,44+26*rand(i),{c:i%2?'#8a5a7a':'#6b4a78',seed:i,rot:i+q*3});if(q>=1&&n*1.1-.12*i<1.5)puff(X,960,(n*1.1-.12*i-1)*.9,{c:'#c9a8b0',r:80,n:6,dur:.5})}
    const y=lerp(700,250,outCubic(n/1.8));hatBui(560,y+40+22*sin(k*1.6),120,0,{look:[.2,.8],open:.2});hatBui(960,y+22*sin(k*1.6+1),128,1,{look:[0,.8],seed:2});hatBui(1370,y+50+22*sin(k*1.6+2),122,2,{look:[-.2,.8],seed:3,open:.3});for(let i=0;i<60;i++){const X=frac(rand(i)+k*.02)*W,Y=lerp(600,60+400*rand(i+4),outCubic(n/1.6))+16*sin(k+i);dot(X,Y,5+7*rand(i+7),['#f0cfa6','#ffe04a','#4a3f66'][i%3])}done()}},

'ai-che'(s){const a=s.at('Chưa ngã ngũ')-.2,b=s.at('có nhóm vừa')-.2,c=s.at('lưu huỳnh ít hơn')-.2,k=s.t,co=inOut((k-c)/1.2),keo=lerp(0,.62,smooth(k/2.4))+.19*sin(k*2.6)*(k>a?1:.4);
  camera(960,540,lerp(1.08,1.01,smooth(k/3)));bg('#ffb27a','#f78a8a','#9a5fa8','#4a3a86');rays(960,330,{c:'#fff3c0',a:.2,sp:.02});glow(960,330,620,'#fff0b0',.8);sun(960,330,210,{halo:1.6});eyes(960,320,30,{gap:2.6,look:[.5*sin(k*2.2),.5],mood:1,bc:'#a8481a'});mouth(960,392,60,{smile:-.4,c:'#a8481a'});
  // ba tấm rèm, mỗi kẻ kéo một tấm
  const rem=(x0,x1,c1,c2)=>{const n=max(3,round(abs(x1-x0)/70)),W1=(x1-x0)/n;g.beginPath();g.moveTo(x0,-60);g.lineTo(x1,-60);for(let i=n;i>=0;i--)g.lineTo(x0+W1*i,690+18*sin(i*2.1+k*3));g.closePath();fill(c1);for(let i=0;i<n;i++)khoi([[x0+W1*(i+.12),-60,1],[x0+W1*(i+.5),-60,1],[x0+W1*(i+.55),660,1],[x0+W1*(i+.2),680,1]],c2)};
  box(-100,34,W+200,26,'#5f3a2a',13);const e0=lerp(80,860,keo),e2=lerp(1840,1060,keo*.92);rem(-120,e0,'#d9b083','#e8c9a0');rem(e2,2040,'#2c2442','#4a3f66');const wv=lerp(330,96,co),yv=lerp(690,300,co);if(k>.2){g.save();g.beginPath();g.rect(960-wv,-60,wv*2,yv+100);g.clip();g.save();fade(.88);const h1=lerp(-300,0,outBack(k/.9));g.translate(0,h1);for(let i=0;i<8;i++){const X=960-wv+i*wv/4;khoi([[X,-60,1],[X+wv/4+2,-60,1],[X+wv/4+2,yv+14*sin(i+k*3),1],[X,yv+14*sin(i-1+k*3),1]],i%2?'#e0ac24':'#ffe04a')}g.restore();g.restore()}
  for(let j=0;j<3;j++){g.save();g.translate(0,j*64);hills(850,['#a05f98','#7a4488','#4a2a68'][j],{amp:38,seed:j+2});g.restore()}
  const g1=.05*sin(k*6);const X0=e0-70,X2=e2+80;at(X0,770,-.12+g1);hatBui(0,0,170,0,{look:[.8,-.2],mood:-.7,open:.25+.2*sin(k*7)});done();limb(X0+90,730,e0-6,560,130,130,-1,'#b98f6a',30);limb(X0-60,720,e0-50,520,150,140,-1,'#b98f6a',30);
  at(X2,770,.12-g1);hatBui(0,0,170,2,{look:[-.8,-.2],mood:-.7,seed:3,open:.2+.2*sin(k*6+1)});done();limb(X2-90,730,e2+6,560,130,130,1,'#2c2442',30);limb(X2+60,720,e2+50,520,150,140,1,'#2c2442',30);
  const R=lerp(178,80,co),yy=lerp(840,900,co);if(co<=0||co>0){hatBui(960,yy-18*abs(sin(k*5))*(1-co),R,1,{look:co>.2?[0,.7]:[.6*sin(k*3),-.6],mood:co>.2?1:-.4,open:co>.2?.6:.2,seed:5});limb(960-R*.6,yy-R*.6,960-wv*.7,yv-40,190,190,1,'#d99a1c',lerp(28,14,co));limb(960+R*.6,yy-R*.6,960+wv*.7,yv-40,190,190,-1,'#d99a1c',lerp(28,14,co))}
  if(co>0&&co<1)for(let i=0;i<14;i++){const A=i/14*TAU,q=co;dot(960+cos(A)*(R+160*q),yy+sin(A)*(R+110*q),13*(1-q),'#ffe04a')}
  tag(960,160,'chưa ngã ngũ',{p:s.on('Chưa ngã ngũ',.4,.15)*(1-smooth((k-b)/.3)),size:80,b:'#f2245f'});tag(1000,1010,'2025: ít hơn ~5 lần',{p:s.on('ít hơn ước tính',.4,.2),size:62,b:'#a8701a',r:0});done()},

'lui-kim'(s){const a=s.at('lùi kim')-.25,b=s.at('Trái Đất vẫn quay')-.35,c=s.at('cứ mỗi phút')-.2,k=s.t;
  if(k<b){ // Đom đẩy kim lùi, vụ nổ bị hút ngược vào trong
    const u=inOut((k-a)/(b-a-.1)),kk=lerp(3.3,.06,u);camera(960,540,lerp(1.04,1.12,u));bg('#3a1f66','#6b3a8f','#e0708f');rays(960,520,{c:'#ffe9b0',a:.16,sp:-.12});for(let i=0;i<9;i++)laTo(i*245-30,1190,1.5,(i-4)*-.12,i%2?'#7a3a86':'#5c2a72');beDa(960,1010,1.7,{c:'#7a5ab8',m:'#2fc08a'});dongHo(960,520,420,{k:kk,lit:kk+.3});const[p,q,th]=giuaDH(kk,420),X=960+p*1.16,Y=520+q*1.16;
    for(let i=0;i<5;i++){const e=frac(k*1.3+i/5);g.save();fade((1-e)*u*(1-u)*4);ring(960,520,460*(1-e)+60,'#ffffff',14);g.restore()}dom(X+cos(th)*150,Y+sin(th)*150+20,.95,{dir:cos(th)>0?-1:1,look:[.8,.2],mood:-.4,open:.4,lh:[-70,30],rh:[104,10+8*sin(k*20)],glow:.9});done()}
  else{ // Trái Đất quay dưới đường bay của tảng đá
    const n=k-b,q=n*.09,X=900,Y=620,R=520,mn=max(0,k-c);camera(lerp(960,1010,smooth(n/3)),lerp(540,560,smooth(n/3)),lerp(1,1.1,smooth(n/3)));space({c:['#101a5a','#2a2a86','#6a3a9a'],neb:['#3f7fe0','#e0508a'],dx:-n*24});glow(X,Y,R*1.4,'#6fd0ff',.5);diaCau(X,Y,R,{xoay:-46+q*150,cl:.35,ve(){for(let i=0;i<9;i++){const x=8+(-i*7);dot(x,29,2.6,'#ffffff')}ring(8,29,9,'#ff3d6e',3);dot(8,29,4,'#ff3d6e')}});
    // mũi tên quay
    for(let i=0;i<3;i++){const e=frac(n*.5+i/3);g.save();fade(sin(e*PI)*.9);const x0=X-330+e*560,y0=Y-150+i*150;arrow(x0,y0,x0+130,y0,'#ffffff',15);g.restore()}
    const ox=X-.10*R,oy=Y+.29*R*1.0;g.setLineDash([26,20]);line(1760,40,ox+50,oy-52,'#ffe26a',8);g.setLineDash([]);const r=.5+.5*sin(n*4);ring(ox,oy,52+16*r,'#ffe26a',10);line(ox-90,oy,ox-30,oy,'#ffe26a',10);line(ox+30,oy,ox+90,oy,'#ffe26a',10);line(ox,oy-90,ox,oy-30,'#ffe26a',10);line(ox,oy+30,ox,oy+90,'#ffe26a',10);const dg=[-.72,.69];const tx=1640+20*sin(n),ty=130+14*sin(n*2);duoiLua(tx,ty,92,atan2(oy-ty,ox-tx),330);thienThach(tx,ty,100,{rot:n*.6,hot:.7,huong:2.2});
    tag(1500,900,'26 km mỗi phút',{p:s.on('hai mươi sáu',.4,.2),size:80,b:'#f2245f'});done()}},

'cho-khac'(s){const b=s.at('Có mô hình')-.3,c=s.at('mười ba phần trăm')-.45,k=s.t;
  if(k<b){ // muộn một tiếng: rơi xuống biển sâu
    const X=960,Y=640,R=560,u=smooth(k/1.7),t0=s.at('rơi trúng')-.1,n=k-t0;const[p,q]=shake(n>0?16*exp(-n*3):0);camera(960-p,540-q,lerp(1.12,1,smooth(k/2)));space({c:['#101a5a','#2a2a86','#6a3a9a'],neb:['#3f7fe0','#e0508a']});diaCau(X,Y,R,{xoay:-8+60*u,ve(){ring(8,29,8,'#ffffffaa',2.4);}});const kx=X-.30*R,ky=Y+.2*R;const e=clamp((k-t0+.75)/.75),tx=lerp(1700,kx,e),ty=lerp(-80,ky,e),h=atan2(ky+80,kx-1700);if(e<1){duoiLua(tx,ty,70*(1-.5*e),h,330);thienThach(tx,ty,76*(1-.5*e),{rot:k*2,hot:1,huong:h})}else{for(const[r,cc]of[[1,'#8fe3ff'],[.7,'#ffffff'],[.42,'#ffe26a']])blob(kx,ky-30,150*r*outBack(n/.4),cc,{seed:r*7,amp:.1});shock(kx,ky,n,{r:460,w:36});for(let i=0;i<18;i++){const z=clamp(n*1.2-.02*i);if(z>0&&z<1)dot(kx+cos(i)*260*z,ky-240*z*(1-z)*3+sin(i)*90*z,16*(1-z)+3,'#c8f3ff')}}
    dongHo(1610,760,130,{k:lerp(2.1,2.9,u),lit:3});tag(1610,945,'+ 1 giờ',{p:s.on('một tiếng',.4,.2),size:66,b:'#c9354a',r:0});done()}
  else{ // vòng quay may rủi: miếng 13% ở giữa cả hành tinh
    const n=k-b,dung=c+.35,v=k<dung?1:0,G=.135*TAU,den=smooth((k-s.at('đủ dầu'))/.8);const goc=k<dung?(k-b)*9-(k-b)*(k-b)*9/(2*(dung-b)):9*(dung-b)/2,A0=-PI/2-.13*PI-9*(dung-b)/2;camera(960,540,lerp(1.12,1,outCubic(n/1)));bg('#ffcf7a','#ff9a6a','#c84a86','#5f2a86');rays(960,560,{c:'#fff3c0',a:.22,sp:.05});for(let i=0;i<22;i++){const e=i/22*TAU+k*.3;dot(960+cos(e)*1000,560+sin(e)*600,22,i%2?'#ffe26a':'#ffffff')}
    softShadow(960,1010,420,40,.4);poly([[820,1010],[900,560],[1020,560],[1100,1010]],'#6b2a5a');box(760,1000,400,40,'#8a3a6a',14);dot(960,560,456,'#6b2a5a');for(let i=0;i<24;i++){const e=i/24*TAU;dot(960+cos(e)*438,560+sin(e)*438,11,(i+floor(k*6))%2?'#ffe26a':'#ffffff')}
    at(960,560,A0+goc);diaCau(0,0,418,{xoay:10,atmo:null,cl:.8});g.beginPath();g.moveTo(0,0);g.arc(0,0,418,0,G);g.closePath();fill(mix('#f0862a','#4a1c14',.75*den)+'f2');for(let i=0;i<9;i++){const a=G*rand(i+2),r=120+270*rand(i+5);path&&(g.save(),g.translate(cos(a)*r,sin(a)*r),g.rotate(PI/2+a),g.scale(1.9,1.9),path('M0-26Q22 4 0 20Q-22 4 0-26','#1a0a1e'),g.restore())}line(0,0,418,0,'#ffffff',9);line(0,0,cos(G)*418,sin(G)*418,'#ffffff',9);done();dot(960,560,44,'#ffe26a');dot(960,560,26,'#c84a86');
    // tảng đá là cái kim chỉ
    const gy=v?10*abs(sin(k*26)):0;at(960,70+gy,.03*sin(k*26)*v);poly([[-46,30],[0,120],[46,30]],'#ffe26a');thienThach(0,0,74,{hot:.4,huong:PI/2,rot:.4});done();
    if(den>0)for(let i=0;i<8;i++)smoke(760+i*56,220,{n:6,h:260,w:40,c:'#3a2040',t:k+i,sp:.3,lean:60*(i-4)/4});tag(1590,360,'13%',{p:s.on('mười ba phần trăm',.45,.1),size:150,b:'#f2245f'});tag(1590,520,'theo một mô hình',{p:s.on('mười ba phần trăm',.45,-.3),size:46,b:'#5f2a86',r:0});done()}},

'xui'(s){const a=s.at('Nhưng nghĩ')-.3,b=s.at('Chị Đại có khi')-.2,k=s.t,tan=s.t-(s.d-1.5),m=smooth((k-a)/.9)*(1-0);
  // nửa thật: rừng tro. nửa kia: bản khác của ngày hôm đó, chị vẫn đi dạo
  const that=()=>{rungTrui('tro',{y:560,dx:260,mt:[1480,240,70]});datCan('tro',840,{seed:4,co:0});trexNam(900,985,1.05,.42,{c:TRO,mood:.6,lid:.4,look:[.3,.7],dau:.2});roi(80,{c:['#e0d3dc','#a894ac'],r:9,sp:.09})};
  const v=max(0,k-a),x=lerp(300,1010,clamp(v/(s.d-a-1.4))),w=v*.86;const kia=()=>{rungXa('sang',{y:560,dx:260+v*60,mt:[1480,240,92]});lightShafts({n:6,a:.16,c:'#fff3c0',h:1000});thanBay(lerp(1800,700,s.p),200,.5,{dir:-1});baSung(1660-v*10,850,.62,{dir:-1,nhai:1,dau:.4});datCan('sang',840,{dx:v*30,seed:7});for(let i=0;i<4;i++)hoaMoc(300+i*430-v*30,930+20*(i%2),26,i%2?PAL.sang.hoa:'#fff');trex(x,985,1.05,{di:w,look:[.4+.4*sin(k*1.5),-.2],smile:1,mood:.2,dau:.08*sin(k*3)});for(let i=0;i<3;i++){const e=k*1.8+i*2;at(x+260+70*sin(e),250+60*cos(e*1.3),.3*sin(k*3+i));for(const d of[-1,1])oval(d*15*abs(sin(k*14+i)),-4,17*abs(sin(k*14+i))+2,21,['#ff5f8f','#ffe26a','#ffffff'][i]);box(-2,-14,4,26,'#2a1036',2);done()}};
  camera(960,540,1.02);that();if(m>0){const X=-300+2600*m*(1),E=tan>0?inOut(tan/1.1):0;g.save();g.beginPath();g.rect(-200,-200,W+400,H+400);g.clip();if(m<1){g.beginPath();g.moveTo(-200,-200);g.lineTo(X+120,-200);g.lineTo(X-160,1300);g.lineTo(-200,1300);g.clip()}if(E<1){if(E>0){ // tan thành từng ô tro
      g.beginPath();for(let i=0;i<24;i++)for(let j=0;j<14;j++){const r=rand(i*31+j*7)*.55+(1-i/24)*.4;if(E<r+.02)g.rect(i*82-20,j*80-20,84,82)}g.clip()}kia()}g.restore();if(m<1)line(X+120,-200,X-160,1300,'#fff6c8',18);if(E>0&&E<1)for(let i=0;i<60;i++){const q=clamp(E*1.5-rand(i)*.5);if(q>0&&q<1)box(rand(i+3)*W+120*q,rand(i+8)*H-260*q,34*(1-q),34*(1-q),i%2?'#d9cbd4':'#8b7590',4)}}
  khungLa(tan>0||m<.5?'tro':'sang',1,{kieu:1});tag(960,120,'chỉ lệch giờ',{p:s.on('chỉ lệch giờ',.4,.1)*(1-smooth(tan/.4)),size:76,b:'#f2245f'});done()}
});

// ==== src/60-thang.js
// ===== NGĂN THÁNG: tối, lạnh, đói =====
KZ.enter({'tat-bep':{type:'iris',x:960,y:300,len:.45},lanh:{type:'wipe',dir:'left',len:.6},'tiec-het':{type:'iris',x:960,y:760,len:.7},'khoai-an':{type:'push',dir:'up',len:.55},'nua-nam':{type:'wipe',dir:'right',len:.5},'chi-dai-nam':{type:'fade',len:.8,c:'#0c1830'}});
function lucLap(x,y,s,o={}){const {t=T,look=[.3,.2],mood=0,shut,open=0,lh,rh,mu=1,tap=1,c='#5fcf5a',d='#36964a'}=o;at(x,y,0,s);softShadow(0,4,76,13,.35);const b=2*sin(t*2.4+x);for(const e of[-1,1])limb(e*24,-26,e*28,-4,14,14,1,d,16),oval(e*32,-3,20,9,'#1f5f3a');oval(0,-92+b,84,72,d);oval(-3,-96+b,80,67,c);for(let i=0;i<3;i++){box(-58+i*42,-62+b,34,8,d,4);box(-58+i*42,-50+b,34,8,d,4)}oval(-38,-134+b,20,10,lite(c,.5),-.5);if(tap){khoi([[-46,-78+b,1],[46,-78+b,1],[54,-28+b],[0,-20+b],[-54,-28+b]],'#fff6e6');curve(-46,-78+b,-70,-92+b,-80,-104+b,'#fff6e6',6);curve(46,-78+b,70,-92+b,80,-104+b,'#fff6e6',6)}
  eyes(0,-112+b,14,{gap:2.6,look,mood,shut,bc:'#1f5f3a'});mouth(0,-88+b,26,{open,smile:mood>0?-.4:.7,c:'#1f5f3a'});const L=lh||[-92,-60+b],R=rh||[92,-60+b];limb(-70,-92+b,L[0],L[1],42,42,1,d,15);limb(70,-92+b,R[0],R[1],42,42,-1,d,15);if(mu){path(`M-40 ${-152+b}q-26-50 14-58q26-34 52 0q42 6 16 58z`,'#ffffff');box(-40,-160+b,82,18,'#e0e8f8',6)}done()}
KZ.film({
'giua-trua'(s){vaoNgan(s,4,['#101c3a','#24406e'],()=>{const k=s.t,a=s.at('giữa trưa')-.2,b=s.at('Chị Đại căng')-.2,c=s.at('Mà xưa nay')-.15,z=inOut((k-b)/.9);const N={c:'#1c2a52',d:'#121c3c',l:'#2f4476',b:'#33426a',s:'#3a3560',m:'#353a66'};
    if(z<1){camera(960,540,lerp(1,1.25,z));rungTrui('toi',{y:560,dx:90,mt:null});dim(.42,'#0a1430');
      const q=smooth((k-1)/1);glow(1330,230,300,'#9fc4f0',.38);dot(1330,230,74,'#7fa4d8');dot(1330,230,60,'#a8c8ee');for(let j=0;j<2;j++){g.save();fade(.5);g.beginPath();g.moveTo(-200,-200);for(let i=0;i<=26;i++)g.arc(-200+i*92+(k*12*(j+1)%92),110+j*110+30*sin(i*1.9+j),80+20*rand(i%9+j),PI,0,true);g.lineTo(2400,-200);g.closePath();fill(j?'#16264a':'#1f3560');g.restore()}
      datCan('toi',850,{seed:3,co:0});dim(.3,'#0a1430');trex(560,985,1.05,{c:N,shut:1,mood:0});baSung(1420,960,.7,{dir:-1,shut:1,c:{c:'#24345c',d:'#18254a',l:'#33497a',b:'#3f527f',f:'#352f5c',f2:'#46507f'}});
      // mắt sáng lên trong bóng tối
      const m=k>1.9;if(m){at(560+212*1.05,985-548*1.05);at(62*1.05,-66*1.05);eye(0,0,26,{look:[.7*sin(k*1.4),-.1],c:'#fff7d6',shut:blink(k,1)});done();done()}if(k>2.3)eye(1420-272*.7+4,960-306*.7-2,17,{look:[.5*sin(k*1.1+1),0],c:'#fff7d6',shut:blink(k,4)});if(k>2.7){for(const e of[0,52])eye(1010+e,960,20,{look:[.6*sin(k*2),-.4],c:'#fff7d6',shut:blink(k,6)})}
      roi(50,{c:'#7f9dc4',r:8,sp:.07,a:.7});khungLa('toi',1,{kieu:1});dim(.12,'#0a1430');done();const g1=s.on('giữa trưa',.4,.1);if(g1>0){tag(330,170,'12 giờ trưa',{p:g1*(1-smooth((z-.005)/.06)),size:72,b:'#35589a'})}}
    if(z>0){g.save();g.beginPath();g.rect(-20,1100*(1-z)-20,W+60,H+100);g.clip();const n=k-b,tim=k<c?1:0,[p,q]=[6*sin(k*1.7),4*cos(k*1.3)];camera(960+p,540+q,1.02);bg('#16264a','#1f3560','#101c3a');for(let i=0;i<9;i++)cayChay(60+i*240,1150,1.6+.4*rand(i),'#142344',i+3);for(let i=0;i<7;i++)glow(200+i*280,300+60*sin(i),320,'#2f4a7c',.35);
      const ta=tim?[270+34*sin(k*8),-372+30*cos(k*7)]:[262,-318];trex(360,1880,2.75,{c:{...N,c:'#26386a',d:'#18254c',l:'#3d5690'},tay:ta,shut:0,dau:tim?.30+.05*sin(k*3):.02,look:tim?[.3+.3*sin(k*5),.9]:[.8,-.05],mood:tim?.9:-.7,lid:tim?0:.45,open:0});
      roi(40,{c:'#7f9dc4',r:11,sp:.09,a:.7,seed:9});if(!tim){const e=smooth((k-c-.5)/.4);for(let i=0;i<3;i++)if(e>0)dot(1330+i*62,170,17*outBack(clamp(e*3-i)),'#a8c8ee')}else for(let i=0;i<2;i++){const e=frac(k*.8+i*.5);g.save();fade(sin(e*PI));text(1480+130*i,190-50*e,'?',130,{c:'#a8c8ee',w:900,qa:false});g.restore()}
      khoai(1730,1050,1.15,{dir:-1,look:[.8,-.8],mood:.8,c:{c:'#46507f',d:'#2f3a66',l:'#5a6898',b:'#7f8db8',n:'#6a6a98'}});done();g.restore()}},1.4)},

'tat-bep'(s){const a=s.at('ngừng nấu ăn')-.05,b=s.at('Theo một')-.2,c=s.at('Bếp chung')-.3,e=s.at('đóng cửa')-.25,k=s.t,on=1-smooth((k-a)/.35),[p,q]=shake(k>a&&k<a+.4?8:0);
  // bên trong một chiếc lá: gian bếp của lục lạp
  camera(960-p,540-q,lerp(1.06,1,smooth(k/3)));const M=(x,y)=>mix(y,x,on);bg(M('#9ae06a','#22406a'),M('#c8f08a','#2f527f'));for(let i=0;i<14;i++)for(let j=0;j<6;j++){const x=i*150+(j%2)*75-60,y=j*120+20;khoi([[x-66,y-30],[x,y-58],[x+66,y-30],[x+66,y+32],[x,y+56],[x-66,y+32]],M((i+j)%3?'#8fd860':'#a5e874',(i+j)%3?'#2a4a78':'#31557f'))}for(let i=0;i<5;i++)curve(-60,140+i*170,900,40+i*170,1990,190+i*170,M('#d8f8a0','#3a608f'),i===2?26:10);
  // giếng trời: nắng rọi rồi tắt
  if(on>0){g.save();fade(on);poly([[760,-60],[1160,-60],[1420,900],[500,900]],vgrad(-60,900,'#fffbd0cc','#fff3a022'));g.restore()}box(720,-30,480,64,M('#fff8c0','#5a7fa8'),16);for(let i=0;i<4;i++)box(730+i*120,-30,8,64,M('#7fc050','#1f3a60'));glow(960,20,360,'#fffbd0',on);
  box(-60,820,W+120,360,M('#d98a4a','#3f4468'));for(let i=0;i<12;i++)box(-40+i*170,826,150,16,M('#f0b06a','#55608c'),8);
  // bếp dài: ba nồi đường
  box(170,640,1580,200,M('#fff0d0','#5f7398'),18);box(170,640,1580,36,M('#e8604a','#48507c'),12);for(let i=0;i<3;i++){const x=440+i*520;for(let j=0;j<3;j++)dot(x-60+j*60,740,20,M('#e8604a','#48507c')),line(x-60+j*60,740,x-60+j*60+(on>.5?0:14),740-(on>.5?15:0),'#fff',5);if(on>0){g.save();fade(on);for(let j=0;j<5;j++)flame(x-72+j*36,640,.42,{seed:i+j,c:['#3f9ff0','#8fe3ff','#ffffff']});g.restore()}const nh=on*4*sin(k*22+i);box(x-110,500+nh,220,116,M('#c84a5a','#5a6288'),18);box(x-126,490+nh,252,24,M('#e8707a','#7a84ac'),10);for(const d of[-1,1])box(x+d*130-14,528+nh,28,40,M('#8a2a3a','#3f4668'),8);
    if(on>0){for(let j=0;j<6;j++){const z=frac(k*.9+j/6+i*.2);g.save();fade(on*sin(z*PI));poly(Array.from({length:6},(_,m)=>{const A=m/6*TAU+z*3;return[x-70+j*28+cos(A)*18,470-230*z+sin(A)*18]}),j%2?'#ffffff':'#ffd34d');g.restore()}}else if(k<a+2.6){smoke(x,486,{n:5,h:190,w:20,c:'#7f94b8',t:k+i})}else{for(let j=0;j<3;j++)line(x-110,560,x-150-j*20,520+j*40,'#a8bcd8',2)}}
  // các đầu bếp lục lạp
  const mood=on>.5?0:1,xg=k>c;for(let i=0;i<4;i++){const x=[180,700,1220,1740][i],dy=on*10*abs(sin(k*7+i)),nh=k>b?1:0;const gap=clamp((k-c-.12*i)/.5),X=x+(i<2?-1:1)*0;lucLap(X,1010-dy,1.55,{mood,look:on>.5?[i%2?.5:-.5,-.1]:k<b?[0,-.9]:[0,.4],open:on>.5?.35+.3*abs(sin(k*6+i)):k<a+1.2?.6:0,shut:nh&&frac(k*.3+i*.27)<.35?1:undefined,mu:gap<.6?1:0,tap:gap<.6?1:0,c:M('#5fcf5a',i%2?'#8fae5a':'#7f9f5a'),d:M('#36964a','#56743f'),lh:on>.5?[-98,-120-20*sin(k*8+i)]:gap>.6?[-20,-54]:[-80,-40],rh:on>.5?[98,-130+20*sin(k*8+i)]:gap>.6?[24,-54]:[80,-40]});if(gap>.6)box(X-46,936,92,36,'#e8eef8',6)}
  // cuốn lịch tường lật từng tháng
  const li=outBack((k-b+.3)/.5)*(1-smooth((k-c+.1)/.35));if(li>0){const t2=s.at('gần hai năm')+.35,m=clamp((k-b)/(t2-b))*21,n=floor(m),f=frac(m);at(960,40,.02*sin(k*2),li);line(-60,-60,-90,70,'#d8e4f4',6);line(60,-60,90,70,'#d8e4f4',6);box(-170,60,340,330,'#0f1d3a55',16);box(-180,50,340,330,'#ffffff',16);box(-180,50,340,84,'#c9354a',16);box(-180,100,340,34,'#c9354a');for(const x of[-110,-10,90])box(x-7,34,14,42,'#a8bcd8',7);if(n<21){text(-10,96,'THÁNG',44,{c:'#fff',w:900,qa:false});text(-10,256,String(n+1),170,{c:'#2a3a66',w:900,qa:false});if(f<.9){at(-10,134,0,1,1-1.9*f);box(-170,0,340,244,f<.5?'#ffffff':'#dfe6f2',12);if(f<.5)text(0,122,String(n+1),170,{c:'#2a3a66',w:900,qa:false});done()}}else text(-10,250,'gần\n2 năm',88,{c:'#c9354a',w:900,line:1.05,qa:k>t2+.1&&k<c-.2});done();for(let i=0;i<5;i++){const e=frac(m*.33+i/5);if(n<21){at(960+(i%2?1:-1)*(120+520*e),330+520*e*e-160*e,e*5);box(-60,-46,120,92,'#eef2fa',6);line(-34,-10,34,-10,'#b8c4dc',8);done()}}}
  if(k>e-.4){const z=outBack((k-e+.35)/.5),x=960,y=lerp(-260,290,z);line(x-150,-60,x-150,y-90,'#d8e4f4',7);line(x+150,-60,x+150,y-90,'#d8e4f4',7);at(x,y-90,.06*sin(k*4)*exp(-(k-e)));box(-270,0,540,190,'#8a4a3a',18);box(-250,18,500,154,'#fff0d0',12);text(0,96,'ĐÓNG CỬA',84,{c:'#c9354a',w:900});done()}
  dim(.16*(1-on),'#0a1226');done()},

'lanh'(s){const a=s.at('mười lăm độ')-.5,b=s.at('hai mươi tám')-.5,c=s.at('Xứ của')-.4,d=s.at('đóng băng')-.4,k=s.t,L=k<b?.5*smooth((k-a)/.7):lerp(.5,.93,smooth((k-b)/.7)),bang=clamp((k-.5)/(d+.6)),z=smooth((k-c)/1.1);
  camera(lerp(960,930,z),lerp(530,570,z),lerp(1.02,1.07,z));rungTrui('lanh',{y:500,dx:220,mt:null});glow(420,190,260,'#d8ecff',.4);dot(420,190,60,'#b8d4f0');for(let j=0;j<2;j++){g.save();fade(.45);g.beginPath();g.moveTo(-200,-200);for(let i=0;i<=26;i++)g.arc(-200+i*92+(k*12*(j+1)%92),70+j*90+30*sin(i*1.9+j),80+20*rand(i%9+j),PI,0,true);g.lineTo(2400,-200);g.closePath();fill(j?'#2f7a9c':'#4a9ab4');g.restore()}
  bo('lanh',[[-300,700,1],[100,690],[600,720],[1200,700],[1800,690],[2300,700,1],[2300,1300,1],[-300,1300,1]]);giat(30,-50,740,W+100,300,'#c8dcea',{w:90,h:9});
  // cây cọ bị băng bò từ gốc lên ngọn
  for(const[x,y,sc,l,i]of[[260,790,1.35,90,1],[640,770,1.05,-60,2]]){cayCo(x,y,sc,mix('#3f8f7a','#5f8fae',bang),'#5a4a70',{l,t:k*(1-bang),sway:.05,n:9});const h=clamp(bang*1.5-.1*i);if(h>0){at(x,y,0,sc);for(let j=0;j<12;j++){const e=j/12;if(e<h){const P=quad([2,0],[8+l*.2,-240],[l,-430],e);khoi([[P[0]-26+e*10,P[1]+22],[P[0]-22+e*8,P[1]-22],[P[0]+22-e*8,P[1]-26],[P[0]+28-e*10,P[1]+20]],j%2?'#d8f2ffcc':'#a8d8f4cc')}}if(h>.9)for(let j=0;j<9;j++){const A=-PI/2+(j-4)*.42,q=clamp((h-.9)*10),X=l+cos(A)*150,Y=-436+sin(A)*120+46;poly([[X-9,Y],[X+9,Y],[X,Y+70*q]],'#e8f8ff')}done()}}
  // ao đóng băng, cá sấu nằm im chìa mũi
  oval(1180,900,640,150,'#2f5f8c');oval(1180,896,622,138,mix('#4a8fc0','#a8d8f0',bang));if(bang<1)for(let i=0;i<3;i++){const e=frac(k*.5+i/3);g.save();fade((1-e)*(1-bang));g.beginPath();g.ellipse(1180,900,200+400*e,30+90*e,0,0,TAU);pen('#e8f8ff',5);g.restore()}
  g.save();g.beginPath();g.rect(300,300,1700,618);g.clip();caSau(1130,lerp(925,952,smooth(k/3)),1.22,{look:[.3+.4*sin(k),-.5],shut:k>d+.4?1:undefined,open:0,c:mix('#4f9a5f','#5f8f9a',bang),d:mix('#2f6e50','#3f687f',bang),b:'#c8d8c0'});g.restore();
  // mặt băng khép dần quanh mõm
  const o=clamp((k-c)/(d+.7-c));for(let i=0;i<18;i++){const A=i/18*TAU,r=lerp(1.35,.98,outBack(clamp(o*1.7-.7*rand(i)))),X=1180+cos(A)*560*r,Y=912+sin(A)*104*r;if(o>0){at(X,Y,A*.3,1,.6);poly([[-88,10],[-50,-34],[30,-46],[86,-12],[60,36],[-30,42]],i%2?'#e8f8ff':'#c4e6f8');line(-40,-10,30,-24,'#ffffff',5);done()}}if(o>.8){for(let i=0;i<5;i++)poly([[640+i*250,960],[664+i*250,900-30*rand(i)],[690+i*250,962]],'#ffffff')}for(let i=0;i<3;i++){const e=frac(k*.5+i/3);g.save();fade(.6*(1-e));dot(1560+60*e,800-120*e,16+30*e,'#e8f4ff');g.restore()}
  // nhiệt kế to, cột đỏ tụt
  const X=1560,Y0=150,Y1=560;at(0,0);box(X-54,Y0-60,108,Y1-Y0+110,'#e8f4ff',54);dot(X,Y1+70,92,'#e8f4ff');box(X-26,Y0-24,52,Y1-Y0+60,'#7f9dc0',26);const y=lerp(Y0,Y1-30,L);box(X-26,y,52,Y1-y+60,mix('#f2445f','#6a7fe0',L),20);dot(X,Y1+70,68,mix('#f2445f','#6a7fe0',L));for(let i=0;i<8;i++)line(X+30,Y0+i*62,X+52,Y0+i*62,'#5a7aa5',6);eyes(X,Y1+60,17,{gap:2.6,look:[-.6,0],mood:L,bc:'#1f2f5c'});mouth(X,Y1+98,34,{smile:-.5*L+.1});done();
  tag(1290,lerp(Y0,Y1-30,.42),'tụt 15 °C',{p:s.on('mười lăm độ',.4,.2),size:66,b:'#5a6fd0',r:0});tag(1290,lerp(Y0,Y1-30,.93),'tụt 28 °C',{p:s.on('hai mươi tám',.4,.2),size:66,b:'#3a4aa0',r:0});roi(80,{c:['#ffffff','#c8e0f4'],r:9,sp:.13,dx:-.06});khungLa('lanh',1,{kieu:1});done()},

'ba-sung'(s){const a=s.at('Cây chết trước')-.2,b=s.at('Rồi tới')-.2,c=s.at('vốn phải ăn')-.2,k=s.t,qu=smooth((k-(s.d-2.1))/1.3),heo=smooth((k-a)/1.5);
  camera(lerp(900,1010,smooth((k-b)/2)),lerp(500,560,smooth((k-b)/2)),lerp(1.02,1.12,smooth((k-b)/2)));rungTrui('heo',{y:540,dx:330,mt:[380,230,70]});for(let i=0;i<5;i++)rays(380,230,{n:5,a:.02,c:'#ffe8d0'});datCan('heo',820,{seed:11,co:0});
  // hàng dương xỉ héo từng khóm, lá cuối cùng rơi
  for(let i=0;i<4;i++){const h=smooth((k-a-.28*i)/.8);at(170+i*430,880+20*(i%2),.0,1,1-.62*h);duongXi(0,0,1.0,{a:mix('#2f7f78','#4a4a66',h),b:mix('#5fb080','#6b6480',h),seed:i+2,sw:.05*(1-h),cu:.9+1.1*h});done()}
  // cây hoa cuối cùng: đứng sát mõm Ba Sừng
  const x=1400,y=930,cay=lerp(0,.5,heo);thon(x,y,20,x-30,y-230,10,'#5a4a68');thon(x-30,y-230,10,x-110,y-330,4,'#5a4a68');thon(x-24,y-190,8,x+70,y-300,4,'#5a4a68');for(let i=0;i<5;i++){const q=clamp((k-a-.2-i*.42)*.8),X0=[x-120,x-70,x-20,x+40,x+76][i],Y0=[y-330,y-290,y-250,y-270,y-300][i];if(q<1){at(X0+60*sin(q*7)*q,Y0+q*q*330+60*q,q*5);path('M0-30Q30-6 0 30Q-26 0 0-30',mix('#7fc070','#a8805a',min(1,q*2+heo*.6)));done()}}
  const gam=bump(k,b+.3,b+.8,s.d-2.1,s.d-1.6);
  // Ba Sừng: gầy, rũ, gặm cành trơ rồi khuỵu chân trước
  at(760,960+18*qu,.0);g.translate(-60,0);at(-150,0,.10*qu);baSung(150,34*qu,1.12,{dau:.18+.22*gam+.42*qu,nhai:gam,mood:1,look:[.5,lerp(.1,.7,qu)],shut:qu>.75?1:qu>.2?.55:undefined,c:{c:mix('#ff9d42','#b98a6a',.55),d:mix('#d9622f','#8a5f5a',.55),l:mix('#ffc56e','#c8a88a',.55),b:'#e8d4b8',f:mix('#f2447f','#a86a80',.5),f2:mix('#ffd34d','#c8b080',.5)}});done();done();if(gam>.5)for(let i=0;i<4;i++){const e=frac(k*1.8+i/4);dot(1210+60*e*(i-1.5),760+200*e*e,6*(1-e)+2,'#5a4a68')}
  if(qu>0)puff(1010,960,(k-(s.d-1.4)),{c:'#c8dcea',r:240,n:11});
  chimDat(1395,1024,1.15,{dir:-1,look:[.7,-.4],di:null,mo:.7*max(0,sin(k*2.4))});roi(80,{c:['#ffffff','#c8dcea'],r:10,sp:.1});khungLa('heo',1,{kieu:1});done()},

'tiec-het'(s){const a=s.at('vì đồ ăn')-.2,b=s.at('Rồi tiệc hết')-.35,c=s.at('và chẳng ai')-.2,k=s.t,het=smooth((k-b)/.6),an=clamp((k-.8)/(b-.8));
  // bữa tiệc trên phiến đá: đồ ăn vơi dần thành xương
  camera(960,lerp(560,540,s.p),lerp(1.1,1.02,smooth(k/2.4)));const M=(x,y)=>mix(x,y,het);bg(M('#6a4a80','#24395c'),M('#a85f80','#3a5578'),M('#4a356a','#172a4e'));for(let j=0;j<2;j++){g.save();g.translate(0,j*60);hills(540,M(['#7f4a7c','#5f3a6c'][j],['#38587f','#28426a'][j]),{amp:50,seed:j+3});g.restore()}for(let i=0;i<9;i++)cayChay(60+i*235,650,.85+.3*rand(i),M('#4a2c5c','#1f3558'),i+8);
  // dây đèn: vài con đom đóm? không, là than hồng treo trên cành
  g.save();for(let i=0;i<13;i++){const x=i*160,y=150+70*sin(i/12*PI*3)**2;if(i)curve(x-160,150+70*sin((i-1)/12*PI*3)**2,x-80,y+40,x,y,M('#3a2450','#142543'),6);glow(x,y+14,70,'#ff9a3d',.7*(1-het));dot(x,y+14,15,M('#ffc93d','#3a4a6c'))}g.restore();
  g.save();g.fillStyle=M('#8a5a86','#56749a');g.fillRect(-200,640,W+400,700);g.restore();giat(40,-50,660,W+100,400,M('#a8709a','#7f9dba'),{w:90,h:9});
  const ngu=(x,y,sc,o)=>trexNam(x,y,sc,.1,o),vui=(1-het);
  const T2={c:'#2f9f8f',d:'#1c6f70',l:'#7fd8c0',b:'#ffe9b8',s:'#ffb25c',m:'#ffd98a'},T3={c:'#b0508f',d:'#7a3470',l:'#e08fc0',b:'#ffe0c8',s:'#ffd34d',m:'#ff8a7a'};
  const nh=(p)=>vui*abs(sin(k*6+p));trex(1610,870-14*nh(2),.68,{dir:-1,c:T3,dau:lerp(.18+.3*max(0,sin(k*4+2)),.5,het),open:vui*(.2+.5*max(0,sin(k*8+1))),mood:het?1:.2,look:[.4,.7],smile:vui,tay:[300,-330]});
  trex(600,1000-10*nh(4),1.04,{dau:lerp(.1+.12*sin(k*5),k>c?-.02:.42,het),open:vui*(.3+.4*max(0,sin(k*8+3))),mood:het?.9:-.2,look:k>c?[.9,-.2]:[.3,.7],smile:vui,tay:lerp(0,1,het)>.5?[262,-318]:[300,-420+20*sin(k*8)]});
  // bàn đá, mâm, đùi thịt → xương
  oval(1060,985,700,86,M('#4a2c5c','#2a4670'));oval(1060,962,690,80,M('#c98a8a','#a8c4dc'));oval(1060,956,650,66,M('#e0a898','#c4dcec'));const n=9;for(let i=0;i<n;i++){const x=600+i*115,y=948+26*sin(i*1.9),q=clamp(an*n*1.0-((i*5)%n));at(x,y,.3*sin(i*3),.85);box(-10,-60,20,70,'#fff6e0',9);for(const d of[-1,1])dot(d*9,-62,12,'#fff6e0');const u=1-q;if(u>.02){oval(0,8,54*u,42*u,'#a8482f');oval(-6,2,44*u,33*u,'#d9703f');oval(-16,-8,15*u,8*u,'#ffb080',-.5)}else for(const d of[-1,1])dot(d*9,14,12,'#fff6e0');if(u>.3&&vui>.5)curve(-20,-66,-8,-90,-20,-112+6*sin(k*4+i),'#ffffff88',6);done()}
  // nắp mâm mở ra: trống trơn
  const m=k-c;if(m>-.1){const z=outBack((m+.1)/.4);oval(1210,900,170*z,34*z,'#dfe8f4');oval(1210,894,140*z,24*z,'#ffffff');const l=smooth((m-.5)/.4);at(1210+150*l,890-190*l,.6*l,z);path('M-140 0C-140-150 140-150 140 0Z','#b8c8dc');path('M-120-8C-116-120 0-128 30-124C-50-110-84-60-88-8Z','#e8f0fa');dot(0,-124,17,'#8fa4c4');done();if(l>.4){for(let i=0;i<3;i++){const e=frac(k*.6+i/3);g.save();fade(sin(e*PI)*.8);curve(1190+i*20,870-50*e,1200+i*20,850-50*e,1190+i*20,830-50*e,'#ffffff',5);g.restore()}boCanh(1210,896,.55,{look:[.5,-.4]})}}
  roi(50*1,{c:'#d8e4f4',r:8,sp:.09,a:.3+.6*het});khungLa('toi',1,{kieu:1});vignette(.25);done()},

'to-xac'(s){const a=s.at('thú bốn chân')-.6,b=s.at('gần như không')-.3,c=s.at('Trừ vài anh')-.5,k=s.t;
  // cổng giới hạn chiều cao như hầm gửi xe: hai mươi lăm ký
  const px=lerp(0,760,inOut((k-a+.3)/1.6))+lerp(0,420,smooth((k-c)/1)),P=x=>x-px;camera(960,540,1.02);rungTrui('reu',{y:520,dx:px*.6,mt:[300,200,60]});datCan('reu',820,{dx:px,seed:13,co:0});if(px>300)datCan('reu',820,{dx:px-2700,seed:13,co:0});
  // mấy con to đứng ì, mờ thành bóng
  const mo=smooth((k-b)/1.4),A=1-.86*mo;g.save();fade(A);trex(P(420),960,1.12,{mood:.8,look:[.7,.1],dau:.06*sin(k*2),lid:.2,fan:.1,open:.12*(1+sin(k*4))});g.restore();g.save();fade(1-.86*smooth((k-b-.4)/1.4));baSung(P(1130),950,.92,{mood:1,look:[.6,-.1],nhai:0});g.restore();if(mo>0)for(let i=0;i<26;i++){const e=frac(rand(i)+k*.35);g.save();fade(mo*(1-e)*.9);dot(P(250+rand(i+3)*1100),900-600*e,9+10*rand(i),'#a8c8ee');g.restore()}
  // cổng
  const gx=P(1720);box(gx-34,260,68,680,'#c9942f',10);box(gx-34,260,30,680,'#ffc93d',10);box(gx+640,260,68,680,'#c9942f',10);box(gx+640,260,30,680,'#ffc93d',10);box(gx-70,190,850,120,'#2a3a66',20);box(gx-54,206,818,88,'#ffe26a',12);const sw=.03*sin(k*3)+(k>b?.12*sin((k-b)*13)*exp(-(k-b)*1.5):0);for(const x of[60,610])line(gx+x,300,gx+x+20*sin(sw*8),650,'#a8bcd8',7);at(gx+335+20*sin(sw*8),680,sw);for(let i=0;i<10;i++)poly([[-330+i*66,-28],[-297+i*66,-28],[-264+i*66,28],[-297+i*66,28]],i%2?'#ffffff':'#f2445f');done();text(gx+355,252,'TỐI ĐA 25 kg',64,{c:'#2a3a66',w:900,qa:k>a+1.5});
  // mấy đứa nhỏ đi lọt
  const di=k-a-.7;for(const[i,f]of[[0,(x)=>khoai(x,1000,.8,{run:k*2.6,look:[.6,0],smile:1})],[1,(x)=>rua(x,1000,.9,{di:k*2})],[2,(x)=>chimDat(x,1000,1.15,{di:k*3})]]){const x=P(1380+i*-190)+max(0,di)*330;if(di>-1)f(x)}
  // cá sấu trườn sát đất, lọt dưới thanh chắn, nằm chờ
  if(k>c-.2){const u=outCubic((k-c)/1.7);caSau(lerp(-300,P(1720)+380,u),1010,1.12,{look:[.2,-.1],shut:u>.95?.45:0,open:u>.95?.12*(1+sin(k*1.6)):0});if(u>.9)for(let i=0;i<3;i++){const e=frac(k*.45+i/3);g.save();fade(sin(e*PI));text(P(1720)+760+50*e,820-110*e,'z',44+40*e,{c:'#a8c8ee',qa:false});g.restore()}}
  roi(60,{c:'#d8e4f4',r:9,sp:.09,dx:-.05});khungLa('reu',1,{kieu:1});done()},

'khoai-an'(s){const a=s.at('Giun')-.2,b=s.at('Mà lá mục')-.3,c=s.at('Quán duy nhất')-.3,k=s.t,z=smooth((k-c)/1.1);
  // quán ăn dưới đất: trên là tuyết và đêm, dưới là đèn vàng
  camera(960,lerp(640,500,z),lerp(1.16,1,z));bg('#5a3040','#7a4448','#3a2a4a');g.fillStyle=vgrad(-200,130,'#172a4e','#3a5a88');g.fillRect(-200,-300,W+400,420);for(let i=0;i<8;i++)cayChay(60+i*270,110,.42,'#24395c',i+2);box(-200,96,W+400,60,'#e8f4ff');for(let i=0;i<20;i++)oval(i*104,156,70,24,'#e8f4ff');roi(40,{c:'#ffffff',r:8,sp:.09,a:.9});
  g.fillStyle=vgrad(160,H+100,'#7a4448','#5a3040','#3a2238');g.fillRect(-200,168,W+400,1100);giat(50,-40,190,W+80,860,'#8a5450',{w:80,h:9});for(let i=0;i<16;i++)rock(rand(i)*W,230+rand(i+4)*800,16+24*rand(i+2),{c:i%2?'#a86a58':'#4a2c44',seed:i});
  const H1=[[130,980],[90,700],[180,460],[420,340],[900,300],[1400,330],[1740,440],[1840,700],[1800,980],[1300,1040],[600,1040]];khoi(H1.map(([x,y])=>[960+(x-960)*1.03,680+(y-680)*1.05]),'#d98a5a');khoi(H1,'#5f2f3a');trong(H1,()=>{glow(960,520,820,'#ffb04a',.75);
    // trần rủ lá mục
    for(let i=0;i<17;i++){const x=180+i*100,q=i%3;at(x,330+20*sin(i*2),PI+.3*sin(i)+.04*sin(k*1.4+i),.55+.2*rand(i));khoi([[0,0,1],[-40,-60],[-36,-140],[0,-190,1],[40,-130],[38,-60]],['#a8683a','#c98a3f','#7a4a34'][q]);curve(0,0,4,-90,0,-180,'#e8b06a',5);done()}
    for(let i=0;i<(k>b?26:8);i++){const e=frac(rand(i)+k*(k>b?.42:.12));at(260+rand(i+3)*1400+40*sin(e*8),380+560*e,e*6+i,.42);khoi([[0,0,1],[-40,-60],[-36,-140],[0,-190,1],[40,-130],[38,-60]],i%2?'#c98a3f':'#a8683a');done()}box(60,950,1800,160,'#8a4a3a');giat(20,80,960,1760,60,'#a8604a',{w:80,h:8})});
  // đèn lồng hạt dẻ, bảng hiệu
  for(const x of[520,1420]){line(x,320,x,430,'#3a2238',7);const w=.06*sin(k*1.8+x);at(x,430,w);glow(0,46,150,'#ffd34d',.8);oval(0,46,52,60,'#ffc93d');oval(-8,40,34,44,'#fff3b0');box(-30,-16,60,16,'#7a3a34',6);done()}
  // quầy gỗ
  box(560,760,1080,200,'#7a3a34',18);box(530,730,1140,48,'#c97a4a',20);box(530,730,1140,14,'#eba868',8);for(let i=0;i<8;i++)box(600+i*128,790,14,160,'#5f2a2e',6);
  // lá mục chất thành đống trên quầy và dưới sàn
  const dl=smooth((k-b)/2.2);if(dl>0)for(let i=0;i<30;i++){const x=860+(i*137)%760,h=70*sin((x-860)/760*PI)*rand(i+3);at(x,732-h*dl,rand(i)*6,.34*min(1,dl*1.4));khoi([[0,0,1],[-40,-60],[-36,-140],[0,-190,1],[40,-130],[38,-60]],['#a8683a','#c98a3f','#7a4a34'][i%3]);done()}
  // thực đơn trèo lên quầy đúng lúc được gọi tên
  const u=[a,s.at('ốc')-.15,s.at('sâu bọ')-.15].map(x=>outBack((k-x)/.4));g.save();g.beginPath();g.rect(500,300,1200,434);g.clip();giun(1010,740+200*(1-u[0]),.92,{look:[-.7,.2],mood:.9,open:.4});oc(1220,734+200*(1-u[1]),.95,{dir:-1,look:[-.2,.3]});boCanh(1480,734+200*(1-u[2]),1,{dir:-1});g.restore();
  // Khoai ngồi quầy, đeo khăn ăn
  khoai(390,960,1.7,{look:[.8,k>c?-.4:-.1],open:.25+.35*abs(sin(k*7))*(k>a?1:0),lh:[-30,-70],rh:[118,-112],mood:0,tai:.2});khoi([[340,836],[400,870],[470,836],[430,930],[400,946],[366,926]],'#fff6e6');for(let i=0;i<4;i++)dot(375+i*17,880+10*(i%2),5,'#f2445f');at(590,765,-.2);line(0,0,30,-74,'#e8eef8',10);for(const d of[-1,0,1])line(30+d*12,-74,34+d*12,-108,'#e8eef8',6);done();
  const m=s.on('còn mở cửa',.45,.3);if(m>0){at(960,430,-.03+.03*sin(k*3),outBack(m));box(-230,-64,460,128,'#3a2238',18);box(-214,-50,428,100,'#2f9f5a',12);text(0,4,'MỞ CỬA',76,{c:'#ffffff',w:900});done()}done()},

'nua-nam'(s){const a=s.at('Tối dưới')-.3,b=s.at('nó còn gượng')-.2,c=s.at('Quá sáu')-.25,d=s.at('bắt đầu sụp')-.05,k=s.t,n=k-d;
  // cánh rừng xếp như tháp gỗ, mỗi tháng rút một thanh
  const th=k<a?0:k<c?min(4,1+floor((k-a)/((c-a)/4.2))):k<d?min(7,5+floor((k-c)/((d-c)/2.6))):7,xieu=n<0?(th>4?.05*(th-4)*.55*sin(k*3.2)+.012*(th-4):.008*sin(k*2)):0,sao=k>b&&k<c?outBack((k-b)/.6):0;const[p,q]=shake(n>0?20*exp(-n*2):0);
  camera(960-p,540-q,lerp(1.05,1,smooth(k/2)));bg('#1f3560','#3a5a8c','#6f8fc0','#c0b8e0');glow(960,420,760,'#e0d4ff',.35);for(let j=0;j<3;j++){g.save();g.translate(0,j*80);hills(700,['#5f7cb0','#48659a','#2f4a7c'][j],{amp:46,seed:j+5});g.restore()}for(let i=0;i<10;i++)if(abs(i*215-960)>330)cayChay(i*215,900,.8+.3*rand(i),'#28426a',i+4);
  box(460,930,1000,60,'#8a5a4a',14);box(460,930,1000,18,'#c08a68',9);box(520,985,50,200,'#6b4040',8);box(1350,985,50,200,'#6b4040',8);
  // tháp: 8 tầng, tầng xen kẽ thanh ngang / ba đầu gỗ
  const R=8,hh=62,go=['#d9a066','#c98a52','#e8b87a'];const rut=[2,5,3,6,1,4,0];for(let r=0;r<R;r++){const xep=clamp((k+.35-r*.2)/.35);if(xep<=0)continue;const y=930-(r+1)*hh-700*(1-inCubic(xep))*(xep<1?1:0),vi=rut.indexOf(r),mat=vi>=0&&vi<th,q=n>0?clamp(n*1.15-.03*r):0,A0=xieu*r*9;at(960+A0*7+(n>0?(r-2)*70*q*(1+.4*r):0),y+hh+(k<2.4?-10*sin(clamp((k+.35-r*.2-.35)/.25)*PI):0)+(n>0?min(q*q*(930-y-20)*.95,930-y-hh*.6*0-30-20*rand(r)):0),xieu*.35*r/3+(n>0?(r%2?1:-1)*q*(1.1+.5*rand(r)):0));
    if(r%2){for(let i=0;i<3;i++){if(mat&&i===1)continue;const X=-190+i*132;box(X,-hh+3,116,hh-6,go[i],8);oval(X+58,-hh/2,30,17,dark(go[i],.12));ring(X+58,-hh/2,9,dark(go[i],.25),4)}}else{if(mat){box(-196,-hh+3,150,hh-6,go[r/2%3|0],8);box(60,-hh+3,136,hh-6,go[r/2%3|0],8)}else{box(-196,-hh+3,392,hh-6,go[r/2%3|0],8);giat(5,-170,-hh+14,300,34,dark(go[r/2%3|0],.14),{w:80,h:5})}}done()}
  // khu rừng nhỏ trên đỉnh tháp
  {const q=n>0?clamp(n*1.1):0,A0=xieu*8*9,roi1=k<1.85?760*(1-inCubic((k-1.3)/.5)):0;at(960+A0*7+q*330,930-R*hh+q*q*430-roi1-16*bump(k,1.8,1.9,1.95,2.1),xieu*1.1+q*1.35);khoi([[-230,6,1],[-190,-26],[0,-40],[190,-26],[230,6,1]],mix('#4aa860','#8a9ab0',th/8));const h=clamp(th/7-sao*.3);cayTung(-130,-24,.36,mix('#3fa060','#7a88a0',h),'#6b4040');cayMoc(10,-30,.52,mix('#5fc068','#8a94a8',h),'#6b4040');cayCo(120,-22,.4,mix('#4fb078','#7f8ea8',h),'#6b4040',{l:-20});chimDat(-50,-34,.5,{look:[.4,.6],mood:1,canh:q>0?.8*abs(sin(k*30)):0});if(sao>0)for(let i=0;i<6;i++){const X=-170+i*66;curve(X,-30,X-4,-52*sao,X+4,-70*sao,'#8fe06a',7);oval(X+12,-68*sao,15*sao,8*sao,'#8fe06a',-.5)}done()}
  // thanh gỗ vừa rút bay ra, ghi số tháng
  if(th>0&&n<0){const dt=k<c?(c-a)/4.2:(d-c)/2.6,e=clamp(((k<c?(k-a):(k-c))%dt)/dt*1.5),r=rut[th-1],y=930-(r+1)*hh+hh/2,D=th%2?1:-1;at(960+D*lerp(60,640,outCubic(e)),y-60*sin(e*PI),D*.5*e);box(-90,-28,180,56,'#e8b87a',8);box(-90,-28,180,14,'#ffd9a0',6);done()}
  tag(330,250,`${max(1,th)} tháng tối`,{p:smooth((k-a)/.3)*(1-smooth(n/.3)),size:84,b:th<5?'#2f7f8a':'#c9354a'});if(n>0){puff(960,930,n-.3,{c:'#c0cce0',r:640,n:16,dur:1.3});for(let i=0;i<14;i++){const e=clamp(n*1.1);if(e<1)poly([[960+(rand(i)-.5)*1300*e,700-500*e*(1-e)*2+300*e*e],[980+(rand(i)-.5)*1300*e,690-500*e*(1-e)*2+300*e*e],[970+(rand(i)-.5)*1300*e,720-500*e*(1-e)*2+300*e*e]],'#8fae8a')}}
  // khán phòng: hàng ghế đầu của hội nghị
  for(let i=0;i<9;i++){const x=60+i*225,y=1080+14*sin(k*1.5+i),ng=th>4?-10*abs(sin(k*8+i)):0;box(x-86,y-34,172,200,'#1a2b50',60);oval(x,y-92+ng,56,62,'#24375f');if(i%3===0)dot(x-6,y-160+ng,24,'#24375f');else if(i%3===1)oval(x,y-128+ng,60,26,'#1a2b50');if(n>0||i===4&&k>b&&k<c){limb(x+50,y-20,x+76,y-190,90,90,1,'#1a2b50',24)}}
  roi(60,{c:'#ffffff',r:8,sp:.08,a:.8});done()},

'chi-dai-nam'(s){const a=s.at('Chị Đại nằm')-.35,b=s.at('Không lửa')-.2,c=s.at('Chỉ là')-.1,k=s.t,x=lerp(520,860,clamp(k/(a-.1))),n=inOut((k-a)/2.1),nh=smooth((k-a-2.2)/1.1),xa=smooth((k-b)/4);
  // một thân cây đổ, tuyết lẫn tro, máy lùi dần ra
  camera(lerp(880,960,xa),lerp(640,520,xa),lerp(1.3,.94,xa));rungTrui('toi',{y:540,dx:60,mt:[1400,220,62]});for(let j=0;j<2;j++){g.save();fade(.5);g.beginPath();g.moveTo(-400,-400);for(let i=0;i<=30;i++)g.arc(-300+i*92+(k*9*(j+1)%92),90+j*100+30*sin(i*1.9+j),80+20*rand(i%9+j),PI,0,true);g.lineTo(2600,-400);g.closePath();fill(j?'#1f3558':'#2f4a74');g.restore()}
  g.fillStyle=vgrad(800,1200,'#a8c0d8','#6f8fb4');g.beginPath();g.moveTo(-400,1400);for(let i=0;i<=30;i++)g.lineTo(-400+i*92,830+14*sin(i*.8)+8*sin(i*1.7));g.lineTo(2400,1400);g.fill();giat(44,-300,860,W+600,340,'#d8e8f4',{w:90,h:9});thon(1500,900,44,1900,850,30,'#33456c');thon(1660,880,14,1720,760,6,'#33456c');box(1480,858,420,14,'#e8f4ff',7);
  // vết chân
  for(let i=0;i<7;i++){const X=60+i*120;if(X<x-40){oval(X,975+16*(i%2),36,11,'#7f9cc0');for(const d of[-1,0,1])oval(X+34+4*d,972+16*(i%2)+d*9,13,5,'#7f9cc0')}}
  const G={c:'#44528f',d:'#2c386a',l:'#7384b8',b:'#d8c0a8',s:'#b06a78',m:'#c08f78'};trexNam(x,985,1.05,n,{c:G,di:null,dau:.12+.1*n+.16*nh*0+.03*sin(k*1.4)*(1-nh),mood:.5,lid:lerp(.35,.6,n),shut:nh,look:[.4,.4*(1-n)],lean:.02+.03*n,smile:0});if(k<a){}
  // tuyết đọng dần lên lưng
  const d2=smooth((k-a-2.6)/2.5);if(d2>0){g.save();fade(d2);const Y=985+205*1.05*n;for(let i=0;i<14;i++){const q=i/13,X=x+1.05*lerp(-420,130,q),yy=Y+1.05*lerp(-430,-556,q*q*.8+q*.2);oval(X,yy+2,34,9+6*d2,'#e8f4ff',-.25*q)}oval(x+1.05*330,Y+1.05*-516,60,9,'#e8f4ff',.1);g.restore()}
  for(let i=0;i<2;i++){const e=frac(k*.42+i/2);g.save();fade(.55*(1-e)*(1-nh)*sin(e*PI*.9+.1));dot(x+620+80*e,820-60*e,16+40*e,'#e8f4ff');g.restore()}
  // Khoai ló lên nhìn rồi thôi
  const kh=outBack((k-c+.3)/.6);if(kh>0){lo(1730,990,.7,'toi');g.save();g.beginPath();g.rect(1590,700,300,286);g.clip();khoai(1730,1030+110*(1-kh),.85,{dir:-1,look:[.7,.1],mood:.9,bong:0,shut:k>s.d-.9?1:undefined});g.restore();loTruoc(1730,994,.7,'toi')}
  roi(110,{c:['#ffffff','#d8e4f0'],r:10,sp:.07,dx:.015});vignette(.35,'#0a1226');done()},

'tra-loi'(s){const a=s.at('Vụ nổ chỉ')-.2,b=s.at('Thứ giết')-.25,c=s.at('tắt đèn')-.2,k=s.t,R=430,u=inOut((k-b)/1.1),kk=lerp(.5,4.5,u),[g0,g1]=giuaDH(.5,R),[t0,t1]=giuaDH(4.5,R),z=smooth((k-b-.7)/1.2),den=smooth((k-c)/.4);
  const[p,q]=shake(k>a&&k<a+.5?10:0);camera(lerp(960,900+t0,z*.9)-p,lerp(540,530+t1,z*.9)-q,lerp(1.02,2.05,z));bg('#0c1734','#1f3560','#3a4f8a');for(let i=0;i<24;i++)glow(rand(i)*W,rand(i+4)*H,60+90*rand(i+7),'#5f78b8',.18);for(let i=0;i<9;i++)laTo(i*245-30,1200,1.6,(i-4)*-.13,i%2?'#1c3158':'#142546');beDa(900,1010,1.8,{c:'#3f4f86',m:'#4a7f9a'});for(let i=0;i<9;i++)oval(700+i*56,972+10*sin(i),50,12,'#e8f4ff');
  dongHo(900,530,R,{k:kk,lit:k<b?1:4.5,icon:1});const X=900+g0,Y=530+g1;
  // cờ của Đom ở ngăn giây bật gốc, bay đi
  const f=clamp((k-a)/1.3);if(f<1){at(X-260*f,Y-430*f*(1-f)*2+560*f*f,-3.2*f);box(-5,-150,10,154,'#fff3d4',5);const fl=8*sin(k*7);khoi([[4,-150,1],[50,-160+fl],[112,-138,1],[84,-112],[110,-84,1],[50,-90+fl],[4,-84,1]],'#f2245f');spark(48,-122+fl*.6,20,'#fff');done()}burst(X,Y,k-a,{r:240,n:16,size:14,dur:.6});
  // ngăn tháng: một bầu trời nhỏ có mặt trời bị tắt bằng dây giật
  if(u>.6){const o=smooth((u-.6)/.4);at(900,530);g.save();g.beginPath();nganDH(4,R*.93);g.clip();g.save();fade(o);const M=(x,y)=>mix(x,y,den);g.fillStyle=M('#5fa8e0','#0c1430');g.fillRect(-R,-R,R*2,R*2);glow(t0,t1,120,'#ffe9a8',.9*(1-den));dot(t0-6,t1-26,34,M('#ffe26a','#33426c'));if(den<.7)eyes(t0-6,t1-28,6,{gap:2.6,look:[.2,.4],bc:'#a8481a'});else{curve(t0-20,t1-26,t0-14,t1-20,t0-8,t1-26,'#7f94c0',3);curve(t0+2,t1-26,t0+8,t1-20,t0+14,t1-26,'#7f94c0',3)}for(let i=0;i<7;i++)dot(t0-90+i*30,t1+50+6*sin(i*2),22,M('#ffffff','#1f2c55'));for(let i=0;i<9;i++){const x=t0-70+i*18;poly([[x-9,t1+50],[x,t1+18-8*rand(i)],[x+9,t1+50]],M('#3fa868','#121d40'))}g.restore();g.restore();const ky=t1+20+16*bump(k,c-.15,c,c+.1,c+.3);if(o>.5){line(t0+52,t1-54,t0+52,ky,'#ffe9b0',4);dot(t0+52,ky+6,9,'#f2445f')}done()}
  dom(lerp(1480,1230,z),lerp(330,360,z)+20,lerp(1,.62,z),{dir:-1,look:k<b?[.7,.4]:[.7,.1],mood:1,open:k<b?.5*bump(k,a,a+.2,a+1,a+1.3):.1,glow:.7-.55*den,lh:[-100,60]});roi(50,{c:'#c8dcf0',r:7,sp:.06,a:.8});dim(.34*den,'#060c20');done();vignette(.35,'#060c20')}
});

// ==== src/70-nam.js
// ===== NGĂN NĂM: sáng dần, xanh lại =====
KZ.enter({'vet-nang':{type:'push',dir:'down',len:.55},'duong-xi':{type:'wipe',dir:'right',len:.6},'bon-loai':{type:'wipe',dir:'up',len:.5},'mieng-ho':{type:'iris',x:960,y:760,len:.6}});
// khung ảnh gia đình Khoai treo trên vách
function khungAnh(x,y,w,h,r,ve,c='#c97a4a'){at(x,y,r);box(-w/2+7,-h/2+10,w,h,'#1b0b2e44',8);box(-w/2,-h/2,w,h,c,10);box(-w/2+13,-h/2+13,w-26,h-26,'#ffe9c8',4);g.save();g.beginPath();g.rect(-w/2+13,-h/2+13,w-26,h-26);g.clip();ve();g.restore();done()}
function matHang(o){ // buồng hang ấm: dùng cho cháu Khoai
  const {k}=o;bg('#7a4a5a','#9a5f5a','#5f3a5a');g.fillStyle='#d8f0fa';g.fillRect(-200,-300,W+400,380);box(-200,60,W+400,56,'#ffffff');giat(50,-40,140,W+80,900,'#a86f62',{w:80,h:9});for(let i=0;i<14;i++)rock(rand(i)*W,170+rand(i+4)*860,18+24*rand(i+2),{c:i%2?'#c08a6a':'#6b3f5a',seed:i});for(let i=0;i<8;i++)curve(90+i*250,116,130+i*250,190,80+i*250,270,'#d9a07a',8);
  const H1=[[120,960],[90,660],[210,400],[560,270],[1000,240],[1440,280],[1760,420],[1840,700],[1790,970],[1300,1050],[600,1050]];khoi(H1.map(([x,y])=>[960+(x-960)*1.03,660+(y-660)*1.05]),'#e8a86a');khoi(H1,'#6b3a48');trong(H1,()=>{glow(960,500,860,'#ffb86a',.7);box(60,930,1800,180,'#a85f48');giat(20,80,945,1760,70,'#c07a58',{w:80,h:8});for(let i=0;i<60;i++){const x=300+rand(i)*1300;curve(x,966-10*rand(i+2),x+40,944-20*rand(i+3),x+86,962-10*rand(i+5),i%2?'#ffd98a':'#d9a04a',7)}})}
KZ.film({
'chau-khoai'(s){vaoNgan(s,5,['#3f7f8a','#8fd0c0'],()=>{const k=s.t,a=s.at('ăn giun')-.15,b=s.at('lại ngủ')-.1,c=s.at('rồi đẻ con')-.1,d=s.at('Nên từ đây')-.3,e=s.at('tên cũng')-.2,gd=k<a||(k>=b&&k<c);
    camera(960,lerp(560,530,s.p),lerp(1.12,1.02,smooth(k/3)));matHang({k});
    // mùa đổi qua lỗ thông hơi
    const nam=k*.6;for(let i=0;i<14;i++){const x=i*150+20*sin(k+i);dot(frac(rand(i)+k*.05)*W,20+50*rand(i+4),8,'#fff')}
    // dãy ảnh các đời trước
    for(let i=0;i<5;i++){const p=outBack((k-d-i*.13)/.35);if(p>0){at([330,590,960,1330,1590][i],[455,425,372,425,455][i],0,p*[1,1,.86,1,1][i]);khungAnh(0,0,200,220,.04*(i%2?1:-1),()=>{glow(0,0,130,['#8fe0c0','#ffd98a','#ff9f9f','#a8c8ff','#d8b0ff'][i],.9);khoai(-10,124,.82,{bong:0,look:[.3,0],shut:0,mood:i===3?-.6:0,tai:i===1?.8:0,open:i===4?.5:0,c:[KH,{...KH,c:'#c97f3a',d:'#96532a'},{...KH,c:'#e8a050',d:'#b8703a'},KH,{...KH,c:'#d08a4a'}][i]})});done()}}
    // Khoai già: ngủ, ăn, ngủ, rồi mờ đi nhường chỗ
    const gia=smooth((k-d)/.7);if(gia<1){g.save();fade(1-gia);khoai(900,985,1.95,{shut:gd?1:undefined,look:[.6,-.1],open:k>a&&k<b?.3+.4*abs(sin(k*13)):0,rh:k>a&&k<b?[112,-110]:undefined,bong:1,tai:gd?-.5:.1});if(k>a-.1&&k<b){const u=clamp((k-a)/(b-a));g.save();g.beginPath();g.rect(1120+0,600,500,260);g.clip();at(1160+140*(1-u),800,-1.3);giun(0,0,.55,{mood:1,open:.6,look:[-.3,-.6]});done();g.restore()}if(gd)for(let i=0;i<3;i++){const z=frac(k*.6+i/3);g.save();fade(sin(z*PI)*(1-gia));text(1130+120*z+i*10,690-190*z,'z',50+50*z,{c:'#fff3c8',qa:false});g.restore()}g.restore()}
    // đàn con bật ra khỏi ổ rơm
    for(let i=0;i<4;i++){const p=(k-c-i*.12)/.45,X=[560,1230,720,1420][i],lon=i===1?smooth((k-d)/.8):0;if(p>0){const y=lerp(1000,985,1)-130*sin(clamp(p)*PI),nh=k>e?0:14*abs(sin(k*7+i));if(i!==1)khoai(X,y-nh,.72*outBack(p),{dir:X<900?1:-1,look:[.6,-.3],open:.3*abs(sin(k*5+i)),to:1.12});else khoai(lerp(1230,960,lon),y-nh*(1-lon),lerp(.72,1.95,outBack(lon))*outBack(p),{dir:lon>.02?1:-1,look:lon>.5?[.1,0]:[.6,-.3],to:1.12-.12*lon,open:lon>.9?.35*abs(sin(k*6)):.2,lh:k>e?[-92,-176]:undefined})}}
    if(k>e){const p=outBack((k-e)/.4);at(664,690,-.12,p);box(-150,-62,300,124,'#7a3a34',14);box(-136,-48,272,96,'#fff0d0',8);text(0,3,'KHOAI',68,{c:'#c9543f',w:900});done();limb(960-74,985-164,760,740,150,150,1,KH.d,30)}
    motes(22,{c:'#ffe9b0',r:6});vignette(.22);done()},1.4)},

'vet-nang'(s){const a=s.at('Rồi một sáng')-.25,b=s.at('có một vệt')-.2,k=s.t,u=smooth((k-b)/1.1),mo=smooth((k-b-.3)/2.2),bt=clamp(k/a);
  // xám lạnh → một cột nắng rọi trúng mũi Khoai, màu lan ra từ đó
  camera(lerp(960,1010,u),lerp(520,600,u),lerp(1.02,1.16,u));bg('#dcebf0','#a8c4d4','#6f90ac','#4a6688');for(let j=0;j<3;j++){g.save();g.translate(0,j*64);hills(560,['#a8c4d2','#8fb0c4','#7298b2'][j],{amp:60,seed:j+4});g.restore()}for(let i=0;i<9;i++)cayChay(50+i*235,730,.62+.3*rand(i),'#5f7f9c',i+3);
  // các tầng mây bụi mỏng dần, tầng này tách ra trước tầng kia
  for(let j=3;j>=0;j--){const m=smooth((k-(a-1.2)*(3-j)/3-.2)/1.5)*(j?1:.0)+(j?0:u),y=[96,196,300,404][j];g.save();fade(.97-.97*m*(j?1:.75));for(const e of[-1,1]){g.beginPath();const X=960+e*(m*(j?520:420));g.moveTo(X,-260);for(let i=0;i<=12;i++){const x=X+e*(i*108+20);g.arc(x,y+30*sin(i*1.9+j+k*.5),92+26*rand(i+j*3),0,PI)}g.lineTo(X+e*1500,-260);g.closePath();fill(['#33476a','#48608a','#6480a6','#86a2be'][j]);g.save();g.clip();for(let i=0;i<9;i++)box(X+e*(i*150+60)-50,y-40+26*sin(i*2+j)-60*rand(i+j),100+60*rand(i),9,['#46608a','#5f7ca6','#7f9cbe','#a4bccf'][j],4);g.restore()}g.restore()}
  // hạt bụi rơi chậm, mỗi hạt một cái dù tí hon
  for(let i=0;i<9;i++){const e=frac(rand(i)+k*.055),x=140+rand(i+3)*1660+40*sin(k*.9+i),y=-60+e*900;if(x>820&&x<1180)continue;at(x,y,.16*sin(k*1.3+i),.62);path('M-54-60C-50-130 50-130 54-60Q36-74 18-60Q0-74-18-60Q-36-74-54-60Z','#f4fbff');curve(-52,-60,-20,-20,0,-10,'#e0eef8',4);curve(52,-60,20,-20,0,-10,'#e0eef8',4);hatBui(0,12,24,i%3===2?2:0,{look:[.1,.6],seed:i});done()}
  if(u>0){g.save();fade(u);const cx=980;poly([[cx-70,-200],[cx+90,-200],[cx+330,940],[cx-290,940]],vgrad(-200,940,'#fff6b8ee','#ffe98a55'));poly([[cx-20,-200],[cx+40,-200],[cx+150,940],[cx-120,940]],vgrad(-200,940,'#ffffffcc','#fff6c855'));glow(cx,-20,420,'#fff3a0',.9);g.restore();g.save();fade(u);for(let i=0;i<26;i++){const e=frac(rand(i)+k*.12);dot(980+(rand(i+3)-.5)*(200+360*e),900*e,5+5*rand(i),'#fffbe0')}g.restore()}
  g.fillStyle=vgrad(800,1100,'#e8f3f8','#a8c8da');g.beginPath();g.moveTo(-300,1300);for(let i=0;i<=30;i++)g.lineTo(-300+i*86,826+13*sin(i*.9)+7*sin(i*2));g.lineTo(2300,1300);g.fill();giat(30,-60,850,W+120,240,'#ffffff',{w:90,h:9});
  if(mo>0){g.save();g.beginPath();g.ellipse(1000,930,560*outBack(mo),104*outBack(mo),0,0,TAU);g.clip();g.fillStyle='#d9a066';g.fillRect(200,780,1700,400);for(let i=0;i<50;i++){const x=440+i*23,y=850+190*rand(i),h=(22+30*rand(i+4))*mo;poly([[x-7,y],[x+3*sin(k*2+i),y-h],[x+7,y]],i%3?'#6cd45c':'#c8f07a')}g.restore();for(let i=0;i<5;i++){const p=outBack(clamp(mo*2-.25*i-.3));if(p>0){const x=620+i*190,y=905+30*(i%2);line(x,y,x,y-58*p,'#3f9f50',6);hoaMoc(x,y-62*p,17*p,['#ff6fa8','#ffffff','#ffb25c'][i%3])}}}
  const len=max(outBack((k-a)/.7),.62*(bump(k,1.1,1.35,1.9,2.1)+bump(k,2.9,3.15,3.7,3.9)));lo(1000,960,1.25,'bang');g.save();g.beginPath();g.rect(862,200,560,752);g.clip();khoai(970,1010+230*(1-len),1.5,{bong:0,look:u>.2?[.45,-.9]:[k<2.4?-.7:.7,-.4],shut:u>.75&&k<b+2?.45:undefined,open:u>.5?.45:0,tai:u,mood:u>.3?.5:.9,rh:u>.6?[134,-150]:undefined});g.restore();loTruoc(1000,966,1.25,'bang');if(u>.4)glow(970+126*1.5,1010-124*1.5,90,'#fff6b0',.8*u);
  tag(360,640,'tới 15 năm',{p:s.on('mười lăm năm',.45,.2)*(1-smooth((k-b)/.4)),size:76,b:'#3f6f96'});done()},

'duong-xi'(s){const a=s.at('Nó không cần')-.2,b=s.at('không cần ong')-.1,c=s.at('Có vùng')-.35,k=s.t,z=inOut((k-c)/1.3);
  camera(lerp(1040,960,z),lerp(700,530,z),lerp(1.75,1,z));rungXa('bang',{y:520,dx:100,mt:[420,210,86],l0:0,l1:0});rays(420,210,{c:'#ffffff',a:.2,sp:.015});
  const lan=clamp((k-c+.4)/(s.d-c-.6));for(let j=0;j<4;j++){const y0=[520,600,690,790][j],col=mix(['#c8dfe4','#b8d0d4','#c2cfc4','#d9cfa8'][j],['#a8e0b0','#7fd48f','#58bf70','#3fae5f'][j],smooth(lan*1.5-.12*j));g.save();g.translate(0,0);hills(y0,col,{amp:52,seed:j+9});g.restore();
    const n=13-j;for(let i=0;i<n;i++){const p=outBack(clamp(lan*2.6-.35*(3-j)*.5-rand(i+j*7)*1.1));if(p>0.02){const x=(i+.2+.6*rand(i*3+j))*W/n;duongXi(x,y0+48+20*rand(i+j),(.3+.17*j)*p,{a:['#6fc89a','#3faf80','#1f9a70','#138062'][j],b:['#a8e8b8','#7fdc90','#58d078','#3fc068'][j],seed:i+j*5})}}
    if(j===2){ // bộ xương của Chị Đại nằm giữa đồi
      xuongKL(1120,880,1.12,{c:'#fff6e0',d:'#d8c8b0',mat:'#5f6f78'})}}
  g.save();g.fillStyle=mix('#e0cda0','#4ab868',smooth(lan*1.4));g.beginPath();g.moveTo(-300,1300);for(let i=0;i<=30;i++)g.lineTo(-300+i*86,905+14*sin(i*.8));g.lineTo(2300,1300);g.fill();g.restore();giat(40,-60,930,W+120,170,mix('#c8b080','#7fe08a',lan),{w:70,h:8});
  // cây dương xỉ đầu tiên: ngọn cuộn như ốc rồi bung
  const bung=clamp((k-.25)/(c-.6));for(let i=0;i<5;i++){const x=1000+(i-2)*66,y=948+10*(i%2),u=clamp(bung*1.7-.18*[1,3,0,4,2][i]);if(u<=0)continue;const H1=(150+40*rand(i))*smooth(u*1.4),cu=1-smooth((u-.45)/.5),L=(i-2)*30;if(cu>.03){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+L*.2,y-H1*.6,x+L,y-H1);const R0=30*cu;for(let j=0;j<26;j++){const q=j/25,A=-PI*.0+q*TAU*1.4*(i%2?1:-1)+(i%2?PI:0);g.lineTo(x+L+(i%2?1:-1)*R0*1+cos(A)*R0*(1-q*.8),y-H1+sin(A)*R0*(1-q*.8))}pen('#3fb868',13);pen('#a8f0a0',4)}else{}if(cu<.75)duongXi(x+L*.4,y,.62*(1-cu)*smooth(u*1.4),{a:'#1f9a70',b:'#58d078',n:5,seed:i,rot:(i-2)*.12})}
  // con ong tới xin việc, bị từ chối
  const ox=(k-b+.5);if(ox>0&&k<c+1.2){const q=clamp(ox/1),di=smooth((k-b-1)/1),X=lerp(lerp(1500,1210,outCubic(q)),1700,di),Y=lerp(560,690,outCubic(q))-160*di+12*sin(k*9);at(X,Y,.1*sin(k*7),(di>0?-1:1)*.9,.9);for(const e of[0,1])oval(6+e*22,-42,18,36*abs(sin(k*40+e))+6,'#e8f8ffcc',-.4+e*.5);oval(0,0,50,36,'#ffc93d');for(const e of[0,1])box(2+e*22,-33,12,66,'#3a2432',5);dot(-44,-4,26,'#3a2432');eye(-52,-8,10,{look:[-.4,.2]});curve(-52,-28,-66,-50,-78,-50,'#3a2432',5);done()}
  khoai(lerp(620,560,z),1010,lerp(.72,1.0,z),{look:[.8,-.4],open:.3,tai:.3});motes(26,{c:['#ffffff','#e0ffd0'],r:6});khungLa('bang',z);tag(1500,160,'hàng trăm năm',{p:s.on('hàng trăm năm',.45,.2),size:80,b:'#1f8f5f'});done()},

'diem-danh'(s){const a=s.at('Khoảng ba phần')-.4,b=s.at('vắng mặt')-.1,c=s.at('Vắng cả')-.3,d=s.at('đồng hồ này')-.2,k=s.t,z=inOut((k-c)/1.1);
  // khán đài mười hai chỗ, từng đứa tắt dần
  camera(lerp(960,960,z),lerp(540,560,z),lerp(1.04,1.0,smooth(k/2)));bg('#ffdf9a','#ffb98a','#d98aa0','#6f6aa8');rays(960,-80,{c:'#fff6d0',a:.22,n:18});for(let i=0;i<3;i++){box(-100,430+i*190,W+200,260,['#8f6aa0','#7a5590','#5f4078'][i]);box(-100,430+i*190,W+200,18,['#b890c0','#a078b0','#845f9c'][i])}
  const V=[[0,(x,y)=>trex(x+16,y,.25,{bong:0,look:[.6,.4]})],[0,(x,y)=>baSung(x-10,y,.28,{bong:0})],[0,(x,y)=>thanBay(x,y-70,.36,{})],[1,(x,y)=>caSau(x+30,y,.27,{})],[0,(x,y)=>thanLanBien(x-10,y+26,.44,{})],[1,(x,y)=>rua(x,y,.95,{})],[0,(x,y)=>trex(x-30,y,.2,{bong:0,c:{c:'#2f9f8f',d:'#1c6f70',l:'#7fd8c0',b:'#ffe9b8',s:'#ffb25c',m:'#ffd98a'}})],[0,(x,y)=>dongHo(x,y-60,52,{hand:0,icon:0,lit:0,song:1})],[0,(x,y)=>trex(x+30,y,.21,{bong:0,dir:-1,c:{c:'#b0508f',d:'#7a3470',l:'#e08fc0',b:'#ffe0c8',s:'#ffd34d',m:'#ff8a7a'}})],[1,(x,y)=>khoai(x,y,.66,{look:[.2,-.2],lh:k>b?[-92,-190]:undefined,open:k>b?.5:0})],[0,(x,y)=>thuTo(x,y,.46,{c:'#8a7ab0',d:'#5f5088',l:'#b0a0d0'})],[0,(x,y)=>baSung(x+10,y,.24,{bong:0,dir:-1,c:{...BS,c:'#6fb870',d:'#3f8a58',l:'#a8e08a',f:'#e8a03a',f2:'#7a3a8a'}})]];
  const thu=[2,8,0,6,11,4,1,10,7];V.forEach(([con,ve],i)=>{const r=floor(i/4),x=270+(i%4)*460,y=470+r*190,o=thu.indexOf(i),t0=a+.15*o,m=con?0:smooth((k-t0)/.3);box(x-150,y-6,300,34,['#6b4a88','#57387a','#432a62'][r],10);
    if(m<1){g.save();fade(1-m);const nh=(con?1:1-m)*7*abs(sin(k*5+i));if(i===9)ve(x,y-6-nh);else{at(x,y-6-nh,0,1.32);ve(0,0);done()};g.restore()}if(m>0){g.save();fade(m*.8);g.setLineDash([16,14]);g.beginPath();g.roundRect(x-92,y-150,184,144,60);pen('#ffffff',6);g.setLineDash([]);g.restore();if(m<1)puff(x,y-70,(k-t0)*.8,{c:'#fff3e0',r:120,n:8,dur:.7})}
    if(con&&k>b){spark(x+110,y-140,20+7*sin(k*8+i),'#fff6b0')}});
  tag(960,170,'vắng 3/4 số loài',{p:s.on('ba phần tư',.45,.2)*(1-smooth((k-c+.45)/.35)),size:92,b:'#7a2f6a'});
  // chủ cũ của đồng hồ: miệng vỏ trống không
  if(z>0){g.save();g.translate(0,1150*(1-z));bg('#3f6f9a','#8fc8d0','#ffe0a8');rays(960,520,{c:'#ffffff',a:.16});for(let i=0;i<9;i++)laTo(i*245-30,1200,1.6,(i-4)*-.13,i%2?'#4f9aa0':'#3a7f8a');beDa(930,1010,1.85,{c:'#6f8ab0',m:'#58c078'});dongHo(930,530,400,{k:5.5,lit:5.6});const A=gocDH(7),r=(bkDH(A,400)+bkDH(A-TAU,400))/2,X=930+cos(A)*r,Y=530+sin(A)*r;const q=smooth((k-d)/.8);
     // bóng mờ của con cúc đá rời đi
     g.save();fade(.75*(1-q));at(q*180,-q*300);dongHo(930,530,400,{k:5.5,lit:0,song:1,hand:0,icon:0,nhin:[.3,-.4]});done();g.restore();for(let i=0;i<8;i++){const e=frac(k*.4+i/8);g.save();fade(sin(e*PI)*.8);dot(X+110+80*sin(i*3+k),Y-20-330*e,10+8*rand(i),'#ffffff');g.restore()}
     khoai(330,1030,1.25,{look:[.8,-.7],mood:1,tai:-.7,lh:[20,-56],rh:[58,-56]});g.restore()}done()},

'bon-loai'(s){const a=s.at('Trong năm mươi')-.35,b=s.at('chỉ bốn loài')-.2,k=s.t,n=k-b;
  // sườn đồi thủng năm mươi chín cửa hang, mỗi cửa một loài
  {const z=inOut((k-.5)/2.2);camera(lerp(780,960,z),lerp(690,545,z),lerp(2.5,1,z))};bg('#c8f0e0','#8fdcd8','#5fb8d8');sun(1660,130,70,{halo:1.8});clouds(5,{y0:50,y1:170,s:.6});g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=40;i++){const x=-200+i*58;g.lineTo(x,250+70*pow((x-960)/960,2)+10*sin(i))}g.lineTo(2200,1300);g.fill();{g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=40;i++){const x=-200+i*58;g.lineTo(x,236+70*pow((x-960)/960,2)+10*sin(i))}g.lineTo(2200,1300);g.closePath();fill('#5fc87a')}g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=80;i++){const x=-200+i*29;g.lineTo(x,(i%2?268:284)+70*pow((x-960)/960,2))}g.lineTo(2200,1300);g.closePath();fill('#e8a868');giat(90,-60,330,W+120,760,'#cf8a50',{w:70,h:8});for(let i=0;i<7;i++)duongXi(140+i*280,280+60*pow((140+i*280-960)/960,2),.36,{seed:i});
  const song=[13,28,37,51],C=[KH,{c:'#a86a8a',d:'#7a4468',l:'#d098b4',b:'#ffe0e8',n:'#ff7d8f'},{c:'#7a8ab8',d:'#525f90',l:'#a8b8e0',b:'#e8f0ff',n:'#ff9f9f'},{c:'#b8a04a',d:'#86702f',l:'#e0cc7a',b:'#fff6d0',n:'#ff8f7a'}];let i=0;for(let r=0;r<6;r++){const m=r%2?9:10+(r===4?1:0)+(r===0?0:0);const cot=[9,10,10,10,10,10][r];for(let c=0;c<cot;c++,i++){const x=960+(c-(cot-1)/2)*178,y=400+r*118+34*pow((x-960)/960,2)*(1-r/6),con=song.includes(i),ra=outBack((k-.1-rand(i)*.8)/.35),lan=n>0&&!con?smooth((n-rand(i*3)*.5)/.25):0,up=ra*(1-lan)*(1-.55*(n<0?bump(frac((k-2.2)/1.3-x/2600-r*.05),0,.12,.16,.34)*(k>2.2?1:0):0));
     oval(x,y+4,62,40,'#a8683c');oval(x,y+8,52,32,'#3a1a30');if(up>.02){g.save();g.beginPath();g.rect(x-80,y-120,160,132);g.ellipse(x,y+8,52,32,0,0,PI);g.clip();const to=con&&n>.4?lerp(1,1.34,outBack((n-.4)/.5)):1;khoai(x-6,y+96+90*(1-up),.62*to,{bong:0,c:C[(i*7)%4],look:[.5*sin(k*2+i),n>0?-.3:-.1],mood:n>.3?.9:0,tai:n>0?.4:.1*sin(k*4+i),shut:undefined});g.restore()}else if(lan>=1){oval(x,y+8,52,32,'#2a1228')}g.beginPath();g.ellipse(x,y+10,56,34,0,.12,PI-.12);pen('#c98048',9);if(con&&n>.5){spark(x+56,y-66,17+5*sin(k*9+i),'#fff6b0')}}}
  done();tag(400,130,'59 loài',{p:s.on('năm mươi chín',.4,.2),size:92,b:'#a8552f'});if(n>0){arrow(610,130,760,130,'#ffffff',18,clamp(n/.4));tag(930,130,'còn 4',{p:clamp((n-.2)/.4),size:112,b:'#1f8f5f'})}},

'mieng-ho'(s){const a=s.at('Chỉ ít năm')-.3,b=s.at('đào hang')-.4,c=s.at('Sự sống')-.2,k=s.t;
  // đáy biển trên miệng hố: vành núi, cột nước nóng, rồi một ông thợ giun
  camera(lerp(960,1000,smooth(k/6)),lerp(500,590,smooth((k-a)/1.6)),lerp(1.02,1.18,smooth((k-a)/1.6)));bg('#0a3a5c','#15688a','#3aa6b0','#8fe0cc');lightShafts({n:8,a:.2,c:'#fffbe0',h:1000});for(let i=0;i<8;i++){const x=i*270-40;poly([[x-230,640],[x-70,430-60*rand(i)],[x+10,390-80*rand(i)],[x+90,470],[x+240,640]],'#1c6f8c');poly([[x+10,390-80*rand(i)],[x+90,470],[x+240,640],[x+40,640]],'#175f7c')}hills(640,'#1a5f7a',{amp:30,seed:4});
  for(let i=0;i<4;i++){const x=[210,560,1430,1740][i];poly([[x-70,800],[x-30,640],[x+30,630],[x+74,800]],i%2?'#8a5a6a':'#a86a5a');oval(x,634,30,9,'#ffb04a');smoke(x,630,{n:9,h:420,w:26,c:i%2?'#c8f0f0':'#a8dce4',t:k+i,sp:.2,lean:30});}
  g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=40;i++)g.lineTo(-200+i*58,772+12*sin(i*.9)+7*sin(i*2.1));g.lineTo(2200,1400);g.closePath();fill('#f0c88a');g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=40;i++)g.lineTo(-200+i*58,820+12*sin(i*.9+1));g.lineTo(2200,1400);g.closePath();fill('#c98a5f');g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=40;i++)g.lineTo(-200+i*58,940+16*sin(i*.7+2));g.lineTo(2200,1400);g.closePath();fill('#8a4f5a');giat(50,-60,840,W+120,300,'#a86a58',{w:70,h:8});for(let i=0;i<16;i++)rock(rand(i)*W,960+120*rand(i+4),20+26*rand(i+2),{c:i%2?'#c9604a':'#5f3450',seed:i});
  // đường hang uốn lượn được khoét dần
  const DD=q=>[700+640*q,800+130*sin(q*PI*1.15)+34*sin(q*11)],u=smooth((k-a-.5)/(s.d-a-1.6));if(u>0){for(const[w,c]of[[104,'#ffdca0'],[84,'#4a2440']]){g.beginPath();for(let i=0;i<=40;i++){const p=DD(u*i/40);i?g.lineTo(...p):g.moveTo(p[0],p[1]-60)}pen(c,w)}}
  const vao=outBack((k-a)/.6);if(vao>0){const p=DD(max(.001,u)),p2=DD(min(1,u+.02)),A=atan2(p2[1]-p[1],p2[0]-p[0]);if(u<=.001){giun(720,772-10*abs(sin(k*8)),1.15*vao,{mu:1,look:[.5,.4],open:.2})}else{for(let i=14;i>=0;i--){const e=DD(max(0,u-i*.013));dot(e[0],e[1]+4*sin(k*14-i),31-6*(i/14),i%2?'#ff9fb0':'#e0708f')}at(p[0],p[1],A*.6);dot(0,0,38,'#ff9fb0');eyes(8,-6,12,{gap:2.6,look:[.7,.2],mood:-.3,bc:'#7a2a4a'});mouth(8,16,22,{open:.2,c:'#7a2a4a'});path('M-36-20q0-38 40-38q40 0 40 38z','#ffc93d');box(-44,-24,96,10,'#e8932a',4);dot(6,-38,11,'#fff6c8');done();glow(p[0]+50,p[1]-20,190,'#fff3b0',.75);for(let i=0;i<9;i++){const e=frac(k*2+i/9);if(u<.99)dot(p[0]+34+70*e*cos(i),p[1]+70*e*sin(i*2)-30*e,9*(1-e)+2,'#f0c88a')}}}
  // hàng xóm lục tục tới: san hô con, trùng lỗ, cá
  const h=k-c;for(let i=0;i<7;i++){const p=outBack((h+.6-i*.16)/.45);if(p>0){const x=[420,1120,1290,330,1560,1240,880][i],y=772;at(x,y+6,0,p*.9);if(i%3===0){for(let j=0;j<5;j++)curve(0,0,(j-2)*26,-50,(j-2)*34+8*sin(k*2+j),-96-14*(j%2),['#ff7f9a','#ffb25c'][j%2],15)}else if(i%3===1){dot(0,-30,30,'#d8b0ff');for(let j=0;j<9;j++){const A=PI+j*PI/8;line(cos(A)*30,-30+sin(A)*30,cos(A)*(62+6*sin(k*4+j)),-30+sin(A)*(62+6*sin(k*4+j)),'#d8b0ff',5)}eyes(0,-30,8,{gap:2.5})}else{path('M-40 0C-44-60-20-84 0-84C20-84 44-60 40 0Z','#6fd8a0');eyes(0,-46,9,{gap:2.5});mouth(0,-24,18,{})}done()}}for(let i=0;i<5;i++)if(h>-.4)fish(lerp(-150,500+i*300,smooth((h+.4)/2))+20*sin(k+i),330+70*(i%3)+16*sin(k*2+i),.6,{seed:i,c:['#ffb25c','#ff7f9a','#ffe26a'][i%3]});
  bubbles(26,{a:.6});vignette(.25,'#06243c');done()}
});

// ==== src/80-trieu.js
// ===== NGĂN TRIỆU NĂM =====
KZ.enter({'chau-chat':{type:'push',dir:'left',len:.6},'lop-set':{type:'wipe',dir:'down',len:.55},'chim-dat':{type:'iris',x:960,y:700,len:.55},'mo-hat':{type:'push',dir:'up',len:.55},'la-khung-long':{type:'fade',len:.5,c:'#2a1436'},'day-dien':{type:'wipe',dir:'left',len:.55},ket:{type:'iris',x:960,y:520,len:.7}});
// khung hình cũ, chụp một lần vào canvas riêng, kèm vị trí con chim
const _anh=new Map();function anhCu(id,t){const key=id+t;if(!_anh.has(key)){const c=Object.assign(document.createElement('canvas'),{width:W,height:H}),keep=g;g=c.getContext('2d');g.lineCap=g.lineJoin='round';chimDat.ghi=[];canhCu(id,t);const p=chimDat.ghi.slice(-1)[0];chimDat.ghi=null;g=keep;_anh.set(key,{c,p})}return _anh.get(key)}
// vẽ một thứ thành bóng một màu
let _bong;function bongDen(ve,c,a=1){_bong=_bong||Object.assign(document.createElement('canvas'),{width:W,height:H});const keep=g,ck=KZ.check;g=_bong.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.lineCap=g.lineJoin='round';KZ.check=false;g.save();ve();g.restore();g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g=keep;KZ.check=ck;g.save();fade(a);g.drawImage(_bong,0,0);g.restore()}
// linh trưởng nhỏ đu cành
function linhTruong(x,y,s,o={}){const {t=T,c='#a8673a',d='#7a4428',l='#ffe0b0',dir=1}=o,w=.12*sin(t*2);at(x,y,w,s*dir,s);g.beginPath();g.moveTo(-30,120);g.bezierCurveTo(-120,150,-150,60+20*sin(t*2),-90,10);pen(d,22);for(let i=0;i<4;i++)dot(-96-14*sin(i),128-i*28,9,l);limb(-22,60,-34,-6,46,46,1,d,18);khoi([[-46,50],[0,34],[46,54],[52,110],[0,150],[-50,116]],c);oval(4,100,28,34,l);limb(24,60,40,-6,46,46,-1,c,18);thon(-20,134,15,-44,176,9,d);thon(22,134,15,40,180,9,c);for(const e of[-1,1])dot(e*42,6,17,d),dot(e*42,6,9,'#ff9f8a');oval(0,18,48,42,c);oval(0,26,36,28,l);eyes(0,16,13,{gap:2.5,look:[.4,.2]});mouth(4,36,16,{open:.3});done()}
// cá voi cổ còn hai chân sau tí hon
function caVoi(x,y,s,o={}){const {t=T,dir=1}=o,w=sin(t*1.8);at(x,y,.05*w,s*dir,s);const th=[[260,-20],[230,-96],[90,-138],[-90,-110],[-260,-40],[-390,-10+26*w],[-400,16+26*w],[-240,44],[-60,86],[120,84],[230,46]];at(-392,2+26*w,.3*w);path('M10 0C-20-60-80-80-120-70C-90-30-86 20-124 60C-80 70-20 50 10 0Z','#2f6fae');done();khoi(th,'#4f9ad8');trong(th,()=>{khoi([[280,10],[120,16],[-60,30],[-260,20],[-260,120],[280,120]],'#eaf6ff');for(let i=0;i<6;i++)curve(230-i*22,34+i*3,150-i*20,60+i*2,40-i*30,64+i*3,'#a8cfe8',5);khoi([[260,-90],[90,-140],[-90,-112],[-60,-96],[80,-116],[220,-74]],'#8fc8f0')});khoi([[90,50],[40,70],[0,140+14*w,1],[70,120],[130,66]],'#2f6fae');khoi([[-210,34],[-250,40],[-272,82-10*w,1],[-220,66]],'#2f6fae');eye(176,-34,16,{look:[.4,.1]});curve(262,-6,200,14,130,2,'#24507f',6);done()}
// nhà ống
function nhaOng(x,y,w,h,c,o={}){const {tang=4,seed=1,mai=1,cua='#8fd8e8',sang=0}=o;box(x,y-h,w,h,c);box(x+w*.82,y-h,w*.18,h,dark(c,.14));const th=h/tang;for(let i=0;i<tang;i++){const yy=y-h+i*th;box(x-8,yy,w+16,12,lite(c,.35));if(i<tang-1){box(x+w*.16,yy+th*.24,w*.28,th*.52,dark(c,.3),4);box(x+w*.19,yy+th*.28,w*.22,th*.44,sang&&rand(seed+i)>.5?'#ffe48a':cua,2);box(x+w*.54,yy+th*.24,w*.24,th*.62,dark(c,.3),4);box(x+w*.57,yy+th*.28,w*.18,th*.56,sang&&rand(seed+i+4)>.5?'#ffe48a':cua,2);for(let j=0;j<8;j++)box(x+w*.1+j*w*.1,yy+th*.76,5,th*.2,dark(c,.38));box(x+w*.08,yy+th*.74,w*.78,7,dark(c,.38),3);if(rand(seed+i*3)>.4)for(let j=0;j<4;j++)oval(x+w*(.18+.16*j),yy+th*.74,w*.07,th*.09,j%2?'#3fae5f':'#6fd06a')}else{box(x+w*.1,yy+th*.2,w*.72,th*.8,'#6f7f9a',4);for(let j=0;j<6;j++)box(x+w*.1,yy+th*(.26+j*.12),w*.72,5,'#93a3bd')}}if(mai){box(x+w*.2,y-h-46,w*.34,40,'#b8c8d8',14);box(x+w*.24,y-h-10,6,12,'#6f7f9a');box(x+w*.46,y-h-10,6,12,'#6f7f9a');line(x+w*.78,y-h,x+w*.78,y-h-70,'#6f7f9a',5);for(let i=0;i<3;i++)line(x+w*.78-20+i*4,y-h-66+i*16,x+w*.78+20-i*4,y-h-66+i*16,'#6f7f9a',4)}}
// chim đủ loại: k chọn dáng
function chimNho(x,y,s,i,o={}){const {t=T,bay=0,dir=1,look=[.4,0]}=o,C=[['#f2545f','#ffd34d'],['#3f9fe0','#ffffff'],['#ffb02e','#7a3a2a'],['#5fc87a','#ffe9a0'],['#8a6ad0','#ffc0e0'],['#ffffff','#2a2440'],['#6b4a3a','#ffe0b0'],['#2fb8b0','#ff9f5f']][i%8],kieu=i%4,co=kieu===1?60:kieu===2?14:0;at(x,y+(bay?10*sin(t*9+i):0),bay?-.1:0,s*dir,s);poly([[-30,-34],[-96,-30-10*(kieu===0)],[-92,-8],[-26,-16]],dark(C[0],.25));if(!bay)for(const d of[-6,10])line(d,-14,d,kieu===1?34:4,'#e08a2a',5);khoi([[-46,-30],[-10,-62],[34,-56],[48,-30],[20,-6],[-24,-8]],C[0]);khoi([[44,-44],[48,-24],[18,-6],[-10,-8],[20,-26]],C[1]);if(co)thon(34,-48,13,52,-60-co,11,C[0]);dot(co?54:42,-66-co,kieu===2?30:23,C[0]);const X=co?54:42,Y=-66-co;if(kieu===2){for(const d of[-1,1])poly([[X+d*24,Y-10],[X+d*24,Y-42],[X+d*4,Y-26]],C[0]);oval(X,Y+2,24,18,C[1]);eyes(X,Y-2,9,{gap:2.4,look});poly([[X-6,Y+8],[X+6,Y+8],[X,Y+20]],'#ff9a2e')}else{poly(kieu===3?[[X+14,Y-12],[X+66,Y+8],[X+50,Y+18],[X+14,Y+10]]:kieu===1?[[X+16,Y-6],[X+80,Y+4],[X+16,Y+8]]:[[X+18,Y-8],[X+44,Y+2],[X+18,Y+9]],'#ff9a2e');eye(X+7,Y-5,8,{look})}
  if(bay){const f=sin(t*9+i);poly([[-22,-46],[20,-50],[-6,-50-96*f],[-52,-44-84*f]],dark(C[0],.14));}else khoi([[24,-44],[-6,-48],[-50,-24,1],[-16,-16],[14,-22]],dark(C[0],.18));done()}
function coDai(x,y,s){at(x,y,0,s);for(const[a,c]of[[-50,'#7a4a9a'],[60,'#7a4a9a'],[-20,'#a86ad0'],[90,'#a86ad0']])box(a-16,-90,32,92,c,10);curve(-90,-110,-190,-110,-250,-40,'#a86ad0',26);khoi([[-120,-110],[-60,-170],[60,-176],[130,-130],[110,-74],[-80,-70]],'#a86ad0');g.beginPath();g.moveTo(100,-130);g.quadraticCurveTo(190,-170,190,-300);pen('#a86ad0',40);oval(212,-310,46,26,'#a86ad0');khoi([[-90,-80],[0,-96],[100,-84],[90,-70],[-70,-68]],'#e8c8ff');eye(214,-318,10,{});done()}
function goiMi(x,y,s,r,i){at(x,y,r,s);const c=['#ff5f6f','#ffb02e','#3fb87a','#7a6cf0'][i%4];box(-46,-34,100,76,'#1b0b2e33',6);poly(Array.from({length:22},(_,j)=>j<11?[-50+j*10,-38+(j%2)*7]:[-50+(21-j)*10,38-(j%2)*7]),c);box(-50,-22,100,44,lite(c,.55));for(let j=0;j<3;j++){g.beginPath();for(let q=0;q<=14;q++)g.lineTo(-42+q*3.4,-10+j*10+4*sin(q*1.6+j));pen('#e8932a',4)}hatRoi1(26,2,.8);done()}
function hatRoi1(x,y,s,c='#8a4a2a'){at(x,y,.4,s);khoi([[0,-18,1],[13,2],[0,17],[-13,2]],c);curve(-4,-8,-7,2,-3,10,lite(c,.4),3);done()}
KZ.film({
'kim-quay-tit'(s){vaoNgan(s,6,['#2a5f6a','#c8a0ff'],()=>{const k=s.t,a=s.at('Một trăm nghìn')-.2,b=s.at('Ba trăm nghìn')-.2,b2=s.at('gấp ba')-.45,to=smooth((k-a)/.8),to2=smooth((k-b)/.7),n3=k-b2;
    camera(960,lerp(560,535,smooth(k/3)),lerp(1.1,1.0,smooth(k/3)));const nam=k*1.4,A=frac(nam);rungXa('non',{y:540,dx:120,mt:null});
    // mặt trời chạy vèo vèo: mỗi vòng là một quãng dài
    for(let j=0;j<5;j++){const q=frac(nam-j*.035),an=PI+q*PI;g.save();fade(j?.22-.04*j:1);dot(960+cos(an)*1000,620+sin(an)*560,70-j*8,j?'#fff3a0':'#fffbe0');if(!j)glow(960+cos(an)*1000,620+sin(an)*560,240,'#fff3a0',.6);g.restore()}
    for(let i=0;i<5;i++){const h=smooth((k-1+i*.2)/5);cayCo([90,330,1590,1830,1360][i],800,(.5+.75*h)*[1.1,.8,.85,1.15,.6][i],i%2?'#3fae5a':'#5fc850','#a06c3c',{l:i<2?60:-60,t:k*2,sway:.06})}
    datCan('non',800,{seed:6});for(let i=0;i<7;i++)hoaMoc(120+i*290,880+50*rand(i),18+6*sin(k*5+i),i%2?'#ff6fa8':'#ffffff');
    // cân đòn: bên trái thú trước thảm họa (bóng mờ), bên phải con cháu
    const wT=k<b?1:1+2*smooth((n3-.15)/.3),wP=lerp(lerp(.15,1,to),3,to2),ng=clamp((wP-wT)*.16,-.2,.2)+.02*sin(k*3)*exp(-abs(wP-wT)),X=960,Y=330,L=470;poly([[X-30,860],[X-16,Y],[X+16,Y],[X+30,860]],'#8a5530');poly([[X+4,860],[X+4,Y],[X+16,Y],[X+30,860]],'#6b3f26');khoi([[X-170,880],[X-120,846],[X,836],[X+120,846],[X+170,880]],'#a06c3c');at(X,Y,ng);box(-L-26,-15,2*L+52,30,'#c98a4a',15);box(-L-26,-15,2*L+52,11,'#efb870',6);done();dot(X,Y,30,'#ffd34d');dot(X,Y,14,'#a06c3c');
    const dia=e=>{const x=X+e*L*cos(ng),y=Y+e*L*sin(ng);const y2=y+400;for(const d of[-1,1])line(x,y,x+d*250,y2,'#7a4a2c',7);khoi([[x-290,y2,1],[x+290,y2,1],[x+200,y2+52],[x-200,y2+52]],'#e8a84a');box(x-296,y2-10,592,20,'#ffd98a',10);return[x,y2-10]};
    const[lx,ly]=dia(-1),[rx,ry]=dia(1),mo2={c:'#8a7ab0',d:'#6a5a94',l:'#b0a0d0',b:'#e0d4f4'};
    thuTo(lx-(n3>0?130*smooth(n3/.3):0)-16,ly,.56,{...mo2,look:[.6,0]});if(n3>0)for(let i=0;i<2;i++){const p=clamp((n3-i*.2)/.35),yy=[ly,ly-116][i];if(p>0)thuTo(lx+[120,-10][i],yy-700*(1-inCubic(p)),.56,{...mo2,look:[.6,0]})}
    if(to<.5)khoai(rx-10,ry,lerp(.62,1.25,to*2),{dir:-1,look:[.6,.1],open:.3,tai:.3*sin(k*6)});else thuTo(rx+20,ry,lerp(lerp(.3,.56,to*2-1),.82,to2),{dir:-1,look:[.6,0],nhai:to2,mood:0});if(to>.35&&to<.75)puff(rx,ry-90,(k-a-.25)*1.3,{c:'#ffffff',r:240,n:11,dur:.7});if(k>b)for(let i=0;i<3;i++)spark(rx+[-220,230,120][i],ry-[230,190,300][i],24+8*sin(k*8+i),'#ffffff');
    tag(960,140,k<b?'100.000 năm':'300.000 năm',{p:k<b?s.on('Một trăm nghìn',.4,.2):s.on('Ba trăm nghìn',.4,.2),size:88,b:k<b?'#1f8f7f':'#7a4ad0'});tag(1690,300,'×3',{p:clamp((n3-.35)/.4),size:120,b:'#f2245f'});khungLa('non',1,{kieu:1});motes(24,{c:'#ffffc0',r:7});done()},1.5)},

'chau-chat'(s){const b=s.at('lặn xuống')-.55,c=s.at('Có một nhánh')-.45,d=s.at('xem phim')-.3,k=s.t,x=lerp(lerp(900,2700,inOut((k-b)/1.0)),4560,inOut((k-c)/1.0))+18*k,zz=smooth((k-d)/1);
  camera(lerp(x,4600,zz),lerp(540,560,zz),lerp(1,1.1,zz));
  // rừng → biển → phòng khách, liền một dải
  g.fillStyle=vgrad(0,900,'#4fd0d8','#b8f4d8','#fff6c8');g.fillRect(-400,-200,6400,1500);dot(1500,190,100,'#fffbe0');glow(1500,190,380,'#fff6b0',.7);for(let i=0;i<9;i++)cloud(i*430+60+k*14,140+90*rand(i),.7+.4*rand(i+3),'#ffffff');
  if(x<2500){for(let i=0;i<8;i++)cayMoc(-120+i*250,880,1.1+.4*rand(i),i%2?'#8fdc7a':'#6fcf80','#8fb870');g.fillStyle='#4fb860';g.fillRect(-400,850,2300,500);for(let i=0;i<9;i++)duongXi(i*230-60,900,1.0,{a:'#2f9f5a',b:'#6fd46a',seed:i});
    // cây lớn, hai linh trưởng, một con dơi
    thon(560,1100,90,640,-200,60,'#8a4a34');box(590,200,26,600,'#a8623f',12);thon(620,360,34,1240,250,14,'#8a4a34');thon(630,560,30,130,430,12,'#7a4030');for(const[a,e,r]of[[1240,220,150],[1100,150,120],[360,-20,230],[700,-60,260],[960,-30,190],[110,400,120]])dot(a,e,r,'#2f9f5a'),dot(a-20,e-24,r*.72,'#4fc06a');giat(26,150,-60,1200,330,'#8fe07a',{w:50});
    linhTruong(980+30*sin(k*1.5),322,1.35,{t:k*1.4});linhTruong(330,494,1.05,{dir:-1,t:k*1.4+2,c:'#d08a4a',d:'#9a5a30'});khoai(860,985,.9,{look:[.5,-.8],open:.4})}
  if(x>1500&&x<4200){const m=q=>620+10*sin(q*.012+k*2);g.beginPath();g.moveTo(1750,1300);for(let q=1750;q<=3760;q+=40)g.lineTo(q,m(q));g.lineTo(3760,1300);g.closePath();fill(vgrad(600,1200,'#2fc0e0','#1f7fc8','#1a4f9a'));for(let i=0;i<30;i++)box(1800+rand(i)*1850,650+rand(i+4)*400,60+70*rand(i+8),6,'#7fe0f040',3);khoi([[1600,1300,1],[1640,800],[1760,640],[1900,700],[1990,900],[2100,1300,1]],'#e8c07a');khoi([[1600,1300,1],[1640,850],[1750,700],[1840,800],[1900,1300,1]],'#c8965a');for(let i=0;i<7;i++){const X=2150+i*230;for(let j=0;j<4;j++)curve(X+j*22,1110,X+j*22+30*sin(k+j),1010,X+j*26-20+36*sin(k*1.3+j),900-40*(j%2),['#2f9f8a','#3fbf8a'][j%2],14)}
    caVoi(lerp(2450,2760,smooth((k-b)/2.6)),840,1.15,{t:k*1.4});caVoi(3240,960,.5,{t:k*1.7+1});for(let i=0;i<7;i++)fish(2200+i*200+60*k,730+230*rand(i),.55,{seed:i,c:i%2?'#ffd34d':'#ff7f9a'});for(let i=0;i<18;i++){const e=frac(k*.3+rand(i));g.beginPath();g.arc(2150+rand(i+3)*1400,1080-440*e,5+9*rand(i+5),0,TAU);pen('#d8fbff',3)}}
  if(x>3000){const X=3700;g.fillStyle='#3f2f6a';g.fillRect(X-40,-200,1900,1500);box(X,60,2600,1500,'#5a4390');for(let i=0;i<18;i++)box(X+i*146,60,70,800,'#654c9c');box(X-60,20,2700,50,'#c96a5a');box(X,850,2600,400,'#8a4f6a');giat(22,X+20,870,2400,140,'#a8637a',{w:140,h:8});oval(4700,960,560,70,'#c9546a');oval(4700,960,500,56,'#e87a82');
    // màn hình đang chiếu Chị Đại
    const tx=3960,ty=250;glow(tx+330,ty+210,760,'#8fd8ff',.45);box(tx-20,ty-20,700,420,'#1b1030',18);g.save();g.beginPath();g.rect(tx,ty,660,371);g.clip();g.translate(tx,ty);g.scale(660/1920,660/1920);canhCu('chi-dai',1.2+(k-c)*.62);g.restore();box(tx+60,ty+410,540,26,'#3a2458',8);box(tx-10,ty+436,680,170,'#a85a4a',12);box(tx+10,ty+456,310,130,'#c9745a',8);box(tx+340,ty+456,310,130,'#c9745a',8);dot(tx+296,ty+520,9,'#ffd98a');dot(tx+364,ty+520,9,'#ffd98a');
    // ảnh cụ tổ Khoai trên tường
    khungAnh(5200,280,230,250,.03,()=>{glow(0,0,150,'#8fe0c0',.9);khoai(-10,138,.95,{bong:0,look:[-.6,.1],shut:0})},'#ffc85a');
    // ghế dài và khán giả: hai người, một con mèo — đều là thú có vú
    box(4760,640,680,250,'#2fa8a0',50);box(4740,800,720,140,'#3fc0b4',36);for(const e of[4730,5400])box(e,720,84,226,'#1f8f8a',36);const cu=k>d?abs(sin(k*9))*.5:.1;folk(0,4960,900,1.2,{dir:-1,pose:'sit',look:[.6,-.1],open:cu,rh:[60,-70],lh:[30,-60],bun:true,hold(){box(-30,-34,56,64,'#ff5f6f',6);for(let i=0;i<3;i++)box(-26+i*20,-34,9,64,'#fff');for(let i=0;i<6;i++)dot(-24+i*10,-38-6*(i%2),10,'#fff3c0')}});folk(3,5190,900,1.2,{dir:-1,pose:'sit',look:[.6,-.1],open:.2+cu,smile:1,bun:false});
    at(5330,806,0,.9);khoi([[-50,0],[-44,-50],[0,-66],[46,-50],[56,0]],'#ffb25c');curve(50,-10,100,-20,90,-80+14*sin(k*3),'#ffb25c',16);dot(-34,-72,32,'#ffb25c');for(const e of[-1,1])poly([[-34+e*28,-82],[-34+e*24,-122],[-34+e*4,-98]],'#ffb25c');eyes(-40,-74,8,{gap:2.6,look:[-.6,0]});done();
    for(let i=0;i<3;i++){const p=clamp((k-d-i*.2)/.9);if(p>0&&p<1)dot(4860-140*p-i*20,760-190*sin(p*PI)-i*14,10,'#fff3c0')}}
  done()},

'lop-set'(s){const a=s.at('chỉ là một lớp')-.3,b=s.at('Phía dưới')-.35,c=s.at('Phía trên')-.3,k=s.t,Y=q=>470+16*sin(q*.004)+7*sin(q*.013),z=inOut((k-a+.2)/1.3),tr=smooth((k-c)/.8),du=smooth((k-b)/.7);
  camera(lerp(760,960,z),lerp(480,lerp(lerp(540,600,du),470,tr),z),lerp(3.3,lerp(1.0,1.08,tr),z));bg('#ffe0a8','#ffb98a');
  // vách đá nhiều tầng
  const L=[[-40,'#f7d79a'],[70,'#f0b87a'],[170,'#f7cf98'],[260,'#e8a870'],[340,'#f2c490'],[Y,'#8a6a8a'],[600,'#a86a5a'],[720,'#8f5650'],[850,'#a8705a'],[980,'#7a4448']];
  L.forEach(([y0,c2],i)=>{const f=q=>typeof y0==='function'?y0(q)+24:y0+14*sin(q*.005+i)+6*sin(q*.017+i*2);g.beginPath();g.moveTo(-200,1500);for(let q=-200;q<=2200;q+=40)g.lineTo(q,f(q));g.lineTo(2200,1500);g.closePath();fill(c2);giat(13,-60,(typeof y0==='function'?500:y0+24),W+160,70,i%2?lite(c2,.2):dark(c2,.12),{w:90,h:7})});
  for(let i=0;i<9;i++){const x=120+i*230;curve(x,-60,x+20,200,x-10+30*rand(i),420,'#c98a5a55',6)}
  // lớp sét: mỏng, sẫm, lấp lánh hạt thủy tinh
  const dai=(d0,d1,c2)=>{g.beginPath();for(let q=-200;q<=2200;q+=40)g.lineTo(q,Y(q)+d0);for(let q=2200;q>=-200;q-=40)g.lineTo(q,Y(q)+d1);g.closePath();fill(c2)};dai(-6,30,'#5f4a78');dai(0,24,'#d8d0e8');dai(16,24,'#b04a5a');for(let i=0;i<70;i++){const q=rand(i)*2000-40,yy=Y(q)+4+16*rand(i+3);dot(q,yy,2+2.4*rand(i+5),['#5fd8c8','#8a6ad0','#ffb84a','#ffffff'][i%4])}for(let i=0;i<9;i++){const q=460+i*70;spark(q,Y(q)+10,(7+4*sin(k*5+i*2))*(1-.3*z),'#ffffff')}
  // phía dưới: Chị Đại, sọ Ba Sừng, vỏ cúc đá, trứng
  xuongKL(900,930,1.02,{c:'#fff0d8',d:'#e0b890',mat:'#5f3438'});{at(1590,860,.12,1.0);khoi([[-90,-20],[-110,-110],[-50,-170],[30,-160],[70,-90],[60,-10]],'#e0b890');for(let i=0;i<5;i++)dot(-70+i*30,-120-20*sin(i),13,'#a86a5a');khoi([[0,-90],[70,-96],[150,-40],[190,20],[150,40],[40,30],[-10,-20]],'#fff0d8');thon(60,-90,18,170,-190,5,'#fff0d8');thon(40,-96,18,120,-220,5,'#e0b890');thon(150,-30,13,190,-84,4,'#fff0d8');dot(70,-36,18,'#5f3438');done()}dongHo(260,800,84,{lit:0,hand:0,icon:0});for(let i=0;i<4;i++)oval(1290+i*46,1010-8*(i%2),24,32,i%2?'#fff0d8':'#f0d0a8',.2*(i-1));
  // phía trên: lá, ốc, một hàng dấu chân ba ngón nhỏ xíu
  for(let i=0;i<4;i++)laTo(260+i*430,270,.32,1.2+i*.7,'#c98a5a');for(let i=0;i<7;i++){const x=1050+i*92,y=172-16*i+14*(i%2);const p=smooth((k-c-.5-i*.1)/.25);g.save();fade(.35+.65*p);for(const e of[-.6,0,.6])line(x,y,x+34*cos(e-.17),y+34*sin(e-.17),'#8a4f34',8);line(x,y,x-14,y+3,'#8a4f34',7);g.restore()}
  // tối, chỉ có đèn của Đom
  const dx=lerp(lerp(640,1430,smooth((k-b-.2)/1.4)),lerp(700,1250,smooth((k-c-.4)/1.3)),tr),dy=lerp(lerp(lerp(424,300,z),690,du),220,tr);g.save();g.fillStyle=g.createRadialGradient(dx,dy,120,dx,dy,lerp(560,680,z));g.fillStyle=rgrad(dx,dy+20,150,lerp(520,760,z),'#1a0e3a00','#1a0e3a3c','#1a0e3a96');g.fillRect(-400,-300,W+800,H+700);g.restore();
  callout(1430,330,1180,Y(1180)+12,'đúng một lớp này',{p:clamp((k-a-.45)/.5)*(1-smooth((k-b)/.3)),size:58,b:'#7a2f6a'});
  dom(dx,dy,lerp(.36,.95,z),{dir:tr>.5||du>.5?1:1,look:[.6,du>.5&&tr<.5?.6:0],glow:1,rh:[108,-50+10*sin(k*3)],open:tr>.6?.3:.1,mood:tr>.6?-.2:0});if(tr>.7)text(dx+150,dy-110,'?',110,{c:'#fff6c8',w:900,qa:false});done()},

'khoan-da'(s){const b=s.at('Từ đầu phim')-.1,c=s.at('bỏ qua một')-.1,d=s.at('Bạn có thấy')-.35,k=s.t,FL=[['lop-set',7.4],['mieng-ho',6.2],['lanh',8.6],['ho-day',5],['troi-lo-nuong',5],['cham-bien',4],['sang-ay',1.6]],u=6*inOut((k-.55)/(c-.6)),thu=smooth((k-.1)/.45);
  bg('#2a1436','#4a2050');
  if(k<d+.45){const v=smooth((k-c+.1)/.8),fA=anhCu('sang-ay',1.6),P=(q=>[q[0],q[1]-26*q[2],q[2]])(fA.p||[1440,950,1.3]),Z=lerp(lerp(1,.66,thu),2.1,v),cx=lerp(960,P[0]-60,v),cy=lerp(540,P[1]-70,v);
    g.save();g.translate(960,540);g.scale(Z,Z);g.translate(-cx,-cy);if(k>.55&&k<c-.2){g.translate(0,5*sin(k*50))}box(-6000,-120,14000,H+240,'#160a22');for(let i=-60;i<80;i++){const x=i*150+frac(u*13.6)*150;for(const y of[-92,H+34])box(x,y,84,58,'#e8d8c8',12)}
    for(let i=0;i<FL.length;i++){const x=(u-i)*2040;if(abs(x)<2700){g.drawImage(anhCu(...FL[i]).c,x,0);if(k<c-.2&&u>.1&&i<6)box(x,0,W,H,'#ffb04a18')}}
    if(v>0){const R=lerp(520,172,v);g.save();fade(.62*v);g.beginPath();g.rect(-3000,-3000,9000,9000);g.arc(P[0],P[1],R,0,TAU,true);fill('#160a2e');g.restore();ring(P[0],P[1],R+6*sin(k*6),'#ffe04a',12);}g.restore();
    // dấu tua lại
    if(thu>.5&&k<c-.1){const on=frac(k*2.4)<.65;if(on)for(const e of[0,1])poly([[150+e*76,120],[150+e*76,220],[76+e*76,170]],'#ffffff')}}
  // bốn khung: con chim có mặt ở cả bốn
  const q=(k-d)/.4;if(q>0){const O=[['sang-ay',1.6],['chi-dai',1.6],['tieng-no-muon',7.6],['ba-sung',4]];O.forEach(([id,t],i)=>{const p=outCubic((k-d-i*.09)/.45);if(p<=0)return;const f=anhCu(id,t),w=930,h=w*9/16,x=[20,970,20,970][i],y=[12,12,546,546][i],ex=lerp(i%2?W+60:-w-60,x,p),kk=w/1920,m=smooth((k-d-.65-i*.14)/.35),B=(q=>[q[0],q[1]-24*q[2],q[2]])(f.p||[960,540,1]);g.save();g.beginPath();g.roundRect(ex,y,w,h,14);g.clip();g.translate(ex,y);g.scale(kk,kk);g.drawImage(f.c,0,0);if(m>0){const R=lerp(420,max(150,128*B[2]),m);g.save();fade(.56*m);g.beginPath();g.rect(0,0,W,H);g.arc(B[0],B[1],R,0,TAU,true);fill('#160a2e');g.restore();ring(B[0],B[1],R+8*sin(k*6+i),'#ffe04a',18)}g.restore()})}},

'chim-dat'(s){const a=s.at('kiếm ăn')-.2,b=s.at('Rừng cháy')-.35,c=s.at('mất nhà')-.5,d=s.at('Nó thì có lẽ')-.4,k=s.t,up=inOut((k-b)/.9)*(1-inOut((k-d)/1)),ch=smooth((k-b+.1)/.6),gan=(1-smooth((k-b)/.8))+smooth((k-d)/1);
  // một cây cao: gốc ở dưới (y≈900), tán ở trên (y≈-700)
  const Z=lerp(1,1.55,min(1,gan)),cy=lerp(lerp(560,690,min(1,gan)),-430,up);camera(lerp(960,900,min(1,gan)),cy,Z);
  const nen=ten=>{g.save();g.translate(0,cy*.72-400);rungXa(ten,{y:640,dx:80,mt:[1500,170,84],l1:0});g.restore();g.save();g.translate(0,cy*.2-110);if(ten==='sang'){for(let i=0;i<7;i++){const x=i*330-60;thon(x,1000,30,x+30,-1500,22,'#a84a72');box(x-14,-1100+rand(i)*300,16,1500,'#c4688a',8)}}else for(let i=0;i<7;i++){const x=i*330-60;thon(x,1000,30,x+30,-1500,18,'#51183a');for(let j=0;j<3;j++)flame(x+20,560-j*420,1.1+.4*rand(i+j),{seed:i+j})}g.restore()};nen('sang');if(ch>0){g.save();fade(ch);nen('lua');g.restore()}
  const M=(p,q)=>mix(p,q,ch);datCan(ch>.5?'lua':'sang',850,{seed:14,co:ch>.5?0:1});if(ch>.5&&k>d){g.save();fade(.5);giat(40,-40,880,W+80,180,'#c8a0a8',{w:60,h:9});g.restore()}
  // thân cây lớn
  thon(1240,960,150,1190,-900,78,M('#8b3f66','#3a1226'));box(1130,-600,30,1300,M('#a8557c','#52203a'),14);box(1230,-300,22,900,M('#a8557c','#52203a'),11);khoi([[1040,960,1],[1100,800],[1250,760],[1390,820],[1460,960,1]],M('#8b3f66','#3a1226'));for(const[x1,y1,x2,y2,r]of[[1190,-420,620,-560,34],[1200,-560,1720,-700,34],[1190,-760,900,-1000,26]])thon(x1,y1,r,x2,y2,10,M('#8b3f66','#3a1226'));
  if(ch<1){g.save();fade(1-ch);for(const[x,y,r]of[[600,-640,230],[900,-900,280],[1250,-960,300],[1650,-820,260],[1500,-1060,240]]){dot(x,y,r,'#157f85');dot(x-30,y-36,r*.72,'#25a99a')}g.restore()}else{for(let i=0;i<11;i++)flame([620,760,900,1040,1200,1360,1500,1660,960,1120,1290][i],[-550,-520,-490,-460,-880,-600,-640,-690,-920,-780,-560][i],1.2+.6*rand(i),{seed:i})}
  // tổ trên cành và hai con chim trên cây
  const roiT=max(0,k-c),ty=-590+(roiT>.15?900*pow(roiT-.15,2):0),tx=800;at(tx,ty,roiT>0?.06*sin(k*34)+roiT*.8:0,1.5);khoi([[-80,-20],[-60,24],[0,40],[60,24],[80,-20],[40,-8],[-40,-8]],'#a8683a');for(let i=0;i<12;i++)line(-76+i*13,-18+rand(i)*20,-50+i*13,4+rand(i+3)*24,i%2?'#d9a05a':'#7a4426',6);done();if(roiT>.15&&roiT<1.4)for(let i=0;i<5;i++)dot(tx+40*sin(i*3),ty-60-60*i,9-i,'#ffd34d');
  for(let i=0;i<3;i++){const f=smooth((k-b-.7-i*.25)/1.6),x=[720,930,1500][i],y=[-640,-600,-760][i];chimNho(x+f*(i%2?-700:700),y-f*520+0,1.45,[1,4,3][i],{bay:f>0?1:0,dir:i%2?-1:1})}
  // con chim nhỏ dưới đất: đi, mổ, rồi rúc vào hốc rễ
  oval(1236,936,130,86,'#1b0b22');const di=clamp(k/ (b-.1)),ruc=smooth((k-b-.1)/.8),X=lerp(lerp(560,850,smooth(di*1.3)),1226,ruc),mo=k>a&&k<b?max(0,sin((k-a)*8)):0;chimDat(X,lerp(992,1002,ruc),lerp(2.15,1.7,ruc),{di:di<.76?k*2.4:ruc>0&&ruc<1?k*4:null,dir:ruc>.98?-1:1,mo:mo*1.5,look:k>d?[.2,-.9]:[.5,.2],mood:0});if(ruc>0){khoi([[1070,1010,1],[1110,900],[1140,860],[1150,930],[1140,1010,1]],'#3a1226');khoi([[1320,1010,1],[1330,900],[1370,850],[1420,1010,1]],'#3a1226')}
  // lông vũ bay
  if(k<b){const p=clamp((k-s.at('lông vũ')+.3)/.4);for(let i=0;i<5;i++){const e=frac(k*.22+i/5);at(X-140-120*i+60*sin(k*1.6+i),560+460*e,.8*sin(k*2+i),1.1*p);path('M0 0C-34-40-30-110 0-140C30-110 34-40 0 0Z',i%2?'#2fb8b0':'#ff9f5f');line(0,20,0,-120,'#fff6e0',5);done()}}
  if(ch>0)for(let i=0;i<30;i++){const e=frac(k*.3+rand(i));dot(rand(i+3)*2000,cy+560-1200*e,5+5*rand(i),i%2?'#ffd34d':'#ff8a3d')}done()},

'mo-hat'(s){const a=s.at('mổ được')-.2,b=s.at('Lúc cả hành tinh')-.3,c=s.at('mỗi hạt')-.25,k=s.t,z=inOut((k-b)/1.1),g3=smooth((k-c)/.4);
  camera(lerp(900,960,z),lerp(420,590,z),lerp(1.75,1,z));rungTrui('heo',{y:300,dx:220,mt:[440,140,70]});roi(50,{c:'#fff0e8',r:7,sp:.07});
  // mặt cắt đất: kho hạt
  g.beginPath();g.moveTo(-200,1500);for(let i=0;i<=44;i++)g.lineTo(-200+i*54,520+12*sin(i*.8));g.lineTo(2200,1500);g.closePath();fill('#6b3f4a');g.beginPath();g.moveTo(-200,1500);for(let i=0;i<=44;i++)g.lineTo(-200+i*54,640+16*sin(i*.6+1));g.lineTo(2200,1500);g.closePath();fill('#8a5248');g.beginPath();g.moveTo(-200,1500);for(let i=0;i<=44;i++)g.lineTo(-200+i*54,850+14*sin(i*.7+3));g.lineTo(2200,1500);g.closePath();fill('#5f3444');giat(70,-60,560,W+120,520,'#a86a55',{w:60,h:7});for(let i=0;i<14;i++)rock(rand(i)*W,900+170*rand(i+5),18+26*rand(i+1),{c:'#7a4a5f',seed:i});for(let i=0;i<7;i++)curve(120+i*290,530,150+i*290,620,100+i*290,720,'#4a2436',9);
  g.beginPath();g.moveTo(-200,560);for(let i=0;i<=44;i++)g.lineTo(-200+i*54,494+12*sin(i*.8));for(let i=44;i>=0;i--)g.lineTo(-200+i*54,530+12*sin(i*.8)+8*(i%2));g.closePath();fill('#f4e0dc');
  // hạt nằm sẵn → đổi thành gói mì xếp kệ
  const N=24;for(let i=0;i<N;i++){const x0=130+rand(i*3)*1660,y0=610+rand(i+7)*400,cc=i%8,rr=floor(i/8),x1=290+cc*192,y1=672+rr*142,p=inOut((k-c-.02*i)/.55),x=lerp(x0,x1,p),y=lerp(y0,y1,p)-60*sin(p*PI);if(p<.5)hatRoi1(x,y,1.5*(1-p),i%3?'#e8b05a':'#c9743f');else goiMi(x,y+3*sin(k*4+i),1.25*(p*2-1),.05*sin(i*3),i)}
  if(g3>0)for(let r=0;r<3;r++){g.save();fade(g3);box(180,728+r*142,1560,15,'#ffd98a',7);g.restore()}
  // chim mổ
  const nh=bump(k,a-.3,a,b-.3,b),mo=k<b?nh*max(0,sin((k-a)*10)):k>c+.4?max(0,sin((k-c)*5))*.8:0,X=830;chimDat(X,508,2.1,{mo:mo*1.55,look:k>b&&k<c?[.3,-.8]:[.5,.6],di:null,shut:undefined});if(mo>.8)for(let i=0;i<6;i++){const e=frac(k*3+i/6);dot(X+190+90*e*cos(i*1.4),500-80*e+90*e*e,8*(1-e)+2,'#fff')}if(k>a+.5&&k<b+.3&&mo<.4)hatRoi1(X+196,176,.9,'#ffd98a');
  // bếp trời tắt: một chiếc nồi nguội lăn trong gió
  khungLa('heo',.62*z,{kieu:1});done()},

'la-khung-long'(s){const a=s.at('Mà chim')-.2,b=s.at('Chim chính là')-.45,c=s.at('nhánh duy nhất')-.35,k=s.t,m=smooth((k-b)/.9),z=inOut((k-c)/1),w=lerp(1.12,1,smooth(k/2));
  camera(960,lerp(560,540,smooth(k/2)),w);bg('#ffb04a','#ff7a4f','#c8406a');
  // vách đá hứng nắng chiều
  khoi([[-200,-200,1],[2120,-200,1],[2120,860,1],[-200,860,1]],'#f29a5a');for(let i=0;i<8;i++){const y=60+i*105;g.beginPath();g.moveTo(-200,y);for(let q=-200;q<=2200;q+=60)g.lineTo(q,y+18*sin(q*.004+i)+8*sin(q*.015+i*2));g.lineTo(2200,y+60);for(let q=2200;q>=-200;q-=60)g.lineTo(q,y+44+18*sin(q*.004+i*1.3));g.closePath();fill(i%2?'#f7ae6a':'#e8864f')}giat(40,-60,20,W+120,780,'#ffc88a',{w:90,h:7});for(let i=0;i<6;i++)curve(180+i*330,-40,150+i*330,220,210+i*330,430+90*rand(i),'#c9643f',9);glow(560,1000,1100,'#ffe08a',.55);
  // bóng trên vách: chim → Chị Đại
  const rung=k>a&&k<b?sin(k*26)*.02*bump(k,s.at('không phải'),s.at('không phải')+.15,s.at('không phải')+.7,s.at('không phải')+.9):0,A=.88*(1-.55*z),xuong=max(.04,1-inCubic(m/.45)),len2=max(.04,outBack((m-.45)/.5));if(m<.45)bongDen(()=>{camera(960,540,w);at(0,850*(1-xuong),0,1,xuong);chimDat(1120+rung*900,850,lerp(4.2,4.8,m),{bong:0,mo:.05*sin(k*2),canh:k>a&&k<b?.12*abs(sin(k*8)):0});done();done()},'#7a1f4f',A);if(m>=.45)bongDen(()=>{camera(960,540,w);at(0,850*(1-len2),0,1,len2);trex(1130,850,1.08,{bong:0,open:.22*bump(k,b+.6,b+.85,c+.1,c+.5),mood:.4,dau:-.12*m});done();done()},'#7a1f4f',A);
  // cây phả hệ: mọi nhánh tắt, còn một nhánh tới con chim
  if(z>0){const G=[1660,860],nh=[[1500,560,1150,300,2],[1560,470,1420,230,1],[1660,500,1720,240,0],[1500,640,850,430,3]];g.save();fade(z);nh.forEach(([x1,y1,x2,y2,i],j)=>{const p=smooth((k-c-.1*j)/.6);g.beginPath();for(let q=0;q<=20*p;q++){const e=quad([G[0],G[1]],[x1,y1],[x2,y2],q/20);g.lineTo(...e)}pen('#8a3a55',17);if(p>.95){const tat=smooth((k-c-.75-.1*j)/.3);at(x2,y2-14,0,1.3);g.save();fade(1-.4*tat);dot(0,-30,86,'#ffd98a');if(i===0)baSung(-10,14,.23,{bong:0,shut:tat>.5?1:0});if(i===1)coDai(-6,16,.3);if(i===2)trex(-20,18,.19,{bong:0,dir:-1,shut:tat>.5?1:0});if(i===3)trex(-20,18,.17,{bong:0,dir:-1,c:{c:'#2f9f8f',d:'#1c6f70',l:'#7fd8c0',b:'#ffe9b8',s:'#ffb25c',m:'#ffd98a'}});g.restore();if(tat>.4){line(-50,-80,50,20,'#8a1f45',14);line(50,-80,-50,20,'#8a1f45',14)}done()}});g.restore();
    const p=smooth((k-c-.5)/.9);g.beginPath();for(let q=0;q<=30*p;q++){const e=quad([1660,860],[1250,380],[690,800],q/30);g.lineTo(...e)}pen('#fff6c0',30);pen('#ffd34d',18)}
  // mặt đất và con chim thật, đứng trước nắng
  g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=40;i++)g.lineTo(-200+i*60,866+14*sin(i*.7));g.lineTo(2300,1400);g.closePath();fill('#8a2f55');giat(40,-60,890,W+120,180,'#b04a62',{w:70,h:8});for(let i=0;i<6;i++)duongXi([60,250,1500,1700,1880,980][i],[960,1040,1010,1050,960,1070][i],.8,{a:'#5f1f48',b:'#7a2f55',seed:i});
  const X=lerp(-120,560,outCubic(k/1.2));glow(X,900,300,'#ffe9a0',.6);chimDat(X,960,2.0,{di:k<1.1?k*3:null,look:k>b?[.5,-.5]:[.4,0],mo:-.12*smooth((k-b)/.4),open:k>b+.6&&k<c+.3?.8:0,canh:k>b+.6&&k<c+.3?.5+.4*sin(k*20):0});motes(26,{c:'#ffe9a0',r:7});done()},

'day-dien'(s){const b=s.at('Sáng nào')-.4,c=s.at('trước nhà')-.35,d=s.at('chê bạn')-.25,k=s.t,z=inOut((k-b)/1.2);
  camera(lerp(960,1130,z),lerp(500,486,z),lerp(1,1.24,z));g.fillStyle=vgrad(-100,1000,'#6fc8f0','#b8ecf4','#fff0c8','#ffd0a8');g.fillRect(-600,-600,W+1200,H+1200);sun(300,300,84,{halo:2});clouds(6,{y0:60,y1:330,s:.8,a:.95});
  // dãy phố xa
  for(let i=0;i<13;i++)nhaOng(-120+i*170,1000,150,300+150*rand(i+2),['#f7c0b0','#ffe0a8','#bfe0d8','#d8c8f0'][i%4],{tang:4,seed:i,mai:1,cua:'#e8f8fa'});g.save();fade(.35);g.fillStyle='#ffe8d8';g.fillRect(-300,500,W+600,520);g.restore();
  // đàn chim: đủ kiểu, bay ngang trời rồi đậu
  for(let i=0;i<26;i++){const v=.16+.08*rand(i),e=frac(rand(i*3)+k*v),x=-160+e*2240,y=80+rand(i+5)*430+20*sin(k*2+i);if(z<1){g.save();fade(1-z);chimNho(x,y,.62+.6*rand(i+9),i,{bay:1});g.restore()}}
  // cột điện, chùm dây
  box(420,150,40,1000,'#8a93a8',6);box(426,150,12,1000,'#a8b2c4',4);for(const y of[230,330])box(300,y,280,18,'#6f7890',6);for(let i=0;i<6;i++)box(312+i*50,206+100*(i%2),14,26,'#e8f0f4',4);box(470,430,76,96,'#6f7890',8);const day=(y0,y1,sag)=>{g.beginPath();g.moveTo(-300,y0-40);g.quadraticCurveTo(60,y0+sag,360,y0);g.quadraticCurveTo(900,(y0+y1)/2+sag*2,1420,y1);pen('#2f3448',6)};day(232,300,50);day(236,350,70);day(334,420,60);
  const tren=(x,y0,y1,sag)=>{const q=(x-360)/1060,t2=q;return (1-t2)*(1-t2)*y0+2*(1-t2)*t2*((y0+y1)/2+sag*2)+t2*t2*y1};
  // nhà bạn: cửa sổ mở, người ngái ngủ
  nhaOng(1360,1240,620,1300,'#ffcf8a',{tang:4,seed:3,mai:0});box(1400,470,430,360,'#8a4a3a',10);box(1420,490,390,320,'#3f3a78',4);glow(1620,640,200,'#7a6cc8',.6);const day2=smooth((k-c)/.6);if(day2>0){g.save();g.beginPath();g.rect(1420,300,390,510);g.clip();const ng=bump(k,c+.4,c+.7,d-.05,d+.15);folk(1,1620,1010+240*(1-day2),1.55,{dir:-1,look:[.8,-.3],shut:ng>.3?.95:k<d?.62:.25,open:ng*.95,smile:.2,mood:k>d?-.4:0,c:{top:'#8fb8f0'},lh:[-50,-20],rh:ng>.2?[70,-190]:[60,-16],hat(){for(let i=0;i<6;i++)poly([[-52+i*18,-212],[-60+i*22,-262-10*(i%2)],[-34+i*18,-216]],'#1c123b')}});g.restore()}
  for(const e of[-1,1]){const o2=day2;at(e<0?1420:1810,490);poly([[0,0],[-e*lerp(195,-96,o2),lerp(0,-18,o2)],[-e*lerp(195,-96,o2),lerp(320,342,o2)],[0,320]],e<0?'#2f9f8f':'#3fb8a4');for(let j=0;j<6;j++)line(-e*8,34+j*50,-e*lerp(186,-88,o2),34+j*50+lerp(0,4,o2),'#1f7f74',6);done()}box(1390,826,450,24,'#fff0d0',6);for(let i=0;i<4;i++){box(1420+i*110,790,64,42,'#c9643f',6);for(let j=0;j<3;j++)oval(1436+i*110+j*16,780-10*(j%2),16,22,j%2?'#5fc86a':'#3fa85a')}for(let i=0;i<3;i++)hoaMoc(1450+i*120,762,13,'#ff6fa8');
  // con khủng long trên dây
  const ha=outBack((k-b-.1)/.8),bx=1130,by=tren(1130,334,420,60)+4*sin(k*3);if(k>b)chaoMao(lerp(600,bx,clamp(ha)),lerp(60,by+4,clamp(ha))+0,1.5,{canh:ha<.98?1+.6*sin(k*30):k>d?.18*abs(sin(k*8)):0,look:k>d?[.7,k%1.2<.6?.5:-.4]:[.7,.3],mo:k>d?.12*sin(k*9):.05*sin(k*2),open:k>d||k>b+.8&&k<c+.6?abs(sin(k*9)):0});for(let i=0;i<4;i++){const x=[640,730,850,560][i],y=tren(x,i%2?232:334,i%2?300:420,i%2?50:60);if(k>b-.2+i*.15)chimNho(x,y+2,.62,[0,3,7,1][i]===1?4:[0,3,7,4][i],{look:[.6,0]})}
  // gọi buổi sáng: nốt nhạc bay sang cửa sổ còn đóng
  if(k>b+.8&&k<c+.9)for(let i=0;i<4;i++){const e=frac((k-b)*.75+i/4);g.save();fade(sin(e*PI));at(1250+170*e,190+150*e+30*sin(e*9+i),.2*sin(k*5+i),.9+.3*(i%2));oval(-6,18,17,13,'#f2245f',-.4);line(8,14,8,-34,'#f2245f',7);curve(8,-34,30,-28,26,-4,'#f2245f',7);done();g.restore()}
  // chê: bong bóng có đồng hồ báo thức
  if(k>d){const p=outBack((k-d)/.4);at(858,186,.04*sin(k*3),p);khoi([[-130,-20],[-100,-110],[0,-136],[110,-106],[136,-10],[90,76],[-10,92],[-100,70]],'#ffffff');poly([[40,70],[110,70],[116,128]],'#ffffff');dot(0,-16,62,'#f2245f');dot(0,-16,48,'#fff6e0');for(const e of[-1,1])dot(e*46,-74,20,'#f2245f');line(0,-16,0,-50,'#3a1030',8);line(0,-16,26,2,'#3a1030',8);for(const e of[-1,1])curve(e*82,-46,e*(98+6*sin(k*30)),-16,e*82,14,'#ffb02e',7);done()}
  tag(960,150,'hơn 10.000 loài',{p:s.on('hơn mười nghìn',.4,.2)*(1-smooth((k-b)/.4)),size:92,b:'#1f6fb8'});done()},

'ket'(s){const a=s.at('Đồng hồ này')-.3,b=s.at('Nó vẫn')-.2,c=s.at('có một con')-.45,d=s.at('làm tổ')+.75,k=s.t,cx=1130,cy=500,R=310;
  // cận kim đồng hồ → lùi ra → ghé tổ → lùi hẳn về khuôn hình của cảnh đầu
  const z1=inOut((k-a)/1.4),z2=inOut((k-c)/1.1),z3=inOut((k-d-1.1)/1.9),A7=gocDH(7),rin=bkDH(A7-TAU+.35,R),tx=cx+R*.24,ty=cy-rin-4;
  camera(lerp(lerp(lerp(cx-30,980,z1),tx+20,z2),1000,z3),lerp(lerp(lerp(cy,560,z1),ty+20,z2),556,z3),lerp(lerp(lerp(1.9,1.12,z1),2.9,z2),1.1,z3));
  rungXa('sang',{y:520,dx:-40+k*4,mt:[500,190,80],l1:0});lightShafts({n:7,a:.14,h:1000,c:'#fff3c0'});
  // thành phố đứng đúng chỗ khu rừng cũ
  for(let i=0;i<14;i++){const h=170+190*rand(i+4);if(i!==4)nhaOng(-130+i*158,650,136,h,['#ffb0a8','#ffd8a0','#8fdcc8','#f7a0b8','#a8c8e8'][i%5],{tang:3+i%2,seed:i,cua:'#fff0c8'})}for(let i=0;i<5;i++)cayMoc([20,560,760,1560,1880][i],656,.5+.1*(i%2),i%2?'#1f9f97':'#2fb08a','#8b3f66');
  bo('sang',[[-300,640,1],[-100,632],[300,650],[760,636],[1200,652],[1700,630],[2200,644,1],[2200,820,1],[-300,820,1]]);coBo([[-100,632],[300,650],[760,636],[1200,652],[1700,630],[2100,640]],'sang',{n:16,h:40});for(let i=0;i<5;i++)duongXi(80+i*480,676,.5+.12*(i%2),{seed:i});
  // chỗ Ba Sừng từng đứng uống nước: giờ là một con trâu và con cò trên lưng
  {const u=.5+.5*sin(k*.9);at(470,744,0,1.12);softShadow(0,4,250,24,.34);const c1='#5a4a6a',c2='#40324f';for(const[x,q]of[[-120,c2],[120,c2],[-84,c1],[150,c1]])box(x-20,-110,40,112,q,12);curve(-168,-190,-214,-130,-196,-60+14*sin(k*2),c2,12);khoi([[-176,-190],[-90,-236],[60,-232],[170,-206],[196,-130],[120,-74],[-110,-72],[-180,-120]],c1);khoi([[-150,-196],[-60,-228],[70,-222],[20,-206],[-80,-206]],'#75638a');at(186,-176,.62+.22*u);khoi([[-20,-40],[50,-46],[130,-14],[142,26],[90,42],[0,30]],c1);oval(126,10,24,28,'#8a7a9a');dot(132,2,5,c2);path('M20-40C0-110-70-120-110-90C-70-94-30-76-8-34Z','#e8d8c0');path('M44-42C60-110 0-150-50-140C-10-128 20-96 24-40Z','#fff0d8');poly([[-6,-30],[-54,-10],[-10,4]],c2);eye(66,-14,12,{look:[.5,.4]});done();done();chimNho(440,484,.86,5,{look:[.5,.2]})}
  song(748,990,'sang',{pha:k*1.1});for(let i=0;i<3;i++){const q=frac(k*.5+i/3);g.save();fade((1-q)*.8);g.beginPath();g.ellipse(850,800,30+120*q,6+18*q,0,0,TAU);pen('#fff',4);g.restore()}
  // cánh hoa vẫn trôi
  {const x=lerp(120,640,k/s.d);at(x,872+6*sin(k*2.4),.06*sin(k*2),1.15);khoi([[-86,0,1],[-40,-26],[30,-26],[86,-4,1],[30,20],[-40,18]],PAL.sang.hoa);curve(-80,0,0,-10,80,-4,'#ffc2d2',5);boCanh(6,-14,.42,{c:'#3b4fb0'});done()}
  datCan('sang',968,{seed:2,dx:40});duongXi(1740,1010,1.1,{seed:8});
  // đồng hồ hóa thạch trên bờ
  softShadow(cx,900,430,40,.34);beDa(cx,880,1.6,{c:'#a86a9a',m:'#2fc08a'});rays(cx,cy,{c:'#fff3c0',a:.13});glow(cx,cy,470,'#ffe9a0',.5);
  const tk=max(0,k-b+.3),kk=lerp(6.35,6.86,clamp((k<b?k*.05:0)+tk/7))+.012*exp(-frac(k)*9);dongHo(cx,cy,R,{k:kk,lit:7,reu:1,icon:1});
  // tổ trong miệng vỏ, mẹ và ba quả trứng, một quả nở
  const den=outBack((k-c-.35)/.7),no=smooth((k-d-.15)/.35);for(let i=0;i<20;i++)line(tx-66+i*7,ty-6-14*rand(i),tx-46+i*6.4,ty+20-10*rand(i+4),i%3?'#a8683a':'#d9a05a',5);
  for(let i=0;i<3;i++){const x=tx+4+i*25,rg=i===2&&no<1?.13*sin(k*30)*bump(k,d-.7,d-.5,d+.15,d+.2):0;if(i===2&&no>0){g.save();g.beginPath();g.rect(x-40,ty-120,80,114);g.clip();at(x,ty+22-34*outBack(no),0,.6);dot(0,0,27,'#8a6250');dot(0,-34,23,'#5a3f38');for(let j=0;j<3;j++)curve(0,-54,(j-1)*9,-68,(j-1)*13,-70,'#5a3f38',5);eyes(1,-37,8,{gap:2.3,look:[-.5,-.4]});poly([[-7,-29],[9,-29],[1,-13-7*abs(sin(k*12))]],'#ffb02e');done();g.restore();poly([[x-14,ty-6],[x-13,ty-16],[x-6,ty-9],[x,ty-18],[x+6,ty-9],[x+13,ty-16],[x+14,ty-6],[x+8,ty+6],[x-8,ty+6]],'#ffe9e0')}else{at(x,ty-10,rg);oval(0,0,13,17,'#ffe9e0');dot(-4,-4,2.6,'#d9808a');dot(4,3,2.6,'#d9808a');done()}}
  if(k>c+.2)chaoMao(tx-34,lerp(ty-230,ty-6,clamp(den)),.62,{ngoi:den>.9?1:0,canh:den<.95?1+.5*sin(k*30):.1*abs(sin(k*8))*no,look:no>0?[.7,.7]:[.6,.1],mo:no>0?.3:0});for(let i=0;i<14;i++)line(tx-72+i*11,ty+4-7*rand(i+2),tx-50+i*10,ty+22-9*rand(i+6),i%2?'#c98a4a':'#8a5230',5);
  if(no>0&&k<d+1.2)for(let i=0;i<6;i++)spark(tx+54+70*cos(i)*(k-d),ty-40-56*abs(sin(i*2))*(k-d+.4),7,'#fff6c0');
  // cháu Khoai đời thứ không biết bao nhiêu, vẫn ở dưới hang
  lo(1500,978,.82,'sang');{const l=outBack((k-d-1.5)/.6);g.save();g.beginPath();g.rect(1320,600,380,374);g.clip();if(l>0)khoai(1492,1012+190*(1-l),1.1,{bong:0,dir:-1,look:[.6,-.6],open:.3,tai:.2*sin(k*3)});g.restore()}loTruoc(1500,983,.82,'sang');
  khungLa('sang',lerp(.35,.68,z3));motes(26,{c:['#fff7c0','#ffb3c8'],r:6});done()}
});

})();
