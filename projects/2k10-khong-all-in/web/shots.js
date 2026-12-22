const TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nrm=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
function A(l,w,n=1){const L=TL[l];if(!w)return L.start;for(const q of L.words)if(nrm(q.w)===w&&--n===0)return q.start;throw Error('không thấy từ '+w+' trong '+l)}
const E=l=>TL[l].end;
const SFX=[],sf=(t,id,gain=1)=>SFX.push({t:+Math.max(0,t).toFixed(3),id,gain});
const SH=[];
const cam=(x,y,z,r=0)=>{g.setTransform(1,0,0,1,0,0);g.translate(540,960);g.rotate(r);g.scale(z,z);g.translate(-x+Math.sin(T*.9)*3,-y+Math.cos(T*.7)*3)};
// tr: chuyển cảnh VÀO cảnh này: cut|page|pageback|tear|pull|drop|iris|shut|curtain
const shot=(t0,tr,draw,o={})=>SH.push({t0,tr,draw,o});

// 2 ─ Trút hết trứng vào một giỏ treo dây
{const a=.04,e=E('L01'),b=A('L01','phổ'),n=15,dt=(b-.05-a)/n,R=[[5,985],[4,922],[3,860],[2,800],[1,742]],P=[];R.forEach(([c,y])=>{for(let i=0;i<c;i++)P.push([640+(i-(c-1)/2)*80,y])});
shot(0,'cut',()=>{
  still('s2',()=>{burst(620,1000,'#F9C552','#FBD67E',16,.1);light(.22)});
  const br=T-b,done=cl((T-a)/(b-a)),sk_=br>0?Math.exp(-br*3)*Math.cos(br*11):0,tl=br>0?.13-.13*sk_:Math.sin(T*2.2)*.018,yy=lp(-46,34,done)+(br>0?26:0);cam(540,960+kick(b,40,9)*9,1.02);floor('#E98B4B');
  // giỏ khác: trống trơn
  for(const[x,c,s]of[[486,BL,.44],[676,LF,.4],[850,PK,.46]])at(x,GY-6,s,0,()=>{basketBack(0,-190,250);basket(0,-190,250,180,{c})});
  at(640,-30,1,tl*.5,()=>{g.translate(-640,30+yy);
    for(const d of[-1,1]){const x=640+d*203;for(let j=0;j<3;j++){const cutp=d>0&&j<2&&T>b+(j*.14);if(cutp){const q=Math.min(1,(T-b-j*.14)*6);cur([[x+j*7-7,1010],[x+j*7+16*q,930],[x+30+j*20*q,880+q*40]],{c:'#B57A35',w:7,e:4});cur([[x+j*7-7,-200],[x+j*7+10*q,420],[x+26*q,560-q*40]],{c:'#B57A35',w:7,e:4})}else thread([[x+j*7-7,-300],[x+j*7-7,1010]],{w:8,c:'#D9A25A'})}}
    basketBack(640,1000,430);
    P.forEach((p,i)=>{const t=a+i*dt,u=cl((T-t)/.3);if(u<=0||(i===14&&T>b+.12))return;if(u>=1)egg(p[0]+Math.sin(T*8+i)*1.6,p[1]-Math.abs(kick(t+.3,26,9))*10,.98,[PAPER,'#FFE9C9','#FBD9C0'][i%3],(hash(i,3)-.5)*.5+(br>0?.06:0),br>0?2:1)});
    basket(640,1000,430,250,{sag:done});
    lab('THPT',640,1140+done*30,74,{bg:CREAM,c:RED,st:RED,r:-.03})});
  const hx=196;P.forEach((p,i)=>{const t=a+i*dt,u=cl((T-t)/.3);if(u>0&&u<1){const x=lp(hx+130,p[0],u),y=lp(990,p[1]+yy,u)-Math.sin(u*Math.PI)*230;egg(x,y,.98,[PAPER,'#FFE9C9','#FBD9C0'][i%3],u*5,0)}});
  if(T>b+.12){const u=(T-b-.12)/.42,x=lp(640,470,cl(u)),y=lp(770,GY-20,ei(cl(u)))-Math.sin(cl(u)*Math.PI)*40;if(u<1)egg(x,y,.98,'#FBD9C0',-u*3,2);else{pa(crv([[x-86,y+22],[x-40,y+2],[x+10,y+8],[x+70,y],[x+92,y+26],[x+20,y+42],[x-60,y+40],[x-86,y+22]]),{fill:PAPER,e:3});circ(x+6,y+14,24,{fill:YE,e:4});for(const d of[-1,1])at(x+d*62,y+2,.9,d*.7,()=>pa([[-32,0],[-18,-14],[-6,2],[8,-14],[20,0],[32,-10],[26,24],[0,34],[-26,24]],{fill:'#FBD9C0',e:5}))}}
  const ph=(T-a)/dt,q=Math.abs(Math.sin(ph*Math.PI/2)),thr=T<b-.05;
  at(hx-6,GY,1,0,()=>{box(-100,-86,200,90,8,{fill:KR,t:'k',e:9});stitch([[-84,-68],[84,-68]],CREAM)});
  fig({x:hx,y:GY-84,s:.94,who:'10',e:T>b+.1?'panic':'happy',look:[.7,T>b?.5:-.3],sweat:T>b+.2,lean:thr?.05+q*.12:-.12,hands:thr?[[60+q*40,60-q*190],[86+q*40,90-q*200]]:[[-70,-60],[110,-74]],over:true});
});sf(a-.12,'card-slide-1',.5);P.forEach((p,i)=>{if(i%2===0)sf(a+i*dt+.28,'pop-organic',.32)});sf(b,'snap-glass',.5);sf(b+.14,'snap-studio',.4);sf(b+.55,'drop-bubble',.55);sf(b+.05,'gasp-surprise',.25)}

// 1 ─ Tự tay kéo dây gập từng toà nhà cơ hội xuống
{const G=['đang','thu','cơ','hội'].map(w=>A('L01',w)),la=A('L01','là'),tw_=[[118,176,360,LF,'dome',G[2]],[338,176,470,PK,'flat',G[1]],[566,214,500,OR,'tri',99],[790,176,440,'#6DB6DE','dome',G[0]],[972,170,350,RED,'tri',G[3]]];
shot(la-.16,'pull',()=>{
  still('s1',()=>{sheet('#8CCBE6');light(.25);for(const[x,y,s]of[[150,620,1.2],[890,560,1.35],[500,700,.8]])cloud(x,y,s);hill(1180,150,'#5FA7C9',4);hill(1290,110,'#6DAE63',9)});
  let kk=0;G.forEach(t=>kk+=kick(t+.2,30,9));cam(540,960+kk*7,lp(1.03,1.1,K(la,3.2,lin)));
  floor('#F3D9A6');
  const pull=Math.max(...G.map(t=>{const u=T-(t-.16);return u<0||u>.5?0:Math.sin(cl(u/.5)*Math.PI)})),hx=282-pull*34,hands=[[hx+80-pull*30,1128+pull*70],[hx+112-pull*30,1096+pull*70]];
  [0,1,3,4,2].forEach(i=>{const[x,w,h,c,r,t]=tw_[i],u=T-t,k=u<0?1+.012*Math.sin(T*3+i*2):u<.24?1-.97*ei(u/.24):.03+Math.max(0,.07*Math.sin((u-.24)*22)*Math.exp(-(u-.24)*8)),H_=h+(r==='tri'?w*.52:r==='dome'?w*.42:26);
    tower(x,GY-40,w,h,c,k,{roof:r,rows:2,op:u<0?.92:cl(1-u*8),sign:i===2?'THPT':null,sz:46,lit:1,cols:i===2?3:2});
    if(i!==2){st(quad([x,GY-40-H_*k],[lp(x,hands[1][0],.5),lp(GY-40-H_*k,hands[1][1],.5)+lp(70,8,pull)],hands[1]),{c:RED2,w:7,e:5});brad(x,GY-40-H_*k,9);if(u>.18)puff(x,GY-34,t+.2,1.1)}});
  fig({x:hx,y:GY,s:.98,who:'10',e:pull>.2?'grit':'smirk',look:[.7,.1],lean:-.08-pull*.32,cr:14+pull*34,feet:[[-34,0],[62,0]],hands:hands.map(w=>({w})),over:true});
});G.forEach((t,i)=>{sf(t-.12,'cloth-swoosh',.35);sf(t+.19,i%2?'book-flip-2':'book-flip-1',.7);sf(t+.22,'thud-dull',.45)})}

// 3 ─ Cận mặt: có bàn tay que kem gõ mũ, rồi mây "?" hạ xuống
{const a=A('L02'),o=A('L02','ơi'),n=A('L02','nghĩ')-.3;
shot(a-.2,'page',()=>{
  still('s3',()=>{sheet('#2F7FC4');light(.3);for(const[x,y,r,c]of[[930,1500,520,'#3C8FD2'],[120,1640,560,'#4A9EDB'],[620,1880,620,'#68B4E6']])circ(x,y,r,{fill:c,e:16,n:60});for(let i=0;i<13;i++)star(hash(i,1)*1080,520+hash(i,2)*640,10+hash(i,3)*12,'#BFE1F5',{e:3})});
  const t1=a+.12,t2=o-.02,kk=kick(t1,26,8)+kick(t2,26,8),sw=K(o+.12,.3),th=K(n-.1,.35);cam(540,960,lp(1,1.05,K(a,3.4,lin)));
  const hx=430+kk*12,hy=1050+Math.abs(kk)*10;
  at(hx-150,1560,1,-.03,()=>{box(-190,-210,300,520,90,{fill:OR,e:14});box(-150,40,220,260,40,{fill:shade(OR,-.13),e:7});stitch(rr(-168,-188,256,476,72),'#FFE3B5',{w:6,dash:[18,14],close:true})});
  st([[hx,hy+200],[470,1400],[470,2000]],{w:46,e:14});const lo={w:44,e:14};
  st(quad([466,1370],[250,1520],[240,1980]),lo);const hd=th;st([...quad([472,1368],[lp(640,640,hd),lp(1450,1530,hd)],[lp(700,768,hd),lp(1640,1560,hd)],8),...quad([lp(700,768,hd),lp(1640,1560,hd)],[lp(716,800,hd),lp(1760,1520,hd)],[lp(712,612,hd),lp(1990,1308,hd)],8)],lo);
  cur([[462,1300],[560,1400],[566,1560],[470,1690]],{c:OR2,w:38,e:7});
  head([hx,hy],232,1,-.06+kk*.1+th*-.05,{who:'10',e:T<t1?'chill':T<n-.1?'wow':'worry',look:T<t1?[-.3,.4]:T<n-.1?[lp(.9,.2,sw),-.1]:[.75,-.75],s:1});
  if(th>.05)pa(disc(lp(712,612,hd),lp(1990,1308,hd),36,22),{fill:INK,e:8,rim:0});
  const out=K(o+.25,.35,ei),hit=Math.max(1-Math.abs(T-t1)*7,1-Math.abs(T-t2)*7,0);hand(lp(790,676,hit)+out*700+lp(500,0,K(a-.15,.22,eo)),930-out*60,1.15,-Math.PI/2+.1,{c:RED});
  if(hit>.8)rays(660,905,60,100,7,YE,.3);
  const c=spr(n-.12,11,.55),cy=lp(100,655,c);if(c>0){for(const x of[700,870])thread([[x,-40],[x,cy-40]],{w:6});circ(742,808,lp(0,20,K(n,.2)),{fill:PAPER});circ(700,858,lp(0,12,K(n-.03,.2)),{fill:PAPER});cloud(790,cy,1.62);ctx_('?',790,cy-24,150,{c:OR2,r:Math.sin(T*3)*.08,b:'#FFE9BE'})}
});sf(a-.18,'page-turn-crisp',.6);sf(a+.12,'wood-hit-medium',.5);sf(o,'wood-hit-medium',.45);sf(n+.05,'question-curious',.35)}

