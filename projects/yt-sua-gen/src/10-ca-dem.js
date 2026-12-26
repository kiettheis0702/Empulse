// CHƯƠNG 1. CA ĐÊM (cảnh 1–7)
KZ.enter({'jam':{type:'zoom',x:900,y:560,len:.6},'your-desk':{type:'wipe',dir:'left',len:.55},'tower':{type:'push',dir:'up',len:.5},'alive':{type:'wipe',dir:'left',len:.5}});
// mặt trang sách nhìn sát, chữ chạy tới chân trời
function dongChu(z0,o={}){const {hz=250,cao=1000,sp=300,boc}=o;bg('#f6dfae','#fff3dc');box(-10,-10,W+20,hz+12,vgrad(0,hz,'#0f1644','#3a2f7a','#ff9d6b'));
  glow(300,hz,520,'#ffdf8a',.75);glow(1500,hz-60,420,'#ff6d8a',.4);for(let i=0;i<9;i++){const x=i*240-60;box(x,hz-60-70*rand(i+3),150+60*rand(i),220,'#1a1d57');for(let j=0;j<5;j++)if(rand(i*7+j)<.6)box(x+18+j*26,hz-40-30*rand(i+j),12,16,'#ffd978',2)}
  box(-10,hz,W+20,H-hz+10,vgrad(hz,H,'#e6c58c','#fbe6bd','#fff6e2'));
  const n0=floor(z0)+13;for(let n=n0;n>z0;n--){const z=n-z0+.32;if(z>12.5)continue;const y=hz+cao/z,k=sp/z,sz=k*.95,m=min(34,ceil2(1000/k));g.save();fade(clamp((12.5-z)/4)*clamp((z-.32)*4));line(-20,y+sz*.36,W+20,y+sz*.36,alpha('#c79a55',.4),max(1,5/z));for(let j=-m;j<=m;j++){if(boc&&boc(n,j))continue;const q=chu4(n*61+j*13+900),c=mix(CHM[q],MUC,.5);g.drawImage(chuIn(q,c),960+j*k-sz/2,y-sz*.36,sz,sz*.72)}g.restore()}
  return n=>{const z=n-z0+.32;return[960,hz+cao/z,sp/z,z]}}
const ceil2=x=>Math.ceil(x);
// lòng mạch máu, cổ hẹp ở cx
function machMau(cx,hep,o={}){const {dx=0,dap=0}=o;bg('#5e0c3a','#8f1546','#5e0c3a');glow(960,540,900,'#ff5a6e',.35+.25*dap);for(let i=0;i<14;i++){const x=((i*173-dx*.35)%2400+2400)%2400-200;g.save();fade(.16);oval(x,540+360*(rand(i)-.5)*1.4,90,50,'#ff9aa8',rand(i)*3);g.restore()}
  const M=x=>hep*exp(-pow((x-cx)/330,2));for(const d of[-1,1])for(let l=2;l>=0;l--){const c=['#ff8aa0','#d93a62','#a01e4c'][l],off=l*46;g.beginPath();g.moveTo(-60,540+d*760);for(let x=-60;x<=W+60;x+=40)g.lineTo(x,540+d*(500-off-M(x)+14*sin(x*.012+T*1.4+l)+dap*16));g.lineTo(W+60,540+d*760);g.closePath();fill(c)}
  for(const d of[-1,1])for(let i=0;i<15;i++){const x=((i*150-dx)%2250+2250)%2250-150,y=540+d*(500-M(x)+18+34);oval(x,y,52,24,'#ffb3c0');oval(x+4,y+d*3,20,12,'#e0557c')}return x=>500-92-M(x)}
