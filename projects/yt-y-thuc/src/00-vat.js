// ===== MÁY LÀM PIXEL: vẽ bằng vector vào khung nhỏ, ép bảng màu (có trộn chấm), rồi phóng to không làm mượt =====
const PAL={
  c1:['#07061a','#1a1145','#43289c','#ff3d8b','#ff9cc4','#46f27a','#ffd23f','#ff3b3b'],
  tao:['#120a24','#3a1530','#7a2b33','#b8492f','#e8873a','#ffd37a','#fff3d0','#4a7a3a','#8fd14f','#5a3f9c','#c08ad6','#ff3d8b'],
  xray:['#06122e','#0d2c5e','#15589c','#22a0c9','#7df0e8','#f2ffee','#ffd23f','#ff3d8b','#ff8f5a'],
  nha:['#1b1030','#3f2352','#7a3f63','#c26a5a','#f0a55e','#ffe0a3','#fffaf0','#2a7f8a','#5fd0b8','#46f27a','#ff3b3b','#ff3d8b'],
  c2:['#0a1030','#123063','#1b63a5','#2cb1cf','#8cf0e0','#fff7dc','#ff3d8b','#ff9cc4','#ffb43d','#e8553a','#1f6b45','#5cc85a','#c6ee6a','#4a2350'],
  nuoc:['#071a33','#0c3657','#12607a','#1f9a94','#66d9b4','#d8ffd2','#fffbe0','#3a1f3d','#6b3a4a','#a8614f','#ff8fb8','#ffd0dc','#ffb43d','#b28cff'],
  be:['#0e2036','#1d4260','#3a7f97','#79c4c9','#bfe8dd','#f3fff4','#9fb0ad','#ff8fb8','#ffd0dc','#ffb43d','#e8553a','#5a2a5e','#b28cff'],
  dem:['#0a0a22','#1a1a48','#31307a','#4b57b8','#7fb2ea','#d9f4ff','#ffe27a','#ff9d3d','#ff3d8b','#e33b4b','#3fd08f','#5a2a5e','#ffd0dc'],
  c3:['#1a0f33','#34195a','#5c2a82','#93398f','#d14f86','#ff7a62','#ffab52','#ffd96b','#fff5cf','#1f4a4f','#2f7d5b','#63b25a','#b5dc6a','#ff3d8b','#ffa3c8','#e8303f','#6b3a2a','#ffffff'],
  ong:['#1c1026','#40204a','#7d2f63','#c94a6b','#ff7f5e','#ffb74a','#ffe07a','#fff8d8','#174a56','#24868a','#5ad1b0','#c4f2c8','#8a4a24','#5b2d1c','#ffffff','#5b6ee0'],
  ban:['#0d0b26','#1b1c52','#2c3f94','#3f7fd0','#6fd6e8','#e6fff2','#2f9a62','#9be35c','#ffb43d','#ff6b4a','#ff3d8b','#ffa3c8','#7a3fc0','#ffd42e'],
};
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47),_lut=new Map(),_pc=new Map();
function pixel(w,pal,draw,o={}){const {d=26,x=0,y=0,k=1}=o,h=round(w*9/16),key=w+(o.id||'');if(!_pc.has(key)){const c=document.createElement('canvas');c.width=w;c.height=h;_pc.set(key,[c,c.getContext('2d',{willReadFrequently:true})])}
  const [c,q]=_pc.get(key),keep=g,ck=KZ.check;g=q;KZ.check=false;q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.clearRect(0,0,w,h);q.setTransform(w/W,0,0,h/H,0,0);q.lineCap=q.lineJoin='round';q.save();
  try{draw()}finally{q.restore();g=keep;KZ.check=ck}
  if(pal){if(!_lut.has(pal))_lut.set(pal,[new Int16Array(32768).fill(-1),PAL[pal].map(z=>[1,3,5].map(i=>parseInt(z.substr(i,2),16)))]);const [L,C]=_lut.get(pal),im=q.getImageData(0,0,w,h),a=im.data;
    for(let j=0,i=0;j<h;j++)for(let n=0;n<w;n++,i+=4){if(a[i+3]<110){a[i+3]=0;continue}a[i+3]=255;const b=d*BAYER[(j&3)*4+(n&3)],R=min(255,max(0,a[i]+b))|0,G=min(255,max(0,a[i+1]+b))|0,B=min(255,max(0,a[i+2]+b))|0,u=(R>>3)<<10|(G>>3)<<5|B>>3;let m=L[u];
      if(m<0){let e=1e9;const r=(R>>3)*8.2,gg=(G>>3)*8.2,bb=(B>>3)*8.2;C.forEach((z,v)=>{const l=.3*(z[0]-r)+.59*(z[1]-gg)+.11*(z[2]-bb),f=.5*(z[0]-r)**2+.8*(z[1]-gg)**2+.45*(z[2]-bb)**2+1.2*l*l;if(f<e){e=f;m=v}});L[u]=m}
      a[i]=C[m][0];a[i+1]=C[m][1];a[i+2]=C[m][2]}
    q.setTransform(1,0,0,1,0,0);q.putImageData(im,0,0)}
  g.save();g.imageSmoothingEnabled=false;g.drawImage(c,0,0,w,h,x,y,W*k,H*k);g.restore()}