// 4 ─ Một cú máy: vác mũi tên khổng lồ qua bốn mùa
{const a=A('L02','trường'),b=A('L03'),V=2520;
const arrow=(x,y,l,h,t,z,o={})=>at(x,y,o.k||1,o.r||0,()=>{const d=o.fold||0;pa([[-l/2,-h*.36],[l*.5-h*1.0,-h*.36],[l*.5-h*1.0,-h*.86],[l/2+h*.1,0],[l*.5-h*1.0,h*.86],[l*.5-h*1.0,h*.36],[-l/2,h*.36],[-l/2+h*.28,0]],{fill:o.c||RED,e:o.e||13,rim:4});stitch([[-l/2+h*.34,-h*.24],[l*.5-h*1.05,-h*.24]],'#FFD9B8',{w:3});stitch([[-l/2+h*.34,h*.24],[l*.5-h*1.05,h*.24]],'#FFD9B8',{w:3});if(t)tx(t,-h*.32,z*.04,z,{f:'Blk',c:'#FFF6E4'})});window.arrow=arrow;
const tree=(x,y,s,c,k)=>at(x,y,s,0,()=>{pa([[-16,0],[-9,-190],[9,-190],[16,0]],{fill:'#8A5B35',t:'w',e:7});if(k===3){for(const[u,v,w]of[[-70,-250,13],[64,-262,13],[-34,-310,9],[30,-330,9]])st([[0,-150],[u,v]],{c:'#8A5B35',w,e:5})}else for(const[u,v,r]of[[-62,-220,66],[60,-226,70],[0,-292,82],[0,-206,64]])circ(u,v,r,{fill:shade(c,(hash(u,v)-.5)*.2),e:7,n:13})});
const PN=[['#F9CFC4','#8FBF6A','#F08FA0',0],['#FBD36A','#69A653','#4F9A52',1],['#F2B06B','#C9793A','#D9582E',2],['#A9CFE6','#F6FAFB','#fff',3]];
shot(a-.18,'pull',()=>{
  const d=V*cl((T-a+.2)/(b-a+.35)),x0=390,ph=d/215*Math.PI,by=Math.abs(Math.cos(ph))*10;cam(540,960,1);
  PN.forEach(([c1,c2,c3,k],i)=>{const x=i*860-d-40;if(x>1180||x<-960)return;g.save();g.beginPath();g.rect(x,-100,861,2200);g.clip();sheet(c1);light(.16);
    if(k===0)for(let j=0;j<3;j++)cloud(x+140+j*290,640+j%2*90,.8);if(k===1)sun(x+560,700,84);if(k===2)for(let j=0;j<2;j++)cloud(x+240+j*380,680+j*60,.95,{fill:'#F9DDB0'});
    g.translate(x,0);hill(1210,130,shade(c2,-.12),i+3);for(const[u,s]of[[150,1.15],[430,.85],[700,1.25]])tree(u,1310,s,c3,k);g.restore();
    g.save();g.beginPath();g.rect(x,-100,861,2200);g.clip();floor(c2,GY-52,{st:shade(c2,.35)});
    for(let j=0;j<16;j++){const u=(T*.33*(1+hash(j,i))+hash(j,i,2))%1,px=x+hash(j,i,1)*860+Math.sin(T*2+j)*26,py=520+u*860;if(k===0)at(px,py,1,T+j,()=>pa(disc(0,0,8,7),{fill:'#F6A9B4',e:3}));if(k===2)at(px,py,1,T*2+j,()=>pa([[-13,0],[0,-8],[14,0],[0,8]],{fill:[OR2,RED,YE][j%3],e:3}));if(k===3)circ(px,py,6+j%4*2,{fill:'#fff',e:3,n:8})}g.restore();
    if(i<3)for(let q=0;q<5;q++)st([[x+862+q*7,-100],[x+862+q*7,2100]],{c:'rgba(50,20,0,.09)',w:14,cap:'butt'})});
  const e=T-a<(b-a)*.3?'smile':T-a<(b-a)*.62?'grit':'tired',ay=768-by;
  at(x0-240,ay+34,1,Math.sin(ph)*.14,()=>{thread([[0,0],[0,74]],{w:6});lab('LỚP 12',0,112,46,{bg:YE,c:RED2,st:RED2})});
  fig({x:x0+60,y:GY,s:.96,who:'10',...gait(ph,58,38),e,look:[.5,0],sweat:e!=='smile',lean:e==='tired'?.16:.07,nod:e==='tired'?.12:0,hands:[{w:[x0-30,ay+42]},{w:[x0+190,ay+42]}],over:true});
  arrow(x0+118,ay,790,118,'ÔN THI TỐT NGHIỆP THPT',43,{r:Math.sin(ph)*.012});
});sf(a-.16,'card-slide-2',.5);for(let i=0;i<9;i++)sf(a+i*(b-a)/9,'soft-hit-heavy',.12)}

// 5 ─ Bắn mũi tên duy nhất: hụt
{const a=A('L03'),r=A('L03','kết'),ld=A('L03','đạt'),k=A('L03','kỳ');
shot(a-.06,'cut',()=>{
  still('s5',()=>{sheet('#F6DDB4');light(.22);circ(560,1120,400,{fill:'#F9C98F',e:10,n:50});hill(1240,130,'#D98A52',5);hill(1310,80,'#B8603A',8)});for(const[x,y,q]of[[210,600,1],[560,690,.72],[880,590,.9]]){const w=Math.sin(T*1.3+x)*8;thread([[x,-40],[x+w,y-40]],{w:5});cloud(x+w,y,q)}
  const kk=kick(ld,38,9);cam(lp(500,560,K(r,.5)),960+kk*12,lp(1.06,1,K(r,.4)));floor('#7FA65A');
  // bia
  const ws=Math.sin((T-k)*7)*Math.exp(-Math.max(0,T-k)*1.5)*(T>k?.12:0);at(812,GY,1,ws,()=>{stick(0,-20,0,-400,30);const R=[[132,RED],[98,PAPER],[64,RED],[30,YE]];R.forEach(([q,c],i)=>circ(0,-470,q,{fill:c,e:i?3:12,n:34}));lab('KỲ VỌNG',0,-268,44,{bg:CREAM,c:RED2,st:RED})});
  const u=cl((T-r)/(ld-r)),fl=T>r;let P=[430,1030],an=-.12;const path=q=>[lp(420,548,q<.6?eo(q/.6):1),1030-Math.sin(Math.min(1,q*1.5)*Math.PI*.5)*105+(q>.4?Math.pow((q-.4)/.6,2.2)*337:0)];
  if(fl){P=path(u);const q=path(Math.min(1,u+.02)),p=path(Math.max(0,u-.02));an=kf([[0,-.3],[.38,-.12],[.58,.3],[.8,1.3],[1,1.45]],u);if(u>=1){P=[556,1284];an=1.33+Math.sin((T-ld)*34)*.13*Math.exp(-(T-ld)*5)}}
  if(fl&&u<1)for(let i=1;i<9;i++){const q=path(Math.max(0,u-i*.045));if(u-i*.045>0)circ(q[0],q[1],5,{fill:RED,e:2,a:1-i/9,n:8})}
  const dr=fl?0:K(a-.05,r-a-.05,eo),bx=318;
  // cung que kem + dây thun
  const bow=[[bx-16,830],[bx+44,920],[bx+56,1030],[bx+44,1140],[bx-16,1230]],str=fl?bx-16+kick(r,60,8)*26:bx-16-dr*92;
  const dp=K(k,.34,ei),bn=dp>=1?Math.abs(kick(k+.34,18,7))*.12:0;at(bx,lp(1230,GY-14,dp),1,-(dp*1.52-bn),()=>{g.translate(-bx,-1230);cur(bow,{c:shade(WOOD,-.35),w:28,e:8});cur(bow,{c:WOOD,w:20});st([[bx-16,832],[str,1030],[bx-16,1228]],{c:RED2,w:7,e:4})});
  if(!fl)P=[str+140,1030];
  const lk=fl?cl((P[1]-900)/400,-.6,.7):0;
  fig({x:170,y:GY,s:1.0,who:'10',f:1,e:!fl?'one':u<.55?'happy':u<1?'wow':T<k?'panic':'worry',look:[.85,fl?lk:-.05],sweat:T>ld,lean:fl?(T>ld?.1:0):-.1,cr:10,feet:[[-52,0],[52,0]],hands:T>k+.02?[[-74,-84],[92,-80]]:[T>ld+.1?[34,-86]:{w:[fl?str+4:str-2,1030]},{w:[bx+50,1030]}],over:true,el:[-1,0]});
  if(u<1||!fl)arrow(P[0],P[1],276,66,'THPT',34,{r:an});
  else{g.save();g.beginPath();g.rect(0,0,1100,GY-14);g.clip();arrow(P[0],P[1],276,66,'THPT',34,{r:an});g.restore();pa(crv([[500,GY],[522,GY-26],[560,GY-18],[600,GY-30],[634,GY]]),{fill:shade('#7FA65A',-.25),e:4});puff(565,GY,ld,1.4);
    if(T>ld+.1)for(let i=0;i<3;i++){const q=T*2.6+i*2.1;star(556+Math.cos(q)*84,1090+Math.sin(q)*24,17,YE,{e:4})}}
});sf(r,'whip-snap',.6);sf(r+.05,'whoosh-fast',.4);sf(ld-.02,'thud-dull',.8);sf(ld+.08,'pop-rubber',.5);sf(k+.32,'wood-hit-medium',.4)}

// 6 ─ Nhìn đời qua ống bìa: chỉ thấy một kỳ thi, cửa cơ hội lướt qua sau lưng
{const a=A('L04'),c=A('L04','các'),m=A('L04','bỏ'),x_=A('L04','xét'),e=E('L04');
const sign=(x,y,s)=>at(x,y,s,Math.sin(T*2)*.03,()=>{stick(0,0,0,360,28);circ(0,-10,118,{fill:RED,e:12});circ(0,-10,96,{fill:CREAM,e:3});tx('MỘT',0,-54,42,{f:'Blk',c:RED});tx('KỲ THI',0,6,50,{f:'Blk',c:INK});});
shot(a-.16,'page',()=>{
  still('s6',()=>{sheet('#2D6C4B');light(.3);for(let i=0;i<8;i++)for(let j=0;j<5;j++)at(70+i*140+(j%2)*70,560+j*160,1,.78,()=>card(-11,-11,22,22,{fill:'#377C58',e:2,j:1}));hill(1290,70,'#24583C',3)});
  cam(540,960,1);floor('#D9A25E',GY-70,{st:'#FFF0CF'});
  thread([[-60,GY-100],[1140,GY-100]],{w:7,c:'#F1D29A'});
  // cửa trên bánh xe
  const D=['#4C9AD4','#E9795B','#F2B33D','#8FC26B','#B98AC9','#4C9AD4'],tau=T<m?T-m:T<m+.75?0:T-m-.75;
  D.forEach((col,i)=>{const x=150+i*318-tau*400;if(x<-160||x>1250)return;const sad=i===0&&T>m+.72;
    at(x,GY-74,1,tau?Math.sin(T*9+i)*.012:0,()=>{for(const d of[-52,52]){circ(d,2,22,{fill:INK,e:5});brad(d,2,8)}door(0,-18,150,330,col,.6,{fr:shade(col,.35),inside:()=>at(14,-150,1,Math.sin(T*7+i)*.16,()=>{star(0,0,58,OR,{e:4});for(const d of[-13,13]){g.fillStyle=INK;g.beginPath();g.ellipse(d,-4,4.5,6.5,0,0,TAU);g.fill()}cur(sad?[[-11,19],[0,12],[11,19]]:[[-11,11],[0,20],[11,11]],{w:5})})});lab('CƠ HỘI',0,-392,36,{bg:CREAM,c:BL2,e:6})})});
  const x1=348,hy=GY-560,tub=[x1+190,hy+20];
  fig({x:x1,y:GY,s:1.06,who:'10',cap:1,...gait(T*7,46,28),e:'one',look:[1,0],lean:.05,hands:[{w:[x1+110,hy+66]},{w:[x1+205,hy+64]}],over:true,mid:null});
  at(x1+66,hy+14,1,.03+Math.sin(T*7)*.012,()=>{pa([[0,-34],[210,-46],[210,46],[0,34]],{fill:KR,t:'k',e:11});for(let i=0;i<5;i++)st([[18+i*40,-34-i*2],[44+i*40,34+i*2]],{c:'rgba(120,76,30,.45)',w:4});g.save();g.scale(.42,1);circ(500,0,46,{fill:'#5A3A1C',e:3});g.restore()});
  // cánh tay từ cửa vỗ balo
  if(T>m-.15&&T<m+.85){const k=Math.min(K(m-.15,.2),1-K(m+.62,.2)),tp=Math.abs(Math.sin((T-m)*11))*22;const s0=[150,GY-250],h=[lp(150,x1-112-tp,k),lp(GY-250,GY-420,k)];st(quad(s0,[120,GY-420],h),{w:15,e:6});circ(h[0],h[1],15,{fill:INK,e:4,rim:0});if(tp<6)rays(x1-96,GY-430,24,48,6,YE,.2)}
  sign(lp(890,860,K(c,.5)),760,.92);
  // góc nhìn trong ống
  const q=K(c-.3,.46,k=>eo(k)),rr_=lp(1500,40,q);if(q<1){const P=disc(lp(540,tub[0]+80,q),lp(960,tub[1],q),rr_,60);g.save();g.beginPath();g.addPath?0:0;g.clip(pth(P));
    sheet('#F9D98F');const by=Math.sin(T*8)*6;g.save();g.beginPath();g.arc(540,980,390,0,TAU);g.clip();burst(540,960,'#BFE1F2','#D8EEF8',12,T*.1);at(0,0,1,0,()=>{hill(1200,60,'#7FB55F',2)});sign(540+by,930,2.05*lp(.92,1.06,K(a,1.6,lin)));g.restore();
    for(let i=0;i<7;i++){const r0=390+i*92+Math.sin(T*8+i*.4)*5,p=new Path2D();p.rect(-900,-900,2900,3700);p.arc(540+by*.4*i,980,r0,0,TAU,true);pa(p,{fill:shade(KR,-.52+i*.075),t:'k',e:16,sa:.5,rim:5})}
    g.restore();st(P,{c:'#FFF9EC',w:12,close:true,e:8})}
});sf(a-.14,'page-turn-crisp',.5);sf(c-.3,'suckback-vacuum',.35);sf(m,'wood-hit-medium',.3);sf(m+.28,'wood-hit-medium',.3);sf(x_,'swipe-organic',.4)}

