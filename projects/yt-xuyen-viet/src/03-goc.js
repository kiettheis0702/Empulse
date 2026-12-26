// CÁC GÓC MÁY KHÁC của chiếc xe: từ sau, từ trước, từ nóc, ghế sau nhìn tới, gương bên, đường uốn nhìn từ trên cao
function xeSau(x,y,s,o={}){                                                        // đuôi xe. gốc: mặt đường, giữa xe
  const {khach,den=0,vay,r=0,hang=1,binh=1,non=1,co=1,vayPhai=0}=o;at(x,y,r,s);softShadow(0,6,112,18,.45);box(-86,-34,38,42,'#0f0c2a',10);box(48,-34,38,42,'#0f0c2a',10);
  g.beginPath();g.moveTo(-98,-22);g.lineTo(-100,-84);g.quadraticCurveTo(-98,-98,-84,-98);g.lineTo(84,-98);g.quadraticCurveTo(98,-98,100,-84);g.lineTo(98,-22);g.closePath();fill(vgrad(-98,-20,XE.than,XE.than2));
  path('M-86-94L-66-170Q-62-180-52-180H52Q62-180 66-170L86-94Z',XE.than2);path('M-72-98L-55-164H55L72-98Z','#22346b');
  clip(()=>poly2([[-72,-98],[-55,-164],[55,-164],[72,-98]]),()=>{box(-80,-170,160,80,'#8fd9ee');box(-56,-128,40,40,'#5a2d5e',10);box(16,-128,40,40,'#5a2d5e',10);if(co)dot(34,-126,17,NGUOI.toc);if(co&&non)ring(34,-126,23,'#e9fdff',3);if(khach)khach();poly([[-50,-170],[-26,-170],[-52,-90],[-80,-90]],'#ffffff44')});
  box(-90,-66,180,30,XE.go,5);box(-90,-66,180,8,XE.go3,4);for(let i=0;i<4;i++)curve(-80+i*44,-48,-62+i*44,-54,-44+i*44,-47,XE.go2,2.5);box(-28,-60,56,20,'#fff0d2',4);
  for(const d of[-1,1]){box(d*84-11,-94,22,26,'#ff4b4b',5);box(d*84-7,-90,10,8,'#ffb0a0',3);if(den)glow(d*84,-80,70,'#ff5a4b',.8*den)}
  box(-104,-36,208,15,XE.xich,7);box(-104,-27,208,6,'#8c9cc2',3);box(-62,-192,124,9,XE.xich,4);
  if(hang){box(-58,-232,46,40,'#ef4668',7);box(-58,-232,46,10,'#ff8a9a',6)}if(binh){box(-6,-226,62,34,'#2f6df0',17);box(-6,-226,62,12,'#7fb0ff',8);dot(26,-209,13,'#1d49b8');dot(26,-209,7,'#7fb0ff')}
  if(vay!=null){const a=.35*sin(vay*9),d=vayPhai?-1:1;curve(-52*d,-120,-120*d,-130,(-150+40*a)*d,-200,VK.hong.b,9);dot((-150+40*a)*d,-202,13,VK.hong.a)}done()}