// khối bám đúng lưới pixel khi đang vẽ trong khung nhỏ
function pbox(x,y,w,h,c,r=0){const m=g.getTransform();if(g===KZ.main||abs(m.b)>.002||r||g.canvas.width>600)return box(x,y,w,h,c,r);const a=round(m.a*x+m.e),b=round(m.d*y+m.f),u=round(m.a*(x+w)+m.e),v=round(m.d*(y+h)+m.f);g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=c;g.fillRect(min(a,u),min(b,v),max(1,abs(u-a)),max(1,abs(v-b)));g.restore()}
const nac=(t,f=10)=>floor(max(0,t)*f+1e-6)/f;                               // thời gian giật nấc kiểu máy cũ
const scan=(a=.16)=>{g.save();fade(a);stamp('ytscan',0,0,8,H,()=>{for(let y=0;y<H;y+=6)box(0,y,8,2,'#000000')},1);g.drawImage(_layers.get('ytscan'),0,0,8,H,0,0,W,H);g.restore()};
// chữ pixel: vẽ nhỏ, cắt ngưỡng, phóng to. Tự ghi vào sổ kiểm chữ như text()
function ptext(x,y,s,size=72,o={}){s=_tr(s);const {c='#ffffff',u=6,align='center',w=800,sh='#07061a'}=o,f=round(size/u),key=`pt|${s}|${f}|${c}|${w}`;
  g.font=`${w} ${f}px "Be Vietnam Pro"`;const tw=ceil2(g.measureText(s).width)+4,th=round(f*1.5);
  if(!_layers.has(key)){const L=layer(key,tw,th,()=>{g.font=`${w} ${f}px "Be Vietnam Pro"`;g.textBaseline='middle';g.textAlign='left';g.fillStyle=c;g.fillText(s,2,th*.54)}),q=L.getContext('2d'),im=q.getImageData(0,0,tw,th);for(let i=3;i<im.data.length;i+=4)im.data[i]=im.data[i]>118?255:0;q.putImageData(im,0,0);
    const S=document.createElement('canvas');S.width=tw;S.height=th;const z=S.getContext('2d');z.drawImage(L,0,0);z.globalCompositeOperation='source-in';z.fillStyle=sh;z.fillRect(0,0,tw,th);_layers.set(key+'s',S)}
  const X=round((align==='left'?x:align==='right'?x-tw*u:x-tw*u/2)/u)*u,Y=round((y-th*u/2)/u)*u;g.save();g.imageSmoothingEnabled=false;if(sh){g.drawImage(_layers.get(key+'s'),X+u,Y+u,tw*u,th*u)}g.drawImage(_layers.get(key),X,Y,tw*u,th*u);g.restore();
  if(KZ.check){const m=g.getTransform(),hh=f*u*.74,q=[[X+u,y-hh/2],[X+tw*u-u,y+hh/2]].map(([a,b])=>[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f]),r={s,a:g.globalAlpha,px:size*hypot(m.a,m.b),x0:q[0][0],y0:q[0][1],x1:q[1][0],y1:q[1][1]};
    if(r.a>.5&&g.canvas===KZ.canvas){const A=max(0,floor(r.x0)),B=max(0,floor(r.y0)),w2=min(W,round(r.x1))-A,h2=min(H,round(r.y1))-B;if(w2>4&&h2>4){r.box=[A,B,w2,h2];r.img=g.getImageData(A,B,w2,h2).data}}KZ.texts.push(r)}
  return tw*u}