// 7 ─ Đứng hai chân trên hai đoàn tàu chạy song song (nhìn chính diện)
{const a=A('L05'),b=A('L05','ôn'),c=A('L05','song'),d=A('L05','với'),e=E('L05');
const HZ=770,rail=(x,z)=>{const k=1/z;return[540+(x-540)*k,HZ+(1560-HZ)*k]};
const loco=(x,y,s,c1,t,j)=>at(x,y,s,Math.sin(T*7+j)*.012,()=>{for(const q of[-86,86])box(q-26,70,52,70,10,{fill:INK,e:6});card(-150,-150,300,250,{fill:c1,e:14});box(-164,-172,328,44,10,{fill:shade(c1,-.25),e:8});circ(0,-18,100,{fill:shade(c1,.22),e:9});circ(0,-18,80,{fill:CREAM,e:3});
  for(const w of[-28,28]){g.fillStyle=INK;g.beginPath();g.ellipse(w,-42,8,11,0,0,TAU);g.fill()}cur([[-26,-12],[0,4],[26,-12]],{w:7});tx(t,0,0,1,{});pa([[-150,96],[150,96],[116,168],[-116,168]],{fill:YE,e:9});for(let i=-3;i<=3;i++)ln(i*36,100,i*30,164,{c:OR2,w:7});if(t)lab(t,0,62,58,{bg:CREAM,c:shade(c1,-.3),w:250,e:7});for(const q of[-116,116])circ(q,-108,22,{fill:YE,e:5})});
shot(a-.18,'drop',()=>{
  still('s7',()=>{burst(540,HZ,'#FFB65C','#FFC67E',18,.09);light(.2);hill(HZ+44,60,'#D9743A',6);pa([[-90,HZ+20],[1170,HZ+20],[1170,2100],[-90,2100]],{fill:'#79A957',e:10})});
  const arr=spr(a-.1,9,.8),bz=lp(3.4,1,arr);cam(540,960,lp(1.0,1.04,K(b,2)));
  for(const X of[330,750]){pa([rail(X-150,1.0),rail(X-150,30),rail(X+150,30),rail(X+150,1.0)].map((p,i)=>i===0||i===3?[540+(p[0]-540)*1.6,HZ+(p[1]-HZ)*1.6]:p),{fill:'#D8B27C',e:5});
    for(let i=11;i>=0;i--){const z=.62*Math.pow(1.34,i-((T*3.2)%1)),p=rail(X-128,z),q=rail(X+128,z),h=30/z;if(z>.5)pa([[p[0],p[1]-h/2],[q[0],q[1]-h/2],[q[0]+(X>540?4:-2),q[1]+h/2],[p[0],p[1]+h/2]],{fill:WOOD,t:'w',e:Math.min(6,6/z)})}
    for(const o of[-84,84]){const p=rail(X+o-9,.55),q=rail(X+o+9,.55),r=rail(X+o,30);pa([p,r,q],{fill:'#6B6C70',e:4})}}
  // các bạn khác trên tàu xa
  for(const[x,w,t0,ph]of[[118,'a',a+.35,0],[962,'b',a+.55,2]]){const k=spr(t0,10,.7);if(k>0){const y=lp(1100,985,k)+Math.sin(T*6+ph)*4;pa([[x-126,y+124],[x+126,y+124],[x+126+(x>540?90:0),y+200],[x-126-(x<540?90:0),y+200]],{fill:'#B98A55',t:'k',e:7});loco(x-46,y+70,.36,LF,'',ph);loco(x+46,y+70,.36,PK,'',ph+1);fig({x,y:y+12,s:.52,who:w,f:x<540?1:-1,e:'happy',feet:[[-88,0],[88,0]],cr:44,hands:[[-122,-138+Math.sin(T*8+ph)*20],[122,-138-Math.sin(T*8+ph)*20]],sh:0})}}
  const y1=Math.sin(T*8)*7,y2=Math.sin(T*8+2.2)*7,Y=lp(860,1130,arr),s=1/bz;
  const LX=540-210*s,RX=540+210*s;loco(LX,Y+y1,1.02*s,BL,'ĐGNL',0);loco(RX,Y+y2,1.02*s,RED,'THPT',1.4);
  // 2K10 xoạc chân
  const ft=[[LX,Y-178*s+y1],[RX,Y-178*s+y2]],hip=[540+Math.sin(T*4)*7*s,Y-300*s+(y1+y2)/2],wob=Math.sin(T*4)*.05,yy=K(c,.3);
  fig({hip,s:.94*s,who:'10',f:1,e:T>c?'happy':'smile',look:[0,.1],lean:wob,feet:[{w:ft[0]},{w:ft[1]}],kn:[-1,1],hands:[{w:[lp(540-150*s,540-186*s,yy),hip[1]-lp(150,240,yy)*s+Math.sin(T*8)*8]},{w:[lp(540+150*s,540+186*s,yy),hip[1]-lp(150,240,yy)*s-Math.sin(T*8)*8]}],over:true});
});sf(a-.16,'cloth-swoosh',.5);sf(a+.3,'thud-dull',.4);for(let i=0;i<7;i++)sf(b+i*.36,'tick-single',.14);sf(c,'confirm-bright',.25)}
// 8 ─ Chìa khoá ĐGNL mở thêm nhiều ô cửa trên toà nhà
{const a=A('L06'),k0=A('L06','không'),b=A('L06','thêm'),c=A('L06','chấp'),e=E('L06');
const FX=[430,605,780],FY=[668,836,1004],ORD=[4,0,2,7,3,8,6],shutI=[1,5],who=['a','b','10','c',null,'d','a','b','c'],FC=['#E9795B','#4C9AD4','#8FC26B','#F2B33D','#C9452E','#7C9CC9','#5FB3A3','#E58FA4','#4C9AD4'];
const key=(x,y,rot,r=0)=>at(x,y,1,r,()=>{const c=Math.cos(rot),f=BL;pa([[0,-17],[290,-17],[290,17],[0,17]],{fill:f,e:9});for(const[u,l]of[[196,66],[244,84]])pa([[u,0],[u+34,0],[u+34,l*c],[u,l*c]],{fill:shade(f,c>0?0:-.2),e:7});const P=new Path2D();P.arc(-78,0,100,0,TAU);P.arc(-78,0,46,0,TAU,true);pa(P,{fill:f,e:11,rim:4});stitch(disc(-78,0,74,40),'#D9EEFB',{w:4,close:true})});
shot(a-.18,'page',()=>{
  still('s8',()=>{sheet('#F2A65A');light(.24);for(const[x,y,s]of[[130,640,1],[1000,610,.9]])cloud(x,y,s,{fill:'#FFE9C8'});hill(1260,90,'#D97B3C',7)});
  const tn=K(b-.3,.34),kk=kick(b+.02,34,9);cam(540,960+kk*6,lp(1.04,1,K(a,1.2)));floor('#6FA55A');
  // toà nhà
  at(610,GY-40,[1,spr(a-.14,12,.6)],0,()=>{g.translate(-610,-GY+40);
    pa([[300,610],[610,505],[920,610]],{fill:RED2,e:12});stitch([[340,596],[610,520],[880,596]],'#F5C9A8');card(322,600,576,GY-40-600,{fill:'#FBE7C2',e:14,j:3});box(300,592,620,26,4,{fill:RED,e:7});
    FY.forEach((y,r)=>FX.forEach((x,q)=>{const i=r*3+q,n=ORD.indexOf(i),t=n===0?-9:b+(n-1)*(c-b)/6.2,op=n<0?0:lp(0,1,back(cl((T-t)/.32))),w=136,h=136,x0=x-w/2;
      box(x0-10,y-10,w+20,h+20,6,{fill:PAPER,e:5});box(x0,y,w,h,2,{fill:op>.02?'#FFD766':shade('#FBE7C2',-.3),e:0});
      if(op>.05){g.save();g.beginPath();g.rect(x0,y,w,h);g.clip();rays(x,y+h,10,200,14,'#FFF0B4',T*.3,{e:0,rim:0});const j=Math.abs(Math.sin(T*6+i))*8,u=cl((T-t-.05)/.3);if(who[i]&&who[i]!=='10')head([x,y+84+(1-eo(u))*110-j],38,1,Math.sin(T*5+i)*.1,{who:who[i],e:'happy',look:[0,0],s:.6,seed:i});else star(x,y+72-j,46,OR);g.restore()}
      st(rr(x0,y,w,h,2),{c:'rgba(60,20,0,.3)',w:5,close:true});
      const A_=op*2.35,cs=Math.cos(A_),sn=Math.sin(A_),fc=FC[i];pa([[x0,y],[x0+w*cs,y-sn*16],[x0+w*cs,y+h+sn*16],[x0,y+h]],{fill:cs>0?fc:shade(fc,-.2),e:4+sn*8});
      if(cs>.3){const m=x0+w*cs*.5;st([[x0+w*cs*.16,y+20],[x0+w*cs*.84,y+20],[x0+w*cs*.84,y+h-20],[x0+w*cs*.16,y+h-20]],{c:shade(fc,-.22),w:5,close:true});brad(x0+w*cs*.86,y+h/2,8)}
      if(n>=0){const v=pop(c+n*.07,.3);if(v)at(x+56,y+h-8,v,.1,()=>{circ(0,0,31,{fill:GR,e:6});st([[-13,1],[-3,12],[15,-11]],{c:'#fff',w:9})})}}));
    // ổ khoá
    box(480,1186,260,120,16,{fill:'#E6B54A',e:9});stitch(rr(490,1196,240,100,10),'#FFF2C8',{w:3,close:true});circ(540,1246,34,{fill:shade('#E6B54A',-.35),e:3});circ(540,1246,17,{fill:INK,e:0,rim:0})});
  const ins=K(k0-.1,.45),kx=lp(262,252,ins)+kk*4,ky=lp(1030,1246,ins),kr=lp(-1.48+Math.sin(T*4)*.05,0,ins),X=lp(128,150,ins),J=(u,v)=>({w:[kx+Math.cos(kr)*u-Math.sin(kr)*v,ky+Math.sin(kr)*u+Math.cos(kr)*v]}),win=T>b+.35;
  fig({x:X,y:GY+14,s:.95,who:'10',e:T>b?'happy':ins>.2?'grit':'smile',look:[.8,T>b?-.4:-.2],lean:.02+ins*.1+kk*.05,hands:win?[[-120,-140+Math.sin(T*10)*10],J(26,0)]:[J(26,0),J(92,0)]});
  key(kx,ky,lp(0,Math.PI,tn),kr);{const q=J(-78,0).w;lab('ĐGNL',q[0],q[1],46,{bg:CREAM,c:BL2,e:6,r:-.04})}
  for(const u of win?[26]:[26,92]){const q=J(u,0).w;pa(disc(q[0],q[1],15,14),{fill:INK,e:4,rim:0,t:0})}
  if(T>b)conf(610,1180,b+.05,18,{v:760,d:1.3});
});sf(a-.16,'page-turn-crisp',.5);sf(a-.05,'book-open',.4);sf(k0+.3,'click-mechanical',.6);sf(b-.05,'switch-toggle',.7);for(let i=1;i<7;i++)sf(b+(i-1)*(c-b)/6.2+.1,'pop-hand',.4);sf(c,'confirm-bright',.35)}

