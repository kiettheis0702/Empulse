// Mốc theo lời đọc: A('L05','luyện') = lúc bắt đầu từ đó (lần xuất hiện thứ n)
const TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nrm=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
function A(l,w,n=1){const L=TL[l];if(!w)return L.start;for(const q of L.words)if(nrm(q.w)===w&&--n===0)return q.start;throw Error('không thấy từ '+w+' trong '+l)}
const E=l=>TL[l].end;
const em=document.getElementById('em'),av=document.getElementById('av');const SFX=[],sf=(t,id,gain=1)=>SFX.push({t:+t.toFixed(3),id,gain});
const SH=[],cam=(x,y,z=1,r=0)=>{g.setTransform(1,0,0,1,0,0);g.translate(540,960);g.rotate(r);g.scale(z,z);g.translate(-x+Math.sin(T*.8)*3,-y+Math.cos(T*.65)*3)};
const shot=(t0,tr,draw,o={})=>SH.push({t0,tr,draw,...o}); // tr: chuyển cảnh VÀO cảnh này (xem trans trong main.js)
const hop=(t0,t1,h)=>{const u=cl((T-t0)/(t1-t0));return Math.sin(u*Math.PI)*h};

// 1 ─ Bến lớp 11, bình minh: cùng nhảy lên vạch xuất phát, rồi một người bước hơn đúng một bước
{const a=A('L01','mà'),b=A('L01','đã'),c=A('L01','trước'),d=A('L01','rồi'),land=.42;
shot(0,'cut',()=>{
  const p=P.dawn,z=K(b-.15,.8);cam(lp(540,512,z),lp(960,1075,z),lp(1,1.1,z));sky(p);
  sun(520,860,205,p);cloud(170,640,.8,p,{dai:1,a:.7});cloud(930,720,.62,p,{dai:1,a:.6});cloud(760,560,.45,p,{dai:1,a:.45});birds(620,610,4,.8,'#5A4A86',26);
  hill(3,1010,70,260,p.L[0],{y1:1200,mist:p.sky[3]});mount([[880,760,210],[1040,860,190],[60,890,230]],1130,p.L[1],{cap:'#FFE3CF',cs:.24});
  flagp(880,764,54,'',{w:46,fh:28,fill:RED});let Y=hill(5,1070,46,220,p.L[2],{y1:1200,mist:p.L[1]});wood(Y,7,46,mc(p.L[2],p.L[3],.5),{s:.3,skip:.35});
  water(1118,H+300,'#54579E',p,{sx:520,sy1:1900,sw:230,hi:'#FFD9B0'});
  // cầu bến
  for(const x of[60,380,700,1020]){rr('#3A2A4E',x-17,1440,34,560);al(.35,()=>rr('#FFB98A',x-17,1440,9,560))}
  F('#8A5A54',[[-300,1452],[1400,1452],[1400,1496],[-300,1496]]);F('#C98A6A',[[-300,1300],[1400,1300],[1400,1452],[-300,1452]]);
  g.strokeStyle='#A56B58';g.lineWidth=5;for(let i=-4;i<20;i++){g.beginPath();g.moveTo(i*92+70,1300);g.lineTo(i*92,1452);g.stroke()}al(.5,()=>F('#FFD2A0',[[-300,1300],[1400,1300],[1400,1307],[-300,1307]]));
  board(118,1312,184,470,['BẾN','LỚP 11'],{z:41,c:'#FFE0A8'});
  F('#FFF7E6',[[690,1306],[726,1306],[618,1450],[576,1450]]); // vạch xuất phát chéo
  const st=cl((T-b)/(c+.1-b)),sx=lp(0,212,eio(st)),L=c+.1,J=T<land?1-T/land:0,by=T>land&&T<a?Math.abs(Math.sin((T-land)*TAU*1.15))*13:0;
  const jump=(x,y,who,e,ex={})=>{const h=(T<land?Math.sin(Math.min(1,(T+.2)/(land+.2))*Math.PI)*190:0);shadow(x+4,y+4,T<land?62:92,T<land?.16:.3);return fig({x,y:y-h-by,s:1.06,who,e,look:[.45,0],wind:.75,
    ...(T<land?{hands:[[-140,-104],[150,-108]],feet:[[-54,-34],[52,-52]],el:[-1,1],fa:[.5,-.3]}:{cr:Math.max(0,1-(T-land)/.18)*46,hands:[[-30,84],[30,76]]}),...ex})};
  // dấu chân cũ
  if(T>b+.12)al(K(b+.12,.25)*.95,()=>{for(const q of[-34,36]){el('#FFDE73',574+q+8,1331,25,8);el('#FFDE73',574+q-24,1331,9,7)}});
  const nx=574+sx,lift=st>0&&st<1;
  jump(nx,1330,'A',T<b?'happy':'smile',T>b?{y:1330,lean:lift?.1:.02,cr:T>L?Math.exp(-(T-L)*9)*26:0,look:T>d+.1?[-.6,0]:[.6,.1],
    feet:[{w:[574-32+212*eio(cl((st-.42)/.58))+0,1330-6-Math.sin(cl((st-.42)/.58)*Math.PI)*26]},{w:[574+34+212*eio(cl(st/.66)),1330-6-Math.sin(cl(st/.66)*Math.PI)*88]}],
    hands:T>d+.1?[[-34,150],[84,-66+Math.sin(T*10)*10]]:[[-60+40*st,140],[64,120-40*Math.sin(st*Math.PI)]]}:{});
  dust(nx+34,1336,L-.02,6,1.1);
  jump(352,1408,'B',T<b?'happy':T<c?'flat':'wow',T>b?{look:[.8,.1],lean:.03+.05*K(c,.3),hands:[[-34,156],mix([32,150],[58,24],K(d,.25))]}:{});
  if(T<land+.3){dust(574,1334,land,6,1);dust(352,1412,land,8,1.2)}
  // thước đo một bước
  const m=K(L+.02,.35);if(m>0){const y=1392,x0=574+34,x1=lp(x0,x0+212,m);halo(()=>{ln(x0,y,x1,y,{w:9,c:OR});for(const x of[x0,x1])ln(x,y-24,x,y+24,{w:9,c:OR})},6);chip('1 BƯỚC',714,1462,YE,pop(d-.05,.3),50)}
  const tg=pop(.5,.3)*(1-K(b-.12,.15));chip('2K10',352,1408-664-by,'#FFFFFF',tg,44);chip('2K10',574,1330-664-by,'#FFFFFF',tg,44);
  chip('BẠN',352,1408-664,TE,pop(A('L01','bạn')-.05,.28),44);
});sf(.02,'whoosh-fast',.4);sf(land,'wood-hit-medium',.8);sf(b,'cloth-swoosh',.4);sf(c+.08,'thud-dull',.45);sf(d,'pop-organic',.5)}

// 2 ─ Võng trưa: gấp "thi đại học" thành máy bay giấy, phóng sang ngọn đồi lớp 12
{const a=A('L02'),f=A('L02','thi'),th=A('L02','là'),ld=A('L02','năm')+.05,e=A('L02','mười');
shot(a-.18,'iris',()=>{
  const p=P.noon;cam(540,960,lp(1.05,1,K(a-.2,2.4,sio)));sky(p);sun(900,600,64,p);cloud(250+T*8,610,.62,p);cloud(720-T*5,700,.42,p,{a:.8});
  mount([[180,770,260],[470,820,220],[980,790,270]],1080,p.L[0],{cap:'#F3FBF7',d:mc(p.L[0],p.L[1],.55)});
  let Y=hill(12,960,40,240,p.L[1],{lit:'#B9E6BE'});wood(Y,3,52,mc(p.L[1],p.L[2],.75),{s:.3,no:x=>x>470&&x<800});
  // đồi lớp 12 ở tít xa
  F(p.L[2],crv([[260,1100],[420,985],[610,880],[790,970],[960,1090],[1200,1160],[1200,1500],[200,1500]],8));al(.6,()=>F('#8ED9A6',crv([[420,985],[610,880],[790,970],[770,968],[612,893],[430,990]],8)));
  F('#F7E6B4',crv([[604,884],[616,884],[650,930],[600,985],[700,1050],[600,1130],[760,1260],[640,1260],[500,1130],[640,1055],[560,985],[632,930],[604,884]],8));
  const wb=kick(ld,26,5)*.12;board(612,886,166,78,['LỚP 12'],{z:38,r:wb,hl:5});
  Y=hill(15,1210,34,300,p.L[3],{lit:'#7ED49A',mist:p.L[4]});wood(Y,9,120,p.L[4],{s:.55,ks:['bui','tron'],no:x=>x>200&&x<860});
  hill(17,1372,10,340,'#2C9A6C',{lit:'#8FDF98',mist:'#12604F',md:560});
  const sw=Math.sin(T*1.7)*.022,bx=kick(th,16,5)*8;
  // hai cây mắc võng
  const trk=(x,d)=>{F('#7A4B34',crv([[x-34,1420],[x-20,1100],[x-26,760],[x+22,760],[x+22,1100],[x+40,1420]],6));F('#5E3728',crv([[x+6,1420],[x+4,1100],[x+4,760],[x+22,760],[x+22,1100],[x+40,1420]],6));const s=Math.sin(T*1.1+x)*5;for(const[q,w,r,c]of[[-70,730,112,'#1F7F62'],[70,720,118,'#1F7F62'],[0,650,128,'#2C9A6C'],[-54+d*20,610,70,'#4DBB7E'],[62,632,48,'#4DBB7E']])el(c,x+q+s,w,r,r*.86)};trk(66,1);trk(884,-1);
  at(470,1000,1,sw,()=>{g.translate(-470,-1000);
    const top=[[84,960],[230,1062],[430,1118+bx],[650,1066],[866,960]],bot=[[84,960],[220,1150],[430,1240+bx],[670,1150],[866,960]];
    halo(()=>poly([...crv(top),...crv(bot).reverse()],{fill:'#F2694B',w:7}),7);
    const fk=cl((T-f)/.3),tt=cl((T-th)/.16),gone=T>th+.1;
    const hd_=gone?mix([500,900],[330,1130],K(th+.35,.4)):mix([384,950],T>f?[330,900]:[384,950],K(f+.05,.3));
    const Q=fig({hip:[432,1150+bx],x:432,y:1390,s:1,f:1,who:'B',pack:false,lean:-1.12,nod:.5,e:T<th?'smirk':T<ld?'joy':'chill',look:T<th?[.7,-.2]:[.7,-.5],feet:[{w:[668,1090+bx]},{w:[640,1062+bx]}],fa:[-1.1,-1.1],hands:[{w:[196,1070]},{w:hd_}],el:[-1,0],over:true,tl:92,wind:.05});
    // tờ giấy → máy bay
    if(!gone){const k=1-.75*Math.sin(cl(fk)*Math.PI);if(T<f+.15)sheet(hd_[0]+18,hd_[1]-62,150*1,180*k,.06,k>.7?['THI','ĐẠI HỌC']:[],{z:27,n:2});else plane(hd_[0]+16,hd_[1]-22,-.25,1.05*lp(.6,1,cl(fk*1.6-.6)))}
    halo(()=>poly([...crv([[84,960],[222,1096],[430,1178+bx],[668,1100],[866,960]]),...crv(bot).reverse()],{fill:'#FF8A5E',w:7}),0);if(!HL){for(let i=0;i<6;i++){const x=200+i*92,m=1-Math.pow((x-440)/320,2);ln(x,1075+92*m*.9+bx,x+8,1090+142*m*.9+bx,{c:'#FFE1B8',w:8,j:.5})}}
  });
  if(T>th+.1){const u=cl((T-th-.1)/(ld-th-.1)),q=u<1?sio(u):1,x=lp(520,694,q)+Math.sin(q*Math.PI)*110,y=lp(900,770,q)-Math.sin(q*Math.PI)*170,s=lp(1.05,.36,q);
    g.setLineDash([4,20]);g.lineCap='round';g.lineWidth=7;g.strokeStyle='#FFFFFF';g.beginPath();for(let i=0;i<=20;i++){const v=q*i/20,X=lp(520,694,v)+Math.sin(v*Math.PI)*110,Yy=lp(900,770,v)-Math.sin(v*Math.PI)*170;i?g.lineTo(X,Yy):g.moveTo(X,Yy)}g.globalAlpha=1-K(ld+.5,.5);g.stroke();g.globalAlpha=1;g.setLineDash([]);
    plane(x,y,lp(-.7,2.2,q)-(u>=1?.5:0),s)}
  // chim đậu lên mũi giày
  const bk=K(e-.25,.45,eo);if(T>e-.25)at(lp(1010,664,bk),lp(700,1040+bx,bk),1,0,()=>halo(()=>{poly(crv([[-26,-8],[-6,-30],[22,-26],[26,-6],[4,8],[-26,-8]],6),{fill:'#FFD34D',w:5});poly([[-24,-20],[-40,-12],[-22,-10]],{fill:OR,w:4});if(!HL)el(INK,-10,-19,3.6)},5));
  at(196,1392,1,.1,()=>halo(()=>{box(-46,-150,92,152,30,{fill:OR,w:8});box(-30,-68,60,52,12,{fill:OR2,w:6});cur([[-14,-148],[0,-176],[16,-148]],{w:8});if(!HL)ln(-26,-104,26,-104,{c:OR2,w:8})},7));at(312,1402,1,-.02,()=>halo(()=>{box(-62,-22,124,22,5,{fill:'#5CC3F2',w:6});box(-52,-44,112,22,5,{fill:YE,w:6});box(-58,-64,104,20,5,{fill:'#FF8A5E',w:6})},6));
  F(ca('#8FDF98',.35),crv([[-60,1560],[260,1500],[700,1530],[1140,1470],[1140,1620],[640,1660],[200,1620],[-60,1700]],8));grass(21,1424,'#1F8A60',{h:44});grass(24,1640,'#137055',{h:66,gap:46});flowers(22,1480,['#FFFFFF','#FFD34D','#FF8FA3'],{gap:92,dy:230,h:56,r:11});frame_('#0F5A4B',{s:.75});
},{c:[520,860]});sf(a-.16,'swipe-organic',.45);sf(f,'page-turn-crisp',.6);sf(th+.05,'whoosh-fast',.55);sf(ld,'pop-hand',.6)}

