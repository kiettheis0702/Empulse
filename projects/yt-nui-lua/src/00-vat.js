// ===== VẬT VÀ NHÂN VẬT CHỦ ĐẠO: giải đấu núi lửa =====
const DA='#4b2a5e',THAN='#1f0c33',NGOC='#19c2a4',NGOC2='#0c7f7c',KEM='#fff1d6',DO='#ff4f2e',CAM='#ff9a2e',VANG='#ffd35c';
const LUA=['#c81f3a','#ff5a26','#ffb030','#fff0a6'];
const amp1=(t,a=1)=>a*(sin(t*31)+.6*sin(t*53+1)+.45*sin(t*17+2))*.5;          // tín hiệu rung của cây kim
// ---------- hòn đá, giọt lửa ----------
function cuc(x,y,r,seed=1,rot=0,o={}){const {c='#5a3a63',nong=0}=o;if(r<=0)return;if(nong)glow(x,y,r*2.4,'#ff7a26',.55*nong);at(x,y,rot);
  const p=Array.from({length:8},(_,i)=>{const a=i/8*TAU,k=r*(.78+.34*rand(seed*5.3+i));return[cos(a)*k,sin(a)*k]}),m=mix(c,'#ff6a2a',nong*.75);poly(p,dark(m,.34));poly(p.map(([a,b])=>[a*.86-r*.1,b*.84-r*.12]),m);poly([p[4],p[5],p[6],[0,-r*.1]],lite(m,.26));if(r>14){dot(r*.18,r*.2,r*.1,dark(m,.4));dot(-r*.2,r*.32,r*.07,dark(m,.4))}done()}
function daBay(x,y,t,o={}){                    // đá bay cầu vồng, phun liên tục. t<0: chưa phun. dir lệch hướng
  const {n=16,v=900,g2=1100,xoe=.5,dir=0,chu=1.7,r=20,seed=3,tat=1e9,c}=o;for(let i=0;i<n;i++){const u=t-i*chu/n;if(u<0)continue;const k=floor(u/chu),q=u-k*chu;if(t-q>tat)continue;const id=seed+i*7.7+k*31.3,a=-PI/2+dir+(rand(id)-.5)*2*xoe,vv=v*(.6+.5*rand(id+1)),px=x+cos(a)*vv*q,py=y+sin(a)*vv*q+g2*q*q/2,rr=r*(.45+.8*rand(id+2));
    for(let j=3;j>0;j--){const w=max(0,q-j*.035);g.save();fade(.28-.06*j);dot(x+cos(a)*vv*w,y+sin(a)*vv*w+g2*w*w/2,rr*(1-.16*j),'#ff8a2e');g.restore()}cuc(px,py,rr,id%97,q*5*(rand(id)-.5)*2,{nong:clamp(1.1-q*.55),c})}}
// ---------- cột tro súp lơ: ba lớp tông, cuộn lên, chân rực lửa, đầu tỏa dù ----------
function cot(x,y,h,o={}){const {w=110,k=1,c=['#2c1240','#5d2a63','#94477c'],lua='#ff6a2a',n=54,t=T,sp=.11,du=.9,seed=1,nghieng=0,set=0,chan=1,day=0}=o;if(k<=0)return;const H2=h*outCubic(k);
  if(chan)glow(x,y-20,w*3.2,lua,.75);
  const ps=[];for(let i=0;i<n;i++){const u=frac(i/n+t*sp),b=rand(seed+i*3.7)-.5,z=u*H2,m=.62+1.05*u+.2*sin(i*2.3+t*.8),e=smooth(u/.12)*(1-smooth((u-.88)/.12)*.6);ps.push([x+b*w*(1.1+1.7*u)+nghieng*u*u*H2,y-z,w*m*.62*(.25+.75*e),u])}
  if(du>0&&k>.55){const q=smooth((k-.55)/.45)*du;for(let r=0;r<2;r++){const m2=r?11:17;for(let i=0;i<m2;i++){const f=(i/(m2-1)-.5)*2,a=abs(f);ps.push([x+nghieng*H2+f*w*(r?3.6:5.4)*q+14*sin(t*.7+i+r),y-H2+w*(r?-.62:.1)*q+w*.35*a*a*q+(rand(i+r*20)-.5)*w*.3+14*sin(t*.9+i*1.7),w*(r?1:1.1)*(1-.42*a)*(.4+.6*q)*(.85+.3*rand(i*3+r)),1])}}}
  for(const p of ps)dot(p[0]+p[2]*.12,p[1]+p[2]*.2,p[2]*1.06,c[0]);
  if(chan){g.save();const top=H2*.42;poly([[x-w*.42,y+10],[x-w*.2,y-top],[x+w*.2,y-top],[x+w*.42,y+10]],vgrad(y-top,y,alpha(lua,0),alpha(lua,.75),'#ffd35c'));g.restore()}
  for(const p of ps){const f=clamp(1-p[3]*2.6)*chan;dot(p[0]-p[2]*.06,p[1]-p[2]*.06,p[2]*.84,mix(c[1],lua,f*.7))}
  for(const p of ps){const f=clamp(1-p[3]*2.6)*chan;dot(p[0]-p[2]*.26,p[1]-p[2]*.28,p[2]*.5,mix(c[2],'#ffc04a',f*.8))}
  if(set)for(let i=0;i<3;i++){const q=frac(t*.9+i*.37),on=q<.12;if(on){const a=x+(rand(floor(t*.9+i*.37)+i*9)-.5)*w*3,b=y-H2*(.45+.35*rand(floor(t*.9+i*.37)+i*5)),d=[[a,b]];for(let j=1;j<6;j++)d.push([a+(rand(j+i*7+floor(t*.9))-.5)*110,b+j*46]);poly(d,'#ffffff',9,false);poly(d,'#c9a6ff',4,false);glow(a,b+90,260,'#d9c2ff',.6)}}}
