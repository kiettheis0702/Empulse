// Lõi "sân khấu giấy bìa": mọi mảng là giấy cắt có vân + bóng đổ cùng một hướng sáng (trên-trái).
// Khớp IK người que kế thừa bản trước (ý tưởng: claude-animation-skills, stickman-motion — MIT).
const W=1080,H=1920,FPS=30,TAU=Math.PI*2,CX=540,GY=1370;
const INK='#2B211D',CREAM='#F7EBD3',PAPER='#FFF9EC',KR='#C99B65',KR2='#A87A45',OR='#FF9417',OR2='#D9640F',YE='#FFC845',BL='#2F7FC4',BL2='#1D5488',SKY='#9AD0EA',RED='#C9452E',RED2='#94301F',GR='#2D6C4B',GR2='#1D4B34',LF='#7BB05B',PK='#F4AE93',WOOD='#E2B77E',DIM='#9B8468';
const cv=document.getElementById('c');let g=cv.getContext('2d');const mainG=g;let T=0;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>[lp(a[0],b[0],k),lp(a[1],b[1],k)];
const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eo=k=>1-Math.pow(1-k,3),ei=k=>k*k*k,lin=k=>k;
const back=k=>{const c=1.8;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const K=(t0,d=.4,e=eio)=>e(cl((T-t0)/d));
const pop=(t0,d=.36)=>T<t0?0:back(cl((T-t0)/d));
const spr=(t0,w=16,z=.38)=>{const u=T-t0;if(u<=0)return 0;const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*u)*(Math.cos(wd*u)+z*w/wd*Math.sin(wd*u))};
const kick=(t0,w=30,d=7)=>{const u=T-t0;return u<0?0:Math.exp(-d*u)*Math.sin(w*u)};
const kf=(ks,t=T)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const a=ks[i-1],b=ks[i],k=(b[2]||eio)(cl((t-a[0])/(b[0]-a[0]||1e-6)));return Array.isArray(a[1])?a[1].map((v,j)=>lp(v,b[1][j],k)):lp(a[1],b[1],k)}return ks[ks.length-1][1]};
const hash=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};

// ---------- vân giấy (lặp được) ----------
const wn=(s,x,y,px,py)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(p,q)=>hash(s,(p%px+px)%px,(q%py+py)%py);return lp(lp(h(i,j),h(i+1,j),a),lp(h(i,j+1),h(i+1,j+1),a),b)*2-1};
function tile(fn,fib){const n=512,c=new OffscreenCanvas(n,n),q=c.getContext('2d'),im=q.createImageData(n,n),d=im.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=fn(x,y,n),i=(y*n+x)*4,s=v>0?255:0;d[i]=s?255:60;d[i+1]=s?250:26;d[i+2]=s?235:4;d[i+3]=Math.min(255,Math.abs(v)*255)}
  q.putImageData(im,0,0);if(fib)fib(q,n);return mainG.createPattern(c,'repeat')}
const fibres=(k,a,len)=>(q,n)=>{for(let i=0;i<k;i++){const x=hash(i,1)*n,y=hash(i,2)*n,r=hash(i,3)*TAU,l=len*(.4+hash(i,4));q.strokeStyle=hash(i,5)>.5?`rgba(255,255,255,${a})`:`rgba(70,32,6,${a})`;q.lineWidth=1+hash(i,6);for(const ox of[-n,0,n])for(const oy of[-n,0,n]){q.beginPath();q.moveTo(x+ox,y+oy);q.quadraticCurveTo(x+ox+Math.cos(r)*l*.5+5,y+oy+Math.sin(r)*l*.5-4,x+ox+Math.cos(r)*l,y+oy+Math.sin(r)*l);q.stroke()}}};
const TEX={
  p:tile((x,y,n)=>(hash(x,y,5)-.5)*.085+wn(1,x/4,y/4,n/4,n/4)*.03+wn(2,x/32,y/32,n/32,n/32)*.035,fibres(70,.09,22)),
  k:tile((x,y,n)=>(hash(x,y,6)-.5)*.13+wn(3,x/32,y/2,n/32,n/2)*.075+wn(4,x/64,y/64,n/64,n/64)*.06,fibres(230,.17,18)),
  w:tile((x,y,n)=>(hash(x,y,7)-.5)*.05+wn(5,x/128,y/4+wn(8,x/64,y/64,8,8)*1.2,n/128,n/4)*.15)};

