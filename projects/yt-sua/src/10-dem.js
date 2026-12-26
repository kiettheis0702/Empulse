// ===== CHƯƠNG 1: đêm của những bụi cây
KZ.enter({'mot-nguoi':{type:'wipe',dir:'left',len:.55},'chuyen-that':{type:'fade',len:.5,c:'#3b1a26'},'loi-don':{type:'push',dir:'left',len:.6},'cau-hoi':{type:'cut'}});
const DV=600;
function quaiLang(){}
KZ.film({
'chay-bui'(s){const p=GIO.toi,tb=s.at('holding their belly')-.35,stop=DV*tb,v=t=>t<tb?DV*t:stop,cx=min(DV*s.t,stop-0)-0,z=lerp(1.34,1,smooth(s.t/2.4)),K=s.on('holding their belly',.7,.2,inOut);
  camera(lerp(1010,960,smooth(s.t/2)),lerp(680,560,smooth(s.t/2.2))+30*K,z+.14*K);lang(p,{dx:cx,trang:[1560,190,92]});
  const X=x=>x-cx, run=(id,x0,y,sc,sd,sp)=>{const bx=stop+x0*.42+960,xx=x0+960+DV*s.t*(sp||1),q=(xx-(bx-160))/220;if(q>=1.02)return;const j=clamp(q),up=sin(j*PI)*210;g.save();if(j>.75)fade((1.02-j)/.27);dan(id,X(xx),y-up,sc*(1-.18*j),{pose:'chay',sp:1.9,om:1,tai:.85,lean:.13+.5*j,seed:sd,mood:.9,smile:-.45,open:.35+.3*abs(sin(s.t*7+sd)),look:[.7,.1]});g.restore()};
  // chum sữa bị xô đổ
  const c0=stop*.22+1100,q0=s.t-(c0-960-150)/DV;const cq=clamp(q0/.6);
  // bụi cây ở đích
  const rg=smooth((s.t-tb+.2)/.5),B=i=>stop+[330,760,1190,1640,2060][i];for(const i of[1,3])buiCay(X(B(i)),850,.94,{c:dark(p.bui,.12),key:'x',seed:i+2,rung:rg*(.6+.4*sin(s.t*3+i)),mat:smooth((s.t-tb-.3-i*.1)/.6),nhin:[.3*sin(s.t+i),.4]});
  run('hoi',430,880,1.12,4);run('bim',30,872,1.1,2);run('xoan',-420,884,1.14,7);
  at(X(c0)+cq*230,968,cq*1.75,.86);chum(0,0,1,0,{can:cq>.5});done();if(q0>.12){g.save();fade(.95);const w=outCubic((q0-.12)/1)*300;oval(X(c0)+300+w*.4,976,w*.75,20,KEM);oval(X(c0)+320+w*.9,990,w*.35,12,KEM);g.restore();for(let i=0;i<9;i++){const k=(q0-.12)/.7;if(k<1)dot(X(c0)+230+180*k*(.3+rand(i)),900-190*sin(k*PI)*(.4+rand(i+4)),12*(1-k)+3,KEM)}}
  run('ba',150,985,1.62,1);run('rau',-330,1000,1.7,3);
  for(const i of[0,2,4])buiCay(X(B(i))-60,1046,1.08,{c:p.bui,key:'g',seed:i+11,rung:rg*(.7+.3*sin(s.t*2.3+i*2)),mat:smooth((s.t-tb-.45-i*.12)/.6),nhin:[.5*sin(s.t*.9+i),.5]});
  // đứa đến muộn: hết bụi, nhảy lò cò chờ
  {const xd=stop+1010,xm=stop-160+1170*(s.t-tb-.25)/1.35,q=min(xm,xd),h=xm>=xd;if(xm>stop-160)dan('be',X(q),1046-(h?abs(sin(s.t*8))*34:0),1.25,{pose:h?'dung':'chay',om:1,tai:.8,seed:5,mood:1,smile:-.5,open:.4,dir:h&&sin(s.t*2.4)>0?-1:1,look:[.8,-.1],lean:h?.06*sin(s.t*8):.14,sp:1.9})}
  // bụi tung
  for(let i=0;i<5;i++){const k=frac(s.t*1.7+i*.2);if(s.t<tb)dot(1000-cx*0-200-340*k-i*150,1010-50*k,30*k+8,alpha(p.duong,.5*(1-k)))}
  if(rg>0)for(let i=0;i<16;i++){const k=frac(s.t*.7+i/16);g.save();fade(rg*(1-k));at(150+i*112+30*sin(s.t+i),760-240*sin(k*PI)+k*200,k*6+i,1.3);path('M0 0Q13-20 0-44Q-13-20 0 0Z',i%2?p.co:'#ffb56a');done();g.restore()}
  done();laTruoc(-30-cx*1.5%2600*0,1180,1.05,.5,p.toi,{seed:2});laTruoc(1960,1180,1,-.5,p.toi,{seed:4});vignette(.3,p.toi)},
'mot-nguoi'(s){const p=GIO.toi,f=s.on('finished the cup',.7,.45,inOut),e=s.on('finished the cup',.45,-1.0),x=s.on('asked for another',.6,.25,outBack),ua=clamp(f-e),z=lerp(1.02,1.24,smooth(s.t/3))+.1*x;
  camera(lerp(980,930,x),lerp(560,520,smooth(s.t/3)),z);lang(p,{dx:300,trang:[1330,230,150],y:800});
  // người chạy trễ ở nền
  const r=s.t*430-500;for(const [i,id]of['bim','hoi','be'].entries())dan(id,r-i*210,838,.66,{pose:'chay',om:1,tai:.8,seed:i*2,mood:.8,smile:-.4,open:.5,lean:.14});
  buiCay(1830,850,.8,{c:p.bui,key:'n',seed:4,rung:.7,mat:1,nhin:[-.9,.1]});buiCay(60,850,.7,{c:dark(p.bui,.1),key:'n2',seed:8,rung:.5,mat:1,nhin:[.9,.1]});
  tuongDa(836,250,{dx:60,c:p.tuong,key:'toi'});
  // bò ngó cốc rỗng
  const bk=s.on('asked for another',.8,-.1,outBack);if(bk>0)bo(lerp(2600,1730,bk),1130,1.5,{dir:-1,look:[.6,-.1],mood:.8,cui:-.02,open:.15,smile:-.1});
  const uong=ua,R=[lerp(lerp(84,100,uong),148,x),lerp(lerp(-96,-150,uong),-112,x)];
  dan('la',880,836,2.05,{pose:'ngoi',lh:[-62,-6],rh:R,ria:e,look:uong>.5?[.2,-.6]:x>.3?[.8,.1]:[.5,.1],shut:uong>.75?1:undefined,smile:.9,open:x*.45*(.6+.4*sin(s.t*9)),mood:x*.9,nod:-.16*uong,cam(){coc(0,36,.62,{rot:-1.05*uong+.12*x*sin(s.t*8),sua:uong>.5||e>0?.0:.85})}});
  if(x>0)for(let i=0;i<3;i++){g.save();fade(x*.8);ring(1196,560,60+i*30+12*sin(s.t*6),KEM,5,-.9,-.2);g.restore()}
  done();laTruoc(-20,1200,1.1,.5,p.toi,{seed:2});laTruoc(1960,1210,.9,-.6,p.toi,{seed:7});vignette(.32,p.toi)},
'chuyen-that'(s){const k=inOut(s.t/(s.at('But there')+1.1)),c=s.on('cups like this',.6,.2,outBack),o=s.on('first odd one',.8,.4),z=lerp(3.1,1,k)*(1+.34*o);
  // hố khai quật: các lớp đất, dây mốc, thang
  bg('#8fd9c0','#f7e6bd');camera(960+lerp(60,-40,k)+150*o,lerp(512,560,k)-40*o,z);
  stamp('hoDat',-300,-200,2520,1600,()=>{g.translate(300,200);const L=['#f2c98f','#e29a63','#c8683f','#a14a3c','#74313a','#532432'];L.forEach((c,i)=>{const y=[-160,60,210,380,590,820][i];g.beginPath();g.moveTo(-320,1500);for(let x=-320;x<=2300;x+=60)g.lineTo(x,y+18*sin(x/170+i*2)+9*sin(x/61+i));g.lineTo(2300,1500);g.closePath();fill(c);for(let j=0;j<26;j++){const x=-280+rand(i*50+j)*2500,yy=y+40+rand(i*70+j)*150;j%5===0?xoan(x,yy,16,alpha(KEM,.3),4,1.6,j):oval(x,yy,8+22*rand(j+i),5+7*rand(j*3),j%2?dark(c,.16):lite(c,.18),rand(j))}});
    // mảnh gốm, xương trong đất
    for(let i=0;i<9;i++){at(140+i*210+50*rand(i),290+260*rand(i+30),rand(i)*TAU,1);poly([[-34,-20],[20,-30],[36,8],[-10,30]],i%2?DAT2:'#f0b98a');line(-26,-8,26,-14,KEM,6);done()}});
  for(const d of[-1,1]){line(960+d*700,850,960+d*700,240,'#8a4a34',16);line(960+d*700,250,960+d*1200,190,KEM,4)}line(260,262,1660,262,KEM,4);for(let i=0;i<9;i++)poly([[320+i*160,262],[372+i*160,262],[346+i*160,300+6*sin(s.t*2+i)]],i%2?BH2:'#ff7a5a');
  box(-400,936,2800,400,'#5e2a35');box(-400,936,2800,16,'#8a4a44');for(let i=0;i<20;i++)oval(-100+i*113,990+40*rand(i),26*rand(i+3)+8,8,'#7a3b42');
  at(1660,940,.12);for(const d of[-1,1])line(d*46,0,d*34,-640,'#c98a4a',18);for(let i=0;i<8;i++)line(-44+i*1.4,-50-i*78,44-i*1.4,-50-i*78,'#e0a45c',14);done();
  at(330,930);box(-120,-30,240,30,'#c98a4a',6);coc(0,-30,lerp(.95,1.32,c),{sua:0,sang:.5*c});done();if(c>0)for(let i=0;i<5;i++)spark(330+cos(i*1.26+s.t)*150,800+sin(i*1.26+s.t)*110,9*c,KEM);
  at(560,944,-.5);line(0,0,0,-150,'#8a4a34',16);path('M-22-150H22L30-216Q0-236-30-216Z','#ffe0a0');done();
  binhGom(960,548,1,{xoay:s.t*.05,ve(){line(-460,112,460,112,NAU,5);hinhGom('nha',330,112,1.6);hinhGom('bui',-330,112,1.9);hinhGom('bui',-262,112,1.5);
     for(let i=0;i<4;i++){const u=frac(i/4+s.t*.11),x=lerp(60,-300,u);g.save();fade(min(1,u*9,(1-u)*7));hinhGom('chay',x,112,1.55,{dir:-1,seed:i*2});g.restore()}
     for(let r=0;r<2;r++)for(let i=0;i<4;i++)box(122+i*34-(r%2)*14,72+r*20,30,17,NAU,4);hinhGom('ngoi',176,72,1.55,{bung:o})}});
  if(o>0){glow(1136,520,300,VANG,.4*o)}
  dom(1440,lerp(300,430,o),.86,{dir:-1,glow:.9,look:[.6,.5],smile:.9,lh:[-90,60]});
  done();vignette(.35,'#2a0f1c')},
'coc-truyen'(s){const P=[['#c8553d','#f4b27a','#8f3230',0],['#2f8f86','#bfeccb','#12606a',1],['#7a3f63','#f3a27a','#4a2446',2],['#33598a','#a9d7e6','#1f3560',3],['#ff9f6e','#ffe6b8','#c8553d',4]],t0=.25,t1=s.at('the last pair')-.35,n=5,u=clamp((s.t-t0)/(t1-t0))*(n-1),i=min(n-2,floor(u)),f=smooth(clamp((u-i-.38)/.5)),BW=1500,cu=(i+f)*BW,last=s.on('the last pair',.8,.35,inOut);
  const cam=cu;camera(960+cam*0,540,1+.16*last);for(let j=0;j<n+1;j++){const q=P[min(j,n-1)],x=j*BW-cam;if(x>W+BW||x<-BW*1.4)continue;const L=x+960-BW/2;clip(()=>g.rect(L-2-(j?0:900),-200,BW+4+(j?0:900)+(j>=n-1?1500:0),1500),()=>{box(L-900,-200,BW+2600,1500,vgrad(0,H,q[0],q[1]));g.save();fade(.35);for(let a=0;a<7;a++)for(let b=0;b<3;b++)xoan(L+110+a*230+(b%2)*110,130+b*250,60,q[1],9,2.3,(a+b)%2*PI+s.t*.1);g.restore();nenThoi(j,L,q,s.t)});
     box(L-(j?0:900),930,BW+(j?0:900)+(j>=n-1?1500:0),240,q[2]);rang(L-(j?0:900),L+BW+(j>=n-1?1500:0),930,34,j>=n-1?60:30,q[2]);for(let a=0;a<(j>=n-1?22:11);a++)xoan(L+70+a*140,1000,34,q[1],7,2)}
  const tay=[[NG.ba,'#a63f45',VANG],[NG.xoan,'#d99a3e',KEM],[NG.rau,'#7f9a4a',KEM],[NG.bim,'#7a4a86','#ffd9a0'],[NG.la,'#3cc0a0',KEM]];
  const xc=960,arc=sin(f*PI)*230,kk=f>.5?i+1:i,hy=760;
  for(let j=0;j<n;j++){const x=j*BW-cam+960;if(abs(x-960)>1500)continue;const near=clamp(1-abs(cu/BW-j)*2.2);const y=hy+lerp(150,0,smooth(near*1.6));if(j===n-1){tayToSau(x-70,y+20,1.35,{da:tay[j][0].da,ao:tay[j][1],vien:tay[j][2],rot:.22});tayToSau(x+70,y+20,1.35,{da:tay[j][0].da,ao:tay[j][1],vien:tay[j][2],dir:-1,rot:-.22})}else tayToSau(x,y,1.5,{da:tay[j][0].da,ao:tay[j][1],vien:tay[j][2],dir:j%2?-1:1})}
  at(xc,hy-arc,sin(f*TAU)*.22);coc(0,0,1.75+.1*last,{k:u>=n-1?4:P[kk][3],sua:.82,sang:.25});done();
  for(let j=0;j<n;j++){const x=j*BW-cam+960;if(abs(x-960)>1500)continue;const near=clamp(1-abs(cu/BW-j)*2.2),y=hy+lerp(150,0,smooth(near*1.6));if(j===n-1){for(const d of[-1,1])for(let a=0;a<4;a++){const yy=y-90+a*26;g.save();g.lineCap='round';line(x+d*(118-a*4),yy+10,x+d*(52-a*2),yy,dark(tay[j][0].da,.2),30);line(x+d*(118-a*4),yy+8,x+d*(52-a*2),yy-2,a%2?tay[j][0].da:lite(tay[j][0].da,.07),24);g.restore()}}else{const pp=smooth((.24-abs(cu/BW-j))/.14);g.save();fade(pp);tayToTruoc(x+(1-pp)*40*(j%2?-1:1),y,1.5,{da:tay[j][0].da,dir:j%2?-1:1});g.restore()}}
  if(f>.45&&f<.95&&u<n-1)burst(xc,hy-arc-110,(f-.45)*1.1,{n:16,r:300,c:[KEM,VANG,BH],size:15,dur:.55});if(last>0){g.save();fade(.5*last);rays(960,650,{n:16,r:1500,c:KEM,a:.16});g.restore()}done();vignette(.28,'#2a0f1c')},
'loi-don'(s){const p=GIO.sang,a=s.at('hiding a second')-.3,b=s.at('is a cow')-.3,c=s.at('is cheating')-.35,ph=s.t<a?0:s.t<b?1:s.t<c?2:3,sw=a-.5,x0=smooth((s.t-sw)/.45);
  if(x0<1){const z=1+.9*inCubic(x0);g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);dayGieng(s.t,s.t/max(.5,sw));g.restore();if(x0<=0){vignette(.4,'#0a2230');return}}
  g.save();if(x0<1){g.beginPath();g.arc(960,540,max(.01,x0*1250),0,TAU);g.clip()}
  const mk=smooth((s.t-b)/.6),mc=smooth((s.t-c)/.6);camera(lerp(lerp(900,1010,mk),915,mc),lerp(520,500,mk),1.1+.02*sin(s.t)+.05*mc);lang(p,{dx:900,y:790,trang:[300,190,80]});
  tuongDa(806,70,{dx:200,c:p.tuong,key:'sg',x0:1120,x1:1340});dan('la',1222,806,.6,{pose:'ngoi',rh:[96,-140+12*sin(s.t*2)],nod:-.08,ria:1,shut:sin(s.t*2)<-.3?1:undefined,cam(){coc(0,36,.62,{rot:-.8})}});
  gieng(960,1000,1.15);
  const nv=(id,x,y,sc,d,sd,on)=>dan(id,x,y,sc,{dir:d,seed:sd,mood:.7,smile:on?.2:.4,open:on?talk(s.t+sd):0,look:[.5,ph?-.75:-.1],nod:on?.05*sin(s.t*8):0,rh:on?[92,-150-10*sin(s.t*6)]:undefined});
  nv('hoi',215,960,1.42,1,1,ph===2);nv('ba',530,1040,1.62,1,2,ph===1);nv('bim',1420,1040,1.6,-1,3,ph===3);nv('rau',1700,965,1.45,-1,4,ph===2);
  if(ph){const t=s.t-[0,a,b,c][ph],k=outBack(t/.4);const tx=[0,640,1500,1330][ph],ty=[0,640,560,640][ph];for(let i=0;i<3;i++)dot(lerp(tx,960,.25+i*.2),lerp(ty,360,.2+i*.22),(12+i*9)*k,KEM);
    at(960,320,0,k);const bb=()=>{for(const [x,y,r]of[[-250,20,150],[-130,-90,150],[40,-120,160],[200,-70,150],[290,40,140],[150,120,150],[-60,130,160],[-190,110,130]])g.moveTo(x+r,y),g.arc(x,y,r,0,TAU);g.rect(-250,-120,500,240)};g.save();g.translate(8,14);g.beginPath();bb();fill('#a8603c55');g.restore();g.beginPath();bb();fill(KEM);
    if(ph===1){g.save();g.beginPath();g.rect(-460,-330,920,535);g.clip();dan('la',-20,330,1.72,{seed:1,smile:.2,mood:-.7,look:[-.8,.1],lh:[-90,-60],rh:[96,-60]});for(const d of[-1,1]){at(-20+d*35,96+d*4,d*.2,1.3+.08*sin(s.t*7+d));path('M-6-46C6-50 10-34 12-24C34-20 36 24 6 34C-20 40-34 10-22-10C-14-20-8-30-6-46Z',d<0?'#ff8fa6':'#ff6f7f');path('M-10 10Q6 26 20 6','#ffffff88',6);done()}for(const d of[-1,1])arrow(-20+d*330,60,-20+d*150,90,d<0?'#ff8fa6':'#ff6f7f',17,(t-.3)/.4);g.restore()}
    if(ph===2){at(0,14,0,.92);bo(-30,205,1.05,{look:[-.6,.1],mood:-.5,smile:.2});path('M-150-96C-170-10-160 60-140 92Q-40 124 60 92C90 40 90-30 76-92Q-30-120-150-96Z','#3cc0a0');path('M-156 74Q-40 112 70 74L66 98Q-40 132-146 98Z',KEM);path('M90-70C80-116 60-124 84-172C96-148 120-150 134-140C118-120 116-94 112-70Z','#a63a2c');done()}
    if(ph===3){dan('la',-30,220,1.32,{seed:2,smile:.9,mood:-.3,look:[-.9,0],nod:-.05,ria:.0,rh:[84,-120],lhT:0,lh:[-104,-52],camT(){coc(6,30,.6,{rot:-1.9,sua:0})}});g.save();g.lineCap='round';curve(-226,150,-256,150,-258,206,'#ffffff',18);curve(-226,150,-256,150,-258,206,'#dff3ea',7);g.restore();path('M-320 176H-196L-212 236H-304Z','#a5683d');oval(-258,178,62,13,'#ffffff');for(let i=0;i<4;i++){const q=frac(s.t*2+i/4);dot(-258+50*(rand(i)-.5)*2*q,172-40*sin(q*PI),6,'#ffffff')}}
    done()}
  done();laTruoc(1950,1190,.9,-.5,p.bui,{seed:3});laTruoc(-30,1200,.8,.5,p.bui,{seed:5});g.restore();if(x0<1)ring(960,540,x0*1250,KEM,22)},
'cau-hoi'(s){const p=GIO.sang,k=s.on('What is going on',.7,.1),z=s.on('inside that belly',1.2,.1,inCubic),wr=s.on('All wrong',.2,.15);camera(960,lerp(560,610,z),1.02+.05*s.p+2.6*z);
  bg('#7fdcc2','#d8f2cf','#ffe2b4');rays(960,610,{n:18,r:1600,c:KEM,a:.28,sp:.015});for(let i=0;i<10;i++){g.save();fade(.35);xoan(110+i*200,120+90*(i%2),58,BH2,9,2.2,i%2*PI);g.restore()}doiKhau(700,p.xa2,{n:4});doiKhau(860,p.giua,{amp:20,n:3});
  dan('la',960,1180,3.75,{bung:.08+.92*k,look:[sin(s.t*1.6)*.9,.5],mood:.9,smile:.1,open:0,lh:[-96,-20],rh:[102,-20],nod:.03*sin(s.t*2)});
  const nv=(id,x,y,sc,d,sd,ln)=>dan(id,x+(1-outCubic(s.t/.5-sd*.05+.6))*-d*340,y,sc,{dir:d,seed:sd,look:[.8,.35+.3*k],lean:ln,mood:lerp(.3,1,k),smile:.1,open:k*.55+(wr&&s.t<1.4?talk(s.t+sd)*.4:0),nod:.1});
  nv('hoi',330,1010,1.75,1,1,.16);nv('rau',1600,1010,1.8,-1,2,.16);nv('ba',210,1240,2.35,1,3,.2);nv('bim',1730,1250,2.35,-1,4,.2);
  if(k>0){glow(975,690,520*k,'#ffe08a',.5*k)}done()},
});
// phông từng thời cho cảnh chuyền cốc
function nenThoi(j,L,q,t){const y=930;if(j===0){nhaDat(L+330,y,1.15,{key:'ct',tuong:'#b34a3a',mai:'#e9b35a'});nhaDat(L+1180,y,.95,{key:'ct2',tuong:'#d9764f',mai:'#dca255',v:1});cayLa(L+780,y,1.1,'#2c8f7f');cayLa(L+30,y,1.2,'#1f7f74')}
  else if(j===1){for(const [x,h]of[[180,420],[420,560],[1120,520],[1330,400]]){path(`M${L+x-70} ${y}L${L+x-54} ${y-h}Q${L+x} ${y-h-34} ${L+x+54} ${y-h}L${L+x+70} ${y}Z`,mix(q[2],'#ffffff',.12));path(`M${L+x+14} ${y}L${L+x+18} ${y-h-20}L${L+x+54} ${y-h}L${L+x+70} ${y}Z`,q[2]);xoan(L+x-16,y-h*.6,28,BH,6,2)}dot(L+780,300,130,'#e9b04a');dot(L+780,300,104,'#d2902f');xoan(L+780,300,84,KEM,12,3.2,t*.2);for(let i=0;i<12;i++)poly([[L+780+cos(i*PI/6)*146,300+sin(i*PI/6)*146],[L+780+cos(i*PI/6+.12)*200,300+sin(i*PI/6+.12)*200],[L+780+cos(i*PI/6+.24)*146,300+sin(i*PI/6+.24)*146]],'#e9b04a')}
  else if(j===2){for(const [x,w,h]of[[60,300,430],[1080,340,480]]){box(L+x,y-h,w,h,'#f3d9b1');for(const u of[0,.5,1])box(L+x+u*(w-24),y-h,24,h,'#5a2a35');box(L+x,y-h*.55,w,22,'#5a2a35');line(L+x+10,y-10,L+x+w/2,y-h*.5,'#5a2a35',18);poly([[L+x-50,y-h],[L+x+w/2,y-h-230],[L+x+w+50,y-h]],'#c8553d');for(let i=0;i<4;i++)line(L+x-20+i*30,y-h-20-i*44,L+x+w+20-i*30,y-h-20-i*44,'#8f3230',7);box(L+x+w*.6,y-h*.45,70,90,VANG,8);line(L+x+w*.6+35,y-h*.45,L+x+w*.6+35,y-h*.45+90,'#5a2a35',8)}cayLa(L+620,y,1.3,'#4f8f5a');cayLa(L+840,y,1,'#d98a34')}
  else if(j===3){for(let i=0;i<5;i++){const x=L+40+i*300,h=420+130*rand(i+2);box(x,y-h,236,h,i%2?'#28446f':'#3d6a9c',10);box(x+190,y-h,46,h,'#1f3560',10);for(let r=0;r<5;r++)for(let c=0;c<3;c++)box(x+22+c*56,y-h+34+r*84,34,50,rand(i*9+r*3+c)>.35?VANG:'#1f3560',6);box(x+60,y-h-60,34,64,'#1f3560');smoke(x+76,y-h-64,{n:5,h:160,w:16,c:'#d8ecf2',sp:.1,lean:60})}}
  else{for(let r=0;r<6;r++)for(let c=0;c<16;c++)box(L+c*170+6,70+r*142,158,130,(r+c)%2?'#ffd9a0':'#ffc88a',10);for(let i=0;i<2;i++){const x=L+150+i*1000;box(x,340,460,26,'#8f3230',6);for(let c=0;c<5;c++){const h=90+50*rand(c+i*7);box(x+20+c*88,340-h,62,h,[BH2,'#ffffff','#ff7a5a',BH,VANG][c],12);box(x+30+c*88,340-h-18,42,22,'#8f3230',5)}}for(let i=0;i<2;i++){const x=L+560+i*430;line(x,-200,x,140,'#8f3230',7);path(`M${x-90} 210Q${x} 90 ${x+90} 210Z`,BH2);dot(x,214,26,'#fff7d0');glow(x,240,220,'#fff0b0',.7)}}}