// ---------- NÚI: một thân nhiều dáng, có mặt, tay, tuyết, rừng, dung nham, phồng, cụt đỉnh ----------
const nuiX=(w,r,e)=>v=>r+(w-r)*pow(clamp(v),e);
function nui(x,y,s,o={}){const {w=300,h=420,r=44,e=1.75,c='#8a4a8f',sh=dark(c,.34),li=lite(c,.24),seed=1,cat=0,tuyet=0,lua=.7,dn=0,mat=1,look=[0,0],smile=.6,open=0,mood=0,shut,lid=0,eyeY=.5,eyeR=27,gap=2.7,phong=0,rung=0,ep=0,tay,cay=0,bong=1,ng=0,ma=1,su=1,mieng=1,lidc}=o,X=nuiX(w,r,e),Y=v=>-h*(1-v),R=X(cat);
  const jx=rung?shake(rung*14)[0]:0;at(x+jx,y,ng,s*(1+ep*.14),s*(1-ep*.16));if(bong)softShadow(0,6,w*1.18,26,.45);
  const N=16,ph=v=>phong*exp(-pow((v-.36)/.17,2)),nz=(i,k)=>(i>0&&i<N?(rand(seed*9+i*2.7+k)-.5)*w*.035:0);
  const L=[],Q=[];for(let i=0;i<=N;i++){const v=lerp(cat,1,i/N);L.push([-X(v)-ph(v)+nz(i,1),Y(v)]);Q.push([X(v)+nz(i,40),Y(v)])}
  const body=()=>{g.moveTo(...L[0]);for(const p of L)g.lineTo(...p);g.lineTo(w,14);g.lineTo(-w,14);for(let i=N;i>=0;i--)g.lineTo(...Q[i]);const k=R*.16;for(let i=1;i<6;i++)g.lineTo(R-2*R*i/6,Y(cat)+(i%2?k:-k*.4));g.closePath()};
  // miệng núi phía sau
  oval(0,Y(cat),R,R*.24,dark(c,.55));if(lua>0){glow(0,Y(cat)-6,R*2.6,'#ff6a2a',.55*lua);oval(0,Y(cat)+R*.03,R*.8,R*.17,mix(dark(c,.5),'#ff8a2e',lua))}
  clip(body,()=>{g.fillStyle=c;g.fillRect(-w*2,-h*1.2,w*4,h*1.4);
    // sườn khuất và nếp gãy
    const zz=[[R*.2,Y(cat)-40]];for(let i=0;i<=9;i++){const v=lerp(cat,1,i/9);zz.push([X(v)*(i%2?.36:.1)+(rand(seed+i)-.5)*18,Y(v)])}poly([...zz,[w*1.6,20],[w*1.6,-h*1.2]],sh);
    for(let i=0;i<7;i++){const f=-.78+i*.24+(rand(seed+i*5)-.5)*.1,v1=cat+(1-cat)*(.1+.16*rand(seed+i*2)),v2=cat+(1-cat)*(.72+.28*rand(seed+i*3));if(f>.1&&f<.3)continue;const a=X(v1)*f,b=X(v2)*f*1.05,ww=w*.055*(1+rand(seed+i));poly([[a,Y(v1)],[b-ww*(f<.1?.2:1),Y(v2)],[b+ww*(f<.1?1:.2),Y(v2)+12]],f<.1?dark(c,.13):dark(sh,.18))}
    g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]+4,p[1]):g.moveTo(p[0]+4,p[1]));pen(li,w*.05);
    for(let i=0;i<9;i++){const v=lerp(cat+.12,.96,rand(seed+i*11)),f=(rand(seed+i*13)-.62)*1.3;oval(X(v)*f,Y(v),w*(.02+.03*rand(i)),w*.012,f<.1?li:lite(sh,.14))}
    if(phong>8){const v=.36;glow(-X(v)-phong*.5,Y(v),phong*1.5,'#ff8a5a',.5);for(let i=0;i<4;i++)curve(-X(v)-phong*.9+i*10,Y(v)-30+i*22,-X(v)+10,Y(v)-20+i*20,-X(v)+44,Y(v)-34+i*28,dark(c,.35),4)}
    if(tuyet>cat){const pts=[[-w*1.2,-h*1.2],[w*1.2,-h*1.2]],pl=[];for(let i=0;i<=12;i++){const f=1-i/6;pl.push([X(tuyet)*1.25*f,Y(tuyet)+(i%2?h*.075:-h*.035)+(rand(seed+i*7)-.5)*h*.05])}poly([...pts,...pl],'#ffffff');clip(()=>poly2([...zz,[w*1.6,20],[w*1.6,-h*1.2]]),()=>poly([...pts,...pl],'#b9c8f0'))}
    if(cay)for(let i=0;i<64*cay;i++){const v=lerp(cat+.02,1.02,sqrt((i+.5)/(64*cay))),f=(rand(seed+i*3.1)-.5)*2.04,px=X(v)*f,py=Y(v),rr=w*(.07+.05*rand(i+4)),m=f>.12?dark('#2fa866',.3):'#2fa866';dot(px,py+rr*.2,rr,dark(m,.22));dot(px-rr*.14,py-rr*.1,rr*.8,m);dot(px-rr*.32,py-rr*.34,rr*.36,lite(m,.2))}
    if(dn>0){const dg=[[-.42,1,.9],[.16,2,1],[.62,3,.72]];for(const[f,q,d]of dg){const m=dn*d,pt=[];for(let i=0;i<=12;i++){const v=lerp(cat+.005,1,i/12*m);pt.push([X(v)*f*(.55+.45*i/12)+sin(i*1.3+q)*w*.03,Y(v)])}for(const[cc,ww]of[['#a3182f',.105],['#ff5a26',.08],['#ffb030',.045],['#fff0a6',.016]]){smoothPts(pt,false);pen(cc,w*ww)}const l=pt[12];dot(l[0],l[1],w*.052,'#ff5a26');dot(l[0],l[1],w*.03,'#ffb030')}}});
  // gờ miệng núi sáng
  if(!tuyet){g.beginPath();for(let i=0;i<=6;i++){const px=-R+2*R*i/6,py=Y(cat)+(i%6?((6-i)%2?R*.16:-R*.064):0);i?g.lineTo(px,py):g.moveTo(px,py)}pen(mix(li,'#ffb060',lua*.8),7)}
  const ey=Y(eyeY);if(tay){const v=.62,sx=X(v);for(const d of[-1,1]){const a=d<0?tay[0]:tay[1];if(!a)continue;const q=limb(d*sx*.86,Y(v),a[0],a[1],w*.36,w*.36,d<0?1:-1,d<0?c:sh,w*.1);dot(q[0],q[1],w*.075,d<0?li:c);dot(q[0]+d*w*.05,q[1]-w*.045,w*.034,d<0?li:c)}}
  if(mat){oval(-eyeR*3.1,ey+eyeR*1.2,eyeR*.75,eyeR*.42,'#ff7a6a55');oval(eyeR*3.1,ey+eyeR*1.2,eyeR*.75,eyeR*.42,'#ff7a6a55');eyes(0,ey,eyeR,{gap,look,mood,shut,seed,lid,lidc:lidc||c,bc:THAN});if(mieng)mouth(0,ey+eyeR*1.75,eyeR*2.1*mieng,{smile,open,c:THAN})}
  done()}
