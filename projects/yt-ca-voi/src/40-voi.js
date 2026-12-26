// ===== CHƯƠNG 5: LỜI KHAI CỦA VOI (thảo nguyên cam – ngọc, rồi nhân tế bào tím)
function mic(x,y,h=300,s=1){at(x,y,0,s);oval(0,0,70,16,'#23203a');line(0,-4,0,-h,'#3b3a5c',11);line(0,-h,-34,-h-34,'#3b3a5c',10);at(-46,-h-48,-.7);box(-24,-46,48,74,'#8a93ad',24);for(let i=0;i<4;i++)line(-20,-34+i*14,20,-34+i*14,'#5b6484',3);box(-22,22,44,14,'#ffd24a',4);done();done()}
const voiNho=i=>layer('voinho'+i,360,300,()=>voi(150,280,.46,{t:i*1.3+1,c:['#7d9bc4','#8fabd0','#6f8cb6'][i],nga:1}));
const veVoiNho=(x,y,w,i=0,dir=1)=>{g.save();g.translate(x,y);g.scale(dir*w/360,w/360);g.drawImage(voiNho(i%3),-180,-284);g.restore()};
function thaoNguyen(o={}){const {c=['#ff8a5c','#ffb870','#ffe2a0'],dat='#e8a94a',dat2='#c98a3a',mt=[1480,300]}=o;bg(...c);if(mt){glow(mt[0],mt[1],520,'#fff3c4',.6);dot(mt[0],mt[1],150,'#fff1c4')}clouds(5,{y0:90,y1:300,c:'#ffe9cf',seed:22,s:.8,a:.8});peaks(560,'#d98a6a',{n:5,h:170,snow:null,seed:3,sh:'#c47558'});box(-W,540,W*3,900,dat);hills(600,dat,{seed:5,amp:16})}
function keo(x,y,s,c='#5f9a48'){at(x,y,0,s);line(0,0,8,-190,'#6b4326',22);line(4,-110,70,-190,'#6b4326',14);oval(0,-214,190,42,dark(c,.15));oval(10,-226,170,34,c);oval(80,-250,130,34,lite(c,.12));done()}
const hoaTrang=(x,y,s)=>{at(x,y,0,s);line(0,0,0,26,'#4f8c5a',4);for(let i=0;i<5;i++){const a=i/5*TAU;dot(cos(a)*8,sin(a)*8,7,'#ffffff')}dot(0,0,5,'#ffd24a');done()};
// nền trong nhân tế bào: kệ sách tím, sàn bóng
function nenNhan(o={}){const {c=['#2b1670','#5a3fc0','#a383f2'],x=0}=o;bg(...c);glow(960,380,900,'#ffd98a',.4);for(let i=0;i<9;i++){const X=-100+((i*260-x)%2340+2340)%2340;box(X,60,190,760,i%2?'#4a31a6':'#3d2790',12);for(let r=0;r<6;r++){box(X+14,84+r*120,162,98,'#241062',5);for(let b=0;b<8;b++)if(rand(i*31+r*7+b)<.85){const h=54+34*rand(i+b*3+r);box(X+20+b*19,180+r*120-h,15,h,['#ff8fa0','#ffd24a','#2fd0c0','#c3aaff'][floor(rand(r*3+i*5+b)*4)],2)}}}
  for(let i=0;i<4;i++){g.beginPath();g.ellipse(960,120,1200-i*120,260-i*40,0,PI,TAU);pen(i%2?'#7c61e6':'#5a3fc0',22)}box(-W,800,W*3,600,'#38207f');box(-W,800,W*3,16,'#7c61e6')}
