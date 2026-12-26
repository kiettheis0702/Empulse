// ===== CHƯƠNG TRƯA (29–30…)
KZ.enter({'khan-gia':{type:'fade',c:'#fffbd0',len:.45},'chim-kien':{type:'push',dir:'up',len:.6}});
const TR=GIO.trua;
// bóng chim lướt trên mặt đất
function bongChim(x,y,s,vo,dir=1){at(x,y,0,s*dir,s*.42);g.save();fade(.42);oval(0,0,150,64,TR.toi);oval(140,-20,60,48,TR.toi);path('M190-30L262-14L190 6Z',TR.toi);path('M-120-10L-300-46L-310 40L-110 30Z',TR.toi);const w=.35+.65*abs(cos(vo));path(`M50-20C10 ${-150*w} -60 ${-330*w} -150 ${-360*w}C-130 ${-200*w} -100-80-70-10Z`,TR.toi);path(`M50 20C10 ${150*w} -60 ${330*w} -150 ${360*w}C-130 ${200*w} -100 80-70 10Z`,TR.toi);g.restore();done()}
// khóm lá tối có mắt chim nấp bên trong
function khomLa(x,y,s,mo,o={}){const {look=[0,.6],t=T,seed=1,mat=1,c=TR.gan}=o;at(x,y,0,s);dot(0,0,120,'#06282f');if(mo>.35&&mat){const q=smooth((mo-.35)/.4);for(const d of[-1,1]){at(d*44,-4,0,1);oval(0,0,42,40*q,'#35b8f0');oval(-3,-5,34,32*q,'#8fe0ff');eye(0,0,25,{look,iris:'#1b0b2a',shut:max(1-q,blink(t,seed*1.7))});done()}path('M-14 30L14 30L0 66Z','#8a93c4');path('M0 30L14 30L0 66Z','#5a639c')}
  for(let i=0;i<13;i++){const a=i*2.4+.5*rand(seed+i),r=(26+70*mo*(.7+.5*rand(seed+i*2)));g.save();g.translate(cos(a)*r,sin(a)*r);g.rotate(a+(cos(a)>0?.45:-.45)*(1-abs(sin(a))*.5)+.05*sin(t*1.3+i));la(150+130*rand(seed+i*4),[c,mix(c,TR.giua,.4),mix(c,TR.la3,.35)][i%3],{rong:.3,gan:alpha(TR.sang,.25)});g.restore()}done()}
