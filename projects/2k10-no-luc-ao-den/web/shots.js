// VIDEO 4 — Nỗ lực ảo, bản nền đen: mỗi cảnh một ý, chuyển cảnh mờ chồng, ít vật thể.
const ZF=E('L12')+.25,END=ZF+2.2;

// 1 ─ Vào tai này, ra tai kia: 5 tiếng học, 20 phút vào đầu
{const b=A('L01','mà'),h=A('L01','hai'),n=A('L01','nỗ');
shot(0,'cut',()=>{
  cam(540,960+kick(n+.05,30,8)*6,lp(1,1.04,K(0,n+1,lin)));glow(540,900,560,WARM,.4);
  const S=['TOÁN','VĂN','ANH','LÝ','HOÁ','SỬ'];
  for(let i=-3;i<9;i++){const u=(T-i*.62)/2.3;if(u<=0||u>=1||i*.62+1.1>n)continue;const x=lp(-90,1170,u),y=900+Math.sin(u*Math.PI*2)*-14;if(x>330&&x<750)continue;
    paper(x,y,104,128,Math.sin(i*2+T*1.2)*.14,S[(i+12)%6],{z:38,n:2,w:6,ty:-24})}
  fig({x:540,hip:[540,1660],y:1900,s:3.05,who:'10',e:T<b?'smile':T<n?'flat':'worry',look:[T<h?0:.05,T<h?0:.75],hands:[{w:[430,1790]},{w:[650,1790]}],feet:[{w:[470,2380]},{w:[610,2380]}],sweat:T>n});
  for(const d of[-1,1])arc(540+d*204,905,22,40,d<0?Math.PI*.55:-Math.PI*.45,d<0?Math.PI*1.45:Math.PI*.45,{w:14});
  // thanh "vào đầu": 20 phút / 5 tiếng
  const k=K(.1,.7);box(170,1190,640*k+4,74,16,{w:8});
  if(k>.9)tx('5 TIẾNG',700,1229,48,{});
  const q=K(h,.6);if(q>0){box(174,1194,43*q+4,66,12,{fill:OR,w:0});tag('20 PHÚT',250,1330,OR,pop(h+.25,.4),54,{r:0});ln(196,1262,196,1296,{c:OR,w:7,p:K(h+.2,.2)})}
});sf(.02,'soft-hit-heavy',.35);sf(h+.2,'pop-organic',.45);sf(n+.05,'thud-dull',.5)}

// 2 ─ Năm tiếng ở bàn, tập trung được bao lâu?
{const a=A('L02'),five=A('L02','năm'),b=A('L02','nhưng'),c=A('L02','tập'),d=A('L02','bao');
shot(a-.25,'fade',()=>{
  cam(540,960,lp(1.05,1,K(a,2.2)));ground();
  clock(610,650,98,{h:kf([[five,1],[b-.1,6]])});tag('5 TIẾNG',806,650,OR,pop(five+.2,.4),50);
  ghe();desk(372,1052,440);pile(716,1052,5,130,{c:BL2});paper(520,1050,0,0,0,'');
  const ph=K(b,.5),q=T*9,scr=[498+Math.cos(q)*10,1034+Math.sin(q*1.4)*4];
  if(ph<.5)ln(450,1046,590,1046,{w:9});else glow(470,950,230,BL,.32*ph);
  fig({...ngoi,who:'10',e:ph<.5?'smile':'chill',lean:.3-.06*ph,nod:.16+.1*ph,look:[.5,.5],hands:[{w:mix([430,1040],[440,985],ph)},{w:mix(scr,[472,975],ph)}]});
  if(ph<.5)ln(scr[0]-3,scr[1],scr[0]+22,scr[1]-50,{c:OR,w:9});else at(474,946,1,.25,()=>{box(-26,-46,52,92,10,{fill:BL,w:6})});
  const k=K(c-.15,.5);if(k>0){tx('TẬP TRUNG',700,822,44,{c:OR,a:k});box(530,856,340,48,12,{w:6,p:k});box(533,859,24*K(c+.2,.4)+2,42,8,{w:0,fill:OR});word('?',710,881,54,pop(d,.4),{c:OR})}
});sf(five+.1,'clock-countdown-3s',.16);sf(b+.1,'pop-message',.35);sf(d,'question-curious',.25)}

