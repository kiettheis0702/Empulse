// VIDEO 5 — Đi trước một bước, bản nền đen. Mũ cam = người đi trước, mũ xanh = "bạn"; tới lúc "bắt đầu" mũ xanh đổi thành cam.
const ZF=E('L14')+.25,END=ZF+2.2;
const ticks=(s,n=22)=>{for(let i=-2;i<n;i++){const x=i*150-s%150;if(x>-90&&x<1150)ln(x,GY+34,x+64,GY+34,{w:5,c:DIM})}};

// 1 ─ Cùng vạch xuất phát, một người đã bước
{const c=A('L01','có'),d=A('L01','đã'),r=A('L01','rồi');
shot(0,'cut',()=>{
  cam(lp(500,540,K(d,1)),960,lp(1.1,1,K(d,1)));glow(560,1000,560,WARM,.4);ground();ln(590,GY+8,590,GY+60,{w:10,c:OR});
  const k=K(d-.05,1.15,eio),x=lp(490,790,k),mv=T>d-.05&&k<.99;
  if(k>.4)arrow(612,GY+42,lp(560,800,k),GY+42,{c:OR,w:8});
  fig({x:236,y:GY,s:1.04,who:'b',pack:true,e:T<d+.3?'smile':'wow',look:[T<d?.2:.8,0],hands:[[-36,160],[36,160]]});
  const F=fig({x,y:GY,s:1.04,who:'10',pack:true,e:'smile',look:[.6,-.1],...(mv?gait(T*8,60,34):{}),lean:mv?.06:.02});
  tag('BẠN',236,612,BL,pop(T<r-1?.15:.15,.35),50);tag('2K10',F.hd[0],612,OR,pop(.25,.35),50);
});sf(.02,'soft-hit-heavy',.3);sf(d,'whoosh-fast',.25);sf(d+.35,'wood-hit-medium',.3);sf(d+.8,'wood-hit-medium',.3)}

// 2 ─ Bạn: nằm võng, lớp 12 còn xa
{const a=A('L02'),b=A('L02','chuyện');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const sw=Math.sin(T*1.5)*10;
  for(const x of[170,810]){ln(x,GY,x,740,{w:14});for(const[p,q,r]of[[-50,30,58],[46,20,62],[0,-44,70]])circ(x+p*.9,700+q-30,r,{w:6,c:DIM})}
  const F=()=>fig({x:500,hip:[500+sw,1075],s:.98,who:'b',e:T<b?'chill':'smile',lean:-1.12,nod:.25,look:[.5,-.3],feet:[{w:[694+sw,1010]},{w:[706+sw,1034]}],hands:[{w:[285+sw,935]},{w:[330+sw,1040]}],el:[-1,1],over:false});
  F();cur([[176,850],[300+sw,1030],[500+sw,1118],[690+sw,1050],[804,850]],{c:BL,w:16});
  const k=pop(A('L02','kỳ')-.05,.45);if(k>0){at(530,600,k,0,()=>{box(-170,-70,340,140,62,{w:7});tx(T<b?'THI ĐẠI HỌC':'LỚP 12',0,2,T<b?50:60,{c:BL})});circ(420,712,15*k,{w:6});circ(396,762,9*k,{w:5})}
});sf(b,'pop-message',.3)}

