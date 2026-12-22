// VIDEO 6 — Đừng all in một kỳ thi, bản nền đen. Cam = THPT, xanh = ĐGNL. Chuyển cảnh mờ chồng, nhịp điềm tĩnh kiểu bản tin.
const ZF=E('L16')+.25,END=ZF+2.2;const P_=i=>document.getElementById('p'+i);
const poster=(i,x,y,w,k,r=0)=>{if(k<=0)return;const im=P_(i),h=w*im.naturalHeight/im.naturalWidth;at(x,y,k,r,()=>{g.drawImage(im,-w/2,-h/2,w,h);box(-w/2-4,-h/2-4,w+8,h+8,10,{w:8,fill:null})})};
const cua=(x,o,t,c,k=1)=>{if(o>0)glow(x+75,GY-200,260,'#FFB95C',.35*o);al(k,()=>door(x,GY,150,400,t,{open:o,in:'#FFD9A0',light:'#FFC56B',tw:166,z:46,sc:c}))};
const chong=(x,n,t,c,k=1,r=0)=>at(x,GY,1,r,()=>{const y=pile(0,0,n,176,{c:c===OR?OR:BL2});tag(t,0,y-34,c,k,50,{r:0})});

// 1 ─ Dồn hết vào một cửa, các cửa khác khép lại
{const a=A('L01','all'),t=A('L01','thu'),h=A('L01','cơ');
shot(0,'cut',()=>{
  cam(lp(520,540,K(0,1.5)),960,lp(1.06,1,K(0,1.5)));ground();
  cua(396,1,'THPT',OR2);const c1=K(t-.1,.5),c2=K(h-.15,.5);cua(584,1-c1,'',OR2,1-.55*c1);cua(772,1-c2,'',OR2,1-.55*c2);
  const p=K(a-.1,.8),x=lp(196,216,p);for(let i=0;i<7;i++)at(lp(300,364,p),GY-14-i*22,1,0,()=>box(-44,-10,88,21,10,{fill:i%2?OR:OR2,w:5}));
  fig({x,y:GY,s:.96,who:'10',pack:true,e:T<t?'smile':'worry',look:[.8,T<t?0:-.2],lean:.16*p*(1-K(t,.4)),hands:[{w:[x+80,GY-150]},{w:[x+100,GY-110]}]});
  tag('ALL IN',250,632,OR,pop(a,.4),60);
});sf(.02,'soft-hit-heavy',.3);sf(a+.1,'card-slide-1',.35);sf(t+.25,'thud-dull',.35);sf(h+.2,'thud-dull',.45)}

// 2 ─ Cả năm lớp 12 ôn một kỳ thi
{const a=A('L02'),b=A('L02','dành'),c=A('L02','tốt'),e=E('L02');
shot(a-.25,'fade',()=>{
  cam(540,960,lp(1.04,1,K(a,2.4)));ground();const M=[9,10,11,12,1,2,3,4,5,6],i=Math.floor(kf([[b,0],[e-.1,9.99,lin]]));
  cal(690,660,270,280,'LỚP 12','T'+M[i],{z:104,c:OR});ghe();desk(372,1052,440);
  const n=Math.round(kf([[b,2],[e,9,lin]]));pile(718,1052,n,130,{c:OR});
  const q=T*10,s=[498+Math.cos(q)*10,1034+Math.sin(q*1.4)*4];ln(450,1046,590,1046,{w:9});
  fig({...ngoi,who:'10',e:T<b?'smile':'grit',lean:.3,nod:.16,look:[.5,.5],hands:[{w:[430,1040]},{w:s}]});ln(s[0]-3,s[1],s[0]+22,s[1]-50,{c:OR,w:9});
  tag('ÔN THPT',592,1176,OR,pop(c,.4),52,{r:0});
});sf(b,'book-flip-1',.35);sf((b+e)/2,'book-flip-2',.3)}

