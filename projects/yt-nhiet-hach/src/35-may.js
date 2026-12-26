// ===== CÁC CỖ MÁY THẬT, mỗi máy một dáng để nhìn là phân biệt
const strokePts=(pts,c,w,close=false)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath();const j=g.lineJoin;g.lineJoin='round';pen(c,w);g.lineJoin=j};
// ZETA 1958: chiếc bánh vòng nhôm dựng đứng, đai đồng quấn, chân đế gạch. gốc ở sàn
function mayZeta(x,y,s,o={}){const {sang=1,look=[0,0],smile=.6,open=0,mood=0,lanh=0}=o,A=lanh?'#8b98b8':'#d9b98a',B=lanh?'#5a6788':'#a67c48',C=lanh?'#b9c6dd':'#f3dcae';at(x,y,0,s);
  for(const d of[-1,1]){path(`M${d*300} 0L${d*230}-190H${d*130}L${d*140} 0Z`,'#6a4428');box(d*230-90,-26,180,30,'#4a2c1a',5)}
  ring(0,-360,250,B,150);ring(-6,-366,250,A,134);ring(-18,-382,266,C,26);
  if(sang>0){glow(0,-360,330,'#ffb347',.55*sang);ring(0,-360,250,alpha(lanh?'#7fb0e0':'#ff8a3a',.7*sang),34);ring(0,-360,250,alpha('#fff2c0',.8*sang),12)}
  for(let i=0;i<16;i++){const a=i/16*TAU+.1;at(cos(a)*250,-360+sin(a)*250,a);box(-80,-15,160,30,i%2?'#b5652a':'#8f4a1e',6);box(-74,-13,148,7,'#e8a060',3);done()}
  for(let i=0;i<4;i++){const a=i*PI/2+.3;dot(cos(a)*250,-360+sin(a)*250,42,'#4a2c1a');dot(cos(a)*250,-360+sin(a)*250,31,sang>0?'#ffe7a0':'#7a8aa8')}
  if(o.mat!==false){dot(0,-360,150,'#5a371f');dot(-4,-364,138,'#7a4c2a');eyes(0,-380,30,{gap:3,look,shut:o.shut});for(const d of[-1,1])line(d*22,-430-mood*10,d*66,-428+mood*8,'#2a140a',9);mouth(0,-310,64,{smile,open,c:'#2a140a'})}done()}
// T-3 1968: vòng nhỏ mập nằm ngang, tám cuộn đồng tròn to, khung sắt xanh quân lam. gốc ở chân bàn
function mayT3(x,y,s,o={}){const {sang=1}=o;at(x,y,0,s);box(-400,-60,800,60,'#2f5a52',10);box(-400,-60,800,18,'#4a8577',8);
  box(-60,-620,120,560,'#3a7568');box(20,-620,40,560,'#25544a');glow(0,-300,560*sang,'#ff7a2a',.6*sang);
  const C=(a,t)=>{const cx=cos(a)*270,cy=-300+sin(a)*78;at(cx,cy,0,max(.3,abs(cos(a))*.75+.25)*(1+.16*sin(a)),1+.16*sin(a));ring(0,0,112,'#7a3416',54);ring(-3,-4,112,'#d9772e',42);ring(-10,-12,118,'#ffb878',9);done()};
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;if(sin(a)<0)C(a)}
  const E=(w,c)=>{g.beginPath();g.ellipse(0,-300,270,78,0,0,TAU);pen(c,w)};E(112,'#9aa8b8');E(96,'#c6d2dc');E(64*sang+2,'#ff5a1f');E(40*sang+1,'#ffc23a');E(16*sang,'#fffbe0');
  box(-52,-560,104,240,'#3a7568');
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;if(sin(a)>=0)C(a)}
  for(const d of[-1,1]){box(d*430-55,-660,110,660,'#3a7568',6);box(d*430+(d>0?10:-55),-660,45,660,'#25544a',4)}box(-485,-690,970,96,'#4a8577',8);box(-485,-640,970,46,'#2f5a52',4);for(let i=0;i<9;i++)dot(-440+i*110,-668,9,'#a8d8c8');done()}