// 3a ─ Người đi trước đứng trên mỏm đá: mở bản đồ, rồi đưa ống nhòm lên
const lookBg=(p,px)=>{sky(p);sun(240-px*.04,640,70,p);cloud(820-px*.1,620,.6,p);cloud(420-px*.12,760,.4,p,{a:.85});};
{const a=A('L03'),m=A('L03','bạn'),b=A('L03','tìm'),c=A('L03','ngành');
shot(a-.14,'plane',()=>{
  const p=PM(P.noon,P.gold,.45);cam(lp(560,520,K(b,.7)),960,lp(1,1.04,K(b,.7)));lookBg(p,0);
  mount([[760,770,230],[560,860,190],[1010,830,220]],1120,p.L[0],{cap:'#FFF9E6'});let Y=hill(31,1010,50,250,p.L[1],{lit:lt(p.L[0],.3)});wood(Y,4,54,mc(p.L[1],p.L[2],.8),{s:.32});city(905,1026,.42,mc(p.L[1],p.L[3],.55),{n:7});
  Y=hill(33,1130,56,270,p.L[2],{lit:lt(p.L[1],.25)});wood(Y,5,74,p.L[3],{s:.5,cc:mc(p.L[3],OR,.35)});
  g.fillStyle='#CFEFF0';g.beginPath();g.moveTo(690,1120);g.bezierCurveTo(940,1200,600,1290,900,1480);g.lineTo(1160,1480);g.bezierCurveTo(780,1300,1010,1200,712,1120);g.fill();
  Y=hill(35,1330,40,300,p.L[3],{lit:lt(p.L[2],.25),mist:p.fg});wood(Y,6,96,p.L[4],{s:.72,x0:560});
  // mỏm đá
  F('#8E7B8F',[[-200,1352],[470,1352],[640,1300],[700,1318],[668,1420],[720,1500],[640,1640],[700,2000],[-200,2000]]);F('#6E5E7C',[[-200,1420],[300,1400],[520,1420],[668,1420],[720,1500],[640,1640],[700,2000],[-200,2000]]);F('#B5A1A6',[[-200,1352],[470,1352],[640,1300],[700,1318],[500,1372],[-200,1376]]);F('#5B4C6B',[[200,1500],[420,1470],[380,1640],[460,1900],[250,2000],[160,1700]]);
  grass(37,1356,p.L[3],{h:40,x1:400,gap:60});
  const un=back(cl((T-m+.1)/.4)),bi=K(b-.1,.32),arr=K(a-.2,.55,eo),x=lp(60,370,arr),wk=T<a+.35?gait(T*13,60,40):{};
  const Q=fig({x,y:1352,s:1.12,who:'A',e:bi>.5?'smile':'joy',look:bi>.5?[.6,-.1]:[.55,.5],lean:.04+.06*bi,nod:.02,wind:.95,...wk,feet:T<a+.35?wk.feet:[[-34,0],{w:[590,1316]}],kn:[1,1],
    hands:T<a+.3?wk.hands:bi>.02?[mix([64,70],[62,-54],bi),mix([148,40],[112,-50],bi)]:[[66,72],[150,42]],el:[0,0],over:true});
  const mk=un*(1-bi);if(T>m-.1&&mk>.02)at(lp(Q.hands[1][0]+6,300,bi),lp(Q.hands[1][1]+30,1300,bi),[mk,lp(1,.6,bi)],.05,()=>halo(()=>{const w=150,h=104;poly([[-w,-h],[-w/3,-h+16],[w/3,-h],[w,-h+16],[w,h+10],[w/3,h-4],[-w/3,h+12],[-w,h]],{fill:'#FFEFC4',w:7});if(HL)return;for(const q of[-1,1])ln(w/3*q,-h+(q<0?14:4),w/3*q,h,{w:3,c:'#D9BC82'});F('#A9DBC2',crv([[-140,20],[-90,-30],[-40,20],[-10,90],[-140,86],[-140,20]],6));F('#9FD3EC',crv([[40,-80],[130,-70],[134,-10],[70,-20],[40,-80]],6));g.setLineDash([12,11]);g.lineWidth=6;g.strokeStyle=RED;g.beginPath();g.moveTo(-110,64);g.bezierCurveTo(-40,-30,20,110,60,20);g.bezierCurveTo(80,-20,60,-40,104,-44);g.stroke();g.setLineDash([]);for(const[X,Yy,c]of[[-104,10,OR],[26,30,TE2],[104,-60,RED]]){el(c,X,Yy,14);F(c,[[X-12,Yy+6],[X+12,Yy+6],[X,Yy+30]]);el('#FFF',X,Yy,5)}},7));
  if(bi>.3){const hx=Q.hd[0]+64,hy=Q.hd[1]+12;at(hx,hy,lp(.5,1.1,bi),-.08,()=>halo(()=>{box(-38,-26,54,52,10,{fill:'#4B4378',w:6});box(10,-34,58,68,12,{fill:'#6C60A8',w:6});box(60,-38,16,76,6,{fill:YE,w:5})},6));star4(hx+92,hy-34,34*pop(b+.25,.3)*(1+.2*Math.sin(T*12)),'#FFFFFF')}
  birds(520,900,3,.7,dk(p.L[2],.4),50);frame_(p.fg,{s:.6});
},{tint:'#8FD6EE'});sf(a-.14,'whoosh-swish-large',.14);sf(m+.16,'book-open',.22);sf(b,'click-mechanical',.4);

// 3b ─ Nhìn qua ống nhòm: ba điểm đến
const B=[c,A('L03','trường'),A('L03','kỳ')];
shot(c-.1,'iris',()=>{
  const p=PM(P.noon,P.gold,.35),hx=kf([[B[1]-.22,0],[B[1]+.16,900],[B[2]-.22,900],[B[2]+.16,1800]],T),mv=Math.abs(hx/900-Math.round(hx/900));
  cam(540+Math.sin(T*1.9)*9,975+Math.cos(T*1.5)*8,lp(1.16,1.22,K(c,3,lin)));lookBg(p,hx);const X=k=>540+900*k-hx;
  mount([-1,0,1,2,3,4].map(i=>[i*520+200-hx*.3,790+hash(i,3)*90,250]),1150,p.L[0],{cap:'#FFFBEA'});let Y=hill(41,1050,40,260,p.L[1],{off:hx*.55,lit:lt(p.L[0],.3)});wood(Y,4,58,mc(p.L[1],p.L[2],.8),{s:.36,off:hx*.55});
  Y=hill(43,1150,18,300,p.L[2],{off:hx,lit:lt(p.L[1],.3)});wood(Y,8,84,p.L[3],{s:.62,off:hx,no:x=>[0,1,2].some(k=>Math.abs(x-X(k))<250)});
  const pt=k=>pop(B[k]+.12,.32);
  // ① khinh khí cầu mang biểu tượng các ngành
  const ball=(x,y,r,c,ic,i)=>{const yy=y+Math.sin(T*1.5+i*2)*10;halo(()=>{ln(x-r*.42,yy+r*.8,x-r*.2,yy+r*1.42,{w:4});ln(x+r*.42,yy+r*.8,x+r*.2,yy+r*1.42,{w:4});box(x-r*.26,yy+r*1.4,r*.52,r*.36,6,{fill:WOOD,w:5});poly(crv([[x,yy-r],[x+r*.8,yy-r*.55],[x+r*.92,yy+r*.15],[x+r*.34,yy+r*.98],[x-r*.34,yy+r*.98],[x-r*.92,yy+r*.15],[x-r*.8,yy-r*.55],[x,yy-r]],7),{fill:c,w:6})},6);el(CRM,x,yy-r*.08,r*.52);at(x,yy-r*.08,r/70,0,ic)};
  const gear=()=>{for(let i=0;i<8;i++)at(0,0,1,i*TAU/8+T*.5,()=>rr(INK,-5,-27,10,14,2));el(INK,0,0,19);el(CRM,0,0,8)},flask=()=>{F(INK,[[-7,-24],[7,-24],[7,-6],[22,22],[-22,22],[-7,-6]]);F('#5CC3F2',[[-9,4],[9,4],[16,18],[-16,18]])},pal=()=>{el(INK,0,0,26,21);for(const[x,y,c]of[[-12,-6,RED],[0,-11,YE],[12,-5,'#5CC3F2'],[-10,8,GR]])el(c,x,y,5)},code=()=>{ln(-10,-14,-24,0,{w:7});ln(-24,0,-10,14,{w:7});ln(10,-14,24,0,{w:7});ln(24,0,10,14,{w:7})};
  ball(X(0)-150,830,72,'#FF7A6B',gear,0);ball(X(0)+20,770,84,YE,flask,1);ball(X(0)+176,850,70,'#7CC8F0',pal,2);ball(X(0)-20,990,56,'#A8DE8C',code,3);
  // ② trường mục tiêu
  {const x=X(1);g.save();g.translate(0,-26);tree('tron',x-240,1150,.9,p.L[3]);tree('duong',x+246,1150,.95,p.L[3]);halo(()=>{box(x-190,960,380,176,6,{fill:'#FFE9C4',w:7});poly([[x-120,962],[x,862],[x+120,962]],{fill:'#F0805A',w:7});box(x-120,960,240,178,4,{fill:'#FFF6E2',w:6});for(const q of[-84,-32,32,84])box(x+q-10,984,20,152,4,{fill:'#FFFFFF',w:5});box(x-22,1052,44,86,6,{fill:TE2,w:5});for(const q of[-164,164])for(const r of[994,1062])box(x+q-15,r,30,42,4,{fill:'#7CC8F0',w:4})},7);el(YE,x,926,17);flagp(x,866,92,'',{w:74,fh:44,fill:RED});for(const s of[0,1])rr(s?'#E7D3B1':'#F7E8CC',x-150-s*20,1136+s*12,300+s*40,14,3);g.restore()}
  // ③ kỳ thi ĐGNL: cổng đích
  {const x=X(2);halo(()=>{for(const q of[-150,150])box(x+q-24,856,48,292,8,{fill:'#6C60A8',w:7});box(x-196,800,392,96,14,{fill:OR,w:8})},7);tx('ĐGNL',x,848,68,{c:INK});for(const q of[-150,150])flagp(x+q,804,58,'',{w:46,fh:30,fill:q<0?YE:TE});for(let r=0;r<3;r++)for(let q=0;q<4;q++){const on=T>B[2]+.3+r*.1&&q===(r*2+1)%4;halo(()=>circ(x-81+q*54,948+r*62,19,{fill:on?GR:'#FFFFFF',w:5}),4)}}
  chip('NGÀNH HỌC',X(0),1160,YE,pt(0),46);chip('TRƯỜNG MỤC TIÊU',X(1),1176,YE,pt(1),42);chip('KỲ THI ĐGNL',X(2),1176,YE,pt(2),46);
  // vành ống nhòm
  scr(()=>{const m=layMask();g.drawImage(m,0,0);for(const d of[-1,1]){const x=540+d*318,y=1392+Math.sin(T*1.7)*5;SID=700+d;halo(()=>{limb([540+d*250,2060],[540+d*(470),1720],[x,y],{w:44});poly(crv([[x-66,y-30],[x-20,y-62],[x+40,y-52],[x+70,y-4],[x+34,y+46],[x-36,y+44],[x-66,y-30]],7),{fill:INK,w:8});if(!HL)for(let i=0;i<3;i++)ln(x-30+i*30,y-46,x-34+i*32,y-8,{c:CRM,w:6,j:.4})},9)}g.lineCap='round';for(const q of[230,850]){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=12;g.beginPath();q<500?g.arc(318,955,366,Math.PI*1.16,Math.PI*1.36):g.arc(762,955,366,-Math.PI*.3,-Math.PI*.16);g.stroke()}
    g.strokeStyle='rgba(255,247,230,.85)';g.lineWidth=4;for(const[x0,y0,x1,y1]of[[540,890,540,926],[540,974,540,1010],[480,950,516,950],[564,950,600,950]]){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.globalAlpha=.25+mv;g.stroke()}g.globalAlpha=1});
},{c:[520,790],rings:[[1.16,'#6C60A8'],[1.08,'#17142E']]});sf(c-.1,'camera-shutter',.35);B.forEach((t,i)=>{sf(t+.1,'pop-message',.5);if(i)sf(t-.2,'whoosh-fast',.25)})}
let _lm;function layMask(){if(_lm)return _lm;_lm=new OffscreenCanvas(W,H);const q=_lm.getContext('2d');const gr=q.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2A2453');gr.addColorStop(1,'#120F28');q.fillStyle=gr;q.fillRect(0,0,W,H);const d=(r,c)=>{q.fillStyle=c;q.beginPath();q.arc(318,955,r,0,TAU);q.fill();q.beginPath();q.arc(762,955,r,0,TAU);q.fill()};d(446,'#4B4378');d(424,'#17142E');q.globalCompositeOperation='destination-out';d(400,'#000');return _lm}

// 4 ─ Suối "thi cuối HKI": bạn lát ván, nhảy qua cho xong rồi bỏ ván lại
const S4={a:A('L04'),v:A('L04','vượt'),c:A('L04','cuối'),h:A('L04','học',2)};
function duck(x,y0,s){const y=y0+Math.sin(T*2.2)*4;at(x,y,s,Math.sin(T*2.2)*.03,()=>halo(()=>{poly(crv([[-52,-26],[-30,-14],[4,-20],[20,-52],[48,-54],[56,-30],[44,-14],[52,2],[34,18],[-30,18],[-50,0],[-52,-26]],6),{fill:'#FFFFFF',w:6});poly([[54,-40],[80,-32],[54,-26]],{fill:OR,w:5});if(!HL){el(INK,40,-40,4.4);cur([[-22,-4],[2,8],[22,-6]],{w:5,c:'#B9C9DE'})}},6))}
function stream(o={}){const p=P.spring,{a,v,h}=S4,off=0;sky(p);sun(200,650,60,p);cloud(420+T*7,640,.55,p);cloud(860-T*5,740,.42,p,{a:.85});
  mount([[300,820,230],[760,790,250]],1110,p.L[0],{cap:'#FFFFFF',d:mc(p.L[0],p.L[2],.4)});let Y=hill(51,1040,46,240,'#B8DFA6',{lit:'#DDF2BE',x0:-500,x1:1700});wood(Y,4,60,'#F3A9BE',{x0:-500,x1:1700,s:.4,cc:'#8FCB8B',ks:['tron','tron','thong']});Y=hill(53,1180,44,280,p.L[2],{lit:'#B5E3A0',x0:-500,x1:1700});wood(Y,6,92,'#F08FB0',{x0:-500,x1:1700,s:.66,cc:p.L[3],ks:['tron','duong','tron']});
  water(1330,H+400,'#2E9CC2',p,{top:'#A5E2EC',hi:'#FFFFFF'});
  if(o.mini)board(150,1372,330,330,['THI CUỐI','HKI'],{z:66,c:'#FFF3CF'});
  else{const wv=x=>Math.sin(x*.012+T*2)*5;halo(()=>{for(const x of[232,828])box(x-11,540,22,850,6,{fill:WOOD2,w:6});const U=[],D=[];for(let i=0;i<=16;i++){const x=232+596*i/16,s=Math.sin(i/16*Math.PI)*16;U.push([x,556+s+wv(x)]);D.push([x,664+s+wv(x)])}poly([...U,...D.reverse()],{fill:'#FFF3CF',w:8})},8);tx('THI CUỐI HKI',530,626+wv(530),74,{c:RED})}
  for(const[x,y,s]of[[430,1600,1],[700,1690,1.25],[360,1790,1.4]]){const q=Math.sin(T*1.4+x)*5;el('#1F7F8E',x+6,y+q+8,62*s,17*s);el('#57B874',x,y+q,62*s,17*s);F('#2E9CC2',[[x,y+q],[x+64*s,y+q-8*s],[x+64*s,y+q+7*s]]);if(s>1.1)for(let i=0;i<5;i++)el('#FFB3C7',x-8+(i-2)*9*s,y+q-10*s-(i%2)*5,8*s,12*s,(i-2)*.35)}
  if(!o.mini){const x=560+Math.sin(T*.5)*46,y=1560+Math.sin(T*2.2)*4;at(x,y,1.15,Math.sin(T*2.2)*.03,()=>halo(()=>{poly(crv([[-52,-26],[-30,-14],[4,-20],[20,-52],[48,-54],[56,-30],[44,-14],[52,2],[34,18],[-30,18],[-50,0],[-52,-26]],6),{fill:'#FFFFFF',w:6});poly([[54,-40],[80,-32],[54,-26]],{fill:OR,w:5});if(!HL){el(INK,40,-40,4.4);cur([[-22,-4],[2,8],[22,-6]],{w:5,c:'#B9C9DE'})}},6))}
  const bank=(P_,c)=>{F('#8A5A3E',P_.map(q=>[q[0],q[1]+34]));F('#2B8E63',P_.map(q=>[q[0],q[1]+10]));F(c,P_)};
  bank([[-600,1366],[250,1366],[318,1384],[286,1424],[190,1480],[240,1560],[120,1700],[60,2300],[-600,2300]],'#4FB46F');bank([[1700,1366],[800,1366],[742,1384],[776,1424],[860,1490],[800,1580],[930,1720],[980,2300],[1700,2300]],'#4FB46F');
  grass(55,x=>x<262||x>790?1374:9000,'#3BA064',{h:36,gap:44});
  const px=[400,530,660],tp=i=>a+.12+i*((v-.12-a-.12)/3);
  if(!o.noplank)px.forEach((x,i)=>{const t=tp(i),u=cl((T-t)/.3);if(T<t)return;const y=lp(1130,1412,ei(u))-Math.sin(u*Math.PI)*120,stp=kick(v+.1+i*(h-v)/3.6,16,6)*14,b=u>=1?Math.sin(T*2.6+i)*5+stp:0;plank(lp(240,x,u),y+b,122,34,'',{r:(1-u)*3+Math.sin(T*2+i)*.03,c:[WOOD,WOOD3,'#B87440'][i]});if(u>=1){const q=(T-t-.3)/.5;if(q<1)for(const d of[-1,1])cur([[x+d*50,1404],[x+d*(70+q*40),1404-60*Math.sin(q*Math.PI)],[x+d*(86+q*60),1410]],{c:'#FFFFFF',w:8*(1-q)+1,j:.4})}});
  // bạn
  const st=[190,400,530,660,880],n=4,hd=(h-v)/n,i=Math.min(n-1,Math.max(0,Math.floor((T-v)/hd))),u=cl((T-v-i*hd)/(hd*.86)),inn=T>=v,x=inn?lp(st[i],st[i+1],sio(u)):190,y0=[1370,1398,1398,1398,1370],y=inn?lp(y0[i],y0[i+1],u)-Math.sin(u*Math.PI)*(i===3?150:96):1370,air=inn&&u<1,dn=T>h-.02,thr=[0,1,2].find(q=>T>tp(q)-.14&&T<tp(q)+.14);
  if(o.nofig)return;const w=dn?(T-h)*9:0;
  return fig({x,y,s:1.04,who:'B',e:dn?'happy':air?'joy':thr!=null?'focus':'smile',look:[.6,.2],lean:air?.12:thr!=null?.16:.03,wind:air?1:.45,cr:dn?Math.max(0,1-(T-h)/.2)*50:thr!=null?14:0,
    feet:air?[[-50,-20],[48,-56]]:null,fa:air?[.6,-.3]:null,hands:dn?[mix([-34,150],[-148,-102+Math.sin(T*9)*8],K(h+.05,.2)),mix([34,150],[150,-104+Math.cos(T*9)*8],K(h+.05,.2))]:air?[[-96,20],[96,-20]]:thr!=null?[[-40,140],[120,-10]]:[[-34,160],[40,120]],el:dn?[-1,1]:null})}
shot(S4.a-.32,'hills',()=>{cam(lp(500,560,KK(S4.a,S4.h)),960,1);stream();frame_('#1E6A50',{s:.6})},{col:['#8FCB8B','#5FB077','#2B7F5E']});
sf(S4.a-.1,'swipe-cinematic',.35);[0,1,2].forEach(i=>sf(S4.a+.4+i*(S4.v-.24-S4.a)/3,'drop-bubble',.5));[0,1,2,3].forEach(i=>sf(S4.v+i*(S4.h-S4.v)/4,'pop-rubber',.4));sf(S4.h,'thud-dull',.5);

// 5 ─ Chia khung: ván bạn bỏ lại rơi xuống khung dưới, người kia ghép thành cầu có trụ
{const a=A('L05'),t=A('L05','tận'),k0=A('L05','để'),hs=A('L05','hệ'),xd=A('L05','xây'),n=A('L05','nền'),l=A('L05','lâu'),e=E('L05'),NM=['TOÁN','VĂN','ANH','LÝ'];
shot(a-.12,'squeeze',()=>{
  const p=PM(P.gold,P.spring,.25),pan=KK(l-.15,e+.1,sio)*470,q=K(a-.12,.5),D=1372,X=x=>x-pan;
  cam(540,960,1);sky(p);cloud(180,300,.5,p,{a:.5});
  mount([[200-pan*.2,960,240],[700-pan*.2,930,260],[1200-pan*.2,960,260]],1240,p.L[0],{cap:'#FFFDF0'});let Y=hill(61,1170,40,260,p.L[1],{off:pan*.4,lit:lt(p.L[0],.3)});wood(Y,4,60,mc(p.L[1],p.L[2],.8),{s:.36,off:pan*.4});
  Y=hill(63,1262,26,260,p.L[2],{off:pan*.7,lit:lt(p.L[1],.3)});wood(Y,7,90,p.L[3],{s:.5,off:pan*.7});
  water(1318,H+200,'#2C8FA8',p,{top:'#BFE6D8',hi:'#FFF9DC',sd:9});
  for(const[x,y,s]of[[420,1640,1.2],[860,1560,1],[640,1770,1.4]]){const q=Math.sin(T*1.4+x)*5,X_=X(x);el('#1F7F8E',X_+6,y+q+8,62*s,17*s);el('#6DBF74',X_,y+q,62*s,17*s);F('#5DB4B4',[[X_,y+q],[X_+64*s,y+q-8*s],[X_+64*s,y+q+7*s]]);if(s>1.1)for(let i=0;i<5;i++)el('#FFD0DA',X_-8+(i-2)*9*s,y+q-10*s-(i%2)*5,8*s,12*s,(i-2)*.35)}
  // trụ cầu
  const slot=i=>X(330+i*150),ext=i=>l-.1+(i-4)*(e+.1-l)/6;
  for(let i=0;i<10;i++){const tt=i<4?n-.12+i*.09:ext(i),u=cl((T-tt)/.2);if(T<tt)continue;const x=slot(i),y=lp(-560,0,ei(u));g.save();g.beginPath();g.rect(-100,D+10+Math.min(0,y),1300,900);g.clip();F('#A79DB8',[[x-52,D+14+y],[x+52,D+14+y],[x+66,D+640+y],[x-66,D+640+y]]);F('#CFC5DA',[[x-52,D+14+y],[x-22,D+14+y],[x-32,D+640+y],[x-66,D+640+y]]);for(let r=0;r<9;r++){rr('#8A7FA0',x-60,D+62+r*60+y,120,5);rr('#8A7FA0',x+(r%2?-16:16),D+62+r*60+y,5,60)}rr('#EFE6F3',x-64,D+16+y,128,20,5);g.restore();if(u>=1)al(.34,()=>rr('#2C8FA8',x-70,1446,140,700));al(.75*cl(u*4-3),()=>rr('#FFFFFF',x-92,1442+Math.sin(T*3+i)*3,184,9,5));if(i<4)dust(x,1452,tt+.18,6,1,'#FFFFFF')}
  duck(X(700)+Math.sin(T*.6)*40,1580,1.1);
  F('#8A5A3E',[[X(-600),D+34],[X(262),D+34],[X(210),D+140],[X(236),D+260],[X(120),2300],[X(-600),2300]]);F('#4E9A56',[[X(-600),D],[X(262),D],[X(240),D+60],[X(150),D+86],[X(-600),D+60]]);grass(65,x=>x<X(250)?D+4:3000,'#3F8A4C',{h:34,gap:40,off:pan});
  // mặt cầu
  const ox=[400,530,660,790],map=(x,y)=>[lp(x,540+(x-600)*.57,q),lp(y,716+(y-1112)*.57,q)];
  const drop=i=>t-.1+i*.15,fly=i=>hs+i*(xd-.15-hs)/4;
  const PL=[];for(let i=0;i<10;i++){if(i<4){const u=cl((T-drop(i))/.34),v=cl((T-fly(i))/.3),s0=map(ox[i],1412);let x=lp(s0[0],236,u),y=lp(s0[1],D-30-i*31,ei(u))-Math.sin(u*Math.PI)*70,r=(1-u)*4*(i%2?1:-1),sc=lp(.62,.92,u),sq=0;if(v>0){x=lp(236,slot(i),eio(v));y=lp(D-30-i*31,D+4,v)-Math.sin(v*Math.PI)*190;r=v*TAU*(i%2?1:-1);sc=1;sq=v>=1?kick(fly(i)+.3,30,9)*8:0}
      if(T<drop(i)&&q<1&&i>2)continue;PL.push([x,y+sq,r,sc,v>=.95?NM[i]:'',[WOOD,WOOD3,'#B87440',WOOD][i],u>0&&v<=0,u<=0])}
    else{const u=pop(ext(i),.22);if(u>0)PL.push([slot(i),D+4,0,u,'',i%2?WOOD3:WOOD])}}
  PL.forEach(c=>{if(!c[7]&&!c[6])plank(c[0],c[1]+6,150,62,c[4],{r:c[2],k:c[3],c:c[5],z:33,hl:5})});
  // người đi trước
  const rn=T>l-.12,ax=rn?lp(118,770,KK(l-.12,e+.35,sio)):118,cat=T<hs-.05,bul=T>=hs-.05&&T<xd,R_=rn?run(T*13,86,64):{},ham=T>=xd&&!rn;
  PL.forEach(c=>{if(c[6])plank(c[0],c[1],150,40,'',{r:c[2],k:c[3],c:c[5],hl:5})});
  fig({x:ax,y:D-(rn?16*K(l-.12,.2):0),s:.74,who:'A',e:rn?'joy':ham?'grit':cat?'wow':'smile',look:cat?[.4,-.9]:[.7,rn?0:.1],wind:rn?1.1:.5,lean:.06,...R_,...(rn?{}:{hands:cat?[[104,-44],[150,-30]]:bul?[[-34,140],[136+Math.sin(T*18)*14,10]]:[[96,-30+70*Math.abs(Math.sin(T*14))],[136,-20+70*Math.abs(Math.sin(T*14))]],el:null})});
  // khung trên: cảnh suối thu nhỏ
  scr(()=>{const y0=lp(0,516,q),y1=lp(H,900,q),sl=lp(0,16,q);g.save();g.beginPath();g.moveTo(-10,y0+sl);g.lineTo(W+10,y0-sl);g.lineTo(W+10,y1-sl);g.lineTo(-10,y1+sl);g.closePath();g.save();g.clip();const s=lp(1,.57,q);g.translate(lp(0,540-600*.57,q),lp(0,716-1112*.57,q));g.scale(s,s);
    stream({noplank:1,nofig:1,mini:q>.35});const wx=880+KK(t+.35,e+.3,lin)*560;fig({x:wx,y:1370,s:1.04,who:'B',...(T>t+.35?gait(T*8,56,34):{}),e:'chill',look:[.6,0],hands:T<t+.35?[[-60+Math.sin(T*22)*22,60],[44+Math.sin(T*22)*22,66]]:undefined});g.restore();
    g.strokeStyle=CRM;g.lineWidth=14*q;if(q>0)for(const y of[y0,y1]){g.beginPath();g.moveTo(-10,y+sl);g.lineTo(W+10,y-sl);g.stroke()}g.restore()});
  PL.forEach(c=>{if(c[7]||(c[1]<940&&c[6]))plank(c[0],c[1],150,40,'',{r:c[2],k:c[3],c:c[5],hl:5})});
  frame_('#1E4F40',{s:.42});
});sf(a-.1,'card-slide-2',.5);for(let i=0;i<4;i++){sf(t+i*.15+.24,'card-place',.5);sf(hs+i*(xd-.15-hs)/4+.3,'wood-hit-medium',.45)}sf(n-.02,'soft-hit-heavy',.7);sf(l,'whoosh-fast',.35)}

// 6 ─ Đồng lúa chín: chỉ thấy hai cái đầu cạnh nhau, chưa ai thấy khác gì
const p0=PM(P.gold,P.fall,.12);
const wheat=(y,h,c,c2,off,gap,sd,x0=-60,x1=1140)=>{const i0=Math.floor((x0+off)/gap),i1=Math.ceil((x1+off)/gap);for(let i=i0;i<=i1;i++){const x=i*gap+hash(i,sd)*gap*.8-off,hh=h*(.82+hash(i,sd+1)*.32),b=Math.sin(T*1.7+x*.011+sd)*22,tx_=x+b+14,ty=y-hh;g.strokeStyle=c;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-hh*.6,tx_,ty);g.stroke();for(let k=0;k<5;k++){const u=k/5;el(k%2?c2:c,tx_+u*16+(k%2?8:-4),ty+u*-44+30,7.5,14,.45+b*.01)}}};
{const a=A('L06'),b=A('L06','có'),c=A('L06','chưa'),d=A('L06','rõ');
shot(a-.14,'whipL',()=>{
  const p=p0,s=(T-a)*150;cam(540,960,lp(1.05,1,K(a,2.6,sio)));sky(p);sun(760,770,120,p);cloud(200-s*.05,640,.7,p,{dai:1,a:.7});cloud(860-s*.05,600,.5,p,{dai:1,a:.7});
  let Y=hill(71,1010,60,280,p.L[0],{off:s*.1,lit:'#F4E6A6'});wood(Y,4,64,mc(p.L[0],p.L[2],.6),{s:.34,off:s*.1});Y=hill(73,1120,40,300,p.L[1],{off:s*.3,lit:'#E3D67E'});wood(Y,5,120,p.L[3],{s:.62,off:s*.3,ks:['duong','tron']});
  rr('#D9A93C',-60,1190,1200,800);wheat(1330,200,'#D4A23A','#F2C95A',s*.7,24,81);
  const ph=T*7.4,hi=K(c-.05,.25)*(1-K(d+.05,.3)),B1=gait(ph,56,32),up=Math.abs(Math.cos(ph))*9;
  const fb=fig({x:372,y:1440-up,s:1.16,who:'B',...B1,e:T>c?'happy':'smile',look:[.6,-.05],lean:.05,wind:.6,hands:[B1.hands[0],mix(B1.hands[1],[134,-88],hi)]});
  const fa=fig({x:640,y:1440-Math.abs(Math.cos(ph+.35))*9,s:1.16,who:'A',...gait(ph+.35,56,32),e:T>c?'happy':'smile',look:T>b&&T<d+.2?[-.7,0]:[.6,0],lean:.05,wind:.6,hands:[mix(B1.hands[0],[-134,-88],hi),gait(ph+.35).hands[1]]});
  burst((fb.hands[1][0]+fa.hands[0][0])/2,fb.hands[1][1]-6,c+.2,70,YE,8,.4);
  // chim nhảy từ mũ này sang mũ kia
  const u=cl((T-b)/.34),bx=lp(fa.hd[0],fb.hd[0],T>d?1-cl((T-d)/.34):eio(u))-10,v=T>d?cl((T-d)/.34):u,by=lp(fa.hd[1],fb.hd[1],.5)-94-Math.sin(v*Math.PI)*70;
  at(bx,by,[T>d?1:-1,1],0,()=>halo(()=>{poly(crv([[-26,-8],[-6,-30],[22,-26],[26,-6],[4,8],[-26,-8]],6),{fill:'#7CC8F0',w:5});poly([[24,-22],[40,-15],[24,-12]],{fill:OR,w:4});if(!HL)el(INK,12,-19,3.6)},5));
  {const off=s*.9;g.beginPath();g.moveTo(-60,H);for(let x=-60;x<=1140;x+=9){const q=(x+off);g.lineTo(x,1262+Math.sin(q*.11)*13+vn(88,q/34)*26+Math.sin(T*1.7+x*.011)*8)}g.lineTo(1140,H);const gr=g.createLinearGradient(0,1230,0,1800);gr.addColorStop(0,'#EBBE52');gr.addColorStop(.5,'#D19C38');gr.addColorStop(1,'#A8742B');g.fillStyle=gr;g.fill()}wheat(1500,300,'#D9A63C','#F6D478',s*.9,17,82);wheat(1580,350,'#B9822B','#E9B949',s*1.0,26,83);wheat(1760,420,'#8E5F26','#C98F35',s*1.25,36,85);wheat(1990,430,'#5E3F22','#8A5E28',s*1.6,44,87);
});sf(a-.12,'whoosh-fast',.35);sf(c+.2,'snap-studio',.6);sf(b,'pluck-soft',.4);sf(d,'pluck-soft',.4)}