// 3 ─ Người khác: đã đọc biển chỉ đường
{const a=A('L03'),R=[[A('L03','ngành'),'NGÀNH HỌC',1],[A('L03','trường'),'TRƯỜNG MỤC TIÊU',-1],[A('L03','kỳ'),'KỲ THI ĐGNL',1]];
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();glow(660,760,420,WARM,.4);ln(670,GY,670,500,{w:13,p:K(a-.1,.6)});
  const n=R.filter(r=>T>r[0]).length;R.forEach(([t,s,d],i)=>{const k=pop(t-.05,.45);if(k>0)at(670,590+i*158,k,0,()=>{const w=218;poly(d>0?[[-w,-54],[w-10,-54],[w+36,0],[w-10,54],[-w,54]]:[[-w+10,-54],[w,-54],[w,54],[-w+10,54],[-w-36,0]],{fill:i===2?OR:BG,c:i===2?INK:OR,w:8});tx(s,0,2,50,{c:i===2?D1:INK})})});
  const x=kf([[a-.3,60],[a+.9,232]]),mv=T<a+.85;
  const F=fig({x,y:GY,s:1.04,who:'10',pack:true,e:n>2?'happy':'smile',look:[.7,[-.3,-.7,-.4,-.1][n]],...(mv?gait(T*8.5,58,34):{}),hands:[{w:[x+44,1010]},{w:[x+122,1002]}],over:true});
  at(x+84,990,1,-.04,()=>{box(-62,-50,124,92,6,{w:6});cur([[-44,20],[-10,-14],[14,10],[44,-26]],{c:OR,w:6})});
});R.forEach(r=>sf(r[0],'wood-hit-medium',.28))}

// 4 ─ Bạn: chỉ cần nhảy qua kỳ thi HKI
{const a=A('L04'),j=A('L04','vượt'),l=A('L04','kỳ',1),e=E('L04');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();
  ln(400,GY,400,1040,{w:9});ln(620,GY,620,1040,{w:9});box(362,1000,296,96,8,{fill:BL,w:8});tx('THI CUỐI HKI',510,1050,50,{c:D1});
  const t1=j+.75,x=kf([[a-.3,20],[j,270,lin],[t1,770,lin],[t1+.1,776]]),u=cl((T-j)/(t1-j)),up=Math.sin(u*Math.PI)*330,run_=T<j,air=u>0&&u<1,sq=Math.exp(-Math.max(0,T-t1)*5)*(T>t1?1:0);
  fig({x,y:GY-up,s:.84,who:'b',pack:true,e:run_?'smile':air?'grit':'chill',look:[.6,0],cr:sq*36,...(run_?run(T*11,84,60):{}),...(air?{feet:[[-66,-46],[60,-60]],hands:[[-90,-60],[96,-70]],lean:.12}:{}),...(T>t1+.35?{hands:[{w:[x-74,GY-560]},{w:[x+76,GY-560]}],el:[-1,1]}:{})});
  dust(776,GY,t1,6,1);
});sf(j,'whoosh-fast',.25);sf(j+.75,'thud-dull',.35)}

// 5 ─ Người khác: biến kỳ thi thành bậc nền
{const a=A('L05'),B=[[a-.2,['THI CUỐI HKI'],620,BL2],[A('L05','hệ'),['KIẾN THỨC'],490,OR2],[A('L05','nền'),['NỀN TẢNG'],370,OR]];
shot(a-.25,'fade',()=>{
  cam(540,960,1);if(T>B[2][0])glow(490,760,560,WARM,.7*K(B[2][0],.7));ground();let h=0;
  B.forEach(([t,L,w,c],i)=>{if(T<t)return;const k=K(t,.55,back);box(490-w/2,GY-h-112*k,w,112*k,8,{fill:c,w:9});if(k>.6)tx(L[0],490,GY-h-56*k+2,60,{c:i===2?D1:WH});h+=112*k});
  const top=T>B[2][0]+.3,near=B.some(([t])=>T>t&&T<t+.4);
  fig({x:490,y:GY-h,s:.8,who:'10',pack:true,e:top?'happy':'smile',look:[.4,-.2],cr:near?16:0,hands:top?[[-126,-90],[126,-94]]:[[-60,100],[70,96]],el:top?[-1,1]:null});
});sf(B[1][0]+.1,'wood-hit-medium',.4);sf(B[2][0]+.1,'soft-hit-heavy',.45)}

