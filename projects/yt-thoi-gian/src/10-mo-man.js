// ===== MỞ MÀN =====
// bokeh đèn sân khấu cho nền cận cảnh
function nenCan(o={}){const {c1='#3a1030',c2=DN,x=960,y=620}=o;bg(c1,c2);g.save();g.translate(x,y);for(let i=0;i<28;i++){const a=i*TAU/28+T*.02;poly([[0,0],[cos(a)*1700,sin(a)*1700],[cos(a+.11)*1700,sin(a+.11)*1700]],alpha(NC,i%2?.1:.17))}g.restore();for(let i=0;i<16;i++){const q=rand(i+3);dot(1920*rand(i*3+1),1000*rand(i*7+2)+16*sin(T*.5+i),40+80*q,alpha(i%3?MD:VK,.1+.08*sin(T+i)))}}
const daiMan=(x,w,o={})=>man2(x,w,x<960?1:-1,o);
// khán giả nhìn mặt: ghế đỏ + người của kit, đổi tóc áo theo số
const TOCX=['#2a1746','#7a2d4d','#e8a33a','#1c123b','#c9c3dc','#8a3b1e'],AOX=['#19b8a6','#ff9640','#7a6cf0','#f2557c','#36a5f5','#ffc640','#8bc34a'];
function hangGhe(y,s,i0,n,o={}){const {dx=0,lac=0}=o,b=W/(n-.4);for(let i=0;i<n;i++){const x=(i+.1)*b+dx,k=i0+i;at(x,y,0,s);box(-104,-196,208,330,MDD,46);box(-94,-186,188,310,'#a51533',40);box(-70,-166,140,230,MD,30);done();if(o.bo&&o.bo.includes(i))continue;const sh=lac*7*sin(T*7+k*1.3);folk(k,x+sh,y+62*s,s*1.12,{pose:'sit',mood:-.4,smile:-.35,look:[sh*.06,-.3],c:{hair:TOCX[k%6],top:AOX[(k*3)%7]},lh:[26,-40],rh:[-24,-46],shut:lac>.5?1:undefined});at(x,y,0,s);box(-116,70,232,130,'#7d0f29',26);box(-116,70,232,20,'#d23a55',10);done()}}
KZ.film({
'chon-la'(s){nenCan();const o=outBack((s.t-.02)/.55),up=s.on('already wrote',.9),d=s.t;
  daiMan(-30,250);daiMan(1950,250,{ph:2});
  const chi=3.6-1.7*sin(clamp((d-1)/2.6)*PI*1.5)+.25*sin(d*2),vao=s.on('Do not tell',.6,.4)*s.off('already wrote',.5);
  const nh={};for(let i=0;i<10;i++)nh[i]=46*max(0,1-abs(i-chi)*.9)*vao;
  tayTo(1040,1205,1.55,-PI/2+.05,{k:'cam',vet:1,vat:()=>quat(166,-50,lerp(.2,1.02,o),PI/2-.05+.03*sin(d*1.3),{n:7,mo:lerp(.05,1,o),xoe:1.9,nhac:nh,lat:i=>1-smooth(up*2.4-i*.18)})});
  if(vao>0){const a=(chi-3)/6*1.9,R=800;tayTo(960+sin(a)*R+lerp(900,150,vao),1010-cos(a)*R*.98+lerp(260,60,vao),1.2,PI+.5+.05*sin(d*3),{ai:'ban',k:'chi',lat:-1,dai:1700})}
  burst(960,700,d-.3,{n:34,r:900,c:[VK,NCS,'#ffffff'],size:13,dur:1})},
'phong-bi'(s){const z=s.on('sealed',.8,.1,inOut),h=s.on('before you',.6);camera(960,lerp(540,500,z),1+1.05*z*(1-h*.62));
  bg('#0e0716','#2b0f28');at(960,470);for(let i=0;i<20;i++){const a=i*TAU/20;line(cos(a)*110,sin(a)*70,cos(a)*1900,sin(a)*1500,i%2?'#3d1735':'#51203f',i%2?14:26)}for(let i=1;i<6;i++){g.beginPath();g.ellipse(0,0,110*pow(1.75,i),70*pow(1.75,i),0,0,TAU);pen('#3d1735',8*i)}oval(0,0,110,70,'#ffe9b0');glow(0,0,420,VK,.55);done();
  for(const[x,y,r]of[[250,180,.6],[1670,180,-.6],[430,60,.35],[1490,60,-.35]]){at(x,y,r);poly([[-40,40],[40,40],[190,1300],[-190,1300]],vgrad(40,1200,alpha('#ffe9b0',.34),alpha('#ffe9b0',0)));box(-52,-60,104,110,DN2,16);box(-52,30,104,18,VKD,6);oval(0,48,44,13,'#fff6cf');done()}
  for(const x of[120,560,1360,1800])curve(x,-20,x+(960-x)*.1,300,x+(960-x)*.14+12*sin(T+x),620,'#6b3a4c',7);
  const k=outBack(s.t/.9),y=lerp(-420,560,k),sw=.14*sin(s.t*2.1)*(1-.8*z);at(960,-300,sw*.5);phongBi(0,y+300,2.05,sw*.6,{day:900,sang:.6+.4*z});if(z>.5){g.save();fade((z-.5)*2);for(let i=0;i<12;i++){const a=i*PI/6+T*.3;line(cos(a)*165,y+340+sin(a)*165,cos(a)*(200+14*sin(T*5+i)),y+340+sin(a)*(200+14*sin(T*5+i)),VK,8)}g.restore()}done();done();
  // hồi tưởng: trong rạp vắng, con dấu ấn xuống sáp dưới ánh nến
  const fb=s.on('sealed',.3,.3),nay=s.on('sat down',.4,.3,inOut),e=max(0,s.t-(s.at('sealed')-.3));if(fb>0&&nay<1){g.save();fade(fb);const ep=inCubic((e-.35)/.3),q=ep>=1?shake(14*exp(-(e-.65)*7)):[0,0];camera(960+q[0],540+q[1],lerp(1.12,1,smooth(e/1.4)),.05);bg('#2a0d18','#120610');glow(330,330,900,'#ff9a3a',.6);box(-200,-100,2400,1400,alpha('#6b2f24',.5));at(1000,700,-.09);phongBi(0,0,3.1,0,{seal:0});done();const R=ep>=1?1:.7;blob(1010,790,205*R,MDT,{seed:4,amp:.09});blob(1000,776,185*R,MD,{seed:5,amp:.07});oval(930,700,46*R,20*R,'#ff9aa4',-.6);
    at(1005,lerp(330,770,ep),0);box(-150,-90,300,90,VKD,24);box(-150,-90,300,40,VK,20);box(-46,-420,92,340,'#8a4a2a',30);box(-30,-400,22,300,'#b8704a',10);dot(0,-440,66,'#8a4a2a');done();tayTo(1430,lerp(150,590,ep),1.9,PI-.05,{k:'cam',lat:-1,dai:900});box(250,560,150,560,NGA,20);path('M250 580Q270 660 300 600Q330 700 360 600L400 590V560H250Z',NGAT);flame(325,560,1.25);done();g.restore()}
  if(nay>0){g.save();g.beginPath();g.rect(0,1080*(1-nay),1920,1080);g.clip();const h=max(0,s.t-(s.at('sat down')-.3)),u=clamp((h+.1)/.65),ng1=smooth((h-.5)/.3);camera(960,540,lerp(1.06,1,smooth(h/2)));bg('#2b0f28','#0e0716');for(let i=0;i<5;i++)box(120+i*400,-40,60,760,'#3d1735');poly([[860,-60],[1060,-60],[1420,900],[500,900]],vgrad(0,900,alpha('#ffe9b0',.4),alpha('#ffe9b0',.04)));at(960,-60,.1*sin(T*2));phongBi(0,370,1.15,0,{day:340,sang:.7});done();
    // bốn hàng ghế trống; bạn bước vào rồi mới ngồi xuống, dưới phong bì đã treo sẵn
    const ghe=(x,y,k,c)=>{box(x-86*k,y-150*k,172*k,260*k,MDD,40*k);box(x-76*k,y-140*k,152*k,250*k,c,34*k);box(x-54*k,y-122*k,108*k,150*k,lite(c,.14),24*k)};for(let i=0;i<10;i++)ghe(60+i*200,760,.95,'#8a1230');ng('ban',lerp(420,960,smooth(u)),lerp(1130,1290,ng1),1.65,{di:u<1?1:0,sp:1.7,look:[.6,lerp(0,-.9,ng1)],mood:ng1*.5,smile:.3});for(let i=0;i<8;i++)ghe(100+i*245,1060,1.35,MD);done();g.restore()}},
'chua-chon'(s){const k=outCubic(s.t/1.1),n=s.on('I am lying',.4),b=s.on('was waiting',.5),di=s.on('before you made it',.9,.25,inOut);camera(lerp(960,1090,b),lerp(540,600,b),1+.2*b);sanKhau({fx:lerp(720,1220,b)});
  phongBi(960,150,.62,.05*sin(T*1.6),{day:300,sang:.3});
  const mx=lerp(420,690,k);phep(mx,935,.98,{look:[lerp(.1,.9,b),0],open:talk(T,1-b*.6),smile:.8,rh:n>.5&&b<.5?[-30,-330]:[-200,-300+20*sin(T*2)],lh:[lerp(180,250,b),lerp(-260,-470,b)],kl:'xoe',nga:.04*sin(k*PI),mood:n&&!b?.5:0,ta:20*sin(k*PI)});
  // bàn bài và cái bóng nét đứt đã đứng sẵn ở đó
  const bx=1400;at(bx,905);path('M-120-150H120L96-128H-96Z',VK);path('M-96-130H96L70 6H-70Z',MDT);path('M20-130H96L70 6H34Z',MDD);done();for(let i=0;i<5;i++)la(bx-76+i*38,740-6*sin(i/4*PI),.3,-.2+i*.1,TEN[i],{lat:0});
  const xb=lerp(1130,1262,di);if(b>0){g.save();fade(b*(1-di*.7));g.translate(1262,930);g.setLineDash([16,13]);g.lineDashOffset=-T*30;path('M-66-130C-80-190-72-270-40-282Q0-292 40-282C72-270 80-190 66-130L50-6H-50Z',alpha(NCS,.22));path('M-66-130C-80-190-72-270-40-282Q0-292 40-282C72-270 80-190 66-130L50-6H-50Z',NCS,6);oval(0,-346,72,78,alpha(NCS,.22));g.beginPath();g.ellipse(0,-346,72,78,0,0,TAU);pen(NCS,6);line(48,-240,136,-206,NCS,6);g.restore()}
  ng('ban',xb,930,1,{di:di>0&&di<1,look:[di>.5?.8:-.9*(1-b)+.9*b,0],mood:.6,smile:b>.5?-.2:.1,rh:di>.8?[118,-72]:undefined});done();
  khanGia(1010,{n:9,s:1.15,seed:4})},
'nghi-that'(s){const z=s.on('Some serious',.8,.15,inOut);camera(lerp(960,970,z),lerp(540,560,z),1+.75*z);bg('#2a0d24','#12060f');for(let i=0;i<7;i++){const x=i*320;box(x,-60,26,420,'#5a1b2e');glow(x+13,170,190,VK,.4);dot(x+13,170,26,'#ffe9a8')}
  const l=1-z;hangGhe(330,.86,0,9,{dx:40,lac:l*.8});hangGhe(620,1.06,3,8,{dx:-30,lac:l,bo:[3,4,5]});
  // ba nhà vật lý kẹp giữa: kính, tóc rối, khăn giấy và bút
  const X=[0,1,2].map(i=>(i+3.1)*W/7.6-30);X.forEach((x,i)=>{const w=z*8;folk(i+1,x,690,1.24,{pose:'sit',c:{hair:['#e9e6f5','#2a1746','#c96a2b'][i],top:['#fff2da','#cfe9ff','#ffe1e8'][i]},look:[[.3,.9],[0,-.9],[-.3,.9]][i].map(v=>v*z),mood:.7,smile:-.1,lh:[-30+w*sin(T*17+i*2),-62],rh:z>.5&&i===1?[52,-150+6*sin(T*9)]:[34+w*sin(T*15+i),-58+3*sin(T*21+i)],hat(){for(const d of[-1,1])ring(18+d*18,-166,15,DN,4);line(15,-166,21,-166,DN,4);if(i===0)for(const d of[-1,0,1])dot(d*46,-222+abs(d)*22,27,'#e9e6f5')}});
    at(x+4,622,.04*(i-1));box(-52,-28,104,54,'#ffffff',5);for(let k=0;k<3;k++){g.beginPath();for(let q=0;q<=10*clamp(z*3-k*.6);q++)g.lineTo(-40+q*8,-14+k*14+5*sin(q*1.7+k*3+i));pen(k%2?MD:'#4b5bd0',4)}done();at(x,620,0,1.06);box(-116,72,232,140,'#7d0f29',26);box(-116,72,232,20,'#d23a55',10);done()});
  hangGhe(985,1.3,5,6,{dx:40,lac:l});done()},
'ba-man'(s){const L=x=>clamp(x),a=s.on('First',.4,.2,L),b=s.on('Then I cut',.4,.2,L),c=s.on('And then we',.4,.2,L);nenCan();phep(lerp(lerp(960,1290,inOut(a)),1640,inOut(b)),1180,1.25,{rh:[-210,-520],kr:'xoe',lh:[210,-520],kl:'xoe',open:.6,look:[-a,0]});
  split(3,[cx=>{bg(NCD,NCT);rays(cx,760,{c:NCS,a:.16,n:18});box(-50,790,760,400,MDT);box(-50,780,760,26,VK);const u=.5+.5*sin(s.hit('First')*1.6-1.5);bayGio(cx,725,46);chen(cx,785-250*u,1.35,.12*u,{bong:0});tayTo(cx+330,520-250*u,.95,PI-.4,{k:'cam',lat:-1,dai:600})},
    cx=>{bg('#1a0f4d','#3a1a7c');stars({n:60,seed:6});const q=s.hit('Then I cut'),v=clamp(.5-.5*cos(max(0,q)*2.2));at(cx,700,-.1);box(-400,-120,800,250,MDT,20);clip(()=>g.roundRect(-380,-100,760,200,14),()=>{box(-380,-100,760,200,'#120a3c');glow(0,0,340,'#8f5cff',.8);g.save();g.scale(2.2,1.4);HINH.thien();g.restore();for(let i=0;i<26;i++)dot(-370+740*rand(i),-95+190*rand(i+40),2+4*rand(i+9),'#fff')});g.beginPath();g.roundRect(-392,-112,784,224,18);pen(VK,12);done();at(cx-20,lerp(130,560,v),-.1);poly([[-300,-34],[300,-34],[300,20],[-300,42]],hgrad(-300,300,'#cfe6f5','#ffffff','#9fc4de'));box(-330,-56,660,30,DN2,12);dot(-250,-41,10,VK);dot(250,-41,10,VK);done();if(v>.9)glow(cx,640,300,'#ffffff',.5)},
    cx=>{bg(MD,MDD);rays(cx,480,{c:'#ffb0a0',a:.14,n:16});const q=s.hit('And then we');at(cx,-40,.13*sin(max(0,q)*2.6));phongBi(0,560,1.35,.02,{day:800,sang:.7});done()}],{p:(a+b+c)/3+.0001,gap:18})},
'pha-luat'(s){const m=lerp(.2,1,s.on('I will break',1.3,.2,inOut)),v=s.on('I will show',.6,.2);camera(lerp(960,1010,m),540,lerp(1.05,1.12,m));
  // hậu trường
  bg('#4a2c3a','#241320');for(let i=0;i<13;i++)box(i*160-20,-60,150,1000,i%2?'#563344':'#4d2d3d');box(-100,860,2200,400,'#7a4a3c');for(let i=0;i<9;i++)line(-200+i*300,860,-420+i*350,1140,'#5d3530',7);
  glow(1090,250,520,VK,.5);line(1090,-40,1090,200,DN,6);dot(1090,236,34,'#fff3c0');path('M1060 206H1120L1108 180H1072Z',DN2);
  const kh=max(0,s.hit('I will show')),nang=smooth((kh-.1)/1.3);
  // bánh răng sân khấu hiện ra khi tấm phông được kéo lên
  if(nang>0){box(300,60,560,800,'#1c1018');const rg=(x,y,r,n,c,v)=>{at(x,y,kh*v);for(let i=0;i<n;i++){at(0,0,i*TAU/n);box(r-6,-r*.11,r*.2,r*.22,c,5);done()}dot(0,0,r,c);dot(0,0,r*.72,dark(c,.28));for(let i=0;i<4;i++)line(0,0,cos(i*PI/2)*r*.8,sin(i*PI/2)*r*.8,c,r*.16);dot(0,0,r*.24,DN2);done()};rg(650,610,190,14,VKD,2);rg(800,330,130,10,NC,-2.9);rg(470,330,120,9,CAMB,-3.1);line(800,330,800,-40,'#c99b6a',10);glow(650,560,420,VK,.25)}
  // mặt sau tấm phông: khung gỗ, nạng chống
  at(560,860-640*nang);box(-250,-760,560,760,'#d9b48a',6);for(const x of[-250,20,290])box(x,-760,24,760,'#a8764e');for(const y of[-760,-400,-24])box(-250,y,564,24,'#a8764e');line(180,-420,430,0,'#8a5a3a',22);box(390,-14,90,24,'#8a5a3a',5);path('M-160-640L-60-560M-60-640L-160-560',alpha(MD,.8),14);done();
  for(let i=0;i<4;i++){const x=1290+i*120,yb=round(i*50+300*nang*(i%2?.55:1)-(i%2?0:150));line(x,-40,x,300+yb,'#c99b6a',8);path(`M${x-34} ${300+yb}q34-30 68 0l12 90q-46 26-92 0z`,'#b9764a')}
  // thỏ ăn cà rốt
  const roi=inCubic((kh-1.0)/.3),len=outBack((kh-1.45)/.4);if(roi<1)clip(()=>g.rect(1100,0,640,720+0),()=>tho(1420,720+420*roi,1.25,{look:[v?-1:.3,0]}));at(1420,870);if(roi>0){box(-110,-158,220,16,DN);for(const d of[-1,1]){at(d*112,-150,d*1.25*clamp(roi));box(d>0?0:-104,-6,104,12,'#c97a4a',4);done()}}box(-150,-142,300,142,'#a8653a',8);box(-150,-90,300,16,'#7c4526');box(-150,-40,300,16,'#7c4526');done();
  if(kh>1.4){oval(1050,960,130,26,DN);clip(()=>g.rect(850,300,400,660),()=>tho(1050,956+320*(1-len),1.25,{look:[.9,-.2]}));for(let i=0;i<5;i++){const a=-PI/2-.9+i*.45;line(1050+cos(a)*210,800+sin(a)*210,1050+cos(a)*(210+50*len),800+sin(a)*(210+50*len),VK,9*len)}}
  if(v>0){line(1692,-40,1692,980,'#f3e0c0',9);const ky=60*frac(kh*1.6);dom(1775,560+ky*1.2,.86*v,{dir:-1,look:[.6,.2],rh:[88,20-ky*.6],lh:[60,60+ky*.4],mood:0})}
  // màn trước mở ra, tay găng vén
  const R=lerp(1960,560,m);box(-200,-60,R+60,1300,NCT);for(let i=0;i<16;i++){const a=-160+i*(R+150)/16;curve(a,-60,a+20*sin(T*1.2+i),500,a-30*(1-i/16),1140,i%2?NCD:NC,(R+200)/27)}curve(R-60,-60,R-40+16*sin(T),520,R-150*m,1140,VK,18);
  tayTo(R-150,560+20*sin(s.t*2),1.25,.12-.2*v,{k:v>.3&&frac(max(0,s.hit('I will show'))*1.1)<.55?'xoe':'cam',vet:1});done()}
});
KZ.enter({'chua-chon':{type:'push',dir:'up',len:.55},'pha-luat':{type:'wipe',dir:'left',len:.6},'dom-bay-gio':{type:'iris',x:1000,y:560,len:.7}});
