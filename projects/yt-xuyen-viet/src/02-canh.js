// CẢNH QUAN theo từng thời của Trái Đất. off = quãng đã trôi (px), chân trời quanh y=560
function nonLua(x,y,w,h,c,o={}){                                                // núi lửa có miệng rực, thân nhiều mặt
  const {mieng='#ffb02e',sh=dark(c,.28),li=lite(c,.14),seed=1}=o,a=w*.11;
  g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.16,y-h*.34,x-a,y-h);g.lineTo(x+a,y-h);g.quadraticCurveTo(x+w*.18,y-h*.3,x+w/2,y);g.closePath();fill(c);
  g.beginPath();g.moveTo(x+a*.1,y-h);g.lineTo(x+a,y-h);g.quadraticCurveTo(x+w*.18,y-h*.3,x+w/2,y);g.lineTo(x+w*.12,y);g.quadraticCurveTo(x+w*.1,y-h*.4,x+a*.1,y-h);g.closePath();fill(sh);
  g.beginPath();g.moveTo(x-a,y-h);g.quadraticCurveTo(x-w*.16,y-h*.34,x-w*.36,y);g.lineTo(x-w*.22,y);g.quadraticCurveTo(x-w*.1,y-h*.4,x-a*.5,y-h);g.closePath();fill(li);
  if(mieng){oval(x,y-h,a,a*.26,mieng);poly([[x-a*.2,y-h],[x+a*.3,y-h],[x+a*.55,y-h*.62],[x+a*.2,y-h*.42],[x+a*.12,y-h*.66]],mieng)}}
function phun(x,y,h,t=T,o={}){                                                   // tia dung nham phun
  const {seed=0,w=60,c=['#e8331f','#ff8a1f','#fff0a0']}=o;for(let j=0;j<3;j++){const k=1-j*.27;for(let i=0;i<9;i++){const q=vong(t*.7+i/9+rand(seed+i)*.1,1),yy=y-h*k*sin(q*PI)*(.8+.35*rand(seed+i*3)),xx=x+(rand(seed+i*7)-.5)*w*5.5*q;dot(xx,yy,w*.42*k*(1.1-q*.55),c[j])}
    g.beginPath();g.moveTo(x-w*k,y+10);g.quadraticCurveTo(x-w*.35*k,y-h*.4*k,x+6*sin(t*9+j),y-h*.82*k);g.quadraticCurveTo(x+w*.4*k,y-h*.4*k,x+w*k,y+10);g.closePath();fill(c[j])}}
function mangVo(x,y,w,h,c,li,seed=1){                                            // mảng vỏ nguội nổi trên dung nham
  g.beginPath();const n=9;for(let i=0;i<=n;i++){const u=i/n;g.lineTo(x-w/2+u*w,y-h*(.35+.5*rand(seed+i))*sin(PI*clamp(u,.06,.94)))}g.lineTo(x+w*.42,y+h*.35);g.lineTo(x-w*.4,y+h*.35);g.closePath();fill(c);
  poly([[x-w*.38,y-h*.05],[x-w*.1,y-h*.5],[x+w*.05,y-h*.45],[x-w*.14,y+h*.02]],li);box(x-w*.41,y+h*.33,w*.83,h*.09,'#fff0a0',4)}
