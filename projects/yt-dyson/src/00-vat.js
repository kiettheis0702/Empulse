// ===== VẬT VÀ NHÂN VẬT RIÊNG CỦA yt-dyson =====
const VG='#ffc52e',VG2='#e89a12',CM='#ff7a1f',DO='#e8432e',MUC='#141a45',KEM='#fff2d4',CB='#1f4fd8',CB2='#12318f',PH='#9fd8ff',NG='#57cbae',NG2='#349a8b',THEP='#a9b9d6',THEP2='#6f7fa8';
const lp=(a,b,k)=>a+(b-a)*clamp(k),nhip=(t,a,b)=>clamp((t-a)/(b-a));
const mo=(a,f)=>{if(a<=.003)return;g.save();fade(a);f();g.restore()};
const trong=(x,y,r,s,f)=>{at(x,y,r,s);f();done()};
// ---------- nền ----------
function luoi(o={}){const {x0=-200,y0=-200,w=W+400,h=H+400,b=80,c='#ffffff',a=.1}=o;g.save();fade(a);g.beginPath();for(let x=x0;x<=x0+w;x+=b){g.moveTo(x,y0);g.lineTo(x,y0+h)}for(let y=y0;y<=y0+h;y+=b){g.moveTo(x0,y);g.lineTo(x0+w,y)}pen(c,2);g.beginPath();for(let x=x0;x<=x0+w;x+=b*4){g.moveTo(x,y0);g.lineTo(x,y0+h)}for(let y=y0;y<=y0+h;y+=b*4){g.moveTo(x0,y);g.lineTo(x0+w,y)}pen(c,4);g.restore()}
function vuTru(o={}){const {c=['#0b1a66','#143a9e','#1d56c4'],dx=0,dy=0,seed=1,am=0,ax=960,ay=540,l=.055,n=130}=o;bg(...c);if(am)glow(ax,ay,1500,'#ff8a2e',am);luoi({x0:-320-(((dx*.3)%320)+320)%320,y0:-320-(((dy*.3)%320)+320)%320,w:W+900,h:H+900,a:l,c:PH});stars({n,seed,dx,dy,a:.9})}
function banVe(o={}){const {c=['#1f4fd8','#173cae'],a=.16,dx=0}=o;bg(...c);luoi({x0:-320-dx%320,w:W+900,a,c:'#cfe8ff'});vignette(.28,'#07124a')}
const phan=(c='#e9f5ff',w=6)=>({c,w});
// ---------- Mặt Trời ----------
function mt(x,y,r,o={}){const {t=T,quang=1,mat=null,lua=1,smile=.6,open=0,mood=0,look=[.3,.2],ria=1}=o;
  if(quang){glow(x,y,r*2.5,'#ff8a2e',.5*quang);glow(x,y,r*1.55,'#ffd24a',.65*quang)}
  if(ria)for(let i=0;i<7;i++){const a=i/7*TAU+.35*sin(t*.2+i)+i*.4,h=r*(.16+.1*sin(t*.9+i*2)**2),w=r*(.12+.05*rand(i+2));at(x+cos(a)*r*.97,y+sin(a)*r*.97,a+PI/2);g.beginPath();g.ellipse(0,0,w,h*1.5,0,PI,TAU);pen('#ff6a1f',r*.05);g.beginPath();g.ellipse(0,0,w,h*1.5,0,PI,TAU);pen('#ffb52e',r*.022);done()}
  if(lua){const n=44;smoothPts(Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=r*(1.035+.03*sin(i*2.7+t*2.1)+.028*sin(i*1.37-t*2.9));return[x+cos(a)*k,y+sin(a)*k]}));fill('#ff6a1f')}
  dot(x,y,r,'#ff9a26');dot(x-r*.03,y-r*.04,r*.93,'#ffb52e');
  clip(()=>g.arc(x,y,r*.985,0,TAU),()=>{dot(x-r*.14,y-r*.16,r*.8,'#ffc93d');dot(x-r*.24,y-r*.26,r*.58,'#ffdc62');
    for(let i=0;i<34;i++){const a=rand(i+5)*TAU,q=r*.95*sqrt(rand(i+19)),dd=t*.02,u=x+cos(a+dd)*q,v=y+sin(a+dd)*q*.97,k=r*(.035+.06*rand(i+3))*(.8+.3*sin(t*1.3+i*2));mo(.5,()=>oval(u,v,k*1.5,k*.75,i%3?'#ff8a1f':'#fff0a0',a*.5))}
    for(let i=0;i<4;i++){const a=.8+i*1.7+t*.015,q=r*(.35+.4*rand(i+60));mo(.7,()=>{oval(x+cos(a)*q,y+sin(a)*q,r*.075,r*.05,'#e8551c',a);oval(x+cos(a)*q,y+sin(a)*q,r*.038,r*.026,'#a92f16',a)})}
    ring(x,y,r*.985,'#fff3b0',r*.03,-2.9,-1.2)});
  if(mat){oval(x-r*.46,y+r*.16,r*.13,r*.08,'#ff6a1faa');oval(x+r*.46,y+r*.16,r*.13,r*.08,'#ff6a1faa');eyes(x,y-r*.04,r*.13,{gap:3.7,look,mood,bc:'#8a3412',iris:'#5a1d10'});mouth(x,y+r*.17,r*.32,{smile,open,c:'#8a2a12'})}}
