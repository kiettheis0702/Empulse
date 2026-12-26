// CẢNH 6–12: chữ HÚT, phần 1
KZ.enter({'van-quay':{type:'zoom',x:470,y:440,len:.7},'tra-da':{type:'wipe',dir:'up',len:.5},'hai-cau':{type:'push',dir:'left',len:.5},'mo-to-bay':{type:'zoom',x:960,y:560,len:.7}});
const LEN='#f4ecff';
// kính lúp: r bán kính mặt kính, ve() vẽ hình phóng to trong mặt kính (gốc giữa kính)
function kinhLup(x,y,r,rot,ve){at(x,y);at(0,0,rot);box(r*.96,-r*.13,r*1.15,r*.26,'#7a3b1c',r*.1);box(r*1.02,-r*.13,r*1.08,r*.1,'#d98a48',r*.05);box(r*.9,-r*.09,r*.2,r*.18,'#ffd23f');done();clip(()=>g.arc(0,0,r,0,TAU),()=>ve());ring(0,0,r,'#c98a1c',r*.13);ring(0,0,r+r*.02,'#ffd95a',r*.07);g.save();fade(.35);ring(0,0,r*.82,'#ffffff',r*.07,PI*1.05,PI*1.4);g.restore();done()}
// lon sao ngủ
const mu=(r)=>{path2(()=>{g.moveTo(-r*.7,-r*.62);g.quadraticCurveTo(-r*.3,-r*1.3,r*.3,-r*1.42);g.quadraticCurveTo(r*1.0,-r*1.4,r*1.12,-r*.7);g.quadraticCurveTo(r*.8,-r*1.0,r*.72,-r*.6);g.quadraticCurveTo(0,-r*.95,-r*.7,-r*.62)},'#6a4bff');for(let i=0;i<3;i++)dot(-r*.1+i*r*.3,-r*(1.0+.08*i),r*.05,'#ffe88f');dot(r*1.12,-r*.66,r*.13,'#fff');path2(()=>{g.moveTo(-r*.8,-r*.56);g.quadraticCurveTo(0,-r*.98,r*.8,-r*.56)},'#ffffff',r*.14)};
function sao5(x,y,r,c){poly(Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,k=i%2?r*.45:r;return[x+cos(a)*k,y+sin(a)*k]}),c)}
// giao lộ quầy cân
function gioTraiCay(x,y,s,c){at(x,y,0,s);for(let i=0;i<7;i++)sphere(-90+i*30,-34-22*((i*3)%2),30,c[i%c.length]);path('M-140-30H140L112 60H-112Z','#b9692f');for(let i=0;i<6;i++)line(-118+i*47,-26,-96+i*38,56,'#8f4a22',7);box(-150,-42,300,22,'#e58a3c',8);done()}
KZ.film({
'trom'(s){bg('#060a35','#16247e','#2f3fb5');nebula(['#2a49d9','#6a2bd1','#0f86c9'],{seed:4,a:.4});stars({n:150,seed:8});
  const be=s.at('bê'),dat=s.at('đặt vào'),keo=clamp((s.t-be)/(dat-be)),X0=960,Y0=470,q=pow(keo,2.2),sx=X0+q*1500,sy=Y0-60*sin(keo*PI)-16*abs(sin(keo*18))*(keo<.7&&keo>0),bat=inOut((s.t-.5)/2.1);
  // quỹ đạo mờ
  g.save();fade(.5);for(let i=0;i<3;i++){g.beginPath();g.ellipse(X0,Y0+30,430+i*240,130+i*80,0,0,TAU);g.setLineDash([22,20]);pen('#8fa8ff',4);g.setLineDash([])}g.restore();
  // ánh sáng còn lại chỗ Mặt Trời: vòng nét đứt
  if(keo>.25){g.save();fade((keo-.25)*2);g.setLineDash([26,20]);ring(X0,Y0,205,'#ffd84a',6);g.setLineDash([]);g.restore()}
  // hố đen được thả xuống bằng cần câu
  const ha=clamp((s.t-dat+.35)/.7),hy=lerp(-260,Y0,outBack(ha));dim(.32*smooth(keo*1.5),'#050830');if(ha>0){const tha=s.on('nặng y như',.8,0,inOut),dx2=X0+130+420*tha,dy2=hy-300-40*tha;line(X0+420*tha,dy2+95,X0+420*tha,hy-70-60*tha,'#c9d2ea',6);if(tha>0)tay(lerp(2150,1650,outBack(tha)),430,1.1,{dir:-1,look:[.7,.2],smile:1,open:.3,rot:.12,san:0,lh:[-150,-40],rh:[140,-70+16*sin(s.t*9)],hat:matNa(-36,21,3.1,[.7,.2])});dom(dx2,dy2,1.2,{dir:-1,look:[.4,.8],lh:[86,60],rh:rieng(dx2,dy2,1.2,-1,X0+420*tha,dy2+95),glow:.8,smile:1,open:.3*(s.t>dat+.4),hat:matNa(-52,23,2.7,[.4,.7])});path2(()=>{g.arc(X0+420*tha,hy-52-60*tha,20,-PI/2,PI*.9)},'#c9d2ea',9);hoDen(X0,hy,38,{dia:0,t:s.t});shock(X0,Y0,s.t-dat-.25,{r:340,c:'#ffe88f',w:26})}
  // Trái Đất ngái ngủ góc dưới
  traiDat(1650,900,150,{shut:keo<.5?1:.15,look:[-.8,-.6],mood:keo>.5?.8:0,smile:keo>.5?-.3:.3,open:keo>.6?.35:0,spin:.4});
  // Mặt Trời ngủ, bị bó dây
  const rung=keo>0&&keo<1?5*sin(s.t*40):0;ngoiSao(sx+rung,sy,190,{m:'vang',shut:1,smile:.3,open:.2+.15*sin(s.t*2.4),my:mu,t:s.t,bep:.12*sin(keo*30)*(1-keo)*(keo>0)});
  if(bat>.6){for(const d of[-34,34])path2(()=>{g.moveTo(sx-186,sy+d-10);g.quadraticCurveTo(sx,sy+d+46,sx+186,sy+d-10)},'#e8b95c',14)}
  // hai tên trộm: Đom bay kéo phía trước, Tẩy đẩy phía sau
  const D=[lerp(2150,sx+430,bat),sy-80+20*sin(s.t*3)],TT=[lerp(-300,sx-285,bat),sy+70];
  if(bat>.6){line(sx+180,sy+24,D[0]-60,D[1]+70,'#e8b95c',10)}
  dom(D[0],D[1],1.15,{dir:1,look:[keo>0?.7:-.7,.1],lh:[-52,78],rh:[-36,84],glow:.25,smile:.9,hat:matNa(-52,23,2.7,[keo>0?.6:-.7,0])});
  tay(TT[0],TT[1],1.15,{look:[.8,0],smile:.8,mood:-.4,buoc:s.t*(bat<1?2.6:keo>0?3:0),san:0,lh:[100,-20],rh:[128,20+6*sin(s.t*12)],hat:matNa(-36,21,3.1,[.7,0]),rot:.08});
  for(let k=0;k<3;k++)if(keo<.4){const q=frac(s.t*.5+k/3),a=sx+150+60*q,b=sy-250-110*q,c=22+18*q;g.save();fade(sin(q*PI)*(1-keo*2.5));path2(()=>{g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',7);g.restore()}
  rock(90,1010,150,{seed:3,c:'#1b2a6e'});rock(330,1080,110,{seed:5,c:'#141f58'});vignette(.4)},

'nin-tho'(s){bg('#0b2f63','#0f7c96','#3fd0b0');nebula(['#12b0b8','#0b5bb8','#7affc9'],{seed:3,a:.35});stars({n:110,seed:4});const nin=s.on('nín thở',.35,.1),nham=s.on('nhắm tịt',.2,.1),lup=s.on('rộng chừng',.5,.5,outBack),hx=430,hy=470;
  g.save();fade(.35);for(let i=0;i<4;i++){g.beginPath();g.ellipse(hx,hy,700+i*200,300+i*120,-.12,-1.2,1.3);pen('#d6fff2',4)}g.restore();
  rays(hx,hy,{c:'#ffffff',a:.06,n:12});
  hoDen(hx,hy,12,{dia:0});tay(330,880,1.35,{look:[.2,-.9],mood:0,smile:.2,lh:[-120,70],rh:[150,-130],san:0});
  if(lup>.02){at(hx,hy,0,lup);kinhLup(0,0,235,.95,()=>{bg('#071a4a','#0f3f7a');saoCong(0,0,150,{n:60,seed:6});hoDen(0,0,92,{dia:0});const q=s.on('sáu cây số',.6,.2);ruler(-92,150,184,'',{p:q});});done();text(hx,hy-300,'6 km',86,{c:'#ffe88f',qa:lup>=1})}
  const run=nin*3.2+nham*1.3;traiDat(1340,600,lerp(300,318,nin),{shut:nham,phong:nin,rung:run,look:[-.9,-.1],mood:.9,smile:nin?0:-.5,open:nham?0:.15+.1*sin(s.t*8),spin:.1});
  for(let i=0;i<5;i++){const q=frac(s.t*.8+i*.23);g.save();fade(nham*(1-q));at(1340+[-330,330,-280,300,-350][i],420+i*46+150*q,[-.5,.5,-.4,.4,-.6][i],1.6);path('M0-22Q18 4 0 16Q-18 4 0-22','#d6f8ff');done();g.restore()}
  // chim giữ nón: vệ tinh bay ngang cũng nín thở
  at(1340+470*cos(s.t*.35-1.4),600+470*sin(s.t*.35-1.4)*.9,s.t*.35);box(-70,-16,46,32,'#3f7bff',4);box(24,-16,46,32,'#3f7bff',4);box(-22,-24,44,48,'#fff1d6',8);dot(0,0,10,'#ff5d73');done();
  rock(1880,1060,190,{seed:8,c:'#0d4a6e'});rock(-10,1080,160,{seed:2,c:'#0d4a6e'});vignette(.3,'#06214a')},

'van-quay'(s){bg('#2a1070','#8a2f9e','#ff6f91');nebula(['#ff4f8a','#7a3bff','#ffb03a'],{seed:7,a:.45});stars({n:130,seed:2});const cx=960,cy=470,RX=[250,430,690,1010],RY=[62,112,196,318];
  for(let i=0;i<4;i++){g.beginPath();g.ellipse(cx,cy,RX[i],RY[i],0,0,TAU);pen(i===2?'#ffe88f':'#ffffff55',i===2?9:5)}
  const di=s.on('vẫn quay',.6,.1),t0=s.at('vẫn quay'),a0=2.05,ang=a0-max(0,s.t-t0)*1.55-.12*(s.t<t0?0:1)*di;
  // 12 vạch tháng sáng dần
  for(let i=0;i<12;i++){const a=a0-i/12*TAU,on=(a0-ang)/TAU*12>i,X=cx+RX[2]*cos(a),Y=cy+RY[2]*sin(a),k=lerp(.7,1.35,(sin(a)+1)/2);dot(X,Y,(on?17:10)*k,on?'#ffe88f':'#c46ab0')}
  const HT=[{r:0,c:'#c9b8a8',R:26,w:3.1,o:1},{r:1,c:'#ffb866',R:44,w:2,o:4},{r:3,c:'#ff8a5c',R:92,w:.42,o:2.9}],ds=HT.map(p=>{const a=p.o-s.t*p.w*.6;return{a,z:sin(a),f(){const k=lerp(.62,1.25,(sin(a)+1)/2);sphere(cx+RX[p.r]*cos(a),cy+RY[p.r]*sin(a),p.R*k,p.c,p.r===3?{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,2*r,r*.15,i%2?'#ffd29a':'#d94f4a')}}:{})}}});
  const ek=lerp(.75,1.6,pow((sin(ang)+1)/2,1.2)),liec=s.on('Chẳng có gì',.4,.1);ds.push({z:sin(ang),f(){traiDat(cx+RX[2]*cos(ang),cy+RY[2]*sin(ang),150*ek,{shut:liec<.5?1:s.t<t0-.2?.0:undefined,look:[s.t<t0?(sin(s.t*5)>0?.8:-.8):-.7*sin(ang)-.1,-.1],mood:s.t<t0?.6:0,smile:s.t<t0?.05:.9,open:s.t>t0+.3?.25:0,spin:s.t*.3,rung:(1-liec)*2})}});
  ds.push({z:0,f(){saoCong(cx,cy,60,{n:0});hoDen(cx,cy,30,{dia:0});ring(cx,cy,58+14*sin(s.t*4),'#ffffff66',4)}});ds.sort((a,b)=>a.z-b.z).forEach(d=>d.f());
  rock(1820,1000,130,{seed:6,c:'#5a1f6e',rot:s.t*.05});rock(80,130,80,{seed:9,c:'#5a1f6e',rot:-s.t*.07})},

'tra-da'(s){const toi=s.on('tối om',.35,.2),bang2=s.on('trà đá',.8,.1),nut=s.hit('đá thật'),C=(a,b)=>mix(a,b,toi);bg(C('#35b8f0','#0a1238'),C('#a8ecff','#152a66'),C('#fff0b8','#27488f'));if(toi>.5)stars({n:120,a:toi,seed:3});
  // bóng đèn Mặt Trời treo dây
  const sw=.05*sin(s.t*2)+.32*s.on('mất đèn',.15)*sin((s.t-s.at('mất đèn'))*5)*exp(-max(0,s.hit('mất đèn'))*.9);at(1480,-30,sw);line(0,0,0,170,C('#2a4a6e','#0a0f2e'),10);if(toi<1)glow(0,280,420*(1-toi),'#ffd84a',.9*(1-toi));box(-34,160,68,54,'#8a94b8',8);dot(0,290,92,C('#ffd23f','#3c4a7e'));dot(-14,276,72,C('#fff0a0','#4c5b92'));path2(()=>{g.moveTo(-24,215);g.lineTo(-18,300);g.lineTo(0,270);g.lineTo(18,300);g.lineTo(24,215)},C('#ff8a1c','#1c2550'),7);line(60,170,60,330+18*sin(s.t*3),C('#2a4a6e','#8a94b8'),4);dot(60,340+18*sin(s.t*3),11,'#ff5d73');done();
  city(800,{c:C('#4fb0d6','#141d52'),win:C('#d9f6ff','#2f4a8f'),h:420,seed:5,lit:.5});
  // dãy nhà ống + mái che
  box(-50,300,760,620,C('#ffb866','#2b2f6e'));box(-50,300,760,30,C('#e58a3c','#1f2458'));for(let i=0;i<3;i++){box(40+i*220,380,130,170,C('#7a3b1c','#151a48'),6);box(54+i*220,394,102,142,C('#8fe6ff','#24367a'),4);line(105+i*220,394,105+i*220,536,C('#7a3b1c','#151a48'),6)}for(let i=0;i<9;i++)path2(()=>{g.moveTo(-40+i*90,600);g.lineTo(50+i*90,600);g.lineTo(80+i*92,700);g.lineTo(-16+i*92,700);g.arc(32+i*92,700,48,0,PI)},i%2?C('#ffffff','#8fa0d6'):C('#ff4f5e','#4a2a6e'));
  box(-100,860,W+200,300,C('#d9a47a','#26336e'));box(-100,860,W+200,18,C('#f5d0a8','#3b4a8f'));for(let i=0;i<9;i++)line(i*260-100,880,i*300-260,1100,C('#b9805a','#1c2658'),4);
  tree(1700,880,1.9,{c:C('#2fbf71','#2f5c8f'),seed:2});if(bang2>0)for(let i=0;i<7;i++){at(1560+i*46,560+30*(i%2),0,1);poly([[-12,0],[12,0],[0,70*bang2]],'#d6f8ff');done()}
  // Tẩy rọi đèn pin lên bóng đèn tắt: mất đèn, không phải bị hút
  const dp=s.on('Nhưng đó là',.6,.1),sg=dp>=1?(s.t<s.at('không phải')||sin(s.t*26)>-.75?1:.25):0;if(sg>0){g.save();fade(.38*sg);g.beginPath();g.moveTo(1206,872);g.lineTo(1343,202);g.arc(1480,262,150,PI+.41,TAU+.41);g.closePath();fill('#fff3a0');g.restore();glow(1480,262,190,'#fff0a0',.55*sg)}
  // hai người khách
  const lanh=s.on('tối om',.7,-.3),run=lanh*3*sin(s.t*50),mo=q=>()=>{};for(const[i,x,d]of[[1,560,1],[0,1330,-1]]){box(x-62,840,124,18,C('#ff5d73','#a33a6e'),6);for(const k of[-1,1])box(x+k*46-7,852,14,64,C('#d93a50','#7a2a5e'),4);folk(i,x+run*(i?1:-1),905,1.95,{pose:'sit',dir:d,look:[.5,.2],smile:lanh>.5?-.4:.7,mood:lanh*.9,open:lanh>.5?.2+.2*abs(sin(s.t*22)):talk(s.t)*(i),lh:lanh>.5?[24,-60]:[-20,-40],rh:lanh>.5?[30,-52]:[66,-70],c:lanh>.5?{skin:mix(['#ffb27d','#b9694c'][i],'#8fb8ff',.4*lanh)}:{}});
    if(lanh>0){g.save();fade(lanh*2);at(x+run*(i?1:-1),905,0,1.95*d,1.95);path('M-62-52C-74-120-40-142 0-126C46-140 76-116 74-50Q90 10 60 14Q0 26-58 12Q-76-8-62-52Z',i?'#8a5cff':'#ff8a3d');path('M10-126C50-138 76-116 74-50Q90 10 60 14Q40 20 20 18C46-20 40-90 10-126Z',i?'#6a3bd9':'#e06a20');for(let k=0;k<3;k++)curve(-58,-90+k*34,0,-74+k*34,66,-90+k*34,'#ffffff77',6);done();g.restore();for(let k=0;k<3;k++){const q=frac(s.t*.7+k/3+i*.2);g.save();fade(.6*lanh*sin(q*PI));dot(x+d*(110+90*q),575-30*q,14+26*q,'#ffffff');g.restore()}}}
  // bàn trà đá
  box(800,800,290,20,C('#3fa0e0','#3f6ac4'),8);for(const k of[-1,1])box(945+k*112-9,815,18,100,C('#2a7fc0','#2c4a9c'),4);for(let i=0;i<2;i++){const x=870+i*150,y=800;g.save();path2(()=>{g.moveTo(x-44,y-122);g.lineTo(x+44,y-122);g.lineTo(x+34,y);g.lineTo(x-34,y)},'#d6f3ff88');path2(()=>{g.moveTo(x-41,y-96);g.lineTo(x+41,y-96);g.lineTo(x+33,y-4);g.lineTo(x-33,y-4)},mix('#e0a030','#8fe0ff',bang2));for(let k=0;k<3;k++)box(x-26+k*18,y-86+k*18,22,22,'#ffffffb0',4);if(bang2>0){fade(bang2);poly([[x-52,y-108],[x-30,y-150],[x-8,y-118],[x+14,y-164],[x+30,y-120],[x+54,y-138],[x+46,y-60],[x+40,y+2],[x-42,y+2]],'#bfeeffc0');poly([[x-30,y-150],[x-8,y-118],[x-20,y-40]],'#ffffffaa');if(nut>0){const q=min(1,nut*5);netPhan([[x-6,y-140],[x+10,y-104],[x-12,y-70],[x+12,y-34],[x-2,y]],q,{c:'#2a6fc4',w:7})}}g.restore()}
  if(dp>0){const x=lerp(1000,1080,outCubic(dp)),y=lerp(1250,936,outBack(dp));tay(x,y,1.05,{look:s.t>s.at('không phải')?[.8*sin(s.t*8),-.2]:[.7,-.8],mood:-.4,smile:.6,open:talk(s.t)*.4,rh:[124,-66],lh:s.t>s.at('không phải')?[-140,-70+26*sin(s.t*14)]:[-140,20]});at(x+134,y-84,.42,1);box(-17,-58,34,84,'#ff5d73',8);path('M-30-58H30L22-90H-22Z','#ffd23f');done()}
  if(nut>0)for(let i=0;i<12;i++){const a=-PI*rand(i+2),q=min(1,nut/.7);at(945+cos(a)*230*q,730+sin(a)*190*q+190*q*q,nut*6+i,1-q);poly([[-14,8],[0,-16],[14,8]],'#d6f8ff');done()}
  if(lanh>0)for(let i=0;i<46;i++){const x=frac(rand(i)+s.t*.05*(1+rand(i+3)))*2000-40,y=frac(rand(i*3)+s.t*.13*(.6+rand(i)))*1140-30;g.save();fade(lanh*.85);dot(x,y,3+5*rand(i*5),'#ffffff');g.restore()}
  leafy(1930,1130,1.3,-.5,{a:C('#0f6b5a','#0c1a4e'),b:C('#1f9a6c','#1a3278')})},

'hai-cau'(s){const nang=s.on('Nặng bao nhiêu',.4,.2),xa=s.on('cách bao xa',.6,.15,outCubic),z1=s.on('Nặng bao nhiêu',.55,.35,inOut),z2=s.on('cách bao xa',.6,.35,inOut),dat=.95,t1=s.t-dat,cx=600,cy=330,L=390;
  camera(lerp(lerp(960,690,z1),1300,z2),lerp(lerp(540,560,z1),560,z2),lerp(lerp(1,1.3,z1),1.17,z2));bg('#ffd76a','#ffb257');rays(960,420,{c:'#fff3c0',a:.5,n:16,sp:.012});
  // dãy sạp xa và cờ dây
  for(let i=0;i<7;i++){const x=i*330-60;box(x,560,270,340,i%2?'#ff9a5a':'#ffab5e',10);box(x,540,270,40,i%2?'#ff7a5c':'#fff1d0',10);for(let j=0;j<4;j++)dot(x+46+j*60,700,30,['#ff7a5c','#ffd23f','#7ecb7a','#ff9fb2'][(i+j)%4]);box(x,716,270,190,'#d9723f',6)}
  for(let i=0;i<22;i++){const x=i*96-60,y=196+46*sin((i%11)/10*PI);poly([[x-30,y],[x+30,y],[x+6*sin(s.t*3+i),y+58]],['#ff5d73','#3f7bff','#2ec4b6','#ffffff'][i%4])}
  // mái chợ
  for(let i=-3;i<15;i++)path2(()=>{g.moveTo(i*164,-160);g.lineTo(i*164+164,-160);g.lineTo(i*164+164,90);g.arc(i*164+82,90,82,0,PI)},i%2?'#fff6e0':'#ff5d5d');
  // cân: nghiêng hẳn về Mặt Trời, tay trọng lực đặt hố đen xuống thì cân bật lên rồi đứng yên
  const ng=t1<0?-.3+.02*sin(s.t*6):-.3*exp(-t1*1.5)*cos(t1*5.2),A=[cx-cos(ng)*L,cy-sin(ng)*L],B=[cx+cos(ng)*L,cy+sin(ng)*L];
  box(-400,900,W+900,440,'#b9572f');box(-400,900,W+900,30,'#f08a4a');for(let i=-1;i<11;i++)line(i*240,934,i*240-30,1290,'#933f22',7);
  softShadow(cx,905,260,22,.35);path(`M${cx-170} 900Q${cx-150} 840 ${cx-40} 832L${cx-22} ${cy}H${cx+22}L${cx+40} 832Q${cx+150} 840 ${cx+170} 900Z`,'#2f6fd6');path(`M${cx+6} ${cy}H${cx+22}L${cx+40} 832Q${cx+150} 840 ${cx+170} 900H${cx+60}Q${cx+50} 850 ${cx+14} 838Z`,'#1f4fa8');
  line(A[0],A[1],B[0],B[1],'#1b3a8a',34);line(A[0],A[1]-5,B[0],B[1]-5,'#5a9bff',16);dot(cx,cy,48,'#ffd23f');dot(cx,cy,26,'#ff8a1c');line(cx,cy,cx+ng*330,cy-130,'#c43a4a',12);dot(cx,cy-150,12,'#c43a4a');
  for(const[p,k]of[[A,0],[B,1]]){const y=p[1]+250;line(p[0],p[1],p[0]-150,y,'#1b3a8a',6);line(p[0],p[1],p[0]+150,y,'#1b3a8a',6);path2(()=>{g.moveTo(p[0]-180,y);g.quadraticCurveTo(p[0],y+110,p[0]+180,y)},'#2f6fd6');path2(()=>{g.moveTo(p[0]+20,y);g.lineTo(p[0]+180,y);g.quadraticCurveTo(p[0]+110,y+52,p[0]+40,y+56)},'#1f4fa8');box(p[0]-188,y-12,376,20,'#8fc0ff',10);
    if(!k)ngoiSao(p[0],y-168,150,{m:'vang',look:[.8,.2+ng],mood:t1>0&&t1<1?.8:nang?.4:0,smile:nang?-.1:.6,open:t1>0&&t1<.9?.5:0,t:s.t,hao:.5});
    else{const q=clamp(s.t/dat),hy=lerp(120,y-46,inCubic(q)),hx=lerp(p[0]+60,p[0],q);hoDen(hx,hy,34,{dia:0});const r=clamp((s.t-dat-.25)/.6);if(r<1)banTay(hx+8+30*r,hy-26-760*inCubic(r),.8,PI*.58+.1*sin(s.t*8)*(1-r));if(t1>0)shock(p[0],y-10,t1,{r:300,c:'#ffffff',w:22})}}
  if(nang)tag(cx,770,'NẶNG BAO NHIÊU?',{p:min(nang,s.off('cách bao xa',.3,.35)),size:56,b:'#c4243f'});
  // thước dây kéo tới Trái Đất, Tẩy cầm hộp thước
  const ex=1640+18*elastic(clamp(s.hit('cách bao xa')*1.4-.5)),ey=560,mx=B[0]+260,my=B[1]+206;traiDat(ex,ey,140,{look:[-.9,xa>0?.1:0],smile:.8,mood:xa>0&&xa<1?.8:0,open:xa>.3&&xa<1?.5:0,spin:.2});
  for(let i=0;i<2;i++){const q=i*4;box(mx-104+q,my+274+i*0,190-q*2,110,i?'#d98a48':'#a4551f',8)}for(let i=0;i<3;i++)box(mx-92,my+284+i*32,166,22,'#f0a860',5);tay(mx-14,my+172,.86,{look:[xa>0?.8:-.5,-.5],lh:[-128,40],rh:[16,-150],smile:.8,buoc:0});
  if(xa>0){const u=lerp(mx,ex-150,xa);line(mx,my,u,my,'#ffd23f',36);line(mx,my+13,u,my+13,'#e09d1c',10);for(let i=0;i<16;i++){const x=mx+20+i*26;if(x<u-10)line(x,my-17,x,my-(i%4?6:-4),'#5a2a12',5)}box(u-6,my-28,18,56,'#8a94b8',4);tag(1440,356,'CÁCH BAO XA?',{p:s.on('cách bao xa',.4,.1),size:56,b:'#1f4fa8'})}
  box(mx-60,my-50,96,100,'#c4243f',22);dot(mx-12,my,26,'#fff1d6');
  gioTraiCay(150,1000,1.25,['#ff5d73','#ff9a3d','#ffd23f']);gioTraiCay(1790,1020,1.3,['#7bd84a','#35d6a8','#ffd23f']);done()},

'cung-luc'(s){bg('#032b45','#065a78','#0fa08f');nebula(['#0fb8a0','#0a5cb8','#19d3c5'],{seed:5,a:.4});stars({n:90,seed:9});const A=s.at('khí nóng'),B=s.at('là đá'),C=s.at('khối tối đen'),pt=1+.0*s.t,ch=luoi({khoi:[{x:0,z:0,m:2.9,w:1.15}],y0:-30,cao:4.5,xa:10.6,f:1230,c1:'#7dffe0',c2:'#1f9fd0',rot:.12+.1*s.p,nx:13,w:4});
  const keo=s.on('cùng một lực',.4,.1),cg=ch(0,0,1.25),ea=s.t*.85+.9,er=4.7,EP=[cos(ea)*er,sin(ea)*er*.95],pe=ch(EP[0],EP[1],.42),sau=sin(ea+.12)<0;
  // quỹ đạo trên lưới
  g.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,p=ch(cos(a)*er,sin(a)*er*.95,.06);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen('#ffe88f',7);
  const R=118,sc=k=>outBack(clamp(k)),v1=s.t<B-.15,v2=!v1&&s.t<C-.15,kk=v1?sc(s.t/.5+.3):v2?sc((s.t-B+.15)/.4):sc((s.t-C+.15)/.4),ve=()=>{if(v1)ngoiSao(cg[0],cg[1]-20,R*kk,{m:'cam',mat:0,t:s.t});else if(v2)rock(cg[0],cg[1]-10,R*1.05*kk,{c:'#a98a76',seed:5,rot:s.t*.2});else{hoDen(cg[0],cg[1]+20,46*kk,{dia:0})}for(const q of[B,C])puff(cg[0],cg[1],s.t-q+.15,{r:230,c:'#d6fff2',seed:q,dur:.6})};
  const td=()=>{traiDat(pe[0],pe[1]-20,72*pe[2]/1.15,{look:[cg[0]>pe[0]?.9:-.9,0],smile:.8,spin:s.t*.3});if(keo){const a=atan2(cg[1]-pe[1],cg[0]-pe[0]),r=96*pe[2]/1.15,L=110+16*sin(s.t*6);arrow(pe[0]+cos(a)*r,pe[1]-20+sin(a)*r,pe[0]+cos(a)*(r+L),pe[1]-20+sin(a)*(r+L),'#ff5d73',18,keo)}};
  if(sau){td();ve()}else{ve();td()}
  const d=s.on('Cùng khối lượng',.4),e=s.on('cùng khoảng cách',.4);if(d)tag(430,150,'CÙNG KHỐI LƯỢNG',{p:d,size:48,b:'#0b3b6e'});if(e)tag(1480,150,'CÙNG KHOẢNG CÁCH',{p:e,size:48,b:'#0b3b6e'});vignette(.3,'#021a30')},

'mo-to-bay'(s){bg('#3a0d3f');const cx=960,cy=560;for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU;poly([[cx,cy],[cx+cos(a)*1500,cy+sin(a)*1500],[cx+cos(b)*1500,cy+sin(b)*1500]],i%2?'#ff4f5e':'#ffe2a8')}g.save();fade(.35);dot(cx,cy,1400,rgrad(cx,cy,500,1300,'#3a0d3f00','#3a0d3f'));g.restore();
  // khán giả quanh miệng thùng, xoay đầu theo xe
  const w=2.5,ang=-s.t*w+2.4,roi=clamp((s.t-s.at('dừng lại')+.3)/1.25);for(let i=0;i<22;i++){const a=(i+.5)/22*TAU,x=cx+cos(a)*612,y=cy+sin(a)*560,f=FOLK[i%5];const ne=.5+.5*cos(a-ang);at(x,y-10*ne*abs(sin(s.t*8+i)));dot(0,58,58,f.top);oval(0,0,46,45,f.hair);oval(0,9,39,37,f.skin);const la=atan2(cy+430*sin(ang)-y,cx+430*cos(ang)-x);eyes(0,6,8,{gap:3.4,look:[cos(la),sin(la)],shut:blink(s.t,i)});mouth(0,24,16,{smile:.8,open:ne>.7?.6:0});done()}
  // thùng gỗ
  dot(cx+10,cy+14,520,'#1c0626');dot(cx,cy,512,'#7a3b1c');for(let i=0;i<48;i++){const a=i/48*TAU,b=(i+1)/48*TAU;path2(()=>{g.arc(cx,cy,500,a,b);g.arc(cx,cy,196,b,a,true);g.closePath()},i%2?'#d98a48':'#c97838')}g.save();fade(.32);dot(cx,cy,500,rgrad(cx,cy,190,500,'#3a0d1f','#3a0d1f00'));g.restore();ring(cx,cy,506,'#ffd23f',18);for(const r of[300,400])ring(cx,cy,r,'#a4551f',6);ring(cx,cy,452,'#ffffffaa',7);
  dot(cx,cy,196,'#f7c56b');ring(cx,cy,196,'#8f4a22',14);sao5(cx,cy,120,'#ff5d5d');hoDen(cx,cy,52,{dia:0});
  const xe=(a,r,sp,c,ai,ro=0)=>{const x=cx+cos(a)*r,y=cy+sin(a)*r;at(x,y,a-PI/2+ro,1.28);at(0,86,0,-1,1);xeMay(0,0,1,{c,t:s.t*sp,v:1});done();at(0,40);ai();done();done()};
  for(let i=1;i<9;i++){g.save();fade(.35*(1-i/9));const a=ang+i*.075;ring(cx,cy,418,'#ffffff',44*(1-i/10),a,a+.08);g.restore()}
  xe(ang,398,1,'#2f7dff',()=>dom(0,-86,.82,{fly:0,dir:-1,lh:[60,28],rh:[72,20],look:[.7,0],smile:1,open:.4,glow:.9,shut:0,hat(){path('M-86-62C-90-150 90-150 86-62Z','#ff4f5e');box(-90,-74,186,18,'#ffffff',9)}}));
  // Tẩy đi chậm rồi tuột vào giữa
  const a2=ang+PI-1.0*roi*roi+(-0)*w,r2=lerp(398,150,pow(roi,1.7));xe(a2,r2,1-roi,'#38c172',()=>tay(0,-64,.62,{chan:0,dir:-1,lh:[60,54],rh:[120,30],mood:roi>0?1:-.5,smile:roi>.1?-.6:.6,open:roi>.1?.6:0,look:[roi>.1?0:.7,0]}),.5*sin(roi*14)*roi);
  if(roi>=1)for(let i=0;i<5;i++)spark(cx+cos(s.t*4+i*1.26)*150,cy-20+sin(s.t*4+i*1.26)*70,20,'#ffe88f');puff(cx+cos(a2)*150,cy+sin(a2)*150,s.t-s.at('dừng lại')-.9,{r:150,c:'#ffe6c0'})}
});