const _daoLua=(key,w,h,base,cs,n,seed,hh,o={})=>()=>rai(w,n,seed,(x,i)=>nonLua(x,h-base,w/n*(1.2+.9*rand(seed+i)),hh*(.45+.6*rand(seed+i*5)),cs[i%cs.length],{...o,seed:i,mieng:i%2&&o.mieng!==0?(o.mieng||'#ffb02e'):0}));
const MAG={hoang:{t:['#1c0838','#5a1152','#c22a45','#ff7a2a','#ffc34d'],xa:['#6a1650','#7d1d55'],gan:['#3d0f49','#4b1450','#32104a'],l:['#ffe272','#ffae2b','#ff6a1f','#d92a22','#8d1335'],vo:['#5a1848','#8a2a55','#3d1145','#6e1f52'],may:['#3a0d47','#4c1257','#7a1b58'],kh:'#4a1050',g:'#ff9a3c'},
 sang:{t:['#8f6f8a','#c99a8f','#eec39a','#fff0c4','#fff8de'],xa:['#c79a94','#b98a8c'],gan:['#8a5f74','#7d5570','#956a78'],l:['#fff3b8','#ffd25a','#ff9a35','#f0602a','#b83a35'],vo:['#8f5a68','#b87a78','#6e4460','#96607a'],may:['#d9b3a4','#ecccb0','#c79c98'],kh:'#c9a59c',g:'#fff3c8'},
 hoi:{t:['#0f2c3f','#1d5560','#4f8f86','#c9b487','#ffb25a'],xa:['#2f6468','#3a7270'],gan:['#17404c','#1d4a54','#123641'],l:['#ffd27a','#ff9a3a','#f0562a','#a82a3a','#4a1840'],vo:['#1f4a52','#35706e','#14323d','#28585c'],may:['#6fa39a','#8fbcae','#4d857f'],kh:'#8fb5a8',g:'#ffb25a'},
 dem:{t:['#050620','#0d1444','#1f2a6b','#4a2f74','#b0405a'],xa:['#1d2358','#262a63'],gan:['#0f1238','#141745','#0b0d2e'],l:['#ffb24a','#ff6a2a','#d92a3a','#7a1545','#2a0b38'],vo:['#1a1440','#33256a','#120d30','#241a50'],may:['#151b4d','#1d2560','#2a2a6e'],kh:'#1a1c50',g:'#ff5a3a'},
 tim:{t:['#24104f','#5a2a8f','#b04a9f','#ff8a9a','#ffd0a0'],xa:['#6a3a94','#7a4499'],gan:['#3a1d66','#452473','#32195a'],l:['#ffe0a0','#ffa05a','#ff5a5a','#c22a6a','#5a1560'],vo:['#4a2468','#7a4090','#341a55','#5c3078'],may:['#7a4aa5','#9a62b5','#5f3a90'],kh:'#6a4594',g:'#ffb08a'}};
function magma(off,o={}){
  const {hz=560,t=T,phunN=3,p='hoang'}=o,m=MAG[p];
  g.fillStyle=vgrad(-100,hz,...m.t);g.fillRect(-W,-H,W*3,H+hz);if(p!=='sang')stars({n:60,seed:4,a:.5});
  for(let i=0;i<7;i++){const x=vong(rand(i+3)*2600-off*.05+t*14,2600)-340,y=70+rand(i+9)*230;g.save();fade(.55);box(x-200,y,400,34,m.may[0],17);box(x-110,y-24,260,34,m.may[1],17);box(x-150,y+26,250,16,m.may[2],8);g.restore()}
  glow(960,hz,1100,m.g,.5);
  lop('mg-xa'+p,2200,460,hz-440,off*.10,_daoLua('',2200,460,18,m.xa,6,3,360,{mieng:m.l[1]}));
  for(let i=0;i<3;i++){const x=vong(500+i*820-off*.10,2460)-250;smoke(x,hz-300-60*i%90,{n:8,h:260,w:44,c:m.kh,t:t+i,lean:120})}
  lop('mg-giua'+p,2600,330,hz-306,off*.22,_daoLua('',2600,330,16,m.gan,9,17,250,{mieng:m.l[1]}));
  g.fillStyle=vgrad(hz-16,1080,...m.l);g.fillRect(-W,hz-16,W*3,H*2);
  for(let i=0;i<34;i++){const z=rand(i+1),y=hz+6+z*z*430,x=vong(rand(i*3)*2900-off*(.25+.75*z)+t*20,2900)-480,w=(90+230*rand(i+7))*(.4+z);box(x,y,w,4+9*z,i%3?lite(m.l[0],.4):m.l[0],5)}
  lop('mg-vo1'+p,2400,120,hz+20,off*.42,()=>rai(2400,9,5,(x,i)=>mangVo(x,64+20*rand(i),190+120*rand(i+3),50,m.vo[0],m.vo[1],i)));
  for(let i=0;i<phunN;i++){const x=vong(420+i*900-off*.42,2700)-380;phun(x,hz+88,230+90*rand(i+2),t+i*.7,{seed:i,w:38})}
  lop('mg-vo2'+p,2800,190,hz+110,off*.72,()=>rai(2800,8,23,(x,i)=>mangVo(x,110+24*rand(i),320+190*rand(i+3),90,m.vo[2],m.vo[3],i+20)));
  if(p==='hoi'||p==='sang')for(let i=0;i<4;i++){const x=vong(i*640-off*.5,2560)-300;smoke(x,hz+200,{n:9,h:640,w:70,c:m.may[1],t:t+i*1.7,lean:140,grow:3.6})}
  motes(38,{c:['#ffd34d','#ff8a1f','#fff0a0'],r:7,dy:.05,dx:-.05,a:.9,t})}