// 3 ─ Kết quả dưới mức kỳ vọng
{const a=A('L03'),k0=A('L03','kết'),b=A('L03','không'),c=A('L03','kỳ');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const h=330*K(k0,1.1,eo);box(560,GY-h,190,h,8,{fill:BL2,w:8});if(h>200)tx('KẾT QUẢ',655,GY-60,48,{c:WH});
  for(let i=0;i<9;i++)ln(420+i*56,690,452+i*56,690,{c:OR,w:9,p:K(a+.05*i,.2)});tag('KỲ VỌNG',655,632,OR,pop(a+.5,.4),52,{r:0});
  if(T>b)arrow(655,GY-350,655,716,{c:RED,p:K(b,.6)});
  fig({x:236,y:GY,s:1.04,who:'10',pack:true,e:T<b?'smile':'worry',sweat:T>c,look:[.7,-.4],hands:[[-36,160],T<b?[50,130]:mix([50,130],[24,40],K(b,.4))]});
});sf(b,'soft-hit-heavy',.4)}

// 4 ─ Mải nhìn một kỳ thi, cơ hội bay qua sau lưng
{const a=A('L04'),b=A('L04','các'),Q=[A('L04','bỏ'),A('L04','cơ'),A('L04','phù')];
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();glow(780,980,300,WARM,.55);ln(790,GY,790,960,{w:11});box(676,820,236,140,14,{fill:OR,w:9});tx('1 KỲ THI',794,892,60,{c:D1});
  Q.forEach((t,i)=>{const u=(T-t+.35)/2.6;if(u>0&&u<1){const x=lp(900,40,u),y=560+i*66+Math.sin(u*7+i)*18;al(Math.min(1,u*6)*Math.min(1,(1-u)*4),()=>at(x,y,1,Math.sin(T*2+i)*.06,()=>{box(-94,-42,188,84,8,{w:6,c:BL});cur([[-90,-38],[0,-12],[90,-38]],{w:4,c:BL});tx('CƠ HỘI',0,14,42,{c:BL})}))}});
  fig({x:330,y:GY,s:.98,who:'10',pack:true,e:'flat',look:[.9,.1],lean:.05,hands:[{w:[446,874]},{w:[486,872]}],over:true});
  at(470,858,1,.03,()=>{box(-60,-22,120,44,8,{fill:OR2,w:6});box(50,-29,36,58,8,{fill:OR,w:6})});
});Q.forEach(t=>sf(t-.3,'whoosh-fast',.13))}

// 5 ─ Đi song song hai kỳ thi
{const a=A('L05'),b=A('L05','đánh'),s=A('L05','song'),c=A('L05','tốt');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const sp=(T-a)*150;for(let i=-1;i<9;i++){const x=i*150-sp%150;ln(x,GY+34,x+64,GY+34,{w:5,c:DIM})}
  al(1-K(b-.3,.5),()=>{for(const[x,q]of[[190,1],[800,2.4]])fig({x,y:GY,s:.78,c:DIM,seed:q,...gait(T*6.6+q,50,30),e:'smile',look:[.4,0]})});
  const kb=pop(b,.45),kc=pop(c,.45),y=850+Math.sin(T*6)*5;
  fig({x:490,y:GY,s:1.04,who:'10',pack:true,...gait(T*6.6,56,32),e:T>c?'happy':'smile',look:[.4,-.1],hands:[kb>.3?{w:[336,y+56]}:[-36,160],kc>.3?{w:[644,y+56]}:[50,150]],el:[-1,1]});
  for(const[k,x,t,cc]of[[kb,254,'ĐGNL',BL],[kc,730,'THPT',OR]])if(k>0)at(x,y,k,0,()=>{box(-106,-84,212,168,12,{fill:cc,w:8});ln(-78,-80,-78,80,{w:5,c:D1});tx(t,12,2,64,{c:D1})});
});sf(b,'pop-organic',.28);sf(c,'pop-organic',.28)}

