// Trang bốn: nghề nghiệp (chạm → lần mò → khoá → tiêm → trút ruột → nhà máy)
KZ.enter({'tac-nghiep':{type:'wipe',dir:'left',len:.6},'lan-mo':{type:'iris',x:1190,y:330,len:.7},'tiem':{type:'flash',len:.3},'nha-may':{type:'zoom',x:960,y:560,len:.7}});
function toaNha(x,y,w,h,c,o={}){const {on=0,seed=1,t=T,loai=0}=o,L=mix('#ff7ac0',CHANH,on),C=c;box(x+10,y-h+14,w,h,'#12052e55',18);box(x,y-h,w,h,C,18);box(x+w*.72,y-h,w*.28,h,dark(C,.24),18);box(x+12,y-h+14,w*.55,12,lite(C,.3),6);
  if(loai===0){const n=floor((h-90)/64),m=max(2,floor(w/62));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const v=rand(seed+i*7+j*3)>.25;box(x+22+j*(w-36)/m,y-h+50+i*64,30,38,v?L:dark(C,.45),7);if(v)box(x+22+j*(w-36)/m,y-h+50+i*64,30,12,'#ffffff55',6)}}
  if(loai===1){dot(x+w*.45,y-h*.52,w*.3,dark(C,.55));at(x+w*.45,y-h*.52,t*(1+rand(seed)));for(let i=0;i<8;i++){const a=i/8*TAU;line(0,0,cos(a)*w*.23,sin(a)*w*.23,L,w*.09)}dot(0,0,w*.16,L);dot(0,0,w*.06,dark(C,.5));done();box(x+w*.15,y-h*.17,w*.6,18,L,9)}
  if(loai===2){for(let i=0;i<3;i++){const u=frac(t*.7+i/3);const py=y-h+40+(h-150)*.0+i*(h-90)/3;box(x+20,py,w*.62,(h-120)/3,dark(C,.5),12);box(x+26,py+6+((h-120)/3-34)*abs(sin(t*4+i)),w*.62-12,22,L,8)}}
  line(x+w*.2,y-h,x+w*.2,y-h-46,dark(C,.3),14);dot(x+w*.2,y-h-52,13,sin(t*5+seed)>0?L:dark(L,.5))}
