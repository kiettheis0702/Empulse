// CẢNH 39–44: cụm Viên Đạn, rồi hàng chữ ký
KZ.enter({'hai-cum-lao':{type:'flash',c:'#ff9ac0',len:.35},'can-o-dau':{type:'push',dir:'up',len:.5},'phan-xu-chua-xong':{type:'wipe',dir:'right',len:.5},'ky-ten':{type:'fade',len:.3,c:'#3a2470'}});
const DAN=[0,1].map(k=>Array.from({length:k?24:34},(_,i)=>({x:(rand(i*3+k*50)-.5)*2,y:(rand(i*7+k*31)-.5)*2,R:(k?26:30)+58*pow(rand(i*11+k),2),m:k?['lam','ngoc','tim'][i%3]:['vang','do_','tim'][i%3],k:['bau','xoan','thanh'][floor(rand(i*13+k)*3)],z:rand(i*17+k)})));
const dan=(k,cx,cy,rx,ry,t,s=1,o={})=>DAN[k].forEach((c,i)=>thienHa(cx+c.x*rx+12*sin(t+i),cy+c.y*ry+10*cos(t*.8+i),c.R*s*(.8+.4*c.z),{mau:c.m,kieu:c.k,seed:1+i%4,tilt:.4+.5*rand(i),rot:rand(i*5)*3,spin:t*.6+i,hao:.6,N:c.R*s>70?700:260,...o}));
// mây khí nóng: mui = hướng mũi (±1), nhon = độ nhọn của sóng xung kích
function khiNong(x,y,rx,ry,t,mui=1,nhon=0,a=1){at(x,y,0,mui,1);const cs=['#8a1450','#d0286a','#ff5a7a','#ff9a8a','#ffe0c0'];for(let j=0;j<5;j++){const k=1-j*.18;g.save();fade(a*(.55+.09*j));const n=40,pt=[];{for(let i=0;i<n;i++){const f=i/n*TAU,c=cos(f),d=c>0?lerp(1,1.25,nhon*c):lerp(1,1.5,nhon*c*c),w=1+.045*sin(f*3+t*2+j)+.03*sin(f*5-t*1.6+j);const X=c*rx*k*d*w,Y=sin(f)*ry*k*(c>0?1-.35*nhon*c:1)*w;pt.push([X,Y])}}smoothPts(pt);fill(cs[j]);g.restore()}
  if(nhon>0)for(let i=0;i<3;i++){g.save();fade(a*nhon*(.7-.2*i));Q(()=>{g.moveTo(rx*(.35+i*.08),-ry*(1.35+i*.12));g.quadraticCurveTo(rx*(1.75+i*.16),0,rx*(.35+i*.08),ry*(1.35+i*.12))});pen('#ffe0e8',12-3*i);g.restore()}done()}
