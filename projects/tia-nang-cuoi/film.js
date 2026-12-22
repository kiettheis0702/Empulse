// Tia nắng cuối cùng · animation in global film time.

(() => {
'use strict';
let g,t,night;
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
  const y=1110+shore+i*26;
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
 shoreSun(713,555,145);
 for(let i=0;i<7;i++){
 let x=fract(rnd(i+72)+t*.013)*1840-375;let y=454+rnd(i+82)*337;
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
  let x=rnd(i+23)*1310-100+24*sin(t+i),y=849+rnd(134+i)*275+6*sin(i+t*1.4);
  ellipse(x,y,9+rnd(i+755)*54,2+rnd(i+419)*2,i%3?'#e0ffff73':'#033bb026')
 }
 for(let i=0;i<21;i++){
  let x=712+(rnd(58+i)-.5)*278,y=841+222*rnd(i+66);
  ellipse(x,y,25+20*sin(t*3+i*5),3,night>.6?'#59f6ff99':'#fff7ab9b');
  if(i%3===0)spark(x,y,8+6*sin(t*4+i),'#fdffdd')
 }
 sand();palm(1177,1224,1.16,.09,true);palm(-65,1097,.9,-.14,true)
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
function kitty(){
 const jump=S(23.8,24.04)-S(24.04,24.5), sip=S(.3,.82)-S(1.67,2.1)+S(4.28,4.7)-S(5.36,5.74);
 const tilt=.08*sin(2.25*t)+.17*(S(2.63,3.01)-S(3.61,4.05))-.13*jump;
 const body=8*sin(t*2.7)-42*jump;
 const fur=rgb(0xff8b32,0xda684c),light=rgb(0xffc743,0xff9472),beige=rgb(0xfff6cb,0xffdecc), stripe=rgb(0xe95a29,0xa83a46),black='#251238';
 const pull=S(25.84,26.55), lift=S(25.22,25.8), glow=S(26.42,26.95);
 pos(492,1151+body,0,1,1+.018*sin(t*2.4));
 ellipse(0,161,353,54,'#aa2a563d');
 // Tail behind the swimming ring.
 pos(164,23,-.15+.18*sin(t*3.5));
 path('M0 24Q135 79 163-18C179-86 124-94 166-154',fur,72);
 path('M153 13Q163-5 164-31',stripe,72);path('M157-131L166-154',beige,72);restore();
 ellipse(0,15,296,116,'#ef3959');ellipse(0,5,255,65,'#8a1b44');
 ellipse(0,-53,159,173,fur);ellipse(0,-14,110,141,beige);
 // Head, muzzle, ears, stripes.
 let hy=-254+20*sip-13*jump;
 pos(-31*sip,hy,tilt-.08*sip);
 for(let k of [-1,1]){
  pos(0,0,(.07*sin(4*t+2*k)+jump*.19)*k,k,1);
  path('M70-117 Q135-208 172-195 Q199-185 191-37 L104-54Z',fur);
  path('M112-110 Q146-163 161-154 Q175-149 169-82Z','#ff6b70');restore()
 }
 path('M-211 25C-212-95-135-149 0-149C141-149 211-98 211 25C211 133 97 156 0 156C-96 156-211 127-211 25Z',vert(-151,143,light,fur,fur));
 save();g.clip(paths.get('M-211 25C-212-95-135-149 0-149C141-149 211-98 211 25C211 133 97 156 0 156C-96 156-211 127-211 25Z'));
 for(let i=-1;i<=1;i++)ellipse(i*52,-146,16,64-abs(i)*18,stripe,i*.14);
 for(let k of [-1,1]){ellipse(211*k,37,48,14,stripe,-k*.15);ellipse(202*k,79,44,13,stripe,-k*.16)}
 ellipse(0,160,178,101,beige);restore();
 const blink=1-.95*(S(26.71,26.8)-S(26.8,26.94)+S(27.88,27.95)-S(27.95,28.09));
 for(let k of [-1,1]){
   ellipse(k*123,81,27,13,'#f45457');
   pos(k*87,-2,0,1,blink);
   ellipse(0,0,46,55,'#fffdf1');let dx=12*sin(t*2.9)*glow;
   ellipse(dx,-6,34,43,black);dot(dx-8,-22,12,'white');dot(dx+15,8,5,'white');restore();
   for(let m=0;m<2;m++)line(k*168,64+m*26,k*240,53+m*54,black,5)
 }
 path('M-18 51Q0 44 18 51Q10 70 0 69Q-9 70-18 51',black);
 if(sip>.6 || (t>23.85&&t<26.7))ellipse(0,94,13+5*jump,16+13*jump,black);
 else if(t>=26.7){
  path('M-32 85 Q0 91 32 85 Q28 121 0 123 Q-28 121-32 85Z',black);
  ellipse(-2,110,17,8,'#ff5e79')
 }else{path('M-34 85Q-18 102 0 80Q17 102 33 85',black,7)}
 // Lenses follow the right paw down and out of the eye line.
 const gx=121*pull,gy=-9+176*pull-16*sin(pull*pi)+5*sin(t*2),gr=-.16*pull;

 if(lift>0){
 let px=186+gx-44*pull,py=gy+30-42*pull;
 let x=mix(163,px,lift),y=mix(268,py,lift);
 g.beginPath();g.moveTo(104,225);g.quadraticCurveTo(178,222,x,y);stroke(fur,76);pos(gx,gy,gr,1-.19*pull);goggles();restore();ellipse(x,y,42,48,beige);
 for(let k=0;k<2;k++)line(x+5+k*13,y-32,x+9+k*13,y-18,'#db8b73',4)
 }else{pos(gx,gy,gr,1-.19*pull);goggles();restore()}
 restore();
 // Ring in front of belly, with perspective-safe bands.
 path('M-296 16C-281 143 291 143 296 16L296 51C273 199-271 199-296 51Z','#c91b59');
 path('M-294-4C-252 80 243 80 294-4Q336 102 144 132Q0 161-144 132Q-332 100-294-4Z',vert(0,130,rgb(0xff7771,0xff8da2),rgb(0xfa3a56,0xb13c71)));
 for(let side of [-1,1]){pos(0,0,0,side,1);path('M91 54Q120 99 97 139L178 126Q221 79 164 44Z',beige);restore()}
 if(lift<1){save();alpha(1-lift);ellipse(148,16,48,51,beige,.56);restore()}
 // Fresh coconut and a flexible straw ending at the muzzle.
 let cx=-206+31*sip, cy=-12-15*sip;
 g.beginPath();g.moveTo(cx,cy-39);g.lineTo(cx+24,cy-106);g.lineTo(cx+77,cy-124);
 g.lineTo(mix(cx+87,-31-93*sin(tilt-.08*sip),sip),mix(cy-116,hy+95,sip));stroke('#de2857',17);stroke('#ffb8b0',6);
 pos(cx,cy,-.1-.12*sip);
 path('M-75-47Q-109 73 0 89Q98 81 75-47Z',vert(-40,87,'#b9ed3c','#40bf66','#117083'));
 ellipse(0,-48,75,24,'#fff7c6');ellipse(0,-48,53,14,'#88c66a');
 ellipse(-47,-2,15,23,'#ebff7b',.3);
 line(-29,-54,-69,-145,'#bb4162',5);
 path('M-145-113L-72-160L8-132L-37-119L-82-127L-116-109Z','#f93875');
 path('M-72-160L-37-119L-82-127Z','#ffc3b2');restore();
 ellipse(cx+78,cy+37,42,43,beige,.3);restore()
}
function crab(){
 pos(231+70*cos(t*2),1578+8*sin(t*7)-55*sin(pi*S(26.85,27.38)),.08*sin(5*t),.84);
 ellipse(0,53,98,10,'#77245c5c');
 for(let k of [-1,1]){
  pos(0,0,0,k,1);
  for(let j=0;j<3;j++)line(42,19,65+21*j,49+9*sin(j+t*11),'#df375e',13);
  line(41,3,94,-22,'#e23d4d',14);pos(92,-28,.32*sin(t*5));
  path('M0 22Q-35 13-24-30L-1-6L20-37Q52-3 0 22Z','#ff6655');restore();
  line(23,4,28,-35,'#e43b54',12);dot(28,-35,17,'white');dot(30,-40,9,'#170d38');restore()
 }
 ellipse(0,9,68,36,'#fd5051');arc(0,5,10,.3,pi-.3,'#501746',4);restore()
}
function beach(){
 night=S(23.76,24.06);let z=1+.06*S(0,3.5)+.16*S(3.85,4.7)-.22*S(5.61,6.3)+.29*S(24.82,26.96);
 let fly=t<10?S(7.80,8.46):0, liftCam=1-S(22.72,23.35);
 if(t>22)z+=.29*liftCam;
 z*=1+fly*6;
 pos(mix(713,540,fly)+182*(z-1-6*fly),mix(555,824,fly)-675*(z-1-6*fly),0,z);g.translate(-713,-555);
 seascape();kitty();crab();
 for(let k of [-1,1]){
 pos(k==1?0:1080,1855,.04*sin(t*2+k),k,1);
 for(let i=0;i<5;i++)leaf(-96,10+47*i,.72+i*.105,-1.07+.27*i+.04*cos(i+t*1.7),[rgb(0x09947d,0x0b1443),rgb(0x086584,0x131044),rgb(0x15b68e,0x212258),rgb(0x044069,0x101138),rgb(0x0c284f,0x070b28)][i]);restore()
 }
 restore();
 if(t<3.6){
 let k=S(3.1,3.55);pos(506,278-238*k,-.05,1+.028*sin(t*3));alpha(1-k);
 text(0,-46,'MẶT TRỜI',100,'#fff',900,'#142960',26,795);
 text(1,77,'TẮT PHỤT?',128,'#ffe441',900,'#142960',30,820);
 restore()
 }
 if(t>5.84&&t<7.73){
 let a=pop(5.84)*(1-S(7.34,7.73));pos(488,337,0,a);
 dial(-184,0,81,S(5.91,7.28),true);
 text(87,0,'8 phút',109,'#fff',900,'#0d3960',20,390);restore()
 }
 if(t>24.1){
 for(let i=0;i<35;i++){
 let x=rnd(i+521)*1120+36*sin(t*1.6+i),y=1190+rnd(i+76)*750-23*(t-24)+36*sin(i+t);
 let r=(.56+.44*sin(i*9+t*3))*S(24.2,25.08);
 dot(x,y,r*31,rad(x,y,32,'#eaff8485','#a5ff6900'));dot(x,y,r*6,'#d2ff76')
 }}
}


function stars(n=320,bottom=1920,k=1){
 for(let i=0;i<n;i++){
  let w=rnd(i+34)*k, x=rnd(783+i)*1120,y=rnd(i+924)*bottom;
  let r=(.8+2.3*w)*(.8+.42*sin(t*3.5+i));
  if(i%11==0)spark(x,y,r*3.4,i%2?'#ffa5ee':'#befff5');else dot(x,y,r,i%4?'#cbdbfead':'#68f6ff84')
 }
}
function dial(x,y,r,p,bright){
 pos(x,y,0,r/100);dot(0,0,107,bright?'#183678':'#4634a8');dot(0,0,94,'#fff8cc');
 arc(0,0,77,-pi/2,-pi/2+tau*p,'#ff8f29',20);
 for(let k=0;k<12;k++){pos(0,0,k*pi/6);line(0,-86,0,-75,'#242657',4);restore()}
 pos(0,0,tau*p);line(0,14,0,-64,'#242657',10);restore();dot(0,0,12,'#ff5b44');restore()
}
const cues=[
 [.17,'Nếu Mặt Trời'],[1,'bỗng tắt phụt,'],[1.89,'bãi biển này'],[2.51,'có tối ngay không?'],[3.55,''],
 [4,'Chẳng có gì'],[4.61,'thay đổi cả.'],[5.52,''],[5.92,'Ít nhất là trong'],[6.9,'tám phút đầu tiên.'],[7.82,''],
 [8.6,'Vì ngay lúc Mặt Trời'],[9.6,'ngừng phát sáng,'],[10.54,'những tia nắng'],[11.18,'cuối cùng'],[11.78,'vẫn đang trên đường'],[12.46,'đến Trái Đất.'],[13.22,''],
 [13.74,'Ánh sáng đi gần'],[14.61,'300.000 km mỗi giây.'],[16.52,''],[16.84,'Nhưng quãng đường này'],[17.77,'dài tới'],[18.2,'150 triệu km.'],[20.01,''],
 [20.55,'Vậy nên,'],[21.3,'phải mất khoảng'],[21.91,'8 phút 20 giây,'],[22.7,''],[23.18,'bãi biển mới tối om.'],[24.57,''],
 [25.09,'Giờ thì,'],[25.89,'bỏ kính râm ra được rồi.'],[27.61,'']];
function paint(time){
 t=time;g.setTransform(1,0,0,1,0,0);g.lineJoin='round';g.lineCap='round';g.globalAlpha=1;night=0;
 if(t<8.39||t>=23.02)beach();else space();
 if(t>8.19&&t<8.61){save();alpha(S(8.19,8.39)*(1-S(8.39,8.61)));rect(0,0,1080,1920,vert(0,1920,'#fff8b2','#ffe853','#ffcd34'));restore()}
 if(t>22.73&&t<23.30){
  let u=S(22.73,23.30);
  for(let i=0;i<3;i++){
   let cy=4270-5410*u-540*i;
   cloud(469+82*i,cy,8.3+i*.45,['#96edff','#bbfbf7','#e9fffd'][i]);
   for(let j=0;j<7;j++)ellipse(j*220-100,cy-27,170,105+58*sin(j*7+i),['#96edff','#bbfbf7','#e9fffd'][i])
  }
 }
 let sub=cues.filter(c=>c[0]<=t).pop();
 const moveSub=t>=11.78&&t<12.46;
 if(sub&&sub[1])text(moveSub?323:492,moveSub?1494:1449,sub[1],45,'white',700,'#201443',9,754)
}
BF.film({stage:{topbar:false,theme:{layers:[],customCss:'#vg-subs{display:none}'}},
 build(F,stage){
 for (let w of [700,800,900]) document.fonts.load(w+' 70px "Be Vietnam Pro"','MẶT TRỜI');
 let c=document.createElement('canvas');c.width=1080;c.height=1920;c.style.cssText='display:block;width:100%;height:100%';
 stage.root.appendChild(c);g=c.getContext('2d',{alpha:false});
 window.paintBeach=paint;return {c}},
 frame(_,o,T){paint(T)}
});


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
  dot(0,0,737,rad(0,0,737,'#fff780','#ff91168a','#ff3b461c','#ff164400'));
  for(let i=0;i<44;i++){
   pos(0,0,i*tau/44+t*.06);let h=315+47*rnd(i)+21*sin(i+t*3);
   g.beginPath();g.moveTo(-42,-286);g.quadraticCurveTo(-14,-316,3,-h);g.quadraticCurveTo(2,-319,54,-287);fill(i%4?'#ff8c20a9':'#ffc03a96');restore();
  }
  for(let i=0;i<6;i++){
   pos(0,0,t*.12+i*1.1);g.beginPath();g.moveTo(20,-297);g.bezierCurveTo(55,-410-42*sin(t*4+i),-152,-447,-118,-252);stroke('#ff9247',11);stroke('#fff687',4);restore()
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
function earth(x,y,r){
 pos(x,y,-.225,r/240);
 dot(0,0,338,rad(0,0,338,'#5efafc','#0581ef47','#00aafe00'));
 dot(0,0,253,'#3cbcfa42');dot(0,0,242,'#3ceefd');
 save();dot(0,0,237,vert(-243,236,'#50f9ff','#047eed','#11239c'));g.clip();
 const green=vert(-180,227,'#83eb71','#20c990','#0f8a91');
 for(let j=-1;j<=1;j++){
  let dx=fract((t-11)*.038)*650+j*650;
  pos(dx,-11);
  path('M-351-153L-289-199L-183-190L-136-143L-123-99L-163-66L-112-17L-90-10L-72 6L-111 25L-126-8L-153-4L-215-64L-286-105L-343-105Z M-112 30L-40 30L10 63L-27 129L-48 140L-83 199L-82 134L-112 92L-145 67Z M17-89L41-105L38-149L69-129L106-156L129-151L132-169L179-171L208-159L276-176L326-108L268-72L225-66L217-2L178 15L161-4L145-16L114 13L94-16L61-6L50-44L18-53Z M17-48L64-44L83-5L118 7L91 50L80 95L64 110L32 72L32 33L-6 15L-15-14Z M212 65L229 46L256 65L268 61L290 110L275 120L249 101L189 113L177 95Z M-158-202L-94-224L-39-198L-98-168Z',green);
  for(let i=0;i<7;i++)ellipse(161+32*sin(i*4),i*7+23,5+i,3,'#45e683',.6);
  restore()
 }
 for(let i=0;i<15;i++){
 let px=(fract(i*.437+.064*t)-.5)*680,py=rnd(i+701)*490-240;
 pos(px,py,0,.08+.16*rnd(i+41));cloud(0,0,.95,i%2?'#ebfaffbe':'#fbfbd488');restore()
 }
 path('M-260-195Q0-244 251-201L235-264H-248Z M-185 201Q-21 230 144 194V289H-192Z','#d5fdff');
 dot(0,0,240,rad(-109,-190,437,'#e7ffff1c','#69c9ff03','#09064b88'));
 path('M-241 11Q-190 173 72 116Q179 82 213-121L266-108L253 258L-240 251Z','#13044866');
 restore();arc(0,0,236,3.34,5.32,'#befdff',5);restore()
}
function photon(x,y,size,ang=0,mood=0){
 pos(x,y,ang,size/100);
 // The trailing wave and the moving point of light share one center.
 for(let i=0;i<5;i++){
  let yy=(i-2)*23;let left=-211-59*sin(t*7+i*6)-90*rnd(i);
  line(left,yy,-14,yy,grad(g.createLinearGradient(left,0,0,0),['#ff266300','#ff8d24ab','#ffef4c']),i===2?46:17)
 }
 dot(0,0,210,rad(0,0,210,'#ffdf25fa','#ff982857','#ffbe1900'));
 pos(0,0,.065*sin(t*5));
 const shape='M-11-110Q0-143 11-107Q24-33 80-18L103-11Q143 0 100 12Q24 32 12 107Q0 147-12 107Q-29 28-99 13Q-146 0-100-13Q-24-32-11-110Z';
 path(shape,'#ffad16',13);path(shape,vert(-79,87,'#fffaff','#ffec57','#ffbc0f'));
 if(mood){
  let b=1-.95*(S(14.85,14.92)-S(14.92,15.03));
  for(let d of [-1,1]){
   ellipse(10+22*d,-8,7,15*b,'#46155a');ellipse(7+d*32,14,9,4,'#ff844e')
  }
  path('M-1 8Q7 11 21 8Q11 38-1 8','#44103d')
 }
 restore();restore()
}
function rocks(i,u,front){
 let x=1440-u*1870,y=120+1650*rnd(i+351);
 if(!front && y>1350&&y<1540)y+=216;
 pos(x,y,u*3+i,(front?1.2:.32)*(.8+rnd(i*5+7)*.7));
 path('M-97-6L-65-78L6-94L83-61L103 19L52 69L-28 86L-85 41Z',front?'#131143':'#46298b');
 path('M-97-6L-65-78L6-94L83-61L12-38L-24 1Z',front?'#75489f':'#9e4dd6');
 path('M-97-6L-24 1L-28 86L-85 41Z',front?'#432073':'#6635a7');
 ellipse(5,-59,22,10,'#18063d54',-.34);ellipse(-52,16,11,20,'#14052b66',-.4);restore()
}
function chase(){
 let zoom=S(13.26,13.76), start=13.25;
 for(let i=0;i<97;i++){
 let q=fract(t*(.35+rnd(i+61)*.78)+rnd(i+336)),x=1340-1700*q,y=rnd(i+949)*2100-90;
 line(x,y,x+40+137*rnd(i+215),y-9,rnd(i+13)>.35?'#646afd80':'#ed72e557',i%8==0?7:3)
 }
 for(let i=0;i<11;i++)rocks(i,fract(rnd(39+i)+t*.445),false)
 let hx=405+88*sin(t*3.1)+119*zoom,hy=923+121*sin(t*3.2);
 photon(hx,hy,148+21*sin(t*4),-.17+.1*sin(t*4),1);
 for(let i=0;i<20;i++)spark(hx-179-rnd(i+335)*420,hy+140*(rnd(i+65)-.5)+26*sin(t*9+i),3+12*rnd(i),i%2?'#fffac1':'#ffcd23');
 for(let i=0;i<4;i++){
  let x=fract(t*.94+i*.347);pos(0,i%2?1780:52);g.translate(0,-120-1650*rnd(i+351));rocks(i,x,true);restore()
 }
 let v=pop(14.04,.49)*(1-S(16.26,16.68));if(v>0){
 pos(502,423+(1-v)*115,0,v);
 text(0,-30,'≈ 300.000',127,'#ffde49',900,'#1e1146',21,784);text(0,105,'km/giây',76,'#fdffff',800,'#1e1146',16);restore()
 }
}


function solar(){
 let a=S(9.72,10.12),p=S(9.75,12.75),r=mix(635,181,S(8.36,9.11)*.39+.61*p);
 let x=mix(540,240,p),y=mix(824,422,p);
 starSurface(x,y,r,1-a);
 const xe=686,ye=1168;
 let xf=mix(1962,xe,p),yf=mix(3348,ye,p);
 const dir=Math.atan2(yf-y,xf-x);
 let pass=run(9.7,15.1);
 for(let j=0;j<3;j++){
  let offset=42*(j-1);
  pos(x,y,dir);
  let dist=Math.hypot(xf-x,yf-y);
  for(let i=0;i<12;i++){
   let z=pass+i*.125+.035*(j%2);
   if(t<9.7)z=(t-9.7)/5.4+i*.125+.035*(j%2);
   let u=mix(r,dist-131,z);
   if(z<0||z>1)continue;
   let rr=9+5*rnd(i+214)+10*(1-p);
   line(u-69,offset,u,offset,'#ffa5296e',10);dot(u,offset,rr,'#ffed55');dot(u-2,offset-2,rr*.55,'#fffcc8')
  }
  restore()
 }
 earth(xf,yf,220);
 let u=mix(r+11,Math.hypot(xf-x,yf-y)-180,pass);
 if(t>9.74){
 let bx=x+cos(dir)*u,by=y+sin(dir)*u;
 let zoom=S(13.02,13.42);
 photon(bx,by,47+25*sin(pi*S(10.23,11.55))+zoom*760,dir*(1-zoom));
 if(t>10.52&&t<12.73){
  let v=pop(10.82)*(1-S(12.25,12.73));
  pos(685,244,0,v);
  line(187,45,(bx-685)*.88,(by-244)*.88,'#ffee96',5);
  dot((bx-685)*.88,(by-244)*.88,8,'#fff8ab');
  text(0,0,'Tia cuối cùng',49,'#fff893',800,'#180f48',11,425);restore()
 }
 }
}
function overview(){
 let v=S(16.6,17.26),p=clamp((t-16.6)/5.56),z=S(22.70,23.11),cx=365;
 pos(mix(cx,540,z),mix(1154,940,z),0,1+6*z);g.translate(-cx,-1154);
 let top=341,bottom=1154,r=171;
 starSurface(cx,top,r,0);
 let dist=S(17.05,17.5)*(1-S(20.43,20.83));
 if(dist>0){
  save();alpha(dist);
  line(720,top,720,543,'#cbb6ffad',4);line(720,893,720,bottom,'#cbb6ffad',4);
  for(let a=0;a<=10;a++){let y=mix(top,bottom,a/10);if(y>543&&y<893)continue;line(720,y,720+(a%5===0?48:21),y,'#d1b6ff',5)}
  for(let y of [top,bottom]){line(578,y,720,y,'#fef6fa89',3);dot(720,y,10,'white')}
  restore()
 }
 let u=mix(top+165,bottom-168,p),vline=bottom-178-u;
 if(vline>0){
  line(cx,u,cx,bottom-168,'#ff9e293d',32);
  for(let i=0;i<8;i++){
   let q=u+(i+1)*66;
   if(q>bottom-170)continue;
   line(cx,q-51,cx,q,'#ffac2287',14);dot(cx,q,10,'#fdf799')
  }
 }
 earth(cx,bottom,182);
 if(t<22.43)photon(cx,u,48*(1-S(22.12,22.43)),pi/2); if(t>22.12&&t<22.51){save();alpha(1-S(22.15,22.5));arc(cx,bottom,184+53*S(22.12,22.50),0,tau,'#fff9a0',7);restore()}
 let k=pop(17.45,.53)*(1-S(20.29,20.69));
 if(k>0){
  pos(730,723,0,k);text(0,-70,'150',126,'#ffdf47',900,'#26104b',15,376);
  text(0,72,'triệu km',69,'white',800,'#26104b',13,382);restore()
 }
 if(t>20.43){
  save();alpha(S(20.43,20.76)*(1-S(22.52,22.7)));
  let count=p,n=Math.round(500*count);
  dial(737,576,129,count,false);
  text(726,817,String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),114,'#ffda48',900,'#170e4c',18,415);
  text(730,926,'phút    giây',48,'white',700,'#191143',9);restore()
 }
 restore()
}
function space(){
 save();voidSky();
 if(t<13.36)solar();
 else if(t<16.7)chase();
 else overview();
 let flare=S(13.17,13.36)*(1-S(13.36,13.64))+.62*S(16.54,16.7)*(1-S(16.7,16.97));
 if(flare>0){save();alpha(flare);rect(0,0,1080,1920,rad(585,822,1365,'#fffec9','#ffb22f','#fa2198'));restore()}
 restore()
}
})();
