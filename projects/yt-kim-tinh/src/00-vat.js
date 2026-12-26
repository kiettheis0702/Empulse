// ===== Vật chủ đạo của phim Sao Kim =====
const K={kem:'#fff6d8',vang:'#ffd34a',luu:'#f2b230',nghe:'#d98a22',nau:'#8a4a1c',man:'#4a1f2b',dem:'#0a2233',xanh:'#17a8c4',xanhD:'#0d7391',xanhN:'#8fe6f0',mo:'#0f5f78',trang:'#f7fbf6',thep:'#c9d6d2',thepD:'#7d9492',do:'#ef3b3b',doD:'#a81d33',vach:'#1c8dff',dong:'#d9874a'};
// ---------- nền ----------
function troiVu(o={}){const {seed=3,dx=0,dy=0,c=['#041622','#0a2f40','#17525a'],neb=['#0f6a78','#c98a24','#0c4a6a'],a=.5}=o;bg(...c);nebula(neb,{seed,a});stars({seed,dx,dy,c:['#ffffff','#ffe9a8','#a8f0ff']})}
// một hàng mây cuộn, viền sáng phía trên, phủ xuống tới base
function hangMay(y,c,o={}){const {r=90,n=13,seed=1,dx=0,base=H+500,rim=lite(c,.35),am=.35,up=1}=o,st=(W+600)/n;
  for(let q=0;q<2;q++){g.beginPath();g.rect(-400,up>0?y:y-(base-H)-H,W+800,up>0?base-y:(base-H)+H);const oy=q?0:-9*up;for(let i=-1;i<=n+1;i++){const id=i+floor(dx/st),x=-300+i*st-(dx-floor(dx/st)*st)+st*.5,k=r*(.62+.75*rand(seed+id*1.7));const yy=y+oy+r*am*(rand(seed+id*3.1)-.5)*2;g.moveTo(x+k,yy);g.arc(x,yy,k,0,TAU)}fill(q?c:rim)}}