function gieng(x,y,s){at(x,y,0,s);for(const d of[-1,1])line(d*120,-40,d*106,-330,'#8a4a34',22);line(-124,-300,124,-300,'#a5683d',20);poly([[-170,-316],[0,-420],[170,-316]],'#e9b35a');for(let i=0;i<9;i++)line(-140+i*35,-320,-60+i*15,-392,'#b98536',5);line(20,-300,20,-190,KEM,6);path('M-20-190H60L50-130H-10Z','#a5683d');line(-18,-172,58,-172,'#6b3a22',6);softShadow(0,6,190,24,.35);path('M-160-116H160L148 0Q0 24-148 0Z','#b58474');for(let r=0;r<3;r++)for(let i=0;i<5;i++)box(-150+i*62+(r%2)*-16+4,-112+r*38,54,32,[lite('#c99a86',.12),'#c99a86',dark('#c99a86',.14)][(r*2+i)%3],12);oval(0,-116,162,28,dark('#c99a86',.1));oval(0,-116,130,19,'#12606a');done()}
// nhìn từ đáy giếng lên: năm cái đầu chụm quanh miệng giếng, thì thầm
function dayGieng(t,k){bg('#0f2b38');for(let r=0;r<6;r++){const R=1180-r*150,n=14;for(let i=0;i<n;i++){const a=i/n*TAU+(r%2)*PI/n+.02*r;g.beginPath();g.arc(960,540,R,a+.02,a+TAU/n-.02);g.arc(960,540,R-138,a+TAU/n-.025,a+.025,true);g.closePath();fill(mix('#16404c','#c99a86',(r*.13)+.12*rand(i+r*9)))}}
  dot(960,540,440,'#7fdcc2');clip(()=>g.arc(960,540,432,0,TAU),()=>{box(400,60,1120,960,vgrad(100,980,'#7fdcc2','#fff2d2'));trangKhac(1130,360,64,'#fff7dd');for(let i=0;i<3;i++)cloud(760+i*230+20*t,300+i*170,.6,'#ffffff')});
  const L=[['ba',-.55],['rau',.75],['hoi',2.0],['be',3.2],['bim',4.35]];L.forEach(([id,a],i)=>{const on=floor(max(0,t*2.6))%5===i||floor(max(0,t*2.6+2))%5===i,c=NG[id],v=outBack(clamp(t/.35-i*.12+.75)),R=lerp(900,540,v)+8*sin(t*6+i);at(960+cos(a)*R,540+sin(a)*R*.93,a-PI/2+.06*sin(t*5+i*2),2.15);oval(0,60,96,62,c.ao);oval(0,34,54,26,c.vien);dauNguoi(c,{look:[on?0:.8*sin(t*3+i),on?-.5:.2],open:on?talk(t+i)*1.1:0,mood:.7,smile:.3,seed:i,t});done()});
  // gàu nước đang được kéo lên
  const q=smooth(k),r=lerp(230,74,q),x=960+40*sin(t*2.2)*(1-q),y=lerp(700,540,q);line(x,y,960,470,KEM,lerp(16,6,q));dot(x,y,r,'#8a5230');dot(x,y,r*.86,'#a5683d');for(let i=-2;i<3;i++)line(x+i*r*.3,y-r*.8*sqrt(1-i*i*.09),x+i*r*.3,y+r*.8*sqrt(1-i*i*.09),'#8a5230',r*.05);for(let i=0;i<7;i++){const u=frac(t*1.3+i/7),z=1+u*u*5;dot(x+cos(i*2.4)*r*z,y+sin(i*2.4)*r*z,6+16*u,'#a8f0ff')}}
