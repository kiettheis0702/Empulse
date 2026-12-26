// ---------- RỪNG NHIỀU LỚP ở tầm mắt con kiến. Mỗi lớp là dải lặp 2600px vẽ sẵn, trôi khác tốc độ ----------
const DAI=2600;
function dai(key,h,ve,dx,y,s=1){const c=layer(key,DAI,h,()=>{const v=(x,f)=>{for(const q of[-DAI,0,DAI]){g.save();g.translate(x+q,0);f();g.restore()}};ve(v)});const w=DAI*s,o=-(((dx%w)+w)%w);for(let i=0;i<3;i++)if(o+i*w<W+400){if(y>-60&&y<500)g.drawImage(c,0,0,c.width,2,o+i*w,-160,w,y+162);g.drawImage(c,o+i*w,y,w,h*s)}}
function than(w,h,c,o={}){const {li=lite(c,.14),sh=dark(c,.2),re=1,seed=1,vach=1}=o,f=w*(.9+.5*re);  // thân cây có bạnh vè, gốc ở (0,0), cao h
  g.beginPath();g.moveTo(-w*.5,-h);g.bezierCurveTo(-w*.42,-h*.5,-w*.5,-h*.28,-f,0);g.lineTo(f,0);g.bezierCurveTo(w*.62,-h*.26,w*.44,-h*.5,w*.5,-h);g.closePath();fill(c);
  g.beginPath();g.moveTo(w*.12,-h);g.bezierCurveTo(w*.2,-h*.4,w*.2,-h*.2,w*.42,0);g.lineTo(f,0);g.bezierCurveTo(w*.62,-h*.26,w*.44,-h*.5,w*.5,-h);g.closePath();fill(sh);
  g.beginPath();g.moveTo(-w*.5,-h);g.bezierCurveTo(-w*.42,-h*.5,-w*.5,-h*.28,-f,0);g.lineTo(-f*.8,0);g.bezierCurveTo(-w*.38,-h*.28,-w*.32,-h*.5,-w*.4,-h);g.closePath();fill(li);
  if(re)for(const d of[-1,1]){g.beginPath();g.moveTo(d*w*.1,-h*.22);g.quadraticCurveTo(d*w*.2,-h*.06,d*w*.05,0);g.lineTo(d*w*.42,0);g.quadraticCurveTo(d*w*.3,-h*.08,d*w*.1,-h*.22);fill(d>0?dark(sh,.15):sh)}
  if(vach)for(let i=0;i<9;i++){const y=-h*(.1+.85*rand(seed+i)),x=(rand(seed+i*3)-.6)*w*.6;box(x,y,w*(.08+.16*rand(seed+i*5)),6,i%2?li:sh,3)}}