const MAY_NGAY=['#fff3c4','#ffe08a','#ffc94f','#f0ab35','#d98a2a'];
function bienMay(y,o={}){const {c=MAY_NGAY,dx=0,seed=2,gap=92,r=100}=o;c.forEach((q,i)=>hangMay(y+i*gap+12*sin(T*.5+i),q,{r:r*(.8+i*.16),seed:seed+i*7,dx:dx*(.35+i*.3),n:14-i}))}
// núi lửa khiên dẹt, đúng kiểu Sao Kim
function nuiKhien(x,y,w,h,c,o={}){const {sang=0,lua='#ff7a2a'}=o;if(sang>0)glow(x,y-h,w*.38,lua,sang);g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.16,y-h*.5,x-w*.075,y-h);g.quadraticCurveTo(x,y-h*.86,x+w*.075,y-h);g.quadraticCurveTo(x+w*.16,y-h*.5,x+w/2,y);g.closePath();fill(c);g.beginPath();g.moveTo(x+w*.075,y-h);g.quadraticCurveTo(x+w*.16,y-h*.5,x+w/2,y);g.lineTo(x+w*.1,y);g.quadraticCurveTo(x+w*.09,y-h*.6,x+w*.02,y-h*.92);g.closePath();fill(dark(c,.22));oval(x,y-h*.965,w*.073,h*.06,sang>0?mix(dark(c,.4),lua,sang):dark(c,.35))}
// bảng màu mặt đất
const DAT={ngay:{sky:['#ffcf6a','#f79a35','#d96224'],far:'#c65a24',mid:'#9c3f22',da:'#7c3324',mep:'#3b1520',sun:'#fff0b8'},dem:{sky:['#5a1420','#a82a24','#ee5a24'],far:'#8a2026',mid:'#5d1826',da:'#4b1a2a',mep:'#ff6a2a',sun:null},cham:{sky:['#07121f','#12303f','#2a5560'],far:'#1c4350',mid:'#163440',da:'#24434c',mep:'#081820',sun:null}};
const pha=(a,b,k)=>k<=0?a:k>=1?b:{sky:a.sky.map((c,i)=>mix(c,b.sky[i],k)),far:mix(a.far,b.far,k),mid:mix(a.mid,b.mid,k),da:mix(a.da,b.da,k),mep:mix(a.mep,b.mep,k),sun:a.sun};
// đồng đá phiến nứt theo phối cảnh. y0 = chân trời
function phienDa(y0,P0,o={}){const {seed=5,rows=6,dx=0,far=36,k=1.62}=o;box(-W,y0,W*3,H*2,P0.mep);let y=y0,h=far*.5;for(let j=0;j<rows;j++){const n=h*4.6,sh=(j%2)*n*.5;for(let i=-1;i<=W/n+2;i++){const id=seed+j*31+(i+floor(dx*(.2+j*.2)/n))*2.3,x=i*n+sh-n-frac(dx*(.2+j*.2)/n)*n,a=h*.12;const p=[[x+a+h*.5*rand(id),y+h*.08+h*.12*rand(id+1)],[x+n-a-h*.4*rand(id+2),y+h*.06+h*.14*rand(id+3)],[x+n-a*.6,y+h*(.62+.2*rand(id+4))],[x+n*.55,y+h*(.86+.08*rand(id+5))],[x+a*.6,y+h*(.66+.2*rand(id+6))]];const c=mix(P0.da,rand(id+7)>.5?lite(P0.da,.16):dark(P0.da,.2),rand(id+8));poly(p.map(([u,v])=>[u,v+h*.13]),dark(c,.45));poly(p,c);poly([p[0],p[1],[p[1][0]-h*.1,p[1][1]+h*.07],[p[0][0]+h*.1,p[0][1]+h*.07]],lite(c,.22))}y+=h*.94;h*=k}}
function matDat(P0,o={}){const {y=640,dx=0,seed=5,nui=true,sang=0,kho=1}=o;bg(...P0.sky);if(P0.sun)glow(o.sx??1350,o.sy??210,520,P0.sun,.75);
  for(let i=0;i<5;i++){g.save();fade(.22);const yy=90+i*105;box(-300+((T*9*(i+1)+i*400-dx*.05)%2600+2600)%2600-500,yy,760+160*i,26+8*i,P0.sun||lite(P0.sky[2],.25),30);g.restore()}
  if(nui){nuiKhien(420-dx*.08,y+8,980,210,P0.far,{sang:sang*.8});nuiKhien(1560-dx*.1,y+8,1240,290,mix(P0.far,P0.mid,.35),{sang})}hills(y+2,P0.mid,{amp:18,seed,dx:dx*.12,n:10});
  phienDa(y+26,P0,{seed,dx});g.save();fade(.55*kho);box(-W,y-130,W*3,250,vgrad(y-130,y+120,alpha(P0.sky[2],0),P0.sky[2],alpha(P0.sky[2],0)));g.restore()}
