// CẢNH 23–31: sắt, lõi sụp, siêu tân tinh hụt, ép Trái Đất, chân trời sự kiện, thác nước
KZ.enter({sat:{type:'zoom',x:1010,y:560,len:.6},sup:{type:'flash',len:.4,c:'#cfe0ff'},'tien-nu':{type:'fade',len:.5,c:'#0b0630'},'don-nha':{type:'push',dir:'up',len:.55},'ep-mia':{type:'wipe',dir:'left',len:.55},'chay-thoat':{type:'zoom',x:1015,y:800,len:.7},'thac-nuoc':{type:'iris',x:700,y:520,len:.6}});
// khối sắt mặt lì. Gốc giữa khối, cạnh 320
function satKhoi(x,y,s,o={}){const {t=T,look=[0,0],mood=-.4,smile=-.1,open=0,rot=0,nong=0,shut=.35,dap=1}=o,a=mix('#8a9bb8','#ff7a3d',nong),b=mix('#5d6c8c','#d6402a',nong),c=mix('#c3d0e6','#ffc27a',nong);at(x,y,rot,s);path('M-160-110L-90-190H230L160-110Z',c);path('M160-110L230-190V100L160 180Z',b);box(-160,-110,320,290,a,14);box(-160,-110,320,26,c,12);box(-148,-70,18,220,c,9);for(const[u,v]of[[-128,-78],[128,-78],[-128,148],[128,148]]){dot(u,v,13,b);dot(u-3,v-3,6,c)}for(let i=0;i<5;i++)line(-60+i*40,150,-80+i*40,176,b,5);
  if(dap){g.save();g.translate(0,-8);text(0,128,'Fe',64,{c:b,w:900,qa:false});g.restore()}eyes(0,-6,34,{gap:3,look,mood,shut,bc:'#22304f'});mouth(0,56,56,{smile,open,c:'#22304f'});done()}
// thiên hà xoắn vẽ sẵn, dẹt theo k, xoay rot
function thienHa(x,y,R,k,rot,o={}){const {c=['#bfe0ff','#ffd9f0','#ffffff','#8fb8ff'],loi='#fff0c0',quay=0,a=1,key='tn',N=1200}=o;g.save();fade(a);glow(x,y,R*1.1,c[0],.28);g.translate(x,y);g.rotate(rot);g.scale(1,k);g.rotate(quay);g.drawImage(layer('th-'+key,N,N,()=>{g.scale(N/1200,N/1200);g.translate(600,600);for(let A=0;A<2;A++)for(let i=0;i<900;i++){const u=pow(rand(i+A*977),.7),th=A*PI+u*7.2+(rand(i*3+A)-.5)*(.35+.8*(1-u)),r=70+500*u+(rand(i*7+A)-.5)*70;g.save();fade(.35+.6*rand(i*5));dot(cos(th)*r,sin(th)*r,1.6+5.5*rand(i*11)*(1.1-u*.5),c[i%c.length]);g.restore()}for(let A=0;A<2;A++)for(let i=0;i<40;i++){const u=i/40,th=A*PI+u*7.2,r=70+500*u;glow(cos(th)*r,sin(th)*r,120-40*u,c[A?1:0],.16)}for(let i=0;i<26;i++){const u=.25+.7*rand(i+3),th=(i%2)*PI+u*7.2+.12,r=70+500*u;dot(cos(th)*r,sin(th)*r,5+6*rand(i),'#ff6fa8')}glow(0,0,260,loi,1);glow(0,0,120,'#ffffff',.9)}),-R,-R,2*R,2*R);g.restore()}
// kính thiên văn đài quan sát: vòm có khe, ống kính ló ra góc a
function daiKinh(x,y,s,a,o={}){const {c='#d7e0ff',n='#8b98d6',mo='#1b1450'}=o;at(x,y,0,s);box(-170,-30,340,190,n,8);box(60,-30,110,190,dark(n,.25),8);box(-190,-50,380,34,c,8);path2(()=>{g.moveTo(-165,-50);g.arc(0,-50,165,PI,TAU);g.closePath()},c);clip(()=>{g.moveTo(-165,-50);g.arc(0,-50,165,PI,TAU)},()=>{dot(70,-20,170,dark(c,.2));dot(-30,-70,140,c)});at(0,-60,a);box(20,-46,170,92,mo,8);box(20,-30,250,60,'#ffffff',10);box(20,4,250,26,'#b9c3ef',10);box(236,-40,46,80,'#ff5d73',8);done();box(-40,60,80,100,'#2c2766',8);for(const d of[-1,1])box(d*110-22,40,44,52,'#ffd978',6);done()}
KZ.film({
'sat'(s){const ds=s.at('Đốt sắt'),tat=s.on('Bếp tắt',.5,.1),lua1=clamp((s.t-ds+.3)/.5)*(1-tat),nh=.5+.5*sin(s.t*9),C=(a,b)=>mix(a,b,tat),z=s.on('không lời',.6,.2,inOut)*(1-tat);
  camera(960,lerp(540,520,z),lerp(1,1.17,z)+.03*s.p);bg(C('#1c3f6e','#0a1230'),C('#2c7a9e','#13204a'),C('#ff8a4a','#1d2a5c'));
  // trong lòng lò: vòm gạch, cửa lò, xích móc
  stamp('lo-gach',-60,-60,2040,1000,()=>{for(let r=0;r<11;r++)for(let i=-1;i<13;i++){const x=i*170+(r%2)*85,y=r*92;box(x+4,y+4,162,84,['#2f5f8e','#28527e','#366a9b','#2b5986'][floor(rand(i*7+r*3)*4)],10);box(x+4,y+4,162,16,'#ffffff18',10)}},1);dim(.62*tat,'#080c28');
  path2(()=>{g.rect(-300,-300,2600,1700);g.moveTo(1560,960);g.lineTo(1560,470);g.arc(960,470,600,0,PI,true);g.lineTo(360,960);g.closePath()},C('#16335c','#070d26'));g.save();g.beginPath();g.arc(960,470,600,PI,TAU);pen(C('#ff9a5a','#26345f'),14);g.restore();for(let i=0;i<13;i++){const a=PI+i/12*PI;at(960+cos(a)*640,470+sin(a)*640,a);box(-36,-66,72,132,i%2?C('#3f6fa3','#1a2650'):C('#356194','#162048'),8);done()}
  glow(960,820,700,'#ff8a3d',.55*lua1);box(-200,930,2400,300,C('#0f2547','#060a20'));for(let i=0;i<13;i++)box(360+i*95,905,60,44,C('#46618c','#1a2548'),8);box(330,890,1260,24,C('#6f8bb8','#243159'),10);
  // lửa đốt hết sức dưới đáy
  for(let i=0;i<9;i++){const h=(1.6+.8*nh*(i%2)+.5*rand(i))*max(.0,lua1);if(h>.02)flame(560+i*100,930,h,{seed:i,t:s.t,c:i%2?['#ff4b1f','#ffa526','#fff0a0']:['#ff2f5a','#ff8a3d','#ffe06a']})}
  const vao=outBack(clamp((s.t+.35)/.55)),y=lerp(180,700,vao),run=lua1*3*sin(s.t*50);satKhoi(960+run,y,1.22,{nong:.34*lua1,look:tat?[0,0]:lua1>.3?[.9*sin(s.t*1.3),-.1]:[0,.2],shut:tat>.5?.1:lua1>.3?.45:.3,mood:-.3,smile:-.12,open:bump(s.t,ds+1.2,ds+1.5,ds+2.2,ds+2.5)*.9});if(vao>=1)puff(960,900,s.t-.12,{r:330,c:'#b9cdea'});
  // đội lửa: quạt, thổi, rồi kiệt sức
  for(let i=0;i<2;i++){const X=i?1660:260,d=i?-1:1,met=tat;lua(X,930-6*nh*lua1,2.1*(1-.12*met),{seed:i*3,t:s.t,song:lerp(1,.32,met),mood:lua1>.5?-1:.8,look:[d*.8,-.2],smile:-.2,open:lua1*(.4+.4*nh),lh:[-66,i?-44+30*nh*lua1:-30],rh:[66,i?-30:-44+30*nh*lua1],m:i?['#ff4b1f','#ff9a26','#ffe48a']:['#ff2f5a','#ff7a3d','#ffd84a']});if(!met){at(X+d*138,930-104+40*nh,d*(.5-.7*nh));path('M-10 0Q-90-70-60-120Q0-150 60-120Q90-70 10 0Z','#ffe0a0');for(let k=-2;k<=2;k++)line(0,0,k*24,-124,'#d98a48',5);done()}}
  // đồng hồ lời lãi: kim chỉ số không
  const dh=s.on('không lời',.45,.15);if(dh>0){at(1390,300,.03*sin(s.t*3),outBack(dh));line(0,-400,0,-120,'#8fa6cc',10);dot(0,0,132,'#0b1a3a');dot(0,0,118,'#fff8e8');for(let i=0;i<9;i++){const a=PI*.8+i/8*PI*1.4;line(cos(a)*92,sin(a)*92,cos(a)*110,sin(a)*110,i?'#8a9bb8':'#c4283a',8)}const a=PI*.8+.06*abs(sin(s.t*8))*(1-tat);line(0,0,cos(a)*88,sin(a)*88,'#c4283a',12);dot(0,0,15,'#22304f');text(14,66,'LỜI: 0',36,{c:'#c4283a',w:900,qa:dh>=1&&tat<=0});done()}
  // tắt: khói
  if(tat>0){for(const[i,x]of[[0,470],[1,640],[2,1330],[3,1480]])smoke(x,930,{n:9,h:470,w:52,c:'#4a5a86',sp:.3,lean:30*(i%2?1:-1)});for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.3);dot(400+i*84,930-160*q,5*(1-q),'#ff7a3d')}}done();vignette(.3+.3*tat,'#050920')},