// mặt sàn Mặt Trời sát ống kính: y = mép trên ở giữa khung, R = bán kính
function sanLua(y,o={}){const {R=2600,x=960,t=T,cao=1,troi=0}=o,cy=y+R;glow(x,y+80,1500,'#ff9a2e',.6);
  for(let L=0;L<3;L++){const c=['#ff5a1a','#ff8a1f','#ffb52e'][L],n=54,pts=[];for(let i=0;i<=n;i++){const k=(i/n-.5)*1.25,q=R-L*46+cao*(30-L*7)*(sin(i*1.9+t*(1.7+L*.5)+L)+.8*sin(i*.83-t*1.3+L*2))+cao*(i%6===(L*2)%6?46:0)*(.6+.4*sin(t*2.3+i));pts.push([x+sin(k)*q,cy-cos(k)*q])}g.beginPath();g.moveTo(-600,H+900);g.lineTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.lineTo(...pts[n]);g.lineTo(W+600,H+900);g.closePath();fill(c)}
  for(let i=0;i<70;i++){const k=(frac(rand(i+3)+troi)-.5)*1.15,d=130+pow(rand(i*3+1),.8)*760,q=R-d,u=x+sin(k)*q,v=cy-cos(k)*q,s=24+d*.085,p=.75+.25*sin(t*1.1+i*2.1);if(v>H+90)continue;mo(.85,()=>{oval(u,v+s*.12,s*1.55*p,s*.62*p,'#ff8a1f',k);oval(u,v,s*1.3*p,s*.48*p,i%3?'#ffd04a':'#ffe788',k)})}}
// ---------- THƯỚC DÂY ----------
// thước theo đường cong bậc hai, có vạch, có móc thép ở đầu (u,v)
function thuoc(x,y,i,j,u,v,w=26,o={}){const {hook=1,troi=0,sang=1,b=w*1.1}=o,A=[x,y],B=[i,j],C=[u,v];
  curve(x,y,i,j,u,v,'#b8740c',w+7);curve(x,y,i,j,u,v,VG,w);g.save();g.lineCap='butt';
  let L=0,p0=A;const N=40;for(let k=1;k<=N;k++){const p=quad(A,B,C,k/N);L+=hypot(p[0]-p0[0],p[1]-p0[1]);p0=p}
  const n=min(240,floor(L/b));for(let k=0;k<n;k++){const q=(k+frac(troi))/n;if(q>.985)continue;const p=quad(A,B,C,q),p2=quad(A,B,C,min(1,q+.004)),a=atan2(p2[1]-p[1],p2[0]-p[0]),id=((k-floor(troi))%5+5)%5,l=id===0?w*.95:w*.42,nx=-sin(a),ny=cos(a);line(p[0]-nx*w*.5,p[1]-ny*w*.5,p[0]-nx*(w*.5-l),p[1]-ny*(w*.5-l),id===0?DO:MUC,w*.12)}g.restore();
  if(hook){const p=quad(A,B,C,.985),a=atan2(v-p[1],u-p[0]);at(u,v,a,w/26);box(-12,-19,22,38,'#dfe8f7',4);box(4,-19,9,52,'#9fb0cf',3);dot(-3,0,4,'#6f7fa8');done()}}