function ribo(x,y,s,o={}){const {on=0,t=T,seed=0}=o,c=mix('#ff6fb0','#8fe04a',on);at(x,y+5*sin(t*6+seed),0,s);oval(0,-44,74,58,dark(c,.5));oval(0,-46,66,50,c);oval(-16,-62,30,16,lite(c,.5),-.3);oval(0,18,92,34,dark(c,.55));oval(0,15,84,27,lite(c,.12));eyes(0,-46,13,{gap:2.5,look:[sin(t+seed)*.6,.6]});done()}
KZ.film({
'tac-nghiep'(s){const t=s.t,ch=s.at('chạm vào')-.02,h=t-ch,vao=s.on('Nạn nhân',2.6,.6,outCubic),z=s.on('Nó không hề',2.2,.1,inOut);
  vimo('#06303a','#0f7f78','#bff26a',{b:'#7dffb8'});g.save();fade(.55);rungLong(1120,'#0b5a5c',{n:12,h:520,seed:11,w:50});g.restore();for(let i=0;i<7;i++)vkNho(frac(rand(i)+t*.012)*2300-190,120+rand(i+3)*860,.8+.5*rand(i),.4*(rand(i+8)-.5),1+i%5);
  camera(lerp(960,1100,z),lerp(540,500,z),1+.32*z);const bx=lerp(-560,900,vao),by=720+14*sin(t*1.1);
  khuan(bx,by,3.35,{rot:-.05+.012*sin(t*1.3),look:[.5,h>.1?-.9*0:.1],mood:0,smile:.8,open:.15+.12*sin(t*3),long:18,shut:blink(t,.4)});
  const tx=t<ch?lerp(1560,1190,smooth(t/ch))+70*sin(t*1.6)*(1-t/ch):1190,ty=t<ch?lerp(90,404,pow(t/ch,1.5))+36*sin(t*2.7)*(1-t/ch):404,k=clamp((t-ch+.7)/.7);tu(tx,ty+14*sin(t*1.1)*(h>0),.3,{rot:lerp(.5*sin(t*1.3),-.04,k),troi:1-k,lid:.36,look:[-.2,.6],h:92-14*bump(h,0,.12,.12,.4)});
  if(h>0){for(let i=0;i<2;i++)shock(1190,404,h-i*.16,{r:230,c:'#fff27a',w:18})}
  const q=bump(t,s.at('dài gấp')-.1,s.at('dài gấp')+.4,s.at('Nó không hề')-.3,s.at('Nó không hề'));if(q>0){for(let i=0;i<10;i++){const e=outBack(clamp(q*3-i*.2));if(e>0){const x=100+i*161+80;line(x-72*e,985,x+72*e,985,'#ffffff',12);line(x-72*e,966,x-72*e,1004,'#ffffff',10);line(x+72*e,966,x+72*e,1004,'#ffffff',10)}}g.save();fade(q);g.restore()}
  done();trangSo(s,'TRANG 4: NGHỀ NGHIỆP',bump(t,.3,.7,2.4,2.7));if(q>0)tag(420,170,'DÀI ×10',{p:q,size:64,b:'#6d3be0'});leafy(-10,1130,1.2,.4,{a:'#06303a',b:'#0f7f78'});vignette(.35)},
'lan-mo'(s){const t=s.t,sg=s.on('công tắc',.22,.05),X=lerp(300,1120,clamp(t/(s.at('công tắc')-.35))),S=1.02,wx=X;
  bg(mix('#0a0524','#6d2fae',sg),mix('#160a3c','#c93f9a',sg),mix('#241056','#ff9a7a',sg));if(sg<1){stars({n:0});motes(30,{c:'#8f6bff',r:6,a:.5*(1-sg)})}
  rungLong(700,mix('#1a0d44','#8a2f9c',sg),{n:18,h:520,seed:5,dx:t*14,w:40});rungLong(820,mix('#25125a','#6a1f86',sg),{n:11,h:380,seed:21,dx:t*30,w:54});
  const top=lungVk(850,{amp:20,c:mix('#4a1a86',MAN,sg)}),vt=[170,520,820,1330,1690],loai=[1,3,2,0,4];
  const den1=1-sg;if(den1>0){g.save();fade(den1*.9);glow(X,540,520,'#d9ff7a',.42);g.restore()}
  for(let i=0;i<5;i++){const x=vt[i],near=max(0,1-abs(x-X-210)/170),on=i===3?sg:0;tayNam(x,top(x)+8,1.75,loai[i],i===3?0:.12*sin(t*20)*near,{c:mix(mix('#ffb13d','#1d0b40',.55*(1-sg)*(1-near)),'#ffe34d',on),sang:on*1.2})}
  if(sg>0)rays(1330,790,{c:'#fff27a',a:.22*sg,n:20,r:1300});
  const reach=s.on('công tắc',.35,.4),F=dangDi(X/S,190);if(reach>0)F[3]=[lerp(F[3][0],(1330-X)/S+20,reach),lerp(F[3][1],-85-60*sin(reach*PI),reach)];const lean=.05*sin(X*.035);
  tu(X,top(X)+4,S,{chan:F,rot:lean+.03,look:[.8,.75],lid:lerp(.3,.12,sg),h:96+7*sin(X*.066),dauRot:-.05*sin(X*.035+1)});
  if(sg<1){g.save();fade(.62*(1-sg));dot(X+60,560,2200,rgrad(X+60,560,330,1100,'#05021200','#050212ee','#050212'));g.restore()}
  const f=s.hit('công tắc');if(f>0)shock(1330,770,f,{r:900,c:'#fff6b0',w:60});leafy(1900,1130,1.5,-.35,{a:'#12062e',b:'#2a1156'})},
'khoa-chan'(s){const t=s.t,c0=s.at('cạch'),kh=s.hit('khoá chặt'),sao=s.on('xoè',.9,-.1,outBack),X=960,Y=540;
  bg('#3a0f5c','#6d1f8c','#a92fd0');stamp('daVo',0,0,1920,1080,()=>{for(let j=0;j<15;j++)for(let i=0;i<20;i++){const x=i*104+(j%2)*52,y=j*80;dot(x,y,42,'#4a1470');dot(x,y,34,(i*7+j*3)%5?'#8e2fb8':'#b04ad6');dot(x-10,y-10,10,'#e0a0ff66')}});
  const sk=shake(18*exp(-max(0,t-c0)*7)*(t>c0?1:0)+22*exp(-max(0,s.hit('xoè')-.2)*5)*(sao>0?1:0));camera(960-sk[0],540-sk[1],1.02+.1*s.p,.05*sin(t*.8)+.1*s.p);glow(X,Y,760,'#ffe9a0',.25+.45*clamp(sao));if(sao>0)rays(X,Y,{c:'#fff27a',a:.24*clamp(sao),n:12,r:1400,sp:.05});
  for(let i=0;i<6;i++){const a=i/6*TAU+.26,tm=c0+i*.13-.06,k=seg(t,tm-.28,tm,inCubic),L=lerp(.62,1,k),fx=X+cos(a)*820*L*(1),fy=Y+sin(a)*470*L,kx=X+cos(a+.16)*520,ky=Y+sin(a+.16)*330-lerp(90,0,k),q=t-tm;if(k<1){g.save();fade(.35);dot(X+cos(a)*820,Y+sin(a)*470,50,'#1a0533');g.restore()}
    for(const[c,w1,w2]of[[dark(TIM,.7),70,54],[TIM,50,36],[lite(TIM,.45),12,9]]){line(X+cos(a)*120,Y+sin(a)*110,kx,ky,c,w1);line(kx,ky,fx,fy,c,w2)}dot(kx,ky,44,dark(TIM,.7));dot(kx,ky,30,CHANH);dot(kx-9,ky-9,9,'#fbffc9');
    at(X+cos(a)*820,Y+sin(a)*470,0,1.1);if(k>=1){for(const d of[0,1,2]){const b=a+d*TAU/3+q*.0;line(0,0,cos(b)*62,sin(b)*62,'#12402f',34);line(0,0,cos(b)*58,sin(b)*58,CHANH,20)}}done();dot(fx,fy,40,'#12402f');dot(fx,fy,28,CHANH);if(q>0){shock(X+cos(a)*820,Y+sin(a)*470,q,{r:240,c:'#ffffff',w:34,dur:.5});burst(X+cos(a)*820,Y+sin(a)*470,q,{n:9,r:190,size:18,dur:.5,seed:i})}}
  const P2=(R,k,n=12)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU+t*.25*(1-clamp(sao))+.26+sao*.4;const q=i%2?R*lerp(.88,.56,k):R*lerp(1,1.42,k);return[X+cos(a)*q,Y+sin(a)*q]}),k=max(0,sao);poly(P2(292,k),'#12402f');poly(P2(268,k),tone(CHANH,.32));poly(P2(232,k),CHANH);poly(P2(170,k*.8),tone(CHANH,.3));
  for(let i=0;i<6;i++){const a=i/6*TAU+t*.25*(1-clamp(sao))+.26+sao*.4;line(X+cos(a)*70,Y+sin(a)*70,X+cos(a)*lerp(200,330,k),Y+sin(a)*lerp(200,330,k),'#12402f',14);dot(X+cos(a)*lerp(196,300,k),Y+sin(a)*lerp(196,300,k),24,'#12402f');dot(X+cos(a)*lerp(196,300,k),Y+sin(a)*lerp(196,300,k),15,HONG)}
  dot(X,Y,112,'#12402f');dot(X,Y,96,NGOC);dot(X,Y,70,'#0a5a45');dot(X,Y,lerp(18,44,k),'#eafff8');ring(X,Y,83,'#8fffd8',7,t*2,t*2+4);if(sao>0){shock(X,Y,s.hit('xoè')-.1,{r:900,c:'#fff6b0',w:70})}done();vignette(.45)},
