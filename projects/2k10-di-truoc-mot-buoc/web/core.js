// Lõi: nét người que kiểu nhãn dán (mực xanh đêm + viền kem) để nổi trên tranh màu phẳng.
// Ý tưởng khớp IK + cảnh theo mốc từ: claude-animation-skills (MIT, A. Novitckii); đặt tay/chân bằng đích: stickman-motion (MIT, ibstelix).
const W=1080,H=1920,FPS=30,TAU=Math.PI*2,GY=1370,CX=520;
const INK='#1D1A36',CRM='#FFF7E6',DIM='#8D86A3',OR='#FF9417',OR2='#D9660A',YE='#FFC61A',YE2='#E09A00',TE='#1CC2B0',TE2='#0B8C84',RED='#F2483B',GR='#5DBB63',WOOD='#C98647',WOOD2='#9C5F2E',WOOD3='#E3A968';
const cv=document.getElementById('c');let g=cv.getContext('2d');const mainG=g;let T=0;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>[lp(a[0],b[0],k),lp(a[1],b[1],k)];
const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eo=k=>1-Math.pow(1-k,3),ei=k=>k*k*k,lin=k=>k,sio=k=>(1-Math.cos(Math.PI*k))/2;
const back=k=>{const c=1.8;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const K=(t0,d=.4,e=eio)=>e(cl((T-t0)/d));
const KK=(t0,t1,e=eio)=>e(cl((T-t0)/Math.max(.05,t1-t0))); // tiến độ giữa hai mốc từ
const pop=(t0,d=.36)=>T<t0?0:back(cl((T-t0)/d));
const spr=(t0,w=16,z=.38)=>{const u=T-t0;if(u<=0)return 0;const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*u)*(Math.cos(wd*u)+z*w/wd*Math.sin(wd*u))};
const kick=(t0,w=30,d=7)=>{const u=T-t0;return u<0?0:Math.exp(-d*u)*Math.sin(w*u)};
const kf=(ks,t=T)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const a=ks[i-1],b=ks[i],k=(b[2]||eio)(cl((t-a[0])/((b[0]-a[0])||1e-6)));return Array.isArray(a[1])?a[1].map((v,j)=>lp(v,b[1][j],k)):lp(a[1],b[1],k)}return ks[ks.length-1][1]};
const hash=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const vn=(s,x)=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return lp(hash(s,i),hash(s,i+1),k)*2-1};
// màu
const _c={};const rgb=c=>{if(Array.isArray(c))return c;if(_c[c])return _c[c];let r;if(c[0]==='#'){const n=parseInt(c.slice(1),16);r=[n>>16,n>>8&255,n&255]}else r=c.match(/[\d.]+/g).slice(0,3).map(Number);return _c[c]=r};
const mc=(a,b,k)=>{a=rgb(a);b=rgb(b);k=cl(k);return`rgb(${lp(a[0],b[0],k)|0},${lp(a[1],b[1],k)|0},${lp(a[2],b[2],k)|0})`},ca=(c,a)=>{c=rgb(c);return`rgba(${c[0]},${c[1]},${c[2]},${a})`},dk=(c,k)=>mc(c,'#15143A',k),lt=(c,k)=>mc(c,'#FFF7E6',k);

