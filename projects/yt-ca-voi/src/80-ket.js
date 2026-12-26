// ===== CHƯƠNG 9: SÁU Ổ KHÓA và KẾT (gạch cam – trời lam, giấy kẻ ô, tím mận, thảo nguyên, đêm chàm, bình minh)
KZ.enter({'khong-can-gioi':{type:'push',dir:'up',len:.55},'sau-o-khoa':{type:'wipe',dir:'left',len:.55},'nhan-len':{type:'zoom',x:1040,y:560,len:.7},'khong-phep-mau':{type:'cut'},'chon-loc':{type:'cut'},'moi-loai-mot-o':{type:'iris',x:960,y:560,len:.6},'chua-phai-thuoc':{type:'wipe',dir:'right',len:.55},'ca-dem':{type:'iris',x:960,y:420,len:.7},'soi-chi':{type:'cut'},'vu-an-hay-nhat':{type:'zoom',x:1650,y:560,len:.8}});
function gach(x,y,w,h,c='#e88a4f'){if(h<=0)return;box(x,y-h,w,h,c);const D=dark(c,.16);clip(()=>g.rect(x,y-h,w,h),()=>{for(let j=0;j*46<h+46;j++){box(x,y-j*46-5,w,6,D);for(let i=0;i<w/110+1;i++)box(x+i*110+(j%2?55:0),y-j*46-46,6,46,D)}box(x+w*.8,y-h,w*.2,h,'#00000018')});for(let i=0;i<=floor(w/92);i++)if(i%2===0)box(x+i*(w-46)/floor(w/92),y-h-40,46,44,c)}
// một ổ khóa số: mo 0..1 xoay mở
function oKhoa(x,y,r,rot=0,o={}){const {c='#d9a032',den='#48d6a0',hoi=0}=o;dot(x+r*.06,y+r*.1,r*1.12,'#00000033');dot(x,y,r*1.12,'#6b4a1c');dot(x,y,r,c);dot(x,y,r*.8,hoi?'#3f7f8c':'#23405c');at(x,y,rot);for(let i=0;i<20;i++){g.save();g.rotate(i/20*TAU);box(-r*.02,-r*.76,r*.045,r*(i%5?.1:.18),'#fff6dd');g.restore()}if(!hoi){dot(0,0,r*.46,c);dot(-r*.05,-r*.06,r*.38,lite(c,.3));box(-r*.09,-r*.5,r*.18,r,dark(c,.22),r*.08)}done();if(hoi)text(x,y+2,'?',r*1.05,{c:'#ffe08a',w:900,qa:false});dot(x+r*.92,y-r*.92,r*.17,den);glow(x+r*.92,y-r*.92,r*.4,den,.6)}
function ketSat(x,y,s,ve,o={}){at(x,y,o.r||0,s);softShadow(0,420,560,44,.35);for(const d of[-1,1])box(d*380-60,370,120,56,'#1f3a4f',10);khoi('M-540-400Q-540-430-510-430H510Q540-430 540-400V360Q540 390 510 390H-510Q-540 390-540 360Z',o.c||'#3f7f9c',{dx:-14,dy:-16,sh:'#2a5a75',rim:8});box(-490,-380,980,720,'#2f6a86',18);box(-478,-368,956,696,'#4a90ac',14);for(const e of[-1,1])for(const d of[-1,1])dot(d*448,e*318-20,15,'#d9a032');for(const e of[-1,1])box(-570,e*230-60,46,120,'#d9a032',10);ve();done()}
const OK6=[[-290,-190],[0,-190],[290,-190],[-290,130],[0,130],[290,130]];
KZ.film({
'khong-can-gioi'(s){
  const a=s.at('gấp nghìn lần, có')-.2,n=s.at('Hóa ra')-.15,len=inOut((s.t-a+.6)/2.2),xu=smooth((s.t-n)/.75),h=lerp(lerp(560,5200,len),96,xu),cy=lerp(lerp(560,900-h+60,smooth((s.t-a+.6)/2.2)),540,xu),al=clamp((560-cy)/4400);
  bg(mix('#3aa7e0','#0d1c5c',al),mix('#8fdcf0','#2f4aa8',al),mix('#ffe9c9','#7a8fe0',al));if(al>.4)stars({n:120,a:(al-.4)*1.6});
  const [jx,jy]=shake(xu>0&&xu<1?14:0);camera(960+jx,cy+jy,lerp(1,1.06,xu));
  dot(1530,220,120,'#fff3c4');glow(1530,220,360,'#fff0b0',.6);for(let i=0;i<16;i++)cloud(((i*430+s.t*30)%2500)-300,260-i*300,.9+.4*(i%3),'#ffffff');
  hills(700,'#6fcf9f',{seed:8,amp:40});box(-300,740,2700,900,'#2f9fd0');for(let i=0;i<12;i++)box(((i*260+s.t*26)%2600)-300,770+(i%4)*40,130,6,'#ffffff77',3);oval(960,1000,1300,170,'#e9c98a');
  gach(430,930,1060,h);for(let j=0;j<11;j++){const y=930-560-j*420,x=[620,1150,830][j%3];if(y<930-h+130)continue;path(`M${x-46} ${y+80}V${y-20}Q${x} ${y-80} ${x+46} ${y-20}V${y+80}Z`,'#7a3f2a');clip(()=>g.rect(x-46,y-80,92,158),()=>nguoiGac(x,y+58,.62,{seed:j,look:[j%2?-.6:.6,-.9],open:.3}));box(x-60,y+76,120,16,'#ffd9a0',4)}
  // dây tời kéo gạch lên
  if(h>900){line(1560,930,1560,930-h,'#6b4320',8);for(let j=0;j<9;j++){const y=900-((j*620+s.t*520)%(h));at(1560,y,.08*sin(s.t*4+j));line(0,-70,0,-20,'#6b4320',5);for(let q=0;q<3;q++)box(-60+q*8,-20+q*24,104-q*8,22,['#ffb070','#e88a4f','#f0a060'][q],3);done()}}
  // người gác ở trên đỉnh, phất cờ
  const ty=930-h-120,roi=xu>.02;nguoiGac(1330,ty,1.25,{look:roi?[0,.9]:[.2,-.5],mood:roi?1:0,open:roi&&xu<.98?1:0,rh:[74,-60],lh:roi&&xu<.98?[-86,-70]:[-70,40],hold(){line(0,40,0,-150,'#6b4320',9);const w=16*sin(s.t*7);path(`M0-148C40-${166+w} 70-${130-w} 118-150V-80C70-${60-w} 40-${96+w} 0-78Z`,SH.d)}});
  // cá voi trong vịnh, phía trước là tường thấp
  oval(960,930,520,92,'#1277c0');oval(960,922,500,76,'#1fa9d8');clip(()=>g.rect(200,300,1500,650),()=>caVoi(960,868,.92,{look:[xu>.5?.3:-.1,xu>.5?-.2:-.9],smile:xu>.5?1:.2,amp:.4,mood:0}));oval(960,985,520,48,'#1fa9d8');for(let i=0;i<5;i++)box(620+i*150+14*sin(s.t*2+i),966+(i%2)*14,90,6,'#ffffff99',3);
  if(xu>.6){const t=frac((s.t-n)*.55);for(let i=0;i<14;i++){const k=clamp(t*1.6-i*.02);if(k>0&&k<1){const q=(i/13-.5)*2;g.save();fade(1-k);dot(1190+q*150*k,850-300*sin(k*2.4)+20,20*(1-k*.4),'#eafcff');g.restore()}}}
  gach(400,1062,1120,56,'#f0a060');
  if(xu>0)for(const d of[-1,1])puff(960+d*560,960,s.t-n-.35,{r:240,c:'#ffe9c9',n:10});done()},
'sau-o-khoa'(s){
  const g2=s.at('Giống két')-.25,h=s.at('hỏng đủ')-.2;
  if(s.t<g2){// giấy kẻ ô: tế bào có sáu chốt quanh mình, bật từng chốt
    const n=clamp((s.t-h)/(g2-h-.55))*6;bg('#1d5fae','#2f86d0');for(let i=0;i<25;i++)box(i*80,0,i%5?2:5,H,'#ffffff2a');for(let i=0;i<14;i++)box(0,i*80,W,i%5?2:5,'#ffffff2a');for(let i=0;i<4;i++){at([170,1740,190,1720][i],[190,230,880,870][i],.15*(i%2?1:-1));curve(-90,60,-20,-90+i*20,90,-60,'#ffffff88',7);line(-100,70,110,70,'#ffffff88',6);line(-100,70,-100,-90,'#ffffff88',6);done()}
    const xong=smooth((n-5.7)/.3),[jx,jy]=shake(9*bump(frac(n),0,.04,.1,.4)*(n>0&&n<6));camera(960+jx,540+jy,lerp(1.16,1,smooth(s.t/1.6))+.08*xong);
    ring(960,540,330,'#ffffff55',12);if(xong<.5)tbHien(960,540,220*(1+.04*sin(n*PI*2)),{k:'lam',look:[cos(n-1.6),sin(n-1.6)],mood:n>0?1:0,smile:n>0?-.2:.8,open:n>3?.4:0,seed:4});else{glow(960,540,520,SH.c,.7);keNoiLoan(960,540,230*outBack(xong),{seed:4,cuoi:1,open:.4})}
    for(let i=0;i<6;i++){const a=i/6*TAU-PI/2,u=(n-i)*.3,x=960+cos(a)*330,y=540+sin(a)*330;if(u<=.18){const v=max(0,u)/.18;at(x,y,a+PI/2+.3*v*sin(v*40),1.25);box(-70,-30,140,60,'#c98613',12);box(-70,-34,140,54,'#ffd24a',12);dot(0,-6,17,'#7a4f10');box(-5,-6,10,24,'#7a4f10',3);done()}else{const q=u-.18;if(q<1.4){at(x+cos(a)*q*900,y+sin(a)*q*700+q*q*900,a+q*9,1.25);box(-70,-34,140,54,'#c9a24a',12);dot(0,-6,17,'#7a4f10');done()}burst(x,y,q*1.6,{r:190,n:12,c:['#fff','#ffd24a']})}}
    done();return}
  const u=s.t-g2,k=outBack(u/.55);bg('#0f6f74','#35b3a4','#c9f5d6');rays(960,520,{n:18,a:.1,r:1700});box(-60,930,W+120,300,'#0a4a55');box(-60,930,W+120,16,'#8ff0dc');camera(960,lerp(400,540,k),lerp(1.35,1,k));
  ketSat(960,lerp(-200,560,k),.98,()=>OK6.forEach(([x,y],i)=>{const t=outBack((u-.35-i*.1)/.4);if(t>0){oKhoa(x,y,112*t,.6*i+(u>1.1?1.6*sin(s.t*3+i*1.7)*.4:0),{})}}));if(u>.4)for(const d of[-1,1])puff(960+d*470,930,u-.42,{r:200,c:'#eafff5',n:9});
  // kẻ nổi loạn xoay thử, bất lực
  const q=outCubic((u-.8)/.6);keNoiLoan(lerp(2200,1690,q),760+10*sin(s.t*5),150,{look:[-.9,-.3],cuoi:-.2,seed:7,sx:1+.04*sin(s.t*12)});
  tag(960,92,'6 CHỐT',{p:outBack((u-.5)/.4),size:76,b:'#7a2338'});done()},
'nhan-len'(s){
  const a=s.at('Ba nhân ba')-.15,z=s.at('ra khoảng')-.1;
  if(s.t<a){// một chốt được nẹp dày thêm: từ 1 lên 3,2 phần
    const k=outBack((s.t-s.at('khó hỏng')+.1)/.6),r=lerp(.25,.8,clamp(k,0,1));bg('#35b3a4','#0f6f74');camera(lerp(1040,960,smooth(s.t/1.2)),540,lerp(1.18,1,smooth(s.t/1.2)));for(let i=0;i<8;i++)for(let j=0;j<5;j++)dot(120+i*240,100+j*220,14,'#ffffff18');
    box(150,170,700,740,'#2f6a86',30);box(170,190,660,700,'#4a90ac',24);const rg=.5*sin(s.t*9)*exp(-max(0,s.t-s.at('khó hỏng'))*2);oKhoa(500,540,250,rg,{});
    // thanh chốt dày gấp ~3,2
    for(let i=0;i<4;i++){const w=i===0?1:i<3?clamp(k*3.2-i,0,1):clamp((k*3.2-3)/.2,0,1)*.2,y=[720,600,480,384][i],hh=i===3?22:104;if(w>0)khoi(`M${lerp(1900,850,min(1,w*(i===3?5:1)))} ${y-hh}H1910V${y}H${lerp(1900,850,min(1,w*(i===3?5:1)))}Z`,i?'#ffd24a':'#d6e2ea',{dx:0,dy:-10,sh:i?'#c98613':'#93a8b8',rim:5})}box(1500,150,180,780,'#1f4a5f',18);box(1520,170,140,740,'#2f6a86',14);
    tag(1190,820,'× 3,2',{p:s.on('ba lần',.4),size:92,b:'#c23d8f'});done();return}
  // mỗi nhịp nhân, đám đông nở ra; kẻ nổi loạn bé dần
  const NN=[1,3,10,33,105,336,1000],L=['1','3','10','33','105','336','≈ 1.000'],tt=clamp((s.t-a)/(z-a)*6,0,6),i=min(6,floor(tt+.0001)),fr=outCubic((tt-i)*1.7),n0=NN[max(0,i-1)],n=i===0?1:lerp(n0,NN[i],i===6?outCubic((s.t-z)/.5):fr),q=470/sqrt(n+.6);
  bg('#4a1d8f','#9c3fb8','#ff8fae');const C=['#5f2aa5','#7a34b0','#8f3fb8'];for(let j=0;j<6;j++)ring(740,540,180+((j*220+s.t*60)%1320),'#ffffff14',50);camera(960,540,1+.03*bump(frac(tt),0,.06,.1,.5)*(tt<6));
  dot(740,540,506,'#ffffff1c');for(let j=min(1000,Math.ceil(n))-1;j>=1;j--){const w=sqrt(j+.5)*q*.93,b=j*2.39996,x=740+cos(b)*w,y=540+sin(b)*w,r=q*lerp(.6,.8,clamp((n-3)/9))*clamp(n-j);if(r<14){dot(x,y,r,'#2f8fd6');dot(x-r*.1,y-r*.12,r*.84,'#6fd0ff');dot(x,y,r*.4,'#2a5fc4')}else tbHien(x,y,r*.94,{seed:j,smile:.8,mat:r>26,k:'lam'})}
  const R=max(q*lerp(.62,.9,clamp((n-3)/12)),17);if(n>20){glow(740,540,R*3+30,SH.c,.8);dot(740,540,R*1.3,'#fff')}keNoiLoan(740,540,R,{seed:3,cuoi:n>5?-.3:1,look:[.3,-.3],tua:n>200?0:.7});
  if(i===6)burst(1580,520,s.t-z,{r:420,n:34,c:['#ffd24a','#fff','#ff8fae']});
  const nb=1+.12*bump(tt<6?frac(tt):(s.t-z)/.8,0,.08,.14,.5);at(1580,520,0,nb,nb);text(0,0,L[i],i===6?138:230,{c:'#fff3c4',w:900,qa:tt>=6});done();if(tt<6)text(1580,330,'× 3,2',92,{c:'#ffd24a',w:900,a:1-frac(tt)*.4,qa:false});
  if(i===6){const u=s.t-z;tag(1580,690,'LẦN KHÓ HƠN',{p:outBack((u-.25)/.4),size:62,b:'#1b4f9c'})}
  if(i<6)for(let j=0;j<6;j++)dot(1455+j*50,690,j<i?17:11,j<i?'#ffd24a':'#ffffff55');done()},
'khong-phep-mau'(s){
  const b=s.at('Chỉ có')-.25;
  if(s.t<b){// ảo thuật rỗng: mũ lộn ngược, chỉ rơi ra một con bướm đêm
    const u=s.t;bg('#2a1140','#6b1f5f');for(let i=0;i<9;i++){const x=i*240-60;smoothPts([[x,-40],[x+70,-40],[x+90+10*sin(u+i),540],[x+70,1000],[x,1000]],true);fill(i%2?'#a8234f':'#c43a5a')}box(-60,900,W+120,300,'#5a2a1a');box(-60,900,W+120,18,'#c98a4a');chum(960,-200,PI/2,1400,420,'#fff3c4',.55);oval(960,960,460,60,'#ffffff22');camera(960,540,lerp(1.14,1,outCubic(u/1.2)));
    const lat=inOut((u+.15)/.55),rg=lat>=1?.16*sin(u*17)*exp(-(u-.4)*1.4):0;at(960,560,PI*(1-lat)+rg);path('M-250 150Q0 220 250 150Q270 128 250 110H-250Q-270 128-250 150Z','#0f0b24');khoi('M-160 120L-180-170Q0-220 180-170L160 120Z','#2f2a55',{dx:-10,dy:-6,sh:'#1c183a',rim:6});path('M-164 66L-161 120H161L164 66Z',SH.d);done();
    const f=u-.35;if(f>0){const x=960+260*sin(f*2.6)*min(1,f*2),y=740+80*sin(f*5)-60*f;at(x,y,.3*sin(f*4));for(const d of[-1,1]){at(0,0,0,d*(.3+.7*abs(sin(u*16))),1);path('M0 0C30-70 110-80 110-20C110 10 60 16 0 8Z','#d9c9a8');path('M0 6C40 10 80 40 50 60C26 68 6 30 0 6Z','#b8a37a');dot(70,-34,10,'#8a7350');done()}oval(0,6,9,28,'#6b5638');done()}
    for(let i=0;i<8;i++)dot(960+(i-4)*40+20*sin(u*2+i),700+frac(u*.5+i*.13)*220,6,'#ffffff66');done();return}
  // con vật nhỏ đi qua hàng triệu năm, lớn dần thành voi; mỗi bậc thêm người gác
  const u=s.t-b,D=s.d-b,k=clamp(u/(D-.9)),L=5,q=k*4,i=min(4,floor(q)),fr=smooth((q-i)/.35),SC=[.24,.4,.62,.86,1.1],sc=lerp(SC[max(0,i-1)],SC[i],i?outBack((q-i)/.4):1),co=lerp(max(0,i-1),i,fr)/4,G=[1,2,4,6,9][i];
  bg(mix('#1f8f6a','#ff9a5c',co),mix('#8fe0b0','#ffc98a',co),mix('#eaffc9','#fff0c4',co));dot(1500,lerp(380,240,co),130,'#fff6d0');glow(1500,lerp(380,240,co),420,'#fff0b0',.6);
  hills(640,mix('#4fb08a','#e89a5c',co),{seed:5,amp:70,dx:u*60});for(let j=0;j<9;j++){const x=((j*330-u*170)%2970+2970)%2970-400;if(co<.5)tree(x,800,1.35+.4*(j%2),{c:mix('#1f8f5f','#8fa84a',co*2),seed:j});else keo(x,800,.9+.3*(j%2),'#7a9f48')}box(-60,790,W+120,400,mix('#3f9f5f','#e0a04a',co));grass(800,mix('#2f8a50','#c98a3a',co),{n:70,h:70});for(let j=0;j<14;j++){const x=((j*190-u*430)%2660+2660)%2660-300;oval(x,900+(j%3)*56,50,9,'#00000018')}
  camera(960,lerp(700,540,smooth(k)),lerp(1.35,1,smooth(k)));const vx=860,vy=960,yy=vy-500*sc;voi(vx,vy,sc,{pose:'walk',sp:.9,look:[.6,0],smile:1,nga:i>1?1:0,c:mix('#a8795a','#7d9bc4',co),voi:i<1?[130,118]:i<2?[140,170]:undefined});
  for(let j=0;j<G;j++){const nw=j>=[0,1,2,4,6][i]?outBack((q-i-.1-(j-[0,1,2,4,6][i])*.08)/.35):1;if(nw>0){const r=floor(j/5),m=r?G-5:min(G,5),x=vx-30*sc+((r?j-5:j)-(m-1)/2)*lerp(66,96,sc)-(r?0:0),y=yy-lerp(34,66,sc)-r*118*lerp(.45,.72,sc)-(1-nw)*260-6*abs(sin(s.t*6+j));nguoiGac(x,y,lerp(.36,.66,sc)*min(1.1,nw),{seed:j,look:[.7,0]})}}
  tag(430,150,'HÀNG TRIỆU NĂM',{p:s.on('triệu năm',.45),size:70,b:'#7a2338'});done()},
'chon-loc'(s){
  const b=s.at('Con nào')-.3,de=s.at('đẻ nhiều')-.5,tr=s.at('truyền cái')-.4;
  if(s.t<b){// gốc cây dán giấy "tuyển gác", chẳng ai ký: gió cuốn đi
    const u=s.t,bay=inCubic((u-b+1.35)/1.2);bg('#3aa7a0','#a8e6c0','#fff0c0');dot(420,240,120,'#fffbe0');hills(720,'#6fb98a',{seed:9,amp:50});box(-60,800,W+120,400,'#d9b04a');grass(806,'#b8903a',{n:70,h:80});camera(960,540,lerp(1.12,1,smooth(u/2)));
    path('M1190 860C1230 640 1210 300 1180-60H1500C1470 300 1490 640 1560 860Z','#8a5636');path('M1400-60C1390 300 1420 640 1470 860H1560C1490 640 1470 300 1500-60Z','#6b4028');for(const[x,y,r]of[[1050,10,200],[1340,-40,260],[1640,20,210]])dot(x,y,r,'#3f8f4f');voi(560,930,1.12,{look:bay>0?[.8,-.8]:[.7,-.2],voi:[lerp(250,300,smooth(u/.6)),lerp(140,-20+12*sin(u*4),smooth(u/.6))],smile:bay>.1?-.2:.6,open:bay>.1?.5:0});
    at(1330+bay*900,470-bay*520,.03+.03*sin(u*3)+bay*4,1-.2*bay);box(-160,-190,330,400,'#00000030',4);box(-170,-200,330,400,'#fffaf0',4);text(-5,-120,'LỆNH',84,{c:SH.d,w:900,qa:u>.5&&bay<=0});nguoiGac(-5,30,.9,{});line(-110,160,100,160,'#8a7a5a',6);if(bay<=0)ghim(0,-186,'#1b4f9c');done();if(bay>0)for(let i=0;i<9;i++){const x=300+i*190+bay*500,y=220+(i%5)*110;curve(x-160,y,x-40,y-40,x+90,y,'#ffffffaa',7)}done();return}
  // ba đời voi trên thảo nguyên; đốm sáng trong ngực được truyền đi
  if(s.t<tr){const u=s.t-b,sl=s.at('sống lâu')-b-.2,p=.5*smooth((u-sl)/.8)+.5*smooth((u-(de-b)-.15)/.8),X=p*2900;bg('#ff7f6a','#ffb27a','#ffe9b0');const gan=smooth(u/(sl+.1))*(1-smooth((u-sl)/.6));dot(1450-p*500,330,170,'#fff6d0');glow(1450-p*500,330,520,'#fff0b0',.6);hills(620,'#e88a6a',{seed:4,amp:60,dx:X*.25});hills(720,'#d97a4a',{seed:12,amp:40,dx:X*.5});box(-60,780,W+120,400,'#c9803a');
    camera(lerp(960,820,gan),lerp(560,720,gan),1+.42*gan);g.save();g.translate(-X,0);for(let i=0;i<12;i++)keo(-100+i*460,800,.8+.3*(i%3),'#8f8f3a');
    const dan=(x0,ds,t0)=>ds.forEach(([dx,y,w,i,sg],j)=>{const k=t0?outBack((u-t0-j*.09)/.45):1;if(k<=0)return;const mo=t0||sg?1:lerp(1,.0,smooth((u-sl-.05-j*.1)/.4)),x=x0+dx,yy=y-10*abs(sin(u*3+j));if(mo<=0)return;g.save();fade(mo);veVoiNho(x,yy,w*k,i,1);g.restore();if(!sg&&!t0){const z=outBack((u-1-j*.22)/.4);if(z>0){g.save();fade(mo);keNoiLoan(x-w*.05,yy-w*.36,w*.075*z,{seed:j,tua:.5,k:.9});g.restore()}}if(sg){const hx=x-w*.05,hy=yy-w*.36;glow(hx,hy,w*.42*k,'#fff27a',.95);dot(hx,hy,w*.055*k*(1+.15*sin(u*6+j)),'#fffbe0')}});
    dan(960,[[-560,900,400,0,0],[-160,880,400,1,0],[-300,1010,440,2,1],[250,900,420,1,0],[540,1000,430,0,0]],0);
    dan(2420,[[-520,890,360,1,1],[-120,880,380,2,0],[-330,1010,420,0,1],[120,1010,420,1,1],[480,920,380,2,0]],sl+.12);
    dan(3860,[[-600,890,330,0,1],[-330,880,330,1,1],[-60,890,330,2,1],[220,880,330,0,0],[500,890,330,1,1],[-480,1010,390,2,1],[-120,1015,390,0,1],[250,1010,390,1,1]],de-b+.3);g.restore();grass(1090,'#8f4f2a',{n:60,h:90});done();return}
  // cận: mẹ chạm vòi, đốm sáng chạy sang con
  const u=s.t-tr,k=smooth((u-.35)/.9);bg('#ff8f7a','#ffc08a','#fff0c4');dot(960,420,330,'#fff6d6');glow(960,420,760,'#fff0b0',.7);hills(760,'#d9804a',{seed:6,amp:40});box(-60,880,W+120,300,'#c06f34');grass(890,'#a85a2a',{n:70,h:80});camera(960,540,lerp(1,1.1,smooth(u/1.8)));
  voi(560,970,1.35,{look:[.5,.7],voi:[330,300],smile:1,shut:.25});voi(1430,970,.74,{dir:-1,look:[.5,-.6],smile:1,voi:[210,40+8*sin(s.t*3)],nga:0,open:k>.8?.5:0});
  const P0=[600,640],P1=[1405,752],m=[1010,480],pt=quad(P0,m,P1,k);glow(...P0,210,'#fff27a',.9);dot(...P0,30,'#fffbe0');for(let i=0;i<12;i++){const kk=k-i*.02;if(kk>0&&k<1){const w=quad(P0,m,P1,kk);dot(w[0],w[1],22-i*1.6,'#fff27a')}}if(k>0){glow(...pt,150,'#fff27a',.95);dot(...pt,24+(k>=1?5*sin(s.t*7):0),'#fffbe0')}if(k>=1)shock(...P1,u-1.25,{r:300,c:'#fff6b0'});motes(24,{c:'#fff3b0',a:.7,r:7});done()},
'moi-loai-mot-o'(s){
  const v=s.at('Voi gia cố')-.35,c=s.at('cá voi gia cố')-.35,d=s.at('chuột dũi')-.35,q=s.at('Chắc còn')-.2,on=x=>outCubic((s.t-x)/.55);
  bg('#ff8f7a','#ffb98f','#ffe6c0');for(let i=0;i<13;i++)poly([[i*180-300,0],[i*180-210,0],[i*180-60,H],[i*180-150,H]],'#ffffff18');box(-60,940,W+120,300,'#b8485f');box(-60,940,W+120,18,'#ffd0c0');
  const f=smooth((s.t-q)/.7);camera(lerp(960,1030,f),lerp(540,560,f),lerp(1.03,1.12,f));
  const xo=[on(v+.4)*5+.12*sin(s.t*3),.2*sin(s.t),on(c+.4)*-5,on(d+.4)*5,.3*sin(s.t*1.3),.3*sin(s.t*1.1+2)];
  ketSat(960,540,.98,()=>OK6.forEach(([x,y],i)=>{const cu={0:v,2:c,3:d}[i],dg=cu!==undefined&&s.t>cu+.75,h=i===1||i===4||i===5,nh=h?1+.1*sin((s.t-q)*7-i)*f:1;oKhoa(x,y,112*nh,xo[i],{hoi:h?1:0,c:dg?'#ffd24a':'#c9a05a',den:dg?'#48d6a0':h?'#ffb13d':'#d63a4e'});if(dg){ring(x,y,140,'#fff3a0',12);burst(x,y,s.t-cu-.75,{r:230,n:16,c:['#fff3a0','#48d6a0','#fff']})}}));
  caVoi(lerp(2700,1800,on(c)),372+10*sin(s.t*2),1.02,{loai:'cong',dir:-1,amp:.3,look:[.9,.1],smile:.9,vay:.2,rot:.05});
  const kv=on(v);voi(lerp(-700,30,kv),1010,1.22,{look:[.9,-.1],voi:kv>=1?[285+16*sin(s.t*9)*(s.t<v+1.1),-108+16*cos(s.t*9)*(s.t<v+1.1)]:undefined,smile:.9});
  const kd=on(d);box(560,940-0,240,0,'#7a2338');const by=lerp(1300,880,kd);box(470,by,420,260,'#8a5a2b',10);box(470,by,420,20,'#c98a4a',10);for(let i=0;i<3;i++)line(490,by+60+i*70,870,by+60+i*70,'#6b4320',6);chuotDui(650,by,1.0,{dir:1,rot:0,look:[.4,-.8],smile:1,cap:.1*sin(s.t*8)});
  for(let i=0;i<3;i++){const x=[980,1250,1000][i],u=s.t-q-.2-i*.15;if(u>0&&u<1.2)shock(x,[350,665,665][i],u,{r:190,c:'#fff3c4',w:16})}done()},
'chua-phai-thuoc'(s){
  const b=s.at('Mới có')-.25,c=s.at('Nhưng người')-.25;
  if(s.t<b){// con đường dài hun hút tới lọ thuốc bé tí
    const u=s.t;bg('#5fb6e8','#bfe8f0','#fff3dc');clouds(6,{y0:60,y1:300,c:'#fff',seed:14});peaks(560,'#8fa8d8',{n:5,h:330,seed:9});hills(600,'#7fcf9a',{seed:3,amp:30});g.fillStyle=vgrad(560,1080,'#8fdca0','#3f9f6f');g.fillRect(-100,600,W+200,600);camera(960,lerp(470,540,smooth(u/2.2)),lerp(1.9,1,inOut(u/2.2)));
    const R=k=>[960+lerp(0,430,k)*sin(k*7.5),lerp(1120,560,1-pow(1-k,2.1))];const L=[],Q=[];for(let i=0;i<=60;i++){const k=i/60,p=R(1-k),w=lerp(8,330,pow(k,2.4));L.push([p[0]-w,p[1]]);Q.unshift([p[0]+w,p[1]])}poly([...L,...Q],'#e9d3a0');for(let i=0;i<14;i++){const k=i/14,p=R(k);if(i%1===0)box(p[0]-lerp(20,1,k),p[1]-lerp(18,1,k),lerp(40,3,k),lerp(30,2,k),'#fffaf0',4)}
    const e=R(1);glow(e[0],e[1]-30,120,'#fff3a0',.9);at(e[0],e[1]+4,0,.3);box(-60,-170,120,170,'#ff8a3d',18);box(-70,-206,140,46,'#fffaf0',10);box(-60,-120,120,66,'#fffaf0');box(-10,-112,20,50,SH.d);box(-25,-97,50,20,SH.d);done();
    folk(2,620,1010,1.35,{pose:'walk',look:[.7,-.6],c:{top:'#fffaf0'},lean:.03});done();return}
  // phòng thí nghiệm bạc hà: ruồi giấm, đĩa tế bào; ngoài cửa sổ voi và cá voi ghé nhìn
  const u=s.t-b,w=s.t-c,mo=smooth(w/.6);bg('#c9f0e0','#eafbf0');for(let i=0;i<13;i++)box(i*160,0,4,820,'#ffffffaa');for(let i=0;i<6;i++)box(0,i*140,W,4,'#ffffffaa');camera(lerp(620,960,mo),lerp(700,540,mo),lerp(1.55,1,mo));
  box(700,20,1130,560,'#2f8f8a',16);g.save();g.translate(0,-80);clip(()=>g.rect(724,114,1082,532),()=>{g.fillStyle=vgrad(114,646,'#5fc3ea','#c9f0f5');g.fillRect(700,90,1130,600);cloud(900+s.t*10,220,.7);const e=outBack((w-.15)/.7);voi(lerp(100,640,e),1030,1.35,{look:[.6,.5],smile:1,open:.3*e,voi:[230,150]});box(700,600,1130,80,'#3aa7d8');caVoi(1745,lerp(1100,480,outBack((w-.4)/.7)),.95,{loai:'cong',dir:-1,look:[.7,.5],smile:1,rot:.24,amp:.3});box(1280,610,560,60,'#2f8fc4')});for(const x of[1240])box(x,124,22,522,'#2f8f8a');box(680,652,1170,34,'#1f6f70',8);
  // rèm lá
  const cv=1-mo;if(cv>.01)for(let i=0;i<12;i++)box(724,114+i*44*(cv),1082,42*max(.2,cv),i%2?'#ffe9b8':'#ffdf9a',4);g.restore();
  box(-300,800,2600,400,'#2f8f8a');box(-300,800,2600,24,'#bfeee0');
  // ống nghiệm và ruồi
  box(120,690,420,40,'#c98a4a',8);box(120,770,420,34,'#a86a34',8);for(let i=0;i<4;i++){const x=175+i*103;box(x-28,590,56,190,'#ffffff99',26);box(x-26,690,52,88,['#ff9f7a','#ffd24a','#8f6cf0','#48c9a0'][i],24);box(x-34,580,68,16,'#7fc4c4',6)}
  for(let i=0;i<4;i++){const x=230+i*110+60*sin(s.t*2.2+i*2),y=490+46*sin(s.t*3.1+i*1.4)+30*(i%2);at(x,y,.3*sin(s.t*3+i),1.5);for(const d of[-1,1]){at(-6,-10,d*.5,1,.4+.6*abs(sin(s.t*40+i)));oval(-22,-14,30,13,'#dff6ffdd',.4);done()}oval(-14,4,24,14,'#c98a3a',-.1);for(let j=0;j<3;j++)box(-30+j*11,-6,5,20,'#7a4a1a',2);dot(14,0,14,'#d9a05a');dot(20,-3,8,SH.d);dot(18,-5,2.5,'#fff');done()}
  for(let i=0;i<3;i++){const x=690+i*200;tbDia(x,770,86,26,['#ffb0b8','#ffe08a','#bfe8a0'][i]);for(let j=0;j<7;j++){const a=j*2.4+s.t*.3,r=10+j*8;dot(x+cos(a)*r,762+sin(a)*r*.28,8+2*sin(s.t*3+j),['#c44a6a','#d98a2b','#4f9f5a'][i])}}
  folk(2,1600+(1-mo)*320,1190,1.75,{dir:-1,look:mo>.4?[.2,-.9]:[.8,.3],open:mo>.5?.5:0,smile:1,c:{top:'#fffaf0'},rh:mo>.5?[92,-110-34*sin(s.t*9)]:[66,-70]});folk(4,1290+(1-mo)*320,1190,1.7,{dir:1,look:mo>.4?[-.5,-.9]:[-.6,.4],smile:1,c:{top:'#fffaf0'},lh:mo>.6?[-88,-130]:[-60,-20]});done()},
'ca-dem'(s){
  const g1=s.at('người gác vẫn')-.35,t1=s.at('thợ sửa')-.3,d1=s.at('Tế bào hỏng')-.3,k1=s.at('Không phải')-.3;
  const nhaTB=(x,y,r,i,sg=1)=>{dot(x+8,y+10,r,'#0c1244');blob(x,y,r,['#3f5fc4','#4a4fb8','#2f74b8','#6a4fb8'][i%4],{seed:i,amp:.05});blob(x-r*.06,y-r*.08,r*.86,['#5a7fe0','#6a6fd8','#4a94d8','#8a6fd8'][i%4],{seed:i,amp:.05});g.save();fade(sg);glow(x,y+r*.1,r*.7,'#ffd98a',.6);dot(x,y+r*.12,r*.34,'#ffe08a');dot(x-r*.03,y+r*.08,r*.25,'#fff6c9');g.restore();line(x-r*.34,y+r*.12,x+r*.34,y+r*.12,'#c98a3a',max(2,r*.035));line(x,y-r*.22,x,y+r*.46,'#c98a3a',max(2,r*.035))};
  const pho=(dx=0)=>{bg('#0f1650','#27358f','#5a5fc4');for(let r=0;r<3;r++)for(let i=0;i<14-r*2;i++){const w=[120,170,230][r],x=((i*w*1.75-dx*(r+1)*.3+r*90)%(W+800)+W+800)%(W+800)-400;g.save();fade([.45,.7,1][r]);nhaTB(x,[330,480,650][r]+30*sin(i*2),w*.86,i+r*3,1);g.restore()}};
  if(s.t<g1){// người bạn đang ngủ, trong ngực sáng đèn
    const u=s.t,k=inOut((u-.75)/(g1-.75));bg('#141b5c','#2f3f9c','#6a62b8');box(1180,90,520,470,'#23307f',12);box(1204,114,472,422,'#0f1650',6);clip(()=>g.rect(1204,114,472,422),()=>{stars({n:200});moon(1520,240,60,{c:'#fff3cf'});city(560,{c:'#1c2874',h:190,n:22,seed:5})});box(1432,114,14,422,'#23307f');camera(lerp(960,850,k),lerp(540,700,k),lerp(1,4.4,k));
      box(120,520,60,480,'#7a4a34',14);box(1640,680,56,320,'#7a4a34',14);box(150,800,1520,130,'#fff0dc',30);oval(380,770,190,70,'#fffaf0');dot(420,700,96,'#ffd0a1');path('M330 690C320 580 480 560 520 640C480 620 440 630 420 660C390 640 350 650 330 690Z','#2a1746');curve(408,712,426,724,444,712,'#7a3f3a',6);curve(476,712,490,722,504,712,'#7a3f3a',6);curve(440,752,458,762,476,750,'#7a3f3a',6);
      const n=10*sin(u*2.6);smoothPts([[520,770],[700,690-n],[900,650-n],[1150,700-n*.5],[1500,740],[1660,770],[1670,930],[500,930]],true);fill('#e86a7a');smoothPts([[520,770],[700,690-n],[900,650-n],[1150,700-n*.5],[1160,760],[900,720],[700,760],[540,820]],true);fill('#ff9f9a');glow(850,740-n,230,'#ffd98a',.9);dot(850,740-n,lerp(40,112,k),'#fff6c9');clip(()=>g.arc(850,740-n,lerp(34,104,k),0,TAU),()=>{g.fillStyle=vgrad(630,850,'#0f1650','#5a5fc4');g.fillRect(700,600,300,300);for(let i=0;i<9;i++)nhaTB(765+(i%5)*42+(i>4?20:0),700+(i>4?46:0),25,i);box(700,772,300,90,'#1c2470');nguoiGac(850,752,.3,{look:[.4,-.2]});});for(let i=0;i<3;i++){const p=frac(u*.4+i/3);g.save();fade(sin(p*PI));text(560+p*150,600-p*210,'z',50+p*40,{c:'#c9d3ff',w:900,qa:false});g.restore()}done();return}
  if(s.t<t1){// người gác cầm đèn đứng cổng
    const u=s.t-g1;pho(u*40);camera(lerp(900,960,smooth(u/1.6)),560,lerp(1.2,1.04,smooth(u/1.6)));box(-60,860,W+120,400,'#1c2470');box(-60,860,W+120,14,'#8f9cf0');for(const x of[560,1360]){box(x-60,330,120,540,'#6a4fb8',16);box(x+20,330,40,540,'#4f3a98',16);dot(x,310,64,'#ffe08a');glow(x,310,220,'#ffe08a',.7)}g.beginPath();g.arc(960,440,400,PI*1.0,TAU);pen('#8a6fd8',46);dna(640,70+100,1280,170,{r:34,n:22,w:11,tw:3,a:'#ffe08a',b:'#ff9fb0'});
    glow(1120,790,420,'#ffd98a',.8);nguoiGac(960,760,1.95,{look:[.6*sin(u*1.6),.1],rh:[84,10],lh:[-74,40],hold(){line(0,0,0,26,'#23203a',6);box(-24,26,48,56,'#ffe9a0',8);box(-28,20,56,12,'#c98a3a',4);box(-28,78,56,12,'#c98a3a',4)}});motes(22,{c:'#ffe9a0',a:.7});done();return}
  if(s.t<d1){// ca đêm: thợ sửa trên thang, hàn nấc DNA
    const u=s.t-t1;bg('#0a3a4a','#137a80','#48c0a8');for(let i=0;i<9;i++)box(i*230+20,0,110,H,'#ffffff0c');glow(1040,470,760,'#ffe9a0',.4);camera(lerp(1080,960,smooth(u/1.4)),540,lerp(1.2,1.03,smooth(u/1.4)));dna(-120,430,2040,430,{r:150,n:28,w:30,tw:2.3,sp:.06,a:'#eafcff',b:'#8fe0d8'});box(-60,950,W+120,200,'#0a2f3f');
    for(const[x,i,f]of[[560,1,.1],[1080,4,.6],[1540,3,.35]]){const y=700+6*sin(s.t*6+i);for(const d of[-1,1])line(x+d*60,960,x+d*48,y+80,'#c98a4a',14);for(let j=0;j<4;j++)line(x-56,y+120+j*42,x+56,y+120+j*42,'#c98a4a',10);thoHan(x,y-10,1.45,-1,s.t+f,i,{tx:92,ty:-92+8*sin(s.t*8+i)});const sx=x+126*1.45*.98,sy=y-10-122*1.45;for(let j=0;j<10;j++){const a=rand(j+floor(s.t*20)+i)*TAU,q=30+80*rand(j*3+floor(s.t*20));line(sx,sy,sx+cos(a)*q,sy+sin(a)*q,j%2?'#fff':'#ffe27a',5)}glow(sx,sy,120,'#fff6c0',.9)}done();return}
  if(s.t<k1){// tế bào hỏng tự gói mình thành túi, xe chở đi
    const u=s.t-d1,k=clamp((u-.5)/1.3);pho(200+u*60);camera(960,560,lerp(1.14,1,smooth(u/1.2)));box(-60,860,W+120,400,'#1c2470');box(-60,860,W+120,14,'#8f9cf0');glow(860,640,440,'#ffd98a',.55);if(k<1){const q=1-inCubic(k);keNoiLoan(860,690,170*q+10,{k:.55,cuoi:-.4,tua:.35*q,seed:5,rot:.05*sin(s.t*24)*(k>0),look:[.2,-.4]})}
    for(let i=0;i<8;i++){const kk=outBack((k-.35-i*.06)/.3),ro=smooth((u-1.75-i*.06)/1),x0=860+(i%4-1.5)*96,y0=790-floor(i/4)*92-40*sin(clamp(kk)*PI);if(kk>0){const x=lerp(x0,1500+(i%4-1.5)*62,ro),y=lerp(y0,730-floor(i/4)*52,ro)-160*sin(ro*PI);at(x,y,.1*sin(i+s.t*3),kk*lerp(1,.72,ro));khoi('M-44 6C-46-40 46-40 44 6C44 48-44 48-44 6Z',['#8f9cf0','#b58af0','#6fc0f0'][i%3],{dx:-4,dy:-6});path('M-14-30L-22-52L0-42L22-52L14-30Z','#ffd24a');done()}}
    nguoiGac(420,730,1.4,{look:[.9,0],rh:[100,-10-20*sin(s.t*5)]});const xx=1560+smooth((u-3)/1.2)*700;at(xx,870,0,1.5);box(-190,-36,300,26,'#ffd24a',6);for(const w of[-120,40,140])dot(w,0,30,'#0f1650');for(const w of[-120,40,140])dot(w,0,12,'#c9d3ff');box(96,-120,110,100,'#ff8a5c',12);box(140,-106,56,46,'#bff0ff',6);done();done();return}
  // rộng: trời hửng, cả phố vẫn sáng đèn; người gác ngáp rồi đứng thẳng lại, thợ mới tới thay ca
  const u=s.t-k1,D=s.d-k1,h=smooth(u/D);bg(mix('#1c2470','#4a5fc4',h),mix('#3f4aa8','#ff9f9a',h),mix('#7a6fc8','#ffe0a8',h));dot(1180,lerp(640,300,h),170,'#ffe9b0');glow(1180,lerp(640,300,h),700,'#ffd98a',.8);for(let r=0;r<3;r++)for(let i=0;i<12-r*2;i++){const w=[120,170,230][r];g.save();fade([.5,.75,1][r]);nhaTB(-60+i*w*1.75+r*70,[470,590,720][r]+24*sin(i*2),w*.8,i+r*3,(r===2&&i===2)?.12:1);g.restore()}
  camera(960,lerp(600,540,h),lerp(1.12,1,h));box(-300,880,2600,400,'#2a3390');box(-300,880,2600,16,'#ffc9a8');const ng=bump(u,.3,.7,1.1,1.5);nguoiGac(760,770,1.6,{look:[.5,-.2],open:ng,mood:0,lh:ng>.3?[-24,-10]:[-74,40],rh:[82,-70+10*sin(s.t*5)*(u>2)]});
  [0,1,2].forEach(i=>{const x=lerp(2200,1080+i*230,outCubic((u-.5-i*.18)/1.4)),y=800-14*abs(sin(s.t*7+i))*(u<2.4+i*.2);thoHan(x,y,1.4,1,s.t+i,i+2,{tx:104,ty:i?-20:-60-20*sin(s.t*8)})});motes(26,{c:'#fff3c4',a:.7});done()},
'soi-chi'(s){
  const a=s.at('Nó không')-.2,b=s.at('Nó nằm')-.25;
  if(s.t<b){// lần chỉ trên bảng, rồi chỉ tuột khỏi các tấm ảnh
    const roi=smooth((s.t-a-.35)/.8),k=smooth(s.t/a);bg('#3a1426','#6b1f3a');for(let i=0;i<24;i++)box(i*84,0,42,H,'#ffffff08');box(70,70,1780,900,'#8a5a2b',18);box(100,100,1720,840,'#c98a52');camera(lerp(620,960,k),lerp(600,540,k),lerp(1.5,1,k));
    const A=[[420,360],[960,300],[1500,360]];anh(420,430,430,360,-.05,()=>voi(-40,150,.52,{look:[.5,0]}),{nen:'#ffc98a'});anh(960,370,430,360,.03,()=>{at(-10,50,0,1);chuotDui(0,60,.86,{});done()},{nen:'#d98a7a'});anh(1500,430,430,360,.05,()=>caVoi(0,0,.38,{loai:'cong'}),{nen:'#5fb6e8'});
    const px=lerp(520,1240,k),py=760+20*sin(s.t*2);const D=roi*420;chiDo(-40,700,A[0][0],A[0][1]-90+D*1.1,1,{sag:60*(1-roi)+20,w:11});chiDo(A[0][0],A[0][1]-90+D*1.1,A[1][0],A[1][1]-90+D*1.25,1,{sag:70,w:11});chiDo(A[1][0],A[1][1]-90+D*1.25,A[2][0],A[2][1]-90+D*1.1,1,{sag:70,w:11});chiDo(A[2][0],A[2][1]-90+D*1.1,1960,720,1,{sag:40,w:11});for(const q of A)if(roi<.1)ghim(q[0],q[1]-90,'#ffd24a');
    domTT(px,820,1.45,{look:[.2,-.9],smile:.6,mood:roi>.2?.8:0,open:roi>.2?.4:0,rh:[72,lerp(-50,-30,k)+14*sin(s.t*4)],lh:[-72,-40-14*sin(s.t*4)],mu:-.2});done();vignette(.4,'#1c0814');return}
  // chỉ xoắn thành DNA, chạy trong từng nhân chứng, rồi trong chính Đom
  const u=s.t-b,k=smooth(u/1.7);bg('#1a0a3a','#4a1a6a','#a83a6a');stars({n:80,a:.6});glow(960,560,1000,'#ff6b7a',.35);camera(lerp(760,960,smooth(u/2)),540,lerp(1.25,1,smooth(u/2)));
  const mau=(ve)=>ve();voi(330,900,.92,{c:'#5a4fa8',look:[.6,-.2],smile:.9});caVoi(960,330,.92,{loai:'cong',look:[.5,.3],smile:.9});chuotDui(1010,900,1.25,{c:'#b85a8a',smile:1});
  const S=(x,y,u2,v,r,t0,n=16,tw=1.6)=>{const p=smooth((u-t0)/.7);if(p>0){for(let i=1;i<4;i++)glow(lerp(x,u2,i/4),lerp(y,v,i/4),r*4.2,'#ff5a6a',.5*p);dna(x,y,u2,v,{r,n,w:max(7,r*.24),tw,a:'#ff4a5c',b:'#ffd0c4',p,sp:.22})}};
  S(150,590,460,560,44,.1);S(860,808,1180,810,34,.45);S(520,350,1230,310,46,.75,24,2.6);
  // Đom sờ bụng mình, thấy nó cũng ở đó
  domTT(1600,640,1.9,{look:[-.1,.9],smile:1,mood:.6,open:u>1.5?.4:0,rh:[60,lerp(50,96,k)],lh:[-60,lerp(50,96,k)],glow:.5+.5*k});S(1586,740,1586,900,34,1.15,9,1.1);motes(40,{c:['#ff8f9a','#ffe08a'],a:.7,r:6});done()},
'vu-an-hay-nhat'(s){
  const b=s.at('Hồ sơ')-.25,c=s.at('Và ngoài khơi')-.35;
  if(s.t<b){// kẻ tình nghi vừa giơ búa thì bị vỗ vai; nó hạ búa, trở lại hiền
    const u=s.t,v=s.at('vì chưa kịp')-.2,ha=smooth((u-v)/.6),kk=1-smooth((u-v-.35)/.7);bg('#1f4aa0','#4a8fd8','#a8e0f0');for(let i=0;i<14;i++){g.save();fade(.35);cell(rand(i+2)*W,rand(i*3)*620,90+60*rand(i),{c:'#7fc4f0',nuc:'#4a7fd0',seed:i});g.restore()}box(-60,860,W+120,300,'#1f3a80');box(-60,860,W+120,16,'#a8d0ff');camera(lerp(1000,960,smooth(u/1.5)),560,lerp(1.24,1.05,smooth(u/1.5)));
    ketSat(1430,560,.62,()=>OK6.forEach(([x,y],i)=>oKhoa(x,y,112,i,{})));const y=690;keNoiLoan(860,y,175,{k:max(.0,kk*.85),tua:.4*kk,gai:kk,cuoi:kk>.4?.9:0,look:ha<.3?[.9,0]:[-.9,-.1],seed:6});if(kk<.45)mouth(858,y+52,54,{smile:.9,c:'#1b2a6a'});
    const r=lerp(-.9+.08*sin(u*20),1.5,ha),hx=1040,hy=lerp(640,760,ha);line(1000,700,hx,hy,mix('#54b9ee',SH.c,kk*.85),30);at(hx,hy,r);box(-10,-190,20,220,'#8a5a2b',6);khoi('M-80-250H80V-170H-80Z','#8a93ad',{dx:-4,dy:-8,sh:'#5b6484'});done();
    nguoiGac(530,700,1.75,{look:[.9,0],mood:ha<.2?-.4:0,lh:[-60,50],rh:[106,lerp(-60,-14,outBack((u-v+.35)/.3))+5*sin(u*9)*ha]});done();return}
  if(s.t<c){// phòng thám tử buổi sớm: ghế trống, hồ sơ mở, cửa sổ nhìn ra biển
    const u=s.t-b;phong();dim(.12,'#ff9a6b');banLam(800);denBan(260,820,1.25,0);glow(330,320,620,'#ffe0a0',.6);chum(330,320,.35,1500,330,'#fff0c0',.4);camera(lerp(900,820,smooth(u/2)),lerp(600,560,smooth(u/2)),lerp(1.12,1.26,smooth(u/2)));
    at(960,900,-.04,1.15);box(-420,-190,840,400,'#00000033',14);box(-430,-200,840,400,'#d99a34',14);box(-410,-184,390,366,'#fffaf0',6);box(6,-184,390,366,'#fff6e0',6);text(-215,-120,'PETO',74,{c:'#7a2338',w:900});for(let i=0;i<5;i++)box(-380,-54+i*42,[320,280,330,240,180][i],10,'#cfc3a8',5);text(200,20,'?',250,{c:SH.d,w:900,qa:false});const f=frac(u*.55);if(f<.7){const w=.3+.7*abs(cos(f/.7*PI));path(`M-6-184Q${200*w}-${230+70*sin(f/.7*PI)} ${390*w}-${184+60*sin(f/.7*PI)}V${182-60*sin(f/.7*PI)}Q${200*w} ${140-70*sin(f/.7*PI)}-6 182Z`,'#fffdf4')}done();
    // mũ thám tử treo ở góc đèn
    at(1500,790,.05*sin(u*2),1.7);path('M-100 6C-60-14 60-14 100 6C64 26-64 26-100 6Z','#9a6410');path('M-62 0C-66-64-34-78-6-66C18-80 62-66 60 0C30 12-30 12-62 0Z',PT.mu);path('M-63-14C-30 0 30 0 61-14V0C30 12-30 12-63 0Z',SH.d);done();motes(30,{c:'#fff3c4',a:.8});done();vignette(.25,'#3a1a10');return}
  // con mắt khổng lồ của hiện trường đầu phim: chớp, rồi lùi ra — nó bơi lên bình minh
  const u=s.t-c,D=s.d-c,lui=inOut((u-.75)/2.3),len=smooth((u-1.0)/2.6);const Z=lerp(2.3,1,lui),cx=0,sx=lerp(900,1010,lui),sy=lerp(560,640,lui),S=5.2*pow(1.3/5.2,lui),rot=lerp(0,-.25,lui),mat=lerp(-800,452,len),EX=lerp(1000,1330,lui),EY=lerp(520,452,lui),lx=285*S,ly=26*S;
  bg('#0c4a9a','#1277c0','#1fa9d8','#6fdfe8');lightShafts({a:.2,h:1100});
  if(len>0){// mặt biển hạ xuống: nửa trên là trời bình minh
    clip(()=>g.rect(-50,-50,W+100,mat+50),()=>{g.fillStyle=vgrad(mat-420,mat,'#ff8f8a','#ffc08a','#fff0c0');g.fillRect(-50,-50,W+100,mat+60);const sy2=mat-90;rays(1760,sy2-60,{n:20,a:.16,r:1500});glow(1760,sy2-60,560,'#fff3b0',.9);dot(1760,sy2-60,120,'#fffbe0');for(let i=0;i<5;i++)cloud(150+i*400+s.t*8,mat-250+50*(i%2),.7+.2*(i%3),'#ffe0d0')})}
  hills(1000,'#0d3f8e',{seed:21,amp:50});for(let i=0;i<3;i++)sanHo([90,1840,1640][i],[1130,1140,1180][i],[1.0,1.15,.7][i],[SH.c,'#ffcf5c','#ff8fa0'][i],i+2);dan(200,820,8,.45,'#ffcf5c',4,50);
  const mo=smooth((u-.15)/.45),ex=lerp(960-285*5.2+0,0,lui);const P=caVoi(EX-lx*cos(rot)+ly*sin(rot),EY-lx*sin(rot)-ly*cos(rot),S,{amp:lerp(.35,.8,lui),sp:.2,rot,look:[lerp(-.2,.6,lui),lerp(.1,-.5,lui)],shut:(1-mo)||bump(u,3.9,4.0,4.08,4.25),smile:1,
    tren(pt){const q=smooth((u-2.2)/1.6);if(q<=0)return;const A=[],B=[];for(let i=0;i<=60*q;i++){const v=.16+.74*i/60,h=.34*(1-i/90),w=i*.55-u*3;A.push(pt(v,-.12+h*sin(w)));B.push(pt(v,-.12-h*sin(w)))}for(let i=2;i<A.length;i+=3)line(...A[i],...B[i],'#ffb0a0',4);for(const[Q,cc]of[[A,'#ff3f56'],[B,'#ff8f7a']]){g.beginPath();Q.forEach((e,i)=>i?g.lineTo(...e):g.moveTo(...e));pen(alpha(cc,.35),22);g.beginPath();Q.forEach((e,i)=>i?g.lineTo(...e):g.moveTo(...e));pen(cc,9)}const e=A[A.length-1];glow(...e,70,'#fff0b0',.8)}});
  // băng HIỆN TRƯỜNG tuột ra, đàn cá kéo đi
  const go=inCubic((u-.45)/1.6);if(go<1){at(0,0,0);const py=bangHienTruong(-200+go*2500,2200,960);if(go<.3){at(985,py(985)+3,-.035);text(0,0,'HIỆN TRƯỜNG',76,{c:'#23203a',w:900});done()}fish(-200+go*2500-40,965,1.9,{c:'#ff6b57',f:'#ffd24a'});done()}
  if(len>.05){// vạch nước sóng sánh trước lưng cá
    g.beginPath();for(let i=0;i<=48;i++){const x=i*42-40,y=mat+12*sin(i*.7+s.t*2)+6*sin(i*1.6-s.t*1.3);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#eafcff',11);
    const th=u-3.1;if(th>0){const[hx,hy]=P(.13,-1);const cao=outCubic(th/.45)*320*(1-.1*sin(th*5)*exp(-th)),mo2=1-smooth((th-2.7)/.8);g.save();fade(.92*mo2);for(const d of[-1,1]){ong(bez([hx,hy+8],[hx+d*4,hy-cao*.6],[hx+d*34,hy-cao*1.05],[hx+d*130*min(1,th*1.6),hy-cao*.82],20),20,64,'#ffffff');for(let i=0;i<7;i++){const k=frac(th*.55+i/7),qx=hx+d*(96+70*k+16*sin(i*2)),qy=hy-cao*.86+k*150-30*sin(i*3);dot(qx,qy,(38-22*k)*min(1,th*1.5),i%2?'#ffffff':'#ffeadb')}}g.restore();for(let i=0;i<20;i++){const k=frac(th*.7+rand(i)),q=(rand(i*3)-.5)*2;g.save();fade((1-k)*mo2*min(1,th));dot(hx+q*230*k,hy-cao*sin(k*2.6),9,'#fff');g.restore()}}
    // Đom tí hon đứng trên lưng, vẫy mũ
    const dp=outBack((u-3.3)/.6);if(dp>0){const[ax,ay]=P(.5,-1);domTT(ax,ay-96*dp,.7*dp,{look:[.7,-.4],smile:1,open:.4,glow:1,lh:[-86,40],rh:[80,-96+22*sin(s.t*7)]})}}
  bubbles(16,{a:.4,r:9})}
});