function magmaTruoc(off,t=T){lop('mg-vo3',3000,300,800,off*1.5,()=>rai(3000,5,41,(x,i)=>mangVo(x,230,480+260*rand(i+3),170,'#210a35','#46124a',i+40)));glow(960,1160,900,'#ff7a2a',.35)}
// ---------- biển: bảng màu tùy thời ----------
function song(y,c,li,off,o={}){                                                  // một lớp sóng vảy
  const {b=190,a=20,t=T,seed=0}=o,d=vong(off+t*26,b);g.beginPath();g.moveTo(-600,H+700);g.lineTo(-600,y);for(let x=-600-d;x<W+700;x+=b){const k=a*(.75+.25*sin(t*1.4+seed+floor((x+off)/b)));g.quadraticCurveTo(x+b*.5,y+k,x+b,y-k*.3)}g.lineTo(W+700,H+700);g.closePath();fill(c);
  if(li){g.beginPath();for(let x=-600-d;x<W+700;x+=b){const k=a*(.75+.25*sin(t*1.4+seed+floor((x+off)/b)));g.moveTo(x+b*.14,y+k*.34);g.quadraticCurveTo(x+b*.5,y+k*.95,x+b*.84,y+k*.16)}pen(li,max(3,a*.24))}}
const BIEN={mua:{troi:['#101233','#1d2757','#2f4a86','#4f7fa8'],may:'#273268',may2:'#38488a',nui:['#16183c','#1c2149'],s:['#2c5d96','#214a86','#183872','#112a5c'],li:'#6fa8d6',mieng:'#ff7a2a'},
 som:{troi:['#20205e','#3a3f97','#6d74c9','#f0a98a','#ffd9a0'],may:'#8f8fdb',may2:'#c9b0e0',nui:['#33306b','#3e3a7d'],s:['#3f7fc0','#2d64ab','#1f4a92','#163674'],li:'#a9d8f0',mieng:'#ff8a4a'},
 dem:{troi:['#0a0b2e','#151a52','#28307a','#4a4aa0'],may:'#1f2660',may2:'#2c357c',nui:['#0d0e33','#131543'],s:['#22408a','#1a3375','#132660','#0d1b4a'],li:'#6f92da',mieng:'#ff8a4a'},
 luc:{troi:['#b3401f','#e8702a','#ff9f43','#ffd07a'],may:'#d95a2a',may2:'#ffb45e',nui:['#7a2f3a','#8f3a3f'],s:['#4fc77a','#2fae6a','#17905e','#0c7352'],li:'#c4f58f',mieng:'#ffd34d'}};
