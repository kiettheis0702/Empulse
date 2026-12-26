// ===== CHƯƠNG 7: BÀN TAY =====
const DAT='#8f3a1c';
// vách hang: tối, chỉ sáng quanh ngọn đèn
function vachHang(lx,ly,r,k=1){bg('#150d13');for(let i=0;i<34;i++)blob(-60+2040*rand(i),-40+1160*rand(i+9),110+150*rand(i+4),i%2?'#2c1c20':'#231619',{seed:i,sp:0});glow(lx,ly,r,'#e09a62',.95*k);glow(lx,ly,r*.6,'#f0b680',.5*k);for(let i=0;i<9;i++){const x=1900*rand(i+30),y=1040*rand(i+40);curve(x,y,x+90,y+60*(rand(i)-.3),x+200+100*rand(i),y+30,'#1a0f1255',7)}for(let i=0;i<26;i++)dot(1920*rand(i+50),1080*rand(i+60),5+9*rand(i),'#1a0f1233')}
// dấu tay cũ kiểu phun màu: màu đất phun quanh bàn tay áp lên vách, lòng bàn tay để trống
function tayCo(x,y,s,r=0,a=1,c=DAT){g.save();fade(a);for(const [k,o] of[[1.62,.16],[1.46,.2],[1.32,.28],[1.2,.42],[1.1,.7]]){g.save();fade(o);dauTay(x+4*s,y+42*s*(k-1),s*k,r,1,c);g.restore()}at(x,y,r,s);for(let i=0;i<110;i++){const q=TAU*rand(i+3),d=.72+.62*rand(i*3+7);dot(cos(q)*112*d+4,-40+sin(q)*122*d,1.4+4.2*rand(i+1)*(1.4-d),alpha(c,.75))}done();dauTay(x,y,s,r,1,'#e6b283');g.restore()}
// tảng đá lớn trên mặt đất. gốc giữa đáy, rộng 900, cao 470
function daLon(x,y,s,o={}){const {am=1}=o;at(x,y,0,s);softShadow(20,6,500,46,.4);const p='M-450 10C-470-120-400-190-330-250C-270-330-190-420-40-462C90-490 210-440 290-340C370-290 450-160 440 10Z';path(p,mix('#7f8296','#c9a482',am));g.save();g.clip(new Path2D(p));path('M60-520C150-400 120-200 220 40H520V-520Z',mix('#666a80','#a97f68',am));path('M-470-140C-330-250-200-400-60-440C40-466 120-450 170-420C40-420-130-330-250-190C-310-130-400-110-470-90Z',mix('#989bb0','#f0cfa0',am));curve(-240,-150,-60,-190,60,-60,'#5a405033',9);curve(170,-330,210,-200,330,-140,'#5a405044',9);for(let i=0;i<13;i++)oval(-430+i*70,2-12*(i%2),56,34,i%2?'#4f9a5a':'#3f8a50');for(let i=0;i<6;i++)oval(240+i*26,-300+i*46,40,20,'#5aa860',.9);g.restore();done()}
function cao(x,y,s,pha){at(x,y,0,s);softShadow(0,4,110,14,.3);for(const d of[1,0])for(const b of[-52,46]){const q=pha+(d?0:PI)+(b>0?1.3:0);limb(b,-62,b+30*cos(q),-6-14*max(0,-sin(q)),34,36,b>0?-1:1,d?'#a84a20':'#5a2a20',13)}at(-70,-82,.12*sin(pha));path('M10 6C-50 24-120-4-150-44C-100-54-40-44 14-18Z','#d9682c');path('M-104-20C-126-28-142-36-150-44C-130-50-112-50-94-46Z',G.kem);done();path('M-80-70C-80-112-20-108 40-108C84-110 88-70 74-54C40-40-60-40-80-70Z','#d9682c');path('M-20-52C20-44 60-46 76-62C70-44 30-38-20-52Z',G.kem);at(84,-108,.06*sin(pha*2));poly([[-22,-22],[-16,-62],[8,-30]],'#a84a20');poly([[4,-28],[20,-62],[30,-20]],'#d9682c');path('M-28 0C-34-34 32-40 40-10L78 8Q60 26 14 24Q-22 22-28 0Z','#d9682c');path('M6 22Q40 0 78 8Q60 26 14 24Z',G.kem);dot(77,8,6,G.den);dot(26,-6,5,G.den);done();done()}
KZ.enter({'ban-tay-da':{type:'fade',len:.3,c:'#24507a'},'ai-do-o-day':{type:'fade',len:.35,c:'#150d13'},'khong-ai-hay':{type:'push',dir:'down',len:.6},'da-ky':{type:'fade',len:.45,c:'#f0cfa0'}});
KZ.film({
'ban-tay-da'(s){const t=s.t,c=s.at('The closest'),h=s.at('It is a hand'),y=s.at('at least');
  if(t<c-.1){ // bảo tàng của những lời nhắn: thứ nào rồi cũng thành bụi
    const X=lerp(620,1240,inOut(clamp((t+.2)/(c+.1))));bg('#12233f','#24507a');camera(X,560,1.12);for(let i=0;i<9;i++){box(-300+i*330,90,250,560,'#1c3a60',14);box(-270+i*330,120,190,500,'#19345a',10)}box(-600,860,3600,500,'#0e1b33');box(-600,860,3600,10,'#3f78a4');
    for(let i=0;i<4;i++){const x=300+i*500,k=clamp((t-.2-i*.42)/.75),yy=610;poly([[x-130,40],[x+130,40],[x+230,860],[x-230,860]],alpha('#bfe6ff',.1));softShadow(x,866,170,20,.4);box(x-120,640,240,224,'#d8e4f0',8);box(x+30,640,90,224,'#a9bdd4',8);box(x-138,614,276,34,'#f4faff',8);
      const H=lerp(0,300,k);clip(()=>g.rect(x-200,yy-300+H,400,300-H+4),()=>{at(x,yy);if(i===0){box(-62,-216,124,214,'#1a2138',20);box(-52,-200,104,176,'#59e0c8',8);for(let r=0;r<4;r++)box(-38,-184+r*36,r%2?50:76,16,'#ffffff',8)}
        if(i===1){path('M0-14Q-70-50-150-22V-170Q-70-198 0-160Z',G.kem);path('M0-14Q70-50 150-22V-170Q70-198 0-160Z','#e4cfa8');for(let r=0;r<5;r++){line(-126,-150+r*24,-24,-140+r*24,'#7a5a6a',6);line(24,-140+r*24,126,-150+r*24,'#7a5a6a',6)}}
        if(i===2){box(-92,-240,184,240,'#c9925e',20);box(20,-240,72,240,'#a87244',20);for(let r=0;r<5;r++)for(let k2=0;k2<4;k2++)if(rand(r*4+k2)>.25)line(-66+k2*32,-200+r*38,-48+k2*32,-190+r*38+8*(k2%2),'#6a3f28',7)}
        if(i===3){box(-90,-170,180,150,'#e8456b',10);box(-44,-170,88,54,'#c9d4e4',5);box(-66,-96,132,76,G.kem,5)}done()});
      if(k>0&&k<1)for(let n=0;n<16;n++){const v=frac(n/16+t*1.6);dot(x-100+200*rand(n+i),yy-300+H+v*(300-H),5+4*rand(n),['#59e0c8','#f0dcb0','#c9925e','#e8456b'][i])}if(k>0)path(`M${x-104*k} ${yy+4}Q${x} ${yy-64*k} ${x+104*k} ${yy+4}Z`,['#3f9a90','#d8c090','#b07a4c','#b04a62'][i])}
    done();return vignette(.35,'#050b1c')}
  if(t<h-.35){ // đảo đá vôi, một miệng hang, chiếc thuyền nhỏ
    const q=t-c+.1,[cx,cy,z]=vao(q,[0,880,560,1.0],[1.0,900,556,1.05],[h-c-.25,1148,628,4.6]);bg('#2f6f9a','#f3a98a','#ffe2b0');camera(cx,cy,z);glow(520,560,420,'#fff3cf',.8);dot(520,560,78,'#fffbe6');
    for(const [x,w,hh,c1] of[[200,260,300,'#7fa0a8'],[760,200,210,'#8fb0b0'],[1750,320,420,'#6a94a0']])path(`M${x-w} 740C${x-w} ${740-hh*.7} ${x-w*.5} ${740-hh} ${x} ${740-hh}S${x+w*.9} ${740-hh*.6} ${x+w} 740Z`,c1);
    path('M740 770C730 560 800 420 900 330C960 220 1100 150 1210 210C1330 190 1400 330 1450 420C1530 520 1560 650 1550 770Z','#4a7a68');path('M1180 200C1330 190 1400 330 1450 420C1530 520 1560 650 1550 770H1260C1330 560 1290 380 1180 200Z','#376055');for(let i=0;i<9;i++)path(`M${800+i*78} 770C${790+i*78} ${650-40*(i%3)} ${830+i*74} ${560-50*(i%2)} ${846+i*70} ${520-30*(i%4)}`,'#c9b49a',[18,10,26][i%3]);for(let i=0;i<12;i++)blob(800+i*62,470-190*sin((i+.6)/12*PI)+30*(i%2),62,i%2?'#3f8a62':'#57a070',{seed:i,sp:0});
    path('M1062 770C1040 640 1080 540 1150 536C1226 540 1262 640 1240 770Z','#8a6a5a');path('M1084 770C1066 650 1094 566 1150 562C1210 566 1238 650 1220 770Z','#150d13');glow(1150,680,90,'#e09a62',.35+.4*clamp(q/1.5));water(752,'#2f7f94',{amp:5});g.save();fade(.35);box(1030,770,240,8,'#ffe2b0',4);g.restore();
    const bx=lerp(560,880,clamp(q/3));at(bx,806+4*sin(t*2),.02*sin(t*1.7));path('M-110-24Q0 10 120-34Q90 26 40 28H-50Q-92 22-110-24Z','#5a2f3a');bongNg(-20,-6,.8,'#2a1830',{ngoi:1,tay:[[40,-40],[30,-20]]});line(58,-20,58,-86,'#5a2f3a',6);glow(58,-92,70,'#ffd98a',.8);dot(58,-92,10,'#fff3c8');done();done();return vignette(.2,'#1a2a40')}
  // trong hang: ngọn đèn lần theo vách, rồi dừng lại
  const q=t-h+.35,k=inOut(clamp(q/.95)),lx=lerp(330,1010,k),ly=lerp(800,520,k)-90*sin(k*PI),z=1.0+.34*inOut(clamp((q-.7)/3.2));camera(990,540,z);vachHang(lx,ly,lerp(420,820,k));tayCo(1000,590,1.7,.05,.12+.88*clamp((q-.45)/.6));dom(lerp(200,560,k)+10*sin(t),lerp(900,760,k),.62,{glow:1,look:[.8,-.5],smile:.3});done();vignette(.5,'#0a0508');const p=s.on('sixty-seven',.45,.1);if(p>0)tag(1500,910,'67,800 years',{p,size:92,b:'#5a2414',r:-.02})},
'ai-do-o-day'(s){const t=s.t,b=s.at('But you'),w=s.at('without a single'),o=s.at('Somebody was'),h=s.at('They had');
  if(t<b-.1){ // nhỏ bé trước vách
    camera(960,540,1.0+.02*t);vachHang(1080,400,760);for(let i=0;i<9;i++)path(`M${i*240-80} -40L${i*240+20} ${90+150*rand(i+3)}L${i*240+110} -40Z`,'#100a10');tayCo(1100,390,.86,.05);box(-100,930,2200,300,'#0e080d');giao(560,950,1.25,{sau:1,rh:[104,-150],lh:[-62,4],bong:0,cam(){line(0,0,0,26,'#4a2a20',6);glow(0,44,170,'#ffdf9a',.8);box(-15,26,30,38,'#fff3c8',8)}});done();return vignette(.5,'#0a0508')}
  const P=[1080,590],Z=1.75,S=Z/.86,c1=cos(-1.18),s1=sin(-1.18),LX=P[0]-S*(44*c1-76*s1),LY=P[1]-S*(44*s1+76*c1),kh=w+.75; // tâm nhãn sao cho vết lem trùng khít dấu tay
  if(t<o-.1){const q=t-b+.1,ro=inOut(clamp((q-.35)/1.0)),k=inOut(clamp((t-b-1.15)/(kh-b-1.15))),tan=clamp((t-kh-.05)/.55);vachHang(P[0],P[1]-60,900);
    camera(lerp(960,1080,tan),lerp(540,560,tan),1+.12*tan);tayCo(P[0],P[1],Z,0,1);
    g.save();fade(lerp(1,.86,k)*(1-tan));nhan(lerp(470,LX,k),lerp(560,LY,k),lerp(1.22,S,k),lerp(-.07,-1.18,k),{ro,gon:0,bong:k<.9?1:0,chu:1-clamp(k*3)});g.restore();
    if(t<kh&&ro>.05&&ro<1)for(let i=0;i<14;i++){const v=clamp((ro-rand(i)*.5)*2);dot(530+130*(rand(i+2)-.3)+60*v*(rand(i)-.5),610+80*(rand(i+4)-.5)+420*v*v,9*(1-v)+3,G.cam)}
    if(t>=kh-.05){const m=t-kh+.05,cc=G.cam;glow(P[0],P[1]-60,420,'#ffd9a0',.6*exp(-m*1.4));g.save();fade(.9*exp(-m*1.6));dauTay(P[0],P[1]-0,Z*1.07,0,1,'#fff3cf');g.restore();dauTay(P[0],P[1],Z,0,1,cc);for(let i=0;i<2;i++){const v=clamp((m-i*.18)/.9);if(v>0&&v<1){g.save();fade(1-v);ring(P[0],P[1]-60,230+330*outCubic(v),'#ffe7b8',10*(1-v)+2);g.restore()}}}
    done();return vignette(.4,'#0a0508')}
  if(t<h-.1){ // bóng người xưa bằng ánh sáng, tay đặt đúng lên dấu
    const q=t-o+.1,a=clamp(q/.35)*(1-clamp((t-h+.65)/.5));camera(1000,560,1.06+.05*q);vachHang(1090,440,820);tayCo(1120,430,.72,0);g.save();fade(a);glow(930,560,430,'#ffd08a',.5);bongNg(900,1130,4.6,'#ffcf8a',{ku:-1,tay:[[-27,12],[(1112-900)/4.6,(436-1130)/4.6+70]]});g.restore();done();return vignette(.45,'#0a0508')}
  // bàn tay bây giờ giơ lên bên cạnh
  const q=t-h+.1,u=outBack(clamp(q/.6));vachHang(940,520,980);camera(960,540,1.0+.03*q);tayCo(690,600,1.9,0);at(1270,lerp(1300,600,u),.03*sin(t*1.5),1.9);box(-38,20,76,150,dark(G.da,.06),30);box(-60,150,120,500,G.ngoc,30);box(14,150,46,500,G.ngoc2,24);box(-66,128,132,50,G.kem,16);box(-66,146,132,14,G.cam);dauTay(0,0,1,0,1,G.da);curve(-30,30,-4,6,38,4,dark(G.da,.2),3);curve(-26,44,0,26,34,28,dark(G.da,.2),3);done();done();vignette(.35,'#0a0508')},
'dong-ham'(s){const t=s.t,c=s.at('You pack'),d=s.at('You close'),e=s.at('And you walk');
  if(t<c-.1){ // đi sâu vào, nhìn từ sau lưng
    const k=t/(c+.4),z=lerp(1.75,1.0,inOut(k));hamDoc(.8,{chay:t*.35});at(960,lerp(1130,900,inOut(k)),0,z);softShadow(0,6,240,26,.5);box(-190,-54,190,34,G.thep2,8);for(const x of[-160,-30])dot(x,-14,19,G.den);ongDong(-96,-52,.62,0,{ro:.7});line(-10,-46,30,-118,G.thep2,9);giao(96,6,.98,{sau:1,kieu:'di',pha:t*6.5,lh:[-78,14],bong:0});done();return vignette(.45,'#04050d')}
  if(t<d-.1){ // đất sét lấp kín từng hàng, vết cam khuất sau cùng
    const q=t-c+.1,n=d-c;bg('#39405c','#23283f');camera(960,540,1.12+.05*q);for(let i=0;i<20;i++)blob(1950*rand(i),1080*rand(i+5),70+80*rand(i+2),i%2?'#424a68':'#30365050',{seed:i,sp:0});box(560,-60,800,1080,'#10131f',30);glow(960,540,500,'#ffb070',.35);ongDong(960,960,2.05,0,{ro:.85});
    for(let r=0;r<6;r++)for(let m=0;m<4;m++){const st=.12+(r*4+m)*(n*.86-.35)/24,u=clamp((q-st)/.26);if(u<=0)continue;const w=r%2?m-.5:m,x0=max(566,566+w*212),x1=min(1354,566+(w+1)*212+(r%2&&m===3?200:0)),y=lerp(-260,862-r*168,inCubic(u));box(x0,y,x1-x0-6,162,['#a8765a','#b5846a','#9c6a50'][(r+m)%3],14);box(x0+10,y+8,x1-x0-26,18,'#d0a084',9)}
    done();return vignette(.4,'#04050d')}
  if(t<e-.12){ // từ phía gói nhìn ra: ô sáng cuối cùng khép lại
    const q=t-d+.1,n=e-d-.1;bg('#080a14');camera(960,540,1.0+.03*q);const p='M560 940V460C560 190 1360 190 1360 460V940Z';glow(960,600,760,'#ffd08a',.42*(1-.7*clamp(q/n)));path(p,'#f0b670');g.save();g.clip(new Path2D(p));path('M700 940V520C700 330 1220 330 1220 520V940Z','#ffe0a4');giao(960,936,1.45,{look:[0,.3],smile:.05,rh:[60,-20],lh:[-62,0],mood:.2,bong:0});
    for(let r=0;r<7;r++)for(let m=0;m<5;m++){const u=clamp((q-.1-(r*5+m)*(n*.94-.45)/35)/.22);if(u<=0)continue;const x=540+m*176-(r%2?70:0),y=846-r*100;at(x+90,y+50,0,lerp(1.4,1,outCubic(u)));box(-86,-48,172,95,['#2c3148','#353b56','#262b40'][(r+m*2)%3],16);box(-76,-42,130,10,'#4a5270',5);done()}g.restore();path(p,'#454d6c',16);done();return vignette(.35,'#04050d')}
  // đi ngược lên, tay không; đèn sau lưng tắt dần
  const q=t-e+.12;hamDoc(1,{chay:-q*.14,c:'#6a5f74'});glow(960,560,lerp(120,760,clamp(q/2.6)),'#07080f',.95);glow(960,1240,900,'#ffe2b0',.45);giao(960,lerp(950,1050,clamp(q/3)),lerp(1.25,1.95,clamp(q/3)),{kieu:'di',pha:t*5.4,look:[.05,-.35],smile:.12,ngua:.15});vignette(.3,'#04050d')},
'khong-ai-hay'(s){const t=s.t,f=s.at('There will be'),r=s.at('and rain'),b=s.at('and a big'),w=s.at('warm in');
  const m=clamp((t-r+.35)/.5)*(1-clamp((t-b+.1)/.6)),n=clamp((t-b+.1)/.9),X=vao(t,[0,900],[f-.3,1040],[r+.2,2700],[b+.7,4560],[s.d+1,4660])[0],z=vao(t,[0,1.22],[f-.3,1.18],[f+.9,1],[b,1],[s.d,1.14])[0];
  bg(mix(mix('#a9dcc8','#5f7f92',m),'#ffd28a',n),mix(mix('#eaf6d8','#9fb8b8',m),'#fff0c4',n));
  if(n>0){glow(1500,220,620,'#fffbe0',.8*n);dot(1500,220,90*n,'#fffdf0')}
  camera(960+(X-960)*.35,580,z);for(let i=0;i<26;i++)tree(-100+i*112,850,1.25+.6*rand(i),{seed:i,c:mix(mix('#8cc8a4','#6a93a0',m),'#c8cf86',n),tr:'#8aa08c'});done();
  camera(X,580,z);box(X-1200,850,2400,600,mix(mix('#5aa860','#3f7a68',m),'#8fae52',n));for(let i=0;i<20;i++){const x=1750+i*105;if(x>3720)break;tree(x,870+20*(i%3),1.9+1.1*rand(i+3),{seed:i,c:mix(i%2?'#2fa36b':'#3f8f5a','#2f6f6a',m*.6),tr:'#5a4048',kind:i%3===1?'pine':'round'})}for(let i=0;i<6;i++)tree([80,330,1500,5150,5320,5560][i],872,[1.9,1.4,1.8,1.7,2.4,2][i],{seed:i+4,c:n>.5?'#6fae4e':'#3f9f68',tr:'#6a4a4c'});
  if(t<r+.6)cao(vao(t,[0,520],[f+.6,1330],[r+1,2050])[0],930,1.35,t*8);
  daLon(4660,960,1.42,{am:.35+.65*n});if(n>.2)for(let i=0;i<7;i++){const v=frac(i/7+t*.22);g.save();fade(.34*sin(v*PI)*n);oval(4330+i*100+20*sin(t+i),330+90*abs(i-3)*.5-190*v,34+20*v,52+30*v,'#fffdf0');g.restore()}
  // thằn lằn nằm phơi nắng
  if(n>.3){at(4590,308,-.1,outCubic(clamp((n-.3)/.5))*1.25);path('M-60 0Q-130 24-190-6','#2f7a6a',13);path('M-70 2Q-40-26 10-22Q50-30 78-14Q84 0 60 4Q0 14-70 2Z','#3f9a80');for(const x of[-40,28]){line(x,0,x-18,18,'#2f7a6a',9);line(x+12,0,x+26,18,'#2f7a6a',9)}dot(60,-14,5,G.den);line(-44,-12,30,-15,'#8fd8a8',5);done()}
  // cỏ tiền cảnh
  for(let i=0;i<70;i++){const x=X-1050+i*30-((X*1)%30),k=floor(x/30),hh=60+80*rand(abs(k)%97);if(x>4080&&x<5240&&hh>90)continue;curve(x,1130,x+6,1130-hh*.6,x+18*sin(t*1.3+k*.4),1130-hh,mix(mix(k%2?'#2f8a58':'#4fae5e','#2f6458',m),k%2?'#6a9a3e':'#8fbf4a',n),13)}
  done();
  if(m>0)for(let i=0;i<90;i++){const v=frac(rand(i)+t*(1.5+.6*rand(i+4))),x=2100*rand(i+9)-60*v;line(x,-60+1220*v,x-10,-60+1220*v+44,alpha('#e6f4ff',.55*m),4)}
  vignette(.18,'#1a3a30')},
'tay-lam-bun'(s){const t=s.t,c=s.at('a child'),l=s.at('will climb'),j=s.at('just to see');
  if(t<c-.1){ // xa lắm về sau: rừng lạ, một đứa trẻ chạy qua
    bg('#3f6fb8','#f0a8b8','#ffe6b8');camera(960+20*t,560,1.0+.04*t);dot(1440,360,120,'#fffbe6');for(let i=0;i<8;i++)cayLa(-60+i*280,840,1.5+.5*rand(i),i,['#7a9ac0','#94b0cc']);box(-200,830,2400,500,'#d8a0a8');for(let i=0;i<6;i++)cayLa([60,420,1010,1390,1660,1950][i],930,[2.5,1.7,1.5,1.9,2.9,2.2][i],i);box(-200,920,2400,400,'#6a8f6a');for(let i=0;i<40;i++)curve(-100+i*54,1130,-96+i*54,1060,-100+i*54+16*sin(t*1.5+i),1000+50*rand(i),i%2?'#2f7a68':'#3f9a7a',14);
    folk(3,lerp(520,1180,t/c),985,1.0,{pose:'run',sp:2.1,look:[.8,0],smile:.9,open:.3,c:{top:'#ffb84a'}});done();return vignette(.18,'#2a1a40')}
  if(t<l-.1){ // hai bàn tay nhấc khỏi vũng bùn
    const q=t-c+.1,u=outCubic(clamp((q+.15)/.7));bg('#8a5a34');camera(960,540,1.04+.05*q);for(let i=0;i<22;i++)blob(1960*rand(i),1100*rand(i+4),60+90*rand(i+8),i%2?'#7a4c2a':'#99683e',{seed:i,sp:0});blob(960,500,560,'#5f8fb0',{seed:3,sp:.3});blob(960,470,470,'#8fc0d0',{seed:5,sp:.3});for(let i=0;i<3;i++){const v=frac(t*.7+i/3);g.save();fade(.7*(1-v));qd(960,560,150+420*v,90+250*v,'#e8f8ff',7);g.restore()}
    for(const d of[-1,1]){const x=960+d*250,y=lerp(1000,620,u);at(x,y,d*.12,d*1.0*2.0,2.0);box(-40,30,80,560,G.da,34);box(-60,250,120,400,'#ffb84a',30);dauTay(0,0,1,0,1,G.da);dauTay(2,-3,.93,0,1,'#6a3f22');curve(-28,30,-4,6,36,4,'#a8744a',5);done();for(let i=0;i<4;i++){const v=frac(t*1.1+i*.27+d);dot(x-90+60*i,y+110+330*v*v,11*(1-.5*v),'#6a3f22')}}
    done();return vignette(.25,'#3a1f10')}
  if(t<j-.1){ // trèo
    const q=t-l+.1,n=j-l,k=clamp(q/n),st=k*4,e=(floor(st)+inOut(clamp(frac(st)*1.6)))/4;bg('#5f9ad0','#ffe0b8');camera(lerp(700,860,e),lerp(620,236,e),1.25);cloud(1250,120,1.2,'#fff');cayLa(120,960,2.2,1);cayLa(1650,980,2.8,2);box(-400,900,2800,500,'#5f8f62');daLon(1010,940,1.75,{am:1});
    const A=[[430,880],[486,640],[640,440],[830,230],[965,146]],p=(v)=>{const i=min(3,floor(v*4)),f=v*4-i;return[lerp(A[i][0],A[i+1][0],f),lerp(A[i][1],A[i+1][1],f)]},P=p(min(.999,e));for(let i=0;i<4;i++)if(st>i+.45){g.save();dauTay([560,690,840,975][i],[560,395,262,172][i],.23,.5+i*.1,1,'#7a4522');g.restore()}
    folk(3,P[0],P[1],.95,{lean:.3,look:[.6,-.9],smile:.6,open:.2,lh:[52,-150+26*sin(st*PI)],rh:[84,-120-26*sin(st*PI)],c:{top:'#ffb84a'}});done();return vignette(.16,'#2a1a40')}
  // trên đỉnh: nhìn được xa thêm một chút
  const q=t-j+.1,z=lerp(1.9,1.0,outCubic(clamp(q/1.9)));bg('#4a80c8','#f6b8b0','#ffeec4');camera(lerp(760,960,(1.9-z)/.9),lerp(600,540,(1.9-z)/.9),z-.02*q*0);glow(1280,470,560,'#fffbe0',.9);dot(1280,470,105,'#fffdf0');peaks(700,'#a890c0',{n:6,h:300,seed:8,snow:null});hills(700,'#8fa8b0',{seed:4,amp:40});hills(790,'#6a9a8c',{seed:7,amp:36});path('M1260 720Q1120 780 1330 830T1240 960T1500 1200H1900Q1500 1000 1560 900T1390 780T1300 720Z','#cfeef0');for(let i=0;i<22;i++)cayLa(-40+i*96+30*rand(i),820+90*rand(i+3),.42+.3*rand(i+5),i);for(let i=0;i<5;i++){const x=1500-120*q+i*66,yy=300+24*abs(i-2);curve(x-26,yy-10*sin(t*6+i),x-12,yy-14,x,yy,'#4a4a78',6);curve(x,yy,x+12,yy-14,x+26,yy-10*sin(t*6+i),'#4a4a78',6)}
  daLon(640,1330,1.42,{am:1});folk(3,600,682,1.0,{look:[.9,-.2],smile:.8,rh:[96,-116],lh:[-60,2],c:{top:'#ffb84a'}});done();vignette(.16,'#2a1a40')},
'da-ky'(s){const t=s.t,z=1.0+.035*t; // chỉ một dấu bàn tay bùn trên đá
  bg('#dcb88e','#c89c74');camera(960,560,z);for(let i=0;i<26;i++)blob(2000*rand(i)-40,1140*rand(i+6)-30,90+150*rand(i+2),i%2?'#d3ac82':'#e2c29a',{seed:i,sp:0});for(let i=0;i<60;i++)dot(1960*rand(i+3),1100*rand(i+11),3+6*rand(i),i%3?'#b58a62':'#f0d8b4');
  // vết nứt tự nhiên, như dòng kẻ để ký
  g.beginPath();g.moveTo(330,846);for(let i=1;i<=14;i++)g.lineTo(330+i*90,846+13*sin(i*1.7)+6*(rand(i)-.5));pen('#8a5f44',9);g.beginPath();g.moveTo(330,853);for(let i=1;i<=14;i++)g.lineTo(330+i*90,853+13*sin(i*1.7)+6*(rand(i)-.5));pen('#f0d8b4',4);
  g.save();fade(.35);dauTay(966,607,2.35,.06,1,'#8a5f44');g.restore();dauTay(960,600,2.35,.06,1,'#a5521f');
  // bóng lá lay rất khẽ
  g.save();fade(.17);for(let i=0;i<9;i++){at(1980-60*(i%3)+16*sin(t*.9),-40+i*56,2.5+.12*i+.05*sin(t*1.2+i),1.5);path('M0 0Q90-70 300 0Q90 70 0 0Z','#5a2f3a');done()}for(let i=0;i<5;i++){at(-40+14*sin(t*.8+1),760+i*90,-.5-.14*i+.05*sin(t+i),1.3);path('M0 0Q90-70 300 0Q90 70 0 0Z','#5a2f3a');done()}g.restore();done();glow(700,200,900,'#fff3cf',.28);vignette(.2,'#6a3a24')},
});