// 6 ─ Thêm một kỳ thi, thêm cửa
{const a=A('L06'),t=[A('L06','thêm'),A('L06','hội')],m=A('L06','tại');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();cua(396,1,'THPT',OR2);t.forEach((q,i)=>{cua(584+i*188,K(q,.6),'ĐGNL',BL2)});
  const n=t.filter(q=>T>q).length;fig({x:222,y:GY,s:.96,who:'10',pack:true,e:n?'happy':'smile',look:[.8,-.1],hands:[[-36,160],n?[96,-20]:[70,70]]});
  const k=pop(t[1]+.1,.4);tag('+ CƠ HỘI',590,560,OR,k,60);
});t.forEach(q=>sf(q,'pluck-soft',.4))}
{const a=A('L06','tại'),b=A('L06','chấp'),c=A('L06','này');
shot(a-.2,'fade',()=>{
  cam(540,960,1);ground();glow(650,1100,380,WARM,.6*K(b,.6));school(660,GY,1.18,{c:BL,on:T>b});
  const u=K(b-.3,.8),x=lp(330,660,u),y=lp(1000,1150,u)-Math.sin(u*Math.PI)*120;
  fig({x:224,y:GY,s:.98,who:'10',pack:true,e:T>b?'happy':'smile',look:[.7,-.1],hands:[[-36,160],u<.1?{w:[306,1010]}:[80,30]]});
  if(u<.98)at(x,y,lp(1,.55,u),u*.2,()=>{box(-76,-56,152,112,8,{w:7,c:BL});tx('ĐGNL',0,-14,46,{c:BL});ln(-46,26,46,26,{w:5,c:DIM})});
  const k=pop(b+.45,.4);if(k>0)at(660,960,k,0,()=>{circ(0,0,48,{fill:GR,w:7});tick_(0,2,24,1,D1)});
});sf(b+.45,'confirm-bright',.25)}

// 7 ─ Bốn thứ được rèn trong đầu
{const a=A('L07'),R=[[A('L07','củng'),'KIẾN THỨC',250,590],[A('L07','tư'),'TƯ DUY LOGIC',740,590],[A('L07','đọc'),'ĐỌC HIỂU',220,1190],[A('L07','xử'),'XỬ LÝ THÔNG TIN',730,1190]];
shot(a-.25,'fade',()=>{
  const n=R.filter(r=>T>r[0]).length;cam(540,960,1);glow(490,890,lp(340,560,n/4),WARM,.25+.14*n);
  fig({x:490,hip:[490,1660],y:1900,s:3.0,who:'10',e:n>3?'happy':'smile',look:[[0,-.8,.8,-.8,.8][n]*.6,[0,-.5,-.5,.6,.6][n]],hands:[{w:[390,1790]},{w:[590,1790]}],feet:[{w:[430,2380]},{w:[550,2380]}]});
  R.forEach(([t,s,x,y],i)=>{const k=pop(t-.05,.45),dx=x<490?-1:1,dy=y<900?-1:1;if(k>0){ln(490+dx*165,890+dy*175,x-dx*0,y-dy*48,{w:7,c:OR,p:K(t-.1,.3)});tag(s,x,y,i%2?BL:OR,k,i===3?44:54,{r:0})}});
});R.forEach(r=>sf(r[0],'pluck-soft',.38))}

// 8 ─ Hai kỳ thi có phần chung
{const a=A('L08'),b=A('L08','hỗ');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const u=K(b-.3,1),d=lp(196,118,u),y=770,r=lp(184,222,u),k=K(b+.3,.5);
  circ(490-d,y,r,{fill:'#17283A',c:BL,w:10});circ(490+d,y,r,{fill:'#33200A',c:OR,w:10});
  if(k>0){g.save();g.globalAlpha=k;g.beginPath();g.arc(490-d,y,r-4,0,TAU);g.clip();g.beginPath();g.arc(490+d,y,r-4,0,TAU);g.fillStyle='#FFB95C';g.fill();g.restore();arc(490-d,y,r,r,-1.1,1.1,{c:BL,w:10});arc(490+d,y,r,r,Math.PI-1.1,Math.PI+1.1,{c:OR,w:10});tx('PHẦN',490,y-24,52,{c:D1,a:k});tx('CHUNG',490,y+28,52,{c:D1,a:k})}
  tx('ĐGNL',490-d-lp(0,110,u),y,60,{c:BL});tx('THPT',490+d+lp(0,110,u),y,60,{c:OR});
  fig({x:490,y:GY,s:.5,w:12,who:'10',pack:true,e:T>b?'happy':'smile',look:[.1,-.8],hands:T>b?[[-126,-90],[126,-94]]:[[-36,160],[36,160]],el:T>b?[-1,1]:null});
});sf(b,'reveal-zen',.3)}