// 9 ─ Mở nắp đầu, lắp bốn bánh răng
{const a=A('L07'),W_=[['củng','KIẾN THỨC',BL],['tư','LOGIC',LF],['đọc','ĐỌC HIỂU',YE],['xử','XỬ LÝ',RED]].map(q=>[A('L07',q[0]),q[1],q[2]]),e=E('L07');
const icon=(i,x,y,s)=>at(x,y,s,0,()=>{if(i===0){pa([[-34,-20],[-3,-12],[-3,24],[-34,16]],{fill:PAPER,e:3});pa([[34,-20],[3,-12],[3,24],[34,16]],{fill:PAPER,e:3});for(const d of[-1,1])for(const q of[-6,4])ln(d*28,q-3,d*10,q+2,{w:3,c:BL})}
  else if(i===1){st([[-24,16],[0,-18],[24,16]],{w:6});circ(0,-20,11,{fill:RED,e:3});circ(-24,18,11,{fill:BL,e:3});circ(24,18,11,{fill:OR,e:3})}
  else if(i===2){ln(12,12,30,30,{w:11,c:KR2,e:3});circ(-4,-4,24,{fill:'#D7EEF9',e:4});st(disc(-4,-4,24),{c:INK,w:6,close:true});ln(-15,-8,7,-8,{w:4});ln(-15,2,3,2,{w:4})}
  else{pa([[-32,-24],[32,-24],[8,4],[8,28],[-8,28],[-8,4]],{fill:PAPER,e:4});for(const d of[-14,2,16])circ(d,-32,6,{fill:[OR,BL,LF][(d+14)/15|0],e:2,n:10})}});
shot(a-.18,'iris',()=>{
  still('s9',()=>{sheet('#B8452F');light(.3);const o=T;gear(140,760,190,14,'#C5563E',.2);gear(985,1130,230,16,'#C5563E',.1);gear(930,600,120,11,'#A63B27',0)});
  const on=T>W_[3][0]+.12,run_=on?(T-W_[3][0]-.12)*2.4:0;cam(540,960,lp(1.08,1,K(a,1)));floor('#E8B56C');
  const C=[540,1062],R=326;st([[540,1370],[540,2000]],{w:52,e:14});cur([[540,1480],[400,1520],[300,1700],[290,2000]],{w:46,e:12});cur([[540,1480],[680,1520],[780,1700],[790,2000]],{w:46,e:12});
  if(on)rays(540,1062,344,lp(344,430,K(W_[3][0]+.3,.3,eo)),26,YE,T*.3);
  circ(C[0],C[1],R,{fill:PAPER,e:20,n:64});
  // khoang máy
  const M=[...arcP(C[0],C[1],R-26,R-26,Math.PI+.02,TAU-.02,40)];pa(M,{fill:'#5B3524',t:'k',e:0,rim:8});g.save();g.clip(pth(M));for(let i=0;i<9;i++)ln(200,790+i*34,900,790+i*34,{c:'rgba(255,220,170,.08)',w:10});g.restore();stitch([[254,1056],[826,1056]],OR2,{w:6});
  at(C[0],C[1]+26,1,0,()=>face(R,R*.075,on?'happy':T>W_[0][0]?'wow':'worry',[0,.36],{seed:1}));
  const GX=[336,474,608,746],GY_=[968,902,968,902];
  W_.forEach(([t,s,c],i)=>{const k=spr(t-.08,13,.62);if(k<=0)return;const y=lp(-120,GY_[i],k),x=GX[i];thread([[x,-40],[x,y-60]],{w:5});gear(x,y,80,12,c,(i%2?-1:1)*run_+(i%2?.26:0));icon(i,x,y,1.05);
    lab(s,x+(i-1.5)*46,lp(-300,i%2?610:690,k),36,{bg:CREAM,c:c===YE?OR2:shade(c,-.3),r:(hash(i,2)-.5)*.08,e:9})});
  // nắp mũ được dây nhấc đi
  const l=K(a+.12,.5,ei);if(l<1){at(C[0]+l*620,C[1]-l*620,1,l*.7,()=>{g.scale(1.03,1.03);cap10(R)});thread([[C[0]+l*620,-60],[C[0]+l*620,C[1]-l*620-R*1.15]],{w:8})}
  fig({x:128,y:GY+10,s:.56,who:'a',pack:false,e:on?'happy':'smile',look:[.5,-.5],hands:on?[[-116,-140],[116,-146+Math.sin(T*12)*20]]:[[-30,150],[100,-60]]});
  fig({x:958,y:GY+10,s:.56,f:-1,who:'c',pack:false,e:on?'happy':'wow',look:[.5,-.5],hands:on?[[-116,-140],[116,-146+Math.sin(T*12+2)*20]]:[[60,-10],[90,-40]]});
},{c:[540,1000]});sf(a+.1,'cloth-swoosh',.4);W_.forEach(q=>sf(q[0]+.12,'click-mechanical',.6));sf(W_[3][0]+.12,'sci-fi-powerup',.25);sf(W_[3][0]+.35,'shimmer-aha',.3)}

// 10 ─ Hai bìa vở chồng lên nhau: phần chung sáng lên
{const a=A('L08'),b=A('L08','cũng'),h=A('L08','hỗ'),q=A('L08','quá'),e=E('L08');
const bit=(i,x,y,s=1,r=0)=>at(x,y,s,r,()=>{card(-52,-34,104,68,{fill:[PAPER,'#FFE9C4','#E4F1FA','#FCE1D6'][i%4],e:7,j:3,sd:i});if(i%4===0)tx('a²+b²',0,3,34,{f:'Hand',c:RED});else if(i%4===1){for(const u of[-14,0,14])ln(-34,u,34-Math.abs(u),u,{w:5,c:DIM})}else if(i%4===2){st([[-32,20],[-12,0],[6,8],[32,-18]],{c:BL,w:6});}else{tx('Aa',0,3,40,{f:'Blk',c:GR})}});
shot(a-.18,'pull',()=>{
  still('s10',()=>{sheet('#2F7A5B');light(.26);for(let i=-1;i<20;i++){ln(i*60,-90,i*60,2100,{c:'rgba(235,255,240,'+(i%4===0?.2:.09)+')',w:i%4===0?4:2,cap:'butt'})}for(let i=-1;i<34;i++)ln(-90,i*60,1200,i*60,{c:'rgba(235,255,240,'+(i%4===0?.2:.09)+')',w:i%4===0?4:2,cap:'butt'});tx('0  1  2  3  4  5  6  7',560,1520,30,{c:'rgba(235,255,240,.4)'})});
  const k=eio(cl((T-a-.1)/(b-a-.1))),off=lp(250,0,k),lit=K(h-.1,.3),jig=k<1&&k>0?Math.sin(T*16)*4:0;cam(540,960,lp(1,1.05,lit));
  const y0=600,hh=640,w=440,Lx=212-off,Rx=428+off;
  const nb=(x,c,t,d)=>{card(x,y0,w,hh,{fill:c,e:15,j:4,sd:d+3});stitch(rr(x+16,y0+16,w-32,hh-32,14),'rgba(255,255,255,.55)',{w:4,close:true});for(let i=0;i<9;i++){const xx=d<0?x+2:x+w-2;ln(xx-14,y0+60+i*64,xx+14,y0+60+i*64,{c:'#E9E4DA',w:9,e:3})}lab(t,d<0?x+110:x+w-110,y0+92,50,{bg:CREAM,c:shade(c,-.3)})};
  nb(Lx,'#4B97D2','ĐGNL',-1);nb(Rx,'#DB6248','THPT',1);
  const ox=Rx,ow=Lx+w-Rx;if(ow>4){card(ox,y0+3,ow,hh-6,{fill:lit>0?'#FFC845':'#8E6C93',e:lit*10,j:1,a:lit>0?1:.75});if(lit>0){g.save();g.beginPath();g.rect(ox,y0,ow,hh);g.clip();rays(ox+ow/2,y0+330,30,700,14,'#FFE08A',T*.25,{e:0,rim:0});g.restore();st(rr(ox,y0+3,ow,hh-6,4),{c:'#FFF6D8',w:9,close:true,e:9})}}
  // mẩu kiến thức nằm sẵn trong phần chung / phần riêng
  for(let i=0;i<4;i++){const y=y0+200+i*118;bit(i,Lx+92,y+20,.95,(hash(i,1)-.5)*.2);}
  if(ow>150)for(let i=0;i<3;i++){const p=pop(h+i*.1,.3);if(p)bit(i,ox+ow/2,y0+216+i*116,1.25*p,(hash(i,5)-.5)*.16)}
  if(lit>.5)lab('PHẦN CHUNG',ox+ow/2,y0-26,48,{bg:PAPER,c:OR2,k:pop(h+.1),e:8});
  const N=4;for(let i=0;i<N;i++){const t=q+i*.24,u=cl((T-t)/.5);if(u>0){const x=lp(ox+ow/2,Rx+w-92,eio(u)),y=lp(y0+216+(i%3)*116,y0+220+i*112,u)-Math.sin(u*Math.PI)*120;bit(i,x,y,lp(1.2,.95,u),u*TAU*(u<1?1:0)+(hash(i,4)-.5)*.2)}}
  const wk=k<1&&T>a,g1=wk?gait(T*8,50,26):{};
  fig({x:Lx-(lit>0?56:104),y:GY,s:.88,who:'10',...g1,e:lit>0?'happy':'grit',look:[.7,lit?-.2:0],lean:lit>0?0:.26,cr:lit?0:18,hands:lit>0?[[-116,-146+Math.sin(T*9)*12],[116,-146]]:[{w:[Lx+26,1080+jig]},{w:[Lx+34,1010-jig]}],over:true});
  fig({x:Rx+w+(lit>0?56:104),y:GY,s:.88,f:-1,who:'a',...g1,e:lit>0?'happy':'grit',look:[.7,lit?-.2:0],lean:lit>0?0:.26,cr:lit?0:18,hands:lit>0?[[-116,-146-Math.sin(T*9)*12],[116,-146]]:[{w:[Rx+w-26,1080-jig]},{w:[Rx+w-34,1010+jig]}],over:true});
},{d:-1});sf(a-.14,'card-slide-1',.45);sf(b-.1,'card-place',.7);sf(h,'reveal-glass',.4);for(let i=0;i<4;i++)sf(q+i*.24+.45,'pop-organic',.4)}

// 11 ─ Nằm võng đợi, bảng LỚP 12 rơi xuống
{const a=A('L09'),d=A('L09','mười'),m=A('L09','mới'),h=A('L09','hai',2),e=A('L09','hai',3);
const roll=(x,t,c,f,ph)=>{for(const u of[-58,58]){at(x+u,GY-24,1,T*7*f,()=>{circ(0,0,26,{fill:INK,e:5});brad(0,0,8);ln(-18,0,18,0,{c:'rgba(255,255,255,.35)',w:4})})}box(x-104,GY-66,208,24,6,{fill:KR2,t:'k',e:7});const y=books(x,GY-66,6,180,{h:46,sd:ph+3,c:[c,shade(c,.3),shade(c,-.2)]});lab(t,x,y+70,50,{bg:CREAM,c:shade(c,-.3)});return y};
shot(a-.24,'tear',()=>{
  still('s11',()=>{sheet('#F0A24E');light(.28);circ(560,1090,300,{fill:'#F7C46C',e:12,n:50});circ(560,1090,210,{fill:'#FBDD93',e:9,n:44});hill(1230,150,'#B8603A',12);hill(1300,90,'#8E4329',5)});
  const hit=d+.3,kk=kick(hit,34,8),fall=T>hit;cam(540,960+kk*14,1);floor('#7FA65A');
  // cọc
  stick(190,GY-20,190,820,34);lab('LỚP 11',190,800,46,{bg:LF,c:'#173D27',e:9});stick(790,GY-20,790,820,34);
  const sw=Math.sin(T*2)*8,sag=fall?0:1;
  if(!fall){const P=crv([[194,890],[330,1090+sw],[520,1140+sw],[690,1060+sw],[786,890]]);thread([[194,890],[250,985+sw]],{w:9});thread([[786,890],[728,985+sw]],{w:9});
    const hip=[560,1096+sw];fig({hip,s:.86,who:'10',pack:false,e:'chill',f:1,lean:-1.12,nod:.5,tilt:.1,feet:[{w:[742,1000+sw]},{w:[728,1024+sw]}],kn:[1,1],hands:[{w:[340,985+sw]},{w:[470,970+sw]}],el:[-1,1]});
    const U=crv([[250,985+sw],[350,1120+sw],[530,1168+sw],[680,1098+sw],[728,985+sw]]),D=crv([[728,985+sw],[690,1140+sw],[530,1220+sw],[345,1170+sw],[250,985+sw]]);pa([...U,...D],{fill:RED,e:12});stitch(crv([[270,1040+sw],[360,1140+sw],[530,1190+sw],[680,1116+sw],[714,1040+sw]]),'#FFD9B8');
    at(486,936+sw,1,.1,()=>{pa([[-24,-34],[24,-34],[17,34],[-17,34]],{fill:SKY,e:5});ln(4,-34,20,-74,{c:RED,w:7,e:2})});
    for(let i=0;i<3;i++){const u=(T*.5+i/3)%1;tx('z',300-u*50,840-u*200,40+u*36,{f:'Blk',c:'#7A3A1C',a:Math.sin(u*Math.PI)})}}
  else{const u=cl((T-hit)/.24),q=K(m,.3),up=lp(GY-40,GY-240,q);
    const wv=Math.sin(T*3)*6;pa([...crv([[178,884],[170+wv,1010],[186,1120],[164+wv,1240],[182,1330]]),...crv([[262,1322],[230+wv,1230],[250,1110],[222+wv,1000],[208,884]])],{fill:RED,e:9});stitch(crv([[192,900],[198+wv,1010],[216,1115],[198+wv,1235],[222,1310]]),'#FFD9B8');
    const hip=[lp(560,520,q),u<1?lp(1096,GY-40,ei(u)):up];const pull=K(h-.05,.2);
    fig({hip,x:hip[0],y:GY,s:.9,who:'10',pack:true,e:'panic',sweat:T>m,look:pull?[Math.sin(T*9)*.8,0]:[.7,-.5],lean:lp(-.2,Math.sin(T*8)*.1*pull,q),feet:q<.5?[{w:[hip[0]+150,GY-4]},{w:[hip[0]+172,GY-4]}]:[[-54,0],[54,0]],hands:pull?[{w:[hip[0]-190,GY-430]},{w:[hip[0]+190,GY-440]}]:[[-110,-140],[120,-140]],over:true});
    if(T>m){const s=spr(m+.05,8,.85),yl=roll(lp(-160,128,s),'THPT',RED,1,1),yr=roll(lp(1240,950,s),'ĐGNL',BL,-1,2);
      const tl=K(h-.3,.28,eo);if(tl>0){for(const[x0,x1,f]of[[190,hip[0]-190,1],[890,hip[0]+190,-1]]){const X=lp(x0,x1,tl);thread(quad([x0,1010],[lp(x0,X,.5),1010+lp(60,4,pull)],[X,GY-435]),{w:10,c:YE});st(arcP(X,GY-435,26,17,0,TAU,18),{c:shade(YE,-.3),w:8,e:4})}}}
  }
  // bảng LỚP 12
  const by=fall?0:-lp(1000,0,ei(cl((T-d)/.3)));if(T>d){at(790,706+by,1,kk*.06,()=>{for(const x of[-110,110])thread([[x,-1000],[x,-70]],{w:9});card(-165,-88,330,176,{fill:RED2,e:16,t:'k'});stitch(rr(-149,-72,298,144,6),'#FFD9B8',{close:true});tx('LỚP 12',0,6,80,{f:'Blk',c:'#FFF2D8'})});}
  puff(790,820,hit,1.5);puff(560,GY,hit+.22,1.6);
});sf(a-.2,'cloth-swoosh',.35);sf(a-.14,'page-turn-crisp',.7);sf(d+.28,'bass-impact',.5);sf(d+.5,'thud-dull',.6);sf(m+.05,'whoosh-deep',.4);sf(h-.05,'whip-snap',.5)}