'sup'(s){const sp=s.at('sụp xuống'),no=s.at('Nó rơi'),k=clamp((s.t-sp+.2)/.55),v=smooth((s.t-no+.35)/.4),cx=960,cy=560,rung=(s.t<sp?3+5*s.on('Chưa đầy',.8):16*(1-smooth((s.t-sp-.3)/.5)))*sin(s.t*50);
  if(v<1){camera(cx,cy,1+.25*seg(s.t,0,sp)+2.2*inCubic((s.t-no+.8)/.8));at(rung,rung*.6);bg('#1a0a5e','#4b1fa8','#a63bd1');nebula(['#6a4bff','#ff4fb0','#2a7bff'],{seed:21,a:.5});stars({n:150,seed:17});
    // ánh sáng bị hút về theo các lớp
    for(let i=0;i<40;i++){const a=rand(i)*TAU,q=frac(rand(i*3)+s.t*(k>0?2.2:.4)),d=lerp(1250,240,q);g.save();fade(.6*q);line(cx+cos(a)*d,cy+sin(a)*d,cx+cos(a)*(d+(k>0?170:50)),cy+sin(a)*(d+(k>0?170:50)),'#d9b8ff',5);g.restore()}
    // vỏ ngoài còn ngơ ngác, lõi rơi trước
    const R=430;glow(cx,cy,R*1.6,'#38a0ff',.55);const n=26,p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+s.t*.05,q=R*(i%2?1.1:1)*(1-.05*k);p.push([cx+cos(a)*q,cy+sin(a)*q])}smoothPts(p);fill('#1b3fd0');
    LOP.forEach(([c,w],i)=>{const st=(5-i)*.05,q=inCubic((s.t-sp+.15-st)/.32),r=R*w*(i===0?1-.04*k:lerp(1,[1,.72,.48,.28,.13,.05][i],q));dot(cx,cy,r+5,'#0d0a3f');dot(cx,cy,r,k>0&&i>0?mix(c,'#ffffff',.25*bump(s.t,sp,sp+.15,sp+.4,sp+.8)):c);ring(cx,cy,r*.97,lite(c,.4),R*.016,PI*.9,PI*1.8);for(let j=0;j<9;j++){const a=j/9*TAU+i+s.t*.1*(i%2?-1:1);if(r>40)ring(cx,cy,r*.9,dark(c,.2),R*.018,a,a+.3)}});
    if(k<=0){at(cx,cy);satKhoi(0,4,.42,{look:[0,.3],mood:.8,smile:-.4,shut:.05,dap:0});done();}
    // tay trọng lực ấn
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,d=R*1.1*(1-.05*k)+8*sin(s.t*22+i)+(k>0?-18:0);banTay(cx+cos(a)*d,cy+sin(a)*d,1.02,a+PI,i%2?'#7b4dff':'#9a5cff')}
    if(k>0){glow(cx,cy,300*bump(s.t,sp,sp+.2,sp+.5,sp+1),'#ffffff',.9);shock(cx,cy,s.t-sp-.15,{r:900,c:'#ffffff',w:50})}
    done();done()}
  // lao theo vào giếng: khối sắt rơi cùng mảnh vỡ
  if(v>0){g.save();g.beginPath();g.arc(960,540,1150*v,0,TAU);g.clip();const u=s.t-no;bg('#0a0a4a');const ox=60*sin(u*1.7),oy=40*cos(u*1.3);for(let i=15;i>=0;i--){const q=frac(i/16+u*.95),z=pow(q,2.6),r=30+1500*z,c=['#2b1a9e','#5a2bd9','#1f6fe0','#28b8ff'][((i-floor(i/16+u*.95))%4+8)%4];g.save();at(960+ox*(1-z),540+oy*(1-z),i*.3+u*.25);const m=14;g.beginPath();for(let j=0;j<m;j++){const a=j/m*TAU,rr=r*(.94+.12*rand(i*5+j));j?g.lineTo(cos(a)*rr,sin(a)*rr):g.moveTo(cos(a)*rr,sin(a)*rr)}g.closePath();fade(clamp(q*5));pen(c,16+150*z);done();g.restore()}
    glow(960+ox,540+oy,240,'#fff3c0',1);for(let i=0;i<46;i++){const a=rand(i)*TAU,q=frac(rand(i*3)+u*(1.1+rand(i*7))),d=1200*pow(1-q,1.6)+30;line(960+cos(a)*d,540+sin(a)*d,960+cos(a)*d*1.22,540+sin(a)*d*1.22,i%3?'#d6f3ff':'#ffd84a',2+7*(1-q))}
    for(let i=0;i<11;i++){const q=frac(rand(i*3+2)+u*.75),a=rand(i+4)*TAU,d=1050*pow(1-q,1.4)+60;rock(960+cos(a)*d,540+sin(a)*d,14+95*pow(1-q,1.4),{seed:i,rot:u*4+i,c:i%2?'#5a4bb0':'#8a5cd6'})}
    const rr=8*sin(s.t*47);satKhoi(980+rr+50*sin(u*2.1),560+30*sin(u*2.9),1.22,{rot:.22*sin(u*2.6),look:[0,-.7],mood:1,smile:-.4,open:.9+.2*sin(s.t*23),shut:0,dap:0});for(const d of[-1,1])for(let i=0;i<3;i++)curve(980+rr+d*(215+i*34),720-i*40,980+d*(235+i*40),500-i*50,980+d*(205+i*30),260-i*30,'#ffffffaa',9);
    // đồng hồ tốc độ
    const q=s.on('một phần tư',.7,.1),sf=clamp((s.t-no)/1.6);at(330,790,-.05);dot(0,0,226,'#0b0838');ring(0,0,206,'#5a4bd9',22,PI*.8,PI*2.2);ring(0,0,206,'#ff4f6d',22,PI*.8,PI*(.8+1.4*(.25+.7*smooth(sf))));const a=PI*(.8+1.4*(.25+.7*smooth(sf)))+.03*sin(s.t*40);line(0,0,cos(a)*170,sin(a)*170,'#ffffff',12);dot(0,0,20,'#ffd84a');done();if(q>0){tag(1480,900,'1/4 TỐC ĐỘ ÁNH SÁNG',{p:q,size:58,b:'#c4183f'})}g.restore()}},

