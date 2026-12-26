// ===== CHƯƠNG A: cuốn album (cảnh 1–8)
const THU=[{ao:'#7d5a3c',qu:'#54372c',long:'#cfa468'},{ao:'#5d6b48',qu:'#3c4632',long:'#c8b98a'},{ao:'#9a5a35',qu:'#5d3328',long:'#e0bd84'}];
const dauO=(k,x,y,s,ngoi)=>[x,y-(ngoi?30:B[k].leg)*s-(B[k].t+2+104*B[k].hs*1.15)*s];
// rừng đêm quanh lửa: nền chung của ảnh gia đình
function rungDem(o={}){const{c=['#241446','#5a2456','#a8443f']}=o;bg(...c);stars({n:70,seed:4,a:.8});glow(1500,210,300,'#ffe0b0',.35);dot(1500,210,74,'#ffeccb');dot(1526,196,64,alpha('#f2cf9c',.6));day(600,'#4a2050',{seed:3,amp:190,sang:'#8a3a5a'});day(690,'#381840',{seed:8,amp:120,sang:'#6a2c4c'});for(let i=0;i<12;i++)thong(60+i*168+30*rand(i),730+20*rand(i+3),.8+.5*rand(i+5),'#3a2b4c');box(-600,716,W+1200,900,'#54263a');box(-600,716,W+1200,16,'#8c3f45');for(let i=0;i<26;i++)oval(rand(i)*W*1.2-200,770+rand(i+9)*330,60+90*rand(i+4),7+6*rand(i),alpha(i%2?'#7a3a42':'#3c1a30',.8))}
// ảnh lửa trại: lo = [nean,flor,deni] đã bị cắt chưa
function nhaLua(lo,o={}){rungDem();glow(960,760,900,M.cam,.35);ng('sapi',760,790,1.05,{pose:'ngoi',c:THU[2],look:[.4,.4],lh:[-40,10],rh:[60,-20],smile:.7,seed:4});ng('flor',1180,800,1.35,{look:[-.5,.3],lo:lo[1],rh:[70,-70+8*sin(T*5)],c:{ao:'#b5723a'}});luaTrai(980,860,1.35);
  ng('nean',420,960,1.55,{pose:'ngoi',lo:lo[0],look:[.5,.2],smile:.9,rh:[150,-70+4*sin(T*2)],hold(){line(-30,30,170,-84,'#5a2f22',13);oval(178,-92,44,24,'#a8492c',-.5);oval(170,-100,30,12,'#d97a45',-.5)}});ng('deni',1530,970,1.5,{pose:'ngoi',lo:lo[2],look:[-.5,.1],dir:1,lh:[-130,-40],holdL(){oval(-10,-14,40,20,'#c9884a');oval(-10,-20,30,11,'#7a3f2a')}});
  if(!o.trong)for(let i=0;i<3;i++)leafy([40,1890,1700][i],[1130,1140,1180][i],[1.1,1.2,.8][i],[.3,-.35,-.1][i],{a:'#1d1030',b:'#2f1a3c'})}
const HO=dauO('nean',420,960,1.55,1);
// ảnh thứ hai: đi bộ dài trên thảo nguyên
function nhaDi(o={}){bg('#ffd592','#f08a55','#c4533f');glow(420,330,420,'#fff0b8',.8);dot(420,330,90,'#fff3cc');day(640,'#c96a55',{seed:12,amp:220,sang:'#f0a070',tuyet:'#ffeede'});day(740,'#93453f',{seed:15,amp:110,sang:'#c4644c'});box(-600,770,W+1200,700,'#7b8f45');box(-600,770,W+1200,14,'#b4bd62');co(960,'#5f7a3a',{n:60,h:70});
  ng('deni',1500,900,1.15,{pose:'walk',lo:o.lo!==0,sp:.9});ng('nean',1080,920,1.2,{pose:'walk',lo:o.lo!==0,sp:.9,t:T+.3});ng('ban',690,910,1.15,{pose:'walk',thu:1,c:THU[0],smile:1,open:.4,look:[-.2,0],sp:.9,t:T+.7});ng('flor',340,930,1.3,{pose:'walk',lo:o.lo!==0,sp:1.3});co(1110,'#3f5c31',{n:50,h:120,seed:5,w:22})}