KZ.film({
'khan-gia'(s){const p=TR,w=s.hit('đập cánh'),e=s.on('khán giả',.8,.9,clamp),z=s.on('Đi đánh trận',1.6,.2,inOut);camera(960,lerp(620,500,z),lerp(1.16,1,z));rung(p,{y:830,dx:900+s.t*24});box(-300,-300,2600,1150,vgrad(-100,820,alpha('#fff3a0',.62),alpha('#fff3a0',0)));lightShafts({n:7,c:'#fffbd0',a:.34,h:1000});glow(1380,120,560,'#ffffff',.5);
  for(let r=0;r<4;r++)hang(870+r*62,{n:12+r,s:.52+.12*r,v:170+20*r,dir:1,k:p.k,seed:3+r*7,x0:-300,mang:i=>(i+r)%4===1?1+(i%4):0,loai:i=>(i*3+r)%13===5?'linh':'',lech:12});
  // bóng ba con chim lướt qua thảm kiến
  if(w>-.7)for(let i=0;i<3;i++){const u=(w+.7-i*.42)/1.5;if(u>0&&u<1)bongChim(lerp(i%2?2300:-400,i%2?-400:2300,u),930+30*i,1.0+.15*i,s.t*16+i,i%2?-1:1)}
  // khán giả hiện dần trong lá
  const K=[[330,250,1.05],[1560,300,1.15],[960,170,.95],[1250,400,.72],[640,420,.72],[60,470,.9],[1850,560,.85]];K.forEach((q,i)=>{const mo=clamp((s.t-s.at('Đi đánh trận')-.1-i*.2)/.5),rung2=w>0?6*exp(-w)*sin(w*30+i):0;const v=s.on('Đi đánh trận',.01,1.2);khomLa(q[0]+rung2,q[1],q[2],mo,{seed:i+1,look:[(960-q[0])/900+.35*sin(s.t*1.4+i*.6),.75]})});
  for(let i=0;i<7;i++){const u=w-.0-i*.1;if(u>0&&u<3){at(300+i*230+60*sin(u*3+i),120+260*u,sin(u*3+i),1);path('M0-46C24-20 20 26 0 50C-20 26-24-20 0-46Z',i%2?'#c4592f':'#2a1a3a');line(0,-40,0,62,'#ffd9b0',3);done()}}
  done();tienCanh(p,{trai:1,phai:1,tren:0});vignette(.22,p.toi)},
'chim-kien'(s){const p=TR,z1=s.on('quanh mắt',.7,.3,inOut),z2=s.on('Tên vậy',.8,.2,inOut),ko=s.hit('không rình kiến'),n=s.on('Nó rình',.8,.1,inOut),j=s.hit('đang bỏ chạy'),d=s.on('đang bỏ chạy',.6,.5,inOut),c=s.hit('khỏi đàn kiến');
  const zz=z1*(1-z2);camera(lerp(960,985,zz),lerp(540,345,zz)+0*n,lerp(1.0,1.62,zz));rung(p,{y:900,dx:2300,sx:500});box(-300,-300,2600,1200,vgrad(-100,860,alpha('#fff3a0',.55),alpha('#fff3a0',0)));lightShafts({n:5,c:p.nang,a:.22});
  // cành xiên làm khán đài
  const cz=[[-60,820],[420,700],[900,640],[1160,600]];g.lineCap='round';smoothPts(cz.map(q=>[q[0],q[1]+16]),false);pen('#0a5a62',54);smoothPts(cz,false);pen('#6b4a2e',50);smoothPts(cz.map(q=>[q[0],q[1]-13]),false);pen(p.reu,16);for(let i=0;i<4;i++){g.save();g.translate(150+i*300,752-i*42);g.rotate(i%2?1.2:2.0);la(120,p.la3);g.restore()}
  // sóng kiến dưới đất
  for(let r=0;r<3;r++)hang(930+r*62,{n:13,s:.6+.12*r,v:210,k:p.k,seed:9+r*5,mang:i=>(i+r)%5===1?1+i%4:0,loai:i=>(i*3+r)%12===5?'linh':''});
  // vài con kiến đi ngang mũi chim: nó mặc kệ
  for(let i=0;i<4;i++){const x=-300+s.t*210-i*170+0,yy=x<420?lerp(820,700,clamp((x+60)/480)):x<900?lerp(700,640,(x-420)/480):lerp(640,600,(x-900)/260);if(x<1120)conNgang(x,yy-18,.62,x/.62,p.k,{rot:-.16})}
  const cx=1520,cy=690,phi=j>-.4?clamp((j+.4)/.75):0,qx=phi>0?lerp(1880,cx,phi):1900,qy=phi>0?lerp(930,cy,phi)-150*sin(phi*PI):940,bat=j>.12;
  // chim: đậu → lao → về đậu
  const ve=s.on('khỏi đàn kiến',.8,.1,inOut),di=d*(1-ve),bx=lerp(760,cx-330,di),by=lerp(652,cy+90,di)-60*sin(d*PI)*(1-ve)-120*sin(ve*PI)*(ve<1),bay=di>.03&&di<=1&&!(ve>=1);
  const lk=ko>-.5&&n<.1?[.1,-.8]:n>.0?[.8,.35]:z1>0&&z2<=0?[.4+.3*sin(s.t*2),.1]:[.5,.4];
  const moi=()=>{};if(!bat&&phi>0||(!bat&&n>0))chauChau(qx,qy,1.25,{rot:phi>0?.35*sin(phi*PI)-.05:0,co:phi>0?1-phi:0,look:[-.6,.1]});
  chimKien(bx,by,1.75,{gat:(z1>0&&z2<=0?-.22*bump(s.t,s.at('quanh mắt'),s.at('quanh mắt')+.3,s.at('Tên vậy')-.2,s.at('Tên vậy')):0)+(ko>-.3&&n<.1?-.25*smooth((ko+.3)*4):0)+.1*di,mo:bay&&!bat?1:bat&&c<.6?.5+.4*abs(sin(s.t*12)):n>0?.15:0,canh:bay?1:ko>0&&ko<.4?.25:0,look:lk,nga:lerp(-.16,.14,di),duoi:bay?.2:.12*sin(s.t*3),chan:1,moi:bat?()=>{g.save();g.translate(196,4);g.rotate(.3);chauChau(0,30,.62,{co:.3*sin(s.t*24),look:[.3,-.5]});g.restore()}:null});
  if(j>.1)burst(cx-30,cy-40,j-.12,{n:16,r:220,c:['#ffffff','#b9e24f'],size:12,dur:.6});
  if(z1>0)callout(1290,330,925,232,'da xanh lơ',{p:s.on('mảng da xanh lơ',.7,.4)*(1-z2),size:44,b:'#0f5a8f'});
  done();tienCanh(p,{trai:0,phai:1,tren:0});vignette(.2,p.toi)},
});