const dinh=(y,s,h,cat=0)=>y-h*(1-cat)*s;                                       // tọa độ y của miệng núi trên khung
// tuyển thủ có tên: dáng riêng, gọi lại được ở mọi chương
const TT={stromboli:{w:210,h:300,r:34,c:'#5a4a86',seed:4,eyeR:25,eyeY:.52,lua:1},helens:{w:330,h:400,r:40,c:'#5f7fae',sh:'#3d5688',seed:7,tuyet:.52,lua:0,eyeR:26,eyeY:.62},krakatau:{w:270,h:330,r:58,c:'#b3473f',seed:11,lua:1,eyeR:28,eyeY:.42},tambora:{w:470,h:640,r:52,c:'#5b3a8c',sh:'#36215f',seed:15,lua:.4,eyeR:30,eyeY:.5,gap:3.1},ruiz:{w:300,h:300,r:62,e:1.4,c:'#7b8fb4',sh:'#50628c',seed:21,tuyet:.4,lua:0,eyeR:24,eyeY:.62},pinatubo:{w:360,h:250,r:70,e:1.25,c:'#3b8f63',seed:26,cay:1,lua:0,eyeR:23,eyeY:.55}};
const tt=(k,x,y,s,o={})=>nui(x,y,s,{...TT[k],...o});
// khán giả: chóp núi con con, nhảy khi reo
function khan(x,y,s,i,o={}){const {reo=0,look=[0,.4],t=T,im=0}=o,cs=['#a4508f','#6d57c4','#c65a5a','#3f8f9f','#8a6ad0','#d07a4a'],c=im?mix(cs[i%6],'#3a2a66',im*.6):cs[i%6],hh=(74+34*rand(i*3.3))*s,w=(46+20*rand(i*1.9))*s,b=reo*abs(sin(t*(5+2*rand(i))+i*1.7))*26*s;
  g.save();g.translate(x,y-b);if(reo>.3&&i%3===0){const q=frac(t*1.1+rand(i));dot((rand(i+floor(t*1.1+rand(i)))-.5)*50*s,-hh-70*s*sin(q*PI),6*s*(1-q*.5),'#ffb030')}
  poly([[-w,0],[-w*.24,-hh],[w*.24,-hh],[w,0]],c);poly([[w*.02,-hh],[w*.24,-hh],[w,0],[w*.3,0]],dark(c,.3));if(i%4===1)poly([[-w*.44,-hh*.72],[-w*.24,-hh],[w*.24,-hh],[w*.44,-hh*.72],[w*.18,-hh*.62],[0,-hh*.76],[-w*.2,-hh*.6]],'#ffffff');else oval(0,-hh,w*.24,w*.07,'#ff8a3a');
  const r=9*s,bl=frac(t*.23+rand(i*7))<.035;for(const d of[-1,1]){if(bl)line(d*r*1.25-r*.8,-hh*.42,d*r*1.25+r*.8,-hh*.42,THAN,3*s);else{dot(d*r*1.25,-hh*.42,r,'#fff');dot(d*r*1.25+look[0]*r*.4,-hh*.42+look[1]*r*.4,r*.55,THAN)}}if(reo>.3)oval(0,-hh*.2,r*.7,r*.6,THAN);g.restore()}