function xeTruoc(x,y,s,o={}){                                                      // mũi xe nhìn thẳng. lai: tùy chọn cho người lái, khach: vẽ ghế bên
  const {lai={},khach,den=0,r=0,binh=1,hang=1,xuong=0}=o;at(x,y,r,s);softShadow(0,8,190,26,.5);box(-150,-60,58,68,'#0f0c2a',16);box(92,-60,58,68,'#0f0c2a',16);
  if(hang){box(-86,-392,84,62,'#ef4668',10);box(-86,-392,84,16,'#ff8a9a',9)}if(binh){box(10,-380,92,50,'#2f6df0',25);box(10,-380,92,18,'#7fb0ff',12);dot(56,-355,20,'#1d49b8');dot(56,-355,11,'#7fb0ff')}box(-108,-332,216,12,XE.xich,5);
  path('M-150-176L-112-302Q-108-318-92-318H92Q108-318 112-302L150-176Z',XE.than2);path('M-128-182L-96-298H96L128-182Z','#22346b');
  clip(()=>poly2([[-128,-182],[-96,-298],[96,-298],[128,-182]]),()=>{box(-140,-300,280,130,'#7fc9e0');box(-92,-262,66,90,'#5a2d5e',16);box(26,-262,66,90,'#5a2d5e',16);if(o.co!==0)taiXe(58,-196,.62,{dir:-1,...lai});if(khach)khach();poly([[-80,-300],[-40,-300],[-100,-180],[-140,-180]],'#ffffff33');poly([[10,-300],[22,-300],[-38,-180],[-50,-180]],'#ffffff33')});
  g.beginPath();g.moveTo(-160,-40);g.lineTo(-164,-140);g.quadraticCurveTo(-160,-180,-128,-184);g.lineTo(128,-184);g.quadraticCurveTo(160,-180,164,-140);g.lineTo(160,-40);g.closePath();fill(vgrad(-184,-40,XE.sang,XE.than,XE.than2));path('M-120-184Q0-160 120-184L128-150Q0-124-128-150Z',lite(XE.than,.2));
  box(-92,-122,184,54,'#120b30',12);for(let i=0;i<9;i++)box(-84+i*19,-116,10,42,'#8c9cc2',3);dot(0,-95,17,XE.kem);dot(0,-95,10,'#ef4668');
  for(const d of[-1,1]){dot(d*126,-98,31,XE.xich);dot(d*126,-98,24,'#fff7d0');dot(d*126-7,-105,8,'#ffffff');if(den)glow(d*126,-98,150,'#fff2a8',.8*den)}
  box(-174,-56,348,24,XE.xich,11);box(-174,-42,348,9,'#8c9cc2',4);box(-38,-60,76,30,'#fff0d2',5);for(const d of[-1,1])oval(d*176,-196,20,15,XE.than2);done()}
function xeNoc(x,y,s,a=0,o={}){                                                    // nhìn thẳng từ trên xuống, đầu xe hướng lên
  const {binh=1,hang=1,den=0}=o;at(x,y,a,s);box(-62,-126,140,268,'#0b032255',34);for(const d of[-1,1])for(const yy of[-92,66])box(d*62-9,yy,18,46,'#0f0c2a',6);
  g.fillStyle=hgrad(-68,68,XE.than2,XE.than,XE.sang,XE.than,XE.than2);g.beginPath();g.roundRect(-68,-138,136,276,32);g.fill();path('M-52-120Q0-136 52-120L56-66Q0-80-56-66Z',lite(XE.than,.22));path('M-56-64Q0-80 56-64L48-26Q0-36-48-26Z','#22346b');path('M-50-60Q-20-70-6-71L-18-32Q-34-31-46-28Z','#8fd9ee');
  box(-50,-24,100,136,XE.kem,14);box(-50,-24,100,20,'#ffffff',10);path('M-46 114H46L52 128H-52Z','#22346b');for(let i=0;i<4;i++)box(-54,-10+i*32,108,6,'#8c9cc2',3);
  if(hang){box(-44,-4,40,50,'#ef4668',7);box(-44,-4,40,12,'#ff8a9a',6);box(-42,54,34,32,'#ffd34d',5)}if(binh){box(4,-8,36,96,'#2f6df0',18);box(8,-4,12,88,'#7fb0ff',6);box(4,12,36,7,'#fff');box(4,62,36,7,'#fff');box(15,-20,14,14,'#ffc531',4)}
  box(-62,-138,28,12,'#fff7d0',5);box(34,-138,28,12,'#fff7d0',5);box(-62,128,30,9,'#ff4b4b',4);box(32,128,30,9,'#ff4b4b',4);for(const d of[-1,1])oval(d*76,-58,13,8,XE.than2);
  if(den)for(const d of[-1,1]){g.save();fade(.4*den);poly([[d*48-10,-138],[d*48+10,-138],[d*48+90,-430],[d*48-90,-430]],vgrad(-430,-138,alpha('#fff4b8',0),'#fff4b8'));g.restore()}done()}
