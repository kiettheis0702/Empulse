// Năm sau, vẫn quán này nhé? A 16:9 animated short. All art is procedural.
(()=>{
'use strict';
let g,t=0,end,scenes,mark,dim=0;
const W=1920,H=1080,PI=Math.PI,T=PI*2,{cos,sin,abs,pow,sqrt}=Math;
const clamp=x=>Math.min(1,Math.max(0,x)), lerp=(a,b,k)=>a+(b-a)*k;
const frac=x=>x-Math.floor(x), rand=i=>frac(41274.9783*sin(i*32.23423+3.86));
const E=x=>(x=clamp(x),x*x*(3-2*x)), S=(a,b,x=t)=>E((x-a)/(b-a)), K=(a,b,c,d,x=t)=>S(a,b,x)-S(c,d,x);
const ease=x=>{let q=clamp(x)-1;return 1+2.42*q*q*q+1.42*q*q},pop=(st,len=.42)=>ease((t-st)/len);
const rel=id=>t-scenes[id].start, A=id=>scenes[id].start;
const save=()=>g.save(), done=()=>g.restore(),fade=a=>g.globalAlpha*=clamp(a);
function at(x,y,r=0,s=1,v=s){save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,v)}
function camera(x,y,k,r=0){at(960,540,r,k);g.translate(-x,-y)}
function color(a,b,k){return 'rgb('+[16,8,0].map(i=>Math.round(lerp(a>>i&255,b>>i&255,k))).join(',')+')'}
function gradient(p,c){c.forEach((s,i)=>p.addColorStop(i/(c.length-1),s));return p}
const V=(y,to,...c)=>gradient(g.createLinearGradient(0,y,0,to),c),X=(x,to,...c)=>gradient(g.createLinearGradient(x,0,to,0),c);
const glow=(x,y,r,...c)=>dot(x,y,r,gradient(g.createRadialGradient(x,y,0,x,y,r),c));
function fill(c){g.fillStyle=c;g.fill()}
function pen(c,w=3){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function box(x,y,w,h,c,r=0){g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}}
function circle(x,y,r){g.beginPath();g.arc(x,y,r,0,T)}
function dot(x,y,r,c){circle(x,y,r);fill(c)}
function oval(x,y,a,b,c,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,T);fill(c)}
function arc(x,y,r,a,b,c,w=4){g.beginPath();g.arc(x,y,r,a,b);pen(c,w)}
function line(x,y,u,v,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);pen(c,w)}
function curve(x,y,i,j,u,v,c,w){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(i,j,u,v);pen(c,w)}
const lib=new Map();
function shape(s){if(!lib.has(s))lib.set(s,new Path2D(s));return lib.get(s)}
function path(s,c,w=0){if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(shape(s))}else{g.fillStyle=c;g.fill(shape(s))}}
function word(x,y,s,fs,c='#fff',weight=800,alignment='center',max=1700){
 g.fillStyle=c;g.font=weight+' '+fs+'px "Be Vietnam Pro"';g.textBaseline='middle';g.textAlign=alignment;
 g.fillText(s,x,y,max)
}
function star(x,y,r,c,a=0){at(x,y,a,r/10);path('M0-14Q1-2 10 0Q2 2 0 14Q-1 2-10 0Q-1-1 0-14',c);done()}
function bokeh(n,w,h,r,c,speed=1){
 for(let i=0;i<n;i++){
 let x=rand(48+i)*w,y=frac(rand(i+221)-speed*t*(i%4+1)*.009)*h;
 oval(x+17*sin(t*1.2+i),y,r*(.27+.7*rand(i)),r*(.27+.7*rand(i)),c)
 }}
const ink='#201138',ruby='#f32b64',amber='#ffcd53',turq='#24d9bb',cream='#ffefc0';
function flare(x,y,s){
 at(x,y,0,s);
 glow(0,-20,180,'#fff8ae8f','#ff981836','#ff531300');
 at(0,0,.08*sin(t*12)+.04*sin(t*7),.96+.06*sin(t*11),.99+.04*cos(t*10));
 path('M0 1C-49 0-19-53 8-81Q4-60 18-38C29-21 24 0 0 1',V(-78,0,'#fc5c23','#ffb327','#fff571'));
 path('M0 0Q-26-3 0-42Q27-1 0 0','#fffdd5');done();done()
}
function ribbon(x,y,s,r=0){
 at(x,y,r,s);
 path('M-58 96C-26 56 57-38 29-78Q-1-107-31-77C-54-52-9 17 61 95','#ad1b5a',29);
 path('M-55 92C-22 51 59-38 29-78Q-1-107-31-77C-54-52-9 17 61 95','#ff345b',23);
 path('M-34 65L17-10','#ff485a',23);done()
}
function foliage(x,y,r,s,dark='#13163c',lit='#12666f'){
 at(x,y,r,s);
 for(let j=0;j<11;j++){
 let an=-1.39+j*.275+.062*sin(t*1.47+j);at(0,0,an,.62+.62*rand(217+j));
 path('M0 0Q-138-119 8-271Q74-194 62-121L23-93L58-97Q45-14 0 0',j%3===0?lit:dark);
 path('M0-7Q0-140 8-256Q46-117 0-7','#779deb1f');done()
 }done()
}
function arm(x,y,u,v,bend,shirt,skin,size=50){
 const mx=(x+u)*.5,my=(y+v)*.5+bend;
 curve(x,y,mx,my,u,v,shirt,size);
 const a=.82,b=1-a;
 line(x*b*b+2*a*b*mx+a*a*u,y*b*b+2*a*b*my+a*a*v,u,v,skin,size*.72)
}
function hand(x,y,angle,s,skin){
 at(x,y,angle,s);
 oval(0,0,29,24,skin);box(-15,-21,53,25,skin,12);
 oval(0,-16,22,11,skin,-.65);done()
}