// ---------- bút ----------
let SID=0,HL=0;const boil=()=>Math.floor(T*6)%3;
// vẽ hai lượt: viền kem dày phía sau, rồi nét mực
function halo(fn,w=8){if(HL){return fn()}const s=SID;HL=w;fn();HL=0;SID=s;return fn()}
function sk(pts,o={}){ // o: c,w,fill,close,p,j,a
  const p=o.p==null?1:cl(o.p);if(p<=0||pts.length<2)return;
  const id=(SID++)*7+boil()*1013,j=o.j==null?1:o.j,P=o.close?[...pts,pts[0]]:pts;
  if(HL&&o.nh)return;
  let len=0;const L=[0];for(let i=1;i<P.length;i++){len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(len)}
  const n=Math.max(2,Math.ceil(len/12)),Q=[];let k=1;
  for(let i=0;i<=n;i++){const d=len*i/n;while(k<P.length-1&&L[k]<d)k++;const r=(d-L[k-1])/((L[k]-L[k-1])||1),x=lp(P[k-1][0],P[k][0],r),y=lp(P[k-1][1],P[k][1],r),u=(o.close&&i===n)?0:d/62;Q.push([x+vn(id,u)*j,y+vn(id+3,u)*j])}
  g.save();if(o.a!=null)g.globalAlpha*=o.a;g.lineJoin=g.lineCap='round';
  if(o.fill){const fa=cl((p-.45)/.4);if(fa>0){g.save();g.globalAlpha*=fa;g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=HL?CRM:o.fill;g.fill();g.restore()}}
  const w=o.w==null?7:o.w;if(w!==0||HL){const m=Math.max(1,Math.ceil(n*p));g.beginPath();for(let i=0;i<=m;i++)i?g.lineTo(Q[i][0],Q[i][1]):g.moveTo(Q[0][0],Q[0][1]);g.strokeStyle=HL?CRM:o.c||INK;g.lineWidth=w+2*HL;g.stroke()}
  g.restore()}
const ln=(x1,y1,x2,y2,o)=>sk([[x1,y1],[x2,y2]],o),poly=(p,o)=>sk(p,{close:true,fill:CRM,...o});
function rrp(x,y,w,h,r=10){r=Math.min(r,w/2,h/2);const P=[],q=(cx,cy,a)=>{for(let i=0;i<=5;i++){const b=a+i/5*Math.PI/2;P.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r])}};q(x+w-r,y+r,-Math.PI/2);q(x+w-r,y+h-r,0);q(x+r,y+h-r,Math.PI/2);q(x+r,y+r,Math.PI);return P}
const box=(x,y,w,h,r,o)=>poly(rrp(x,y,w,h,r),o);
const arcP=(x,y,rx,ry,a0,a1,n=40)=>{const P=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry])}return P};
const circ=(x,y,r,o)=>poly(arcP(x,y,r,r,-1.9,-1.9+TAU*.99,Math.max(16,r/3|0)),o),arc=(x,y,rx,ry,a0,a1,o)=>sk(arcP(x,y,rx,ry,a0,a1),o);
function crv(p,n=10){const R=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;R.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}R.push(p[p.length-1]);return R}
const cur=(p,o)=>sk(crv(p),o);
const quad=(a,c,b)=>{const P=[];for(let i=0;i<=16;i++){const t=i/16,u=1-t;P.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return P};
function tx(s,x,y,z,o={}){const a=o.a==null?1:o.a;if(a<=0||HL)return;g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.globalAlpha*=a;g.font=`${z}px ${o.f||'Sign'}`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.ol){g.lineJoin='round';g.strokeStyle=o.ol;g.lineWidth=o.lw||z*.24;g.strokeText(s,0,z*.05)}g.fillStyle=o.c||INK;g.fillText(s,0,z*.05);g.restore()}
const tw=(s,z,f='Sign')=>{g.save();g.font=`${z}px ${f}`;const w=g.measureText(s).width;g.restore();return w};
function at(x,y,k,r,fn){if(k===0)return;g.save();g.translate(x,y);if(r)g.rotate(r);if(Array.isArray(k))g.scale(k[0],k[1]);else if(k!==1)g.scale(k,k);fn();g.restore()}
const al=(a,fn)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);fn();g.restore()};
const scr=fn=>{g.save();g.setTransform(1,0,0,1,0,0);fn();g.restore()}; // vẽ theo toạ độ khung, bỏ qua máy quay
function rays(x,y,r0,r1,n,o={}){for(let i=0;i<n;i++){const a=(o.r||0)+i/n*TAU,k=i%2?.72:1;ln(x+Math.cos(a)*r0,y+Math.sin(a)*r0,x+Math.cos(a)*lp(r0,r1,k),y+Math.sin(a)*lp(r0,r1,k),{c:o.c||CRM,w:o.w||7,p:o.p,a:o.a})}}
function glow(x,y,r,c,a){if(a<=0)return;g.save();const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,ca(c,1));q.addColorStop(.45,ca(c,.42));q.addColorStop(1,ca(c,0));g.globalAlpha*=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
const star4=(x,y,r,c=CRM,a=1)=>{if(r<=0)return;g.save();g.globalAlpha*=cl(a);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const q=i/8*TAU-Math.PI/2,d=i%2?r*.28:r;g.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d)}g.closePath();g.fill();g.restore()};
const F=(c,pts)=>{g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}; // mảng màu phẳng, không nét
const el=(c,x,y,rx,ry=rx,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU);g.fill()};
const rr=(c,x,y,w,h,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};

