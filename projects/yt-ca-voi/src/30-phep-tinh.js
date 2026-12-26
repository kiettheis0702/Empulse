// ===== CHƯƠNG 3–4: PHÉP TÍNH SỤP, LOẠI DẦN LỜI GIẢI
function veSo(x,y,r,s=1,c='#ffd24a'){at(x,y,r,s);box(-46,-26,92,52,c,5);box(-46,-26,18,52,dark(c,.2),4);dot(8,-4,11,SH.d);box(-8,14,40,6,dark(c,.35),3);done()}
function xeTai(x,y,s,i,t=T){at(x,y+2*abs(sin(t*11+i)),0,s);softShadow(-20,8,240,18,.3);const c=['#ff6b57','#2fb7a8','#8f6cf0','#ff9f43'][i%4];for(let k=0;k<38;k++){const u=rand(k+i*50),h=rand(k*3+i);veSo(-226+u*290,-196-h*(120-90*abs(u-.5)*2),(rand(k*7)-.5)*2.2,.62,['#ffd24a','#fff3d6','#ffb08f'][k%3])}
  box(-250,-190,330,130,dark(c,.12),8);for(let k=0;k<6;k++)box(-240+k*54,-180,34,110,c,4);box(-250,-66,470,30,'#33304f',6);khoi('M92-60V-170Q94-186 112-186H176Q194-184 202-160L222-110V-60Z',c,{dx:-6,dy:-8});path('M120-164H170Q180-162 186-146L196-116H120Z','#c9f4ff');box(206,-86,20,18,'#fff2a8',5);for(const w of[-190,-110,160]){dot(w,-32,34,'#23203a');at(w,-32,t*9);dot(0,0,17,'#cfd6e4');box(-3,-16,6,32,'#7b86a0');done()}done()}
function nonLa(x,y,s,r=0){at(x,y,r,s);path('M-110 30Q-50-20 0-74Q50-20 110 30Q0 62-110 30Z','#f2dca0');path('M0-74Q50-20 110 30Q60 46 20 48Q24-20 0-74Z','#d9b96a');for(let i=1;i<4;i++)curve(-110+i*26,30-i*22,0,58-i*26,110-i*26,30-i*22,'#c9a552',3);done()}
// đầu thú ló khỏi ngăn kéo
function dauThu(k,x,y,s,o={}){at(x,y,.06*sin(T*3+k),s);const C=[['#f2a53a','#a8501f'],['#8a6a55','#5f4538'],['#f4efe6','#ffb0b8'],['#a9764a','#f0c79a'],['#9aa7b8','#6d7a8d'],['#ff9f43','#7a3a1a'],['#6fae58','#3f7a3a'],['#e9b0a6','#c97f7a']][k%8];
  if(k%8===0){for(let i=0;i<12;i++)dot(cos(i/12*TAU)*58,sin(i/12*TAU)*58,28,C[1]);dot(0,0,58,C[0])}
  else if(k%8===2){for(const d of[-1,1]){oval(d*24,-84,17,52,C[0],d*.12);oval(d*24,-84,8,38,C[1],d*.12)}dot(0,0,54,C[0])}
  else if(k%8===6){dot(-28,-44,24,C[0]);dot(28,-44,24,C[0]);oval(0,0,66,50,C[0])}
  else{for(const d of[-1,1]){dot(d*46,-40,24,C[1]);dot(d*46,-40,14,mix(C[0],'#ffffff',.3))}dot(0,0,58,C[0]);if(k%8===3)oval(0,10,44,38,C[1]);if(k%8===5)for(const d of[-1,1])for(let i=0;i<3;i++)line(d*56,-10+i*16,d*36,-8+i*14,C[1],7)}
  oval(0,22,26,19,lite(C[0],.5));oval(0,12,11,8,'#3a2230');eyes(0,-12,13,{gap:3.2,look:o.look||[.2,.2],shut:blink(T,k)});curve(-12,28,0,38,12,28,'#3a2230',4);done()}
// bảng chứng cứ lớn. o: {day:[p0,p1,p2], khan:[0..1 khăn rơi], gach:[giây đã qua], goc:0..1}
const TRIO=[[830,350],[1230,300],[1625,380]];
function bangChung(o={}){const {day=[0,0,0],khan=[0,0,0],gach=[-1,-1,-1],goc=0,hoi=[1,1,1]}=o;
  stamp('bang',0,0,W,H,()=>{g.fillStyle=vgrad(0,H,PT.tuong2,PT.tuong,'#46602f');g.fillRect(0,0,W,H);for(let i=0;i<24;i++)box(i*84,0,42,H,'#ffffff0c');box(96,52,1728,880,'#1c1408',18);box(84,36,1752,884,PT.go,18);box(84,36,1752,14,'#b57a3e',8);box(116,68,1688,820,'#dba45e');for(let i=0;i<900;i++)dot(120+rand(i)*1680,72+rand(i*3.7)*812,1.5+2.4*rand(i*5),i%3?'#c48a44':'#ecc184');box(116,68,1688,16,'#00000022')});
  // giấy ghi chú phụ
  for(const[x,y,w,h,r,c]of[[600,720,210,150,.05,'#fff3b0'],[1010,730,230,140,-.06,'#c9f0e4'],[1440,735,200,150,.04,'#ffd9c9']]){at(x,y,r);box(-w/2+5,-h/2+8,w,h,'#00000026',3);box(-w/2,-h/2,w,h,c,3);for(let i=0;i<4;i++)box(-w/2+20,-h/2+30+i*26,(w-40)*[.9,.6,.8,.4][i],8,'#8a7a5a99',4);ghim(0,-h/2+8,'#2fb7a8');done()}
  const pos=i=>i===2?[lerp(TRIO[2][0],1660,goc),lerp(TRIO[2][1],690,goc)]:TRIO[i];
  anh(350,400,430,380,-.05,()=>{g.fillStyle=vgrad(-170,170,'#0f6fba','#6fdfe8');g.fillRect(-250,-200,500,420);caVoi(0,-10,.4,{lod:1})},{gc:'#e8263c'});
  for(let i=0;i<3;i++){const[x,y]=pos(i);anh(x,y,330,350,[.04,-.05,.06][i],[()=>{g.fillStyle='#8fe3c9';g.fillRect(-200,-200,400,400);tbHien(0,0,104,{seed:3,k:'lam'})},()=>{g.fillStyle='#ffd98a';g.fillRect(-200,-200,400,400);box(-200,40,400,200,'#3fa9c9');at(0,66,.04*sin(T*2),1.0);path('M-110-20H110Q80 40 0 40Q-80 40-110-20Z','#8a5a2b');tbHien(0,-50,52,{k:'ngoc',shut:1,mood:0});done()},()=>{g.fillStyle=vgrad(-170,170,'#0c4a9a','#0a2f73');g.fillRect(-200,-200,400,400);at(0,-20,0,.62);thoLan(0,0,1);done()}][i],{});
    const k=khan[i];if(k<1){at(x,y+k*k*700,[.04,-.05,.06][i]+k*.7);khoi('M-176-172Q-90-160 0-172Q90-160 176-172C186-60 170 60 182 176Q120 150 70 178Q10 150-50 180Q-120 152-182 176C-168 60-186-60-176-172Z',['#2a8f9c','#23788f','#1d6380'][i],{dx:-8,dy:-10});for(let q=-1;q<2;q++)curve(q*70,-150,q*70+18,0,q*70-6,150,'#0b3d5266',8);if(hoi[i]>.02){at(0,0,0,hoi[i]);text(0,44,'?',150,{c:'#ffe0b0',w:900,qa:k<=0&&hoi[i]>.9});done()}done()}
    if(day[i]>0){chiDo(350,228,x,y-172,day[i],{sag:[40,16,26][i]*(1-goc*(i===2?.6:0))});if(day[i]>=1)ghim(x,y-172)}
    dauLoai(x,y-10,gach[i],.92,-.22,!o.nen)}
  ghim(350,228)}
