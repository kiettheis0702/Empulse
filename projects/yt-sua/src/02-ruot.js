// ---------- XƯỞNG CẮT ĐƯỜNG trong ruột non ----------
const XS={nen:['#ffd9b8','#ff9f8c','#e2606e'],sau:'#f0817c',giua:'#ff9c8a',truoc:'#ffb59a',vien:'#fff0d8'},XT={nen:['#2b2550','#3a2a5c','#241a44'],sau:'#3f3468',giua:'#4c3d78',truoc:'#5a4888',vien:'#8a78b8'};
const mauX=(k,s)=>mix(XT[k],XS[k],s);
// viên đường: hồng = galactose, vàng = glucose
function duong(x,y,r,k,o={}){const c=k?'#ffc638':'#ff7fa6',{rot=0,look=[0,0],smile=.7,open=0,mood=0,seed=0,mat=1}=o;at(x,y,rot,r/50);const lg=(q)=>{g.beginPath();for(let i=0;i<6;i++){const a=PI/6+i*PI/3;const px=cos(a)*q,py=sin(a)*q;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()};
  g.lineJoin='round';lg(42);g.strokeStyle=dark(c,.26);g.lineWidth=18;g.stroke();fill(dark(c,.26));g.save();g.translate(-3,-4);lg(38);g.strokeStyle=c;g.lineWidth=14;g.stroke();fill(c);g.restore();path('M-30-22L-4-38L14-30L-22-8Z',alpha('#ffffff',.5));dot(-30,2,4,'#ffffffaa');
  if(mat){eyes(2,-4,9.5,{gap:2.7,look,mood,seed:seed+x*.003,bc:NAU});mouth(2,15,17,{smile,open,c:NAU})}done()}
// cặp đường nắm tay = lactose. mo 0..1 = đã tách
function cap(x,y,s,o={}){const {rot=0,mo=0,t=T,seed=0,look=[.2,0],mood=0,open=0,smile=.7,day=1}=o,d=62+mo*70,nh=mo?0:4*sin(t*4+seed);at(x,y,rot,s);
  if(day){g.save();g.lineCap='round';for(const e of[-1,1])curve(e*(d+40),6,e*(d+66),24+nh,e*(d+62),-10-6*sin(t*5+seed+e),e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),9);
    if(mo<.04){curve(-d+36,14,-14,34+nh,2,18+nh,dark('#ff7fa6',.26),11);curve(d-36,14,16,34+nh,-2,18+nh,dark('#ffc638',.26),11);dot(-6,20+nh,11,'#ff7fa6');dot(7,20+nh,11,'#ffc638')}
    else for(const e of[-1,1]){curve(e*(d-36),12,e*(d-56),24,e*(d-58),-8,e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),11);dot(e*(d-58),-10,10,e<0?'#ff7fa6':'#ffc638')}g.restore()}
  duong(-d,nh*.5,50,0,{rot:-.08+.05*sin(t*3+seed),look:mo?[-.3,0]:look,mood,open,smile,seed});duong(d,-nh*.5,50,1,{rot:.08+.05*sin(t*3+seed+1),look:mo?[.3,0]:[-look[0]*.4,look[1]],mood,open,smile,seed:seed+1});done()}