// ---------- người que ----------
function ik(a,b,l1,l2,pref){const dx=b[0]-a[0],dy=b[1]-a[1],d0=Math.hypot(dx,dy)||1,d=cl(d0,Math.abs(l1-l2)+1,l1+l2-.5),t=Math.atan2(dy,dx),of=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  const m=s=>[a[0]+l1*Math.cos(t+s*of),a[1]+l1*Math.sin(t+s*of)],u=m(1),v=m(-1);return[pref(u)>=pref(v)?u:v,[a[0]+Math.cos(t)*d,a[1]+Math.sin(t)*d]]}
const limb=(a,j,b,o)=>{const m=mix(a,b,.5),c=mix(m,[2*j[0]-m[0],2*j[1]-m[1]],.86);sk(quad(a,c,b),o)};
const SCARF={A:[YE,YE2],B:[TE,TE2]}; // A = người đi trước (khăn vàng), B = "bạn" (khăn xanh ngọc)
function shoe(p,s,f,r,c,w){at(p[0],p[1],[f*s,s],r*f,()=>{poly(crv([[-13,-17],[6,-19],[18,-8],[33,-4],[35,6],[-14,6],[-13,-17]],5),{fill:c,w:w/s*.62,j:.5});if(!HL){ln(-13,5,35,5,{c:CRM,w:3.4,j:.3});ln(8,-12,14,-16,{c:CRM,w:2.6,j:.2});ln(14,-7,20,-11,{c:CRM,w:2.6,j:.2})}})}
function tail(b,L,wd,o){ // đuôi khăn bay: b gốc, L dài, o.dir hướng, o.wind 0..1.3
  const w=Math.min(1.1,o.wind),C=[],P=[],Q=[],n=14,a0=lp(1.35,.1,Math.min(1,w));let x=b[0],y=b[1],st=L/n;for(let i=0;i<=n;i++){const u=i/n,a=a0+Math.sin(T*(4+4*w)-u*4.6+(o.ph||0))*(.16+.62*w)*(.25+u*.9);C.push([x,y,a]);x+=o.dir*Math.cos(a)*st;y+=Math.sin(a)*st}
  C.forEach(([x,y,a],i)=>{const u=i/n,h=wd*(.36+.22*u),nx=-Math.sin(a)*o.dir,ny=Math.cos(a);P.push([x+nx*h,y+ny*h]);Q.push([x-nx*h,y-ny*h])});const e=C[n-2];
  poly([...P,[e[0],e[1]],...Q.reverse()],{fill:o.c,w:o.w,j:.4})}