function thoLan(x,y,s,o={}){const {t=T,dir=1,den=1,tay}=o;at(x,y,.06*sin(t*1.5),s*dir,s);const q=.3*sin(t*5);for(const d of[-1,1]){limb(d*16,64,d*26+20*sin(t*5+d),150,50,50,d,'#23366b',26);oval(d*26+20*sin(t*5+d),160,34,12,'#ffd24a',.3)}khoi('M-54-20C-60-60 60-60 54-20C62 40 50 82 0 82C-50 82-62 40-54-20Z','#ff9f43',{dx:-5,dy:-8,rim:4});box(-52,20,104,16,'#23366b');box(-86,-30,36,96,'#ffd24a',16);const h=tay||[96,10+8*sin(t*3)];limb(40,-14,h[0],h[1],42,42,-1,'#ff9f43',24);dot(h[0],h[1],14,'#23366b');
  dot(0,-78,62,'#cfd6e4');dot(0,-78,50,'#1b2b5c');clip(()=>g.arc(0,-78,50,0,TAU),()=>{dot(4,-70,40,'#ffcf9f');eyes(10,-78,8,{gap:4,look:[.6,0]});mouth(10,-58,16,{smile:.3});path('M-50-120H60V-96Q0-110-50-84Z','#2a1746')});path('M-34-110Q-20-124 0-124','#ffffff',7);if(den){dot(46,-126,15,'#fff2a8')}done()}
