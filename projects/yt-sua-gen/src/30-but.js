// CHƯƠNG 2. LÝ LỊCH CÂY BÚT (cảnh 14–17)
KZ.enter({'strange-past':{type:'iris',x:960,y:600,len:.6},'notebook':{type:'zoom',x:1200,y:420,len:.6},'new-note':{type:'wipe',dir:'left',len:.55}});
// virus: đầu nhiều mặt, chân nhện
function vr(x,y,s,o={}){const {rot=0,c='#ff4fa0',look=[-.5,.3],t=T}=o;at(x,y,rot,s);for(const d of[-1,1])for(let i=0;i<3;i++){const q=6*sin(t*7+i+d);limb(d*10,74,d*(46+i*34),150+q,46,58,d>0?-1:1,'#7a1f7a',8)}box(-13,30,26,62,'#c23a9a',4);for(let i=0;i<4;i++)box(-13,36+i*14,26,5,'#7a1f7a');poly([[0,-86],[62,-48],[62,18],[0,52],[-62,18],[-62,-48]],c);poly([[0,-86],[62,-48],[62,18],[0,52],[18,-14]],dark(c,.22));poly([[0,-86],[-62,-48],[0,-30],[62,-48]],lite(c,.28));eyes(0,-6,15,{gap:2.5,look,mood:-1.3});mouth(0,22,22,{smile:-.6});done()}
// lòng vi khuẩn
function trongKhuan(o={}){const {dx=0}=o;bg('#0f5a3c','#1f8f4e','#8fd44a');glow(700,420,900,'#e8ff8a',.35);for(let i=0;i<30;i++){const x=((i*131-dx*.4)%2200+2200)%2200-140,y=130+800*rand(i);g.save();fade(.3);dot(x,y,14+22*rand(i+3),i%3?'#d9ff9a':'#0f5a3c');g.restore()}soi(u=>[960+760*cos(u*TAU+.4)*(1+.12*sin(u*TAU*3)),600+250*sin(u*TAU+.4)*(1+.2*cos(u*TAU*4))],{n:220,r:20,vong:34,ph:T*.4,w:7,c1:'#0f6b4a',c2:'#2fae62',mau:0,a:.55});
  for(const d of[-1,1]){g.beginPath();g.moveTo(-60,540+d*700);for(let x=-60;x<=W+60;x+=60)g.lineTo(x,540+d*(486+12*sin(x*.01+T+d)));g.lineTo(W+60,540+d*700);fill('#0b4a30');for(let i=0;i<34;i++){const x=i*60-20;dot(x,540+d*(500+12*sin(x*.01+T+d)),20,'#c8f06a');dot(x,540+d*(500+12*sin(x*.01+T+d))-5,8,'#f3ffc4')}}}
