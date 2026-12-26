// ===== MỞ: ba giờ sáng, tin nhắn đầu tiên =====
KZ.enter({'ba-cham':{type:'push',dir:'up',len:.55},'tam-ti':{type:'iris',x:960,y:930,len:.7}});
KZ.film({
'ba-gio-sang'(s){const p=s.on('phone lights',.35,.12),n=s.on('every ocean',1.3,.25,inOut),k=lerp(0,1,inOut((s.t-.2)/2.6)),z=lerp(1.62,1,k),h=s.hit('phone lights'),ru=h>0&&h<1.5?sin(h*70)*(1-h/1.5):0;
  khong(BANG.hong,{fx:1500,fy:420,seed:3,dx:s.t*10});camera(lerp(690,960,k),lerp(500,540,k),z,lerp(-.05,0,k));
  trang(1690,150,34,{quang:.7});mayBong(830,'#5b2a86',{seed:3,r:150,sp:3,hi:'#8a4bb0'});
  // máy nằm nghiêng trên gối mây
  const PX=1500,PY=610;if(p>0){glow(PX,PY,820,'#ff8fc0',.75*p);for(let i=0;i<3;i++){const q=frac(h*.9+i/3);if(h<2.6){g.save();fade((1-q)*p*.8);ring(PX,PY,300+q*300,'#ffd0e4',9,-.5,.5);ring(PX,PY,300+q*300,'#ffd0e4',9,PI-.5,PI+.5);g.restore()}}}
  const R=370,X=650+n*26,Y=560,mo=s.on('lights up',.35,-.25);
  // nước nghiêng về phía máy: sóng dâng ở mép phải
  dat(X,Y,R,{nuoc:[-.03,.04+.42*n],rot:lerp(-.2,-.05,n),dem:.75,quang:.35,hat:[0,'#ff9ac8',.95*p],lon:-.45,mx:.05,my:.06,rung:ru?1:0,mat:{ngu:1-mo,lid:.42-.3*n,look:[.95,.05],smile:lerp(.35,.1,mo),brow:.7*mo,browy:mo*1.1,mw:26,open:mo>.5?.22*n:0}});
  if(n>0)for(const[i,u]of[[0,-.62],[1,-.16],[2,.3]]){const L=[150,235,170][i]*n+18*sin(s.t*2.4+i*2);tayNuoc(X+cos(u)*R*.97,Y+sin(u)*R*.97,X+cos(u)*(R+L*.7),Y+sin(u)*(R+40)-90*n,X+cos(u*.7)*(R+90*n+L),Y+sin(u*.7)*(R+L*.5)-40*n,92,[30,40,30][i],{tay:1,seed:i*5,giot:1,c:'#44b0fb'})}
  if(mo<.5)for(let i=0;i<2;i++){const q=frac(s.t*.45+i/2);g.save();fade(sin(q*PI));text(X+170+q*170,Y-225-q*60,'z',44+24*q,{c:'#e9d2ff'});g.restore()}
  dienThoai(PX+ru*7,PY,.62,.24+ru*.02,{sang:p,ve(){if(p>.5)baCham(0,40,24,1)}});
  mayBong(935,'#7a3a9e',{seed:9,r:170,sp:-8,hi:'#b56fd0'});mayBong(1070,'#a4519f',{seed:5,r:150,sp:12,hi:'#e08ac0'});done();vignette(.3)},
'hey'(s){const t1=s.on('one word',.4,.1),h=s.on('Hey',.42,.06),hh=s.hit('Hey'),bui=s.t,k=inOut(s.t/2.4);khong(BANG.hong,{fx:1500,fy:260,seed:9,dx:s.t*16});trang(1560,250,lerp(74,66,s.p),{quang:.8});mayBong(960,'#4a1f7a',{seed:21,r:140,sp:7,hi:'#7a3fa8'});
  camera(960,540,lerp(1.12,1,k),.02);
  // cánh tay nước giơ máy, Trái Đất nhìn qua vai ở góc phải dưới
  dienThoai(690,590,1.12,-.1+.015*sin(s.t*1.3),{km:'384,400 km',mang:1-seg(s.t,1.1,1.9),ve(){g.save();g.translate(0,lerp(-900,0,outCubic((s.t-.1)/2.2)));for(let i=0;i<7;i++){box(-70,-900+i*190,140,8,'#ffffff33',4)}g.restore();if(t1>0&&hh<0){box(-196,-40,200,92,'#fff2f8',46);baCham(-96,14,13,t1,'#a03c9e')}bong(-40,26,'Hey.',{p:h,size:92})}});
  for(let i=0;i<14;i++){const q=(s.t-1.1)/1.1;if(q>0&&q<1){g.save();fade((1-q)*.8);dot(480+i*18+q*(rand(i)-.5)*500,180+rand(i+4)*160+q*140,14*(1-q)+4,'#e7d5f5');g.restore()}}
  tayNuoc(1560,1230,1290,1160,968,800,150,60,{nam:1,seed:2});
  const R=560;dat(1560,1290,R,{nuoc:[-2.4,.05],hat:[-2.5,'#ff9ac8',.9],dem:.7,quang:.3,lon:1.9,may:.6,rung:hh>0&&hh<.6?1:0});
  if(hh>0&&hh<.7){const q=hh/.7;g.save();fade(1-q);for(let i=0;i<9;i++){const a=i/9*TAU;line(650+cos(a)*(230+130*q),618+sin(a)*(170+110*q),650+cos(a)*(260+190*q),618+sin(a)*(200+150*q),'#ffffff',8)}g.restore()}done();vignette(.28)},
'ba-cham'(s){const a=s.on('dots appear',.35),b=s.off('They stop',.25),c=s.on('start again',.35),d=s.on('can I come back',.5,.1),dh=s.hit('can I come back'),q=a*b+c*(1-d);const[sx,sy]=dh>0&&dh<.5?shake(22*(1-dh/.5)):[0,0];
  bg('#3a1470','#8a2f9c','#ff86b0');camera(960+sx,lerp(520,540,s.p)+sy,lerp(1.08,1,smooth(s.p)));for(let i=6;i>0;i--){g.save();fade(.13);dot(960,330,i*190+20*sin(s.t+i),'#ffd0ea');g.restore()}stars({n:90,seed:14});
  mayBong(760,'#c95aa8',{seed:30,r:150,sp:5,hi:'#ff9cc4'});
  for(let i=0;i<3;i++){const X=960+(i-1)*330,Y=330-70*max(0,sin(s.t*6-i*.9))*q+(1-q)*20,r=112*outBack(q);if(r>2){trang(X,Y,r,{mat:null,quang:.3,toi:.4,ro:.6,rot:i*2+s.t*.3})}else ring(X,Y,40,'#ffffff44',6)}
  // Trái Đất bé ngước lên, tay nước cắn móng
  mayBong(900,'#6a2a92',{seed:11,r:150,sp:-6,hi:'#9a4cb8'});const E=[960,890+6*sin(s.t*2)],R=175,lo=max(q,d);
  dat(E[0],E[1]+(dh>0?14*bump(dh,0,.12,.2,.5):0),R,{nuoc:[-PI/2,.05+.3*d],hat:[-PI/2,'#ffd0ea',.8],mat:{look:[.15*sin(s.t*1.8),-1],brow:.9,browy:.9+.4*d,open:d>.5?.55:q>.5?.12:.0,smile:-.15,lid:.02,mw:22}});
  for(const D of[-1,1])tayNuoc(E[0]+D*R*.86,E[1]+R*.35,E[0]+D*R*1.45,E[1]+R*.75,E[0]+D*R*lerp(.5,.98,d),E[1]+R*lerp(.72,-.35,d),34,18,{seed:D*3,giot:.4});
  mayBong(1090,'#4a1a78',{seed:41,r:140,sp:10,hi:'#7a38a4'});if(d>0)bong(960,lerp(-200,330,outBack(clamp(dh+.1,0,.5)/.5)),'Can I come back?',{size:138,p:1,ben:1,r:-.025+.01*sin(s.t*2)});done();vignette(.22)},
'tam-ti'(s){const e=s.on('You are the Earth',.9,.3,inOut),n=s.on('Eight billion',1.2,.3),x=s.on('the only ex',.6,.35),z=lerp(1.5,1,inOut(s.t/3.4)),q=s.on('and this is',1.3,.2,inOut);
  khong(['#1a0f4a','#3c1c78','#a8408f','#ffa8b8'],{fx:1380,fy:330,seed:6});camera(lerp(820,960,e)+q*90,lerp(610,540,e)-q*40,z+q*.12);
  const MX=1400,MY=300;trang(MX,MY+8*sin(s.t*1.5),126+14*x,{khan:{huong:.3+.1*sin(s.t),bay:.25,dai:1.1},toi:.3,quang:.85,mat:{look:[-.8,.75],smile:.9*x+.25,lid:.42,brow:-.1,blush:.9}});if(x>0)tayBac(MX-116,MY+50,MX-200,MY-60+34*sin(s.t*9)*x,26,{bend:-1});
  // hành tinh cong, trên lưng là thành phố tí hon
  const C=[960,2360],R=1660;glow(C[0],C[1],R*1.12,'#ff9ad0',.55);dot(C[0],C[1],R+12,'#ffb6dc');dot(C[0],C[1],R,'#2f49b0');clip(()=>g.arc(C[0],C[1],R,0,TAU),()=>{at(C[0],C[1],s.t*.006);for(let i=0;i<9;i++){const a=-PI/2-.62+i*.155,q=R*(.965-.05*rand(i));at(cos(a)*q,sin(a)*q,a+PI/2);blob(0,0,150+70*rand(i),'#3f7a92',{seed:i,t:0,amp:.2,sy:.42});blob(-6,-12,140+66*rand(i),'#55a08e',{seed:i,t:0,amp:.2,sy:.4});for(let j=0;j<16;j++)dot((rand(i*9+j)-.5)*230,(rand(i*5+j)-.5)*74,3+3*rand(j),'#ffd873');done()}done();dot(C[0],C[1]+60,R*.99,'#1a1a6a55')});
  const D=(a,ve)=>{at(C[0]+cos(a-PI/2)*R,C[1]+sin(a-PI/2)*R,a);ve();done()};
  for(let i=0;i<26;i++){const a=-.6+i*.048;D(a,()=>{const h=40+110*rand(i+3)*(1-abs(i-12)/22),w=46+20*rand(i);box(-w/2,-h,w,h+20,i%2?'#5a2f8e':'#48257a',4);for(let r=0;r<h/26-1;r++)for(let q=0;q<2;q++)if(rand(i*5+r*3+q)<.66)box(-w/2+9+q*20,-h+12+r*26,11,13,'#ffd873',2)})}
  const LA=[-.5,-.43,-.355,-.27,-.2,-.13,-.055,.02,.095,.165,.245,.32,.39,.47];LA.forEach((a,i)=>{const k=outBack(clamp(n*2.2-i%7*.17));if(k<=0)return;D(a+.012*sin(i*3),()=>folk(i,0,10+(1-k)*120,(.56+.1*rand(i))*k,{dir:a>.2?-1:1,look:[a>.2?-.5:.7,-.9],smile:.3+.5*rand(i),mood:.3,bun:i%3===0,rh:i%4===1?[70,-190+10*sin(s.t*8+i)]:undefined}))});
  leafy(60,1130,1.2,.4,{a:'#2a1258',b:'#5a2a8a'});leafy(1900,1150,1.1,-.5,{a:'#2a1258',b:'#5a2a8a'});done();vignette(.26)}
});
