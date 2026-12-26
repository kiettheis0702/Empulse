// ===== ĐỒ NGHỀ NỬA SAU: găng tay, ghế lái, tầng tên lửa, vệ tinh các loại, bóng người =====
// găng tay to: k='dam' nắm đấm (đốt tay ở trên), 'xoe' xòe đủ ngón, tay áo kéo xuống dưới. dir=-1 lật
function gang(x,y,s,rot=0,o={}){const {k='xoe',dir=1,cup=[]}=o;at(x,y,rot,s*dir,s);
  path('M-92 150L-120 760H120L92 150Z',XA);path('M20 150L30 760H120L92 150Z',XA2);box(-116,120,232,74,CT,24);box(30,120,86,74,CT2,24);box(-116,146,232,14,KEM,6);
  if(k==='dam'){path('M-104 130C-128 60-122-40-96-70H92C118-40 122 60 100 130Z',KEM);path('M30 130C50 40 60-30 40-70H92C118-40 122 60 100 130Z','#ffdcae');for(let i=0;i<4;i++){box(-104+i*52,-104+(i===1||i===2?-10:0),50,120,i===3?'#ffdcae':KEM,24);box(-96+i*52,-96+(i===1||i===2?-10:0),18,30,'#ffffff',9);curve(-100+i*52,16,-80+i*52,26,-58+i*52,16,'#dba873',5)}path('M-118 20C-150 30-140 100-70 92C-20 86 20 70 26 44C30 20-10 20-40 34Z',KEM);curve(-60,92,0,84,24,54,'#dba873',6)}
  else{const N=[[-84,-60,-.34,150],[-36,-86,-.11,182],[16,-90,.09,190],[66,-70,.3,164]];N.forEach(([a,b,r,L],i)=>{at(a,b,r);const h=cup[i]?L*.42:L;box(-26,-h,52,h+60,i>1?'#ffe6c2':KEM,26);box(-18,-h+10,14,30,'#ffffff',7);if(cup[i])curve(-22,-4,0,8,22,-4,'#dba873',6);done()});at(104,40,.95);const h=cup[4]?64:128;box(-28,-h,56,h+50,'#ffdcae',28);done();path('M-112-50C-124 40-112 100-92 134H92C122 96 122 10 98-56Q0-96-112-50Z',KEM);path('M50-66Q80-64 98-56C122 10 122 96 92 134H30C80 80 84 0 50-66Z','#ffdcae');curve(-70,40,-10,70,60,30,'#dba873',6)}
  done()}
// ghế lái: q = góc quay, 0 nhìn từ trước (trống), PI nhìn từ sau. gốc ở chân ghế
function ghe(x,y,s,q=0,o={}){const {c='#e0603a',bui=1,dai=1}=o,k=cos(q),n=sin(q),a=abs(k),w=150*a+70*abs(n),F=k>0;at(x,y,0,s);
  box(-70,-14,140,20,MUC,10);box(-16,-110,32,104,THEP2,8);box(-16,-110,12,104,THEP,6);
  const pan=()=>{box(-w*.56+n*46,-150,w*1.12,56,dark(c,.12),22);box(-w*.56+n*46,-150,w*1.12,24,lite(c,.14),14)},lung=()=>{box(-w/2-n*34,-392,w,262,F?c:dark(c,.2),34);box(-w*.3-n*36,-462,w*.6,82,F?lite(c,.1):dark(c,.28),24);
    if(F){box(-w*.36-n*34,-372,w*.72,214,lite(c,.16),24);for(let i=1;i<4;i++)line(-w*.32-n*34,-372+i*52,w*.32-n*34,-372+i*52,dark(c,.12),6);if(dai){save();fade(a);curve(-w*.4,-380,-w*.1+14*sin(T*1.7),-270,w*.5+20*sin(T*1.3),-210,'#2a2f45',14);box(w*.5+20*sin(T*1.3)-14,-226,34,30,THEP,6);done()}}
    else{box(-w*.34-n*34,-366,w*.68,150,dark(c,.36),20);for(let i=0;i<3;i++)box(-w*.24-n*34,-346+i*38,w*.48,14,dark(c,.5),7)}};
  F?(lung(),pan()):(pan(),lung());for(const d of[-1,1])box(d*w*.56-13+n*20,-214,26,70,dark(c,.4),10);
  if(bui){save();fade(.5*bui);for(let i=0;i<9;i++)oval((rand(i)-.5)*w*.9-n*20,-150+4*rand(i+3),18,5,'#d8cbb0');oval(-n*36,-460,w*.26,9,'#e8dcc4');done()}done()}