function nhaTuyet(){bg('#bfe3ea','#eaf4ee');day(560,'#8fbfc9',{seed:21,amp:230,sang:'#c6e4e6',tuyet:'#ffffff'});box(-600,640,W+1200,900,'#f4fbf8');for(let i=0;i<6;i++)thong(140+i*340,670,1.1,'#3f8078');ng('nean',640,930,1.5,{lo:1,c:{ao:'#5f7f86',long:'#e7eef0'}});ng('ban',1010,940,1.4,{thu:1,c:THU[1],smile:1,open:.5,rh:[90,-190],look:[0,0]});ng('nean',1360,930,1.3,{lo:1,c:{ao:'#8a6a4c'}});motes(50,{c:'#ffffff',r:9,dy:.09,dx:-.02,a:1})}
function nhaCo(){bg('#8fd6c4','#d8ecae');day(620,'#5fa98c',{seed:31,amp:170,sang:'#9ad0a4'});box(-600,690,W+1200,800,'#6fa04c');co(720,'#8dbb58',{n:80,h:60});ng('flor',620,930,1.9,{lo:1});ng('flor',1330,940,1.8,{lo:1,c:{ao:'#8a5a30'}});ng('ban',960,960,1.55,{thu:1,c:THU[2],smile:1,open:.5,look:[.1,0]});co(1100,'#3f7a3a',{n:46,h:150,seed:7,w:26})}
const anhNho=(x,y,k,r,f,o={})=>anh(x,y,1920*k+44,1080*k+44,r,()=>{at(0,0,0,k);g.translate(-960,-540);f();done()},o);
// chân dung của bạn: áo sọc, tóc cắt lệch
function chanDung(w,h,o={}){box(-w,-h,2*w,2*h,'#f2b544');for(let i=0;i<9;i++)poly([[0,60],[cos(i*.7)*1400,60+sin(i*.7)*1400],[cos(i*.7+.35)*1400,60+sin(i*.7+.35)*1400]],alpha('#ffd87a',.5));ng('ban',0,h/2+590,2.45,{smile:o.smile??.95,open:o.open||0,look:o.look||[0,0],bong:0,hd:o.hd||0})}
// ===== trang phục theo đời, cho cảnh lật ngược
function doi(i,sd){const k=i<9?(i+sd)%2?'sapi':'ban':'ban',nen=[['#58b4a6','#f2b544','#e87a5a'],['#8d93a8','#b39a86','#7f8d7a'],['#b98a5a','#8f6a4a','#a3714d'],['#5c3a52','#6a4038','#3f4a48']],e=i<3?0:i<6?1:i<10?2:3;box(-300,-400,600,800,nen[e][(i+sd)%3]);const st=max(0,floor(T*0));
  if(e===0)ng('ban',0,560,1.9,{c:{ao:['#e25c4a','#4a7fd0','#7a5ac0'][(i+sd)%3],toc:['#33203f','#7a3a24','#d9cfc6'][(i+sd)%3],da:['#cf8c60','#a86a48','#e8b48a'][(i*2+sd)%3]},smile:.8,seed:i+sd});
  else{ng('sapi',0,560,1.9,{thu:1,c:{da:['#cf8c60','#8f5a44','#e8b48a'][(i*2+sd)%3],toc:['#33203f','#241528','#6b3a24'][(i+sd)%3],ao:e===1?'#2b3040':e===2?['#b0432f','#3f6a5a','#c78a35'][(i+sd)%3]:THU[(i+sd)%3].ao,long:e===1?'#2b3040':e===2?['#8c3024','#2c4f44','#9a6424'][(i+sd)%3]:THU[(i+sd)%3].long},smile:.25,seed:i+sd,dai:(i+sd)%2});
    if(e===1){poly([[-30,-12],[30,-12],[0,80]],'#f4efe4');poly([[-9,-2],[9,-2],[14,66],[0,84],[-14,66]],M.son);box(-86,-322,172,20,'#1c1f2b',8);box(-56,-392,112,78,'#1c1f2b',10);box(-56,-338,112,14,M.son)}
    if(e===2){path('M-104-70C-120-330 120-330 104-70L74-90C84-270-84-270-74-90Z',['#e2b45c','#d8cfb4','#7a3f55'][(i+sd)%3])}}}