'no-tung'(s){const c2=s.on('Nhưng có khi',.5,.3,inOut),t=s.t-.02,no=s.at('nổ tung');
  if(c2<1){const cx=960,cy=540,e=s.t-no+.25,z=e>0?1-.25*exp(-e*3):1;camera(cx+10*sin(s.t*60)*exp(-max(0,e)*2.5)*(e>0),cy,z);bg('#3a0a6e','#c42a8f','#ff8a4a');nebula(['#ff4fb0','#ffb03a','#6a4bff'],{seed:31,a:.55});stars({n:120,seed:23});
    if(e<0){const q=clamp((s.t+.2)/(no-.05)),R=430*(1+.04*sin(s.t*36))+40*inCubic(q);glow(cx,cy,R*1.9,'#fff3c0',.3+.6*q);saoCat(cx,cy,R,{t:s.t*3});dot(cx,cy,60+150*q,'#ffffff');for(let i=0;i<9;i++){const a=i/9*TAU+.3;netPhan([[cx+cos(a)*90,cy+sin(a)*90],[cx+cos(a+.1)*R*.5,cy+sin(a+.1)*R*.5],[cx+cos(a-.06)*R*.98,cy+sin(a-.06)*R*.98]],q*1.2,{c:'#ffffff',w:14})}}
    else{rays(cx,cy,{c:'#fff3c0',a:.4*exp(-e*.6),n:20,sp:.05});for(let L=0;L<6;L++){const r=(150+L*150)*outCubic(e/1.5)+e*(60+40*L),n=20,pt=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+L*.3+e*.05,q=r*(1+(i%2?.16:-.05)+.12*(rand(i+L*31)-.5));pt.push([cx+cos(a)*q,cy+sin(a)*q])}g.save();fade(clamp(1.1-e*.12));smoothPts(pt);pen(['#fff8d0','#ffd84a','#ff8a2f','#ff4f7a','#b03bd9','#38a0ff'][L],(110-10*L)*(1-.25*clamp(e/3)));g.restore()}
      for(let i=0;i<70;i++){const a=rand(i)*TAU,d=(300+1300*rand(i*3))*outCubic(e/(1+.8*rand(i*5)))+e*60,r=(10+34*rand(i*7));at(cx+cos(a)*d,cy+sin(a)*d,a);oval(0,0,r*2.4,r*.8,['#fff3c0','#ff9a2a','#ff5d8a','#8fd4ff'][i%4]);done()}
      glow(cx,cy,560*exp(-e*1.2)+260,'#ffffff',1);dot(cx,cy,58,'#ffffff');for(let i=0;i<3;i++)shock(cx,cy,e-i*.22,{r:1500,c:['#ffffff','#ffe88f','#ff9fd0'][i],w:70,dur:1.3});dim(clamp(1-e*6),'#ffffff')}done()}
  if(c2>0){g.save();g.beginPath();g.rect(0,H*(1-c2),W,H*c2);g.clip();at(0,H*(1-c2)*.5);const xi=s.at('không nổ'),pf=s.at('sân khấu'),day=clamp((s.t-pf)/(xi-pf));bg('#12083f','#3a1a78','#7a2f8f');stars({n:110,seed:5});moon(1650,170,64);city(760,{c:'#2a1766',win:'#ffc96a',h:300,seed:8,lit:.35});
    // sân khấu
    box(260,250,1400,620,'#5a1246');for(let i=0;i<22;i++)box(260+i*64,250,34,620,i%2?'#8a1d52':'#741747');for(const d of[-1,1])for(let i=0;i<6;i++)path2(()=>{const x=960+d*(700-i*46);g.moveTo(x,230);g.quadraticCurveTo(x-d*20,560,x+d*(60-i*18),870);g.lineTo(x-d*40,870);g.quadraticCurveTo(x-d*50,560,x-d*46,230)},i%2?'#ff3f5e':'#d6284f');for(let i=0;i<11;i++)path2(()=>{g.arc(260+70+i*127,240,70,0,PI)},i%2?'#ff4f6d':'#ffb03a');box(230,170,1460,76,'#ffb03a',14);for(let i=0;i<24;i++)dot(262+i*61,208,12,(i+floor(s.t*5))%2?'#fff8d0':'#c4672a');
    box(180,850,1560,60,'#c9702f');box(180,850,1560,16,'#ffb061');box(200,910,1520,240,'#5e2a5a');
    for(const d of[-1,1]){at(960+d*560,240);poly([[-30,0],[30,0],[-d*260+150,640],[-d*260-150,640]],vgrad(0,640,'#fff3c055','#fff3c008'));done()}
    // quả pháo hoa: ngòi cháy, rồi xì
    const qy=816,xit=clamp((s.t-xi+.05)/.7),xq=xit>0?.25*sin(s.t*30)*(1-xit)+.75*smooth(xit*1.3-.3):.03*sin(s.t*20)*day,phinh=1+.08*sin(s.t*26)*(day>.7&&xit<=0)-.18*xit;at(960,qy,xq,2.1*(2-phinh),2.1*phinh);line(0,0,0,40,'#7a3b1c',10);box(-62,-190,124,200,'#ff4f6d',16);for(let i=0;i<4;i++)path2(()=>{g.moveTo(-62,-170+i*52);g.lineTo(62,-196+i*52);g.lineTo(62,-172+i*52);g.lineTo(-62,-146+i*52)},'#ffe88f');box(30,-190,32,200,'#00000022',16);path2(()=>{g.moveTo(-82,-186);g.lineTo(0,-280);g.lineTo(82,-186);g.closePath()},'#3f7bff');eyes(0,-100,20,{gap:2.7,mood:xit>.2?.9:-.6,look:xit>0?[0,.6]:[-.6,.4],shut:xit>.6?.4:0});mouth(0,-52,34,{smile:xit>0?-.5:.8,open:day>.6&&xit<=0?.5:0});
      const ng=[[60,0],[110,30],[170,10],[220,34]],pd=diemNet(ng,1-day);netPhan(ng,1-day,{c:'#fff1d6',w:7});if(xit<=0){spark(pd[0],pd[1],26+8*sin(s.t*40),'#ffe88f',s.t*9);glow(pd[0],pd[1],60,'#ff9a2a',.8)}done();
    if(xit>0){for(let i=0;i<4;i++)puff(960+60*(i-1.5),330,s.t-xi-i*.18,{r:170,c:i%2?'#c9b8e6':'#e6d9f5',seed:i,rise:130});for(let i=0;i<5;i++){const q=clamp((s.t-xi-.1-i*.06)/1),x=960+(i-2)*66*q;if(q<1&&q>0)dot(x,330+400*q*q-90*q,9,'#ffd84a')}}
    // khán giả nhìn từ sau lưng
    for(let r=0;r<2;r++)for(let i=0;i<(r?9:11);i++){const x=(r?i*240+20:i*186+40),y=1010+r*110-8*abs(sin(s.t*(xit>0?1:5)+i*1.7)),f=FOLK[(i*3+r)%5],sc=r?1.2:.95;at(x,y,xit>.4?.12*(i%2?1:-1):0,sc);box(-74,60,148,160,f.top,50);oval(0,0,62,66,f.hair);dot(0,-62,i%2?22:0,f.hair);for(const d of[-1,1])dot(d*62,8,14,f.skin);if(xit<=0&&i%2===0&&r)for(const d of[-1,1]){limb(d*60,90,d*100,-70+16*sin(s.t*9+i),90,90,d*.4,f.top,26);dot(d*100,-74+16*sin(s.t*9+i),17,f.skin)}done()}
    done();g.restore()}},

