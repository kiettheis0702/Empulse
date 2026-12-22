// Lõi nét vẽ tay. Ý tưởng khớp IK + cảnh theo mốc từ: claude-animation-skills (MIT, A. Novitckii);
// tư thế đặt tay/chân bằng đích: stickman-motion (MIT, ibstelix). Mã ở đây viết riêng cho video này.
const W=1080,H=1920,FPS=30,TAU=Math.PI*2;
// Hai thế giới: R = trang vở thật (giấy ô ly, bút bi), V = thế giới ảo (nét vẽ tay lệch hồng–lam kiểu kính 3D).
// Màu là biến, world('R'|'V') đổi cả bộ; mọi hàm vẽ đọc màu lúc gọi.
const PAL={R:{INK:'#1C2660',BG:'#FFFEFA',DIM:'#8D9ACB',BL:'#4C8DFF',BL2:'#2A55C8',RED:'#E8352F',GR:'#1E9E58',YE:'#FFDD3C',PK:'#FF9CC2'},
 V:{INK:'#F6EFFF',BG:'#25124F',DIM:'#8C6FD0',BL:'#3CCBFF',BL2:'#4B3BC9',RED:'#FF4B6B',GR:'#4FF0A6',YE:'#FFE14D',PK:'#FF4FA3'}};
let WD='R',INK,BG,DIM,BL,BL2,RED,GR,YE,PK,GA=3.2;const OR='#FF9417',OR2='#D96A06',WH='#FFFDF8',DK='#160B33';
function world(w){WD=w;({INK,BG,DIM,BL,BL2,RED,GR,YE,PK}=PAL[w])}world('R');
const DY=80; // cả hình lẫn phụ đề hạ xuống, chừa chỗ cho vương miện
const CX=490,GY=1290;
const cv=document.getElementById('c');let g=cv.getContext('2d');const mainG=g;
let T=0;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>[lp(a[0],b[0],k),lp(a[1],b[1],k)];
const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eo=k=>1-Math.pow(1-k,3),ei=k=>k*k*k,lin=k=>k;
const back=k=>{const c=1.8;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const K=(t0,d=.4,e=eio)=>e(cl((T-t0)/d));                 // tiến độ 0..1 từ t0
const pop=(t0,d=.36)=>T<t0?0:back(cl((T-t0)/d));
const spr=(t0,w=16,z=.38)=>{const u=T-t0;if(u<=0)return 0;const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*u)*(Math.cos(wd*u)+z*w/wd*Math.sin(wd*u))};
const kick=(t0,w=30,d=7)=>{const u=T-t0;return u<0?0:Math.exp(-d*u)*Math.sin(w*u)};
const kf=(ks,t=T)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const a=ks[i-1],b=ks[i],k=(b[2]||eio)(cl((t-a[0])/(b[0]-a[0])));return Array.isArray(a[1])?a[1].map((v,j)=>lp(v,b[1][j],k)):lp(a[1],b[1],k)}return ks[ks.length-1][1]};
const hash=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const vn=(s,x)=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return lp(hash(s,i),hash(s,i+1),k)*2-1};