// 7 ─ Một cú máy lùi thật xa: bốn mùa trôi, giữa hai người đã là cả quả núi
{const a=A('L07'),s6=A('L07','sáu'),y1=A('L07','năm'),k0=A('L07','khoảng'),dk_=A('L07','đáng'),e=E('L07');
const jag=[...Array(13)].map((_,i)=>hash(i,91)),PKX=2900,PKH=3400;
const Hh=x=>{const d=Math.abs(x-PKX)/1560,m=d<1?PKH*Math.pow(1-d,1.18)*(1+.1*vn(92,x/210)*d*2.2):0;return Math.max(m,0)+70*vn(93,x/420)+60+(x>4300?520*sio(cl((x-4300)/900)):0)};
shot(a-.06,'cut',()=>{
  const k=KK(s6-.15,k0+.05,sio),z=Math.exp(lp(Math.log(1.12),Math.log(.168),k)),bsx=lp(388,212,k),asx=lp(656,868,k),bx=lp(0,930,k),cx=bx+(540-bsx)/z,ax=bx+(asx-bsx)/z,gy=lp(1390,1300,k),X=w=>540+(w-cx)*z,am=Math.min(1,575/(PKH*z)),YY=w=>gy-Hh(w)*z*am*lp(.2,1,K(s6-.1,.7));
  const se=k*3,PP=[p0,P.fall,P.snow,P.spring],si=Math.min(2,Math.floor(se)),p=PM(PP[si],PP[si+1],cl((se-si)*1.6-.3)),nm=['fall','snow','spring'];
  cam(540,960,lp(1,1.05,KK(k0,e+.2,sio)));sky(p);if(T>k0)birds(190,660,5,.75,'#4F7F9C',85);
  // mặt trời quay vòng theo thời gian
  const ang=-1.02+k*TAU*2,sy=1080-Math.sin(-ang)*430,sx=lp(760,540+Math.cos(ang)*400,cl(k*6));if(sy<1250)sun(sx,k<.02?770:lp(770,sy,cl(k*6)),lp(120,56,cl(k*4)),p);
  for(let i=0;i<5;i++)cloud(((i*330-k*2600-T*12)%1500+1500)%1500-200,600+hash(i,95)*170,.4+hash(i,96)*.3,p,{a:.75,dai:i%2});
  mount([-1,0,1,2,3,4,5].map(i=>[i*250-((cx*.03)%250)+40,lp(1130,930,k)+hash(i,97)*80,190]),1330,mc(p.L[0],p.sky[3],.35),{});
  hill(75,lp(1200,1130,k),40,240,p.L[0],{off:cx*.08});
  // mặt đất theo toạ độ thế giới
  const pth=()=>{g.beginPath();g.moveTo(-20,H+20);for(let x=-20;x<=1100;x+=6)g.lineTo(x,YY(cx+(x-540)/z));g.lineTo(1100,H+20);g.closePath()};
  pth();const gr=g.createLinearGradient(0,gy-420,0,gy+120);gr.addColorStop(0,p.L[2]);gr.addColorStop(1,p.L[3]);g.fillStyle=gr;g.fill();
  if(k>.05){g.save();pth();g.clip();const px=X(PKX),py=YY(PKX),w=1560*z,h=gy+40-py;al(cl(k*3),()=>{F(ca(p.L[4],.55),[[px,py-20],[px+w*.1,py+h*.14],[px+w*.02,py+h*.3],[px+w*.2,py+h*.44],[px+w*.08,py+h*.62],[px+w*.26,py+h*.8],[px+w*.18,gy+60],[px+w*1.05,gy+60],[px+w*1.05,py-40]]);
      const c=w*.3,t=h*.24;F('#FFFFFF',[[px,py-30],[px+c*1.4,py+t*1.05],[px+c*.62,py+t*.9],[px+c*.3,py+t*1.32],[px-c*.12,py+t*.86],[px-c*.5,py+t*1.25],[px-c*.8,py+t*.9],[px-c*1.5,py+t]]);F(ca('#7C9DC0',.5),[[px,py-20],[px+c*1.4,py+t*1.05],[px+c*.62,py+t*.9],[px+c*.3,py+t*1.32],[px+c*.1,py+t*.6]])});g.restore();
    const n0=Math.floor((cx-560/z)/190),n1=Math.ceil((cx+560/z)/190);for(let i=n0;i<=n1;i++){const w_=i*190+hash(i,98)*120;if(Math.abs(w_-PKX)<900||w_<-900)continue;const sc=Math.max(.2,z*1.9)*(.7+hash(i,99)*.5);if(z>.7)continue;al(cl((.7-z)*5),()=>tree(hash(i,94)<.5?'thong':'tron',X(w_),YY(w_)+3,sc,hash(i,90)<.45?p.tree:p.L[4]))}}
  if(z>.35)al(cl((z-.35)*3),()=>{wheat(gy-20,150*z,'#D4A23A','#F2C95A',cx*z,24,81)});
  // lòng đất: thước đo khoảng cách
  g.save();pth();g.clip();const e0=g.createLinearGradient(0,gy+10,0,H);e0.addColorStop(0,mc(p.fg,p.L[3],.3));e0.addColorStop(1,p.fg);g.fillStyle=e0;g.beginPath();g.moveTo(-20,H);for(let x=-20;x<=1100;x+=20)g.lineTo(x,Math.max(gy+4,gy+18+8*vn(89,x/90))+lp(120,0,k));g.lineTo(1100,H);g.fill();for(const[y,c]of[[330,.16],[470,.3]]){g.fillStyle=ca('#15143A',c);g.beginPath();g.moveTo(-20,H);for(let x=-20;x<=1100;x+=14)g.lineTo(x,gy+lp(420,y,k)*1-90+26*vn(87,(x+cx*z)/190));g.lineTo(1100,H);g.fill()}al(.5*k,()=>{g.strokeStyle=ca('#FFF7E6',.5);g.lineWidth=7;g.lineCap='round';g.beginPath();for(let i=0;i<60;i++){const a=i*.28,r=4+i*.62;g.lineTo(250+Math.cos(a)*r,gy+300+Math.sin(a)*r)}g.stroke();for(let i=0;i<6;i++){g.beginPath();g.moveTo(700+i*22,gy+262-i%2*4);g.lineTo(706+i*22,gy+306);g.stroke()}g.beginPath();g.moveTo(680,gy+284);g.lineTo(846,gy+284);g.stroke();g.beginPath();g.arc(872,gy+282,24,0,TAU);g.stroke()});for(let i=0;i<34;i++)el(ca('#FFFFFF',.08),hash(i,86)*W,gy+60+hash(i,84)*560,6+hash(i,83)*20,5+hash(i,82)*9);g.restore();
  const run_=T>s6-.1&&T<k0+.1,sF=Math.max(z,.34),wv=T>k0+.1,phB=T*7.4+k*20,gB=gait(phB,56,32),gA=run_?run(T*14,86,64):gait(phB+.35,56,32);
  if(k>.25){const xb=X(bx),xa=X(ax),y=gy+92,q=cl((k-.25)/.5);al(q,()=>{halo(()=>{ln(xb,y,xa,y,{w:10,c:YE});for(const[x,d]of[[xb,1],[xa,-1]]){ln(x,y,x+d*30,y-22,{w:10,c:YE});ln(x,y,x+d*30,y+22,{w:10,c:YE});ln(x,gy-6,x,y+34,{w:6,c:YE})}},6)});
    chip('6 THÁNG',lp(xb,xa,.3),y+4,'#FFFFFF',pop(s6+.25,.3)*q,40,{r:0});chip('1 NĂM',lp(xb,xa,.72),y+4,YE,pop(y1+.05,.3)*q,46,{r:0})}
  const lookUp=T>dk_-.1,Bm=T>k0+.1;
  if(z<.5)for(const[x,c,t]of[[bx,TE,'BẠN'],[ax,YE,'']]){}
  const fB=fig({x:X(bx),y:YY(bx)+6-(z>.5?Math.abs(Math.cos(phB))*9*z:0),s:1.04*sF/(z>.9?1:1),who:'B',...(Bm?{}:gB),e:lookUp?'wow':T>k0?'flat':'smile',look:lookUp?[.7,-.7]:[.6,0],nod:lookUp?-.22:0,lean:Bm?-.04:.05,wind:.7,hl:z<.5?11:8});
  const fA=fig({x:X(ax),y:YY(ax)+6,s:1.04*sF,who:'A',...(wv?{hands:[[-36,150],[142+Math.sin(T*11)*18,-96]]}:gA),e:wv?'happy':'smile',f:1,look:wv?[-.6,0]:[.6,0],wind:run_?1.1:.6,hl:z<.5?11:8});
  if(z>.45)al(cl((z-.45)*2.6),()=>{const f=z/1.12;g.beginPath();g.moveTo(-60,H);for(let x=-60;x<=1140;x+=9)g.lineTo(x,gy-128*f+(Math.sin((x+cx*z)*.11)*13+vn(88,(x+cx*z)/34)*26)*f);g.lineTo(1140,H);const gr=g.createLinearGradient(0,gy-150,0,gy+420);gr.addColorStop(0,'#EBBE52');gr.addColorStop(.5,'#D19C38');gr.addColorStop(1,'#A8742B');g.fillStyle=gr;g.fill();wheat(gy+130*f,300*f,'#D9A63C','#F6D478',cx*z,Math.max(11,17*f),82);wheat(gy+210*f,350*f,'#B9822B','#E9B949',cx*z,Math.max(13,26*f),83);wheat(gy+390*f,400*f,'#8E5F26','#C98F35',cx*z*1.2,Math.max(16,36*f),85)});
  if(k>.8){const q=pop(k0+.2,.3);chip('BẠN',X(bx),YY(bx)-262*sF/.34*.86,TE,q,34)}
  if(se>1.3&&se<2.5)for(let i=0;i<40;i++){const u=(T*.4+hash(i,61))%1;al(Math.sin((se-1.3)/1.2*Math.PI)*.9,()=>el('#FFFFFF',hash(i,62)*W+Math.sin(T*2+i)*30,520+u*820,4+hash(i,63)*5))}
  if(se>.4&&se<1.5)for(let i=0;i<16;i++){const u=(T*.5+hash(i,64))%1;al(Math.sin((se-.4)/1.1*Math.PI),()=>at(hash(i,65)*W+u*160,560+u*760,1,T*3+i,()=>el(i%2?'#E8743B':'#F2B63C',0,0,12,6)))}
});sf(s6-.1,'whoosh-deep',.32);sf(s6+.2,'pop-organic',.4);sf(y1,'pop-organic',.45);sf(k0,'bell-hit-heavy',.13);sf(dk_,'gasp-surprise',.25)}