// Character space: origin at cheekbones. Positive x points towards the other actor.
const palettes=[
 ['#ffab6f','#d75d46','#241442','#60235f','#17c4ab','#127284','#f94169'],
 ['#bb644c','#823e41','#1c123b','#483169','#fe953d','#c43f5f','#ffd257'],
 ['#ffc283','#c65e48','#451742','#962f72','#a896ff','#544297','#11d1ac'],
 ['#90504f','#703447','#24123f','#413581','#f35479','#a8205d','#3fe5d7'],
 ['#f98366','#bf4146','#2f1b55','#5d3594','#39adfa','#2341ac','#ffbd43']
];
function person(i,x,y,sc,side,opt={}){
 const [skin,shade,hair,light,top,deep,accent]=palettes[i];
 const o={lean:0,turn:.65,nod:.02,eyes:0,smile:.86,talk:0,down:0,brow:0,breath:sin(t*2.51+i)*4,coat:false,...opt};
 const band=i===0, specs=i===1||i===3;
 at(x,y,0,sc*side,sc);
 // Ribcage is planted, head leads the shoulder and neck.
 at(0,363,o.lean);
 const breathe=o.breath;
 if(i===0||i===2){
   at(-118,-325,.07*sin(t*2.2)-o.nod*.35);
   path('M-23-76C-154-63-52 14-145 83C-209 142-81 197 9 104L97-59Z',hair);
   path('M-43-59C-102-36-80 54-129 76C-72 53-44 27-43-59',light);done()
 }
 path('M-183 110L-167-140Q-159-239-51-254H55Q151-239 167-155L189 110Z',V(-258,52,o.coat?'#fff4dc':top,o.coat?'#91e9ed':deep));
 if(!o.coat){
 path('M-183 86L-156-150Q-134-212-92-211Q-146-91-67 74Z','#4c176032');
 path('M142-157L171-117L193 82L104 78Z','#3e00522c');
 if(i==1){path('M-66-251L6-89L67-251Z','#752364');path('M-64-241L-9-128L-61-153L-98-201Z','#ffcc64');path('M54-243L8-125L56-153L88-198Z','#ffcb4e');line(2,-85,9,67,'#f66c3a',5)}
 }else{
 path('M-57-241L0-32L69-244Z','#0e988f');
 path('M-160-111L-95-237L-40-250L1-31L-75-113L-58-136Z','#f8fbfd');
 path('M81-220L133-137L72-123L84-100L6-28L56-232Z','#fff');
 box(64,-87,72,78,'#77ccd5',9);line(87,-62,87,-113,'#2046a8',9);box(82,-91,60,44,'#fff',7);dot(94,-70,8,turq)
 }
 box(-45,-355,97,147,shade,39);
 if(band){
  at(0,-220,.04*sin(2*t));
  path('M-108-22L-90-51Q-6-9 95-49L126-8Q59 30 5 74Q-29 25-108-22',ruby);
  path('M-80-32Q-118-12-174 1Q-125 47-58 3L-64-31','#ff655e');
  path('M-65 1Q-12 27 52 1L6 52Z','#c21251');
  dot(-68,-11,19,'#ffba44');done()
 }
 at(6,-362+breathe,o.nod);
 const xx=o.turn*49;const yy=o.down*14;
 if(i===0){
  at(-91,-130,-o.nod*.6+.04*sin(3*t));dot(0,0,82,hair);arc(-2,0,65,3.65,5.24,light,17);
  path('M-48 43Q11 66 68-5L72 31Q9 88-45 70Z','#ff4469');done()
 }
 if(i===1)for(let j=0;j<8;j++)dot(127*cos(j*.48-3.22),-55+91*sin(j*.48-3.22),50+12*sin(j*83)**2,hair);
 if(i===2){box(-159,-176,305,249,hair,95);path('M-164-20Q-215 73-149 136L-89 84Z',hair)}
 oval(-4,-20,159,155,hair);
 dot(-126,27,42,skin);dot(-129,33,21,shade);
 oval(0,12,143,128,skin);oval(6,34,137,110,skin);
 if(i===0||i===3){dot(-137,60,15,'#ffdb67');dot(-141,55,5,'#fff4c5')}
 save();oval(2,7,146,137,skin);g.clip();
 path('M-158-95Q-75 21-137 95L-173 91Z',shade);
 if(i===0||i===2||i===4){
  path('M-169 44Q-72 19-53-79Q66-25 176-70L189-181L-182-168Z',hair);
  path('M-135-45Q-123-103-58-109Q-106-77-135-45',light);
 }else{
  path('M-180 20L-112-10Q-78-87-44-81Q97-44 160-78L159-171L-187-162Z',hair)
 }
 done();
 if(i===1)for(let n=0;n<5;n++)dot(-118+n*52,-106-20*sin(n*.67),43,hair);
 if(i===4){box(-156,-134,302,77,'#ffca37',24);path('M-96-75L199-100Q220-81 196-78L-82-54Z','#e87341')}
 if(i!==1)arc(-4,-26,143,3.86,4.65,light,15);
 {
 at(xx,yy,0,1-.08*abs(o.turn),1);
 let shut=Math.max(o.eyes,...[.61,3.26,5.83,8.5,11.83,15.7,19,21.2,25.43,28.7,31.71,35.24,40.4,44.35,48.28,52.74,55.35,58.2,63.8,68.26,71.9,74.2].map(b=>K(b+.16*i,b+.076+.16*i,b+.101+.16*i,b+.197+.16*i)));
 for(let d of [-1,1]){
  const ex=54*d,ey=12+o.down*8;
  oval(ex*1.13,ey+39,21,10,i===1?'#a54247':'#fc6962',d*.16);
  if(shut>.73)curve(ex-17,ey+3,ex,ey-15*o.smile,ex+17,ey+3,ink,8);
  else{
    at(ex,ey,0,1,1-shut);
    oval(1,0,20,25,ink);
    dot(7,-9,6,'#fff');dot(-4,7,2.7,'#ffcea3');done()
  }
  curve(ex-19,ey-41-o.brow*10-d*o.brow*3,ex,ey-51-o.brow*10,ex+17,ey-41-o.brow*10+d*o.brow*5,hair,8);
  if(specs){dot(ex,ey,40,'#95fffc25');arc(ex,ey,41,0,T,ink,7);arc(ex,ey,34,3.68,4.48,'#ffefd4ae',4)}
 }
 if(specs){line(-12,10,12,10,ink,7);line(-95,2,-165-xx,0,ink,7)}
 path('M11 32Q33 49 6 51Q-2 46 11 32',shade);
 const talk=clamp(o.talk)*(.6+.4*sin(t*21.3));
 if(talk>.19){
  at(3,74,0,.92,.46+.7*talk);
  path('M-27-3Q1 2 27-4Q25 27 0 26Q-21 24-27-3',ink);oval(3,18,15,6,'#ff6779');done()
 } else curve(-22,74,1,74+o.smile*24,26,73,ink,7);
 done()}
 if(o.coat)ribbon(-89,220,.32,.13);
 done();done();done()
}
function chair(x,y,s){
 at(x,y,0,s);
 box(-229,-336,458,477,'#341d54',95);
 box(-209,-316,418,438,V(-316,143,'#ae4162','#731e58'),82);
 for(let j=-1;j<=1;j++)line(j*106,-281,j*106,15,'#ce5a63',12);
 done()
}
function drum(x,y,r,h,base,top,d=.32){
 box(x-r,y,2*r,h,base);oval(x,y+h,r,r*d,base);oval(x,y,r,r*d,top)
}
function cake(x,y,sc,lit,more=0){
 at(x,y,0,sc);
 oval(0,93,274,58,'#270e4755');drum(0,59,255,15,'#82427b','#fff6d6',.207);
 drum(0,-57,202,124,'#a62d58','#ffd097',.224);
 for(let j=0;j<2;j++){
  const y=-20+61*j;
  g.beginPath();g.moveTo(-202,y);g.bezierCurveTo(-202,y+63,202,y+63,202,y);pen('#ffb257',18)
 }
 drum(0,-72,205,30,'#ff6670','#ffdec1',.23);
 for(let i=0;i<13;i++){
  let a=(i+.5)*PI/13,xx=198*cos(a),yy=-64+42*sin(a);
  box(xx-14,yy,29,36+20*sin(i*91)**2,'#ff6670',14)
 }
 oval(0,-76,202,42,'#fff0c9');
 for(let i=0;i<9;i++){
  let a=i*T/9,xx=165*cos(a),yy=-83+34*sin(a);
  dot(xx,yy,21,'#fffbdb');dot(xx+7,yy-8,15,'#fff');dot(xx,yy-22,14,'#e32351');dot(xx-3,yy-29,4,'#ff9aaa');
 }
 for(let i of (more?[-1,1]:[0])){
  at(i*42,-175,i*.064);
  box(-13,0,26,104,'#13b6c7',8);
  for(let k=0;k<4;k++)line(-10,21+k*21,10,13+k*21,'#fffaca',6);
  line(0,0,0,-17,ink,5);
  if(lit>.01)flare(0,-13,lit);done()
 }
 done()
}