// THỢ CẮT = lactase. cat 0..1 = kéo khép. Gốc = chân
function tho(x,y,s,o={}){const {t=T,dir=1,cat=.35,cx=96,cy=-86,kr=PI/2,mu=1,rau=0,look=[.6,0],smile=.8,open=0,mood=0,seed=0,keoCo=1,nh=0,met=0,rh,lh,di=0,sang=1}=o,c=mix('#2f7f80','#7fe6c6',.25+.75*sang),dt=dark(c,.24),w=t*9+seed;at(x,y-nh,.03*sin(t*2+seed),s*dir,s);if(nh<4)softShadow(0,2,60,11,.3);
  for(const d of[-1,1]){const f=di?20*cos(w+(d>0?0:PI)):0,l=di?-max(0,-sin(w+(d>0?0:PI)))*14:0;line(d*18,-36,d*18+f,-8+l,dt,15);path(`M${d*18+f-12} ${l}v-10q14-8 26 2q6 4 4 8z`,NAU)}
  const L=lh||(keoCo?[cx-34,cy+22]:[-58,-44+4*sin(t*3)]),R=rh||(keoCo?[cx-20,cy-2]:[58,-44+4*sin(t*3+1)]);
  path('M-52-40C-64-110-46-176 0-178C46-176 64-110 52-40C44-18-44-18-52-40Z',c);path('M14-176C52-168 62-110 52-40C46-24 20-22 4-22C40-60 40-130 14-176Z',dt);
  path('M-46-78Q0-62 48-78L46-34Q0-14-44-34Z',KEM);path('M-14-62h28v20q-14 10-28 0z',KEM2);line(-46,-78,-38,-112,KEM,6);line(48,-78,40,-112,KEM,6);
  if(rau){path('M-34-96C-38-40-10-10 6 8C24-12 44-44 40-96C20-84-14-84-34-96Z','#ffffff');for(let i=0;i<3;i++)curve(-10+i*14,-74,-6+i*10,-40,2+i*4,-12,'#d9e8e4',4)}
  eyes(8,-128,14,{gap:2.7,look,mood,seed:seed+.3,shut:met?max(met*.55,blink(t,seed)):undefined,bc:NAU});mouth(8,-98,24,{smile,open,c:NAU});oval(-28,-108,8,5,'#ff7a7a77');oval(42,-108,7,5,'#ff7a7a77');
  if(mu){path('M-46-150C-50-206 50-208 48-150Q0-166-46-150Z','#ff7a5a');path('M14-192C44-188 50-170 48-150Q34-156 20-158Q34-176 14-192Z',dark('#ff7a5a',.2));path('M20-160Q74-166 84-146Q56-142 20-148Z',dark('#ff7a5a',.3));dot(0,-196,8,KEM)}
  if(keoCo)keo(cx,cy,1.15,lerp(.62,.03,cat),'#e8fbff',kr);
  g.save();g.lineCap='round';curve(-44,-92,-58,-60,L[0],L[1],dt,15);dot(L[0],L[1],11,lite(c,.2));curve(46,-92,62,-66,R[0],R[1],c,15);dot(R[0],R[1],11,lite(c,.3));g.restore();done()}
// đèn dầu đất nung treo
function den(x,y,s,on=1,o={}){const {day=90,seed=0}=o,sw=.05*sin(T*1.6+seed);at(x,y,sw,s);line(0,0,0,day,dark(DAT,.3),6);if(on>0)glow(0,day+16,230,'#ffd35a',.75*on*(.93+.07*sin(T*9+seed)));path(`M-44 ${day+18}Q-40 ${day+58} 0 ${day+58}Q40 ${day+58} 44 ${day+18}L66 ${day+8}L48 ${day+30}Z`,DAT);path(`M-44 ${day+18}Q0 ${day+2} 44 ${day+18}Q0 ${day+32}-44 ${day+18}Z`,dark(DAT,.35));xoan(-8,day+40,10,KEM,3,1.6);
  if(on>.03){g.save();fade(on);flame(2,day+20,.5*(.6+.4*on),{seed});g.restore()}else if(o.khoi)smoke(2,day+10,{n:5,h:110,w:10,c:'#b7a6d8',sp:.3,lean:26});done()}
