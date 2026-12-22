// Tia nắng cuối cùng · v2. One worldline for the last ray, three camera scales.

(() => {
'use strict';
let g,t,night;
const sipAt=31.59,off=38.43,endAt=40.20,coverAt=10.91;
const pi=Math.PI, tau=2*pi, {sin,cos,sqrt,abs,pow}=Math;
const rnd=n=>((sin(n*21.129+4.689)*43985.192)%1+1)%1;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,p)=>a+(b-a)*p, fract=x=>x-Math.floor(x);
const smooth=x=>(x=clamp(x),x*x*(3-2*x)), S=(a,b,x=t)=>smooth((x-a)/(b-a));
const pop=(a,d=.38)=>{let u=clamp((t-a)/d)-1;return 1+2.52*u*u*u+1.52*u*u};
const run=(a,b)=>clamp((t-a)/(b-a));
const rgb=(a,b,k=night)=>'rgb('+[16,8,0].map(i=>Math.round(mix(a>>i&255,b>>i&255,k))).join(',')+')';
const save=()=>g.save(),restore=()=>g.restore(),pos=(x,y,r=0,s=1,v=s)=>{save();g.translate(x,y);g.rotate(r);g.scale(s,v)};
const alpha=a=>g.globalAlpha*=clamp(a);
const grad=(w,cs)=>{cs.forEach((c,i)=>w.addColorStop(i/(cs.length-1),c));return w};
const vert=(y,h,...cs)=>grad(g.createLinearGradient(0,y,0,h),cs), rad=(x,y,r,...cs)=>grad(g.createRadialGradient(x,y,0,x,y,r),cs);
const fill=c=>{g.fillStyle=c;g.fill()}, rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function ellipse(x,y,w,h,c,r=0){g.beginPath();g.ellipse(x,y,w,h,r,0,tau);if(c)fill(c)}
const dot=(x,y,r,c)=>ellipse(x,y,r,r,c);
function stroke(c,w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function line(x,y,a,b,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);stroke(c,w)}
function arc(x,y,r,a,b,c,w){g.beginPath();g.arc(x,y,r,a,b);stroke(c,w)}
const paths=new Map();
function path(d,c,w){if(!paths.has(d))paths.set(d,new Path2D(d));let p=paths.get(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
function spark(x,y,r,col,tw=0){
 pos(x,y,tw,r/10);path('M0-14 Q1-1 10 0Q1 1 0 14 Q-1 1-10 0Q-1-1 0-14',col);restore()
}
function text(x,y,s,sz,c='white',wt=900,ol='#152458',w=10,m=850){
 g.font=wt+' '+sz+'px "Be Vietnam Pro"';g.textAlign='center';g.textBaseline='middle';
 let width=g.measureText(s).width;
 pos(x,y,0,Math.min(1,m/width),1);
 if(w){g.lineWidth=w;g.strokeStyle=ol;g.strokeText(s,0,w*.20);g.strokeText(s,0,0)}
 g.fillStyle=c;g.fillText(s,0,0);restore()
}
function cloud(x,y,r,c){
 pos(x,y,0,r);path('M-190 0Q-209-11-186-24H-145C-139-65-95-68-73-50C-43-143 77-133 85-61Q135-68 145-32L208-32Q248-30 228 0Z',c);restore()
}
function leaf(x,y,sz,rot,col,dir=1){
 pos(x,y,rot,sz*dir,sz);
 path('M0 0 Q95-158 282-88L248-74L289-82Q388-46 427 91Q389 47 330 37L284-14L312 32L247 30L202-19L227 26L187 25L161-21L171 23Q91-5 0 0',col);restore()
}
function palm(x,y,sc,r,fg){
 pos(x,y,r,sc);
 const trunk=fg?rgb(0x632957,0x140e35):rgb(0x76557a,0x171942);
 path('M-58 32 Q60-356-7-740L19-740 Q122-360 62 34Z',trunk);
 for(let i=0;i<8;i++)line(11+sin(i*.34)*39,-691+i*83,36+sin(i*.34)*35,-698+i*83,'#ffbc801f',10);
 const colors=fg?[rgb(0x007d83,0x141245),rgb(0x12ad89,0x202363),rgb(0x005a70,0x0c0c36),rgb(0x49ce7f,0x17455e)]:[rgb(0x078d8d,0x282461),rgb(0x18bba0,0x213573),rgb(0x047390,0x1b2059),rgb(0x47d18b,0x1f3972)];
 for(let i=0;i<7;i++){let side=i%2?-1:1;leaf(7,-726,1-(i%3)*.115,side*(-.58+Math.floor(i/2)*.52+.054*sin(t*1.9+i)),colors[i%4],side)}
 for(let i=-1;i<=1;i++)ellipse(i*34,-692+(i&1)*-12,25,29,trunk);restore()
}
function seaBird(x,y,k,i){
 pos(x,y,.12,k);let d=-24*sin(t*5+i*.5);
 g.beginPath();g.moveTo(-38,d);g.quadraticCurveTo(-14,d-6,0,8);g.quadraticCurveTo(14,d-6,38,d);stroke('#2e6398',6);restore()
}
function sand(){
 let shore=10*sin(t*2)+11*sin(t*3.1);
 for(let i=0;i<3;i++){
  const y=932+shore+i*24;
  g.beginPath();g.moveTo(-200,2020);g.lineTo(-200,y);
  g.bezierCurveTo(250,y-130,375,y+53,600,y-22);
  g.bezierCurveTo(914,y-132,1088,y-58,1350,y-130);
  g.lineTo(1350,2020);g.closePath();
  fill([rgb(0x51efda,0x1279a4),rgb(0xe8fff4,0x62e4e9),vert(1100,1870,rgb(0xffedab,0x65539d),rgb(0xffb477,0x302558),rgb(0xea7068,0x201440))][i]);
 }
 for(let i=0;i<145;i++){let x=rnd(i)*1180,y=1204+rnd(i+235)*715;
 ellipse(x,y,2+12*rnd(i+450),2+3*rnd(i+27),i%4?'#89104820':'#fff9cf74',.05)}
}
function shoreSun(x,y,r){
 if(night>.999)return;
 pos(x,y,0,r/150);alpha(1-night);
 dot(0,0,462,rad(0,0,462,'#fffbd9','#fff4a380','#fffbc600'));
 for(let i=0;i<12;i++){
  pos(0,0,i*pi/6+t*.15);let u=8*sin(t*2+i);line(0,-186,0,-205-u,'#fffbc4',13);restore()
 }
 dot(0,0,150,vert(-150,150,'#fffac2','#fff155','#ffb542'));arc(0,0,135,3.6,4.32,'#fffde6',9);restore()
}
function seascape(){
 rect(-150,-400,1380,1400,vert(-80,845,rgb(0x1077ee,0x100a38),rgb(0x16dfee,0x22175b),rgb(0xabfff4,0x463389),rgb(0xfff6c9,0xd569a2)));
 if(night>0){save();alpha(night);stars(175,900,.9);restore()}
 shoreSun(793,521,119);
 for(let i=0;i<7;i++){
 let x=fract(rnd(i+72)+t*.013)*1840-375;let y=641+rnd(i+82)*150;
 save();if(t<10)alpha(1-S(7.64,8.35));cloud(x,y,.36+rnd(i+63)*.64,rgb(0xf7fffa,0x574793));restore();}
 for(let i=0;i<3&&night<.8;i++)seaBird(48+t*65%1270+i*66,557+42*sin(i*4+.63*t),.6-i*.09,i);
 rect(-190,828,1500,480,vert(824,1140,rgb(0x1288cf,0x322661),rgb(0x03c3d7,0x084587),rgb(0x3af0d0,0x127baf)));
 for(let i=0;i<2;i++){
  pos(i?1090:-70,843+i*35,0,i?-1:1,1);
  path('M-66-86 Q-7-204 108-195Q188-183 219-97Q278-104 284-58Q342-77 384-2H-95Z',rgb(0x4ad6b7,0x36246f));
  path('M-95-111Q-33-235 64-155Q107-124 115-77Q173-80 206-16L249 0H-95Z',rgb(0x0c9e9e,0x211847));
  palm(199,-22,.25,.21,false);palm(112,-45,.32,-.17,false);
  ellipse(98,0,249,14,rgb(0xffe392,0x655487));ellipse(126,18,211,6,'#102c6f40');restore()
 }
 for(let i=0;i<91;i++){
  let x=rnd(i+23)*1310-100+24*sin(t+i),y=849+rnd(134+i)*138+6*sin(i+t*1.4);
  ellipse(x,y,9+rnd(i+755)*54,2+rnd(i+419)*2,i%3?'#e0ffff73':'#033bb026')
 }
 for(let i=0;i<21;i++){
  let x=712+(rnd(58+i)-.5)*278,y=841+124*rnd(i+66);
  ellipse(x,y,25+20*sin(t*3+i*5),3,night>.6?'#59f6ff99':'#fff7ab9b');
  if(i%3===0)spark(x,y,8+6*sin(t*4+i),'#fdffdd')
 }
 sand();palm(1217,1200,1.08,.07,true);palm(-65,1097,.9,-.14,true)
}


function goggles(){
 for(const side of [-1,1]){
  pos(98*side,0,side*-.04);
  line(73*side,-25,111*side,-38,'#241840',19);
  ellipse(0,2,88,75,'#271435');ellipse(0,-4,78,64,vert(-65,62,'#110e3a','#302278','#1caab5'));
  ellipse(0,-4,77,63);g.clip();
  for(let i=0;i<2;i++)line(-88+35*i,69,6+35*i,-72,'#affaff90',i?11:25);
  arc(1,-3,66,.56,1.8,'#84fdec',4);restore()
 }
 arc(0,11,24,pi+.3,tau-.3,'#241840',15);
 if(night<.4)spark(103+39*sin(t*2),-39,12+8*cos(t*4),'#ffffff',.17)
}


const windowed=(a,b,c,d,x=t)=>S(a,b,x)-S(c,d,x);
function bent(x,y,x1,y1,x2,y2,c,w){
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x1,y1,x2,y2);stroke(c,w)
}
function point(h,x,y){return [h.x+x*cos(h.r)-y*sin(h.r),h.y+x*sin(h.r)+y*cos(h.r)]}
function pose(){
 const peek=windowed(2.38,3.72,5.29,6.56),turn=windowed(5.61,6.72,8.75,10.16),sip=windowed(sipAt-.82,sipAt-.14,sipAt+.73,sipAt+1.25);
 const startle=windowed(off-.025,off+.20,off+.31,off+.77),bob=sin(t*2.85),duck=windowed(off+.24,off+.55,off+.6,off+1.11);
 const jaw=S(off+.64,off+1.05)-S(off+1.61,off+1.98);
 const look=windowed(off+1.75,off+2.34,off+3.69,off+4.57);
 const calm=windowed(endAt+.46,endAt+1.38,endAt+1.59,endAt+1.99);
 const lean=-.34*peek+.2*turn-.11*sip+.25*startle-.14*duck-.13*look+.025*bob;
 const h={x:228*lean+18*turn-8*sip,y:-300+70*peek-25*turn+13*sip-93*startle+37*duck+13*jaw+8*bob,
 r:-.28*peek+.19*turn-.145*sip+.14*startle-.11*duck+.16*look+.035*sin(t*2)};
 let down=S(coverAt+.06,coverAt+.56)-S(off+.94,off+1.63);
 let paw=windowed(coverAt-.54,coverAt-.03,coverAt+.63,coverAt+1.14)+windowed(off+.39,off+.89,off+1.69,off+2.14);
 let squint=windowed(coverAt-1.1,coverAt-.62,coverAt+.51,coverAt+.67);
 let fx=-44*windowed(1.93,2.65,5.22,6.52)+44*turn+24*look-18*sip;
 let fy=23*peek-24*turn+11*sip-12*look;
 let glasses={x:fx*.7,y:-129+126*down+fy*.4,r:(.23*(1-down)-.018)*sin(down*pi)-.038+.03*bob};
 let cx=point(h,fx,fy+79);
 return {peek,turn,sip,startle,duck,look,calm,lean,h,down,paw,squint,fx,fy,glasses,jaw,bob,cx}
}
function shadow(p){
 let distance=1-night;
 if(distance<.01)return;
 save();alpha(.47*distance);
 // Single silhouette avoids stacking shadows where ears meet head and body.
 let x= -230+p.h.x*.53,y=111+(p.h.y+300)*-.16;
 g.beginPath();
 g.moveTo(-80,-27);g.lineTo(x-118,y-54);g.lineTo(x-160,y-40);
 g.quadraticCurveTo(x-232,y-34,x-199,y+18);
 g.lineTo(x-213,y+68);g.quadraticCurveTo(x-210,y+82,x-139,y+54);g.quadraticCurveTo(x-72,y+70,x-15,y+54);g.lineTo(x+46,y+84);g.quadraticCurveTo(x+69,y+96,x+68,y+46);g.lineTo(x+89,y+41);
 g.quadraticCurveTo(x+128,y+76,x+130,y+17);
 g.lineTo(126,4);g.quadraticCurveTo(171,-21,91,-28);g.closePath();fill('#733556');
 restore()
}
function cat(p){
 let {peek,turn,sip,startle,duck,look,calm,lean,h,down,paw,squint,fx,fy,glasses,jaw,bob,cx}=p;
 const fur=rgb(0xff912e,0xd96953),light=rgb(0xffc84d,0xff9b66),beige=rgb(0xfff4cd,0xffd5bd),stripe=rgb(0xdf5925,0x9a374c),black='#241135';
 ellipse(0,3,266,43,'#5411453d');
 // Tail articulated from its base. Tip follows with a delay.
 let sway=.26*sin(t*3.85)+.42*peek+.7*startle-.18*look;
 pos(104,-49,sway*.38);
 g.beginPath();g.moveTo(-45,0);g.bezierCurveTo(197,113,240,-6,210,-90);stroke(fur,61);
 pos(210,-90,-.31+.44*sin(3.85*(t-.14))-.65*startle);
 line(0,0,0,-42,stripe,60);line(0,-39,4,-89,fur,60);line(4,-82,4,-110,beige,60);restore();restore();
 for(let k of [-1,1]){
  let x=k*89,y=-17;
  bent(k*70,-116-32*startle,k*136,-60+27*duck,x,y,fur,72);
  ellipse(x,y,55,33,beige,k*.12);
  for(let j=-1;j<=0;j++)line(x+18*j+8,y+9,x+18*j+9,y+15,'#e6ab87',4)
 }
 pos(0,-37,lean);
 ellipse(0,-99,145,137,vert(-238,30,light,fur,stripe));ellipse(0,-64,91,94,beige);
 restore();
 // Inflatable waist ring rests lower when the cat bends.
 let ry=-79+22*peek-28*startle+duck*17+3*bob;
 pos(lean*46,ry,-.12*peek+.04*turn);
 path('M-220-35C-186 36 186 36 220-35Q263 44 148 78Q0 109-148 78Q-263 44-220-35Z',vert(-43,88,'#ff8283','#ff395b','#bd165f'));
 for(let k of [-1,1]){
  pos(0,0,0,k,1);path('M76 11Q105 48 79 90L147 78Q174 40 143 0Z',beige);
  path('M160 4Q191-3 205-17','#ffb4a1',8);restore()}
 restore();
 let coconutX=mix(-222+lean*57-64*peek,cx[0]-139,sip),coconutY=mix(ry+14+24*peek-48*startle,cx[1]+125,sip);
 bent(-111+lean*58,-120-17*startle,-163,-90,coconutX+62,coconutY+36,fur,66);
 // A fabric collar turns with the sternum under the jaw.
 pos(lean*180,-163+peek*45-34*startle,lean/2);
 path('M-131-20Q-4 8 127-20L120 12Q28 27 0 59Q-29 27-123 14Z','#0583a1');
 path('M-112-10Q-35 20 111-4Q-21 29-112-10Z','#59efcf');restore();
 // Head, ears and face move in related but distinct coordinate systems.
 pos(h.x,h.y,h.r);
 for(let k of [-1,1]){
  let twitch=sin(t*21)*windowed(2,2.06,2.38,2.49)+.7*sin(t*28)*windowed(off,off+.11,off+.36,off+.6);
  pos(k*130,-93,k*(.13*twitch+.06*sin(t*3.5+k)-.23*peek+.14*turn-.43*duck),k,1);
  path('M-78-6Q-5-119 37-115Q66-113 56 59L0 40Z',fur);
  path('M-29-19 Q19-89 30-76 Q40-64 40 4Z','#f9666e');restore()
 }
 let head='M-210 25C-210-97-134-151 0-151C140-151 210-91 210 25C210 133 97 156 0 156C-96 156-210 127-210 25Z';
 path(head,vert(-151,153,light,fur,fur));save();g.clip(paths.get(head));
 for(let i=-1;i<=1;i++)ellipse(i*47+fx*.43,-140,16,68-abs(i)*16,stripe,i*.14);
 for(let k of [-1,1]){
  ellipse(210*k,29,42,15,stripe,-k*.15);ellipse(202*k,64,43,11,stripe,-k*.16)
 }
 ellipse(fx,149+fy,165,98,beige);
 if(turn>.01){
   save();alpha(turn*.78);pos(88,11,.49);rect(-44,-290,82,520,'#fff6a85d');rect(54,-290,22,520,'#fffac989');restore();restore()
 }
 restore();
 pos(fx,fy);
 let blink=0;for(let a of [.95,2.29,4.67,off+1.67,off+3.08,endAt+3.81])blink+=windowed(a,a+.072,a+.087,a+.202);
 let closed=Math.max(squint,calm,blink,sip*.94);
 for(let k of [-1,1]){
  ellipse(k*115,74,28,12,'#ff5568');
  let x=k*83;let blinkY=1-closed;
  if(blinkY>.29){
   pos(x,3,0,1,blinkY);
   ellipse(0,0,46,54,'#fffdf1');
   let dx=11*(S(.72,1.03)-2*S(1.95,2.18)+2*S(5.34,6.12)-S(9.01,9.4)+S(off+1.75,off+1.98)-2*S(off+3,off+3.25)+S(endAt+3,endAt+3.22));
   let dy=-4+15*peek-7*turn-7*look;
   ellipse(dx,dy,33,39,black);dot(dx-8,dy-15,11,'white');dot(dx+14,dy+6,5,'white');restore()
  }else{
   bent(x-30,9,x,-9-21*squint,x+30,9,black,10)
  }
  for(let m=0;m<2;m++)line(k*158,55+m*24,k*221-fx*.5,46+m*47,black,5)
 }
 path('M-15 43Q0 39 15 43Q11 58 0 61Q-9 59-15 43',black);
 let astonished=windowed(2.15,2.54,4.25,4.63)+windowed(off-.12,off+.04,off+1.88,off+2.43);
 if(sip>.72||astonished>.3)ellipse(0,80,12+5*astonished,14+12*astonished,black);
 else if(t>endAt+.5||turn>.4){
  path('M-32 74 Q0 79 32 74 Q28 112 0 113 Q-28 112-32 74Z',black);
  ellipse(-2,100,17,8,'#ff5e79')
 }else path('M-34 75Q-18 92 0 69Q17 92 34 75',black,7);
 restore();restore();
 // The wrist target is derived from the frame of the glasses, including both rotations.
 const grip=point(h,...point(glasses,158,1));
 let handX=mix(158+lean*105,grip[0],paw),handY=mix(ry+7-p.jaw*39,grip[1],paw);
 bent(107+lean*108,-139-18*startle,204+101*lean+37*paw,-131-100*paw,handX,handY,fur,69);
 pos(h.x,h.y,h.r);pos(glasses.x,glasses.y,glasses.r,.85,.85);goggles();restore();restore();
 ellipse(handX,handY,40,42,beige);
 for(let j=0;j<2;j++)line(handX-7+j*14,handY-36,handX-5+j*14,handY-23,'#e0a080',4);
 pos(coconutX,coconutY);
 g.beginPath();g.moveTo(0,-38);g.lineTo(-3,-96);g.lineTo(33,-117);g.lineTo(139-69*(1-sip)-26*peek,-125+25*(1-sip));stroke('#d92557',16);stroke('#ffaeaa',6);
 pos(0,0,-.14-.09*sip+.1*startle);
 path('M-75-47Q-106 73 0 89Q98 81 75-47Z',vert(-40,87,'#c8f33b','#47bb5b','#087480'));
 ellipse(0,-48,75,24,'#fff9cb');ellipse(0,-48,53,14,'#9dd575');ellipse(-47,-2,13,21,'#deff7d',.25);
 pos(-29,-54,.13*sin(t*4.4)+.28*startle);line(0,0,-40,-91,'#bb4162',5);
 path('M-116-59L-43-106L37-78L-8-65L-53-73L-87-55Z','#f82777');path('M-43-106L-8-65L-53-73Z','#ffc3b2');
 restore();restore();ellipse(61,36,42,43,beige,.3);restore()
}

function crab(){
 const reach=S(1.35,3.7), ret=S(4.91,5.71),hop=S(off+.18,off+.71);
 let walk=windowed(1.2,1.44,3.62,3.92)+windowed(4.8,5.1,5.62,5.89);
 pos(126+141*reach-132*ret+152*S(39.1,43.1),1288+5*sin(t*14)*walk-44*sin(pi*S(4.6,5.07))-90*sin(pi*hop),.11*sin(5*t)-.3*sin(hop*pi),.68);
 ellipse(0,53,98,10,'#77245c5c');
 for(let k of [-1,1]){
  pos(0,0,0,k,1);
  for(let j=0;j<3;j++)line(42,19,65+21*j,49+11*sin(j+t*12)*walk,'#df375e',13);
  line(41,3,94,-22,'#e23d4d',14);pos(92,-28,.17*sin(t*5)-.56*windowed(3.6,3.9,4.2,4.74)*k);
  path('M0 22Q-35 13-24-30L-1-6L20-37Q52-3 0 22Z','#ff6655');restore();
  line(23,4,28,-35,'#e43b54',12);dot(28,-35,17,'white');dot(28+k*6,-40,9,'#170d38');restore()
 }
 ellipse(0,9,68,36,'#fd5051');arc(0,5,10,.3,pi-.3,'#501746',4);restore()
}


function dune(){
 for(let k of [-1,1]){
  pos(k===1?0:1080,1825,.033*sin(t*2+k),k,1);
  for(let i=0;i<5;i++)leaf(-96,10+47*i,.72+i*.105,-1.07+.27*i+.04*cos(i+t*1.7),
   [rgb(0x09947d,0x0b1443),rgb(0x086584,0x131044),rgb(0x15b68e,0x212258),rgb(0x044069,0x101138),rgb(0x0c284f,0x070b28)][i]);restore()
 }
 for(let i=0;i<6;i++){
  pos(144+150*i,1660+rnd(i+17)*105,.31+i*1.9,.36+rnd(i+114)*.39);
  if(i%2){
   for(let j=0;j<5;j++){pos(0,0,j*tau/5);ellipse(0,-23,17,38,rgb(0xff5665,0xcb5a92));dot(0,-32,5,'#ffffff8f');restore()}
   dot(0,0,16,'#fff093')
  }else{
   for(let j=-2;j<3;j++){pos(0,0,j*.38);ellipse(0,-24,16,43,j%2?'#ff8591':'#fff0bb');restore()}
  }restore()
 }
}
function daylight(){
 let l=windowed(6.22,7.41,10.44,11.03);if(!l||night)return;
 save();alpha(l);
 for(let i=0;i<4;i++){
  pos(794,460,.47+i*.13,1);
  g.beginPath();g.moveTo(-9,35);g.lineTo(-64,1030);g.lineTo(36,1030);g.lineTo(17,35);g.closePath();
  fill(vert(0,1030,'#fff99b87','#fffdc448','#fff9a100'));restore()
 }
 for(let i=0;i<18;i++){
  const x=480+rnd(i*37+8)*300-21*sin(t*2+i),y=487+rnd(i+84)*437+9*sin(t*2.8+i);
  spark(x,y,6+6*sin(t*4.9+i*12),'#fff9cb')
 }
 restore()
}
function panel(){
 if(t>3.59)return;
 let k=S(2.77,3.59), a=1-S(1.34,1.62);
 pos(0,-780*k);g.beginPath();g.moveTo(-20,-90);g.lineTo(1110,-90);g.lineTo(1110,470);g.quadraticCurveTo(510,666,-20,558);g.closePath();
 fill(vert(0,650,'#170f4e','#34339b','#702a9d'));stroke('#fff5a8',9);
 g.clip();stars(99,670);
 starSurface(220,323,144+12*sin(t*3)+24*sin(pi*S(1.22,1.58)),a);
 if(t>1.4){save();alpha(1-S(1.6,1.89));arc(220,323,144+91*S(1.4,1.96),0,tau,'#ffa351',6);restore()}
 pos(677,314,-.045,.966+.04*sin(pi*S(1.22,1.67)));
 text(0,-59,'MẶT TRỜI',79,'white',900,'#140c48',17,492);
 text(0,52,'TẮT PHỤT!',100,'#ffee4f',900,'#190f58',20,495);restore();restore()
}
function beach(){
 night=S(off-.07,off+.15);
 const p=pose(),wide=windowed(2.95,4.28,5.35,6.52),warm=windowed(5.73,7.35,11.86,12.67);
 let nightClose=S(38.76,40.65)-.52*S(43.61,45.5);
 let z=1+wide*.34+warm*.52+.14*windowed(35.12,35.91,37.37,38.35)+nightClose*.53;
 let focusX=540-136*wide+65*warm+68*nightClose;
 let focusY=960+152*wide+4*warm-22*nightClose;
 let sunZoom=windowed(11.64,12.23,13.7,14.0);
 let enter=windowed(33,34,35.07,35.75);
 pos(540,950,0,z*(1+sunZoom*4.15)+enter*1.41);
 g.translate(-mix(focusX,683,sunZoom),-mix(focusY,828,sunZoom));
 seascape();daylight();
 // The shadow is projected on the sand and stays attached to the paws.
 pos(575,1158);shadow(p);cat(p);restore();
 crab();dune();
 if(t>6.86&&t<8.42){
  for(let i=0;i<3;i++){let q=S(6.86+i*.13,7.5+i*.13);spark(783+i*41+q*17,757-i*47-q*62,15*sin(q*pi),'#fff8b1')}
 }
 if(t>8.38&&t<10.92){
  for(let i=0;i<2;i++){let q=fract((t-8.38)*1.25+i*.5);save();alpha(sin(q*pi));pos(748+81*q,792-112*q,.51,.56+q*.5);path('M0 0Q-39-8-29-38Q-18-55 0-73Q17-39 18-25Q21-2 0 0','#5ceaff');restore();restore()}
 }
 if(t>34.5&&t<off){
   let v=S(35.02,36.76),d=S(37.06,38.08);
   save();alpha(1-d);
   const x=mix(806,817,v)+118*sin(pi*v),y=mix(542,1240,v);
   if(v<1)photon(x,y,48-21*v,2.1,0);
   if(v>.8){let z=S(36.51,37.34);ellipse(817,1240,8+136*z,6+34*z,'#ffea4077');spark(817,1240,33*sin(z*pi),'#fffef1');
    if(v>=1)arc(817,1240,55*z,0,tau,'#fff88f',4*(1-z)+.2)}
   restore()
 }
 restore();
 if(t<4)panel();
 if(t>38.48){
  for(let i=0;i<34;i++){
   let x=rnd(i+503)*1280-85+55*sin(t+i*7),y=1182+rnd(i+76)*970-42*(t-38)+36*sin(i+t);
   if(y>1380&&y<1530)y+=187;
   let r=(.56+.44*sin(i*9+t*3))*S(38.71,39.8);
   dot(x,y,r*38,rad(x,y,39,'#baff6b8f','#d8ff6900'));dot(x,y,r*6,'#d7ff75')
  }
 }
}

function stars(n=320,bottom=1920,k=1){
 for(let i=0;i<n;i++){
  let w=rnd(i+34)*k, x=rnd(783+i)*1120,y=rnd(i+924)*bottom;
  let r=(.8+2.3*w)*(.8+.42*sin(t*3.5+i));
  if(i%11==0)spark(x,y,r*3.4,i%2?'#ffa5ee':'#befff5');else dot(x,y,r,i%4?'#cbdbfead':'#68f6ff84')
 }
}

function voidSky(){
 rect(0,0,1080,1920,vert(0,1920,'#130c44','#250d5a','#19114c','#070f36'));
 let x=674+120*cos(t*.52),y=617+114*sin(t*.71);
 for(let i=0;i<5;i++){
 pos(x-780+i*310,y+609-i*320,.35,1.5);
 dot(0,0,503,rad(0,0,503,i%2?'#d216802e':'#303ff353','#34117400'));restore()
 }
 for(let i=0;i<3;i++){
 pos(40+i*522+15*sin(t),1390-i*336+12*cos(t+i),-.65+i*.2,1.7,.55);
 for(let j=0;j<6;j++)ellipse(j*80-205,56*sin(j+i),161,136,'#8661ff0a');restore()
 }
 stars();
}
function starSurface(x,y,r,lit){
 pos(x,y,0,r/300);
 if(lit>0){
  save();alpha(lit);
  dot(0,0,586,rad(0,0,586,'#ffdd56','#ff661c70','#ff3b4610','#ff164400'));
  for(let i=0;i<28;i++){
   pos(0,0,i*tau/28+t*.06);let h=315+47*rnd(i)+21*sin(i+t*2);
   g.beginPath();g.moveTo(-42,-286);g.quadraticCurveTo(-14,-316,3,-h);g.quadraticCurveTo(2,-319,54,-287);fill(i%4?'#ff8c20a9':'#ffc03a96');restore();
  }
  for(let i=0;i<6;i++){
   pos(0,0,t*.09+i*1.1);g.beginPath();g.moveTo(20,-297);g.bezierCurveTo(55,-410-42*sin(t*4+i),-152,-447,-118,-252);stroke('#ff9247',11);stroke('#fff687',4);restore()
  }
  restore()
 }
 dot(0,0,302,'#572255');dot(0,0,297,rad(-100,-100,392,'#402267','#180e3c','#100a32'));
 if(lit>0){
 save();alpha(lit);
 dot(0,0,300,rad(-71,-93,397,'#fffebb','#ffe639','#ff9b10','#ff5324'));g.clip();
 for(let i=0;i<56;i++){
 let h=rnd(i+123)*650-325,w=23+62*rnd(i+62);
 let px=fract(t*.082+i*.316)*908-490;
 ellipse(px,h,w,8+rnd(i+921)*14,i%3?'#fff89936':'#ff411520',.14*sin(t+i))
 }
 for(let i=0;i<43;i++)dot(rnd(i+488)*582-288,rnd(i+302)*588-288,3.5+5*sin(i+t)**2,'#fffced70');
 restore()
 }
 arc(0,0,299,0,tau,lit>.65?'#fff975':'#ec3858',4+6*lit);
 if(lit<.5)arc(0,0,294,1.85,4.7,'#ff64458b',5);
 restore();
}

function photon(x,y,size,ang=0,mood=0){
 pos(x,y,ang,size/100);
 // The trailing wave and the moving point of light share one center.
 for(let i=0;i<5;i++){
  let yy=(i-2)*23;let left=-211-59*sin(t*7+i*6)-90*rnd(i);
  line(left,yy,-14,yy,grad(g.createLinearGradient(left,0,0,0),['#ff266300','#ff8d24ab','#ffef4c']),i===2?46:17)
 }
 dot(0,0,166,rad(0,0,166,'#ffdf25fa','#ff982829','#ffbe1900'));
 pos(0,0,.065*sin(t*5));
 const shape='M-11-110Q0-143 11-107Q24-33 80-18L103-11Q143 0 100 12Q24 32 12 107Q0 147-12 107Q-29 28-99 13Q-146 0-100-13Q-24-32-11-110Z';
 path(shape,'#ffad16',13);path(shape,vert(-79,87,'#fffaff','#ffec57','#ffbc0f'));
 if(mood){
  pos(0,0,-ang);
  let b=1-.95*(S(19.75,19.81)-S(19.81,19.93));
  for(let d of [-1,1]){
   ellipse(10+22*d,-8,7,15*b,'#46155a');ellipse(7+d*32,14,9,4,'#ff844e')
  }
  path('M-1 8Q7 11 21 8Q11 38-1 8','#44103d');restore()
 }
 restore();restore()
}


function earth(x,y,r){
 pos(x,y,-.16,r/220);
 dot(0,0,239,'#3fe8ff30');dot(0,0,226,'#24c1f2');dot(0,0,219,'#a8f5fe');
 save();dot(0,0,214,vert(-213,220,'#40d9fb','#1185ed','#2954cc'));g.clip();
 const green=vert(-166,199,'#acf571','#39db95','#0fa19e');
 for(let i=-1;i<=1;i++){
  let dx=(fract(t*.044+.36)-.5)*685+i*685;
  pos(dx,0);
  path('M-330-170Q-299-213-241-186L-177-180Q-125-178-129-146Q-132-128-156-126L-167-126Q-185-126-181-109C-169-93-175-71-193-65L-219-65Q-257-65-249-39Q-224-5-201-17Q-178-23-158-4Q-147 12-157 23L-187 12Q-235 15-254-14L-312-51Q-352-76-337-108Z M-163 13Q-136-9-110 14Q-98 22-69 26Q-37 31-47 59Q-56 85-72 84Q-97 87-100 117L-103 148Q-107 173-129 162Q-158 143-155 115L-158 80Q-201 55-163 13Z M-25-158Q-2-177 48-167Q78-181 108-158L182-163Q229-167 250-138Q286-144 308-121Q318-93 270-84Q251-84 235-61Q231-45 201-38Q180-28 192-9Q203 31 171 35L125-6Q108-27 92-9L83 8Q62 27 47-17Q40-45 11-51Q-14-46-44-54Q-66-58-58-78Q-53-95-21-97Q-7-105-19-120Q-46-143-25-158Z M-39-36Q-19-49 3-34L33-22Q51-18 54 7Q63 26 88 30Q92 55 67 62Q43 64 34 85Q22 135 1 125Q-10 120-11 80Q-10 56-38 52Q-67 45-70 21Q-73-20-39-36Z M162 99Q172 74 193 77Q227 47 239 74Q276 85 265 124Q255 144 228 130L199 122Q158 137 162 99Z',green);
  ellipse(-110,-176,35,18,'#e7ffdf');ellipse(-74,-99,9,12,'#72e77c');ellipse(143,62,27,8,'#76e783',.28);dot(202,49,9,'#7ce479');
  restore()
 }
 for(let i=0;i<11;i++){
  let x=(fract(i*.474+.071*t)-.5)*583,y=rnd(i+120)*408-205;
  pos(x,y,.05*sin(i),.10+.16*rnd(i+34));cloud(0,0,1,i%3?'#ffffffdd':'#d2fffe91');restore()
 }
 path('M-220 17Q-139 173 56 118Q177 94 210-76L258-75L241 243L-244 229Z','#08147757');
 path('M-239-169Q-141-264-73-228Q6-173 94-197Q192-222 249-157L244-265H-240Z M-150 187Q-88 171 19 197Q96 216 178 175V270H-196Z','#cbf4ff');
 restore();arc(0,0,218,3.37,5.64,'#bffff1',6);restore()
}
function measureClock(x,y,sc,sec){
 pos(x,y,0,sc);
 let p=sec/500;
 dot(0,0,104,'#221968');dot(0,0,98,'#776fdb');dot(0,0,89,'#1c145a');
 if(p>0)arc(0,0,92,-pi/2,-pi/2+p*tau,p<1?'#74f0e6':'#ffda40',13);
 for(let k=0;k<12;k++){pos(0,0,k*pi/6);line(0,-79,0,-70,'#b5ccff',4);restore()}
 pos(0,0,sec/60*tau);line(0,9,0,-59,'#ffdb47',8);restore();
 pos(0,0,p*tau);line(0,3,0,-40,'#f1f6ff',12);restore();
 dot(0,0,10,'#ff6471');
 let n=Math.floor(sec+.00001);
 text(0,168,String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),75,sec>=500?'#ffdf4c':'white',800,'#16144a',6,260);
 restore()
}
// Normalised elapsed light-travel time. Cuts do not reset the position.
const journey=[[14.78,0],[18.42,.00018],[19.37,.002],[21.95,.008],[22.68,.039],[24.0,.123],[26.8,.37],[28.42,.5],[29.19,.5],[30.18,.589],[32.25,.828],[33.94,1]];
function progress(){
 if(t<journey[0][0])return 0;
 for(let i=1;i<journey.length;i++){
  let [a,p]=journey[i-1],[b,q]=journey[i];
  if(t<=b)return mix(p,q,(t-a)/(b-a))
 }
 return 1
}
function closeSun(){
 let dim=1-S(14.49,14.84),release=S(14.48,16.58),r=mix(478,370,S(12.2,14.13));
 let y=641-625*release,x=505-263*release;
 starSurface(x,y,r,dim);
 // At the source, watch the last rays cross the rim, with no fresh rays following.
 let f=22+S(14.73,15.92)*89;
 let u=mix(y+r,944,release),v=mix(x,493,release);
 let R=.34-.34*release;
 if(t>14.56){
  let p=S(14.56,15.16);
  for(let j=-2;j<=2;j++){
   for(let i=1;i<6;i++){
    let d=128*i+(t-14.56)*145;
    const a=.17*j+.07*sin(i);
    let yy=u+cos(a)*d;
    save();alpha(1-S(1285,1395,yy));dot(v-sin(a)*d,yy,7+8*rnd(i+3*j),'#ffe85e');restore()
   }
  }
  photon(v,u,f*p,pi/2+R,true)
 }
 if(t<13.95){
  let v=S(12.26,12.6)*(1-S(13.43,13.91));
  if(v>0){pos(485,1280,0,v);path('M-279 0L-229-38V38Z M-229 0L-179-38V38Z','#75f8ed');text(64,0,'Tại nguồn',63,'white',800,'#291963',9);restore()}
 }
 if(t>15.07){
  let a=pop(15.57,.41)*(1-S(17.05,17.32));
  if(a>0){measureClock(705,350,a*.79,0)}
 }
}
function followRay(){
 const p=windowed(17.31,18.04,21.56,22.49);
 for(let i=0;i<75;i++){
  let x=37+1017*rnd(5+i), y=2180-2400*fract((t-17.31)*(.27+.61*rnd(i+18))+.1251*i);
  line(x,y,x,y-35-181*rnd(i+22),i%2?'#8a8cff69':'#8891ff52',3+rnd(i)*5)
 }
 for(let i=0;i<7;i++){
  let y=2270-2550*fract((t-17.22)*.291+i*.452);
  pos(i%2?1031+60*rnd(i):45*rnd(i),y,t+i*.25,.47+rnd(i)*.32);
  path('M-97-6L-65-78L6-94L83-61L103 19L52 69L-28 86L-85 41Z','#57379d');
  path('M-97-6L-65-78L6-94L83-61L12-38L-24 1Z','#a277ea');
  path('M-97-6L-24 1L-28 86L-85 41Z','#794bcc');ellipse(-48,25,17,24,'#573696',-.7);restore()
 }
 let x=mix(493,340,S(17.56,18.56))+27*sin((t-17.31)*3.5)*p-10*S(22.1,22.53);
 let y=909+58*sin(3*t)*p-392*S(22.10,22.53);
 for(let i=0;i<8;i++)spark(x+140*sin(i*7.2),y-435*fract(i/8+t),9*sin(pi*fract(i/8+t)),'#fffabe')
 photon(x,y,116+47*p-66*S(22.10,22.53),pi/2,true);
 // The measured segment is one second; the counter stops before changing scale.
 let a=pop(18.14,.41)*(1-S(21.9,22.42));
 if(a>0){
  let k=run(18.58,19.58);
  pos(490,411,0,a);
  text(0,-71,'TRONG 1 GIÂY',52,'#9cf7fc',800,'#1c1050',6);
  text(0,42,'≈ '+Math.round(300*k).toString()+(k<.001?' km':'.000 km'),90,'#ffe55a',900,'#22134f',9,727);
  restore()
  save();alpha(a);let x=740;
  line(x,715,x,1194,'#53529d',7);
  for(let j=0;j<11;j++){
   let y=715+47.9*j;
   line(x,y,x+((j%5===0)?47:21),y,j<=10*k?'#ffdf52':'#adbef5',5)
  }
  line(x,715,x,715+479*k,'#ffda36',9);spark(x,715+479*k,24,'#fff7a5');
  text(780,1269,k.toFixed(1).replace('.',',')+' s',52,'white',700,'#28145c',5);
  restore()
 }
}


function atlas(){
 let p=progress(), elapsed=Math.min(500,p*500);
 const cx=330,top=322,bottom=1160,orbit=176,from=top+orbit,to=bottom-orbit,here=mix(from,to,p);
 let q=S(34.63,35.39);
 pos(mix(cx,540,q),mix(bottom,960,q),0,1+q*5.45);g.translate(-cx,-bottom);
 starSurface(cx,top,orbit-15,0);
 // Give the route tangible progress and the same orientation at all three scales.

 for(let j=0;j<=12;j++){
  const y=mix(from,to,j/12);
  if(y>here+18)dot(cx,y,6,'#7b82e2');
  else if(y<here-20)dot(cx,y,6,'#ffdc65')
 }
 line(cx,from,cx,here,'#ffab3e42',25);line(cx,from,cx,here,'#ffb415',5);
 if(p<1)photon(cx,here,50,pi/2,true);
 else if(t<34.6) {
  save();alpha(1-S(34.11,34.6));spark(cx,to,59,'#fffb9c');restore()
 }
 earth(cx,bottom,orbit);
 if(t>33.91&&t<34.89){
  let z=S(33.91,34.89);
  save();alpha(1-z);arc(cx,bottom,orbit+71*z,0,tau,'#ffeb69',11);restore()
 }
 restore();
 let d=windowed(23.36,23.86,28.94,29.38);
 if(d>0){
  save();alpha(d);
  line(579,from,579,to,'#8ea8ea',4);line(579,from,624,from,'#8ea8ea',4);line(579,to,624,to,'#8ea8ea',4);
  for(let i=1;i<10;i++)line(579,mix(from,to,i/10),i===5?610:594,mix(from,to,i/10),'#b8ccfc',4);
  let a=pop(24.16,.47);
  if(a>0){
   pos(758,733,0,a);
   text(0,-43,'150',109,'#ffe249',900,'#251952',7,231);
   text(0,50,'triệu km',54,'white',800,'#201050',5,259);restore()
  }
  restore()
 }
 const reveal=windowed(29.02,29.89,32.39,33.18);
 if(reveal>0){
  save();alpha(reveal);
  line(451,1088,625,951,'#a8fff1',6);dot(451,1088,13,'#70fff4');dot(451,1088,7,'#2275e7');
  restore();
  pos(mix(451,708,reveal),mix(1088,862,reveal),0,reveal);
  dot(0,0,242,'#a8fff1');dot(0,0,232,'#2576db');
  g.clip();g.scale(.63,.63);g.translate(-548,-928);
  seascape();pos(575,1158);let a=pose();shadow(a);cat(a);restore();restore()
 }
 let clockV=windowed(22.53,22.9,34.65,34.94);
 if(clockV>0)measureClock(744,261+reveal*52+S(32.89,33.44)*319,clockV*(1+.36*S(33,33.64)),elapsed);
 if(t>27.45&&t<29.21){
  let a=pop(27.45)*(1-S(28.89,29.21));
  if(a>0){pos(159,745,0,a);text(0,0,'½',105,'#ffef8b',800,'#1b114f',6);restore()}
 }
}
function space(){
 voidSky();
 if(t<17.35)closeSun();else if(t<22.52)followRay();else atlas()
 if(t>22.22&&t<22.77){
  // The camera backs away along the same ray. Two foreground rocks sweep out.
  let z=S(22.22,22.77);
  for(let i=0;i<2;i++){
   pos(i===0?0:1080,2121-z*2510,0,i===0?1:-1,1);
   path('M0-400L136-332L230-158L318-81L271 84L102 235L0 462Z','#2e2056');
   path('M0-400L136-332L230-158L65-239Z','#7254ac');restore()
  }
 }
}


const cues=[
 [.16,'Giả sử Mặt Trời vừa tắt.'],[2.08,''],[2.33,'Khoan đã!'],[3.35,''],
 [3.72,'Sao trên cát vẫn còn'],[4.93,'bóng của chú mèo này?'],[6.17,''],
 [6.76,'Nắng vẫn ấm trên má.'],[8.47,''],[8.97,'Thậm chí, nó còn phải'],[10.41,'nheo mắt vì chói.'],[11.59,''],
 [12.35,'Nhìn kỹ nhé.'],[13.45,''],[13.89,'Khi Mặt Trời tắt,'],[15.07,'tia sáng cuối cùng'],[16.05,'mới rời khỏi bề mặt của nó.'],[17.83,''],
 [18.44,'Chỉ trong một giây,'],[19.56,'ánh sáng đi được gần'],[20.61,''],
 [22.78,'Nhưng từ Mặt Trời'],[23.65,'đến Trái Đất xa tới'],[24.72,''],
 [27.17,'Tia sáng đã đi được'],[28.36,'nửa đường.'],[29.13,''],[29.57,'Còn ở dưới này,'],[30.66,'mèo vẫn thản nhiên'],[31.7,'uống nước dừa.'],[32.7,''],
 [33.27,'Sau khoảng'],[33.93,''],[35.15,'tia nắng cuối cùng'],[36.11,'chạm vào bãi cát.'],[37.29,''],
 [37.89,'Và rồi…'],[38.46,'Tối om!'],[39.5,''],
 [40.57,'Hóa ra,'],[41.36,'nắng trên má bạn'],[42.32,'là nắng của'],[42.93,'tám phút trước.'],[44.39,'']];
function paint(time){
 t=time;night=0;g.setTransform(1,0,0,1,0,0);g.lineJoin='round';g.lineCap='round';g.globalAlpha=1;
 if(t<12.16||t>=35.19)beach();else space();
 if(t>11.84&&t<12.49){
  save();alpha(windowed(11.84,12.13,12.18,12.49));
  rect(0,0,1080,1920,rad(540,876,1020,'#fffef0','#fff7a2','#ffc042'));restore()
 }
 if(t>34.84&&t<35.52){
  let u=S(34.84,35.52);
  for(let i=0;i<3;i++){
   let cy=4340-5480*u-540*i;
   cloud(469+82*i,cy,8.3+i*.45,['#96edff','#bbfbf7','#e9fffd'][i]);
   for(let j=0;j<7;j++)ellipse(j*220-100,cy-27,170,105+58*sin(j*7+i),['#96edff','#bbfbf7','#e9fffd'][i])
  }
 }
 let sub=cues.filter(c=>c[0]<=t).pop();
 if(sub&&sub[1])text(490,1476,sub[1],44,'white',700,'#201443',8,760)
}

BF.film({stage:{topbar:false,theme:{layers:[],customCss:'#vg-subs{display:none}'}},
 build(F,stage){
 for (let w of [700,800,900]) document.fonts.load(w+' 70px "Be Vietnam Pro"','MẶT TRỜI');
 let c=document.createElement('canvas');c.width=1080;c.height=1920;c.style.cssText='display:block;width:100%;height:100%';
 stage.root.appendChild(c);g=c.getContext('2d',{alpha:false});
 window.paintBeach=paint;return {c}},
 frame(_,o,T){paint(T)}
});



})();
