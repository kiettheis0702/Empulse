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
// ---------- BẢNG MÀU THEO GIỜ. Mọi cảnh lấy màu từ đây để cả chương cùng một ánh sáng ----------
const GIO={
 rang:{sky:['#ffe1a6','#ffab84','#f4708a'],xa:'#ee8391',xa2:'#d9617f',giua:'#a63f78',gan:'#6b2668',dat:'#7e2b66',dat2:'#a83e6b',sang:'#ffb58a',toi:'#35123f',la:'#c7446f',la2:'#ff8f63',la3:'#8d2f6e',reu:'#e2607a',nang:'#fff0bf',mui:'#ffe45e',
  k:{dau:'#ff6a52',nguc:'#c92b4b',bung:'#5a1540',chan:'#45103a',tat:'#ffe0ae',vien:'#ffb48c',ham:'#3a0c2c',mieng:'#8e1f40'}},
 sang:{sky:['#fff3b4','#c5efb4','#62cfb0'],xa:'#93dcae',xa2:'#5cbf9f',giua:'#2b9384',gan:'#0f5a5f',dat:'#17735f',dat2:'#2aa06c',sang:'#d8f27a',toi:'#07363f',la:'#ffb03a',la2:'#f2764a',la3:'#c2424f',reu:'#8fd14f',nang:'#fffbd0',mui:'#fff066',
  k:{dau:'#ff6647',nguc:'#d32d43',bung:'#651238',chan:'#4a0e2e',tat:'#ffe6b0',vien:'#ffb27a',ham:'#390a24',mieng:'#8e1a35'}},
 trua:{sky:['#fff7a6','#a6ecc4','#1fb5a4'],xa:'#7fe0c0',xa2:'#3fc4ac',giua:'#149183',gan:'#0a5a62',dat:'#e0a92e',dat2:'#f6cf50',sang:'#fff2a0',toi:'#0a3f49',la:'#2fbf83',la2:'#8fd94a',la3:'#12877c',reu:'#b9e24f',nang:'#fffbd0',mui:'#ffffff',
  k:{dau:'#ff5f45',nguc:'#cf2a45',bung:'#5f1139',chan:'#470d2f',tat:'#fff0c4',vien:'#ffbd80',ham:'#350a22',mieng:'#8e1a35'}},
 chieu:{sky:['#ffd76a','#ff7a4a','#c02846'],xa:'#e8543f',xa2:'#c5344a',giua:'#8d1f48',gan:'#541440',dat:'#5e1741',dat2:'#92264a',sang:'#ffb04f',toi:'#2a0a2e',la:'#d9433f',la2:'#ff9a3d',la3:'#8a1f4c',reu:'#e06a3f',nang:'#fff0b0',mui:'#ffe45e',
  k:{dau:'#ff8a5c',nguc:'#d8433f',bung:'#3d0f3c',chan:'#2c0a2e',tat:'#ffe6b8',vien:'#ffc08a',ham:'#260828',mieng:'#7a1838'}},
 dem:{sky:['#1c5f86','#123a72','#0a1c4e'],xa:'#1a5a86',xa2:'#154a7c',giua:'#0f3566',gan:'#0a2150',dat:'#0d2a5a',dat2:'#174a7a',sang:'#4fd8d0',toi:'#050f30',la:'#146a86',la2:'#2aa79a',la3:'#1a3f7e',reu:'#1f8f92',nang:'#dffcff',mui:'#5dffe0',
  k:{dau:'#8f7bff',nguc:'#5a45c9',bung:'#23206f',chan:'#1a1a5c',tat:'#8dfff0',vien:'#a9f5ff',ham:'#141448',mieng:'#3a2a9a'}},
};
// ---------- đường cong theo độ dài: cầu, sợi mùi, đường kiến ----------
function cong(pts,n=14){const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(pts[pts.length-1]);
  o.L=[0];for(let i=1;i<o.length;i++)o.L.push(o.L[i-1]+hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));o.dai=o.L[o.length-1];return o}
function diem(c,d){d=clamp(d,0,c.dai);let a=0,b=c.length-1;while(b-a>1){const m=(a+b)>>1;c.L[m]<=d?a=m:b=m}const k=(d-c.L[a])/((c.L[b]-c.L[a])||1);return[lerp(c[a][0],c[b][0],k),lerp(c[a][1],c[b][1],k),atan2(c[b][1]-c[a][1],c[b][0]-c[a][0])]}
function net(c,d0,d1){g.beginPath();let p=diem(c,d0);g.moveTo(p[0],p[1]);for(let i=0;i<c.length;i++)if(c.L[i]>d0&&c.L[i]<d1)g.lineTo(c[i][0],c[i][1]);p=diem(c,d1);g.lineTo(p[0],p[1])}
// SỢI MÙI: vật dẫn xuyên phim. w = độ rộng, p = phần đã mọc, dam = độ đậm
function soiMui(c,o={}){const {col='#ffe45e',w=16,p=1,from=0,dam=1,t=T,hat=1,sp=70}=o,a=c.dai*from,b=c.dai*p;if(b-a<2||dam<=0)return;g.save();g.lineCap='round';
  g.save();fade(.16*dam);net(c,a,b);pen(col,w*3.4);g.restore();g.save();fade(.32*dam);net(c,a,b);pen(col,w*1.9);g.restore();g.save();fade(.9*dam);net(c,a,b);pen(col,w*.62);g.restore();
  g.save();fade(.9*dam);g.setLineDash([w*1.3,w*4.6]);g.lineDashOffset=-t*sp;net(c,a,b);pen('#ffffff',w*.36);g.restore();
  if(hat){const n=min(40,floor((b-a)/70*hat));for(let i=0;i<n;i++){const k=frac(rand(i+3)+t*.33*(.6+rand(i))),q=diem(c,lerp(a,b,rand(i*3+1)));g.save();fade(.85*dam*sin(k*PI));dot(q[0]+18*sin(t*2+i*2),q[1]-w*.4-k*w*5,w*(.12+.2*rand(i+7)),i%3?col:'#ffffff');g.restore()}}g.restore()}
// ---------- KIẾN: khớp chân ----------
function goi(x,y,u,v,L1,L2,b){const d=max(1,min(hypot(u-x,v-y),L1+L2-.5)),a=atan2(v-y,u-x),k=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),q=a+b*Math.acos(k);return[x+cos(q)*L1,y+sin(q)*L1,x+cos(a)*d,y+sin(a)*d]}
// bàn chân theo nhịp ba chân: `di` = quãng đường thân đã đi (đơn vị riêng của con kiến) nên bàn chân chạm đất không trượt
const SAI=78,DUTY=.56,CHU=SAI/DUTY;
function buoc(di,nhom,sai=SAI,lift=30){const f=frac(di/(sai/DUTY)+(nhom?.5:0));if(f<DUTY)return[sai*(.5-f/DUTY),0];const q=(f-DUTY)/(1-DUTY);return[sai*(smooth(q)-.5),-lift*sin(PI*q)]}
function chan3(hx,hy,fx,fy,b,k,w,xa,L1=62,L2=88){const ax=fx-(fx>hx?9:-7),ay=fy-13,[ex,ey,ux,uy]=goi(hx,hy,ax,ay,L1,L2,b),c=xa?dark(k.chan,.25):k.chan;g.lineCap=g.lineJoin='round';
  line(hx,hy,ex,ey,c,w);g.beginPath();g.moveTo(ex,ey);g.lineTo(ux,uy);pen(c,w*.72);line(lerp(ex,ux,.45),lerp(ey,uy,.45),ux,uy,xa?mix(k.tat,k.chan,.45):k.tat,w*.7);line(ux,uy,fx+3,fy-2,xa?mix(k.tat,k.chan,.45):k.tat,w*.6);dot(ex,ey,w*.52,xa?c:lite(c,.12))}
function bungKien(k,phong=1,t=T,sac=1){at(-112,-92,.12+.03*sin(t*2.3),phong);path('M46-6C40-50-6-60-44-42C-84-24-92 14-70 34C-44 56 30 50 46-6Z',k.bung);path('M-88 6C-80 40-40 52-6 44C20 38 40 20 46-6C30 14-40 34-88 6Z',dark(k.bung,.3));
  if(sac){g.save();g.lineCap='round';curve(8,-46,24,-8,10,36,mix(k.bung,k.vien,.42),6);curve(-24,-48,-8,-6,-24,42,mix(k.bung,k.vien,.42),6);curve(-54,-36,-42,0,-54,38,mix(k.bung,k.vien,.36),5);g.restore()}
  path('M-58-28C-34-50 6-50 26-36C6-42-34-40-52-22Z',alpha(k.vien,.75));path('M-78 12l-24 16l28 2Z',dark(k.bung,.2));done()}
function nguc(k,sao){dot(-54,-84,13,k.nguc);dot(-54,-84,13,alpha(k.bung,.3));dot(-36,-88,15,k.nguc);dot(-39,-92,6,alpha(k.vien,.6));
  path('M-26-84C-28-112 0-122 26-120C52-120 70-108 70-92C70-72 46-62 20-62C-4-62-24-68-26-84Z',k.nguc);path('M-26-84C-10-72 40-72 70-92C70-72 46-62 20-62C-4-62-24-68-26-84Z',dark(k.nguc,.3));path('M-12-108C6-118 40-118 56-106C36-112 8-110-8-100Z',alpha(k.vien,.8));
  if(sao){at(12,-92,.3,1.1);path('M0-12L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z','#fff1cf');done()}}
// mắt ngọc: một thấu kính tròn duy nhất, mống tím nhạt, mí theo màu đầu
function matNgoc(x,y,r,o={}){const {look=[.3,.1],shut=blink(T,.3),lid=0,duoi=0,may=null,c='#fff6e6',iris='#8f7bc9',mi='#c92b4b'}=o;dot(x,y,r*1.16,dark(mi,.35));clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x,y,r,c);const px=x+look[0]*r*.36,py=y+look[1]*r*.36;dot(px,py,r*.66,iris);dot(px,py,r*.42,'#2a1038');ring(px,py,r*.53,'#d9ccff',r*.07);dot(px-r*.24,py-r*.28,r*.2,'#ffffff');dot(px+r*.22,py+r*.2,r*.1,'#ffffffbb');
    const L=max(lid,shut);if(L>0){g.save();g.translate(x,y);g.rotate(may||0);box(-r*1.6,-r*1.7,r*3.2,r*(.7+2*L),mi);g.restore()}if(duoi>0)box(x-r*1.5,y+r*(1-1.1*duoi),r*3,r*2,mi)});if(shut>.85)curve(x-r*.9,y,x,y+r*.5,x+r*.9,y,dark(mi,.4),r*.16)}
// râu: scape rồi roi râu có đốt. quap = râu trái của Sáu; sang = đầu râu phát sáng khi bắt mùi
function rau(x,y,ex,ey,tx,ty,k,o={}){const {w=7,quap=0,sang=0,xa=0}=o,c=xa?dark(k.nguc,.25):k.nguc;line(x,y,ex,ey,c,w*1.15);const mx=lerp(ex,tx,.5)+(ty-ey)*.14,my=lerp(ey,ty,.5)-(tx-ex)*.14;g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(mx,my,tx,ty);pen(c,w);g.save();g.setLineDash([w*.5,w*1.25]);g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(mx,my,tx,ty);pen(alpha(k.vien,.65),w*.5);g.restore();
  if(quap){const a=atan2(ty-my,tx-mx);g.beginPath();g.moveTo(tx,ty);g.bezierCurveTo(tx+cos(a)*30,ty+sin(a)*30,tx+cos(a-1.9)*44,ty+sin(a-1.9)*44,tx+cos(a-2.6)*20,ty+sin(a-2.6)*20);pen(k.tat,w*1.1);if(sang)glow(tx+cos(a-1.4)*26,ty+sin(a-1.4)*26,46,'#ffe45e',sang)}
  else{line(lerp(mx,tx,.62),lerp(my,ty,.62),tx,ty,k.tat,w*1.25);if(sang)glow(tx,ty,46,'#ffe45e',sang)}}
// đầu kiến thợ, nhìn ba phần tư, gốc = gáy. cổ xoay bằng `gat`
function dauTho(k,o={}){const {look=[.4,.1],shut,lid=0,duoi=0,mayN=0,ham=.2,cuoi=.5,mat=1,ma=1}=o;
  // hàm
  for(const d of[1,0]){at(74,20,(d?1:-1)*(.12+.5*ham)+.15,1);path('M-6-9C14-14 34-8 44 6C30 4 16 8 4 12Z',d?k.ham:dark(k.ham,.3));path('M30-2l3 9l5-6Z',alpha(k.vien,.5));done()}
  path('M-6-14C-4-54 36-64 66-50C92-38 98-4 82 18C66 38 22 40 4 22C-6 12-8 0-6-14Z',k.dau);path('M-6-6C10 16 60 24 90-8C92 4 88 12 82 18C66 38 22 40 4 22C-2 16-6 6-6-6Z',dark(k.dau,.2));path('M6-36C18-54 44-56 60-48C42-48 24-42 12-28Z',lite(k.dau,.42));
  if(ma)oval(46,14,11,6.5,alpha('#ffffff',.28));
  matNgoc(79,-17,11*mat,{look,shut,lid,duoi,may:-mayN,mi:dark(k.dau,.12)});matNgoc(43,-14,17.5*mat,{look,shut,lid,duoi,may:mayN,mi:k.dau});
  if(cuoi!=null)curve(58,17,68,17+13*cuoi,80,12,k.mieng,4.5)}
// đầu kiến lính: khối ngà to, hai hàm móc kiểu kẹp đá
function dauLinh(k,o={}){const {look=[.3,.1],shut,lid=.12,duoi=0,mayN=.28,ham=.3,cuoi=-.3}=o,nga=k.nga||'#ffe9c6',ng2=mix(nga,k.nguc,.32);
  for(const d of[1,0]){at(104,14+(d?10:-4),(d?1:-1)*(.62*ham)+(d?.1:-.2),1);path(d?'M-10-12C40-26 96-22 128 18C142 38 134 62 116 72C124 50 112 28 88 16C58 2 22 8-8 14Z':'M-10-12C40-30 92-40 128-14C146 2 146 26 132 40C134 18 118 2 92-6C58-14 22-4-8 12Z',d?k.ham:dark(k.ham,.25));path(d?'M20-14C60-18 96-10 114 16C92-2 58-8 22-4Z':'M20-18C60-28 94-28 116-10C92-20 58-20 22-10Z',alpha(k.vien,.45));done()}
  path('M-14-18C-22-78 26-104 72-92C118-80 136-36 122 4C108 44 40 58 6 36C-10 24-12 4-14-18Z',nga);path('M-14-8C6 28 84 30 128-22C130-12 126-6 122 4C108 44 40 58 6 36C-8 26-12 8-14-8Z',ng2);path('M4-56C16-84 48-90 74-82C48-80 26-70 14-46Z','#ffffff');path('M20-92C34-104 56-104 72-94C56-96 38-94 26-86Z',ng2);
  matNgoc(110,-28,10,{look,shut,lid,duoi,may:-mayN,mi:ng2});matNgoc(68,-24,16,{look,shut,lid,duoi,may:mayN,mi:nga});oval(74,10,13,7,'#ff8f7a55');if(cuoi!=null)curve(88,20,100,20+14*cuoi,112,12,k.mieng,5)}
/* KIẾN NHÌN NGANG. Gốc (0,0) = mặt đất dưới ngực, dài khoảng 330 đơn vị, quay phải.
   o: k (màu), di (quãng đường/s để chân khớp nền), loai 'tho'|'linh'|'nho', sau (là Sáu), dir, rot, gat (xoay đầu), nang (nhấc thân trước, rad), rauN/rauX: [ex,ey,tx,ty] so với đầu,
      ngui 0..1 (gõ râu xuống đất), sang (râu sáng), bat (chân cố định {0..5:[x,y]}), om: hàm vẽ món đang ngậm, lun (nhún), look, lid, ham, cuoi… */
function kien(x,y,s=1,o={}){const {k=GIO.rang.k,di=0,loai='tho',sau=0,dir=1,rot=0,gat=0,nang=0,ngui=0,sang=0,bat={},om,lun=0,t=T,hat=0,bong=.3,phong=1}=o,L=loai==='linh',N=loai==='nho';
  at(x,y,rot,s*dir,s);if(bong)softShadow(-10,2,170,13,bong);const nh=di?2.4*sin(di/CHU*TAU*2):1.6*sin(t*2.4+x*.01),dy=-nh+lun,w=L?14:11;
  const F=[[108,0],[22,1],[-72,0]],H=[[44,-74],[18,-70],[-6,-72]],B=[-1,-1,1];
  const ch=(i,xa)=>{const nhom=(F[i][1]+(xa?1:0))%2,b=buoc(di,nhom),q=bat[i+(xa?3:0)],fx=q?q[0]:F[i][0]+b[0]*(i==1?.8:1)+(xa?16:0),fy=q?q[1]:b[1]-(xa?5:0);const c=cos(-nang),sn=sin(-nang),hx=H[i][0]*c-(H[i][1]+0)*sn*0,hy=H[i][1]+dy-nang*H[i][0]*.9;chan3(hx,hy,fx,fy,B[i],k,xa?w*.85:w,xa,L?70:62,L?98:88)};
  for(const i of[0,1,2])ch(i,1);
  g.save();g.translate(0,dy);if(nang){g.translate(-40,-80);g.rotate(-nang);g.translate(40,80)}
  const hx=70,hy=L?-100:-100,sn=sin(t*7.3),s2=sin(t*6.1+1),G=(X)=>{ // râu so với cổ
    const e=X?(o.rauX||[62,-92,lerp(150+8*s2,140,ngui),lerp(-112+14*sn,96+24*max(0,sin(t*9)),ngui)]):(o.rauN||[36,-104,lerp(120+10*sn,96,ngui),lerp(-142+12*s2,100+26*max(0,sin(t*9+PI)),ngui)]);return e};
  const q=L?1.12:1;
  bungKien(k,(N?.86:L?1.05:1)*phong,t);
  g.save();g.translate(hx,hy);g.rotate(gat+.03*sin(t*1.9+x));const sauXa=sau&&dir>0,sauGan=sau&&dir<0;{const e=G(1);rau(L?74:52,L?-76:-46,e[0]*q+(L?20:0),e[1]*q,e[2]*q+(L?24:0),e[3]*q,k,{xa:1,quap:sauXa,sang,w:L?8:7})}
  g.restore();nguc(k,sau);g.save();g.translate(hx,hy);g.rotate(gat+.03*sin(t*1.9+x));if(om&&!o.omTruoc)om();
  (L?dauLinh:dauTho)(k,N?{mat:1.12,...o}:o);{const e=G(0);rau(L?44:28,L?-82:-48,e[0]*q,e[1]*q,e[2]*q,e[3]*q,k,{quap:sauGan,sang,w:L?8:7})}if(om&&o.omTruoc)om();g.restore();
  g.restore();for(const i of[0,1,2])ch(i,0);done()}
// chỗ hàm ngậm mồi, trong hệ của đầu: dùng trong om()
const MIENG=[112,34];
// ---------- KIẾN NHÌN TỪ TRÊN: đi, làm gạch, làm cầu. feet = 6 bàn chân trong hệ của con kiến: [trước-phải, giữa-phải, sau-phải, trước-trái, giữa-trái, sau-trái] ----------
const CHANG=[[62,54],[6,72],[-60,62],[62,-54],[6,-72],[-60,-62]];
function kienTren(x,y,rot,s=1,o={}){const {k=GIO.rang.k,di=0,feet,loai='tho',sau=0,t=T,look=[.4,0],shut,om,bung=1,mat=1,ngo=0}=o,L=loai==='linh';at(x,y,rot,s);
  const HP=[[16,13],[0,15],[-16,13],[16,-13],[0,-15],[-16,-13]];const w=L?10:8.5;
  for(let i=0;i<6;i++){let f=feet&&feet[i];if(!f){const nh=(i+(i>2?1:0))%2,b=buoc(di,nh,46,1);f=[CHANG[i][0]+b[0],CHANG[i][1]*(1-(b[1]<0?.12:0))]}const h=HP[i],sd=i<3?1:-1,bend=[-1,-1,1][i%3]*sd*(i%3==2?1:1),[ex,ey,ux,uy]=goi(h[0],h[1],f[0],f[1],o.L1||44,o.L2||56,bend);line(h[0],h[1],ex,ey,k.chan,w);line(ex,ey,ux,uy,k.chan,w*.75);line(lerp(ex,ux,.5),lerp(ey,uy,.5),ux,uy,k.tat,w*.72);if(o.moc)ring(ux,uy,w*.7,k.tat,w*.45)}
  if(bung){oval(-86,0,42,30,k.bung);path('M-126 6C-112 34-60 38-46 8C-60 22-108 24-126 6Z',dark(k.bung,.28));for(const q of[-72,-90,-106])curve(q,-24,q+9,0,q,24,mix(k.bung,k.vien,.4),4.5);oval(-86,-14,24,6,alpha(k.vien,.45))}
  dot(-44,0,8,k.nguc);dot(-32,0,9,k.nguc);oval(0,0,33,18,k.nguc);path('M-32 4C-14 20 18 20 32 4C18 12-14 12-32 4Z',dark(k.nguc,.3));oval(4,-8,18,5,alpha(k.vien,.55));if(sau){at(-2,-1,.3,.8);path('M0-12L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z','#fff1cf');done()}
  g.save();g.translate(34,0);g.rotate(ngo+.06*sin(t*3+x));const D=L?(k.nga||'#ffe9c6'):k.dau,r=L?1.45:1;g.scale(r,r);
  const q=sin(t*8+x),q2=sin(t*7+y);for(const d of[-1,1]){curve(16,d*14,34,d*34,42,d*36,k.nguc,6);if(sau&&d<0){g.beginPath();g.moveTo(42,-36);g.bezierCurveTo(84,-44,98,-14,76,-14);pen(k.tat,6)}else curve(42,d*36,66,d*34,86+4*q,d*(24+10*(d>0?q:q2)),k.nguc,5.5);if(!(sau&&d<0))dot(86+4*q,d*(24+10*(d>0?q:q2)),4.5,k.tat)
    if(L)path(`M38 ${d*10}C70 ${d*30} 96 ${d*22} 100 ${-d*4}C88 ${d*14} 66 ${d*14} 40 ${d*2}Z`,k.ham);else path(`M36 ${d*10}C52 ${d*14} 58 ${d*4} 56 ${-d*2}C50 ${d*5} 44 ${d*4} 38 ${d*2}Z`,k.ham)}
  oval(20,0,24,23,D);path('M-3 6C6 26 34 26 43 4C34 16 6 16-3 6Z',dark(D,.18));if(mat){for(const d of[-1,1])matNgoc(25,d*12.5,7.6,{look,shut,mi:D,lid:o.lid||0})}if(om)om();g.restore();done()}
// bản đóng khuôn cho đám đông: 8 khung nhịp chân, vẽ sẵn
const _K=(k)=>k.dau+k.bung;
function conTren(x,y,rot,s,di,k,o={}){const f=floor(frac(di/(46/DUTY))*8),key=`tren${_K(k)}${f}${o.loai||''}${o.mang||0}`,c=layer(key,300,220,()=>{g.translate(170,110);kienTren(0,0,0,1,{k,di:f/8*46/DUTY,t:f*.4,loai:o.loai,shut:0});if(o.mang)hangTren(o.mang)});g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.drawImage(c,-170,-110);g.restore()}
function hangTren(i){at(70,0,i*.7,1);if(i%4===1){oval(16,0,30,15,'#fff3da');for(const q of[2,14,26])curve(q,-13,q+4,0,q,13,'#e8c9a2',4)}else if(i%4===2){line(-30,-10,10,6,'#8a4a1f',13);line(10,6,56,-14,'#b0672c',9);for(let j=0;j<4;j++)line(16+j*10,2-j*4,20+j*10,14-j*4,'#8a4a1f',4)}else if(i%4===3){oval(14,0,34,20,'#3f8f4a');path('M-18 6C0 24 34 20 46 0C30 12 0 14-18 6Z','#2a6d44')}else{path('M-20-14C20-34 60-10 44 14C20 30-14 20-20-14Z','#7a2f8a');path('M-14-8C16-22 44-10 38 4C20-6 0-4-14-8Z','#b05cc0')}done()}
function conNgang(x,y,s,di,k,o={}){const f=floor(frac(di/CHU)*10),key=`ngang${_K(k)}${f}${o.loai||''}${o.mang||0}`,c=layer(key,520,340,()=>{g.translate(270,300);kien(0,0,1,{k,di:f/10*CHU||.01,t:f*.3,loai:o.loai,shut:0,bong:0,om:o.mang?()=>hangNgang(o.mang):null})});g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(s*(o.dir||1),s);g.drawImage(c,-270,-300);g.restore()}
function hangNgang(i){at(MIENG[0],MIENG[1],0,1);if(i===1)auTrung(26,8,.72,{im:1});else if(i===2){line(-30,16,40,-22,'#8a4a1f',18);line(40,-22,96,26,'#b0672c',12);for(let j=0;j<4;j++)line(50+j*12,-14+j*11,62+j*12,-20+j*11,'#8a4a1f',5)}else if(i===3)cangBoCap(16,10,.5);else if(i===4){path('M-10-20C40-50 96-10 70 20C40 40 0 26-10-20Z','#3f8f4a');path('M-4-12C40-34 76-10 66 4C44-10 14-6-4-12Z','#74c75a')}done()}
// ---------- ẤU TRÙNG, NHỘNG, KIẾN CHÚA ----------
function auTrung(x,y,s=1,o={}){const {t=T,rot=0,seed=0,im=0,c='#fff0d2',cuoi=.7}=o,w=im?0:sin(t*3+seed)*5;at(x,y,rot,s);g.beginPath();g.moveTo(-58,10);g.bezierCurveTo(-66,-22+w,-30,-34-w,6,-28);g.bezierCurveTo(40,-24,64,-10-w,60,12);g.bezierCurveTo(54,32,8,24+w*.4,-18,28);g.bezierCurveTo(-40,32,-54,26,-58,10);fill(c);
  g.save();g.clip();path('M-70 14C-30 26 30 14 70 6L70 50H-70Z',mix(c,'#d98a78',.42));for(let i=0;i<5;i++)curve(-40+i*17,-40,-32+i*17,0,-42+i*17,36,mix(c,'#d98a78',.5),4);oval(-14,-20,30,5,'#ffffff');g.restore();
  dot(46,2,3.6,'#5a2140');dot(56,6,3.2,'#5a2140');curve(48,12,52,12+5*cuoi,57,12,'#5a2140',2.6);oval(41,9,5,3,'#ff9b8a88');done()}
function nhong(x,y,s=1,rot=0,c='#f7dcae'){at(x,y,rot,s);path('M-46 0C-46-26-20-32 6-30C34-28 48-14 48 0C48 16 32 28 4 28C-22 28-46 22-46 0Z',c);path('M-46 4C-20 18 24 18 48 0C48 16 32 28 4 28C-22 28-46 22-46 4Z',mix(c,'#c07a4a',.4));path('M-30-16C-10-26 14-24 28-18C8-18-12-16-26-8Z','#ffffff99');dot(-42,4,6,'#7a3a2a');done()}
function kienChua(x,y,s=1,o={}){const {k=GIO.rang.k,di=0,t=T,phong=1,shut,look=[.3,.2],dir=1,gat=0,cuoi=.4}=o,q={...k,bung:mix(k.bung,k.nguc,.45),nguc:mix(k.nguc,k.dau,.25)};at(x,y,0,s*dir,s);softShadow(-60,2,250,18,.35);
  const F=[[112,0],[26,1],[-66,0]],H=[[44,-74],[18,-70],[-6,-72]],B=[-1,-1,1],nh=2*sin(di/CHU*TAU*2);const ch=(i,xa)=>{const b=buoc(di,(F[i][1]+xa)%2);chan3(H[i][0],H[i][1]-nh,F[i][0]+b[0]+(xa?16:0),b[1]-(xa?5:0),B[i],q,xa?12:15,xa,68,92)};for(const i of[0,1,2])ch(i,1);g.save();g.translate(0,-nh);
  const f=1+.025*sin(t*2.2);at(-62,-86,.06,phong*f,phong*f);path('M4-8C-10-66-90-92-170-72C-246-52-276 0-250 38C-222 74-60 72 4-8Z',q.bung);path('M-262 14C-200 58-70 50 4-8C-60 72-222 74-250 38C-258 28-262 22-262 14Z',dark(q.bung,.28));for(let i=0;i<5;i++){const u=-34-i*44;curve(u,-60-14*sin(i*.8),u+26,-6,u,50+6*sin(i*.8),mix('#ffe2b8',q.bung,.25),12-i)}path('M-60-62C-110-84-180-74-214-48C-170-62-110-66-60-62Z',alpha(q.vien,.75));done();
  nguc(q,0);g.translate(70,-100);g.rotate(gat);rau(52,-46,70,-96,150+6*sin(t*2),-92+10*sin(t*2.6),q,{xa:1});dauTho({...q,dau:mix(k.dau,'#ffd0a0',.3)},{look,shut,lid:.35,cuoi,ham:0});for(let i=0;i<3;i++)line(28+i*8,-34+i*1,20+i*9,-44,'#3a0c2c',3);rau(28,-48,44,-104,124+6*sin(t*2+1),-122+8*sin(t*2.3),q);g.restore();for(const i of[0,1,2])ch(i,0);done()}
// ---------- LƯỚI KIẾN: chân móc chân. Nút lục giác, mỗi mối nối là điểm chung của hai con nên bàn chân luôn khớp ----------
function luoiKien(o={}){const {x0=-120,y0=-120,x1=W+120,y1=H+120,cach=190,k=GIO.rang.k,s,seed=1,t=T,song=6,hien,ve,sau=null,mo=1}=o,h=cach*.866,cot=ceil2((x1-x0)/cach)+1,hang=ceil2((y1-y0)/h)+1;
  const P0=(i,j)=>[x0+i*cach+(((j%2)+2)%2?cach/2:0),y0+j*h],dao=(x,y,i)=>[x+song*sin(t*1.1+x*.011+y*.007+i),y+song*cos(t*.9+x*.008-y*.01+i)],NB=[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]],sc=s||cach/215;
  for(let j=0;j<hang;j++)for(let i=0;i<cot;i++){const p=P0(i,j),a=hien?hien(p[0],p[1],i,j):1;if(a<=0)continue;const odd=j%2,ds=[[1,0],odd?[1,1]:[0,1],odd?[0,1]:[-1,1],[-1,0],odd?[0,-1]:[-1,-1],odd?[1,-1]:[0,-1]],q=dao(p[0],p[1],0);
    const quay=floor(rand(seed+i*7.3+j*3.1)*6),rot=quay*PI/3+PI/6+.0,la=[];const laSau=sau&&sau[0]===i&&sau[1]===j;
    for(let d=0;d<6;d++){const n=P0(i+ds[d][0],j+ds[d][1]),m=dao((p[0]+n[0])/2,(p[1]+n[1])/2,1),dx=m[0]-q[0],dy=m[1]-q[1],c=cos(-rot),n2=sin(-rot);la.push([(dx*c-dy*n2)/sc,(dx*n2+dy*c)/sc])}
    // hướng 0..5 = 0°,60°…; thân xoay 30°+60°k nên chân ở ±30, ±90, ±150
    const L=d=>la[((d%6)+6)%6],f=[L(quay+1),L(quay+2),L(quay+3),L(quay),L(quay-1),L(quay-2)];g.save();fade(a*mo);ve?ve(q[0],q[1],rot,sc,f,i,j,laSau):kienTren(q[0],q[1],rot,sc,{k,feet:f,moc:1,L1:46,L2:62,sau:laSau,loai:rand(seed+i*3+j*11)<.07?'linh':'tho',look:[sin(t*.7+i),cos(t*.9+j)*.5],shut:blink(t,i*.7+j*.31)});g.restore()}}
const ceil2=x=>Math.ceil(x);
// Ô (i,j) của lưới nằm ở đâu
const oLuoi=(i,j,cach,x0=-120,y0=-120)=>[x0+i*cach+(j%2?cach/2:0),y0+j*cach*.866];
// ---------- TỔ SỐNG: khối treo bằng thân kiến ----------
const TO_PTS=[[-150,-10],[-200,70],[-232,190],[-214,310],[-150,400],[-60,452],[40,446],[130,400],[204,300],[222,180],[190,60],[140,-10]];
function toSong(x,y,s=1,o={}){const {k=GIO.rang.k,t=T,tho=1,cua=0,tan=0,rung=0}=o;at(x,y,0,s);const br=1+.012*sin(t*1.7)*tho,wb=(i)=>6*sin(t*1.3+i*1.7)+rung*10*sin(t*23+i*2);const pts=TO_PTS.map((p,i)=>[p[0]*br+wb(i),(p[1]*br+(p[1]>0?wb(i+3):0))*(1-tan*.55)]);
  const D=mix(k.bung,'#1d0820',.45);glow(0,220,420,k.bung,.35);smoothPts(pts);fill(D);
  const v=(key,cach,kk,dx,dy,a)=>{const c=layer(key+_K(k),620,640,()=>{g.translate(310,80);luoiKien({x0:-300,y0:-70,x1:300,y1:540,cach,k:kk,seed:cach,t:3,song:cach*.09})});g.save();fade(a);g.drawImage(c,-310+dx,-80+dy,620*br,640*br*(1-tan*.55));g.restore()};
  clip(()=>smoothPts(pts),()=>{v('to1',58,{...k,dau:mix(k.dau,D,.62),nguc:mix(k.nguc,D,.66),bung:mix(k.bung,D,.5),tat:mix(k.tat,D,.72),vien:mix(k.vien,D,.7)},3*sin(t*.9),2*cos(t*.7),1);v('to2',76,k,-4*sin(t*1.1),-3*cos(t*.8),1);
    g.save();fade(.42);path('M260-40C240 200 150 420-60 470L280 500Z','#1d0820');g.restore();g.save();fade(.2);path('M-240 60C-220 300-130 430-40 460C-150 330-180 160-130-20Z',k.vien);g.restore()});
  // rìa: từng con bám ngoài mép, chân thò ra
  for(let i=0;i<46;i++){const u=i/46*pts.length,a=pts[floor(u)%pts.length],b=pts[(floor(u)+1)%pts.length],f=frac(u),px=lerp(a[0],b[0],f),py=lerp(a[1],b[1],f);if(py<14)continue;conTren(px*.97,py*.98,rand(i)*TAU+.25*sin(t*1.5+i),.34+.12*rand(i+5),t*20*(i%3===0)+i*9,k)}
  // sợi treo lên khúc gỗ
  for(let i=0;i<11;i++){const u=-150+i*30;for(let j=0;j<3;j++)conTren(u+4*sin(t*1.2+i),-30+j*26,PI/2+.35*sin(i*2+j),.36,i*9,k)}
  if(cua>0){g.save();g.scale(cua,1);oval(20,300,46,60,'#1d0820');g.restore()}done()}

// ==== src/01-rung.js
// ---------- RỪNG NHIỀU LỚP ở tầm mắt con kiến. Mỗi lớp là dải lặp 2600px vẽ sẵn, trôi khác tốc độ ----------
const DAI=2600;
function dai(key,h,ve,dx,y,s=1){const c=layer(key,DAI,h,()=>{const v=(x,f)=>{for(const q of[-DAI,0,DAI]){g.save();g.translate(x+q,0);f();g.restore()}};ve(v)});const w=DAI*s,o=-(((dx%w)+w)%w);for(let i=0;i<3;i++)if(o+i*w<W+400){if(y>-60&&y<500)g.drawImage(c,0,0,c.width,2,o+i*w,-160,w,y+162);g.drawImage(c,o+i*w,y,w,h*s)}}
function than(w,h,c,o={}){const {li=lite(c,.14),sh=dark(c,.2),re=1,seed=1,vach=1}=o,f=w*(.9+.5*re);  // thân cây có bạnh vè, gốc ở (0,0), cao h
  g.beginPath();g.moveTo(-w*.5,-h);g.bezierCurveTo(-w*.42,-h*.5,-w*.5,-h*.28,-f,0);g.lineTo(f,0);g.bezierCurveTo(w*.62,-h*.26,w*.44,-h*.5,w*.5,-h);g.closePath();fill(c);
  g.beginPath();g.moveTo(w*.12,-h);g.bezierCurveTo(w*.2,-h*.4,w*.2,-h*.2,w*.42,0);g.lineTo(f,0);g.bezierCurveTo(w*.62,-h*.26,w*.44,-h*.5,w*.5,-h);g.closePath();fill(sh);
  g.beginPath();g.moveTo(-w*.5,-h);g.bezierCurveTo(-w*.42,-h*.5,-w*.5,-h*.28,-f,0);g.lineTo(-f*.8,0);g.bezierCurveTo(-w*.38,-h*.28,-w*.32,-h*.5,-w*.4,-h);g.closePath();fill(li);
  if(re)for(const d of[-1,1]){g.beginPath();g.moveTo(d*w*.1,-h*.22);g.quadraticCurveTo(d*w*.2,-h*.06,d*w*.05,0);g.lineTo(d*w*.42,0);g.quadraticCurveTo(d*w*.3,-h*.08,d*w*.1,-h*.22);fill(d>0?dark(sh,.15):sh)}
  if(vach)for(let i=0;i<9;i++){const y=-h*(.1+.85*rand(seed+i)),x=(rand(seed+i*3)-.6)*w*.6;box(x,y,w*(.08+.16*rand(seed+i*5)),6,i%2?li:sh,3)}}
function la(L,c,o={}){const {b=dark(c,.2),gan=alpha('#ffffff',.22),rong=.34}=o,q=L*rong;path(`M0 0C${L*.2} ${-q} ${L*.66} ${-q*1.1} ${L} 0C${L*.66} ${q*1.1} ${L*.2} ${q} 0 0Z`,c);path(`M0 0L${L} 0C${L*.66} ${q*1.1} ${L*.2} ${q} 0 0Z`,b);line(-L*.12,0,L*.94,0,gan,max(2,L*.018));for(let i=1;i<6;i++){const u=L*(.1+i*.14),e=q*.7*sin((.12+i*.15)*PI);line(u,0,u+L*.1,-e,gan,max(1.5,L*.01));line(u,0,u+L*.1,e,gan,max(1.5,L*.01))}}
function duongXi(L,c,o={}){const {n=11,cong:cg=.5,t=0}=o;let x=0,y=0,a=-PI/2;const st=L/n;for(let i=0;i<n;i++){const nx=x+cos(a)*st,ny=y+sin(a)*st;line(x,y,nx,ny,dark(c,.25),max(2,L*.016*(1-i/n*.6)));const l=L*.34*sin(PI*(.18+.8*(1-i/n)))*.9;for(const d of[-1,1]){g.save();g.translate(nx,ny);g.rotate(a+d*1.15);oval(l*.5,0,l*.5,l*.13,d<0?c:dark(c,.16));g.restore()}x=nx;y=ny;a+=cg/n*2+t}}
function nam(s,c='#f2557c',o={}){const {ch='#ffe9cf'}=o;g.save();g.scale(s,s);path('M-14 0C-8-40-10-70-6-96H12C12-70 12-40 20 0Z',ch);path('M4 0C8-40 4-70 4-96H12C12-70 12-40 20 0Z',dark(ch,.18));path('M-78-84C-74-144-34-168 4-168C44-168 82-142 86-84C50-70-40-70-78-84Z',c);path('M-78-84C-40-96 50-96 86-84C50-70-40-70-78-84Z',dark(c,.28));path('M-58-112C-48-140-24-154 2-156C-20-146-36-130-42-108Z',lite(c,.4));oval(26,-134,11,8,lite(c,.55));oval(-6,-116,8,6,lite(c,.55));oval(54,-108,8,6,lite(c,.55));g.restore()}
function soi(r,c,seed=1){path(`M${-r} 0C${-r*1.05} ${-r*(.7+.2*rand(seed))} ${-r*.3} ${-r*(1+.1*rand(seed+1))} ${r*.2} ${-r*.9}C${r*.8} ${-r*.8} ${r*1.05} ${-r*.4} ${r} 0Z`,c);path(`M${-r*.1} 0C${r*.3} ${-r*.2} ${r*.5} ${-r*.5} ${r*.2} ${-r*.9}C${r*.8} ${-r*.8} ${r*1.05} ${-r*.4} ${r} 0Z`,dark(c,.22));oval(-r*.4,-r*.62,r*.24,r*.1,lite(c,.35),-.5)}
function laKho(L,c,o={}){const {cong:cg=.18,lo=0,b=dark(c,.24)}=o;g.save();const h=L*cg;path(`M0 0C${L*.14} ${-h*2.2} ${L*.5} ${-h*2.6} ${L} ${-h*.4}C${L*.8} ${h*.7} ${L*.3} ${h*.9} 0 0Z`,c);path(`M0 0C${L*.3} ${-h*.9} ${L*.7} ${-h*.9} ${L} ${-h*.4}C${L*.8} ${h*.7} ${L*.3} ${h*.9} 0 0Z`,b);curve(0,0,L*.5,-h*1.0,L*.97,-h*.4,lite(c,.35),max(3,L*.012));for(let i=1;i<6;i++){const u=i/6.4;line(L*u,-h*1.7*u*(1-u)*2.1,L*(u+.07),-h*2.1*sin(u*PI)*1.0,alpha('#ffffff',.2),max(2,L*.007))}if(lo)oval(L*.62,-h*1.1,L*.035,h*.22,dark(b,.4));g.restore()}
function dayLeo(x,y,h,c,seed=1,n=5){curve(x,y,x+60*(rand(seed)-.5),y+h*.5,x+90*(rand(seed+2)-.5),y+h,c,9);for(let i=0;i<n;i++){g.save();g.translate(x+40*(rand(seed)-.5)*(i/n),y+h*(.2+.75*i/n));g.rotate(i%2?.7:2.4);la(62,i%2?lite(c,.1):c);g.restore()}}
// rung(màu, {dx: máy đã đi ngang bao nhiêu, y: mặt đất, …}) vẽ trời → thân xa → thân gần → bụi → đất. gọi tienCanh() sau khi vẽ nhân vật
function rung(p,o={}){const {dx=0,y=800,key='',nang=1,sx=1380,sy=250,t=T,lopDat=1,xa=1}=o,K=p.dat+key;
  bg(p.sky[2],p.sky[1],p.sky[0]);glow(sx,sy,720,p.nang,.75*nang);glow(sx,sy,300,'#ffffff',.5*nang);
  dai('xa1'+K,900,v=>{for(let i=0;i<19;i++)v(i*DAI/19+60*rand(i),()=>{g.translate(0,900);than(34+46*rand(i+2),1000,p.xa,{vach:0,re:.4,li:lite(p.xa,.1),sh:dark(p.xa,.05)})});for(let i=0;i<26;i++)v(rand(i+90)*DAI,()=>{oval(0,860,130+80*rand(i),70+50*rand(i+4),mix(p.xa,p.xa2,.5))})},dx*.12,y-840);
  if(nang>0)for(let i=0;i<5;i++){const x=sx-560+i*230+50*sin(t*.25+i);g.save();fade((.12+.07*sin(t*.6+i*2))*nang);poly([[x,-40],[x+90,-40],[x-240,y+60],[x-460,y+60]],p.nang);g.restore()}
  dai('xa2'+K,980,v=>{for(let i=0;i<9;i++)v(i*DAI/9+110*rand(i+20),()=>{g.translate(0,980);than(90+70*rand(i+5),1100,p.xa2,{seed:i,li:mix(p.xa2,p.nang,.22)})});for(let i=0;i<9;i++)v(rand(i+40)*DAI,()=>dayLeo(0,0,280+330*rand(i),p.giua,i));for(let i=0;i<30;i++)v(rand(i+140)*DAI,()=>{g.translate(0,985);g.rotate(-.5+rand(i));duongXi(170+130*rand(i+3),mix(p.xa2,p.giua,.55),{cong:rand(i)-.5})})},dx*.3,y-930);
  g.save();fade(.35);box(-W,y-230,W*3,300,vgrad(y-230,y+20,alpha(p.sang,0),alpha(p.sang,.8)));g.restore();
  if(xa)dai('gan'+K,1000,v=>{for(let i=0;i<4;i++)v(i*DAI/4+260*rand(i+60),()=>{g.translate(0,1000);than(170+80*rand(i+7),1100,p.giua,{seed:i+9,li:mix(p.giua,p.sang,.3)});for(let j=0;j<5;j++){g.save();g.translate(-60+30*j,-120-60*j);oval(0,0,70-6*j,16,mix(p.reu,p.giua,.35));oval(-6,-5,56-6*j,9,p.reu);g.restore()}});for(let i=0;i<26;i++)v(rand(i+240)*DAI,()=>{g.translate(0,1006);g.rotate(-.7+1.4*rand(i));i%3?duongXi(180+120*rand(i+3),i%2?mix(p.giua,p.la3,.5):p.giua,{cong:rand(i)-.5}):la(230,i%2?p.la3:mix(p.giua,p.reu,.3))})},dx*.55,y-930);
  if(lopDat)datRung(p,{dx,y,key});
  motes(26,{c:[p.nang,p.mui],a:.6,r:5,t})}
// mặt đất: gờ sáng, lá khô, sỏi, rêu, nấm
function datRung(p,o={}){const {dx=0,y=800,key='',vat=1}=o;dai('dat'+p.dat+key+vat,560,v=>{
  g.beginPath();g.moveTo(-10,570);for(let i=0;i<=52;i++)g.lineTo(i*50,60+9*sin(i/52*TAU*5)+6*sin(i/52*TAU*11+1));g.lineTo(DAI+10,570);g.closePath();fill(p.dat2);
  g.beginPath();g.moveTo(-10,570);for(let i=0;i<=52;i++)g.lineTo(i*50,92+16*sin(i/52*TAU*4+2)+8*sin(i/52*TAU*9));g.lineTo(DAI+10,570);g.closePath();fill(p.dat);
  g.beginPath();g.moveTo(-10,570);for(let i=0;i<=52;i++)g.lineTo(i*50,250+34*sin(i/52*TAU*3)+12*sin(i/52*TAU*7));g.lineTo(DAI+10,570);g.closePath();fill(dark(p.dat,.22));
  for(let i=0;i<70;i++)v(rand(i)*DAI,()=>box(0,110+400*rand(i+9)**1.4,26+70*rand(i+4),6+3*rand(i),i%3?mix(p.dat,p.dat2,.65):dark(p.dat,.32),4));
  if(vat){for(let i=0;i<22;i++)v(i*DAI/22+70*rand(i+30),()=>{g.translate(0,150+290*rand(i+31));g.rotate((rand(i+33)-.5)*.9);g.scale(rand(i)<.5?-1:1,1);laKho(120+150*rand(i+35),[p.la,p.la2,p.la3,mix(p.la,p.dat,.4)][i%4],{lo:i%5===0})});
   for(let i=0;i<26;i++)v(rand(i+400)*DAI,()=>{g.translate(0,72+30*rand(i));soi(10+20*rand(i+3),i%2?mix(p.dat2,p.sang,.4):dark(p.dat2,.2),i)});
   for(let i=0;i<9;i++)v(rand(i+300)*DAI,()=>{g.translate(0,70);oval(0,0,90,20,mix(p.reu,p.dat,.3));for(let j=0;j<11;j++)line(-70+j*14,4,-74+j*15,-14-16*rand(i+j),p.reu,5)});
   for(let i=0;i<5;i++)v(i*DAI/5+190+120*rand(i+70),()=>{g.translate(0,74);nam(.42+.26*rand(i),i%2?p.la2:p.la);g.translate(48,6);nam(.24,i%2?p.la:p.la2)})}},dx,y-60)}
// tiền cảnh cắt mép: lá to, tối, trôi nhanh hơn
function tienCanh(p,o={}){const {dx=0,t=T,trai=1,phai=1,tren=1}=o,q=(x,y,r,L,c)=>{g.save();g.translate(x,y);g.rotate(r+.03*sin(t*1.1+x*.01));la(L,c,{b:dark(c,.28),gan:alpha(p.sang,.2),rong:.27});g.restore()},A=p.gan,B=mix(p.gan,p.toi,.55);
  if(trai){q(-60-dx,1130,-.95,520,B);q(-120-dx,1100,-.42,480,A);q(30-dx,1150,-1.45,430,A)}
  if(phai){q(1990-dx,1130,-2.25,540,B);q(2030-dx,1090,-2.75,470,A);q(1890-dx,1160,-1.72,400,A)}
  if(tren){q(-80-dx*.7,-50,.42,460,B);q(120-dx*.7,-90,.95,340,A);q(2010-dx*.7,-40,2.62,500,B);q(1800-dx*.7,-90,2.1,330,A)}}
// cành/thân đổ nằm ngang: mặt trên tại y, dày h. Dùng làm lối đi
function canhNgang(x0,x1,y,h,c,o={}){const {li=lite(c,.25),sh=dark(c,.25),reu,seed=1,cong:cg=0}=o,f=u=>y+cg*sin(u*PI)+5*sin(u*17+seed);g.beginPath();g.moveTo(x0,f(0));for(let i=1;i<=30;i++)g.lineTo(lerp(x0,x1,i/30),f(i/30));for(let i=30;i>=0;i--)g.lineTo(lerp(x0,x1,i/30),f(i/30)+h+7*sin(i*.9+seed));g.closePath();fill(c);
  g.beginPath();for(let i=0;i<=30;i++)g.lineTo(lerp(x0,x1,i/30),f(i/30)+h*.6);for(let i=30;i>=0;i--)g.lineTo(lerp(x0,x1,i/30),f(i/30)+h+7*sin(i*.9+seed));g.closePath();fill(sh);g.beginPath();for(let i=0;i<=30;i++)g.lineTo(lerp(x0,x1,i/30),f(i/30)+5);pen(li,11);
  const n=floor((x1-x0)/90);for(let i=0;i<n;i++){const u=rand(seed+i*3);box(lerp(x0,x1,u),f(u)+h*(.22+.6*rand(seed+i)),40+70*rand(seed+i*2),7,i%2?dark(c,.16):li,4)}
  if(reu)for(let i=0;i<n;i++){const u=rand(seed+40+i*7),x=lerp(x0,x1,u);oval(x,f(u)+7,58+40*rand(i),13,reu);for(let j=0;j<6;j++)line(x-40+j*15,f(u)+2,x-42+j*16,f(u)-12-10*rand(i+j),lite(reu,.15),4)}return f}
// nền nhìn từ trên: thảm lá rừng
function thamLa(p,key='a',o={}){const {dx=0,dy=0,s=1,w=2600,h=1700,n=150}=o;const c=layer('tham'+p.dat+key,w,h,()=>{g.fillStyle=p.dat;g.fillRect(0,0,w,h);for(let i=0;i<40;i++)dot(rand(i)*w,rand(i+50)*h,90+160*rand(i+9),i%2?mix(p.dat,p.dat2,.5):dark(p.dat,.14));
   for(let i=0;i<n;i++){g.save();g.translate(rand(i+5)*w,rand(i*3+7)*h);g.rotate(rand(i+2)*TAU);const L=110+210*rand(i+8),cc=[p.la3,p.giua,mix(p.la3,p.dat,.4),p.la,mix(p.giua,p.reu,.35),p.la2][floor(rand(i+21)*6*(i<n*.6?.7:1))];g.save();g.translate(8,14);fade(.3);la(L,'#12062e',{b:'#12062e',gan:'#00000000'});g.restore();la(L,mix(cc,p.dat,i<n*.6?.35:.1));g.restore()}
   for(let i=0;i<60;i++){const x=rand(i+61)*w,y=rand(i+71)*h;dot(x+3,y+5,6+13*rand(i),alpha('#12062e',.3));dot(x,y,6+12*rand(i),i%3?p.dat2:mix(p.sang,p.dat2,.5))}});g.drawImage(c,-(w*s-W)/2-dx,-(h*s-H)/2-dy,w*s,h*s)}
// đất dọn trống cho đường kiến khi nhìn từ trên
function luongDat(c,p,w=150,a=1){g.save();fade(a);g.lineCap='round';net(c,0,c.dai);pen(dark(p.dat,.3),w*1.14);net(c,0,c.dai);pen(mix(p.dat,p.dat2,.55),w);net(c,0,c.dai);pen(mix(p.dat2,p.sang,.18),w*.62);g.restore()}

// ==== src/02-ban.js
// ---------- BẠN DIỄN: con mồi, chim, bọ ăn theo, Đom có đồ nghề ----------
const SO=[[1,0]];
function matHoang(x,y,r,o={}){const {look=[-.6,0],hot=1,shut}=o;dot(x,y,r*1.14,'#2a1038');dot(x,y,r,'#ffffff');const j=hot*r*.05*sin(T*37);dot(x+look[0]*r*.45+j,y+look[1]*r*.45,r*(.5-.14*hot),'#2a1038');dot(x+look[0]*r*.45-r*.12,y+look[1]*r*.45-r*.14,r*.12,'#fff');if(shut)box(x-r*1.2,y-r*1.2,r*2.4,r*1.2*shut,'#b0672c')}
function chanCon(hx,hy,fx,fy,L1,L2,b,c,w,gai=0){const [ex,ey,ux,uy]=goi(hx,hy,fx,fy,L1,L2,b);line(hx,hy,ex,ey,c,w);line(ex,ey,ux,uy,c,w*.68);if(gai)for(let i=1;i<5;i++){const u=i/5,x=lerp(ex,ux,u),y=lerp(ey,uy,u);line(x,y,x-9,y-11,c,w*.3)}}
// GIÁN rừng, dài ~420, quay phải, gốc = mặt đất dưới bụng
function gian(x,y,s=1,o={}){const {di=0,dir=1,t=T,c='#b8672a',rot=0,so=1,keo=0,look=[-.7,-.1],chan0}=o,d=dark(c,.28),e='#6b3214';at(x,y,rot,s*dir,s);softShadow(0,4,230,18,.35);const F=[[150,0],[30,1],[-130,0]],H=[[96,-52],[40,-48],[-26,-50]],nh=5*sin(di/CHU*TAU*2);
  const ch=(i,xa)=>{const b=buoc(di,(F[i][1]+xa)%2,92,34),q=chan0&&!xa&&i===2?chan0:[F[i][0]+b[0]+(xa?22:0),b[1]-(xa?6:0)];chanCon(H[i][0],H[i][1]-nh,q[0],q[1],74+(i===2?22:0),92+(i===2?26:0),i===2?1:-1,xa?dark(e,.3):e,i===2?17:14,1)};for(const i of[0,1,2])ch(i,1);
  g.save();g.translate(0,-nh);path('M-226-56l-52-22l8 22l-14 14l62-2Z',e);path('M-230-54C-210-104-60-134 60-122C150-112 190-90 196-62C190-34 120-22 20-24C-90-22-210-26-230-54Z',d);path('M-250-66C-210-122-50-142 70-126C120-118 146-100 146-82C100-58-120-46-250-66Z',c);path('M-226-74C-160-116-40-126 60-116C-20-108-140-96-226-74Z',lite(c,.35));for(let i=0;i<5;i++)curve(-190+i*56,-82-5*i,-150+i*54,-64,-96+i*46,-58,d,4);
  path('M92-124C140-132 190-112 196-78C190-54 150-44 116-50C98-66 86-100 92-124Z',lite(c,.12));path('M112-108C136-116 164-106 174-88C156-94 132-96 116-90Z',lite(c,.5));oval(206,-70,30,34,e);matHoang(210,-86,17,{look,hot:so});matHoang(232,-80,11,{look,hot:so});curve(206,-48,218,-56+8*so,230,-50,'#2a0f0a',5);
  const w=sin(t*13)*24*so;for(const q of[0,1]){g.beginPath();g.moveTo(222,-100);g.bezierCurveTo(290,-190-q*30,380,-210+w-q*40,430-q*60,-150+w*1.4-q*60);pen(q?e:c,5)}g.restore();for(const i of[0,1,2])ch(i,0);done()}
function nhen(x,y,s=1,o={}){const {di=0,dir=1,c='#7b4fd0',look=[-.6,0],rot=0}=o,d=dark(c,.35);at(x,y,rot,s*dir,s);softShadow(0,4,170,16,.35);const nh=5*sin(di/60*TAU);const F=[150,84,-60,-150];for(const xa of[1,0]){if(!xa){g.save();g.translate(0,-nh);path('M-14-88C-30-160-130-172-160-110C-176-60-120-36-70-44C-40-48-18-60-14-88Z',c);path('M-164-92C-130-60-60-56-14-88C-18-60-40-48-70-44C-120-36-170-56-164-92Z',d);for(let i=0;i<3;i++)path(`M${-120+i*32}-128l14-14l14 14l-14 12Z`,lite(c,.45));oval(24,-76,54,40,lite(c,.1));path('M-28-66C10-46 50-46 78-70C74-46 50-36 24-36C-6-36-24-48-28-66Z',d);matHoang(48,-94,18,{look});matHoang(74,-88,12,{look});matHoang(30,-108,8,{look});matHoang(62,-114,7,{look});path('M66-54q14 18 2 30M46-50q10 20-4 30',d);g.restore()}
  for(let i=0;i<4;i++){const b=buoc(di*1.2,(i+xa)%2,70,34),fx=F[i]+b[0]+(xa?16:0);chanCon(10+i*-8+14,-70-nh,fx,b[1]-(xa?6:0),104,118,i<2?-1:1,xa?d:c,xa?10:13);if(!xa)dot(fx,b[1],7,'#ffd9a0')}}done()}
function cangBoCap(x,y,s=1,rot=0,ha=.3,c='#e3a52c'){at(x,y,rot,s);path('M-40-14C-10-44 50-46 78-22L76 0C40 26-14 26-40 12Z',c);path('M-40 4C-6 20 40 18 76-6L76 0C40 26-14 26-40 12Z',dark(c,.3));at(70,-12,-.5*ha,1);path('M0-8C30-30 70-20 84 8C60-2 34 4 6 14Z',lite(c,.18));done();at(66,8,.4*ha,1);path('M0-6C30-4 56 6 78 0C62 26 24 26-4 12Z',dark(c,.12));done();path('M-26-20C0-36 34-36 56-24C32-28 4-24-18-12Z',lite(c,.4));done()}
function boCap(x,y,s=1,o={}){const {di=0,dir=1,c='#e3a52c',look=[-.6,0],t=T,rot=0}=o,d=dark(c,.32);at(x,y,rot,s*dir,s);softShadow(0,4,220,18,.35);const nh=4*sin(di/60*TAU);
  for(const xa of[1,0]){for(let i=0;i<4;i++){const b=buoc(di*1.1,(i+xa)%2,60,26),fx=[110,46,-40,-104][i]+b[0]+(xa?16:0);chanCon(50-i*32,-54-nh,fx,b[1]-(xa?6:0),64,78,i<2?-1:1,xa?d:lite(c,.08),xa?9:12)}
   if(xa){const m=[[-108,-66,34],[-150,-92,30],[-174,-140,27],[-166,-190,24],[-130,-226,22],[-88,-240,20]];m.forEach((q,i)=>{const w=sin(t*5+i*.5)*i*2.2;oval(q[0]+w,q[1]-nh,q[2],q[2]*.82,i%2?c:lite(c,.1));oval(q[0]+w-6,q[1]-8-nh,q[2]*.5,q[2]*.24,lite(c,.4))});const w=sin(t*5+3)*13;path(`M${-74+w}-256C${-40+w}-266 ${-26+w}-240 ${-30+w}-206C${-42+w}-226 ${-58+w}-228 ${-78+w}-226Z`,'#ff5a4a')}}
  g.save();g.translate(0,-nh);path('M-110-66C-90-104 60-106 104-74C112-52 90-36 40-36C-20-34-100-36-110-66Z',c);path('M-110-66C-60-46 60-46 104-74C112-52 90-36 40-36C-20-34-100-36-110-66Z',d);for(let i=0;i<5;i++)curve(-80+i*28,-92,-70+i*28,-70,-80+i*28,-46,d,5);path('M-80-86C-30-98 40-96 76-82C30-88-40-86-80-78Z',lite(c,.4));matHoang(76,-88,16,{look});matHoang(98,-82,11,{look});g.restore();
  line(86,-60-nh,140,-96-nh,c,18);cangBoCap(176,-112-nh+6*sin(t*9),1,-.3,.5+.5*sin(t*11),c);line(70,-52-nh,130,-40-nh,d,15);cangBoCap(162,-42-nh,.85,.1,.5+.5*sin(t*10+1),lite(c,.06));done()}
function chauChau(x,y,s=1,o={}){const {rot=0,c='#7fc63a',co=0,look=[-.6,.1],t=T}=o,d=dark(c,.3);at(x,y,rot,s);chanCon(40,-40,96+20*co,0-10*co,40,46,-1,d,8);chanCon(10,-38,40,0,34,40,-1,d,8);path('M-150-50C-110-84 20-92 76-76C96-60 86-34 50-30C-30-26-120-34-150-50Z',c);path('M-150-50C-90-40 40-40 90-58C88-38 70-32 50-30C-30-26-120-34-150-50Z',d);path('M-172-62C-100-92-10-94 40-82C-20-66-110-54-172-62Z',lite(c,.3));oval(92,-68,26,34,lite(c,.08));matHoang(98,-82,14,{look});curve(90,-46,100,-52,110,-46,d,4);curve(100,-98,140,-140,200,-130+8*sin(t*8),d,4);const kx=-90-30*co,ky=-130+40*co;g.beginPath();g.moveTo(-14,-48);g.lineTo(kx,ky);pen(lite(c,.12),20);line(kx,ky,-130-90*co,-2+20*co,d,9);done()}
// CHIM KIẾN mắt da xanh (dựa trên chim kiến khoang, Phaenostictus mcleannani): lông vảy nâu hung, mặt đen, mảng da xanh quanh mắt. Vẽ góc cạnh, chân dài, đuôi vểnh
function chimKien(x,y,s=1,o={}){const {dir=1,t=T,gat=0,mo=0,canh=0,look=[.4,.2],lun=0,shut,duoi=0,moi,chan=1,nga=0}=o,N='#c4592f',N2='#8f3a2a',D='#2a1a3a',V='#e88a4a';at(x,y,nga,s*dir,s);const b=lun+2*sin(t*2.4);
  if(chan)for(const q of[[-14,0],[22,8]]){limb(q[0],-88+b,q[0]+10,q[1],52,56,-1,'#7f8fb8',9);for(const r of[-16,4,20])line(q[0]+10,q[1],q[0]+10+r,q[1]+7,'#7f8fb8',7)}
  g.save();g.translate(0,b);at(-96,-150,-.35+duoi+.05*sin(t*3),1);for(const r of[.12,0,-.12]){g.save();g.rotate(r);path('M0-16L-190-30L-206-4L-190 20L0 18Z',r?D:lite(D,.1));g.restore()}done();
  path('M-128-160C-112-236-10-262 62-232C116-206 118-138 70-98C22-64-70-66-108-108C-124-126-132-142-128-160Z',N);path('M-108-108C-60-92 50-92 104-160C108-134 96-118 70-98C22-64-70-66-108-108Z',N2);
  clip(()=>g.ellipse(-20,-166,112,86,0,0,TAU),()=>{for(let r=0;r<4;r++)for(let i=0;i<6;i++)path(`M${-128+i*34+(r%2)*17} ${-222+r*30}q17 26 34 0q-4 34-17 38q-13-4-17-38Z`,r%2?D:'#43264a')});
  at(-30,-196,.1-canh*1.9*(.6+.4*sin(t*24)),1);path('M30-22C-20-46-120-20-168 40C-110 52-30 44 26 22Z',D);path('M18-10C-30-26-100-8-140 32C-90 34-30 28 20 12Z',N);for(let i=0;i<4;i++)path(`M${-30-i*28} ${2+i*4}q-20 14-34 32l24-4Z`,V);done();
  g.translate(74,-216);g.rotate(gat);path('M-46 30C-62-40-10-84 42-70C84-58 92-16 70 16C44 46-28 62-46 30Z',D);path('M-52-6C-46-60 0-86 46-70C10-68-26-40-38 20Z',N2);path('M-30-58C-20-88 10-104 40-96C30-90 30-84 34-74Z',N);
  path('M4-26C10-58 60-62 74-34C80-10 52 6 28 2C10-2 2-12 4-26Z','#35b8f0');path('M10-34C22-54 50-54 64-42C46-46 28-42 14-22Z','#a6ecff');eye(42,-26,15,{look,shut:shut??blink(t,2),iris:'#1b0b2a'});
  at(74,-14,-.08-.34*mo,1);path('M-6-14C34-20 74-6 100 10C66 10 30 12-8 10Z','#4a4f78');path('M-4-10C30-14 62-4 82 5C54 2 20 0-6 0Z','#8a93c4');done();at(70,2,.1+.4*mo,1);path('M-8-6C28-4 58 2 78 10C44 20 12 18-10 10Z','#33375c');done();if(moi)moi();g.restore();done()}
// NHÍP, ĐỒNG HỒ, MŨ BẢO HIỂM cho Đom
function dongHo(x,y,s=1,o={}){const {rot=0,reo=0,h=6,m=0,t=T}=o;at(x+reo*5*sin(t*60),y,rot+reo*.12*sin(t*50),s);for(const d of[-1,1]){line(d*34,52,d*48,76,'#a8325a',12);at(d*38,-64,d*.55,1);path('M-30 0C-28-32 28-32 30 0Z','#ffc93d');path('M4-24C24-22 30-12 30 0H8Z','#e09a1f');done()}line(0,-66,0,-84,'#a8325a',9);dot(0,-88,9,'#a8325a');dot(0,0,72,'#f2557c');dot(0,0,58,'#fff4dc');clip(()=>g.arc(0,0,72,0,TAU),()=>{g.save();fade(.25);dot(26,28,74,'#7a1748');g.restore()});dot(0,0,54,'#fff9ea');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*45,sin(a)*45,cos(a)*50,sin(a)*50,'#7a4a6a',4)}const a=(h+m/60)/12*TAU-PI/2,b=m/60*TAU-PI/2;line(0,0,cos(a)*28,sin(a)*28,'#3a1440',9);line(0,0,cos(b)*42,sin(b)*42,'#3a1440',6);dot(0,0,7,'#f2557c');done()}
function nhip(x,y,s,mo,rot=0){at(x,y,rot,s);for(const d of[-1,1]){at(0,-1500,d*(.02+.05*mo),1);path(`M${d*-10} 0L${d*60} 0L${d*52} 900L${d*14} 1500L${d*2} 1500L${d*4} 900Z`,d<0?'#c9d6ea':'#8fa3c9');path(`M${d*6} 60L${d*22} 60L${d*22} 860L${d*12} 860Z`,'#ffffff88');for(let i=0;i<9;i++)line(d*16,1000+i*26,d*44,1000+i*26,'#6b7fae',7);done()}done()}

// quả cầu nhỏ: Trung và Nam Mỹ, vùng rừng sáng xanh
function banDo(x,y,r,u,p){if(u<=0)return;at(x,y,-.06*(1-u),outBack(u)*r/200);dot(8,14,214,alpha('#052226',.35));dot(0,0,212,'#fff2a0');dot(0,0,198,'#1f9fb8');clip(()=>g.arc(0,0,198,0,TAU),()=>{dot(60,60,210,'#1787a3');const dat=()=>{g.beginPath();g.moveTo(-200,-210);g.lineTo(-84,-206);g.quadraticCurveTo(-92,-160,-70,-138);g.quadraticCurveTo(-44,-142,-40,-128);g.quadraticCurveTo(-52,-112,-34,-98);g.quadraticCurveTo(-22,-76,-4,-78);g.quadraticCurveTo(20,-96,48,-84);g.quadraticCurveTo(84,-70,100,-44);g.quadraticCurveTo(150,-30,150,-6);g.quadraticCurveTo(132,30,118,58);g.quadraticCurveTo(84,74,74,108);g.quadraticCurveTo(48,132,40,168);g.quadraticCurveTo(30,196,20,196);g.quadraticCurveTo(0,150,8,92);g.quadraticCurveTo(4,48,-22,20);g.quadraticCurveTo(-44,-14,-22,-44);g.quadraticCurveTo(-14,-62,-32,-68);g.quadraticCurveTo(-70,-100,-96,-116);g.quadraticCurveTo(-150,-140,-200,-210);g.closePath()};g.save();g.translate(5,8);dat();fill('#0f6a84');g.restore();dat();fill('#f0c65a');dat();g.save();g.clip();const q=.5+.5*sin(T*4);oval(40,-6,120,82,'#3fb85a');oval(-60,-104,74,34,'#3fb85a',.6);oval(36,-14,84,56,'#7fe05a');for(let i=0;i<22;i++){const a=rand(i)*TAU,d=rand(i+9);dot(40+cos(a)*98*d,-6+sin(a)*62*d,9,i%2?'#1f8f4a':'#2fa552')}g.restore();for(let i=0;i<5;i++){g.save();fade(.5);oval(-150+i*70,-150+i*74,34,7,'#ffffff');g.restore()}});done()}

// ==== src/03-dan.js
// ---------- DÀN CẢNH dùng chung ----------
// hàng kiến chạy ngang: x trôi đều, chân khớp. dir=1 sang phải
function hang(y,o={}){const {n=9,s=.5,v=170,dir=1,k=GIO.rang.k,x0=-260,span=W+520,t=T,mang=()=>0,loai=()=>'',lech=16,seed=1,f=null,p=1}=o;for(let i=0;i<n;i++){if(i/n>=p)continue;const u=(frac((i+.35*rand(seed+i))/n+dir*t*v/span)*span),x=x0+u,sc=s*(.9+.22*rand(seed+i*3)),yy=(f?f(x):y)+lech*(rand(seed+i*5)-.5)*2;conNgang(x,yy,sc,v*t/sc+i*37,k,{dir,mang:mang(i),loai:loai(i),rot:o.doc?o.doc(x):0})}}
// đàn chạy trên đường cong nhìn từ trên. lan = lệch ngang
function dan(c,o={}){const {n=30,s=.5,v=130,k=GIO.rang.k,t=T,lan=0,rong=16,dir=1,mang=()=>0,loai=()=>'',seed=1,from=0,p=1,day=1}=o,D=c.dai*(p-from);if(D<10)return;for(let i=0;i<n;i++){if(rand(seed+i*9)>day)continue;const vi=v*(.94+.12*rand(seed+i*4)),d=frac((i+.5*rand(seed+i))/n+dir*t*vi/c.dai)*c.dai;if(d<c.dai*from||d>c.dai*p)continue;const q=diem(c,d),l=lan+rong*(rand(seed+i*2)-.5)*2+3*sin(t*3+i),a=q[2]+PI/2;const sc=s*(.88+.24*rand(seed+i*6));conTren(q[0]+cos(a)*l,q[1]+sin(a)*l,q[2]+(dir<0?PI:0)+.09*sin(t*4+i*2),sc,v*t/sc+i*31,k,{mang:mang(i),loai:loai(i)})}}
// nhòe: vẽ cảnh vào khung nhỏ rồi phóng lên. rong = số pixel ngang (24 = rất mù)
let _nh=null;function nhoe(rong,ve,o={}){if(!_nh)_nh=document.createElement('canvas');const w=max(8,round(rong)),h=max(5,round(rong*9/16));if(_nh.width!==w||_nh.height!==h){_nh.width=w;_nh.height=h}const keep=g,ck=KZ.check;g=_nh.getContext('2d');g.setTransform(w/W,0,0,h/H,0,0);g.lineCap=g.lineJoin='round';g.globalAlpha=1;KZ.check=false;ve();g=keep;KZ.check=ck;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(_nh,0,0,w,h,0,0,W,H);g.restore()}
// CẦU KIẾN: các con bám nối nhau theo đường cong c. a,b = phần đã nối từ hai bờ (0..1)
function cauKien(c,o={}){const {n=9,k=GIO.rang.k,s=.8,a=1,b=1,t=T,sauI=-1,lop=2,luc=0,roi=()=>0}=o,step=c.dai/n;for(let r=lop-1;r>=0;r--)for(let i=0;i<n;i++){const u=(i+.5+(r?.5:0))/n;if(u>1)continue;const A=u<=.5?a*.5>=u-.001:b*.5>=1-u-.001;if(!A)continue;const kk=u<=.5?clamp((a*.5-u)*n*1.2+1):clamp((b*.5-(1-u))*n*1.2+1),q=diem(c,u*c.dai),q0=diem(c,u*c.dai-step*.5),q1=diem(c,u*c.dai+step*.5),d=u<=.5?1:-1,rot=q[2]+(d<0?PI:0),ro=roi(i,u);
    const L=(p,ox,oy)=>{const x=p[0]-q[0]+ox*cos(q[2])-oy*sin(q[2]),y=p[1]-q[1]+ox*sin(q[2])+oy*cos(q[2]),c2=cos(-rot),s2=sin(-rot);return[(x*c2-y*s2)/s,(x*s2+y*c2)/s]};const F=d>0?q1:q0,B=d>0?q0:q1,e=15*s;
    g.save();if(ro>0){g.translate(0,900*ro*ro);fade(1-ro)}kienTren(q[0],q[1]+(r?10:0)*s+luc*3*sin(t*17+i*2)+(1-outBack(kk))*-24,rot+(1-kk)*.9,s*(.7+.3*kk),{k:r?{...k,dau:dark(k.dau,.3),nguc:dark(k.nguc,.35),bung:dark(k.bung,.3),tat:mix(k.tat,k.nguc,.5)}:k,moc:1,sau:!r&&i===sauI,L1:52,L2:62,feet:[L(F,0,e*d),[4,66+6*sin(t*2+i)],L(B,0,e*d),L(F,0,-e*d),[4,-66-6*sin(t*2.3+i)],L(B,0,-e*d)],look:[.6,0],shut:blink(t,i*.6)});g.restore()}}
// chiếc lá dày nhìn ngang làm mặt đi: đầu lá ở x1, mặt trên y
function mepLa(x0,x1,y,c,o={}){const {day=54,cong:cg=26,gan=lite(c,.3)}=o,d=x1>x0?1:-1,f=x=>{const u=clamp((x-x0)/(x1-x0));return y+cg*u*u*1.5-cg*sin(u*PI)*.6};g.beginPath();for(let i=0;i<=24;i++){const x=lerp(x0,x1,i/24);g.lineTo(x,f(x))}const e=f(x1);g.quadraticCurveTo(x1+d*46,e+14,x1-d*8,e+day*.55);for(let i=24;i>=0;i--){const x=lerp(x0,x1,i/24);g.lineTo(x,f(x)+day*(.5+.9*(1-i/24)))}g.closePath();fill(dark(c,.2));
  g.beginPath();for(let i=0;i<=24;i++){const x=lerp(x0,x1,i/24);g.lineTo(x,f(x))}for(let i=24;i>=0;i--){const x=lerp(x0,x1,i/24);g.lineTo(x,f(x)+day*.34)}g.closePath();fill(c);g.beginPath();for(let i=0;i<=24;i++){const x=lerp(x0,x1,i/24);g.lineTo(x,f(x)+4)}pen(gan,8);for(let i=1;i<12;i++){const x=lerp(x0,x1,i/12);line(x,f(x)+12,x-d*46,f(x)+day*.9,alpha(gan,.5),5)}return f}
// tia sáng tím nhỏ cho đầu râu chạm đất
function goGo(x,y,t,c){if(t<0||t>.5)return;g.save();fade(1-t*2);ring(x,y,10+90*t,c,6);g.restore()}
// nền đêm/ngày chồng nhau
function doiGio(a,b,k,ve){ve(a);if(k>0){g.save();fade(k);ve(b);g.restore()}}
function ngoac(x,y,s,mo=0,k=GIO.rang.k,dir=1,ngon=1){ // cận bàn chân kiến: đốt chân, hai vuốt cong
  at(x,y,0,s*dir,s);path('M-900-70L-120-44L-120 40L-900 66Z',k.tat);path('M-900 20L-120 8L-120 40L-900 66Z',mix(k.tat,k.nguc,.35));for(let i=0;i<9;i++)line(-820+i*80,-60+i*2,-790+i*80,-104+i*3,k.chan,8);
  path('M-130-52C-60-70 10-52 30-20C40 10 10 48-40 50C-90 52-130 44-130 40Z',lite(k.nguc,.12));path('M-130 14C-70 30 0 20 32-10C36 20 6 48-40 50C-90 52-130 44-130 40Z',dark(k.nguc,.2));path('M-110-46C-60-58-10-48 10-30C-30-38-70-38-106-32Z',alpha(k.vien,.85));
  for(const d of[-1,1]){at(16,d*14,d*(.1+.5*mo),1,d);path('M-10-12C50-34 130-24 160 34C166 58 150 78 132 74C140 50 118 24 74 18C44 14 14 18-6 14Z',d<0?k.ham:dark(k.ham,.2));path('M10-12C60-24 118-12 144 28C112 4 60-2 14 0Z',alpha(k.vien,.55));done()}done()}

// ==== src/04-nen.js
// ---------- GÓC NHÌN KHÁC cho phim khỏi lặp rừng nhìn ngang ----------
// tán rừng nhìn từ dưới lên: thân cây chụm về điểm sáng (cx,cy)
function nguocTan(p,o={}){const {cx=960,cy=430,key='',t=T}=o;const c=layer('nguoc'+p.dat+key,2400,1500,()=>{g.fillStyle=rgrad(1200,750,0,1300,p.nang,p.sky[0],p.sky[1],mix(p.sky[2],p.xa2,.4),p.giua,p.gan);g.fillRect(0,0,2400,1500);
   for(let L=0;L<3;L++){const cc=[mix(p.xa,p.sky[1],.35),p.xa2,p.giua][L],r0=[330,520,760][L];for(let i=0;i<44;i++){const a=i/44*TAU+rand(i+L*50)*.1,r=r0+150*rand(i+L*9)+60*sin(a*5+L);g.save();g.translate(1200+cos(a)*r*1.25,750+sin(a)*r);g.rotate(a+PI+(rand(i+7)-.5)*1.6);la(130+90*rand(i+L)+L*46,mix(cc,p.la3,.25*rand(i+3)),{gan:alpha(p.nang,.25)});g.restore()}
     for(let i=0;i<5+L*2;i++){const a=(i+.37*L+.2*rand(i+L*5))/(5+L*2)*TAU,q=20+L*16,ca=cos(a),sa=sin(a),r1=r0-90+80*rand(i),P=(r,w)=>[1200+ca*r*1.25-sa*w,750+sa*r+ca*w],R=1500;poly([P(r1,-q*.35),P(R,-q*3.2),P(R,q*3.2),P(r1,q*.35)],mix(cc,p.gan,.35));poly([P(r1,q*.05),P(R,q*.6),P(R,q*3.2),P(r1,q*.35)],mix(cc,p.gan,.6));for(let j=0;j<4;j++){const b=j%2?1:-1,rr=r1+60+j*110;const A=P(rr,0),B=P(rr-70,b*(90+30*j));line(A[0],A[1],B[0],B[1],mix(cc,p.gan,.4),6+L*3)}}}});
  bg(p.gan);g.save();g.translate(cx,cy);g.rotate(.012*sin(t*.5));g.drawImage(c,-1380,-862,2760,1725);g.restore();rays(cx,cy,{c:p.nang,a:.13,n:11,sp:.012});glow(cx,cy,420,'#ffffff',.55);motes(24,{c:[p.nang,'#ffffff'],a:.6,r:5,t})}
// phông cận cảnh: đốm sáng lớn, lá nhòe ở giữa. dùng khi máy dí sát nhân vật
function phongCan(p,o={}){const {key='',dx=0,t=T,sang=1}=o;bg(p.sky[1],mix(p.sky[2],p.xa2,.4),p.gan);const c=layer('can'+p.dat+key,2600,1200,()=>{for(let i=0;i<34;i++){const x=rand(i+3)*2600,y=rand(i+13)*1000,r=60+150*rand(i+23);dot(x,y,r,alpha([p.nang,p.sky[0],p.xa,p.reu,p.la2][i%5],.1+.2*rand(i+5)));ring(x,y,r-4,alpha('#ffffff',.1),5)}for(let i=0;i<16;i++){g.save();g.translate(i*170+60*rand(i),1210);g.rotate(-PI/2+(rand(i+5)-.5)*1.1);la(420+320*rand(i+9),mix(p.giua,p.xa2,.35*rand(i)),{gan:alpha(p.sang,.14)});g.restore()}for(let i=0;i<9;i++){g.save();g.translate(i*300+90*rand(i+4),-30);g.rotate(PI/2+(rand(i+15)-.5)*1.2);la(300+200*rand(i+19),mix(p.gan,p.giua,.6),{gan:alpha(p.sang,.1)});g.restore()}});
  const w=2600,q=((dx%w)+w)%w;for(let i=0;i<3;i++)if(-q+i*w<W+400)g.drawImage(c,-q+i*w-200,-60);glow(960,300,700,p.nang,.35*sang);motes(20,{c:[p.nang,p.mui],a:.55,r:7,t})}
// đổi điểm bàn chân từ khung cảnh sang hệ của con kiến nhìn từ trên
const chanToi=(x,y,rot,s,P)=>P.map(q=>{const a=q[0]-x,b=q[1]-y,c=cos(-rot),d=sin(-rot);return[(a*c-b*d)/s,(a*d+b*c)/s]});
// nước: suối dưới vực
function suoi(p,y,o={}){const {t=T,c1=mix(p.xa2,'#1f9fd0',.45),c2=mix(p.gan,'#0b3f78',.5)}=o;box(-900,y,3800,900,vgrad(y,y+420,c1,c2));for(let i=0;i<26;i++){const yy=y+14+i*i*.62,x=frac(rand(i)+t*.03*(1+i*.12))*3400-700,w=90+240*rand(i+4)+i*8;g.save();fade(.32);box(x,yy,w,4+i*.35,i%3?p.nang:'#ffffff',4);g.restore()}
  for(let i=0;i<7;i++){const x=-300+i*430+90*rand(i),yy=y+30+150*rand(i+6);g.save();g.translate(x,yy);soi(46+44*rand(i+2),mix(p.dat,p.xa2,.4),i);g.restore();g.save();fade(.6);oval(x,yy+4,80+40*rand(i),9,p.nang);g.restore()}}
// mặt cắt đất: nhiều tầng, rễ, sỏi. y = mặt đất
function matDat(p,y,o={}){const {key='',A='#7a3a2e',B='#4a1f2e',C='#2a1024',re=1}=o;const c=layer('cat'+key+A+B,2400,1400,()=>{g.fillStyle=vgrad(0,1200,A,B,C);g.fillRect(0,0,2400,1400);
   for(let L=0;L<4;L++){g.beginPath();g.moveTo(0,1400);const y0=170+L*230;for(let i=0;i<=40;i++)g.lineTo(i*60,y0+26*sin(i*.5+L*2)+14*sin(i*1.3+L));g.lineTo(2400,1400);g.closePath();fill(mix([A,B,B,C][L],C,.12+.16*L))}
   for(let i=0;i<150;i++){const x=rand(i+1)*2400,yy=40+1300*rand(i+41),r=5+18*rand(i+8)**2;i%4?dot(x,yy,r*.6,mix(A,'#e8a07a',.25+.3*rand(i))):(()=>{g.save();g.translate(x,yy);g.rotate(rand(i)*TAU);soi(r*2.1,mix(B,'#c98a8a',.35),i);g.restore()})()}
   if(re)for(let i=0;i<9;i++){const x=120+i*270+80*rand(i);let q=[[x,-10]];for(let j=1;j<7;j++)q.push([x+70*sin(j*1.3+i*2)*(j/4),j*(60+70*rand(i+2))]);for(let j=0;j<6;j++)line(...q[j],...q[j+1],mix(A,'#e0a070',.35),20-j*3);for(let j=2;j<6;j++)line(...q[j],q[j][0]+60*(j%2?1:-1),q[j][1]+60,mix(A,'#e0a070',.25),6)}});g.drawImage(c,-240,y);
  }
// một phòng tổ khoét trong đất
function phong(x,y,rx,ry,o={}){const {c='#e88a4a',c2='#a8432f',seed=1,vien='#ffcf8a',a=1}=o,q=blobPts(x,y,1,{n:14,amp:.07,seed,t:0}).map(z=>[x+(z[0]-x)*rx,y+(z[1]-y)*ry]);smoothPts(q.map(z=>[z[0],z[1]-7]));fill(alpha(vien,.55));smoothPts(q);fill(c2);g.save();smoothPts(q);g.clip();oval(x,y+ry*.25,rx*.95,ry*.85,c);oval(x,y+ry*.95,rx*.9,ry*.34,lite(c,.22));g.save();fade(a*.4);oval(x-rx*.3,y-ry*.35,rx*.4,ry*.2,vien);g.restore();g.restore()}
// mưa
const MUA={sky:['#9fc6d8','#5b8fb0','#2c5a86'],xa:'#5f93b2',xa2:'#457a9c',giua:'#2a567c',gan:'#17355a',dat:'#1c4060',dat2:'#2c5f7c',sang:'#a8dce6',toi:'#0a1c38',la:'#5a4a86',la2:'#3f8a8f',la3:'#2f5f86',reu:'#4f9a90',nang:'#dff4ff',mui:'#ffe45e',k:{dau:'#ff7a5a',nguc:'#c93050',bung:'#4a1240',chan:'#380e34',tat:'#ffe6c0',vien:'#ffb48c',ham:'#2a0a28',mieng:'#7a1838'}};
function muaRoi(o={}){const {n=70,a=.5,c='#e6f6ff',t=T,L=120}=o;g.save();fade(a);for(let i=0;i<n;i++){const z=.5+.9*rand(i+4),u=frac(rand(i)+t*(1.3+.7*rand(i+9))),x=rand(i+20)*2300-100-u*160,y=-200+u*1500;line(x,y,x-L*.13*z,y+L*z,c,3*z)}g.restore()}
function giot(x,y,r,o={}){const {c='#7fd0f0',bep=0}=o;at(x,y,0,r/100*(1+.5*bep),r/100*(1-.62*bep));path('M-100 6C-100-62-48-104 0-104C48-104 100-62 100 6C100 60 58 84 0 84C-58 84-100 60-100 6Z',c);path('M100 6C100 60 58 84 0 84C-58 84-100 60-100 6C-70 50 60 60 100 6Z',dark(c,.25));path('M-70-20C-62-62-34-82-6-86C-34-64-48-44-50-10Z','#ffffff');oval(44,40,26,12,alpha('#ffffff',.6),-.5);done()}
function toe(x,y,t,o={}){const {r=260,c='#cfeeff',n=14}=o;if(t<0||t>.8)return;const k=t/.8;g.save();fade(1-k);for(let i=0;i<n;i++){const a=-PI*(.06+.88*i/(n-1)),v=r*(.6+.6*rand(i));dot(x+cos(a)*v*outCubic(k),y+sin(a)*v*.9*outCubic(k)+260*k*k,16*(1-k)*(.5+rand(i+3)),i%3?c:'#ffffff')}g.beginPath();g.ellipse(x,y,r*1.1*outCubic(k),r*.2*outCubic(k),0,0,TAU);pen('#ffffff',10*(1-k)+1);g.restore()}
// CHIM NHỎ tròn: nhiều màu cho khán đài
function chimNho(x,y,s=1,o={}){const {c='#8a9a5a',b='#e9e0b0',m='#3a4a3a',dir=1,look=[.4,.2],nga=0,mo=0,t=T,canh=0,so=0,shut}=o,d=dark(c,.28);at(x,y,nga,s*dir,s);for(const q of[-10,16]){line(q,-14,q+3,0,'#6b5a7a',6);line(q-7,2,q+15,2,'#6b5a7a',5)}path('M-64-62L-150-40L-146-18L-56-34Z',d);path('M-80-60C-80-126-30-152 16-150C70-148 92-112 86-70C80-26 40-8 0-8C-48-8-80-26-80-60Z',c);path('M-20-14C10-60 60-84 86-74C80-26 40-8 0-8Z',b);path('M30-150C70-148 92-120 88-92C66-84 40-96 22-120Z',m);at(-14,-84,.1-canh*1.7*(.6+.4*sin(t*26)),1);path('M24-10C-10-34-70-20-104 22C-60 34-6 30 24 14Z',d);path('M14-6C-14-20-50-14-76 8C-40 16-8 16 14 8Z',lite(c,.18));done();eye(52,-112,14,{look,shut,iris:'#1b0b2a'});if(so)curve(38,-134,52,-140,68,-130,'#1b0b2a',5);at(82,-108,0,1);path(`M0-10L38 ${-2-10*mo}L0 4Z`,'#ffb03a');path(`M0 0L34 ${4+12*mo}L-2 10Z`,'#d9822a');done();done()}
function ruoi(x,y,s=1,o={}){const {t=T,dir=1,seed=0,c='#3f5f9a',look=[.4,.2]}=o;at(x+6*sin(t*9+seed),y+8*cos(t*7+seed*2),.1*sin(t*5+seed),s*dir,s);for(const d of[-1,1]){at(-6,-16,d*.5+.5*sin(t*60+d),1);oval(-38,-10,46,17,'#ffffff88',.3);done()}oval(-34,4,36,24,c);curve(-44,-16,-38,4,-46,24,lite(c,.35),5);curve(-24,-18,-18,4,-26,24,lite(c,.35),5);oval(8,0,22,20,dark(c,.25));for(const q of[-18,-2,14])line(q,16,q-6,36,dark(c,.45),4);dot(34,-2,17,'#7fc4d8');for(const d of[0,1]){dot(34+d*13,-8,13,'#d9344f');dot(37+d*13+look[0]*3,-10+look[1]*3,4,'#ffffff')}line(44,8,56,18,'#2a1a3a',4);done()}
function buom(x,y,s=1,o={}){const {t=T,seed=0,c='#ff9a2f',c2='#7a2f6a',vo=1,rot=0}=o;at(x,y,rot,s);const w=.25+.75*abs(cos(t*8*vo+seed));for(const d of[-1,1]){g.save();g.scale(d*w,1);path('M4-6C30-80 96-92 104-54C110-22 60 0 4 6Z',c);path('M4 4C44 6 74 26 60 56C44 78 10 50 4 12Z',mix(c,c2,.45));path('M40-60C66-76 92-70 94-52C76-56 56-52 40-60Z',lite(c,.45));dot(82,-46,8,c2);dot(48,40,9,'#fff0c0');g.restore()}oval(0,4,7,34,c2);dot(0,-32,9,c2);for(const d of[-1,1]){curve(0,-38,d*10,-62,d*24,-68,c2,3);dot(d*24,-68,4,c2)}done()}
// bọ cánh cứng giả bụng, ve chân, bọ khách trọ
function boCanh(x,y,s=1,o={}){const {di=0,c='#7a3a9a',dir=1,look=[.4,.1],t=T,rot=0}=o,d=dark(c,.3);at(x,y,rot,s*dir,s);softShadow(0,2,90,10,.3);for(const xa of[1,0])for(let i=0;i<3;i++){const b=buoc(di*1.3,(i+xa)%2,40,16),hx=30-i*28;line(hx,-30,hx+(1-i)*22+b[0],b[1]-(xa?4:0),xa?dark(c,.55):dark(c,.42),8)}path('M-78-22C-76-84-20-96 30-78C58-68 62-40 52-22Z',c);path('M-78-22C-40-34 20-36 52-22Z',d);curve(-6,-86,-20,-54,-8,-26,d,5);path('M-58-52C-46-76-20-82 0-78C-22-72-40-62-48-48Z',lite(c,.45));oval(64,-38,24,22,d);eye(70,-44,10,{look,iris:'#1b0b2a'});curve(80,-52,100,-74,116,-68,d,4);curve(72,-58,86,-86,104,-90,d,4);done()}
function ve(x,y,s=1,o={}){const {rot=0,c='#e8a24a',om=0,t=T,look=[.3,-.2],moc=0,seed=0}=o,d=dark(c,.3);at(x,y,rot,s);for(const e of[-1,1])for(let i=0;i<4;i++){const a=(i-1.5)*.42,q=i===3&&moc?1:0;curve(e*24,-20+i*14,e*(58+6*sin(t*3+i+seed)),-26+i*20-(q?20*moc:0),e*(66-20*om+q*22*moc),-4+i*24+q*30*moc,d,7);if(q)curve(e*(66-20*om+22*moc),-4+72+30*moc,e*(90),110+18*moc,e*60,122+14*moc,d,7)}oval(0,6,44,50,c);oval(6,16,34,36,d);oval(-2,4,38,42,c);oval(-14,-18,16,9,lite(c,.5),-.5);for(const e of[-1,1])eye(e*13,-20,10,{look,shut:blink(t,seed),iris:'#2a1038'});curve(-8,2,0,8,8,2,'#5a2a1a',4);done()}
// giấy sổ tay
function giay(o={}){const {key='',c='#f3e0b8',c2='#e3c894'}=o;const L=layer('giay'+key+c,2200,1300,()=>{g.fillStyle=lgrad(0,0,2200,1300,c,c2);g.fillRect(0,0,2200,1300);for(let i=0;i<120;i++){g.save();fade(.09);dot(rand(i)*2200,rand(i+9)*1300,4+36*rand(i+5)**3,'#8a5a2a');g.restore()}for(let i=0;i<24;i++)line(0,90+i*52,2200,90+i*52,alpha('#8a6a4a',.13),2);for(let i=0;i<4;i++){g.save();fade(.12);const x=rand(i+3)*2000,y=rand(i+8)*1100;ring(x,y,90,'#7a4a1a',9);g.restore()}});g.drawImage(L,-140,-110)}
// vòng đường kín để đoàn kiến chạy
function vongKin(cx,cy,rx,ry,o={}){const {n=16,lac=.07,seed=1}=o,q=[];for(let i=0;i<=n;i++){const a=(i%n)/n*TAU,k=1+lac*sin(a*3+seed)+lac*.6*sin(a*5+seed*2);q.push([cx+cos(a)*rx*k,cy+sin(a)*ry*k])}return cong(q,10)}
// mặt nhà nghiên cứu khổng lồ sau vực: nhìn từ cỡ con kiến
function matNguoi(x,y,s,o={}){const {look=[0,.4],gat=0,t=T,may=0,open=0}=o,D='#d98a5e',B='#b8684a',K='#4a2a2e';at(x,y,gat,s);path('M-520 900C-500 520-300 420 0 420C300 420 500 520 520 900Z','#4f8a86');path('M-150 380H150V560C60 640-60 640-150 560Z',B);path('M-330-60C-340 260-210 470 0 470C210 470 340 260 330-60C320-300-320-300-330-60Z',D);path('M60-230C240-220 322-160 330-60C340 260 210 470 0 470C190 400 250 60 60-230Z',B);oval(-338,60,46,76,B);oval(338,60,46,76,B);
  path('M-350-60C-360-150-320-230-260-250H260C320-230 360-150 350-60C300-150 200-190 0-190C-200-190-300-150-350-60Z',K);path('M-560-210C-300-300 300-300 560-210C420-150-420-150-560-210Z','#e8c878');path('M-300-230C-300-420-150-480 0-480C150-480 300-420 300-230C150-280-150-280-300-230Z','#f3d98e');path('M-304-252C-150-300 150-300 304-252L300-222C150-272-150-272-300-222Z','#b34a3a');
  for(const d of[-1,1]){eye(d*138,40,62,{look,iris:'#5a3a2a',shut:blink(t,4)});g.save();fade(.22);dot(d*138,40,104,'#ffffff');g.restore();ring(d*138,40,106,'#2a2a48',18);curve(d*138-80,-92-may*16,d*138,-124-may*20,d*138+80,-96-may*10,K,20)}line(-34,36,34,36,'#2a2a48',16);curve(-10,110,40,190,-24,196,B,16);if(open>.05)oval(0,292,64,20+56*open,'#5a2030');else curve(-90,280,0,330,90,280,'#7a3a30',16);oval(-220,180,52,26,'#f0a070');oval(220,180,52,26,'#e08a5e');done()}

// ==== src/10-rang-sang.js
// ===== CHƯƠNG RẠNG SÁNG (1–14)
const RS=GIO.rang,SG=GIO.sang;
KZ.enter({'tuong-kien':{type:'zoom',x:960,y:560,len:.8},'cau-do':{type:'zoom',x:960,y:540,len:.7},'gap-sau':{type:'iris',x:960,y:700,len:.55},'mat':{type:'zoom',x:760,y:520,len:.7},'long-to':{type:'zoom',x:960,y:500,len:.8},'dong-ho':{type:'push',dir:'left',len:.6},'rai-mui':{type:'wipe',dir:'left',len:.6},'ai-lenh':{type:'push',dir:'up',len:.6}});
function sanTo(p,o={}){const {dx=0,y=900,to=1,tan=0,rungT=0,s=1.22,tx=960,cu=0}=o;rung(p,{dx,y});const f=canhNgang(-200,W+200,96,170,p.gan,{reu:p.reu,seed:4});if(to>0){softShadow(tx,y+10,420*to,34,.5);toSong(tx,268,s*to,{k:p.k,tan,rung:rungT})}
  g.save();g.translate(330,96);nam(.9,p.la2);g.translate(74,4);nam(.5,p.la);g.restore();g.save();g.translate(1640,98);nam(.7,p.la);g.restore();for(let i=0;i<4;i++)dayLeo(200+i*520,250,150+120*rand(i),p.gan,i+3,4);return f}
KZ.film({
'cuc-nau'(s){const k=inOut(s.t/(s.d*.8)),c=s.on('cựa quậy',.9,.1),q=s.hit('cựa quậy'),r=c>0?max(0,1-abs(q-.35)*1.2):0;camera(lerp(1180,960,k),lerp(470,585,k),lerp(1,1.42,k));sanTo(RS,{rungT:r*.8});
  hang(905,{n:3,s:.34,v:90,k:RS.k,seed:8});
  // cái râu quặp thò ra khỏi khối
  if(q>.15){const u=elastic((q-.15)/1.1),x=1190,y=640,w=12*sin(s.t*7);g.save();g.lineCap='round';line(x-40,y,x+34*u,y-44*u,RS.k.nguc,11);g.beginPath();g.moveTo(x+34*u,y-44*u);g.quadraticCurveTo(x+80*u,y-100*u,x+128*u+w,y-104*u);pen(RS.k.nguc,10);g.beginPath();g.moveTo(x+128*u+w,y-104*u);g.bezierCurveTo(x+176*u+w,y-104*u,x+176*u+w,y-52*u,x+138*u+w,y-60*u);pen(RS.k.tat,11);g.restore()}
  done();const m=1-outCubic(s.t/2.6);tienCanh(RS,{dx:0});if(m>0){g.save();g.translate(-900*(1-m),160*(1-m));g.rotate(-.2);at(-100,1250,-.7);la(1500,RS.gan,{b:RS.toi,rong:.3});done();g.restore();g.save();g.translate(900*(1-m),160*(1-m));at(2050,1220,-2.45);la(1400,mix(RS.gan,RS.toi,.4),{b:RS.toi,rong:.3});done();g.restore()}vignette(.3,RS.toi)},
'tuong-kien'(s){const K={...RS.k,chan:'#a03a68'},a=s.on('Tường',.6,.25),b=s.on('Mái',.7,.3,inOut),c=s.on('Cửa',.8,.35,inOut),d=s.on('móc chân',.6,.35,inOut),e=s.on('có nhà',.8,.3,inOut);
  if(d<1||e>0){const y=lerp(lerp(560,-60,b),1000,c),x=lerp(lerp(860,1080,b),960,c),z=lerp(.78,1,a);bg('#2a0c34','#4a1546','#7a2350');camera(x,y-260*e,z*(1+2.2*d)*(1-e)+.62*e);glow(960,1010,900,'#ff7a5a',.5);
    luoiKien({x0:-500,y0:-700,x1:2400,y1:1700,cach:170,k:{...K,dau:'#8a3052',nguc:'#6e2148',bung:'#451039',tat:'#b06a78',chan:'#5e1d49',nga:'#a8788a'},song:9,seed:5});
    luoiKien({x0:-480,y0:-660,x1:2400,y1:1700,cach:250,k:K,s:.92,hien:(px,py)=>hypot(px-960,(py-1040)*1.1)<250?0:1});
    // cửa: miệng hầm sống, kiến chạy vào
    g.save();oval(960,1040,214,170,'#20082b');oval(960,1056,186,140,'#4c1238');glow(960,1070,230,'#ffb45a',.75);for(let i=0;i<16;i++){const u=i/16*TAU+.08*sin(s.t*1.3);conTren(960+cos(u)*224,1040+sin(u)*180,u+PI,.62,0,K,{})}for(let i=0;i<7;i++){const u=frac(i/7+s.t*.22),v=1-u,g2=i%2?1:-1;conTren(960+g2*(420*v+10),1050-30*v+40*sin(i*2)*v,g2>0?PI:0,.66*(1-.62*u),s.t*190+i*20,K,{mang:i%3+1})}g.restore();done();
    // mái: khúc gỗ mà cả nhà treo vào
    if(b>0&&c<1){g.save();g.translate(0,lerp(-300,0,b)-1100*c);canhNgang(-60,1980,-90,250,RS.giua,{reu:RS.reu,seed:7});g.restore()}}
  if(d>.55&&e<1){g.save();fade((d-.55)/.4*(1-e));const h=s.hit('móc chân'),z=lerp(1.12,1,outCubic(h/1.4));bg('#5a1646','#a8325a','#ff8a5c');camera(960,540,z*lerp(1,.6,e),.04*sin(s.t*.6));g.save();fade(.5);for(let i=0;i<9;i++)blob(960+900*(rand(i)-.5)*2,540+520*(rand(i+4)-.5)*2,170+90*rand(i+9),i%2?'#8a2352':'#c9445f',{seed:i});g.restore();
    const m=outBack((h+.1)/.5),k=RS.k;const off=lerp(420,0,m);ngoac(885-off,470-off*.2,1.35,.5*(1-m),k,1);ngoac(1035+off,560+off*.2,1.35,.5*(1-m),{...k,nguc:'#e0475a'},-1);
    done();if(h>.25&&h<.9)burst(960,515,h-.3,{n:14,r:260,c:['#fff0c0','#ffd166'],size:12,dur:.6});g.restore()}vignette(.35,'#1d0820')},
'cau-do'(s){const n=s.on('Tối nay',1.4,-.2),tan=s.on('biến mất',1.5,.5),hi=s.on('hiện ra',1.7,.2),m=s.on('không chỉ huy',.7,.2),q=s.on('Vậy họ',.9,.1);
  const zq=s.on('gần như không con nào',2.2,.2,inOut);camera(lerp(930,1010,s.p),lerp(540,640,zq),lerp(1.03,1.3,zq));doiGio(GIO.chieu,GIO.dem,n,p=>{rung(p,{y:880});canhNgang(-120,900,150,120,p.gan,{reu:p.reu,seed:4});at(1560,880,0,1);than(330,1000,p.gan,{seed:3,li:mix(p.gan,p.sang,.35)});path('M-96-60C-110-300-60-430 10-430C90-430 120-290 100-60Z',p.toi);done()});
  const P=GIO.dem,c=cong([[430,480],[520,840],[820,900],[1120,820],[1380,860],[1550,700],[1560,560]]);if(q>0||hi>0)soiMui(c,{col:P.mui,w:15+20*q,p:max(hi*.98,.02),dam:.4+.6*q});
  if(tan<1)toSong(430,262,.86*(1-tan*.98),{k:mixK(GIO.chieu.k,P.k,n),rung:tan>0?.6:0});if(hi>0)toSong(1562,478,.62*outBack(hi),{k:P.k});
  const f=clamp(tan*1.2)*(1-s.on('Vậy họ',.8,.1)*.9);if(f>0)for(let i=0;i<150;i++){const u=frac(rand(i)+s.t*.16*(.8+.4*rand(i+3)));if(u>max(tan,hi)*1.05)continue;if(rand(i+50)>f)continue;const z=diem(c,u*c.dai),l=26*(rand(i+9)-.5)*2;conTren(z[0],z[1]+l,z[2],.4,s.t*230+i*9,P.k,{mang:i%5===1?1:0})}
  if(m>0){const x=lerp(-420,2300,clamp(s.hit('không chỉ huy')/(s.d-s.at('không chỉ huy'))*.5+.03));g.save();fade(.35);softShadow(x,1010,330,30,.8);g.restore();kien(x,1016,2.1,{k:P.k,di:x/2.1,shut:.55,ngui:.8,look:[0,.6],cuoi:.1})}
  done();tienCanh(P,{trai:0});vignette(.4,P.toi)},
'gap-sau'(s){const p=RS,v=s.on('Đây là Sáu',.7,.25),q=s.hit('Đây là Sáu'),L=s.hit('sáu chân'),R=s.hit('râu trái'),go=s.on('bám theo',.6,.1),k=inOut(s.on('sáu chân',.8,.4)),z=s.on('râu trái',.6,.35,inOut),back=s.on('Ta sẽ',.8,.2,inOut);
  const Z=lerp(1,lerp(1.18,1.42,z),k)-back*lerp(0,.34,k);camera(lerp(960,lerp(960,1130,z),k)*(1-back)+960*back,lerp(540,lerp(700,460,z),k)*(1-back)+560*back,Z);rung(p,{y:830,dx:go*s.hit('bám theo')*0});hang(842,{n:11,s:.42,v:150,k:{...p.k,dau:p.la,nguc:p.giua,bung:p.gan,chan:p.gan,tat:p.xa,vien:p.xa2},seed:3});canhNgang(-100,2100,842,170,p.gan,{reu:p.reu,seed:6});
  const x=960,y=852,up=max(.44*outBack(s.t/.45),outBack(v));if(1){const fr=L>0&&L<1.6?floor(L/.17):-1,bat={},ord=[0,4,2,3,1,5],bx=[[118,0],[30,0],[-86,0],[140,-5],[44,-5],[-60,-5]];ord.forEach((i,j)=>{const u=L-j*.17,h=u>-.12&&u<.06?sin((u+.12)/.18*PI)*46:0;bat[i]=[bx[i][0],bx[i][1]-h]});
    g.save();g.beginPath();g.rect(-400,-900,3000,900+y+6);g.clip();const mo=go>0?bump(s.hit('bám theo'),0,.3,1.1,1.5):0;const rw=R>0?elastic(R/1.1):0,sp=.5+.5*sin(s.t*8);
    kien(x-30,lerp(y+420,y,up),2.35,{k:p.k,sau:1,bat,look:q<1.2?[-.7,-.3]:R>-.2&&R<2?[.6,-.9]:[.35,.1],cuoi:.8,lid:q<1?.0:.05,rauX:[62,-92,R>0?lerp(158,176,rw)+5*sin(s.t*6):158,R>0?lerp(-92,-128,rw):-92],gat:R>0&&R<1.6?-.1:0});g.restore();
    ord.forEach((i,j)=>{const u=L-j*.17;if(u>0&&u<.5){g.save();fade(1-u*2);oval(x-30+bx[i][0]*2.35,y+4,20+90*u,6+18*u,alpha(p.mui,.8));g.restore()}})}
  // Đom bay vào soi đèn
  const dx=lerp(120,430,outCubic(s.t/1.5)),dy=lerp(210,410,outCubic(s.t/1.6));if(v<1||true){g.save();fade(.32*(1-k));poly([[dx+20,dy+110],[x-420,y],[x+420,y]],lgrad(dx,dy,x,y,'#fff3a0',alpha('#fff3a0',.1)));g.restore()}dom(dx,dy,1.15,{look:[.9,.5],glow:1,smile:.9,open:q>0&&q<.8?.7:.1,rh:q>-.2?[118,20]:undefined});
  done();if(q>.25)tag(1660,820,'SÁU',{p:clamp((q-.25)/.5),size:96,b:'#f2245f',r:.03});tienCanh(p,{trai:0,tren:0,phai:0});vignette(.28,p.toi)},
'ten-loai'(s){const p=SG,ten=s.on('Ê-xi-tôn',.5,.2),zo=s.on('một loài kiến',1.0,.1,inOut),n=s.on('Con nhỏ nhất',.7,.25,inOut),m=s.on('con lớn nhất',.45,.3,inOut),w=s.on('mười hai',.8,-.35,inOut),h=s.hit('con lớn nhất'),h3=s.hit('ba mi li');
  const A=[[110,.42,'nho'],[425,.84,''],[760,1.25,''],[1330,1.68,'linh']];let cx=lerp(815,960,zo),cy=lerp(655,540,zo),z=lerp(1.95,1,zo);cx=lerp(cx,190,n);cy=lerp(cy,770,n);z=lerp(z,3.3,n);cx=lerp(cx,1400,m);cy=lerp(cy,640,m);z=lerp(z,1.62,m);cx=lerp(cx,945,w);cy=lerp(cy,560,w);z=lerp(z,1.03,w);
  const V=70*(1-zo),dx=500;camera(cx,cy,z,.02*sin(s.t*.8)*(1-zo));rung(p,{y:800,dx});canhNgang(-500,2500,790,190,mix(p.gan,'#7a4a2a',.45),{reu:p.reu,seed:9,li:p.la});
  A.forEach(([x,z2,l],i)=>{const vay=i===2?1-zo:0,gio=i===0?bump(s.hit('Con nhỏ nhất'),.25,.5,1.3,1.6):0,hop=i===3?bump(h,.05,.2,.25,.5):0;softShadow(x,798,170*z2,12,.35);kien(x,800-hop*50,z2,{k:p.k,loai:l,sau:i===2,look:i===2?[.3+.5*sin(s.t*2)*(1-zo),-.1]:i===3&&h>0?[.4,.2]:[.4,-.1],cuoi:i===3?-.2:.8,bong:0,nang:gio*.22+vay*.03,bat:gio>0?{0:[118,-70*gio+10*sin(s.t*18)*gio]}:vay>.1?{0:[126+8*sin(s.t*12),-96*vay+14*sin(s.t*12+1)]}:{},gat:i===3?-.12*bump(h,0,.3,.9,1.2):0,ham:i===3&&h>0?.3+.6*abs(sin(h*5))*exp(-h):.25,lun:i===1?4*abs(sin(s.t*3)):0})});
  const thuoc=(x,mm,u,c)=>{if(u<=0)return;const w=mm*46,x0=x-w/2;box(x0-12,846,(w+24)*outCubic(u),54,'#fff4d6',8);for(let i=0;i<=mm;i++)if(i/mm<=u)line(x0+i*46,848,x0+i*46,i%5?868:880,'#7a2a4a',4)};const u3=smooth((h3+.3)/.5),u12=smooth((s.hit('mười hai')+.3)/.6);thuoc(110,3,u3);thuoc(1330,12,u12);
  if(u3>0)tag(lerp(255,300,max(m,w)),lerp(870,960,max(m,w)),'3 mm',{p:u3*max(1-m*5,clamp((w-.88)*8.3)),size:lerp(20,56,max(m,w)),b:'#f2245f',pad:lerp(9,26,max(m,w))});tag(1716,873,'12 mm',{p:u12,size:56,b:'#f2245f'});
  banDo(1230,270,185,s.on('rừng Trung',.6,.2)*(1-s.on('Con nhỏ nhất',.3,.2)),p);done();
  tag(660,150,'Eciton burchellii',{p:ten*(1-s.on('Con nhỏ nhất',.3,.2)),size:64,b:'#0f5a5f',r:-.015});tienCanh(p,{trai:0,phai:0});vignette(.2,p.toi)},
'mat'(s){const p=SG,z=s.on('Nhìn được',.9,.35,inOut),b=s.on('gần như mù',1.3,.5);
  if(z<1){const e=[960,500];camera(lerp(960,1010,z),lerp(540,480,z),lerp(1,5.2,z*z));rung(p,{y:930,dx:300+s.t*20,xa:0});const h=s.hit('một thấu kính');at(350,700,.02*sin(s.t),7.4);
     rau(52,-46,80,-90,130+5*sin(s.t*5),-96+5*sin(s.t*4),p.k,{xa:1,quap:1});dauTho(p.k,{look:[.15+.25*sin(s.t*.8),.05],shut:h<-.6&&h>-1?1:blink(s.t,.8),cuoi:.4});rau(26,-48,38,-90,96+5*sin(s.t*6),-112,p.k,{});done();
     // vòng sáng chỉ đúng một thấu kính
     const u=s.on('một thấu kính',.6);const ex=350+43*7.4,ey=700-14*7.4;if(u>0)ring(ex,ey,150+30*sin(s.t*3),alpha('#ffffff',.85),10,-PI/2,-PI/2+TAU*u);if(h>.4)spark(ex-52,ey-60,60*bump(h,.4,.7,1.1,1.5),'#ffffff',s.t);done()}
  if(z>.62){g.save();fade((z-.62)/.3);const w=lerp(lerp(300,40,smooth(.5-.5*cos(max(0,s.t-s.at('Nhìn được')-.6)*2.2))),13,b);nhoe(w,()=>{const dx=s.t*150;rung(p,{y:800,dx,key:''});kien(1450-140*sin(s.t*.8),900,2.3,{k:p.k,di:s.t*150,dir:-1});g.save();g.translate(480,860);nam(3,p.la2);g.restore();tienCanh(p,{dx:-80*sin(s.t)})});
     // khung con mắt
     g.save();g.beginPath();g.rect(-9,-9,W+18,H+18);g.arc(960,540,lerp(900,640,b),0,TAU,true);fill('#2a1038');g.restore();ring(960,540,lerp(915,655,b),'#8f7bc9',34);ring(960,540,lerp(940,680,b),'#5b3f8f',18);g.save();fade(.5);oval(620,230,120,50,'#ffffff',-.6);g.restore();g.restore()}},
'soi-mui'(s){const p=RS,V=170,S=1.75,dx=200+s.t*V,m=s.on('vệt mùi',1.1,.5),zr=inOut((s.t-s.at('Đồng đội')+.1)/1.3),r=s.on('đầu râu',.5,.2),d=s.on('vạch kẻ đường',.9,.35);camera(lerp(930+20*sin(s.t*2),960,zr),lerp(640,540,zr),lerp(2.15,1,zr));rung(p,{y:800,dx});
  // vạch kẻ đường hiện dưới sợi mùi
  if(d>0){g.save();fade(d);box(-10,836,W+20,96,'#3a2350');box(-10,836,W+20,8,'#6a4a80');box(-10,924,W+20,8,'#1e0f30');for(let i=-1;i<12;i++){const x=i*210-(dx%210);box(x,878,110,12,'#ffffff',3)}g.restore()}
  const c=cong(Array.from({length:14},(_,i)=>[-120+i*170,884+(1-d)*10*sin((i*170+dx-dx%1)*.006)]));if(m>0)soiMui(c,{col:p.mui,w:17,p:m,sp:V,dam:1});
  const A=s.on('Đồng đội',.8,.3),ax=lerp(1620,2350,smooth((s.t-s.at('Đồng đội')-1.6)/2));if(A>0){kien(lerp(2300,ax,A),866,1.35,{k:p.k,di:(dx+(A<1?0:max(0,ax-1620)))/1.35,cuoi:.6});}
  const nb=r>0?1:.0;kien(720,880,S,{k:p.k,sau:1,di:dx/S,ngui:lerp(s.on('cặp râu',.4),1,m),sang:.25+.75*m,look:[.5,.7],cuoi:.8,gat:.06*m,rauX:m<.5&&s.hit('cặp râu')>0&&s.hit('cặp râu')<1.4?[62,-92,150,-120+26*sin(s.t*15)]:undefined,rauN:m<.5&&s.hit('cặp râu')>0&&s.hit('cặp râu')<1.4?[36,-104,120,-150+26*sin(s.t*15+2)]:undefined});
  if(m>.6)for(let i=0;i<2;i++){const u=frac(s.t*1.43+i*.5)*.7;goGo(720+(i?170+140:170+96)*S*.98-u*V,882,u,p.mui)}
  // biển báo bằng lá khi thành đường
  if(d>0){const x=2100-(s.hit('vạch kẻ đường')+.35)*V*1.1;g.save();g.translate(x,838);g.scale(1,outBack(d));line(0,0,0,-220,'#fff0d6',14);poly([[0,-370],[86,-222],[-86,-222]],'#ffd84d');poly([[0,-342],[62,-236],[-62,-236]],'#f2245f');poly([[0,-318],[44,-246],[-44,-246]],'#fff4dc');conNgang(-2,-250,.17,0,p.k);g.restore()}
  done();tienCanh(p,{dx:0,trai:0,phai:0,tren:zr>.5?1:0});vignette(.25,p.toi)},
});
function mixK(a,b,k){const o={};for(const q in a)o[q]=mix(a[q],b[q]||a[q],k);return o}

// ==== src/11-rang-sang-b.js
KZ.film({
'long-to'(s){const p=RS,o=s.on('phần ruột',1,.3,inOut),l=s.on('ấu trùng',.6,.3),q=s.on('kiến chúa',.9,.35,inOut),K={...p.k,dau:'#a83a55',nguc:'#8a2850',bung:'#4a1040',tat:'#d99a8a',chan:'#6a1e50',nga:'#d9a89a'};bg('#3a0c36','#6e1a48','#a82c4a');
  const lk=l*(1-q);camera(lerp(lerp(960,520,lk),1300,q),lerp(lerp(560,740,lk),700,q),lerp(lerp(1.05,1.75,lk),1.5,q));glow(960,560,820,'#ff9a4a',.55+.1*sin(s.t*2));luoiKien({cach:210,s:.84,k:K,song:7,mo:.55,hien:(x,y)=>y<640?1:0,seed:12});
  // sàn tổ bằng thân kiến
  for(let i=0;i<34;i++)conTren(-60+i*62,890+26*sin(i*1.3),(i%2?0:PI)+.2*sin(i+s.t),.86,0,p.k);g.save();fade(.45);box(-200,860,W+400,400,vgrad(860,1080,alpha('#4a1040',0),'#2a0630'));g.restore();glow(960,820,560,'#ffc46a',.5);
  kienChua(1240,880,lerp(1.5,1.62,q),{k:p.k,phong:.86,look:q>0?[-.6,.4]:[.4,.3],shut:q>.2?undefined:.9,gat:q>0?.12*sin(s.t*1.6):.1,cuoi:.5});
  // đống ấu trùng
  for(let i=0;i<30;i++){const j=i<4?0:i<11?1:i<20?2:3,m=[4,7,9,10][j],n0=[0,4,11,20][j],x=520+((i-n0)-(m-1)/2)*66+14*(rand(i)-.5),y=742+j*42,h=l*22*abs(sin(s.t*5+i*1.4))*(i%3===0);auTrung(x,y-h,.62+.2*rand(i+8),{rot:(rand(i+2)-.5)*.9,seed:i,cuoi:l>.5?1:.4})}
  // vú em đút ăn
  const f=.5+.5*sin(s.t*2.6);kien(190,884,1.05,{k:p.k,gat:.28+.22*f,look:[.5,.7],om:()=>{at(MIENG[0]-6,MIENG[1]+4,0,1);blob(0,0,17,'#ffb03a',{amp:.1});done()},omTruoc:1,rauN:[36,-104,130,-96],rauX:[62,-92,160,-70]});kien(850,888,.95,{k:p.k,dir:-1,gat:.2+.2*(1-f),look:[.5,.7],om:()=>{at(MIENG[0]-6,MIENG[1]+4,0,1);blob(0,0,17,'#7bd06a',{amp:.1});done()},omTruoc:1,rauN:[36,-104,130,-96],rauX:[62,-92,160,-70]});
  motes(30,{c:['#ffd98a','#ff9a5a'],a:.7,r:6,dy:-.03});
  done();
  // hai cánh rèm kiến
  if(o<1){for(const d of[-1,1]){g.save();g.beginPath();const e=960+d*o*1150;d<0?g.rect(-10,-10,e+10,H+20):g.rect(e,-10,W-e+10,H+20);g.clip();g.translate(d*o*760,0);bg('#2a0c34','#4a1546','#7a2350');luoiKien({cach:150,k:{...K,dau:'#7a2a50',tat:'#a8607a'},seed:5});luoiKien({cach:230,k:{...p.k,chan:'#a03a68'},s:.86,song:9+20*bump(o,0,.3,.7,1)});g.restore()}}
  vignette(.35,'#2a0630')},
'tan-nha'(s){const a=s.on('Trời hửng',1,.2),b=s.on('buông chân',1,.3),c=s.on('lớp kế trong',1,.3),f=s.on('chảy xuống đất',1.4,.5),q=s.hit('buông chân'),k=inOut(s.t/s.d);camera(lerp(900,960,k),lerp(500,620,k),lerp(1.16,1,k));rung(RS,{y:900,nang:.4+.8*a});
  const fl=canhNgang(-200,W+200,96,170,RS.gan,{reu:RS.reu,seed:4});g.save();g.translate(330,96);nam(.9,RS.la2);g.restore();
  if(a>0){g.save();fade(a*.34);for(let i=0;i<5;i++){const x=2100-i*190;poly([[x,-80],[x+110,-80],[x-900,1000],[x-1160,1000]],vgrad(-80,1000,'#fff3b0',alpha('#ffd08a',0)))}g.restore()}
  // loang trên mặt đất
  const lo=clamp(b*.35+c*.25+f*.6);softShadow(960,910,420+500*lo,36,.45);
  toSong(960,268,1.22,{k:RS.k,tan:clamp(b*.18+c*.22+f*.5),rung:b*.8});
  // sợi kiến tuột: mỗi sợi 6 con, đu rồi rơi
  for(let i=0;i<14;i++){const lop=i<7?b:c,t0=s.at(i<7?'buông chân':'lớp kế trong')-.25+(i%7)*.13,u=s.t-t0;if(u<0)continue;const d=i%2?1:-1,x0=960+d*(120+30*(i%7)),L=min(1,u/.5),sw=.5*d*exp(-u*.9)*sin(u*4),fall=max(0,u-1.0-.1*(i%3));for(let j=0;j<7;j++){const y=420+34*(i%5)+j*52*L,x=x0+sin(sw)*j*50+fall*d*(30+j*10),yy=min(900+10*rand(i+j),y+fall*fall*760);const land=yy>=898;if(land&&fall>1.3)continue;conTren(x+(land?d*fall*180:0),yy,land?(d>0?0:PI):PI/2+sw,.62,u*200+j*17,RS.k)}}
  // thác kiến ở giữa
  const n=floor(170*max(b*.35,f));for(let i=0;i<n;i++){const u=frac(rand(i)+s.t*(.34+.16*rand(i+5))),d=rand(i+3)<.5?-1:1,w=rand(i+8);let x,y,r;if(u<.5){const v=u/.5;x=960+d*(170*w*(1-.35*v))+10*sin(i+s.t*3);y=lerp(560,905,v*v*.5+v*.5);r=PI/2+.3*sin(i)}else{const v=(u-.5)/.5;x=960+d*(110*w+v*lerp(300,1150,f)*(.5+.6*w));y=905+(rand(i+13)-.3)*70*v;r=d>0?0:PI}conTren(x,y,r,.46+.16*w,s.t*260+i*9,RS.k)}
  hang(960,{n:floor(16*lo),s:.62,v:210,seed:4,k:RS.k,t:s.t});hang(1010,{n:floor(12*lo),s:.8,v:230,dir:-1,seed:9,k:RS.k,t:s.t});
  done();tienCanh(RS,{tren:0});vignette(.3-.12*a,RS.toi)},
'dong-ho'(s){const p=RS,q=s.hit('chưa rõ'),r=s.on('Có thể',.9,.1,inOut),h=s.hit('sáu giờ');
  camera(lerp(960,2500,r),lerp(540,560,r),1);
  phongCan(p,{key:'dh',dx:s.t*14});datRung(p,{dx:300,y:840});for(let i=0;i<3;i++)hang(868+i*62,{n:9+i*2,s:.5+.17*i,v:190+i*30,k:p.k,seed:i*7+2,span:W+1700,mang:()=>0,loai:j=>j%7===3?'linh':'',t:s.t});
  const sh=h>.1&&h<2.6?1:0,tr=bump(s.hit('Ai bấm'),0,.3,2.2,2.6);canhNgang(560,1360,700,96,p.gan,{reu:p.reu,seed:3});
  dongHo(960,560,1.9,{reo:0,h:6,m:0,rot:.1*sin(s.t*2)+(tr?.35*sin(s.t*16)*tr:0)});const dx=960-300,dy=430;dom(dx,dy,1.5,{look:tr?[.8,.4]:[.9,.1],smile:tr?-.4:.6,mood:tr?1:0,open:tr?.3:.1,rh:[126,60+10*sin(s.t*16)*tr],glow:.6});
  if(h>.0&&h<.7){ring(960,560,150+260*h,alpha('#fff0c0',1-h/.7),14)}
  if(q>-.7){const u=outBack((q+.7)/.5);g.save();fade(1-r*2);g.translate(1300,330);g.rotate(.12*sin(s.t*3));g.scale(u||.01,u||.01);path('M-46-30C-46-96 56-100 56-34C56 8 6 8 6 52','#ffd84d',30);dot(6,100,19,'#ffd84d');g.restore()}
  // bên phải: Sáu, bụng trong suốt có bánh răng
  box(1930,-300,1600,1700,'#a8325a');for(let i=0;i<9;i++)blob(2100+i*150,200+700*rand(i),230,i%2?'#c9446a':'#8d2f6e',{seed:i});glow(2350,560,620,'#ffd08a',.7);g.save();g.beginPath();g.rect(1930,-300,1600,1700);g.clip();for(let i=0;i<9;i++)la2(1950+i*160,1130,-1.2-.4*sin(i),360,RS.gan);canhNgang(1880,3600,900,260,p.gan,{reu:p.reu,seed:5});
  kien(2650,902,3,{k:p.k,sau:1,shut:s.hit('nằm sẵn')<.3?.95:undefined,look:[-.5,.4],cuoi:.6});
  at(2650-112*3-20,902-92*3,.12,3);g.save();clip(()=>g.ellipse(-12,0,48,38,0,0,TAU),()=>{oval(-12,0,60,50,'#3a0c36');const w=s.t*1.6;banhRang(-24,4,19,10,w,'#ffc93d');banhRang(9,-6,13,7,-w*1.45+.2,'#f2557c');banhRang(0,20,9,6,w*2+.3,'#7fe0c8')});ring(-12,0,4,'#fff',0.01);g.beginPath();g.ellipse(-12,0,48,38,0,0,TAU);pen(alpha('#ffe0ae',.9),3.4);g.restore();done();
  const tk=floor(s.t*2);for(let i=0;i<2;i++){const u=frac(s.t+i*.5);g.save();fade(1-u);ring(2300,620,190+160*u,'#ffe45e',7);g.restore()}
  g.restore();done();vignette(.25,p.toi)},
'rai-mui'(s){const p=RS,c=RM,a=clamp((s.t+.2)/1.7),b=s.on('Con sau',.1,.2)>0?clamp((s.hit('Con sau')+.2)/2.1):0,d=clamp((s.hit('rải thêm')+.7)/1.7),L=[.34*outSine(a),.34+.3*outSine(b),.64+.32*outSine(d)],end=d>0?L[2]:b>.02?max(L[0],lerp(0,L[1],b)):L[0],P=diem(c,clamp(end,.12,.86)*c.dai);
  const cx=lerp(700,P[0],.55),cy=lerp(560,P[1],.45);camera(cx,cy,1.06);thamLa(p,'a',{dx:0});soiMui(c,{col:p.mui,w:17,p:.34*outSine(a),dam:.75});if(b>0){soiMui(c,{col:p.mui,w:21,p:max(.02,min(L[1],L[1]*b*1.02)),dam:.9})}if(d>0)soiMui(c,{col:p.mui,w:25,p:L[2]*max(d,.02)>L[1]?L[2]:L[1],dam:1});
  const ant=(u,sc,o)=>{const q=diem(c,u*c.dai);kienTren(q[0],q[1],q[2]+.1*sin(s.t*5),sc,{k:p.k,di:u*c.dai/sc,...o});if(o.rai)for(let i=0;i<5;i++){const v=frac(s.t*2+i/5);g.save();fade(1-v);dot(q[0]-cos(q[2])*(100*sc)-30*v,q[1]-sin(q[2])*100*sc+40*(rand(i)-.5),13*(1-v)+4,p.mui);g.restore()}};
  // con 1 quay lui khi hết đoạn; con 2 vượt; con 3 = Sáu nối tiếp
  const u1=a<1?L[0]:.34;if(a<1)ant(u1,1.25,{rai:1});else{const q=diem(c,clamp(u1)*c.dai);kienTren(q[0]+20,q[1]+96,q[2]+.5,1.25,{k:p.k,look:[.6,-.5]})}
  if(b>0&&d<=0)ant(L[1]*b,1.3,{rai:1});if(d>0){const q=diem(c,.64*c.dai);kienTren(q[0]+10,q[1]+100,q[2]-.4,1.3,{k:p.k,look:[.6,-.5]});ant(lerp(.3,L[2],outSine(d)),1.45,{rai:1,sau:1})}
  done();la2(60,1100,-.8,560,p.gan);la2(1900,1080,-2.3,560,p.gan);la2(1930,-40,2.5,460,mix(p.gan,p.toi,.5));vignette(.35,p.toi)},
'mui-dam'(s){const p=SG,a=s.on('vệt mùi càng đậm',.8,.3),b=s.on('nhiều chân kéo tới',.9,.4),d=s.on('cao tốc',1,.5),k=inOut(s.t/(s.d*.85));camera(lerp(760,960,k),lerp(640,540,k),lerp(1.9,1,k));doiGio(RS,SG,smooth(s.t/2.5),q=>thamLa(q,'b'));
  const w=18+16*a+22*b+30*d,c=CT;luongDat(c,p,90+90*a+110*b+110*d,.95);soiMui(c,{col:p.mui,w,dam:1,sp:120});
  const n=floor(6+16*a+44*b+90*d);dan(c,{n,s:lerp(.92,.6,max(b,d)),v:190,k:p.k,rong:14+22*a+44*b+50*d,mang:i=>i%6===2?1+i%4:0,loai:i=>i%17===5?'linh':''});if(s.t<4)dan(c,{n:1,s:.95,v:190,k:p.k,seed:33});
  if(d>0)dan(c,{n:26,s:.6,v:170,dir:-1,k:p.k,rong:18,lan:0,mang:i=>1+i%4,p:1,seed:8});
  done();la2(-20,1120,-.7,620,p.gan);la2(1950,1100,-2.35,560,mix(p.gan,p.toi,.4));la2(-30,-30,.7,430,mix(p.gan,p.toi,.4));vignette(.3,p.toi)},
'ba-lan'(s){const p=SG,z=s.on('chạy giữa',.5,.3),o=s.on('hai bên',.6,.3),h=s.hit('dạt sang'),m=s.on('Không vạch sơn',.6,.2),n=s.on('không cảnh sát',.7,.2);camera(960,540,1.04);thamLa(p,'c',{dx:s.t*10});const c=cong([[-160,470],[400,500],[960,560],[1500,560],[2100,520]]);luongDat(c,p,560,1);
  soiMui(c,{col:p.mui,w:30,dam:.8,sp:-150});
  const lane=(l,a)=>{if(a<=0)return;g.save();fade(.28*a);const q=cong(c.filter((_,i)=>i%12===0||i===c.length-1).map(z=>[z[0],z[1]+l]));net(q,0,q.dai);pen(l?'#fff1c0':'#ff8a5a',130);g.restore()};lane(0,bump(s.hit('chạy giữa'),-.2,.2,1.4,1.9));const e=bump(s.hit('hai bên'),-.3,.1,1.2,1.8);lane(-182,e);lane(182,e);
  dan(c,{n:15,s:1.02,v:210,dir:-1,k:p.k,rong:12,mang:i=>1+i%4,seed:3});for(const l of[-182,182])dan(c,{n:13,s:.94,v:230,k:p.k,rong:18,lan:l+(l<0?-1:1)*0,seed:l+200,loai:i=>i%7===2?'linh':''});
  // hai con đụng đầu: con đi ra né
  const u=clamp((h+1.2)/2.4);if(u>0&&u<1){const xa=lerp(330,1330,u),av=smooth((u-.32)/.2)*182,q=diem(c,xa+160);kienTren(q[0],q[1]+av,q[2]+.7*bump(u,.3,.42,.5,.6),1.55,{k:p.k,di:xa/1.55,look:[.6,.4]});const xb=lerp(1500,560,u),r=diem(c,xb+160);kienTren(r[0],r[1],r[2]+PI,1.6,{k:p.k,sau:1,di:u*940/1.6,om:()=>hangTren(2)});if(u>.36&&u<.5)burst((q[0]+r[0])/2,q[1],(u-.36)*3,{n:10,r:120,size:9,dur:.5,c:['#fff','#ffe45e']})}
  // Đom đội mũ cảnh sát, thổi còi, rồi cất còi
  if(n>0){const x=1500,y=lerp(-260,235,outBack(n));const w=s.hit('không cảnh sát');dom(x,y,1.05,{look:[-.7,.6],smile:w>1?-.1:.5,open:w<1?.6:0,lh:w<1.1?[-120,-20+20*sin(s.t*12)]:[-80,60],rh:w<1.1?[116,-40]:[80,60],hat(){path('M-62-108C-50-160 50-160 62-108C40-120-40-120-62-108Z','#2b57c4');box(-66,-116,132,16,'#143a86',8);spark(0,-132,14,'#ffd84d')}})}
  done();la2(-30,1120,-.75,520,p.gan);la2(1960,1110,-2.3,520,mix(p.gan,p.toi,.4));vignette(.3,p.toi)},
'ai-lenh'(s){const p=SG,q=s.on('Kiến chúa à',.7,.3),x=s.on('Không, bà',.5,.2),m=s.on('dẫn đường',1.4,.4,inOut),z=s.on('vệt mùi',.9,.3,inOut);camera(960,lerp(520,560,z),lerp(1.05,1,z));rung(p,{y:860,dx:500,sx:960,sy:200});
  g.save();fade(.35*(1-m*.7));poly([[820,-60],[1100,-60],[1330,860],[590,860]],vgrad(-60,860,'#fffbd0',alpha('#fffbd0',.15)));g.restore();
  // bục tướng: cây nấm lớn trống trơn
  const top=430;path('M470 900C600 860 700 720 770 430L1150 430C1220 720 1320 860 1450 900Z',mix(p.gan,'#7a4a2a',.5));path('M1010 430L1150 430C1220 720 1320 860 1450 900L1130 900C1080 760 1040 600 1010 430Z',mix(p.gan,'#4a2a2a',.55));path('M470 900C600 860 700 720 770 430L806 430C750 730 660 850 560 900Z',mix(p.sang,'#7a4a2a',.45));for(let i=0;i<8;i++)box(800+i*40+20*rand(i),520+320*rand(i+3),12,50+60*rand(i+8),mix(p.gan,'#3a2020',.5),6);oval(960,432,196,40,'#e8b878');for(let i=1;i<5;i++){g.beginPath();g.ellipse(960,432,196-i*38,40-i*7.6,0,0,TAU);pen('#b87a4a',5)}for(const q of[[560,890],[1380,892]])oval(q[0],q[1],110,18,p.reu);
  if(m<.6){g.save();fade(1-m*1.6);const b=6*sin(s.t*2);// mũ tướng lơ lửng không có đầu
   at(960,top-92+b,.06*sin(s.t*1.4),1.35*outBack(s.t/.6+.01));path('M-104 20C-96-66 96-66 104 20C60 0-60 0-104 20Z','#8e2a4a');path('M20-44C70-40 98-12 104 20C76 10 50 6 24 5Z','#6a1838');path('M-118 26C-60-4 60-4 118 26C60 50-60 50-118 26Z','#5a1238');path('M-96 14C-50-2 50-2 96 14L94 24C50 8-50 8-94 24Z','#ffc93d');spark(0,-18,26,'#ffd84d');done();g.restore()}
  if(q>0&&m<1){const c=1-m,sh=x>0?.22*sin(s.hit('Không, bà')*13)*exp(-max(0,s.hit('Không, bà'))*1.1):0;g.save();g.translate(0,(1-outBack(q))*500);dot(1480,520,300*1,alpha('#fff4d6',.95*c));g.save();fade(c);dot(1290,770,36,'#fff4d6');dot(1220,830,20,'#fff4d6');kienChua(1560,650,.98,{k:p.k,phong:.92,gat:sh,look:x>0?[-.2,.1]:[.4,.2],cuoi:x>0?-.2:.4});if(x>0)for(let i=0;i<5;i++){const u=outBack((s.hit('phụ trách')-i*.16)/.4);if(u>0){oval(1330+i*36,674-3*(i%2),17*u,22*u,'#e8b78a');oval(1328+i*36,671-3*(i%2),14*u,19*u,'#ffffff')}}g.restore();g.restore()}
  const c=cong([[-120,900],[260,880],[560,872],[690,730],[766,470],[830,424],[960,420],[1090,424],[1156,470],[1232,730],[1370,872],[1700,890],[2100,900]]);if(m>0){soiMui(c,{col:p.mui,w:24+10*z,p:m});dan(c,{n:34,s:.62,v:190,k:p.k,rong:10,p:m,lan:-22,mang:()=>0,loai:i=>i%9===4?'linh':''})}
  hang(930,{n:7,s:.72,v:160,k:p.k,seed:4,p:1});done();tienCanh(p,{tren:0});vignette(.25,p.toi)},
});
const RM=cong([[-140,760],[180,700],[460,560],[760,620],[1040,760],[1360,640],[1620,420],[2080,360]]),CT=cong([[-200,900],[260,800],[620,660],[980,560],[1340,520],[1700,380],[2150,180]]);
const outSine=x=>sin(clamp(x)*PI/2);
function la2(x,y,r,L,c){g.save();g.translate(x,y);g.rotate(r+.03*sin(T*1.1+x*.01));la(L,c,{b:dark(c,.28),rong:.28});g.restore()}
function banhRang(x,y,r,n,a,c){g.save();g.translate(x,y);g.rotate(a);for(let i=0;i<n;i++){g.save();g.rotate(i/n*TAU);box(-r*.16,-r*1.28,r*.32,r*.5,c,r*.06);g.restore()}dot(0,0,r,c);dot(0,0,r*.62,dark(c,.22));dot(0,0,r*.26,'#3a0c36');g.restore()}

// ==== src/20-xuat-quan.js
// ===== CHƯƠNG XUẤT QUÂN (15–22)
// hai ánh sáng khác cho chương xuất quân: nắng hổ phách cận cảnh, nắng chanh lúc rượt đuổi
const VK={...GIO.sang,dat:'#a8622f',dat2:'#d9943f',gan:'#7a4524',giua:'#b06a34',sang:'#fff0a0',toi:'#3a1c10',reu:'#d9b83f',la:'#c2424f',la2:'#8a9a3a',la3:'#8a3a2f'};
const VR={...GIO.sang,sky:['#fffbd0','#ffe07a','#b8d04a'],xa:'#e8d870',xa2:'#b0c24a',giua:'#6f9a3a',gan:'#2f5f2f',dat:'#5a7a2a',dat2:'#a8c040',sang:'#fff6a0',toi:'#1a3a1a',reu:'#c8dc4a',la:'#ff8a3a',la2:'#e85a4a',la3:'#a8783a'};
KZ.enter({'dut-an':{type:'push',dir:'left',len:.55},'tham-quan':{type:'iris',x:960,y:540,len:.7},'bat-gian':{type:'zoom',x:960,y:700,len:.6},'cho-hang':{type:'wipe',dir:'left',len:.6},'vua-khit':{type:'zoom',x:960,y:760,len:.6}});
function moXuong(x,y,rot,mo,s=1){at(x,y,rot,s);path('M-150-900C-190-500-150-300-96-190L120-200C190-320 200-520 160-900Z','#2a1a3a');path('M30-900C70-560 90-340 60-196L120-200C190-320 200-520 160-900Z','#170c26');for(let r=0;r<5;r++)for(let i=0;i<4;i++)path(`M${-120+i*62+(r%2)*30} ${-640+r*84}q30 44 62 0q-6 56-31 62q-26-8-31-62Z`,r%2?'#c4592f':'#8f3a2a');
  at(-10,-190,-.16*mo,1);path('M-90 0C-96 130-60 330-10 430C10 330 4 110 4 0Z','#6a74a8');path('M-60 0C-66 120-44 260-20 340C-10 230-14 100-20 0Z','#a4aede');done();at(20,-190,.22*mo,1);path('M-14 0C-14 130-6 300 6 390C60 300 96 130 96-8Z','#3f4674');path('M50-4C52 100 40 220 20 330C70 260 100 120 96-8Z','#2b3058');done();eye(-70,-330,52,{look:[.1,.8],iris:'#170c26'});g.beginPath();g.ellipse(-70,-330,92,74,0,0,TAU);pen('#35b8f0',34);done()}
KZ.film({
'kien-linh'(s){const p=SG,h=s.on('Đầu to',.6,.3),j=s.hit('móc câu'),b=s.on('chim và thú',.45,.25,outCubic),bh=s.hit('chim và thú'),e=s.hit('to hơn chúng');const zz=h*(1-b);camera(lerp(960,1180,zz),lerp(540,470,zz),lerp(1,1.42,zz)+0);rung(p,{y:880,dx:700+s.t*26,xa:1});
  hang(890,{n:9,s:.62,v:190,k:p.k,seed:6,mang:i=>i%3===0?1+i%4:0});const x=lerp(180,760,outCubic(s.t/2.4)),cl=j>-.1?abs(sin((j+.1)*6.5))*exp(-max(0,j-1)*2):0;const dan2=e>0&&e<1.5?1:0;
  const px=1400,py=lerp(-260,420,b)-(e>.15?outCubic((e-.15)/.4)*560:0),bite=e>-.15&&e<.25;if(b>0)moXuong(px,py,.16,.8*(1-smooth((e+.2)*4)),1);
  kien(x,930,2.75,{k:p.k,loai:'linh',di:min(s.t,2.4)*0+x/2.75,ham:.15+.9*cl+(b>0&&e<0?1.05*b:0),mayN:.5,look:b>0?[.6,-.8]:[.5,0],lid:b>0?0:.2,gat:b>0?-.34*b:-.05*cl,nang:b>0?.1*b:0,lun:0,rauN:b>0?[30,-96,40,-190]:undefined,rauX:b>0?[60,-90,90,-196]:undefined});
  if(e>.05){burst(px-40,430,e-.05,{n:16,r:300,c:['#ffffff','#ffe45e'],size:16,dur:.6});for(let i=0;i<5;i++){const u=(e-.1)/1.6;if(u>0&&u<1){at(px-60+i*46+60*sin(u*6+i),300+i*20+520*u,sin(u*7+i)*.9,1);path('M0-46C24-20 20 26 0 50C-20 26-24-20 0-46Z',i%2?'#c4592f':'#8f3a2a');line(0,-40,0,62,'#ffd9b0',3);done()}}}
  done();tienCanh(p,{trai:0,tren:b>0?0:1});vignette(.3,p.toi)},
'dut-an'(s){const p=SG,a=s.hit('không tự ăn'),m=s.on('há miệng',.5,.2),d=s.on('đút cho',.6,.35),dh=s.hit('đút cho'),z=s.on('chị lính',.8,.3,inOut);camera(lerp(960,1010,z),lerp(560,590,z),lerp(1.02,1.24,z));phongCan({...p,sky:['#fff6b0','#ffd27a','#e89a5a'],xa:'#ffe0a0',xa2:'#f0b06a',giua:'#c9803f',gan:'#7a4a2f'},{key:'da',dx:s.t*10});datRung(VK,{dx:1100,y:870});
  // hai lần gắp hụt
  const t1=s.t-.35,g1=bump(t1,.2,.55,.75,1.05),g2=bump(t1,1.5,1.85,2.05,2.35),gg=(g1+g2),hut=clamp((t1-.6)/.4)*(1-clamp((t1-1.2)/.3)),nay=max(0,sin(clamp((t1-.62)/.6)*PI))+max(0,sin(clamp((t1-1.92)/.7)*PI));const L=[560,930];
  const mx=1140+70*clamp((t1-.62)/.6)+60*clamp((t1-1.92)/.7),my=890-nay*130;
  // ụ sỏi cho đứa nhỏ đứng
  g.save();g.translate(1330,934);soi(150,mix(p.dat2,p.sang,.35),3);g.translate(-120,4);soi(70,mix(p.dat2,p.sang,.15),6);g.restore();
  if(m<=0||d<.0||true){if(dh<.05)monAn(lerp(mx,1236,m),lerp(my,712,m),1.25,t1*2*(nay>0?1:0))}
  kien(L[0],L[1],2.5,{k:p.k,loai:'linh',gat:.42*gg-.02-.1*m,nang:-.05*gg,ham:gg>.3?.9*abs(sin(s.t*14)):m>0?.95:.3,mayN:a>0&&d<.3?-.3:.3,lid:d>.5?.0:.22,shut:dh>.25&&dh<1.6?1:undefined,look:m>0?[.7,-.1]:[.6,.7],cuoi:d>.4?1:a>0?-.8:-.2,rauN:d>.4?[36,-104,70,-190]:undefined});
  const sx=lerp(2100,1384,outCubic(s.on('Đến bữa',1.1,.1)));kien(sx,800-0*m,1.12,{k:p.k,loai:'nho',dir:-1,di:-(sx)/1.12*-1,nang:.22*m,gat:-.1*m,look:[.6,-.3],cuoi:1,om:()=>{},rauN:[36,-104,90,-170],rauX:[62,-92,130,-160]});
  if(dh>.05){const u=clamp(dh/.35);monAn(lerp(1236,960,u),lerp(712,736,u),1.25*(1-.75*u),0)}
  if(dh>.4)for(let i=0;i<4;i++){const u=frac((dh-.4)*.55+i*.27);g.save();fade(sin(u*PI));at(860+60*i+22*sin(u*5+i),560-190*u,.2*sin(u*6+i),.7+.3*(i%2));path('M0 34C-60-10-40-50-14-42C-4-38 0-28 0-22C0-28 4-38 14-42C40-50 60-10 0 34Z',i%2?'#f2557c':'#ff8a6a');done();g.restore()}
  if(a>.1&&m<.5&&a<1.8){const u=clamp((a-.1)/.3);g.save();fade(u*(1-m*2));path('M1010 540C990 580 994 606 1012 606C1030 606 1032 580 1010 540Z','#7fdcff');g.restore()}
  done();tienCanh(VK,{trai:0,tren:0});vignette(.24,VK.toi)},
'tham-quan'(s){const p=SG,f=outCubic(s.on('xòe ra',2.4,.4)),w=s.on('hai mươi mét',.7,.3),n=s.on('hai trăm nghìn',.7,.2),l=s.hit('lật tung'),k=inOut(s.t/(s.d*.7));camera(lerp(620,960,k),540,lerp(1.5,1,k));thamLa(p,'d',{s:1.02});
  const c=cong([[-300,560],[60,548],[360,540]]);luongDat(c,p,130,1);soiMui(c,{col:p.mui,w:30});dan(c,{n:16,s:.62,v:230,k:p.k,rong:34});
  // quạt mùi
  const Q=(a,r)=>[330+cos(a)*r,540+sin(a)*r*.86];g.save();fade(.5*f);g.beginPath();g.moveTo(330,540);for(let i=0;i<=30;i++){const a=lerp(-1.12,1.12,i/30),r=(1010+70*sin(i*1.7)+50*sin(i*.9+s.t*2))*f;g.lineTo(...Q(a,r))}g.closePath();fill(rgrad(330,540,0,1150,alpha(p.mui,.75),alpha(p.reu,.5),alpha(p.reu,.15)));g.restore();
  for(let i=0;i<13;i++){const a=lerp(-1.02,1.02,i/12),R=990*f;if(R>60){const q=cong([Q(0,20),Q(a*.7,R*.4),Q(a,R)],8);soiMui(q,{col:p.mui,w:9,dam:.55,hat:0})}}
  // lá khô bị lật
  for(let i=0;i<17;i++){const a=(rand(i+2)-.5)*2.1,r=(330+650*rand(i+9)),q=Q(a,r),near=f*1010>r-60?1:0,u=clamp((s.t-(s.at('xòe ra')+.2+r/700)-0)/.8),u2=l>0?frac(l*.7+rand(i)):0,fl=near?(l>0?abs(cos(u2*PI)):1-.9*sin(u*PI)):1,h=l>0?sin(u2*PI)*70:sin(u*PI)*50;g.save();g.translate(q[0]+10+h*.3,q[1]+16+h*.3);g.rotate(rand(i)*TAU);g.scale(1,fl);fade(.25);la(150+90*rand(i+4),'#07363f',{b:'#07363f',gan:'#0000'});g.restore();g.save();g.translate(q[0],q[1]-h);g.rotate(rand(i)*TAU);g.scale(1,fl||.05);la(150+90*rand(i+4),[p.la,p.la2,p.la3][i%3]);g.restore()}
  // thảm kiến: càng ra rìa càng dày
  const N=floor(430*f);for(let i=0;i<N;i++){const a=(rand(i+1)-.5)*2.2,k2=pow(rand(i+7),.55),r=k2*1000*f+16*sin(s.t*3+i),q=Q(a,r),ph=s.t*200;conTren(q[0]+8*sin(s.t*2.3+i),q[1]+8*cos(s.t*1.9+i*2),atan2(sin(a)*.86,cos(a))+.7*sin(i*3+s.t*1.4),.42+.12*rand(i+5),ph+i*21,p.k,{loai:i%37===4?'linh':''})}
  done();if(w>0){const x=1790;g.save();fade(w);line(x,540-470*w,x,540+470*w,'#ffffff',8);line(x-24,540-470*w,x+24,540-470*w,'#ffffff',8);line(x-24,540+470*w,x+24,540+470*w,'#ffffff',8);g.restore();tag(1640,300,'20 mét',{p:w,size:60,b:'#f2245f'})}tag(400,170,'200.000 con',{p:n,size:64,b:'#0f5a5f'});vignette(.22,p.toi)},
'chay-loan'(s){const p=SG,V=620,dx=s.t*V,a=s.on('Gián',1.0,.35),b=s.on('Nhện',1.0,.35),c=s.on('Bọ cạp',1.0,.35),w=s.on('Đạo quân này',2.4,.2),d=s.hit('đụng trúng'),sh=shake(4+6*w);camera(960+sh[0],540+sh[1],1.02);rung(VR,{y:850,dx:300+dx});speedLines({n:16,a:.16,c:p.nang,sp:1.3});
  const X=(u,v)=>lerp(-560,v,outCubic(u))+30*sin(s.t*3+v);
  const xg=X(a,1500)+w*230,xn=X(b,980)+w*190,xb=X(c,440)+w*(d>0?90-60*d:190);
  if(a>0)gian(xg,900,1.36,{di:dx*1.1/1.36,look:[-.8,-.1]});if(b>0)nhen(xn,880+(-34*abs(sin(s.t*9))),1.55,{di:dx/1.55});if(c>0)boCap(xb,930,1.4,{di:dx/1.4});
  // sóng kiến phía sau: tường kiến chồng lớp
  if(w>0||s.t>1){const E=lerp(-760,lerp(-40,330,clamp((d+.4)/1.2)),w);for(let r=5;r>=0;r--)for(let i=0;i<9;i++){const x=E-i*96+(5-r)*62+40*sin(s.t*7+r*2+i),y=905-r*78+18*sin(s.t*9+i*1.3+r)+(r>2?r*r*3:0);if(x<-260)continue;conNgang(x,y,.86,dx/.86+i*33+r*50,p.k,{rot:r>1?-.12*r+.2*sin(i+r):0,loai:(i+r*3)%11===2?'linh':''})}
   for(let i=0;i<6;i++){const u=frac(s.t*1.6+i/6);g.save();fade((1-u)*.5*w);dot(E+240-u*220,900-60*u+20*sin(i*4),30+60*u,p.sang);g.restore()}}
  // vật chạy hất lá
  for(let i=0;i<9;i++){const u=frac(rand(i)+s.t*.9),x=2100-u*2500;at(x,880-260*sin(u*PI)*(.4+rand(i+3)),u*9+i,1);la(70+60*rand(i+6),[p.la,p.la2,p.la3][i%3]);done()}
  done();tienCanh(p,{trai:0,phai:0,tren:1});vignette(.25,p.toi)},
'bat-gian'(s){const p=SG,h=s.hit('chạm vào'),c=s.on('cắn chặt',.35,.25),r=s.on('cả chục đồng đội',.9,.5),e=s.on('đã ập tới',.7,.2),stop=smooth(e),V=360,tE=s.at('đã ập tới')-.2,dx=V*(s.t<tE?s.t:tE+.35*(1-exp(-(s.t-tE)/.35)));const z=s.on('Sáu cắn',.5,.2,inOut);
  camera(lerp(1010,lerp(860,1000,r),z),lerp(560,lerp(690,600,r),z),lerp(1.05,lerp(1.5,1.08,r),z));rung(p,{y:880,dx:900+dx});
  const S=2.15,gx=1240,gy=900,di=dx/S;// bàn chân sau của gián, trong khung cảnh
  const b=buoc(di,0,92,34),F=[gx+(-130+b[0])*S,gy+b[1]*S];gian(gx,gy,S,{di,look:c>0?[-.9,.2]:[.4,-.1],so:c>0?1.3:.4});
  if(c<.01){const x=lerp(120,F[0]-330,clamp((h+1.6)/1.6));kien(min(x,F[0]-300),900,1.5,{k:p.k,sau:1,di:(x+dx)/1.5,ngui:h>-.9&&h<.4?.7:0,sang:h>0?1:.2,look:[.8,0],rauX:h>-.1?[62,-92,175,-70]:undefined,rauN:h>-.1?[36,-104,170,-40]:undefined});goGo(F[0]-20,F[1]-70,h,p.mui)}
  else{const kx=F[0]-24,ky=F[1]-64,ro=-.12+.13*sin(s.t*9)*(1-stop);at(kx,ky,ro);const T0=1.5;kien(-(70+100)*T0,112,T0,{k:p.k,sau:1,bong:0,bat:{0:[96,-6+6*sin(s.t*20)*(1-stop)],1:[-24,0],2:[-150,-4+8*sin(s.t*17)*(1-stop)],3:[120,-8],4:[0,-3],5:[-120,-6]},look:[.8,-.5],lid:.28,ham:.0,mayN:.35,cuoi:null,rauN:[36,-104,-40,-170+10*sin(s.t*20)],rauX:[62,-92,-10,-190+10*sin(s.t*18)]});done();
    if(stop<.9)for(let i=0;i<5;i++){const u=frac(s.t*2.4+i/5);g.save();fade((1-u)*.6);dot(F[0]-260-200*u,890-50*u,14+40*u,p.sang);g.restore()}}
  if(r>0){const B=[[-190,-118,-.3],[-70,-136,-.08],[60,-134,.05],[150,-120,.3],[-120,-60,.1],[10,-66,0],[-250,-60,-.7],[196,-30,.5]];B.forEach((q,i)=>{const u=outCubic((s.hit('cả chục đồng đội')+.5-i*.13)/.7);if(u<=0)return;const f=i%2?1:-1,x=lerp(f>0?2300:-300,gx+q[0]*S,u),y=lerp(860-500*rand(i),gy+q[1]*S+40,u)-sin(u*PI)*160;conNgang(x,y,.98,u<1?s.t*500:sin(s.t*3+i)*12,p.k,{dir:-f,rot:q[2]*u,loai:i===3?'linh':''})});hang(912,{n:9,s:.8,v:420,k:p.k,x0:-1500+min(1400,r*1500),span:1500,p:r})}
  done();if(e>0&&e<1)shock(960,700,s.hit('đã ập tới')+.1,{r:700,c:p.nang,dur:.7,w:30});tienCanh(p,{tren:1,trai:0,phai:0});vignette(.25,p.toi)},
'cho-hang'(s){const p=SG,a=s.on('ba nghìn',.7,.3),b=s.on('ba mươi nghìn',.8,.3),d=s.on('Shipper',.9,.3),V=210,cam=s.t*46;camera(960,540,1.03);rung(p,{y:930,dx:1500+cam});const f=x=>780+60*sin((x+cam)*.0021)-0;
  g.save();g.beginPath();for(let i=0;i<=40;i++)g.lineTo(-80+i*52,f(-80+i*52)+18);for(let i=40;i>=0;i--)g.lineTo(-80+i*52,f(-80+i*52)+112);g.closePath();fill(mix(p.gan,'#6b3a2a',.55));g.beginPath();for(let i=0;i<=40;i++)g.lineTo(-80+i*52,f(-80+i*52)+76);for(let i=40;i>=0;i--)g.lineTo(-80+i*52,f(-80+i*52)+112);g.closePath();fill(mix(p.gan,'#3a1c22',.55));g.beginPath();for(let i=0;i<=40;i++)g.lineTo(-80+i*52,f(-80+i*52)+24);pen(p.reu,18);g.restore();
  const sl=x=>atan((f(x+20)-f(x-20))/40);const n=b>0?15:10;for(let i=0;i<n;i++){const u=frac(i/n+s.t*V/2700),x=2300-u*2700,sc=[1.12,.86,1.3,.95][i%4]*(b>0?.94:1);conNgang(x,f(x)+20,sc,s.t*(V+0)/sc+i*41,p.k,{dir:-1,rot:sl(x),mang:1+(i*3)%4,loai:''})}
  const sx=1220-0*s.t;kien(sx,f(sx)+20,1.5,{k:p.k,sau:1,dir:-1,rot:sl(sx),di:(s.t*46+0)/1.5*1.0,om:()=>hangNgang(2),cuoi:null,look:[.5,.2]});
  if(b>0)for(let i=0;i<8;i++){const u=frac(i/8+s.t*.2),x=2300-u*2700;conNgang(x,1010+10*sin(i),.7,s.t*540/.7+i*30,p.k,{dir:-1,mang:1+i%4})}
  if(d>0){const x=lerp(2200,1650,outBack(d)),y=270;at(x+110,y+18,.08*sin(s.t*3),1);box(-62,-62,124,124,'#ff8a2a',10);box(20,-62,42,124,'#d9641a',10);box(-62,-16,124,16,'#fff0d0');done();dom(x,y,1.3,{dir:-1,look:[.4,.7],smile:-.1,open:.55+.35*sin(s.t*10),mood:1,shut:.35,lh:[-70,96],rh:[60,98],hat(){path('M-88-62C-92-140 92-140 88-62C60-82-60-82-88-62Z','#f2245f');path('M20-119C70-112 90-90 88-62C76-72 60-76 44-78Z','#b3143f');box(-90,-70,180,14,'#fff0d0',7)}});for(let i=0;i<3;i++){const u=frac(s.t*1.1+i/3);g.save();fade(1-u);path(`M${x-120-60*u} ${y-90-60*u+i*20}q-14 22 0 26q14-4 0-26Z`,'#7fdcff');g.restore()}}
  done();const N=b>0?lerp(3000,30000,outCubic(b)):lerp(0,3000,outCubic(a));if(a>0){bigNumber(600,170,vn(round(N/10)*10),'',{p:a,size:190});tag(600,310,b>0?'món một chuyến':'món mỗi giờ',{p:b>0?min(1,b*1.5):a,size:54,b:'#0f5a5f'})}tienCanh(p,{tren:0,trai:0});vignette(.22,p.toi)},
'o-ga'(s){const p=SG,o=s.hit('ổ gà'),tB=s.at('với Sáu')-.15,V=300,tS=s.at('ổ gà')+.05;
  if(s.t<tB){const mv=s.t<tS?s.t*V:tS*V+V*.3*(1-exp(-(s.t-tS)/.3)),HX=1090,Y=760,X=HX-210-(tS*V+V*.3)+mv,z=inCubic((s.t-tB+.55)/.55);camera(lerp(900,HX+130,z),lerp(560,Y+40,z),lerp(1.12,4.2,z));rung(p,{y:930,dx:2300});
   box(-300,820,2800,500,vgrad(820,1100,alpha(p.toi,0),alpha(p.toi,.8)));mepLa(-700,HX,Y,'#3aa655',{day:86,cong:46,gan:'#b9ec6a'});mepLa(2700,HX+250,Y,'#3aa655',{day:86,cong:40,gan:'#b9ec6a'});oval(HX+125,Y+36,120,26,'#0a3a3a');soiMui(cong([[-600,Y-10],[300,Y-14],[HX,Y+30]]),{col:p.mui,w:10});
   for(let i=0;i<3;i++)conNgang(X-330-i*230,Y-10,1.1,mv/1.1+i*31,p.k,{mang:[3,1,4][i]});const br=o>0?exp(-o*3)*sin(min(1,o*5)*PI/2):0;kien(X,Y+6,1.6,{k:p.k,sau:1,di:mv/1.6,rot:.05-.16*br,om:()=>hangNgang(2),cuoi:null,look:o>0?[.7,.8]:[.6,0],lid:0,rauN:o>.1?[36,-104,150,-60+16*sin(s.t*9)]:undefined,rauX:o>.1?[62,-92,186,-40+16*sin(s.t*8)]:undefined});
   if(o>0)for(let i=0;i<8;i++){const u=o-i*.12;if(u>0&&u<1)dot(HX+20+i%4*14+70*u,Y+20+640*u*u,12-i,mix(p.dat2,p.sang,.4))}for(let i=0;i<4;i++)if(o>0&&o<.6)dot(X-120-60*i-140*o,Y-14-40*o,(16+8*i)*(1-o/.6),p.sang);done();tienCanh(p,{trai:0,phai:0,tren:0});vignette(.25,p.toi);return}
  // nhìn từ đáy lỗ lên: miệng lỗ là mặt trăng xanh, Sáu ló đầu, sỏi rơi vào ống kính
  const t=s.t-tB,n=s.on('Thế là',.9,.1),d=s.on('nằm xuống',.7,.35),k=lerp(1.14,1,outCubic(t/1.6))+.05*sin(t*.5);camera(960,540,k,.02*sin(t*.7));nguocTan(p,{cx:1080,cy:470});const lo=blobPts(1000,540,1,{n:16,amp:.09,seed:4,t:0}).map(q=>[1000+(q[0]-1000)*640,540+(q[1]-540)*440]);
  // Sáu thò đầu qua mép trái
  const lu=n>0?n*420:0,hx=430-lu+30*outBack(t/.5),hy=300-lu*.3;at(hx,hy,.5+.05*sin(t*1.7),3.5);line(-120,30,0,4,p.k.nguc,46);rau(52,-46,86,-84,150+8*sin(t*5),-30+10*sin(t*4),p.k,{xa:1,quap:1});dauTho(p.k,{look:[.5,.8],lid:0,cuoi:-.3,shut:blink(t,.4)});rau(26,-48,44,-92,112+8*sin(t*6),-70+8*sin(t*3),p.k,{});done();
  // con lấp lỗ: bụng và sáu chân nhìn từ dưới
  if(n>0){const u=d,x=lerp(1650,1010,inOut(n)),y=lerp(330,545,inOut(n)),S=lerp(3.4,4.3,u),R=PI+.12,ng=p.k,K={...ng,dau:mix(ng.dau,p.toi,.25),nguc:mix(ng.nguc,p.toi,.3),bung:mix(ng.bung,p.toi,.3)};const P=[0.75,1.5,2.4,-.75,-1.5,-2.4].map(a=>[1000+cos(R+a)*625,540+sin(R+a)*432]);kienTren(x,y,R,S,{k:K,di:t*120*(1-u),moc:u>.8?1:0,feet:u>.35?chanToi(x,y,R,S,P):null,L1:70,L2:88,look:[.3,.5*sin(t*3)],shut:blink(t,2)});if(u>.9)shock(1000,540,s.hit('nằm xuống')-.3,{r:760,c:'#fff066',w:26,dur:.7})}
  g.beginPath();g.rect(-900,-900,3800,3000);const q=lo.slice().reverse(),m0=[(q[15][0]+q[0][0])/2,(q[15][1]+q[0][1])/2];g.moveTo(...m0);for(let i=0;i<16;i++){const a=q[i],b=q[(i+1)%16];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}g.closePath();g.save();fill('#14603f');g.clip();for(let i=0;i<22;i++){const a=i/22*TAU;line(1000+cos(a)*300,540+sin(a)*230,1000+cos(a+.12)*1700,540+sin(a+.12)*1400,i%2?'#0f4a36':'#2a8a52',i%2?26:9)}for(let i=0;i<70;i++){const a=rand(i)*TAU,r=1.1+1.5*rand(i+5);oval(1000+cos(a)*640*r,540+sin(a)*440*r,34*r*.6,18*r*.6,i%2?'#1a7449':'#115239',a)}g.restore();smoothPts(lo);pen('#a6e05a',16);smoothPts(lo.map(z=>[1000+(z[0]-1000)*1.03,540+(z[1]-540)*1.04]));pen(alpha('#0a3a2a',.6),14);
  for(const q2 of[[395,430],[520,250]]){const e=clamp(1-n*1.6);if(e>0){line(q2[0]-150,q2[1]-60,q2[0]-40*0,q2[1],p.k.chan,24*e);line(q2[0]-60,q2[1]-24,q2[0]+16,q2[1]+10,p.k.tat,18*e)}}
  for(let i=0;i<16;i++){const u=(t-.1-i*.22)/1.1;if(u>0&&u<1){const a=2.7+1.0*rand(i),v=u*u;at(760+cos(a)*(120+900*v),420+sin(a)*140+(420+500*rand(i+5))*v,u*7+i,1);soi(9+92*v*(.5+rand(i+2)),mix(p.dat2,p.toi,.15+.4*v),i);done()}}
  dim(.32*d,p.toi);done();vignette(.45,'#031a16')},
'vua-khit'(s){const p=SG,f=[s.on('dang chân',.6,.4),s.on('lỗ nhỏ',.6,.45),s.on('lỗ to',.6,.45),s.on('Lỗ rộng',1.5,.1)],q1=s.on('Con nhỏ',.8,.35,inOut),q2=s.on('con to',.7,.2,inOut),q3=s.on('Lỗ rộng',.8,.3,inOut),q4=s.on('cùng lấp',1,-.3,inOut),ch=(a,b,c,d,e)=>lerp(lerp(lerp(lerp(a,b,q1),c,q2),d,q3),e,q4);camera(ch(600,1010,1015,1500,1080),ch(370,270,745,560,545),ch(2.0,2.9,1.85,1.5,1.1),ch(-.04,.05,-.03,.02,0));
  // mặt lá nhìn từ trên
  g.fillStyle='#2f9a52';g.fillRect(-400,-400,3000,2000);for(let i=0;i<7;i++)poly([[-200+i*380,-100],[-20+i*380,-100],[360+i*380,540],[180+i*380,540]],alpha('#1f7a48',.35));for(let i=0;i<7;i++)poly([[180+i*380,540],[360+i*380,540],[-20+i*380,1180],[-200+i*380,1180]],alpha('#1f7a48',.22));box(-400,506,3000,68,'#7fce5a',20);box(-400,506,3000,18,'#c5ee7a',10);for(let i=0;i<8;i++){curve(-60+i*380,520,160+i*380,300,240+i*380,-40,'#6cc458',18);curve(-60+i*380,560,160+i*380,780,240+i*380,1130,'#6cc458',18)}for(let i=0;i<60;i++)box(rand(i)*2100-90,rand(i+70)*1080,40+40*rand(i+5),9,i%2?'#3fb060':'#27864a',5);
  const H=[[560,330,96,.0],[1020,250,58,0],[1010,770,128,0],[1540,560,218,0]];
  H.forEach(([x,y,r],i)=>{const e=blobPts(x,y,r,{n:14,amp:.1,seed:i+3,t:0});smoothPts(e.map(q=>[q[0]-6,q[1]-8]));fill('#a6e05a');smoothPts(e);fill('#0a3a3a');g.save();smoothPts(e);g.clip();oval(x+r*.25,y+r*.35,r,r*.9,'#052226');dot(x-r*.3,y+r*.2,r*.12,alpha('#5fd0b4',.35));g.restore()});
  const cam=(x,y,r,k,rot,u,o={})=>{if(u<=0)return;const z=r/68*(o.z||1),d=(1-outCubic(u))*520,a=(1-outBack(u));kienTren(x-cos(rot)*d+(o.dx||0),y-sin(rot)*d+(o.dy||0),rot+a*.6,z,{k,moc:u>.9?1:0,di:d/z,look:[.3,sin(s.t*2+x)],shut:blink(s.t,x),sau:o.sau,feet:u>.85?[[62,66],[4,84],[-70,70],[62,-66],[4,-84],[-70,-70]]:null,L1:50,L2:62})};
  cam(568,330,96,p.k,.5,f[0]);cam(1024,250,58,p.k,2.5,f[1]);cam(1018,770,128,p.k,-.35,f[2]);cam(1540,440,150,p.k,.1,f[3],{z:.86});cam(1560,570,150,p.k,PI+.1,clamp(f[3]*1.3-.2),{z:.86});cam(1530,690,150,p.k,-.1,clamp(f[3]*1.5-.4),{z:.86});
  // dòng kiến chạy qua lưng
  const D1=cong([[-200,300],[300,360],[560,330],[1024,250],[1500,160],[2150,110]]),D2=cong([[-200,900],[420,860],[1018,770],[1330,620],[1540,560],[1800,580],[2150,620]]);const on1=s.on('cho cả đoàn',.6,.3);soiMui(D1,{col:p.mui,w:12,dam:.45});soiMui(D2,{col:p.mui,w:12,dam:.45});if(on1>0)dan(D1,{n:12,s:.66,v:260,k:p.k,rong:14,mang:i=>1+i%4,day:on1});if(f[2]>.5)dan(D2,{n:12,s:.68,v:260,k:p.k,rong:14,mang:i=>1+i%4,seed:5,t:s.t});
  H.forEach(([x,y,r],i)=>{const h=[s.hit('bịt kín'),s.hit('lỗ nhỏ'),s.hit('lỗ to'),s.hit('cùng lấp')][i]-.15;if(h>0&&h<.6){g.save();fade(1-h/.6);ring(x,y,r*(1+h*.9),'#fff066',12);g.restore()}});
  done();vignette(.28,p.toi)},
});
const atan=Math.atan;
function monAn(x,y,s,r){at(x,y,r,s);blob(0,0,40,'#c2424f',{amp:.12,t:0,seed:3});blob(-4,-5,34,'#f2764a',{amp:.12,t:0,seed:3});oval(-14,-18,13,7,'#ffd9b0',-.5);line(20,18,48,34,'#8a2f2f',9);done()}

// ==== src/21-cau.js
// ===== CHƯƠNG CẦU (23–28)
KZ.enter({'bac-cau':{type:'push',dir:'left',len:.5},'ba-muoi-giay':{type:'fade',c:'#0a3a42',len:.5},'sau-nhip-cau':{type:'zoom',x:960,y:660,len:.7},'cau-biet-tinh':{type:'iris',x:960,y:560,len:.7},'cau-tan':{type:'zoom',x:960,y:660,len:.7}});
const VX1=600,VX2=1320,VY=640; // hai mép lá và mặt lá
const KHO={...GIO.sang.k,dau:'#ffb13d',nguc:'#e07a1c',bung:'#8a3b16',tat:'#7a3a14'}; // loài họ hàng gần: màu hổ phách
function vucNen(p,dx=0,o={}){rung(p,{y:905,dx,sy:210,sx:o.sx||1380});suoi(p,900);box(-900,700,3800,420,vgrad(700,1100,alpha(p.toi,0),alpha(p.toi,.35)))}
const yCau=(x,sag)=>{const u=(x-(VX1+VX2)/2)/((VX2-VX1)/2);return abs(u)>=1?VY:VY+sag*(1-u*u)};
const cCau=sag=>cong([-1.16,-.8,-.4,0,.4,.8,1.16].map(u=>{const x=960+u*360;return[x,yCau(x,sag)+12]}));
function haiLa(p){mepLa(-700,VX1,VY,'#3aa655',{day:120,cong:0,gan:'#a6e05a'});mepLa(2620,VX2,VY,'#3aa655',{day:120,cong:0,gan:'#a6e05a'})}
function dongHoBam(x,y,s,sec,rot=0){at(x,y,rot,s);box(-14,-128,28,34,'#c9d6ea',6);box(-24,-140,48,18,'#f2245f',8);dot(0,0,98,'#8fa3c9');dot(0,0,98*.92,'#e8eefc');dot(0,0,76,'#ffffff');g.beginPath();g.moveTo(0,0);g.arc(0,0,70,-PI/2,-PI/2+sec/60*TAU);g.closePath();fill('#ffd84d');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*62,sin(a)*62,cos(a)*72,sin(a)*72,'#33375c',5)}const a=sec/60*TAU-PI/2;line(0,0,cos(a)*62,sin(a)*62,'#f2245f',8);dot(0,0,9,'#33375c');done()}
KZ.film({
'vuc'(s){const p=SG,h=s.hit('đường hết'),z=s.on('Trước mặt',1.3,.3,inOut),m=s.on('Vệt mùi',1.2,.1),tS=s.at('đường hết')-.1,V=250,dist=s.t<tS?s.t*V:tS*V+V*.25*(1-exp(-(s.t-tS)/.25)),X=VX1-126-(tS*V+V*.25)+dist;
  camera(lerp(560,960,z),lerp(590,560,z)+30*bump(s.t,s.at('khoảng không')-.2,s.at('khoảng không')+.4,s.at('Vệt mùi'),s.at('Vệt mùi')+.8),lerp(1.62,1,z));vucNen(p,2400);
  soiMui(cong([[-600,VY+2],[VX1+6,VY+4]]),{col:p.mui,w:15,sp:70});soiMui(cong([[VX2-6,VY+4],[2500,VY+2]]),{col:p.mui,w:15,p:.05+.95*m,dam:.25+.75*m});haiLa(p);soiMui(cong([[-600,VY+2],[VX1+6,VY+4]]),{col:p.mui,w:9});soiMui(cong([[VX2-6,VY+4],[2500,VY+2]]),{col:p.mui,w:9+8*m,p:m,hat:1});if(m>0)glow(VX2+20,VY-10,240*m*(.9+.1*sin(s.t*5)),p.mui,.7);
  for(let i=0;i<4;i++)conNgang(X-230-i*210,VY+2,1.0,dist/1.0+i*33,p.k,{mang:[0,2,0,4][i]});
  const wob=h>0?.12*exp(-h*2.2)*sin(h*13):0;kien(X,VY+4,1.35,{k:p.k,sau:1,di:dist/1.35,rot:.05*(h>0)+wob,look:z>.3?(m>.2?[.8,0]:[.6,.8]):[.8,.3],lid:0,gat:h>0?.16*smooth(h*3)-.2*m:0,cuoi:-.2,rauN:h>0?[36,-104,150,lerp(-60+30*sin(s.t*8),-150,m)]:undefined,rauX:h>0?[62,-92,186,lerp(-30+30*sin(s.t*7),-120,m)]:undefined});
  for(let i=0;i<7;i++){const u=h-.05-i*.22;if(u>0&&u<1.6){at(VX1+24+i%3*16+50*u,VY+16+620*u*u,u*8,1);soi(15-1.4*i%7,mix(p.dat2,p.sang,.5),i);done()}}
  done();tienCanh(p,{trai:0,phai:0,tren:z});vignette(.3,p.toi)},
'bac-cau'(s){const p=SG,r=s.on('rướn ra',.7,.3),b=s.on('Con khác',1.5,.1,clamp),m=s.hit('Chân móc chân'),mo=s.hit('lưng nối lưng'),c=s.on('lưng nối lưng',1.0,.0,clamp),d=s.hit('có cầu'),sag=lerp(96,58,smooth(d*2)),k=d>0?1+.0:1;camera(960,560,lerp(1.24,1.06,smooth(s.t/3))-.0);nguocTan(p,{cx:960,cy:300});haiLa(p);soiMui(cong([[-600,VY+4],[VX1+6,VY+6]]),{col:p.mui,w:12});soiMui(cong([[VX2-6,VY+6],[2500,VY+4]]),{col:p.mui,w:12});
  const C=cCau(sag);const a=min(1,.36*r+.36*b+.28*c),bb=min(1,.36*r+.36*clamp(b*1.2-.2)+.28*c);cauKien(C,{n:7,k:p.k,s:1.06,a,b:bb,lop:d>.1?2:1,luc:d>0?exp(-d*3):.3});
  for(const e of[1,-1])for(let i=0;i<5;i++){const lead=e>0?VX1:VX2,x=lead-e*(70+i*190)-(1-smooth(s.t/1.2))*e*160;if(d<.15)conNgang(x,VY+2,.92,s.t*60*(1-smooth(s.t/1.2))+sin(s.t*3+i)*7,p.k,{dir:e,rot:-.05*e*sin(s.t*2+i)})}
  if(d>=.15){for(let i=0;i<16;i++){const u=(d-.15)*430,x=VX1-70-i*170+u;if(x<2200)conNgang(x,yCau(x,sag)-14,.92,u/.92+i*21,p.k,{mang:i%3===1?1+i%4:0,rot:.12*cos(clamp((x-VX1)/(VX2-VX1))*PI)*(x>VX1&&x<VX2?1:0)})}}
  if(d>0){shock(960,VY+sag,d,{r:520,c:p.mui,w:26});burst(960,VY+sag,d,{n:18,r:300,c:['#ffffff',p.mui],size:11})}
  done();
  if(m>-.1&&mo<.1){const q=outCubic((m+.1)/.4)*(1-smooth((mo+.25)/.35));if(q>.01)clip(()=>g.arc(960,540,1120*q,0,TAU),()=>{bg('#1f8f80','#0a3f49');rays(960,540,{c:p.nang,a:.2,n:16});const u=outBack(clamp((m+.0)/.55)),ox=lerp(520,64,u),sn=m>.4?5*sin(m*30)*exp(-(m-.4)*6):0;at(960,560,.0,1);ngoac(-ox-110,40+sn,2.0,1-u,p.k,1);g.save();g.translate(ox+110,-50-sn);g.rotate(PI);ngoac(0,0,2.0,1-u,{...p.k,tat:mix(p.k.tat,p.k.nguc,.25)},1);g.restore();done();if(m>.35)burst(960,550,m-.35,{n:16,r:340,c:['#ffffff',p.mui],size:18})})}
  tienCanh(p,{trai:0,phai:0,tren:m>-.1&&mo<.1?0:1});vignette(.3,p.toi)},
'ba-muoi-giay'(s){const p=SG,tp=s.at('gỡ thử')+.1,pk=s.t-tp,n=s.on('Ở Panama',.9,-.3,outCubic),v=330,t0=s.at('ba mươi giây')+.55,gr=clamp((s.t-s.at('Chỉ ba mươi'))/(t0-s.at('Chỉ ba mươi'))),sec=30*gr,sag=58,C=cCau(sag),dm=s.on('Chỉ ba mươi',.7,.3);
  camera(960,560,1.05);phongCan(p,{key:'b'});matNguoi(1130,520+10*sin(s.t*1.3),1.12,{look:[-.12+.1*sin(s.t),.75],may:gr>=1?1:pk>0?.3:0,open:gr>=1?.8:0,gat:-.04});box(-900,-900,3800,3000,alpha(p.sky[1],.2));haiLa(p);soiMui(cong([[-600,VY+4],[VX1+6,VY+6]]),{col:p.mui,w:12});soiMui(cong([[VX2-6,VY+6],[2500,VY+4]]),{col:p.mui,w:12});
  const up=pk>0?-1500*pow(clamp(pk/.95),2.2):0,sw=pk>0?.1*sin(pk*9):0;
  const XS=[];for(let i=0;i<26;i++)XS.push(-2500+i*150);
  const kl=pk>0&&pk<1;if(pk<1){g.save();g.translate(960,VY+up);g.rotate(sw);g.translate(-960,-VY);cauKien(C,{n:7,k:p.k,s:1.06,luc:kl?1:.1});XS.forEach((x0,i)=>{const x=x0+v*min(s.t,tp);if(x>VX1-20&&x<VX2+20)conNgang(x,yCau(x,sag)-14,.92,(v*min(s.t,tp))/.92+i*20+(kl?sin(s.t*20+i)*18:0),p.k,{mang:i%3===1?1+i%4:0})});g.restore()}
  if(gr>0)cauKien(C,{n:7,k:p.k,s:1.06,a:gr,b:gr,lop:gr>.98?2:1,luc:.2});
  XS.forEach((x0,i)=>{const xa=x0+v*min(s.t,tp);if(xa>VX1-20&&xa<VX2+20)return;let x=x0+v*s.t;if(xa<=VX1-20&&pk>0){const rk=floor((VX1-20-xa)/150),tg=VX1-70-rk*124;x=min(x,tg);if(s.t>t0)x=tg+v*(s.t-t0)}if(x<-260||x>2200)return;const go=x===x0+v*s.t||s.t>t0;conNgang(x,yCau(x,sag)-(x>VX1&&x<VX2?14:-2),.92,x/.92+(go?0:sin(s.t*5+i)*6),p.k,{mang:i%3===1?1+i%4:0,rot:go?0:-.06*abs(sin(s.t*4+i))})});
  // nhíp khổng lồ
  const ny=pk<0?lerp(-500,VY+44,n):VY+44+up;if(pk<1.1){at(960,ny,sw*.5,1);at(0,0,0,1);const mo=pk<-.12?1:clamp(-pk/.12);for(const d of[-1,1]){at(d*(26+70*mo),0,0,1);path(`M${d*-6} 0C${d*4}-300 ${d*40}-700 ${d*30}-1500L${d*120}-1500C${d*120}-700 ${d*50}-300 ${d*22} 6Z`,d<0?'#dfe8f7':'#9fb2d6');path(`M${d*2}-40C${d*14}-300 ${d*52}-700 ${d*46}-1500L${d*66}-1500C${d*70}-700 ${d*26}-300 ${d*12}-40Z`,'#ffffffaa');for(let i=0;i<9;i++)line(d*(4+i*2),-70-i*26,d*(26+i*3.4),-72-i*26,'#6b7fae',7);done()}done();done()}
  done();if(dm>0){const x=lerp(-300,330,outBack(dm)),y=230;dom(x,y,1.25,{look:gr<1?[.7,.5]:[.4,.2],smile:gr>=1?1:.2,open:gr>=1?.5:.1,mood:0,glow:gr>=1?1:.6,rh:[104,30]});dongHoBam(x+230,y+40+8*sin(s.t*2.6),.98,sec,.08+(gr>=1?.06*sin(s.t*40)*exp(-(s.t-t0)*3):0));tag(x+520,y+40,gr>=1?'30 giây':vn(floor(sec))+' giây',{p:dm,size:64,b:gr>=1?'#f2245f':'#0f5a5f'})}
  tienCanh(p,{trai:0,phai:0,tren:0});vignette(.28,p.toi)},
'sau-nhip-cau'(s){const p=SG,st=s.on('đứng im',.6,.2),l=s.on('Luật rất gọn',.7,.2),e=s.on('còn được cần',.6,.4),z=s.on('Bàn chân',1,.4,inOut);camera(960,lerp(560,530,z),lerp(1.0,1.1,z)-.06*l);phongCan(p,{key:'c',dx:s.t*14});const Y=880,S=2.35,V=300;
  // mặt lưng mà đồng đội chạy: lượn theo bụng – ngực – đầu
  const F=x=>{const u=frac((x-960)/560+.5)*560-280;return Y-300+26*cos(u/280*PI)};
  const buocN=s.t*V/190,nhun=pow(max(0,sin(buocN*TAU)),3),nh=nhun*(8-3*l);
  // hàng xóm hai bên
  const doi=(x,kk)=>kien(x,Y+10,S,{k:{...kk},bong:0,lun:nh*.4,di:0,bat:{0:[123,20],3:[123,38],1:[34,30],4:[14,22],2:[-124,20],5:[-124,38]},gat:.12,look:[.5,.3],shut:blink(s.t,x),lid:.15,rauN:[36,-104,150,-44],rauX:[62,-92,170,-70]});
  const kt={...p.k,dau:mix(p.k.dau,p.k.bung,.25),nguc:mix(p.k.nguc,p.k.bung,.3)};
  for(const q of[-2,2,-1,1])doi(960+q*580,kt);
  kien(960,Y,S,{k:p.k,sau:1,bong:0,lun:nh,bat:{0:[123,24],3:[123,42],1:[34,32+4*sin(s.t*3)],4:[14,24],2:[-124,24],5:[-124,42]},gat:.1+.03*nhun,look:e>.2?[.3,-.7]:[.4,-.5+.5*st],mayN:l>0?.1:.35+.3*nhun,shut:l<.3&&nhun>.55?1:undefined,lid:l>0?.12:.3,cuoi:e>.1?1:l>0?.5:-.4-.3*nhun,rauN:[36,-104,140,-56],rauX:[62,-92,176,-84]});
  // đoàn chạy qua lưng, có dấu chân sáng để lại
  for(let i=0;i<9;i++){const x=frac((i+s.t*V/300)/9)*2700-400;conNgang(x,F(x)+4,1.12,s.t*V/1.12+i*27,p.k,{mang:[0,2,0,4,0,1,3,0,2][i],loai:i===6?'linh':''})}
  for(let i=0;i<8;i++){const u=frac(s.t*1.5+i/8),x=790+rand(i+floor(s.t*1.5+i/8)*3)*340;g.save();fade((1-u)*.9*smooth(s.t));oval(x,F(x)+10,30*(1+.6*u),9*(1+.6*u),p.mui);g.restore()}
  if(e>0)glow(1130,Y-240,320*e,p.nang,.45*e);done();tag(960,170,'còn bị giẫm = còn được cần',{p:s.on('còn bị giẫm',.6,.2),size:66,b:'#f2245f'});tienCanh(p,{trai:0,phai:0,tren:0});vignette(.3,p.toi)},
'cau-biet-tinh'(s){const p=SG,dA=s.on('Cầu càng dài',2.6,.1,inOut),dB=s.on('cầu nối tới',1.5,.2,inOut),stp=s.hit('là dừng'),mt=s.hit('máy tính'),h=lerp(.17,.44,dA)+.16*dB,wb=stp>0?exp(-stp*4)*sin(stp*24)*8:0,zc=s.on('Người ta đo',1,.2,inOut)*(1-s.on('Không con nào',.9,.4,inOut));camera(lerp(960,760,zc),lerp(540,lerp(1000,60,h),zc*.8),lerp(1.02,1.5,zc));thamLa(p,'v',{s:1.05});
  const D=[700,1000],A=[190,60],B=[1210,60],L=u=>[lerp(D[0],A[0],u),lerp(D[1],A[1],u)],R=u=>[lerp(D[0],B[0],u),lerp(D[1],B[1],u)];
  // hai cành chữ V
  const canh=(a,b)=>{g.lineCap='round';g.save();g.translate(14,24);line(...a,...b,alpha('#052226',.4),130);g.restore();line(...a,...b,'#5a3a2e',122);const n=[(b[1]-a[1]),-(b[0]-a[0])],m=hypot(...n),o=q=>[n[0]/m*q,n[1]/m*q];const e1=o(34),e2=o(-40);line(a[0]+e1[0],a[1]+e1[1],b[0]+e1[0],b[1]+e1[1],'#7d5340',38);line(a[0]+e2[0],a[1]+e2[1],b[0]+e2[0],b[1]+e2[1],'#442a26',34);for(let i=0;i<16;i++){const u=rand(i+a[0]),e=o(90*(rand(i+4)-.5));at(lerp(a[0],b[0],u)+e[0],lerp(a[1],b[1],u)+e[1],atan2(b[1]-a[1],b[0]-a[0]),1);i%4===0?oval(0,0,46,15,p.reu):box(-34,-4,68,7,i%2?'#442a26':'#7d5340',4);done()}};
  canh(D,L(1.25));canh(D,R(1.25));line(D[0],D[1],D[0]+10,1250,'#5a3a2e',150);
  const l=L(h),r=R(h),cu=cong([L(1.2),L(.6),L(.06),[D[0],D[1]-20],R(.06),R(.6),R(1.2)]);soiMui(cu,{col:'#ffffff',w:9,dam:.3,hat:0});
  const w=r[0]-l[0],y=(l[1]+r[1])/2,N=Math.ceil(w/2/84);for(let j=-N;j<=N;j++){const x=(l[0]+r[0])/2+j*84,over=(w/2+34-abs(j*84))/60;if(over<=0)continue;const q=outBack(clamp(over)),f=[[66,30],[6,84],[-72,34],[66,-30],[6,-84],[-72,-34]];for(const e of[26,-26])kienTren(x+(e>0?0:30),y+e+wb*sin(j+e),(j>0?PI:0),.82*q,{k:e>0?KHO:{...KHO,dau:dark(KHO.dau,.12),nguc:dark(KHO.nguc,.15)},moc:1,L1:50,L2:62,feet:f,shut:blink(s.t,j),look:[.4,0]})}
  const c=cong([L(1.25),L((1.25+h)/2),L(h+.03),[l[0]+50,y],[(l[0]+r[0])/2,y],[r[0]-50,y],R(h+.03),R((1.25+h)/2),R(1.25)]);soiMui(c,{col:p.mui,w:14});dan(c,{n:15,s:.7,v:210,k:KHO,rong:14,mang:i=>i%2?1+i%4:0});
  if(stp>0){ring((l[0]+r[0])/2,y,lerp(w*.75,w*.62,outBack(stp*3)),alpha('#fff066',1-smooth((stp-.6)*2)),12)}
  done();g.save();
  // hai thước đo
  const kq=s.on('đường càng ngắn',.6,.3),kt=s.on('tốn kiến',.6,.3);
  if(kq>0){g.save();fade(kq);box(1385,130,440,190,'#0a3f49',18);text(1605,180,'đường phải đi',46,{c:'#fff2a0'});bar(1420,230,370,52,lerp(1,.4,(h-.17)/.43),{c:'#ffe45e',b:'#06282f'});g.restore()}
  if(kt>0){g.save();fade(kt);box(1385,352,440,250,'#0a3f49',18);text(1605,402,'kiến kẹt làm cầu',46,{c:'#ffd0b0'});const m=round(lerp(3,14,(h-.17)/.43));for(let i=0;i<14;i++){const xx=1440+(i%7)*55,yy=482+floor(i/7)*72;if(i<m)conTren(xx,yy,-PI/2,.32,10,KHO);else dot(xx,yy,7,'#06282f')}g.restore()}
  tag(330,955,'Eciton hamatum',{p:s.on('em họ',.6,.1),size:54,b:'#8a3b16'});
  if(mt>-.4){const u=clamp((mt+.4)/.4),y0=815-300*sin(u*PI)*(1-u)-30*max(0,sin(clamp((mt)/.3)*PI)),mx=lerp(2150,1600,outCubic(u)),pr=mt>.35?abs(sin((mt-.35)*7)):0;at(mx,y0,.1+1.2*(1-u),1);box(-134,-176,280,368,'#052226aa',24);box(-150,-190,280,368,'#2b3058',24);box(-150,-190,280,30,'#4b5390',20);box(-126,-150,232,84,'#d8f0b0',10);text(-10,-106,mt>.4?'? ? ?':'0',62,{c:'#1c3a20'});for(let i=0;i<12;i++){const pp=i===5&&pr>.5?4:0;box(-122+(i%4)*60,-40+floor(i/4)*66+pp,50,50-pp,i===5?'#f2245f':i%4===3?'#ff8a2a':'#8fa3c9',10)}done();if(mt>.1)kienTren(1500+60*outCubic((mt-.1)/.4),905-24*outCubic((mt-.1)/.4),-1.0,1.0,{k:KHO,di:mt<.5?mt*300:0,look:[.4,0]})}
  done();vignette(.25,p.toi)},
'cau-tan'(s){const p=SG,n=s.on('Chẳng còn ai',.6,.0),b=s.on('Sáu buông chân',.5,.35),tb=s.at('Sáu buông chân'),q=clamp((s.t-tb)/1.5),e=s.on('chưa từng có',.9,.6),sag=62;camera(lerp(960,1060,smooth(q)),560,lerp(1.1,1.16,smooth(q)));vucNen(p,900,{sx:500});lightShafts({n:6,c:p.nang,a:.26});haiLa(p);soiMui(cong([[-600,VY+4],[VX1+6,VY+6]]),{col:p.mui,w:12,dam:1-.5*q});soiMui(cong([[VX2-6,VY+6],[2500,VY+4]]),{col:p.mui,w:12});
  // Sáu ở giữa buông trước, hai nửa cầu tháo dần ra hai bờ, con ngoài cùng đứng dậy trèo về phía bờ mình
  const C=cCau(sag),N=7;for(let r=1;r>=0;r--)for(let i=0;i<N;i++){const u=(i+.5+(r?.5:0))/N;if(u>1)continue;const sau=!r&&i===3,xa=abs(u-.5)*N,T0=sau?tb:tb+.25+xa*.36+(r?.16:0),g0=s.t-T0,hh=u<.5?-1:1,d=diem(C,u*C.dai);
    if(g0<=0){const ru=q>0&&!sau?outBack(clamp((s.t-tb)/.6))*110*pow(1-abs(u-.5)*2,1.4):0;kienTren(d[0]+hh*ru*.3,d[1]+(r?9:0)+ru,d[2]-hh*ru*.006,1.06,{k:r?{...p.k,dau:dark(p.k.dau,.3),nguc:dark(p.k.nguc,.35),bung:dark(p.k.bung,.3)}:p.k,moc:1,sau,L1:52,L2:62,feet:[[70,14],[4,72+7*sin(s.t*3+i)],[-66,14],[70,-14],[4,-72],[-66,-14]],look:sau?[.2,-.6]:[.6,0],shut:sau?undefined:blink(s.t,i*.7)})}
    else if(!sau){const x=d[0]+hh*g0*760,tr=hh>0?x<VX2:x>VX1;if(x>-260&&x<2300)conNgang(x,tr?lerp(d[1]+40,VY-6,clamp(g0*3)):VY+2,.92,g0*760/.92,p.k,{dir:hh,rot:tr?-.12*hh:0})}}
  // con cuối cùng chạy qua
  const vv=330,xs=[1250,1010,520,130];xs.forEach((x0,i)=>{const x=x0+vv*s.t;if(x<2300)conNgang(x,yCau(x,sag)-(x>VX1&&x<VX2?14:-2),.92,x/.92,p.k,{mang:[1,0,3,0][i]})});
  // Sáu: buông, đu sang bờ phải, ngoái lại
  const gs=s.t-tb;if(gs>0){const u=clamp(gs/1.05),x=lerp(960,1500,inOut(u)),y=u<1?lerp(yCau(960,sag),VY+4,u)-190*sin(u*PI):VY+4,quay=e>.05;kien(x,y,lerp(1.05,1.5,u),{k:p.k,sau:1,dir:quay?-1:1,di:u<1?x/1.2:0,rot:-.4*sin(u*PI),look:quay?[.7,.3]:[.4,0],gat:quay?.06:0,cuoi:quay?.6:.2,lid:quay?.12:0})}
  if(e>0){for(let i=0;i<14;i++){const u=frac(e*.0+s.t*.35+rand(i));g.save();fade(sin(u*PI)*.8*e);dot(lerp(VX1+20,VX2-20,rand(i+3)),VY+50*sin(rand(i+3)*PI)-60*u,5+5*rand(i),p.mui);g.restore()}}
  done();tienCanh(p,{trai:0,phai:0});vignette(.3,p.toi)},
});

// ==== src/30-trua.js
// ===== CHƯƠNG TRƯA (29–30…)
KZ.enter({'khan-gia':{type:'fade',c:'#fffbd0',len:.45},'chim-kien':{type:'push',dir:'up',len:.6}});
const TR=GIO.trua;
// bóng chim lướt trên mặt đất
function bongChim(x,y,s,vo,dir=1){at(x,y,0,s*dir,s*.42);g.save();fade(.42);oval(0,0,150,64,TR.toi);oval(140,-20,60,48,TR.toi);path('M190-30L262-14L190 6Z',TR.toi);path('M-120-10L-300-46L-310 40L-110 30Z',TR.toi);const w=.35+.65*abs(cos(vo));path(`M50-20C10 ${-150*w} -60 ${-330*w} -150 ${-360*w}C-130 ${-200*w} -100-80-70-10Z`,TR.toi);path(`M50 20C10 ${150*w} -60 ${330*w} -150 ${360*w}C-130 ${200*w} -100 80-70 10Z`,TR.toi);g.restore();done()}
// khóm lá tối có mắt chim nấp bên trong
function khomLa(x,y,s,mo,o={}){const {look=[0,.6],t=T,seed=1,mat=1,c=TR.gan}=o;at(x,y,0,s);dot(0,0,120,'#06282f');if(mo>.35&&mat){const q=smooth((mo-.35)/.4);for(const d of[-1,1]){at(d*44,-4,0,1);oval(0,0,42,40*q,'#35b8f0');oval(-3,-5,34,32*q,'#8fe0ff');eye(0,0,25,{look,iris:'#1b0b2a',shut:max(1-q,blink(t,seed*1.7))});done()}path('M-14 30L14 30L0 66Z','#8a93c4');path('M0 30L14 30L0 66Z','#5a639c')}
  for(let i=0;i<13;i++){const a=i*2.4+.5*rand(seed+i),r=(26+70*mo*(.7+.5*rand(seed+i*2)));g.save();g.translate(cos(a)*r,sin(a)*r);g.rotate(a+(cos(a)>0?.45:-.45)*(1-abs(sin(a))*.5)+.05*sin(t*1.3+i));la(150+130*rand(seed+i*4),[c,mix(c,TR.giua,.4),mix(c,TR.la3,.35)][i%3],{rong:.3,gan:alpha(TR.sang,.25)});g.restore()}done()}
KZ.film({
'khan-gia'(s){const p=TR,w=s.hit('đập cánh'),e=s.on('khán giả',.8,.9,clamp),z=s.on('Đi đánh trận',1.6,.2,inOut);camera(960,lerp(620,500,z),lerp(1.16,1,z));rung(p,{y:830,dx:900+s.t*24});box(-300,-300,2600,1150,vgrad(-100,820,alpha('#fff3a0',.62),alpha('#fff3a0',0)));lightShafts({n:7,c:'#fffbd0',a:.34,h:1000});glow(1380,120,560,'#ffffff',.5);
  for(let r=0;r<4;r++)hang(870+r*62,{n:12+r,s:.52+.12*r,v:170+20*r,dir:1,k:p.k,seed:3+r*7,x0:-300,mang:i=>(i+r)%4===1?1+(i%4):0,loai:i=>(i*3+r)%13===5?'linh':'',lech:12});
  // bóng ba con chim lướt qua thảm kiến
  if(w>-.7)for(let i=0;i<3;i++){const u=(w+.7-i*.42)/1.5;if(u>0&&u<1)bongChim(lerp(i%2?2300:-400,i%2?-400:2300,u),930+30*i,1.0+.15*i,s.t*16+i,i%2?-1:1)}
  // khán giả hiện dần trong lá
  const K=[[330,250,1.05],[1560,300,1.15],[960,170,.95],[1250,400,.72],[640,420,.72],[60,470,.9],[1850,560,.85]];K.forEach((q,i)=>{const mo=clamp((s.t-s.at('Đi đánh trận')-.1-i*.2)/.5),rung2=w>0?6*exp(-w)*sin(w*30+i):0;const v=s.on('Đi đánh trận',.01,1.2);khomLa(q[0]+rung2,q[1],q[2],mo,{seed:i+1,look:[(960-q[0])/900+.35*sin(s.t*1.4+i*.6),.75]})});
  for(let i=0;i<7;i++){const u=w-.0-i*.1;if(u>0&&u<3){at(300+i*230+60*sin(u*3+i),120+260*u,sin(u*3+i),1);path('M0-46C24-20 20 26 0 50C-20 26-24-20 0-46Z',i%2?'#c4592f':'#2a1a3a');line(0,-40,0,62,'#ffd9b0',3);done()}}
  done();tienCanh(p,{trai:1,phai:1,tren:0});vignette(.22,p.toi)},
'chim-kien'(s){const p=TR,z1=s.on('quanh mắt',.7,.3,inOut),z2=s.on('Tên vậy',.8,.2,inOut),ko=s.hit('không rình kiến'),n=s.on('Nó rình',.8,.1,inOut),j=s.hit('đang bỏ chạy'),d=s.on('đang bỏ chạy',.6,.5,inOut),c=s.hit('khỏi đàn kiến');
  const zz=z1*(1-z2);camera(lerp(960,985,zz),lerp(540,345,zz)+0*n,lerp(1.0,1.62,zz));rung(p,{y:900,dx:2300,sx:500});box(-300,-300,2600,1200,vgrad(-100,860,alpha('#fff3a0',.55),alpha('#fff3a0',0)));lightShafts({n:5,c:p.nang,a:.22});
  // cành xiên làm khán đài
  const cz=[[-60,820],[420,700],[900,640],[1160,600]];g.lineCap='round';smoothPts(cz.map(q=>[q[0],q[1]+16]),false);pen('#0a5a62',54);smoothPts(cz,false);pen('#6b4a2e',50);smoothPts(cz.map(q=>[q[0],q[1]-13]),false);pen(p.reu,16);for(let i=0;i<4;i++){g.save();g.translate(150+i*300,752-i*42);g.rotate(i%2?1.2:2.0);la(120,p.la3);g.restore()}
  // sóng kiến dưới đất
  for(let r=0;r<3;r++)hang(930+r*62,{n:13,s:.6+.12*r,v:210,k:p.k,seed:9+r*5,mang:i=>(i+r)%5===1?1+i%4:0,loai:i=>(i*3+r)%12===5?'linh':''});
  // vài con kiến đi ngang mũi chim: nó mặc kệ
  for(let i=0;i<4;i++){const x=-300+s.t*210-i*170+0,yy=x<420?lerp(820,700,clamp((x+60)/480)):x<900?lerp(700,640,(x-420)/480):lerp(640,600,(x-900)/260);if(x<1120)conNgang(x,yy-18,.62,x/.62,p.k,{rot:-.16})}
  const cx=1520,cy=690,phi=j>-.4?clamp((j+.4)/.75):0,qx=phi>0?lerp(1880,cx,phi):1900,qy=phi>0?lerp(930,cy,phi)-150*sin(phi*PI):940,bat=j>.12;
  // chim: đậu → lao → về đậu
  const ve=s.on('khỏi đàn kiến',.8,.1,inOut),di=d*(1-ve),bx=lerp(760,cx-330,di),by=lerp(652,cy+90,di)-60*sin(d*PI)*(1-ve)-120*sin(ve*PI)*(ve<1),bay=di>.03&&di<=1&&!(ve>=1);
  const lk=ko>-.5&&n<.1?[.1,-.8]:n>.0?[.8,.35]:z1>0&&z2<=0?[.4+.3*sin(s.t*2),.1]:[.5,.4];
  const moi=()=>{};if(!bat&&phi>0||(!bat&&n>0))chauChau(qx,qy,1.25,{rot:phi>0?.35*sin(phi*PI)-.05:0,co:phi>0?1-phi:0,look:[-.6,.1]});
  chimKien(bx,by,1.75,{gat:(z1>0&&z2<=0?-.22*bump(s.t,s.at('quanh mắt'),s.at('quanh mắt')+.3,s.at('Tên vậy')-.2,s.at('Tên vậy')):0)+(ko>-.3&&n<.1?-.25*smooth((ko+.3)*4):0)+.1*di,mo:bay&&!bat?1:bat&&c<.6?.5+.4*abs(sin(s.t*12)):n>0?.15:0,canh:bay?1:ko>0&&ko<.4?.25:0,look:lk,nga:lerp(-.16,.14,di),duoi:bay?.2:.12*sin(s.t*3),chan:1,moi:bat?()=>{g.save();g.translate(196,4);g.rotate(.3);chauChau(0,30,.62,{co:.3*sin(s.t*24),look:[.3,-.5]});g.restore()}:null});
  if(j>.1)burst(cx-30,cy-40,j-.12,{n:16,r:220,c:['#ffffff','#b9e24f'],size:12,dur:.6});
  if(z1>0)callout(1290,330,925,232,'da xanh lơ',{p:s.on('mảng da xanh lơ',.7,.4)*(1-z2),size:44,b:'#0f5a8f'});
  done();tienCanh(p,{trai:0,phai:1,tren:0});vignette(.2,p.toi)},
});

// ==== src/31-khach.js
// ===== KHÁCH ĂN THEO (31–37)
KZ.enter({'ngo-quan':{type:'zoom',x:1100,y:420,len:.7},'chim-cuop':{type:'push',dir:'left',len:.55},'ruoi-buom':{type:'wipe',dir:'right',len:.6},'con-so':{type:'iris',x:960,y:560,len:.6},'bung-gia':{type:'zoom',x:960,y:560,len:.7},'ban-chan-gia':{type:'push',dir:'up',len:.55}});
const VO={sky:['#fff0c0','#f0b872','#a8603c'],xa:'#d99a5c',xa2:'#b8743f',giua:'#8a4a2c',gan:'#4a2420',dat:'#7a4028',dat2:'#a86236',sang:'#ffd98a',toi:'#24100f',la:'#c9722f',la2:'#8fa03f',la3:'#6a3a2a',reu:'#a3b04a',nang:'#fff4d0',mui:'#ffe45e',k:{dau:'#d2652a',nguc:'#8f3b1d',bung:'#3b1a20',chan:'#2c1218',tat:'#ffdf9e',vien:'#ffbf7a',ham:'#23090f',mieng:'#5a1c14'}};
function biaHinh(i){return layer('bh'+i%8,220,220,()=>{g.translate(110,120);const k=i%8;if(k===0)boCanh(0,40,1,{t:0,c:'#7a3a9a'});else if(k===1)ruoi(-4,0,1.5,{t:0});else if(k===2)buom(0,6,.9,{t:0,vo:0});else if(k===3)ve(0,-6,1,{t:0});else if(k===4)chimNho(-6,70,.72,{t:0,shut:0});else if(k===5)boCanh(0,40,1,{t:0,c:'#1f8f7a'});else if(k===6)buom(0,6,.9,{t:0,vo:0,c:'#4fb0d8',c2:'#2a3f7a'});else chimNho(-6,70,.72,{t:0,c:'#b0603a',b:'#ffd9a8',m:'#4a2030',shut:0})})}
function banTay(x,y,rot,s,xoe=0){at(x,y,rot,s);path('M-60 0L-90 700H110L70 0Z','#4f8a86');path('M10 0L30 700H110L70 0Z','#3a6a70');for(let i=0;i<4;i++){const a=(i-1.5)*(.12+.16*xoe);g.save();g.rotate(a);g.beginPath();g.roundRect(-18+(i-1.5)*26,-250+10*abs(i-1.5),36,190,18);fill('#d98a5e');g.restore()}g.save();g.rotate(-.9-.3*xoe);g.beginPath();g.roundRect(-20,-170,38,130,19);fill('#c97a50');g.restore();g.beginPath();g.roundRect(-72,-130,140,150,46);fill('#d98a5e');g.beginPath();g.roundRect(-70,-10,140,34,14);fill('#e8d0a0');done()}
KZ.film({
'ngo-quan'(s){const p=TR,b=s.on('xem hôm nay',.7,.3),y=s.on('Y như ta',.7,.2),m=s.on('xem đã',1.3,.25,inOut),k=inOut(s.p*1.1);bg('#5a2e22','#3a1b1c','#1e0d14');camera(lerp(800,1010,k),540,lerp(1.16,1.03,k));
  // lòng khúc gỗ rỗng: vòng thớ gỗ, cửa sáng bên trái
  for(let i=0;i<9;i++){g.save();fade(.5);g.beginPath();g.ellipse(960,560,1240-i*70,860-i*62,.02*i,0,TAU);pen(mix('#8a4a2c','#2a1216',i/9),20);g.restore()}for(let i=0;i<26;i++)box(700+1300*rand(i),40+1000*rand(i+9),80+130*rand(i+4),7,i%2?'#6a3626':'#2c1417',4);
  const cua=blobPts(420,520,1,{n:14,amp:.07,seed:6,t:0}).map(q=>[420+(q[0]-420)*480,520+(q[1]-520)*470]);smoothPts(cua.map(q=>[q[0]+14,q[1]+6]));fill('#c97a3f');clip(()=>smoothPts(cua),()=>{g.save();g.translate(-420,-60);rung(p,{y:900,dx:700,sx:760,sy:300});g.restore();box(-300,-300,1500,1300,vgrad(0,900,alpha('#fff3a0',.4),alpha('#fff3a0',0)))});
  poly([[700,260],[2100,560],[2100,1160],[640,920]],hgrad(640,1900,alpha('#fff2a0',.3),alpha('#fff2a0',0)));
  // khối kiến và mặt hàng quán
  softShadow(1440,985,420,34,.6);toSong(1440,170,1.42,{k:TR.k,rung:m*.6});for(let i=0;i<3;i++)hang(1000+i*30,{n:floor(3+m*9),s:.6+.08*i,v:160,k:p.k,x0:980,span:1300,seed:i*5+2,p:.3+.7*m});
  if(y>0){g.save();g.translate(1440,125+(1-outBack(y))*-1000);g.scale(.87,.87);const X=-360,H2=640,cu=lerp(H2,70,m);g.save();g.beginPath();g.rect(X,210,720,H2+20);g.clip();for(let i=0;i<cu/40;i++){box(X,210+cu-40-i*40,720,38,i%2?'#a9bfd0':'#8ea6bc');box(X,210+cu-40-i*40,720,8,'#d5e3ee')}box(X,210+cu-14,720,18,'#5f7690');box(-60,210+cu-42,120,18,'#3a4a66',8);g.restore();for(const d of[-1,1])box(d*380-22,60,44,860,'#7a3a2a',6);for(let i=0;i<9;i++)path(`M${-420+i*93.4} 90h93.4l10 100q-56 44-103.4 0z`,i%2?'#fff0d6':'#e8443f');box(-430,60,860,40,'#b3303a',8);tag(0,-6,'PHỞ',{p:1,size:96,b:'#f2245f',r:-.02,pad:50});g.restore()}
  // chim ló vào: con lớn, rồi con nhỏ
  const nh=.06*sin(s.t*2.2),v=.62+.38*outBack(s.t/.6),dx=-560*(1-v)+30*b;chimKien(400+dx+70*m,985,2.15,{nga:.13+.05*b+nh,gat:.12*sin(s.t*2.7)-.1*m,look:m>.2?[.9,-.1]:[.9,.25*sin(s.t*4)],mo:m>.3?.5+.4*sin(s.t*14):.1,duoi:.1*sin(s.t*4)});
  path('M-200 1200C-60 940 220 930 470 968C760 1000 900 1060 1000 1200Z','#4a2420');path('M-200 1200C-60 960 220 950 470 984C660 1000 800 1040 900 1090C700 1040 300 1000-200 1200Z','#7a4028');chimNho(770,lerp(1420,1030,outBack(b)),1.45,{c:'#6fa04a',nga:.1+nh,look:[.9,-.1+.4*sin(s.t*3)],so:1,mo:m>.3?.6:0});done();vignette(.45,'#1a0a10')},
'ghe-vip'(s){const p=TR,to=s.on('Chim to',.7,.4),x0=s.hit('Chim to'),mo=s.on('nơi nhiều mồi',.5,.2),d=s.on('bị đẩy ra',1.4,.6),e=s.on('chỗ ế',.6,.3),c=s.on('Chim nhỏ',1.2,.1,inOut);camera(lerp(lerp(860,760,to),1150,c),lerp(560,500,c),lerp(1.1,1.02,c));nguocTan(p,{cx:1200,cy:260,key:'v'});
  // ba tầng ghế: cành
  const canh=(a,b,w,col)=>{g.lineCap='round';line(a[0],a[1]+w*.32,b[0],b[1]+w*.32,dark(col,.35),w);line(...a,...b,col,w*.86);line(a[0],a[1]-w*.3,b[0],b[1]-w*.3,p.reu,w*.26);for(let i=1;i<6;i++){g.save();g.translate(lerp(a[0],b[0],i/6),lerp(a[1],b[1],i/6)+w*.4);g.rotate(i%2?1.3:1.9);la(90,i%2?p.la3:p.giua);g.restore()}};const C=(x,t)=>[[720,-.03],[500,-.05],[300,-.06]][t][0]+(x-960)*[[720,-.03],[500,-.05],[300,-.06]][t][1];
  canh([700,C(700,2)],[2300,C(2300,2)],34,'#5a3a2e');canh([420,C(420,1)],[2300,C(2300,1)],44,'#6b4430');canh([-200,C(-200,0)],[1500,C(1500,0)],56,'#7a4c32');
  // chim nhỏ dạt dần
  const N=[['#8a9a5a','#efe6b8','#3a4a3a'],['#5a86a8','#dfeef0','#24405a'],['#b0603a','#ffd9a8','#4a2030'],['#9a6aa0','#f0dcf0','#4a2a5a']];const hich=max(0,1-abs(x0-.45)*3);
  for(let i=0;i<4;i++){const u=clamp(d*1.7-i*.18),a=[470+i*230+to*150+(i===0?hich*40:0),0],b=[1480+i*150,i<2?1:2];let x,y;if(u<=0||i>2&&0){x=a[0];y=C(x,0)}else{x=lerp(a[0],b[0],inOut(u));y=lerp(C(a[0],0),C(b[0],b[1]),inOut(u))-170*sin(u*PI)}chimNho(x,y-6,1.25-.1*(u>=1)*b[1],{c:N[i][0],b:N[i][1],m:N[i][2],dir:u>.05&&u<1?1:-1,canh:u>0&&u<1?1:hich>.3?.6:0,look:u>=1?[.7,.6]:[.7,.2],shut:u>=1&&e>.3?.5:undefined,mo:hich>.2?1:0,nga:hich*.15*(i<2?1:0)})}
  // chim to đáp xuống chỗ sát mặt trận
  const bx=lerp(-240,330,outCubic(clamp((s.t+.55)/ (s.at('Chim to')+1.0)))),by=C(330,0);const X=lerp(-160,330,to),Y=by-6-260*(1-to)*1;chimKien(X,Y,1.75,{nga:.05-.2*(1-to),canh:to<.98?1:hich>.2?.5:0,look:mo>0?[-.2+.6*sin(s.t*2),.8]:[.8,.1],gat:mo*.18,mo:mo>0&&frac(s.t*.9)<.25?1:.05});
  // mặt trận kiến sát dưới, mồi nhảy lên
  for(let r=0;r<3;r++)hang(960+r*52,{n:12,s:.62+.1*r,v:180,k:p.k,seed:r*6+4,x0:-900,span:2300,mang:i=>i%4===1?1+i%4:0});for(let i=0;i<3;i++){const u=frac(s.t*.7+i/3),x=160+i*230+90*u;chauChau(x,960-300*sin(u*PI)*(.7+.3*i/2),.55,{rot:.6*(u-.5),co:1-sin(u*PI),c:i===1?'#d9b23a':'#7fc63a'})}
  tag(330,C(330,0)+130,'HẠNG VIP',{p:mo*(1-c*3),size:58,b:'#f2245f'});tag(1440,C(1440,2)-130,'chỗ ế',{p:e,size:54,b:'#0f5a5f'});done();tienCanh(p,{trai:0,phai:1,tren:0});vignette(.25,p.toi)},
'chim-cuop'(s){const a=s.on('Người ta từng',.7,.2),q=s.hit('đuổi chim'),r=s.on('Kết quả',.6,.2),e=s.on('ăn bớt',.6,.3),p=TR;const no=q>0?clamp(q/.9):0,cop=s.t<s.at('Người ta từng');
  const o=(x0,x1,ve)=>clip(()=>{g.moveTo(x0+70,-20);g.lineTo(x1+70,-20);g.lineTo(x1-70,1100);g.lineTo(x0-70,1100);g.closePath()},ve);const cau=lerp(2100,960,inOut(a));
  // ô trái: có chim. ô phải: đã đuổi
  const canh=(cx,P,co,seed)=>{g.save();g.translate(cx,0);bg(P[0],P[1]);for(let i=0;i<17;i++){g.save();g.translate(-1040+i*130,1110);g.rotate(-PI/2+(rand(i+seed)-.5)*.7);la(560+300*rand(i+seed+3),mix(P[1],P[2],.3+.4*rand(i)),{gan:'#ffffff22'});g.restore()}box(-1500,820,3000,400,P[2]);box(-1500,820,3000,16,lite(P[2],.35));
     const N=co?lerp(2,5,clamp(s.p*1.4)):lerp(2,17,clamp((s.t-s.at('đuổi chim'))/3.2));path('M-20 640L330 640L300 826L10 826Z','#b8743f');path('M170 640L330 640L300 826L170 826Z','#9a5a30');for(let i=0;i<4;i++)line(-14+i*4,680+i*38,324-i*6,680+i*38,'#7a4424',7);for(let i=0;i<floor(N);i++){const row=i<6?0:i<11?1:i<15?2:3,n0=[0,6,11,15][row],m=[6,5,4,3][row];const x=155+((i-n0)-(m-1)/2)*50,y=624-row*42,nk=frac(N)>.0&&i===floor(N)-1?1:1;i%3===0?nhong(x,y,.5,.4*(i%2)):i%3===1?monAn(x,y,.62,i):cangBoCap(x,y,.36,i*.8)}ngang(-20,640,330);
     for(let i=0;i<5;i++){const u=frac(i/5+s.t*.16),x=-640+u*600;conNgang(x,836,.86,s.t*96/.86+i*30,p.k,{mang:co&&x>-330?0:1+i%4})}g.restore()};
  const ngang=(x,y,x2)=>box(x-14,y-10,x2-x+28,26,'#d99a5c',10);
  const cL=lerp(960,480,inOut(a));canh(cL,['#ffe48a','#4fc0a0','#17735f'],1,2);
  // chim ở ô trái: thò cổ cướp mồi trên lưng kiến
  const mo=s.t*.42,nhay=frac(mo),cs=nhay<.3?sin(nhay/.3*PI):0;chimKien(cL-300,826,1.5,{gat:.75*cs,nga:.12*cs,mo:cs>.2?1:nhay<.6?.4*abs(sin(s.t*16)):0,look:cs>.1?[.4,.9]:[.2,-.2+.2*sin(s.t)],shut:nhay>.35&&nhay<.6?1:undefined});
  if(a>0){o(cau,2300,()=>{canh(cau+490,['#ffd0a0','#f28a6a','#a8433f'],0,7);const qx=cau+230,bay=no;chimKien(qx+bay*300,826-bay*bay*1100,1.4,{canh:bay>0?1:0,nga:-.35*bay,mo:bay>0?1:0,look:[.6,q>-.5?-.8:.2]});if(q>-.8){const u=smooth((q+.8)/.4)*(1-smooth((q-1.3)/.5));banTay(cau+560+60*sin(s.t*14)*u,lerp(-620,-40,u),PI+.25*sin(s.t*14)*u,1.15,1)}});g.save();line(cau+70,-20,cau-70,1100,'#fff4d6',18);g.restore()}
  tag(cL-120,120,'có chim',{p:s.on('Chim có giúp',.5,.1),size:62,b:'#0f5a5f'});if(a>.6)tag(cau+520,120,'đuổi chim',{p:s.on('đuổi chim',.5,.1),size:62,b:'#b3303a'});
  if(r>0){const u=outBack(r);kien(960,1180-250*u,2.3,{k:p.k,sau:1,dir:-1,mayN:.55,lid:.32,look:[.8,-.9],cuoi:-.8,gat:-.16-.06*sin(s.t*3),bong:0,rauN:[36,-104,20,-196+10*sin(s.t*9)],rauX:[62,-92,60,-190+10*sin(s.t*8)]})}
  vignette(.2,'#0a3f49')},
'ruoi-buom'(s){const p=TR,a=s.on('tới ruồi',1.0,.3,inOut),b=s.on('rồi tới bướm',1.1,.2,inOut),c=s.on('phân chim',.6,.3),z=s.on('Một đạo quân',1.5,.1,inOut),cx=lerp(lerp(lerp(3050,2150,a),1050,b),1750,z),Z=lerp(1.0,.52,z);rung(p,{y:lerp(850,930,z),dx:cx*.6+1000});box(-300,-300,2600,1200,vgrad(-100,900,alpha('#ffe9a0',.6),alpha('#ffd98a',.05)));
  const Y=lerp(870,950,z);g.save();g.translate(960-cx*Z,Y);g.scale(Z,Z);
  // sạp: ô nấm, dây đèn
  for(let i=0;i<7;i++){const x=250+i*520;g.save();g.translate(x,10);nam(3.1+.4*rand(i),['#f2557c','#ff9a3d','#4fb0d8','#f2557c','#8fd94a'][i%5]);g.restore();const x2=x+520;curve(x,-420,(x+x2)/2,-330,x2,-420,'#7a3a2a',6);for(let j=1;j<6;j++){const u=j/6,q=quad([x,-420],[(x+x2)/2,-330],[x2,-420],u);dot(q[0],q[1]+16,15,['#ffe45e','#ff8a5a','#fff'][j%3]);glow(q[0],q[1]+16,50,'#ffe45e',.5+.3*sin(s.t*4+j+i))}}
  // mặt sạp: hạt, quả
  for(let i=0;i<6;i++){const x=510+i*520;path(`M${x-120} -70H${x+120}L${x+100} 6H${x-100}Z`,'#b8743f');box(x-130,-84,260,20,'#e8b06a',8);for(let j=0;j<6;j++)dot(x-95+j*38,-100-6*(j%2),20,['#f2245f','#ffb03a','#8fd94a'][(i+j)%3])}
  const v=s.t*60;for(let i=0;i<9;i++){const x=2980+i*170+v;kien(x,30,.95,{k:p.k,di:v/.95+i*30,om:i%2?()=>hangNgang(1+i%4):null,cuoi:.6})}
  chimKien(2560+v,20,1.35,{gat:.2*sin(s.t*6),look:[.8,.4]});chimNho(2250+v,20,1.3,{c:'#5a86a8',b:'#dfeef0',m:'#24405a',look:[.8,.3],nga:.08*sin(s.t*7)});chimNho(2790+v,16,1.0,{look:[.8,.3]});
  for(let i=0;i<13;i++)ruoi(1330+v+rand(i)*640,-60-430*rand(i+6),.9+.6*rand(i+3),{seed:i*2,c:i%3?'#3f5f9a':'#2f8f7a'});
  // bướm và đĩa đặc sản
  const bx=700+v*.2;path(`M${bx-190} 14C${bx-170} -40 ${bx-90} -34 ${bx-60} -66C${bx-20} -110 ${bx+60} -90 ${bx+80} -50C${bx+140} -46 ${bx+190} -20 ${bx+190} 14Z`,'#fff6e0');path(`M${bx-30} 14C${bx+20} -30 ${bx+60} -60 ${bx+80} -50C${bx+140} -46 ${bx+190} -20 ${bx+190} 14Z`,'#d8cbb8');dot(bx-60,-30,14,'#7a6a5a');dot(bx+30,-46,17,'#7a6a5a');dot(bx+110,-18,12,'#7a6a5a');
  const bb=[[-150,-150,.5,'#ff9a2f'],[10,-220,-.1,'#4fb0d8'],[170,-160,-.5,'#f2557c'],[-320,-330,.3,'#8fd94a'],[330,-360,-.3,'#ffd84d']];bb.forEach((q,i)=>{const f=i>2?20*sin(s.t*2+i):0;buom(bx+q[0]+f,q[1]+f,1.35,{seed:i,c:q[3],rot:q[2],vo:i>2?1.2:.32});if(i<3)curve(bx+q[0],q[1]+-40,bx+q[0]*.8,q[1]+60,bx+q[0]*.45,-58,'#5a2a5a',5)});
  g.restore();if(c>0)tag(lerp(960,960,0)+ (700+v*.2-cx)*Z,Y+90,'đặc sản',{p:c*(1-z),size:58,b:'#f2245f'});tienCanh(p,{trai:1,phai:1,tren:0});vignette(.22,p.toi)},
'con-so'(s){const b=s.on('Họ đếm được',.8,.35,inOut),n=s.on('năm trăm năm mươi bảy',1.6,.7),r=s.on('Chừng ba trăm',.9,.1),y=s.on('suốt',1.8,.5),p=TR;
  if(b<1){const g2=clamp((s.t+.3)/(s.at('Họ đếm được')+.3)),xam=(c)=>mix(c,'#e8e4ea',smooth((g2-.35)*1.6));camera(960,560,1.06);rung(p,{y:900,dx:s.t*170+400});box(-300,-300,2600,1200,vgrad(-100,860,alpha('#fff3a0',.5),alpha('#fff3a0',0)));hang(934,{n:10,s:.5,v:60,k:p.k,x0:820,span:1500,seed:3});
    const mu=()=>{path('M-112-196C-60-222 64-222 116-196C60-176-56-176-112-196Z','#e8c878');path('M-56-204C-56-256 60-256 60-204C30-216-26-216-56-204Z','#f3d98e')};
    folk(1,430,915,2.0,{pose:'walk',sp:.95,c:{hair:xam('#4a2a2e'),top:'#4f8a86'},hat:mu,look:[.7,.7],smile:.8,rh:[96,-70],hold(){ring(16,-34,30,'#3a2a4a',9);dot(16,-34,26,'#cfeeff88');line(0,0,6,-8,'#3a2a4a',12)},lean:.06});folk(2,700,925,1.85,{pose:'walk',sp:.95,t:T+.4,c:{hair:xam('#7a2d4d'),top:'#e8743f'},look:[.7,.8],smile:.9,open:.2,rh:[80,-50],hold(){box(-20,-40,70,54,'#fff4dc',5);box(-20,-40,70,10,'#b3303a',4);line(0,-14,36,-14,'#8a7a9a',4);line(0,-2,28,-2,'#8a7a9a',4)},lean:.08});
    done();bigNumber(1400,300,vn(round(lerp(1,55,y))),'',{p:s.on('suốt',.5,.5)*(1-s.on('Họ đếm được',.25,.75)),size:250});tag(1400,480,'năm theo dấu',{p:min(1,y*2)*(1-s.on('Họ đếm được',.25,.75)),size:58,b:'#0f5a5f'});tienCanh(p,{trai:0,tren:1})}
  if(b>0){clip(()=>g.arc(960,560,1180*b,0,TAU),()=>{giay();camera(960,540,lerp(1.18,1.0,b)+.02*sin(s.t*.6));toSong(960,356,.72,{k:p.k});const V=[[300,14],[430,20],[575,27],[730,34]];let id=0,tong=95;V.forEach(([R,m],L)=>{for(let i=0;i<m;i++){const a=i/m*TAU+L*.35+s.t*.03*(L%2?1:-1),o=id++,u=outBack(clamp((n*1.35-o/tong)*6));if(u<=0)continue;const giu=(o*7)%95<51,x=960+cos(a)*R*1.18,yy=530+sin(a)*R*.72;if(r>0&&giu){g.save();fade(r*.55);line(lerp(960,x,.28),lerp(530,yy,.28),lerp(960,x,.86),lerp(530,yy,.86),'#e8443f',4);g.restore()}g.save();g.translate(x,yy);const q=u*(.44+.05*L)*(giu?1+.15*r:1-.15*r);g.scale(q,q);if(r>0&&!giu)fade(1-.72*r);g.drawImage(biaHinh(o),-110,-120);g.restore()}});done();
     const v=round(557*n);tag(960,170,r>.05?'khoảng 300 loài cần kiến':vn(v)+' loài',{p:s.on('năm trăm năm mươi bảy',.4,.7),size:r>.05?72:96,b:r>.05?'#e8443f':'#0f5a5f',pad:40})})}
  vignette(.2,'#3a1a10')},
'bung-gia'(s){const p=VO,K=p.k,z=s.on('ngoạm vào',.8,.35,inOut),o=s.on('giả làm',.8,.2,inOut),q=s.hit('cái bụng thứ hai'),V=150,S=2.5,dx=s.t*V,zz=z*(1-o);camera(lerp(960,690,zz),lerp(560,560,zz),lerp(1,1.6+.12*s.hit('ngoạm vào'),zz));phongCan(p,{key:'vo',dx:dx*.4});
  g.save();g.translate(-(dx%1600),0);for(let k=0;k<3;k++)canhNgang(k*1600-300,k*1600+1310,880,330,'#8a4a2c',{reu:p.reu,seed:7});g.restore();
  // đồng loại đi phía sau
  hang(882,{n:6,s:.5,v:150,dir:1,k:{...K,dau:mix(K.dau,p.giua,.5),nguc:mix(K.nguc,p.giua,.5),tat:mix(K.tat,p.giua,.45)},seed:3});
  const X=820,Y=900,di=dx/S;const phu=(t)=>{ // con bọ đội lốt cái bụng, ngậm eo kiến
     const mo=q>-.1?1:zz>.3?.7:0;at(-46,-98,1.12+.06*sin(s.t*3)+(q>-.1?.12*elastic((q+.1)/.8):0),1.12);
     path('M4-4C-8-18-22-22-34-16L-30-6L-6 8Z','#5a2a30');for(const d of[-1,1])curve(-22,d*7-4,-2,d*16-4,10,d*3-2,'#24100f',6);
     if(q>.35||zz>.4)for(let i=0;i<3;i++){const u=q>.35?bump(q,.35,.55,1.5,1.8):zz;curve(-52-i*20,24,-50-i*20,24+26*u,-40-i*22,24+44*u+4*sin(s.t*9+i),'#24100f',6)}
     path('M-24-4C-28-46-70-58-104-42C-142-24-150 14-128 34C-102 54-34 44-24-4Z',mix(K.bung,K.nguc,.42));path('M-146 8C-138 40-98 52-66 44C-40 38-26 20-24-4C-38 14-98 34-146 8Z',dark(K.bung,.3));curve(-58,-50,-44,-8,-56,42,mix(K.bung,K.vien,.42),6);curve(-90,-48,-76,-6,-90,44,mix(K.bung,K.vien,.42),6);curve(-118,-36,-106,0,-118,36,mix(K.bung,K.vien,.36),5);path('M-122-26C-98-48-60-50-38-36C-58-42-98-38-116-20Z',alpha(K.vien,.75));
     if(mo>0){eye(-46,-10,15*mo,{look:q>0?[.6,-.4]:[.7,.2],iris:'#2a1038',shut:q>.5&&q<.85?1:0});if(q>.4)curve(-38,14,-30,22,-20,16,'#ffbf7a',5)}done()};
  at(X,Y,0,S);softShadow(-10,2,170,13,.3);done();kien(X,Y,S,{k:K,di,look:zz>.4?[-.2,.4]:q>0?[-.7,-.2]:[.5,.1],cuoi:.5,bong:0,gat:q>.6?-.08:0});at(X,Y,0,S);phu();done();
  if(zz>.5)ring(X-46*S,Y-98*S,74,alpha('#fff4d0',.8*zz),8);done();
  tag(1480,170,'Eciton mexicanum',{p:s.on('loài kiến họ hàng',.6,.2)*(1-zz),size:54,b:'#8f3b1d'});if(q>-.2)callout(300,230,590,470,'con bọ',{p:clamp((q+.2)/.6),size:58,b:'#24100f'});tienCanh(p,{trai:0,phai:1,tren:0});vignette(.35,p.toi)},
'ban-chan-gia'(s){const a=s.on('làm luôn',.7,.3),b=s.on('Lúc cả nhà',.9,.1,inOut),c=s.hit('nó cũng móc'),m=c>-.35?outBack((c+.35)/.45):0,K={dau:'#b04a7a',nguc:'#8a2f66',bung:'#3a1440',chan:'#4a1a4a',tat:'#ffd0a8',vien:'#ffb0c8',ham:'#24082a',mieng:'#5a1c44'};bg('#5fd0c8','#2a7a96','#1c2a5e');{const zv=s.on('con ve',1,.1,inOut)*(1-b);camera(lerp(960,900,zv),lerp(540,620,zv),lerp(1.04,1.38,zv)+.02*sin(s.t*.6))}
  glow(1100,380,900,'#d8fff0',.5);g.save();fade(.32);g.translate(20*sin(s.t*.4),0);luoiKien({cach:330,k:{...K,dau:'#2f5f8a',nguc:'#2a4f80',bung:'#20386a',tat:'#4f9ab0',chan:'#24447a',vien:'#5fb0c0',nga:'#6aa0b0'},s:1.35,seed:9});g.restore();for(let i=0;i<14;i++)ring(rand(i)*1920,rand(i+8)*1080,40+90*rand(i+4),alpha('#ffffff',.09),7);
  // nhịp giẫm khi còn đi một mình, sau đó treo mình trong lưới
  const buocV=(1-b)*max(0,sin(s.t*3.4)),fx=lerp(820,760,b),fy=lerp(640,470,b)-buocV*120;if(b<1){g.save();g.translate(0,700*b);canhNgang(-200,2200,880,320,'#1f4f7a',{reu:'#3f9f9a',seed:4});g.restore();softShadow(fx+60,890+700*b,240-80*buocV,22,.45*(1-b))}
  const rot=lerp(1.12,.42,b);at(fx,fy,rot,1.5);path('M-900-74L-120-46L-120 42L-900 70Z',K.tat);path('M-900 20L-120 8L-120 42L-900 70Z',mix(K.tat,K.nguc,.35));for(let i=0;i<9;i++)line(-820+i*80,-62+i*2,-790+i*80,-108+i*3,K.chan,8);path('M-130-54C-60-72 10-54 30-22C40 10 10 50-40 52C-90 54-130 46-130 42Z',lite(K.nguc,.12));path('M-130 14C-70 30 0 20 32-10C36 20 6 50-40 52C-90 54-130 46-130 42Z',dark(K.nguc,.2));path('M-110-48C-60-60-10-50 10-32C-30-40-70-40-106-34Z',alpha(K.vien,.85));
  // con ve ôm đầu chân
  at(74+30*b,2,-PI/2*b,1.5);ve(0,0,1,{om:1,moc:m,look:c>.2?[.5,-.5]:[.4,.1],seed:3});done();done();
  if(a>0&&b<.3)for(let i=0;i<3;i++){const h=s.t*3.4/TAU+.5,u=frac(h);if(u<.4){g.save();fade((1-u/.4)*.8);ring(fx+70,890,60+260*u,'#d8fff0',8);g.restore()}break}
  // hàng xóm chìa chân tới
  if(b>0){const X=lerp(2300,1300,outCubic(b)),Y=lerp(1000,712,outCubic(b)),r=PI+.42,w=c>0?8*sin(c*24)*exp(-c*4):0;g.save();g.translate(X,Y+w);g.rotate(r);g.scale(1.5,1.5);const mk={...K,tat:'#ffe0c0',nguc:'#a83f6f'};path('M-900-74L-120-46L-120 42L-900 70Z',mk.tat);path('M-900-74L-120-46L-120-10L-900-20Z',mix(mk.tat,mk.nguc,.35));path('M-130-54C-60-72 10-54 30-22C40 10 10 50-40 52C-90 54-130 46-130 42Z',mk.nguc);for(const d of[-1,1]){at(16,d*14,d*(.12+.3*(1-clamp(m))),1,d);path('M-10-12C50-34 130-24 160 34C166 58 150 78 132 74C140 50 118 24 74 18C44 14 14 18-6 14Z',d<0?K.ham:dark(K.ham,.2));path('M10-12C60-24 118-12 144 28C112 4 60-2 14 0Z',alpha(K.vien,.55));done()}g.restore();if(c>0)burst(1100,630,c,{n:16,r:300,c:['#ffffff','#ffe45e'],size:15})}
  done();tag(1500,150,'Eciton dulcium',{p:s.on('loài họ hàng',.6,.2),size:54,b:'#8a2f66'});callout(1300,430,fx+130,fy+130,'con ve',{p:s.on('con ve',.6,.1)*(1-b*2),size:62,b:'#1c2a5e'});vignette(.3,'#101a44')},
});

// ==== src/40-chieu.js
// ===== CHIỀU: CON NON NHÀ KHÁC (38–44)
KZ.enter({'to-khac':{type:'wipe',dir:'left',len:.6},'mai-lo':{type:'push',dir:'up',len:.55},'hon-soi':{type:'iris',x:1290,y:560,len:.55},'chua-lai':{type:'iris',x:1000,y:760,len:.7},'hai-dao-quan':{type:'zoom',x:960,y:540,len:.6}});
const CH=GIO.chieu;
const OL={...CH,dat:'#5a6a2a',dat2:'#9aa83a',gan:'#3a4f22',giua:'#5f7a30',sang:'#fff0a0',toi:'#1f2a10',la:'#e0a03a',la2:'#ffd15a',la3:'#a8702a',reu:'#b9cf4f'};
const TT={...CH,dat:'#3a2a72',dat2:'#5a4aa0',gan:'#241a56',giua:'#4a3a92',sang:'#ffb8c8',toi:'#120a36',la:'#e0709a',la2:'#ff9a8a',la3:'#6a4ab0',reu:'#7a8ad0'};
// màu các nhà kiến khác
const KHA={tim:{dau:'#8a6ad0',nguc:'#5f45a8',bung:'#33246e',chan:'#2a1c58',tat:'#d9c8ff',vien:'#c4a8ff',ham:'#20123f',mieng:'#3a206a'},
 moc:{dau:'#4f8f86',nguc:'#33706e',bung:'#173f4a',chan:'#12323c',tat:'#c8f0d8',vien:'#a8e8d0',ham:'#0c242c',mieng:'#123a40'},
 az:{dau:'#5f9ad8',nguc:'#3f74b8',bung:'#1f3f80',chan:'#1a3068',tat:'#d8f0ff',vien:'#b8e0ff',ham:'#122450',mieng:'#1a3a70'},
 ti:{dau:'#ffc34d',nguc:'#e0902a',bung:'#8a4a1a',chan:'#6a3414',tat:'#fff0c0',vien:'#fff0a8',ham:'#4a200a',mieng:'#8a3a10'},
 ban:{dau:'#ffc04a',nguc:'#d97a24',bung:'#5a2310',chan:'#45180c',tat:'#fff0c8',vien:'#ffe0a0',ham:'#38140a',mieng:'#7a3410',nga:'#ffe2a0'}};
// ống hầm trong mặt cắt đất
function ham(c,w,o={}){const {c1='#a8432f',c2='#e88a4a'}=o;g.save();g.lineCap=g.lineJoin='round';net(c,0,c.dai);pen(alpha('#ffcf8a',.5),w+12);net(c,0,c.dai);pen(c1,w);g.translate(0,w*.12);net(c,0,c.dai);pen(c2,w*.66);g.restore()}
KZ.film({
'to-khac'(s){const p=CH,m=s.on('bắt được mùi',.9,.35),mh=s.hit('bắt được mùi'),b=s.on('Hơn nửa',.8,.35,inOut),h=s.hit('Hơn nửa'),V='#d98aff';
  if(b<1){camera(lerp(1080,1010,s.p*2),lerp(540,500,m),lerp(1.12,1.24,m)+1.2*b);phongCan(p,{key:'c',dx:s.t*16});sun(470,430,150,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});g.save();fade(.5);for(let i=0;i<4;i++)poly([[470,430],[2100,140+i*230],[2100,220+i*230]],alpha('#ffe08a',.35));g.restore();
    canhNgang(-300,2300,900,260,p.gan,{reu:p.reu,seed:5});hang(906,{n:5,s:.8,v:110,k:{...p.k,dau:p.la,nguc:p.giua,bung:p.gan,chan:p.gan,tat:p.xa,vien:p.xa2},seed:4});
    const c=cong([[2200,300],[1900,430],[1720,300],[1540,420],[1420,330],[1330,420]]);soiMui(c,{col:V,w:30,p:max(.05,m),dam:1});
    const X=760;kien(X,930,2.7,{k:p.k,sau:1,look:mh>-.2?[.9,-.45]:[.4,.1],gat:mh>-.2?-.18-.05*sin(s.t*9):.04*sin(s.t*2),nang:.1*m,mayN:mh>.6?.3:-.1,cuoi:mh>.7?.9:.3,sang:m*.8,rauN:[36,-104,130+14*sin(s.t*11)*m,-128+18*sin(s.t*9)*m],rauX:[62,-92,174,-104]});done()}
  if(b>0){g.save();fade(b);const z=lerp(1.25,1,outCubic(h/2.4));bg('#ffd76a','#ff7a4a','#c02846');camera(960,470,z);sun(1240,430,120,{c:'#ffe07a',hot:'#fff6c0',edge:'#ff5a2f'});for(let i=0;i<9;i++){g.save();g.translate(300+i*180,760);than(40+50*rand(i),760,mix('#c5344a','#e8543f',rand(i+3)),{vach:0,re:.4});g.restore()}box(-300,700,2600,500,'#8d1f48');
     // đoàn quân tới miệng hang, ngược nắng
     const S0={dau:'#4a0f3a',nguc:'#3f0c36',bung:'#2f0a30',chan:'#2a0a2e',tat:'#8a2a4a',vien:'#ff9a5a',ham:'#1c0620',mieng:'#2a0a2e',nga:'#6a1f44'};for(let i=0;i<6;i++){const x=1560+i*150-min(h+.4,2.2)*90;conNgang(x,716,.62,s.t*150+i*30,S0,{dir:-1,loai:i%3===1?'linh':''})}
     const sx=lerp(1500,1090,outCubic((h+.3)/1.3));kien(sx,730,1.5,{k:S0,dir:-1,sau:1,di:sx/1.5,look:[.5,.5],gat:.12,ngui:h>1.1?.7:0,bong:0});
     {const cn=s.on('con non',1.3,.2);if(cn>0)for(const d of[-1,1])kien(960+d*lerp(1250,470,outCubic(cn)),800,1.9,{k:S0,dir:-d,loai:'linh',look:[.6,.4],ham:.3+.4*abs(sin(s.t*5)),gat:.1,bong:0})}
     // vách hang tối, chừa miệng tròn
     g.save();g.beginPath();g.rect(-600,-600,3200,2400);const mq=blobPts(960,430,1,{n:16,amp:.06,seed:3,t:0}).map(q=>[960+(q[0]-960)*640,430+(q[1]-430)*400]).reverse();g.moveTo(mq[0][0],mq[0][1]);for(const q of mq)g.lineTo(q[0],q[1]);g.closePath();g.fillStyle='#2a1030';g.fill('evenodd');g.restore();smoothPts(mq);pen('#ff9a5a',9);smoothPts(blobPts(960,430,1,{n:16,amp:.06,seed:3,t:0}).map(q=>[960+(q[0]-960)*690,430+(q[1]-430)*440]));pen('#5a1f4a',26);
     // khay nhộng của nhà này + hai con thợ tím ôm con
     box(-300,850,2600,500,'#45183f');box(-300,850,2600,14,'#8a3a6a');
     for(let i=0;i<10;i++){const u=outBack((h-.25-i*.09)/.3),x=375+i*130;if(u<=0)continue;g.save();g.translate(x,930);g.scale(u,u);{const cn=s.hit('con non');if(i<6&&cn>0)g.translate(0,-26*abs(sin((cn-i*.08)*7))*exp(-cn*1.2))}dot(0,0,60,i<6?'#ffd98a':'#6a2a5a');if(i<6)i%2?nhong(0,2,.95,-.3):auTrung(0,2,.8,{seed:i});else i===6?cangBoCap(-14,0,.7,.2):i===7?chauChau(10,34,.42):i===8?gian(6,26,.24):monAn(0,0,1,0);g.restore()}
     tag(700,800,'hơn nửa khẩu phần',{p:s.on('khẩu phần',.5,.2),size:56,b:'#f2245f'});kien(130,868,.95,{k:KHA.tim,look:[.8,-.5],mayN:-.5,cuoi:-.8,ham:.3,gat:-.1,lun:3*sin(s.t*30),om:()=>hangNgang(1)});kien(1800,868,.95,{k:KHA.tim,dir:-1,look:[.8,-.5],mayN:-.5,cuoi:-.8,gat:-.1,lun:3*sin(s.t*31+1),om:()=>hangNgang(1)});done();g.restore()}
  vignette(.35,p.toi)},
'om-con-chay'(s){const p=CH,d=s.hit('Địch còn'),r=s.on('Địch còn',.6,.0),l=s.on('họ đã ôm',1.9,.1,inOut),q=s.hit('trèo lên');const K=KHA.moc;
  // thân cỏ cao vút: thế giới cao 2600
  camera(lerp(860,980,l),lerp(600,-900,l),lerp(1.0,1.08,l));box(-400,-2200,2800,3000,vgrad(-2000,800,'#f0a83a','#ffd76a','#fff6b8'));sun(420,-180,170,{c:'#fff0a0',hot:'#ffffff',edge:'#ffb03a'});
  for(let i=0;i<12;i++){const x=-250+i*210+60*rand(i);g.save();g.translate(x,760);than(50+80*rand(i+3),2900,mix('#d9b84a','#6a8a3a',.2+.7*rand(i+7)),{seed:i,re:.5});g.restore()}
  for(let i=0;i<18;i++){g.save();g.translate(rand(i)*2300-200,-1900+rand(i+5)*1700);g.rotate(rand(i+2)*TAU);la(170+170*rand(i+8),mix('#9aa83a','#4a7a3a',rand(i+1)));g.restore()}
  datRung(OL,{dx:300,y:770});
  // tổ thợ mộc dưới gốc
  path('M760 800C800 690 900 650 980 652C1100 654 1180 700 1230 800Z','#7a5a2a');path('M980 652C1100 654 1180 700 1230 800H1090C1080 740 1040 690 980 652Z','#5a3f22');oval(900,770,60,44,'#241a10');
  const st=cong([[985,800],[1000,500],[960,150],[1010,-250],[980,-650],[1010,-1010]]);net(st,0,st.dai);pen('#2f5f4a',78);net(st,0,st.dai);pen('#5f9a4f',52);g.save();g.translate(-14,0);net(st,0,st.dai);pen('#a8c85a',12);g.restore();
  for(const [y,dir,L] of[[330,1,420],[-60,-1,460],[-420,1,400]]){g.save();g.translate(985,y);g.scale(dir,1);g.rotate(-.35+.03*sin(s.t*1.4+y));la(L,'#5f8f4a',{gan:'#d8f09a66'});g.restore()}
  // đoàn bế con leo lên: con nào cũng ôm một nhộng
  dan(st,{n:26,s:.6,v:230,k:K,rong:12,mang:()=>1,p:clamp(.25+s.t*.22)});for(let i=0;i<4;i++){const u=frac(s.t*.55+i/4);conNgang(lerp(1240,1010,u)+(i%2?0:-0),798,.52,s.t*220+i*20,K,{dir:-1,mang:1})}
  // tán lá trên cùng: cả nhà ngồi nép
  g.save();g.translate(1010,-1010);const lx=[[-1,-.12,760],[1,-.08,800]];for(const [dir,a,L] of lx){g.save();g.scale(dir,1);g.rotate(a);la(L,'#7fae4a',{rong:.16,gan:'#e8ffb088'});g.restore()}for(let i=0;i<8;i++){const x=-560+i*150+(i>3?70:0),nh=6*abs(sin(s.t*5+i*1.3));kien(x,-24-34*sin((i%4+1)/5*PI)-nh,.82+.1*(i%3),{k:K,dir:i<4?1:-1,look:[.7,.9],mayN:-.4,cuoi:q>1.2?.8:-.3,gat:.22,bong:0,om:()=>hangNgang(1)})}g.restore();
  // sóng kiến đỏ phía xa
  for(let R=0;R<3;R++)hang(812+R*46,{n:7,s:.5+.09*R,v:90,k:p.k,seed:R*5+2,x0:-900+min(s.t,3)*60+l*500,span:1050,loai:i=>i%4===2?'linh':''});
  if(r>0&&l<.6){const x0=lerp(330,330,0),x1=880;g.save();fade(1-l*2);line(x0,700,lerp(x0,x1,outCubic(r)),700,'#fff4d6',9);line(x0,672,x0,728,'#fff4d6',9);if(r>.8)line(x1,672,x1,728,'#fff4d6',9);g.restore();tag(605,620,'hơn 2 mét',{p:r*(1-l*3),size:66,b:'#f2245f'})}
  done();tienCanh(OL,{trai:1,phai:0,tren:0,dx:l*900});vignette(.22,OL.toi)},
'mai-lo'(s){const p=CH,K=KHA.az,n=s.on('nộp tiền',.5,.1),th=s.hit('Họ thả'),f=s.on('Họ thả',1.5,-.2,inOut),x=s.hit('xúm lại'),di=s.on('đi tiếp',1.3,.2,inOut),up=s.on('cái tổ trên cao',1.2,.2,inOut);
  const cy=lerp(lerp(330,1720,f),60,up),z=lerp(lerp(1.08,1,f),1.55,up);camera(lerp(lerp(960,1000,f),830,up),cy,z);box(-500,-600,3000,2900,vgrad(-500,1900,'#3a3a9a','#a86ac8','#ffb0a8'));glow(300,1500,900,'#ffe0d0',.7);
  for(let i=0;i<9;i++){g.save();g.translate(-200+i*290,2000);than(90+70*rand(i),2900,mix('#8a6ac8','#5a4aa8',rand(i+4)),{seed:i+2,re:.7});g.restore()}for(let i=0;i<16;i++){g.save();g.translate(rand(i+3)*2300-200,-500+rand(i+15)*1000);g.rotate(rand(i+2)*TAU);la(220+190*rand(i+8),mix('#4a4ab0','#2a2a78',rand(i+1)));g.restore()}
  // thân cây chủ
  g.save();g.translate(1500,2010);than(330,3000,'#3a2a72',{seed:3,li:'#7a5ac0'});g.restore();canhNgang(170,1500,-40,90,'#3a2a72',{reu:TT.reu,seed:4});
  // tổ giấy Azteca: thạch nhũ dưới cành
  const lac=.012*sin(s.t*1.3);g.save();g.translate(1010,30);g.rotate(lac);path('M-250-10C-330 120-300 300-210 420C-180 540-120 520-90 440C-60 600 10 620 40 470C80 560 150 540 160 420C260 320 300 130 230-10Z','#d9a86a');path('M60-10C120 150 110 330 40 470C80 560 150 540 160 420C260 320 300 130 230-10Z','#a86a45');for(let i=0;i<13;i++){const y=30+i*32,w=240-abs(i-4)*13;curve(-w,y,0,y+34,w*.92,y,alpha('#7a3f3a',.45),7)}for(const [a,b,r] of[[-120,150,34],[40,250,40],[-40,80,24],[130,130,26],[-150,290,24]]){oval(a,b+4,r+9,r*.8+8,'#7a3f3a');oval(a,b,r,r*.75,'#2a0a2e')}
   for(let i=0;i<14;i++){const u=s.t*.35*(rand(i)<.5?-1:1)+i*2.7,x=-20+170*sin(u*.7+i)*cos(i),y=210+165*sin(u*.5+i*1.9),x2=-20+170*sin((u+.05)*.7+i)*cos(i),y2=210+165*sin((u+.05)*.5+i*1.9);conTren(x,y,atan2(y2-y,x2-x)+(rand(i)<.5?PI:0),.4+.1*rand(i+3),s.t*60+i*20,K)}g.restore();
  // hàng thợ đứng mép cành ném nhộng xuống như trả tiền
  for(let i=0;i<4;i++){const X=370+i*190,nem=bump(frac((th+1+i*.3)*.8),.05,.2,.3,.5);kien(X-60,-38,.72,{k:K,dir:1,look:up>.5?[.7,.3]:[.5,.9],cuoi:up>.6?1:-.6,mayN:-.3,gat:.25-.4*nem,bong:0,lun:up>.7?-10*abs(sin(s.t*8+i)):0,om:up<.3&&nem<.6?()=>hangNgang(1):null})}
  // nhộng rơi: xoay lấp lánh như đồng xu
  for(let i=0;i<13;i++){const t0=-.55+i*.19,u=(th-t0)/1.35;if(u<0)continue;const X=400+(i%3)*190+50*rand(i),Y=u<1?lerp(-60,1905,u*u*.55+u*.45):1905-60*abs(sin(clamp((u-1)*3)*PI))*(u<1.34);if(x>.1+i*.07)continue;nhong(X,Y,.95,u<1?s.t*9+i:rand(i)*.6);if(u<1)spark(X+30,Y-40,20*abs(sin(s.t*8+i)),'#ffe45e',s.t)}
  // đoàn quân dưới gốc
  datRung(TT,{dx:900,y:1900});for(let R=0;R<3;R++)for(let i=0;i<8;i++){const tx=330+i*165+R*60,sx=-500+i*70,X=lerp(lerp(sx,tx,outCubic((th+.6)/2.2)),tx-2100,di*di),mang=x>.2+i*.07;conNgang(X,1945+R*56,.7+.1*R,(di>.02?-X:X)+i*30,p.k,{dir:di>.02?-1:1,mang:mang?1:0,loai:i%6===3?'linh':''})}
  tag(1000,1590,'phí qua đường',{p:s.on('xuống gốc',.5,.1)*(1-di*3),size:66,b:'#f2245f'});done();vignette(.3,TT.toi)},
'hon-soi'(s){const K=KHA.ti,p=CH,k=s.on('kéo vào',1.1,.4,inOut),v=s.hit('Vừa khít'),o=s.hit('Nhà không'),e=s.hit('đâu nhé');camera(lerp(1000,900,k)+80*s.on('Nhà không',1.2,0,inOut),lerp(560,580,k),lerp(1.34,1.16,k));
  // lát cắt căn hộ tí hon trong cành khô, ngoài cửa là trời đỏ
  bg('#8fe0d0','#3fa8b0','#1f5f86');glow(1700,300,700,'#f0fff0',.7);for(let i=0;i<7;i++){g.save();g.translate(1360+i*110,1100);g.rotate(-PI/2+(rand(i)-.5)*.8);la(420+260*rand(i+3),mix('#2a8a9a','#174f78',rand(i+5)));g.restore()}
  path('M-400-400H1330C1260-120 1390 60 1330 260C1300 380 1300 420 1310 440H-400Z','#6a3a3a');path('M-400 1500H1390C1330 1250 1410 1050 1350 860C1320 740 1310 700 1310 680H-400Z','#6a3a3a');for(let i=0;i<15;i++){const y=i<7?-20+i*44:760+(i-7)*46;curve(-300,y,500,y+16*sin(i),1290,y+8*cos(i*2),i%2?'#7f4a44':'#542a34',9)}
  // phòng: trần ấm, đèn là vệt nấm sáng
  path('M-300 330C-100 210 560 210 860 330C980 400 1040 440 1320 440V680C1060 680 980 720 860 800C560 900-100 900-300 800Z','#c96a3a');path('M-300 330C-100 210 560 210 860 330C980 400 1040 440 1320 440V470C1040 470 960 440 840 380C560 290-60 300-300 400Z','#8a3a34');path('M-300 800C-100 900 560 900 860 800C980 720 1060 680 1320 680V650C1040 650 960 690 850 760C560 850-80 850-300 740Z','#f0a35a');for(let i=0;i<5;i++)glow(80+i*170,330+20*sin(i),120,'#ffe08a',.35+.1*sin(s.t*2+i));for(let i=0;i<6;i++){g.save();g.translate(80+i*140,312);g.rotate(PI);nam(.3+.12*rand(i),'#ffd15a');g.restore()}
  // giường nhộng và hai đứa canh
  for(let i=0;i<8;i++)nhong(70+i*62,800-(i%2)*34,.62,-.2+.1*i,'#fff0c8');
  const run=v>0&&v<1?0:1;const lo=o>.2?.6:0;
  // hòn sỏi: lăn từ trong ra miệng
  const px=lerp(760,1235,k),pr=118;const zit=v>-.05?1:0;
  for(let i=0;i<3;i++){const X=lerp(560-i*110,1010-i*120,k)-(zit?20:0);kien(X,745-(i?0:8)+lerp(20,-30,clamp((X-800)/200))*(X>800?1:0),.98-.08*i,{k:K,di:X,look:o>0?[.8,-.1]:[.8,.1],cuoi:e>0?1:zit?.6:.1,mayN:zit?-.2:.4,lid:o>0&&e<0?.1:0,gat:zit?-.05:.1,lun:o>-.1&&o<1.6?2.2*sin(s.t*34+i):0,bat:!zit?{}:{0:[126,-64]}})}
  kien(330,770,.86,{k:K,look:[.9,-.1],cuoi:e>0?1:.1,mayN:-.4,lun:o>0?2*sin(s.t*31):0,om:()=>hangNgang(1)});
  // râu quân địch sờ ngoài cửa rồi bỏ đi
  const dich=smooth((v+.5)/.7)*(1-smooth((e+.1)/.8)),dx=lerp(620,0,dich);if(dich>0){kien(1990+dx,1010,3.1,{k:p.k,dir:-1,look:[.7,.1],mayN:.4,ham:.4+.3*abs(sin(s.t*7)),gat:.05+.05*sin(s.t*4),rauN:[36,-104,170+26*sin(s.t*10),-104+60*sin(s.t*7)],rauX:[62,-92,186+20*sin(s.t*9+1),-40+50*sin(s.t*8)],bong:0});for(let i=0;i<3;i++)goGo(1372,500+50*i,frac(s.t*1.4+i*.33)*.8,'#ffffff')}
  at(px,560+0*k,k*5+(zit?.02*sin(s.t*30)*dich:0),1);dot(0,0,pr+6,'#3a1a34');dot(0,0,pr,'#b9a8c8');path('M-70 94C-20 60 70 60 112-34C130 30 96 112 0 118C-30 118-50 110-70 94Z','#8a78a4');oval(-38,-50,40,22,'#e8dcf4',-.6);dot(34,10,13,'#8a78a4');dot(-30,40,9,'#8a78a4');done();
  if(v>0)shock(px,560,v,{r:300,c:'#fff0c0',w:20,dur:.5});
  // biển vắng nhà treo ngoài cửa; khe hé một con mắt
  if(o>-.1){const u=outBack((o+.1)/.4);at(1490,200,.08*sin(s.t*3)*(.4+.6*exp(-o)),u);line(-90,-300,-60,0,'#4a2030',7);line(90,-300,60,0,'#4a2030',7);done();tag(1490,235,'VẮNG NHÀ',{p:u,size:62,b:'#0f5a5f',r:.03*sin(s.t*3)})}
  if(e>.2){const u=smooth((e-.2)/.3);at(px-10,560-pr-4,0,1);oval(0,0,62,36*u,'#2a0a20');eye(6,0,27*u+.1,{look:[.8,.2*sin(s.t*5)],shut:e>.75&&e<.9?1:0,iris:'#2a1038'});done()}
  done();vignette(.34,p.toi)},
'tran-vao'(s){const p=CH,A={c:'#f0914a',c2:'#a8432f'},t1=s.on('Quân của Sáu',1.2,.4,inOut),b=s.on('bế đi',.8,.2),w=s.on('lũ kiến mới nở',1,.6,inOut);const be=s.on('từng phòng',1.4,.3,inOut),cy=lerp(lerp(lerp(330,560,t1),960,be),1060,w),cx=lerp(lerp(lerp(960,760,t1),760,be),1290,w),z=lerp(lerp(lerp(1.0,1.45,t1),1.4,be),1.75,w);camera(cx,cy,z);
  box(-900,-900,3800,1200,vgrad(-300,170,'#c02846','#ff7a4a','#ffd76a'));sun(1500,60,120,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});for(let i=0;i<12;i++){g.save();g.translate(-500+i*260,180);than(60+50*rand(i),900,mix('#8d1f48','#c5344a',rand(i)),{seed:i});g.restore()}
  matDat(p,170,{A:'#7a2f3a',B:'#4f1c38',C:'#2f1030'});matDat;box(-900,1560,3800,900,'#2f1030');box(-900,164,3800,16,'#e06a3f');g.save();g.drawImage(layer('catphu',2,2,()=>{}),0,0);g.restore();
  const H1=cong([[930,120],[940,330],[760,480],[600,560]]),H2=cong([[900,420],[1080,560],[1290,640]]),H3=cong([[640,600],[700,820],[560,1010]]),H4=cong([[1260,700],[1180,900],[1270,1060]]),HS=[H1,H2,H3,H4];HS.forEach(c=>ham(c,104));
  const P=[[560,590,250,125,1],[1330,660,270,130,2],[540,1060,300,140,3],[1290,1100,320,150,4]];P.forEach(q=>phong(q[0],q[1],q[2],q[3],{...A,seed:q[4]}));
  // con non trong phòng, vơi dần
  const voi=clamp((s.t-s.at('bế đi'))/(s.d-s.at('bế đi'))*1.1);P.forEach((q,j)=>{for(let i=0;i<11;i++){if(i/11<voi*(1.1-.12*j)-.05)continue;const x=q[0]-q[2]*.62+i*q[2]*.124,y=q[1]+q[3]*.55-(i%2)*30;j%2?nhong(x,y,.62,.3*(i%3-1)):auTrung(x,y,.55,{seed:i+j,rot:.1*(i%3-1),cuoi:-.6})}});
  // dòng quân đỏ chảy xuống, luồng bế gói trắng chạy ngược lên
  const vao=clamp((s.t+.3)/(s.at('từng phòng')+.6));HS.forEach((c,i)=>{const pp=clamp(vao*2.2-[0,.45,.8,1][i]);if(pp<=0)return;dan(c,{n:round(c.dai/38),s:.56,v:300,k:p.k,lan:-22,rong:10,p:pp,seed:i*7+1,loai:j=>j%9===4?'linh':''});if(b>0)dan(c,{n:round(c.dai/52),s:.56,v:210,k:p.k,lan:-24,dir:-1,rong:8,mang:()=>1,seed:i*5+3})});
  P.forEach((q,j)=>{const v=clamp(vao*2.4-[.5,.9,1.3,1.5][j]);for(let i=0;i<7*v;i++){const u=s.t*.5+i/7+j*.2,x=q[0]+q[2]*.66*sin(u*2.1+i),d=cos(u*2.1+i)>0?1:-1;conNgang(x,q[1]+q[3]*(.55+.05*(i%3)),.5,s.t*170+i*30,p.k,{dir:d,mang:i%2&&b>0?1:0})}
    for(let i=0;i<3;i++){const x=q[0]+q[2]*(.3+.17*i)*(j%2?1:-1);kien(x,q[1]+q[3]*.6,.46,{k:KHA.tim,look:[.5,-.4],mayN:-.5,cuoi:-.8,dir:j%2?-1:1,lun:3*sin(s.t*29+i),bong:0})}});
  // mặt đất: quân kéo tới
  for(let R=0;R<2;R++)hang(160+R*10,{n:12,s:.44,v:230,k:p.k,x0:-900,span:1840,seed:R*4+2});if(b>0)hang(172,{n:9,s:.46,v:210,dir:1,k:p.k,x0:950,span:1900,seed:12,mang:()=>1});
  // kiến mới nở: nhợt màu, ngơ ngác
  for(let i=0;i<3;i++){const N={...KHA.tim,dau:'#e8d8f4',nguc:'#d0bce4',bung:'#b09acb',chan:'#9a86b8',tat:'#ffffff'};const x=1170+i*120;kien(x,1186,.62,{k:N,look:[sin(s.t*2+i),-.5],cuoi:-.1,mayN:-.4,mat:1.25,bong:.2,lun:w>0?-18*abs(sin(s.t*5+i)):0})}
  done();vignette(.36,'#1c0620')},
'chua-lai'(s){const K=KHA.tim,m=s.on('mất gần hết',.7,.2),me=s.on('còn mẹ',1.3,.3,inOut),h=s.hit('còn mẹ'),l=s.on('sẽ đông lại',.9,.2),kc=s.on('hầu như',.8,.2);camera(lerp(960,1040,me),lerp(520,600,me),lerp(1.0,1.42,me));bg('#1f1440','#2f1c5a','#20123f');matDat(CH,-240,{A:'#3a2a6a',B:'#2a1a50',C:'#1a0f38',re:1});
  // giếng trời nhỏ rọi ánh chiều cuối
  phong(960,620,860,390,{c:'#5a4aa8',c2:'#352570',vien:'#b8a0ff',seed:5});ham(cong([[1500,-300],[1440,60],[1330,330]]),130,{c1:'#352570',c2:'#4a3a90'});g.save();fade(.55);poly([[1385,60],[1500,60],[1330,940],[760,940]],lgrad(1440,60,1000,940,'#ffb08a',alpha('#ffb08a',.02)));g.restore();glow(1430,120,260,'#ff9a6a',.5);
  path('M130 830C400 780 700 800 960 806C1240 800 1540 780 1800 826C1700 960 1300 1010 960 1010C600 1010 240 960 130 830Z','#7a68c8');path('M130 830C400 780 700 800 960 806C1240 800 1540 780 1800 826C1500 830 1240 836 960 838C700 836 400 830 130 830Z','#a492ea');
  // vỏ kén trống, dấu chân: con đã bị bế đi
  for(let i=0;i<9;i++){const x=250+i*165+40*rand(i);g.save();fade(.75);g.translate(x,850+34*rand(i+3));g.rotate(rand(i+7)-.5);path('M-34 0C-34-20 10-26 34-10L20-4L36 4C20 20-34 18-34 0Z','#d8ccf4');path('M34-10L20-4L36 4C10 10 0-2 34-10Z','#4a3a90');g.restore()}
  for(let i=0;i<14;i++){const u=frac(i/14+s.t*.035);g.save();fade(.6*sin(u*PI));dot(1340-420*u+30*sin(i+s.t),200+640*u,4+3*rand(i),'#ffd0b0');g.restore()}
  const rh=max(0,h-.9),x=1060;
  // quân đỏ bế con đi ngang, ngửi kiến chúa rồi thôi
  for(let i=0;i<4;i++){const T0=s.t+1.7-i*.75,dung=i===2?1.5:0,tt=T0<2.6?T0:max(2.6,T0-dung),X=-260+tt*420,ng=i===2&&T0>2.6&&T0<4.1;if(X<2300)kien(X,834+8*(i%2),1.0,{k:GIO.chieu.k,di:X/1.02,look:ng?[.4,-.8]:[.7,0],gat:ng?-.25:0,cuoi:.4,om:ng?null:()=>hangNgang(1),rauN:ng?[36,-104,120+16*sin(s.t*14),-150]:undefined})}
kienChua(x,850,1.35,{k:K,look:me>.2?[-.9,.5]:[.2,.3+.2*sin(s.t)],cuoi:me>.4?.9:-.5,gat:me>.2?-.16:.1+.03*sin(s.t*1.6),phong:1+.05*bump(h,.3,.7,.9,1.2)});
  // quả trứng mới
  if(h>.7){const u=outBack((h-.7)/.5);glow(672,840,150*u,'#fff0c0',.55+.15*sin(s.t*3));at(672,846-20*(1-u),-.1,u);oval(0,-22,40,27,'#fff6e0');path('M-40-22C-30 0 30 0 40-22C38 8-38 8-40-22Z','#e0c8d8');oval(-12,-32,14,6,'#ffffff');done()}
  // thợ sống sót bò về
  for(let i=0;i<4;i++){const u=outCubic((h+.4-i*.28)/1.6),X=lerp(-240-i*160,470-i*150,u);if(h>-.6)kien(X,870+(i%2)*26,.92,{k:K,di:X/.92,look:[.8,.3],cuoi:.8,mayN:-.2,lun:h>2?-8*abs(sin(s.t*5+i)):0})}
  for(let i=0;i<2;i++){const u=outCubic((h-i*.4)/1.8);if(h>0)kien(lerp(2200,1560+i*150,u),868+20*i,.92,{k:K,dir:-1,di:u*600,look:[.8,.3],cuoi:.8})}
  done();if(kc>0&&me<.5)tag(1500,250,'mẹ còn nguyên',{p:kc*(1-me*3),size:60,b:'#7a4ad0'});vignette(.45,'#0d0628')},
'hai-dao-quan'(s){const p=CH,K=p.k,B=KHA.ban,z=s.on('Mỗi bên',.7,.4,inOut),x=s.hit('xô nhau'),r=s.on('rồi thôi',.8,.35,inOut),q=s.hit('đại chiến');const gan=z*(1-r);
  if(gan<1){camera(960,540,lerp(1.1,1.0,s.p)*(1+1.6*gan));thamLa(p,'ng',{});
    // rễ cây chia ngã ba
    const R1=cong([[-300,300],[300,420],[860,540],[1000,560],[1500,300],[2250,-60]]),R2=cong([[2250,860],[1600,760],[1040,560],[900,560],[420,820],[-300,1130]]);for(const c of[R1,R2]){g.lineCap='round';g.save();g.translate(12,26);net(c,0,c.dai);pen(alpha('#12062e',.45),190);g.restore();net(c,0,c.dai);pen('#6a2446',180);net(c,0,c.dai);pen('#a83a4f',128);g.save();g.translate(-6,-34);net(c,0,c.dai);pen('#d96a55',26);g.restore()}
    // hai đoàn: trước ngã ba thì chững lại, sau thì ai về đường nấy
    const L1=cong([[-300,300],[300,420],[800,530]]),L2=cong([[2250,860],[1600,760],[1110,590]]),O1=cong([[-300,300],[300,420],[700,520],[840,600],[420,820],[-300,1130]]),O2=cong([[2250,860],[1600,760],[1180,610],[1090,520],[1500,300],[2250,-60]]);
    if(r<.3){const pp=clamp(.45+s.t*.32);dan(L1,{n:30,s:.66,v:q>-.4?60:220,k:K,rong:36,p:pp,seed:3,loai:i=>i%6===2?'linh':''});dan(L2,{n:30,s:.66,v:q>-.4?60:220,k:B,rong:36,p:pp,seed:5,loai:i=>i%6===2?'linh':''})}else{dan(O1,{n:46,s:.66,v:260,k:K,rong:30,seed:3,loai:i=>i%6===2?'linh':''});dan(O2,{n:46,s:.66,v:260,k:B,rong:30,seed:5,loai:i=>i%6===2?'linh':''})}
    const dg=.9+.1*sin(s.t*12);for(let i=0;i<4;i++){const y=470+i*56,day=18*max(0,sin(s.t*7+i));kienTren(872+day-(r>.3?14:0),y,.12,.72,{k:K,loai:'linh',look:[.7,0]});kienTren(1048-day+(r>.3?14:0),y+16,PI+.12,.72,{k:B,loai:'linh',look:[.7,0]})}done()}
  if(gan>0){g.save();fade(smooth(gan*1.6));const xo=x>-.15?[0,.55,1.1].reduce((a,t0)=>a+bump(x+.15,t0,t0+.13,t0+.16,t0+.42),0):0,sh=xo>.7?shake(9):[0,0];bg('#ffd76a','#ff7a4a','#c02846');camera(960+sh[0],560+sh[1],lerp(1.3,1.02,gan));sun(960,430,210,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});for(const d of[-1,1])for(let i=0;i<5;i++){g.save();g.translate(960+d*(330+i*190),930);than(90+60*rand(i),1200,mix('#8d1f48','#c5344a',i/6),{seed:i});g.restore()}canhNgang(-300,2300,900,260,p.gan,{reu:p.reu,seed:12});
     for(const d of[-1,1]){const k=d<0?K:B;for(let i=0;i<3;i++)kien(960+d*(760+i*230),900-4*i,1.15,{k,dir:-d,loai:i%2?'linh':'tho',look:[.8,-.2],cuoi:-.2,gat:-.1+.07*sin(s.t*9+i),lun:-8*abs(sin(s.t*7+i))});
       const X=960+d*(lerp(520,410,xo));kien(X,930,2.25,{k,dir:-d,loai:'linh',look:[.8,.0],mayN:.75,lid:.2,ham:.15+.5*(1-xo)*(.5+.5*sin(s.t*10+d)),gat:.05+.16*xo,cuoi:-.8,nang:.05,di:X*.4})}
     for(const t0 of[0,.55,1.1]){const u=x+.02-t0;burst(960,650,u,{n:12,r:230,c:['#ffffff','#ffe45e'],size:14,dur:.45})}done();g.restore()}
  tag(960,130,'lính canh ngã ba',{p:s.on('lính canh',.5,.1)*(1-r*3),size:64,b:'#541440'});vignette(.32,p.toi)},
});

// ==== src/50-mua.js
// ===== MƯA, LẠC, VÒNG KHÉP (45–54)
KZ.enter({'mua':{type:'flash',len:.4},'mat-duong':{type:'wipe',dir:'right',len:.6},'gap-duoi':{type:'cut'},'vong-khep':{type:'cut'},'vong-xoay-chet':{type:'zoom',x:960,y:540,len:.8},'beebe':{type:'push',dir:'left',len:.6},'khong-re':{type:'cut'},'con-met':{type:'iris',x:960,y:540,len:.6}});
const DM=GIO.dem;
// Sáu và đồng đội ban đêm: vẫn đỏ để nhận ra, bóng ngả lam
const KD={dau:'#ff7a5e',nguc:'#c22f52',bung:'#4a1650',chan:'#331046',tat:'#c8f4ff',vien:'#8fe6ff',ham:'#200a34',mieng:'#6a1838',nga:'#e8e6ff'};
// đất ướt soi bóng: vẽ lại nhân vật lật ngược, mờ
function soiBong(y,a,ve){g.save();g.beginPath();g.rect(-3000,y,9000,900);g.clip();g.translate(0,2*y);g.scale(1,-1);fade(a);ve();g.restore();for(let i=0;i<9;i++){g.save();fade(.22);box(-1500+frac(rand(i)+T*.012)*4600,y+16+i*22,260+200*rand(i+4),4,'#bff4ff',2);g.restore()}}
// mặt đường xa lộ mùi bẻ cong: tâm (960,cy), k 0=thẳng 1=vòng
function duongBe(k,R=330){const n=60,L=TAU*R,o=[];const kk=max(k,.002),r=R/kk,a0=PI/2;for(let i=0;i<=n;i++){const u=(i/n-.5)*L,a=u/r;o.push([960+r*sin(a)*1.16,540+R*k-r*(1-cos(a))*-1*-1+ (0)])}for(let i=0;i<o.length;i++){const u=(i/n-.5)*L,a=u/r;o[i]=[960+r*sin(a)*1.16,540+R*k-r*(1-cos(a))]}return cong(o,4)}
KZ.film({
'mua'(s){const p=MUA,g1=s.on('Giọt lớn',.7,.35,inOut),h=s.hit('Rồi trời')-.25,b=s.on('Nhưng đáng sợ',.7,.3,inOut),r=s.on('bốn tới sáu',.7,.2),n=s.on('đứa nhỏ nhất',.6,.2),tr=s.on('rửa trôi',2.2,.9,clamp);
  if(b<1){const sh=h>0&&h<.5?shake(16*(1-h*2)):[0,0];camera(960+sh[0],540+sh[1],lerp(1.08,1.0,g1)+.07*g1*s.p);rung(p,{y:840,dx:400+s.t*12,nang:.25});if(g1<1)muaRoi({n:90,a:.5*(1-g1)});
    // giọt đầu đập xuống ngay trước mũi Sáu
    if(g1<1){g.save();fade(1-g1);const y=min(840,lerp(-260,840,clamp((s.t+.35)/.62))),bep=h>0?clamp(h/.12):0;hang(850,{n:4,s:.7,v:120,k:p.k,x0:-300,span:900,seed:4});kien(620-90*outCubic(h/.4),846-90*sin(clamp(h/.6)*PI),1.9,{k:p.k,sau:1,look:h<0?[.7,-.9]:[.8,.1],mayN:-.5,cuoi:h<0?0:-.7,ham:.7,nang:.3*bump(h,0,.15,.4,.8),rot:-.12*sin(clamp(h/.6)*PI)});if(h<.12)giot(1050,y-120*(1-bep),150,{bep});toe(1050,844,h,{r:420,n:22});for(let i=0;i<5;i++){const u=frac(s.t*.9+i*.21),x=[1500,240,1750,1300,420][i]+80*sin(floor(s.t*.9+i*.21)*3+i);if(s.t>.7){if(u<.3)giot(x,lerp(-100,860,u/.3),62);else toe(x,866+20*(i%3),(u-.3)*1.1,{r:170})}}
       // vài đứa bị hất tung
       for(let i=0;i<4;i++){const u=(h-.03)/1.1;if(u>0&&u<1)conTren(1050+(i-1.5)*330*u,830-620*sin(u*PI)*(.6+.2*i),u*9*(i%2?1:-1),.8,s.t*400,p.k)}g.restore()}
    // đứng hình: giọt lơ lửng cạnh đứa nhỏ nhất
    if(g1>0){g.save();fade(g1);box(-200,-200,2400,1500,alpha('#5b8fb0',.35));for(let i=0;i<26;i++){const z=.3+.7*rand(i);giot(rand(i+3)*1900,frac(rand(i+9)+s.t*.03)*1000,16+34*z,{c:'#9fd8ee'})}const U=92,R=2.5*U,dq=s.hit('Nhưng đáng sợ')+.42,yy=lerp(150,470,smooth((s.t-s.at('Giọt lớn'))/(s.at('Nhưng đáng sợ')-s.at('Giọt lớn'))))+max(0,dq)*max(0,dq)*2600;glow(1190,yy,480,'#e6f8ff',.5);giot(1190,yy,R/ .94,{c:'#6ac4ea',bep:-.06+.05*sin(s.t*5)});
       // trong giọt nước là rừng lộn ngược
       clip(()=>g.arc(1190,yy+8,R*.7,0,TAU),()=>{g.save();fade(.35);for(let i=0;i<7;i++)poly([[980+i*70,yy+240],[1010+i*70,yy+240],[1000+i*64,yy-170],[990+i*64,yy-170]],'#1f5f86');g.restore()});
       const het=1-s.on('Nhưng đáng sợ',.25,.75);const y0=842;kien(500,y0,3*U/330,{k:p.k,loai:'nho',look:[.8,-.75],mayN:-.5,cuoi:-.5,nang:.12,ham:.4,lun:2*sin(s.t*30)});
       const th=(x,mm,u)=>{if(u<=0)return;const w=mm*U,x0=x-w/2;box(x0-14,878,(w+28)*outCubic(u),58,'#fff4d6',8);for(let i=0;i<=mm;i++)if(i/mm<=u)line(x0+i*U,880,x0+i*U,914,'#2c5a86',5)};th(1190,5,r);th(490,3,n);for(const q of[-R,R])if(r>.5)line(1190+q,yy+40,1190+q,872,alpha('#fff4d6',.7),4);tag(1190,998,'4–6 mm',{p:r*het,size:62,b:'#1f5f86'});tag(490,998,'3 mm',{p:n*het,size:62,b:'#f2245f'});g.restore()}
    done()}
  // nhìn từ trên: nước cuốn vệt mùi
  if(b>0){clip(()=>g.arc(1190,760,1560*b,0,TAU),()=>{camera(lerp(900,1010,s.p),540,1.12);thamLa(p,'mu',{});const c=cong([[-200,300],[250,420],[620,560],[980,540],[1330,640],[1700,600],[2200,800]]);luongDat(c,p,170,1);
     for(let i=0;i<16;i++){const u=i/16,a=1-clamp((tr*1.5-u*.55-.1*rand(i))*2.2),q0=c.dai*u,m=q0+c.dai/32,q=diem(c,m);if(a>0)soiMui(c,{col:p.mui,w:30*a+4,from:u,p:u+1/16.5,dam:a,hat:0});if(a<1){const v=1-a;for(let j=0;j<4;j++){g.save();fade(.6*(1-v)+.12*(1-tr));blob(q[0]+150*v*(rand(i+j*7)-.2),q[1]+210*v*(.4+rand(i*3+j)),30+44*v,p.mui,{seed:i+j});g.restore()}}}
     // màng nước chảy chéo
     g.save();fade(.16+.34*tr);for(let i=0;i<9;i++){const y=-200+i*170+frac(s.t*.35)*170;smoothPts([[-300,y],[300,y+130],[800,y+70],[1300,y+210],[2300,y+160]],false);pen(i%2?'#bfe8f8':'#7fc4e0',34+20*sin(i*2))}g.restore();
     dan(c,{n:15,s:.86,v:36,k:p.k,rong:46,seed:4});kienTren(980,540,.3+.7*sin(s.t*2.2)*tr,1.25,{k:p.k,sau:1,look:[.4,.6*sin(s.t*3)],di:s.t*30});
     for(let i=0;i<13;i++){const u=frac(s.t*.8+rand(i)),x=rand(i+floor(s.t*.8+rand(i))*3)*1900,y=rand(i*5+floor(s.t*.8+rand(i)))*1080;g.save();fade((1-u)*.9);ring(x,y,20+150*u,'#e6f8ff',8*(1-u)+1);ring(x,y,8+80*u,'#e6f8ff',5*(1-u)+1);g.restore();if(u<.12)giot(x,y,54,{c:'#a8e4f8'})}done();muaRoi({n:40,a:.3,L:200})});if(b<1)ring(1190,760,1560*b,'#dff4ff',18)}
  vignette(.3,p.toi)},
'mat-duong'(s){const l=s.on('Nhưng lần này',1.3,.3,inOut),c=s.on('bị cắt khỏi',1.2,.4,inOut),q=clamp(s.t/s.d);camera(lerp(1010,960,l),lerp(640,530,l),lerp(1.32,.98,l));const n=smooth(q*1.5-.35),p=MUA;
  doiGio(MUA,DM,n,P=>{rung(P,{y:700,dx:1400,nang:.35})});const D=mix(MUA.dat,DM.dat,n),D2=mix(MUA.dat2,DM.dat2,n),W1=mix('#5fa8cc','#1d5a98',n),W2=mix('#2f6f9c','#0c2c62',n);
  // bờ bên kia: đoàn chính đi xa dần, nhỏ dần
  box(-300,690,2600,120,D2);for(let R=0;R<2;R++)hang(712+R*20,{n:15,s:lerp(.42,.3,c),v:150,k:mixK(mixK(MUA.k,KD,n),{dau:D2,nguc:D2,bung:D,chan:D,tat:D2,vien:D2,ham:D,mieng:D,nga:D2},.42),x0:-300-0*c,span:2600,seed:3+R*7,lech:8,mang:i=>i%4===1?1:0});
  // vũng nước loang ra
  const y0=lerp(905,742,smooth(q*1.35));path(`M-400 ${y0}C100 ${y0-14} 500 ${y0+16} 960 ${y0}C1400 ${y0-14} 1800 ${y0+12} 2400 ${y0}V1400H-400Z`,vgrad(y0,1100,W1,W2));for(let i=0;i<15;i++){g.save();fade(.35);box(-200+frac(rand(i)+s.t*.015)*2300,y0+10+rand(i+4)*(1080-y0),120+200*rand(i+8),5,'#e6f8ff',3);g.restore()}for(let i=0;i<9;i++){const u=frac(s.t*.9+rand(i)),x=rand(i+floor(s.t*.9+rand(i)))*1920,y=y0+30+rand(i+7)*230;g.save();fade((1-u)*.8*(1-n*.6));g.beginPath();g.ellipse(x,y,20+110*u,5+24*u,0,0,TAU);pen('#e6f8ff',5);g.restore()}
  // cồn đất có cây nấm làm ô
  path('M330 1010C420 880 640 836 960 836C1290 836 1500 880 1600 1010C1400 1050 560 1050 330 1010Z',D2);path('M330 1010C480 950 700 930 960 930C1290 930 1480 960 1600 1010C1400 1050 560 1050 330 1010Z',D);g.save();fade(.35);oval(960,1030,640,26,'#e6f8ff');g.restore();
  g.save();g.translate(1010,868);g.scale(1,1);path('M-52 0C-40-160-50-280-60-400H70C60-280 50-160 70 0Z','#f0e6da');path('M10 0C20-160 20-280 20-400H70C60-280 50-160 70 0Z','#b8a8c8');path('M-600-380C-560-660-260-760 10-760C290-760 580-650 610-380C420-440-420-440-600-380Z',mix('#e8506a','#8a3f9a',n));path('M610-380C580-650 290-760 10-760C330-660 420-520 380-420C470-414 550-400 610-380Z',mix('#a82a5a','#4a2478',n));path('M-600-380C-420-440 420-440 610-380C420-330-420-330-600-380Z',mix('#ffd9c0','#a88ad0',n));for(let i=0;i<17;i++)line(-480+i*61,-392+8*sin(i),-20+i*3,-372,alpha('#8a4a6a',.45),5);for(const [x,y,r] of[[-330,-560,52],[-90,-660,40],[150,-590,58],[380,-520,36]])oval(x,y,r,r*.62,'#ffe6d0');for(let i=0;i<9;i++){const u=frac(s.t*.8+rand(i+2)),x=-590+i*148;giot(x,-372+u*u*520,15,{c:'#bfe8f8'})}g.restore();
  // nhóm của Sáu
  const nh=[[455,968,.66],[640,930,.82],[1420,938,.78],[1570,980,.6]];nh.forEach((u,i)=>kien(u[0],u[1],u[2],{k:mixK(MUA.k,KD,n),dir:i<2?1:-1,ngui:l<.4?.7+.3*sin(s.t*3+i):0,look:l>.5?[.5,-.7]:[.4,.7],cuoi:l>.5?-.7:0,mayN:-.4,lun:2*sin(s.t*22+i)*(l<.5)}));
  kien(925,926,1.42,{k:mixK(MUA.k,KD,n),sau:1,look:l>.4?[-.7,-.5]:[.4,.6],ngui:l<.3?.8:0,gat:l>.4?-.16:0,cuoi:l>.4?-.9:.2,mayN:-.5,nang:.2*l,bat:l>.6?{0:[128,-110+22*sin(s.t*9)]}:{}});
  done();if(n<.95)muaRoi({n:80,a:.42*(1-n)});tienCanh(n>.5?DM:MUA,{trai:0,phai:0,tren:1});vignette(.35,'#071230')},
'con-di-truoc'(s){const a=s.on('bám theo đứa',.7,.2),k=s.on('Khổ nỗi',3.4,.1,inOut),h=s.hit('bám theo đứa'),S=1.55,G=520,Y=800,X0=520;const V=70,cx=lerp(X0+lerp(60,250,smooth(s.t/2.4)),X0+G*5.1,k),z=lerp(lerp(1.75,1.35,smooth(s.t/2.4)),1.08,k*(2-k)>1?1:k);camera(cx,lerp(600,590,k),z);
  const p={...DM,sky:['#3a8fb0','#1f5a92','#122a66']};g.save();g.translate(cx-960,0);rung(p,{y:Y,dx:cx*.55+s.t*V*.5,sx:1300});moon(1420,200,72,{c:'#e8f4ff'});glow(1420,200,300,'#bfe8ff',.4);g.restore();
  // mặt đất ướt soi bóng
  box(-600,Y+4,6000,700,vgrad(Y,1150,'#1f5a86','#0a1f4a'));
  const ve=()=>{for(let i=-1;i<8;i++){const x=X0+i*G;if(abs(x-cx)>960/z+420)continue;const la1=i===0;kien(x,Y,S*(la1?1.04:.96+.05*(i%2)),{k:KD,sau:la1,di:s.t*V+i*23,look:[.75,.05+.1*sin(s.t+i)],cuoi:la1?(h>0?.7:-.4):.8,mayN:la1&&h<0?-.45:.1,lid:la1?0:.18,bong:0,rauN:la1&&h<-.3?[36,-104,124+30*sin(s.t*7),-70+60*sin(s.t*5)]:[36,-104,118+4*sin(s.t*8+i),-84+8*sin(s.t*6+i)],rauX:la1&&h<-.3?[62,-92,150+20*sin(s.t*6),-80+60*cos(s.t*6)]:[62,-92,136,-52+8*sin(s.t*7+i)]})}};
  soiBong(Y+4,.32,ve);ve();for(let i=-1;i<8;i++){const x=X0+i*G+232,u=frac(s.t*.8+i*.3);if(i>=0&&(i>0||h>0)&&abs(x-cx)<1200){g.save();fade((1-u)*.8);ring(x,Y-170,14+46*u,'#ffe45e',6);g.restore()}}
  // giọt đọng rơi từ lá
  for(let i=0;i<8;i++){const u=frac(s.t*.6+rand(i)),x=cx-900+i*240;giot(x,-60+u*u*900,14,{c:'#bff4ff'})}
  done();if(a>0&&k<.2)tag(1330,190,'luật cuối: theo đứa trước',{p:a*(1-k*5),size:58,b:'#5a3fd0'});vignette(.4,'#050f30')},
'gap-duoi'(s){const m=s.hit('vệt mùi mới tinh'),j=s.hit('Nó mừng'),t=s.on('bám theo ngay',1.9,.1,inOut),e=s.hit('Đó là'),en=s.on('Đó là',.5,.1);
  // một thế giới nhìn từ trên; mở đầu dí sát con đầu hàng, rồi máy bay lên
  const c=vongKin(960,540,620,330,{seed:2,lac:.05}),D=c.dai,hd=lerp(.79,1.0,clamp((s.t-0)/s.at('bám theo ngay')*.35+t*.65)),H0=diem(c,D*(hd%1)),z=lerp(3.3,1.0,t);camera(lerp(H0[0]+40,960,t),lerp(H0[1],540,t),z,lerp(-.25,0,t));const P={...DM,mui:'#ffe45e'};thamLa(P,'vk',{});luongDat(c,P,130,.9);
  const dd=lerp(.12,1,t);soiMui(c,{col:P.mui,w:24,p:hd,dam:lerp(.55,.85,t)});
  // vệt mới tinh trước mũi: chính là vệt của đuôi đoàn
  soiMui(c,{col:'#ffe45e',w:26,from:0,p:.12,dam:.95});if(m>-.4){const q=clamp((m+.4)/.6);soiMui(c,{col:'#ffe45e',w:28,from:hd,p:lerp(hd,1,q),dam:q})}
  const n=26;for(let i=1;i<n;i++){const u=hd-i*.0352;if(u<.12)continue;const q=diem(c,D*u);kienTren(q[0],q[1],q[2]+.08*sin(s.t*4+i),.82,{k:KD,di:s.t*110+i*17,look:[.7,0],sau:i===4,loai:i%9===5?'linh':'tho'})}
  // cái đuôi: con cuối hàng
  {const q=diem(c,D*.125);kienTren(q[0],q[1],q[2],.86,{k:KD,di:s.t*110,look:[.7,0]});if(en>0){g.save();fade(en);ring(q[0]-70*cos(q[2]),q[1]-70*sin(q[2]),86+10*sin(s.t*6),'#ff5a8a',9);g.restore()}}
  const nay=j>0&&j<1.3?abs(sin(j*9))*.16:0;kienTren(H0[0],H0[1],H0[2]+(m<0?.35*sin(s.t*3):.12*sin(s.t*14)*(j>0&&j<1.3?1:0)),.98+nay,{k:KD,di:s.t*150,look:[.8,0],mat:1,ngo:m<0?.3*sin(s.t*2.4):0});
  if(m>0)glow(H0[0]+70*cos(H0[2]),H0[1]+70*sin(H0[2]),90,'#ffe45e',.6*(1-t)+.2);if(j>0)for(let i=0;i<4;i++){const u=frac(j*.7+i*.25);if(j<2.2){g.save();fade(sin(u*PI)*(1-t));at(H0[0]+60*cos(i*2+1),H0[1]-30-70*u,.3*sin(u*6+i),.42);path('M0 34C-60-10-40-50-14-42C-4-38 0-28 0-22C0-28 4-38 14-42C40-50 60-10 0 34Z','#ff7a9a');done();g.restore()}}
  done();if(en>0){const qd=diem(c,D*.125);callout(960,540,qd[0]-70*cos(qd[2]),qd[1]-70*sin(qd[2]),'đuôi của chính mình',{p:en,size:60,b:'#f2245f'})}vignette(.45,'#050f30')},
'vong-khep'(s){const h=s.hit('Vòng đã khép'),a=clamp((s.t-.6)/(s.at('Cái luật')-.6)),b=s.on('Cái luật',.8,.3,inOut),w=s.on('giờ thành',1.25,.2,inOut),wh=s.hit('cái bẫy');
  camera(960,540,lerp(1.0,1.16,s.p*(1-b))+0*w,.05*sin(s.t*.5)*(1-b)+.0);const nen=b*(1-w);thamLa(DM,'vk',{});if(nen>0){g.save();fade(nen);thamLa(SG,'c',{});g.restore()}
  const c=b>0?duongBe(b<1?1-b:w,330):vongKin(960,540,383*lerp(1.5,1,smooth(s.t/2)),330,{seed:2,lac:.05*(1-a)});const mu=mix('#ffe45e','#ff9a3d',w),M=b<1?b*(1-w):1-w*.0;
  const P=nen>.5?SG:DM;glow(960,540,620,'#ffb03a',.35*a*(1-b)+.4*w);luongDat(c,P,lerp(130+90*a,270,b),1);
  soiMui(c,{col:mu,w:lerp(16+50*a,54,b),dam:lerp(.5+.5*a,1,b),sp:120});if(!b)for(let i=1;i<4;i++){const x=clamp(a*3.2-i+.6);soiMui(c,{col:'#ffe45e',w:10+26*i*a,dam:.35*x,hat:0,sp:200})}
  if(b>0){for(const l of[-95,95]){const q=c.map(z=>z);g.save();fade(b);g.setLineDash([44,34]);g.lineDashOffset=-s.t*60;g.beginPath();for(let i=0;i<=80;i++){const z=diem(c,c.dai*i/80);g.lineTo(z[0]+cos(z[2]+PI/2)*l,z[1]+sin(z[2]+PI/2)*l)}pen('#fffbd0',10);g.restore()}}
  const kk=mixK(KD,SG.k,nen);for(const l of b>0?[-52,0,52]:[-26,26])dan(c,{n:b>0?22:26,s:.62,v:l===0&&b>0?-0+190:180+120*a,dir:1,k:nen>.5?SG.k:KD,rong:12,lan:l,seed:l+90,loai:i=>i%9===4?'linh':'',mang:i=>nen>.5&&l===0?1+i%4:0});
  if(h>-.1&&h<1.2){const q=diem(c,0);shock(q[0],q[1],h,{r:420,c:'#ffe45e',w:36});burst(q[0],q[1],h,{n:20,r:300,c:['#ffe45e','#ffffff']})}
  // bẫy sập: hàm răng khép quanh vòng
  if(wh>-.25){const u=outBack((wh+.25)/.32),r=lerp(900,585,u);g.save();for(let i=0;i<22;i++){const t=i/22*TAU;g.save();g.translate(960+cos(t)*r*1.16,540+sin(t)*r);g.rotate(t+PI);poly([[0,-52],[86,0],[0,52]],i%2?'#dfe8ff':'#a8b8e0');g.restore()}g.beginPath();g.ellipse(960,540,(r+36)*1.16,r+36,0,0,TAU);pen('#5a6aa8',84);g.beginPath();g.ellipse(960,540,(r+18)*1.16,r+18,0,0,TAU);pen('#8a9ad0',14);g.restore();if(wh>.05)shock(960,540,wh-.05,{r:900,c:'#ffffff',w:26})}
  done();if(!b)tag(960,540,'càng đông, càng đậm',{p:s.on('Mùi càng đậm',.5,.1),size:58,b:'#5a3fd0'});vignette(.42,'#050f30')},
'vong-xoay-chet'(s){const k=s.on('Bị tách',1,.2,inOut),f=clamp((s.t-s.at('kiệt sức')+1)/3);bg('#2a0a3a');const as=.35+s.t*.17,sx=960+cos(as)*480*1.12,sy=540+sin(as)*480,kz=s.on('Bị tách',2.0,.1,inOut);camera(lerp(960,sx,kz),lerp(540,sy,kz),lerp(lerp(1.45,1.02,outCubic(s.t/3)),2.25,kz),-.05*s.t-kz*.35);
  // đất nung đỏ quanh tâm đen, rãnh mòn xoắn ốc
  dot(960,540,1500,rgrad(960,540,60,1300,'#12041f','#4a1040','#a82a4a','#e8604a','#8a2050','#2a0a3a'));g.save();fade(.5);for(let j=0;j<5;j++){g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU*1.6+j*TAU/5+s.t*.35,r=150+i*11;g.lineTo(960+cos(a)*r*1.12,540+sin(a)*r)}pen(j%2?'#ffb03a':'#ff6a4a',16)}g.restore();
  for(let i=0;i<60;i++){const a=rand(i)*TAU+s.t*.3,r=180+900*rand(i+5);g.save();fade(.5);line(960+cos(a)*r*1.12,540+sin(a)*r,960+cos(a+.09)*r*1.12,540+sin(a+.09)*r,'#ffd08a',4);g.restore()}
  const K={dau:'#ff8a5a',nguc:'#e0383f',bung:'#3a0a34',chan:'#2a0728',tat:'#ffe6b8',vien:'#ffc07a',ham:'#1a0418',mieng:'#5a1030',nga:'#fff0d0'};
  for(let R=0;R<8;R++){const r=205+R*92,n=round(r*TAU/74),v=120-R*7,om=v/r;for(let i=0;i<n;i++){if(rand(i*3+R*17)<.1)continue;const nga=rand(i*7+R*13)<.045*(.3+f),a=(nga?0:s.t*om)+(i+.4*rand(i+R*40))/n*TAU,rr=r+16*(rand(i+R*9)-.5);const x=960+cos(a)*rr*1.12,y=540+sin(a)*rr;if(nga){g.save();g.translate(x,y);g.scale(1,-1);conTren(0,0,-a,.6,0,{...K,dau:'#8a4a5a',nguc:'#6a2a48',tat:'#a87a8a'});g.restore();continue}conTren(x,y,atan2(cos(a),-sin(a)*1.12),.6+.06*(R%2),s.t*v/.6+i*31,K,{loai:(i*5+R)%17===3?'linh':''})}}
  glow(960,540,260,'#12041f',.95);dot(960,540,120,'#0a0216');
  dim(.34*kz,'#1a0420');
  // xác kiến co chân nằm lại, dòng chảy vẫn tràn qua; Sáu ở vòng giữa
  const nam=(a,r,u,sd)=>{const x=960+cos(a)*r*1.12,y=540+sin(a)*r,F=[[26,30],[4,34],[-22,30],[26,-30],[4,-34],[-22,-30]],X={...K,dau:mix(K.dau,'#7a5a7a',.62*u),nguc:mix(K.nguc,'#5a3a5a',.62*u),bung:mix(K.bung,'#3a2a4a',.5*u),tat:mix(K.tat,'#8a7a9a',.6*u)};softShadow(x,y+8,80,40,.5);kienTren(x,y,a+PI/2+sd*u,.98,{k:X,feet:u>.1?F.map((f,i)=>[lerp(CHANG[i][0],f[0],u),lerp(CHANG[i][1],f[1],u)]):null,shut:u>.4?1:0,look:[.3,.4],di:u>.1?0:s.t*90});if(u>=1)line(x-0,y-0,x,y,'#000000',.01)};
  if(kz>0){nam(1.02,540,1,.8);nam(1.30,430,1,-.6);nam(1.58,535,1,.5);nam(1.80,440,1,2.2);const tk=s.at('kiệt sức')-.1,u=smooth((s.t-tk)/.6);nam(.35+min(s.t,tk+.2)*.17+.27,480,u,.5)}
  {glow(sx,sy,150,'#ffe45e',.4+.1*sin(s.t*4));kienTren(sx,sy,atan2(cos(as),-sin(as)*1.12)+.05*sin(s.t*5),1.2,{k:K,sau:1,di:s.t*110,look:[.5,.3],lid:.25+.35*f})}
  done();if(k<1)tag(960,540,'VÒNG XOÁY CHẾT',{p:s.on('vòng xoáy chết',.5,.15)*(1-k),size:92,b:'#0a0216',r:-.03});vignette(.55,'#0a0216')},
'beebe'(s){const m=s.on('đo được một vòng',2.6,.3,clamp),g2=s.on('Mỗi con',.8,.2,inOut),n=s.on('ba trăm bảy mươi',1.1,.3),h=s.on('hai tiếng rưỡi',.6,.4),bb=s.hit('nhà tự nhiên học');camera(lerp(1060,960,smooth(s.t/2)),lerp(560,540,smooth(s.t/2)),lerp(1.22,1.02,smooth(s.t/5)));giay();const I='#4a2a3a',I2='#8a5a3a';
  // tranh ký hoạ: bụi tre, khúc gỗ, sông
  path('M-200 860C200 800 420 930 760 890C1100 850 1300 960 1700 900C1900 870 2100 900 2200 900V1400H-200Z','#a8c8b8');for(let i=0;i<9;i++)curve(-100+i*240,960+30*(i%2),0+i*240,940+30*(i%2),90+i*240,964+30*(i%2),'#5f8f9a',6);
  for(let i=0;i<11;i++){const x=1330+i*42+10*rand(i),hh=420+160*rand(i+3);line(x,560,x+14*sin(s.t+i),560-hh,i%2?'#8fa85a':'#6f8a4a',20);for(let j=1;j<7;j++)line(x-11,560-hh*j/7,x+11,560-hh*j/7,I2,4);g.save();g.translate(x+12*sin(s.t+i),560-hh);g.rotate(-1.2+rand(i)*2);la(120,'#7f9a4a',{rong:.2});g.restore()}
  g.save();g.translate(330,430);g.rotate(-.12);box(-250,-62,520,124,'#a8744a',50);box(-250,10,520,52,'#855538',40);oval(262,0,34,62,'#e0b080');ring(262,0,30,'#a8744a',6);for(let i=0;i<6;i++)line(-200+i*70,-30+18*(i%2),-150+i*70,-30+18*(i%2),'#6a4030',6);g.restore();
  for(let i=0;i<6;i++){g.save();g.translate(700+i*95,250+30*sin(i));g.rotate(-PI/2+(i-2.5)*.2);la(150+60*rand(i),mix('#8fa85a','#c9a85a',rand(i)));g.restore()}
  // vòng kiến 370 mét luồn qua tất cả
  const c=cong([[960,800],[620,812],[300,700],[170,560],[260,360],[480,300],[760,390],[1010,330],[1330,300],[1610,380],[1700,560],[1560,740],[1260,800],[960,800]],16);net(c,0,c.dai);pen('#fff4dc',74);g.save();g.setLineDash([18,14]);net(c,0,c.dai);pen(I2,6);g.restore();
  dan(c,{n:64,s:.46,v:70,k:{dau:'#8a3a3a',nguc:'#6a2434',bung:I,chan:I,tat:'#c98a6a',vien:'#c98a6a',ham:I},rong:9});
  // thước dây đỏ chạy theo vòng, đầu thước là tay nhà nghiên cứu
  if(m>0&&g2<1){const q=diem(c,c.dai*m);g.save();fade(1-g2);net(c,0,c.dai*m);pen('#fff4dc',20);net(c,0,c.dai*m);pen('#e8443f',12);line(q[0],q[1],q[0],q[1]-96,'#4a2a3a',7);poly([[q[0],q[1]-98],[q[0]+64,q[1]-76],[q[0],q[1]-54]],'#e8443f');g.restore();}
  const wq=diem(c,c.dai*clamp(m)),fx=640,fy=905,nh2=m>0&&m<1?clamp((wq[0]-640)/700,-1,1):.5;const mu=()=>{path('M-118-190C-70-232 72-232 122-190C64-174-60-174-118-190Z','#d8b878');path('M-66-196C-70-272 70-272 70-196C34-208-30-208-66-196Z','#ecd6a0');box(-66,-214,136,16,'#8a5a3a',4)};
  folk(0,fx,fy,1.75,{pose:'stand',dir:nh2<0?-1:1,c:{hair:'#5a3a2a',top:'#b8925a'},hat:mu,look:[abs(nh2),m>0?clamp((wq[1]-650)/260,-.8,.8):.5],smile:.8,rh:[70,-46+8*sin(s.t*9)*(m>0&&m<1?1:0)],hold(){dot(8,8,26,'#e8443f');dot(8,8,13,'#fff4dc')}});
  if(g2>0){at(1090,530,0,outBack(g2));dot(6,10,150,alpha('#4a2a3a',.3));dot(0,0,146,'#b8743f');dot(0,0,126,'#fffaf0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*104,sin(a)*104,cos(a)*118,sin(a)*118,I,i%3?5:9)}const u=smooth((s.t-s.at('Mỗi con'))/(s.d-s.at('Mỗi con')-.4))*2.5;path(`M0 0L0 -110A110 110 0 ${u>6?1:0} 1 ${110*sin(u/12*TAU)} ${-110*cos(u/12*TAU)}Z`,'#e8443f66');line(0,0,62*sin(u/12*TAU),-62*cos(u/12*TAU),I,13);line(0,0,98*sin(u*TAU),-98*cos(u*TAU),'#e8443f',8);dot(0,0,12,I);done()}
  done();tag(1480,150,'William Beebe, Guyana',{p:s.on('nhà tự nhiên học',.5,.1)*(1-g2),size:50,b:'#5f7a4a'});tag(1090,900,'gần 370 mét',{p:n,size:72,b:'#e8443f'});tag(1090,745,'2,5 giờ một vòng',{p:h,size:58,b:'#4a2a3a'});vignette(.3,'#5a3010')},
'ca-dem'(s){const a=s.at('Nửa đêm'),b=s.at('Sang sáng'),n=smooth((s.t-a+.7)/1.1),r=smooth((s.t-b+.5)/1.2),mt=s.on('đánh rơi',1.6,.5,clamp);const day=s.t/s.d;camera(960,540,lerp(1.0,1.12,s.p));
  // cùng một góc: bãi trống giữa rừng, vòng kiến quanh tảng đá
  const ve=p=>{bg(p.sky[2],p.sky[1],p.sky[0]);if(p===DM)stars({n:120,a:.9})};ve(CH);if(n>0){g.save();fade(n);ve(DM);g.restore()}if(r>0){g.save();fade(r);bg('#8a7ad8','#f79ab0','#ffe0a8');g.restore()}
  // mặt trời lặn, trăng đi qua, mặt trời mọc
  const su=clamp(s.t/a);sun(300,lerp(330,760,su),110,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});const mu=(s.t-a+.6)/(b-a+.8);if(mu>0&&mu<1)moon(lerp(500,1500,mu),470-300*sin(mu*PI),80,{c:'#e8f4ff'});if(r>0)sun(1620,lerp(780,420,r),120,{c:'#ffe08a',hot:'#fffbe0',edge:'#ff9a7a'});
  const M=(x,y,z)=>mix(mix(x,y,n),z,r);for(let i=0;i<13;i++){g.save();g.translate(-60+i*170,660);than(44+60*rand(i),760,M('#c5344a','#154a7c','#c87aa8'),{vach:0,re:.6,li:M('#e8543f','#1f6a9a','#f0a0b8')});g.restore()}for(let i=0;i<22;i++){g.save();g.translate(i*95-40,668);g.rotate(-.5+rand(i));duongXi(130+90*rand(i+3),M('#8d1f48','#0f3566','#8a4a92'),{cong:rand(i)-.5});g.restore()}
  const D=M('#92264a','#174a7a','#a85a9a'),D2=M('#5e1741','#0d2a5a','#6a3a82');box(-300,650,2600,900,vgrad(650,1080,D,D2));for(let i=0;i<40;i++)box(rand(i)*2000-40,700+370*rand(i+4)**.8,40+70*rand(i+8),6,M('#d9433f','#2a6a9a','#d08ab8'),3);oval(960,850,800,190,M('#7a1f45','#123a6c','#8a4a90'));oval(960,846,560,118,D);
  const K=mixK(mixK(CH.k,KD,n),RS.k,r),v=lerp(150,46,smooth(day*1.15));if(!s._)s._=0;const di=s.t*150-(150-46)*s.t*s.t/(2*s.d);
  const N=26,pt=u=>{const t=u*TAU;return[960+cos(t)*690,850+sin(t)*160,t]};const L=[];for(let i=0;i<N;i++){const u=frac(i/N-di/2700),q=pt(u);L.push([...q,i])}L.sort((x,y)=>x[1]-y[1]);let da=0;const rk=()=>{g.save();g.translate(960,860);path('M-330 20C-350-120-230-250-60-260C130-290 330-180 340 10C200 60-200 70-330 20Z',M('#a83a5a','#2a5a92','#b070a8'));path('M60-262C200-250 330-150 340 10C200 60 40 60-60 40C100-20 140-150 60-262Z',M('#6a1f4a','#173a70','#7a4a92'));path('M-250-100C-210-190-110-236-40-240C-110-190-170-130-190-70Z',M('#e8705a','#5f9ac8','#f0b0c0'));g.restore()};
  // gói trắng rơi ven đường, càng về sáng càng nhiều
  const roi=[];for(let i=0;i<17;i++){const u=mt*1.1-i/17;if(u>0){const t=rand(i+3)*TAU;roi.push([960+cos(t)*(770+60*rand(i)),850+sin(t)*(188+20*rand(i+5)),i,u])}}
  const vk=(q)=>{const i=q[3],back=q[1]<850,sc=lerp(.52,.98,(q[1]-690)/320),dir=back?1:-1,met=smooth(day*1.3-.3),om=i%2===0&&!(mt*1.2>rand(i+20));if(i===5)kien(q[0],q[1],sc*1.15,{k:K,sau:1,dir,di:di/sc,lid:.15+.45*met,duoi:.2*met,gat:.2*met,cuoi:-.6*met,look:[.6,.3],om:()=>hangNgang(1)});else kien(q[0],q[1],sc,{k:K,dir,di:di/sc,lid:.1+.45*met,gat:.22*met,cuoi:.2-.8*met,mayN:-.4*met,look:[.6,.3],om:om?()=>hangNgang(1):null,loai:i%11===6?'linh':'tho',bong:.15})};
  for(const q of L){if(!da&&q[1]>856){rk();da=1}vk(q)}for(const q of roi)auTrung(q[0],q[1]-40*(1-smooth(q[3]*8)),.62+.4*((q[1]-690)/320),{seed:q[2],rot:.4*(rand(q[2])-.5),cuoi:-.7});
  done();const lb=(x,p,c)=>tag(960,130,x,{p,size:66,b:c});if(n<.4)lb('buổi chiều',s.on('buổi chiều',.4,.1)*(1-n*3),'#92264a');else if(r<.4)lb('nửa đêm',clamp((n-.4)*3)*(1-r*3),'#123a72');else lb('sáng hôm sau',clamp((r-.4)*3),'#8a4a92');vignette(.32,'#1a0a30')},
'khong-re'(s){const b=s.on('Vì với chúng',.9,.3,inOut),h=s.hit('Vì với chúng'),r=s.on('rõ đến thế',1.2,.2);
  if(b<1){const x=lerp(900,960,s.p);camera(960,560,lerp(1.05,1.22,s.p*2)+.5*b);phongCan({...RS,sky:['#ffd0a8','#f08aa8','#8a5ac0'],gan:'#3a1f5e',giua:'#6a3a8a',xa2:'#c070a8'},{key:'mt',dx:s.t*70});
    canhNgang(-300,2300,920,240,'#4a2a6a',{reu:'#b06aa0',seed:3});const c=cong([[-300,926],[960,922],[2300,926]]);soiMui(c,{col:'#ffe45e',w:26});
    kien(1560+0*s.t,934,2.3,{k:mixK(KD,RS.k,.6),di:s.t*30,lid:.5,gat:.25,cuoi:-.8,look:[.5,.6]});const dx=sin(s.t*2.1);kien(x-120,938,2.9,{k:mixK(KD,RS.k,.7),sau:1,di:s.t*26,lid:.42+.18*max(0,sin(s.t*1.4)),duoi:.28,mayN:-.55,cuoi:-.9,look:[.6,.5],gat:.2+.06*dx,lun:9+7*dx,rauN:[36,-104,118,-60+10*dx],rauX:[62,-92,150,-34+10*dx]});
    for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(sin(u*PI)*.9);path('M0-18C12-2 14 10 0 14C-14 10-12-2 0-18Z','#bfeaff');g.restore();at(1000+40*i,420+120*u,0,1.4*(1-u*.4));g.save();fade(sin(u*PI));path('M0-18C12-2 14 10 0 14C-14 10-12-2 0-18Z','#bfeaff');g.restore();done()}
    done();for(const [d,x2] of[[-1,250],[1,1670]]){const u=s.on('rẽ ra',.5,.3)*(1-s.on('Vì với chúng',.25,.7));tag(x2,300,d<0?'← rừng trống':'rừng trống →',{p:u,size:54,b:'#5a3a8a'})}}
  // qua mắt kiến: chỉ còn một con đường sáng chói
  if(b>0){clip(()=>g.arc(1110,430,1500*b,0,TAU),()=>{bg('#02040f','#050a24','#0a0f33');const kh=.02*sin(s.t*6);camera(960,540+10*sin(s.t*6),1.06+.1*r,kh);const VX=960,VY=330;g.save();fade(.55*(1-r));for(let i=0;i<16;i++){const d=i%2?1:-1,u=frac(i/16+s.t*.05),z=1/(1.15-u);const x=VX+d*(260+90*rand(i))*z,y=VY+70*z;g.save();g.translate(x,y);than(22*z,480*z,'#2a3f8a',{vach:0,re:.8,li:'#3a5ab0',sh:'#1c2a66'});g.restore()}g.restore();
     // đường: hai mép chụm về chân trời, hơi vẹo trái
     const W2=y=>lerp(10,900,pow(clamp((y-VY)/760),1.25)),X=y=>VX-260*pow(1-clamp((y-VY)/760),3)*sin(PI*.5)+260;const lan=(w0,w1,c1,a)=>{g.save();fade(a);g.beginPath();for(let i=0;i<=30;i++){const y=lerp(VY,1130,(i/30)**1.6);g.lineTo(X(y)+W2(y)*w0,y)}for(let i=30;i>=0;i--){const y=lerp(VY,1130,(i/30)**1.6);g.lineTo(X(y)+W2(y)*w1,y)}g.closePath();fill(c1);g.restore()};
     glow(X(VY),VY,620,'#ffe45e',.55+.25*r);lan(-1.25,1.25,vgrad(VY,1100,'#ffe45e','#ff8a2a'),.3);lan(-1,1,vgrad(VY,1100,'#fff6b8','#ffb03a','#ff7a2a'),.95);lan(-.62,.62,vgrad(VY,1100,'#ffffff','#ffe45e'),.8);lan(-.22,.22,'#ffffff',.75);
     for(let i=0;i<14;i++){const u=frac(i/14+s.t*.35),y=VY+780*pow(u,2.6),w=W2(y);g.save();fade(.5*u);curve(X(y)-w,y,X(y),y+w*.16,X(y)+w,y,'#ffffff',2+12*u);g.restore()}for(let i=0;i<40;i++){const u=frac(rand(i)+s.t*.3),y=VY+780*pow(u,2.4),d=(rand(i+4)-.5)*2;dot(X(y)+W2(y)*d,y-120*u*frac(s.t*.7+rand(i+9)),2+11*u*rand(i+2),i%3?'#fff0a0':'#ffffff')}
     // những cái mông đi trước
     for(let i=5;i>=0;i--){const u=[.98,.66,.46,.33,.25,.2][i],y=VY+720*pow(u,1.5),sc=2.9*pow(u,1.7);kienTren(X(y)+10*sin(s.t*3+i)*u,y,-PI/2+.05*sin(s.t*3+i),sc,{k:i?KD:mixK(KD,RS.k,.4),di:s.t*60+i*20,mat:0})}
     // hai cái râu của chính Sáu trong khung
     done();for(const d of[-1,1]){const w=16*sin(s.t*7+d);g.beginPath();g.moveTo(960+d*300,1180);g.quadraticCurveTo(960+d*420,900,960+d*(250)+w,820+10*sin(s.t*5));pen('#c22f52',34);if(d<0){g.beginPath();g.moveTo(710+w,820+10*sin(s.t*5));g.bezierCurveTo(660+w,730,560+w,760,600+w,850);pen('#c8f4ff',30)}else line(1236+w,856,1210+w,806,'#c8f4ff',32)}});if(b<1)ring(1110,430,1500*b,'#ffe45e',16)}
  vignette(.4,'#02040f')},
'con-met'(s){const h=s.hit('thông minh'),d=s.on('Đó là một con',.7,.2,inOut),dh=s.hit('đi lệch'),l=s.on('mệt lả',3,.1,clamp),I='#4a2a3a';camera(lerp(960,1090,d)+190*s.on('đi lệch',1.6,.5,inOut),lerp(540,470,d),lerp(1.02,1.42,d));giay();
  // vòng mực: từng chấm là một con
  const R=330,cx=960,cy=560,om=.16;g.save();g.setLineDash([4,16]);ring(cx,cy,R,'#c9a26a',9);g.restore();const lech=s.on('đi lệch',1.6,.5,inOut),a0=-.62;
  for(let i=0;i<34;i++){const a=i/34*TAU+s.t*om;const at0=((a-a0+TAU*3)%TAU);if(d>0&&(at0<.1||at0>TAU-.1))continue;const x=cx+cos(a)*R,y=cy+sin(a)*R;oval(x,y,18,12,I,a+PI/2);dot(x-sin(a)*17,y+cos(a)*17,9,I)}
  // con "thông minh" bị gạch bỏ
  const o=1-d;if(o>0){g.save();fade(o);kien(945,690,1.35,{k:{dau:'#b8805a',nguc:'#8a5a4a',bung:I,chan:I,tat:'#d8b890',vien:'#e8c8a0',ham:I,mieng:I},look:s.t<1.9?[.3,-.9]:[.7,-.1],cuoi:.9,bong:0,lun:3*sin(s.t*4),nang:.08*outBack((s.t-1.9)/.3)});const e1=outBack((s.t-.35)/.35),e2=outCubic((s.t-.95)/.35),e3=outBack((s.t-1.9)/.35);if(e3>0){at(945-190,690-250,.06*sin(s.t*3),e3);glow(0,0,110,'#ffd84d',.6);path('M-38 6C-60-60 60-60 38 6C28 22 22 30 20 44H-20C-22 30-28 22-38 6Z','#ffd84d');box(-20,46,40,24,'#8a5a3a',6);for(let i=0;i<5;i++){const a=PI+i*PI/4;line(cos(a)*66,-22+sin(a)*62,cos(a)*92,-22+sin(a)*88,'#e8b03a',8)}done()}const X=945+1.35*70,Y=690-1.35*100;for(const e of[[43,-14,27],[80,-17,19]])ring(X+1.35*e[0],Y+1.35*e[1],1.35*e[2]*e1,'#2a1a3a',7);g.save();g.translate(0,(1-e2)*-700);path(`M${X-50} ${Y-92}L${X+60} ${Y-140}L${X+178} ${Y-96}L${X+66} ${Y-52}Z`,'#2a1a3a');line(X+66,Y-96,X+160,Y-60,'#e8b03a',5);dot(X+160,Y-52,9,'#e8b03a');g.restore();
     const u=smooth((h-.1)/.25),v=smooth((h-.4)/.25);if(u>0)line(700,380,lerp(700,1220,u),lerp(380,760,u),'#e8443f',26);if(v>0)line(1220,380,lerp(1220,700,v),lerp(380,760,v),'#e8443f',26);g.restore()}
  // con mệt lả trượt khỏi vòng, để lại nét mực
  if(d>0){const bx=cx+cos(a0)*R,by=cy+sin(a0)*R,c=cong([[cx+cos(a0-.5)*R,cy+sin(a0-.5)*R],[cx+cos(a0-.22)*R,cy+sin(a0-.22)*R],[bx+6,by-4],[bx+90,by+20],[bx+190,by-20],[bx+290,by-10],[bx+420,by-70]]);const q=diem(c,c.dai*lerp(.22,.86,lech));net(c,c.dai*.22,c.dai*lerp(.221,.86,lech));pen('#e8443f',11);for(let i=0;i<9;i++){const z=diem(c,c.dai*lerp(.24,.8,i/9));if(i/9<lech-.1)dot(z[0]+10*(i%2?1:-1),z[1]+12*(i%2?1:-1),4+3*rand(i),'#e8443f')}
     g.save();fade(d);at(q[0],q[1]+16,.06*sin(s.t*5),.5);kien(0,24,1.75,{k:{dau:'#ff7a5e',nguc:'#c93050',bung:I,chan:I,tat:'#ffd9a0',vien:'#ffc090',ham:I,mieng:I},sau:0,di:(lech*400)||.01,lid:.6,duoi:.3,mayN:-.6,cuoi:-.6,look:[.5,.6],gat:.25,bong:.2,lun:6*sin(s.t*3)});done();g.restore();callout(1450,560,q[0]+40,q[1]+10,'mệt lả',{p:s.on('mệt lả',.4,.1),size:46,b:'#e8443f'})}
  done();vignette(.3,'#5a3010')},
});

// ==== src/60-dem.js
// ===== MỘT ĐỨA ĐI CHỆCH, ĐÊM DỌN NHÀ, NGÔI NHÀ HIỆN LẠI (55–66)
KZ.enter({'sau-lech':{type:'zoom',x:1300,y:360,len:.7},'noi-that':{type:'push',dir:'up',len:.55},'don-nha':{type:'push',dir:'left',len:.6},'kien-chua':{type:'iris',x:960,y:560,len:.6},'chu-ky':{type:'zoom',x:960,y:400,len:.7},'mong-nha':{type:'wipe',dir:'right',len:.6},'vien-gach':{type:'zoom',x:960,y:560,len:.7},'ket':{type:'iris',x:960,y:560,len:.8}});
// bảng màu đêm dọn nhà: tím than, trăng xanh, mùi vàng
const DN={...DM,sky:['#6a8fe0','#3a3f9a','#1a1450'],xa:'#3f4aa8',xa2:'#31378c',giua:'#241f66',gan:'#150f42',dat:'#1c1850',dat2:'#38398c',sang:'#8fb8ff',toi:'#090624',la:'#4a3f9a',la2:'#7a5ac0',la3:'#2f2a78',reu:'#4a7ab8',nang:'#e8f0ff',mui:'#ffe45e'};
const DX={...DM,sky:['#e4f58a','#4fae7a','#124a50'],xa:'#3f9a72',xa2:'#24745f',giua:'#14504f',gan:'#0a2f3a',dat:'#0f3f42',dat2:'#1f6a58',sang:'#d8f07a',toi:'#041a20',la:'#2f8a5a',la2:'#8fc04a',la3:'#1a5a5a',reu:'#6ab04a',nang:'#f8ffc0',mui:'#ffe45e'};
const DR={...DN,sky:['#ffc08a','#c8447a','#4a1258'],xa:'#c8547f',xa2:'#a83a70',giua:'#6a1f5e',gan:'#3a0f44',dat:'#4a1450',dat2:'#7a2a66',sang:'#ffc08a',toi:'#1a0620',la:'#8a2a5e',la2:'#d85a6a',la3:'#5a1a54',reu:'#c85a7a',nang:'#fff0d0'};
// ấu trùng thắp sáng như đèn lồng
function denAu(x,y,s,seed=0){glow(x,y,95*s/.6,'#ffd98a',.62+.16*sin(T*4+seed));auTrung(x,y,s,{seed,im:1,c:'#fff3c8'})}
// kiến chúa nhìn từ trên, bụng thu nhỏ lại để đi được
function chuaTren(x,y,rot,s,di,k){const q={...k,nguc:mix(k.nguc,k.dau,.3),dau:mix(k.dau,'#ffd0a0',.35)};softShadow(x,y+20*s,190*s,90*s,.4);kienTren(x,y,rot,s,{k:q,di,bung:0,look:[.5,.3],lid:.3,L1:50,L2:64});at(x,y,rot,s);const w=1+.02*sin(T*3);path('M-40 0C-52-58-130-74-206-52C-262-34-262 34-206 52C-130 74-52 58-40 0Z',mix(k.bung,k.nguc,.4));path('M-250 8C-236 60-130 74-90 60C-62 48-46 26-40 0C-70 40-190 46-250 8Z',dark(mix(k.bung,k.nguc,.4),.3));for(let i=0;i<5;i++)curve(-72-i*36,-54*w,-60-i*36,0,-72-i*36,54*w,mix('#ffe2b8',k.bung,.2),9);oval(-140,-32,70,9,alpha(k.vien,.6));done()}
KZ.film({
'sau-lech'(s){const m=s.on('Chân rã rời',.6,.2),r=s.hit('râu trái quặp'),l=s.on('Sáu trượt',2.6,.15,inOut),L=s.hit('Sáu trượt');
  const c=cong([[-500,760],[100,720],[640,700],[1160,720],[1700,680],[2500,700]]),P=DM;const u=lerp(.36,.47,s.p),q=diem(c,c.dai*u),x=q[0]+330*l*.6,y=q[1]-330*l,rot=lerp(q[2],-.62,bump(L,0,.7,1.7,2.6))+.10*sin(s.t*3.1)*m;
  camera(lerp(x+60,x-40,l),lerp(y-60,y+110,l),lerp(lerp(1.9,1.62,m),1.32,l),.03*sin(s.t*.7));thamLa(P,'sl',{s:1.3});luongDat(c,P,210,1);soiMui(c,{col:'#ffe45e',w:46,sp:150});for(const o of[-104,104])dan(c,{n:9,s:1.05,v:120,k:KD,rong:8,lan:o,seed:o+70,loai:i=>i===4?'linh':''});for(const du2 of[-.2,.17,.29,-.32]){const z=diem(c,c.dai*(u+du2));kienTren(z[0],z[1],z[2],1.25,{k:KD,di:s.t*60,look:[.7,0]})}
  // vệt mới mảnh như tơ, do chính Sáu để lại
  if(l>0){const pts=[];for(let i=0;i<=10;i++){const w=i/10*l,uu=lerp(u-.05*l,u,i/10),z=diem(c,c.dai*uu);pts.push([z[0]+330*w*.6,z[1]-330*w])}const t=cong(pts,6);soiMui(t,{col:'#fff2a0',w:11,sp:60,hat:2});for(let i=0;i<5;i++){const z=diem(t,t.dai*(.2+.18*i));spark(z[0]+8*sin(s.t*3+i),z[1]-14,16*abs(sin(s.t*4+i)),'#ffffff',s.t)}}
  const S=2.0,ng=.16*sin(s.t*2.6)*m;glow(x,y,330,'#ffd98a',.22+.2*(1-m));softShadow(x,y+22,200,110,.45);kienTren(x,y,rot,S,{k:{...KD,dau:'#ff8a68',nguc:'#d8385a'},sau:1,di:s.t*(m>0?26:46),look:l>.2?[.5,-.6]:[.6,.2*sin(s.t)],lid:.15+.4*m*(1-l*.6),ngo:ng-.22*l});
  if(r>-.15&&r<1.6){const a=rot+ng-.24,hx=x+cos(a)*222,hy=y+sin(a)*222;ring(hx,hy,lerp(120,66,outCubic((r+.15)/.4)),'#ffe45e',9)}
  done();vignette(.5,'#050f30')},
'bung-vong'(s){const t1=s.hit('rẽ theo'),t3=s.hit('Rồi ba con'),tA=s.at('Rồi cả vòng')+.1,tt=s.t-tA,k=s.on('Rồi cả vòng',2.6,.1,inOut);const R=[];for(let i=0;i<=20;i++){const a=-.55+i/20*TAU;R.push([700+cos(a)*380*(1+.05*sin(a*3)),600+sin(a)*330*(1+.05*sin(a*3))])}
  const E=[[1110,250],[1240,200],[1400,290],[1540,220],[1700,60],[1960,-80],[2300,-200]],C=cong([...R,...E],12),RL=C.L[20*12],XL=C.dai-RL,cr=cong(R,12);camera(lerp(900,1120,k),lerp(560,470,k),lerp(1.24,.98,k),.05*sin(s.t*.5));thamLa(DN,'bv',{s:1.15});
  // mép rừng ở góc trên phải
  luongDat(cr,DN,140,1);const S=tt>0?110*tt+165*tt*tt:0,ex=clamp(.35+s.t*.25);g.save();fade(.9);soiMui(C,{col:'#fff2a0',w:10+16*k,from:RL/C.dai,p:lerp(RL/C.dai,1,tt>0?1:min(ex,.8)),dam:1});g.restore();
  // sợi len: phần vòng còn lại đang bị rút
  const con=clamp(1-S/RL);if(con>0){const f0=clamp((RL-RL*con)/C.dai),f1=RL/C.dai;soiMui(C,{col:'#ffe45e',w:34,from:f0,p:f1,dam:1,sp:160});if(k>0){g.save();fade(k);net(C,C.dai*f0,min(C.dai,RL+S));pen('#7a2a5a',96);net(C,C.dai*f0,min(C.dai,RL+S));pen('#ff7a7a',84);g.setLineDash([12,20]);net(C,C.dai*f0,min(C.dai,RL+S));pen('#ffb89a',84);g.restore()}}else if(k>0){g.save();fade(k);net(C,min(C.dai-10,S),C.dai);pen('#7a2a5a',96);net(C,min(C.dai-10,S),C.dai);pen('#ff7a7a',84);g.setLineDash([12,20]);net(C,min(C.dai-10,S),C.dai);pen('#ffb89a',84);g.restore()}
  const n=25,V=125,ph=V*min(s.t,tA)/RL;for(let lane=0;lane<2;lane++)for(let i=0;i<n;i++){const d0=frac((i+.5*lane)/n+ph)*RL,d=d0+S;if(d>C.dai)continue;const z=diem(C,d),o=(lane-.5)*34,a=z[2]+PI/2;conTren(z[0]+cos(a)*o,z[1]+sin(a)*o,z[2]+.08*sin(s.t*5+i),.66+(tt>0?.06:0),(V*s.t+S)/.66+i*23,KD,{loai:i%11===3?'linh':''})}
  // Sáu dẫn đầu, rồi một con, rồi ba con
  const di=(h,v,lag)=>{if(h<-.2)return;const d=RL+clamp((h+.2)*v-lag+20,0,XL),z=diem(C,d);return z};const zs=diem(C,RL+min(XL,(s.t*95+190)+S*.8));glow(zs[0],zs[1],120,'#ffd98a',.5);kienTren(zs[0],zs[1],zs[2]+.12*sin(s.t*3),1.05,{k:{...KD,dau:'#ff8a68',nguc:'#d8385a'},sau:1,di:s.t*90,look:[.6,.2],lid:.3});
  {const h=t1,z=di(h,150,0);if(z&&tt<.4){kienTren(z[0],z[1],z[2],.98,{k:KD,di:s.t*150,look:[.8,0]});if(h<.7)ring(z[0],z[1],50+110*clamp(h),'#ffffff',8*(1-clamp(h))+1)}}for(let i=0;i<3;i++){const z=di(t3-.15*i,175,40+i*78);if(t3-.15*i>0&&tt<.4)kienTren(z[0],z[1]+(i-1)*12,z[2],.94,{k:KD,di:s.t*170+i*20,look:[.8,0]})}
  for(let i=0;i<13;i++){const L0=i%2,q=(i>>1)/6;g.save();g.translate(lerp(1560,2140,q)+L0*50,lerp(-190,420,q)-L0*60);g.rotate(2.36+.5*sin(i*2.1)+.03*sin(s.t+i));g.save();g.translate(14,22);fade(.45);la(430,'#050318',{b:'#050318',gan:'#00000000'});g.restore();la(430-50*L0,['#1f8a8a','#2f6fb0','#176a80'][i%3],{gan:alpha('#bfffe8',.3)});g.restore()}
  done();vignette(.42,DN.toi)},
'noi-that'(s){const f=s.on('Đàn của',3.6,1.0,inOut),q=s.on('không ai biết',.8,.2),cl=s.on('có sống nổi',1.2,.1,inOut),h=s.hit('có hậu');camera(960,540,lerp(1.06,1.0,s.p));giay();const I='#4a2a3a';
  // mép rừng vẽ mực, tầng tầng nhạt dần
  for(let L=2;L>=0;L--)for(let i=0;i<9;i++){const x=980+i*120+L*40+30*rand(i+L*9),c=mix(I,'#e3c894',.16+L*.27);g.save();g.translate(x,770-L*34);than(26+20*rand(i+L),720,c,{vach:0,re:.7,li:lite(c,.12)});g.restore();g.save();g.translate(x-30,330-L*30+90*rand(i+L*4));for(let j=0;j<4;j++){g.save();g.rotate(-2.6+j*.75);la(130+40*rand(i+j),mix(c,'#6f8a4a',.45));g.restore()}g.restore()}
  for(let i=0;i<14;i++){g.save();g.translate(960+i*80,790);g.rotate(-.5+rand(i));duongXi(110+70*rand(i),mix(I,'#7f8a4a',.55),{cong:rand(i)-.5});g.restore()}
  // vòng cũ và nét đi vào rừng
  g.save();g.setLineDash([5,14]);g.beginPath();g.ellipse(400,640,230,150,0,-.4,TAU-.75);pen('#b08a5a',9);g.restore();const c=cong([[600,560],[720,520],[840,600],[960,690],[1090,690],[1230,640],[1360,700],[1500,660]]);net(c,0,c.dai*clamp(.25+f));g.save();fade(1-.0*q);pen('#e8443f',8);g.restore();
  for(let i=0;i<24;i++){const u=.25+f*1.25-i*.032;if(u<0||u>1)continue;const z=diem(c,c.dai*u);g.save();fade(1-smooth((u-.62)/.34));oval(z[0],z[1]-6,17,11,I,z[2]);dot(z[0]+15*cos(z[2]),z[1]-6+15*sin(z[2]),8.5,I);g.restore()}
  g.save();fade(smooth((f-.4)*2));box(1130,80,1000,760,hgrad(1130,1560,alpha('#efdcb0',0),alpha('#efdcb0',.72)));g.restore();
  if(h>-.3)tag(430,240,'đoạn kết đẹp',{p:s.on('có hậu',.5,.2)*(1-f*2),size:62,b:'#5f7a4a'});const qq=q*(1-s.on('có sống nổi',.25,.4));if(qq>.15){const w=1+.05*sin(s.t*5);text(1225,430,'?',300*outBack(qq)*w,{c:'#e8443f',w:900})}
  // Đom ngồi trên mép sổ, rồi kéo bìa đóng lại
  const X=lerp(1990,150,cl),dx=lerp(230,X-10,0);if(cl>0){const x0=lerp(2150,-60,cl);softShadow(x0,560,90,640,.5);g.save();poly([[x0,-60],[x0+2300*(.25+.75*cl),-60],[x0+2300*(.25+.75*cl),1160],[x0,1160]],'#6a3428');poly([[x0,-60],[x0+34,-60],[x0+34,1160],[x0,1160]],'#c98a4a');const cx=x0+1020;g.beginPath();g.roundRect(cx-560,150,1120,780,30);pen('#c98a4a',9);g.save();g.translate(cx,480);g.scale(max(.05,cl),1);if(cl>.6)text(0,-60,'W. BEEBE',120,{c:'#e8b86a',w:900});ring(0,130,92,'#e8b86a',9);for(let i=0;i<14;i++){const a=i/14*TAU+s.t*.4;oval(cos(a)*92,130+sin(a)*92,17,11,'#e8b86a',a+PI/2)}g.restore();g.restore();const cg=smooth(cl*7);dom(lerp(1560,max(170,x0+20),cg),lerp(300,560,cg),1.25,{dir:-1,look:[.5,.3],glow:1,smile:.2,lh:[40,20],rh:[70,30]})}else dom(lerp(lerp(860,1000,s.p),1560,f),lerp(60,300,outCubic((s.t+.5)/1.1))-60*sin(f*PI),1.2,{dir:f>.02?1:-1,look:q>0?[.1,.7]:[.5,.8],smile:q>0?-.3:.6,open:h<0?.4*abs(sin(s.t*9)):0,glow:1,rh:[70,30]});
  done();vignette(.3,'#5a3010')},
'gap-dan'(s){const h=s.hit('chạm phải'),o=s.on('Cả đàn',1.15,.5);
  // sau màn lá: dòng sông kiến giữa rừng đêm
  if(o>0){camera(lerp(1150,1000,o),lerp(640,560,o),lerp(1.35,1.02,o));rung(DM,{y:620,dx:700,sx:1180,sy:230});moon(1180,220,110,{c:'#f0f4ff'});glow(1180,220,420,'#cfe0ff',.45);box(-400,616,2800,800,vgrad(616,1100,'#1f5a8a','#081a40'));
    const c=cong([[1290,640],[1080,668],[820,700],[900,770],[1300,830],[1500,920],[1050,1040],[300,1220]]);for(let i=0;i<34;i++){const u=i/34,z=diem(c,c.dai*u),w=lerp(16,250,u**1.4);glow(z[0],z[1],w*1.5,'#5dffe0',.2)}g.beginPath();const LL=[],RR=[];for(let i=0;i<=40;i++){const u=i/40,z=diem(c,c.dai*u),w=lerp(8,150,u**1.5);LL.push([z[0]+sin(z[2])*w,z[1]-cos(z[2])*w*.6]);RR.unshift([z[0]-sin(z[2])*w,z[1]+cos(z[2])*w*.6])}smoothPts([...LL,...RR]);fill('#2fb8c8');g.save();fade(.6);smoothPts([...LL.map((p,i)=>[lerp(p[0],RR[40-i][0],.25),lerp(p[1],RR[40-i][1],.25)]),...RR.map((p,i)=>[lerp(p[0],LL[40-i][0],.25),lerp(p[1],LL[40-i][1],.25)])]);fill('#8dfff0');g.restore();
    const B=[];for(let i=0;i<120;i++){const u=frac(i/120+s.t*.035*(.9+.2*rand(i))),z=diem(c,c.dai*u);B.push([u,z,(rand(i+7)-.5)*1.7,i])}B.sort((a,b)=>a[1][1]-b[1][1]);for(const [u,z,l,i] of B){const w=lerp(8,150,u**1.5),sc=lerp(.1,.95,u**1.35),x=z[0]-sin(z[2])*w*l*.9,y=z[1]+cos(z[2])*w*l*.55,d=cos(z[2])>=0?1:-1;if(sc<.2)oval(x,y,sc*90,sc*34,KD.nguc);else conNgang(x,y,sc,s.t*180+i*31,KD,{dir:d,mang:i%3===0?1:0,loai:i%13===4?'linh':''});if(i%3===0)glow(x+d*sc*150,y-sc*70,sc*90,'#ffe0a0',.55)}
    // Sáu và nhóm nhỏ trên gò, nhìn ngược sáng
    g.save();g.translate(110,0);path('M-300 1200C-200 930 60 850 330 880C560 905 660 1010 720 1200Z','#081a40');g.save();g.translate(110,0);path('M-300 1200C-200 930 60 850 330 880C560 905 660 1010 720 1200L690 1200C620 1020 520 930 330 900C80 880-140 950-240 1200Z','#2a9a9a');const nh=o>.6?abs(sin(s.t*7))*22:0;for(let i=0;i<3;i++)kien(30+i*-150,908+i*22,.95,{k:KD,look:[.8,-.2],cuoi:1,lun:-nh*(1-.2*i)});kien(300,896,1.75,{k:{...KD,dau:'#ff8a68',nguc:'#d8385a'},sau:1,look:[.8,.0],cuoi:1,mayN:-.4,nang:.16,lun:-nh,sang:1});g.restore();done()}
  // trước đó: tối, chỉ có râu và vệt mùi dày cộm
  if(o<1){const D=o*1500;g.save();if(o>0){g.beginPath();g.rect(-400,-400,2800,2000);g.clip()}const nen=()=>{phongCan(DM,{key:'gd'});dim(.25,'#0a0628')};if(o<=0)nen();const q=smooth((h+.2)/.5);if(o<=0){glow(1560,960,640,'#ffe45e',.5*q+.08);const c=cong([[1010,1010],[1260,985],[1560,995],[1900,975],[2400,985]]);camera(lerp(960,1010,s.p*2),540,lerp(1.05,1.12,s.p*2));canhNgang(-300,2400,930,300,DM.gan,{reu:DM.reu,seed:8});soiMui(c,{col:'#ffe45e',w:105,dam:.25+.75*q,sp:260,hat:2});for(let i=0;i<2;i++)kien(110-i*260,936,1.7,{k:KD,di:s.t*20,lid:.4,look:[.6,.3],cuoi:-.4});const w=h>0?0:12*sin(s.t*5);kien(690,940,2.75,{k:{...KD,dau:'#ff8a68',nguc:'#d8385a'},sau:1,look:h>0?[.85,.45]:[.6,.4],lid:h>-.05?0:.42,mayN:h>0?-.5:-.4,cuoi:h>.35?1:-.5,gat:h>0?.06:.16,nang:h>0?.05:0,sang:q,lun:h>0&&h<.4?-18*sin(h/.4*PI):0,rauN:[36,-104,170+w,-60+lerp(0,70,q)],rauX:[62,-92,206+w,-86+lerp(0,84,q)]});if(h>0){shock(690+2.75*300,940-2.75*50,h,{r:420,c:'#ffe45e',w:30});burst(690+2.75*290,940-2.75*50,h,{n:18,r:260,c:['#ffe45e','#ffffff']})}done()}
    // hai mảng lá che, mở sang hai bên
    const mo=smooth((s.t-s.at('Cả đàn')+.98)/.55);if(mo>0)for(const d of[-1,1])for(let i=0;i<9;i++){const x=960+d*(lerp(1700,-160,mo*(o>0?1:1))+D*1.3+(i%3)*250),y=-60+i*150;g.save();g.translate(x+d*620,y+60*(i%2));g.rotate((d<0?0:PI)+(.22*(i%3-1)));la(1150,['#0a2f55','#12507a','#06204a'][i%3],{gan:alpha('#8fe6ff',.22),rong:.3});g.restore()}g.restore()}
  vignette(.42,DN.toi)},
'don-nha'(s){const g1=s.on('sáu tới tám tiếng',.6,.2),g2=s.on('hơn một trăm mét',.6,.2),w=s.on('Kiến thợ lớn',.9,.3,inOut);const V=105;camera(lerp(960,1000,w),lerp(530,445,w),lerp(1,1.95,w));
  bg('#081a3a','#12486a','#3f9a96');stars({n:150,a:.8});const u=s.p,mx=lerp(640,1240,u),my=420-120*sin(u*PI);glow(mx,my,820,'#ffcf7a',.55);moon(mx,my,290,{c:'#ffd98a'});
  for(let L=0;L<3;L++)for(let i=0;i<9;i++){if(abs(-100+i*260+L*90-960)<430)continue;g.save();g.translate(-100+i*260+L*90-s.t*(4+L*5),900);than(40+34*L+30*rand(i+L*9),1000,['#1f6a80','#154a6a','#0c2c4c'][L],{seed:i,re:.6,vach:L>1});g.restore()}
  // rễ cây uốn thành cầu vồng, đoàn rước đi trên lưng rễ
  const f=x=>870-430*exp(-pow((x-960)/520,2))+26*sin(x*.006),goc=x=>atan2(f(x+10)-f(x-10),20);const rt=(o,c,ww)=>{g.beginPath();for(let x=-300;x<=2300;x+=40)x===-300?g.moveTo(x,f(x)+o):g.lineTo(x,f(x)+o);pen(c,ww)};rt(66,'#04142a',130);rt(52,'#0f3350',110);rt(12,'#4fb8a8',14);for(let i=0;i<9;i++){const x=140+i*215;curve(x,f(x)+90,x+40*sin(i),f(x)+190,x+20,1120,i%2?'#0a2540':'#0f3350',20+10*(i%3))}
  box(-300,1010,2600,400,'#04142a');for(let i=0;i<16;i++){g.save();g.translate(i*130-30,1040);g.rotate(-.5+rand(i));duongXi(150+90*rand(i+2),'#0a2a44',{cong:rand(i)-.5});g.restore()}
  const n=15,sp=2460;for(let i=0;i<n;i++){const x=-270+frac(i/n+s.t*V/sp)*sp,a=goc(x),S=.86;g.save();g.translate(x,f(x)-2);g.rotate(a*.9);conNgang(0,0,S,s.t*V/S+i*37,i%5===3?{...KD,nga:'#f4eeff'}:KD,{loai:i%5===3?'linh':''});if(i%5!==3){glow(S*186,-S*50,170,'#ffb84a',.55);denAu(S*186,-S*50,.6,i)};g.restore()}
  for(let i=0;i<16;i++){const x=-270+frac(i/16+s.t*70/sp)*sp;conNgang(x,1032+10*(i%2),.5,s.t*140+i*30,{...KD,dau:'#5a3f9a',nguc:'#3f2f80',bung:'#1a1448',tat:'#6a5ac8',vien:'#6a5ac8'},{mang:i%2});if(i%2)glow(x+94,1006,40,'#ffd98a',.6)}
  done();tag(300,180,'6–8 tiếng',{p:g1*(1-w*3),size:72,b:'#5a3fd0'});tag(1500,180,'hơn 100 mét',{p:g2*(1-w*3),size:72,b:'#f2245f'});vignette(.4,'#090624')},
'kien-chua'(s){const b=s.on('Không có cánh',.7,.3,inOut),w=s.hit('Không có cánh'),l=s.on('vài chục chị lính',1.0,.3,inOut);const K={...KD};
  if(b<1){camera(960,540,lerp(1.32,1.05,smooth(s.t/2)));thamLa(DR,'kc',{});const c=cong([[-300,560],[400,520],[960,560],[1500,540],[2300,560]]);luongDat(c,DR,560,1);soiMui(c,{col:'#ffe45e',w:90,dam:.7,sp:160});const ro=smooth(s.t/1.6);for(const d of[-1,1]){dan(c,{n:13,s:.85,v:170,k:K,rong:18,lan:d*lerp(150,345,ro),seed:d+4,mang:i=>i%2});dan(c,{n:13,s:.85,v:190,k:K,rong:18,lan:d*lerp(70,430,ro),seed:d+14,mang:i=>i%3===0?1:0})}
    const qx=860+s.t*26,qy=552+6*sin(s.t*2);glow(qx-60,qy,430,'#ffd98a',.45);for(let i=0;i<14;i++){const a=i/14*TAU+.06*sin(s.t+i),x=qx-70+cos(a)*(330+16*(i%2)),y=qy+sin(a)*205;conTren(x,y,.12*sin(s.t*2+i)+(sin(a)>0?.16:-.16),.86,s.t*60+i*13,{...K,nga:'#fff0d8'},{loai:'linh'})}chuaTren(qx,qy,.03*sin(s.t*2),1.75,s.t*34,K);done();tag(960,150,'kiến chúa',{p:s.on('kiến chúa',.5,.1)*(1-b*3),size:76,b:'#f2245f'})}
  if(b>0){clip(()=>g.arc(960,560,1180*b,0,TAU),()=>{const dx=s.t*40;phongCan(DR,{key:'kc',dx});camera(960,540,lerp(1.28,1.0,l));canhNgang(-300,2300,900,260,DR.gan,{reu:DR.reu,seed:7});
     // lính vây kín: hàng sau, hàng trước
     for(let i=0;i<9;i++){const x=120+i*215,u=outBack(clamp(l*1.6-i*.06));if(u>0)kien(x,862+(1-u)*300,1.15,{k:{...K,dau:mix(K.dau,DR.giua,.4),nguc:mix(K.nguc,DR.giua,.4),nga:'#e8b0b8',tat:'#c88aa8'},loai:'linh',di:s.t*60+i*20,look:[.6,-.2],gat:-.05,ham:.4})}
     const X=1050;glow(X-160,700,620,'#ffd98a',.4);kienChua(X,925,2.35,{k:K,di:s.t*46,look:[.7,.3],cuoi:-.1,gat:.04+.05*sin(s.t*2.4)});
     // đôi cánh tưởng tượng: chỉ là nét đứt, rồi rơi mất
     if(w>-.1&&w<2.6){const u=clamp((w+.1)/.3),v=clamp((w-1.15)/1.1);for(const d of[0,1]){at(X+30+d*30-v*160,925-2.35*118+v*v*620,-.55+d*.42-v*1.5+.10*sin(s.t*16)*(1-v),1);g.save();fade(u*(1-v));g.setLineDash([20,13]);path('M0 0C-60-190-230-300-400-290C-450-190-250-20 0 0Z',alpha('#ffffff',.16));path('M0 0C-60-190-230-300-400-290C-450-190-250-20 0 0Z','#ffffff',7);g.restore();done()}}
     for(let i=0;i<8;i++){const x=20+i*270,u=outBack(clamp(l*1.7-.25-i*.07));if(u>0&&!(i===4))kien(x,1068+(1-u)*360,1.55+.1*(i%2),{k:{...K,nga:'#fff0d8'},loai:'linh',di:s.t*70+i*33,look:[.6,-.4],mayN:.5,ham:.35+.3*abs(sin(s.t*3+i))})}
     done();tag(400,170,'đi bộ',{p:s.on('đi bộ',.5,.1)*(1-l*2),size:72,b:'#5a3fd0'})});if(b<1)ring(960,560,1180*b,'#ffd98a',16)}
  vignette(.4,DR.toi)},
'khach-tro'(s){const b=s.hit('bọ, ve'),n=s.on('Chẳng ai',.5,.1),l=s.on('nhớ lịch',.6,.2),V=88,dx=s.t*V;camera(lerp(900,980,s.p),lerp(610,560,smooth(s.t/1.5)),lerp(1.25,1.04,smooth(s.t/1.8)));
  // góc máy thấp: dương xỉ và nấm to như nhà, đèn của Đom rọi từ phía sau
  rung(DX,{y:850,dx:dx*.5+1500,sx:300,sy:380});g.save();fade(.5);poly([[250,430],[2300,620],[2300,1080],[300,860]],hgrad(250,2200,alpha('#ffe08a',.8),alpha('#ffe08a',.02)));g.restore();
  const q=((dx%900)+900)%900;for(let i=0;i<4;i++){g.save();g.translate(i*900-q*1,858);nam(2.3+.5*(i%2),['#7a5ad8','#d85a9a'][i%2]);g.restore()}
  canhNgang(-300,2300,880,260,'#0f3f42',{reu:DX.reu,seed:11});
  // đuôi đoàn kiến đi trước
  for(let i=0;i<4;i++){kien(1980-i*225+20*sin(s.t+i),890,1.05,{k:KD,di:dx/1.05+i*30,om:()=>hangNgang(1),look:[.6,.1]});glow(1980-i*225+200,840,110,'#ffd98a',.5)}
  // khách trọ: bọ đội vali lá, ve cưỡi bọ, ruồi xách túi
  const nh=i=>-10*abs(sin(s.t*6+i));const vali=(x,y,s2,c,r)=>{at(x,y,r,s2);curve(-20,-62,0,-92,20,-62,'#4a2a1a',8);box(-58,-64,116,78,c,14);box(-58,-34,116,12,dark(c,.3));box(-34,-64,12,78,dark(c,.25));box(22,-64,12,78,dark(c,.25));dot(0,-28,8,'#ffe08a');done()};
  const nhin=i=>n>0&&l<=0?[[-.6,-.7],[.5,-.8],[-.7,.2]][i%3]:[.6,-.05];
  const B=[[1080,'#d85a9a',1.65],[690,'#2fa89a',1.95],[330,'#e8a03a',1.45]];B.forEach(([x,c,z],i)=>{const y=898+nh(i)*.4;boCanh(x,y,z,{di:dx/z+i*20,c,look:nhin(i)});vali(x-24*z,y-84*z,z*.62,['#c98a4a','#8a5ad8','#f2557c'][i],.07*sin(s.t*6+i))});
  ve(690-10,898-1.95*132+nh(1),.95,{look:nhin(1),seed:2,c:'#ffb85a'});ve(1080+46,898-1.65*112+nh(0),.7,{look:nhin(2),seed:5,c:'#ff9a6a'});
  for(let i=0;i<4;i++){const x=[520,880,1250,1420][i]+30*sin(s.t*1.3+i),y=[430,350,470,330][i]+22*sin(s.t*2+i*2);line(x,y+36,x,y+80,'#fff4d6',4);vali(x,y+126,.42,['#5fb0e8','#e8a03a','#8fd94a','#d85a9a'][i],.14*sin(s.t*5+i));ruoi(x,y,1.5,{seed:i,c:['#5f7fe0','#4fb0a0','#8a5ad8','#5f7fe0'][i],look:nhin(i)})}
  if(n>0&&l<1)for(let i=0;i<3;i++){const x=[1100,700,340][i],u=outBack(clamp(s.hit('Chẳng ai')*2.4-i*.35));if(u>0){at(x+150,[520,430,560][i],.1*sin(s.t*5+i),u*(1-l));dot(0,0,54,'#ffd24a');dot(0,0,42,'#ffe58a');ring(0,0,30,'#e0a030',6);poly([[-11,-11],[11,-11],[11,11],[-11,11]],'#b8742a');line(-46,46,46,-46,'#e8344f',15);done()}}
  if(l>0){at(1540,250,.04*sin(s.t*3),outBack(l));box(-150,-120,300,270,'#ffffff',20);box(-150,-120,300,72,'#f2245f',20);box(-150,-70,300,22,'#f2245f');for(const d of[-80,80])line(d,-146,d,-100,'#fff4d6',12);for(let j=0;j<3;j++)for(let i=0;i<5;i++)dot(-110+i*55,-14+j*54,16,j*5+i<8?'#c8c4e8':'#e8e6f8');const u=smooth((s.hit('nhớ lịch')-.35)/.3);ring(0+0*55,40,36*u,'#f2245f',9);moon(0,40,17,{c:'#ffd24a'});done()}
  // Đom đi sau cùng, giơ đèn
  dom(140,470+10*sin(s.t*2),1.4,{look:[.9,.3],glow:1,smile:.9,rh:[104,-10]});glow(255,455,170,'#ffe08a',.75);
  done();tienCanh(DX,{trai:0,phai:1,tren:0});vignette(.34,DX.toi)},
'chu-ky'(s){const N=13,A=s.at('gần như đêm'),B=s.at('Rồi nghỉ')-.1,C2=s.at('rồi lại lên'),u=clamp((s.t+.45)/(B+.45)),nd=u*N,z=s.on('Rồi nghỉ',.9,.1,inOut),o=s.on('rồi lại lên',.9,.1,inOut),nghi=clamp((s.t-B)/(C2-B));
  const pts=[[170,760],[300,610],[230,440],[390,330],[560,430],[640,610],[820,700],[960,560],[900,380],[1060,250],[1240,330],[1290,520],[1450,600],[1560,440]],c=cong([...pts,[1700,300],[1840,360],[2100,240]],12);const po=i=>pts[clamp(i,0,N)];const i0=min(N-1,floor(nd)),fr=smooth(clamp((nd-i0)*1.5)),hx=u>=1?pts[N][0]:lerp(po(i0)[0],po(i0+1)[0],fr),hy=u>=1?pts[N][1]:lerp(po(i0)[1],po(i0+1)[1],fr);
  const zz=z*(1-o);camera(lerp(lerp(960,hx,.25*(1-u)),1500,zz),lerp(540,470,zz),lerp(1.06,1.95,zz));
  // rừng đêm nhìn từ máy bay: từng tán cây là một cụm tròn
  const L=layer('tan62',2400,1400,()=>{g.fillStyle='#06283a';g.fillRect(0,0,2400,1400);const T0=[];for(let i=0;i<330;i++)T0.push([rand(i)*2400,rand(i+500)*1400,46+66*rand(i+900),i]);T0.sort((a,b)=>a[1]-b[1]);for(const [x,y,r,i] of T0){const k=['#1f6a72','#2a8070','#1a5a7a','#2f7a5a','#24508a'][i%5];dot(x+10,y+16,r,alpha('#07041f',.5));for(let j=0;j<7;j++){const a=j/7*TAU+i;dot(x+cos(a)*r*.55,y+sin(a)*r*.55,r*.55,dark(k,.18))}for(let j=0;j<6;j++){const a=j/6*TAU+i;dot(x-r*.1+cos(a)*r*.42,y-r*.14+sin(a)*r*.42,r*.42,k)}dot(x-r*.3,y-r*.36,r*.3,lite(k,.14))}});g.drawImage(L,-240,-160);path('M-300 990C200 900 500 1080 900 960C1300 850 1600 1010 2300 880L2300 1010C1600 1120 1300 960 900 1070C500 1180 200 1010-300 1100Z','#3a8ad0');path('M-300 1010C200 925 500 1100 900 985C1300 875 1600 1030 2300 905L2300 930C1600 1050 1300 895 900 1010C500 1120 200 945-300 1035Z','#8fd0ff');
  // sợi mùi nối từng đêm
  let du=0;{const ix=min(N,nd);const k=floor(ix)*12;du=(c.L[k]+(fr)*((c.L[min(k+12,c.length-1)]||0)-c.L[k])*(u<1?1:0))/c.dai}soiMui(c,{col:'#ffe45e',w:16,p:o>0?lerp(c.L[N*12]/c.dai,.98,o):max(.01,du),hat:.6});
  const nha=(x,y,s2,a)=>{g.save();fade(a);softShadow(x,y+26*s2,46*s2,14*s2,.5);toSong(x,y-40*s2,.17*s2,{k:KD});g.restore()};for(let i=0;i<=floor(nd)&&i<=N;i++){const p=pts[i];dot(p[0],p[1],20,'#fff2a0');dot(p[0],p[1],12,'#ff8a3a');if(i<floor(nd)){const ph=i/14;at(p[0]+36,p[1]-40,0,1);dot(0,0,18,'#4a4a9a');clip(()=>g.arc(0,0,18,0,TAU),()=>dot(-34+70*ph,0,18,'#f4f0ff'));done()}}
  const hop=u<1?abs(sin(clamp((nd-i0)*1.5)*PI))*60:0,ox=o>0?diem(c,c.dai*lerp(c.L[N*12]/c.dai,.96,o)):null;glow(o>0?ox[0]:hx,o>0?ox[1]:hy,190,'#ffb45a',.75);nha(o>0?ox[0]:hx,(o>0?ox[1]:hy)-hop,1.35,1);
  // ba tuần nghỉ: trứng → ấu trùng → nhộng nở quanh nhà
  if(zz>.05){g.save();fade(zz);for(let i=0;i<14;i++){const a=i/14*TAU+.2,r=170+18*(i%2),x=hx+cos(a)*r*1.25,y=hy+sin(a)*r*.86,g0=clamp(nghi*1.25-.02*i);glow(x,y,46,'#ffe0a0',.5);if(g0<.34)oval(x,y,15+8*g0*3,10+5*g0*3,'#fff6e0',.4*i);else if(g0<.7)auTrung(x,y,.3+.35*(g0-.34)/.36,{seed:i,c:'#fff3d0',rot:.3*sin(i)});else nhong(x,y,.62,.4*sin(i));}g.restore()}
  done();
  // lịch dưới đáy: 14 đêm đi, 21 ngày nghỉ
  const X0=270,W1=39.5;for(let i=0;i<35;i++){const x=X0+i*W1,di=i<14,on=di?nd>i*(N/14):nghi*21>i-14;box(x,956,33,54,on?(di?'#ffe45e':'#ff8ab0'):'#ffffff26',7);if(di&&on)poly([[x+9,970],[x+25,983],[x+9,996]],'#8a4a1a')}tag(X0+7*W1,900,'khoảng 2 tuần đi',{p:s.on('Khoảng hai tuần',.5,.2),size:46,b:'#b8542a'});tag(X0+24*W1,900,'chừng 3 tuần nghỉ',{p:s.on('ba tuần',.5,.2),size:46,b:'#a8305f'});vignette(.36,'#090624')},
'mong-nha'(s){const h=s.hit('móc chân vào'),h2=s.hit('Con khác'),z=s.on('Sợi này nối',1.2,.25,inOut),r=s.on('Sợi này nối',2.0,.0,clamp),t=s.on('cái chum',1.4,.5,inOut);
  camera(lerp(790,960,z),lerp(345,575,z),lerp(2.5,1.08,z)+0*t);rung(DN,{y:930,dx:0,sx:1420,sy:280});{const mx=lerp(985,1450,z),my=lerp(430,260,z);glow(mx,my,330,'#ffe0b0',.5);moon(mx,my,88,{c:'#ffe6b8'})}canhNgang(-200,2120,96,170,'#241c60',{reu:DN.reu,seed:4});
  g.save();g.translate(0,540);g.scale(1,-1);hang(268,{n:8,s:.44,v:95,k:KD,x0:-100,span:760,seed:6,lech:3});hang(268,{n:8,s:.44,v:95,dir:-1,k:KD,x0:1280,span:760,seed:16,lech:3});g.restore();
  g.save();g.translate(330,96);nam(.9,'#7a5ad8');g.translate(74,4);nam(.5,'#d85a9a');g.restore();
  // chum hiện dần từ trên xuống, dệt bởi các sợi
  const K={...KD},yB=lerp(262,960,t);if(t>0){glow(960,560,520*t,'#5dffe0',.28);g.save();g.beginPath();g.moveTo(400,200);g.lineTo(1520,200);for(let i=20;i>=0;i--)g.lineTo(400+i*56,yB+26*sin(i*1.3+s.t*2));g.closePath();g.clip();softShadow(960,940,400*t,34,.5);toSong(960,268,1.22,{k:K});g.restore()}
  // các sợi kiến thả xuống
  const N=17;for(let j=0;j<N;j++){const x=lerp(690,1230,((j*7)%N)/(N-1)),dai=lerp(3,9,sin(((j*7)%N+.5)/N*PI)),st=j===0?0:.12+.045*j,le=j===0?1+smooth((h2+.1)/.5)+clamp((s.hit('Sợi này nối')+.3)/1.0)*(dai-2):clamp((r-st)*2.4)*dai;if(le<=.02)continue;const lac=x2=>10*sin(s.t*1.4+j+x2*.7)*(1-t*.7);
    for(let i=0;i<ceil2(le);i++){const f=min(1,le-i),y=262+i*70;if(y>yB+110&&0)continue;if(t>.02&&y<yB-70)continue;const X=x+lac(i)*(i/4),rot=PI/2+.12*sin(j*2+i+s.t);const nhay=(1-outBack(f))*-46;const F=[[62,20],[4,58+6*sin(s.t*2+i)],[-60,22],[62,-20],[4,-58],[-60,-22]];kienTren(X,y+nhay,rot+(j===0&&i===0?PI:0)+(1-f)*.8,.74,{k:K,moc:1,feet:F,loai:(i*3+j)%11===6?'linh':'tho',look:[.3,.3],shut:blink(s.t,i+j)})}}
  if(h>-.1&&h<.9){burst(960-270,240,h,{n:12,r:120,c:['#ffe45e','#ffffff'],size:9})}if(h2>.25&&h2<1.2)burst(690,300,h2-.25,{n:12,r:120,c:['#ffe45e','#ffffff'],size:9});
  // kiến còn lại từ dưới đất kéo tới
  if(z>.2)hang(948,{n:12,s:.5,v:150,k:K,seed:8,x0:-300,span:1260,mang:i=>i%2});if(z>.2)hang(948,{n:12,s:.5,v:150,dir:-1,k:K,seed:18,x0:960,span:1260,mang:i=>i%2});
  done();if(z>.5)tienCanh(DN,{trai:1,phai:1,tren:0});vignette(.42,DN.toi)},
'vien-gach'(s){const c1=s.on('Sáu trèo lên',1.4,.35,inOut),hm=s.hit('móc cả sáu'),bn=s.on('Ban ngày',.6,.2),bh=s.hit('là nhịp cầu'),g2=s.on('Bây giờ',.7,.2),cach=330,sc=cach/215,x0=-120-0,y0=-200,I=3,J=3;bg('#140b3c','#2a1c6a','#1a1048');const P=oLuoi(I,J,cach,x0,y0);camera(lerp(960,P[0],.6),lerp(540,P[1],.6),lerp(1.12,1.4,s.on('móc cả sáu',1.6,.2,inOut))-.32*bn*(1-g2)+.12*g2);glow(P[0],P[1],760,'#ff9a6a',.3+.35*g2);
  const mo={dau:'#6a4aa8',nguc:'#523a90',bung:'#2a1c60',chan:'#2f2070',tat:'#7a8ad8',vien:'#8a7ad8',ham:'#1a1040',mieng:'#3a2a7a',nga:'#a8a0e0'};luoiKien({x0:-500,y0:-420,x1:2500,y1:1600,cach:215,k:mo,seed:9,song:9});dim(.18,'#140b3c');
  let me=null;const KM={};for(const q in KD)KM[q]=mix(KD[q],q==='tat'?'#8a8ad8':'#5a3a9a',.36);luoiKien({x0,y0,x1:2150,y1:1400,cach,k:KD,seed:4,song:8,sau:[I,J],ve:(x,y,r,S,f,i,j,la1)=>{if(la1){me=[x,y,r,S,f];return}kienTren(x,y,r,S,{k:KM,feet:f,moc:1,L1:46,L2:62,loai:rand(4+i*3+j*11)<.07?'linh':'tho',look:abs(i-I)<2&&abs(j-J)<2?[(P[0]-x)/300,(P[1]-y)/300]:[sin(s.t*.7+i),.3],shut:blink(s.t,i*.7+j*.31)})}});
  if(me){const [x,y,r,S,f]=me,u=c1,px=x-(1-u)*520,py=y+(1-u)*760+18*sin(s.t*9)*(1-u);const ord=[0,3,1,4,2,5],kk=f.map((_,i)=>outBack((hm-.05-ord.indexOf(i)*.17)/.22));const rr=lerp(-.9,r,smooth(u*1.2)),F=f.map((p,i)=>{const b=[CHANG[i][0]+(u<1?16*sin(s.t*14+i*2):6*sin(s.t*6+i)),CHANG[i][1]];return[lerp(b[0],p[0],kk[i]),lerp(b[1],p[1],kk[i])]});glow(px,py,330,'#ffd98a',.55);kienTren(px,py,rr,S*1.02,{k:{...KD,dau:'#ff8a68',nguc:'#e0405e',tat:'#fff0c8'},feet:F,moc:hm>0?1:0,sau:1,L1:48,L2:66,look:g2>0?[.2,.1]:[.4*sin(s.t*3),.3],shut:g2>.9&&s.t>s.d-.9?1:undefined,lid:g2>0?.25:0});
    f.forEach((p,i)=>{const h=hm-.05-ord.indexOf(i)*.17-.1,cs=cos(r),sn=sin(r),X=x+(p[0]*cs-p[1]*sn)*S,Y=y+(p[0]*sn+p[1]*cs)*S;burst(X,Y,h,{n:9,r:100,c:['#ffe45e','#ffffff'],size:10,dur:.5});if(h>0&&h<.4)ring(X,Y,20+130*h,'#ffe45e',9*(1-h*2.5))});
    // viên gạch: sáu cạnh sáng lên quanh Sáu
    if(g2>0){g.save();fade(g2);g.beginPath();for(let i=0;i<6;i++){const a=i*PI/3+PI/6;g.lineTo(x+cos(a)*192*outBack(g2),y+sin(a)*192*outBack(g2))}g.closePath();pen('#ffe45e',12);fill(alpha('#ffe45e',.10));g.restore()}}
  done();
  // hai kỷ niệm ban ngày
  const kn=(X,Y,R,u,ve2)=>{if(u<=0)return;const q=outBack(u)*R;g.save();clip(()=>g.arc(X,Y,q,0,TAU),()=>{g.save();g.translate(X,Y);ve2();g.restore()});ring(X,Y,q,'#fff4dc',14);g.restore()};const bo=1-g2;kn(330,300,225,s.on('thợ săn',.45,.25)*bo,()=>{box(-300,-300,600,600,vgrad(-230,230,'#fff3b4','#62cfb0'));box(-300,110,600,300,'#17735f');box(-300,106,600,14,'#8fd14f');gian(60-20*sin(s.t*3),108,.5,{di:s.t*80,dir:1});kien(-120,112,.62,{k:SG.k,sau:1,ham:.7,look:[.8,0],nang:.1,di:s.t*100})});
  kn(1590,300,225,s.on('nhịp cầu',.45,.25)*bo,()=>{box(-300,-300,600,600,vgrad(-230,230,'#fff3b4','#62cfb0'));box(-300,30,150,400,'#17735f',14);box(150,30,150,400,'#17735f',14);const c=cong([[-170,30],[-60,58],[60,58],[170,30]]);cauKien(c,{n:5,s:.5,k:SG.k,sauI:2,lop:1});for(let i=0;i<4;i++)conNgang(-230+frac(i/4+s.t*.22)*460,28+22*sin(frac(i/4+s.t*.22)*PI),.36,s.t*200+i*20,SG.k,{mang:1})});
  vignette(.4,'#090624')},
'y-nghia'(s){const a=s.on('Đi theo nhau',1.5,.35,inOut),b=s.on('Còn lúc',1.4,.35,inOut),d=s.on('có khi phải nhờ',1.4,.2,inOut),ch=s.hit('đi chệch'),X=lerp(lerp(lerp(960,2880,a),4800,b),6720,d)+18*sin(s.t*.8);{const zq=smooth((ch+.35)/1.5);camera(lerp(X,6800,zq),lerp(540,400,zq),lerp(1,1.45,zq))}
  // một thế giới dài: sáng, trưa, chiều, đêm nối nhau trên cùng một sợi mùi
  box(X-1300,-200,2600,1500,hgrad(0,7700,[0,'#ffb0a0'],[.16,'#ff9a9a'],[.32,'#8fe0b8'],[.44,'#62cfb0'],[.58,'#ff9a4a'],[.68,'#e0484a'],[.82,'#3a2f8a'],[1,'#141048']));for(let i=0;i<52;i++){const x=i*150+60*rand(i);if(abs(x-X)>1300)continue;const u=x/7700,k=u<.24?'#e07a92':u<.5?'#4fb89a':u<.75?'#b83448':'#2a2878';g.save();g.translate(x,830);than(46+60*rand(i+3),900,mix(k,'#ffffff',.12*rand(i)),{seed:i,re:.6});g.restore()}for(let i=0;i<90;i++){const x=i*86;if(abs(x-X)>1250)continue;const u=x/7700,k=u<.24?'#a63f78':u<.5?'#1f7f70':u<.75?'#8d1f48':'#17124e';g.save();g.translate(x,1090);g.rotate(-PI/2+(rand(i)-.5)*.9);la(230+150*rand(i+2),k);g.restore()}
  // sợi mùi chạy suốt: đường → cầu → vòng → móc râu
  const P0=[[-300,820],[300,800],[960,790],[1500,760],[2100,640],[2500,560],[2880,590],[3260,560],[3700,640],[4240,760],[4800,850],[5130,770],[5230,560],[5130,350],[4800,270],[4470,350],[4370,560],[4470,770],[4800,850]],c1=cong(P0,14),c2=cong([[5185,680],[5420,640],[5700,700],[6050,640],[6380,760],[6560,780]],14);
  soiMui(c1,{col:'#ffe45e',w:34,p:clamp(.24+a*.26+b*.5+.02*s.t),sp:160,hat:.35});
  // 1: mỗi đứa chỉ biết một mẩu chuyện
  if(X<2400){for(let i=0;i<4;i++){const x=300+i*430,y=806-10*i;kien(x,y,1.35,{k:RS.k,di:s.t*40+i*20,sau:i===2,look:[.4,-.7],cuoi:.4});const u=outBack(clamp((s.t-.1-i*.28)/.35)),bx=x+60,by=y-430+30*sin(s.t*1.5+i);dot(x+110,y-225,13*u,'#ffffff');dot(x+92,y-268,21*u,'#ffffff');at(bx,by,0,u);dot(0,0,138,'#ffffff');clip(()=>g.arc(0,0,124,0,TAU),()=>{box(-140,-140,280,280,['#fff0c0','#c5efe0','#ffd8c0','#dcd0ff'][i]);if(i===0){box(-140,30,280,16,'#ffe45e');for(let j=0;j<3;j++)conNgang(-120+frac(j/3+s.t*.2)*240,32,.3,s.t*150,RS.k,{mang:1})}else if(i===1)chimKien(-20,110,.62,{t:s.t,look:[.4,.4]});else if(i===2){giot(0,-4+10*sin(s.t*3),62)}else{auTrung(0,10,1.25,{seed:2})}});done()}}
  // 2: đi theo nhau làm nên đạo quân: đường và cầu
  if(X>1300&&X<4300){canhNgang(1700,2580,560,150,'#0f5a5f',{reu:'#8fd14f',seed:2});canhNgang(3180,4100,560,150,'#0f5a5f',{reu:'#8fd14f',seed:5});const cb=cong([[2560,566],[2720,600],[2880,612],[3040,600],[3200,566]]);cauKien(cb,{n:9,s:.86,k:SG.k,sauI:4,lop:2,luc:.3});for(let i=0;i<17;i++){const x=1750+frac(i/17+s.t*.075)*2300,y=x>2560&&x<3200?566+46*sin((x-2560)/640*PI)-26:562;conNgang(x,y,.72,s.t*230+i*27,SG.k,{mang:i%3===0?1+i%4:0,loai:i%7===4?'linh':''})}}
  // 3: cả đạo quân lạc: vòng
  if(X>3300&&X<6300){const v=cong(P0.slice(10),14);for(const l of[-34,34])dan(v,{n:26,s:.8,v:150,k:CH.k,lan:l,rong:9,seed:l+60,loai:i=>i%9===4?'linh':''});soiMui(c2,{col:'#fff2a0',w:20,p:max(.02,clamp((s.hit('Còn lúc')-.9)/1.0*.35+d*.65)),sp:120})}
  // 4: đứa đi chệch: sợi mùi đi vào chính cái râu quặp
  if(X>5300){const u=smooth(d*1.3-.2),x=6500;soiMui(c2,{col:'#fff2a0',w:20,p:d,hat:.6});glow(x+440,430,520,'#ffd98a',.5*u);g.save();g.translate(x,1010);kien(0,0,3.5,{k:{...KD,dau:'#ff8a68',nguc:'#d8385a'},sau:1,bong:0,di:.01,look:ch>0?[.5,-.75]:[.5,.1],cuoi:.9,gat:-.08,sang:.9*u,rauX:[62,-92,150+(ch>0?10*sin(s.t*8)*exp(-ch*.6):0),-108],rauN:[36,-104,112,-128]});g.restore()}
  done();vignette(.3,'#1a0a30')},
'ket'(s){const p={...RS,sky:['#ffe8c0','#ffb0a0','#c878b0']},t=s.on('ngôi nhà lại',2.4,.2,clamp),z=s.on('Đâu đó',2.6,.2,inOut),h=s.hit('khẽ động đậy');
  // cùng khung với cảnh đầu: khúc gỗ, cục nâu; lần này mặt trời lên sau lưng nó
  camera(lerp(960,1236,z),lerp(560,600,z),lerp(1.0,3.15,z)+.32*smooth((h+.4)/3));rung(p,{y:900,sx:1330,sy:560});sun(1330,lerp(760,585,smooth(s.t/s.d*1.15)),170,{c:'#ff8f5e',hot:'#ffb37a',edge:'#ff6a6a'});g.save();fade(.2);for(let i=0;i<7;i++){const y=560+i*52;smoothPts([[-300,y],[400,y-22+14*sin(s.t*.5+i)],[1100,y+18],[1800,y-14],[2400,y+8]],false);pen('#fff0e0',26)}g.restore();
  canhNgang(-200,W+200,96,170,p.gan,{reu:p.reu,seed:4});for(let i=0;i<4;i++)dayLeo(200+i*520,250,150+120*rand(i),p.gan,i+3,4);softShadow(960,910,420,34,.5);toSong(960,268,1.22,{k:p.k,rung:.25*bump(s.hit('ngôi nhà lại'),0,.3,.9,1.5)});g.save();g.translate(330,96);nam(.9,p.la2);g.translate(74,4);nam(.5,p.la);g.restore();g.save();g.translate(1640,98);nam(.7,p.la);g.restore();
  // nhà bắt đầu tan: từng dòng chảy xuống, toả đi
  if(t>0){for(const [i,c] of[cong([[820,780],[800,860],[640,905],[200,908],[-300,905]]),cong([[1040,800],[1070,870],[1260,908],[1700,906],[2300,905]])].entries()){soiMui(c,{col:p.mui,w:12,p:t,dam:.8});dan(c,{n:34,s:.5,v:150,k:p.k,rong:12,p:t,seed:i*7+2,loai:j=>j%11===4?'linh':''})}}
  // cái râu quặp thò ra khỏi tường, ngược mặt trời mọc
  {const u=lerp(.55,1,smooth(z*1.4-.3)),w=(h>-.1?26*sin((h+.1)*9)*exp(-max(0,h-1.2)*1.1):3*sin(s.t*2)),x=1186,y=642;if(z>.02){const lu=smooth((z-.25)*2);kienTren(x-40,y+18,-.62+.05*sin(s.t*2),.86,{k:p.k,sau:0,look:h>0?[.6,-.4]:[.3,.2],lid:h>0?.05:.35*(1),shut:h>.7&&h<.88?1:undefined,mat:1});at(x-40,y+18,-.62,.7);path('M0-12L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z','#fff1cf');done()}
    g.save();g.lineCap='round';line(x-8,y-6,x+30*u,y-42*u,p.k.nguc,9);g.beginPath();g.moveTo(x+30*u,y-42*u);g.quadraticCurveTo(x+66*u,y-92*u,x+112*u+w*.6,y-94*u-w*.2);pen(p.k.nguc,8);g.save();g.setLineDash([4,9]);g.beginPath();g.moveTo(x+30*u,y-42*u);g.quadraticCurveTo(x+66*u,y-92*u,x+112*u+w*.6,y-94*u-w*.2);pen(p.k.vien,4);g.restore();const X=x+112*u+w*.6,Y=y-94*u-w*.2;g.beginPath();g.moveTo(X-4,Y);g.bezierCurveTo(X+46*u,Y+w*.3,X+46*u,Y+50*u+w*.3,X+8*u,Y+43*u+w*.2);pen('#6a1540',15);pen('#fff6dc',9);g.restore()}
  done();if(z<.4)tienCanh(p,{dx:z*1400});vignette(.26,RS.toi)},
});

})();
