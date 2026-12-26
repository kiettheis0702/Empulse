// CHƯƠNG 1b. BẢN THẢO NẰM TRONG TẾ BÀO (cảnh 8–13)
KZ.enter({'volumes':{type:'iris',x:960,y:560,len:.6},'readers':{type:'push',dir:'left',len:.55},'a-to-t':{type:'zoom',x:1240,y:560,len:.6},'eight-million':{type:'fade',len:.36,c:'#1a0d3a'}});
// hạt hemoglobin: bốn múi. dinh = có miếng dính
function hemo(x,y,s,o={}){const {rot=0,dinh=0,mat=1,look=[.3,0],smile=.6}=o;at(x,y,rot,s);for(const[a,b,c]of[[-26,-26,'#f2557c'],[26,-26,'#ff8a5c'],[-26,26,'#ff8a5c'],[26,26,'#f2557c']]){dot(a+3,b+5,36,dark(c,.4));dot(a,b,36,c);dot(a-10,b-12,10,lite(c,.4))}for(const[a,b]of[[-26,-26],[26,-26],[-26,26],[26,26]])dot(a*1.15,b*1.15,8,'#7d0f33');if(dinh){g.beginPath();g.moveTo(44,-34);g.quadraticCurveTo(84,-20,70,4);g.quadraticCurveTo(92,24,48,36);g.quadraticCurveTo(36,0,44,-34);fill('#a8ff5a');oval(62,-12,8,5,'#eaffd0')}if(mat){eyes(0,-4,12,{gap:2.6,look});mouth(0,18,20,{smile})}done()}
KZ.film({
'into-cell'(s){const c1=s.at('A full copy'),c2=s.at('of her body'),z1=inOut((s.t-.9)/1.7),z2=inOut((s.t-c1-.15)/1.6);
  // tầng A: bàn tay trên chăn, kho lưu trữ rỗng ở hậu cảnh
  if(z1<.995){const k=1+22*pow(z1,3);camera(lerp(960,905,smooth(z1*2)),lerp(540,560,smooth(z1*2)),k);phongBenh(0);box(-50,700,2100,500,'#6d7ff0');for(let i=0;i<5;i++)curve(-50+i*440,1090,200+i*430,800+30*(i%2),420+i*440,700,'#5666da',16);box(-50,686,2100,40,'#eef1ff',20);
    // tay cô úp trên chăn
    path('M2000 640C1700 560 1420 540 1160 520C1060 470 900 470 800 520L760 640C900 700 1100 690 1200 680C1500 720 1800 780 2000 800Z',DA);path('M2000 730C1700 690 1420 660 1160 650C1000 660 900 660 770 620L760 640C900 700 1100 690 1200 680C1500 720 1800 780 2000 800Z',DA2);for(let i=0;i<4;i++){const y=520+i*36,x=800-(i===0?150:i===1?200:i===2?180:110);line(830,y,x,y+10,i>2?DA2:DA,42);oval(x-6,y+4,13,12,'#ffc9a6')}curve(900,500,800,440,720,450,DA,44);path('M1560 545C1640 550 1800 570 2000 600V820C1800 790 1640 740 1540 715Z','#8fe3cf');path('M1560 545L1540 715L1575 722L1596 548Z','#ffffff');
    for(let i=0;i<9;i++)oval(870+i*26,560+18*sin(i*2),5,3,DA2);
    // bút cầm bản đồ đi tìm kho lưu trữ trên cánh tay
    const bx=lerp(1500,1130,outCubic(s.t/1.1));if(k<9){but(bx,338,.95,{dir:-1,san:0,buoc:s.t<1.1?s.t*2.4:0,look:[.4,s.t>.9?.9:.2],smile:-.2,mood:.8,lh:[-88,40],rh:[92,20]});at(bx-8,360,.05*sin(s.t*3));poly([[-120,-60],[-40,-76],[40,-60],[120,-76],[120,50],[40,66],[-40,50],[-120,66]],KEM);poly([[-40,-76],[40,-60],[40,66],[-40,50]],KEM2);g.setLineDash([12,10]);poly([[-96,30],[-60,-10],[-10,14],[40,-20]],MUC,5,false);g.setLineDash([]);text(82,-14,'?',70,{c:DO,w:900,qa:false});done()}
    // cây treo dịch truyền
    box(560,60,14,700,'#8fa0ee',6);box(480,60,180,14,'#8fa0ee',6);path('M500 84H600L592 230Q550 262 508 230Z','#d8f7ff');path('M506 150H594L592 230Q550 262 508 230Z','#6bffc0');curve(550,250,560,480,900,515,'#d8f7ff',6);done()}
  // tầng B: thảm tế bào, mỗi con ôm một cuốn sách sáng
  const a=smooth((z1-.72)/.25);if(a>0){g.save();fade(a);const k=lerp(.42,1,z1)*(1+3.3*pow(z2,1.4)+.35*smooth((s.t-c1-1.5)/3));camera(960,lerp(540,582,z2),k);bg('#ff9d7a','#ff6f86','#c93a7c');const D=330;for(let r=-3;r<=3;r++)for(let q=-4;q<=4;q++){const x=960+(q+(r&1?.5:0))*D+30*(rand(q*7+r)-.5),y=575+r*D*.84+30*(rand(q+r*9)-.5),i=q*13+r*5+60,giua=q===0&&r===0,c=['#ffb08f','#ff9aa8','#ffc49a'][duoi(i,3)];if(abs(x-960)*k>1300||abs(y-575)*k>900)continue;blob(x,y,178,dark(c,.28),{seed:i,amp:.04,n:9});blob(x,y-5,164,c,{seed:i,amp:.04,n:9});blob(x-14,y-20,120,lite(c,.22),{seed:i+3,amp:.05,n:9});for(let j=0;j<4;j++)oval(x+110*cos(j*1.7+i),y+110*sin(j*1.7+i),20,10,alpha('#ff5f7f',.55),j+i);
      dot(x+6,y+8,84,'#7a2b8f');dot(x,y,84,'#a04ac0');const sg=seg(s.t,c1-.2+.02*abs(i%17),c1+.4+.02*abs(i%17));glow(x,y,130*sg,'#ffe27a',.8);if(sg>0){at(x,y+36,0,.135*sg*(1+.05*sin(s.t*4+i)));sachMo(0,0,460,{lat:giua&&z2>.5?frac(s.t*.9):0,seed:duoi(i,5),chuTrang:giua||k<1.5&&abs(q)+abs(r)<3});done()}
      if(!giua&&sg<.6)eyes(x,y-6,17,{gap:2.6,look:[0,.2],seed:i})}
    done();g.restore()}},

'two-metres'(s){const g1=s.at('folded'),v=smooth(s.t/1.3),q=inOut((s.t-g1-.2)/1.1),w=s.at('Welcome'),zz=smooth((s.t-w+.3)/1.1),[X,Y]=[960,560];camera(lerp(960,1090,zz),lerp(540,560,zz),1+.40*zz);
  bg('#1b0f52','#3a1f8c','#0e6e8c');for(let i=0;i<9;i++){const x=(i*260+s.t*14)%2300-150,y=120+rand(i)*860;g.save();fade(.34);if(i%3===0){at(x,y,.4+i,1.2);oval(0,0,120,52,'#ff8a5c');oval(0,0,104,38,'#ffb38a');g.beginPath();for(let j=-90;j<=90;j+=15)g.lineTo(j,24*sin(j*.18));pen('#d9552f',9);done()}else blob(x,y,60+50*rand(i+2),['#5fd4ff','#a57cff'][i%2],{seed:i});g.restore()}for(let k=0;k<4;k++)for(const d of[-1,1]){g.beginPath();for(let i=0;i<=24;i++){const a=-1.15+i*.096,r=(540+k*92)*(1+.03*sin(i*1.3+k+s.t));const x=X+d*cos(a)*r*1.12,y=Y+sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}pen(['#6a35c9','#8a4be0','#b06af0','#6a35c9'][k],40);pen(alpha('#ffffff',.12),10);for(let i=1;i<24;i+=2){const a=-1.15+i*.096,r=(540+k*92+30)*(1+.03*sin(i*1.3+k+s.t));dot(X+d*cos(a)*r*1.12,Y+sin(a)*r,9,'#ffb8e8')}}for(const [x,y,r,z] of[[190,170,.5,1.9],[1760,930,-.4,2.1],[330,960,.2,1.5]]){at(x,y+10*sin(s.t+x),r,z);oval(4,8,128,58,'#7a2a4a');oval(0,0,128,56,'#ff8a5c');oval(0,-2,110,42,'#ffb38a');g.beginPath();for(let j=-94;j<=94;j+=10)g.lineTo(j,26*sin(j*.17));pen('#d9552f',10);done()}motes(34,{c:['#8ff0ff','#ffb8e8'],r:7,a:.6});
  const R=lerp(620,315,q);
  // nhân: vỏ hiện ra quanh cuộn sợi
  if(q>.15){const a=smooth((q-.15)/.6);glow(X,Y,R*2,'#35d6c0',.5*a);g.save();fade(a);dot(X,Y,R+34,'#0b3350');dot(X,Y,R+22,'#2fc3a6');dot(X,Y,R+6,'#0a4a5c');g.restore()}
  // sợi: thẳng ngang khung → cuộn thành búi
  const f=u=>{const th=[lerp(-60,1980,u)*1,560+46*sin(u*8+s.t*2)],a=u*TAU*8.5,rr=R*(.25+.66*abs(sin(u*21.3+.6))),b=[X+cos(a+s.t*.25)*rr,Y+sin(a*1.13+s.t*.2)*rr],k=clamp(q*1.5-.5*u);const e=inOut(k),xo=e*(1-e)*4*260;return[lerp(th[0],b[0],e)+cos(a*.3)*xo,lerp(th[1],b[1],e)+sin(a*.3)*xo]};
  clip(()=>q>.85?g.arc(X,Y,R+8,0,TAU):g.rect(-400,-400,3000,2000),()=>soi(f,{n:lerp(150,420,smooth(q*2)),r:lerp(64,17,q),vong:lerp(8,62,smooth(q*2)),ph:s.t*2,w:lerp(17,6.5,q),u1:v,bac:q<.9}));
  // thước 2 m
  const t2=1-smooth((s.t-g1-.05)/.3);if(t2>0){g.save();fade(t2);ruler(130,790,1660,'2 m',{p:smooth((s.t-.15)/.5),size:104,up:false});for(let i=0;i<=20;i++)if(s.t>.25+i*.03)line(130+i*83,790,130+i*83,790-(i%5?16:30),'#fff',4);g.restore()}
  // cửa văn phòng mở trên vỏ nhân, bút chui vào
  if(zz>0){const m=smooth(zz*1.6);at(X+262,Y+70);glow(20,0,200*m,'#ffe79a',.9);path('M-58 96V-34C-58-104 58-104 58-34V96Z','#0b3350');path('M-46 96V-34C-46-90 46-90 46-34V96Z','#fff0b5');at(-46,0,0,max(.12,1-m*.92),1);path('M0 96V-34C0-90 92-90 92-34V96Z',DO);dot(76,20,8,VANG);done();done();const u=smooth((s.t-w-.1)/1.0);if(u<.98)but(lerp(1560,X+268,u),lerp(840,Y+98,u)-90*sin(u*PI),lerp(.62,.2,u),{dir:-1,buoc:s.t*2,san:0,look:[.8,-.2],smile:1,rh:[110,10],rot:.05*sin(s.t*12)})}
  done()},

'volumes'(s){const m1=s.at('from her mother'),m2=s.at('from her father'),h=s.at('The same story'),ghep=inOut((s.t-h+.35)/.9),dx=s.t*14;camera(960,540,1+.03*s.p);trongNhan('ngoc',{dx});
  // bậc thư viện
  for(let r=0;r<3;r++){const y=430+r*215;box(-60,y,2100,40,'#0b3a4a',8);box(-60,y,2100,12,'#4fe0bd');for(let i=0;i<9;i++)box(80+i*230,y+40,26,175,'#0b3a4a')}
  // 23 tập của mẹ từ trái, 23 tập của cha từ phải, đi vào rồi đứng thành cặp
  for(let i=0;i<46;i++){const cha=i%2,k=i>>1,r=floor(k/8),c=k%8,n=r===2?7:8,gx=960+(c-(n-1)/2)*218+(cha?46:-46)*1.0,gy=426+r*215,t0=(cha?m2:m1)-.35+.045*k,u=clamp((s.t-t0)/.55),cao=lerp(1.05,.62,k/22),mo=outBack((s.t-.12-.022*i)/.35);if(mo<=0)continue;const x=gx,e=1,di=0,hop=sin(u*PI)*58;if(u<=0){at(gx,gy-22,0,.82*mo);box(-66,-190*cao,132,190*cao,'#0b3a4a',12);box(-66,-190*cao,24,190*cao,'#0f5568',12);box(-30,-190*cao+20,66,9,'#1c7a80',4);done();continue}g.save();fade(1-.55*ghep);sach(x,gy-22-hop,.82,{c:cha?['#4a8cff','#2fb0f0','#6a7cff'][k%3]:['#ff7da0','#ff9a5c','#ff6fb8'][k%3],cao,dir:cha?-1:1,buoc:di,look:[.9,0],seed:i,mat:cao>.68?1:0});g.restore()}
  // số tập
  const so=(x,c,b,p)=>p>0&&tag(x,150,'23',{p,size:104,c:'#fff',b,r:x<960?-.05:.05,pad:44});g.save();fade(1-ghep);so(560,0,'#e2447c',s.on('from her mother',.35,.4));so(1360,0,'#2f6fe0',s.on('from her father',.35,.4));const p46=s.on('forty six',.35,.1)*(1-s.on('from her mother',.2,.6));if(p46>0)tag(960,170,'46',{p:p46,size:130,b:MUC,pad:50});g.restore();
  // hai tập to soi nhau: cùng câu, một chữ khác
  if(ghep>0){const e=ghep,y=1010;for(const d of[-1,1]){const x=960+d*lerp(1300,560,e);sach(x-d*10,y,2.9,{c:d<0?'#ff7da0':'#4a8cff',dir:d<0?1:-1,look:[.9,-.1],smile:.8,seed:d+3,chan:0})}
    box(596,310,728,392,'#0b3350',34);box(604,318,712,376,'#14506a',28);const A='GATTACAG',B='GATCACAG',sp=s.on('small differences',.4,.15);[A,B].forEach((q,j)=>{for(let i=0;i<8;i++){const p=outBack((s.t-h-.05-.05*i-.12*j)/.4);if(p<=0)continue;const kh=i===3;oChu(960+(i-3.5)*82,430+j*150+(kh?(j?1:-1)*0:0)+(kh?-8*abs(sin(s.t*5))*sp:0),lerp(82,94,kh?sp:0)*p,q[i],{kieu:kh&&sp>.4?'vang':'on'})}});box(610,350,700,12,'#e2447c',6);box(610,660,700,12,'#2f6fe0',6)}
  ganNhan('ngoc',{dx});done()},

'readers'(s){const c2=s.at('carry them out'),c3=s.at('There'),p1=inOut((s.t-c2+.55)/1.25),p2=inOut((s.t-c3+.2)/1.1),X=lerp(0,1500,p1)+lerp(0,1450,p2);
  // ba nơi trên một trục ngang: nhân (0–1920), cửa lỗ nhân (~2050), xưởng (~3400)
  if(X<2100){g.save();g.beginPath();g.rect(-10,-10,2070-X,1100);g.clip();trongNhan('tim',{dx:X*.6});g.restore()}
  if(X>120){g.save();g.beginPath();g.rect(2050-X,-10,3400,1100);g.clip();bg('#0b7f8f','#12a5a0','#ffd27a');for(let i=0;i<10;i++){const x=2150+i*260-X*.75+500;blob(x,170+rand(i)*640,60+60*rand(i+4),alpha(['#ffffff','#ffe39a','#7df0d8'][i%3],.22),{seed:i})}for(let i=0;i<4;i++){at(2700+i*620-X*.85+400,150+110*(i%2),.3*i,1);oval(0,0,130,56,'#e0603c');oval(0,-3,114,44,'#ff9a6b');g.beginPath();for(let j=-100;j<=100;j+=12)g.lineTo(j,28*sin(j*.17));pen('#c44624',9);done()}g.restore()}
  g.save();g.translate(-X,0);
  // vỏ nhân với cửa
  path('M2050-60C1960 300 1960 780 2050 1140H2170C2080 780 2080 300 2170-60Z','#4b22a0');path('M2090-60C2000 300 2000 780 2090 1140H2130C2040 780 2040 300 2130-60Z','#8a4be0');oval(2040,540,70,150,'#ffcf5a');oval(2040,540,46,122,'#1b0d4a');for(let i=0;i<8;i++){const a=i/8*TAU;dot(2040+cos(a)*62,540+sin(a)*140,17,'#ff9640')}
  // sợi ADN và máy đọc
  if(X<1950){soi(u=>[-200+u*2150,700+60*sin(u*7)],{n:130,r:62,vong:10,ph:.4,w:16});const mx=240+min(s.t,c2+.6)*250,my=700+60*sin((mx+200)/2150*7)-0;mayDoc(mx,my,1.3,{giay:min(760,60+s.t*230)*(1-smooth((s.t-c2+.1)/.35)),seed:3,look:[.7,.4]});if(X<700){mayDoc(1560+s.t*40,200,.6,{seed:9,giay:200});soi(u=>[1000+u*1100,205+20*sin(u*9)],{n:60,r:26,vong:7,w:8});}}
  // mẩu giấy có chân bơi qua cửa
  const gx=u=>u<1?lerp(900,2040,smooth(u)):u<2?lerp(2040,3060,smooth(u-1)):3060,ug=clamp((s.t-c2+.2)/.95,0,1)+clamp((s.t-c3+.35)/.95,0,1),hd=gx(ug),L=s.t>c2-.05?640:0,an=max(0,s.t-c3-.6)*230;if(L>0){const ong=(o,c,w)=>{g.beginPath();for(let i=0;i<=26;i++){const x=hd-L*i/26+min(an,L-60)*1*(1)-0,xx=min(x,3150),y=lerp(500,560,clamp((x-1500)/600))+36*sin(x*.011-s.t*5)*clamp((2990-x)/300+.15);i?g.lineTo(xx,y+o):g.moveTo(xx,y+o)}pen(c,w)};ong(8,'#7a4a1a',50);ong(0,KEM,46);for(let i=0;i<18;i++){const x=hd-24-i*34+min(an,L-60);if(x>3040)continue;const y=lerp(500,560,clamp((x-1500)/600))+36*sin(x*.011-s.t*5)*clamp((2990-x)/300+.15);box(x-10,y-15,20,30,Object.values(CHM)[i*3%4],4)}}
  // xưởng ribosome: hai khối kẹp, nhả chuỗi hạt cuộn thành linh kiện
  const cx=3260,cy=560,nh=s.t>c3+.6?6*sin(s.t*18):0;softShadow(cx,980,460,40,.35);path(`M${cx-330} ${cy+40}C${cx-330} ${cy+260} ${cx+330} ${cy+260} ${cx+330} ${cy+40}Z`,'#1f4fb0');path(`M${cx-330} ${cy+30}C${cx-330} ${cy+236} ${cx+330} ${cy+236} ${cx+330} ${cy+30}Z`,'#3b7cf5');g.save();g.translate(0,-nh);path(`M${cx-420} ${cy-20}C${cx-460} ${cy-420} ${cx+460} ${cy-420} ${cx+420} ${cy-20}Z`,'#6a35c9');path(`M${cx-420} ${cy-32}C${cx-460} ${cy-420} ${cx+460} ${cy-420} ${cx+420} ${cy-32}Z`,'#9b6cf5');path(`M${cx-300} ${cy-190}C${cx-250} ${cy-310} ${cx-100} ${cy-330} ${cx-40} ${cy-326}`,'#d5c0ff',26);eyes(cx,cy-170,44,{gap:2.7,look:[-.2,.6]});mouth(cx,cy-86,70,{smile:.8,open:s.t>c3+.6?.35+.3*sin(s.t*18):0});g.restore();
  for(let i=0;i<3;i++)dot(cx-160+i*160,cy+120,20,['#ffc53d','#6bffc0','#ff7da0'][duoi(s.t*5+i,3)]);
  const hat=floor(clamp((s.t-s.at('words become'))/1.5+.35)*20*(s.t>c3+.5?1:0)),cuon=smooth((s.t-s.at('become parts')+.1)/.8);for(let i=0;i<hat;i++){const a=i*.9,x=lerp(cx+380+i*34-(20-hat)*0,cx+640+cos(a)*88*sqrt((i%7)/7+.2),cuon),y=lerp(cy-60+70*sin(i*.7+s.t*2),cy+30+sin(a)*88*sqrt((i%5)/5+.2),cuon);const c=['#ff8a5c','#ffc53d','#6bffc0','#ff7da0','#5fd4ff'][i%5];dot(x+3,y+4,27,dark(c,.4));dot(x,y,27,c);dot(x-8,y-9,7,'#ffffffaa')}
  if(cuon>.6){g.save();fade((cuon-.6)*2.5);hemo(cx+640,cy+30,1.55*outBack((cuon-.6)*2.5),{rot:.1*sin(s.t*3)});g.restore()}
  g.restore();motes(16,{r:6,a:.4})},

'a-to-t'(s){const f0=s.at('an A became a T'),c2=s.at('One letter'),q2=inOut((s.t-c2+.15)/.7);
  if(q2<1){g.save();g.translate(0,-H*q2);bg('#143a8c','#1f62c9','#35a7e8');rays(960,470,{c:'#ffffff',a:.07});for(let i=0;i<22;i++)oChu(rand(i)*W+20*sin(s.t+i),frac(rand(i+7)+s.t*.02)*H,60+50*rand(i+2),chu4(i),{a:.13,rot:rand(i)*3});
    camera(960+20*sin(s.t),540,1+.10*s.t/4);const lat=clamp((s.t-f0-.05)/.5),bi=lat>.5;const sq='CTGAGGAG';
    thang(960-4*188+94,430,188,sq,{boT:i=>i===3?0:0,nh:4,kt:i=>i===3?'mo':'on',kd:i=>i===3&&bi?'sai':'on'});
    // ô giữa lật
    const x=960-4*188+94+3*188,y=430-188*.52;const no=lat>0&&lat<1?90*sin(lat*PI):0;glow(x,y,340*seg(lat,.4,1),'#ff3b4e',.8);oChu(x,y-no,188*(1+.18*sin(lat*PI))*(bi?1.08:1.02),bi?'T':'A',{kieu:bi?'sai':'on',sx:max(.04,abs(cos(lat*PI))),rot:bi?.05*sin(s.t*24)*(1-clamp((s.t-f0-.6)/1)):0});oChu(x,430+188*.52,188,bi?'A':'T',{kieu:bi?'sai':'on'});if(bi)shock(x,y,s.t-f0-.3,{r:520,c:'#ff6a7a',w:40});
    // bút đứng xem
    but(1330,846,1.1,{look:[-.9,-.7],dir:1,mood:bi?1:0,smile:bi?-.5:.4,open:bi?.6:0,lh:bi?[-70,-60]:[-104,50],rh:bi?[74,-60]:[104,50]});done();g.restore()}
  if(q2>0){g.save();g.translate(0,H*(1-q2));const t2=s.t-c2,dg=s.at('slightly sticky'),be=smooth((s.t-dg-.35)/.9);
    // bên trong hồng cầu, linh kiện dính nhau thành thanh
    bg('#6e0f35','#a31d48','#d93a55');for(let i=0;i<24;i++){g.save();fade(.22);hemo(rand(i)*W,frac(rand(i+3)-s.t*.03)*H,.5+.4*rand(i),{mat:0,rot:i+s.t*.3});g.restore()}
    const SC=5.4,cx0=1190,cy0=575;at(cx0,cy0,-.35);g.save();fade(.35*(1-be));oval(20,40,470,440,'#3a0420');g.restore();done();hongCau(cx0,cy0,SC,{liem:be,rot:-.35,mat:0});
    // băng chuyền từ xưởng
    path('M-60-40H420C520 100 500 300 380 380H-60Z','#6a35c9');path('M-60-40H380C470 90 460 270 350 340H-60Z','#9b6cf5');eyes(170,150,42,{gap:2.7,look:[.7,.5]});mouth(190,250,80,{smile:.6,open:.4+.3*sin(s.t*12)});
    const N=11;for(let i=0;i<N;i++){const t0=.15+i*.26,u=t2-t0;if(u<0)continue;const bb=lerp(-1.42,1.42,(i+.5)/N),rx=lerp(lerp(-62,62,(i+.5)/N),-46+cos(bb)*78,be),ry=lerp((i%2?7:-7),sin(bb)*93,be)*1+0,wx=rx+(be>.5?0:0),ca=cos(-.35),sa=sin(-.35),gx=cx0+SC*(wx*ca-ry*sa),gy=cy0+SC*(wx*sa+ry*ca)+(i%2?16:-16)*(1-be),tt=be*(bb*.9),e=smooth(u/.75),x=lerp(330,gx,e),y=lerp(300,gy,e)-170*sin(e*PI)*(.4+.6*rand(i));hemo(x,y,1.02,{dinh:1,rot:lerp(-2,(i%2?.35:-.35)+tt,e),look:e>.9?[.6,.3]:[.3,0],smile:e>.95?-.3:.6,mat:1});}
    if(be>.05&&be<1)for(let i=0;i<8;i++){const a=i/8*TAU;line(cx0+cos(a)*520,cy0+sin(a)*480,cx0+cos(a)*(560+40*sin(s.t*20+i)),cy0+sin(a)*(520+40*sin(s.t*20+i)),'#ffd0d8',9*(1-be))}if(be>.7){g.save();fade((be-.7)*3.3);at(cx0+30,cy0-20,-.1);done();g.restore()}
    // màng tế bào bị thanh cứng đẩy méo
    done()}},

'eight-million'(s){const c2=s.at('For most of history'),c3=s.at('but never touch'),q=inOut((s.t-c2+.4)/1.1),len=outCubic(s.t/2.2);bg('#1a0d3a','#43206e','#c2476e');stars({n:120,a:.8});
  camera(960,lerp(540,430,q),1);glow(960,330,900,'#ff7da0',.35);
  // trang sách khổng lồ mọc như trăng sau kính
  const py=lerp(980,330,q);glow(960,py,620*q,'#ffe7b0',.8);at(960,py,0,1);to(0,0,520,.0,{seed:2,h:1.12,sai:1});done();
  if(q>.4){const a=(q-.4)/.6;g.save();fade(a);box(640,py-320,640,640,'#8fe6ff33',26);g.beginPath();g.roundRect(640,py-320,640,640,26);pen('#d8f7ff',12);path(`M690 ${py+300}L${900} ${py-300}H${980}L${770} ${py+300}Z`,'#ffffff22');path(`M820 ${py+300}L${1030} ${py-300}H${1050}L${840} ${py+300}Z`,'#ffffff22');g.restore();
    // tay bác sĩ chạm kính, vòng sóng
    const h=smooth((s.t-c3+.75)/.7),lui=.0+20*sin(max(0,s.t-c3)*2.2);tayBan(lerp(1750,1240,h)+lui,lerp(1000,py+230,h),.92,-.62,{dir:-1,tay:'#ffffff',da:'#c98a5f',dai:900});if(s.t>c3-.05)for(let i=0;i<3;i++){const u=s.t-c3-i*.5;if(u>0&&u<1.4){g.save();fade(1-u/1.4);ring(1130,py+70,30+190*u,'#ffffff',9);g.restore()}}}
  // đồi người, mỗi người một cuốn sách có dải đỏ
  for(let r=0;r<5;r++){const y=690+r*92+lerp(260,0,outCubic((s.t+.5-r*.08)/1.2))+q*70*(r/4)+26*r*q,sc=.32+r*.12,n=ceil2(W/(150*sc*1.25))+2;hills(y+40,mix('#5c2a80','#241050',r/4),{amp:18,seed:r+4});for(let i=0;i<n;i++){const x=(i-.5+(r%2)*.5)*150*sc*1.25,yy=y+18*sin(i*1.9+r)+3*sin(s.t*2+i),k=duoi(rand(i*3+r*17)*10,10),sang=seg(s.t,.25+rand(i+r*30)*1.6,.6+rand(i+r*30)*1.6);
      g.drawImage(layer('nguoi'+k,200,300,()=>{const f=FOLK[k%5],ao=['#4a6bd8','#e06a5c','#38a89a','#d99a3c','#8f5bd0','#cf4f86','#4f8fc9','#7fa04a','#b0586a','#5a5ad0'][k];path('M20 300C10 180 50 150 100 150C150 150 190 180 180 300Z',ao);path('M120 152C160 160 188 200 180 300H140C152 240 146 190 120 152Z',dark(ao,.2));box(84,120,32,44,dark(f.skin,.2),10);if(k%2)for(const d of[-1,1])dot(100+d*46,100,26,f.hair);dot(100,84,54,f.hair);oval(102,94,42,44,f.skin);path('M58 84C70 60 120 44 146 78C150 40 120 24 100 24C70 24 50 50 58 84Z',f.hair);curve(78,96,86,102,94,96,'#1c123b',5);curve(110,96,118,102,126,96,'#1c123b',5);curve(90,118,101,114,112,118,'#1c123b',4)}),x-100*sc,yy-190*sc,200*sc,300*sc);
      if(sang>0){glow(x,yy-20*sc+40*sc,95*sc*sang,'#ffe27a',.75);box(x-42*sc,yy-10*sc+20*sc,84*sc,62*sc,KEM,5*sc);box(x-2*sc,yy+10*sc,4*sc,62*sc,KEM3);box(x+10*sc,yy+6*sc,14*sc,80*sc,DO,2);dot(x-40*sc,yy+50*sc,13*sc,'#e8b08a');dot(x+42*sc,yy+50*sc,13*sc,'#e8b08a')}}}
  done();const p=s.on('eight million',.45,.1)*(1-smooth((s.t-c2+.5)/.4));if(p>0)tag(960,250,'8 million',{p,size:120,b:DO2,pad:46})}
});
