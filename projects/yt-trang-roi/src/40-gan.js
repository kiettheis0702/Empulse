// ===== D. 300.000 km, MỘT NỬA, và MỘT PHẦN BA =====
KZ.enter({'dep-qua':{type:'fade',len:.4,c:'#2a0c4e'},'lap-phuong':{type:'zoom',x:960,y:760,len:.8},'nho-bien':{type:'push',dir:'up',len:.55},'thuyen-pho':{type:'wipe',dir:'left',len:.6},'thang-ngan':{type:'iris',x:760,y:560,len:.7},'mot-phan-ba':{type:'wipe',dir:'up',len:.7}});
// khối nước lập phương nhìn chéo; (i,j,k) ô lưới, cạnh a
function khoiNuoc(cx,cy,a,i,j,k,p,o={}){if(p<=0)return;const u=outBack(p),x=cx+(i-j)*a*.866,y=cy+(i+j)*a*.5-k*a-(1-u)*220,h=a*.965,v=o.t||T;g.save();fade(p*3);const w=6*sin(v*3+i+j*2);
  poly([[x,y-h],[x+h*.866,y-h*.5],[x,y],[x-h*.866,y-h*.5]],'#a9f0ff');poly([[x-h*.866,y-h*.5],[x,y],[x,y+h],[x-h*.866,y+h*.5]],'#38a8f0');poly([[x+h*.866,y-h*.5],[x,y],[x,y+h],[x+h*.866,y+h*.5]],'#1b78cf');
  curve(x-h*.55,y-h*.5,x,y-h*.62+w,x+h*.55,y-h*.5,'#ffffff',6);g.beginPath();g.moveTo(x,y);g.lineTo(x,y+h);g.moveTo(x-h*.866,y-h*.5);g.lineTo(x,y);g.lineTo(x+h*.866,y-h*.5);pen('#dffaff',5);dot(x-h*.45,y+h*.12,7,'#a9ecff');dot(x-h*.3,y+h*.42,11,'#a9ecff');dot(x+h*.5,y+h*.3,8,'#6fc3f5');g.restore()}
