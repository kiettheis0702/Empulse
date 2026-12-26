// ===== CHƯƠNG CẦU (23–28)
KZ.enter({'bac-cau':{type:'push',dir:'left',len:.5},'ba-muoi-giay':{type:'fade',c:'#0a3a42',len:.5},'sau-nhip-cau':{type:'zoom',x:960,y:660,len:.7},'cau-biet-tinh':{type:'iris',x:960,y:560,len:.7},'cau-tan':{type:'zoom',x:960,y:660,len:.7}});
const VX1=600,VX2=1320,VY=640; // hai mép lá và mặt lá
const KHO={...GIO.sang.k,dau:'#ffb13d',nguc:'#e07a1c',bung:'#8a3b16',tat:'#7a3a14'}; // loài họ hàng gần: màu hổ phách
function vucNen(p,dx=0,o={}){rung(p,{y:905,dx,sy:210,sx:o.sx||1380});suoi(p,900);box(-900,700,3800,420,vgrad(700,1100,alpha(p.toi,0),alpha(p.toi,.35)))}
const yCau=(x,sag)=>{const u=(x-(VX1+VX2)/2)/((VX2-VX1)/2);return abs(u)>=1?VY:VY+sag*(1-u*u)};
const cCau=sag=>cong([-1.16,-.8,-.4,0,.4,.8,1.16].map(u=>{const x=960+u*360;return[x,yCau(x,sag)+12]}));
function haiLa(p){mepLa(-700,VX1,VY,'#3aa655',{day:120,cong:0,gan:'#a6e05a'});mepLa(2620,VX2,VY,'#3aa655',{day:120,cong:0,gan:'#a6e05a'})}
function dongHoBam(x,y,s,sec,rot=0){at(x,y,rot,s);box(-14,-128,28,34,'#c9d6ea',6);box(-24,-140,48,18,'#f2245f',8);dot(0,0,98,'#8fa3c9');dot(0,0,98*.92,'#e8eefc');dot(0,0,76,'#ffffff');g.beginPath();g.moveTo(0,0);g.arc(0,0,70,-PI/2,-PI/2+sec/60*TAU);g.closePath();fill('#ffd84d');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*62,sin(a)*62,cos(a)*72,sin(a)*72,'#33375c',5)}const a=sec/60*TAU-PI/2;line(0,0,cos(a)*62,sin(a)*62,'#f2245f',8);dot(0,0,9,'#33375c');done()}
KZ.film({
'vuc'(s){const p=SG,h=s.hit('đường hết'),z=s.on('Trước mặt',1.3,.3,inOut),m=s.on('Vệt mùi',1.2,.1),tS=s.at('đường hết')-.1,V=250,dist=s.t<tS?s.t*V:tS*V+V*.25*(1-exp(-(s.t-tS)/.25)),X=VX1-126-(tS*V+V*.25)+dist;
  camera(lerp(560,960,z),lerp(590,560,z)+30*bump(s.t,s.at('khoảng không')-.2,s.at('khoảng không')+.4,s.at('Vệt mùi'),s.at('Vệt mùi')+.8),lerp(1.62,1,z));vucNen(p,2400);
  soiMui(cong([[-600,VY+2],[VX1+6,VY+4]]),{col:p.mui,w:15,sp:70});soiMui(cong([[VX2-6,VY+4],[2500,VY+2]]),{col:p.mui,w:15,p:.05+.95*m,dam:.25+.75*m});haiLa(p);soiMui(cong([[-600,VY+2],[VX1+6,VY+4]]),{col:p.mui,w:9});soiMui(cong([[VX2-6,VY+4],[2500,VY+2]]),{col:p.mui,w:9+8*m,p:m,hat:1});if(m>0)glow(VX2+20,VY-10,240*m*(.9+.1*sin(s.t*5)),p.mui,.7);
  for(let i=0;i<4;i++)conNgang(X-230-i*210,VY+2,1.0,dist/1.0+i*33,p.k,{mang:[0,2,0,4][i]});
  const wob=h>0?.12*exp(-h*2.2)*sin(h*13):0;kien(X,VY+4,1.35,{k:p.k,sau:1,di:dist/1.35,rot:.05*(h>0)+wob,look:z>.3?(m>.2?[.8,0]:[.6,.8]):[.8,.3],lid:0,gat:h>0?.16*smooth(h*3)-.2*m:0,cuoi:-.2,rauN:h>0?[36,-104,150,lerp(-60+30*sin(s.t*8),-150,m)]:undefined,rauX:h>0?[62,-92,186,lerp(-30+30*sin(s.t*7),-120,m)]:undefined});
  for(let i=0;i<7;i++){const u=h-.05-i*.22;if(u>0&&u<1.6){at(VX1+24+i%3*16+50*u,VY+16+620*u*u,u*8,1);soi(15-1.4*i%7,mix(p.dat2,p.sang,.5),i);done()}}
  done();tienCanh(p,{trai:0,phai:0,tren:z});vignette(.3,p.toi)},
'bac-cau'(s){const p=SG,r=s.on('rướn ra',.7,.3),b=s.on('Con khác',1.5,.1,clamp),m=s.hit('Chân móc chân'),mo=s.hit('lưng nối lưng'),c=s.on('lưng nối lưng',1.0,.0,clamp),d=s.hit('có cầu'),sag=lerp(96,58,smooth(d*2)),k=d>0?1+.0:1;camera(960,560,lerp(1.24,1.06,smooth(s.t/3))-.0);nguocTan(p,{cx:960,cy:300});haiLa(p);soiMui(cong([[-600,VY+4],[VX1+6,VY+6]]),{col:p.mui,w:12});soiMui(cong([[VX2-6,VY+6],[2500,VY+4]]),{col:p.mui,w:12});
  const C=cCau(sag);const a=min(1,.36*r+.36*b+.28*c),bb=min(1,.36*r+.36*clamp(b*1.2-.2)+.28*c);cauKien(C,{n:7,k:p.k,s:1.06,a,b:bb,lop:d>.1?2:1,luc:d>0?exp(-d*3):.3});
  for(const e of[1,-1])for(let i=0;i<5;i++){const lead=e>0?VX1:VX2,x=lead-e*(70+i*190)-(1-smooth(s.t/1.2))*e*160;if(d<.15)conNgang(x,VY+2,.92,s.t*60*(1-smooth(s.t/1.2))+sin(s.t*3+i)*7,p.k,{dir:e,rot:-.05*e*sin(s.t*2+i)})}
  if(d>=.15){for(let i=0;i<16;i++){const u=(d-.15)*430,x=VX1-70-i*170+u;if(x<2200)conNgang(x,yCau(x,sag)-14,.92,u/.92+i*21,p.k,{mang:i%3===1?1+i%4:0,rot:.12*cos(clamp((x-VX1)/(VX2-VX1))*PI)*(x>VX1&&x<VX2?1:0)})}}
  if(d>0){shock(960,VY+sag,d,{r:520,c:p.mui,w:26});burst(960,VY+sag,d,{n:18,r:300,c:['#ffffff',p.mui],size:11})}
  done();
  if(m>-.1&&mo<.1){const q=outCubic((m+.1)/.4)*(1-smooth((mo+.25)/.35));if(q>.01)clip(()=>g.arc(960,540,1120*q,0,TAU),()=>{bg('#1f8f80','#0a3f49');rays(960,540,{c:p.nang,a:.2,n:16});const u=outBack(clamp((m+.0)/.55)),ox=lerp(520,64,u),sn=m>.4?5*sin(m*30)*exp(-(m-.4)*6):0;at(960,560,.0,1);ngoac(-ox-110,40+sn,2.0,1-u,p.k,1);g.save();g.translate(ox+110,-50-sn);g.rotate(PI);ngoac(0,0,2.0,1-u,{...p.k,tat:mix(p.k.tat,p.k.nguc,.25)},1);g.restore();done();if(m>.35)burst(960,550,m-.35,{n:16,r:340,c:['#ffffff',p.mui],size:18})})}
  tienCanh(p,{trai:0,phai:0,tren:m>-.1&&mo<.1?0:1});vignette(.3,p.toi)},
'ba-muoi-giay'(s){const p=SG,tp=s.at('gỡ thử')+.1,pk=s.t-tp,n=s.on('Ở Panama',.9,-.3,outCubic),v=330,t0=s.at('ba mươi giây')+.55,gr=clamp((s.t-s.at('Chỉ ba mươi'))/(t0-s.at('Chỉ ba mươi'))),sec=30*gr,sag=58,C=cCau(sag),dm=s.on('Chỉ ba mươi',.7,.3);
  camera(960,560,1.05);phongCan(p,{key:'b'});matNguoi(1130,520+10*sin(s.t*1.3),1.12,{look:[-.12+.1*sin(s.t),.75],may:gr>=1?1:pk>0?.3:0,open:gr>=1?.8:0,gat:-.04});box(-900,-900,3800,3000,alpha(p.sky[1],.2));haiLa(p);soiMui(cong([[-600,VY+4],[VX1+6,VY+6]]),{col:p.mui,w:12});soiMui(cong([[VX2-6,VY+6],[2500,VY+4]]),{col:p.mui,w:12});
  const up=pk>0?-1500*pow(clamp(pk/.95),2.2):0,sw=pk>0?.1*sin(pk*9):0;
  const XS=[];for(let i=0;i<26;i++)XS.push(-2500+i*150);
  const kl=pk>0&&pk<1;if(pk<1){g.save();g.translate(960,VY+up);g.rotate(sw);g.translate(-960,-VY);cauKien(C,{n:7,k:p.k,s:1.06,luc:kl?1:.1});XS.forEach((x0,i)=>{const x=x0+v*min(s.t,tp);if(x>VX1-20&&x<VX2+20)conNgang(x,yCau(x,sag)-14,.92,(v*min(s.t,tp))/.92+i*20+(kl?sin(s.t*20+i)*18:0),p.k,{mang:i%3===1?1+i%4:0})});g.restore()}
  if(gr>0)cauKien(C,{n:7,k:p.k,s:1.06,a:gr,b:gr,lop:gr>.98?2:1,luc:.2});
  XS.forEach((x0,i)=>{const xa=x0+v*min(s.t,tp);if(xa>VX1-20&&xa<VX2+20)return;let x=x0+v*s.t;if(xa<=VX1-20&&pk>0){const rk=floor((VX1-20-xa)/150),tg=VX1-70-rk*124;x=min(x,tg);if(s.t>t0)x=tg+v*(s.t-t0)}if(x<-260||x>2200)return;const go=x===x0+v*s.t||s.t>t0;conNgang(x,yCau(x,sag)-(x>VX1&&x<VX2?14:-2),.92,x/.92+(go?0:sin(s.t*5+i)*6),p.k,{mang:i%3===1?1+i%4:0,rot:go?0:-.06*abs(sin(s.t*4+i))})});
  // nhíp khổng lồ
  const ny=pk<0?lerp(-500,VY+44,n):VY+44+up;if(pk<1.1){at(960,ny,sw*.5,1);at(0,0,0,1);const mo=pk<-.12?1:clamp(-pk/.12);for(const d of[-1,1]){at(d*(26+70*mo),0,0,1);path(`M${d*-6} 0C${d*4}-300 ${d*40}-700 ${d*30}-1500L${d*120}-1500C${d*120}-700 ${d*50}-300 ${d*22} 6Z`,d<0?'#dfe8f7':'#9fb2d6');path(`M${d*2}-40C${d*14}-300 ${d*52}-700 ${d*46}-1500L${d*66}-1500C${d*70}-700 ${d*26}-300 ${d*12}-40Z`,'#ffffffaa');for(let i=0;i<9;i++)line(d*(4+i*2),-70-i*26,d*(26+i*3.4),-72-i*26,'#6b7fae',7);done()}done();done()}
  done();if(dm>0){const x=lerp(-300,330,outBack(dm)),y=230;dom(x,y,1.25,{look:gr<1?[.7,.5]:[.4,.2],smile:gr>=1?1:.2,open:gr>=1?.5:.1,mood:0,glow:gr>=1?1:.6,rh:[104,30]});dongHoBam(x+230,y+40+8*sin(s.t*2.6),.98,sec,.08+(gr>=1?.06*sin(s.t*40)*exp(-(s.t-t0)*3):0));tag(x+520,y+40,gr>=1?'30 giây':vn(floor(sec))+' giây',{p:dm,size:64,b:gr>=1?'#f2245f':'#0f5a5f'})}
  tienCanh(p,{trai:0,phai:0,tren:0});vignette(.28,p.toi)},
'sau-nhip-cau'(s){const p=SG,st=s.on('đứng im',.6,.2),l=s.on('Luật rất gọn',.7,.2),e=s.on('còn được cần',.6,.4),z=s.on('Bàn chân',1,.4,inOut);camera(960,lerp(560,530,z),lerp(1.0,1.1,z)-.06*l);phongCan(p,{key:'c',dx:s.t*14});const Y=880,S=2.35,V=300;
  // mặt lưng mà đồng đội chạy: lượn theo bụng – ngực – đầu
  const F=x=>{const u=frac((x-960)/560+.5)*560-280;return Y-300+26*cos(u/280*PI)};
  const buocN=s.t*V/190,nhun=pow(max(0,sin(buocN*TAU)),3),nh=nhun*(8-3*l);
  // hàng xóm hai bên
  const doi=(x,kk)=>kien(x,Y+10,S,{k:{...kk},bong:0,lun:nh*.4,di:0,bat:{0:[123,20],3:[123,38],1:[34,30],4:[14,22],2:[-124,20],5:[-124,38]},gat:.12,look:[.5,.3],shut:blink(s.t,x),lid:.15,rauN:[36,-104,150,-44],rauX:[62,-92,170,-70]});
  const kt={...p.k,dau:mix(p.k.dau,p.k.bung,.25),nguc:mix(p.k.nguc,p.k.bung,.3)};
  for(const q of[-2,2,-1,1])doi(960+q*580,kt);
  kien(960,Y,S,{k:p.k,sau:1,bong:0,lun:nh,bat:{0:[123,24],3:[123,42],1:[34,32+4*sin(s.t*3)],4:[14,24],2:[-124,24],5:[-124,42]},gat:.1+.03*nhun,look:e>.2?[.3,-.7]:[.4,-.5+.5*st],mayN:l>0?.1:.35+.3*nhun,shut:l<.3&&nhun>.55?1:undefined,lid:l>0?.12:.3,cuoi:e>.1?1:l>0?.5:-.4-.3*nhun,rauN:[36,-104,140,-56],rauX:[62,-92,176,-84]});
  // đoàn chạy qua lưng, có dấu chân sáng để lại
  for(let i=0;i<9;i++){const x=frac((i+s.t*V/300)/9)*2700-400;conNgang(x,F(x)+4,1.12,s.t*V/1.12+i*27,p.k,{mang:[0,2,0,4,0,1,3,0,2][i],loai:i===6?'linh':''})}
  for(let i=0;i<8;i++){const u=frac(s.t*1.5+i/8),x=790+rand(i+floor(s.t*1.5+i/8)*3)*340;g.save();fade((1-u)*.9*smooth(s.t));oval(x,F(x)+10,30*(1+.6*u),9*(1+.6*u),p.mui);g.restore()}
  if(e>0)glow(1130,Y-240,320*e,p.nang,.45*e);done();tag(960,170,'còn bị giẫm = còn được cần',{p:s.on('còn bị giẫm',.6,.2),size:66,b:'#f2245f'});tienCanh(p,{trai:0,phai:0,tren:0});vignette(.3,p.toi)},
'cau-biet-tinh'(s){const p=SG,dA=s.on('Cầu càng dài',2.6,.1,inOut),dB=s.on('cầu nối tới',1.5,.2,inOut),stp=s.hit('là dừng'),mt=s.hit('máy tính'),h=lerp(.17,.44,dA)+.16*dB,wb=stp>0?exp(-stp*4)*sin(stp*24)*8:0,zc=s.on('Người ta đo',1,.2,inOut)*(1-s.on('Không con nào',.9,.4,inOut));camera(lerp(960,760,zc),lerp(540,lerp(1000,60,h),zc*.8),lerp(1.02,1.5,zc));thamLa(p,'v',{s:1.05});
  const D=[700,1000],A=[190,60],B=[1210,60],L=u=>[lerp(D[0],A[0],u),lerp(D[1],A[1],u)],R=u=>[lerp(D[0],B[0],u),lerp(D[1],B[1],u)];
  // hai cành chữ V
  const canh=(a,b)=>{g.lineCap='round';g.save();g.translate(14,24);line(...a,...b,alpha('#052226',.4),130);g.restore();line(...a,...b,'#5a3a2e',122);const n=[(b[1]-a[1]),-(b[0]-a[0])],m=hypot(...n),o=q=>[n[0]/m*q,n[1]/m*q];const e1=o(34),e2=o(-40);line(a[0]+e1[0],a[1]+e1[1],b[0]+e1[0],b[1]+e1[1],'#7d5340',38);line(a[0]+e2[0],a[1]+e2[1],b[0]+e2[0],b[1]+e2[1],'#442a26',34);for(let i=0;i<16;i++){const u=rand(i+a[0]),e=o(90*(rand(i+4)-.5));at(lerp(a[0],b[0],u)+e[0],lerp(a[1],b[1],u)+e[1],atan2(b[1]-a[1],b[0]-a[0]),1);i%4===0?oval(0,0,46,15,p.reu):box(-34,-4,68,7,i%2?'#442a26':'#7d5340',4);done()}};
  canh(D,L(1.25));canh(D,R(1.25));line(D[0],D[1],D[0]+10,1250,'#5a3a2e',150);
  const l=L(h),r=R(h),cu=cong([L(1.2),L(.6),L(.06),[D[0],D[1]-20],R(.06),R(.6),R(1.2)]);soiMui(cu,{col:'#ffffff',w:9,dam:.3,hat:0});
  const w=r[0]-l[0],y=(l[1]+r[1])/2,N=Math.ceil(w/2/84);for(let j=-N;j<=N;j++){const x=(l[0]+r[0])/2+j*84,over=(w/2+34-abs(j*84))/60;if(over<=0)continue;const q=outBack(clamp(over)),f=[[66,30],[6,84],[-72,34],[66,-30],[6,-84],[-72,-34]];for(const e of[26,-26])kienTren(x+(e>0?0:30),y+e+wb*sin(j+e),(j>0?PI:0),.82*q,{k:e>0?KHO:{...KHO,dau:dark(KHO.dau,.12),nguc:dark(KHO.nguc,.15)},moc:1,L1:50,L2:62,feet:f,shut:blink(s.t,j),look:[.4,0]})}
  const c=cong([L(1.25),L((1.25+h)/2),L(h+.03),[l[0]+50,y],[(l[0]+r[0])/2,y],[r[0]-50,y],R(h+.03),R((1.25+h)/2),R(1.25)]);soiMui(c,{col:p.mui,w:14});dan(c,{n:15,s:.7,v:210,k:KHO,rong:14,mang:i=>i%2?1+i%4:0});
  if(stp>0){ring((l[0]+r[0])/2,y,lerp(w*.75,w*.62,outBack(stp*3)),alpha('#fff066',1-smooth((stp-.6)*2)),12)}
  done();g.save();
  // hai thước đo
  const kq=s.on('đường càng ngắn',.6,.3),kt=s.on('tốn kiến',.6,.3);
  if(kq>0){g.save();fade(kq);box(1385,130,440,190,'#0a3f49',18);text(1605,180,'đường phải đi',46,{c:'#fff2a0'});bar(1420,230,370,52,lerp(1,.4,(h-.17)/.43),{c:'#ffe45e',b:'#06282f'});g.restore()}
  if(kt>0){g.save();fade(kt);box(1385,352,440,250,'#0a3f49',18);text(1605,402,'kiến kẹt làm cầu',46,{c:'#ffd0b0'});const m=round(lerp(3,14,(h-.17)/.43));for(let i=0;i<14;i++){const xx=1440+(i%7)*55,yy=482+floor(i/7)*72;if(i<m)conTren(xx,yy,-PI/2,.32,10,KHO);else dot(xx,yy,7,'#06282f')}g.restore()}
  tag(330,955,'Eciton hamatum',{p:s.on('em họ',.6,.1),size:54,b:'#8a3b16'});
  if(mt>-.4){const u=clamp((mt+.4)/.4),y0=815-300*sin(u*PI)*(1-u)-30*max(0,sin(clamp((mt)/.3)*PI)),mx=lerp(2150,1600,outCubic(u)),pr=mt>.35?abs(sin((mt-.35)*7)):0;at(mx,y0,.1+1.2*(1-u),1);box(-134,-176,280,368,'#052226aa',24);box(-150,-190,280,368,'#2b3058',24);box(-150,-190,280,30,'#4b5390',20);box(-126,-150,232,84,'#d8f0b0',10);text(-10,-106,mt>.4?'? ? ?':'0',62,{c:'#1c3a20'});for(let i=0;i<12;i++){const pp=i===5&&pr>.5?4:0;box(-122+(i%4)*60,-40+floor(i/4)*66+pp,50,50-pp,i===5?'#f2245f':i%4===3?'#ff8a2a':'#8fa3c9',10)}done();if(mt>.1)kienTren(1500+60*outCubic((mt-.1)/.4),905-24*outCubic((mt-.1)/.4),-1.0,1.0,{k:KHO,di:mt<.5?mt*300:0,look:[.4,0]})}
  done();vignette(.25,p.toi)},
'cau-tan'(s){const p=SG,n=s.on('Chẳng còn ai',.6,.0),b=s.on('Sáu buông chân',.5,.35),tb=s.at('Sáu buông chân'),q=clamp((s.t-tb)/1.5),e=s.on('chưa từng có',.9,.6),sag=62;camera(lerp(960,1060,smooth(q)),560,lerp(1.1,1.16,smooth(q)));vucNen(p,900,{sx:500});lightShafts({n:6,c:p.nang,a:.26});haiLa(p);soiMui(cong([[-600,VY+4],[VX1+6,VY+6]]),{col:p.mui,w:12,dam:1-.5*q});soiMui(cong([[VX2-6,VY+6],[2500,VY+4]]),{col:p.mui,w:12});
  // Sáu ở giữa buông trước, hai nửa cầu tháo dần ra hai bờ, con ngoài cùng đứng dậy trèo về phía bờ mình
  const C=cCau(sag),N=7;for(let r=1;r>=0;r--)for(let i=0;i<N;i++){const u=(i+.5+(r?.5:0))/N;if(u>1)continue;const sau=!r&&i===3,xa=abs(u-.5)*N,T0=sau?tb:tb+.25+xa*.36+(r?.16:0),g0=s.t-T0,hh=u<.5?-1:1,d=diem(C,u*C.dai);
    if(g0<=0){const ru=q>0&&!sau?outBack(clamp((s.t-tb)/.6))*110*pow(1-abs(u-.5)*2,1.4):0;kienTren(d[0]+hh*ru*.3,d[1]+(r?9:0)+ru,d[2]-hh*ru*.006,1.06,{k:r?{...p.k,dau:dark(p.k.dau,.3),nguc:dark(p.k.nguc,.35),bung:dark(p.k.bung,.3)}:p.k,moc:1,sau,L1:52,L2:62,feet:[[70,14],[4,72+7*sin(s.t*3+i)],[-66,14],[70,-14],[4,-72],[-66,-14]],look:sau?[.2,-.6]:[.6,0],shut:sau?undefined:blink(s.t,i*.7)})}
    else if(!sau){const x=d[0]+hh*g0*760,tr=hh>0?x<VX2:x>VX1;if(x>-260&&x<2300)conNgang(x,tr?lerp(d[1]+40,VY-6,clamp(g0*3)):VY+2,.92,g0*760/.92,p.k,{dir:hh,rot:tr?-.12*hh:0})}}
  // con cuối cùng chạy qua
  const vv=330,xs=[1250,1010,520,130];xs.forEach((x0,i)=>{const x=x0+vv*s.t;if(x<2300)conNgang(x,yCau(x,sag)-(x>VX1&&x<VX2?14:-2),.92,x/.92,p.k,{mang:[1,0,3,0][i]})});
  // Sáu: buông, đu sang bờ phải, ngoái lại
  const gs=s.t-tb;if(gs>0){const u=clamp(gs/1.05),x=lerp(960,1500,inOut(u)),y=u<1?lerp(yCau(960,sag),VY+4,u)-190*sin(u*PI):VY+4,quay=e>.05;kien(x,y,lerp(1.05,1.5,u),{k:p.k,sau:1,dir:quay?-1:1,di:u<1?x/1.2:0,rot:-.4*sin(u*PI),look:quay?[.7,.3]:[.4,0],gat:quay?.06:0,cuoi:quay?.6:.2,lid:quay?.12:0})}
  if(e>0){for(let i=0;i<14;i++){const u=frac(e*.0+s.t*.35+rand(i));g.save();fade(sin(u*PI)*.8*e);dot(lerp(VX1+20,VX2-20,rand(i+3)),VY+50*sin(rand(i+3)*PI)-60*u,5+5*rand(i),p.mui);g.restore()}}
  done();tienCanh(p,{trai:0,phai:0});vignette(.3,p.toi)},
});