function duongUon(o={}){                                                           // đường uốn nhìn từ trên cao phía sau; trả về hàm P(u) → [x,y,nửa bề rộng]
  const {hz=330,tr=0,c=CAU,cong=300,cong2=90,x0=960,rong=300,day=860,pha=1.1,tru=1,seed=0}=o;
  const P3=u=>{const q=u*u;return[x0+(cong*sin(u*5.2+tr*.5+pha)*(1-u)+cong2*sin(u*9+seed)*(1-u)*u)*1.5,hz+4+q*day,7+q*rong]};
  const bo=(f,cc)=>{g.beginPath();for(let i=0;i<=50;i++){const[a,b,w]=P3(i/50);g.lineTo(a-w*f,b)}for(let i=50;i>=0;i--){const[a,b,w]=P3(i/50);g.lineTo(a+w*f,b)}g.closePath();fill(cc)};
  g.save();g.translate(30,46*tru);fade(.26);bo(1.05,'#0b1c4a');g.restore();if(tru)for(let i=0;i<22;i++){const u=vong(i/22+tr*.05,1),[a,b,w]=P3(u);if(b<1080)for(const d of[-1,1])box(a+d*w*.86-w*.05,b,w*.1,20+w*.55,c.tru2)}
  bo(1.12,c.ben);bo(1,c.ast);bo(.94,c.ast2);bo(.9,c.ast);for(let i=0;i<34;i++){const u=vong(i/34+tr*.05,1),[a,b,w]=P3(u),[a2,b2,w2]=P3(min(1,u+.012));poly([[a-w*.03,b],[a+w*.03,b],[a2+w2*.03,b2],[a2-w2*.03,b2]],c.vach)}return P3}
function xeTrenDuong(P3,u,o={}){const[a,b,w]=P3(u),[c]=P3(u-.06);xeSau(a+w*.42,b,w/170,{r:(c-a)*.0006,...o})}
function xeToi(P3,u,o={}){const[a,b,w]=P3(u);xeTruoc(a-w*.42,b,w/300,o)}            // xe chạy ngược về phía máy quay
function sauVai(o={}){                                                             // ngồi ghế sau nhìn qua vai người lái ra kính trước
  const {ngoai,km,khach,lai={},toi=0,sang='#ffd98a',lac=0,truoc}=o,K=()=>{g.moveTo(180,70);g.quadraticCurveTo(960,20,1740,70);g.quadraticCurveTo(1800,76,1812,130);g.lineTo(1880,690);g.quadraticCurveTo(960,630,40,690);g.lineTo(108,130);g.quadraticCurveTo(120,76,180,70);g.closePath()};
  bg(mix('#0b6d78','#0b1c3a',toi),mix('#0a4557','#081230',toi));clip(K,()=>{ngoai&&ngoai()});g.beginPath();K();pen('#083a4c',30);g.beginPath();K();pen(mix(XE.kem2,'#5a5f86',toi),8);
  g.beginPath();g.moveTo(-40,716);g.quadraticCurveTo(960,630,1960,716);g.lineTo(1960,1100);g.lineTo(-40,1100);g.closePath();fill(vgrad(660,1000,mix(XE.than,'#1c3a5f',toi),mix('#0a4f60','#0d1f44',toi)));g.beginPath();g.moveTo(-40,716);g.quadraticCurveTo(960,630,1960,716);pen(mix(XE.sang,'#4a78a5',toi),9);
  if(km!=null){if(toi)glow(960,760,320,sang,.35);dongHo(1085,768,.6,km,{})}
  line(960,0,960,92,'#120b30',14);box(800,70,320,96,'#120b30',34);box(812,82,296,72,'#33507e',26);clip(()=>g.roundRect(812,82,296,72,26),()=>{const e=lai.guong||[.2,0];oval(960,132,120,60,NGUOI.da);eyes(960,116,20,{gap:3,look:e,bc:NGUOI.toc,mood:lai.mood||0,shut:lai.ngu?1:undefined})});
  // vô lăng và hai lưng ghế
  at(600,830,lac);ring(0,0,230,'#2a1c4a',36);ring(0,0,230,'#4c3b74',12,-2.7,-.5);done();for(const d of[-1,1]){const hx=600+d*188+10*lac,hy=770;limb(600+d*150,1030,hx,hy,170,170,d,mix(NGUOI.ao2,'#4a3a6a',toi*.5),66);box(hx-26,hy-34,52,68,mix(NGUOI.da,'#5a4060',toi*.4),24)}
  const gx=600+(lai.ngh||0)*220;at(gx,640,lai.ngh||0);oval(0,10,118,122,NGUOI.toc);path('M-96-20C-70-120 60-140 104-30C60-70-40-80-96-20Z',NGUOI.toc2);if(lai.non!==0){g.save();fade(.18);dot(0,0,166,'#c9f6ff');g.restore();ring(0,0,166,'#e9fdff',10);ring(0,0,142,'#ffffffaa',14,-2.6,-1.9)}done();
  for(const x of[600,1330]){path(`M${x-250} 1120V880Q${x-244} 800 ${x-150} 796H${x+150}Q${x+244} 800 ${x+250} 880V1120Z`,mix('#5a2d5e','#1c1440',toi));path(`M${x-214} 1120V892Q${x-208} 830 ${x-140} 828H${x+140}Q${x+208} 830 ${x+214} 892V1120Z`,mix('#7a3d72','#2a1d55',toi));box(x-92,712,184,112,mix('#7a3d72','#2a1d55',toi),40);box(x-92,712,184,26,mix('#a9618f','#40306f',toi),20)}
  if(khach)khach();if(truoc)truoc()}