function bien(off,o={}){
  const {p=BIEN.som,hz=560,t=T,may=8,nui=1,sao=0,tren}=o,q=p.troi;
  g.fillStyle=vgrad(-60,hz,...q);g.fillRect(-W,-H,W*3,H+hz+4);if(sao)stars({n:150,seed:7,a:sao});if(tren)tren();
  for(let i=0;i<may;i++){const x=vong(rand(i+2)*2900-off*.06+t*9,2900)-450,y=60+rand(i*3+1)*(hz-240),k=.7+.7*rand(i+5);at(x,y,0,k);box(-230,0,460,38,p.may,19);box(-120,-32,270,42,p.may2,21);box(-170,30,240,20,p.may,10);done()}
  const kk=q.join('')+nui;if(nui){lop('b-xa'+kk,2600,300,hz-288,off*.10,_daoLua('',2600,300,10,[mix(p.nui[1],q[q.length-1],.42),mix(p.nui[0],q[q.length-1],.36)],5,11,230,{mieng:0}));}
  g.fillStyle=vgrad(hz-6,hz+160,lite(p.s[0],.22),p.s[0]);g.fillRect(-W,hz-6,W*3,H*2);box(-W,hz-6,W*3,5,p.li);
  for(let i=0;i<22;i++){const z=rand(i+4),y=hz+8+z*70,x=vong(rand(i*5)*2700-off*(.12+.2*z)+t*12,2700)-400;g.save();fade(.6);box(x,y,60+130*rand(i+2),3+3*z,p.li,3);g.restore()}
  if(nui){lop('b-gan'+kk,3600,420,hz-340,off*.24,()=>rai(3600,3,29,(x,i)=>{nonLua(x,400,520+200*rand(i),230+110*rand(i+4),p.nui[i%2],{mieng:p.mieng});box(x-300,392,600,8,p.li,4)}))}
  song(hz+70,p.s[0],p.li,off*.36,{b:150,a:13,t});song(hz+136,p.s[1],mix(p.s[1],p.li,.6),off*.52,{b:200,a:19,t,seed:1});song(hz+220,p.s[2],mix(p.s[2],p.li,.5),off*.72,{b:260,a:27,t,seed:2})}
function bienTruoc(off,p,o={}){const {y=968,t=T}=o;song(y,p.s[3],mix(p.s[3],p.li,.45),off*1.35,{b:380,a:42,t,seed:3})}
function mua(a=1,o={}){const {n=130,ang=-.22,c='#a9d3f5',t=T,sp=2.6,x0=-200,w=W+400}=o;g.save();fade(a);g.lineCap='round';for(let i=0;i<n;i++){const z=.4+.6*rand(i+3),k=vong(rand(i*7)+t*sp*z,1),x=x0+rand(i*3)*w+ang*k*H,y=-120+k*(H+260),l=60+90*z;line(x,y,x+ang*l,y+l,c,2+4*z)}g.restore()}
function set(x,t,o={}){const {y0=-20,y1=560,seed=1,c='#eaf6ff'}=o;if(t<0||t>.45)return;const k=1-t/.45;g.save();fade(k);dim(.0);const pts=[[x,y0]];for(let i=1;i<8;i++)pts.push([x+(rand(seed+i)-.5)*220,lerp(y0,y1,i/7)]);poly(pts,alpha(c,.4),34,false);poly(pts,c,11,false);const q=pts[3];poly([q,[q[0]+150,q[1]+90],[q[0]+120,q[1]+190]],c,6,false);g.restore();g.save();fade(.3*k);g.fillStyle='#cfe6ff';g.fillRect(-W,-H,W*3,H*3);g.restore()}
// ---------- bãi thảm nhớt: gò đá vi khuẩn (stromatolit) ----------
const NHOT={than:['#a85a86','#7f3f78','#c97a8e'],soc:['#e8a08a','#8f4b7d','#f2c29a'],nhot:'#7fe0b0',nhot2:'#2fa58a'};
function goDa(x,y,s,seed=1,o={}){                                                // một gò: thân nhiều lớp, đầu phủ nhớt
  const {p=NHOT,uot=1}=o,h=150+110*rand(seed),w=120+70*rand(seed+3);at(x,y,0,s);softShadow(8,4,w*.75,16,.35);
  const shape=()=>{g.moveTo(-w*.42,6);g.bezierCurveTo(-w*.5,-h*.4,-w*.66,-h*.55,-w*.6,-h*.78);g.bezierCurveTo(-w*.5,-h*1.08,w*.5,-h*1.08,w*.6,-h*.78);g.bezierCurveTo(w*.66,-h*.55,w*.5,-h*.4,w*.42,6);g.closePath()};
  clip(shape,()=>{box(-w,-h*1.2,w*2,h*1.4,p.than[0]);for(let i=0;i<9;i++){const yy=-h*1.0+i*h*.125;curve(-w*.8,yy+h*.17,0,yy-h*.1,w*.8,yy+h*.17,p.soc[i%3],h*.05)}box(w*.16,-h*1.2,w,h*1.4,alpha('#3a1450',.3))});
  if(uot){g.beginPath();g.moveTo(-w*.63,-h*.7);g.bezierCurveTo(-w*.55,-h*1.13,w*.55,-h*1.13,w*.63,-h*.7);for(let i=0;i<=8;i++){const u=1-i/8,xx=lerp(-w*.63,w*.63,u),d=h*(.04+.17*rand(seed*9+i));g.quadraticCurveTo(xx+w*.05,-h*.7+d+h*.05,xx-w*.05*(i<8?1:0),-h*.72+(i%2?d*.4:0))}g.closePath();fill(p.nhot2);
    g.beginPath();g.moveTo(-w*.57,-h*.76);g.bezierCurveTo(-w*.48,-h*1.1,w*.42,-h*1.1,w*.5,-h*.78);g.bezierCurveTo(w*.3,-h*.9,-w*.3,-h*.9,-w*.57,-h*.76);fill(p.nhot);oval(-w*.2,-h*.97,w*.16,h*.028,'#e9ffe8',-.12);dot(w*.12,-h*.96,w*.035,'#e9ffe8')}
  done()}