const ceil2=x=>Math.ceil(x);
// ===== THANH TRẠNG THÁI: máu + bảy ô khả năng =====
const ICON=['....#.....|....##....|....###...|#########.|##########|#########.|....###...|....##....|....#.....','...####...|.##....##.|#...##...#|#..####..#|#..####..#|#...##...#|.##....##.|...####...','.#........|.#####....|.########.|.########.|.#####....|.#........|.#........|.#........|####......',
  '.....#####|......####|.......###|#.....##.#|.#...##...|..#.##....|...##.....|...##.....|...##.....|...##.....','..........|.###..###.|#...##...#|#.#.##.#.#|#.#.##.#.#|#...##...#|.###..###.|..........','..######..|.#......#.|.#.#....#.|.##.....#.|.#......#.|.#....#.#.|..######..|....##....|...####...',
  '...####...|..##..##..|......##..|.....##...|....##....|....##....|..........|....##....|....##....'].map(z=>z.split('|'));
const MAUO=['#ff3d8b','#2cc7c9','#ffb43d','#9b6bff','#5cc85a','#ff7a3d','#ffffff'];
function icon(k,x,y,u,c){const q=ICON[k],h=q.length;q.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){let n=i;while(r[n+1]==='#')n++;box(x+(i-5)*u,y+(j-h/2)*u,(n-i+1)*u,u,c);i=n}})}
function oKyNang(k,x,y,z,on,o={}){const u=z/14,c=MAUO[k];box(x-z/2,y-z/2,z,z,on?c:'#1a1145');box(x-z/2+u,y-z/2+u,z-2*u,z-2*u,on?dark(c,.5):'#0b0826');if(on)box(x-z/2+u,y-z/2+u,z-2*u,u,lite(c,.35));icon(k,x,y,u,on?'#ffffff':(k===6?'#6a5bb8':'#352a75'));if(o.moi>0){g.save();fade(o.moi);box(x-z/2,y-z/2,z,z,'#ffffff');g.restore()}}
const TIM='.##.##.|#######|#######|.#####.|..###..|...#...'.split('|');
function hud(lv,o={}){const {mau=.7,moi=-1,p=1}=o,y=lerp(-90,62,outCubic(p));TIM.forEach((r,j)=>[...r].forEach((q,i)=>q==='#'&&box(44+i*6,y-18+j*6,6,6,'#ff3b3b')));
  box(98,y-20,264,36,'#07061a');for(let i=0;i<10;i++)box(104+i*25,y-14,21,24,i<mau*10-.01?(mau<.35?'#ff3b3b':'#46f27a'):'#2a1d5c');
  for(let k=0;k<7;k++){const n=k===lv-1&&moi>=0;oKyNang(k,1920-60-(6-k)*78,y+(n?6*outBack(moi)*sin(PI*clamp(moi)):0),66,k<lv-(n&&moi<.25?1:0),{moi:n?1-clamp(moi*1.6):0})}}
function bangCap(s,n,ten,o={}){const k=bump(s.t,.08,.3,o.hold||2,(o.hold||2)+.2);if(k<=0)return;const {x=960,y=830,c=MAUO[n-1]}=o,w=max(measure(ten,132),measure('LEVEL '+n,54))+150,h=236,q=outCubic(k);g.save();g.beginPath();g.rect(x-w/2-16,y-h/2*q-16,w+32,h*q+32);g.clip();
  box(x-w/2,y-h/2-12,w,h+24,'#07061a');box(x-w/2-12,y-h/2,w+24,h,'#07061a');box(x-w/2,y-h/2,w,h,c);box(x-w/2+12,y-h/2+12,w-24,h-24,dark(c,.62));box(x-w/2+12,y-h/2+12,w-24,12,dark(c,.35));if(k>.9){ptext(x,y-58,'LEVEL '+n,54,{c:lite(c,.45),u:6});ptext(x,y+38,ten,126,{c:'#ffffff',u:9})}g.restore()}