const xeMay=(x,y,s,c,i,rider)=>{at(x,y+3*abs(sin(T*16+i)),-.05+.02*sin(T*9+i),s);softShadow(0,12,150,16,.35);for(const w of[-92,96]){dot(w,-34,46,'#23203a');dot(w,-34,30,'#8a93ad');at(w,-34,T*16);for(let q=0;q<4;q++)line(0,0,cos(q*PI/2)*28,sin(q*PI/2)*28,'#4a5270',5);done()}khoi('M-140-96C-130-128-60-130-24-108C0-80 20-70 46-84L70-150L96-160L110-100C120-70 100-46 70-44H-60C-100-44-140-60-140-96Z',c,{dx:-6,dy:-9,rim:5});path('M-134-116C-120-144-50-142-22-116C-40-104-110-102-134-116Z','#33304f');line(76,-150,98,-198,'#33304f',11);line(98,-198,66,-206,'#33304f',10);dot(112,-132,15,'#fff2a8');glow(150,-130,70,'#fff2a8',.7);if(rider)rider();done()};
KZ.enter({'nguoi-cao':{type:'wipe',dir:'right',len:.55},'chuot-va-nguoi':{type:'cut'},'kho-ho-so':{type:'push',dir:'up',len:.55},'loi-giai-mot':{type:'zoom',x:830,y:350,len:.75},'loi-giai-hai':{type:'flash',len:.4,c:'#fff3d6'},'loi-giai-ba':{type:'wipe',dir:'up',len:.6},'loai-hai':{type:'iris',x:1330,y:700,len:.6}});
KZ.film({
've-so-xui'(s){
  const pan=smooth((s.t-s.at('Cá voi')+.75)/1.0),X=pan*1920;bg('#ff9f6b','#ffd07a','#fff0b8');rays(960,900,{n:22,a:.2,r:2000,c:'#fff7d0'});
  for(let i=0;i<4;i++)cloud(200+i*560-X*.15,150+60*(i%2),1,'#fff6e0');for(let j=0;j<9;j++){const x=-100+j*470-X*.45;box(x,430-60*(j%3),330,700,['#e8747a','#f29a5c','#c9608a'][j%3],10);for(let r=0;r<6;r++)for(let q=0;q<4;q++)if(rand(j*9+r*4+q)<.75)box(x+34+q*72,470-60*(j%3)+r*70,42,46,'#ffe9b0',5)}
  g.save();g.translate(-X,0);
  for(let i=0;i<24;i++){const x=i*170;curve(x,90,x+85,150,x+170,90,'#8f4358',4);poly([[x+50,122],[x+110,122],[x+80,186]],['#2fb7a8','#ff6b57','#8f6cf0'][i%3])}
  box(-100,900,4200,300,'#7a4a78');box(-100,900,4200,18,'#a9689c');for(let i=0;i<30;i++)box(-60+i*150,1000,84,12,'#ffd98a',5);
  // lồng quay
  const ca=s.t*1.5;at(560,540);line(-250,360,-120,40,'#6b4320',30);line(250,360,120,40,'#6b4320',30);line(-120,40,-280,360,'#8a5a2b',18);box(-320,346,640,32,'#6b4320',10);dot(0,0,304,'#c98613');dot(0,0,284,'#5b2a6e');clip(()=>g.arc(0,0,284,0,TAU),()=>{for(let i=0;i<30;i++){const a=ca+i*2.4,r=80+170*sqrt(rand(i+2)),bx=cos(a*.6+i)*r*.95,by=120-abs(sin(a+i))*230*rand(i*3+1)+60*rand(i);tbHien(bx,by,46,{seed:i+2,k:['lam','ngoc','vang','hong'][i%4],mat:1})}keNoiLoan(90*cos(s.t*1.1),40+120*sin(s.t*1.6),50,{tua:.4})});ring(0,0,294,'#ffd24a',14);for(let i=0;i<8;i++){const a=ca*.6+i*PI/4;line(cos(a)*284,sin(a)*284,cos(a)*60,sin(a)*60,'#ffd24a66',7)}shine(0,0,290,.5);const hx=cos(ca*2)*70,hy=sin(ca*2)*70;line(0,0,hx,hy,'#ffd24a',18);dot(hx,hy,24,SH.c);done();
  // bạn cầm một xấp
  const bk=s.on('Bạn cầm',.5,.2,outBack);folk(0,1220,960,2.3,{look:[-.4,-.1+.6*bk],smile:.7,mood:.3*bk,rh:[60,-60],lh:[34,-60],bun:false});if(bk>0){for(let i=0;i<7;i++)veSo(1220+88+i*7,960-92*2.3-110+80*(1-bk)-0,-.55+i*.17,1.5*bk)}
  // cá voi kéo xe tải
  const go=s.t-s.at('Cá voi'),wx=3080+max(0,go)*40,wy=420+16*sin(s.t*2);for(let i=0;i<3;i++)xeTai(3240-i*540+max(0,go)*40,900,1.18,i);
  const P=caVoi(wx,wy,1.35,{amp:.7,sp:.5,look:[-.5,.7],smile:.9});const m=P(.14,-1);nonLa(m[0]-110,m[1]-6,1.5,.08);chiDo(...P(.9,.9),3240+250+max(0,go)*40,770,1,{sag:60,w:11,c:'#e3b06a'});
  g.restore();for(let i=0;i<16;i++){const k=frac(rand(i)+s.t*.22);if(pan>.2)veSo(rand(i*3)*W+60*sin(s.t*2+i),-60+k*1200,s.t*2+i,.8*pan,i%2?'#ffd24a':'#ffb08f')}},
'nguoi-cao'(s){
  const cat=s.at('cứ cao thêm')-.12,C=[{top:'#ff6b57',leg:'#33407a',hair:'#3a1c4a'},{top:'#ffb13d',leg:'#5a2f7a',hair:'#1c123b'},{top:'#8f6cf0',leg:'#25407f',hair:'#7a2d4d'},{top:'#ff8fa0',leg:'#33407a',hair:'#24123f'},{top:'#3a8fe0',leg:'#4a2670',hair:'#5a2a1a'}];
  if(s.t<cat){const dg=s.at('hơn một triệu'),lui=smooth((s.t-dg+.7)/1.8);bg('#2fb7a8','#8fe3c9','#d8f7e0');camera(960,lerp(560,540,lui),lerp(1.06,.8,lui));
    for(let i=-2;i<7;i++){box(120+i*450,90,330,360,'#f3fff6',16);box(136+i*450,106,298,328,'#a8ecf2');cloud(230+i*450+20*sin(s.t*.4+i),250,.7,'#fff');box(278+i*450,90,14,360,'#f3fff6')}
    box(-900,520,W+1800,14,'#ffffff66');for(let i=0;i<13;i++)box(30,300+i*46,i%2?46:80,7,'#0f6f6a');box(-900,900,W+1800,700,'#f7c873');box(-900,900,W+1800,20,'#ffe0a0');
    for(let i=0;i<5;i++){const sc=1.72+.17*i;folk([2,1,2,3,4][i],420+i*300,944,sc,{bun:i%2===0,c:C[i],look:[.6*sin(s.t*.9+i),-.1+.6*lui],smile:.85})}
    // đám đông tràn vào phía trước
    for(let j=0;j<7;j++)for(let i=0;i<34;i++){const k=outBack((s.t-dg+.5-rand(i+j*30)*.7-j*.06)/.45);if(k>0)nguoiTi(-330+i*78+(j%2)*39,990+j*58+(1-k)*300+5*sin(s.t*4+i*2+j),3.5,i*5+j*7+(i%4),{gio:rand(i*3+j)<.18})}
    done();return}
  // cận cảnh: hai người lệch nhau 10 cm, hai chồng gạch nguy cơ 25 và 29 viên (25 × 1,16)
  const u=s.t-cat,do1=outCubic((u-.25)/.6),pc=s.at('nguy cơ'),pt=s.at('mười sáu phần trăm'),ba=s.at('không phải bản án'),nho=s.at('Mức tăng');
  camera(lerp(1010,960,smooth(u/3)),540,lerp(1.1,1,smooth(u/3)));bg('#5b3fb0','#8f6cf0','#ffb08f');for(let i=0;i<16;i++)box(-60+i*130,-60,60,900,'#ffffff0c');
  box(60,40,900,900,'#fff1d0',12);for(let i=0;i<19;i++)box(60,90+i*46,i%5?60:120,7,'#c9508a');for(let i=0;i<19;i++)box(i%5?900:840,90+i*46,i%5?60:120,7,'#c9508a');box(-60,930,W+120,260,'#3d2a80');box(-60,930,W+120,20,'#7a5bd8');
  const s1=2.35,s2=s1*1.1,y1=1010-330*s1,y2=1010-330*s2,vay=u>nho-cat;const nem=clamp((s.t-ba-.35)/1.1);
  folk(0,292,1010,s1,{bun:false,c:C[0],look:[.7,-.35],smile:.8,rh:vay?[72,-150+16*sin(s.t*9)]:undefined});folk(4,724,1010,s2,{bun:false,c:C[4],dir:vay?1:-1,look:vay?[.7,-.2]:[.6,.3],smile:.8,rh:vay?[lerp(80,96,nem),lerp(-120,-60-60*sin(nem*PI),nem)]:undefined});
  if(do1>0){box(130,y1-10,410*do1,9,'#c9508a',4);box(486,y2-10,400*do1,9,'#c9508a',4);if(do1>.9){arrow(512,y1-4,512,y2+2,SH.d,11,smooth((u-.8)/.4))}}tag(512,y2-62,'+10 CM',{p:s.on('mười xen ti mét',.4),size:64,b:'#c9508a'});
  // hai chồng gạch
  const gach=(x,n,p)=>{for(let i=0;i<n;i++){const k=outBack((p-i*.022)/.25);if(k<=0)continue;const q=i%5,r=floor(i/5),them=i>=25;box(x+q*64,868-r*62-(1-k)*300,58,56,them?SH.c:'#ffd24a',8);box(x+q*64+6,874-r*62-(1-k)*300,30,8,'#ffffff88',4)}};
  box(1010,300,870,632,'#ffffff1c',14);for(let i=1;i<10;i++)line(1030,930-i*62,1860,930-i*62,'#ffffff2a',3);{gach(1080,25,9);gach(1510,s.t>pt-.1?29:25,s.t<pt-.1?9:s.t-pt+.75);box(1060,926,350,18,'#fff1d0',6);box(1490,926,350,18,'#fff1d0',6)}
  tag(1670,440,'+16%',{p:s.on('mười sáu phần trăm',.45),size:84,b:SH.d});
  // tờ "bản án" rơi xuống, người cao bắt lấy, gấp máy bay ném đi
  const ro=smooth((s.t-nho)/.8);if(ro>0&&nem<1){const X=lerp(1130,724+96*s2,ro)+nem*1500,Y=lerp(-200,1010-(92+100)*s2+40,ro)-sin(nem*2.4)*300;at(X,Y,nem>0?-.15:.25*sin(s.t*4)*(1-ro),1);if(nem<=0){box(-70,-90,140,180,'#fffaf0',6);for(let i=0;i<4;i++)box(-48,-56+i*30,[96,70,90,50][i],8,'#b9a9d8',4);dot(34,62,17,SH.d)}else{path('M110 0L-90-52L-46 0L-90 40Z','#fffaf0');path('M110 0L-46 0L-90 40Z','#cfc2ea')}done()}
  leafy(-10,1130,1.0,.5,{a:'#2a1a66',b:'#5b3fb0'});leafy(1930,1130,1.0,-.5,{a:'#2a1a66',b:'#5b3fb0'});done()},
'chuot-va-nguoi'(s){
  const a=s.at('gấp cả nghìn lần'),n=1000*smooth((s.t-a+.5)/1.7),b=s.at('sống lâu'),nn=clamp((s.t-b+.1)/1.6)*30,sap=s.on('hỏng bét',.4);
  bg('#ffcf3d','#ffe07a');poly([[900,-20],[W+20,-20],[W+20,H+20],[700,H+20]],'#19a7c4');poly([[884,-20],[900,-20],[700,H+20],[684,H+20]],'#fff');for(let i=0;i<24;i++)dot(60+rand(i)*680,80+rand(i*3)*700,8+16*rand(i*7),'#ffffff40');
  // đúng 1.000 lọ tế bào bên người, 1 lọ bên chuột
  const lo=(x,y,r)=>{box(x-r*.72,y-r*.8,r*1.44,r*1.8,'#eafcff',r*.3);dot(x,y+r*.16,r*.58,'#3a8fe0');dot(x-r*.06,y+r*.12,r*.24,'#2a5fc4');box(x-r*.5,y-r*1.06,r,r*.32,'#ff6b57',r*.1)};
  for(let i=0;i<floor(n);i++){const c=i%40,r=floor(i/40),x=1880-c*24.6,y=844-r*29.5;const ed=900-(y+20)/1100*200;if(x<ed+30){continue}lo(x,y,11.5)}
  box(-20,880,W+60,220,'#e39a2c');poly([[721,880],[W+20,880],[W+20,H+20],[684,H+20]],'#0f7f9c');
  const nhay=abs(sin(s.t*5))*18*sap*(s.t<a);chuot(330,900-nhay,2.15,{look:[.8,-.3-.3*smooth((s.t-a)/1)],mood:smooth((s.t-a)/.6),open:s.t>a+.3&&s.t<b?.7:0,lh:[40,-70],rh:[78,-84]});at(330+58*2.15,900-nhay-84*2.15);lo(4,-10,62);done();
  folk(1,1240,930,2.15,{dir:-1,look:[.6,.1],smile:.7,rh:[62,-70],lh:[-60,-20]});
  // nến tuổi: 1 và 30
  const kc=s.on('sống lâu',.5,.3,outBack);if(kc>0){const nen=(x,y,h,i,on)=>{box(x-6,y-h,12,h,i%2?'#ff6b57':'#fff',4);if(on)flame(x,y-h,.17,{seed:i})};at(560,1000,0,kc);nen(0,-50,60,0,1);khoi('M-60-54H60V20Q0 34-60 20Z','#ff8fa0',{dx:-4,dy:-6});path('M-64-58H64V-34Q48-14 34-34Q18-10 0-34Q-18-10-34-34Q-48-14-64-34Z','#fff6e6');done();
    at(1330,1010,0,kc);for(let i=0;i<30;i++)nen(-480+i*33,-60,62,i,nn>i);khoi('M-510-64H510V34Q0 50-510 34Z','#ff8fa0',{dx:-4,dy:-8});g.beginPath();g.moveTo(-514,-68);g.lineTo(514,-68);g.lineTo(514,-40);for(let i=0;i<16;i++)g.quadraticCurveTo(514-(i+.5)*64.25,-6,514-(i+1)*64.25,-40);g.closePath();fill('#fff6e6');done()}
  tag(1390,96,'× 1.000 TẾ BÀO',{p:s.on('gấp cả nghìn lần',.45),size:70,b:'#0b4f6e'});const eq=s.t-s.at('hỏng bét');for(const d of[-1,1])if(eq<1.2){at(800+(eq>0?d*eq*130:0),300+(eq>0?eq*eq*900:0),eq>0?d*eq*1.6:0,outBack(s.t/.5));clip(()=>g.rect(d<0?-130:0,-130,130,260),()=>{dot(5,8,104,'#00000030');dot(0,0,104,'#fff');dot(0,0,88,'#7a2338');box(-48,-30,96,20,'#fff',6);box(-48,10,96,20,'#fff',6)});done()}burst(800,300,eq,{r:260,c:['#fff','#7a2338','#ffd24a']})},
'khong-hon-may'(s){                              // phòng lấy lời khai
  const a=s.at('gấp bội'),b=s.at('chẳng chênh'),up=outCubic((s.t-a+.5)/.5),dn=outBack((s.t-b+.1)/.6),h=lerp(150,1500,up)*(1-clamp((s.t-b+.1)/.35))+190*clamp((s.t-b+.1)/.35)*(dn>0?lerp(.85,1,dn):1),[jx,jy]=shake(12*exp(-max(0,s.t-a)*3)*(s.t>a-.35));
  camera(960+jx,540+jy,1.02);bg('#e0a93a','#c98a24');stamp('gach',-60,-60,W+120,820,()=>{g.fillStyle=vgrad(0,820,'#6f8a45','#8ea65a');g.fillRect(0,0,W+120,820);for(let r=0;r<11;r++)for(let q=0;q<17;q++)box(q*128-(r%2?64:0),r*76,120,68,(q+r*3)%5?'#ffffff10':'#00000014',4)});box(-60,756,W+120,20,'#4d5a2c');
  // bảng biểu đồ trên tường
  const s0=s.on('Đáng lẽ',.5,.1);box(1010,150,700,560,PT.go2,10);box(1026,166,668,528,'#fff6dd');for(let i=0;i<5;i++)line(1050,250+i*92,1670,250+i*92,'#e6d8ae',4);
  const cot=(x,hh,c)=>{box(x-85,610-hh,170,hh,c,8);box(x-85,610-hh,46,hh,lite(c,.25),8)};cot(1200,170*s0,'#c98a5a');if(h>560){for(let i=0;i<9;i++){const w=s.t-a+.3,aa=-PI*(.15+.7*i/8);if(w>0&&w<1.2)at(1520+cos(aa)*w*520,60+sin(aa)*w*260+w*w*520,w*7+i,1),poly([[-26,-16],[22,-20],[28,14],[-18,20]],'#8ea65a'),done()}poly([[1390,-60],[1650,-60],[1624,40],[1580,22],[1540,56],[1490,24],[1440,48],[1404,14]],'#2b351a')}cot(1520,h*s0,SH.c);line(1046,610,1674,610,'#4a2f1a',8);text(1200,652,'CHUỘT',42,{c:'#4a2412'});text(1520,652,'NGƯỜI',42,{c:'#4a2412'});
  if(s.t>b){const k=s.t-b;for(let i=0;i<3;i++){const q=clamp((k-.1*i)/.8);if(q>0&&q<1){g.save();fade(1-q);curve(1400-q*60,460-q*120+i*40,1380-q*90,430-q*120+i*40,1410-q*110,400-q*120+i*40,'#ff98a0',9);g.restore()}}}
  // đèn treo đung đưa
  const w=.16*sin(s.t*1.8);at(520,-110,w);line(0,0,0,260,'#2b351a',8);g.save();fade(.42);poly([[-90,300],[90,300],[420,1000],[-420,1000]],vgrad(300,1000,'#fff3b0',alpha('#fff3b0',0)));g.restore();path('M-110 300Q-90 220 0 220Q90 220 110 300Z','#2f8f5f');oval(0,302,60,15,'#fffbe0');done();
  const nv=s.on('ngơ ngác',.4,.3);chuot(520,930,2.2,{look:[lerp(.9*(h>600?1:.5),0,nv),h>600?-.9:-.1],mood:h>600||nv>0?1:0,lh:[lerp(-6,-66,nv),lerp(-70,-116,nv)],rh:[lerp(50,96,nv),lerp(-70,-116,nv)],open:h>600&&s.t<b?.8:0,smile:.2});
  box(-60,850,W+120,320,'#7a4c22');box(-60,850,W+120,26,'#a96d35');at(860,846);box(-46,-14,92,16,'#33304f',5);line(0,-14,0,-90,'#33304f',9);line(0,-90,-22,-112,'#33304f',9);dot(-28,-120,20,'#8a93ad');done();at(230,842);path('M-34-60H34L28 6H-28Z','#c9f4ff99');box(-28,-34,56,38,'#6fc6e8aa',4);done();done();vignette(.3,'#1a2410')},
'kho-ho-so'(s){
  const mo=s.at('mở hồ sơ'),bd=s.on('Tỉ lệ chết',1,.5,inOut),z=lerp(1.35,1,smooth(s.t/2.4));bg('#0f4f5c','#17808a');
  camera(960+bd*0,lerp(640,540,smooth(s.t/2.4)),z);const CW=214,CH=190;for(let r=-1;r<6;r++)for(let q=-1;q<10;q++){const id=r*10+q+20,x=q*CW+10,y=r*CH-20,t0=mo-1.7+.09*abs(q-4)+.12*abs(r-2)+.3*rand(id),op=(rand(id*3)<.62)?outBack((s.t-t0)/.45)*(1-bd*.0):0;
    box(x,y,CW-10,CH-12,'#0c3f4a',8);const c=['#1f9d9c','#249fae','#2fb29a'][id%3<0?0:id%3];if(op>0){box(x+6,y+8,CW-22,CH-30,'#062a33',6);dauThu(abs(id*7)%8,x+CW/2-4,y+CH*.62-op*92,.95*min(1,op),{look:[(960-x)/960*.7,bd>0?-.2:.3]})}const dy=op*46;khoi(P(`M${x+4} ${y+6+dy}h${CW-18}v${CH-24}h-${CW-18}Z`),c,{dx:-4,dy:-6});box(x+CW/2-50,y+36+dy,92,40,'#fff6dd',4);box(x+CW/2-38,y+50+dy,66,9,'#c9b88a',4);box(x+CW/2-34,y+104+dy,60,16,'#0c3f4a',8)}
  // thang trượt + Đom không cần; tủ thang
  const lx=lerp(-200,300,smooth(s.t/2))+40*sin(s.t*.6);for(const d of[0,120])line(lx+d,-60,lx+d-40,1150,'#e0a020',16);for(let i=0;i<11;i++)line(lx-3-i*4,30+i*100,lx+117-i*4,30+i*100,'#ffd24a',12);done();
  tag(1480,120,'> 110.000 CON',{p:s.on('một trăm mười nghìn',.5)*(1-s.on('Tỉ lệ chết',.3,.7)),size:72,b:SH.d});
  // cuộn giấy biểu đồ
  if(bd>0){const h=760*bd;box(330,130,1280,h,'#00000040',4);box(310,110,1280,h,'#fff6dd',4);box(280,84,1340,44,PT.go2,20);box(280,96+h,1340,40,PT.go,20);clip(()=>g.rect(310,110,1280,h),()=>{line(420,760,1520,760,'#0c3f4a',8);line(420,760,420,220,'#0c3f4a',8);chuot(500,856,.36,{t:T});voi(1420,852,.2,{});arrow(610,814,1270,814,'#0c3f4a',7,s.on('cân nặng',.6,1.2));text(950,176,'CHẾT VÌ UNG THƯ',40,{c:'#0c3f4a'});
      for(let i=0;i<70;i++){const k=outCubic((s.t-s.at('Tỉ lệ chết')-.3-.012*i)/.5);if(k<=0)continue;const x=470+rand(i*2.7)*1020,y=530+(rand(i*5.1)+rand(i*9.3)-1)*190;dot(lerp(950,x,k),lerp(1000,y,k),13,['#ff6b57','#2fb29a','#ffb13d','#8f6cf0'][i%4])}
      const kl=s.on('gần như',.8);if(kl>0){g.setLineDash([26,18]);line(450,534,lerp(450,1500,kl),526,SH.d,12);g.setLineDash([])}})}vignette(.25,'#062a33')},
'ba-nghi-pham'(s){
  const a=s.at('căng sợi chỉ'),b=s.at('dán lên'),k=i=>smooth((s.t-(b-.7+i*.55))/.55),z=lerp(1.08,1,smooth((s.t-.2)/2.6));camera(lerp(900,960,smooth(s.t/2.6)),lerp(480,540,smooth(s.t/2.6)),z);
  bangChung({day:[k(0),k(1),k(2)],hoi:[0,1,2].map(i=>outBack((s.t-b-1.45-i*.13)/.35))});const e=[350,228],i=s.t<b-.7?-1:min(2,floor((s.t-b+.7)/.55)),ki=i<0?0:k(i);let p;if(i<0){const u=smooth((s.t-a+.4)/.5);p=[lerp(700,560,u),lerp(560,470,u)];chiDo(350,228,p[0]+70,p[1]+40,smooth((s.t-a+.6)/.4),{sag:20})}else{const f=TRIO[i],fr=i>0?TRIO[i-1]:[540,430];p=[lerp(fr[0]-(i?130:0),f[0]-130,ki),lerp(fr[1]-172,f[1]-172,ki)+110-sin(ki*PI)*(i?300:0)]}
  const out=smooth((s.t-b-1.35)/.7);domTT(lerp(p[0]-60,560,out),lerp(p[1]+90,700,out),1.3,{look:[.7,out>.5?-.4:-.7],rh:[92,-38],lh:[-50,64],open:out*.6,smile:.9,glow:.7+.3*out,hold(){at(8,-4,s.t*6*(1-out));dot(0,0,26,'#e3b06a');dot(0,0,21,PT.chi);dot(0,0,6,'#6b4320');done()}});done();vignette(.35,'#1a2410')},
'loi-giai-mot'(s){                               // xưởng đóng cá voi bằng tế bào khổng lồ
  const gd=s.at('chẳng được mấy'),dat=smooth((s.t-s.at('tế bào cá voi')+.2)/1.1),dem=s.t-gd;bg('#ff9a7a','#ffcf8f','#fff0c0');dot(1500,300,130,'#fff6d6');clouds(5,{y0:80,y1:300,c:'#fff6e6',seed:3});for(let i=0;i<5;i++){const x=80+i*430;line(x,900,x,360,'#c9608a55',18);line(x,380,x+260,380,'#c9608a55',14);line(x+230,380,x+230,520,'#c9608a55',6)}
  box(-20,820,W+40,300,'#2a8f9c');box(-20,820,W+40,20,'#6fd9d6');box(140,770,1640,60,'#7a4c22',10);for(let i=0;i<8;i++)poly([[230+i*200,770],[300+i*200,770],[286+i*200,690],[244+i*200,690]],'#a96d35');
  // thân: khung cá voi, bên trong đúng 9 viên tế bào khổng lồ
  const wy=530,WX=940,WS=1.78;for(let i=0;i<7;i++){const x=250+i*250;line(x,770,x,410,'#e0a020',12);line(x,430,x+250,430,'#e0a020',9);line(x,770,x+250,430,'#e0a02066',6)}for(let i=0;i<8;i++)nguoiTi(120+i*250+40*sin(s.t*.8+i*2),428,1.5,i,{gio:sin(s.t*3+i)>.2});
  const U=[[.36,.0,86],[.475,-.02,80],[.585,-.02,62],[.675,0,46],[.75,0,34],[.813,0,25],[.866,0,18]];
  caVoi(WX,wy,WS,{amp:.12,sp:.3,look:[-.6,-.6],smile:.1,mi:.15,tren(pt){U.forEach(([u,v,r],i)=>{const last=i===0,q=pt(u,v),k=last?dat:1,ch=dem>0?bump(dem,i*.09,i*.09+.08,i*.09+.14,i*.09+.28):0,y=q[1]-(1-k)*560;dot(q[0],q[1],r+5,'#1b4f9c');if(last&&k<1)line(q[0],y-r,q[0],y-900,'#5b3418',7);if(k>0||!last)tbHien(q[0],y,r*(1+.2*ch),{seed:i+3,k:i%2?'vang':'ngoc',look:[-.4,.5],t:T*.4,smile:.9})})}});
  tag(640,150,'ÍT MÀ TO?',{p:s.on('chẳng được mấy',.4),size:78,b:'#0b4f6e'});
  const go=abs(sin(s.t*8))*(s.t>1?1:0);folk(4,1240,398,1.05,{dir:1,look:[.6,.7],smile:.8,rh:[92-20*go,-150+90*go],lh:[-40,-40],hat(){path('M-62-190Q-56-246 4-248Q66-246 70-190Z','#ffd24a');box(-70,-196,150,14,'#e0a020',6)},hold(){line(0,0,40,-36,'#6b4320',11);at(46,-44,.75);box(-18,-34,36,68,'#8a93ad',6);done()}});if(go>.92)spark(1378,352,30,'#fff')},
'loai-mot'(s){
  const nk=s.at('tế bào gan'),nh=s.on('nhiều gạch hơn',1.2,.2),lo=s.t-s.at('Loại'),[jx,jy]=shake(10*exp(-max(0,lo)*6)*(lo>0));camera(960+jx,540+jy,1.01);bg('#d8f0c9','#b8dc9a');for(let i=0;i<18;i++)for(let r=0;r<8;r++)box(i*120-40,r*100-30,112,92,'#ffffff30',6);
  // hai trường nhìn
  const vong=(x,lab,n,dir)=>{const op=outBack((s.t-.35-(x>960?.25:0))/.5);if(op<=0)return;at(x,300,0,op*.9);poly([[-60,210],[60,210],[dir*300+30,430],[dir*300-30,430]],'#ffffff77');dot(0,0,292,'#2f4a26');dot(0,0,270,'#fff4e2');clip(()=>g.arc(0,0,270,0,TAU),()=>{const z=lerp(1,n,nh);g.save();g.scale(1/z,1/z);const lk=clamp(floor((s.t-nk)/.62+1),0,3),M=ceil2(4*z);for(let r=-M;r<=M;r++)for(let q=-M;q<=M;q++){const X=q*150+(r&1?75:0),Y=r*130;if(hypot(X,Y)>270*z+80)continue;const kk=lk<=1?'hong':lk===2?'vang':'mau';if(kk==='mau')redCell(X,Y,.88,.3*sin(q+r));else tbHien(X,Y,70,{seed:q*3+r+20,k:kk,t:T*.5,look:[0,.2]})}g.restore()});ring(0,0,281,'#4f6b3a',22);shine(0,0,290,.35);done()};
  vong(500,'VOI',3.2,1);vong(1420,'CHUỘT',1,-1);
  // cùng cỡ: hai vạch đo
  const kd=bump(s.t,s.at('xêm xêm')-.2,s.at('xêm xêm')+.2,s.at('nhiều gạch hơn')-.2,s.at('nhiều gạch hơn')+.1);if(kd>0){g.save();fade(kd);for(const x of[500,1420]){box(x-64,356,128,12,SH.d,6);box(x-68,336,10,52,SH.d,4);box(x+58,336,10,52,SH.d,4)}g.restore();tag(960,250,'BẰNG NHAU',{p:kd,size:60,b:SH.d})}
  box(-40,930,W+80,200,'#5f7a3c');box(-40,930,W+80,22,'#8ea65a');
  // kính hiển vi hai thị kính
  at(960,930);box(-190,-34,380,40,'#23366b',14);path('M-40-34C-130-160-90-330 10-380L60-330C10-290-10-180 50-60V-34Z','#2f4f9c');box(-130,-130,250,26,'#ffd24a',8);at(0,-330);for(const d of[-1,1]){line(0,40,d*150,-30,'#3a63bd',58);line(d*110,-10,d*190,-46,'#ffd24a',50);line(d*168,-38,d*206,-54,'#23203a',62)}dot(0,50,66,'#2f4f9c');dot(0,50,34,'#6fd3ff');done();box(-34,-250,68,130,'#cfd6e4',10);box(-24,-130,48,34,'#8a93ad',5);done();
  voi(330,1160,1.0,{look:[.7,.3],voi:[330,150],smile:.6,tai:.1*sin(s.t*3)});for(let i=0;i<4;i++)if(i<3)box(1500+i*8,900-i*36,280-i*20,34,['#c9503f','#ffb13d','#2fb7a8','#8f6cf0'][i],5);chuot(1640,832,1.12,{dir:-1,look:[.7,-.1],rh:[76,-120],lh:[30,-90]});
  if(lo>-.05)dauLoai(960,430,lo,1.7,-.14);done()},
'loi-giai-hai'(s){
  const b=s.on('Tế bào cá voi',.7,.35,inOut),ga=s.at('rồ ga');
  const pho=()=>{const sp=s.t*(520+260*smooth((s.t-ga)/.5));bg('#ff5f6b','#ff9f5a','#ffd67a');for(let i=0;i<9;i++){const x=((i*330-sp*.25)%2970+2970)%2970-400;box(x,180+90*(i%3),290,800,['#b83a5e','#d1495b','#93305c'][i%3],6);for(let r=0;r<7;r++)for(let q=0;q<3;q++)if(rand(i*5+r+q*3)<.7)box(x+34+q*84,220+90*(i%3)+r*78,48,40,'#ffe28a',4);if(i%2)box(x+20,520,240,54,['#2fb7a8','#ffd24a'][i%4===1?0:1],6)}box(-50,790,W+100,320,'#5a3a6e');box(-50,790,W+100,16,'#8a5f9c');for(let i=0;i<12;i++)box(((i*260-sp)%3120+3120)%3120-400,960,140,14,'#ffe9b0',6);
    for(let i=0;i<5;i++){const x=((i*430+rand(i)*200-s.t*(60+80*rand(i))+400)%2300+2300)%2300-250;xeMay(x,850+16*(i%2),.92,['#2fb7a8','#8f6cf0','#ffb13d','#3a8fe0','#ff8fa0'][i],i,()=>tbHien(-20,-196,62,{seed:i+5,k:['vang','hong','ngoc'][i%3],look:[.6,.1],mood:.4}))}
    const boc=bump(s.t,ga-.1,ga+.15,ga+.5,ga+.9);const nh=7*sin(s.t*23)*smooth((s.t-ga)/.3);at(470,1010,-.34*boc);xeMay(190+60*sin(s.t*1.7),-10+nh*.4,1.95,'#ffd24a',9,()=>{ong([[40,-190],[74,-190],[98,-196]],18,14,'#3a9ddd');tbHien(-24,-206,84,{seed:2,k:'lam',look:[.7,.1],mood:-.5,open:.5,smile:.9});path('M-104-232C-108-316 58-318 58-234C10-250-60-250-104-232Z',SH.c);path('M-20-300L-6-244','#ffd24a',12)});done();for(let i=0;i<4;i++){const k=frac(s.t*1.6+i/4);g.save();fade(.6*(1-k));dot(360-k*230,960-k*50+16*sin(i*3),22+52*k,'#d9c0d9');g.restore()}speedLines({n:22,sp:3,a:.3,ang:0})};
  const song=()=>{bg('#1a8f9c','#5fd6c4','#e9f7a8');dot(1500,230,96,'#fff6c8');glow(1500,230,300,'#fff6c8',.6);peaks(560,'#3fae9a',{n:5,h:300,snow:null,seed:6,sh:'#2f9486'});hills(590,'#2c8f7e',{seed:4,amp:40});box(-50,620,W+100,600,'#2fb3c9');for(let i=0;i<20;i++){const y=640+i*i*1.3;box(frac(rand(i)+s.t*.008)*(W+300)-200,y,90+160*rand(i+3),6,'#bff3ee99',3)}
    for(let i=0;i<5;i++){at(1090+i*190,630+8*(i%2),0,.8);tree(0,0,1,{seed:i,c:i%2?'#2f9c5a':'#47b86a'});done()}
    const x=1290+34*sin(s.t*.5),y=880+12*sin(s.t*1.2);at(x,y,.03*sin(s.t*1.1),1.4);g.save();fade(.3);oval(0,60,330,26,'#0c5f7a');g.restore();khoi('M-330-30C-250 10-150 20 0 20C150 20 250 10 330-60C310 30 230 74 0 74C-220 74-300 40-330-30Z','#9a5f2e',{dx:0,dy:-14,sh:'#6b4320'});path('M-150-8C-150-190 130-190 130-8L104-8C104-150-124-150-124-8Z','#c9903f');path('M-150-8C-150-190 130-190 130-8','#e9bf6a',10);g.beginPath();g.moveTo(-120,-60);g.quadraticCurveTo(-10,20,104,-62);pen('#ff8f6b',16);tbHien(-8,-52+4*sin(s.t*1.4),64,{seed:7,k:'lam',shut:.9,smile:.9,sy:.9});nonLa(-10,-112,.62,.1);done();
    for(let i=0;i<3;i++){const k=frac(s.t*.22+i/3);g.save();fade(.9*sin(k*PI));text(1330+k*90+20*sin(k*7),760-k*200,'z',46+30*k,{c:'#fff',qa:false});g.restore()}for(let i=0;i<5;i++){at(1060+i*230+14*sin(s.t*.6+i),1010+10*(i%2));oval(0,0,74,20,'#2f9c5a');oval(-6,-4,60,14,'#58c47a');if(i%2){dot(10,-20,18,'#ff8fa0');dot(10,-24,10,'#ffd0d8')}done()}leafy(1900,1110,1.1,-.6,{a:'#0f6f6a',b:'#2fa88f'})};
  const b0=s.on('Tế bào chuột',.6,.35,inOut);{const xe=b>0?lerp(W+260,930,b):lerp(-260,W+260,b0);g.save();g.beginPath();poly2([[-10,0],[xe+90,0],[xe-90,H],[-10,H]]);g.clip();g.translate(-130*b,0);pho();g.restore();g.save();g.beginPath();poly2([[xe+90,0],[W+300,0],[W+300,H],[xe-90,H]]);g.clip();song();g.restore();line(xe+90,-20,xe-90,H+20,'#fff',16)}},
'loai-hai'(s){
  const a=s.at('Hươu cao cổ'),b=s.at('chuột dũi'),c=s.at('tích lỗi'),d=s.at('tuổi thọ'),cu=smooth((s.t-a+.2)/1.5),len=outBack((s.t-b+.35)/.6),z=lerp(1.12,1,smooth(s.t/2));
  camera(960,540,z);bg('#ff9d5c','#ffd58a','#d6f0b0');dot(330,260,120,'#fff3c4');glow(330,260,340,'#fff3c4',.5);peaks(640,'#e8935a',{n:4,h:180,snow:null,seed:8,sh:'#d67f4c'});hills(640,'#c9a24a',{seed:6,amp:26});for(let i=0;i<4;i++){const x=180+i*480;at(x,652,0,.55);line(0,0,8,-190,'#7a4a2a',22);line(4,-110,70,-190,'#7a4a2a',14);oval(0,-214,190,40,'#5f9a48');oval(70,-240,130,34,'#7ab85a');done()}
  // mặt cắt đất
  g.beginPath();g.moveTo(-60,1200);g.lineTo(-60,690);for(let i=0;i<=20;i++)g.lineTo(-60+i*104,690+8*sin(i*1.7));g.lineTo(2020,1200);g.closePath();fill('#a4502f');box(-60,682,2100,26,'#7ab04a');grass(690,'#8fc455',{h:46,n:70});for(let i=0;i<34;i++)oval(rand(i)*W,760+rand(i*3)*330,14+20*rand(i+7),9+10*rand(i),i%2?'#8a3f26':'#bf6a3c',rand(i)*3);
  g.beginPath();g.moveTo(1290,690);g.bezierCurveTo(1290,830,1360,850,1330,900);g.bezierCurveTo(1200,900,1000,950,980,1010);g.bezierCurveTo(1100,1060,1500,1060,1720,1010);g.bezierCurveTo(1740,920,1560,890,1450,880);g.bezierCurveTo(1440,800,1420,770,1420,690);g.closePath();fill('#5a2433');chuotDui(1120+20*sin(s.t*.8),1024,.62,{pose:'walk',dir:-1});chuotDui(1610-20*sin(s.t*.7),1020,.56,{pose:'walk'});
  huou(470,760,1.0,{dauX:lerp(300,640,cu),dauY:lerp(-760,-310,cu),look:[.7,lerp(-.2,.7,cu)]});
  if(len>0){const y=lerp(860,694,len);clip(()=>g.rect(1100,-200,520,904),()=>chuotDui(1360,y+132,1.45,{dir:-1,rot:PI*.40,look:[.3,-.6]}));dot(1290,700,34,'#7a3a22');dot(1440,702,40,'#7a3a22');oval(1364,712,110,20,'#7a3a22')}
  tag(520,90,'× 23.000 CÂN NẶNG',{p:s.on('gấp hai mươi ba nghìn',.45)*(1-s.on('tích lỗi',.3,.4)),size:58,b:'#7a2338'});
  // hai đồng hồ đếm lỗi quay cùng nhịp
  const kd=s.on('tích lỗi',.5,.5,outBack),kt=s.on('tuổi thọ',.5,.1);if(kd>0)for(const[x,v,ten,nam]of[[1040,99,'HƯƠU','24 NĂM'],[1670,93,'CHUỘT DŨI','25 NĂM']]){at(x,140,0,kd*.78);dot(6,10,152,'#00000030');dot(0,0,150,'#fff6dd');ring(0,0,142,'#7a2338',16);for(let i=0;i<12;i++){const w=i/12*TAU;line(cos(w)*108,sin(w)*108,cos(w)*124,sin(w)*124,'#7a2338',7)}const w=-PI/2+(s.t-c)*v/99*2.6;line(0,0,cos(w)*92,sin(w)*92,SH.c,12);dot(0,0,14,'#7a2338');done();if(kt<=0)tag(x,304,v+' LỖI/NĂM',{p:s.on('gần như nhau',.4,.6),size:44,b:'#7a2338'});else tag(x,304,'≈ '+nam,{p:kt,size:52,b:'#2a8f4a'})}
  done()},
'loi-giai-ba'(s){
  const q=s.at('Quả thật'),k=smooth((s.t-1.1)/(s.at('khám')-.9)),g1=s.on('Quả thật',1,.2,inOut);bienSau({c:['#061c52','#0a3f8c','#1277c0','#2aa5d8'],n:24,shaft:1});
  camera(lerp(-420,0,k)+g1*420,lerp(150,60,k),lerp(1.12,.262,k)*(1+.02*sin(s.t)));const PW=caVoi(0,0,6.2,{amp:.3,sp:.1,look:[-1,.5],mi:.2*(1-g1),smile:.5}),h=PW(.62,.25),dx=h[0]-250,dy=h[1]+10*sin(s.t*1.5),ax=h[0]+40,ay=h[1]+20,n=frac(s.t*.9);
  chum(dx+90,dy-60,.05*sin(s.t),620,170,'#fff6b8',.5);glow(ax,ay,lerp(200,420,k),'#fff6b8',.5);ring(ax,ay,40+n*lerp(130,420,k),alpha('#ffffff',1-n),lerp(6,20,k));thoLan(dx,dy,1.5,{tay:[104,14]});
  g.beginPath();g.moveTo(dx+20,dy-150);g.bezierCurveTo(dx+210,dy-250,dx+150,dy+170,ax,ay);pen('#23203a',11);dot(ax,ay,34,'#cfd6e4');dot(ax,ay,22,'#8a93ad');done();dan(100,120,7,.5,'#8fe3ff',3,40);
  // tờ hồ sơ trắng trơn
  if(g1>0){at(lerp(2300,1370,outCubic((s.t-q+.2)/.9)),560+14*sin(s.t*1.5),.06+.04*sin(s.t));box(-256,-330,540,700,'#00000033',14);box(-270,-346,540,700,'#8a5a2b',14);box(-240,-296,480,620,'#fffaf0',4);box(-90,-372,180,60,'#cfd6e4',12);at(0,-196,0,.38);caVoi(0,0,1,{lod:1});done();for(let i=0;i<4;i++){box(-196,-60+i*86,60,46,'#e8efe9',6);line(-110,-24+i*86,196,-24+i*86,'#c9d3c9',5)}const kq=s.on('chưa ai đếm',.5,.1,outBack);if(kq>0)text(20,70,'?',300*kq,{c:SH.d,w:900});done()}
  sanHo(60,1120,1,SH.c,4);vignette(.35,'#041540')},
'treo-goc-bang'(s){
  const a=s.at('treo nó'),k=smooth((s.t-a+.5)/.8),b=s.at('đi tìm'),r=inCubic((s.t-b+.25)/1.3),z=lerp(1.05,1,s.p);camera(960,540,z);bangChung({day:[1,1,1],khan:[1,1,1],gach:[9,9-0,-1],goc:k});
  if(s.t<a+.2){const x=lerp(1625,1660,k),y=lerp(380,690,k);domTT(x-96,y+30,1.2,{look:[.8,0],rh:[100,-10],lh:[-50,64],smile:.4})}else{const h=smooth((s.t-a-.2)/.7),x=lerp(1564,1230,h)-r*200+r*r*1400,y=lerp(720,690,h)-r*120;chiDo(1660,528,x-70,y+40,smooth((s.t-a-.2)/.5),{sag:lerp(120,30,r)});domTT(x,y,1.35,{look:[lerp(-.2,.9,h),lerp(.2,-.2,h)],rh:[104,-30],lh:[-86,30],smile:.9,open:.4*h,mu:-.05-.25*r,hold(){if(h>.5)kinhLup(34)}});if(r>0)speedLines({n:14,a:.3*r,sp:3})}done();vignette(.35,'#1a2410')}
});
const ceil2=x=>Math.ceil(x);