'tien-nu'(s){const sang=s.at('sáng lên'),lim=s.at('lịm đi'),n2=s.at('Tới năm'),z=inOut((s.t-1.55)/1),gx=1180,gy=330,b=clamp((s.t-sang+.3)/.6)*(1-smooth((s.t-lim+.2)/2.6)),nam=s.t<lim?2014:min(2023,2014+floor(9*clamp((s.t-lim+.1)/(n2-lim+1.7))));
  const K=1+4.2*z,CX=lerp(960,gx+150,z),CY=lerp(540,gy+22,z);
  if(z<1){camera(CX,CY,K);bg('#070a3a','#1b2a8a','#3f5fd0');nebula(['#2a49d9','#7a3bff','#1f9ad6'],{seed:41,a:.4});stars({n:190,seed:31});thienHa(gx,gy,520,.36,-.38,{quay:s.t*.02});
    peaks(900,'#162a7a',{n:6,h:260,snow:'#8fb0ff',seed:5});hills(880,'#122062',{seed:3,amp:40});hills(960,'#0c1548',{seed:6,amp:30});for(let i=0;i<9;i++)tree(80+i*70+(i>4?1000:0),960+20*(i%3),.7+.3*rand(i),{c:'#1c4a7a',tr:'#152050',kind:'pine',seed:i});
    daiKinh(520,840,1.45,-.72);folk(3,870,1000,1.35,{look:[.5,-.8],lh:[-54,-6],rh:[74,-150],open:.3,c:{top:'#ff8a3d'}});line(520+280,840-330,gx-120,gy+80,'#ffffff18',26);done()}
  // trong ống kính: ngôi sao ấy
  if(z>.45){g.save();fade((z-.45)/.45);bg('#0b0f4f','#2a2f9e','#6a4fd0');thienHa(960,540,1500,.62,-.38,{quay:.3+s.t*.03,a:.42,key:'to',N:2600});stars({n:160,seed:33});for(let i=0;i<34;i++){const a=rand(i+2)*TAU,d=430+620*rand(i*3);spark(960+cos(a)*d*1.2,540+sin(a)*d*.8,8+16*rand(i*7),['#ffffff','#ffe9b8','#9fd4ff'][i%3])}
    const X=960,Y=500,R=lerp(150,250,b)*lerp(.72,1,smooth((s.t-lim+3)/1)),toi=smooth((s.t-lim)/2.6);if(b>.05)rays(X,Y,{c:'#fff3c0',a:.35*b,n:16,sp:.04});glow(X,Y,R*2.6,'#ffb03a',.7*b);
    g.setLineDash([26,20]);ring(X,Y,262,alpha('#ffffff',.6*toi),6);g.setLineDash([]);
    g.save();fade(1-toi*.93);ngoiSao(X,Y,R*(1-.3*toi),{m:'cam',look:[0,toi>.2?.5:-.2],mood:toi>.1?.9:0,smile:toi>.1?-.2:1,open:b>.6&&toi<.1?.7:0,shut:toi>.45?1:undefined,t:s.t,hao:1-toi,seed:4});g.restore();
    // vòng ngắm
    for(let i=0;i<4;i++){const a=i*PI/2+.785;ring(X,Y,330,'#8fe9ff',8,a-.32,a+.32)}line(X-420,Y,X-300,Y,'#8fe9ff',6);line(X+300,Y,X+420,Y,'#8fe9ff',6);
    // cột độ sáng tụt
    const cot=clamp(lerp(.45,1,b)*(1-toi)+.004),cy0=850;box(1500,cy0-600,110,620,'#0b0838',22);const h=590*cot;box(1510,cy0+10-h,90,h,vgrad(cy0-590,cy0,'#fff6b8','#ff8a1c'),16);for(let i=0;i<7;i++)line(1500,cy0-590+i*98,1474,cy0-590+i*98,'#ffffff88',5);ngoiSao(1555,cy0-660,44,{m:'vang',hao:.4,mat:0,t:s.t});
    // lịch năm
    at(370,470,-.04);box(-190,-150,392,320,'#07062a66',24);box(-200,-164,400,320,'#fff8e8',24);box(-200,-164,400,86,'#ff4f6d',24);box(-200,-110,400,34,'#ff4f6d');for(const d of[-1,1])box(d*110-11,-192,22,60,'#4a4370',9);const fl=s.t>lim?frac(9*clamp((s.t-lim+.1)/(n2-lim+1.7))):0;text(0,40,String(nam),150,{c:'#2a1246',w:900,qa:nam===2014||nam===2023});if(nam<2023&&s.t>lim&&fl<.4){g.save();fade(.8);g.scale(1,1-fl*2.5);box(-200,-76,400,232,'#ffe9d0',12);g.restore()}done();
    // mười nghìn bóng đèn, tắt dần chỉ còn một
    const den=s.on('ánh sáng nhìn thấy',.5,.1);if(den>0){const q=clamp((s.t-s.at('giảm hơn')+.1)/1.1),L=640,ve2=(k,c)=>stamp('den-'+k,-L/2,-L/2,L,L,()=>{for(let i=0;i<100;i++)for(let j=0;j<100;j++)dot(3.2+i*6.4,3.2+j*6.4,2.5,c)});at(960,470,0,lerp(.6,1,outBack(den)));fade(den);box(-L/2-26,-L/2-26,L+52,L+52,'#07062a',26);box(-L/2-26,-L/2-26,L+52,L+52,'#8fe9ff22',26);ve2('tat','#26285f');if(q<1){glow(0,0,480,'#ffd84a',.35*(1-q));clip(()=>{g.rect(-L/2,-L/2,L*(1-q),L)},()=>ve2('sang','#ffe88f'))}if(q>.05){dot(-L/2+6.4*41+3.2,-L/2+6.4*55+3.2,5,'#fff3a0');glow(-L/2+6.4*41+3.2,-L/2+6.4*55+3.2,46+10*sin(s.t*5),'#ffd84a',.9);const v=s.t-s.at('giảm hơn')-1;if(v>0)ring(-L/2+6.4*41+3.2,-L/2+6.4*55+3.2,60+20*(1-outBack(v*2)),'#ff4f6d',8)}done()}
    tag(960,930,'TỐI ĐI HƠN 10.000 LẦN',{p:s.on('giảm hơn',.45,.1),size:60,b:'#1b0b3a'});g.restore()}},

