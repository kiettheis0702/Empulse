// ===== CẤP 1, đời thật: con giun, 302 tế bào, robot hút bụi, mở ô vuông =====
KZ.film({
'giun'(s){const b=s.on('It lives',.9,.2,inOut),ti=nac(s.t,12),e=s.on('eats bacteria',.8,.3,inOut),one=s.on('one millimeter',.4);
  pixel(192,'tao',()=>{bg('#3a1530','#7a2b33','#e8873a');for(let i=0;i<7;i++){const q=frac(rand(i)+ti*.02);glow(q*2300-200,160+rand(i+3)*300,120,'#ffd37a',.35)}for(let i=0;i<8;i++){path(`M${-100+i*300} 1080Q${-60+i*300} ${640-90*rand(i)} ${-160+i*300+80*rand(i+2)} ${420+100*rand(i+5)}L${-90+i*300} 1080Z`,i%2?'#3a1530':'#4b1c35')}
    const v0=1-smooth((s.t-.5)/1.6);camera(lerp(960,1010,b)+lerp(0,170,e)+60*v0,lerp(540,470,b)+lerp(0,40,e)-30*v0,lerp(1,1.45,b)+1.05*e+1.5*v0);
    // quả táo thối như một ngọn đồi
    blob(880,900,640,'#7a2b33',{seed:2,sp:0,sy:.78,amp:.03});blob(850,870,600,'#b8492f',{seed:2,sp:0,sy:.76,amp:.03});blob(760,760,430,'#e8873a',{seed:4,sp:0,sy:.7});oval(560,560,150,66,'#ffd37a',-.5);
    for(let i=0;i<26;i++){const a=rand(i)*TAU,r=sqrt(rand(i+30))*520;oval(850+cos(a)*r,880+sin(a)*r*.74,12+22*rand(i+9),8+12*rand(i+9),i%3?'#7a2b33':'#ffd37a')}
    for(const [x,y,r] of[[1260,640,150],[420,880,170]]){dot(x,y,r,'#4a7a3a');for(let i=0;i<16;i++){const a=i/16*TAU;dot(x+cos(a)*r*.95,y+sin(a)*r*.85,r*.24,i%2?'#8fd14f':'#4a7a3a');dot(x+cos(a*2.3)*r*.5,y+sin(a*1.7)*r*.5,r*.16,'#fff3d0')}}
    path('M850 330Q830 180 930 110L970 130Q890 220 900 340Z','#3a1530');path('M930 160Q800 40 640 110Q750 230 930 190Z','#4a7a3a');path('M930 165Q800 90 640 110Q760 150 925 185Z','#8fd14f');
    oval(1010,520,128,84,'#120a24',-.1);oval(1020,512,108,66,'#3a1530',-.1);
    const ra=clamp(.34+s.t/3),hx=lerp(930,1170,ra)+30*e*sin(ti*2),hy=lerp(530,440,ra)-24*e;clip(()=>{g.ellipse(1010,520,118,76,-.1,0,TAU);g.rect(900,-200,1500,716)},()=>giun(hx,hy,1.25,{t:ti,rot:-.38+.1*sin(ti*1.3),n:19,amp:20,ho:e*abs(sin(ti*9)),c:'#fff3d0',c2:'#e8a070'}));path('M888 548Q1010 640 1134 520L1140 580Q1010 680 880 600Z','#7a2b33');
    // vi khuẩn
    for(let i=0;i<24;i++){const an=e>0&&s.hit('eats bacteria')>i*.14-.1&&i<12,x=i<12?1210+i*46:1180+rand(i)*560,y=i<12?430+34*sin(i*1.9):340+rand(i+6)*330,q=an?clamp((s.hit('eats bacteria')-i*.14+.1)/.2):0;if(q<1){at(lerp(x,hx+10,q)+5*sin(ti*5+i),lerp(y,hy,q),rand(i)*3,1-q*.7);box(-17,-8,34,17,i%2?'#ff3d8b':'#c08ad6',8);done()}}
    done();path('M-20 1080Q130 820 60 640Q240 800 250 1080Z','#120a24');path('M1940 1080Q1800 900 1880 700Q1700 860 1640 1080Z','#120a24')});
  scan(.08);hud(1,{mau:.4+.4*e});if(one>0&&e<.5){at(1390,250,0,1);fade(1-e*2.2);const w=170*one;pbox(-w,-4,w*2,12,'#fff3d0');pbox(-w-6,-26,12,56,'#fff3d0');pbox(w-6,-26,12,56,'#fff3d0');ptext(0,-64,'1 mm',84,{u:7,c:'#fff3d0'});done()}},
'ba-tram'(s){const ti=nac(s.t,14),n=s.on('three hundred',1.3,.1,x=>x),mp=s.on('Scientists',1.1,.1,inOut),wr=s.on('and the wires',.8,.1),N=302,len=3300;
  const C=x=>[x,540+150*sin(x*.0021+ti*.35)+46*sin(x*.006-ti*.8)],hr=x=>x<520?70+70*smooth(x/520):x>2500?140*smooth((3300-x)/800)+8:140;
  pixel(240,'xray',()=>{bg('#06122e','#0d2c5e');for(let i=0;i<40;i++){const q=frac(rand(i)+ti*.01*(1+i%3));dot(q*2100-90,rand(i+5)*1080,5+9*rand(i+2),i%4?'#0d2c5e':'#15589c')}
    camera(lerp(330,lerp(900,2450,inOut((s.t-s.at('and the wires')+.2)/2.2)),mp)+40*s.t*(1-mp),lerp(C(330)[1],540,mp),lerp(2.5,lerp(.92,1.3,wr),mp));
    const up=[],dn=[];for(let x=0;x<=len;x+=60){const [a,b]=C(x),h=hr(x);up.push([a,b-h]);dn.unshift([a,b+h])}smoothPts([...up,...dn]);fill('#15589c');smoothPts([...up.map(([a,b])=>[a+8,b+22]),...dn.map(([a,b])=>[a+8,b-22])]);fill('#0d2c5e');g.beginPath();for(let x=60;x<=len-100;x+=60){const [a,b]=C(x);x>60?g.lineTo(a,b+14):g.moveTo(a,b+14)}pen('#15589c',46);
    const pt=i=>{const z=rand(i*1.3),x=i<180?150+(i<120?1:1.4)*300*pow(rand(i+2),.8):i<240?2650+rand(i)*380:520+rand(i)*2150,[a,b]=C(x),h=hr(x)*.72;return[a,b+(i<180?(rand(i+77)-.5)*2*h:(i%5?.86:-.8)*h)]};
    for(let i=0;i<N;i++){if(i>=n*N)break;const [a,b]=pt(i),[u,v]=pt((i*7+13)%N),w=mp>.2;if(w&&i%2===0&&hypot(a-u,b-v)<lerp(420,1300,wr)){g.save();fade(.5+.5*wr);curve(a,b,(a+u)/2,(b+v)/2-30,u,v,i%6?'#22a0c9':'#ff8f5a',8);g.restore();const q=frac(ti*.9+rand(i));dot(lerp(a,u,q),lerp(b,v,q),8,'#f2ffee')}}
    for(let i=0;i<N;i++){const on=i<n*N,[a,b]=pt(i),f=on&&frac(ti*1.1+rand(i+3))<.25;dot(a,b,on?(f?17:12):7,on?(f?'#f2ffee':i%7===0?'#ff3d8b':i%3?'#7df0e8':'#ffd23f'):'#15589c')}
    done()},{d:18});scan(.08);const c=floor(302*outCubic(n));if(n>0&&mp<.6){g.save();fade(1-mp*1.7);ptext(1560,240,String(c),190,{u:10,c:'#ffd23f'});g.restore()}},
'hut-bui'(s){const v=s.on('But a robot',.55,.15,inOut),ti=nac(s.t,12),lv=s.at('leaves'),go=s.at('charger'),L=s.t-lv+.4;
  if(v<1){g.save();g.translate(-W*v,0);pixel(192,'tao',()=>{bg('#5a3f9c','#3a1530');dot(960,700,900,'#7a2b33');dot(960,690,860,'#e8873a');dot(960,680,820,'#ffd37a');ring(960,690,860,'#fff3d0',14,3.4,5.4);
      const an=outCubic((s.t+.6)/2);for(let i=0;i<60;i++){const a=rand(i)*TAU,r=330*sqrt(rand(i+60)),lost=rand(i+9)<an*1.15;if(!lost){at(700+cos(a)*r,620+sin(a)*r*.7,a);box(-18,-9,36,18,i%2?'#ff3d8b':'#c08ad6',8);done()}}
      oval(700,620,390,290,'#e8a14a');for(let q=0;q<5;q++){g.beginPath();for(let i=0;i<34;i++){const a=rand(q+2)*6+i*.09,x=1000+cos(a)*(330+q*90)+22*sin(i*1.4),y=640+sin(a)*(250+q*62)+22*cos(i*1.4);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#e8a14a',12)}for(const [a,b,z,r] of[[1390,860,1.1,2.2],[1430,330,.9,-.6]])giun(a+60*sin(ti*.5+a),b,z,{t:ti+a,rot:r,n:18,c:'#fff3d0',c2:'#c08ad6'});for(let i=0;i<14;i++)if(rand(i+9)>an*.9){const a=rand(i)*TAU;box(700+cos(a)*200,620+sin(a)*140,30,16,'#ff3d8b',7)}
      const x=L<0?820+90*sin(ti*3):820+90*sin(ti*3)*max(0,1-L)+1500*inCubic(L/2.2),y=L<0?640+60*cos(ti*2.2):640-260*smooth(L/2);giun(x,y,2.1,{t:ti*1.6,rot:L<0?.5*sin(ti*3):-.2,n:20,c:'#fff3d0',c2:'#c08ad6'});if(L<.5)for(let i=0;i<3;i++)curve(x+90,y-60+i*30,x+120,y-70+i*30,x+140,y-50+i*30,'#7a2b33',9)});scan(.08);hud(1,{mau:max(.1,.6-.09*s.t)});g.restore()}
  if(v>0){g.save();g.translate(W*(1-v),0);pixel(192,'nha',()=>{const u=s.t-s.at('But a robot'),D=1.05,ar=go-s.at('But a robot'),k=clamp(u/ar),X=u<ar?lerp(230,1395,smooth(k)):1395,cam=lerp(700,1080,smooth(k)),on=u>ar;
      const pg=on?inOut((u-ar)/1.6):0;camera(cam+190*pg,540+110*pg,1.12+.5*pg);box(-300,-100,2700,820,'#c26a5a');for(let i=0;i<22;i++)box(-300+i*130,-100,58,820,'#f0a55e');box(-300,690,2700,40,'#fffaf0');for(let i=0;i<12;i++){box(-300+i*240,730,236,170,i%2?'#7a3f63':'#8f4a66');box(-420+i*240,904,236,300,i%2?'#8f4a66':'#7a3f63')}
      box(120,-60,520,470,'#fffaf0');box(150,-40,460,420,'#2a7f8a');dot(480,80,60,'#ffe0a3');box(372,-40,16,420,'#fffaf0');box(150,160,460,16,'#fffaf0');path('M100-80h120q-10 300-80 560h-60z','#ff3d8b');
      box(760,380,520,330,'#2a7f8a',40);box(730,470,90,250,'#5fd0b8',30);box(1220,470,90,250,'#5fd0b8',30);box(800,500,440,120,'#5fd0b8',24);oval(1010,452,120,60,'#3f2352');dot(905,430,44,'#3f2352');poly([[868,410],[876,360],[908,392]],'#3f2352');poly([[912,392],[938,360],[944,412]],'#3f2352');const cl=.5+.5*sin(ti);box(884,424,14,14,'#46f27a');box(914,424,14,14,'#46f27a');curve(1120,440,1200+20*sin(ti*3),380,1180+30*sin(ti*3),310,'#3f2352',24);
      // ổ sạc
      box(1580,560,130,190,'#fffaf0',14);box(1600,590,90,60,'#1b1030',8);path('M1652 594l-26 34h18l-8 24 30-36h-18z',on?'#46f27a':'#ffe0a3');box(1540,740,200,24,'#1b1030',8);
      for(let i=0;i<9;i++){const bx=180+i*150;if(bx>X+120)dot(bx+20*rand(i),856+20*rand(i+2),12+8*rand(i+5),'#3f2352')}
      robotHut(X,830,1.25,{t:ti,pin:on?.9:.1});if(!on){const q=frac(ti*1.5);if(q<.6){box(X-60,640,120,60,'#1b1030',8);box(X+60,656,14,28,'#1b1030');box(X-50,650,24,40,'#ff3b3b')}}else{const q=outBack((u-ar)*3);box(X-70*q,640-20*q,140*q,70*q,'#1b1030',8);const f=clamp((u-ar)/1.4);box(X-60*q,650-20*q,120*q*f,50*q,'#46f27a');line(1500,810,1580,770,'#1b1030',16)}
      done();path('M-20 1080V720Q90 760 120 900T190 1080Z','#1b1030')},{id:'b'});scan(.08);hud(1,{mau:s.t>go?.95:.1});g.restore()}},
'mo-ra-1'(s){const ti=nac(s.t,12),op=smooth((s.t-.3)/1.1),k1=s.on('One sensor',.4),k2=s.on('One wire',.5),k3=s.on('One motor',.4),dk=s.on('It is dark',.7),nh=s.on('Nothing',.5);
  const X=lerp(lerp(lerp(960,560,k1),960,k2),1380,k3),fx=lerp(X,960,dk),fy=lerp(430+20*sin(ti*2),lerp(330,470,nh),dk),R=lerp(400,300,dk)*(1+.04*sin(ti*9));
  pixel(240,'c1',()=>{bg('#07061a');const in2=k1*(1-dk),z=lerp(lerp(2.2,1,op),1.75,in2)*lerp(1,.72,dk);camera(lerp(960,X,in2),lerp(540,520,in2),z);
    box(110,60,1700,960,'#ff3d8b');box(110,60,1700,70,'#ff9cc4');box(170,120,1580,840,'#07061a');
    const sang=(dr)=>{box(170,120,1580,840,'#1a1145');for(let i=0;i<14;i++)box(190+i*114,800,90,14,'#43289c');for(let i=0;i<10;i++)for(let j=0;j<5;j++)if((i+j)%2)box(220+i*156,170+j*120,14,14,'#43289c');dr()};
    const may=()=>{box(400,500,240,220,'#43289c');box(420,520,200,180,'#ffd23f');box(470,570,100,80,'#07061a');const bz=frac(ti*1.2)<.3&&k1>0;box(480,580,80,60,bz?'#46f27a':'#ff3b3b');box(540,440,24,70,'#ff9cc4');box(528,410,48,40,bz?'#46f27a':'#ff9cc4');
      g.beginPath();g.moveTo(640,610);g.lineTo(820,610);g.lineTo(820,700);g.lineTo(1080,700);g.lineTo(1080,610);g.lineTo(1260,610);pen('#43289c',34);pen('#ff9cc4',16);if(k2>0){const q=frac(ti*.8),pts=[[640,610],[820,610],[820,700],[1080,700],[1080,610],[1260,610]],m=q*5,i=floor(m);box(lerp(pts[i][0],pts[i+1][0],m-i)-18,lerp(pts[i][1],pts[i+1][1],m-i)-18,36,36,'#46f27a')}
      dot(1400,610,130,'#43289c');for(let i=0;i<8;i++){at(1400,610,i/8*TAU+(k3>0?ti*2.4:0));box(-22,-168,44,50,'#ff9cc4');done()}dot(1400,610,110,'#ff3d8b');dot(1400,610,44,'#07061a');box(1300,760,200,40,'#43289c')};
    clip(()=>{g.arc(fx,fy+60,R,0,TAU)},()=>sang(may));if(dk>.4){g.save();fade(.001);g.restore()}
    // Đom làm đèn soi
    const dx=lerp(lerp(200,fx-150*k1,smooth(s.t/1.2)),fx,dk),dy=fy-110+40*dk;glow(dx,dy+130,200,'#ffd23f',.5);dom(dx,dy,lerp(1.25,1.05,dk),{t:ti,look:dk>.5?[sin(ti*1.6)*1,.2]:[.8,.6],smile:dk>.5?-.1:.6,mood:dk>.5?.6:0,glow:1-.45*dk});
    if(dk>.6)for(let i=0;i<3;i++){const q=frac(ti*.5+i/3);box(dx+130+i*36,dy-90-i*20*q,16,16,'#43289c')}done()},{d:0});
  if(dk>.3)bongKinh(.032*dk);scan(.1)},
});
KZ.enter({'giun':{type:'wipe',dir:'left',len:.5},'ba-tram':{type:'zoom',x:1180,y:480,len:.6},'mo-ra-1':{type:'iris',x:960,y:560,len:.5}});