// 8 ─ Cầu cạn hoàng hôn: qua cổng lớp 12 là đoàn tàu luyện đề đã chạy
{const a=A('L08'),h=A('L08','mười'),b=A('L08','một'),l=A('L08','luyện'),V=560;
shot(a-.24,'cloud',()=>{
  const p=P.set,s=(T-a)*V;cam(540+kick(h+.2,24,6)*4,960,lp(1.02,1,K(a,2,sio)));sky(p);sun(600,900,215,p,{band:'#F2665A'});cloud(160-s*.03,650,.8,p,{dai:1,a:.7});cloud(900-s*.03,590,.6,p,{dai:1,a:.6});birds(300,700,4,.7,'#5B2A63',30);
  mount([-1,0,1,2,3].map(i=>[i*330-s*.06+120,960+hash(i,101)*70,260]),1230,p.L[0],{});let Y=hill(103,1130,50,250,p.L[1],{off:s*.14,lit:'#D2607E'});wood(Y,4,58,p.L[2],{s:.36,off:s*.14,ks:['thong','tron']});city(((700-s*.14)%1600+1600)%1600-200,1150,.6,p.L[2],{n:8});
  Y=hill(105,1230,30,280,p.L[2],{off:s*.35});wood(Y,5,80,p.L[3],{s:.5,off:s*.35,ks:['thong']});
  water(1330,H+200,'#5A2A66',p,{sx:600,sy1:1880,sw:210,hi:'#FFB987',top:'#D9606E'});
  const D=1330;
  // cầu cạn
  const bg=((-s)%260+260)%260-260;g.fillStyle='#4C2A63';g.beginPath();g.rect(-100,D,1300,H);for(let i=-1;i<7;i++){const x=bg+i*260;g.moveTo(x+36,H+10);g.lineTo(x+36,1540);g.arc(x+130,1540,94,Math.PI,0,false);g.lineTo(x+224,H+10);g.closePath()}g.fill('evenodd');rr('#7A4080',-100,D,1300,30);rr('#F2885E',-100,D,1300,8);for(let i=-1;i<20;i++)rr('#2F1F4C',((-s)%70+70)%70+i*70-70,D-10,42,12,3);rr('#FFD9A0',-100,D-17,1300,8);
  // cổng lớp 12 (cột sau)
  const gx=640+(h+.25-T)*V,gate=fr=>{halo(()=>{if(!fr){box(gx-40,640,60,D-640,8,{fill:'#7A5AA0',w:7})}else{box(gx+70,640,74,D-640+16,8,{fill:'#9C7AC4',w:7});box(gx-120,560,360,132,18,{fill:YE,w:8});box(gx-96,692,312,26,6,{fill:'#9C7AC4',w:6})}},8);if(fr)tx('LỚP 12',gx+60,628,78,{c:INK})};
  if(gx<1300&&gx>-400)gate(0);
  // khói
  for(let i=0;i<9;i++){const u=(T*.75+i/9)%1,x=742-u*560,y=952-u*190-Math.sin(u*5+i)*18;al((1-u)*.95,()=>{el('#FFE3CC',x,y,26+u*66);el('#FFF7E6',x-8,y-12,(22+u*52)*.8)})}
  const jy=Math.sin(T*23)*2.4,en=lp(-900,86,eo(cl((T-a+.24)/.75))),wa=T*11;
  g.save();g.translate(en,jy);
  // toa đề
  for(const[wx,n]of[[88,3],[-250,2]]){for(let i=0;i<4;i++)sheet(wx+(i%2?52:-52),1120-(i>>1)*46,128,150,(hash(i,n)-.5)*.3,i<2?['ĐỀ '+(i+1)]:['ĐỀ '+(i+1)],{z:38,n:2,hl:4});halo(()=>{box(wx-128,1144,256,104,12,{fill:TE2,w:8});ln(wx+128,1230,wx+196,1230,{w:10})},7);if(!HL)rr('rgba(255,255,255,.35)',wx-108,1160,216,12,6);halo(()=>{for(const q of[-74,74])wheel(wx+q,D-56,42,wa)},5)}
  // cabin + người đi trước
  halo(()=>{box(286,846,34,330,6,{fill:'#C93F3A',w:7});box(476,846,34,330,6,{fill:'#C93F3A',w:7})},7);rr('#4A2450',318,870,160,240);
  const f0=T>l-.2,wr=T*20;g.save();g.beginPath();g.rect(-900,0,2400,1190);g.clip();const Q=fig({x:396,hip:[396,1196],y:1400,s:.86,who:'A',pack:false,e:f0?'joy':T>b?'smile':'happy',look:[.5,f0?.35:-.05],lean:.06,wind:1.15,tl:150,hands:f0?[{w:[474,1062]},{w:[520+Math.sin(wr)*8,1036+Math.cos(wr)*5]}]:[{w:[340,1130]},{w:[500,T<b?906+Math.sin(T*9)*16:1080]}],over:true});g.restore();
  halo(()=>{box(268,816,262,40,14,{fill:'#7A2338',w:8});box(280,1096,236,152,10,{fill:'#E8513F',w:8});
    box(516,1096,270,152,26,{fill:'#5B4A9A',w:8});box(712,980,56,120,6,{fill:'#3D3170',w:7});box(698,960,84,30,10,{fill:YE,w:7});box(588,1062,58,38,14,{fill:YE,w:6});circ(792,1172,46,{fill:YE,w:7});poly([[786,1248],[866,1304],[786,1304]],{fill:'#C93F3A',w:7});box(270,1240,540,30,8,{fill:'#3D3170',w:7})},8);
  rr('rgba(255,255,255,.28)',540,1114,220,14,7);rr('rgba(255,255,255,.28)',300,1112,196,12,6);tx('2K10',398,1176,56,{c:CRM});
  halo(()=>{wheel(350,D-68,54,wa);wheel(478,D-68,54,wa);wheel(620,D-52,38,wa*1.3);wheel(730,D-52,38,wa*1.3)},5);if(!HL){const c=Math.cos(wa)*28,q=Math.sin(wa)*28;ln(350+c,D-68+q,478+c,D-68+q,{w:13,c:'#FFD15C'})}
  if(f0){sheet(560,1010,120,140,.12,['ĐỀ'],{z:38,n:3,hl:5});const c=pop(l+.42,.25);at(600,1048,c,0,()=>halo(()=>{ln(-18,2,-4,18,{w:12,c:GR});ln(-4,18,26,-20,{w:12,c:GR})},5));
    for(let i=0;i<3;i++){const u=cl((T-l-.05-i*.24)/.5);if(u>0&&u<1)sheet(lp(110,560,u),lp(1040,1010,u)-Math.sin(u*Math.PI)*250,110,130,-u*TAU,['ĐỀ'],{z:34,n:2,hl:5})}}
  g.restore();
  if(gx<1300&&gx>-400)gate(1);
},{col:['#F2A08A','#FFE6D2']});sf(a-.2,'whoosh-swish-large',.4);sf(h+.2,'whoosh-deep',.45);sf(l,'page-turn-crisp',.5);sf(l+.42,'confirm-bright',.3)}