// 3 ─ Lưu cả chồng, chưa mở trang nào
{const a=A('L03'),b=A('L03','nhưng'),c=A('L03','chưa');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();
  pile(650,GY,26,230,{t0:a+.05,dt:(b-a-.35)/26,c:BL2});tag('ĐỌC SAU',650,706,OR,pop(b-.25,.4),52);
  const tap=T<b-.2,k=K(b,.5);
  const F=fig({x:262,y:GY,s:1.06,who:'10',pack:true,e:T<c?'smile':'chill',look:[.5,T<c?.3:0],nod:.08,lean:.02,hands:[[-36,160],mix([62,96+(tap?Math.abs(Math.sin(T*5))*8:0)],[62,110],k)]});
  at(F.hands[1][0]+10,F.hands[1][1]-34,1,.12,()=>{box(-32,-56,64,112,12,{fill:'#1C1A1B',w:6});tx('LƯU',0,0,36,{c:OR})});
  if(T>c-.1){const u=K(c-.1,1.1),x=812,y=lp(770,985,u);cur([[765,760],[800,790],[x,770]],{w:3,c:DIM});ln(x,765,x,y,{w:3,c:DIM});for(const s of[-1,1])for(let i=0;i<3;i++)cur([[x,y+18],[x+s*24,y+2+i*14],[x+s*34,y+22+i*16]],{w:4});circ(x,y+18,17,{fill:INK,w:4})}
});sf(a+.1,'book-flip-1',.4);sf(a+.8,'book-flip-2',.35);sf(b-.2,'pop-organic',.35)}

// 4 ─ Thời khoá biểu kín, làm được hai ô
{const a=A('L04'),f=A('L04','tuần'),b=A('L04','nhưng'),c=A('L04','chẳng');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const D=['T2','T3','T4','T5','T6','T7','CN'],M=['TOÁN','VĂN','ANH','LÝ','HOÁ','SỬ','SINH'],x0=128,cw=106,rh=92,y0=510;
  D.forEach((d,i)=>tx(d,x0+cw*(i+.5),y0,38,{c:DIM}));
  for(let r=0;r<3;r++)for(let i=0;i<7;i++){const id=r*7+i,t=a+.1+id*(f-a)/21,k=pop(t,.3),x=x0+cw*(i+.5),y=y0+78+r*rh,done=id===0||id===9,off=K(c+.04*i,.5);
    box(x-46,y-38,92,76,8,{w:3,c:DIM});if(k<=0)continue;
    if(done){at(x,y,k,0,()=>{box(-46,-38,92,76,8,{fill:off>.4?GR:OR,w:6});off>.4?tick_(0,0,20,K(c+.2,.35),D1):tx(M[id%7],0,2,32,{c:D1})})}
    else al(1-off*.82,()=>at(x,y,k,0,()=>{box(-46,-38,92,76,8,{fill:off>.5?BG:OR,w:6});tx(M[(i+r*3)%7],0,2,32,{c:off>.5?INK:D1})}))}
  const s=K(c,.5);fig({x:490,y:GY,s:.78,who:'10',e:T<b?'happy':T<c+.3?'flat':'worry',sweat:T>c+.5,look:[0,-.6*(1-s*.4)],hands:[mix([-60,-70],[-74,70],s),mix([60,-74],[74,70],s)],el:s>.6?[-1,1]:null});
});sf(a+.1,'typing-burst',.2);sf(c+.2,'soft-hit-heavy',.35)}

