// ================= CHƯƠNG 4: ĐÁY =================
KZ.enter({'lon-bien':{type:'push',dir:'left',len:.5}});
KZ.film({
'lon-bien'(s){
  const dx=s.t*150,hut=s.on('máy hút bụi',.6,.3),n=s.on('chân bơm',.7,.2);nenDay({dx});
  for(let i=0;i<3;i++)lonBien(lerp(-300,240,outCubic(s.t/2))+i*560+(i===1?40:0),760-i%2*24,.62,{di:1,t:s.t*1.05+i*.4,mau:['#e87fb0','#a83a78','#ffc2d8','#6a1f56']});
  const X=lerp(-700,820,outCubic((s.t+.2)/2.1)),Y=700;matBun(900,dx);
  if(hut>0)for(let i=0;i<30;i++){const u=frac(rand(i)+s.t*.95),a=X+1050+500*rand(i+3),b=930+70*rand(i+6);dot(lerp(a,X+400,u),lerp(b,Y+130,u)-90*sin(u*PI)*rand(i),16*(1-u*.6),['#ffd9ae','#ffb27a','#fff4d8'][i%3])}
  lonBien(X,Y,1.5,{di:1,t:s.t*1.05,hup:.3+hut,nuoc:n,look:[.8,.7]});if(n>0)for(let i=0;i<8;i++){const u=frac(s.t*.9+i/8);dot(X-300+i*84,Y+100+u*150,9*sin(u*PI),'#e8ffff')}
  vun(1620,880,1.15,{tam:hut>.4?'so':'binh',look:[-1,-.3],r:hut>.4?.05*sin(s.t*36):0,form:'nua'});tag(1500,250,'“lợn biển”',{p:s.on('một loài hải sâm',.5),size:76,b:'#5a1f6e'})
  ;hills(1040,'#5a1f5a',{seed:3,amp:26,dx:dx*1.5})},
'ca-voi-roi'(s){
  const h=s.at('hạ cánh')-.05,t=s.t-h,ru=s.on('rung lên',.5,.3),k=clamp(s.t/h),sh=t>0?46*exp(-t*2.4):8*ru,[a,b]=shake(sh,s.t);camera(960+a,540+b,1.05);nenDay({y:700});matBun(900);
  const y=t<0?(k<.45?lerp(-210,-10,inOut(k/.45)):lerp(-20,690,inCubic((k-.45)/.55))):690+18*exp(-t*3)*sin(t*16);softShadow(960,930,lerp(200,1000,k),lerp(20,90,k),.55*k);
  if(ru>0&&t<0)for(let i=0;i<26;i++){const u=frac(s.t*3+rand(i));dot(rand(i+3)*W,930+60*rand(i)-70*u,9*(1-u)*ru,'#ffd0a0')}
  const vv=t>0?max(0,1-abs(t-.75)/.75):0;
  caVoi(930,y,1.02,{r:t<0?lerp(.14,.03,k)+.02*sin(s.t*2):.03});if(t>-.05){g.beginPath();g.moveTo(-80,1010);for(let i=0;i<=20;i++)g.lineTo(i*100-40,935+(i%2)*16+26*sin(i*.7));g.lineTo(2000,1200);g.lineTo(-80,1200);g.closePath();fill('#f08a55');matBun(970)}
  if(t>0){for(const d of[-1,1])for(let i=0;i<13;i++){const e=outCubic(t/1.9),x=960+d*(260+i*88+e*(330+i*56)),yy=960-120*sin(clamp(t/1.8)*PI)*(1-i/18)-rand(i)*50;g.save();fade(1-seg(t,1.2,2.8));dot(x,yy,(70+66*rand(i+3))*(.4+e),i%3?'#ffb27a':'#e8707a');dot(x-14,yy-18,(40+36*rand(i+3))*(.4+e),'#ffd9b0');g.restore()}shock(960,900,t,{r:1500,c:'#ffe9c0',dur:1});burst(960,860,t,{r:900,n:46,size:26,grav:260,dur:1.6,c:['#ffd9ae','#ff9a5a','#fff4d8']})}
  const nay=t>0?-560*sin(clamp(t/1.5)*PI):0;vun(1720,915+nay,.95,{form:'nua',tam:t>0?'so':ru>.3?'lo':'binh',look:t>0?[-.6,.5]:[-.7,-1],r:t>0&&t<1.5?t*5.4:0});
  hills(1050,'#5a1f5a',{seed:3,amp:22});done();tag(330,170,'40 tấn',{p:s.on('bốn mươi tấn',.5,.1),size:110,b:'#1b0b3a',c:'#ffe27a'})},
});