// 6 ─ Khoảng cách: lúc đầu gần như ngang nhau, rồi máy lùi ra
{const a=A('L06'),s6=A('L07','sáu'),y1=A('L07','một'),kc=A('L07','khoảng'),e=E('L07');
shot(a-.25,'fade',()=>{
  const gap=kf([[a,170],[s6-.3,200,lin],[kc,520],[e,1010]]),z=kf([[a,1.12],[s6-.3,1.08],[kc,.84],[e,.6]]),mid=300+gap/2;
  cam(mid+40/z,GY-330/z,z);ground({x0:-900,x1:2300,w:7/z});
  const s=(T-a)*150;for(let i=-10;i<18;i++){const x=i*150-s%150;ln(x,GY+34/z,x+64,GY+34/z,{w:5/z,c:DIM})}
  const w=9.5/Math.sqrt(z);
  const Fb=fig({x:300,y:GY,s:1.02,w,who:'b',pack:true,...gait(T*5.4,48,28),e:T<kc?'smile':'worry',look:[.7,0]});
  const Fo=fig({x:300+gap,y:GY,s:1.02,w,who:'10',pack:true,...gait(T*7.4,62,34),e:'smile',look:[.6,-.1],lean:.05});
  if(T>s6-.2){const y=GY+88/z,k=K(s6-.2,.5),q=T<y1?'6 THÁNG':'1 NĂM';ln(300,y,300+gap,y,{c:OR,w:9/z,p:k});for(const x of[300,300+gap])ln(x,y-20/z,x,y+20/z,{c:OR,w:9/z,p:k});
    at(mid,y+4/z,(T<y1?pop(s6,.4):1+.25*Math.exp(-(T-y1)*6))/z,0,()=>tag(q,0,0,OR,1,54,{r:0}))}
});sf(s6,'pop-organic',.3);sf(y1,'pop-organic',.3);sf(kc,'whoosh-swish-large',.2)}

// 7 ─ Cánh cửa lớp 12
{const a=A('L08'),b=A('L08','một');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();glow(690,1020,360,'#FFB95C',.35);door(590,GY,210,520,'LỚP 12',{open:K(a+.1,.6),in:'#FFD9A0',light:'#FFC56B',tw:250,z:58,sc:OR2});
  const x=kf([[a-.3,330],[b,560,lin]]),o=1-cl((T-(b-.35))/.3);al(o,()=>fig({x,y:GY,s:.9,who:'10',pack:true,...gait(T*8,56,34),e:'smile',look:[.6,-.1]}));
  fig({x:kf([[a-.3,60],[b,210,lin]]),y:GY,s:.9,who:'b',pack:true,...gait(T*6,50,30),e:'flat',look:[.7,-.1]});
});sf(a+.15,'cloth-swoosh',.3)}

// 8 ─ Chia đôi: người luyện đề, người vá nền
{const a=A('L08','một'),b=A('L08','trong'),q=['dành','củng','kiến','nền'].map(w=>A('L08',w)),l=A('L08','luyện');
shot(a-.2,'fade',()=>{
  cam(540,960,1);
  at(150,850,.74,0,()=>{g.translate(0,-GY);ground({x0:-40,x1:960});ghe();desk(372,1052,440);pile(720,1052,Math.round(kf([[a,2],[E('L08'),13,lin]])),130,{c:OR});
    const r=T*12,s=[498+Math.cos(r)*10,1034+Math.sin(r*1.4)*4];ln(450,1046,570,1046,{w:9});fig({...ngoi,who:'10',e:'smile',lean:.28,nod:.14,look:[.5,.5],hands:[{w:[430,1040]},{w:s}]});ln(s[0]-3,s[1],s[0]+22,s[1]-50,{c:OR,w:9})});
  tag('LUYỆN ĐỀ',588,768,OR,pop(l,.4),42,{r:0});
  const k=K(b-.1,.6);if(k<=0)return;al(k,()=>at(150,GY,.74,0,()=>{g.translate(0,-GY);ground({x0:-40,x1:960});
    q.forEach((t,i)=>{const u=K(t,.4,eo);if(u>0)box(440+(i%2)*196+(i>1?0:0),GY-78*((i>>1)+1)-(1-u)*150,188,70,6,{fill:BL2,w:8,p:1})});
    const c=q.reduce((s,t)=>s+(T>t&&T<t+.45?Math.sin((T-t)/.45*Math.PI):0),0);
    fig({x:270,y:GY,s:.98,who:'b',e:'worry',sweat:true,cr:50+c*20,lean:.38,nod:.1,look:[.6,.5],hands:[{w:[420,1110+c*34]},{w:[470,1096+c*40]}],over:true})}));
  tag('CỦNG CỐ NỀN',750,980,BL,pop(q[1],.4),50);
});sf(l,'pop-organic',.3);q.forEach(t=>sf(t+.25,'wood-hit-medium',.25))}