// ---------- giấy ----------
const pth=(P,close=true)=>{if(P instanceof Path2D)return P;const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(close)p.closePath();return p};
const shadow=(e,a=.36)=>{g.shadowColor=`rgba(52,22,4,${a})`;g.shadowBlur=e*1.5+1;g.shadowOffsetX=e*.5;g.shadowOffsetY=e*.95};
// fill, e: độ cao so với lớp dưới (bóng), t: vân p|k|w, rim: mép sáng, a
function pa(P,o={}){const p=pth(P);g.save();if(o.a!=null)g.globalAlpha*=cl(o.a);const e=o.e==null?7:o.e;if(e)shadow(e,o.sa);
  g.fillStyle=o.fill||PAPER;g.fill(p);g.shadowColor='rgba(0,0,0,0)';if(o.t!==0){g.fillStyle=TEX[o.t||'p'];g.fill(p)}
  if(o.rim!==0){g.clip(p);g.lineJoin='round';g.lineWidth=o.rim||3.2;g.translate(1,1.4);g.strokeStyle='rgba(255,255,255,.42)';g.stroke(p);g.translate(-2.4,-3.2);g.strokeStyle='rgba(70,26,0,.2)';g.stroke(p)}
  g.restore()}
function rr(x,y,w,h,r=8){r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);const P=[],q=(cx,cy,a)=>{for(let i=0;i<=5;i++){const b=a+i/5*Math.PI/2;P.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r])}};q(x+w-r,y+r,-Math.PI/2);q(x+w-r,y+h-r,0);q(x+r,y+h-r,Math.PI/2);q(x+r,y+r,Math.PI);return P}
// hình chữ nhật cắt tay: cạnh hơi xiên
const cut=(x,y,w,h,j=5,s=1)=>{const d=i=>(hash(s,i,w|0)-.5)*2*j;return[[x+d(1),y+d(2)],[x+w*.52,y+d(9)*.5],[x+w+d(3),y+d(4)],[x+w+d(5),y+h+d(6)],[x+w*.45,y+h+d(10)*.5],[x+d(7),y+h+d(8)]]};
const box=(x,y,w,h,r,o)=>pa(rr(x,y,w,h,r),o),card=(x,y,w,h,o={})=>pa(cut(x,y,w,h,o.j,o.sd||1),o);
const arcP=(x,y,rx,ry,a0,a1,n=40)=>{const P=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry])}return P};
const disc=(x,y,r,n=26)=>arcP(x,y,r,r,-1.5,-1.5+TAU*(1-1/n),n-1);
const circ=(x,y,r,o)=>pa(disc(x,y,r,o&&o.n||Math.max(18,Math.min(46,r/4|0))),o);
function crv(p,n=10){const R=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;R.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}R.push(p[p.length-1]);return R}
const quad=(a,c,b,n=16)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;P.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return P};
// nét bút dạ / dây: c,w,e (bóng),dash,a,p
function st(P,o={}){if(o.p!=null&&o.p<=0)return;g.save();if(o.a!=null)g.globalAlpha*=cl(o.a);g.lineCap=o.cap||'round';g.lineJoin='round';if(o.e)shadow(o.e,o.sa);g.strokeStyle=o.c||INK;g.lineWidth=o.w||6;
  if(o.p!=null&&o.p<1){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);let r=L*o.p,Q=[P[0]];for(let i=1;i<P.length&&r>0;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);Q.push(mix(P[i-1],P[i],Math.min(1,r/(l||1))));r-=l}P=Q}
  if(o.dash)g.setLineDash(o.dash);if(o.off)g.lineDashOffset=o.off;g.stroke(pth(P,!!o.close));g.restore()}