KZ.film({
'hai-cum-lao'(s){const t=s.t,h=s.at('hit each other')-.05,u=clamp((t+.3)/(h+.3)),d=lerp(730,235,pow(u,2.2)),n=t-h,[qx,qy]=shake(n>0?46*exp(-n*2.2):6*u,t),z2=inOut((n-1.1)/1.5),z=n>0?lerp(1.05+.12*outCubic(n/.9),2.0,z2):lerp(1.0,1.12,u);
  bg('#050516','#160a34','#2a0f48');nebula(['#5a1f6a','#2a1f7a'],{seed:4,a:.35});stars({n:230,seed:131});if(n<1)speedLines({n:22,c:'#ff9ac0',a:.22+.3*u,sp:2+2*u,len:460,t});camera(960+qx,lerp(540,500,z2)+qy,z,.05*sin(t*.5)+.22*z2);
  const sau=n>0?outCubic(n/2.2):0,ep=n>0?.22*exp(-n*1.6)*cos(n*9)+.10*sin(n*3.2):0;for(const k of[0,1]){const m=k?-1:1,x=960-m*(d-(n>0?230*sau:0)),y=540+m*26;if(n<0)for(let i=0;i<16;i++){const f=frac(t*1.5+i/16);g.save();fade(.35*(1-f));dot(x-m*(300+560*f),y+(rand(i+k*20)-.5)*430,70*(1-f)+16,['#d0286a','#ff7a8a'][i%2]);g.restore()}
    khiNong(960-m*max(d-30,n>0?lerp(210,120,sau):0),y,(k?250:330)*(1-ep),(k?210:300)*(1+ep),t*(n>0?2:1),m,min(1,u*.7+(n>0)*.6),.92);dan(k,x,y,k?270:360,k?230:310,t,1.08)}
  // mặt va chạm: hạt nóng tóe dọc theo vách
  if(n>0)for(let i=0;i<70;i++){const q=frac(n*(.5+.5*rand(i))+rand(i*3)),m=i%2?1:-1,y0=(rand(i*7)-.5)*300;g.save();fade(sin(q*PI));dot(960+m*q*120*(.4+rand(i*11)),540+y0*(1+1.5*q),6+9*rand(i*5),['#fff3d0','#ffd0a0','#ff9ac0'][i%3]);g.restore()}
  if(n>-.05){glow(960,540,900*(1-clamp(n/1.6))+200,'#fff3e0',exp(-max(0,n)*2)*.95);for(let i=0;i<3;i++)shock(960,540,n-i*.16,{r:1500,c:['#ffffff','#ff9ac0','#ffd9a0'][i],w:56,dur:1.3});burst(960,540,n,{n:60,r:980,size:26,dur:1.5,c:['#fff7e0','#ff9ac0','#ffb35a']})}
  done();if(n>0&&n<.16){g.save();fade(1-n/.16);box(0,0,W,H,'#ffffff');g.restore()}vignette(.35,'#080210')},
'khi-ket-lai'(s){const t=s.t,c=s.at('The gas')-.4,l=s.at('left behind')-.6,z=inOut((t-c)/.8);
  // pha 1: đứng giữa đàn thiên hà, hai dòng lách qua nhau
  if(z<1){g.save();fade(1-z);bg('#0a0a30','#22124e','#4a1a5a');stars({n:200,seed:141,dx:-t*160});for(let j=0;j<3;j++)for(const k of[0,1])for(let i=0;i<[11,8,5][j];i++){const m=k?-1:1,sp=[150,300,560][j],R=[70,130,230][j],x=frac(rand(i*7+j*3+k*13)+m*t*sp/3000+3)*3000-540,y=[210,520,860][(i+j+k)%3]+(k?-90:90)+40*sin(i*3+t*.6),dv=26*sin(t*2+i);for(let q=1;q<5;q++){g.save();fade(.10);dot(x-m*q*R*.35,y+dv,R*(.62-q*.1),MAU_TH[k?'lam':'vang'][2]);g.restore()}thienHa(x,y+dv,R,{mau:k?['lam','ngoc'][i%2]:['vang','do_'][i%2],seed:1+i%4,kieu:['xoan','thanh'][i%2],tilt:.42,rot:m*.2+i,spin:t*.9*m,hao:.8,N:R>200?1400:700})}g.restore()}
  // pha 2: nhìn từ xa, khí đâm sầm và bị bỏ lại
  if(z>0){g.save();fade(z);bg('#050516','#160a34','#2a0f48');stars({n:230,seed:131});const u=smooth((t-c-.2)/(s.d-c)),d=lerp(120,600,u),ep=exp(-max(0,t-s.at('crashed'))*2.4)*(t>s.at('crashed'));const [qx,qy]=shake(26*ep,t);camera(960+qx,540+qy,lerp(1.25,1,smooth((t-c)/2)));
    for(const k of[0,1]){const m=k?-1:1;khiNong(960+m*lerp(-190,110,smooth((t-c)/1.8)),540+m*16,k?200:260,k?230:290,t,m,1,.95)}
    if(ep>.02)for(let i=0;i<16;i++){const f=i/16*TAU;at(960+cos(f)*(260+200*(1-ep)),540+sin(f)*(300+120*(1-ep)),f);box(0,-9,90*ep,18,'#fff0d8',9);done()}
    // khí kéo lê, thiên hà bứt lên trước
    for(const k of[0,1]){const m=k?-1:1,x=960+m*d;for(let i=0;i<9;i++){const f=frac(t*.9+i/9);line(x-m*(120+240*f),380+i*42,x-m*(200+240*f),380+i*42,alpha('#d9c8ff',.5*(1-f)),7)}dan(k,x,540+m*20,k?210:280,k?230:300,t,1.0)}
    if(t>l)for(const m of[-1,1]){const e=smooth((t-l)/.5);arrow(960+m*330,960,960+m*(330+330*e),960,'#ffffff',20,e)}done();g.restore()}vignette(.32,'#080210')},
'can-o-dau'(s){const t=s.t,w=s.at('the weight')-.6,sz=s.at('sit in the middle')-.35,dn=outCubic((t+.3)/1.0),z=smooth((t-w)/1.1);bg('#050516','#160a34','#2a0f48');stars({n:230,seed:131});const v1=inOut((t-.1)/1.5),v2=smooth((t-1.6)/2.2);camera(lerp(lerp(1560,960,v1),960,z),lerp(lerp(380,360,v1)+20*v2,540,z),lerp(lerp(1.75,2.0,v1)-.25*v2,1,z),lerp(lerp(-.12,.06,v1)+.05*v2,0,z));
  const nh=.5+.5*sin(t*3);for(const k of[0,1]){const m=k?-1:1;g.save();fade(lerp(1,.45,smooth((t-s.at('most of')+.2)/.6)*(1-z)));dan(k,960+m*610,360+m*16,k?190:250,k?190:240,t,.92);g.restore()}
  glow(960,360,520,'#ff7a9a',.25+.2*nh);for(const k of[0,1]){const m=k?-1:1;khiNong(960+m*(110+10*sin(t*1.7+k)),360,k?185:235,k?205:245,t,m,.8,.96)}
  // đếm khí: hạt vàng dồn vào giữa
  for(let i=0;i<40;i++){const f=rand(i)*TAU+t*.5,r=60+190*rand(i*3);g.save();fade(.9*smooth((t-.5)/.6));hatVang(960+cos(f)*r*1.25,360+sin(f)*r,9+8*rand(i*5),{mat:0});g.restore()}
  Q(()=>{g.moveTo(-100,1300);g.lineTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010);g.lineTo(2020,1300)});fill('#1c0f3e');Q(()=>{g.moveTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010)});pen('#8a5ac0',9);
  // ba cái cân; bà đẩy cân giữa vào dưới đám khí
  const e=[.3,1,.3];for(const [i,x] of[[0,350],[2,1570]]){const q=outBack((t-w-.1-i*.1)/.5);if(q>0){at(x,980,0,q);canLon(0,-392*.62,.62,{kim:.04+.01*sin(t*5+i)});done()}}
  const X=lerp(2500,960,inOut((t-w+.7)/1.7)),lan=t<w+.95;canLon(X,980-392*.72,.72,{kim:lerp(.04,.07,nh)+.0,rung:lan?3:.6});
  if(X<1880){const bx=X+lerp(330,360,z),by=980-176*.78;ba(bx,by,.78,{dir:-1,buoc:lan?t*1.7:0,look:[.6,z>0?-.9:0],smile:.7,nghieng:lan?.12:0,mood:.2,lh:rieng2(bx,by,.78,X+(lan?205:220),lan?800:760,-1),rh:lan?rieng2(bx,by,.78,X+205,850,-1):z>.4?[120,-330]:[110,-20]})}
  const a=smooth((t-sz)/.4);if(a>0){for(let i=0;i<3;i++){const f=frac(t*1.1+i/3);g.save();fade(a*sin(f*PI));poly([[960-70,545+100*f],[960,605+100*f],[960+70,545+100*f],[960+70,515+100*f],[960,575+100*f],[960-70,515+100*f]],D3);g.restore()}}done();vignette(.3,'#080210')},