// 5 ─ Xem video: hiểu rồi! ; 6 ─ tự làm: trống trơn
const giay=()=>{ghe()};
{const a=A('L05'),b=A('L05','cảm'),c=A('L05','hiểu');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();ln(690,976,690,GY,{w:9});ln(620,GY-2,760,GY-2,{w:9});
  glow(690,800,380,BL2,.5);box(456,628,468,346,22,{w:9,fill:'#17222E'});
  fig({x:560,y:930,s:.42,w:12,e:'smile',look:[.4,0],hands:[[-30,160],[86,-20+Math.sin(T*3)*22]]});
  box(650,680,236,170,8,{w:6});tx('x² + 2x = 0',768,732,40,{c:BL,a:K(a+.2,.4)});ln(690,790,840,790,{w:5,c:DIM,p:K(a+1,.8)});
  const p=kf([[a,.1],[E('L05'),.95,lin]]);ln(484,950,896,950,{w:6,c:DIM});ln(484,950,lp(484,896,p),950,{w:7,c:OR});circ(lp(484,896,p),950,9,{fill:OR,c:OR,w:3});
  ghe();fig({...ngoi,x:240,hip:[250,1086],s:1.0,who:'10',e:T>c?'happy':'smile',look:[.7,-.1],lean:-.06,nod:.02,feet:[{w:[330,GY]},{w:[372,GY]}],over:false,hands:T>c?[[-30,150],{w:[384,900]}]:[{w:[330,1070]},{w:[350,1072]}],bow:0});
  bubble(262,592,300,96,'HIỂU RỒI!',{k:pop(c,.4),z:54,c:OR});
});sf(c,'success-studio',.22)}
{const a=A('L06'),t=[A('L06','chẳng'),A('L06','được'),A('L06','nào')];
shot(a-.2,'fade',()=>{
  cam(540,960,1);ground();box(430,540,480,700,12,{w:8});tx('TỰ LÀM',670,592,52,{c:BL});
  for(let i=0;i<3;i++){const y=700+i*184;tx('Câu '+(i+1),520,y,50,{});ln(470,y+62,870,y+62,{w:4,c:DIM});word('?',790,y+6,110,pop(t[i],.4),{c:RED})}
  const s=K(t[0],.4),F=fig({x:236,y:GY,s:1.06,who:'10',e:T<t[0]?'flat':'worry',sweat:T>t[1],look:[.8,-.1],lean:.05,hands:[T>t[0]?mix([-40,150],[-14,-150],s):[-40,150],[78,40+Math.sin(T*4)*6]]});
  ln(F.hands[1][0]-6,F.hands[1][1]+16,F.hands[1][0]+34,F.hands[1][1]-44,{c:OR,w:10});
});t.forEach(q=>sf(q,'wood-hit-medium',.28))}

// 7 ─ Những tình huống trên
{const a=A('L07'),q=[a+.1,A('L07','bản'),A('L07','những'),A('L07','huống')],m=A('L07','rất');
const IC=[()=>clock(0,0,58,{h:5}),()=>{pile(0,66,6,120,{c:BL2})},()=>{for(let r=0;r<3;r++)for(let i=0;i<4;i++)box(-84+i*43,-62+r*43,36,36,5,{w:4,fill:(r*4+i)%6===0?GR:BG})},()=>{box(-86,-58,172,116,14,{w:6,fill:'#17222E'});poly([[-20,-30],[34,0],[-20,30]],{fill:BL,c:BL,w:5})}];
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();IC.forEach((f,i)=>{const x=330+(i%2)*320,y=570+(i>>1)*228,k=pop(q[i],.4);if(k>0)at(x,y,k,0,()=>{box(-140,-100,280,200,14,{w:7,c:OR});f()})});
  const s=K(m,.4);fig({x:490,y:GY,s:.62,who:'10',pack:true,e:T<m?'flat':'wow',look:[0,-.7+.6*s],hands:[[-36,160],mix([36,160],[26,40],s)]});
});q.forEach(t=>sf(t,'pop-hand',.25))}