// ===== NHÂN VẬT Ô VUÔNG, tiến hóa theo cấp. (x,y) = tâm thân, s=1 → cạnh 100 =====
function vuong(lv,x,y,s=1,o={}){const {t=T,dir=1,look=[.5,0],mo=0,sq=0,rot=0,wk=0,shut=0,c='#ff3d8b',buon=0}=o,D=dark(c,.34),L=lite(c,.42);at(x,y,rot,s*dir*(1+sq*.5),s*(1-sq*.5));
  if(lv>=3){for(const d of[1,-1]){const a=wk?sin(t*11+(d>0?PI:0)):0;pbox(d*24-11+a*14,44,22,26-max(0,-a)*10,d>0?D:dark(c,.18));pbox(d*24-13+a*14,62-max(0,-a)*10,32,12,'#34195a')}
    path('M-50-26h-30q-14 4-14 22v20q0 16 14 18h30z','#6b3a2a');pbox(-92,-14,42,11,'#ffab52');pbox(-80,4,18,20,'#ffd96b')}      // ba lô ký ức
  if(lv===1){pbox(-50,-50,100,100,c);if(!o.tron){pbox(-50,-50,100,10,L);pbox(-50,40,100,10,'#43289c')}if(mo>0){poly([[50,-46*mo],[-6,0],[50,46*mo]],'#07061a')}}
  else{const r=lv>=4?16:lv>=3?12:0;pbox(-50,-50,100,100,c,r);pbox(-50,30,100,20,D,r?8:0);if(r)pbox(-50,30,100,10,D);pbox(-42,-46,84,9,L,r?4:0);
    if(lv===2){const op=1-shut;pbox(-8,-26*op-2,48,50*op+4,'#fff7dc');pbox(6+look[0]*12,-14*op+look[1]*10,22,28*op,'#0a1030');pbox(0,30,34,8,'#4a2350')}
    else{for(const d of[0,1]){pbox(-6+d*30,-26,22,30*(1-shut)+3,'#fff5cf',4);pbox(-1+d*30+look[0]*7,-18+look[1]*7,12,18*(1-shut)+2,'#1a0f33',3)}
      if(mo>0)oval(16,24,12,9*mo+3,'#34195a');else curve(4,20+buon*8,17,28-buon*16,30,20+buon*8,'#34195a',6);curve(-10,-50,-14,-84,6+8*sin(t*5),-92,D,9);dot(8+8*sin(t*5),-94,9,'#ffd96b')}}
  done()}
// ===== CON VẬT CẤP 1–3 =====
function giun(x,y,s,o={}){const {t=T,rot=0,n=26,amp=26,c='#ffd37a',c2='#e8873a',sp=5,r=24,ho=.0}=o;at(x,y,rot,s);const P=i=>[-i*19,amp*(.35+.65*min(1,i/8))*sin(i*.42-t*sp)];
  for(let i=n;i>=0;i--){const [a,b]=P(i),q=r*(i>n-9?.12+.88*(n-i)/9:i<3?.72+.09*i:1);dot(a,b+5,q,c2)}for(let i=n;i>=0;i--){const [a,b]=P(i),q=r*(i>n-9?.12+.88*(n-i)/9:i<3?.72+.09*i:1);dot(a,b-2,q*.86,c)}
  for(let i=3;i<n-5;i++){const [a,b]=P(i);dot(a,b+3,r*.3,c2)}const [a,b]=P(0);dot(a+9,b,6+9*ho,'#3a1530');done();return P}