function blocks(y,layer,s,lapse=false){
 const pitch=[159,198,268][layer];
 let dr=(t-8)*[4,7,13][layer],fronts=[['#714290','#8c48a1','#9c4d9e'],['#402576','#51297e','#63368b'],['#181849','#29205b','#311f69']][layer];
 for(let j=-4;j<=20;j++){
  let seed=layer*467+j*13+27,wide=pitch*(.75+rand(seed)*.25),x=j*pitch-dr,yy=y-rand(seed+12)*[294,372,249][layer],fc=fronts[j*j%3];
  if(x>2360||x<-850)continue;
  box(x,yy,wide,1440,fc,8);
  box(x+wide*.77,yy+4,wide*.23,1440,'#190a474a',4);
  box(x+22,yy-23,wide*.39,24,fc,4);
  if(j%3==0){line(x+33,yy,x+33,yy-98,fc,5);dot(x+33,yy-98,5,'#f88463')}
  let cols=3+layer, gap=wide*.75/(cols+1);
  for(let row=0;row<11;row++){
   let wy=yy+26+row*44;
   if(wy>1200)break;
   for(let i=0;i<cols;i++){
    let wx=x+(i+.7)*gap, m=seed+713*row+17*i;
    let off=1;
    if(lapse)off=1-S(9.5+rand(m+49)*5,10+rand(m+49)*5);
    let bg=rand(m+89)<.25?'#29164a':(rand(m+57)<.44?'#fdb079':'#fff2b4');
    if(lapse&&rand(m+17)<.76)bg=color(0x211249,rand(m+101)<.5?0xff8a68:0xffe99b,off);
    box(wx,wy,gap*.56,19+layer*2,bg,2)
   }
  }
 }
}
function city(lost){
 const v=lost?S(7.1,16):0;
 box(-850,-760,3600,2520,V(-130,1000,color(0x30256b,0x0c0c30,v),color(0x8f3abe,0x431457,v),color(0xff7269,0xaf2852,v),color(0xffc264,0xef5d56,v)));
 for(let j=0;j<94;j++){
  let x=2072*rand(j+513), y=618*rand(j+16);
  if(j%8===0)star(x,y,3+3*sin(t*1.8+j),'#fff2a8');else dot(x,y,1+rand(j)*2,'#ffffff88')
 }
 glow(1174,391,426,'#ffa18682','#ff4b6600');dot(1174,391,146,V(220,531,'#ffec9a','#ff7a59'));
 for(let j=0;j<7;j++){
  let y=145+rand(j+233)*441, x=rand(j+56)*2207-231-(12+j)*t%400;
  box(x,y,216+rand(j+3)*418,18+rand(j+9)*42,'#ffadb437',30);
  box(x+114,y-14,119,22,'#ffbc9b29',12)
 }
 blocks(771,0,1,lost);
 blocks(901,1,1,lost);
 // Elevated railway and train crossing the windows.
 const ty=756;
 for(let j=-2;j<=10;j++)box(j*335,ty,28,280,'#2a1049');
 box(-160,ty,2500,27,'#29134d');
 at(frac(t*.061)*3400-930,ty);
 for(let i=0;i<4;i++){let x=i*215;box(x,-48,210,48,'#f27171',13);box(x,-48,210,12,'#ffb060',6);
 for(let j=0;j<7;j++)box(x+8+j*28,-34,20,17,'#ffeb9e',4)}
 done();
 blocks(1038,2,1,lost);
 box(-545,820,2800,427,V(820,1250,'#150f3300','#130b38'))
}
function mug(x,y,c,k,steam=1){
 at(x,y,0,k);
 oval(0,14,109,21,'#61134255');arc(72,-54,32,-1.88,1.77,c,15);
 path('M-72-88L69-88L68-40Q65 22 0 18Q-63 18-68-39Z',c);
 oval(0,-88,71,15,'#ffefa8');oval(0,-87,61,11,'#6e273b');arc(-23,-48,25,1.83,3.01,'#fff4c58c',8);
 for(let j=0;j<2;j++){
  const d=frac(t*.59+j*.45);
  save();fade(steam*sin(d*PI));at(-25+38*j,-120-90*d,.13*sin(t*4));
  path('M0 0Q-16-16 0-34Q13-53-2-69','#ffeed690',7);done();done()
 }
 done()
}
function cafe(final){
 let l=final?t-55.95:t, vanish=final?0:S(5.48,7.28),push=final?S(58.83,60.1):S(.36,1.67);
 const talk1=final?0:K(.2,.31,2.13,2.57);
 const talk2=final?K(56.33,56.45,57.53,57.83)+K(58.23,58.42,60.44,60.88):0;
 let zoom=final?1.27-.27*S(56.11,58.31):1+.28*(1-S(0,2.08))+.115*S(2.63,5.53)+1.43*vanish;
 let viewX=final?1211-251*S(56,58.2):960+10*sin(t*2.3),viewY=523+43*vanish;
 camera(viewX,viewY,zoom);
 city(false);
 for(let j=0;j<3;j++){let x=[83,1009,1818][j];box(x-10,0,22,880,'#271451');box(x+6,0,5,877,'#ff6597')}
 g.beginPath();g.moveTo(0,0);g.lineTo(570,0);g.lineTo(30,646);g.lineTo(0,646);fill('#a59dff22');
 box(0,690,1920,194,'#342057');
 for(let k=0;k<2;k++){
  let x=k*960;
  curve(x-60,9,x+463,310,x+993,8,'#210e42',6);
  for(let j=0;j<7;j++){
   let p=(j+.45)/7,y=13+577*p*(1-p),u=x+p*962;
   line(u,y-7,u,y+21,'#190e31',6);
   glow(u,y+36,91,'#ffbc5987','#ff451400');
   dot(u,y+35,17,'#fff6b6')
  }
 }
 // Broad overhead pool of light and two pendant lamps.
 for(let j of [0,1]){
  let x=j?1795:122;
  at(x,202,.045*sin(t+j));line(0,-360,0,0,ink,10);
  glow(0,132,298,'#ffa75164','#ff5a5100');dot(0,78,44,'#fff6b1');
  path('M-112 76Q-100-18 0-14Q95-18 112 76Z',V(0,85,'#762861','#ff655f'));done()
 }
 const mood=1-.73*vanish;
 chair(439,761,1);chair(1474,761,1);
 person(0,451,445,1.08,1,{lean:.105+.09*sin(l*2)+.12*push,eyes:final?K(59.77,60,61.31,61.88):K(3.9,4.22,4.46,4.96),nod:.07+.11*sin(l*2.7),smile:mood,talk:talk1,brow:talk1,down:push*.64});
 person(1,1468,455,1.09,-1,{lean:.12+.055*sin(l*1.7)+.12*push,nod:.14*sin(l*3.3)+.1*talk2,smile:mood,talk:talk2,brow:talk2,down:.52*push});
 // Arms approach over the table, then the plate changes hands.
 box(-677,783,3170,545,V(775,1100,'#d46966','#78256b','#391152'));
 for(let i=0;i<4;i++)line(-603,833+66*i,2480,833+66*i,'#52184b22',5);
 oval(955,872,626,104,'#ffaf6366');
 let px=final?1214-292*push:768+189*push;

 let left=final?K(58.6,59.01,60.2,60.95):K(0,.55,1.71,2.54);
 let right=final?K(56.6,57.36,60.2,61):K(1.9,2.55,3.79,4.24);
 for(let j=0;j<2;j++){
  let side=j?-1:1,col=j?'#f48a3b':'#15ad98',skin=j?'#bb644c':'#ffab6f';
  let k=j?right:left,base=j?1433:474;
  let xx=lerp(base+74*side,px-245*side,k);
  let yy=793+62*k;
  arm(base+58*side,667,xx,yy,62,col,skin,92);hand(xx,yy,-.32*side,1.4*side,skin);
  const u=final?K(58.19,58.6,59.0,59.51):K(1.0,1.52,2.44,3.02);
  let up=(j&&!final)||(!j&&final)?u:0;
  arm(base-108*side,672,base-(103-60*up)*side,764-157*up,90,col,skin,87);
  hand(base-(103-60*up)*side,764-157*up,-1.14*up,1.32*side,skin)
 }
 cake(px,784,1.04,1-S(6.84,7.4)*(1-Number(final)),final?1:0);
 mug(359,875,'#ffb82e',.91);mug(1590,879,'#18cebc',.9);
 if(final){
  let bill=pop(59.26,.48);
  at(1452-260*S(59.62,60.58),898,-.17+.34*S(59.63,60.48),bill);
  box(-101,-62,202,124,'#ffedd0',4);word(0,-30,'HÓA ĐƠN',21,'#632c5c');
  line(-78,-6,78,-6,'#a9797c',2);
  word(0,22,'1 × bánh kem',20,'#492459',600);done()
 }
 foliage(-20,1030,.38,1.44,'#240f43','#214968');foliage(1982,1028,-.52,1.6,'#221442','#155161');
 done();
 if(!final&&vanish>0){
   save();fade(vanish*.88);box(0,0,W,H,'#130e38');done();
   let k=S(5.78,7.23);
   flare(960,422,1.52*k);
 }
 if(final&&t>60.4){
  for(let j=0;j<59;j++){
   const q=frac(rand(j)*.35+(t-60.42)*(.38+.22*rand(j+324)));
   const x=1856*rand(j+553),y=q*1360-465;
   if(x>200&&x<1700&&y>243)continue;
   at(x,y,t*5+j);box(-9,-3,19,7,[amber,ruby,turq,cream][j%4],3);done()
  }
 }
}


