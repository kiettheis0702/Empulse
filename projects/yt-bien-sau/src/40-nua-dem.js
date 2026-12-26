// ================= CHƯƠNG 3: NỬA ĐÊM =================
KZ.enter({'sua-ong':{type:'wipe',dir:'left',len:.6}});
KZ.film({
'sua-ong'(s){
  nenDem({v:26,anh:'#19c9a9'});const dai0=s.on('dài mãi',2,.2,inOut),ten=s.on('sứa ống',.5),b=s.on('lo bơi',.35),m=s.on('bắt mồi',.35),t=s.on('tiêu hóa',.35),vao=outCubic((s.t+.5)/1.8);
  const quay=s.t*.05,F=u=>{const a=-2.5+u*TAU*1.95+quay,r=lerp(1,.24,u);return[960+cos(a)*r*790+(1-vao)*900,545+sin(a)*r*430+10*sin(u*30-s.t*2)]};
  // máy: đầu dây → toàn thân → lướt dọc dây → ghé từng tổ làm việc
  const luot=seg(s.t,s.at('cả một tập thể')-.2,s.at('cả một tập thể')+.7,inOut),h=F(0),U=[.17,.075,.56,.30],mb=seg(s.t,s.at('lo bơi')-.45,s.at('lo bơi')+.15,inOut),mm=seg(s.t,s.at('bắt mồi')-.45,s.at('bắt mồi')+.15,inOut),mt=seg(s.t,s.at('tiêu hóa')-.45,s.at('tiêu hóa')+.15,inOut);
  let uc=lerp(.62,.30,seg(s.t,s.at('cả một tập thể')-.2,s.at('lo bơi')-.3));const pc=F(uc),p1=F(.07),p2=F(.545),p3=F(.30);let cx=lerp(lerp(h[0]+150,960,dai0),pc[0],luot),cy=lerp(lerp(h[1]+40,540,dai0),pc[1],luot),k=lerp(lerp(2.2,1,dai0),1.9,luot);
  cx=lerp(cx,p1[0]+40,mb);cy=lerp(cy,p1[1]+40,mb);k=lerp(k,2.3,mb);cx=lerp(cx,p2[0],mm);cy=lerp(cy,p2[1]+70,mm);k=lerp(k,2.6,mm);cx=lerp(cx,p3[0],mt);cy=lerp(cy,p3[1],mt);k=lerp(k,2.5,mt);camera(cx,cy,k);
  const on=b>0||m>0||t>0;suaOng(F,{n:104,s:lerp(.82,.9,dai0),sang:on?[b*(1-m)+.1+m*0,m*(1-t)+.1,t+.1]:[1,1,1]});
  if(mb>0&&mm<1)for(let i=0;i<14;i++){const u=frac(s.t*1.2+i/14),p=F(.01+.12*rand(i));g.save();fade((1-u)*mb*(1-mm));ring(p[0]+90*u,p[1]-(60+90*u)*(i%2?1:-1),7+9*u,'#d8ffff',3);g.restore()}
  if(mm>0&&mt<1){for(let i=0;i<3;i++){const q=clamp((s.t-s.at('bắt mồi')+.5-i*.12)/.7),x=p2[0]+[-70,60,0][i]+(1-q)*(i%2?260:-260),y=p2[1]+[96,118,64][i]+(q>=1?5*sin(s.t*30+i):0);tom(x,y,.15,{dir:i%2?-1:1,look:[0,-1]});if(q>=1)ring(x,y,30+4*sin(s.t*9),'#ffb0f0',4)}}
  if(mt>0)for(let i=0;i<16;i++){const u=frac(s.t*.5+i/16),p=F(lerp(.36,.24,u));dom0(p[0],p[1],4+3*rand(i),{a:mt*.9});dot(p[0]+5,p[1]+3,4,'#ffd9ae')}
  const vx=lerp(h[0]-40,1775,dai0),vy=lerp(h[1]+185,600,dai0)+24*sin(s.t);if(luot<.5)vun(vx,vy,lerp(.95,.8,dai0),{tam:dai0>.3?'haha':'binh',look:[-.9,.5*sin(s.t*1.6)],form:'nua'});else vun(cx+240/k*1.9+30,cy+150/k*1.9+10*sin(s.t*2),.36,{tam:m>0&&t<=0?'so':'haha',look:[-.9,-.7],form:'nua'});done();
  tag(300,930,'sứa ống',{p:ten*(1-mb),size:84,b:'#d3476a'});const L=[['bơi',m>0?0:b],['bắt mồi',t>0?0:m],['tiêu hóa',t]];L.forEach(([w,p],i)=>{if(p>0)tag(380,900,w,{p,size:120,b:['#1f6fc8','#a03a9e','#c8641f'][i]})})},
'ca-can-cau'(s){
  const mieng=s.on('cái miệng',.7,.3,outBack),nuoi=s.on('nuôi vi khuẩn',.7,.4,outBack),X=1230,Y=575,S=1.34;bg('#070b34','#0d1048','#190f4c');dai(640,'#2a1468aa',{seed:6,h:500,amp:90,n:4});rai(9,71,-20,(i,x,y,z,r)=>bongPD(i*2,'#232a80',x,y,.6*z+.2,r,.6));
  const th=s.t-s.at('cái miệng'),tap=max(bump(th,.95,1.15,1.2,1.5),bump(th,2.2,2.4,2.45,2.75)),lx=X-360*S+18*S*sin(s.t*1.7),ly=Y-300*S;glow(lx,ly,900,'#b8ff6a',.30+.2*mieng);
  // trước khi lộ mặt chỉ thấy viền
  g.save();fade(.06+.94*clamp(mieng));canCau(X,Y+10*sin(s.t*1.4),S,{ham:.12+.8*clamp(mieng)*(1-.75*tap)+.06*sin(s.t*3)*mieng,look:[-.9,mieng>.5?.7:0]});g.restore();if(mieng<.6){glow(lx,ly,200,'#f3ffb0',.8);dot(lx,ly,44,'#eaff7a');dot(lx-10,ly-12,13,'#fff')}
  const vx=lerp(560,640,s.p);vun(mieng>.4?590:640,mieng>.4?760-340*nuoi*0:560,.8,{form:'nua',tam:mieng>.3?'so':'khoai',look:mieng>.3?[1,-.2]:[.6,-1],r:mieng>.3?.05*sin(s.t*38):0});
  if(nuoi>0){const cx=300,cy=380,R=265*nuoi;poly([[lx-20,ly-40],[lx-20,ly+40],[cx+R*.7,cy+R*.6],[cx+R*.75,cy-R*.6]],'#eaff7a55');dot(cx+8,cy+12,R+16,'#05082a88');dot(cx,cy,R+14,'#eaff7a');clip(()=>g.arc(cx,cy,R,0,TAU),()=>{box(0,0,700,800,vgrad(110,650,'#3f7a1c','#a8d83a','#eaff7a'));for(let i=0;i<9;i++)dot(60+rand(i)*500,120+rand(i+4)*520,40+40*rand(i+2),'#c8f05a66');for(let i=0;i<9;i++){const x=cx-170+(i%3)*170+14*sin(s.t*2+i),y=cy-170+floor(i/3)*165+12*sin(s.t*3+i*2);glow(x,y,110,'#fffff0',.55+.4*nhip(s.t,1.4,i));bacteria(x,y,.62,{c:['#7df6ff','#fff27a','#9dffb0'][i%3],rot:.5*sin(i*2+s.t),seed:i,mood:0,open:.2+.3*nhip(s.t,2,i)})}});ring(cx,cy,R,'#ffffff',9)}
  vignette(.35,'#03041c')},
});