// 12 ─ Chia đôi khung: hai chồng sách kéo co, băng THỜI GIAN rách
{const a=A('L09','hai',3),p=A('L09','phân'),r=A('L09','rất'),e=E('L09');
const mon=(x,f,c,t)=>{const j=Math.sin(T*9+(f>0?0:1.5))*6;at(x,GY,1,f*-.05+Math.sin(T*9)*.012,()=>{const y=books(0,0,11,250,{h:52,sd:f+4,c:[c,shade(c,.28),shade(c,-.2)]});for(const d of[-46,46]){circ(d+f*16,-410+j*.3,38,{fill:'#fff',e:6,t:0});circ(d+f*30,-408+j*.3,17,{fill:INK,e:0,rim:0});pa([[d-48,-462+(d*f>0?26:0)],[d+48,-462+(d*f>0?0:26)],[d+48,-440+(d*f>0?0:26)],[d-48,-440+(d*f>0?26:0)]],{fill:shade(c,-.45),e:5})}
  pa([[-60,-320],[60,-320],[48,-274],[-48,-274]],{fill:INK,e:3});for(let i=0;i<5;i++)pa([[-54+i*22,-320],[-34+i*22,-320],[-44+i*22,-298]],{fill:'#fff',e:0});lab(t,0,-200,62,{bg:CREAM,c:shade(c,-.3)})})};
shot(a-.04,'cut',()=>{
  const rp=K(r-.04,.35,eo),kk=kick(r,36,6),w=Math.sin((T-a)*5.2)*lp(34,16,rp);cam(540+kk*8,960,lp(1,1.05,K(p,1.2)));
  still('s12',()=>{sheet('#4A2A33')});const gap=8+rp*46;
  const Z=d=>{const P=[];for(let i=0;i<=30;i++)P.push([540+d*gap+(hash(i,12)-.5)*64+w*.3,-90+i*72]);return P};
  for(const[d,c,x0]of[[-1,'#D9694F',-120],[1,'#4B94CB',1200]]){pa([...Z(d).map(q=>[q[0]-d*13,q[1]]),[x0,2100],[x0,-90]],{fill:PAPER,e:16});const P=[...Z(d),[x0,2100],[x0,-90]];pa(P,{fill:c,e:0,rim:0});g.save();g.clip(pth(P));for(let i=0;i<9;i++)pa([[d<0?-120:1200,300+i*200],[540,860+i*22],[540,900+i*22]],{fill:shade(c,.13),e:0,rim:0});pa([[-90,GY-46],[1170,GY-46],[1170,2100],[-90,2100]],{fill:shade(c,-.3),e:10});g.restore()}
  mon(120,1,RED,'THPT');mon(960,-1,BL,'ĐGNL');
  // băng THỜI GIAN
  const by=646,hb=112;if(T<r){const s=Math.sin(T*22)*2;at(540+w*.4,by+s,[1+.02*Math.sin(T*9),1],0,()=>{pa([[-330,-hb/2],[0,-hb/2+(T>p?20:0)],[330,-hb/2],[330,hb/2],[0,hb/2-(T>p?14:0)],[-330,hb/2]],{fill:YE,e:14});tx('THỜI GIAN',0,8,92,{f:'Blk',c:RED2});if(T>p)st([[4,-hb/2+18],[-8,-22],[10,-2]],{c:'#7A3A1C',w:5})})}
  else for(const d of[-1,1])at(540+d*(330),by,1,d*(.22*rp+.05*Math.sin((T-r)*9)*Math.exp(-(T-r)*2))*-1,()=>{const P=d<0?[[0,-56],[322,-56],[298,-20],[330,4],[300,30],[318,56],[0,56]]:[[0,-56],[-322,-56],[-346,-20],[-314,4],[-344,30],[-326,56],[0,56]];pa(P,{fill:PAPER,e:13});pa(P.map((q,i)=>i>0&&i<6?[q[0]-d*-11*1,q[1]]:q),{fill:YE,e:0});tx(d<0?'THỜI':'GIAN',d<0?150:-160,8,92,{f:'Blk',c:RED2})});
  for(const d of[-1,1]){const x=540+d*336+w*.4*(T<r?1:0);peg(x-d*14,by-6,1.6,d*1.57);st(quad([540+d*336,by],[540+d*410,by+40],[540+d*430,930]),{w:17,e:7})}
  if(T>r)for(let i=0;i<10;i++){const u=(T-r)*1.1;at(540+(hash(i,1)-.5)*400*u,by+(hash(i,2)-.6)*160*u+620*u*u,1,i+T*5,()=>pa([[-12,-8],[10,-10],[6,10]],{fill:i%2?YE:PAPER,e:4}))}
  // 2K10 bị kéo
  const x=540+w,hy=GY-420;const R_=[[lp(540,250,.98),hy+10],[lp(540,830,.98),hy+10]];
  for(const[i,d]of[[0,-1],[1,1]]){thread(quad([540+d*352,hy+40],[540+d*280,hy+34],[x+d*196,hy-8]),{w:13,c:YE});circ(540+d*352,hy+40,15,{fill:INK,e:4,rim:0});}
  fig({x,y:GY,s:1,arm:1.2,who:'10',e:T>r?'panic':'grit',sweat:true,look:[Math.sin(T*5.2)*.7,0],lean:w*.006,cr:26,feet:[[-92+w*.3,0],[92+w*.3,0]],hands:[{w:[x-200,hy-6]},{w:[x+200,hy-6]}],over:true});
  for(const d of[-1,1])st(arcP(x+d*200,hy-6,20,26,0,TAU,18),{c:shade(YE,-.3),w:10,e:4});
  for(const d of[-1,1])for(let i=0;i<3;i++){const u=(T*3+i*.33)%1;ln(x+d*(110+u*60),GY-10-i*9,x+d*(150+u*80),GY-12-i*9,{c:PAPER,w:6,a:1-u})}
});sf(a,'heartbeat-suspense',.35);sf(p,'riser-short-1s',.3);sf(r-.02,'page-turn-crisp',.9);sf(r,'record-scratch',.2);sf(r+.02,'bass-impact',.4)}

// 13 ─ Lật ngược về lớp 11: lướt tấm nền chung vào chân hai toà nhà
{const a=A('L10'),l=A('L10','lớp'),x_=A('L10','xây'),n=A('L10','nền'),c=A('L10','chung'),e=E('L10');
shot(a-.3,'pageback',()=>{
  still('s13',()=>{sheet('#A9DCEB');light(.24);cloud(520,620,1.0);cloud(90,760,.8);hill(1190,130,'#7CC0A0',9);hill(1270,100,'#5EA96F',4)});
  const kk=kick(l-.05,30,8);cam(540,960+kk*8,1);sun(884,640,76);floor('#8CC063',GY-46);
  at(226,-40,1,Math.sin(T*1.8)*.03,()=>{for(const q of[-90,90])thread([[q,0],[q,600]],{w:7});card(-150,560,300,120,{fill:OR,e:12});stitch(rr(-138,572,276,96,6),'#FFE9C2',{w:4,close:true});tx('LỚP 11',0,626,70,{f:'Blk',c:'#5A2206'})});
  const k=eio(cl((T-a+.1)/(l-a))),sx=lp(-900,110,k)+kk*8,sy=GY-128,TW=[[292,230,360,RED,'THPT',x_+.12],[798,230,360,BL,'ĐGNL',A('L10','tảng')]];
  // nét chỉ chờ sẵn
  TW.forEach(([x,w,h,col,t,t0])=>{const q=1-K(t0,.2);if(q>0)stitch([[x-w/2,sy],[x-w/2,sy-h],[x-w/2-20,sy-h],[x,sy-h-w*.52],[x+w/2+20,sy-h],[x+w/2,sy-h],[x+w/2,sy]],PAPER,{w:7,a:q*.95,dash:[20,14]});tower(x,sy+4,w,h,col,T<t0-.05?0:spr(t0-.05,13,.45),{roof:'tri',sign:t,sz:50,cols:2,rows:1,op:K(t0+.2,.3),dc:shade(col,-.35),dh:170});puff(x,sy,t0+.05,1.4)});
  // tấm bìa sóng
  pa([[sx,sy],[sx+860,sy],[sx+860,GY+4],[sx,GY+4]],{fill:KR,t:'k',e:16});for(const y of[sy+6,GY-4])ln(sx+4,y,sx+856,y,{c:shade(KR,.3),w:9,cap:'butt'});{const P=[];for(let i=0;i<=86;i++)P.push([sx+5+i*9.88,i%2?sy+13:sy+30]);st(P,{c:KR2,w:4});st(P.map(q=>[q[0],q[1]+GY-sy-42]),{c:KR2,w:4})}
  lab('NỀN TẢNG CHUNG',sx+430,sy+66,54,{bg:PAPER,c:OR2,e:6});
  const mv=k<1,hop=T>n?Math.abs(Math.sin((T-n)*6))*20:0,X=sx+430;
  if(mv){const u=(T*1.4)%1;stick(X+110,sy-190,X+40-u*150,GY+20,22)}
  fig({x:X,y:sy-hop,s:.9,who:'10',f:1,e:T>n?'happy':'smile',look:[.6,0],lean:mv?-.1:0,cr:mv?22:0,feet:mv?[[-62,0],[62,0]]:[[-30,0],[30,0]],hands:mv?[[-90,20],{w:[X+108,sy-180]}]:T>n-.05?[[-120,-144],[120,-146]]:[[-40,150],[90,-20]],over:true});
});sf(a-.28,'book-flip-2',.6);sf(a+.1,'card-slide-2',.6);sf(l-.05,'wood-hit-medium',.6);sf(x_+.15,'pop-rubber',.6);sf(A('L10','tảng')+.05,'pop-rubber',.6);sf(c+.2,'confirm-bright',.3)}