const len0=s=>s.on('tonight',.8,.4);
KZ.film({
'wrong-letter'(s){const h=s.on('hurting',.35,.1),z0=lerp(1.2,10.1,inOut((s.t+.55)/3.3))+.03*s.t,nS=12,vo=s.on('is wrong',.45,.2),lac=vo*(1-h)*6+h*10*(1-seg(s.t,s.at('hurting')+.5,s.at('hurting')+1.1)),[qx,qy]=shake(lac);
  const zz=nS-z0+.32,ky=250+1000/zz,kk=300/zz,gan=smooth((s.t-1.1)/1.7);camera(lerp(960,960-kk*.72,gan*len0(s))-qx,lerp(540,ky-kk*.62,gan)-qy,lerp(1,1.75,gan)+.16*h+.03*s.t);const P0=dongChu(z0,{boc:(n,j)=>n===nS&&abs(j)<1});const [x,y,k,z]=P0(nS);
  if(z<12.4){const r=k*.5;glow(x,y-r*.4,k*(1.6+.6*vo)*(1+.12*sin(s.t*7)),'#ff3b4e',.55+.35*vo);if(vo<1){g.save();fade(.5*(1-vo));poly([[x-k*.4,y],[x-k*1.1,y-900],[x+k*1.1,y-900],[x+k*.4,y]],vgrad(y-900,y,'#ff3b4e00','#ff3b4e'));g.restore()}
    // vết nứt lan trên giấy
    for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=k*(1.2+1.5*rand(i))*vo;let X=x,Y=y;g.beginPath();g.moveTo(X,Y);for(let q=1;q<5;q++){X=x+cos(a+.25*(rand(i*5+q)-.5))*L*q/4;Y=y+sin(a+.25*(rand(i*7+q)-.5))*L*q/4*.42;g.lineTo(X,Y)}pen('#8a2a3a',max(1,k*.03))}
    oval(x,y+4,r*1.25,r*.36,'#5a142c66');
    // hồng cầu bị chữ T quật cong
    const len=s.on('tonight',.5,.1,outBack),cx=x-k*1.75,cy=y-k*(.1+.75*len);if(len>0){oval(cx,y,r*1.0*len,r*.25,'#5a142c55');hongCau(cx,cy-(1-h)*8*sin(s.t*5),k/170*len,{liem:elastic(h),look:h>.4?[.2,.6]:[.9,.1],rot:-.12*h})}
    const nh=abs(sin(s.t*9))*vo*(1-h)*k*.05;oChu(x,y-r*.72-nh-h*k*.18,k*lerp(.95,1.25,vo),'T',{kieu:'sai',rot:.05*sin(s.t*31)*vo-.32*h});
    if(h>0){const u=s.hit('hurting');shock(cx,cy,u,{r:k*2.6,c:'#ff4b5e',w:46});for(let i=0;i<7;i++){const a=i/7*TAU+.2,q=k*(.75+.12*sin(s.t*12+i));path2l([[cx+cos(a)*q,cy+sin(a)*q],[cx+cos(a+.1)*q*1.16,cy+sin(a+.1)*q*1.16],[cx+cos(a-.05)*q*1.28,cy+sin(a-.05)*q*1.28],[cx+cos(a+.06)*q*1.5,cy+sin(a+.06)*q*1.5]],'#ff4b5e',9*h)}}}
  done();vignette(.4+.2*h,'#3a0820')},

'jam'(s){const c0=s.at('bend into hooks'),c1=s.at('jam in'),c2=s.at('the pain'),kq=smooth((s.t-c1)/.5),dap=s.t>c1?pow(max(0,sin(s.t*7.5)),6):0,mat=s.on('the pain',.4,.25,inOut);const [qx,qy]=shake(10*dap*(1-mat));
  camera(960-qx+60*kq,540-qy,1.02+.12*kq);const R=machMau(1230,315,{dx:s.t<c1?s.t*150:c1*150,dap});
  // dòng tế bào: chạy tới cổ hẹp; sau c1 thì dồn lại
  const dong=min(s.t,c1+.25);for(let i=0;i<30;i++){const v=330,ph=(i<8?i*158:1264+(i-8)*62)+60*rand(i),liem=i>=5?smooth((s.t-c0-.05*(i%6))/.55):0;let x=dong*v+520-ph+(i<5?s.t*40:0);const lane=(i%3)-1;let y=540+lane*165*clamp(R(x)/300)+16*sin(s.t*2+i),rot=.25*sin(i+s.t*1.3);const cot=floor((i-3)/3),hg=(i-3)%3-1,stop=1175-cot*92+30*abs(hg);if(i>=5&&s.t>c1-.8){const q=smooth((s.t-c1+.8)/.8);x=lerp(x,min(x,stop),q);y=lerp(y,540+hg*clamp(R(stop)*.66,70,215)+8*sin(s.t*9+i)*dap,q);rot=lerp(rot,(rand(i*3)-.5)*2.6,q)}
    const w=clamp(R(x)/210,.5,1);if(x<-160||x>2100)continue;hongCau(x,y,1.2,{liem,rot,nen:i<5?lerp(.62,1,w):1,seed:i,look:[.8,0],dau:liem>.5?(s.t>c1?1:.6):0,mat:1})}
  if(s.t>c1){for(let i=0;i<3;i++)shock(1180,540,frac(s.t*1.1+i*.33)*1.1,{r:560,c:'#ff5a5a',w:36,dur:1.1});g.save();fade(.35*dap);glow(1180,540,620,'#ff2d2d',1);g.restore()}
  done();
  // mặt cô ấy
  if(mat>0){g.save();g.beginPath();poly2([[W+20,-20],[lerp(W+400,900,mat),-20],[lerp(W+200,640,mat),H+20],[W+20,H+20]]);g.clip();bg('#131a52','#2d2f80');for(let i=0;i<4;i++)ring(1380,560,240+i*190+60*frac(s.t*1.2),alpha('#ff4b5e',.34-.07*i),26);oval(1380,1010,620,180,'#e9ecff');oval(1380,1030,620,170,'#b9c0f0');coAy(1380+4*sin(s.t*38)*dap,600,1.62,{dau:1,rot:.05*sin(s.t*2)-.04});g.restore();line(lerp(W+400,900,mat),-20,lerp(W+200,640,mat),H+20,'#ff4b5e',14)}},

'your-desk'(s){const l=s.on('one lamp',.2,.02),cf=s.on('cold coffee',.6,.25,outCubic),b=s.on('one red pen',.55,.15);camera(960,540+14*(1-l),1.03+.05*s.p);toaSoan({sang:l});denBan(330,880,1.15,l);const the=s.on('night editor',.35,.2,outBack);if(the>0){at(1290,lerp(-200,560,the),.06*sin(s.t*3)*(2-the)+.03);line(-30,-800,-14,-150,DO,12);line(30,-800,14,-150,DO2,12);box(-24,-158,48,30,'#c9d3ff',8);box(-168,-124,344,250,'#0a0f3866',20);box(-172,-132,344,250,KEM,20);box(-172,-132,344,66,DO,20);box(-172,-96,344,30,DO);dot(-96,4,46,'#9fb0dd');dot(-96,-10,20,MUC);path('M-132 40C-130 8-62 8-60 40Z',MUC);text(66,-16,'NIGHT',36,{c:MUC});text(66,36,'EDITOR',36,{c:DO2});box(-140,80,280,14,'#d9bb86',7);done()}
  for(let i=0;i<3;i++)to(1010+i*36,935+i*6,250,-.32+i*.05,{seed:i,h:1.1});
  // cốc cà phê trượt tới, nguội tới mức run
  const cx=lerp(2100,1490,cf),run=s.t>s.at('cold coffee')+.5?3*sin(s.t*40)*clamp(2-s.hit('cold coffee')):0;at(cx+run,860,.10*(1-cf));softShadow(0,82,120,18,.4);path('M70-40C140-50 140 50 64 40',"#3fb8e8",20);path('M-92-70H92L74 66C72 84-72 84-74 66Z','#5fd4ff');path('M36-70H92L74 66C72 80 40 80 20 80Z','#2f9fd6');oval(0,-70,92,24,'#d8f5ff');oval(0,-68,78,18,'#5a3527');box(-22,-86,40,30,'#e8fbff',6);box(14,-80,30,24,'#c3efff',6);eyes(-6,-14,15,{gap:2.6,lid:.35,lidc:'#5fd4ff',look:[-.5,0]});mouth(-6,16,24,{smile:-.6});done();
  if(cf>.6)for(let i=0;i<4;i++)spark(cx-70+i*46,740+18*sin(i*3)-10*frac(s.t+i*.3),7,'#d8f5ff');
  // hộp bút: bút đỏ bật lên
  const nhay=b<=0?0:sin(clamp(b)*PI)*200,px=960,py=720-nhay*.6;if(b<=0){at(960,905,PI/2-.08);but(0,0,.95,{duoiKhan:0,chan:0,shut:1,khan:VANG,bay:.2,san:0,smile:.1,lh:[-60,80],rh:[60,80]});done()}else but(px,py,lerp(.95,1.12,b),{rot:(1-b)*-1.5,shut:b<.6?1:0,look:s.t%2.4<1.2?[0,.5]:[.7,-.2],smile:1,san:b>.9?1:0,rh:b>.9?[74,-70+6*sin(s.t*10)]:[104,20],lh:[-96,60]});
  if(b>0&&b<1)burst(960,880,s.hit('one red pen'),{n:14,r:260,c:['#ffe08a','#ffffff'],size:9});
  // tay bạn
  const v=smooth(s.t/.7);tayBan(470,lerp(1300,1080,v)+6*sin(s.t*1.7),.95,.32,{dang:'mo'});tayBan(1690,lerp(1300,1100,v)+6*sin(s.t*1.7+1),.95,-.3,{dir:-1,dang:cf>.5?'cam':'mo'});
  done()},

'three-billion'(s){const nga=s.on('manuscript',.35,.35),day=clamp((s.t-s.at('manuscript')+.2)/3.1),yy=lerp(1200,470,inOut(day)),[qx,qy]=shake(8*bump(s.t,s.at('three billion')-.1,s.at('three billion')+.1,s.at('three billion')+.4,s.at('three billion')+.9));camera(960-qx,540-qy,1.04);toaSoan({sang:1});denBan(330,880,1.15,1);
  // miệng ống thư khí nén
  path('M820-20H1100L1140 96H780Z','#c98a3a');path('M1000-20H1100L1140 96H1040Z','#8f5a1c');box(764,88,392,30,'#ffd08a',12);
  for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*1.25);if(nga<=0)break;const x=960+(rand(i*3)-.5)*(160+900*q),y=110+(yy-60)*q*q*1.05;if(s.t-s.at('manuscript')+.35<q/1.25)continue;to(x,y,150,rand(i)*6+q*5*(i%2?1:-1),{seed:i,h:1.3})}
  // biển giấy
  const lop=(k,dy)=>{for(let i=0;i<13;i++){const x=i*165-20+40*rand(i+k*9),b=16*sin(s.t*2.4+i*.8+k);to(x,yy+dy+b+90*rand(i*5+k)+150,300,(rand(i*7+k)-.5)*1.5+.05*sin(s.t*2+i),{seed:i+k*3,h:1.3,c:k%2?KEM:'#fbe7c2'})}};lop(1,-70);
  const len=s.on('three billion',.6,.35,outBack);if(len>0)but(960,yy-60-110*len+12*sin(s.t*3),1.15,{rot:.12*sin(s.t*3),chan:0,san:0,look:[.1,-.3],mood:1,smile:-.2,open:.8,lh:[-120,-60+20*sin(s.t*8)],rh:[120,-60-20*sin(s.t*8)]});else if(s.t<s.at('manuscript')+.6)but(960,720,1.12,{look:[0,-1],smile:s.t<s.at('manuscript')?.8:-.2,mood:1,open:s.t>s.at('manuscript')-.1?.5:0});
  lop(2,60);lop(3,200);
  const n=s.on('three billion',.3,.05);if(n>0){const c=floor(3000000*outCubic((s.t-s.at('three billion')+.05)/1))*1000;tag(960,880,enNum(c),{p:n,size:92,b:MUC,r:-.02,pad:40})}
  done()},