// ---------- TRỌNG TÀI: máy ghi địa chấn đội lốt. Gốc ở chân, cao khoảng 330 ----------
function trongTai(x,y,s,o={}){const {look=[0,0],smile=.5,open=0,mood=0,shut,rung=.25,bien,lh,rh,coi=1,thoi=0,di=0,ng=0,nhay=0,cam,ep=0,t=T,dir=1,moHoi=0,soc=1,bong=1,quai=1}=o;
  if(bong)softShadow(x,y+4,105*s,17*s,.4);at(x,y-nhay*s,ng,s*dir*(1+ep*.12),s*(1-ep*.14));const J='#22c7aa',J2='#108d86',J3='#8ff3d8',w0=t*9;
  for(const d of[-1,1]){const q=w0+(d>0?PI:0),fx=d*44+di*26*cos(q),fy=-di*max(0,sin(q))*20;limb(d*40,-48,fx,fy-12,24,24,d,J2,18);path(`M${fx-20} ${fy}q-4-24 18-24q26 0 32 24z`,THAN)}
  const L=lh||[-128,-92+6*sin(t*2.1)],R=rh||[128,-92+6*sin(t*2.1+1)];
  const a=limb(-84,-168,L[0],L[1],60,60,1,J2,18);
  if(quai){g.beginPath();g.moveTo(-34,-318);g.bezierCurveTo(-34,-362,34,-362,34,-318);pen('#e8a93c',12)}
  g.beginPath();g.moveTo(-96,-60);g.bezierCurveTo(-104,-170,-108,-322,0,-324);g.bezierCurveTo(108,-322,104,-170,96,-60);g.quadraticCurveTo(92,-34,62,-34);g.lineTo(-62,-34);g.quadraticCurveTo(-92,-34,-96,-60);g.closePath();fill(J);
  clip(()=>{g.moveTo(-96,-60);g.bezierCurveTo(-104,-170,-108,-322,0,-324);g.bezierCurveTo(108,-322,104,-170,96,-60);g.quadraticCurveTo(92,-34,62,-34);g.lineTo(-62,-34);g.quadraticCurveTo(-92,-34,-96,-60)},()=>{path('M20-330C80-300 78-120 60-20H140V-340Z',J2);curve(-90,-90,-98,-260,-30,-312,J3,10);
    if(soc){box(-120,-202,240,34,'#fff6e6');for(let i=0;i<9;i++)poly([[-112+i*28,-202],[-98+i*28,-202],[-102+i*28,-168],[-116+i*28,-168]],THAN)}});
  // bụng: trống giấy, kim, vệt mực
  const am=bien||(()=>rung);box(-72,-154,144,102,'#0b5f66',16);box(-64,-147,128,88,KEM,10);clip(()=>g.roundRect(-64,-147,128,88,10),()=>{box(-64,-147,128,14,'#e9d3a8');box(-64,-74,128,16,'#e9d3a8');for(let i=0;i<6;i++){const gx=-64+frac(i/6-t*.22)*128;line(gx,-147,gx,-59,'#f0dcb4',3)}
    g.beginPath();for(let i=0;i<=30;i++){const q=i/30,tt2=t-q*.9,yy=-103+clamp(amp1(tt2,am(tt2)*36),-38,38);i?g.lineTo(-6+q*70,yy):g.moveTo(-6,yy)}pen('#e23350',4)});
  const ty=-103+clamp(amp1(t,am(t)*36),-38,38);line(-78,-103,-6,ty,THAN,6);dot(-78,-103,10,'#e8a93c');dot(-6,ty,6.5,'#e23350');
  for(const d of[-1,1]){dot(d*92,-120,13,'#e8a93c');dot(d*92-3,-123,5,'#ffe08a')}
  // mặt
  oval(-54,-226,14,8,'#ff7d8a88');oval(54,-226,14,8,'#ff7d8a88');eyes(0,-256,24,{gap:2.6,look,mood,shut:shut??blink(t,.6),bc:THAN});if(!thoi)mouth(0,-222,30,{smile,open,c:THAN});
  if(coi&&!thoi){curve(-60,-206,0,-150,46,-172,'#ffd35c',5);coiNho(50,-164,.62,.3)}if(thoi){coiNho(14,-216,.8,0);for(let i=0;i<3;i++){const q=frac(t*2.4+i/3);g.save();fade((1-q)*thoi);ring(70+q*20,-222,20+70*q,'#fff6c8',6,-.7,.7);g.restore()}}
  if(moHoi)for(let i=0;i<2;i++){const q=frac(t*.8+i*.5);g.save();fade(moHoi*(1-q));path(`M${74+i*16} ${-300+q*60}q-9 14 0 20q9-6 0-20`,'#d8fbff');g.restore()}
  const b=limb(84,-168,R[0],R[1],60,60,-1,J,18);for(const p of[a,b]){dot(p[0],p[1],15,'#fff6e6');dot(p[0]+4,p[1]+4,9,'#e6d3c0')}if(cam){g.save();g.translate(b[0],b[1]);cam();g.restore()}done()}
