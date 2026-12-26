// ===== CHƯƠNG 3: thiên hà xa nhất, ngôi sao cuối, mất hình (cảnh 19–21…)
KZ.enter({'cham-do':{type:'push',dir:'left',len:.5},'mat-hinh':{type:'cut'}});
// gương lục giác vàng của kính Webb, nhìn từ phía sau vai
function lucGiac(x,y,r,c,w=0){poly(Array.from({length:6},(_,i)=>[x+cos(i*TAU/6)*r,y+sin(i*TAU/6)*r]),c,w)}
function guongWebb(x,y,s,o={}){const {rot=0,anh=0}=o;at(x,y,rot,s,s*.94);const R=92,O=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(abs(q+r)>2||(!q&&!r))continue;O.push([q*R*1.56,(r+q/2)*R*1.8])}
  for(const[a,b]of O)lucGiac(a+12,b+16,R*1.03,'#2a1a3a');for(const[a,b]of O){lucGiac(a,b,R*1.02,'#7a4a12');lucGiac(a,b,R*.95,lgrad(a-R,b-R,a+R,b+R,'#fff0a8','#ffc93d','#d98a1f'));path(`M${a-R*.6} ${b-R*.5}L${a+R*.1} ${b-R*.7}L${a-R*.3} ${b+R*.7}Z`,'#ffffff30');if(anh>0){glow(a+R*.2,b-R*.1,40,'#ff4a3a',anh);dot(a+R*.2,b-R*.1,9*anh,'#ff5a4a')}}
  line(-300,330,20,-30,'#3a2a4f',16);line(330,300,20,-30,'#3a2a4f',16);line(10,-420,20,-30,'#3a2a4f',16);dot(20,-30,66,'#2a1a3a');dot(20,-32,56,'#5a4a7a');dot(20,-32,34,'#ffc93d');done()}