// 9 ─ Một người có đích rõ ràng
{const a=A('L09'),m=a+.35;
shot(a-.25,'fade',()=>{
  cam(540,960,1);glow(740,700,420,WARM,.6*K(m,.6));poly(crv([[430,GY],[560,1120],[690,870],[760,820],[830,870],[960,1130],[1130,GY]]),{w:9});ground();
  flag(752,826,lp(30,290,K(m-.1,.6,eo)),'MỤC TIÊU',{k:cl(K(m-.1,.7)*2-1),w:-230,fh:90,z:46});
  const P=crv([[340,GY-6],[520,GY-30],[600,1130],[670,960],[748,830]]);const n=16,k=K(m,.8)*n;for(let i=0;i<n;i++)if(i<k){const p=P[Math.floor(i/n*P.length)];circ(p[0],p[1],7,{fill:OR,c:OR,w:3})}
  fig({x:236,y:GY,s:1.0,who:'10',pack:true,e:'happy',look:[.8,-.4],lean:.03,hands:[[-36,160],[98,-22]]});
});sf(m,'cloth-swoosh',.35)}

// 10 ─ Người kia đứng giữa ngã ba
{const a=A('L09','người',2),R=[[A('L09','thi'),'THI GÌ?',236,600,-.05],[A('L09','học'),'HỌC GÌ?',752,600,.05],[A('L09','trường'),'TRƯỜNG NÀO?',736,860,-.03]];
shot(a-.2,'fade',()=>{
  cam(540,960,1);ground();const n=R.filter(r=>T>r[0]).length;
  R.forEach(([t,s,x,y,r])=>{const k=pop(t-.05,.45);if(k>0)at(x,y,k,r,()=>{const w=s.length*15+46;box(-w,-58,w*2,116,14,{w:8,c:BL});tx(s,0,2,62,{c:BL})})});
  fig({x:440,y:GY,s:1.02,who:'b',pack:true,e:n?'worry':'flat',sweat:n>1,look:[[0,-.7,.7,.8][n],n<3?-.5:0],hands:[mix([-36,160],[-16,-150],K(R[0][0]-.3,.4)),[40,150]]});
});R.forEach(r=>sf(r[0],'question-curious',.16))}

// 11 ─ Không phải để thêm áp lực
{const a=A('L10'),b=A('L10','áp'),x=A('L10','áp')+.62;
shot(a-.25,'fade',()=>{
  cam(540,960+kick(b+.35,30,9)*6,1);ground();const u=cl((T-b+.1)/.45);if(T>b-.1){al((T-b+.1)/.14,()=>bag(660,lp(625,GY-118,ei(u)),1.0,0));dust(660,GY,b+.35,6,1.2)}
  xmark(660,GY-120,130,x);
  fig({x:262,y:GY,s:1.06,who:'10',pack:true,e:T<b?'smile':T<x?'flat':'smirk',look:[.8,T<b?-.2:.2],hands:T>x?[[-84,96],[84,96]]:[[-36,160],[40,156]]});
});sf(b+.35,'thud-dull',.45);sf(x,'error-buzzer-clean',.16)}