function remembrance(){
 const z=S(7.28,10.75), shift=S(9.45,12.47);
 camera(960,540,1+.26*(1-z)+.048*shift);
 city(true);
 // Lighting dims in waves on the façades, not a chart of individual deaths.
 box(-100,-100,2250,1350,V(-30,905,'#100932e1','#1e1246c8','#17093836'));
 for(let i=0;i<142;i++){
  let x=frac(rand(i*81+9)+t*.023)*2068-100,y=frac(t*.57+rand(i+887))*1214-75;
  line(x,y,x-5,y+16+rand(i+72)*29,'#abaff524',2)
 }
 done();
 let k=1-S(7.18,10.84),size=lerp(.125,1.6,k*k), cy=lerp(899,423,k);
 at(960,cy,0,size);box(-583,-501,1166,965,'#1b103d',32);
 box(-475,-427,950,724,V(-395,380,'#271344','#922457','#e85660'),20);
 for(let i of [-1,1]){
  at(0,0,0,i,1);path('M461-422H189Q219-157 373-29L420 5Q262 122 305 296L474 295V-411Z','#53205a');done()
 }
 box(-484,210,968,98,'#4c224f');box(-472,204,944,21,'#ffac6b');
 drum(0,38,57,174,'#ffd3ae','#fff1aa');line(0,0,0,41,ink,6);flare(0,0,1.52);done();
 if(t<8.15){save();fade(1-S(7.17,8.15));box(0,0,W,H,'#150d37');flare(960,422,1.54);done()}
 if(t>10.4){
  let a=K(10.41,11.22,17.21,17.85);
  save();fade(a);
  word(960,179+(1-a)*52,'Từ đầu đại dịch đến hết năm 2024',48,'#ffc28f',600);
  let f=S(13.31,14.44);if(f>0){save();fade(f);
   word(960,378+(1-f)*56,'≈ 44 triệu người',130,'#ffedd3',900);
   done()}
  let b=S(15.26,16.1);
  save();fade(b);word(960,530+21*(1-b),'đã mất vì các bệnh liên quan đến AIDS',52,'#fef0f6',600);done();
  save();fade(S(13.45,13.92));word(960,624,'Ước tính toàn cầu của UNAIDS, 2025',34,'#ffffef',600);done();
  done()
 }
 // Track one warm light, among all the extinguished windows.
 let a=S(17.27,18.54);
 if(a>0){
  glow(960,879-330*a,65+a*1500,'#ffcf65','#ff7652aa','#ff486900');
  at(960,879-339*a,0,.11+14*pow(a,4));
  box(-86,-63,172,126,'#ffd196',4);done()
 }
}
function poster(x,y,r,k,txt,col='#ffe698'){
 at(x,y,r,k);box(-15,-5,30,396,'#703d56',8);box(-218,-101,436,202,'#422147',6);box(-219,-109,438,206,col,7);
 if(txt==='ribbon')ribbon(0,-6,.82,-.06);
 else{
  let words=txt.split('|');words.forEach((s,i)=>word(0,(i-.5)*68-6,s,54,ink,900,'center',388))
 }done()
}
function studio(){
 let u=S(18.54,20.7),v=S(20.58,22.51);
 camera(lerp(1001,940,u),lerp(723,544,u),lerp(1.7,1,u));
 box(-100,-100,2140,1350,V(0,1000,'#ec6373','#ffa67d','#fc9869'));
 for(let i=0;i<3;i++){
  at(243+i*680,318,i===1?-.04:.05);
  box(-201,-261,402,488,'#852353',5);box(-186,-245,372,457,'#ffb384',4);
  if(i===0){ribbon(0,-30,1.54,.18)}
  else if(i===2){
   for(let j=0;j<5;j++){dot(-116+52*j,22+67*sin(j*4),45,[turq,ruby,amber,'#65276c','#8554ca'][j]);box(-148+j*49,-159,25,97,'#7d3256',10)}
  }
  done()
 }
 box(-80,619,2147,301,'#501956');
 foliage(45,765,.33,1.4,'#182651','#117375');foliage(1829,717,-.13,1.2,'#132749','#176e6e');
 person(3,476,437,.96,1,{lean:.2,nod:.2*sin(t*3),down:1,smile:.04});
 person(2,1529,424,1.05,-1,{lean:.13+.08*sin(2*t),nod:-.14+.12*sin(t*3),down:.94,smile:.2});
 let lift=S(20.71,22.48);
 person(0,956,432-54*v,.93,1,{lean:.06,turn:-.44+.91*v,nod:.22-.35*v,down:.93-v,smile:-.45+.52*v,brow:-.54,talk:S(22.12,22.44)});
 box(-200,726,2340,536,V(722,1192,'#a74162','#632052'));
 at(364,816,.12,1);box(-283,-86,559,185,'#fff3c5',6);ribbon(-77,2,.78);line(12,-26,186,-26,'#ff3e5f',28);line(12,28,104,28,'#ff3e5f',28);done();
 let px=lerp(970,1029,lift),py=lerp(835,585,lift);
 for(let q of [-1,1])arm(964+q*103,613,px+q*246,py,73,'#0cac95','#ffa96d',74);
 at(px,py,-.06+.08*lift,1.17,.74+.40*lift);
 box(-235,-112,470,219,'#ffe35c',6);
 word(0,-37,'QUYỀN ĐƯỢC',48,ink,900);
 word(0,39,'ĐIỀU TRỊ',65,'#a01a51',900);
 done();
 for(let q of [-1,1])hand(px+q*265,py-4,0,1.2*q,'#ffab6f');
 let bx=408+83*sin(t*5);
 arm(472,633,bx,764,36,'#c22567','#90504f',72);
 line(bx-22,687,bx+25,829,'#1d2757',19);dot(bx+26,823,18,ruby);hand(bx,751,.2,1.13,'#90504f');
 arm(1394,634,1396,789,31,'#7a49cb','#fdba7c',71);
 mug(1710,853,'#2dccc4',1,0);
 for(let i=-1;i<=1;i++)line(1698+12*i,762,1728+53*i,628+42*i,['#7c254f','#ffec6d','#5826c2'][i+1],17);
 for(let i=0;i<5;i++)line(75+65*i,955+19*sin(i),160+i*71,969+24*cos(i),[turq,cream,ruby,amber,ink][i],15);
 done()
}
function rally(){
 let u=t-23,drift=S(23.08,25.95);
 box(0,0,W,H,V(0,H,'#251b6b','#9352bc','#ffc392'));
 dot(1122,354,351,V(-54,712,'#fff590','#ff9072'));
 at(-140*drift,26);blocks(681,0,1);done();
 for(let j=0;j<20;j++){
  let x=(j*154-212-210*drift),y=650-57*rand(j)+11*sin(t*5+j);
  dot(x,y,79,'#432276');box(x-99,y+61,207,450,'#452573',89)
 }
 for(let j=0;j<5;j++){
  let x=(j*502-24+24*sin(j))-270*drift;
  poster(x,354+57*sin(j*3+t*2),.17*sin(j*6+t),.86,j%2?'ribbon':'CÙNG|LÊN TIẾNG',j%2?'#fff1cb':'#60ecd4')
 }
 for(let i=0;i<6;i++){
   let x=i*408+48-211*drift,y=676+33*sin(t*5.6+i);
   person([2,1,3,4,1,2][i],x,y,1.07,i%2?-1:1,{nod:.12*sin(t*5+i),turn:.44,talk:.94,smile:0,brow:-.4});
 }
 let x=1054-190*drift,y=616+26*sin(t*5);
 person(0,x,y,1.24,1,{nod:-.07+.08*sin(4*t),turn:.16,smile:.10,talk:1,brow:.48});
 let yy=376-156*S(23.27,24.29)+19*sin(t*4);
 for(let k of [-1,1]){
  arm(x+145*k,y+195,x+223*k,yy+76,0,'#10b9a1','#fda871',90)
 }
 at(x,yy,-.04+.04*sin(u*4));
 box(-332,-139,664,283,'#301349',7);box(-332,-144,664,269,amber,7);
 word(0,-61,'QUYỀN ĐƯỢC',69,ink,900);word(0,40,'ĐIỀU TRỊ',94,'#a01a51',900);done();
 for(let k of [-1,1])hand(x+223*k,yy+110,-.5,1.46,'#ffab6f');
 let z=S(25.79,26.67);if(z>0)poster(2640-3380*z,667-.1*z,-.26,3.7,'ribbon','#fff4dc')
}