function coiNho(x,y,s,rot=0){at(x,y,rot,s);box(-4,-16,54,18,'#ff7a2e',6);dot(2,4,24,'#ff5a26');dot(-2,0,14,'#ff9a4a');dot(4,6,8,THAN);box(40,-16,16,18,'#d63a1e',5);done()}
// ---------- CÁI CỐC ĐONG: gốc giữa đáy, cao 260, miệng rộng 230 ----------
const cocV=()=>poly2([[-112,-256],[112,-256],[92,0],[-92,0]]);
function coc(x,y,s,o={}){const {day=0,rot=0,nong=.6,seed=2,nhan='',c='#5a3a63',tran=0,vach=1,nut=0,t=T,quai=1,bong=1,lac=0,kin=0}=o;if(bong&&!rot)softShadow(x,y+3,118*s,16*s,.35);at(x+(lac?shake(lac*16)[0]:0),y,rot+(lac?.03*lac*sin(t*23):0),s);
  if(quai){g.beginPath();g.moveTo(100,-214);g.bezierCurveTo(196,-218,190,-60,92,-62);pen('#d7f6ff',22);g.beginPath();g.moveTo(100,-214);g.bezierCurveTo(196,-218,190,-60,92,-62);pen('#7fc4dc',7)}
  clip(cocV,()=>{box(-130,-260,260,262,kin?'#8fd6e6':'#cdf3ff33');if(day>0){const lv=-250*day,p=[[-130,4]];for(let i=0;i<=10;i++)p.push([-130+i*26,lv+10*(rand(seed+i*3)-.5)*2+(i%2?-7:7)]);p.push([130,4]);poly(p,dark(c,.35));const rows=ceil2(250*day/34);for(let r=0;r<rows;r++)for(let i=0;i<8;i++){const px=-112+i*32+(r%2)*16,py=-14-r*34;if(py<lv-4)continue;cuc(px,py,19+5*rand(seed+i+r*8),i+r*8+seed,rand(i+r)*6,{c:(i+r)%3?c:dark(c,.18),nong:nong*(rand(i*3+r*5)>.62?.75:0)})}glow(0,lv,150,'#ff7a26',.4*nong)}});
  if(tran>0)for(let i=0;i<12;i++){const d=i%2?1:-1,q=frac(t*.75+i/12+rand(i)*.2),px=d*(70+60*min(1,q*2.2)+14*rand(i)),py=-262-26*sin(min(1,q*2.6)*PI)+330*max(0,q-.28)**1.5*1.3;if(rand(i+4)<tran)cuc(px,py,17+9*rand(i+2),i+40,q*7*d,{c,nong:nong*.9})}
  g.beginPath();g.moveTo(-124,-264);g.lineTo(-92,-2);g.quadraticCurveTo(0,12,92,-2);g.lineTo(112,-258);pen('#e9fbff',10);line(-112,-258,112,-258,'#e9fbffaa',6);poly([[-124,-268],[-104,-262],[-106,-236]],'#e9fbff');
  if(vach)for(let i=1;i<=5;i++){const yy=-i*43,xx=-92-i*3.6;line(xx+6,yy,xx+(i%5?40:62),yy,'#ffffff',6)}
  poly([[58,-240],[84,-240],[72,-24],[56,-24]],'#ffffff3d');line(44,-236,40,-120,'#ffffff55',6);
  if(nut>0){const p=[[10,-258],[-16,-206],[22,-168],[-8,-118],[30,-74],[4,-20]].slice(0,2+round(nut*4));poly(p,'#ffffff',7,false);if(nut>.5){poly([[22,-168],[64,-186],[90,-160]],'#ffffff',6,false);poly([[-8,-118],[-50,-104],[-88,-126]],'#ffffff',6,false)}}
  if(nhan){box(-58,-150,116,60,'#1b0b3acc',12);text(0,-119,nhan,38,{w:800})}done()}