// 8 ─ Rơi vào quả bong bóng "ảo"
const bong=(x,y,r,k=1)=>{glow(x,y,r*1.5,BL2,.5*k);circ(x,y,r,{fill:'#16212D',c:BL,w:8});arc(x,y,r*.8,r*.8,-2.75,-2.1,{w:9,c:WH,a:.8});arc(x,y,r*.8,r*.8,-1.95,-1.8,{w:9,c:WH,a:.8})};
{const a=A('L07','rơi'),b=A('L07','nỗ'),e=E('L07');
shot(a-.3,'fade',()=>{
  cam(540,960,1);ground();const y=880+Math.sin(T*1.6)*16,f=K(a-.1,.9,eo),sq=1+kick(a+.6,14,4)*.02;
  at(490,y,[sq,2-sq],0,()=>bong(0,0,310));
  al(f*2,()=>fig({x:490,y:lp(y+110,y+236,f),s:.84,who:'10',pack:true,e:T<b?'smile':'chill',look:[.2,0],hands:[[-120,-10+Math.sin(T*2)*14],[120,-10+Math.cos(T*2)*14]],feet:[[-40,-6],[36,4+Math.sin(T*2)*6]],lean:Math.sin(T*1.6)*.05}));
});sf(a,'whoosh-swish-large',.2);sf(b,'soft-hit-heavy',.4)}

// 9 ─ Chăm thật: chạy hết sức trong vòng quay
{const a=A('L08'),c=A('L08','chăm');
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const X=490,Y=930,R=336,ph=T*7;
  for(const d of[-1,1])ln(X,Y,X+d*250,GY,{w:9,c:DIM});circ(X,Y,R,{w:11,fill:BG});circ(X,Y,R-34,{w:5,c:DIM,fill:null});
  for(let i=0;i<16;i++){const q=i/16*TAU-ph*.2;ln(X+Math.cos(q)*(R-32),Y+Math.sin(q)*(R-32),X+Math.cos(q)*(R-4),Y+Math.sin(q)*(R-4),{w:6,c:DIM})}
  fig({x:X-10,y:Y+R-46,s:.92,who:'10',pack:true,...run(ph,88,64),e:T<c?'grit':'grit',sweat:true,look:[.6,0]});
});sf(a,'clock-countdown-3s',.12)}

// 10 ─ Giờ học tăng, năng lực đứng yên
{const a=A('L09'),b=A('L09','nhưng'),c=A('L09','lại'),e=E('L09');
shot(a-.25,'fade',()=>{
  cam(540,960,1);const ox=170,oy=1250;arrow(ox,oy,ox,530,{p:K(a-.1,.5)});arrow(ox,oy,930,oy,{p:K(a-.1,.5)});
  const p=kf([[a+.2,0],[b,.72],[e,1]]),P=[];for(let i=0;i<=30;i++){const u=i/30;P.push([ox+u*700,1190-Math.pow(u,1.5)*560])}
  sk(P,{c:BL,w:13,p,j:1});tag('GIỜ HỌC',470,690,BL,pop(a+.9,.4),52);
  const q=kf([[b,0],[e,1]]);if(T>b){ln(ox+6,1196,ox+700*q,1186,{c:OR,w:13,j:1});tag('NĂNG LỰC',400,1312,OR,pop(b+.5,.4),50,{r:0})}
  if(T>b-.1){const x=lp(290,640,q),w=T>c;fig({x,y:1192,s:.5,w:11,who:'10',pack:true,...(q<.98&&!w?gait(T*7,50,30):{}),e:w?'worry':'flat',look:w?[.3,-.9]:[.6,0]})}
  if(T>c)arrow(872,1150,872,690,{c:RED,p:K(c+.2,.7),w:9});
});sf(a+.3,'riser-short-1s',.16);sf(c+.2,'soft-hit-heavy',.35)}

// 11 ─ Đừng đếm giờ
{const a=A('L10'),x=A('L10','đếm')+.2;
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();clock(650,800,190,{h:1+(T-a)*.6});
  fig({x:262,y:GY,s:1.08,who:'10',pack:true,e:T<x+.3?'flat':'smirk',look:[.7,-.3],hands:[[-36,160],T>x+.1?mix([60,20],[92,-24],K(x+.1,.3)):[56,30+Math.sin(T*5)*10]]});
  xmark(650,800,150,x);
});sf(x+.25,'error-buzzer-clean',.18)}