function la(L,c,o={}){const {b=dark(c,.2),gan=alpha('#ffffff',.22),rong=.34}=o,q=L*rong;path(`M0 0C${L*.2} ${-q} ${L*.66} ${-q*1.1} ${L} 0C${L*.66} ${q*1.1} ${L*.2} ${q} 0 0Z`,c);path(`M0 0L${L} 0C${L*.66} ${q*1.1} ${L*.2} ${q} 0 0Z`,b);line(-L*.12,0,L*.94,0,gan,max(2,L*.018));for(let i=1;i<6;i++){const u=L*(.1+i*.14),e=q*.7*sin((.12+i*.15)*PI);line(u,0,u+L*.1,-e,gan,max(1.5,L*.01));line(u,0,u+L*.1,e,gan,max(1.5,L*.01))}}
function duongXi(L,c,o={}){const {n=11,cong:cg=.5,t=0}=o;let x=0,y=0,a=-PI/2;const st=L/n;for(let i=0;i<n;i++){const nx=x+cos(a)*st,ny=y+sin(a)*st;line(x,y,nx,ny,dark(c,.25),max(2,L*.016*(1-i/n*.6)));const l=L*.34*sin(PI*(.18+.8*(1-i/n)))*.9;for(const d of[-1,1]){g.save();g.translate(nx,ny);g.rotate(a+d*1.15);oval(l*.5,0,l*.5,l*.13,d<0?c:dark(c,.16));g.restore()}x=nx;y=ny;a+=cg/n*2+t}}
function nam(s,c='#f2557c',o={}){const {ch='#ffe9cf'}=o;g.save();g.scale(s,s);path('M-14 0C-8-40-10-70-6-96H12C12-70 12-40 20 0Z',ch);path('M4 0C8-40 4-70 4-96H12C12-70 12-40 20 0Z',dark(ch,.18));path('M-78-84C-74-144-34-168 4-168C44-168 82-142 86-84C50-70-40-70-78-84Z',c);path('M-78-84C-40-96 50-96 86-84C50-70-40-70-78-84Z',dark(c,.28));path('M-58-112C-48-140-24-154 2-156C-20-146-36-130-42-108Z',lite(c,.4));oval(26,-134,11,8,lite(c,.55));oval(-6,-116,8,6,lite(c,.55));oval(54,-108,8,6,lite(c,.55));g.restore()}
function soi(r,c,seed=1){path(`M${-r} 0C${-r*1.05} ${-r*(.7+.2*rand(seed))} ${-r*.3} ${-r*(1+.1*rand(seed+1))} ${r*.2} ${-r*.9}C${r*.8} ${-r*.8} ${r*1.05} ${-r*.4} ${r} 0Z`,c);path(`M${-r*.1} 0C${r*.3} ${-r*.2} ${r*.5} ${-r*.5} ${r*.2} ${-r*.9}C${r*.8} ${-r*.8} ${r*1.05} ${-r*.4} ${r} 0Z`,dark(c,.22));oval(-r*.4,-r*.62,r*.24,r*.1,lite(c,.35),-.5)}
function laKho(L,c,o={}){const {cong:cg=.18,lo=0,b=dark(c,.24)}=o;g.save();const h=L*cg;path(`M0 0C${L*.14} ${-h*2.2} ${L*.5} ${-h*2.6} ${L} ${-h*.4}C${L*.8} ${h*.7} ${L*.3} ${h*.9} 0 0Z`,c);path(`M0 0C${L*.3} ${-h*.9} ${L*.7} ${-h*.9} ${L} ${-h*.4}C${L*.8} ${h*.7} ${L*.3} ${h*.9} 0 0Z`,b);curve(0,0,L*.5,-h*1.0,L*.97,-h*.4,lite(c,.35),max(3,L*.012));for(let i=1;i<6;i++){const u=i/6.4;line(L*u,-h*1.7*u*(1-u)*2.1,L*(u+.07),-h*2.1*sin(u*PI)*1.0,alpha('#ffffff',.2),max(2,L*.007))}if(lo)oval(L*.62,-h*1.1,L*.035,h*.22,dark(b,.4));g.restore()}
function dayLeo(x,y,h,c,seed=1,n=5){curve(x,y,x+60*(rand(seed)-.5),y+h*.5,x+90*(rand(seed+2)-.5),y+h,c,9);for(let i=0;i<n;i++){g.save();g.translate(x+40*(rand(seed)-.5)*(i/n),y+h*(.2+.75*i/n));g.rotate(i%2?.7:2.4);la(62,i%2?lite(c,.1):c);g.restore()}}
// rung(màu, {dx: máy đã đi ngang bao nhiêu, y: mặt đất, …}) vẽ trời → thân xa → thân gần → bụi → đất. gọi tienCanh() sau khi vẽ nhân vật
function rung(p,o={}){const {dx=0,y=800,key='',nang=1,sx=1380,sy=250,t=T,lopDat=1,xa=1}=o,K=p.dat+key;
  bg(p.sky[2],p.sky[1],p.sky[0]);glow(sx,sy,720,p.nang,.75*nang);glow(sx,sy,300,'#ffffff',.5*nang);
  dai('xa1'+K,900,v=>{for(let i=0;i<19;i++)v(i*DAI/19+60*rand(i),()=>{g.translate(0,900);than(34+46*rand(i+2),1000,p.xa,{vach:0,re:.4,li:lite(p.xa,.1),sh:dark(p.xa,.05)})});for(let i=0;i<26;i++)v(rand(i+90)*DAI,()=>{oval(0,860,130+80*rand(i),70+50*rand(i+4),mix(p.xa,p.xa2,.5))})},dx*.12,y-840);
  if(nang>0)for(let i=0;i<5;i++){const x=sx-560+i*230+50*sin(t*.25+i);g.save();fade((.12+.07*sin(t*.6+i*2))*nang);poly([[x,-40],[x+90,-40],[x-240,y+60],[x-460,y+60]],p.nang);g.restore()}
  dai('xa2'+K,980,v=>{for(let i=0;i<9;i++)v(i*DAI/9+110*rand(i+20),()=>{g.translate(0,980);than(90+70*rand(i+5),1100,p.xa2,{seed:i,li:mix(p.xa2,p.nang,.22)})});for(let i=0;i<9;i++)v(rand(i+40)*DAI,()=>dayLeo(0,0,280+330*rand(i),p.giua,i));for(let i=0;i<30;i++)v(rand(i+140)*DAI,()=>{g.translate(0,985);g.rotate(-.5+rand(i));duongXi(170+130*rand(i+3),mix(p.xa2,p.giua,.55),{cong:rand(i)-.5})})},dx*.3,y-930);
  g.save();fade(.35);box(-W,y-230,W*3,300,vgrad(y-230,y+20,alpha(p.sang,0),alpha(p.sang,.8)));g.restore();
  if(xa)dai('gan'+K,1000,v=>{for(let i=0;i<4;i++)v(i*DAI/4+260*rand(i+60),()=>{g.translate(0,1000);than(170+80*rand(i+7),1100,p.giua,{seed:i+9,li:mix(p.giua,p.sang,.3)});for(let j=0;j<5;j++){g.save();g.translate(-60+30*j,-120-60*j);oval(0,0,70-6*j,16,mix(p.reu,p.giua,.35));oval(-6,-5,56-6*j,9,p.reu);g.restore()}});for(let i=0;i<26;i++)v(rand(i+240)*DAI,()=>{g.translate(0,1006);g.rotate(-.7+1.4*rand(i));i%3?duongXi(180+120*rand(i+3),i%2?mix(p.giua,p.la3,.5):p.giua,{cong:rand(i)-.5}):la(230,i%2?p.la3:mix(p.giua,p.reu,.3))})},dx*.55,y-930);
  if(lopDat)datRung(p,{dx,y,key});
  motes(26,{c:[p.nang,p.mui],a:.6,r:5,t})}