'hai-ben'(s){const t=s.t,k0=s.at('It does not')-.1,b=s.at('bent light')-.4,h=s.at('two sides')-.4,x0=s.at('went straight')-.5,e=smooth((t-h)/.7),tut=outBack((t-k0-.1)/.6),z=inOut((t-x0)/1.1);
  bg('#050516','#160a34','#2a0f48');stars({n:230,seed:131});const c1=inOut((t-b+.35)/.9),c2=inOut((t-h+.1)/.8);camera(lerp(lerp(lerp(1010,1560,c1),960,c2),960,z),lerp(lerp(lerp(700,440,c1),540,c2),400,z),lerp(lerp(lerp(1.55,1.7,c1),1,c2),1.22,z),lerp(lerp(0,.07,c1),0,c2));
  // cung sáng xanh uốn quanh hai bên trước khi khối tím hiện
  const c=smooth((t-b)/.9);for(const k of[0,1]){const m=k?-1:1,x=960+m*(lerp(610,640,z)),y=360+m*16;if(e>0)khoiToi(x,y,(k?300:360)*lerp(1.4,1,outCubic(e)),(k?290:340)*lerp(1.4,1,outCubic(e)),{t,a:e,seed:7+k,n:5});
    if(c>0)for(let i=0;i<5;i++){const R=(k?235:290)+34*(i%2),f=i*1.27+.4*k,l=.62*c;for(const [cc,w] of[['#1f64d0',30],['#5fd8ff',16],['#e0faff',5]])ring(x,y,R,cc,w,f-l/2,f+l/2)}dan(k,x,y,k?170:225,k?170:215,t,.88)}
  glow(960,360,420,'#ff7a9a',.25);for(const k of[0,1]){const m=k?-1:1;khiNong(960+m*105,360,k?180:225,k?200:235,t,m,.8,lerp(.96,.7,e))}
  // khối tối đã đi xuyên qua nhau: vết đường đi
  if(z>0)for(const m of[-1,1])for(let i=0;i<4;i++){const f=frac(t*.7+i/4),x=960+m*lerp(-420,560,f);g.save();fade(z*sin(f*PI)*.75);arrow(x-m*110,360+m*(70+20*i-50),x+m*60,360+m*(70+20*i-50),T5,18);g.restore()}
  Q(()=>{g.moveTo(-100,1300);g.lineTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010);g.lineTo(2020,1300)});fill('#1c0f3e');Q(()=>{g.moveTo(-100,1010);g.quadraticCurveTo(960,950,2020,1010)});pen('#8a5ac0',9);
  for(const [i,x] of[[0,350],[2,1570]]){canLon(x,980-392*.62+14*e,.62,{kim:.04+.72*outBack((t-h-.1-i*.05)/.8),rung:e*1.6});if(e>0)for(let j=0;j<3;j++){const f=frac(t*1.2+j/3);g.save();fade(e*sin(f*PI)*(1-z));poly([[x-60,560+90*f],[x,612+90*f],[x+60,560+90*f],[x+60,534+90*f],[x,586+90*f],[x-60,534+90*f]],T4);g.restore()}}
  canLon(960,980-392*.72,.72,{kim:lerp(.10,.03,tut)});const by=980-176*.78;ba(1320,by,.78,{dir:e>.3?1:-1,look:[.8,e>.3?-.8:.2],smile:-.2,mood:1,open:e>.3?.7:.4,lh:e>.3?[-232,-330]:rieng2(1320,by,.78,1185,760,-1),rh:e>.3?[232,-340]:[110,-20]});
  done();vignette(.3,'#080210')},