KZ.film({
'strange-past'(s){const b=s.on('It used to',.5,.05),[qx,qy]=shake(9*bump(s.t,s.at('bacteria')-.15,s.at('bacteria'),s.at('bacteria')+.2,s.at('bacteria')+.7));camera(960-qx,540-qy,lerp(1.2,1,inOut(b)));bg(mix('#0c3324','#14603f',b),mix('#0a2419','#2f9a4e',b));
  for(let i=0;i<9;i++){const x=i*240+20;g.save();fade(lerp(.35,.6,b));path(`M${x-120}-40C${x-90} 300 ${x-140} 600 ${x-100} 900H${x+100}C${x+60} 600 ${x+130} 300 ${x+100}-40Z`,i%2?'#0f4a34':'#0b3a29');g.restore()}
  // sếp cũ: con vi khuẩn khổng lồ
  if(b>0){const y=lerp(980,430,outBack(b));bacteria(1010,y,4.0,{c:'#86d94a',rot:-.12+.02*sin(s.t*2),mood:-1.1,open:.3+.35*abs(sin(s.t*7))*(s.hit('bacteria')>-.2?1:0),len:90})}
  // màn nhung kéo ra hai bên, khán giả ngồi dưới
  if(b<1)for(const d of[-1,1]){const w=980*(1-inOut(b)*.96);for(let i=0;i<8;i++){const u0=i/8,u1=(i+1)/8,xa=d<0?-20+w*u0:W+20-w*u0,xb=d<0?-20+w*u1:W+20-w*u1;path(`M${xa}-40H${xb}Q${xb+8*sin(s.t*2+i)} 500 ${xb} 960H${xa}Q${xa+8*sin(s.t*2+i-1)} 500 ${xa}-40Z`,i%2?'#a31e5c':'#c62a6c');}}box(-20,-20,W+40,92,'#7a1450');for(let i=0;i<13;i++){dot(20+i*157,72,78,i%2?'#e2447c':'#c62a6c')}for(let i=0;i<13;i++)dot(98+i*157,30,9,VANG);
  oval(960,960,1300,190,'#0a2419');oval(960,948,1200,160,mix('#8a2a6a','#1c6b45',b));g.save();fade(1-.4*b);poly([[900,-60],[1020,-60],[1330,960],[590,960]],vgrad(-60,960,'#fff6c499','#fff6c40d'));oval(960,945,370,72,'#fff2b066');g.restore();
  const di=smooth(s.t/1.0),x=lerp(420,lerp(960,690,b),di);but(x,722,1.18,{buoc:di<1?s.t*2.4:0,look:b>.4?[.9,-.9]:[.2,0],mood:b>.4?1.4:0,smile:b>.4?-.5:1,rh:b>.4?[80,-40+6*sin(s.t*30)]:[96,-20+30*sin(s.t*9)],lh:b>.4?[-80,-30+6*sin(s.t*30)]:[-104,60]});
  // bút đội mũ lính gác cũ
  for(let i=0;i<9;i++){const x=110+i*215,y=1085+10*sin(s.t*3+i);dot(x,y,74,'#2a0d3e');dot(x-34,y-62,20,'#2a0d3e');dot(x+34,y-62,20,'#2a0d3e')}
  if(b>.5){const q=outBack((b-.5)*2);at(1500,820,.06*sin(s.t*3),q);box(-150,-90,300,180,'#7a4a1a',12);box(-134,-76,268,152,KEM,8);butCon(-66,6,.42,3,{khan:0});box(10,-44,100,14,MUC,7);box(10,-14,80,12,'#9aa4c8',6);box(10,12,100,12,'#9aa4c8',6);box(10,38,60,12,'#9aa4c8',6);done()}
  done()},

'notebook'(s){const v=s.at('When one comes back'),d=s.at('the pen reads'),k=s.at('finds the match'),c=s.at('cuts'),dx=s.t*10;const [qx,qy]=shake(12*(bump(s.t,v-.1,v,v+.1,v+.5)+bump(s.t,c-.02,c,c+.1,c+.5)));camera(960-qx,540-qy,1.02);trongKhuan({dx});
  // dây phơi mẩu giấy, mỗi mẩu là một đoạn chữ của con virus cũ
  const Y=x=>190+70*sin((x-100)/1720*PI);curve(60,190,960,330,1860,190,'#5a3a1a',9);for(let i=0;i<7;i++){const x=240+i*240,y=Y(x)+8,p=outBack((s.t+.25-.33*i)/.4),lay=i===4?smooth((s.t-d+.25)/.3):0;if(p<=0||lay>=1)continue;at(x,y,.07*sin(s.t*2+i)+lay*.6,p);g.save();fade(1-lay);box(-84,0,168,196,'#0b4a3066',8);box(-90,-6,168,196,i===4?'#ffe9a8':KEM,8);for(let j=0;j<4;j++)oChu(-60+j*37,130,36,chu4(i*5+j*3));const ck=['#ff4fa0','#a57cff','#ff8a3d','#38c7f0'][i%4];at(-6,54,0,.34);poly([[0,-86],[62,-48],[62,18],[0,52],[-62,18],[-62,-48]],ck);poly([[0,-86],[62,-48],[62,18],[0,52],[18,-14]],dark(ck,.22));for(const e of[-1,1])line(e*10,70,e*60,120,'#7a1f7a',12);eyes(0,-6,17,{gap:2.4,mood:-1,shut:0});done();path('M-14-20H2V22L-6 32L-14 22Z','#e8743a');g.restore();done()}
  // vi khuẩn lục lại sổ: nét mặt ở góc? không cần, bút trực ca
  const vao=outCubic((s.t-v+.25)/1.5),cat=s.t-c;
  // con virus bám ngoài màng, bơm sợi vào
  if(s.t>v-.4){const y=lerp(-260,-10,outBack((s.t-v+.4)/.5));vr(1560,y+60,1.35,{rot:PI*.0+.05*sin(s.t*5)});burst(1560,120,s.t-v+.1,{n:16,r:260,c:['#c8f06a','#fff']})}
  const fv=u=>{const q=[[1560,230],[1500,520],[1180,760],[760,690],[420,560]],i=min(3,floor(u*4)),k=u*4-i,a=q[max(0,i-1)],b=q[i],c2=q[i+1],d2=q[min(4,i+2)];const f=(p0,p1,p2,p3)=>.5*(2*p1+(p2-p0)*k+(2*p0-5*p1+4*p2-p3)*k*k+(3*p1-p0-3*p2+p3)*k*k*k);return[f(a[0],b[0],c2[0],d2[0]),f(a[1],b[1],c2[1],d2[1])+14*sin(u*14-s.t*6)*(cat<0?1:.3)]};
  if(vao>0){if(cat<0){soi(fv,{n:150,r:36,vong:11,ph:s.t*5,w:13,c1:'#ff4fa0',c2:'#a02ad0',u1:vao});const e=fv(max(.01,vao)),e2=fv(max(0,vao-.02));at(e[0],e[1],atan2(e[1]-e2[1],e[0]-e2[0]));oval(20,0,58,46,'#c2208a');oval(16,-6,50,36,'#ff4fa0');eyes(26,-10,13,{gap:2.3,mood:-1.4});mouth(30,14,24,{smile:-.5,open:.4});done()}
    else{const n=6;for(let i=0;i<n;i++){const a=i/n+.012,b=(i+1)/n-.012,m=fv((a+b)/2),k=outCubic(cat/1.1),dy=min(300-(i%3)*46-(m[1]-560),360*max(0,cat-.15)**2);at(m[0]+(i-2.5)*70*k,m[1]+dy+(i%2?-60:60)*k,(i%2?1:-1)*k*.8);g.translate(-m[0],-m[1]);soi(fv,{n:150,r:36,vong:11,ph:s.t*2,w:13,c1:'#ff4fa0',c2:'#a02ad0',u0:a,u1:b});done()}for(let i=1;i<6;i++){const m=fv(i/6);burst(m[0],m[1],cat-.04*i,{n:12,r:190,c:['#fff','#ffe08a','#ff9ad0'],size:12,dur:.6})}g.save();fade(.8*clamp(1-cat*8));bg('#ffffff');g.restore()}}
  // bút: trực dưới dây phơi → giật mẩu giấy → lao dọc sợi, cắt
  const lay=smooth((s.t-d+.3)/.4),kh=smooth((s.t-k+.2)/.5),q=clamp((cat+.32)/.42),nhay=sin(lay*PI)*150;let px=lerp(lerp(560,1010,lay),900,kh),py=lerp(700-nhay,lerp(700,520,kh),lay),rot=0;if(q>0){px=lerp(900,560,outCubic(q))+0;py=lerp(520,640,q)-120*sin(q*PI);rot=-q*PI*2}but(px,py-(s.t<v-.3?70*abs(sin((s.t+.1)/.66*PI)):0),1.12,{rot,dir:lay>0?1:1,khan:lay>.8?'#ffe39a':null,nap:s.t>k?1-smooth((s.t-k)/.25):1,keo:cat<0?.9*smooth((s.t-k-.15)/.3):.25,look:s.t<v-.2?[.2,-1]:s.t<k?[.8,-.6]:[.2,.9],mood:s.t>v?-1.1:0,smile:cat>.3?1:s.t>v?-.2:.6,san:lay<.02?1:0,buoc:lay>0&&kh<.5?s.t*2:0,rh:lay>0&&lay<1||s.t<v-.3?[70,-140]:cat>.4?[70,-90]:[100,30],lh:cat>.4?[-70,-90]:[-100,40]});
  done()},

'new-note'(s){const c1=s.at('Give the pen'),h=s.at('it will hunt'),go=clamp((s.t-h)/.45),z=inOut((s.t-h-.1)/.55),th=smooth((s.t-.7)/.8),qu=smooth((s.t-c1+.2)/.9);
  if(z<1){g.save();camera(960,540,1+.04*s.p+.6*inCubic(z));bg('#d6fbf4','#a9efe6');
    // phòng thí nghiệm: cửa sổ, kệ ống nghiệm, kính hiển vi, bảng viết
    for(let i=0;i<4;i++){box(80+i*470,-10,360,30,'#ffffff',10);glow(260+i*470,20,240,'#ffffff',.5)}box(80,130,520,330,'#0f7f86',18);box(98,148,484,294,'#13a0a2',10);soi(u=>[130+u*420,250+16*sin(u*7)],{n:60,r:30,vong:4,ph:s.t,w:9});for(let i=0;i<4;i++)box(140,330+i*26,300-50*(i%2),9,'#ffffffaa',4);
    box(1330,250,520,20,'#0f7f86',6);box(1330,470,520,20,'#0f7f86',6);for(let i=0;i<6;i++){const x=1360+i*82,c=['#ff7da0','#ffc53d','#8c5cf2','#38c7f0','#ff9640','#5fdc8a'][i];path(`M${x} 130H${x+44}V220C${x+44} 256 ${x} 256 ${x} 220Z`,'#ffffffcc');path(`M${x} 180H${x+44}V220C${x+44} 256 ${x} 256 ${x} 220Z`,c)}for(let i=0;i<4;i++){const x=1360+i*125;path(`M${x+26} 350H${x+58}V390L${x+88} 470H${x-4}L${x+26} 390Z`,'#ffffffcc');path(`M${x+18} 415H${x+68}L${x+88} 470H${x-4}Z`,['#8c5cf2','#5fdc8a','#ff7da0','#ffc53d'][i])}
    box(-50,820,2100,300,'#0f7f86');box(-50,820,2100,22,'#ffffff');for(let i=0;i<3;i++){oval(260+i*150,872,64,18,'#ffffff');oval(260+i*150,868,52,13,['#ffb3c8','#ffe08a','#c9b3ff'][i])}
    at(1660,820,0,1.5);path('M-90 0C-90-24 90-24 90 0Z','#2b2350');path('M50-10C110-70 100-170 30-200L14-174C60-150 66-80 20-20Z','#3b4fb8');at(6,-170,.42);box(-26,-90,52,130,'#ffffff',10);box(-20,-130,40,50,'#2b2350',8);box(-16,40,32,40,VANG,6);done();box(-70,-62,120,14,'#2b2350',6);done();
    // lịch
    const n=s.on('twenty twelve',.4,.15);if(n>0&&z<=0)tag(820,190,'2012',{p:n,size:96,b:DO,pad:36,r:-.04});
    // bút ngồi trên bục, đổi khăn
    box(830,790,260,60,'#ffffff',14);box(830,822,260,28,'#cfe9ea',10);const doi=qu>.55;but(960+(qu<.5&&th>.5?3*sin(s.t*36):0),592,1.16,{khan:th<.45?VANG:doi?'#35d6c0':null,look:qu<.1?[-.8,.6]:doi?[.9,-.1]:[.8,.6],smile:doi?1:qu>0?.2:-.3,mood:th>.1&&!doi?1:0,san:0,lh:[-92,90],rh:doi?[90,-30]:[92,90],bep:.35*bump(s.t,h-.45,h-.12,h-.02,h+.08)});
    // tay găng trái kéo khăn cũ đi
    const tx=lerp(420,lerp(860,260,smooth((s.t-1.1)/.9)),th<.02?0:smooth((s.t-.2)/.7)),ty=lerp(1250,lerp(690,560,smooth((s.t-1.1)/.9)),smooth((s.t-.15)/.7)),roi=smooth((s.t-2.4)/.7);
    const daiKhan=(x,y,c,r,w=300)=>{at(x,y,r);g.beginPath();g.moveTo(0,-20);g.bezierCurveTo(w*.3,-46+14*sin(s.t*5),w*.6,14*sin(s.t*5),w,-14+10*sin(s.t*5+1));g.lineTo(w,26+10*sin(s.t*5+1));g.bezierCurveTo(w*.6,42+14*sin(s.t*5),w*.3,-6+14*sin(s.t*5),0,22);fill(c);for(let i=0;i<8;i++){const u=(i+.7)/8.4;box(u*w-8,-12+12*sin(s.t*5+u*4)*u,17,26,Object.values(CHM)[(i*(c===VANG?1:3))%4],3)}done()};
    if(th>=.45)daiKhan(tx-10,ty-60+roi*900,VANG,.35-roi,260);tayBan(tx-20,ty+90+roi*700,1.0,.75,{gang:1,dang:'cam',tay:'#ffffff'});
    // tay phải mang khăn mới tới
    const kx=lerp(2100,lerp(1330,1090,smooth((s.t-c1+.2)/.7)),smooth((s.t-c1+1.1)/.8)),ky=lerp(500,655,smooth((s.t-c1+.2)/.7)),ra=smooth((s.t-c1-1.0)/.6);if(!doi&&s.t>c1-1.1)daiKhan(kx-40,ky-50,'#35d6c0',PI-.15,250);tayBan(kx+60+ra*700,ky+70+ra*300,1.0,-1.0,{dir:-1,gang:1,dang:'cam',tay:'#ffffff'});if(doi)burst(960,640,s.t-c1-.35,{n:20,r:300,c:['#35d6c0','#ffffff','#ffc53d'],size:12});done();g.restore()}
  if(z>0){g.save();fade(z);const u=s.t-h;camera(960,540,1);bg('#ff8a3d','#ffb84d','#ffe08a');speedLines({n:26,a:.5,sp:3.2,len:380});
    // lao qua rừng chữ tới câu được chọn
    for(let r=0;r<5;r++)for(let i=0,n=ceil2(W/([70,96,130,96,150][r]*1.25))+2;i<n;i++){const sz=[70,96,130,96,150][r],yy=[120,280,860,1000,1010][r],v=[260,420,900,620,1300][r],x=((i*sz*1.25-u*v)%(n*sz*1.25)+n*sz*1.25)%(n*sz*1.25)-sz;if(r===4&&i%4)continue;oChu(x,yy,sz,chu4(i+r*31),{a:[.35,.55,.8,.7,1][r],rot:.1*sin(i+u*3)})}
    const tx=lerp(2500,1560,smooth(u/1.7)),g8=smooth((u-1.0)/.5);glow(tx,560,360*g8,'#ffffff',.9);const sq='GACT';for(let i=0;i<4;i++)oChu(tx-126+i*84,560,84,sq[i],{kieu:g8>.4?'vang':'on'});box(tx-176,506,352,108,'#ffffff00');g.beginPath();g.roundRect(tx-182,500,364,120,22);pen(alpha('#ffffff',g8),10);
    but(lerp(300,980,smooth(u/1.6)),540+22*sin(u*7),1.25,{rot:.95+.05*sin(u*9),khan:'#35d6c0',bay:2.4,chan:1,san:0,look:[.6,-.8],smile:1,lh:[-60,-70],rh:[96,-110],buoc:u*2.6});done();g.restore()}
  },

'twenty-letters'(s){const k0=s.at('twenty letters'),j=s.at('That is its'),e=s.at('entire');
  // pha 1: đi sát dọc khăn, đếm từng ô; rồi lùi ra thấy trọn hai mươi ô
  const A=()=>{const ST=262,v=clamp((s.t+.15)/(j-1.0)),dau=lerp(2,20.4,smooth(v)),lui=inOut((s.t-j+1.15)/.75),cx=lerp((dau-1.3)*ST,10*ST,lui),k=lerp(1.12,.335,lui);bg('#5a2bb0','#8c4be0','#ff8fb0');for(let i=0;i<9;i++){const x=((i*330-cx*.35)%2700+2700)%2700-300;g.save();fade(.13);oval(x,160+780*rand(i),230,70,'#fff',.35);g.restore()}
    camera(cx,540,k);const Y=i=>560+74*sin(i*.55-s.t*2.2),X=i=>i*ST;g.beginPath();for(let i=-1;i<=dau+.3;i+=.25)g.lineTo(X(i),Y(i)+22);pen(dark('#35d6c0',.35),372);g.beginPath();for(let i=-1;i<=dau+.3;i+=.25)g.lineTo(X(i),Y(i));pen('#35d6c0',352);g.beginPath();for(let i=-1;i<=dau+.3;i+=.25)g.lineTo(X(i),Y(i)-146);pen('#a8f5e6',18);
    for(let i=1;i<=20;i++){const b=dau-i-.2;if(b<=0)break;const q=bump(b,0,.35,.5,1.2);oChu(X(i),Y(i)-34*q,238*(outBack(clamp(b/.5))+.06*q),chu4(i*2+38),{rot:.05*cos(i*.55-s.t*2.2)})}
    const bx=X(dau+1.15),by=Y(dau)-60;but(bx,by,lerp(1.75,2.6,lui),{khan:null,look:lui>.5?[-.9,.3]:[-.6+.9*(sin(s.t*3)>0),.1],smile:1,buoc:v<1?s.t*2.4:0,san:0,lh:[-96,60],open:v<1?.3:0});done();
    const n=clamp(floor(dau-.2),0,20);if(lui<.6){at(250,190,-.05,1-inCubic(lui));box(-130,-105,270,220,'#2a105a77',30);box(-138,-115,270,220,KEM,30);text(-3,2,String(max(1,n)),170,{c:DO,w:900});done()}};
  // pha 2: ba bảng mô tả công việc trên tường; bảng của bút chỉ có một dòng
  const B=()=>{const t=s.t-j,z=smooth((s.t-e+.1)/1.1);camera(lerp(960,1360,z),lerp(540,590,z),lerp(1.0,1.42,z));bg('#ffb86b','#ff9a6b','#e8566b');for(let i=0;i<10;i++)box(i*230-120,-200,115,1500,'#ffffff12');box(-300,960,2600,400,'#8c203c');box(-300,960,2600,16,'#ffb38a');
    for(let q=0;q<3;q++){const v=outBack((t+.35-.13*q)/.4);if(v<=0)continue;const x=400+q*560;at(x,lerp(-500,500,v),(q-1)*.02+.01*sin(s.t*2+q));box(-215,-370,450,760,'#5a142c66',26);box(-225,-380,450,760,'#a8623a',26);box(-200,-340,400,690,'#fffaf0',12);path('M-80-420H70L96-350H-106Z','#c9d3ff');box(-170,-310,340,190,['#ffd1a8','#c9f0ff','#ffd1dc'][q],14);clip(()=>g.roundRect(-170,-310,340,190,14),()=>{if(q===0)mayDoc(0,-190,.62,{look:[.2,.1]});if(q===1)tho(0,-205,.72,{i:0,san:0,look:[.2,0]});if(q===2)butCon(0,-170,.72,2)});
      const N=q===2?1:9;for(let i=0;i<9;i++){const y=-80+i*46;if(i<N){const w=clamp((t-.1-.05*i)*4);if(q===2){for(let c=0;c<20;c++)oChu(-171+c*18,y+4,17*w,chu4(c*2+40));}else{box(-170,y-9,18,18,['#ff9640','#38c7f0'][q],4);box(-138,y-7,[280,220,300,180,260,240,290,200,250][(i+q*4)%9]*w,14,'#b9b3c9',7)}}else line(-170,y+8,170,y+8,'#eadfca',3)}done()}
    const nv=s.on('entire',.35,.05);but(1785,770,1.2,{dir:-1,khan:null,look:[.7,-.2],smile:.3,mood:nv,lh:nv>.4?[-112,-30]:[-104,50],rh:nv>.4?[112,-30]:[104,50],lid:nv*.3});done()};
  doi((s.t-j+.4)/.5,A,B,'ngang')},

});