// tầng tên lửa đã dùng: dài 640, dọc theo x, loa phụt bên trái. ngu = có mặt ngủ
function tang(x,y,s,rot=0,o={}){const {ngu=0,c='#e8e2d2',c2='#a59c90',v=CT,shut=1,look=[0,0]}=o;at(x,y,rot,s);
  path('M-320-50L-420-96V96L-320 50Z','#5e6b7a');path('M-320 6L-420 14V96L-320 50Z','#424d5c');oval(-420,0,26,96,'#2c3543');oval(-420,0,15,70,'#1a212d');
  box(-330,-100,640,200,c,26);box(-330,30,640,70,c2,22);box(-330,20,640,26,mix(c,c2,.5));box(-330,-100,640,40,lite(c,.5),20);path('M296-100Q352-60 352 0T296 100Z',lite(c,.2));path('M340 20Q340 70 296 100H270V20Z',c2);
  box(-250,-100,44,200,v);box(-250,30,44,70,dark(v,.3));box(230,-100,22,200,'#4c5a6c');for(let i=0;i<7;i++)dot(-170+i*62,-78,5,'#8a8278');for(let i=0;i<10;i++)oval(-290+rand(i+2)*560,-60+120*rand(i+9),9+16*rand(i),5+6*rand(i+3),'#8b7e72',.4);line(-190,86,200,86,'#6d655c',6);
  if(ngu){for(const d of[-1,1])if(shut<1)eye(40+d*46,-14,28,{look,shut,iris:MUC});else curve(40+d*46-28,-14,40+d*46,10,40+d*46+28,-14,MUC,8);mouth(40,30,30,{smile:.15,open:shut<1?.4:.12+.12*sin(T*2),c:MUC});if(shut>=1)for(let i=0;i<3;i++){const u=frac(T*.3+i/3);mo(sin(u*PI)*.9,()=>ring(110+140*u,-110-150*u+10*sin(u*8),10+26*u,'#dff4ff',6))}}done()}
// vệ tinh đủ loại, song = còn sống (đèn sáng, màu tươi)
function vt(i,x,y,s,rot=0,o={}){const {song=1}=o,k=max(0,floor(i))%6,C=c=>song?c:mix(c,'#5d6b7a',.62);if(k===0)return iri(x,y,s*.62,rot,{mat:0,den:song});if(k===1)return kos(x,y,s*.62,rot,{mat:0,chet:song?0:1,can:.35});at(x,y,rot,s);
  if(k===2){for(const d of[-1,1]){line(0,0,d*90,0,C(THEP2),8);pin(d*160,0,150,64,0,{c:C('#2c6fd2'),c2:C('#1c479c'),n:3})}box(-46,-56,92,112,C('#f1ede2'),10);box(10,-56,36,112,C('#b9b3a4'),8);oval(0,-74,44,16,C('#dfe9ee'));line(0,-74,0,-104,C(THEP),5);dot(0,-106,7,song?'#8ff2ff':'#56616e')}
  else if(k===3){box(-60,-26,120,52,C('#f6c64a'),8);box(-60,4,120,22,C('#cf8f1f'),6);pin(0,-120,96,150,0,{c:C('#3a62c4'),c2:C('#22397f'),n:5});box(-6,-46,12,24,C(THEP2));dot(-36,-6,8,song?'#7dff9a':'#4a5560')}
  else if(k===4){poly([[-54,-60],[54,-60],[72,40],[-72,40]],C('#e9edf0'));poly([[10,-60],[54,-60],[72,40],[16,40]],C('#aebac6'));for(const d of[-1,1])pin(d*130,-10,110,52,d*.5,{c:C('#2f86a8'),c2:C('#1b566f'),n:3});path('M-44 40Q0 96 44 40Z',C('#d6cfe0'));dot(0,-30,11,song?CT:'#4a5560')}
  else{box(-90,-20,180,40,C('#d2d9e0'),20);box(-90,2,180,18,C('#8e9aa8'),9);for(let j=0;j<4;j++)box(-70+j*38,-58,26,40,C('#2c6fd2'),3);line(60,20,96,70,C(THEP2),6);line(-60,20,-96,70,C(THEP2),6);dot(78,0,8,song?'#ff6a5a':'#4a5560')}done()}
// bóng người đứng, chỉ là hình khối một màu; tay=1 giơ tay phải
function bong(x,y,s,c,o={}){const {tay=0,ngoi=0,q=0}=o;at(x,y,0,s);if(!ngoi)path('M-40-150L-34 0H-6L0-90L6 0H34L40-150Z',c);path('M-58-120C-66-220-40-256 0-256C40-256 66-220 58-120Q0-104-58-120Z',c);box(-13,-280,26,40,c);oval(0,-308,38,44,c);if(tay>0){line(44,-226,lerp(66,60,tay),lerp(-130,-300,tay),c,26);line(lerp(66,60,tay),lerp(-130,-300,tay),lerp(70,72+q,tay),lerp(-60,-390,tay),c,22);dot(lerp(70,72+q,tay),lerp(-60,-396,tay),17,c)}else line(46,-226,64,-120,c,24);line(-46,-226,-62,-120,c,24);done()}
// tờ biên bản nhìn thẳng, gốc giữa tờ, khổ 900×1100
function toKhai(x,y,s,rot,o={}){const {ve}=o;at(x,y,rot,s);box(-456,-556,936,1136,'#0b1c3044',26);box(-480,-580,960,1150,'#a8642f',26);box(-446,-530,892,1060,KEM,8);poly([[446,530],[446,440],[356,530]],'#e3cfa8');box(-140,-616,280,72,THEP2,18);box(-140,-616,280,34,THEP,16);for(let i=0;i<12;i++)box(-420+i*70,-500,62,40,i%2?'#ffe0b0':CT,5);ve&&ve();done()}
const nhanh=(x,y,s,c='#ffffff')=>{at(x,y,0,s);path('M0-60C10-10 60 0 60 0C10 10 0 60 0 60C-10 10-60 0-60 0C-10-10 0-60 0-60Z',c);done()};