KZ.film({
'quan-ca-phe'(s){const d=s.on('the tide is twice',1.6,.2,inOut),c=s.on('the first row',.8,.2),y=lerp(985,800,d)+8*sin(s.t*2);bg('#1c1048');box(-300,-300,2600,1300,vgrad(-50,820,'#1a1148','#4b2380','#d0609c'));stars({n:90,seed:15});camera(lerp(880,1000,s.p),lerp(470,540,s.on('In the bay',1,.4,inOut)),lerp(1.16,1.02,s.on('In the bay',1,.4,inOut)));
  const M=[1330,300];trang(M[0],M[1],190,{quang:.9,toi:.2});for(let i=0;i<4;i++){g.save();fade(.1);dot(M[0],M[1],280+i*110,'#ffe0f0');g.restore()}hills(700,'#3d2470',{amp:40,seed:3,n:7,base:1300});
  // mặt biển xa và vệt trăng
  water(735,vgrad(735,1100,'#4f6ad0','#2c3f9c','#1c2a78'),{amp:6,line:'#b9c8ff'});for(let i=0;i<9;i++){const w=(300-18*i)*(.6+.4*sin(s.t*2+i*1.7));box(M[0]-w/2+16*sin(s.t+i),750+i*17,w,8,'#ffe9f6bb',4)}thuyen(905,770+6*sin(s.t*1.5),.5,{den:1});
  // sàn quán: cột, mái sọc, dây đèn
  box(-300,900,2600,500,'#6b3a5e');for(let i=0;i<24;i++)box(-260+i*108,900,5,300,'#50294a');for(let i=0;i<15;i++)path(`M${-180+i*150} -60h150v120q-75 80-150 0Z`,i%2?'#fff0e2':'#ff5f7a');for(const X of[90,1830]){box(X,-60,46,1100,'#8a4a68',6);box(X,-60,14,1100,'#b56a80',6)}
  for(let k=0;k<2;k++){curve(100+k*870,150,540+k*870,300,970+k*870,150,'#2a1040',5);for(let i=1;i<8;i++){const p=quad([100+k*870,150],[540+k*870,300],[970+k*870,150],i/8);glow(p[0],p[1]+20,54,'#ffd35e',.6);dot(p[0],p[1]+20,13,i%2?'#ffe9a0':'#ffb0c8')}}
  const ghe=(x,yy,r,c)=>{at(x,yy,r);box(-46,-74,92,16,c,7);line(-38,-60,-44,20,c,11);line(38,-60,44,20,c,11);line(-42,-74,-52,-170,c,12);line(30,-74,24,-170,c,12);for(const h of[-160,-126])box(-54,h,82,15,c,6);done()};const ban=(x,yy,r)=>{at(x,yy,r);line(0,20,0,-104,'#fff0e2',12);box(-40,12,80,12,'#fff0e2',5);box(-88,-116,176,18,'#fff0e2',8);path('M-20-116v-34h36v34Z','#ff8fb0');dot(24,-134,10,'#ff8fb0');dot(-2,-160,9,'#ffd35e');done()};
  // người phục vụ lội nước, giơ khay
  const wx=lerp(1680,1400,s.p);
  folk(2,300,935,1.12,{pose:'stand',look:[.6,c*.4],mood:c*.6,open:c*.3,smile:.4,rh:[66,-160+6*sin(s.t*2)],hold(){path('M-16-34h32l-5 34h-22Z','#fff0e2')}});
  g.save();g.translate(0,0);folk(1,wx,955,1.22,{pose:'walk',dir:-1,sp:.55,look:[.4,.3],smile:.4,mood:.5,c:{top:'#fff0e2',leg:'#2a1a5e'},rh:[112,-128],hold(){g.translate(26,0);box(-62,-12,124,12,'#ffd35e',6);path('M-40-14h30v-26h-30Z','#ffffff');path('M10-14h30v-34h-30Z','#ff8fb0')}});g.restore();
  const X0=(i,x)=>x+c*(60+90*i)*sin(s.t*.5+i)+c*30*max(0,i),up=(yB)=>min(yB,y+70);
  ban(560,up(948),c*.12*sin(s.t*1.8));ghe(X0(1,740),up(956)+6*sin(s.t*2),c*.35*sin(s.t*1.4+1),'#ffc53d');ghe(X0(0,486),up(960)+6*sin(s.t*2.3),-c*.3*sin(s.t*1.2),'#ff6a7f');ban(1010,up(952)+4*sin(s.t),-.1*c*sin(s.t*1.6));ghe(X0(2,1130),up(966),c*.4*sin(s.t*1.3+2),'#4fc9b8');
  // nước tràn sàn
  g.save();fade(.78);water(y+44,vgrad(y,1100,'#4a63cc','#2a3a98','#1a2470'),{amp:11,line:'#cfe0ff',t:s.t*1.4});g.restore();
  if(c>0){at(lerp(1560,1720,c)+20*sin(s.t),y+62+8*sin(s.t*2),.15*sin(s.t*1.4),c);for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,-60);g.arc(0,-6,150,PI+i*PI/6,PI+(i+1)*PI/6);g.closePath();fill(i%2?'#fff0e2':'#ff5f7a')}line(0,-150,0,-176,'#fff0e2',9);done();fish(lerp(1500,900,frac(s.t*.12)),y+170,.9,{dir:-1});fish(lerp(300,900,frac(s.t*.1+.3)),y+210,.7,{c:'#7fe0c2',f:'#ffd35e'})}done();vignette(.28)},