// 12 ─ Thêm thời gian, thêm cửa để chọn
{const a=A('L11'),b=A('L11','thời'),D=[A('L11','chuẩn'),A('L11','nhiều'),A('L11','hội')];
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const n=D.filter(t=>T>t).length;clock(250,600,84,{fill:OR,c:D1,h:3+(T-a)*.5,w:9});tag('+ THỜI GIAN',560,600,OR,pop(b,.45),58,{r:0});
  D.forEach((t,i)=>{const x=404+i*180,o=K(t,.6);if(o>0)glow(x+70,GY-190,240,'#FFB95C',.35*o);door(x,GY,142,390,'',{open:o,in:'#FFD9A0',light:'#FFC56B'})});
  fig({x:226,y:GY,s:.84,who:'10',pack:true,e:n>1?'happy':'smile',look:[.8,-.1],hands:n>2?[[-126,-90],[126,-94]]:[[-36,160],[66,40]],el:n>2?[-1,1]:null});
});sf(b,'pop-organic',.3);D.forEach((t,i)=>sf(t,'pluck-soft',.4+.05*i))}

// 13 ─ Bạn vẫn còn thời gian
{const a=A('L12'),b=A('L12','thời'),c=A('L12','lợi');
shot(a-.25,'fade',()=>{
  cam(540,960,1);const k=K(b-.5,1,eo),y=lp(1450,800,k);glow(640,850,640,WARM,.9*k);rays(640,y,218,lp(218,280,K(c-.2,.7,eo)),18,{r:T*.12,w:8});clock(640,y,190,{fill:OR,c:D1,h:9+(T-a)*.5,w:11});under();ground();
  fig({x:236,y:GY,s:1.04,who:'b',pack:true,e:T<b?'flat':T<c?'wow':'smile',look:[.8,-.4],lean:.03,hands:[[-36,160],T>c?[60,60]:[40,150]]});
});sf(b-.3,'reveal-zen',.3)}

// 14 ─ Bước qua vạch BẮT ĐẦU: mũ xanh thành cam
{const a=A('L13'),c=A('L13','có'),h=A('L13','đầu');
shot(a-.25,'fade',()=>{
  const on=T>h+.12;cam(540,960,lp(1,1.06,K(a,2.4,lin)));glow(540,1000,620,WARM,on?.9*K(h+.1,.5):0);ground();ln(500,GY-4,500,GY+84,{w:12,c:OR});tag('BẮT ĐẦU',620,GY+62,OR,1,54,{r:0});
  const L=K(c,.45),S=K(h-.12,.32),x=lp(380,600,S),w=1-S;
  fig({x,y:GY,s:1.08,who:on?'10':'b',pack:true,e:on?'happy':T<c?'flat':'grit',look:[.6,on?-.2:.4],lean:.05*L*w,feet:S>=1?[[-30,0],[30,0]]:[[-30-S*120*w,0],[lp(30,84,L)*w+30*S,-70*L*w]],hands:on?[[-126,-92],[126,-96]]:[[-50,140],[50,130]],el:on?[-1,1]:null});
  if(on)for(const[p,q,r]of[[-190,640,20],[190,620,24],[230,860,16]])spark(x+p,q,r*pop(h+.2,.4));
});sf(h+.1,'soft-hit-heavy',.45);sf(h+.15,'shimmer-aha',.25)}

// 15 ─ Follow
follow(A('L14')-.25,'fade',A('L14','chiu')+.1);