function daGan(P0,o={}){const {seed=1,y=1000}=o,c=dark(P0.da,.45);poly([[-80,1140],[-80,y-70],[90,y-120],[260,y-60],[400,y+30],[470,1140]],c);poly([[-80,y-70],[90,y-120],[260,y-60],[210,y-34],[60,y-84]],lite(c,.16));poly([[1430,1140],[1530,y+10],[1690,y-50],[1870,y-100],[2010,y-40],[2010,1140]],c);poly([[1530,y+10],[1690,y-50],[1870,y-100],[1850,y-66],[1700,y-20]],lite(c,.16))}
const reoNong=(n=5,c='#fff0b8',a=.12)=>{for(let i=0;i<n;i++){const y=300+i*140,ph=T*2.4+i;g.beginPath();for(let x=-40;x<=W+40;x+=80)g.lineTo(x,y+14*sin(x*.008+ph)+6*sin(x*.021-ph));g.save();fade(a);pen(c,10+4*i);g.restore()}};
// ---------- NHIỆT KẾ: vật dẫn của cả phim. gốc = giữa thân, bầu ở dưới. t độ C ----------
const nkY=t=>360-(clamp(t,-20,540)+20)*1.65;
function nhietKe(x,y,s,rot,o={}){const {t=20,nut=0,mo=1,so=false,vach=1,vdo=0}=o;at(x,y,rot,s);const top=nkY(t),q=vdo;
  // nắp thép và khoen treo
  ring(0,-690,38,K.thepD,16);ring(-3,-693,38,K.thep,9);path('M-58-650Q-58-672-34-672H34Q58-672 58-650V-590H-58Z',K.thep);path('M12-672H34Q58-672 58-650V-590H12Z',K.thepD);box(-66,-604,132,26,'#eef6f2',10);
  // thân kính
  g.save();fade(mo);box(-64,-584,128,1010,mix('#dff6f4','#ffb27a',q*.6),58);box(-64,-584,34,1010,'#ffffff66',30);box(34,-584,30,1010,mix('#8fc4c8','#d9663a',q*.6),30);g.restore();
  box(-44,-560,88,930,mix('#fbfff8','#ffd9a8',q*.5),40);
  for(let d=-20;d<=520;d+=10){const Y=nkY(d),L=d%100===0?34:d%50===0?25:14;box(40-L,Y-2,L,d%100===0?6:3.5,d%100===0?'#24434c':'#7b989a',2)}
  if(so)for(let d=100;d<=500;d+=100)text(74,nkY(d),String(d),44,{c:'#ffffff',align:'left',w:800,outline:10,oc:'#12303f',qa:so!=='mo'});
  box(-26,-548,30,950,'#d5e6e2',15);box(-26,-548,9,900,'#ffffff',5);
  // bầu và cột đỏ
  dot(0,470,104,mix('#dff6f4','#ffb27a',q*.6));dot(0,470,104,'#ffffff44');dot(0,470,84,K.do);dot(20,488,62,K.doD+'66');box(-26,top,30,470-top,K.do,min(15,(470-top)/2));box(-6,top+8,10,460-top,K.doD,5);oval(-34,432,20,30,'#ffb1a8',.5);box(-21,top+16,6,max(0,330-top),'#ff9a92',3);oval(-11,top+2,15,7,'#ff8d86');
  // vạch xanh sơn tay
  if(vach>0){const Y=nkY(15);g.save();fade(vach);path(`M-70 ${Y-9}Q-20 ${Y-15} 22 ${Y-9}Q50 ${Y-12} 72 ${Y-6}L70 ${Y+11}Q30 ${Y+6}-4 ${Y+12}Q-46 ${Y+7}-69 ${Y+12}Z`,K.vach);path(`M-66 ${Y-6}Q-20 ${Y-11} 20 ${Y-6}L18 ${Y-1}Q-20 ${Y-6}-64 ${Y}Z`,'#8ccbff');path(`M50 ${Y+8}q3 22 0 34q-7 6-10-2q3-18-2-31z`,K.vach);g.restore()}
  g.save();fade(.75);box(-54,-540,12,780,'#ffffff',6);box(-54,270,12,80,'#ffffff',6);g.restore();
  if(nut>0){g.save();const R=[[[-60,-120],[-20,-90],[-34,-40],[14,-6],[-8,46],[40,80],[62,70]],[[62,-260],[20,-230],[30,-180],[-24,-150],[-10,-110],[-62,-70]],[[-62,190],[-16,170],[8,214],[36,196],[62,236]],[[-60,-380],[-10,-360],[6,-400],[62,-372]]];R.forEach((r,i)=>{const k=clamp(nut*4-i);if(k<=0)return;g.beginPath();r.slice(0,max(2,Math.ceil(r.length*k))).forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));pen('#ffffff',9);pen('#2a5560',3.5)});g.restore()}
  done()}