// hands/feet: [dx,dy] tương đối (vai / gốc chân, theo hướng mặt) hoặc {w:[x,y]} toạ độ sân khấu
function fig(o){return halo(()=>fig_(o),(o.hl==null?8:o.hl)*Math.sqrt(o.s||1))}
function fig_(o){
  const s=o.s||1,f=o.f==null?1:o.f,wd=(o.w||12.5)*Math.sqrt(s)*(s<.6?.94:1),br=Math.sin(T*2.4+(o.x||0)*.01)*2*s,sc=SCARF[o.who]||null;
  const LEG=122*s,ARM=100*s,TOR=164*s,R=68*s,hip=o.hip||[o.x,o.y-(236-(o.cr||0))*s+br],le=(o.lean||0)*f;
  const sh=[hip[0]+Math.sin(le)*TOR,hip[1]-Math.cos(le)*TOR],na=le+(o.nod||0)*f,hd=[sh[0]+Math.sin(na)*(R+14*s),sh[1]-Math.cos(na)*(R+14*s)],sp=[lp(hip[0],sh[0],.9),lp(hip[1],sh[1],.9)];
  const res=(v,b)=>v.w?v.w:[b[0]+v[0]*s*f,b[1]+v[1]*s],col=INK,lo={c:col,w:wd,j:.9};
  const H_=o.hands||[[-34,168],[36,164]],F_=o.feet||[[-30,0],[30,0]],gr=[o.x==null?hip[0]:o.x,(o.y==null?hip[1]+240*s:o.y)-6*s],pa=o.el||[0,0];
  const hs=[0,1].map(i=>{const q=res(H_[i],sp);return ik(sp,q,ARM,ARM,p=>pa[i]?pa[i]*f*p[0]:p[1]-(i?-1:1)*f*p[0]*.35)});
  const fs=[0,1].map(i=>ik(hip,res(F_[i],gr),LEG,LEG,p=>f*p[0]*(o.kn?o.kn[i]:1)));
  const fr=i=>o.fa?o.fa[i]:0,wind=o.wind==null?.35:o.wind,bow=(o.bow||0)*s*f;
  const pk=()=>{const c=[lp(sh[0],hip[0],.44)-(o.back?0:f*42*s),lp(sh[1],hip[1],.44)],q=o.pk||1;at(c[0],c[1],[s*f*(o.back?1.25:1)*(q>1?lp(1,q,.7):1),s*q],le*f+(o.pr||0),()=>{box(-38,-64,76,128,26,{fill:OR,w:wd/s*.66});box(-25,4,50,42,11,{fill:OR2,w:wd/s*.46});if(!HL){ln(-20,-34,20,-34,{c:OR2,w:7,j:.4});box(-12,-76,24,14,7,{fill:null,w:5})}})};
  if(o.pack!==false&&!o.back)pk();
  const nb=[lp(sh[0],hd[0],.1),lp(sh[1],hd[1],.1)];
  if(sc&&!o.noscarf){tail([nb[0]-f*10*s,nb[1]+2*s],(o.tl||128)*s,30*s,{c:sc[1],w:wd*.52,dir:-f,wind:wind*.92,ph:1.1});tail([nb[0]-f*12*s,nb[1]],(o.tl||128)*s*.86,30*s,{c:sc[0],w:wd*.52,dir:-f,wind,ph:0})}
  limb(sp,hs[0][0],hs[0][1],lo);
  for(const i of[0,1]){limb(hip,fs[i][0],fs[i][1],lo);const e=fs[i][1];shoe([e[0],e[1]],s,f,fr(i),sc?sc[0]:CRM,wd)}
  sk(quad(sh,[lp(sh[0],hip[0],.5)-bow,lp(sh[1],hip[1],.5)],hip),lo);
  if(o.back)pk();
  const strap=()=>{if(o.pack!==false&&!o.back&&!HL){const a=[lp(sh[0],hip[0],.12),lp(sh[1],hip[1],.12)],b=[lp(sh[0],hip[0],.68),lp(sh[1],hip[1],.68)];sk(quad(a,[lp(a[0],b[0],.4)+f*30*s,lp(a[1],b[1],.4)],b),{c:OR2,w:wd*.62})}};strap();
  if(o.mid)o.mid({sh,hip,hd,hands:hs.map(h=>h[1]),R});
  const late=()=>{limb(sp,hs[1][0],hs[1][1],lo);for(const h of hs)circ(h[1][0],h[1][1],7.5*s,{fill:col,c:col,w:3,j:.4})};
  if(!o.over)late();head(hd,R,f,na+(o.tilt||0)*f,o);
  if(sc&&!o.noscarf)at(nb[0],nb[1],[s*f,s],na*f,()=>{poly(crv([[-34,-13],[0,-4],[34,-13],[38,8],[0,18],[-38,8],[-34,-13]],12),{fill:sc[0],w:wd/s*.55,j:.4})});
  if(o.over)late();
  return{sh,hip,hd,R,hands:hs.map(h=>h[1]),feet:fs.map(h=>h[1])}}