// 12 ─ Đếm ba thứ này
{const a=A('L10','hãy'),R=[[A('L10','số',2),A('L10','thành'),'DẠNG BÀI','đã thành thạo'],[A('L10','số',3),A('L10','khắc'),'LỖI SAI','đã khắc phục'],[A('L10','số',4),A('L10','nắm'),'KIẾN THỨC','nắm vững']];
shot(a-.25,'fade',()=>{
  cam(540,960,1);ground();const n=R.filter(r=>T>r[0]).length;
  R.forEach(([t,c,h,s],i)=>{const k=K(t-.1,.5,eo),y=610+i*220;al(k,()=>at(640+(1-k)*60,y,1,0,()=>{box(-280,-86,560,172,20,{w:8,c:T>c?OR:INK});box(-244,-44,88,88,14,{w:7});tick_(-200,2,30,K(c,.45));tx(h,-124,-24,60,{al:'left',c:OR});tx(s,-124,38,42,{al:'left'})}))});
  const ty=[0,-90,-30,50][n];fig({x:216,y:GY,s:1.04,who:'10',pack:true,e:n>2?'happy':'smile',look:[.7,[0,-.7,-.3,.1][n]],hands:[[-36,160],[78,ty]]});
});R.forEach(([t,c],i)=>sf(c+.1,'pluck-soft',.45))}

// 13 ─ Ngày nhận điểm: bong bóng vỡ
{const a=A('L11'),b=A('L11','nhận',2),c=A('L11','sai');
shot(a-.25,'fade',()=>{
  cam(540,960+kick(b,26,8)*6,1);ground();box(596,540,320,430,12,{w:8,p:K(a-.1,.5)});ln(660,970,660,GY,{w:8});ln(852,970,852,GY,{w:8});tx('KẾT QUẢ THI',756,604,50,{c:BL});
  for(let i=0;i<4;i++){ln(636,690+i*62,790,690+i*62,{w:5,c:DIM});ln(820,690+i*62,874,690+i*62,{w:5,c:DIM})}
  const x=kf([[a-.2,60],[b,330]]),y=930+Math.sin(T*1.6)*12,v=T>b,f=K(b+.05,.45,ei);
  if(!v)bong(x,y,248);else{const u=(T-b)/.5;if(u<1)for(let i=0;i<10;i++){const q=i/10*TAU;ln(x+Math.cos(q)*(250+u*50),y+Math.sin(q)*(250+u*50),x+Math.cos(q)*(282+u*70),y+Math.sin(q)*(282+u*70),{c:BL,w:8,a:1-u})}}
  fig({x,y:v?lp(1120,GY,f):y+190,s:.74+.0*f,who:'10',pack:true,e:v?(T>c?'worry':'wow'):'chill',sweat:T>c,look:v?[.8,-.5]:[.2,0],hands:v?[[-50,120],[40,60]]:[[-110,-6],[110,-6]],lean:v?0:Math.sin(T*1.6)*.05});
  tag('SAI CÁCH',756,905,RED,pop(c,.35),60,{r:-.08});
});sf(b,'pop-rubber',.55);sf(b+.45,'thud-dull',.4);sf(c,'wood-hit-medium',.4)}

// 14 ─ Follow kênh
follow(A('L12')-.25,'fade',A('L12','chiu')+.1);