// 16 ─ Cùng xây nền, chinh phục V-ACT 2028
{const a=A('L14','để'),S=[[A('L14','cùng'),'NỀN TẢNG'],[A('L14','nền'),'KIẾN THỨC'],[A('L14','chinh'),'LUYỆN ĐỀ']],v=A('L14','vi')-.1,n=A('L14','ngay');
shot(a-.2,'fade',()=>{
  cam(540,960,1);glow(490,800,680,WARM,.8*K(v-.2,.8));ground();const top=podium(S,v,'V-ACT 2028',{fx:640,w:256}),up=T>v+.3;
  fig({x:370,y:top,s:.66,who:'10',pack:true,e:up?'happy':'smile',look:[.4,-.2],hands:up?[[-120,-88],[60,120]]:[[-36,150],[36,150]],el:[-1,0]});
  fig({x:540,y:top,s:.66,who:'10',pack:true,e:up?'happy':'smile',look:[.4,-.2],seed:1,hands:up?[[-40,140],{w:[640,top-190]}]:[[-36,150],[36,150]]});
  if(T>n)tag('TỪ LỚP 11',CX,1346,BL,pop(n,.4)*(1-K(ZF+.2,.25)),50,{r:0});if(T>ZF+.4)handle(ZF+.45);
});S.forEach(([t])=>sf(t+.1,'wood-hit-medium',.35));sf(v+.1,'reveal-zen',.35)}
sf(ZF+.45,'shimmer-aha',.3);

const CUE=cues([[0,'Cùng là *2K10,*|mà có người'],[A('L01','đã'),'đã *đi trước*|_bạn_ rồi.'],
[A('L02'),'Trong khi _bạn_|vẫn nghĩ'],[A('L02','kỳ'),'_kỳ thi đại học_|là chuyện của'],[A('L02','năm'),'_năm lớp 12,_'],
[A('L03'),'có những bạn *2K10*|đã bắt đầu tìm hiểu'],[A('L03','ngành'),'*ngành học,*|*trường mục tiêu*'],[A('L03','và'),'và các|*kỳ thi ĐGNL.*'],
[A('L04'),'Trong khi _bạn_|chỉ học để _vượt qua_'],[A('L04','kỳ'),'_kỳ thi cuối HKI,_'],
[A('L05'),'có những bạn đang|*tận dụng* kỳ thi này'],[A('L05','để'),'để *hệ thống*|*kiến thức*'],[A('L05','và'),'và xây dựng|*nền tảng lâu dài.*'],
[A('L06'),'Sự khác biệt ấy|có thể _chưa thể hiện_'],[A('L06','rõ'),'_rõ_ ngay bây giờ,'],
[A('L07'),'nhưng sau *6 tháng*|hay *một năm,*'],[A('L07','khoảng'),'*khoảng cách*|hoàn toàn có thể'],[A('L07','trở'),'trở nên *đáng kể.*'],
[A('L08'),'Khi bước vào|*lớp 12,*'],[A('L08','một'),'một người có thể|*bắt đầu luyện đề,*'],[A('L08','trong'),'trong khi _người còn lại_|vẫn phải dành thời gian'],[A('L08','củng'),'_củng cố_|_kiến thức nền._'],
[A('L09'),'Một người đã có|*mục tiêu rõ ràng,*'],[A('L09','người',2),'_người còn lại_|mới bắt đầu tìm hiểu'],[A('L09','mình'),'mình nên _thi gì,_|_học gì_'],[A('L09','và'),'và chọn|_trường nào._'],
[A('L10'),'*Xuất phát sớm*|không phải'],[A('L10','để'),'để tạo thêm _áp lực_|cho bản thân,'],
[A('L11'),'mà để có thêm|*thời gian chuẩn bị*'],[A('L11','và'),'và *nhiều cơ hội*|*lựa chọn* hơn.'],
[A('L12'),'*2K10* vẫn còn|*thời gian*'],[A('L12','để'),'để *tạo lợi thế*|cho chính mình.'],
[A('L13'),'Quan trọng là|các bạn'],[A('L13','có'),'*có bắt đầu*|hay không!'],
[A('L14'),'Follow *2K10*|*Vừa học vừa chill*'],[A('L14','để'),'để *cùng xây nền*|và *chinh phục*'],[A('L14','vi'),'*V-ACT 2028*'],[A('L14','ngay'),'*ngay từ*|*lớp 11* nhé!'],[E('L14')+.15,'']]);