function head(c,R,f,r,o){const col=INK,w=(o.w||12.5)*Math.sqrt(o.s||1)*.86;
  at(c[0],c[1],[f,1],r*f,()=>{
    circ(0,0,R,{w,fill:CRM,j:1});
    if(!o.back)face(R,w*.82,o.e||'flat',o.look||[.3,0],col,o);
    if(!o.nocap&&o.back){poly([...arcP(0,0,R*1.06,R*1.06,Math.PI-.12,TAU+.12,26),[R*.6,R*.3],[-R*.6,R*.3]],{fill:OR,w:w*.9});if(!HL){poly([...arcP(0,R*.3,R*.34,R*.36,Math.PI,TAU,14)],{fill:CRM,w:w*.6});ln(-R*.4,R*.24,R*.4,R*.24,{c:OR2,w:w*1.1});sk(quad([0,-R*1.04],[0,-R*.6],[0,-R*.12]),{c:OR2,w:w*.42});sk(quad([-R*.5,-R*.9],[-R*.72,-R*.4],[-R*.66,R*.2]),{c:OR2,w:w*.42});sk(quad([R*.5,-R*.9],[R*.72,-R*.4],[R*.66,R*.2]),{c:OR2,w:w*.42})}circ(0,-R*1.08,R*.08,{fill:OR2,w:w*.6})}
    else if(!o.nocap){const P=arcP(0,0,R*1.06,R*1.06,Math.PI+.1,TAU-.02,22);poly([...P,[R*1.03,-R*.2],[0,-R*.32],[-R*.99,-R*.14]],{fill:OR,w:w*.9});
      if(!HL){sk(arcP(0,0,R*.86,R*.86,Math.PI+.6,Math.PI+1.5,10),{c:'#FFC06B',w:w*.6});sk(quad([R*.02,-R*1.04],[R*.3,-R*.7],[R*.3,-R*.32]),{c:OR2,w:w*.42})}
      if(!o.back)poly(crv([[R*.7,-R*.28],[R*1.25,-R*.36],[R*1.74,-R*.12],[R*1.2,-R*.07],[R*.72,-R*.16],[R*.7,-R*.28]],6),{fill:OR2,w:w*.8});circ(0,-R*1.08,R*.08,{fill:OR2,w:w*.6})}
    if(o.phones){}
  })}