function capsule(x,y,r,s,c){
 at(x,y,r,s);
 box(-102,-41,204,88,'#22215755',44);box(-100,-46,200,85,'#f8f7fa',43);
 path('M0-46H-56C-113-46-113 39-56 39H0Z',c);
 path('M-89 17Q-62 34 6 25L6 36L-64 39Z','#22166c25');
 line(-55,-28,-14,-28,'#fff9dcaa',9);line(1,-41,1,34,'#493b9522',7);done()
}
function scope(x,y,k){
 at(x,y,0,k);
 box(-183,220,373,38,'#22144a',18);box(-172,193,344,41,'#268297',19);
 path('M120 199 Q238-24 66-104','#161550',91);path('M120 199Q211-25 60-107','#4588cf',57);
 line(-154,60,93,60,ink,30);line(-104,39,44,39,'#c0fffc',16);
 at(12,-154,.47);box(-35,-115,70,268,ink,20);box(-58,-33,116,126,'#feeff8',19);box(-50,-114,100,28,'#35c5d3',12);
 box(-56,63,112,37,'#45b4da',13);box(-43,124,86,25,'#313c89',8);done();
 dot(138,29,45,ink);dot(138,29,32,'#2bd6cb');dot(138,29,18,'#71eee3');done()
}
function meeting(){
 let p=S(26.21,29.22);
 camera(827+216*p,566,1.2-.2*p);
 box(-280,-80,2440,1320,V(-14,1048,'#118194','#194d90','#35398f'));

 for(let j=0;j<12;j++){let x=j*210-140;box(x,0,169,460,'#1bb9be',15);box(x,380-71*sin(j*2),169,120,'#078fa8')}
 box(-200,432,2411,91,'#13305f');
 person(2,1466,399,1.02,-1,{coat:true,nod:.22*sin(t*2.5),down:.84,lean:.27,talk:K(28.2,28.4,29,29.3)});
 person(0,475,411,1.16,1,{nod:-.03+.1*sin(t*2.7),lean:.16+.09*p,down:.38,talk:K(26.38,26.71,27.84,28.08)});
 person(1,952,379,.8,-1,{coat:true,nod:.095*sin(5*t),smile:.08,down:.93});
 oval(950,936,1060,286,'#11254c');oval(950,893,1060,273,V(635,1115,'#54dfce','#1392a6'));
 at(859+150*p,800,-.12);box(-231,-105,462,192,'#fff3ce',13);
 for(let i=0;i<5;i++)box(-173+61*i,-27+46*cos(i*.6),38,83-46*cos(i*.6),[ruby,'#ef7157',amber,'#70ccaf','#137f9e'][i],5);ribbon(148,-6,.73);done();
 let z=S(26.85,27.8);
 arm(557,632,672+155*z,704+68*z,104,'#119e92','#ffa471',83);hand(672+155*z,704+68*z,.04,1.14,'#ffab6f');
 arm(1374,617,1314-144*p,762,85,'#9ae3ec','#ffb97b',75);hand(1314-144*p,762,0,-1.17,'#ffb97b');
 line(1391-144*p,639,1247-144*p,843,'#105299',14);
 mug(430,875,'#f37355',.82);
 scope(1668,613,.72);done()
}
function lab(){
 let u=S(29.36,32.35),x=1585-38*u;
 camera(940+53*u,539,1.01+.09*u);
 box(-40,0,2097,1100,V(-120,1020,'#092854','#077b94','#1cc2bf'));
 for(let i=0;i<4;i++){
  box(122+i*502,-36,364,126,'#29acb6',40);box(137+i*502,39,334,34,'#a9fbec',16);
  glow(294+i*502,52,479,'#53e7ef43','#0959b200')
 }
 for(let j=0;j<2;j++){
  let x0=j?1312:60;for(let i=0;i<12;i++){
   let h=123+47*sin(i*42);box(x0+i*52,598-h,43,h,'#16728a',7);
   box(x0+i*52,616-h,43,58,'#289db2',8)
  }
 }
 box(0,612,W,381,'#11466c');
 let y=498;
 person(2,x,y,1.08,-1,{lean:.05+.19*u,down:.94,nod:.15+.2*u,coat:true,smile:.12});
 arm(1477,719,1278,830,70,'#b4fcf0','#ffae74',83);
 box(0,812,W,302,V(817,1080,'#1391aa','#2a306c'));
 scope(1119,593,1.01);
 let v=pop(30,.55);
 at(560,420,.015*sin(t*1.5),v);
 for(let j=0;j<4;j++){
   at(j*172-258,0,.0,1,.87+.13*S(30+j*.18,30.4+j*.18));
   box(-82,-131,162,266,'#0b1a47',15);box(-81,-136,160,254,'#ffefbf',13);box(-81,-136,160,35,'#eb426a',10);
   let k=S(30.1+j*.285,30.53+j*.285);
   if(k>0){at(-1,12-14*k,0,1,k);fade(k);word(0,0,'1996'[j],142,ink,900);done()}
   line(-80,0,77,0,'#37235443',4);done()
 }
 done();
 if(t>31.5){save();fade(S(31.54,32.08));word(556,633,'Bước ngoặt trong điều trị HIV',42,'#e4fff4',800);done()}
 for(let j=0;j<3;j++){
  let x1=356+130*j;
  box(x1-48,738,95,147,'#c5eaf9',19);box(x1-52,727,102,36,'#58327e',7);
  box(x1-47,785,93,72,[ruby,amber,turq][j],5);box(x1-35,792,10,45,'#fffafa68',5)
 }
 let a=S(33.02,33.78);
 if(a>0){glow(1143,648,104+1180*a,'#faffeeea','#28e5ed88','#1162a100');dot(1143,648,7+1491*a*a,'#171745')}
 done()
}


