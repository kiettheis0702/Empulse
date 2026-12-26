// ===== CHƯƠNG 6: mười hai cái bình của Lenski =====
// bình tam giác, gốc = giữa đáy. duc = độ đục 0..1, muc = mực nước
function binh(x,y,s,o={}){const {c='#ffd98a',duc=0,muc=.62,lac=0,t=T,i=0,nut:nb=1,mat=0,so=0,look=[0,0]}=o;at(x,y,0,s);softShadow(0,4,130,18,.35);const D='M-34-300V-196L-120-26Q-128 0-96 0H96Q128 0 120-26L34-196V-300Z';path(D,'#e8fbff55');const w=lac*16*sin(t*9+i*.6),ym=lerp(-20,-250,muc);
  clip(()=>{g.moveTo(-30,-296);g.lineTo(-30,-196);g.lineTo(-114,-24);g.quadraticCurveTo(-120,-5,-94,-5);g.lineTo(94,-5);g.quadraticCurveTo(120,-5,114,-24);g.lineTo(30,-196);g.lineTo(30,-296)},()=>{path(`M-140 ${ym+w}Q-40 ${ym-w*1.4} 0 ${ym}T140 ${ym-w}V20H-140Z`,mix(c,'#fff6df',duc*.75));path(`M-140 ${ym+w+16}Q-40 ${ym-w*1.4+16} 0 ${ym+16}T140 ${ym-w+16}V${ym+34}H-140Z`,'#ffffff55');
    if(duc>0)for(let k=0;k<22;k++){const a=rand(k+i)*TAU;g.save();fade(.6*duc);dot(120*(rand(k*3)-.5)*1.6+10*sin(t+k),lerp(ym+20,-20,rand(k*7)),20+16*rand(k),k%2?'#ffffff':'#ffe9c0');g.restore()}else for(let k=0;k<7;k++)dot(150*(rand(k*3+i)-.5)+6*sin(t*2+k),lerp(ym+30,-20,rand(k*7+i)),4,'#c96a3a')});
  path('M-24-290V-190L-96-44L-70-40L-8-184V-290Z','#ffffff66');box(-42,-312,84,20,'#c9f0f4',8);if(nb)path('M-30-306Q-34-350 0-352Q34-350 30-306Z','#f3f7ff');if(mat){eyes(0,-86,13,{gap:3,look,seed:i})}done()}