// nhiệt kế bị bóp vỡ: hai nửa tách nhau, mẩu kính văng. k = 0..1
function nhietKeVo(x,y,s,rot,k,o={}){const cut=[[-300,-60],[-70,-40],[-30,-96],[10,-30],[34,-84],[80,-20],[300,-50]];
  at(x,y,rot,s);for(const u of[1,-1]){g.save();g.translate(u*46*k,u>0?-90*k:120*k);g.rotate(u*.34*k);g.scale(1-.22*k,1);g.beginPath();cut.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));if(u>0){g.lineTo(300,-900);g.lineTo(-300,-900)}else{g.lineTo(300,800);g.lineTo(-300,800)}g.closePath();g.clip();nhietKe(0,0,1,0,{t:470,nut:1,vdo:1});g.restore()}
  for(let i=0;i<30;i++){const a=rand(i+3)*TAU,d=(110+620*rand(i*2.7))*outCubic(k);at(cos(a)*d,-40+sin(a)*d*.8+180*k*k,a*3+k*5*(rand(i)-.5),.5+rand(i*5));poly([[-22,-14],[16,-24],[26,10],[-6,24]],i%4?'#dff8f6cc':K.do);poly([[-22,-14],[16,-24],[2,-6]],'#ffffffcc');done()}done()}
// ---------- SAO KIM có mặt. st: 'sot' | màu khác qua o.c ----------
const DA_SOT=['#f5b93a','#ffdc78','#e08f2c','#fff0b4','#cf6f28'],DA_TOI=['#3a4c5e','#4f6b78','#2a3a4e','#6b8a92','#24304a'],DA_BANG=['#9adfe6','#d8f8f6','#6fc0d4','#ffffff','#57a6c4'];
const phaDa=(a,b,k)=>k<=0?a:a.map((c,i)=>mix(c,b[i],k));
function daiMay(R,c,ph){for(let j=0;j<11;j++){const y=(-1+j*.2)*R,h=R*(.07+.07*rand(j+4)),col=c[1+(j*3)%4],sgn=j<5.5?1:-1;g.save();fade(.62);const p=[];for(let i=0;i<=12;i++){const u=-1.1+i*.183,yy=y+sgn*R*.13*(u*u)+R*.035*sin(u*5+ph*TAU+j*1.7);p.push([u*R,yy-h*(.6+.4*sin(u*3.1+j+ph*TAU))])}for(let i=12;i>=0;i--){const u=-1.1+i*.183;p.push([u*R,y+sgn*R*.13*(u*u)+R*.035*sin(u*5+ph*TAU+j*1.7)+h*(.5+.4*sin(u*2.3-j-ph*TAU))])}smoothPts(p);fill(col);g.restore()}
  for(let i=0;i<9;i++){const u=(frac(rand(i+20)+ph)*2.6-1.3)*R,v=(rand(i+40)-.5)*1.5*R;g.save();fade(.5);oval(u,v,R*(.12+.12*rand(i)),R*.03,c[i%2?3:1],-.12);g.restore()}}
function kim(x,y,r,o={}){const {c=DA_SOT,ph=T*.04,ang=-2.3,mat='met',look=[0,.2],face=1,ho=0,open,quang=.55,mk=1}=o;if(quang>0)glow(x,y,r*1.42,c[0],quang);sphere(x,y,r,c[0],{ang,sh:dark(c[4],.4),li:c[3],rim:'#fff6d0',draw:R=>daiMay(R,c,ph)});
  if(!face)return;at(x,y+r*.05,.03*sin(T*.9),r/100);const met=mat==='met';if(ho>0){g.save();fade(ho);oval(-47,14,17,11,'#f0502e88');oval(47,14,17,11,'#f0502e88');for(const d of[-1,1])for(let i=0;i<3;i++)line(d*(39+i*7),17,d*(43+i*7),9,'#c9301f',2.4);g.restore()}
  eyes(0,-10,14.5*mk,{gap:3.5,look,lid:met?.5+.1*sin(T*.8):mat==='ngu'?1.7:mat==='to'?0:.2,lidc:mix(c[0],c[4],.45),mood:mat==='gian'?-.9:met?.9:mat==='lo'?.8:0,bc:dark(c[4],.35),iris:'#3b1520',seed:.3,shut:mat==='ngu'?1:undefined});
  if(open!=null)mouth(0,24,22,{smile:.1,open,c:'#5a1a24'});else if(met){g.beginPath();for(let i=0;i<=8;i++)g.lineTo(-14+i*3.5,29+3*sin(i*1.6+T*3));pen('#5a1a24',3.6)}else mouth(0,24,24,{smile:mat==='gian'||mat==='lo'?-.4:.6,c:'#5a1a24'});done()}