const ln=(a,b,c,d,o)=>st([[a,b],[c,d]],o),cur=(p,o)=>st(crv(p),o);
const thread=(P,o={})=>{const w=o.w||6,c=o.c||'#F3E2BE';st(P,{c:shade(c,-.42),w:w+2,e:o.e==null?5:o.e});st(P,{c,w:w-1,dash:[7,4],cap:'butt'})};
const stitch=(P,c='#FFF3D6',o={})=>st(P,{c,w:o.w||4,dash:o.dash||[13,10],e:1.5,close:o.close,a:o.a});
function at(x,y,k,r,fn){if(k===0)return;g.save();g.translate(x,y);if(r)g.rotate(r);if(Array.isArray(k))g.scale(k[0]||1e-3,k[1]||1e-3);else if(k!==1)g.scale(k,k);fn();g.restore()}
const al=(a,fn)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);fn();g.restore()};
function tx(s,x,y,z,o={}){const a=o.a==null?1:o.a;if(a<=0)return;g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.globalAlpha*=cl(a);g.font=`${z}px ${o.f||'Hand'}`;g.textAlign=o.al||'center';g.textBaseline='middle';g.fillStyle=o.c||INK;if((o.f||'Hand')==='Hand'){g.strokeStyle=o.c||INK;g.lineWidth=z*.035;g.lineJoin='round';g.strokeText(s,0,0)}g.fillText(s,0,0);g.restore()}
// chữ cắt giấy: viền trắng dày + bóng
function ctx_(s,x,y,z,o={}){g.save();g.translate(x,y);if(o.r)g.rotate(o.r);if(o.a!=null)g.globalAlpha*=o.a;g.font=`${z}px Blk`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';shadow(o.e||9);g.strokeStyle=o.b||PAPER;g.lineWidth=z*(o.bw||.24);g.strokeText(s,0,0);g.shadowColor='rgba(0,0,0,0)';g.fillStyle=o.c||RED;g.fillText(s,0,0);g.fillStyle=TEX.p;g.fillText(s,0,0);g.restore()}
const tw=(s,z,f='Hand')=>{g.save();g.font=`${z}px ${f}`;const w=g.measureText(s).width;g.restore();return w};
// nhãn giấy có chữ
function lab(s,x,y,z,o={}){const f=o.f||'Blk',w=(o.w||tw(s,z,f)+z*.9),h=o.h||z*1.5;at(x,y,o.k==null?1:o.k,o.r||0,()=>{pa(cut(-w/2,-h/2,w,h,3,s.length),{fill:o.bg||CREAM,e:o.e==null?7:o.e,t:o.t});if(o.st)stitch(rr(-w/2+8,-h/2+8,w-16,h-16,4),o.st,{w:3,dash:[9,7],close:true});tx(s,0,z*.05,z,{f,c:o.c||INK})})}
function glow(x,y,r,c,a){g.save();const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha*=cl(a);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
// phông tĩnh: vẽ một lần (tràn 80px quanh khung)
const BGC={};function still(key,fn){if(!BGC[key]){const c=new OffscreenCanvas(W+160,H+160),o=g;g=c.getContext('2d');g.translate(80,80);fn();g=o;BGC[key]=c}g.drawImage(BGC[key],-80,-80)}
const sheet=(c,o={})=>pa([[-90,-90],[W+90,-90],[W+90,H+90],[-90,H+90]],{fill:c,e:0,rim:0,...o});
const light=(a=.3)=>{const q=g.createRadialGradient(330,560,80,480,860,1250);q.addColorStop(0,`rgba(255,246,214,${a})`);q.addColorStop(.5,'rgba(255,240,200,0)');q.addColorStop(1,`rgba(40,12,0,${a})`);g.fillStyle=q;g.fillRect(-90,-90,W+180,H+180)};

// ---------- người que: thân nét bìa đen có bóng, đầu giấy tròn, mũ + balo giấy ----------
function ik(a,b,l1,l2,pref){const dx=b[0]-a[0],dy=b[1]-a[1],d0=Math.hypot(dx,dy)||1,d=cl(d0,Math.abs(l1-l2)+1,l1+l2-.5),th=Math.atan2(dy,dx),of=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  const m=s=>[a[0]+l1*Math.cos(th+s*of),a[1]+l1*Math.sin(th+s*of)];let u=m(1),v=m(-1);return[pref(u)>=pref(v)?u:v,[a[0]+Math.cos(th)*d,a[1]+Math.sin(th)*d]]}
const limb=(a,j,b,o)=>{const m=mix(a,b,.5),c=mix(m,[2*j[0]-m[0],2*j[1]-m[1]],.86),P=quad(a,c,b);st(P,o);g.save();g.translate(-o.w*.16,-o.w*.2);st(P,{c:'rgba(255,240,220,.2)',w:o.w*.22});g.restore()};
const brad=(x,y,r)=>{g.save();shadow(2.5,.5);const q=g.createRadialGradient(x-r*.4,y-r*.5,r*.1,x,y,r);q.addColorStop(0,'#FFF2B8');q.addColorStop(.5,'#E9B23C');q.addColorStop(1,'#9A6412');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()};
// hands/feet: [dx,dy] tương đối (vai / gốc chân, theo hướng mặt) hoặc {w:[x,y]} toạ độ sân khấu
function fig(o){
  const s=o.s||1,f=o.f==null?1:o.f,wd=(o.w||14)*Math.pow(s,.8),br=Math.sin(T*2.4+(o.x||0))*2.2*s;
  const LEG=122*s,ARM=100*s*(o.arm||1),TOR=168*s,R=70*s,hip=o.hip||[o.x,o.y-(240-(o.cr||0))*s+br],le=(o.lean||0)*f;
  const sh=[hip[0]+Math.sin(le)*TOR,hip[1]-Math.cos(le)*TOR],na=le+(o.nod||0)*f,hd=[sh[0]+Math.sin(na)*(R+10*s),sh[1]-Math.cos(na)*(R+10*s)];
  const sp=[lp(hip[0],sh[0],.9),lp(hip[1],sh[1],.9)],res=(v,b)=>v.w?v.w:[b[0]+v[0]*s*f,b[1]+v[1]*s],lo={c:INK,w:wd,e:5*s+1};
  const H_=o.hands||[[-34,168],[36,164]],F_=o.feet||[[-30,0],[30,0]],gr=[o.x==null?hip[0]:o.x,o.y==null?hip[1]+240*s:o.y],pf=o.el||[0,0];
  if(o.y!=null&&o.sh!==0){g.save();g.fillStyle='rgba(52,22,4,.22)';g.beginPath();g.ellipse(o.x+16*s,o.y+7*s,82*s,13*s,0,0,TAU);g.fill();g.restore()}
  const hs=[0,1].map(i=>ik(sp,res(H_[i],sp),ARM,ARM,p=>pf[i]?pf[i]*f*p[0]:p[1]-(i?-1:1)*f*p[0]*.35));
  const fs=[0,1].map(i=>ik(hip,res(F_[i],gr),LEG,LEG,p=>f*p[0]*(o.kn?o.kn[i]:1)));
  if(o.pack!==false&&(o.who==='10')){const c=[lp(sh[0],hip[0],.45)-f*42*s,lp(sh[1],hip[1],.45)];at(c[0],c[1],[s*f,s],le,()=>{box(-14,-82,26,30,12,{fill:OR2,e:3});box(-44,-68,84,136,26,{fill:OR,e:7});box(-32,-2,56,54,12,{fill:shade(OR,-.13),e:3});stitch([[-26,12],[18,12]],'#FFE9C2',{w:3,dash:[7,6]});stitch(rr(-37,-61,70,122,20),'#FFE0AE',{w:2.6,dash:[8,7],close:true})})}
  limb(sp,hs[0][0],hs[0][1],lo);
  for(const i of[0,1]){limb(hip,fs[i][0],fs[i][1],lo);const e=fs[i][1];at(e[0],e[1],[s*f,s],0,()=>pa(crv([[-13,2],[-12,-12],[4,-15],[24,-7],[32,2],[-13,2]],5),{fill:o.shoe||(o.who==='10'?OR2:INK),e:3,rim:2}))}
  const bow=(o.bow||0)*s*f;st(quad(sh,[lp(sh[0],hip[0],.5)-bow,lp(sh[1],hip[1],.5)],hip),lo);
  if(o.pack!==false&&o.who==='10')st(quad([sh[0]-f*4*s,sh[1]+12*s],[sh[0]+f*26*s,lp(sh[1],hip[1],.35)],[lp(sh[0],hip[0],.62)-f*4*s,lp(sh[1],hip[1],.62)]),{c:OR2,w:9*s,e:2});
  if(o.mid)o.mid({sh,hip,hd,hands:hs.map(h=>h[1]),R});
  const late=()=>{limb(sp,hs[1][0],hs[1][1],lo);for(const h of hs)pa(disc(h[1][0],h[1][1],11*s,14),{fill:INK,e:3,rim:0,t:0})};
  if(!o.over)late();head(hd,R,f,na+(o.tilt||0)*f,o);if(o.over)late();
  brad(sp[0],sp[1],6.2*s);
  return{sh,hip,hd,R,hands:hs.map(h=>h[1]),feet:fs.map(h=>h[1])}}

const HAIR={a:BL,b:GR,c:RED,d:'#8A5A9E'};
function head(c,R,f,r,o){const w=R*.115;
  at(c[0],c[1],[f,1],r*f,()=>{const wh=o.who;
    if(wh==='b')for(const d of[-1,1])pa(crv([[d*R*.86,-R*.2],[d*R*1.35,-R*.35],[d*R*1.5,R*.15],[d*R*1.2,R*.42],[d*R*.86,-R*.2]],6),{fill:'#5B3A26',e:4});
    circ(0,0,R,{fill:o.skin||PAPER,e:Math.max(4,R*.1),n:40});
    face(R,w,o.e||'flat',o.look||[.3,0],o);
    if(wh==='10'&&o.cap!==0)cap10(R);
    else if(wh==='a'){pa([...arcP(0,-R*.02,R*1.06,R*1.1,Math.PI+.28,TAU-.28,20)],{fill:BL,e:5});box(-R*1.08,-R*.48,R*2.16,R*.3,R*.12,{fill:shade(BL,.35),e:4});circ(0,-R*1.18,R*.2,{fill:CREAM,e:4})}
    else if(wh==='b'){pa([...arcP(0,0,R*1.03,R*1.03,Math.PI+.1,TAU-.1,20),[R*.5,-R*.42],[0,-R*.62],[-R*.55,-R*.4]],{fill:'#5B3A26',e:4});for(const d of[-1,1])circ(d*R*.9,-R*.28,R*.13,{fill:RED,e:3})}
    else if(wh==='c'){pa([[-R*.92,-R*.38],[-R*1.02,-R*.95],[-R*.55,-R*.9],[-R*.35,-R*1.35],[0,-R*1.0],[R*.35,-R*1.38],[R*.5,-R*.92],[R*1.0,-R*.95],[R*.92,-R*.36],[R*.3,-R*.62],[-R*.3,-R*.56]],{fill:'#3E2A20',e:4})}
    else if(wh==='d'){pa([...arcP(0,0,R*1.02,R*1.02,Math.PI+.2,TAU-.2,20),[R*.2,-R*.45]],{fill:'#3E2A20',e:4});for(const q of[-.3,.3])st(disc(q*R+R*.12,R*.12,R*.25,22),{c:RED,w:w*.8,close:true})}
    if(o.sweat){const u=(T*1.3)%1;pa(crv([[R*.92,-R*.1+u*R*.5],[R*1.08,R*.18+u*R*.5],[R*.92,R*.28+u*R*.5],[R*.77,R*.18+u*R*.5],[R*.92,-R*.1+u*R*.5]],5),{fill:'#62B7E8',e:3,a:1-u*u})}})}
function cap10(R){ // mũ lưỡi trai giấy cam, gốc = tâm đầu
  const P=arcP(0,-R*.08,R*1.07,R*1.05,Math.PI+.1,TAU-.02,24);
  pa([...P,[R*1.02,-R*.22],[0,-R*.36],[-R*1.0,-R*.18]],{fill:OR,e:Math.max(4,R*.09)});
  stitch(quad([-R*.1,-R*1.1],[-R*.48,-R*.75],[-R*.45,-R*.34]),'#FFE3B5',{w:R*.045,dash:[R*.12,R*.09]});stitch(quad([R*.1,-R*1.1],[R*.5,-R*.75],[R*.45,-R*.33]),'#FFE3B5',{w:R*.045,dash:[R*.12,R*.09]});
  pa(crv([[R*.42,-R*.4],[R*1.0,-R*.44],[R*1.55,-R*.3],[R*1.82,-R*.08],[R*1.3,-R*.13],[R*.8,-R*.17],[R*.42,-R*.4]],7),{fill:OR2,e:Math.max(4,R*.09)});
  circ(0,-R*1.12,R*.09,{fill:OR2,e:2})}
function face(R,w,e,lk,o){
  const cx=lk[0]*R*.5,cy=R*(.16+lk[1]*.3),ex=R*.31,L=[cx-ex,cy],Q=[cx+ex,cy],m=[cx+R*.03,cy+R*.42],S={c:INK,w};
  const bl=(T+1.3+(o.seed||0))%2.9<.11,spot=(x,y,r)=>{g.beginPath();g.ellipse(x,y,r,r*1.2,0,0,TAU);g.fillStyle=INK;g.fill();g.beginPath();g.arc(x-r*.3,y-r*.45,r*.3,0,TAU);g.fillStyle='#fff';g.fill()},dot=p=>bl?ln(p[0]-R*.1,p[1],p[0]+R*.1,p[1],S):spot(p[0],p[1],R*.115);
  const shut=(p,d)=>cur([[p[0]-R*.15,p[1]],[p[0],p[1]+d*R*.13],[p[0]+R*.15,p[1]]],S);
  const wide=(p,k=1)=>{pa(disc(p[0],p[1],R*.22*k,24),{fill:'#fff',e:2.5,rim:0,t:0});st(disc(p[0],p[1],R*.22*k,24),{c:INK,w:w*.55,close:true});spot(p[0]+lk[0]*R*.08,p[1]+lk[1]*R*.08,R*.095)};
  const brow=(p,a,b)=>ln(p[0]-R*.17,p[1]-R*(.3+a),p[0]+R*.17,p[1]-R*(.3+b),S);
  const bag=p=>st(arcP(p[0],p[1]+R*.1,R*.15,R*.1,.4,Math.PI-.4,10),{c:DIM,w:w*.6});
  const mp=pts=>pts.map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),mo=(pts,x)=>st(crv(mp(pts)),{...S,...x}),blob=(pts,c=INK)=>{g.fillStyle=c;g.fill(pth(crv(mp(pts))))};
  if(o.blush!==0)for(const p of[L,Q]){g.fillStyle='rgba(240,120,84,.34)';g.beginPath();g.ellipse(p[0]+(p===L?-1:1)*R*.17,p[1]+R*.27,R*.13,R*.08,0,0,TAU);g.fill()}
  switch(e){
    case'smile':dot(L);dot(Q);mo([[-.24,-.04],[0,.1],[.24,-.04]]);break;
    case'happy':shut(L,-1);shut(Q,-1);blob([[-.27,-.08],[0,-.05],[.27,-.08],[.17,.18],[0,.25],[-.17,.18],[-.27,-.08]]);blob([[-.12,.17],[0,.1],[.12,.17],[0,.23],[-.12,.17]],'#E8654A');break;
    case'tired':for(const p of[L,Q]){ln(p[0]-R*.16,p[1]-R*.05,p[0]+R*.16,p[1]-R*.05,S);spot(p[0],p[1]+R*.03,R*.08);bag(p)}mo([[-.2,.08],[-.05,.0],[.08,.06],[.22,.0]]);break;
    case'worry':dot(L);dot(Q);brow(L,-.02,.12);brow(Q,.12,-.02);mo([[-.22,.06],[-.1,-.02],[.02,.06],[.12,-.02],[.24,.05]]);break;
    case'wow':wide(L);wide(Q);g.fillStyle=INK;g.beginPath();g.ellipse(m[0],m[1]+R*.05,R*.1,R*.14,0,0,TAU);g.fill();g.fillStyle='#E8654A';g.beginPath();g.ellipse(m[0],m[1]+R*.12,R*.06,R*.05,0,0,TAU);g.fill();break;
    case'panic':wide(L,1.15);wide(Q,1.15);pa(mp([[-.28,-.02],[.28,-.02],[.24,.22],[-.24,.22]]),{fill:'#fff',e:0,rim:0,t:0});st(mp([[-.28,-.02],[.28,-.02],[.24,.22],[-.24,.22]]),{...S,close:true,w:w*.8});mo([[-.24,.1],[.24,.1]],{w:w*.7});break;
    case'sleep':shut(L,1);shut(Q,1);blob([[-.07,.03],[0,-.05],[.07,.03],[0,.1],[-.07,.03]]);break;
    case'grit':shut(L,-.6);shut(Q,-.6);brow(L,.02,-.1);brow(Q,-.1,.02);pa(mp([[-.25,-.06],[.25,-.06],[.25,.13],[-.25,.13]]),{fill:'#fff',e:0,rim:0,t:0});st(mp([[-.25,-.06],[.25,-.06],[.25,.13],[-.25,.13]]),{...S,close:true,w:w*.8});for(const x of[-.08,.08])mo([[x,-.06],[x,.12]],{w:w*.7});break;
    case'smirk':dot(L);dot(Q);mo([[-.2,.03],[.04,.06],[.24,-.07]]);break;
    case'chill':shut(L,.8);shut(Q,.8);mo([[-.22,-.03],[0,.1],[.22,-.03]]);break;
    case'one':shut(L,-.7);dot(Q);mo([[-.15,.02],[.02,.06],[.2,.0]]);break;
    default:dot(L);dot(Q);mo([[-.2,.02],[.2,.02]])}}
const gait=(ph,st_=60,li=34)=>({feet:[[Math.sin(ph)*st_,-Math.max(0,Math.cos(ph))*li],[-Math.sin(ph)*st_,-Math.max(0,-Math.cos(ph))*li]],hands:[[-Math.sin(ph)*st_*1.1-6,150],[Math.sin(ph)*st_*1.1+16,146]],cr:4+Math.abs(Math.cos(ph))*-6+6});
const run=(ph,st_=104,li=84)=>{const q=Math.sin(ph);return{feet:[[q*st_,-Math.max(0,Math.cos(ph))*li],[-q*st_,-Math.max(0,-Math.cos(ph))*li]],hands:[[-q*92,88-q*26],[q*92+14,88+q*26]],cr:14-Math.abs(Math.cos(ph))*26,lean:.24}};
