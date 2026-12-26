// ===== CHƯƠNG 4: VẾT TRƯỢT, NHÂN CHỨNG, HIỆN TRƯỜNG LAN RA =====
KZ.enter({'vet-truot':{type:'wipe',dir:'left',len:.55},'nhan-chung':{type:'iris',len:.6,x:1180,y:560},'nang-luong':{type:'push',dir:'left',len:.55},'dem-manh':{type:'wipe',dir:'up',len:.6},'hai-vong':{type:'zoom',len:.6,x:1250,y:300},'chang-day':{type:'push',dir:'up',len:.55},tram:{type:'zoom',len:.6,x:1500,y:420}});
function kinh(x,y,R,rot,ve){if(ve)clip(()=>g.arc(x,y,R,0,TAU),ve);at(x,y,rot);box(-R*.09,R*1.02,R*.18,R*.3,THEP2,6);box(-R*.13,R*1.25,R*.26,R*1.05,CT2,R*.1);box(-R*.13,R*1.25,R*.12,R*1.05,CT,R*.06);ring(0,0,R,MUC,R*.2);ring(0,0,R,CT,R*.13);ring(0,0,R*1.03,CT3,R*.03,-2.8,-1.2);done();save();fade(.3);ring(x,y,R*.8,'#ffffff',R*.07,-2.7,-1.9);done()}
// trạm vũ trụ là vật thật, không có mặt
function canhTram(x,y,w,h){box(x-w/2-5,y-h/2-5,w+10,h+10,'#7a4a1e',4);for(const d of[-1,1])box(x+(d>0?6:-w/2),y-h/2,w/2-6,h,d>0?'#c9812f':'#e8a448',3);save();fade(.5);const n=floor(h/34);for(let i=1;i<n;i++)line(x-w/2,y-h/2+i*h/n,x+w/2,y-h/2+i*h/n,'#7a4a1e',3);done();line(x,y-h/2,x,y+h/2,THEP3,7)}
function tramVT(x,y,s,rot,phut=0){at(x,y,rot,s);
  for(const X of[-780,-560,560,780])for(const d of[-1,1])canhTram(X,d*235,170,360);
  box(-880,-22,1760,44,THEP2,6);box(-880,-22,1760,16,THEP3,4);for(let i=0;i<44;i++)line(-870+i*40,-18,-850+i*40,18,'#8a9db0',4);
  for(const X of[-300,300]){for(let i=0;i<4;i++)box(X-70+i*36,34,30,190,i%2?'#f5fafc':'#d6e4ec',3)}
  box(-250,-128,500,96,THEP,40);box(-250,-128,500,40,THEP3,30);box(-48,-330,96,640,THEP,36);box(-48,-330,44,640,THEP3,30);
  box(-200,150,400,84,'#d9cfb9',36);box(-200,150,400,34,'#f7efdd',26);box(-300,-118,60,76,THEP2,16);box(240,-118,60,76,THEP2,16);
  for(const Y of[-270,-200,60,262])box(-52,Y,104,12,THEP2,4);for(let i=0;i<4;i++)dot(-180+i*36,-80,10,VG);for(let i=0;i<3;i++)dot(110+i*36,-80,10,VG);
  for(const d of[-1,1])canhTram(d*150,282,190,54);path('M-34 310H34L46 372H-46Z',THEP2);path('M-34 310H-4L-8 372H-46Z',THEP);
  if(phut>0)for(const X of[-24,24]){at(X,374,PI,.8,1.5*phut*(.9+.15*sin(T*37+X)));flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff'],seed:X});done()}
  done()}
// phi hành gia ngồi, bộ đồ trắng viền xanh, mũ mở kính; ánh sáng cửa sổ từ phải
function phi(i,x,y,s,o={}){const {look=[1,-.2],sang=0,mood=.7,smile=-.1}=o,S=['#f0a878','#a9634a','#ffcf9f'][i%3];at(x,y,0,s);
  path('M-150 330C-170 150-140 40-60 14H60C140 40 170 150 150 330Z','#8fa4b8');path('M20 14H60C140 40 170 150 150 330H60C90 200 70 90 20 14Z','#d9e6ee');path('M-104 60L-66 34L-30 330H-74Z','#2d6fb0');path('M104 60L66 34L36 330H78Z','#4a97d9');
  box(-54,150,108,70,'#5d7288',12);for(let j=0;j<3;j++)dot(-28+j*28,186,9,[CT,VG,'#7dffb0'][j]);
  oval(0,14,88,26,'#5d7288');oval(0,8,76,20,MUC);dot(0,-84,112,'#aebfce');path('M10-195C86-190 114-130 111-78C108-20 60 22 10 27C70-20 74-140 10-195Z','#e6f0f5');oval(6,-80,86,84,MUC);
  clip(()=>g.ellipse(6,-80,80,78,0,0,TAU),()=>{dot(8,-70,80,dark(S,.18));oval(34,-70,62,80,S);path('M-80-100C-50-160 70-170 96-104C60-128-30-128-80-60Z','#e9eef2');path('M-80-104C-50-164 70-174 96-108L94-122H-80Z','#c4d2dd')});
  eyes(22,-82,13,{gap:3.4,look,mood,bc:'#3a2230',seed:i+2});mouth(26,-42,26,{smile,c:'#3a2230'});
  if(sang>0){save();fade(sang);ring(0,-84,108,'#fff3c8',10,-1.2,.9);done()}done()}
KZ.film({
'vet-truot'(s){const a=s.at('There are none')-.12,b=s.at('Nobody tried')-.12;
  if(s.t<a){troi('dem',{c:['#1b4a63','#122f4e','#0a1a33'],n:170,dx:T*8});glow(1500,260,700,'#2f8f9c',.3);glow(300,900,620,'#3b4fa0',.3);vanh({b:'dem',y:985,spin:T*.008,den:1,seed:9});
    // chùm đèn quét, chỉ gặp khoảng trống
    const q=inOut(s.t/a),x=lerp(300,520,q),y=800-40*q+10*sin(T*2),an=-.2-.55*sin(q*PI*1.6)+.03*sin(T*5),L=1900;at(x+72,y-20,an);poly([[0,-10],[L,-260],[L,260],[0,10]],lgrad(0,0,L,0,'#fff3b8cc','#ffe48a55','#ffe48a00'));for(let i=0;i<26;i++){const u=frac(rand(i)+T*.02);dot(120+u*1500,(rand(i+7)-.5)*(20+u*330),2.5+3*rand(i+3),'#fff6d0')}done();
    mu(x,y,.72,{phut:.7,look:[.9,-.6+.5*sin(q*5)],rh:[104,-40],hold:()=>{at(0,0,an);box(-16,-15,70,30,THEP2,8);box(44,-24,26,48,CT,6);dot(72,0,16,'#fffbe0');done()},lh:[-96,20],holdL:()=>kinh(-26,-34,30,.5),smile:.2});vignette(.4)}
  else if(s.t<b){const u=(s.t-a)/(b-a);bg('#2d7f8c','#1c5273','#123153');stars({n:80,seed:5});for(let i=0;i<5;i++)glow(260+i*400,220+500*rand(i+2),300,'#6fe0d6',.16);
    const x=1010-200*inOut(u),y=520+10*sin(T*3),lk=[.8*sin(s.t*5),.25*sin(s.t*3)];mu(900,985,2.5,{look:lk,smile:-.1,mood:.4,rh:[78,-40],lh:[-140,-20]});
    kinh(x,y,300,-.5,()=>{bg('#3b97a0','#23627f');glow(x,y,420,'#c8fff2',.35);mu(900+(900-x)*.7,520+156*4.9,4.9,{look:lk,smile:-.1,mood:.4,shut:bump(u,.62,.68,.72,.78)})});vignette(.25)}
  else{const u=(s.t-b)/(s.d-b);troi('hoang',{c:['#4b3f86','#2f2f6e','#171c45'],n:130});glow(1180,420,760,'#e2705a',.35);
    // hai đường chạy thẳng băng, không gãy khúc, cắt nhau ở xa
    const C=[1180,400],k=outCubic(u*1.8),ve=(x0,y0,c,w)=>{const A=[x0,y0],B=[C[0]+(C[0]-x0)*.3,C[1]+(C[1]-y0)*.3],n=16;for(let i=0;i<n;i++){const p=i/n+.012*0,q=p+.62/n;if(p>k)break;const f=v=>1-pow(1-v,1.7),e1=f(p),e2=f(q),w1=w*(1-e1*.93),w2=w*(1-e2*.93),dx=B[0]-A[0],dy=B[1]-A[1],m=hypot(dx,dy),nx=-dy/m,ny=dx/m,P=[A[0]+dx*e1,A[1]+dy*e1],Q=[A[0]+dx*e2,A[1]+dy*e2];poly([[P[0]+nx*w1,P[1]+ny*w1],[P[0]-nx*w1,P[1]-ny*w1],[Q[0]-nx*w2,Q[1]-ny*w2],[Q[0]+nx*w2,Q[1]+ny*w2]],c)}};
    ve(-260,1230,CT,92);ve(2160,1180,VG,78);const pu=.5+.5*sin(T*6);ring(C[0],C[1],30+16*pu,'#ffffff',6);for(let i=0;i<8;i++)mv(i,C[0]+(rand(i)-.5)*260,C[1]+(rand(i+5)-.5)*170,.16+.1*rand(i),T+i);
    const n=outBack((s.t-b)/.5);mu(1010,960+14*sin(T*2),1.35*(.6+.4*n),{look:[.5,-.9],smile:-.3,mood:.6,lh:[-128,-96+8*sin(T*4)],rh:[128,-96+8*sin(T*4+1)],rot:.04*sin(T*2)});vignette(.3)}},
'nhan-chung'(s){const a=s.at('This morning')-.15,b=s.at('Now it is')-.12;
  if(s.t<a){const w=s.on('witness',.4,.3),q=s.t/a;troi('ngoc',{c:['#2fb3a8','#1a7f95','#114a72'],n:60,dx:T*20});for(let i=0;i<9;i++)glow(120+i*230,200+700*rand(i+3),90+90*rand(i),i%2?'#d5fff5':'#ffe48a',.28);vanh({b:'ngoc',y:930,spin:T*.02,seed:6});
    for(let i=0;i<5;i++)mv(i,frac(rand(i+4)+T*.05)*2300-200,160+rand(i)*560,.8+.5*rand(i),T+i);
    const lx=lerp(-500,1180,outCubic(s.t/.9));glow(lx,560,760,'#fff3b8',.6);
    oc(1210+12*sin(T*1.6),600+16*sin(T*2),lerp(3.1,3.9,inOut(q)),.24+.1*sin(T*.9),{look:[w?-.8:.3,w?-.1:-.3],smile:-.15,open:w*bump(s.t,s.at('witness'),s.at('witness')+.15,s.at('witness')+.7,s.at('witness')+1)*.5,mood:.7});
    mu(330+20*sin(T),1190-60*w,2.5,{look:[.9,-.4],rh:[128,-110],hold:()=>but(4,-10,1,.5,.5+.5*sin(T*14)),smile:.5,chan:'dung'});
    tag(1610,250,'5 g',{p:s.on('five grams',.4),size:120,b:CT,c:MUC});vignette(.22)}
  else if(s.t<b){const u=(s.t-a)/(b-a),ha=.5+.5*sin(T*5);bg('#ffcf7a','#ff9a5c','#d9587a');sun(330,330,150,{halo:3});for(let i=0;i<5;i++)mo(.6,()=>cloud(frac(rand(i)+T*.02)*2300-200,150+i*70,1+rand(i),'#ffe9c8'));
    save();fade(.95);vanh({b:'hoang',y:760,spin:T*.02,seed:14,atm:0});done();
    // tấm vỏ, nhìn cắt ngang: năm con ốc cùng giữ
    camera(lerp(900,960,u),lerp(540,560,u),lerp(1.12,1,u),-.03);poly([[-200,640],[2200,640],[2200,760],[-200,760]],'#dfe9ee');box(-200,640,2400,34,'#ffffff');box(-200,760,2400,54,THEP2);for(let i=0;i<14;i++)box(-160+i*170,690,90,14,'#b9c9d3',6);poly([[-200,814],[2200,814],[2200,1300],[-200,1300]],'#7d5a86');for(let i=0;i<12;i++)line(-200+i*220,814,-80+i*220,1300,'#92709b',22);
    for(let i=0;i<5;i++){const X=190+i*385,g0=i===2,y=590+ (g0?0:8*sin(T*4+i))+10*ha*(g0?1:.4),r=(g0?0:.05*sin(T*4+i));save();clip(()=>g.rect(X-220,-200,440,1010),()=>oc(X,y,g0?2.15:1.75,r,{look:g0?[0,.1]:[i<2?.8:-.8,.1],smile:.9,open:g0?.25:0,shut:g0&&u>.35?bump(u,.35,.42,.75,.82):undefined}));done();oval(X,646,g0?186:150,16,'#7f93a3',0)}
    done();vignette(.35,'#fff0c8')}
  else{const u=(s.t-b)/(s.d-b),z=outCubic(u*1.15);troi('dem',{c:['#235a86','#17386a','#0c1b3f'],dx:T*60,n:200});const k=lerp(3.2,.34,z);glow(1500,200,600,'#6d7fe0',.25);vanh({b:'dem',y:lerp(1200,700,z),spin:T*.03,den:1,seed:17});
    const x=lerp(1000,1290,z),y=lerp(620,395,z);nho(x,y,-.16,lerp(200,1500,z),'#ffd9a6',lerp(120,15,z));oc(x,y,k,-.3+s.t*.5,{look:[-.6,.3],mood:.9,smile:-.5});vignette(.35)}},
'nang-luong'(s){const a=s.at('At ten')-.1,h=s.at('it hits')+.12,e=s.t-h,z=inOut((s.t-a)/.8),z2=inOut((e-.55)/1.6),[sx,sy]=e>0?shake(30*exp(-e*4)):[0,0];
  bg('#8fe0e6','#ffe9b8','#ffcf8a');sun(1530,230,80,{halo:3});clouds(5,{y0:90,y1:300,c:'#fffaf0',seed:3});
  camera(lerp(lerp(480,960,z),1240,z2)+sx,lerp(lerp(800,540,z),668,z2)+sy,lerp(lerp(2.1,1,z),1.4,z2)+.05*max(0,e-2),0);
  for(let i=0;i<6;i++){const x=-100+i*420,w=170+90*rand(i),hh=150+130*rand(i+4);poly([[x-w,600],[x-w*.72,600-hh],[x+w*.6,600-hh],[x+w,600]],'#e08a55');poly([[x+w*.1,600-hh],[x+w*.6,600-hh],[x+w,600],[x+w*.3,600]],'#c26a45');box(x-w*.74,600-hh,w*1.36,18,'#f2ab74')}
  poly([[-900,590],[2900,590],[2900,1700],[-900,1700]],'#f2b266');for(let i=0;i<26;i++)oval(-300+i*110,640+rand(i)*420,90+80*rand(i+3),9,i%2?'#ffd08c':'#d98f4c');
  for(let i=0;i<4;i++){const x=[60,1720,1860,-260][i],y=[640,650,1000,980][i];at(x,y,0,.9+.3*rand(i));box(-16,-150,32,150,'#3f9a63',16);box(-62,-110,24,60,'#3f9a63',12);box(-62,-66,60,22,'#3f9a63',10);box(38,-130,24,70,'#2f7f55',12);box(6,-82,54,22,'#2f7f55',10);done()}
  // hai làn: cầu trên cho xe, ray dưới cho con ốc
  const WX=1420,hit=clamp(e/.1);softShadow(700,1005,900,26,.25);for(let i=0;i<7;i++)box(-420+i*270,560,30,430,'#a3623f');box(-900,540,2320,44,'#7c4a3c',4);box(-900,540,2320,16,'#c98458',4);for(let i=0;i<20;i++)box(-880+i*120-0,546,60,6,'#fff1d6');box(-900,960,2320,32,THEP2,4);box(-900,960,2320,12,THEP3,4);
  // bức tường: hai vết lõm sâu bằng nhau
  const D=95*outBack(hit)*(hit>0?1:0),lom=(y)=>[[WX,y-120],[WX+D*.5,y-78],[WX+D,y-24],[WX+D*.96,y+26],[WX+D*.5,y+80],[WX,y+120]],Y1=440,Y2=890;poly([[WX,200],...lom(Y1),...lom(Y2),[WX,1010],[WX+250,1010],[WX+250,200]],'#c9c2bd');poly([[WX+170,200],[WX+250,200],[WX+250,1010],[WX+170,1010]],'#9d9390');box(WX,176,250,34,'#e4ddd6',6);for(let i=0;i<6;i++)poly([[WX+40+i*40,176],[WX+60+i*40,176],[WX+44+i*40,210],[WX+24+i*40,210]],CT);
  if(hit>0)for(const Y of[Y1,Y2]){poly(lom(Y).slice(1,5).concat([[WX+D*.55,Y]]),'#8d8380');for(let i=0;i<7;i++){const an=-1.25+i*.42,r=60+90*rand(i+(Y>600?9:0))*outCubic(e*3);g.beginPath();g.moveTo(WX+D,Y+an*40);g.lineTo(WX+D+cos(an)*r*.5,Y+an*40+sin(an)*r*.6+10);g.lineTo(min(WX+235,WX+D+cos(an)*r),Y+an*40+sin(an)*r);pen('#6b615f',7)}}
  // xe chạy từ xa tới, va đúng lúc "it hits"
  const v=720,cx=e<0?WX-212+v*e:WX-150-26*outCubic(e*2),nen=e>0?1-.17*outBack(e/.14):1;at(cx,540,e>0?.02*exp(-e*2)*sin(e*30):.006*sin(T*25),nen,1);if(e<0){speedy(-260,-90,5);}xeHoi(0,0,1,{c:'#e24b3a',lan:e<0?s.t*9:0,den:1,mat:()=>{if(e>0){dot(70,-140,34,'#fdfdf6');dot(58,-148,12,'#dfe6ea')}}});if(e>0)path('M150-122L190-170L214-104Z','#b8372c');done();
  if(e>0)for(let i=0;i<12;i++){const t0=.1+rand(i)*4.5,q=e-t0;if(q<0)continue;const Y=(i%2?Y1:Y2),x=WX+20-60*q*rand(i+3)-30*rand(i),y=min((i%2?528:948),Y+60*rand(i+6)+700*q*q);at(x,y,q*5*(y<(i%2?528:948)?1:0)+i);poly([[-16,-10],[8,-16],[18,6],[-6,14]],i%3?'#b7aeaa':'#8d8380');done()}
  // con ốc: đứng chờ trên bệ, rồi tới tường gần như tức thì
  const go=h-.085;if(s.t<go){const r=clamp((s.t-a)/(go-a));at(480+(r>0?5*sin(T*60)*r:0),958);box(-70,-26,140,26,CT2,6);box(-70,-26,140,10,CT,5);box(-86,-110,20,110,MUC,5);done();oc(478,848+(r>0?3*sin(T*70)*r:0),.86,.0,{look:[.9,0],mood:-.3*r,smile:r?.1:.4})}
  else{const q=clamp((s.t-go)/.085),x=lerp(480,WX+60,q);save();fade(1-smooth(e/.9));poly([[480,Y2-7],[x,Y2-40],[x,Y2+40],[480,Y2+7]],hgrad(480,x,'#fff3b800','#fff3b8'));done();if(e>0){oc(WX+D-54,Y2,.72,PI/2*-1,{look:[0,0],shut:e>1.2?undefined:1,smile:-.4,mood:.6})}}
  for(const Y of[Y1,Y2]){burst(WX+20,Y,e,{r:420,n:34,size:20,dur:1.1,seed:Y,c:['#fff7c2','#ffc93d','#d8c9c0'],grav:200});shock(WX,Y,e,{r:460,w:36,dur:.6,c:'#fffbe6'});puff(WX-40,Y+60,e,{r:190,c:'#fff0d8',dur:1.7,seed:Y+3})}
  mu(190,850,1.0,{chan:'dung',look:[e>0?.9:.8,e>0?-.3:0],lh:e>0?[-96,-190]:[-96,-10],rh:e>0?[96,-190]:[104,-60],hold:()=>e>0||but(0,-10,.8,.5),smile:e>0?-.2:.4,open:e>0?.6:0});
  tag(1040,760,'10 km/s',{p:s.on('ten kilometers',.4),size:lerp(84,66,z2),b:MUC,c:'#fff1d6'});tag(890,450,'70 km/h',{p:s.on('seventy',.4),size:62,b:CT2});done()},
'dem-manh'(s){const m=s.at('More than'),n1=s.at('eight hundred'),y=s.at('In the years'),n2=s.at('two thousand')+.6,ny=smooth((s.t-y)/.5),dem=s.t<y?823*smooth((s.t-s.at('counting')+.3)/(n1+.5-s.at('counting'))):823+1549*smooth((s.t-y)/(n2-y));
  // những năm sau: ngày đêm lật nhanh
  const nd=ny*(.5+.5*sin((s.t-y)*4.2)),A=['#ee7d5c','#a24b7c','#f7b56f'],B=['#152a5a','#2b4c86','#4f86a8'];const cz=inOut((s.t-y+.3)/1.6);camera(lerp(1010,960,cz),lerp(590,540,cz),lerp(1.16,1,cz)+.02*s.t/s.d,0);bg(mix('#3a3f8a',B[0],nd),mix(A[1],B[1],nd),mix(A[2],B[2],nd));mo(.3+.7*nd,()=>stars({n:120,dx:T*20}));if(nd<.75)mo(1-nd*1.3,()=>sun(520,820+90*nd,95,{halo:3.4}));
  hills(840,mix('#8f4a78','#1f3f68',nd),{amp:70,seed:4});
  // mảnh vỡ thành hai dòng băng ngang trời, hiện dần theo số đếm
  const N=floor(dem/2372*420);for(let i=0;i<N;i++){const k=i%2,u=frac(rand(i*3.3)+T*(.018+.01*rand(i))),sp=(rand(i*7.1)-.5)*(170+320*(dem/2372)),x=k?lerp(-80,2000,u):lerp(2000,-80,u),Y=k?lerp(620,-60,u)+sp:lerp(420,40,u)+sp*.8,r=4+6*rand(i+3)**2,tw=.65+.35*sin(T*4+i);if(Y>740)continue;mo(tw,()=>{i%6===0?mv(i,x,Y,.24+.18*rand(i),T+i):dot(x,Y,r,i%3?CT:VG)})}
  // chùm quét của ra đa
  const an=-1.75+.62*sin(s.t*1.9);at(1390,470,an);poly([[0,-24],[1700,-240],[1700,240],[0,24]],lgrad(0,0,1500,0,'#8fffe0aa','#8fffe000'));done();for(let i=0;i<3;i++){const q=frac(T*.8+i/3);mo((1-q)*.8,()=>ring(1390+cos(an)*(140+q*900),470+sin(an)*(140+q*900),60+q*150,'#c8fff0',9,an-.75,an+.75))}
  hills(930,mix('#5c2f62','#15304f',nd),{amp:50,seed:9});for(let i=0;i<3;i++){const x=[700,930,250][i],yy=[905,890,915][i];at(x,yy,0,.32-.05*i);chao(-1.9+.5*sin(s.t*1.6+i));done()}
  poly([[-20,1000],[1940,960],[1940,1120],[-20,1120]],mix('#3a1d47','#0f2240',nd));at(1400,960,0,1.55);chao(an);done();grass(1090,mix('#2a1438','#0b1a33',nd),{n:70,h:70});
  // Đom bấm máy đếm tay
  const pr=ny?abs(sin(T*24)):bump(frac(T*2.6),0,.15,.25,.5),gap=ny*.8;at(480,720,.02*sin(T*3)-.03,1);box(-250,-122,500,300,'#0b132a55',44);box(-262,-140,500,300,THEP2,44);box(-262,-140,500,270,THEP,44);box(-232,-116,440,150,MUC,18);const v=String(round(dem)).padStart(4,'0');for(let i=0;i<4;i++){box(-220+i*106,-104,98,126,'#fff6dc',10);box(-220+i*106,-42,98,3,'#d8c8a0');text(-171+i*106,-40,v[i],104,{c:MUC,w:900})}box(230,-10,70,44,THEP2,10);box(284,-64+22*pr,18,60,THEP2,6);box(252,-92+22*pr,84,44,CT2,16);box(252,-92+22*pr,84,20,CT,12);ring(-262,0,44,THEP2,16);for(let i=0;i<5;i++)box(-190+i*56,66,36,30,'#8ea2b4',8);done();
  dom(905,640,1.25,{dir:-1,look:[.7,ny?.4:-.6],lh:[-84,30],rh:[104,-22+22*pr*.8],mood:gap,smile:ny?-.3:.8,open:ny*.5,glow:.8,fly:.6});if(ny)for(let i=0;i<4;i++){const q=frac(T*1.1+i/4);mo(1-q,()=>oval(800+(i-1.5)*60+(i<2?-60:60)*q,540-70*q+110*q*q,7,11,'#a5ecff'))}done();
  vignette(.25)},
'hai-vong'(s){const c=s.at('like two')-.2,m=s.at('After some')-.1,z=inOut((s.t-c+.6)/1.7),sp=smooth((s.t-m)/3.2),k=lerp(2.5,1,z);troi('ngoc',{c:['#173f74','#1c2f68','#121c46'],n:170,dx:T*10});glow(300,260,700,'#c0508a',.35);glow(1500,120,520,'#3bb8c4',.25);
  const X=1130,Y=760,R=600,F=(o=0,r=0,dy=0)=>qd(X,Y+dy,R*1.24+r,.62+o*.22,.5+o,.42),G=(o=0,r=0)=>qd(X,Y,R*1.24+r,2.45+o*.2,-.55+o,.42);const f0=F();const P0=f0(PI*1.12);
  camera(lerp(P0[0]+140,960,z),lerp(P0[1]-60,540,z),k,lerp(-.18,0,z));
  const N=330,ve=tr=>{for(let q=0;q<2;q++)for(let i=0;i<N;i++){const id=i+q*500,o=(rand(id*2.7)-.5)*(.05+1.15*sp),r=(rand(id*4.1)-.5)*(40+120*sp),f=(q?G:F)(o,r),ph=rand(id)*TAU+T*(.2+.018*rand(id*5))*(q?-1:1),p=f(ph);if((p[2]>=0)!==!!tr)continue;const sc=(.2+.24*rand(id*1.3)**2)*lerp(.8,1.45,z)*(tr?1+.35*max(0,p[2]):.7);if(i%3===0)mv(q?[0,4,6,1][i%4]:[2,3,5,6][i%4],p[0],p[1],sc*1.25,T*1.5+id);else{const w=16*sc*(.8+.6*sin(T*3+id)**2);poly([[p[0]-w*1.3,p[1]],[p[0],p[1]-w*1.6],[p[0]+w,p[1]+w*.4]],q?(i%2?'#ffd36b':'#fff1c8'):(i%2?'#ff9a4a':'#ffd9b8'))}}};
  save();fade(.6*(1-sp*.8));vong(F(),CT,26,{truoc:0});vong(G(),VG,26,{truoc:0});done();ve(0);cau(X,Y,R,{b:'ngay',spin:T*.012+.1});save();fade(.3*(1-sp*.8));vong(F(),CT,34,{truoc:1});vong(G(),VG,34,{truoc:1});done();ve(1);done();
  // mảnh lớn lướt sát ống kính ở nhịp đầu
  if(z<1)for(let i=0;i<9;i++){const q=frac(rand(i*3)+s.t*.5);mo((1-z)*1,()=>mv(i*3+1,-300+q*2600,980-q*560+(rand(i+3)-.5)*560,1.3+1.8*rand(i+7),T*1.6+i))}
  vignette(.28)},
'chang-day'(s){const b=s.at('The scene is now')-.1,c=s.at('keeps moving'),e=s.t-c,z=inOut((s.t-b)/1.1);bg('#ff9f7a','#e0607e','#7a3f8c');stars({n:90,a:.8,c:['#fff6dc','#ffd9a6']});glow(960,540,1000,'#ffd98a',.4);for(let i=0;i<4;i++)ring(960,1010,900+i*230,'#ffffff18',50);
  const cr=.6;camera(960,lerp(475,705,z),lerp(1.3,.86,z),lerp(-.05,.03,z));const X=960,Y=880,R=470,tN=s.t<c?s.t:c,ag=-2.35+1.6*tN/c,vo=(tr)=>{for(let i=0;i<150;i++){const inc=rand(i*2.1)*PI,nd=rand(i*3.7)*TAU,f=qd(X,Y,R*(1.2+.3*rand(i*5.3)),inc,nd,.3),p=f(rand(i)*TAU+T*(.5+.25*rand(i+9)));if((p[2]>=0)!==!!tr)continue;const k=smooth(z*1.6-rand(i+4)*.5);if(k>0)mv(i,p[0],p[1],k*(tr?.42+.3*rand(i+7):.3),T*2+i)}};
  vo(0);cau(X,Y,R,{b:'ngay',spin:-T*.09,atmo:'#fff0c8'});
  // dây chắn quấn quanh địa cầu như gói quà
  const quan=clamp(tN/(c*.8)),bung=e>0?outCubic(e/1.1):0;if(!bung)for(let j=0;j<4;j++){const p=clamp(quan*4-j);if(p<=0)continue;const f=qd(X,Y,R*1.02,[1.25,.35,1.9,2.7][j],[.3,-.4,1,.5][j],.3),pts=[];for(let i=0;i<=50;i++){const q=f(PI*.02+i/50*TAU*p);if(q[2]>=-.02)pts.push(q);}const seg2=[];let run=[];for(let i=0;i<=60;i++){const q=f(i/60*TAU*p);if(q[2]>=0)run.push([q[0],q[1]]);else{if(run.length>1)seg2.push(run);run=[]}}if(run.length>1)seg2.push(run);seg2.forEach(r=>bang(r,40,1))}
  else for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=R*(1+bung*(.5+.7*rand(i))),pts=[];for(let j=0;j<=16;j++){const u=j/16-.5;pts.push([X+cos(a)*L+u*360*cos(a+1.4+e*2*(rand(i)-.5))+30*sin(u*9+T*5+i),Y+sin(a)*L+u*360*sin(a+1.4+e*2*(rand(i)-.5))+36*cos(u*8+T*4+i)+90*e*e*.3])}bang(pts,36,1)}
  vo(1);
  const px=X+cos(ag)*(R+92),py=Y+sin(ag)*(R+92);
  if(e<0){if(quan<1||1){const pts=[];for(let i=0;i<=14;i++){const a=ag-.5+i/14*.42;pts.push([X+cos(a)*(R+18+60*(i/14)**2),Y+sin(a)*(R+18+60*(i/14)**2)+0])}bang(pts,34)}mu(X+cos(ag)*(R+88),Y+sin(ag)*(R+88),.98,{rot:ag+PI/2+.12,chan:'chay',look:[z>.3?-.7:.9,z>.3?-.6:0],mood:z*.8,smile:z>.3?-.3:.5,open:z>.3?.45:0,lh:[-110,-60],rh:[104,-90+12*sin(T*18)],holdL:()=>{ring(-20,0,30,CT,24);ring(-20,0,17,KEM,8)}})}
  else mu(px+e*170*cos(ag),py+e*150*sin(ag)-0,1.05,{rot:ag+PI/2+e*2.4,look:[.3,-.7],mood:.9,smile:-.4,open:.7,lh:[-150,-110+30*sin(T*9)],rh:[150,-110-30*sin(T*9)],holdL:()=>{const pts=[];for(let i=0;i<=14;i++)pts.push([-i*17,14*sin(i*.7-T*9)*i/6]);bang(pts,30)}});
  if(e>0&&e<.5){shock(px,py,e,{r:360,c:'#fff6dc',w:30,dur:.5});burst(px,py,e,{r:300,n:18,size:14,dur:.5})}
  done();for(let i=0;i<4;i++){const q=frac(rand(i+2)+T*.34);if(z>.1)mo(z,()=>mv(i*2,-260+q*2500,i%2?160+q*200:1010-q*260,1.5+rand(i),T*2+i))}vignette(.2)},
'tram'(s){const a=s.at('A year later')-.12,b=s.at('too late')-.12;
  if(s.t<a){const w=s.at('too close'),mv0=s.at('moved aside')-.5,q=inOut((s.t-mv0)/1.7),ph=bump(s.t,mv0-.2,mv0+.1,mv0+1.2,mv0+1.6);troi('dem',{c:['#2a7fb0','#1b4f86','#10264f'],n:130,dx:T*12});glow(1650,100,560,'#ffe2a0',.45);vanh({b:'ngay',y:lerp(985,1040,q),spin:T*.015,seed:33});
    tramVT(lerp(1010,1130,q),lerp(500,300,q),lerp(1.05,1.18,s.t/a),-.24+.05*q,ph);
    // mảnh Cosmos: xa → sượt qua chỗ trạm vừa đứng
    const u=clamp((s.t-.1)/(a-.1)),x=lerp(-160,1860,pow(u,2.1)),y=lerp(560,1000,pow(u,1.7)),k=lerp(.5,2.5,u*u);nho(x,y,.2,380*u+120,CT,34*k);at(x,y,T*2.2,k);clip(()=>poly2([[-120,-90],[40,-130],[130,10],[60,120],[-90,80]]),()=>{box(-140,-140,300,300,'#6f8090');box(-140,-20,300,60,'#d8d0b8');for(let i=0;i<6;i++)box(-130+i*48,-120,40,90,i%2?'#1f5da0':'#174a86');box(-140,36,300,12,'#c86a2c')});dot(86,40,10,CT);done();
    const c=bump(s.t,w-.1,w+.1,mv0+.6,mv0+.9);if(c>0){save();fade(c);g.setLineDash([30,22]);g.lineDashOffset=-T*120;line(x+90,y+20,lerp(1800,1950,u),lerp(840,1010,u),'#ff5a3c',9);g.setLineDash([]);const pu=.5+.5*sin(T*12);ring(x,y,120*k*.8+24*pu,'#ff5a3c',10);done()}vignette(.3)}
  else if(s.t<b){const u=(s.t-a)/(b-a);troi('hoang',{c:['#a84a5e','#54336f','#1f1f50'],n:140,dx:-T*30});vanh({b:'hoang',y:800,spin:T*.05,seed:19});tramVT(1330,lerp(330,360,u),lerp(.13,.52,inCubic(u)),.16);lao(-.12,{n:20,a:.3,c:'#ffd9a6'});
    // nhìn từ sau lưng mảnh vỡ thứ hai
    const [sx,sy]=shake(5);at(640+sx+60*u,650+sy-40*u,s.t*.9,3.1);path('M-110-60L-20-118L96-70L124 30L50 104L-64 92L-128 20Z','#4d5f73');path('M-110-60L-20-118L96-70L6-10Z','#93a8b9');path('M6-10L96-70L124 30L50 104Z','#6b7f92');path('M-110-60L6-10L50 104L-64 92L-128 20Z','#d8d0b8');path('M-112-20L16 16L30 50L-122 12Z','#c86a2c');for(let i=0;i<4;i++)dot(-88+i*30,38+i*8,7,MUC);line(96-6,-64,190,-120,THEP2,8);done();vignette(.35)}
  else{const u=s.t-b,L=s.d-b,kc=inOut((s.t-s.at('The crew')+.35)/1.1),w=bump(u,L*.62,L*.7,L*.74,L*.86),x0=1470,y0=400;bg('#26364f','#172338','#0d1524');
    camera(lerp(lerp(560,700,u/L),1010,kc),lerp(790,540,kc),lerp(1.75,1.05+.04*u/L,kc),lerp(-.03,0,kc));
    // vách khoang tròn, bảng điều khiển, cửa sổ tròn
    for(let i=0;i<7;i++)ring(1100,470,520+i*150,i%2?'#1d2c45':'#2c3f5e',74);for(let i=0;i<14;i++){const an=i/14*TAU;line(1100+cos(an)*500,470+sin(an)*500,1100+cos(an)*1500,470+sin(an)*1500,'#131f33',12)}
    box(120,70,560,250,'#31486a',30);box(120,70,560,230,'#3d587f',30);for(let r=0;r<3;r++)for(let i=0;i<8;i++)box(150+i*64,100+r*60,46,36,(i*3+r*5)%7===0?(frac(T*1.2+i*.3)<.5?CT:'#8a4a2a'):(i+r)%4===0?'#6fe0c0':'#22344f',8);
    save();fade(.18+.35*w);poly([[x0-150,y0-160],[x0-150,y0+170],[-200,1300],[-200,560]],hgrad(x0-150,-100,'#cfeaff','#cfeaff00'));done();
    dot(x0,y0,276,'#6b7f98');dot(x0,y0,250,'#3a4c66');for(let i=0;i<14;i++){const an=i/14*TAU;dot(x0+cos(an)*262,y0+sin(an)*262,10,THEP3)}
    clip(()=>g.arc(x0,y0,216,0,TAU),()=>{g.fillStyle=vgrad(y0-216,y0+216,'#0d2450','#1f5b96');g.fillRect(x0-220,y0-220,440,440);for(let i=0;i<30;i++)dot(x0-216+432*rand(i),y0-216+300*rand(i+9),2+2*rand(i),'#fff');vanh({b:'ngay',x:x0,y:y0+90,R:900,spin:T*.02,seed:3});
      const q=(u-L*.62)/(L*.2);if(q>0&&q<1.2){const mx=lerp(x0+320,x0-320,q),my=lerp(y0-150,y0+40,q);nho(mx,my,PI-.28,420,'#fff3c8',9);glow(mx,my,70,'#ffd98a',.9);dot(mx,my,9,'#fff8e0')}});
    ring(x0,y0,216,MUC,14);save();fade(.3);ring(x0,y0,180,'#ffffff',12,-2.6,-1.9);done();
    const lk=kc<.5?[.5*sin(u*2.2),.5]:w>.05?[lerp(1,.2,clamp((u-L*.62)/(L*.3))),-.5]:[.95,-.45];phi(0,330,770,1.12,{look:lk,sang:.35+.6*w});phi(1,1010,850,1.42,{look:[lk[0]*.9,-.8],sang:.35+.6*w});phi(2,660,800,1.24,{look:lk,sang:.35+.6*w,mood:.9});
    for(let i=0;i<3;i++){at([330,660,1010][i],[1010,1050,1120][i]);line(-130,-120,120,120,'#22344f',26);line(130,-120,-120,120,'#22344f',26);box(-32,-30,64,60,CT,10);done()}
    // cây bút chì trôi lơ lửng ở tiền cảnh
    at(1560+20*sin(T*.7),880+24*sin(T*1.1),T*.5,1.5);box(-60,-8,110,16,VG,4);poly([[50,-8],[78,0],[50,8]],KEM);box(-74,-8,18,16,'#ff8a7a',4);done();done();dim(.12*(.5+.5*sin(T*3.2)),'#7a1420');vignette(.5)}}
});
// chảo ra đa: gốc ở chân bệ, miệng chảo hướng theo góc an
function chao(an){box(-120,-60,240,80,'#3f3352',10);poly([[-70,-60],[70,-60],[34,-270],[-34,-270]],'#6a5c86');poly([[14,-60],[70,-60],[34,-270],[8,-270]],'#4a3f66');dot(0,-290,46,'#3f3352');at(0,-300,an);
  poly([[60,-14],[250,-4],[250,4],[60,14]],'#d9cfe6');for(const d of[-1,1])line(96,d*200,250,0,'#b9acd0',9);path('M100-236C-40-150-40 150 100 236C70 120 70-120 100-236Z','#f3ecf7');path('M100-236C-40-150-40 150 100 236C40 130-4 60-4 0Z','#b2a3c9');oval(96,0,24,234,'#d5cae4');oval(100,0,17,212,'#8d7bab');box(238,-20,44,40,CT,10);dot(282,0,11,VG);done()}
function speedy(x,y,n){for(let i=0;i<n;i++)box(x-60-110*rand(i+floor(T*12)),y+i*22-20,60+110*rand(i+floor(T*12)),7,'#fffaf0',3)}
