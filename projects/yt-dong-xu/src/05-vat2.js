// ===== VẬT CHO NỬA SAU
KZ.enter({'nep-gap':{type:'zoom',x:960,y:500,len:.6},'bua-sang':{type:'fade',len:.4,c:'#fff0cf'},'cau-thang':{type:'push',dir:'left',len:.5},'con-dap':{type:'wipe',dir:'up',len:.5},'duc-lai':{type:'zoom',x:960,y:760,len:.6},'moi-tinh':{type:'flash',len:.3,c:'#fff6d0'},'que-sang':{type:'iris',x:960,y:540,len:.6}});
// đốm xu: chỉ là một chấm sáng, không mặt mũi
function cham(x,y,r=10,sh=1){const m=layer('cham'+(sh>.5?1:0),120,120,()=>{const k=sh>.5;glow(60,60,58,k?'#ffb84d':'#8b8d80',k?.8:.25);dot(61,62,22,k?DONG2:'#4f524c');dot(60,60,21,k?DONG:'#8b8d80');dot(56,55,12,k?'#ffd79a':'#a9ab9c')}),q=r/21;g.drawImage(m,x-60*q,y-60*q,120*q,120*q)}
// ê-lếch-trôn: đốm xanh có dấu trừ
function dien(x,y,r=14){const m=layer('dien',120,120,()=>{glow(60,60,58,'#57d8ff',.8);dot(61,62,22,'#0d5fa8');dot(60,60,21,'#2fb4f5');dot(55,54,13,'#9beaff');box(50,57.5,20,5,'#083a6e',2)}),q=r/21;g.drawImage(m,x-60*q,y-60*q,120*q,120*q)}
// tua bin vẽ sẵn ở vài góc quay, dùng cho đám đông
function tuaNho(x,y,s,rot,xoay=0){const n=6,k=floor(frac(rot/(TAU/4))*n),d=layer('tua'+k,640,1000,()=>{at(330,200);tuabin(0,0,1.2,k/n*TAU/4,{nap:'het',bong:0});done()});at(x,y,xoay,s/1.2);g.drawImage(d,-330,-200);done()}
// người xem ("you"): cùng một người suốt phim
const ban=(x,y,s,o={})=>folk(2,x,y,s,o);
// xe buýt nhìn ngang: gốc giữa gầm
function xeBuyt(x,y,s,o={}){const {t=T,sang=0,mo=0,trong}=o;at(x,y,0,s);const n=3*sin(t*13);softShadow(0,8,620,34,.45);g.save();g.translate(0,n);box(-600,-360,1200,330,SAN3,60);box(-600,-368,1190,322,SAN,60);box(-600,-150,1190,46,KEM,0);box(-600,-104,1190,58,SAN2,0);box(-560,-404,900,44,SAN2,18);
  for(let i=0;i<6;i++){const X=-560+i*160;box(X,-326,140,160,MAN2,20);box(X+6,-320,128,148,sang?'#ffd98f':'#8fdcd8',16);clip(()=>g.roundRect(X+6,-320,128,148,16),()=>{if(trong)trong(i,X+70,-172);poly([[X+20,-330],[X+60,-330],[X,-160],[X-40,-160]],'#ffffff44')})}
  box(420,-330,140,270,MAN2,16);box(428,-322,60,254,sang?'#ffe6b0':'#a9ebe6',10);box(492,-322,60,254,sang?'#ffe6b0':'#a9ebe6',10);if(mo>0)box(428,-322,124*mo,254,'#5b2147',10);dot(574,-86,20,VANG);if(sang)glow(620,-86,160,'#fff0b8',.7);dot(-586,-86,14,'#ff2f3f');g.restore();
  for(const X of[-380,330]){dot(X,-26,78,MAN2);dot(X,-26,46,'#8b8d9f');at(X,-26,t*9);for(let i=0;i<5;i++)dot(26*cos(i*TAU/5),26*sin(i*TAU/5),7,MAN2);done()}done()}
function star5(x,y,r,c){poly(Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,k=i%2?r*.45:r;return[x+cos(a)*k,y+sin(a)*k]}),c)}