// 9 ─ Nhìn từ trên cao: đường ray kia còn thiếu, bạn đang tự lát từng thanh nền
{const a=A('L08','trong'),b=A('L08','vẫn'),q=[A('L08','dành'),A('L08','củng'),A('L08','kiến'),A('L08','nền')],e=E('L08');
shot(a-.16,'up',()=>{
  const p=PM(P.gold,P.set,.35);cam(540,lp(990,950,K(a,3.6,sio)),lp(1.07,1,K(a,3.4,sio)),0);
  // ruộng chắp vá
  const C=['#C9B25E','#8FA956','#E0A35A','#6E9456','#D9875A','#A9B866','#B7704E'];rr('#7F9A50',-200,-200,1500,2400);
  g.save();g.translate(540,960);g.rotate(-.12);g.translate(-540,-960);for(let r=-1;r<8;r++)for(let c=-1;c<5;c++){const x=c*290-60+(r%2)*90,y=r*290-60,k=C[(r*3+c*5+70)%7];rr(k,x+5,y+5,278,278,18);const v=hash(r,c+40);if(v<.62)for(let i=0;i<9;i++)rr(ca(dk(k,.35),.3),v<.3?x+18:x+18+i*29,v<.3?y+18+i*29:y+18,v<.3?252:12,v<.3?12:252,6)}g.restore();
  // suối + cây nhìn từ trên
  g.strokeStyle='#5FB4C9';g.lineWidth=92;g.lineCap='round';g.beginPath();g.moveTo(1180,480);g.bezierCurveTo(940,700,1060,960,960,1160);g.bezierCurveTo(880,1340,1040,1560,980,2000);g.stroke();g.strokeStyle='#A9DDE0';g.lineWidth=10;g.setLineDash([60,80]);g.lineDashOffset=-T*50;g.stroke();g.setLineDash([]);
  for(let i=0;i<30;i++){const x=hash(i,111)*1200-60,y=hash(i,112)*2000-40;if((x>130&&x<380)||(x>430&&x<960&&y>620&&y<1500)||(x>430&&x<770)||(x>850&&hash(i,3)<.5))continue;const r=26+hash(i,113)*26,c=i%3?'#4E7F4C':'#D9763C';al(.28,()=>el('#1D1A36',x+14,y+18,r));el(c,x,y,r);el(lt(c,.22),x-r*.25,y-r*.28,r*.56)}
  const RX=[250,590],rail=(x,y0,y1,mk)=>{for(let y=Math.ceil(y0/74)*74;y<y1;y+=74){al(.25,()=>rr('#1D1A36',x-88,y+6,190,30,5));rr('#7A4B34',x-94,y,188,28,5)}for(const d of[-56,56]){rr('#4A3A52',x+d-9,y0,18,y1-y0);rr('#E9DCC8',x+d-5,y0,6,y1-y0)}};
  rr('#B89A78',RX[0]-116,-200,232,2400);rail(RX[0],-200,2300);
  // tàu của người đi trước chạy vút lên
  {const y=lp(1500,-900,ei(cl((T-a+.16)/1.5))*.55+.45*cl((T-a+.16)/1.5));al(.3,()=>rr('#1D1A36',RX[0]-70,y-250,170,900,30));halo(()=>{for(const[i,yy]of[[0,430],[1,210]])box(RX[0]-78,y+yy,156,196,16,{fill:TE2,w:8});box(RX[0]-82,y-20,164,200,18,{fill:'#7A2338',w:8});box(RX[0]-62,y-250,124,236,40,{fill:'#5B4A9A',w:8});circ(RX[0],y-190,30,{fill:YE,w:7})},8);for(const[i,yy]of[[0,430],[1,210]])for(const q of[-34,30])sheet(RX[0]+q,y+yy+96+q*.4,92,120,q*.006,['ĐỀ'],{z:32,n:2,hl:4});topMan(RX[0],y+80,'A',0,0);for(let i=0;i<6;i++){const u=(T*1.1+i/6)%1;al((1-u)*.9,()=>el('#FFF3E2',RX[0]+20*Math.sin(i*2),y-190+u*620,22+u*50))}}
  // ray của bạn
  const y0=1296,hh=128,done=q.filter(t=>T>t+.2).length,ys=i=>y0-i*hh-62;rr('#B89A78',RX[1]-150,-200,300,2400);
  al(.55,()=>{for(let i=0;i<9;i++)if(i>=done){g.setLineDash([16,14]);g.strokeStyle='#7A4B34';g.lineWidth=5;g.strokeRect(RX[1]-136,ys(i)-42,272,84);g.setLineDash([])}});
  rail(RX[1],y0+60,2300);
  const mv=kf([[a,0],[q[0],0],[q[1]-.05,1],[q[2]-.05,2],[q[3]-.05,3],[e+.1,3.25]],T);
  q.forEach((t,i)=>{const u=cl((T-t+.12)/.32);if(T<t-.12)return;const y=ys(i);plank(lp(RX[1]+170,RX[1],eio(u)),y,290,88,'NỀN '+(i+1),{k:1+Math.sin(u*Math.PI)*.16,r:(1-u)*.25,c:i%2?WOOD3:'#F0B97A',z:42});burst(RX[1],y,t+.2,190,YE,12,.4)});
  const by=y0-62-mv*hh,act=q.some(t=>T>t-.25&&T<t+.24);topMan(RX[1]+262-(act?16:0),by,'B',-Math.PI/2+Math.sin(T*(act?9:3))*.05,act?1:.35,T>b);
  if(done>0)for(const d of[-1,1]){const x=RX[1]+d*102,y1=ys(done-1)-44;rr('#4A3A52',x-9,y1,18,y0-y1);rr('#E9DCC8',x-5,y1,6,y0-y1);F('#4A3A52',[[x-9,y0-2],[x+9,y0-2],[RX[1]+d*56+9,y0+64],[RX[1]+d*56-9,y0+64]])}
  // bóng mây
  al(.13,()=>{g.fillStyle='#1D1A36';const x=((T*60)%1700)-300;g.beginPath();for(const[a_,b_,r]of[[0,0,120],[130,-30,150],[270,10,110]]){g.moveTo(x+a_+r,1500+b_);g.arc(x+a_,1500+b_,r,0,TAU)}g.fill()});
  // vùng chữ dịu lại
  scr(()=>{const m=g.createLinearGradient(0,0,0,620);m.addColorStop(0,'rgba(255,240,205,.92)');m.addColorStop(.72,'rgba(255,240,205,.8)');m.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=m;g.fillRect(0,0,W,620)});
});sf(a-.14,'whoosh-deep',.4);q.forEach(t=>sf(t+.18,'wood-hit-medium',.55))}
function topMan(x,y,who,r,re,sweat){const[c,c2]=SCARF[who];at(x,y,1,r,()=>halo(()=>{const k=lp(40,96,re);
  for(const d of[-1,1]){sk(quad([d*46,-8],[d*92,-34],[d*62,-20-k]),{w:14});circ(d*62,-22-k,10,{fill:INK,w:3});if(re>0)poly([[d*16-13,96+(d>0?14:0)],[d*16+13,96+(d>0?14:0)],[d*16+13,140+(d>0?14:0)],[d*16-13,140+(d>0?14:0)]],{fill:c,w:6})}
  ln(-48,-4,48,-4,{w:15});box(-46,2,92,94,24,{fill:OR,w:8});box(-30,42,60,40,12,{fill:OR2,w:6});
  tail([40,6],120,22,{c,w:6,dir:1,wind:.55,ph:1});circ(0,-26,50,{fill:OR,w:9});poly(crv([[-40,-56],[0,-104],[40,-56],[0,-70],[-40,-56]],6),{fill:OR2,w:8});if(!HL){ln(-32,-46,0,-26,{c:OR2,w:6});ln(32,-46,0,-26,{c:OR2,w:6});ln(0,-26,0,22,{c:OR2,w:6});el(OR2,0,-26,8)}},8))}

