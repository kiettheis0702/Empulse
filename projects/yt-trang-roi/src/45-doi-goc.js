// ===== NĂM CẢNH ĐỔI GÓC MÁY (góp ý lượt 1): va-cham thêm pha sau, moi-thang lệch tâm, keo-dan / dep-qua / mot-nua mỗi cảnh một góc =====
// lưng Mặt Trăng: không mặt, có khăn, dùng làm tiền cảnh khi nhìn qua vai nó
function lungTrang(x,y,R,o={}){const {huong=.4,bay=.4,dai=1.2,rot=0,ang=-1.2}=o;trang(x,y,R,{khan:{huong,bay,dai},rot,quang:.35,toi:.8,ang,ro:1})}
KZ.film({
'va-cham'(s){const h=s.hit('slow down')+.1,k=clamp(s.t/max(.4,s.at('slow down')-.1)),b=h>0,E=[760,650],R=330,U=-.62;const sh=b?46*exp(-h*1.7):6*k,[sx,sy]=shake(sh),k2=inOut((h-.75)/1.25),hs=max(0,h-.75);
  khong(['#3a0a2a','#7a1a3a','#e0503a','#ffd070'],{fx:1010,fy:440,seed:12,chom:0});camera(lerp(960,E[0]+60,k2)+sx,lerp(540,E[1]-40,k2)+sy,(lerp(1.05,1.0,k)+(b?.12*exp(-h*2.2):0))*lerp(1,.62,k2),b?.03*exp(-h)*sin(h*30)+.16*k2:0);
  if(!b){const d=lerp(560,1,pow(k,2.2)),tx=E[0]+cos(U)*(R+205+d),ty=E[1]+sin(U)*(R+205+d),ep=smooth((k-.86)/.14);speedLines({n:26,c:'#ffd9a0',a:.5,sp:3,ang:PI+U,t:s.t});datTre(E[0],E[1],R,{rot:.3,nong:.8,ang:U,mx:.18,my:-.12,mat:{look:[.9,-.7],open:.6*k,brow:1,browy:1.3,smile:-.1,gap:37,r:21}});for(let i=0;i<8;i++){g.save();fade(.16);dot(tx+cos(U)*i*70,ty+sin(U)*i*70,205*(1-i*.06),'#c79aff');g.restore()}theia(tx,ty,205,{rot:-.1,sx:1-.1*ep,mat:{look:[-.9,.6],brow:-1,smile:-.2,lid:.2}})}
  else{const q=outCubic(h/2.2),P=[E[0]+cos(U)*R*.9,E[1]+sin(U)*R*.9];rays(P[0],P[1],{n:18,a:.3*exp(-h*.8),c:'#fff0b0',sp:.06});
    for(let i=0;i<3;i++){const u=h-i*.16;if(u>0){g.save();fade(clamp(1.1-u*.62));ring(P[0],P[1],1250*outCubic(u/1.9)+20,['#ffffff','#ffd35e','#ff7a3d'][i],70*(1-outCubic(u/1.9))+6);g.restore()}}
    // pha 2: chất lỏng văng ra bị kéo cong lại thành những dải ôm quanh hành tinh. Nửa sau vẽ trước, nửa trước vẽ sau
    const dai=nua=>{if(k2<=0)return;for(let i=0;i<6;i++){const rr=R*(1.45+i*.3),n=44,L=TAU*(.30+.62*k2)*(1-.05*i),a0=U-.2+i*.16+hs*(1.5-.16*i);let P0=null;for(let j=0;j<=n;j++){const u=j/n,a=a0+L*(u-.12),r=lerp(R*.95,rr,smooth(u*3.2)),x=E[0]+cos(a)*r,y=E[1]+sin(a)*r*lerp(1,.52,k2),tr=sin(a)>0;if(P0&&tr===!!nua){g.save();fade(k2*(.35+.6*u));line(P0[0],P0[1],x,y,['#ffd35e','#ff8a2e','#e8432f','#ffb03d','#a82a4a','#ff7a5a'][i],lerp(46,9,u)*(1-.09*i));g.restore()}P0=[x,y]}}};dai(0);
    // cột vật chất văng hình hoa, tan đi khi các dải hình thành
    if(k2<1)for(let i=0;i<13;i++){const a=U+(i-6)*.23+.1*sin(i*4)+k2*.7,L=(430+420*rand(i+3))*q*(1-.045*abs(i-6))*(1-.55*k2);g.save();fade(1-k2);g.beginPath();const x=P[0]+cos(a)*L,y=P[1]+sin(a)*L+120*h*h*.12;g.moveTo(P[0]+sin(a)*90,P[1]-cos(a)*90);g.quadraticCurveTo(P[0]+cos(a)*L*.5+sin(a)*60,P[1]+sin(a)*L*.5-cos(a)*60,x,y);g.quadraticCurveTo(P[0]+cos(a)*L*.5-sin(a)*60,P[1]+sin(a)*L*.5+cos(a)*60,P[0]-sin(a)*90,P[1]+cos(a)*90);fill(['#ff7a2e','#ffb03d','#e8432f'][i%3]);dot(x,y,(26+30*rand(i))*(1-.25*q),['#ffd35e','#ff8a2e','#8a2a4a'][i%3]);g.restore()}
    datTre(E[0],E[1],R*(1+.06*exp(-h*3)*sin(h*26)),{rot:.3+h*.12,nong:1,ang:U,sx:1-.05*exp(-h*2)+.05*k2*sin(h*7),sy:1-.05*k2*sin(h*7),mx:-.12,my:.1,mat:{shut:k2>.45?0:1,look:[.6*cos(h*8),.6*sin(h*8)],brow:1,open:.5*exp(-h)+.32*k2,smile:-.6,browy:-.2+.9*k2,gap:37,r:21}});
    glow(P[0],P[1],420,'#fff2b0',.95*exp(-h*.9)+.2);dot(P[0],P[1],lerp(250,170,q)*(1-.62*k2),'#ffe79a');dot(P[0]+10,P[1]-6,lerp(190,110,q)*(1-.62*k2),'#fffbe0');dai(1);
    for(let i=0;i<70;i++){const a0=U+(rand(i+2)-.5)*2.7,L=(300+1000*rand(i+9))*q,a=a0+k2*(1.2+2*rand(i))+hs*.5,r=lerp(R*.9+L*.6,R*(1.4+1.7*rand(i+9)),k2),x=lerp(P[0]+cos(a0)*L,E[0]+cos(a)*r,k2),y=lerp(P[1]+sin(a0)*L,E[1]+sin(a)*r*.6,k2);dot(x,y,(7+24*rand(i+5))*(1-.35*q),i%3?'#ff9a3d':i%2?'#7a2a5e':'#ffe08a')}}
  done();if(b&&h<.12)dim(1-h/.12,'#fff8e0');vignette(.2)},
'moi-thang'(s){const a0=2.55,w=.92,th=a0+s.t*w,ec=.34,A=745,ti=.5,F=[520,600],rq=PI-.1;const pt=u=>{const r=A*(1-ec*ec)/(1+ec*cos(u)),x=r*cos(u),y=r*sin(u)*ti;return[F[0]+x*cos(rq)-y*sin(rq),F[1]+x*sin(rq)+y*cos(rq),r]};
  const[mx,my,mr]=pt(th),gan=smooth((A*1.05-mr)/(A*.4)),mn=s.on('It does not mean',.9,.35,inOut);khong(BANG.ngoc,{fx:1500,fy:240,seed:61,lua:0});camera(lerp(lerp(900,960,s.p),mx+150,mn),lerp(560,my-60,mn),lerp(lerp(1.06,1,s.p),1.9,mn),lerp(-.05,.02,s.p));
  // lưới phẳng quỹ đạo nhìn chéo từ trên
  g.save();fade(.22);for(let i=1;i<8;i++){g.beginPath();g.ellipse(F[0],F[1],i*190,i*190*ti,-.1,0,TAU);pen('#8af0cf',3)}for(let i=0;i<12;i++){const u=i/12*TAU;line(F[0],F[1],F[0]+cos(u)*1700,F[1]+sin(u)*1700*ti,'#8af0cf',2)}g.restore();
  g.beginPath();for(let i=0;i<=80;i++){const p=pt(i/80*TAU);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}pen('#0a3a4a',20);g.save();g.setLineDash([22,18]);pen('#d9fff0',7);g.restore();for(let i=0;i<16;i++){const p=pt(th-i*.06);g.save();fade(.5*(1-i/16));dot(p[0],p[1],20*(1-i/18),'#eafff6');g.restore()}
  const sau=my<F[1],ve=()=>trang(mx,my,lerp(62,104,smooth((my-300)/600)),{khan:{huong:PI+.2,bay:.8,dai:1.6},quang:.6,mat:{shut:mn>.6?0:1,look:mn>.6?[clamp((F[0]-mx)/300,-1,1)*bump(s.hit('It does not mean'),.6,.8,1.5,1.8),.1]:[0,0],smile:.2,lid:.4,r:20,gap:36,open:0}});if(sau)ve();
  const L=[clamp((mx-F[0])/330,-1,1),clamp((my-F[1])/260,-1,1)];dat(F[0],F[1],248,{nuoc:[atan2(my-F[1],mx-F[0]),.05+.13*gan],lon:s.t*.5,xu:1-gan,mat:{look:L,smile:lerp(-.35,.95,gan),browy:lerp(-.2,1,gan),brow:lerp(.9,.1,gan),blush:.3+.7*gan,lid:lerp(.3,0,gan),r:21,gap:37,open:gan>.75?.25:0}});if(!sau)ve();
  for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade(sin(q*PI)*.9);const x=mx+60+q*90+14*sin(q*9),y=my-60-q*110;dot(x,y,10,'#eafff6');line(x+9,y,x+9,y-36,'#eafff6',5);curve(x+9,y-36,x+24,y-32,x+24,y-18,'#eafff6',5);g.restore()}
  done();vignette(.32)},
// nhìn qua vai Mặt Trăng xuống Trái Đất: trục kéo thẳng đứng
'keo-dan'(s){const mt=s.on('near side',.6,.2),mf=s.on('far side',.6,.2),b=s.on('oceans stretch',1.6,.1,elastic),t1=s.on('toward it',.5,.1),t2=s.on('a little away',.5,.1),k0=inOut((s.t-s.at('near side')+.6)/1.3),kc=inOut((s.t-s.at('oceans stretch')+.5)/1.4);khong(BANG.hong,{fx:1240,fy:420,seed:71,dx:s.t*10});
  const X=1170,Y=430,R=236,a=PI/2+.5,e=.03+.42*clamp(b,0,1.15),ux=cos(a),uy=sin(a);
  // pha 1: cận bàn tay nước ở mép gần; pha 2: rộng, lưng Mặt Trăng vào khung; pha 3: nước giãn
  camera(lerp(1010,960,k0),lerp(640,lerp(560,540,kc),k0),lerp(2.0,1,k0),lerp(-.05,0,k0));
  dat(X,Y,R,{nuoc:[a,e],lon:-.6+s.t*.03,mx:-.1,my:.06,quang:.5,mat:{look:[-.5,.85],browy:.9*b,brow:.5,open:clamp(b)*.32,smile:.2,lid:.05}});
  if(b<.6)for(const i of[-1,1]){const n=1-clamp(b*1.7),px=X+ux*R*.95-uy*i*78,py=Y+uy*R*.95+ux*i*78;tayNuoc(px,py,px+ux*60,py+uy*60,px+ux*(130+18*sin(s.t*3+i))*n,py+uy*(130+14*sin(s.t*2.4+i))*n,40,21,{seed:i+3,giot:.6})}
  const mt2=(x,y,L,k,c,w)=>{if(k<=0)return;const l=L*outBack(k);arrow(x,y,x+ux*l+ux*w*.9,y+uy*l+uy*w*.9,'#2a0c4e',w*1.55);arrow(x,y,x+ux*l,y+uy*l,c,w)};
  for(const d of[-1,0,1]){mt2(X+ux*R*.78-uy*d*112,Y+uy*R*.78+ux*d*112,215+14*sin(s.t*3+d),mt,'#ffd35e',22);mt2(X-ux*R*1.02-uy*d*104,Y-uy*R*1.02+ux*d*104,84+6*sin(s.t*3+d),mf,'#ff9cc0',12)}
  const P=(D,k)=>{if(k<=0)return;const q=R*(1.035+e*(D>0?1:.75));at(X+ux*q*D,Y+uy*q*D,a+D*PI/2,outBack(k));thuyen(0,4,.4,{rot:.09*sin(s.t*3)});done()};P(1,t1);P(-1,t2);
  lungTrang(330,1010+12*sin(s.t),440,{huong:-.8,bay:1,dai:1.75,ang:-.7,rot:.1});done();mayBong(1130,'#5b1f86',{seed:19,r:120,sp:7,hi:'#a24cb4'});vignette(.28)},
// qua vai Mặt Trăng rồi lao vào cận mặt Trái Đất
'dep-qua'(s){const n=s.on('A new message',.5,.1),b=s.on('You look nice',.55,.12),h=s.hit('You look nice'),z=s.on('A new message',.9,.1,inOut),kd=s.on('Three hundred',1.3,.05,x=>x);khong(BANG.hong,{fx:1300,fy:420,seed:111,dx:s.t*14});
  const X=1290,Y=600,R=250;camera(lerp(960,1300,z),lerp(540,555,z),lerp(1,1.95,z)+.03*s.p,lerp(0,-.03,z));
  if(b>0)for(let i=0;i<4;i++){const rr=R*(1.17+i*.075)+6*sin(s.t*2+i);g.save();fade(b*(.8-.13*i));ring(X,Y,rr,['#ff8fc0','#ffb0d8','#9af5cf','#8fe0ff'][i],18-2*i,-2.9,-2.9+(2.6-.12*i)*b);g.restore()}
  dat(X,Y,R,{lon:-.5+s.t*.02,nuoc:[PI-.3,.07+.05*b],mx:-.05,my:.02,xu:1.4*(1-b),rung:h>0&&h<.5?1:0,quang:.5,mat:{look:h>1?[.3,.75]:[-.95,.15],blush:.6+1.2*b,smile:lerp(.2,.95,b),open:h>0&&h<.9?.4:0,browy:.4+.9*b,brow:.3*b,lid:h>1?.18:0}});
  // hai tay nước vuốt lại mây
  if(b>0){const w=s.t*7;tayNuoc(X+R*.8,Y+R*.62,X+R*1.5,Y-R*.1,X+R*.5+9*sin(w),Y-R*.92+7*cos(w),34,20,{seed:3,giot:.5});tayNuoc(X-R*.84,Y+R*.6,X-R*1.5,Y-R*.1,X-R*.55+9*sin(w+2),Y-R*.88+7*cos(w+2),34,20,{seed:6,giot:.5})}
  const near=s.on('Three hundred',1.4,.05,inOut);lungTrang(lerp(180,380,near)-520*z,lerp(1000,900,near)+130*z,lerp(300,400,near),{huong:-.95,bay:1,dai:1.35,ang:-.6,rot:-.12});done();
  if(z<1){g.save();fade(1-z*2);if(kd<.62)kmTag('384,000 km',760,250-90*max(0,kd-.45),1-smooth((kd-.45)/.17),{size:92});else kmTag('300,000 km',760,250,outBack((kd-.62)/.3)*.999,{size:92,b:'#c2264f'});g.restore()}
  if(b>0)bong(500,250,'You look nice tonight',{p:b,size:70,ben:-1,r:-.03});else if(n>0){const q=n;box(330,190,250*q,110,'#fff2f8',55);baCham(455,256,17,n,'#c2458f')}mayBong(1130,'#5b1f86',{seed:27,r:110,sp:9,hi:'#a24cb4'});vignette(.26)},
// đứng trên lưng Trái Đất nhìn lên: cả một quả đồi nước mọc về phía Mặt Trăng
'mot-nua'(s){const z=s.on('Half the',1.7,.15,inOut),e=s.on('Eight times',1.1,.15,elastic),h=s.hit('Eight times')+.1,[sx,sy]=h>0&&h<.6?shake(18*(1-h/.6)):[0,0],gz=smooth(h/1.6);khong(BANG.lam,{fx:640,fy:300,seed:121,dx:s.t*16});
  camera(960+sx,lerp(500,540,z)+sy+20*gz,lerp(1.08,1,z)*lerp(1,.93,gz),lerp(.03,-.02,s.p));const mx=lerp(980,640,z),my=lerp(150,330,z),r=lerp(100,204,z);
  for(let i=1;i<9;i++){const q=max(0,z-i*.05);g.save();fade(.12*(1-i/9)*(z<1?1:max(0,1-(s.t-2)*.6)));dot(lerp(980,640,q),lerp(150,330,q),lerp(100,204,q),'#e9e4ff');g.restore()}
  g.save();fade(.35*z);ring(mx,my,102,'#ffffff',5);g.restore();trang(mx,my,r,{khan:{huong:-.3,bay:.7,dai:1.6},quang:.7,ang:-1.2,rot:.05,mat:{look:[.35,.95],lid:.34,smile:.75,brow:-.3}});
  // lưng Trái Đất, nước dâng thành đồi nghiêng về phía trăng
  const C=[1180,2290],Q=1500,dy=(a,H)=>H*exp(-pow((a+1.93)/.2,2)),mat=(H,o,n=90)=>{g.beginPath();g.moveTo(-400,1700);for(let i=0;i<=n;i++){const a=-2.75+i/n*2.4,rr=Q+o+dy(a,H)+5*sin(a*60+s.t*3);g.lineTo(C[0]+cos(a)*rr,C[1]+sin(a)*rr)}g.lineTo(2500,1700);g.closePath()};const H=40+245*clamp(e,0,1.15);
  mat(H,34);fill('#8fe0ff88');mat(H,0);fill(vgrad(500,1300,'#52baf8','#2187e6','#123f9c'));g.save();mat(H,0);g.clip();for(let k=1;k<7;k++){g.save();fade(.35);mat(H*(1-k*.11),-k*58);pen('#c8f0ff',5);g.restore()}
  // đất liền và mây nằm dưới lớp nước, dọc sườn phải
  smoothPts(blobPts(1560,1010,210,{n:12,amp:.22,seed:6,t:0,sy:.42}));fill('#3aa57c');smoothPts(blobPts(1552,998,205,{n:12,amp:.22,seed:6,t:0,sy:.4}));fill('#4cc987');g.restore();
  for(const[a,k]of[[-1.93,.7]]){const rr=Q+dy(a,H)+4,q=.0,t=Math.atan((dy(a+.01,H)-dy(a-.01,H))/(.02*Q));at(C[0]+cos(a)*rr,C[1]+sin(a)*rr,a+PI/2-t+.05*sin(s.t*2+a));thuyen(0,4,k,{});done()}
  for(const[X,Y,k]of[[1560,835,.7],[1860,960,.55]])cloud(X+s.t*6,Y,k,'#ffffff');
  kmTag('192,000 km',1420,250,s.on('A hundred and ninety',.45,.1),{size:92});if(e>0){at(1240,600,-.05,outBack(clamp((h)/.4)));text(0,0,'×8',250,{w:900,outline:26,oc:'#0c2a63'});done()}done();vignette(.28)}
});