const ceil2=x=>Math.ceil(x);
// ---------- bảng điểm đá, cúp vô địch, cuốn luật ----------
function bangDiem(x,y,s,o={}){const {rows=[],w=620,h=130+rows.length*104,den=1,rot=0}=o;at(x,y,rot,s);box(-w/2+14,-h/2+18,w,h,'#14062a66',22);box(-w/2,-h/2,w,h,'#2a1450',22);box(-w/2+14,-h/2+14,w-28,h-28,'#3c2070',14);for(let i=0;i<9;i++){const b=.5+.5*sin(T*4+i*1.9);dot(-w/2+44+i*(w-88)/8,-h/2+16,8,den?mix('#7a4a2a','#ffd35c',b):'#4a3a5a');dot(-w/2+44+i*(w-88)/8,h/2-16,8,den?mix('#7a4a2a','#ffd35c',1-b):'#4a3a5a')}
  rows.forEach((r,i)=>{const yy=-h/2+92+i*104;g.save();g.translate(r.dx||0,r.dy||0);if(r.a!=null)fade(r.a);box(-w/2+34,yy-44,w-68,88,r.sang?'#6a3aa8':'#50308a',12);if(r.ve){g.save();g.translate(-w/2+100,yy+34);r.ve();g.restore()}if(r.so)text(w/2-60,yy,r.so,56,{align:'right',c:r.c||VANG});g.restore()});done()}