function face(R,w,e,lk,col,o){if(HL)return;
  const cx=lk[0]*R*.48,cy=R*(.14+lk[1]*.28),ex=R*.31,L=[cx-ex,cy],Q=[cx+ex,cy],m=[cx+R*.03,cy+R*.43],S={c:col,w,j:.5};
  const bl=(T+1.3+(o.seed||0))%2.9<.11,spot=(x,y,r)=>{g.beginPath();g.ellipse(x,y,r,r*1.25,0,0,TAU);g.fillStyle=col;g.fill();g.beginPath();g.arc(x+r*.3,y-r*.45,r*.34,0,TAU);g.fillStyle=CRM;g.fill()},dot=p=>bl?ln(p[0]-R*.11,p[1],p[0]+R*.11,p[1],S):spot(p[0],p[1],R*.115);
  const shut=(p,d)=>cur([[p[0]-R*.15,p[1]],[p[0],p[1]+d*R*.14],[p[0]+R*.15,p[1]]],S);
  const wide=(p,k=1)=>{circ(p[0],p[1],R*.235*k,{...S,w:w*.66,fill:'#FFFFFF'});spot(p[0]+lk[0]*R*.09,p[1]+lk[1]*R*.09,R*.1)};
  const brow=(p,a,b)=>ln(p[0]-R*.17,p[1]-R*(.28+a),p[0]+R*.17,p[1]-R*(.28+b),S);
  const mo=(pts,x)=>cur(pts.map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),{...S,...x}),mf=(pts,x)=>poly(crv(pts.map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),6),{...S,...x});
  const blush=a=>al(a,()=>{for(const p of[L,Q])el('#FF8F70',p[0]+(p===L?-R*.17:R*.17),p[1]+R*.25,R*.13,R*.08)});
  const grin=()=>{mf([[-.27,-.08],[0,-.04],[.27,-.08],[.17,.17],[0,.24],[-.17,.17],[-.27,-.08]],{fill:'#8E2638'});el('#FF7D6B',m[0],m[1]+R*.15,R*.1,R*.05)};
  switch(e){
    case'smile':blush(.55);dot(L);dot(Q);mo([[-.24,-.04],[0,.1],[.24,-.04]]);break;
    case'happy':blush(.8);shut(L,-1);shut(Q,-1);grin();break;
    case'joy':blush(.8);dot(L);dot(Q);grin();break;
    case'worry':dot(L);dot(Q);brow(L,-.02,.12);brow(Q,.12,-.02);mo([[-.22,.06],[-.1,-.02],[.02,.06],[.12,-.02],[.24,.05]]);break;
    case'wow':wide([L[0]-R*.03,L[1]]);wide([Q[0]+R*.03,Q[1]]);brow(L,.12,.16);brow(Q,.16,.12);circ(m[0],m[1]+R*.05,R*.12,{...S,fill:'#8E2638'});break;
    case'sleep':shut(L,1);shut(Q,1);circ(m[0],m[1]+R*.02,R*(.07+.03*Math.sin(T*3)),{...S,fill:'#8E2638'});break;
    case'grit':shut(L,-.6);shut(Q,-.6);brow(L,.02,-.1);brow(Q,-.1,.02);poly([[-.24,-.06],[.24,-.06],[.24,.12],[-.24,.12]].map(q=>[m[0]+q[0]*R,m[1]+q[1]*R]),{...S,fill:'#FFFFFF'});for(const x of[-.08,.08])mo([[x,-.06],[x,.12]]);break;
    case'smirk':blush(.4);dot(L);dot(Q);mo([[-.2,.03],[.04,.06],[.24,-.07]]);break;
    case'chill':blush(.6);shut(L,.8);shut(Q,.8);mo([[-.22,-.03],[0,.1],[.22,-.03]]);break;
    case'focus':dot(L);dot(Q);brow(L,.0,-.08);brow(Q,-.08,.0);mo([[-.14,.02],[.0,.05],[.16,.0]]);break;
    case'think':dot(L);dot(Q);brow(L,.02,.02);brow(Q,.14,.1);mo([[-.12,.05],[.02,.0],[.16,.05]]);break;
    default:dot(L);dot(Q);mo([[-.18,.03],[.2,.03]])}
  if(o.sweat){const u=(T*1.2)%1;al(1-u*u,()=>{at(-R*.7,R*(.1+u*.4),R*.013,0,()=>F('#5CC3F2',crv([[0,-16],[11,4],[0,15],[-11,4],[0,-16]],6)))})}}
// chu kỳ bước: ph tính bằng rad
const gait=(ph,st=60,li=34)=>({feet:[[Math.sin(ph)*st,-Math.max(0,Math.cos(ph))*li],[-Math.sin(ph)*st,-Math.max(0,-Math.cos(ph))*li]],fa:[Math.max(0,Math.cos(ph))*(.35-Math.sin(ph)*.45),Math.max(0,-Math.cos(ph))*(.35+Math.sin(ph)*.45)],hands:[[-Math.sin(ph)*st*1.1-6,150],[Math.sin(ph)*st*1.1+16,146]],cr:4+Math.abs(Math.cos(ph))*-6+6});
const run=(ph,st=104,li=84)=>{const q=Math.sin(ph);return{feet:[[q*st,-Math.max(0,Math.cos(ph))*li],[-q*st,-Math.max(0,-Math.cos(ph))*li]],fa:[Math.max(0,Math.cos(ph))*(.7-q*.5),Math.max(0,-Math.cos(ph))*(.7+q*.5)],hands:[[-q*92,88-q*26],[q*92+14,88+q*26]],cr:14-Math.abs(Math.cos(ph))*26,lean:.24}};