// 15 ─ Đúng cách, từng bước tới đại học
{const a=A('L12','để'),q=[A('L12','đúng'),A('L12','tối'),A('L12','từng')],f=A('L12','chinh'),e=A('L12','đại');
shot(a-.2,'fade',()=>{
  cam(540,960,1);if(T>f)glow(700,760,620,WARM,.7*K(f,.8));ground();
  const B=[[300,190,130,'#7d4609',['ĐÚNG','PHƯƠNG PHÁP'],32],[490,200,270,OR2,['TỐI ƯU','THỜI GIAN'],40],[690,220,410,OR,['TỪNG','BƯỚC'],46]],kq=q.map(t=>K(t-.05,.5,eo));
  B.forEach(([x,w,h,c,L,z],i)=>step_(x,w,h,c,L,kq[i],z));
  const st=[[200,GY],[392,GY-130],[590,GY-270],[770,GY-410]];let x=200,y=GY,hop=0;
  q.forEach((t,i)=>{const u=cl((T-t-.42)/.6);if(u>0){const k=eio(u);x=lp(st[i][0],st[i+1][0],k);y=lp(st[i][1],st[i+1][1],k);hop=Math.sin(u*Math.PI)*46}});
  const up=T>q[2]+1.05;const fk=K(f+.1,.7,eo);if(fk>0)flag(722,GY-408,lp(40,330,fk),'ĐẠI HỌC',{k:-0+cl((fk-.5)*2)*1,w:-210,fh:92,z:48});
  fig({x:x+44*fk,y:y-hop,s:.66,who:'10',pack:true,e:up?'happy':'smile',look:[.6,-.3],hands:hop>4?[[-80,40],[80,-10]]:up?[{w:[726,GY-590]},[120,-90]]:[[-36,150],[44,140]]});
  if(T>ZF+.4)handle(ZF+.5);
});q.forEach(t=>sf(t+.1,'wood-hit-medium',.35));sf(e,'reveal-zen',.35)}
sf(ZF+.45,'shimmer-aha',.3);

const CUE=cues([[0,'Học *5 tiếng*'],[A('L01','mà'),'mà vào đầu|*20 phút?*'],[A('L01','nỗ'),'!*Nỗ lực*|*ảo đấy!*'],
[A('L02'),'Ngồi vào bàn học|*5 tiếng* mỗi ngày,'],[A('L02','nhưng'),'nhưng thời gian|thực sự *tập trung*'],[A('L02','được'),'được *bao lâu?*'],
[A('L03'),'Lưu *hàng trăm*|tài liệu ôn thi'],[A('L03','nhưng'),'nhưng *chưa*|*mở ra đọc.*'],
[A('L04'),'Lập thời khóa biểu|*kín cả tuần*'],[A('L04','nhưng'),'nhưng chẳng thực hiện|được *mấy buổi.*'],
[A('L05'),'Xem hàng loạt|_video chữa bài,_'],[A('L05','cảm'),'cảm thấy mình|*đã hiểu hết,*'],
[A('L06'),'nhưng khi|_tự làm lại_'],[A('L06','chẳng'),'chẳng giải được|*câu nào.*'],
[A('L07'),'Nếu thấy bản thân trong|_những tình huống trên,_'],[A('L07','rất'),'rất có thể *2K10*|đang *rơi vào*'],[A('L07','trạng'),'trạng thái|*nỗ lực ảo!*'],
[A('L08'),'Điều đáng lo nhất|*không phải* là'],[A('L08','các'),'các bạn chưa đủ|_chăm chỉ,_'],
[A('L09'),'mà là dành _rất nhiều_|_thời gian_ học tập'],[A('L09','nhưng'),'nhưng kiến thức và|_năng lực thực tế_'],[A('L09','lại'),'lại *không tiến bộ*|*tương xứng.*'],
[A('L10'),'Thay vì đếm|_số giờ học,_'],[A('L10','hãy'),'hãy đếm *số dạng bài*|đã thành thạo,'],[A('L10','số',3),'*số lỗi sai*|đã khắc phục'],[A('L10','và'),'và *số kiến thức*|thực sự nắm vững.'],
[A('L11'),'Đừng để đến|*ngày nhận điểm*'],[A('L11','sau'),'sau khi thi|mới *nhận ra*'],[A('L11','mình'),'mình đã ôn tập|*sai cách!*'],
[A('L12'),'Follow *2K10*|*Vừa học vừa chill*'],[A('L12','để'),'để học *đúng*|*phương pháp,*'],[A('L12','tối'),'*tối ưu*|*thời gian*'],[A('L12','và'),'và *từng bước*|*chinh phục*'],[A('L12','mục'),'*mục tiêu đại học*|nhé!'],[E('L12')+.15,'']]);