function cup(x,y,s,o={}){const {rot=0,nut=0}=o;at(x,y,rot,s);softShadow(0,4,90,14,.4);box(-62,-40,124,42,'#5a2a6e',8);box(-62,-40,124,12,'#8a4a9a',6);path('M-20-40L-12-110H12L20-40Z','#e8a020');for(const d of[-1,1]){g.beginPath();g.moveTo(d*70,-250);g.bezierCurveTo(d*150,-250,d*130,-150,d*44,-140);pen('#e8a020',18)}path('M-86-270H86C86-170 60-100 0-98C-60-100-86-170-86-270Z','#ffc83a');path('M24-270H86C86-170 60-100 0-98C40-140 44-200 24-270Z','#e08a1a');oval(0,-270,86,16,'#fff0a6');poly([[-40,-140],[-12,-222],[12,-222],[40,-140]],'#c8501e');poly([[-12,-222],[12,-222],[6,-208],[-4,-212]],'#fff0a6');spark(-52,-236,26*(.7+.3*sin(T*3)),'#fff');done()}
function sachLuat(x,y,s,o={}){const {rot=0,mo=0,xe=0}=o;at(x,y,rot,s);for(const d of[-1,1]){if(!mo&&d<0)continue;g.save();if(xe)g.translate(d*150*xe,-60*sin(xe*PI)+40*xe*xe),g.rotate(d*.5*xe);const w=mo?210:210,x0=mo?(d<0?-w:0):-w/2;box(x0-8,-140,w+16,288,'#7a1430',12);box(x0-4,-146,w+8,284,'#c42847',10);if(mo){box(x0+8,-134,w-16,260,KEM,6);for(let i=0;i<6;i++)box(x0+30,-104+i*36,(w-70)*(.6+.4*rand(i+d)),9,'#c9ab8a',4)}else{box(x0+18,-124,w-36,240,'#a81c3c',8);poly([[-50,40],[-14,-60],[14,-60],[50,40]],VANG);dot(0,-84,14,VANG)}g.restore()}done()}
// ---------- SÂN VẬN ĐỘNG trong lòng miệng núi ----------
const SAN={troi:['#24104c','#5c1e66','#c93d52','#ff9450'],bac:['#8a3f86','#6d3180','#532673','#3d1b61'],dat:'#d2603f',dat2:'#a83f42',co:NGOC};
function sanVanDong(o={}){const {reo=.3,p=SAN,toi=0,look=[0,.5],dx=0,im=0,nut=0,dat=1,co=1,tr=T,cao=0}=o;bg(...p.troi);stars({n:50,a:.6});glow(960,560,900,'#ffb060',.4);
  peaks(430,mix(p.bac[3],p.troi[1],.45),{n:7,h:250,seed:5,snow:'',dx:dx*.2});
  const Y=(i,x)=>395+i*62+cao-(70-i*10)*pow((x-960)/960,2);                        // bậc khán đài cong
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(-500,H);for(let x=-500;x<=2420;x+=60)g.lineTo(x,Y(i,x));g.lineTo(2420,H);g.closePath();fill(p.bac[i]);g.beginPath();for(let x=-500;x<=2420;x+=60)x<0?g.moveTo(x,Y(i,x)+5):g.lineTo(x,Y(i,x)+5);pen(lite(p.bac[i],.22),9);
    const m=17+i,sz=.62+.13*i;for(let j=0;j<m;j++){const x=(j+.5+(i%2)*.35)*1920/m-20-dx*.3;khan(x,Y(i,x)+3,sz,i*31+j,{reo,look:[clamp((960-x)/900,-1,1)*.8+look[0],look[1]],im})}}
  // cờ và đuốc
  if(co)for(let i=0;i<5;i++){const x=150+i*405,y=Y(0,x)-150;line(x,y+170,x,y-60,'#2a1148',11);const f=k=>14*sin(tr*3.2+k*2+i);g.beginPath();g.moveTo(x,y-56);g.bezierCurveTo(x+50,y-66+f(0),x+84,y-40+f(1),x+140,y-34+f(1.6));g.lineTo(x+118,y+2+f(1.5));g.lineTo(x+138,y+40+f(1.7));g.bezierCurveTo(x+84,y+28+f(1),x+50,y+10+f(0),x,y+24);g.closePath();fill(i%2?DO:p.co);poly([[x+36,y+8],[x+56,y-28],[x+68,y-28],[x+88,y+8]],'#ffffffcc')}
  // tường sân + mặt sân
  const yT=655+cao;g.beginPath();g.moveTo(-500,H+60);for(let x=-500;x<=2420;x+=60)g.lineTo(x,yT-22*pow((x-960)/960,2));g.lineTo(2420,H+60);g.closePath();fill('#2c1250');
  for(let i=0;i<13;i++){const x=40+i*154;box(x-52,yT+2-22*pow((x-960)/960,2),104,46,i%2?'#4a2378':'#3b1b66',8);poly([[x-18,yT+38],[x-6,yT+14],[x+6,yT+14],[x+18,yT+38]],i%3?'#8d55c0':NGOC)}
  if(dat){g.beginPath();g.ellipse(960,yT+520,1420,470,0,0,TAU);fill(p.dat);clip(()=>g.ellipse(960,yT+520,1420,470,0,0,TAU),()=>{for(let i=0;i<7;i++)if(i%2)box(-100,yT+50+i*i*13,2200,16+i*9,alpha(p.dat2,.55));for(let i=0;i<46;i++){const px=rand(i)*2000-40,py=yT+70+rand(i+9)*400;oval(px,py,8+16*rand(i+3),3+3*rand(i),i%2?p.dat2:lite(p.dat,.2))}g.save();g.translate(960,yT+250);g.scale(1,.26);ring(0,0,330,'#ffe2b0',16);ring(0,0,40,'#ffe2b0',16);g.restore();line(960,yT+40,960,yT+166,'#ffe2b0',9)});g.beginPath();g.ellipse(960,yT+520,1420,470,0,PI,TAU);pen('#ffb27a',8)}
  if(toi>0)dim(toi,'#160733')}