// cửa tròn trên vách. mo 0..1
function cuaTron(x,y,r,mo=0,s=1,o={}){dot(x,y,r+14,mix('#5b4a86',KEM,s));dot(x,y,r+4,mix('#2a1f46','#b23a4c',s));if(mo>0){dot(x,y,r,mix('#1a1230','#8e1238',s));glow(x,y,r*1.3,'#ff5a6a',.6*mo*s)}
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();for(const d of[-1,1]){box(d<0?x-r-mo*r*.9:x+mo*r*.9,y-r,r,2*r,mix('#4a3a6e',d<0?'#e58a58':'#d67848',s));line(x+d*(r*.5+mo*r*.9),y-r,x+d*(r*.5+mo*r*.9),y+r,mix('#3a2c5a','#b85c3a',s),5);dot(x+d*(9+mo*r*.9),y,5,mix('#8a78b8',VANG,s))}g.restore();if(o.bien){at(x,y,.12*sin(T*2+x));line(-16,-30,0,-44,KEM2,4);line(16,-30,0,-44,KEM2,4);box(-44,-30,88,46,'#8a4a44',8);line(-20,-20,20,6,KEM,7);line(20,-20,-20,6,KEM,7);done()}}
// một lông mao ruột: cột mềm, viền tua, có ban công. s = sáng 0..1
function longMao(x,y,w,h,c,s,o={}){const {seed=0,vien=1,vach=1}=o,b=10*sin(T*.9+seed),top=y-h;const than=()=>{g.moveTo(x-w/2,y+60);g.bezierCurveTo(x-w*.56,y-h*.4,x-w*.5+b,top+w*.2,x-w*.42+b,top+w*.18);g.bezierCurveTo(x-w*.3+b,top-w*.1,x+w*.3+b,top-w*.1,x+w*.42+b,top+w*.18);g.bezierCurveTo(x+w*.5+b,top+w*.2,x+w*.56,y-h*.4,x+w/2,y+60);g.closePath()};
  if(vien){const n=18,cv=lite(c,.35);for(let i=0;i<=n;i++){const k=i/n;for(const d of[-1,1]){const yy=lerp(top+w*.22,y+20,k),xx=x+d*w*lerp(.45,.53,k)+b*(1-k);line(xx,yy,xx+d*(13+3*sin(T*3+i)),yy-7,cv,7)}}for(let i=0;i<9;i++){const a=PI*(1.12+i/8*.76);line(x+b+cos(a)*w*.42,top+w*.24+sin(a)*w*.3,x+b+cos(a)*(w*.42+14),top+w*.24+sin(a)*(w*.3+14),cv,7)}}
  g.beginPath();than();fill(c);clip(than,()=>{box(x+w*.12+b*.5,top-40,w*.5,h+120,alpha(dark(c,.3),.45));if(vach)for(let i=0;i<floor(h/62);i++)curve(x-w*.6,top+70+i*62,x,top+88+i*62,x+w*.6,top+70+i*62,alpha(dark(c,.35),.3),4);oval(x-w*.3+b*.6,top+h*.35,w*.06,h*.22,alpha('#ffffff',.28))})}
function banCong(x,y,w,s){box(x-w/2,y,w,20,mix('#5b4a86',KEM,s),8);box(x-w/2+6,y+14,w-12,12,mix('#3a2c5a',DAT2,s),6);for(let i=0;i<4;i++)poly([[x-w/2+14+i*(w-28)/4,y+26],[x-w/2+14+(i+.5)*(w-28)/4,y+42],[x-w/2+14+(i+1)*(w-28)/4,y+26]],mix('#5b4a86',KEM,s))}
// phông xưởng: hai hàng lông mao lùi xa. s = sáng, dx = trôi ngang
function nenXuong(s,dx=0,o={}){bg(...XS.nen.map((c,i)=>mix(XT.nen[i],c,s)));if(s>.05){glow(960,380,1000,'#fff0c0',.5*s)}
  for(let i=-1;i<9;i++){const x=i*260-dem(dx*.25,260);longMao(x,1120,170,620+90*sin((i+floor(dx*.25/260))*2.1),mauX('sau',s),s,{seed:i,vien:0,vach:0})}
  g.save();g.translate(0,0);for(let i=-1;i<8;i++){const x=130+i*290-dem(dx*.25,290);g.save();g.translate(x,-60);g.scale(1,-1);longMao(0,60,190,300+80*sin((i+floor(dx*.25/290))*1.7),mauX('sau',s),s,{seed:i+9,vien:0,vach:0});g.restore()}g.restore()}