// 9 ─ Đợi tới lớp 12
{const a=A('L09'),b=A('L09','đợi')-.05;
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const on=T>b,kk=kick(b,20,6);cal(670,740+kk*8,300,320,'NĂM HỌC',on?'LỚP 12':'LỚP 11',{z:88,c:on?RED:OR,r:kk*.03});
  fig({x:200,hip:[210,GY-36],y:GY,s:1.04,who:'10',phones:true,e:on?'wow':'chill',look:[.7,-.4],lean:-.2,nod:on?.1:.3,feet:[{w:[352,GY-2]},{w:[380,GY-2]}],hands:[{w:[140,GY-20]},{w:[290,GY-100]}],bow:12});
});sf(b,'book-flip-1',.45)}

// 10 ─ Hai chồng bài ép vào giữa
{const a=A('L09','mới'),c=A('L09','áp'),p=A('L09','phân'),e=E('L09');
shot(a-.2,'fade',()=>{
  cam(540,960,1);ground();const n=Math.round(kf([[a,6],[c+.4,25,lin]])),u=K(c,1.2),sh=T>c?Math.sin(T*24)*2.5:0;
  chong(lp(186,262,u)+sh,n,'THPT',OR,1,.05*u);chong(lp(794,718,u)-sh,n,'ĐGNL',BL,1,-.05*u);
  clock(490,570,86,{h:(T-a)*kf([[a,.5],[p,.8],[e,1.8]]),fill:BG,c:T>p?RED:INK});
  fig({x:490,y:GY,s:.88,who:'10',e:T<c?'worry':'panic',sweat:true,cr:u*16,look:[Math.sin(T*2.4)*.7,-.2],hands:[{w:mix([400,1010],[372,960],u)},{w:mix([580,1010],[608,960],u)}],el:[-1,1]});
});sf(c,'heartbeat-suspense',.35);sf(p,'clock-countdown-3s',.16)}

// 11 ─ Lớp 11: đổ móng chung
{const a=A('L10'),b=A('L10','mười'),c=A('L10','xây'),d=A('L10','nền'),e=A('L10','chung');
shot(a-.25,'fade',()=>{
  cam(540,960,1);const k=K(c-.1,.7,eo);glow(490,1000,600,WARM,.7*K(c,.8));ground();
  const h=130*k;if(k>0){box(150,GY-h,680,h,8,{fill:OR,w:9});if(k>.7)tx('NỀN TẢNG CHUNG',490,GY-h/2+2,66,{c:D1})}
  const q=K(d+.1,.7);for(const[x,t,cc]of[[170,'THPT',OR],[620,'ĐGNL',BL]])if(q>0){box(x,GY-h-350,190,346,8,{c:cc,w:8,p:q,fill:null});tx(t,x+95,GY-h-175,62,{c:cc,a:q})}
  fig({x:490,y:GY-h,s:.82,who:'10',pack:true,e:T>c?'happy':'smile',look:[.3,-.2],hands:q>.5?[{w:[372,GY-h-260]},{w:[608,GY-h-260]}]:[[-36,160],[40,150]],el:q>.5?[-1,1]:null});
  tag('LỚP 11',490,560,OR,pop(b-1,.4),64,{r:0});
});sf(b-1,'pop-organic',.3);sf(c+.1,'soft-hit-heavy',.4)}

// 12 ─ Khoá học của Empire Team
{const a=A('L11'),b=A('L11','lợi'),c=A('L11','empire');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const k=K(b-.1,.6,eo),h=190*k;if(k>0){box(330,GY-h,320,h,8,{fill:OR,w:9});if(k>.7)tx('LỚP 11',490,GY-h/2+2,72,{c:D1})}
  glow(490,860,420,WARM,.6*k);fig({x:490,y:GY-h,s:.9,who:'10',pack:true,e:k>.5?'happy':'smile',look:[.5,-.2],hands:k>.6?[[-126,-90],[126,-94]]:[[-36,160],[40,150]],el:k>.6?[-1,1]:null});
});sf(b,'pop-organic',.3)
shot(c-.2,'fade',()=>{
  const v=A('L11','vi');cam(540,960,1);ground();glow(490,760,640,WARM,.6);poster(0,500,752,800,lp(.94,1,K(c-.2,.6,eo)));
  fig({x:216,y:GY,s:.42,w:13,who:'10',pack:true,e:'happy',look:[.5,-.7],hands:[[-36,160],[96,-60]]});tag('V-ACT 2028',600,1170,OR,pop(v,.45),84,{r:0});
});sf(c-.1,'reveal-zen',.3);sf(A('L11','vi'),'pop-organic',.3)}