const denPha=(x0,y0,x,y,r,a=.35,c='#fff0b8')=>{g.save();fade(a);poly([[x0-16,y0],[x0+16,y0],[x+r,y],[x-r,y]],vgrad(y0,y,alpha(c,.9),alpha(c,.25)));oval(x,y,r,r*.22,alpha(c,.8));g.restore()};
// biển, thuyền
function bien2(y,c,o={}){const {t=T,sang='#ffffff',cao=9,toi=dark(c,.35),n=9}=o;for(let i=0;i<n;i++){const u=i/n,yy=y+pow(u,1.5)*(H-y+60),a=cao*(.5+1.9*u);g.beginPath();g.moveTo(-520,H+80);for(let x=-520;x<=2440;x+=48)g.lineTo(x,yy+a*sin(x*.0065*(1.6-u)+t*(.8+u*.5)+i*2.1)+a*.4*sin(x*.017-t*1.3+i));g.lineTo(2440,H+80);g.closePath();fill(mix(c,toi,u))}
  g.save();fade(.5);for(let i=0;i<26;i++){const u=rand(i*3.3),yy=y+14+pow(u,1.5)*(H-y),x=frac(rand(i)+t*.01*(1+u*2))*2100-90;box(x,yy,(30+90*rand(i+2))*(.5+u),3+4*u,sang,3)}g.restore()}
function thuyen(x,y,s,loai=0,o={}){const t=T,b=5*sin(t*1.7+x*.01);at(x,y+b,.025*sin(t*1.3+x),s*(o.dir||1),s);if(loai===0){path('M-120-30C-100 20 90 24 130-44L104-34C60-14-60-14-120-30Z','#9a4a2a');path('M-96-18C-60 14 70 16 112-28L104-34C60-14-60-14-120-30Z','#c8703a');line(0,-24,0,-170,'#5a2a1e',9);path('M-70-160Q0-140 70-160Q86-100 64-60Q0-44-64-60Q-86-100-70-160Z',KEM);path('M-24-152Q0-148 24-152L22-54Q0-50-22-54Z',DO);for(let i=0;i<7;i++){const q=.35*sin(t*3+i*.2);line(-70+i*22,-10,-86+i*22+30*q,42,'#5a2a1e',5)}}
  else if(loai===1){path('M-130-60C-120 16 100 20 140-70L96-40H-86Z','#5a2e2a');box(-86,-44,190,14,'#e8a93c');for(const[a,h,w]of[[-50,170,54],[20,210,66],[84,150,44]]){line(a,-40,a,-h,'#3a1a22',8);path(`M${a-w} ${-h+10}Q${a+10} ${-h+34} ${a+w} ${-h+10}L${a+w*.9} ${-h+96}Q${a+14} ${-h+74} ${a-w*.9} ${-h+96}Z`,'#fff1d6')}}
  else{path('M-170-40H180L146 12H-140Z','#ffffff');path('M-160-24H168L146 12H-140Z',NGOC2);box(-120,-84,230,46,'#ffffff',8);box(-90,-118,150,36,'#ffe6c0',8);for(let i=0;i<7;i++)box(-104+i*30,-72,18,16,'#2a6a9a',4);box(20,-156,40,42,DO,4)}done()}
// nền rừng thông, nhà
function cayThong(x,y,s,c='#1f6f63',o={}){const {do:nga=0,dir=-1}=o;at(x,y,dir*nga*1.45,s);box(-7,-26,14,28,'#5a3040');for(let i=0;i<3;i++){poly([[-54+i*13,-22-i*46],[0,-112-i*46],[54-i*13,-22-i*46]],i%2?c:dark(c,.12));poly([[6,-22-i*46],[0,-112-i*46],[54-i*13,-22-i*46]],dark(c,.28))}done()}
function nha(x,y,s,o={}){const {c='#f0b27a',mai='#b8423f',den=0,seed=0}=o;at(x,y,0,s);box(-60,-74,120,76,c);box(18,-74,42,76,dark(c,.2));poly([[-80,-70],[-40,-132],[44,-132],[82,-70]],mai);poly([[20,-132],[44,-132],[82,-70],[30,-70]],dark(mai,.25));box(-40,-54,32,30,den?'#ffd86a':'#3a5a8a',4);if(den)glow(-24,-40,90,'#ffd35c',.6*den);box(22,-46,26,48,'#5a2a3a',4);done()}