function sua(x,y,s,o={}){const {t=T,rot=0,c='#ff8fb8',l='#ffd0dc',mat=0,xq=0,tua=1}=o,k=.5+.5*sin(t*5),w=78-12*k,h=92+10*k;at(x,y,rot,s);
  if(tua)for(const d of[-1,-.36,.36,1]){const bx=d*w*.86,q=d*18;g.beginPath();g.moveTo(bx,h*.52);for(let i=1;i<9;i++)g.lineTo(bx+q*i*.18+9*sin(i*.9-t*4+d*3),h*.52+18+i*21);pen('#b28cff',5);path(`M${bx-9} ${h*.4}h18l${-4+d*4} 34h-9z`,'#ffb43d')}
  g.beginPath();g.moveTo(-w,h*.5);g.bezierCurveTo(-w*1.1,-h*.5,-w*.9,-h*.92,-w*.38,-h*.95);g.lineTo(w*.38,-h*.95);g.bezierCurveTo(w*.9,-h*.92,w*1.1,-h*.5,w,h*.5);g.quadraticCurveTo(0,h*.72,-w,h*.5);g.save();fade(.86);fill(c);g.restore();
  path(`M${-w*.7} ${h*.3}Q${-w*.8} ${-h*.55} ${-w*.3} ${-h*.76}H${-w*.02}Q${-w*.44} ${-h*.3} ${-w*.34} ${h*.4}Z`,l);if(xq){g.save();fade(xq);curve(-w*.92,h*.12,0,h*.34,w*.92,h*.12,'#ffb43d',8);for(const d of[-.92,0,.92])dot(d*w,h*(d?.12:.23),11,'#fffbe0');g.restore()}
  for(const d of[-1,0,1]){const ex=d*w*.72,ey=h*.12+(d?0:12);at(ex,ey,-rot);line(0,-20,0,0,'#6b3a4a',5);dot(0,4,17,'#6b3a4a');dot(0,8,11,'#fffbe0');dot(0,9-3,6,'#071a33');dot(0,-9,7,'#fffbe0');dot(0,-11,4,'#071a33');done()}
  done()}
function ongSau(x,y,s,o={}){const {t=T,rot=0}=o,f=sin(t*60);at(x,y,rot,s);for(const d of[-1,1]){g.save();fade(.75);oval(d*88,-58+10*f,74,30,'#fff8d8',d*(-.42+.3*f));oval(d*66,-14+8*f,46,20,'#c4f2c8',d*(.1+.3*f));g.restore()}
  dot(0,-52,40,'#8a4a24');dot(0,-70,30,'#5b2d1c');for(const d of[-1,1])curve(d*12,-92,d*20,-126,d*40,-128,'#1c1026',7);oval(0,18,56,74,'#ffb74a');for(let i=0;i<4;i++){const yy=-22+i*28,w=54*sqrt(max(0,1-((yy-18)/74)**2));box(-w,yy,w*2,14,'#40204a',6)}oval(-18,-6,12,30,'#ffe07a',.2);poly([[-9,84],[9,84],[0,112]],'#1c1026');for(const d of[-1,1])curve(d*40,20,d*62,54,d*46,86,'#40204a',8);done()}
function ongNghe(x,y,s,o={}){const {t=T,dir=1,rot=0,wk=0,mat=[.4,0],vui=0}=o,b=wk?abs(sin(t*9))*6:0;at(x,y-b,rot,s*dir,s);for(let i=0;i<3;i++){const a=wk?sin(t*9+i*2.1):sin(t*2+i)*.2;limb(-22+i*34,44,-44+i*46+a*16,96+b-max(0,a)*9,34,34,i?-1:1,'#1c1026',12)}
  const f=sin(t*(o.bay?52:4));g.save();fade(.82);oval(-34,-92+6*f,70,30,'#fff8d8',.5+.12*f);oval(-2,-96-6*f,62,26,'#c4f2c8',.9+.12*f);g.restore();
  for(let i=0;i<22;i++){const a=i/22*TAU;dot(-30+cos(a)*84,0+sin(a)*62,15,i>4&&i<11?'#fff8d8':'#40204a')}oval(-30,0,86,64,'#ffb74a');clip(()=>g.ellipse(-30,0,86,64,0,0,TAU),()=>{box(-130,-80,46,160,'#fff8d8');box(-84,-80,34,160,'#1c1026');box(-18,-80,36,160,'#1c1026');oval(-20,-46,60,14,'#ffe07a')});
  dot(66,-6,46,'#40204a');dot(58,-34,20,'#ffb74a');oval(80,-10,21,28,'#5b6ee0',-.15);dot(80+mat[0]*9,-12+mat[1]*9,11,'#1c1026');dot(84,-20,6,'#ffffff');curve(74,-46,92,-84,122,-78,'#1c1026',8);curve(60,-48,70,-92,98,-98,'#1c1026',8);if(vui)curve(84,20,98,30,106,16,'#ffa3c8',6);done()}
