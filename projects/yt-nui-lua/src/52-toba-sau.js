// ===== CHƯƠNG 5b: cãi nhau về Toba =====
KZ.enter({'toba-diem':{type:'push',dir:'up',len:.6},'toba-bun':{type:'wipe',dir:'left',len:.6},'toba-song':{type:'fade',len:.6,c:'#1a1030'}});
const cocDay=(x,y,s)=>{at(x,y,0,s);stamp('cocday',-140,-290,360,310,()=>{g.translate(140,290);coc(0,0,1,{day:.95,seed:3,nong:.4,bong:0,vach:0})});done()};
// tường cốc: cot cột, h hàng, gốc giữa đáy
const thapCoc=(x,y,s,c,h,o={})=>{const {k=1,seed=0}=o,n=c*h*k;for(let r=0;r<h;r++)for(let i=0;i<c;i++){const j=r*c+i;if(j>n)return;const q=clamp(n-j);cocDay(x+(i-(c-1)/2)*200*s+(r%2)*26*s,y-r*262*s-(1-q)*120*s,s)}};
const nhaKH=(i,x,y,s,o={})=>folk(i,x,y,s,{c:{top:'#f4f0ff',...(o.ao?{top:o.ao}:{})},...o});
KZ.film({
'toba-diem'(s){const a=s.at('Around three'),b=s.at('More than five'),c=s.at('by another'),k1=khi(s.t,a-.3,1.5),k2=khi(s.t,b-.3,2),up=inOut((s.t-a+.4)/1.4),up2=inOut((s.t-b+.2)/1.8);
  const cy=lerp(lerp(760,150,up),-330,up2),cz=lerp(lerp(1.75,1.08,up),.76,up2);bg('#1c1550','#5a3aa0','#f08a9a','#ffd9a0');stars({n:70,a:.7});camera(960,cy,cz);
  glow(960,600,1100,'#ffb0a0',.5);for(let i=0;i<14;i++)cloud(((i*397)%2300)-150+20*sin(s.t*.3+i),300-i*150,.8+.6*rand(i),i%2?'#f7b8c0':'#c9a0d8');
  peaks(960,'#7a4a9a',{n:7,h:260,seed:9,snow:''});hills(980,'#3f2a78',{amp:20,seed:4});
  const h1=5*k1,h2=11*k2;for(const[x,h,n]of[[430,h1,5],[1490,h2,11]]){if(h>0)thapCoc(x,1000,.62,4,n,{k:h/n})}
  const y1=1000-h1*262*.62-(k1>0?4:0),y2=1000-h2*262*.62-(k2>0?4:0),cai=s.t<a;
  // hai người: chụm đầu cãi nhau, rồi bị tháp của mình nâng lên
  const xl=lerp(790,430,up),xr=lerp(1130,1490,inOut((s.t-a+.2)/1.2)),n=.5+.5*sin(s.t*7);
  nhaKH(1,xl,lerp(1004,y1,up),1.15,{look:up2>.4?[.8,-.9]:[.9,-.1],mood:-1,smile:-.3,open:cai&&n>.5?.8:up2>.5?.6:.15,rh:cai?[86,-150-20*n]:up2>.4?[70,-190]:[30,-200],lean:cai?.12*n:0});
  nhaKH(4,xr,lerp(1004,y2,smooth((s.t-b+.2)/.5)),1.15,{dir:-1,look:up2>.5?[.7,.9]:[.9,-.1],mood:-1,smile:up2>.6?.9:-.2,open:cai&&n<.5?.8:.2,rh:cai?[86,-170+20*n]:up2>.6?[30,-240]:[80,-120],lean:cai?.12*(1-n):0});
  if(cai){trongTai(960,1046,.9,{look:[n>.5?-.9:.9,-.3],mood:1,smile:-.1,rung:.3,lh:[-120,-170],rh:[120,-170]});for(let i=0;i<3;i++){const q=frac(s.t*1.6+i/3);spark(960+(i-1)*70,650-60*q,22*(1-q),'#ffd35c')}}
  else trongTai(960,1010,.7,{look:[up2>.3?.7:-.7,-1],mood:1,smile:-.2,open:.4,rung:.3});
  tag(870,y1+30,'3,000',{p:khi(s.t,a+.5,.4),size:110,b:'#5a2a9a'});tag(930,y2+260,'5,000+',{p:khi(s.t,c-.3,.4),size:130,b:'#c62f5a'});done();vignette(.3)},
'toba-bun'(s){const a=s.at('But its ash'),b=s.at('mud of a lake'),c=s.at('that mud'),d=s.at('no sudden');
  if(s.t<a){const k=s.t/a,n=lerp(46,5,smooth((k-.2)/.7));bg('#2a1a4a','#6a3a5a','#c98a6a');camera(lerp(900,1010,k),540,lerp(1.02,1.12,k));
    // bức vách kể chuyện cũ: đoàn người vơi dần dưới mây tro
    path('M-100-100H2100V1200H-100Z','#a8623f');for(let i=0;i<34;i++)oval(rand(i)*2000,rand(i+3)*1080,90+160*rand(i+5),30+40*rand(i),i%2?'#b8704a':'#965336',rand(i)*2);
    const vien=q=>{for(let i=0;i<26;i++)dot(620+i*44,230+40*sin(i*1.3)+26*sin(s.t+i)+q,74+26*rand(i),q?'#6a2f2a':'#7f3a30')};vien(18);vien(0);poly([[260,420],[400,170],[520,170],[660,420]],'#5a2420');for(let i=0;i<5;i++)line(460+(i-2)*20,170,440+(i-2)*70+70*i*.3,70,'#d8452a',14);
    for(let i=0;i<46;i++){const x=250+(i%16)*95+rand(i)*30,y=640+floor(i/16)*130+20*rand(i+2),p=clamp(n-((i*17)%46)),w=s.t*5+i;if(p<=0){oval(x,y+44,26,6,'#96533688');continue}g.save();fade(p);dot(x,y-50,15,'#3a1420');path(`M${x-14} ${y-30}h28l8 44h-44z`,'#3a1420');line(x-6,y+12,x-6+10*sin(w),y+48,'#3a1420',8);line(x+6,y+12,x+6-10*sin(w),y+48,'#3a1420',8);line(x+10,y-22,x+30,y-60+8*sin(w),'#3a1420',6);g.restore()}
    done();denPha(1500,-80,960+300*sin(s.t),760,330,.22);trongTai(1650,1090,1.35,{look:[-.9,-.1],mood:1,smile:-.4,rung:.3,lh:[-110,-230]});vignette(.5)}
  else{const u=s.t-a,xuong=inOut((s.t-b+.1)/1.7),gan=inOut((s.t-c+.4)/.9);camera(lerp(960,960,gan),lerp(470,1810,xuong),lerp(1,1.0,xuong));
    bg('#ffb86a','#ffe2a8','#fff3cf');box(-400,560,2800,3000,'#1a8aa0');glow(1480,250,420,'#fff8d8',.95);dot(1480,250,88,'#fffdf0');clouds(4,{c:'#ffe9cf',y0:90,y1:260,a:.9});peaks(566,'#c98a6a',{n:5,h:150,seed:14,snow:''});peaks(570,'#8aa05a',{n:8,h:80,seed:3,snow:''});for(const x of[240,520,1700]){line(x,566,x,480,'#7a4a34',12);oval(x,470,90,22,'#5a8a3f');oval(x-20,456,56,16,'#7aa84a')}
    for(let i=0;i<9;i++)box(-400,566+i*96,2800,98,mix('#22a8b8','#0b3f66',i/8));for(let i=0;i<20;i++)box(rand(i)*1900+20*sin(s.t+i),580+rand(i+3)*90,80,6,'#ffffff77',3);for(let i=0;i<5;i++)fish(frac(rand(i)+s.t*.05*(i%2?1:-1))*2200-140,820+i*95,.6+.3*rand(i),{c:['#ffb03a','#ff7a5a','#8fe3cf'][i%3],dir:i%2?1:-1,seed:i});
    // sà lan khoan
    box(690,520,540,54,'#7a3f34',10);box(690,514,540,16,'#c8703a',6);line(860,516,960,250,'#ffd35c',14);line(1060,516,960,250,'#ffd35c',14);for(let i=1;i<4;i++)line(860+i*25,516-i*66,1060-i*25,516-i*66,'#e8a93c',8);folk(3,760,516,.7,{look:[.7,.6],rh:[70,-120+10*sin(s.t*7)]});trongTai(1160,518,.52,{look:[-.7,.8],rung:.25});
    const pm=lerp(700,2150,smooth(u/(c-a-.1)));box(946,250,28,pm-250,'#d8e4f0');box(964,250,10,pm-250,'#8fa4c4');
    // bùn nhiều lớp đều đặn, một vạch tro mỏng sáng
    for(let i=0;i<13;i++){const y=1470+i*66;g.beginPath();g.moveTo(-400,3400);for(let x=-400;x<=2400;x+=80)g.lineTo(x,y+9*sin(x*.006+i));g.lineTo(2400,3400);g.closePath();fill(i%2?'#8a6a4a':'#74563f')}
    g.beginPath();for(let x=-400;x<=2400;x+=80)x<-350?g.moveTo(x,1866+9*sin(x*.006+6)):g.lineTo(x,1866+9*sin(x*.006+6));pen('#fff3df',20);
    if(xuong>.5){box(900,1500,120,640,'#d8e4f0',14);box(1000,1500,20,640,'#8fa4c4',8);
      // ống lõi mở ra nằm sát người xem
      const e=outBack(gan);if(e>0){at(960,1820,lerp(0,-.03,e),lerp(.4,1,e),e);box(-800,-190,1600,400,'#0d305066',44);box(-810,-210,1620,400,'#e8f2ff',44);clip(()=>g.roundRect(-780,-180,1560,340,30),()=>{for(let i=0;i<27;i++)box(-790+i*60,-190,62,380,i%2?'#9a7650':'#7f5f43');box(-24,-190,30,380,'#fff6e6');for(let i=0;i<60;i++)dot(-18+18*rand(i),-180+rand(i+3)*340,3,'#b9b0c4');box(-790,-190,1600,60,'#ffffff22')});done();
        const dx=lerp(500,60,khi(s.t,c,.7))+lerp(0,470,inOut((s.t-d+.1)/1.6))-lerp(0,900,inOut((s.t-d-1.7)/1.6));dom(960+dx,1590,.82,{look:[-.2,.9],glow:1,rh:[60,96]});glow(960+dx,1800,250,'#ffe9a0',.55)}}
    done();vignette(.28)}},
'toba-song'(s){const a=s.at('Other studies'),b=s.at('The case'),m=khi(s.t,b-.5,.9),k2=khi(s.t,a-.25,.8);
  const HANG=()=>{bg('#5ab0d0','#ffd9a0','#ff9a6a');glow(1180,330,400,'#fff0c0',.9);dot(1180,330,80,'#fffbe8');bien2(560,'#2a9ab0',{toi:'#14607f',n:5});g.save();fade(.8);for(let i=0;i<60;i++)dot(rand(i)*2000,frac(rand(i+3)+s.t*.06)*1000,3+4*rand(i),'#8a7a90');g.restore();path('M-60 1140V840C300 800 700 860 1080 900S1700 960 2000 940V1140Z','#d8a468');
    // vòm hang ôm khung
    path('M-60-60H1980V1140H1830C1880 800 1800 420 1500 260C1200 110 700 90 420 250C160 400 90 760 150 1140H-60Z','#3a1c3a');path('M-60-60H1980V500C1800 260 1500 60 960 60S160 240-60 620Z','#2a1230');for(let i=0;i<7;i++)oval(200+i*250,60+40*(i%2),90,34,'#4a2648',.1*i);
    flame(960,948,1.15,{seed:2});glow(960,900,460,'#ffb04a',.6);for(const d of[-1,1])line(960-d*60,958,960+d*50,932,'#5a2f24',18);const da=i=>({c:{top:['#a8623f','#8a4a34','#c98a4a'][i%3],leg:'#5a3426'}});
    folk(3,700,1000,1.2,{pose:'sit',...da(0),rh:[92,-110+8*sin(s.t*3)],look:[.7,.2]});folk(1,1230,1000,1.2,{dir:-1,pose:'sit',...da(1),rh:[90,-120],look:[.8,.1],open:talk(s.t)*.6});folk(3,1440,1010,.8,{dir:-1,...da(2),look:[.9,.2],rh:[70,-150+20*sin(s.t*6)]});folk(1,460+20*s.t,960,1,{pose:'walk',...da(2),look:[.8,.3],hold:()=>{oval(0,8,34,16,'#7a4a34');for(let i=0;i<4;i++)oval(-18+i*12,0,10,7,i%2?'#5a3a6a':'#8a6a9a')}});for(let i=0;i<16;i++)oval(800+i*22,1046+10*(i%3),13,8,i%2?'#5a3a6a':'#d8c0d0',i)};
  const RET=()=>{bg('#2a3a78','#7a9ad0','#d8e6ff');dot(1300,300,70,'#ffffff66');clouds(6,{c:'#8aa0cc',y0:60,y1:320,sp:.05,a:.9});peaks(700,'#8fa8dc',{n:6,h:300,seed:8});hills(760,'#dfeaff',{amp:40,seed:3});for(let i=0;i<9;i++){const x=80+i*230,y=900+30*(i%2);line(x,y,x-20,y-190,'#5a4a78',16);for(const d of[-1,1])line(x-12,y-120,x-12+d*60,y-190,'#5a4a78',9)}hills(930,'#f6faff',{amp:20,seed:7});folk(3,960+30*sin(s.t),1000,1.1,{dir:-1,pose:'walk',sp:.8,lean:.18,mood:1,smile:-.4,c:{top:'#7a4a3a',leg:'#4a3040'}});for(let i=0;i<120;i++){const p=frac(rand(i)+s.t*(.3+.3*rand(i+4)));dot(frac(rand(i*2)-s.t*.35)*2100-90,p*1140-30,4+6*rand(i+7),'#ffffff')}};
  if(m<=0){HANG();if(k2>0){g.save();g.beginPath();poly2([[W*(1-.56*k2)+120,-10],[W+10,-10],[W+10,H+10],[W*(1-.56*k2)-120,H+10]]);g.clip();g.translate(430*k2,0);RET();g.restore();line(W*(1-.56*k2)+120,-10,W*(1-.56*k2)-120,H+10,'#ffffff',16)}vignette(.3)}
  else{// hai cảnh thu lại thành hai tấm ảnh ghim trên bảng
    bg('#7a4a3a','#b8764f');for(let i=0;i<90;i++)dot(rand(i)*W,rand(i+5)*H,5+8*rand(i+2),i%2?'#a8683f':'#c98a5c');box(-20,-20,W+40,44,'#5a2f34');box(-20,H-24,W+40,60,'#5a2f34');
    const anh=(x,y,r,z,f)=>{at(x,y,r,z);box(-990+24,-570+34,1980,1240,'#3a1a2466');box(-1010,-590,2020,1280,'#fffaf0');clip(()=>g.rect(-960,-540,1920,1080),()=>{g.translate(-960,-540);f()});done()};
    anh(lerp(960,470,m),lerp(540,420,m),-.05*m,lerp(1,.4,m),HANG);anh(lerp(1500,1430,m),lerp(540,440,m),.05*m,lerp(1,.4,m),RET);
    const q=khi(s.t,b+.1,.5);if(q>0){curve(470,190,950,lerp(190,330,q),lerp(470,1430,q),210,'#e23350',9);dot(470,188,20,'#e23350');dot(1430,208,20*q,'#e23350')}trongTai(960,lerp(1500,1120,m),1.45,{look:[.9*sin(s.t*2.6),-.7],mood:1,smile:-.1,rung:.35,rh:[70,-330],lh:[-120,-180]});vignette(.3)}},
});
