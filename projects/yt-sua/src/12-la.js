// ===== CHƯƠNG 3: ai mới là kẻ lạ
KZ.enter({'ke-om':{type:'iris',x:1010,y:430,len:.7},'lat-binh':{type:'cut'},'ke-dot-bien':{type:'fade',len:.5,c:'#0a0f26'}});
// tranh quanh bình: mặt A = cả làng ôm bụng + kẻ khác người trong vầng sáng; mặt B = cả làng đứng ngay ngắn, đèn tắt đúng giờ
function tranhLat(u,o={}){const {hao=1,tat=0,haoB=0}=o,t=T;line(-460,112,460,112,NAU,5);const A=-1050*u,B=A+1050;
  if(A>-900){for(let i=0;i<4;i++){const x=A-318+i*112;at(x,112,.26+.04*sin(t*6+i),1.6);hinhGom('dung',0,0,1);done();for(let q=0;q<2;q++)curve(x-6+q*26,-94-8*sin(t*5+q+i),x+6+q*26,-112,x-4+q*26,-128,NAU,5)}
    if(hao>0){g.save();fade(hao);for(let i=0;i<14;i++){const a=i/14*TAU+t*.15;poly([[A+250+cos(a-.07)*112,0+sin(a-.07)*112],[A+250+cos(a)*150,sin(a)*150],[A+250+cos(a+.07)*112,sin(a+.07)*112]],DAT)}ring(A+250,0,102,DAT,8);g.restore()}
    for(let i=0;i<3;i++)box(A+196+i*36,74,32,34,NAU,4);hinhGom('ngoi',A+246,74,1.4)}
  if(B<900){for(let i=0;i<5;i++){const x=B-340+i*118,o2=1-smooth(tat*6-i);if(haoB>0){g.save();fade(haoB);ring(x,-70,46,DAT,7);for(let q=0;q<9;q++){const a=-PI+q/8*PI;line(x+cos(a)*56,-70+sin(a)*56,x+cos(a)*74,-70+sin(a)*74,DAT,6)}g.restore()}hinhGom('dung',x,112,1.6,{bung:o2});if(o2<.5)dot(x,6,9,KEM)}
    for(let i=0;i<3;i++)box(B+262+i*34,74,30,34,NAU,4);hinhGom('ngoi',B+306,74,1.4,{bung:1,dir:1})}}
// trong nhà, đêm, quanh bếp lửa
function trongNha(){bg('#2a1220','#5a2332','#8a3a38');stamp('trongNha',-100,-100,2120,1280,()=>{g.translate(100,100);for(let i=0;i<11;i++){const x=-60+i*200;path(`M${x} -100L${960+(x-960)*1.12} 760h26L${x+30} -100Z`,'#43192a')}for(let r=0;r<4;r++)line(-100,90+r*190,2100,90+r*190,'#4e1e2e',12);for(let i=0;i<60;i++)oval(rand(i)*2100,rand(i+80)*760,20+24*rand(i+5),6,alpha('#b3543f',.35));
    for(const [x,y]of[[180,300],[430,170],[1560,170],[1800,320]]){line(x,-100,x,y-120,'#c98a4a',6);for(let q=0;q<5;q++)oval(x-26+q*13,y-60+20*(q%2),12,44,q%2?'#4f8f5a':'#7fae5a',(q-2)*.22)}
    box(-100,760,2200,20,'#a5503f');box(-100,780,2200,500,'#3c1626');for(let i=0;i<8;i++)xoan(80+i*260,900+40*(i%2),44,'#5a2434',9,2.1,i)})}
