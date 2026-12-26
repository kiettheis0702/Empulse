// ===== CHƯƠNG 5: Toba =====
KZ.enter({'toba-no':{type:'zoom',x:960,y:600,len:.7}});
const nuiHo=(o={})=>{const {dem=0}=o;bg(mix('#2f9fe0','#1b1450',dem),mix('#8fdcf0','#6b2f86',dem),mix('#fff0c0','#f08a5a',dem));glow(1480,210,420,'#fff3b8',.9);dot(1480,210,74,'#fffbe0');clouds(6,{y0:70,y1:280,a:.95,sp:.01});peaks(560,'#6fb8c8',{n:7,h:210,seed:23,snow:''});peaks(600,'#4fa890',{n:9,h:150,seed:8,snow:''})};
function duGhe(x,y,s,c){at(x,y,0,s);line(0,0,-14,-230,'#ffffff',9);path('M-170-196Q-120-320-24-322Q90-316 140-216Q60-232-18-210Q-90-222-170-196Z',c);path('M-96-206Q-80-300-24-322Q36-296 58-222Q10-226-18-210Q-60-220-96-206Z','#ffffff');poly([[20,-20],[150,-20],[210,-110],[190,-120],[140,-44],[20,-44]],'#c9803a');line(40,-20,30,8,'#8a5230',9);line(130,-20,140,8,'#8a5230',9);done()}
KZ.film({
'toba'(s){const w=s.at('Wait'),b=s.at('lovely lake'),c=s.at('boats'),d=s.at('hotels'),e=s.at('island');
  if(s.t<w-.05){const k=smooth(s.t/w),[ax,ay]=shake(8*k);camera(960+ax,lerp(560,620,k)+ay,lerp(1,1.4,k));sanVanDong({reo:.9,look:[0,.5],toi:.3});
    // cổng đấu mở, khói và luồng sáng
    box(640,470,640,360,'#1b0b3a',30);const op=outCubic(k*1.1);clip(()=>g.roundRect(664,494,592,336,20),()=>{box(664,494,592,336,'#ffe9a8');glow(960,700,420,'#ff8a3a',.9);for(const q of[-1,1]){box(q<0?664-300*op:960+300*op,494,296,336,'#7a2a5a');for(let i=0;i<4;i++)box((q<0?664-300*op:960+300*op)+20+i*70,514,40,296,'#9a3a6a',8)}});for(let i=0;i<7;i++)poly([[640+i*92,470],[686+i*92,410],[732+i*92,470]],i%2?DO:VANG);for(let i=0;i<10;i++)dot(620+i*76,836+14*sin(i),(50+24*rand(i))*op,'#e8b0a0');denPha(300,-60,960,830,300,.4);denPha(1620,-60,960,830,300,.4);
    trongTai(330,1000,1.05,{look:[.9,-.2],smile:.8,open:.5,rh:[140,-210],rung:.3});done()}
  else{const u=s.t-w,z=khi(s.t,e-.2,.9);camera(lerp(960,960,z),lerp(540,600,z),lerp(1.04,1.2,z));nuiHo();box(-300,600,2600,700,'#3fae62');hoToba(960,770,1.08);
    const p1=outBack(clamp((s.t-c+.2)/.4)),p2=s.t-d+.2;for(let i=0;i<4;i++)if(p1>0){const x=[716,800,1150,1236][i]+34*sin(u*.7+i),y=[900,945,925,700][i];thuyen(x,y,.34*p1,[0,2,1,0][i],{dir:i%2?-1:1})}
    for(let i=0;i<6;i++){const q=outBack(clamp((p2-i*.08)/.35));if(q<=0)continue;const x=[190,300,410,1540,1650,1760][i],y=606+(i%3)*8,h=[130,190,150,160,210,140][i];at(x,y,0,1,q);box(-46,-h,92,h,['#ffe0b0','#ffffff','#ffd0c0'][i%3],6);box(18,-h,28,h,'#e0b8a8',0);for(let r=0;r<h/34-1;r++)for(let k=0;k<3;k++)box(-36+k*26,-h+16+r*34,14,18,'#3aa0c8',3);box(-54,-h-12,108,14,DO,5);done()}
    done();duGhe(112,1050,1.15,DO);const v=outBack(clamp((u-.1)/.5));trongTai(350,lerp(1500,1070,v),1.3,{look:u<1?[.3,-.1]:[.7,-.4],mood:1,smile:u<1?-.2:.5,open:.3,rung:.25,lh:u<1.2?[-60,-216]:undefined,rh:u<1.2?[60,-216]:[128,-150]});if(u>1)coc(520,1064,.7*outBack((u-1)/.4),{day:0});leafy(1960,1130,1.2,-.5,{a:'#0b5f4a',b:'#1f9a6a'});
    if(u<.9){g.save();fade(1-smooth((u-.5)/.4));const e2=outBack(u/.3);at(1080,650,.08,e2);text(0,0,'?!',240,{c:'#ffffff',w:900,outline:26,oc:'#c62f3f'});done();g.restore()}}vignette(.22)},
'toba-lo'(s){const b=s.at('You are looking'),c=s.at('The lake'),d=s.at('hole'),mo=smooth((s.t-b+.1)/.55)*(1-khi(s.t,d-.35,.3)),can=khi(s.t,d-.2,.7),z=khi(s.t,b-.2,1),q=khi(s.t,c,.8);
  camera(lerp(960,960,z),lerp(540,590,z),lerp(1,1.12,z)-.08*q);nuiHo({dem:can*.75});box(-300,600,2600,700,mix('#3fae62','#2a4a5a',can*.7));
  // bóng dáng ngọn núi từng đứng đây
  if(q>0){g.save();fade(.7*q);tt('tambora',960,850,1.25,{c:'#c9a2d8',sh:'#9a78c0',li:'#ffffff',mat:0,lua:0,bong:0,w:560,h:520});g.restore()}
  hoToba(960,770,1.12,{mo,can,look:[.4*sin(s.t*2),-.35],smile:.7,dem:can*.5});if(can<1)for(let i=0;i<3;i++)thuyen([716,1150,1236][i]+20*sin(s.t*.7+i),[900,925,700][i]+can*60,.34*(1-can),[0,2,0][i],{dir:i%2?-1:1});
  if(s.t<b+.3){const v=1-khi(s.t,b,.3);g.save();fade(v);trongTai(340,1050,1.25,{look:[.9*sin(s.t*3.5),-.5],mood:1,smile:-.1,open:.3,rung:.25,lh:[-96,-250],rh:[96,-250]});g.restore()}else{const v=khi(s.t,b+.3,.4);trongTai(210,1000,.8,{look:[.9,-.1],mood:1,smile:-.4,open:.8*v,rung:.7,lh:[-60,-216],rh:[60,-216],ng:-.08})}
  if(can>.2){const r=khi(s.t,d,.5);ruler(270,1010,1380,'',{p:r});tag(960,1000,'100 km',{p:khi(s.t,d+.2,.4),size:70,b:'#5a2a7a',r:0})}done();vignette(.22+.15*can)},
'toba-no'(s){const a=s.at('so much rock'),b=s.at('fell in'),K=clamp((s.t-a+.3)/1.3),f=inCubic((s.t-b+.5)/.75),[ax,ay]=shake(4+14*K+(f>=1?26*exp(-(s.t-b-.25)*1.4):0)),lu=clamp(K*.55+f*.4);
  bg(mix('#3a5aa8','#230a30',K),mix('#c87a9a','#8a1f3a',K),mix('#ffc08a','#ff6a2a',K));camera(960+ax,lerp(600,540,K)+ay,lerp(1.15,1,K));clouds(5,{c:mix('#ffd8d0','#7a2a4a',K),y0:80,y1:280});
  // hai cột khổng lồ phun quanh vành
  for(const d of[-1,1])cot(960+d*500,640,520,{w:150,k:K,c:['#2a0f26','#6a2440','#b0574f'],lua:'#ffb030',nghieng:d*.12,seed:d+4,du:1.2,n:64,sp:.2,set:d>0?1:0});
  peaks(640,'#4a1f4a',{n:8,h:90,seed:4,snow:''});
  const dy=250*f;box(-300,640,2600,900,'#5c2648');for(let i=0;i<4;i++)box(-300,640+i*96,2600,96,['#3f7a5a','#8a4256','#73324f','#5c2648'][i]);
  // buồng magma cạn dần
  blob(960,960,600,'#c81f3a',{sy:.36,n:16,seed:4,amp:.05});blob(960,962,560,mix('#ff5a26','#4a1236',lu),{sy:.33,n:16,seed:4,amp:.05});g.save();g.beginPath();g.ellipse(960,962,540,176,0,0,TAU);g.clip();const lv=lerp(800,1110,lu);box(300,lv,1400,400,'#ff8a2e');box(300,lv,1400,14,'#ffe08a');for(let i=0;i<24;i++){const q=frac(rand(i)+s.t*.6);dot(440+1040*rand(i+3),1150-q*(1150-lv),8+10*rand(i),'#ffe9a8')}g.restore();
  // ống dẫn quanh vành
  for(const d of[-1,1])for(const[w,c]of[[86,'#c81f3a'],[58,'#ff6a26'],[26,'#ffd35c']]){curve(960+d*430,930,960+d*480,800,960+d*500,630,c,w*(.35+.65*K))}
  // nắp đất ở giữa: rơi nguyên khối
  g.save();g.translate(0,dy);const P=()=>poly2([[540,640],[1380,640],[1330,846],[960,872],[590,846]]);clip(P,()=>{for(let i=0;i<4;i++)box(400,640+i*62,1200,62,['#4f9a68','#a8506a','#8a3f5f','#73324f'][i]);for(let i=0;i<14;i++)rock(560+rand(i)*800,720+rand(i+4)*130,14+18*rand(i),{c:'#c8708a',seed:i})});for(let i=0;i<13;i++)tree(570+i*66,646,.4+.14*rand(i),{c:i%2?'#2f8a5f':'#3fae72',seed:i,sway:.02+.1*K});eyes(960,744,34,{look:f>0?[0,-.8]:[.7*sin(s.t*5),-.4],mood:1,gap:2.8,bc:THAN});mouth(960,806,60,{smile:-.4,open:f>0?.9:K*.4,c:THAN});g.restore();
  if(f>0)for(let i=0;i<26;i++){const q=clamp((s.t-b+.5)/1.4-rand(i)*.3),d=i%2?1:-1;if(q>0&&q<1)cuc(960+d*(430+70*rand(i)),650+500*q*q,18+26*rand(i+2),i,q*8,{c:'#8a4256'})}
  if(f>=1){const v=s.t-b-.25;for(let i=0;i<16;i++){const x=560+i*54,q=outCubic(v/.7);dot(x,890-70*q*rand(i),(50+60*rand(i+3))*q*(1-.4*v),i%2?'#d8a0a0':'#b87a8a')}shock(960,900,v,{r:1500,c:'#ffd97a',w:70})}
  daBay(460,620,s.t-a,{n:18,v:1250,xoe:.6,r:30,chu:1.5,seed:3});daBay(1460,620,s.t-a,{n:18,v:1250,xoe:.6,r:30,chu:1.5,seed:9});done();tag(960,170,'74,000 years ago',{p:khi(s.t,.35,.4)*(1-khi(s.t,a-.2,.3)),size:74,b:'#c62f3f'});vignette(.32)},
});
