// ===== Vật dùng cho nửa sau phim =====
// biểu tượng các chặng của sự sống
function fNao(x,y,s,o={}){at(x,y,o.rot||0,s);const c='#ff8fae';path('M0-78C-30-108-86-92-88-52C-124-40-124 12-92 26C-92 66-40 82 0 58C40 82 92 66 92 26C124 12 124-40 88-52C86-92 30-108 0-78Z','#c94a7a');path('M0-82C-30-110-84-94-86-56C-120-44-120 6-90 20C-88 58-40 72 0 50C40 72 88 58 90 20C120 6 120-44 86-56C84-94 30-110 0-82Z',c);line(0,-80,0,48,'#c94a7a',8);for(const d of[-1,1]){curve(d*26,-70,d*66,-60,d*48,-28,'#c94a7a',8);curve(d*88,-22,d*50,-24,d*40,8,'#c94a7a',8);curve(d*24,6,d*30,38,d*66,30,'#c94a7a',8)}if(o.mat)eyes(0,-6,16,{gap:3});done()}
function fBinh(x,y,s,o={}){at(x,y,o.rot||0,s);path('M-30-96H30V-40L86 60Q92 92 58 92H-58Q-92 92-86 60L-30-40Z','#dff6ff66');path('M-56 8H56L82 60Q88 88 58 88H-58Q-88 88-82 60Z','#2fd0a0');for(let i=0;i<6;i++){const k=frac(T*.5+i/6);dot(-46+i*18,78-90*k,5+6*rand(i),'#c8ffe8')}path('M-30-96H30V-40L86 60Q92 92 58 92H-58Q-92 92-86 60L-30-40Z','#ffffff',7);box(-42,-112,84,20,'#ffffff',8);done()}
function fBieuTuong(k,x,y,s){if(k===0)fBinh(x,y,s*.9);else if(k===1)fTeBao(x,y,92*s,{c:'#ffb04a',seed:3,phu:.5});else if(k===2)fNao(x,y,s*.9);else{at(x,y+20*s,.5,s*.72);rocket(0,0,1,0,{fire:1});done()}}
// người mặc đồ phi hành
function fPhiHanh(i,x,y,s,o={}){folk(i,x,y,s,{...o,c:{top:'#f4f0ff',leg:'#cfc8ea',...(o.c||{})},hat(){g.save();fade(.28);dot(2,-172,86,'#bff0ff');g.restore();ring(2,-172,86,'#ffffff',12);ring(2,-172,72,'#ffffff88',5,3.6,4.6);box(-50,-104,104,24,'#ff8a3d',11)}})}
// xe tự hành trên Sao Hỏa: đầu là máy quay, có tay khoan
function fXeSaoHoa(x,y,s,o={}){const {q=0,look=[-.6,.2],tay=[-420,-120],dir=1,nga=0,mood=0,shut}=o;at(x,y,0,s*dir,s);softShadow(0,6,330,34,.45);
  const w=(X)=>{at(X,-58,q);dot(0,0,58,'#1c1433');for(let i=0;i<10;i++){at(0,0,i*TAU/10);box(-9,-64,18,16,'#3a2f5a',3);done()}dot(0,0,38,'#b9b2d8');for(let i=0;i<6;i++){at(0,0,i*TAU/6);box(-4,-36,8,30,'#5a4f80',3);done()}dot(0,0,12,'#ff8a3d');done()};
  line(-210,-150,-230,-60,'#8d86b0',18);line(-210,-150,0,-120,'#8d86b0',18);line(0,-120,220,-60,'#8d86b0',18);line(0,-120,0,-60,'#8d86b0',18);w(-230);w(0);w(224);
  // thùng nhiệt điện phía sau
  at(262,-212,.35);for(let i=0;i<5;i++)box(-52+i*22,-46,13,92,'#4a4468',3);box(-56,-26,116,52,'#6a628c',10);done();
  path('M-250-196H250L226-120H-222Z','#b9b2d8');path('M-262-262H262V-190H-262Z','#ffffff');path('M60-262H262V-190H60Z','#e2dcf4');box(-262,-262,524,16,'#ffd35c');box(-210,-236,86,34,'#1c1259',5);box(-196,-229,58,20,'#6fe3ff',3);for(let i=0;i<4;i++)dot(40+i*46,-218,9,'#8d86b0');curve(170,-262,190,-330,236,-338,'#dfe3f5',7);dot(238,-338,12,'#ff4f8f');
  // cột và đầu
  box(-196,-440,34,184,'#d9d4ee',8);box(-184,-440,12,184,'#ffffff',5);at(-180,-470,nga);box(-108,-66,216,122,'#c9c2e4',24);box(-108,-72,216,118,'#ffffff',24);box(-108,-72,216,26,'#ff8a3d',14);eye(-44,-4,42,{look,shut:shut??blink(T,7)});eye(56,0,27,{look,shut:shut??blink(T,7)});ring(-44,-4,44,'#1c1433',9);ring(56,0,29,'#1c1433',7);if(mood)curve(-86,-62-10*mood,-44,-74-6*mood,-6,-54,'#1c1433',9);done();
  const h=limb(-240,-190,tay[0],tay[1],140,140,1,'#8d86b0',26);limb(-240,-190,tay[0],tay[1],140,140,1,'#dfe3f5',14);if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}else{dot(h[0],h[1],34,'#6a628c');dot(h[0],h[1],20,'#ff8a3d')}done()}
// đồng cỏ sân bóng dưới đèn
function fCo(y,o={}){const {dx=0,c1='#1f8a4a',c2='#279c55'}=o;box(-2600,y,9000,1400,c1);for(let i=-3;i<20;i++){const x=i*520-((dx%1040)+1040)%1040;poly([[x,y],[x+260,y],[x+180,y+900],[x-160,y+900]],c2)}box(-2600,y,9000,10,'#8fe8a0')}
function fKhanDai(y,o={}){const {dx=0,c=['#0f3f5a','#134a68'],n=17,im=0}=o;for(let r=0;r<4;r++){box(-400,y+r*64,2720,70,c[r%2]);for(let i=0;i<n;i++){const x=((i*125+r*62-dx)%2125+2125)%2125-100,yy=y+34+r*64-(im?0:14*abs(sin(T*5+i+r))),q=['#ffcf5a','#7ad7ff','#ff9cc4','#8fe8a0','#ffe9c0'][(i*3+r)%5];dot(x,yy,24,dark(q,.2));dot(x-6,yy-6,15,q);dot(x-7,yy,3.2,'#12304a');dot(x+7,yy,3.2,'#12304a')}}}
function fDenSan(x,y,s=1){at(x,y,0,s);line(0,0,0,700,'#0a2a40',22);box(-120,-50,240,130,'#0a2a40',14);for(let i=0;i<8;i++)dot(-81+i%4*54,-14+floor(i/4)*54,20,'#fffbe0');glow(0,10,330,'#fff6c0',.5);done()}
// tay găng từ trên trời vồ xuống
function fVo(x,y,s,o={}){const {rot=0,xoe=0}=o;at(x,y,rot,s);box(-58,-1500,116,1420,'#8e1230',30);box(-58,-1500,78,1420,'#d8203f',30);at(0,0,PI);fGang(0,0,1,1.3);done();done()}