// mặt đất: gờ sáng, lá khô, sỏi, rêu, nấm
function datRung(p,o={}){const {dx=0,y=800,key='',vat=1}=o;dai('dat'+p.dat+key+vat,560,v=>{
  g.beginPath();g.moveTo(-10,570);for(let i=0;i<=52;i++)g.lineTo(i*50,60+9*sin(i/52*TAU*5)+6*sin(i/52*TAU*11+1));g.lineTo(DAI+10,570);g.closePath();fill(p.dat2);
  g.beginPath();g.moveTo(-10,570);for(let i=0;i<=52;i++)g.lineTo(i*50,92+16*sin(i/52*TAU*4+2)+8*sin(i/52*TAU*9));g.lineTo(DAI+10,570);g.closePath();fill(p.dat);
  g.beginPath();g.moveTo(-10,570);for(let i=0;i<=52;i++)g.lineTo(i*50,250+34*sin(i/52*TAU*3)+12*sin(i/52*TAU*7));g.lineTo(DAI+10,570);g.closePath();fill(dark(p.dat,.22));
  for(let i=0;i<70;i++)v(rand(i)*DAI,()=>box(0,110+400*rand(i+9)**1.4,26+70*rand(i+4),6+3*rand(i),i%3?mix(p.dat,p.dat2,.65):dark(p.dat,.32),4));
  if(vat){for(let i=0;i<22;i++)v(i*DAI/22+70*rand(i+30),()=>{g.translate(0,150+290*rand(i+31));g.rotate((rand(i+33)-.5)*.9);g.scale(rand(i)<.5?-1:1,1);laKho(120+150*rand(i+35),[p.la,p.la2,p.la3,mix(p.la,p.dat,.4)][i%4],{lo:i%5===0})});
   for(let i=0;i<26;i++)v(rand(i+400)*DAI,()=>{g.translate(0,72+30*rand(i));soi(10+20*rand(i+3),i%2?mix(p.dat2,p.sang,.4):dark(p.dat2,.2),i)});
   for(let i=0;i<9;i++)v(rand(i+300)*DAI,()=>{g.translate(0,70);oval(0,0,90,20,mix(p.reu,p.dat,.3));for(let j=0;j<11;j++)line(-70+j*14,4,-74+j*15,-14-16*rand(i+j),p.reu,5)});
   for(let i=0;i<5;i++)v(i*DAI/5+190+120*rand(i+70),()=>{g.translate(0,74);nam(.42+.26*rand(i),i%2?p.la2:p.la);g.translate(48,6);nam(.24,i%2?p.la:p.la2)})}},dx,y-60)}