// JET: tám càng sắt cam khổng lồ ôm quanh thân tròn. gốc ở sàn
function mayJet(x,y,s,o={}){const {sang=1,gat=0,mat=0}=o;at(x,y,0,s);softShadow(0,4,620,60,.45);
  const G=(a)=>{const cx=cos(a)*430,cy=sin(a)*92,k=1+.14*sin(a),t=sin(a)>0;path(`M0 ${-640}L${cx*1.02} ${-640+cy*.5}Q${cx*1.32} ${-640+cy*.6} ${cx*1.32} ${-540+cy}V${-90+cy}Q${cx*1.32} ${-10+cy} ${cx*1.0} ${-10+cy}L${cx*.8} ${-10+cy}V${-96+cy}H${cx*1.02}V${-520+cy}H0Z`,t?(cos(a)>0?'#e0601c':'#ff8a2a'):'#a8431a');if(t)line(cx*1.17,-520+cy,cx*1.17,-110+cy,'#ffc07a',12*k)};
  for(let i=0;i<8;i++){const a=i/8*TAU+.39;if(sin(a)<0)G(a)}
  path('M-300-470H300V-90Q0 10-300-90Z','#8b98c8');path('M110-470H300V-90Q220-52 110-40Z','#5a68a8');oval(0,-470,300,70,'#c2cde8');
  const E=(w,c)=>{g.beginPath();g.ellipse(0,-280,300,64,0,-.1,PI+.1);pen(c,w)};E(150,'#2c3470');if(sang>0){glow(0,-250,430*sang,'#ff5fa0',.7*sang);E(96,alpha('#c02a9a',sang));E(64,alpha('#ff5fa0',sang));E(26,alpha('#ffe0f2',sang))}
  for(let i=0;i<5;i++){const a=.42+i*.575;box(cos(a)*300-17,-372+sin(a)*64,34,184,'#ffb23e',8)}
  for(let i=0;i<8;i++){const a=i/8*TAU+.39;if(sin(a)>=0)G(a)}
  at(0,-650,gat);path('M-170 20V-70Q0-130 170-70V20Q0 62-170 20Z','#ff9a3a');path('M60-104Q130-92 170-70V20Q120 42 60 46Z','#e0601c');if(mat){eyes(0,-40,26,{gap:3,look:o.look||[0,.2],shut:o.shut,lid:o.lid||0,lidc:'#e0601c'});mouth(0,4,46,{smile:o.smile??.6,open:0,c:'#5a1a10'})}done();done()}
// WEST: thùng trắng bóng, một ô kính tròn to nhìn vào plasma tím. gốc ở sàn
function mayWest(x,y,s,o={}){const {sang=1}=o;at(x,y,0,s);softShadow(0,4,480,44,.4);for(const d of[-1,1])box(d*300-36,-90,72,92,'#2a3a6a',8);
  box(-420,-640,840,570,'#e8eefb',90);path('M160-640H330Q420-640 420-550V-160Q420-70 330-70H160Z','#b5c2e2');box(-420,-560,840,22,'#4a7be0');box(-420,-180,840,22,'#4a7be0');
  for(const d of[-1,1]){box(d*420-50,-470,100,200,'#8fa2d0',16);box(d*420-50,-470,100,28,'#c8d4ee',10)}for(let i=0;i<5;i++){box(-300+i*140,-720,60,92,i%2?'#4a7be0':'#8fa2d0',8)}
  dot(0,-355,226,'#4a5a8c');dot(0,-355,204,'#8fa2d0');for(let i=0;i<16;i++)dot(cos(i*TAU/16)*204,-355+sin(i*TAU/16)*204,9,'#e8eefb');dot(0,-355,184,'#1a1048');
  clip(()=>g.arc(0,-355,184,0,TAU),()=>{for(let i=0;i<6;i++)line(-190+i*76,-560,-190+i*76,-150,'#2c1c6a',10);glow(0,-355,230,'#a06aff',.9*sang);const t=T*.7;for(const[w,c]of[[120,'#6a3ae0'],[82,'#a47aff'],[44,'#dcc8ff']]){g.beginPath();for(let i=0;i<=12;i++)g.lineTo(-210+i*35,-340+26*sin(i*.5+t)+10*sin(i*.9-t));pen(alpha(c,sang),w)}});
  g.beginPath();g.arc(0,-355,166,PI*1.08,PI*1.4);pen('#ffffffbb',14);done()}