// ---------- CHỦ THẦU: ốc sên, vỏ là cuộn thước. Gốc (0,0) ở giữa bàn chân, mặt quay phải ----------
const KHE=[70,-104];
function sen(x,y,s,o={}){const {dir=1,rot=0,t=T,look=[.4,.1],mood=0,smile=.35,open=0,nhai=0,tay=null,giua=null,cam=null,cao=1,lac=1,lid=.12,bo=0,quay=0,mu=1,co=0,vo=1,lanh=0,troi=0,ngu=0}=o;
  const B=mix(NG,'#a9dcf2',lanh),B2=mix(NG2,'#6fa9d0',lanh),b=bo?6*sin(t*bo*TAU):0,ny=co*70;at(x,y,rot,s*dir,s);if(o.bong!==0)softShadow(-10,6,220,26,.32);
  // chân lượn
  g.beginPath();g.moveTo(-290-b,3);g.quadraticCurveTo(-190,-10,-128,-52);g.lineTo(70,-60);g.quadraticCurveTo(94,-80,98,-140+ny);g.quadraticCurveTo(102,-226+ny,168,-226+ny);g.quadraticCurveTo(238,-224+ny,238,-158+ny);g.quadraticCurveTo(236,-112+ny,206,-92+ny*.6);g.quadraticCurveTo(186,-60,206+b,-22);g.quadraticCurveTo(214+b,2,188+b,2);
  for(let i=0;i<9;i++){const q=188-i*47;g.quadraticCurveTo(q-12,(bo?8*sin(t*bo*TAU+i*1.3):3),q-47,2)}g.closePath();fill(B);
  clip(()=>{g.moveTo(-290,3);g.quadraticCurveTo(-190,-10,-128,-52);g.lineTo(70,-60);g.quadraticCurveTo(94,-80,98,-140+ny);g.quadraticCurveTo(102,-226+ny,168,-226+ny);g.quadraticCurveTo(238,-224+ny,238,-158+ny);g.quadraticCurveTo(236,-112+ny,206,-92+ny*.6);g.quadraticCurveTo(186,-60,206,-22);g.lineTo(214,20);g.lineTo(-300,20)},()=>{path('M-300 10Q-120-30 60-24Q160-20 230-26V30H-300Z',B2);path(`M98 ${-140+ny}Q92-60 60-50L130-40Q124-90 132 ${-150+ny}Z`,B2);for(let i=0;i<4;i++)oval(214-i*4,-118+i*24+ny*.6,20,7,lite(B,.35),-.1);oval(150,-206+ny,40,12,lite(B,.4),-.2)});
  // khăn quàng ca rô
  path(`M92 ${-120+ny}Q150 ${-88+ny} 218 ${-98+ny}L212 ${-72+ny}Q146 ${-60+ny} 90 ${-92+ny}Z`,DO);path(`M110 ${-94+ny}L82 ${-46+ny}L118 ${-52+ny}L128 ${-86+ny}Z`,dark(DO,.18));for(let i=0;i<5;i++)dot(112+i*22,-98+ny+[0,8,10,8,2][i],4.5,KEM);
  // vỏ = hộp thước dây
  if(vo){at(-58,-158,.05*sin(t*1.7)*lac);dot(6,10,142,'#0a103599');dot(0,0,142,VG2);dot(-3,-4,136,VG);for(let i=0;i<16;i++){const a=i/16*TAU+quay;at(cos(a)*128,sin(a)*128,a);box(-9,-9,18,18,'#c97d0c',5);done()}
  dot(0,0,108,MUC);dot(0,0,100,'#26306e');g.save();g.rotate(-quay*1.0);g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU*2.9,r=22+i/90*72;i?g.lineTo(cos(a)*r,sin(a)*r):g.moveTo(r,0)}pen('#b8740c',21);g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU*2.9,r=22+i/90*72;i?g.lineTo(cos(a)*r,sin(a)*r):g.moveTo(r,0)}pen('#ffd35a',16);for(let i=0;i<46;i++){const q=i/46,a=q*TAU*2.9,r=22+q*72;line(cos(a)*(r-7),sin(a)*(r-7),cos(a)*(r+(i%5?-1:7)),sin(a)*(r+(i%5?-1:7)),i%5?MUC:DO,3)}g.restore();
  dot(0,0,24,'#dfe8f7');dot(0,0,15,THEP);at(0,0,-quay);box(-12,-3,24,6,THEP2,2);done();ring(0,0,124,'#ffe28a',7,-2.7,-1.5);done();
  box(44,-122,46,36,'#c97d0c',9);box(66,-114,26,20,MUC,4)}
  // cuống mắt, mũ
  const m1=[118-10*cos(t*1.1),-322*cao+(1-cao)*-230+ny+5*sin(t*1.6)],m2=[214+8*sin(t*1.3),-330*cao+(1-cao)*-230+ny+5*sin(t*1.4+1)];
  curve(140,-206+ny,126,-260+ny,m1[0],m1[1]+14,B2,25);curve(196,-206+ny,206,-262+ny,m2[0],m2[1]+14,B,25);
  if(mu){path(`M104 ${-206+ny}Q106 ${-262+ny} 166 ${-262+ny}Q226 ${-260+ny} 232 ${-206+ny}Z`,CM);path(`M182 ${-261+ny}Q226 ${-256+ny} 232 ${-206+ny}H196Z`,dark(CM,.2));path(`M96 ${-210+ny}Q170 ${-228+ny} 268 ${-204+ny}Q272 ${-190+ny} 254 ${-190+ny}Q170 ${-206+ny} 100 ${-190+ny}Z`,'#d9560f');dot(166,-262+ny,8,'#d9560f');
    at(100,-214+ny,-.32);box(-70,-8,92,15,VG,3);poly([[-70,-8],[-92,-.5],[-70,7]],KEM);poly([[-84,-3],[-92,-.5],[-84,2]],MUC);box(14,-8,14,15,'#ff8fa0',4);done();
    curve(140,-216+ny,130,-262+ny,m1[0]+1,m1[1]+30,B2,24);curve(196,-216+ny,205,-264+ny,m2[0]-1,m2[1]+30,B,24)}
  for(const [i,m] of [m1,m2].entries()){dot(m[0],m[1],36,i?B:B2);eye(m[0]+3,m[1]+1,28,{look,lid:ngu?.9:lid,lidc:i?dark(B,.12):dark(B2,.12),iris:MUC,shut:ngu||blink(t,.3)>.45?1:0});const k=(i?1:-1)*mood*11;at(m[0]+2,m[1]-37,.12*(i?1:-1)-k*.03);path('M-30 6Q-26-14 0-13Q28-13 32 4Q14-3 0-1Q-14-2-30 6Z',KEM);done()}
  // miệng
  const nh=nhai?abs(sin(t*9))*.5*nhai:0;oval(196,-136+ny,12,7,'#ff7d7055');mouth(214,-152+ny,40,{smile,open:max(open,nh),c:'#16403f',lw:7});
  if(lanh>.2)for(let i=0;i<7;i++){const q=[[-150,-40],[-190,-250],[20,-290],[120,-60],[190,-210],[232,-120],[-80,-18]][i];mo(lanh,()=>poly([[q[0]-13,q[1]],[q[0]+13,q[1]],[q[0],q[1]+44+rand(i)*34]],'#e6f7ff'))}
  if(tay){const [u,v]=tay,[i,j]=giua||[lerp(KHE[0],u,.55),lerp(KHE[1],v,.4)+70];thuoc(KHE[0]+14,KHE[1],i,j,u,v,o.rong||22,{troi});if(cam){g.save();g.translate(u,v);cam();g.restore()}}
  done()}