'tiem'(s){const t=s.t,a=s.at('sập xuống')-.03,b=s.at('đâm xuyên')-.03,co=seg(t,a,a+.2,x=>outBack(x)),k1=seg(t,b,b+.35,inOut),L=s.on('Một cỗ ống tiêm',.8,.1,inOut),q=t-a,q2=t-b,Y=690,sk=shake(26*exp(-max(0,q)*6)*(q>0)+22*exp(-max(0,q2)*6)*(q2>0));
  bg('#0a4a4f','#12a07f','#c4f06a');for(let i=0;i<8;i++){g.save();fade(.07);dot(W*rand(i+2),500*rand(i+9),150+160*rand(i),'#ffffff');g.restore()}camera(960-sk[0],lerp(560,540,L)-sk[1],lerp(1.22,1,L));
  rungLong(Y,'#0e7f6b',{n:12,h:430,seed:14,w:42});
  if(L>0){const lam=980,off=t*260;g.save();fade(L);for(const[w,c]of[[86,'#8b5cf655'],[48,'#8b5cf6'],[16,'#e6d6ff']]){g.beginPath();for(let x=-60;x<=1980*L;x+=20){const y=330+215*sin((x-off)/lam*TAU);x<0?g.moveTo(x,y):g.lineTo(x,y)}pen(c,w)}g.restore()}
  box(-200,Y+320,2400,900,vgrad(Y+320,1200,'#5a0f5c','#2a0838'));for(let i=0;i<30;i++)dot(rand(i)*1920,Y+345+rand(i+5)*200+4*sin(t*2+i),8+12*rand(i+2),i%2?'#8e2fb8':'#ff7ac0');
  lopVo(Y,{lo:16*k1,x0:960});for(let i=0;i<4;i++)tayNam([180,560,1390,1760][i],Y-18,1.35,0,0,{c:'#ffb13d'});
  if(q>0)for(let i=0;i<3;i++)curve(960-300-i*80*seg(q,0,.4),Y-26,960,Y+30+30*exp(-q*4),960+300+i*80*seg(q,0,.4),Y-26,alpha('#ffffff',.7*exp(-q*3)),10);
  const cb=seg(t,a-.7,a-.05);tu(960,Y-22,1.28,{co:min(1,co),sao:1,h:lerp(92,50,seg(t,0,a-.2)),kim:t<a?0:lerp(70*co,304,k1),lid:lerp(.3,.5,cb),look:[0,.7],nhac:18*cb*(1-co),rot:.012*sin(t*40)*cb*(1-co),trong:.0,chan:[[-90,-20],[90,-20],[-232,0],[232,0],[-150,12],[150,12]]});
  if(q>0){shock(960,Y-120,q,{r:760,c:'#fff6b0',w:70});puff(960,Y-30,q,{n:12,r:330,c:'#d9fff0',rise:20,dur:.7})}if(q2>0){burst(960,Y+330,q2-.3,{n:20,r:260,size:22,c:['#ff8ac0','#ffc04d','#ffffff']});shock(960,Y+330,q2-.3,{r:420,c:'#ffffff',w:36})}
  done();tag(1590,130,'SÓNG ÁNH SÁNG',{p:s.on('bước sóng',.5,.3),size:50,b:'#6d3be0'})},