function giotMoHoi(x,y,s,c='#fff2a8',rot=0){at(x,y,rot,s);path('M0-26C10-8 17 2 17 12A17 17 0 0 1-17 12C-17 2-10-8 0-26Z',c);oval(-6,10,4,7,'#ffffffcc',.3);done()}
// TRÁI ĐẤT: cô em, có mặt
function emGai(x,y,r,o={}){const {look=[-.4,0],open=0,spin=T*.012,smile=.9,face=1}=o;earth(x,y,r,{spin,sea:'#1f86e8',land:'#4bc86c'});if(!face)return;at(x,y+r*.05,.03*sin(T*1.1),r/100);oval(-45,14,14,8,'#ff8fa488');oval(45,14,14,8,'#ff8fa488');eyes(0,-10,15.5,{gap:3.5,look,seed:.8,mood:.2,bc:'#0d3a66'});mouth(0,17,26,{smile,open,c:'#0d2f57'});done()}
// ---------- găng tay mổ cỡ lớn (góc nhìn của bạn hoặc tay khoang) ----------
const ngon=(p,c,w)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));const j=g.lineJoin;g.lineJoin='round';pen(c,w);g.lineJoin=j};
function gang(x,y,s,rot=0,o={}){const {kieu='cam',tay='#f3f7f2',c=K.xanh,lat=1}=o,d=dark(c,.25),l=lite(c,.35);at(x,y,rot,s*lat,s);
  path('M-78 150L-120 900H130L84 150Z',tay);path('M30 150L60 900H130L84 150Z',dark(tay,.14));path('M-92 84Q0 108 92 84L96 176Q0 204-96 176Z',d);path('M-92 84Q0 108 92 84L93 112Q0 136-93 112Z',c);
  const F=kieu==='chi'?[[[-46,-30],[-50,-250]],[[-8,-40],[4,-110],[-10,-60]],[[30,-32],[44,-92],[26,-44]],[[62,-10],[74,-60],[58,-22]]]:kieu==='xoe'?[[[-54,-20],[-96,-196]],[[-16,-40],[-26,-236]],[[24,-40],[42,-226]],[[60,-14],[104,-172]]]:kieu==='nem'?[[[-46,-30],[-34,-130],[-4,-196]],[[-10,-40],[14,-130],[14,-196]],[[28,-34],[58,-110],[42,-168]],[[60,-10],[92,-70],[76,-120]]]:[[[-50,-20],[-62,-118],[-22,-150]],[[-14,-34],[-18,-136],[24,-160]],[[24,-32],[28,-128],[64,-146]],[[58,-8],[72,-92],[100,-104]]];
  F.forEach(f=>{ngon(f.map(([a,b])=>[a+7,b+7]),d,54)});path('M-84 96C-104 20-92-52-40-62C20-72 88-60 92 10C96 54 92 78 90 96Q0 122-84 96Z',c);F.forEach(f=>{ngon(f,c,48);const e=f[f.length-1];g.save();fade(.6);dot(e[0]-9,e[1]-9,9,l);g.restore()});
  const th=kieu==='chi'?[[-70,34],[-86,-20],[-30,-34]]:kieu==='nem'?[[-74,40],[-112,-60],[-52,-170]]:kieu==='xoe'?[[-72,40],[-160,-50]]:[[-72,40],[-118,-40],[-84,-92]];ngon(th.map(([a,b])=>[a+6,b+8]),d,58);ngon(th,c,52);curve(-40,60,0,74,44,56,d,6);done()}