// 14 ─ Đu dây kéo áp phích khoá học lên
{const a=A('L11'),j=A('L11','tạo'),up=A('L11','lợi'),x_=A('L11','xuất'),v=A('L11','vi'),e=E('L11');
shot(a-.26,'drop',()=>{
  still('s14',()=>{sheet('#24583C');light(.3);for(let i=0;i<9;i++)pa([[i*140-60,-90],[i*140+8,-90],[i*140+8,2100],[i*140-60,2100]],{fill:'#2B6646',e:3,sa:.2,rim:0});for(let i=0;i<12;i++){const x=hash(i,1)*1080,y=540+hash(i,2)*760;star(x,y,16+hash(i,3)*12,'#3B7D59',{k:.3,n:6,e:3})}});
  cam(540,960,lp(1,1.045,K(x_-.2,1.2)));
  const k=T<up-.1?0:cl(spr(up-.1,7.5,.72),0,1.03),PW=900,PH=600,px=90,py=lp(1480,536,k),sw=kick(up+.5,6,1.6)*.012;
  // máng ròng rọc
  for(const x of[200,880])thread([[x,-60],[x,py+8]],{w:10});
  conf(540,640,x_,40,{a0:-Math.PI,v:1150,d:1.5});
  at(540,py,1,sw,()=>{g.translate(-540,-py);pa([[px-16,py-16],[px+PW+16,py-16],[px+PW+16,py+PH+16],[px-16,py+PH+16]],{fill:PAPER,e:24,sa:.5});g.drawImage(IM('p0'),px,py,PW,PH);
    [[px-8,py-10,-.7],[px+PW+8,py-10,.7],[px-8,py+PH+10,.7],[px+PW+8,py+PH+10,-.7]].forEach((q,i)=>tape(q[0],q[1],110,q[2],i%2?'#9AD0EA':'#FFD36E',K(up+.55+i*.09,.12)))});
  floor('#C98A4B',GY-30,{st:'#FFE9C2'});
  // 2K10 đu dây
  const hang=k>0?1:K(j-.02,.18,eo),wy=lp(lp(700,640,hang),1010,cl(k)),land=T>up+.48?1:0,X=112;
  thread([[70,-60],[70,k>0?wy+30:900]],{w:10,c:YE});if(T<up)lab('KÉO',lp(150,150,0),770+Math.sin(T*5)*6,46,{bg:YE,c:RED2,k:1-K(j,.15),e:8});
  if(land<1){const cr=T<j-.05?K(j-.3,.22)*40:0,ju=K(j-.05,.2,eo),y=GY-ju*(1-cl(k))*170;
    fig({x:X+40*(1-ju),y,s:.66,who:'10',e:k>0?'happy':ju>0?'grit':'smile',f:ju>0?-1:-1,look:[.6,-.6],cr,lean:0,feet:ju>0?[[-46,-20+Math.sin(T*18)*30],[30,-50-Math.sin(T*18)*30]]:[[-26,0],[26,0]],hands:ju>.3?[{w:[72,y-430]},{w:[70,y-392]}]:[[-30,150],[60,-120]],over:true})}
  else{const t0=v,hp=T>x_?Math.abs(Math.sin((T-x_)*6.5))*18:0;fig({x:X+34,y:GY+22-hp,s:.5,who:'10',e:'happy',look:[.7,-.8],hands:[[-60,130],T>x_?[116,-146]:[120,-100]],over:true});
    const sv='V-ACT 2028'.split('');sv.forEach((ch,i)=>{const q=pop(v+i*.045,.3),x=356+i*62;if(ch!==' '&&q)at(x,1262+Math.sin(i*1.1+T*3)*5,q,(hash(i,6)-.5)*.14,()=>{card(-29,-44,58,88,{fill:[OR,RED,BL,YE][i%4],e:9,j:3,sd:i});tx(ch,0,4,60,{f:'Blk',c:i%4===3?RED2:'#FFF9EC'})})});
    if(T>v)thread(quad([320,1210],[640,1236],[950,1210]),{w:5})}
});sf(a-.02,'thud-dull',.4);sf(j,'swipe-organic',.4);sf(up-.05,'whoosh-swish-large',.5);sf(up+.55,'pop-hand',.4);sf(up+.75,'pop-hand',.4);sf(x_,'success-studio',.35);sf(v,'typing-burst',.2)}
// 15 ─ Một cú máy dọc: tên lửa giấy từ rễ cây, qua lớp nền, xé toạc trần giấy
{const a=A('L12'),l=A('L12','lấy'),x_=A('L12','xây'),b=A('L12','bứt'),e=E('L12');
shot(a-.2,'page',()=>{
  const n0=A('L13'),D=kf([[a-.2,0],[l+.05,120,lin],[x_+.22,560],[b-.02,1530,ei],[b+.35,2350,eo],[n0+.6,2800,lin]]),kk=kick(b+.12,40,7);cam(540+kk*12,960,1);const Y=y=>y+D;
  // trời (sau trần giấy) → trần → trời ngày → nền → đất
  sheet('#2B5E9E');for(let i=0;i<30;i++){const y=Y(-2700+hash(i,2)*1900);if(y>-60&&y<1980)star(hash(i,1)*1080,y,12+hash(i,3)*20,i%3?YE:PAPER,{e:4})}
  const cy=Y(-1010);if(cy<=-200)sheet('#8CCBE6');
  if(cy>-200){const ED=o=>{const P=[];for(let i=0;i<=42;i++)P.push([-90+i*30,cy+o+(hash(i,o?8:44)-.5)*(o?16:34)]);return[...P,[1170,cy+3200],[-90,cy+3200]]};pa(ED(0),{fill:PAPER,e:18});pa(ED(26),{fill:'#8CCBE6',e:0});
    // lỗ thủng
    if(T>b-.05){const q=K(b-.02,.18,eo),P=[];for(let i=0;i<22;i++){const an=i/22*TAU;P.push([540+Math.cos(an)*(i%2?235:178)*q,cy+130+Math.sin(an)*(i%2?170:128)*q])}pa(P,{fill:PAPER,e:12});pa(P.map(p=>[lp(540,p[0],.84),lp(cy+130,p[1],.84)]),{fill:'#2B5E9E',e:0});}
    for(const[x,y,s]of[[170,-300,1.2],[900,-160,1.1],[300,120,.8],[860,330,.9]])if(Y(y)>-120&&Y(y)<2050)cloud(x,Y(y),s);
    for(let i=0;i<3;i++){}}
  const gy=Y(560);if(gy<2100){hill(gy-60,120,'#7CC0A0',9);
    // các lớp nền bìa sóng
    ['#C99B65','#E0B47C','#B88650','#D9A868'].forEach((c,i)=>{const y=gy+i*84,k=eio(cl((T-(x_-.28-(3-i)*.07))/.26)),dx=(i%2?1:-1)*(1-k)*1200;pa([[-90+dx,y],[1170+dx,y],[1170+dx,y+88],[-90+dx,y+88]],{fill:c,t:'k',e:12});const P=[];for(let j=0;j<=110;j++)P.push([-60+dx+j*11,y+(j%2?20:44)]);st(P,{c:shade(c,-.28),w:4})});
    const sy=gy+336;pa([[-90,sy],[1170,sy],[1170,sy+2400],[-90,sy+2400]],{fill:'#7A4A2C',t:'k',e:12});pa([...crv([0,1,2,3,4,5,6].map(i=>[-120+i*220,sy+300+hash(i,3)*90]),8),[1200,sy+2400],[-120,sy+2400]],{fill:'#633822',t:'k',e:9});
    for(let i=0;i<16;i++)circ(hash(i,1)*1080,sy+120+hash(i,2)*1100,14+hash(i,3)*22,{fill:['#A87A54','#C9A27A','#8E5E3C'][i%3],e:5,n:9});
    // rễ
    const root=(P,w)=>{const C=crv(P,9),L=[],R_=[];C.forEach((q,i)=>{const n=C[Math.min(i+1,C.length-1)],m=C[Math.max(i-1,0)],an=Math.atan2(n[1]-m[1],n[0]-m[0])+Math.PI/2,k=w*Math.pow(1-i/C.length,.8)*(1+.12*Math.sin(i*1.7))+2;L.push([q[0]+Math.cos(an)*k,q[1]+Math.sin(an)*k]);R_.unshift([q[0]-Math.cos(an)*k,q[1]-Math.sin(an)*k])});pa([...L,...R_],{fill:'#D39A62',t:'w',e:9})};
    for(const d of[-1,1]){const X=x=>540+d*x;root([[X(330),sy+120],[X(420),sy+260],[X(400),sy+400],[X(500),sy+560]],17);root([[X(262),sy+190],[X(196),sy+330],[X(236),sy+470],[X(180),sy+640]],18);root([[X(190),sy-20],[X(290),sy+120],[X(262),sy+290],[X(350),sy+450],[X(330),sy+680]],40)}
    const cr=(x,y,c,r)=>at(x,y,1,r,()=>{pa(crv([[-44,0],[0,-16],[44,0],[22,96],[0,168],[-22,96],[-44,0]],6),{fill:c,e:9});for(const q of[30,66,100])ln(-20,q,6,q+5,{c:shade(c,-.25),w:5});for(const d of[-22,0,22])pa([[d*.4-6,-8],[d*1.7,-76],[d*.4+6,-8]],{fill:LF,e:4})});cr(150,sy+250,OR,.12);cr(930,sy+330,OR,-.1);}
  // tên lửa + 2K10
  const q=T<l?Math.sin(T*22)*3:0,bx=540+Math.sin(T*3)*8+q,by=lp(1000,790,K(a,1.1))-K(b-.05,.25)*30,fl=1+.25*Math.sin(T*38);
  const TG=[['LẤY GỐC',l,LF],['XÂY NỀN',x_,OR],['BỨT PHÁ ĐIỂM SỐ',b,RED]];
  if(T>b){conf(bx,by-120,b,34,{a0:-Math.PI*1.1,sp:Math.PI*1.2,v:900,d:1.5});const u=T-b;for(let i=0;i<8;i++){const an=i/8*TAU;at(540+Math.cos(an)*(160+u*900),lp(300,360,u)+Math.sin(an)*(120+u*700)+500*u*u,1,i+u*6,()=>pa([[-40,-24],[34,-34],[44,20],[-20,38]],{fill:i%2?PAPER:'#8CCBE6',e:8}))}}
  pa([[bx-54,by+186],[bx,by+186+150*fl],[bx+54,by+186]],{fill:RED,e:8});pa([[bx-34,by+186],[bx,by+186+98*fl],[bx+34,by+186]],{fill:YE,e:4});
  thread([[bx,by+190],[bx+Math.sin(T*4)*8,by+300],[bx,by+640]],{w:6});
  TG.forEach(([s,t,c],i)=>{const k=pop(t-.03,.3);if(k)lab(s,bx+Math.sin(T*4+i)*9,by+350+i*106,i===2?64:62,{bg:CREAM,c:shade(c,-.28),st:c,k,r:Math.sin(T*3+i*2)*.025,e:12})});
  const wv=Math.sin(T*14)*.25;for(const d of[-1,1]){st(quad([bx+d*92,by+20],[bx+d*180,by+(T>b?10:70)],[bx+d*(T>b?204:176),by+(T>b?-110:-10)+wv*40]),{w:14,e:6});circ(bx+d*(T>b?204:176),by+(T>b?-110:-10)+wv*40,13,{fill:INK,e:3,rim:0})}
  for(const d of[-1,1])pa([[bx+d*84,by+60],[bx+d*158,by+190],[bx+d*148,by+226],[bx+d*70,by+176]],{fill:RED,e:9});
  pa(crv([[bx-96,by+60],[bx-100,by-60],[bx-62,by-178],[bx,by-248],[bx+62,by-178],[bx+100,by-60],[bx+96,by+60],[bx+72,by+190]],8).concat([[bx-72,by+190]]),{fill:PAPER,e:15});
  pa([...crv([[bx-66,by-170],[bx-36,by-218],[bx,by-250],[bx+36,by-218],[bx+66,by-170]],6),[bx,by-150]],{fill:OR,e:5});stitch([[bx-84,by+130],[bx+84,by+130]],RED);circ(bx,by-14,88,{fill:OR2,e:6,n:40});circ(bx,by-14,74,{fill:'#BDE3F4',e:0,n:40});
  g.save();g.beginPath();g.rect(bx-150,by-300,300,360-0);g.clip();head([bx,by+6],54,1,Math.sin(T*3)*.06,{who:'10',e:T>b?'happy':'smile',look:[.1,-.3]});g.restore();
});sf(a-.18,'page-turn-crisp',.4);sf(a+.1,'riser-short-1s',.3);sf(l-.05,'pop-organic',.5);sf(x_-.2,'card-slide-1',.4);sf(x_-.03,'pop-organic',.5);sf(b-.03,'page-turn-crisp',.7);sf(b,'explosion-cinematic',.18);sf(b+.02,'pop-organic',.4)}

// 16 ─ Cáp treo: đi dây trên hai tấm ảnh thật của khoá
{const a=A('L13'),b=A('L13','làm'),e=A('L13','và');
shot(a-.16,'pull',()=>{
  still('s16',()=>{sheet('#F4B59B');light(.22);cloud(170,640,.95,{fill:'#FFE3D2'});hill(1130,190,'#D98468',21);hill(1290,120,'#B95B45',4)});cam(540,960,1);sun(860,640,66);floor('#8A3F30',GY+36,{st:'#F6C9A8'});
  const PS=596,k=eio(cl((T-b+.35)/.6)),sc=k*900,Yl=806,sag=x=>Yl+10*Math.sin(cl(x/1080)*Math.PI)+Math.sin(T*3)*2;
  thread([[-40,Yl-8],[540,sag(540)],[1120,Yl-8]],{w:11,c:'#FFF0CF'});
  [['p1',540],['p2',1440]].forEach(([id,x0],i)=>{const x=x0-sc+(i?0:(1-K(a-.1,.45,eo))*300);if(x<-420||x>1500)return;at(x,Yl+4,1,Math.sin(T*2.4+i)*.012+Math.sin(k*Math.PI)*.07,()=>{pa([[-PS/2-13,16],[PS/2+13,16],[PS/2+13,PS+42],[-PS/2-13,PS+42]],{fill:PAPER,e:22,sa:.45});g.drawImage(IM(id),-PS/2,29,PS,PS);for(const d of[-1,1])peg(d*PS*.31,12,1.4)})});
  for(let i=0;i<3;i++){const x=90+i*900-sc;if(x>-100&&x<1180)at(x,Yl,1,Math.sin(T*3+i)*.08,()=>{pa([[-38,8],[38,8],[30,150],[0,122],[-30,150]],{fill:[BL,YE,LF][i],e:9});peg(0,14,1.1)})}
  const ph=T*7.4,wb=Math.sin(T*3.4)*.09,y=sag(540)-10;
  fig({x:540,y,s:.5,who:'10',...gait(ph,44,22),e:'smile',look:[.5,.4],lean:wb,sh:0,hands:[[-104,40+wb*200],[112,40-wb*200]],over:true});
  at(544,y-262+ -wb*0,1,wb*1.6,()=>{});
});sf(a-.12,'card-slide-2',.45);sf(b-.3,'swipe-organic',.45);sf(b+.2,'camera-shutter',.25)}