function medBg(){
 box(-90,-95,2120,1270,V(-25,1080,'#140d45','#312072','#17195a'));
 glow(920,568,921,'#0af1da28','#146dee00');bokeh(78,2050,1180,9,'#7dd5fd28');
 for(let j=0;j<15;j++){
  at((j*523+64)%2000,1147-frac(j*.326+t*.032)*1280,t*.23+j);
  for(let a=-1;a<=1;a++){dot(a*21,0,8,'#3c9bf934');dot(0,a*21,8,'#3c9bf934')}done()
 }
}
function virion(x,y,r,a=0){
 at(x,y,a,r/130);
 for(let i=0;i<13;i++){
  const k=T*i/13;
  at(0,0,k);
  line(0,-113,0,-148,'#e43879',10);
  dot(0,-151,14,'#ff6d76');dot(4,-155,6,'#ffa468');
  done()
 }
 dot(0,0,129,'#fe5176');dot(0,0,115,V(-117,121,'#b4206b','#5e1867','#351047'));
 for(let j=0;j<21;j++)dot(100*cos(T*j/21),100*sin(T*j/21),6,'#ff6587');
 at(0,0,.47);path('M-27-72Q0-91 27-72L53 47Q44 91-45 62Q-57 55-48 18Z','#f14379');
 path('M-15-53Q9-71 15-53L33 41Q22 61-32 41Z','#581462');
 path('M-10-41Q16-29-5-4T-14 36M8-45Q-5-26 13-9T14 35','#ffe466',7);
 done();arc(0,0,121,3.61,5.6,'#ffc677',9);done()
}
function three(){
 medBg();
 const spread=S(35.62,36.98),fall=S(37.01,37.88),close=S(39.16,40.06);
 const hue=['#ff446e','#ffbd30','#2ae6c1'];

 let p=(1-S(35.52,35.85))*pop(33.81,.39);
 if(p>0){at(960,265,0,p);word(0,0,'Một loại thuốc',72,cream);done()}
 if(t>36.02){
  save();fade(K(36.02,36.58,39.32,39.75));
  word(960,172,'Điều trị phối hợp',76,'#f2faf8');done()
 }
 // A visual model of suppression. The three gates illustrate a combination, not individual targets.
 const gates=[630,974,1318];
 save();fade(S(35.08,36.36)*(1-close));
 for(let i=0;i<2;i++){
  let y=623+i*212;line(277,y,1636,y,'#574897',7);
  line(277,y,1636,y,'#928fea',2)
 }
 for(let i=0;i<31;i++){
  let x=236+frac(t*.44+i/31)*1430;
  if(x>595&&t>37.52)continue;
  {at(x,727,0,.66);path('M-26-28L6 0L-26 28','#69c6ff8f',8);done()}
 }
 for(let j=0;j<3;j++){
  let u=S(37.28+j*.31,37.66+j*.31),x=gates[j];
  for(let k of [-1,1]){
    at(x,729+k*134);
    box(-43,-29,86,58,hue[j],21);
    box(-14,k===1?-141*u:0,28,141*u,hue[j],10);
    done()
  }
  if(u>.9){let s=S(37.57+j*.31,38.02+j*.31);{star(x,729,38*sin(s*PI),'#fff8bd')}}
 }
 for(let i=0;i<4;i++){
  let q=frac(t*.42+i*.25);
  let x=618+q*1010;
  let a=1-S(37.27+q*.47,37.68+q*.48);x+=72*S(37.13,37.50);
  save();fade(a);virion(x,729,49,-t*.7);done()
 }
 done();
 for(let j of [0,2,1]){
  let k=j===1?pop(33.69,.48):pop(35.52+.13*j,.7);
  if(k<=.01||close>=.998)continue;
  const x=lerp(960,gates[j],spread),y=lerp(513,438,spread)-64*fall+13*sin(t*3+j);
  let size=k*(1-close)*lerp(2.13,1.01,spread);
  glow(x,y,312*size,hue[j]+'30','#55248800');
  capsule(x,y,-.44+.12*sin(t*2+j)-spread*(j-1)*.17,size,hue[j]);
  if(fall>.03){save();fade(fall*(1-close));line(x,y+94,x,530,hue[j],5);dot(x,530,8,hue[j]);done()}
 }
 if(t>35.5){
  let a=pop(35.54,.62);
  let x=lerp(243,912,close),y=lerp(725,521,close);
  virion(x,y,a*(105+116*close),t*.3)
 }
}
function rbc(x,y,k,r){
 at(x,y,r,k);oval(0,8,80,51,'#97165b');oval(0,0,80,47,'#ec3c6b');oval(2,-4,53,25,'#bf1d62');oval(-2,1,45,18,'#d92c60');curve(-72,-9,-45,-51,21,-40,'#ff778b',6);done()
}
function immune(x,y,s,r,id){
 at(x,y,r,s);
 let c=V(-152,140,'#b4ffee','#5cd4e9','#3676d0');
 g.beginPath();
 for(let j=0;j<100;j++){
  let a=j*T/100,u=141+6*sin(9*a+t*2+id)+5*sin(5*a-t*3);
  g.lineTo(u*cos(a),u*sin(a))
 }
 g.closePath();fill(c);pen('#c6fff5',7);
 for(let j=0;j<24;j++){
  let a=j*T/24;
  at(0,0,a);line(0,-136,0,-159+6*cos(j+t*3),'#a0f0ee',7);done()
 }
 oval(-4,6,96,102,V(-101,96,'#3475cd','#3b40ac'),.37);
 for(let j=0;j<22;j++){
  let a=rand(j+124)*T,d=76*sqrt(rand(j+379));dot(cos(a)*d,sin(a)*d,3+rand(j)*9,'#8a98f25f')
 }
 arc(0,0,124,3.7,4.75,'#ffffffcf',10);done()
}
function blood(){
 let move=S(42.33,45.66),enter=S(39.94,40.61);
 medBg();save();fade(enter);
 box(0,0,W,H,V(0,H,'#6f1555','#32103f','#3f123d','#9d205e'));
 for(let k of [-1,1]){
  at(0,540,0,1,k);path('M-50-483Q346-267 723-396T1455-361T2024-416L2094-630H-50Z','#aa205b');
  path('M-100-500Q340-332 633-447T1395-416T2070-488','#f8486855',51);
  done()
 }
 for(let i=0;i<27;i++){
  const x=frac(rand(i+26)+t*.053)*2284-163-204*move;
  let y=119+870*rand(i+11)+37*sin(i+t*1.3);
  save();fade(.5);rbc(x,y,.31+rand(i)*.42,t*.62+i);done()
 }
 bokeh(123,2038,1119,11,'#ffbbe333',1.3);done();
 let xx=912-602*move,yy=521+123*move;
 for(let i=0;i<11;i++){
   let x=931+Math.cos(i*2.7)*(414+rand(i+15)*497),y=516+Math.sin(i*2.7)*(247+rand(i+31)*269);
   let a=enter*(1-S(42.58+rand(i)*1.05,43.66+rand(i)*1.05));
   let px=x-75*sin(t+i),py=y+32*sin(t+i*2);
   if(y<389 && x>1010 && x<1650){px+=357;py+=115}
   if(a>.01){save();fade(a*.73);virion(px,py,a*(53+27*rand(i+2)),t*.44+i);done()}
 }
 virion(xx,yy,221-130*move,t*.3);
 let b=K(40.28,40.83,42.31,43.07);
 if(b>0){
  save();fade(b);line(1136,361,1282,227,'#ffc8b1',5);dot(1136,361,12,'#ffc8b1');
  box(1264,168,203,100,'#fc426d',50);word(1366,218,'HIV',53,'white',900);done()
 }
 for(let j=0;j<6;j++){
  let a=S(43.4+j*.29,44.65+j*.29);
  if(a<.001)continue;
  let tx=[1138,591,1629,1369,841,1891][j],ty=[561,408,429,839,962,803][j];
  immune(lerp(2459,tx,a),ty+26*sin(t*2+j),[1.34,.61,.84,.54,.65,.95][j],.16*t+j,j)
 }
 if(t>44.65){
   save();fade(S(44.71,45.12));word(968,183,'Hệ miễn dịch có thể hồi phục',62,'#dcffed');done()
 }
 if(enter>.99){
 for(let i=0;i<4;i++)rbc(frac(.148*t+.25*i)*2500-340,i%2?48+27*sin(i+t):1060+42*sin(i+t),2.02,t+i)
 }
}
function biology(){if(t<39.94)three();else blood()}