function robotHut(x,y,s,o={}){const {pin=.2,t=T,dir=1}=o;at(x,y,0,s*dir,s);oval(0,46,150,14,'#1b1030');box(-150,-30,300,66,'#3f2352',30);box(-150,-38,300,50,'#fffaf0',26);box(-112,-54,150,22,'#5fd0b8',10);box(-150,10,300,14,'#2a7f8a',7);box(92,-22,34,20,frac(t*2)<.6||pin>.3?(pin<.3?'#ff3b3b':'#46f27a'):'#3f2352',5);for(const q of[-86,86])box(q-20,30,40,22,'#1b1030',9);for(let i=0;i<3;i++)line(136,36,164+8*sin(t*20+i*2),28+i*12,'#c26a5a',6);done()}
// ===== NGƯỜI CHƠI (chỉ hiện thành bóng cho tới cảnh màn hình đen) =====
function nguoiChoi(x,y,s,o={}){const {a=1,vun=1,mode='bong',t=T,tay=0,look=[0,0],cuoi=0,shut}=o;at(x,y,0,s);fade(a);
  if(mode==='bong'){const c='#8fb6ff';path('M-330 520C-320 330-190 268-92 244L92 244C190 268 320 330 330 520Z',alpha(c,.55));path('M-138-30C-150-190 150-190 138-30C138 110 74 196 0 200C-74 196-138 110-138-30Z',alpha(c,.8));for(let i=0;i<15;i++){const b=PI+i/14*PI;dot(cos(b)*150,-60+sin(b)*128,52+8*sin(i*3),alpha('#4c62b8',.9))}
    for(const d of[-1,1]){oval(d*56,-10,26,17,'#e9f3ff');dot(d*56,-10,11,'#152050')}if(vun)box(74,78,18,18,'#ffe0a3')}
  done()}
const bongKinh=(a=.03,vun=1)=>nguoiChoi(1010,470,1.55,{a,vun});                         // manh mối: người ngồi trước màn hình phản chiếu trong vùng tối
function banhQuy(x,y,s,rot=0,o={}){at(x,y,rot,s);const k=o.can||0;clip(()=>{g.rect(-80,-80,160,160);if(k)for(let i=0;i<4;i++)g.arc(72-i*4,-60+i*38,30*k,0,TAU,true)},()=>{for(let i=0;i<5;i++)for(const [a,b] of[[-64+i*32,-64],[-64+i*32,64],[-64,-64+i*32],[64,-64+i*32]])dot(a,b,15,'#e09a45');box(-66,-66,132,132,'#f3b765',10);box(-66,30,132,36,'#dd9a4c',10);for(let i=0;i<9;i++)dot(-36+(i%3)*36,-36+floor(i/3)*36,7,'#b06a30')});done()}
function tayCam(x,y,s,o={}){const {nhan=0}=o;at(x,y,0,s);path('M-190-60Q-250-60-262 40Q-276 150-214 156Q-170 158-130 84L130 84Q170 158 214 156Q276 150 262 40Q250-60 190-60Z','#2b2470');path('M-190-60Q-250-60-258 20Q-230-34-180-36L180-36Q230-34 258 20Q250-60 190-60Z','#5a4bd0');box(-190,-12,84,28,'#120c3a',7);box(-162,-40,28,84,'#120c3a',7);for(const [a,b,c] of[[150,-24,'#ff3d8b'],[190,8,'#46f27a'],[112,8,'#ffd23f'],[150,40+nhan*5,'#2cc7c9']])dot(a,b,17,c);box(-34,-6,28,12,'#120c3a',6);box(8,-6,28,12,'#120c3a',6);done()}