// dòng sữa
function dongSua(y,h,o={}){const {c='#fffaf0',dx=0,s=1,amp=16}=o,f=x=>y+amp*sin((x+dx)/170)+amp*.5*sin((x+dx)/83+1);g.beginPath();g.moveTo(-80,y+h);for(let x=-80;x<=W+80;x+=40)g.lineTo(x,f(x));g.lineTo(W+80,y+h);g.closePath();fill(vgrad(y,y+h,mix('#8a80b8',c,s),mix('#5f5590','#ffe9cf',s)));g.beginPath();for(let x=-80;x<=W+80;x+=40)x===-80?g.moveTo(x,f(x)+18):g.lineTo(x,f(x)+18);pen(alpha('#ffffff',.7*s+.15),8);return f}
// ---------- vi khuẩn ruột già: viên thuốc có chân, dự tiệc ----------
function khuan(x,y,s,o={}){const {c='#b6e34f',t=T,seed=0,look=[0,0],open=0,smile=.7,mood=0,mu=0,yem=0,nhay=0,tay=1,rot=0,len=46}=o,n=nhay*abs(sin(t*5.2+seed))*34;at(x,y-n,rot+nhay*.14*sin(t*5.2+seed),s,s*(1-nhay*.07*cos(t*10.4+seed*2)));const dt=dark(c,.28);
  if(tay)for(const d of[-1,1]){curve(d*40,-60,d*70,-60-nhay*30,d*(66+6*sin(t*6+seed)),-86-nhay*34*abs(sin(t*5.2+seed+d)),dt,10);line(d*18,-10,d*20,4,dt,12);oval(d*24,6,15,8,dt)}
  for(let i=0;i<5;i++)curve(-30+i*15,-2*len-34,-34+i*17+4*sin(t*7+i+seed),-2*len-48,-38+i*19+7*sin(t*7+i+seed),-2*len-60,dt,5);
  box(-44,-2*len-36,88,2*len+34,dt,44);box(-44,-2*len-38,80,2*len+30,c,40);box(-32,-2*len-20,14,len*1.1,lite(c,.45),7);for(let i=0;i<4;i++)dot(-14+i*13,-22-9*(i%2),5+2*(i%3),dark(c,.18));
  if(yem){path('M-34-42Q0-26 32-42L24-10Q0 2-26-10Z',KEM);dot(-2,-24,5,'#ff7a5a')}
  eyes(0,-len-32,15,{gap:2.5,look,mood,seed,bc:NAU});mouth(0,-len-4,28,{smile,open,c:NAU});
  if(mu){at(-2,-2*len-34,-.12);poly([[-26,0],[0,-66],[26,0]],['#ff7a5a','#8fe3c4','#ffc95c','#ff8fc0'][dem(seed,4)]);line(-15,-22,13,-26,KEM,6);dot(0,-68,9,KEM);done()}done()}
function bongKhi(x,y,r,o={}){const {c='#c8f08a',seed=0,mat=0,a=.8}=o;if(r<=0)return;g.save();fade(a);blob(x,y,r,rgrad(x-r*.3,y-r*.3,0,r*1.2,alpha('#ffffff',.55),alpha(c,.5),alpha(c,.92)),{seed,amp:.03});g.restore();ring(x,y,r*.98,alpha('#ffffff',.5),max(2,r*.03),2.6,4.4);oval(x-r*.4,y-r*.46,r*.2,r*.11,'#ffffffcc',-.7);if(mat){eyes(x,y-r*.05,r*.13,{gap:2.6,seed});mouth(x,y+r*.2,r*.26,{smile:.8,c:NAU})}}