// nhà cửa theo đời: phố, ga tàu, cối xay, lều
function nhaCua(i,j){const e=i<3?0:i<6?1:i<10?2:3,k=ro(i*3+j+3,3);box(-220,-160,440,320,[['#7fd0d8','#ffb98a','#a78be0'],['#d8b98a','#a9b8b0','#c79a86'],['#f2c26a','#8fc0a8','#e58f62'],['#3a2b5c','#7a3f4c','#4f7f8c']][e][k]);dot(90-60*k,-70,24,'#fff1c4');box(-220,60,440,120,[['#4c7a8a','#4c7a4a','#6a5aa0'],['#8a6a4a','#5f7a5a','#7a5a5a'],['#a8b04a','#5f8f4a','#b0783a'],['#5a3a3a','#e8f1f4','#6a7a3a']][e][k]);
  if(e===0)for(let q=0;q<5;q++){const h=70+110*rand(i*5+q+j*3);box(-170+q*70,70-h,56,h,q%2?'#2f4a7a':'#40639a');for(let u=0;u<h/26-1;u++)box(-158+q*70,82-h+u*26,12,12,'#ffe9a6'),box(-136+q*70,82-h+u*26,12,12,'#ffe9a6')}
  if(e===1){box(-150,-6,210,60,'#2b3040',8);box(20,-46,60,100,'#8c3024',6);box(-130,-50,26,50,'#2b3040');puff(-116,-60,ro(T+i,1.2),{r:40,c:'#fff8ea'});for(let q=0;q<4;q++)dot(-120+q*56,62,22,'#1c1f2b');line(-220,86,220,86,'#1c1f2b',7)}
  if(e===2){poly([[-50,74],[-26,-60],[26,-60],[50,74]],'#fbedcf');poly([[-36,-60],[0,-104],[36,-60]],'#b0432f');for(let q=0;q<4;q++){at(0,-60,T*.8+q*PI/2);box(-7,0,14,110,'#7a4a2c');box(7,22,28,84,'#fff6e0');done()}}
  if(e===3){day(70,[['#5a3f6c'],['#93535a'],['#3f6a72']][k][0],{amp:90,n:18,seed:i+j});poly([[-90,90],[-6,-60],[90,90]],'#b9824c');poly([[-6,-60],[90,90],[20,90]],'#8a5a35');poly([[-20,90],[-4,20],[16,90]],'#2a1322');if(k<2)luaTrai(140,96,.34)}}