function lua(x,y,s){glow(x,y-60*s,760*s,'#ff9a3a',.55+.05*sin(T*9));for(const r of[-.5,.5,0]){at(x,y,r,s);box(-90,-14,180,28,'#5a2a35',14);dot(90,0,14,'#c98a4a');done()}for(const [d,k]of[[-46,.9],[44,1],[0,1.5]])flame(x+d*s,y-6,k*s,{seed:d});for(let i=0;i<7;i++){const u=frac(T*.5+i/7);g.save();fade(1-u);dot(x+(rand(i)-.5)*160*s+20*sin(T*2+i),y-90*s-u*380*s,5*s*(1-u)+2,'#ffd35a');g.restore()}for(let i=0;i<7;i++)oval(x-130*s+i*43*s,y+24*s+8*(i%2),30*s,18*s,i%2?'#6d5a70':'#8a7488')}
KZ.film({
'ke-om'(s){const h=s.on('the odd one was healthy',.6,.1),q=s.on('right',.4,.1,outBack),v=s.on('the village was sick',.5,.2);camera(lerp(1010,960,smooth(s.t/2))-90*v*(1-h)+150*h*(1-q),lerp(560,540,s.p),lerp(1.3,1.02,smooth(s.t/2))+.22*bump(s.t,s.at('the village was sick')-.1,s.at('the village was sick')+.5,s.at('That is how')-.1,s.at('That is how')+.6));
  trongNha();lua(300,900,1.05);
  at(1010,560);box(-250,374,500,40,'#8a4a34',10);for(const d of[-1,1])box(d*190-22,404,44,130,'#6b3528',8);binhGom(0,0,.94,{ve(){tranhLat(0,{hao:h})},xoay:.03*sin(s.t)});done();
  dan('lao',1610,960,2,{dir:-1,seed:2,smile:.8,open:talk(s.t,q>0?0:1)*.7,mood:.5,look:[.8,.1],rh:[lerp(96,132,h),lerp(-96,-128,v)],nod:.04*sin(s.t*3)});
  // lũ trẻ ngồi nghe, bóng lưng
  for(const [x,sc,i]of[[420,1.05,1],[700,.9,2],[1290,.95,3]]){at(x,1120+4*sin(s.t*2+i),.05*sin(s.t*1.4+i),sc*1.3);path('M-110 60C-110-60-60-110 0-110C60-110 110-60 110 60Z',['#3c4a5c','#5a2f4c','#2f4f52'][i-1]);dot(0,-160,76,'#2a1220');for(let k=0;k<3;k++)curve(0,-226,-14+k*14,-250,-22+k*22,-262,'#2a1220',9);path('M66-130C84-160 80-190 60-210','#ff9a4a',5);curve(-70,-190,-84,-150,-66,-120,'#ff9a4a',6);done()}
  done();vignette(.45,'#160814')},
'lat-binh'(s){const u=s.on('turn it around',1.3,.25,inOut),t0=s.at('Every workshop'),t1=s.at('right on time')+.3,tat=clamp((s.t-t0)/(t1-t0)),hb=s.on('perfectly',.6,.1),ck=smooth((s.t-t0+.5)/1.4),tr=sin(u*PI);trongNha();g.save();fade(.8);lua(170,980,1.35);g.restore();camera(lerp(960,930,ck),lerp(540,640,ck),lerp(1.02,1.62,ck)+.05*s.p);
  const tay=d=>[960+d*(372-60*tr*(d>0?1:-.2)),872+d*tr*50];for(const d of[-1,1]){const [hx,hy]=tay(d);canhTay(960+d*170,640,hx+d*34,hy-6,-d,d<0?dark('#3cc0a0',.2):'#3cc0a0','#f3ae7c',92)}
  dan('lao',960,1190,3.1,{seed:2,bong:0,look:[u<.5?.7:-.5*hb,.9],mood:.4+.5*tr,smile:.9,open:.25*tr,nod:.12*tr-.05,lh:[-40,-60],rh:[50,-60]});
  binhGom(960,760,.96,{ve(){tranhLat(u,{hao:1,tat,haoB:hb})},xoay:u*1.2});
  // hai tay ôm bình mà xoay
  for(const d of[-1,1]){const [hx,hy]=tay(d);at(hx,hy,d*-.2,d*2.5,2.5);g.save();g.lineCap='round';oval(4,0,20,24,'#f3ae7c');for(let i=0;i<4;i++){line(2,-15+i*10,-24,-13+i*10,dark('#f3ae7c',.22),12);line(2,-16+i*10,-24,-14+i*10,i%2?'#f3ae7c':lite('#f3ae7c',.08),10)}g.restore();done()}
  if(u>.05&&u<.95)for(let i=0;i<5;i++){g.save();fade(.6*tr);curve(690+i*8,1010+i*22,960,1080+i*22,1230-i*8,1010+i*22,KEM,6);g.restore()}
  if(hb>0)for(let i=0;i<7;i++)spark(960+cos(i*.9+s.t*.7)*400,700+sin(i*.9+s.t*.7)*230,11*hb*(.6+.4*sin(s.t*5+i)),VANG);
  done();vignette(.42,'#160814')},
'ke-dot-bien'(s){const p=GIO.dem,m=s.on('A mutant',.5,.05),d=s.at('would not')-.1,tl=smooth((s.t-d)/.5),h=s.hit('A mutant'),z=lerp(1.02,1.12,smooth(s.t/2.4))+.1*outCubic((h+.05)/.45);camera(960,lerp(560,480,m),z,h>0&&h<.35?.008*sin(h*80):0);
  lang(p,{dx:2700,trang:[960,330,240],y:820,nha:0});for(const [x,y,sc,i]of[[180,828,.95,0],[520,820,.72,1],[1430,820,.74,2],[1780,830,1,3]])nhaDat(x,y,sc,{key:p.nha,tuong:p.nha,mai:p.mai,den:(s.t-d)/.9>i*.22?0:1,v:i%3});
  if(m>0){g.save();fade(.75*m);rays(960,700,{n:20,r:1700,c:'#ffe08a',a:.3,sp:.02});g.restore()}
  tuongDa(850,280,{dx:300,c:mix(p.tuong,'#ffcf8a',.25*m),key:'dem'});glow(960,700,lerp(420,760,m)*(1+.03*sin(s.t*6)),'#ffd35a',.4+.3*m);
  dim(.5*tl,'#050a1c');glow(960,700,620*tl,'#ffd35a',.7*tl);
  dan('la',960,850,2.35,{pose:'ngoi',bung:1,ria:1,lh:[-92,-20],rh:[100,-112+4*sin(s.t*2)],mood:m*.9,smile:.8,look:m>.5?[0,.8]:[.6*sin(s.t*1.2),-.1],open:.25*m,cam(){coc(0,36,.62,{sua:.7,sang:.25*m})}});
  if(h>0){shock(960,700,h,{r:900,c:'#ffe9a8',dur:.7,w:44})}
  // dân làng nhìn từ bụi cây, đèn bụng tắt
  for(const [x,y,sc,i]of[[90,1130,.95,1],[500,1190,.8,2],[1430,1190,.8,3],[1830,1130,.95,4]])buiCay(x,y,sc,{c:mix(p.bui,'#0a2f38',.25),key:'kd',seed:i+20,rung:.12,mat:1,nhin:[(960-x)/900,-.9]});
  for(let i=0;i<16;i++){const u=frac(s.t*.13+i/16);g.save();fade(.8*sin(u*PI)*m);dot(960+(rand(i)-.5)*900,980-u*760,4+5*rand(i+3),VANG);g.restore()}
  done();vignette(lerp(.3,.45,tl),p.toi)},
});