'tower'(s){const len=outCubic(s.t/(s.at('fifty metres')+.3)),c2=s.at('Read one'),k2=inOut((s.t-c2+.5)/1.4),top=lerp(900,-1500,len),ngay=s.t>c2+.4?(s.t-c2-.4)*.95:0,sang=.5-.5*cos(ngay*TAU);
  const camY=lerp(lerp(560,top+560,smooth(s.t/2.6)),top-95,k2);const c=(a,b)=>mix(a,b,sang*k2);
  bg(c('#0c5563','#7fd8e8'),c('#12808a','#b9ecec'),c('#ff9d6b','#ffe7b0'));const sy=540-camY;
  stars({n:70,a:(1-sang)*k2+.25});if(k2>0){const a=ngay*TAU-PI/2;sun(960+cos(a+PI*.0)*860,760+sin(a)*620,60);moon(960-cos(a)*860,760-sin(a)*620,50,{c:'#fff2c9'})}
  clouds(6,{y0:180,y1:760,s:1.1,sp:.02,c:c('#ffd0b0','#ffffff'),a:.55});
  g.save();g.translate(0,sy*.45+270);city(1010,{c:'#0f5f6e',n:15,h:380,seed:3,win:'#ffe08a'});g.restore();g.save();g.translate(0,sy*.8+80);city(1000,{c:'#0c4756',n:10,h:430,seed:8,win:'#ffc25e'});g.restore();
  g.save();g.translate(0,sy);
  // tháp giấy: xấp nối xấp, hơi lệch
  const n=ceil2((1010-top)/42);for(let i=0;i<n;i++){const y=1010-(i+1)*42;if(y+sy>1200||y+sy<-120)continue;const w=300+26*rand(i),dx=(rand(i*3)-.5)*26+10*sin(i*.18+s.t*1.2)*clamp(i/40);box(960-w/2+dx,y,w,42,i%7===3?'#e9c98f':'#fff0d2',5);for(let j=1;j<4;j++)box(960-w/2+dx,y+j*10,w,2.5,'#dcb984');box(960+w/2+dx-60,y,60,42,'#7a4a1a22');if(i%9===4)box(960-w/2+dx+30,y+8,46,60,DO,3)}
  box(-200,1008,2400,300,'#0b3a48');box(-200,1008,2400,12,'#2fa7a7');for(let i=0;i<4;i++)tree(200+i*170+(i>1?700:0),1012,.9,{seed:i,c:'#17b59c'});folk(1,770,1010,.42,{look:[.5,-1],open:.6,lh:[-54,-100],rh:[60,-190]});
  // nhà chung cư 16 tầng cạnh tháp, có người ló ra xem
  box(150,-1330,520,2340,'#e4685a',10);box(560,-1330,110,2340,'#b8443f');box(130,-1350,560,34,'#ffb08a',8);line(300,-1350,300,-1470,'#7c1430',8);dot(300,-1476,12,frac(s.t)<.5?'#ff5a5a':'#7c1430');for(let r=0;r<16;r++){const y=-1270+r*142;if(y+sy<-160||y+sy>1200)continue;for(let q=0;q<3;q++){const x=186+q*122,on=rand(r*3+q)<.62;box(x-6,y-6,96,104,'#8f2f3a',6);box(x,y,84,92,on?'#ffe39a':'#6a3a6e',4);if(on&&rand(r*5+q*3)<.5){const f=FOLK[floor(rand(r+q*7)*5)];dot(x+42,y+52+3*sin(s.t*2+r),21,f.hair);dot(x+45,y+58+3*sin(s.t*2+r),17,f.skin);eyes(x+50,y+55+3*sin(s.t*2+r),4,{gap:3,look:[1,-.4]});box(x+18,y+74,48,18,f.top,8)}box(x-10,y+92,104,12,'#ffd0a8',4)}}
  if(s.t<4.8)for(let i=0;i<3;i++){const x=((s.t*150+i*760)%2300)-150,y=-330-i*430;at(x,y,.05*sin(s.t*2+i));if(i%2){oval(0,0,96,38,'#ffd34d');path('M-86-10L-126-44V30Z',DO);box(-34,34,60,22,'#8f3a1a',8);for(let j=0;j<3;j++)dot(-18+j*16,44,5,'#fff')}else{const w=sin(s.t*9+i)*16;path(`M-60 ${-w}Q-26 -26 0 0Q26 -26 60 ${-w}Q28 -8 0 12Q-28 -8 -60 ${-w}`,'#fff')}done()}
  // thước đo
  const mr=smooth((s.t-.8)/.8);if(mr>0){const x=1290;line(x,1008,x,lerp(1008,top,mr),'#fff',7);for(let i=0;i<=50;i++){const y=lerp(1008,-1500,i/50);if(y<lerp(1008,top,mr)-2)break;line(x-(i%10?14:30),y,x,y,'#fff',i%10?4:7)}}
  // người đọc ở ngọn
  const tuoi=smooth((ngay-.4)/4.2);if(k2>.05){const hx=960,hy=top;at(hx,hy,0,1.45);folk(3,0,0,1,{pose:'sit',look:[.5,.6],smile:.1,rh:[70,-70],lh:[30,-58],c:{hair:mix('#24123f','#f4f1ff',tuoi)}});if(tuoi>.05){path(`M-14 ${-146}Q22 ${-120} 50 ${-146}Q${56+8*sin(s.t*3)} ${-90+130*tuoi} ${20+14*sin(s.t*2)} ${-110+250*tuoi}Q-30 ${-60+80*tuoi} -14 -146Z`,'#f4f1ff');curve(4,-142,20,-134,36,-142,'#d5cff0',6)}
      at(66,-76,-.2+.1*sin(s.t*2));to(0,0,86,0,{seed:floor(max(0,ngay)*3),h:1.3});done();done();const fl=frac(ngay*2.6);if(ngay>0)for(let i=0;i<5;i++){const q=frac(fl+i/5);g.save();fade(1-q);to(1090+q*520,top-110-150*sin(q*PI)+q*420,86,q*7+i,{seed:i});g.restore()}}
  g.restore();
  const q=s.on('fifty metres',.4,.15);if(q>0&&k2<.6){g.save();fade(1-k2*1.7);tag(1500,clamp(top+sy+80,150,800),'50 m',{p:q,size:92,b:'#0b3a48',r:0});g.restore()}
  const nam=s.on('and you finish',.4,.1);if(nam>0){const y=round(97*smooth((s.t-s.at('and you finish'))/1.6));at(1440,250,-.03,outBack(nam));box(-215,-70,430,140,'#3a0a1666',26);box(-220,-78,430,140,DO,26);text(-110,-6,String(y),88,{c:'#fff',w:900});text(88,-4,'years',66,{c:'#ffe3e0',w:800});done()}},