// ---------- TỜ ĐƠN = CHIẾC LÁ. mat 0 = mặt trước, 1 = mặt sau; cong = cuộn về phía nắng; can = vết gặm ----------
const VIEN=(()=>{const p=[];const E=(a,b,c,d,n)=>{for(let i=0;i<n;i++){const k=i/n;p.push([lerp(a,c,k),lerp(b,d,k)]);p.push([lerp(a,c,k+.62/n)+(d-b)/n*.16,lerp(b,d,k+.62/n)-(c-a)/n*.16])}};E(-150,-196,150,-204,7);E(150,-204,162,190,9);E(162,190,-146,204,7);E(-146,204,-150,-196,9);return p})();
function don(x,y,s,rot=0,o={}){const {mat=0,cong=0,can=0,sang=0,chu=1,ve=1,rung=1,t=T,sx=1}=o,c=mat?'#4fae5b':'#a8dcae',c2=mat?'#2f8a4a':'#7cc290';at(x,y,rot+.02*sin(t*1.9)*rung,s*sx,s);
  const bien=([a,b])=>[a+cong*(b/200)*(b/200)*46*(b<0?1:.3),b-cong*(a/150)*(a/150)*40*(a>0?1:.4)];
  const P2=()=>{VIEN.map(bien).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  g.save();if(can>0)for(const [a,b,r] of[[160,-196,72],[104,-218,44],[186,-126,46]].map(([a,b,r])=>[mat?a:-a,b,r])){g.beginPath();g.rect(-400,-400,800,800);g.moveTo(a+r*can,b);g.arc(a,b,r*can,0,TAU,true);g.clip()}{g.save();g.translate(9,13);g.beginPath();P2();fill('#0a103544');g.restore();
   g.beginPath();P2();fill(c);clip(P2,()=>{
    mo(.55,()=>path('M-170-210Q-60-120-70 0Q-80 130-170 220Z',c2));mo(.5,()=>{poly([[60,-230],[200,-230],[200,230],[130,230]],lite(c,.4))});
    const k=mat?1:.15;mo(k,()=>{const v=sang?'#eaffb0':mat?'#d5f2a8':'#4f9a6a',w=mat?1:.7;curve(-4,215,10,0,2,-215,v,13*w);for(let i=0;i<6;i++){const yy=150-i*62;for(const d of[-1,1]){curve(2,yy,d*70,yy-24,d*170,yy-92,v,7*w);for(let j=1;j<4;j++){const p=quad([2,yy],[d*70,yy-24],[d*170,yy-92],j*.27);curve(p[0],p[1],p[0]+d*10,p[1]+22,p[0]+d*34,p[1]+34,v,3*w)}}}});
    if(!mat){if(ve){for(let i=0;i<10;i++){const a=i/10*TAU+.2;line(cos(a)*52,-70+sin(a)*52,cos(a)*70,-70+sin(a)*70,'#1f6a4c',7)}ring(0,-70,38,'#1f6a4c',8);const q=ve===1?1:ve-1;ring(0,-70,98,'#1f6a4c',8,-1.2,-1.2+TAU*1.04*clamp(q))}
      if(chu===1){text(-2,99,'SAME AGAIN,\nBUT BIGGER',38,{c:'#134a38',w:900,line:1.2})}else if(chu===2){for(const [yy,w] of[[72,200],[112,180]])box(-w/2,yy-8,w,16,'#1f6a4c',8)}}
    if(sang)mo(sang*.6,()=>glow(20,-20,260,'#f6ffb0',.8))})}g.restore();
  done()}
// ---------- cục than in hình dương xỉ ----------
function than(x,y,s,o={}){const {rot=0,xi=1,sang=0}=o;at(x,y,rot,s);softShadow(0,104,150,18,.4);const p=[[-140,40],[-118,-50],[-52,-104],[34,-112],[112,-70],[146,10],[120,80],[40,106],[-70,104]];poly(p,'#1b1e3a');clip(()=>poly2(p),()=>{poly([[-140,40],[-118,-50],[-52,-104],[-20,-30],[-66,50]],'#363b66');poly([[-52,-104],[34,-112],[60,-40],[-20,-30]],'#4d5488');poly([[34,-112],[112,-70],[146,10],[60,-40]],'#2a2e55');poly([[-20,-30],[60,-40],[78,60],[-66,50]],'#23274a');poly([[-52,-104],[-30,-106],[-6,-34],[-20,-30]],'#6b74ad');
    if(xi){mo(.85,()=>{g.beginPath();g.moveTo(-34,58);g.quadraticCurveTo(6,20,50,-32);pen('#8a93c9',5);for(let i=0;i<8;i++){const q=quad([-34,58],[6,20],[50,-32],.08+i*.12),l=34-i*3.3;for(const d of[-1,1]){at(q[0],q[1],-.9+d*1.0);oval(l*.55,0,l*.6,5.5,'#8a93c9');done()}}})}});if(sang)glow(0,0,220,'#ffd24a',sang);done()}
// ---------- xe tải của chủ thầu ----------
function xe(x,y,s,o={}){const {rot=0,lua=1,dir=1,t=T,ben=1,den=0,cua=1}=o;at(x,y+3*sin(t*13)*(lua?1:0),rot,s*dir,s);
  if(lua){at(-252,-58,-PI/2,1,1);trong(0,8,0,1,()=>flame(0,0,.95+.12*sin(t*21),{t}));done()}
  path('M-250-92L-214-86V-30L-250-24Z','#6f7fa8');path('M-250-92L-240-90V-26L-250-24Z',MUC);
  box(-218,-84,430,50,MUC,10);path('M-214-88V-172H40V-88Z',VG);path('M-214-88V-104H40V-88Z',VG2);for(let i=0;i<5;i++)box(-204+i*50,-164,10,72,'#d98e10',4);box(-222,-180,270,16,'#ffd968',6);
  path('M50-84V-206Q50-224 70-224H142Q160-224 170-206L206-140Q222-134 222-116V-84Z',CM);path('M50-84V-104H222V-84Z','#d9560f');path('M68-206H140Q150-206 154-198L184-142H68Z',cua?'#1a2560':'#8fe0ff');path('M68-206H104L82-142H68Z','#ffffff40');box(196,-122,22,20,'#fff3b0',6);if(den){mo(.5,()=>poly([[216,-112],[560,-190],[560,-10]],hgrad(216,560,'#fff3b0','#fff3b000')))}
  box(62,-128,30,7,'#8a3408',3);for(const q of[-140,132]){dot(q,-34,42,'#0d1238');dot(q,-34,30,'#36406f');dot(q,-34,13,THEP);for(let i=0;i<5;i++){const a=i/5*TAU+t*(lua?9:0);dot(q+cos(a)*21,-34+sin(a)*21,4,'#9fb0cf')}}
  if(ben){line(-200,-180,-200,-236,'#d9560f',9);dot(-200,-242,11,frac(t*1.3)<.5?'#ffef9a':'#ff9a26');if(frac(t*1.3)<.5)glow(-200,-242,60,'#ffd24a',.7)}done()}
// ---------- găng tay của người xem (góc nhìn thứ nhất). (x,y) = điểm nắm ----------
function gang(x,y,s,o={}){const {ben=1,rot=0,nam=1,c='#ff8a2e'}=o;at(x,y,rot,s*ben,s);path('M-30 60C-70 120-90 230-150 1000H190C150 460 110 180 92 60Z','#2f57d6');path('M40 60C74 180 96 460 130 1000H190C150 460 110 180 92 60Z','#2144ad');box(-58,54,164,44,KEM,18);box(56,54,50,44,'#e9d3a4',18);
  path('M-62 66C-92 10-84-52-40-74C10-96 86-84 104-36C118 6 110 46 98 66Z',c);path('M58-78C96-70 110-30 108 10Q106 44 98 66H60C84 20 82-38 58-78Z',dark(c,.18));if(nam)for(let i=0;i<4;i++){at(-46+i*42,-66+[8,-4,-2,8][i],-.06+i*.05);box(-20,-34,40,74,i%2?dark(c,.07):c,20);box(-13,-28,14,22,lite(c,.35),8);done()}else for(let i=0;i<4;i++){at(-46+i*42,-60,-.28+i*.19);box(-19,-104,38,130,i%2?dark(c,.07):c,19);box(-12,-98,12,30,lite(c,.35),7);done()}
  at(-70,2,nam?.5:-.7);box(-20,-74,40,96,dark(c,.1),20);done();done()}
// ---------- TẤM HỨNG NẮNG: cánh lục giác mỏng, khung vàng ----------
function tam(x,y,r,o={}){const {rot=0,ng=.55,xoay=0,sang=.5,mau=0,chan=1}=o;if(r<1.2)return;at(x,y,rot,1,1);const H6=k=>Array.from({length:6},(_,i)=>{const a=i/6*TAU+xoay;return[cos(a)*r*k,sin(a)*r*k*ng]}),A=H6(1);
  if(r<9){poly(A,sang>.5?'#ffe79a':'#7fb6ff');done();return}
  if(chan&&r>26){poly(H6(.34).map(([a,b])=>[a,b+r*.2]),MUC);for(let i=0;i<3;i++){const p=A[i*2];line(p[0]*.9,p[1]*.9,0,r*.26,'#8fa3cf',max(1.5,r*.022))}}
  const M=mau?['#ffd35a','#ffb52e','#ffe79a']:['#4f8dff','#2f63e6','#9fd0ff'];poly(A,M[0]);for(let i=0;i<6;i++){const p=A[i],q=A[(i+1)%6];poly([[0,0],p,q],mix(M[i%3===0?2:i%3===1?0:1],'#fff6c8',sang*(.75-.13*i)))}
  if(r>22)for(const k of[.36,.68])poly(H6(k),'#ffffff70',max(1,r*.018),true);poly(A,VG,max(1.5,r*.07));if(r>16){for(const p of A)dot(p[0],p[1],r*.065,CM);dot(0,0,r*.11,CM);dot(0,0,r*.055,KEM)}done()}
// bầy trên quỹ đạo nghiêng quanh (x,y); lop: 'sau' hoặc 'truoc' (so với Mặt Trời)
function bay(x,y,R,o={}){const {n=160,t=T,lop='truoc',r=13,p=1,ng=.34,sp=.05,vanh=5,ve=1}=o;for(let v=0;v<vanh;v++){const nghieng=-.9+v*1.8/max(1,vanh-1)+.18,RR=R*(1+.07*((v*2)%3)),dem=floor(n/vanh);at(x,y,nghieng);if(ve){g.beginPath();g.ellipse(0,0,RR,RR*ng,0,lop==='truoc'?0:PI,lop==='truoc'?PI:TAU);pen('#cfe8ff44',2.5)}
    for(let i=0;i<dem;i++){if(rand(i*3+v*17)>p)continue;const a=(i+.5*rand(i+v*9))/dem*TAU+t*sp*(1+.12*v)*TAU,z=sin(a);if((z>0)!==(lop==='truoc'))continue;tam(cos(a)*RR,z*RR*ng,r*(1+.34*z)*(.8+.4*rand(i+v)),{rot:-nghieng,ng:.75,xoay:i,sang:z>0?.25:.85,mau:z<0,chan:0})}done()}}
// ---------- VỎ THÉP: quả cầu ghép tấm. nua='trai'/'phai' để tách đôi; meo = nhăn; mo = độ mờ ----------
function voThep(x,y,r,o={}){const {xoay=0,meo=0,c=THEP,nua=0,t=0,day=0,do_=0}=o;at(x,y);const viền=()=>{const n=60;for(let i=0;i<=n;i++){const a=i/n*TAU,k=r*(1-meo*(.2*abs(sin(a*3.5+1))+.12*abs(sin(a*7+t*2))));i?g.lineTo(cos(a)*k,sin(a)*k):g.moveTo(cos(a)*k,sin(a)*k)}g.closePath()};
  clip(()=>{if(nua)g.rect(nua==='trai'?-r*1.4:0,-r*1.4,r*1.4,r*2.8);else g.rect(-r*1.5,-r*1.5,r*3,r*3)},()=>{g.beginPath();viền();fill(dark(c,.35));clip(viền,()=>{dot(-r*.1,-r*.12,r*.97,c);dot(-r*.26,-r*.3,r*.66,lite(c,.22));dot(-r*.38,-r*.42,r*.34,lite(c,.42));
    for(let i=-3;i<=3;i++){const yy=sin(i*.42)*r;g.beginPath();g.ellipse(0,yy,sqrt(max(0,r*r-yy*yy)),r*.1,0,0,PI);pen('#4d5d8c',r*.014)}
    for(let i=0;i<9;i++){const q=cos((i/9)*PI+frac(xoay)*PI/9);g.beginPath();g.ellipse(0,0,abs(q)*r,r,0,q>0?-PI/2:PI/2,q>0?PI/2:PI*1.5);pen('#4d5d8c',r*.014)}
    for(let i=0;i<40;i++){const a=rand(i)*TAU,q=r*.95*sqrt(rand(i+9));dot(cos(a)*q,sin(a)*q,r*.011,'#dfe8f7')}
    if(meo>0)for(let i=0;i<9;i++){const a=i/9*TAU+.4,q=r*.95;poly([[cos(a)*q,sin(a)*q],[cos(a+.16)*q*.62,sin(a+.16)*q*.62],[cos(a+.34)*q*.9,sin(a+.34)*q*.9]],alpha('#2a3566',.55*meo*2))}
    if(do_)mo(do_,()=>dot(o.dx||0,o.dy||0,r*.7,rgrad(o.dx||0,o.dy||0,0,r*.7,'#ff5a1a','#ff5a1a00')))});g.beginPath();viền();pen('#36457d',r*.025)});done()}
// mặt cắt vỏ: vành dày nhìn vào trong
function catVo(x,y,r,o={}){const {d=.07,meo=0,c=THEP,t=T}=o;const p=k=>Array.from({length:72},(_,i)=>{const a=i/72*TAU,q=r*k*(1-meo*(.16*abs(sin(a*3+.7))+.1*abs(sin(a*8+1))));return[x+cos(a)*q,y+sin(a)*q]});g.beginPath();poly2(p(1));poly2(p(1-d).reverse());fill(dark(c,.12));g.beginPath();poly2(p(1-d*.25));poly2(p(1-d*.62).reverse());fill(lite(c,.18));poly(p(1),'#36457d',5);poly(p(1-d),'#36457d',5);for(let i=0;i<36;i++){const q=p(1-d*.5)[i*2];dot(q[0],q[1],r*d*.14,'#e8f0ff');dot(q[0]+1,q[1]+2,r*d*.07,'#6f7fa8')}}
// ---------- SAO THỦY ----------
function saoThuy(x,y,r,o={}){const {ang=-2.3,mat=1,look=[0,0],ngu=0,mood=0,smile=.2,open=0,mui=0,t=T,xoay=0,day=0}=o;
  sphere(x,y,r,'#a493b8',{ang,sh:'#4a3c7a',li:'#e8d9d2',rim:'#ffe6b8',draw(R){for(let i=0;i<9;i++){const a=rand(i+40)*TAU,q=R*.85*sqrt(rand(i+61));mo(.4,()=>oval(cos(a)*q,sin(a)*q,R*(.16+.16*rand(i)),R*(.08+.1*rand(i+5)),i%2?'#8a78a6':'#bba9c6',a))}
    for(let i=0;i<26;i++){const a=rand(i+3)*TAU+xoay,q=R*.94*sqrt(rand(i+31)),k=R*(.03+.085*pow(rand(i+77),2)),u=cos(a)*q,v=sin(a)*q;if(mat&&abs(v+R*.05)<R*.26&&abs(u)<R*.5)continue;oval(u,v,k,k*.86,'#76659a',a);g.beginPath();g.ellipse(u,v,k,k*.86,a,.2,2.6);pen('#d8c8d4',R*.012);oval(u+k*.12,v+k*.16,k*.6,k*.5,'#8c7aa8',a)}
    for(const [u,v] of[[-.55,.52],[.62,-.55]])for(let i=0;i<11;i++){const a=i/11*TAU+rand(i);line(u*R+cos(a)*R*.05,v*R+sin(a)*R*.05,u*R+cos(a)*R*(.12+.14*rand(i+8)),v*R+sin(a)*R*(.12+.14*rand(i+8)),'#eadfe6aa',R*.012)}}});
  if(mui>0){const a0=-.05,b=lp(0,1.25,mui);clip(()=>{g.moveTo(x,y);g.arc(x,y,r*.995,a0-b/2,a0+b/2);g.closePath()},()=>{dot(x,y,r,'#6b4a4a');dot(x,y,r*.985,'#a4714f');for(let i=0;i<24;i++){const a=a0-.7+1.4*rand(i),q=r*(.87+.1*rand(i+4));dot(x+cos(a)*q,y+sin(a)*q,r*.012,'#c99468')}dot(x,y,r*.85,'#7d8fbf');dot(x,y,r*.82,'#c5d2ee');dot(x,y,r*.6,'#e4ecfb');dot(x,y,r*.36,'#ffe9b0');for(let i=0;i<10;i++){const a=a0-.55+1.1*rand(i+20),q=r*(.3+.48*rand(i+50));line(x+cos(a)*q,y+sin(a)*q,x+cos(a)*(q+r*.07),y+sin(a)*(q+r*.07),'#ffffffcc',r*.013)}});g.beginPath();g.moveTo(x+cos(a0-b/2)*r,y+sin(a0-b/2)*r);g.lineTo(x,y);g.lineTo(x+cos(a0+b/2)*r,y+sin(a0+b/2)*r);pen('#3d2f66',r*.014)}
  if(mat){const X=x-(mui?r*.42*mui:0);oval(X-r*.36,y+r*.2,r*.08,r*.045,'#e8849a88');oval(X+r*.36,y+r*.2,r*.08,r*.045,mui>.3?'#0000':'#e8849a88');eyes(X,y-r*.02,r*.105,{gap:3.4,look,mood,bc:'#3d2f66',iris:'#2a1f50',lid:ngu?.95:.1,lidc:'#8a78a6',shut:ngu||undefined});mouth(X,y+r*.2,r*.2,{smile,open,c:'#3d2f66'})}}
// ---------- hóa đơn cuộn dài ----------
function giay(x,y,w,h,o={}){const {rot=0,c=KEM,rang=1,dong=0}=o;at(x,y,rot);box(10,14,w,h,'#0a103544');const n=max(4,round(w/34));g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h);if(rang)for(let i=n;i>=0;i--){g.lineTo((i-.0)*w/n,h);if(i)g.lineTo((i-.5)*w/n,h+16)}else g.lineTo(0,h);g.closePath();fill(c);box(0,0,w*.06,h,'#ecd9ac');for(let i=0;i<dong;i++)box(w*.14,60+i*64,w*(.4+.3*rand(i)),12,'#cdb98c',6);if(o.ve)o.ve();done()}
// ---------- tiện ích dựng cảnh ----------
const pha=(s,...m)=>{let i=0;while(i<m.length&&s.t>=m[i])i++;const a=i?m[i-1]:0,b=i<m.length?m[i]:s.d;return{i,t:s.t-a,k:clamp((s.t-a)/max(.01,b-a)),d:b-a}};
function xeSen(x,y,s,o={}){const {rot=0,dir=1,nhun=1}=o;at(x,y,rot,s*dir,s);sen(-110,-92+(nhun?4*sin(T*11):0),.8,{bong:0,...(o.sen||{})});done();xe(x,y,s,{rot,dir,...o})}
// thước quấn ngang xích đạo quả cầu: p 0..1 chạy một vòng (nửa sau khuất sau lưng)
function quanh(x,y,R,ng,p,w=30){const f=clamp(p/.5),pts=[];const n=80;for(let i=0;i<=n*f;i++){const a=PI-i/n*PI;pts.push([x+cos(a)*R,y+sin(a)*R*ng])}if(pts.length>1){for(const [c,k] of[['#b8740c',w+8],[VG,w]]){g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));pen(c,k)}for(let i=0;i<pts.length;i++){const a=PI-i/n*PI,l=i%5?w*.42:w*.9;line(pts[i][0],pts[i][1]-w*.5,pts[i][0],pts[i][1]-w*.5+l*(.4+.6*sin(a)),i%5?MUC:DO,3.4)}const e=pts[pts.length-1];if(f<1){box(e[0]-10,e[1]-22,20,48,'#dfe8f7',4)}}
  if(p>=1){const e=[x-R,y];box(e[0]-16,e[1]-26,30,52,'#dfe8f7',5);dot(e[0],e[1],6,THEP2)}}
const tan=(x,y,t,o={})=>{for(let i=0;i<(o.n||14);i++){const k=frac(rand(i+3)+t*(.35+.3*rand(i))),a=-PI/2+(rand(i+9)-.5)*1.8;mo((1-k)*.9,()=>dot(x+cos(a)*k*(o.r||260)+18*sin(t*5+i),y+sin(a)*k*(o.r||260),(o.s||7)*(1-k*.6),i%3?'#ffb52e':'#ff5a1a'))}};      // tàn lửa bay lên
function mayBuoiSang(o={}){const {c=['#2aa6d6','#7fd6e4','#ffe9b0'],n=5}=o;bg(...c);clouds(n,{c:'#ffffff',y0:90,y1:420,seed:o.seed||4,s:1.1,a:.85})}