// ---------- BA BÁC SĨ trong khoang bay. 0 phẫu thuật · 1 đá · 2 mây ----------
const BS=[{c:'#17b3a3',skin:'#a8653f',ten:'mổ'},{c:'#f0683c',skin:'#f2b48a',ten:'đá'},{c:'#8f6bea',skin:'#7a4433',ten:'mây'}];
function mauBS(i,o){const b=BS[i],{look=[.3,0],open=0,mood=0,gia=0}=o;
  if(i===0){oval(0,-6,50,56,mix('#6d5a66','#e8e4ea',gia));oval(0,4,43,49,b.skin);path('M-50-14C-54-74 54-74 50-14Q0-38-50-14Z',b.c);path('M10-58C40-52 54-36 50-14Q36-22 20-25Z',dark(b.c,.22));path('M-50-14Q0-38 50-14L50-5Q0-28-50-5Z',lite(b.c,.4));curve(-34,24,-28,30,-22,31,dark(b.skin,.3),2.5);curve(34,24,28,30,22,31,dark(b.skin,.3),2.5)}
  else if(i===1){oval(0,4,52,48,b.skin);path('M-54 4C-60 74-22 86 0 86C22 86 60 74 54 4C40 26 24 22 0 22C-24 22-40 26-54 4Z','#c8502a');path('M8 84C34 84 60 66 54 4C46 18 38 22 28 23C40 52 26 74 8 84Z','#96341f');for(let k=0;k<4;k++)curve(-30+k*18,40,-26+k*18,58,-30+k*19,70,'#e87a48',4);path('M-54-6C-50-66 50-66 54-6Q0-32-54-6Z',b.c);path('M12-50C40-44 52-28 54-6Q38-16 22-19Z',dark(b.c,.22))}
  else{for(const[u,v,r]of[[-46,-22,28],[-52,12,22],[46,-22,28],[52,12,22],[-22,-50,30],[20,-52,31],[0,-58,28]])dot(u,v,r,'#f4f0ff');for(const[u,v,r]of[[50,16,15],[34,-40,16],[-44,18,13]])dot(u,v,r,'#cfc3f4');oval(0,4,42,47,b.skin);path('M-44-12Q0-40 44-12L44-26Q0-56-44-26Z',b.c)}
  oval(-26,20,9,6,'#ff7a6a55');oval(26,20,9,6,'#ff7a6a55');eyes(0,2,10.5,{gap:3.5,look,mood,brow:1,bc:i===2?'#2a1a2e':i===1?'#96341f':mix('#4a3844','#d9d2dc',gia),seed:i*1.3+.2});
  if(i===1){for(const d of[-1,1]){ring(d*18.5,2,16,'#4a2a22',4)}line(-3,2,3,2,'#4a2a22',4)}mouth(0,i===1?29:25,19,{smile:mood<0?-.3:.6,open})}
