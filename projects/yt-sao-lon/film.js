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
// VẬT CHỦ ĐẠO của "Ngôi sao lớn nhất". Tiền tố s_ cho hàm riêng để không trùng kit.
// ---------- bảng màu sao: o viền ngoài, e ngọn lửa, b thân, m vệt, h chỗ nóng, d chỗ tối, g quầng ----------
const SAO={
 do:{o:'#8f0f3a',e:'#ff4a2e',b:'#d81f35',m:'#f2452f',h:'#ff9a4a',d:'#a00f34',g:'#ff3048'},
 vang:{o:'#f2541b',e:'#ff9a1f',b:'#ffbe2b',m:'#ffd94f',h:'#fff3a8',d:'#f58a1c',g:'#ff8a2a'},
 trang:{o:'#7fd6ff',e:'#d8f4ff',b:'#f4fbff',m:'#ffffff',h:'#ffffff',d:'#bfe6fb',g:'#a5e4ff'},
 xanh:{o:'#1546d8',e:'#38a8ff',b:'#3fc3ff',m:'#86e6ff',h:'#f0fdff',d:'#1f7df0',g:'#2f7dff'},
 cam:{o:'#a3122f',e:'#ff6a1f',b:'#f2502a',m:'#ff8a35',h:'#ffd36b',d:'#c72a2c',g:'#ff5a2a'},
 khong:{o:'#6d0b35',e:'#f23a2a',b:'#c91f33',m:'#ff6a35',h:'#ffc05a',d:'#8a1236',g:'#ff2f3f'},
 nau:{o:'#3a1430',e:'#6b2338',b:'#5c2036',m:'#7d2f3a',h:'#a8483a',d:'#40152d',g:'#7a2038'}};
const s_mixPal=(a,b,k)=>Object.fromEntries(Object.keys(a).map(q=>[q,mix(a[q],b[q],k)]));
// Ngôi sao: đốm trên mặt nằm trên mặt cầu thật nên quay được; mép là lưỡi lửa cuộn
function sao(x,y,r,pal='vang',o={}){
  const p=typeof pal==='string'?SAO[pal]:pal,{t=T,seed=1,spin=.05,halo=1.7,ga=.75,fl=1,n=max(16,min(54,floor(r/8))),cells=max(18,min(46,floor(14+r/11))),face,loops=3,tilt=.25,shade=.5,cut}=o;if(r<=0)return;
  if(halo){glow(x,y,r*halo,p.g,ga);glow(x,y,r*1.22,p.e,ga)}
  if(r<16){dot(x,y,r*1.12,p.e);dot(x,y,r,p.b);dot(x-r*.25,y-r*.25,r*.45,p.h);return}
  const vien=(k,amp,c,sp,ph)=>{smoothPts(Array.from({length:n*2},(_,i)=>{const a=i/(n*2)*TAU,q=r*(k+fl*amp*((i%2?1:0)*(.55+.45*sin(i*1.9+t*sp+ph))+.35*sin(i*.73+t*sp*.6+ph)));return[x+cos(a+.02*sin(t+i))*q,y+sin(a+.02*sin(t+i))*q]}));fill(c)};
  for(let i=0;i<loops;i++){const a=rand(seed*7+i*3)*TAU+t*.02,k=.5+.5*sin(t*.55+i*2.1+seed);if(k<.12)continue;at(x+cos(a)*r*.985,y+sin(a)*r*.985,a+PI/2);const w=r*(.07+.06*rand(i+seed)),h=r*(.1+.13*rand(i+seed+4))*k;g.beginPath();g.ellipse(0,0,w,h,0,PI,TAU);pen(p.o,r*.034);g.beginPath();g.ellipse(0,0,w,h,0,PI,TAU);pen(p.m,r*.016);done()}
  if(fl&&r>36)for(let i=0;i<n;i++){const a=i/n*TAU+t*.03,L=r*(.05+.13*rand(seed*5+i)**2)*(.75+.25*sin(t*2.4+i*1.7))*fl,b=.35+.25*sin(t*1.7+i);at(x+cos(a)*r*.985,y+sin(a)*r*.985,a+PI/2);const w=r*.052;g.beginPath();g.moveTo(-w,r*.03);g.quadraticCurveTo(-w*.4,-L*.6,L*b,-L);g.quadraticCurveTo(w*.9,-L*.35,w,r*.03);g.closePath();fill(i%3?p.e:p.o);done()}
  vien(1.035,.05,p.o,1.6,seed);vien(1.0,.045,p.e,2.1,seed+2);dot(x,y,r*.975,p.b);
  clip(()=>g.arc(x,y,r*.975,0,TAU),()=>{
    dot(x-r*.16,y-r*.2,r*.86,mix(p.b,p.m,.4));dot(x-r*.24,y-r*.3,r*.58,mix(p.b,p.m,.72));
    for(let i=0;i<(r>40?30:0);i++){const la=(rand(seed+i*5)-.5)*2.6,l0=rand(seed*9+i)*TAU+t*spin*TAU*(1-.25*sin(la)**2),L=.45+.8*rand(i+seed*2),W2=.022+.05*rand(i*3+seed)**2,A=[],B=[];for(let j=0;j<=12;j++){const u=j/12,lo=l0+L*u,z=cos(la)*cos(lo);if(z<.03)continue;const f=q=>{const l2=la+.035*sin(u*5+i+t*.5)+q*W2*sin(u*PI)**.7,X=cos(l2)*sin(lo),Y=sin(l2);return[x+(X*cos(tilt)-Y*sin(tilt))*r*.95,y+(X*sin(tilt)+Y*cos(tilt))*r*.95]};A.push(f(-1));B.unshift(f(1))}if(A.length<3)continue;poly([...A,...B],i%4===0?p.h:i%4===1?p.m:mix(p.d,p.b,i%4===2?.25:.6))}
    for(let i=0;i<cells;i++){const la=Math.asin(clamp(2*(i+.5)/cells-1,-1,1))*.96,lo=(i*2.39996+rand(seed+i)*.5+t*spin*TAU*(1-.25*sin(la)**2)),z=cos(la)*cos(lo);if(z<.06)continue;
      let X=cos(la)*sin(lo),Y=sin(la);[X,Y]=[X*cos(tilt)-Y*sin(tilt),X*sin(tilt)+Y*cos(tilt)];const q=r*(.04+.115*rand(seed*3+i*7)**1.6),a=atan2(Y,X),px=x+X*r*.95,py=y+Y*r*.95,ty=i%5;g.save();fade(min(1,z*3.2));
      if(ty===0){oval(px,py,q*1.25*z,q*1.25,p.d,a);oval(px+q*.12,py+q*.1,q*.95*z,q*.95,mix(p.d,p.b,.5),a)}
      else if(ty===1){oval(px,py,q*1.2*z,q*1.2,p.h,a);oval(px,py,q*.72*z,q*.72,p.m,a)}
      else if(ty===2){g.beginPath();g.ellipse(px,py,q*z+.1,q,a,0,TAU);pen(p.m,r*.02);oval(px,py,q*.35*z,q*.35,p.h,a)}
      else if(ty===3){for(let j=0;j<3;j++)oval(px+(j-1)*q*1.1*cos(tilt)*z,py+(j-1)*q*1.1*sin(tilt)+j%2*q*.3,q*.62*z,q*.34,j%2?p.h:p.m,tilt)}
      else oval(px,py,q*.8*z,q*.8,p.d,a);g.restore()}
    if(shade){g.save();fade(shade);g.beginPath();g.rect(x-r*1.1,y-r*1.1,r*2.2,r*2.2);g.arc(x-r*.2,y-r*.22,r*1.06,0,TAU,true);fill(p.d);g.restore()}
    ring(x,y,r*.955,alpha(p.h,.75),r*.035,PI*.95,PI*1.75);ring(x,y,r*.96,alpha(p.h,.3),r*.02)});
  if(face)face(x,y,r)}
// mặt gắn lên sao. m: vui ngu gian so met
function mat(x,y,r,o={}){const {look=[0,0],mood=0,smile=.7,open=0,k=.15,gap=2.7,shut,dy=0,ma=1,c='#3a0a2a',lid}=o,q=r*k;eyes(x,y+dy,q,{look,mood,gap,shut,bc:c,iris:c,lid,lidc:c});mouth(x,y+dy+q*2.1,q*2.2,{smile,open,c});if(ma)for(const d of[-1,1])oval(x+d*q*2.7,y+dy+q*1.35,q*.7,q*.42,'#ff4d6d66')}
// HÒN BI: thủy tinh, dải màu xoắn bên trong lăn theo rot
function bi(x,y,r,o={}){const {rot=0,gl=1,face,t=T}=o;if(r<=0)return;if(gl){glow(x,y,r*3.1,'#ff9a2a',.55*gl);glow(x,y,r*1.7,'#ffd24a',.6*gl)}
  if(r<9){dot(x,y,r*1.15,'#ff8a1f');dot(x,y,r*.9,'#ffe27a');return}
  dot(x,y,r,'#f0691a');clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x-r*.07,y-r*.09,r*.93,'#ffa524');dot(x-r*.1,y-r*.14,r*.76,'#ffc53a');
    at(x,y,rot,r/100);for(const [q,c,w] of[[0,'#fff6c9',1],[1.05,'#ff5a2a',.8],[2.1,'#ffffff',.62]]){at(0,0,q,1,w);path('M-96-8C-60-62-18-40 0 0C18 40 60 62 96 8C70 86 16 74-8 22C-28-22-66-30-96-8Z',c);done()}
    for(let i=0;i<9;i++)dot((rand(i+3)-.5)*150,(rand(i+31)-.5)*150,2.5+4*rand(i),'#fff8dd');done();
    g.save();fade(.3);g.beginPath();g.rect(x-r,y-r,2*r,2*r);g.arc(x-r*.22,y-r*.26,r*1.06,0,TAU,true);fill('#c2330f');g.restore();
    ring(x,y,r*.93,'#fff3b0aa',r*.06,.5,1.5)});
  g.save();fade(.95);oval(x-r*.38,y-r*.5,r*.25,r*.13,'#ffffff',-.65);dot(x-r*.68,y-r*.14,r*.055,'#ffffff');g.restore();if(face)face(x,y,r)}
// HẠT VỪNG: sao lùn đỏ của phim. s=1 cao chừng 200px
function vung(x,y,s=1,o={}){const {rot=0,look=[0,0],smile=.7,open=0,mood=0,gl=1,sq=0,shut,hat,t=T,k}=o;const q=.55+.45*sin(t*2.3);if(gl){glow(x,y,260*s,'#ff2f4a',.6*gl);glow(x,y,150*s,'#ff7a3a',(.4+.25*q)*gl)}if(s<.12){oval(x,y,s*70,s*96,'#ff4a35');oval(x-s*14,y-s*20,s*32,s*44,'#ffb067');return}
  at(x,y,rot,s*(1+sq*.25),s*(1-sq*.25));path('M0-104C46-64 74-12 70 34C66 84 34 104 0 104C-34 104-66 84-70 34C-74-12-46-64 0-104Z','#a30f38');path('M-3-97C38-58 62-12 58 30C54 74 28 94-4 95C-36 94-62 76-64 32C-66-10-40-60-3-97Z','#e62a3a');path('M-10-84C16-52 32-14 28 18C22 52-8 66-34 56C-60 40-56-2-42-34C-32-56-20-72-10-84Z','#ff5a3f');
  for(let i=0;i<8;i++)dot(-44+88*rand(i+2),-20+100*rand(i+12),3+4*rand(i+5),i%2?'#ffb35c':'#b81535');path('M-22-58C-34-36-42-14-42 6','#ffd9a0',7);dot(-40,22,4.5,'#ffd9a0');
  eyes(0,14,17,{gap:2.6,look,mood,shut,bc:'#4a0620',iris:'#3a0620'});mouth(0,44,30,{smile,open,c:'#4a0620'});oval(-46,42,9,6,'#ff9a9a88');oval(46,42,9,6,'#ff9a9a88');if(hat)hat();done()}
// ---------- CON HẺM phối cảnh một điểm tụ ----------
const VX=960,VY=452,p3=(X,Y,Z)=>[VX+X/Z,VY+Y/Z],DAT=640;          // Y dương xuống dưới; mặt đất Y=DAT
const q3=(ps,c)=>poly(ps.map(a=>p3(...a)),c);
const HEM={ // tường, cửa sổ sáng, trời, đất, sương xa
 chieu:{w:['#c8436a','#f0803c','#8a3f9a','#e8a83a','#4c57b8','#d95a4a'],win:'#ffe08a',sky:['#33176b','#8a2f8c','#ff7a5a','#ffc26a'],g:['#4a2a72','#7a3a7a'],far:'#b0457e',tr:'#2a1550',lit:.75,la:['#1d5a5e','#2f8f74']},
 trua:{w:['#ffd45e','#5fd0c0','#ff9f80','#8fd66a','#7fb8ff','#ffb347'],win:'#2f6f9a',sky:['#19a8e8','#7fe0f5','#eafbd0'],g:['#e8c98a','#f7e2a8'],far:'#bfeee0',tr:'#23617a',lit:0,la:['#138a5a','#5cc74a']},
 toi:{w:['#2f3f9c','#5a2f96','#1f6a96','#7a2f80','#25508a','#46308c'],win:'#ffd25a',sky:['#0b0b3a','#1f1a6b','#46309a'],g:['#1d1c55','#33307a'],far:'#3a2f8a',tr:'#0d0d38',lit:.8,la:['#0f3f5a','#1a6f6a']},
 sang:{w:['#ff9f8a','#ffcf7a','#8fd6c0','#ffb0b8','#9fc8f0','#ffd98a'],win:'#fff2b8',sky:['#6fc6d8','#c9efd8','#fff0b0','#ffcf90'],g:['#c79aa8','#f0c8a8'],far:'#ffe0b8',tr:'#4a4a80',lit:.35,la:['#1a8a70','#7ccf60']}};
function _hem(key){const C=HEM[key],z=[1,1.45,2.05,2.9,4.1,5.8,8.2];
  // mặt đường
  q3([[-1000,DAT,.8],[1000,DAT,.8],[1000,DAT,9],[-1000,DAT,9]],vgrad(VY,H,C.g[0],C.g[1]));
  for(let i=0;i<15;i++){const a=.9*pow(1.17,i),b=a*1.02;q3([[-1000,DAT,a],[1000,DAT,a],[1000,DAT,b],[-1000,DAT,b]],alpha(dark(C.g[0],.35),.6))}
  for(const X of[-560,-140,300,690])q3([[X-6,DAT,.85],[X+6,DAT,.85],[X+6,DAT,9],[X-6,DAT,9]],alpha(dark(C.g[0],.35),.35));
  for(const d of[-1,1])for(let i=5;i>=0;i--){const a=z[i],b=z[i+1],X=d*1000,k=i/7.5,cc=c=>mix(c,C.far,k*.85),w=cc(C.w[(i*2+(d>0?3:0))%6]),R=j=>rand(i*17+j+(d>0?90:0)),hh=-(560+520*R(1)+90*i),L=(u)=>a*pow(b/a,u);
    q3([[X,DAT,a],[X,hh,a],[X,hh,b],[X,DAT,b]],d<0?w:dark(w,.12));q3([[X,hh,a],[X,hh-34,a*.995],[X,hh-34,b],[X,hh,b]],lite(w,.25));q3([[X-d*40,hh-6,a],[X-d*40,hh+22,a],[X-d*40,hh+22,b],[X-d*40,hh-6,b]],dark(w,.3));
    q3([[X,DAT,a],[X,DAT-46,a],[X,DAT-46,b],[X,DAT,b]],dark(w,.4));
    // tầng trệt: cửa cuốn hoặc cửa gỗ + mái hiên
    const g0=.12,g1=.62;q3([[X,DAT-10,L(g0)],[X,170,L(g0)],[X,170,L(g1)],[X,DAT-10,L(g1)]],dark(w,.5));
    if(R(2)<.55){q3([[X,DAT-10,L(g0+.03)],[X,196,L(g0+.03)],[X,196,L(g1-.03)],[X,DAT-10,L(g1-.03)]],cc(C.lit?lite(C.win,.05):'#3a8aa0'));q3([[X,DAT-10,L(g0+.05)],[X,430,L(g0+.05)],[X,430,L(g1-.05)],[X,DAT-10,L(g1-.05)]],cc(mix(C.win,C.w[2],.55)))}
    else for(let j=0;j<8;j++){const y=200+j*54;q3([[X,y,L(g0+.02)],[X,y+40,L(g0+.02)],[X,y+40,L(g1-.02)],[X,y,L(g1-.02)]],cc(j%2?'#8fa0c8':'#7788b8'))}
    if(R(3)<.75){const cs=[cc(['#ff5a5a','#2fc7a0','#ffc93d'][i%3]),cc('#fff4dc')],N=8;for(let j=0;j<N;j++){const u=g0-.04+(g1-g0+.08)*j/N,v=g0-.04+(g1-g0+.08)*(j+1)/N;q3([[X,120,L(u)],[X,120,L(v)],[X-d*210,214,L(v)],[X-d*210,214,L(u)]],cs[j%2]);q3([[X-d*210,214,L(u)],[X-d*210,214,L(v)],[X-d*210,248,L(v)],[X-d*210,248,L(u)]],dark(cs[j%2],.18))}}
    // các tầng trên
    for(let f=0;f<3;f++){const y0=60-f*330,y1=y0-210;if(y1<hh+40)break;for(const [u,v] of[[.12,.4],[.55,.84]]){const on=R(10+f*3+u*9)<C.lit;q3([[X,y0+12,L(u-.02)],[X,y1-12,L(u-.02)],[X,y1-12,L(v+.02)],[X,y0+12,L(v+.02)]],lite(w,.3));q3([[X,y0,L(u)],[X,y1,L(u)],[X,y1,L(v)],[X,y0,L(v)]],on?cc(C.win):cc(mix(C.tr,w,.25)));q3([[X,y0,L((u+v)/2-.008)],[X,y1,L((u+v)/2-.008)],[X,y1,L((u+v)/2+.008)],[X,y0,L((u+v)/2+.008)]],lite(w,.2));
        if(R(20+f+u*7)<.4)q3([[X-d*70,y0+20,L(u+.02)],[X-d*70,y0+100,L(u+.02)],[X-d*70,y0+100,L(v-.04)],[X-d*70,y0+20,L(v-.04)]],cc('#e8ecff'))}
      if(R(30+f)<.62){const u=.05,v=.93,Y=y0+42;q3([[X,Y,L(u)],[X-d*190,Y,L(u)],[X-d*190,Y,L(v)],[X,Y,L(v)]],dark(w,.35));q3([[X-d*190,Y,L(u)],[X-d*190,Y+26,L(u)],[X-d*190,Y+26,L(v)],[X-d*190,Y,L(v)]],lite(w,.18));const n=12;for(let j=0;j<=n;j++){const q=L(u+(v-u)*j/n);const [x0,yy0]=p3(X-d*190,Y,q),[x1,yy1]=p3(X-d*190,Y-108,q);line(x0,yy0,x1,yy1,cc('#fff1d8'),max(1.5,6/q))}{const [x0,y0b]=p3(X-d*190,Y-108,L(u)),[x1,y1b]=p3(X-d*190,Y-108,L(v));line(x0,y0b,x1,y1b,cc('#fff1d8'),max(2,9/a))}
        for(let j=0;j<4;j++){const q=L(.16+.2*j),[cx,cy]=p3(X-d*150,Y-20,q),rr=54/q;dot(cx,cy-rr*.6,rr,cc(C.la[0]));dot(cx-rr*.4,cy-rr,rr*.7,cc(C.la[1]));for(let h=0;h<5;h++)dot(cx+(rand(h+j*5)-.5)*rr*2,cy-rr*1.3*rand(h*3+j),rr*.2,cc(j%2?'#ff5a9a':'#ffb03a'))}}}
    // bồn nước trên mái
    if(R(5)<.7){const [tx,ty]=p3(X+d*0,hh-34,L(.5)),q=1/L(.5);box(tx-(d>0?0:150*q),ty-170*q,150*q,130*q,cc('#c9d4f0'),30*q);box(tx-(d>0?0:150*q)+16*q,ty-44*q,16*q,44*q,cc('#8c97c4'));box(tx-(d>0?0:150*q)+116*q,ty-44*q,16*q,44*q,cc('#8c97c4'))}
    // chậu cây sát tường
    for(let j=0;j<2;j++){const q=L(.72+.16*j),[cx,cy]=p3(X-d*90,DAT-4,q),k2=1/q;poly([[cx-44*k2,cy-70*k2],[cx+44*k2,cy-70*k2],[cx+32*k2,cy],[cx-32*k2,cy]],cc(j?'#e0603a':'#3aa0c0'));for(let h=0;h<7;h++){const an=-2.6+h*.35;path_leaf(cx,cy-66*k2,an,(110+50*R(h+j))*k2,cc(h%2?C.la[0]:C.la[1]))}}}
  // cột điện + dây
  const [ex,ey]=p3(-800,DAT,1.75),[,et]=p3(-800,-760,1.75);box(ex-10,et,20,ey-et,mix('#6a5a8a',C.tr,.5));box(ex-60,et+40,120,14,mix('#6a5a8a',C.tr,.6));box(ex+12,et+90,46,64,mix('#8a93b8',C.tr,.4),8)}
function path_leaf(x,y,a,l,c){at(x,y,a+PI/2,l/100);path('M0 0Q-26-46 0-100Q26-46 0 0',c);done()}
function troi(key,o={}){const C=HEM[key];bg(...C.sky);if(key==='toi'||key==='chieu')stars({n:80,a:key==='toi'?.9:.45,seed:9});if(key==='chieu'){glow(960,520,900,'#ffb04a',.55);clouds(5,{c:'#ff9a7a',y0:120,y1:330,a:.45,s:.9})}if(key==='trua'){sun(1500,40,90);clouds(5,{y0:60,y1:260,a:.95})}if(key==='sang'){glow(960,430,900,'#fff3a0',.9);clouds(5,{c:'#fff6e0',y0:80,y1:300,a:.8})}if(key==='toi')moon(1190,150,58)}
// hẻm: vẽ troi() trước, rồi vật ở xa (nếu có), rồi hem(). rung = độ rung dây
function hem(key,o={}){const C=HEM[key],{rung=0,phoi=1,t=T}=o;stamp('hem'+key,-60,-480,2040,1620,()=>{g.translate(60,480);_hem(key)});
  // dây điện chăng ngang, dây phơi
  for(let i=0;i<7;i++){const z=1.15+i*.42,a=p3(-1000,-520+i*30,z),b=p3(1000,-600+i*40+60*(i%3),z*1.1),sg=(70+30*rand(i))/z+rung*24*sin(t*38+i*2);curve(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2+sg*2,b[0],b[1],C.tr,max(1.6,6/z))}
  if(phoi){const a=p3(-810,-170,2.3),b=p3(810,-210,2.3);const Q=u=>quad(a,[(a[0]+b[0])/2,a[1]+70+rung*16*sin(t*30)],b,u);curve(a[0],a[1],(a[0]+b[0])/2,a[1]+70+rung*16*sin(t*30),b[0],b[1],C.tr,3);
    ['#ff6a8a','#fff4dc','#ffd24a','#5fd6e0','#ff9a4a','#c9a0ff'].forEach((c,i)=>{const [x,y]=Q(.14+i*.145),s=.42+.04*(i%2);at(x,y,.12*sin(t*1.9+i)*(1+rung*2),s);if(i%3===0){path('M-60 0L60 0L84 60L48 76L44 170H-44L-48 76L-84 60Z',c);path('M10 0H60L84 60L48 76L44 170H14Z',dark(c,.16))}else if(i%3===1){box(-52,0,104,150,c,4);box(12,0,40,150,dark(c,.12),4);box(-52,118,104,12,dark(c,.25))}else{path('M-46 0H46L52 160H12L0 60L-12 160H-52Z',c);path('M8 0H46L52 160H12Z',dark(c,.16))}done()})}}
// ---------- xe số ----------
function banh(x,y,r,a,c='#1c1440'){dot(x,y,r,c);dot(x,y,r*.74,'#4a4378');for(let i=0;i<8;i++){const b=a+i*TAU/8;line(x,y,x+cos(b)*r*.72,y+sin(b)*r*.72,'#cfd3f5',r*.045)}ring(x,y,r*.76,'#e8eaff',r*.07);dot(x,y,r*.17,'#ffd24a')}
function xeSo(x,y,s,o={}){const {rot=0,c='#19b8a6',lat=0,den=0,t=T}=o;at(x,y,lat,s);if(den){g.save();fade(.5);poly([[150,-150],[620,-240],[620,40]],hgrad(150,620,'#fff3b0','#fff3b000'));g.restore()}
  line(-60,-70,-128,-46,'#8a8fb8',12);box(-190,-62,96,20,'#b9bfe0',10);banh(-118,-46,46,rot);banh(132,-46,46,rot);line(132,-46,96,-176,'#c9cff0',13);path('M112-108C150-112 178-84 180-56L166-54C160-76 140-88 112-88Z',c);path('M-166-60C-164-100-128-116-96-108L-92-92C-126-98-148-82-152-56Z',dark(c,.2));
  path('M70-172L104-176L112-92C100-56 60-46 26-50L-30-58L-20-86L44-84C66-90 76-120 70-172Z','#fff4dc');path('M84-174L104-176L112-92C100-56 60-46 26-50L8-52C60-60 92-90 84-174Z','#e0cfb8');path('M-24-54C-50-60-66-70-72-96L-28-92Z',dark(c,.35));box(-46,-66,66,30,'#6a6f9c',9);dot(-10,-50,17,'#9aa0c8');
  path('M-150-118C-110-128-40-126-6-104L-22-78C-60-70-128-84-150-118Z',c);path('M-150-118C-128-84-60-70-22-78L-26-70C-66-60-134-78-150-118Z',dark(c,.3));path('M-156-140C-120-156-40-150-2-132C-2-118-20-112-40-114C-80-118-130-116-156-126Z','#2a1a4a');path('M-150-136C-110-148-50-144-16-132','#5a4a8a',5);
  path('M76-176C70-214 96-232 122-218C132-206 128-186 112-174Z',c);dot(118,-196,14,'#fff3a0');dot(118,-196,8,'#ffffff');line(92,-212,58,-226,'#2a1a4a',11);line(100,-216,110,-246,'#8a8fb8',5);oval(112,-252,14,10,'#cfd3f5',-.2);done()}
// ---------- mèo ----------
function meo(x,y,s,o={}){const {c='#ffb14a',look=[.6,0],xu=0,dir=1,t=T,dau=0}=o;at(x,y,0,s*dir,s);const w=sin(t*2)*.2;g.beginPath();g.moveTo(-52,-26);g.quadraticCurveTo(-130,-30+w*30,-118,-110-xu*40+w*30);pen(xu?dark(c,.05):c,22+xu*20);path('M-66 0C-80-70-40-100 4-92C40-86 48-40 44 0Z',c);path('M10-90C40-84 48-40 44 0H22C28-30 26-66 10-90Z',dark(c,.14));for(let i=0;i<3;i++)curve(-58+i*14,-60-i*10,-44+i*14,-54-i*9,-40+i*16,-40-i*6,dark(c,.3),7);
  if(xu)for(let i=0;i<8;i++){const a=-2.9+i*.24;poly([[-14+cos(a)*56,-48+sin(a)*50],[-14+cos(a+.12)*92,-48+sin(a+.12)*82],[-14+cos(a+.24)*56,-48+sin(a+.24)*50]],c)}
  box(-20,-14,30,16,lite(c,.35),8);box(18,-14,30,16,lite(c,.35),8);at(26,-112,dau);path('M-50-22L-46-78L-14-48Z',c);path('M50-22L46-78L14-48Z',dark(c,.12));path('M-42-34L-40-62L-24-46Z','#ff8a9a');path('M42-34L40-62L24-46Z','#ff8a9a');oval(0,-14,56,46,c);oval(0,6,26,18,lite(c,.55));eyes(0,-20,13,{gap:3.2,look,iris:'#173a3a',c:'#d8ffb0',mood:xu?1:0});poly([[-6,-2],[6,-2],[0,5]],'#ff6a80');curve(-12,9,-6,14,0,7,'#3a1a3a',3.5);curve(12,9,6,14,0,7,'#3a1a3a',3.5);for(const d of[-1,1])for(const q of[-1,1])line(d*24,2+q*3,d*62,-2+q*9,'#ffffffcc',2.5);done();done()}
// ---------- hai võ sĩ của thế hòa: NẶNG (trọng lực) và NÓNG (sức nóng) ----------
function nang(x,y,s,o={}){const {look=[.6,.2],go=0,t=T,mood=-.8}=o;at(x,y,0,s);softShadow(0,8,190,30,.35);
  for(const d of[-1,1])oval(d*84,2,78,30,'#20145e');path('M-160 4C-230-60-220-250-90-300C-20-318 70-312 120-262C200-190 210-50 150 4C80 26-90 26-160 4Z','#3a2a9c');path('M40-306C150-290 220-60 150 4C130 12 110 14 90 16C150-100 120-240 40-306Z','#2a1b78');path('M-150-60C-170-150-140-240-70-268','#7a68e8',14);for(const [a,b,c] of[[-110,-60,26],[-40,-30,16],[90,-70,22],[-130,-170,14]]){dot(a,b,c,'#2a1b78');ring(a,b,c,'#5a48cc',5,2.6,5.4)}
  path('M-150-262C-120-330-40-352 30-344C96-336 140-300 146-262C90-286-90-290-150-262Z','#20145e');eyes(10,-196,30,{gap:2.8,look,mood,bc:'#160c48',lid:.25,lidc:'#3a2a9c'});mouth(10,-128,60,{smile:go?-.5:-.25,open:go?.35:0,c:'#160c48'});if(go)for(let i=0;i<3;i++)curve(-120+i*18,-300-i*6,-128+i*18,-320-i*6,-118+i*18,-336-i*8,'#8fd0ff',7);done()}
function nong(x,y,s,o={}){const {look=[-.6,.2],go=0,t=T,mood=-.4}=o;at(x,y,0,s);softShadow(0,8,180,30,.35);glow(0,-160,330,'#ff8a2a',.55);
  const L=(k,c,ph)=>{g.beginPath();g.moveTo(-150*k,0);const n=9;for(let i=0;i<=n;i++){const a=PI+i/n*PI,h=(i%2?1.28:.96)+.08*sin(t*9+i*2+ph);g.quadraticCurveTo(cos(a-.17)*150*k*1.12,-150*k+sin(a-.17)*150*k*(h+.05)*1.05,cos(a)*150*k*(i%2?1.02:1.06),-150*k+sin(a)*160*k*h)}g.quadraticCurveTo(150*k,20,60*k,24);g.lineTo(-60*k,24);g.quadraticCurveTo(-150*k,20,-150*k,0);g.closePath();fill(c)};for(const d of[-1,1])oval(d*70,20,66,24,'#b81f1a');
  L(1.12,'#e8321f',0);L(.98,'#ff7a1f',1);L(.78,'#ffb52a',2);eyes(-8,-160,29,{gap:2.8,look,mood,bc:'#6a1408',iris:'#5a1208'});mouth(-8,-96,58,{smile:go?.2:.6,open:go?.5:0,c:'#6a1408'});done()}
// ---------- bàn tay trọng lực khổng lồ, chỉ sang phải; dir=-1 để lật ----------
function tayNang(x,y,s,dir=1,bop=0){at(x,y,0,s*dir,s);const A='#5f4ce6',B='#3f2db4',C2='#9a8bff',ng=(a,L,w,dy,b)=>{const q=bop*.05*sin(T*5+dy),x1=-20+cos(a)*L*.55,y1=dy+sin(a)*L*.55,x2=x1+cos(a+b+q)*L*.55,y2=y1+sin(a+b+q)*L*.55;g.beginPath();g.moveTo(-40,dy*.8);g.lineTo(x1,y1);g.lineTo(x2,y2);pen(B,w+12);g.beginPath();g.moveTo(-40,dy*.8);g.lineTo(x1,y1);g.lineTo(x2,y2);pen(A,w);g.beginPath();g.moveTo(-20,dy*.8-w*.22);g.lineTo(x1,y1-w*.24);pen(C2,w*.13);oval(x2+cos(a+b)*w*.18,y2+sin(a+b)*w*.18,w*.3,w*.24,'#cfc6ff',a+b);oval(x1,y1,w*.2,w*.12,B,a+PI/2)};
  path('M-1100-130L-260-112L-230 118L-1100 180Z',B);path('M-1100-130L-260-112L-250-10L-1100 20Z',A);for(let i=0;i<5;i++)curve(-1000+i*150,-128+i*3,-960+i*150,20,-1000+i*150,170-i*10,'#3423a0',10);
  ng(.95,250,66,86,-.75);path('M-250-112C-190-190-20-190 20-110C50-30 40 80-10 130C-80 190-210 170-240 110Z',B);path('M-250-112C-190-190-20-190 20-110C34-60 30-10 10 20C-80 60-200 60-246 30Z',A);
  ng(-.62,270,60,-120,.62);ng(-.24,310,64,-62,.42);ng(.1,310,64,0,.2);ng(.4,270,58,62,-.02);
  box(-330,-138,104,284,'#ffcf4a',22);box(-330,40,104,106,'#e09a2a',22);box(-330,-138,104,26,'#ffe9a0',12);done()}
// hạt hiđrô nhỏ có mặt
function hat(x,y,r,o={}){const {c='#ff5a4a',look=[0,0],smile=.6,open=0,mood=0,rot=0}=o;dot(x+r*.06,y+r*.08,r,dark(c,.35));dot(x,y,r*.96,c);dot(x-r*.18,y-r*.2,r*.62,lite(c,.2));oval(x-r*.42,y-r*.5,r*.2,r*.12,'#ffffffcc',-.6);if(r>20){at(x,y,rot);eyes(0,-r*.05,r*.2,{look,mood});mouth(0,r*.34,r*.5,{smile,open});done()}}
// dép tổ ong, ghế nhựa, chum
function dep(x,y,s,rot=0,c='#ffffff'){at(x,y,rot,s,s*.62);path('M-250 40C-270-60-170-96-20-70C120-90 250-80 262 10C268 90 160 110 0 96C-130 116-240 110-250 40Z',dark(c,.4));path('M-250 14C-270-86-170-122-20-96C120-116 250-106 262-16C268 64 160 84 0 70C-130 90-240 84-250 14Z',c);for(let i=0;i<9;i++)for(let j=0;j<4;j++)dot(-200+i*50,-74+j*36,8,dark(c,.22));path('M-10-120C40-210 170-200 190-96L176 56C120 96 40 96-8 70Z',dark(c,.1));path('M-10-120C40-210 170-200 190-96C120-140 50-146-10-120Z',lite(c,.4));for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(18+i*52,-92+j*36,30,18,dark(c,.36),8);done()}
function ghe(x,y,s,c='#ff4a5a'){at(x,y,0,s);poly([[-70,-130],[-92,0],[-66,0],[-50,-130]],dark(c,.25));poly([[70,-130],[92,0],[66,0],[50,-130]],dark(c,.3));poly([[-46,-130],[-58,-14],[-36,-14],[-28,-130]],c);poly([[46,-130],[58,-14],[36,-14],[28,-130]],dark(c,.12));box(-84,-154,168,30,c,12);box(-84,-154,168,11,lite(c,.35),6);box(-66,-96,132,14,dark(c,.12),4);done()}
function chum(x,y,s,o={}){const {rot=0,khi='#ff7ad0',day=1}=o;at(x,y,rot,s);path('M-92-190C-170-150-176-40-96 40H96C176-40 170-150 92-190Z','#a3502f');path('M30-190C130-160 170-60 96 40H30C110-40 100-140 30-190Z','#7a3526');path('M-120-130C-140-90-136-50-112-12','#e08a56',14);for(let i=0;i<7;i++)curve(-124+i*36,-70,-106+i*36,-92,-88+i*36,-70,'#6a2c24',8);oval(0,-190,102,28,'#7a3526');oval(0,-192,86,20,'#3a1430');if(day){glow(0,-210,170,khi,.8);for(let i=0;i<7;i++)dot(-66+i*22,-200-14*sin(T*2+i*1.3),24,i%2?khi:lite(khi,.3))}done()}
// sàn gạch bông phối cảnh, vẽ sẵn một lần. hy = đường chân trời
function sanGach(key,c,hy=330){stamp('san'+key,-60,hy-10,2040,H-hy+80,()=>{g.translate(60,-hy+10);const F=(u,v)=>{const z=1/(v+.0001);return[960+(u)*z*1,hy+(H+40-hy)*z]};box(-60,hy-10,2040,H,c[0]);
  const S=430;for(let r=0;r<14;r++){const v0=1+r*.62;for(let k=-1-r*2;k<=1+r*2;k++){const Q=(a,b)=>{const v=v0+b*.62,z=1/v;return[960+(k+a-.5)*S*1.55*z*1.0*1.6,hy+(H+140-hy)*z]};if(Q(1,0)[0]<-80||Q(0,0)[0]>2000)continue;const q=min(1,r/13),m=x=>mix(x,c[4],q*.8),py=(P2,cc)=>poly(P2.map(p=>Q(...p)),m(cc));
    py([[0,0],[1,0],[1,1],[0,1]],(r+k)%2?c[1]:c[0]);py([[.5,.06],[.94,.5],[.5,.94],[.06,.5]],c[2]);py([[.5,.2],[.8,.5],[.5,.8],[.2,.5]],(r+k)%2?c[0]:c[1]);py([[.5,.32],[.58,.42],[.68,.5],[.58,.58],[.5,.68],[.42,.58],[.32,.5],[.42,.42]],c[3]);for(const [a,b] of[[0,0],[1,0],[0,1],[1,1]]){const da=a?-1:1,db=b?-1:1;py([[a,b],[a+da*.24,b],[a+da*.16,b+db*.16],[a,b+db*.24]],c[3])}
    const A=Q(0,0),B=Q(1,0),D=Q(0,1);line(...A,...B,m(dark(c[0],.35)),5/v0+1);line(...A,...D,m(dark(c[0],.35)),5/v0+1)}}})}
const GACH={chieu:['#7a2f86','#b8457e','#ffb84a','#ffe3b0','#ff9a6a'],dem:['#1d3f86','#2a63a8','#ff8a5a','#d8f0ff','#5a3f9c']};
// bokeh nền
function bokeh(n,cs,o={}){const {seed=1,y0=0,y1=500,r=90,a=.4}=o;for(let i=0;i<n;i++){g.save();fade(a*(.4+.6*rand(seed+i)));dot(1920*rand(seed+i*3)+20*sin(T*.4+i),lerp(y0,y1,rand(seed+i*7)),r*(.3+.8*rand(seed+i*11)),cs[i%cs.length]);g.restore()}}
// mây cuộn kiểu dải tròn (tinh vân), khối phẳng
function mayCuon(x,y,s,c,o={}){const {seed=1,n=9,t=T,hi=lite(c,.18)}=o;at(x,y,o.rot||0,s,s*(o.sy||1));for(let k=0;k<2;k++){for(let i=0;i<n;i++){const u=i/(n-1)*2-1,rr=(120*(1-u*u*.65)+46*rand(seed+i))*(k?.74:1);dot(u*330-(k?16:0),-40*(1-u*u)+22*sin(i*2.1+seed+t*.5)-(k?18:0),rr,k?hi:c)}}done()}
// cây muôi / gáo
function gao(x,y,rot,s,o={}){at(x,y,rot,s);box(-10,-300,20,300,'#c98a4a',10);box(2,-300,8,300,'#9a6030',6);path('M-70 0H70C70 60 40 84 0 84C-40 84-70 60-70 0Z','#c9d0ee');path('M10 0H70C70 60 40 84 10 84C40 50 40 20 10 0Z','#969ec8');oval(0,0,70,16,'#7880b0');if(o.khi){for(let i=0;i<5;i++)dot(-46+i*23,-8-8*sin(T*3+i),24,i%2?o.khi:lite(o.khi,.3))}done()}
// quả cầu đỏ khổng lồ mép mờ: nhiều lớp sương chồng nhau
function saoMo(x,y,r,o={}){const {t=T,a=1,pal=SAO.khong}=o;for(let i=6;i>=1;i--){g.save();fade(a*.17);blob(x,y,r*(1+i*.035),i%2?pal.e:'#ff7a5a',{n:26,amp:.018,seed:i*3,t,sp:.25});g.restore()}sao(x,y,r,pal,{halo:1.35,ga:.5,fl:1.3,cells:34,spin:.012,seed:4,loops:5,...o})}

// ---------- tiện ích cảnh ----------
const xAt=(s,a,b,e=inOut)=>seg(s.t,s.at(a)-.12,s.at(b)-.05,e);                  // 0→1 giữa hai cụm từ
function nay(u,l){for(const [d,h] of l){if(u<0)return h;if(u<d){const k=u/d;return 4*h*k*(1-k)}u-=d}return 0}   // độ cao khi nảy
function hemXa(key,x,y,k,phu,a=.35){camera(x,y,k);troi(key);hem(key,{phoi:0});done();dim(a,phu)}                    // hẻm phóng to làm nền xa
function thuocDo(x,y0,y1,n,p,c='#fff6c9'){const k=outCubic(p),y=lerp(y0,y1,k);line(x,y0,x,y,c,7);for(let i=0;i<=n;i++){const yy=lerp(y0,y1,i/n);if((yy-y)*(y1<y0?1:-1)<-1)continue;line(x-(i===0||i===n?26:14),yy,x+(i===0||i===n?26:14),yy,c,6)}}
function flash(u,d=.35,a=.9,c='#ffffff'){if(u>=0&&u<d)dim(a*(1-u/d),c)}
function tui(o={}){const {mo=0,gl=0,vo=0}=o;return()=>{curve(-50,24,10,60,58,96,'#7a3b2a',11);if(gl)glow(56,122,90,'#ff4a4a',.55*gl);at(56,96,.05+vo*.12*sin(T*22),1-.04*vo);path('M-44 0H44L52 58Q0 84-52 58Z','#c9743a');path('M12 0H44L52 58Q36 68 18 70Z','#a3552c');if(gl)oval(0,40,24,18,alpha('#ff6a4a',.5*gl));path(mo>.5?'M-46 2L-40-34L40-34L46 2Z':'M-46-4H46L38 30Q0 46-38 30Z','#e08f4a');if(mo<=.5)dot(0,26,6,'#ffe08a');done()}}
function maiNha(y,c,seed=1,dx=0){for(let i=-1;i<13;i++){const x=i*170-dx%170,h=60+120*rand(seed+i),w=172;box(x,y-h,w,h+500,i%2?c:dark(c,.12));poly([[x-10,y-h],[x+w/2,y-h-44-30*rand(i+seed*2)],[x+w+10,y-h]],dark(c,.3));if(i%3===0){box(x+30,y-h-70,54,46,lite(c,.16),12);line(x+40,y-h-26,x+40,y-h,dark(c,.3),6);line(x+74,y-h-26,x+74,y-h,dark(c,.3),6)}for(let j=0;j<2;j++)box(x+26+j*70,y-h+34,42,54,rand(i*3+j+seed)<.6?'#ffd98a':dark(c,.35),4);if(i%4===2){line(x+120,y-h-20,x+120,y-h-150,dark(c,.35),6);for(let j=0;j<4;j++)line(x+90+j*4,y-h-140+j*24,x+150-j*4,y-h-140+j*24,dark(c,.35),5)}}}
// người với tay chạm đúng điểm toàn cục: tr = tay thuận (bên hướng mặt), tl = tay kia
function nguoi(i,x,y,s,o={}){const d=o.dir||1,q=(P,vx)=>{if(!P)return undefined;const a=(P[0]-x)/(s*d)-vx,b=(P[1]-y)/s+92+84,L=hypot(a,b),k=L>84?84/L:1;return[vx+a*k,-84+b*k]};folk(i,x,y,s,{...o,rh:q(o.tr,36)||o.rh,lh:q(o.tl,-36)||o.lh})}
const BA={skin:'#ffc79a',hair:'#d9dcf0',top:'#1fa08a',leg:'#3a1f6e'};
function xu(k=1){for(let i=0;i<7;i++)curve(-54+i*18,-214,-62+i*20,-240-10*k,-74+i*25+6*sin(T*5+i),-262-22*rand(i+2)*k,'#d9dcf0',7);for(let i=0;i<5;i++)dot(-34+i*20,-150+26*rand(i+4),5+4*rand(i),'#3a2a5a77')}

// ==== src/01-vat-2.js
// VẬT BỔ SUNG cho nửa sau phim
// đổi hình trong cùng một cảnh: b 0→1, lát chéo từ phải qua (kieu 'tron' = mở tròn tại x,y)
function doi(b,A,B,o={}){if(b<1)A();if(b<=0)return;if(b>=1){B();return}g.save();g.beginPath();if(o.x!=null)g.arc(o.x,o.y,b*1700,0,TAU);else poly2([[W*(1-b*1.35),0],[W+9,0],[W+9,H],[W*(1-b*1.35)+W*.3,H]]);g.clip();B();g.restore()}
// NHÀ ỐNG nhìn thẳng: n tầng, mỗi tầng cao h px, chân ở (x,y). Thước đo của cả phim.
const PHO={trua:{sky:['#19a8e8','#7fe0f5','#fff3c0'],w:['#ffd45e','#5fd0c0','#ff9f80','#8fd66a','#7fb8ff','#ffb347','#f2a0c8'],win:'#2f6f9a',lit:0,g:'#d9b27a',xa:'#8fd8e8'},
 toi:{sky:['#0b0b3a','#241a78','#5a2f9c'],w:['#3a4ab0','#6a3aa8','#22789c','#8a3a8c','#2a5a98','#5040a0','#1f6f7f'],win:'#ffd25a',lit:.62,g:'#26245c',xa:'#2a2470'},
 sang:{sky:['#5fc0d8','#c9efd8','#ffe0a0'],w:['#ff9f8a','#ffcf7a','#8fd6c0','#ffb0b8','#9fc8f0','#ffd98a','#c0a8e8'],win:'#4a8aa8',lit:.2,g:'#d8a08a',xa:'#a8dcd8'},
 chieu:{sky:['#33176b','#a8348c','#ff8a5a'],w:['#c8436a','#f0803c','#8a3f9a','#e8a83a','#4c57b8','#d95a4a','#2f8a8a'],win:'#ffe08a',lit:.6,g:'#4a2a72',xa:'#7a2f80'},
 hong:{sky:['#1a0a4a','#7a1f9c','#ff4aa0'],w:['#4a2f9c','#a83a9c','#2f5ab8','#d84a8a','#6a3ac0','#3a7ac0','#e86a7a'],win:'#7affe8',lit:.7,g:'#2a1258',xa:'#4a1f7c'}};
function nhaOng(x,y,w,n,h,c,win,lit,sd){const d=dark(c,.28),l=lite(c,.28),R=i=>rand(sd*13+i);box(x,y-n*h,w,n*h,c);box(x+w*.82,y-n*h,w*.18,n*h,dark(c,.13));
  // tầng trệt: cửa hàng + mái hiên
  box(x+w*.1,y-h*.72,w*.8,h*.72,dark(c,.45));if(R(1)<.55){box(x+w*.15,y-h*.68,w*.33,h*.68,lit?win:mix(win,'#ffffff',.25));box(x+w*.52,y-h*.68,w*.33,h*.5,lit?lite(win,.3):win);box(x+w*.5,y-h*.18,w*.37,h*.18,l)}else for(let j=0;j<7;j++)box(x+w*.14,y-h*.68+j*h*.095,w*.72,h*.075,j%2?'#8fa0c8':'#7788b8');
  const ac=[['#ff5a5a','#2fc7a0','#ffc93d','#5a8aff'][floor(R(2)*4)],'#fff4dc'];for(let j=0;j<7;j++){const a=x-w*.02+j*w*1.04/7;poly([[a,y-h*.92],[a+w*1.04/7,y-h*.92],[a+w*1.1/7-w*.02,y-h*.7],[a-w*.02,y-h*.7]],ac[j%2]);dot(a+w*.06,y-h*.7,w*.07,ac[j%2])}
  for(let f=1;f<n;f++){const yy=y-f*h;box(x-w*.015,yy-h*.03,w*1.03,h*.06,l);const k=floor(R(f*3)*3),on=R(f*7+1)<lit?win:(lit?dark(win,.68):win);
    if(k===0){box(x+w*.14,yy-h*.76,w*.72,h*.72,l,4);box(x+w*.18,yy-h*.72,w*.3,h*.68,on);box(x+w*.52,yy-h*.72,w*.3,h*.68,on)}
    else if(k===1){for(const q of[.14,.56]){box(x+w*q,yy-h*.74,w*.3,h*.5,l,4);box(x+w*q+w*.025,yy-h*.71,w*.25,h*.44,on);line(x+w*(q+.15),yy-h*.71,x+w*(q+.15),yy-h*.27,l,max(1.5,w*.014))}}
    else{box(x+w*.2,yy-h*.78,w*.6,h*.74,l,w*.1);box(x+w*.24,yy-h*.73,w*.52,h*.69,on,w*.08);line(x+w*.5,yy-h*.73,x+w*.5,yy-h*.05,l,max(1.5,w*.014))}
    if(k!==1){box(x+w*.05,yy-h*.05,w*.9,h*.08,d);for(let j=0;j<=9;j++)line(x+w*(.07+j*.0955),yy-h*.32,x+w*(.07+j*.0955),yy-h*.04,'#fff1d8',max(1.5,w*.012));line(x+w*.05,yy-h*.33,x+w*.95,yy-h*.33,'#fff1d8',max(2,w*.02));for(let j=0;j<5;j++){const px=x+w*(.14+j*.17);if(R(f*9+j)<.6){dot(px,yy-h*.4,h*.1,j%2?'#1d8a5e':'#37b070');dot(px+h*.05,yy-h*.47,h*.045,['#ff5a9a','#ffd24a','#ffffff'][j%3])}}}
    else if(R(f*5)<.6){box(x+w*.3,yy-h*.2,w*.24,h*.14,'#e8ecff',3);dot(x+w*.37,yy-h*.13,h*.045,'#8a94b8')}}
  box(x-w*.03,y-n*h-h*.1,w*1.06,h*.12,l);if(R(40)<.6){const t=x+w*(.15+.3*R(41));box(t,y-n*h-h*.62,w*.4,h*.36,'#c9d4f0',h*.1);box(t+w*.05,y-n*h-h*.27,w*.04,h*.18,'#8c97c4');box(t+w*.3,y-n*h-h*.27,w*.04,h*.18,'#8c97c4')}else for(let j=0;j<4;j++){dot(x+w*(.15+j*.22),y-n*h-h*.18,h*.14,j%2?'#1d8a5e':'#37b070')}
  if(R(42)<.4){line(x+w*.8,y-n*h,x+w*.8,y-n*h-h*.8,'#3a3a6a',max(2,w*.018));for(let j=0;j<4;j++)line(x+w*(.68+j*.015),y-n*h-h*(.75-j*.12),x+w*(.92-j*.015),y-n*h-h*(.75-j*.12),'#3a3a6a',max(2,w*.014))}}
// dãy phố: ds = [[số tầng, rộng],...]; bắt đầu từ x0. Lưu sẵn thành một lớp.
function pho(ten,key,x0,y,h,ds,sd=1){const C=PHO[key],w=ds.reduce((a,b)=>a+b[1],0),top=ceil9(max(...ds.map(a=>a[0]))*h+h);stamp('pho'+ten,x0-20,y-top,w+40,top,()=>{let x=20;ds.forEach(([n,b],i)=>{if(n)nhaOng(x,top,b,n,h,C.w[(i+sd)%7],C.win,C.lit,sd+i);x+=b})})}
const ceil9=x=>Math.ceil(x);
function troiPho(key,o={}){const C=PHO[key];bg(...C.sky);if(key==='toi'||key==='hong'||key==='chieu')stars({n:120,seed:o.seed||5,a:key==='chieu'?.5:.9});else sun(o.sx||1650,150,70);
  const cc=C.xa;for(let i=0;i<15;i++){const w=110+60*rand(i),hh=(o.xh||260)*(.5+.8*rand(i+4));box(i*140-60,(o.y||900)-hh,w,hh+400,i%2?cc:dark(cc,.1));for(let r=0;r<hh/46-1;r++)for(let q=0;q<3;q++)if(rand(i*31+r*7+q)<.5)box(i*140-44+q*32,(o.y||900)-hh+20+r*46,14,20,C.lit>.3?alpha(C.win,.55):lite(cc,.25))}
  if(!C.lit||key==='sang')clouds(5,{y0:70,y1:330,a:.85})}
function via(y,key){const C=PHO[key];box(-400,y,2720,500,C.g);box(-400,y,2720,22,lite(C.g,.3));for(let i=0;i<24;i++)line(-300+i*110,y+22,-380+i*124,y+400,dark(C.g,.15),4);box(-400,y+70,2720,10,dark(C.g,.2))}
// thước dọc có vạch từng tầng
function thuocTang(x,y,h,n,p,o={}){if(p<=0)return;const {c='#fff6c9',so}=o,k=n*outCubic(p);box(x-26,y-k*h,52,k*h,'#ffcf3a',8);box(x+8,y-k*h,18,k*h,'#e8a02a',8);for(let i=0;i<=k+.001;i+=.5)line(x-26,y-i*h,x-26+(i%1?16:34),y-i*h,'#5a2a0a',i%1?4:7);if(so)for(let i=1;i<=k+.01;i++)if(so===1||so.includes(i))text(x-62,y-i*h,String(i),o.size||40,{c,w:900,outline:8,oc:'#1b0b3a'})}
// người nhìn từ xa dùng folk() ; ghế, xe lấy từ 00-vat.js
// ---------- kính thiên văn trên giá ----------
function kinh(x,y,s,a=-.7,o={}){const {c='#e8ecff',dir=1}=o;at(x,y,0,s*dir,s);for(const d of[-1,0,1])line(0,-120,d*60,0,'#5a4a8a',13);dot(0,-124,20,'#8a7ac0');at(0,-130,a);box(-90,-30,210,60,c,12);box(-90,4,210,26,dark(c,.2),12);box(110,-42,60,84,'#ff6a5a',12);box(110,6,60,36,'#c8403f',12);oval(170,0,10,36,'#8fe8ff');box(-130,-18,46,36,'#5a4a8a',8);done();done()}
// ---------- cúp vàng ----------
function cup(x,y,s,o={}){const {rot=0,face}=o;at(x,y,rot,s);for(const d of[-1,1]){g.beginPath();g.ellipse(d*92,-190,46,58,0,0,TAU);pen('#e8961f',18);g.beginPath();g.ellipse(d*92,-194,46,58,0,0,TAU);pen('#ffd75a',8)}box(-22,-110,44,70,'#e8961f');box(-70,-46,140,28,'#ffcf3a',8);box(-92,-22,184,40,'#8a3a1f',8);box(-92,-22,184,12,'#c25a2f',6);path('M-104-270H104C104-170 70-100 0-96C-70-100-104-170-104-270Z','#ffc42e');path('M34-270H104C104-170 70-100 0-96C50-130 56-200 34-270Z','#eb9a22');path('M-84-256C-80-190-66-150-40-124','#fff3b8',14);box(-114,-286,228,26,'#ffe27a',12);if(face)face();else{eyes(0,-206,15,{gap:3,look:o.look||[0,0],mood:o.mood||0,bc:'#7a3a0a'});mouth(0,-168,34,{smile:o.smile??.6,open:o.open||0,c:'#7a3a0a'})}done()}
// ---------- vệ tinh đo khoảng cách ----------
function veTinh(x,y,s,rot=0,o={}){at(x,y,rot,s);path('M-190 40L190 40L150 74H-150Z','#e8a02a');for(let i=0;i<9;i++)line(-180+i*45,40,-144+i*36,74,'#b8701a',5);oval(0,40,190,26,'#ffcf4a');oval(0,36,150,17,'#3a2f7a');box(-70,-90,140,126,'#dfe6fb',18);box(20,-90,50,126,'#b4bfe6',18);box(-54,-74,108,60,'#2a1f6a',14);dot(0,-44,24,'#5ad8ff');dot(0,-44,14,'#0f1a4a');dot(-7,-51,6,'#fff');for(const d of[-1,1]){line(d*70,-40,d*110,-60,'#8a94c4',9);dot(d*114,-62,10,'#ff5a5a')}if(o.chop)glow(0,-44,260,'#ffffff',o.chop);done()}
// ---------- chòm khí nóng, bát phở, lọ ----------
function batPho(x,y,s){at(x,y,0,s);softShadow(0,150,330,44,.4);path('M-330-20C-320 90-190 150-90 160H90C190 150 320 90 330-20Z','#f4f6ff');path('M80 160H90C190 150 320 90 330-20H240C230 70 170 130 80 160Z','#c4cdf0');for(let i=0;i<11;i++){const u=-1+i*.2,px=u*290,py=60+70*(1-u*u);at(px*.86,py*.72,0,.9);path('M-14-14Q0-26 14-14Q24 0 14 14Q0 26-14 14Q-24 0-14-14Z',i%2?'#3a6ae0':'#e8465a');done()}oval(0,-20,330,74,'#dfe6fb');oval(0,-18,300,60,'#e8a24a');oval(0,-12,280,50,'#f2bb62');
  for(let i=0;i<9;i++){const a=i*.7;curve(-190+i*42,-10+10*sin(a),-150+i*40,-44+8*cos(a),-90+i*36,-6+12*sin(a+1),'#fff8e4',11)}for(const [a,b,r] of[[-150,-20,.2],[-40,4,-.2],[90,-26,.3]]){at(a,b,r);oval(0,0,66,22,'#a8543a');oval(-6,-5,48,12,'#d98a68');done()}for(let i=0;i<16;i++){const a=rand(i)*TAU,q=sqrt(rand(i+7));oval(cos(a)*250*q,-14+sin(a)*40*q,11,6,i%3?'#3fae4a':'#8fd84a',a)}for(const [a,b] of[[190,-14],[-220,-4]]){dot(a,b,9,'#e8283a');dot(a+16,b+6,8,'#e8283a')}done()}
function lo(x,y,w,h,o={}){const {c='#bfeaff',nap='#ff8a4a',draw}=o;softShadow(x,y+6,w*.62,30,.4);g.save();fade(.35);box(x-w/2,y-h,w,h,c,60);g.restore();clip(()=>g.roundRect(x-w/2+14,y-h+14,w-28,h-28,50),()=>draw&&draw());g.beginPath();g.roundRect(x-w/2,y-h,w,h,60);pen('#eafaff',14);g.save();fade(.6);box(x-w/2+34,y-h+70,22,h*.5,'#ffffff',11);box(x-w/2+34,y-h*.42,22,h*.12,'#ffffff',11);g.restore();if(nap){box(x-w*.42,y-h-56,w*.84,66,nap,16);box(x-w*.42,y-h-20,w*.84,30,dark(nap,.2),12);for(let i=0;i<9;i++)line(x-w*.38+i*w*.095,y-h-48,x-w*.38+i*w*.095,y-h+4,dark(nap,.2),4)}}
// ---------- trâu nằm ----------
function trau(x,y,s){at(x,y,0,s);softShadow(0,10,330,36,.45);path('M-330 0C-350-120-240-190-60-186C90-186 190-150 214-90L250 0Z','#4a4668');path('M-330 0C-338-50-320-100-280-136C-250-60-120-20 60-14L250 0Z','#38345a');path('M-318-96C-370-90-372-30-346-6','#38345a',14);dot(-346,-2,15,'#2a2648');path('M170-116C170-190 250-214 312-190C372-168 380-110 352-78C330-52 250-40 208-62C184-74 170-96 170-116Z','#565278');path('M330-120C372-120 392-92 380-70C368-48 326-50 314-70Z','#8a84a8');dot(352,-86,6,'#2a2648');dot(370,-80,6,'#2a2648');path('M214-184C170-270 60-262 40-226C90-240 150-226 178-172Z','#e8dcc8');path('M286-196C300-280 410-300 440-250C390-262 330-240 320-184Z','#e8dcc8');path('M190-150C140-168 120-140 132-118C156-116 184-124 198-134Z','#38345a');eyes(282,-138,13,{gap:3.4,look:[.2,-.8],lid:.2,lidc:'#565278'});path('M-120 0C-110-40-20-46 30-26L60 0Z','#565278');done()}
// ---------- cát bụi, vết nứt ----------
function nut(y0,y1,c,sd=1){for(let r=0;r<6;r++){const y=lerp(y0,y1,pow(r/6,1.4)),y2=lerp(y0,y1,pow((r+1)/6,1.4)),n=9-r;for(let i=0;i<=n;i++){const x=(i+(r%2)*.5)*W/n-60+40*rand(sd+r*9+i),x2=(i+.5+((r+1)%2)*.5-.5)*W/(n)+50*rand(sd+i*3+r)-40;line(x,y,x2,y2,c,3+r*1.6);line(x,y,x+W/n*(.9+.2*rand(i)),y+14*(rand(i+r)-.5),c,3+r*1.4)}}}
// tay áo chìa vào khung, bàn tay ngửa nâng vật; (x,y) = tâm lòng bàn tay
function longTay(x,y,s,c='#ffb27d'){const d=dark(c,.16),l=lite(c,.25);at(x,y,0,s);path('M-250 60C-330 110-420 300-440 620H240C250 420 330 250 300 90Z',d);path('M-280 20C-300 150-230 260-60 280C120 290 270 220 300 60C300-10 220-40 120-30H-170C-240-40-280-20-280 20Z',c);
  for(const [a,b,r,L,w] of[[-238,-10,-.42,190,74],[-120,-46,-.14,226,78],[4,-52,.06,232,78],[122,-36,.26,200,72]]){at(a,b,r);box(-w/2,-L,w,L+80,d,w/2);box(-w/2,-L,w-12,L+70,c,w/2-6);box(-w*.26,-L+12,w*.4,30,l,14);curve(-w*.3,-L*.5,0,-L*.46,w*.24,-L*.5,d,6);done()}
  path('M250 40C330 10 420-50 446-110C462-150 410-172 380-142C330-90 250-60 200-20Z',c);path('M250 40C330 10 420-50 446-110C440-60 360 40 280 110Z',d);path('M392-142C414-160 440-150 440-126C430-112 404-112 394-122Z',l);oval(10,110,210,96,l);oval(20,122,190,84,mix(c,l,.45));curve(-190,60,-60,170,150,190,d,8);curve(-160,20,20,60,220,30,d,7);done()}
// xe ben chở hiđrô; gốc ở mặt đường, giữa hai bánh
function xeBen(x,y,s,o={}){const {rot=0,quay=0,c='#2f9ad8'}=o;at(x,y,rot,s);box(-150,-62,280,26,'#2a1a4a',8);for(let i=0;i<7;i++)hat(-118+i*28,-150-16*sin(i*2.1),26,{c:i%2?'#f2354a':'#ff7a8a',open:.1});path('M-168-150H40L24-62H-140Z','#ffc93d');path('M-168-150H40L36-128H-160Z','#ffe58a');path('M-30-150H40L24-62H-40Z','#e89a1f');path('M48-160H104C124-158 134-120 138-104V-44H48Z',c);path('M48-70H138V-44H48Z',dark(c,.25));path('M64-146H102C112-144 118-120 120-106H64Z','#d8f6ff');box(124,-74,16,16,'#fff3a0',5);banh(-104,-30,32,quay);banh(-34,-30,32,quay);banh(94,-30,32,quay);done()}

// ==== src/10-hat-vung.js
// CHƯƠNG 0 + NẤC 1: con hẻm, thang, sao lùn đỏ
KZ.enter({'bay-tang':{type:'cut'},'go-cua':{type:'zoom',x:960,y:260,len:.7},'cau-hoi':{type:'push',dir:'up',len:.5},'tau-hoa':{type:'wipe',dir:'left',len:.6},'chan-troi-do':{type:'iris',x:1230,y:430,len:.6},'bung-phat':{type:'cut'},'noi-che':{type:'zoom',x:1330,y:520,len:.7},'ngon-nen':{type:'wipe',dir:'up',len:.6},'cat-tui':{type:'wipe',dir:'right',len:.5}});
KZ.film({
'hon-bi'(s){
  const k=xAt(s,'thu nhỏ','Vừa bằng'),R=640*pow(92/640,k),ve=s.hit('Vừa bằng'),t0=s.at('thả nó')-.1,u=s.t-t0,ir=seg(u,0,.55,inOut);
  if(ir<1){space({c:['#0c0a3a','#2b1370','#5a1f8c'],neb:['#b32b8f','#ff6a3a','#3a4fd8'],seed:3,dx:-s.t*20});
    for(let i=0;i<46;i++){const a=rand(i)*TAU,q=frac(rand(i+9)-s.t*.9),d=lerp(180,1250,q);g.save();fade(k*(1-k)*3.4*(1-q));line(960+cos(a)*d,540+sin(a)*d,960+cos(a)*(d+130*q+30),540+sin(a)*(d+130*q+30),i%2?'#ffd28a':'#ff8ac0',5);g.restore()}
    const pr=[['#c9a58a',.9,16],['#ffc98a',1.12,26],['#3f9bff',1.36,28],['#ff6a4a',1.6,20],['#e8b07a',2.05,64]];
    pr.forEach(([c,d,r],i)=>{const a=i*2.2+.6+s.t*.25,q=R/640,D=640*d*pow(q,1.15);g.save();fade((1-k*.9)*.5);g.beginPath();g.ellipse(960,540,D*1.15,D*.62,-.12,0,TAU);pen('#ffd9b0',3);g.restore();if(q>.17){const x=960+cos(a)*D*1.15,y=540+sin(a)*D*.62;if(sin(a)<0)sphere(x,y,r*q+3,c)}});
    if(ve<0)sao(960,540,R,'vang',{seed:2,spin:.03,loops:7});else{const z=seg(ve,.05,.75,outBack),rr=lerp(92,235,z),kep=seg(ve,.35,.8,outCubic)-seg(u,-.02,.2),dr=u>-.02?1500*pow(max(0,u+.02),2):0;ngonTay(960-rr*kep-520*(1-kep),620+260*(1-kep),-1,.95);bi(960,540+dr,rr,{rot:-.4+s.t*.5});ngonTay(960+rr*kep+520*(1-kep),620+260*(1-kep),1,.95)}
    pr.forEach(([c,d,r],i)=>{const a=i*2.2+.6+s.t*.25,q=R/640,D=640*d*pow(q,1.15);if(q>.17&&sin(a)>=0){const x=960+cos(a)*D*1.15,y=540+sin(a)*D*.62;if(i===2)earth(x,y,r*q+3,{});else sphere(x,y,r*q+3,c)}});
    burst(960,540,ve,{r:420,n:34,size:18});shock(960,540,ve,{r:560,c:'#ffe9a8'});
    if(ve>.6)ruler(725,850,470,'1,5 cm',{p:seg(ve,.6,1.1)*(u>-.1?0:1),up:false,size:76,c:'#ffe9a8'});else ruler(868,690,184,'1,5 cm',{p:s.on('một phân rưỡi',.5)*seg(ve,.12,0),up:false,size:54,c:'#ffe9a8'})}
  if(ir>0){g.save();g.beginPath();g.arc(960,540,ir*1130,0,TAU);g.clip();
    const Z=lerp(2.5,1.22,seg(u,.1,2.1,outCubic)),h=nay(u-.42,[[.46,300],[.36,130],[.26,46]]),fy=u<.42?lerp(-900,0,inCubic(u/.42)):-h,X=lerp(90,-60,seg(u,.4,2.3)),[bx,by]=p3(X,DAT+fy,Z),[gx,gy]=p3(X,DAT,Z),br=62/Z*1.3;
    camera(960,540+40*(1-ir),1.03);troi('chieu');hem('chieu');glow(gx,gy,360/Z,'#ffb03a',.75);softShadow(gx,gy,90/Z*1.2,20/Z,.4);
    xeSo(300,985,1.15);meo(1500,985,1.25,{dir:-1,look:[clamp((bx-1500)/-300,-1,1),clamp((by-880)/300,-1,.8)],dau:.1*sin(s.t*3)});ghe(1730,1050,1.05);ghe(1590,1086,.8,'#3a9bff');
    bi(bx,by-br,br,{rot:-u*5});for(const q of[.42,.88,1.24]){puff(gx,gy,u-q,{r:70/Z,dur:.5,c:'#ffd9a0',rise:16});}
    leafy(-20,1130,1.35,.45);motes(24,{c:'#ffe08a',a:.6});done();g.restore();ring(960,540,ir*1130,'#ffe9a8',14*(1-ir)+.1)}
},
'bay-tang'(s){
  const k=seg(s.t,.25,s.at('tòa nhà')+.15,x=>pow(smooth(x),1.25)),R=lerp(34,385,k)*(1+.03*sin(s.t*8)*k*(1-k)*4),cy=lerp(540,175,smooth(k*1.1)),ru=k*(1-seg(k,.92,1));
  const [sx,sy]=shake(10*ru);camera(960+sx,cy+sy,1.0+.02*s.p);troi('chieu');glow(960,470-R,R*2.3,'#ff5a3a',.6*k);
  saoMo(960,500-R*.98,R,{seed:4,spin:.02});hem('chieu',{rung:ru*1.4});g.save();fade(k*.22);box(-60,300,2040,900,vgrad(300,1100,'#ff4a3000','#ff4a30'));g.restore();
  bi(...p3(-40,DAT-46,1.22),44,{rot:-9});const p=s.on('tòa nhà',.8);thuocDo(960+R*1.04+46,490,500-R*1.98,7,p);
  tag(960+R*1.04+190,500-R*1.98+60,'7 TẦNG',{p:s.on('bảy tầng',.45),size:66,b:'#2a1550',c:'#ffe08a'});done();
  const d=(540-cy)*.55;folk(0,250,1130+d*.6,2.15,{look:[.7,-1],open:.7*k,mood:1,rh:[74,-110-60*k]});folk(3,1690,1150+d*.6,2.25,{dir:-1,look:[.6,-1],open:.6*k,mood:1,lh:[-60,-40]});meo(1395,1075+d*.6,1.15,{dir:-1,look:[.5,-1],xu:seg(k,.3,.6)});leafy(-10,1130,1.2,.45);leafy(1930,1130,1.2,-.45);vignette(.25)
},
'go-cua'(s){
  const g1=s.at('gõ cửa'),vao=s.on('khoảng không',.6,.2,inOut),den=seg(s.t,-.5,s.at('bay tới')+.4,inOut),kn=[0,.28,.56].map(d=>s.t-g1-d+.15),nk=max(...kn.map(u=>u>-.12&&u<.14?1-abs(u)/.14:0)),mo=s.on('không có tường',.9,.3,inOut);
  bg('#33176b','#8a2f8c','#ff7a5a','#ffc26a');stars({n:60,a:.5,seed:5});clouds(5,{c:'#ff9a7a',a:.45,y0:140,y1:420});maiNha(960,'#6a2a78',3,s.t*8);maiNha(1075,'#3a1a5a',8,s.t*16);
  camera(lerp(900,1040,vao),540,lerp(1.02,1.12,vao)-.08*mo);saoMo(1640,560,830,{seed:4,spin:.01,n:70,cells:46});
  const cx=850,cy=560;kn.forEach(u=>{if(u>0&&u<.9)for(let i=0;i<3;i++){const q=u/.9-i*.12;if(q>0){g.save();fade((1-q)*.8);g.beginPath();g.ellipse(cx,cy,30+80*q,60+190*q,.05,0,TAU);pen('#ffe0b0',9*(1-q)+1);g.restore()}}});
  const x=lerp(lerp(120,640,den),1120,vao),y=lerp(700,560,den)+20*vao+18*sin(s.t*2)*(1-den);
  // chỗ gõ mở toang: bên trong chỉ là khí loãng, vài hạt trôi
  if(vao>.02){const wx=lerp(900,1130,vao)+60*mo,wy=560,wr=lerp(60,400,vao)+230*mo,V=(k,c)=>{smoothPts(Array.from({length:44},(_,i)=>{const a=i/44*TAU,q=wr*(k+(i%2?.045:-.03)*(1+.5*sin(i*1.7+s.t*3))+.03*sin(a*3+s.t));return[wx+cos(a)*q*1.12,wy+sin(a)*q]}));fill(c)};
    g.save();g.beginPath();g.arc(1640,560,862,0,TAU);g.clip();V(1.13,'#8a1236');V(1.07,'#ff6a35');V(1.0,'#ffd9a8');g.save();smoothPts(Array.from({length:40},(_,i)=>{const a=i/40*TAU;return[wx+cos(a)*wr*1.06,wy+sin(a)*wr*.95]}));g.clip();
    g.fillStyle=vgrad(wy-wr,wy+wr,'#ffc7a8','#ffe9cf','#ffb59a');g.fillRect(wx-wr*1.3,wy-wr*1.2,wr*2.6,wr*2.4);for(let i=0;i<9;i++){const yy=wy-wr+rand(i)*2*wr,xx=wx+(rand(i+5)-.5)*2*wr+30*sin(s.t*.6+i);g.save();fade(.5);for(let j=0;j<4;j++)oval(xx+j*70-100,yy+14*sin(j*2+i),110-12*j,30,i%2?'#ffffff':'#ff9f90');g.restore()}
    for(let i=0;i<15;i++){const a=rand(i)*TAU+s.t*(.25+.4*rand(i+2)),q=wr*(.32+.62*rand(i+8)),px=wx+cos(a)*q,py=wy+sin(a)*q*.86;curve(px,py,px+34*sin(a),py-34*cos(a),px+62*sin(a+.35),py-62*cos(a+.35),'#ff8a6a99',7);hat(px,py,15+10*rand(i+3),{c:i%2?'#ff6a4a':'#ffa03a',look:[-sin(a),cos(a)],open:.1})}
    g.restore();g.restore();
    // vệt khí cuộn sau lưng Đom
    for(let i=0;i<4;i++){const q=i/4;ring(x-150-90*i,y+30*(i%2?1:-1)+10*sin(s.t*3+i),34+10*i,alpha('#fff3dc',.75*(1-q)*vao),9,s.t*2+i,s.t*2+i+4.4)}}
  const tim=s.on('không có tường',.5);dom(x,y,2.0,{dir:tim>0&&sin(s.t*2.4)<0?-1:1,look:tim>.5?[.7,-.1]:[.9,0],mood:vao>.4?1:0,open:vao*.6,glow:.95,lh:tim>.3?[-104,-10+40*sin(s.t*8)]:undefined,rh:tim>.3?[104,-10+40*sin(s.t*8+2)]:vao>.2?[118,20+14*sin(s.t*14)]:den>.8?[100+22*nk,6]:undefined,smile:vao>.4?.1:.8});
  done();vignette(.2)
},
'cau-hoi'(s){
  const xg=seg(s.t,.15,s.at('Muốn biết')-.1,inOut),leo=s.on('leo từng nấc',2.2,.2,smooth),cy=lerp(lerp(-2550,520,xg),260,leo),kk=lerp(.82,1,xg);
  camera(lerp(1080,960,xg),cy,kk);g.fillStyle=vgrad(-4300,1300,'#12063a','#3a1288','#a0258f','#ff5f6a','#ffb45a','#fff0a8');g.fillRect(-900,-4400,3800,6400);
  for(let i=0;i<150;i++){const y=-4300+3300*rand(i*3.1),x=-400+2800*rand(i);g.save();fade((.5+.5*sin(s.t*2+i))*clamp((-900-y)/900));i%13?dot(x,y,2.5+3*rand(i+7),'#fff'):spark(x,y,16,'#ffe9b8');g.restore()}
  saoMo(1500,-2550,900,{seed:4,spin:.012,n:70,cells:46});
  mayCuon(300,-1700,1.5,'#7a1f86',{seed:3});mayCuon(1900,-1500,1.7,'#a8288a',{seed:5});sao(1380,-960,430,'cam',{seed:7});mayCuon(250,-900,1.3,'#d8407f',{seed:8});sao(1270,-250,205,'xanh',{seed:3});mayCuon(1950,-420,1.3,'#f0706f',{seed:2});mayCuon(120,-160,1.2,'#ff8f6a',{seed:9});
  bi(1130,170,72,{rot:s.t});vung(1040,430,.34);mayCuon(1700,330,1.2,'#ffb87a',{seed:4});
  // thang tre
  const TX=y=>770+(900-y)*.035;for(const d of[0,150]){g.beginPath();g.moveTo(TX(1100)+d,1100);g.lineTo(TX(-3400)+d,-3400);pen('#b9762f',30);g.beginPath();g.moveTo(TX(1100)+d-7,1100);g.lineTo(TX(-3400)+d-7,-3400);pen('#f0b65a',10)}
  for(let y=1000;y>-3300;y-=104){line(TX(y)-16,y,TX(y)+166,y-5,'#8a5220',24);line(TX(y)-14,y-5,TX(y)+164,y-10,'#ffd07a',9);for(const d of[0,150])ring(TX(y)+d,y,16,'#7a4418',7)}
  for(const [y,x2,yy] of[[376,1040,392],[64,1130,104],[-560,1270,-440],[-1496,1380,-1370]]){curve(TX(y)+150,y,(TX(y)+x2)/2+40,y+10,x2,yy,'#7a4418',9);dot(TX(y)+150,y,13,'#ffd07a')}
  hills(930,'#e8703f',{seed:4,amp:50,base:1700});hills(1010,'#b83a5a',{seed:9,amp:40,base:1700});
  const dy=lerp(760,330,leo),bob=abs(sin(s.t*7))*16*(leo>0&&leo<1?1:0);dom(560,dy-bob,1.55,{look:[.7,-.9],open:.35*leo,glow:.9,lh:[-20,74],rh:[34,74],hat(){bi(8,84,40,{rot:s.t*.5,gl:.8});dot(-28,84,12,'#ffd9a0');dot(44,84,12,'#ffd9a0')}});
  leafy(140,1130,1.4,.3,{a:'#8a1f4a',b:'#d8483f'});leafy(1800,1140,1.5,-.35,{a:'#8a1f4a',b:'#d8483f'});done()
},
'hat-vung'(s){
  const u=s.hit('sao lùn đỏ')+.15,x=lerp(2050,1170,seg(u,0,1.25,outCubic)),h=nay(u,[[.42,230],[.36,130],[.27,60],[.2,24]]),gi=seg(u,.75,.95)-seg(u,1.3,1.8),so=s.on('Đặt cạnh',.8,.1,inOut);
  camera(lerp(900,985,so),lerp(560,600,so),lerp(1.02,1.16,so));hemXa('chieu',960,640,2.1,'#5a1f6a',.35);bokeh(16,['#ffd24a','#ff7a9a','#6fe0d8'],{y0:-40,y1:330,r:60,a:.6});sanGach('chieu',GACH.chieu,350);
  dep(1560,470,1.15,.06,'#f4f6ff');dep(1880,560,1.2,-.16,'#f4f6ff');ghe(300,470,1.5,'#e8354f');
  g.save();fade(.5);softShadow(760,868,330,46,.7);g.restore();glow(790,880,520,'#ffb03a',.5);
  bi(740,560-10*gi,300,{rot:-.5+.06*sin(s.t)+gi*.1,face:(x,y,r)=>mat(x+20,y-10,r,{k:.13,look:[u>0?.9:-.3,u>0?.55:0],mood:gi>.1?1:0,open:gi*.5,smile:.7})});
  if(u>0){softShadow(x,868,60,12,.5);vung(x,816-h,.5,{rot:-u*7*(1-seg(u,1,1.3)),look:[-.8,-.7],sq:nay(u,[[.42,-1],[.36,0]])*0,open:so*.5})}
  tag(700,190,'MẶT TRỜI',{p:s.on('Đặt cạnh',.4),size:46,b:'#7a1f5a',c:'#ffe08a'});tag(1230,680,'CẬN TINH',{p:s.on('Cận Tinh',.4,-.7),size:46,b:'#c91f3f'});
  leafy(1960,1120,1.1,-.5,{a:'#3a1050',b:'#8a2468'});done();vignette(.3)
},
'tau-hoa'(s){
  const t1=s.at('Hà Nội'),t2=s.at('hơn bốn trăm'),ta=s.at('mà vẫn'),q=clamp((s.t-ta)/(t2-ta+.35)),v=1500*(1-cos(q*PI))*.5*3.2,dx=v,run=sin(q*PI);
  bg('#2b3f9e','#ff7f7a','#ffc27a','#ffe9a0');glow(1320,540,620,'#fff0a0',.85);sun(1320,520,115,{halo:1.6});clouds(6,{c:'#ffb0a0',y0:90,y1:330,a:.8,s:1});
  // núi đá vôi xa, biển
  for(let i=0;i<9;i++){const x=(i*330-dx*.05)%2700-200,h=90+130*rand(i+4);path_da(x,590,150+60*rand(i),h,'#8f5a9e')}
  box(0,585,W,240,vgrad(585,800,'#ff9f7a','#2fb0b8'));for(let i=0;i<40;i++){const y=596+i*i*.13,x=frac(rand(i)-dx*.00002*(i+4)+s.t*.004)*2100-90;box(x,y,50+90*rand(i+4),4,'#fff0c0aa',2)}
  for(let i=0;i<3;i++){const x=(1700-i*820-dx*.12+3000)%2600-200;at(x,650+i*16,.03*sin(s.t*2+i),.8+.2*i);path('M-90 0H90L62 34H-66Z','#7a2f4a');path('M-84 6H84L78 14H-78Z','#ffd24a');box(-20,-34,44,34,'#2f6f9a',6);line(30,0,30,-110,'#5a2440',6);path('M34-108L92-24H34Z','#ff6a4a');done()}
  hills(790,'#3fb58a',{seed:3,amp:26,dx:dx*.35});for(let i=0;i<12;i++){const x=(i*230-dx*.55)%2700;dua(x<-200?x+2700:x,850,1.0+.25*rand(i),i)}
  box(0,840,W,300,'#1f8f7a');grass(860,'#46c98a',{h:46,n:70});
  // đường ray
  box(0,952,W,60,'#5a3a5e');for(let i=0;i<34;i++){const x=(i*70-dx*1.0)%2380;box((x<0?x+2380:x)-120,944,34,30,'#8a5a5a',4)}box(0,936,W,12,'#d8d0e8');box(0,944,W,5,'#7a7096');
  const b=5*sin(s.t*23)*run;at(0,b*.5);toa(1420,930,dx,'dau');toa(690,930,dx,'cho');toa(-40,930,dx,'khach');done();
  const xg=seg(q,.97,1);vung(690,728+b-10*abs(sin(s.t*6))*run-46*xg*abs(sin(s.t*5)),1.12,{look:[.8,-.2],open:.5*run,smile:.9,rot:-.07*run});g.save();fade(run*.8);for(let i=0;i<5;i++)curve(560-i*6,640+i*46,430,640+i*46+8*sin(s.t*9+i),330-i*20,650+i*46,'#fff4d0',6);g.restore();
  // cột cây số
  cot((1180-dx+0),'HÀ NỘI','0 km');cot(430+4800-dx,'ĐỒNG HỚI','');
  tag(960,120,vn(round(q*433))+' km',{p:s.on('xa lắc',.4),size:78,b:'#2b1a5e',c:'#ffe08a',r:-.02});if(run>.05)speedLines({n:14,a:.35*run,sp:2.4,c:'#fff6d8'})
},
'sao-tho'(s){
  const b=s.on('Nhẹ hơn chút nữa',.6,.25,inOut);
  if(b<1){bg('#0a2f4a','#0f6f7a','#e8a04a');stars({n:90,a:.8,seed:8});nebula(['#1fa89a','#ffb04a'],{a:.35,seed:3});const v=s.on('Một trong những',.8,.1,outBack);
    camera(960,540,1+.03*s.p);saoTho(560,540,250,s.t);const R=250*max(.01,v);sao(1400,540,R,'do',{seed:6,face:(x,y,r)=>mat(x,y,r,{look:[-.9,0],smile:.8,open:.3*s.on('cỡ Sao Thổ',.3),k:.14})});
    const e=s.on('cỡ Sao Thổ',.5);if(e>0){g.setLineDash([22,18]);line(960-900*e,290,960+900*e,290,'#fff4c0',5);line(960-900*e,790,960+900*e,790,'#fff4c0',5);g.setLineDash([])}
    tag(560,930,'SAO THỔ',{p:seg(s.t,.5,.9)*(1-s.on('Nhẹ hơn chút nữa',.2,.5)),size:50,b:'#8a4a1a'});tag(1400,930,'MỘT NGÔI SAO THẬT',{p:s.on('nhỏ nhất',.4)*(1-s.on('Nhẹ hơn chút nữa',.2,.5)),size:50,b:'#c91f3f'});rock(960+20*sin(s.t),1010,60,{c:'#4a8a8a',rot:s.t*.2});rock(120,160,90,{c:'#2f6a7a',seed:4,rot:-s.t*.1});done()}
  if(b>0){g.save();g.beginPath();poly2([[W*(1-b*1.35),0],[W+9,0],[W+9,H],[W*(1-b*1.35)+W*.3,H]]);g.clip();
    const hut=s.on('nhóm bếp hụt',.8,.1),ch=(1-hut)*(.45+.35*abs(sin(s.t*3.1)*sin(s.t*7.7)));bg('#1a1140','#3a1a5a','#7a3a4a');
    // bếp quê: vách, kệ, chai lọ
    for(let i=0;i<9;i++)box(i*220-20,0,206,800,i%2?'#4a2458':'#43204f',6);box(0,300,W,26,'#2a1238');for(let i=0;i<9;i++){const x=120+i*210,c=['#2fa89a','#e8703f','#ffc24a','#c94a7a'][i%4];if(i>3&&i<6)continue;path(`M${x-34} 300V${230-20*rand(i)}Q${x-34} 200 ${x-12} 192V160H${x+12}V192Q${x+34} 200 ${x+34} ${230-20*rand(i)}V300Z`,c);box(x-22,214,10,70,lite(c,.4),5)}
    box(0,800,W,300,vgrad(800,1080,'#8a4a3a','#4a2038'));for(let i=0;i<8;i++)line(i*280-60,1080,i*230+160,800,'#5a2a34',6);glow(900,640,720,'#ff5a2a',.75*ch+.05);
    bepThan(900,900,1.35,ch);const by=520+4*sin(s.t*3);sao(900,by,200,s_mixPal(SAO.nau,SAO.do,ch*.55),{halo:1.5,ga:.5*ch,fl:.5+ch*.5,seed:9,face:(x,y,r)=>mat(x,y,r,{k:.13,lid:.35+.35*hut,look:[.5,.2],smile:hut>.5?-.5:.2,shut:hut>.8?1:undefined,ma:0,c:'#1a0616'})});
    smoke(900,340,{n:12,h:360,w:60+50*hut,c:'#8a7aa8'});puff(900,480,s.hit('nhóm bếp hụt')-.15,{r:330,c:'#a59ac0',dur:1.4,n:12});for(let i=0;i<10;i++){const q=frac(i/10+s.t*.7);g.save();fade((1-q)*ch*1.6);dot(900+(rand(i)-.5)*340+30*sin(s.t*4+i),760-q*420,6+4*rand(i),'#ffd24a');g.restore()}
    const f=(1-hut)*sin(s.t*13);folk(0,1420,1010,2.3,{dir:-1,look:[.7,.1],mood:hut?1:0,smile:hut>.5?-.4:.6,open:(1-hut)*.3,rh:[92,-86+26*f],lh:[-66,-30],hold(){at(0,0,.35+.5*f,.95);path('M-7 6L-9-20C-86-40-92-140 0-152C92-140 86-40 9-20L7 6Z','#e8c07a');for(let i=0;i<5;i++)line(0,-20,-56+i*28,-134+abs(i-2)*8,'#b98a44',4);dot(0,4,12,'#ffb27d');done()}});
    g.restore()}
},
'chan-troi-do'(s){
  const c1=s.on('Từ hành tinh',.55,.3,inOut);
  doi(c1,()=>{ // lao tới gần: hạt vừng tí teo hóa ra khổng lồ
    const k=seg(s.t,-.2,s.at('Từ hành tinh')+.2,x=>(x=clamp(x),x*x*x*.8+x*.2)),R=lerp(90,900,k);space({c:['#12063a','#43105e','#a81f5a'],neb:['#ff4a6a','#7a2fb8','#ff8a4a'],seed:7,dx:-s.t*60});speedLines({n:26,a:.35*k,sp:1.6,ang:-.35,c:'#ffc0a0'});
    const X=lerp(1230,1330,k),Y=lerp(420,640,k);sao(X,Y,R,'do',{seed:6,spin:.02,halo:1.6,n:54,loops:6,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[-.7,.3],smile:.9,open:.25,mood:-.25*k})});
    const rx=lerp(330,520,k)+8*sin(s.t*9),ry=lerp(760,700,k)+6*cos(s.t*7);smoke(rx-150,ry+110,{n:8,h:240,w:26,c:'#ffb0a0',lean:-190,sp:.9});rocket(rx,ry,lerp(1.9,1.25,k),1.08,{});vignette(.3)
  },()=>{
    const u=s.t-s.at('Từ hành tinh'),len=seg(u,.1,1.5,outCubic),R=350,y=lerp(1000,455,len),t0=s.at('gấp hơn ba lần')-.35,lan=seg(s.t,t0,s.at('nhà mình')+.25,inOut),z=lerp(1.02,1.16,lan),r=R/3.34,sx=lerp(960-R-900,960+R+30-r+60,lan);
    bg('#1a0a3e','#5a1258','#c22a4a','#ff7a4a');stars({n:120,a:.8,seed:12});spark(330,170,30,'#fff3c0');camera(960,lerp(540,470,lan),z);
    sao(960,y,R,'do',{seed:6,spin:.02,halo:2.1,n:54,loops:6});for(let i=0;i<5;i++){g.save();fade(.35);box(260+i*90+20*sin(s.t*.3+i),640+i*22,1300-i*150,7,'#ffb08a',4);g.restore()}
    // Mặt Trời nhà mình lăn ngang, in lại dấu từng vòng
    for(let i=0;i<3;i++){const cx=960-R+r*(2*i+1),a=clamp((sx-cx)/r+.6);if(a>0){dot(cx,y,r*outBack(a),'#ffe27a55');g.save();g.setLineDash([16,13]);ring(cx,y,r*outBack(a),'#fff6d8',7);g.setLineDash([]);g.restore()}}
    if(lan>0){glow(sx,y,r*1.9,'#ffcf4a',.6);at(sx,y,(sx-960)/r);dot(0,0,r,'#ffb52a');dot(-r*.12,-r*.14,r*.8,'#ffd84f');for(let i=0;i<6;i++)oval(cos(i)*r*.55,sin(i*1.9)*r*.55,r*.16,r*.08,'#ff9a2a',i);done();mat(sx,y,r,{k:.17,look:[.8,0],smile:.8,open:.2})}
    peaks(800,'#7a1a5a',{n:7,h:210,seed:5,snow:null});peaks(860,'#54124e',{n:5,h:190,seed:11,snow:null});box(-200,850,W+400,500,vgrad(850,1080,'#8a1f5a','#2a0a3e'));
    g.save();g.beginPath();g.ellipse(1060,935,560,50,0,0,TAU);g.clip();box(300,860,1420,140,'#c9304a');glow(960,920,420,'#ffb05a',.9);for(let i=0;i<14;i++)box(960-220*rand(i)-60+30*sin(s.t*1.4+i),884+i*7,150+200*rand(i+3),5,'#ffd9a0',3);g.restore();g.beginPath();g.ellipse(1060,935,560,50,0,0,TAU);pen('#ff8a6a',5);
    for(const [x,yy,q,c] of[[120,980,150,'#4a1450'],[1800,970,170,'#4a1450'],[1530,1020,90,'#5e1a58'],[640,1040,80,'#5e1a58']])rock(x,yy,q,{c,seed:q});
    softShadow(250,890,90,16,.5);rocket(250,800,.85,0,{fire:0});
    folk(2,430,1010,1.55,{c:{top:'#f2f4ff',leg:'#cfd6f5',hair:'#7a2d4d'},look:[.8,-.8],open:.3+.3*lan,mood:.7,rh:lan>.3?[62,-150+8*sin(s.t*7)]:[62,-120],lh:[-52,-10],hat(){ring(2,-168,72,'#f2f4ff',12);g.save();fade(.2);dot(2,-168,68,'#8fe8ff');g.restore();curve(-34,-206,-20,-226,8,-228,'#ffffff',8);box(-62,-96,18,62,'#c9d0ee',8)}});
    done();callout(1590,250,sx*z-960*z+960+90,(y-lerp(540,470,lan))*z+540-70,'Mặt Trời nhà mình',{p:s.on('nhà mình',.5,.35),size:44,b:'#2a0a3e'});tag(300,190,'HƠN 3 LẦN',{p:s.on('gấp hơn ba lần',.4,-.2),size:72,b:'#c9213f',c:'#ffe9a0'});motes(26,{c:'#ffb08a',a:.6,dx:.02});vignette(.35)
  })
},
'bung-phat'(s){
  const lay=xAt(s,'Có lần','bùng sáng'),b=s.hit('bùng sáng'),no=seg(b,-.05,.3,outCubic),tan=seg(b,1.6,3),gr=s.on('khó tính',.4)*(1-no*.0),sy=no*(1-tan);
  bg('#0f1a5a','#4a1a7a','#c22a5a');stars({n:110,seed:15,a:.9});nebula(['#ff3a5a','#3a3ad8'],{a:.4,seed:8});dim(.75*sy,'#ff5a2a');
  const [kx,ky]=shake(26*sy);camera(960+kx,540+ky,1+.05*no);const R=310*(1-.09*lay*(1-no)+.07*sy);rays(1340,520,{a:.28*sy,n:18,c:'#ffe9a0'});
  // vòng lửa quất
  if(no>0){const L=no*(1-tan*.96);for(const [w,c] of[[230,'#e8213a'],[160,'#ff6a2a'],[96,'#ffc24a'],[44,'#fff6d8']]){g.save();fade(1-tan);g.beginPath();for(let i=0;i<=16;i++){const q=i/16*L,[x,y]=quad([1130,470],[760,60+40*sin(s.t*7)],[260,720],q),z=w*(1-.93*pow(i/16,2.2))*(.85+.25*sin(i*1.7-s.t*20));i?g.lineTo(x,y-z*.5):g.moveTo(x,y-z*.5)}for(let i=16;i>=0;i--){const q=i/16*L,[x,y]=quad([1130,470],[760,60+40*sin(s.t*7)],[260,720],q),z=w*(1-.93*pow(i/16,2.2))*(.85+.25*sin(i*1.7-s.t*20+2));g.lineTo(x,y+z*.5)}g.closePath();fill(c);g.restore()}
    for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*1.1),[x,y]=quad([1130,470],[760,60],[180,760],q);g.save();fade(sy);dot(x+(rand(i+3)-.5)*260,y+(rand(i+6)-.5)*200,6+12*rand(i+9),i%2?'#ffd24a':'#ff7a3a');g.restore()}}
  sao(1340,520,R,s_mixPal(SAO.do,{...SAO.vang,h:'#ffffff'},sy*.75),{seed:6,halo:1.6+1*sy,fl:1+sy*1.5,face:(x,y,r)=>mat(x-30,y-20,r,{k:.15,look:[-.9,.3],mood:-1.2*max(gr,.2),smile:no>.3&&!tan?.9:-.5,open:sy*.9,ma:0,c:'#3a0416'})});
  // hành tinh hàng xóm + rèm
  const px=430-50*sy,py=655+14*sin(s.t*2),chay=seg(b,.1,.7);
  for(let i=0;i<9;i++){const v=max(0,b)*(260+200*rand(i))*(1-.0),x=[90,250,700,820,640,110,900,520,1010][i]-(b>0?v:0),y=[180,330,190,330,900,960,900,90,70][i]+12*sin(s.t*1.5+i)+(b>0?v*.35:0);rock(x,y,26+30*rand(i+2),{seed:i+3,rot:s.t*(rand(i)-.5)*(b>0?6:1),c:['#7a4aa8','#94509a','#5a48b0'][i%3]})}
  const la=s.t*.8+1,lx=px+330*cos(la),ly=py-10+90*sin(la);if(sin(la)<0){moon(lx,ly,44)}
  at(px,py,0,1.25);at(-px,-py);sphere(px,py,175,mix('#2fa8a0','#5a2a3a',chay*.8),{ang:-.5,atmo:'#5fe0d0',draw(r){for(let i=0;i<7;i++){const a=rand(i+4)*TAU,q=r*.8*sqrt(rand(i+8));oval(cos(a)*q,sin(a)*q,r*.2,r*.12,mix('#4fd0a8','#8a3a3a',chay),a)}}});
  mat(px+10,py-20,175,{k:.16,look:[.9,-.4],mood:1,open:.3+.7*sy,smile:-.2,ma:0,c:'#0d2a3a'});const re=clamp(.3+.35*seg(b,.0,.4)-.1*lay);at(px,py-190);box(-230,-14,460,20,'#ffcf7a',10);for(const d of[-1,1])dot(d*232,-4,17,'#e8a03a');for(const d of[-1,1]){const w=230*re;for(let i=0;i<4;i++){const x=d*(230-w*(i+.5)/4);path_rem(x,0,w/4+3,250-40*chay*rand(i+d+3),i%2?'#ff7ab0':'#e8508f',chay,i+d*4)}}done();if(chay>0)smoke(px-60,py-120,{n:7,h:260,w:34,c:'#6a4a7a'});done();done();if(sin(la)>=0)moon(lx,ly,48);
  tag(1340,950,'SÁNG GẤP 68 LẦN',{p:s.on('bảy chục',.4)*(1),size:58,b:'#2a0a4e',c:'#ffe08a'});done();flash(b,.4,.85,'#fff3d8')
},
'noi-che'(s){
  // nhìn từ trên xuống: nồi chè là hạt vừng bổ ngang
  bg('#12806f','#1fa88a');for(let i=0;i<20;i++)for(let j=0;j<12;j++)if((i+j)%2)box(i*110-60,j*110-60,110,110,'#ffffff16');for(let i=0;i<20;i++)if(i%2)box(i*110-60,0,110,H,'#ffffff12');
  camera(960,540,1.02+.04*s.p);
  for(const [x,y,c,e] of[[215,250,'#ffd24a','#7a3a1a'],[250,850,'#ff8aa8','#fff']]){softShadow(x+14,y+22,150,140,.4);dot(x,y,134,'#ffffff');dot(x,y,118,'#dfe8ff');dot(x,y,102,c);for(let i=0;i<12;i++){const a=rand(i+x)*TAU,q=80*sqrt(rand(i+y));dot(x+cos(a)*q,y+sin(a)*q,15,i%2?e:'#c9213f')}ring(x,y,124,'#5a8ae8',5)}
  at(110,560,.5);box(-14,-150,28,220,'#dfe4f8',14);oval(0,96,40,56,'#eef1ff');oval(0,100,28,42,'#b9c2e8');done();path_leaf(1700,1020,-1.2,460,'#5fd05a');path_leaf(1740,1040,-1.65,430,'#3aa84a');
  const X=900,Y=550,R=400,w=s.t*.9;softShadow(X+26,Y+44,R*1.24,R*1.2,.5);for(const d of[-1,1]){box(X+d*(R+66)-60,Y-74,120,148,'#7a86b8',40);box(X+d*(R+66)-32,Y-44,64,88,'#1a8f7a',24)}dot(X,Y,R*1.13,'#aab4dc');dot(X,Y,R*1.08,'#7680b0');dot(X,Y,R*1.03,'#8f0f3a');
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{dot(X,Y,R,'#d81f35');for(let k=0;k<3;k++)for(let i=0;i<6;i++){g.beginPath();const a0=i/6*TAU+w*(1+k*.1)+k*.5,wd=[.5,.34,.16][k];for(let j=0;j<=18;j++){const q=j/18,r=R*(1.05-q),a=a0+q*2.6;j?g.lineTo(X+cos(a)*r,Y+sin(a)*r):g.moveTo(X+cos(a)*r,Y+sin(a)*r)}for(let j=18;j>=0;j--){const q=j/18,r=R*(1.05-q),a=a0+q*2.6+wd*(1-q*.2);g.lineTo(X+cos(a)*r,Y+sin(a)*r)}g.closePath();fill(['#f2452f','#ff7a3a','#ffb45a'][k])}
    glow(X,Y,R*.6,'#fff0a0',.95);dot(X,Y,62+6*sin(s.t*6),'#fff6d0')});ring(X,Y,R*1.0,'#ff9a6a',9);
  for(let i=0;i<13;i++){const c=frac(i/13+s.t*.16),ph=c<.62?c/.62:0,vao=c<.62,a=i*2.4+w*1.05+c*2.2,q=vao?lerp(R*.86,40,smooth(ph)):0,x=X+cos(a)*q,y=Y+sin(a)*q;if(vao){hat(x,y,33*(1-.35*ph)*seg(c,0,.05),{c:i%2?'#5fc8ff':'#7ad8ff',look:[cos(a+PI),sin(a+PI)],open:ph>.6?.7:.1})}else{const e=(c-.62)/.14;if(e<1){burst(X,Y,e*.5,{r:210,n:9,dur:.5,seed:i,size:20,c:['#fff','#ffe27a','#ff9a3a']})}}}
  // muôi + Đom
  const ma=s.t*1.7,mx=X+cos(ma)*205,my=Y+sin(ma)*150,hx=1430,hy=640+8*sin(ma);g.save();fade(.35);line(mx+16,my+26,hx+16,hy+30,'#5a0a2a',24);g.restore();line(mx,my,hx,hy,'#8a5220',26);line(mx,my-6,hx,hy-6,'#e0a35a',9);oval(mx,my,62,50,'#dfe4f8',ma);oval(mx,my,46,36,'#ff8a4a',ma);
  nguoi(2,1640,1230,2.55,{dir:-1,c:BA,bun:true,look:[.7,.4],smile:.9,open:.25,tr:[hx,hy],lh:[-70,-20],hat(){at(2,-112,0,1);path('M-62-108C-110-150-70-206-26-190C-10-226 40-222 46-190C94-196 108-140 64-106Z','#ffffff');path('M-62-116H64V-84Q0-70-62-84Z','#e4e9ff');done()}});
  for(let i=0;i<5;i++){const q=frac(i/5+s.t*.18);g.save();fade(sin(q*PI)*.25);curve(X-220+i*110,Y-q*260,X-260+i*110+60*sin(s.t+i),Y-80-q*260,X-210+i*110,Y-170-q*260,'#ffffff',26);g.restore()}
  tag(X,965,'KHUẤY ĐỀU',{p:s.on('khuấy đều',.4),size:46,b:'#0d4a4a',c:'#fff2b8'});done()
},
'ngon-nen'(s){
  const TOP=-3300,len=seg(s.t,s.at('sống tới')-.2,s.at('Vũ trụ')-.05,inOut),gan=s.on('mười bốn tỉ tuổi',.9,.6,inOut),rong=s.on('chưa hạt vừng',1.1,.3,inOut),cy=lerp(620,TOP+90,len),k=lerp(lerp(1,1.75,gan),.72,rong);
  camera(960,lerp(lerp(cy,TOP+10,gan),TOP+330,rong),k);g.fillStyle=vgrad(TOP-900,1300,'#0a1246','#1f2f9a','#6a2fa8','#d8407a','#ff9a5a');g.fillRect(-1200,TOP-1200,4400,6200);
  for(let i=0;i<120;i++){const y=TOP-900+4200*rand(i*3.7);g.save();fade(.3+.6*sin(s.t*2+i)**2);dot(-900+3800*rand(i),y,3+3*rand(i+5),'#fff2c8');g.restore()}
  // rừng nến xa
  for(let i=0;i<16;i++){const x=-560+i*200+60*rand(i),t0=TOP+260+560*rand(i+3),w=60+36*rand(i+9);if(abs(x+w/2-960)<230)continue;box(x,t0,w,5000,mix('#5a3aa8','#ff8a9a',.15+.25*rand(i)),20);oval(x+w/2,t0+6,w/2,12,'#ffb0a8');vung(x+w/2,t0-46,.36+.1*rand(i),{seed:i,look:[rong*.6*(x<960?1:-1),rong*.4],open:rong*.6,smile:.9})}
  // nến khổng lồ của hạt vừng
  box(790,TOP,340,5200,'#f2553f',34);box(1010,TOP,120,5200,'#c92f45',34);box(822,TOP+30,34,5000,'#ffa07a',17);for(let i=0;i<30;i++){const y=TOP+300+i*132;line(790,y,850+(i%5===0?60:0),y,'#ffe0b0',7)}
  oval(960,TOP+8,170,34,'#ff8a6a');oval(960,TOP+10,130,22,'#ffc09a');for(const [x,h] of[[810,150],[880,86],[1070,190],[1112,110]]){box(x-22,TOP+6,44,h,'#ff7a5a',22);dot(x,TOP+h,25,'#ff7a5a');dot(x-7,TOP+h+4,7,'#ffd0b0')}
  g.setLineDash([14,12]);poly([[792,TOP-2],[792,TOP-26],[1128,TOP-26],[1128,TOP-2]],'#ffffff',5,false);g.setLineDash([]);
  line(960,TOP+8,960,TOP-46,'#4a1a2a',10);vung(960+7*sin(s.t*2.1),TOP-150-9*abs(sin(s.t*2.6)),1.15,{look:[gan>.3&&rong<.3?.8:0,gan>.3&&rong<.3?.7:0],smile:.9,open:rong*.7,hat:rong>.05?()=>{at(0,-96,0,outBack(rong));poly([[-34,14],[0,-74],[34,14]],'#3fd0c0');poly([[-20,-22],[14,-40],[20,-22],[-26,-4]],'#ffe27a');dot(0,-76,13,'#ff8ac0');done()}:undefined});
  // giọt sáp lăn, tàn lửa bay lên, khói nến nhỏ
  for(let i=0;i<2;i++){const q=frac(s.t*.3+i*.5),x=[880,1070][i],y0=TOP+[86,190][i],y=y0+q*q*620;g.save();fade(seg(q,0,.12)*(1-seg(q,.85,1)));curve(x,y-70*q,x,y-20,x,y,'#ff8a6a',22);dot(x,y,19,'#ff8a6a');dot(x-6,y-5,6,'#ffe0c8');g.restore()}
  for(let i=0;i<22;i++){const q=frac(i/22+s.t*.33);g.save();fade(sin(q*PI));dot(960+(rand(i)-.5)*300*(.4+q)+34*sin(s.t*2.4+i),TOP-60-q*560,5+7*rand(i+2),i%3?'#ffb04a':'#ff6a4a');g.restore()}
  if(gan>0&&rong<.6)callout(1310,TOP-120,1134,TOP-14,'Mới cháy 14 tỉ năm',{p:gan*(1-rong*1.7),size:27,lw:4,b:'#2a0a4e',c:'#ffe08a',tc:'#ffe08a'});
  // hai cây đã cháy dưới chân
  box(-900,990,3800,700,'#6a1f5a');box(-900,990,3800,16,'#ff9a7a');oval(1480,1004,230,40,'#8fd8ff');oval(1470,998,170,26,'#d8f4ff');line(1480,1000,1492,962,'#2a1a3a',8);smoke(1492,950,{n:6,h:180,w:16,c:'#c9b8e8'});box(360,700,150,300,'#ffc93d',20);box(456,700,54,300,'#f0982a',20);oval(435,702,75,17,'#fff0b0');line(435,702,435,672,'#4a1a2a',8);sao(435,610,58,'vang',{face:(x,y,r)=>mat(x,y,r,{k:.2,look:[.8,-.8],mood:1}),loops:0});tag(1480,890,'SAO XANH',{p:s.t<.05?0:seg(s.t,.05,.4)*(1-len*4),size:36,b:'#1546d8',r:0});tag(435,470,'MẶT TRỜI',{p:seg(s.t,.05,.4)*(1-len*4),size:36,b:'#c9641a',r:0});
  done();if(len>0&&len<1){speedLines({n:26,a:.4*sin(len*PI),sp:3,ang:PI/2,c:'#ffd9a0'})}
  if(len>.55)tag(420,200,'HÀNG NGHÌN TỈ NĂM',{p:seg(len,.6,.9)*(1-s.on('Vũ trụ',.4)),size:52,b:'#c91f3f'})
},
'cat-tui'(s){
  const v=s.on('vào túi',.45,.35,inOut),dong=s.hit('vào túi')>.35,vo=dong?exp(-3*(s.hit('vào túi')-.35)):0;
  bg('#1a2f7a','#7a3fa8','#ff8a7a','#ffd08a');stars({n:60,a:.5,seed:3});glow(1500,520,560,'#fff0b0',.8);clouds(5,{c:'#ffb0b8',a:.7,y0:140,y1:420});maiNha(900,'#8a4a9a',5,s.t*10);maiNha(1010,'#4a2a78',9,s.t*22);
  camera(960,540,1+.05*s.p);const D=2.55,x=900,y=505,p0=[150,-30+10*sin(s.t*3)],p1=[62,64],hx=lerp(p0[0],p1[0],v),hy=lerp(p0[1],p1[1],v)-46*sin(v*PI);
  dom(x,y,D,{look:s.p>.75?[.3,-.1]:[.8,lerp(-.1,.9,v)],smile:1,open:dong?.5:.15,glow:.85,fly:.6,rh:dong?[70+10*sin(s.t*16)*vo,88]:[hx,hy],lh:[-78,70],hat(){tui({mo:dong?0:1,gl:dong?.7:.2,vo})();if(!dong){vung(hx+4,hy-26+v*20,.27,{look:[-.8,-.3],smile:.9});dot(hx,hy,11,'#ffd9a0')}else dot(70+10*sin(s.t*16)*vo,88,11,'#ffd9a0')}});
  if(dong)burst(x+58*D,y+110*D,s.hit('vào túi')-.35,{r:230,n:16,size:14,c:['#ff8a6a','#ffe27a']});leafy(120,1110,1.5,.4,{a:'#2a1a5e',b:'#6a3a9a'});leafy(1830,1120,1.4,-.4,{a:'#2a1a5e',b:'#6a3a9a'});done();motes(20,{c:'#ffe08a',a:.7})
}
});
function path_da(x,y,w,h,c){path2q([[x-w/2,y],[x-w*.42,y-h*.6],[x-w*.2,y-h*.95],[x+w*.05,y-h],[x+w*.28,y-h*.72],[x+w*.46,y-h*.5],[x+w/2,y]],c);path2q([[x+w*.02,y],[x+w*.1,y-h*.6],[x+w*.05,y-h],[x+w*.28,y-h*.72],[x+w*.46,y-h*.5],[x+w/2,y]],dark(c,.16))}
function path2q(p,c){smoothPts(p,false);g.closePath();fill(c)}
function path_rem(x,y,w,h,c,ch,sd){g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);const b=6*sin(T*5+sd);g.lineTo(x+w/2+b,y+h);if(ch>.2){g.lineTo(x+w*.2+b,y+h-34);g.lineTo(x+b,y+h+4);g.lineTo(x-w*.25+b,y+h-46)}else g.quadraticCurveTo(x+b,y+h+16,x-w/2+b,y+h);g.lineTo(x-w/2+b,y+h);g.closePath();fill(mix(c,'#4a1a2a',ch*.55))}
function dua(x,y,s,i){at(x,y,.03*sin(T*1.2+i),s);curve(0,0,18,-120,-14,-250,'#7a4a5a',18);for(let j=0;j<8;j++)path_leaf(-14,-250,-PI+j*PI/7+.1*sin(T*1.5+i+j),130-20*abs(j-3.5)*.3,j%2?'#1f9f7a':'#2fc48a');dot(-22,-240,12,'#c97a3a');dot(0,-236,12,'#a85a2a');done()}
function cot(x,ten,so){if(x<-200||x>2200)return;at(x,860,0,1);softShadow(0,70,120,18,.4);g.save();g.scale(1.3,1.1);path('M-92 62V-60C-92-150 92-150 92-60V62Z','#ffffff');path('M30-124C70-116 92-94 92-60V62H50V-60C50-94 46-114 30-124Z','#d8d4f0');path('M-92-44V-60C-92-150 92-150 92-60V-44Z','#f2355a');path('M30-124C70-116 92-94 92-60V-44H50C50-90 46-114 30-124Z','#c41f48');g.restore();g.save();fade(clamp((x-260)/160)*clamp((1720-x)/120));text(0,6,ten,34,{c:'#2b1a5e'});if(so)text(0,46,so,34,{c:'#f2355a',w:700});g.restore();done()}
function saoTho(x,y,r,t){const v=(a,b,m)=>{for(const [k,c,w] of[[1.95,'#e8c88a',30],[1.68,'#fff0c4',34],[1.42,'#c99a5e',22]]){g.beginPath();g.ellipse(x,y,r*k,r*k*.3,-.22,a,b);pen(c,w*r/250)}};v(PI,TAU);sphere(x,y,r,'#f0c27a',{ang:-2.3,draw(R){g.rotate(-.22);for(const [q,h,c] of[[-.8,.22,'#ffe0a0'],[-.42,.16,'#d8985a'],[-.12,.2,'#ffe9b8'],[.2,.14,'#e0a868'],[.44,.2,'#fff0c8'],[.78,.2,'#c98a52']])box(-R*1.1,R*q-R*h/2,R*2.2,R*h,c);for(let i=0;i<7;i++){const u=frac(rand(i)+t*.05)*2.6-1.3;oval(R*u,R*(-.7+.23*i),R*.16,R*.035,i%2?'#fff6d8':'#c98a52')}}});v(0,PI)}
function bepThan(x,y,s,ch){at(x,y,0,s);softShadow(0,8,170,30,.5);path('M-124-190L-104 0H104L124-190Z','#7a86b0');path('M40-190H124L104 0H60Z','#5a6494');for(const q of[-150,-40])box(-122+(q+190)*.1,q,244-(q+190)*.2,12,'#c9d2f0',4);box(-44,-104,88,58,'#1a1030',10);glow(0,-76,90,'#ff6a2a',.8*ch+.1);box(-34,-94,68,38,mix('#3a1424','#ff7a2a',ch),8);oval(0,-190,124,34,'#4a5484');oval(0,-194,104,27,mix('#2a1a2e','#e8452a',ch));for(let i=0;i<11;i++){const a=i*2.4,q=i?18+7.2*i:0;oval(cos(a)*q,-194+sin(a)*q*.26,10,4,mix('#120818','#ffe27a',ch))}for(const d of[-1,1])curve(d*122,-150,d*176,-150,d*150,-96,'#c9d2f0',9);done()}
// toa tàu: 'dau' đầu máy, 'cho' toa trần chở hạt vừng, 'khach' toa khách. x = tâm, y = mặt ray
function toa(x,y,dx,k){at(x,y);const w=k==='dau'?660:k==='cho'?640:700;for(const d of[-1,1])for(const e of[-46,46])banh(d*(w/2-110)+e,-34,34,dx/34);box(-w/2+20,-84,w-40,30,'#3a2a5a',8);if(k!=='dau')box(w/2-12,-80,60,16,'#2a1a4a',6);
  if(k==='dau'){path('M-320-84V-330Q-320-350-300-350H120C200-350 262-300 300-196L318-130Q322-84 290-84Z','#e8354f');path('M-320-84V-150H312L318-130Q322-84 290-84Z','#fff4dc');path('M-320-150H312L306-176H-320Z','#2b4fc8');path('M90-326H128C182-324 226-284 250-226H90Z','#bff0ff');path('M90-326H112L150-226H90Z','#eafcff');for(let i=0;i<4;i++)box(-290+i*86,-310,60,92,'#b81f42',8);for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(-284+i*86,-300+j*20,48,8,'#7a1430',4);dot(286,-128,17,'#fff3a0');glow(300,-128,120,'#fff3a0',.7);box(-130,-376,150,28,'#8a1a3a',8)}
  else if(k==='cho'){box(-w/2,-112,w,34,'#c97a3a',6);box(-w/2,-112,w,10,'#ffb870',5);for(let i=0;i<7;i++)box(-w/2+8+i*104,-150,12,40,'#8a4a2a',3);box(-w/2,-158,w,12,'#a85f30',5);for(const [q,h] of[[-240,62],[236,54],[166,40]]){box(q-44,-112-h,88,h,'#e8b06a',6);line(q-44,-112-h,q+44,-112,'#a86a3a',6)}for(const d of[-1,1])curve(d*200,-108,d*110,-190,d*70,-186,'#ffe9b0',7)}
  else{path('M-350-84V-330Q-350-352-328-352H328Q350-352 350-330V-84Z','#fff4dc');box(-350,-150,700,40,'#2b4fc8');box(-350,-352,700,34,'#e8354f',14);for(let i=0;i<6;i++){box(-318+i*110,-296,82,104,'#2a3a7a',10);box(-312+i*110,-290,70,92,i%2?'#ffe08a':'#bfe8ff',8);if(i%2===0){dot(-277+i*110,-222,20,'#2a1746');dot(-277+i*110,-216,16,FOLK[i%5].skin)}}}done()}
// ngón tay trẻ con kẹp hòn bi: (x,y) = đầu ngón, d = -1 trái, 1 phải
function ngonTay(x,y,d,s){at(x,y,0,s*d,s);path('M0-40C40-120 150-120 230-40C420 120 640 330 900 620L1240 1060H640L420 620C300 420 150 260 20 120C-30 60-24-4 0-40Z','#ffb27d');path('M20 120C-14 74-22 36-14 0C60 70 200 180 300 290C380 380 440 480 500 620L730 1060H640L420 620C300 420 150 260 20 120Z','#ea8a62');path('M64-78C110-104 170-84 206-46C190-6 140 6 100-10C70-24 56-50 64-78Z','#ffe0c4');curve(270,70,310,60,340,96,'#ea8a62',9);curve(290,104,322,96,350,124,'#ea8a62',7);done()}

// ==== src/20-hon-bi.js
// NẤC 2: Mặt Trời, thế hòa Nặng – Nóng
KZ.enter({'mat-troi':{type:'zoom',x:960,y:760,len:.8},'hat-muoi':{type:'push',dir:'up',len:.5},'vat-tay':{type:'cut'},'lo-dot':{type:'zoom',x:960,y:540,len:.8},'the-hoa':{type:'iris',x:960,y:760,len:.7}});
KZ.film({
'mat-troi'(s){
  const N=109,R=800,e=2*R/N,t0=s.at('Xếp Trái Đất')-.15,t1=s.at('một trăm linh chín')+.35,zo=seg(s.t,t0+.1,t1,inOut),c0=s.t<t0?1:0;
  bg('#0b5a6a','#12a09a','#ffe08a');stars({n:80,a:.6,seed:4});mayCuon(200,180,1.5,'#0f7a80',{seed:2});mayCuon(1800,940,1.6,'#2fc0a0',{seed:7});
  const k=lerp(3.7,1.0,zo),cx=lerp(960-R+150,960,zo),cy=lerp(560,560,zo),vao=seg(s.t,t0-.55,t0+.1,inOut);
  camera(lerp(960,cx,vao),lerp(560,cy,vao),lerp(1,k,vao)*(1+.02*s.p));if(zo>=1){}
  sao(960,560,R,'vang',{seed:2,spin:.012,n:80,cells:46,halo:1.25,loops:6});if(vao<1){g.save();fade(1-vao*1.5);mat(960,500,R,{k:.13,look:[.4*sin(s.t*1.5),.2],smile:.9,open:.35*s.on('của chúng ta',.4)});g.restore()}
  const xong=s.hit('mới kín');
  for(let i=0;i<N;i++){const u=s.t-lerp(t0,t1-.3,i/N);if(u<0)continue;const h=nay(u,[[.0001,0],[.3,26],[.2,9]]),w=xong>0?exp(-3*xong)*14*sin(xong*16-i*.35):0,x=960-R+e*(i+.5),y=560-h+w-(u<.0?60:0);oval(x+1.5,563+3,e*.5,e*.2,'#a8481433');dot(x,y,e*.5,'#1f7fe0');dot(x-e*.1,y-e*.06,e*.24,'#45c46a');dot(x+e*.2,y+e*.14,e*.13,'#45c46a');dot(x-e*.14,y-e*.26,e*.09,'#ffffff')}
  done();const p=s.on('một trăm linh chín',.5);if(p>0){tag(960,830,'109 TRÁI ĐẤT',{p,size:92,b:'#0b4a5a',c:'#ffffff'})}
  tag(330,130,'NẤC 2: HÒN BI',{p:s.on('Nấc hai',.4,-.6)*(1-seg(s.t,t0-.4,t0)),size:54,b:'#c9501a'})
},
'hat-muoi'(s){
  const kl=s.on('Cả nhà bạn',.9,.3,outBack),xa=s.on('một mét sáu',.7,.4),bx=1610,by=330;
  bg('#1d6f8a','#6fc8b0','#ffe7a0');glow(bx,by,760,'#ffd24a',.95);bokeh(12,['#ffffff','#ffe08a','#7fe0d0'],{y0:0,y1:330,r:70,a:.5});
  camera(lerp(960,1000,s.p),540,1.03+.05*s.p);sanGach('muoi',['#2f8f9a','#5fbfae','#ffd27a','#fff4d8','#ffe7a0'],380);glow(bx,by+70,430,'#ffb83a',.7);bi(bx,by,78,{rot:s.t*.2,gl:1.1});for(let i=0;i<9;i++)box(bx-70+26*rand(i)-10*i,by+90+i*44,150+20*i,7+i,'#fff3b0'+'55',5);
  // hạt muối: khối lập phương 0,3 mm; Trái Đất 0,137 mm
  const mx=lerp(-500,470,seg(s.t,.1,1.1,outCubic)),S=250,my=560;softShadow(mx+30,my+S+36,390,60,.45);
  poly([[mx-S,my-S*.55],[mx+20,my-S*.95],[mx+S+60,my-S*.62],[mx+10,my-S*.2]],'#ffffff');poly([[mx-S,my-S*.55],[mx+10,my-S*.2],[mx+10,my+S*1.12],[mx-S,my+S*.72]],'#d5f1f5');poly([[mx+10,my-S*.2],[mx+S+60,my-S*.62],[mx+S+60,my+S*.66],[mx+10,my+S*1.12]],'#a5dbe6');
  g.save();fade(.7);poly([[mx-S+40,my-S*.38],[mx-120,my-S*.22],[mx-120,my+30],[mx-S+40,my-20]],'#ffffff');poly([[mx+60,my+40],[mx+150,my],[mx+150,my+170],[mx+60,my+220]],'#d5f1f5');g.restore();line(mx+10,my-S*.2,mx+10,my+S*1.12,'#ffffff',6);line(mx-S,my-S*.55,mx+10,my-S*.2,'#ffffff',6);line(mx+10,my-S*.2,mx+S+60,my-S*.62,'#ffffff',6);
  mat(mx-120,my+120,300,{k:.1,look:[.9,.2],mood:.5,smile:.6,c:'#1d5a6a'});
  // Trái Đất
  const tx=lerp(2200,1040,s.on('Trái Đất',.9,.2,outCubic)),ty=700+10*sin(s.t*2),tr=118;softShadow(tx,838,100,20,.4);earth(tx,ty,tr,{spin:s.t*.05});
  if(xa>0){const z=xa;g.setLineDash([26,18]);line(1150,760,lerp(1150,1560,z),lerp(760,446,z),'#ffffff',8);g.setLineDash([]);}
  tag(470,955,'HẠT MUỐI',{p:s.on('hạt muối',.4)*(1-kl*1.2),size:52,b:'#1d7a8a'});
  // kính lúp: thấy Việt Nam xanh, mái nhà, người vẫy
  if(kl>0){const lx=1040,ly=lerp(-500,610,kl),q=330;at(lx,ly);line(q*.72,q*.72,q*1.75,q*1.75,'#5a2f1a',64);line(q*.74,q*.68,q*1.75,q*1.69,'#c9854a',22);clip(()=>g.arc(0,0,q,0,TAU),()=>{g.fillStyle=vgrad(-q,q,'#0f3f9a','#2f8fe8','#8fe0ff');g.fillRect(-q,-q,2*q,2*q);for(let i=0;i<14;i++)dot((rand(i)-.5)*600,-q+190*rand(i+5),3,'#fff');dot(0,q*1.95+20,q*1.75,'#1f7fe0');dot(-70,q*1.95+20,q*1.7,'#3fbf6a');dot(190,q*2.02,q*1.6,'#2a90ea');
      for(const [a,sz] of[[-.52,.9],[-.32,1.1],[-.1,.85]]){at(-70+sin(a)*q*1.7,q*1.95+20-cos(a)*q*1.7,a,sz);box(-46,-66,92,70,'#fff0d0',5);poly([[-60,-64],[0,-116],[60,-64]],'#f2554a');box(-16,-40,32,44,'#8a4a2a',4);box(18,-54,20,20,'#5fc8ff',3);done()}
      for(const [a,c] of[[-.21,1],[.0,0],[-.42,3]]){at(-70+sin(a)*q*1.7,q*1.95+20-cos(a)*q*1.7,a);folk(c,0,2,.42,{rh:[60+14*sin(s.t*9+c),-170],open:.6,look:[0,-.8]});done()}
      cloud(150+20*sin(s.t),-90,.6);cloud(-190-14*sin(s.t),-150,.45);const sx=160,sy=112;at(sx,sy,.05*sin(s.t*2),.5);path('M-90 0H90L62 34H-66Z','#7a2f4a');path('M34-108L92-24H34Z','#ff6a4a');line(30,0,30,-110,'#5a2440',6);done()});
    ring(0,0,q+14,'#7a4a2a',34);ring(0,0,q+18,'#e0a35a',12);g.save();fade(.35);ring(0,0,q-40,'#ffffff',26,-2.7,-1.9);g.restore();done()}
  tag(1610,640,'1,6 m',{p:s.on('một mét sáu',.4),size:64,b:'#0f4a5a',c:'#ffe08a'});leafy(-10,1130,1.1,.4,{a:'#0f4a5a',b:'#1a8a7a'});done()
},
'vat-tay'(s){
  const bo=s.on('Bổ đôi',.55,.05,outCubic),bop=s.on('bóp vào',.45,.2,outBack)*(1),day=s.on('đẩy ra',.45,.2,outBack),R=lerp(350,372,bo)*(1-.07*bop+.075*day)+3*sin(s.t*7)*bop;
  bg('#160f4e','#2a1a86','#5a2fa8');stars({n:90,seed:21,a:.8});rays(960,540,{a:.1+.14*day,c:'#ffd27a',n:16,r:1400});glow(960,540,900,'#ff8a2a',.4+.3*day);
  const [kx,ky]=shake(9*bump(s.hit('bóp vào'),0,.1,.2,.6)+9*bump(s.hit('đẩy ra'),0,.1,.2,.6));const zv=seg(s.t,.5,s.at('Trọng lực')-.7,inOut)-s.on('Trọng lực',.7,.5,inOut);camera(960+kx+90*zv,540+ky-40*zv,1.0+.03*s.p+.75*zv);
  // tay sau
  if(bo<1){sao(960,540,R,'vang',{seed:2,face:null})}
  if(bo>0){g.save();fade(min(1,bo*3));lop(960,540,R,s.t,day);g.restore();
    if(bo<1){for(const d of[-1,1]){at(960+d*bo*1150,540+bo*bo*160,d*bo*.9);g.save();g.beginPath();g.rect(d<0?-R*1.3:0,-R*1.3,R*1.3,R*2.6);g.clip();sao(0,0,R,'vang',{seed:2,halo:0});g.restore();done()}}
    line(960,540-R*1.2*(1-bo),960,540+R*1.2*(1-bo),'#ffffff',16*(1-bo)+.1)}
  if(day<=0)for(let i=0;i<9;i++){const q=frac(i/9+s.t*.33),a=i*2.4,z=R*lerp(.2,.86,q);g.save();fade(sin(q*PI));hat(960+cos(a)*z,540+sin(a)*z,30,{c:'#ffcf3a',look:[cos(a),sin(a)],mood:-.6,open:.3});for(const d of[-1,1])arrowNho(960+cos(a+.32*d)*R*(1.0-.12*q),540+sin(a+.32*d)*R*(1.0-.12*q),a+PI);g.restore()}
  // hạt nóng giơ tay đỡ
  if(day>0)for(let i=0;i<16;i++){const a=i/16*TAU+.1,q=lerp(R*.3,R*.8,day)+5*sin(s.t*9+i),x=960+cos(a)*q,y=540+sin(a)*q;for(const d of[-1,1])line(x,y,x+cos(a+d*.45)*52,y+sin(a+d*.45)*52,'#ff7a1f',11);hat(x,y,30,{c:'#ffcf3a',look:[cos(a),sin(a)],mood:-.6,open:.4})}
  const v=lerp(1000,R*1.12+70,s.on('Trọng lực',.6,.1,outCubic))-20*bop;
  if(s.hit('Trọng lực')>-.2){tayNang(960-v,540,1.02,1,bop);tayNang(960+v,540,1.02,-1,bop)}
  if(bop>0&&day<.5)for(const d of[-1,1])for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);g.save();fade(sin(q*PI)*bop);arrow(960+d*(R+20-150*q),250+i*190,960+d*(R-90-150*q),260+i*188,'#b9a8ff',16);g.restore()}
  done();tag(400,170,'TRỌNG LỰC',{p:s.on('bóp vào',.4),size:64,b:'#5a48dc'});tag(1520,170,'SỨC NÓNG',{p:s.on('đẩy ra',.4),size:64,b:'#f2601a'})
},
'lo-dot'(s){
  const c1=s.on('Mỗi giây',.5,.3,inOut),nen=()=>{for(let i=0;i<30;i++){const x=960+(rand(i)-.5)*2300,y=540+(rand(i+40)-.5)*1300;g.save();fade(.4);dot(x+16*sin(s.t*3+i),y+16*cos(s.t*2.6+i),80+80*rand(i+9),i%2?'#ff6a2a':'#ffa52a');g.restore()}};
  doi(c1,()=>{ // một phản ứng, nhìn cho rõ: bốn hạt chụm lại, bật ra ánh sáng
    const h=s.at('lõi')-.1,u=s.t-h,va=1-pow(clamp((s.t+.25)/(h+.25)),2.4);bg('#c92a1a','#ff7a1f','#ffc23a');nen();rays(960,540,{n:18,a:u>0?.35:.12,c:'#fff3b0'});glow(960,540,620,'#fffbe0',u>0?1:.5);
    if(u<0){for(let j=0;j<4;j++){const e=j*PI/2+.78+s.t*.7*va,d=128+430*va;for(let q=1;q<4;q++){g.save();fade(.18*va);dot(960+cos(e)*(d+q*46),540+sin(e)*(d+q*46)*.8,120-q*16,'#ff4a4a');g.restore()}hat(960+cos(e)*d,540+sin(e)*d*.8,136,{c:'#f2354a',look:[-cos(e),-sin(e)],mood:.8,open:.4+.5*(1-va)})}}
    else{const p=outBack(u/.3);for(const [dx,dy,c] of[[-.5,-.45,'#f2354a'],[.52,-.42,'#7a86b8'],[-.46,.5,'#7a86b8'],[.5,.5,'#f2354a']])hat(960+dx*250*p,540+dy*250*p,132,{c,smile:1,open:.4,look:[0,-.4]});shock(960,540,u,{r:1000,c:'#fffbe0',dur:.8,w:70});for(let i=0;i<7;i++){const a=i/7*TAU+.3,q=clamp(u/.9),X=960+cos(a)*(260+900*q),Y=540+sin(a)*(260+900*q);glow(X,Y,120,'#ffffff',.9);hat(X,Y,34,{c:'#ffe04a',look:[cos(a),sin(a)],open:.4})}flash(u,.12,.8)}
  },()=>{ // đoàn xe ben đổ hiđrô vào lõi, mỗi nhịp giây một chuyến
    const t0=s.at('Mỗi giây'),k=s.t-t0,nh=frac(k),dem=floor(k);bg('#5a0f3a','#c92a1a','#ff8a1f');nen();camera(960,540,1+.02*exp(-8*nh));
    rays(1420,470,{n:20,a:.28,c:'#ffe9a0',sp:.03});glow(1420,470,760,'#ffd24a',.9);
    const R=310*(1+.07*exp(-7*nh));sao(1420,470,R,'vang',{seed:9,spin:.05,halo:1.3,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[-.8,.35],smile:.9,open:.35+.5*exp(-5*nh)})});for(let i=0;i<8;i++){const a=-2.0+i/8*3.7+dem,d=330+760*nh;g.save();fade(1-nh);box(1420+cos(a)*d-26,470+sin(a)*d-26,52,52,'#fff6c0',26);g.restore()}shock(1420,470,nh,{r:760,c:'#fff3b0',dur:.9,w:44});
    // đường dốc
    path('M-60 900C300 900 700 860 1130 700L1180 740C760 960 340 1010-60 1010Z','#3a0a3e');path('M-60 900C300 900 700 860 1130 700L1138 716C704 880 300 922-60 922Z','#ff9a5a');box(-60,1000,2040,200,'#2a0630');for(let i=0;i<9;i++)line(60+i*130,1010-i*i*3,60+i*130,1090,'#5a1450',18);
    const D=q=>{const p=[-160+1290*q,900-q*20-180*q*q*q];return p};for(let i=4;i>=0;i--){const q=(i+smooth(nh*1.35))/4.6;if(q>1.02)continue;const [x,y]=D(q),[x2,y2]=D(q+.02),do_=i===4?1:0;xeBen(x,y+4,1.12,{rot:atan2(y2-y,x2-x),ben:0,quay:s.t*6});}
    for(let i=0;i<9;i++){const q=clamp(nh*1.5-i*.05);if(q<=0||q>=1)continue;const [x,y]=quad([1060,610],[1130,360],[1300,470],q);hat(x+(rand(i)-.5)*70,y+(rand(i+4)-.5)*70,30*(1-q*.4),{c:i%2?'#f2354a':'#ff7a8a',open:.5,mood:.6})}
    // đồng hồ giây
    at(262,310,0,1+.05*exp(-9*nh));dot(6,10,196,'#2a063066');dot(0,0,190,'#fff4dc');ring(0,0,182,'#c9213f',20);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*140,sin(a)*140,cos(a)*158,sin(a)*158,'#5a1040',i%3?6:12)}{const a=(dem+outBack(nh/.18))*TAU/12-PI/2;line(-cos(a)*34,-sin(a)*34,cos(a)*128,sin(a)*128,'#e8283a',13)}dot(0,0,17,'#5a1040');done();
    done();const p=s.on('khoảng bốn triệu',.45);tag(800,290,'4 TRIỆU TẤN',{p,size:80,b:'#8a0f3a',c:'#ffe27a'});tag(800,410,'MỖI GIÂY',{p:s.on('Mỗi giây',.01)*seg(s.t,s.at('năng lượng')+.5,s.at('năng lượng')+.9),size:60,b:'#2a0630'});vignette(.3,'#3a0620')
  })
},
'the-hoa'(s){
  const lech=s.on('Hễ thế hòa lệch',.5,.1),w=s.hit('Hễ thế hòa lệch'),nghi=lech*(w<1.55?-seg(w,.1,.7,outBack):lerp(-1,1,seg(w,1.55,2.3,inOut)))+.06*sin(s.t*9)*(1-lech),R=300*(1+.34*nghi);
  bg('#0d5f6e','#17a89a','#ffe48a');rays(960,900,{n:18,a:.12,sp:.012,c:'#ffffff'});
  // khán đài hạt
  for(let r=0;r<3;r++)for(let i=0;i<15;i++){const x=i*140+(r%2)*70-30,y=300+r*105-14*abs(sin(s.t*(3+lech*3)+i*1.3+r));hat(x,y,44+r*5,{c:['#ff8a6a','#ffd24a','#7fd8ff','#b98aff'][(i*3+r)%4],look:[clamp((960-x)/500,-1,1),.7],open:.2+.6*lech*abs(sin(s.t*6+i)),smile:.8})}
  box(-60,520,W+120,26,'#0b4a5a',8);box(-60,540,W+120,160,'#12808a');for(let i=0;i<13;i++)box(i*160-40,560,90,120,'#0f6f7e',14);
  // cờ dây
  for(let i=0;i<19;i++){const x=i*108-10,y=120+34*sin(i*.55);poly([[x-34,y],[x+34,y],[x,y+66]],['#ff5a4a','#ffd24a','#5a48dc'][i%3])}curve(-20,110,960,180,1940,110,'#0b4a5a',5);
  camera(960,560,1.0+.03*s.p);box(-60,980,2040,300,'#0b4a5a');
  nang(400,1000,1.28,{look:[.8,.2],go:1,mood:nghi>.5?.9:-1});nong(1520,1000,1.3,{look:[-.8,.2],go:1,mood:nghi<-.5?.9:-1});
  // bàn là ngôi sao
  sao(960,1010,R,s_mixPal(SAO.vang,nghi>0?SAO.cam:SAO.vang,clamp(nghi)),{seed:2,halo:1.4,ga:.6,cells:30});
  // hai cánh tay khóa nhau
  const ty=1010-R*.86,hx=960+150*nghi*-1*-1,hy=ty-190+44*abs(nghi);
  g.beginPath();g.moveTo(560,800);g.quadraticCurveTo(700,ty+60,870,ty+12);g.lineTo(hx-16,hy+20);pen('#2a1b78',112);g.beginPath();g.moveTo(560,790);g.quadraticCurveTo(700,ty+50,870,ty+4);g.lineTo(hx-16,hy+16);pen('#5a48dc',88);
  g.beginPath();g.moveTo(1360,800);g.quadraticCurveTo(1230,ty+60,1056,ty+12);g.lineTo(hx+22,hy+20);pen('#c42a14',108);g.beginPath();g.moveTo(1360,790);g.quadraticCurveTo(1230,ty+50,1056,ty+4);g.lineTo(hx+22,hy+16);pen('#ff8a2a',84);
  at(hx,hy,nghi*.5);dot(-20,0,82,'#3a2a9c');dot(24,-8,80,'#ff9a2f');for(let i=0;i<4;i++)box(-66,-62+i*30,92,27,i%2?'#6a58ea':'#5a48dc',13);for(let i=0;i<4;i++)box(18,-66+i*30,70,25,i%2?'#ffb54a':'#ff9a2f',12);box(-30,-92,86,34,'#6a58ea',17);done();
  for(let i=0;i<6;i++){const q=frac(s.t*1.3+i/6);g.save();fade(1-q);path('M0-14Q12 4 0 12Q-12 4 0-14',(()=>'#bfeaff')());g.restore();dot(hx+(i%2?1:-1)*(70+90*q),hy-60-60*q+150*q*q,9*(1-q)+2,'#d8f6ff')}
  tag(960,1010,'THẾ HÒA',{p:s.on('Ngôi sao nào',.4)*(1-lech*1.6),size:62,b:'#0b4a5a',c:'#ffe08a'});done()
}
});
// mặt cắt ngôi sao: lõi, vùng bức xạ, vùng đối lưu
function lop(x,y,R,t,day=0){glow(x,y,R*1.4,'#ff8a2a',.8);smoothPts(Array.from({length:72},(_,i)=>{const a=i/72*TAU,q=R*(1.04+(i%2)*.045+.02*sin(t*2+i));return[x+cos(a)*q,y+sin(a)*q]}));fill('#f2541b');dot(x,y,R,'#ff8f1f');
  clip(()=>g.arc(x,y,R*.98,0,TAU),()=>{for(let i=0;i<18;i++){const a=i/18*TAU,cx=x+cos(a)*R*.85,cy=y+sin(a)*R*.85;at(cx,cy,a+PI/2+ (i%2?1:-1)*t*.0);oval(0,0,R*.125,R*.12,i%2?'#ffb53a':'#f56a1f');for(let k=0;k<2;k++){g.beginPath();g.arc(0,0,R*(.08-.035*k),(i%2?1:-1)*t*2+k*2,(i%2?1:-1)*t*2+4+k*2);pen(k?'#fff0b0':'#ffe08a',R*.016)}done()}});
  dot(x,y,R*.71,'#e8571a');dot(x,y,R*.69,'#ffc23a');for(let i=0;i<26;i++){const a=i/26*TAU+(i%2)*.1,q=lerp(.3,.66,frac(t*.5+rand(i)));curve(x+cos(a)*R*q,y+sin(a)*R*q,x+cos(a+.05)*R*(q+.03),y+sin(a+.05)*R*(q+.03),x+cos(a)*R*(q+.07),y+sin(a)*R*(q+.07),'#fff3b0',R*.018)}
  dot(x,y,R*.29,'#ffe88a');dot(x,y,R*(.24+.012*sin(t*8)),'#fffbe0');glow(x,y,R*.5,'#ffffff',.7);ring(x,y,R*.985,'#ffe08a',R*.02)}
function arrowNho(x,y,a){at(x,y,a);poly([[34,0],[-6,-20],[-6,20]],'#8c7cff');box(-34,-8,32,16,'#8c7cff',4);done()}

// ==== src/30-sao-xanh.js
// NẤC 3: ăn cho to — sao xanh khổng lồ, bức tường thứ nhất
KZ.enter({'them-khi':{type:'push',dir:'left',len:.6},'hoa-xanh':{type:'cut'},'tarantula':{type:'flash',len:.26,c:'#d8f4ff'},'dam-dong':{type:'zoom',x:960,y:500,len:.8},'trum':{type:'iris',x:960,y:540,len:.7},'ba-thang':{type:'cut'},'uong-xang':{type:'wipe',dir:'left',len:.55},'bao-anh-sang':{type:'zoom',x:1180,y:620,len:.7},'thoi-van':{type:'cut'}});
KZ.film({
'them-khi'(s){
  // bà múc khí từ chum đổ vào miệng ngôi sao
  const t0=s.at('Cách ai')-.3,per=1.3,n=max(0,(s.t-t0)/per),nn=floor(n),f=n>0?frac(n):0,an=n>0?nn+seg(f,.62,.85,outBack):0,R=min(400,235+36*an),mx=1240,my=600-(R-235)*.35;
  bg('#4a0f5e','#b8237e','#ff7a6a');mayCuon(260,250,1.7,'#7a1a78',{seed:3});mayCuon(1600,160,1.8,'#8f1f80',{seed:6});mayCuon(980,1010,2.4,'#e8487f',{seed:4});mayCuon(80,960,1.6,'#ff6f7a',{seed:9});stars({n:70,a:.7,seed:14});
  camera(lerp(980,960,s.p),lerp(560,540,s.p),1.06-.05*s.p);
  const nhai=n>0&&f>.62?1:0,ha=f>.18&&f<.68?seg(f,.18,.34)-seg(f,.58,.68):.12;
  sao(mx,my,R*(1+.02*sin(s.t*14)*nhai),'vang',{seed:2,spin:.01,face(x,y,r){eyes(x-r*.12,y-r*.02,r*.13,{gap:2.7,look:[-.9,n>0?-.6:.2],mood:.4,bc:'#7a2a0a',iris:'#4a1408'});const mo=n>0?ha:.0;at(x-r*.36,y-r*.42*0+r*.3,-.25);if(mo>.05){oval(0,0,r*.24,r*.24*mo+4,'#6a1408');oval(0,r*.1*mo,r*.15,r*.09*mo,'#ff6b81')}else mouth(0,-r*.05,r*.36,{smile:.9,c:'#6a1408'});done();if(nhai)for(const d of[-1,1])oval(x-r*.12+d*r*.42,y+r*.24,r*.12,r*.1+r*.02*sin(s.t*20),'#ff7a4a88')}});
  // cái cân dưới bụng
  chum(330,960,1.5,{khi:'#ff7ad0'});
  // chu kỳ gáo: múc (0–.25), đưa lên (.25–.45), đổ (.45–.62), về
  const A=[420,690],B=[mx-R*.36-120,my+R*.16-60],go=n>0?seg(f,.2,.44,inOut)-seg(f,.74,.98,inOut):0,gx=lerp(A[0],B[0],go),gy=lerp(A[1],B[1],go)+70*sin(go*PI),do_=n>0?seg(f,.44,.54)-seg(f,.7,.8):0,co=n>0&&f>.1&&f<.6?1:(n<=0?0:0);
  const hx=lerp(650,905,go),hy=lerp(575,500,go)-50*sin(go*PI);
  if(do_>.02&&f<.72)for(let i=0;i<12;i++){const q=frac(s.t*2.4+i/12);g.save();fade(do_);dot(gx+50+30*q+(rand(i)-.5)*40,gy+30+q*110,(30-14*q)*(.7+.6*rand(i+3)),i%2?'#ff9ae0':'#ff5ab8');g.restore()}
  const gr=.35+.95*do_,ex=gx+sin(gr)*290*1.0,ey=gy-cos(gr)*290;
  nguoi(2,690,1040,2.25,{c:BA,bun:true,look:[clamp((gx-690)/300,-1,1),go>.5?-.1:.5],smile:.9,open:.2+.3*go,tr:[hx,hy],lh:[-66,-20]});
  at(0,0);const a=atan2(gy-hy,gx-hx),L=hypot(gx-hx,gy-hy);line(hx-cos(a)*70,hy-sin(a)*70,gx,gy,'#8a5220',24);line(hx-cos(a)*70,hy-sin(a)*70-5,gx,gy-5,'#e0a35a',8);dot(hx,hy,28,BA.skin);at(gx,gy,do_*1.5);path('M-70-10H70C70 60 40 84 0 84C-40 84-70 60-70-10Z','#dfe4f8');path('M10-10H70C70 60 40 84 10 84C40 50 40 20 10-10Z','#a8b0d8');if((f>.08&&f<.5)||n<=0)for(let i=0;i<5;i++)dot(-46+i*23,-14-6*sin(s.t*4+i),25,i%2?'#ff7ad0':'#ffb0e4');done();done();
  if(n>0&&f>.62)burst(mx-R*.36,my+R*.2,(f-.62)*per,{r:200,n:10,size:14,c:['#ff9ae0','#ffe27a'],dur:.5});done();motes(26,{c:'#ffc0e8',a:.7})
},
'hoa-xanh'(s){
  const no=seg(s.t,.2,s.at('chuyển từ'),x=>smooth(x)),xa=s.on('từ vàng sang xanh',1.3,.1),R=lerp(200,455,no)*(1+.02*sin(s.t*12)*xa),kq=xa<.5?s_mixPal(SAO.vang,SAO.trang,xa*2):s_mixPal(SAO.trang,SAO.xanh,xa*2-1),nong_=s.on('xanh mới là nóng',.6);
  bg(mix('#c93a2a','#07206e',xa),mix('#ff8a3a','#1a58d8',xa),mix('#ffd05a','#5ad8ff',xa));rays(960,540,{n:22,a:.14+.12*nong_,c:'#ffffff',sp:.03});nebula([mix('#ff5a2a','#1f3ad8',xa),mix('#ffb04a','#8a5aff',xa)],{a:.35});
  const [kx,ky]=shake(5*bump(s.t,s.at('cháy dữ'),s.at('cháy dữ')+.4,s.at('Ngôi sao'),s.at('Ngôi sao')+.5)+8*xa*(1-xa)*4);camera(960+kx,540+ky,1.06-.06*s.p);
  // đá và băng bị sóng nhiệt đẩy bay
  for(let i=0;i<16;i++){const a=i*2.399,b=pow(max(0,s.t-s.at('cháy dữ')-.08*i)/1.5,2),q=560+190*rand(i)+b*620+(R-200)*.5,x=960+cos(a)*q*1.15,y=540+sin(a)*q*.72;rock(x,y,34+34*rand(i+3),{seed:i+2,rot:s.t*(rand(i)-.5)*3,c:mix(['#a8506a','#8a4a7a','#c9704a'][i%3],'#5a7ad8',xa)})}
  for(let i=0;i<3;i++){const u=frac(s.t*.55+i/3);g.save();fade((1-u)*.55*no);ring(960,540,R*(1.05+u*1.3),mix('#fff0a0','#d8f6ff',xa),30*(1-u)+2);g.restore()}
  sao(960,540,R,kq,{seed:2,spin:.03,halo:1.9,ga:.95,loops:7,fl:1+.5*no,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[.2*sin(s.t*2),-.1],mood:lerp(.3,-1.1,no),smile:lerp(.3,.8,xa),open:.6*bump(s.t,s.at('cháy dữ'),s.at('cháy dữ')+.3,s.at('chuyển từ'),s.at('chuyển từ')+.4)+.5*nong_,ma:0,c:mix('#5a1408','#08185a',xa)})});
  // hành tinh băng tan ở tiền cảnh
  const tan=nong_,px=1610,py=830+10*sin(s.t*2);sphere(px,py,125*(1-.12*tan),mix('#c9b0e8','#9fe0ff',xa),{ang:-2.7,atmo:'#ffffff'});for(let i=0;i<7;i++){const h=tan*(50+70*rand(i));box(px-92+i*30,py+44+26*sin(i),17,h*.8+30,mix('#e8dcff','#dff6ff',xa),12)}mat(px,py-14,125,{k:.17,look:[-.9,-.7],mood:1,smile:-.3,open:.3+.6*tan,ma:0,c:'#1a2a6a'});if(tan>0)smoke(px,py-90,{n:8,h:260,w:46,c:'#e8f8ff'});
  done();flash(s.hit('sang xanh')-.45,.4,.6);tag(330,140,'NẤC 3: SAO XANH',{p:s.on('sang xanh',.4),size:54,b:'#0d2a9c'})
},
'tarantula'(s){
  const v=s.t*.15,sang=s.on('Ngôi sao nặng nhất',.9);bg('#12063e','#3a0f6e','#a01f7e');stars({n:160,seed:31,a:1});glow(960,520,860,'#ff4aa0',.6);glow(960,500,430+170*sang,'#7fdcff',.8);
  // ổ sao xanh ở giữa
  camera(960,540,1+.2*s.p);for(let i=0;i<26;i++){const a=i*2.4,q=16*sqrt(i)*3.1;spark(960+cos(a)*q,500+sin(a)*q*.8,(18+26*rand(i+2))*(.8+.35*sin(s.t*3+i)),i%4?'#d8f6ff':'#ffffff')}glow(960,500,230,'#ffffff',.6+.3*sang);if(sang>0){at(960,500,s.t*.02);for(let i=0;i<4;i++){at(0,0,i*PI/2);path('M0-20Q300-5 '+560+' 0Q300 5 0 20Z','#ffffff');done()}done()}done();
  // các lớp mây hình chân nhện, bay xuyên qua: phóng dần rồi ra khỏi khung
  const L=[['#ff5aa8','#ff8ac0'],['#d8318f','#f25aa8'],['#8f1f8a','#b8359c'],['#5a1a86','#7a2a9c'],['#2f1266','#45208a']];
  for(let i=0;i<5;i++){const z=.86+i*.4+v*(1+i*.6),k=z*.92,a=clamp((3.9-z)/.7);if(a<=0)continue;g.save();fade(a);camera(960,520,k,.05*sin(s.t*.4+i)+i*.5);for(let j=0;j<8;j++){const an=j/8*TAU+i*.22;at(960+cos(an)*(410+40*rand(i*8+j)),520+sin(an)*(330+30*rand(j+i)),an);chanMay(L[i],i*9+j);done()}done();g.restore()}
  const xe=seg(s.t,.2,s.d-.5);at(lerp(350,850,xe),lerp(900,620,xe),.0);rocket(0,0,lerp(1.5,.55,xe),.75,{fire:1});done();
  tag(960,960,'TINH VÂN TARANTULA',{p:s.on('Ta-ran-tu-la',.45),size:60,b:'#2a0a5e',c:'#ffd0ea'});vignette(.35,'#0a0330')
},
'dam-dong'(s){
  const f=s.on('kính nhìn rõ hơn',.9,.1,inOut),ro=s.on('cả một đám đông',.7,.25,outBack),rot=f*2.6+.12*sin(s.t*1.4)*(1-f),vm=s.on('một ngôi sao duy nhất',.5),roi=s.hit('kính nhìn rõ hơn');
  bg('#0a1a3a','#12355e','#1f6a7a');for(let i=0;i<9;i++)box(i*230-40,-20,200,1140,i%2?'#0f2a4e':'#0d2444',10);
  camera(960,540,1.02);
  // vành thị kính
  const X=800,Y=530,R=470;softShadow(X+30,Y+60,R*1.2,R*1.12,.6);dot(X,Y,R*1.14,'#c98a3a');dot(X,Y,R*1.09,'#ffcf6a');dot(X,Y,R*1.03,'#7a4a1e');for(let i=0;i<48;i++){const a=i/48*TAU;line(X+cos(a)*R*1.095,Y+sin(a)*R*1.095,X+cos(a)*R*1.135,Y+sin(a)*R*1.135,'#7a4a1e',5)}
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{g.fillStyle=vgrad(Y-R,Y+R,'#1a0a52','#6a1a86','#d83a94');g.fillRect(X-R,Y-R,2*R,2*R);for(let i=0;i<60;i++)dot(X+(rand(i)-.5)*2*R,Y+(rand(i+70)-.5)*2*R,2+3*rand(i+9),'#ffffffaa');mayCuon(X-250,Y+360,1.3,'#ff5aa8',{seed:2});mayCuon(X+280,Y-370,1.2,'#8f2f9a',{seed:5});
    const S=[[0,0,92],[-172,-58,66],[150,-112,72],[96,128,64],[-92,152,58],[-196,96,44],[232,30,50],[-54,-178,56],[20,240,40],[-270,-170,38],[260,-220,34],[-300,40,30],[210,200,36],[-160,-280,30],[90,-270,32]];
    if(ro<1||f<1){const m=1-ro;g.save();fade(m);for(let i=5;i>0;i--){g.save();fade(.3);blob(X,Y,250*(.5+i*.13)*(1-.2*f),i%2?'#8fe0ff':'#e8fbff',{amp:.05,seed:i,sp:.4});g.restore()}dot(X,Y,120*(1-.1*f),'#ffffff');g.restore();if(m>.3){g.save();fade(m);mat(X,Y+20,190,{k:.16,look:[0,-.3],smile:.9,c:'#14306a',ma:0});g.restore()}}
    if(ro>0)S.forEach(([a,b,r],i)=>{const k=clamp(ro*1.0);sao(X+a*k,Y+b*k,r*(.5+.5*k)*(1+.05*sin(s.t*4+i)),i%3===2?'trang':'xanh',{seed:i+2,halo:1.5,ga:.5,loops:0,face:i<9?(x,y,q)=>mat(x,y,q,{k:.2,look:[clamp(-a/120,-1,1),clamp(-b/120,-1,1)],open:i%2?.5:.1,ma:0,c:'#0a1f6a',mood:i%3?.4:-.7}):null})});
    // vương miện
    if(vm>0){const h=roi>0?min(620,900*roi*roi):0;at(X+30*max(0,roi),Y-150*(1)-(1-outBack(vm))*300+h,.6*max(0,roi)*2);path('M-100 40L-120-70L-56-14L0-100L56-14L120-70L100 40Z','#ffcf3a');path('M20-70L56-14L120-70L100 40H40Z','#f0a02a');box(-104,34,208,32,'#ffe48a',8);for(const [a,c] of[[-60,'#ff4a6a'],[0,'#3ac0ff'],[60,'#ff4a6a']])dot(a,50,11,c);dot(-120,-74,13,'#fff0b0');dot(0,-104,14,'#fff0b0');dot(120,-74,13,'#fff0b0');done()}
    g.save();fade(.16);oval(X-190,Y-250,260,120,'#ffffff',-.6);g.restore()});
  // núm lấy nét + người xoay
  const nx=1500,ny=760,ha=rot*.5-1.75,hx=nx+cos(ha)*128,hy=ny+sin(ha)*128,KS=2.3;nguoi(4,1712,1150,KS,{dir:-1,c:{top:'#f4f6ff'},look:[.8,ro>.4?-.1:.1],mood:ro>.4?1:0,open:ro*.8,smile:.6,tr:[hx,hy],lh:[-62,-24],hat(){for(const d of[0,1])ring(1+d*36,-166,17,'#1a1040',5);line(18,-166,21,-166,'#1a1040',5)}});box(1270,700,170,120,'#8a5a26',10);box(1270,700,170,34,'#e8b05a',10);dot(nx+10,ny+16,152,'#06142e88');dot(nx,ny,146,'#c98a3a');dot(nx,ny,124,'#ffcf6a');for(let i=0;i<18;i++){const a=rot+i/18*TAU;line(nx+cos(a)*118,ny+sin(a)*118,nx+cos(a)*144,ny+sin(a)*144,'#7a4a1e',10)}dot(nx,ny,64,'#e8a84a');line(nx,ny,nx+cos(rot-1.57)*92,ny+sin(rot-1.57)*92,'#7a4a1e',13);
  dot(hx,hy,29,'#f39a72');for(let i=0;i<3;i++)dot(hx-17+i*15,hy-14,10,'#f7ad8b');
  tag(360,980,'2.500 MẶT TRỜI?',{p:s.on('hai nghìn rưỡi',.4)*(1-f),size:58,b:'#c9641a'});done()
},
'trum'(s){
  const t0=s.hit('Trùm đám đông')+.05,h=nay(t0-.45,[[.5,210],[.36,90],[.26,30]]),ro=t0<.45?lerp(900,0,inCubic(clamp(t0/.45))):h,ep=t0>.45?exp(-5*(t0-.45))*sin((t0-.45)*22):0,cn=s.on('cân nặng',.5),kc=cn>0?180+90*sin(s.t*3.1)+55*sin(s.t*7.3):0,R=285;
  hemXa('trua',960,600,1.28,'#ffffff',.12);
  camera(lerp(960,985,s.p),lerp(560,520,s.p),1.0+.05*s.p);
  xeSo(300,900,1.35,{c:'#ff5a4a'});folk(1,1650,930,1.75,{dir:-1,look:[.8,-.2],open:.5+.3*sin(s.t*5),mood:1,rh:[60,-150],lh:[-66,-120]});
  // cân đồng hồ
  const cx=960,cy=1010;softShadow(cx,cy+8,290,40,.4);path(`M${cx-190} ${cy}L${cx-150} ${cy-210}H${cx+150}L${cx+190} ${cy}Z`,'#1f8ad8');path(`M${cx+60} ${cy-210}H${cx+150}L${cx+190} ${cy}H${cx+90}Z`,'#1668b0');dot(cx,cy-98,96,'#ffffff');ring(cx,cy-98,92,'#0f4a86',9);for(let i=0;i<24;i++){const a=i/24*TAU;line(cx+cos(a)*70,cy-98+sin(a)*70,cx+cos(a)*82,cy-98+sin(a)*82,'#0f4a86',i%6?3:7)}
  const ka=-PI/2+(cn>0?(cn*(1.6+2.2*sin(s.t*2.3)+1.1*sin(s.t*5.9))):(t0>.45?.5+ep*.8:0));line(cx,cy-98,cx+cos(ka)*66,cy-98+sin(ka)*66,'#ff3a4a',9);dot(cx,cy-98,13,'#ff3a4a');box(cx-24,cy-250,48,46,'#8a93b8',6);const dy=16*max(0,ep)+10;path(`M${cx-270} ${cy-272+dy}H${cx+270}L${cx+210} ${cy-236+dy}H${cx-210}Z`,'#dfe6fb');box(cx-276,cy-280+dy,552,16,'#ffffff',8);
  at(cx,cy-280+dy-R*(1-.07*ep)-ro+12,0,1+.06*ep,1-.07*ep);sao(0,0,R,'xanh',{seed:3,halo:1.45,ga:.55,spin:.03,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[.1,.5],mood:-1,lid:.12,smile:.9,open:.2*cn,ma:0,c:'#08185a'})});
  done();
  // hòn bi vàng tí xíu, đúng tỉ lệ 1/42,7
  const bx=lerp(1900,1388,s.on('quả bóng tập yoga',1.0,.2,outCubic)),r=R/42.7;bi(bx,1000-r,r,{rot:-bx*.05});callout(1500,800,bx+2,992-r*2,'Mặt Trời',{p:s.on('yoga',.6,-.3),size:44,b:'#d8641a'});
  if(cn>0){tag(430,260,'150?',{p:s.on('một trăm rưỡi',.35),size:84,b:'#1a50d8',r:-.07});tag(1520,205,'GẦN 300?',{p:s.on('gần ba trăm',.35),size:84,b:'#f2355a',r:.05})}
  tag(960,150,'R136a1',{p:s.on('một ba sáu',.4)*(1-cn),size:76,b:'#0d2a9c',c:'#bff0ff'});done();burst(960,800,t0-.45,{r:430,n:18,c:['#fff','#bff0ff'],size:16})
},
'ba-thang'(s){
  const lo=s.hit('Một giây')-.1,L=bump(lo,0,.12,.75,1.15),dap=s.on('Mặt Trời phải làm',.4),n=round(84*seg(s.t,s.at('phải làm'),s.at('mới bằng')+.3,x=>clamp(x)));
  split(2,[c=>{},c=>{}],{p:0});
  // nửa trên trái: sao xanh; nửa dưới phải: Mặt Trời đạp máy phát
  bg('#ff9a4a','#ffcf5a','#fff0a8');for(let i=0;i<8;i++)box(1000+i*130,0,64,H,'#ffffff22');box(-60,900,2040,300,'#e8703a');box(-60,900,2040,16,'#fff0c0');
  // máy đạp
  const px=1210,py=860,w=s.t*9*dap;at(px,py,0,1.35);box(-220,-14,460,22,'#4a2a6a',10);line(-120,-6,-60,-150,'#7a4aa8',20);line(120,-6,40,-150,'#7a4aa8',20);line(-60,-150,40,-150,'#7a4aa8',20);banh(170,-90,84,w,'#4a2a6a');dot(0,-70,34,'#ffd24a');dot(0,-70,14,'#4a2a6a');for(const d of[0,PI]){const qx=cos(w+d)*46,qy=-70+sin(w+d)*46;line(0,-70,qx,qy,'#e8e0ff',10);box(qx-24,qy-6,48,12,'#4a2a6a',5)}
    line(-60,-150,-76,-200,'#7a4aa8',16);box(-126,-216,100,22,'#2a1a4a',10);line(70,-150,100,-262,'#7a4aa8',16);line(100,-262,66,-280,'#2a1a4a',16);
    const b=6*sin(w*2),SX=-40,SY=-345+b;for(const d of[0,PI])limb(SX+(d?14:-14),SY+104,cos(w+d)*46,-76+sin(w+d)*46,92,96,-1,d?'#e8641a':'#ff8a1f',24);limb(SX+80,SY+30,70,-278,80,80,1,'#ff8a1f',22);sao(SX,SY,122,'vang',{seed:2,halo:1.4,ga:.4,loops:2,face:(x,y,r)=>mat(x+16,y,r,{k:.16,look:[.8,-.3],mood:1,smile:-.1,open:.3+.5*abs(sin(w)),c:'#6a1f08'})});for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);g.save();fade(dap*(1-q));path_giot(SX-110-60*q,SY-70-50*q+120*q*q+i*22,10);g.restore()}done();
  // lịch bóc
  const lx=1690,ly=400;
  if(n>0&&n<84)for(let i=0;i<7;i++){const q=frac(s.t*2.2+i/7);at(lx+240*q*(i%2?1:-1)+80*sin(i),ly-300*q+520*q*q,q*5+i,1-.4*q);g.save();fade(1-q);box(-130,-120,260,240,'#fff8ea',8);box(-130,-120,260,50,'#e8354f',8);g.restore();done()}
  softShadow(lx+10,ly+200,190,26,.3);box(lx-160,ly-190,320,380,'#ffffff',14);box(lx-160,ly-190,320,84,'#e8354f',14);box(lx-160,ly-130,320,26,'#e8354f');for(const d of[-1,1])dot(lx+d*90,ly-182,14,'#8a1a2a');text(lx,ly-142,'NGÀY',46,{c:'#fff'});text(lx,ly+34,vn(n),170,{c:'#e8354f',w:900});
  // mảng xanh chéo
  const T0=[[ -80,-80],[1120,-80],[640,1160],[-80,1160]];clip(()=>poly2(T0),()=>{g.fillStyle=lgrad(0,0,700,1080,'#08154e','#1a3fc0','#7a3ad8');g.fillRect(-80,-80,1300,1300);stars({n:70,seed:41});glow(420,500,700,'#5ad0ff',.4+.6*L);rays(420,500,{a:.1+.5*L,n:20,c:'#ffffff',r:1300,sp:.02});sao(420,500,300*(1+.09*L),'xanh',{seed:3,halo:1.6,ga:.7+.3*L,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[.7,lo>1.3?.4:0],shut:L>.5?1:undefined,mood:-.5,smile:.9,ma:0,c:'#08185a'})});if(L>0)dim(.5*L,'#eafcff')});
  line(1120,-80,640,1160,'#ffffff',16);tag(330,960,'1 GIÂY',{p:s.on('Một giây',.35),size:80,b:'#0d2a9c',c:'#bff0ff'})
},
'uong-xang'(s){
  const t1=s.at('uống xăng'),t2=s.at('Mặt Trời chạy'),t3=s.at('là cạn'),het=seg(s.t,t3-.25,t3+.35),v=1700*(s.t-0),dg=(1-het);
  // quãng đường nền: chạy đều rồi chậm khi máy quay về sao xanh chết máy
  const dx=s.t*1500-seg(s.t,t3-.3,t3+1,x=>x)*0,vt=s.t;
  bg('#0d0f4a','#3a1a8a','#c2378f','#ff8a5a');stars({n:80,seed:18,a:.9});moon(1780,190,70,{c:'#ffe9c0'});for(let i=0;i<2;i++)hills(640+i*60,['#4a1f8a','#331570'][i],{seed:3+i*4,amp:60,dx:dx*(.06+.05*i)});
  city(760,{c:'#2a1466',h:260,n:13,seed:4,dx:(dx*.16)%148,lit:.7});box(-60,740,2040,60,'#1f0f52');for(let i=0;i<14;i++){const x=(i*170-dx*.75)%2380,xx=x<-200?x+2380:x;box(xx,650,16,150,'#5a3aa8');box(xx-60,644,86,14,'#5a3aa8',6);glow(xx-40,664,90,'#ffe08a',.8);dot(xx-40,664,13,'#fff6d0')}
  box(-60,790,2040,330,'#2a2560');box(-60,790,2040,14,'#7a6ad8');for(let i=0;i<10;i++){const x=(i*260-dx)%2600;box(x<-300?x+2600:x,934,150,16,'#ffd24a',6)}
  const lui=seg(s.t,t2-.2,t2+.7,inOut),xT=lerp(lerp(-500,1000,seg(s.t,.1,.9,outCubic)),1290,lui)-1900*pow(max(0,s.t-t3),1.6),xM=lerp(-420,470,lui)+lerp(0,430,seg(s.t,t3-.2,s.d)),nh=9*abs(sin(s.t*15))*dg;
  // xe tải độ
  at(xT,900-nh,-.03*dg+.02*sin(s.t*20)*dg,1.12);const wr=min(dx,t3*1500)/110;softShadow(0,58,430,36,.5);
    if(dg>.1)for(const d of[0,1]){at(-300-d*60,-250+d*26,-1.9,1.5*dg);flame(0,0,1.0+.4*sin(s.t*20+d),{c:['#ff4b1f','#ffa526','#fff0a0']});done()}
    if(het>0)smoke(-10,-300,{n:9,h:300,w:50,c:'#8a7ab8'});
    path('M-360-110V-240Q-360-262-338-262H-60L20-400Q30-416 54-416H214Q240-416 250-394L306-262Q392-250 400-190V-110Z','#e8354f');path('M-360-110V-170H400V-110Z','#a81f4a');path('M-330-236L-120-236L-180-190H-330Z','#ffd24a');path('M-90-236L-40-236L-110-190H-160Z','#ffd24a');path('M44-388H206Q222-388 228-374L272-268H-22Z','#bff0ff');box(120,-392,14,130,'#a81f4a');for(let i=0;i<3;i++)box(-330+i*44,-330-i*0,26,72,'#c9d2f0',8);dot(384,-196,25,'#fff3a0');glow(400,-196,200,'#fff3a0',.7*dg);
    clip(()=>{g.rect(-60,-520,360,252)},()=>sao(96,-318,112,'xanh',{seed:3,halo:1.3,ga:.5,loops:0,face:(x,y,r)=>mat(x+18,y-6,r,{k:.18,look:[.8,het>.3?.8:0],mood:het>.3?1:-1,smile:het>.3?-.6:.9,open:.6*(1-het),ma:0,c:'#08185a'})}));
    for(const q of[-220,240]){dot(q,-20,122,'#150c3a');for(let i=0;i<14;i++){const a=wr*(1-het*.0)+i/14*TAU;at(q+cos(a)*122,-20+sin(a)*122,a);box(-10,-15,24,30,'#150c3a',5);done()}dot(q,-20,74,'#c9d2f0');dot(q,-20,56,'#7a86b8');for(let i=0;i<5;i++){const a=wr+i/5*TAU;line(q,-20,q+cos(a)*62,-20+sin(a)*62,'#e8eeff',13)}dot(q,-20,20,'#ffd24a')}done();
  // Mặt Trời đi xe số
  at(xM,985+3*sin(s.t*16));xeSo(0,0,1.45,{rot:dx/70,c:'#19b8a6',den:1});sao(-86,-300,112,'vang',{seed:2,halo:1.4,ga:.5,loops:2,face:(x,y,r)=>mat(x+20,y+4,r,{k:.17,look:[.9,-.3*lui],smile:1,open:.2,c:'#6a1f08'})});path('M-190-330C-186-420 10-420 20-330L34-322H-196Z','#f2355a');path('M-60-398C-10-392 14-366 20-330L34-322H-30Z','#c41f48');limb(-10,-270,118,-322,80,80,1,'#ff8a1f',22);puff(-250,-60,frac(s.t*2)*.6,{r:46,dur:.6,c:'#c9b8e8',rise:20,n:5});done();
  speedLines({n:20,a:.3*dg,sp:2.6,c:'#fff'});
  // đồng hồ xăng
  const gx=310,gy=250,k=clamp(1-seg(s.t,t1-.3,t1+1.2)*.55-seg(s.t,t3-.9,t3)*.45);dot(gx+8,gy+12,168,'#0a062e88');dot(gx,gy,164,'#1a1250');ring(gx,gy,158,'#e8eeff',12);ring(gx,gy,118,'#3fd08a',22,PI*1.5,PI*1.97);ring(gx,gy,118,'#ffd24a',22,PI*1.2,PI*1.5);ring(gx,gy,118,'#ff3a4a',22,PI*1.03,PI*1.2);const ga=PI*(1.06+.88*k)+.02*sin(s.t*30);line(gx,gy,gx+cos(ga)*104,gy+sin(ga)*104,'#ffffff',12);dot(gx,gy,19,'#ff5a4a');at(gx,gy+80,0,.62);path('M-44 40V-40Q-44-54-30-54H16Q30-54 30-40V40Z','#ffd24a');box(-30,-40,46,30,'#1a1250',5);path('M30-24H42Q52-24 52-12V18Q52 28 62 28Q70 28 70 18V-26L52-44','#ffd24a',9);done();
  tag(1290,120,'VÀI TRIỆU NĂM',{p:s.on('vài triệu năm',.4),size:62,b:'#1a50d8'});tag(720,120,'10 TỈ NĂM',{p:s.on('mười tỉ năm',.4),size:62,b:'#e8781a'})
},
'bao-anh-sang'(s){
  const xe=s.on('thổi bay',.8,.3),man=s.on('Ánh sáng của nó',.7),[kx,ky]=shake(10*xe*(1-.5*s.p));
  bg('#0c0a4a','#3a1f9c','#c23ac0','#ff9ad8');stars({n:110,seed:51,dy:s.t*260*man});rays(960,1500,{n:26,a:.16+.2*xe,r:2200,c:'#bff0ff',sp:.012});
  camera(960+kx,540+ky,1.03+.05*s.p);
  // cột ánh sáng dội lên
  for(let i=0;i<22;i++){const x=1920*rand(i)-10,q=frac(rand(i+7)+s.t*(1.1+rand(i+3)));g.save();fade((.25+.5*xe)*sin(q*PI)*max(.25,man));box(x,1000-q*1300,10+12*rand(i+5),260+200*rand(i+8),i%2?'#ffffff':'#8fe8ff',10);g.restore()}
  // mảng vỏ bị xé, bay lên
  for(let i=0;i<15;i++){const st=s.at('thổi bay')-.2+i*.16,u=(s.t-st);if(u<0)continue;const x=120+1720*rand(i*3)+140*sin(u*1.3+i)*u*.4,y=800-420*u-120*u*u,sz=150*(.55+.8*rand(i+6))*exp(-.16*u);at(x,y,(rand(i)-.5)*4*u+rand(i),1);path2c([[-sz,sz*.34],[-sz*.74,-sz*.16],[-sz*.3,-sz*.46],[sz*.26,-sz*.48],[sz*.72,-sz*.2],[sz,sz*.3],[sz*.7,sz*.12],[sz*.5,sz*.36],[sz*.26,sz*.02],[0,sz*.3],[-sz*.24,sz*.0],[-sz*.52,sz*.38],[-sz*.7,sz*.1]],i%2?'#1f7df0':'#1546d8');path2c([[-sz*.8,sz*.02],[-sz*.62,-sz*.18],[-sz*.24,-sz*.4],[sz*.24,-sz*.42],[sz*.64,-sz*.18],[sz*.8,sz*.02],[sz*.3,-sz*.2],[-sz*.3,-sz*.18]],i%2?'#86e6ff':'#3fc3ff');done()}
  // mặt sao: nhiều lớp sóng plasma
  const S=[['#5a2ae0',640,60,.5],['#1546d8',720,74,.8],['#1f7df0',800,66,1.2],['#3fc3ff',880,54,1.7],['#a8f0ff',965,40,2.3]];
  S.forEach(([c,y,A,sp],j)=>{const ys=x=>y+70*pow((x-960)/960,2)+A*(.6+.7*xe)*(sin(x*.006*(1+j*.18)+s.t*sp+j*2)+.55*sin(x*.013-s.t*sp*1.3+j));const P=[];for(let x=-120;x<=2040;x+=40)P.push([x,ys(x)]);g.beginPath();g.moveTo(-120,1300);P.forEach(p=>g.lineTo(...p));g.lineTo(2040,1300);g.closePath();fill(c);
    for(let i=0;i<6;i++){const x=rand(i+j*7)*1920,h=(70+130*rand(i+j))*(.35+1.0*xe)*(.7+.3*sin(s.t*3+i+j)),yy=ys(x)+18;g.beginPath();g.moveTo(x-58,yy+20);g.quadraticCurveTo(x-22,yy-h*.4,x+30*sin(s.t*2+i),yy-h);g.quadraticCurveTo(x+34,yy-h*.4,x+58,yy+20);g.closePath();fill(c)}
    g.save();fade(.6);g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]+10):g.moveTo(p[0],p[1]+10));pen(lite(c,.4),7);g.restore();if(j===3)for(let i=0;i<9;i++){const x=(rand(i+2)*2100+s.t*40)%2100-90;oval(x,ys(x)+60+40*rand(i),60+50*rand(i+4),15,'#e8fbff')}});
  // vòng plasma
  for(const [x,r,o] of[[420,190,0],[1470,240,2]]){const k=.75+.25*sin(s.t*1.4+o);g.beginPath();g.ellipse(x,840,r*.62,r*1.35*k,.05,PI,TAU);pen('#1546d8',44);g.beginPath();g.ellipse(x,840,r*.62,r*1.35*k,.05,PI,TAU);pen('#8fe8ff',20)}
  // Mặt Trời tí hon cầm ô
  const dx=960+14*sin(s.t*21)*xe,dy=lerp(640,585,xe)+10*sin(s.t*3);at(dx,dy,.05*sin(s.t*9)*xe,1.5);const lat=s.on('thổi bay',.3,.1,outBack);for(const d of[-1,1])limb(d*44,88,d*(58+26*xe),158-34*xe+8*sin(s.t*15+d),46,46,d,'#7a2a1a',22);
  line(0,-60,0,-268,'#fff4dc',15);at(0,-262,.05*sin(s.t*16)*xe,1,lerp(1,-.95,lat));path('M-190 40C-180-110 180-110 190 40Q142 6 95 40Q48 6 0 40Q-48 6-95 40Q-142 6-190 40Z','#ff4a6a');path('M0-72C60-70 88-10 95 40Q48 6 0 40Z','#ffd24a');path('M0-72C-60-70-88-10-95 40Q-142 6-190 40C-180-60-90-74 0-72Z','#ff7a8a');dot(0,-74,9,'#5a2a14');done();
  sao(0,0,96,'vang',{seed:2,loops:0,halo:1.3,ga:.5,face:(x,y,r)=>mat(x,y,r,{look:[0,.6-1.3*lat],mood:1,smile:-.2,open:.35+.55*xe})});
  for(const d of[-1,1]){limb(d*88,-4,d*3,-140-d*20,78,78,d*-1,'#7a2a1a',30);limb(d*88,-4,d*3,-140-d*20,78,78,d*-1,'#ff8a1f',21)}for(const yy of[-120,-160]){dot(0,yy,25,'#7a2a1a');dot(0,yy,20,'#ffffff');for(let i=0;i<3;i++)line(-12,yy-9+i*9,12,yy-9+i*9,'#c9b8d8',3)}done();
  tag(1535,210,'−50 MẶT TRỜI',{p:s.on('năm chục',.45),size:62,b:'#1a1a7a',c:'#bff0ff'});done();flash(s.hit('thổi bay'),.35,.5);tag(400,130,'BỨC TƯỜNG THỨ NHẤT',{p:s.on('bức tường thứ nhất',.4)*(1-s.on('thổi bay',.4)),size:54,b:'#f2355a'})
},
'thoi-van'(s){
  const tv=s.at('thổi văng')-.1,u=s.t-tv,b=max(0,u),sang=seg(s.t,s.at('càng sáng')-.3,tv),R=330+14*sin(s.t*16)*sang,mo=seg(s.t,.2,.8)-seg(s.t,tv-.1,tv+.05);
  bg('#1a0f5e','#2a4fd8','#6ae0ff');rays(1420,620,{n:24,a:.12+.3*sang,c:'#ffffff',r:1900,sp:.02});mayCuon(300,1010,1.9,'#3a2ab8',{seed:3});mayCuon(1500,1060,1.9,'#4a3ad8',{seed:8});mayCuon(120,140,1.4,'#2a1f8a',{seed:6});
  const [kx,ky]=shake(u>0?26*exp(-2.6*u):3*sang);camera(960+kx,540+ky,1.02);glow(1420,620,900*(.6+.6*sang),'#ffffff',.55*sang);
  sao(1420,620,R*(1+.1*sang-(u>0?.06*(1-exp(-6*u)):0)),s_mixPal(SAO.xanh,SAO.trang,.6*sang*(1-seg(u,.6,1.6))),{seed:3,halo:1.7,ga:.8,fl:1+1.4*sang,face(x,y,r){eyes(x-r*.12,y-r*.08,r*.14,{gap:2.7,look:[-.8,u>0?.1:-.5],mood:-1.1*sang,shut:u>0&&u<.35?1:undefined,bc:'#08185a',iris:'#08185a'});const m=u>0&&u<1.3?1:mo*.8;at(x-r*.34,y+r*.3,-.2);oval(0,0,r*(u>0&&u<1.3?.17:.24),r*(.06+.2*m),'#08185a');done()}});
  // luồng thổi ra từ miệng
  if(u>0&&u<2.4){const a=clamp(1.35-u*.55);for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*2.1),an=PI+.28+(rand(i+5)-.5)*.75;g.save();fade(a*(1-q));const d=120+1500*q;line(1300+cos(an)*d,700+sin(an)*d*.9,1300+cos(an)*(d+190),700+sin(an)*(d+190)*.9,i%3?'#ffffff':'#ff9ae0',10+14*rand(i+2));g.restore()}for(let i=0;i<16;i++){const q=frac(rand(i+3)+s.t*1.3),an=PI+.28+(rand(i+15)-.5)*.6;g.save();fade(a*(1-q));dot(1300+cos(an)*(100+1300*q),700+sin(an)*(100+1300*q)*.9,30+60*q,i%2?'#ff7ad0':'#ffb0e4');g.restore()}}
  // bà + chum
  const X=u>0?660-1500*b*b-260*b:660+10*sin(s.t*6),Y=u>0?430-260*b-120*b*b:430,rr=u>0?-6*b:0,ng=u>0?1.2:.95+.12*sin(s.t*5);
  if(u<=0||X>-600){at(X,Y,rr);at(210,60,ng);chum(0,60,1.05,{khi:'#ff7ad0'});done();nguoi(2,0,400,1.75,{c:BA,bun:true,look:[.9,.3],mood:u>-.4?1:0,open:u>-.4?.9:.25,smile:u>-.4?0:.8,tr:[165,70],tl:[80,130],hat:u>0?xu:undefined});done()}
  if(u<=0)for(let i=0;i<14;i++){const q=frac(s.t*1.7+i/14),p=quad([930,470],[1080,480],[1290,700],q);dot(p[0]+(rand(i)-.5)*50,p[1]+(rand(i+4)-.5)*40,34*(1-.4*q),i%2?'#ff7ad0':'#ffb0e4')}
  if(u>1.0){const k=seg(u,1.0,1.5,outBack);const len=seg(u,1.9,2.4,outBack);if(len>0)nguoi(2,430,lerp(1420,1010,len),2.2,{c:BA,bun:false,look:[.9,.1],mood:1,smile:-.3,shut:u<2.7?1:undefined,rh:[60,-10],lh:[-60,-10],hat:xu});tuongChan(420,k);tag(420,840,'HẾT ĐƯỜNG',{p:seg(u,1.4,1.8),size:58,b:'#1a0f5e',c:'#ffe08a'})}
  done();flash(u,.35,.8)
}
});
function path2c(p,c){smoothPts(p);fill(c)}
function path_giot(x,y,r){at(x,y,0,r/10);path('M0-16Q12 2 0 11Q-12 2 0-16','#8fe0ff');done()}
function chanMay(c,sd){const P=[];for(let i=0;i<20;i++){const u=i/19;P.push([u*960,95*sin(u*3.4+sd)*u+26*sin(i*2.3+sd),(58+215*u*u+34*rand(sd+i))*(.92+.05*sin(T*.8+i))])}for(const [q,dx,dy,k] of[[c[0],0,0,1],[c[1],-10,-22,.7],[lite(c[1],.18),-16,-44,.36]])for(const [a,b,e] of P)dot(a+dx*(e/100),b+dy*(e/100),e*k,q)}
// biển rào: hết đường
function tuongChan(x,k){at(x,1080,0,1,k);for(const d of[-1,1])box(d*250-16,-560,32,600,'#2a1f8a',6);for(let r=0;r<2;r++){box(-330,-540+r*170,660,120,'#ffffff',14);clip(()=>g.roundRect(-330,-540+r*170,660,120,14),()=>{for(let i=0;i<9;i++)poly([[-400+i*110,-420+r*170],[-345+i*110,-420+r*170],[-275+i*110,-540+r*170],[-330+i*110,-540+r*170]],'#f2355a')})}for(const d of[-1,1]){glow(d*250,-590,120,'#ffb02a',.5+.5*sin(T*8+d));dot(d*250,-584,32,'#ffb02a');dot(d*250-9,-594,10,'#fff0b0')}done()}

// ==== src/40-sap-chet.js
// NẤC 4: Mặt Trời lúc già
KZ.enter({'sap-chet':{type:'iris',x:960,y:560,len:.6},'can-loi':{type:'iris',x:960,y:600,len:.55},'chen-hem':{type:'wipe',dir:'left',len:.5},'nuot-dat':{type:'wipe',dir:'down',len:.4},'to-ma-nhe':{type:'iris',x:560,y:560,len:.6}});
const rauGia=(x,y,r,o={})=>{const {k=1}=o;for(const d of[-1,1]){at(x,y+r*.2,0,d*r/100*k,r/100*k);path('M0-6C18-22 48-18 62 6C52 20 22 22 0 8Z','#ffffff');path('M6 2C22-6 42-4 58 7C46 14 22 16 6 8Z','#d8dcf4');done();ring(x+d*r*.2,y-r*.1,r*.185,'#5a2a0a',r*.028)}line(x-r*.03,y-r*.1,x+r*.03,y-r*.1,'#5a2a0a',r*.028)};
KZ.film({
'sap-chet'(s){
  const boAn=s.on('Khỏi phải ăn thêm',.7,.1),tat=s.hit('sắp chết'),meo_=s.on('một mẹo khác',.5),ph=seg(tat,.5,1.6,inOut);
  bg('#2a0a4e','#6a1250','#b02a4a');for(let i=0;i<9;i++)box(i*240-60,-50,130,900,i%2?'#7a1a5a':'#5e1250',60);
  // phông nền sân khấu: vòm bóng đèn
  const nd=20;for(let i=0;i<nd;i++){const a=PI+(i+.5)/nd*PI,x=960+cos(a)*760,y=800+sin(a)*690,on=tat>-.6+Math.abs(i-nd/2+.5)*0+((nd-1-abs(2*i-nd+1))/nd)*1.1?0:1;if(on)glow(x,y,90,'#ffd24a',.7);dot(x,y,25,on?'#fff0a8':'#5a2a4a');dot(x-6,y-7,8,on?'#ffffff':'#8a4a6a')}
  g.save();fade(.45+.3*clamp(tat+.5));poly([[820,-40],[1100,-40],[1500,930],[420,930]],vgrad(0,930,'#fff3b0','#fff3b022'));g.restore();
  camera(960,540,1+.05*s.p);box(-200,850,2400,400,'#8a3a2a');for(let i=0;i<16;i++)line(i*170-400,1100,i*120+60,850,'#6a2620',6);box(-200,850,2400,16,'#e87a4a');softShadow(960,905,330,40,.55);
  // chum khí bị đẩy đi
  const cx=lerp(430,-260,boAn);chum(cx,935,1.1,{khi:'#ff7ad0',rot:-boAn*.4});
  // Mặt Trời già
  const R=250*(1+.24*ph)*(1+.012*sin(s.t*5)),y=905-R*1.0,nv=6*sin(s.t*2);sao(960+nv,y,R,s_mixPal(SAO.vang,SAO.cam,.25+.35*ph),{seed:2,spin:.006,halo:1.5,loops:2,fl:.8,face(x,y2,r){mat(x,y2-r*.1,r,{k:.13,gap:3,look:[lerp(.2,-.8,boAn)*(1-ph),.1],smile:.75,open:.25*meo_*(1-ph)+.0,lid:.2-.2*ph,lidc:'#f58a1c',mood:.2,shut:ph>.4&&ph<.55?1:undefined});rauGia(x,y2-r*.0,r*1.25)}});
  for(const d of[-1,1])limb(960+nv+d*R*.5,y+R*.8,960+d*110,908,56,56,d,'#c95a1a',24);
  // gậy chống + tay gạt chum
  const gx=1300;line(gx,905,gx-20,640,'#7a3a14',22);curve(gx-20,642,gx-26,590,gx-76,612,'#7a3a14',22);limb(960+R*.93,y+20,gx-40,628,90,100,-1,'#e8791a',26);dot(gx-40,628,22,'#ffd06a');
  limb(960-R*.93,y+10,lerp(lerp(700,650,boAn),620,boAn),lerp(y+170,y-30,boAn),90,100,1,'#e8791a',26);dot(lerp(700,622,boAn),lerp(y+170,y-30,boAn),22,'#ffd06a');
  done();
  // màn nhung
  for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<5;i++){const x=i*66-60;path_rem(x+30,-20,74,1130,i%2?'#c9214a':'#a01440',0,i)}g.restore()}for(let i=0;i<13;i++){dot(i*160,-10,104,i%2?'#d82a50':'#b81a46');ring(i*160,-10,96,'#ffcf4a',10,.2,PI-.2)}
  motes(24,{c:'#ffe08a',a:.6});if(tat>0)dim(.28*seg(tat,.0,.5)*(1-.5*ph))
},
'can-loi'(s){
  const can=xAt(s,'cạn hiđrô','Lõi co lại'),co=s.on('Lõi co lại',1,.1,inOut),no=s.on('nóng thêm',.7),chay=s.on('châm cháy',1.6,.1,smooth);
  bg('#5a1030','#a8281f','#ff7a1f');camera(960,540,lerp(1.02,1.0,s.p)+.1*co*(1-chay));
  // các lớp khí quanh lõi
  for(let i=6;i>0;i--){blob(960,540,330+i*140+20*sin(s.t+i),['#ff9a2a','#f27a1f','#e25a1f','#c93f22','#a82a28','#861d30'][i-1],{n:22,amp:.02,seed:i,sp:.3})}
  const NB=46;for(let i=0;i<NB;i++){const a=i*2.4+s.t*.05*(i%2?1:-1),d=430+330*rand(i),x=960+cos(a)*d*1.25,y=540+sin(a)*d*.82,q=chay>0?clamp((chay*1.25-frac((a+PI/2)/TAU+10))*6):0,g2=d<570?q:0;hat(x,y,24+15*rand(i+3),{c:mix('#ff5a4a','#ffd24a',g2),look:[-cos(a),-sin(a)],mood:g2>.3?0:.6,open:g2>.3?.8:.2})}
  // vòng lửa châm quanh lõi
  const R=lerp(320,205,co)*(1+.02*sin(s.t*9)*no);
  if(chay>0){const n=34;glow(960,540,560,'#ffd24a',.6*chay);for(let i=0;i<n;i++){const u=i/n;if(u>chay*1.03)break;const a=u*TAU-PI/2,e=clamp((chay*1.03-u)*14);at(960+cos(a)*(R+42),540+sin(a)*(R+42),a+PI/2);flame(0,0,(.72+.22*sin(s.t*7+i*2))*e,{seed:i});done()}const a=chay*TAU-PI/2;if(chay<1){glow(960+cos(a)*(R+70),540+sin(a)*(R+70),190,'#fff6c0',.95)}}
  // lõi: hiđrô (đỏ) cháy hết thành tro heli (xám)
  glow(960,540,R*1.9,mix('#ffcf4a','#fffbe0',no),.5+.45*no);dot(960,540,R+14,'#7a1a24');dot(960,540,R,mix(mix('#ff7a2a','#5a4a78',can),'#ffd98a',no*.8));
  clip(()=>g.arc(960,540,R,0,TAU),()=>{for(let i=0;i<30;i++){const a=i*2.4,q=R*.9*sqrt((i+.5)/30),k=clamp(can*30-i*.95);const x=960+cos(a)*q,y=540+sin(a)*q*1.0;hat(x+3*no*sin(s.t*40+i),y+3*no*cos(s.t*37+i),R*.155,{c:mix(mix('#ff5a4a','#9aa0c4',k),'#ffb04a',no*.75),mood:no>.5?-.8:.5*k,smile:lerp(.7,-.4,k),look:[0,k*.4],open:no*.4})}});
  if(co>0&&co<1)for(let i=0;i<14;i++){const a=i/14*TAU+.1;g.save();fade(sin(co*PI));arrow(960+cos(a)*(R+190),540+sin(a)*(R+190),960+cos(a)*(R+50),540+sin(a)*(R+50),'#b9a8ff',16);g.restore()}
  done();tag(330,150,'5 TỈ NĂM NỮA',{p:s.on('năm tỉ năm',.4)*(1-s.on('Lõi co lại',.4)),size:62,b:'#5a0f3a',c:'#ffe08a'});tag(1560,930,'CẠN HIĐRÔ',{p:s.on('cạn hiđrô',.4)*(1-chay),size:56,b:'#3a2a6a',c:'#dfe4ff'});vignette(.4,'#3a0620')
},
'phong-ra'(s){
  const lech=s.on('lệch hẳn',.9,.1,outBack),ph=seg(s.t,s.at('Lớp vỏ')-.1,s.d,inOut),ng=s.on('nguội đi',1),R=lerp(285,300,lech)+235*ph,pal=ph<.5?s_mixPal(SAO.vang,SAO.cam,ph*2):s_mixPal(SAO.cam,SAO.do,ph*2-1);
  bg(mix('#0a4a6a','#2a0a3e',ph),mix('#1f9aa8','#8a1a4a',ph),mix('#a8e8b0','#ff6a4a',ph));rays(960,540,{n:22,a:.16,c:'#ffffff'});stars({n:60,a:.5});
  const [kx,ky]=shake(9*bump(s.t,s.at('lệch hẳn')-.1,s.at('lệch hẳn')+.1,s.at('đẩy ra'),s.at('đẩy ra')+.5));camera(960+kx,540+ky,1.05-.05*s.p);
  // hành tinh nhỏ bị đẩy dạt
  for(const [a,d,r,c] of[[-2.5,520,34,'#c9a58a'],[-.55,560,46,'#ffc98a'],[.75,640,50,'#3f9bff']]){const q=max(d,R+90+r),x=960+cos(a)*q*1.35,y=540+sin(a)*q*.82;sphere(x,y,r,c);mat(x,y-4,r,{k:.24,look:[-cos(a),-sin(a)],mood:1,smile:-.4,open:.3+.4*ph,ma:0})}
  sao(960,540,R,pal,{seed:2,spin:.02,halo:1.6,loops:5,fl:1+.5*ph,cells:34});
  // cửa sổ nhìn vào lõi: Nóng đang đẩy
  const r=205;ring(960,540,r+10,pal.o,26);dot(960,540,r,'#3a0a2a');clip(()=>g.arc(960,540,r,0,TAU),()=>{rays(960,560,{n:14,a:.4,c:'#ff7a2a',r:300,sp:.08});nong(960,700,.92+.1*lech,{look:[0,-.3],go:1,mood:-1})});
  // hai cánh tay Nóng chọc ra đẩy hai bàn tay Nặng
  for(const d of[-1,1]){const hx=960+d*(R*.78+36*lech),hy=560+16*sin(s.t*14)*(1-lech);line(960+d*150,600,hx,hy,'#c9341a',58);line(960+d*150,592,hx,hy-8,'#ff8a2a',38);for(let i=0;i<4;i++)dot(hx+d*18,hy-34+i*23,19,i%2?'#ff9a3a':'#ffb04a')}
  done();for(const d of[-1,1]){const tr=lech*(120)+ph*520+ (1-lech)*8*sin(s.t*22);at(d*(kx),ky,0);tayNang(960+d*(300+tr),540-40*lech-90*ph,.82,-d,1-lech);done()}
  tag(1520,960,'NGUỘI ĐI',{p:s.on('nguội đi',.4)*(1-s.on('đỏ dần',.3)),size:58,b:'#2a1a6a'});if(lech>0)burst(960-420,540,s.hit('lệch hẳn')-.1,{r:300});if(lech>0)burst(960+420,540,s.hit('lệch hẳn')-.1,{r:300,seed:9})
},
'chen-hem'(s){
  const k=seg(s.t,.5,s.at('chèn kín')-.1,x=>pow(smooth(x),1.4)),cut=s.on('chèn kín',.45,.2,inOut),u=s.hit('chèn kín');
  doi(cut,()=>{
    const Z=2,R=lerp(14,500,k),gy=p3(0,DAT,Z)[1],[sx,sy]=shake(8*k*(1-k)*3);camera(960+sx,lerp(560,500,k)+sy,lerp(1.5,1.05,smooth(k*1.6)));troi('trua');hem('trua',{rung:1.6*k,phoi:k<.55});
    softShadow(960,gy+4,R*1.05,40,.45);const cy=gy-R;if(R<60)bi(960,gy-R*1.6,R*1.6,{rot:s.t});else sao(960,cy,R,s_mixPal(SAO.cam,SAO.do,k),{seed:2,spin:.02,halo:1.25,ga:.4,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[.6*sin(s.t*3),.4],mood:.8,smile:-.2,open:.35,ma:1})});
    // đồ đạc bị ép ra tường
    xeSo(lerp(520,250,k),lerp(960,1000,k),1.25,{lat:-.0-.28*k,c:'#ff5a4a'});ghe(lerp(1250,1560,k),lerp(960,1010,k),1.1);meo(lerp(1130,1720,k),1010,1.25,{dir:-1,look:[-.9,-.7],xu:k>.25?1:0});
    folk(3,lerp(1420,1790,k),1060,1.9,{dir:-1,look:[.8,-.7],open:.8*k,mood:1,smile:-.2,lh:[-70,-120],rh:[70,-130]});folk(0,lerp(420,90,k),1080,2.0,{look:[.8,-.7],open:.8*k,mood:1,lh:[-60,-120],rh:[74,-120]});done();
    tag(960,140,'1,5 cm',{p:s.on('một phân rưỡi',.4)*(1-seg(k,.15,.3)),size:64,b:'#5a2a0a',c:'#ffe08a'})
  },()=>{
    // cận: má sao ép bẹp vào ô cửa, bà ngồi trong nhà bưng bát
    const e=exp(-4*max(0,u))*sin(max(0,u)*20);bg('#ffcf5a','#f2a03a');for(let r=0;r<9;r++)for(let i=0;i<9;i++)box(1000+i*130+(r%2)*65,r*130-40,122,122,(r+i)%3?'#f0a040':'#ffb85a',6);
    camera(960,540,1.0+.03*s.p);box(1180,130,640,760,'#fff1d0',12);box(1214,164,572,692,'#5a2a5a');box(1214,164,572,692,vgrad(164,856,'#7a3a8a','#d86a6a'));for(let i=0;i<3;i++)box(1500,230+i*110,240,12,'#3a1a4a',4);for(let i=0;i<5;i++){box(1520+i*44,190,26,40,['#5fd0c0','#ff8a6a','#ffd24a'][i%3],6);box(1520+i*44,310,30,30,['#ffd24a','#5fd0c0','#ff8a6a'][i%3],6)}
    const ch=s.on('tường bên này',.45,.1),ch2=ch*(.5+.5*sin(max(0,s.hit('tường bên này'))*9-1.4));clip(()=>g.rect(1214,164,572,692),()=>{nguoi(2,1570,1060,2.35,{dir:-1,c:BA,bun:true,look:[.9,0],mood:ch>.5?-.7:1,open:ch>.5?.15:.5,smile:ch>.5?.5:0,tl:[1560,770],lh:[-50,-30],tr:[lerp(1470,1420-60*ch2,ch),lerp(720,640,ch)]})});if(ch<.5){oval(1440,690+4*sin(s.t*30),84,20,'#e8a24a');path('M1356 690Q1370 760 1440 762Q1510 760 1524 690Z','#ffffff');path('M1470 760Q1510 750 1524 690H1500Q1494 740 1470 760Z','#c4cdf0');smoke(1440,680,{n:6,h:150,w:18,c:'#ffffff'})}else for(const d of[0,16])line(1440-60*ch2,630+d,1118-70*ch2,600+d*.4,'#a8542a',9);
    box(1180,840,640,60,'#c9763a',8);box(1150,880,700,34,'#8a4a24',8);for(let i=0;i<4;i++){box(1200+i*160,790,90,60,['#e0603a','#3aa0c0'][i%2],6);if(i!==1)for(let h=0;h<5;h++)path_leaf(1245+i*160,796,-2.2+h*.32,120,h%2?'#138a5a':'#5cc74a')}
    const X=1080+34*e-54*ch2;g.beginPath();g.moveTo(-200,-200);g.lineTo(700,-200);g.bezierCurveTo(X-60,-60,X+10,130,X+16,330);g.lineTo(X+18,770);g.bezierCurveTo(X+10,960,X-60,1100,700,1300);g.lineTo(-200,1300);g.closePath();g.save();fill('#a00f34');g.translate(-22,0);fill('#ff4a2e');g.translate(-26,0);fill('#d81f35');g.restore();
    clip(()=>{g.moveTo(-200,-200);g.lineTo(640,-200);g.bezierCurveTo(X-110,-60,X-40,130,X-40,330);g.lineTo(X-40,770);g.bezierCurveTo(X-50,960,X-120,1100,640,1300);g.lineTo(-200,1300);g.closePath()},()=>{dot(260,360,640,'#f2452f');dot(180,250,430,'#ff6a3a');for(let i=0;i<22;i++){const x=1000*rand(i+3),y=1080*rand(i+21);i%3?oval(x,y,40+50*rand(i),16+14*rand(i),i%2?'#ff9a4a':'#a00f34',.3):ring(x,y,26+24*rand(i),'#ff9a4a',10)}});
    // mắt lé + má bẹp
    oval(610,430,330,170,'#f2452f');eyes(620,430,100,{gap:2.6,look:[.95,.15],mood:1,bc:'#3a0416',iris:'#3a0416',shut:ch2>.6?1:undefined});at(720,650,-.08);mouth(0,0,170,{smile:-.5,open:.3+.5*ch2,c:'#3a0416'});done();
    for(let i=0;i<5;i++)curve(X-20,200+i*150,X+30,210+i*150,X+44+20*abs(e),190+i*150,'#fff0b0',9);done();
    // thước ngang: gần bốn mét
    tag(470,900,'GẦN 4 MÉT',{p:seg(u,.1,.5)*1,size:84,b:'#3a0a3e',c:'#ffe08a'})
  })
},
'bien-can'(s){
  const mo=seg(s.t,.1,s.at('Biển đã cạn'),smooth),lon=xAt(s,'mặt trời choán','hết bầu trời'),R=lerp(560,1080,lon)+20*mo,y=lerp(900,770,lon)-60*mo;
  bg('#5a1230','#c93a24','#ff9a3a','#ffd98a');const lia=seg(s.t,.2,s.at('Biển đã cạn')+.6,inOut),ra=seg(s.t,s.at('từ lâu')-.1,s.at('choán gần hết'),inOut);camera(lerp(lerp(620,1290,lia),960,ra),lerp(lerp(850,690,lia),540,ra),lerp(lerp(1.75,1.45,lia),1.0,ra));sao(960,y,R,'do',{seed:2,spin:.006,halo:1.4,cells:46,n:70,loops:5});for(let i=0;i<7;i++){g.save();fade(.28);box(-100+60*sin(s.t*.4+i),250+i*66,2200,12+8*rand(i),'#ffd9a0',8);g.restore()}
  // đáy biển
  peaks(790,'#8a2a30',{n:6,h:150,seed:3,snow:null});box(-200,780,2400,500,vgrad(780,1080,'#c96a3a','#7a2a24'));clip(()=>g.rect(-200,780,2400,500),()=>nut(784,1100,'#5a1a1e',3));
  // xác tàu
  at(1330,800,-.2);path('M-330-20L-280 130H250L330-60L210-40L180-10Z','#5a2430');path('M-280 130H250L290 40H-306Z','#3a1626');box(-120,-150,190,140,'#7a3440',8);box(-90,-126,50,44,'#2a0f20',6);box(-20,-126,50,44,'#2a0f20',6);box(20,-250,40,104,'#8a3a3a');line(-190,-20,-190,-300,'#5a2430',14);line(-190,-290,-110,-150,'#5a2430',5);for(let i=0;i<8;i++)dot(-220+i*60,60,11,'#8a4a4a');done();
  // xương cá, neo, biển cấm bơi
  at(560,960,.08+.02*sin(s.t),1.5);line(-110,0,90,0,'#fff0d8',11);for(let i=0;i<7;i++)line(-70+i*24,-34+i*3,-70+i*24,34-i*3,'#fff0d8',9);path('M86-34C140-40 160-10 160 4C150 34 120 40 86 34Z','#fff0d8');dot(126,-6,9,'#5a1a1e');path('M-110 0L-156-38L-146 0L-156 38Z','#fff0d8');done();
  const ng=.12+.16*lon;at(250,1010,-ng);box(-12,-330,24,350,'#6a3a2a');dot(0,-370,112,'#ffffff');ring(0,-370,96,'#f2355a',22);at(0,-366,0,.9);dot(20,-34,19,'#2a1550');path('M-62 20C-30-20 0-14 34-4L10 26Z','#2a1550');curve(-72,40,-40,24,-10,42,'#2a8ad8',11);curve(-10,42,24,58,62,36,'#2a8ad8',11);done();line(-68,-438,68,-302,'#f2355a',20);done();
  // đá chảy giọt ở tiền cảnh
  for(const [x,r] of[[1760,170],[60,120],[960,70]]){rock(x,1070,r,{c:mix('#7a3040','#e8502a',lon),seed:r});for(let i=0;i<4;i++){const q=frac(s.t*.35+i*.27)*lon;oval(x-r*.6+i*r*.4,1070-r*.6+q*r*.9,13,24+30*q,alpha('#ffb03a',lon))}}
  for(let i=0;i<10;i++){const q=frac(i/10+s.t*.16);g.save();fade(sin(q*PI)*.4);const x=150+i*180;curve(x,900-q*420,x+40*sin(s.t*2+i),840-q*420,x+10,770-q*420,'#fff0c0',14);g.restore()}
  done();motes(30,{c:'#ffd98a',a:.7,dy:-.05});vignette(.35,'#3a0618')
},
'nuot-dat'(s){
  const t1=s.at('bị nuốt')+.1,t2=s.at('Sao Kim')-.1,t3=s.at('không thoát')-.15,an=[t1,t2,t3].map(t=>s.t-t),ng=max(...an.map(u=>u>-.7&&u<.28?smooth((u+.7)/.5):0)),nh=max(...an.map(u=>u>.24&&u<1.1?sin((u-.24)/.86*PI):0)),so=an.filter(u=>u>.3).length;
  bg('#0f0a4a','#3a1070','#8a1f7a');stars({n:160,seed:12,dx:-s.t*30});nebula(['#ff3a6a','#3a3ad8'],{a:.35});const [kx,ky]=shake(18*max(0,...an.map(u=>u>.2?exp(-5*(u-.2)):0))),no_=seg(an[2],.5,1.5,inOut);camera(lerp(960,640,no_)+kx,lerp(540,500,no_)+ky,lerp(1.02,1.42,no_));
  const R=560+34*so+14*sin(s.t*3),X=170,Y=560;
  // quỹ đạo
  for(const d of[760,1040,1390]){g.save();fade(.4);g.setLineDash([26,20]);g.beginPath();g.ellipse(X,Y,d,d*.94,0,-1.2,1.2);pen('#ffd9b0',5);g.restore();g.setLineDash([])}
  sao(X,Y,R,'do',{seed:2,spin:.02,halo:1.5,n:60,cells:42});
  // mặt + miệng há
  oval(X+250,Y-255,230,130,'#e62f36');eyes(X+250,Y-250,72,{gap:2.4,look:[.9,so>1?.5:.2],mood:so>1?.2:-.5,bc:'#3a0416',iris:'#3a0416',shut:an[2]>.6?1:undefined});const mx=X+R*.72,my=Y+50,mh=24+190*ng;oval(mx,my,150+30*ng,mh,'#5a0620');if(ng>.1){oval(mx,my+mh*.5,96,mh*.36,'#ff5a6a');glow(mx-20,my,150*ng,'#ffb04a',.8*ng)}else curve(mx-120,my,mx,my+40*(1+sin(s.t*12)*nh),mx+130,my-14,'#3a0416',16);oval(X+120,Y+10,70+30*nh,46+20*nh,'#ff7a6a99');
  const P=[[900,470,44,'#c9a58a',t1],[1180,700,92,'#ffc27a',t2],[1530,450,104,'e',t3]];
  P.forEach(([x,y,r,c,t],i)=>{const u=s.t-t,k=seg(u,-.35,.26,inCubic),dr=(P.slice(0,i).filter(p=>s.t>p[4]).length)*-110*0;if(u>.27){if(u<1.2){burst(mx+60,my,u-.27,{r:360,n:26,seed:i+2});smoke(mx+130,my-40,{n:5,h:260,w:30,c:'#5a3a7a'})}return}
    const hut=seg(s.t,t-1.4,t-.35),px=lerp(x-hut*130+10*sin(s.t*2+i),mx,k),py=lerp(y+14*sin(s.t*1.7+i*2),my,k),q=r*(1-.55*k);if(k>0||hut>.2)for(let j=0;j<8;j++){g.save();fade((.7-j*.08)*max(k,hut*.5));dot(px+j*(26+60*k)*.8,py-(my-py)*.0+j*4,q*(.8-j*.08),j%2?'#ff8a3a':'#ffd24a');g.restore()}
    if(c==='e')earth(px,py,q,{burn:seg(s.t,s.at('Theo một mô hình'),t)});else sphere(px,py,q,c,{ang:2.8});mat(px,py-6,q,{k:.19,look:[-.9,.1],mood:1,smile:-.5,open:.25+.7*hut,ma:0,c:'#2a0a2a'});if(hut>0&&k<=0)for(let j=0;j<3;j++)path_giot(px+q*.7+j*22,py-q*.8-j*12,9)});
  for(const [x,y,r] of[[1300,160,26],[1720,860,40],[1150,980,30],[1800,220,22]])rock(x-s.t*16,y,r,{seed:r,rot:s.t*.4,c:'#7a4aa8'});done();
  tag(1530,640,'MỘT MÔ HÌNH',{p:s.on('Theo một mô hình',.4)*(1-seg(s.t,t3-.3,t3)),size:46,b:'#2a0a5e',c:'#ffd9ea'});if(an[2]>.3){dim(.22*seg(an[2],.3,1))}vignette(.35)
},
'to-ma-nhe'(s){
  const mo=s.on('gấp hơn hai trăm năm mươi lần',1.1,.2,outBack),nh=s.on('còn nhẹ đi',.9,.05,outBack),cut=s.on('Nó to lên',.55,.25,inOut);
  doi(cut,()=>{
    bg('#0a7a7a','#2fc0a0','#c8f0a0');for(let i=0;i<12;i++)box(i*180-40,0,90,H,'#ffffff10');mayCuon(1700,190,1.6,'#3fd0b0',{seed:3});mayCuon(200,130,1.3,'#1f9a90',{seed:5});box(-50,900,2020,300,'#0a5a6a');box(-50,900,2020,18,'#7ae8c8');camera(960,540,1+.03*s.p);
    // cân đòn khổng lồ
    const kn=s.t-s.at('mà không nặng'),an=(.03+(kn>0?.13*exp(-1.3*kn):0))*sin(kn>0?kn*6:s.t*2.4)*(1-nh)-.19*nh,cx=900,cy=330;path('M700 910L860 830H940L1100 910Z','#8a4a1a');box(cx-24,cy,48,520,'#e8a02a',10);box(cx+4,cy,20,520,'#b8701a',8);dot(cx,cy,40,'#ffcf4a');const L=540,lx=cx-cos(an)*L,ly=cy+sin(-an)*-L*-1,rx=cx+cos(an)*L,ry=cy+sin(an)*L;const ly2=cy-sin(an)*L;line(lx,ly2,rx,ry,'#7a3a10',36);line(lx,ly2-6,rx,ry-6,'#ffcf4a',18);
    for(const [x,y] of[[lx,ly2],[rx,ry]]){for(const d of[-1,1])line(x,y,x+d*170,y+270,'#5a3a1a',7);path(`M${x-190} ${y+266}H${x+190}Q${x+150} ${y+340} ${x} ${y+344}Q${x-150} ${y+340} ${x-190} ${y+266}Z`,'#ffcf4a');path(`M${x+60} ${y+266}H${x+190}Q${x+150} ${y+340} ${x} ${y+344}Q${x+60} ${y+320} ${x+60} ${y+266}Z`,'#e8a02a')}
    const r1=58;bi(lx,ly2+266-r1,r1,{gl:.8,face:(x,y,r)=>mat(x,y,r,{k:.2,look:[.9,nh>.5?-.4:-.2],mood:nh>.5?.8:0,open:.3*mo,ma:0})});
    const R=lerp(58,330,mo);sao(rx,ry+266-R,R,s_mixPal(SAO.cam,SAO.do,mo),{seed:2,spin:.01,halo:1.3,ga:.45,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[-.7,.4],smile:.9,open:.3*nh,mood:nh>.5?.5:0})});
    folk(2,655,985,2.0,{look:[.9,-.6],open:.4*nh+.15,mood:nh>.5?1:0,rh:nh>.3?[60,-150]:[70,-60],lh:[-60,-20]});done();
    tag(560,170,'RỘNG GẤP 256',{p:s.on('hai trăm năm mươi lần',.4)*(1-s.on('mà không nặng',.25)),size:58,b:'#0a4a6a'});tag(480,170,'NẶNG NHƯ CŨ',{p:s.on('mà không nặng',.4,-.2)*(1-s.on('còn nhẹ đi',.25)),size:58,b:'#8a4a1a'});tag(500,170,'NHẸ ĐI 1/3',{p:s.on('một phần ba',.35,.2)*(1-s.on('Nó to lên',.25,.5)),size:66,b:'#c9213f'})
  },()=>{
    // giọt si-rô đỏ thả xuống bể bơi
    const u=s.t-s.at('Nó to lên'),ro=clamp(u/.7),lan=seg(u,.75,2.6,outCubic);bg('#2fb8f0','#a8ecff');sun(1660,140,80);clouds(5,{y0:70,y1:260});city(560,{c:'#7fc8e8',win:'#d8f6ff',h:260,seed:4,lit:.5});for(let i=0;i<6;i++)tree(80+i*360,640,1.05,{seed:i,c:i%2?'#3fc06a':'#2aa860'});box(-50,620,2020,60,'#fff0d0');camera(960,540,1+.03*s.p);
    poly([[60,680],[1860,680],[2100,1120],[-180,1120]],'#e8f8ff');poly([[110,706],[1810,706],[2010,1120],[-90,1120]],'#1fa8e0');clip(()=>poly2([[110,706],[1810,706],[2010,1120],[-90,1120]]),()=>{box(-100,700,2200,430,'#39c4f0');for(let i=0;i<9;i++)line(110+i*212,706,-90+i*262,1120,'#8fe8ff88',6);
      if(lan>0)for(let i=4;i>0;i--){g.save();fade((.55-.42*lan)*(i/4+.2));oval(960,880,lerp(60,1150,lan)*(i/4),lerp(20,330,lan)*(i/4),i%2?'#ff6aa0':'#ffb0d0');g.restore()}for(let i=0;i<16;i++)curve(rand(i)*1900,730+rand(i+5)*330,rand(i)*1900+50,718+rand(i+5)*330+6*sin(s.t*3+i),rand(i)*1900+110,730+rand(i+5)*330,'#ffffffaa',6)});
    // chai si-rô nghiêng + giọt
    curve(1420,-60,1200,40,1010,120,'#7a6cf0',92);curve(1080,86,1030,104,984,130,'#ffd0a1',62);
    at(960,190,2.35+.05*sin(s.t*3));box(-52,-120,104,220,'#e8283f',26);box(14,-120,38,220,'#b01838',22);box(-24,-190,48,84,'#e8283f',8);box(-30,-206,60,34,'#ffcf4a',8);box(-52,-40,104,90,'#fff4dc');dot(0,6,28,'#ff5a4a');done();for(let i=0;i<3;i++)box(932+i*30,128+i*24,66,28,'#ffd0a1',14);if(ro<1)at(1090,lerp(330,880,ro*ro)),path('M0-52Q34 6 0 34Q-34 6 0-52','#f21f3f'),done();if(ro>=1){shock(1050,880,u-.7,{r:300,c:'#ffffff',w:22});burst(1050,870,u-.7,{r:240,n:16,c:['#ff5a6a','#8fe8ff'],grav:140})}
    folk(1,430,1010,1.9,{look:[.9,.1],smile:lan>.6?-.5:.7,mood:lan>.6?.6:0,open:lan>.6?0:.4,rh:[70,-90],lh:[-50,-20],hold(){at(0,0,.3);box(-22,-74,44,74,'#eafaff',8);box(-17,-50,34,46,lan>.5?'#ffd8dc':'#ff5a6a',6);line(8,-60,26,-110,'#ffcf4a',6);done()}});done();tag(1420,960,'VẪN BẤY NHIÊU',{p:s.on('loãng ra',.4),size:58,b:'#0d3a8a'})
  },{x:1230,y:430})
}
});

// ==== src/50-lap-ho.js
// NẤC 5: Betelgeuse
KZ.enter({'lap-ho':{type:'wipe',dir:'up',len:.6},'bon-tang':{type:'iris',x:960,y:540,len:.55},'noi-canh':{type:'cut'},'o-hoi':{type:'push',dir:'left',len:.55}});
// chòm Lạp Hộ: tọa độ quanh (0,0)
const LAP={be:[-270,-290],bl:[210,-250],m:[-20,-430],b1:[-70,10],b2:[0,-14],b3:[70,-38],sa:[-190,330],ri:[270,300]};
function lapHo(p,ten,t){const S=LAP,E=[['m','be'],['m','bl'],['be','b1'],['bl','b3'],['b1','b2'],['b2','b3'],['b1','sa'],['b3','ri'],['be','bl'],['sa','ri']];E.forEach(([a,b],i)=>{const k=clamp(p*E.length-i);if(k>0)line(...S[a],lerp(S[a][0],S[b][0],k),lerp(S[a][1],S[b][1],k),'#8fd8ff99',5)});
  if(ten>0){g.save();fade(ten*.42);path('M-20-520C40-520 60-440 30-396L250-300C330-330 420-420 470-520L510-500C480-380 400-240 290-190L120-60L150 90L330 400L250 440L30 160L-140 420L-230 390L-120 60L-110-80L-300-230C-370-330-440-450-420-600L-370-610C-370-480-310-390-240-340L-60-396C-90-440-80-520-20-520Z','#5a8af0');path('M-420-600L-470-820L-380-840L-350-620Z','#8fb8ff');path('M470-560Q640-420 520-240','#8fb8ff',16);line(480,-560,524,-244,'#cfe4ff',4);g.restore()}
  for(const k in S){const q=k==='be',r=q?15:k==='ri'?14:10;glow(...S[k],r*5,q?'#ff7a2a':'#a8d8ff',.8);spark(...S[k],r*(1.6+.3*sin(t*4+S[k][0])),q?'#ffb35c':'#eaf6ff')}}
KZ.film({
'lap-ho'(s){
  const nhin=s.on('Tìm chòm',1,.2,inOut),noi=seg(s.t,s.at('chòm Lạp Hộ')-.1,s.at('đốm cam')-.1),dich=s.on('đốm cam',.6,.1),zo=s.on('Đó là',1.2,.35,x=>x*x);
  const cx=lerp(960,690,zo),cy=lerp(lerp(700,470,nhin),250,zo),k=lerp(lerp(1.35,1,nhin),2.4,zo);
  bg('#07123a','#123a6a','#1f7a7a','#7ac88a');camera(960,lerp(560,430,nhin),1);stars({n:230,seed:77,a:1});done();camera(cx,cy,k);
  // dải ngân hà
  for(let i=0;i<9;i++)glow(1300+i*70,900-i*150,240,i%2?'#4a6ad8':'#8a5ad8',.28);
  // mười mấy hòn bi gom lại thành một ngôi sao rồi bay lên chỗ của nó
  const N=16,g0=s.at('ngôi sao nặng'),g1=s.at('mười mấy'),gom=seg(s.t,s.at('mười mấy')+.35,s.at('Tìm chòm')-.25,inOut),len=seg(s.t,s.at('Tìm chòm')-.3,s.at('Tìm chòm')+.6,inOut);
  if(len<1){for(let i=0;i<N;i++){const k=seg(s.t,lerp(.35,g1+.1,i/N),lerp(.35,g1+.1,i/N)+.3,outBack);if(k<=0||gom>=1)continue;const a=PI*1.04+i/(N-1)*PI*.92,x=960+cos(a)*560,y=700+sin(a)*270,q=gom,b=a+q*5;bi(lerp(x,960+cos(b)*120,q),lerp(y,500+sin(b)*90,q)+8*sin(s.t*3+i),lerp(40,24,q)*k,{rot:s.t+i,gl:.7})}
    if(gom>.45){const q=seg(gom,.45,1,outBack);sao(lerp(960,690,len),lerp(500,250,len)-160*sin(len*PI),lerp(150,18,len)*q,'cam',{seed:7,halo:1.8,face:len<.4?(x,y,r)=>mat(x,y,r,{k:.16,smile:1,look:[-.4,-.4]}):null});burst(960,500,(gom-.75)*1.2,{r:360,n:26})}}
  at(960,540,0);lapHo(noi,s.on('Lạp Hộ',.9),s.t);done();
  if(dich>0){const R=52+8*sin(s.t*6);g.setLineDash([16,12]);ring(690,250,R*dich,'#ffcf7a',6);g.setLineDash([])}
  // làng, lũy tre, ruộng
  for(let i=0;i<13;i++){const x=i*165-60;for(let j=0;j<5;j++)curve(x+j*16,900,x+j*18+10,800-60*rand(i+j),x+(j-2)*52+8*sin(s.t+i),740-90*rand(i*3+j),'#0c3f4a',12);for(let j=0;j<4;j++)oval(x+(j-1.5)*46,745-40*rand(i+j),50,17,'#115a58',(j-1.5)*.4)}
  box(1420,770,190,130,'#0f3048');path('M1390 780L1515 690L1640 780Z','#0a2438');box(1480,810,50,60,'#ffd25a');glow(1505,840,130,'#ffd25a',.5);box(-400,890,2800,500,vgrad(890,1150,'#1a6a5a','#0c3a40'));for(let r=0;r<4;r++)grass(940+r*60,['#1f8a62','#187a5a','#13664f','#0f5244'][r],{n:80,h:60+r*16,seed:r+3});
  // trâu và hai đứa nhỏ nằm trên lưng
  trau(980,1040,1.25);at(880,802,-1.45);folk(1,0,110,1.0,{look:[.2,-.9],smile:.9,rh:[60+20*nhin,-140],lh:[-50,-30]});done();
  at(1100,800,-1.32);folk(0,0,96,.95,{look:[.2,-.9],smile:.9,open:.5*nhin,rh:[lerp(30,74,nhin),lerp(-60,-140,nhin)],lh:[-52,-30]});done();
  for(let i=0;i<14;i++){const a=.5+.5*sin(s.t*2.4+i*2.1);glow(150+i*130+40*sin(s.t*.6+i),880+60*sin(i*3+s.t*.5),26,'#e8ff7a',a);dot(150+i*130+40*sin(s.t*.6+i),880+60*sin(i*3+s.t*.5),5*a,'#f6ffc0')}
  grass(1110,'#0a3a3a',{n:46,h:120,seed:9,w:20});done();
  tag(1130,300,'BETELGEUSE',{p:s.on('Bê-ten-giu',.4,.2),size:72,b:'#c23a1a'});vignette(.4)
},
'bon-tang'(s){
  const h=148,y=930,R=3.83*h/2,moc=seg(s.t,-.2,.5,outBack),cut=s.on('Thả nó vào',.55,.15,inOut),u=s.t-s.at('Thả nó vào');
  doi(cut,()=>{troiPho('toi',{y:930});moon(230,170,66);camera(lerp(1010,960,s.p),lerp(560,530,s.p),1.03);
    pho('bt1','toi',-60,y,h,[[3,250],[4,230]],2);pho('bt2','toi',1240,y,h,[[4,260],[5,240],[3,260]],5);via(y,'toi');
    softShadow(820,y+10,R*.95,34,.5);const nh=8*abs(sin(s.t*2.4));sao(820,y-R*moc-nh*0,R*max(.2,moc),'cam',{seed:7,spin:.015,halo:1.35,ga:.55,n:54,cells:40,face:(x,q,r)=>mat(x,q,r,{k:.13,look:[.9*sin(s.t*.9),-.1],smile:.9,open:.25})});
    thuocTang(1186,y,h,4,s.on('bốn tầng',.6,.35),{so:cut>0?[]:[1,2,3,4],size:46});
    // người trên sân thượng ngang mắt ngôi sao
    folk(2,1370,y-4*h-10,.9,{dir:-1,look:[.9,0],open:.6,mood:.6,rh:[70,-130],lh:[-50,-20]});folk(3,1810,1050,1.6,{dir:-1,look:[.8,-.6],open:.5,rh:[66,-140]});xeSo(1340,1040,.95,{c:'#ff7a4a',den:1});meo(1590,1045,.85,{dir:-1,look:[-.8,-.8]});
    leafy(-10,1120,1.2,.4);done()},()=>{
    // hệ Mặt Trời nhìn nghiêng: ngôi sao rơi vào giữa, nuốt tới quỹ đạo Sao Hỏa
    bg('#0a0a3e','#1a2a7a','#2a6aa0');stars({n:170,seed:21});nebula(['#2a5ad8','#d84a6a'],{a:.3,seed:6});camera(960,540,1.08-.08*clamp(u/2));
    const no=seg(u,.35,1.7,outBack),RR=lerp(0,408,no),E=.5,O=[[105,16,'#c9a58a'],[182,26,'#ffc98a'],[255,30,'e'],[345,24,'#ff6a4a'],[640,0,''],[850,92,'#e8b07a']];
    const ve=(sau)=>O.forEach(([d,r,c],i)=>{const a=s.t*(.9-.12*i)+i*1.7,x=960+cos(a)*d*1.0,yy=560+sin(a)*d*E;if((sin(a)<0)!==sau||!r)return;const an=RR>d;if(an)return;if(c==='e')earth(x,yy,r,{});else sphere(x,yy,r,c);if(d<RR+140&&d<500)mat(x,yy-3,r,{k:.26,look:[(960-x)/300,(560-yy)/200],mood:1,smile:-.6,open:.8,ma:0});if(i===5)for(let j=0;j<4;j++)box(x-r*.9,yy-40+j*24,r*1.8,8,'#c9824a88',4)});
    for(const [d] of O){if(d===640)continue;g.save();fade(d<RR?.0:.55);g.beginPath();g.ellipse(960,560,d,d*E,0,0,TAU);pen('#bfe4ff',4);g.restore()}
    for(let i=0;i<90;i++){const a=i*.0698+s.t*.08,d=600+90*rand(i),x=960+cos(a)*d,yy=560+sin(a)*d*E;if(sin(a)<0)dot(x,yy,3+6*rand(i+4),'#8a86b8')}
    ve(true);if(no<=0)sun(960,560,34);else{sao(960,560,RR,'cam',{seed:7,spin:.02,halo:1.5,cells:42,n:54,face:(x,q,r)=>mat(x,q,r,{k:.13,look:[sin(s.t*1.6),.3],smile:1,open:.55})});if(RR>255)[.2,1.5,2.9,4.2].forEach((a,i)=>burst(960+cos(a)*O[i][0],560+sin(a)*O[i][0]*E,u-.5-i*.26,{r:190,n:16,seed:i}))}ve(false);
    for(let i=0;i<90;i++){const a=i*.0698+s.t*.08,d=600+90*rand(i),x=960+cos(a)*d,yy=560+sin(a)*d*E;if(sin(a)>=0)dot(x,yy,3+6*rand(i+4),'#a8a4d0')}
    done();tag(960,980,'QUA CẢ SAO HỎA',{p:s.on('Sao Hỏa',.4),size:62,b:'#c23a1a'})
  })
},
'noi-canh'(s){
  const gan=seg(s.t,0,s.at('Mặt nó'),inOut),soi=s.on('nồi canh',.7,.3),bk=s.on('có bọt khí',.9,.1,outBack),vo=s.t-s.at('triệu cây số')-.35;
  bg('#3a0a3e','#b8203a','#ff6a2a');stars({n:70,a:.6*(1-gan)});
  const cut=soi;
  // lao vào quả cầu tròn trịa: mép tròn tan thành biển lửa
  const bay=seg(s.t,-.3,s.at('quả cầu tròn')+.1,inCubic);if(bay<1){bg('#12083a','#4a1060','#a82a5a');stars({n:160,seed:5});speedLines({n:26,a:.35*bay,sp:2.4,ang:-.6});const R=lerp(260,2300,bay);camera(960,540,1);sao(960,lerp(500,2350,bay),R,'cam',{seed:7,spin:.015,halo:1.4,n:60,cells:44,loops:6});rocket(lerp(330,820,bay),lerp(900,640,bay),lerp(1.3,.5,bay),.75);done();if(bay>.86){dim((bay-.86)/.14*.9,'#ffb04a')}return}flash(s.t-s.at('quả cầu tròn')-.1,.35,.8,'#ffb04a');
  // mặt biển lửa -> mặt nồi
  const yy=lerp(300,250,gan),K=lerp(1.0,1.18,s.p);camera(960,560,K);
  const lop=[['#ff8a3a',0,34],['#f2602a',110,40],['#e8452a',250,48],['#d62f30',430,56],['#b81f38',650,60]];
  for(let i=0;i<9;i++){const q=frac(i/9+s.t*.2);g.save();fade(sin(q*PI)*.5);dot(150+i*210+30*sin(s.t+i),yy+40-q*330,50+70*q,i%2?'#ff9a5a':'#ffc27a');g.restore()}
  lop.forEach(([c,dy,A],j)=>{const f=x=>yy+dy+90*pow((x-960)/1000,2)*(1-gan*.6)+A*.4*sin(x*.007+s.t*(1.1+j*.3)+j*2)+A*.3*sin(x*.015-s.t*1.4+j);g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2120;x+=40)g.lineTo(x,f(x));g.lineTo(2120,1500);g.closePath();fill(c);g.save();fade(.55);g.beginPath();for(let x=-200;x<=2120;x+=40)x>-200?g.lineTo(x,f(x)+9):g.moveTo(x,f(x)+9);pen(lite(c,.35),8);g.restore();
    // bọt trồi rồi vỡ
    for(let i=0;i<5;i++){const per=2.1+.5*rand(i+j*5),q=frac(s.t/per+rand(i*3+j)),x=80+1800*rand(i*7+j*11)+30*sin(i),r=(46+22*j)*(.6+.7*rand(i+j)),y=f(x)+30;if(q<.75){const z=outCubic(q/.75);g.save();g.beginPath();g.rect(-300,-300,2600,y+300);g.clip();dot(x,y+r*.55-r*1.0*z,r*z,lite(c,.12));dot(x-r*.15,y+r*.45-r*1.0*z,r*.78*z,lite(c,.3));oval(x-r*.35*z,y+r*.2-r*z,r*.2*z,r*.12*z,'#fff3c8',-.6);g.restore()}else{const z=(q-.75)/.25;burst(x,y-r*.4,z*.6,{r:r*2.2,n:10,dur:.6,seed:i+j*7,size:15,c:['#ffe9a0','#ffb04a'],grav:120});ring(x,y,r*(1+z*.5),alpha('#ffe0a0',1-z),6)}}
  });
  // rau hành, hoa hồi trôi trên mặt nồi
  if(soi>0)for(let i=0;i<9;i++){const x=(200*i+s.t*46)%2000-40,y=640+280*rand(i+4)+12*sin(s.t*2+i);at(x,y,s.t*.4+i,soi*1.3);if(i%3===0){for(let k=0;k<8;k++){at(0,0,k*PI/4);path('M0 0Q10-20 0-44Q-10-20 0 0','#7a3a1f');done()}dot(0,0,9,'#e89a4a')}else{ring(0,0,22,'#7ad84a',11);ring(0,0,22,'#c8f08a',4)}done()}
  // bọt khổng lồ + Mặt Trời thả cạnh để so (bọt ~1,6 triệu km, Mặt Trời ~1,4 triệu km)
  if(bk>0&&vo<.0){const r=300*bk,x=1130,y=600;dot(x,y,r*1.04,'#ff7a2a');dot(x,y,r,'#ff9a3a');dot(x-r*.1,y-r*.12,r*.8,'#ffb85a');dot(x-r*.18,y-r*.2,r*.5,'#ffd88a');oval(x-r*.45,y-r*.55,r*.2,r*.11,'#fffbe0',-.7);mat(x,y+20,r,{k:.13,look:[-.9,.2],smile:.8,ma:1,c:'#7a1a0a'})}else if(vo>=0){burst(1130,600,vo,{r:620,n:46,size:34});shock(1130,600,vo,{r:900,c:'#fff0b0'})}
  if(bk>0){const r=258,x=520,y=lerp(-300,610,seg(s.t,s.at('có bọt khí')+.1,s.at('có bọt khí')+.7,outBack))+10*sin(s.t*3)-(vo>0?90*sin(clamp(vo*1.6)*PI):0);sao(x,y,r,'vang',{seed:2,halo:1.3,ga:.5,face:(a,b,q)=>mat(a,b,q,{k:.14,look:[.9,0],mood:1,open:vo>0?.8:.35,smile:-.2})});tag(x,y+r+54,'MẶT TRỜI',{p:seg(s.t,s.at('có bọt khí')+.6,s.at('có bọt khí')+1),size:50,b:'#8a1a2a'})}
  done();
  // thành nồi ở tiền cảnh
  if(soi>0){const y=lerp(1300,1020,soi);path(`M-60 ${y}Q960 ${y+110} 1980 ${y}V1300H-60Z`,'#8a94c4');path(`M-60 ${y}Q960 ${y+110} 1980 ${y}V${y+30}Q960 ${y+140}-60 ${y+30}Z`,'#e4e9ff')}vignette(.3,'#4a0618')
},
'o-hoi'(s){
  const mo=s.on('mờ hẳn',1.3,.3),nga=s.on('Hóa ra',.5,.4,inOut),pg=s.on('Hóa ra',.7,.2),o=s.t-s.at('ợ một hơi'),che=s.on('đám bụi',1,.2),ngo=s.on('che mặt',.4),K=(1-nga);
  bg(mix('#0a2a4a','#1a0a4a',nga),mix('#0f5a6a','#5a1a7a',nga),mix('#3fa88a','#d8508a',nga));stars({n:190,seed:33});
  const X=lerp(960,820,nga),Y=lerp(330,500,nga),R=lerp(190,390,nga)*(1+.09*pg*(o<0?1:exp(-3*max(0,o)))),mt=mo*(1-nga*.75);
  camera(960,540,1.02);
  const pal=s_mixPal(SAO.cam,SAO.nau,mt*.85);sao(X,Y,R,pal,{seed:7,spin:.015,halo:1.8-.5*mt,ga:.9-.65*mt,fl:1-.5*mt,cells:40,n:50,face:(x,y,r)=>{const ph=pg*(o<0?1:0);oval(x,y+r*.05,r*.62,r*.42,pal.b);eyes(x,y-r*.06,r*.13,{gap:2.9,look:nga>.5?[ngo>.3?-.2:.8,ngo>.3?.8:-.2]:[.2*sin(s.t*2),.3],mood:mo>.4?.9:0,shut:o>-.1&&o<.45?1:undefined,lid:.3*mt,lidc:pal.b,bc:'#4a0a1a',iris:'#3a0a1a'});if(o>-.05&&o<1.1){oval(x+r*.12,y+r*.33,r*.16,r*.2*(1-.4*o),'#4a0a1a');oval(x+r*.12,y+r*.42,r*.08,r*.06,'#ff6b81')}else mouth(x+r*.06,y+r*.28,r*(ph>.3?.1:.3),{smile:mo>.4?-.4:.8,c:'#4a0a1a'});for(const d of[-1,1])oval(x+d*r*.5,y+r*.2,r*(.12+.12*ph),r*(.08+.12*ph),ngo>.3?'#ff5a7acc':'#ff7a5a88')}});
  // hơi ợ -> bụi che mặt
  if(o>0){const f=clamp(o/1.6);for(let i=0;i<46;i++){const e=clamp(o*1.25-i*.017);if(e<=0)continue;const a=(rand(i)-.35)*1.5,d=outCubic(e/1.6)*(330+260*rand(i+4)),bx=X+R*.12+cos(a)*d*1.25,by=Y+R*.33+sin(a)*d*.5-90*f,tx=X+R*(.05+.95*sqrt((i+.5)/46)*(.5+.5*cos(i*2.4))),ty=Y+R*(.08+.8*sqrt((i+.5)/46)*sin(i*2.4));dot(lerp(bx,tx,che),lerp(by,ty,che),(44+62*rand(i+2))*(.5+.7*f),mix(i%2?'#ffb35a':'#ff8a4a',i%2?'#7a5a9a':'#5a3f80',max(che,f*.6)))}}
  // hàng đài thiên văn
  const dy=nga*560;for(let i=0;i<5;i++){const x=160+i*400,y=1000+dy+18*(i%2);hillsNho(x,y);const aim=-PI/2+atan2(960-x,700)*1.0,rung=mo*(1-nga)*6*sin(s.t*30+i);box(x-105+rung,y-150,210,170,i%2?'#e8ecff':'#d0d8f6',10);box(x+55+rung,y-150,50,170,'#a8b2dc',10);g.beginPath();g.arc(x+rung,y-150,118,PI,TAU);fill('#f4f7ff');g.beginPath();g.moveTo(x+rung+20,y-150);g.arc(x+rung,y-150,118,-1.2,0);g.closePath();fill('#c4cdf0');at(x+rung,y-160,aim);box(20,-26,150,52,'#ff6a5a',10);box(20,6,150,20,'#c23f4a',8);box(150,-32,26,64,'#2a1f6a',8);done();box(x-26+rung,y-60,52,80,'#3a2f7a',6)}
  [0,1,4].forEach((c,i)=>{const x=360+i*600,so=s.on('sắp nổ',.4);folk(c,x,1075+dy,1.45,{dir:i===1?-1:1,look:[(960-x)/700*(i===1?-1:1),-.8],open:.5*mo+.3*so,mood:1,smile:-.2,rh:so>.3?[46,-150]:[70,-120],lh:so>.3?[-46,-150]:[-60,-20]})});
  done();tag(330,170,'CUỐI 2019',{p:seg(s.t,.55,.9)*(1-s.on('Hóa ra',.3,.5)),size:58,b:'#0a3a4a'});tag(1500,960,'BỤI CHE',{p:s.on('che mặt',.4),size:62,b:'#3a1f5a'});vignette(.3)
}
});
function hillsNho(x,y){oval(x,y+90,330,130,'#0d4a52');oval(x-20,y+110,300,120,'#0a3a44')}

// ==== src/60-ung-vien.js
// NẤC CUỐI: các ứng viên
KZ.enter({'san-dau':{type:'wipe',dir:'left',len:.55},'uy-scuti':{type:'iris',x:640,y:560,len:.55},'chin-tang':{type:'push',dir:'up',len:.5},'bay-tang-that':{type:'wipe',dir:'right',len:.55},'chiec-cup':{type:'iris',x:960,y:500,len:.55}});
// thước dây có mặt gian
function thuocDay(x,y,s,o={}){const {dai=600,mui=0,t=T,rot=0}=o;at(x,y,rot,s);const F=u=>[110+u*dai,70+46*sin(u*7-t*5)*u+16*sin(u*15+t*3)*u-u*u*120];const A=[],B=[];for(let i=0;i<=40;i++){const [a,b]=F(i/40);A.push([a,b-21]);B.unshift([a,b+21])}poly([...A,...B],'#fff0b8');for(let i=1;i<40;i++){const [a,b]=F(i/40);line(a,b+20,a,b+(i%5?4:-10),'#7a3a1a',i%5?4:6)}const [ex,ey]=F(1);box(ex-6,ey-32,18,64,'#8a94c4',4);
  box(-130,-130,260,250,'#e8961f',70);box(-130,-130,246,236,'#ffc93a',66);dot(-8,-10,92,'#ffe27a');dot(-8,-10,80,'#ffd24a');box(80,56,54,40,'#5a4a8a',8);eyes(-6,-34,22,{gap:2.9,look:[.9,.1],mood:-.7,lid:.3,lidc:'#ffd24a',bc:'#6a2a0a'});g.beginPath();g.moveTo(4,-4);g.quadraticCurveTo(40+mui*120,-26,70+mui*230,-10);g.quadraticCurveTo(40+mui*120,14,4,16);g.closePath();fill('#ff9a3a');dot(70+mui*230,-6,12,'#ff6a3a');g.beginPath();g.moveTo(-54,34);g.quadraticCurveTo(-10,70,46,26);g.quadraticCurveTo(0,44,-54,34);g.closePath();fill('#6a2a0a');done()}
function khinhKhiCau(x,y,r,o={}){for(const d of[-1,1])line(x+d*r*.42,y+r*.9,x+d*r*.17,y+r*1.42,'#7a4a2a',max(2,r*.02));clip(()=>{g.moveTo(x-r*.24,y+r*1.12);g.bezierCurveTo(x-r*.5,y+r*.85,x-r,y+r*.45,x-r,y);g.arc(x,y,r,PI,TAU);g.bezierCurveTo(x+r,y+r*.45,x+r*.5,y+r*.85,x+r*.24,y+r*1.12);g.closePath()},()=>{const c=['#ff5a4a','#ffd24a','#ff8a3a','#fff4dc','#ff5a4a','#ffd24a','#ff8a3a'];for(let i=6;i>=0;i--){oval(x,y+r*.1,r*(1.02-(6-i)*.0)*(i+.6)/6.4,r*1.25,c[i])}oval(x-r*.45,y-r*.5,r*.18,r*.3,'#ffffff66',.5);g.save();fade(.2);box(x+r*.5,y-r,r,r*2.2,'#6a1a3a');g.restore()});box(x-r*.19,y+r*1.4,r*.38,r*.28,'#a8602a',r*.05);box(x-r*.19,y+r*1.4,r*.38,r*.08,'#d98a4a',r*.03);if(o.face)mat(x,y,r,{k:.14,look:o.look||[0,.4],smile:.9})}
function bongBong(x,y,r,o={}){glow(x,y,r*1.2,'#ffffff',.25);g.save();fade(.45);dot(x,y,r,'#a8f0ff');g.restore();ring(x,y,r*.98,'#ffffff',r*.05);ring(x,y,r*.88,'#ff9ae0aa',r*.07,.3,1.7);ring(x,y,r*.82,'#8fffd8aa',r*.06,2.2,3.6);ring(x,y,r*.86,'#ffe27aaa',r*.06,4.2,5.4);oval(x-r*.42,y-r*.48,r*.2,r*.12,'#ffffff',-.7);dot(x+r*.45,y+r*.5,r*.07,'#ffffff');if(o.face)mat(x,y,r,{k:.14,look:o.look||[0,.2],smile:.9,c:'#1a5a8a'})}
function ghim(x,y,s,c='#ff3a5a'){at(x,y,0,s);path('M0 0C-20-50-76-80-76-140C-76-190-40-222 0-222C40-222 76-190 76-140C76-80 20-50 0 0Z',c);path('M14-221C48-214 76-184 76-140C76-80 20-50 0 0C10-60 50-90 48-140C46-180 34-206 14-221Z',dark(c,.2));dot(0,-142,34,'#ffffff');done()}
function dai(x,y,s,a){at(x,y,0,s);box(-110,-130,220,150,'#e8ecff',10);box(50,-130,60,150,'#aab4dc',10);g.beginPath();g.arc(0,-130,124,PI,TAU);fill('#f6f8ff');g.beginPath();g.arc(0,-130,124,-1.1,0);g.lineTo(0,-130);g.closePath();fill('#c4cdf0');at(0,-140,a);box(10,-30,180,60,'#ff6a5a',10);box(10,8,180,22,'#c23f4a',8);box(176,-36,24,72,'#2a1f6a',8);done();box(-26,-54,52,74,'#3a2f7a',6);done()}
KZ.film({
'san-dau'(s){
  const cut=s.on('còn cây thước',.5,.2,inOut),nd=s.on('nói dối',1.1,.35,outBack),y=950;
  doi(cut,()=>{
    troiPho('hong',{y:930,xh:420});for(const [a,c] of[[.35,'#ff4aa0'],[-.3,'#4affe0'],[.12,'#ffe04a']]){g.save();fade(.22+.08*sin(s.t*4+a*9));at(960+a*1500,960,a+.25*sin(s.t*.9+a*7));poly([[-20,0],[20,0],[170,-1300],[-170,-1300]],c);done();g.restore()}
    pho('sd','hong',-80,y,92,[[5,210],[7,230],[4,190],[6,240],[8,220],[5,200],[7,230],[6,220],[4,200],[7,240]],3);via(y,'hong');
    // đèn dây + vạch xuất phát
    for(let i=0;i<4;i++){curve(i*520-120,120+30*(i%2),i*520+140,300,i*520+400,120+30*((i+1)%2),'#1a0a3a',5);for(let j=1;j<8;j++){const p=quad([i*520-120,120+30*(i%2)],[i*520+140,300],[i*520+400,120+30*((i+1)%2)],j/8),on=(j+floor(s.t*3))%2;if(on)glow(...p,46,'#ffe04a',.8);dot(...p,14,['#ff4aa0','#4affe0','#ffe04a'][j%3])}}
    const S=[[330,270,'do',3,.0],[1610,300,'khong',8,.35],[760,235,'cam',7,.7],[1190,330,'do',12,1.05]];
    S.forEach(([x,R,p,sd,d],i)=>{const u=s.t-.05-d,k=outCubic(clamp((u+.45)/.8)),h=nay(u-.35,[[.4,90],[.28,36]]),dx=(1-k)*(i%2?900:-900),q=6*sin(s.t*5+i*2);softShadow(x+dx,y+44,R*.9,30,.5);sao(x+dx+q,y+40-R-h,R,p,{seed:sd,spin:.02,halo:1.2,ga:.45,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[.9*sin(s.t*1.7+i*2),0],mood:i===3?-1:[.0,-.7,.5,0][i],smile:.6,open:.35+.3*sin(s.t*4+i),ma:1})})});
    for(let i=0;i<14;i++)box(i*150-40,1020,75,60,'#ffffff');for(let i=0;i<14;i++)box(i*150+35,1020,75,60,'#2a1258');tag(960,150,'HẠNG TO NHẤT',{p:s.on('hạng to nhất',.4)*(1-s.on('còn cây thước',.22,.38)),size:72,b:'#ff2f7a'})
  },()=>{
    bg('#2a0a5e','#a0208a','#ff7a5a');rays(960,620,{n:22,a:.16,c:'#ffd24a'});pho('sd2','hong',-140,1010,150,[[3,330],[5,340],[2,330],[4,350],[5,330],[3,340],[4,340]],9);dim(.35,'#2a0a5e');box(-50,960,2020,300,'#1a0a4a');box(-50,960,2020,14,'#ff6ab8');
    camera(lerp(960,900,nd),540,1.02+.1*nd);sao(1640,740,250,'do',{seed:3,halo:1.3,ga:.5,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[-.9,-.1],mood:1,smile:-.2,open:.3})});
    thuocDay(500,700,1.75,{dai:470,mui:nd,rot:-.04+.04*sin(s.t*3)});done();tag(1180,240,'8 TẦNG?',{p:s.on('bắt đầu',.35),size:74,b:'#0d3a8a'});tag(1530,390,'5 TẦNG?',{p:s.on('nói dối',.35),size:74,b:'#c9213f'});motes(20,{c:'#ffe04a'})
  })
},
'uy-scuti'(s){
  const h=82,y=930,lon_=seg(s.t,.15,s.at('ngôi sao lớn nhất')+.3,outBack),u=s.t-s.at('Thế là xẹp'),xep=seg(u,0,.9,inOut),vao=seg(s.t,s.at('Rồi vệ tinh')-.2,s.at('đo lại'),outCubic),chop=['đo lại','gần hơn'].map(p=>s.hit(p)),ch=max(...chop.map(q=>q>0&&q<.35?1-q/.35:0)),ng=s.on('chưa ai dám chắc',.4),n=lerp(lerp(4.6,8.5,lon_),5+.5*sin(s.t*4.2)*(.25+.75*ng),xep)+(u>0&&u<1.2?.35*sin(u*26)*(1-u/1.2):0),R=n*h/2,X=700;
  const kc=seg(s.t,s.at('đo lại')+.1,s.at('gần hơn')+.3,inOut);
  troiPho('sang',{y:930,xh:240});pho('uy1','sang',-90,y,h,[[4,200],[5,210]],2);pho('uy2','sang',1210,y,h,[[5,190],[6,200],[4,180],[5,210]],4);camera(960,540,1.0+.03*s.p);via(y,'sang');
  softShadow(X,y+10,R*.9,34,.45);if(u>0&&u<1.3)for(let i=0;i<9;i++){const q=frac(s.t*2.2+i/9);g.save();fade((1-q)*(1-u/1.3));dot(X+R+q*330,y-R*1.2-60*q+(rand(i)-.5)*90,18+40*q,'#ffe0c0');g.restore()}
  at(X,y,(u>0&&u<1.2?.08*sin(u*22)*(1-u/1.2):0));sao(0,-R,R,'do',{seed:9,spin:.015,halo:1.25,ga:.4,n:54,cells:40,fl:1-.4*xep,face:(a,b,r)=>mat(a,b,r,{k:.13,look:[xep>.5?0:.6*sin(s.t*1.2),xep>.5?-.7:-.1],mood:xep>.5?1:-.4,smile:xep>.5?-.5:1,open:xep>.5?.2:.35,shut:ch>.6?1:undefined})});
  // cúp trên đầu, rơi xuống che mắt
  const cu=seg(u,.5,1.0,inCubic);const roi=seg(s.t,s.at('ngôi sao lớn nhất')-.25,s.at('ngôi sao lớn nhất')+.15,inCubic);if(roi>0)cup(0,lerp(-2*R+26-(1-roi)*600,-2*R-26,cu),lerp(.74,.86,cu),{rot:.06*sin(s.t*3)*(1-cu)+cu*PI,smile:cu>.5?-.4:.8,mood:cu>.5?1:0});done();
  // vệ tinh Gaia + tia đo khoảng cách
  const gx=lerp(2100,1530,vao)-20*sin(s.t),gy=lerp(120,250,vao)+14*sin(s.t*1.6);if(vao>0){if(vao>=.95&&xep<1){g.save();fade(.35+.4*ch);poly([[gx-40,gy-30],[X+60,y-2*R],[X+R*.9,y-R*.6]],'#fff6c0');g.restore()}veTinh(gx,gy,.95,-.25+.05*sin(s.t*1.3),{chop:ch})}
  thuocTang(1160,y,h,8.5,s.on('tám tầng',.8,.3));if(s.on('tám tầng',.8,.3)>.9)text(1240,y-8*h,'8',58,{c:'#fff6c9',w:900,outline:9});if(xep>0){const yy=y-n*h;g.setLineDash([22,16]);line(X-60,yy,1140,yy,'#ffffff',6);g.setLineDash([]);poly([[1130,yy],[1096,yy-20],[1096,yy+20]],'#ff3a5a')}
  folk(4,1450,1052,1.55,{dir:-1,look:[.8,-.5],mood:xep>.4?1:.2,open:.3+.4*xep*(1-ng),smile:ng>.5?-.2:.6,rh:ng>.5?[52,-150]:[70,-90],lh:[-56,-20]});meo(1620,1055,.95,{dir:-1,look:[-.8,-.6],xu:xep>.1&&u<1.4?1:0});done();
  burst(X,220,s.hit('ngôi sao lớn nhất')-.15,{r:460,n:34,c:['#ffe04a','#ff5a8a','#4ad8d0'],grav:200,dur:1.3});tag(300,170,'UY SCUTI',{p:seg(s.t,.4,.8)*(1-s.on('hơn tám tầng',.3)),size:66,b:'#8a1a3a',c:'#ffe08a'});flash(chop[0],.2,.2);flash(chop[1],.2,.2);
  tag(1500,520,'GẦN HƠN NHIỀU',{p:s.on('gần hơn nhiều',.4)*(1-xep),size:52,b:'#0d3a8a'});tag(1500,520,'KHOẢNG 5 TẦNG?',{p:s.on('khoảng năm tầng',.4),size:54,b:'#c9213f'})
},
'xa-gan'(s){
  const c1=s.on('Bong bóng ở gần',.5,.35,inOut),c2=s.on('Đoán sai khoảng cách',.5,.3,inOut);
  const bien=(yh)=>{bg('#19a0e8','#7fdcf5','#fff3c8');sun(1640,130,70);clouds(5,{y0:80,y1:300});box(-100,yh,2200,900,vgrad(yh,yh+300,'#0f8ac0','#2fd0c8'));for(let i=0;i<18;i++){const yy=yh+14+i*i*.9,x=(rand(i)*2200+s.t*(20+i*3))%2200-140;box(x,yy,70+130*rand(i+3),5,'#dffaff',3)}};
  doi(c2,()=>doi(c1,()=>{
    // nhìn từ mắt mình: ngôi sao trên trời chỉ có bề rộng
    bg('#0f0a3e','#2a2a8a','#5a6ad0','#ffb08a');stars({n:180,seed:41});peaks(960,'#2a1f6a',{n:6,h:200,seed:8,snow:null});box(-100,950,2200,300,'#1a1450');const r=lerp(120,170,s.on('rộng bao nhiêu',.8));camera(960,560,1+.05*s.p);const x=960,y=390;sao(x,y,170,'do',{seed:9,halo:1.8,face:(a,b,q)=>mat(a,b,q,{k:.15,look:[.8*sin(s.t*2),.3],mood:.6,smile:.1})});
    for(let i=0;i<5;i++)tree(90+i*70,1030,1.1-.1*i,{c:'#1f3f7a',tr:'#140f3e',kind:'pine',seed:i});poly([[1500,1010],[1640,800],[1790,1010]],'#ff8a4a');poly([[1640,800],[1790,1010],[1700,1010]],'#c9502a');poly([[1600,1010],[1640,880],[1680,1010]],'#ffe08a');glow(1640,960,240,'#ffb04a',.6);
    // hai ngón tay đo bề rộng
    const k=s.on('rộng bao nhiêu',.5,.3,outBack),d=lerp(290,190,k);for(const q of[-1,1])ngonTay(x+q*d,y+30,q,.92);if(k>0){ruler(x-170,y+230,340,'?',{p:k*(1-s.on('Bong bóng ở gần',.22,.52)),up:false,size:80})}done()
  },()=>{
    bien(600);camera(960,540,1+.04*s.p);path('M-100 1200V900Q500 800 1000 900T2100 880V1200Z','#ffe0a0');path('M-100 1200V980Q600 900 1200 980T2100 960V1200Z','#f5c878');const y=360,k2=s.on('ở xa nhìn',.6,.2,outBack),k=s.on('y như nhau',.5);
    bongBong(520,y+12*sin(s.t*2),205,{face:1,look:[.9,0]});if(k2>0)khinhKhiCau(1330,y-30+10*sin(s.t*1.3),205*k2,{face:1,look:[-.9,0]});
    if(k>0){g.setLineDash([24,16]);for(const yy of[y-215,y+222])line(960-900*k,yy,960+900*k,yy,'#ffffff',7);g.setLineDash([])}
    folk(1,300,1060,1.7,{look:[.7,-.9],open:.5,smile:1,rh:[60,-120],lh:[-56,-20],hold(){line(0,0,30,-56,'#ff5a8a',8);ring(40,-84,28,'#ff5a8a',8)}});leafy(1900,1130,1.4,-.5,{a:'#0f7a5a',b:'#3fc070'});ghe(1500,1050,1.2,'#ff5a4a');done();tag(520,690,'Ở GẦN',{p:s.on('Bong bóng ở gần',.4,-.2)*(1-s.on('Đoán sai khoảng cách',.25,.55)),size:54,b:'#0d4a8a'});tag(1330,740,'Ở XA',{p:s.on('ở xa nhìn',.4)*(1-s.on('Đoán sai khoảng cách',.25,.55)),size:54,b:'#c9641a'})
  }),()=>{
    // nhìn ngang: cùng một góc nhìn, kéo xa ra là phải to ra
    const w=s.t-s.at('Đoán sai khoảng cách'),z=.5+.5*sin(w*2.6-1.4),x=lerp(760,1560,z),r=lerp(86,262,z);bien(820);camera(960,540,1);path('M-100 1200V880Q400 820 700 960T2100 1010V1200Z','#ffe0a0');const ex=330,ey=520;
    const t=235/1230;poly([[ex,ey],[1900,ey-(1900-ex)*t],[1900,ey+(1900-ex)*t]],'#fff3a066');line(ex,ey,1900,ey-(1900-ex)*t,'#ffffff',6);line(ex,ey,1900,ey+(1900-ex)*t,'#ffffff',6);
    for(const q of[760,1160,1560]){const rr=(q-ex)*t;g.save();fade(.5);g.setLineDash([14,12]);ring(q,ey,rr*.98,'#ffffff',4);g.restore();g.setLineDash([])}sao(x,ey,(x-ex)*t*.98,'do',{seed:9,halo:1.3,ga:.5,face:(a,b,q)=>mat(a,b,q,{k:.15,look:[-.9,.1],mood:1,smile:-.2,open:.5})});
    folk(3,240,1010,2.6,{look:[.9,-.1],mood:.8,open:.2,rh:[74,-40],lh:[-60,-20]});arrow(ex+260,980,x,980,'#ff3a5a',18,1);tag(1500,120,'XA HƠN = TO HƠN',{p:s.on('là sai luôn cỡ',.4,.4),size:58,b:'#c9213f'});done()
  })
},
'chin-tang'(s){
  const h=80,y=945,X=790,ha=s.on('Nghiên cứu mới',.9,.0,inOut),ss=s.on('sai số',.5),ng=s.on('Chính họ',.6,.1,inOut),n=lerp(lerp(5,10.75,seg(s.t,.1,s.at('hơn mười')+.2,outBack)),9.2,ha)+ss*(1-ng*.7)*(sin(s.t*4.6)*1.65-.05),R=n*h/2;
  troiPho('toi',{y:930,xh:300});moon(1700,150,70);const nh=ng>0?nay(s.t-s.at('Chính họ')-.1,[[.42,90],[.42,90],[.42,90],[.42,90]]):0,dx=ng*(s.on('chỗ ta tưởng',.9,.4,inOut)*-190);camera(960,540,1.0+.03*s.p);
  pho('ct1','toi',-120,y,h,[[5,190],[6,200]],7);pho('ct2','toi',1330,y,h,[[4,170],[6,190],[5,180],[7,200]],3);via(y,'toi');
  // vùng sai số: bóng của cỡ lớn nhất và nhỏ nhất
  if(ss>0){g.save();fade(ss*.35);for(const q of[7.4,10.75]){g.setLineDash([26,18]);ring(X+dx,y-q*h/2,q*h/2,'#ffd9a0',7);g.setLineDash([])}g.restore()}
  softShadow(X+dx,y+8,R*.9,34,.5);sao(X+dx,y-R,R,'khong',{seed:12,spin:.012,halo:1.25,ga:.5,n:54,cells:40,face:(a,b,r)=>mat(a,b,r,{k:.12,look:[ng>.4?-.8:.7,ng>.4?-.8:.2*sin(s.t*3)],mood:.9,smile:ng>.4?-.3:.1,open:.25*ss})});
  thuocTang(1264,y,h,10.75,s.on('mười tầng',.9,.4));
  // thang máy chạy dọc thước đi tìm nóc
  const ty=y-n*h;box(1286,y-11*h,8,11*h,'#6a78c8');const cy=clamp(ty,120,y-120)+0;box(1296,cy-10,120,130,'#ffcf4a',14);box(1308,cy+4,96,92,'#2a1f6a',8);clip(()=>g.rect(1308,cy+4,96,92),()=>folk(2,1350,cy+178,.62,{dir:-1,look:[.9,ha>.5?.3:-.4],mood:1,open:.4}));glow(1356,cy+50,110,'#ffd25a',.35);line(1180,ty,1296,ty,'#ff5a7a',8);dot(1180,ty,13,'#ff5a7a');
  // ghim vị trí nhảy lung tung
  if(ng>0){const q=s.t-s.at('Chính họ'),k=floor(q/.42)%4,px=[X,X-330,X+330,X-60][k]+dx*.5;ghim(px,y-n*h*.5*0-Math.max(0,nh)-(720+40*0)+0,.0001);ghim(px,y+80-nh*1.6,1.25*ng);if(nh<8)puff(px,y+76,.1,{r:90,n:6,c:'#ffd9ea'})}
  folk(4,340,1060,1.55,{look:[.9,-.6],mood:1,open:.35,smile:-.1,rh:ng>.5?[44,-168]:[76,-110],lh:[-56,-20]});done();
  tag(330,150,'HƠN 10 TẦNG',{p:s.on('mười tầng',.4)*(1-ha*2),size:62,b:'#c9213f'});tag(330,150,'9 TẦNG?',{p:s.on('khoảng chín tầng',.4)*(1-ss),size:66,b:'#8a1f6a'});tag(330,150,'SAI SỐ 3 TẦNG',{p:s.on('ba tầng nhà',.4)*(1-ng),size:60,b:'#c9213f'});tag(330,150,'NÓ Ở ĐÂU?',{p:s.on('chỗ ta tưởng',.4),size:62,b:'#0d3a8a'});vignette(.3)
},
'lot-xac'(s){
  const lx=s.on('lột xác',1.1,.2,inOut),a=s.on('loại sao khác',.9,.6,inOut),b=s.on('Nhóm kia',.9,-.2,inOut),v=a*(1-b),mv=.5+.5*sin(s.t*3);
  bg('#04383a','#0f7a6a','#5ad0a0');stars({n:120,a:.6,seed:9});for(let i=0;i<8;i++){const x=i*270-60;path(`M${x} -20C${x+80} 300 ${x-60} 620 ${x+30} 960H${x+180}C${x+90} 620 ${x+230} 300 ${x+150} -20Z`,i%2?'#0a5a56':'#0d6a60')}camera(960,540,1.0+.04*s.p);
  oval(960,985,900,130,'#063a40');oval(960,970,900,120,'#13897a');oval(960,966,700,86,'#25b093');
  // kén bụi hình trứng hé mở
  const pal=v<.5?s_mixPal(SAO.do,SAO.cam,v*2):s_mixPal(SAO.cam,SAO.vang,v*2-1),Y=560;glow(960,Y,620,pal.g,.5);
  for(let k=0;k<2;k++){const f=()=>{if(k===0)return;for(let i=0;i<0;i++){const an=i/26*TAU,mo=1+.34*lx*abs(cos(an))+.03*sin(s.t*2+i),x=960+cos(an)*330*mo+(cos(an)>0?1:-1)*lx*60,yy=Y+sin(an)*430*(1+.02*sin(s.t*1.4+i*2));const sau=i%2===k;if(!sau)continue;dot(x,yy,84+22*rand(i),['#8a5a6a','#a87a72','#6f4a6a','#c09a80'][i%4])}};if(k===0)f();else{sao(960,Y,268*(1+.02*sin(s.t*6)),pal,{seed:14,spin:.05+.1*sin(lx*PI),halo:1.2,ga:.5,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[lerp(0,-.8,a)*(1-b)+.8*b,0],smile:.7,mood:.4,open:.35*max(sin(a*PI),sin(b*PI))})});f()}}
  const rg=lx<=0?.02*sin(s.t*34)*seg(frac(s.t*.9),.5,.9):0;for(const d of[-1,1]){at(960+d*300*lx,Y+60*lx,d*.34*lx+rg,d,1);path('M0-440C250-430 350-120 340 60C330 300 190 430 0 436L40 330L-34 240L36 140L-40 40L30-60L-36-160L34-260L-26-350Z','#5a3a5a');path('M14-424C240-410 326-120 318 60C306 280 180 404 20 412L58 330L-14 240L56 140L-20 40L50-60L-16-160L54-260L-6-350Z','#a87a72');path('M210-250C300-120 330 120 262 268C210 360 130 400 60 408C190 300 250 0 210-250Z','#7f5564');for(let i=0;i<13;i++)oval(80+190*rand(i+4),-300+620*rand(i+15),20+26*rand(i),12+14*rand(i+2),i%2?'#c09a80':'#8a5a6a',.4);path('M70-370C150-340 210-280 240-200','#d8b8a0',14);done()}if(lx>0&&lx<1)burst(960,Y,lx*.9,{r:620,n:40,c:['#c09a80','#8a5a6a','#ffd9a0'],size:26})
  // áo khoác: vạt sáng quét qua khi đổi màu
  for(const q of[a,b])if(q>0&&q<1){g.save();g.beginPath();g.arc(960,Y,250,0,TAU);g.clip();at(lerp(640,1280,q),Y,.3);box(-46,-420,92,840,'#ffffffcc');done();g.restore();burst(960,Y,q*.8,{r:420,n:22,c:['#fff','#ffe27a','#8fffd8']})}
  // hai nhóm nhà thiên văn
  const k1=s.on('Nhóm này',.5,.2,outBack),k2=s.on('Nhóm kia',.5,.2,outBack);
  const bang=(c)=>()=>{g.rotate(.26);line(0,30,0,-60,'#5a3a1a',10);box(-66,-170,132,120,'#ffffff',14);sao(0,-110,40,c,{seed:3,halo:0,loops:0,fl:.6})};
  folk(0,lerp(-460,250,k1),1040,2.1,{look:[.9,-.1],mood:a>.3&&b<.5?-.6:.5,open:.3+.4*abs(sin(s.t*8))*(b<.3?1:0),rh:[108,-66-8*sin(s.t*8)],lh:[-56,-20],hold:bang('vang')});folk(4,60-(1-k1)*400,1075,1.7,{look:[.9,-.2],open:.2,lh:[-50,-20]});
  folk(3,lerp(2380,1670,k2),1040,2.1,{dir:-1,look:[.9,-.1],mood:-.6,open:.3+.4*abs(sin(s.t*8)),rh:[108,-66-8*sin(s.t*8+1)],lh:[-56,-20],hold:bang('do')});folk(2,1860+(1-k2)*400,1075,1.7,{dir:-1,look:[.9,-.2],open:.2});
  done();tag(960,120,'WOH G64',{p:seg(s.t,.5,.9),size:62,b:'#063a40',c:'#d8ffe8'});vignette(.3,'#02262a')
},
'bay-tang-that'(s){
  const cut=s.on('Bảy tầng',.55,.35,inOut),gh=s.on('ghép lại',1.3,.2,inOut),nhin=s.on('nhiều kính',.7,.3),moc_=s.on('vượt cả quỹ đạo',.6,.2);
  const c0=s.on('Nó được đo',.5,.3,inOut);
  doi(cut,()=>doi(c0,()=>{
    const li=seg(s.t,.1,s.at('V Y Ca-nít')+.1,inOut);camera(960,lerp(690,150,li),lerp(1.45,1.0,li));troi('chieu');glow(960,120,900,'#ff5a3a',.6);saoMo(960,505-385*.98,385,{seed:4,spin:.02,face:(x,y,r)=>mat(x,y,r,{k:.11,look:[0,lerp(.8,.1,li)],smile:.8,open:.3*li,mood:-.2})});hem('chieu',{rung:.3});bi(...p3(-40,DAT-46,1.22),44,{rot:-9});meo(1360,985,1.2,{dir:-1,look:[.4,-1]});folk(3,1690,1090,2.1,{dir:-1,look:[.6,-1],open:.5,lh:[-60,-40],rh:[66,-150]});done();leafy(-10,1130,1.2,.45);tag(960,900,'VY CANIS MAJORIS',{p:s.on('V Y Ca-nít',.4)*(1-s.on('Nó được đo',.25,.55)),size:66,b:'#3a0a4e',c:'#ffe08a'});vignette(.25)
  },()=>{
    bg('#0a0a3a','#2a1a7a','#a03a8a','#ff8a5a');stars({n:220,seed:61});for(let i=0;i<7;i++)glow(300+i*230,500-i*60,220,i%2?'#ff7ab0':'#6a7aff',.2);peaks(800,'#5a2a6a',{n:6,h:170,seed:4,snow:null});box(-100,790,2200,500,vgrad(790,1080,'#c9643a','#6a2a4a'));camera(960,540,1+.04*s.p);
    const X=960,Y=330,R=235;
    [[250,0],[680,1],[1240,2],[1670,3]].forEach(([x,i])=>{const y=930+30*(i%2),an=atan2(Y-(y-180),X-x);if(nhin>0){const k=clamp(nhin*1.6-i*.2);g.save();fade(.5);poly([[x+cos(an)*170-26,y-170+sin(an)*170],[x+cos(an)*170+26,y-170+sin(an)*170],[lerp(x,X,k)+30,lerp(y-170,Y,k)],[lerp(x,X,k)-30,lerp(y-170,Y,k)]],['#8fffe0','#ffe27a','#ff9ae0','#8fd8ff'][i]);g.restore()}dai(x,y,1.15,an);softShadow(x,y+24,170,20,.4)});
    // ảnh mờ ghép dần thành rõ
    const m=1-gh;for(let i=0;i<4;i++){const a=i*PI/2+.6;g.save();fade(.18+.5*m);dot(X+cos(a)*90*m,Y+sin(a)*70*m,R*(1+.14*m),['#ff6a4a','#ff8a5a','#e8354f','#ffb06a'][i]);g.restore()}if(gh>.05){g.save();fade(gh);sao(X,Y,R,'khong',{seed:4,spin:.02,halo:1.4,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[.6*sin(s.t*1.5),.4],smile:.8})});g.restore()}else for(let i=0;i<30;i++)box(X-200+400*rand(i),Y-200+400*rand(i+9),46,46,alpha(i%2?'#ff8a5a':'#c9213f',.5),6);
    if(gh>0&&gh<1)shock(X,Y,gh*.8,{r:420,c:'#fff0c0'});folk(2,960,1075,1.35,{look:[.1,-.9],open:.5,rh:[60,-140],lh:[-60,-140]});done();tag(960,650,'GHÉP LÀM MỘT',{p:s.on('làm một',.35,.3)*(1-s.on('Bảy tầng',.22,.5)),size:58,b:'#3a0a4e',c:'#ffe08a'})
  }),()=>{
    const R=385+18*sin(s.t*3.2)*(s.on('cộng trừ',.4)*(1-moc_)),X=960,by=505;camera(960,175+60*(1-seg(s.t,s.at('Bảy tầng')-.3,s.at('Bảy tầng')+.6)),1.0+.02*s.p);troi('chieu');glow(960,120,900,'#ff5a3a',.6);saoMo(X,by-R*.98,R,{seed:4,spin:.02});
    const cs=s.on('cộng trừ',.4)*(1-moc_);if(cs>0){g.save();fade(cs);g.setLineDash([24,16]);for(const q of[385*1.085,385*.915])ring(X,by-q*.98,q,'#ffe9a8',7);g.restore();g.setLineDash([])}
    if(moc_>0){const rr=R*.79,a=s.t*1.5-1,x=X+cos(a)*rr,y=by-R*.98+sin(a)*rr;g.setLineDash([22,15]);ring(X,by-R*.98,rr*moc_,'#fff3c0',7,0,TAU*moc_);g.setLineDash([]);sphere(x,y,52*moc_,'#e8b07a',{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,r*2,r*.16,i%2?'#fff0d8':'#b8703a')}});mat(x,y-4,52*moc_,{k:.24,mood:1,open:.7,smile:-.4,ma:0})}
    hem('chieu',{rung:.2});thuocDo(X+440,490,500-770,7,1);folk(0,250,1330-540+0,2.15,{look:[.7,-1],open:.5,rh:[74,-150]});meo(1395,800,1.15,{dir:-1,look:[.5,-1]});tag(X+590,-160,'7 TẦNG',{p:s.on('Bảy tầng',.4),size:66,b:'#2a1550',c:'#ffe08a'});done();tag(400,960,'VƯỢT SAO MỘC',{p:s.on('Sao Mộc',.4),size:58,b:'#c9641a'});vignette(.25)
  })
},
'chiec-cup'(s){
  const ph=s.on('Nói thật',.6),di=s.t-s.at('Cứ thí sinh'),y=880;
  bg('#ff5a8a','#ff9a8a','#ffd98a');rays(960,500,{n:24,a:.22,c:'#fff6d0',sp:.015});for(let i=0;i<40;i++){const q=frac(rand(i)+s.t*.09);at(1920*rand(i+3)+30*sin(s.t+i),q*1200-60,s.t*2+i);box(-11,-6,22,12,['#ff3a7a','#4ad8d0','#ffe04a','#ffffff'][i%4]);done()}
  const kx=di>0?seg(di,-.0,.6,inOut):0;camera(lerp(960,960,kx),540,lerp(1.22,1.0,kx));box(-300,y,2520,500,'#c9346a');box(-300,y,2520,18,'#ff9ab8');for(let i=0;i<14;i++)poly([[i*190-300,y+18],[i*190-200,y+18],[i*230-560,1300],[i*230-700,1300]],'#d8447a');
  // bục trống + cúp
  const bx=lerp(960,1640,kx),bs=lerp(1,.78,kx);at(bx,y+40,0,bs);box(-420,-120,250,130,'#8a5ad8',10);box(170,-90,250,100,'#8a5ad8',10);box(-170,-210,340,220,'#a87af0',12);box(-170,-210,340,24,'#d0b0ff',10);text(0,-90,'1',120,{c:'#ffffff',w:900});text(-295,-50,'2',70,{c:'#e8d8ff',w:900});text(295,-34,'3',60,{c:'#e8d8ff',w:900});cup(0,-214,1.25,{look:[ph>.5?-.9:.6*sin(s.t*2),.1],mood:ph>.5?.8:0,smile:ph>.5?-.3:.6,rot:.03*sin(s.t*2)});
  // mạng nhện + bụi: chờ lâu quá
  g.save();fade(ph);for(let i=0;i<4;i++)curve(110,-470+i*34,146+i*8,-452+i*30,150,-500+i*22,'#ffffffcc',4);line(110,-480,170,-330,'#ffffffcc',4);line(110,-480,220,-420,'#ffffffcc',4);line(150,-500,150,-380,'#ffffffcc',3);g.restore();done();
  if(kx<1){const mo=s.on('trao cho ai',.6);folk(2,1480+kx*700,y+150,2.1,{dir:-1,look:[ph>.5?.6:.3,ph>.5?-.1:.6],mood:ph>.5?1:0,open:.25+.3*mo*(1-ph),smile:ph>.5?-.2:.8,rh:ph>.5?[84,-110]:[48,-60],lh:ph>.5?[-84,-110]:[4,-40],hold(){at(0,0,-.1);box(-50,-46,100,66,'#fff4dc',4);if(mo<.5)path('M-50-46L0-6L50-46Z','#ffcf8a');else{box(-40,-110*mo,80,90,'#ffffff',4);text(0,-66*mo,'?',52,{c:'#c9346a',w:900,qa:false})}done()}});folk(1,400-kx*700,y+150,2.0,{look:[.7,-.2],open:.3+.3*sin(s.t*6)**2,rh:[30,-60+14*sin(s.t*14)],lh:[8,-56]})}
  // cổng đo: vào to, ra bé
  if(di>-.2){const gx=880,k=seg(di,.3,.75,outBack),T0=1.15;const sa=[];for(let i=0;i<3;i++){const u=(di-.02)/T0-i*.95,x=lerp(-330,gx,u);sa.push([u,x,i])}
    for(const [u,x,i] of sa){if(u<=1&&u>-.6){const R=230;sao(x,y-R-14*abs(sin(s.t*6+i)),R,['do','khong','cam'][i],{seed:i+3,halo:1.15,ga:.4,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[.9,0],smile:1,mood:-.3,open:.4})})}}
    at(gx,y,0,k);box(-250,-640,90,650,'#2a8ad8',14);box(160,-640,90,650,'#2a8ad8',14);box(-250,-700,500,110,'#1a5ab0',24);for(let i=0;i<7;i++)dot(-200+i*67,-645,20,(i+floor(s.t*6))%2?'#ffe04a':'#ff5a7a');box(-160,-590,320,600,'#8fe8ff55');for(let i=0;i<6;i++)box(-160,-560+((s.t*500+i*110)%600),320,10,'#d8fbff88');done();
    for(const [u,x,i] of sa){if(u>1&&u<2.7){const v=u-1,R=105*(1-seg(v,1.35,1.6,inCubic)),xx=gx+40+outCubic(v)*225;sao(xx,y-R-nay(v*T0,[[.3,60],[.24,26]]),R,['do','khong','cam'][i],{seed:i+3,halo:1.15,ga:.4,face:(a,b,r)=>mat(a,b,r,{k:.16,look:[0,-.5],smile:-.6,mood:1,open:.3})})}}}
  done()
}
});

// ==== src/70-trong-suong.js
// CÚ LẬT: tới tận nơi, bên trong gần như chẳng có gì
KZ.enter({'bay-toi':{type:'wipe',dir:'up',len:.55},'suong-mu':{type:'cut'},'hoi-pho':{type:'wipe',dir:'left',len:.55},'loang-hon':{type:'zoom',x:960,y:260,len:.6},'muoi-bay-bi':{type:'iris',x:1350,y:600,len:.55}});
function nonLa(x,y,s,o={}){at(x,y,o.rot||0,s);if(o.sau){oval(0,0,200,44,'#c9a05a');oval(0,2,176,34,'#8a6230')}else{path('M-200 0C-140 60-50 140 0 168C50 140 140 60 200 0C120 34-120 34-200 0Z','#f5e0a8');path('M60 40C130 30 170 16 200 0C140 60 50 140 0 168C40 130 60 90 60 40Z','#d8b468');for(let i=1;i<6;i++)curve(-200+i*36,8+i*17,0,34+i*28,200-i*36,8+i*17,'#c9a05a',4);curve(-200,0,0,58,200,0,'#a87a3a',9);curve(-150,26,-90,190,0,176,'#ff6a9a',8);curve(150,26,90,190,0,176,'#ff6a9a',8)}done()}
function suong(n,o={}){const {t=T,c=['#ffb0c0','#ff8aa0','#ffd0c8'],a=.3,sp=60,seed=1,r=260}=o;for(let i=0;i<n;i++){const z=.5+rand(seed+i*3),x=(rand(seed+i)*2700-t*sp*z)%2700,y=rand(seed+i*5)*1180-50;g.save();fade(a*(.5+.5*rand(i+seed)));const X=(x<0?x+2700:x)-390,R=r*z;for(let j=0;j<5;j++)oval(X+(j-2)*R*.62,y+R*.13*sin(j*2+seed+i),R*(.62-.07*abs(j-2)),R*(.3-.05*abs(j-2)),c[(i+j)%c.length===0?0:i%c.length]);g.restore()}}
KZ.film({
'bay-toi'(s){
  const h=300,y0=940,len=seg(s.t,-.2,s.at('giơ tay'),inOut),lv=lerp(.3,6.3,len),dy=y0-lv*h-60,cy=lerp(560,dy-10,smooth(len*1.05)),go=seg(s.t,s.at('giơ tay')-.15,s.at('gõ cửa')+.15,outCubic),dx=lerp(720,820,len)+20*sin(s.t*3);
  bg('#33176b','#a8348c','#ff8a5a');g.save();g.translate(0,-(cy-540)*.35);stars({n:90,a:.6,seed:4});clouds(6,{c:'#ff9a9a',a:.5,y0:100,y1:800});g.restore();
  camera(lerp(960,1010,go),cy,1+.12*go);const Rn=7*h/2;
  // ngôi sao bảy tầng, dãy nhà làm thước
  glow(2010,y0-Rn,Rn*1.25,'#ff5a3a',.7);saoMo(2010,y0-Rn,Rn,{seed:4,spin:.004,n:70,cells:46});pho('bt7','chieu',-170,y0,h,[[7,560]],4);pho('bt7b','chieu',-560,y0,h,[[5,400]],2);via(y0,'chieu');
  for(let i=1;i<=7;i++){const y=y0-i*h;line(396,y,470,y,'#fff6c9',9)}line(400,y0,400,y0-7*h,'#fff6c9',9);
  for(const [f,i] of[[1,2],[3,4],[5,0]])folk(i,300,y0-f*h-14,.82,{look:[.9,clamp((dy-(y0-f*h-200))/300,-1,1)],open:.4,rh:[60,-150+14*sin(s.t*9+f)],lh:[-50,-20]});
  curve(-200,y0-3.2*h,700,y0-2.9*h,1700,y0-3.4*h,'#2a1550',7);curve(-200,y0-4.7*h,700,y0-4.4*h,1700,y0-4.9*h,'#2a1550',7);
  if(len<.98)for(let i=0;i<7;i++){const q=i/7;g.save();fade((1-q)*.5*(1-len*.6));dot(dx-10,dy+180+i*56,26*(1-q),'#ffe04a');g.restore()}
  dom(dx,dy,1.75,{look:[.9,lerp(-.8,0,len)],mood:-.2*len,smile:.8,open:.15,glow:.95,rh:go>0?[lerp(80,104,go),lerp(40,-30+16*sin(s.t*20)*(s.hit('gõ cửa')>0?1:0),go)]:[70,80],lh:[-70,60]});{const kk=1+.12*go;for(let i=1;i<=7;i++){const y=y0-i*h+4,sy=(y-cy)*kk+540;if(sy>90&&sy<990)text(540,y,String(i),84,{c:'#fff6c9',w:900,outline:12})}}done();speedLines({n:20,a:.3*sin(len*PI),ang:PI/2,sp:1.6,c:'#ffd9a0'});vignette(.3)
},
'suong-mu'(s){
  const tS=s.at('Chỉ có sương'),qua=seg(s.t,.05,tS,inOut),day=seg(s.t,tS,s.d-1),nho=s.on('Hóa ra Đom',1.6,.1,inOut),quay=s.on('từ lúc nào',.4);
  bg(mix('#5a1f7a','#a3245f',qua),mix('#c23a6a','#f0605f',qua),mix('#ff8a5a','#ffb06a',qua));
  // lõi xa tít, sáng lên dần khi đi sâu
  const lx=lerp(2100,1560,qua),nh=.5+.5*sin(s.t*2.2);glow(lx,640,900,'#ffe08a',.35+.4*day+.1*nh);glow(lx,640,330,'#fff6c8',.3+.4*day+.15*nh);rays(lx,640,{n:16,a:.05+.08*day,c:'#fff0b0',sp:.012});
  const bang=(y,c,h,sp,sd)=>{g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=30)g.lineTo(x,y+h*(sin((x+s.t*sp)*.0042+sd)+.5*sin((x+s.t*sp*1.4)*.011+sd*2)+.22*sin((x+s.t*sp)*.027+sd)));g.lineTo(1980,1200);g.closePath();fill(c)};
  bang(400,'#c9336a55',50,40,1);bang(560,'#ff7a6a66',46,70,3);suong(8,{a:.3,sp:40,seed:3,r:330,c:['#ff9a9a','#e8557a','#ffc09a']});bang(740,'#ff9a7a77',40,110,5);
  // mép tưởng là tường: đường đứt nét trôi về sau rồi tan
  const ex=lerp(1060,-260,seg(s.t,.1,s.at('mỗi lúc')+.3,inOut)),ea=1-seg(s.t,tS,s.at('mỗi lúc')+.3);if(ea>0){g.save();fade(ea);const X=y=>ex+16*sin(y*.011+s.t*1.5)-70*sin((y+60)/1200*PI);for(let k=0;k<3;k++){g.save();fade(.2);g.beginPath();g.moveTo(X(-60)+k*60,-60);for(let y=-60;y<=1140;y+=40)g.lineTo(X(y)+k*60,y);g.lineTo(2100,1140);g.lineTo(2100,-60);g.closePath();fill('#ff5a4a');g.restore()}g.setLineDash([34,26]);g.beginPath();for(let y=-60;y<=1140;y+=40)y>-60?g.lineTo(X(y),y):g.moveTo(X(y),y);pen('#fff3d0',12);g.setLineDash([]);g.restore()}
  for(let i=0;i<20;i++){if(i/20>.35+.65*day)continue;const z=.6+.8*rand(i+2),x=(rand(i)*2300-s.t*(90+110*z))%2300,y=70+940*rand(i+9)+18*sin(s.t+i);hat((x<0?x+2300:x)-150,y,24*z,{c:i%2?'#ffd24a':'#ffe9b0',look:[-.6,0],open:.1})}
  const k=lerp(2.1,1.15,nho),x=lerp(lerp(780,1000,qua),840,nho),y=lerp(560,500,nho)+20*sin(s.t*1.6),v=s.t*4.4;
  if(nho>0){g.save();fade(nho*.9);g.setLineDash([6,26]);g.beginPath();g.moveTo(-40,300);g.bezierCurveTo(200,160,420,760,x-90,y+30);pen('#fff6c9',10);g.restore();g.setLineDash([])}
  // chộp một nắm khí: khí lọt qua kẽ tay
  const bat=qua>=.8&&nho<.3;if(bat)for(let i=0;i<8;i++){const q=frac(s.t*.9+i/8);g.save();fade(sin(q*PI)*.9);dot(x+(108+70*q)*k*(i%2?1:-1)*.95,y+(20-50*q+30*sin(i))*k,13+8*q,'#ffe9c8');g.restore()}
  glow(x,y,320*k,'#fff0b0',.45);dom(x,y,k,{dir:quay>.5&&sin(s.t*2.2)<0?-1:1,look:qua<.8?[.9,0]:nho>.3?[.8*sin(s.t*2.2),.1*sin(s.t)]:[.8*sin(v*.5),.2],mood:.9,smile:.1,open:.25+.45*nho,glow:.95,rh:qua<.7?[lerp(100,122,qua),-20+10*sin(s.t*12)]:nho>.4?[56,-84]:[104,-6+34*sin(v)],lh:qua<.7?[-70,50]:nho>.4?[-98,20+20*sin(v)]:[-104,-6+34*sin(v+2)]});
  // sương gần: chỉ lấn từ dưới lên, dày dần theo lời
  bang(lerp(1040,850,day),'#ffd9c8cc',36,190,2);bang(lerp(1090,960,day),'#fff0e4ee',30,260,4);motes(26,{c:'#fff6e0',a:.7});
  tag(1330,250,'MÉP NGÔI SAO?',{p:seg(s.t,.15,.5)*(1-s.on('Chỉ có sương',.4)),size:58,b:'#8a1a4a'});tag(1430,250,'ĐÃ Ở BÊN TRONG',{p:s.on('trong ngôi sao',.4),size:60,b:'#8a1a4a'});vignette(.25,'#3a0630')
},
'hoi-pho'(s){
  const c1=s.on('Người ta đành',.5,.3,inOut),c2=s.on('Đổi loại ánh sáng',.45,.25,inOut),kinh_=c2>0?max(0,floor((s.t-s.at('Đổi loại ánh sáng'))/.62))%2:0;
  const quan=()=>{bg('#8fd8c0','#d8f0b8','#ffe8a8');glow(1650,120,700,'#fff6c0',.8);for(let i=0;i<7;i++){box(i*300-80,-20,20,640,'#5aa88a');}box(-60,40,2040,30,'#4a9a7c');for(let i=0;i<9;i++){const c=i%2?'#ff6a5a':'#fff4dc';poly([[i*230-80,-30],[i*230+150,-30],[i*230+170,110],[i*230-100,110]],c);dot(i*230+35-0,110,115*.0+58,c)}for(let i=0;i<4;i++){tree(140+i*560,640,1.0,{seed:i,c:'#4fb878'})}box(-60,640,2040,40,'#ffb05a');box(-60,680,2040,500,'#e8854a');for(let i=0;i<13;i++)line(i*170-40,690,i*190-160,1090,'#c9683a',6);
    for(const [x,c] of[[260,'#e8354f'],[1680,'#e8a02a']]){box(x-34,430,68,190,c,14);box(x-22,380,44,60,'#fff4dc',8);box(x-28,480,56,70,'#fff4dc',6)}for(let i=0;i<8;i++)line(1500+i*9,640,1486+i*16,430,'#c98a4a',8);box(1470,540,120,110,'#5a8ae0',12)};
  const hoi=(c,a,k=1)=>{for(let i=0;i<26;i++){const q=frac(i/26+s.t*.13);g.save();fade(sin(q*PI)*a*(1-q*.5));dot(960+(rand(i)-.5)*430*(1-.2*q)*k+60*sin(q*5+i),700-q*620*k,(66+90*q)*k,c);g.restore()}};
  const mep=(r,c,w=8)=>{g.beginPath();for(let i=0;i<=40;i++){const a=PI+i/40*PI,q=r*(1+.05*sin(i*1.3+s.t*2));const x=960+cos(a)*q*.9,y=690+sin(a)*q*1.25;i?g.lineTo(x,y):g.moveTo(x,y)}g.setLineDash([28,20]);pen(c,w);g.setLineDash([])};
  doi(c1,()=>{quan();camera(960,540,1.0+.05*s.p);batPho(960,790,1.45);hoi('#ffffff',.6);const u=s.t*1.2,q=.5+.5*sin(u);nguoi(1,1560,1210,2.75,{dir:-1,c:{top:'#f2557c',skin:'#ffc79a',hair:'#2a1746'},look:[.9,-.3-.5*q],mood:.8,smile:-.1,open:.3,tr:[1370,lerp(560,430,q)],tl:[1600,820],hat(){nonLaDoi()}});at(1290,lerp(560,430,q),0);box(-26,-260,46,520,'#ffcf3a',6);for(let i=0;i<14;i++)line(-26,-240+i*37,i%2?-6:4,-240+i*37,'#7a3a0a',5);done();done();tag(330,250,'MÉP Ở ĐÂU?',{p:s.on('mép làn hơi',.4)*(1-s.on('Người ta đành',.25,.55)),size:66,b:'#0d6a5a'})},
  ()=>{const co=c2>0?['#ff3a4a','#2a6aff'][kinh_]:null,r=c2>0?[500,330][kinh_]:410;
    bg('#0f3a6a','#1f7a9a','#ffb86a');if(co)dim(.35,co);stars({n:50,a:.4});camera(960,560,1.08+.03*s.p);
    // hơi dày ở trong, hạt sáng va lung tung, tới mép thì bay thẳng ra
    for(let i=7;i>0;i--){g.save();fade(.2);g.beginPath();for(let j=0;j<=40;j++){const a=PI+j/40*PI,q=(150+i*62)*(1+.07*sin(j*1.1+s.t+i));j?g.lineTo(960+cos(a)*q*.9,690+sin(a)*q*1.25):g.moveTo(960+cos(a)*q*.9,690+sin(a)*q*1.25)}g.quadraticCurveTo(960+(150+i*62)*.9,770,960+min(400,(150+i*62)*.85),846);g.lineTo(960-min(400,(150+i*62)*.85),846);g.quadraticCurveTo(960-(150+i*62)*.9,770,960-(150+i*62)*.9,690);g.closePath();fill(co?mix('#ffffff',co,.35):'#ffffff');g.restore()}
    batPho(960,850,1.45);mep(r,co?'#ffffff':'#ffe04a',c2>0?13:11);
    for(let i=0;i<16;i++){const per=2.6,q=frac(s.t/per+rand(i)),a=PI+.25+rand(i+3)*(PI-.5),R1=r*1.0;let d,wx=0,wy=0;if(q<.6){d=R1*q/.6;wx=46*sin(q*60+i*4);wy=36*cos(q*51+i*3)}else d=R1+(q-.6)/.4*900;const x=960+cos(a)*d*.9+wx,y=690+sin(a)*d*1.25+wy;if(q>.6)line(x,y,x-cos(a)*90,y-sin(a)*112,alpha('#ffe04a',.8),9);glow(x,y,44,co||'#ffd24a',.7);dot(x,y,14,co?lite(co,.55):'#fff3a0')}done();
    if(c2>0){const c=['#ff3a4a','#2a6aff'][kinh_];folk(1,1600,1150,2.3,{dir:-1,c:{top:'#f2557c',skin:'#ffc79a',hair:'#2a1746'},look:[.9,-.4],mood:1,open:.5,smile:0,rh:[44,-150],lh:[-60,-20],hat(){nonLaDoi();for(const d of[0,1])dot(1+d*36,-166,20,alpha(c,.75)),ring(1+d*36,-166,20,'#1a1040',6)}})}
    tag(400,200,'MÉP QUY ƯỚC',{p:s.on('Người ta đành',.4,-.25)*(1-c2),size:58,b:'#0d3a6a',c:'#ffe08a'});tag(400,200,'MÉP ĐỔI CHỖ',{p:s.on('mép đổi chỗ',.35),size:62,b:'#c9213f'})})
},
'loang-hon'(s){
  const thu=s.t-s.at('Ở dưới đất'),ck=s.on('chân không',.4),vao=s.on('không khí bạn',.5,.2,outBack),lo2=seg(s.t,-.1,.6,outBack),hut=seg(s.t,s.at('chỗ loãng')-.2,s.at('chân không')+.1);
  bg('#0f4a9a','#2f9ad8','#b8f0e8');for(let r=0;r<6;r++)for(let i=0;i<13;i++)box(i*160-60+(r%2)*80,r*150-40,148,138,(i+r)%3?'#ffffff0c':'#ffffff1a',10);box(-60,150,2040,22,'#0d3a7a');for(let i=0;i<10;i++){const x=100+i*200;path(`M${x-30} 150V${90-20*rand(i)}L${x-10} 50V20H${x+10}V50L${x+30} ${90-20*rand(i)}V150Z`,['#ffcf4a','#ff7a9a','#7affd0'][i%3])}box(-60,900,2040,300,'#0b3a78');box(-60,900,2040,18,'#7ad8ff');
  const [kx,ky]=shake(5*(thu>0?1-ck*.6:0));camera(960+kx,lerp(540,560,seg(thu,0,1))+ky,lerp(1.0,1.13,seg(thu,0,1)));
  // lọ không khí: đông nghẹt; lọ ngôi sao: một hạt lẻ loi
  lo(lerp(-420,560,vao),900,520,640,{nap:'#ff8a4a',draw(){box(200,200,800,800,'#d8f6ff66');g.translate(lerp(-980,0,vao),0);for(let i=0;i<95;i++){if(i/95>1-hut*1.02&&i!==40)continue;const c=9,x=334+(i%c)*56+((floor(i/c))%2)*28+6*sin(s.t*7+i*2),y=870-floor(i/c)*52+6*cos(s.t*8+i);hat(x,y,28,{c:['#5aa8ff','#8fd0ff','#4a8af0'][i%3],mood:-.6,smile:-.2,look:[sin(i),cos(i)],open:.1})}}});
  lo(1350,900,520*lo2,640,{nap:'#e8354f',draw(){box(1000,200,800,800,'#ff8a8a33');const x=1350+170*sin(s.t*.8),y=560+190*sin(s.t*.57+1);glow(x,y,130,'#ff7a5a',.5);hat(x,y,34,{c:'#ff6a4a',look:[sin(s.t*2),-.2],mood:1,smile:-.4,open:.2})}});
  if(vao>.5)tag(560,840,'KHÔNG KHÍ',{p:s.on('không khí bạn',.4),size:52,b:'#0d3a8a'});tag(1350,840,'RUỘT NGÔI SAO',{p:seg(s.t,.5,.9)*(1-s.on('Ở dưới đất',.3)),size:52,b:'#a01a3a'});tag(960,240,'100.000 LẦN',{p:s.on('trăm nghìn lần',.4)*(1-s.on('Ở dưới đất',.3)),size:84,b:'#c9213f'});
  // mèo ngó vào lọ, rồi máy hút chân không
  if(thu<.2)meo(990,905,1.35,{look:[.9,-.5],dau:.1+.06*sin(s.t*2)});if(thu>0){const k=outBack(clamp(thu/.5)),X=lerp(-260,150,k);box(X-150,690,300,210,'#ff5a5a',40);box(X+20,690,130,210,'#c9343f',40);dot(X-40,780,62,'#ffffff');ring(X-40,780,58,'#2a1a4a',8);const a=lerp(-.3,-2.75,hut)+.05*sin(s.t*30);line(X-40,780,X-40+cos(a)*44,780+sin(a)*44,'#ff3a4a',9);for(const d of[-90,90]){dot(X+d,905,34,'#2a1a4a');dot(X+d,905,13,'#8a94c4')}const P0=[X+110,700],P1=[X+140,60],P2=[lerp(X+240,560,k),lerp(300,216,k)];curve(...P0,...P1,...P2,'#2a1a4a',54);curve(...P0,...P1,...P2,'#5a4a8a',34);if(k>.9&&hut<1)for(let i=0;i<9;i++){const q=frac(s.t*1.6+i/9);hat(...quad(P2,P1,P0,q),21,{c:'#8fd0ff',open:.4,mood:.8})}box(P2[0]-46,P2[1]-26,92,40,'#2a1a4a',10)}
  done();tag(960,170,'CHÂN KHÔNG',{p:ck,size:84,b:'#1a0a5e',c:'#8fffe8'})
},
'muoi-bay-bi'(s){
  const g0=s.at('Gom hết'),g1=s.at('ta được bao nhiêu'),v=seg(s.t,g0-.1,g1+.2,inOut),t0=s.at('Khoảng mười bảy')-.75,t1=s.at('mười bảy hòn bi')+.7,them=s.on('hai mươi lăm',.5,.5),het=s.on('Cả ngôi sao',1.2,.2,inOut);
  const X=960,NY=760,zz=lerp(1,1.32,seg(s.t,t0-.2,t0+.6,inOut))-.38*het;camera(960,lerp(lerp(430,650,seg(s.t,t0-.2,t0+.6,inOut)),470,het),zz);troi('chieu');hem('chieu',{rung:.8*v*(1-het)});glow(960,880,520,'#ffb03a',.4+.3*seg(s.t,t0,t1));
  // ngôi sao bảy tầng bị vắt như khăn
  const q=1-seg(s.t,t0,t1+.2),W0=lerp(385,250,v),H0=lerp(385,120,v);if(q>.02){const cy=lerp(130,330,v),xo=v*3.2;if(v<.08)saoMo(X,130,385,{seed:4,spin:.02});else{glow(X,cy,W0*1.6*q,'#ff5a3a',.6);const L=lerp(385,640,v)*lerp(.3,1,q),n=28,A=[],B=[];for(let i=0;i<=n;i++){const u=i/n*2-1,w=lerp(sqrt(max(0,1-u*u))*385,(70+46*abs(sin(u*6+s.t*2)))*(1-.35*u*u)*lerp(.25,1,q),v);A.push([X+u*L,cy-w]);B.unshift([X+u*L,cy+w])}smoothPts([...A,...B]);fill('#a00f34');g.save();g.translate(0,-8);g.scale(1,.97);smoothPts([...A,...B]);fill('#e8303a');g.restore();g.save();smoothPts([...A,...B]);g.clip();for(let i=-9;i<10;i++){const x=X+i*82+s.t*70%82;curve(x-90*xo/3,cy-200,x,cy,x+90*xo/3,cy+200,i%2?'#ff8a4a':'#a00f34',26)}g.restore();
      if(v>.4){for(const d of[-1,1])tayNang(X+d*(L+60),cy+8*sin(s.t*9)*d,.62,d<0?1:-1,1)}}}
  // bi rơi lách cách vào nón
  const N=17;nonLa(X,NY,1.35,{sau:1});const cho=i=>{const h=[6,5,4,2];let r=0,k=i;while(k>=h[r]){k-=h[r];r++}return[X+(k-(h[r]-1)/2)*62+(r%2)*6,NY+18-r*42]};
  let dem=0;for(let i=0;i<N;i++){const a=lerp(t0,t1,i/N),u=s.t-a;if(u<0)continue;dem++;const k=clamp(u/.42),[x,y]=cho(i);const yy=k<1?lerp(360,y,k*k):y-nay(u-.42,[[.18,26],[.12,8]]);if(i<N)bi(lerp(X+(rand(i)-.5)*320,x,k),yy,32,{rot:i+u*3*(1-k),gl:.45})}
  if(them>0)for(let i=0;i<8;i++){const a=PI*1.12+i/7*PI*.76,x=X+cos(a)*300,y=NY-40+sin(a)*250;g.save();fade(them*(1-het*.6));g.setLineDash([10,9]);ring(x,y,31,'#fff0b0',6);g.setLineDash([]);g.restore()}
  nonLa(X,NY,1.35);
  dom(X,NY+185+(het>0?0:0),1.55,{look:[0,-.9],mood:.9,open:.2+.5*seg(s.t,t1,t1+.3),smile:.3,glow:.95,fly:.2,lh:[-94,-66],rh:[94,-66]});
  if(het>0){meo(1420,1010,1.2,{dir:-1,look:[.8,-.4]});}done();
  if(dem>0)tag(1560,330,them>.5?'17–25':String(dem),{p:1,size:lerp(110,130,clamp(1-(s.t-t1)*2)),b:'#c9641a'});tag(1560,470,'HÒN BI',{p:seg(s.t,t1-.3,t1)*1,size:56,b:'#2a1550',c:'#ffe08a'});vignette(.3)
}
});
function nonLaDoi(){path('M-104-196C-60-230-14-282 2-302C18-282 64-230 108-196C60-180-56-180-104-196Z','#f5e0a8');path('M30-192C60-194 90-192 108-196C64-230 18-282 2-302C24-260 34-226 30-192Z','#d8b468');for(let i=1;i<4;i++)curve(-104+i*26,-196-i*24,2,-186-i*24,108-i*26,-196-i*24,'#c9a05a',4)}

// ==== src/80-tran.js
// BỨC TƯỜNG THỨ HAI: trần của sao đỏ, và hai chiếc cúp
KZ.enter({'tuong-hai':{type:'wipe',dir:'left',len:.55},'trong-suot':{type:'zoom',x:960,y:420,len:.6},'cung-tran':{type:'wipe',dir:'up',len:.55},'hai-cup':{type:'iris',x:960,y:560,len:.55}});
// trần kính bắt bu lông, y = mặt dưới
function tranKinh(y,o={}){const {day=46,nut_:nu=0,nx=0,c='#bff2ff'}=o;g.save();fade(.42);box(-400,y-day,2720,day,c);g.restore();box(-400,y-day-16,2720,18,'#2a4a8a');box(-400,y-day-16,2720,6,'#7ab0e8');box(-400,y-4,2720,10,'#eafcff');for(let i=0;i<19;i++){const x=-60+i*118;box(x-9,y-day-30,18,day+34,'#3a5fa8',5);dot(x,y-day-22,13,'#dfe9ff');dot(x-3,y-day-25,5,'#ffffff')}g.save();fade(.55);for(let i=0;i<9;i++)poly([[i*240-40,y-6],[i*240+40,y-day],[i*240+76,y-day],[i*240-4,y-6]],'#ffffff');g.restore();
  if(nu>0)for(let i=0;i<9;i++){const a=PI*.02+i/8*PI*.96*1+(rand(i)-.5)*.2,L=(60+150*rand(i+4))*nu;for(const d of[-1]){const mx=nx+cos(a)*L*.5,my=y-day/2+sin(a)*d*L*.16;g.beginPath();g.moveTo(nx+cos(a)*40,y-day/2);g.lineTo(mx,my+8*(i%2?1:-1));g.lineTo(nx+cos(a)*L*1.4,y-day/2-8*(i%3-1));pen('#ffffff',5)}}}
KZ.film({
'tuong-hai'(s){
  const u=s.t,ph=s.on('loãng thêm nữa',.35,.2,outBack)*.33+s.on('phồng to mãi',.4,.2,outBack)*.42,tr=s.on('phía trước',.6,.25,outCubic),cu=s.on('bức tường thứ hai',.22,.1,inCubic),h_=s.hit('bức tường thứ hai')-.12,bat=h_>0?exp(-5*h_)*sin(h_*26):0;
  const Y=900,R=lerp(170,300,clamp(ph/.75))+20*seg(u,0,.4)+cu*34,bom=abs(sin(u*5.2))*(1-tr),X=1010,yT=lerp(-90,Y-640,tr)+10*bat;
  bg('#1296d8','#7fe0f0','#fff0b8');sun(300,150,70);clouds(5,{y0:80,y1:300,a:.9});troiMai('trua',Y+30);const [kx,ky]=shake(h_>0?12*exp(-5*h_):0);camera(960+kx,540+ky,1.03);
  // sân thượng
  box(-200,Y,2400,300,'#e0663a');box(-200,Y,2400,26,'#ffb06a');for(let i=0;i<20;i++)line(-100+i*120,Y+26,-160+i*132,Y+260,'#b8482c',6);box(-200,Y+70,2400,8,'#b8482c');
  for(let i=0;i<4;i++){const px=80+i*92;poly([[px-34,Y-60],[px+34,Y-60],[px+24,Y+4],[px-24,Y+4]],i%2?'#3aa0c0':'#ffffff');for(let j=0;j<6;j++)path_leaf(px,Y-58,-2.5+j*.38,80+40*rand(i+j),j%2?'#138a5a':'#5cc74a')}
  thuocTang(1560,Y,170,3.6,1,{});
  // trần kính hạ xuống
  if(tr>0){softShadow(X,Y+30,R*1.6,40,.3*tr);tranKinh(yT);for(const x of[120,1800])for(let i=0;i<12;i++)ring(x,yT-80-i*44,20,'#5a6aa8',9)}
  // dây bơm và ngôi sao tự bơm mình
  softShadow(X,Y+8,R*.9,26,.45);const top=Y-R*2,ep=cu>0?clamp((yT-(top+10))/60,0,1)*.0+.13*cu+.06*bat:0,yy=Y-R*(1-ep)+4;
  const vx=X-R*.92,vy=Y-R*.35;curve(560,Y-66,700,Y+30,vx,vy,'#2a1a4a',24);curve(560,Y-66,700,Y+30,vx,vy,'#5a4a8a',11);
  at(X,yy,0,1+ep*.9,1-ep);sao(0,0,R,s_mixPal(SAO.do,SAO.cam,.2*sin(u)),{seed:11,spin:.03,loops:5,halo:1.3,face:(x,y,r)=>mat(x,y,r,{k:.15,look:cu>0?[0,-.9]:tr>0?[.1,-.9]:[-.6,-.1],mood:cu>.5?1:tr>.3?.8:-.35,smile:cu>.5?-.5:tr>.3?-.1:.9,open:cu>.5?.4:.12+.2*bom})});done();
  // ống bơm
  box(496,Y-150,60,156,'#ff4a6a',12);box(536,Y-150,20,156,'#c02a4a',10);box(456,Y-6,140,18,'#2a1a4a',8);const by=Y-190-90*bom;line(526,Y-150,526,by,'#dfe6fb',15);box(456,by-16,140,26,'#2a1a4a',12);
  // hai cậu nhỏ ấn cán bơm
  const tay=by-4;nguoi(1,392,Y+20,1.9,{look:[.8,tr>.3?-.9:-.1],open:tr>.3?.6:.2,mood:tr>.3?.9:0,tr:tr>.6?[470,Y-330]:[474,tay],tl:tr>.6?[300,Y-300]:[462,tay]});
  if(h_>0){burst(X,yT+10,h_,{r:420,n:22,c:['#ffffff','#bff2ff','#ffe27a'],dur:.8});for(let i=0;i<4;i++){const a=h_*5+i*TAU/4;spark(X+cos(a)*R*.7,yT+70+sin(a)*22,30,'#ffe04a',a)}}
  done();vignette(.15)
},
'trong-suot'(s){
  const ng=s.on('thì nguội',1.0,.2,inOut)*.45+xAt(s,'Nguội tới','trong suốt')*.55,tt=s.on('trong suốt',.6,.15,inOut),lot=s.on('Nhiệt lọt thẳng',.4,.1),xep=s.on('hết thứ',1.0,.25,inOut),R=590,cx=960,cy=1010,phong=1+.06*seg(s.t,0,s.at('thì nguội'));
  bg(mix('#3a0a5e','#0c1a5a',ng),mix('#a81f7a','#2a3f9c',ng),mix('#ff7a5a','#7a6ad0',ng));stars({n:120,a:.8,seed:21});
  camera(960,540,1+.03*s.p);box(-100,980,2120,200,mix('#5a0f4a','#1a1450',ng));glow(cx,1010,760,'#ffcf5a',.7*(1-.4*xep));
  // hình vỏ: vòm vải, khi xẹp thì võng giữa các cọc
  const V=i=>{const a=PI+i/40*PI,q=R*phong*(1+.012*sin(i*1.3+s.t*3)),x=cx+cos(a)*q*1.18,y=cy+sin(a)*q*1.32,k=xep*(.44+.30*abs(sin(i*.62)));return[x,y+(cy-60-y)*k+xep*14*sin(s.t*7+i)]};
  // hạt sáng (nhiệt)
  const N=26;for(let i=0;i<N;i++){const a=PI+.16+(i+.5)/N*(PI-.32),q=frac(s.t*(.55+.2*rand(i))+rand(i+3));
    if(lot<=.05||i%4===0&&xep<.5){const d=R*phong*.86-26*abs(sin(s.t*7+i*1.7))*(1-ng*.5);if(tt>.9)continue;const x=cx+cos(a)*d*1.18,y=cy+sin(a)*d*1.32;limb(x-13,y-6,x-20+cos(a)*30,y+sin(a)*58,28,28,1,'#e8961f',9);limb(x+13,y-6,x+20+cos(a)*30,y+sin(a)*58,28,28,-1,'#e8961f',9);hat(x,y,33,{c:'#ffd23a',look:[cos(a)*.6,-.9],mood:-.5,smile:.2,open:.25})}
    else{const d=lerp(200,1700,q);const x=cx+cos(a)*d*1.05,y=cy+sin(a)*d;line(x-cos(a)*150,y-sin(a)*150,x,y,'#ffe27a88',14);hat(x,y,31,{c:'#ffe04a',look:[cos(a),sin(a)],smile:1,open:.6})}}
  // vải
  g.beginPath();for(let i=0;i<=40;i++){const p=V(i);i?g.lineTo(...p):g.moveTo(...p)}const C1=mix('#e8283a','#7a4a9a',ng);pen(alpha(C1,1-.72*tt),lerp(66,30,tt));if(tt<1){g.beginPath();for(let i=0;i<=40;i++){const p=V(i);i?g.lineTo(p[0],p[1]-14):g.moveTo(p[0],p[1]-14)}pen(alpha(lite(C1,.3),.9*(1-tt)),12)}
  if(tt>0){g.save();fade(tt);for(let i=0;i<40;i++){const p=V(i),q=V(i+1);for(const [d,w] of[[-26,5],[26,5]])line(p[0],p[1]+d,q[0],q[1]+d,'#f0d0ff',w);line(p[0],p[1]-26,q[0],q[1]+26,'#f0d0ff',4);line(p[0],p[1]+26,q[0],q[1]-26,'#f0d0ff',4)}g.restore()}
  // lõi sao nhìn lên
  const ly=1040;for(let i=0;i<16&&tt<.9;i++){const q=frac(s.t*1.1+rand(i)),a=PI+.35+rand(i+9)*(PI-.7),d=lerp(230,R*.74,q);const x=cx+cos(a)*d*1.18,y=cy+sin(a)*d*1.32;g.save();fade(sin(q*PI)*.9*(1-tt));line(x-cos(a)*70,y-sin(a)*76,x,y,'#ffb04a',12);dot(x,y,15,'#fff3a8');g.restore()}sao(cx,ly,270,'vang',{seed:3,halo:1.2,face:(x,y,r)=>mat(x,y,r,{k:.17,dy:-120,look:[.3*sin(s.t*2),-.9],mood:tt>.4?1:0,smile:tt>.4?-.3:.6,open:tt>.4?.5:.1})});
  // nhiệt kế
  at(1690,560);box(-54,-330,108,560,'#ffffff',54);dot(0,230,92,'#ffffff');box(-22,-300,44,520,'#d8dcf5',22);const mu=lerp(470,215,ng);box(-22,220-mu,44,mu+10,mix('#ff3a3a','#ff8a2a',ng),18);dot(0,230,70,mix('#ff3a3a','#ff8a2a',ng));dot(-22,206,16,'#ffffffaa');for(let i=0;i<9;i++)line(54,-270+i*54,i%2?78:96,-270+i*54,'#ffffff',7);done();
  if(ng>.9)poly([[1772,785],[1800,765],[1800,805]],'#ffffff');done();tag(1440,130,'HƠN 3.000 ĐỘ',{p:s.on('ba nghìn độ',.4,.1)*(1-tt),size:60,b:'#1a1a6a',c:'#ffe08a'});tag(960,120,'TRONG SUỐT',{p:s.on('trong suốt',.4,-.2)*(1-s.on('lớp vỏ hết',.3)),size:66,b:'#f2355a'})
},
'cung-tran'(s){
  const h=74,y=930,yT=y-7.5*h,len=[s.on('một ngôi sao',.8,.1,outBack),s.on('Các ứng viên',.9,.2,outBack),s.on('Trong hẻm',.8,.1,outBack)],cu=s.hit('cụng đầu')+.1,nay_=cu>0?abs(sin(cu*7))*exp(-1.2*cu):0,z=s.on('cụng đầu',.7,.35,inOut);
  troiPho('trua',{y,xh:240});const [kx,ky]=shake(cu>0?9*exp(-4*cu):0);camera(lerp(960,960,z)+kx,lerp(540,470,z)+ky,lerp(1.0,1.16,z));
  pho('ct1','trua',-120,y,h,[[4,170],[3,170],[5,180]],2);pho('ct2','trua',1640,y,h,[[5,170],[3,170],[4,180]],5);via(y,'trua');for(let i=0;i<5;i++)tree(330+i*320,y+14,.5,{seed:i,c:'#3fae6a'});
  const D=[[430,7.1,'do',4],[960,9.2,'khong',9],[1480,7.7,'cam',14]];
  // quả giữa thò qua trần nên vẽ phần trên kính trước
  D.forEach(([x,n,pal,sd],i)=>{const vuot=i===1,R=n*h/2*min(1.02,lerp([.62,.5,.55][i],1,len[i])),k=vuot?0:clamp((y-2*R-10*nay_-yT)/60,0,1),bop=vuot?0:.03+.05*nay_;softShadow(x,y+12,R*.8,24,.4);at(x,y-R*(1-bop)-(vuot?0:0),vuot?.02*sin(s.t*3):0,1+bop*.8,1-bop);sao(0,0,R,pal,{seed:sd,spin:.02,halo:1.2,ga:.5,loops:3,face:(a,b,r)=>mat(a,b,r,{k:.13,dy:vuot?-r*.42*len[1]:-r*.2,look:vuot?(len[1]>.5?[.8*sin(s.t*1.6),.5]:[.5*sin(s.t*2),-.9]):[i?-.3:.3,-.9],mood:vuot?.8:.7,smile:vuot?.1:-.3,open:.15+.4*nay_})});done()});
  tranKinh(yT,{day:34,nut_:s.on('cụng đầu',.4,.2),nx:960});
  // người và mèo đi trên mặt kính
  const mk=yT-52;folk(1,lerp(-60,560,s.p),mk,.92,{pose:'walk',look:[.6,.6],open:.2});folk(0,1700-240*s.p,mk,.92,{dir:-1,pose:'walk',look:[.6,.8],open:.2});meo(1270,mk+2,.78,{dir:-1,look:[.6,.9],xu:cu>0?1:0});
  if(cu>0)for(const x of[430,1480])for(let i=0;i<3;i++){const a=cu*5+i*TAU/3;spark(x+cos(a)*110,yT+34+sin(a)*16,20,'#ffe04a',a)}
  thuocTang(110,y,h,7.5,s.on('một nghìn năm trăm',.8,.4));done();
  tag(1010,120,'TRẦN: 1.500 MẶT TRỜI',{p:s.on('một nghìn năm trăm',.4)*(1-s.on('Các ứng viên',.4)),size:58,b:'#1a3f8a'});tag(380,1000,'7,5 TẦNG',{p:s.on('bảy tầng rưỡi',.4)*(1-z),size:64,b:'#c9213f'})
},
'nang-khong-to'(s){
  const hit_=lerp(seg(s.t,.2,1.2)*.25,1,s.on('phồng thử',.8,.4,inOut)),sg=s.on('sáng quá',.5,.2),nx=s.at('vỏ bay sạch')-.1,u=s.t-nx,no=u>0?outCubic(u/2.2):0,tro=s.on('trước khi',.5,.1,outBack);
  bg(mix('#0a1a6a','#2a0a5e',no),mix('#2a5ae0','#8a2fb8',no),mix('#7adcff','#ff8ac0',no));rays(960,540,{n:22,a:.12+.35*sg*(1-no*.6),r:1600,c:'#ffffff',sp:.02});stars({n:90,a:.6,seed:31});
  const [kx,ky]=shake(sg*(u<0?8:14*exp(-3*max(0,u))));camera(960+kx,540+ky,1.02+.05*hit_-.03*no);
  for(let i=0;i<7;i++){const a=i*.9+.5,d=560+170*rand(i)+no*900;rock(960+cos(a)*d*1.3,540+sin(a)*d*.75,34+30*rand(i+3),{c:'#5a4ab0',seed:i,rot:s.t*(.4+rand(i))})}
  const R=lerp(250,400,hit_)*(1+.02*sin(s.t*20)*sg),hong=clamp(hit_*.8+sg*.15),pal=s_mixPal(SAO.xanh,{o:'#a8206a',e:'#ff8ac0',b:'#ff9ac8',m:'#ffc0dc',h:'#ffffff',d:'#e0609a',g:'#ff6ab0'},hong);
  if(u<0){// hít hơi: gió cuốn vào miệng
    const hh=(.5+.5*hit_)*(1-sg);for(let i=0;i<12;i++){const q=frac(s.t*1.5+i/12);g.save();fade(sin(q*PI)*(.25+hh)*.8);const y0=560+(rand(i)-.5)*700,x0=lerp(1950,1120,q),yy=lerp(y0,640,q);curve(x0+150*(1-q),lerp(y0,640,q-.08),x0+80,yy,x0,yy,'#ffffff',9*(1-q*.5));g.restore()}
    sao(960,540,R,pal,{seed:3,spin:.05,halo:1.6,fl:1+1.5*sg,loops:4,face:(x,y,r)=>mat(x,y,r,{k:.16,look:[.4,sg?.1:.2],mood:sg>.3?1:.2,smile:sg>.3?-.3:.1,open:sg>.3?.2:.35+.5*hh})});
    if(sg>0){g.save();for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=R*(.35+.6*sg*rand(i+2)+.2);g.beginPath();g.moveTo(960+cos(a)*R*.98,540+sin(a)*R*.98);g.lineTo(960+cos(a+.14)*(R-L*.4),540+sin(a+.14)*(R-L*.4));g.lineTo(960+cos(a-.05)*(R-L*.75),540+sin(a-.05)*(R-L*.75));pen('#ffffff',16*sg);const q=300*sg;poly([[960+cos(a)*R,540+sin(a)*R],[960+cos(a-.05)*(R+q),540+sin(a-.05)*(R+q)],[960+cos(a+.09)*(R+q),540+sin(a+.09)*(R+q)]],'#ffffffaa')}g.restore()}}
  else{for(let i=0;i<26;i++){const a=i/26*TAU+rand(i)*.3,d=R*.8+no*(620+700*rand(i+4)),w=130+90*rand(i+8);at(960+cos(a)*d,540+sin(a)*d*.86,a+PI/2+u*(rand(i)-.5)*5,1);path(`M${-w} 20Q0-90 ${w} 20Q${w*.5} 0 ${w*.3} 34Q0-10 ${-w*.35} 40Q${-w*.6} 4 ${-w} 20Z`,[pal.b,pal.m,pal.d][i%3]);path(`M${-w*.8} 4Q0-74 ${w*.8} 4Q0-46 ${-w*.8} 4Z`,'#ffffffaa');done()}
    const r=lerp(150,185,tro)*(1+.03*sin(s.t*5));sao(960,560,r,'trang',{seed:3,spin:.06,halo:2,loops:0,fl:.7,cells:20,face:(x,y,q)=>mat(x,y,q,{k:.2,look:[.8*sin(s.t*2.4),.1],mood:1,smile:-.7,open:0})});
    if(tro>0)for(const d of[-1,1])curve(960+d*(r+40),560-60,960+d*(r+62+8*sin(s.t*30)),560,960+d*(r+40),560+60,'#ffffff',11*clamp(tro));shock(960,540,u,{r:1300,c:'#ffffff',dur:.9,w:90});burst(960,540,u,{r:1100,n:50,size:26,c:['#ffffff','#ffc0dc','#8fe8ff'],dur:1.3})}
  done();flash(u,.14,.95);tag(1490,860,'KHÔNG KỊP ĐỎ',{p:s.on('khổng lồ đỏ',.35),size:66,b:'#c9213f'});vignette(.25)
},
'hai-cup'(s){
  const a=s.on('Nặng nhất một',.45,.2,outBack),b=s.on('to nhất một',.45,.2,outBack),v=s.on('Chưa ngôi sao nào',.6,.15),ng=v*(.5+.5*sin((s.t-s.at('Chưa ngôi sao nào'))*5.5)),lun=s.on('Nặng nhất một',.5,-.15,inCubic),bay=s.on('to nhất một',1.4,-.1);
  bg('#0f7a8a','#3ac0a8','#d8f0a0');rays(960,430,{n:22,a:.13,c:'#ffffff',sp:.02});for(let i=0;i<9;i++){const x=i*240;poly([[x-30,-10],[x+130,-10],[x+50,86]],['#ff5a7a','#ffd24a','#ffffff','#7a5af0'][i%4])}curve(-60,-12,960,40,1980,-12,'#0a5a6a',8);
  for(const [q,c] of[[0,'#0c5f6e'],[1,'#0a4f5e']])for(let i=0;i<22;i++){const X=i*96-20+q*48,Yh=742+q*40+9*abs(sin(s.t*6+i*1.7));dot(X,Yh,34,c);box(X-40,Yh+22,80,200,c,30)}
  box(-60,850,2040,300,'#f2a04a');box(-60,850,2040,22,'#ffd08a');for(let i=0;i<18;i++)line(i*120-40,872,i*140-200,1100,'#d07a30',6);
  // bục nặng: lún nứt sàn; bục nhẹ: bong bóng nâng bổng
  const y1=690+lun*96,x1=520,y2=700-bay*78+12*sin(s.t*2)*bay,x2=1390;
  if(lun>0)for(let i=0;i<8;i++){const d=i%2?1:-1,L=60+40*i;g.beginPath();g.moveTo(x1+d*170,862+10*i);g.lineTo(x1+d*(170+L*.4*lun),880+i*8);g.lineTo(x1+d*(170+L*lun),872+i*20);pen('#8a3f1a',8)}
  for(const [x,yy,c,w] of[[x1,y1,'#3a5af0',340],[x2,y2,'#ff5a6a',360]]){box(x-w/2,yy,w,x===x1?1000-yy:150,c,14);box(x-w/2,yy,w,24,lite(c,.4),12);box(x+w*.3,yy+24,w*.2,x===x1?900-yy:122,dark(c,.2))}box(x1-230,870,460,300,'#f2a04a');box(x1-230,870,460,10,'#c9641a');
  if(bay>0){softShadow(x2,880,200*(1-.3*bay),24,.4);for(let i=0;i<3;i++)puff(x2-130+i*130,870,s.hit('to nhất một')-.15,{r:90,c:'#fff0d0'})}
  // sao xanh nhỏ mà nặng
  const r1=128;sao(x1-30,y1-r1+6,r1,'xanh',{seed:3,halo:1.6,loops:2,face:(x,y,r)=>mat(x,y,r,{k:.18,look:[v>.3?.9:.2,v>.3?-.1:-.2],mood:-.4,smile:v>.3?.1:.8,open:.15+.3*ng})});
  const cx1=x1-30-230+16*0,cy1=y1-60;
  // sao đỏ mênh mông
  const R=300;sao(x2+40,y2-R+14,R,'do',{seed:8,halo:1.35,loops:6,spin:.02,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[v>.3?-.9:0,v>.3?.5:-.1],mood:.4,smile:v>.3?0:.8,open:.15+.4*ng})});
  // cúp: trao từ trên xuống
  const c1=[x1-190,lerp(-60,y1-150,a)],c2=[x2+300,lerp(-60,y2-420,b)];if(a>.5)limb(x1-30-r1*.8,y1-r1,c1[0]+40,c1[1]+10,70,70,1,'#1546d8',22);cup(c1[0],c1[1]+90,.62,{look:[.6,0]});if(b>.5)limb(x2+40+R*.86,y2-R-60,c2[0]+6,c2[1]+60,70,70,1,'#8f0f3a',28);cup(c2[0],c2[1]+60,.78,{look:[-.6,0]});
  // với sang cúp của nhau, luôn hụt
  if(v>0){const bx=x1+r1*.9+130+170*ng,by=y1-r1-120-60*ng,ax=x1-30+r1*.82,L=hypot(bx-ax,by-y1+r1)*.52;limb(ax,y1-r1,bx,by,L,L,-1,'#1546d8',24);dot(bx,by,21,'#86e6ff');const hx=x2+40-R-110-170*ng,hy=y2-R+190+50*ng,L2=hypot(hx-x2-40+R*.9,hy-y2+R-70)*.52;limb(x2+40-R*.9,y2-R+70,hx,hy,L2,L2,1,'#8f0f3a',30);dot(hx,hy,26,'#ff9a4a')}
  tag(x1-30,960,'NẶNG NHẤT',{p:s.on('Nặng nhất một',.4,-.2),size:60,b:'#1a2f9a'});tag(x2,960,'TO NHẤT',{p:s.on('to nhất một',.4,-.2),size:60,b:'#a01a3a'});burst(c1[0],c1[1],s.hit('Nặng nhất một')-.2,{r:260,n:20});burst(c2[0],c2[1],s.hit('to nhất một')-.2,{r:300,n:24})
}
});
function troiMai(key,y){maiNha(y-40,'#5fc8d8',4);maiNha(y+40,'#3aa0c0',9)}

// ==== src/90-ket.js
// KẾT: hết giờ, sập, nổ; rồi về lại con hẻm và hòn bi
KZ.enter({'het-gio':{type:'zoom',x:1430,y:420,len:.6},'sap-loi':{type:'cut'},'vi-khuan':{type:'cut'},'no-tung':{type:'cut'},'hem-sang':{type:'wipe',dir:'up',len:.7},'con-sang':{type:'cut'},'long-ban-tay':{type:'iris',x:960,y:470,len:.6}});
const VO=[['#a8122f','#e8404a'],['#e8372a','#ff8a5a'],['#ff7a1f','#ffb85a'],['#ffb52a','#ffe88a'],['#ffe27a','#fff8d0'],['#8fdcff','#e0f6ff']];
function vi(x,y,s,o={}){const {rot=0,ngu=0,look=[.4,.2],mood=0,open=.1}=o;at(x,y,rot,s);for(let i=0;i<11;i++){const q=-210+i*42;curve(q,-92,q+9*sin(T*4+i),-128,q+20*sin(T*4+i),-150,'#2a8a3a',10);curve(q,92,q+9*sin(T*4+i+1),120,q+20*sin(T*4+i+1),138,'#2a8a3a',10)}for(let k=0;k<3;k++){g.beginPath();g.moveTo(-290,k*30-30);for(let i=1;i<12;i++)g.lineTo(-290-i*22,k*30-30+20*sin(i*.9-T*7+k));pen('#2a8a3a',9)}
  box(-310,-104,620,208,'#2f9a3a',104);box(-310,-110,620,196,'#6fd84a',98);box(-250,-92,470,40,'#c0f58a',20);for(let i=0;i<9;i++)oval(-230+i*50,34+22*sin(i*2),13+8*(i%3),10+5*(i%2),i%2?'#3fae3a':'#a8ec6a',i);g.beginPath();for(let i=0;i<=20;i++){const x1=-210+i*13,y1=6+24*sin(i*1.3);i?g.lineTo(x1,y1):g.moveTo(x1,y1)}pen('#3a8a4a',8);
  eyes(170,-14,34,{gap:2.5,look,mood,shut:ngu?1:undefined,iris:'#123a1a',bc:'#123a1a'});mouth(172,38,50,{smile:mood>.5?-.2:.8,open,c:'#123a1a'});done()}
KZ.film({
'het-gio'(s){
  const t0=s.at('Lõi của nó')+.25,t1=s.at('sắt thì dừng'),k=clamp((s.t-t0)/(t1-t0)),n=k*6,sat=s.on('sắt thì dừng',.3,.1,outBack),lanh=s.on('Sắt không cho',.7,.2),mo=seg(s.t,s.at('Lõi của nó')-.5,s.at('Lõi của nó')+.3,outCubic);
  const c0=s.on('Lõi của nó',.55,.3,inOut);doi(c0,()=>{ // sao đỏ ngó đồng hồ báo thức
    bg('#1a5a6a','#2f9a8a','#ffd88a');for(let i=0;i<22;i++)box(i*96-20,-10,48,900,'#ffffff12');box(-60,860,2040,300,'#7a3a2a');box(-60,860,2040,24,'#c9743a');const run=s.on('sắp hết giờ',.7,.3),rung=run*(.5+.5*sin(s.t*40)),kim=lerp(-1.5,-.02,seg(s.t,.1,s.at('hết giờ')+.1,inOut));camera(960,540,1.03+.04*s.p);
    sao(640,520,330,'do',{seed:4,spin:.02,halo:1.3,loops:6,face:(x,y,r)=>mat(x,y,r,{k:.16,look:[.9,.1],mood:.4+.6*run,smile:run>.4?-.4:.5,open:.15+.4*run})});for(let i=0;i<3;i++){const p=frac(s.t*.8+i/3);oval(420+i*90,300+p*160,12,20,alpha('#8fe8ff',(1-p)*run))}
    at(1390,560+(-10*rung),.08*run*sin(s.t*46));for(const d of[-1,1]){line(d*130,200,d*190,300,'#3a1f5a',36);at(d*170,-250,d*.55);path('M-110 40C-110-80 110-80 110 40Z','#ffc42e');path('M20-48C80-40 110 0 110 40H50Z','#e8961f');done()}line(0,-250,30*sin(s.t*44)*run,-330,'#3a1f5a',20);dot(30*sin(s.t*44)*run,-340,28,'#ff5a6a');dot(0,0,280,'#c9213f');dot(0,0,238,'#fff6e0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*(i%3?200:178),sin(a)*(i%3?200:178),cos(a)*218,sin(a)*218,'#3a1f5a',i%3?9:17)}poly([[0,0],[sin(-.55)*215,-cos(-.55)*215],[0,-215]],'#ff8a9a66');line(0,0,0,-110,'#3a1f5a',22);line(0,0,sin(kim*3)*178,-cos(kim*3)*178,'#e8283a',15);dot(0,0,24,'#3a1f5a');done();
    if(run>.3)for(const d of[-1,1])for(let i=0;i<3;i++)ring(1390,300,330+i*46,alpha('#fff6c0',.8-.2*i),12,d>0?-.7:PI-.2,d>0?.2:PI+.7);done();vignette(.2)
  },()=>{
  bg(mix('#4a0a2a','#141a3a',lanh),mix('#a81f2a','#2a3560',lanh),mix('#ff7a2a','#5a6a9a',lanh));for(let i=0;i<16;i++){const a=i/16*TAU+s.t*.03;g.save();fade(.18*(1-lanh*.6));poly([[960,560],[960+cos(a)*1500,560+sin(a)*1500],[960+cos(a+.19)*1500,560+sin(a+.19)*1500]],'#ffb04a');g.restore()}
  const [kx,ky]=shake(s.hit('sắt thì dừng')>0?14*exp(-6*s.hit('sắt thì dừng')):0);camera(960+kx,lerp(540,560,k)+ky,lerp(1,1.28,seg(s.t,t0,t1+.4)));
  // củ hành: lớp ngoài tắt trước, mắt theo lớp đang cháy
  for(let i=0;i<6;i++){const R=(470-i*66)*mo,tat=clamp(n-i),dang=n>=i&&n<i+1&&lanh<.5,[c,h]=VO[i],C=mix(c,'#4a4a68',tat*.86),Hh=mix(h,'#6a6a88',tat*.86);if(tat<1)glow(960,560,R*1.25,c,.3);smoothPts(Array.from({length:64},(_,j)=>{const a=j/64*TAU,f=(1-tat)*(j%2?.055:0)*(1+.6*sin(s.t*9+j*2))*(dang?1.8:1);return[960+cos(a)*R*(1+f),560+sin(a)*R*(1+f)]}));fill(dark(C,.18));dot(960,560,R*.965,C);ring(960,560,R*.93,Hh,8);
    for(let j=0;j<18-i*2;j++){const a=j/(18-i*2)*TAU+s.t*(i%2?.2:-.2)*(1-tat),q=R-34;if(tat<.5)oval(960+cos(a)*q,560+sin(a)*q,20,9,Hh,a+PI/2);else if(j%2){dot(960+cos(a)*q,560+sin(a)*q,9,'#7a7a98')}}}
  // cục sắt
  const r=108;if(sat>0){at(960,560,.04*sin(s.t*2)*(1-lanh),sat);const P=[[-104,-40],[-60,-98],[34,-106],[102,-52],[108,30],[52,98],[-42,104],[-110,44]];poly(P,'#5a6482');poly([[-104,-40],[-60,-98],[34,-106],[20,-50],[-50,-30]],'#a8b4d4');poly([[34,-106],[102,-52],[108,30],[50,6],[20,-50]],'#7a86a8');poly([[-50,-30],[20,-50],[50,6],[6,48],[-56,30]],'#8a96b8');eyes(0,-12,17,{gap:2.8,look:[0,.2],lid:.32,lidc:'#7a86a8',shut:undefined});mouth(0,34,38,{smile:-.1,c:'#1b1b3a'});done()}else{glow(960,560,150,'#fff3c0',.9);dot(960,560,62,'#fff6d8')}
  // Nóng ghé châm lửa cục sắt mà không ăn thua
  const v=s.on('sắt thì dừng',.6,-.35,outBack);if(v>0){const q=lanh;nong(lerp(2100,1330,v),850,.95*(1-.22*q),{look:[-.9,-.5],go:q<.3?1:0,mood:q>.4?1:-.4});if(q>.4)for(let i=0;i<3;i++){const p=frac(s.t*.9+i/3);oval(1290+i*42,650-p*80,8,13,alpha('#8fd8ff',1-p))}
    for(let i=0;i<5;i++){const u=s.t-s.at('sắt thì dừng')-.55-i*.4;if(u>0&&u<.5&&q<.9){const p=u/.5;glow(lerp(1210,1080,p),lerp(700,590,p),60*(1-p*.5),'#ffb52a',.9);dot(lerp(1210,1080,p),lerp(700,590,p),18*(1-p*.4),'#fff3a0');if(p>.8)burst(1075,590,(p-.8),{r:70,n:8,size:9})}}}
  done();tag(500,880,'SẮT',{p:s.on('sắt thì dừng',.35),size:92,b:'#2a3560',c:'#dfe6fb'});tag(1520,170,'NĂNG LƯỢNG: 0',{p:s.on('năng lượng nữa',.4,.3),size:58,b:'#c9213f'});vignette(.35)})
},
'sap-loi'(s){
  const kt=s.at('kết thúc')-.1,u=s.t-kt,sg=s.at('Chỉ trong vòng'),v=s.t-sg,ts=s.at('sập xuống')-.05,w=s.t-ts;
  if(w<0){const run=seg(s.t,sg-.1,ts,inCubic),dap=u>0?exp(-4*u):0;bg(mix('#3a0a4e','#0a0626',run),mix('#c2283a','#2a0a4e',run),mix('#ff9a3a','#8a1f5a',run));rays(960,560,{n:20,a:.14,c:'#ffd08a',sp:.02+.2*run});
    const [kx,ky]=shake(26*dap+20*run);camera(960+kx,540+ky,1.02+.35*run,.12*run);
    // Nặng thắng: đập tay Nóng xuống, mặt bàn (ngôi sao) vỡ
    const go=u>0?1:0,ng=go?outBack(u/.22):.12*sin(s.t*13),L=1-run;
    const G=(x,y,rr,f)=>{at(lerp(x,960,run),lerp(y,560,run),run*rr,max(.03,1-run*.97));f();done()};
    for(let i=0;i<14;i++){const a=PI+(i+.5)/14*PI,dd=560+60*rand(i),xx=960+cos(a)*dd,yy=1050+sin(a)*dd*.62;G(xx,yy+(go?-60*dap*rand(i):0),4*(rand(i)-.5),()=>{const sz=150;poly([[-sz*.6,-sz*.4],[sz*.5,-sz*.55],[sz*.7,sz*.4],[-sz*.3,sz*.6]],i%2?'#d81f35':'#f2452f');poly([[-sz*.4,-sz*.25],[sz*.35,-sz*.38],[sz*.2,0],[-sz*.3,sz*.1]],'#ff9a4a')})}
    if(run<.7)G(960,1190,0,()=>{sao(0,0,420,'do',{seed:9,loops:0,halo:1.1})});
    if(go)for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.42;g.beginPath();g.moveTo(960,800);g.lineTo(960+cos(a)*120,820-sin(a)*60);g.lineTo(960+cos(a+.12)*330*L,880-sin(a)*120*L);pen('#3a0a2a',14*L)}
    G(530,850,-2,()=>nang(0,0,1.25,{look:[.9,.3],go:1,mood:-1}));G(1390,850,2.4,()=>nong(0,0,go?.85:1.2,{look:[-.9,.4],go:go?0:1,mood:go?1:-1}));
    if(run<.6){const hx=lerp(960,1130,ng),hy=lerp(560,770,ng);limb(690,650,hx-20,hy,240,240,-1,'#3a2a9c',74*L+1);limb(1290,740,hx+20,hy,190,190,go?-1:1,'#ff7a1f',60*L+1);dot(hx,hy,62*L,'#5a48cc');for(let i=0;i<4;i++)oval(hx-36+i*24,hy-22,15*L,25*L,'#7a68e8');if(go){shock(hx,hy,u,{r:700,c:'#fff3c0',w:60});burst(hx,hy,u,{r:480,n:30})}}
    if(run>0){for(let i=0;i<70;i++){const a=rand(i)*TAU,q=frac(rand(i+4)-s.t*2.2),d=60+1400*q;line(960+cos(a+.3*q)*d,560+sin(a+.3*q)*d,960+cos(a+.3*q+.03)*(d+240*q+30),560+sin(a+.3*q+.03)*(d+240*q+30),['#ff8a4a','#ffe08a','#c08aff'][i%3],8*run)}glow(960,560,500*run,'#ffffff',.9*run)}
    done()}
  else{bg('#04020f','#0a0626');const k=outCubic(w/.5);for(let i=0;i<5;i++){const q=clamp(w/.45-i*.09);if(q>0&&q<1)ring(960,540,1200*(1-q)+14,i%2?'#ff8a4a':'#8fd8ff',26*(1-q)+3)}
    stars({n:50,a:.25+.2*seg(w,.6,1.4),seed:3});const z=1+.18*sin(w*24)*exp(-2*w);glow(960,540,lerp(700,330,k),'#bfe0ff',.9);glow(960,540,120*z,'#ffffff',1);dot(960,540,34*z,'#ffffff');spark(960,540,130*z*(.8+.2*sin(w*9)),'#dff0ff');for(let i=0;i<3;i++)ring(960,540,90+60*i+14*sin(w*5+i),alpha('#8fc8ff',.5-.14*i),4,w*3+i,w*3+i+3.6)}
},
'vi-khuan'(s){
  const c1=s.on('Vậy mà',.5,.25,inOut),t0=s.at('Trong con hẻm'),vao=s.on('Trong con hẻm',.6,.35,inOut);
  doi(c1,()=>doi(vao,()=>{ // sao nơ-tron nằm gọn cạnh thành phố
    bg('#070326','#1a0f56','#4a1f8c');stars({n:150,seed:8});camera(960,540,1+.04*s.p);const xo=s.t*5;g.save();g.translate(960,430);g.rotate(.5);for(const d of[-1,1])poly([[0,0],[d*1500,-170-50*sin(xo)],[d*1500,170+50*sin(xo)]],'#8fd8ff55');g.restore();glow(960,430,560,'#8fc8ff',.9);
    at(960,430,.5);for(let i=0;i<4;i++)for(const d of[-1,1]){g.beginPath();g.ellipse(d*(170+i*60),0,170+i*60,(120+i*66),0,0,TAU);pen(alpha('#b8e4ff',.6-.12*i),6)}done();
    sphere(960,430,250,'#e4f3ff',{atmo:'#8fd8ff',sh:'#7aa0e8',draw(R){for(let i=0;i<9;i++){const x=(frac(i/9+s.t*.7)-.5)*2.4*R;oval(x,(rand(i)-.5)*1.4*R,R*.16,R*.05,'#a8ccff')}}});mat(960,430,250,{k:.14,look:[.3*sin(s.t*3),.5],smile:.6,mood:.3,c:'#1a2a6a'});
    maiNha(980,'#1a1050',3);maiNha(1080,'#0d0730',8);ruler(710,740,500,'20 km',{p:s.on('hai mươi',.5)*(1-s.on('Trong con hẻm',.25,.62)),size:72,up:false,c:'#ffe9a8'});tag(330,180,'SAO NEUTRON',{p:s.on('sao nơ tron',.4)*(1-s.on('Trong con hẻm',.25,.62)),size:62,b:'#1a3f9a'})
  },()=>{ // dưới kính hiển vi
    const u=s.t-t0,rt=s.at('nó bé hơn')-.05,h=s.t-rt,lun=h>0?outBack(h/.35):0;g.fillStyle='#04140c';g.fillRect(-W,-H,3*W,3*H);clip(()=>g.arc(960,540,740,0,TAU),()=>{bg('#0a5a3a','#2fa85a','#c8f07a');for(let i=0;i<24;i++){const x=rand(i)*1920+20*sin(s.t*.6+i),y=rand(i+8)*760;g.save();fade(.35);blob(x,y,50+80*rand(i+3),i%2?'#7ae08a':'#1f8a4a',{seed:i});g.restore()}
      for(let i=0;i<5;i++)bacteria(300+i*330+30*sin(s.t*.7+i),180+90*(i%2)+16*sin(s.t+i),.62,{c:['#ff8ab0','#8ad8ff','#ffc84a'][i%3],rot:(rand(i)-.5)*1.4,seed:i});
      // sàn mềm bị hạt trắng dằn võng
      const X=1010,F=x=>760+170*lun*exp(-pow((x-X)/210,2));g.beginPath();g.moveTo(0,1200);for(let x=0;x<=1920;x+=20)g.lineTo(x,F(x));g.lineTo(1920,1200);g.closePath();fill('#0d6a4a');g.beginPath();for(let x=0;x<=1920;x+=20)x?g.lineTo(x,F(x)):g.moveTo(x,F(x));pen('#b8f58a',16);for(let i=0;i<16;i++){const x=200+i*100;dot(x,F(x)+60+70*rand(i),14+14*rand(i+2),'#0a5540')}
      const tr=h>0?seg(h,.15,.9,inOut):0,vx=lerp(600,700,tr);vi(vx,F(vx)-112+20*tr,1,{rot:.02*sin(s.t*2)+.34*tr,look:h>-.3?[1,h>0?.4:-.8]:[.2,.1],mood:h>0?1:0,open:h>0?.6:.1});
      const by=h>0?F(X)-11:lerp(-200,749,inCubic(clamp((h+.5)/.5)));glow(X,by,150,'#ffffff',1);if(h<0)line(X,by-260,X,by,'#ffffffaa',9);dot(X,by,10,'#ffffff');spark(X,by,44,'#ffffff');shock(X,760,h,{r:420,c:'#ffffff',dur:.6});burst(X,740,h,{r:260,n:16,c:['#d8ffb0','#fff']});
    });ring(960,540,748,'#0a2418',40);ring(960,540,772,'#d8a84a',14);callout(1400,560,X_(1010)+18,900,'BÉ HƠN VI KHUẨN',{p:s.on('một con vi khuẩn',.5,.35)*(1-s.on('Vậy mà',.25,.5)),size:46,b:'#0a3a2a'})
  }),()=>{ // cân: hạt trắng kéo tụt đĩa, hòn bi bay lên
    const u=s.t-s.at('nặng hơn')+.1,n=u>0?outBack(clamp(u/.35)):-.05*sin(s.t*3);bg('#1a1a6a','#7a3fc0','#ff9ab0');rays(960,460,{n:18,a:.13,c:'#fff',sp:.02});const [kx,ky]=shake(u>.1?16*exp(-5*(u-.1)):0);camera(960+kx,540+ky,1.03);box(-100,930,2120,300,'#3a1f7a');box(-100,930,2120,20,'#8a6af0');
    path('M900 940L940 330H980L1020 940Z','#e8a02a');path('M960 330H980L1020 940H970Z','#b8701a');dot(960,320,44,'#ffcf4a');at(960,320,-.24*n);box(-560,-16,1120,32,'#ffcf4a',16);box(-560,4,1120,12,'#d8901f',6);done();
    const E=d=>[960+d*540*cos(.24*n),320-d*540*sin(.24*n)];for(const d of[-1,1]){const [ex,ey]=E(d);line(ex,ey,ex-150,ey+330,'#fff3c0',6);line(ex,ey,ex+150,ey+330,'#fff3c0',6);path(`M${ex-190} ${ey+326}H${ex+190}C${ex+150} ${ey+410} ${ex-150} ${ey+410} ${ex-190} ${ey+326}Z`,'#d8901f');box(ex-196,ey+314,392,24,'#ffe08a',12)}
    const [lx,ly]=E(-1),[rx,ry]=E(1);glow(lx,ly+300,220,'#ffffff',1);dot(lx,ly+304,9,'#ffffff');spark(lx,ly+302,46+8*sin(s.t*9),'#ffffff');const nh=u>.1?nay(u-.1,[[.5,110],[.34,46],[.2,14]]):0;bi(rx,ry+314-104-nh,104,{rot:u>0?u*2*exp(-u):0,face:(x,y,r)=>mat(x,y,r,{k:.2,look:[-.9,.6],mood:1,open:.55,smile:.1,c:'#7a2a0a'})});if(u>.05&&n>0)burst(lx,ly+330,u-.05,{r:300,n:18});tag(lx+0,ly+470,'SAO NEUTRON',{p:c1,size:42,b:'#1a3f9a'});done()
  })
},
'no-tung'(s){
  const t0=s.at('nổ tung')-.12,u=s.t-t0,sau=s.on('thành khí',1.0,.2,inOut),sinh=s.at('ngôi sao đời sau')-.1;
  bg('#0a0a3a','#0f3a6a','#0d7a8a');stars({n:150,seed:17});
  if(u<0){const k=clamp(s.t/t0),[kx,ky]=shake(10*k);camera(960+kx,540+ky,1.05);const R=430*(1+.03*sin(s.t*30)*k);saoMo(960,540,R,{seed:4,spin:.02,face:(x,y,r)=>mat(x,y,r,{k:.12,look:[0,0],mood:1,smile:-.4,open:.2+.5*k})});for(let i=0;i<9;i++){const a=i/9*TAU+.2,L=R*lerp(.44,.97,k);poly([[960+cos(a)*R*.42,540+sin(a)*R*.42],[960+cos(a+.07)*L,540+sin(a+.07)*L],[960+cos(a-.02)*L*1.02,540+sin(a-.02)*L*1.02]],'#fff6d0')}done()}
  else{const e=outCubic(u/2.4),[kx,ky]=shake(24*exp(-3*u));camera(960+kx,540+ky,lerp(1.12,1,e));
    const C=['#0f8a9a','#1fc0b8','#f2355a','#ff6a2a','#ffa52a','#ffe07a'];C.forEach((c,i)=>{const k=1-i*.145,R=lerp(200,1080,e)*k*(1-.0*sau),n=15-i;g.save();fade(1-sau*.72);smoothPts(Array.from({length:n*4},(_,j)=>{const a=j/(n*4)*TAU+i*.3+u*.03*(i%2?1:-1),q=R*(1+(j%4===0?.17:j%4===2?-.09:.02)*(1+.4*sin(i+j))+.02*sin(u*2+j));return[960+cos(a)*q,540+sin(a)*q*.84]}));fill(c);g.restore()});
    for(let i=0;i<30;i++){const a=rand(i)*TAU,d=lerp(150,1250,e)*(.35+.75*rand(i+5)),x=960+cos(a)*d,y=540+sin(a)*d*.84;g.save();fade(1-sau*.6);line(x-cos(a)*130*(1-e*.6),y-sin(a)*110*(1-e*.6),x,y,'#fff3c0aa',9);dot(x,y,9+12*rand(i+2),i%3?'#ffe27a':'#ffffff');g.restore()}
    glow(960,540,460*(1-e*.6),'#ffffff',1);dot(960,540,9,'#ffffff');spark(960,540,40+8*sin(s.t*9),'#ffffff');
    // khí cuộn thành tinh vân con, trong đó sao mới bật sáng
    if(sau>0){const T_=[[380,330,1.25,'#1fa8a8',2],[1500,300,1.35,'#e8456a',5],[1130,860,1.45,'#ff8a3a',8],[330,850,1.05,'#c23a8a',11],[1690,790,1.0,'#2f8ad8',14]];T_.forEach(([x,y,z,c,sd],i)=>{g.save();fade(sau);at(lerp(960,x,lerp(.55,1,sau)),lerp(540,y,lerp(.55,1,sau)),lerp(1.2,0,sau));mayCuon(0,0,z,c,{seed:sd,rot:(rand(sd)-.5)*.8});ring(0,0,70*z,alpha(lite(c,.45),.8),12,s.t+i,s.t+i+4);done();g.restore();const b=outBack((s.t-sinh-i*.17)/.4);if(b>0){const r=[64,74,84,52,50][i];glow(x,y,r*4*b,'#fff0a0',.7);if(i===2)bi(x,y,r*b,{rot:s.t});else sao(x,y,r*b,['vang','xanh','vang','do','trang'][i],{seed:sd,loops:0,face:(X,Y,q)=>mat(X,Y,q,{k:.2,look:[.4,0],smile:.9,open:.2})});burst(x,y,s.t-sinh-i*.17,{r:170,n:12,size:10})}})}
    done()}
  flash(u,.14,1);vignette(.25)
},
'hem-sang'(s){
  const c1=s.on('Quả bóng yoga',.55,.3,inOut);
  doi(c1,()=>{ // khoảng trống cuối hẻm nơi từng có tòa nhà bảy tầng
    const k=s.on('Tòa nhà bảy tầng',1.6,.4,inOut);camera(lerp(960,960,k),lerp(600,300,k),lerp(1.12,1.0,k));troi('sang');for(let i=0;i<4;i++){break}
    for(let i=0;i<5;i++){const u=s.t*.7+i*1.3,x=560+((u*170)%900),y=60+i*46+18*sin(u*2);curve(x-22,y-8-7*sin(s.t*9+i),x-8,y-12,x,y,'#4a4a80',5);curve(x+22,y-8-7*sin(s.t*9+i),x+8,y-12,x,y,'#4a4a80',5)}
    hem('sang',{rung:.05});for(let i=0;i<22;i++){const q=frac(rand(i)+s.t*.13),x=200+1500*rand(i+5)+60*sin(s.t+i),y=-260+1350*q;at(x,y,s.t*1.4+i);path('M0-13C13-13 15 4 0 13C-15 4-13-13 0-13Z',i%2?'#ff5a9a':'#ff9ac0');done()}
    {const a=s.on('Tòa nhà bảy tầng',.6)*(1-.75*s.on('không còn',.6));if(a>0){g.save();fade(a);dot(960,130,385,'#ffffff2e');g.setLineDash([30,26]);ring(960,130,385,'#ffffff',10);g.setLineDash([]);g.restore()}}
    for(const d of[-1,1]){const [x,y]=p3(d*985,-120,2.6);g.save();fade(.35);oval(x,y,34,120,'#8a4a5a');g.restore()}
    meo(960,930,1.5,{look:[0,-1],dau:.05*sin(s.t*1.3)});folk(0,380,1010,1.9,{c:{...BA},look:[.8,.5],smile:.8,rh:[60+16*sin(s.t*3),-34],lh:[44+16*sin(s.t*3),-70],hat(){},hold(){at(0,0,.35+.12*sin(s.t*3));line(0,-70,0,96,'#c98a4a',8);poly([[-12,84],[12,84],[34,150],[-34,150]],'#e8c04a');done()}});done();leafy(1900,1130,1.4,-.45,{a:'#1a8a70',b:'#7ccf60'});tag(1480,250,'7 TẦNG?',{p:s.on('không còn',.4)*.0,size:60})
  },()=>{ // dấu phấn quanh chỗ quả bóng từng nằm
    const u=s.t-s.at('Quả bóng yoga');camera(960,lerp(700,730,clamp(u/3)),lerp(1.3,1.42,clamp(u/3)));troi('sang');hem('sang',{rung:.05,phoi:1});g.save();fade(.25);poly([[1100,520],[1500,520],[1300,1100],[420,1100]],'#fff6c0');g.restore();g.setLineDash([34,20]);g.beginPath();g.ellipse(960,810,330,96,0,0,TAU);pen('#ffffff',13);g.setLineDash([]);softShadow(960,810,310,90,.2);
    // cân đĩa bẹp còn nằm lại, cánh hoa rơi vào giữa vòng
    at(960,790,-.05,.85);oval(0,20,190,44,'#8a5a8a');oval(0,4,184,40,'#c9d0ee');oval(0,0,130,24,'#a8b0d8');dot(120,40,34,'#ffffff');ring(120,40,32,'#5a4a8a',6);line(120,40,120+26*cos(-2.4+.5*sin(s.t*8)*exp(-u)),40+26*sin(-2.4),'#ff4a5a',6);done();
    meo(lerp(1560,1290,seg(u,-.1,1)),850,1.35,{dir:-1,look:[.9,.4],dau:.12*sin(s.t*2)});for(let i=0;i<12;i++){const q=frac(rand(i)+s.t*.22),x=300+1300*rand(i+5)+60*sin(s.t+i),y=-40+1000*q;at(x,y,s.t*1.6+i,1.7);path('M0-13C13-13 15 4 0 13C-15 4-13-13 0-13Z',i%2?'#ff5a9a':'#ff8ab8');done()}
    dep(560,930,.34,.2,'#5ad0c0');dep(680,960,.34,-.1,'#5ad0c0');done();vignette(.15)
  })
},
'con-sang'(s){
  const ra=seg(s.t,-.1,.8,outBack),tua=seg(s.t,s.at('Khi hòn bi')-.2,s.at('nó vẫn sẽ')+.3,clamp),c1=s.on('Khi hòn bi',.5,.3,inOut);
  // nền tua nhanh: hẻm qua các buổi, rồi đồi, núi, băng, sa mạc, đêm sao
  const nenHem=()=>{const ks=['sang','trua','chieu','toi'],i=floor(s.t*2.6)%4;troi(ks[c1>0?i:3]);hem(ks[c1>0?i:3],{rung:.2})};
  const D=[['#6fc6d8','#fff0b0','#3fae6a','#1f8a6a'],['#ff9a6a','#ffe08a','#d8743a','#a8482f'],['#8fd8f0','#f4fbff','#dff2ff','#a8cbe8'],['#c23a8a','#ffb06a','#8a2f7a','#5a1a5e'],['#1a1a6a','#5a3fb0','#2a2470','#14103f']];
  const canh=(i)=>{const c=D[i];bg(c[0],c[1]);if(i===4)stars({n:200,a:1,seed:4});peaks(760,c[2],{n:6,h:330,seed:i*4+2,snow:i===2||i===0?'#ffffff':null,dx:s.t*20});hills(850,c[3],{seed:i+3,amp:46});if(i===0)for(let j=0;j<8;j++)tree(120+j*250,900,.8,{seed:j,kind:j%2?'pine':'round'});if(i===1)for(let j=0;j<6;j++)rock(200+j*320,940,60,{c:'#8a3a2a',seed:j});};
  if(c1<=0)nenHem();else{const q=tua*5.6,i=min(4,floor(q));doi(c1,nenHem,()=>{canh(i)})}
  // Mặt Trời của chúng ta: phồng đỏ rồi tắt
  if(c1>0){const p1=s.on('phồng lên',.75,.35,inOut),p2=s.on('rồi tắt',.6,.1,inCubic),R=lerp(lerp(74,330,p1),13,p2),pal=s_mixPal(s_mixPal(SAO.vang,SAO.do,p1),SAO.trang,p2),x=1440,y=360;g.save();fade(c1);if(p1<.05)bi(x,y,74,{rot:s.t*3});else{if(p2>0&&p2<1)for(let i=0;i<4;i++)ring(x,y,330+i*70*p2+260*p2,alpha(['#ff8a9a','#ffd08a','#8fe8e0','#c0a8ff'][i],.6*(1-p2)),18);sao(x,y,R,pal,{seed:2,halo:lerp(1.6,1.6,p2),face:p2<.4?(a,b,r)=>mat(a,b,r,{k:.15,look:[-.7,.4],mood:p2>0?1:.4,open:.2,smile:.5}):undefined})}if(p2>=1){ring(x,y,60+10*sin(s.t*3),'#ffffff55',3)}g.restore()}
  // Đom mở túi; hạt vừng không đổi, giữ nguyên chỗ
  const vx=lerp(565,800,ra),vy=lerp(850,470,ra)+8*sin(s.t*2);rays(vx,vy,{n:16,a:.16,c:'#ffb0a0',r:2200,sp:.03});vung(vx,vy,lerp(.3,1.75,ra),{look:c1>.3?[.8,-.1]:[-.3,.4],smile:.9,gl:1.1,open:.12});
  dom(430,690,1.75,{look:[.8,-.7],smile:1,open:.3,glow:.95,rh:[96,-40+8*sin(s.t*3)],lh:[-78,70],hat:tui({mo:1,gl:.9*(1-ra*.5)})});
  tag(1010,760,'VẪN SÁNG',{p:s.on('vẫn sẽ sáng',.4),size:70,b:'#c9213f'});vignette(.2)
},
'long-ban-tay'(s){
  const c1=s.on('Mặt Trời rồi',.5,.25,inOut),c2=s.on('Còn hôm nay',.55,.25,inOut),t2=s.at('Còn hôm nay');
  const A=()=>{ // phồng to thì loãng, và vội
    const k=seg(s.t,-.1,s.at('phải vội')+.1),R=lerp(260,760,k),v=s.on('phải vội',1.4,.1,inOut);bg('#2a0a5e','#8a1f8c','#ff6a5a');stars({n:140,seed:5});for(let i=0;i<5;i++)ring(960,540,(R+90+i*90)*(1+.02*sin(s.t*2+i)),alpha('#ffb0a0',.32-.05*i),10);
    g.save();fade(lerp(1,.42,k)*(1-.75*v));saoMo(960,540,R*(1-.1*v),{seed:4,spin:.03});g.restore();g.save();fade(1-.6*v);mat(960,520,R*.8,{k:.13,look:[.6*sin(s.t*2),.2],smile:.6,mood:.8,open:.2});g.restore();
    for(let i=0;i<40;i++){const a=rand(i)*TAU,q=R*sqrt(rand(i+6))*(1+.5*v);hat(960+cos(a+s.t*.1)*q,540+sin(a+s.t*.1)*q,16+12*rand(i+2),{c:i%2?'#ffb04a':'#ff7a5a',look:[cos(a),sin(a)]})}
    // đồng hồ cát: cát chảy sắp cạn
    at(1660,770,.05*sin(s.t*3));const ca=clamp(s.t/4.2);for(const y of[-230,206])box(-140,y,280,34,'#8a3f1a',10);path('M-112-196H112C112-90 26-40 20 0C26 40 112 100 112 206H-112C-112 100-26 40-20 0C-26-40-112-90-112-196Z','#d8f6ffaa');clip(()=>{g.rect(-120,lerp(-150,-20,ca),240,200)},()=>path('M-100-196H100C100-92 18-40 0-4C-18-40-100-92-100-196Z','#ffc42e'));path(`M${-96*ca-6} 204Q0 ${204-190*ca} ${96*ca+6} 204Z`,'#ffc42e');line(0,-6,0,200,'#ffc42e',7);done();vignette(.3)};
  const B=()=>{ // Mặt Trời cũng xếp hàng, đỏ mặt, xem đồng hồ
    const u=s.t-s.at('Mặt Trời rồi'),k=s.on('tới lượt',.6,.2);bg('#ff8a5a','#ffc26a','#fff0b0');rays(960,520,{n:20,a:.18,c:'#ffffff',sp:.02});hills(860,'#e8603f',{seed:3});hills(960,'#b8304a',{seed:8});const px=s.hit('tới lượt')+.75,R=lerp(270,330,k),SX=lerp(1330,960,seg(px,.25,.95,outBack));if(px<0)sao(470,520,300*(1+.015*sin(s.t*30)),'do',{seed:6,loops:5,halo:1.4,face:(x,y,r)=>mat(x,y,r,{k:.16,look:[.8,.1],mood:1,smile:-.2,open:.3})});else{puff(470,520,px,{r:330,c:'#ffd9c0',dur:1.1});burst(470,520,px,{r:520,n:30,c:['#ff5a4a','#ffb04a','#fff']})}sao(SX,520,R,s_mixPal(SAO.vang,SAO.cam,k*.8),{seed:2,loops:5,face:(x,y,r)=>mat(x,y,r,{k:.17,look:px<.5?[-.9,.1]:[.1,.1],mood:.9,smile:.1,open:.25+.3*k})})};
  const C=()=>{ // bàn tay em bé trong nắng sớm; rồi giơ hòn bi lên trùng khít Mặt Trời thật
    const u=s.t-t2,g1=s.at('nằm gọn')-.1,tb=s.at('lòng bàn tay'),kep=seg(s.t,tb+.5,tb+.95,outCubic),nang_=seg(s.t,tb+.95,tb+1.9,inOut),k=seg(u,-.3,s.d-t2);
    camera(960,lerp(560,455,nang_),lerp(1.22,1.0,seg(u,-.3,2.4))+.3*nang_);troi('sang');const sx=960,sy=330;glow(sx,sy,900,'#fff6c0',.7+.3*nang_);hem('sang',{rung:.04});glow(sx,sy,560,'#ffe89a',.8);rays(sx,sy,{n:22,a:.12+.16*nang_,c:'#fffbe0',sp:.008,r:1500});sun(sx,sy,96,{halo:2.6});
    meo(1500,990,1.3,{dir:-1,look:[.7,-.6]});folk(3,360-560*nang_,1000,1.5,{dir:nang_>.02?-1:1,pose:nang_>.02?'walk':'stand',look:[.8,-.4],smile:.9,rh:[62,-130+8*sin(s.t*3)]});
    const py=lerp(740,1500,nang_)+6*sin(s.t*1.6),lan=nay(s.t-g1,[[.4,46],[.26,16]]);
    longTay(960,py+60,.92);const bx=960+lerp(26*sin(u*2.1)*exp(-.4*max(0,u)),0,nang_),by=lerp(730+6*sin(s.t*1.6)-lan,sy,nang_),r=lerp(128,102,nang_);softShadow(960,py+70,130*(1-.5*nang_),34,.4*(1-nang_));
    if(nang_>0){ring(sx,sy,r+lerp(90,24,nang_),alpha('#ffffff',nang_*.9),8);for(let i=0;i<16;i++){const a=i/16*TAU+s.t*.15;line(sx+cos(a)*(r+46),sy+sin(a)*(r+46),sx+cos(a)*(r+46+(50+26*(i%2))*nang_),sy+sin(a)*(r+46+(50+26*(i%2))*nang_),'#fffbe0',9*nang_+.1)}}
    if(kep>0)ngonTay(bx-r-560*(1-kep),by+300*(1-kep),-1,.85);bi(bx,by,r,{rot:-.4+u*.25,gl:1.1});if(kep>0)ngonTay(bx+r+560*(1-kep),by+300*(1-kep),1,.85);motes(30,{c:'#fff6c0',a:.8,dy:-.02});done();leafy(-10,1120,1.3,.45,{a:'#1a8a70',b:'#7ccf60'});leafy(1930,1120,1.3,-.45,{a:'#1a8a70',b:'#7ccf60'})};
  doi(c2,()=>doi(c1,A,B),C)
}
});
const X_=x=>x;

})();