KZ.film({
'mat-bi-cat'(s){const D=max(1.9,s.at('The photos')-.35),Hh=s.at('there are holes')-.5,u=inOut(clamp((s.t-D)/1.15)),z=inOut(clamp((s.t-Hh)/.9)),cat=clamp((s.t+.25)/(D-.45)),roi=s.t-(D-.55),R=[158*.66*1.55*.92,158*.66*1.55];
  const px=lerp(960,540,u),py=lerp(540,470,u),ps=lerp(1,.405,u),pr=lerp(0,-.05,u),hx=px+cos(pr)*(HO[0]-960)*ps-sin(pr)*(HO[1]-540)*ps,hy=py+sin(pr)*(HO[0]-960)*ps+cos(pr)*(HO[1]-540)*ps;
  camera(lerp(960,hx+40,z),lerp(540,hy-26,z),lerp(1,3.3,z),z*.03);
  if(u>0){tham();album(960,540,1,0,null,()=>{anhNho(10,-190,.36,.045,nhaDi);anhNho(-20,280,.3,-.05,nhaTuyet)});}
  at(px,py,pr,ps);if(u>0){box(-1008+20,-588+30,2016,1176,'#0a051266',10);box(-1008,-588,2016,1176,'#fffaf0',8)}
  clip(()=>g.rect(-960,-540,1920,1080),()=>{const c0=outCubic(clamp((s.t-D+.5)/1.1));at(0,0,0,lerp(1.62,1,c0));g.translate(-lerp(620,960,c0),-lerp(600,540,c0));nhaLua([roi>0?1:0,1,1],{trong:u<=0?0:0});
    if(roi<=0){g.beginPath();g.ellipse(HO[0],HO[1],R[0],R[1],0,-PI/2,-PI/2+TAU*cat);pen('#fffaf0',9)}
    if(roi>0&&roi<1.3){const f=roi*roi*900;at(HO[0]+roi*150,HO[1]+f-roi*160,roi*3.2,cos(roi*7)>0?1:1);clip(()=>g.ellipse(0,0,R[0],R[1],0,0,TAU),()=>{box(-300,-300,600,600,'#6a2c4c');at(0,104*.66*1.55*1.1,0,.66*1.55);dau('nean',{smile:.1,open:.5,mood:1,look:[0,-.4]});done()});g.beginPath();g.ellipse(0,0,R[0],R[1],0,0,TAU);pen('#fffaf0',10);done()}
    if(roi<.7){const a=-PI/2+TAU*cat,go=outCubic(clamp(roi/.6))*900;keo(HO[0]+cos(a)*R[0]*1.04+go,HO[1]+sin(a)*R[1]*1.04-go*.5+0,1.05,a+PI*.98+PI/2-1.35,.35+.35*sin(s.t*17))}
    done()});done();
  // ngón tay thò qua lỗ từ dưới trang
  if(z>0){const q=outBack((s.t-Hh-.55)/.5),b=smooth((s.t-Hh-.6)*3)*.35*sin(s.t*7.5),rx=R[0]*.405,ry=R[1]*.405;if(q>.02){at(hx,hy,pr);g.save();g.beginPath();g.rect(-400,-700,800,700);g.ellipse(0,0,rx,ry,0,0,PI);g.clip();at(0,ry*1.35,0,.92);for(const e of[1,-1]){const b2=.34*sin(s.t*9+(e>0?0:1.7))*clamp(s.t-Hh-.9),tx=e*62+sin(b2)*90,h=(e>0?-168:-196)*q;ngon([e*20,60],[e*26,h*.45],[tx,h],46,e>0?dark(B.ban.c.da,.07):B.ban.c.da);curve(e*24-17+tx*.18,h*.42,e*24+tx*.2,h*.42+7,e*24+17+tx*.18,h*.42-2,dark(B.ban.c.da,.3),4)}done();g.restore();done()}}
  done()},
'anh-cua-ban'(s){const K=s.at('Slightly')-.1,Tk=s.at('And a bit')-.15,cut=s.t>=Tk;
  if(!cut){const q=smooth(s.t/K),z=inOut(clamp((s.t-K)/.6));camera(lerp(985,1010,z),lerp(lerp(600,530,q),370,z),lerp(1.02+.06*q,1.9,z),lerp(-.02,.05,z));tham();album(520,560,1.12,0,()=>{},()=>{anh(30,-30,640,800,.035,()=>chanDung(300,380,{smile:.95,open:s.t<K?0:.0,look:s.t>K?[.5,-.9]:[0,0],hd:.03*sin(s.t*1.3)}),{day:3});
      // sợi tóc rơi
      const f=s.t-K-.5;if(f>0)curve(110+30*sin(f*4),-250+f*170,130+30*sin(f*4),-262+f*170,150+30*sin(f*4),-240+f*170,B.ban.c.toc,8)});
    const kx=1210+30*sin(s.t*2.4)*(1-z);if(z>0)tayTo(lerp(1700,1090,outCubic((s.t-K)/.5)),lerp(900,265,outCubic((s.t-K)/.5))+7*sin(s.t*9),.62,-.5);done()}
  else{// ngang mép giấy, cực cận
    const t=s.t-Tk,mv=inOut(clamp((t-.75)/.7)),nh=outBack(clamp((t-1.35)/.5))+.12*sin(max(0,t-1.9)*8),y0=770;camera(lerp(360,1080,mv),lerp(640,540,mv),lerp(1.5,1.04,mv),lerp(.03,0,mv));bg('#7a2a26','#b5482f','#e2844a');for(let i=0;i<7;i++){const x=i*330-60;poly([[x,520],[x+150,430],[x+300,520],[x+150,610]],alpha(i%2?M.kem2:M.son3,.35))}g.fillStyle=vgrad(300,620,alpha('#5d1d22',0),alpha('#5d1d22',.55));g.fillRect(-300,300,W+600,340);
    // ảnh thường: mỏng một lớp
    box(-300,y0,W+700,600,M.reu2);for(let i=0;i<9;i++)box(-300,y0+22+i*34,W+700,4,alpha('#ffffff',.05));box(-300,y0,W+700,10,M.reu3);
    box(-120,y0-13,640,13,'#fffaf0',3);box(-120,y0-4,640,4,'#d8c6a4');for(const x of[-120,470])poly([[x,y0-26],[x+60,y0-26],[x+60,y0],[x,y0]],M.kem3);
    // ảnh của bạn: dày cả chồng
    at(720,y0,-.05*nh,1);for(let i=0;i<9;i++){const y=-22-i*25,dx=10*sin(i*2.1);box(dx,y,1160+16*rand(i),24,i===8?'#fffaf0':['#f3e2bd','#e2c696','#fbedcf'][i%3],5);box(dx,y+17,1160,7,'#b3935f66')}
    // vài góc giấy màu lòi ra: manh mối
    for(const[i,x,y,r]of[[3,14,-70,.2],[0,4,-150,-.25],[5,10,-112,.1]]){at(x,y,r,.6);poly([[-52,-14],[20,-20],[24,16],[-44,14]],'#fffaf0');poly([[-46,-9],[20,-14],[20,11],[-39,9]],[B.nean.c.da,,,'#d49a5a',,B.nean.c.toc][i]||M.cam);done()}
    done();
    const X=lerp(300,1010,mv),top=lerp(y0-34,y0-268-14*nh,smooth(mv*1.6-.5))-150*bump(mv,0,.35,.6,1);ngon([X+420,-260],[X+120,60],[X+20,top],96,B.ban.c.da);ngon([X+640,1330],[X+230,1120],[X+90,lerp(y0+44,y0+40,mv)],100,B.ban.c.da);
    vignette(.3,'#3a0f1c');done()}},
'lat-nguoc'(s){const e=s.at('thousand years'),tr=16*pow(clamp(s.t/(s.d+.4)),1.35)+s.t*.35,f=1.02;bg('#0f1f1c');const n=30;camera(960+40*sin(s.t*.7),540+24*sin(s.t*.9),1,.05*sin(s.t*.5));
  for(let i=n;i>=0;i--){const z=i+1-tr;if(z<.16||z>8.5)continue;const k=f/z,fg=clamp((z-1.5)/6),rt=.05*sin(i*1.7);at(960,540,rt,k);fade(clamp((z-.16)/.16));
    const r=1500;g.beginPath();g.rect(-r,-900,2*r,1800);g.roundRect(-300,-250,600,500,40);clip2(()=>{box(-r,-900,2*r,1800,i%2?M.reu2:'#3d6a50');for(let j=0;j<30;j++)box(-r,-900+j*60,2*r,3,alpha('#ffffff',.04));for(const e of[-1,1])for(let j=0;j<3;j++)anh((j-1)*520+e*40,e*485,400,270,e*.03*(j-1)+.02*sin(i+j),()=>nhaCua(i,j+e),{v:16});
      for(const d of[-1,1])anh(d*620,10,470,740,d*.03+.03*sin(i*3+d),()=>{g.save();g.translate(0,0);doi(i,d>0?1:0);g.restore()},{v:22})});
    g.beginPath();g.roundRect(-300,-250,600,500,40);pen('#fbedcf',12);if(fg>0){g.save();g.beginPath();g.rect(-r,-900,2*r,1800);g.roundRect(-300,-250,600,500,40);g.fillStyle=alpha('#0f1f1c',.8*fg);g.fill('evenodd');g.restore()}done()}
  glow(960,540,260,M.lua,.35+.1*sin(s.t*6));done();const p=s.on('thousand years',.4);if(p>0)tag(960,936,'1,000 years',{p,size:74,b:M.son,c:M.kem,r:-.02})},
'xoa-dan'(s){const a=s.on('cities disappear',1.3,.1,inOut),b=s.on('Then the farms',1,.05,inOut),c=s.on('Then the roads',.9,.05,inOut),d=s.on('Until there',1.3,.05,inOut),z=inOut(clamp((s.t-s.at('a few people')+.4)/1.6));
  camera(lerp(960,1150,z),lerp(540,660,z),lerp(1,1.75,z));bg(mix('#8fd3df','#2b2350',d),mix('#fbe3b0','#c25a4e',d),mix('#ffd09a','#f0925a',d));dot(1440,lerp(200,420,d),84,mix('#fff6cf','#ffd08a',d));glow(1440,lerp(200,420,d),340,'#ffe0a0',.5);mayDai(6,mix('#ffffff','#8a4a68',d));
  day(560,mix('#7fa8b8','#4a3560',d),{seed:41,amp:300,n:8,sang:mix('#b8d3d6','#8a4f74',d),tuyet:'#ffffff'});
  // băng tràn xuống
  if(d>0){g.save();fade(d);poly([[300,640],[520,470],[760,430],[1010,500],[1300,440],[1700,500],[2100,430],[2100,760],[200,760]],'#cfe6f2');poly([[520,470],[760,430],[820,760],[600,760]],'#eef9ff');poly([[1300,440],[1700,500],[1640,760],[1360,760]],'#eef9ff');for(let i=0;i<12;i++)line(340+i*140,560+30*rand(i),320+i*140,740,'#9fc4dc',6);g.restore()}
  clip(()=>g.rect(-100,-200,W+200,900),()=>{at(0,a*560);city(690,{c:'#4f7fa8',win:'#ffe9a6',h:420,n:15,seed:3});for(let i=0;i<4;i++)box(200+i*460,300,16,400,'#6b8fae');done();if(a>0&&a<1)for(let i=0;i<14;i++)dot(80+i*140,690-30*sin(a*PI)*rand(i),60*sin(a*PI)*(.6+rand(i*3)),'#e7d2b4')});
  const dat=mix('#8ab356','#8b7a45',d);box(-200,686,W+400,700,dat);box(-200,686,W+400,12,lite(dat,.25));
  // ruộng cuộn như thảm
  const fx=lerp(W+140,-160,b);if(b<1){clip(()=>g.rect(-200,690,fx+200,500),()=>{for(let j=0;j<5;j++)for(let i=0;i<8;i++){const y0=700+j*j*16+j*22,y1=700+(j+1)*(j+1)*16+(j+1)*22,q=v=>(v-960)*(1+(y0-700)/500)+960,q1=v=>(v-960)*(1+(y1-700)/500)+960,x=-100+i*280;const cc=['#e8c04a','#a8c650','#d69a3c','#6fa84a'][(i+j)%4];poly([[q(x),y0],[q(x+270),y0],[q1(x+270),y1],[q1(x),y1]],cc);for(let l=1;l<5;l++)line(q(x+l*54),y0,q1(x+l*54),y1,dark(cc,.14),6)}});if(b>0){g.fillStyle=hgrad(fx-46,fx+46,'#c98f3a','#f0d27a','#8a5f2c');g.fillRect(fx-46,676,92,480);oval(fx,676,46,20,'#a8c650');ring(fx,676,22,'#7a8f3a',6)}}
  // đường nhựa bị cỏ nuốt
  if(c<1){g.save();fade(1-c*c);const wd=lerp(1,.25,c);poly([[900-20*wd,690],[930+20*wd,690],[1180+190*wd,1200],[1120-190*wd,1200]],'#5a5d70');for(let i=0;i<6;i++){const k=frac(i/6+.02),y=lerp(690,1160,k*k);box(lerp(912,1140,k*k)-4-8*k,y,8+16*k,14+54*k,'#f7ebc6',4)}g.restore()}
  if(c>0&&d<1){g.save();fade(1-d);for(let i=0;i<46;i++){const k=rand(i+2),y=lerp(700,1120,k*k),x=lerp(915,1150,k*k)+(rand(i*5)-.5)*(60+420*k),h=(20+90*k)*outBack(clamp(c*2-rand(i*9)));for(let q=-1;q<2;q++)curve(x,y,x+q*8,y-h*.6,x+q*22*k+8*sin(T*2+i),y-h,mix(q?'#6f9a45':'#9fbb5a','#a8904c',d),5+6*k)}g.restore()}
  if(d>0){g.save();fade(d);co(760,'#a3904e',{n:90,h:40});for(let i=0;i<9;i++)oval(120+i*230,820+60*rand(i),130,16,'#eaf4fb');g.restore();
    const n=s.on('a few people',.5);if(n>0){g.save();fade(n);ng('sapi',1105,812,.42,{pose:'ngoi',c:THU[1],look:[.4,.6],dai:1});ng('sapi',1235,806,.4,{pose:'ngoi',c:{...THU[2],da:'#cf8c60',toc:'#6b3a24'},look:[-.4,.6]});g.restore()}luaTrai(1170,866,.56,{a:s.on('Until there',1.2,-.9)});if(n>0){g.save();fade(n);ng('sapi',1015,880,.46,{pose:'ngoi',look:[.8,.1],c:THU[2],rh:[96,-46]});ng('ban',1335,884,.46,{pose:'ngoi',thu:1,c:THU[0],look:[-.8,.1],lh:[-96,-50]});g.restore()}}
  co(1110,mix('#4f7a3a','#5a4a34',d),{n:44,h:110,seed:9,w:24});done()},
'co-ban'(s){const N=s.at('not the only'),C=s.at('company'),st=s.on('gets strange',.6);camera(lerp(1000,940,s.p),540,lerp(1.12,1,smooth(s.p)));bg('#140c30','#2c1648','#5c2548');stars({n:90,seed:9});day(560,'#2a1644',{seed:44,amp:190,sang:'#43245a'});for(let i=0;i<9;i++){const x=80+i*236;box(x,-60,54+30*rand(i),860,'#1f1236');box(x+30,-60,20,860,'#2f1a48')}box(-200,760,W+400,600,'#3a1a38');glow(1120,800,900,M.cam,.38);
  // bốn dáng quanh lửa: đôi mắt hiện trước, thân hiện sau
  const Ds=[['nean',800,850,1.35,1],['deni',1500,860,1.4,1],['flor',1160,770,1.35,0],['nale',1790,840,1.3,0],['nean',590,790,1.05,0]];Ds.forEach((d,i)=>{const m=smooth((s.t-s.at('gets strange')-i*.22)/.4),b=smooth((s.t-N+.2-i*.18)/.8);if(m<=0)return;const vay=d[0]==='flor'?smooth((s.t-C)*4):0;
    if(b>0){g.save();fade(b);ng(d[0],d[1],d[2],d[3],{pose:d[4]?'ngoi':'stand',den:'#25102f',look:[(1120-d[1])/900,0],rh:vay?[84,lerp(6,-175,vay)+0]:undefined,bong:0,seed:i+2});g.restore()}
    const[hx,hy]=dauO(d[0],d[1],d[2],d[3],d[4]),p=B[d[0]],sh=blink(T,i*2.1+1);g.save();fade(m);for(const e of[-1,1]){const X=hx+e*p.ed*p.hs*d[3],Y=hy+(104*1.15+p.ey)*p.hs*d[3];glow(X,Y,46,M.lua,.55);oval(X,Y,11,max(1,9*(1-sh)),M.lua2);oval(X+3,Y,4,5*(1-sh),'#3a1220')}g.restore()
    if(b>.2){const c=alpha(M.cam,.75*b);const q=hx<1120?1:-1;g.beginPath();g.ellipse(hx,hy+6*d[3],(p.ew+9)*p.hs*d[3],112*p.hs*d[3],0,q>0?-1.1:PI-1.0,q>0?1.0:PI+1.1);pen(c,6)}});
  luaTrai(1120,890,1.25);
  // bạn, nhìn từ sau lưng
  const g0=.05*s.on('not the only',.5);ng('ban',330,1690,2.9,{back:1,thu:1,c:THU[0],hd:.06+g0,bong:0,lh:[-90,-30],rh:[120,-60]});g.save();fade(.8);curve(560,560,600,700,560,840,alpha(M.cam,.0),1);g.restore();leafy(1880,1150,1.1,-.4,{a:'#160a22',b:'#241232'});vignette(.4)
  ;done()},
'sau-dom-lua'(s){const A=1.1,E=s.at('Six different')+.1;space({c:['#0b0824','#1a1040','#2f1650'],neb:['#5a1f6c','#8f3a4b','#1c4f78'],seed:6});const L0=66+s.t*1.6,A0=16,k=smooth(s.t/2.4),z=s.on('on one planet',1.2);camera(960,lerp(400,540,k),lerp(1.5,1,k)*(1-.06*z));quaCau(960,650,560,L0,A0,i=>smooth((s.t-A-i*(E-A-.6)/6.2)/.35),s);done();const p=bump(s.t,A,A+.3,E+1.6,E+2);if(p>0)text(240,300,String(clamp(floor((s.t-A)/((E-A-.6)/6.2))+1,1,6)),260,{c:M.lua,w:900})},
'con-mot'(s){const O=s.at('there is one'),K=s.at('question')-.1,z=inOut(clamp((s.t-.7)/2.2)),q=smooth((s.t-O+.1)/1.7);space({c:['#070516','#151038','#3a1846'],neb:['#8f3a4b','#5a1f6c','#1c4f78'],seed:11});
  camera(lerp(1000,640,z),lerp(610,700,z),lerp(.88,1.42,z),lerp(.1,-.13,z));glow(1500,120,520,'#ffb46a',.35);quaCau(960,1400,1250,64-s.t*1.5,-22,i=>i?1-smooth((s.t-.35-(5-i)*.24)/.24):1.25,s,q);for(let i=1;i<6;i++){const u=s.t-.55-(5-i)*.24;if(u<0||u>1.3)continue;const Q=SAU[i],[x,y,w]=chieu(Q[1],Q[2],64-s.t*1.5,-22);if(w>.05)puff(960+x*1250,1400+y*1250-20,u,{r:34,c:'#8a7a96',rise:70,dur:1.3})}done();
  const m=clamp((s.t-K)/.8);if(m>0){const c=s.at('scissors'),op=s.t<c?.75:lerp(.75,.03,inCubic((s.t-c+.1)/.3));g.save();fade(.66);keo(lerp(-500,700,outCubic(m)),lerp(-200,470,outCubic(m)),2.3,2.35,op,{c:'#07030f',cn:'#07030f',bong:1});g.restore()}},
'nghi-pham'(s){const E=s.at('every picture'),k=inOut(clamp((s.t+.35)/(E+.1))),X=lerp(300,3190,k),sag=x=>120+46*sin((x%960)/960*PI),z=inOut(clamp((s.t-E-.15)/.55));
  const day0=()=>{bg('#173a35','#3f7a55','#c9c564');for(let i=0;i<7;i++){const x=frac((i*330-X*.35)/2500)*2500-300;box(x+0,-50,70,1200,i%2?'#1f4a40':'#285a48')}for(let i=0;i<5;i++)glow(i*480-frac(X*.0004)*480,300,260,'#f4e88a',.22);g.save();g.translate(960-X,0);
    g.beginPath();g.moveTo(-1400,120);for(let x=-400;x<4400;x+=60)g.lineTo(x,sag(max(0,x)));pen('#e9cf9f',9);
    [nhaDi,nhaTuyet,nhaCo,0].forEach((f,i)=>{const x=300+i*960,r=.035*sin(T*1.5+i*2),y=sag(x);at(x,y,r);if(f)anhNho(0,262,.39,0,f,{goc:0});else anh(0,420,700,760,0,()=>chanDung(340,360,{smile:s.t>E+.5?-.35:.95,look:s.t>E+.35?[1,-.1]:[0,0]}),{goc:0});for(const d of f?[-1,1]:[-1,1]){box(d*250-15,-30,30,92,'#d98a4a',8);box(d*250-15,-30,12,92,'#f0b070',6)}done()});g.restore()};
  camera(960,lerp(540,470,z),lerp(1,1.5,z));day0();const lx=960+150*sin(s.t*2.2)*(1-z)+(1-z)*0,ly=560+40*cos(s.t*1.7)-z*0,R=250;if(z<1){const fy=outCubic(clamp((s.t-E+.05)/.45))*1100;at(0,fy);line(lx+R*.7,ly+R*.7,lx+R*1.75,ly+R*1.75,'#4a1d22',64);line(lx+R*.8,ly+R*.8,lx+R*1.7,ly+R*1.7,M.son,44);clip(()=>g.arc(lx,ly,R,0,TAU),()=>{g.save();g.translate(lx,ly);g.scale(1.55,1.55);g.translate(-lx,-ly-fy*0);day0();g.restore();shine(lx-10,ly-10,R*.95,.35)});ring(lx,ly,R+8,'#4a1d22',34);ring(lx,ly,R+8,M.kem3,22);done()}
  leafy(-20,1130,1.1,.3,{a:'#0d2622',b:'#16392f'});leafy(1930,1130,1,-.3,{a:'#0d2622',b:'#16392f'});done()}});