// 17 ─ Thước đo chiều cao: lớn dần rồi bước qua cổng lớp 12
{const a=A('L13','và'),t2=A('L13','nâng'),t3=A('L13','năng'),b=A('L13','trước'),c=A('L13','bước',2),e=E('L13');
const GR_=[.5,.68,.92];
shot(a-.22,'page',()=>{
  still('s17',()=>{sheet('#F8D98C');light(.2);for(let i=0;i<10;i++)for(let j=0;j<9;j++)circ(60+i*120+(j%2)*60,540+j*110,9,{fill:'#FBE7B4',e:2,n:10})});
  const pan=K(b-.25,.7)*900;cam(540+pan,960,1);g.save();g.translate(pan,0);still('s17');g.restore();
  pa([[-90,GY-46],[2300,GY-46],[2300,2100],[-90,2100]],{fill:'#4C8FC4',e:12});stitch([[-60,GY-26],[2300,GY-26]],'#D9EEFB');{const f=[];for(let i=0;i<=18;i++)f.push(...arcP(-30+i*130,1580,68,46,Math.PI,TAU,8));pa([...f,[2310,2100],[-90,2100]],{fill:shade('#4C8FC4',-.16),e:12})}
  // thước
  const rx=640;pa([[rx,560],[rx+150,560],[rx+150,GY-46],[rx,GY-46]],{fill:WOOD,t:'w',e:12});for(let i=0;i<37;i++){const y=GY-60-i*20;ln(rx+5,y,rx+(i%5?34:66),y,{w:i%5?4:7,c:'#7A4A22',cap:'butt'})}for(const q of[600,1270])brad(rx+110,q,11);
  const gs=[a+.02,t2-.05,t3-.05],s=GR_[0]+(GR_[1]-GR_[0])*spr(gs[1],13,.45)+(GR_[2]-GR_[1])*spr(gs[2],13,.45),top=q=>GY-556*q;
  GR_.forEach((q,i)=>{const p=K(gs[i]+.16,.18,eo);if(p>0){ln(rx+150-10,top(q),rx+150-10-200*p,top(q),{c:[BL,OR2,RED][i],w:10,e:3});star(rx+108,top(q)-34,26*pop(gs[i]+.3),[BL,OR,RED][i])}});
  // chậu cây lớn cùng
  at(866,GY-20,1,0,()=>{const h=lp(70,470,cl((s-.5)/.42));cur([[0,-90],[14,-90-h*.5],[0,-90-h]],{c:GR,w:13,e:5});const n=2+Math.floor(cl((s-.5)/.42)*4.99);for(let i=0;i<n;i++){const y=-90-h*(1-i/7),d=i%2?1:-1;pa(crv([[4,y],[d*46,y-44],[d*88,y-26],[d*48,y+8],[4,y]],6),{fill:i%3?LF:GR,e:6})}pa([[-62,-96],[62,-96],[44,0],[-44,0]],{fill:RED,e:9});box(-72,-118,144,32,5,{fill:shade(RED,.12),e:6})});
  // cổng
  at(1500,0,1,0,()=>{for(const d of[-230,230]){card(d-44,790,88,GY-46-790+30,{fill:RED,e:13});stitch(rr(d-32,804,64,GY-100-790,4),'#FFD9B8',{close:true,w:3})}pa([[-320,800],[320,800],[290,640],[0,590],[-290,640]],{fill:BL2,e:16});stitch([[-296,784],[296,784]],'#D9EEFB');tx('LỚP 12',0,716,104,{f:'Blk',c:'#FFF6E4'});for(let i=0;i<9;i++){const x=-180+i*45;pa([[x-20,806+Math.sin(i/8*Math.PI)*26],[x+20,806+Math.sin((i+.5)/8*Math.PI)*26],[x,850+Math.sin(i/8*Math.PI)*26]],{fill:[YE,LF,OR][i%3],e:4})}});
  const mv=T>b-.05,X=kf([[b-.05,480],[c+.35,1470,lin],[e+.7,1640,lin]]),jp=gs.slice(1).reduce((q,t)=>q+Math.max(0,Math.sin(cl((T-t)/.3)*Math.PI))*44,0);
  fig({x:mv?X:480,y:GY-jp,s,who:'10',...(mv?gait((X-480)/62,64,38):{}),e:mv?'smile':jp>4?'happy':'smile',look:mv?[.6,-.1]:[.4,-.4],hands:mv?undefined:jp>4?[[-116,-146],[116,-146]]:[[-40,96],[44,96]],lean:mv?.05:0,el:mv?[0,0]:[1,1]});
});sf(a-.18,'page-turn-crisp',.45);[t2,t3].forEach(t=>{sf(t-.03,'pop-rubber',.55);sf(t+.15,'pluck-soft',.4)});sf(b-.1,'swipe-organic',.35);sf(c+.2,'confirm-bright',.3)}

// 18 ─ Chạy trong đồng hồ cát giấy vụn
{const a=A('L14'),m=A('L14','mới'),t_=A('L14','thời'),e=E('L14');
shot(a-.12,'shut',()=>{
  still('s18',()=>{burst(540,955,'#A83A28','#B74A35',16,.05);light(.34)});
  const p=cl((T-a)/(e-a+.4)),sh=Math.sin(T*24)*lp(0,5,K(m,.4)),tl=Math.sin(T*3)*.02+kick(t_,26,6)*.05;floor('#5E2219',GY-20,{st:'#E9A184'});
  at(540,960,lp(1,1.05,K(m,1.2)),tl,()=>{g.translate(-540+sh,-960);
    const prof=y=>{const u=Math.abs(y-958)/392;return 26+264*Math.pow(cl(u),.62)*(u>.86?1-.12*(u-.86)/.14:1)},G=(y0,y1,o=0)=>{const L=[],R=[];for(let i=0;i<=30;i++){const y=lp(y0,y1,i/30);L.push([540-prof(y)+o,y]);R.unshift([540+prof(y)-o,y])}return[...L,...R]};
    for(const x of[214,866])stick(x,580,x,1330,36);
    const O=G(572,1344);pa(O,{fill:'#D3ECF5',e:18,rim:5});
    // cát trên
    const ty=lp(820,885,p);g.save();g.clip(pth(O));const S1=[];for(let i=0;i<=20;i++){const x=240+i*30,d=Math.abs(x-540)/300;S1.push([x,ty+(1-d)*lp(20,70,p)+Math.sin(i*2+T*6)*4])}pa([...S1,[840,962],[240,962]],{fill:YE,e:6});for(let i=0;i<60;i++){const x=250+hash(i,1)*580,u=(hash(i,2)+T*.25)%1;at(lp(x,540,u*.6),lp(ty+30,975,u),1,i+T,()=>pa([[-9,-8],[9,-9],[8,9],[-9,8]],{fill:[OR,RED,PAPER,BL,LF][i%5],e:2}))}
    // dòng chảy + đống dưới
    for(let i=0;i<14;i++){const u=(i/14+T*1.9)%1;at(540+Math.sin(i*9)*9,lp(950,1330,u*u*.6+u*.4),1,i+T*8,()=>pa([[-8,-8],[8,-8],[8,8],[-8,8]],{fill:[OR,YE,RED,PAPER][i%4],e:2}))}
    const hy=lp(1290,1130,p);pa(crv([[230,1360],[360,lp(1345,1270,p)],[540,hy],[720,lp(1345,1270,p)],[850,1360]],10),{fill:YE,e:8});for(let i=0;i<26;i++){const x=(hash(i,5)-.5),y=1345-hash(i,6)*(1345-hy)*(1-Math.abs(x)*1.7);at(540+x*470,y,1,i,()=>pa([[-9,-8],[9,-9],[8,9],[-9,8]],{fill:[OR,RED,PAPER,BL][i%4],e:2}))}g.restore();
    // người chạy
    const fy=ty+lp(28,66,p);fig({x:540+Math.sin(T*5)*26,y:fy,s:.43,who:'10',...run(T*17,92,74),e:'panic',sweat:true,look:[.4,.3],sh:0});
    // bóng kính
    g.save();g.clip(pth(O));for(const[x,w]of[[330,34],[388,14]])pa([[x,590],[x+w,590],[x+w+70,900],[x+70-0,900]],{fill:'#fff',e:0,rim:0,t:0,a:.4});pa([[352,1330],[386,1330],[440,1040],[420,1040]],{fill:'#fff',e:0,rim:0,t:0,a:.4});g.restore();st(O,{c:'#F6FCFF',w:10,close:true,e:5});
    for(const y of[534,1332]){box(170,y,740,52,12,{fill:WOOD,t:'w',e:14});stitch([[196,y+26],[884,y+26]],'#fff',{w:4})}
    lab('LỚP 12',540,1358,52,{bg:RED2,c:'#FFF2D8',st:'#FFD9B8',e:10})});
},{c:[1570,1000]});for(let i=0;i<8;i++)sf(a+i*(e-a)/8,'tick-single',.35);sf(m,'heartbeat-suspense',.4);sf(t_,'warning-alert',.12)}

// 19 ─ Điện thoại giấy: bấm Tin nhắn, gõ, nhận trả lời
{const a=A('L15'),k=A('L15','kênh')-.12,b=A('L15','để'),r=A('L15','tư'),c=A('L15','vào'),e=E('L15');
shot(a-.3,'drop',()=>{
  still('s19',()=>{sheet('#F6C453');light(.24);for(let i=0;i<7;i++)at(100+hash(i,1)*900,560+i*120,1,(hash(i,2)-.5)*.6,()=>{pa([[-70,-44],[70,-44],[70,44],[-10,44],[-40,76],[-38,44],[-70,44]],{fill:'#FAD67E',e:4})})});
  const sw=K(k+.1,.26),kk=kick(k,30,9);cam(540,960+kk*5,lp(1,1.05,sw));floor('#E2803F',GY-46);
  const px=640,py=946+kk*4;at(px,py,1,-.018,()=>{
    box(-262,-404,524,850,62,{fill:INK,e:26,sa:.5});box(-242,-384,484,810,44,{fill:PAPER,e:0});g.save();g.clip(pth(rr(-242,-384,484,810,44)));
    at(-sw*500,0,1,0,()=>{ // hồ sơ
      circ(0,-196,132,{fill:OR,e:8,n:44});g.save();g.beginPath();g.arc(0,-196,122,0,TAU);g.clip();g.drawImage(IM('av'),-124,-320,248,248);g.restore();
      tx('2K10 - Vừa Học Vừa Chill',0,-26,34,{f:'Blk'});tx('@2k10.vuahocvuachill',0,20,31,{f:'Cap',c:'#8A6F52'});
      box(-214,62,200,84,14,{fill:RED,e:6});tx('Follow',-114,106,36,{f:'Blk',c:'#fff'});const p=1-.1*Math.exp(-Math.abs(T-k)*16);at(114,104,p,0,()=>{box(-102,-42,204,84,14,{fill:T>k?OR:CREAM,e:T>k?2:8});tx('Tin nhắn',0,3,38,{f:'Blk',c:T>k?'#fff':INK})});
      for(let i=0;i<6;i++){const x=-214+(i%3)*146,y=178+(i/3|0)*172;box(x,y,136,160,8,{fill:[SKY,PK,'#F9DDB0','#BFDFA9',YE,'#CFC1E6'][i],e:3});at(x+68,y+150,1,0,()=>fig({x:0,y:0,s:.2,who:i%2?'a':'10',sh:0,e:'happy',hands:i%3?[[-110,-140],[110,-140]]:undefined,seed:i}))}});
    at((1-sw)*500,0,1,0,()=>{ // khung chat
      box(-242,-384,484,146,0,{fill:OR,e:8});circ(-172,-300,46,{fill:PAPER,e:4});g.save();g.beginPath();g.arc(-172,-300,42,0,TAU);g.clip();g.drawImage(IM('av'),-215,-343,86,86);g.restore();tx('2K10 - Vừa Học',46,-316,33,{f:'Blk',c:'#5A2206'});tx('Vừa Chill',46,-274,33,{f:'Blk',c:'#5A2206'});
      const msg=(L,y,me,t0,z=38)=>{const q=pop(t0,.28);if(!q)return;const w=Math.max(...L.map(s=>tw(s,z,'Cap')))+52,h=L.length*z*1.32+34;at(me?218:-218,y,q,0,()=>{pa([...rr(me?-w:0,0,w,h,26)],{fill:me?BL:'#F3DDB6',e:7});L.forEach((s,i)=>tx(s,me?-w/2:w/2,17+z*.68+i*z*1.32,z,{f:'Cap',c:me?'#fff':INK}))})};
      const sd=b+.32;msg(['Tư vấn giúp em','khóa 2K10 với ạ!'],-212,true,sd);
      if(T>sd+.2&&T<r+.34)at(-218,-60,pop(sd+.2,.2),0,()=>{box(0,0,130,66,30,{fill:'#F3DDB6',e:5});for(let i=0;i<3;i++)circ(35+i*30,33-Math.max(0,Math.sin(T*12-i))*9,9,{fill:DIM,e:0,n:12})});
      msg(['Chào 2K10!','Kênh tư vấn','cho em ngay nhé'],-60,false,r+.34);msg(['Dạ, em vào lớp sớm!'],160,true,c+.1,36);
      box(-222,328,444,76,36,{fill:CREAM,e:4});const full='Tư vấn giúp em khóa…',n=T<sd?Math.floor(cl((T-k-.2)/(sd-k-.25))*full.length):0;tx(n?full.slice(0,n):'Nhắn tin…',-192,369,32,{f:'Cap',al:'left',c:n?INK:'#B39A78'});circ(184,366,30,{fill:OR,e:3});pa([[172,350],[200,366],[172,382],[178,366]],{fill:'#fff',e:0})});
    g.restore();box(-60,-370,120,24,12,{fill:INK,e:0})});
  if(T>c+.15)for(let i=0;i<7;i++){const u=(T-c-.15-i*.05)/.8;if(u>0&&u<1){const s=1+hash(i,2);at(i%2?px+290+hash(i,1)*70:px-330+hash(i,1)*40,1180-u*520,s*(1-u*.3),Math.sin(T*6+i)*.3,()=>pa(crv([[0,18],[-20,-2],[-11,-17],[0,-7],[11,-17],[20,-2],[0,18]],5),{fill:i%2?RED:OR2,e:5,a:(1-u)*3}))}}
  // 2K10 đưa que kem tay chỉ bấm nút
  const go=K(a-.05,k-a),bk=K(k+.1,.3,ei),fx=lp(lp(520,px+108,go),430,bk)+Math.abs(T-k)*0,fy=lp(lp(1240,py+118,go),1500,bk);
  const f_=fig({x:188,y:GY+20,s:1.02,who:'10',e:T>c?'happy':T>k?'wow':'smile',look:[.8,T>k?-.2:.1],lean:.06,hands:T>k+.35?(T>c?[[-116,-146+Math.sin(T*11)*12],[60,150]]:[[-36,160],[50,120]]):[[-36,160],{w:[336,1190]}],over:true});
  if(bk<1)hand(fx,fy,.8,lp(-.62,-.9,bk),{l:470,c:OR});
});sf(a-.1,'thud-dull',.35);sf(k,'click-mouse-1',.9);sf(k+.12,'swipe-studio',.35);sf(k+.3,'typing-burst',.35);sf(b+.32,'pop-message',.6);sf(r+.34,'ding-notification',.4);sf(c+.1,'pop-message',.5)}