// 10 ─ Đỉnh núi lúc mặt trời lặn: một đường đèn thẳng tới đích
{const a=A('L09'),b=A('L09','mục'),c=A('L09','rõ');
shot(a-.16,'down',()=>{
  const p=PM(P.set,P.dusk,.4);cam(540,lp(990,960,K(a,2)),lp(1.05,1,K(a,2,sio)));sky(p);stars(50,121,620,.6);sun(770,800,190,p,{c:'#FFD27A',band:'#C9527A'});cloud(210,700,.7,p,{dai:1,a:.6});cloud(960,1010,.6,p,{dai:1,a:.7});
  hill(121,1120,70,260,p.L[0]);mount([[770,905,330]],1420,p.L[2],{d:dk(p.L[2],.3)});hill(123,1330,50,280,p.L[2],{mist:p.L[1]});mist(1330,120,p.sky[2],.5);
  const LP=[[438,1196],[520,1160],[590,1110],[640,1046],[690,985],[728,930]];g.lineWidth=6;g.strokeStyle='#FFE9A8';g.setLineDash([3,15]);g.lineCap='round';g.globalAlpha=K(b-.1,.3);g.beginPath();crv(LP).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();g.setLineDash([]);g.globalAlpha=1;
  LP.forEach(([x,y],i)=>{const k=pop(b-.05+i*(c+.15-b)/6,.22),s=lp(1.35,.6,i/5);if(k<=0)return;glow(x,y-44*s,90*s,'#FFD36B',.75);halo(()=>{ln(x,y,x,y-40*s,{w:7*s+1});circ(x,y-46*s,15*s*k,{fill:'#FFE38A',w:5*s+1})},5)});
  const tk=K(c,.3);glow(770,846,190,'#FFF0B8',.8*tk);at(770,838,1+.13*kick(c,18,5),0,()=>target(0,0,60));
  F(p.L[4],[[-200,1250],[60,1216],[210,1196],[430,1198],[500,1260],[470,1360],[560,1520],[520,1700],[700,2100],[-200,2100]]);F(lt(p.L[4],.12),[[60,1216],[210,1196],[430,1198],[500,1260],[300,1232]]);F(p.L[3],[[-200,1500],[250,1440],[480,1560],[900,1500],[1300,1590],[1300,2200],[-200,2200]]);let Y=hill(125,1600,60,240,p.L[4],{mist:p.fg});wood(Y,6,96,p.fg,{s:.9,ks:['thong']});
  const ar=K(b-.2,.35);fig({x:290,y:1206,s:.94,who:'A',e:T>c?'joy':'smile',look:[.7,-.35],nod:-.08,lean:-.03,wind:1.1,feet:[[-40,4],[44,-4]],hands:[[-52,96],mix([36,150],[132,-104],ar)],el:[-1,0]});
});sf(a-.12,'whoosh-fast',.35);for(let i=0;i<6;i++)sf(b-.05+i*(c+.15-b)/6,'pluck-soft',.35);sf(c,'ding-elevator',.3)}

// 11 ─ Cận mặt bạn giữa rừng chạng vạng: ba tấm biển hỏi
{const a=A('L09','người',2),b=A('L09','thi'),c=A('L09','học'),d=A('L09','chọn'),e=E('L09'),m=A('L09','tìm');
shot(a-.14,'whipL',()=>{
  const p=PM(P.dusk,P.night,.45),z=KK(a,e,sio);cam(540,960+z*10,lp(1.0,1.07,z));sky(p);stars(60,131,900,.7);
  hill(131,1000,60,240,p.L[1],{mist:p.L[0]});
  const tk=(x,w,c,dx)=>{F(c,crv([[x-w*.7,H],[x-w*.42,1400],[x-w*.36,800],[x-w*.5,200],[x-w*.5,-160],[x+w*.5,-160],[x+w*.5,200],[x+w*.36,800],[x+w*.42,1400],[x+w*.8,H]],5));F(c,crv([[x,900],[x+dx*.6,780],[x+dx,560],[x+dx+16,560],[x+dx*.6+40,800],[x+10,960]],5))};
  for(const[x,w,d_]of[[330,46,-120],[700,54,130],[540,34,60]])tk(x,w,p.L[2],d_);mist(1130,240,p.sky[2],.35);for(const[x,w,d_]of[[120,92,130],[960,104,-150]])tk(x,w,p.L[4],d_);
  for(let i=0;i<9;i++){const x=80+hash(i,133)*920+Math.sin(T*.9+i*2)*36,y=640+hash(i,134)*620+Math.cos(T*.7+i)*30,q=.5+.5*Math.sin(T*2.4+i*1.8);glow(x,y,34,'#FFF08A',q*.8);el('#FFFBD0',x,y,4)}
  glow(800,1330,520,'#FFB54D',.62);
  const lk=kf([[a,[.1,.1]],[m,[-.3,.2]],[b-.05,[-.3,.2]],[b+.12,[-.75,-.45]],[c-.05,[-.75,-.45]],[c+.12,[.75,-.35]],[d-.05,[.75,-.35]],[d+.15,[0,-.75]],[e+.3,[0,-.75]]],T),st=T>b;
  const Q=fig({x:500,y:2436,s:2.62,who:'B',e:st?'think':'flat',look:lk,sweat:T>c,tilt:lk[0]*.09,nod:.02,wind:.22,tl:92,hl:6,hands:[{w:mix([360,1700],[292+Math.sin(T*8)*8,1240],K(m,.3))},{w:[776,1476]}],el:[-1,0],over:true});
  lantern(784,1482,1.9);glow(784,1570,250,'#FFE9A0',.5);
  const S=(t,x,y,w,h,s,dr,c,r)=>{const k=spr(t-.08,15,.5);if(k>0)arrowSign(lp(dr>0?-300:1380,x,k),y,w,h,s,-dr,{c,r:r+Math.sin(T*2+x)*.02,z:h*.5})};
  S(b,262,800,300,122,'THI GÌ?',1,YE,-.07);S(c,806,846,310,122,'HỌC GÌ?',-1,'#FF9B7A',.07);
  const k=spr(d-.08,15,.5);if(k>0)at(520,lp(690,622,cl(k,0,1.1)),cl(k,0,1.12),Math.sin(T*2.2)*.02+kick(d,14,4)*.05,()=>halo(()=>{for(const q of[-190,190])ln(q,-70,q*1.05,-40,{w:7});box(-268,-52,536,108,16,{fill:'#8FE0D2',w:8});tx('TRƯỜNG NÀO?',0,0,64)},8));
  frame_('#0B0E28',{s:.8});
});sf(a-.1,'swipe-organic',.4);sf(m,'question-curious',.35);for(const t of[b,c,d])sf(t,'pop-hand',.55)}

// 12 ─ Đêm sao: bỏ bớt đá "áp lực" khỏi balo, đá thành vòng lửa trại
{const a=A('L10'),q=[A('L10','không'),A('L10','để'),A('L10','áp')],f=A('L10','cho'),e=E('L10');
shot(a-.2,'iris',()=>{
  const p=P.night,lit=K(Math.max(f,q[2]+.42),.45);cam(540,960,lp(1,1.05,K(a,3.2,sio)));sky(p);
  g.save();g.translate(540,700);g.rotate(-.5);for(let i=0;i<5;i++)al(.09,()=>el('#A9B6FF',(i-2)*40,(i-2)*12,760-i*110,120-i*18));g.restore();stars(150,141,1040,1);moon(860,640,66,p);
  if(T>a+.5){const u=cl((T-a-.9)/.5);if(u>0&&u<1){g.strokeStyle='#FFF7DC';g.lineWidth=5*(1-u)+1;g.lineCap='round';g.beginPath();g.moveTo(200+u*320,560+u*110);g.lineTo(200+u*320-130*(1-u),560+u*110-44*(1-u));g.stroke()}}
  mount([[250,900,300],[900,960,260],[560,1010,260]],1300,p.L[0],{cap:'#8FB0DA'});let Y=hill(143,1140,50,260,p.L[1],{lit:'#5178AE'});wood(Y,3,52,p.L[2],{s:.4,ks:['thong']});
  // phía xa: đống lửa của người đi trước
  glow(740,1080,90,'#FFB54D',.8);fire(800,1092,.24);fig({x:712,y:1096,s:.27,who:'A',e:'happy',hl:9,hands:[[-30,150],[80+Math.sin(T*8)*24,-110]]});
  Y=hill(145,1250,34,300,p.L[2]);wood(Y,6,104,p.L[4],{s:.95,ks:['thong'],no:x=>x>120&&x<960});
  hill(147,1362,8,340,'#1E3A63',{lit:'#3F659A',mist:p.fg,md:520});glow(660,1340,620,'#FF9A3D',.55*lit);
  const px=[540,790,665],pr=[64,62,92],rr_=[0,1,2].map(i=>{const t=q[i]-.02,u=cl((T-t)/.42);return{t,u}}),n=rr_.filter(o=>T>o.t).length,wt=1-n/3,last=T>q[2]+.4;
  const x=262,thr=rr_.find(o=>T>o.t-.16&&T<o.t+.2),lift=last?Math.abs(Math.sin((T-q[2]-.4)*7))*34*Math.exp(-(T-q[2]-.4)*2.2):0;
  const inP=[];const Q=fig({x,y:1376-lift,s:1.08,who:'B',mid:q_=>{if(!HL)inP[0]=q_.sh;rr_.forEach((o,i)=>{if(T<o.t){const k=[0,1,2].filter(j=>j<i&&T<rr_[j].t).length;stone(q_.sh[0]-92+(i-1)*40,q_.sh[1]+10-(i===2?26:4)+k*0,i===2?50:42,i,{sd:i+3,hl:5})}})},pk:lp(1,1.62,wt),e:last?(T>f+.2?'chill':'happy'):thr?'grit':T<q[0]?'worry':'smile',sweat:!last&&n<2,look:[.5,last?.1:.25],lean:lp(-.03,.3,wt)+(thr?.08:0),cr:lp(0,46,wt),nod:-.05,
    hands:thr?[[-40,130],[128,20]]:last?(T>f+.2?[[-34,150],[92,40]]:[[-148,-102],[152,-106]]):[[20,60],[46,70]],el:last&&T<f+.2?[-1,1]:null,wind:.3});
  // đá thò khỏi balo rồi bay thành vòng
  rr_.forEach((o,i)=>{const bx=Q.sh[0]-62,by=Q.sh[1]-4-i*4;if(T<o.t)return;const x1=px[i],y1=1386-pr[i]*.62+(i===2?34:0),u=o.u,b=kick(o.t+.42,22,7)*16;stone(lp(bx,x1,u),lp(by-20,y1,ei(u)*.6+u*.4)-Math.sin(Math.min(1,u*1.08)*Math.PI)*330-Math.max(0,b),lp(44,pr[i],u),(1-u)*-5,{sd:i+3,t:i===2&&u>.8?'ÁP LỰC':'',z:lp(22,38,cl((u-.8)/.2))})});
  rr_.forEach((o,i)=>dust(px[i],1392,o.t+.4,6,1,'#8FA8D0'));
  if(lit>0){fire(665,1346,1.55,lit);for(let i=0;i<12;i++){const u=(T*.7+hash(i,151))%1;al((1-u)*lit,()=>el('#FFC45E',660+Math.sin(T*2+i*2)*50*u+(hash(i,152)-.5)*90,1230-u*430,5-u*3))}stone(540,1347,62,0,{sd:3});stone(790,1348,60,0,{sd:4});stone(665,1370,92,0,{sd:5,t:'ÁP LỰC',z:38})}
  frame_('#070E24',{s:.62});
},{c:[792,1560],rings:[[1.2,'#FFB54D'],[1.1,'#FFE9A0']]});sf(a-.16,'cloth-swoosh',.35);q.forEach(t=>{sf(t,'whoosh-fast',.25);sf(t+.4,'thud-dull',.32)});sf(f,'reveal-zen',.35)}

// 13 ─ Từ vách đá nhìn ra: con đường trải dài thêm rồi toả thành nhiều lối, mỗi lối một ngọn đèn
{const a=A('L11'),b=A('L11','thêm'),c=A('L11','nhiều'),d=[c,A('L11','cơ'),A('L11','hội'),A('L11','lựa'),A('L11','chọn')],e=E('L11');
const GO=[[366,975],[492,905],[628,868],[778,908],[942,985]];
shot(a-.22,'up',()=>{
  const p=PM(P.night,P.pre,.62),u=KK(b-.25,c-.05,sio);cam(540,lp(985,960,K(a,2.4,sio)),lp(1.04,1,K(a,3,sio)));sky(p);stars(80,161,760,.7);glow(540,900,620,'#FFB98A',.45);cloud(230,640,.6,p,{dai:1,a:.5});cloud(840,580,.5,p,{dai:1,a:.45});
  mount([[628,752,240],[400,830,170],[860,830,190]],960,p.L[0],{cap:'#FFE0D0'});hill(161,930,30,250,p.L[1],{mist:mc(p.L[1],p.L[2],.5)});
  // biển bên phải
  g.fillStyle='#5C74B5';g.beginPath();g.moveTo(820,985);g.bezierCurveTo(940,960,1040,965,1200,955);g.lineTo(1200,1180);g.bezierCurveTo(1010,1130,960,1050,820,985);g.fill();
  const g0=g.createLinearGradient(0,930,0,1500);g0.addColorStop(0,mc(p.L[2],p.sky[2],.18));g0.addColorStop(1,p.L[3]);g.fillStyle=g0;g.beginPath();g.moveTo(-200,960);g.bezierCurveTo(200,920,600,930,830,985);g.bezierCurveTo(960,1050,1010,1130,1300,1190);g.lineTo(1300,2200);g.lineTo(-200,2200);g.fill();
  for(let i=0;i<46;i++){const v=hash(i,163),y=970+v*v*330,x=hash(i,164)*1200-60,s=.16+v*v*.5;if(y>1270||(x>800&&y<1190))continue;if(Math.abs(x-628)<60+v*60)continue;tree('thong',x,y,s,mc(p.L[3],p.L[4],v))}
  const road=(P0,w0,w1,k,c,gl)=>{const n=26,m=Math.round(n*k);if(m<2)return;const L=[],R=[];for(let i=0;i<=m;i++){const t=i/n,q=1-t,x=q*q*q*P0[0][0]+3*q*q*t*P0[1][0]+3*q*t*t*P0[2][0]+t*t*t*P0[3][0],y=q*q*q*P0[0][1]+3*q*q*t*P0[1][1]+3*q*t*t*P0[2][1]+t*t*t*P0[3][1],w=lp(w0,w1,Math.pow(t,.6));L.push([x-w,y]);R.push([x+w,y])}if(gl)al(.35,()=>F('#FFD98A',[...L.map(q=>[q[0]-7,q[1]]),...R.map(q=>[q[0]+7,q[1]]).reverse()]));F(c,[...L,...R.reverse()])};
  const J=[628,1130];
  GO.forEach((q,i)=>{const k=cl((T-d[i]+.1)/.32);road([J,[lp(J[0],q[0],.3),J[1]-60],[lp(J[0],q[0],.9),q[1]+90],[q[0],q[1]]],26,5,eo(k),'#FFE2A6',1)});
  road([[640,1430],[760,1310],[540,1230],[628,1118]],92,25,u,'#FFE2A6',1);
  // năm điểm đến
  const L=i=>K(d[i]+.12,.3),D_=(i,fn,s=1)=>{const[x,y]=GO[i],k=L(i);glow(x,y-50,150,'#FFD36B',.85*k);at(x,y,s*(1+.18*kick(d[i]+.12,18,6)),0,()=>fn(k>.3?'#FFE38A':'#3A4176',k))};
  D_(0,(w)=>{city(0,4,.5,'#4A4E92',{n:5,win:w==='#3A4176'?'#5C62A6':'#FFE38A',on:.7})});
  D_(1,(w)=>{halo(()=>{box(-46,-46,92,48,3,{fill:'#F0805A',w:4});poly([[-56,-46],[0,-84],[56,-46]],{fill:'#8E3F55',w:4})},4);for(const q of[-26,0,26])rr(w,q-7,-32,14,18,2)},.95);
  D_(2,(w,k)=>{flagp(0,0,84,'',{w:56,fh:34,fill:k>.3?OR:'#6C6FA8'})});
  D_(3,(w)=>{halo(()=>{box(-34,-60,68,62,4,{fill:'#7CC8F0',w:4});circ(0,-62,34,{fill:'#D9EEFA',w:4});},4);rr(w,-9,-28,18,30,4);ln(0,-62,22,-92,{w:7})},.95);
  D_(4,(w,k)=>{if(k>.2)al(.45*k,()=>{F('#FFE9A8',[[0,-104],[-210,-150],[-210,-70]]);F('#FFE9A8',[[0,-104],[150,-128],[150,-84]])});halo(()=>{poly([[-22,2],[-13,-88],[13,-88],[22,2]],{fill:'#FFF6E2',w:4});box(-18,-116,36,28,5,{fill:w,w:4});poly([[-22,-116],[0,-138],[22,-116]],{fill:RED,w:4})},4);rr(RED,-17,-50,34,14)});
  // vách đá + bạn quay lưng
  F('#1D2350',[[-200,1330],[120,1322],[420,1344],[590,1378],[700,1420],[660,1500],[740,1640],[700,2200],[-200,2200]]);F('#343C78',[[-200,1330],[120,1322],[420,1344],[590,1378],[700,1420],[520,1396],[300,1366],[-200,1358]]);lantern(352,1262,1.05);glow(352,1310,210,'#FFD98A',.5);glow(352,1352,330,'#FFB54D',.22);grass(165,x=>x>560?9000:1336+Math.max(0,x-120)*.06,'#1D2350',{h:30,gap:44});
  const hp=K(c,.4),hb=T>d[4];fig({x:196,y:1346,s:1.0,who:'B',back:true,wind:.8,f:1,hands:hb?[[-148,-98+Math.sin(T*9)*8],[148,-102+Math.cos(T*9)*8]]:[mix([-44,160],[-104,78],hp),mix([44,160],[138,-30],hp)],el:[-1,1],lean:.02,tilt:Math.sin(T*1.6)*.05});
  for(let i=0;i<8;i++){const q=(T*.12+hash(i,167))%1;al(Math.sin(q*Math.PI)*.8,()=>el('#FFE9A8',700+hash(i,168)*320,1420-q*300,4))}frame_('#10163A',{s:.55});
});sf(a-.2,'whoosh-deep',.4);sf(b-.1,'reverse-shimmer-swell',.3);d.forEach((t,i)=>sf(t+.1,'pluck-soft',.3+i*.03));sf(d[4]+.2,'shimmer-aha',.3)}