// Buồng bắn NIF: quả cầu xanh lam đầy lỗ, ống tia cắm quanh. gốc ở tâm cầu
function buongNif(x,y,s,o={}){const {tia=0,mo=0}=o;at(x,y,0,s);for(let i=0;i<20;i++){const a=i/20*TAU+.08;at(0,0,a);box(300,-26,520,52,i%2?'#3a5ac0':'#2f4aa8',6);box(300,-26,520,14,'#7a9aff',4);box(350,-38,34,76,'#c8d4ee',5);if(tia>0)box(300,-9,520,18,alpha('#8affc8',tia),8);done()}
  dot(0,0,340,'#16246a');dot(0,0,326,'#2f56c8');clip(()=>g.arc(0,0,326,0,TAU),()=>{dot(-60,-70,330,'#3f6ae0');dot(-120,-130,220,'#5a86f5')});
  for(let k=0;k<3;k++)for(let i=0;i<[6,12,16][k];i++){const n=[6,12,16][k],a=i/n*TAU+k*.3,r=[120,205,280][k],q=[1,.86,.6][k];if(mo>0&&r<150)continue;at(cos(a)*r,sin(a)*r,a);for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(u*13*q-10*q,v*13-10,20*q,20,tia>0?mix('#122a80','#b5ffe0',tia):'#122a80',5);done()}
  if(mo>0){dot(0,0,190*mo,'#c8d4ee');dot(0,0,172*mo,'#0a0f3a')}done()}
// ITER: mặt cắt cỗ máy cao như tòa nhà, hai quả tim hồng hai bên trụ giữa. gốc ở sàn, cao ~900
function mayIter(x,y,s,o={}){const {sang=1,xay=1}=o;at(x,y,0,s);softShadow(0,6,700,50,.4);clip(()=>g.rect(-760,-980*xay-20,1520,980*xay+80),()=>{
  path('M-620 0V-820Q-620-900-540-900H540Q620-900 620-820V0Z','#5a7a8c');path('M-580-10V-810Q-580-862-528-862H528Q580-862 580-810V-10Z','#1f3a5a');box(-660,-60,1320,64,'#8fb0ba',8);box(-660,-60,1320,18,'#c8dfe0',6);
  for(const d of[-1,1]){at(0,0,0,d,1);const D='M110-770C330-820 520-640 520-440C520-240 330-70 110-120Z',D2='M176-700C330-728 440-590 440-440C440-290 330-165 176-196Z';path(D,'#e8892a');path('M330-752C450-690 520-570 520-440C520-300 440-190 330-138C400-220 440-330 440-440C440-550 400-670 330-752Z','#b85c1c');path(D2,'#8fa8c8');at(306,-444,0,.84);path('M-140-236C10-262 132-140 132 0C132 140 10 244-140 214Z','#2a1450');if(sang>0){glow(0,0,330,'#ff4fa0',.7*sang);for(const[k,c]of[[.86,'#c02a9a'],[.68,'#ff5fa0'],[.42,'#ffb0d8'],[.18,'#fff0fa']]){g.save();fade(sang);g.scale(k*(1+.02*sin(T*5)),k*(1+.02*sin(T*5)));path('M-140-236C10-262 132-140 132 0C132 140 10 244-140 214Z',c);g.restore()}}done();for(const yy of[-640,-440,-250])box(520,yy-24,66,48,'#c8dfe0',6);done()}
  box(-84,-800,168,730,'#c8772a',10);for(let i=0;i<9;i++)box(-84,-790+i*80,168,44,i%2?'#ffb45a':'#f0932c',6);box(30,-800,54,730,'#00000022',6)});done()}
function laoHuong(y,o={}){const {n=9,c=['#7a5ad8','#9a7af0','#5f44b8']}=o;for(let r=0;r<n;r++){const q=r/n,yy=y+q*q*520,h=26+70*q;for(let i=0;i<Math.ceil(64-34*q);i++){const x=-60+i*(2080/(64-34*q))+((r%2)*20);const b=5*sin(T*1.6+i*.6+r);line(x,yy+h*.6,x+b*.4,yy,'#4a8a5a',3+3*q);oval(x+b,yy-h*.3,7+9*q,h*.55,c[(i+r)%3],.08*sin(i))}}}
// cột điện cao thế
function cotDien(x,y,s,o={}){at(x,y,0,s);const c=o.c||'#4a3a6a';line(-70,0,-18,-420,c,10);line(70,0,18,-420,c,10);for(let i=0;i<5;i++){const a=70-i*11,b=70-(i+1)*11;line(-a,-i*84,b,-(i+1)*84,c,5);line(a,-i*84,-b,-(i+1)*84,c,5)}for(const[h,w]of[[-300,150],[-400,110]]){line(-w,h,w,h,c,9);for(const d of[-1,1])box(d*w-5,h,10,34,'#c8e0ff',4)}done()}