KZ.film({
'cham-do'(s){const t=s.t,a=s.at('This red dot'),b=s.at('just two hundred'),k=inOut((t-a+.4)/.8),z=(t-b+.3)/1.1;
  if(k<1){camera(lerp(1000,1180,smooth(t/3)),540,lerp(1.15,1.5,smooth(t/3)),.05);bg('#0a2a3a','#0f4a55','#157a72');for(let i=0;i<16;i++)box(-300+i*170,-300,8,1800,'#ffffff0a');for(let i=0;i<8;i++){dot(100+i*270,90+(i%2)*900,22,'#08222c');line(88+i*270,90+(i%2)*900,112+i*270,90+(i%2)*900,'#2f8f96',5)}
    // lõi trái đã đầy ắp, lõi phải gần như trơ
    loiBang(480,560,440,.98,-t*1.2,{c:'#1a1430'});loiBang(1390,560,440,.045,-t*7,{c:'#1a1430',vien:'#ffb03a'});daiBang([[700,960],[1000,1000],[1250,860],[1400,760]],16);at(1390,560,-t*7);vqc(0,-118,40,{rot:t*7+.3*sin(t*5),look:[-.4,.3],mood:.6,tay:1});done();done();tag(1560,150,'98%',{p:s.on('Ninety-eight',.4)*clamp(1-(t-a+.75)/.25),size:96,b:'#c41f4a',r:.03})}
  if(k>0){g.save();g.beginPath();g.rect(W*(1-k),0,W,H);g.clip();const x0=1370,y0=330,zz=1+4.6*inOut(clamp(z)),e=clamp((z-.45)/.4);if(e<1){g.save();g.translate(x0,y0);g.scale(zz,zz);g.translate(-x0,-y0);bg('#040410','#0c0a22','#1c0f34');stars({n:150,seed:61,a:.9});for(let i=0;i<16;i++)thienHa(rand(i+2)*2000,rand(i+30)*1080,14+24*rand(i+4),{k:i,rot:i,nghieng:.6,a:.7});
      const d=.75+.25*sin(t*5);glow(x0,y0,120,'#ff3a2a',.7*d);dot(x0,y0,13,'#ff4a3a');dot(x0,y0,6,'#ffb0a0');g.setLineDash([16,12]);ring(x0,y0,62,'#fff1d6',4,t*.6,t*.6+TAU);g.setLineDash([]);g.restore();
      const gx=lerp(560,-700,inCubic(clamp(z*1.4)));at(gx,520,0);guongWebb(0,0,1.18,{rot:-.12+.02*sin(t),anh:.35+.65*bump(t,a,a+.4,b,b+.4)});path('M-900 560L700 380L900 700H-900Z','#c06ad0');path('M-900 600L760 430L960 740H-900Z','#8a3aa8');path('M-900 650L820 480L1000 800H-900Z','#5a2480');vqc(395,392,44,{look:[.7,-.8],mood:.5,rot:.1});done();
      for(let i=0;i<5;i++){const u=frac(i/5+t*.6);if(z<.2)dot(lerp(x0,700,u),lerp(y0,600,u),7,alpha('#ff6a5a',.9*sin(u*PI)))}}
    if(e>0){g.save();fade(e);bg('#2a0612','#6a1220','#b32a24');for(let i=0;i<9;i++)glow(rand(i)*W,rand(i+7)*H,340,i%2?'#ff5a3a':'#7a1a5a',.3);stars({n:40,seed:71,a:.5});
      // thiên hà bé: cục khí lổn nhổn đầy sao mới sinh
      at(960,520,.06*sin(t),lerp(.7,1.08,smooth((z-.45)/2)));glow(0,0,520,'#ff8a4a',.6);for(let i=0;i<13;i++){const an=i*2.4,q=210*sqrt(rand(i+3));blob(cos(an)*q*1.3,sin(an)*q*.85,96+60*rand(i),['#ff6a3a','#ff9a4a','#e03a4a'][i%3],{seed:i,sp:.5})}for(let i=0;i<9;i++){const an=i*2.4+1,q=150*sqrt(rand(i+13));blob(cos(an)*q*1.2,sin(an)*q*.8,60+44*rand(i+5),['#ffd08a','#ffb35a','#fff0c2'][i%3],{seed:i+20,sp:.5})}for(let i=0;i<34;i++){const an=rand(i+8)*TAU,q=290*sqrt(rand(i+41));spark(cos(an)*q*1.3,sin(an)*q*.85,(8+16*rand(i))*(.6+.4*sin(t*5+i)),i%3?'#ffffff':'#bfe6ff')}
      eyes(0,-10,44,{gap:2.9,look:[.1,.4],mood:.4,bc:'#5a1020'});mouth(0,72,46,{smile:.6,open:.35,c:'#5a1020'});for(const d of[-1,1])oval(d*132,54,32,20,'#ff5a6a88');done();vqc(1490,820,50,{look:[-.7,-.6],mood:.3,smile:.8});g.restore()}g.restore()}
  vignette(.35,'#05020f')},
'ngoi-cuoi'(s){const t=s.t,a=s.at('switch off'),b=s.at('one by one'),c=s.at('Nobody knows'),d=s.at('Click'),k=inOut((t-c+.7)/1.6),tat=clamp((t-d-.02)/.06);
  const con=i=>1-clamp((t-a+.15-i*.2)/.12);let sang=0;for(let i=0;i<13;i++)sang+=con(i)/13;sang=max(sang,.12*(1-tat));
  camera(lerp(960,1010,k),lerp(560,430,k),lerp(1,1.9,k));bg(mix('#040512','#0f1a5a',sang),mix('#060818','#2a3a9c',sang),mix('#080a20','#5a7ae0',sang));
  // thung lũng khí nhiều lớp
  const lop=(y,cc,sd,am)=>{const p=[[-300,1400]];for(let i=0;i<=16;i++)p.push([-300+i*160,y+am*sin(i*1.7+sd)+am*.6*sin(i*3.1+sd*2)]);p.push([2300,1400]);poly(p,mix('#05060f',cc,.12+.88*sang))};lop(420,'#4a5fd6',1,90);
  const V=[[220,300,62],[470,170,86],[760,380,48],[1330,250,80],[1620,130,58],[1790,390,92],[90,560,56],[580,560,70],[1240,600,54],[1520,560,66],[350,760,84],[1700,720,74],[820,800,58]];
  const ve=(i)=>{const [x,y,r]=V[i],m=con(i);const xx=x,yy=y+6*sin(t*2+i);if(m>0){glow(xx,yy,r*4,'#8fb8ff',.55*m);for(const q of[0,PI/4])spark(xx,yy,r*2.6*m*(.9+.1*sin(t*7+i)),'#cfe4ff',q);dot(xx,yy,r,'#eaf4ff');dot(xx,yy,r*.86,'#ffffff')}else{const w=t-a+.15-i*.2-.12;dot(xx,yy,r*.8,'#1a2050');ring(xx,yy,r*.8,'#2f3a80',4);if(w<.7){g.save();fade(1-w/.7);puff(xx,yy-r,w,{r:r*.9,c:'#8f9ad6',dur:.7,rise:80});g.restore()}eyes(xx,yy,r*.2,{gap:2.6,shut:1})}if(m>0)eyes(xx,yy,r*.2,{gap:2.6,look:[.2,.3],mood:.3,seed:i})};
  for(let i=0;i<6;i++)ve(i);lop(660,'#3a48b8',4,70);for(let i=6;i<10;i++)ve(i);lop(850,'#2a3494',7,56);for(let i=10;i<13;i++)ve(i);
  // ngôi cuối cùng, có dây kéo đèn
  {const x=1010,y=400+5*sin(t*2),m=1-tat,dk=bump(t,d-.16,d,d+.12,d+.4)*30;if(m>0){glow(x,y,430,'#fff0b8',.8);rays(x,y,{n:12,r:560,c:'#fff3c2',a:.16});spark(x,y,250+14*sin(t*8),'#fff6d0');spark(x,y,190,'#ffffff',PI/4)}dot(x,y,86,m?'#ffe9a0':'#1c2048');dot(x-4,y-5,74,m?'#fffbe6':'#262b5c');eyes(x,y-10,17,{gap:2.8,look:t>c?[.3,.8]:[0,.2],mood:.5,shut:tat?1:undefined,bc:'#7a5a1c'});if(m)mouth(x,y+28,26,{smile:t>c?-.1:.5,c:'#7a5a1c'});curve(x+60,y+64,x+84,y+100,x+80,y+150+dk,m?'#fff1d6':'#3a4070',6);dot(x+80,y+160+dk,15,m?'#ffc93d':'#3a4070');
    vqc(x+122,y+178+dk*.8,40,{look:tat?[0,0]:[-.4,-.9],mood:.7,smile:tat?-.4:.1,quang:tat?.05:.3,a:1-.55*tat});limb(x+100,y+168+dk*.8,x+82,y+160+dk,16,16,1,'#c4264a',7)}
  lop(1010,'#1c2370',11,40);done();if(tat>0)dim(.86*smooth((t-d)/.16),'#020208');vignette(.4*(1-sang)+.1,'#02020c');giatBang(s,{len:.35,dau:1})},
'mat-hinh'(s){const t=s.t,a=s.at('Did you'),l=s.at('Black');bg('#030309');const m1=smooth((t-.02)/.12),x1=560;
  // những con mắt trong bóng tối
  const h=(x,y,r,o={})=>{eyes(x,y,r,{gap:2.6,...o})};{const e=bump(t,0,.12,s.d+1,s.d+2);g.save();fade(max(.75,e));h(300,300,20,{look:[.8,.2],seed:1});h(1640,230,15,{look:[-.6,.5],seed:2});h(1520,900,26,{look:[-.7,-.4],seed:4});g.restore()}
  // vai quần chúng, chỉ thấy lờ mờ
  vqc(560,770,64,{look:[t<a?-.2:.8,-.3],mood:.8,smile:-.2,quang:.08,a:.62});
  // Đom lóe bụng, gõ vào ống kính
  const lo=clamp((t-a+.1)/.12),gl=lo*(.65+.35*sin(t*9)),go=t>a?pow(abs(sin((t-a)*7)),3):0,z=1.5+.5*smooth((t-a)/.5);if(lo>0)glow(1130,700,760,'#ffd84d',.42*gl);dom(1130,560+60*(1-lo),z,{glow:lo?gl:.03,look:[-.1,.1],mood:.7,smile:.1,open:t>a?.35:0,fly:1,lh:[-86,50],rh:[70-34*go,-10-40*go],dir:1});if(lo<1)dim(.8*(1-lo),'#030309');
  if(go>.8)for(let i=0;i<5;i++){const an=-PI/2+(i-2)*.5;line(1010+cos(an)*60,440+sin(an)*60,1010+cos(an)*100,440+sin(an)*100,'#ffffffcc',7)}vignette(.5,'#000004')},
});