'trut-ruot'(s){const t=s.t,a=.1,b=s.at('Ở ngoài')-.1,c=s.at('Đời anh Tư'),e=s.at('Thứ vừa')-.1,k=seg(t,a,b+.3,inOut),d1=seg(t,.5,b-.4,inOut),up=seg(t,b-.35,b+.5,inOut),dn=seg(t,e-.1,e+1.8,inOut),camY=lerp(lerp(lerp(430,1180,d1),330,up),1560,dn),z=lerp(lerp(lerp(1.15,1.15,d1),1.45,up),1.05+.34*seg(t,e+1.6,s.d,x=>clamp(x)),dn),tat=seg(t,b+.2,c+.7),Y=690,shut=seg(t,c+.3,c+1.3);
  bg('#0a4a4f');camera(960,camY,z);box(-600,-700,3200,1500,vgrad(-500,Y,mix('#0a4a4f','#0d1f3a',tat),mix('#12a07f','#2b4a6a',tat),mix('#c4f06a','#7a8fb0',tat)));rungLong(Y,mix('#0e7f6b','#23405c',tat),{n:12,h:430,seed:14,w:42});
  box(-600,Y+300,3200,2600,vgrad(Y+300,2300,'#6a1266','#3a0b52','#12052e'));glow(960,1640,900,'#e4f03f',.28*k);
  for(let i=0;i<70;i++){const x=rand(i)*2300-190,y=Y+370+rand(i+50)*1350,r=10+22*rand(i+7);dot(x+8*sin(t+i),y+8*cos(t*.8+i),r,i%3?'#8e2fb8':'#ff7ac0');dot(x+8*sin(t+i)-r*.3,y+8*cos(t*.8+i)-r*.3,r*.3,'#ffffff66')}
  const tu2=seg(t,e+1.0,s.d,inOut);for(let i=0;i<9;i++){const x=100+i*225+30*sin(i*5),y=1180+((i*337)%760),b=atan2(y-1560,x-960);ribo(lerp(x,960+cos(b)*560,tu2),lerp(y,1560+sin(b)*330,tu2),.75+.4*rand(i),{seed:i})}
  lopVo(Y,{lo:16,x0:960});for(let i=0;i<4;i++)tayNam([180,560,1390,1760][i],Y-18,1.35,0,0,{c:'#ffb13d'});
  const nga=seg(t,c+.6,c+1.7);tu(960,Y-22,1.28,{co:1,sao:1,h:50,kim:304,trong:1,day:1-k,tat,lid:lerp(.2,.55,tat),shut:shut>0?shut:0,look:[0,.9*(1-up)],rot:.045*nga,dauRot:.13*nga,leg:mix(TIM,'#5a6478',tat*.7),ong:mix(NGOC,'#6b8a8c',tat*.75),chan:[[-90,-20],[90,-20],[-232,0],[lerp(232,300,nga),0],[-150,12],[150,12]]});
  const fn=u=>{if(u<.16)return[960,lerp(Y+280,Y+480,u/.16)];const v=(u-.16)/.84,A=v*TAU*3.1,R=lerp(60,330,v)*(1-.25*v);return[960+sin(A)*R*1.45,lerp(Y+480,1640,min(1,v*1.9))+(v>.3?1:v/.3)*cos(A)*R*.62]};
  const w=1+.05*sin(t*3);glow(960,1560,380*w*k,'#f6ff8a',.55);soi(fn,{n:210,k1:k,w:21,lw:9,ph:-t*4,vien:'#2a0838'});if(k>0&&k<1)glow(...fn(k),150,'#ffffff',.9);
  if(dn>.5){const q=(dn-.5)*2;for(let i=0;i<5;i++){const u=frac(t*.35+i/5);g.save();fade(q*(1-u)*.5);ring(960,1560,120+u*620,'#f6ff8a',12*(1-u)+2);g.restore()}}
  done();vignette(.45)},