const clip2=f=>{g.save();g.clip('evenodd');f();g.restore()};
// sáu đốm lửa trên địa cầu: mỗi đốm một màu, một dáng người bóng tối
const SAU=[['ban',36,4,'#7fe0a0'],['nean',10,47,'#ff8b3d'],['deni',86,50,'#ffd04a'],['sapi',104,-3,'#ff6a5a'],['flor',122,-11,'#c79bff'],['nale',122,18,'#6fd6ff']];
const _trong=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const DEN=(()=>{const o=[];for(let i=0;o.length<420&&i<9000;i++){const x=-18+rand(i*1.31)*170,y=-36+rand(i*2.17+5)*98;if(BO.some(p=>_trong(x,y,p)))o.push([x,y])}return o})();
function quaCau(cx,cy,r,L0,A0,mo,s,phu=0){diaCau(cx,cy,r,L0,A0,{bien:'#12304e',dat:'#4f7d4c',toi:.3,bang:.85,ve(f){if(phu>0){const o=f(36,4);DEN.forEach(([a,b],i)=>{const[x,y,z]=f(a,b),d=hypot(x-o[0],y-o[1])/r;if(z>.05&&phu*2.4>d+.3*rand(i)){glow(x,y,20,'#ffd98a',.55);dot(x,y,3.4,'#fff3c8')}})}}});
  SAU.forEach((q,i)=>{const m=mo(i),a=PI/180,[x,y,z]=chieu(q[1],q[2],L0,A0),X=cx+x*r,Y=cy+y*r;if(m<=0||z<.1)return;const k=.78+.22*z,bt=outBack(m);glow(X,Y-14,150*m,q[3],.75*m);glow(X,Y-10,70*m,'#fff3c8',.8*m);at(X,Y,0,.36*k*bt);flame(0,14,1.25,{seed:i*3,c:[q[3],lite(q[3],.35),'#fffbe0']});done();if(!phu||i===0)ng(q[0],X+(i===3?-44:44)*k,Y+8,.3*k*bt,{den:'#0a0618',bong:0,dir:i===3?1:-1})})}
KZ.enter({'anh-cua-ban':{type:'cut'},'lat-nguoc':{type:'zoom',len:.7,x:960,y:540},'xoa-dan':{type:'fade',len:.5,c:'#ffe9a6'},'sau-dom-lua':{type:'zoom',len:.7,x:1120,y:800},'nghi-pham':{type:'wipe',len:.5,dir:'left'}});
