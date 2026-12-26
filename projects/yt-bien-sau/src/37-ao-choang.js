// ================= CHƯƠNG 2c: ÁO CHOÀNG ĐỎ =================
KZ.enter({'cau-tuyet':{type:'cut'},'lon-ao':{type:'iris',x:1500,y:560,len:.5},'nua-lan':{type:'push',dir:'up',len:.45}});
const nenMa=(k=0)=>{bg(mix('#4a1670','#1c0d4a',k),mix('#2a1470','#140c44',k),mix('#140f50','#0a0a34',k),mix('#0a0a36','#050520',k));dai(230,'#7a2f9a33',{seed:3,h:200,n:5});dai(760,'#07062a99',{seed:8,h:500,amp:80,n:4});rai(9,61,-14,(i,x,y,z,r)=>bongPD(i+2,'#3a2080',x,y,.6*z+.2,r,.6));tuyetNho(22,14,40,{r:11})};
KZ.film({
'cau-tuyet'(s){
  const het=s.on('chẳng hút máu',.5,.1),tha=s.on('Nó thả',1.9,.15,inOut),tam=s.on('gấp tám lần',1.4,.2),cau=s.on('để câu tuyết',.6,.2);nenMa(.2);
  const k=lerp(1.5,1,smooth(tha*1.4));camera(lerp(560,960,smooth(tha*1.4)),lerp(470,540,smooth(tha*1.4)),k);const X=430,Y=380+12*sin(s.t*1.6),S=1.05;
  if(het<1){g.save();fade(1-het);glow(X,Y,700,'#ff2f4e',.45);for(let i=0;i<7;i++){const u=frac(s.t*.35+i/7),x=X+700*cos(u*TAU+i),y=Y-60+260*sin(u*TAU*1.0+i*2);at(x,y,.3*sin(s.t*3+i),.8);path('M0 10C-20-20-40-20-60 4C-70-14-100-20-120 0C-90-60-40-70-14-34L-8-52L0-36L8-52L14-34C40-70 90-60 120 0C100-20 70-14 60 4C40-20 20-20 0 10Z','#1a0830');done()}g.restore()}
  glow(X,Y,520,'#ff5f8a',.35);
  // sợi dây: cong khắp khung, đo bằng 8 lần thân
  const D=u=>{const a=[X+80,Y+230],b=[X+330,1010],c=[1180,940],d=[1620,470];const q=1-u;return[q*q*q*a[0]+3*q*q*u*b[0]+3*q*u*u*(c[0]+300)+u*u*u*d[0],q*q*q*a[1]+3*q*q*u*b[1]+3*q*u*u*(c[1]+200)+u*u*u*d[1]+14*sin(s.t*1.6+u*7)*u]};
  if(tha>0){g.beginPath();for(let i=0;i<=60;i++)g.lineTo(...D(i/60*tha));pen('#ff9fb833',30);g.beginPath();for(let i=0;i<=60;i++)g.lineTo(...D(i/60*tha));pen('#ffd1dc',9);
    for(let i=0;i<34;i++){const u=(i+1)/36;if(u>tha)break;const[x,y]=D(u),p=clamp((s.t-s.at('Nó thả')-u*1.5)*2);line(x,y,x+(i%2?14:-14),y+16,'#ffd1dc',4);if(i%2===0&&p>0){const R=(9+9*rand(i))*outBack(p);dot(x,y,R,'#fff4d8');dot(x+R*.7,y+R*.4,R*.7,'#ffd9ae')}}
    // tám đoạn thân
    if(tam>0)for(let i=0;i<8;i++){const q=outBack(clamp(tam*8-i)),[x,y]=D((i+.5)/8),[x2,y2]=D((i+.95)/8);if(q>0){dot(...D((i+1)/8),15*q,'#ffe27a');at(x,y,atan2(y2-y,x2-x),q);oval(0,0,86,40,'#ff5f8a55');done()}}
    if(tam>.13&&tam<.9){const n=clamp(floor(tam*8)+1,1,8),[x,y]=D((n-.5)/8);text(clamp(x+(n<4?-10:0),560,1700),n<4?y+(n<3?0:-110):y-120,String(n),110,{c:'#ffe27a',outline:18})}
    if(tha>.96){const[x,y]=D(1);vun(x+20,y+70,1.25+.1*cau,{tam:cau>.2?'so':'lo',look:[-1,.1],r:.12*sin(s.t*5)})}}
  mucMa(X,Y,S,{xoe:lerp(.75,.32,tha)+.06*sin(s.t*2),look:[lerp(0,.9,tha),lerp(.2,.7,tha)],mood:het<.5?-1:0,r:.13*sin(s.t*8)*bump(s.t,s.at('chẳng hút'),s.at('chẳng hút')+.15,s.at('ai')+.1,s.at('ai')+.4)});
  // răng nanh giả rớt ra
  const hr=s.hit('chẳng hút máu');if(hr<1.2){const y=Y+70+(hr>0?700*hr*hr:0);at(X,y,hr>0?hr*3:0);path('M-46 0H46L34 14L26 58L14 14H-14L-26 58L-34 14Z','#ffffff');done()}
  if(tam>.9)tag(1240,190,'dài gấp 8 thân',{p:clamp((tam-.9)*10),size:72,b:'#d3476a'});done()},
'lon-ao'(s){
  const vo=s.on('vo thành viên',.7,.25),bo=s.hit('một cái bóng'),lat=s.on('lật ngược',.8,.15,inOut),nh=s.on('đầu tay',.4,.3);
  const canh=s.at('Con mực lật')-.05;nenMa(.5);
  if(s.t<canh){ // cận hai đầu tay vo viên
    const q=s.t*4,X=960,Y=560;glow(X,Y,640,'#ff7fa0',.3);camera(960,540,1+.05*s.t);
    for(const d of[-1,1]){const ex=X+d*(210+26*cos(q)),ey=Y+d*46*sin(q);for(let j=3;j>=0;j--){g.beginPath();g.moveTo(X+d*1150,Y+330-j*4);g.bezierCurveTo(X+d*800,Y+500,X+d*560,Y+d*30*sin(q)+160,ex,ey);pen(['#ff7a6b','#c22a4f','#7a1238','#2a0720'][j],[26,96,124,140][j])}for(let i=1;i<7;i++){const u=i/7,a=ex+d*u*560,b=ey+u*u*280+40;dot(a,b-10,24-u*4,'#ffb08a');dot(a,b-10,11,'#7a1238')}dot(ex,ey,58,'#c22a4f');dot(ex-8,ey-10,38,'#ff7a6b')}
    // chất nhầy
    for(let i=0;i<9;i++){const a=i/9*TAU+q*.5,R=lerp(330,190,vo);curve(X+cos(a)*R,Y+sin(a)*R*.8,X+cos(a+.5)*R*1.15,Y+sin(a+.5)*R,X+cos(a+1)*R,Y+sin(a+1)*R*.8,i%2?'#ffc9e0cc':'#ffffffaa',lerp(18,34,vo))}
    vun(X+18*cos(q),Y+12*sin(q),lerp(2.1,1.5,vo),{form:vo>.55?'vien':'bong',tam:'choang',r:q*.25,bep:.25*sin(q)});if(vo>.3){dot(X,Y,lerp(320,205,vo),'#ffc9e044');ring(X,Y,lerp(320,205,vo),'#ffe9f3cc',9)}
    if(bo>-.2){const k=(bo+.2)/1.1,x=lerp(3300,-1500,k);g.save();fade(.82);at(x,430,0,2.9);path('M-420 0C-300-150 60-190 330-20L430-120L420 140L330 40C60 170-300 150-420 0Z','#04031a');done();g.restore();dim(.35*bump(bo,-.2,.1,.6,.9),'#04031a')}done()}
  else{const X=960,Y=640;glow(X,Y,720,'#3fb8ff',.25+.25*lat*nhip(s.t,1.6));if(lat>.5)rays(X,Y-120,{c:'#6fd8ff',a:.13,n:18});
    // kẻ săn khổng lồ lùi ra
    const lui=s.on('nhấp nháy',.9,.2);at(lerp(1500,2050,lui),300,0,1.6);canCau(0,0,1,{ham:.5*(1-lui),look:[-.9,.5],den:.7});done();
    mucMa(X-200,Y,1.55,{lat,xoe:.9,look:[.8,-.5],chop:lat>.6?max(.4,nh):0,mood:-1,r:.05*sin(s.t*24)*(1-lui)});
    vun(X-200+290,Y+250+20*sin(s.t*3),.9,{form:'vien',tam:'choang'})}},
'nua-lan'(s){
  const nu=s.on('nửa lần',.4,.1),mat=s.on('mất nửa người',.5,.2),con0=s.on('đốm xanh',.7,.2),v=s.t;nenMa(.75);
  // tay mực còn lại ở mép trên
  for(let i=0;i<4;i++){const x=300+i*430,w=20*sin(s.t*2+i),l=lerp(300,70,clamp(s.t/1.6));curve(x,-60,x+w,l*.5,x+w*2-20,l,'#7a1238',64);curve(x,-60,x+w-6,l*.5,x+w*2-26,l,'#c22a4f',40);dot(x+w*2-20,l,24,'#6fd8ff');glow(x+w*2-20,l,120,'#6fd8ff',.7)}
  const kx=lerp(1,1.12,s.p)+.24*con0;camera(lerp(960,900,con0),lerp(540,640,con0),kx);
  const y=lerp(80,600,outCubic(clamp(v/1.4)))+14*sin(s.t*2);
  // nửa kia vỡ vụn
  for(let i=0;i<16;i++){const k=clamp((v-.25-i*.03)/1.8),x=1030+k*(180+520*rand(i)),yy=lerp(260,y-60,clamp(k*2))+k*k*(300+300*rand(i+4))-120*k;g.save();fade(1-k);dot(x,yy,(22+20*rand(i+2))*(1-k*.4),['#fff4d8','#ffd9ae','#f79d84'][i%3]);g.restore()}
  if(con0>0){glow(880,y+110,760*con0,XANH,.55);rays(880,y+110,{c:XANH,a:.12*con0,n:16,r:900})}
  vun(880,y,2.3,{form:'nua',tam:v<1.2?'choang':con0>.4?'haha':mat>.2?'lo':'binh',look:con0>.1?[0,1]:mat>0?[1,.1]:[.4,0],core:1+con0*.5,r:v<1.2?(1.2-v)*2:0,keo:.4*(1-clamp(v/1.4))});
  done();if(nu>0)vetDem(1500,300,2,1,'2 lần rưỡi',nu)},
});