function wheel(x,turn){
 at(x,0,turn);
 arc(0,0,146,0,T,'#211b51',23);arc(0,0,136,0,T,'#fbdd99',5);
 for(let j=0;j<10;j++){let a=j*T/10;line(0,0,131*cos(a),131*sin(a),'#23335866',3)}
 dot(0,0,16,'#2b2155');dot(0,0,8,'#f9aa63');done()
}
function leg(u,far){
 const hip=[-105,-193],foot=[-18+64*cos(u),2+64*sin(u)],dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.hypot(dx,dy);
 let k=Math.sqrt(Math.max(1,151*151-.25*d*d)),kx=(foot[0]+hip[0])/2+dy/d*k,ky=(foot[1]+hip[1])/2-dx/d*k;
 let c=far?'#2b2359':'#443888';
 line(...hip,kx,ky,c,65);line(kx,ky,...foot,c,54);
 line(foot[0]-14,foot[1],foot[0]+41,foot[1]-6,far?'#d94f73':'#ff775c',32);
 line(foot[0]-20,foot[1]+18,foot[0]+27,foot[1]+18,'#22153c',9)
}
function cycle(x,y,u,s){
 at(x,y,0,s);
 oval(8,161,487,24,'#34245447');
 wheel(-222,u*2.0);wheel(228,u*2.0);leg(u+PI,true);
 let c='#eb2f5d',a=[-18,9],b=[-106,-169],p=[147,-170];
 for(let [i,j] of [[[228,0],p],[[-222,0],a],[a,b],[[-222,0],b],[a,p],[b,p],[p,[127,-242]]])line(...i,...j,c,21);
 line(-158,-177,-59,-177,ink,24);
 line(127,-242,185,-246,ink,19);line(185,-246,201,-209,ink,17);
 dot(...a,42,ink);dot(...a,30,'#f68354');
 line(-18,7,-18+64*cos(u),2+64*sin(u),ink,12);
 leg(u,false);
 // Wind, pedals, basket and rear wheel use a common displacement.
 at(-161,-360,.12*sin(u*2));
 path('M20 20Q-118 81-194 12T-374 17L-310 20L-325 70Q-269 31-206 69Q-86 123 33 37',ruby);
 done();
 let off=6*sin(2*u);
 save();g.beginPath();g.rect(-370,-741,742,567);g.clip();
 person(0,-122,-440+off,.65,1,{lean:.35+.025*cos(u),nod:-.23+.04*sin(u),smile:.9,turn:.98,eyes:K(50.29,50.5,50.91,51.09)});done();
 arm(-37,-303+off,139,-237,65,'#12a693','#ffac76',43);hand(139,-237,0,.93,'#ffab6f');
 box(212,-204,154,111,'#dc7a42',16);box(206,-218,168,26,'#ffd35a',9);
 for(let j=0;j<3;j++)line(227,-182+j*29,353,-182+j*29,'#fda24e',11);
 for(let j=0;j<5;j++){
  let x=224+j*26-12+10*sin(t*5+j),y=-235-46*rand(j+15);
  line(270,-213,x,y,'#1d8861',5);dot(x,y,20,j%2?'#ff335d':'#ffcb31');dot(x,y,9,'#fffac5')
 }
 done()
}
function poplar(x,y,b,hue){
 at(x,y,0,b);
 box(-18,-339,42,349,'#524169',17);
 for(let i=0;i<4;i++){
  let x=-100+i*68;line(0,-161,x,-291,'#524169',17);oval(x,-372-31*cos(5*i),73,137,hue?['#007e86','#16b99e','#47cca5','#aeee72'][i]:['#aa2b79','#ec445b','#ff8960','#ffd573'][i],.12*sin(t*2+i))
 }
 done()
}
function ride(){
 let u=t-46.91,z=S(47.38,49.74),w=S(51.48,53);
 box(0,0,W,H,V(0,H,'#35acf8','#83eced','#fff49e'));
 dot(1410-158*u,241+14*u,126,'#fff5ab');
 for(let i=0;i<20;i++){
  let x=frac(i*.207-.019*u)*2460-315,dy=271+rand(i+90)*347;
  box(x,dy,210,768,'#479adf6e',18);
  for(let k=0;k<6;k++)box(x+27,dy+33+k*54,156,31,'#c5fffd45',8)
 }
 for(let j=0;j<2;j++){
  let b=j?.61:.31;
  for(let i=0;i<10;i++){
   let x=frac(i*.1-.137*u*b)*2680-325;
   poplar(x,757,b*1.42+rand(i*12)*.33,i%5!==0)
  }
 }
 box(0,721,1920,177,'#6dc989');box(0,837,1920,274,'#e8a361');box(0,812,1920,30,'#ffdaa1');
 let shift=782*u;
 for(let i=0;i<7;i++){box((i*408+26000-shift)%2856-480,996,287,16,'#fff3a2',8)}
 let k=lerp(1.93,1.01,z)+.16*w;
 camera(lerp(839,1045,z),lerp(808,552,z),k);
 cycle(795+u*75,787,u*2.88,1.02);done();
 for(let i=0;i<25;i++){
  let x=frac(rand(i+177)-t*.219)*2340-155,y=999+111*rand(i+39);
  oval(x,y,55,19,i%2?'#1ba69d':'#0d8286',i%3)
 }
 for(let i=0;i<12;i++){
   let x=frac(rand(i+29)-u*.193)*2280-162;
   oval(x,180+608*rand(i+54)+33*sin(u*3+i),18,6,i%2?'#fdea58':'#37b080',i+u*6)
 }
 if(w>0){let x=2540-w*3340;box(x-110,0,287,1080,'#23174c');foliage(x+71,630,.13,3.3,'#091e47','#046668')}
}
function facade(){
 let s=S(53.37,56.08);
 box(0,0,W,H,V(0,H,'#713bba','#fa6f8f','#ffb374'));
 camera(lerp(951,1032,s),lerp(552,606,s),.94+1.53*s);
 city(false);
 box(249,133,1444,959,'#9a2352');box(274,238,1393,779,'#eb545b');
 box(366,307,1192,599,'#372051');box(394,326,1136,542,V(300,868,'#733062','#ff7e5b','#ffeb6f'));
 for(let i=0;i<7;i++){
  let x=490+i*156;
  line(x,340,x,468,ink,7);dot(x,477,24,'#fff7c4');glow(x,484,109,'#ffcd6ac5','#ffe49900')
 }
 word(962,202,'HẸN',79,'#fff5c4',900);
 person(1,1176,662,.53,-1,{nod:.07*sin(t*4),talk:0,smile:.8});
 let c=S(53.55,55.32);
 person(0,355+c*386,655-17*sin(c*PI*5),.56,1,{nod:.13*sin(t*4),lean:.09,smile:.95});
 box(396,817,1132,58,'#582345');cake(1007,773,.42,1,true);
 for(let i=0;i<2;i++)box(525+i*864,317,20,556,'#231339');
 for(let i=0;i<16;i++){
   let x=258+88*i;box(x,261,89,135,i%2?'#f73f61':'#ffd99c');oval(x+44,398,44,41,i%2?'#f73f61':'#ffd99c')
 }
 box(220,982,1492,160,'#452053');
 for(let j=0;j<2;j++)foliage(j?1527:376,1007,0,1.17,'#133956','#1a877c');
 done()
}
function returnTrip(){if(t<52.87)ride();else facade()}