// 13 ─ Lấy gốc, xây nền, bứt phá
{const a=A('L12'),q=[A('L12','lấy'),A('L12','xây'),A('L12','bứt')];
shot(a-.25,'fade',()=>{
  cam(540,960,1);glow(790,740,460,WARM,.7*K(q[2],.8));ground();const B=[[300,190,130,'#7d4609',['LẤY','GỐC'],46],[490,200,260,OR2,['XÂY','NỀN'],54],[690,220,400,OR,['BỨT','PHÁ'],62]];B.forEach(([x,w,h,c,L,z],i)=>{box(x,GY-h,w,h,8,{c:DIM,w:5,fill:null,p:K(a+i*.15,.6)});step_(x,w,h,c,L,K(q[i]-.1,.5,eo),z)});
  const st=[[190,GY],[395,GY-130],[590,GY-260],[800,GY-400]];let x=190,y=GY,hop=0;q.forEach((t,i)=>{const u=cl((T-t-.3)/.55);if(u>0){const k=eio(u);x=lp(st[i][0],st[i+1][0],k);y=lp(st[i][1],st[i+1][1],k);hop=Math.sin(u*Math.PI)*46}});const up=T>q[2]+.85;
  fig({x,y:y-hop,s:.7,who:'10',pack:true,e:up?'happy':'smile',look:[.6,-.3],hands:hop>4?[[-80,40],[80,-10]]:up?[[-126,-90],[126,-94]]:[[-36,150],[44,140]],el:up?[-1,1]:null});
});q.forEach(t=>sf(t+.1,'wood-hit-medium',.35))}

// 14 ─ Sách tặng / lợi ích khoá học (áp phích)
{const a=A('L13'),b=A('L13','làm'),c=A('L13','từng');
const canh=(i)=>()=>{cam(540,960,1);ground();glow(560,800,560,WARM,.5);fig({x:178,y:GY,s:.92,who:'10',pack:true,e:'smile',look:[.9,-.2],hands:[[-36,160],[80,-10]]});poster(i,602,800,610,1,0)};
shot(a-.25,'fade',canh(1));shot(b-.2,'fade',canh(2));
const d=A('L13','trước');
shot(c-.25,'fade',()=>{
  cam(540,960,1);ground();const H=[90,170,250];H.forEach((h,i)=>{const k=K(c+i*.28,.5,eo);box(270+i*130,GY-h*k,116,h*k,6,{fill:[ '#7d4609',OR2,OR][i],w:8})});tag('NĂNG LỰC',300,700,OR,pop(c+.3,.4),52);
  const k=K(d-.2,.5);if(k>0){glow(780,GY-190,300,'#FFB95C',.4*k);al(k,()=>door(700,GY,170,440,'LỚP 12',{open:K(d+.2,.6),in:'#FFD9A0',light:'#FFC56B',tw:220,z:54,sc:OR2}))}
  const P=[[180,GY],[328,GY-90],[458,GY-170],[588,GY-250]],u=kf([[c+.2,0],[d-.1,3,lin]]),n=Math.min(2,u|0),f=eio(cl((u-n)/.75)),x=lp(P[n][0],P[n+1][0],f),y=lp(P[n][1],P[n+1][1],f)-Math.sin(f*Math.PI)*34;
  fig({x,y,s:.62,who:'10',pack:true,e:u>=3?'happy':'smile',look:[.7,-.1],hands:[[-60,90],[70,60]]});
});sf(b-.1,'card-slide-1',.2);for(let i=0;i<3;i++)sf(c+.1+i*.28,'pluck-soft',.35)}