function coStop(){line(0,20,0,-70,'#fff',10);dot(0,-110,54,'#fff');dot(0,-110,46,SH.d);box(-30,-119,60,18,'#fff',5)}
// người gác ghép từ hai nửa: nửa cha, nửa mẹ. h = khoảng hở
function gacDoi(x,y,s,h,o={}){for(const d of[-1,1]){g.save();g.translate(d*h,0);clip(()=>d<0?g.rect(x-200*s,y-200*s,200*s,400*s):g.rect(x,y-200*s,200*s,400*s),()=>nguoiGac(x,y,s,{...o,c:d<0?'#2fb7a8':'#ff9f43'}));g.restore()}}
KZ.enter({'gap-voi':{type:'wipe',dir:'left',len:.6},'nguoi-gac':{type:'cut'},'hai-muoi-bo':{type:'push',dir:'left',len:.55},'chieu-xa':{type:'flash',len:.35,c:'#eafcff'},'gen-song-lai':{type:'iris',x:960,y:560,len:.6},'to-giay-roi':{type:'wipe',dir:'right',len:.55},'khong-mien-nhiem':{type:'cut'}});
KZ.film({
'gap-voi'(s){                                    // voi bước lên bục nhân chứng; máy bay lên thấy đúng 644 con
  const h=s.at('hồ sơ'),k=smooth((s.t-h+.7)/1.5),nói=s.t>s.at('voi')-.3&&s.t<h-.6||s.t>s.at('đủ để'),b=s.at('voi');thaoNguyen({mt:[1540,250]});
  const [jx,jy]=shake(10*exp(-abs(s.t-b)*5));camera(960+jx,540+jy,1);
  if(k<1){g.save();fade(1-k);for(let i=0;i<4;i++)keo(120+i*560,610+20*(i%2),.7+.1*i);for(let i=0;i<7;i++)veVoiNho(((i*330+s.t*34)%2500)-260,690+30*(i%3),330+40*(i%3),i);g.restore()}
  // 28 × 23 = 644 con
  if(k>0){g.fillStyle='#e8a94a';const top=lerp(620,250,k);g.fillRect(-60,top,W+120,H);box(-60,top,W+120,8,'#f7cf86');const vao=(s.t-h+.5)/1.5;for(let r=0;r<23;r++){const u=r/22,y=lerp(top+30,1010,pow(u,1.35)),w=lerp(40,88,u),sp=lerp(56,82,u);for(let q=0;q<28;q++){const p=outBack((vao-u*.55-.25*rand(r*28+q))/.3);if(p>0)veVoiNho(960+(q-13.5)*sp+(r%2?sp/2:0)-sp/4,y+3*sin(s.t*4+q+r),w*p,r+q,q%5===2?-1:1)}}}
  const x=lerp(-300,560,outCubic(s.t/1.3))-k*160,y=1075+k*70,sc=lerp(1.62,1.32,k),noi=nói?1:0;
  if(k<.99){at(1650,1010,0,1-k*.999);box(-230,-60,460,200,PT.go2,10);box(-250,-84,500,34,PT.go,8);box(-160,-26,320,70,'#ffe0a0',6);text(0,10,'NHÂN CHỨNG 1',38,{c:'#6b4320',w:900,qa:k<=0&&s.t>.7});done()}
  g.save();voi(x,y,sc,{pose:s.t<1.3?'walk':'stand',sp:1.1,look:[.7,-.05],voi:[300+14*sin(s.t*2),60+20*sin(s.t*5)*noi],tai:.14*sin(s.t*3),open:noi*(.3+.5*abs(sin(s.t*8))),smile:.8});g.restore();mic(x+(236+330)*sc,y-10,lerp(450,360,k),sc*.8);
  tag(1430,150,'644 CON',{p:s.on('sáu trăm bốn mươi bốn',.5),size:104,b:'#0f6f6a'});grass(1090,'#b8792c',{h:80,n:60});done()},
'nam-phan-tram'(s){                              // hai bờ sông, mỗi bờ đúng 100; ai đã mất thì mờ đi, để lại bông hoa trắng
  const a=s.at('năm phần trăm'),b=s.at('mười một'),c=s.at('hai mươi lăm');bg('#4a3a8f','#c46a8f','#ffb08a');dot(960,360,130,'#ffe9c4');glow(960,360,480,'#ffe0b0',.6);clouds(5,{y0:60,y1:230,c:'#f0a6b8',a:.7,seed:31});peaks(430,'#7a4f95',{n:6,h:150,snow:null,seed:9,sh:'#65407f'});
  const qua=smooth((s.t-s.at('Ở người')+.4)/.9),rg=smooth((s.t-c+.3)/1);camera(lerp(lerp(640,1290,qua),960,rg),lerp(620,540,rg),lerp(1.42,1,rg));
  box(-200,420,2400,800,'#5f9a86');poly([[900,420],[1020,420],[1200,1140],[720,1140]],'#3fa9c9');poly([[930,420],[960,420],[930,1140],[800,1140]],'#8fdbe6');for(let i=0;i<9;i++){const y=440+frac(rand(i)+s.t*.07)*660,w=20+(y-420)*.22;box(960-w/2+20*sin(i*2),y,w,5,'#ffffff66',3)}
  for(const d of[-1,1])for(let i=0;i<5;i++)oval(960+d*(560+i*20),500+i*140,520,40,'#6fae92');
  for(let i=0;i<100;i++){const r=floor(i/10),q=i%10,y=505+r*57;
    const X=lerp(70,40,r/9)+q*lerp(82,80,r/9)+(r%2?22:0),bi=[23,41,57,78,86].indexOf(i),k=bi<0?0:smooth((s.t-a-.12*bi)/.5);g.save();fade(1-.78*k);veVoiNho(X,y+3*sin(s.t*3+i),66,i);g.restore();if(k>0){g.save();fade(k);dot(X,y-30,34,'#ffffff44');g.restore();hoaTrang(X,y-34,1.35*outBack(k))}
    const j=(i*37+11)%100,U=lerp(1100,1130,r/9)+q*80+(r%2?22:0),k2=j<11?smooth((s.t-b-.05*j)/.4):j<25?smooth((s.t-c-.05*(j-11))/.4)*.62:0;g.save();fade(1-.8*k2);nguoiTi(U,y+2*sin(s.t*3+i),1.45,i,{});g.restore();if(k2>0){g.save();fade(j<11?1:.8);hoaTrang(U,y-34,1.35*outBack(k2/(j<11?1:.62)));g.restore()}}
  tag(430,350,"≈ 5%",{p:s.on('năm phần trăm',.45),size:96,b:'#2f6f9c'});tag(1500,350,"11–25%",{p:s.on('mười một',.45),size:96,b:'#9c3f6a',r:.03});done()},
'nguoi-gac'(s){
  const vao=s.at('Trong nhân tế bào')-.25,hong=s.at('Thấy DNA'),sua=s.at('dừng lại sửa'),huy=s.at('Sửa không nổi'),no=s.at('tự hủy');
  if(s.t<vao){thaoNguyen({c:['#2f9f98','#7fd3b8','#ffe2a0'],mt:[340,260]});camera(lerp(940,1010,s.t/vao),540,lerp(1,1.12,s.t/vao));for(let i=0;i<3;i++)keo(1500+i*230,640,.8);grass(700,'#c98a3a',{h:50});voi(300,1560,2.5,{look:[.8,.1],voi:[330,190+10*sin(s.t*4)],open:.25+.5*abs(sin(s.t*7)),tai:.2*sin(s.t*3.4),smile:.9});mic(1720,1130,430,1.25);for(let i=0;i<3;i++){const k=frac(s.t*.9+i/3);g.save();fade(1-k);ring(1570,520,40+k*200,'#ffffff',9,-1,1);g.restore()}done();return}
  // hành lang nhân tế bào: DNA chạy trên giá, người gác đứng trước
  const chay=s.t<hong+.3?s.t:hong+.3,w1=clamp((s.t-hong)/.4),fix=smooth((s.t-sua+.1)/.7),h2=smooth((s.t-huy)/.35),sap=s.t-no,rung=bump(s.t,huy,huy+.2,no,no+.3);
  const [jx,jy]=shake(8*rung);camera(960+jx,540+jy,lerp(1.12,1,smooth((s.t-vao)/1.2)));nenNhan({x:chay*150});
  if(h2>0){g.save();fade(.45*h2);bg(SH.d);g.restore()}
  const dn=(x0)=>dna(x0,330,x0+2500,330,{r:112,n:46,w:24,tw:4,t:0,ph:chay*.9,sai:-1});const X0=-300-(chay*150)%200;dn(X0);
  for(let i=0;i<8;i++){const x=((i*330-chay*150)%2640+2640)%2640-300;line(x,460,x,800,'#7c61e6',16);oval(x,466,34,14,'#ffd24a')}
  // chỗ gãy
  if(w1>0){const bx=lerp(1700,1240,outCubic(w1)),mo=(1-fix)+h2;clip(()=>g.rect(bx-46*min(1,mo),180,92*min(1,mo),300),()=>nenNhan({x:chay*150}));if(mo>.1)for(const d of[-1,1])for(const y of[232,424]){poly([[bx+d*46,y-16],[bx+d*18,y+4*d],[bx+d*46,y+16]],'#ffe27a')}const f=.5+.5*sin(s.t*16);if(mo>.1){glow(bx,330,230,SH.c,.8*f);ring(bx,330,160,alpha('#ffffff',.8*f),9)}
    if(fix>0&&h2<=0){const w=s.t-sua;for(const d of[-1,1])if(w<1.3)tbTho(bx+d*210,480,1.5,d,w);for(let i=0;i<8;i++)if(w<1.1)spark(bx+90*(rand(i+floor(s.t*20))-.5),232+200*rand(i*3+floor(s.t*20)),16,'#fff2a0')}}
  const gx=lerp(520,720,smooth((s.t-hong+.2)/.7)),gy=770;
  nguoiGac(gx,gy,2.5,{look:[s.t>hong-.2?.9:.4,s.t>hong-.2?-.6:.1],mood:s.t>hong?-.6:0,open:s.t>hong&&s.t<hong+.8?1:0,rh:h2>0?[118,-10+46*smooth((s.t-no+.25)/.25)]:[s.t>hong?96:74,s.t>hong?-60:30],hold(){if(s.t>hong&&h2<=0){g.scale(.9,.9);coStop()}},lh:s.t>hong&&s.t<hong+.8?[-10,8]:[-74,30]});
  if(h2>0){at(gx+300,gy+150,0,1.5*outBack(h2));box(-70,-10,140,60,'#23203a',10);const a=lerp(-.9,.9,smooth((s.t-no+.25)/.25));line(0,0,sin(a)*110,-cos(a)*110,'#cfd6e4',16);dot(sin(a)*110,-cos(a)*110,24,SH.c);done()}
  // tự hủy: đèn tắt dần từng khoang, túi nhỏ bay lên
  if(sap>.1){g.save();fade(.55*smooth((sap-.1)/.5));bg('#1b0e4a');g.restore();for(let i=0;i<26;i++){const k=clamp((sap-.15-.02*i)/1.4);if(k>0&&k<1){const x=300+rand(i)*1400,y=lerp(700,120,k)+90*rand(i*3);g.save();fade(1-k);dot(x,y,34+30*rand(i*5),'#c3aaff');shine(x,y,34+30*rand(i*5),.7);g.restore()}}}
  tag(1450,900,'GEN TP53',{p:s.on('tê pê năm mươi ba',.45),size:70,b:'#12505c'});
  done()},
'hai-muoi-bo'(s){
  const v=s.at('Voi châu Phi'),k=inOut((s.t-v+.35)/.9),gh=smooth((s.t-s.at('nửa từ mẹ')+.1)/.45),x=k*W;
  g.save();g.translate(-x,0);
  g.fillStyle=vgrad(0,H,'#ff9a6b','#ffcf8a','#fff0c0');g.fillRect(-20,0,W+40,H);for(let i=0;i<5;i++)cloud(150+i*420,140+60*(i%2),.8,'#fff3dc');for(let i=0;i<8;i++)box(i*260-60,520-60*(i%3),220,500,i%2?'#e8747a':'#f29a5c',10);box(-20,860,W+40,240,'#c9608a');box(-20,860,W+40,18,'#ffb08f');
  thuVien(960,690,1.0,{sang:.7});box(1330,560,18,330,'#6b4320');box(1240,520,200,110,'#fff6dd',10);folk(1,1340,615,.3,{bun:false});
  const hh=lerp(lerp(620,190,smooth((s.t-s.at('một bộ'))/.7)),0,gh);gacDoi(960,800,2.1,hh,{look:[0,.1],open:gh>.9?.4:0,smile:1});if(gh>.95)burst(960,790,s.t-s.at('nửa từ mẹ')-.35,{c:['#fff','#ffd24a'],r:300,n:18});
  // cổng của voi: 20 người gác trên bậc thềm (4 hàng × 5)
  g.translate(W,0);g.fillStyle=vgrad(0,H,'#0f7f8c','#38cfc0','#d6f5b0');g.fillRect(-20,0,W+60,H);for(let i=0;i<3;i++)cloud(200+i*760,110,.8,'#e6fff0');keo(130,860,1.5);keo(1800,850,1.4);thuVien(960,470,1.34,{sang:.8});for(let r=0;r<4;r++){const y=700+r*100;box(-20,y,W+60,130,['#e7c98e','#d9b676','#cba463','#bb9250'][r]);box(-20,y,W+60,12,'#fff0c8')}
  const vv=s.at('hai mươi bộ');for(let r=0;r<4;r++)for(let q=0;q<5;q++){const i=r*5+q,p=clamp((s.t-v-.25-i*.045)/.4),n=max(0,s.t-vv),hop=abs(sin(clamp((n-.05*q)/.35)*PI))*36;if(p<=0)continue;gacDoi(960+(q-2)*(250+r*34)+(r%2?50:-50),lerp(-200,622+r*112,outCubic(p))-hop,.92+.1*r,0,{seed:i,look:[.3*sin(s.t+i),0],rh:n>0?[62,-96]:undefined,open:n>0?.5:0})}
  tag(960,96,'≥ 20 BỘ',{p:s.on('hai mươi bộ',.45),size:104,b:'#d63a4e'});g.restore()},
'chieu-xa'(s){                                   // hai đĩa, mỗi đĩa 28 tế bào; voi vỡ 4, người vỡ 2 (14,6% và 7,2%)
  const x=s.at('chiếu xạ'),h=s.at('tế bào voi'),gp=s.at('gấp đôi');bg('#0f3a5c','#17607f','#2fa3a8');for(let i=0;i<8;i++)box(i*260-40,0,130,700,'#ffffff08');for(let i=0;i<2;i++){box(60+i*1420,120,380,16,'#7fd3e0');for(let j=0;j<6;j++){const X=80+i*1420+j*60;box(X,60-10*(j%2),34,60+10*(j%2),['#ff8fa0','#ffd24a','#38cfc0'][j%3],8);box(X+8,40-10*(j%2),18,22,'#eafcff',4)}}
  camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(s.t/2)));box(-60,860,W+120,400,'#d6e6ea');box(-60,860,W+120,24,'#ffffff');
  const bat=smooth((s.t-x+.25)/.3)*(1-smooth((s.t-h-.2)/.5)),rung=bat*4;
  for(const[cx,n,k0,id]of[[500,4,0,'voi'],[1420,2,50,'nguoi']]){
    // đèn chiếu
    line(cx,-40,cx,90,'#4a5a7a',26);path(`M${cx-120} 200Q${cx-110} 80 ${cx} 80Q${cx+110} 80 ${cx+120} 200Z`,'#ffd24a');box(cx-128,196,256,22,'#c98613',6);dot(cx,140,30,'#23203a');for(let i=0;i<3;i++){const a=-PI/2+i*TAU/3;poly([[cx,140],[cx+cos(a-.4)*28,140+sin(a-.4)*28],[cx+cos(a+.4)*28,140+sin(a+.4)*28]],'#ffd24a')}
    if(bat>0){g.save();fade(.55*bat);poly([[cx-110,218],[cx+110,218],[cx+370,820],[cx-370,820]],vgrad(218,820,'#f6ff9a','#9affc6'));g.restore();for(let i=0;i<6;i++){const u=frac(s.t*2+i/6);g.save();fade(bat*(1-u));g.beginPath();for(let j=0;j<=8;j++){const X=cx-230+i*92+(j%2?9:-9),Y=230+u*380+j*14;j?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#ffffff',5);g.restore()}}
    // đĩa petri nhìn chếch
    oval(cx,800,440,150,'#00000030');oval(cx,770,430,176,'#bfe6ee');oval(cx,752,430,176,'#eafcff');oval(cx,752,404,158,id==='voi'?'#ffd9b0':'#ffc6d0');
    for(let i=0;i<28;i++){const r=[5,6,6,6,5],row=[0,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,4,4][i],st=[0,5,11,17,23][row],q=i-st,m=r[row],X=cx+(q-(m-1)/2)*118*(row===2?1.08:1)*.98+rung*sin(s.t*40+i),Y=640+row*56+rung*cos(s.t*37+i),vo=(id==='voi'?[7,13,20,25]:[9,19]).indexOf(i),t0=vo<0?99:(id==='voi'?h+.35+vo*.22:h+.9+vo*.5),u=s.t-t0;
      if(u<.18)tbHien(X,Y,40*(1+.35*clamp(u/.18)),{seed:i+k0,k:id==='voi'?'ngoc':'hong',look:[0,bat>0?-.8:.1],mood:bat>0?1:0,smile:bat>0?-.2:.7,open:bat*.4});else if(u<1.6){for(let j=0;j<7;j++){const a=j/7*TAU,d=20+70*outCubic(u/1.2);g.save();fade(1-u/1.6);dot(X+cos(a)*d,Y+sin(a)*d*.6-u*60,13-4*u,id==='voi'?'#8ff0e4':'#ffd0d8');g.restore()}burst(X,Y,u-.18,{r:110,n:12,size:10,dur:.5,c:['#fff','#ffd24a']})}if(u>.6){g.save();fade(.7*smooth((u-.6)/.4));ring(X,Y,30,id==='voi'?'#c97f3f':'#c95f7f',5);g.restore()}}
    g.beginPath();g.ellipse(cx,752,430,176,0,0,TAU);pen('#ffffff',10)}
  // ai là ai: tượng voi và người đứng cạnh đĩa
  voi(130,1020,.42,{look:[.8,-.3]});folk(1,1850,1020,.86,{dir:-1,look:[.6,-.2],bun:false,mood:.4});
  const g1=s.on('gấp đôi',.4);tag(960,470,'× 2',{p:g1,size:130,b:'#d63a4e'});if(g1>0)arrow(880,560,760,640,'#ffd24a',18,g1);done()},
'tha-mat'(s){                                    // ca làm: tế bào đội mũ khiêng dầm; một người xin nghỉ, người khác thế chỗ
  const a=s.at('thà mất'),c=s.at('thiếu gì'),doi=smooth((s.t-a+.5)/.6),tan=clamp((s.t-a-.35)/1.7),moi=outBack((s.t-c+.75)/.7);bg('#ff9f7a','#ffc98f','#fff0c4');for(let i=0;i<7;i++){const x=i*310-40;box(x,300-50*(i%3),230,700,['#f0808a','#e8a05a','#f29a7c'][i%3],10);for(let r=0;r<6;r++)for(let q=0;q<3;q++)box(x+30+q*64,340-50*(i%3)+r*80,40,46,'#ffe9b8',8)}
  camera(960,lerp(500,540,smooth(s.t/2)),lerp(1.16,1,smooth(s.t/2.4)));
  // giàn giáo + cần cẩu
  for(let i=0;i<9;i++){line(i*250-40,940,i*250-40,250,'#c9608a',12);line(i*250-40,250,i*250+210,480,'#c9608a66',8)}line(-60,250,2000,250,'#c9608a',14);box(-60,930,W+120,300,'#7a4a78');box(-60,930,W+120,20,'#c98ab8');for(let i=0;i<14;i++)poly([[i*150-40,950],[i*150+30,950],[i*150-10,1000],[i*150-80,1000]],'#ffd24a');
  const nhip=12*sin(s.t*5.2),mu=(x,y,r)=>{at(x,y,r,1.25);path('M-70 6C-66-66 66-66 70 6Z','#ffd24a');path('M10-48C46-44 66-26 70 6H36C36-16 26-34 10-48Z','#e0a020');box(-86,0,172,15,'#e0a020',7);box(-9,-56,18,58,'#fff0a8',6);done()};
  // dầm thép họ đang khiêng
  box(-100,318+nhip*.4,W+200,64,'#4a5a9c',6);box(-100,318+nhip*.4,W+200,14,'#7f93d6',4);for(let i=0;i<20;i++)dot(-60+i*110,352+nhip*.4,8,'#2b3570');
  for(let i=0;i<6;i++){const x=60+i*360,y=690+nhip*.4*(i%2?1:.6);if(i===3)continue;const giup=(i===2||i===4)?bump(s.t,a+.3,a+.7,c-.2,c+.3):0,kk=['lam','ngoc','vang','hong','ngoc','lam'][i];
    for(const d of[-1,1])limb(x+d*110,y-60,x+d*(120+(i===2&&d>0||i===4&&d<0?120*giup:0)),390+nhip*.4,170,170,d,dark(TB[kk].c,.15),34);for(const d of[-1,1])line(x+d*52,y+120,x+d*56,936,dark(TB[kk].c,.25),34);
    tbHien(x,y,142,{seed:i+3,k:kk,look:[giup>0?(i===2?.9:-.9):.4*sin(s.t+i),giup>0?.1:-.4],smile:.7,mood:giup>0?.6:0,t:T*.5});mu(x,y-124,.04*sin(s.t*3+i))}
  // tế bào ở giữa: chớm hỏng, cởi mũ, tự gói mình thành túi nhỏ
  const X=1140,Y=690;if(tan<1){if(tan<=.18){for(const d of[-1,1]){line(X+d*52,Y+120,X+d*56,936,'#b5566a',34)}for(const d of[-1,1])limb(X+d*110,Y-60,lerp(X+d*120,X+d*150,doi),lerp(390,Y-150,doi)+(d>0?20*sin(s.t*12)*doi:0),170,170,d,'#b5566a',34);at(X,Y,0,1-tan*.8);keNoiLoan(0,0,142,{k:.45*doi,gai:.3,tua:0,cuoi:0,look:[.2,.1]});mouth(0,42,50,{smile:.6});done();if(doi<1)mu(X,Y-124-doi*0,0)}
    else for(let i=0;i<13;i++){const k=clamp((tan-.18-.02*i)/.7),aa=i/13*TAU,R=40+90*k;g.save();fade(1-pow(k,3));const bx=X+cos(aa)*R*(.5+.5*rand(i+2))+40*sin(k*5+i),by=Y+sin(aa)*R*.7-k*620;dot(bx,by,48-18*k*rand(i),['#ff9f8a','#ffc3b0','#8f9ae0'][i%3]);shine(bx,by,48-18*k,.8);g.restore()}}
  // mũ bay lên rồi rơi xuống người mới
  if(doi>=1||tan>.0){const f=clamp((s.t-a-.1)/(c-a+.1)),my=Y-124-sin(f*PI)*300;if(doi>=1)mu(X,moi>0?Y-124:my,f*TAU)}
  if(moi>0){const x=lerp(1500,X,min(1,moi));for(const d of[-1,1])line(x+d*52,Y+120,x+d*56,936,'#1c9d92',34);for(const d of[-1,1])limb(x+d*110,Y-60,x+d*120,lerp(Y+60,390+nhip*.4,clamp(moi)),170,170,d,'#2fb0a4',34);tbHien(x,Y,142*min(1,.6+.4*moi),{seed:21,k:'ngoc',look:[0,-.5],open:.4,smile:1});if(doi>=1)mu(x,Y-124,.05*sin(s.t*5))}
  done()},
'gen-song-lai'(s){
  const hd=s.at('bỗng hoạt động'),l=s.at('ra lệnh'),nm=s.at('nhà máy')-.7,ks=s.at('kéo sập'),day=outBack((s.t-hd+.15)/.8);
  if(s.t<nm){// nghĩa địa gen trong nhân
    bg('#0f1f4f','#1f4f6f','#3fa38f');dot(1500,230,120,'#e8ffd0');glow(1500,230,420,'#c8ffb0',.5);for(let i=0;i<5;i++)cloud(((i*460+s.t*20)%2400)-200,200+70*(i%2),.8,'#2f5f7f');hills(700,'#163f57',{seed:8,amp:50});camera(lerp(1000,960,s.t/3),540,lerp(1.16,1,smooth(s.t/2.4)));
    for(let i=0;i<4;i++){const x=80+i*560;line(x,760,x+20,430,'#0c2a40',26);for(let j=0;j<4;j++)line(x+8+j*3,600-j*46,x+(j%2?-90:110),520-j*60,'#0c2a40',12)}hills(830,'#1f5f57',{seed:14,amp:26});box(-60,850,W+120,400,'#1f5f57');grass(860,'#2f8070',{h:60});
    const bia=(x,y,sc,r)=>{at(x,y,r,sc);khoi('M-100 0V-170Q-100-260 0-260Q100-260 100-170V0Z','#8fa3b8',{dx:-9,dy:-9,sh:'#5f738c'});g.save();fade(.85);dna(-54,-150,54,-150,{r:26,n:8,w:7,tw:.8,t:0,a:'#5f738c',b:'#5f738c'});g.restore();box(-60,-90,120,9,'#5f738c',4);box(-40,-66,80,9,'#5f738c',4);oval(0,4,140,22,'#17483f');done()};
    bia(230,900,.8,-.08);bia(560,880,.7,.06);bia(1690,900,.85,.07);bia(1400,870,.62,-.05);
    // gen LIF6: cuộn giấy DNA rách, trồi lên, chỉnh cổ áo
    const r0=rand(floor(s.t*18))*6*(s.t<hd?smooth((s.t-hd+1.2)/.8):0);bia(960+r0,900,1.25,-.02-.22*clamp(day));
    if(day>0){const y=lerp(1180,700,day);clip(()=>g.rect(0,-200,W,1100),()=>genLIF(1130,y,1.5,{t:s.t,rh:[86,-20+10*sin(s.t*9)],lh:[-20,-30],look:[s.t>l-.8?-.9:.2,0],open:.3}));for(let i=0;i<9;i++){const u=s.t-hd;const k=clamp(u/.9);if(k<1){dot(1130+(i-4)*40*(1+k),890-220*sin(k*PI)*(.4+.6*rand(i)),13+8*rand(i),'#2f8070')}}oval(1130,896,190,26,'#17483f')}
    const gx=lerp(-260,430,smooth((s.t-l+1.2)/.8));if(gx>-200){nguoiGac(gx,770,1.7,{look:[.9,0],open:s.t>l-.2?1:0,mood:-.3,rh:[104,-10],hold(){line(0,0,60,-6,'#ffd24a',12)}});for(let i=0;i<3;i++){const k=(s.t-l+.1)-i*.16;if(k>0&&k<.8){g.save();fade(1-k/.8);ring(gx+190,750,40+k*260,'#fff2a0',10,-.6,.6);g.restore()}}}
    for(let i=0;i<4;i++){g.save();fade(.22);oval(((i*620+s.t*50)%2700)-300,900+40*(i%2),420,46,'#c8ffd8');g.restore()}done();vignette(.35,'#071a35');return}
  // nhà máy năng lượng = ti thể; gen kéo sập
  const u=s.t-nm,sp=s.t-ks,sap=inCubic(clamp((sp+.05)/.6)),[jx,jy]=shake(sp>-.3?16*exp(-abs(sp-.3)*3):0);nenBao({c:sp>.2?['#4a1f5c','#7a2f6f','#a8486f']:['#8f2a63','#d4487a','#ffab8f']});camera(960+jx,540+jy,lerp(1.1,1,smooth(u/1.2)));
  for(let i=0;i<8;i++)box(-60+i*280,560-50*(i%3),220,600,i%2?'#c24a7a':'#b03f72',60);box(-60,900,W+120,300,'#6d1d56');box(-60,900,W+120,18,'#ff9fb0');
  at(1180,900);for(const d of[-1,1]){at(d*250,0,d*sap*.35,1,1-sap*.5);khoi('M-60 0L-44-560H44L60 0Z','#ffcf7a',{dx:-8,dy:0,sh:'#d9822b'});box(-50,-560,100,26,'#d63a4e',5);box(-54,-380,108,26,'#d63a4e',5);done();if(sap<.5)smoke(d*250,-570,{c:'#ffd9c8',h:260,w:46,sp:.3})}
  at(0,-230+sap*130,sap*.12,1,1-sap*.38);tiThe(0,0,2.9,0,{sang:1-sap});done();if(sp>.05)for(let i=0;i<14;i++){const k=clamp((sp-.02*i)/.9);if(k<1)at(-380+i*58,-300+k*k*330-90*sin(k*PI),k*5+i,1),poly([[-26,-18],[24,-22],[28,16],[-20,22]],i%2?'#ff9b3d':'#c94f3f'),done()}puff(0,-40,sp-.15,{r:620,c:'#ffd0b8',n:16,rise:80,dur:1.5});done();
  const gx=lerp(-260,560,outCubic(u/.8)),keoT=smooth((s.t-ks+.75)/.6);chiDo(gx+130,690,1010,560+sap*180,smooth((u-.6)/.25),{sag:lerp(90,4,keoT),w:15,c:'#ffd24a'});genLIF(gx-90*keoT,720,1.55,{t:s.t,rh:[92+30*(1-keoT),-20],lh:[60,-10],look:[.9,-.2],nghieng:-.32*keoT,mood:-.5});
  done();vignette(.3,'#3a0a3e')},
'to-giay-roi'(s){
  const r=s.at('rơi ra'),mo=s.at('Khám nghiệm')-.25,k64=s.at('sáu mươi bốn'),la=s.at('lành tính'),ko=s.at('không phải tất cả');
  if(s.t<mo){// trong lều dã chiến
    bg('#c9793a','#e8a95c','#ffd99a');for(let i=0;i<8;i++)poly([[960,-160],[i*300-200,1100],[i*300-60,1100]],'#ffffff14');poly([[1180,250],[1560,250],[1700,900],[1050,900]],'#3f9f98');clip(()=>poly2([[1180,250],[1560,250],[1700,900],[1050,900]]),()=>{dot(1400,420,70,'#fff1c4');box(1000,640,800,400,'#e8a94a');veVoiNho(1340,760,330,0,-1);keo(1600,680,.7)});line(960,-20,960,120,'#6b4320',10);at(960,120,.1*sin(s.t*1.7));path('M-60 0H60L40 90H-40Z','#23203a');box(-34,10,68,70,'#ffe88a',8);glow(0,50,300,'#ffe27a',.7);done();
    const [jx,jy]=[0,0];camera(960+jx,540+jy,lerp(1,1.08,s.t/mo));banLam(840);
    const gap=smooth((s.t-.15)/1),f=clamp((s.t-r+.7)/1.5);at(760,770,0,1);hoSo(0,0,1.0,-.04,1-gap*.94,{trong(){for(let i=0;i<6;i++)box(-220,-120+i*42,[300,220,340,180,280,200][i],10,'#d8cbb0',4)}});done();
    const px=lerp(860,1190,smooth(f))+90*sin(f*7)*(1-f),py=lerp(700,560,f)-sin(f*PI)*330;
    domTT(1330,lerp(600,590,f),1.65,{dir:-1,look:[.8,lerp(.6,-.4,sin(f*PI))],mood:f>0?1:0,open:f>0?.5:0,lh:[-60,60],rh:f>.55?[lerp(100,(1330-px-70)/1.65,smooth((f-.55)/.3)),lerp(40,(py-600)/1.65,smooth((f-.55)/.3))]:[110,60+20*gap]});
    if(f>0){at(px,py,lerp(1.2,.06,f)+.5*sin(f*9)*(1-f),lerp(.7,1,f));box(-104,-134,220,284,'#00000030',6);box(-110,-142,220,284,'#fffaf0',6);for(let i=0;i<20;i++)oval(-78+(i%5)*39,-100+floor(i/5)*46,12,14,i%4===2?'#c9d3c9':'#ffb13d');done()}done();vignette(.3,'#4a2410');return}
  // mặt giấy: đúng 80 dấu chân voi, 64 đổi màu; trong đó 11 con có loại ác tính
  const u=s.t-mo,z=lerp(1.18,1,outCubic(u/1.2));bg('#e8a95c','#c9793a');banLam(-60);camera(960,540,z,lerp(-.03,0,outCubic(u/1.2)));box(214,54,1512,1000,'#00000033',10);box(200,40,1512,1000,'#fffaf0',10);for(let i=0;i<14;i++)line(230,110+i*68,1682,110+i*68,'#efe4cc',3);
  const AC=[5,12,20,27,33,41,48,54,59,66,74];let n=0;for(let i=0;i<80;i++){const q=i%10,rr=floor(i/10),x=330+q*140,y=140+rr*111,v=outBack((u-.012*i)/.35),lanh=(i*7+3)%80>=16,ac=AC.includes(i);if(v<=0)continue;const co=lanh||ac,kk=co?smooth((s.t-k64+.35-.012*i)/.3):0,k3=ac?smooth((s.t-ko-.1)/.4):0,nh=kk*(1-k3)*bump(s.t,la-.2,la+.1,la+.3,la+.7);
    const c=mix(mix('#c3cbd6','#ffb13d',kk),SH.d,k3);at(x,y,(i%2?.12:-.12),v*(1+.16*nh+.14*k3));khoi('M-34 8C-40-26 34-28 36 6C38 40-30 44-34 8Z',c,{dx:-3,dy:-4});for(let j=0;j<4;j++)oval(-27+j*18,-30+abs(j-1.5)*5,8,10,c,-.3+.2*j);done()}
  const ph=u-1.2;if(ph>0){const f=clamp(ph/(ko-mo-1.2+.6)),qx=lerp(300,1560,frac(f*2.99)),qy=170+floor(f*2.99)*300;at(qx,qy,.1);line(70,90,150,190,'#5a3417',34);g.save();fade(.3);dot(0,0,104,'#c9f4ff');g.restore();ring(0,0,112,'#c98613',18);shine(0,0,104,.7);done()}
  tag(960,1000,'64 / 80',{p:s.on('sáu mươi bốn',.45),size:92,b:'#7a3a1c'});done();vignette(.28,'#4a2410')},
'khong-mien-nhiem'(s){                           // bầy kẻ nổi loạn dự đoán phủ cả trời, rồi tan, chỉ còn vài đứa thật
  const b=s.at('Nó vẫn có'),c=s.at('ít hơn hẳn'),d=s.at('cỡ người'),hien=smooth((s.t-.2)/1.2),tan=smooth((s.t-c+.2)/1.3);bg('#5b2a7a','#d9567a','#ff9f5c','#ffd98a');dot(1380,600,250,'#fff0b8');glow(1380,600,620,'#ffe08a',.6);clouds(5,{y0:80,y1:360,c:'#ff9fa0',a:.5,seed:41});
  camera(lerp(1040,960,smooth(s.t/2.5)),540,lerp(1.14,1,smooth(s.t/2.5)));
  // bầy bóng "dự đoán"
  for(let i=0;i<46;i++){const x=90+rand(i*2.3)*1760,y=70+rand(i*4.1)*520,r=46+50*rand(i*1.7),k=hien*(1-smooth((tan*1.5-rand(i)*.5)));if(k<=0)continue;g.save();fade(.62*k);at(x,y+14*sin(s.t*1.4+i),.2*sin(s.t+i),1+.5*(1-k));const N=16,p=[];for(let j=0;j<N;j++){const a=j/N*TAU,q=r*(j%2?1.22:.9);p.push([cos(a)*q,sin(a)*q])}smoothPts(p);fill('#4a1548');for(const e of[-1,1])poly([[e*r*.15,-r*.05],[e*r*.5,-r*.3],[e*r*.46,r*.06]],'#ffb08f');curve(-r*.35,r*.28,0,r*.5,r*.35,r*.28,'#ffb08f',r*.09);done();g.restore()}
  hills(820,'#a8486f',{seed:18,amp:40,dx:s.t*30});for(let i=0;i<4;i++)keo(((i*620-s.t*60)%2480+2480)%2480-240,850,.8,'#7a3f6a');hills(930,'#7a2f5f',{seed:4,amp:14,dx:s.t*110});box(-200,960,W+400,300,'#7a2f5f');
  voi(860,985,1.18,{pose:'walk',sp:.5,c:'#8f8fc4',look:[.4,lerp(-.7,.2,tan)],mood:0,mi:.2,voi:[190,300+20*sin(s.t*2)],smile:lerp(.1,.8,tan)});
  // vài khối u thật, bé, bám theo
  for(let i=0;i<3;i++){const k=outBack((s.t-b+.1-i*.18)/.45);if(k>0)keNoiLoan(330-i*130,900-26*abs(sin(s.t*5+i)),46*k,{seed:i+2,tua:.4,cuoi:.5,look:[.8,-.2]})}
  grass(1000,'#5c1f4f',{h:70,n:60});done();vignette(.25,'#3a0a3e')}
});
// thợ sửa DNA (CIRBP về sau dùng lại): mũ hàn, que hàn
function tbTho(x,y,s,d,t,o={}){at(x,y+4*sin(t*9),0,s*-d,s);const c=o.c||'#ffb13d';for(const e of[-1,1])line(e*22,60,e*24,104,dark(c,.35),17);khoi('M-58 0C-62-54-28-66 0-66C32-66 62-52 58 4C56 52 32 72 0 72C-36 72-56 48-58 0Z',c,{dx:-6,dy:-8,rim:4});limb(40,6,o.tx||104,o.ty||-40,46,46,-1,dark(c,.2),17);line(o.tx||104,o.ty||-40,(o.tx||104)+34,(o.ty||-40)-30,'#5b6484',10);limb(-40,6,-70,40,30,30,1,dark(c,.2),17);
  if(o.len){path('M-60-26C-62-104 62-104 60-26Z',o.len);box(-66,-40,132,24,lite(o.len,.45),12);dot(0,-96,18,lite(o.len,.6));eyes(4,-4,13,{gap:2.6,look:[.6,-.2],bc:dark(c,.6)});mouth(4,24,24,{smile:.8,c:dark(c,.6)})}else{path('M-58-20C-60-92 60-92 58-20Z','#5b6484');box(-20,-40,74,48,'#23203a',10);box(-12,-32,58,30,'#6fe3ff',6);mouth(8,30,24,{smile:.8,c:dark(c,.6)})}done()}
// gen LIF6 "sống lại": cuộn giấy rách vá chỉ, mắt lệch
function genLIF(x,y,s,o={}){const {t=T,look=[.2,0],lh=[-86,30],rh=[86,30],open=0,nghieng=0,mood=0}=o;at(x,y+5*sin(t*3),nghieng+.04*sin(t*2),s);for(const d of[-1,1]){line(d*28,110,d*30,164,'#3f8f6f',18);oval(d*34,166,24,10,'#23503f')}limb(-58,10,...lh,48,48,1,'#4fa583',20);
  khoi('M-70-120L-40-136L-16-118L14-138L44-120L72-132V104L48 118L22 104L-6 122L-34 106L-70 118Z','#a8e6b8',{dx:-7,dy:-9,sh:'#5fae86',rim:5});g.save();fade(.75);dna(-44,64,44,64,{r:20,n:8,w:6,tw:.8,t});g.restore();path('M-70-30L-34-14L-52 6L-20 20','#3f8f6f',6);for(let i=0;i<3;i++)line(-62+i*16,-34+i*13,-50+i*16,-10+i*12,'#23503f',4);
  limb(58,10,...rh,48,48,-1,'#5fb892',20);dot(...rh,13,'#a8e6b8');dot(...lh,13,'#a8e6b8');path('M-26 38L0 50L26 38L22 62L0 52L-22 62Z',SH.d);eye(-24,-66,25,{look});eye(30,-62,17,{look});if(mood<0){line(-50,-104,-8,-92,'#23503f',8);line(16,-86,50,-98,'#23503f',8)}mouth(4,-18,46,{open,smile:.7,c:'#23503f'});done()}