function khoang(i,x,y,s,o={}){const {rot=0,lh,rh,lua=1,mo=0,dir=1,rk='cam'}=o,b=BS[i],bob=o.bob===0?0:7*sin(T*2+i*2);at(x,y+bob,rot+.02*sin(T*1.6+i),s*dir,s);
  if(lua>0)for(const d of[-1,1]){at(d*52,122,PI+d*.12,.42,.42*lua*(.85+.25*sin(T*31+i+d)));flame(0,0,1,{c:['#17a8c4','#8fe6f0','#ffffff'],seed:i+d});done()}
  const L=lh||[-168,40+10*sin(T*1.8+i)],R=rh||[168,40+10*sin(T*1.8+i+1)];
  const tay=(sx,p,bend)=>{const e=limb(sx*104,34,p[0],p[1],84,84,bend,'#8fa8a8',26);limb(sx*104,34,p[0],p[1],84,84,bend,'#dbe7e3',16);dot(sx*104,34,20,b.c);at(e[0],e[1],atan2(e[1]-34,e[0]-sx*104)+PI/2,.23);const c=K.xanh;path('M-70 60Q0 80 70 60L60 100Q0 118-60 100Z',dark(c,.3));path('M-72 64C-92 0-76-62-30-66C30-70 80-54 78 10Q78 48 70 66Q0 88-72 64Z',c);for(let k=0;k<4;k++)ngon([[-46+k*32,-30],[-58+k*38,-104-10*sin(k*1.1)]],c,30);ngon([[-60,30],[-112,-26]],c,32);done()};
  if(!o.sau)tay(-1,L,1);
  path('M-56 96L-74 130H-30L-34 104Z',K.thepD);path('M56 96L74 130H30L34 104Z',K.thepD);dot(0,0,126,'#a9c0be');dot(-3,-5,122,K.trang);path('M-122 22Q0 66 122 22C114 84 62 122 0 122C-62 122-114 84-122 22Z',b.c);path('M44 46Q92 38 122 22C114 84 62 122 0 122Q44 96 44 46Z',dark(b.c,.22));
  g.beginPath();[[-34,86],[-16,86],[-8,70],[4,102],[14,86],[34,86]].forEach(([u,v],k)=>k?g.lineTo(u,v):g.moveTo(u,v));pen('#ffffff',7);
  oval(0,-16,96,82,'#7d9492');oval(0,-16,89,75,mix('#0f4458','#1a6a7c',.5));clip(()=>g.ellipse(0,-16,89,75,0,0,TAU),()=>{g.save();fade(.5);oval(-10,-70,80,40,'#2f93a4');g.restore();at(0,100,0,1);path('M-74 0C-70-54-40-66 0-66C40-66 70-54 74 0Z','#f7fbf6');path('M-20-64L0-36L20-64L12-68H-12Z',b.c);done();at(0,-4+3*sin(T*1.7+i),o.nghieng||0,.86);mauBS(i,o);done()});
  g.save();fade(.35);path('M-78-46Q-56-86-14-88L-34-70Q-60-62-68-36Z','#ffffff');g.restore();oval(-60,-88,7,7,'#ffffff');line(0,-122,0,-150,K.thepD,6);dot(0,-156,9+2*sin(T*6+i),b.c);
  if(o.sau)tay(-1,L,1);tay(1,R,-1);done()}
// ---------- BỆNH ÁN: tờ theo dõi sốt treo cuối giường ----------
function benhAn(x,y,s,rot=0,o={}){const {hoi=0,sot=1,ph=1}=o;at(x,y,rot,s);box(-306,-210,628,440,'#06202c66',30);box(-320,-230,640,450,K.mo,30);box(-320,-230,640,60,K.xanh,30);box(-320,-196,640,30,K.xanh);box(-110,-262,220,60,K.thepD,18);box(-110,-268,220,54,K.thep,18);dot(0,-242,12,K.mo);box(-290,-160,580,360,'#fbfdf3',12);path('M290 130V188Q290 200 278 200H220Z','#d5e2d8');path('M220 200L228 138L290 130Z','#ffffff');
  kim(-206,-72,62,{quang:0,ho:1});for(let i=0;i<3;i++)box(-120,-124+i*36,[230,170,200][i],14,'#c6d8d4',7);for(let i=0;i<7;i++)line(-270,22+i*26,200,22+i*26,'#dcebe6',3);for(let i=0;i<13;i++)line(-270+i*39,22,-270+i*39,178,'#dcebe6',3);
  const n=11,pt=i=>[-262+i*44,48+10*sin(i*2.1)+(i%3)*5];g.beginPath();for(let i=0;i<=floor(n*sot);i++)g.lineTo(...pt(i));pen(K.do,8);if(sot>.02){const e=pt(floor(n*sot));dot(e[0],e[1],11,K.do)}line(-270,172,200,172,K.vach,5);
  if(hoi>0){at(200,-66,.08,1.3*outBack(hoi));path('M-34-38C-34-92 44-92 42-36C40 2 4 0 4 34','#0d7391',17);dot(4,68,12,'#0d7391');done()}done()}