// 15 ─ Đừng đợi rồi chạy đua với thời gian
{const a=A('L14'),b=A('L14','chạy'),e=E('L14');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const u=kf([[a-.3,.1],[e+.2,.92,lin]]),X=690,Y=900,w=150,h=290;
  g.save();g.beginPath();[[X-w,Y-h],[X+w,Y-h],[X+14,Y],[X+w,Y+h],[X-w,Y+h],[X-14,Y]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();g.fillStyle='#17222E';g.fillRect(X-w,Y-h,2*w,2*h);g.fillStyle=OR;g.fillRect(X-w,Y-h+40+u*(h-40),2*w,(1-u)*(h-40));g.beginPath();g.moveTo(X-w*1.6,Y+h);g.lineTo(X,Y+h-30-u*170);g.lineTo(X+w*1.6,Y+h);g.fill();g.fillRect(X-4,Y-10,8,h);g.restore();
  sk([[X-w,Y-h],[X-14,Y],[X-w,Y+h]],{w:9});sk([[X+w,Y-h],[X+14,Y],[X+w,Y+h]],{w:9});box(X-w-26,Y-h-30,2*w+52,34,10,{fill:OR2,w:8});box(X-w-26,Y+h-2,2*w+52,GY-Y-h+2,10,{fill:OR2,w:8});tag('LỚP 12',X,Y+h+54,OR,1,48,{r:0});
  const r=T>b-.15;if(r)lines(150,980,1,3,{g:80});fig({x:300,y:GY,s:.96,who:'10',pack:true,...(r?run(T*12,88,66):gait(T*6,44,26)),e:r?'panic':'flat',sweat:r,look:[.8,-.3]});
});sf(b,'clock-countdown-3s',.2)}

// 16 ─ Nhắn tin cho kênh
{const a=A('L15'),b=A('L15','tư'),c=A('L15','sớm');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();glow(560,880,600,WARM,.45);const u=K(a-.25,.6,eo);
  al(u*1.5,()=>at(560,lp(1300,886,u),1,-.02,()=>{box(-250,-390,500,800,54,{w:12,fill:'#1C1A1B'});avatar(-176,-306,40);tx('2K10 - Vừa Học Vừa Chill',52,-306,36);ln(-236,-248,236,-248,{w:4,c:DIM});
    const m=(t,x,y,w,c,k,cc)=>{if(k>0)at(x,y,k,0,()=>{box(-w/2,-44,w,88,30,{fill:c,w:6});tx(t,0,2,42,{c:cc})})};
    m('Tư vấn giúp em với ạ!',44,-150,370,OR,pop(a+.35,.4),D1);const k=pop(b,.4);if(k>0&&T<b+.7)at(-150,-20,k,0,()=>{box(-64,-40,128,80,30,{w:6});for(let i=0;i<3;i++)circ(-28+i*28,0+Math.sin(T*7-i)*5,7,{fill:INK,w:2})});
    m('Chào 2K10, mình đây!',-36,-20,378,BL2,T>b+.7?pop(b+.7,.4):0,WH);box(-216,300,432,76,34,{w:6,c:DIM});tx('Nhắn tin…',-110,338,38,{c:DIM});circ(170,338,28,{fill:OR,w:5});poly([[160,324],[184,338],[160,352]],{fill:D1,c:D1,w:3})}));
  fig({x:170,y:GY,s:.98,who:'10',e:T>b+.7?'happy':'smile',look:[.8,-.2],hands:[[-36,160],[84,40]]});
});sf(a+.35,'pop-message',.35);sf(b+.7,'ding-notification',.28)}

// 17 ─ Nguyện vọng 1
{const a=A('L16'),v=A('L16','nguyện'),S=[[a-.2,'LẤY GỐC'],[a+.25,'XÂY NỀN'],[a+.7,'BỨT PHÁ']];
shot(a-.25,'fade',()=>{
  cam(540,960,1);glow(490,800,680,WARM,.8*K(v-.3,.8));ground();const top=podium(S,v-.1,'NGUYỆN VỌNG 1',{fx:590,w:310,z:50}),up=T>v+.2;
  fig({x:470,y:top,s:.74,who:'10',pack:true,e:up?'happy':'smile',look:[.3,-.2],hands:up?[[-126,-90],{w:[590,top-220]}]:[[-36,160],[40,150]],el:[-1,1]});if(T>ZF+.4)handle(ZF+.45);
});sf(v,'reveal-zen',.4)}
sf(ZF+.45,'shimmer-aha',.3);