// ---------- bút ----------
let SID=0;const boil=()=>Math.floor(T*7)%4;
function sk(pts,o={}){                                   // o: c,w,fill,close,p,j,a
  const p=o.p==null?1:cl(o.p);if(p<=0||pts.length<2)return;
  const id=(SID++)*7+boil()*1013,j=o.j==null?1.7:o.j;let P=o.close?[...pts,pts[0]]:pts;
  let len=0;const L=[0];for(let i=1;i<P.length;i++){len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(len)}
  const n=Math.max(2,Math.ceil(len/13)),Q=[];let k=1;
  for(let i=0;i<=n;i++){const d=len*i/n;while(k<P.length-1&&L[k]<d)k++;const r=(d-L[k-1])/((L[k]-L[k-1])||1);
    const x=lp(P[k-1][0],P[k][0],r),y=lp(P[k-1][1],P[k][1],r),u=(o.close&&i===n)?0:d/62;
    Q.push([x+vn(id,u)*j,y+vn(id+3,u)*j])}
  g.save();if(o.a!=null)g.globalAlpha*=o.a;g.lineJoin=g.lineCap='round';
  const m=Math.max(1,Math.ceil(n*p)),w=o.w||7,col=o.c||INK,trace=(dx,dy,q=0)=>{g.beginPath();for(let i=0;i<=m;i++){const x=Q[i][0]+dx+(q?vn(id+9,i/5)*q:0),y=Q[i][1]+dy+(q?vn(id+12,i/5)*q:0);i?g.lineTo(x,y):g.moveTo(x,y)}};
  if(WD==='V'&&o.w!==0&&w>=5&&col===INK&&GA>0){g.lineWidth=w;const a0=g.globalAlpha;g.globalAlpha=a0*.9;g.strokeStyle=PK;trace(-GA,GA*.35);g.stroke();g.strokeStyle=BL;trace(GA,-GA*.35);g.stroke();g.globalAlpha=a0}
  if(o.fill){const fa=cl((p-.45)/.4);if(fa>0){g.save();g.globalAlpha*=fa*(o.fa==null?1:o.fa);const shp=(d)=>{g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0]+d,q[1]+d):g.moveTo(q[0]+d,q[1]+d));g.closePath()};
    const mk=WD==='R'&&o.fill!==BG&&o.fill!==WH&&o.fill!==INK&&!o.flat;if(mk){shp(0);g.fillStyle=BG;g.fill()}shp(mk?2.5:0);g.fillStyle=o.fill;g.fill();
    if(mk){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of Q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
      if(x1-x0>26&&y1-y0>20&&x1-x0<1400){g.clip();g.beginPath();const st=15,hh=y1-y0+10;for(let x=x0-hh*.6;x<x1+20;x+=st){const j=vn(41,x*.13)*3;g.moveTo(x+j,y1+5);g.lineTo(x+hh*.6+j,y0-5)}g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=5;g.stroke()}}g.restore()}}
  if(o.w!==0){trace(0,0);g.strokeStyle=col;g.lineWidth=w;g.stroke();
    if(WD==='R'&&w>=6&&!o.one){trace(1.6,-1.2,2.6);g.lineWidth=w*.3;g.globalAlpha*=.6;g.stroke()}}
  g.restore()}
const ln=(x1,y1,x2,y2,o)=>sk([[x1,y1],[x2,y2]],o);
const poly=(p,o)=>sk(p,{close:true,fill:BG,...o});
function rrp(x,y,w,h,r=10){r=Math.min(r,w/2,h/2);const P=[],q=(cx,cy,a)=>{for(let i=0;i<=5;i++){const b=a+i/5*Math.PI/2;P.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r])}};
  q(x+w-r,y+r,-Math.PI/2);q(x+w-r,y+h-r,0);q(x+r,y+h-r,Math.PI/2);q(x+r,y+r,Math.PI);return P}