'nha-may'(s){const t=s.t,sw=s.on('đổi chủ',1.3,.75,x=>clamp(x)),v=s.on('Sợi lạ',2.4,.1,inOut),fr=lerp(-300,2300,sw),on=x=>smooth((fr-x)/260),cam=lerp(0,150,smooth(s.p));
  const c1=s.at('máy chép')-.32,c2=s.at('máy dập')-.24,c3=s.at('kho nguyên liệu')-.24,c4=s.at('Sợi lạ')-.45;if(t>=c1&&t<c4){const n=[c1,c2,c3].filter(q=>t>=q).length-1,q0=[c1,c2,c3][n],k=outCubic((t-q0)/.22),V=[mayChep,mayDap,khoHang],tr=n>0&&k<1;if(tr){g.save();g.translate(-W*k,0);clip(()=>g.rect(0,0,W,H),()=>V[n-1](t-[c1,c2,c3][n-1]));g.restore();g.save();g.translate(W*(1-k),0)}else g.save();camera(960,560,1.0+.1*smooth((t-q0)/1.2));clip(()=>g.rect(0,0,W,H),()=>V[n](t-q0+.1));done();g.restore();vignette(.35);return}
  bg('#3a0b52','#8e1f7a','#ff7a8a');for(let i=0;i<8;i++){g.save();fade(.08);dot(W*rand(i+4),H*rand(i+8),200+160*rand(i),'#ffffff');g.restore()}const nay=()=>0;const zc=t<c1?1.5-.42*smooth(t/c1):1.04+.12*smooth((t-c4)/3);camera(960+cam*.3,lerp(620,540,min(1,t/c1)),zc);
  for(let i=0;i<11;i++){const x=-160+i*200;toaNha(x-cam*.5+60,760,170,300+260*rand(i+3),mix('#6a1a7e','#2f5a5c',on(x)*.7),{seed:i,on:on(x)})}
  for(let i=0;i<5;i++){const x=80+i*430;line(x,140+30*(i%2),x+430,140+30*((i+1)%2),'#5a1470',26);line(x,132+30*(i%2),x+430,132+30*((i+1)%2),mix('#ff9fd0',CHANH,on(x)),7);for(let j=0;j<3;j++){const u=frac(t*.3+j/3);dot(x+430*u,140+30*lerp(i%2,(i+1)%2,u)+44,20,mix('#ffb13d',CHANH,on(x)));line(x+430*u,140+30*lerp(i%2,(i+1)%2,u),x+430*u,140+30*lerp(i%2,(i+1)%2,u)+30,'#ffffff88',5)}}
  for(const[x,w,h,l]of[[-60,300,430,1],[330,240,330,2],[680,330,500+nay('kho nguyên liệu'),0],[1120,270,420+nay('máy chép'),1],[1480,250,460+nay('máy dập'),2],[1800,300,380,0]])toaNha(x,900,w,h,mix('#a92f9c','#0f8f78',on(x+w/2)),{seed:x,on:on(x+w/2),loai:l});
  box(-200,900,2500,300,'#2a0838');box(-200,900,2500,54,'#5a1470');for(let i=0;i<32;i++)box(((i*80+t*150)%2560)-240,914,46,26,'#7a2a90',8);
  for(let i=0;i<13;i++){const x=((i*200+t*150)%2600)-260,k=on(x);k<.5?(i%2?dot(x,872,26,'#ffb13d'):box(x-26,842,52,52,'#59e0ff',10)):(i%2?poly([[x,838],[x+24,852],[x+24,880],[x,896],[x-24,880],[x-24,852]],CHANH):box(x-14,838,28,58,NGOC,8))}
  for(let i=0;i<6;i++)ribo(140+i*350,1062,1.05,{seed:i*2,on:on(140+i*350)});
  const f=u=>[-220+u*2500,470+190*sin(u*8.5+.6)-60*u];soi(f,{n:150,k1:v,w:26,lw:11,ph:-t*5,vien:'#1d0533'});if(v>0&&v<1){const p=f(v);glow(p[0],p[1],200,'#ffffff',.9)}if(sw>0&&sw<1)box(fr-30,-200,60,1500,hgrad(fr-30,fr+30,'#ffffff00','#f6ff8acc','#ffffff00'));
  done();vignette(.35)}
});