'don-nha'(s){const sup=s.at('sụp thành'),tat=s.at('tắt đèn'),bui=s.at('Vài người'),toi=s.t>tat,u=clamp((s.t-tat-.05)/2.2),c2=s.on('Vài người',.7,.3,inOut);camera(lerp(900,1010,c2),lerp(540,560,c2),lerp(1.04,1.2,c2));
  bg('#170a4a','#41208a','#b5488f');stars({n:120,seed:13});thienHa(1500,150,330,.34,-.4,{a:.6,quay:s.t*.02});clouds(4,{c:'#7a3fa8',y0:160,y1:320,a:.55});city(720,{c:'#2c1768',win:'#ffb86a',h:260,seed:14,lit:.3});
  // dãy nhà ống của các ngôi sao
  const nha=(x,w,h,c,i,den)=>{box(x,860-h,w,h,c);box(x+w*.8,860-h,w*.2,h,dark(c,.22));box(x-10,860-h-26,w+20,34,lite(c,.25),8);const n=floor(h/170);for(let r=0;r<n;r++){const y=860-h+50+r*165;box(x+36,y,w-72,92,'#1b0f45',10);box(x+42,y+6,w-84,80,den?'#ffd978':'#150b3a',8);if(den){if(r===0||i%2)ngoiSao(x+w/2+14*sin(s.t+i*2+r),y+64,34,{m:['vang','lam','cam'][(i+r)%3],hao:0,seed:i,t:s.t})}line(x+w/2,y+6,x+w/2,y+86,'#1b0f45',5);box(x+26,y+92,w-52,12,lite(c,.35),4)}};
  const D=[[-120,'#e0567a',560],[110,'#3f8fd6',430],[340,'#ff9a4a',600],[1130,'#2ec4a6',470],[1360,'#8a5cf0',620],[1590,'#ff6f6f',450],[1820,'#3f8fd6',560]];D.forEach(([x,c,h],i)=>nha(x,220,h,c,i,1));
  // căn nhà ở giữa
  const dn=!toi,cs=[s.t<1.5,s.t<2.5],mai=s.t<3.3;box(590,240,500,620,'#ffcf5a');box(980,240,110,620,'#e0a02f');path2(()=>{g.moveTo(560,250);g.lineTo(840,90);g.lineTo(1120,250);g.closePath()},'#d6284f');path2(()=>{g.moveTo(840,90);g.lineTo(1120,250);g.lineTo(960,250);g.closePath()},'#a81c40');dot(840,185,30,mai?'#fff3c0':'#2a1246');for(const d of[-1,1]){box(840+d*145-75,310,150,160,'#7a3b1c',10);box(840+d*145-64,321,128,138,cs[d<0?0:1]?'#fff0a8':'#150b3a',6);line(840+d*145,321,840+d*145,459,'#7a3b1c',8);if(cs[d<0?0:1])glow(840+d*145,390,170,'#ffe88f',.45);puff(840+d*145,400,s.t-(d<0?1.5:2.5),{r:90,c:'#ffe88f',dur:.4})}
  box(740,560,200,300,'#7a3b1c',10);box(752,572,176,288,dn?'#fff0a8':'#0d0724',6);
  // hố đen còn lại trong khung cửa
  if(s.t>sup-.2){const q=outBack(clamp((s.t-tat-.3)/.5));if(q>0){glow(840,716,150*q,'#ff8a1c',.4);hoDen(840,716,66*q,{dia:0,vien:1.2})}}
  box(-300,860,2600,400,'#3a1c6e');box(-300,860,2600,20,'#8a5ac4');box(-300,960,2600,14,'#2a1256');for(let i=0;i<13;i++)box(-160+i*190,1020,100,12,'#8a5ac4',6);
  // cột điện và dây
  line(500,1000,500,140,'#231050',18);line(440,190,560,190,'#231050',12);for(let i=0;i<3;i++){curve(450+i*50,190,900,300+i*18,1500,150+i*20,'#231050',4);curve(450+i*50,190,200,290+i*18,-120,170+i*20,'#231050',4)}
  // chủ nhà: đứng ở cửa, tắt đèn, xách va li rón rén đi về phải
  if(s.t<tat+2.7){const ra=clamp((s.t-tat+.6)/.5),x=lerp(840,1000,smooth(ra))+(u>0?620*u:0),y=lerp(752,800,smooth(ra))-22*abs(sin(u*22)),R=lerp(76,112,ra);const kx=x+R*1.45,ky=y+58;for(const d of[-1,1])limb(x+d*36,y+R*.8,x+d*40+(u>0?34*sin(u*22+(d>0?PI:0)):0),930-(u>0?max(0,cos(u*22+(d>0?PI:0)))*20:0),46,46,-d*.4,'#d6402a',15);ngoiSao(x,y,R,{m:'cam',look:u>0?[sin(s.t*5)>0?.9:-.9,.1]:[.5,.2],mood:.3,smile:.2,shut:s.t<sup?undefined:0,t:s.t,hao:toi?.25:.8,seed:4,my:r=>mu(r)});limb(x+R*.86,y+18,kx,ky,44,44,-1,'#ff9a3d',15);if(ra>.2){box(kx-56,ky+6,112,86,'#3f7bff',12);box(kx-56,ky+38,112,12,'#1f4fb8');box(kx-20,ky-10,40,22,'#ffd23f',8)}limb(x-R*.86,y+18,x-R*.95,y-60,44,44,1,'#ff9a3d',15);if(u>0){line(x-R*.95,y-70,x-R*.95,y-110,'#ffffff',7);dot(x-R*.95,y-60,12,'#fff')}}
  if(toi){for(let i=0;i<3;i++)puff(840,600,s.t-tat,{r:150,c:'#ffe88f',dur:.5,seed:i})}
  // hai nhà khoa học: người cầm chổi quét mây bụi, người soi kính
  if(c2>0){const x1=lerp(-200,520,c2),q=sin(s.t*7),che=s.on('bụi che',.8,.5);for(let i=0;i<9;i++){const a=i/9*TAU;g.save();fade(che*.93);dot(840+cos(a)*(150+20*sin(s.t+i))-30*q,690+sin(a)*120,92+16*sin(s.t*2+i),i%2?'#b98ad6':'#9a6cc4');g.restore()}if(che>0){g.save();fade(che*.93);dot(840-20*q,690,150,'#a87acc');g.restore();for(let i=0;i<10;i++){const k=frac(s.t*.9+i/10);g.save();fade(che*(1-k));dot(720-330*k*(rand(i)+.4),800-260*k*rand(i*3),12+20*k,'#d9b8ec');g.restore()}}
    folk(0,x1,985,1.75,{look:[.8,-.1],mood:-.6,smile:-.1,rh:[78,-60+16*q],lh:[34,-34+10*q],c:{top:'#f4f1ff'},hold(){at(0,0,1.15+.3*q);line(0,90,0,-96,'#d98a48',10);path('M-34-96H34L52-180H-52Z','#ffd23f');for(let i=-3;i<=3;i++)line(i*9,-98,i*14,-178,'#c98a1c',4);done()}});
    folk(1,lerp(2300,1240,c2),985,1.75,{dir:-1,look:[.8,-.1],mood:-.4,smile:.1,open:talk(s.t)*.5,rh:[84,-150],c:{top:'#f4f1ff'},hold(){at(16,-26);line(0,30,-14,74,'#7a3b1c',11);dot(0,0,38,'#bfefff99');ring(0,0,38,'#ffd23f',9);done()}})}
  done();vignette(.3,'#0d0530')},