const box=(x,y,w,h,r,o)=>poly(rrp(x,y,w,h,r),o);
const arcP=(x,y,rx,ry,a0,a1,n=40)=>{const P=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry])}return P};
const circ=(x,y,r,o)=>poly(arcP(x,y,r,r,-1.9,-1.9+TAU*.99,Math.max(16,r/3|0)),o);
const arc=(x,y,rx,ry,a0,a1,o)=>sk(arcP(x,y,rx,ry,a0,a1),o);
function crv(p,n=10){const R=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;R.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}R.push(p[p.length-1]);return R}
const cur=(p,o)=>sk(crv(p),o);
const quad=(a,c,b)=>{const P=[];for(let i=0;i<=16;i++){const t=i/16,u=1-t;P.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return P};
function tx(s,x,y,z,o={}){const a=o.a==null?1:o.a;if(a<=0)return;g.save();g.translate(x,y);g.rotate((o.r||0)+(hash(s.length+z|0,boil())-.5)*.012);const k=o.s==null?1:o.s;g.scale(k,k);g.globalAlpha*=a;
  g.font=`${z}px ${o.f||'Hand'}`;g.textAlign=o.al||'center';g.textBaseline='middle';g.fillStyle=o.c||INK;if(o.f!=='Cap'){g.strokeStyle=o.c||INK;g.lineWidth=z*.022;g.strokeText(s,0,0)}g.fillText(s,0,0);g.restore()}
function at(x,y,k,r,fn){g.save();g.translate(x,y);if(r)g.rotate(r);if(Array.isArray(k))g.scale(k[0],k[1]);else if(k!==1)g.scale(k,k);if(k!==0)fn();g.restore()}
const al=(a,fn)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);fn();g.restore()};
const ground=(o={})=>ln(o.x0==null?-40:o.x0,o.y||GY,o.x1==null?1120:o.x1,(o.y||GY)+1,{w:7,p:o.p,...o});
function rays(x,y,r0,r1,n,o={}){for(let i=0;i<n;i++){const a=(o.r||0)+i/n*TAU,k=i%2?.72:1;ln(x+Math.cos(a)*r0,y+Math.sin(a)*r0,x+Math.cos(a)*lp(r0,r1,k),y+Math.sin(a)*lp(r0,r1,k),{c:o.c||OR,w:o.w||7,p:o.p})}}
function glow(x,y,r,c,a){g.save();const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha*=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
const spark=(x,y,r,o={})=>{if(r<=0)return;ln(x-r,y,x+r,y,{w:5,c:OR,...o});ln(x,y-r,x,y+r,{w:5,c:OR,...o})};

// ---------- người que ----------
function ik(a,b,l1,l2,pref){const dx=b[0]-a[0],dy=b[1]-a[1],d0=Math.hypot(dx,dy)||1,d=cl(d0,Math.abs(l1-l2)+1,l1+l2-.5),th=Math.atan2(dy,dx),of=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  const m=s=>[a[0]+l1*Math.cos(th+s*of),a[1]+l1*Math.sin(th+s*of)];let u=m(1),v=m(-1);return[pref(u)>=pref(v)?u:v,[a[0]+Math.cos(th)*d,a[1]+Math.sin(th)*d]]}
const limb=(a,j,b,o)=>{const m=mix(a,b,.5),c=mix(m,[2*j[0]-m[0],2*j[1]-m[1]],.86);sk(quad(a,c,b),o)};
// hands/feet: [dx,dy] tương đối (vai / gốc chân, theo hướng mặt) hoặc {w:[x,y]} toạ độ sân khấu
function fig(o){
  const s=o.s||1,f=o.f==null?1:o.f,wd=(o.w||9.5)*Math.sqrt(s),br=Math.sin(T*2.4+(o.x||0))*2.2*s;
  const LEG=122*s,ARM=100*s,TOR=168*s,R=66*s,hip=o.hip||[o.x,o.y-(240-(o.cr||0))*s+br],le=(o.lean||0)*f;
  const sh=[hip[0]+Math.sin(le)*TOR,hip[1]-Math.cos(le)*TOR],na=le+(o.nod||0)*f,hd=[sh[0]+Math.sin(na)*(R+12*s),sh[1]-Math.cos(na)*(R+12*s)];
  const sp=[lp(hip[0],sh[0],.93),lp(hip[1],sh[1],.93)];
  const res=(v,b)=>v.w?v.w:[b[0]+v[0]*s*f,b[1]+v[1]*s],col=o.c||INK,lo={c:col,w:wd,j:1.2,a:o.a};
  const H_=o.hands||[[-34,168],[36,164]],F_=o.feet||[[-30,0],[30,0]],gr=[o.x==null?hip[0]:o.x,o.y==null?hip[1]+240*s:o.y];
  const pa=(o.el||[0,0]);
  const hs=[0,1].map(i=>{const q=res(H_[i],sp);return ik(sp,q,ARM,ARM,p=>pa[i]?pa[i]*f*p[0]:p[1]*1-(i?-1:1)*f*p[0]*.35)});
  const fs=[0,1].map(i=>ik(hip,res(F_[i],gr),LEG,LEG,p=>f*p[0]*(o.kn?o.kn[i]:1)));
  if(o.pack){const c=[lp(sh[0],hip[0],.42)-f*44*s,lp(sh[1],hip[1],.42)];at(c[0],c[1],s,le,()=>{box(-36,-62,72,124,24,{fill:OR,c:col,w:7});box(-24,2,48,42,10,{fill:OR2,c:col,w:5})})}
  if(o.cape){const q=i=>Math.sin(T*7+i)*10*s,L=o.cape*s;poly(crv([[sh[0]+6*s*f,sh[1]+10*s],[sh[0]-f*L*.5,sh[1]+30*s+q(0)],[sh[0]-f*L,sh[1]+96*s+q(1)],[sh[0]-f*L*.82,sh[1]+150*s+q(2)],[sh[0]-f*L*.4,sh[1]+140*s+q(3)],[sp[0]-f*4*s,sp[1]+44*s]]),{fill:PK,c:col,w:6})}
  limb(sp,hs[0][0],hs[0][1],lo);
  for(const i of[0,1]){limb(hip,fs[i][0],fs[i][1],lo);const e=fs[i][1];sk([e,[e[0]+f*24*s,e[1]-1*s]],lo)}
  const bow=(o.bow||0)*s*f;sk(quad(sh,[lp(sh[0],hip[0],.5)-bow,lp(sh[1],hip[1],.5)],hip),lo);
  if(o.mid)o.mid({sh,hip,hd,hands:hs.map(h=>h[1]),R});
  const late=()=>{limb(sp,hs[1][0],hs[1][1],lo);for(const h of hs)circ(h[1][0],h[1][1],7.5*s,{fill:col,c:col,w:3,j:.6})};
  if(!o.over)late();head(hd,R,f,na+(o.tilt||0)*f,o);if(o.over)late();
  return{sh,hip,hd,R,hands:hs.map(h=>h[1]),feet:fs.map(h=>h[1])}}

function head(c,R,f,r,o){const col=o.c||INK,w=(o.w||9.5)*Math.sqrt(o.s||1)*.95;
  at(c[0],c[1],[f,1],r*f,()=>{
    const wh=o.who;
    circ(0,0,R,{c:col,w,fill:BG,j:1.4});
    if(wh==='10'){const P=arcP(0,0,R*1.05,R*1.05,Math.PI+.12,TAU-.02,22);poly([...P,[R*1.02,-R*.2],[0,-R*.33],[-R*.98,-R*.16]],{fill:OR,c:col,w:w*.85});
      cur([[R*.75,-R*.26],[R*1.25,-R*.33],[R*1.72,-R*.12],[R*1.2,-R*.1],[R*.8,-R*.18]],{fill:OR2,c:col,w:w*.8});circ(0,-R*1.07,R*.08,{fill:col,c:col,w:3})}
    else{ // tóc
      for(const[a,l]of[[-.35,.36],[-.05,.46],[.28,.34]])cur([[Math.sin(a)*R,-Math.cos(a)*R],[Math.sin(a)*R*(1+l*.6)-R*.06,-Math.cos(a)*R*(1+l*.6)],[Math.sin(a)*R*(1+l)+R*.05,-Math.cos(a)*R*(1+l)]],{c:col,w:w*.75});}
    if(o.phones){arc(0,0,R*1.17,R*1.2,Math.PI+.1,TAU-.75,{c:OR2,w:w*1.3});box(-R*1.2,-R*.3,R*.42,R*.68,R*.18,{fill:OR2,c:col,w:w*.7})}
    face(R,w*.72,o.e||'flat',o.look||[.3,0],col,o);if(o.vr)goggles(R,w,o.vr,o.lens)})}
function face(R,w,e,lk,col,o){
  const cx=lk[0]*R*.5,cy=R*(.12+lk[1]*.3),ex=R*.3,L=[cx-ex,cy],Q=[cx+ex,cy],m=[cx+R*.03,cy+R*.45],S={c:col,w,j:.7};
  const bl=(T+1.3+(o.seed||0))%2.9<.11,spot=(x,y,r)=>{g.beginPath();g.ellipse(x,y,r,r*1.18,0,0,TAU);g.fillStyle=col;g.fill()},dot=p=>bl?ln(p[0]-R*.1,p[1],p[0]+R*.1,p[1],S):spot(p[0],p[1],R*.105);
  const shut=(p,d)=>cur([[p[0]-R*.15,p[1]],[p[0],p[1]+d*R*.13],[p[0]+R*.15,p[1]]],S);
  const wide=(p,k=1)=>{circ(p[0],p[1],R*.19*k,{...S,fill:col===INK?BG:WH});spot(p[0]+lk[0]*R*.08,p[1]+lk[1]*R*.08,R*.085)};
  const brow=(p,a,b)=>ln(p[0]-R*.17,p[1]-R*(.3+a),p[0]+R*.17,p[1]-R*(.3+b),S);
  const bag=p=>arc(p[0],p[1]+R*.1,R*.15,R*.1,.4,Math.PI-.4,{...S,w:w*.6,c:DIM});
  const mo=(pts,x)=>cur(pts.map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),{...S,...x});
  switch(e){
    case'smile':dot(L);dot(Q);mo([[-.24,-.04],[0,.1],[.24,-.04]]);break;
    case'happy':shut(L,-1);shut(Q,-1);poly(crv([[-.26,-.08],[0,-.05],[.26,-.08],[.16,.16],[0,.22],[-.16,.16],[-.26,-.08]].map(q=>[m[0]+q[0]*R,m[1]+q[1]*R])),{...S,fill:col});break;
    case'tired':for(const p of[L,Q]){ln(p[0]-R*.16,p[1]-R*.05,p[0]+R*.16,p[1]-R*.05,S);spot(p[0],p[1]+R*.03,R*.075);bag(p)}mo([[-.2,.08],[-.05,.0],[.08,.06],[.22,.0]]);break;
    case'worry':dot(L);dot(Q);brow(L,-.02,.12);brow(Q,.12,-.02);mo([[-.22,.06],[-.1,-.02],[.02,.06],[.12,-.02],[.24,.05]]);break;
    case'wow':wide(L);wide(Q);brow(L,.12,.16);brow(Q,.16,.12);circ(m[0],m[1]+R*.04,R*.13,{...S,fill:BG});break;
    case'panic':wide(L,1.15);wide(Q,1.15);brow(L,.06,.2);brow(Q,.2,.06);poly([[-.26,-.02],[.26,-.02],[.22,.2],[-.22,.2]].map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),{...S,fill:col===INK?BG:WH});mo([[-.24,.09],[.24,.09]]);break;
    case'sleep':shut(L,1);shut(Q,1);circ(m[0],m[1]+R*.02,R*(.07+.03*Math.sin(T*3)),{...S,fill:BG});break;
    case'grit':shut(L,-.6);shut(Q,-.6);brow(L,.02,-.1);brow(Q,-.1,.02);poly([[-.24,-.06],[.24,-.06],[.24,.12],[-.24,.12]].map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),S);for(const x of[-.08,.08])mo([[x,-.06],[x,.12]]);break;
    case'cool':for(const p of[L,Q])box(p[0]-R*.24,p[1]-R*.14,R*.46,R*.3,R*.1,{fill:col,c:col,w:3});ln(L[0],L[1]-R*.1,Q[0],Q[1]-R*.1,{...S,w:w*1.2});mo([[-.2,-.02],[.02,.08],[.26,-.06]]);break;
    case'smirk':dot(L);dot(Q);mo([[-.2,.03],[.04,.06],[.24,-.07]]);break;
    case'chill':shut(L,.8);shut(Q,.8);mo([[-.22,-.03],[0,.1],[.22,-.03]]);break;
    default:dot(L);dot(Q);mo([[-.2,.02],[.2,.02]])}
  if(o.sweat){const u=(T*1.3)%1;cur([[R*.78,-R*.05+u*R*.4],[R*.92,R*.2+u*R*.4],[R*.78,R*.28+u*R*.4],[R*.66,R*.2+u*R*.4],[R*.78,-R*.05+u*R*.4]],{c:BL,fill:BL,w:3,a:1-u*u})}}
// chu kỳ bước: ph tính bằng rad
const gait=(ph,st=60,li=34)=>({feet:[[Math.sin(ph)*st,-Math.max(0,Math.cos(ph))*li],[-Math.sin(ph)*st,-Math.max(0,-Math.cos(ph))*li]],hands:[[-Math.sin(ph)*st*1.1-6,150],[Math.sin(ph)*st*1.1+16,146]],cr:4+Math.abs(Math.cos(ph))*-6+6});
const run=(ph,st=104,li=84)=>{const q=Math.sin(ph);return{feet:[[q*st,-Math.max(0,Math.cos(ph))*li],[-q*st,-Math.max(0,-Math.cos(ph))*li]],hands:[[-q*92,88-q*26],[q*92+14,88+q*26]],cr:14-Math.abs(Math.cos(ph))*26,lean:.24}};
