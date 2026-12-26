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
// VẬT VÀ NHÂN VẬT RIÊNG: kiến, voi, chuột, Tí, máy đổi cỡ, giọt nước, khối đường, sổ, gọng vó, phòng.
const VANG='#ffcf3a',CAM='#ff9a2e',NGOC='#16b8a2',NGOCD='#0a6470',HONG='#ff4f86',HONGD='#b3175f',MUC='#24104f',KEM='#fff3d6';
const ve=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};      // path động, không lưu đệm
// ---- tô khối có mảng tối dưới phải và viền sáng trên trái ----
const el2=(x,y,a,b,r=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);return p},rr2=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const pt2=pts=>{const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
function khoiTo(p,c,d=14,o={}){const q=typeof p==='string'?new Path2D(p):p,{sh=dark(c,.27),rim=.38,rw=6,inner}=o;g.save();g.clip(q);g.fillStyle=sh;g.fillRect(-3000,-3000,6000,6000);g.save();g.translate(-d*.6,-d);g.fillStyle=c;g.fill(q);g.restore();if(inner)inner();
  if(rim){g.save();g.translate(3,4);g.strokeStyle=lite(c,rim);g.lineWidth=rw;g.globalAlpha*=.75;g.stroke(q);g.restore()}g.restore()}
function ong(p0,p1,p2,p3,w0,w1,c,o={}){const n=22,L=[],R=[],mid=[];for(let i=0;i<=n;i++){const k=i/n,q=1-k,f=j=>q*q*q*p0[j]+3*q*q*k*p1[j]+3*q*k*k*p2[j]+k*k*k*p3[j],d=j=>3*q*q*(p1[j]-p0[j])+6*q*k*(p2[j]-p1[j])+3*k*k*(p3[j]-p2[j]);
    const X=f(0),Y=f(1),a=atan2(d(1),d(0)),w=lerp(w0,w1,k)/2;L.push([X+cos(a-PI/2)*w,Y+sin(a-PI/2)*w]);R.unshift([X+cos(a+PI/2)*w,Y+sin(a+PI/2)*w]);mid.push([X,Y,a,w])}
  khoiTo(pt2([...L,...R]),c,o.d??9);const e=mid[n];oval(e[0],e[1],e[3]*.42,e[3],dark(c,.18),e[2]);if(o.nhan)for(let i=3;i<n-1;i+=2){const m=mid[i];curve(m[0]+cos(m[2]-PI/2)*m[3]*.8,m[1]+sin(m[2]-PI/2)*m[3]*.8,m[0]+cos(m[2])*7,m[1]+sin(m[2])*7,m[0]+cos(m[2]+PI/2)*m[3]*.75,m[1]+sin(m[2]+PI/2)*m[3]*.75,alpha(dark(c,.35),.55),4)}return e}
function matXoay(x,y,r){dot(x,y,r,'#fff');g.beginPath();for(let i=0;i<34;i++){const a=i*.42+T*5,q=r*.85*i/34;i?g.lineTo(x+cos(a)*q,y+sin(a)*q):g.moveTo(x,y)}pen(MUC,r*.16)}
function van(x,y,r=0,c='#ffd23f'){at(x,y,r);box(-9,-26,18,28,dark(c,.25),4);box(-15,-36,30,14,c,5);done()}        // van bơm hơi của hình nộm
function mieng(x,y,r=0,c='#ffd23f',s=1){at(x,y,r,s);box(-26,-22,52,44,c,8);for(let i=-1;i<=1;i++){line(-34,i*13,-20,i*13,MUC,4);line(20,i*13,34,i*13,MUC,4)}done()}
// ---- KIẾN. Gốc = mặt đất dưới ngực, nhìn sang phải, dài khoảng 470. flat 0..1 = xẹp ----
function kien(x,y,s=1,o={}){const {dir=1,flat:f=0,walk=0,t=T,look=[.4,0],mood=0,smile=.6,open=0,c='#ea4438',load,arms,nom=0,hd=0,dizzy,shut,bob=1,rot=0,shadow=1,swim=0}=o,D=dark(c,.34),D2=dark(c,.5);
  at(x,y,rot,s*dir,s);if(shadow)softShadow(-10,4,250*(1+.3*f),26,.34*shadow);const up=bob*(walk?5*sin(t*walk*TAU*2):3*sin(t*2.3))*(1-f),hy=-104+f*82-up;
  const chan=(i,far)=>{const hx=[-34,8,48][i]+(far?10:0),ph=t*(walk||1)*TAU+(i%2?PI:0)+(far?PI:0),fx0=[-165,-6-120*f,150][i]+(far?26:0);let fx=fx0*(1+.62*f)+(walk?34*cos(ph):0),fy=(far?-16:0)+(walk?min(0,sin(ph))*34:0);
    if(swim){fx=fx0*.92+20*sin(t*9+i*2+far);fy=-20+18*cos(t*8+i*1.7+far*2)}
    if(arms&&i===2){[fx,fy]=arms[far?1:0]}const left=fx<hx-10,b=limbKien(hx,hy+4,fx,fy,102,128,(arms&&i===2)?1:left?1:-1,far?D2:D,far?19:22);dot(b[0],b[1],far?10:12,far?D2:D)};
  for(let i=0;i<3;i++)chan(i,1);
  at(0,-45+f*42-up,0,1+.2*f,1-.5*f);g.translate(0,45);
  khoiTo(el2(-158,-128,118,86,.16),c,20,{inner(){for(let i=0;i<3;i++){g.save();fade(.34);g.beginPath();g.ellipse(-120+i*-46,-124-i*4,30,120,.16,-1.3,1.3);pen(D,15);g.restore()}}});
  oval(-205,-168,34,16,'#ffffff66',-.45);khoiTo(el2(-52,-112,25,32,.1),D,8);khoiTo(el2(10,-126,76,50,-.1),c,14);oval(-14,-150,24,9,'#ffffff55',-.2);
  if(nom){van(-262,-150,-1.2);mieng(-150,-96,.2);g.setLineDash([12,12]);g.beginPath();g.ellipse(-158,-128,70,80,.16,-2.6,-.4);pen(alpha(D2,.7),4);g.setLineDash([])}
  // đầu
  at(78,-142,hd+.05*sin(t*2.1)*(1-f));g.translate(-78,142);const rau=(b,k)=>{const w=8*sin(t*3+k*2)*(1-f),d=f*70;g.beginPath();g.moveTo(b,-216);g.lineTo(b+30+k*10,-288+d+w);g.quadraticCurveTo(b+70+k*20,-300+d*1.5+w,b+108+k*26,-258+d*1.6+w*1.6);pen(k?D:D2,11);dot(b+108+k*26,-258+d*1.6+w*1.6,11,k?c:D)};rau(100,0);
  const ngam=.12*sin(t*5)*(load?0:1)+(open?.25*open:0);for(const k of[0,1]){at(196,-140,(k?1:-1)*(.12+ngam));path(k?'M-14 0C24-4 52 14 46 46C34 30 14 26-14 18Z':'M-14 0C24-34 60-22 62 8C44-6 18 0-14 12Z',k?D:D2);done()}
  khoiTo('M58-160C54-222 104-240 146-232C200-222 226-184 212-142C200-108 150-92 108-102C78-110 60-130 58-160Z',c,16);oval(100,-204,24,11,'#ffffff66',-.5);oval(196,-140,13,8,'#ffb08a88');rau(130,1);
  if(dizzy){matXoay(124,-172,25);matXoay(180,-174,22)}else eyes(152,-172,25,{gap:2.2,look,mood,shut:shut??blink(t,3),bc:MUC});mouth(156,-126,38,{smile,open});done();done();
  for(let i=0;i<3;i++)chan(i,0);if(load){g.save();g.translate(0,-up);load();g.restore()}done()}
function limbKien(x,y,u,v,A,B,bend,c,w){const d0=hypot(u-x,v-y);if(d0>A+B-2){const k=d0/(A+B-4);A*=k;B*=k}return limb(x,y,u,v,A,B,bend,c,w)}
// ---- VOI. Gốc = mặt đất giữa thân, cao khoảng 440, dài khoảng 620. tai 0..1 = dang tai ----
function voi(x,y,s=1,o={}){const {dir=1,t=T,walk=0,look=[.4,.1],mood=0,smile=.8,open=0,c='#2cc0ae',tai=0,voi:vt,legs,nom=1,rot=0,shut,shadow=1,sq=0,hd=0,flap=1,tail=1,lanh=0}=o,C=mix(c,'#7fb4ff',lanh),D=dark(C,.22),E='#ff8db1';
  at(x,y,rot,s*dir*(1+sq*.5),s*(1-sq));if(shadow)softShadow(20,4,330,32,.34*shadow);
  const chan=(hx,i,far)=>{const ph=t*walk*TAU+[0,PI,PI,0][i],a=legs?legs[i]:walk?.24*cos(ph):0,lift=walk?min(0,sin(ph))*22:0,k=far?D:C;at(hx,-190,a);khoiTo(`M-40-10L-39 ${168+lift}Q-50 ${190+lift}-34 ${190+lift}H40Q54 ${190+lift} 42 ${166+lift}L40-10Z`,k,10);for(let q=0;q<3;q++){g.beginPath();g.ellipse(-16+q*23,188+lift,9,11,0,PI,TAU);fill(far?'#cfd6b8':'#fff0c2')}for(let q=0;q<2;q++)curve(-26,120+q*18+lift,0,128+q*18+lift,26,120+q*18+lift,alpha(dark(k,.35),.4),4);done()};
  const wt=.3*sin(t*3.1)*tail;at(-222,-300,wt);curve(0,0,-46,40,-40,112,D,15);path('M-54 100Q-40 170-22 104Z',MUC);done();
  chan(-88,0,1);chan(92,1,1);
  const fl=flap*.12*sin(t*3.3),taiVe=(ax,ay,near)=>{at(ax,ay,near?lerp(.06,.5,tai)+fl*.5:lerp(-.2,-.75,tai)-fl*.5,(near?1:-.82)*(lerp(.92,1.2,tai)+fl),near?lerp(1,1.1,tai):lerp(.9,1,tai));const e='M8-20C-40-92-150-104-186-22C-214 56-176 160-96 188C-44 204 6 150 14 80Z';khoiTo(e,near?C:D,12);path('M-6 0C-48-58-132-66-156-6C-176 54-146 132-92 152C-52 164-12 120-6 66Z',near?E:dark(E,.22));g.save();fade(.35);curve(-10,30,-80,0,-140,20,HONGD,6);curve(-10,40,-80,50,-134,86,HONGD,6);curve(-14,56,-60,90,-96,130,HONGD,5);g.restore();done()};
  khoiTo('M-226-170C-262-330-168-432-10-430C100-430 176-376 186-280C192-206 172-140 128-126L-190-124C-212-130-222-150-226-170Z',C,24,{inner(){g.save();fade(.3);oval(-30,-120,170,56,lite(C,.5));g.restore()}});
  g.save();fade(.45);for(let i=0;i<4;i++)curve(-190+i*30,-240-i*24,-176+i*30,-226-i*24,-160+i*30,-238-i*24,D,5);g.restore();oval(-120,-376,62,18,'#ffffff44',-.35);
  if(nom){van(-150,-388,-.45);mieng(-96,-236,-.2,'#ffcf3a',1.2);g.setLineDash([14,14]);curve(-30,-424,30,-280,-16,-128,alpha(D,.9),5);g.setLineDash([])}
  chan(-150,2,0);chan(44,3,0);
  at(150,-330,hd+.025*sin(t*1.9));g.translate(-150,330);taiVe(250,-392,0);
  const V=vt||[332+10*sin(t*1.7),-74+8*sin(t*2.3)],V1=o.voi1||[352,-250],V2=o.voi2||[300,-120];
  khoiTo('M104-330C100-428 178-474 250-456C318-440 342-384 332-322C324-262 286-224 226-222C160-220 108-256 104-330Z',C,20);oval(196,-432,40,16,'#ffffff55',-.25);
  g.save();mouth(222,-256,56,{smile,open,c:MUC});g.restore();
  path('M252-262C262-226 300-212 332-222C308-232 296-248 292-274Z','#fff6dc');path('M262-240C280-218 306-214 332-222C308-226 288-236 276-256Z','#e8d3a6');
  ong([292,-330],V1,V2,V,86,40,C,{nhan:1,d:10});if(o.cam){g.save();g.translate(V[0],V[1]);o.cam();g.restore()}
  oval(190,-300,20,12,'#ff7da399');eyes(238,-352,22,{gap:2.6,look,mood,shut:shut??blink(t,5),bc:MUC});taiVe(156,-372,1);done();done()}
// ---- CHUỘT. Gốc = mặt đất, dài khoảng 300 (chưa kể đuôi), cao khoảng 240 ----
function chuot(x,y,s=1,o={}){const {dir=1,t=T,walk=0,look=[.4,0],mood=0,smile=.7,open=0,c='#c77b4f',rh,lh,shut,nom=0,hot=0,shadow=1,rot=0,fat=0,tail=1}=o,C=mix(c,'#ff3b2f',hot*.7),D=dark(C,.24),E='#ff9db8';
  at(x,y,rot,s*dir,s);if(shadow)softShadow(0,3,170,18,.32);const w=12*sin(t*2.7)*tail;g.beginPath();g.moveTo(-130,-34);g.bezierCurveTo(-210,-10+w,-230,-90,-290,-70-w);pen(dark(E,.15),13);
  const ch=(fx,i,far)=>{const ph=t*walk*TAU+i*PI*.9;oval(fx+(walk?26*cos(ph):0),-10+(walk?min(0,sin(ph))*20:0),32,13,far?dark(E,.3):E)};ch(-70,0,1);ch(62,1,1);
  khoiTo(el2(104,-206,40,46,.3),D,8);oval(108,-202,25,30,dark(E,.18),.3);
  khoiTo(`M-146-60C-150-${150+60*fat}-70-${206+70*fat} 10-${190+60*fat}C60-226 150-206 186-140C206-112 214-96 206-88C196-74 150-66 130-58C110-10 60-4 0-4H-90C-126-4-146-24-146-60Z`,C,18,{inner(){g.save();fade(.85);path('M-90 8C-60-60 60-70 110-50L120 20Z','#ffe7cc');g.restore()}});oval(-60,-160,36,13,'#ffffff55',-.4);
  khoiTo(el2(58,-212,48,54,-.15),C,10);oval(60,-206,31,37,E,-.15);dot(208,-100,15,HONG);dot(204,-105,5,'#fff');for(let i=-1;i<=1;i++)curve(176,-92+i*8,210,-92+i*20,238,-96+i*30,alpha(MUC,.7),4);
  eyes(142,-134,17,{gap:2.7,look,mood,shut:shut??blink(t,8),bc:MUC});oval(122,-104,13,8,'#ff6f8f77');mouth(166,-88,28,{smile,open});if(open<.1){box(166,-84,12,13,'#fff',3)}
  if(nom){van(-104,-172,-.5);mieng(-30,-120,.12)}ch(-46,1,0);ch(86,0,0);
  for(const [h,k]of[[lh,D],[rh,C]])if(h){limb(74,-62,h[0],h[1],62,62,-1,k,20);dot(h[0],h[1],12,E)}done()}
// ---- TÍ: bạn tình nguyện. Gốc = mặt đất giữa hai chân, cao khoảng 440 ----
function ti(x,y,s=1,o={}){const {dir=1,t=T,walk=0,look=[.3,0],mood=0,smile=.7,open=0,lh,rh,lf,rf,rot=0,shadow=1,shut,hair=0,ao='#ff5f3c',lean=0,squash=0,dep=1,khan=0,ma=0}=o,SK='#ffbd8a',SD='#e58f63',TO='#2b1245';
  at(x,y,rot,s*dir*(1+squash*.4),s*(1-squash));if(shadow)softShadow(0,4,110,18,.34);const w=t*walk*TAU,up=walk?abs(sin(w))*9:3*sin(t*2.2),hy=-124-up;
  const ch=(d,F)=>{const q=w+(d>0?PI:0),fx=F?F[0]:walk?44*cos(q):d*30,fy=F?F[1]:walk?min(0,sin(q))*30-12:-12;limb(d*24,hy,fx,fy,60,60,F&&F[2]?F[2]:-1,d>0?SK:SD,30);at(fx,fy,F?F[3]||0:0);if(dep){box(-22,4,60,12,d>0?HONG:HONGD,6)}path('M-18-14H14Q36-10 38 2Q38 8 30 8H-18Q-24-2-18-14Z',d>0?SK:SD);if(dep)curve(2,6,14,-16,26,4,d>0?'#ffd23f':'#d99a1e',7);done()};
  ch(-1,lf);ch(1,rf);
  at(0,hy,lean);khoiTo('M-56-6L-60 44Q-58 54-44 54H-8L0 26L8 54H46Q60 54 60 44L56-6Z','#1b8f9c',8);
  const L=lh||[-92+(walk?34*sin(w):4*sin(t*2)),-14],R=rh||[92-(walk?34*sin(w):4*sin(t*2)),-14];
  const Lq=limb(-48,-106,L[0],L[1],58,58,1,SD,24);dot(Lq[0],Lq[1],16,SD);
  khoiTo('M-58 6C-66-70-60-130 0-132C60-130 66-70 58 6Q0 20-58 6Z',ao,12,{inner(){for(let i=0;i<3;i++)box(-80,-92+i*34,160,13,'#ffe9c4')}});box(-18,-150,36,34,SD,12);
  // đầu
  at(0,-150,.03*sin(t*1.8));const hh=(b,k)=>{const q=hair*40;ve(`M${b}-150Q${b-10+k*20-q*.4}-${206+q} ${b+20+k*26}-${212+q}Q${b+16+k*8}-190 ${b+26}-150Z`,TO)};
  khoiTo(el2(0,-88,102,96),TO,8,{rim:.15});khoiTo('M-86-84C-88-150 88-150 88-84C90-20 52 8 0 8C-52 8-88-20-86-84Z',SK,12);dot(-90,-66,17,SD);dot(92,-66,17,SK);
  path('M-94-92C-96-176-20-194 24-190C84-186 104-140 96-88C84-108 78-122 70-134C40-112-10-112-34-134C-52-122-74-112-94-92Z',TO);hh(-26,0);hh(0,1);curve(-50,-160,-20,-178,16,-176,'#5b3a86',7);
  oval(-54+ma*4,-34,20*(1+ma*.25),12*(1+ma*.6),'#ff6f6f88');oval(56-ma*4,-34,20*(1+ma*.25),12*(1+ma*.6),'#ff6f6f88');
  eyes(2,-66,19,{gap:3.5,look,mood,shut:shut??blink(t,2),bc:TO});mouth(2,-24,46,{smile,open});dot(2+look[0]*3,-44,6,SD);done();
  if(khan){path('M-64-132Q0-104 64-132L66-104Q0-76-66-104Z','#fff');path('M40-116L74-120L84-14L44-10Z','#fff');box(48,-46,34,9,HONG);box(47,-32,35,9,HONG)}
  const Rq=limb(48,-106,R[0],R[1],58,58,o.khuyu||-1,SK,24);dot(Rq[0],Rq[1],16,SK);if(o.cam){g.save();g.translate(Rq[0],Rq[1]);o.cam();g.restore()}done();done()}
// ---- KHỐI vuông nhìn chéo: (x,y) = tâm đáy, a = cạnh trên màn hình ----
function khoi(x,y,a,o={}){const {n=1,c='#ffffff',t1=lite(c,.2),l=dark(c,.1),r=dark(c,.26),grid=alpha(dark(c,.45),.45),face=0,hat=1,rot=0,k=[1,1,1],gw=max(2,a*.012)}=o,ux=a*.866,uy=a*.5;at(x,y,rot);
  const top=[[0,-a-uy*2],[ux,-a-uy],[0,-a],[-ux,-a-uy]],L=[[-ux,-uy],[0,0],[0,-a],[-ux,-a-uy]],R=[[ux,-uy],[0,0],[0,-a],[ux,-a-uy]];
  poly(L,l);poly(R,r);poly(top,t1);if(hat)for(let i=0;i<26;i++){const u=rand(i+3)*.9+.05,v=rand(i*3+1)*.9+.05,f=i%3,q=a*.02*(1+rand(i));if(f===0)dot((u-v)*ux,-a-uy*2+(u+v)*uy,q,'#ffffff');else dot((f===1?-1:1)*u*ux,-u*uy-v*a,q,f===1?lite(l,.7):lite(r,.45))}
  g.save();for(let i=1;i<n;i++){const u=i/n;line(-ux*u,-uy*u,-ux*u,-uy*u-a,grid,gw);line(-ux,-uy-a*u,0,-a*u,grid,gw);line(ux*u,-uy*u,ux*u,-uy*u-a,grid,gw);line(ux,-uy-a*u,0,-a*u,grid,gw);line(-ux*u,-a-uy*u,ux-ux*u,-a-uy-uy*u,grid,gw);line(ux*u,-a-uy*u,-ux+ux*u,-a-uy-uy*u,grid,gw)}g.restore();
  line(0,0,0,-a,lite(c,.6),max(2,a*.02));line(0,-a,-ux,-a-uy,lite(c,.6),max(2,a*.02));line(0,-a,ux,-a-uy,lite(c,.6),max(2,a*.02));
  if(face){g.save();g.transform(.866,.5,0,1,0,0);const q=a/200;at(-100*q,-104*q,0,q);eyes(0,-6,20,{gap:3,look:o.look||[.3,.2],mood:o.mood||0});mouth(0,38,40,{smile:o.smile??.8,open:o.open||0});done();g.restore()}done()}
// ---- XE TẢI, NHÀ ỐNG ----
function xeTai(x,y,s=1,o={}){const {rot=0,c=HONG,bl=0,t=T,eyeL=[0,0],shadow=1,mood=0}=o;at(x,y,rot,s);if(shadow)softShadow(0,4,330,24,.32);khoiTo(rr2(-300,-230,380,190,14),'#fff0cf',14);for(let i=0;i<6;i++)box(-280+i*60,-214,12,158,'#f3cf8e',4);box(-300,-148,380,26,c);khoiTo('M92-40V-190Q92-204 108-204H190Q210-204 222-186L262-126Q290-120 292-100V-40Z',c,12);path('M118-184H184Q196-184 202-174L228-130H118Z','#bff3ff');path('M118-184H150L128-130H118Z','#ffffff88');
  eyes(170,-152,13,{gap:2.6,look:eyeL,mood,bc:MUC});box(-306,-48,600,20,MUC,8);for(const X of[-210,-120,190]){dot(X,-32,38,MUC);dot(X,-32,18,'#ffd23f');dot(X,-32,7,MUC)}box(272,-88,24,22,bl?'#fff7a8':'#ffb52e',6);if(bl)glow(292,-78,110,'#ffe97a',.8*bl);done()}
function nhaOng(x,y,s=1,o={}){const {rot=0,c='#ffd86b',shadow=1}=o;at(x,y,rot,s);if(shadow)softShadow(0,4,170,20,.3);khoiTo(rr2(-130,-470,260,470,6),c,16);box(-150,-490,300,30,HONG,8);poly([[-120,-490],[0,-560],[120,-490]],HONG);poly([[0,-560],[120,-490],[20,-490]],dark(HONG,.2));for(let f=0;f<3;f++){const Y=-440+f*142;if(f<2){box(-90,Y,180,90,'#7a2b57',8);box(-82,Y+8,78,74,'#9ff0ff',4);box(4,Y+8,78,74,'#7fdcf2',4);box(-110,Y+92,220,14,'#fff',4);for(let i=0;i<9;i++)box(-104+i*25,Y+70,6,24,'#fff');dot(-70,Y+72,20,'#2fbf71');dot(70,Y+74,17,'#2fbf71')}else{box(-92,Y+6,184,150,'#16707d',6);for(let i=0;i<7;i++)line(-86+i*28,Y+12,-86+i*28,Y+152,'#0d4f5c',5);box(-120,Y-22,240,26,'#ff9a2e',6)}}done()}
// ---- MÁY ĐỔI CỠ. Gốc = tâm mặt bệ. can -1..1 (nhỏ..to). hx,hy = vị trí đầu phóng so với gốc ----
function may(x,y,s=1,o={}){const {can=0,t=T,hx=0,hy=-560,look=[0,.6],beam=0,bc='#fff4a3',shut,mood=0,smile=.6,open=0,part='all',tag:nh=1,tay=0,noi=''}=o,J='#13a893',V='#ffcf3a';at(x,y,0,s);
  if(part!=='front'){softShadow(-120,70,760,52,.4);
    // bệ
    khoiTo('M-350 0V46Q-350 92 0 96Q350 92 350 46V0Z',HONG,12);for(let i=0;i<11;i++){const a=PI*(i+.5)/11;dot(-cos(a)*338,30+sin(a)*36,10,frac(t*1.4+i/11)<.5?'#fff3a8':'#ffb52e')}oval(0,0,350,54,'#ff8db1');oval(0,-3,322,46,HONGD);oval(0,-3,250,34,'#d62a74');oval(0,-3,170,22,'#ff6b9a');
    // tủ điều khiển
    khoiTo(rr2(-760,-420,300,500,34),J,18);box(-736,-394,252,190,MUC,18);
    const cx=-610,cy=-238;g.save();g.lineCap='butt';ring(cx,cy,118,'#3b2170',26,PI*1.08,PI*1.92);ring(cx,cy,118,V,26,PI*1.5,PI*1.5+max(.001,can*.42*PI*max(0,sign1(can))));ring(cx,cy,118,'#6fe3ff',26,PI*1.5+min(-.001,can*.42*PI*max(0,-sign1(can))),PI*1.5);g.restore();for(let i=0;i<=8;i++){const a=PI*(1.08+i*.105);line(cx+cos(a)*92,cy+sin(a)*92,cx+cos(a)*(i%4?82:72),cy+sin(a)*(i%4?82:72),'#fff',5)}
    for(let i=0;i<3;i++){dot(-712+i*46,-150,15,[HONG,V,'#6fe3ff'][i]);dot(-716+i*46,-155,5,'#fff')}for(let i=0;i<5;i++)box(-560+0,-168+i*18,76,9,dark(J,.4),4);
    box(-736,-104,252,84,dark(J,.35),14);g.beginPath();for(let i=0;i<=40;i++)g.lineTo(-724+i*5.7,-62+(14+22*abs(can))*sin(i*.55+t*7)*sin(i*.21));pen('#8dffe0',5);box(-770,64,320,30,dark(J,.45),10);
    for(const q of[0,1])curve(-460,-20+q*34,-400,60+q*16,-330,40+q*10,q?V:'#6b2fa0',13);
    // cổ
    const nk=limb(-610,-420,hx-40,hy-70,390,390,1,dark(J,.3),52);limb(-610,-420,hx-40,hy-70,390,390,1,J,34);dot(-610,-420,42,V);dot(-610,-420,18,MUC);
    if(beam>0){const Q=vgrad(hy+60,0,alpha(bc,.85*beam),alpha(bc,.22*beam));poly([[hx-70,hy+60],[hx+70,hy+60],[330,0],[-330,0]],Q);for(let i=0;i<6;i++){const k=frac(i/6+t*1.3);g.save();fade(beam*(1-k)*.8);g.beginPath();g.ellipse(lerp(hx,0,k),lerp(hy+70,0,k),lerp(80,320,k),lerp(14,44,k),0,0,TAU);pen('#fff',6);g.restore()}}}
  if(part!=='back'){
    // cần gạt
    const a=-PI/2+can*.42*PI,px=-610,py=-238;line(px,py,px+cos(a)*176,py+sin(a)*176,'#0a5a60',26);line(px,py,px+cos(a)*176,py+sin(a)*176,'#dff9f0',15);dot(px,py,30,V);dot(px,py,13,MUC);dot(px+cos(a)*190,py+sin(a)*190,38,HONGD);dot(px+cos(a)*190-4,py+sin(a)*190-6,33,HONG);oval(px+cos(a)*190-14,py+sin(a)*190-18,11,7,'#ffffffaa',-.5);
    if(nh){text(-690,-226,'NHỎ',34,{c:'#8fe9ff',w:900});text(-526,-226,'TO',34,{c:V,w:900})}
    // đầu phóng có mắt
    at(hx,hy,.02*sin(t*2));khoiTo('M-52-6L-104 74Q0 104 104 74L52-6Z',V,12);oval(0,76,104,20,'#7a3b00');oval(0,78,86,14,beam>0?'#fffbe0':'#ffe58a');khoiTo(rr2(-128,-156,256,166,72),J,16);oval(-70,-128,34,12,'#ffffff66',-.3);box(-40,-190,80,40,dark(J,.3),12);for(const d of[-1,1]){dot(d*140,-74,26,dark(J,.35));dot(d*140,-74,14,V)}eyes(0,-84,38,{gap:2.7,look,mood,shut:shut??blink(t,11),bc:MUC});mouth(0,-28,46,{smile,open});done()}
  done()}
const sign1=v=>v<0?-1:v>0?1:0,canXY=(x,y,s,can)=>{const a=-PI/2+can*.42*PI;return[x+s*(-610+cos(a)*190),y+s*(-238+sin(a)*190)]};      // toạ độ nắm cần, để tay chạm đúng
// ---- GIỌT NƯỚC nằm trên mặt lá: (x,y) = điểm chạm đáy ----
function giot(x,y,r,o={}){const {t=T,w=.02,trong,c='#36c9f5',a=.62,lom=0,sy=.9,sang=1}=o;const pts=[];for(let i=0;i<30;i++){const q=i/30*TAU,k=r*(1+w*sin(q*3+t*6)+w*.7*sin(q*2-t*4.3)),yy=sin(q)*k*sy;pts.push([x+cos(q)*k+(lom?lom*exp(-pow((q>PI?q-TAU:q)-(PI),2)):0),y-r*sy*.93+min(yy,r*sy*.93)])}
  softShadow(x+r*.1,y+6,r*1.02,r*.16,.4);const ph=()=>smoothPts(pts);g.save();ph();g.clip();g.save();fade(a);g.fillStyle=lgrad(x-r,y-2*r,x+r*.6,y,lite(c,.55),c,dark(c,.35));g.fillRect(x-2*r,y-3*r,4*r,4*r);g.restore();if(trong)trong();g.save();fade(.55);g.beginPath();g.ellipse(x+r*.1,y-r*.86,r*.86,r*.8,0,.25,1.75);pen('#d6fbff',r*.09);g.restore();g.restore();ph();pen(alpha('#e9fdff',.95),max(4,r*.028));
  if(sang){g.save();fade(.92);oval(x-r*.42,y-r*1.36,r*.2,r*.11,'#fff',-.65);dot(x-r*.66,y-r*1.02,r*.055,'#fff');g.restore()}}
// ---- GỌNG VÓ (nhìn chéo) ----
function gongVo(x,y,s=1,o={}){const {t=T,dir=1,cheo=0,c='#5b2a86',look=[.3,.2],mood=0,smile=.6,lom=1,sink=0,long=0}=o;at(x,y,0,s*dir,s);const ch=[[-60,-250,34,1],[30,240,30,-1],[-70,-300,-14,1],[20,270,-22,-1]];
  for(const [hx,fx,fy,b]of ch){const k=cheo*sin(t*3+hx),F=[fx+k*40,fy+12];if(lom){g.save();fade(.85);oval(F[0],F[1]+4,62,15,'#0b5c86');oval(F[0],F[1]+8,46,9,'#0f7fae');g.beginPath();g.ellipse(F[0],F[1]+4,62,15,0,.1,PI-.1);pen('#d9fbff',5);g.restore()}const y0=-74+sink,dd=min(hypot(F[0]-hx,F[1]-y0),399),aa=atan2(F[1]-y0,F[0]-hx),be=aa+b*Math.acos(clamp(dd/400,-1,1)),kx=hx+cos(be)*200,ky=y0+sin(be)*200;limb(hx,y0,F[0],F[1],200,200,b,dark(c,.25),11);if(long>0){const n=atan2(F[1]-ky,F[0]-kx)+PI/2;for(let i=0;i<44;i++){const q=.12+.86*i/44,X=lerp(kx,F[0],q),Y=lerp(ky,F[1],q),d=i%2?1:-1,l=(13+7*rand(i))*long;line(X,Y,X+cos(n)*l*d+4,Y+sin(n)*l*d+5,dark(c,.4),2)}for(let i=0;i<9;i++)dot(F[0]-36+i*9,F[1]+3*sin(i*2+t*4),3.4*long,'#e9fdff')}}
  khoiTo(el2(-20,-78+sink,150,25,-.03),c,8);ve(`M-150 ${-78+sink}Q-20 ${-112+sink} 110 ${-84+sink}L100 ${-76+sink}Q-20 ${-92+sink}-150 ${-78+sink}Z`,'#ff9a2e');khoiTo(el2(136,-92+sink,38,32),c,8);for(const d of[0,1]){limb(96,-74+sink,196+d*26,-30+d*6+sink*.4,60,56,-1,dark(c,.25),10);curve(150,-116+sink,190+d*20,-160+sink,226+d*24,-146+sink+6*sin(t*3+d),dark(c,.2),6)}eyes(146,-100+sink,15,{gap:2.2,look,mood});mouth(154,-76+sink,20,{smile});done()}
// ---- SỔ TAY: trái/phải là hàm vẽ trong khung 480×560 (gốc giữa trang) ----
function soTay(x,y,s=1,o={}){const {trai,phai,rot=0,lat=0,trai2}=o;at(x,y,rot,s);softShadow(0,330,620,60,.45);khoiTo(rr2(-560,-330,1120,670,30),HONGD,14);for(const d of[-1,1]){box(d>0?6:-534,-306,528,620,'#e9d3a4',14);box(d>0?6:-528,-312,522,616,KEM,12);for(let i=0;i<9;i++)line(d>0?36:-498,-236+i*62,d>0?500:-34,-236+i*62,'#f1dcae',4)}
  if(trai){g.save();g.translate(-266,-4);trai();g.restore()}if(phai){g.save();g.translate(266,-4);phai();g.restore()}
  if(lat>0&&lat<1){const k=cos(lat*PI);g.save();g.transform(k,-.10*sin(lat*PI),0,1,0,0);box(0,-312,528,616,k>0?KEM:'#f7e3b8',12);for(let i=0;i<9;i++)line(36,-236+i*62,500,-236+i*62,'#f1dcae',4);if(k>0&&o.trangLat){g.save();g.translate(266,-4);o.trangLat();g.restore()}g.restore()}
  for(let i=0;i<8;i++){const Y=-270+i*78;box(-26,Y,52,13,'#c9b8e8',7);box(-26,Y,52,5,'#fff',3);dot(-26,Y+7,8,MUC);dot(26,Y+7,8,MUC)}done()}
function butChi(x,y,s=1,r=-.7){at(x,y,r,s);path('M0 0L-16-40H16Z','#ffdca8');path('M0 0L-6-15H6Z',MUC);box(-16,-230,32,192,'#ffb52e');box(-16,-230,11,192,'#ffd96b');box(-16,-262,32,34,'#cfd8e8');box(-16,-288,32,30,HONG,8);done()}
// ---- PHÒNG THÍ NGHIỆM: nền tĩnh. kiểu màu theo thí nghiệm ----
const PHONG={tim:{w:['#a98bff','#7a56e0'],w2:'#6a46cf',f:'#3b2a8f',f2:'#33237f',a:VANG,b:HONG,sky:['#ffe9a0','#ffb98a']},ngoc:{w:['#a4f0cf','#4fcfae'],w2:'#36bd9c',f:'#ff9a4a',f2:'#ee8234',a:HONG,b:VANG,sky:['#fff0a8','#ffd0a0']},vang:{w:['#ffe27a','#ffc02e'],w2:'#ffb01f',f:'#e8792b',f2:'#d1601f',a:NGOC,b:HONG,sky:['#8ff0e2','#d8ffe9']},hong:{w:['#ff9b8e','#ff6d86'],w2:'#f2557c',f:'#8a2a78',f2:'#742069',a:'#ffd23f',b:'#1fb6b0',sky:['#ffe9a0','#ffc56b']},xanh:{w:['#1d9fd0','#1668b4'],w2:'#1459a1',f:'#0e3f86',f2:'#0b3474',a:'#ff7fa8',b:'#ffd23f',sky:['#7ff0ff','#d7fff4']}};
function phong(k='vang',o={}){const C=PHONG[k],y=o.y??820,key='phong-'+k+y;stamp(key,-240,-140,2400,1360,()=>{g.translate(240,140);g.fillStyle=vgrad(-140,y,...C.w);g.fillRect(-240,-140,2400,1400);
    for(let i=0;i<13;i++){g.save();fade(.5);poly([[-240+i*190,-140],[-150+i*190,-140],[-150+i*190,y],[-240+i*190,y]],alpha(C.w2,.45));g.restore()}
    // cửa sổ tròn
    dot(1510,300,232,dark(C.w2,.28));dot(1510,300,206,C.sky[0]);clip(()=>g.arc(1510,300,206,0,TAU),()=>{box(1290,80,440,440,vgrad(90,510,...C.sky));cloud(1440,230,.6);cloud(1610,330,.42);for(let i=0;i<9;i++)box(1300+i*50,420-90*rand(i+4),44,300,i%2?mix(C.a,C.sky[0],.35):mix(C.b,C.sky[0],.4),4)});box(1500,94,20,412,dark(C.w2,.28));box(1304,290,412,20,dark(C.w2,.28));g.save();fade(.35);poly([[1370,180],[1450,120],[1560,480],[1480,490]],'#fff');g.restore();
    // kệ và lọ
    for(const [X,Y,L,sd]of[[60,250,430,1],[60,470,430,7],[780,190,360,13]]){box(X,Y,L,20,dark(C.w2,.42),6);box(X,Y+20,L,9,alpha(MUC,.18));for(let i=0;i<L/74-1;i++){const xx=X+44+i*74,h=62+58*rand(sd+i*3),cc=[C.a,C.b,'#fff3d6','#8f6bff','#ff9a2e'][floor(rand(sd+i*5)*5)],q=floor(rand(sd+i)*4);if(q===0){box(xx-26,Y-h,52,h,alpha('#ffffff',.55),12);box(xx-26,Y-h*.62,52,h*.62,cc,12);box(xx-20,Y-h-14,40,16,dark(cc,.3),6);box(xx-18,Y-h+12,8,h-26,'#ffffff99',4)}else if(q===1){ve(`M${xx-10} ${Y-h}V${Y-h*.6}L${xx-34} ${Y-6}Q${xx-34} ${Y} ${xx-26} ${Y}H${xx+26}Q${xx+34} ${Y} ${xx+34} ${Y-6}L${xx+10} ${Y-h*.6}V${Y-h}Z`,alpha('#ffffff',.6));ve(`M${xx-22} ${Y-h*.36}L${xx-34} ${Y-6}Q${xx-34} ${Y} ${xx-26} ${Y}H${xx+26}Q${xx+34} ${Y} ${xx+34} ${Y-6}L${xx+22} ${Y-h*.36}Z`,cc)}else if(q===2){for(let b=0;b<3;b++)box(xx-30+b*21,Y-h+b*9,18,h-b*9,[cc,dark(cc,.2),lite(cc,.3)][b],3)}else{khoi(xx,Y,34,{c:lite(cc,.2),hat:0})}}}
    // ống dẫn
    for(const [a,b,c]of[[600,26,C.a],[652,18,C.b]]){box(a,-140,b,y+140,c);box(a,-140,b*.35,y+140,lite(c,.4));for(const Y of[90,430,700]){box(a-8,Y,b+16,24,dark(c,.25),6)}}
    // áp phích khối vuông
    at(960,420,-.03);box(-112,-150,224,290,'#fff6df',8);khoi(0,60,86,{c:C.b,hat:0,n:3});box(-70,88,140,12,C.a,6);box(-50,110,100,10,alpha(MUC,.3),5);dot(-96,-136,7,C.b);dot(96,-136,7,C.b);done();
    // sàn
    box(-240,y-26,2400,34,dark(C.w2,.4));box(-240,y,2400,600,C.f);for(let i=-9;i<=9;i++)poly([[960+i*150,y],[960+i*150+75,y],[960+i*430+215,1260],[960+i*430,1260]],alpha(C.f2,.65));for(let i=0;i<4;i++)box(-240,y+14+i*i*32,2400,5,alpha(C.f2,.8));g.fillStyle=vgrad(y,y+90,alpha(MUC,.28),alpha(MUC,0));g.fillRect(-240,y,2400,90)});}
function denTreo(x,y,s,c,t=T){at(x,-160,.03*sin(t*1.1+x));line(0,0,0,y+160,MUC,8);g.translate(0,y+160);glow(0,40,230*s,'#fff2a8',.55);path('M-80 30Q-70-46 0-52Q70-46 80 30Z',c);path('M-80 30Q-70-46 0-52Q-40-30-46 30Z',lite(c,.3));oval(0,30,80,13,dark(c,.3));dot(0,34,24,'#fff7c9');done()}
function tienCanh(k,t=T){                       // đồ vật tối ở mép khung, tạo chiều sâu
  const C=k==='xanh'?'#0a2b66':k==='hong'?'#4c1257':'#7c2f1c',L=lite(C,.1);at(-30,1110,.03*sin(t*.9));path('M-40 0V-190Q-40-230 0-230H60V-300H44V-326H136V-300H120V-230Q240-190 250-60Q250 0 210 0Z',C);path('M-20-90Q100-120 240-80Q250 0 210 0H-20Z',L);done();at(1960,1110,-.02*sin(t*.8));path('M-250 0L-222-150H-90L-66 0Z',C);for(let i=0;i<5;i++)line(-206+i*25,-140,-226+i*34+6*sin(t*1.2+i),-300-34*rand(i),i%2?L:C,13);done()}

// ==== src/10-kien-voi.js
// THÍ NGHIỆM 1: KIẾN TO BẰNG VOI
const tayDom=(x,y,s,X,Y,fly=1)=>{const b=8*sin(T*2.6)*fly,r=.04*sin(T*1.7)*fly,dx=X-x,dy=Y-y-b;return[(dx*cos(r)+dy*sin(r))/s,(-dx*sin(r)+dy*cos(r))/s]};
function duong(x,y,a,o={}){khoi(x,y,a,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',grid:'#f08fb277',...o})}          // viên đường: vật dẫn xuyên phim
function banBep(dx){                                 // mặt bàn bếp nhìn sát đất, trôi theo bước kiến
  bg('#ffe9a3','#ffc24a','#ff9b3d');glow(1500,140,620,'#fff7c9',.9);
  const wx=(x,z,L)=>((x-dx*z)%L+L)%L-L*.18;
  for(let i=0;i<9;i++){const x=wx(i*330,.12,2970);box(x,-40,300,300,i%2?'#ffd873':'#ffdf8a',10);box(x,280,300,300,i%2?'#ffe08e':'#ffd367',10)}
  for(let i=0;i<4;i++){const x=wx(i*1150+260,.3,4600);if(i%2){khoiTo(rr2(x-190,60,380,700,60),'#18b3a0',34);g.save();g.beginPath();g.ellipse(x+240,400,120,170,0,-1.4,1.4);pen('#0f8c80',54);g.restore();for(let q=0;q<3;q++)oval(x-60+q*60,300+q*60,22,50,'#ffe27a',.5);for(let q=0;q<3;q++){const k=frac(T*.25+q/3);g.save();fade(.5*sin(k*PI));curve(x-80+q*80,40,x-120+q*80+30*sin(T+q),-40-k*60,x-70+q*80,-120-k*80,'#fff',16);g.restore()}}
    else{khoiTo(`M${x-240} 400H${x+240}Q${x+230} 760 ${x+90} 790H${x-90}Q${x-230} 760 ${x-240} 400Z`,HONG,30);for(let q=0;q<5;q++)duong(x-150+q*76,416+(q%2)*16,84,{hat:0});box(x-262,392,524,34,'#ff86ac',17)}}
  box(-200,730,2400,500,'#d9603b');box(-200,730,2400,16,'#ffb36b');
  for(let i=0;i<14;i++){const x=wx(i*230,1,3220);for(let j=0;j<4;j++)if((i+j)%2){const y0=746+j*j*24+j*20,y1=746+(j+1)*(j+1)*24+(j+1)*20,c=x-960;poly([[960+c*(1+(y0-900)*.0014),y0],[960+(c+230)*(1+(y0-900)*.0014),y0],[960+(c+230)*(1+(y1-900)*.0014),y1],[960+c*(1+(y1-900)*.0014),y1]],'#f0835099')}}
}
function bui(x,y,t,o={}){const {r=200,c='#ffe3b8',dur=1.1,seed=5,n=12}=o;if(t<0||t>dur)return;const k=t/dur;g.save();for(let i=0;i<n;i++){const d=i%2?1:-1,q=outCubic(k)*(.35+.75*rand(seed+i)),R0=r*(.1+.13*rand(seed+i*3))*(1-k*.75);dot(x+d*r*q,y-R0*.6-r*.42*q*rand(seed+i*7)-20*k,R0,i%3?c:lite(c,.4))}g.restore()}
function vunBanh(dx,y,z,n,sd,sz){for(let i=0;i<n;i++){const L=2600,x=((rand(sd+i)*L-dx*z)%L+L)%L-300,r=sz*(.5+rand(sd+i*3));softShadow(x,y+r*.7,r*1.2,r*.25,.3);khoiTo(el2(x,y,r,r*.72,rand(i)),i%3?'#ffd58a':'#ffb765',r*.25);dot(x-r*.3,y-r*.2,r*.12,'#d98a3e');dot(x+r*.25,y+r*.1,r*.1,'#d98a3e')}}
function tao(x,y,s,o={}){at(x,y,o.rot||0,s*(1+(o.sq||0)*.5),s*(1-(o.sq||0)));softShadow(0,0,80,12,.4);khoiTo('M0-128C40-160 110-140 104-70C98-10 50 8 0-4C-50 8-98-10-104-70C-110-140-40-160 0-128Z','#ff3f5e',14);curve(0,-126,4,-160,20,-172,'#6b3322',10);path('M14-150C40-190 80-180 92-166C70-140 40-134 14-150Z','#34c77b');oval(-52,-100,22,12,'#ffffff99',-.6);eyes(0,-74,13,{gap:3,look:o.look||[.3,-.3],mood:o.mood||0});mouth(0,-42,28,{open:o.open||0});done()}
function mayTuong(k=1,c='#ffffff'){                    // viền bong bóng tưởng tượng quanh khung
  g.save();const o=(1-k)*520;for(let i=0;i<13;i++){const x=i*165-30,w=10*sin(T*1.3+i);dot(x,-60-o+w,150,c);dot(x,1150+o-w,150,c)}for(let i=0;i<8;i++){const y=i*165-20,w=10*sin(T*1.1+i*2);dot(-70-o+w,y,142,c);dot(1990+o-w,y,142,c)}g.restore()}
function pho(o={}){bg('#ff7f8e','#ffb45e','#ffe48a');sun(1480,330,120,{halo:1.8});city(800,{c:'#c9417f',win:'#ffe28a',h:420,seed:4,n:14,lit:.35});city(850,{c:'#8a2f86',win:'#ffd35c',h:300,seed:9,n:18,lit:.4});box(-100,840,2200,400,'#4a1f6e');box(-100,840,2200,16,'#7d3f9c');for(let i=0;i<12;i++)box(-60+i*180,960,100,14,'#ffd86b',5)}
function giay(x,y,w,h,r,fn,c=KEM){at(x,y,r);box(-w/2+8,-h/2+12,w,h,'#1d114744',8);box(-w/2,-h/2,w,h,c,8);if(fn)fn();done()}
function dauHoi(x,y,s,k,r=.1,c=HONG){if(k<=0)return;const q=outBack(k);at(x,y,r,s*lerp(2.2,1,min(1,k*1.3)));fade(k*3);khoiTo(rr2(-88,-96,176,192,20),c,12);text(0,6,'?',150,{w:900});at(0,-96,-.06);box(-46,-16,92,32,'#ffffffaa',3);done();done()}

KZ.enter({'cau-hoi':{type:'iris',x:700,y:420,len:.7},may:{type:'wipe',dir:'up',len:.6},'du-doan':{type:'zoom',x:300,y:760,len:.7},'hinh-nom':{type:'push',dir:'left',len:.55},'chan-kien':{type:'zoom',x:1080,y:760,len:.7},'can-nang':{type:'wipe',dir:'left',len:.55},'dau-hoi':{type:'push',dir:'up',len:.6}});
KZ.film({
'kien-khieng'(s){const w=1.15,k=bump(s.t,s.at('Không thở dốc')-.2,s.at('Không thở dốc')+.35,s.at('Không thở dốc')+.7,s.at('Không thở dốc')+1.2),v=68*1.72*2*w,dx=s.t*v,c=lerp(1.13,1,smooth(s.t/2.2)),nghieng=.03*sin(s.t*w*TAU*2)-.26*k+.13*bump(s.t,s.at('Không thở dốc')+.7,s.at('Không thở dốc')+1,s.at('Không thở dốc')+1.1,s.at('Không thở dốc')+1.6);
  camera(lerp(900,960,s.p),lerp(600,540,smooth(s.t/2)),c);banBep(dx);vunBanh(dx,800,1,7,3,34);
  kien(850,900,1.72,{walk:w,mood:.5*k,look:[.5,-.5*k],smile:.7,open:.35*s.on('than vãn',.3),hd:-.05-.12*k,load(){at(150,-226,nghieng);duong(0,10,132,{});done()}});
  if(s.hit('than vãn')>-.2)for(let i=0;i<3;i++){const q=frac((s.t+i*.4)*.8);g.save();fade(sin(q*PI));at(1290+i*40+q*90,560-q*130,.2*sin(s.t*5+i),1.2);dot(0,0,15,'#fff');line(13,0,13,-52,'#fff',7);curve(13,-52,34,-46,36,-26,'#fff',7);done();g.restore()}
  vunBanh(dx,1040,1.7,6,11,86);done();vignette(.16,'#8a2a1a')},

'cau-hoi'(s){const a=s.on('to bằng con voi',.9),x1=s.hit('xe tải'),x2=s.hit('căn nhà'),n1=x1>0?elastic(x1/.8):0,n2=x2>0?elastic(x2/.8):0,sq=.05*(x1>0?exp(-x1*5)*cos(x1*18):0)+.07*(x2>0?exp(-x2*5)*cos(x2*18):0);
  const sh=x2>0&&x2<.5?shake(16*(1-x2*2)):[0,0];camera(960+sh[0],lerp(620,540,s.on('xe tải',.8))+sh[1],lerp(1.16,1,s.on('xe tải',.8)));pho();clouds(4,{c:'#fff0d8',y0:150,y1:360,s:.8});
  const K=lerp(.5,1.5,outBack(a)),ax=760,ay=985,ge=s.on('khiêng được',.35)*(1-s.on('xe tải',.2,.5));for(let i=0;i<5;i++)folk(i,1330+i*108,1010,.42,{pose:'stand',look:[-.7,-.8],open:.5+.3*sin(s.t*4+i),lh:[-58,-160+6*sin(s.t*6+i)],rh:[58,-160+6*sin(s.t*7+i)]});
  at(ax,ay,0,1+sq,1-sq);kien(0,0,K,{look:[.5,-.1],mood:0,smile:.95,open:.3*s.on('xe tải'),walk:0,bob:.6,hd:-.1*ge,arms:ge>.02?[[lerp(150,0,ge),lerp(0,-306+16*sin(s.t*9),ge)],[lerp(176,222,ge),lerp(-16,-290-16*sin(s.t*9),ge)]]:undefined});if(ge>0)rays(0,-180,{r:900,a:.14*ge,c:'#fff7c9'});done();
  if(x1>-.35){const y=lerp(-420,ay-222*K,x1<0?inCubic((x1+.35)/.35)*.999:1);xeTai(ax+72,y+8,.98,{rot:-.03*(1-n1),shadow:0,eyeL:[-.2,.8],mood:.6,bl:.5+.5*sin(s.t*9)})}
  if(x2>-.35){const y=lerp(-700,ay-222*K-222,x2<0?inCubic((x2+.35)/.35):1);nhaOng(ax+0,y+4,.6,{rot:.05*(1-n2)+.02*sin(s.t*4),shadow:0})}
  burst(ax,ay-360,x1,{r:380});burst(ax,ay-600,x2,{r:420,c:['#fff','#ffd23f','#ff86ac']});bui(ax-200,ay,x1,{r:160,c:'#ffd9b0'});bui(ax+240,ay,x2,{r:200,c:'#ffd9b0'});done();mayTuong(smooth(s.t/.6),'#fff7e4');
  dot(110,930,62,'#fff7e4')},

may(s){const den=s.on('phòng thí nghiệm',.35,.05),l=s.hit('Lên là to'),x=s.hit('xuống là nhỏ'),g0=s.on('giữ nguyên',.5),up=s.on('Lên là to',.45),dn=s.on('xuống là nhỏ',.45),can=lerp(lerp(0,1,outBack(up)),-1,outBack(dn))*(1-g0),k=lerp(lerp(1,2.75,l>0?elastic((l-.2)/1):0),.42,x>0?elastic((x-.2)/1):0),kk=lerp(k,1.5,g0);
  const z=lerp(1.32,1,s.on('cỗ máy',1));camera(lerp(1090,960,s.on('cỗ máy',1)),lerp(500,540,s.on('cỗ máy',1)),z);phong('vang');denTreo(250,120,1,HONG);denTreo(1190,70,.8,NGOC);
  const mx=1120,my=880,ms=.86,beam=max(bump(l,0,.15,.7,1.1),bump(x,0,.15,.7,1.1));may(mx,my,ms,{part:'back',can,beam,hy:lerp(-560,-640,up*(1-dn)),shut:den<.6?1:undefined,look:[-.1,.5]});
  tao(mx,my-2,kk*1.05,{sq:.05*sin(s.t*14)*beam,open:l>0&&x<0?.7:0,mood:l>0?.7:0});may(mx,my,ms,{part:'front',can,beam,hy:lerp(-560,-640,up*(1-dn)),shut:den<.6?1:undefined,look:[-.1,.6],open:.6*beam});
  const nam=can<.12,h=canXY(mx,my,ms,min(can,0)),dx0=lerp(330,h[0]-138,smooth(s.t/1)),dy0=h[1]-54;const th=tayDom(dx0,dy0,1.25,h[0],h[1]);dom(dx0,dy0,1.25,{rh:nam?th:[74,-40+10*sin(s.t*14)],lh:[-90,20+20*sin(s.t*4)],look:[.8,-.1+can*-.4],smile:1,open:.4*beam,glow:lerp(1,.6,den)});
  if(g0>0)for(const d of[-1,1])arrow(mx+d*150,my-120,mx+d*(215+10*sin(s.t*5)),my-120,'#fff',11,g0);
  tienCanh('vang');done();dim(.78*(1-den),'#1a0b3d');if(den<1)glow(lerp(360,560,s.t),620,420,'#ffe04a',.4*(1-den))},

'du-doan'(s){const v=s.on('Kiến voi sẽ',2.1,.1,x=>clamp(x)),st=s.hit('hợp lý'),cx=lerp(-215,215,v);bg('#ff8a4d','#e2566a','#a8326f');for(let i=0;i<9;i++)box(-100,i*140-30,2200,66,alpha('#ffb35c',.22));
  at(1650,150,.3);duong(0,90,170);done();oval(230,930,190,60,'#7a205544');khoiTo(el2(220,900,170,60),'#fff',12);khoiTo(rr2(110,650,220,240,40),NGOC,18);g.beginPath();g.ellipse(340,770,62,72,0,-1.4,1.4);pen('#0f8c80',26);oval(220,664,104,24,'#5a2a1c');for(let i=0;i<2;i++){const q=frac(s.t*.3+i/2);g.save();fade(.5*sin(q*PI));curve(190+i*60,630,160+i*60+20*sin(s.t+i),570-q*40,200+i*60,510-q*60,'#fff',12);g.restore()}
  const c=lerp(1.03,1.14,smooth(s.p));camera(960,545,c,-.012);
  soTay(960,540,1.28,{rot:.015,trai(){text(0,-236,'THÍ NGHIỆM 1',42,{c:HONGD,w:900});at(0,70,0,.92);kien(10,130,.78,{nom:0,look:[.7,-.2]});done();line(-150,232,150,232,MUC,5);line(-150,220,-150,244,MUC,5);line(150,220,150,244,MUC,5)},
   phai(){text(0,-236,'DỰ ĐOÁN',42,{c:NGOCD,w:900});g.save();g.beginPath();g.rect(-250,-300,250+cx+14,620);g.clip();kien(-26,150,.66,{smile:1,look:[.4,-.4],load(){xeTai(100,-226,.92,{shadow:0,rot:-.05,eyeL:[0,.7]})}});g.restore()}});
  const bx=960+(266+cx)*1.28,by=620+95*sin(s.t*11)*(v<1?1:0);if(st<-.1)butChi(v>0?lerp(1000,bx,min(1,v*8)):1250+20*sin(s.t*2),v>0?by:760,1.35,1);
  if(st>-.18){const q=clamp((st+.18)/.18),sc=lerp(2.2,1,q);at(1310,866,-.1,sc);fade(q);box(-190,-52,380,104,NGOC,14);box(-180,-42,360,84,KEM,10);text(0,3,'HỢP LÝ!',58,{c:NGOCD,w:900});done();shock(1310,866,st,{r:300,c:'#fff',w:20})}done();
  leafy(1900,1130,1.1,-.7,{a:'#7a1d5c',b:'#c03a78'})},

'gat-can'(s){const a=s.hit('Gạt lên'),up=s.on('Gạt lên',.4,.1),b=s.hit('Dài gấp'),st=[0,.5,1,1.55].reduce((n,o,i)=>n+(b>o?elastic((b-o)/.6):0),0)/4,fin=s.on('năm mét',.5,.35),k=lerp(.1,1.5,st*.86+fin*.14),beam=bump(b,-.1,.1,2.4,3);
  const mx=960,my=862,ms=.84,zz=smooth((s.t-.1)/1.6),sh=beam?shake(5*beam):[0,0];camera(lerp(700,960,zz)+sh[0],lerp(680,540,zz)+sh[1],lerp(1.55,1,zz));phong('vang');denTreo(1300,40,.8,HONG);
  const o={can:outBack(up),beam,hy:lerp(-540,-870,st),hx:lerp(0,30,st),look:[0,.7],open:.7*beam,mood:.6*st};may(mx,my,ms,{...o,part:'back'});
  xeTai(1960,960,1.25,{eyeL:[-.9,-.1],bl:.4+.4*sin(s.t*8)});kien(mx+lerp(-10,60,st),my-4,k,{nom:1,mood:.7*beam,look:[.4,-.6],open:.5*beam,smile:.7,bob:.4});may(mx,my,ms,{...o,part:'front'});
  if(fin>0)ruler(mx-350,my+118,820,'5 mét',{p:fin,size:54,up:false});ti(1480,1000,.52,{look:[-.8,-.8],open:.8*st,mood:.8*st,hair:st,lh:[-74,-205],rh:[74,-205]});
  for(let i=0;i<4;i++)shock(mx,my-160,b-[0,.5,1,1.55][i],{r:560,c:'#fff7c2',w:22,dur:.55});done();tienCanh('vang')},

'xep-lep'(s){const a=s.hit('xẹp xuống'),b=s.hit('bánh xèo'),me=s.hit('chính mình'),rung=bump(s.t,.1,.4,s.at('xẹp xuống'),s.at('xẹp xuống')+.2),f0=.34*seg(a,-.1,.35,outBack)+.3*seg(a,.45,.8,outBack),f1=b>-.12?lerp(f0,1.08,inCubic((b+.12)/.14)):f0,nay=b>.02?.16*exp(-b*4)*abs(cos(b*9)):0,co=.2*bump(me,-.5,-.1,.35,.5),f=min(1.05,f1-nay-co);
  const sh=b>0?shake(26*exp(-b*5)):shake(3*rung),z=lerp(1,1.08,s.on('Nó còn không',.9));camera(lerp(960,940,s.on('Nó còn không',.9))+sh[0],lerp(540,640,s.on('Nó còn không',.9))+sh[1],z);phong('vang',{y:800});denTreo(330,130+(b>0?0:0),1,NGOC);
  xeTai(1570,880,.86,{eyeL:[-.9,b>0?.5:-.5],mood:.8,bl:s.hit('xe tải')>0?.5+.5*Math.sign(sin(s.t*14)):0});
  const X=690+(rung*6*sin(s.t*50));kien(X,980,1.68,{nom:1,flat:max(0,f),dizzy:b>.15&&me<-.6,look:me>-.6?[.6,-.5]:[.5,.6],mood:.9,smile:b>0?-.3:-.1,open:b>0?.15:.55,bob:.3});
  if(b>0){shock(X-40,960,b,{r:900,c:'#fff3c2',w:36});bui(X-380,970,b,{r:230,c:'#ffe3ad'});bui(X+400,970,b,{r:230,c:'#ffe3ad',seed:9})}
  for(let i=0;i<8;i++){const q=frac(s.t*1.5+i/8);if(a>.1){g.save();fade((1-q)*.8*bump(s.t,s.at('xẹp xuống'),s.at('xẹp xuống')+.3,s.at('bánh xèo')+1.4,s.at('bánh xèo')+2.4));dot(X-480-q*230,730+f*150-q*90+30*sin(i*3),14+q*34,'#fff6da');g.restore()}}
 
  if(b>.3&&me<0)for(let i=0;i<4;i++){const q=s.t*2.4+i*TAU/4;spark(X+250+130*cos(q),710+36*sin(q),24,'#fff')}done()},

'hinh-nom'(s){const nhip=s.t*1.9,ep=.5-.5*cos(nhip*TAU),len=s.on('bơm hơi',1.6,.8,x=>clamp(x)),f=max(0,1-len*1.05+.06*sin(nhip*TAU)*(1-len)),r=s.hit('Thứ duy nhất');bg('#ffb7a0','#ff8fa3');phong('hong',{y:800});denTreo(1500,110,1,VANG);
  const z=lerp(1.12,1,smooth(s.t/2.5));camera(960,lerp(600,540,smooth(s.t/2.5)),z);const kx=1130,ky=950;kien(kx,ky,1.6,{nom:1,flat:f,mood:f>.4?.7:0,look:[-.6,f>.4?.2:-.1],smile:f>.4?0:.9,dizzy:0,dir:1,c:'#ea4438'});
  // bơm tay của Đom, vòi nối vào van ở bụng kiến
  const px=330,py=930,hy=py-330+ep*120,vx=kx-1.6*(262+45*f),vy=ky-1.6*lerp(160,85,f);g.beginPath();g.moveTo(px+36,py-30);g.bezierCurveTo(px+190,py+70,vx-160,vy+130,vx-10,vy);pen('#5b2a86',20);g.beginPath();g.moveTo(px+36,py-30);g.bezierCurveTo(px+190,py+70,vx-160,vy+130,vx-10,vy);pen('#8f5bd0',8);
  for(let i=0;i<3;i++){const q=frac(nhip+i/3);if(len>0&&len<1)dot(quad([px+36,py-30],[px+230,py+110],[vx-10,vy],q)[0],quad([px+36,py-30],[px+230,py+110],[vx-10,vy],q)[1],15,'#ffe27a')}
  box(px-90,py-6,180,22,MUC,10);line(px,py-200,px,hy,'#dfe7f5',15);khoiTo(rr2(px-40,py-230,80,226,18),VANG,12);box(px-40,py-150,80,20,HONG);box(px-86,hy-14,172,28,HONGD,14);
  const D=[px,hy-168];dom(D[0],D[1],1.35,{fly:0,lh:tayDom(...D,1.35,px-66,hy-10,0),rh:tayDom(...D,1.35,px+66,hy-10,0),look:[.8,.2],smile:1,open:len>=1?.6:.15+.2*ep,mood:r>0?.6:0});
  if(r>-.4){const q=clamp((r+.4)/1.4),x=lerp(1500,1560,q)+90*sin(q*7)*(1-q),y=lerp(-160,905,q);giay(x,y-30,430,320,.5*sin(q*8)*(1-q)-.1,()=>{at(-10,112,0,.56);kien(-30,0,.9,{load(){xeTai(90,-226,.9,{shadow:0,rot:-.04})}});done();line(-160,-120,160,124,HONG,16);line(160,-120,-160,124,HONG,16);if(r>1.2){at(0,0,.5,outBack((r-1.2)/.35));box(-96,-28,192,56,'#ffc99a',28);box(-30,-24,60,48,'#ffe3c7',6);for(let i=0;i<6;i++)dot(-14+(i%3)*14,-9+floor(i/3)*18,3.5,'#d98f5e');done()}})}
  done();tienCanh('hong')},

'chan-kien'(s){const cxx=n=>lerp(1130,900,n);const cut=s.hit('bề dày'),n=s.on('Dày gấp',1.5,.1,inOut),tr=s.hit('khỏe gấp'),R=lerp(84,392,n),E=.66,p0=s.on('một cái chân',.6);bg('#4a1160','#a01f74','#ff5f6d');
  // giảng đường: đèn mổ trên trần, khán giả ngồi bậc thang xem mổ xẻ cái chân
  for(let i=0;i<13;i++)box(-60+i*170,-20,14,560,'#ffffff10');for(let i=0;i<4;i++){const x=240+i*480;g.save();fade(.16);poly([[x-60,120],[x+60,120],[x+260,1080],[x-260,1080]],'#fff2a8');g.restore();line(x,-20,x,70,'#3a0d50',12);khoiTo(`M${x-86} 130Q${x-70} 60 ${x} 56Q${x+70} 60 ${x+86} 130Z`,i%2?NGOC:VANG,10);oval(x,130,86,14,'#fffbe0')}
  for(let r=0;r<2;r++){const Y=880+r*170;for(let i=0;i<9;i++){const x=-20+i*240+r*120,jump=cut>0&&cut<1?abs(sin(cut*PI*2+i))*24:0;folk(i+r*2,x,Y+100-jump,1.0+.12*r,{look:[(cxx(n)-x)/900,-.9],open:cut>-.2?.7:.15,mood:cut>-.2&&cut<.6?.5:.1,smile:.7,lh:cut>-.1&&cut<1.6?[-60,-190]:undefined,rh:cut>-.1&&cut<1.6?[60,-190]:undefined})}box(-100,Y+10,2200,26,r?'#c02c7c':'#a8246f',8);box(-100,Y+34,2200,160,r?'#7a1868':'#6a1460')}box(-100,560,2200,620,'#3a0d5073');motes(26,{c:['#ffd23f','#ff9db0'],r:8});
  const cx=lerp(1130,900,n),cy=lerp(470,560,n),than=(X,Y,r,x0)=>{khoiTo(rr2(x0,Y-r,X-x0,2*r,r*.3),'#ea4438',r*.26);g.save();fade(.35);for(let i=0;i<14;i++)box(X-150-i*170,Y-r,30,2*r,'#8c1d3f');box(x0,Y-r*.72,X-x0-r*.3,r*.16,'#ffb39a',r*.08);g.restore();for(let i=0;i<18;i++){const q=X-60-i*94-20*rand(i),d=i%2?1:-1;curve(q,Y+d*r*.97,q-14,Y+d*(r+26),q-40+8*sin(s.t*3+i),Y+d*(r+54),'#8c1d3f',10)}};
  const tach=cut>0?outCubic(cut/.55):0;if(cut<.9){g.save();g.translate(tach*1100,tach*tach*420);g.rotate(tach*.4);khoiTo(rr2(cx+10,cy-R,1100,2*R,R*.3),'#ea4438',R*.26);g.restore()}than(cx,cy,R,-700);
  if(cut>-.05){const ex=R*E*clamp(tach*1.4);oval(cx,cy,ex+1,R,'#8c1d3f');oval(cx,cy,ex*.9+1,R*.92,'#ffc2a6');clip(()=>g.ellipse(cx,cy,ex*.88+1,R*.9,0,0,TAU),()=>{const c=lerp(58,66,n);for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const X=(i+(j%2?.5:0))*c*E,Y=j*c*.88,dd=hypot(X/E,Y)/R,q=clamp((n*1.5-dd)*5+(abs(i)+abs(j)<2?1:0)),pu=1+.07*sin(s.t*7-dd*6);if(q>0){oval(cx+X,cy+Y,28*E*q*pu,28*q*pu,'#c81e55');oval(cx+X-2,cy+Y-3,23*E*q*pu,23*q*pu,'#ff5a7f');for(let m=0;m<5;m++){const a=m*TAU/5+i;dot(cx+X+cos(a)*11*E*q,cy+Y+sin(a)*11*q,5*q,'#ffb3c4')}}}})}
  if(cut>-.35&&cut<.35){const q=(cut+.35)/.7,yy=lerp(-60,1140,inOut(q));g.save();fade(sin(q*PI));line(cx+8,-60,cx+8,yy,'#fffbd0',20);line(cx+8,-60,cx+8,yy,'#ffffff',8);glow(cx+8,yy,220,'#fff2a0',1);g.restore();burst(cx,cy,cut,{r:340})}
  const lk=1-seg(cut,-1.1,-.6);if(lk>0){const x=lerp(1900,560,smooth((s.t-.1)/2.6)),y=470+30*sin(s.t*2);g.save();fade(lk*2);clip(()=>g.arc(x,y,284,0,TAU),()=>{box(x-300,y-300,600,600,'#ff9d7a');for(let i=0;i<6;i++)dot(x-200+i*90,y-210+60*(i%2),50,'#ffb58f');than(x+500,470,196,x-700);for(let i=0;i<9;i++)curve(x-260+i*66,470-190,x-280+i*66,470-240,x-250+i*66+10*sin(s.t*4+i),470-280,'#8c1d3f',14)});ring(x,y,300,'#ffd23f',36);ring(x,y,306,'#fff3b0',9);line(x+215,y+215,x+440,y+440,'#5b2a86',58);line(x+215,y+215,x+440,y+440,'#8f5bd0',20);curve(x-210,y-110,x-160,y-215,x-50,y-244,'#ffffffcc',14);g.restore()}
  const be=outBack(cut/.5);if(cut>0){const Y=lerp(560,0,be);dot(1610,720+Y,330,'#ffd98a');dot(1610,720+Y,290,'#fff0c4');khoiTo(rr2(1300,880+Y,760,300,40),'#3a0d50',10);kien(1600,884+Y,.86,{look:[-.8,-.4],smile:1,open:tr>0?.6:.1,arms:tr>0?[[0,-306+14*sin(s.t*9)],[222,-290-14*sin(s.t*9)]]:undefined});}
  tag(1590,300,'mặt cắt\n× 1 triệu',{p:s.on('mặt cắt',.5),size:80,b:'#ffd23f',c:MUC});if(tr>0){burst(1600,560,tr,{r:380});shock(cx,cy,tr,{r:760,c:'#ffd9a0'})}vignette(.22)},

'can-nang'(s){const b=s.hit('bước lên cân'),t5=s.hit('năm tấn'),h=s.hit('Gấp một tỉ'),lun=b>0?26*(1-exp(-b*4)*cos(b*13)):0,l2=t5>0?70*outBack(clamp(t5/.35)):0;const sh=t5>0?shake(20*exp(-t5*4)):[0,0];camera(960+sh[0],540+sh[1],lerp(1.08,1,s.p));phong('hong',{y:830});denTreo(300,60,.9,NGOC);denTreo(1720,150,.8,VANG);
  const cx=960,cy=862+l2,py=cy-250+lun;if(t5>0)for(let i=0;i<9;i++){const a=PI+i/8*PI,q=outCubic(t5/.4);g.beginPath();g.moveTo(cx+cos(a)*300,950-sin(a)*0);g.lineTo(cx+cos(a)*(300+150*q),950+30*rand(i)*q);g.lineTo(cx+cos(a)*(300+300*q),950-20+70*rand(i+4)*q);pen('#4c1257',10*(1-i%3*.2))}
  softShadow(cx,cy+30,520,40,.4);khoiTo(rr2(cx-440,cy-190,880,220,50),NGOC,20);khoiTo(rr2(cx-90,py-6,180,90,10),dark(NGOC,.4),8);khoiTo(rr2(cx-500,py-26,1000,52,26),VANG,10);
  // mặt đồng hồ cân
  const dx=cx,dy=cy-78;khoiTo(el2(dx,dy,176,176),'#fff',12,{sh:'#e3d2ee'});ring(dx,dy,176,MUC,14);for(let i=0;i<20;i++){const a=i/20*TAU;line(dx+cos(a)*154,dy+sin(a)*154,dx+cos(a)*(i%5?140:126),dy+sin(a)*(i%5?140:126),MUC,i%5?5:9)}
  const an=-PI/2+(b>0?.4*(1-exp(-b*3))+.12*sin(b*16)*exp(-b*2):0)+(t5>-.9?inOut((t5+.9)/1.1)*TAU*3.35:0)+(t5>.2?.05*sin(s.t*40):0);line(dx-cos(an)*34,dy-sin(an)*34,dx+cos(an)*132,dy+sin(an)*132,HONG,14);dot(dx,dy,20,HONGD);
  const kx=lerp(cx-1500,cx-20,seg(b,-1.4,0,outCubic)),ky=lerp(cy+10,py-24,seg(b,-.5,-.05));kien(kx,ky,1.24,{nom:1,walk:b<0?1.5:0,look:t5>0?[-.1,.9]:[.6,0],mood:t5>-.4?.9:0,smile:t5>0?-.2:.8,open:t5>0?.4:0,flat:t5>0?.16+.05*sin(s.t*30)*exp(-t5):0});
  if(t5>0){bui(cx-480,960,t5,{r:180,c:'#ffd2c2'});bui(cx+480,960,t5,{r:180,c:'#ffd2c2',seed:8});for(let i=0;i<3;i++){const q=clamp(t5/1.1);at(cx+(i-1)*330,cy-150-sin(q*PI)*300*(.6+.3*i),t5*6+i);g.beginPath();for(let j=0;j<30;j++)g.lineTo(-36+j*2.4,14*sin(j*1.25));pen('#e8edf8',7);done()}}
  const p1=s.on('Từ năm',.4)-s.on('Gấp một tỉ',.3);if(p1>0){at(300,430,0,outBack(p1));dot(0,0,136,'#ffffffee');kien(8,40,.36,{});done();tag(300,600,'5 mg',{p:p1,size:62,b:MUC})}
  tag(1600,430,'5 tấn',{p:s.on('năm tấn',.35),size:104,b:HONG});tag(300,480,'× 1 tỉ',{p:s.on('Gấp một tỉ',.4),size:92,b:MUC,c:'#ffd23f'});done();tienCanh('hong')},

'chia-ganh'(s){const a=s.hit('Khỏe gấp triệu'),b=s.hit('nặng gấp tỉ'),m=s.on('Tính ra',.8),sm=s.hit('Sụm'),q=b>-.1?clamp((b+.1)/.22):0,an=lerp(-.13+.02*sin(s.t*3),.27,inCubic(q))+(b>.12?-.05*exp(-(b-.12)*4)*cos((b-.12)*14):0);
  bg('#0c7f86','#12b39f','#9be8a8');rays(960,700,{c:'#fff',a:.1,n:18});hills(860,'#0b6b78',{amp:40,seed:3});box(-100,880,2200,300,'#0a5563');for(let i=0;i<9;i++)oval(120+i*230,960+20*(i%2),90,14,'#0d6b77');
  const sh=b>.1?shake(20*exp(-(b-.1)*5)):sm>0?shake(18*exp(-sm*5)):[0,0];camera(960+sh[0],540+sh[1],lerp(1,1.06,m),0);if(m>0)g.translate(0,lerp(0,40,m));
  const px=960,py=700;duong(px,900,206,{n:3});at(px,py-4,an);khoiTo(rr2(-690,-24,1380,42,20),VANG,9);
  // phải: quả tạ có mặt kiến
  const roi=b>-.1?lerp(-900,0,inCubic(q)):-1200;at(520,-26+roi,-an);khoiTo(el2(0,-190,200,190),'#ea4438',30);for(let i=0;i<3;i++)curve(-150+i*20,-90+i*30,0,-40+i*28,150-i*20,-90+i*30,'#8c1d3f66',14);oval(-80,-290,50,24,'#ffffff66',-.5);eyes(0,-220,30,{gap:2.6,mood:-.2,look:[-.7,.1]});mouth(0,-160,60,{smile:.6});done();
  // trái: bó chân gồng
  if(b<.12){at(-530,-24,-an);for(let i=0;i<5;i++)chanGong(-90+i*45,0,i);done()}done();
  if(b>=.12){const u=b-.12;at(px-520+u*-70,py-60-u*980+u*u*520,u*3.4);for(let i=0;i<5;i++)chanGong(-90+i*45,70,i);done()}
  if(b>.1){shock(1490,900,b-.1,{r:520,c:'#eafff2'});bui(1500,890,b-.1,{r:230,c:'#d6ffe6'})}done();
  if(m<.5){tag(730,150,'sức chân\n× 1 triệu',{p:s.on('Khỏe gấp triệu',.4)*(1-m*2),size:58,b:NGOCD});tag(1480,150,'cân nặng × 1 tỉ',{p:s.on('nặng gấp tỉ',.35)*(1-m*2),size:58,b:HONG})}
  if(m>0){const k=smooth(m);at(960,lerp(1500,0,k));g.save();g.translate(-960,0);g.beginPath();g.rect(-700,-200,3400,1700);g.clip();pho();for(let i=0;i<4;i++)folk(i,[210,330,1590,1710][i],925,.5,{look:[i<2?.6:-.6,-.4],open:.5,mood:.5,lh:[-46,-190],rh:[46,-190]});g.restore();
    const f=sm>-.05?min(1,inCubic((sm+.05)/.2)):.1+.05*sin(s.t*24),y0=910;const H=lerp(640,150,f);softShadow(20,y0+4,260,26,.4);const kn=()=>{const d=hypot(50,H-10),a=atan2(H-10,50),b=a-Math.acos(clamp(d/660,0,1));return[-10+cos(b)*330,y0-H+sin(b)*330]},K=kn();limb(-10,y0-H,40,y0-10,330,330,-1,'#8c1d3f',132);limb(-10,y0-H,40,y0-10,330,330,-1,'#ea4438',104);path('M-60 868H130Q190 874 186 914H-90Z','#8c1d3f');dot(K[0],K[1],84,'#8c1d3f');dot(K[0]-3,K[1]-4,72,'#f2604a');eyes(K[0]-4,K[1]-12,21,{gap:2.6,mood:.9,look:[-.3,-.9],shut:f>.8?.75:0});mouth(K[0],K[1]+30,40,{smile:-.4,open:.5*f+.15});for(let i=0;i<3;i++){const q=frac(s.t*1.1+i/3);g.save();fade(1-q);dot(K[0]+90+60*q,K[1]-40+i*30+90*q*q,11,'#8fe9ff');g.restore()}
    at(-10,y0-H-20,.02*sin(s.t*20)*(1-f));for(let j=0;j<3;j++)for(let i=0;i<7-j*2;i++){const X=(i-(6-j*2)/2)*138,Y=-j*92;kien(X-10,Y,.29,{mood:.6,look:[0,.7],bob:.3,shadow:0,t:s.t+i})}done();
    if(sm>0){shock(0,y0,sm,{r:800,c:'#fff'});bui(-300,y0,sm,{r:220,c:'#fff0c2'});bui(300,y0,sm,{r:220,c:'#fff0c2',seed:4})}tag(-700,560,'mỗi chân gánh\n× 1.000',{p:s.on('một nghìn lần',.4),size:58,b:HONG});done()}},

'dau-hoi'(s){const q=s.hit('dấu hỏi'),l=s.on('Vậy thu nhỏ',.8,.3,inOut),d=s.on('thu nhỏ',.7,.1);bg('#14606e','#0f8f8c','#5fd6b4');for(let i=0;i<8;i++)box(-100,i*150,2200,70,'#ffffff0c');at(210,860,-.2);duong(0,60,190);done();khoiTo(el2(1770,220,150,150),'#ffd23f',18);dot(1770,220,108,'#7a3b1c');curve(1690,190,1760,150,1830,190,'#a8643a',10);
  const z=lerp(1.2,1.06,smooth(s.t/2));camera(lerp(820,960,l),540,z,.01);
  soTay(960,540,1.28,{rot:-.02,lat:l,trai(){if(l<.5||l>=1||1){if(l<1){if(l<.5)text(0,-236,'KẾT QUẢ 1',42,{c:HONGD,w:900});at(0,170,0,.86);kien(4,0,.8,{nom:1,flat:1,dizzy:1,bob:0});done()}else{at(0,150,0,.9);kien(-26,0,.7,{bob:0,load(){xeTai(100,-226,.92,{shadow:0,rot:-.05})}});line(-190,-330,190,10,HONG,18);line(190,-330,-190,10,HONG,18);done()}}},
   phai(){if(l>0){if(l>.5)text(0,-236,'THÍ NGHIỆM 2',42,{c:NGOCD,w:900});const k=lerp(1.02,.24,d);voi(-14,216,.68*k,{look:[-.4,-.4],mood:.6*d,nom:0,bob:0});g.setLineDash([16,14]);g.beginPath();g.roundRect(-226,-110,440,330,20);pen(alpha(NGOCD,.55),5);g.setLineDash([]);if(d>0)for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])arrow(a*196,b*150+56,a*(196-90*d),b*(150-66*d)+56,HONG,10,d)}},
   trangLat(){}});
  if(l<.5&&q>-.15)dauHoi(960-300,600-90,1.15,(q+.15)/.35,-.12);done();if(q>0)shock(660,520,q,{r:360,c:'#fff',w:18});butChi(lerp(1500,1720,l),lerp(960,1010,l)+8*sin(s.t*2),1.5,.6)}
});
function chanGong(x,y,i){at(x,y,.03*sin(T*9+i));khoiTo('M-20 0C-30-60-46-120-20-170C-6-196 24-190 30-160C44-110 24-60 20 0Z','#ea4438',9);dot(4,-196,30,'#ffd23f');oval(-8,-128,7,24,'#ffffff55',.1);box(-26,-14,54,16,'#8c1d3f',6);done()}

// ==== src/20-voi-gio.js
// THÍ NGHIỆM 2: VOI NHỎ BẰNG CHUỘT, ỐNG GIÓ
const CHAN_BAY=[1.15,-1.05,1.0,-1.2];
function dongHo(x,y,r,v,max2,o={}){const {so='',c=HONG,rung=0}=o,a0=PI*.8,a1=PI*2.2,k=v/max2,an=lerp(a0,a1,k)+rung*.05*sin(T*50);softShadow(x+10,y+r+10,r*.9,r*.12,.3);khoiTo(el2(x,y,r,r),'#fff6df',r*.08,{sh:'#e8c9a8'});ring(x,y,r,MUC,r*.09);g.save();g.lineCap='butt';ring(x,y,r*.76,'#e7d5f2',r*.13,a0,a1);ring(x,y,r*.76,c,r*.13,a0,max(a0+.01,lerp(a0,a1,min(1,k))));g.restore();for(let i=0;i<=10;i++){const a=lerp(a0,a1,i/10);line(x+cos(a)*r*.62,y+sin(a)*r*.62,x+cos(a)*r*(i%5?.55:.5),y+sin(a)*r*(i%5?.55:.5),MUC,r*.025)}
  line(x-cos(an)*r*.14,y-sin(an)*r*.14,x+cos(an)*r*.62,y+sin(an)*r*.62,HONGD,r*.07);dot(x,y,r*.1,MUC);if(so){text(x,y+r*.42,so,r*.3,{c:MUC,w:900});text(x,y+r*.68,'km/h',max(34,r*.17),{c:HONGD,w:800})}}
function gio(x0,x1,v,o={}){const {n=34,c='#ffffff',y0=-80,y1=1160,a=.55,seed=3}=o;g.save();for(let i=0;i<n;i++){const z=.5+.7*rand(seed+i*3),k=frac(rand(seed+i)-T*v*z*.7),x=lerp(x0,x1,rand(seed+i*7))+16*sin(T*2+i),y=lerp(y0,y1,k),l=(60+230*rand(i+seed))*min(1.6,.4+v*.7);g.globalAlpha=a*(.35+.65*rand(i*2+1));box(x,y,5+4*rand(i),l,c,4)}g.restore()}
function quatLon(x,y,w,v,o={}){const {met=0,co=0}=o;khoiTo(rr2(x-w*.6,y+30,w*1.2,330,40),MUC,14,{rim:.2});oval(x,y+40,w*.56,w*.13,'#3b2170');clip(()=>g.ellipse(x,y+36,w*.52,w*.115,0,0,TAU),()=>{oval(x,y+36,w*.52,w*.115,'#160936');for(let i=0;i<7;i++){const a=i*TAU/7+T*v;g.beginPath();g.moveTo(x,y+36);g.ellipse(x,y+36,w*.5,w*.11,0,a,a+.52);g.closePath();fill(i%2?'#ffcf3a':'#ff9a2e')}oval(x,y+36,w*.1,w*.03,HONG)});g.beginPath();g.ellipse(x,y+40,w*.54,w*.125,0,0,TAU);pen('#8f5bd0',12);
  eyes(x,y+190,30,{gap:3,mood:met?.9:-.1,look:[0,met?.6:-.8],lid:met?.45:0,lidc:'#3b2170',bc:'#fff'});mouth(x,y+246,62,{smile:met?-.6:.7,c:'#ffcf3a',open:0});if(met>0){smoke(x-w*.42,y+60,{c:'#c9b3e8',h:300,w:34});smoke(x+w*.42,y+60,{c:'#c9b3e8',h:340,w:38})}
  if(co>0){at(x+w*.42,y+150,.12*sin(T*4)-.2+(1-outBack(co))*1.6);line(0,0,0,-230,'#ffe9b8',14);g.beginPath();g.moveTo(4,-226);g.quadraticCurveTo(70,-250+16*sin(T*7),130,-222);g.quadraticCurveTo(150,-170+16*sin(T*7+1),134,-122);g.quadraticCurveTo(70,-140+16*sin(T*7),4,-116);g.closePath();fill('#fff');done()}}
function phongGio(k='#ff8f86'){bg('#b8336f','#ff6f7f','#ffb877');for(let i=0;i<11;i++)box(-60+i*190,-20,80,1200,alpha('#ffd9a0',.12));for(let i=0;i<5;i++){box(-100,120+i*230,2200,16,alpha('#7a1d5c',.35));for(let j=0;j<16;j++)dot(20+j*130,128+i*230,7,alpha('#7a1d5c',.5))}for(const[x,c]of[[90,VANG],[150,NGOC],[1790,NGOC],[1850,HONG]]){box(x,-40,34,1200,c);box(x,-40,11,1200,lite(c,.4));for(const Y of[200,560,900])box(x-9,Y,52,26,dark(c,.28),6)}}
const ongSau=(x0,x1)=>{g.save();fade(.9);g.fillStyle=hgrad(x0,x1,'#0a5a78','#1590a8','#0a5a78');g.fillRect(x0,-60,x1-x0,1300);g.restore();for(let i=0;i<7;i++)box(x0,40+i*190,x1-x0,6,'#ffffff18')},
 ongTruoc=(x0,x1)=>{g.save();fade(.2);poly([[x0+60,-60],[x0+170,-60],[x0+110,1200],[x0+20,1200]],'#fff');poly([[x1-120,-60],[x1-80,-60],[x1-110,1200],[x1-150,1200]],'#fff');g.restore();for(const x of[x0,x1]){box(x-17,-60,34,1300,'#ffcf3a',4);box(x-17,-60,11,1300,'#fff0b0');for(let i=0;i<6;i++){box(x-32,70+i*210,64,34,'#e8792b',8);dot(x-16,87+i*210,6,'#ffe27a');dot(x+16,87+i*210,6,'#ffe27a')}}};
function xeMay(x,y,s=1,o={}){const {t=T,sp=5}=o,b=3*sin(t*23);at(x,y,0,s);softShadow(0,4,240,18,.4);for(const X of[-150,160]){dot(X,-58,60,MUC);dot(X,-58,40,'#cfd8e8');for(let i=0;i<5;i++){const a=t*sp*4+i*TAU/5;line(X,-58,X+cos(a)*38,-58+sin(a)*38,MUC,6)}dot(X,-58,12,HONG)}
  g.translate(0,b);limb(20,-250,64,-104,84,84,-1,'#25407f',38);box(36,-106,76,20,MUC,10);path('M-230-170Q-210-210-140-204H-20Q0-150 60-104H110L150-250 188-236 168-130Q150-66 60-66H-70Q-90-130-160-122Q-210-120-230-170Z',HONG);path('M-140-204H-20Q0-150 60-104L20-90Q-60-150-140-160Z','#ff86ac');box(-190,-232,190,34,MUC,17);line(168,-240,150,-326,'#cfd8e8',14);line(150,-326,112,-338,MUC,16);dot(196,-226,24,'#fff3b0');glow(210,-226,120,'#ffe97a',.5);
  khoiTo('M-70-228C-80-330-60-400-4-402C52-400 60-320 50-230Z',NGOC,12);limb(6,-370,116,-336,72,72,1,'#0f8c80',30);dot(116,-336,17,'#ffbd8a');box(-20,-424,36,34,'#e58f63',10);khoiTo(el2(4,-480,66,64),'#ffbd8a',8);path('M-68-474C-72-566 78-572 76-482Q30-500-68-474Z',VANG);path('M-68-474Q30-500 90-480L88-466Q20-486-66-460Z','#e8a21e');eyes(26,-470,11,{gap:3,look:[.6,0]});mouth(30,-444,26,{smile:.9});done()}
function xeDap(x,y,s=1,o={}){const {t=T,sp=3}=o;at(x,y,0,s);for(const X of[-104,112]){ring(X,-62,54,MUC,12);for(let i=0;i<4;i++){const a=t*sp*3+i*PI/4;line(X-cos(a)*48,-62-sin(a)*48,X+cos(a)*48,-62+sin(a)*48,'#cfd8e8',3)}dot(X,-62,9,HONG)}const a=t*sp*2.4,px=0+26*cos(a),py=-62+26*sin(a),qx=-26*cos(a),qy=-62-26*sin(a);limb(-44,-196,qx,qy,80,80,-1,'#2a1a5e',30);
  line(-104,-62,0,-62,HONGD,13);line(0,-62,-40,-172,HONGD,13);line(-40,-172,-104,-62,HONG,13);line(-34,-150,82,-160,HONG,13);line(0,-62,82,-160,HONG,13);line(112,-62,76,-196,'#8fa0c0',13);line(76,-196,104,-212,MUC,12);box(-74,-188,66,16,MUC,8);dot(0,-62,15,VANG);
  limb(-44,-196,px,py,80,80,-1,'#3a2a86',32);khoiTo('M-76-186C-84-270-50-330-6-330C34-322 26-250-8-184Z','#fff3d6',10);limb(-6,-306,100,-214,72,72,1,'#ffb27d',22);dot(100,-214,14,'#ffb27d');box(-14,-350,30,34,'#e58f63',10);khoiTo(el2(8,-394,56,54),'#ffb27d',8);path('M-54-394C-58-470 70-474 68-402Q26-418-54-394Z',NGOC);path('M-54-394Q26-418 82-400L80-388Q14-402-52-382Z',NGOCD);eyes(28,-388,10,{gap:3,look:[.7,0]});mouth(32,-364,24,{smile:1,open:.4});done()}
const nhayTu=(t,H)=>{for(const h of H)if(t<h[1]){if(t<h[0])return{x:h[2],y:h[4],u:-1,v:0};const u=(t-h[0])/(h[1]-h[0]);return{x:lerp(h[2],h[3],u),y:lerp(h[4],h[5],u)-4*h[6]*u*(1-u),u,v:2*u-1}}const h=H[H.length-1];return{x:h[3],y:h[5],u:-1,v:0}};

KZ.enter({'voi-vao':{type:'wipe',dir:'right',len:.6},'voi-nhay':{type:'iris',x:960,y:560,len:.6},'ong-gio':{type:'wipe',dir:'down',len:.6},'gio-voi':{type:'push',dir:'up',len:.5},'gio-voi-nho':{type:'push',dir:'up',len:.5},'gio-kien':{type:'wipe',dir:'left',len:.5},'so-hai':{type:'push',dir:'up',len:.5}});
KZ.film({
'voi-vao'(s){const w=.62,vao=s.at('Voi thật'),k=clamp((s.t+.2)/(vao+.1)),di=1-seg(s.t,vao-.35,vao),x=lerp(-620,740,smooth(k)*.4+k*.6),st=di>.3?exp(-frac((s.t+.1)*w*2)*5):0,j=s.hit('không nhảy lên được'),h=s.hit('Có hứng'),nh=j>-.7?.17*seg(j,-.7,-.1)-.23*bump(j,-.05,.1,.45,.7)+.19*seg(h,-.2,.4)-.24*bump(h,.4,.52,.9,1.1)-.17*seg(h,.9,1.2):0,rg=(j>.0&&j<.6)||(h>.45&&h<1)?1:0;
  const sh=shake(12*st+7*rg);camera(960+sh[0],540+sh[1],lerp(1.05,1,s.p));phong('tim',{y:840});denTreo(330,70,1,NGOC,T+st*.8);denTreo(1130,40,.8,VANG,T+st);
  // xà nhảy cao
  for(const X of[1240,1760]){box(X-12,430,24,540,'#fff0cf',8);for(let i=0;i<6;i++)box(X-12,450+i*88,24,40,HONG);box(X-70,952,140,26,MUC,10)}at(1500,560+5*st,.004*sin(s.t*30)*st);khoiTo(rr2(-280,-11,560,22,11),VANG,5);for(let i=0;i<4;i++)box(-220+i*130,-11,50,22,HONG);done();
  if(rg||j>.1)for(let i=0;i<7;i++){const a=(i/6-.5)*2.6+PI/2,q=smooth(j/.5),X=x-20;g.beginPath();g.moveTo(X+cos(a)*170,975);g.lineTo(X+cos(a)*(170+110*q),975+34*q*sin(a)*rand(i+2));g.lineTo(X+cos(a)*(170+240*q),970+74*q*rand(i+6));pen('#4c1257',9)}
  voi(x,970,1.6,{walk:di>.02?w:0,sq:nh,mood:j>-.7?(h>1.1?.9:-.5*(1-rg)+.4):0,look:j>-.7?[.7,-.5]:[.5,.1],shut:rg?.9:undefined,smile:h>1.1?-.3:rg?-.4:.7,open:rg?.5:0,tai:.5*rg,flap:1+rg*2,voi:h>1.1?[330,-20]:[332+10*sin(T*1.7),-90-150*rg],hd:.05*rg});
  if(rg)for(let i=0;i<5;i++){const a=-2.6+i*.5,q=frac(s.t*2.2+i*.3);dot(x+300+cos(a)*(260+90*q),420+sin(a)*(190+90*q),13*(1-q)+3,'#8fe9ff')}
  const p=s.on('Có hứng mấy',.4,-.9);ti(1690,1016,.95,{dir:-1,look:[-.5,-.2],smile:-.1,rh:p>0?[86,-205]:undefined,cam:p>0?()=>{at(0,-30,.08,outBack(p));box(-8,0,16,60,'#e8a21e');g.scale(-1,1);box(-92,-98,184,110,KEM,14);text(0,-42,'0 cm',62,{c:HONGD,w:900});done()}:undefined});
  if(st>.4){bui(x-250,970,(1-st)*.5,{r:150,c:'#ffd2c2'})}done()},

'thu-voi'(s){const a=s.hit('Gạt cần xuống'),b=s.hit('nhỏ đi'),k=b>0?[0,.42,.84].reduce((n,o)=>n+(b>o?outBack((b-o)/.36):0),0)/3:0,z=s.on('sáu mươi lần',1.5,-.35,inOut),can=lerp(.15,-1,s.on('Gạt cần xuống',.4,.1,outBack)),mx=960,my=880,ms=.86,beam=bump(b,-.1,.1,1.3,1.7),NHO=.15,Z=lerp(1,6,z);
  camera(960,my-70-(my-610)*(1-z)/Z,Z);phong('tim',{y:830});{const q=s.on('Năm tấn',.6,.1,outBack);if(q>0)ti(mx+92,my+lerp(330,66,q),.57,{look:[-.4,1],open:.5,smile:1,mood:.4,shadow:0,lh:[-60,-120],rh:[60,-120]})}const o={can,beam,hy:lerp(-820,-560,k),look:[0,.7],open:.6*beam,bc:'#bff6ff',tag:z<.04};may(mx,my,ms,{...o,part:'back'});
  const vs=lerp(1.02,NHO*.92,k),vx=lerp(mx-10,mx-NHO*330,k);
  // cân thước kẻ trên viên đường (thế giới tí hon)
  const m=s.hit('chuột nhà'),q=clamp((m+1.1)/.7),an=q<1?lerp(0,-.12,smooth(k)*z):-.12*0+.1*exp(-(m+.4)*3)*cos((m+.4)*9);
  if(k>.8){at(mx,my+2,0,NHO);duong(0,40,108,{});at(0,-150,an);khoiTo(rr2(-640,-18,1280,34,8),VANG,8);for(let i=0;i<25;i++)line(-610+i*51,-16,-610+i*51,i%5?-4:4,MUC,5);
    voi(-330,-16,.92,{sq:.06*beam,look:q>.2?[.9,.1]:[.3,-.5],smile:1,open:q>=1?.5:0,shadow:.5,voi:[330,-150]});const xm=lerp(900,370,outCubic(q)),ym=-16-(q<1?160*sin(q*PI):0);if(q>0)chuot(xm,ym,1.55,{dir:-1,look:[.8,-.1],smile:1,open:q>=1?.4:0,rh:[150,-150]});done();done()}
  else voi(vx,my-4,vs,{sq:.05*sin(s.t*24)*beam,mood:.8*beam,open:.6*beam,look:[.2,-.8],tai:.4*beam});
  if(z<.3)may(mx,my,ms,{...o,part:'front'});for(let i=0;i<3;i++)shock(mx,my-200,b-[0,.42,.84][i],{r:620*(1-i*.25),c:'#dff9ff',w:20,dur:.5});done();
  tag(1500,240,'5 tấn',{p:s.on('Gạt cần',.4)*(1-smooth((k-.3)*4)),size:90,b:HONG});tag(560,220,'≈ 23 gam',{p:s.on('hơn hai mươi gam',.45),size:96,b:NGOCD})},

'voi-nhay'(s){const A=s.at('nhảy')-.15,B=s.at('Chân yếu đi'),C=s.at('Tính theo'),D=s.at('sáu mươi lần'),G=930;
  const H=[[A,A+.75,420,820,G,G-330,210],[A+.95,A+1.6,820,1330,G-330,G,90],[B,B+.8,1330,2090,G,G,330],[B+1.15,B+1.75,2090,2560,G,G-110,190]];let t=C;while(t<s.d+.5){const du=.92;H.push([t,t+du,2560,2560,G-110,G-110,t>D-.3?500:330]);t+=du}
  const p=nhayTu(s.t,H),cx=lerp(520,2560,smooth((p.x-420)/2140)),dat=p.u<0?0:p.u>.86?(p.u-.86)/.14:0,truoc=H.reduce((n,h)=>{const q=h[0]-s.t;return q>0&&q<.14?1-q/.14:n},0),sq=.2*truoc-.1*(p.u>0&&p.u<.3?1:0)+.1*dat;
  bg('#ff7f8e','#ffa77f','#ffd98f');const dx=cx-960;for(let i=0;i<9;i++){const x=i*430-dx*.25-300;khoiTo(rr2(x,120+60*rand(i),150,760,14),[HONG,NGOC,VANG,'#8f5bd0','#ff9a2e'][i%5],14);box(x+16,190+60*rand(i),118,16,'#ffffff88',6);box(x+16,220+60*rand(i),118,60,'#ffffff44',8);if(i%3===1){dot(x+290,640,140,'#ffe27a');dot(x+290,640,100,'#fff6df');line(x+290,640,x+290,570,MUC,10);line(x+290,640,x+340,660,MUC,10);box(x+230,770,120,120,'#e8a21e',12)}}
  box(-100,850,2200,400,'#a8326f');box(-100,850,2200,16,'#ff86ac');
  camera(cx,lerp(540,470,s.on('sáu mươi lần',.6)),lerp(1.05,1,s.p));
  for(let i=0;i<30;i++)oval(i*150-300,1010+30*(i%3),70,8,'#c4437f');
  [['#16b8a2',0],['#ffcf3a',1],['#8f5bd0',2]].forEach(([c,i])=>{const y=G-110*(i+1);khoiTo(rr2(640+i*22,y,430-i*30,108,12),c,10);box(660+i*22,y+18,390-i*30,14,'#ffffff66',5);box(1050-i*8,y+12,18,84,'#fff6df',4)});
  if(s.t>A+1&&s.t<C)0;const dc=B+.4-s.t;chuot(1710,G,1.15,{dir:-1,look:[dc>0?.5:-.7,-.9],mood:abs(dc)<.5?.9:0,open:abs(dc)<.5?.6:0,smile:.8});
  const nen=.0+(p.x>2500?max(dat,truoc)*.45:0);khoiTo(rr2(2270,G-110+50*nen,580,112-50*nen,26),'#ffe27a',12);for(let i=0;i<16;i++)oval(2310+rand(i)*500,G-86+50*nen+rand(i*3)*(70-40*nen),10+9*rand(i+5),7,'#e8a21e');
  if(p.u>0&&p.u<.6)for(let i=0;i<4;i++)curve(p.x-120+i*70,p.y+40,p.x-120+i*70,p.y+90,p.x-120+i*70,p.y+90+60*(1-p.u),'#ffffffaa',9);
  voi(p.x,p.y+nen*46,.86,{sq,rot:p.u>=0?.16*p.v:0,tai:p.u>=0?.75:.1,flap:2.4,legs:p.u>=0?[.75,-.6,.6,-.8]:null,smile:1,open:p.u>=0?.8:.2,look:[.5,p.u>=0?-.4:.1],voi:p.u>=0?[400,-330]:[340,-120],voi1:[400,-250],voi2:[380,-180],shadow:p.u>=0?0:1});if(p.u>=0)softShadow(p.x,(p.x>640&&p.x<1070?G-330:p.x>2270?G-108:G)+4,190*(1-.4*sin(p.u*PI)),16,.3);done();
  for(let i=0;i<4;i++){const x=((i*700-dx*1.6)%2800+2800)%2800-300;at(x,1130,.5+i,1);box(-26,-420,52,440,i%2?'#7a1d5c':'#8a2a78',10);poly([[-26,-420],[26,-420],[0,-490]],'#5b1450');done()}
  tag(1480,985,'khỏe gấp 60 lần',{p:s.on('sáu mươi lần',.4),size:64,b:NGOCD})},

'ong-gio'(s){const k=smooth((s.t-.1)/(s.at('thổi ngược')+.6)),m=s.on('Gió phải mạnh',1),v=lerp(1.2,2.6,m)*smooth(s.t/1.5+.25);phongGio();camera(960,lerp(1000,540,k)-20*k,lerp(1.5,1,k));
  ongSau(980,1560);gio(1000,1540,v,{n:40});for(let i=0;i<5;i++){const q=frac(rand(i)-s.t*.45*v);giay(1050+i*110+40*sin(s.t*3+i),lerp(-60,1000,q),50,36,s.t*5+i,null,[VANG,HONG,'#fff'][i%3])}
  quatLon(1270,760,640,8*v,{});ongTruoc(980,1560);
  box(960,0,620,60,MUC,14);for(let i=0;i<7;i++)poly([[1000+i*80,60],[1050+i*80,60],[1025+i*80,16]],VANG);
  // hàng chờ
  khoiTo(rr2(-60,900,960,300,30),'#7a1d5c',14);for(let i=0;i<9;i++)box(-40+i*106,912,50,12,VANG,5);const nh=i=>max(0,sin(s.t*3.2+i*1.7))*16;ti(210,900-nh(0),1.12,{look:[.8,-.5],mood:.3,khan:0,open:.2+.2*m,lh:[-70,-130],rh:[60,-140],hair:.5*m});voi(520,902-nh(1)*.4,.74,{look:[.8,-.5],smile:1,voi:[400,-420+20*sin(s.t*3)],voi1:[420,-260],voi2:[420,-330],tai:.3*m,flap:2});kien(806,902-nh(2),.42,{look:[.6,-.8],smile:1,antenna:1});
  if(m>0)for(let i=0;i<3;i++)dauHoi([210,520,806][i],[290,430,690][i],[.62,.62,.5][i],s.on('từng đứa',.4,.5-.15*i),.1*(i-1),[HONG,NGOCD,HONGD][i]);done()},

'gio-nguoi'(s){const l=s.hit('lơ lửng'),k=smooth((l+.5)/1),v=lerp(1,3.4,smooth(s.t/2.4)),y=lerp(880,520,outBack(k))+18*sin(s.t*5)*k;phongGio();const sh=shake(3*k);camera(960+sh[0],540+sh[1],lerp(1.08,1,s.p));ongSau(180,1240);gio(210,1210,v,{n:52});if(k<1)quatLon(710,970,1000,26,{});
  const x=710+60*sin(s.t*1.4)*k,r=lerp(0,1.38,k)+.06*sin(s.t*7)*k,f=.5+.5*sin(s.t*31);at(x-390*k,y,0);ti(-lerp(0,60,k),lerp(120,40,k),1.7,{rot:r-.0,shadow:0,hair:k*1.6,ma:k*f*1.6,open:.5+.35*k*f,smile:.9,mood:.7*k,look:[.2,-.2],dep:k<.5,lh:k>.3?[-136,-176+10*sin(s.t*19)]:undefined,rh:k>.3?[136,-180+10*sin(s.t*21)]:undefined,lf:k>.3?[-84,-46+10*sin(s.t*17),-1,.5]:undefined,rf:k>.3?[84,-50+10*sin(s.t*18),1,-.5]:undefined});done();
  for(const d of[0,1]){const q=(l-.1-d*.35)/.9;if(q>0&&q<1){at(420+d*520,lerp(620,-160,inCubic(q)),q*9+d,1.6);box(-40,-10,80,20,HONG,10);curve(-10,-8,10,-40,30,-8,VANG,10);done()}}
  gio(210,1210,v,{n:14,seed:40,a:.8});ongTruoc(180,1240);dongHo(1560,500,270,lerp(20,195,smooth(s.t/(s.at('ki lô mét')||3)))+3*sin(s.t*9),360,{so:'≈ '+(round(lerp(20,195,smooth(s.t/(s.at('ki lô mét')||3)))/5)*5>=190?'200':round(lerp(20,195,smooth(s.t/(s.at('ki lô mét')||3)))/5)*5),c:NGOC});done()},

'gio-voi'(s){const h=s.hit('hơn ba trăm'),n=s.hit('Cái quạt'),nn=s.on('xin nghỉ việc',.5),yeu=smooth(n/.5),v=lerp(4,.35,yeu),y=lerp(640,520,smooth(s.t/1.6))+yeu*70,sh=shake(lerp(9+13*clamp(h+.3),0,yeu));phongGio();camera(960+sh[0],540+sh[1]+90*yeu,1);ongSau(180,1240);gio(210,1210,v,{n:60});quatLon(710,lerp(1010,930,yeu),1010,lerp(34,1.5,yeu),{met:yeu,co:nn});
  voi(610,y+240-130*yeu,1.3,{shadow:0,rot:.05*sin(s.t*22)*(1-yeu),legs:yeu>.5?null:CHAN_BAY,tai:1-yeu*.7,flap:3.4*(1-yeu)+.5,mood:.9,open:.7*(1-yeu),smile:yeu>.5?.1:.3,look:yeu>.5?[0,.9]:[.3,-.3],voi:yeu>.5?[330,-60]:[420,-420+40*sin(s.t*17)],voi1:yeu>.5?undefined:[430,-300],voi2:yeu>.5?undefined:[400,-350],lanh:0,nom:1});
  gio(210,1210,v,{n:16,seed:40,a:.8*(1-yeu)});ongTruoc(180,1240);if(h>-.3)for(let i=0;i<9;i++){const q=(h+.3-i*.13)/.9;if(q>0&&q<1){const d=i%2?1:-1,X=(d>0?1240:180),Y=160+i*90;at(X+d*q*420,Y-240*q+620*q*q,q*14+i);box(-22,-9,44,18,'#cfd8e8',4);box(14,-18,16,36,'#8fa0c0',4);done()}}
  dongHo(1560,480,270,lerp(200,330,smooth((h+.9)/.8))*(1-yeu)+20*yeu,360,{so:yeu>.6?'0':h>-.1?'> 300':'…',rung:1-yeu,c:HONG});done()},

'gio-voi-nho'(s){const k=s.on('bốn mươi',.6),x0=120,x1=1060,q=s.t*1.7,tai=lerp(.35,1,s.on('dang tai',.5)),vx=510+150*sin(q),vy=500+120*sin(q*2+.5),loop=s.on('dang tai',1.6,.1,inOut)*TAU;phongGio();
  // phố bên phải
  g.save();g.beginPath();g.moveTo(1190,-20);g.lineTo(1960,-20);g.lineTo(1960,1100);g.lineTo(1120,1100);g.closePath();g.clip();g.fillStyle=vgrad(0,900,'#7fe6dc','#fff0b8');g.fillRect(1000,0,960,1080);const dx=s.t*620;for(let i=0;i<7;i++){const X=((i*300-dx*.35)%2100+2100)%2100+850;nhaOng(X,840,.95+.25*rand(i),{c:['#ffd86b','#ff9db0','#9ff0d8','#ffb877'][i%4],shadow:0})}for(let i=0;i<4;i++){const X=((i*420-dx*.7)%1680+1680)%1680+950;tree(X,850,.8,{seed:i,c:i%2?'#2fbf71':'#16b8a2'})}box(1000,840,1000,300,'#5b3a86');box(1000,840,1000,18,'#ffe9c4');for(let i=0;i<6;i++)box(((i*260-dx)%1560+1560)%1560+900,990,130,16,'#ffe27a',6);xeMay(1545,960,1.02,{});g.restore();line(1190,-20,1120,1100,'#fff',18);
  ongSau(x0,x1);gio(x0+30,x1-30,1.15,{n:32});const hy=lerp(0,0,k);
  at(vx,vy,.16*cos(q)*2*.6+loop);voi(0,190,.98,{shadow:0,legs:CHAN_BAY.map((a,i)=>a*(.75+.18*sin(s.t*6+i))),tai,flap:2.2,smile:1,open:.55+.3*sin(s.t*5),look:[.4,-.2],shut:tai>.8?1:undefined,voi:[430,-330+30*sin(s.t*4)],voi1:[420,-270],voi2:[430,-260]});done();
  gio(x0+30,x1-30,1.15,{n:9,seed:40,a:.7});ongTruoc(x0,x1);dongHo(1150,250,176,lerp(330,42,smooth(s.t/1.6)),360,{so:'≈ '+(s.t>1.5?40:round(lerp(330,42,smooth(s.t/1.6))/10)*10),c:VANG})},

'gio-kien'(s){const q0=s.at('lúc rơi')-.15,q1=s.at('Nó đáp xuống')+.12,q=clamp((s.t-q0)/(q1-q0)),dap=s.t-q1,ph=s.hit('phủi chân'),cam=s.hit('Kiến thôi nhé'),fy=lerp(250,2790,q*q*.25+q*.75),cy=lerp(0,1880,smooth(clamp((fy-520)/2150))),di=s.hit('đi tiếp');
  bg('#5cc8f2','#aeeaf2','#fff0b8');sun(1790,190-cy*.03,84,{halo:1.8});clouds(6,{y0:80,y1:520,s:1.2});city(1500-cy*.32,{c:'#ff9db0',win:'#fff3c0',h:620,seed:4,n:12,lit:.3});
  const z=lerp(1.16,1,smooth(s.t/2));camera(lerp(1080,960,smooth(s.t/2)),540,z);g.save();g.translate(0,-cy);
  // dãy nhà ống và con đường dựng đứng trên tường cho người đạp xe thi tốc độ
  nhaOng(-330,2780,4.3,{c:'#9ff0d8'});nhaOng(2230,2780,3.7,{c:'#ffb7a0'});nhaOng(560,2780,4.7,{c:'#ffd86b'});
  if(q>0||s.t>q0-1){box(380,560,150,2230,'#5b3a86');for(let i=0;i<17;i++)box(449,590+i*132,12,70,'#ffd86b',4)}
  box(-300,2780,2600,900,'#7a5a9c');box(-300,2780,2600,20,'#ffe9c4');for(let i=0;i<11;i++)line(i*260-280,2800,i*300-400,3400,'#694a8c',8);tree(1830,2790,2.2,{c:'#16b8a2'});for(const[X,c]of[[60,HONG],[1720,NGOC]]){khoiTo(`M${X-64} 2680H${X+64}L${X+46} 2796H${X-46}Z`,c,10);leafy(X,2690,.6,0,{a:'#0f8c80',b:'#2fbf71'})}
  // mép ban công: kiến đứng đo mình rồi bước ra
  box(1160,330,360,30,'#ff9a5c',8);box(1160,360,360,14,'#c9643a',4);line(1500,374,1240,520,'#c9643a',14);
  // người đạp xe
  if(s.t>q0-.7){const v=clamp((s.t-q0+.7)/.7),hd=clamp((dap+.1)/.5),ro=lerp(PI/2,0,smooth(hd)),yb=min(2579,lerp(120,fy+20*sin(s.t*2),v));at(lerp(530,880,smooth(hd)),hd>0?2786-207*sin(ro):yb,ro,1.25);xeDap(0,0,1,{sp:hd<1?3:0});done()}
  const wait=s.t<q0,X=1340+(wait?0:190*smooth(q*7)*(1-smooth((q-.4)*2))+70*sin((s.t-q0)*2)*(1-q))+(di>0?di*170:0),gio2=q>0&&q<1;if(gio2)for(let i=0;i<5;i++)curve(X-150+i*70,fy-250-20*(i%2),X-150+i*70+10*sin(s.t*9+i),fy-310,X-150+i*70,fy-380,'#fff',8);
  const phui=ph>-.2&&di<0;if(phui)for(let i=0;i<6;i++){const u=frac(s.t*2+i/6);g.save();fade(1-u);dot(X+130+70*u*(i%2?1:-.4),2740-50*u,9,'#fff3d6');g.restore()}
  kien(X,wait?332:min(2790,fy+82-150*sin(PI*clamp(q*5))),lerp(.62,.78,smooth(q*3)),{swim:gio2?1:0,shadow:gio2?0:1,rot:gio2?.12+.16*sin(s.t*2.2):0,walk:di>0?1.4:0,smile:1,look:wait?[.3,.8]:[.4,.1],open:gio2?.35:.1,arms:phui?[[120+22*sin(s.t*24),-60],[152-22*sin(s.t*24),-74]]:undefined});bui(X,2790,dap,{r:110,c:'#fff3d6'});
  if(wait){const u=s.on('cả phân',.5,.2),L=1170,R2=1490;if(u>0){line(L,400,lerp(L,R2,u),400,MUC,9);for(const x of[L,R2])if((x-L)/(R2-L)<=u)line(x,384,x,416,MUC,9)}
    const o=clamp((s.hit('khỏi cần ống')+.1)/.9);if(o<1){at(1340+520*o,200-300*sin(o*PI)*.5+900*o*o,1.9*o);g.save();fade(.3);box(-230,-260,460,410,'#fff');g.restore();for(const x of[-230,230]){box(x-14,-270,28,430,VANG,6);box(x-14,-270,9,430,'#fff0b0')}box(-250,-282,500,24,CAM,8);poly([[-170,-250],[-110,-250],[-150,140],[-200,140]],'#ffffff77');done()}}
  // Tí định thử: biển cấm
  if(dap>-.4){const u=outBack(clamp((cam+.05)/.35));ti(330,2990,.98,{look:cam>0?[.7,-.2]:[.7,-.7],open:cam>0?.35:.6,smile:cam>0?.1:1,mood:cam>0?.5:0,lh:[-96,-210],rh:cam>0?[90,-60]:[96,-210],ma:cam>0?.4:0});if(cam>-.05){at(560,2990,-.04,u);line(0,0,0,-300,'#fff',20);dot(0,-380,118,'#fff');dot(0,-380,106,'#ef3355');dot(0,-380,80,'#fff');at(4,-338,0,.2);ti(0,0,1,{shadow:0,lh:[-120,-240],rh:[120,-240],t:1});done();line(-60,-440,60,-320,'#ef3355',22);done()}}
  g.restore();tag(1330,520,'dài cỡ 1 phân',{p:s.on('cả phân',.4)*(1-clamp((s.t-q0+.4)/.3)),size:52,b:HONGD});tag(1610,850,'≈ 15 km/h',{p:s.on('người đạp xe',.4)*(1-clamp((dap+.2)/.3)),size:66,b:HONG});done()},

'so-hai'(s){const n=s.hit('Nhỏ sướng'),k=n>-.2?outBack((n+.2)/.45):0,g2=s.on('muốn thử',.4);bg('#ffb35c','#ff7f6d','#c9417f');for(let i=0;i<8;i++)box(-100,i*150,2200,70,'#ffffff12');camera(960,lerp(540,600,k),lerp(1.12,1.04,smooth(s.t/2)));
  soTay(960,500,1.24,{rot:.02,trai(){text(0,-236,'KẾT QUẢ 2',42,{c:HONGD,w:900});at(-10+16*sin(s.t*1.4),110+22*sin(s.t*2.2),.1*sin(s.t*1.9));voi(0,90,.58,{nom:0,legs:CHAN_BAY,tai:1,flap:2,shadow:0,smile:1,open:.4,voi:[420,-320],voi1:[420,-270],voi2:[430,-250]});done();gio(-200,200,.8,{n:12,y0:-190,y1:130,c:'#9fdcd2',a:.9})},
   phai(){text(0,-236,'THÍ NGHIỆM 3',42,{c:NGOCD,w:900});g.save();fade(s.on('Ghi sổ',.6,-.6));g.setLineDash([18,16]);ring(0,60,150,alpha(NGOCD,.5),6);g.setLineDash([]);text(0,66,'ai thử?',62,{c:alpha(NGOCD,.99).slice(0,7),w:800});g.restore()}});
  dauHoi(410,690,.8,s.on('cú rơi càng hiền',.35),.14,NGOC);
  if(k>0){const J=g2*70*abs(sin((s.t)*7));for(const[i,x]of[[1,330],[3,1650]])folk(i,x,1270+(1-k)*500-60*g2*abs(sin(s.t*6+i)),1.5,{lh:[-56,-160],rh:[58,-160+8*sin(s.t*9+i)],open:.6,look:[x<900?.6:-.6,-.5]});ti(890,1240+(1-k)*760-J,1.72,{rh:[82,-212+8*sin(s.t*12)],lh:[-110,-60],open:.85,smile:1,look:[0,-.3],hair:.6})}done()}
});

// ==== src/30-giot-nuoc.js
// THÍ NGHIỆM 3: NGƯỜI BẰNG HẠT LẠC GẶP NƯỚC
let _dem=null;
function bong(draw,c){                               // bóng một màu của hình bất kỳ (để làm lớp nước bọc ngoài)
  _dem=_dem||Object.assign(document.createElement('canvas'),{width:W,height:H});const keep=g,m=g.getTransform(),ck=KZ.check;KZ.check=false;g=_dem.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);g.lineCap=g.lineJoin='round';g.save();g.setTransform(m);draw();g.restore();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g=keep;KZ.check=ck;return _dem}
function vienNuoc(draw,w,o={}){const {a=.6,c='#57d3ff',n=18,dy=0}=o,b=bong(draw,c);g.save();g.setTransform(1,0,0,1,0,0);const L=layer2();const q=L.getContext('2d');q.clearRect(0,0,W,H);for(let i=0;i<n;i++){const t=i/n*TAU,k=w*(1+.1*sin(t*3+T*5));q.drawImage(b,cos(t)*k,sin(t)*k+dy*max(0,sin(t)))}q.drawImage(b,0,0);g.globalAlpha*=a;g.drawImage(L,0,0);g.restore();draw();g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha*=a*(o.phu??.2);g.drawImage(L,0,0);g.restore()}
let _dem2=null;const layer2=()=>_dem2=_dem2||Object.assign(document.createElement('canvas'),{width:W,height:H});
function hatLac(x,y,s,o={}){at(x,y,o.rot||0,s);softShadow(0,2,90,14,.4);const d='M0 0C-70 0-96-60-84-120C-78-160-56-176-58-210C-62-250-92-290-78-350C-66-410 66-410 78-350C92-290 62-250 58-210C56-176 78-160 84-120C96-60 70 0 0 0Z';khoiTo(d,'#e8b067',16);g.save();g.clip(new Path2D(d));for(let i=-3;i<=3;i++)curve(i*26,-400,i*30+(i<0?14:-14),-205,i*28,0,'#b97a3a88',6);for(let j=0;j<9;j++)curve(-100,-30-j*46,0,-14-j*46,100,-30-j*46,'#b97a3a66',5);g.restore();done()}
function theGioiLa(o={}){                            // mặt lá sen nhìn từ tầm mắt kẻ tí hon
  const {dx=0,y=800}=o;stamp('la-sen'+y,-200,-120,2320,1320,()=>{g.translate(200,120);g.fillStyle=vgrad(-120,y,'#0c3f9c','#1585cf','#6fe0e6');g.fillRect(-200,-120,2320,1320);glow(1450,170,560,'#d8fff0',.55);
    for(let i=0;i<9;i++){const X=-60+i*250+60*rand(i),h=330+260*rand(i+3);box(X,y-h,20,h+100,i%2?'#1470a8':'#1a86b8',8);oval(X+10,y-h,150+70*rand(i),34,i%2?'#1470a8':'#1a86b8');oval(X-10,y-h-8,110+60*rand(i),18,'#38a9cf')}
    const sen=(X,Y,S)=>{at(X,Y,0,S);box(-14,0,28,900,'#0f8c80');for(const a of[-1.25,1.25,-.85,.85,-.45,.45,0]){at(0,20,a);path('M0 0C-92-90-76-240 0-330C76-240 92-90 0 0Z',abs(a)>1?'#d93a80':abs(a)>.6?'#f2559a':'#ff86b8');path('M0-10C-40-90-30-220 0-318C6-220 4-90 0-10Z','#ffffff2e');done()}oval(0,14,70,24,VANG);done()};sen(330,520,1.15);sen(1690,600,.86);sen(1080,470,.5)},1);
  stamp('la-sen-dat'+y,-200,y-90,2320,560,()=>{g.translate(200,90-y);g.beginPath();g.moveTo(-200,y+20);g.bezierCurveTo(300,y-60,700,y+6,1000,y-24);g.bezierCurveTo(1400,y-70,1800,y-10,2120,y+16);g.lineTo(2120,1400);g.lineTo(-200,1400);g.closePath();fill(vgrad(y-60,1120,'#3fd69a','#12a07e','#0b7a70'));g.save();g.clip();for(let i=-8;i<=8;i++){curve(960+i*70,y-60,960+i*190,y+120,960+i*560,1300,'#8ff0b8',12);curve(960+i*70+10,y-60,960+i*190+14,y+120,960+i*560+20,1300,'#0d8a74',6)}for(let i=0;i<70;i++)oval(-150+rand(i)*2200,y+10+rand(i*3)*330,9+10*rand(i),4,'#7be8ae77');g.restore()},1);
  for(let i=0;i<5;i++)giot(120+i*440+30*rand(i),y+16+30*(i%2),16+20*rand(i+2),{w:.01,sang:0})}
const phanTu=(x,y,r,o={})=>{const {a=0,mood=0,look=[0,0],c='#2f7df0',smile=.6,open=0}=o;at(x,y,a);for(const d of[-1,1])khoiTo(el2(d*r*.78,r*.66,r*.46,r*.46),'#ffe9c9',r*.1);khoiTo(el2(0,0,r,r),c,r*.18);g.rotate(-a);eyes(0,-r*.12,r*.24,{gap:2.7,look,mood,shut:blink(T,x*.013+y*.007)});mouth(0,r*.34,r*.5,{smile,open});done()};

KZ.enter({'nguoi-lac':{type:'zoom',x:900,y:700,len:.7},'giot-suong':{type:'wipe',dir:'left',len:.6},'da-nuoc':{type:'zoom',x:1240,y:640,len:.8},'dinh-tay':{type:'cut'},'ao-nuoc-to':{type:'wipe',dir:'right',len:.6},'khan-giay':{type:'cut'},'gong-vo':{type:'iris',x:960,y:560,len:.7}});
KZ.film({
'nguoi-lac'(s){const b=s.hit('nhỏ đi'),k=seg(b,-.1,1.5,inOut),Z=exp(lerp(0,Math.log(9.2),k)),can=lerp(.1,-1,seg(b,-.5,-.1,outBack)),beam=bump(b,-.15,.05,1.4,1.8),mx=960,my=880,ms=.86,ty=lerp(my,905,k),vao=clamp(s.t/.9),d=s.hit('Dự đoán');
  g.save();g.translate(960,ty);g.scale(Z,Z);g.translate(-mx,-my);phong('xanh',{y:830});const o={can,beam:beam*(1-k),hy:-620,look:[0,.8],open:.6*beam,bc:'#ffd9ec'};may(mx,my,ms,o);hatLac(mx+26,my-1,.115);hatLac(mx+66,my+3,.1,{rot:1.45});duong(mx-46,my+6,15,{});g.restore();
  if(k>.7){g.save();fade((k-.7)*3);for(let i=0;i<4;i++){const q=frac(s.t*.16+i/4);dot(200+i*480+30*sin(s.t+i),900-q*900,12+10*rand(i),'#ffffff44')}g.restore()}
  const bx=lerp(960,820,k),jp=vao<1?-260*sin(vao*PI):0;ti(lerp(lerp(500,960,vao),bx,k*1),ty+jp-4,lerp(1.0,1.02,k),{khan:1,mood:.6*beam,look:k>.9?(d>0?[.2,-.6]:[.9,-.1]):[.1,-.3],open:beam>.2?.6:k>.95?.4:0,smile:1,hair:beam,rh:k>.95?[84,-190+10*sin(s.t*9)]:undefined,cam:k>.95?()=>{at(0,-10,.5+.3*sin(s.t*9));box(-9,-120,18,130,'#ffb52e',7);khoiTo(rr2(-30,-190,60,74,14),HONG,8);for(let i=0;i<4;i++)box(-46,-184+i*17,18,9,'#fff',3);done()}:undefined});
  if(k>.95){const q=seg(b,1.3,1.8);g.save();g.setLineDash([20,16]);line(560,905-452,lerp(560,1420,q),905-452,'#ffe27a',7);g.setLineDash([]);g.restore();tag(500,452,'1,7 cm',{p:q,size:54,b:HONG,r:0})}
  if(d>0){const q=outBack(d/.4),X=1530,Y=330;for(const[a,b2,r]of[[1000,470,14],[1090,440,22],[1200,410,32]])dot(a,b2,r*q,'#fff');at(X,Y,0,q);for(const[a,b2,r]of[[-190,10,130],[-70,-70,150],[90,-60,150],[200,20,130],[60,80,150],[-90,80,140]])dot(a,b2,r,'#fff');giot(130,120,92,{});at(-70,150,0,.48);ti(0,0,1,{khan:0,smile:1,shut:1,shadow:0,lh:[-60,-150],rh:[60,-150]});done();for(let i=0;i<4;i++){const u=frac(s.t*.9+i/4);dot(60-i*40-20*u,30-100*sin(u*PI)+u*70,11,'#36c9f5')}done()}},

'giot-suong'(s){const q=s.hit('Nó không chảy'),da=s.on('nước có da',.5),go=[0,.42,.84].map(o=>q-o).filter(x=>x>0&&x<.42),r=236,cx=1240,cy=905,wb=.012+go.reduce((n,x)=>n+.045*exp(-x*7),0);theGioiLa({});camera(lerp(1000,1040,s.p),lerp(560,600,s.p),lerp(1.02,1.16,smooth(s.p)));theGioiLa({});
  const vao=clamp(s.t/1.7),tx=lerp(260,852,smooth(vao)),k=go.length?go[0]:9,tay=q>0?(k<.12?1:0):0;
  if(da>0)for(let i=0;i<3;i++)ring(cx,cy-r*.84,r*(1.02+.16*frac(s.t*.7+i/3)),alpha('#e9fdff',da*(1-frac(s.t*.7+i/3))),12);
  giot(cx,cy,r,{w:wb,lom:q>0&&k<.4?-16*exp(-k*9):0,trong(){g.save();fade(.85);g.translate(cx+20,cy-r*.84);g.scale(-1,-1);g.scale(.86,.86);oval(0,140,300,130,'#16a685');for(const[X,S]of[[-90,.42],[90,.34]]){at(X,40,0,S);for(const a of[-1,1,-.5,.5,0]){at(0,20,a);path('M0 0C-92-90-76-240 0-330C76-240 92-90 0 0Z',a?'#f2559a':'#ff86b8');done()}done()}at(130,150,0,.3);ti(0,0,1,{shadow:0});done();g.restore()}});
  const tm=q>0?[(cx-r*.985-tx)/1.35-(tay?0:26),-(cy-(cy-r*.9))/1.35+124]:null;ti(tx,cy+8,1.35,{khan:1,walk:vao<1?1.1:0,look:[.9,0],smile:.6,open:da*.6,mood:q>0?.5:0,rh:tm||undefined});
  const cb=s.on('cao ngang ngực',.5);if(cb>0&&q<.6){g.save();fade(1-clamp(q*2));g.setLineDash([18,14]);line(tx-120,cy-r*1.68,lerp(tx-120,cx+r*1.1,cb),cy-r*1.68,'#ffe27a',7);g.setLineDash([]);g.restore()}
  leafy(-10,1130,1.3,.6,{a:'#0a3a86',b:'#0f8c80'});done();tag(1560,300,'nước có “da”',{p:da,size:66,b:HONG})},

'da-nuoc'(s){const n=s.on('níu chặt',.6),m=s.on('căng thành',.8),b=s.hit('To như bạn'),w=s.hit('Nhỏ như Tí'),ep=w>-.4?Math.max(0,seg(w,-.3,.4))*(1+.12*sin(s.t*5)):0,nh=w>1.4?.55*bump(w,1.4,1.7,1.9,2.3):0,E=(ep-nh);bg('#0a2f8f','#0f5fc4','#19b4d6');
  const be=x=>400+18*sin(x*.006+s.t*1.6)*(1-m*.7)+190*E*exp(-pow((x-960)/330,2));
  g.save();g.beginPath();g.moveTo(-60,-60);g.lineTo(-60,be(-60)-66);for(let x=-60;x<=1980;x+=40)g.lineTo(x,be(x)-66);g.lineTo(1980,-60);g.closePath();g.clip();g.fillStyle=vgrad(-60,480,'#ff9fc4','#ffe3b0');g.fillRect(-60,-60,2100,800);sun(320,170,70,{halo:1.8});clouds(4,{y0:80,y1:240,s:.7});g.restore();
  lightShafts({a:.12,y:380});const R0=66,gap=lerp(196,172,n),rows=[];
  const FX=1420,fd=b>-.2?seg(b,-.12,.3,outCubic)*(1-seg(w,-.75,-.35)):0,fy=lerp(-520,860,fd);
  for(let j=5;j>=0;j--)for(let i=-1;i<=11;i++){let x=(i+(j%2?.5:0))*gap+40+(1-n)*22*sin(s.t*1.3+i*2+j);const ty=be(x)+j*gap*.8,df=x-FX;if(fd>0&&ty<fy+90)x+=(df<0?-1:1)*230*exp(-pow(df/300,2))*clamp((fy+90-ty)/200);const y=be(x)+j*gap*.8+(1-n)*18*cos(s.t*1.5+i+j*2);rows.push([x,y,i,j])}
  const lk=(A,B,c,W0)=>{const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2+10*sin(s.t*3+A[2]);curve(A[0],A[1],mx,my,B[0],B[1],c,W0)};
  for(const A of rows)for(const B of rows){const d=hypot(A[0]-B[0],A[1]-B[1]);if(d>1&&d<gap*1.16&&(A[3]<B[3]||(A[3]===B[3]&&A[2]<B[2])))lk(A,B,alpha('#bfeaff',.25+.55*n),8+8*n)}
  for(const[x,y,i,j]of rows)if(j===0&&n>0)arrow(x,y+70,x,y+70+54*n,alpha('#ffe27a',.9*(1-m)*n),9,n*(1-m));
  for(const[x,y,i,j]of rows)phanTu(x,y,R0,{a:.18*sin(s.t*1.4+i*1.7+j),c:j===0?mix('#2f7df0','#ff4f86',m*.75):j%2?'#2f7df0':'#3a93ff',mood:j===0?-.5*m+(E>.4?.5:0):0,look:j===0&&w>0?[(960-x)/700,-.8]:[.3*sin(s.t+i),.2],smile:j===0&&m>.4?.2:.7});
  if(m>0){g.beginPath();for(let x=-60;x<=1980;x+=30)x<0?g.moveTo(x,be(x)-68):g.lineTo(x,be(x)-68);pen(alpha('#ffffff',.95*m),8+16*m);pen(alpha('#aef4ff',m),6+6*m)}
  // bàn tay
  if(fd>0){at(FX,fy);softShadow(0,-10,190,40,.0);khoiTo(rr2(-165,-1700,330,1700,165),'#ffbd8a',26);khoiTo(rr2(-92,-190,184,150,80),'#ffe3cc',10);for(let i=0;i<3;i++)curve(-120,-420-i*30,0,-396-i*30,120,-420-i*30,'#e58f63',8);done();for(let i=0;i<12;i++){const q=(b-.02)/.8,a=-PI*(.1+.8*i/11);if(q>0&&q<1)oval(FX+cos(a)*(170+300*q),330+sin(a)*360*q+520*q*q,15*(1-q)+5,20*(1-q)+5,'#8fe9ff')}}
  if(w>-.5){const y=lerp(-420,be(960)-74,seg(w,-.5,.05))-150*0;at(960,y);khoiTo(rr2(-250,-900,500,700,160),'#ffbd8a',26);for(let i=0;i<4;i++){const l=[0,26,14,-34][i];khoiTo(rr2(-236+i*122,-330,110,322+l,55),'#ffbd8a',14);box(-206+i*122,-60+l,50,40,'#ffe3cc',18)}khoiTo('M250-560C360-520 380-380 330-300C300-260 250-290 250-330Z','#ffbd8a',14);done();if(E>.6)shock(960,be(960)-60,w-.35,{r:500,c:'#fff',w:24})}
},

'dinh-tay'(s){const a=s.hit('chạm thử'),b=s.hit('nắm lấy'),c=s.hit('nuốt luôn'),cx=1230,cy=905,r=236,rb=lerp(r,r*1.22,seg(c,0,.35,outBack)),k=smooth((s.t)/s.at('nắm lấy'));theGioiLa({});camera(lerp(1020,1090,s.p),600,lerp(1.16,1.28,smooth(s.p)));theGioiLa({});
  const keo=b>0&&c<0?.5+.5*sin(b*5.4-PI/2):0,mepx=cx-r*.96,tx=c<0?848-keo*150:lerp(740,cx-20,inCubic(c/.32)),trong=c>.3,hx=c<0?(b>0?mepx-16-keo*190:lerp(mepx-70,mepx-4,seg(a,-.2,.1))):cx-60,hy=cy-r*.86;
  const Ti=()=>{if(!trong)ti(tx,cy+8-(c>0?170*c/.3:0),1.35*(c>0?lerp(1,.8,c/.32):1),{khan:b<.2?1:0,look:[.9,b>0?.1:0],mood:b>0?.9:.2,open:b>0?.4+.4*keo:.1,smile:b>0?.1:.7,rot:c>0?1.1*c/.32:0,lean:b>0&&c<0?-.18*keo:0,rh:c<0?[(hx-tx)/1.35+(b>0?.18*keo*90:0),(hy-cy-8)/1.35+124]:[110,-110],lf:b>0&&c<0?[46,-12]:undefined,rf:b>0&&c<0?[-40,-12]:undefined,khuyu:1})};
  const Tr=()=>{const q=c-.3,sw=s.t*2;at(cx-6,cy-rb*.86,.28*sin(sw*.8)+PI*.12);ti(0,150+10*sin(sw),.76,{shadow:0,dep:0,ma:1.3,smile:0,open:.12,mood:.8,look:[.3*sin(s.t*1.4),-.2],hair:1.1,lh:[-140,-110+16*sin(sw*1.6)],rh:[140,-120-16*sin(sw*1.6)],lf:[-64+10*sin(sw*2),-24,-1],rf:[64,-24+12*sin(sw*2),1]});done();for(let i=0;i<5;i++){const u=frac(q*.55+i/5);ring(cx+30+24*sin(i*3+u*5),cy-rb*1.05-u*rb*.62,7+8*rand(i),'#eaffff',4)}};
  if(b<=0||c>.0)Ti();giot(cx,cy,rb,{w:.015+(b>0?.02:0)+(c>0?.09*exp(-c*2.6):0),a:trong?.45:.62,trong:trong?Tr:()=>{g.save();fade(.6);g.translate(cx+20,cy-r*.84);g.scale(-.86,-.86);oval(0,140,300,130,'#16a685');at(0,40,0,.4);for(const q of[-1,1,-.5,.5,0]){at(0,20,q);path('M0 0C-92-90-76-240 0-330C76-240 92-90 0 0Z',q?'#f2559a':'#ff86b8');done()}done();g.restore()}});
  if(b>0&&c<0){const w0=250-60*keo,L=mepx+70-hx;g.beginPath();g.moveTo(mepx+70,hy-w0/2);g.bezierCurveTo(mepx-.25*L,hy-w0*.22,hx+.35*L,hy-30,hx-4,hy-34);g.lineTo(hx-4,hy+34);g.bezierCurveTo(hx+.35*L,hy+30,mepx-.25*L,hy+w0*.22,mepx+70,hy+w0/2);g.closePath();fill(hgrad(mepx-10,mepx+70,'#62dcfb','#62dcfb00'));for(const e of[-1,1]){g.beginPath();g.moveTo(mepx+4,hy+e*w0*.4);g.bezierCurveTo(mepx-.25*L,hy+e*w0*.22,hx+.35*L,hy+e*30,hx-4,hy+e*34);pen('#e9fdff',7)}curve(mepx+30,hy-w0*.25,lerp(mepx,hx,.4),hy-14,hx+30,hy-16,'#ffffffcc',9);Ti();oval(hx+4,hy,42,40,'#7fe4ffbb');shine(hx+4,hy,42,.8)}
  if(c>.28)for(let i=0;i<9;i++){const q=(c-.28)/.8,A=-PI*(i+.5)/9;if(q<1)dot(cx+cos(A)*(rb+220*q),cy-r+sin(A)*(rb*.6+240*q)+300*q*q,15*(1-q)+3,'#8fe9ff')}
  if(c>.3){at(760,cy-6,-1.2);path('M-60-40Q0-60 60-40L64 30Q0 46-64 30Z','#fff');box(-50,8,100,9,HONG);done()}leafy(1990,1130,1.3,-.6,{a:'#0a3a86',b:'#0f8c80'});done()},

'ao-nuoc-to'(s){const n=s.hit('nửa ký nước'),b=s.at('bước khỏi'),q=seg(s.t,b-.5,b+.5),lac=bump(s.hit('Chưa tới'),.0,.15,1.0,1.3),day=clamp(s.on('mang theo',2.2,.2,x=>clamp(x)));
  bg('#ffe08a','#ffc24a');for(let i=0;i<13;i++)for(let j=0;j<6;j++)box(-30+i*160,-20+j*150,150,140,(i+j)%2?'#ffd76a':'#ffe59a',10);box(-60,850,2100,400,'#1aa6a0');for(let i=0;i<9;i++)for(let j=0;j<3;j++)if((i+j)%2)poly([[-60+i*250-j*30,850+j*80],[190+i*250-j*30+20,850+j*80],[190+i*260-j*30+30,930+j*80],[-60+i*260-j*50,930+j*80]],'#128e8c');box(-60,840,2100,18,'#fff');
  khoiTo(el2(1560,250,170,170),HONG,12);oval(1560,250,136,136,'#9ff0ff');poly([[1480,180],[1530,150],[1620,330],[1580,350]],'#ffffff66');box(1080,-20,24,330,'#cfd8e8',8);khoiTo(rr2(1020,290,144,44,20),'#cfd8e8',8);
  // bồn tắm
  const B=700;for(let i=0;i<9;i++)dot(300+i*96,576+14*sin(s.t*2+i),50+12*rand(i),'#ffffffee');oval(B,600,470,50,'#4fd0ee');
  const film=()=>ti(lerp(720,1290,smooth(q)),lerp(1010,985,q)-150*sin(q*PI),1.46,{rot:.09*lac*sin(s.t*34),shut:lac>.5?1:undefined,ao:'#ff5f3c',dep:0,look:[.4,n>0?.6:0],smile:.8,open:.2+.2*sin(s.t*3),hair:-.3,walk:q>0&&q<1?.9:0,rh:n>0?[104,-70]:undefined});if(q<.35){g.save();g.beginPath();g.rect(0,0,1920,602);g.clip();film();g.restore()}
  khoiTo('M190 590H1210Q1200 850 1050 900H350Q200 850 190 590Z','#fff',24,{sh:'#d9c9ee'});khoiTo(rr2(160,566,1080,44,22),'#fff',8,{sh:'#d9c9ee'});for(const X of[380,1020])khoiTo(el2(X,925,44,34),VANG,8);for(let i=0;i<4;i++)dot(250+i*60,560+8*sin(s.t*2+i),36,'#fff');fish(880,770,1.1,{c:HONG,f:VANG});
  if(q>=.35)vienNuoc(film,9,{a:.72,n:16});
  if(lac>0)for(let i=0;i<30;i++){const u=frac(s.t*1.8+rand(i)),a=-PI*rand(i*3+1),R2=130+420*u;g.save();fade(lac*(1-u));at(1290+cos(a)*R2,640+sin(a)*R2*.8+260*u*u,a+PI/2);path('M0-22Q15 4 0 14Q-15 4 0-22Z','#3fc4f5');done();g.restore()}
  if(q>.8)for(let i=0;i<7;i++){const u=frac(s.t*1.1+i/7),X=1180+rand(i)*230;oval(X,640+u*u*330,6,11,'#57d3ff')}
  oval(1290,1000,190,20,'#7fe4ff99');
  // chai nửa lít đầy dần
  const p=s.on('mang theo',.5);if(p>0){at(1640,1010,0,outBack(p));softShadow(0,0,110,16,.35);const d='M-70 0V-230Q-70-280-30-296V-340H30V-296Q70-280 70-230V0Z';g.save();g.clip(new Path2D(d));box(-80,-350,160,360,'#ffffff88');box(-80,-lerp(0,236,day),160,240,'#36c9f5');box(-80,-lerp(0,236,day),160,9,'#c9f8ff');box(-58,-280,14,260,'#ffffffaa',7);g.restore();path(d,'#ffffff',9);box(-36,-376,72,40,HONG,8);done()}
  tag(1640,560,'≈ 0,5 kg',{p:s.on('nửa ký nước',.4),size:66,b:NGOCD});tag(420,250,'< 1% cơ thể',{p:s.on('Chưa tới',.4),size:72,b:HONG})},

'ao-nuoc-nho'(s){const k=s.on('Kiến còn thảm hơn',1,.1,inOut),e=s.hit('vác gấp ba'),dx=lerp(0,1500,k);camera(960+dx*.0,560,1.06);g.save();theGioiLa({});g.restore();
  g.save();g.translate(-dx,0);const nh=.7,ph=s.t*nh*TAU*2,x=430+s.t*62+16*sin(ph);
  for(let i=0;i<9;i++){const X=x-120-i*80;if(X>-200)oval(X,930,46-i*3,10,'#7fe4ffaa')}
  vienNuoc(()=>ti(x,915,1.45,{dep:0,walk:nh*.55,lean:.2+.05*sin(ph),mood:.95,open:.25+.15*sin(ph),smile:-.4,look:[.5,.4],hair:-.5,shadow:0}),52+5*sin(ph),{a:.62,n:22,dy:26});for(let i=0;i<6;i++){const u=frac(s.t*.8+i/6);oval(x-100+rand(i)*230,820+u*u*110,9*(1-u*.3),15,'#57d3ff')}shine(x-40,620,190,.55);
  if(k>0){const KX=2310,KY=950,KS=.84;kien(KX,KY,KS,{mood:.95,smile:-.5,open:.3,look:[.3,.7],flat:e>0?.16+.05*sin(s.t*20)*exp(-e*2):0});const b=()=>kien(KX,KY,KS,{shadow:0,bob:0});
    for(let i=0;i<3;i++){const q=seg(e,-.35+i*.24,-.05+i*.24,inCubic);if(q<=0)continue;const Y=lerp(-900,-196-i*196,q)+(e>0?12:0),L=bong(b,'#3fc6f5');g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.86;g.drawImage(L,0,Y*1.06);g.restore();at(KX,KY+Y,0,KS);oval(-190,-176,40,16,'#ffffffbb',-.4);oval(104,-208,26,12,'#ffffffbb',-.5);eyes(152,-172,25,{gap:2.2,look:[0,.7],c:'#eafcff',bc:'#0b5c86'});mouth(156,-126,38,{smile:.9,c:'#0b5c86'});done()}
    if(e>0)for(let i=0;i<3;i++)shock(KX,KY-100,e+.05-i*.24,{r:420,c:'#d9fbff',w:18,dur:.5})}g.restore();done();
  tag(1450,300,'áo nước > thân người',{p:s.on('nặng hơn chính mình',.4)*(1-k),size:56,b:HONG});tag(1540,250,'nước × 3',{p:s.on('gấp ba',.4),size:84,b:HONG})},

'khan-giay'(s){const h=s.on('Cứu hộ',1,.1,inOut),hut=clamp(s.on('khăn giấy',1.2,-.1,x=>clamp(x))),r=s.hit('Hóa ra'),z=s.on('cốc nước',1.3,.5,inOut),k=lerp(1.02,.52,z);camera(lerp(900,900,z),lerp(560,330,z),k);
  // cốc nước khổng lồ phía sau
  bg('#ffc24a');g.save();g.translate(-1500,850-730*2.2);g.scale(2.2,2.2);banBep(-160);g.restore();const gx=1500;if(z>0){softShadow(gx,860,900,70,.5);g.save();const d=`M${gx-760}-1000L${gx-620} 850H${gx+620}L${gx+760}-1000Z`;g.clip(new Path2D(d));box(gx-900,-1100,1800,2000,'#d9fbff55');g.fillStyle=vgrad(-560,860,'#5fdcf8','#1a8fe0','#0d4fae');g.beginPath();g.moveTo(gx-900,900);for(let i=0;i<=20;i++)g.lineTo(gx-900+i*90,-560+16*sin(i+s.t*2));g.lineTo(gx+900,900);g.fill();for(let i=0;i<20;i++){const u=frac(rand(i)+s.t*.07);ring(gx-560+rand(i*3)*1100,820-u*1300,14+22*rand(i),'#eaffff88',7)}poly([[gx-600,-1000],[gx-470,-1000],[gx-400,850],[gx-520,850]],'#ffffff40');g.restore();oval(gx,-560,712,46,'#9ff0ffcc');path(d,'#ffffffcc',22);oval(gx,850,630,50,'#ffffff30')}
  // cái thìa, vụn đường, vệt nước: mặt bàn nhìn từ tầm kẻ tí hon
  softShadow(1420,985,330,34,.35);khoiTo('M1130 930C1130 850 1330 830 1480 860C1600 884 1700 850 2500 800V850C1700 916 1620 930 1500 962C1330 1000 1130 1010 1130 930Z','#cfd8e8',16);path('M1170 925C1180 876 1330 860 1450 884C1500 900 1480 930 1420 944C1310 966 1170 970 1170 925Z','#9fb0cc');oval(1290,905,90,16,'#ffffffaa',-.1);for(const[X,Y,a]of[[250,1000,74],[380,1030,52],[1010,1010,46],[120,1040,96],[-240,1010,120],[2050,1010,110]])duong(X,Y,a,{rot:.1*sin(X)});for(let i=0;i<9;i++){const X=430+i*170;softShadow(X,1040+20*(i%3),24,6,.3);dot(X,1026+20*(i%3),16+10*rand(i),['#ffe0a0','#ffd17a'][i%2])}
  const tx=760,ty=950;const Ti=()=>ti(tx,ty,1.4,{dep:0,shadow:0,mood:.7*(1-hut)+(r>0?.6:0),smile:hut>.9?(z>.3?-.2:.9):0,open:z>.3?.6:hut>.9?.4:.1,look:z>.2?[.9,-.9]:[.4,-.7],hair:z>.4?1:lerp(-.4,.4,hut),dir:1,lh:z>.4?[-90,-160]:undefined,rh:z>.4?[90,-160]:undefined});oval(tx,ty+4,lerp(200,60,hut),lerp(22,8,hut),'#7fe4ffaa');if(hut<1)vienNuoc(Ti,lerp(54*k,3,hut),{a:.62*(1-hut*.5),n:20,dy:20*(1-hut)});else Ti();
  // khăn giấy do Đom thả xuống
  const len=1-s.on('Hóa ra',.9,.2,inCubic),hh=h*len;if(hh>0){const px=tx+110,py=lerp(-260,ty-430,hh),D=[px+262,py-330];const sw=26*sin(s.t*2.4),pts=[[px-6,py+6],[px-40+sw*.4,py-150],[px+40,py-330],[px+190,py-262],[px+330,py-300],[px+500,py-346],[px+610+sw,py-170],[px+560+sw,py-10],[px+410+sw,py+66],[px+300+sw*.6,py-6],[px+170+sw*.4,py+54]];g.save();smoothPts(pts);g.clip();box(px-100,py-500,900,700,'#ffffff');for(let i=0;i<4;i++)curve(px+130+i*130,py-330,px+90+i*130+sw*.4,py-140,px+150+i*130+sw,py+80,'#e9dcf6',26);for(let i=0;i<14;i++)for(let j=0;j<8;j++)dot(px+i*52+(j%2)*26,py-300+j*54,5,'#e6d9f2');if(hut>0){dot(px+20,py+10,40+430*hut,'#7fdcfa');dot(px+20,py+10,20+360*hut,'#4fc8f2aa')}g.restore();smoothPts(pts);pen('#d9c9ee',7);if(hut>0&&hut<1)for(let i=0;i<5;i++){const u=frac(s.t*2+i/5);dot(lerp(tx+30,px+30,u),lerp(ty-330,py,u)+20*sin(i*2),14,'#57d3ff')}
    dom(D[0]+20,D[1]+36,1.05,{lh:tayDom(D[0]+20,D[1]+36,1.05,px+190,py-275),rh:tayDom(D[0]+20,D[1]+36,1.05,px+330,py-300),look:[-.6,.7],smile:1,open:.4})}
  done();leafy(1960,1160,1.2,-.6,{a:'#0a3a86',b:'#0f8c80'})},

'gong-vo'(s){const n=s.hit('Chân con gọng vó'),uh=s.hit('chỉ làm nước lõm')+.25,u=uh>0?1:0,x=lerp(-500,900,outCubic(s.t/2.6))+(s.t>2.6?70*sin((s.t-2.6)*1.5):0),z=s.on('phủ lông siêu nhỏ',.7,.4,inOut)*(1-s.on('Nó đứng',.6,.3));
  const by=u?lerp(-620,-720,outCubic(uh/2)):0;
  if(z>0&&u<=0)camera(lerp(960,x+300,z),lerp(540,735,z),lerp(1,2.3,z));else camera(960,540,1);g.save();g.translate(0,by);
  // trời chiều + ao
  g.fillStyle=vgrad(-100,560,'#ff6f8f','#ffb06a','#ffe79a');g.fillRect(-900,-900,3700,1700);sun(1380,330,130,{halo:1.9});clouds(4,{c:'#ffd9c2',y0:90,y1:260,s:.9});hills(500,'#c9417f',{amp:50,seed:5,base:760});hills(560,'#8a2f86',{amp:30,seed:9,base:760});
  for(let i=0;i<16;i++){const X=-60+i*135+40*rand(i),h=120+130*rand(i+2);curve(X,640,X+10*sin(s.t+i),640-h*.6,X+24*sin(s.t*.9+i),640-h,'#5b1f6e',11);oval(X+24*sin(s.t*.9+i),640-h,11,34,'#7a2f4a')}
  const mat=1090;g.fillStyle=vgrad(600,1000,'#ff9a7a','#c94f9a','#3f5fd0');g.fillRect(-900,600,3700,mat-600+30);for(let i=0;i<22;i++){const yy=620+i*i*.7,q=frac(rand(i)+s.t*.015);box(q*2300-200,yy,80+190*rand(i+3),5+i*.2,i%3?'#ffd9a8aa':'#ffffff88',3)}g.save();fade(.6);for(let i=0;i<7;i++)oval(1380+14*sin(s.t*2+i),640+i*34,150-i*14,7,'#fff0b0');g.restore();
  for(const[X,Y,S]of[[240,700,1],[1640,760,1.25],[1130,650,.6]]){oval(X,Y,170*S,30*S,'#0f8c80');oval(X-6,Y-6,160*S,25*S,'#2fbf8a');poly([[X,Y-6],[X+170*S,Y-22*S],[X+170*S,Y+8*S]],'#b85a9a')}at(1660,745,0,.55);for(const a of[-1.2,1.2,-.8,.8,-.4,.4,0]){at(0,20,a);path('M0 0C-92-90-76-240 0-330C76-240 92-90 0 0Z',abs(a)>.9?'#d93a80':abs(a)>.5?'#f2559a':'#ff9cc6');done()}done();
  if(u<=0)for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade((1-q)*.8);g.beginPath();g.ellipse(x-40,832,330+260*q,46+44*q,0,0,TAU);pen('#fff3d0',6);g.restore()}
  if(s.t<2.8)for(let i=0;i<4;i++)curve(x-420-i*60,790+i*14,x-620-i*60,794+i*14,x-760-i*50,790+i*14,'#ffffff99',7);
  const yS=lerp(800,mat+24,u);if(u<=0)gongVo(x,yS,1.35,{cheo:s.t<2.6?1:.25,look:[.5,0],smile:1,c:'#4a1f7a',long:z});
  // dưới mặt nước
  const Y0=mat+30;if(u>0){const lom=X=>[[x-405,.62],[x-337,1.1],[x+324,.95],[x+364,.55]].reduce((a,[c,k])=>a+58*k*exp(-pow((X-c)/62,2)),0);g.beginPath();g.moveTo(-60,2300);for(let X=-60;X<=1980;X+=20)g.lineTo(X,Y0+lom(X)+5*sin(X*.01+s.t*2));g.lineTo(1980,2300);g.closePath();fill(vgrad(Y0,Y0+900,'#36c9e0','#1469c0','#0b2f86'));g.beginPath();for(let X=-60;X<=1980;X+=20){const Y=Y0+lom(X)+5*sin(X*.01+s.t*2);X<0?g.moveTo(X,Y):g.lineTo(X,Y)}pen('#eaffff',15);
    for(const c of[x-337,x+324]){poly([[c-60,Y0+60],[c+60,Y0+60],[c+200,Y0+800],[c-20,Y0+800]],vgrad(Y0+60,Y0+800,'#c9fff644','#c9fff600'));ellip(c,Y0+48,40,'#dffcff')}
    for(let i=0;i<9;i++){const X=100+i*230;curve(X,Y0+800,X+40*sin(s.t+i),Y0+600,X+30*sin(s.t*.8+i),Y0+470-60*rand(i),'#0f8c80',26)}fish(460+80*sin(s.t*.9),Y0+430,1.7,{c:HONG,f:VANG});fish(1450-60*sin(s.t*.8),Y0+330,1.25,{c:VANG,f:'#ff8a3d',dir:-1,seed:3});bubblesA(Y0);gongVo(x,yS,1.35,{cheo:.12,look:[.2,.8],smile:1,c:'#4a1f7a',lom:0})}
  g.restore();done();if(u<.5)leafy(20,1130,1.4,.5,{a:'#3a1560',b:'#7a1d5c'})},

'gong-vo-lon'(s){const v=s.on('dân Việt Nam',.4),d=s.on('hai mươi',.6),n=s.hit('To nữa'),h=s.hit('hết đỡ nổi'),k=1+.55*(n>0?(outBack(n/.4)+outBack((n-.45)/.4))/2:0),ch=h>-.1?inCubic((h+.1)/.5):0,X=lerp(1500,960,outCubic(s.t/1.6)),Y=700;
  camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(s.t/2)));bg('#0b4f8f','#1593b8','#7fe0d0');for(let i=0;i<30;i++){const yy=rand(i)*1080,q=frac(rand(i+4)+s.t*.02);box(q*2300-200,yy,90+220*rand(i+7),7,'#ffffff2e',4)}for(let i=0;i<6;i++)glow(200+i*320,900-90*(i%2),260,'#9ff5dc',.18);
  const la=(x,y,R,r,c)=>{softShadow(x+16,y+20,R,R*.42,.3);at(x,y,r,1,.46);g.beginPath();g.moveTo(0,0);g.arc(0,0,R,.18,TAU-.18);g.closePath();fill(dark(c,.2));g.beginPath();g.moveTo(0,0);g.arc(-5,-10,R*.96,.18,TAU-.18);g.closePath();fill(c);for(let i=1;i<14;i++)line(0,0,cos(.18+i*.42)*R*.9,sin(.18+i*.42)*R*.9,'#ffffff44',7);done()};la(210,310,250,.4,'#2fbf8a');la(1560,960,300,2.4,'#16a685');la(1330,120,170,3.3,'#2fbf8a');
  // dép và nón lá để so cỡ
  at(300+10*sin(s.t),930+6*sin(s.t*1.3),-.3,1.7);softShadow(10,30,240,60,.35);khoiTo('M-230 0C-240-70-140-86-40-62C60-44 130-92 200-66C260-40 260 50 200 72C120 96 40 50-50 66C-150 84-226 66-230 0Z',HONG,14);path('M-200-4C-206-52-130-62-40-44C60-26 130-68 190-46C230-26 230 34 190 50C120 70 40 28-50 46C-140 60-196 46-200-4Z','#ff86ac');curve(168,0,90,-76,-6,-58,VANG,24);curve(168,0,90,70,-6,56,VANG,24);dot(168,0,17,'#e8a21e');done();
  at(1770,560+8*sin(s.t*1.2),.18,1.7);softShadow(0,40,230,40,.35);path('M-230 30Q0 86 230 30Q90-50 0-150Q-90-50-230 30Z','#ffe2a0');path('M0-150Q90-50 230 30Q120 58 40 60Q60-40 0-150Z','#e8b75f');for(let i=1;i<6;i++)curve(-230+i*20+i*20,30-i*30,0,64-i*36,230-i*40,30-i*30,'#c98f3a99',4);done();
  for(let i=0;i<3;i++){const q=frac(s.t*.6+i/3);g.save();fade((1-q)*.6*(1-ch));g.beginPath();g.ellipse(X,Y+30,300*k+300*q,110+100*q,0,0,TAU);pen('#e9fdff',7);g.restore()}
  if(ch<1){g.save();g.beginPath();g.rect(-200,-600,2400,ch>0?600+Y+44:2400);g.clip();g.translate(0,ch*420);if(n>0&&ch<=0)for(const[fx,fy]of[[-250,34],[240,30],[-300,-14],[270,-22]])oval(X+fx*1.28*k,Y+(fy+16)*1.28*k,90*k*(1+clamp(n)*.35),26*k*(1+clamp(n)*.3),'#0a4a78aa');gongVo(X,Y,1.28*k,{cheo:s.t<1.6?1:.2,look:n>0?[.1,.9]:[.5,0],mood:n>0?.9:0,smile:n>0?-.3:1,lom:ch<=0,sink:8*(k-1)});g.restore()}
  if(h>.1){const q=h-.1;shock(X,Y+30,q,{r:620,c:'#eaffff',w:36,dur:1});for(let i=0;i<20;i++){const a=-PI*(.12+.76*rand(i)),u=q/.95;if(u<1)oval(X+cos(a)*(120+420*rand(i+3))*u,Y+sin(a)*(260+420*rand(i+5))*u+620*u*u,13+13*rand(i),17+14*rand(i),'#dffaff')}oval(X,Y+36,250*clamp(q/.25),70*clamp(q/.25),'#0b3f74');if(q>.75){const w=outBack((q-.75)/.35);g.save();g.beginPath();g.rect(0,0,W,Y+44);g.clip();at(X,Y+40+(1-w)*160,.06*sin(s.t*4));khoiTo(el2(0,-26,82,74),'#4a1f7a',12);for(const e of[-1,1])curve(e*36,-88,e*66,-160,e*110,-150+8*sin(s.t*5),'#36145c',10);eyes(0,-40,24,{gap:2.6,look:[0,-.2],mood:.7});mouth(0,0,34,{smile:-.2});done();g.restore();for(let i=0;i<4;i++)ring(X-60+i*40,Y+60-frac(s.t+i/4)*70,9+4*(i%2),'#eaffff',4)}}
  if(d>0&&n<.1){ruler(X-385,Y-250,770,'tới 20 cm',{p:d*(1-clamp((n+.4)*2.5)),size:66})}done();
  tag(420,150,'gọng vó Việt Nam',{p:v*(1-clamp((n+.4)*2)),size:58,b:HONG})}
});
function ellip(x,y,r,c){oval(x,y,r,r*.24,c)}
function bubblesA(y0){for(let i=0;i<16;i++){const k=frac(rand(i)+T*.09*(.6+rand(i+3)));g.save();fade(.6*sin(k*PI));ring(120+rand(i*3)*1700,y0+800-k*720,8+13*rand(i+5),'#eaffff',4);g.restore()}}

// ==== src/40-quy-tac.js
// CÚ LẬT 1: BÌNH PHƯƠNG VÀ LẬP PHƯƠNG. Bối cảnh ngoài phòng: sân thượng, đồng mía, trời cao, sân đình, đường đèo.
function sanThuong(o={}){const {dx=0}=o;bg('#5b3aa8','#e0588f','#ffb56b','#ffe59a');sun(1380-dx*.1,560,120,{halo:2});clouds(5,{c:'#ffd0c9',y0:90,y1:360,s:1});g.save();g.translate(-dx*.3,0);city(820,{c:'#a83f86',win:'#ffe28a',h:330,seed:14,n:20,lit:.4,dx:-300});g.restore();g.save();g.translate(-dx*.6,0);for(let i=0;i<8;i++){const X=-200+i*440,h=170+90*rand(i+2);box(X,900-h,300,h+300,i%2?'#6b2f86':'#7d3a93',6);box(X,900-h,300,16,'#ff9db0');for(let q=0;q<3;q++)box(X+30+q*86,940-h,50,60,(i+q)%3?'#ffd86b':'#3f1d66',5);
    if(i%2){at(X+150,900-h);for(const a of[-60,60])box(a-6,-46,12,48,'#3f1d66');khoiTo(rr2(-100,-134,200,92,46),'#dfe9f7',14);for(let q=0;q<4;q++)box(-70+q*40,-134,8,92,'#a9b9d6');done()}}g.restore()}
function lanCan(y=930,o={}){box(-300,y,3400,24,'#ffe9c4',8);for(let i=0;i<34;i++)khoiTo(rr2(-280+i*100,y+22,34,120,12),'#ffd29a',6);box(-300,y+130,3400,300,'#8a2f6e');box(-300,y+130,3400,14,'#d05a94')}
function chauCay(x,y,s,c=HONG,o={}){at(x,y,0,s);leafy(0,-120,.62,0,{a:'#0f8c80',b:'#2fbf71',n:8});if(o.hoa)for(let i=0;i<5;i++){const a=-1.1+i*.55;dot(sin(a)*150,-150-cos(a)*110,26,['#ff86b8','#ffd23f'][i%2]);dot(sin(a)*150,-150-cos(a)*110,10,'#fff6df')}khoiTo('M-80-130H80L58 0H-58Z',c,12);box(-92,-146,184,30,lite(c,.2),8);done()}
function mia(x,y,s,o={}){const {seed=1,c='#7fd13b'}=o,b=.03*sin(T*1.2+seed);at(x,y,b,s);for(let k=0;k<5;k++){const X=(k-2)*34+10*sin(k*5+seed),h=520+90*rand(seed+k);khoiTo(rr2(X-13,-h,26,h,10),k%2?'#d6a63c':'#c98a3a',6);for(let i=1;i<8;i++)box(X-15,-h*i/8,30,7,'#8a4f22',3);for(let i=0;i<5;i++){const a=(i-2)*.52+.05*sin(T*1.6+k+i);at(X,-h+20,a);path('M-9 0Q-20-150 0-300Q26-150 9 0Z',i%2?c:dark(c,.22));curve(0,-6,-4,-140,0,-280,'#ffffff33',4);done()}}done()}
function dongMia(o={}){const {dx=0,y=860,troi=['#19b7c9','#8fe9cf','#fff3a8']}=o;bg(...troi);sun(1560,210,95,{halo:2});clouds(5,{y0:90,y1:330,s:1.1});hills(y-190,'#5fc9a0',{amp:60,seed:21,base:y+100});hills(y-110,'#36ad7c',{amp:36,seed:5,base:y+100});for(let i=0;i<13;i++)mia(-100+i*170-dx*.4,y+10,.62+.1*rand(i),{seed:i,c:'#4fb83e'});box(-400,y,2800,500,'#b8622e');box(-400,y,2800,18,'#e89a4a');for(let i=0;i<8;i++)curve(-400,y+50+i*34,900,y+20+i*42,2400,y+54+i*34,'#9a4a22',9)}
const nonLa=()=>{path('M-84-206Q0-300 86-206Q0-182-84-206Z','#ffe2a0');path('M0-272Q50-240 86-206Q40-192 6-192Z','#e8b75f')};
function nvRuot(x,y,a,o={}){const {n=1,look=[.3,0],mood=0,smile=.8,open=0,rot=0,run=0,lh,rh,t=T,sq=0}=o,s=a/200,ph=t*run*TAU;at(x,y,rot,1+sq*.4,1-sq);softShadow(0,4,a*1.05,a*.13,.35);
  for(const d of[-1,1]){const q=ph+(d>0?PI:0);limb(d*a*.32,-a*.42,d*a*.34+(run?cos(q)*a*.34:0),-a*.03+(run?min(0,sin(q))*a*.22:0),a*.24,a*.24,-1,d>0?NGOCD:'#0f8c80',a*.13);oval(d*a*.34+(run?cos(q)*a*.34:0)+a*.05,-a*.02+(run?min(0,sin(q))*a*.22:0),a*.14,a*.07,MUC)}
  const by=-a*.34+(run?abs(sin(ph))*-a*.06:0);if(lh)limb(-a*.7,by-a*.9,lh[0],lh[1],a*.5,a*.5,1,'#0f8c80',a*.12);
  khoi(0,by,a,{c:'#ffffff',n,face:1,look,mood,smile,open,hat:a>60?1:0,t1:'#ffffff',grid:'#f08fb277'});g.save();fade(.0);g.restore();if(rh){const r=limb(a*.5,by-a*.62,rh[0],rh[1],a*.55,a*.55,-1,NGOC,a*.13);dot(r[0],r[1],a*.09,'#ffe9c9')}else{const r=limb(a*.6,by-a*.7,a*1.05,by-a*.2+10*sin(t*4),a*.3,a*.3,-1,NGOC,a*.12);dot(r[0],r[1],a*.085,'#ffe9c9')}done()}
function nvDa(x,y,h,o={}){const {c='#ff6f9c',look=[-.3,0],mood=0,smile=.8,open=0,rot=0,run=0,lh,rh,t=T,o:luoi=0,w=.74}=o,W2=h*w/2,ph=t*run*TAU;at(x,y,rot);softShadow(0,4,W2*1.1,h*.05,.3);
  for(const d of[-1,1]){const q=ph+(d>0?PI:0);limb(d*W2*.4,-h*.22,d*W2*.42+(run?cos(q)*h*.16:0),-h*.02+(run?min(0,sin(q))*h*.1:0),h*.12,h*.12,-1,HONGD,h*.055);oval(d*W2*.42+(run?cos(q)*h*.16:0)+h*.02,-h*.015+(run?min(0,sin(q))*h*.1:0),h*.06,h*.03,MUC)}
  const e=(k,b)=>[lerp(-W2,W2,k)+h*.018*sin(t*3+b*4),-h*.2-b*h*.8+h*.02*sin(k*7+t*3.4)],pts=[];for(let i=0;i<=8;i++)pts.push(e(i/8,1));for(let i=8;i>=0;i--)pts.push(e(i/8,0));const pa=pt2(pts);g.save();g.translate(h*.02,h*.02);g.fillStyle=dark(c,.35);g.fill(pa);g.restore();khoiTo(pa,c,h*.025,{inner(){if(luoi)for(let i=1;i<luoi;i++){const k=i/luoi,A=e(k,1),B=e(k,0);line(A[0],A[1],B[0],B[1],'#ffffff66',max(2,h*.008));const Y=-h*.2-k*h*.8;line(-W2,Y+h*.01*sin(t*3),W2,Y,'#ffffff66',max(2,h*.008))}}});
  const G=[W2*.86,-h*.98];poly([G,[W2*.86-h*.13,-h*.98],[W2*.86-h*.02,-h*.84]],lite(c,.55));eyes(0,-h*.66,h*.075,{gap:2.7,look,mood,bc:MUC});mouth(0,-h*.5,h*.17,{smile,open});oval(-h*.2,-h*.55,h*.045,h*.028,'#ff3f7a88');oval(h*.2,-h*.55,h*.045,h*.028,'#ff3f7a88');
  for(const[q,d]of[[lh,-1],[rh,1]]){const E=q||[d*(W2+h*.1),-h*.36+h*.02*sin(t*4)],r=limb(d*W2*.92,-h*.52,E[0],E[1],h*.2,h*.2,d<0?1:-1,HONGD,h*.05);dot(r[0],r[1],h*.036,'#ffe9c9')}done()}
function nvDai(x,y,h,o={}){const {look=[0,0],smile=.8,rot=0,t=T}=o;at(x,y,rot);softShadow(0,4,h*.14,h*.03,.3);khoiTo(rr2(-h*.07,-h,h*.14,h,h*.03),VANG,h*.03);for(let i=1;i<20;i++)line(h*.07,-h*i/20,h*(i%5?.035:.0),-h*i/20,MUC,max(2,h*.008));eyes(-h*.0,-h*.84,h*.032,{gap:2.3,look});mouth(0,-h*.76,h*.07,{smile});done()}

KZ.enter({'ba-trang':{type:'push',dir:'up',len:.6},'vien-duong':{type:'cut'},'khoi-to':{type:'zoom',x:1090,y:560,len:.7},'quy-tac':{type:'wipe',dir:'up',len:.6},'giai-kien':{type:'wipe',dir:'left',len:.55},'giai-voi-nuoc':{type:'push',dir:'down',len:.6},'thach-thuc':{type:'wipe',dir:'right',len:.55}});
KZ.film({
'ba-trang'(s){const a=s.on('Kiến to',.6,.25,inOut),b=s.on('Voi nhỏ',.6,.25,inOut),c=s.on('Người nhỏ',.6,.25,inOut),X=[480,1200,1920],z=lerp(lerp(1.0,.86,smooth(s.t/1.6)),1.5,a),cx=lerp(lerp(lerp(1150,X[0],a),X[1],b),X[2],c);const fx=cx-960;sanThuong({dx:fx*.5});camera(cx,lerp(540,500,a),z);
  lanCan(930);chauCay(110,1070,1.25,NGOC,{hoa:1});chauCay(860,1075,1.05,HONG);chauCay(1560,1075,1.2,VANG,{hoa:1});chauCay(2330,1075,1.3,NGOC);for(const p of[-60,2460]){box(p-14,60,28,900,'#5b2a86',8);box(p-60,90,120,20,'#5b2a86',8)}
  curve(-60,110,1200,230,2460,110,'#fff3d6',7);const gi=.035*sin(s.t*1.7),tr=[()=>{const f=.5-.5*cos(clamp(frac(s.t/2.6)*1.4)*PI);at(0,170,0,.98);kien(6,0,.78,{nom:1,flat:smooth((f-.2)*1.4),mood:.8,smile:-.2,look:[.2,-.5],bob:0});done();for(let i=0;i<4;i++)curve(-150+i*96,216,-130+i*96,226+14*f,-104+i*96,216,HONGD,6)},()=>{at(-6+26*sin(s.t*1.4),80+30*sin(s.t*2.1),.12*sin(s.t*1.8));voi(0,100,.62,{nom:0,legs:CHAN_BAY,tai:1,flap:2.4,shadow:0,smile:1,open:.4,voi:[420,-320],voi1:[420,-270],voi2:[430,-250]});done();gio(-200,200,.9,{n:12,y0:-190,y1:210,c:'#8fdccf',a:.9})},()=>{giot(0,214,170,{w:.02,trong(){at(0,30,.35*sin(s.t*1.6),.5);ti(0,190,1,{shadow:0,dep:0,ma:1.2,mood:.8,open:.15,smile:0,look:[.4*sin(s.t),-.3],hair:1,lh:[-130,-110+20*sin(s.t*4)],rh:[130,-120-20*sin(s.t*4)]});done()}})}];
  X.forEach((x,i)=>{const y0=110+120*4*((x+60)/2520)*(1-(x+60)/2520)*.5;at(x,y0,gi*(1+i*.3)+.02*sin(s.t*2.3+i*2));softShadow(20,640,250,20,.0);box(-256,24,528,640,'#2d0f4e55',10);box(-264,10,528,640,KEM,10);for(let q=0;q<9;q++)line(-236,90+q*62,236,90+q*62,'#f1dcae',4);for(let q=0;q<7;q++)dot(-222+q*74,34,9,'#e2c48c');g.save();g.translate(0,360);tr[i]();g.restore();for(const d of[-170,170]){khoiTo(rr2(d-15,-34,30,82,8),[HONG,NGOC,VANG][i],6);box(d-15,2,30,7,MUC)}
    dauHoi(180,560,.62,s.on('chẳng dính gì',.4,.3-.15*i),.12*(i-1),[HONG,NGOCD,'#7a4fd0'][i]);done()});done();
  for(let i=0;i<4;i++){const q=frac(s.t*.13+i/4);at(2100-q*2400,260+i*170+60*sin(s.t*2+i),s.t*2+i);path('M0-16Q18 0 0 18Q-18 0 0-16Z',['#ffd23f','#ff9db0'][i%2]);done()}},

'vien-duong'(s){const n=s.hit('viên đường'),k=s.on('viên đường',.6,.1),q=smooth(s.t/1.3);sanThuong({dx:120});camera(lerp(960,1010,k),lerp(560,520,k),lerp(1.0,1.18,smooth(s.p)));lanCan(700);
  khoiTo(rr2(-200,850,2400,420,20),'#c96a3a',18);box(-200,850,2400,16,'#ffb877');for(let i=0;i<7;i++)curve(-200,900+i*34,900,884+i*36,2200,904+i*34,'#a84f2c',6);
  // ly cà phê phin
  at(1560,985);softShadow(0,4,190,28,.4);g.save();const gl='M-130-360H130L104 0H-104Z';path(gl,'#ffffff55');g.clip(new Path2D(gl));box(-140,-190,280,200,'#5a2a1c');oval(0,-190,126,20,'#8a4a2c');box(-140,-52,280,60,'#fff0d0');g.restore();path(gl,'#ffffffcc',9);const nho=frac(s.t*1.3);oval(0,-352+nho*160,6,10,'#3b1a12');khoiTo(rr2(-150,-396,300,34,14),'#cfd8e8',8);khoiTo('M-96-540H96L84-392H-84Z','#dfe7f5',12);khoiTo(rr2(-104,-566,208,34,14),'#cfd8e8',8);dot(0,-576,16,'#cfd8e8');done();for(let i=0;i<3;i++){const u=frac(s.t*.3+i/3);g.save();fade(.6*sin(u*PI));curve(1500+i*60,420,1470+i*60+30*sin(s.t+i),350-u*50,1520+i*60,270-u*90,'#fff',14);g.restore()}
  // đĩa đường
  oval(470,990,220,40,'#8a3a22');khoiTo(el2(470,974,220,42),'#fff',10,{sh:'#e0cdea'});for(let i=0;i<4;i++)duong(390+i*56,980-(i%2)*8-(i===2?66:0),70,{});
  const cy=lerp(800,730,k)+8*sin(s.t*3),A=lerp(150,190,k),X=1000;if(n>0){rays(X,cy-A,{r:1100,a:.32*k,c:'#fff7c9',n:16});glow(X,cy-A,560,'#fff2a0',.9*k);shock(X,cy-A,n,{r:560,c:'#fff',w:26})}
  const D=[X-430,cy-110];dom(D[0],D[1],1.75,{look:n>-.35?[1,.1]:[.4+.5*sin(s.t*1.2),-.5],open:n>0?.8:.05,mood:n>-.35?.5:0,smile:n>0?1:.2,glow:lerp(.35,1.25,k),rh:tayDom(...D,1.75,X-A*.8,cy-A*.75),lh:n>0?[-90,-40]:[-60,-8]});
  duong(X,cy,A,{face:s.t>.0&&n>-.25?1:0,look:[-.7,-.2],open:n>.1?.6:0,smile:1,n:n>.5?2:1,rot:.04*sin(s.t*3)});if(n>.1)for(let i=0;i<5;i++)spark(X+(i-2)*120+20*sin(i*4),cy-A*2.2-40*sin(i*2+s.t),20+14*sin(s.t*6+i*2),'#fff');done()},

'khoi-to'(s){const m=s.hit('mỗi cạnh'),k=clamp((m+.1)/1.7),e=k*k*(3-2*k),z=s.on('mỗi cạnh',1.7,.2,inOut),n=max(1,round(lerp(1,10,e))),A=lerp(42,420,e),mx=1090,my=930,ms=.62,Z=lerp(2.6,1,z),beam=bump(m,-.2,0,1.5,1.9),sh=shake(m>0&&m<1.9?6:0);
  dongMia({y:850});camera(lerp(mx-60,960,z)+sh[0],lerp(my-150,540,z)+sh[1],Z);may(mx,my,ms,{can:s.on('mỗi cạnh',.4,.2,outBack),beam:beam*(1-k*.7),hy:lerp(-330,-1420,e),hx:lerp(0,-130,e),look:[.1,.8],open:.7*beam,mood:.5*beam,tag:0,part:'back'});
  const dat=clamp(s.t/.55),y0=my-4-(1-dat)*(1-dat)*190;duong(mx,y0+lerp(0,40,e),A,{n,look:[-.2,.1],face:1,smile:1,open:.6*beam,mood:.4*beam,gw:max(2,4)});may(mx,my,ms,{can:s.on('mỗi cạnh',.4,.2,outBack),beam:beam,hy:lerp(-330,-1420,e),hx:lerp(0,-130,e),look:[.1,.8],open:.7*beam,mood:.5*beam,tag:0,part:k>.35?'x':'front'});
  if(k>.35){const mg=canXY(mx,my,ms,1);dot(mg[0],mg[1],24,HONG);line(mx-610*ms,my-238*ms,mg[0],mg[1],'#dff9f0',10);dot(mg[0],mg[1],23,HONG);dot(mx-610*ms,my-238*ms,18,VANG)}
  for(let i=0;i<9;i++)shock(mx,my-A,m-i*.18,{r:300+i*60,c:'#fff7c2',w:12,dur:.4});
  const q=s.on('dài gấp mười',.6,-.2);if(q>0){const ux=.866*A,uy=.5*A,yb=y0+40;arrow(mx+20,yb+34,mx+ux+20,yb-uy+34,VANG,12,q);arrow(mx+ux+20,yb-uy+34,mx+20,yb+34,VANG,12,q)}
  if(z>.6){const j=abs(sin(s.t*7))*14;folk(1,300,1010-j,1.15,{look:[.9,-.9],open:.8,mood:.6,lh:[-60,-190],rh:[60,-190],hat:nonLa});folk(2,1720,1020,1.05,{dir:-1,look:[.9,-.9],open:.6,rh:[56,-170],hat:nonLa});at(300+30*sin(s.t*3),700-120*bump(m,.6,.9,1.3,1.9),s.t*.0)
    ;done()}done();
  for(const[x,sd]of[[-60,3],[1990,8]])mia(x,1300,1.2,{seed:sd,c:'#2f9a3e'});tag(1590,190,'cạnh × 10',{p:s.on('dài gấp mười',.4),size:92,b:NGOCD})},

'da-tram'(s){const h=s.hit('Gấp một trăm'),r1=s.on('mười hàng',.5),r2=s.on('mỗi hàng mười ô',.7),T0=s.at('Gấp một trăm')-1.1,fil=clamp((s.t-T0)/2.4)*108,C=80,x0=560,y0=130,z=lerp(1.35,1,smooth(s.t/1.6));dongMia({y:960,troi:['#39c7d6','#a6efd0','#fff0a0']});camera(lerp(820,960,smooth(s.t/1.6)),lerp(760,540,smooth(s.t/1.6)),z);
  poly([[x0+800,y0],[x0+1010,y0-60],[x0+1010,y0+740],[x0+800,y0+800]],'#ffc9d8');poly([[x0,y0],[x0+210,y0-60],[x0+1010,y0-60],[x0+800,y0]],'#ffffff');box(x0,y0,800,800,'#fff4f7');for(let i=1;i<10;i++){line(x0+i*C,y0,x0+i*C,y0+800,'#f6b9cc',4);line(x0,y0+i*C,x0+800,y0+i*C,'#f6b9cc',4);line(x0+800,y0+i*C,x0+1010,y0+i*C-60,'#ee9db8',4);line(x0+800+i*21,y0-i*6,x0+800+i*21,y0+800-i*6,'#ee9db8',4)}
  for(let n=0;n<100;n++){const u=clamp((fil-n)/7);if(u<=0)continue;const c=n%10,r=9-floor(n/10),X=x0+c*C,Y=y0+r*C,f=abs(cos((1-u)*PI*1.5)),nh=(r1>0&&r1<1?exp(-pow((r1*11-(9-r)),2)*1.2):0)+(r2>0&&r2<1&&r===4?exp(-pow(r2*11-c,2)*.8):0);g.save();g.translate(X+C/2,Y+C/2-(1-u)*70);g.scale(max(.04,f),1);box(-38,-38,76,76,mix((c+r)%2?'#ff5f93':'#ff7aa6','#ffe27a',nh),8);poly([[14,-38],[38,-38],[38,-14]],'#ffffff66');g.restore()}
  // giàn giáo tre
  for(const X of[470,x0+830,1660]){box(X,40,22,1000,'#c98a3a',8);box(X,40,8,1000,'#ecc27a',4);for(let i=0;i<5;i++)box(X-4,140+i*190,30,9,'#7a4a22',4)}
  [[930,0],[630,1],[330,2]].forEach(([Y,i])=>{khoiTo(rr2(420,Y,1300,26,8),'#e0a24a',8);const X=lerp(500,1340,.5+.5*sin(s.t*.9+i*2.1)),d=cos(s.t*.9+i*2.1)>0?1:-1;folk([0,3,4][i],X,Y,.92,{pose:'walk',dir:d,sp:1.4,look:[.5,-.5],rh:[60,-190+10*sin(s.t*10+i)],c:{top:[VANG,NGOC,'#8f6bff'][i]},hold(){box(-34,-60,68,68,'#ff5f93',6)}})});line(1560,330,1600,930,'#8a4f22',12);line(1640,330,1680,930,'#8a4f22',12);for(let i=0;i<13;i++)line(1563+i*3,360+i*45,1643+i*3,360+i*45,'#8a4f22',9);
  if(s.t<T0+.3){const u=clamp(s.t/.8);giay(250,520+16*sin(s.t*3),260,260,-.1+.05*sin(s.t*2),()=>{for(let i=0;i<3;i++)line(-100,-60+i*60,100,-60+i*60,'#ffffff55',5);text(0,6,'?',150,{w:900})},'#ff5f93')}done();
  tag(280,300,'da × 100',{p:s.on('Gấp một trăm',.4,.0),size:92,b:HONG});if(h>1.3)burst(960,500,h-1.3,{r:620,c:['#ff86ac','#ffe27a','#fff']})},

'ruot-nghin'(s){const m=s.on('Mười lớp',1.1,.35,inOut),v=s.hit('Một nghìn'),a=360;bg('#6a2f9c','#f0688a','#ffb35c','#ffe48a');sun(400,400,130,{halo:2});clouds(5,{c:'#ffd0c0',y0:100,y1:420});hills(800,'#b84a86',{amp:50,seed:4});for(let i=0;i<11;i++)mia(-60+i*200,930,.55,{seed:i,c:'#9a3f86'});box(-300,900,2600,400,'#7a2a5e');box(-300,900,2600,16,'#ff9d7a');
  const sh=v>0?shake(14*exp(-v*2)):[0,0];camera(960+sh[0],540+sh[1],lerp(1.12,1,s.p));const gx=960,gy=935,h=a/10;softShadow(gx,gy-60,430,90,.4);
  const mo=1-s.on('chồng lên nhau',.7,.1,inCubic),mm=m*mo,b2=v>-.05?clamp((v+.05)/.5):0;
  for(let i=0;i<10;i++){const u=clamp(m*10-(9-i)*.0),Y=gy-i*h-mm*i*22-(i===9?0:0),X=gx+mm*16*sin(s.t*2.4+i*.8);if(b2>0&&i>=10-floor(b2*10))continue;const ux=a*.866,uy=a*.5;at(X,Y);poly([[-ux,-uy],[0,0],[0,-h],[-ux,-uy-h]],i%2?'#ffe3ec':'#ffd3e0');poly([[ux,-uy],[0,0],[0,-h],[ux,-uy-h]],i%2?'#ffb7cb':'#ffa6bf');poly([[0,-h-uy*2],[ux,-h-uy],[0,-h],[-ux,-h-uy]],'#ffffff');for(let q=1;q<10;q++){const k=q/10;line(-ux*k,-uy*k,-ux*k,-uy*k-h,'#f08fb2aa',3);line(ux*k,-uy*k,ux*k,-uy*k-h,'#f08fb2aa',3);if(mm>.05||i===9||b2>0){line(-ux*k,-h-uy*k,ux-ux*k,-h-uy-uy*k,'#f6b9cc',3);line(ux*k,-h-uy*k,-ux+ux*k,-h-uy-uy*k,'#f6b9cc',3)}}if(mm>.4&&i%3===1){folk(i,0,-h-uy+14,.42,{open:.5,lh:[-56,-170],rh:[56,-170],look:[0,-.5]})}done()}
  // vỡ thành nghìn viên, đổ vào xe
  const tx=lerp(2500,1560,s.on('Mười lớp',1.2));xeTai(tx,1010,1.05,{eyeL:[-.6,-.6],mood:v>0?.6:0,shadow:1});
  if(v>-.05){const N=150;for(let i=0;i<N;i++){const t0=rand(i)*1.1,u=(v+.05-t0)/1.05;if(u<0)continue;const X0=gx+(rand(i+7)-.5)*560,Y0=gy-60-rand(i+3)*620,o=i%3,X1=o?lerp(1290,1580,rand(i*3+2)):lerp(120,1900,rand(i*5+1)),lv=o?770-120*rand(i+11)*clamp(v/1.6)*(1-abs(X1-1440)/220):1060+40*rand(i+4),k=min(1,u);const Y=lerp(Y0,lv,k*k)-260*sin(k*PI)*(.4+rand(i+9));khoi(lerp(X0,X1,k),Y,o?30:40,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0,rot:(1-k)*5*(rand(i)-.5)})}}done();
  tag(420,270,'10 lớp',{p:s.on('Mười lớp',.4)*(1-clamp((v+.3)*3)),size:92,b:'#7a4fd0'});tag(470,300,'1.000 viên',{p:s.on('Một nghìn',.4),size:104,b:HONG});vignette(.15,'#5b1450')},

'quy-tac'(s){const p2=s.on('Da tăng theo',.8,.5,inOut),a=s.hit('Dài gấp mười'),b=s.hit('da gấp trăm'),c=s.hit('ruột gấp nghìn'),fin=s.on('Chỉ có vậy',.5);
  if(p2<1){g.save();g.translate(-W*p2,0);bg('#22a7d8','#8fe6e0','#fff2a8');rays(960,900,{a:.16,c:'#fff',n:18});clouds(6,{y0:80,y1:460,s:1.1});hills(860,'#36ad7c',{amp:40,seed:31});box(-300,900,2600,400,'#2b8f6a');grass(916,'#5fd08a',{n:46,h:50});
    const ea=.35+.65*outBack(clamp(a/.45+.35)),eb=lerp(.22,1,outBack(clamp((b+.05)/.5))),ec=lerp(.16,1,outBack(clamp((c+.05)/.6)));for(const[X,W3]of[[330,230],[860,330],[1500,460]]){khoiTo(rr2(X-W3/2,930,W3,240,20),'#ffd98f',14);box(X-W3/2,930,W3,12,'#fff3d6')}
    nvDai(330,934,560*ea,{look:[.8,-.1],rot:.03*sin(s.t*3)});nvDa(860,934,620*eb,{o:eb>.6?10:0,look:[c>0?.8:-.6,-.1],mood:c>0?.5:0,open:b>0?.4:0});nvRuot(1500,934,330*ec,{n:ec>.6?10:1,open:c>0?.7:0,look:[-.6,0],rh:c>0?[240+130*0,-640]:undefined});
    burst(860,520,b,{r:420,c:['#fff','#ff86ac','#ffe27a']});if(c>0){burst(1500,480,c,{r:560});shock(1500,520,c,{r:620,c:'#fff',w:30})}
    tag(330,250,'dài × 10',{p:(1-clamp(p2*5))*clamp((a+.1)/.4),size:70,b:'#b8741a'});tag(860,190,'da × 100',{p:(1-clamp(p2*5))*clamp((b+.05)/.4),size:76,b:HONG});tag(1500,120,'ruột × 1.000',{p:(1-clamp(p2*5))*clamp((c+.05)/.4),size:84,b:NGOCD});g.restore()}
  if(p2>0){g.save();g.translate(W*(1-p2),0);g.beginPath();g.rect(0,0,W,H);g.clip();bg('#2a1a7a','#7a3fc0','#ff7f9a','#ffcf7a');stars({n:80,a:.6});sun(330,300,80,{halo:1.8,c:'#ffe9b0'});peaks(900,'#5a2f9c',{n:7,h:360,seed:6,snow:'#c9a6ff'});
    const t0=s.at('Da tăng theo'),t1=s.at('ruột tăng theo'),dd=s.d,kd=clamp((s.t-t0)/(dd-t0-.4)),kr=clamp((s.t-t1+.2)/(dd-t1-.8)),YD=x=>1010-300*x*x,YR=x=>720-640*x*x*x,xs=u=>lerp(120,1840,u);
    const sn=(f,c1,c2,yb)=>{g.beginPath();g.moveTo(-60,1200);g.lineTo(-60,f(0));for(let i=0;i<=40;i++)g.lineTo(xs(i/40),f(i/40));g.lineTo(2000,f(1));g.lineTo(2000,1200);g.closePath();fill(vgrad(100,1080,c1,c2));g.beginPath();for(let i=0;i<=40;i++)g.lineTo(xs(i/40),f(i/40));pen('#ffffffcc',9)};
    sn(YR,'#1fc7ae','#0a6470');const ur=lerp(.2,.93,inOut(kr)*.999),ud=lerp(.05,.72,kd);const ar=atan2(YR(ur+.02)-YR(ur-.02),xs(ur+.02)-xs(ur-.02));nvRuot(xs(ur),YR(ur)+10,lerp(95,170,ur),{run:kr>0&&kr<1?2.6:0,look:[.6,-.6],open:kr>0?.6:.1,rot:ar*.45,n:3});if(kr>0&&kr<1)for(let i=0;i<6;i++){const u=ur-.03-i*.022;if(u>0)dot(xs(u)+10*sin(i*3+s.t*20),YR(u)-10,22-i*3,'#ffffffaa')}
    sn(YD,'#ff6f9c','#a8246a');nvDa(xs(ud),YD(ud)+8,lerp(215,360,ud),{run:kd<1?1.6:0,look:[.6,-.7],mood:kr>.5?.7:0,open:.3,o:5,rot:-.08});for(let i=0;i<4;i++)leafy(i%2?1890-i*30:20+i*40,1150,.9,(i%2?-.5:.5),{a:'#5b1450',b:'#7a1d5c',n:5});
    tag(1500,940,'da: bình phương',{p:s.on('bình phương',.4),size:66,b:'#7a1d5c',r:-.12});tag(1030,190,'ruột: lập phương',{p:s.on('lập phương',.4),size:72,b:NGOCD});if(fin>0)for(let i=0;i<18;i++){const q=frac(s.t*.5+rand(i));at(100+i*105,-40+q*1100,s.t*4+i);box(-14,-8,28,16,[VANG,'#fff',HONG,NGOC][i%4],3);done()}g.restore()}},

'giai-kien'(s){const a=s.hit('Sức của chân'),b=s.hit('Cân nặng'),c=s.hit('Phóng to lên'),w=s.hit('ruột thắng'),k=smooth((c+.1)/1.1),keo=w>-.15?inCubic((w+.15)/.6):0,x0=lerp(-20+70*sin(s.t*2.3),70,k*.6)+keo*260,zD=bump(s.t,s.at('Sức của chân')-.1,s.at('Sức của chân')+.7,s.at('Cân nặng')-.5,s.at('Cân nặng')+.1),zR=bump(s.t,s.at('Cân nặng')-.4,s.at('Cân nặng')+.3,s.at('Phóng to lên')-.4,s.at('Phóng to lên')+.3);
  g.save();{const z=1+.42*max(zD,zR);g.translate(960,540);g.scale(z,z);g.translate(-960+330*zD-330*zR,-540-130*max(zD,zR))}bg('#ffcf5a','#ffe9a0','#d8f7c0');sun(300,170,90,{halo:2});clouds(5,{y0:70,y1:260,s:1});hills(640,'#7fd08a',{amp:40,seed:3,base:900});
  // đình làng và cây đa
  at(1330,740);box(-420,-190,840,200,'#b8442e');for(let i=0;i<7;i++){box(-400+i*126,-190,30,200,'#8a2a22');if(i<6)box(-366+i*126,-150,88,160,i%2?'#ffd86b':'#6b1f22',6)}ve('M-560-180Q-470-210-430-330Q-470-340-500-370Q-300-330 0-330Q300-330 500-370Q470-340 430-330Q470-210 560-180Q300-200 0-200Q-300-200-560-180Z','#d9542e');for(let i=-6;i<=6;i++)curve(i*66,-326,i*70,-260,i*78,-200,'#a8341f',7);oval(0,-346,40,24,VANG);done();
  at(210,800);path('M-70 0Q-40-180-90-330H90Q50-170 90 0Z','#6b3a2a');for(let i=0;i<6;i++)curve(-50+i*24,-330,-70+i*30,-160,-90+i*36,0,'#4f281f',7);for(const[X,Y,R]of[[-190,-400,150],[180,-410,160],[0,-500,190],[-90,-390,140],[110,-370,120]])dot(X,Y,R,(X+Y)%20?'#2f9f5a':'#3fb868');for(let i=0;i<9;i++)curve(-200+i*50,-330,-196+i*50+6*sin(s.t+i),-250,-200+i*50+10*sin(s.t*1.2+i),-180-30*rand(i),'#4f281f',6);done();
  box(-300,770,2600,500,'#e89a4a');box(-300,770,2600,14,'#ffd98f');for(let i=0;i<16;i++)oval(80+rand(i)*1800,800+rand(i*3)*260,60*rand(i+3)+20,7,'#d07f36');for(let i=0;i<14;i++){const X=-60+i*150;poly([[X,20+18*sin(i)],[X+90,20+18*sin(i)],[X+45,110+18*sin(i)+8*sin(s.t*3+i)]],[HONG,VANG,NGOC,'#8f6bff'][i%4])}curve(-60,30,960,60,1980,20,'#8a2a22',5);
  // khán giả
  for(let i=0;i<7;i++){const X=640+i*104;folk(i,X,790,.62,{open:.4+.3*sin(s.t*6+i),lh:i%2?[-54,-180+10*sin(s.t*8+i)]:undefined,rh:i%2?[54,-180]:undefined,look:[x0>100?.7:-.2,.2]})}
  const sh=w>0?shake(12*exp(-w*4)):[0,0];camera(960+sh[0],540+sh[1],1);
  // kiến trên bệ giữa, to dần; dây kéo co
  const ry=808,A=lerp(120,250,k),xd=440+x0,xr=1500+x0*.8;line(xd+70,ry,xr-60,ry+6*sin(s.t*20)*(1-keo),'#6b3a1c',34);line(xd+70,ry-3,xr-60,ry-3+6*sin(s.t*20)*(1-keo),'#ffe0a0',22);for(let X=xd+90;X<xr-70;X+=34)line(X,ry+7,X+14,ry-12,'#c98a3a',5);
  box(930,1010,60,16,'#ffffffcc',4);at(960+x0,ry);poly([[-6,0],[40,60],[0,110+8*sin(s.t*9)],[-44,60]],HONG);box(-22,-16,44,32,HONGD,6);done();
  for(let i=0;i<3;i++)if(k>0&&w<.6)bui(xd-30-i*20,985,frac(s.t*1.6+i/3)*.9,{r:120,c:'#ffd9a0',seed:i*4});
  nvDa(xd,990+(w>0?0:0),lerp(420,470,k),{rot:-.2+.03*sin(s.t*9)+keo*.75,look:[.8,.1],mood:k>.1?.9:0,smile:k>.1?-.3:.6,open:k>.1?.5:.1,o:7,lh:[170,-176],rh:[232,-196],run:k>.3&&keo<1?2:0});
  nvRuot(xr,1000,A,{rot:.12+.03*sin(s.t*8),look:[-.6,.1],mood:-.5,smile:.9,open:w>0?.8:.2,n:round(lerp(3,8,k)),lh:[-A*1.0-20,-190],rh:[-A*.55,-190]});
  if(w>0){burst(1480,560,w,{r:460});bui(xd,990,w,{r:240,c:'#ffd9a0'})}
  at(960+30*k,350);khoiTo(rr2(-300,88,600,34,12),HONGD,8);for(const X of[-260,250])box(X,118,20,310,'#8a2a22');kien(0,90,lerp(.45,.98,k),{flat:w>0?.4*clamp(w/.3):.14*k,mood:.8*k,smile:lerp(.8,-.2,k),look:[.3,.7],open:.3*k,shadow:.6});done();
  tag(xd+20,430,'sức chân',{p:s.on('Sức của chân',.4)*(1-clamp(zR*2.5)),size:62,b:HONGD});tag(1540,470-k*180,'cân nặng',{p:s.on('Cân nặng',.4),size:62,b:NGOCD});done();g.restore()},

'giai-voi-nuoc'(s){const nho=s.on('Thu nhỏ lại',1,.1,inOut),g1=s.on('Gió hóa',.6),kd=s.on('nước hóa keo dính',.6,.25,inOut),n2=s.on('nước bám',.4),n3=s.hit('trọng lực');bg('#2f7de0','#7fc9f5','#ffe0c0','#ffb38a');const v=lerp(1.5,-.25,nho);
  for(let i=0;i<9;i++){const q=((rand(i)+(-s.t*.09*v))%1+1)%1;cloud(120+i*230+40*sin(i),1250-q*0-((1-q)*1500),.8+.9*rand(i+3),i%2?'#ffffff':'#ffeadb')}hills(1010,'#4fa8a0',{amp:50,seed:9});hills(1060,'#2f7f8f',{amp:40,seed:2});
  const X=lerp(900,700,kd)+40*sin(s.t*1.3),Y=440+24*sin(s.t*1.9)-(1-nho)*24,ro=.06*sin(s.t*1.3),z=lerp(1,1.08,s.p);camera(960,540,z);at(X,Y,ro);
  // dù Da
  const wd=lerp(420,520,nho)+14*sin(s.t*7);for(const q of[-.9,-.45,.45,.9])line(q*wd,-170,q*60,60,'#fff3d6',6);khoiTo(`M${-wd}-150C${-wd*.9}-460 ${wd*.9}-460 ${wd}-150Q${wd*.75}-200 ${wd*.5}-150Q${wd*.25}-200 0-150Q${-wd*.25}-200 ${-wd*.5}-150Q${-wd*.75}-200 ${-wd}-150Z`,'#ff6f9c',24,{inner(){for(const q of[-.5,0,.5]){g.beginPath();g.moveTo(0,-390);g.quadraticCurveTo(q*wd*1.4,-330,q*wd,-150);pen('#ffffff66',7)}}});eyes(0,-290,30,{gap:2.9,look:[0,.8],mood:nho>.5?0:.6,bc:MUC});mouth(0,-236,64,{smile:nho>.5?1:.1,open:nho>.5?.5:.15});
  if(nho<.9)for(let i=0;i<5;i++)arrow(-320+i*160,20-90*0,-320+i*160,-90,alpha('#ffffff',.8*(1-nho)*clamp(1-abs(i-2)*0)),11,s.on('Không khí',.5));
  const ngu=nho>.7;voi(-20,lerp(262,250,nho),lerp(.64,.6,nho),{shadow:0,legs:ngu?[.9,-.9,1.1,-1.1]:[.2,-.2,.25,-.15],rot:ngu?-.12:0,tai:.5,mood:nho<.4?.8:0,smile:nho<.4?.1:1,open:nho<.4?.5:.0,shut:ngu?1:undefined,look:[.1,.9],flap:.6});
  // Ruột treo dưới
  const A=lerp(118,16,nho),yR=lerp(590,430,nho);line(0,lerp(290,240,nho),0,yR-A*1.6,'#5b2a86',8);if(A>40)nvRuot(0,yR,A,{look:[0,.9],mood:-.4,smile:.4,n:5});else khoi(0,yR,A*2,{c:'#fff',hat:0,r:'#ffc9d8',face:0});if(n3>-.1&&nho<.6)arrow(170,yR-120,170,yR+90,'#ffe27a',22,clamp((n3+.1)/.4)*(1-nho));
  if(g1>0){for(let i=0;i<4;i++){const y=330+i*28;g.save();fade(.85*g1);curve(-420+i*30,y+16*sin(s.t*3+i),0,y+60+14*sin(s.t*2.6+i),420-i*30,y+16*sin(s.t*3.3+i),'#ffffff',18-i*3);g.restore()}for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade(sin(q*PI)*g1);text(260+80*q+i*20,60-130*q,'z',50+20*i,{c:'#fff',w:900,qa:false});g.restore()}}
  // giọt nước bám da
  if(n2>0&&nho<1)for(let i=0;i<9;i++){const a=i/9*TAU;g.save();fade(n2*(1-nho));giot(-10+cos(a)*(250+10*sin(s.t*3+i)),140+sin(a)*150+(n2<1?-60*(1-n2):0),17,{w:.02,sang:0});g.restore()}done();
  if(kd>0){const L=lerp(2100,1130,kd);g.save();g.beginPath();g.moveTo(L+90,-200);g.lineTo(2300,-200);g.lineTo(2300,1300);g.lineTo(L-90,1300);g.closePath();g.save();g.clip();g.translate(L-1130+300,0);theGioiLa({});g.restore();line(L+100,-200,L-100,1300,'#fff',20);g.save();g.clip();const kx=L+470,q=.5+.5*sin(s.t*5);const tw=kx+150;giot(kx-60,960,220,{w:.03,trong(){}});at(tw+30*q,960,.16+.05*q);ti(0,0,1.18,{look:[-.7,.2],mood:.9,open:.5,smile:-.1,lh:[-150,-70],rh:[92,-190],dir:1});done();for(let i=0;i<4;i++)curve(kx+60,760+i*44,lerp(kx+90,tw,.5),772+i*40+8*q,tw-20+30*q,790+i*34,'#bff3ffdd',20-i*3);g.restore();g.restore()}done()},

'thach-thuc'(s){const h=s.hit('hết đoán mò'),t=s.hit('tính trước'),u=s.on('gạt cần',.35),dx=s.t*330,nh=2.2;bg('#1c5fd0','#6fb8f0','#d9f3ff');sun(300,190,80,{halo:1.8,c:'#fff0b0',edge:'#ffd27a'});clouds(5,{y0:80,y1:330,s:1});peaks(760,'#8fb8ec',{n:6,h:520,seed:12,dx:dx*.03});peaks(820,'#5a8fd8',{n:7,h:360,seed:4,dx:dx*.08});hills(800,'#2fa08a',{amp:60,seed:17,dx:dx*.25});for(let i=0;i<7;i++)tree(((i*330-dx*.45)%2310+2310)%2310-180,850,.95,{kind:'pine',c:i%2?'#167a6e':'#1f9a80',seed:i});
  camera(960,540,lerp(1.1,1,smooth(s.t/2)),-.045);box(-300,850,2700,500,'#6a5a86');box(-300,850,2700,22,'#cfc3e6');for(let i=0;i<10;i++)box(((i*300-dx)%3000+3000)%3000-400,985,170,16,'#ffe27a',7);for(let i=0;i<12;i++){const X=((i*250-dx)%3000+3000)%3000-400;khoiTo(rr2(X,800,46,80,10),i%2?'#fff':HONG,8)}
  const b=5*sin(s.t*16),X=880,Y=1000+b*.3;
  // xe ba gác
  at(X,Y);softShadow(20,10,560,30,.4);for(const w of[-330,250]){dot(w,-84,86,MUC);dot(w,-84,64,'#cfd8e8');for(let i=0;i<8;i++){const a=s.t*nh*TAU*.5+i*TAU/8;line(w,-84,w+cos(a)*62,-84+sin(a)*62,MUC,6)}dot(w,-84,16,HONG)}
  khoiTo(rr2(-560,-196,640,46,14),'#c9462e',12);box(-560,-196,640,10,'#ff9a6b',5);for(const w of[-540,40])box(w,-260,22,80,'#8a2a22',6);line(60,-170,250,-84,NGOCD,26);line(60,-170,170,-330,NGOCD,22);line(250,-84,330,-340,NGOC,22);line(330,-340,270,-366,MUC,18);khoiTo(rr2(108,-356,130,32,16),MUC,6);
  at(-180,-218,.012*sin(s.t*13));may(0,0,.5,{can:lerp(-.05+.03*sin(s.t*20),-1,u),hy:lerp(-590,-960,s.on('tính trước',.5,.4)),look:t>-.2?[-.1,.9]:[.8,-.2],smile:1,open:t>0?.4:.1,tag:0});
  // bàn tính gắn vào cổ máy
  const q=s.on('tính trước',.4,.3);if(q>0){at(0,-128,.03,outBack(q)*.92);khoiTo(rr2(-190,-120,380,230,18),'#a8542a',12);box(-168,-98,336,186,'#ffe9c4',8);for(let i=0;i<4;i++){const y=-74+i*46;line(-160,y,160,y,'#8a4f22',6);for(let j=0;j<6;j++){const sh=sin(s.t*7+i*2)>0?46:0;dot(-136+j*38+(j>2?sh+34:0),y,17,[HONG,NGOC,VANG,'#8f6bff'][i])}}done()}done();
  // Tí đạp
  const p=s.t*nh*TAU*.5,pd=[80+cos(p)*36,-96+sin(p)*36],pe=[80-cos(p)*36,-96-sin(p)*36];at(150,-150,.12);ti(0,0,.92,{shadow:0,look:[.8,-.1],smile:1,open:.4,rh:[150,-138],lh:[140,-140],lf:[(pe[0]-150)/.92+40,(pe[1]+150)/.92,-1],rf:[(pd[0]-150)/.92+40,(pd[1]+150)/.92,-1],hair:.7,dep:1});done();done();
  // các tờ dấu hỏi bay đi
  for(let i=0;i<7;i++){const q2=(s.t-(s.at('hết đoán mò')-.5)-i*.16)/1.3;const st=q2<=0;const X0=480+i*70,Y0=560-(i%3)*90;if(q2<1&&!st)giay(X0-q2*1500,Y0-420*q2+120*sin(q2*5+i),150,180,-q2*5-i*.2,()=>text(0,4,'?',110,{c:HONG,w:900,qa:false}));else if(st)giay(X0-60+8*sin(s.t*8+i),Y0+100+6*sin(s.t*9+i),150,180,.1*(i-3)+.04*sin(s.t*9+i),()=>text(0,4,'?',110,{c:HONG,w:900,qa:false}))}done();
  for(let i=0;i<26;i++){const q3=frac(rand(i)+s.t*.35),k=clamp((s.p-.35)*2);g.save();fade(k*.9);dot(2000-q3*2300+40*sin(i),((rand(i+5)*1200+s.t*160)%1200)-60,6+8*rand(i+2),'#fff');g.restore()}speedLines({n:12,a:.22,sp:.9})}
});

// ==== src/50-nhiet.js
// THÍ NGHIỆM 4: GIỮ ẤM. Núi tuyết, vườn ô liu đêm, mâm cơm, sân khấu, phố chuột, phố phở, đồng cỏ.
function tuyetDem(o={}){const {dx=0,y=860,troi=['#0d1750','#2b3f9c','#7a7ad8','#f0a6c8']}=o;bg(...troi);stars({n:120,a:.9,seed:8});g.save();for(let j=0;j<3;j++){g.beginPath();g.moveTo(-100,300+j*40);for(let i=0;i<=20;i++)g.lineTo(-100+i*110,250+j*46+60*sin(i*.5+s1(j)+T*.4)+30*sin(i*.9-T*.3));for(let i=20;i>=0;i--)g.lineTo(-100+i*110,40+j*30+50*sin(i*.5+s1(j)+T*.4));g.closePath();fill(vgrad(20,380,'#5ff0c800',['#5ff0c855','#8fb0ff44','#ff9fd944'][j]))}g.restore();moon(1560,190,84,{});peaks(y-20,'#4a5cb8',{n:6,h:420,seed:5,dx:dx*.1,snow:'#dfe9ff'});peaks(y+20,'#33439c',{n:7,h:260,seed:9,dx:dx*.2,snow:'#cfdcff'});for(let i=0;i<9;i++){const X=-60+i*250-dx*.4;tree(X,y+30,.8+.3*rand(i),{kind:'pine',c:'#1f4f8f',seed:i});for(let k=0;k<3;k++)oval(X-10,y-86-k*62*(.9),42-k*8,9,'#e8f0ff')}
  g.beginPath();g.moveTo(-400,1400);g.lineTo(-400,y);for(let i=0;i<=14;i++)g.lineTo(-400+i*200,y+22*sin(i*1.3-dx*.002));g.lineTo(2500,1400);g.closePath();fill(vgrad(y,1120,'#e9f1ff','#a9bdf0'));for(let i=0;i<16;i++)oval(-100+rand(i)*2100,y+60+rand(i*3)*230,90*rand(i+1)+30,9,'#c3d3f8')}
const s1=j=>j*2.1;
function tuyetRoi(n=60,o={}){const {v=120,r=8,seed=2,a=.9}=o;for(let i=0;i<n;i++){const z=.4+.8*rand(seed+i*3),y=((rand(seed+i)*1200+T*v*z)%1200)-60,x=((rand(seed+i*7)*2100+T*40*z+40*sin(T+i))%2100)-90;g.save();fade(a*(.5+.5*z));dot(x,y,r*z,'#fff');g.restore()}}
function loLua(x,y,r,o={}){const {lua=1}=o;dot(x,y,r+r*.16,'#3b1a3f');dot(x,y,r,'#5a1a2a');clip(()=>g.arc(x,y,r*.94,0,TAU),()=>{dot(x,y,r,rgrad(x,y+r*.6,0,r*1.3,mix('#5a1a2a','#ffcf5a',lua),mix('#3a1020','#ff5a2a',lua),'#3a1020'));for(let i=0;i<5;i++)khoiTo(el2(x-r*.7+i*r*.35,y+r*.82,r*.24,r*.17),i%2?'#4a2030':'#7a2f2a',5);for(let i=0;i<3;i++)flame(x+(i-1)*r*.48,y+r*.72,r/110*(.75+.35*lua)*(i===1?1.25:.85)*max(.25,lua),{seed:i*3})});for(let i=-2;i<=2;i++)line(x+i*r*.34,y-r*.86*sqrt(1-i*i*.09),x+i*r*.34,y+r*.86*sqrt(1-i*i*.09),'#3b1a3f',r*.055);ring(x,y,r*1.06,'#ffcf3a',r*.09)}
function hoiAm(x,y,R0,R1,n,k,o={}){const {c='#ffb35c',w=12,sp=.55,a0=0,a1=TAU}=o;for(let i=0;i<n;i++){const u=frac(T*sp+rand(i+1)),a=lerp(a0,a1,(i+.5)/n),r=lerp(R0,R1,u),X=x+cos(a)*r,Y=y+sin(a)*r*.86,px=-sin(a),py=cos(a),l=46*(o.s||1);g.save();fade(k*sin(u*PI));g.beginPath();for(let q=0;q<=6;q++){const d=(q/6-.5)*2*l,b=14*(o.s||1)*sin(q*1.6+T*6);g.lineTo(X+cos(a)*d+px*b,Y+sin(a)*d+py*b)}pen(mix(c,'#ff6b6b',i%2*.5),w);g.restore()}}
// chuột chù Etruscan: mõm dài như vòi, lông dày, bé
function chuotChu(x,y,s=1,o={}){const {dir=1,t=T,run=0,look=[.5,0],mood=0,smile=.7,open=0,rot=0,shadow=1,shut,lh,rh}=o,C='#8a6a7a',D=dark(C,.28),E='#ffb3a8',ph=t*run*TAU;at(x,y,rot,s*dir,s);if(shadow)softShadow(0,3,170,17,.35);g.beginPath();g.moveTo(-140,-46);g.bezierCurveTo(-210,-20,-240,-80+14*sin(t*5),-300,-60+18*sin(t*6));pen(D,16);
  for(const[X,f]of[[-86,1],[70,1]]){const q=ph+X;limb(X,-40,X+(run?34*cos(q):0)+8,-8+(run?min(0,sin(q))*24:0),26,26,1,D,16)}
  khoiTo('M-160-66C-170-170-60-214 30-190C90-176 130-150 160-128C210-118 268-104 304-84C312-74 304-62 290-62C240-58 190-50 150-40C90-10-60-4-110-14C-146-24-160-40-160-66Z',C,16,{inner(){for(let i=0;i<34;i++){const X=-150+rand(i)*260,Y=-180+rand(i*3)*150;curve(X,Y,X-14,Y+5,X-26,Y+14,'#ffffff30',4)}}});ve('M-120-30C-40-60 80-60 170-54L150-38C90-10-60-4-110-14Z','#e6cfc8');
  oval(64,-186,34,30,D,-.3);oval(66,-182,20,18,E,-.3);const mx=300+5*sin(t*17);dot(mx,-78,15,HONG);for(let i=-1;i<=1;i++)curve(230,-88+i*7,254,-100+i*24,290,-118+i*44,alpha(MUC,.6),3.5);
  eyes(150,-116,13,{gap:2.6,look,mood,shut:shut??blink(t,6),bc:MUC});mouth(226,-66,36,{smile,open});for(const[X,f]of[[-60,0],[98,0]]){const q=ph+X+2;limb(X,-36,X+(run?34*cos(q):0)+8,-6+(run?min(0,sin(q))*24:0),26,26,1,C,18);oval(X+(run?34*cos(q):0)+16,-4+(run?min(0,sin(q))*24:0),18,8,E)}
  for(const h of[lh,rh])if(h){const r=limb(96,-60,h[0],h[1],56,56,-1,C,16);dot(r[0],r[1],11,E)}done()}
function de(x,y,s,rot=0){at(x,y,rot,s);for(const d of[-1,1]){g.beginPath();g.moveTo(d*-10-10,-18);g.lineTo(-40+d*10,-66);g.lineTo(-64+d*10,0);pen('#3f6b1f',7);curve(46,-34,80,-70,110+d*10,-60,'#3f6b1f',4)}khoiTo(el2(0,-24,56,20,-.05),'#8fd13f',7);khoiTo(el2(48,-28,20,19),'#6fae2f',5);dot(54,-32,6,MUC);done()}
function olive(x,y,s,o={}){at(x,y,.01*sin(T+x),s);path('M-60 0Q-20-110-60-200Q-90-260-40-330L10-260Q40-340 90-360Q50-250 60-190Q30-90 70 0Z',o.t||'#4a3a5e');for(let i=0;i<22;i++){const a=rand(i+x)*TAU,r=60+150*rand(i*3+x);oval(cos(a)*r*1.2,-400+sin(a)*r*.6,70,26,i%3?(o.c||'#2f7a6e'):(o.c2||'#49a08a'),a)}for(let i=0;i<8;i++)dot(-160+i*46,-350-60*rand(i),9,'#1f3f4a');done()}
function longDen(x,y,s,c,t=T){at(x,y,.06*sin(t*1.3+x),s);line(0,-90,0,-60,'#5b1430',5);glow(0,0,150,c,.55);khoiTo(el2(0,0,64,56),c,10);for(const d of[-.5,0,.5]){g.beginPath();g.ellipse(0,0,64*abs(d)+2,56,0,0,TAU);pen('#ffffff44',4)}box(-28,-66,56,14,'#ffd23f',4);box(-28,52,56,14,'#ffd23f',4);for(let i=-1;i<=1;i++)line(i*12,66,i*12+4*sin(t*2+i),104,'#ffd23f',4);done()}
function toPho(x,y,s,o={}){at(x,y,o.rot||0,s);for(let i=0;i<3;i++){const u=frac(T*.5+i/3+x*.01);g.save();fade(.6*sin(u*PI));curve(-20+i*20,-60,-34+i*20+10*sin(T*2+i),-86-u*30,-16+i*20,-116-u*40,'#fff',8);g.restore()}oval(0,-44,66,18,'#f2b65c');for(let i=0;i<5;i++)curve(-44+i*18,-46,-34+i*18,-56,-24+i*18,-44,'#fff6df',6);oval(-16,-48,16,6,'#b5533c');oval(22,-46,10,5,'#3fae4f');khoiTo('M-70-44H70Q64 0 30 6H-30Q-64 0-70-44Z','#fff',8);box(-52,-24,104,9,'#3a7be0',4);done()}

KZ.enter({'nhiet-doan':{type:'wipe',dir:'down',len:.55},'voi-run':{type:'zoom',x:960,y:760,len:.7},'chuot-chu':{type:'wipe',dir:'left',len:.55},'ta-com':{type:'push',dir:'left',len:.5},'tim-dap':{type:'flash',c:'#1b0b3a',len:.4},'chuot-to':{type:'wipe',dir:'down',len:.55},'noi-pho':{type:'cut'},'voi-that':{type:'iris',x:900,y:560,len:.6}});
KZ.film({
'nhiet-doan'(s){const a=s.hit('Ruột sinh nhiệt'),b=s.on('da nhả nhiệt',.6),c=s.hit('Vậy voi cỡ chuột'),k=seg(c,-.1,1.2,inOut),z=s.on('Ruột sinh nhiệt',.8,.4,inOut)*(1-seg(c,-.5,.2)),Z2=lerp(1,3.2,seg(c,.35,1.7,inOut));tuyetDem({});
  camera(lerp(lerp(960,900,z),1010,(Z2-1)/2.2),lerp(lerp(540,640,z),880,(Z2-1)/2.2),lerp(1,1.55,z)*Z2);const S=lerp(1.55,.22,k),X=lerp(960,1000,k),Y=985,run=k>.8?4*sin(s.t*44):0;
  // lều và đống củi
  poly([[90,900],[330,560],[570,900]],'#ff7f5c');poly([[330,560],[570,900],[400,900]],'#d9543f');poly([[270,900],[330,640],[400,900]],'#5b1a3f');for(let i=0;i<4;i++)oval(330-90+i*20,590+i*70,60,10,'#fff');
  g.save();fade(b*(1-k*.4));hoiAm(X-20*S,Y-290*S,230*S,(k>.7?430*S:560*S),k>.7?14:18,1,{w:lerp(18,9,k),s:lerp(1.5,.4,k),sp:lerp(.5,1.4,k)});g.restore();
  voi(X+run,Y,S,{lanh:.85*seg(k,.5,1),look:k>.8?[.2,-.6]:[.3,.6],mood:k>.6?.9:0,smile:k>.6?-.3:.9,shut:k<.5&&a>0?.5:undefined,tai:.1,flap:.6,voi:[332,-90]});loLua(X+run-26*S,Y-262*S,128*S,{lua:lerp(.55+.45*clamp(a+.2),.35,k)});if(a>0&&k<.2)glow(X-26*S,Y-262*S,340,'#ff9a2e',.35);
  const vu=s.hit('lạnh cóng');if(k>.9){for(let i=0;i<4;i++){const q=frac(s.t*1.1+i/4);g.save();fade(sin(q*PI));dot(X+86+50*q,Y-60-40*q,5+7*q,'#eaf3ff');g.restore()}}if(vu>-.1)for(let i=0;i<3;i++)spark(X-90+i*80,Y-150+20*(i%2),13*outBack((vu+.1-i*.1)/.3),'#dff3ff',.4);done();tuyetRoi(50,{});
  tag(480,170,'dự đoán: lạnh cóng',{p:s.on('lạnh cóng',.4),size:66,b:'#2f6fe0'})},

'voi-run'(s){const h=s.hit('hơi ấm'),e=s.hit('Muốn sống'),an=clamp(e*1.2+.2),x=880+5*sin(s.t*46)*(1-.6*an),y=965;tuyetDem({dx:300,y:760});camera(lerp(960,1000,s.p),lerp(560,540,s.p),lerp(1.1,1,s.p));
  // que diêm khổng lồ và quả thông: cho thấy voi bé
  at(260,1010,-.18);khoiTo(rr2(-26,-760,52,760,14),'#e8b067',12);khoiTo(el2(0,-790,62,86),'#d93a4a',14);done();flame(120,170,1.6,{seed:2});glow(120,120,420,'#ff9a2e',.5);
  at(1650,1010,.1);for(let j=0;j<7;j++)for(let i=0;i<5-abs(j-2)*.4;i++){const w=[.6,.9,1,.92,.75,.5,.3][j];khoiTo(el2((i-2)*88*w,-70-j*76,58,46),j%2?'#7a4a3a':'#96604a',9)}for(let i=0;i<5;i++)oval(-120+i*60,-530+20*abs(i-2),36,12,'#fff');done();
  const K=1.02;if(e<.4)hoiAm(x,y-230,190,600,20,clamp((h+1)*1.2)*(1-clamp(e)),{w:15,s:1.25,sp:.8});if(h>-.3&&e<.3)for(let i=0;i<4;i++){const q=(h+.3-i*.22)/1.3;if(q>0&&q<1){at(x+[-200,160,-60,260][i]+[-420,460,-90,520][i]*q,y-300-420*q+60*sin(q*9),.3*sin(q*12),1.1);flame(0,0,.6,{seed:i});eyes(0,-30,8,{look:[0,-.6]});for(const d of[-1,1])limb(d*12,-4,d*20+10*sin(s.t*20+d),24,16,16,1,'#ff9a2e',6);done()}}
  const vk=frac(s.t*1.5),X2=x+420,cam=e>0&&vk>.45;voi(x,y,K,{lanh:lerp(.8,.25,an*clamp(e/2)),mood:e>0?.3:.95,smile:e>0?.7:-.4,open:e>0?(vk>.75?.9:.25):.25+.15*sin(s.t*40),look:e>0?[.7,.5]:[.2,-.3],rot:.006*sin(s.t*50),tai:-.1,flap:.4,voi:e>0?(vk<.45?[430,lerp(-60,-20,vk/.45)]:[lerp(430,300,(vk-.45)/.4),lerp(-20,-230,min(1,(vk-.45)/.4))]):[318+8*sin(s.t*40),-120],voi1:e>0?[440,-300]:undefined,voi2:e>0?[460,-170]:undefined,cam:cam&&vk<.9?()=>{for(let i=0;i<3;i++)khoiTo(el2(-10+i*14,6-(i%2)*12,18,11,i),'#e8b067',4)}:undefined});
  // khăn len, mũ len
  at(x,y,.006*sin(s.t*50),K);khoiTo('M96-330Q140-250 250-226Q300-220 322-246L316-196Q230-170 150-210Q100-240 80-290Z',HONG,9);khoiTo(rr2(110,-230,58,150,14),HONG,9);for(let i=0;i<4;i++)box(112,-210+i*34,54,14,'#ffe9c4',4);at(222,-440,.06);khoiTo('M-92 6C-96-110 96-110 92 6Z',VANG,10);khoiTo(rr2(-104,-10,208,36,18),'#fff3d6',7);dot(0,-88,28,'#fff');done();done();
  // đống lạc bên phải
  const vo=e>0?clamp(1-e/2.6):1;for(let i=0;i<16;i++){const q=i/16;if(q>vo)continue;hatLac(1290+(i%6)*62-floor(i/6)*-30,985-floor(i/6)*50,.17,{rot:1.3+.6*(rand(i)-.5)})}
  if(e>.5)for(let i=0;i<3;i++){const u=frac(s.t*.9+i/3);g.save();fade(.8*sin(u*PI));dot(x-140-60*u,y-470-200*u,26+44*u,'#fff');g.restore()}if(e>.3)loLua(x-26*K,y-262*K,104,{lua:clamp(e/1.6)});done();tuyetRoi(46,{r:12,v:170});},

'chuot-chu'(s){const c=s.hit('Chuột chù'),g2=s.hit('chưa tới'),a=s.hit('Mỗi ngày'),k=s.on('Mỗi ngày',.8,.35,inOut),dx=(1-k)*-s.t*640;bg('#1a1454','#3b2f8f','#8f4f9c','#e88f8a');stars({n:110,a:.8,seed:5});moon(420,230,110,{c:'#fff0c9'});glow(420,230,330,'#fff0c9',.35);hills(700,'#3a2f7a',{amp:70,seed:12,dx:-dx*.1});hills(790,'#2c2466',{amp:50,seed:7,dx:-dx*.2});
  for(let i=0;i<5;i++)olive((((i*560+dx*.45)%2800)+2800)%2800-300,860,1.05,{c:'#235f63',c2:'#3a8a7c'});box(-300,850,2600,500,'#1d3f4a');grass(880,'#2f7a5e',{n:70,h:120});box(-300,880,2600,500,'#1f5250');
  for(let i=0;i<8;i++){const X=(((i*340+dx)%2720)+2720)%2720-300;khoiTo(el2(X,930+30*(i%2),70,26),'#4a5a7a',8);if(i%2){at(X+130,930);box(-12,-60,24,64,'#ffe9d0',8);khoiTo('M-60-50Q0-150 60-50Z','#ff5f6d',9);dot(-16,-84,8,'#fff');dot(18,-72,6,'#fff');done()}}
  if(k<1){g.save();g.translate(-W*k,0);const zz=bump(s.t,.5,1.4,s.at('nặng chưa')-.5,s.at('nặng chưa')+.2);g.translate(960,540);g.scale(1+.42*zz,1+.42*zz);g.translate(-960-230*zz,-540-230*zz);{const q=(c-.1)/1.1;if(q>0&&q<1.6){at(lerp(2100,700,q)-c*60,1010-abs(cos(q*5))*150*(1-q*.5),-q*7);khoiTo(el2(0,-70,96,72),'#7fae3f',14);dot(0,-138,12,'#4a3a2e');done()}}const jy=c>0&&c<.7?-150*sin(c/.7*PI):0;const cx=930+60*sin(s.t*2);chuotChu(cx,1000+jy,2.0,{run:3.4,open:.3+.3*abs(sin(s.t*8)),look:[.8,0],mood:0,rot:jy?-.1:.02*sin(s.t*20)});for(let i=0;i<2;i++){const X=1720-((s.t*(i?1.0:1)*300+i*500)%900),q=X<1560;if(X>1500)de(X+60*0,985-80*abs(sin(s.t*8+i)),1.3,0)}for(let i=0;i<5;i++)curve(cx-360-i*60,820+i*36,cx-520-i*50,824+i*36,cx-680-i*50,820+i*36,'#ffffff66',8);
    tag(1420,300,'< 2 gam',{p:s.on('chưa tới',.4),size:92,b:HONG});g.restore()}
  if(k>0){g.save();g.translate(W*(1-k),0);const r=.17*outBack(clamp((a-.7)/.9))+.01*sin(s.t*3);softShadow(960,1000,420,40,.5);khoiTo('M860 1000L920 560H1000L1060 1000Z','#b8741a',14);at(960,540,r);khoiTo(rr2(-640,-20,1280,40,20),VANG,9);done();dot(960,540,46,'#e8a21e');dot(960,540,20,MUC);
    const L=[960-620*cos(r),540-620*sin(r)],R=[960+620*cos(r),540+620*sin(r)];for(const[q,l]of[[L,0],[R,1]]){const py=q[1]+250;line(q[0],q[1],q[0]-170,py,'#ffe9c4',7);line(q[0],q[1],q[0]+170,py,'#ffe9c4',7);khoiTo(`M${q[0]-210} ${py}H${q[0]+210}Q${q[0]+150} ${py+70} ${q[0]} ${py+72}Q${q[0]-150} ${py+70} ${q[0]-210} ${py}Z`,l?NGOC:HONG,10);if(!l)chuotChu(q[0]-20,py+4,1.05,{look:[.9,.3],open:.35+.3*sin(s.t*9),smile:1,shadow:0});else{const n=clamp((a-.1)/1.5)*13;for(let i=0;i<n;i++){const row=i<6?0:i<10?1:2,xx=(i-(row===0?2.5:row===1?7.5:11))*62,u=clamp(n-i);de(q[0]+xx,py+4-row*42-(1-u)*300,.72,.1*(rand(i)-.5))}}}
    tag(L[0]+10,L[1]-110,'1 phần mình',{p:s.on('ăn gấp rưỡi',.4,.6),size:52,b:HONG});tag(R[0]-20,R[1]-130,'1,5–2 phần ăn',{p:s.on('gấp đôi',.4),size:56,b:NGOCD});g.restore()}
  leafy(0,1130,1.3,.5,{a:'#12103f',b:'#1f3f5a'});leafy(1930,1140,1.2,-.5,{a:'#12103f',b:'#1f3f5a'})},

'ta-com'(s){const h=s.hit('một tạ cơm'),m=s.hit('Mẹ nào'),lon=lerp(.35,1,outBack(clamp((s.t+.1)/(s.at('một tạ cơm')||2)))),pk=170+(1-lon)*520;bg('#ff9f5c','#ffcf7a');for(let i=0;i<14;i++)box(-60+i*150,0,74,760,'#ffb86b');box(-100,560,2200,220,'#d9603b');box(-100,548,2200,22,'#ffe0a0');
  khoiTo(rr2(110,120,340,300,16),'#8a4a2c',12);box(134,144,292,252,'#7fe0e8');sun(330,230,44,{halo:1.6});cloud(220,320,.5);line(280,144,280,396,'#8a4a2c',12);khoiTo(rr2(1420,90,330,230,14),'#fff3d6',10);at(1585,300,0,.42);folk(1,-90,0,1,{});folk(2,90,0,1,{});ti(0,10,.5,{});done();denTreo(960,20,1.1,HONG);
  box(-200,900,2400,400,'#b8442e');for(let i=0;i<10;i++)box(-200+i*240,900,230,400,i%2?'#c9543a':'#b8442e');oval(960,985,900,120,'#5a1f2a');khoiTo(el2(960,965,900,116),'#e8a04a',18);oval(960,955,820,92,'#f5bd6a');
  for(const[X,Y,c,t]of[[250,950,'#fff',0],[1700,950,'#fff',1]]){khoiTo(el2(X,Y,130,34),c,8,{sh:'#d9c9ee'});if(t)for(let i=0;i<4;i++)khoiTo(el2(X-60+i*40,Y-14,30,18),'#3fae4f',5);else{fish(X,Y-22,1.1,{c:'#e8792b',t:0});}}
  // núi cơm
  const bot=960,W3=lerp(300,640,lon);const pts=[];for(let i=0;i<=18;i++){const u=i/18*2-1,hh=(1-pow(abs(u),1.7))*(bot-pk);pts.push([960+u*W3,bot-hh-10*sin(i*2.3)])}khoiTo(pt2([...pts,[960+W3,bot+10],[960-W3,bot+10]]),'#ffffff',26,{sh:'#e9d9ee'});g.save();g.clip(pt2([...pts,[960+W3,bot+10],[960-W3,bot+10]]));for(let i=0;i<220;i++){const X=960+(rand(i)-.5)*2*W3,Y=lerp(bot,pk,rand(i*3+1));oval(X,Y,15,7,i%4?'#efe4f3':'#ffffff',rand(i)*3)}g.restore();khoiTo(`M${960-W3-60} ${bot-60}H${960+W3+60}Q${960+W3} ${bot+90} ${960+W3*.5} ${bot+100}H${960-W3*.5}Q${960-W3} ${bot+90} ${960-W3-60} ${bot-60}Z`,'#fff',22,{sh:'#cdb9e6'});box(960-W3,bot-14,W3*2,20,'#3a7be0',8);
  for(let i=0;i<7;i++){const q=frac(s.t*.8+i/7);if(lon>.9)oval(960+(i%2?1:-1)*lerp(60,W3*.9,q),lerp(pk+60,bot-90,q*q),17,8,'#fff',q*7)}
  // Tí thò đầu từ lưng núi
  const ty=lerp(860,650,lon);g.save();g.beginPath();g.rect(0,0,1920,ty+34);g.clip();ti(820,ty+260,1.5,{shadow:0,look:[.3,-.9],mood:.9,open:.5+.3*sin(s.t*8),smile:.2,rh:[110,-170+14*sin(s.t*7)],lh:[-100,-150],cam(){line(-6,20,60,-150,'#8a4a2c',9);line(8,20,84,-140,'#8a4a2c',9)}});g.restore();khoiTo(`M600 ${ty+80}Q640 ${ty+10} 720 ${ty+34}Q780 ${ty-6} 840 ${ty+30}Q920 ${ty} 990 ${ty+40}Q1050 ${ty+30} 1060 ${ty+90}Q820 ${ty+150} 600 ${ty+80}Z`,'#ffffff',10,{sh:'#eddff2'});for(let i=0;i<14;i++)oval(650+i*28,ty+60+14*sin(i*2),14,7,'#efe4f3',i);
  // mẹ trên thang xúc cơm
  const mk=s.on('Mẹ nào',.5,.5);if(mk>0){const X=lerp(2150,1500,mk),q=frac(s.t*.9),a=q<.5?q*2:2-q*2;line(X-70,1010,X-10,330,'#c98a3a',18);line(X+90,1010,X+50,330,'#c98a3a',18);for(let i=0;i<8;i++)line(X-64+i*7,960-i*82,X+86-i*5,960-i*82,'#a86a24',13);folk(2,X+16,560,1.5,{dir:-1,look:[.7,.4],mood:.7,open:.5,smile:.1,c:{top:HONG},rh:[lerp(60,120,a),lerp(-60,-200,a)],hold(){line(0,0,70,-40,'#a86a24',12);khoiTo(el2(92,-52,40,26,-.4),'#e8b067',6);if(q<.55)khoiTo(el2(94,-68,38,22,-.4),'#fff',5)}});if(q>.5)for(let i=0;i<5;i++){const u=(q-.5)*2;oval(X-240-120*u-i*12,360-60*sin(u*PI)+90*u+i*8,14,7,'#fff',i)}}
  if(h>0)shock(960,600,h,{r:760,c:'#fff',w:26});tag(320,500,'1 tạ cơm',{p:s.on('một tạ cơm',.4),size:88,b:HONG})},

'tim-dap'(s){const k=s.on('Tim voi',.7,.35,inOut),t2=s.hit('Tim voi'),nv=frac(T/2),dv=exp(-nv*7);bg('#1a0b4a','#4a1a7a','#a8246a');for(let i=0;i<14;i++){const X=-60+i*155;box(X,-20,80,780,i%2?'#7a1d5c55':'#5b145055')}for(const[X,c,a]of[[300,'#ffe27a',.22],[960,'#ff86b8',.16],[1600,'#8fe9ff',.24]]){const b=X+160*sin(s.t*.7+X);poly([[X-30,-40],[X+30,-40],[b+330,1000],[b-330,1000]],alpha(c,a))}for(let i=0;i<8;i++){const X=120+i*240;box(X-34,0,68,60,'#12062e',10);dot(X,62,26,[HONG,VANG,NGOC,'#8fe9ff'][i%4]);glow(X,70,110,[HONG,VANG,NGOC,'#8fe9ff'][i%4],.6)}
  const z=lerp(1.22,1,k);camera(lerp(590,960,k),lerp(610,540,k)+6*dv*(k>.5?1:0),z);box(-300,860,2700,500,'#3a1560');box(-300,860,2700,24,'#ff86ac');for(let i=0;i<12;i++)poly([[960+(i-6)*170,884],[960+(i-6)*170+80,884],[960+(i-6)*330+160,1200],[960+(i-6)*330,1200]],'#4a1f7a');
  const tim=(x,y,r,b,c)=>{const S=r*(1+b);glow(x,y,S*2.1,c,.5+.5*b);at(x,y,0,S/100);khoiTo('M0 90C-130 0-110-100-50-100C-20-100 0-76 0-60C0-76 20-100 50-100C110-100 130 0 0 90Z',c,14);path('M-14-96Q-20-140 20-150M20-96Q30-130 60-130',dark(c,.2),18);oval(-46,-60,18,10,'#ffffff99',-.6);done()};
  // chuột chù với dàn trống: tay mờ vì quá nhanh
  const bz=.5+.5*sin(T*TAU*12.3);at(560,900);for(const[X,Y,R,c]of[[-210,-70,86,HONG],[200,-70,96,NGOC],[0,-60,130,VANG]]){softShadow(X,60,R,14,.4);khoiTo(rr2(X-R,Y-30,R*2,R*1.05,14),c,12);oval(X,Y-30,R,R*.26,'#fff6df');g.beginPath();g.ellipse(X,Y-30,R,R*.26,0,0,TAU);pen('#cfd8e8',8)}for(const d of[-1,1]){line(d*300,40,d*280,-220,'#cfd8e8',9);oval(d*280,-226+5*sin(T*60),96,14,'#ffd23f',d*.12)}done();
  chuotChu(530,770,1.0,{look:[.3,.2],mood:-.5,open:.5,smile:1,shut:0,rot:.02*sin(T*70)});for(const d of[0,1])for(let q=0;q<5;q++){const a=-.9+q*.42;g.save();fade(.28+.5*(abs(q/4-(d?bz:1-bz))<.2?1:0));const bx=d?690:470;line(bx,700,bx+(d?1:-1)*20+cos(a+.4)*110,700+sin(a+.4)*110,'#ffe9c4',10);g.restore()}
  tim(560,410,92+10*bz,.1*bz,'#ff4f6d');for(let i=0;i<5;i++)ring(560,410,110+34*i+34*frac(s.t*6),alpha('#ff9db8',.7-.13*i),6);
  // voi với trống cái
  const vg=nv<.12?1-nv/.12:nv>.8?(nv-.8)/.2:0;at(1500,900);softShadow(-190,60,230,26,.45);khoiTo('M-390-250H10Q70-90 10 60H-390Q-450-90-390-250Z','#b8342a',22);oval(-190,-250,200,46,'#ffe0b0');g.beginPath();g.ellipse(-190,-250,200,46,0,0,TAU);pen('#8a1f1f',12);for(let i=0;i<9;i++)dot(-370+i*45,-214+14*sin(i/8*PI),9,VANG);done();
  voi(1660,980,1.22,{dir:-1,look:[.5,.4],smile:.8,shut:nv>.3&&nv<.75?.7:0,tai:.2,flap:.5,voi:[lerp(300,356,1-vg),lerp(-300,-420,1-vg)-0],voi1:[380,-250],voi2:[390,-330],cam(){line(0,0,40,70*1+0,'#8a4a2c',18);dot(44,82,34,'#fff0d0')}});if(k>.3){tim(1110,330,150,.24*dv,'#ff2f6d');shock(1310,650,nv*2,{r:420,c:'#ffe27a',w:22,dur:.9});}
  tag(560,236,'1.500 nhịp/phút',{p:s.on('hơn một nghìn năm trăm',.4)*(1-0),size:lerp(48,58,k),b:HONG});tag(1130,110,'≈ 30 nhịp/phút',{p:s.on('khoảng ba mươi',.4),size:58,b:NGOCD});done();
  for(let i=0;i<13;i++){const X=20+i*160,j=14*abs(sin(s.t*7+i*1.7));dot(X,1080-j,62,'#12062e');if(i%2)limb(X+20,1060-j,X+60,940-j-20*sin(s.t*7+i),70,70,-1,'#12062e',26)}},

'chuot-to'(s){const a=s.hit('Giờ làm'),k=seg(s.t,s.at('Một con chuột')-.2,s.at('to bằng con voi')+.4,x=>clamp(x)),kk=k<=0?0:([0,.34,.68].reduce((n,o)=>n+(k>o?outBack((k-o)/.3):0),0)/3),lo=s.on('cái lò',.6),z=s.on('từng gam thịt',1,.3,inOut);bg('#39b8e8','#a8ecf0','#fff3c0');clouds(5,{y0:70,y1:280,s:1.1});city(700,{c:'#7fc9e0',win:'#ffffff',h:260,seed:6,n:18,lit:.3});
  const sh=k>0&&k<1?shake(9):[0,0];camera(lerp(960,900,z)+sh[0],lerp(540,560,z)+sh[1],lerp(1.12,1,smooth(s.t/2))*lerp(1,1.45,z));for(let i=0;i<7;i++)nhaOng(-40+i*320,850,1.0+.22*rand(i+3),{c:['#ffd86b','#ff9db0','#9ff0d8','#ffb877','#c9b3ff'][i%5],shadow:0});for(const X of[380,1330,1760])tree(X,866,.8,{seed:X,c:X%3?'#2fbf71':'#16b8a2'});box(-300,850,2600,70,'#e9d3c0');box(-300,920,2600,400,'#5b5a86');for(let i=0;i<12;i++)box(-200+i*220,990,120,14,'#ffe27a',6);
  const S=lerp(.5,3.1,kk),X=900,Y=1010;for(let i=0;i<4;i++)shock(X,Y-120*S,(s.t-s.at('Một con chuột')+.1-i*.35),{r:560,c:'#fff7c2',w:18,dur:.5});chuot(X,Y,S,{nom:lo>.5?0:1,look:[.4,k>.5?.7:-.4],mood:k>0&&k<1?.8:0,open:k>0&&k<1?.6:.15,smile:.9,hot:.35*lo});
  // lưới lò trong từng gam
  if(lo>0){g.save();g.beginPath();g.ellipse(X-10,Y-300,330*lo,220*lo,-.08,0,TAU);g.save();g.clip();box(X-400,Y-560,800,520,'#5a1a2a');for(let j=0;j<6;j++)for(let i=0;i<9;i++){const xx=X-330+i*80+(j%2)*40,yy=Y-500+j*78;khoiTo(rr2(xx-34,yy-32,68,64,12),'#a8324a',6);box(xx-24,yy-18,48,40,'#3a1020',8);flame(xx,yy+20,.3+.03*sin(s.t*9+i),{seed:i+j*3})}g.restore();pen('#ffcf3a',14);g.restore();glow(X,Y-300,420,'#ff8a2e',.3*lo)}
  for(const[i,x,d]of[[1,250,1],[4,1640,-1],[0,1800,-1]]){const r=kk>.3;folk(i,x+(r?-d*60*sin(s.t*0):0),1040,.95,{dir:d,look:[.7,-.9],open:r?.8:.2,mood:r?.8:0,lh:r?[-60,-190]:undefined,rh:r?[60,-190]:undefined})}
  done();if(z<.5)tag(1610,170,'chuột cỡ voi',{p:s.on('to bằng con voi',.4)*(1-z*2),size:72,b:HONG})},

'chuot-soi'(s){const a=s.hit('Ruột phình'),h=s.on('nhiệt kẹt',1),n=clamp((s.t+.6)/(s.at('nước sôi')||5)),soi=s.hit('nước sôi'),hot=clamp(.25+n*.8),z=lerp(1,1.12,s.p);bg('#ff8a3d','#ffb84a','#ffe58a');for(let i=0;i<6;i++){const X=-60+i*400;nhaOng(X,820,1.35,{c:['#ffb35c','#ff8f7a','#ffcf6a'][i%3],shadow:0})}g.save();fade(.35);bg('#ff7a2e');g.restore();box(-200,820,2400,500,'#7a2a4a');box(-200,820,2400,18,'#ffb35c');
  for(let i=0;i<9;i++){g.save();fade(.35);curve(100+i*220,800,130+i*220+30*sin(s.t*3+i),700,100+i*220+30*sin(s.t*2+i),560,'#fff3c0',12);g.restore()}const sh=shake(3+9*h);camera(960+sh[0],540+sh[1],z);
  const p=1+.03*sin(s.t*9)*h;at(760,1210,0,p,2-p);chuot(-60,0,5.0,{hot,fat:.35*n,look:[.3+.3*sin(s.t*3),-.5],mood:.9,smile:-.3,open:.4+.35*h,shadow:0,tail:0});done();for(let i=0;i<8;i++){const u=frac(s.t*1.2+i/8);g.save();fade(sin(u*PI)*(.4+.6*n));at(560+(i%4)*190+20*sin(i*3),430+floor(i/4)*110+u*90);path('M0-26Q20 4 0 18Q-20 4 0-26Z','#bff3ff');done();g.restore()}
  // tai phụt hơi như ấm nước
  if(h>0)for(const[X,Y,d]of[[720,60,-.9],[1330,120,.9]])for(let i=0;i<9;i++){const u=frac(s.t*1.5+i/9);g.save();fade((1-u)*h);dot(X+sin(d)*520*u+20*sin(i*4+s.t*9),Y-cos(d)*380*u+60,30+90*u,'#ffffff');g.restore()}
  // nhiệt kế
  at(1700,560,.03*sin(s.t*30)*h);khoiTo(rr2(-62,-430,124,760,62),'#fff',12,{sh:'#e0cdea'});dot(0,330,104,'#fff');dot(0,330,80,'#ff2f4d');box(-26,-380,52,700,'#f3e3ee',26);const H2=lerp(120,655,n);box(-26,320-H2,52,H2,'#ff2f4d',20);for(let i=0;i<9;i++)line(36,250-i*72,58,250-i*72,MUC,i%2?5:9);line(-90,-330,90,-330,HONGD,8);done();if(soi>-.1){burst(1700,180,soi+.1,{r:380,c:['#fff','#ff2f4d','#ffcf3a']})}
  tag(1370,170,'cỡ nước sôi',{p:s.on('nước sôi',.35),size:72,b:HONGD});
  // xô nước hắt vào, bốc hơi ngay
  const w=s.hit('phép tính thô');folk(3,220,1040,1.75,{look:[.8,-.5],mood:.8,open:.6,c:{top:'#ffcf3a',leg:'#b3175f'},rh:[lerp(50,128,smooth(w/.3)),lerp(-60,-160,smooth(w/.3))],lh:[lerp(20,100,smooth(w/.3)),-120],hat(){path('M-74-206Q-60-270 6-270Q70-268 80-206Z',HONG);box(-86,-214,180,18,HONGD,8)},hold(){at(20,0,w>0?.9:0);khoiTo('M-40-30H40L30 50H-30Z','#8fb4d8',7);done()}});
  if(w>.1&&w<1.6)for(let i=0;i<16;i++){const u=(w-.1-i*.02)/.55;if(u>0&&u<1)oval(lerp(420,720+40*(i%4),u),lerp(760,560+20*(i%5),u)-190*sin(u*PI)+12*(i%3),20,13,'#5fd6ff',-.4);else if(u>=1&&u<2.2){g.save();fade((2.2-u)*.8);dot(720+40*(i%4)+20*sin(i),560-(u-1)*230+20*(i%5),40+36*(u-1),'#fff');g.restore()}}done();vignette(.25,'#a8241a')},

'noi-pho'(s){const n=s.hit('nồi phở'),t2=s.hit('Thí nghiệm này'),b=s.on('có ăn',.5),da=lerp(-420,0,seg(n,-.6,.02,inCubic)),nay=n>0?.07*exp(-n*5)*cos(n*18):0;bg('#1b1050','#5b1f7a','#c9407a','#ff9f5c');stars({n:60,a:.6});city(640,{c:'#3a1a6a',win:'#ffd35c',h:300,seed:16,n:16,lit:.6});const z=lerp(1.12,1,smooth(s.t/2.4));camera(960,lerp(500,540,smooth(s.t/2)),z);
  for(let i=0;i<6;i++){const X=-20+i*400;box(X-180,400,360,470,['#7a2a6e','#8f3f7a','#6a2f86'][i%3],6);box(X-150,560,300,310,'#ffcf6a');box(X-150,560,300,310,vgrad(560,870,'#ffe08a','#ff9f4a'));for(let q=0;q<5;q++)poly([[X-180+q*72,520],[X-108+q*72,520],[X-108+q*72,580],[X-144+q*72,600],[X-180+q*72,580]],q%2?'#fff3d6':[HONG,NGOC,'#ff9a2e'][i%3]);box(X-120,430,240,56,'#3a1050',8);for(let q=0;q<4;q++)dot(X-84+q*56,458,12,[VANG,HONG,NGOC][(i+q)%3])}
  box(-300,860,2600,500,'#3b1f6a');box(-300,860,2600,14,'#ff9db0');for(let i=0;i<14;i++)oval(60+i*150,930+40*(i%3),90,10,'#5b3a8f');curve(-60,190,500,320,960,220,'#5b1430',6);curve(960,220,1420,320,1980,190,'#5b1430',6);for(let i=0;i<9;i++){const u=i/8;longDen(-20+u*1960,(i%8?270:230)+ (i%2?50:20),1,[HONG,'#ff9a2e',VANG][i%3])}
  // chuột nằm làm bếp
  const mx=930,my=1000;chuot(mx,my,2.5,{hot:.55+.1*sin(s.t*3),nom:1,look:[.2,-.9],smile:1,open:.2+.2*b,mood:.2,fat:-.1});glow(mx-60,my-300,420,'#ff8a2e',.35);
  const ny=my-468+da+30;at(mx-90,ny,.015*sin(s.t*9),1+nay,1-nay);softShadow(0,6,190,18,.4);khoiTo(rr2(-190,-220,380,226,36),'#c3cde0',18);box(-206,-226,412,28,'#e4ebf7',12);for(const d of[-1,1]){g.beginPath();g.arc(d*200,-120,36,d>0?-PI/2:PI/2,d>0?PI/2:PI*1.5);pen('#8fa0c0',16)}oval(0,-216,180,30,'#e8a04a');for(let i=0;i<7;i++){const u=frac(s.t*1.5+i/7);ring(-130+i*43,-218,5+17*u,alpha('#fff3d6',1-u),5)}box(-150,-150,50,120,'#ffffff66',18);done();if(n>0){bui(mx-90,my-440,n,{r:200,c:'#ffd9c2'});for(let i=0;i<7;i++){const u=frac(s.t*.42+i/7);g.save();fade(.55*sin(u*PI)*clamp(n));dot(mx-90+60*sin(i*2+s.t)+(i-3)*30,ny-240-330*u,34+60*u,'#fff');g.restore()}}
  // Đom đội mũ bếp múc nước dùng
  const q=frac(s.t*.75),qa=sin(q*PI),D=[mx-470+16*sin(s.t),my-560],va=n>-.7?[lerp(mx-230,mx-300,qa),lerp(ny-190,ny-330,qa)]:[D[0]+90,D[1]+40];dom(D[0],D[1],1.55,{look:[.8,.4],smile:1,open:.4+.3*b,rh:tayDom(...D,1.55,min(va[0],D[0]+165),va[1]),lh:[-92,-20],hat(){khoiTo('M-54-112C-110-150-80-220-36-206C-20-244 40-244 50-206C96-216 112-150 56-112Z','#fff',9);box(-58,-128,116,30,'#fff',8);box(-58,-104,116,8,'#dcd0ee',4)}});const vx=min(va[0],D[0]+165);line(vx-6,va[1]-10,vx+90,va[1]+70,'#dfe7f5',11);khoiTo(el2(vx+104,va[1]+80,40,24),'#dfe7f5',6);if(n>.2)oval(vx+104,va[1]+72,30,10,'#e8a04a');
  // hàng người bưng tô
  const xs=[130,330,1440,1600,1790];xs.forEach((X,i)=>{const u=lerp(i<2?-500:500,0,s.on('Thí nghiệm này',.7,.5-.08*i));folk(i,X+u,1040-abs(sin(s.t*6+i))*14*b,1.18,{dir:i<2?1:-1,pose:u?'walk':'stand',look:[.7,-.5],open:.3+.5*b,smile:1,rh:[74,-84],lh:[52,-76]});if(t2>-.6)toPho(X+u+(i<2?82:-82),1040-94-abs(sin(s.t*6+i))*14*b,.95)});voi(1330,1048,.36,{dir:-1,look:[.7,-.7],smile:1,open:.4*b,voi:[380,-330+30*sin(s.t*5)],voi1:[400,-240],voi2:[420,-280]});done();
  tag(1530,470,'thu hoạch: phở',{p:s.on('có ăn',.4),size:58,b:HONG})},

'voi-that'(s){const c=s.hit('vì từng gam'),u=s.hit('Chậm theo'),k=s.on('Chậm theo',.8,.3,inOut),nh=.5+.5*sin(s.t*2.2);bg('#ff7a5c','#ffb35c','#ffe08a');sun(1380,470,170,{halo:2});for(let i=0;i<4;i++)cloud(200+i*520+s.t*8,150+70*(i%2),.9,'#ffd9b0');hills(640,'#d9704a',{amp:40,seed:8});hills(720,'#a84f4a',{amp:36,seed:3});
  for(const[X,S]of[[260,1.3],[1720,1.05],[980,.6]]){at(X,800,.01*sin(s.t+X),S);path('M-18 0Q-6-160-60-280L-34-290Q0-210 6-210Q20-240 70-300L90-286Q40-200 22 0Z','#5b2430');for(const[a,b,w]of[[-90,-300,170],[80,-320,190],[0,-360,150]])khoiTo(el2(a,b,w,40),'#5f8a3f',10);done()}
  const z=lerp(lerp(1.06,1.3,smooth((c+.4)/.8)),1,k);camera(lerp(lerp(960,900,smooth((c+.4)/.8)),960,k),lerp(lerp(540,600,smooth((c+.4)/.8)),540,k),z);box(-300,790,2600,600,'#8a5a2a');grass(830,'#d9a03a',{n:90,h:130,w:18});box(-300,825,2600,600,'#a86f2f');
  const X=930,Y=985;voi(X,Y,1.5,{nom:0,c:'#8f8aa8',look:[.4,.4],smile:.7,open:.18*nh,shut:nh>.8?.6:0,tai:.25+.2*sin(s.t*1.4),flap:1.2,voi:[lerp(400,320,nh),lerp(-20,-220,nh)],voi1:[410,-260],voi2:[430,-130],cam(){for(let i=0;i<4;i++)curve(0,0,-16+i*12,20,-34+i*22,46,'#6fae2f',7)}});
  const w2=s.on('từng gam voi',.5,.2);if(w2>0){const cx=X-60,cy=Y-420;at(cx,cy,0,w2);dot(0,0,168,'#ffcf3a');dot(0,0,152,'#3a1a3f');clip(()=>g.arc(0,0,150,0,TAU),()=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=i*92,b=j*92;khoiTo(rr2(a-40,b-40,80,80,12),'#6a5a86',6);box(a-28,b-24,56,52,'#2a1238',8);box(a-9,b+4,18,22,'#fff3d6',3);flame(a,b+8,.17,{seed:i+j*4});}});done()}
  const mm=s.on('từng gam chuột',.5,.3)*(1-k);if(mm>0){chuot(400,1010,.95*mm,{dir:1,hot:.3,look:[.5,-.4],open:.3,nom:0});at(370,690,0,mm);dot(0,0,120,'#ffcf3a');dot(0,0,106,'#3a1020');clip(()=>g.arc(0,0,104,0,TAU),()=>{for(let i=-1;i<=1;i++)flame(i*56,70,.95,{seed:i*5})});done()}
  // hai nhà khoa học cãi nhau
  if(k>0)for(const d of[-1,1]){const px=960+d*lerp(1200,690,k),j=d>0?abs(sin(s.t*6))*12:abs(cos(s.t*6))*12;folk(d>0?4:2,px,1040-j,1.6,{dir:-d,look:[.8,-.1],mood:-.8,open:.3+.5*abs(sin(s.t*7+d)),smile:-.1,c:{top:'#ffffff',leg:d>0?NGOCD:HONGD},rh:[66,-196+12*sin(s.t*9+d)],hold(){box(-7,-20,14,60,'#a86a24',5);g.save();g.scale(-d,1);khoiTo(rr2(-74,-140,148,124,16),d>0?NGOC:HONG,8);text(0,-76,d>0?'¾':'⅔',96,{w:900});g.restore()}})}
  done();for(let i=0;i<9;i++)curve(i*240-40,1110,i*240-30+14*sin(s.t+i),1010,i*240+20*sin(s.t*1.2+i),930+30*(i%3),'#6b3a1c',16)}
});

// ==== src/60-tho.js
// THÍ NGHIỆM 5: HÍT THỞ. Cành cây, trong ống khí, bàn cờ, phòng chờ, rừng mưa, đầm lầy cổ.
function oxi(x,y,r,o={}){const {rot=0,look=[.3,0],smile=.7,open=0,mood=0,shut,ngu=1,c='#ff5a5f',t=T}=o;at(x,y,rot);for(const d of[1,-1]){khoiTo(el2(d*r*.72,0,r,r),d>0?c:lite(c,.1),r*.18)}if(ngu){at(-r*.72,-r*.78,-.25,r/50);khoiTo('M-40 4Q-30-60 20-74Q70-78 84-30Q50-50 34-20L40 4Z','#6f8bff',7);for(let i=0;i<3;i++)dot(-14+i*18,-22-14*i,5,'#fff');khoiTo(rr2(-48,-6,96,22,11),'#fff',5);dot(86,-24,12,'#ffe27a');done()}eyes(0,-r*.22,r*.24,{gap:2.9,look,mood,shut:shut??blink(t,x*.01),bc:MUC});mouth(0,r*.12,r*.5,{smile,open});for(const d of[-1,1])limb(d*r*1.5,r*.1,d*(r*2.1),r*(.5+.2*sin(t*5+d)),r*.45,r*.45,d,dark(c,.2),r*.18);done()}
function dongHoTreo(x,y,r,gio,o={}){softShadow(x,y+r+14,r*.8,r*.1,.25);khoiTo(el2(x,y,r,r),o.c||'#fff6df',r*.08,{sh:'#e3c9b0'});ring(x,y,r,o.v||MUC,r*.1);for(let i=0;i<12;i++){const a=i*TAU/12;line(x+cos(a)*r*.8,y+sin(a)*r*.8,x+cos(a)*r*(i%3?.72:.62),y+sin(a)*r*(i%3?.72:.62),MUC,r*(i%3?.03:.06))}const h=gio*TAU/12-PI/2,m=gio*TAU-PI/2;line(x,y,x+cos(h)*r*.42,y+sin(h)*r*.42,MUC,r*.08);line(x,y,x+cos(m)*r*.66,y+sin(m)*r*.66,HONG,r*.05);dot(x,y,r*.07,MUC)}
function duongXi(x,y,s,rot,c='#1f8f6a'){at(x,y,rot+.03*sin(T*1.1+x),s);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(20,-220,150,-380);pen(dark(c,.25),12);for(let i=1;i<14;i++){const u=i/14,p=quad([0,0],[20,-220],[150,-380],u),l=150*sin(u*PI*.86+.32);for(const d of[-1,1]){at(p[0],p[1],atan2(-1,.4+u)+PI/2+d*1.15);ve(`M0 0Q${-l*.16} ${-l*.5} 0 ${-l}Q${l*.16} ${-l*.5} 0 0Z`,i%2?c:lite(c,.12));done()}}done()}
function boTitan(x,y,s=1,o={}){const {rot=0,t=T,look=[.3,0],mood=0,walk=0}=o,C='#8a2a2f',D='#3f1020';at(x,y,rot,s);const ch=(X,Y,d,a)=>{const w=walk*14*sin(t*7+X);limb(X,Y,X+a+w,Y+d*150,96,92,d*(a>0?-1:1),D,24);dot(X,Y,20,'#c9733a')};for(const d of[-1,1]){ch(130,d*50,d,120);ch(30,d*70,d,10);ch(-60,d*76,d,-110)}
  for(const d of[-1,1])curve(250,d*36,380,d*(120+10*sin(t*2)),520,d*(90+20*sin(t*2+d)),D,11);khoiTo('M110-86C-60-130-300-110-330 0C-300 110-60 130 110 86Z',C,22);line(-326,0,110,0,D,7);for(let i=1;i<4;i++)for(const d of[-1,1])curve(100,d*i*20,-120,d*i*30,-290,d*i*13,alpha(D,.55),5);oval(-90,-66,120,14,'#ffffff44',-.03);khoiTo('M100-84Q150-104 190-70L196 70Q150 104 100 84Z',dark(C,.12),14);khoiTo(el2(228,0,56,54),C,10);for(const d of[-1,1])path(d>0?'M264 14Q330 40 340 4Q306 12 272 2Z':'M264-14Q330-40 340-4Q306-12 272-2Z',D);eye(236,-26,17,{look});eye(236,26,17,{look});done()}
function chuonCo(x,y,s=1,o={}){const {t=T,dir=1,look=[.5,.1],rot=0}=o,f=sin(t*17);at(x,y,rot,s*dir,s);const canh=(X,a,k,far)=>{at(X,-20,a+f*.13*k,1);const d='M0 0C60-120 380-150 640-60C660-30 630-6 560 6C360 40 120 40 0 0Z';g.save();fade(far?.6:.86);path(d,far?'#7fd8e8':'#c9f6ff');g.restore();path(d,far?'#3f9fc0':'#5fb8d8',7);g.save();g.clip(P(d));for(let i=1;i<9;i++)curve(i*70,-160,i*76+14,-60,i*70+30,50,'#5fb8d899',4);for(let i=0;i<3;i++)curve(0,-6,300,-90+i*40,640,-60+i*26,'#5fb8d8aa',4);g.restore();oval(560,-70,30,10,'#a8324a',.2);done()};
  canh(60,-2.5+.0,-1,1);canh(-10,-2.86,-1,1);canh(70,-.5,1,1);for(let i=0;i<9;i++)khoiTo(rr2(-90-i*66,-26+i*2.2,72,48-i*3,16),i%2?'#ff9a2e':'#a8324a',6);for(let i=0;i<3;i++)limb(30+i*24,16,60+i*34,86+4*sin(t*4+i),50,50,-1,MUC,10);khoiTo(el2(40,-6,104,62),'#c9402f',14);khoiTo(el2(158,-10,60,56),'#a8324a',10);for(const d of[0,1])khoiTo(el2(172+d*26,-30+d*8,38,42),'#3fd0b8',8);eyes(182,-26,17,{gap:2.2,look});mouth(196,20,34,{smile:.8});canh(40,-2.72,-1,0);canh(56,-.28,1,0);done()}

KZ.enter({'khong-phoi':{type:'iris',x:960,y:560,len:.7},'oxy-troi':{type:'zoom',x:860,y:560,len:.75},'binh-phuong':{type:'push',dir:'up',len:.55},'tam-tieng':{type:'wipe',dir:'right',len:.55},'chuon-chuon':{type:'push',dir:'left',len:.6}});
KZ.film({
'khong-phoi'(s){const a=s.hit('Kiến không có phổi'),lo=s.on('lỗ nhỏ',.9,.3,x=>clamp(x)),ong2=s.on('nối vào',2.2,.1,x=>clamp(x)),z=s.on('Dọc thân nó',1,.2,inOut);bg('#0f8f8a','#5fd0a0','#e6f78f');for(let i=0;i<14;i++){const X=rand(i)*1920,Y=rand(i*3)*760;glow(X,Y,120+100*rand(i+2),'#fffbd0',.3)}for(let i=0;i<10;i++){at(-60+i*220,-30,.1*sin(s.t+i)+(i-5)*.05);path('M0 0C-90 120-70 300 0 400C70 300 90 120 0 0Z',i%2?'#1fa07a':'#17867a');line(0,10,0,370,'#ffffff33',6);done()}lightShafts({a:.16});
  camera(lerp(960,900,z),lerp(560,610,z),lerp(1,1.12,z));khoiTo('M-300 960Q400 900 1000 930Q1600 960 2300 880L2300 1300H-300Z','#7a4a3a',26);for(let i=0;i<9;i++)curve(-200+i*270,990+20*sin(i),-100+i*270,970,20+i*270,996,'#5a3028',10);for(const[X,Y,r]of[[150,930,-.5],[1720,915,.5],[1840,900,.9]]){at(X,Y,r);path('M0 0C-70-80-60-200 0-280C60-200 70-80 0 0Z','#3fc06a');line(0,-10,0,-250,'#ffffff55',6);done()}
  const KX=930,KY=948,S=2.25,trongs=s.on('Dọc thân nó',.6);kien(KX,KY,S,{look:a>0&&a<1.4?[-.2,-.7]:[.4,-.2],mood:a>0&&a<1.4?.5:0,smile:.8,open:a>0&&a<.9?.4:0,bob:.25});
  // phổi gạch chéo
  const pk=bump(a,-.1,.25,s.at('Dọc thân nó')-s.at('Kiến không có phổi')-.3,s.at('Dọc thân nó')-s.at('Kiến không có phổi'));if(pk>0){at(420,300,-.05,pk);dot(0,0,190,'#ffffffee');for(const d of[-1,1]){at(0,0,0,d,1);khoiTo('M14-70C60-130 120-60 124 40C126 100 60 110 26 70C10 50 14-20 14-70Z','#ff86a8',10);done()}line(0,-130,0,-50,'#e0567a',18);line(-120,-120,120,120,HONG,24);line(120,-120,-120,120,HONG,24);done()}
  // lỗ thở + ống khí nhìn xuyên
  if(trongs>0){at(KX,KY,0,S);g.save();fade(trongs);g.save();g.beginPath();g.ellipse(-158,-128,112,80,.16,0,TAU);g.ellipse(10,-126,72,46,-.1,0,TAU);g.clip();g.save();fade(.4);box(-300,-260,420,260,'#5a1030');g.restore();g.restore();
    const L=[[-244,-96],[-206,-82],[-166,-76],[-126,-78],[-88,-88],[-16,-96],[28,-94]];const nhanh=(x,y,a2,l,d,w,k)=>{if(k<=0||d<0)return;const kk=min(1,k*1.6),X=x+cos(a2)*l*kk,Y=y+sin(a2)*l*kk;line(x,y,X,Y,'#0e6f9a',w+3);line(x,y,X,Y,'#8ff3ff',w);if(k>.5)for(const q of[-.55,.5])nhanh(X,Y,a2+q+.1*sin(x+y),l*.68,d-1,w*.66,(k-.4)*1.5)};
    L.forEach(([x,y],i)=>{const op=clamp(lo*7-i);nhanh(x,y,-PI/2+(i<5?(i-2)*.16:0),i<5?42:24,i<5?3:2,7,clamp(ong2*2.2-i*.14));});if(ong2>.35){const k=clamp((ong2-.35)*2);g.beginPath();g.moveTo(-250,-124);g.quadraticCurveTo(-160,-150,-66,-116);g.lineTo(-250+0,-124);curve(-252,-122,-160,-146,lerp(-252,40,k),-118,'#8ff3ff',6);for(const[x,u,v]of[[-34,-100,-60],[8,-6,-50],[48,100,-60]])if(k>.6)curve(x,-104,x+(u-x)*.5,-120,lerp(x,u,(k-.6)*2.5),lerp(-104,v,(k-.6)*2.5),'#8ff3ffcc',4)}
    L.forEach(([x,y],i)=>{const op=outBack(clamp(lo*7-i));if(op<=0)return;oval(x,y,13*op,11*op,'#ffcf3a');oval(x,y,8.5*op,(7+1.5*sin(s.t*4+i))*op,MUC);if(lo>=.9){const u=frac(s.t*.9+i*.3);oval(x+6*sin(i),y+44*(1-u),4.5,4.5,alpha('#ff5a5f',sin(u*PI)))}});g.restore();done()}
  done();if(s.t<s.at('Kiến không có phổi')+.2)0;leafy(-20,1150,1.3,.6,{a:'#0a5a5e',b:'#138a6e'});leafy(1950,1140,1.1,-.6,{a:'#0a5a5e',b:'#138a6e'})},

'oxy-troi'(s){const n=s.hit('Đường ngắn'),v=s.on('trôi vào',.7,.1),di=s.on('Đường ngắn',1.6,.1,inOut);bg('#6a3fc0','#a86ae0','#ffb8d0');
  // lòng ống: vòng xoắn đồng tâm
  camera(lerp(960,1000,s.p),540,lerp(1.0,1.08,s.p));for(let i=11;i>=0;i--){const u=frac(i/12+s.t*.045),r=lerp(120,1300,u*u);oval(760,500,r*1.25,r,i%2?mix('#5a2fb0','#c99af5',u):mix('#6a3fc0','#d9b0ff',u))}for(let i=0;i<7;i++){const u=frac(i/7+s.t*.045),r=lerp(120,1300,u*u);g.beginPath();g.ellipse(760,500,r*1.25,r,0,0,TAU);pen(alpha('#ffffff',.28*u+.1),8+26*u)}glow(760,500,260,'#ffffff',.55);
  // tế bào là căn nhà có cửa, ở bên phải
  const bx=1560,by=560;cell(bx,by,470,{c:'#ff8fa8',nuc:null,seed:3});const mo=smooth((s.t-.6)/.8);khoiTo(rr2(bx-250,by-240,330,560,40),'#8a2a5a',14);khoiTo(rr2(bx-226,by-214,282,534,26),'#ffe08a',8);g.save();g.beginPath();g.roundRect(bx-226,by-214,282,534,26);g.clip();box(bx-226,by+210,282,120,'#c9543a');box(bx-90,by+40,150,24,'#fff3d6',6);box(bx-80,by+64,130,150,NGOC,6);flame(bx-20,by+30,.36,{});khoiTo(rr2(bx-64,by-26,88,40,10),'#cfd8e8',6);for(let i=0;i<2;i++){const u=frac(s.t*.6+i/2);g.save();fade(sin(u*PI)*.7);curve(bx-34+i*30,by-34,bx-50+i*30,by-60-u*20,bx-30+i*30,by-90-u*40,'#fff',7);g.restore()}g.restore();at(bx-250,by-240);g.transform(lerp(1,.24,mo),lerp(0,-.12,mo),0,1,0,0);khoiTo(rr2(0,0,330,560,30),NGOC,14);dot(280,290,18,VANG);done();eyes(bx+190,by-190,44,{gap:2.6,look:[-.8,.1]});mouth(bx+190,by-90,90,{smile:1,open:.3+.3*v});
  // giường bên trái
  at(210,900,-.03);khoiTo(rr2(-190,-190,40,240,14),'#8a4a2c',8);khoiTo(rr2(-180,-90,420,110,20),'#fff3d6',10);khoiTo(rr2(-60,-110,320,120,26),HONG,12);khoiTo(el2(-120,-110,60,32),'#fff',7);box(-170,20,20,50,'#8a4a2c',5);box(214,20,20,50,'#8a4a2c',5);done();
  for(let i=0;i<5;i++){const u=frac(s.t*.1+rand(i)),X=lerp(300,1250,u)+80*sin(s.t*1.1+i*2),Y=200+rand(i*3)*620+70*sin(s.t*.9+i);oxi(X,Y,34,{rot:.5*sin(s.t*.8+i),ngu:0,smile:.6,look:[.8,0]})}
  const X=lerp(lerp(430,640,smooth(s.t/s.at('Đường ngắn'))),bx-90,di)+30*sin(s.t*1.6)*(1-di),Y=lerp(700,by+90,di)+40*sin(s.t*2.1)*(1-di*.6);oxi(X,Y,104*lerp(1,.8,di),{rot:.12*sin(s.t*2),look:[.8,0],shut:n<0?.45+.2*sin(s.t):0,open:n<0?.1+.35*max(0,sin(s.t*1.2)):.3,smile:.8});if(di>.02&&di<1)for(let i=0;i<8;i++){const u=i/8;if(u<di)oval(lerp(560,bx-160,u),lerp(840,by+260,u)+(i%2?20:0),22,11,'#fff3d6aa',-.2)}done();
  for(const[X2,Y2,r]of[[-40,1120,260],[1960,1140,220]])khoiTo(el2(X2,Y2,r*1.3,r),'#3f1f8a',20)},

'binh-phuong'(s){const a=s.hit('Đường dài gấp mười'),b=s.hit('phải chờ'),k=s.on('Đường dài gấp mười',.9,.3,inOut);bg('#12806e');camera(lerp(620,960,k),lerp(400,540,k),lerp(1.75,1,k),lerp(-.03,0,k));for(let j=-2;j<14;j++)for(let i=-2;i<20;i++)if((i+j)%2)box(i*120-60,j*100-60,120,100,'#0f7565');khoiTo(rr2(40,60,1840,960,60),'#ffe9b8',22,{sh:'#c98a3a'});for(const[X,Y]of[[110,130],[1810,130],[110,950],[1810,950]])spark(X,Y,34,HONG);
  // đường ngắn: 1 ô
  const nha=(x,y,s2,ngap,o={})=>{at(x,y,0,s2);softShadow(0,64,90,16,.3);khoiTo(rr2(-70,-60,140,120,26),'#ff8fa8',10);poly([[-92,-52],[0,-124],[92,-52]],HONGD);eyes(0,-18,15,{gap:2.8,look:[-.8,0],mood:ngap?.8:0,shut:ngap?.45:undefined});mouth(0,20,38,{smile:ngap?-.1:.9,open:ngap?.3+.6*max(0,sin(s.t*2)):.2});if(o.rau){g.save();const h=60+170*o.rau;ve(`M-44 26Q-60 ${26+h*.6} 0 ${26+h}Q60 ${26+h*.6} 44 26Q0 50-44 26Z`,'#f4f6ff');for(let i=-2;i<=2;i++)curve(i*14,40,i*16+5*sin(s.t*2+i),40+h*.4,i*6,30+h*.8,'#cdd3ea',4);g.restore()}done()};
  for(let j=0;j<8;j++)for(let i=0;i<15;i++)if((i+j)%2)box(74+i*119,92+j*113,119,113,'#ffdc98',14);for(const[X,Y,S,c]of[[1010,610,1.5,'#8f6bff'],[330,680,1.3,NGOC],[640,640,1.15,HONG]]){const v=1-k;if(v<=0)continue;at(X,Y+500*k,.06*sin(s.t*2+X),S*(1+.0));softShadow(0,2,60,12,.35);khoiTo('M-50 0Q-46-30-20-46L-26-80Q-60-100-46-140Q-30-172 0-172Q34-172 46-140Q60-100 26-80L20-46Q46-30 50 0Z',c,9);eyes(0,-126,11,{gap:2.7,look:[.1,-.6]});mouth(0,-104,22,{smile:.9});done()}
  const o1=(i)=>250+i*150,R1=330;for(let i=0;i<3;i++)0;box(o1(0)-60,R1-60,430,120,'#fff',60);for(let i=0;i<2;i++){dot(o1(i*1.0)+(i?160:0),R1,52,i?NGOC:VANG)}
  const u1=clamp((s.t+.3)/1.3),X1=lerp(o1(0),o1(1)+160,u1)+36*sin(s.t*5)*(1-u1);nha(o1(0)+430,R1,lerp(1.5,1,k),0);oxi(X1,R1-20,lerp(54,36,k),{ngu:0,look:[.7,0],smile:1});
  // đường dài 10 ô uốn khúc
  const P10=[];for(let i=0;i<=10;i++){const r=i<6?0:1;P10.push([r?1690-(i-6)*190-190*0:240+i*230+0,r?860:600])}const pt=q=>{q=clamp(q,0,10);const i=min(9,floor(q)),f=q-i;return[lerp(P10[i][0],P10[i+1][0],f),lerp(P10[i][1],P10[i+1][1],f)]};
  if(k>0){g.save();fade(k*1.4);g.beginPath();P10.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));pen('#fff',124);g.setLineDash([22,20]);g.beginPath();P10.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));pen('#e8c98a',8);g.setLineDash([]);P10.forEach(([x,y],i)=>{const q=outBack(clamp(k*12-i));dot(x,y,46*q,[VANG,HONG,'#8f6bff',NGOC][i%4]);dot(x-8,y-10,30*q,'#ffffff44')});
    // đường đi loạng choạng: tiến hai lùi một
    const tt=max(0,s.t-s.at('Đường dài gấp mười')),q=2.6+2.2*sin(tt*1.35)+1.5*sin(tt*2.9+1)+.35*tt;g.beginPath();for(let i=0;i<46;i++){const t0=max(0,tt-i*.05),qq=2.6+2.2*sin(t0*1.35)+1.5*sin(t0*2.9+1)+.35*t0,p=pt(qq);i?g.lineTo(p[0]+14*sin(t0*13),p[1]-10+26*sin(t0*9)):g.moveTo(p[0],p[1]-10)}pen('#ff5a5f77',12);const p=pt(q);oxi(p[0],p[1]-20+16*sin(s.t*9),50,{ngu:0,rot:.35*sin(s.t*5),look:[sin(s.t*3),-.2],shut:.3,mood:.4,open:.2});for(let i=0;i<3;i++){const u=s.t*3+i*TAU/3;spark(p[0]+70*cos(u),p[1]-90+16*sin(u),14,'#ffcf3a')}
    nha(P10[10][0]-170,860,1.1,1,{rau:clamp((b+.3)/1.6)});g.restore();
    const bb=s.on('phải chờ',.5,.5);if(bb>0){at(1590,330,.02*sin(s.t*20),outBack(bb));dongHoTreo(0,0,130,s.t*3.2,{v:HONGD});for(const d of[-1,1])khoiTo(el2(d*80,-136,44,30,d*.5),VANG,6);done()}}
  // xúc xắc và quân cờ khác
  at(lerp(990,860,k),lerp(290,270,k),.2+.1*sin(s.t),lerp(1.3,1,k));khoi(0,40,70,{c:'#fff',hat:0});for(const[X,Y]of[[-34,-26],[-20,-52]])oval(X,Y,7,9,HONG);for(const[X,Y]of[[18,-30],[32,-52],[44,-24]])oval(X,Y,7,9,HONG);oval(0,-66,13,7,HONG);done();
  tag(1060,470,'xa × 10',{p:s.on('Đường dài gấp mười',.4),size:64,b:NGOCD});tag(1270,330,'chờ × 100',{p:s.on('một trăm',.4),size:70,b:HONG});done()},

'tam-tieng'(s){const a=s.hit('gần tám tiếng'),b=s.hit('Con chuột không có'),q=clamp(s.t/(s.at('Con chuột không có')||4)),gio2=lerp(8.9,16.7,smooth(q)),dem=smooth((q-.45)*3);const wk=s.on('Con chuột không có',.6,.1,inOut);bg('#ffd9a0','#ffb98a');for(let i=0;i<10;i++)box(-60+i*210,-20,105,800,'#ffcf92');box(-200,760,2400,20,'#fff3d6');box(-200,780,2400,500,'#7f9fc9');for(let i=0;i<12;i++)for(let j=0;j<3;j++)if((i+j)%2)poly([[960+(i-6)*180*(1+j*.35),780+j*110],[960+(i-5)*180*(1+j*.35),780+j*110],[960+(i-5)*180*(1.35+j*.35),890+j*110],[960+(i-6)*180*(1.35+j*.35),890+j*110]],'#6f8fbd');
  camera(lerp(960,1090,wk),lerp(540,600,wk),lerp(1,1.22,wk));
  // cửa sổ lớn: ngày sang đêm
  khoiTo(rr2(90,90,760,440,24),'#8a4a2c',14);g.save();g.beginPath();g.roundRect(120,120,700,380,12);g.clip();g.fillStyle=vgrad(120,500,mix('#6fd0ff','#1a1454',dem),mix('#fff3c0','#6a3f9c',dem));g.fillRect(120,120,700,380);const an=lerp(-.2,2.2,q);if(dem<1){g.save();fade(1-dem);sun(470-430*cos(an),470-300*sin(an),44,{halo:1.7});g.restore()}if(dem>0){const m2=lerp(0,1,dem);g.save();fade(m2);for(let i=0;i<20;i++)dot(140+rand(i)*660,140+rand(i*3)*220,2+3*rand(i+4),'#fff');g.restore();moon(690,lerp(560,220,dem),40,{c:'#fff0c9'})}for(let i=0;i<9;i++){box(120+i*82,400-70*rand(i+3),78,200,mix('#7fb8d9','#2a1a5e',dem));if(dem>.4&&i%2)box(144+i*82,430,18,22,'#ffd35c')}g.restore();box(460,120,20,380,'#8a4a2c');
  dongHoTreo(1100,270,140,gio2,{v:NGOCD});khoiTo(rr2(1370,150,430,190,20),MUC,12);box(1396,176,378,138,'#0d2a3a',10);text(1585,250,'SỐ 1',84,{c:'#7dffb0',w:900});
  // ghế chờ và các oxy ngồi đợi
  for(let r=0;r<1;r++){box(70,800,850,26,'#5b2a86',12);for(let i=0;i<4;i++){const X=170+i*210;khoiTo(rr2(X-90,610,180,150,30),[HONG,NGOC][i%2],12);khoiTo(rr2(X-96,740,192,60,22),lite([HONG,NGOC][i%2],.15),10);line(X-60,800,X-70,900,'#5b2a86',14);line(X+60,800,X+70,900,'#5b2a86',14);const nga=dem*(.25+.1*(i%2));oxi(X,690+8*sin(s.t*2+i),48,{rot:nga*(i%2?1:-1),shut:dem>.5?1:undefined,look:[.7,-.4],mood:.3,open:dem>.5?.2+.2*sin(s.t*2+i):0,smile:.3});if(dem>.5&&i%2===0){const u=frac(s.t*.5+i*.3);g.save();fade(sin(u*PI));text(X+60+30*u,600-70*u,'z',54,{w:900,qa:false,c:'#fff'});g.restore()}}}
  // chuột: nhìn đồng hồ, rồi tự đeo bình khí
  const X=1470,Y=1000,sot=clamp((s.t-.3)/3);chuot(X,Y,1.75,{dir:-1,look:b>0?[.0,-.0]:[.6,-.7],mood:b>0?.9:.4,smile:b>0?-.3:.1,open:b>0?.4:0,rh:b>0?undefined:[186,-104+8*sin(s.t*12)],walk:0});if(b<.2){at(X-332,Y-196+14*sin(s.t*12));box(-34,-44,68,88,'#fff',6);text(0,2,'9',58,{c:HONG,w:900,qa:false});done()}
  if(b>-.05){const k=outBack(clamp(b/.45));at(X+70+(1-k)*620,Y-250,.12+(1-k)*.8);khoiTo(rr2(-62,-190,124,250,56),VANG,16);box(-62,-90,124,24,HONGD);box(-22,-226,44,40,'#8fa0c0',8);dot(0,-236,18,'#dfe7f5');done();g.beginPath();g.moveTo(X+70,Y-470);g.bezierCurveTo(X-60,Y-600,X-300,Y-520,X-300,Y-200);pen('#5b2a86',18*k);khoiTo(el2(X-298,Y-150,60,46),'#5b2a86',8);dot(X-310,Y-150,16,'#8ff3ff');for(let i=0;i<4;i++){const u=frac(s.t*1.1+i/4);g.save();fade(sin(u*PI)*k);ring(X-340-40*u,Y-190-220*u,12+14*u,'#fff',5);g.restore()}}
  done();if(s.t>0)0;tag(1100,500,'≈ 8 tiếng',{p:s.on('gần tám tiếng',.4)*(1-wk),size:80,b:HONG});tienCanhLa()},

'bo-canh-cung'(s){const k=s.on('chật nhất',.8,.3,inOut),r=s.on('Có thể vì thế',.8,.2,inOut),b=s.hit('cỡ bàn tay');bg('#0b4a4a','#1f8a6a','#8fd06a');for(let i=0;i<10;i++){const X=-60+i*230;box(X,-40,60+50*rand(i),1200,i%2?'#0f5f5a':'#137060',20)}lightShafts({a:.18,c:'#e9ffb0'});for(let i=0;i<8;i++)duongXi(100+i*260,1000,1.1,(i%2?-.5:.1),'#17806a');clouds(3,{c:'#ffffff',y0:500,y1:700,a:.12});
  const z=lerp(lerp(1.02,1.5,k),1,r);camera(lerp(lerp(960,1080,k),960,r),lerp(lerp(540,640,k),540,r),z);
  g.translate(0,-170);khoiTo('M-300 700Q300 640 960 690Q1500 730 2300 640L2300 1160Q1500 1190 960 1160Q300 1130-300 1200Z','#c99a5a',34);for(let i=0;i<16;i++)curve(-200+i*160,740+50*(i%4),-100+i*160,720+50*(i%4),-20+i*160,750+50*(i%4),'#a8773c',11);for(let i=0;i<7;i++){at(80+i*310,712+10*sin(i));khoiTo(el2(0,0,50,18),'#5fd08a',6);khoiTo(el2(40,14,30,12),'#3fb06a',5);done()}
  // dãy bọ nhỏ tới to
  const di=(1-r);for(const[X,S,i]of[[170,.26,0],[400,.46,1]]){boTitan(X-r*0,890,S,{walk:1,look:[.6,0]});if(k<.5){const q=s.on('càng to',.5,.3);dot(X-20*S,890,S*70*q,'#8ff3ff66')}}const BX=lerp(1060,1150,r),BS=lerp(1.3,1.42,r);boTitan(BX,890,BS,{rot:.02*sin(s.t*2),look:[.2+.6*sin(s.t*1.1),.3],walk:.4+.8*r});
  // ống khí trong thân: nhiều dần
  const q2=s.on('ống khí càng',.7,.2)*(1-r);if(q2>0){at(BX,890,.02*sin(s.t*2),BS);g.save();fade(q2);line(-300,0,220,0,'#8ff3ff',16);for(let i=0;i<9;i++)for(const d of[-1,1])curve(-260+i*52,0,-250+i*52,d*50,-220+i*50,d*(76-abs(i-4)*4),'#8ff3ff',11);g.restore();done()}
  // kính lúp soi khớp chân
  if(k>0&&r<1){const kx=1100,ky=790-0,R=250*k*(1-r);g.save();g.translate(1320,630);clip(()=>g.arc(0,0,R,0,TAU),()=>{dot(0,0,260,'#ffb98a');khoiTo(rr2(-300,-60,600,130,60),'#4a1f18',14);box(-300,-36,600,80,'#d9703a');dot(0,4,118,'#4a1f18');dot(0,4,100,'#ff9d6a');for(let i=0;i<8;i++){const Y=-60+i*18,p=8*sin(s.t*8+i);line(-300,Y*.55+4,-90,Y+p*.4,'#0e6f9a',19);line(-300,Y*.55+4,-90,Y+p*.4,'#8ff3ff',13);line(-90,Y+p*.4,90,Y-p*.4,'#0e6f9a',19);line(-90,Y+p*.4,90,Y-p*.4,'#8ff3ff',13);line(90,Y-p*.4,300,Y*.55+4,'#0e6f9a',19);line(90,Y-p*.4,300,Y*.55+4,'#8ff3ff',13)}for(const d of[-1,1]){at(d*64,-124,d*.2);path('M0-26Q22 6 0 20Q-22 6 0-26Z','#fff');done()}eyes(0,-6,22,{gap:3,mood:.9,look:[0,-.4]});mouth(0,46,50,{smile:-.4,open:.2})});if(R>1){ring(0,0,R,VANG,30);ring(0,0,R+8,'#fff3b0',8);line(R*.7,R*.7,R*1.25,R*1.25,'#5b2a86',40)}g.restore()}
  // bàn tay so cỡ
  if(r>0){at(lerp(-900,130,r)+16*sin(s.t*1.7),900,-.04+.02*sin(s.t*2.2),1.22);khoiTo(rr2(-900,-120,820,270,90),HONG,20);khoiTo(rr2(-150,-150,330,300,110),'#ffbd8a',20);for(let i=0;i<4;i++)khoiTo(rr2(110,-150+i*76,[290,350,320,230][i],68,34),'#ffbd8a',10);khoiTo('M-60-130Q20-260 150-270Q190-250 160-210Q90-190 70-110Z','#ffbd8a',12);for(let i=0;i<4;i++)box(110+[290,350,320,230][i]-54,-140+i*76,40,44,'#ffe3cc',16);done();{const b2=s.hit('con bọ to nhất');if(b2>-.1)ruler(BX-330*BS,610,(330+290)*BS,'hơn 17 cm',{p:clamp((b2+.1)/.5),size:66})}}done();leafy(-10,1140,1.4,.5,{a:'#063a3e',b:'#0f5f5a'});leafy(1940,1150,1.3,-.5,{a:'#063a3e',b:'#0f5f5a'})},

'chuon-chuon'(s){const a=s.hit('Ngày xưa'),r=s.on('sải cánh',.7,.2),o2=s.on('nhiều ô-xy',.8,.3),q=s.on('vẫn còn tranh luận',.6,.6),v=smooth(s.t/1.6);bg('#ff9a5c','#ffcf7a','#d9f0a0','#5fb89a');sun(1480,300,150,{halo:2.1});for(let i=0;i<5;i++){g.save();fade(.35);cloud(200+i*430+s.t*10,420+50*(i%2),1.3,'#fff6df');g.restore()}
  for(let l=0;l<2;l++)for(let i=0;i<8;i++){const X=-40+i*290+l*120-s.t*(8+l*10),H2=(l?620:480)+90*rand(i+l*9),c=l?'#1f6f6a':'#5fa88f';box(X-15-l*8,820-H2,30+l*16,H2+80,c,10);for(let k=0;k<7;k++)if(l)box(X-23,840-H2+k*80,46,7,'#14544f');for(let k=0;k<7;k++){at(X,826-H2,-1.5+k*.5+.04*sin(s.t+i+k));path('M0 0Q-26-110 0-210Q26-110 0 0Z',k%2?c:lite(c,.12));done()}}
  box(-200,850,2400,500,'#2f8f8a');for(let i=0;i<18;i++){const X=frac(rand(i)+s.t*.012)*2200-150;box(X,870+i*12,90+140*rand(i+2),6,'#a8f0d0aa',3)}for(const[X,Y,S]of[[330,960,1],[1500,930,.8]]){oval(X,Y,180*S,30*S,'#1a6a5a');oval(X-6,Y-7,168*S,25*S,'#4fc07a')}
  // khối gỗ trôi có con lưỡng cư
  at(1180+10*sin(s.t*.8),985+6*sin(s.t*1.4),.02*sin(s.t));khoiTo(rr2(-280,-40,560,72,36),'#7a4a3a',12);khoiTo('M-130-36C-110-120 60-120 90-60Q190-60 230-30L90-26H-130Z','#ff7f5c',12);for(let i=0;i<4;i++)dot(-70+i*46,-74+8*(i%2),9,'#c9402f');eyes(76,-86,17,{gap:2.4,look:[-.3,-1]});mouth(96,-46,50,{smile:.6,open:.4*r});done();
  const Z=lerp(.55,1.12,v)*(1-.12*q),X=lerp(-300,930,v)+30*sin(s.t*1.3),Y=lerp(300,610,v)+26*sin(s.t*2);camera(960,540,1+.03*sin(s.t*.8));chuonCo(X,Y,Z,{rot:-.05+.04*sin(s.t*1.7)});done();
  if(r>0&&q<1){const w=1360*Z/1.12;line(X+48*Z-w/2*r,Y+150,X+48*Z+w/2*r,Y+150,'#fff',12);for(const d of[-1,1])line(X+48*Z+d*w/2*r,Y+116,X+48*Z+d*w/2*r,Y+184,'#fff',12);tag(X+48*Z,Y+225,'tới 70 cm',{p:r*(1-q),size:76,b:'#a8324a'})}
  // bọt oxy: hiện khi nói tới không khí, biến thành dấu hỏi
  if(o2>0)for(let i=0;i<13;i++){const u=frac(rand(i)+s.t*.06),X2=60+i*150+30*sin(s.t+i),Y2=lerp(900,40,u);g.save();fade(o2*sin(u*PI)*.95);dot(X2,Y2,46,'#ffffff55');ring(X2,Y2,46,'#fff',5);if(q>.5&&i%3===0)text(X2,Y2+3,'?',62,{c:HONGD,w:900,qa:false});else{dot(X2-12,Y2,17,'#ff5a5f');dot(X2+12,Y2,17,'#ff7a7f')}g.restore()}
  dauHoi(1600,330,1.15,q,.12,HONGD);duongXi(40,1130,1.7,.1,'#0f4f4a');duongXi(1900,1140,1.7,-1.1,'#0f4f4a');duongXi(-60,1100,1.4,.7,'#14605a')}
});
function tienCanhLa(){chauCay(1850,1110,1.5,NGOC,{});}

// ==== src/70-sua-kien.js
// SỬA CON KIẾN CHO SỐNG ĐƯỢC Ở CỠ VOI: tiệm sửa xe, bàn viết Galileo, phòng X-quang, căn hộ, sân tiệm, lớp học, công trường.
function tiemXe(o={}){const {y=860,trua=0}=o;stamp('tiem-xe'+trua,-240,-140,2400,1360,()=>{g.translate(240,140);g.fillStyle=vgrad(-140,y,trua?'#7fd8f0':'#3a2f8a',trua?'#fff0b8':'#7a4fc0');g.fillRect(-240,-140,2400,1400);
    if(!trua){for(let i=0;i<13;i++)for(let j=0;j<6;j++)box(-240+i*190+(j%2)*95,-140+j*170,180,160,(i+j)%3?'#6a45b8':'#5f3dab',8);
      khoiTo(rr2(100,120,620,420,18),'#2a1a5e',14);for(let i=0;i<8;i++)for(let j=0;j<5;j++)dot(140+i*78,160+j*84,5,'#5b3fa0');
      // đồ nghề treo
      const cl=(x,yy,s,c,r)=>{at(x,yy,r,s);khoiTo('M-16-90V80Q-44 100-36 140L-14 122H14L36 140Q44 100 16 80V-90Q46-104 40-150L14-128H-14L-40-150Q-46-104-16-90Z',c,8);done()};cl(190,330,1,'#cfd8e8',0);cl(290,330,.85,VANG,.1);cl(376,330,.72,HONG,0);for(let i=0;i<3;i++){box(470+i*76,190,18,150,'#cfd8e8',6);khoiTo(rr2(458+i*76,330,42,110,16),[HONG,NGOC,VANG][i],8)}
      for(let i=0;i<3;i++){const X=930+i*190;dot(X,230,92,'#1d1145');dot(X,230,58,'#5f3dab');dot(X,230,40,'#cfd8e8');for(let k=0;k<14;k++){const a=k*TAU/14;line(X+cos(a)*78,230+sin(a)*78,X+cos(a)*92,230+sin(a)*92,'#5f3dab',9)}}
      khoiTo(rr2(1500,80,340,170,16),VANG,12);text(1670,142,'SỬA XE',64,{c:MUC,w:900});text(1670,206,'SỬA KIẾN',50,{c:HONGD,w:900});
      for(const[X,Y,L]of[[860,430,440],[1420,480,460]]){box(X,Y,L,20,'#2a1a5e',6);for(let i=0;i<L/80-1;i++){const h=60+50*rand(i+X);khoiTo(rr2(X+24+i*82,Y-h,58,h,8),[HONG,NGOC,'#ff9a2e','#8f6bff','#fff3d6'][floor(rand(i*3+X)*5)],8);box(X+24+i*82,Y-h*.6,58,14,'#ffffff88')}}}
    else{sunT(1560,150);for(let i=0;i<9;i++){const h=170+170*rand(i+3);box(-240+i*280,y-h,250,h+60,['#ffb35c','#ff9db0','#9fe0d8'][i%3],6);for(let q=0;q<4;q++)box(-210+i*280+q*54,y-h+30,34,46,'#fff6df',4)}
      box(-100,160,860,760,'#7a4fc0',10);box(-100,140,860,40,'#5f3dab',8);box(20,300,620,620,'#2a1a5e');for(let i=0;i<9;i++)poly([[-140+i*104,250],[-36+i*104,250],[-36+i*104,340],[-88+i*104,374],[-140+i*104,340]],i%2?'#fff3d6':HONG);khoiTo(rr2(120,170,420,70,12),VANG,8);text(330,206,'SỬA KIẾN',52,{c:HONGD,w:900})}
    box(-240,y,2400,600,trua?'#e8a86a':'#4a3f9a');box(-240,y,2400,16,trua?'#ffe0a8':'#8f7be0');for(let i=-9;i<=9;i++)poly([[960+i*150,y+16],[960+i*150+75,y+16],[960+i*430+215,1260],[960+i*430,1260]],trua?'#dd9a5a88':'#54489f88');if(!trua)for(let i=0;i<5;i++)oval(200+i*420,y+110+60*(i%2),100,16,'#352b7a');});}
function sunT(x,y){dot(x,y,150,'#fff3c088');dot(x,y,100,'#fff0a0');dot(x,y,78,'#ffcf3a')}
function banNang(x,y,w,k=1){softShadow(x,y+170,w*.6,34,.4);const h=150*k;for(const d of[-1,1]){line(x+d*w*.3,y+160,x-d*w*.3,y+160-h,'#cfd8e8',26);line(x+d*w*.3,y+160,x-d*w*.3,y+160-h,'#8fa0c0',10)}box(x-w*.42,y+146,w*.84,30,'#2a1a5e',10);khoiTo(rr2(x-w/2,y+160-h-34,w,44,16),VANG,12);for(let i=0;i<w/90;i++)poly([[x-w/2+10+i*90,y+160-h+8],[x-w/2+50+i*90,y+160-h+8],[x-w/2+76+i*90,y+160-h-32],[x-w/2+36+i*90,y+160-h-32]],MUC);return y+160-h-34}
function coLe(x,y,s,r,c='#dfe7f5'){at(x,y,r,s);khoiTo('M-16-130V110Q-44 130-36 172L-14 152H14L36 172Q44 130 16 110V-130Q46-144 40-190L14-168H-14L-40-190Q-46-144-16-130Z',c,9);done()}
// kiến cỡ voi đang được sửa: cot 0..1 = chân cột, tai 0..1, dang phồng
function kienSua(x,y,s,o={}){const {cot=0,tai=0,phoi=0,look=[.3,-.2],mood=0,smile=.7,open=0,flat=0,t=T,nong=0,quat=0,up=0,rau=1,long=0}=o,C=mix('#ea4438','#ff7a2e',nong*.5),D=dark(C,.34);at(x,y-up,0,s);
  if(cot<=0){kien(0,0,1,{nom:1,flat,look,mood,smile,open,bob:.3});done();return}softShadow(0,4,260,26,.35);const H2=150*cot,w=lerp(24,74,cot),ch=(X,far,i)=>{const kq=clamp(cot*4-i);if(kq<=0)return;const yy=-(1-outBack(kq))*-0;khoiTo(rr2(X-w/2,-H2-60,w,H2+60+(1-kq)*0,14),far?D:C,12);khoiTo(rr2(X-w/2-8,-30,w+16,32,12),far?dark(D,.2):D,7);for(let q=0;q<2;q++)curve(X-w*.36,-H2*.5+q*20,X,-H2*.5+8+q*20,X+w*.36,-H2*.5+q*20,alpha(dark(C,.4),.5),4)};
  ch(-110,1,1);ch(80,1,3);const by=-H2+20;at(0,by);
  const taiV=(X,Y,d,near)=>{if(tai<=0)return;at(X,Y,d*.12+.14*sin(t*(quat?11:3))*(near?1:-1),(near?1:-.8)*(lerp(.3,1.12,tai)),lerp(.4,1.05,tai));const e='M8-20C-40-92-150-104-186-22C-214 56-176 160-96 188C-44 204 6 150 14 80Z';khoiTo(e,near?C:D,12);path('M-6 0C-48-58-132-66-156-6C-176 54-146 132-92 152C-52 164-12 120-6 66Z',near?'#ff9db8':'#e0708f');for(const[a,b,c2,d2]of[[-80,0,-140,20],[-80,50,-140,86],[-60,90,-100,134]])curve(-10,30,a,b,c2,d2,mix('#ff8db1','#e01f3f',nong),7);done()};taiV(150,-206,1,0);
  khoiTo(el2(-140,-120,150,118,.08),C,22);oval(-200,-180,44,18,'#ffffff66',-.4);khoiTo(el2(40,-120,120,92,-.05),C,18);khoiTo(el2(-30,-120,70,96),C,4,{rim:0});van(-268,-150,-1.2);mieng(-150,-90,.2);
  if(phoi>0){for(const d of[-1,1]){at(36+d*8,-150,0,d*phoi,phoi);khoiTo('M6-50C40-86 76-40 78 26C80 62 40 70 18 44C6 30 6-10 6-50Z','#ff9db8',7);done()}line(36,-226,36,-180,'#e0567a',10*phoi)}
  if(long>0)for(let i=0;i<9;i++){const k=clamp(long*9-i);if(k>0)curve(-250+i*46,-190-46*sin((i+.7)/9*PI),-256+i*46,-216-46*sin((i+.7)/9*PI),-246+i*46+6*sin(t*3+i),-190-46*sin((i+.7)/9*PI)-46*k,MUC,5)}
  at(150,-150,.03*sin(t*2));khoiTo('M-72 0C-76-72-20-100 26-96C84-90 112-50 98 0C86 44 30 64-14 52C-50 44-70 30-72 0Z',C,16);oval(-26,-60,26,12,'#ffffff66',-.5);if(rau)for(const k of[0,1]){g.beginPath();g.moveTo(10+k*26,-86);g.quadraticCurveTo(30+k*40,-170,90+k*34,-150+8*sin(t*3+k));pen(k?D:dark(D,.2),11);dot(90+k*34,-150+8*sin(t*3+k),11,k?C:D)}for(const k of[0,1]){at(84,18,(k?1:-1)*.2);path(k?'M-14 0C24-4 52 14 46 46C34 30 14 26-14 18Z':'M-14 0C24-34 60-22 62 8C44-6 18 0-14 12Z',k?D:dark(D,.2));done()}eyes(34,-22,25,{gap:2.2,look,mood,bc:MUC});mouth(40,24,40,{smile,open});done();taiV(118,-190,1,1);done();ch(-190,0,0);ch(20,0,2);done()}
function khungXuong(k,c='#dff6ff'){          // khung xương voi trên toạ độ của voi(): nét to
  const L=(a,b,c2,d,w)=>{line(a,b,c2,d,'#5fa8d8',w+8);line(a,b,c2,d,c,w);for(const[X,Y]of[[a,b],[c2,d]]){dot(X-w*.35,Y,w*.62,c);dot(X+w*.35,Y,w*.62,c)}};g.save();fade(k);for(const[X,q]of[[-160,0],[-84,1],[44,0],[104,1]]){L(X,-230,X+(X<0?14:-10),-120,30);L(X+(X<0?14:-10),-104,X,-20,26);oval(X+6,-6,34,12,c)}
  for(let i=0;i<13;i++){const X=-190+i*28,Y=-330-46*sin(i/12*PI);khoiTo(rr2(X-10,Y-18,21,36,6),c,5);if(i>2&&i<11){g.beginPath();g.moveTo(X,Y+16);g.quadraticCurveTo(X-26,Y+100,X+6,Y+170-abs(i-6)*8);pen(c,11)}}oval(-190,-262,52,44,c);oval(-190,-262,20,16,'#123a7a');khoiTo('M170-330C166-420 236-446 290-420C336-396 336-350 320-316C300-280 260-262 226-268C190-276 172-300 170-330Z',c,10);oval(262,-352,28,34,'#123a7a');oval(312,-316,12,22,'#123a7a');curve(296,-280,330,-230,384,-236,'#fff6df',20);done()}
const ban=()=>{};

KZ.enter({'sua-kien':{type:'wipe',dir:'left',len:.55},'sua-chan':{type:'cut'},'bo-xuong':{type:'wipe',dir:'down',len:.55},'sua-phoi':{type:'zoom',x:1250,y:560,len:.7},'sua-tai':{type:'push',dir:'left',len:.55},'thanh-voi':{type:'flash',c:'#fff3d6',len:.5},'dap-an':{type:'wipe',dir:'right',len:.55},'cung-gach':{type:'zoom',x:1560,y:520,len:.7}});
KZ.film({
'sua-kien'(s){const a=s.on('Lần này',.7,.2,inOut),b=s.hit('cờ lê'),k=s.on('Đom cầm',.6,.1);tiemXe({});denTreo(620,40,1,VANG);denTreo(1380,20,.9,HONG);const z=lerp(1.14,1,smooth(s.t/2));camera(lerp(1120,960,smooth(s.t/2)),lerp(600,540,smooth(s.t/2)),lerp(z,1.12,k));
  const ty=banNang(1130,840,1060,lerp(.35,1,smooth((s.t-.2)/1.4)));kien(1110,ty+4,1.62,{nom:1,flat:.92+.05*sin(s.t*3),mood:.9,smile:-.3,look:[-.6,-.4],bob:0});for(let i=0;i<4;i++){const u=frac(s.t*.7+i/4);g.save();fade(sin(u*PI)*.8);dot(640-90*u,ty-60-70*u,14+20*u,'#ffe9c4');g.restore()}
  // máy đổi cỡ bị đẩy sang một bên, phủ bạt
  const mx=lerp(520,-330,a);at(mx,980,-.05*bump(a,0,.3,.7,1));may(130,0,.62,{hy:-520,look:[.6,.3],mood:.8,smile:-.3,open:.2,tag:0});done();if(a>0&&a<1)bui(mx+200,990,a,{r:160,c:'#c9b8ff'});
  const D=[lerp(lerp(340,270,a*(1-k)),470,k),lerp(600,560,k)],r0=b>-.3?-.5+.9*outBack(clamp((b+.3)/.4)):-.5,pX=D[0]+112,pY=D[1]-70;if(k>0){glow(pX,pY-60,300,'#fff2a0',.5*k);coLe(pX+10,pY-70,1.25*k,r0*.5+.04*sin(s.t*4))}dom(D[0],D[1],1.75,{look:k>0?[.4,-.4]:[.5,.4],smile:1,open:k>0?.6:0,mood:-.4*k,glow:.9,rh:k>.2?tayDom(...D,1.75,pX,pY+10):a>0&&a<1?[-96,-20]:undefined,lh:a>0&&a<1?[-100,0]:undefined,hat(){path('M-84-70Q-90-150 0-152Q90-150 84-70Q0-104-84-70Z',HONG);path('M40-104Q110-110 128-82Q90-84 60-80Z',HONGD);dot(0,-132,14,VANG)}});if(b>0){for(let i=0;i<8;i++)spark(pX+180*cos(i*TAU/8)*outCubic(b/.4),pY-90+180*sin(i*TAU/8)*outCubic(b/.4),26*(1-clamp(b/.7)),'#fff')}
  // hộp đồ nghề ở mép
  done();at(1700,1090,0,1.25);khoiTo(rr2(-230,-150,460,190,20),HONG,16);const mo=s.on('cờ lê',.3,.3);at(-230,-150,-mo*.9);khoiTo(rr2(0,-50,460,56,16),HONGD,10);done();if(mo>0)for(let i=0;i<4;i++)coLe(-130+i*86,-150-60*mo,.5,.1*(i-1.5),[VANG,'#dfe7f5',NGOC,'#ff9a2e'][i]);box(-230,-150,460,24,'#ff86ac',10);box(-40,-120,80,40,VANG,8);done()},

'sua-chan'(s){const g0=s.on('Ga-li-lê',.7,.35,inOut),n=s.hit('Chân phải dày'),c=s.hit('dựng thẳng'),cot=clamp((c+1.0)/1.3),nv=s.hit('khúc xương');
  if(g0<1){tiemXe({});denTreo(1500,40,.9,VANG);const dap=[0,.32,.64,.96].reduce((m,o)=>{const q=c+1.0-o;return q>0&&q<.3?max(m,1-q/.3):m},0),sh=shake(16*dap);camera(960+sh[0],lerp(560,600,s.p)+sh[1],lerp(1.08,1.16,s.p*2));const Y=965;
    if(cot<=0){const ty=banNang(960,840,1060,.5);kien(930,ty+4,1.55,{nom:1,flat:.75,mood:.6,smile:.1,look:[-.3,-.7]});at(300,960);for(let i=0;i<4;i++)khoiTo(rr2(-150+i*92,-420+(i%2)*30,78,420-(i%2)*30,14),i%2?'#ea4438':'#d93a34',12);done()}
    else{kienSua(960,Y,1.75,{cot:max(.02,cot),look:[.2,.6],mood:cot<1?.5:0,open:.3,smile:.9});for(let i=0;i<6;i++){const q=(c+1.0-i*.08)/.9,d=i%2?1:-1;if(q>0&&q<1){at(960+d*(200+900*q),760-520*sin(q*PI*.8)+300*q,q*9*d);limb(0,0,120,70,80,80,1,'#8c1d3f',26);done()}}for(let i=0;i<4;i++){const q=c+1.0-i*.32;if(q>0)bui(960+[-330,-190,35,140][i],965,q,{r:130,c:'#c9b8ff',seed:i+2})}}
    if(cot>0){const q=c+1;for(let i=0;i<14;i++){const u=clamp(q/.55),a=i*TAU/14;if(u<1)dot(960+cos(a)*(150+520*outCubic(u)),760+sin(a)*(90+260*outCubic(u)),150*(1-u),i%2?'#e9dcff':'#c9b8ff')}}
    // búa khổng lồ nện nhịp
    if(cot>0&&cot<1){const q=frac((c+1)/.32);at(1560,420,lerp(-.9,.25,q<.5?1-q*2:(q-.5)*2));khoiTo(rr2(-22,-20,44,420,14),'#c98a3a',10);khoiTo(rr2(-170,-140,340,150,26),'#8fa0c0',14);done()}done();if(c>.1&&g0<.2)tag(400,820,'dày hơn tỉ lệ',{p:clamp((c-.1)/.4),size:56,b:HONG})}
  if(g0>0){g.save();g.beginPath();g.rect(0,0,W,H*g0);g.clip();bg('#5a2a1c','#8a4326','#c9743a');glow(1660,330,620,'#ffcf6a',.75);for(let i=0;i<10;i++)box(-20+i*210,-20,14,560,'#4a2016');khoiTo(rr2(80,60,470,420,16),'#3a1a5e',14);dot(330,250,90,'#fff0c9');dot(300,220,16,'#e8d3a0');dot(360,280,22,'#e8d3a0');for(let i=0;i<14;i++)dot(110+rand(i)*410,90+rand(i*3)*360,4,'#fff');box(306,60,20,420,'#7a3f26');box(80,262,470,18,'#7a3f26');
    box(-100,640,2200,600,'#a8582c');box(-100,640,2200,18,'#e8a05a');camera(960,540,lerp(1.12,1,smooth((s.t-s.at('Ga-li-lê'))/2)));
    // tờ giấy với hai khúc xương
    const xg=(X,Y,L2,w,k,r)=>{at(X,Y,r);const l=L2*k;if(l>4){const d=`M${-l/2} ${-w*.42}Q0 ${-w*.24} ${l/2} ${-w*.42}Q${l/2+w*.2} ${-w*1.05} ${l/2+w*.72} ${-w*.62}Q${l/2+w*.95} ${-w*.1} ${l/2+w*.5} 0Q${l/2+w*.95} ${w*.2} ${l/2+w*.72} ${w*.66}Q${l/2+w*.2} ${w*1.05} ${l/2} ${w*.42}Q0 ${w*.24} ${-l/2} ${w*.42}Q${-l/2-w*.2} ${w*1.05} ${-l/2-w*.72} ${w*.62}Q${-l/2-w*.95} ${w*.1} ${-l/2-w*.5} 0Q${-l/2-w*.95} ${-w*.2} ${-l/2-w*.72} ${-w*.66}Q${-l/2-w*.2} ${-w*1.05} ${-l/2} ${-w*.42}Z`;khoiTo(d,'#fff6e0',w*.12,{sh:'#d9b98a'});path2(d,'#6b3322',7);for(let i=0;i<7;i++)curve(-l*.35+i*l*.11,w*.05,-l*.33+i*l*.11,w*.2,-l*.3+i*l*.11,w*.28,'#b98a5a',4)}done()};
    giay(860,700,1180,640,-.02,()=>{for(let i=0;i<5;i++)curve(-540,-250+i*10,-300,-262+i*10,-120-i*40,-248+i*10,'#c9a878',4);const k1=smooth((s.t-s.at('Ga-li-lê')+.1)/.8),k2=smooth((nv+.4)/1.1);xg(-300,-120,230,44,k1,-.03);xg(-70,120,520,230,k2,.01);const kk=clamp((s.t-s.at('khúc xương')-1)/1.2);if(kk>0){const X=lerp(-560,-90,kk);kien(X,kk<1?40-70*smooth((kk-.2)*2):20-90*abs(sin((s.t-s.at('khúc xương')-2.2)*5))*(s.t-s.at('khúc xương')>2.2?1:0),.42,{walk:kk<1?s.t*2:0,shadow:0,look:[.6,.4],smile:1,open:.4})}},'#ffe9c0');
    const k2=smooth((nv+.4)/1.1),q=nv>-.4&&nv<.8,hx=q?lerp(520,1080,k2):lerp(520,700,smooth((s.t-s.at('Ga-li-lê')+.1)/.8)),hy=q?800+90*sin(s.t*16):570+20*sin(s.t*18);at(hx,hy,.6);path('M0 0Q-60-190 30-380Q110-210 0 0Z','#fff');curve(0,0,10,-180,30,-370,'#cfd8e8',6);path('M0 0L-8-30H10Z',MUC);done();
    // Galileo
    at(1700,1090,.02*sin(s.t*2),1.9);path('M-190 0C-190-170-80-210 0-210C80-210 190-170 190 0Z','#3a1a5e');path('M-190 0C-190-170-80-210 0-210C-90-150-90-60-100 0Z','#2a1248');khoiTo(rr2(-70,-222,140,44,20),'#fff',6);khoiTo(el2(0,-300,84,92),'#ffc79a',10);path('M-86-290Q-70-120 0-108Q70-120 86-290Q50-230 0-236Q-50-230-86-290Z','#e9e2ef');path('M-88-300Q-96-400 0-402Q96-400 88-300Q70-360 0-362Q-70-360-88-300Z','#c9bfd6');eyes(-10,-306,14,{gap:3.2,look:[-.8,.4]});mouth(-8,-226,34,{smile:.9,open:.2,c:'#8a3a4a'});limb(-150,-100,-250,-96,80,80,1,'#3a1a5e',44);done();
    // nến
    at(150,720,0,1.2);khoiTo(rr2(-26,-170,52,170,10),'#fff3d6',8);khoiTo(el2(0,0,80,20),VANG,6);flame(0,-170,.55,{});done();done();tag(1580,150,'Galileo, 1638',{p:s.on('năm một nghìn',.4),size:66,b:HONGD});g.restore();line(0,H*g0,W,H*g0,'#fff',g0<1?14:.001)}},

'bo-xuong'(s){const v=s.hit('Xương voi'),k=s.on('Xương voi',.8,.35,inOut),c=s.on('hơn mười phần trăm',.4),gg=s.hit('giàn giáo'),gk=clamp((s.hit('To là phải')+.2)/1.2);bg('#0c2a5a','#154a8a','#2f8ab8');for(let i=0;i<9;i++)box(-40+i*230,-20,14,800,'#1d5a9a');box(-200,900,2400,400,'#0a1f45');box(-200,900,2400,14,'#4fb8e0');for(let i=0;i<6;i++){at(160+i*330,30);box(-6,-60,12,70,'#0a1f45');path('M-60 40L-30 0H30L60 40Z','#0a1f45');dot(0,42,16,'#dff6ff');done();g.save();fade(.10);poly([[140+i*330,70],[180+i*330,70],[330+i*330,900],[-10+i*330,900]],'#bfeaff');g.restore()}
  camera(lerp(520,1130,k),lerp(620,540,k),lerp(1.5,1,k));
  // màn chuột
  khoiTo(rr2(130,360,620,440,34),'#0a1f45',14);box(156,386,568,388,'#1f6fb0',18);for(let i=0;i<9;i++)line(156,430+i*40,724,430+i*40,'#2f86c8',3);const cx=430,cy=730;g.save();g.globalAlpha=.55;chuot(cx,cy,1.05,{c:'#7fc0ea',look:[.4,-.2],shadow:0});g.restore();at(cx,cy,0,1.05);const w='#eafaff';curve(-120,-90,0,-190,110,-140,w,7);for(let i=0;i<9;i++)curve(-80+i*20,-126-20*sin(i/8*PI),-90+i*20,-80,-74+i*20,-48,w,4);for(const X of[-70,66]){line(X,-90,X+10,-46,w,6);line(X+10,-46,X,-10,w,5)}g.beginPath();g.ellipse(146,-128,44,34,.2,0,TAU);pen(w,6);curve(-120,-90,-190,-30,-280,-68,w,5);done();eyes(cx+150,cy-140,16,{gap:2.7,look:[.6,-.3]});box(200,800,480,110,'#123a7a',10);
  // màn voi
  khoiTo(rr2(860,70,980,750,40),'#0a1f45',18);box(890,100,920,690,'#1f6fb0',22);for(let i=0;i<16;i++)line(890,140+i*42,1810,140+i*42,'#2f86c8',3);const ex=1290,ey=770,S=1.38;g.save();g.globalAlpha=.5;voi(ex,ey,S,{c:'#7fc0ea',nom:0,shadow:0,look:[.3,.2],tai:0});g.restore();at(ex,ey,0,S);khungXuong(clamp((v+.7)/.5));done();box(1000,820,700,90,'#123a7a',10);
  // giàn giáo và thợ tí hon trong khung xương
  if(gk>0){for(let i=0;i<5;i++){const X=950+i*200,h=640*clamp(gk*2-i*.2);line(X,780,X,780-h,'#ffb52e',12)}for(let j=0;j<3;j++){const l=clamp(gk*2.4-j*.4);if(l>0)line(950,600-j*180,950+800*l,600-j*180,'#ffb52e',12)}if(gk>.5)for(const[i,X,Y]of[[0,1040,600],[1,1430,420],[4,1240,600],[3,1640,420]]){folk(i,X+30*sin(s.t*1.4+i),Y,.5,{pose:'walk',dir:cos(s.t*1.4+i)>0?1:-1,rh:[56,-150+20*sin(s.t*10+i)],hat(){path('M-60-206Q-50-262 6-262Q64-260 66-206Z',VANG)},hold(){line(0,10,14,-40,'#a86a24',9);box(-10,-60,50,26,'#cfd8e8',4)}})}line(1760,780,1760,40,'#ff7f5c',18);line(1790,60,1200,60,'#ff7f5c',16);const hk=200+60*sin(s.t*1.5);line(1320,60,1320,hk,'#fff',5);khoiTo(rr2(1270,hk,100,34,14),'#eafaff',6)}
  tag(660,425,'≈ 4%',{p:s.on('bốn phần trăm',.4,.5),size:80,b:HONG});tag(1010,170,'> 10%',{p:c,size:88,b:HONG});done()},

'sua-phoi'(s){const a=s.hit('Ống khí thì bỏ'),f=s.on('gấp nó lại',1.3,.9,inOut),t2=s.on('Phổi của bạn',.7,.1,inOut),m=s.on('trải ra',1,.2,inOut);
  if(t2<1){tiemXe({});denTreo(420,30,.9,HONG);camera(960,560,lerp(1.12,1.02,s.p));kienSua(1210,975,1.55,{cot:1,phoi:outBack(clamp((f-.85)*7)),look:[-.7,-.3],open:.3+.4*f,smile:.9,rau:1});
    // ống khí bị rút ra, vứt vào thùng
    const q=clamp(a/1.1);for(let i=0;i<4;i++){const u=clamp(q*1.5-i*.15),X=lerp(1130,240,u),Y=lerp(760,900,u)-460*sin(u*PI);if(u<1){at(X,Y,u*6+i);curve(-60,0,0,-60,70,0,'#0e6f9a',22);curve(-60,0,0,-60,70,0,'#8ff3ff',15);curve(0,-30,30,-80,70,-90,'#8ff3ff',11);done()}}khoiTo('M130 850H350L326 1060H154Z','#8fa0c0',14);box(114,830,252,34,'#cfd8e8',10);if(q>.6)for(let i=0;i<3;i++)curve(180+i*50,836,190+i*50,770,230+i*40,790,'#8ff3ff',13);
    // tấm vải hồng gấp nếp
    const w=lerp(820,170,f),h=lerp(560,250,f),n=10,X0=lerp(470,1262,smooth((f-.6)*2.5)),Y0=lerp(420,650,smooth((f-.6)*2.5));if(s.hit('Muốn thêm da')>-.6&&f<.98){const vao=outBack(clamp((s.hit('Muốn thêm da')+.6)/.6));at(X0,Y0,.03*sin(s.t*2),vao*lerp(1,.42,smooth((f-.6)*2.5)));for(let i=0;i<n;i++){const x0=-w/2+i*w/n,x1=x0+w/n,d=(i%2?1:-1)*lerp(6,46,sin(f*PI)*.5+f*.5);poly([[x0,-h/2+(i%2?d:0)],[x1,-h/2+(i%2?0:-d)],[x1,h/2+(i%2?0:-d)],[x0,h/2+(i%2?d:0)]],i%2?'#ff86ac':'#ff5f93');line(x0,-h/2+(i%2?d:0),x0,h/2+(i%2?d:0),'#ffc2d6',4)}if(f<.4){eyes(0,-40,40,{gap:3,look:[.2,.4],mood:f>.05?.7:0});mouth(0,60,80,{smile:.8,open:.3})}done()}done()}
  if(t2>0){g.save();g.beginPath();g.arc(1210,600,t2*2000,0,TAU);g.clip();bg('#2a9d9a','#1f7f8a');for(let i=0;i<20;i++)for(let j=0;j<12;j++)if((i+j)%2)box(i*110-40,j*110-40,110,110,'#ffffff0f');camera(960,540,lerp(1.1,1,s.p),.0);
    // mặt bằng căn hộ nhìn từ trên
    box(250,120,1420,850,'#0a4a55',18);box(270,140,1380,810,'#ffe9c4',8);const L=(1380)*m,Hh=810*m;clip(()=>g.rect(960-L/2,545-Hh/2,L,Hh),()=>{box(270,140,1380,810,'#ff7aa6');for(let i=0;i<24;i++){curve(270+i*60,140,290+i*60+10*sin(s.t+i),540,270+i*60,950,i%2?'#ff9dbd':'#f25f90',12)}for(let i=0;i<60;i++){const X=290+rand(i)*1340,Y=160+rand(i*3)*770;dot(X,Y,26,'#ff9dbd');dot(X-6,Y-6,15,'#ffc2d6')}});if(m<1&&m>0){g.beginPath();g.rect(960-L/2,545-Hh/2,L,Hh);pen('#fff',10)}
    for(const[x,y,w,h]of[[800,120,22,330],[800,600,22,370],[270,560,330,22],[1160,120,22,250],[1160,360,310,22],[1240,640,430,22]])box(x,y,w,h,'#0a4a55',4);
    khoiTo(rr2(310,180,330,260,20),NGOC,12);khoiTo(rr2(326,196,130,60,20),'#fff',6);khoiTo(rr2(490,196,130,60,20),'#fff',6);box(316,290,318,140,'#0f8c80',14);khoiTo(rr2(320,640,150,280,30),VANG,12);khoiTo(rr2(500,700,190,150,16),'#a8582c',12);khoiTo(rr2(880,180,240,120,14),'#8f6bff',12);khoiTo(rr2(900,700,220,160,80),'#a8582c',12);for(const[X,Y]of[[860,780],[1160,780],[1010,660],[1010,900]])khoiTo(el2(X,Y,34,34),HONG,7);khoiTo(rr2(1220,170,390,110,12),'#cfd8e8',10);for(let i=0;i<3;i++)ring(1290+i*70,225,24,MUC,7);khoiTo(rr2(1330,720,260,170,60),'#fff',12);oval(1460,805,100,56,'#7fe4ff');dot(1010,770,28,'#3fae4f');
    const lan=smooth((s.t-s.at('Phổi của bạn')-1.6)/1.6);at(lerp(1010,985,lan),lerp(790,480,lan),lan*TAU+.12*sin(s.t*2.2));ti(-186,-137+150,.72,{shadow:0,rot:1.35,look:[0,-.8],smile:1,open:.3,lh:[-150,-190],rh:[150,-190],lf:[-90,-40,-1],rf:[90,-40,1]});done();tag(960,968,'phổi trải ra: ≈ 75 m²',{p:s.on('bảy mươi lăm',.5),size:68,b:HONGD});done();g.restore();if(t2<1){ring(1210,600,t2*2000,'#fff',18)}}},

'sua-tai'(s){const a=s.hit('Gắn hai cái quạt'),k=outBack(clamp((a+.1)/.55)),v=s.on('đầy mạch máu',.8,.2),l=s.on('Chừa lại',1.3,.0,x=>clamp(x)),mat=s.on('tản nhiệt',.8,.8),nong=clamp(1-.65*smooth(max(0,a-.7)/2.4)-mat*.35),q=a>.6;tiemXe({trua:1});const cv=v*(1-s.on('Chừa lại',.8,.3,inOut));camera(lerp(960,1270,cv),lerp(560,600,cv),lerp(lerp(1.1,1,smooth(s.t/2)),1.55,cv));const X=1060,Y=985;
  const z=1;for(let i=0;i<7;i++){g.save();fade(.35*nong);curve(720+i*110,560,740+i*110+24*sin(s.t*4+i),470,716+i*110+20*sin(s.t*3+i),370,'#ff7a2e',14);g.restore()}
  // gió quạt
  if(q)for(let i=0;i<9;i++){const u=frac(s.t*1.1+i/9),d=i%2?1:-1;g.save();fade(.8*sin(u*PI));const X1=X+240+d*(180+520*u),Y1=420+i*46;curve(X1,Y1,X1+d*60,Y1-22,X1+d*130,Y1-4,'#fff',10);g.restore()}
  kienSua(X,Y,1.72,{cot:1,phoi:.0,tai:k*(a>-.1?1:0),nong,quat:q?1:0,look:a>0?[.2,-.6]:[.2,.2],mood:nong>.6?.8:0,smile:nong>.6?-.2:1,open:nong>.6?.5:.35,long:l});if(nong>.5)for(let i=0;i<5;i++){const u=frac(s.t*1.1+i/5);g.save();fade(sin(u*PI));at(X+170+i*46,Y-560+70*u);path('M0-20Q15 4 0 14Q-15 4 0-20Z','#6fe3ff');done();g.restore()}
  // hai cánh quạt bay vào trước khi gắn
  if(a<-.1+.0||k<.4){const u=clamp((s.t-.1)/(s.at('Gắn hai cái quạt')||1)),e='M8-20C-40-92-150-104-186-22C-214 56-176 160-96 188C-44 204 6 150 14 80Z';for(const d of[-1,1]){at(lerp(X+250+d*900,X+230+d*330,smooth(u)),lerp(60,470,smooth(u)),d*.5+.3*sin(s.t*6),-d*1.6,1.6);khoiTo(e,'#ff7a5c',12);path('M-6 0C-48-58-132-66-156-6C-176 54-146 132-92 152C-52 164-12 120-6 66Z','#ff9db8');done()}}
  if(a>0&&a<.7)for(const d of[0,1])burst(X+200+d*60,Y-600,a,{r:260,c:['#fff','#ffe27a'],seed:d*9});
  // người bị quạt thổi bay nón
  const go=q?clamp((a-.6)/.3):0;for(const[i,x,d]of[[2,1660,-1],[1,1800,-1],[0,420,1]]){const fx=(x>X?1:-1);folk(i,x+fx*20*go,1030,1.25,{dir:d,lean:fx*d*.16*go,look:[.6,-.6],open:.3+.5*go,mood:.4*go,rh:go?[60,-190]:undefined,hat:go<.1?nonLa:undefined});if(go>0){const u=clamp((a-.7-i*.1)/1.3);at(x+fx*(20+640*u),760-300*sin(u*PI*.8)-60*u,u*8*fx,1.25);g.translate(0,230);nonLa();done()}}done()},

'thanh-voi'(s){const a=s.hit('Chân cột'),b=s.hit('phổi lớn'),c=s.hit('tai rộng'),v=s.hit('một con voi'),r=s.hit('Nó vừa lắp'),lo=smooth((s.t-.2)/(s.at('Chân cột')||1.2)),R=v>.35?clamp((v-.35)/1):0;bg('#ff6f7f','#ffa85c','#ffe58a');sun(960,430,250,{halo:2});rays(960,480,{r:1700,a:.18+.12*clamp(v*3),c:'#fff7c9',n:20});hills(700,'#d9507a',{amp:40,seed:3});city(850,{c:'#a83f86',win:'#ffe28a',h:170,seed:7,n:20,lit:.4});
  box(-100,60,430,860,'#7a4fc0',10);box(-100,40,450,40,'#5f3dab',8);for(let i=0;i<5;i++)poly([[-100+i*92,220],[-8+i*92,220],[-8+i*92,300],[-54+i*92,330],[-100+i*92,300]],i%2?'#fff3d6':HONG);box(-40,340,300,580,'#2a1a5e');box(-200,880,2400,400,'#c9703a');box(-200,880,2400,16,'#ffd08a');for(let i=-8;i<=8;i++)poly([[960+i*150,896],[960+i*150+70,896],[960+i*400+190,1200],[960+i*400,1200]],'#b8602c66');
  const z=lerp(1.14,1,smooth(s.t/2.4))*(1+.05*bump(v,0,.2,1.2,1.8));camera(990,560,z);const rm=mix('#ea4438','#2cc0ae',smooth((r+.1)/1)),X=960,Y=1000;
  voi(X,Y,1.7,{c:rm,look:v>.2?[.6,-.1]:[.1,-.8],smile:1,open:v>0?.7:.15,tai:lerp(.1,1,clamp(c*3))*(v>1?.6:1),flap:c>0?2:.5,mood:v>-.4&&v<.3?.6:0,voi:v>.1?[430,-420+20*sin(s.t*4)]:undefined,voi1:v>.1?[440,-280]:undefined,voi2:v>.1?[440,-330]:undefined,sq:.05*exp(-max(0,v)*4)*sin(v*18)});
  // phổi thoáng hiện
  if(b>-.1&&b<1.4){const k=bump(b,-.1,.2,.9,1.4),p=1+.08*sin(s.t*5);for(const d of[-1,1]){at(X-20+d*12,Y-440,0,d*k*p*1.9,k*p*1.9);khoiTo('M6-50C40-86 76-40 78 26C80 62 40 70 18 44C6 30 6-10 6-50Z','#ffb8cc',7);done()}}
  if(a>0&&a<1)for(const q of[-250,74])for(const d of[0,1])shock(X+q,Y-10,a-d*.12,{r:190,c:'#fff',w:18,dur:.6});
  // cặp râu kiến còn sót rồi rơi ra
  for(const k of[0,1]){const f=R,rx=X+1.7*(178+k*50),ry=Y-1.7*442;at(rx+(k?1:-1)*140*f,ry-160*sin(f*PI*.7)+760*f*f,(k?1:-1)*f*4,1.7);if(f<1||1){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10+k*20,-90,60+k*30,-76+6*sin(s.t*3+k));pen(k?'#8c1d3f':'#6a1230',10);dot(60+k*30,-76+6*sin(s.t*3+k),11,'#ea4438')}done()}
  if(v>-.05){burst(X+100,Y-560,v,{r:760,n:40,size:22,c:['#fff','#ffe27a',HONG,NGOC],dur:1.4});for(let i=0;i<24;i++){const u=frac(rand(i)+s.t*.25);at(rand(i*3)*1920,-40+u*1150,s.t*3+i);box(-14,-8,28,16,[VANG,HONG,NGOC,'#fff'][i%4],3);done()}}
  // khói hàn tan
  for(let i=0;i<16;i++){const q=1-lo;if(q<=0)break;g.save();fade(q*.95);dot(300+rand(i)*1300+(i%2?1:-1)*500*lo,480+rand(i*3)*480-120*lo,190+90*rand(i+2),i%2?'#fff3d6':'#ffe0c0');g.restore()}
  ti(300,1040,1.05,{look:[.8,-.6],open:v>0?.9:.3,smile:1,mood:v>0?.2:0,hair:v>0?1:0,lh:v>0?[-90,-250]:[-70,-60],rh:v>0?[90,-250]:[60,-120]});done()},

'dap-an'(s){const k=s.hit('Kích thước ra đề'),b=s.hit('cơ thể đi tìm'),z=s.on('Kích thước ra đề',.8,.4,inOut)-s.on('cơ thể đi tìm',.8,.3,inOut);bg('#f7d58a','#ffe9b8');for(let i=0;i<12;i++)box(-40+i*170,-20,80,800,'#ffdf9f');box(-200,800,2400,500,'#c9743a');for(let i=0;i<12;i++)line(960+(i-6)*170,800,960+(i-6)*460,1200,'#a85a2a',7);box(-200,560,2400,20,'#fff6df');box(-200,580,2400,222,'#e8a04a');
  camera(lerp(960,900,z),lerp(540,370,z),lerp(1,1.5,z));khoiTo(rr2(330,70,1130,520,20),'#a86a24',16);box(356,96,1078,468,'#1f6f5a',10);for(let i=0;i<3;i++)oval(500+i*330,480,200,20,'#ffffff0f',.1);box(356,552,1078,30,'#c98a3a',6);for(let i=0;i<4;i++)box(980+i*70,540,46,14,['#fff',VANG,HONG,NGOC][i],4);
  // đề bài: ba khung cỡ khác nhau
  const de2=[[480,430,120],[715,430,190],[1090,430,310]];de2.forEach(([X,Y,h],i)=>{const u=clamp((s.t-.2-i*.25)/.5);g.save();fade(u);g.setLineDash([16,12]);g.beginPath();g.rect(X-h*.65,Y+60-h*1.0,h*1.3,h);pen('#fff',6);g.setLineDash([]);if(b<[.05,.25,.45][i])text(X,Y+60-h*.5,'?',h*.62,{c:VANG,w:900});g.restore()});
  const chi=.5+.5*sin(s.t*2.4),rx=250;nvDai(rx-60,960,700,{look:[.7,.1],rot:.03*sin(s.t*3)});if(b<.3){const u=k>-.4?clamp((k+.4)/1.6):0,hx=330+30*u,hy=610-20*chi,tx=lerp(470,960,u),ty=lerp(520,470,chi);limb(rx-10,680,hx,hy,90,90,1,VANG,20);line(hx-20,hy+16,tx,ty,'#7a3f1e',14);dot(tx,ty,11,HONG)}else limb(rx-10,680,350,600+20*sin(s.t*9),90,90,1,VANG,20);
  // ba bàn học
  const bai=(X,Y,w,f,hh)=>{const v2=clamp((b-hh)/.6),u=outBack(v2);if(v2<=0)return;at(X,lerp(800,Y,outCubic(v2)),.03*sin(s.t*3+X),u);box(-w*.82+6,-w*.7+8,w*1.64,w*1.4,'#1d114744',8);box(-w*.82,-w*.7,w*1.64,w*1.4,KEM,8);f();done()};
  const bn=(X,Y,w,h)=>{box(X-w*.42,Y,w*.07,h,'#7a3f1e',4);box(X+w*.35,Y,w*.07,h,'#7a3f1e',4);khoiTo(rr2(X-w/2,Y-18,w,34,10),'#e8a86a',9)};
  bai(480,430,78,()=>{at(0,16,0,.13);kien(0,20,1,{shadow:0});done()},.05);kien(560,846,.38,{look:[.2,-.7],open:.2,shadow:0});bn(560,846,250,130);
  bai(715,395,124,()=>{at(0,34,0,.28);chuot(-10,20,1,{shadow:0});done()},.25);chuot(890,820,.92,{look:[-.2,-.7],smile:.9,open:.15,shadow:0});bn(890,820,400,170);
  voi(1660,850,.98,{dir:-1,look:[.4,-.5],smile:1,open:.2+.3*clamp(b),nom:0,tai:.2,voi:[lerp(400,430,clamp(b)),lerp(-120,-380,clamp(b*2))],voi1:[420,-240],voi2:[440,-260],shadow:0});bai(1090,335,205,()=>{at(0,70,0,.29);voi(-10,40,1,{shadow:0,nom:0});done()},.45);bn(1640,860,700,200);done();chauCay(1890,1110,1.3,HONG,{hoa:1})},

'cung-gach'(s){const v=s.hit('Voi nặng'),h=s.hit('hồng cầu'),k=s.on('Gần như cùng',.8,.35,inOut),m=s.hit('chừng một phần ba');
  if(k<1){bg('#8a0f3a','#d92a54','#ff7a6a');const dai=(y0,y1,c1,c2,sd,S,dir)=>{g.save();g.beginPath();g.moveTo(-50,y0);for(let x=-50;x<=1970;x+=60)g.lineTo(x,y0+14*sin(x*.006+s.t*2+sd));for(let x=1970;x>=-50;x-=60)g.lineTo(x,y1+14*sin(x*.006+s.t*2+sd+1));g.closePath();fill(vgrad(y0,y1,c1,c2,c1));g.clip();for(let i=0;i<9;i++)oval(((i*260+s.t*70*dir)%2300+2300)%2300-190,(y0+y1)/2+150*(rand(i+sd)-.5),200,40,'#ffffff14');for(let i=0;i<15;i++){const X=((rand(i+sd)*2300+s.t*(150+60*rand(i))*dir)%2300+2300)%2300-190,Y=lerp(y0+60,y1-60,rand(i*3+sd));redCell(X,Y,S*.8,.6*sin(s.t+i))}g.restore();for(const[y,q]of[[y0,0],[y1,1]]){g.beginPath();for(let x=-50;x<=1970;x+=60)g.lineTo(x,y+14*sin(x*.006+s.t*2+sd+q));pen('#ffb0a0',18)}};
    dai(110,500,'#c93a5a','#ff9d8f',2,.92,1);dai(590,980,'#b02a5a','#ff86a0',9,1.0,-1);for(let i=0;i<11;i++){dot(60+i*190,30,58,'#a81f48');dot(60+i*190,1064,62,'#a81f48');dot(150+i*180,546,30,'#c42e58')}
    const z=s.on('hồng cầu',.7,.3,inOut);if(z>0){for(const[X,Y,S,f]of[[640,305,1.75,0],[640,785,1.75*1.094,1]]){glow(X,Y,250*z,'#ffffff',.6);at(X,Y,.05*sin(s.t*2+f),z);redCell(0,0,S);eyes(-0,-6,20,{gap:3,look:[f?.2:.2,f?-.8:.8]});mouth(0,34*S*.5,36,{smile:.9});done()}}
    at(1500,300,0,1);dot(0,0,190,'#fff6df');clip(()=>g.arc(0,0,176,0,TAU),()=>{dot(0,0,190,'#8fe0e0');ti(0,250,.85,{shadow:0,look:[-.6,.4],smile:1})});done();at(1500,780,0,1);dot(0,0,190,'#fff6df');clip(()=>g.arc(0,0,176,0,TAU),()=>{dot(0,0,190,'#ffd98f');voi(-130,300,.92,{shadow:0,look:[-.6,-.4],smile:1,nom:0,c:'#8f8aa8'})});done();
    // mở: cân đòn, một voi bên này, trăm bạn Tí bên kia
    const q0=1-s.on('hồng cầu',.7,.55,inOut);if(q0>.04){g.save();g.beginPath();g.arc(1500,780,1890*q0,0,TAU);g.clip();bg('#7fd6ff','#c9f1ff','#fff3c0');clouds(6,{y0:80,y1:380,s:1.1});hills(860,'#4fc47a',{amp:50,seed:6});hills(960,'#2fa56a',{amp:26,seed:9});const n=clamp((s.t-.25)/1.9),dem=floor(n*100),ng=lerp(-.13,0,outBack(clamp((s.t-1.7)/.7)))+.008*sin(s.t*3);camera(960,540,lerp(1.1,1,smooth(s.t/2)));
      softShadow(960,1010,300,34,.35);khoiTo('M960 560L1060 1010H860Z',HONG,20);at(960,570,-ng);khoiTo(rr2(-760,-22,1520,44,20),VANG,14);for(const d of[-1,1])box(d*560-280,-46,560,28,'#a8582c',12);dot(0,0,46,HONGD);dot(0,0,20,VANG);
      voi(-560,-46,.92,{look:[.8,-.1],smile:.8,open:.3*v,nom:0,shadow:0,voi:[345,-170+20*sin(s.t*3)],voi1:[360,-260],voi2:[330,-160],c:'#8f8aa8'});
      let c=0;for(let r=0;r<10&&c<dem;r++){const m=[16,15,13,12,11,10,8,7,5,3][r];for(let i=0;i<m&&c<dem;i++,c++){const X=560+(i-(m-1)/2)*34,Y=-46-r*40,u=clamp(n*100-c,0,1);at(X,Y-160*(1-u)*(1-u));stamp('ti-nho'+(c%3),-26,-70,52,76,()=>{g.translate(26,70);ti(0,0,.15,{t:1.1+(c%3),shadow:0,look:[-.4+.4*(c%3),0],hair:0,ao:['#ff5f3c','#8f6bff','#16b8a2'][c%3],lh:[-80,-230],rh:[80,-230]})});done()}}done();done();g.restore()}
    if(z>0&&k<=0)tag(1010,560,'to hơn ~ 1/3',{p:s.on('chừng một phần ba',.4),size:66,b:NGOCD});}
  if(k>0){g.save();g.beginPath();g.rect(0,H*(1-k),W,H*k);g.clip();g.translate(0,lerp(260,0,k));bg('#ffb35c','#ffe08a','#fff3c0');sun(260,240,90,{halo:1.9});clouds(4,{y0:80,y1:260,s:.9});hills(760,'#e8a04a',{amp:30,seed:4});box(-200,900,2400,400,'#b8602c');box(-200,900,2400,16,'#ffd08a');
    const t0=s.t-s.at('Gần như cùng')+.2,xay=(fn,x0,y0,x1,y1,bw,n0,dur)=>{const B=bong(fn,'#ffffff');const lay=layer2(),q=lay.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.globalCompositeOperation='source-over';const kk=g;g=q;const bh=bw*.5;let i=0;const N=ceil2((y1-y0)/bh);for(let r=0;r<N;r++){const row=clamp(t0/dur*N-r);if(row<=0)break;for(let c=-1;c<(x1-x0)/bw+1;c++){const X=x0+c*bw+(r%2)*bw*.5,Y=y1-(r+1)*bh-(1-outCubic(row))*60;const cc=[ '#ef3355','#e02a4c','#f84a66'][floor(rand(r*31+c)*3)];q.fillStyle='#a8163a';q.fillRect(X,Y,bw,bh+1);q.fillStyle=cc;q.beginPath();q.roundRect(X+2,Y+2,bw-4,bh-4,bh*.42);q.fill();q.fillStyle='#ffffff40';q.fillRect(X+bw*.2,Y+bh*.18,bw*.45,bh*.12)}}q.globalCompositeOperation='destination-in';q.setTransform(1,0,0,1,0,0);q.drawImage(B,0,0);q.globalCompositeOperation='source-over';g=kk;g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(lay,0,0);g.restore()};
    softShadow(380,960,150,20,.35);xay(()=>ti(380,960,.88,{shadow:0,shut:0}),200,540,560,970,34,0,1.4);softShadow(1230,960,520,40,.35);xay(()=>voi(1190,960,1.45,{shadow:0,nom:0,tai:.35,voi:[332,-80]}),600,130,1900,970,34,0,2);
    if(t0>1.3){eyes(382,690,17,{gap:3.4,look:[.8,-.4]});mouth(382,728,40,{smile:1})}if(t0>1.9){eyes(1535,450,30,{gap:2.6,look:[-.8,.4]});mouth(1513,596,74,{smile:1})}
    for(const[i,X,Y]of[[0,640,960],[4,150,960],[3,1830,960]])folk(i,X,1010-0*Y,.8,{look:[X>1000?-.6:.6,-.7],rh:[60,-190+14*sin(s.t*8+i)],hat(){path('M-60-206Q-50-262 6-262Q64-260 66-206Z',VANG)},hold(){redCell(0,-20,.42)}});box(860,980,280,100,'#a8163a',8);for(let r=0;r<3;r++)for(let c=0;c<7;c++)khoiTo(rr2(840+c*46+(r%2)*22,1040-r*34,42,30,12),'#ef3355',5);g.restore();line(0,H*(1-k),W,H*(1-k),'#fff',k<1?14:.001)}}
});
const ceil2=x=>floor(x)+1;
function path2(d,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}

// ==== src/80-ket.js
// KẾT: thí nghiệm thạch đậu biếc trong bếp, tế bào, trả kiến về cỡ cũ, hai hành tinh, cái bóng to bằng voi.
const XANHT='#3d5be8',HONGT='#ff5fa8';
// khối thạch trong: vỏ hồng dày d (đơn vị px cạnh), lõi xanh
function thach(x,y,a,o={}){const {d=0,face=0,rot=0,look=[.3,0],smile=.8,mood=0,open=0,sq=0}=o;at(x,y,rot,1+sq*.5,1-sq);const c=mix(XANHT,HONGT,clamp(d/a*7));khoi(0,0,a,{c,t1:lite(c,.28),hat:0});const b=a-2*d;if(d>0&&b>a*.05){g.save();fade(.92);khoi(0,-a+b,b,{c:XANHT,t1:lite(XANHT,.2),hat:0});g.restore()}
  poly([[-a*.78,-a*.52-a*.36],[-a*.66,-a*.45-a*.36],[-a*.66,-a*.5],[-a*.78,-a*.57]],'#ffffff66');oval(0,-a*1.62,a*.3,a*.08,'#ffffff55');if(face){eyes(0,-a*.72,a*.085,{gap:3.2,look,mood});mouth(0,-a*.5,a*.2,{smile,open})}done()}
function hoaDau(x,y,s,r=0){at(x,y,r,s);path('M0 0C-60-20-80-90-30-120C0-134 0-134 30-120C80-90 60-20 0 0Z','#4b4fe0');path('M0-6C-34-20-46-66-18-88C0-96 0-96 18-88C46-66 34-20 0-6Z','#7f86ff');path('M0-8C-14-24-16-46 0-58C16-46 14-24 0-8Z','#fff3a8');done()}
function bep(o={}){const {y=760}=o;stamp('bep-nang',-240,-140,2400,1360,()=>{g.translate(240,140);g.fillStyle=vgrad(-140,y,'#bff5ea','#e8fff2');g.fillRect(-240,-140,2400,1400);for(let i=0;i<17;i++)for(let j=0;j<7;j++)box(-240+i*146,-140+j*146,138,138,(i+j)%2?'#a4ecdf':'#c9f7ec',10);
    // cửa sổ, nắng, chậu cây
    khoiTo(rr2(700,20,560,420,18),'#fff',14);box(724,44,512,372,'#7fdcff');clip(()=>g.rect(724,44,512,372),()=>{sun(1130,130,60,{halo:1.8});hills(330,'#7fd86a',{amp:26,seed:3});tree(820,410,.8)});box(970,44,20,372,'#fff');box(680,430,600,30,'#ff9a5c',8);for(let i=0;i<5;i++){curve(740+i*110,430,730+i*110,380,750+i*110,350,'#2fa56a',7);hoaDau(750+i*110,362,.42,.3*sin(i*3))}
    // kệ và tủ
    box(90,250,430,22,'#ff9a5c',6);for(const[X,c,h]of[[130,HONG,90],[230,'#8f6bff',120],[330,VANG,76],[430,NGOC,104]]){khoiTo(rr2(X,250-h,74,h,14),c,10);box(X+8,250-h-14,58,20,dark(c,.3),6)}
    khoiTo(rr2(1420,-60,440,430,14),HONG,18);box(1444,-60,190,406,'#ff86ac',8);box(1650,-60,190,406,'#ff86ac',8);dot(1618,170,12,VANG);dot(1668,170,12,VANG);g.save();fade(.22);poly([[760,440],[1240,440],[1500,1000],[420,1000]],'#fff6b0');g.restore()})}
function quay(y=760){box(-240,y,2400,30,'#fff6e2',6);box(-240,y+30,2400,600,'#ff9a5c');for(let i=0;i<9;i++){khoiTo(rr2(-200+i*270,y+60,250,420,14),'#ffb27a',10);dot(-75+i*270,y+110,13,'#fff6e2')}g.fillStyle=vgrad(y+30,y+80,'#24104f44','#24104f00');g.fillRect(-240,y+30,2400,60)}
const dia=(x,y,a)=>{softShadow(x,y+14,a*1.15,a*.22,.35);khoiTo(el2(x,y,a,a*.24),'#ffffff',8);oval(x,y-3,a*.74,a*.15,'#dff1f5')};
function dao(x,y,r,s=1){at(x,y,r,s);path('M0 0L300-20Q330-60 300-76L0-70Z','#eaf4fb');path('M0 0L300-20Q316-34 316-46L0-34Z','#b9cbe0');khoiTo(rr2(-170,-78,180,56,22),'#5b2a86',10);done()}

KZ.enter({'bep-thach':{type:'wipe',dir:'left',len:.6},'ngam-chanh':{type:'push',dir:'down',len:.55},'cat-doi':{type:'wipe',dir:'right',len:.55},'te-bao':{type:'zoom',x:420,y:560,len:.75},'tra-kien':{type:'iris',x:960,y:560,len:.7},'hai-hanh-tinh':{type:'iris',x:560,y:560,len:.6},ket:{type:'wipe',dir:'up',len:.6}});
KZ.film({
'bep-thach'(s){const nau=s.on('Nấu thạch',.6,.4),ng=s.on('để nguội',.7,.1,inOut),c=s.hit('cắt ba khối'),h=[s.hit('một phân'),s.hit('hai phân'),s.hit('ba phân')],z=s.on('cắt ba khối',.9,.0,inOut),mo=1-s.on('Cái này thử',.8,.25,inOut),hoa=s.hit('nhớ rủ');
  camera(lerp(lerp(960,1400,mo),960,z),lerp(lerp(540,600,mo),700,z),lerp(lerp(1,1.9,mo),1.3,z));bep();
  // mẹ và Tí sau quầy
  const cat=clamp((c+.7)/1.1),ck=cat>0&&cat<1?abs(sin(cat*PI*3)):0,rot=nau>0&&ng<.5?1:0,mx=560;const S=2.3,tay=c>.75?[70,-70]:ng>.5?[112-10*cat*4,-120-46*ck]:[104,-190-26*nau];
  folk(2,mx,1010,S,{look:rot||cat>0?[.7,.5]:[.8,-.1],smile:.9,open:s.t<2.4?.35*abs(sin(s.t*7)):.1,rh:tay,lh:ng>.5?[-20,-110]:[-64,-60],hat(){path('M-46-100Q0-84 46-100L50 0H-50Z','#fff')},hold(){if(ng>.5&&c>.75)return;if(ng<=.5){at(16,-6,-.05+.62*nau,.5);khoiTo('M-70-60H70L58 60H-58Z',HONG,12);path('M60-50L130-92L142-74L68-8Z',HONGD);g.beginPath();g.ellipse(-76,-4,34,42,0,1.2,5);pen(HONGD,16);oval(0,-60,70,14,'#2b45c8');done()}else dao(4,2,.12-.1*ck,.42)}});
  ti(lerp(1420,1560,z),1080,1.36,{look:mo>.5?[-.55,-.75]:c>-.5?[-.7,.2]:[-.8,.05],open:mo>.5?.15:.25+.4*bump(c,-.2,.2,1,1.6),smile:mo>.5?.3:1,mood:mo>.5?.5:0,lh:mo>.4?[-112,-236]:hoa>-.6&&hoa<1.6?[-120,-230+30*sin(s.t*9)]:[-120,-150],rh:c>0?[74,-240]:[96,-120]});quay();
  if(mo>.02){at(1420-150,1080-124-356,.12*sin(s.t*2.4),1.15*mo);for(const[i,X,Y]of[[0,-34,0],[1,34,0],[2,0,-34]])khoiTo(rr2(X-32,Y-16,64,32,9),['#ef3355','#e02a4c','#f84a66'][i],6);done();text(1420+190,440,'?',130*mo+1,{c:HONGD,w:900,qa:false})}
  // hoa bay từ quầy vào ấm
  if(hoa>-.3&&nau<.2)for(let i=0;i<5;i++){const u=clamp((hoa+.3-i*.22)/.8);if(u>0&&u<1)hoaDau(lerp(180+i*60,mx+S*116,u),lerp(760,1010-S*228,u)-230*sin(u*PI),.62*(1-.3*u),u*6+i)}
  // hoa, chanh trên quầy
  for(let i=0;i<4;i++)if(hoa<-.3+i*.22+.02)hoaDau(170+i*64,770+8*(i%2),.62,-1+i*.7);for(const[X,Y]of[[1660,752],[1740,764]]){khoiTo(el2(X,Y-34,50,40),'#ffe04a',10);path(`M${X+46} ${Y-38}l22 -8l-10 22z`,'#e8b52a')}
  // khuôn và dòng nước xanh
  const full=clamp((s.hit('Nấu thạch')+.0)/2),kx=1010,ky=764;if(z<1){g.save();fade(1-z*1.2);softShadow(kx,ky+6,190,16,.35);khoiTo(rr2(kx-180,ky-110,360,110,18),'#ffffffcc',10);const hh=88*full;box(kx-166,ky-10-hh,332,hh,'#3d5be8',8);if(full>0)oval(kx,ky-10-hh,164,10,'#7f93ff');for(let i=0;i<3;i++){const u=frac(s.t*.6+i/3);fade(1);if(full>.2&&ng<.6){g.save();fade(.55*sin(u*PI));curve(kx-90+i*90,ky-130,kx-120+i*90+20*sin(s.t*2+i),ky-190-60*u,kx-84+i*90,ky-240-90*u,'#fff',14);g.restore()}}g.restore()}
  if(nau>.5&&ng<.3&&full<1){const x0=mx+S*150,y0=1010-S*222;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(kx-60,y0+10,kx-40,ky-20);pen('#5b78ff',22);g.beginPath();g.moveTo(x0-3,y0-3);g.quadraticCurveTo(kx-66,y0+8,kx-46,ky-30);pen('#a9b7ff',7)}
  // khối lớn rồi ba khối nhảy ra
  if(z>0){const X=[660,890,1190],A=[56,112,168];if(c<.9){g.save();fade(z*(1-clamp((c-.35)/.4)));thach(1010,800,170,{sq:.06*ck});for(let i=0;i<3;i++)if(cat>i/3)line(930+i*60,560+i*8,930+i*60,740+i*14,'#ffffffcc',5);g.restore()}
    for(let i=0;i<3;i++){const t0=c-.25-i*.12,u=clamp(t0/.5);if(u<=0)continue;const x=lerp(1010,X[i],u),y=lerp(790,846,u)-190*sin(u*PI);dia(X[i],846,A[i]*1.25);const hq=h[i]>0?h[i]:9;thach(x,y+(-46*sin(clamp(hq/.4)*PI)),A[i],{face:1,sq:u>=1?.12*exp(-(t0-.5)*7)*cos((t0-.5)*22):-.08,look:[[.6,-.2],[0,-.1],[-.6,.1]][i],smile:.9,open:hq<1?.4:0})}
    for(let i=0;i<3;i++)tag(X[i],934,['1 phân','2 phân','3 phân'][i],{p:s.on(['một phân','hai phân','ba phân'][i],.35,.1),size:48,b:[HONG,NGOCD,'#3d3fb8'][i]})}
  done()},

'ngam-chanh'(s){const a=s.hit('Thả cả ba'),v=s.on('rồi vớt ra',1,.1,inOut),t2=s.on('Chua ngấm tới đâu',.8,.2,inOut),xuong=clamp((a+.15)/.9),ng=clamp((s.t-s.at('Thả cả ba')-.6)/max(.5,s.d-1-s.at('Thả cả ba')-.6));
  bg('#0b7f86','#13a79a','#7fe0a8');for(let i=0;i<7;i++){at(130+i*290,130+70*(i%2),s.t*.1+i,1);fade(.22);dot(0,0,96,'#fff28a');for(let q=0;q<8;q++)poly([[0,0],[78*cos(q*PI/4+.08),78*sin(q*PI/4+.08)],[78*cos(q*PI/4+.7),78*sin(q*PI/4+.7)]],'#fffbd0');done()}
  camera(lerp(960,905,t2),lerp(540,345,t2),lerp(lerp(1.08,1,smooth(s.t/1.5)),1.42,t2));box(-200,950,2400,400,'#0a5a66');box(-200,950,2400,16,'#2fc0b0');softShadow(960,968,700,40,.45);
  // tô kính nhìn ngang: nửa sau
  const mat=430;const to='M250 330C250 700 420 950 700 950H1220C1500 950 1670 700 1670 330Z';g.save();fade(.28);ve(to,'#eaffff');g.restore();g.save();g.clip(new Path2D(to));box(0,mat,1920,700,vgrad(mat,960,'#fff59a','#ffe04a'));for(let i=0;i<22;i++){const u=frac(rand(i)+s.t*.16*(.6+rand(i*3)));ring(330+rand(i*5)*1260,960-u*510,6+10*rand(i+4),'#ffffffaa',4)}g.beginPath();g.moveTo(0,mat);for(let x=0;x<=1920;x+=40)g.lineTo(x,mat+9*sin(x*.014+s.t*4)+18*exp(-max(0,a-.4)*2)*sin(x*.03-s.t*14)*(a>.3?1:0));g.lineTo(1920,mat+26);g.lineTo(0,mat+26);fill('#fffbd0');g.restore();
  // rổ lưới do người lớn cầm: ba khối cùng xuống, cùng lên
  const nang=s.on('rồi vớt ra',1,.1,inOut)*(1-t2),yR=lerp(lerp(150,850,xuong<1?inOut(xuong):1),420,v),X=[560,860,1250],A=[60,120,180],d=30*ng*(v<1?1:1);at(0,yR,.006*sin(s.t*3));
  for(let i=0;i<9;i++)line(400+i*130,-24,430+i*122,16,'#dfeef5',7);line(400,-24,1480,-24,'#8fb3c4',9);
  X.forEach((x,i)=>{const lac=.05*sin(s.t*5+i)*(xuong<1||(v>0&&v<1)?1:.3);thach(x,0,A[i],{d:min(d,A[i]*.42),face:1,rot:lac,look:v>.5?[0,-.3]:[.1,.6*(1-xuong)],smile:xuong<.8?-.2:.9,open:xuong<.9?.6:.15,mood:xuong<.8?.8:0})});
  line(380,10,1500,10,'#eaf6fb',16);line(380,10,300,-640,'#eaf6fb',12);line(1500,10,1580,-640,'#eaf6fb',12);done();
  // giọt chanh nhỏ xuống khi vớt lên
  if(v>.4)for(let i=0;i<9;i++){const u=frac(s.t*.9+rand(i));if(yR+u*300<mat+6||1){g.save();fade(1-u);path(`M${520+i*100} ${yR+20+u*170}q12 22 0 32q-12-10 0-32z`,'#ffe04a');g.restore()}}
  if(a>.55&&a<1.6)for(const x of X){for(let i=0;i<8;i++){const u=(a-.55)/1,dx=(i-3.5)*34*u*2;dot(x+dx,mat-260*sin(u*PI)*(.5+.6*rand(i+x)),11*(1-u)+3,'#fff59a')}}
  g.save();fade(.5);g.beginPath();g.moveTo(300,420);g.quadraticCurveTo(330,760,560,900);pen('#fff',20);g.restore();g.stroke(new Path2D(to));oval(960,330,712,26,'#ffffff2a');done();
  // nửa quả chanh ở tiền cảnh
  at(1800,1040,.2+.03*sin(s.t*2),1.5);dot(0,0,150,'#e8b52a');dot(0,-6,138,'#fff7b8');for(let q=0;q<9;q++)poly([[0,-6],[120*cos(q*TAU/9+.06),-6+120*sin(q*TAU/9+.06)],[120*cos(q*TAU/9+.6),-6+120*sin(q*TAU/9+.6)]],'#ffe04a');done()},

'cat-doi'(s){const a=s.hit('Cắt đôi'),b=s.on('Cùng ngần ấy',.7,.0),n=s.hit('Nhưng khối càng nhỏ'),z=s.on('Khối càng to',1.1,.25,inOut),lx=s.hit('lõi càng xa');bg('#3a1a6e','#5b2a9c');for(let i=0;i<14;i++)for(let j=0;j<8;j++)if((i+j)%2)box(i*150-60,j*150-60,150,150,'#ffffff0c');
  const P=[340,720,1320],A=[165,330,495],D=58,cy=525;camera(lerp(960,1320,z),lerp(540,525,z),lerp(lerp(1.1,1,smooth(s.t/1.4)),1.75,z));
  at(960,560,-.01);softShadow(0,440,900,60,.4);khoiTo(rr2(-850,-430,1700,880,60),'#e8a05a',26);for(let i=0;i<9;i++)curve(-810,-350+i*90,-200,-380+i*96+24*sin(i*2),810,-340+i*90,'#d68b45',7);dot(770,-360,34,'#3a1a6e');done();
  const mo=outBack(clamp((a-.05)/.5));P.forEach((x,i)=>{const w=A[i],k=mo;softShadow(x,cy+w/2+16,w*.7,18,.3);
    // nửa kia lật ra sau
    if(k<1){thach(x,cy+w*.62,w*.62,{d:D*.62*.8});}
    if(k>0){at(x,cy,.05*(1-k),lerp(.4,1,k),k);khoiTo(rr2(-w/2+16,-w/2+18,w,w,16),dark(HONGT,.35),4);khoiTo(rr2(-w/2,-w/2,w,w,16),HONGT,10);g.save();for(let q=0;q<4;q++){g.beginPath();g.roundRect(-w/2+D*q/4+6,-w/2+D*q/4+6,w-D*q/2-12,w-D*q/2-12,12);pen('#ff9cc9',3)}g.restore();const c=w-2*D;if(z<1)for(let q=0;q<2;q++){const u=frac(s.t*.55+q/2),e=D*u;g.save();fade(b*(1-z)*sin(u*PI)*.9);g.beginPath();g.roundRect(-w/2+e,-w/2+e,w-2*e,w-2*e,14);pen('#fff',7);g.restore()}khoiTo(rr2(-c/2,-c/2,c,c,min(14,c*.2)),XANHT,8);if(i>0){eyes(0,-c*.08,c*.075,{gap:3.2,look:i===2&&z>.3?[.9*sin(s.t*1.6),-.3]:[-.5,0],mood:i===2?.9:.5});mouth(0,c*.17,c*.2,{smile:i===2?-.8:-.1})}else{eyes(0,-8,11,{gap:2.6,look:[.4,-.2]});mouth(0,24,22,{smile:1,open:n>0?.6:0})}done();if(i===0&&n>0){for(let q=0;q<6;q++)spark(x+120*cos(q*TAU/6+s.t),cy+120*sin(q*TAU/6+s.t),18*(.6+.4*sin(s.t*6+q)),'#fff')}}});
  // lưỡi dao quét
  if(a>-.35&&a<.4){const u=clamp((a+.35)/.6);dao(lerp(-300,2100,u),lerp(400,620,u),.1,2);line(120,cy,lerp(-100,1900,u),cy,'#ffffffcc',8)}
  // vạch đo bề dày viền: bằng nhau
  if(b>0&&z<1){const t0=(s.t-s.at('Cùng ngần ấy'))/max(.5,s.at('Nhưng khối càng nhỏ')-s.at('Cùng ngần ấy')-.5)*3,ho=clamp(t0,0,2.999),i=min(2,floor(ho)),u=smooth((ho-i)/.35),X=i?lerp(P[i-1]-A[i-1]/2,P[i]-A[i]/2,u):P[0]-A[0]/2,Y=(i?lerp(cy+A[i-1]*.0,cy,u):cy)+A[i]*.32-(i?170*sin(u*PI):0);g.save();fade(b*(1-z));at(X+D/2,Y);khoiTo(rr2(-D/2,-34,D,68,8),VANG,8);for(let q=1;q<4;q++)line(-D/2+q*D/4,-34,-D/2+q*D/4,-14,MUC,4);eyes(0,6,6,{gap:2.8,look:[0,-.4]});mouth(0,20,12,{smile:1});done();g.restore();for(let q=0;q<3;q++)if(t0>q+.4||(q===0&&t0>.2))ring(P[q]-A[q]/2+D/2,cy-A[q]/2-40,22,'#fff',6),line(P[q]-A[q]/2+D/2-10,cy-A[q]/2-40,P[q]-A[q]/2+D/2-2,cy-A[q]/2-31,'#fff',6),line(P[q]-A[q]/2+D/2-2,cy-A[q]/2-31,P[q]-A[q]/2+D/2+12,cy-A[q]/2-50,'#fff',6)}tag(880,195,'ngấm sâu như nhau',{p:b*(1-clamp((n+.2)/.3)),size:58,b:HONGD});
  // phần đã ngấm: thanh theo thể tích
  const f=s.on('Nhưng khối càng nhỏ',1.1,-.1);if(f>0&&z<1){g.save();fade(1-z);[.98,.73,.55].forEach((r,i)=>{const x=P[i]-120;box(x,850,240,50,XANHT,25);box(x,850,max(50,240*r*f),50,HONGT,25);g.beginPath();g.roundRect(x,850,240,50,25);pen('#fff',6)});g.restore()}
  // chua đi bộ vào lõi khối to: đuối dần
  if(z>.2)for(let i=0;i<10;i++){const sd=i%4,u=clamp((lx+1.2)/2.4-rand(i)*.25),dd=lerp(-10,D+4,u),off=(rand(i*3)-.5)*380,W2=247;const X=1320+(sd===0?-W2+dd:sd===1?W2-dd:off),Y=cy+(sd===2?-W2+dd:sd===3?W2-dd:off);dot(X,Y,13,'#ffe04a');eyes(X,Y-2,4,{gap:2.6,look:[0,0],mood:.6});mouth(X,Y+6,7,{smile:-.3,open:.4})}done()},

'te-bao'(s){const m=smooth((s.t-.35)/1.3),o=s.on('Nhỏ để',1.6,.7,inOut);bg('#4a0f5e','#8a1f74','#d8466f');motes(26,{c:'#ffb8d8'});camera(lerp(960,960,o),540,lerp(1.5,1,o));
  const R=150,ds=[];for(let r=-2;r<=2;r++)for(let i=-4;i<=4;i++)ds.push([960+i*R*1.76+(abs(r)%2)*R*.88,520+r*R*1.52,r*10+i]);
  // mạch máu nhỏ chạy dưới cùng, đưa oxy tới
  const tb=(x,y,r,i,sq,k)=>{const n=40,pts=[];for(let q=0;q<n;q++){const a=q/n*TAU,C=cos(a),S=sin(a),p=lerp(8,2.4,sq),rr=pow(pow(abs(C),p)+pow(abs(S),p),-1/p)*r*(1+.02*sin(a*3+s.t*3+i)*sq);pts.push([x+C*rr,y+S*rr])}smoothPts(pts);g.save();const c=mix(HONGT,['#ff9ab0','#ffa98a','#ff86b4'][abs(i)%3],sq);fill(dark(c,.24));g.clip();const p2=pts.map(([a,b])=>[x+(a-x)*.94-r*.05,y+(b-y)*.94-r*.06]);smoothPts(p2);fill(c);oval(x-r*.4,y-r*.6,r*.3,r*.12,'#ffffff66',-.4);g.restore();const nr=lerp(r*.62,r*.34,sq);at(x+r*.1*sq,y+r*.3*sq,0,1);khoiTo(rr2(-nr,-nr*.9,nr*2,nr*1.8,lerp(10,nr*.9,sq)),mix(XANHT,'#7a3fc0',sq),8);done()};
  const chuyen=o>.6?s.t:0;ds.forEach(([x,y,i])=>{const giua=x===960&&y===520,dd=hypot(x-960,y-520)/900,k=giua?1:outBack(clamp((o-dd*.6)/.4));if(k<=0)return;tb(x,y,R*.92*k*(giua?lerp(1.25,1,o):1),i,giua?m:1,k);if(k>.7){eyes(x-6,y-R*.3,R*.11,{gap:3,look:giua&&o<.4?[.2,.1]:[.7*cos(s.t*1.5+i),.4*sin(s.t*1.2+i)],shut:blink(s.t,i)});mouth(x-6,y-R*.04,R*.26,{smile:1,open:.2+.25*sin(s.t*3+i)})}});
  // hạt oxy chuyền tay
  if(o>.5)for(let r=-2;r<=2;r++)for(let q=0;q<3;q++){const L=9,u=((s.t*1.15+q*3+r*.7)%L+L)%L,i=floor(u),fz=smooth(u-i),x=960+(i+fz-4.5)*R*1.76+(abs(r)%2)*R*.88,y=520+r*R*1.52+R*.62-70*sin(fz*PI);g.save();fade((o-.5)*2);glow(x,y,60,'#fff0b0',.6);dot(x-13,y,20,'#fff');dot(x+13,y,20,'#fff');dot(x-13,y,14,'#ff3b4f');dot(x+13,y,14,'#ff3b4f');g.restore()}
  if(o<.5)for(let i=0;i<8;i++){const u=frac(s.t*.45+i/8),a=i*TAU/8,rr=lerp(420,70,u);g.save();fade(sin(u*PI)*(1-o*2));const x=960+cos(a)*rr,y=520+sin(a)*rr*.9;dot(x-11,y,17,'#fff');dot(x+11,y,17,'#fff');dot(x-11,y,12,'#ff3b4f');dot(x+11,y,12,'#ff3b4f');g.restore()}done();vignette(.25,'#2a0636')},

'tra-kien'(s){const c=s.hit('cỡ cũ'),k=s.on('cỡ cũ',.9,.3,inOut),d=s.hit('không khí đặc'),n=s.hit('nước dính'),f=s.hit('còn ngã');bg('#122a78','#2a4fb0','#5f8fe0');
  const fl=smooth((s.t-s.at('cỡ cũ')-.3)/1.6);camera(lerp(960,1010,fl),lerp(540,560,fl),lerp(1,1.1,fl));
  // phòng nhìn từ sàn: cửa sổ trăng xa, chân bàn, máy như tháp
  for(let i=0;i<9;i++)box(-160+i*260,-100,12,900,'#1d3a90');dot(1500,200,170,'#0d1f5c');dot(1500,200,148,'#8fb8ff');dot(1540,170,56,'#fff6d0');box(1492,40,16,320,'#0d1f5c');box(1340,192,320,16,'#0d1f5c');for(const X of[1130,1790]){khoiTo(rr2(X,-100,70,880,8),'#0f2468',12)}box(1040,-100,900,120,'#0f2468');
  box(-200,780,2400,500,'#1b2f7a');for(let i=-9;i<=9;i++)poly([[960+i*170,780],[960+i*170+84,780],[960+i*640+310,1260],[960+i*640,1260]],'#24409a');box(-200,780,2400,12,'#7fb0ff');
  // máy cao như tháp
  at(330,800,0,1.5);khoiTo(rr2(-330,-760,250,760,26),'#13a893',22);for(let i=0;i<7;i++){dot(-290,-700+i*96,15,frac(s.t+i/7)<.5?'#fff3a8':'#ff9a2e');box(-250,-712+i*96,140,22,'#0a6470',8)}curve(-200,-760,-120,-980,130,-900,'#0a6470',60);curve(-200,-760,-120,-980,130,-900,'#13a893',40);done();khoiTo('M120 700V800Q120 850 560 860Q1000 850 1000 800V700Z',HONG,22);oval(560,700,440,70,'#ff8db1');oval(560,696,400,56,HONGD);for(let i=0;i<9;i++){const a=PI*(i+.5)/9;dot(560-cos(a)*424,752+sin(a)*52,17,frac(s.t*1.4+i/9)<.5?'#fff3a8':'#ffb52e')}
  const bm=1-smooth((c-.7)/.5);if(bm>0){poly([[430,-60],[690,-60],[940,700],[180,700]],vgrad(0,700,alpha('#fff4a3',.75*bm),alpha('#fff4a3',.2*bm)));for(let i=0;i<5;i++){const u=frac(i/5+s.t*1.4);g.save();fade(bm*(1-u));g.beginPath();g.ellipse(560,lerp(0,690,u),lerp(150,370,u),lerp(26,56,u),0,0,TAU);pen('#fff',8);g.restore()}}
  // hạt bụi trôi như bóng bay
  for(let i=0;i<11;i++){const z=.5+.9*rand(i),x=((rand(i*3)*2200+s.t*26*z)%2200)-120,y=130+rand(i*5)*560+30*sin(s.t*.8+i),r=(30+34*rand(i+2))*z*lerp(.45,1,fl);g.save();fade(.9);const cc=['#b9c4ea','#d9c2e6','#cfd8e8'][i%3];fade(.8);for(let q=0;q<4;q++){const a=q*1.7+i;dot(x+cos(a)*r*.42,y+sin(a)*r*.3,r*(.5+.2*rand(q+i)),mix(cc,'#8fa0d8',q*.12))}for(let q=0;q<5;q++){const a=q*1.31+i*2,w=r*(.7+.5*rand(q*3+i));curve(x-cos(a)*w,y-sin(a)*w*.7,x+cos(a+1.6)*w*1.1,y+sin(a+1.6)*w,x+cos(a+.4)*w*1.25,y+sin(a+.4)*w,q%2?'#eef2ff':'#7f90cc',3.5)}g.restore()}
  // giọt nước tròn cạnh kiến
  const wx=1370,wy=990;giot(wx,wy,165,{w:.02+.05*bump(n,-.1,.1,.6,1.6),c:'#4fd3ff',trong(){eyes(wx-20,wy-170,20,{gap:3,look:[-.7,.1]});mouth(wx-20,wy-120,44,{smile:.8})}});
  // kiến: to rồi nhỏ, bơi trong không khí, chạm nước, ngã
  const K=lerp(1.35,.62,k),air=clamp((s.t-s.at('cỡ cũ')-.7)/max(.6,s.at('nước dính')-s.at('cỡ cũ')-.9)),x0=560,x1=1080,land=air>=1;
  if(f<-.35){const x=lerp(x0,x1,smooth(air)),y=air<=0?694:lerp(694,1000,air*air*.35+air*.65)-190*sin(air*PI)*(1-air*.4);if(!land&&air>0){for(let i=0;i<4;i++){g.save();fade(.5);const u=frac(s.t*.8+i/4);curve(x-130+i*80,y-160-60*u,x-150+i*80+30*sin(s.t*4+i),y-220-60*u,x-120+i*80,y-280-60*u,'#dfe9ff',8);g.restore()}}
    const dinh=n>-.1;kien(x,y+(land?0:-0),K,{swim:air>0&&!land?1:0,shadow:air>0&&!land?0:1,rot:air>0&&!land?.14*sin(s.t*2.4):0,look:dinh?[.8,.2]:[.4,.4],smile:.8,open:.3,mood:dinh?.5:0,arms:dinh&&land?[[300,-150+14*sin(s.t*11)],[330,-90+14*sin(s.t*11)]]:undefined});if(dinh&&land)for(const q of[0,1])curve(x+K*(300+30*q),y+K*(-150+60*q),lerp(x+200,wx-150,.6),wy-150+40*q,wx-130,wy-150+60*q,'#9fecff',16-4*q)}
  else{const u=clamp((f+.35)/.9),y=1000-250*sin(u*PI),r=-TAU*smooth(u);at(lerp(x1,860,u),y-60,r);kien(0,60,K,{swim:u<1?1:0,shadow:u<1?0:1,look:[.3,-.2],smile:1,open:u<1?.8:.4,flat:u>=1?.25*exp(-(f-.55)*5):0});done();if(f>.55)bui(860,1000,f-.55,{r:120,c:'#a9bdf5'})}
  // hạt cát, sợi chỉ tiền cảnh
  done();at(40,1100,.2);khoiTo(rr2(-140,-230,330,300,70),'#0d1f5c',20);done();curve(1500,1100,1720,960,1960,1010,'#ff7fa8',26);curve(1500,1096,1720,954,1960,1004,'#ffb8d0',8)},

'hai-hanh-tinh'(s){const k=s.on('hai hành tinh',1.3,.55,inOut);bg('#ff9a6a','#ff6f8f','#7a3fb0');g.save();fade(k);bg('#0f1c55','#3a2a8c','#8a3fa0');stars({n:130,a:.9,seed:4});g.restore();if(k<1){g.save();fade(1-k);sun(1500,260,110,{halo:2});clouds(5,{c:'#ffd9c0',y0:80,y1:330,s:1});hills(900,'#8a2f7a',{amp:50,seed:2});g.restore()}
  // quỹ đạo
  if(k>.3){g.save();fade((k-.3)*1.4);g.setLineDash([22,20]);g.lineDashOffset=-s.t*60;g.beginPath();g.ellipse(960,560,640,330,-.12,0,TAU);pen('#ffe0a0',6);g.setLineDash([]);g.restore()}
  // voi: con mắt khổng lồ thu lại thành hành tinh
  const vx=lerp(470,560,k),vy=lerp(560,650,k)+14*sin(s.t*1.2),R=lerp(980,270,k);glow(vx,vy,R*1.4,'#7ff0dd',.35*k);dot(vx,vy,R,'#1c8f86');clip(()=>g.arc(vx,vy,R,0,TAU),()=>{dot(vx-R*.08,vy-R*.1,R*.97,'#2cc0ae');for(let i=0;i<14;i++){const a=rand(i)*TAU,q=R*(.62+.35*rand(i+3));g.beginPath();g.ellipse(vx+cos(a)*q,vy+sin(a)*q,R*.13,R*.05,a+1.2,.2,PI);pen('#1c8f86',max(3,R*.012))}for(let i=0;i<4;i++){g.beginPath();g.ellipse(vx,vy,R*(.46+i*.07),R*(.40+i*.07),0,3.5,5.9);pen(i?'#22a698':'#17766f',R*.022)}});
  const er=R*.36,lx=er*.36*lerp(1,.9*cos(s.t*1.4),k);oval(vx,vy+R*.02,er*1.12,er*1.06,'#17766f');dot(vx,vy,er,'#fff');dot(vx+lx,vy+er*.08,er*.62,'#7a3f1e');dot(vx+lx,vy+er*.08,er*.4,MUC);dot(vx+lx-er*.2,vy-er*.14,er*.17,'#fff');dot(vx+lx+er*.18,vy+er*.26,er*.08,'#ffffffaa');const nh=blink(s.t,3);for(let i=0;i<5;i++){const a=-2.5+i*.45;curve(vx+cos(a)*er*1.1,vy+sin(a)*er*1.1,vx+cos(a)*er*1.35,vy+sin(a)*er*1.35,vx+cos(a-.08)*er*1.52,vy+sin(a-.08)*er*1.52,MUC,max(5,er*.05))}
  if(k>.5){const q=outBack((k-.5)*2);at(vx,vy-R*.95,0,q);voi(0,0,.42,{shadow:0,nom:0,look:[.8,.1],smile:1,tai:.4});done()}
  // kiến trên ngọn cỏ, rồi trên hành tinh giọt nước
  const kx=lerp(1390,1420,k),ky=lerp(470,430,k)+12*sin(s.t*1.5+1);if(k<1){g.save();fade(1-k);g.beginPath();g.moveTo(1500,1140);g.quadraticCurveTo(1560,700,kx-130,ky+6);g.quadraticCurveTo(1480,740,1420,1140);fill('#2fa56a');curve(1460,1140,1510,720,kx-110,ky+14,'#7fe08a',8);for(let i=0;i<5;i++)curve(1620+i*70,1140,1640+i*66,960,1690+i*74+16*sin(s.t+i),820+30*i,'#1f7f5a',26);g.restore()}
  if(k>0){const r=150*outBack(k);glow(kx,ky+150,r*1.5,'#8fe9ff',.4);dot(kx,ky+r,r,'#1f7fd0');clip(()=>g.arc(kx,ky+r,r,0,TAU),()=>{dot(kx-r*.1,ky+r*.88,r*.95,'#3fb8f5');oval(kx-r*.4,ky+r*.5,r*.3,r*.15,'#ffffffbb',-.6);curve(kx-r,ky+r*1.4,kx,ky+r*1.7,kx+r,ky+r*1.2,'#bff3ff',9)})}
  kien(kx,ky+4,lerp(.62,.5,k),{dir:-1,look:[.8,.1],smile:.9,open:.3+.3*k,mood:.2*(1-k),shadow:0});if(k>.6){spark(960,240,26*sin((k-.6)*4),'#fff');spark(1130,760,20,'#ffe27a',s.t)}},

ket(s){const g1=s.on('gạch dòng',.8,.25,x=>clamp(x)),w=s.on('kiến khỏe',1.5,.5,x=>clamp(x)),x2=s.on('Rồi con kiến',1,.55,inOut),nh=s.on('nhấc viên đường',.5,.25),di=smooth((s.t-s.at('nhấc viên đường')-.6)/max(1,s.d-.6-s.at('nhấc viên đường')-.6)),nha=s.on('đi về nhà',1,.1,inOut);
  if(x2>0){bg('#ff9a52','#ffb866','#ffd489');for(let i=0;i<9;i++)box(-60+i*240,-20,120,900,'#ffffff10');const LX=250,LY=700;camera(960,540,lerp(1.08,1,x2));glow(500,540,1000,'#fff3b0',.75);
    // bóng trên tường: kiến to bằng con voi, đội cả căn nhà
    const kx=lerp(700,1500,di),ky=862,SX=lerp(820,980,di),SY=868,b=.03*sin(s.t*7)*(di>0&&di<1?1:0),Bg=bong(()=>{at(SX,SY,b*.5);kien(0,0,1.32,{walk:di>0&&di<1?1.1:0,shadow:0,smile:.6,arms:undefined});const up=lerp(120,0,nh);if(nha<1){at(50,-250+up,0,lerp(1,.3,nha),lerp(1,.6,nha));khoi(0,0,170,{hat:0});done()}if(nha>0){at(0,-292,.02*sin(s.t*5),1);xeTai(60,0,.86*nha,{shadow:0});nhaOng(0,-196*nha,.62*outBack(nha),{shadow:0});done()}done()},'#a83a5e');g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.62*x2;g.drawImage(Bg,0,0);g.restore();
    // mặt bàn
    box(-200,850,2400,400,'#d97a44');box(-200,850,2400,16,'#ffb36b');for(let i=0;i<5;i++)curve(-100,900+i*40,900,888+i*46,2020,906+i*40,'#c4662f',6);
    // đèn bàn hắt sáng
    softShadow(170,1000,170,22,.5);khoiTo(rr2(60,960,220,36,18),NGOCD,8);line(170,960,110,720,NGOCD,24);line(110,720,230,590,NGOCD,24);dot(110,720,22,VANG);at(250,590,.55);khoiTo('M-60-70Q0-110 60-70L110 60H-110Z',NGOC,14);oval(0,60,110,22,'#fffbe0');done();g.save();fade(.22);poly([[190,690],[350,600],[1920,150],[1920,1000],[420,1000]],'#fff6b0');g.restore();
    // chậu cây có cửa tổ kiến
    at(1700,1010);leafy(0,-230,1.0,0,{a:'#0f8c80',b:'#2fbf71',n:9});khoiTo('M-170-250H170L130 0H-130Z','#ff6f5a',18);box(-190,-280,380,54,'#ff8a70',12);dot(-60,-60,50,'#5a1430');box(-110,-60,100,60,'#5a1430');glow(-60,-50,90,'#ffd98a',.9);dot(-60,-60,34,'#ffcf5a');box(-94,-60,68,60,'#ffcf5a');if(di>.85)for(const q of[0,1])kien(-88+q*50,0,.075,{dir:-1,shadow:0,open:.6,smile:1});done();
    // kiến thật bé tí với viên đường
    const ax=lerp(620,1500,di),ay=1022;softShadow(ax,ay+3,60,9,.5);kien(ax,ay,.25,{hd:0,walk:di>0&&di<1?2:0,shadow:0,smile:.9,load(){const u=lerp(226,0,1);khoi(50,-226+lerp(190,0,nh),130,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0})}});for(const X of[520,455,480])khoi(X,X===480?985:1016,24,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0});done();vignette(.22,'#5a1a30')}
  if(x2<1){g.save();g.beginPath();g.rect(0,H*x2,W,H);g.clip();g.translate(0,H*x2);bg('#6a2f9c','#c2457f','#ff8a5c');glow(960,480,1000,'#ffd98a',.45);for(let i=0;i<9;i++)box(-100,i*140-30,2200,66,'#ffffff0a');camera(960,545,lerp(1.1,1.02,smooth(s.t/2)),.01);
    soTay(960,570,1.3,{rot:-.012,trai(){text(0,-236,'DỰ ĐOÁN',42,{c:NGOCD,w:900});kien(-26,150,.62,{smile:g1>.3?-.2:1,mood:g1>.3?.6:0,look:[.4,-.4],shadow:0,load(){xeTai(100,-226,.92,{shadow:0,rot:-.05,eyeL:[0,.7]})}});const a1=clamp(g1*2),a2=clamp(g1*2-1);if(a1>0)line(-210,-150,lerp(-210,210,a1),lerp(-150,190,a1),HONG,20);if(a2>0)line(210,-150,lerp(210,-210,a2),lerp(-150,190,a2),HONG,20)},
      phai(){g.save();g.beginPath();g.rect(-250,-290,500*clamp(w*2.2),150);g.rect(-250,-140,500*clamp(w*2.2-1.1),130);g.clip();const xong=w>=1&&x2<.05;if(w>0){text(0,-212,'KIẾN KHỎE',66,{c:HONGD,w:900,qa:xong});text(0,-90,'VÌ KIẾN NHỎ',62,{c:MUC,w:900,qa:xong})}g.restore();const q=clamp((w-.7)/.3);if(q>0){at(0,190,0,outBack(q));kien(-10,0,.5,{shadow:0,smile:1,load(){khoi(50,-226,150,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0})}});done()}}});
    const a1=clamp(g1*2),a2=clamp(g1*2-1),gx=960-266*1.3,gy=565,W1=w>0&&w<1?(w<.5?[lerp(1010,1510,w*2.0),300+16*sin(s.t*22)]:[lerp(1010,1510,(w-.5)*2),460+16*sin(s.t*22)]):null,tp=W1||(g1<=0?[640,420]:g1<1?(a2>0?[lerp(gx+273,gx-273,a2),lerp(gy-195,gy+247,a2)]:[lerp(gx-273,gx+273,a1),lerp(gy-195,gy+247,a1)]):[1380+20*sin(s.t*2),760]);const dx=tp[0]+215,dy=tp[1]-40;butChi(tp[0],tp[1],1.15,1.05);dom(dx+30,dy+10,1.15,{look:[-.5,.5],smile:1,open:w>=1?.6:.15,mood:0,glow:.8,lh:tayDom(dx+30,dy+10,1.15,tp[0]+150,tp[1]-86)});done();g.restore()}}
});

})();