'phan-xu-chua-xong'(s){const t=s.t,k=s.at('does not kill')-.4,y=s.at('twenty twenty-one')-.4,ch=s.at('matched')-.6,day=outBack((t-k)/.9),di=smooth((t-k-.8)/2.2),a=smooth((t-ch)/.6);
  bg('#0c1436','#1f3f7a','#3f8fa8');stars({n:180,seed:151});nebula(['#1c6fb8','#1fa08a'],{seed:6,a:.45});thienHa(300,200,190,{mau:'tim',seed:2,tilt:.4,rot:.4,spin:t*.12});
  const dc=smooth((t-ch+.5)/1.2),dg=smooth((t-y+.5)/1.1);camera(lerp(lerp(lerp(900,760,smooth(t/1.5)),900,di),lerp(800,960,dc),dg),lerp(lerp(660,600,di),lerp(560,540,dc),dg),lerp(lerp(lerp(1.7,1.4,smooth(t/1.5)),1.15,di),lerp(1.62,1,dc),dg));
  // bầu trời cổ do cái cân tự chiếu ra
  if(a>0){g.save();fade(a);poly([[820,560],[1130,120],[1880,120],[1880,760],[1130,760]],'#fff3c022');Q(()=>g.roundRect(1110,110,740,600,26));g.save();g.clip();troiCo(620-30*(t-ch),-100-16*(t-ch),1);g.restore();Q(()=>g.roundRect(1110,110,740,600,26));pen('#fff3c0',14);g.restore();if(t>s.at('oldest light')-.2){const e=outBack((t-s.at('oldest light')+.2)/.4);at(1780,640,0,e);dot(6,8,74,'#0b032266');dot(0,0,74,'#1a9d6c');duong([[-34,2],[-8,30],[38,-28]],'#fff',18);done()}}
  matDa(880,'#3f7f8a',{seed:7,rx:2200,ry:900});
  // cái cân băng bó: nằm nghiêng, rồi tự đứng dậy chống nạng
  const X=lerp(620,600,di),rot=lerp(-1.28,0,day)+.03*sin(t*4)*di+.02*sin(t*2.4)*(1-day),q=.92,Y=930,y0=Y-392*q;
  if(day>.5){at(X-318,Y,lerp(.6,0,smooth((day-.5)*2)));line(0,0,62,y0-Y+66,dark('#a86a34',.3),26);line(-4,0,58,y0-Y+66,'#a86a34',18);box(14,y0-Y+34,96,28,'#c0532f',12);done()}
  softShadow(X,Y+6,300,34,.5);g.save();g.translate(X,Y);g.rotate(rot);g.translate(-X,-Y);canLon(X,y0,q,{kim:.13+.02*sin(t*6),c:'#1c7062'});
  eyes(X,y0+q*160,24,{gap:3,look:[lerp(-.6,.8,di),-.3],mood:.8,shut:t<k?.55:0,bc:MUC});mouth(X,y0+q*276,44,{smile:t<k?-.6:.7,c:MUC,open:a*.4});
  // băng quấn chéo thân dưới, một vòng quanh đầu cân
  const pq=clamp((t+.4)/1.6);g.save();Q(()=>{g.moveTo(X-150*q,y0+60*q);g.lineTo(X+150*q,y0+60*q);g.lineTo(X+228*q,y0+372*q);g.lineTo(X-228*q,y0+372*q)});g.clip();for(const [u,v,p] of[[362,-22,pq*2],[342,24,pq*2-1]]){const xe=lerp(X+300,X-300,clamp(p));if(p>0){line(X+300,y0+(u+v)*q,xe,y0+(u+v-2*v*clamp(p))*q,'#cdbfa8',36);line(X+300,y0+(u+v-4)*q,xe,y0+(u+v-4-2*v*clamp(p))*q,'#fffaf0',26)}}g.restore();
  at(X+150*q,y0+108,.7);box(-56,-17,112,34,'#ffc9a0',17);box(-17,-17,34,34,'#f0a070',4);done();
  const e=outBack((t-y)/.6);if(e>0){at(X+250*q,y0+20,.0,e);box(-40,-120,190,120,'#8fe5c0',18);box(-40,-120,190,36,'#c9ffe6',18);dot(150,-60,50,'#1c7062');dot(158,-60,34,a>0?'#fff6c0':'#5fd8b0');if(a>0)glow(170,-60,150,'#fff3c0',.8);banhRang(20,-140,34,8,t*2,D2);done()}g.restore();
  // bà băng xong, lùi ra; giật mình khi cái cân bật dậy
  {const ng=t>k,bx=lerp(1130,2300,inOut((t-k-.9)/2.2)),by=770,S=.86,m=Math.sin(t*5.2)*(t<k-.3);ba(bx,by-(ng?60*bump(t,k,k+.18,k+.25,k+.5):0),S,{dir:ng&&t>k+.9?1:-1,buoc:t>k+.9?t*1.7:0,look:[.8,.3],mood:ng?.9:.2,open:ng?.6:.1,smile:ng?.6:.2,lh:ng?[-232,-335]:rieng2(bx,by,S,905+16*m,800+26*m,-1),rh:ng?[232,-335]:rieng2(bx,by,S,925-10*m,700-20*m,-1)});if(!ng){at(925,720,t*2);dot(0,0,52,'#cdbfa8');dot(0,-3,48,'#fffaf0');for(let i=1;i<4;i++)ring(0,0,i*13,'#cdbfa8',4,0,5);done()}}
  const p=clamp((t-s.at('twenty twenty-one')+.1)/.45);done();if(p>0)tag(1480,930,'2021',{p,size:120,b:'#0f2f3a',c:'#8fffd8',pad:42,r:.02});vignette(.28,'#040c22')},