'lap-phuong'(s){const h2=s.on('twice as close',.7,.1,inOut),k1=s.on('It doubles',.5,.12,x=>x),k2=s.on('and doubles',.5,.12,x=>x),k3=s.on('and doubles again',.5,.12,x=>x),n=k3>0?8:k2>0?4:k1>0?2:1,ld=[k1,k2,k3].reduce((a,b)=>a+outBack(b),0);
  bg('#0a5a72','#0f8a92','#4fd0b8');camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(s.t/2)));
  // mặt biển nhìn chéo: gợn vảy
  for(let r=0;r<13;r++)for(let i=0;i<15;i++){const x=-100+i*150+(r%2)*75+12*sin(s.t+r),y=40+r*88;g.save();fade(.22+.12*sin(s.t*1.6+i+r*2));curve(x-34,y,x,y-20,x+34,y,'#b8fff0',6);g.restore()}
  // bè gỗ chìm dần
  const cx=900,cy=640+ld*26+6*sin(s.t*1.8),a=128,ch=smooth(ld/3);softShadow(cx,cy+210,560,150,.35);
  at(cx,cy+88);for(let i=0;i<7;i++){const u=-3+i,X=u*76*.866*1.55,Y=u*76*.5*1.55;poly([[X-430*.866,Y+430*.5-0],[X-430*.866+70,Y+430*.5+40],[X+430*.866+70,Y-430*.5+40],[X+430*.866,Y-430*.5]],i%2?'#d99a5c':'#c2824a');poly([[X-430*.866,Y+430*.5],[X-430*.866+70,Y+430*.5+40],[X-430*.866+70,Y+430*.5+70],[X-430*.866,Y+430*.5+30]],'#8a5230')}done();
  g.save();fade(.62*ch);oval(cx+20,cy+110,lerp(300,640,ch),lerp(100,265,ch),'#0f8a92');g.restore();for(let i=0;i<3;i++){const q=frac(s.t*.4+i/3);g.save();fade((1-q)*.6);g.beginPath();g.ellipse(cx+20,cy+120,430+q*330,190+q*150,0,0,TAU);pen('#dffff6',6);g.restore()}
  // 2 x 2 x 2 khối: vẽ từ sau ra trước, dưới lên trên
  const O=[[0,0,0,1],[1,0,0,k1],[0,1,0,k2],[1,1,0,clamp(k2*1.4-.4)],[0,0,1,k3],[1,0,1,clamp(k3*1.5-.2)],[0,1,1,clamp(k3*1.6-.35)],[1,1,1,clamp(k3*1.7-.5)]];for(const k of[0,1])for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const q=O.find(o=>o[0]===i&&o[1]===j&&o[2]===k);khoiNuoc(cx,cy-30,a,i,j,k,q[3])}
  // Mặt Trăng tiến lại một nửa ở góc trên
  const ex=1220,ey=170,mx=lerp(1780,1500,h2);line(ex,ey,1780,ey,'#dffff655',7);g.save();g.setLineDash([12,14]);line(ex+70,ey,mx-34,ey,'#ffffff',7);g.restore();ring(1780,ey,34,'#ffffff77',5);dat(ex,ey,62,{toc:0,quang:0,lon:.2,nuoc:[0,.05+.14*ld]});trang(mx,ey,34,{quang:.6,toi:.3});if(h2>0&&k1<=0)text(1500,ey+84,'1/2',58,{c:'#ffffff'});
  at(300,250,-.05,1+.18*bump(max(s.hit('It doubles')+.1,0)%99,0,.12,.2,.5));text(0,0,'×'+n,210,{c:'#ffffff',w:900});done();
  const dy=700+ld*22+8*sin(s.t*2);dom(1560,dy,1.35,{dir:-1,look:[.6,-.2],smile:lerp(.9,-.1,ch),mood:.7*ch,open:ch*.4,glow:.7,lh:[90,-40-30*sin(s.t*3)]});done();vignette(.24)},
'nho-bien'(s){const b=s.on('I miss your',.5,.12),u=s.on('And your oceans',max(1.5,s.d-s.at('And your oceans')-.7),0,smooth),x=s.on('embarrassing',.5,.1),h=s.hit('get up');bg('#2a0f52','#6b2a8e','#e8689e');for(let i=5;i>0;i--){g.save();fade(.1);dot(960,170,i*210+16*sin(s.t+i),'#ffc0dc');g.restore()}stars({n:100,seed:133});camera(960,lerp(570,540,u),lerp(1.05,1,u),.015*sin(s.t));
  const M=[960,205+8*sin(s.t*1.6)],r=165;trang(M[0],M[1],r,{khan:{huong:.2,bay:.4,dai:1.4},quang:.9,ang:2.2,toi:.35,mat:{look:[.1,.95],lid:.3,smile:.9,brow:-.1,blush:1}});
  const E=[960,1130],R=520,n=14*sin(s.t*3);
  // biển đứng dậy: bốn cánh tay nước lớn vươn lên
  if(u>0||b>0)for(const[i,x0,cx,x1,y1]of[[0,560,430,700,330],[1,1360,1500,1220,330],[2,720,560,820,430],[3,1210,1370,1105,430]]){const y0=E[1]-sqrt(max(0,R*R-(x0-E[0])**2))+70,k=.12+.88*u;tayNuoc(x0,y0,lerp(x0,cx,k),lerp(y0-60,600,k),lerp(x0,x1,k)+n*(i%2?1:-1),lerp(y0-90,y1,k)+10*sin(s.t*4+i),lerp(60,92,k),lerp(26,46,k),{seed:i*7,xoe:1.2,giot:u,c:i<2?'#2f97ea':'#4ab6ff'})}
  dat(E[0],E[1],R,{nuoc:[-PI/2,.05+.1*u],lon:-1.5+.02*s.t,my:-.58,rung:x*(h<.6?1:0),quang:.4,hat:[-PI/2,'#ffb0d8',.5],mat:{look:[u>.2?.9*sin(s.t*2.6):0,lerp(-.9,-.5,u)],blush:.6+1.5*x,brow:.3+.7*x,browy:.4+.5*u,open:.45*u,smile:lerp(.6,-.05,x),lid:.03,mw:34}});
  // hai tay đất liền túm lại
  if(u>.3)for(const d of[-1,1]){const k=smooth((u-.3)/.5),q=26*sin(s.t*9)*d;limb(960+d*430,1010,960+d*lerp(420,318,k)+q,lerp(900,640,k),230,230,-d,'#2f9e6a',64);const hx=960+d*lerp(420,318,k)+q,hy=lerp(900,640,k);dot(hx,hy,44,'#4cc987');for(let i=0;i<4;i++)line(hx-d*10,hy-26+i*18,hx-d*56,hy-32+i*20,'#4cc987',19)}
  if(b>0)bong(425,250,'I miss your oceans',{p:b*(1-0*u),size:66,ben:1,r:-.05});done();vignette(.24)},
