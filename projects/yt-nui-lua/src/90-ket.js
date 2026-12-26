// ===== CHƯƠNG KẾT: úp cốc xuống mà nghe =====
KZ.enter({'ket':{type:'zoom',x:900,y:760,len:.9}});
const RANG={xa:'#8a7ac8',troi:['#3a4aa0','#c987c0','#ffb59a','#ffe3b0']};
const doc=(x,y0=930,a=230)=>y0-a*exp(-pow((x-1180)/760,2));                     // sườn đồi xanh
function doiXanh(o={}){const {y0=930,a=230,c='#3fae72',c2='#2a8a62'}=o;g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2200;x+=40)g.lineTo(x,doc(x,y0,a));g.lineTo(2200,1500);g.closePath();fill(c);g.beginPath();g.moveTo(1180,doc(1180,y0,a));for(let x=1180;x<=2200;x+=40)g.lineTo(x,doc(x,y0,a));g.lineTo(2200,1500);g.lineTo(1300,1500);g.quadraticCurveTo(1340,1000,1180,doc(1180,y0,a));fill(c2);for(let i=0;i<34;i++){const x=-60+rand(i)*2050,y=doc(x,y0,a)+20+rand(i+5)*200;curve(x-12,y,x-6,y-22,x-2,y-30+3*sin(T*1.5+i),lite(c,.22),5);curve(x+4,y,x+8,y-20,x+16,y-26+3*sin(T*1.5+i),lite(c,.22),5)}}
function binhMinh(o={}){const {k=1}=o;bg(...RANG.troi);stars({n:40,a:.5*(1-k)});const sy=lerp(700,560,k);glow(420,sy,700,'#fff0b0',.9);dot(420,sy,90,'#fffbe6');rays(420,sy,{n:16,c:'#fff6d0',a:.13,sp:.008});clouds(6,{c:'#ffd9d0',y0:90,y1:360,a:.85,sp:.006});peaks(720,RANG.xa,{n:7,h:210,seed:31,snow:'#ffe9e0'});peaks(770,'#6a86b8',{n:9,h:120,seed:3,snow:''})}
function thiTran(y,o={}){const {den=1}=o;for(let i=0;i<16;i++){const x=40+i*52,s=.34+.12*rand(i);nha(x,y+18*sin(i*1.4),s,{den:den*(rand(i+2)>.2),c:['#fff0d0','#ffd9b0','#f8c8b8'][i%3],mai:['#d8604a','#b8506a','#e0883a'][i%3]})}}
KZ.film({
'up-coc'(s){const b=s.at('climbs'),c=s.at('upside down'),d=s.at('puts its ear'),k=smooth((s.t-.1)/(c-.7)),x=lerp(60,985,k),di=k<1&&k>0?1:0,z=khi(s.t,c-.6,1.2),f=inOut((s.t-c+.15)/.6),ta=khi(s.t,d-.1,.6);
  camera(lerp(900,1130,z),lerp(560,640,z),lerp(1,1.6,z));binhMinh({k:.3+.4*s.p});hills(800,'#5aa88a',{amp:30,seed:6});nui(1650,812,.94,{w:470,h:560,r:64,e:1.8,c:'#8c4a86',sh:'#5c2f74',li:'#d88ab0',seed:33,eyeR:34,eyeY:.45,bong:0,shut:1,smile:.3,lua:.25});thiTran(850,{});for(let i=0;i<12;i++)tree(20+i*80+20*rand(i),900+20*rand(i),.4,{c:i%2?'#2f8a6a':'#3a9a72',seed:i});doiXanh();
  for(let i=0;i<5;i++)tree(1500+i*105,doc(1500+i*105)+40,.42+.16*rand(i),{c:i%2?'#1f7a5a':'#2a8f66',seed:i+4});
  const y=doc(x)+8,cx=1238,cy=doc(1238)+6;
  if(f<=0){trongTai(x,y,.95,{di,look:s.t<b?[.6,-.4]:[.5,-.2],smile:.5,rung:.12,ng:-.07*di,nhay:di*10*abs(sin(s.t*9)),coi:0,soc:0,rh:[112,-196],cam:()=>{at(20,52,0,-1,1);coc(0,0,.62,{day:0,bong:0,vach:1});done()}})}
  else{// cốc lật trên không rồi úp xuống cỏ
    const h=sin(f*PI)*150,s2=lerp(.62*.95,1,f),px=lerp(x+126,cx,f),py=lerp(y-140,cy,f)-h;if(f<1){at(px,py-120*s2,PI*f,-1,1);coc(0,120*s2,s2,{day:0,bong:0,vach:1});done()}else{at(cx,cy,PI,-1,1);coc(0,248,1,{day:0,bong:0,vach:1});done();const v=s.t-c-.45;if(v>0&&v<.6)puff(cx,cy,v,{c:'#7fd49a',r:60,rise:6,n:6,dur:.5})}
    trongTai(lerp(x,1000,ta),lerp(y,y+6,ta),.95,{look:ta>.5?[.7,.7]:[.8,.1],shut:ta>.85?1:undefined,smile:.35,rung:lerp(.12,.25,ta),ng:.34*ta,coi:0,soc:0,rh:f<1?[126,-200+60*f]:[lerp(126,96,ta),lerp(-140,-250,ta)],lh:ta>.5?[-90,-60]:undefined})}
  grass(1090,'#1f7a5a',{n:70,h:70,w:16});done();if(ta>.6)for(let i=0;i<3;i++){const q=frac(s.t*.6+i/3);g.save();fade((1-q)*.6*ta);ring(W/2+(1238-1130)*1.6,H/2+(doc(1238)-640)*1.6+10,40+150*q,'#ffffff',6,.15*PI,.85*PI);g.restore()}
  vignette(.2)},
'ket'(s){const b=s.at('already moving'),c=s.at('The needle'),d=s.at('And this time'),e=s.at('listening'),up=inOut((s.t-c+.5)/1.1),out=inOut((s.t-d+.2)/2.2);
  const cy=lerp(lerp(1500,560,up),500,out),cz=lerp(lerp(1.02,2.05,up),1,out),cx=lerp(lerp(960,1090,up),960,out);camera(cx,cy,cz);
  binhMinh({k:.8});hills(800,'#5aa88a',{amp:30,seed:6});if(out>.02)smoke(1650,812-526,{n:7,h:240,w:36,c:'#e8c0d0',lean:80});nui(1650,812,.94,{w:470,h:560,r:64,e:1.8,c:'#8c4a86',sh:'#5c2f74',li:'#d88ab0',seed:33,eyeR:34,eyeY:.45,bong:0,shut:lerp(1,.35,khi(s.t,e-.3,.5)),look:[-.8,.4],smile:.35,lua:lerp(.25,1,out)});thiTran(850,{});for(let i=0;i<12;i++)tree(20+i*80+20*rand(i),900+20*rand(i),.4,{c:i%2?'#2f8a6a':'#3a9a72',seed:i});doiXanh();
  // lòng đất: nhà vô địch kế tiếp đang trở mình
  g.beginPath();g.moveTo(-300,2600);for(let x=-300;x<=2300;x+=60)g.lineTo(x,doc(x)+360+10*sin(x*.02));g.lineTo(2300,2600);g.closePath();fill('#7a4a5a');for(let i=0;i<5;i++){g.beginPath();g.moveTo(-300,2600);for(let x=-300;x<=2300;x+=80)g.lineTo(x,doc(x)*.4+830+i*95+18*sin(x*.005+i*2));g.lineTo(2300,2600);g.closePath();fill(['#6a3a56','#5a2e50','#4a2448','#3a1a3e','#2c1234'][i])}
  for(let i=0;i<20;i++){const x=rand(i)*2000,y=1230+rand(i+5)*640;if(hypot(x-960,(y-1570)*1.5)>600)rock(x,y,26+40*rand(i+2),{c:'#8a4a66',seed:i})}
  const M=khi(s.t,b-.2,.8),pq=.5+.5*sin(s.t*2.4),mx=960+M*40*sin(s.t*1.7),my=1580-M*26*pq;glow(mx,my,900,'#ff6a2a',.75);curve(mx+120,my-120,1560,1500,1650,lerp(1330,1130,M*(.5+.5*pq)),'#c81f3a',70);curve(mx+120,my-120,1560,1500,1650,lerp(1335,1142,M*(.5+.5*pq)),'#ff7a2a',36);
  blob(mx,my,430+14*M*pq,'#c81f3a',{sy:.56,n:13,seed:4,amp:.1,sp:.5+M});blob(mx,my,390+14*M*pq,'#ff5a26',{sy:.55,n:13,seed:4,amp:.1,sp:.5+M});blob(mx-30,my-24,300,'#ffa030',{sy:.5,n:11,seed:6,amp:.1,sp:.5+M});for(let i=0;i<22;i++){const q=frac(rand(i)+s.t*.16);dot(mx-300+600*rand(i+3),my+150-q*300*(1-abs(rand(i+3)-.5)),7+9*rand(i),'#fff0b8cc')}
  const mo=khi(s.t,b+.1,.5);eyes(mx,my-20,46,{look:[.3,-.8],shut:1-mo*.72,gap:3,bc:THAN,lidc:'#ffa030'});mouth(mx,my+62,90,{smile:.6,c:THAN});
  // trên đồi: cốc úp và người gác
  const uy=doc(1238)+6;at(1238,uy,PI,-1,1);coc(0,248,1,{day:0,bong:0,vach:1});done();trongTai(1000,doc(1000)+14,.95,{look:[.7,.7],shut:s.t<c+.6?1:s.t>e-.2?undefined:0,smile:s.t>e-.2?.9:.2,mood:s.t>c+.5&&s.t<e?1:0,ng:.34,coi:0,soc:0,rh:[96,-250],lh:s.t>e-.1?[-134,-250+18*sin(s.t*6)]:[-90,-60],bien:t=>t<c+0?.1:s.t>=0?.95:.1,t:s.t});
  for(let i=0;i<5;i++)tree(1500+i*105,doc(1500+i*105)+40,.42+.16*rand(i),{c:i%2?'#1f7a5a':'#2a8f66',seed:i+4});
  // sóng nhỏ từ lòng đất lên tới miệng cốc
  if(M>0)for(let i=0;i<4;i++){const q=frac(s.t*.55+i/4),y=lerp(my-230,uy+30,q),x=lerp(mx,1238,q);g.save();fade(M*sin(q*PI)*.9*(1-out));ring(x,y+120,150-60*q,'#ffe0a0',9,-PI*.72,-PI*.28);g.restore()}
  if(out>0){const p=out;for(const[i,x]of[[0,300],[1,440],[2,560]])folk(i+1,x,930+12*i,.62*outBack(clamp(p*1.6-.2*i)),{look:[.8,-.4],smile:.8,rh:i===1?[70,-190+20*sin(s.t*6)]:undefined})}
  done();vignette(.22)},
});
