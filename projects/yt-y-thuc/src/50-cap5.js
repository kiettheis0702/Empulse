// ===== CẤP 5: kẻ khác. Thế giới đa diện: chỉ có tam giác, ánh sáng xiên từ trái trên, lần đầu có khối =====
const tri=(a,b,c,col)=>{g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=1.2;g.stroke()};
function da(p,c,o={}){const {k=.3,dx=0,dy=0,sd=0}=o;let x=0,y=0;p.forEach(q=>{x+=q[0]/p.length;y+=q[1]/p.length});const O=[x+dx,y+dy];p.forEach((a,i)=>{const b=p[(i+1)%p.length],mx=(a[0]+b[0])/2-O[0],my=(a[1]+b[1])/2-O[1],l=hypot(mx,my)||1,v=(-mx*.55-my*.84)/l+(rand(i+sd)-.5)*.35;tri(O,a,b,v>0?lite(c,v*k):dark(c,-v*k*1.5))})}
function luoiDa(m,nx,ny,fn,sd=1,j=.32){const P=(i,k)=>m((i+(i>0&&i<nx?(rand(sd+i*7.3+k*13.1)-.5)*2*j:0))/nx,(k+(k>0&&k<ny?(rand(sd+i*3.7+k*5.9)-.5)*2*j:0))/ny);for(let k=0;k<ny;k++)for(let i=0;i<nx;i++){const a=P(i,k),b=P(i+1,k),c=P(i,k+1),d=P(i+1,k+1),u=(i+.5)/nx,v=(k+.5)/ny;if((i+k)%2){tri(a,b,c,fn(u,v,rand(sd+i+k*31)));tri(b,d,c,fn(u,v,rand(sd+i*5+k*17+2)))}else{tri(a,b,d,fn(u,v,rand(sd+i+k*31)));tri(a,d,c,fn(u,v,rand(sd+i*5+k*17+2)))}}}
const chuNhat=(x,y,w,h)=>(u,v)=>[x+u*w,y+v*h];
// ô vuông thành khối lập phương thật
function vuong5(x,y,s,o={}){const {t=T,dir=1,look=[.5,0],lung=0,wk=0,rot=0,mo=0,c='#ff3d8b',shut=blink(t,3)}=o,b=wk?abs(sin(t*9))*14:3*sin(t*2);at(x,y-b,rot+(wk?.04*sin(t*9):0),s*dir,s);const F=[[-90,-84],[74,-84],[74,84],[-90,84]],U=[[-90,-84],[-46,-126],[122,-126],[74,-84]],R=[[74,-84],[122,-126],[122,40],[74,84]];
  for(const d of[-1,1])da([[d*46-26,80],[d*46+26,80],[d*46+30,112+(wk?10*sin(t*9+d):0)],[d*46-30,112+(wk?10*sin(t*9+d):0)]],dark(c,.4));
  tri(U[0],U[1],U[2],lite(c,.36));tri(U[0],U[2],U[3],lite(c,.24));tri(R[0],R[1],R[2],dark(c,.32));tri(R[0],R[2],R[3],dark(c,.44));tri(F[0],F[1],[-20,6],lite(c,.12));tri(F[1],F[2],[-20,6],dark(c,.1));tri(F[2],F[3],[-20,6],dark(c,.16));tri(F[3],F[0],[-20,6],c);
  poly([[-4,-108],[6,-112],[30,-176],[20,-180]],dark(c,.35));da([[24,-204],[46,-186],[28,-160],[4,-180]],'#ffd42e');
  if(lung){da([[-62,-50],[46,-50],[52,48],[-66,48]],'#7a4a34');da([[-62,-50],[46,-50],[40,-8],[-56,-8]],'#b0713f')}
  else{for(const d of[0,1]){const X=-44+d*66,h=30*(1-shut)+3;poly([[X-20,-30],[X-8,-30-h*.55],[X+12,-30-h*.55],[X+22,-30],[X+12,-30+h*.62],[X-10,-30+h*.62]],'#ffffff');if(shut<.7)poly([[X-9+look[0]*9,-38+look[1]*9],[X+7+look[0]*9,-40+look[1]*9],[X+13+look[0]*9,-28+look[1]*9],[X+1+look[0]*9,-16+look[1]*9],[X-11+look[0]*9,-24+look[1]*9]],'#1a1440')}
    if(mo)poly([[-22,22],[6,22],[0,44],[-16,44]],'#5a1240');else poly([[-28,20],[-8,32],[14,18],[-8,40]],'#5a1240')}done()}