'thuyen-pho'(s){const k=s.on('and dinner',.6,.3,inOut);
  const trua=()=>{const muc=-230;vinhBun(s)},toi=()=>phoDem(s);
  if(k<1)trua();if(k>0){g.save();g.beginPath();const x=lerp(2300,-500,k);poly2([[x,0],[W+500,0],[W+500,H],[x-240,H]]);g.clip();toi();g.restore();if(k<1){line(x,-10,x-240,H+10,'#fff4e6',22)}}vignette(.2)},
'mot-ti-nguoi'(s){const p=s.on('They start',1.2,.3),q=clamp((s.t-s.at('high tide')+.6)/(s.d-s.at('high tide')+.2)),ls=s.on('About one billion',.6,.1);boDem(s,p,q);vignette(.36)},
'thang-ngan'(s){const c=s.on('The closer',1.8,.1,inOut),f=s.on('One trip',.7,.3),r10=s.on('One trip',2.1,.1,x=>x),C=[700,560];khong(BANG.man,{fx:C[0],fy:C[1],seed:141,lua:0});camera(lerp(780,960,smooth(s.t/2)),540,lerp(1.14,1,smooth(s.t/2)));
  const A=lerp(480,240,c),w0=.75,ph=-1.2+w0*s.t+(s.t>s.at('The closer')?1.55*max(0,s.t-s.at('The closer')-.4)*1:0);g.save();fade(.55);g.setLineDash([8,22]);ring(C[0],C[1],480,'#ffb0c8',5);g.restore();ring(C[0],C[1],A,'#ffd8e6',7);if(c>.95)ring(C[0],C[1],A,'#ffffff55',22);
  dat(C[0],C[1],128,{cuc:1,lon:s.t*1.6,nuoc:[ph,.08+.26*c],toc:0,quang:.6,ang:-2.6});const mx=C[0]+cos(ph)*A,my=C[1]+sin(ph)*A;for(let i=0;i<20;i++){const u=ph-i*(.035+.03*c);g.save();fade(.4*(1-i/20));dot(C[0]+cos(u)*A,C[1]+sin(u)*A,42*(1-i/22),i%2?'#ff9ac0':'#ffe3f0');g.restore()}
  trang(mx,my,58,{khan:{huong:ph-PI/2,bay:1,dai:1.9},quang:.7,ang:-2.6,mat:{look:[-sin(ph),cos(ph)],smile:.6,lid:.2,brow:-.3,r:20,gap:36}});
  // tờ lịch trăng: 27 ô, mỗi ô một pha; rồi rụng còn mười
  const lx=1300,ly=196,cw=92;box(lx-34+10,ly-60+14,cw*5+70,cw*6+96,'#14062a66',26);box(lx-34,ly-60,cw*5+70,cw*6+96,'#fff2e6',26);box(lx-34,ly-60,cw*5+70,54,'#ff4f86',20);for(let i=0;i<6;i++){box(lx+18+i*78,ly-82,14,48,'#5a1d50',7)}
  const roi=i=>r10<=0?0:clamp((r10*3.0-(27-i)*.085));for(let i=0;i<27;i++){const k=i>=10?roi(i):0,x=lx+(i%5)*cw+cw/2,y=ly+48+floor(i/5)*cw;const X=x+k*60*sin(i*3+s.t*3),Y=y+k*k*1100;if(Y>1200)continue;at(X,Y,k*(rand(i)-.5)*4);box(-40,-40,80,80,i<10&&f>0?mix('#ffe3ee','#ffd35e',f):'#ffe3ee',12);const u=i/27,R=28;dot(0,0,R,'#4a2a6e');clip(()=>g.arc(0,0,R,0,TAU),()=>{const v=cos(u*TAU);g.beginPath();if(u<.5){g.arc(0,0,R,-PI/2,PI/2);g.ellipse(0,0,abs(v)*R,R,0,PI/2,-PI/2,v>0)}else{g.arc(0,0,R,PI/2,-PI/2);g.ellipse(0,0,abs(v)*R,R,0,-PI/2,PI/2,v>0)}fill('#f6e9ff')});done()}
  if(r10>.75){at(lx+230,ly+410,-.05,outBack((r10-.75)*4));text(0,0,'< 10 days',88,{c:'#c2264f',w:900,qa:r10>.93});done()}done();vignette(.28)},
