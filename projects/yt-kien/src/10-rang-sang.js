// ===== CHƯƠNG RẠNG SÁNG (1–14)
const RS=GIO.rang,SG=GIO.sang;
KZ.enter({'tuong-kien':{type:'zoom',x:960,y:560,len:.8},'cau-do':{type:'zoom',x:960,y:540,len:.7},'gap-sau':{type:'iris',x:960,y:700,len:.55},'mat':{type:'zoom',x:760,y:520,len:.7},'long-to':{type:'zoom',x:960,y:500,len:.8},'dong-ho':{type:'push',dir:'left',len:.6},'rai-mui':{type:'wipe',dir:'left',len:.6},'ai-lenh':{type:'push',dir:'up',len:.6}});
function sanTo(p,o={}){const {dx=0,y=900,to=1,tan=0,rungT=0,s=1.22,tx=960,cu=0}=o;rung(p,{dx,y});const f=canhNgang(-200,W+200,96,170,p.gan,{reu:p.reu,seed:4});if(to>0){softShadow(tx,y+10,420*to,34,.5);toSong(tx,268,s*to,{k:p.k,tan,rung:rungT})}
  g.save();g.translate(330,96);nam(.9,p.la2);g.translate(74,4);nam(.5,p.la);g.restore();g.save();g.translate(1640,98);nam(.7,p.la);g.restore();for(let i=0;i<4;i++)dayLeo(200+i*520,250,150+120*rand(i),p.gan,i+3,4);return f}