const thongDa=(X,Y,k,c='#3a7f8f')=>{poly([[X-12*k,Y],[X+12*k,Y],[X+8*k,Y-60*k],[X-8*k,Y-60*k]],'#5a3a5a');for(let j=0;j<4;j++){const y=Y-40*k-j*88*k,w=(150-j*30)*k;tri([X-w,y],[X,y-150*k],[X-w*.1,y+14*k],lite(c,.1));tri([X,y-150*k],[X+w,y],[X-w*.1,y+14*k],dark(c,.28));tri([X-w*.42,y-86*k],[X,y-150*k],[X-w*.05,y-70*k],'#ffffff');tri([X,y-150*k],[X+w*.36,y-94*k],[X-w*.05,y-70*k],'#cfdcff')}};
const mieng=(x,y,s,r=0)=>{at(x,y,r,s);da([[-60,-26],[40,-40],[80,6],[20,44],[-56,30]],'#d9485a');tri([-60,-26],[40,-40],[-10,8],'#ff8a7a');da([[60,-14],[122,-28],[126,10],[72,18]],'#fff6e8',{k:.12});done()};
const tuyetRoi=(t,n=30,a=.02)=>{for(let i=0;i<n;i++){const X=frac(rand(i)+t*a)*2100-90,Y=frac(rand(i+7)+t*(.05+.06*rand(i)))*1200-60,k=6+10*rand(i+2);poly([[X,Y-k],[X+k,Y],[X,Y+k],[X-k,Y]],'#ffffff')}};
const cSang=(c,k)=>(u,v,r)=>mix(dark(c,k),lite(c,k*.7),clamp(r*.7+(1-u)*.2+(1-v)*.15));
// phòng thí nghiệm của quạ: tường ghép tấm, sàn cát
function phongQua(c,sd,o={}){const {x=-200,w=2320,san=720}=o;stamp('ytpq'+c+sd+x+w,-400,-300,2720,1680,()=>{g.translate(400,300);luoiDa(chuNhat(x,-300,w,san+300),max(4,round(w/210)),5,cSang(c,.2),sd);luoiDa((u,v)=>[x+u*w,san+v*v*640],max(4,round(w/170)),6,cSang('#d9b98a',.24),sd+5);poly([[x,san-16],[x+w,san-16],[x+w,san+10],[x,san+10]],dark(c,.42));poly([[x,san-16],[x+w,san-16],[x+w,san-8],[x,san-8]],lite(c,.2))})}
const cat=(X,Y,k)=>da([[X-150*k,Y+20*k],[X-96*k,Y-34*k],[X-10*k,Y-62*k],[X+80*k,Y-40*k],[X+150*k,Y+18*k],[X+30*k,Y+40*k]],'#e6c896',{k:.24,dy:-10});
KZ.film({
'cap-5'(s){const f=s.at('was food'),e=s.at('danger'),r=s.at('furniture'),l=s.at('Now, one'),lb=s.on('looks back',.5,.35),z=s.on('Now, one',1.6,.1,inOut),ti=s.t;
  bg('#6f9ff5','#b9ccff','#ffe0cc');const di=smooth(s.t/(l+.6))*5.2+s.t*.06;camera(lerp(960,1010,z),lerp(540,500,z)+4*sin(ti*5)*(1-z),lerp(1.02,1.85,z));
  poly([[330,90],[440,40],[540,110],[520,220],[410,260],[320,190]],'#fff6d8');glow(430,150,420,'#fff1c4',.6);
  for(let l2=0;l2<2;l2++)for(let i=0;i<8;i++){const X=-200+i*330+(l2?120:0)-di*(l2?16:7),h=(l2?250:380)*(.6+.5*rand(i+l2*9)),Y=560;tri([X-230,Y],[X,Y-h],[X+30,Y],l2?'#92a9ea':'#b4c5f7');tri([X,Y-h],[X+250,Y],[X+30,Y],l2?'#6f86cf':'#92a8e6');tri([X-62,Y-h*.73],[X,Y-h],[X+14,Y-h*.66],'#ffffff');tri([X,Y-h],[X+70,Y-h*.72],[X+14,Y-h*.66],'#dbe5ff')}
  luoiDa((u,v)=>[-500+u*2900,556+v*v*760],15,7,(u,v,q)=>mix('#c3d3fb','#ffffff',clamp(q*.75+v*.25)),4);
  // vật lần lượt đi tới gần
  const Z=(d)=>{const k=d-di;return k<.25?null:1/k};const obj=[];const them=(d,x,fn)=>{const k=Z(d);if(k&&k<3.2)obj.push([d,()=>fn(960+x*k,556+300*k,k)])};
  for(let i=0;i<14;i++)them(1.4+i*.72,(i%2?1:-1)*(700+380*rand(i)),(X,Y,k)=>thongDa(X,Y,k*1.5));
  const nh=(t0,X,Y,c)=>{const k=s.t-t0+.15;if(k>0&&k<1.5){const p=outBack(k/.35),q=1-smooth((k-1.15)/.35);g.save();fade(q);for(let i=0;i<4;i++){at(X,Y,i*PI/2+PI/4,p);poly([[150,-34],[186,0],[150,34],[140,34],[172,0],[140,-34]],c);done()}g.restore()}};
  them(3.4,-110,(X,Y,k)=>{at(X,Y,0,k*1.1);for(let i=0;i<7;i++)da([[-120+i*34,-60-50*rand(i)],[-70+i*34,-120-50*rand(i)],[-20+i*34,-50],[-70+i*34,0]],i%2?'#2f8a6a':'#3fa87c');for(let i=0;i<8;i++)da([[-90+i*26,-70-60*rand(i+3)],[-72+i*26,-88-60*rand(i+3)],[-54+i*26,-70-60*rand(i+3)],[-72+i*26,-50-60*rand(i+3)]],'#e8303f');done();nh(f,X,Y-70*k,'#5cc85a')});
  them(4.3,380,(X,Y,k)=>{at(X,Y,0,k*1.2);for(let i=0;i<6;i++){const h=170+130*rand(i+2),x=-150+i*58;tri([x-34,10],[x+8*(i%3-1),-h],[x+4,16],'#aef0ff');tri([x+8*(i%3-1),-h],[x+40,8],[x+4,16],'#3f9ad0')}done();nh(e,X,Y-120*k,'#ff5a3d')});
  them(5.0,-150,(X,Y,k)=>{da([[X-190*k,Y],[X-150*k,Y-110*k],[X-20*k,Y-160*k],[X+120*k,Y-120*k],[X+180*k,Y]],'#8a86b8');nh(r,X,Y-80*k,'#ffffff')});
  obj.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
  // tảng đá giữa đường, nhìn lại
  {const k=.62+.38*smooth(s.t/(l+.6)),X=1030,Y=640+90*k;softShadow(X,Y+6,330*k,40*k,.35);const P=[[-300,10],[-330,-120],[-230,-290],[-60,-370],[140,-350],[290,-220],[320,-60],[270,20]].map(([a,b])=>[X+a*k,Y+b*k+(lb>0?4*sin(ti*30)*(1-lb):0)]);da(P,'#6a66a8',{k:.42,dx:-20,dy:-20});tri(P[2],P[3],[X-80*k,Y-250*k],'#ffffff');tri(P[3],P[4],[X-80*k,Y-250*k],'#dbe5ff');
    const o=outBack(lb),ex=X-6,ey=Y-170*k,R=112*k;if(lb<=0)poly([[ex-R,ey],[ex,ey+12],[ex+R,ey],[ex,ey+22]],'#3f3b78');else{const hx=(m,q)=>Array.from({length:8},(_,i)=>{const a=i/8*TAU+.2;return[ex+cos(a)*m,ey+sin(a)*m*q]});da(hx(R*1.16,o),'#3f3b78');poly(hx(R,o),'#fff6d8');if(o>.4){const lx=-14*k,ly=16*k;da(hx(R*.66,min(o,1)).map(([a,b])=>[a+lx,b+ly]),'#ffb43d');poly(hx(R*.4,min(o,1)).map(([a,b])=>[a+lx,b+ly]),'#1a1440');
        g.save();g.beginPath();poly2(hx(R*.4,min(o,1)).map(([a,b])=>[a+lx,b+ly]));g.clip();vuong5(ex+lx,ey+ly+6,.2*k,{look:[0,-.6],mo:1});g.restore();tri([ex-46*k,ey-50*k],[ex-16*k,ey-60*k],[ex-34*k,ey-26*k],'#ffffff')}}}
  // mình: khối hồng nhìn từ sau
  vuong5(lerp(330,640,z)+16*sin(ti*2)*(1-z),lerp(900,960,z)+120*z*(1-lb),1.35,{lung:1,wk:lb>0?0:1,rot:lb>0?-.08*exp(-max(0,s.hit('looks back'))*2):0});done();tuyetRoi(s.t,34);hud(5,{mau:.8,moi:s.t/.8});bangCap(s,5,'SOMEBODY ELSE',{hold:1.75,x:960,y:320})},
'lo-nhin'(s){const h=s.at('They could'),a=s.t<h-.12,sf=s.on('and see',.8,.15,inOut);
  if(a){const p=smooth(s.t/(h-.6));camera(lerp(900,1180,p),lerp(560,520,p),lerp(1.0,1.65,p));phongQua('#4f78b8',11);
      // tường có lỗ
      da([[1420,-300],[2300,-300],[2300,1300],[1420,1300],[1330,900],[1380,300]],'#35508f',{k:.24});da([[1330,900],[1380,300],[1420,-300],[1470,-300],[1440,300],[1410,960]],'#6f96d8',{k:.2});
      const lx=1398,ly=470;poly([[lx,ly-34],[lx,ly+34],[-300,1150],[-300,560]],alpha('#fff1c4',.26));poly([[lx-30,ly-10],[lx-8,ly-44],[lx+22,ly-36],[lx+30,ly+8],[lx+6,ly+42],[lx-22,ly+30]],'#1d2350');poly([[lx-20,ly-6],[lx-4,ly-32],[lx+16,ly-26],[lx+20,ly+6],[lx+4,ly+30],[lx-14,ly+20]],'#fff6d8');glow(lx,ly,260,'#fff1c4',.55);
      const bx=lerp(620,1060,p),hop=p>0&&p<1?-abs(sin(p*PI*5))*46:0;softShadow(bx,1000,230,30,.35);qua3(bx,650+hop,1,{ngo:lerp(.25,-.18,p)+.12*sin(s.t*3),dir:1});da([[300,1010],[360,960],[450,950],[520,1000],[420,1030]],'#8a86b8');done()}
  else{const e=s.t-h+.12,sv=lerp(1.5,1,outCubic(e/.6));camera(lerp(960,1010,sf),lerp(500,600,sf),lerp(1.35,1,sf)*lerp(1.12,1,outCubic(e/.6)));bg('#141a3c');stamp('ytlo2',-300,-200,2520,1500,()=>{g.translate(300,200);luoiDa(chuNhat(-300,-200,2520,1160),13,6,(u,v,r)=>{const d=hypot((u-.5)*2.2,(v-.52)*1.2);return mix(mix('#5a78c8','#141a3c',clamp(d*1.15)),'#0d1130',r*.35)},21);luoiDa((u,v)=>[-300+u*2520,950+v*360],14,3,cSang('#33407f',.2),9)});
      const X=960,Y=430,hx=(m,j=0)=>Array.from({length:9},(_,i)=>{const a=i/9*TAU+.3,r=m*(1+j*(rand(i)-.5));return[X+cos(a)*r,Y+sin(a)*r]});glow(X,Y,640,'#8fb0ff',.35);da(hx(300,.12),'#2b3a80');da(hx(252,.1),'#8fb0ff',{k:.4});
      g.save();g.beginPath();poly2(hx(214,.1));g.clip();poly(hx(260),'#2c3777');luoiDa(chuNhat(X-260,Y-260,520,520),5,5,(u,v,r)=>mix('#1d2350','#4a5fc0',r),33);const q=frac(s.t/2.1)*2.1,sh=q<.16?1-abs(q-.08)/.08:0,lk=[lerp(sin(s.t*2.2)*.6,.25,sf),lerp(0,.9,sf)],R=150;
      const E=(m)=>Array.from({length:10},(_,i)=>{const a=i/10*TAU;return[X+cos(a)*m,Y+sin(a)*m*(1-sh*.94)]});da(E(R*1.2),'#11152f');poly(E(R),'#fff6e8');da(E(R*.74).map(([a,b])=>[a+lk[0]*34,b+lk[1]*34]),'#a8703a',{k:.5});poly(E(R*.46).map(([a,b])=>[a+lk[0]*40,b+lk[1]*40]),'#0b0d24');tri([X-46+lk[0]*40,Y-56+lk[1]*30],[X-6+lk[0]*40,Y-64+lk[1]*30],[X-26+lk[0]*40,Y-22+lk[1]*30],'#ffffff');g.restore();
      // đồ ăn ở phòng này
      const by=lerp(1500,900,outBack(clamp((s.hit('and see')+.35)/.5)));if(sf>0){softShadow(990,by+70,420,44,.4);da([[600,by-10],[700,by+76],[1290,by+76],[1390,by-10],[1000,by-40]],'#e0a050');mieng(820,by-52,1.35,-.1);mieng(1120,by-60,1.5,.16);mieng(970,by-120,1.2,.05);const q2=s.t*2;for(let i=0;i<4;i++){const a=frac(q2*.3+i/4);g.save();fade(.5*(1-a));tri([760+i*150,by-140-a*120],[776+i*150,by-170-a*120],[790+i*150,by-136-a*120],'#fff1c4');g.restore()}}done()}
  vignette(.3);hud(5,{mau:.8})},
'tieng-qua'(s){const w=s.at('Through the wall'),n=s.on('Through the wall',.9,.2,inOut),o=s.on('It was only',.9,.15,inOut),k=s.t-s.at('came the sound');
  camera(lerp(lerp(560,980,n),1500,o),lerp(lerp(600,540,n),610,o),lerp(lerp(1.55,1,n),1.95,o));phongQua('#4f78b8',11,{x:-300,w:1260});phongQua('#6a4f9f',17,{x:1010,w:1300});
  da([[930,-400],[1040,-400],[1040,1500],[930,1500]],'#2b3a80',{k:.2});poly([[930,-400],[950,-400],[950,1500],[930,1500]],'#8fb0ff');for(let i=0;i<7;i++)poly([[950,-80+i*150],[1040,-90+i*150],[1040,-82+i*150],[950,-72+i*150]],'#1d2350');
  for(let i=0;i<6;i++){const X=-200+i*180;da([[X,150],[X+90,130],[X+100,240],[X+6,250]],'#3a5f9f',{k:.15})}
  // quạ một mình, vùi miếng thịt
  const nghe=k>.1,dig=nghe?0:max(0,sin(s.t*6.5));cat(700,960,1.15);if(!nghe||1)mieng(690,914+26*smooth(s.t/w),.7,.3);cat(690,1010,.9);softShadow(400,1008,230,28,.35);qua3(430,668+8*dig,.98,{dir:1,ngo:nghe?lerp(.8,-.42,outBack(clamp((k-.1)/.35)))+.05*sin(s.t*9):.72+.36*dig,mo:0});
  if(dig>.55)for(let i=0;i<7;i++){const a=-2.5+1.6*rand(i),r=80+340*(dig-.55)*rand(i+2);tri([650+cos(a)*r,930+sin(a)*r],[668+cos(a)*r,940+sin(a)*r],[648+cos(a)*r,952+sin(a)*r],'#e6c896')}
  // loa, chỉ có cái loa
  const sp=k>0?1+.05*sin(s.t*40)*(frac(s.t*1.3)<.6):1;at(1530,790,0,1.05);softShadow(0,170,210,26,.4);da([[-150,-250],[120,-250],[120,160],[-150,160]],'#3f3b78');tri([120,-250],[172,-280],[172,130],'#23204f');tri([120,-250],[172,130],[120,160],'#2c2960');tri([-150,-250],[-96,-280],[172,-280],'#6a66a8');tri([-150,-250],[172,-280],[120,-250],'#5a5696');
    for(const [y,r] of[[-150,58],[26,100]]){const h=(m,q=1)=>Array.from({length:10},(_,i)=>[-16+cos(i/10*TAU)*m*q,y+sin(i/10*TAU)*m*q]);poly(h(r*1.12),'#23204f');da(h(r,sp),'#ffb43d',{k:.4});da(h(r*.42,sp),'#a8583a',{k:.4})}poly([[90,-226],[104,-226],[104,-212],[90,-212]],frac(s.t*1.5)<.6?'#ff5a3d':'#5a1240');done();
  // sóng tiếng đi xuyên tường
  if(k>-.1)for(let i=0;i<5;i++){const q=frac(k*.42+i/5);if(k*.42+i/5<1&&i>0&&k<1)continue;const R=140+q*1050;g.save();fade((1-q)*.85*(1-.4*o));for(let j=0;j<7;j++){const a=PI-.6+j*.2;const p=(m,b)=>[1500+cos(b)*m,800+sin(b)*m];poly([p(R,a-.075),p(R,a+.075),p(R+34*(1-q)+8,a+.075),p(R+34*(1-q)+8,a-.075)],j%2?'#ffd98a':'#fff6d8')}g.restore()}
  if(o>.3){at(1700,430,.02,outBack((o-.3)/.6));da([[-130,-76],[130,-76],[130,76],[-130,76]],'#ff6a4a',{k:.2});poly([[-108,-54],[108,-54],[108,20],[-108,20]],'#fff6d8');for(const d of[-1,1]){const h=Array.from({length:6},(_,i)=>[d*54+cos(i/6*TAU+s.t*3)*26,-16+sin(i/6*TAU+s.t*3)*26]);poly(h,'#3f3b78');dot(d*54,-16,8,'#fff6d8')}poly([[-70,76],[70,76],[54,46],[-54,46]],'#a8385a');done()}
  done();vignette(.3);hud(5,{mau:.78})},
'lo-mo'(s){const op=s.on('Peephole open',.35,.0),r=s.at('It hid'),e=s.on('No eyes',.8,.15,inOut),i5=s.on('and an idea',.7,.2,inOut),voi=op>0&&s.t<s.at('No eyes'),v=s.t-r;
  const jump=smooth((s.t-s.at('Peephole open')-.35)/.45),bx=lerp(720,330,jump)-(jump>0&&jump<1?0:0),z=lerp(lerp(lerp(2.0,1.08,op),2.5,e),1.05,i5);
  camera(lerp(lerp(lerp(960,860,op),1440,e),860,i5),lerp(lerp(lerp(770-60*s.p*3,600,op),380,e),560,i5),z);phongQua('#4a6fae',23);
  da([[1360,-300],[2300,-300],[2300,1400],[1500,1400],[1400,900],[1330,300]],'#3f5fa8',{k:.26});const lx=1440,ly=380,hx=(m)=>Array.from({length:8},(_,i)=>[lx+cos(i/8*TAU+.3)*m*.8,ly+sin(i/8*TAU+.3)*m]);
  // vệt sáng rọi xuống sàn
  if(op>0){g.save();fade(op);poly([[lx-10,ly-60],[lx-10,ly+60],[1000,1140],[520,1010]],alpha('#fff1c4',.34));poly([[520,1000],[800,930],[1130,1010],[980,1130],[640,1120]],alpha('#fff6d8',.6));g.restore()}
  da(hx(108),'#2b3a80');da(hx(88),'#8fb0ff');poly(hx(66),op>0?'#fff6d8':'#1d2350');if(e>0){g.save();g.beginPath();poly2(hx(66));g.clip();poly(hx(70),'#8a6fd0');poly([[lx-70,ly+20],[lx+70,ly+20],[lx+70,ly+80],[lx-70,ly+80]],'#d9b98a');at(lx+8,ly+10,0,.17);da([[-150,-250],[120,-250],[120,160],[-150,160]],'#3f3b78');dot(-16,-150,58,'#ffb43d');dot(-16,26,100,'#ffb43d');done();g.restore()}
  if(op<1){const y=ly-190*inCubic(op);at(lx,y,-.05*op);da([[-104,-116],[92,-116],[100,112],[-96,116]],'#a8583a',{k:.28});poly([[-30,-14],[30,-14],[30,14],[-30,14]],'#ffd98a');done()}
  // quạ: thong thả, rồi vội
  const sl=s.t*1.5,dig=voi?abs(sin(s.t*15)):jump>0?0:max(0,sin(sl)),done1=s.t>s.at('No eyes');
  cat(bx+260,985,.95);if(!done1)mieng(bx+246,928+(voi?40*clamp(v/1.4):14*sin(sl)*0),.62,.3);cat(bx+266,1026,.8*(voi?1+.25*clamp(v/1.6):done1?1.25:1));
  const hop=jump>0&&jump<1?-150*sin(PI*jump):0;softShadow(bx,1012,220,26,.35);qua3(bx,682+hop+(voi?6*sin(s.t*40):0),.94,{dir:1,ngo:jump>0&&jump<1?-.3:done1?-.3+.06*sin(s.t*2):voi?.75+.4*dig:.35+.45*dig,mo:0});
  if(voi&&jump>=1)for(let i=0;i<14;i++){const q=frac(s.t*2.4+rand(i)),a=-PI*.95+PI*.8*rand(i+3),d=330*q;const X=bx+230+cos(a)*d,Y=950+sin(a)*d+240*q*q;at(X,Y,q*6,1-q);tri([-18,10],[0,-18],[18,8],i%2?'#e6c896':'#c29a5a');done()}
  // ý nghĩ: một con quạ khác, chỉ là nét đứt
  if(i5>0){g.save();fade(i5);const X=1010,Y=430;for(const [a,b,m] of[[640,520,14],[730,480,22]]){da(Array.from({length:6},(_,i)=>[a+cos(i)*m,b+sin(i)*m]),'#fff6d8',{k:.1})}da([[X-280,Y+30],[X-220,Y-140],[X-40,Y-210],[X+170,Y-190],[X+270,Y-50],[X+230,Y+110],[X+40,Y+170],[X-180,Y+140]],'#fff6d8',{k:.1});
    g.setLineDash([20,14]);g.lineDashOffset=-s.t*40;at(X-20,Y+20,.0,-.9,.9);poly([[-70,40],[-60,-80],[20,-130],[100,-90],[250,-26],[104,10],[40,60]],'#3f3b78',9);done();g.setLineDash([]);const b=1-blink(s.t,2);oval(X-72,Y-36,26,26*b+2,'#3f3b78');dot(X-80,Y-44,9*b,'#ffffff');g.restore()}
  done();vignette(.32);hud(5,{mau:.76})},
'mo-ra-5'(s){const nh=s.on('Inside it',.8,.2),d=s.on('It is a guess',1.5,.1,x=>x),din=inCubic(d*1.7),sang=smooth((d-.52)/.3),ti=s.t;
  const phong=(c,sd)=>{stamp('ytph5'+c,-300,-300,2520,1680,()=>{g.translate(300,300);const A=[[380,190],[1540,190],[1540,800],[380,800]],B=[[-300,-300],[2220,-300],[2220,1380],[-300,1380]],L=(p,q)=>(u,v)=>{const a=[lerp(p[0][0],p[1][0],u),lerp(p[0][1],p[1][1],u)],b=[lerp(q[0][0],q[1][0],u),lerp(q[0][1],q[1][1],u)];return[lerp(a[0],b[0],v),lerp(a[1],b[1],v)]};luoiDa(chuNhat(380,190,1160,610),7,4,cSang(c,.2),sd);luoiDa(L([B[0],B[1]],[A[0],A[1]]),8,3,cSang(dark(c,.3),.2),sd+1);luoiDa(L([A[3],A[2]],[B[3],B[2]]),8,4,cSang(lite(c,.12),.24),sd+2);luoiDa(L([B[0],A[0]],[B[3],A[3]]),4,5,cSang(dark(c,.12),.2),sd+3);luoiDa(L([A[1],B[1]],[A[2],B[2]]),4,5,cSang(dark(c,.42),.2),sd+4)})};
  if(sang<1){const Z=lerp(1.55,1,outCubic(s.t/1.5))*(1+din*7),ex=952,ey=655;camera(lerp(960,ex,min(1,din*4+ (d>0?.2:0))),lerp(540,ey,min(1,din*4+(d>0?.2:0))),Z);phong('#7a2f8f',41);
    // cửa sổ mắt lớn phía sau, bản đồ trên sàn
    for(const q of[-1,1]){const X=960+q*250,hx=m=>Array.from({length:8},(_,i)=>[X+cos(i/8*TAU+.4)*m,380+sin(i/8*TAU+.4)*m*.8]);da(hx(130),'#4a1c66');poly(hx(104),'#b9ccff');g.save();g.beginPath();poly2(hx(104));g.clip();poly([[X-120,400],[X+120,370],[X+120,520],[X-120,520]],'#f3f7ff');thongDa(X-50,440,.36);thongDa(X+30,450,.46);tuyetRoi(ti,20);g.restore()}
    da([[560,960],[720,850],[1210,850],[1370,960],[1210,1060],[700,1060]],'#3f8a7a',{k:.24});g.setLineDash([22,16]);curve(700,980,900,890,1230,960,'#fff6d8',9);g.setLineDash([]);
    const p=outBack(nh);if(p>0){softShadow(960,790,130*p,20,.4);glow(960,690,300,'#ff8dbb',.5*p);vuong5(960,690-30*sin(PI*clamp(nh)),.62*p,{look:[0,.0],c:'#ff6ba8',shut:0})}
    const dx=lerp(760,1370,smooth((s.t-.3)/1.5)),dy=lerp(430,520,smooth((s.t-.3)/1.5));dom(dx,dy,1.2,{t:ti,dir:-1,look:[.9,.5],smile:.9,open:.3*nh,glow:1,rh:[120,40]});glow(dx,dy+100,420,'#ffd42e',.4);done()}
  if(sang>0){g.save();fade(sang);camera(lerp(960,980,sang),540,lerp(1.7,1.04,smooth((d-.5)/.5)));phong('#2f7f8f',47);                       // nhìn từ phía kia: thấy chính mình
    softShadow(1010,900,420,50,.45);vuong5(1010,690+6*sin(ti*2),2.1,{look:[-.8,.1],dir:-1,c:'#ff3d8b'});dom(560,560,.95,{t:ti,dir:1,look:[-.6,.2],glow:.9});done();
    // khung nhìn phỏng đoán: hình bát giác nét đứt
    g.setLineDash([46,30]);g.lineDashOffset=-ti*60;poly([[170,90],[1750,90],[1860,250],[1860,830],[1750,990],[170,990],[60,830],[60,250]],alpha('#fff6d8',.85),12);g.setLineDash([]);poly([[-10,-10],[1930,-10],[1930,1090],[-10,1090],[-10,-10],[60,250],[60,830],[170,990],[1750,990],[1860,830],[1860,250],[1750,90],[170,90],[60,250]],alpha('#0d1c30',.55));g.restore()}
  vignette(.3);hud(5,{mau:.75})},
'bai-poker'(s){const p=smooth((s.t-.5)/1.3),b=s.on('It has never',.7,.15,inOut),do1=smooth((s.t-.8)/2.4),ti=s.t;camera(lerp(960,930,b),lerp(560,400,b),lerp(1.0,1.5,b),lerp(-.06,.05,smooth(s.t/s.d)));bg('#3a1430');
  stamp('ytban5',-500,-400,2920,1880,()=>{g.translate(500,400);luoiDa(chuNhat(-500,-400,2920,1880),14,9,cSang('#5a2340',.24),61);const O=(m)=>Array.from({length:10},(_,i)=>[960+cos(i/10*TAU+.31)*m*1.72,560+sin(i/10*TAU+.31)*m]);poly(O(560).map(([a,b2])=>[a+26,b2+40]),'#1a0a20aa');da(O(556),'#a8583a',{k:.35});da(O(500),'#7a3a2a',{k:.3});g.save();g.beginPath();poly2(O(478));g.clip();luoiDa(chuNhat(60,0,1800,1100),13,8,cSang('#1f8a5f',.22),71);g.restore()});
  const la=(x,y,r,k,up)=>{at(x,y,r,k);poly([[-58,-80],[66,-80],[66,92],[-58,92]],'#0d1c3055');da([[-60,-86],[60,-86],[60,86],[-60,86]],up?'#fffaf0':'#c22f4a',{k:up?.08:.28});if(!up)poly([[0,-54],[36,0],[0,54],[-36,0]],'#ffd98a');else da([[0,-40],[34,-6],[0,46],[-34,-6]],up===2?'#1a1440':'#e8303f');done()};
  for(let i=0;i<5;i++){const q=outBack(clamp((s.t+.35-i*.12)/.35));la(720+i*122,lerp(300,628,q),.03*(i%2?1:-1),.9,i<4?1+(i%2):0)}
  const ch=(x,y,c,k=1)=>{const H=(m)=>Array.from({length:8},(_,i)=>[x+cos(i/8*TAU)*m*k,y+sin(i/8*TAU)*m*k]);poly(H(46).map(([a,b2])=>[a+8,b2+12]),'#0d1c3066');da(H(46),c,{k:.4});poly(H(24),lite(c,.55))};
  // người chơi: nhìn từ đỉnh đầu, hai tai đỏ dần
  {const X=930,Y=170+5*sin(ti*3);da([[X-330,Y+40],[X-190,Y-90],[X+190,Y-90],[X+330,Y+40],[X+240,Y+130],[X-240,Y+130]],'#3f5fa8',{k:.3});for(const d of[-1,1]){da([[X+d*250,Y+60],[X+d*320,Y+80],[X+d*200,Y+310],[X+d*130,Y+280]],'#4f78b8');da([[X+d*200,Y+300],[X+d*120,Y+270],[X+d*66,Y+320],[X+d*110,Y+360]],'#a5634a')}
    for(const d of[-1,1]){glow(X+d*136,Y+24,110*do1,'#ff3b3b',.75*do1);da([[X+d*108,Y-16],[X+d*160,Y-10],[X+d*158,Y+48],[X+d*108,Y+56]],mix('#a5634a','#ff4a3a',do1))}da([[X-30,Y+130],[X+30,Y+130],[X,Y+168]],mix('#a5634a','#ff6a5a',do1));da(Array.from({length:11},(_,i)=>[X+cos(i/11*TAU)*130,Y+24+sin(i/11*TAU)*128]),'#2c1650',{k:.42,dx:-20,dy:-24});la(X-34,Y+346,-.1,.72,0);la(X+34,Y+350,.12,.72,0);
    if(do1>.5)for(let i=0;i<3;i++){const q=frac(ti*.8+i/3);g.save();fade(1-q);tri([X-180-60*q,Y-40-i*30],[X-166-60*q,Y-62-i*30],[X-152-60*q,Y-36-i*30],'#aef0ff');g.restore()}}
  // máy: màn hình phẳng, cần gạt đẩy chồng thẻ
  {const X=960,Y=1010,yy=lerp(840,770,p);for(let i=0;i<9;i++)ch(760+(i%5)*96+20*(i%2),yy-(i>4?60:0),['#ffb43d','#e8303f','#3f8ad0'][i%3]);da([[X-250,Y-120],[X+250,Y-120],[X+290,Y+170],[X-290,Y+170]],'#2c2960');poly([[X-220,Y-98],[X+220,Y-98],[X+250,Y+110],[X-250,Y+110]],'#0d1130');for(const d of[-1,1])poly([[X+d*96-44,Y-30],[X+d*96+44,Y-30],[X+d*96+44,Y-4],[X+d*96-44,Y-4]],'#7fe8ff');poly([[X-54,Y+52],[X+54,Y+52],[X+54,Y+70],[X-54,Y+70]],'#7fe8ff');da([[X+250,Y+30],[X+300,Y-20],[X+330,yy+60],[X+270,yy+56]],'#8a86b8');da([[X-320,yy+48],[X+340,yy+48],[X+340,yy+84],[X-320,yy+84]],'#b4b0dc',{k:.3})}
  done();vignette(.35)},
});
KZ.enter({'cap-5':{type:'flash',c:'#dbe5ff',len:.4},'lo-nhin':{type:'iris',x:700,y:640,len:.5},'tieng-qua':{type:'wipe',dir:'right',len:.45},'mo-ra-5':{type:'iris',x:960,y:560,len:.5},'bai-poker':{type:'push',dir:'up',len:.45}});