// 14 ─ Tự vẽ con dốc của mình: vệt sơn hoá thành sườn đồi, từ lớp 11 tới V-ACT 2028
{const a=A('L12'),t=A('L12','thời'),b=A('L12','tạo'),w=A('L12','thế'),e=E('L12');
const cy=x=>1300-lp(0,335,Math.pow(cl((x-130)/800),1.7))-14*Math.sin(x*.012);
shot(a-.3,'hills',()=>{
  const p=PM(P.pre,P.dawn,.35);cam(540,960,lp(1.03,1,K(a,2.6,sio)));sky(p);stars(36,171,560,.4);const sr=KK(a,e,sio);glow(760,1220,700,'#FFD49A',.5+.3*sr);sun(770,lp(1330,1200,sr),130,p);cloud(230,680,.7,p,{dai:1,a:.7});cloud(560,600,.45,p,{dai:1,a:.5});
  hill(171,1210,60,250,p.L[0],{mist:p.sky[3]});hill(173,1290,36,260,p.L[1],{mist:p.L[2]});
  const k=KK(b-.45,e-.05,sio),x=lp(150,866,k),tip=x+74;
  // sườn đồi mọc dưới nét vẽ
  if(T>b-.5){const pts=[];for(let q=60;q<=tip;q+=8)pts.push([q,cy(q)]);const clipP=()=>{g.beginPath();g.moveTo(60,1500);pts.forEach(q=>g.lineTo(...q));for(let i=1;i<=8;i++)g.lineTo(tip+90*Math.sin(i/8*Math.PI/2),cy(tip)+(1500-cy(tip))*Math.pow(i/8,2.2));g.closePath()};g.save();clipP();g.clip();const gr=g.createLinearGradient(60,0,930,0);gr.addColorStop(0,TE2);gr.addColorStop(.55,'#3DB88A');gr.addColorStop(1,OR);g.fillStyle=gr;g.fillRect(0,600,W,1000);for(let j=1;j<6;j++){g.strokeStyle='rgba(255,255,255,.17)';g.lineWidth=16;g.beginPath();pts.forEach((q,i)=>{const yy=q[1]+j*74;i?g.lineTo(q[0],yy):g.moveTo(q[0],yy)});g.stroke()}g.restore();halo(()=>sk(pts,{c:'#FFE27A',w:18,j:.8}),7);
    for(let q=190;q<tip-90;q+=104){const s=pop(b-.45+(q-60)/806*(e-b+.4)+.12,.3);if(s>0)tree(q%208<104?'tron':'thong',q-30,cy(q-30)+4,.34*s,q>560?'#FFE0A0':'#CFF0C0',{c2:q>560?'#F2B75C':'#8FD6A0',tk:'#7A4B34'})}}
  hill(175,1386,8,320,p.L[3],{lit:'#8C8AC4',mist:p.fg,md:460});
  [['LỚP 11',188,TE],['LỚP 12',500,'#FFFFFF'],['V-ACT 2028',800,OR]].forEach(([s,X,c],i)=>{const q=pop(t-.25+i*.17,.3);halo(()=>{ln(X,1386,X,1386+36*Math.min(1,q),{w:8});if(q>0)circ(X,1384,13*Math.min(1.1,q),{fill:c,w:6})},5);chip(s,X,1446,c,q,i===2?38:40,{r:0})});
  const g_=T>b-.4&&k<1?gait(T*11,52,30):{},y=T>b-.5?cy(x)-8:1378,bt=[tip+2,cy(tip)-4],dn=T>w+.12;
  const Q=fig({x,y:lp(1378,y,K(b-.5,.25)),s:.76,who:'B',e:dn?'happy':k>0?'joy':'smile',look:[.7,-.1],lean:k>0&&k<1?.14:.02,wind:.75,...g_,hands:[dn?[-146,-100]:g_.hands?g_.hands[0]:[-34,150],T>b-.55&&!dn?{w:[tip-30,cy(tip)-116]}:dn?[150,-106]:[70,20]],el:dn?[-1,1]:null});
  // cây cọ to
  const H1=Q.hands[1],ba=T>b-.55&&!dn?Math.atan2(bt[1]-H1[1],bt[0]-H1[0]):-1.0;at(H1[0],H1[1],.84,ba-Math.PI/2,()=>halo(()=>{box(-8,-104,16,170,7,{fill:WOOD,w:5});box(-15,58,30,28,5,{fill:'#D9D3E8',w:5});poly(crv([[-17,86],[-20,112],[0,138],[20,112],[17,86],[-17,86]],5),{fill:'#FFD34D',w:5})},6));
  if(dn){burst(Q.hd[0],Q.hd[1]+50,w+.12,230,YE,14,.5);for(const[X,Yy,r,q]of[[700,700,24,.1],[966,860,20,.22],[690,850,14,.3]])star4(X,Yy,r*pop(w+q,.3)*(1+.2*Math.sin(T*8+X)),'#FFF3B0')}
  grass(177,1610,p.fg,{h:60,gap:46});frame_(p.fg,{s:.5});
},{col:['#8C6BA6','#48457F','#21294F']});sf(a-.3,'swipe-cinematic',.35);sf(t-.2,'tick-single',.4);sf(b-.4,'riser-short-1s',.35);sf(w+.12,'success-studio',.35)}

// 15 ─ Cận bước chân đầu tiên: ngập ngừng, lặng một nhịp, rồi đặt xuống
{const a=A('L13'),b=A('L13','các'),c=A('L13','có'),d=A('L13','đầu'),e=E('L13');
shot(a-.1,'cut',()=>{
  const p=PM(P.dawn,P.rise,K(d+.05,.7)*.75),hit=d+.03,sq=T>hit?1-.55*Math.exp(-(T-hit)*3.2)*Math.cos((T-hit)*17)*.5-.22:1,sh=kick(hit,44,8);cam(540+sh*7,960+sh*13,lp(1.0,1.06,KK(a,c)));sky(p);
  const su=K(hit,.8,eo);sun(700,lp(1120,860,su),lp(150,210,su),p);if(T>hit)scr(()=>{g.save();g.translate(700,lp(1120,860,su));for(let i=0;i<14;i++){const q=i/14*TAU+T*.12;al(.2*su,()=>F('#FFF7D0',[[0,0],[Math.cos(q-.09)*1700,Math.sin(q-.09)*1700],[Math.cos(q+.09)*1700,Math.sin(q+.09)*1700]]))}g.restore()});
  cloud(190,640,.8,p,{dai:1,a:.7});cloud(920,600,.55,p,{dai:1,a:.6});
  mount([[180,900,260],[960,940,240]],1200,p.L[0],{cap:'#FFEBDD'});let Y=hill(181,1110,50,260,p.L[1],{lit:lt(p.L[0],.2)});wood(Y,4,60,p.L[2],{s:.42});Y=hill(183,1230,30,280,p.L[2],{lit:lt(p.L[1],.15)});wood(Y,6,100,p.L[3],{s:.7,no:x=>x>230&&x<900});
  const Yg=hill(185,1452,8,360,mc('#2F8F6A','#4FB46F',K(hit,.6)),{lit:'#9BE08E',mist:p.fg,md:420});
  // bệ BẮT ĐẦU: chữ khối, lún xuống khi giẫm
  const top=lp(1452,1262,sq),bx=326,bw=590;rr('rgba(21,20,58,.3)',bx-30,1440,bw+90,40,20);
  if(T>hit){dust(985,1474,hit,6,1.4);for(const s of[0,.12,.24]){const u=cl((T-hit-s)/.6);if(u>0&&u<1)al(1-u,()=>{g.strokeStyle='#FFF7D0';g.lineWidth=16*(1-u)+2;g.beginPath();g.ellipse(600,1456,lp(300,900,eo(u)),lp(20,90,eo(u)),0,0,TAU);g.stroke()})}}
  halo(()=>{poly([[bx,top],[bx+bw,top],[bx+bw,1452],[bx,1452]],{fill:T>hit?OR:'#8D86B8',w:10});poly([[bx+36,top-46],[bx+bw-36,top-46],[bx+bw,top],[bx,top]],{fill:T>hit?'#FFC46B':'#B9B3DA',w:10})},9);tx('BẮT ĐẦU',bx+bw/2,lp(top,1452,.6),Math.min(112,(1452-top)*.58),{c:T>hit?INK:CRM});
  // hai bàn chân lớn: giày xanh ngọc
  const ft=kf([[a-.1,[330,1010,-.12]],[a+.35,[470,930,.16]],[b,[500,980,.08]],[b+.2,[490,940,.2]],[c-.12,[505,985,.05]],[c-.02,[500,900,.24]],[d-.13,[520,800,.3],eo],[hit,[590,top-62,0],ei],[e+.6,[590,top-62,0]]],T),tr=T<c-.1?Math.sin(T*34)*2.5:0;
  const big=(x,y,r,leg,back_)=>{const S=5.1;halo(()=>{limb([leg[0],leg[1]],[leg[2],leg[3]],[x-14,y-84],{w:52});at(x,y,1,r,()=>{poly(crv([[-70,-128],[-62,-60],[-84,-8],[-84,28],[186,28],[190,-14],[150,-46],[84,-62],[34,-122],[-18,-138],[-70,-128]],6),{fill:back_?TE2:TE,w:13});if(HL)return;poly([[-86,8],[190,8],[188,40],[-84,40]],{fill:'#FFFFFF',w:11});cur([[86,-58],[108,-22],[112,6]],{w:8,c:TE2});for(let i=0;i<4;i++)ln(26+i*19,-104+i*17,52+i*19,-118+i*18,{w:11,c:CRM});cur([[20,-116],[-10,-164],[24,-176],[30,-128]],{w:8,c:CRM});cur([[34,-118],[66,-160],[84,-138],[46,-110]],{w:8,c:CRM});ln(-54,-46,-20,-46,{w:10,c:CRM})})},12)};
  big(112,1424,0,[-150,520,20,1010],1);big(ft[0]+tr,ft[1],ft[2],[-150,520,lp(ft[0]-60,ft[0]-120,cl((ft[1]-800)/400)),lp(640,820,cl((ft[1]-800)/400))]);
  flowers(187,x=>Yg(x)+52,['#FFFFFF','#FFD34D','#FF8FA3','#FF9F5A'],{gap:52,dy:150,h:62,r:12,k:x=>pop(hit+.06+Math.abs(x-600)/1500,.4)});grass(189,1640,p.fg,{h:60});
});sf(a,'heartbeat-suspense',.35);sf(c-.1,'suckback-vacuum',.3);sf(d+.02,'bass-impact',.42);sf(d+.05,'reveal-glass',.2)}

