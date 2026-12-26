// ===== VẬT CHỦ ĐẠO: thằn lằn anole, máy photo, tờ giấy =====
const X={la:'#9ddc2e',la2:'#5fae2c',la3:'#2f7a3a',bung:'#f6f2a4',cam:'#ff7a3c',dat:'#d9552f',tim:'#5b2a86',tim2:'#3a1766',den:'#1f0d3d',giay:'#fff6df',giay2:'#eeddb8',quet:'#c9ff5a',muc:'#2a1450'};
const an=(t,a)=>t<0?0:1-exp(-t*a);                       // tiến dần
const nay=(t,f=3,d=4)=>t<0?0:exp(-t*d)*cos(t*f*TAU);     // nẩy tắt dần
// đường cong mượt qua các điểm, lấy mẫu đều theo tham số
function duong(pts,n=9){const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,q=t*t,e=q*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*q+(3*b[k]-a[k]-3*c[k]+d[k])*e)))}}o.push(pts[pts.length-1]);return o}
const phap=(q,i)=>{const a=q[max(0,i-1)],b=q[min(q.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
function dai(q,w,c,lech=0){const L=[],R=[],n=q.length-1;q.forEach((p,i)=>{const [a,b]=phap(q,i),k=w(i/n),m=lech*k;L.push([p[0]+a*(k+m),p[1]+b*(k+m)]);R.unshift([p[0]-a*(k-m),p[1]-b*(k-m)])});poly([...L,...R],c)}
const doan=(q,u)=>{const f=clamp(u)*(q.length-1),i=min(q.length-2,floor(f)),k=f-i;return[lerp(q[i][0],q[i+1][0],k),lerp(q[i][1],q[i+1][1],k),atan2(q[i+1][1]-q[i][1],q[i+1][0]-q[i][0])]};
const DA={than:X.la,toi:X.la2,dam:X.la3,bung:X.bung,yem:X.cam,ngon:'#d8f27a'};
// bàn chân: năm ngón xòe, đệm dính to nhỏ theo `ngon`. gốc = cổ chân, ngón hướng +x
function banChan(x,y,r,k,o={}){const {ngon=1,xoe=1,c=DA.toi,dem=DA.ngon,la=0}=o;at(x,y,r,k);for(let i=0;i<5;i++){const a=(i-2)*.42*xoe,l=[20,27,31,29,22][i],px=cos(a)*l,py=sin(a)*l;line(0,0,px,py,c,7);at(px+cos(a)*5*ngon,py+sin(a)*5*ngon,a);oval(0,0,9.5*ngon,6.6*ngon,c);oval(1,0,7.6*ngon,5*ngon,la===i+1?'#ff9a3d':dem);done()}dot(0,0,10,c);done()}
function dauLan(x,y,r,k,o={}){const {lat=1,look=[.3,0],lid=.12,shut,ha=0,yem=0,vui=.3,da=DA,mat=1,ma=1}=o;at(x,y,r,k,k*lat);
  if(yem>0){g.save();g.translate(24,18);g.scale(1,yem);path('M26 0C22 62-14 92-40 78C-58 66-60 26-54 2Z',da.yem);path('M8 6C2 46-22 70-40 66C-34 40-32 20-34 4Z',lite(da.yem,.28));for(let i=0;i<4;i++)dot(-30+i*12,20+((i*17)%34),4,'#ffe08a');g.restore()}
  if(ha>.02){at(4,14,.42*ha);path('M-20 0C10 4 60-2 86-6C94 6 84 18 66 20C34 26-8 28-26 16Z',da.toi);path('M-8 1C22 5 60 0 80-3C74 8 40 13 0 12Z','#8e1f46');oval(40,6,22,5,'#ff7a94');done()}
  path('M-36-2C-36-40-4-56 26-46C50-40 92-20 101-4C106 8 98 18 82 19C50 24 10 28-14 27C-32 24-38 12-36-2Z',da.than);path('M-34 8C0 16 60 14 103 4C103 12 96 18 82 19C50 24 10 28-14 27C-28 25-34 18-34 8Z',da.bung);path('M-28-20C-16-46 10-52 30-44C52-38 78-26 92-14C60-24 20-30-28-20Z',lite(da.than,.34));
  if(ha<=.02)curve(99,6,60,16+8*vui,22,12-7*vui,da.dam,5);oval(88,-9,4.5,3,da.dam,.5);if(ma)oval(16,6,12,6,'#ff8a5c77');for(let i=0;i<4;i++)oval(-18+i*4,-30+i*9,5,3.4,da.toi,-.6);
  at(26,-27,0,1,lat);dot(0,0,24*mat,da.toi);dot(0,0,20.5*mat,lite(da.than,.2));eye(0,0,17*mat,{look:[look[0],look[1]*lat],lid,lidc:da.toi,shut,iris:'#3a1550'});ring(0,0,17.4*mat,da.dam,2.6);done();done()}
// THẰN LẰN nhìn ngang. q0 = điểm điều khiển từ gáy tới chóp đuôi. chan = [{u,x,y,b,r,xa}] điểm bàn chân
function lan(q0,o={}){const {w=40,da=DA,chan=[],goc,dau=1,vach=1,ngon=1,L=1,xoe=1}=o,q=duong(q0,10),n=q.length-1,lung=o.lung??(q[0][0]>=q[floor(n*.4)][0]?1:-1);
  const rong=u=>w*(u<.05?lerp(.6,.72,u/.05):u<.24?lerp(.72,1,sin((u-.05)/.19*PI/2)):u<.44?lerp(1,.58,smooth((u-.24)/.2)):.58*pow(1-(u-.44)/.56,1.15)+.02);
  const ve=c=>{const p=doan(q,c.u),mau=c.xa?mix(da.toi,da.dam,.45):da.toi,kk=w/40,[ux,uy]=limb(p[0],p[1],c.x,c.y,(c.l||60)*kk*L,(c.l||60)*kk*L*1.02,c.b||1,mau,17*kk);dot(p[0],p[1],13*kk,mau);banChan(ux,uy,c.r||0,kk*.92,{ngon:c.ngon||ngon,xoe:c.xoe??xoe,c:mau,la:c.la,dem:c.xa?mix(da.ngon,da.dam,.35):da.ngon})};
  chan.filter(c=>c.xa).forEach(ve);
  dai(q,rong,da.than);dai(q.slice(0,floor(n*.72)),u=>rong(u*.72)*.42,da.bung,-1.3*lung);dai(q.slice(0,floor(n*.9)),u=>rong(u*.9)*.13,lite(da.than,.4),5.2*lung);
  if(vach)for(let i=0;i<9;i++){const u=.07+i*.075,p=doan(q,u),k=rong(u),[a,b]=phap(q,floor(u*n));at(p[0]+a*k*.38*lung,p[1]+b*k*.38*lung,p[2]+.5*lung);oval(0,0,k*.2,k*.34,alpha(da.toi,.85));done()}
  if(dau){const p=q[0],e=goc??atan2(q[0][1]-q[3][1],q[0][0]-q[3][0]);dauLan(p[0],p[1],e,w/40*1.12,{da,lat:cos(e)<0?-1:1,...o})}
  chan.filter(c=>!c.xa).forEach(ve)}
// thằn lằn nhìn từ trên: dùng cho hình in trên giấy và cảnh nhìn thẳng xuống. gốc giữa thân, đầu hướng -y
function lanTren(x,y,r,k,o={}){const {c=X.muc,ngon=1,sau=1,la=0,vay=0,mau=0,di=0}=o,D=mau?DA:null,b=mau?D.than:c,b2=mau?D.toi:c;at(x,y,r,k);
  const du=[[0,34],[10*sin(vay),74],[-22*sin(vay+.8),118],[26*sin(vay+1.6),168]];dai(duong(du,8),u=>17*pow(1-u,1.1)+1.2,b);
  for(const d of[-1,1]){const f=di?sin(di+(d>0?PI:0))*12:0;for(const [oy,tx,ty,rr,s,j] of[[-34,58,-66+f,-.75,1,0],[24,58*lerp(.86,1.12,sau-.5),62-f+(sau-1)*26,.8,sau,1]]){limb(d*14,oy,d*tx,ty,30*s,32*s,(j?-1:1)*d,b2,11);banChan(d*tx,ty,d>0?rr:PI-rr,.72,{ngon,c:b2,dem:mau?D.ngon:c,la:la===1&&d>0&&!j?2:0})}}
  path('M0-104C16-104 26-84 24-66C22-54 26-40 26-20C28 10 20 34 12 44H-12C-20 34-28 10-26-20C-26-40-22-54-24-66C-26-84-16-104 0-104Z',b);if(mau){path('M-6-60C-10-20-8 20 0 60C8 20 10-20 6-60Z',lite(b,.35));for(const d of[-1,1])for(let i=0;i<4;i++)oval(d*15,-34+i*18,5,7,alpha(b2,.8));for(const d of[-1,1])eye(d*17,-76,8,{look:[0,-.4],iris:'#3a1550'})}else for(const d of[-1,1])dot(d*11,-78,4.6,X.giay);done()}
// hình in khác
function hinh(k,s,c){if(k==='tl')return lanTren(0,2,0,s*.8,{c});at(0,0,0,s);
  if(k==='buom'){for(const d of[-1,1]){path(`M0-10C${d*30}-86 ${d*112}-84 ${d*104}-30C${d*98} 4 ${d*40} 6 0 0Z`,c);path(`M0 4C${d*40} 4 ${d*82} 30 ${d*64} 62C${d*46} 86 ${d*10} 50 0 16Z`,c);dot(d*66,-42,13,X.giay);curve(d*3,-40,d*16,-80,d*38,-86,c,5)}oval(0,6,10,46,c)}
  if(k==='nam'){path('M-20 6C-12 40-22 70-28 92H28C22 70 12 40 20 6Z',c);path('M-98 14C-96-70-40-96 0-96C40-96 96-70 98 14C60 26-60 26-98 14Z',c);dot(-42,-34,14,X.giay);dot(14,-60,17,X.giay);dot(52,-18,11,X.giay)}
  if(k==='voi'){path('M-112 6C-108-46-40-62 20-46C66-34 84-8 100-22C96-44 112-58 134-60C128-40 128-28 118-14C108 26 66 52 0 54C-70 56-114 40-112 6Z',c);dot(-72,2,6,X.giay);curve(-108,20,-60,34,-8,30,X.giay,5)}
  if(k==='ca'){path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z',c);poly([[52,0],[104,-36],[90,0],[104,36]],c);dot(-56,-8,6,X.giay)}
  done()}
// TỜ GIẤY. cong = độ cuộn mép, lem = vết mực, lat = lật mỏng khi xoay
function giay(x,y,s,r=0,k='tl',o={}){const {c=X.giay,muc=X.muc,cong=0,bay=0,t=T,ngon,la,lem=0,mo=1,sau,w=220,h=300,bong=1}=o;at(x,y,r,s*(o.lat??1),s);const b=bay*18*sin(t*5+x*.01),e=bay*16*sin(t*4.3+1+y*.01),d=`M${-w/2} ${-h/2+b}Q0 ${-h/2-b-8*bay} ${w/2} ${-h/2+e}L${w/2-cong*6} ${h/2-46-e}L${w/2-46} ${h/2-b}Q0 ${h/2+e} ${-w/2} ${h/2-e}Z`;
  if(bong){g.save();g.translate(9,12);path(d,'#1a083344');g.restore()}path(d,c);path(`M${w/2-cong*6} ${h/2-46-e}L${w/2-46} ${h/2-b}L${w/2-44} ${h/2-44-b}Z`,X.giay2);line(-w/2+22,-h/2+26+b*.6,-w/2+84,-h/2+26+b*.4,alpha(muc,.35),6);line(-w/2+22,-h/2+42+b*.6,-w/2+60,-h/2+42+b*.4,alpha(muc,.25),6);
  g.save();fade(mo);if(k==='tl')lanTren(0,2,0,.8,{c:muc,ngon:ngon??1,la,sau:sau??1});else if(k)hinh(k,.82,muc);g.restore();if(lem>0){dot(62,-96,13*lem,muc);dot(76,-80,6*lem,muc);dot(52,-78,4*lem,muc)}done()}
// MÁY PHOTO: nhân vật. gốc = giữa đáy. nap 0..1 mở nắp, quet 0..1 vệt sáng, luoi 0..1 giấy thè ra
function may(x,y,s,o={}){const {nap=0,quet=-1,luoi=0,look=[0,0],ngu=0,lem=0,rung=0,k='tl',ngon,t=T,bong=1,vui=.6,la,c1='#e9f3d0',c2='#a7cf9a',c3='#5f9a83'}=o,rx=rung*4*sin(t*47),ry=rung*3*cos(t*39);if(bong)softShadow(x,y+6,430*s,46*s,.5);at(x+rx,y+ry,0,s);
  for(const d of[-1,1]){box(d*250-26,-26,52,26,X.den,8);dot(d*250,0,17,'#3b2a63')}
  // thân
  box(-320,-430,640,410,c2,34);box(-320,-430,640,60,c1,24);box(180,-430,140,410,alpha('#1f5a55',.22),34);box(-300,-112,600,70,c3,16);for(let i=0;i<3;i++)box(-288,-100+i*18,60,8,alpha('#0f3a40',.5),4);box(120,-100,140,12,alpha('#ffffff',.25),6);
  // miệng: khe ra giấy
  box(-210,-196,420,50,X.den,18);if(luoi>0){g.save();g.beginPath();g.rect(-240,-172,480,460);g.clip();g.translate(0,-172+lerp(-250,120,luoi));g.scale(1.5,1.02);giay(0,0,1,0,k,{ngon,lem,la,bong:0,cong:.4});g.restore();box(-210,-196,420,26,X.den,12)}box(-226,-206,452,16,c1,8);if(luoi<=0){curve(-90,-168,0,-168+26*vui,90,-168,'#ff7f9c',10)}
  // mắt: hai màn hình tròn
  box(-190,-372,380,142,'#2c1457',44);box(-190,-372,380,30,alpha('#ffffff',.08),20);for(const d of[-1,1])eye(d*82,-300,50,{look,lid:ngu,lidc:'#4a2a86',shut:ngu>.95?1:blink(t,.4),iris:'#2a1450',c:'#e9ffd0'});for(const d of[-1,1])ring(d*82,-300,52,quet>=0?X.quet:'#7a5ab8',5);
  for(let i=0;i<4;i++)dot(248,-352+i*36,11,['#ff5a5f','#ffc93d',X.quet,'#7ad0ff'][i]);box(-296,-356,70,18,alpha('#ffffff',.5),9);box(-296,-328,46,12,alpha('#ffffff',.3),6);
  // mặt kính và nắp
  box(-336,-462,672,36,c3,14);box(-300,-470,600,14,quet>=0?'#efffb8':'#7fe0d0',6);if(quet>=0){const q=lerp(-280,280,quet);glow(q,-480,260,X.quet,.85);poly([[q-30,-470],[q+30,-470],[q+130,-900],[q-130,-900]],vgrad(-470,-900,alpha(X.quet,.55),alpha(X.quet,0)));box(q-26,-474,52,20,'#ffffff',8)}
  at(-326,-468,-1.05*nap);box(0,-44,652,40,c1,16);box(0,-18,652,14,c2,7);box(250,-58,150,18,c3,9);done();done()}
// Bàn tay nhìn nghiêng: cổ tay ở gốc, ngón hướng +x. nam = 0 xòe .. 1 nắm
function tay(x,y,r,s,o={}){const {da='#c9785a',ao=X.tim,nam=0,lat=1,dai:L=700}=o;at(x,y,r,s,s*lat);box(-L,-62,L-30,124,ao,40);box(-90,-70,64,140,lite(ao,.18),22);path('M-40-44C0-60 60-62 96-46L100 44C60 60 0 56-40 46Z',da);
  for(let i=0;i<4;i++){const yy=-36+i*25,l=lerp([92,108,102,78][i],36,nam);at(88,yy,(i-1.5)*.07*(1-nam));box(-20,-13,l+20,26,i%2?da:lite(da,.07),13);if(nam<.5)box(l-20,-8,15,16,lite(da,.42),7);done()}
  at(16,-46,lerp(-.75,.25,nam));box(-14,-15,lerp(92,82,nam),30,dark(da,.1),15);done();done()}
function gio(o={}){const {n=16,c='#ffffff',a=.5,sp=1.4,y0=0,y1=H,t=T,dir=1,len=460,seed=3,cong=40,w=6,ang=0}=o;g.save();g.translate(960,540);g.rotate(ang);g.translate(-960,-540);for(let i=0;i<n;i++){const k=frac(rand(seed+i)+t*sp*(.6+.7*rand(seed+i*3))),x=dir>0?lerp(-700,W+300,k):lerp(W+300,-700,k),y=lerp(y0,y1,rand(seed+i*7)),l=len*(.5+.8*rand(i*2+seed));g.save();fade(a*(.4+.6*rand(i+9)));g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.3*dir,y-cong*sin(i),x+l*.7*dir,y+cong*sin(i*2+1),x+l*dir,y+cong*.3*cos(i));pen(c,w*(.4+.8*rand(i+seed*2)));g.restore()}g.restore()}
// cây cọ, oằn theo `nga`
function co(x,y,s,nga=0,o={}){const {c='#2f9a5a',th='#7a3f52',t=T,seed=0,n=9,gio:gg=0}=o,sw=nga+.03*sin(t*1.3+seed)+gg*.05*sin(t*11+seed),q=duong([[0,0],[sw*60,-150],[sw*190,-300],[sw*380,-430+abs(sw)*90]],8);at(x,y,0,s);dai(q,u=>lerp(24,13,u),th);for(let i=2;i<q.length;i+=3){const[a,b]=phap(q,i),k=lerp(24,13,i/q.length);line(q[i][0]-a*k,q[i][1]-b*k,q[i][0]+a*k,q[i][1]+b*k,dark(th,.25),5)}
  const p=q[q.length-1];for(let i=0;i<n;i++){const a0=-PI/2+(i-(n-1)/2)*.48,a=lerp(a0,atan2(.12*sin(i*3+t*9),sign(sw)||1)+.12*(i-n/2)*.5,clamp(abs(sw)*.95)),l=200+30*rand(i+seed),dr=70*(1-clamp(abs(sw))),q2=duong([[p[0],p[1]],[p[0]+cos(a)*l*.5,p[1]+sin(a)*l*.5-10],[p[0]+cos(a)*l,p[1]+sin(a)*l+dr]],6);dai(q2,u=>4+26*sin(PI*pow(u,.7)),i%2?c:dark(c,.18));poly(q2.map(z=>z),alpha('#ffffff',.22),4,false)}
  for(let i=0;i<3;i++)dot(p[0]-14+i*15,p[1]+8+4*(i%2),13,'#a8593a');done()}
const sign=v=>v>0?1:v<0?-1:0;