// tiền cảnh cắt mép: lá to, tối, trôi nhanh hơn
function tienCanh(p,o={}){const {dx=0,t=T,trai=1,phai=1,tren=1}=o,q=(x,y,r,L,c)=>{g.save();g.translate(x,y);g.rotate(r+.03*sin(t*1.1+x*.01));la(L,c,{b:dark(c,.28),gan:alpha(p.sang,.2),rong:.27});g.restore()},A=p.gan,B=mix(p.gan,p.toi,.55);
  if(trai){q(-60-dx,1130,-.95,520,B);q(-120-dx,1100,-.42,480,A);q(30-dx,1150,-1.45,430,A)}
  if(phai){q(1990-dx,1130,-2.25,540,B);q(2030-dx,1090,-2.75,470,A);q(1890-dx,1160,-1.72,400,A)}
  if(tren){q(-80-dx*.7,-50,.42,460,B);q(120-dx*.7,-90,.95,340,A);q(2010-dx*.7,-40,2.62,500,B);q(1800-dx*.7,-90,2.1,330,A)}}
// cành/thân đổ nằm ngang: mặt trên tại y, dày h. Dùng làm lối đi
function canhNgang(x0,x1,y,h,c,o={}){const {li=lite(c,.25),sh=dark(c,.25),reu,seed=1,cong:cg=0}=o,f=u=>y+cg*sin(u*PI)+5*sin(u*17+seed);g.beginPath();g.moveTo(x0,f(0));for(let i=1;i<=30;i++)g.lineTo(lerp(x0,x1,i/30),f(i/30));for(let i=30;i>=0;i--)g.lineTo(lerp(x0,x1,i/30),f(i/30)+h+7*sin(i*.9+seed));g.closePath();fill(c);
  g.beginPath();for(let i=0;i<=30;i++)g.lineTo(lerp(x0,x1,i/30),f(i/30)+h*.6);for(let i=30;i>=0;i--)g.lineTo(lerp(x0,x1,i/30),f(i/30)+h+7*sin(i*.9+seed));g.closePath();fill(sh);g.beginPath();for(let i=0;i<=30;i++)g.lineTo(lerp(x0,x1,i/30),f(i/30)+5);pen(li,11);
  const n=floor((x1-x0)/90);for(let i=0;i<n;i++){const u=rand(seed+i*3);box(lerp(x0,x1,u),f(u)+h*(.22+.6*rand(seed+i)),40+70*rand(seed+i*2),7,i%2?dark(c,.16):li,4)}
  if(reu)for(let i=0;i<n;i++){const u=rand(seed+40+i*7),x=lerp(x0,x1,u);oval(x,f(u)+7,58+40*rand(i),13,reu);for(let j=0;j<6;j++)line(x-40+j*15,f(u)+2,x-42+j*16,f(u)-12-10*rand(i+j),lite(reu,.15),4)}return f}
// nền nhìn từ trên: thảm lá rừng
function thamLa(p,key='a',o={}){const {dx=0,dy=0,s=1,w=2600,h=1700,n=150}=o;const c=layer('tham'+p.dat+key,w,h,()=>{g.fillStyle=p.dat;g.fillRect(0,0,w,h);for(let i=0;i<40;i++)dot(rand(i)*w,rand(i+50)*h,90+160*rand(i+9),i%2?mix(p.dat,p.dat2,.5):dark(p.dat,.14));
   for(let i=0;i<n;i++){g.save();g.translate(rand(i+5)*w,rand(i*3+7)*h);g.rotate(rand(i+2)*TAU);const L=110+210*rand(i+8),cc=[p.la3,p.giua,mix(p.la3,p.dat,.4),p.la,mix(p.giua,p.reu,.35),p.la2][floor(rand(i+21)*6*(i<n*.6?.7:1))];g.save();g.translate(8,14);fade(.3);la(L,'#12062e',{b:'#12062e',gan:'#00000000'});g.restore();la(L,mix(cc,p.dat,i<n*.6?.35:.1));g.restore()}
   for(let i=0;i<60;i++){const x=rand(i+61)*w,y=rand(i+71)*h;dot(x+3,y+5,6+13*rand(i),alpha('#12062e',.3));dot(x,y,6+12*rand(i),i%3?p.dat2:mix(p.sang,p.dat2,.5))}});g.drawImage(c,-(w*s-W)/2-dx,-(h*s-H)/2-dy,w*s,h*s)}
// đất dọn trống cho đường kiến khi nhìn từ trên
function luongDat(c,p,w=150,a=1){g.save();fade(a);g.lineCap='round';net(c,0,c.dai);pen(dark(p.dat,.3),w*1.14);net(c,0,c.dai);pen(mix(p.dat,p.dat2,.55),w);net(c,0,c.dai);pen(mix(p.dat2,p.sang,.18),w*.62);g.restore()}
