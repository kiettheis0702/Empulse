// Two independent, time-addressable studies. Coordinates in 1080 × 1920 design pixels.
(() => {
'use strict';
const base = new URL('../mai-qkht-kurz/', document.currentScript.src);
const {sin,cos,PI,abs,min,max,hypot} = Math;
const clamp = x => min(1,max(0,x));
const mix = (a,b,p) => a+(b-a)*p;
const ease = (a,b,t) => {const p=clamp((t-a)/(b-a));return p*p*(3-2*p)};
const pulse = (a,b,c,d,t) => ease(a,b,t)-ease(c,d,t);
const rnd = i => (sin(i*163.41+4)*16276.31%1+1)%1;
const honey='#ffe978', mint='#85ffdb', cream='#fff8df';
let g, mai, root;
const elements = new Map();
function element(id,tag='div') {
  if(!elements.has(id)){
    const node=document.createElement(tag);
    node.style.position='absolute';
    elements.set(id,node); root.append(node);
  }
  const node=elements.get(id);node.style.display='block';return node;
}
function label(id,str,x,y,size,color=cream,alpha=1,weight=800){
  if(alpha<.001)return;
  const el=element(id);
  if(el.textContent!==str)el.textContent=str;
  el.style.cssText='position:absolute;line-height:1.13;white-space:pre;text-align:center;'+
    'font-family:KMont;letter-spacing:-.025em;transform:translate(-50%,-50%);'+
    'left:'+x/10+'rem;top:'+y/10+'rem;font-size:'+size/10+'rem;font-weight:'+weight+
    ';color:'+color+';opacity:'+alpha;
  return el;
}
function actor(id,x,y,w,h){
  const el=element(id,'i');el.dataset.vgActor=id;
  if(id==='clock')el.dataset.vgAvoid='friend Mai';
  // All actor rectangles below are axis-aligned in camera space.
  const m=g.getTransform();
  x=m.a*x+m.e; y=m.d*y+m.f; w*=m.a; h*=m.d;
  el.style.cssText='position:absolute;pointer-events:none;left:'+x/10+'rem;top:'+y/10+
    'rem;width:'+w/10+'rem;height:'+h/10+'rem';
}
function caption(str){
  const el=label('spoken',str,450,1306,52,'#fffdf3',1,700);
  el.className='vg-caption-layer';el.style.textShadow='0 .2rem .5rem #081533';
}
function grad(y,h,...stops){
  const p=g.createLinearGradient(0,y,0,y+h);stops.forEach((c,i)=>p.addColorStop(i/(stops.length-1),c));return p;
}
function glow(x,y,r,c){
  const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');
  oval(x,y,r,r,p);
}
function oval(x,y,w,h,c,r=0){g.beginPath();g.ellipse(x,y,w,h,r,0,2*PI);g.fillStyle=c;g.fill()}
function dot(x,y,r,c){oval(x,y,r,r,c)}
function box(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function path(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
function stroke(d,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
function line(x,y,u,v,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function local(x,y,s=1,r=0){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s)}
function end(){g.restore()}
function glint(x,y,s,c=cream){
  local(x,y,s);path('M0 -20 Q2 -2 14 0 Q2 2 0 20 Q-2 2 -14 0 Q-2 -2 0 -20',c);end();
}
function arch(x,top,w,h,c){
  g.beginPath();g.moveTo(x-w/2,top+h);g.arc(x,top+w/2,w/2,PI,2*PI);
  g.lineTo(x+w/2,top+h);g.closePath();g.fillStyle=c;g.fill();
}
function frost(t,alpha){
  g.save();g.globalAlpha*=alpha;
  for(let i=0;i<90;i++){
    const x=rnd(i)*1120+18*sin(t+i),y=((rnd(i+70)*1940)+t*(18+rnd(i+8)*22))%1940;
    dot(x,y,1+3*rnd(i),'#fffce6ac');
  }g.restore();
}
function parcel(x,y,s,c,tape,r=0){
  local(x,y,s,r);
  box(-70,-100,140,100,c,7);box(-70,-84,140,18,'#37194855');
  box(-76,-110,152,30,c,6);box(-16,-110,32,110,tape);
  for(let side of [-1,1]){
    g.save();g.scale(side,1);
    stroke('M0 -111 C25 -172 98 -120 0 -111',tape,12);g.restore()
  }
  dot(0,-114,12,tape);end();
}
function pine(x,y,s,t){
  local(x,y,s);box(-18,-80,36,80,'#622857');
  for(let k=0;k<4;k++){
    const y0=-60-85*k,w=184-27*k;
    local(0,y0);
    path('M0 -185 Q'+w*.45+' -81 '+w+' 0 Q0 68 '+(-w)+' 0 Q'+(-w*.45)+' -81 0 -185',grad(-180,220,'#46dfba','#197e80','#0a3e61'));
    for(let m=-2;m<=2;m++){
      const px=m*w*.33,py=-38-m*m*6,id=m+2+k*5;
      const col=['#ff8875','#ffd477','#77ffdf'][id%3];
      dot(px,py,12,col);dot(px-4,py-4,4,cream);glow(px,py,36+12*sin(t*4+id),col+'99');
    }end();
  }
  glow(0,-491,105,'#ffe758b0');glint(0,-491,2.5,honey);end();
}
function clock(t,rewind,zoom){
  const x=mix(212,449,zoom),y=mix(587,839,zoom),r=88+201*zoom;
  if(zoom>.01){g.save();g.globalAlpha=zoom*.89;box(0,0,1080,1920,'#0b1243');g.restore()}
  local(x,y,r/127,0);
  dot(0,11,130,'#160f3e80');dot(0,0,130,grad(-125,252,'#fff7a3','#ffae52','#984861'));
  dot(0,0,114,'#532951');dot(0,0,108,grad(-112,225,'#ffdfa3','#fffbdb','#fff2c1'));
  for(let i=0;i<12;i++){
    const dx=sin(i*PI/6),dy=-cos(i*PI/6);line(dx*93,dy*93,dx*(i%3?87:80),dy*(i%3?87:80),'#754064',i%3?5:8)
  }
  const hand=(hour,l,w,c)=>line(0,0,l*sin(hour*PI/6),-l*cos(hour*PI/6),c,w);
  hand(8-rewind,58,15,'#352755');hand(-12*rewind,72,9,'#d44668');dot(0,0,11,'#40205a');dot(0,0,5,'#ffad42');
  end();
  actor('clock',x-r-4,y-r-4,2*r+8,2*r+8);
  const hour=rewind>.5?'7:00':'8:00';
  const a=1-4*rewind*(1-rewind);
  if(a>.02&&zoom<.015){
    const cy=y+r+55;
    box(x-88,cy-39,176,78,'#211940',40);
    label('hour',hour,x,cy,55,rewind>.5?mint:honey,a,850);
  }
}
// Two segments of fixed length solve to the grip or planted foot.
function limb(x,y,u,v,length,bend,c,w){
  const dx=u-x,dy=v-y,dist=max(1,hypot(dx,dy));
  const k=bend*Math.sqrt(max(0,length*length-dist*dist/4))/dist;
  const a=(x+u)/2-dy*k,b=(y+v)/2+dx*k;
  line(x,y,a,b,c,w);line(a,b,u,v,c,w);
}
function friend(t,handle){
  // Heels alternate. A foot stays in world space until its next swing.
  const rise=ease(3.01,3.46,t);
  const step=(a,b,dx)=>ease(a,b,t)*dx;
  const ax=390+step(3.44,3.81,74)+step(4.05,4.45,168)+step(4.78,5.14,40);
  const bx=441+step(3.78,4.09,123)+step(4.39,4.8,154)+step(5.1,5.48,40);
  const x=(ax+bx)/2-42*(1-rise);
  const lift=(a,b)=>sin(PI*ease(a,b,t))*34;
  const la=lift(3.44,3.81)+lift(4.05,4.45)+lift(4.78,5.14);
  const lb=lift(3.78,4.09)+lift(4.39,4.8)+lift(5.1,5.48);
  const y=1024+58*(1-rise)-(la+lb)*.22+4*sin(t*4);
  const reach=pulse(3.34,3.79,4.48,4.77,t);
  const skin='#ffb67f',hair='#271449',sx=x+12,sy=y-101;
  const hx=mix(x+53+la-lb,handle.x,reach),hy=mix(y-4,handle.y,reach);
  const far=ease(4.54,5.49,t);
  // The snow bank below the skyline starts near y=1076 along this path.
  local(x,1200-89*far,1-.52*far);g.translate(-x,-1200);
  actor('friend',x-98,y-322,213,1200-y+322);
  actor('hand',hx-23,hy-23,46,46);
  oval(x,1204,104,13,far>.46?'#53579066':'#22113769');
  for(const [i,fx,lift] of [[1,bx,lb],[-1,ax,la]]){
    limb(x+i*23,y,fx,1172-lift,77,-1,i===1?'#261945':'#3b2764',33);
    box(fx-22,1158-lift,67,41,'#2a1644',16);box(fx-22,1189-lift,67,10,'#f69760',5);
  }
  // Coat, shoulder seam, collar and small satchel.
  local(x,y);
  path('M-74 28 L-50 -106 Q-42 -152 1 -151 Q49 -151 55 -102 L77 28 Q0 49 -74 28',grad(-130,180,'#ff9166','#f34a63','#bc2359'));
  path('M-72 26 L-47 -102 Q-34 -128 -18 -116 L-15 34Z','#b7225a');
  box(-71,-96,44,92,'#773567',20);box(-87,-87,48,72,'#ffad40',16);
  line(-38,-129,38,-33,'#85305a',12);
  box(-59,-155,129,39,mint,17);box(-47,-130,33,74,'#4cc3ab',12);
  for(let k=0;k<3;k++)dot(23,k*35-97,5,honey);
  end();
  // Hair trails behind the gaze and head. Glance back just before leaving.
  const look=pulse(4.12,4.32,4.5,4.74,t);
  local(x+10,y-221,1,.08*sin(t*5)-look*.19);
  oval(-53,-26,47,73,hair,-.42+.13*sin(t*7));
  dot(0,-9,91,hair);
  oval(19,0,76,74,skin);oval(29,6,67,66,'#ffd198');
  dot(-42,12,19,skin);dot(-46,24,7,honey);
  path('M-54 30 Q-89 -118 21 -93 Q97 -90 96 -26 Q43 -17 10 -54 Q-10 -5 -54 30',hair);
  stroke('M-37 -62 Q-6 -89 36 -73','#633071',10);
  const blink=1-.96*pulse(3.91,3.984,4.012,4.1,t);
  for(let q of [0,1]){
    const ex=26+48*q-24*look;oval(ex,1,8,13*blink,hair);
    if(blink>.6)dot(ex+2-5*look,-4,3,'#fff')
  }
  oval(15-22*look,23,16,8,'#ff927d');stroke('M37 26 q10 11 19 -3',hair,5);
  end();
  limb(sx,sy,hx,hy,78,1,'#ff7052',39);dot(hx,hy,21,skin);
  line(hx-10,hy-10,hx+5,hy-21,'#ffcb8f',12);end();
}
function room(t){
  const rewind=pulse(2.17,2.96,7.4,8.02,t);
  const zoom=pulse(2.03,2.38,2.64,2.97,t)+pulse(7.27,7.57,7.79,8.08,t);
  const arrival=t<3?t:(t-8.06)*1.18;
  const arrivalDoor=pulse(0,.56,1.02,1.64,arrival);
  // The hand guides the first part. Momentum carries the leaf to the stop.
  const open=arrivalDoor+.66*ease(3.79,4.54,t)+.34*ease(4.51,4.81,t)-ease(5.47,5.92,t);
  const warm=pulse(2.2,2.69,7.48,7.94,t),now=1-warm;
  box(0,0,1080,1920,grad(0,1700,'#101645','#45266c','#ad4977','#291854'));
  g.save();g.globalAlpha=warm;box(0,0,1080,1920,grad(0,1400,'#09203c','#106680','#3e9090'));g.restore();
  g.save();g.globalAlpha=now;glow(718,754,634,'#ff837a48');
  g.globalAlpha=warm;glow(718,754,634,'#86ffdc40');g.restore();
  // Plaster walls, wainscot, wide floorboards converging towards the door.
  for(let x=-30;x<1140;x+=88){
    line(x,98,x,1178,'#fbdcec10',4);
    for(let y=165;y<1050;y+=132)oval(x,y,5,16,'#fbdcec12',.37)
  }
  box(0,973,1080,215,'#281852');box(0,960,1080,12,'#ffb979');box(0,973,1080,20,'#83376d');
  for(let i=0;i<11;i++)box(116*i,996,12,165,'#533069');
  box(0,1158,1080,31,'#99526e');
  box(0,1180,1080,740,grad(1180,660,'#7d3466','#2b1957','#130e3e'));
  for(let i=-6;i<7;i++)line(600+145*i,1180,400+482*i,1920,'#26134b60',5);
  for(const y of [1240,1328,1470,1680])line(0,y,1080,y,'#461d5790',7);
  // Fairy lights at different depths.
  for(let j=0;j<2;j++){
    local(0,j*20);stroke(j?'M-50 30 Q540 218 1150 -4':'M-50 32 Q540 118 1140 16','#180e41',7);
    for(let i=0;i<15;i++){
      let x=75*i+16, u=x/1080,y=41+(j?89:36)*4*u*(1-u)-13*u;
      const c=[honey,'#ff8b78','#8dffe5'][(i+j)%3];
      line(x,y,x,y+15,'#170b35',5);glow(x,y+24,36+8*sin(i+t*4),c+'92');dot(x,y+24,j?10:6,c)
    }end()
  }
  arch(698,468,508,733,'#23133e');arch(698,478,483,716,grad(490,603,'#ffdda2','#fa925d','#c45a54'));
  arch(698,495,449,690,'#72274d');arch(698,519,409,665,'#382051');
  // Skyline beyond the door at dusk.
  g.save();g.clip();box(480,500,450,700,grad(539,621,'#3f44ac','#ff7f88','#ffdc94'));
  dot(741,809,93,'#ffdf95');glow(741,809,198,'#ffe19188');
  for(let i=0;i<17;i++){
    const x=460+i*30+open*13,y=968-rnd(i)*95;
    box(x,y,52,227,'#83579a');box(x+10,y-13,14,18,'#83579a');
    for(let j=0;j<4;j++)box(x+12,y+16+27*j,11,17,'#ffd187',2)
  }
  path('M440 1139 Q528 1011 941 1093 L950 1210 H450Z','#b5d4fa');frost(t,1);g.restore();
  // Right hinged leaf, rotating away from the viewer.
  const f=1-.77*open,handle={x:903-336*f,y:923-43*open};
  // Once over the threshold, the friend's feet, coat and head recede together.
  // Draw behind the complete door leaf, inside the arched opening.
  const outside=t>=4.77&&t<5.92;
  if(outside){
    g.save();g.beginPath();g.moveTo(493,1210);g.arc(698,724,205,PI,2*PI);
    g.lineTo(903,1210);g.closePath();g.clip();friend(t,handle);g.restore();
  }
  local(903,0);g.scale(f,1);arch(-205,515,410,668,grad(550,690,'#2496a8','#155785','#143765'));
  arch(-205,541,340,240,'#0e324e');arch(-205,554,308,206,grad(555,200,'#ff8362','#ffdd85'));
  for(let i=-2;i<=2;i++)line(-205,766,-205+137*sin(i*.72),755-177*cos(i*.72),'#164570',14);
  box(-353,805,296,317,'#326994',13);box(-341,818,272,288,'#14345e',8);
  box(-330,832,250,265,'#215783',5);box(-403,725,8,456,'#ffce72');
  end();
  dot(handle.x,handle.y+6,22,'#99534e');dot(handle.x,handle.y,19,'#ffd35e');
  dot(handle.x-5,handle.y-6,7,cream);
  box(466,1181,461,17,'#e88067',6);box(445,1197,505,14,'#773969',5);
  g.save();g.globalAlpha=open;
  path('M494 1180 H816 L1080 1760 H0Z',grad(1180,600,'#ffe48cb0','#ff825000'));g.restore();
  pine(34,1210,.98,t);parcel(170,1230,.8,'#c12d5c','#ffc85e',.04);
  // The empty chair remains in the same position through both moments.
  local(343,1199,.85);
  for(let x of [-94,70])line(x,-130,x,4,'#442150',27);
  box(-135,-263,184,172,'#71234d',39);box(-125,-252,183,156,'#ce415e',38);
  for(let x of [-74,1])dot(x,-192,10,'#982250');
  box(-138,-136,252,66,'#a51e4e',27);box(-139,-156,252,52,'#ff8759',24);end();
  if(t>=2.93&&t<4.77){
    g.save();g.globalAlpha=ease(2.93,3.04,t);
    friend(t,handle);g.restore();
  }
  if(arrival>.29 && arrival<2.22){
    const enter=ease(.29,1.44,arrival),scale=.46+.54*enter;
    const x=676-74*enter,y=1060+150*enter-abs(sin(enter*PI*2))*17;
    const h=355*scale,w=h*mai.naturalWidth/mai.naturalHeight;
    g.save();g.globalAlpha=pulse(.29,.52,1.94,2.12,arrival);
    oval(x,y,135*scale,20*scale,'#130c4977');
    local(x,y,1,(1-enter)*-.09+.028*sin(4*arrival));
    g.drawImage(mai,-w/2,-h,w,h);end();g.restore();
    if(arrival<2.12)actor('Mai',x-w/2-18,y-h-8,w+36,h+16);
  }
  // Nearest branches and gifts frame the action; no moving text in this band.
  pine(1092,1477,1.22,t);parcel(981,1510,1.23,'#ea4562','#ffd05b',.06);
  parcel(1059,1530,.9,'#259499','#98fada',-.08);
  glow(62,1826,455,'#ff865b52');
  for(let j=0;j<2;j++){
    for(let i=0;i<11;i++){
      const x=j?1104-i*51:i*50-24,y=1650+i*30+22*sin(i+2*j+t*.62);
      for(let k=0;k<4;k++){
        oval(x,y+26*k,41,120,k%2?'#13244c':'#122043',(j?-1:1)*(.2+k*.49));
      }
      if(i%2===0){dot(x,y-26,11,'#ffde9d');glow(x,y-26,91,'#ffd28bb8')}
    }
  }
  box(0,1245,1080,310,grad(1245,310,'#100d3700','#120c40cf','#100d3700'));
  clock(t,rewind,zoom);
  label('first','When I arrived,',497,358,65,mixColor(honey,cream,rewind));
  label('second','she had left.',497,443,65,mixColor(cream,mint,rewind));
  const order=ease(5.58,5.86,t);
  if(order>0){
    g.save();g.globalAlpha=order;
    box(126,1252,650,110,'#18163e',35);
    stroke('M427 1307 H474 M457 1291 L474 1307 L457 1323','#fff3c1',7);
    g.restore();
    label('before','7:00  Rời đi',276,1306,43,mint,order*(.5+.5*rewind));
    label('after','8:00  Đến',625,1306,43,honey,order*(1-.5*rewind));
  }
  const captions=[[1.298,'Xem ví dụ nhé!'],[3.17,''],[5.485,'Khi tôi đến, cô ấy\nđã rời đi rồi.'],
    [9.5,'']];
  const words=captions.find(([end])=>t<end)?.[1];if(words)caption(words);
}
function mixColor(a,b,k){
  return 'rgb('+[1,3,5].map(i=>mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).join(',')+')';
}
// A single output word. Suffixes peel off into a separate chute on the left.
function cloud(x,y,s,c){
  local(x,y,s);
  path('M-200 0 Q-196 -36 -132 -37 Q-94 -123 -22 -79 C14 -182 159 -100 137 -42 Q193 -40 202 0Z',c);end();
}
function island(x,y,s,t){
  local(x,y,s);
  path('M-386 0 L-264 140 L-139 161 L-32 321 L80 259 L153 130 L239 127 L392 0Z',grad(0,316,'#512e85','#363477','#16204f'));
  path('M-295 10 L-137 158 L-116 54 L-35 321 L-25 29 L83 256 L181 51 L197 122 L318 47Z','#70459b');
  oval(0,3,392,68,'#132352');oval(0,-7,392,63,'#208986');oval(0,-15,368,49,'#65ddbc');
  oval(0,-18,305,42,'#229695');
  for(let i=0;i<11;i++){
    const px=(i%2?1:-1)*(211+138*rnd(i+13));
    const h=48+rnd(i)*153;
    box(px-17,-h,34,h-11,i%2?'#2f678c':'#387888',14);
    oval(px,-h,29,52,i%3?'#50c7a4':'#ff9d87',.14*sin(t*2+i));
    oval(px-7,-h-13,11,26,i%3?'#9bffcc':'#ffcca0');
  }
  end();
}
function gate(t){
  const travel=ease(.05,4.1,t);
  box(0,0,1080,1920,grad(0,1850,'#141948','#3050a2','#e181aa','#ffc180','#245285','#0c1647'));
  glow(436,620,618,'#42c2ffc5');
  for(let i=0;i<63;i++){
    const x=19+rnd(i)*1080-travel*15,y=20+rnd(i+143)*663;
    if(x>115&&x<890&&y>248&&y<545)continue;
    if(i%8===0)glint(x,y,.56+.28*sin(t*3+i));else dot(x,y,rnd(i)*2.2+1,'#fff8dbb5')
  }
  local(968-20*travel,605,1,-.31);
  glow(0,0,258,'#ff89ba7f');oval(0,0,202,39,'#ffc796');oval(0,0,175,28,'#6965b4');
  dot(0,0,113,grad(-108,225,'#ffe997','#ff9277','#f45b94'));
  g.beginPath();g.ellipse(0,0,192,32,0,0,PI);g.strokeStyle='#ffe4a6';g.lineWidth=12;g.stroke();
  dot(-129,122,24,'#99ffdb');end();
  cloud(-88+travel*86,612,.92,'#ffdca467');cloud(785-travel*62,807,1.12,'#ffc3a56b');
  for(let i=0;i<7;i++) cloud(i*240-164*travel,969+84*sin(i),1.4,'#ffdfb0a4');
  island(1060-123*travel,967,.39,t);island(-33+42*travel,771,.31,t);
  const y=985+7*sin(t*1.8);
  local(485,y);island(0,0,1,t);g.scale(.77,.88);
  // Tiered stone and brass portal, with an independent water surface inside.
  glow(0,-249,375,'#8afffbca');
  arch(0,-496,319,476,'#241557');arch(0,-504,307,465,'#ffd47b');
  arch(0,-486,277,450,'#9c56ad');arch(0,-469,249,435,'#361972');
  arch(0,-455,223,413,grad(-455,420,'#167fb1','#47e3df','#afffdc'));
  g.save();g.clip();
  for(let i=0;i<13;i++){
    const v=-48-((t*117+i*34)%445);
    oval(0,v,122,14,'#e3fff522');line(-130,v,130,v,'#defeff5e',3);
  }
  for(let i=0;i<20;i++)glint(-95+190*rnd(i),-80-rnd(i+48)*320,.26+.22*sin(i+t*6));
  g.restore();
  for(let side of [-1,1]){
    const x=139*side;
    box(x-25,-81,50,56,'#291f60',9);box(x-28,-87,56,15,'#ffcc70',6);
    box(x-21,-365,42,29,'#ffbb70',7);glint(x,-351,.62);
  }
  oval(0,-25,196,27,'#252361');oval(0,-36,183,20,'#ffe07b');oval(0,-39,152,13,'#43bfba');
  for(let i=0;i<4;i++){
    const w=100+i*18;
    box(-w,-27+i*21,w*2,29,'#503789',8);box(-w,-27+i*21,w*2,11,'#b38cc8',5);
  }
  end();
  box(0,1080,1080,840,grad(1080,660,'#14134100','#141442','#15123e'));
  for(let i=0;i<11;i++)cloud(143*i-92-t*17,1660+(i%3)*100,1.42,i%2?'#26235d':'#202255');
  cloud(34+t*22,1883,2.35,'#303177');cloud(938-t*23,1889,1.87,'#304491');
  label('title','Tương lai đơn',501,364,74,cream,1,850);
  // Reveal each term at its spoken cue; leave a clean field behind accents.
  label('subject','S',246,470,74,'#ffc0d3',ease(2.60,2.79,t));
  label('plus1','+',338,470,65,cream,ease(3.07,3.26,t));
  label('will','WILL',508,470,74,mint,ease(3.39,3.59,t));
  label('plus2','+',674,470,65,cream,ease(4.08,4.27,t));
  label('verb','V',753,470,74,honey,ease(4.26,4.42,t));
  const tagY=y-341;
  box(393,tagY-42,184,84,'#121e54',23);label('arch','WILL',485,tagY,55,mint);
  // Full column widths. The moving word passes IN FRONT of the columns on
  // its own opaque tile. Only the label on that tile may cross the arch.
  actor('postLeft',355,y-334,48,301);
  actor('postRight',567,y-334,48,301);
  const slot=ease(3.42,3.86,t);
  g.save();g.globalAlpha=slot;box(124,1101,645,131,'#191444',42);g.restore();
  label('she','She',241,1166,61,'#ffc0db',slot);
  label('future','will',417,1166,61,mint,ease(3.67,3.98,t));
  const release=[.87,2.38,4.28],starts=[0,1.55,3.07];
  const i=t<starts[1]?0:t<starts[2]?1:2;
  const d=t-release[i], drop=ease(0,.27,d);
  const appear=i===0?1:ease(starts[i],starts[i]+.1,t);
  const a=appear*(1-ease(.25,.43,d));
  if(a>0){
    const x=311-25*ease(.15,.34,d),y=776+159*drop;
    g.save();g.globalAlpha=a;
    box(x-44,y-40,88,80,['#c02556','#a53464','#6235af'][i],16);g.restore();
    label('suffix'+i,['-s','-ed','-ing'][i],x,y,37,'white',a,800);
  }
  const across=ease(.14,.55,d),land=i===2?ease(.57,1.03,d):0;
  const x=mix(mix(194,697,across),634,ease(.71,1,land)),cy=776+390*land;
  const w=mix(137,154,across)+25*land,opacity=appear*(i===2?1:1-ease(.56,.67,d));
  const lit=ease(.42,.5,across);
  g.save();g.globalAlpha=opacity;
  glow(x,cy,125,'#fffbc76a');
  box(x-w/2,cy-40,w,88,mixColor('#19113c','#efa757',lit),21);
  box(x-w/2,cy-40,w,80,mixColor('#252052',honey,lit),21);g.restore();
  const word=label('result','visit',x,cy,51+7*lit,lit>.46?'#271849':cream,opacity,850);
  if(word)word.dataset.vgCross=across>0&&across<1?'postLeft postRight':'';
  if(t<2.66)caption('Cấu trúc thì\ntương lai đơn');
  else if(t<4.31)caption('Chủ ngữ + WILL');
  else caption('+ động từ nguyên mẫu');
}
BF.film({
  stage:{topbar:false,theme:{layers:[],customCss:
    '@font-face{font-family:KMont;font-weight:100 900;src:url("'+new URL('fonts/Montserrat.ttf',base)+'")}#vg-subs{display:none}'}},
  build(F,stage){
    root=stage.root;
    const c=document.createElement('canvas');c.width=1080;c.height=1920;
    c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';root.append(c);
    g=c.getContext('2d',{alpha:false});
    mai=document.createElement('img');mai.style.display='none';
    mai.src=new URL('media/stickers/mai-tuan-loc-hop-qua.png',base);root.append(mai);
    for(const w of [700,800,850])document.fonts.load(w+' 64px KMont','Tương lai đơn');
  },
  frame(F,state,T,t){
    for(const node of elements.values())node.style.display='none';
    g.lineWidth=1;g.lineCap='round';g.lineJoin='round';g.globalAlpha=1;
    if(VG.scene.id==='had')room(t);else gate(t);
  }
});
})();