function guongBen(o={}){                                                           // gương chiếu hậu bên hông xe: ngoai = cảnh vụt qua, trong = cảnh trong gương
  const {ngoai,trong,gx=1120,gy=470,s=1}=o;ngoai&&ngoai();path('M-20 1100V760L700 700L820 1100Z',XE.than);path('M-20 770L700 706L708 732L-20 800Z',XE.sang);path('M-20-20H120L640 700L560 712L-20 40Z',XE.than2);path('M-20 60L540 712L-20 760Z','#22346b');path('M-20 200L330 610L250 636L-20 330Z','#8fd9ee55');box(-20,900,790,110,XE.go);box(-20,900,790,20,XE.go3);
  at(gx,gy,0,s);path('M-520 250L-300 120L-280 190L-470 330Z',XE.than2);const V=()=>{g.moveTo(-330,-190);g.quadraticCurveTo(-320,-260,-230,-268);g.lineTo(330,-290);g.quadraticCurveTo(430,-280,436,-190);g.lineTo(420,150);g.quadraticCurveTo(410,240,310,250);g.lineTo(-220,240);g.quadraticCurveTo(-320,230,-330,140);g.closePath()};
  g.save();g.translate(14,18);g.beginPath();V();fill('#0b032255');g.restore();g.save();g.scale(1.09,1.1);g.beginPath();V();fill(XE.than);g.restore();g.save();g.scale(1.03,1.03);g.beginPath();V();fill(XE.xich);g.restore();clip(V,()=>{trong&&trong();g.save();fade(.14);poly([[-260,-300],[-120,-300],[-300,260],[-440,260]],'#fff');poly([[60,-300],[110,-300],[-70,260],[-120,260]],'#fff');g.restore()});done()}
// hiện chữ kiểu nảy: phóng và mờ dần cùng lúc nên lúc còn nhỏ thì còn mờ
function chu(x,y,s,size,p,o={}){if(p<=0)return;at(x,y,o.r||0,lerp(.7,1,outBack(p)));g.save();fade(clamp(p*1.4-.4));text(0,0,s,size,{w:900,...o});g.restore();done()}
function gachDuoi(x,y,w,p,c='#ffd84d'){if(p>0)line(x-w/2,y,x-w/2+w*p,y,c,10)}
function hop(x,y,w,h,r,c){box(x+6,y+10,w,h,'#0b032244',r);box(x,y,w,h,c,r)}
function dai(t0,s,ph,len=.6,lead=.15){return s.on(ph,len,lead,inOut)}
function catNgang(k,fn,dir=1){if(k<=0)return;chuMoi(k);if(k>=1){fn();return}g.save();g.beginPath();dir>0?g.rect(W*(1-k),-20,W+40,H+40):g.rect(-40,-20,W*k+40,H+40);g.clip();fn();g.restore()}
function catDoc(k,fn,dir=1){if(k<=0)return;chuMoi(k);if(k>=1){fn();return}g.save();g.beginPath();dir>0?g.rect(-20,H*(1-k),W+40,H+20):g.rect(-20,-20,W+40,H*k+20);g.clip();fn();g.restore()}
function catTron(k,x,y,fn){if(k<=0)return;chuMoi(k);if(k>=1){fn();return}clip(()=>g.arc(x,y,2250*k,0,TAU),fn)}
function moTo(k,fn){if(k<=0)return;g.save();fade(k);fn();g.restore()}