const ZF=E('L14')+1.3;
// 16 ─ Điện thoại giữa đồng hoa: bấm Follow
{const a=A('L14'),b=A('L14','vừa'),c=E('L14')+.1,ck=Math.max(b+.3,c-.55);
shot(a-.16,'flash',()=>{
  const p=P.rise,kk=kick(ck,34,9);cam(540,960+kk*8,1);sky(p);sun(560,760,230,p);cloud(140+T*5-200,640,.6,p);cloud(960,600,.5,p);
  let Y=hill(191,1130,50,260,p.L[1],{lit:'#FFE0AE'});wood(Y,4,60,p.L[2],{s:.4});Y=hill(193,1260,30,280,p.L[2],{lit:'#B9E6A8'});wood(Y,5,100,p.L[3],{s:.7,no:x=>x>150&&x<900});const Yg=hill(195,1376,8,340,'#46AE72',{lit:'#A8E89A',mist:p.fg,md:520});
  const u=spr(a-.08,12,.72),px=556,py=lp(2100,934,u);
  const back_=T>ck+.2,A1=pop(ck+.12,.4);
  if(A1>0)fig({x:lp(720,872,Math.min(1.08,A1)),y:1372,s:.98,who:'A',f:-1,e:'happy',look:[.6,-.1],lean:-.12,hands:[[-40,150],[-20+Math.sin(T*11)*18,-112]],wind:.5});
  at(px,py,1,-.025+kk*.012,()=>{halo(()=>{box(-226,-408,452,836,56,{w:14,fill:'#FFFFFF'})},9);rr('#EFF6F2',-206,-388,412,796,40);rr(INK,-52,-376,104,24,12);
    halo(()=>circ(0,-212,124,{w:7,fill:'#FFFFFF'}),6);g.save();g.beginPath();g.arc(0,-212,120,0,TAU);g.clip();g.drawImage(av,-122,-334,244,244);g.restore();
    tx('2K10 - Vừa Học Vừa Chill',0,-52,31);tx('@2k10.vuahocvuachill',0,-8,27,{c:'#5F6B83'});
    const on=T>=ck,q=1-.12*Math.exp(-Math.abs(T-ck)*14);at(0,86,q,0,()=>halo(()=>{box(-166,-48,332,96,28,{fill:on?'#FFFFFF':OR,w:8,c:on?OR2:INK});tx(on?'Đang follow ✓':'+ Follow',0,0,on?44:54,{c:on?'#C24A00':INK})},on?0:5));
    // ba ô video: cảnh nhỏ trong phim
    for(let i=0;i<3;i++){const x=-190+i*130;g.save();g.beginPath();g.roundRect(x,168,120,208,14);g.clip();const C=[P.dawn,P.gold,P.set][i];g.fillStyle=C.sky[1];g.fillRect(x,168,120,208);g.fillStyle=C.sky[3];g.fillRect(x,260,120,120);el(C.sun,x+[80,40,60][i],250,26);F(C.L[2],[[x-10,330],[x+40,280],[x+80,312],[x+130,270],[x+130,400],[x-10,400]]);F(C.L[4],[[x-10,350],[x+60,330],[x+130,352],[x+130,400],[x-10,400]]);F('#FFFFFF',[[x+12,358-0],[x+12,340],[x+26,349]]);g.restore()}});
  if(T>ck)for(let i=0;i<10;i++){const q=(T-ck)/.95,an=-Math.PI/2+(i-4.5)*.34;if(q<1)heart(px+Math.cos(an)*lp(250,430,eo(q)),py+40+Math.sin(an)*lp(300,400,eo(q))+q*30,28*(1-q*.4),[RED,OR,TE,YE][i%4],1-q*q)}
  const jr=T>ck-.36&&T<ck+.34,ju=cl((T-ck+.36)/.7),bx=lp(146,172,K(ck-.4,.3)),jm=jr?Math.sin(ju*Math.PI)*70:0,r=K(ck-.3,.28)*(1-K(ck+.14,.2)),bt=[px-128,py+92];
  const w1=T>ck+.34;fig({x:bx,y:1384-jm,s:1.0,who:'B',e:T>ck?'happy':'smile',look:[.8,-.2],lean:.04+r*.16,wind:.6,cr:T<ck-.2&&T>ck-.5?26:0,feet:jr?[[-52,-16],[36,-50]]:null,hands:[w1?[-146,-100+Math.sin(T*11)*12]:[-36,160],r>.02?{w:mix([bx+60,1080],bt,r)}:[w1?60:52,w1?60:110]],el:w1?[-1,0]:null,over:true});
  burst(bt[0],bt[1],ck,90,YE,10,.35);
  flowers(197,x=>Yg(x)+34,['#FFFFFF','#FFD34D','#FF8FA3'],{gap:70,dy:160,h:54,r:11});frame_(p.fg,{s:.5});confetti(ck+.1,24,560,1500);
},{c:[600,1330],rings:[[1.2,'#FF9417'],[1.1,'#FFE9A8']]});sf(a-.12,'whoosh-fast',.4);sf(ck,'click-mouse-1',.85);sf(ck+.04,'ding-notification',.4);sf(ck+.12,'pop-rubber',.35)}

// 18 ─ Lùi xa: cả chặng đường từ bến lớp 11 lên tới đỉnh, hai hàng dấu chân cạnh nhau. Vương miện hạ xuống làm logo kết
{const a=E('L14')+.16,l=a+.45,e=ZF;
shot(a-.14,'iris',()=>{
  const p=P.rise,z=K(a-.2,1.5,eo);cam(540,lp(880,960,z),lp(1.5,1,z));sky(p);
  scr(()=>{g.save();g.translate(540,860);for(let i=0;i<16;i++){const r=i/16*TAU+T*.1;al(.18,()=>F('#FFF9DC',[[0,0],[Math.cos(r-.085)*1700,Math.sin(r-.085)*1700],[Math.cos(r+.085)*1700,Math.sin(r+.085)*1700]]))}g.restore()});
  sun(540,780,190,p);cloud(150+T*4-220,700,.55,p);cloud(960-T*4+220,640,.46,p);birds(150,600,4,.7,'#2F7F96',30);
  mount([[130,960,240],[930,930,260]],1240,p.L[1],{cap:'#FFFFFF',d:p.L[2]});
  let Y=hill(211,1195,34,250,p.L[2],{lit:'#BDE8A6'});wood(Y,4,64,p.L[3],{s:.42});
  mount([[540,835,400]],1330,'#3F9A84',{d:'#2B7A74'});F('#7FD49B',[[486,858],[540,850],[596,858],[640,900],[590,892],[540,912],[490,892],[440,904]]);
  Y=hill(215,1268,18,300,'#5DB983',{lit:'#B5EBA0',mist:'#2F8F6A'});wood(Y,6,118,'#2F8F6A',{s:.62,no:x=>x>130&&x<860,cc:'#F2A35C'});
  // con đường và hai hàng dấu chân
  const R_=crv([[236,1368],[420,1330],[690,1300],[806,1236],[640,1180],[430,1130],[380,1070],[520,1020],[640,975],[600,922],[545,862]],14),n=R_.length,L=[],Q=[],nr=i=>{const b=R_[Math.min(n-1,i+1)],c=R_[Math.max(0,i-1)],d=Math.hypot(b[0]-c[0],b[1]-c[1])||1;return[-(b[1]-c[1])/d,(b[0]-c[0])/d]};
  R_.forEach((q,i)=>{const w=lp(34,8,Math.pow(i/n,.7)),m=nr(i);L.push([q[0]+m[0]*w,q[1]+m[1]*w*.62]);Q.push([q[0]-m[0]*w,q[1]-m[1]*w*.62])});F('#D9B77E',[...L.map(q=>[q[0],q[1]+7]),...Q.map(q=>[q[0],q[1]+7]).reverse()]);F('#FFEBC2',[...L,...[...Q].reverse()]);
  const gk=KK(a-.1,e,sio)*n;for(let i=2;i<n-3;i+=4){if(i>gk)break;const w=lp(13,3.4,Math.pow(i/n,.7)),m=nr(i),q=R_[i],s=pop(a-.1+(i/n)*(e-a)*.9,.2)>0?1:1;el(YE2,q[0]+m[0]*w*1.15,q[1]+m[1]*w*.75,w*.72*s,w*.4*s);el(TE2,q[0]-m[0]*w*1.15,q[1]-m[1]*w*.75,w*.72*s,w*.4*s)}
  // kỷ niệm dọc đường
  fire(770,1330,.3);for(const[x,c]of[[744,0],[770,4],[796,0]])el('#7C86A8',x,1334+c,17,11);at(902,1262,.34,0,()=>target(0,-60,60));
  // hồ và bến lớp 11
  water(1392,H+300,'#2B8FA6',p,{sx:560,sy1:1880,sw:190,top:'#A8DDD2',hi:'#FFF7D8'});
  for(const x of[-20,110,240]){rr('#6B4638',x-10,1406,20,150)}rr('#8A5A54',-60,1396,360,24);rr('#D39A72',-60,1380,360,22);for(let i=0;i<8;i++)rr('#A56B58',-40+i*44,1380,4,22);
  board(160,1384,190,196,['BẾN','LỚP 11'],{z:42,c:'#FFE0A8',r:kick(l,22,5)*.07});burst(160,1188,l,170,YE,12,.45);
  duck(760,1600,.8);
  // hai bạn trên đỉnh
  const j=o=>Math.abs(Math.sin((T-a)*5.4+o))*20*Math.exp(-(T-a)*.45),up=q=>[[-148,-104+Math.sin(T*9+q)*8],[150,-106+Math.cos(T*9+q)*8]];
  flagp(622,868,330,'V-ACT 2028',{w:300,fh:84,z:42});
  fig({x:470,y:860-j(1.2),s:.43,who:'B',e:'happy',wind:.9,hands:up(0),el:[-1,1],hl:10});fig({x:562,y:860-j(0),s:.43,who:'A',e:'happy',wind:.9,hands:up(1),el:[-1,1],hl:10});
  chip('@2k10.vuahocvuachill',540,1448,CRM,pop(e+.05,.35),44,{r:0});confetti(a,26,520,1400);
},{c:[540,1000],rings:[[1.16,'#FF9417'],[1.08,'#FFE9A8']]});sf(a-.1,'whoosh-deep',.4);sf(l,'pop-organic',.45);sf(e+.62,'wood-hit-medium',.55);sf(e+.68,'shimmer-aha',.5)}
// cờ bay sang trái, chữ đọc xuôi
function flagW(x,y,h,k){halo(()=>{ln(x,y,x,y-h,{w:12});circ(x,y-h-8,12,{fill:YE,w:5})},8);if(k<=.03)return;const w=440*k,fh=112,wv=u=>Math.sin(u*5.4-T*6)*10*u,U=[],D=[];for(let i=0;i<=14;i++){const u=i/14;U.push([x-w*u,y-h+10+wv(u)]);D.push([x-w*u,y-h+10+fh+wv(u)])}halo(()=>poly([...U,...[...D].reverse()],{fill:OR,w:8}),8);if(k<.7)return;g.save();g.font='58px Sign';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.globalAlpha*=(k-.7)/.3;const t='V-ACT 2028',ws=[...t].map(c=>g.measureText(c).width),tot=ws.reduce((a,b)=>a+b,0);let xx=x-w*.5-tot/2;[...t].forEach((c,i)=>{const X=xx+ws[i]/2;g.fillText(c,X,y-h+12+fh/2+wv((x-X)/w)+3);xx+=ws[i]});g.restore()}
const END=ZF+2.2;

// Vương miện Empire: nhãn dán vàng ở đỉnh khung suốt video, cuối bài hạ xuống thành logo kết
let _cr;function crownImg(){if(_cr)return _cr;const c=document.createElement('canvas');c.width=400;c.height=346;const q=c.getContext('2d'),til=(col)=>{const o=document.createElement('canvas');o.width=400;o.height=346;const r=o.getContext('2d');r.drawImage(em,0,0,320,266,40,40,320,266);r.globalCompositeOperation='source-in';r.fillStyle=col;r.fillRect(0,0,400,346);return o};
  const a=til(CRM),b=til(INK);for(let r=30;r>=6;r-=6)for(let i=0;i<40;i++)q.drawImage(a,Math.cos(i/40*TAU)*r,Math.sin(i/40*TAU)*r);for(let r=15;r>=3;r-=4)for(let i=0;i<32;i++)q.drawImage(b,Math.cos(i/32*TAU)*r,Math.sin(i/32*TAU)*r);
  q.globalCompositeOperation='source-over';q.drawImage(em,0,0,320,266,40,40,320,266);return _cr=c}
function crown(){const t0=ZF+.4,u=cl((T-t0)/.26),land=t0+.26,k=ei(u),q=T>land?Math.exp(-(T-land)*7)*Math.cos((T-land)*24):0,x=CX+20,w=lp(108,170,k),y=lp(250,452,k)+Math.sin(T*1.8)*3*(1-k),s=w/320;
  if(T>land)for(const[a,b,r,d]of[[-140,-100,24,.05],[144,-74,28,.12],[-122,-14,16,.2],[122,-150,16,.26]])star4(x+a,y+b,r*pop(land+d,.3)*(1+.22*Math.sin(T*7+a)),'#FFFFFF');
  at(x,y,[1+.16*q,1-.16*q],Math.sin(T*1.3)*.025*(1-k),()=>g.drawImage(crownImg(),-200*s,-306*s,400*s,346*s))}

// ---------- chữ: | xuống dòng, *cam* = lợi thế / người đi trước, _xanh_ = bạn ----------
const CUE=[[0,'Cùng là *2K10,*|mà có người'],[A('L01','đã'),'đã *đi* *trước*|*bạn* *rồi.*'],
[A('L02'),'Trong khi _bạn_|vẫn nghĩ'],[A('L02','kỳ'),'_kỳ_ _thi_ _đại_ _học_'],[A('L02','là'),'là chuyện của|_năm_ _lớp_ _12,_'],
[A('L03'),'có những bạn *2K10*|đã bắt đầu tìm hiểu'],[A('L03','ngành'),'*ngành* *học,*|*trường* *mục* *tiêu*'],[A('L03','và'),'và các|*kỳ* *thi* *ĐGNL.*'],
[A('L04'),'Trong khi _bạn_|chỉ học để _vượt_ _qua_'],[A('L04','kỳ'),'_kỳ_ _thi_ _cuối_ _HKI,_'],
[A('L05'),'có những bạn đang|*tận* *dụng* kỳ thi này'],[A('L05','để'),'để *hệ* *thống*|*kiến* *thức*'],[A('L05','và'),'và xây dựng|*nền* *tảng* *lâu* *dài.*'],
[A('L06'),'Sự khác biệt ấy'],[A('L06','có'),'có thể _chưa_|_thể_ _hiện_ _rõ_'],[A('L06','ngay'),'ngay bây giờ,'],
[A('L07'),'nhưng sau *6* *tháng*|hay *một* *năm,*'],[A('L07','khoảng'),'*khoảng* *cách*|hoàn toàn có thể'],[A('L07','trở'),'trở nên *đáng* *kể.*'],
[A('L08'),'Khi bước vào|*lớp* *12,*'],[A('L08','một'),'một người có thể|*bắt* *đầu* *luyện* *đề,*'],[A('L08','trong'),'trong khi|người còn lại'],[A('L08','vẫn'),'vẫn phải|dành thời gian'],[A('L08','củng'),'_củng_ _cố_|_kiến_ _thức_ _nền._'],
[A('L09'),'Một người đã có|*mục* *tiêu* *rõ* *ràng,*'],[A('L09','người',2),'người còn lại|mới bắt đầu tìm hiểu'],[A('L09','mình'),'mình nên _thi_ _gì,_|_học_ _gì_'],[A('L09','và'),'và chọn|_trường_ _nào._'],
[A('L10'),'*Xuất* *phát* *sớm*|không phải'],[A('L10','để'),'để tạo thêm _áp_ _lực_|cho bản thân,'],
[A('L11'),'mà để có thêm|*thời* *gian* *chuẩn* *bị*'],[A('L11','và'),'và *nhiều* *cơ* *hội*|*lựa* *chọn* hơn.'],
[A('L12'),'*2K10* vẫn còn|*thời* *gian*'],[A('L12','để'),'để *tạo* *lợi* *thế*|cho chính mình.'],
[A('L13'),'Quan trọng là|các bạn'],[A('L13','có'),'*có* *bắt* *đầu*|hay không!'],
[A('L14'),'Follow *2K10*|*Vừa* *học* *vừa* *chill* nhé!'],[E('L14')+.3,'']];