'four-keys'(s){const a0=s.at('A C G and T'),ks=[0,.3,.6,1.15],cx=s.at('No spaces'),mv=smooth((s.t-cx+.5)/.7);camera(lerp(960,1010,mv),lerp(600,500,mv),lerp(1.12,1.0,mv));bg('#e07f1f','#ffb63a');rays(960,300,{c:'#fff2b0',a:.16,n:16});for(let i=0;i<8;i++){g.save();fade(.12);oval(rand(i)*W,rand(i+4)*H,160,60,'#fff',.4);g.restore()}
  box(-100,930,2200,300,'#8f3a1a');box(-100,930,2200,18,'#ffcf7a');
  // giấy cuộn
  const go=max(0,(s.t-a0)*7),hang=floor(go/15),pl=min(520,120+go*5.2);box(560,400-pl,800,pl+60,KEM,6);box(1290,400-pl,70,pl+60,'#7a4a1a18');clip(()=>g.rect(560,400-pl,800,pl+10),()=>{const N=floor(go);for(let i=max(0,N-170);i<N;i++){const r=floor(i/15),q=chu4(i*3+5);g.drawImage(chuIn(q,mix(CHM[q],MUC,.35)),592+(i%15)*50,340-(hang-r)*50-(frac(go/15)*0),52,52)}});
  // thân máy
  box(470,360,980,70,'#7c1430',34);box(430,344,60,102,'#2b2350',20);box(1430,344,60,102,'#2b2350',20);dot(1490,395,30,VANG);path('M430 430H1490L1590 900C1594 930 1570 946 1540 946H380C350 946 326 930 330 900Z',DO);path('M1360 430H1490L1590 900C1594 930 1570 946 1540 946H1440C1470 780 1430 560 1360 430Z',DO2);path('M520 450H1400L1420 520H500Z','#7c1430');box(640,466,640,36,'#2b2350',10);for(let i=0;i<14;i++)line(660+i*46,484,960,560,'#ffc9a0',4);
  // cần chữ đập
  const nh=frac(go);line(960,560,960,lerp(480,400,s.t>a0?sin(nh*PI):0),'#ffe0b8',12);
  // bàn phím thường nổ tung, chỉ còn bốn phím
  const no=s.at('only four'),kl=smooth((s.t-no)/.35);for(let r=0;r<4;r++)for(let q=0;q<13;q++){const i=r*13+q,u=max(0,s.t-no-.004*i),x0=560+q*68+r*16,y0=600+r*76,vx=(rand(i)-.5)*1900,vy=-700-700*rand(i+9),x=x0+vx*u,y=y0+vy*u+1500*u*u;if(y>1250||u>2)continue;at(x,y,u*7*(rand(i*3)-.5));oval(3,7,30,26,'#5a0f28');dot(0,0,28,'#2b2350');dot(0,-3,23,KEM);box(-9,-8,18,8,'#9aa4c8',4);done()}
  // bốn phím khổng lồ
  'ACGT'.split('').forEach((c,i)=>{const no2=outBack((s.t-no-.12*i)/.4);if(no2<=0)return;const t0=a0+ks[i],p1=s.t<t0-.05?0:clamp(1-abs(s.t-t0-.08)/.16),dem=s.t>a0+1.6?(chu4(floor(go)*3+5)===c?1-frac(go):0):0,pr=max(p1,dem),x=555+i*270,y=700+34*pr,hi=s.t>t0-.05?1:.0;oval(x,846,112*no2,30,'#5a0f28');box(x-20,740,40,100,'#2b2350');oChu(x,y,218*no2*(.9+.1*hi),c,{sy:1-.06*pr});if(p1>0)shock(x,700,(s.t-t0),{r:230,c:'#fff',w:18,dur:.5})});
  // dấu phẩy, phím cách, tên chương xin vào và bị hất ra
  const u=s.t-cx,d2=s.at('No commas')-cx,d3=s.at('No chapter')-cx;const vat=[[0,()=>{box(-150,-26,300,58,'#cfd6f5',18);box(-150,-32,300,48,'#ffffff',18);eyes(0,-10,14,{gap:3,mood:1,look:[-.6,-.4]})}],[d2,()=>{path('M-30-46C10-70 56-40 44 6C34 48 0 74-34 80C-10 50-4 34-8 22C-40 18-60-22-30-46Z','#7a6cf0');eyes(4,-18,13,{gap:2.3,mood:1,look:[-.6,-.4]})}],[d3,()=>{box(-130,-60,260,120,'#17b59c',14);box(-96,-30,192,18,'#fff',8);box(-60,6,120,14,'#ffffffaa',7);eyes(0,36,11,{gap:3,mood:1,look:[-.6,-.4]})}]];
  vat.forEach(([t0,ve],i)=>{const q=u-t0+.45;if(q<=0||q>1.9)return;const v=clamp(q/.5),b=q-.62,x=b<0?lerp(1960,1560,outCubic(v)):1560+b*900,y=b<0?300-120*sin(v*PI):300-700*b+1500*b*b;at(x,y,b<0?.08*sin(q*20):b*9,1.1);ve();done();if(b>-.12&&b<.2){at(1490,330,-.5+b*2,1);line(0,120,40,0,'#ffe0b8',18);done();burst(1530,300,b+.05,{n:10,r:170,c:['#fff'],size:9,dur:.4})}});
  but(215,790,1.05,{look:s.t>cx?[.9,-.6]:[.8,0],open:s.t<no+1?s.on('only four',.2):.0,mood:s.t<no+1?1:0,smile:s.t>cx?1:.4,rh:s.t>cx?[96,-10+22*sin(s.t*8)]:[104,60]});done()},