const CUE=cues([[0,'Chỉ *all in*|vào *THPT*'],[A('L01','là'),'là *2K10* đang'],[A('L01','tự'),'*tự thu hẹp*|*cơ hội* đấy!'],
[A('L02'),'*2K10* ơi, các bạn|đã bao giờ nghĩ đến'],[A('L02','trường'),'trường hợp mình dành|*cả năm lớp 12*'],[A('L02','để'),'để ôn thi|*tốt nghiệp THPT,*'],
[A('L03'),'nhưng kết quả thi lại|*không đạt được*'],[A('L03','mức'),'mức điểm|*kỳ vọng* chưa?'],
[A('L04'),'Nếu chỉ tập trung|vào *một kỳ thi,*'],[A('L04','các'),'các bạn có thể _bỏ lỡ_|những _cơ hội_'],[A('L04','xét'),'xét tuyển|phù hợp khác.'],
[A('L05'),'Đó cũng là lý do|nhiều học sinh lựa chọn'],[A('L05','ôn'),'ôn thi _ĐGNL_|*song song*'],[A('L05','với'),'với kỳ thi|tốt nghiệp *THPT.*'],
[A('L06'),'Việc ôn _ĐGNL_|không chỉ giúp các bạn'],[A('L06','có'),'có *thêm cơ hội*|xét tuyển'],[A('L06','tại'),'tại những trường|_chấp nhận kết quả_'],[A('L06','kỳ'),'kỳ thi này,'],
[A('L07'),'mà còn giúp *củng cố*|kiến thức phổ thông,'],[A('L07','phát'),'phát triển|_tư duy logic,_'],[A('L07','khả'),'khả năng *đọc hiểu*|và _xử lý thông tin._'],
[A('L08'),'Đặc biệt, nhiều|kiến thức ôn thi _ĐGNL_'],[A('L08','cũng'),'cũng có thể *hỗ trợ*'],[A('L08','quá'),'quá trình ôn thi|tốt nghiệp *THPT.*'],
[A('L09'),'Tuy nhiên, nếu *đợi*|*đến lớp 12*'],[A('L09','mới'),'mới bắt đầu ôn song song|*cả hai kỳ thi,*'],[A('L09','hai',3),'2K10 sẽ phải đối mặt|với *áp lực*'],[A('L09','phân'),'*phân bổ thời gian*|rất lớn.'],
[A('L10'),'Vậy tại sao không tận dụng|*ngay năm lớp 11*'],[A('L10','để'),'để xây dựng *nền tảng*|kiến thức chung?'],
[A('L11'),'Để giúp *2K10* tạo lợi thế|*ngay từ lớp 11,*'],[A('L11','empire'),'*Empire Team*|đã xây dựng khóa học'],[A('L11','xuất'),'*XUẤT PHÁT SỚM*|*V-ACT 2028*'],
[A('L12'),'với lộ trình *bài bản:*'],[A('L12','lấy'),'*lấy gốc - xây nền -*|*bứt phá điểm số,*'],
[A('L13'),'giúp các bạn *củng cố*|kiến thức phổ thông,'],[A('L13','làm'),'làm quen với|_tư duy ĐGNL_'],[A('L13','và'),'và từng bước|*nâng cao năng lực*'],[A('L13','trước'),'trước khi bước vào|*năm học cuối cấp.*'],
[A('L14'),'*Đừng đợi* đến lớp 12'],[A('L14','mới'),'mới bắt đầu *chạy đua*|*với thời gian!*'],
[A('L15'),'*Nhắn tin* về kênh'],[A('L15','để'),'để được *tư vấn*|và vào lớp *sớm* nhé.'],
[A('L16'),'Chúc *2K10* tự tin'],[A('L16','chinh'),'chinh phục|*nguyện vọng 1* mơ ước!'],[E('L16')+.15,'']]);