function paint(time){
 t=time;g.setTransform(1,0,0,1,0,0);g.lineWidth=1;g.lineCap='round';g.lineJoin='round';g.globalAlpha=1;
 box(0,0,W,H,'#19103b');
 if(t<7.25)cafe(false);
 else if(t<18.48)remembrance();
 else if(t<23.04)studio();
 else if(t<26.34)rally();
 else if(t<29.45)meeting();
 else if(t<33.69)lab();
 else if(t<46.89)biology();
 else if(t<55.94)returnTrip();
 else cafe(true);
 if(t>61.75){save();fade(S(61.75,62.43));box(0,0,W,H,'#1a1136');done()}
}
BF.film({stage:{topbar:false,theme:{layers:[],customCss:'#vg-subs{display:none}'}},
build(F,stage){
 for(let w of [500,600,700,800,900])document.fonts.load(w+' 60px "Be Vietnam Pro"','Năm sau gặp lại');
 let c=document.createElement('canvas');c.width=W;c.height=H;c.style.cssText='display:block;width:100%;height:100%'; stage.root.appendChild(c);
 g=c.getContext('2d',{alpha:false});scenes=Object.fromEntries(F.scenes.map(s=>[s.id,s]));end=F.total;
 window.redraw=paint;return {c}
},frame(F,state,globalT){paint(globalT)}});
})();