'alive'(s){const q=inOut((s.t-s.at('The book is alive')+.4)/1.5),nh=pow(max(0,sin(s.t*TAU*1.15)),4),k=lerp(1,.2,q),cx=lerp(960,960,q),px=770,py=640;
  if(q>0){const ng=0;g.save();const Z=lerp(4.2,1,q);g.translate(960,540);g.scale(Z,Z);g.translate(-lerp(px,960,q),-lerp(py,540,q));phongBenh(0);
    // giường nhìn ngang, cô nằm, đầu bên trái
    box(120,800,1240,60,'#8fa0ee',20);box(90,480,46,460,'#c9d3ff',18);box(1350,620,40,320,'#c9d3ff',18);box(150,740,1180,80,'#eef1ff',30);path('M170 742C170 660 260 640 380 660L420 742Z','#ffffff');path('M170 742C250 720 330 720 420 742Z','#cfd6fa');
    path(`M470 745C480 ${600-6*nh} 640 ${520-10*nh} 800 ${530-10*nh}C980 540 1120 600 1330 640V760H470Z`,'#6d7ff0');path('M980 562C1100 590 1220 610 1330 640V760H900C980 700 1000 620 980 562Z','#4f5fd0');at(385,600,-PI/2+.30);coAy(0,0,.92,{ngu:1,than:0,smile:-.2});done();path('M440 742C450 640 520 600 620 610C600 660 590 700 590 742Z','#8fe3cf');
    // màn hình nhịp tim
    box(520,130,440,260,'#0d1440',22);box(540,150,400,220,'#123a5e',12);g.beginPath();for(let i=0;i<=80;i++){const u=i/80,w=frac(u*2-s.t*1.15),h=w<.12?sin(w/.12*TAU)*70:0;i?g.lineTo(556+u*368,262-h):g.moveTo(556,262-h)}pen('#6bffc0',8);box(720,390,30,120,'#c9d3ff');
    leafy(1760,1120,1.1,-.3,{a:'#1c2a7a',b:'#2c46a8'});g.restore()}
  // guồng máy in: lúc đầu kín khung, sau thu vào lồng ngực
  const R=lerp(1300,190,q)*(1+.03*nh*q),X=lerp(960,960+(px-960)*1+190*0,q),Y=lerp(540,py,q);g.save();if(q>0)glow(X,Y,R*1.5,'#ff5a6e',.7*q*(.6+.4*nh));g.beginPath();g.arc(X,Y,R,0,TAU);g.clip();g.translate(X,Y);g.scale(k,k);g.translate(-960,-540);
  bg('#2a0f45','#5a1650','#8c1f4a');for(let i=0;i<7;i++){box(i*300-40,0,26,H,'#1d0a36');box(0,120+i*150,W,8,'#00000022')}
  const d=s.t*340;const ruloX=[330,760,1190,1620],ph=s.t*4;
  // dải giấy chạy sóng qua các trục
  g.beginPath();g.moveTo(-60,420);ruloX.forEach((x,i)=>{const up=i%2;g.bezierCurveTo(x-215,i?(up?640:420):420,x-190,up?420-30*nh:640+30*nh,x,up?420-30*nh:640+30*nh);g.lineTo(x+10,up?420-30*nh:640+30*nh)});g.bezierCurveTo(1840,420,1840,540,2000,540);pen('#d9bb86',150);pen(KEM,138);
  for(let i=0;i<28;i++){const u=((i*76+d)%2130)-90,f=x=>{for(let j=0;j<3;j++)if(x>=ruloX[j]&&x<ruloX[j+1]){const v=(x-ruloX[j])/430;return lerp(j%2?420:640,j%2?640:420,smooth(v))}return x<330?lerp(420,640,smooth((x+60)/390)):lerp(420,540,smooth((x-1620)/300))};const c=chu4(i*3+floor((i*76+d)/2130)*7);g.drawImage(chuIn(c,mix(CHM[c],MUC,.3)),u-48,f(u)-48,96,96)}
  ruloX.forEach((x,i)=>{const y=i%2?250:810,r=128+10*nh;dot(x+8,y+12,r,'#1d0a36');dot(x,y,r,i%2?'#ff9640':DO);ring(x,y,r-16,'#ffffff44',10);for(let j=0;j<6;j++){const a=j/6*TAU+(i%2?-1:1)*ph;line(x+cos(a)*34,y+sin(a)*34,x+cos(a)*(r-26),y+sin(a)*(r-26),'#ffffff66',14)}dot(x,y,34,VANG);dot(x,y,14,DO3)});
  // bút kéo cần dừng mà không được
  const keo=s.on('cannot stop',.4,.1)*(1-.3*abs(sin(s.t*9)));at(1480,930,0,1);box(-60,20,120,140,'#1d0a36',12);line(0,40,lerp(-10,-120,keo),-170+60*keo,'#c9d3ff',22);dot(lerp(-10,-120,keo),-170+60*keo,30,VANG);done();const hx=1480+lerp(-10,-120,keo),hy=760+60*keo;but(1225,790,1.05,{rot:-.38*keo,look:[.7,-.1],mood:-1,smile:-.6,open:.4*keo,rh:[(hx-1225)*cos(-.38*keo)/1.05*.9,(hy-790)/1.05+80*keo],lh:[(hx-1225)/1.05*.8,(hy-790)/1.05+92*keo]});
  g.restore();if(q>.2){ring(X,Y,R,alpha('#ffd0d8',q),8);}
  if(q>.6)for(let i=0;i<3;i++)ring(X,Y,R+30+150*frac(s.t*1.15+i/3),alpha('#ff8a9a',.5*(1-frac(s.t*1.15+i/3))),7)}
});
const path2l=(p,c,w)=>poly(p,c,w,false);
