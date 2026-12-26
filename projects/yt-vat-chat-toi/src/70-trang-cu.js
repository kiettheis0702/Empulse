// CẢNH 31–34: trang sổ cũ nhất: ánh sáng 380.000 năm sau Vụ Nổ Lớn
KZ.enter({'trang-dau':{type:'push',dir:'up',len:.5},'noi-sup':{type:'zoom',x:960,y:430,len:.6},'tong-vat-chat':{type:'wipe',dir:'up',len:.5}});
// bầu trời lốm đốm cổ nhất (tự vẽ, không phải bản đồ thật)
const CMBW=2600,CMBH=1400;
function troiCo(x,y,s=1){stamp('cmb',x,y,CMBW,CMBH,()=>{box(0,0,CMBW,CMBH,'#ee8a3e');for(let i=0;i<1500;i++){const u=rand(i)*CMBW,v=rand(i*3+.5)*CMBH,k=rand(i*11),r=(k>.72?26:38)+80*pow(rand(i*7),2),c=k<.42?'#ffd873':k<.56?'#fff0b8':k<.72?'#c9472a':k<.9?'#3fa0c8':'#2a5cb0';at(u,v,rand(i*5)*3,1+.6*rand(i),1);glow(0,0,r,c,k>.72?.75:.62);done()}},s)}
function planck(x,y,s,rot=0){at(x,y,rot,s);for(let i=0;i<8;i++){const a=i/8*PI;poly([[-170+i*42,60],[-128+i*42,60],[-134+i*36,96],[-164+i*36,96]],i%2?'#1f56b8':'#4f9dff')}path('M-176 60L-120-20H120L176 60Z','#d9b15a');path('M20-20H120L176 60H60Z','#a87a2a');for(let i=0;i<5;i++)line(-150+i*72,54,-104+i*50,-16,'#8a5f1c',4);path('M-150-30Q-128-190-60-216L132-150Q172-90 150-30Z','#dfe4f6');path('M40-182L132-150Q172-90 150-30H70Q92-120 40-182Z','#a9b2d8');oval(28,-168,112,40,'#5a648c',.34);oval(24,-176,92,30,'#1b1f3c',.34);oval(6,-178,50,17,'#8fe0ff',.34);box(-150,-34,300,18,'#fff1c4',8);done()}
KZ.film({
'trang-dau'(s){const t=s.t,o=s.at('oldest light')-.45,v=outCubic((t-o)/1.3),n=s.at('three hundred')-.1;
  // bay ngược qua từng trang: mỗi trang là một khung giấy, bên trong là vũ trụ trẻ hơn
  const nen=[['#0a0c34','#1a2a7a'],['#1a0f4a','#4a2a9a'],['#3a1050','#a0306a'],['#5a1238','#e0503a'],['#8a2a1a','#ffa03a'],['#c0581c','#ffd86a']],bay=i=>i*.62-(-.35+(t<o?t*.86*(3.6/max(.5,o)) :3.1+(t-o)*3.2)*.62*1.6);
  bg('#c0581c','#ffd86a');if(t>o-.6){const k=smooth((t-o+.6)/.5);g.save();fade(k);const kk=1+.05*max(0,t-o);g.translate(960,540);g.scale(kk,kk);g.translate(-960,-540);troiCo(-340-24*(t-o),-160+14*sin(t*.4));for(let i=0;i<9;i++){const q=frac((t-o)*.22+i/9),x=(i*337)%1900,y=(i*211)%820;g.save();fade(.5*sin(q*PI));ring(x,y,30+170*q,'#fff6d0',10*(1-q)+3);g.restore()}g.restore()}
  for(let i=6;i>=0;i--){const z=bay(i);if(z<-.9||z>4.4)continue;const f=1/(.28+max(-.2,z)*.62),w=1500*f*.55,h=860*f*.55,rt=.10*sin(i*2.1)*min(1.4,f*.5)+.02*sin(t+i),mo=smooth((z+.55)/.35);if(mo<=0)continue;at(960+30*sin(i*1.7)*f,540+16*cos(i*2.3)*f,rt);g.save();fade(mo);
    // tranh trong trang chỉ vẽ ở vành, giữa để hở cho trang sau
    Q(()=>{g.rect(-w,-h,2*w,2*h);g.rect(w*.66,-h*.62,-2*w*.66,2*h*.62)});g.fillStyle=lgrad(0,-h,0,h,nen[min(5,i)][0],nen[min(5,i)][1]);g.fill('evenodd');Q(()=>g.rect(-w,-h,2*w,2*h));pen(G1,60*f*.55);Q(()=>g.rect(-w,-h,2*w,2*h));pen(G3,34*f*.55);Q(()=>g.rect(-w*.66,-h*.62,2*w*.66,2*h*.62));pen(alpha(G3,.55),8*f*.55);
    for(let k=0;k<14;k++){const q=k%4,u=rand(i*20+k)*2-1,e=.68+.28*rand(i*9+k),X=q<2?u*w*.95:(q===2?-1:1)*w*(e*.17+.72),Y=q<2?(q?-1:1)*h*(e*.16+.68):u*h*.9,r=(26+38*rand(k+i))*f*.55;if(i<2)thienHa(X,Y,r*1.6,{mau:['lam','tim','vang'][k%3],seed:1+k%4,N:260,rot:k,spin:t});else if(i<4){glow(X,Y,r*1.6,'#ffd0a0',.5);spark(X,Y,r*.8,'#fff0d0',t*.3+k)}else blob(X,Y,r*1.1,['#ffd86a','#ff8a3a','#fff0b0'][k%3],{seed:k,t})}
    g.restore();done()}
  if(v>0){glow(960,470,900,'#fff3c0',.5*(1-smooth((t-o-.6)/1.2)));shock(960,540,t-o,{r:1300,c:'#ffffff',w:44})}
  // bà cưỡi sổ, tay che mắt; bóng nhỏ trước bầu trời rực
  const e=outCubic((t+.3)/1.1),bx=lerp(520,470,v)+60*sin((t-o)*.5)*v+14*sin(t*1.1),by=lerp(1250,905,e)+12*sin(t*1.6),S=.66;at(bx,by,.02*sin(t*1.1)-.03);soNam(0,60,.62,{w:560,sau:450,cao:180,cong:30+14*sin(t*2.4)});done();ba(bx,by-90,S,{bong:0,look:[.6,-.3],mood:v>0?.8:.3,smile:v>0?.8:-.1,open:v>0?.4:0,lh:v>0?[-150,-60]:[-120,-20],rh:v>0?[70,-330]:[170,-190+20*sin(t*3)],kr:v>0?'mo':'chi'});
  const p=clamp((t-n)/.5);if(p>0)tag(1260,850,'380,000 years',{p,size:100,b:'#3a0f1c',c:'#ffe58a',pad:44,r:-.02});vignette(.28,'#3a0a10')},
'noi-sup'(s){const t=s.t,a=s.at('squeezed'),b=s.at('pushed'),c=s.at('again and'),v=t<c-.1?bump(t,a-.35,a+.75,b-.1,b+.25)-.18*bump(t,b,b+.4,c-.5,c-.1):.5-.5*cos((t-c+.1)*TAU/.95),nen=max(0,v),xa=t<c?exp(-abs(t-b-.12)*5):max(0,-sin((t-c+.1)*TAU/.95));
  const [qx,qy]=shake(10*xa,t);bg('#a82a14','#f0702a','#ffc04a');for(let i=0;i<22;i++){g.save();fade(.32);blob(rand(i)*2100-90+40*sin(t*.5+i),rand(i*3)*1200-60,220+160*rand(i*5),['#ff9a3a','#ffd05a','#e0502a','#fff0a0'][i%4],{seed:i,t,amp:.16});g.restore()}
  camera(960+qx,540+qy,lerp(1.25,1,smooth(t/2.2))*(1+.10*nen));glow(960,540,900,'#fff6d0',.35+.5*nen);khoiToi(960,540,lerp(150,250,smooth(t/s.d)),lerp(140,230,smooth(t/s.d)),{t,a:.95,seed:5,n:5});
  const R=(r0)=>r0*(1-.50*nen*(1-.25*r0/1000))+r0*.10*max(0,-v)*4;
  for(let i=0;i<170;i++){const f=rand(i)*TAU+.05*t*(i%2?1:-1),r=R(290+820*sqrt(rand(i*3+1))),z=16+14*rand(i*7);hatVang(960+cos(f)*r+5*sin(t*7+i),540+sin(f)*r*.72+5*cos(t*6+i),z,{mat:0,c:['#ffd03a','#ffb02a','#ffe27a'][i%3]})}
  // ánh sáng: các tia trắng gấp khúc nảy giữa các hạt, bị nén thì dồn lại rồi bật ra
  for(let i=0;i<70;i++){const f=rand(i+300)*TAU+t*.7*(i%2?1:-1),r=R(230+760*rand(i*5+2)),x=960+cos(f)*r,y=540+sin(f)*r*.72,d=f+(xa>.25?0:t*3+i);at(x,y,d);duong([[-34,0],[-17,-11],[0,11],[17,-11],[34,0]],'#ffffff',6+4*nen);done()}
  if(xa>.05)for(let i=0;i<18;i++){const f=i/18*TAU+.1;const r1=300+420*(1-xa);arrow(960+cos(f)*r1,540+sin(f)*r1*.72,960+cos(f)*(r1+170),540+sin(f)*(r1+170)*.72,alpha('#ffffff',.9*xa),14)}
  if(nen>.15&&t<b)for(let i=0;i<12;i++){const f=i/12*TAU+.2,r1=820-240*nen;arrow(960+cos(f)*r1,540+sin(f)*r1*.7,960+cos(f)*(r1-170),540+sin(f)*(r1-170)*.7,alpha(T2,.9*smooth(nen*2)),16)}
  shock(960,540,t-b,{r:1200,c:'#fffbe0',w:60});for(let j=0;j<4;j++)shock(960,540,t-c+.1-.47-j*.95,{r:1100,c:'#fffbe0',w:44});
  // vài hạt có mặt ở gần máy bị ép má
  [[.35,360,96],[2.5,400,84],[4.1,390,90],[5.5,420,78]].forEach(([f,r0,z],i)=>{const r=R(r0+180),x=960+cos(f)*r,y=540+sin(f)*r*.78;at(x,y,f,1-.24*nen,1+.12*nen);g.rotate(-f);hatVang(0,0,z,{look:[-cos(f)*.8,-sin(f)*.8],mood:.4+nen*.6,smile:nen>.3?-.5:.6,open:.2+.6*max(nen,xa)});done()});done();vignette(.22,'#5a0a10')},
'hai-dau-van'(s){const t=s.t,m=s.at('two left')-.35,p=s.at('satellite')-.5,q=inOut((t-m)/.7);
  if(q<1){g.save();g.translate(0,-H*q);bg('#8a2014','#e8702a','#ffc85a');Q(()=>g.rect(0,0,W,H));g.clip();for(let i=0;i<14;i++){g.save();fade(.3);blob(rand(i)*2000,rand(i*3)*900,210+120*rand(i*5),['#ff9a3a','#ffd05a','#e0502a'][i%3],{seed:i,t});g.restore()}
    // giếng trọng lực: tím rơi thẳng, vàng bị ánh sáng hất lên
    const day=x=>700+300*exp(-(((x-960)/330)**2));Q(()=>{g.moveTo(-50,1200);for(let x=-50;x<=1970;x+=30)g.lineTo(x,day(x));g.lineTo(1970,1200)});fill(vgrad(680,1080,'#6a1f3a','#2a0c3c'));Q(()=>{for(let x=-50;x<=1970;x+=30)g.lineTo(x,day(x))});pen('#ffd08a',10);
    khoiToi(960,900,lerp(210,330,smooth(t/3)),lerp(110,170,smooth(t/3)),{t,a:1,seed:9,n:5});
    for(let i=0;i<46;i++){const k=frac(rand(i)+t*(.5+.25*rand(i*3))),x=lerp(960+(rand(i*7)-.5)*1500,960+(rand(i*7)-.5)*240,k*k),y=lerp(-80,900,k*k*.55+k*.45);g.save();fade(min(1,(1-k)*5));line(x+(960-x)*-.05,y-70,x,y,alpha(T4,.7),14);at(x,y,t+i);poly([[-22,-14],[6,-24],[24,4],[2,22],[-20,12]],T2);poly([[-12,-8],[4,-14],[8,4]],T4);done();g.restore()}
    glow(960,640,420,'#ffffff',.5);for(let i=0;i<16;i++){const f=-PI*(.1+.8*i/15);at(960+cos(f)*300,740+sin(f)*160,f);duong([[0,0],[24,-14],[48,14],[72,-14],[96,0]],'#ffffff',9);done()}
    for(let i=0;i<13;i++){const x=430+i*88,k=abs(sin(t*2.6+i*1.3)),y=560-90*sin((i-0)/12*PI)-190*k;at(x,y,.2*sin(t*3+i),1+.1*(1-k),1-.14*(1-k));hatVang(0,0,46+10*(i%3),{look:[0,.7],mood:.7*(1-k),smile:.4,open:.5*(1-k)});done()}g.restore()}
  if(q>0){g.save();g.translate(0,H*(1-q));Q(()=>g.rect(0,0,W,H));g.clip();const u=clamp((t-p)/(s.d-p-.4)),X=lerp(-260,2150,u);camera(960,540,lerp(1.2,1,smooth((t-m)/2)));bg('#0a0a2a','#1a1450');stars({n:170,seed:81});
    // hai dấu in: gợn vàng của vật chất thường, vết lún tím của vật chất tối
    const e1=outBack((t-m-.35)/.5),e2=outBack((t-m-.8)/.5),mo=1-.8*smooth(u*2.2);g.save();fade(mo);at(560,540,0,e1);for(let i=0;i<6;i++)ring(0,0,60+i*58+6*sin(t*3-i),['#fff0b0','#ffc83a','#ff9a2a'][i%3],26-i*2);done();at(1360,540,0,e2);dot(0,0,350,T3);khoiToi(0,0,345,345,{t,a:1,seed:12,n:6});for(let i=0;i<4;i++)dot(0,0,190-i*46,mix(T1,'#070220',i/3));done();if(t-m<1.4){shock(560,540,t-m-.5,{r:520,c:'#ffe58a',w:26});shock(1360,540,t-m-.95,{r:520,c:T5,w:26})}g.restore();
    // Planck quét tới đâu, bầu trời hiện tới đó
    if(u>0){const Y=300+40*sin(t*1.2);g.save();Q(()=>{g.moveTo(-300,-200);g.lineTo(X-60,-200);g.lineTo(X-230,1300);g.lineTo(-300,1300)});g.clip();troiCo(-340,-160);for(let i=0;i<9;i++){const x=170+(i%5)*400,y=210+floor(i/5)*560+(i%2)*120;for(let k=0;k<4;k++){g.save();fade(.5);ring(x,y,34+k*34,k%2?'#ffffff':'#ffe58a',9);g.restore()}g.save();fade(.75);dot(x,y,26,T1);g.restore()}g.restore();
      g.save();fade(.55);poly([[X-20,Y+60],[X-60,-200],[X-230,1300],[X-330,1300]],'#fff3c0');g.restore();line(X-60,-200,X-230,1300,'#ffffff',12);planck(X+90,Y+60,1.25,.12+.05*sin(t*1.4))}done();g.restore()}
  vignette(.25,'#200818')},
'tong-vat-chat'(s){const t=s.t,l=s.at('less than')-.5,f=s.at('Not just')-.35,al=s.at('All that')-.5,tach=outBack((t-l)/.7),z=inOut((t-f)/1.1),z2=inOut((t-al)/1.1),k=lerp(lerp(lerp(1.35,1,outCubic(t/1.4)),1.75,z),1.0,z2);
  bg('#070a2a','#141c5a','#34218a');nebula(['#1c4fb8','#6a2a9a'],{seed:15,a:.4});stars({n:220,seed:91,dx:t*8});const cx=960,cy=500,RX=720,RY=420,dy=130,G=.157*TAU,a0=PI/2-G/2;camera(lerp(lerp(960,1010,z),960,z2),lerp(lerp(540,740,z),540,z2),k);
  const pt=(a,r=1)=>[cx+cos(a)*RX*r,cy+sin(a)*RY*r],cung=(a,b,o,c,side)=>{const n=44;Q(()=>{g.moveTo(cx+o[0],cy+o[1]);for(let i=0;i<=n;i++){const p=pt(lerp(a,b,i/n));g.lineTo(p[0]+o[0],p[1]+o[1])}g.closePath()});fill(c);if(side){}},vanh=(a,b,o,c)=>{Q(()=>{for(let i=0;i<=44;i++){const p=pt(lerp(a,b,i/44));g.lineTo(p[0]+o[0],p[1]+o[1])}for(let i=44;i>=0;i--){const p=pt(lerp(a,b,i/44));g.lineTo(p[0]+o[0],p[1]+o[1]+dy)}g.closePath()});fill(c)};
  const xoay=1-outCubic(t/1.2),O=[0,96*tach];softShadow(cx,cy+RY+190,820,70,.5);at(cx,cy,xoay*.6);g.translate(-cx,-cy);
  // năm phần tím
  vanh(a0+G,PI,[0,0],T0);vanh(0,a0,[0,0],T0);poly([[cx,cy],pt(a0),[pt(a0)[0],pt(a0)[1]+dy],[cx,cy+dy]],T1);poly([[cx,cy],pt(a0+G),[pt(a0+G)[0],pt(a0+G)[1]+dy],[cx,cy+dy]],'#1b0d52');cung(a0+G,a0+TAU,[0,0],T2);
  g.save();Q(()=>{g.moveTo(cx,cy);for(let i=0;i<=60;i++){const p=pt(lerp(a0+G,a0+TAU,i/60));g.lineTo(p[0],p[1])}g.closePath()});g.clip();for(let i=0;i<5;i++){g.setLineDash([46,30]);g.lineDashOffset=-t*30*(i%2?1:-1);Q(()=>g.ellipse(cx,cy,RX*(.94-i*.17),RY*(.94-i*.17),0,0,TAU));pen(mix(T5,T3,i/5),6);g.setLineDash([])}for(let i=1;i<6;i++){const p=pt(a0+i*TAU/6+G*.5);line(cx,cy,p[0],p[1],alpha(T5,.35),5)}g.restore();
  // lát vàng: mọi thứ từng được tạo ra bằng nguyên tử
  vanh(a0,a0+G,O,'#a8641a');cung(a0,a0+G,O,'#ffc83a');g.save();Q(()=>{g.moveTo(cx+O[0],cy+O[1]);for(let i=0;i<=20;i++){const p=pt(lerp(a0,a0+G,i/20));g.lineTo(p[0]+O[0],p[1]+O[1])}g.closePath()});g.clip();for(let i=0;i<8;i++)Q(()=>g.ellipse(cx+O[0],cy+O[1],RX*(i*.13),RY*(i*.13),0,0,TAU)),pen('#ffe58a',5);g.restore();done();
  if(t>f)for(let i=0;i<26;i++){const e=clamp((t-f-.1-i*.12)/.7);if(e<=0)continue;const r=.34+.56*sqrt(rand(i*3+2)),a=a0+G*(.14+.72*rand(i*5+1)),p=pt(a,r),x=lerp(p[0]+(rand(i)-.5)*1500,p[0],e),y=lerp(-260,p[1]+O[1]-26,inCubic(e))-(e>=1?6*abs(sin(t*5+i)):0);at(x,y,(1-e)*4);doVat(i%6,0,0,.36+.12*rand(i*9),t);done()}
  if(t>.7){const e=outBack((t-.7)/.5),di=smooth((t-1.1)/2.6),dang2=di>0&&di<1;ba(lerp(430,690,di),lerp(520,615,di),.56*e,{buoc:dang2?t*1.6:0,look:[.8,.7],mood:.7,smile:-.2,bong:0,rh:[190,-70],kr:'chi'})}
  done();const e=clamp((t-s.at('one sixth')+.35)/.45),of=t<f?1:z2>.6?1:0;if(e>0&&of)tag(z2>.6?1560:1500,z2>.6?900:860,'< 1/6',{p:z2>.6?(z2-.6)*2.5:e*(1-clamp((t-f+.3)/.3)),size:130,b:'#8a3f0c',c:'#ffe58a',pad:44});vignette(.3,'#050620')}
});