'ep-mia'(s){const ep=s.at('Ép cả'),vb=s.at('viên bi'),hd=s.at('thành hố đen'),k=clamp((s.t-ep+.1)/2.6),ra=clamp((s.t-ep-2.3)/.55),z=smooth((s.t-ep-2.6)/.7);
  camera(lerp(960,1015,z),lerp(540,745,z),lerp(1,2.05,z));bg('#3fc4f0','#b5f0ff','#fff3c4');glow(300,120,360,'#fff3c0',.9);clouds(5,{y0:60,y1:220,a:.9});city(700,{c:'#7ccbe6',win:'#e6fbff',h:330,seed:21,lit:.5});
  for(let i=0;i<4;i++){box(-60+i*560,330,430,560,['#ffb866','#ff8a7a','#8fd6a0','#ffcf5a'][i],6);box(-60+i*560,330,430,34,'#ffffff66');for(let j=0;j<2;j++){box(-10+i*560+j*180,420,130,170,'#2f7fae',8);box(0+i*560+j*180,430,110,150,'#8fe6ff',6)}}tree(1780,890,1.7,{c:'#2fbf71',seed:3});tree(60,900,1.9,{c:'#25ab64',seed:6});
  box(-200,870,2400,400,'#e8b98a');box(-200,870,2400,22,'#ffe0b8');for(let i=0;i<14;i++)line(i*190-120,892,i*230-400,1180,'#cf9a68',5);
  // dù che và xe nước mía
  line(960,170,960,640,'#8a94b8',18);for(let i=-3;i<3;i++)path2(()=>{g.moveTo(960,60);g.quadraticCurveTo(960+i*150-10,100,960+i*180,250);g.quadraticCurveTo(960+i*180+90,290,960+(i+1)*180,250);g.quadraticCurveTo(960+(i+1)*150+10,100,960,60)},i%2?'#ffffff':'#ff4f5e');dot(960,58,16,'#ffd23f');
  box(560,640,800,250,'#2f9e6a',18);box(560,640,800,34,'#6fe0a0',14);box(560,850,800,40,'#1c7048',10);for(let i=0;i<5;i++)line(620+i*170,690,620+i*170,840,'#1c7048',8);for(const x of[660,1260]){dot(x,900,72,'#1c1338');dot(x,900,50,'#c9d2ea');for(let i=0;i<8;i++){const a=i/8*TAU;line(x,900,x+cos(a)*48,900+sin(a)*48,'#7a86a8',6)}dot(x,900,13,'#ff5d73')}
  // bó mía
  for(let i=0;i<7;i++){at(640+i*17,640,-.12+i*.04);box(-10,-330,20,340,i%2?'#7bc04a':'#9ad65a',6);for(let j=0;j<5;j++)box(-12,-300+j*66,24,8,'#4f8a2a',3);path(`M0-330Q-40-400-70-380M0-330Q30-420 70-400`,'#3fa04a',9);done()}
  // Trái Đất bị cuốn vào khe hai trục
  const q=s.t*2.4*(s.t>ep-.2?1.6:.5),tx=1010,Y1=330,Y2=560,tdv=1-clamp(k*1.35),rung=k>0&&k<1?6*sin(s.t*52):0;
  const tdY=lerp(320,455,smooth(k*1.3));if(k<.98){const r=165,sx=lerp(1,.2,inCubic(clamp(k*1.25)));clip(()=>g.rect(-300,-400,2600,845),()=>{at(tx+rung,tdY-20,0,lerp(1,.42,smooth(k*1.2)),lerp(1,1.25,smooth(k*1.2)));traiDat(0,k<=0?-30+10*sin(s.t*3):-40*(1-k)+200*inCubic(k),r,{mood:k>0?1:.6,look:[0,.9],smile:-.4,open:k>0?.8:.15,shut:0,spin:.2});done()})}
  // khung máy + hai trục quay
  box(790,420,440,240,'#8a94b8',18);box(790,420,440,26,'#dfe6ff',14);box(812,452,396,186,'#3a4468',12);for(const[x,d]of[[915,1],[1105,-1]]){dot(x,540,92,'#5b6a94');dot(x,540,82,'#c9d2ea');for(let i=0;i<14;i++){const a=i/14*TAU+q*d;line(x+cos(a)*52,540+sin(a)*52,x+cos(a)*80,540+sin(a)*80,'#7a86a8',9)}dot(x,540,42,'#ffd23f');dot(x,540,16,'#8a4a1c')}
  if(k>.15&&k<1)for(let i=0;i<16;i++){const f=frac(rand(i)+s.t*2),a=-PI/2+(rand(i*3)-.5)*2.6;dot(tx+cos(a)*230*f,470+sin(a)*170*f+160*f*f,11*(1-f)+3,i%3?'#5fb8ff':'#6fd87a')}
  box(975,636,80,46,'#8a94b8',8);poly([[985,682],[1045,682],[1030,712],[1000,712]],'#5b6a94');
  // tay quay lớn do Cục Tẩy quay
  const wa=q*1.1,wx=1330,wy=540;line(1210,540,wx,wy,'#5b6a94',26);ring(wx,wy,128,'#ff4f5e',22);for(let i=0;i<3;i++)line(wx+cos(wa+i*2.09)*126,wy+sin(wa+i*2.09)*126,wx-cos(wa+i*2.09)*20,wy-sin(wa+i*2.09)*20,'#ff8a7a',14);const hx=wx+cos(wa)*126,hy=wy+sin(wa)*126;const TX=1560,TY=690;box(1440,790,250,100,'#d98a48',10);box(1440,790,250,20,'#ffb061',8);dot(hx,hy,18,'#ffd23f');tay(TX,TY,1.25,{dir:-1,look:[.7,-.2],mood:k>0&&k<1?-1:-.2,smile:.8,open:k>0&&k<1?.4:0,lh:[-140,20],rh:(()=>{const p=rieng(TX,TY,1.25,-1,hx,hy);const d=hypot(p[0]-108,p[1]-4),m=min(1,90/d);return[108+(p[0]-108)*m,4+(p[1]-4)*m]})(),san:0,hat(){path2(()=>{g.moveTo(-130,-66);g.lineTo(0,-150);g.lineTo(130,-66);g.closePath()},'#ffe6a6');path2(()=>{g.moveTo(0,-150);g.lineTo(130,-66);g.lineTo(30,-66);g.closePath()},'#e8b95c')}});
  // ly hứng: viên bi đen rơi xuống
  const gx=1015,gy=830;path2(()=>{g.moveTo(gx-62,gy-96);g.lineTo(gx+62,gy-96);g.lineTo(gx+50,gy+34);g.lineTo(gx-50,gy+34)},'#e6fbff66');if(ra>0){const by=lerp(700,gy+10,ra<1?inCubic(ra):1)-(ra>=1?34*abs(sin((s.t-ep-2.85)*9))*exp(-(s.t-ep-2.85)*3):0),nb=s.on('thành hố đen',.4,.2);glow(gx,by,70+40*nb,'#ff9a2a',.35+.4*nb);saoCong(gx,by,26,{n:0});hoDen(gx,by,21,{dia:0,vien:1.4});for(let i=0;i<3;i++){const f=frac(s.t*.8+i/3);if(nb>0){g.save();fade(nb*(1-f));ring(gx,by,24+60*f,'#ffd84a',4);g.restore()}}}
  path2(()=>{g.moveTo(gx-62,gy-96);g.lineTo(gx-50,gy+34);g.lineTo(gx+50,gy+34);g.lineTo(gx+62,gy-96)},'#ffffffcc',7);line(gx-44,gy-76,gx-38,gy+4,'#ffffffaa',7);box(gx-110,gy+38,220,14,'#ffd23f',6);
  const nh=s.on('chín mi li mét',.4,-.1);if(nh>0&&z>.6){callout(gx+215,gy-70,gx+18,gy+4,'9 mm',{p:nh*z,size:40,b:'#c4243f'})}
  done()},