function bai(off,o={}){                                                          // bãi triều nông lúc bình minh
  const {hz=520,t=T,troi=['#4a2a7d','#b0508f','#ff8f86','#ffd3a0'],nuoc=['#ffc9a8','#e58fa0','#a95f98'],mt=1,mtx=1380,go=1}=o;
  g.fillStyle=vgrad(-60,hz,...troi);g.fillRect(-W,-H,W*3,H+hz+4);if(mt){glow(mtx,hz-90,420,'#fff0c0',.8);dot(mtx,hz-90,84,'#fff3cf')}
  for(let i=0;i<8;i++){const x=vong(rand(i+2)*2900-off*.05+t*8,2900)-450,y=50+rand(i*3+1)*(hz-230),k=.7+.6*rand(i+5);at(x,y,0,k);box(-240,0,480,30,mix(troi[1],'#ffffff',.16),15);box(-110,-24,260,32,mix(troi[2],'#ffffff',.2),16);done()}
  const kk=troi.join('');
  lop('bai-xa'+kk,2600,220,hz-196,off*.12,()=>{rai(2600,9,5,(x,i)=>{const w=360+260*rand(i),h=70+100*rand(i+3);g.beginPath();g.moveTo(x-w/2,206);g.quadraticCurveTo(x-w*.2,206-h*1.5,x+w*.08,206-h);g.quadraticCurveTo(x+w*.3,206-h*.5,x+w/2,206);g.closePath();fill(mix('#6b3b86',troi[2],.35+.12*(i%3)));poly([[x+w*.08,206-h],[x+w*.2,206-h*.72],[x+w*.26,206],[x+w*.02,206]],mix('#4d2a74',troi[2],.3))})});
  g.fillStyle=vgrad(hz-2,1080,...nuoc);g.fillRect(-W,hz-2,W*3,H*2);box(-W,hz-2,W*3,5,'#fff0d8');
  for(let i=0;i<30;i++){const z=rand(i+4),y=hz+10+z*z*330,x=vong(rand(i*5)*2800-off*(.14+.6*z)+t*10,2800)-440;g.save();fade(.6);box(x,y,(60+150*rand(i+2))*(.5+z),3+5*z,'#fff3df',4);g.restore()}
  if(go){lop('bai-g1',2400,170,hz-62,off*.26,()=>rai(2400,15,9,(x,i)=>goDa(x,150,.36+.16*rand(i+2),i,{})));lop('bai-g2',2900,300,hz+4,off*.5,()=>rai(2900,10,31,(x,i)=>goDa(x,270,.72+.3*rand(i+2),i+20,{})))}}
function baiTruoc(off){lop('bai-g3',3600,560,640,off*1.55,()=>rai(3600,4,57,(x,i)=>goDa(x,540,1.75+.5*rand(i+2),i+50,{})))}