'ky-ten'(s){const t=s.t,b=s.at('But a signature')-.2,g0=s.at('So let us')-.3,q=inOut((t-g0)/.6);
  if(q<1){g.save();g.translate(0,-H*q);Q(()=>g.rect(0,0,W,H));g.clip();bg('#120a36','#2f1a6e');stars({n:200,seed:161});const cu=t*150;camera(960,540,lerp(1.15,1,smooth(t/2))+1.0*inOut((t-b-.5)/2.2),lerp(-.14,.10,inOut((t-b-.5)/2.2)));
    // dải giấy ký tên trôi qua, nhìn từ trên
    box(-400,250,2800,600,'#05021a66');box(-400,230,2800,600,G3);for(const y of[250,810])for(let i=0;i<34;i++)dot(((i*90-cu)%3060+3060)%3060-500,y,13,'#2a1a5e');for(let i=0;i<4;i++)line(-400,365+i*122,2400,365+i*122,'#7cc7a4aa',4);
    for(let r=0;r<4;r++)for(let i=0;i<9;i++){const id=i+r*9,x=((i*330+r*140-cu)%2970+2970)%2970-460,y=345+r*122,ky=clamp((1560-x+200*rand(id))/300);if(ky>0){Q(()=>{for(let k=0;k<=30*ky;k++){const u=k/30;g.lineTo(x+u*230,y-10+26*sin(u*(14+8*rand(id))+id)*(1-.5*u)-12*sin(u*5+id*2))}});pen(['#1d2a3f','#2f5fb0','#7a2a5a'][id%3],7)}if(ky>0&&ky<1){const u=ky;butMay(x+u*230,y-10+26*sin(u*(14+8*rand(id))+id)*(1-.5*u)-12*sin(u*5+id*2),.82,.55+.12*sin(t*16+id),{c:[SH,'#ffb52e','#38c0a0','#5b8be0'][id%4]})}}
    const e=outBack((t-b)/.5);if(e>0){at(960,540,.14,e);at(0,0,.0);box(-240+10,-190+16,480,380,'#0b032255',20);oTrong(-240,-190,480,380,{t,lw:18});done();done()}done();g.restore()}
  if(q>0){g.save();g.translate(0,H*(1-q));Q(()=>g.rect(0,0,W,H));g.clip();const d=t-g0-.4,mu=outBack((d-.25)/.45);bg('#2a1030','#8a3a3a','#ffb05a');for(let i=0;i<9;i++)glow(rand(i)*W,rand(i*3)*700,300,['#ff8a4a','#ffd07a'][i%2],.3);rays(960,900,{c:'#fff0b0',a:.16,n:18});camera(960,lerp(600,540,outCubic(d/1.2)),lerp(1.2,1,outCubic(d/1.2)));
    // cận mặt: đội mũ hầm có đèn, đốm lửa bám trên mũ
    const X=930,Y=1500,S=3.05;ba(X,Y,S,{chan:0,look:[.3*sin(d*3),-.5+.6*smooth(d)],smile:1,open:.3,mood:.2,mu:()=>muHam(lerp(-330,0,mu),mu>.9)});
    if(mu>.9){glow(960,1500-(196+168)*S,900,'#fff3c0',.25)}{const y=lerp(-330,0,mu)*S,xa=smooth((d-1.1)/.5);dom(X+140*S+120+70*xa,Y-(196+118)*S+y-70*xa,1.35,{dir:-1,look:[.8,.1],smile:1,open:.4,glow:1,rh:[lerp(98,84,xa),lerp(20,-70,xa)],lh:[-80,60]})}done();g.restore()}vignette(.25,'#1a0a20')}
});