'chay-thoat'(s){const u1=s.at('muốn thoát'),u2=s.at('Tới một cỡ'),u3=s.at('Mà nhanh hơn'),k1=s.on('càng bị ép nhỏ',.8,.1,inOut),k2=s.on('Tới một cỡ',.6,.15,inOut),R=lerp(lerp(330,190,k1),84,k2),cx=760,cy=720;
  camera(960,540,1+.05*s.p);bg('#06302e','#0b6a5c','#7ad13f');nebula(['#1fd19a','#0b8a8a','#d9f04a'],{seed:51,a:.45});stars({n:130,seed:41});sphere(1330,170,70,'#ff8a5c',{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,2*r,r*.16,'#ffffff30')}});
  // mặt đất cong xa làm nền
  oval(760,1500,1500,520,'#063f3a');oval(760,1520,1500,520,'#04302c');for(let i=0;i<8;i++)rock(-60+i*290,1040+18*(i%2),50+30*rand(i),{seed:i,c:'#0e5a50'});
  // tay ép hai bên
  const an=bump(s.t,.1,.5,s.d-1.2,s.d-.8);if(an>0)for(const d of[-1,1])banTay(cx+d*(R+8+500*(1-an)),cy+10*sin(s.t*20),1.0,d>0?PI:0,'#7b4dff');
  glow(cx,cy,R*2,'#ffd84a',.3);if(k2<.9)traiDat(cx,cy,R,{mood:.9,look:[.3,-.8],smile:-.3,open:.35+.2*sin(s.t*12),rung:3,ret:0,spin:.1});if(k2>.1){g.save();fade(k2*1.4-.2);saoCong(cx,cy,130,{n:0});hoDen(cx,cy,R,{dia:0,vien:1.3});g.restore();for(let i=0;i<5;i++)ring(cx,cy,R+26+i*22+6*sin(s.t*5-i),alpha('#ffd84a',.5-.09*i),5)}
  // đường bay dự kiến. phase 1: bóng thoát; phase 2: tên lửa phun hết ga; phase 3: tia sáng vòng lại
  const bay=(t0,len,cao,ve)=>{const q=(s.t-t0)/len;if(q>=0&&q<=1)ve(q,cao)};
  bay(.15,1.7,1,q=>{const x=cx+80+640*q,y=cy-330-520*outCubic(q)+80*q*q;for(let i=1;i<6;i++){const r=max(0,q-i*.03);dot(cx+80+640*r,cy-330-520*outCubic(r)+80*r*r,12-2*i,'#ffffff88')}at(x,y,q*9);dot(0,0,40,'#ffffff');for(let i=0;i<5;i++)dot(cos(i*1.257)*24,sin(i*1.257)*24,10,'#1b0b3a');dot(0,0,11,'#1b0b3a');done()});
  {const q=(s.t-u1)/(u2-u1+.1);if(q>=0&&q<1.05){const y=cy-R-110-660*pow(clamp(q),1.7),x=cx+30*sin(q*5)+250*q*q;smoke(cx+20,cy-R+20,{n:10,h:min(520,cy-R-y),w:44,c:'#e6ffe0',sp:.8,lean:120*q});rocket(x,y,1.15,.32*q,{fire:1.6+.3*sin(s.t*30)});for(let i=0;i<4;i++){const f=frac(s.t*2+i/4);g.save();fade(1-f);line(x+70+30*f,y-70+i*30,x+110+60*f,y-90+i*30,'#8fe9ff',7);g.restore()}}}
  {const q0=s.t-u2-.7;if(q0>0){const L=1.55,n=floor(q0/L),q=q0/L-n,H0=[360,430,300,330][n%4],d=n%2?-1:1,P=f=>{const a=PI*f;return[cx+d*(20+300*sin(a*.5)*sin(a)*.9+f*40),cy-R*.8-H0*sin(a)]};const pts=[];for(let i=0;i<=24;i++){const f=max(0,q-.42)+(q-max(0,q-.42))*i/24;pts.push(P(f))}for(let i=1;i<pts.length;i++){g.save();fade(i/24);line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],'#ffe06a',8+22*i/24);line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],'#ffffff',3+9*i/24);g.restore()}const p=pts[24],p2=P(q+.02),a=atan2(p2[1]-p[1],p2[0]-p[0]);if(q<.95){glow(p[0],p[1],130,'#fff3a0',.9);spark(p[0],p[1],86,'#fff8d0',a);dot(p[0],p[1],36,'#ffffff');eyes(p[0],p[1]-6,12,{gap:2.6,look:[cos(a),sin(a)],mood:q>.45?1:-1,shut:0});mouth(p[0],p[1]+15,20,{open:q>.45?.6:.1,smile:q>.45?-.4:.8})}else shock(cx,cy,(q-.95)*L,{r:220,c:'#ffe06a',w:22})}}
  // thang tốc độ: vạch ánh sáng là trần
  const sp=clamp(.12+.38*k1+.5*k2+(k2>=1?.03*sin(s.t*20):0)),x0=1500,y0=940,h=720;box(x0-10,y0-h-10,120,h+20,'#04211f',22);const hh=h*sp;box(x0,y0-hh,100,hh,vgrad(y0-h,y0,'#ff4f6d','#ffd84a','#38e0a0'),14);for(let i=0;i<9;i++)line(x0+110,y0-i*h/8,x0+136,y0-i*h/8,'#ffffffaa',6);for(let i=0;i<2;i++)poly([[x0-60,y0-hh-26],[x0-14,y0-hh],[x0-60,y0-hh+26]],'#ffffff');line(x0-40,y0-h,x0+190,y0-h,'#fff3a0',9);spark(x0+150,y0-h,30,'#fff8d0',s.t);tag(1560,150,'TỐC ĐỘ ÁNH SÁNG',{p:s.on('nhanh hơn ánh sáng',.45,.2),size:50,b:'#c4183f'});text(1620,1000,'TỐC ĐỘ THOÁT',44,{c:'#ffffff'});
  done()},

'chan-troi'(s){const go=s.at('gõ cửa'),tg=s.at('bức tường'),cx=1790,cy=560,R=820,ten=s.on('chân trời sự kiện',.45,.1),mx=cx-R;
  // tay Tí: gõ vào hư không, tay xuyên qua, ngã chúi
  const k1=clamp((s.t-tg+.5)/.35),go2=clamp((s.t-tg-.1)/.4),nga=s.on('gõ cửa',.7,.1),z=smooth((s.t-tg+.9)/.7);
  camera(lerp(960,880,z),lerp(540,560,z),lerp(1,1.34,z));bg('#1a0436','#6a1246','#ff6a2a');nebula(['#ff7a2a','#c42a6e','#5a1fd1'],{seed:61,a:.5});saoCong(cx,cy,R*1.25,{n:330,seed:42,dx:s.t*22,min:R});
  for(let i=0;i<7;i++){const a0=s.t*(.25+.05*i)+i*1.1;ring(cx,cy,R+34+i*24,['#fff3c0','#ffd84a','#ff9a2a','#ff6a2a','#d6283a','#8a1d5e','#4a1050'][i],22-i,a0,a0+3.6);ring(cx,cy,R+34+i*24,['#fff3c0','#ffd84a','#ff9a2a','#ff6a2a','#d6283a','#8a1d5e','#4a1050'][i],12-i,a0+3.9,a0+5.6)}
  dot(cx,cy,R+14,'#1a0418');dot(cx,cy,R,'#020006');
  // vạch ranh giới sáng dần rồi chạy dọc theo mép
  g.save();fade(.45+.55*ten);g.setLineDash([46,26]);g.lineDashOffset=-s.t*90;ring(cx,cy,R,'#ffffff',10);g.setLineDash([]);g.lineDashOffset=0;g.restore();
  for(let i=0;i<3;i++){const q=s.t-tg-.1-i*.28;if(q>0&&q<1.1){g.save();fade(1-q/1.1);ring(mx+16,590,50+230*q,'#ff9a6a',12*(1-q)+2,PI*.5,PI*1.5);g.restore()}}
  // mỏm đá trôi để đứng
  const lac=6*sin(s.t*1.6),tx=mx-190+36*nga,ty=600+lac,di=1-smooth((s.t-.2)/1.7),bc=di>0&&s.t>.2?s.t*9:0;path(`M${tx-330} ${ty+132}L${tx+130} ${ty+128}L${tx+90} ${ty+210}L${tx-40} ${ty+290}L${tx-220} ${ty+240}Z`,'#5a1f52');path(`M${tx-330} ${ty+132}L${tx+130} ${ty+128}L${tx+110} ${ty+160}L${tx-300} ${ty+164}Z`,'#c4567a');for(let i=0;i<4;i++)rock(120+i*150,250+520*rand(i+2)+16*sin(s.t+i),26+22*rand(i),{seed:i+3,c:'#7a2a56',rot:s.t*.2+i});
  const gx=k1<=0?70:lerp(70,go2>0?170:134+10*sin(s.t*22),k1),gy=lerp(-30,-70,k1);ti(tx-210*di,ty-6*abs(sin(bc)),1.42,{rot:.05+.32*nga,look:[s.t<s.at('Nó')?.8*sin(s.t*2.2):.9,go2>.5?-.1:s.t<s.at('Nó')?-.7:.1],mood:go2>.4?.9:-.2,smile:go2>.4?-.2:.7,open:nga>.3?.8:go2>.4?.4:0,shut:0,rh:[gx,gy],lh:[-80,lerp(-22,-120,nga)],lf:[-30-20*nga+28*sin(bc)*di,92-6*nga-14*max(0,cos(bc))*(bc>0)*di],rf:[30-28*sin(bc)*di,92-22*nga-14*max(0,-cos(bc))*(bc>0)*di]});
  // phần tay đã lọt qua vạch: tối đỏ
  if(go2>0){g.save();g.beginPath();g.arc(cx,cy,R-4,0,TAU);g.clip();glow(mx+90,ty-80,250,'#5a0a14',.75*go2);g.restore()}
  if(nga>.1)for(let i=0;i<5;i++){const a=-2.4+i*.32;line(tx+110+cos(a)*150,ty-260+sin(a)*60,tx+110+cos(a)*200,ty-260+sin(a)*110,'#ffe88f',10)}
  tag(lerp(560,640,z),lerp(150,240,z),'CHÂN TRỜI SỰ KIỆN',{p:ten,size:lerp(66,52,z),b:'#c4183f'});done();vignette(.3,'#12021f')},