'mot-phan-ba'(s){const a=s.on('Three times three',.6,.15),b=s.on('times three times three',.6,-.2),c=s.on('Twenty-seven',.7,.2),v=[0,.33,.66,1],up=a*.22+b*.3+c*.48;
  bg('#021a34','#064a6e','#1390a8');const ys=lerp(560,150,up)+8*sin(s.t*2);camera(960,540,lerp(1.08,1,smooth(s.t/2)),.012*sin(s.t*.8));
  // trên mặt nước: trời hoàng hôn và Mặt Trăng gấp ba
  box(-200,-300,2400,ys+330,vgrad(-100,560,'#24105a','#a0387e','#ffa07a'));const mx=1180,R=230,my=lerp(300,95,up);trang(mx,my,R,{khan:{huong:.3,bay:.5},quang:.8,ang:2.2,toi:.3,mat:{look:[-.3,.9],smile:.6,lid:.32,brow:-.2}});
  // nước: mặt dưới sóng, trăng méo
  g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=30;i++)g.lineTo(-200+i*78,ys+15*sin(i*.8+s.t*2)+9*sin(i*1.7-s.t*1.5));g.lineTo(2200,1400);g.closePath();const nuoc=vgrad(ys,1150,'#1fa0b8','#0b5f88','#052c52');fill(nuoc);
  g.save();g.beginPath();g.moveTo(-200,1400);for(let i=0;i<=30;i++)g.lineTo(-200+i*78,ys+15*sin(i*.8+s.t*2)+9*sin(i*1.7-s.t*1.5));g.lineTo(2200,1400);g.clip();for(let i=0;i<11;i++){const w=R*2*(1-.05*i)*(.75+.25*sin(s.t*2.2+i*1.3));box(mx-w/2+26*sin(s.t*1.7+i),ys+26+i*30,w,17,i%2?'#ffe3f077':'#bff6ff66',9)}lightShafts({n:6,c:'#bff6ff',a:.16,y:ys-20,h:900});g.restore();
  g.beginPath();for(let i=0;i<=30;i++)g.lineTo(-200+i*78,ys+15*sin(i*.8+s.t*2)+9*sin(i*1.7-s.t*1.5));pen('#d6fbff',9);
  // cột mốc dưới biển: ba nấc 3, 9, 27
  const cx=430;box(cx-24,60,48,1100,'#ffe9d8',10);box(cx+8,60,16,1100,'#d9a8b0',6);for(let i=0;i<30;i++)box(cx-24,80+i*36,i%3?22:48,7,'#c9385a');[[a,'3',500],[b,'9',385],[c,'27',190]].forEach(([k,t,y],i)=>{if(k<=0)return;at(cx+(i===2?200:150),y,-.04,outBack(k));box(-[70,70,140][i],-[52,56,88][i],[140,140,280][i],[104,112,176][i],['#ff8fb0','#ff5f8f','#e8264f'][i],18);text(0,4,'×'+t,[66,74,132][i],{w:900,qa:k>.7});done()});
  // rong đung đưa, đàn cá bị cuốn theo vòng
  for(let i=0;i<13;i++){const x=-40+i*165,h=190+150*rand(i+3);g.beginPath();g.moveTo(x-18,1120);const sw=lerp(40,170,up)*sin(s.t*1.3+i*.4);g.bezierCurveTo(x-30,1120-h*.4,x+sw*.4,1120-h*.6,x+sw,1120-h);g.bezierCurveTo(x+sw*.4+26,1120-h*.55,x+26,1120-h*.35,x+22,1120);fill(['#0f7a78','#0a5a6a','#1a9a86'][i%3])}
  for(let i=0;i<17;i++){const u=s.t*(.5+.5*up)+i*.31,rx=300+90*rand(i),ry=110+50*rand(i+4),x=1180+cos(u)*rx,y=lerp(830,720,up)+sin(u)*ry;fish(x,y,.34+.24*rand(i+9),{dir:-sin(u)>0?1:-1,c:['#ff8a5a','#ffd35e','#ff7aa8'][i%3],f:'#fff0d8',seed:i})}
  hills(1040,'#032038',{amp:36,seed:18,n:9,base:1400});bubbles(16,{c:'#d6fbff',sp:.1});done();vignette(.32)}
});
// buổi trưa: vịnh cạn, thuyền nằm nghiêng trên bùn
function vinhBun(s){const q=s.t;camera(1330,790,1.62+.04*q);vinh({gio:'trua',muc:-150,boat:0,dai:1,troi(){sun(1500,560,54,{halo:2.4})},ve(t){if(t!=='nuoc')return;g.beginPath();g.moveTo(400,1300);g.lineTo(400,880);g.bezierCurveTo(900,850,1300,900,1640,880);g.bezierCurveTo(1900,870,2100,930,2400,1000);g.lineTo(2400,1300);g.closePath();fill('#8a5a4a')}});
  g.beginPath();g.moveTo(600,1300);g.lineTo(600,930);g.bezierCurveTo(950,890,1300,960,1700,915);g.bezierCurveTo(1900,900,2100,950,2400,1000);g.lineTo(2400,1300);g.closePath();fill('#a87058');for(let i=0;i<16;i++){const x=720+rand(i+2)*1300,y=950+rand(i+6)*150,w=40+90*rand(i);oval(x,y,w,w*.15,i%3?'#8a5a4a':'#58b8b0');if(i%3===0)oval(x-w*.2,y-3,w*.4,w*.04,'#c8fff0')}
  softShadow(1375,952,210,22,.5);thuyen(1375,935,1.15,{rot:.24+.01*sin(q*3)});
  // cua đi ngang qua, giơ càng
  const cx=lerp(1010,1180,clamp(q/4)),cy=985;at(cx,cy,0,.9);for(const d of[-1,1])for(let i=0;i<3;i++)line(d*26,-10,d*(56+6*sin(q*16+i*2)),14+i*2,'#d9402f',8);for(const d of[-1,1]){limb(d*30,-22,d*62,-62-8*sin(q*6+d),34,34,d,'#d9402f',10);dot(d*62,-68-8*sin(q*6+d),16,'#ff5f4a')}oval(0,-18,46,30,'#ff5f4a');eyes(0,-44,9,{gap:3});done();folk(0,1130,794,.46,{look:[.6,.9],smile:-.1,mood:.6,rh:[40,-100]});folk(3,1060,794,.46,{look:[.8,.8],smile:.3});done()}