KZ.film({
'cuc-nau'(s){const k=inOut(s.t/(s.d*.8)),c=s.on('cựa quậy',.9,.1),q=s.hit('cựa quậy'),r=c>0?max(0,1-abs(q-.35)*1.2):0;camera(lerp(1180,960,k),lerp(470,585,k),lerp(1,1.42,k));sanTo(RS,{rungT:r*.8});
  hang(905,{n:3,s:.34,v:90,k:RS.k,seed:8});
  // cái râu quặp thò ra khỏi khối
  if(q>.15){const u=elastic((q-.15)/1.1),x=1190,y=640,w=12*sin(s.t*7);g.save();g.lineCap='round';line(x-40,y,x+34*u,y-44*u,RS.k.nguc,11);g.beginPath();g.moveTo(x+34*u,y-44*u);g.quadraticCurveTo(x+80*u,y-100*u,x+128*u+w,y-104*u);pen(RS.k.nguc,10);g.beginPath();g.moveTo(x+128*u+w,y-104*u);g.bezierCurveTo(x+176*u+w,y-104*u,x+176*u+w,y-52*u,x+138*u+w,y-60*u);pen(RS.k.tat,11);g.restore()}
  done();const m=1-outCubic(s.t/2.6);tienCanh(RS,{dx:0});if(m>0){g.save();g.translate(-900*(1-m),160*(1-m));g.rotate(-.2);at(-100,1250,-.7);la(1500,RS.gan,{b:RS.toi,rong:.3});done();g.restore();g.save();g.translate(900*(1-m),160*(1-m));at(2050,1220,-2.45);la(1400,mix(RS.gan,RS.toi,.4),{b:RS.toi,rong:.3});done();g.restore()}vignette(.3,RS.toi)},
'tuong-kien'(s){const K={...RS.k,chan:'#a03a68'},a=s.on('Tường',.6,.25),b=s.on('Mái',.7,.3,inOut),c=s.on('Cửa',.8,.35,inOut),d=s.on('móc chân',.6,.35,inOut),e=s.on('có nhà',.8,.3,inOut);
  if(d<1||e>0){const y=lerp(lerp(560,-60,b),1000,c),x=lerp(lerp(860,1080,b),960,c),z=lerp(.78,1,a);bg('#2a0c34','#4a1546','#7a2350');camera(x,y-260*e,z*(1+2.2*d)*(1-e)+.62*e);glow(960,1010,900,'#ff7a5a',.5);
    luoiKien({x0:-500,y0:-700,x1:2400,y1:1700,cach:170,k:{...K,dau:'#8a3052',nguc:'#6e2148',bung:'#451039',tat:'#b06a78',chan:'#5e1d49',nga:'#a8788a'},song:9,seed:5});
    luoiKien({x0:-480,y0:-660,x1:2400,y1:1700,cach:250,k:K,s:.92,hien:(px,py)=>hypot(px-960,(py-1040)*1.1)<250?0:1});
    // cửa: miệng hầm sống, kiến chạy vào
    g.save();oval(960,1040,214,170,'#20082b');oval(960,1056,186,140,'#4c1238');glow(960,1070,230,'#ffb45a',.75);for(let i=0;i<16;i++){const u=i/16*TAU+.08*sin(s.t*1.3);conTren(960+cos(u)*224,1040+sin(u)*180,u+PI,.62,0,K,{})}for(let i=0;i<7;i++){const u=frac(i/7+s.t*.22),v=1-u,g2=i%2?1:-1;conTren(960+g2*(420*v+10),1050-30*v+40*sin(i*2)*v,g2>0?PI:0,.66*(1-.62*u),s.t*190+i*20,K,{mang:i%3+1})}g.restore();done();
    // mái: khúc gỗ mà cả nhà treo vào
    if(b>0&&c<1){g.save();g.translate(0,lerp(-300,0,b)-1100*c);canhNgang(-60,1980,-90,250,RS.giua,{reu:RS.reu,seed:7});g.restore()}}
  if(d>.55&&e<1){g.save();fade((d-.55)/.4*(1-e));const h=s.hit('móc chân'),z=lerp(1.12,1,outCubic(h/1.4));bg('#5a1646','#a8325a','#ff8a5c');camera(960,540,z*lerp(1,.6,e),.04*sin(s.t*.6));g.save();fade(.5);for(let i=0;i<9;i++)blob(960+900*(rand(i)-.5)*2,540+520*(rand(i+4)-.5)*2,170+90*rand(i+9),i%2?'#8a2352':'#c9445f',{seed:i});g.restore();
    const m=outBack((h+.1)/.5),k=RS.k;const off=lerp(420,0,m);ngoac(885-off,470-off*.2,1.35,.5*(1-m),k,1);ngoac(1035+off,560+off*.2,1.35,.5*(1-m),{...k,nguc:'#e0475a'},-1);
    done();if(h>.25&&h<.9)burst(960,515,h-.3,{n:14,r:260,c:['#fff0c0','#ffd166'],size:12,dur:.6});g.restore()}vignette(.35,'#1d0820')},
'cau-do'(s){const n=s.on('Tối nay',1.4,-.2),tan=s.on('biến mất',1.5,.5),hi=s.on('hiện ra',1.7,.2),m=s.on('không chỉ huy',.7,.2),q=s.on('Vậy họ',.9,.1);
  const zq=s.on('gần như không con nào',2.2,.2,inOut);camera(lerp(930,1010,s.p),lerp(540,640,zq),lerp(1.03,1.3,zq));doiGio(GIO.chieu,GIO.dem,n,p=>{rung(p,{y:880});canhNgang(-120,900,150,120,p.gan,{reu:p.reu,seed:4});at(1560,880,0,1);than(330,1000,p.gan,{seed:3,li:mix(p.gan,p.sang,.35)});path('M-96-60C-110-300-60-430 10-430C90-430 120-290 100-60Z',p.toi);done()});
  const P=GIO.dem,c=cong([[430,480],[520,840],[820,900],[1120,820],[1380,860],[1550,700],[1560,560]]);if(q>0||hi>0)soiMui(c,{col:P.mui,w:15+20*q,p:max(hi*.98,.02),dam:.4+.6*q});
  if(tan<1)toSong(430,262,.86*(1-tan*.98),{k:mixK(GIO.chieu.k,P.k,n),rung:tan>0?.6:0});if(hi>0)toSong(1562,478,.62*outBack(hi),{k:P.k});
  const f=clamp(tan*1.2)*(1-s.on('Vậy họ',.8,.1)*.9);if(f>0)for(let i=0;i<150;i++){const u=frac(rand(i)+s.t*.16*(.8+.4*rand(i+3)));if(u>max(tan,hi)*1.05)continue;if(rand(i+50)>f)continue;const z=diem(c,u*c.dai),l=26*(rand(i+9)-.5)*2;conTren(z[0],z[1]+l,z[2],.4,s.t*230+i*9,P.k,{mang:i%5===1?1:0})}
  if(m>0){const x=lerp(-420,2300,clamp(s.hit('không chỉ huy')/(s.d-s.at('không chỉ huy'))*.5+.03));g.save();fade(.35);softShadow(x,1010,330,30,.8);g.restore();kien(x,1016,2.1,{k:P.k,di:x/2.1,shut:.55,ngui:.8,look:[0,.6],cuoi:.1})}
  done();tienCanh(P,{trai:0});vignette(.4,P.toi)},
'gap-sau'(s){const p=RS,v=s.on('Đây là Sáu',.7,.25),q=s.hit('Đây là Sáu'),L=s.hit('sáu chân'),R=s.hit('râu trái'),go=s.on('bám theo',.6,.1),k=inOut(s.on('sáu chân',.8,.4)),z=s.on('râu trái',.6,.35,inOut),back=s.on('Ta sẽ',.8,.2,inOut);
  const Z=lerp(1,lerp(1.18,1.42,z),k)-back*lerp(0,.34,k);camera(lerp(960,lerp(960,1130,z),k)*(1-back)+960*back,lerp(540,lerp(700,460,z),k)*(1-back)+560*back,Z);rung(p,{y:830,dx:go*s.hit('bám theo')*0});hang(842,{n:11,s:.42,v:150,k:{...p.k,dau:p.la,nguc:p.giua,bung:p.gan,chan:p.gan,tat:p.xa,vien:p.xa2},seed:3});canhNgang(-100,2100,842,170,p.gan,{reu:p.reu,seed:6});
  const x=960,y=852,up=max(.44*outBack(s.t/.45),outBack(v));if(1){const fr=L>0&&L<1.6?floor(L/.17):-1,bat={},ord=[0,4,2,3,1,5],bx=[[118,0],[30,0],[-86,0],[140,-5],[44,-5],[-60,-5]];ord.forEach((i,j)=>{const u=L-j*.17,h=u>-.12&&u<.06?sin((u+.12)/.18*PI)*46:0;bat[i]=[bx[i][0],bx[i][1]-h]});
    g.save();g.beginPath();g.rect(-400,-900,3000,900+y+6);g.clip();const mo=go>0?bump(s.hit('bám theo'),0,.3,1.1,1.5):0;const rw=R>0?elastic(R/1.1):0,sp=.5+.5*sin(s.t*8);
    kien(x-30,lerp(y+420,y,up),2.35,{k:p.k,sau:1,bat,look:q<1.2?[-.7,-.3]:R>-.2&&R<2?[.6,-.9]:[.35,.1],cuoi:.8,lid:q<1?.0:.05,rauX:[62,-92,R>0?lerp(158,176,rw)+5*sin(s.t*6):158,R>0?lerp(-92,-128,rw):-92],gat:R>0&&R<1.6?-.1:0});g.restore();
    ord.forEach((i,j)=>{const u=L-j*.17;if(u>0&&u<.5){g.save();fade(1-u*2);oval(x-30+bx[i][0]*2.35,y+4,20+90*u,6+18*u,alpha(p.mui,.8));g.restore()}})}
  // Đom bay vào soi đèn
  const dx=lerp(120,430,outCubic(s.t/1.5)),dy=lerp(210,410,outCubic(s.t/1.6));if(v<1||true){g.save();fade(.32*(1-k));poly([[dx+20,dy+110],[x-420,y],[x+420,y]],lgrad(dx,dy,x,y,'#fff3a0',alpha('#fff3a0',.1)));g.restore()}dom(dx,dy,1.15,{look:[.9,.5],glow:1,smile:.9,open:q>0&&q<.8?.7:.1,rh:q>-.2?[118,20]:undefined});
  done();if(q>.25)tag(1660,820,'SÁU',{p:clamp((q-.25)/.5),size:96,b:'#f2245f',r:.03});tienCanh(p,{trai:0,tren:0,phai:0});vignette(.28,p.toi)},
'ten-loai'(s){const p=SG,ten=s.on('Ê-xi-tôn',.5,.2),zo=s.on('một loài kiến',1.0,.1,inOut),n=s.on('Con nhỏ nhất',.7,.25,inOut),m=s.on('con lớn nhất',.45,.3,inOut),w=s.on('mười hai',.8,-.35,inOut),h=s.hit('con lớn nhất'),h3=s.hit('ba mi li');
  const A=[[110,.42,'nho'],[425,.84,''],[760,1.25,''],[1330,1.68,'linh']];let cx=lerp(815,960,zo),cy=lerp(655,540,zo),z=lerp(1.95,1,zo);cx=lerp(cx,190,n);cy=lerp(cy,770,n);z=lerp(z,3.3,n);cx=lerp(cx,1400,m);cy=lerp(cy,640,m);z=lerp(z,1.62,m);cx=lerp(cx,945,w);cy=lerp(cy,560,w);z=lerp(z,1.03,w);
  const V=70*(1-zo),dx=500;camera(cx,cy,z,.02*sin(s.t*.8)*(1-zo));rung(p,{y:800,dx});canhNgang(-500,2500,790,190,mix(p.gan,'#7a4a2a',.45),{reu:p.reu,seed:9,li:p.la});
  A.forEach(([x,z2,l],i)=>{const vay=i===2?1-zo:0,gio=i===0?bump(s.hit('Con nhỏ nhất'),.25,.5,1.3,1.6):0,hop=i===3?bump(h,.05,.2,.25,.5):0;softShadow(x,798,170*z2,12,.35);kien(x,800-hop*50,z2,{k:p.k,loai:l,sau:i===2,look:i===2?[.3+.5*sin(s.t*2)*(1-zo),-.1]:i===3&&h>0?[.4,.2]:[.4,-.1],cuoi:i===3?-.2:.8,bong:0,nang:gio*.22+vay*.03,bat:gio>0?{0:[118,-70*gio+10*sin(s.t*18)*gio]}:vay>.1?{0:[126+8*sin(s.t*12),-96*vay+14*sin(s.t*12+1)]}:{},gat:i===3?-.12*bump(h,0,.3,.9,1.2):0,ham:i===3&&h>0?.3+.6*abs(sin(h*5))*exp(-h):.25,lun:i===1?4*abs(sin(s.t*3)):0})});
  const thuoc=(x,mm,u,c)=>{if(u<=0)return;const w=mm*46,x0=x-w/2;box(x0-12,846,(w+24)*outCubic(u),54,'#fff4d6',8);for(let i=0;i<=mm;i++)if(i/mm<=u)line(x0+i*46,848,x0+i*46,i%5?868:880,'#7a2a4a',4)};const u3=smooth((h3+.3)/.5),u12=smooth((s.hit('mười hai')+.3)/.6);thuoc(110,3,u3);thuoc(1330,12,u12);
  if(u3>0)tag(lerp(255,300,max(m,w)),lerp(870,960,max(m,w)),'3 mm',{p:u3*max(1-m*5,clamp((w-.88)*8.3)),size:lerp(20,56,max(m,w)),b:'#f2245f',pad:lerp(9,26,max(m,w))});tag(1716,873,'12 mm',{p:u12,size:56,b:'#f2245f'});
  banDo(1230,270,185,s.on('rừng Trung',.6,.2)*(1-s.on('Con nhỏ nhất',.3,.2)),p);done();
  tag(660,150,'Eciton burchellii',{p:ten*(1-s.on('Con nhỏ nhất',.3,.2)),size:64,b:'#0f5a5f',r:-.015});tienCanh(p,{trai:0,phai:0});vignette(.2,p.toi)},
'mat'(s){const p=SG,z=s.on('Nhìn được',.9,.35,inOut),b=s.on('gần như mù',1.3,.5);
  if(z<1){const e=[960,500];camera(lerp(960,1010,z),lerp(540,480,z),lerp(1,5.2,z*z));rung(p,{y:930,dx:300+s.t*20,xa:0});const h=s.hit('một thấu kính');at(350,700,.02*sin(s.t),7.4);
     rau(52,-46,80,-90,130+5*sin(s.t*5),-96+5*sin(s.t*4),p.k,{xa:1,quap:1});dauTho(p.k,{look:[.15+.25*sin(s.t*.8),.05],shut:h<-.6&&h>-1?1:blink(s.t,.8),cuoi:.4});rau(26,-48,38,-90,96+5*sin(s.t*6),-112,p.k,{});done();
     // vòng sáng chỉ đúng một thấu kính
     const u=s.on('một thấu kính',.6);const ex=350+43*7.4,ey=700-14*7.4;if(u>0)ring(ex,ey,150+30*sin(s.t*3),alpha('#ffffff',.85),10,-PI/2,-PI/2+TAU*u);if(h>.4)spark(ex-52,ey-60,60*bump(h,.4,.7,1.1,1.5),'#ffffff',s.t);done()}
  if(z>.62){g.save();fade((z-.62)/.3);const w=lerp(lerp(300,40,smooth(.5-.5*cos(max(0,s.t-s.at('Nhìn được')-.6)*2.2))),13,b);nhoe(w,()=>{const dx=s.t*150;rung(p,{y:800,dx,key:''});kien(1450-140*sin(s.t*.8),900,2.3,{k:p.k,di:s.t*150,dir:-1});g.save();g.translate(480,860);nam(3,p.la2);g.restore();tienCanh(p,{dx:-80*sin(s.t)})});
     // khung con mắt
     g.save();g.beginPath();g.rect(-9,-9,W+18,H+18);g.arc(960,540,lerp(900,640,b),0,TAU,true);fill('#2a1038');g.restore();ring(960,540,lerp(915,655,b),'#8f7bc9',34);ring(960,540,lerp(940,680,b),'#5b3f8f',18);g.save();fade(.5);oval(620,230,120,50,'#ffffff',-.6);g.restore();g.restore()}},
'soi-mui'(s){const p=RS,V=170,S=1.75,dx=200+s.t*V,m=s.on('vệt mùi',1.1,.5),zr=inOut((s.t-s.at('Đồng đội')+.1)/1.3),r=s.on('đầu râu',.5,.2),d=s.on('vạch kẻ đường',.9,.35);camera(lerp(930+20*sin(s.t*2),960,zr),lerp(640,540,zr),lerp(2.15,1,zr));rung(p,{y:800,dx});
  // vạch kẻ đường hiện dưới sợi mùi
  if(d>0){g.save();fade(d);box(-10,836,W+20,96,'#3a2350');box(-10,836,W+20,8,'#6a4a80');box(-10,924,W+20,8,'#1e0f30');for(let i=-1;i<12;i++){const x=i*210-(dx%210);box(x,878,110,12,'#ffffff',3)}g.restore()}
  const c=cong(Array.from({length:14},(_,i)=>[-120+i*170,884+(1-d)*10*sin((i*170+dx-dx%1)*.006)]));if(m>0)soiMui(c,{col:p.mui,w:17,p:m,sp:V,dam:1});
  const A=s.on('Đồng đội',.8,.3),ax=lerp(1620,2350,smooth((s.t-s.at('Đồng đội')-1.6)/2));if(A>0){kien(lerp(2300,ax,A),866,1.35,{k:p.k,di:(dx+(A<1?0:max(0,ax-1620)))/1.35,cuoi:.6});}
  const nb=r>0?1:.0;kien(720,880,S,{k:p.k,sau:1,di:dx/S,ngui:lerp(s.on('cặp râu',.4),1,m),sang:.25+.75*m,look:[.5,.7],cuoi:.8,gat:.06*m,rauX:m<.5&&s.hit('cặp râu')>0&&s.hit('cặp râu')<1.4?[62,-92,150,-120+26*sin(s.t*15)]:undefined,rauN:m<.5&&s.hit('cặp râu')>0&&s.hit('cặp râu')<1.4?[36,-104,120,-150+26*sin(s.t*15+2)]:undefined});
  if(m>.6)for(let i=0;i<2;i++){const u=frac(s.t*1.43+i*.5)*.7;goGo(720+(i?170+140:170+96)*S*.98-u*V,882,u,p.mui)}
  // biển báo bằng lá khi thành đường
  if(d>0){const x=2100-(s.hit('vạch kẻ đường')+.35)*V*1.1;g.save();g.translate(x,838);g.scale(1,outBack(d));line(0,0,0,-220,'#fff0d6',14);poly([[0,-370],[86,-222],[-86,-222]],'#ffd84d');poly([[0,-342],[62,-236],[-62,-236]],'#f2245f');poly([[0,-318],[44,-246],[-44,-246]],'#fff4dc');conNgang(-2,-250,.17,0,p.k);g.restore()}
  done();tienCanh(p,{dx:0,trai:0,phai:0,tren:zr>.5?1:0});vignette(.25,p.toi)},
});
function mixK(a,b,k){const o={};for(const q in a)o[q]=mix(a[q],b[q]||a[q],k);return o}