'thac-nuoc'(s){const xa=s.at('Ở xa'),qua=s.at('Qua một vạch'),nh=s.at('nước chảy'),dg=s.at('và đường nào'),het=s.d;
  // vị trí thuyền trên sông (thế giới rộng 3400), mép thác ở 2500, vạch ở 1500
  const v1=clamp((s.t-qua)/(dg-qua)),bx=s.t<qua?700+230*sin((s.t)*1.25)*smooth(s.t/1.2)+360*smooth((s.t-qua+1.1)/1.1):lerp(1060+230*sin(qua*1.25),2050,v1*v1*.55+v1*.45)+(s.t>dg?390*inCubic((s.t-dg)/(het-dg-.35)):0),by=720+(s.t<qua?60*sin(s.t*1.9):60*sin(qua*1.9)*(1-v1)),X=2500,roi=clamp((s.t-het+.55)/.5);
  const camX=clamp(bx+140,960,2260),kk=lerp(1,1.12,s.on('nước chảy',1));camera(camX,lerp(540,570,v1),kk);bg('#2ab7c9','#a8f0d8','#fff0b0');glow(camX-500,170,300,'#fff8d0',.9);
  g.save();g.translate((camX-960)*.8,0);clouds(6,{y0:50,y1:210,a:.95});peaks(520,'#58b8a8',{n:6,h:300,snow:null,seed:6});g.restore();g.save();g.translate((camX-960)*.5,0);hills(470,'#2f9e7a',{seed:9,amp:46,n:12});g.restore();
  // bờ xa với cây
  box(-300,500,2820,80,'#1f8a5c');for(let i=0;i<26;i++){const x=-200+i*108;tree(x,520+10*(i%2),.75+.35*rand(i),{c:i%3?'#2fae66':'#1c8f58',seed:i,kind:i%4?'round':'pine'})}for(let i=0;i<14;i++)rock(-150+i*200,566,26+14*rand(i),{seed:i,c:'#6a8f8a'});
  // mặt nước, vệt chảy nhanh dần về phía thác
  g.beginPath();g.moveTo(-400,560);g.lineTo(X-40,560);g.quadraticCurveTo(X+30,600,X+40,1000);g.lineTo(X+40,1300);g.lineTo(-400,1300);g.closePath();fill(hgrad(0,X,'#16a7c9','#1f7fe0','#1656c4'));
  for(let i=0;i<90;i++){const y=580+440*rand(i*3),f=frac(rand(i)+s.t*(.055+.05*rand(i*5))),x=-300+(X+330)*pow(f,1.0+.0)+0,w=clamp((x-600)/1700),L=40+230*w*w+40*rand(i*7);g.save();fade(.55*min(1,(X-x)/60)*min(1,f*8));const xx=-300+(X+330)*lerp(f,f*f*(.6+.4*f)+0,.55);box(xx,y,min(L,X+20-xx),5+5*w,i%4?'#8fe9ff':'#ffffff',4);g.restore()}
  // thác đổ
  for(let i=0;i<20;i++){const y=575+i*24;g.beginPath();g.moveTo(X-70,y);g.quadraticCurveTo(X+30+i*5,y+10,X+60+i*9,1300);pen(i%3?'#5fc8ff':'#ffffff',22)}for(let i=0;i<30;i++){const q=frac(rand(i)+s.t*1.3);g.save();fade(.8*(1-q));dot(X+80+220*rand(i*3),620+640*q,16+34*q,'#ffffff');g.restore()}for(let i=0;i<12;i++){const q=frac(rand(i+3)+s.t*.35);g.save();fade(.55*sin(q*PI));dot(X+140+260*rand(i),1050-420*q,80+70*q,'#ffffff');g.restore()}
  path(`M${X+330} 1400V640Q${X+420} 560 ${X+560} 600L${X+1300} 520V1400Z`,'#2a6f5a');path(`M${X+330} 700V640Q${X+420} 560 ${X+560} 600L${X+1300} 520V580L${X+560} 660Q${X+420} 620 ${X+330} 700Z`,'#4fc47a');
  // vạch vô hình
  const va=bump(s.t,qua-.5,qua-.1,het,het+1);g.save();fade(.35+.65*va);g.setLineDash([34,24]);line(1560,575,1470,1040,'#ffe88f',12);g.setLineDash([]);g.restore();
  // mũi tên: xa thì đủ hướng, gần thì mọi hướng đều cong về thác
  const m1=bump(s.t,xa-.1,xa+.4,qua-.5,qua-.1);for(let i=0;i<6;i++){const a=i/6*TAU+.3;if(m1>0)arrow(bx+cos(a)*250,by+30+sin(a)*130,bx+cos(a)*(390+14*sin(s.t*6)),by+30+sin(a)*205,'#fff8d0',22,m1)}
  const m2=s.on('và đường nào',.6,.2);if(m2>0)for(let i=0;i<5;i++){const y=610+i*92,f=frac(s.t*.8+i*.23),x=1650+560*f;g.save();fade(m2*sin(f*PI));arrow(x,y,x+150,y+(780-y)*.12,'#ff4f6d',18);g.restore()}
  // thuyền thúng của Tẩy
  const cheo=s.t<qua?sin(s.t*5):sin(s.t*17),nghi=s.t<qua?.05*sin(s.t*2.4):.06*sin(s.t*9)+1.1*inCubic(roi),yb=by+520*inCubic(roi)-40*sin(roi*PI*.5);
  g.save();fade(.45);oval(bx,yb+78,215,34,'#0b3f9e');g.restore();for(let i=0;i<3;i++){const q=frac(s.t*(s.t<qua?.8:2.2)+i/3);g.save();fade(.8*(1-q));ring(bx,yb+70,0,'#fff');g.beginPath();g.ellipse(bx-(s.t>qua?70*q:0),yb+74,190+110*q,34+22*q,0,0,TAU);pen('#ffffff',7);g.restore()}
  at(bx,yb,nghi);path2(()=>g.ellipse(0,10,190,46,0,0,TAU),'#7a4a1c');tay(0,-62,1.12,{chan:0,san:0,look:s.t<qua?[.5+.3*sin(s.t),0]:[s.t>dg?.9:-.8,.1],mood:s.t<qua?0:1,smile:s.t<qua?.9:-.4,open:s.t<qua?0:.5+.4*abs(sin(s.t*8)),shut:s.t<qua?undefined:0,lh:[-138,20+16*cheo],rh:[150,10-18*cheo],hat(){path2(()=>{g.moveTo(-140,-62);g.lineTo(0,-156);g.lineTo(140,-62);g.closePath()},'#ffe6a6');path2(()=>{g.moveTo(0,-156);g.lineTo(140,-62);g.lineTo(34,-62);g.closePath()},'#e8b95c')}});
    path2(()=>{g.moveTo(-190,10);g.quadraticCurveTo(-170,112,0,116);g.quadraticCurveTo(170,112,190,10);g.quadraticCurveTo(0,86,-190,10)},'#c98a3d');for(let i=0;i<9;i++)curve(-160+i*40,38-abs(i-4)*3,-140+i*36,80,-110+i*28,104,'#8f5a22',5);g.beginPath();g.ellipse(0,10,190,46,0,0,PI);pen('#ffc27a',13);
    // mái chèo
    for(const d of[-1,1]){const px=d*(d>0?168:155),py=d>0?-52-20*cheo:-40+18*cheo;at(px,py,d*(.5+.5*cheo*d));line(0,-90,0,130,'#a4551f',13);oval(0,150,24,48,'#ffd23f');done()}done();
  if(s.t>qua)for(let i=0;i<8;i++){const q=frac(s.t*3+i/8);g.save();fade(1-q);dot(bx+(i%2?170:-170)+(rand(i)-.5)*160*q,yb+50-120*q+160*q*q,13*(1-q)+4,'#ffffff');g.restore()}
  done();leafy(-10,1130,1.15,.5,{a:'#0f6b4a',b:'#22a05c'});leafy(1940,1140,1.0,-.5,{a:'#0f6b4a',b:'#1c8f58'})},
});