// buổi tối: nước giữa phố, thuyền ngang cửa sổ tầng hai
function phoDem(s){const h=max(0,s.t-s.at('and dinner')),y=700+8*sin(s.t*2);bg('#1a1148');box(-300,-300,2600,1200,vgrad(-60,760,'#1a1148','#5a2888','#e06a9c'));stars({n:70,seed:61});camera(960,540,lerp(1.1,1.0,smooth(h/2)));trang(960,210,150,{quang:.9,toi:.2});
  const P=GIO.dem;for(let i=0;i<5;i++)nha(560+i*165,760,150,250+90*rand(i+2),i+2,P,1);
  // hai dãy nhà phối cảnh hai bên
  for(const d of[-1,1]){const X=q=>960+d*q;const M=(a,b,h1,h2,c)=>{poly([[X(a),760-h1],[X(b),760-h2],[X(b),1200],[X(a),1200]],c);poly([[X(a)-0,760-h1-20],[X(b),760-h2-34],[X(b),760-h2+20],[X(a),760-h1+16]],dark(c,.4))};M(420,640,330,440,d<0?'#a5608c':'#5a6cb8');M(640,1100,520,800,d<0?'#6a4aa0':'#a04f7c');
    for(const[a,w,hh]of[[455,60,96],[545,66,110],[690,96,150],[850,110,176]])for(const lv of[0,1]){const yy=(lv?y-300-(a-420)*.42:y-110-(a-420)*.08);const on=(a+lv)%4!==1;box(X(a+w/2)-w/2-8,yy-8,w+16,hh+16,'#ffffffbb',6);box(X(a+w/2)-w/2,yy,w,hh,on?'#ffe07a':'#3a2468',4);line(X(a+w/2),yy,X(a+w/2),yy+hh,'#ffffff99',5);if(on)glow(X(a+w/2),yy+hh/2,130,'#ffd35e',.3)}}
  for(let i=0;i<3;i++){curve(310,210+i*70,960,330+i*80,1610,210+i*70,'#2a1040',5);for(let k=1;k<9;k++){const p=quad([310,210+i*70],[960,330+i*80],[1610,210+i*70],k/9);if((k+i)%2)poly([[p[0]-22,p[1]],[p[0]+22,p[1]],[p[0],p[1]+44]],['#ff8fb0','#ffd35e','#7fe0c2'][(k+i)%3])}}
  // đèn đường chỉ còn chụp đèn nhô lên
  for(const X of[600,1330]){line(X,y+60,X,y-120,'#2a1040',14);path(`M${X-34} ${y-116}h68l-16-40h-36Z`,'#2a1040');dot(X,y-112,20,'#fff0a0');glow(X,y-110,170,'#ffd35e',.7)}
  // người mở cửa sổ đưa đĩa mì ra thuyền
  const N=P=>P;water(y,vgrad(y,1100,'#4a63cc','#2a3a98','#161f66'),{amp:9,line:'#cfe0ff'});for(let i=0;i<8;i++){const w=(230-16*i)*(.6+.4*sin(s.t*2+i*1.7));box(960-w/2+14*sin(s.t+i),y+30+i*24,w,9,'#ffe9f6aa',5)}
  thuyen(lerp(1180,985,outCubic(h/3)),y+36+7*sin(s.t*1.9),1.65,{den:1,rot:.04*sin(s.t*1.5)});
  const ax=lerp(260,560,smooth((h-.6)/1.0)),ay=y-74;box(40,y-250,250,290,'#ffffffcc',8);box(54,y-236,222,262,'#ffe07a',4);clip(()=>g.rect(54,y-250,222,276),()=>folk(3,165,y+96,1.25,{look:[.9,.1],smile:.9,open:.3}));limb(212,y-20,ax,ay,190,190,-1,'#f2557c',34);dot(ax,ay,20,'#8b5148');oval(ax+34,ay-10,74,15,'#ffffff');for(let i=0;i<5;i++)curve(ax-4+i*16,ay-16,ax+6+i*14,ay-48-8*(i%2),ax+22+i*14,ay-16,'#ffd35e',9);dot(ax+40,ay-40,12,'#ff5f4a');box(30,y+22,290,26,'#5a2560',6);
  for(let i=0;i<2;i++){const q=frac(s.t*.5+i/2);g.save();fade((1-q)*.6);curve(ax+24+i*22,ay-60-q*50,ax+44+i*22,ay-84-q*50,ax+26+i*22,ay-108-q*50,'#ffffff',6);g.restore()}
  g.save();fade(.6);water(y+70,vgrad(y,1100,'#4a63cc','#2a3a98','#161f66'),{amp:10,line:'#cfe0ff',t:s.t*1.3+2});g.restore();done()}