// ống đông lạnh có mặt
function ongDong(x,y,s,o={}){const {c='#7ad0ff',ngu=1,i=0,t=T,bang=1,look=[0,0]}=o;at(x,y,.04*sin(t*1.2+i)*(1-ngu),s);box(-40,-170,80,170,'#e8f6ff',30);box(-32,-120,64,112,c,24);box(-46,-206,92,50,['#ff7a3c','#ffc93d','#8a5ad0','#5fbf9f'][i%4],14);box(-46,-206,92,14,'#ffffff55',8);eyes(0,-74,10,{gap:3,shut:ngu>.5?1:undefined,look,seed:i,bc:'#1b2a5a'});mouth(0,-50,16,{smile:ngu>.5?.3:.9,open:ngu>.5?0:.2});if(bang>0){g.save();fade(bang);path('M-46-156H46L38-128L28-150L16-116L4-150L-10-122L-22-150L-34-130Z','#ffffff');g.restore()}done()}
const chanh=(x,y,s,r=0)=>{at(x,y,r,s);dot(0,0,90,'#ffc91f');dot(0,0,80,'#fff6c0');for(let i=0;i<8;i++){at(0,0,i/8*TAU);path('M8 0Q30-24 66-20Q76 0 66 20Q30 24 8 0Z',i%2?'#ffe04a':'#ffd62a');done()}done()};
KZ.enter({'muoi-hai-binh':{type:'wipe',dir:'left',len:.7},'tu-dong':{type:'push',dir:'left',len:.6},'vi-chanh':{type:'iris',x:960,y:700,len:.7},'chay-lai':{type:'fade',len:.5,c:'#e8f6ff'},'chong-lop':{type:'zoom',x:1300,y:640,len:.6}});
KZ.film({
'muoi-hai-binh'(s){const t=s.t,B=s.on('In nineteen eighty',.9,.3,inOut),d=s.hit('into twelve'),c=s.hit('let them copy');
  if(B<1){// câu hỏi: tờ giấy lem có xếp thành cái gì mới không
    bg('#5b2a86','#a83f7a','#ff8a5a');glow(960,520,700,'#ffd98a',.5);camera(960,540,lerp(1.1,1,t/3));const k=smooth((t-.3)/1.5);for(let i=0;i<26;i++){const a=i/26*TAU+t*.3,x0=960+cos(a)*(700+80*sin(i*3)),y0=520+sin(a)*(380+50*sin(i*2)),lx=[-110,-90,-40,30,90,110,96,50,10,0,0,0,0][i%13],ly=[-120,-190,-240,-250,-210,-150,-80,-30,20,70,120,220,240][i%13];const jx=960+lx*1.75+10*sin(i)+(i>12?26:-14),jy=530+ly*1.5+(i>12?12:-8);at(lerp(x0,jx,k),lerp(y0,jy,k),lerp(a*2,.3*sin(i),k)+.06*sin(t*3+i),lerp(.5,.52,k));box(-90,-110,180,220,i%3?X.giay:'#ffe6c0',10);blob(20*sin(i),-10,44+20*rand(i),X.muc,{seed:i,amp:.2,sp:0});done()}done()}
  if(B>0){g.save();fade(B);bg('#ffd98a','#ffb26a','#e8705a');for(let i=0;i<9;i++)box(i*240-60,0,120,900,'#ffffff14');const zz=lerp(1.75,1,smooth((s.hit('Richard Lenski')+.2)/1.6)),sh=2.4*sin(t*9);camera(lerp(620,960,smooth((s.hit('Richard Lenski')+.2)/1.6)),lerp(660,540,smooth((s.hit('Richard Lenski')+.2)/1.6)),zz);
      box(-300,900,2600,500,'#8a3f5a');box(-300,900,2600,22,'#c9607a');
      // máy lắc
      at(960+sh*4,0);for(const x of[-820,800])box(x,560,24,260,'#2a1050');box(-820,638,1640,26,'#4a2a80',8);box(-860,800,1720,64,'#3a1766',20);box(-860,800,1720,16,'#7a5ab8',8);for(let r=0;r<2;r++)for(let i=0;i<6;i++){const n=r*6+i,e=outBack(clamp((s.hit('In nineteen eighty')-.15-n*.2)/.4));if(e<=0)continue;binh(-700+i*280+(r?0:70),r?806:640,(r?.98:.78)*e,{c:'#ffc97a',lac:1,i:n,muc:.55});}
      done();box(200,864,1520,60,'#2a1050',16);for(let i=0;i<5;i++)dot(300+i*46,894,12,['#c9ff5a','#ff7a3c','#ffc93d','#7ad0ff','#ff6f86'][i]);
      // tay cầm ống nhỏ giọt chia cùng một loại vi khuẩn
      const u=s.hit('put the same'),px=lerp(-200,1500,clamp((u+.6)/2.4)),pa=1-smooth((u-1.9)/.5);if(pa>0){at(px,300-400*(1-pa));tay(150,-170,PI*.82,1.15,{ao:'#f3fffb',da:'#e0a07a',nam:.7});box(-12,-240,24,250,'#e8fbff',10);box(-12,-100,24,110,'#ffb04a',8);path('M-12 8H12L4 60H-4Z','#e8fbff');dot(0,90+90*frac(t*3),11,'#ffb04a');done()}
      if(c>-.2)for(let i=0;i<12;i++){const r=i>5?1:0,q=(i%6),h=c+.2-i*.05;if(h>0)for(let k=0;k<2;k++){const v=frac(h*.7+k/2+i*.13);g.save();fade(sin(v*PI));at(260+q*280+(r?0:70)-0+sh*4+30*sin(k*2+i),(r?690:540)-190*v,.3*sin(k+t*3),.5);khuan(0,0,.95,{i:i+k,mat:1,vui:.8});done();g.restore()}}
      done();g.restore()}
  vignette(.24,'#5a1a3a')},
'tu-dong'(s){const t=s.t,o=s.on('Every few months',.9,.35,inOut),w=s.hit('wake up'),E=s.on('Eighty thousand',.9,.3,inOut),e=s.hit('Eighty thousand');
  if(o<1){// mỗi ngày: giọt nhỏ sang bình mới, mặt trời mọc lặn sau cửa sổ
    const day=t*.9,k=.5+.5*cos(day*TAU);bg(mix('#2a2a6a','#ffd98a',k),mix('#5b3a8a','#ffb27a',k),mix('#8a4a7a','#f07a5a',k));box(560,60,800,440,mix('#1a1a4a','#8fe0f0',k),20);clip(()=>g.roundRect(560,60,800,440,20),()=>{const a=-PI/2+day*TAU;sun(960+cos(a)*420,470+sin(a)*330,60,{halo:2});if(k<.4)stars({n:60,a:1-k*2})});box(948,60,24,440,'#7a2f4a');for(const y of[52,488])box(548,y,824,22,'#7a2f4a',8);camera(960,560,1.04+.03*t);box(-300,880,2600,500,'#7a2f4a');box(-300,880,2600,20,'#c9607a');
    const sl=floor(day),f=frac(day);for(let i=-3;i<6;i++){const x=960+(i-smooth((f-.55)/.4))*460;binh(x,886,1.25,{c:'#ffc97a',i:i+sl,muc:.55,duc:i<0?.55:i===0?.55*smooth(f*2):0,lac:.2,nut:i===0||(i===1&&f>.55)?0:1})}
    const q=clamp((f-.05)/.45),px=lerp(500,960,smooth(q));at(px,470-60*sin(q*PI),0,1);box(-14,-250,28,260,'#e8fbff',10);box(-14,-40,28,48,'#ffb04a',8);path('M-14 8H14L4 66H-4Z','#e8fbff');done();tay(px+150,300-60*sin(q*PI),PI*.86,1.2,{ao:'#f3fffb',da:'#e0a07a',nam:.7});if(q>=1&&f<.7)dot(960,540+800*(f-.5),14,'#ffb04a');
    const p1=s.hit('one percent');if(p1>-.1&&o<.16){g.save();fade(1-o*6);tag(330,330,'1%',{p:smooth((p1+.1)/.35),size:120,b:'#7a2f4a',r:-.05});g.restore()}done()}
  if(o>0&&E<1){g.save();fade(o);// từ trong tủ đông nhìn ra
    bg('#ffe0b0','#ffc090','#f09a7a');box(1180,120,300,520,'#d9806a',10);const l=lerp(0,1,smooth((s.hit('Every few months')+.2)/1.0));nguoiTuDong(1000,900,t,l);
    // khung tủ và lớp sương
    path('M-100-100H2020V1200H-100ZM260 130V930H1660V130Z','#bfe4ff');g.beginPath();g.rect(-100,-100,2120,1300);g.rect(260,130,1400,800);g.fillStyle='#a8d4f5';g.fill('evenodd');g.beginPath();g.rect(200,70,1520,920);g.rect(260,130,1400,800);g.fillStyle='#e8f6ff';g.fill('evenodd');
    camera(960,lerp(540,640,smooth((w+1.2)/1.0)),1+.35*smooth((w+1.2)/1.0));for(let r=0;r<2;r++){const y=r?1010:330;box(-100,y,2120,30,'#e8f6ff',8);box(-100,y+24,2120,14,'#7ab8e8');for(let i=0;i<11;i++){if(!r&&i>2&&i<8)continue;const wk=r&&i===5?clamp((w+.2)/.3):0;ongDong(110+i*170,y+2-60*sin(clamp((w+.15)/.5)*PI)*(r&&i===5?1:0),r?1.35:1.0,{i:i+r*3,ngu:wk>.5?0:1,bang:1-wk,look:[.6*sin(t*2),-.4]});if(!wk&&i%3===1)for(let k=0;k<2;k++){const v=frac(t*.4+k/2+i*.2);g.save();fade(sin(v*PI));text(130+i*170+40*v,y-(r?300:230)-70*v,'z',40,{c:'#3a6aa8',w:900,qa:false});g.restore()}}}done();
    for(let i=0;i<16;i++){const v=frac(t*.12+i/16);g.save();fade(.32*sin(v*PI));dot(1920*rand(i),1080-500*v,130+120*rand(i+3),'#ffffff');g.restore()}motes(40,{c:'#ffffff',r:6,dy:.05,a:.9});g.restore()}
  if(E>0){g.save();fade(E);bg('#2a1a5e','#7a3a86','#ff8a5a');sun(960,640,120,{halo:2.6});camera(960,540,1.04);
      // hàng bình kéo tới chân trời, đếm thế hệ
      for(let i=26;i>=0;i--){const d=i+1-frac(max(0,e+.5)*2.2),k=1/(d*.16+.18);if(k>3.2)continue;const x=960+(i%2?1:-1)*170*k*1.4,y=620+130*k;g.save();fade(clamp(1.4-d/22)*clamp(3.2-k));binh(x,y+40*k,.62*k,{c:mix('#ffc97a','#c95a7a',clamp(d/26)),i,muc:.55,duc:.35});g.restore()}
      const n=round(lerp(2000,80000,outCubic((e+.1)/1.5))/100)*100;if(e>.0){at(960,240,0,1);text(0,0,enNum(n),190,{c:'#fff6df',w:900});done()}done();g.restore()}
  vignette(.28,'#1a1a4a')},
'vi-chanh'(s){const t=s.t,c=s.hit('citrate'),A=s.on('With air around',.9,.3,inOut),e=s.hit('cannot eat'),G=s.on('For over thirty',.9,.3,inOut),h=s.hit('hungry');
  if(A<1){bg('#fff0a0','#ffd84a','#ffb02a');rays(960,540,{a:.2,c:'#ffffff',n:18});camera(960,540,lerp(1,1.9,inCubic(A)));const sq=clamp((c+.7)/.5);
    chanh(960+0*sin(t),500,3.0*(1+.03*sin(t*3)),t*.22);// bình nhỏ hứng giọt
    for(let i=0;i<9;i++){const a=i/9*TAU+t*.3,r=430+30*sin(t*2+i);chanh(960+cos(a)*r*1.75,540+sin(a)*r,.55+.15*(i%3),-t+i)}for(let i=0;i<8;i++){const v=frac(t*.9+i/8);dot(960+(i-3.5)*70,720+420*v*v,20*(1-.3*v),'#fff6c0')}
    const jo=s.hit('lemons sour');if(jo>-.2){const k=outBack((jo+.2)/.4);at(960,500,0,k);eyes(0,-30,52,{gap:3,shut:jo>.1?1:0,mood:1,bc:'#8a5a10'});at(0,84);path('M-60 0Q-30-34 0 0T60 0Q30 34 0 0T-60 0','#8a3a1a',14);done();done()}done()}
  if(A>0){g.save();if(A<1){g.beginPath();g.arc(960,540,1300*A,0,TAU);g.clip()}
    // dưới đáy bình, giữa biển nước chanh
    const nang=lerp(0,1,G);bg('#ffe98a','#ffcf3a','#f0962a');lightShafts({n:7,c:'#ffffff',a:.3});camera(lerp(960,960,G),lerp(560,520,G),lerp(1.25,.82,G));for(let i=0;i<16;i++){const x=2700*rand(i)-400,y=1100*rand(i+4)-160;chanh(x+30*sin(t*.6+i),y+20*sin(t+i),.45+.5*rand(i+2),t*.2+i)}bubbles(26,{c:'#ffffff',a:.6,r:18,x0:-300,w:2600});path('M-600 960Q960 900 2500 960V1600H-600Z','#d9782a');
    // bàn ăn dài, dao nĩa, đĩa toàn chanh mà không ăn được
    for(let j=0;j<(G>0?5:1);j++){const x=960+[0,-760,760,-1240,1240][j],e1=j?smooth(G*1.5-.3):1;if(e1<=0)continue;at(x,940+[0,-70,-70,30,30][j],0,[1.15,.8,.8,.95,.95][j]*e1);khuan(0,-150,2.1,{i:j,look:j?[x<960?.7:-.7,.2]:[.1,.8],vui:-.7,mood:1,c:j%2?'#ff9a6a':'#ffb34a',open:h>-.1&&!j?.4:0,shut:h>.35&&h<.5?1:undefined});box(-300,-130,600,34,'#fff6ea',14);box(-300,-104,600,40,'#ff8a5a',6);for(let k=0;k<8;k++)box(-300+k*76,-104,38,40,'#fff6ea');for(const d of[-1,1])box(d*250-14,-70,28,120,'#b8582a',8);oval(0,-138,110,18,'#e8f6ff');chanh(0,-172,.5,.2*sin(t+j));line(-170,-146,-170,-236,'#b8c4d8',9);for(let k=-1;k<2;k++)line(-170+k*13,-236,-170+k*13,-272,'#b8c4d8',6);line(170,-146,170,-268,'#b8c4d8',13);done();
      if(!j&&e>-.2&&G<.5){const k=outBack((e+.2)/.35);at(1240,520,.0,k);dot(6,10,88,'#7a3a1055');dot(0,0,84,'#d9342f');poly([[-34,-34],[34,34]],'#fff',22,false);poly([[34,-34],[-34,34]],'#fff',22,false);done()}}
    // bụng réo: sóng nhỏ
    if(h>-.3)for(let k=0;k<3;k++){const v=frac((h+.3)*1.6-k*.2);g.save();fade(1-v);for(const d of[-1,1])curve(960+d*(190+90*v),720,960+d*(230+90*v),770,960+d*(190+90*v),820,'#8a3a1a',10);g.restore()}
    done();if(G>.3){const n=round(lerp(1000,30000,outCubic((s.hit('For over thirty')-.1)/1.7))/100)*100;g.save();fade((G-.3)*3);text(960,170,enNum(n)+(n>=30000?'+':''),150,{c:'#7a3414',w:900});g.restore()}g.restore()}
  vignette(.22,'#8a3a0a')},
'hoa-duc'(s){const t=s.t,c=s.hit('turned cloudy'),J=s.on('Just one',.7,.25,inOut),F=s.on('One family',.8,.3,inOut),k=smooth((c+.2)/1.2);
  if(F<1){bg('#3a1a5e','#8a2f7a','#ff8a5a');camera(lerp(960,960,J),lerp(520,560,J),lerp(1.9,1,J)*(1+2*inCubic(F)));glow(960,520,760,'#ffe9b0',.35+.4*k);box(-300,760,2600,700,'#2a1050');box(-300,760,2600,20,'#7a4ab0');
    for(let i=0;i<11;i++){const j=i<5?i-5.2:i-3.8;if(J>0){const x=960+j*152;binh(x,770,.6,{c:'#ffc97a',i,muc:.55,mat:1,look:[j<0?.9:-.9,-.1]})}}
    binh(960,790,lerp(1.7,1.5,J),{c:'#ffc97a',i:20,muc:.6,duc:k,lac:.15+.3*bump(c,0,.2,.8,1.4)});if(c>0){ring(960,560,0,'#fff');rays(960,560,{a:.12*k,c:'#fff6c8',n:18})}done()}
  if(F>0){g.save();fade(F);bg('#fff3b0','#ffd23a','#ff9a3a');lightShafts({n:7,c:'#ffffff',a:.35});camera(960,560,lerp(1.25,1.02,F)+.02*sin(t*2));path('M-300 880Q960 820 2220 880V1400H-300Z','#e8823a');
    // tiệc chanh: cả họ ăn, có con ngậm múi, có con tung vỏ
    for(let i=0;i<8;i++){const a=t*1.6+i*1.1,x=140+i*235,y=250+110*sin(a);chanh(x,y,.42,t*3+i)}
    for(let i=0;i<11;i++){const x=70+i*180,b=abs(sin(t*6+i*1.3)),y=(i%2?900:1020)-50*b;softShadow(x,(i%2?910:1030),90,14,.25);khuan(x,y,(i%2?1.15:1.6),{i,c:['#ff9a6a','#ffb34a','#ff7a5a'][i%3],vui:1,open:.3+.6*abs(sin(t*8+i)),look:[.3*sin(t+i),-.5]});if(i%2===0)chanh(x+84,y-150,.3,.6)}
    at(960,740,0,1.0);chanh(0,-60,1.9,.1*sin(t*2));const mu=clamp(s.hit('eating')/.7+.3);for(let i=0;i<5;i++){if(mu*5>i){const a=-1.2+i*.62;dot(cos(a)*178,-60+sin(a)*178,44,'#ffcf52')}}done();
    for(let i=0;i<30;i++){const v=frac(t*.5+rand(i));at(1920*rand(i+3),-40+1160*v,t*4+i,1);box(-9,-14,18,28,['#ff5a7a','#7ad0ff','#c9ff5a','#fff'][i%4],4);done()}done();g.restore()}
  vignette(.25,'#5a1a3a')},
'chay-lai'(s){const t=s.t,W0=s.on('They woke up',.8,.35,inOut),r=s.hit('ran it all'),l=s.hit('Only the later'),P=s.on('An older mistake',.9,.3,inOut),q=s.hit('prepared the way');
  if(W0<1){// xúc xắc: chỉ hên một lần?
    bg('#8fd8f0','#c9f0ff','#ffffff');camera(960,540,lerp(1.15,1,t/2));box(-300,800,2600,600,'#7ab8e8');box(-300,800,2600,20,'#ffffff');binh(660,820,1.75,{c:'#ffc97a',duc:1,muc:.6,mat:1,look:[.9,.1]});const u=clamp((t+.25)/.9),y=690-abs(cos(u*PI*2.5))*(1-u)*420;at(1270,y,(1-u)*7,1);box(-110,-110,220,220,'#fff6df',40);path('M-70 110H70Q110 110 110 70V-70Q110-110 70-110Q92 20-70 110Z','#e8d0a0');for(const[a,b]of[[-50,-50],[50,-50],[0,0],[-50,50],[50,50]])dot(a,b,19,'#d9552f');done();softShadow(1270,812,150,20,.3);if(u>=1&&W0<.16){g.save();fade(1-W0*6);text(1270,420+10*sin(t*3),'?',210,{c:'#3a6aa8',w:900});g.restore()}done()}
  if(W0>0){g.save();fade(W0);
    // nhìn từ trên: các đường chạy thời gian; mỗi làn xuất phát từ một đời đông lạnh
    if(P<1){bg('#2a1a5e','#3a2478');const cx=lerp(700,1050,smooth((r+.2)/2.6));camera(lerp(960,cx+0,0),540,1.02+.05*P*8*P);for(let i=0;i<7;i++){const y=140+i*135,late=i>=5;box(-100,y-56,2200,112,i%2?'#4a2f8a':'#543698',0);box(-100,y-58,2200,4,'#ffffff18');const st=210+i*52;ongDong(st-60,y+52,.52,{i,ngu:r<-.4+i*.05?1:0,bang:1-clamp((r+.9-i*.05)/.4),look:[.9,0]});
        const go=clamp((r+.05)/3.6),x=lerp(st+60,1640,go);line(st+30,y,x-30,y,late?'#c9ff5a':'#ff9a7a',10);if(r>-.35+i*.05)for(let k=0;k<5;k++){const b=abs(sin(t*9+k+i));khuan(x-k*64,y+34-16*b,.5,{i:k+i,look:[.8,0],c:late&&go>.9?'#ffd42e':'#ffb34a',vui:late?.9:.2})}
        // đích: quả chanh; chỉ các làn đời muộn với tới
        const g0=l>-.1;chanh(1790,y,.5,t*.5+i);if(g0&&!late){g.save();fade(smooth((l+.1)/.4));line(1690,y-46,1690,y+46,'#ff5a4a',16);g.restore()}if(g0&&late){glow(1790,y,130,'#c9ff5a',.8*smooth((l-.2)/.4));for(let k=0;k<3;k++){const v=frac(t*1.4+k/3);dot(1790+70*cos(k*2.1),y-60*v,8*(1-v),'#fff6a0')}}}done()}
    if(P>0){g.save();g.beginPath();g.rect(0,H*(1-P),W,H);g.clip();bg('#ffd98a','#ff9a6a','#c94f6a');sun(1500,260,110,{halo:2.2});camera(960,lerp(700,540,P),1.04+.03*s.p);
      // bậc thềm: lỗi cũ là một tờ giấy lem nằm im dưới chân, nhờ nó mà với tới quả chanh
      const d=outBack(clamp((q+.9)/.5));path('M-300 900H2220V1400H-300Z','#7a2a4a');box(-300,900,2600,18,'#a83f5a');for(let i=0;i<3;i++){box(760+i*0,840-i*60,560,56,i%2?X.giay:'#ffe6c0',6);blob(840+i*120,868-i*60,18+6*i,X.muc,{seed:i,sp:0,amp:.25})}glow(1040,800,420*d,'#c9ff5a',.4*d);
      line(1290,-100,1290,330,'#3f8a3a',14);chanh(1290,400,1.15,.1*sin(t*2));khuan(330,896,2.1,{i:3,c:'#ff9a6a',look:[.7,-.7],vui:-.5,mood:1});const hop=abs(sin(t*4))*(q<0?1:0);khuan(1060,716-60*hop*0,2.3,{i:1,c:'#ffd42e',look:[.6,-.6],vui:1,open:q>0?.7:.2});if(q>-.2){const k=smooth((q+.2)/.4);curve(1190,560,1240,520,1262,lerp(560,470,k),'#ffb34a',18)}
      done();g.restore()}
    g.restore()}
  vignette(.26,'#2a1040')},
'chong-lop'(s){const t=s.t,o=s.hit('One small mistake'),n=s.hit('Then another'),z=inOut(clamp((n+.3)/2.4));
  bg(mix('#ffd98a','#5a4aa8',z*.7),mix('#ff9a7a','#c95a8a',z*.7),'#ffb27a');sun(1480,lerp(330,250,z),110,{halo:2.3});clouds(5,{y0:80,y1:300,s:.7,c:'#ffe9e0',a:.7});
  camera(lerp(960,1010,z),lerp(815,500,z),lerp(3.6,.66,pow(z,.6)));path('M-1600 950H3600V2400H-1600Z','#7a2f5a');
  // núi xếp bằng giấy: từng tờ một đáp xuống
  const hs=x=>9+26*exp(-pow((x-6)/3.6,2))+13*exp(-pow((x+3)/2.6,2))+11*exp(-pow((x-13)/2.4,2));
  for(let c=-9;c<=19;c++){const H0=floor(hs(c)),x=960+(c-0)*170-0,co0=c===0;const tl=z<=0?(c===0?1+(o>0?1:0)*clamp((o)/.01):0):0;let N;if(c===0){N=o<-.1?1:2;if(n>-.4)N=2+floor((H0-2)*clamp(z*1.25))+1}else N=floor(H0*clamp(z*1.5-abs(c)*.045));
    for(let j=0;j<N;j++){const y=946-j*26-10,last=c===0&&((j===1&&n<-.4)||(j===2&&N===3));let xx=0,yy=y,rr=.02*sin(c*3+j);if(last){const f=j===1?clamp((o+.1)/.5):clamp((n+.4)/.5);xx=lerp(700,0,outCubic(f));yy=y-0;rr+=0}at(x+5*sin(j*2+c)+xx,yy,rr);box(-88,-12,176,24,mix(['#fff6df','#ffe6c0','#e8d8ff','#ffd8c8'][(j+c+20)%4],'#8a4a9a',clamp(.24-j*.012)),4);if((j*7+c*3+90)%5===0||(!z&&j))dot(-40+20*((j+c+30)%5),0,7,X.muc);done()}
    // cư dân
    if(z>.55){const e=outBack(clamp((z-.55-.012*(c+9))/.2)),top=946-N*26;if(e>0&&N>3){if(c%6===0)tree(x,top,.62*e,{c:'#3f9a6a',seed:c+20});if(c===3)se(x,top,.75*e,{i:2,mo:1.4});if(c===9){at(x,top,0,e);lan([[60,-60],[20,-52],[-50,-36],[-120,-24],[-200,-20],[-270,10+10*sin(t*3)]],{w:34,goc:-.2,look:[.4,-.3],chan:[{u:.1,x:70,y:0,b:-1,r:0,xa:1},{u:.4,x:-80,y:0,b:-1,r:0,xa:1},{u:.43,x:-130,y:0,b:-1,r:0},{u:.13,x:30,y:0,b:-1,r:0}]});done()}if(c===-4){at(x,top,0,1.1*e);path('M-34 0C-26-40-34-70-40-90H40C34-70 26-40 34 0Z','#fff0d0');path('M-100-80C-100-160-50-190 0-190C50-190 100-160 100-80C60-62-60-62-100-80Z','#e8453c');dot(-40,-130,15,'#fff');dot(34,-146,19,'#fff');done()}}}}
  if(z<.5){const J=t<s.at('One small mistake')-.3?clamp(frac(t/1.15)*1.5):0,hop=sin(J*PI)*110,st1=smooth((o+.1)/.45),st2=smooth((n+.4)/.45),top=z>0?923-26*(2+floor((floor(hs(0))-2)*clamp(z*1.25))):923-26*st1-26*st2,xep=J>=1?.25*exp(-frac(t/1.15)*3):0;g.save();fade(1-z*2);softShadow(960,top+2,34,6,.3);khuan(960,top-hop,.52,{i:4,c:'#ff7a4a',look:[.1,o>0?.3:-.9],mood:o<0?1:0,vui:o>0?.9:-.2,open:hop>40?.7:0,chet:xep});
g.restore()}
  done();vignette(.25,'#3a1a4a')},
});
// người mở tủ đông (chỉ thấy từ trong ra): tóc bạc, kính, áo khoác trắng, không vẽ giống ai
function nguoiTuDong(x,y,t,k){at(x,lerp(y+500,y,outBack(k)),.02*sin(t*1.3),1.5);path('M-210 120C-220-90-150-190 0-196C150-190 220-90 210 120Z','#f3fffb');path('M-30-190L0-90L30-190Z','#7ab8e8');path('M60-190C150-180 220-90 210 120H120C150-20 120-130 60-190Z','#d0e6e8');box(-26,-250,52,70,'#b06f48',18);dot(0,-320,96,'#c9845a');dot(0,-436,46,'#2a1a3e');path('M-106-300C-124-450 124-450 106-300C84-392-60-400-106-300Z','#2a1a3e');for(const d of[-1,1])dot(d*96,-312,18,'#b06f48');eyes(0,-318,14,{gap:4.6,look:[.4*sin(t),.6]});for(const d of[-1,1])ring(d*33,-318,27,'#3a2a5a',6);line(-8,-318,8,-318,'#3a2a5a',6);mouth(0,-272,30,{smile:.8});limb(150,-110,210+20*sin(t*2),40,100,110,-1,'#e0f3f3',54);dot(210+20*sin(t*2),44,28,'#c9845a');done()}