// 20 ─ Mở màn: mọi cánh cửa bật lại, trứng nở, nguyện vọng 1
{const a=A('L16'),t=A('L16','tự'),c=A('L16','chinh'),n=A('L16','nguyện'),e=E('L16');
shot(a-.4,'curtain',()=>{
  still('s20',()=>{burst(540,900,'#F7B23F','#FBC765',18,.06);light(.2);hill(1230,120,'#E98B4B',4)});
  cam(540,960,lp(1.05,1,K(a,1.5)));floor('#5FA35F',GY-46);const J=i=>T>n?Math.abs(Math.sin((T-n)*6+i))*22*Math.exp(-(T-n)*.35):0;
  [[118,170,300,LF,'dome'],[322,170,380,PK,'flat'],[540,206,400,BL,'tri'],[758,170,370,'#EE8A5A','dome'],[964,170,300,RED,'tri']].forEach(([x,w,h,col,r],i)=>{const t0=a+.12+Math.abs(i-2)*.13;tower(x,GY-40,w,h,col,spr(t0,12,.48),{roof:r,rows:1,cols:2,op:K(t0+.25,.3),dh:180});puff(x,GY-36,t0+.05,1.2)});
  conf(540,760,n,40,{v:1150,d:1.7});
  // biển nguyện vọng 1
  const up=spr(n-.12,12,.5),jy=J(0);
  const F=fig({x:540,y:GY-jy,s:.98,who:'10',e:T>c?'happy':'smile',look:[0,-.1],hands:T>n-.2?[{w:[430,lp(1060,820,cl(up))-jy]},{w:[650,lp(1060,820,cl(up))-jy]}]:[[-60,130],[60+Math.sin(T*9)*20,60]],over:true});
  if(up>0)at(540,lp(1080,738,up)-jy,lp(.3,1,cl(up)),Math.sin(T*3)*.015,()=>{for(const d of[-1,1])star(d*380,0,66,YE,{e:9,rot:T*.7*d});card(-352,-76,704,152,{fill:RED,e:18,j:4});stitch(rr(-336,-60,672,120,6),'#FFD9B8',{close:true});tx('NGUYỆN VỌNG 1',0,6,71,{f:'Blk',c:'#FFF6E4'})});
  // trứng nở thành gà con đội mũ
  [[150,1404,1.05],[312,1424,.9],[772,1424,.92],[930,1404,1.05]].forEach(([x,y,s],i)=>{const h=c+i*.12,k=pop(h,.3);if(T<h)egg(x+Math.sin(T*26+i)*3*cl((T-h+.5)*3),y-46*s,s,[PAPER,'#FBD9C0'][i%2],Math.sin(T*20+i)*.06,1);else{chick(x,y-6*s-J(i)*.6,s*lp(.7,1.12,k),1,i);basketish(x,y,s)}});
  if(T>n)for(let i=0;i<34;i++){const u=((T-n)*.36+hash(i,7))%1;if((T-n)*.36+hash(i,7)<1&&u<hash(i,7)+0)continue;const x=40+hash(i,3)*1000+Math.sin(T*2+i)*26;at(x,500+u*1000,[Math.cos(T*5+i),1],T*2+i,()=>pa(i%3?[[-10,-13],[10,-12],[9,13],[-10,12]]:disc(0,0,10,10),{fill:[OR,BL,RED,PAPER,LF][i%5],e:5,a:cl((1-u)*5)*cl((T-n)*4)}))}
  const z=pop(e+.75,.35);if(z)lab('@2k10.vuahocvuachill',540,582,46,{bg:PAPER,c:OR2,k:z,r:-.02,e:12});
  drape(.0001+.0);if(T>a)sideDrape();
});sf(a-.4,'cloth-swoosh',.45);for(let i=0;i<5;i++)sf(a+.15+i*.07,i%2?'pop-rubber':'pop-hand',.3);sf(c,'pop-organic',.4);sf(c+.24,'pop-organic',.4);sf(n-.05,'reveal-glass',.4);sf(n,'crowd-applause-short',.35);sf(e+.62,'wood-hit-medium',.6);sf(e+.7,'shimmer-aha',.5)}
const basketish=(x,y,s)=>{for(const d of[-1,1])at(x+d*34*s,y-6,s*.8,d*.3,()=>pa([[-32,-6],[-18,-20],[-6,-4],[8,-20],[20,-6],[32,-14],[26,20],[0,28],[-26,20]],{fill:d<0?PAPER:'#FBD9C0',e:5}))};
const sideDrape=()=>{const h=drapeHalf();g.save();shadow(20,.45);g.drawImage(h,-60,0,130,H+40);g.translate(W,0);g.scale(-1,1);g.drawImage(h,-60,0,130,H+40);g.restore()};
const END=E('L16')+2.7;
// Vương miện Empire: miếng giấy vàng treo chỉ; hết lời thì chỉ đứt, rơi xuống thành logo kết
function crown(){const t0=E('L16')+.36,u=cl((T-t0)/.28),land=t0+.28,k=ei(u),q=T>land?Math.exp(-(T-land)*7)*Math.cos((T-land)*24):0,w=lp(108,196,k),y=lp(250,462,k),sw=Math.sin(T*1.5)*.035*(1-k);
  if(T>land){const p=pop(land,.35);rays(540,y-78,122,lp(122,158,p),16,'#FFF3CF',T*.35,{e:5});}
  if(k<=0)thread([[540,-20],[540+Math.sin(sw)*-90,y-86]],{w:5,c:'#FFF3D6',e:4});else if(T<land+.3)thread([[540,-20],[548+Math.sin(T*20)*8,lp(160,-20,cl((T-t0)/.4))]],{w:5,c:'#FFF3D6'});
  crownAt(540,y,w,sw,1+.14*q,1-.14*q)}

// ---------- phụ đề: | xuống dòng, *đỏ cam*, _xanh_ ----------
const CUE=[[0,'Chỉ *all* *in*|vào *THPT*'],[A('L01','là'),'là *2K10* đang'],[A('L01','tự'),'*tự* *thu* *hẹp*|*cơ* *hội* đấy!'],
[A('L02'),'*2K10* ơi, các bạn|đã bao giờ nghĩ đến'],[A('L02','trường'),'trường hợp mình dành|*cả* *năm* *lớp* *12*'],[A('L02','để'),'để ôn thi|_tốt_ _nghiệp_ _THPT,_'],
[A('L03'),'nhưng kết quả thi lại|*không* *đạt* *được*'],[A('L03','mức'),'mức điểm|*kỳ* *vọng* chưa?'],
[A('L04'),'Nếu chỉ tập trung|vào *một* *kỳ* *thi,*'],[A('L04','các'),'các bạn có thể *bỏ* *lỡ*|những *cơ* *hội*'],[A('L04','xét'),'xét tuyển|phù hợp khác.'],
[A('L05'),'Đó cũng là lý do|nhiều học sinh lựa chọn'],[A('L05','ôn'),'ôn thi _ĐGNL_|*song* *song*'],[A('L05','với'),'với kỳ thi|tốt nghiệp *THPT.*'],
[A('L06'),'Việc ôn _ĐGNL_|không chỉ giúp các bạn'],[A('L06','có'),'có *thêm* *cơ* *hội*|xét tuyển'],[A('L06','tại'),'tại những trường chấp nhận|kết quả kỳ thi này,'],
[A('L07'),'mà còn giúp *củng* *cố*|kiến thức phổ thông,'],[A('L07','phát'),'phát triển|*tư* *duy* *logic,*'],[A('L07','khả'),'khả năng *đọc* *hiểu*|và *xử* *lý* *thông* *tin.*'],
[A('L08'),'Đặc biệt, nhiều kiến thức|ôn thi _ĐGNL_'],[A('L08','cũng'),'cũng có thể *hỗ* *trợ*'],[A('L08','quá'),'quá trình ôn thi|tốt nghiệp *THPT.*'],
[A('L09'),'Tuy nhiên, nếu *đợi*|*đến* *lớp* *12*'],[A('L09','mới'),'mới bắt đầu ôn song song|*cả* *hai* *kỳ* *thi,*'],[A('L09','hai',3),'2K10 sẽ phải đối mặt|với *áp* *lực*'],[A('L09','phân'),'*phân* *bổ* *thời* *gian*|rất lớn.'],
[A('L10'),'Vậy tại sao không tận dụng|*ngay* *năm* *lớp* *11*'],[A('L10','để'),'để xây dựng *nền* *tảng*|kiến thức chung?'],
[A('L11'),'Để giúp *2K10* tạo lợi thế|*ngay* *từ* *lớp* *11,*'],[A('L11','empire'),'*Empire* *Team*|đã xây dựng khóa học'],[A('L11','xuất'),'*XUẤT* *PHÁT* *SỚM*|*V-ACT* *2028*'],
[A('L12'),'với lộ trình *bài* *bản:*'],[A('L12','lấy'),'*lấy* *gốc* - *xây* *nền* -|*bứt* *phá* *điểm* *số,*'],
[A('L13'),'giúp các bạn *củng* *cố*|kiến thức phổ thông,'],[A('L13','làm'),'làm quen với|_tư_ _duy_ _ĐGNL_'],[A('L13','và'),'và từng bước|*nâng* *cao* *năng* *lực*'],[A('L13','trước'),'trước khi bước vào|năm học cuối cấp.'],
[A('L14'),'*Đừng* *đợi* đến lớp 12'],[A('L14','mới'),'mới bắt đầu *chạy* *đua*|*với* *thời* *gian!*'],
[A('L15'),'*Nhắn* *tin* về kênh'],[A('L15','để'),'để được *tư* *vấn*|và vào lớp *sớm* nhé.'],
[A('L16'),'Chúc *2K10* tự tin'],[A('L16','chinh'),'chinh phục|*nguyện* *vọng* *1* mơ ước!'],[E('L16')+.3,'']];