// bờ biển đêm nhìn chéo từ trên cao: cửa sổ tắt dần sát nước, dòng đèn đi lên đồi
function boDem(s,p,q){const bo=(x,o=0)=>690+o+70*sin(x*.0042+1)+42*sin(x*.011)+(-(x-960)*.12);bg('#1d1a4e');camera(960,lerp(600,500,smooth(s.p)),lerp(1.12,1.0,smooth(s.p)));
  const vung=(o,c)=>{g.beginPath();g.moveTo(-300,-400);g.lineTo(-300,bo(-300,o));for(let x=-300;x<=2300;x+=40)g.lineTo(x,bo(x,o));g.lineTo(2300,-400);g.closePath();fill(c)};bg('#16235e');for(let r=0;r<9;r++)for(let i=0;i<14;i++){const x=-80+i*160+(r%2)*80+10*sin(s.t+r),y=700+r*66;g.save();fade(.28);curve(x-30,y,x,y-14,x+30,y,'#8fa8ff',5);g.restore()}
  vung(26+8*sin(s.t*1.3),'#c8d4ff55');vung(0,'#6b4a78');vung(-34,'#4a4a86');vung(-190,'#3d3f78');vung(-400,'#33336a');vung(-600,'#2a285a');
  // đường ngoằn ngoèo lên đồi
  const L=[[[250,730],[420,560],[180,420],[520,240],[330,60],[420,-120]],[[900,585],[790,480],[1080,400],[900,220],[1100,40],[1010,-120]],[[1600,580],[1450,420],[1720,300],[1500,130],[1660,-30],[1600,-160]]];
  const diem=(D,k)=>{const n=D.length-1,u=clamp(k)*n,i=min(n-1,floor(u)),f=u-i,A=D[max(0,i-1)],B=D[i],C=D[i+1],E=D[min(n,i+2)],h=(a,b,c,d)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);return[h(A[0],B[0],C[0],E[0]),h(A[1],B[1],C[1],E[1])]};
  for(const D of L){g.beginPath();for(let i=0;i<=60;i++){const c=diem(D,i/60);i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1])}pen('#8a7ab0',30);pen('#a598c8',22)}
  // nhà: mái nhìn chéo; càng gần nước đèn càng tắt sớm
  for(let i=0;i<118;i++){const x=-60+rand(i+1)*2040,kc=30+pow(rand(i+7),1.25)*560,y=bo(x)-kc-20;if(L.some(D=>{for(let j=0;j<=24;j++){const c=diem(D,j/24);if(abs(c[0]-x)<54&&abs(c[1]-y)<40)return 1}return 0}))continue;const w=34+22*rand(i+3),h=26+16*rand(i+4),tat=q>(kc-20)/420+.1*rand(i),on=!tat;box(x-w/2+6,y-h+10,w,h+10,'#14123f66',3);box(x-w/2,y-h,w,h,i%3?'#8a5a92':'#7566a8',3);poly([[x-w/2-6,y-h+2],[x-w*.2,y-h-22],[x+w*.42,y-h-22],[x+w/2+6,y-h+2]],['#c2566e','#a04a7e','#d9785e'][i%3]);for(const d of[-1,1])box(x+d*w*.22-5,y-h+9,10,13,on?'#ffdf80':'#332a63',2);if(on)glow(x,y-h+16,44,'#ffc95e',.42)}
  for(let i=0;i<34;i++){const x=rand(i+40)*2000-40,y=bo(x)-120-rand(i+50)*560;dot(x,y,17,'#2f5a76');dot(x-4,y-6,12,'#417a86')}
  // dòng người mang đèn: từng cặp đốm sáng nối nhau
  L.forEach((D,j)=>{for(let i=0;i<46;i++){const k=(p>0?p*.12:0)+(q*1.05)-.028*i+.16+.04*rand(i+j);if(k<0||k>1)continue;const c=diem(D,k),o=7*sin(i*3);const X=c[0]+o,Y=c[1]+4*sin(s.t*5+i);glow(X,Y,34,'#ffcf6a',.75);dot(X,Y+7,7,'#2a1c4e');dot(X,Y,6.5,'#fff0b8')}});
  // nước ăn vào từng nấc
  const w=60*max(q,.55*smooth(s.t/2.5));g.save();fade(.85);g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=40)g.lineTo(x,bo(x,8-w*1.4)+7*sin(x*.02+s.t*2));g.lineTo(2300,1500);g.closePath();fill('#2a3f9ccc');g.restore();g.beginPath();for(let x=-300;x<=2300;x+=40)g.lineTo(x,bo(x,8-w*1.4)+7*sin(x*.02+s.t*2));pen('#dfe6ff',6);thuyen(1290,850-w*.7+5*sin(s.t*1.5),.34,{den:1});done()}
