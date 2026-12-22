// Mốc theo lời đọc: A('L05','luyện') = lúc bắt đầu từ đó (lần xuất hiện thứ n)
const TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nrm=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
function A(l,w,n=1){const L=TL[l];if(!w)return L.start;for(const q of L.words)if(nrm(q.w)===w&&--n===0)return q.start;throw Error('không thấy từ '+w+' trong '+l)}
const E=l=>TL[l].end;
const em=document.getElementById('em');const SFX=[],sf=(t,id,gain=1)=>SFX.push({t:+t.toFixed(3),id,gain});
const SH=[],CAM={x:540,y:960,z:1,r:0};
const cam=(x,y,z,r=0)=>{CAM.x=x;CAM.y=y;CAM.z=z;CAM.r=r;zone();g.translate(540,960+DY);g.rotate(r);g.scale(z,z);g.translate(-x+Math.sin(T*.9)*4,-y+Math.cos(T*.7)*4)};
// tr: chuyển cảnh VÀO cảnh này: cut | whipL | whipR | wipe | up
const shot=(t0,tr,draw)=>SH.push({t0,tr,draw});
const tag=(t,x,y,c,k=1,z=48)=>{if(k>0)at(x,y,k,-.05,()=>{const w=z*t.length*.5+34;box(-w/2,-z*.62,w,z*1.24,14,{fill:c,w:6});tx(t,0,2,z,{c:'#14100a'})})};

// 1 ─ Tấm gương: soi thấy mình một năm sau
{const a=0,b=A('L01','hai',2),c=A('L01','mình'),d=A('L01','một');
shot(0,'cut',()=>{
  const push=K(c,1.3);cam(lp(540,580,push),lp(960,940,push),lp(1,1.1,push));
  ground();const mx=636,my=540,mw=360,mh=742;
  glow(mx,900,480,BL2,.55);
  box(mx-mw/2-24,my-24,mw+48,mh+24,60,{w:11,fill:th('#5A3A12','#E8B36A')});
  // trong gương
  g.save();g.beginPath();rrp(mx-mw/2,my,mw,mh,42).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();g.fillStyle=th('#17222E','#D9EAFB');g.fillRect(mx-mw/2,my,mw,mh);
  ln(mx-mw/2,GY-16,mx+mw/2,GY-16,{c:DIM});
  const cp=K(b+.12,.3),sig=.3+.7*pop(A('L01','chín'),.3);
  pile(mx+104,GY-18,Math.round(kf([[0,9],[b,13],[d+.5,20]],T)),130,{c:BL2});
  fig({x:mx-34,y:GY-18,s:.98,f:-1,who:'9',e:T<b?'tired':'worry',sweat:T>c,lean:.1,nod:.08,look:[.4,.1],cr:4,
    hands:[[-34,164],mix([44,150],[16,46],cp)]});
  g.restore();box(mx-mw/2,my,mw,mh,42,{w:7,fill:null});
  for(const q of[0,34])ln(mx-mw/2+34+q,my+120-q*.2,mx-mw/2+96+q,my+46-q*.2,{c:INK,w:5,a:.5});
  const fl=K(c,.34);at(mx,my-20,[Math.abs(Math.cos(fl*Math.PI))+.02,1],0,()=>{const m=fl>.5;box(-150,-44,300,84,18,{fill:m?OR:BL,w:8});tx(m?'MÌNH, NĂM SAU':'2K9 HIỆN TẠI',0,0,m?45:48,{c:'#14100a'})});
  // 2K10 đứng ngoài
  const w=K(b+.0,.3),sc=K(d,.4);
  const F=fig({x:250-sc*22,y:GY,s:1.08,who:'10',pack:true,e:T<b?'smile':T<c?'flat':'wow',look:[.75,-.1],lean:-.05*sc+.04,hands:[[-40,160],mix([64+Math.sin(T*9)*16,20+Math.cos(T*9)*6],[18,48],w)]});
  tag('2K10',F.hd[0]-6,F.hd[1]-150,OR,pop(b-.05,.3));
});sf(.02,'double-hit-hook',.7);sf(b,'pop-organic',.5);sf(c,'card-slide-1',.6);sf(d,'question-curious',.45)}

// 2 ─ Lịch lật sang năm sau
{const a=A('L02'),b=A('L02','biết'),c=A('L02','thời'),d=A('L02','năm'),e=A('L02','mình');
shot(a-.16,'whipL',()=>{
  const z=K(c-.1,.6);cam(lp(520,540,z),lp(985,960,z),lp(1.1,1,z));ground();
  const n=T<c?0:Math.min(12,Math.floor(eio(cl((T-c)/(d+.25-c)))*12)),m=(11+n)%12+1,y=2026+(n>0?1:0);
  const kk=kick(d+.25,34,8);
  cal(610,690+kk*14,330,340,'THÁNG '+m,n>=0?String(y):'',{z:132,c:n>=12?OR:BL,r:Math.sin(T*2)*.012+kk*.03});
  if(T>c&&T<d+.7)for(let i=0;i<9;i++){const u=(T-c-i*.1)/.7;if(u>0&&u<1)paper(610+(i%2?1:-1)*u*330,630+u*u*620-u*260,150,130,u*5*(i%2?1:-1),'',{n:2,w:5})}
  const lk=K(c,.3);
  const F=fig({x:262,y:GY,s:1.12,who:'10',pack:true,e:T<b?'smile':n<12?'flat':'wow',look:[lp(.15,.85,lk),lp(0,-.3,lk)],lean:-.06*lk,nod:-.08*lk,hands:[[-38,162],mix([30+Math.sin(T*10)*14,-70],[70,86],K(b,.35))]});
  bubble(F.hd[0]+150,F.hd[1]-150,130,96,'?',{k:pop(b+.1)*(1-K(c-.1,.2)),c:OR,z:70});
});sf(a-.1,'whoosh-fast',.5);sf(a+.1,'pop-message',.45);sf(c,'book-flip-1',.7);sf(c+.3,'book-flip-2',.6);sf(d+.25,'wood-hit-medium',.6)}

// 3 ─ Núi áp lực trùm lên
{const a=A('L02','mình'),b=A('L02','đối'),c=A('L02','những');
shot(a-.1,'cut',()=>{
  const u=K(a,1.5,eo),sh=kick(b+.15,40,6);cam(540,960+sh*16,lp(1.14,1,u));ground();
  const top=lp(1400,470,u),bx=566;
  const P=crv([[bx-290,GY],[bx-300,lp(GY,980,u)],[bx-180,lp(GY,640,u)],[bx+10,top],[bx+190,lp(GY,600,u)],[bx+300,lp(GY,940,u)],[bx+310,GY]]);
  g.save();g.beginPath();g.rect(-60,-60,1300,GY+58);g.clip();
  al(1,()=>{poly(P,{fill:th('#1D2935','#BFDDF9'),c:BL,w:10,j:5});g.save();g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();
    const L=['ĐỀ 1','ĐGNL','LÝ','VĂN','TOÁN','ĐỀ 7','THI HK','ANH','ĐỀ 24','HOÁ','SỬ','ĐỀ 50'];
    for(let i=0;i<16;i++){const c=i%4,r=(i/4|0);paper(bx-225+c*150+(r%2)*40,lp(GY+200,1205-r*170,u)+Math.sin(T*3+i)*6,124,140,(hash(i,5)-.5)*.6,L[i%12],{z:38,n:2,w:5,c:th('#A9C9E8',BL2),tc:th('#A9C9E8',BL2)})}g.restore()});
  const ey=lp(1300,700,u),bk=(T%2.3<.12)?.1:1;for(const q of[-70,86]){at(bx+q,ey,[1,bk],0,()=>{circ(0,0,50,{fill:WH,w:8});circ(-22+Math.sin(T*2)*6,22,18,{fill:DK,c:DK,w:2})})}
  ln(bx-134,ey-84,bx-26,ey-52,{w:14});ln(bx+150,ey-84,bx+42,ey-52,{w:14});g.restore();
  const k=K(b,.4);fig({x:196-k*26,y:GY,s:lp(1.02,.86,k),who:'10',pack:true,e:'panic',sweat:true,look:[.7,-.6],lean:-.16*k,nod:-.14*k,cr:k*14,hands:[[-52,130-k*50],[52,120-k*60]]});
});sf(a-.05,'riser-short-1s',.4);sf(b+.1,'thud-dull',.8);sf(c,'heartbeat-suspense',.5)}

// 4 ─ 2K9 cày đề đêm
{const a=A('L03'),b=A('L03','chín'),c=A('L03','ôn'),d=A('L03','học');
shot(a-.14,'wipe',()=>{
  const z=K(a,3.4,lin);cam(lp(520,560,z),lp(940,985,z),lp(1.03,1.12,z));ground();
  glow(560,930,460,'#7A5A22',.38);
  box(150,560,190,190,8,{p:K(a,.4)});ln(245,560,245,750,{w:6,p:K(a+.1,.3)});ln(150,655,340,655,{w:6,p:K(a+.1,.3)});moon(292,612,27,{p:K(a+.2,.3)});spark(195,610,9,{c:INK});spark(200,700,7,{c:INK});
  clock(560,600,84,{h:9.5+(T-a)*1.25,p:K(a,.35)});
  const cw=pop(c,.3);if(cw>0)at(420,960,cw,-.05+kick(c,20,5)*.1,()=>{});
  chair(262,1096);desk(372,1052,440);lamp(778,1052,{c:BL,on:1});
  pile(690-26,1052,Math.round(kf([[a,3],[b,6],[c,9],[E('L03'),17]],T)),130,{c:BL2});
  const q=T*21,scr=[498+Math.cos(q)*12+((T*46)%50),1034+Math.sin(q*1.4)*5];
  paper(520,1046,0,0,0,'');ln(450,1046,590,1046,{w:9,c:INK});
  const F=fig({x:262,hip:[268,1086],y:GY,s:1.06,who:'9',e:T>d?'panic':'grit',sweat:true,lean:.3,nod:.16,look:[.5,.5],feet:[{w:[330,GY]},{w:[376,GY]}],hands:[{w:[430,1040]},{w:scr}],over:true,bow:14});
  ln(scr[0]-3,scr[1],scr[0]+22,scr[1]-50,{c:BL,w:9});
  tag('2K9',462,752,BL,pop(b,.3));
  const kk=pop(d-.05,.32);if(kk>0)at(664,790,kk,.05+kick(d,18,5)*.1,()=>{box(-150,-50,300,100,10,{fill:BL,w:8});tx('THI CUỐI HKI',0,2,52,{c:'#0c1722'})});
});sf(a-.1,'swipe-organic',.5);sf(b,'pop-organic',.4);sf(a+.5,'typing-burst',.25);sf(d,'soft-hit-heavy',.6);sf(c,'clock-countdown-3s',.28)}

// 5 ─ Một bánh, tung hứng: vừa… vừa… vừa…
{const a=A('L04'),b=A('L05'),c=A('L06'),c2=A('L06','phương'),e=E('L06');
const IT=[[a,()=>{paper(0,0,128,150,0,'9,0',{z:74,ty:-22,n:2,tc:GR})}],[b,()=>{box(-68,-82,136,164,10,{fill:BL2,w:7});tx('ĐGNL',0,-30,50,{c:WH});for(let r=0;r<2;r++)for(let q=0;q<4;q++)circ(-42+q*28,18+r*32,9,{w:4,c:WH,fill:(q*3+r)%4===1?WH:null})}],
 [c,()=>{ln(0,90,0,-84,{w:9});poly([[-80,-78],[52,-78],[82,-50],[52,-22],[-80,-22]],{fill:OR,w:6});tx('NGÀNH?',-6,-49,38,{c:'#14100a'});poly([[80,-12],[-46,-12],[-76,14],[-46,40],[80,40]],{w:6});tx('Y · IT · LUẬT',8,15,27)}],
 [c2,()=>{box(-86,-56,172,112,8,{w:7});cur([[-84,-52],[0,14],[84,-52]],{w:6});circ(0,8,17,{fill:RED,w:5});box(-86,34,172,46,8,{fill:BL,w:6});tx('XÉT TUYỂN',0,58,36,{c:'#14100a'})}]];
shot(a-.12,'whipL',()=>{
  const str=kf([[a,.15],[b,.35],[c,.6],[e,1]],T),fall=cl((T-(e+.0))/.5);
  const zz=kf([[a,1.1],[b,1.04],[c,1]],T);cam(540,960,zz,Math.sin(T*1.7)*.012*str);ground();
  const wob=Math.sin(T*3.1)*(26+44*str),bx=CX-20+wob,rot=Math.sin(T*3.1+.9)*.11*str+fall*.5,wr=92,ph=bx/wr;
  circ(bx,GY-wr,wr,{w:10,fill:null});for(let i=0;i<4;i++){const q=ph+i*Math.PI/4;ln(bx-Math.cos(q)*wr*.92,GY-wr-Math.sin(q)*wr*.92,bx+Math.cos(q)*wr*.92,GY-wr+Math.sin(q)*wr*.92,{w:4,c:DIM})}
  const pd=T*7,hub=[bx,GY-wr],P1=[hub[0]+Math.cos(pd)*34,hub[1]+Math.sin(pd)*34],P2=[hub[0]-Math.cos(pd)*34,hub[1]-Math.sin(pd)*34];
  const seat=[bx-Math.sin(rot)*-205,GY-wr-Math.cos(rot)*205];ln(hub[0],hub[1],seat[0],seat[1],{w:10});
  sk([[seat[0]-46,seat[1]-4],[seat[0]+46,seat[1]-4]],{w:20,c:BL});
  const hx=seat[0]+rot*150,hy=seat[1]-134;
  const on=IT.filter(i=>T>=i[0]),n=on.length,sp=1.15+.14*n;let near=[9e9,9e9],hp=[[hx-150,hy+44],[hx+150,hy+44]],hnd=hp.map(q=>[...q]);
  const pos=[],low=[];on.forEach((it,i)=>{const w0=cl((T-it[0])/.42),u=((T*sp*.62)+i/n)%1;let x,y;if(u<.72){const v=u/.72;x=lp(hp[1][0]+70,hp[0][0]-70,v);y=hp[0][1]-60-Math.pow(Math.sin(v*Math.PI),.7)*285}else{const v=(u-.72)/.28;x=lp(hp[0][0]-70,hp[1][0]+70,v);y=hp[0][1]-60+Math.sin(v*Math.PI)*110;low[i]=1}
    const src=[i%2?1150:-90,560];let q=[lp(src[0],x,eo(w0)),lp(src[1],y,eo(w0))];if(fall>0)q=[q[0]+(i-1.5)*170*fall,q[1]+900*fall*fall-120*fall];pos.push([q,Math.sin(T*3+i*2)*.28+fall*(i-1.5)*2]);
    const s=x<hx?0:1,d=Math.hypot(x-hp[s][0],y-hp[s][1]+60);if(d<near[s]&&d<150){near[s]=d;hnd[s]=[lp(hp[s][0],x,.35),hp[s][1]-10]}});
  const put=w=>pos.forEach(([q,r],i)=>{if(!!low[i]===w)at(q[0],q[1],lp(1,.84,cl((n-1)/3)),r,on[i][1])});put(true);
  fig({x:bx,hip:[seat[0],seat[1]-14],y:GY,s:.94,who:'9',e:fall>0?'panic':n<2?'grit':n<4?'worry':'panic',sweat:n>1,lean:rot,look:[Math.sin(T*4)*.7,-.7],feet:[{w:P1},{w:P2}],hands:[{w:hnd[0]},{w:hnd[1]}],el:[-1,1]});
  put(false);
});for(const[t]of IT){sf(t,'whoosh-fast',.35);sf(t+.3,'pop-hand',.5)}sf(e+.05,'whoosh-swish-large',.5)}

// 6 ─ Chạy tiếp sức: chuyển bao áp lực
{const a=A('L07'),b=A('L07','người'),c=A('L07','những'),d=A('L07','chính'),z=A('L07','hai');
const bag=(x,y,k,r)=>at(x,y,k,r,()=>{poly(crv([[-40,-112],[-128,-40],[-140,60],[-70,118],[70,118],[140,60],[128,-40],[40,-112]]),{fill:BL2,w:9});poly(crv([[-40,-112],[-66,-150],[0,-136],[66,-150],[40,-112]]),{fill:BL,w:7});tx('ÁP LỰC',0,16,76,{c:WH})});
shot(a-.1,'up',()=>{
  const hit=z,sk_=kick(hit,44,7);cam(540,960+sk_*18,1);ground();
  // cột mốc năm
  for(const[x,t,cc]of[[150,'12/2026',BL],[790,'12/2027',OR]]){}
  const rx=kf([[a-.1,-190],[c,356,eo]],T),run1=T<c;
  const thr=cl((T-c-.05)/(hit-c-.05)),R=run1?run(T*13,86,70):{feet:[[-44,0],[40,0]],cr:10,lean:.05+.25*Math.sin(thr*Math.PI)};
  const hx=[628,712],bgx=run1?rx-8:lp(rx,hx[0],eio(thr)),bgy=run1?634+Math.sin(T*13)*10:lp(634,hx[1],thr)-Math.sin(thr*Math.PI)*150;
  if(run1)lines(rx-170,960,1,5,{g:70});
  // 2K10 huýt sáo rồi lãnh trọn
  const L=T>=hit,sq=L?(26+22*Math.exp(-(T-hit)*5)*Math.cos((T-hit)*16)):0;
  const F10=()=>fig({x:628,y:GY,s:1.0,who:'10',f:-1,e:L?'panic':T<b?'chill':T<c?'flat':'wow',phones:T<b,sweat:L,look:L?[.1,.4]:[.7,-.1],cr:L?60+sq:0,lean:0,kn:L?[1,-1]:null,feet:L?[[-52,0],[52,0]]:null,hands:L?[{w:[628+112,752+sq]},{w:[628-112,752+sq]}]:[[-34,160],mix([40,150],[62,70],K(c,.2))],el:L?[-1,1]:null});
  F10();
  fig({x:run1?rx:rx-14*K(hit,.3),y:GY,s:1.0,who:'9',e:T<c?'grit':L?'smile':'grit',sweat:run1,look:[.6,0],...R,hands:run1?[{w:[bgx-104,bgy+70]},{w:[bgx+104,bgy+70]}]:L?[[-34,160],[30+Math.sin(T*12)*16,-66]]:[{w:mix([bgx-96,bgy+92],[rx+60,980],thr)},{w:mix([bgx+96,bgy+92],[rx+120,900],thr)}]});
  bag(bgx,L?690+sq:bgy,.86,L?Math.sin(T*22)*.012:thr*.5*(1-thr)*2+(run1?Math.sin(T*13)*.04:0));
  if(L){dust(628,GY,hit,8,1.4);for(const d of[-1,1])cur([[628+d*70,GY+4],[628+d*120,GY+26],[628+d*170,GY+18],[628+d*220,GY+44]],{w:6,p:K(hit,.15)})}
  tag('12/2026 → 12/2027',CX+60,452,OR,pop(A('L07','năm'),.3)*(1-K(c-.05,.2)),52);
});sf(a,'whoosh-fast',.35);sf(A('L07','năm'),'tick-single',.5);sf(c,'whoosh-swish-large',.45);sf(z,'bass-impact',.75);sf(z,'thud-dull',.5)}

// 7 ─ Lợi thế: THỜI GIAN
{const a=A('L08'),b=A('L08','lợi'),c=A('L08','thời');
shot(a-.05,'cut',()=>{
  const u=spr(c-.06,11,.42),q=kick(c,36,6);cam(540,960+q*10,lp(1.1,1,K(c-.2,.5)));
  if(T>c-.1){glow(CX,850,820,'#8a4a06',.75*K(c-.06,.4));rays(CX,850,300,lp(300,405,K(c,.45,eo)),20,{r:T*.22,w:9})}
  if(T<c&&T>b-.2){const r=K(b-.2,.9);glow(CX,GY,620,'#8a4a06',.7*r);rays(CX,GY+150,lp(250,300,r),lp(250,400,r)+Math.sin(T*9)*10,18,{r:T*.3,w:7})}
  if(T>b-.2)clock(CX,T<c-.06?lp(1700,1470,K(b-.2,.9)):lp(1470,850,u),262,{fill:OR,w:12,c:'#1a1206',h:10+(T-c)*.55});
  if(T<c-.02)under();ground();
  const lift=K(b,.5),dr=K(a+.05,.32,ei),L=T>c;
  // bao rơi sang bên
  at(lp(CX,212,eio(cl((T-a)/.4))),lp(860,GY-86,dr),.72,lp(0,-.32,dr),()=>{poly(crv([[-40,-112],[-128,-40],[-140,60],[-70,118],[70,118],[140,60],[128,-40],[40,-112]]),{fill:BL2,w:11});poly(crv([[-40,-112],[-66,-150],[0,-136],[66,-150],[40,-112]]),{fill:BL,w:9});tx('ÁP LỰC',0,16,76,{c:WH})});
  dust(212,GY,a+.36,6,1.2);
  const hop=L?Math.abs(Math.sin((T-c)*7))*46*Math.exp(-(T-c)*1.6):0;
  for(const hl of L?[1,0]:[0])fig({...(hl?{c:BG,w:26}:{}),x:CX+60*(1-K(c-.2,.3)),y:GY-hop,s:1.1,who:'10',e:L?'happy':T<b?'flat':T<b+.35?'smirk':'wow',look:L?[0,-.2]:T<b+.35?[.4,-.2]:[-.4,.9],cr:L?0:K(c-.3,.25)*40,
    hands:L?[[-150,-104+Math.sin(T*12)*8],[150,-108+Math.cos(T*12)*8]]:[mix([-36,160],[-20,130],lift),mix([36,160],[60,40+Math.sin(T*10)*10],lift)],el:L?[-1,1]:null});
  if(L)for(const[x,y,r,d]of[[170,640,20,.1],[800,620,24,.2],[230,1040,16,.3],[760,1060,18,.15]])spark(x,y,r*pop(c+d)*(1+.25*Math.sin(T*8+x)),{c:INK});
});sf(a+.36,'thud-dull',.7);sf(c-.7,'reverse-shimmer-swell',.5);sf(c,'reveal-cinematic',.55);sf(c,'sub-boom-cinema',.5);sf(c+.1,'success-studio',.4)}

// 8 ─ Con đường còn dài: HKII lớp 11, nghỉ hè
{const a=A('L09'),b=A('L09','học'),c=A('L09','kỳ',2),e=E('L09');
shot(a-.14,'whipL',()=>{
  cam(540,960,1);const v=430,s=(T-a)*v,X=x=>x-s,F=t=>CX+110+(t-a)*v; // mốc F(t) tới giữa khung lúc t
  const S=K(c-.3,.6);glow(620,700,620,'#7a4306',.5*S);
  ground();for(let i=-2;i<22;i++){const x=X(i*150);if(x>-90&&x<1150)ln(x,GY+34,x+64,GY+34,{w:5,c:DIM})}
  if(S>0)sun(690,lp(1100,640,back(S)),84);
  // hàng cây phía xa
  for(let i=0;i<8;i++){const x=i*250-s*.45+80;if(x>-120&&x<1200){ln(x,GY,x,GY-70,{c:DIM,w:5});circ(x,GY-112,46,{c:DIM,w:5,fill:BG})}}
  flag(X(F(b+.25))+60,GY,730,'HKII LỚP 11',{k:pop(b,.4),w:270,z:48});
  const px=X(F(c+.45))+210;if(T>c-.4){cur([[px,GY],[px+16,GY-160],[px-8,GY-330]],{w:15,c:INK});for(const[d,h]of[[-150,-20],[150,-30],[-110,-96],[116,-104],[-120,60],[126,54]])cur([[px-8,GY-330],[px-8+d*.55,GY-330+h-34],[px-8+d,GY-330+h+34]],{w:13,c:GR});circ(px-24,GY-312,15,{fill:OR2,w:5});circ(px+10,GY-306,15,{fill:OR2,w:5})}
  const ph=T*8.2;fig({x:330,y:GY,s:1.08,who:'10',pack:true,...gait(ph,64,40),lean:.05,e:T>c?'cool':'smile',look:[.6,-.1]});
  if(T>c)tag('NGHỈ HÈ',690,842,OR,pop(c+.1,.32),62);
});sf(a-.1,'whoosh-fast',.4);sf(b,'cloth-swoosh',.6);sf(c,'reveal-zen',.45)}

// 9 ─ Xây ba bậc nền rồi bước vào lớp 12
{const a=A('L10'),q=[A('L10','củng'),A('L10','làm'),A('L10','xây')],d=A('L10','trước'),e=A('L10','cuối'),fin=E('L10');
const BK=[[300,170,130,'KIẾN THỨC',OR2],[470,170,250,'CẤU TRÚC ĐỀ',OR],[640,190,370,'NỀN TẢNG','#FFB95C']];
shot(a-.12,'wipe',()=>{
  const cl3=K(d,1.1),hits=q.map(t=>t+.34),kk=hits.reduce((s,t)=>s+kick(t,42,9),0);cam(540,960+kk*12,1);ground();
  if(T>d-.3)glow(740,820,330,'#FFB95C',.5*K(e,.4));
  const dk=K(d-.35,.4);if(dk>0)door(660,GY-370,150,296,'LỚP 12',{p:dk,open:K(e-.05,.4),in:'#FFD9A0',light:'#FFC56B',tw:200,z:50,sc:BL2});
  BK.forEach(([x,w,h,t,c],i)=>{const u=cl((T-q[i])/.34);if(T<q[i])return;const y=lp(i===2?-410:-520,0,ei(u)),sq=1-.09*Math.exp(-Math.max(0,T-hits[i])*9)*(T>hits[i]?Math.cos((T-hits[i])*30):0);
    al((T-q[i])/.1,()=>at(x+w/2,GY+y,[2-sq,sq],0,()=>{box(-w/2,-h,w,h,8,{fill:c,w:9});for(let r=60;r<h-80;r+=60){ln(-w/2+6,-r+0,w/2-6,-r,{w:3,c:'#5a3407',a:.55})}
      const tt=t.split(' '),z=i===1?40:42;const L=i===0?['KIẾN','THỨC']:i===1?['CẤU TRÚC','ĐỀ THI']:['NỀN','TẢNG'];L.forEach((s,k)=>tx(s,0,-h+42+k*44,z,{c:'#1a1206'}))}));dust(x+w/2,GY,hits[i],6,1.1)});
  // người: đứng ném, rồi nhảy từng bậc
  const st=[[190,GY],[385,GY-130],[555,GY-250],[705,GY-370]],dt=(e-d)/3;let x=190,y=GY,hop=0,i=Math.floor((T-d)/dt);
  if(T>=d){const k=cl((T-d-Math.min(2,i)*dt)/(dt*.8)),n=Math.min(2,Math.max(0,i)),K1=eio(k);if(i>2){x=st[3][0];y=st[3][1]}else{x=lp(st[n][0],st[n+1][0],K1);y=lp(st[n][1],st[n+1][1],K1);hop=Math.sin(k*Math.PI)*78}}
  const near=q.some(t=>T>t-.18&&T<t+.12),en=K(e+.25,.45);
  al(1-en*.0,()=>fig({x:x+en*30,y:y-hop,s:lp(.98,.5,K(d-.1,(e-d)*.9)),who:'10',pack:true,e:T>e?'happy':T>d?'smile':near?'grit':'smile',look:[.7,T<d?-.35:-.1],lean:hop>5?.18:near?.12:.03,
    feet:hop>5?[[-46,-20],[44,-52]]:null,hands:near?[[-60,-80],[70,-104]]:T>e?[[-150,-104],[150,-108]]:hop>5?[[-80,40],[80,-20]]:[[-36,150],[60,96]]}));
});q.forEach((t,i)=>{sf(t,'whip-snap',.35);sf(t+.34,['wood-hit-medium','soft-hit-heavy','thud-dull'][i],.75)});for(let i=0;i<3;i++)sf(d+i*(e-d)/3,'pop-rubber',.4);sf(e,'shimmer-aha',.5)}

// 10 ─ Học ngày học đêm? Không.
{const a=A('L11'),b=A('L11','phải'),c=A('L11','đêm'),x0=c-.17;
shot(a-.12,'whipR',()=>{
  const sh=kick(x0+.12,46,8);cam(540+sh*10,960+sh*14,1);ground();
  const spd=T<b?.55:2.1,ang=(T<b?(T-a)*.55:(b-a)*.55+(T-b)*2.1)*TAU*.5-2.2,ox=CX,oy=930,rr=330,night=cl(Math.sin(ang)*1.6*.5+.5);
  arc(ox,oy,rr,rr,-Math.PI+.05,-.05,{w:4,c:DIM});
  const put=(an,f)=>{const y=oy+Math.sin(an)*rr;if(y<oy+30)f(ox+Math.cos(an)*rr,y)};
  put(ang,(x,y)=>sun(x,y,54));put(ang+Math.PI,(x,y)=>moon(x,y,54));
  chair(262,1096);desk(372,1052,410);pile(700,1052,8,140);
  box(604-28,1052-62,54,62,8,{fill:OR2,w:6});for(const d of[0,20])cur([[594+d,980],[586+d+Math.sin(T*4)*6,958],[598+d,934]],{w:4,c:DIM});
  ln(450,1046,560,1046,{w:9});const q=T*(T<b?14:26),sc=[490+Math.cos(q)*14,1032+Math.sin(q*1.3)*5],tired=T>b+.35;
  fig({x:262,hip:[268,1086],y:GY,s:1.06,who:'10',e:T<b?'smile':tired?'tired':'worry',sweat:T>b,lean:tired?.42:.26,nod:tired?.24:.1,look:[.5,.45],feet:[{w:[330,GY]},{w:[376,GY]}],hands:[{w:[430,1040]},{w:sc}],over:true,bow:14});ln(sc[0]-3,sc[1],sc[0]+22,sc[1]-50,{c:OR,w:9});
  xmark(CX,900,235,x0);
});sf(a-.1,'whoosh-fast',.35);sf(b,'clock-countdown-3s',.35);sf(x0,'error-buzzer-clean',.4);sf(x0+.12,'punch-heavy',.5)}

// 11 ─ Mỗi ngày một chút
{const a=A('L12'),b=A('L12','chuẩn'),c=A('L12','thêm'),e=A('L12','để');
shot(a-.1,'wipe',()=>{
  cam(540,960,lp(1.06,1,K(a,1.6)));ground();const D=['T2','T3','T4','T5','T6','T7','CN'],n=7,t0=a+.05,t1=e-.25,dt=(t1-t0)/n;
  D.forEach((d,i)=>{const t=t0+i*dt,x=CX-318+i*106,k=pop(t,.26),on=T>t+dt*.4;if(k<=0){circ(x,532,38,{w:4,c:DIM});tx(d,x,534,36,{c:DIM});return}at(x,532,.6+.4*k,0,()=>{circ(0,0,42,{fill:OR,w:6});tx(d,0,2,38,{c:'#14100a'})});const u=(T-t)/.6;if(u>0&&u<1)tx('+1',x,474-u*26,42,{c:OR,a:1-u*u})});
  const gk=kf([[t0,0],[t1+.1,1,lin]],T),st=.5*Math.sin(Math.max(0,(T-t0))/dt*TAU)*.03;pot(620,GY);at(620,GY-112,[1-st,1+st],0,()=>PLANT(0,0,.03+gk*.97));
  const tl=.35+.12*Math.sin(T*5),cx=430,cy=1010;
  const F=fig({x:262,y:GY,s:1.08,who:'10',e:T>c?'happy':'smile',look:[.7,-.25*gk],lean:.1,hands:[[-36,160],{w:[cx-54,cy+4]}]});
  at(cx,cy,1,tl,()=>{poly([[-46,-40],[46,-40],[52,44],[-52,44]],{fill:OR,w:7});cur([[-46,-24],[-92,-10],[-50,34]],{w:8});poly([[48,10],[118,-44],[128,-30],[52,34]],{fill:OR,w:6})});
  for(let i=0;i<7;i++){const u=(T*1.9+i/7)%1;ln(552+u*26+i%3*8,1010+u*150,554+u*26+i%3*8,1024+u*150,{c:BL,w:6,a:1-u*.6})}
});for(let i=0;i<7;i++)sf(a+.05+i*(e-.25-a-.05)/7,'pluck-soft',.3+.04*i)}

// 12 ─ Đi cạnh thời gian, không đua
{const a=A('L12','để'),b=A('L12','không'),c=A('L12','đua'),d=A('L12','thời');
shot(a-.08,'whipL',()=>{
  cam(540,960,1);ground();const v=kf([[a,240],[c,240]],T),s=(T-a)*240;for(let i=-1;i<16;i++){const x=i*150-s;if(x>-90&&x<1150)ln(x,GY+34,x+64,GY+34,{w:5,c:DIM})}
  for(let i=0;i<7;i++){const x=i*290-s*.45+40;if(x>-120&&x<1200){ln(x,GY,x,GY-80,{c:DIM,w:5});circ(x,GY-126,50,{c:DIM,w:5,fill:BG})}}
  const kx=kf([[a,-260],[b+.25,620,eo],[c,640]],T),rush=T<b+.2,h5=K(d,.22),r=128,ky=GY-300+Math.sin(T*(rush?16:7.6))*7;
  if(rush)lines(kx-170,ky+20,1,5,{g:56,c:OR});
  // đồng hồ có chân
  const pf=rush?T*17:T*7.6,G=rush?run(pf,74,56):gait(pf,46,28);
  for(const i of[0,1]){const hp=[kx-(i?-24:24),ky+r-6],ft=[kx+G.feet[i][0],GY+G.feet[i][1]],[j,e]=ik(hp,ft,92,92,p=>p[0]);limb(hp,j,e,{w:10});ln(e[0],e[1],e[0]+26,e[1],{w:10})}
  const hh=[kx-r+6,ky+10],cl_=[lp(kx-r-50,452,h5),lp(ky+90,ky-104,h5)];
  {const[j,e]=ik(hh,cl_,84,84,p=>p[1]);limb(hh,j,e,{w:10})}{const[j,e]=ik([kx+r-6,ky+10],[kx+r+44,ky+(rush?-30:96)+Math.sin(pf)*20],70,70,p=>p[1]);limb([kx+r-6,ky+10],j,e,{w:10})}
  circ(kx,ky,r,{fill:OR,w:10});for(let i=0;i<12;i++){const q=i/12*TAU;ln(kx+Math.cos(q)*r*.82,ky+Math.sin(q)*r*.82,kx+Math.cos(q)*r*.92,ky+Math.sin(q)*r*.92,{w:6,c:'#1a1206'})}
  at(kx,ky+8,1,0,()=>face(r*.8,9,rush?'panic':T>d?'happy':'smile',[rush?.5:-.45,0],'#1a1206',{seed:1}));
  at(kx-24,ky-r-12,1,0,()=>{ln(-26,-18,-8,0,{w:10});ln(74,-18,56,0,{w:10});circ(24,-14,15,{fill:OR2,w:6})});
  const F=fig({x:300,y:GY,s:1.06,who:'10',phones:true,...gait(T*7.6,56,34),lean:0,e:T<b?'chill':T<d?'smirk':'happy',look:[.6,-.1],...(T>d-.05?{hands:[gait(T*7.6).hands[0],{w:[lp(380,446,h5),lp(1000,ky-104,h5)]}]}:{hands:[gait(T*7.6).hands[0],[44,66]]})});
  if(T<d)at(F.hands[1][0],F.hands[1][1],1,.05,()=>{poly([[-22,-58],[24,-58],[18,14],[-16,14]],{fill:'#C98B4A',w:6});ln(4,-58,12,-98,{w:6,c:OR});ln(-28,-58,30,-58,{w:8})});
  if(T>d+.18&&T<d+.7)rays(449,ky-104,26,26+46*K(d+.18,.3,eo),8,{c:INK,w:6});
});sf(a,'whoosh-swish-large',.4);sf(b+.1,'record-scratch',.2);sf(d+.2,'snap-studio',.6);sf(d+.22,'confirm-bright',.35)}

// 13 ─ Đừng đợi tới lúc cửa phòng thi đóng
{const a=A('L13'),b=A('L13','bước'),c=A('L13','phòng'),d=A('L13','rồi'),e=A('L13','tìm');
shot(a-.14,'wipe',()=>{
  const shut=K(d-.22,.2,ei),z=K(d,.45);cam(lp(540,520,z),lp(960,980,z),lp(1,1.07,z));ground();
  const kk=kick(d,40,8);
  if(shut<1)glow(660,1040,330,BL,.4*(1-shut));
  door(560,GY,220,520,'PHÒNG THI ĐGNL',{p:K(a-.1,.35),open:1-shut,in:th('#24405C','#BFDDF9'),light:BL,tw:366,z:50});
  // 2K9 đi vào
  const wx=kf([[a-.1,400],[b,460,lin],[d-.35,655,lin]],T),in_=cl((T-(d-.55))/.3);
  if(in_<1)al(1-in_,()=>fig({x:wx,y:GY,s:.94,who:'9',pack:false,...gait(T*9,54,34),e:'grit',look:[.6,0],hands:[[-40,150],[58,60]]}));
  if(in_<1)al(1-in_,()=>ln(wx+58,GY-318,wx+82,GY-382,{c:BL,w:9}));
  if(shut>=1){const bx=pop(d,.25);at(670,1090,bx,-.06,()=>{box(-88,-38,176,76,10,{fill:RED,w:7});tx('ĐANG THI',0,2,43,{c:WH})});}
  // 2K10 ngủ quên bên trái, rồi hốt hoảng
  const wk=K(d+.05,.16);
  if(T<d+.05){const hp=[190,GY-34];fig({x:190,hip:hp,y:GY,s:1.0,who:'10',e:'sleep',lean:-.18,nod:.5,feet:[{w:[330,GY-2]},{w:[350,GY-2]}],hands:[{w:[232,GY-96]},{w:[272,GY-84]}],bow:16});
    box(252,GY-128,44,68,8,{w:6,fill:OR});for(let i=0;i<3;i++){const u=(T*.55+i/3)%1;tx('Z',250+u*90,980-u*190,34+u*40,{c:INK,a:Math.sin(u*Math.PI),r:.15})}
    // mạng nhện
    }
  else{const j=Math.max(0,1-(T-d-.05)/.4),rx=kf([[d+.05,190],[d+.35,200],[e-.1,404]],T),mv=T>d+.35&&T<e-.1;
    fig({x:rx,y:GY-Math.sin((1-j)*Math.PI)*70*(j>0?1:0),s:1.0,who:'10',e:'panic',sweat:true,look:[.6,.1],...(mv?run(T*15,92,74):{lean:.1}),hands:mv?undefined:T>e-.1?[{w:[rx+130+Math.sin(T*24)*8,900]},{w:[rx+146,960+Math.sin(T*24)*24]}]:[[-84,-60],[84,-70]]});
    bubble(rx+168,GY-640,110,96,'!',{k:pop(d+.05,.2)*(1-K(e-.2,.2)),c:RED,z:78});
    if(T>e-.05)for(let i=0;i<3;i++){const u=(T-e-i*.16);if(u>0&&u<.9)paper(rx-60-i*70*u,1160-Math.sin(u*3.4)*180,84,104,u*4,'?',{z:58,n:1,w:5})}}
});sf(a-.05,'swipe-organic',.4);sf(d-.05,'thud-dull',.8);sf(d+.05,'gasp-surprise',.35);sf(e,'wood-hit-medium',.4);sf(e+.18,'wood-hit-medium',.4);sf(e+.36,'wood-hit-medium',.35)}

const ZF=E('L14')+1.3;
// 14 ─ Follow kênh
{const a=A('L14'),b=A('L14','vừa'),c=E('L14')+.12,ck=Math.max(b+.35,c-.55);
shot(a-.12,'whipL',()=>{
  const kk=kick(ck,34,9);cam(540,960+kk*8,1);ground();glow(CX+40,880,640,'#7a4306',.5);
  const u=spr(a-.05,13,.8),px=CX+40,py=lp(2100,886,u);
  at(px,py,1,-.035+kk*.012,()=>{box(-232,-390,464,800,54,{w:12,fill:th('#1C1A1B','#FFFFFF')});box(-60,-368,120,22,11,{w:4,fill:INK});
    circ(0,-176,136,{w:6,fill:INK});g.save();g.beginPath();g.arc(0,-176,131,0,TAU);g.clip();g.drawImage(document.getElementById('av'),-133,-309,266,266);g.restore();
    tx('2K10 - Vừa Học Vừa Chill',0,0,41);tx('@2k10.vuahocvuachill',0,48,34,{c:DIM});
    const on=T>=ck,p=1-.1*Math.exp(-Math.abs(T-ck)*14);at(0,136,p,0,()=>{box(-150,-46,300,92,24,{fill:on?BG:OR,w:7,c:on?OR:INK});tx(on?'Đang follow ✓':'+ Follow',0,2,on?46:54,{c:on?ORT:'#14100a'})});
    for(let i=0;i<3;i++)box(-196+i*134,216,124,150,10,{w:5,c:DIM});
    fig0(-134,304);book(0,316,.62,{fill:null});tx('+1',134,292,58,{c:ORT})});
  if(T>ck)for(let i=0;i<9;i++){const q=(T-ck)/.9,an=-Math.PI/2+(i-4)*.33;if(q<1&&(i<3||i>5))heart(px+Math.cos(an)*lp(90,360,eo(q)),py+130+Math.sin(an)*lp(60,420,eo(q)),26*(1-q*.4),i%2?RED:OR,1-q*q)}
  const r=K(ck-.35,.32),bk=K(ck+.15,.3);const hd=mix([232,1050],[px-120,py+150],r*(1-bk));
  fig({x:158,y:GY,s:1.0,who:'10',e:T>ck?'happy':'smile',look:[.8,-.2],lean:.08+r*.1*(1-bk),hands:[T>ck+.3?[-128+Math.sin(T*11)*14,-96]:[-36,160],T>ck+.3?[40,150]:{w:hd}],over:true});
});sf(a-.08,'whoosh-fast',.45);sf(ck,'click-mouse-1',.8);sf(ck+.03,'ding-notification',.4)}
const heart=(x,y,r,c,a)=>al(a,()=>poly(crv([[x,y+r],[x-r*1.05,y-r*.1],[x-r*.55,y-r*.85],[x,y-r*.35],[x+r*.55,y-r*.85],[x+r*1.05,y-r*.1],[x,y+r]]),{fill:c,c,w:3}));
const fig0=(x,y)=>{circ(x,y-38,20,{w:5});ln(x,y-18,x,y+18,{w:5});ln(x,y+18,x-16,y+48,{w:5});ln(x,y+18,x+16,y+48,{w:5});ln(x,y-4,x-24,y+10,{w:5});ln(x,y-4,x+24,y-22,{w:5})};

// 15 ─ Leo đỉnh V-ACT 2028, mặt trời là logo kênh
{const Q=E('L14'),a=Q+.12,b=Q+.3,t=Q+.52,c=Q+.8,v=Q+1.1,z=ZF;
shot(a-.06,'up',()=>{
  const q=kick(v+.1,34,6),N=[[110,870,b,'NỀN TẢNG','#7d4609'],[196,784,t,'KIẾN THỨC',OR2],[286,694,c-.12,'LUYỆN ĐỀ',OR]],LY=592,sh=80;
  cam(540,960+q*10,lp(1.05,1,K(a,1.4)));
  if(T>v-.05){const s=spr(v,10,.8),y=lp(1200,LY,s);glow(CX,LY,760,'#8a4a06',.8*K(v,.4));rays(CX,y,158,lp(158,200,K(v+.1,.4,eo)),18,{r:T*.18,w:8});
    circ(CX,y,144,{w:9,fill:INK});g.save();g.beginPath();g.arc(CX,y,139,0,TAU);g.clip();g.drawImage(document.getElementById('av'),CX-142,y-142,284,284);g.restore()}
  if(T>v-.05)under();ground();
  // từng bậc trồi lên, nâng cả nhóm
  let h=0;N.forEach(([x0,x1,t0,s,c1],i)=>{const k=cl(spr(t0,13,.5),0,1.15);if(k<=0)return;const y=GY-h;box(x0,y-sh*k,x1-x0,sh*k,8,{w:9,fill:c1});if(k>.6)tx(s,CX,y-sh*k/2+2,50,{c:i===2?'#14100a':WH});h+=sh*k});
  const top=GY-h,L=T>v,jy=(i=0,m=34)=>L?Math.abs(Math.sin((T-v)*6.5+i))*m*Math.exp(-(T-v)*.8):0;
  const car=(x0,x1,t0,f,i)=>{const k=cl((T-t0)/.75),x=lp(x0,x1,eio(k)),lv=(i?1:0),ty=GY-Math.min(h,2*sh),J=cl((k-.55)/.45),y=lp(GY,ty,eio(J))-Math.sin(J*Math.PI)*60-jy(i+1,24),F=fig({x,y,s:.52,f,who:i?'10':null,e:L?'happy':'smile',look:[.4,-.2],...(k<.6?gait(T*12,56,34):{}),hands:L?[[-150,-104],[150,-108]]:[[24,30],[74,34]],lean:.04,seed:i});
    if(!L)for(let q=0;q<3;q++)box(F.hd[0]+f*34-32,F.hands[1][1]-15-q*15,64,15,4,{w:5,fill:[OR,BL2,BG][q]})};
  if(T>a+.1)car(-80,240,a+.1,1,0);if(T>a+.3)car(1130,738,a+.3,-1,1);
  const s=lp(.8,.57,K(b,c-b)),hx=lp(470,566,K(c-.3,.3)),up=T>c-.1,px=674;
  if(up)flag(px,top+2,lp(40,330,back(K(c-.1,.4,lin))),'V-ACT 2028',{k:pop(v-.05,.4),w:252,fh:96,z:52});
  if(L){const k=pop(v+.12,.4);at(px,top+2-330-4,k,Math.sin(T*3)*.04,()=>g.drawImage(em,0,0,320,266,-38,-63,76,63))}
  fig({x:hx,y:top-jy(0,26),s,who:'10',pack:true,e:L?'happy':'smile',look:[.2,-.2],hands:up?[L?[-150,-104]:[-60,120],{w:[px,top-170*s-90]}]:[[-40,150],[54+Math.sin(T*9)*20,-60]]});
  tag('@2k10.vuahocvuachill',CX,1346,OR,pop(z-.1,.35),44);
  if(L)for(let i=0;i<26;i++){const u=((T-v)*.42+hash(i,7))%1,x=100+hash(i,3)*820+Math.sin(T*2+i)*24;at(x,430+u*820,1,T*3+i,()=>box(-9,-6,18,12,2,{w:0,fill:[OR,BL,INK,RED][i%4]}))}
});sf(a,'whoosh-swish-large',.35);for(const q of[b,t,c-.12])sf(q+.08,'wood-hit-medium',.55);sf(c-.3,'riser-short-1s',.3);sf(v,'reveal-glass',.5);sf(v+.05,'crowd-applause-short',.3);sf(z+.62,'wood-hit-medium',.6);sf(z+.68,'shimmer-aha',.55)}
const END=ZF+2.1;
// Vương miện Empire (cắt từ logo gốc): nhỏ ở đỉnh khung suốt video, cuối bài hạ xuống thành logo kết
function crown(){const t0=ZF+.4,u=cl((T-t0)/.26),land=t0+.26,k=ei(u),q=T>land?Math.exp(-(T-land)*7)*Math.cos((T-land)*24):0,x=CX+20,w=lp(108,150,k),h=w*266/320,y=SY+lp(250,452,k)+Math.sin(T*1.8)*3*(1-k);
  if(T>land)for(const[a,b,r,d]of[[-122,-96,17,.05],[126,-70,20,.12],[-104,-14,11,.2],[108,-138,11,.26]])spark(x+a,y+b,r*pop(land+d,.3)*(1+.22*Math.sin(T*7+a)));
  at(x,y,[1+.16*q,1-.16*q],Math.sin(T*1.3)*.025*(1-k),()=>g.drawImage(em,0,0,320,266,-w/2,-h,w,h))}

// ---------- chữ: | xuống dòng, *cam*, _xanh_, ! = cỡ lớn ----------
const CUE=[[0,'Nhìn _2K9_ _hiện_ _tại,_'],[A('L01','hai',2),'*2K10* có thấy *mình*|của *một* *năm* *sau?*'],
[A('L02'),'*2K10* ơi, các bạn|có biết'],[A('L02','vào'),'vào thời điểm này|*năm* *sau,*'],[A('L02','mình'),'mình sẽ phải *đối* *mặt*|với những gì không?'],
[A('L03'),'Ngay lúc này, _2K9_|đang _tất_ _bật_'],[A('L03','ôn'),'ôn thi _cuối_ _HKI_|lớp 12,'],
[A('L04'),'vừa phải giữ vững|_điểm_ _số_ trên trường,'],[A('L05'),'vừa bước vào giai đoạn|_luyện_ _đề_ _ĐGNL,_'],[A('L06'),'vừa tìm hiểu|_ngành_ _học_'],[A('L06','và'),'và _phương_ _thức_|_xét_ _tuyển_ đại học.'],
[A('L07'),'Và chỉ *một* *năm* *nữa* thôi,'],[A('L07','người'),'người đứng trước|_những_ _áp_ _lực_ ấy'],[A('L07','chính'),'chính là *2K10.*'],
[A('L08'),'Nhưng 2K10 đang có|một *lợi* *thế* rất lớn:'],[A('L08','thời'),'!*THỜI* *GIAN*'],
[A('L09'),'Các bạn vẫn còn|*HKII* *lớp* *11*'],[A('L09','và'),'và *kỳ* *nghỉ* *hè*'],
[A('L10'),'để *củng* *cố*|kiến thức,'],[A('L10','làm'),'làm quen với|*cấu* *trúc* *đề* *thi*'],[A('L10','và'),'và xây dựng|*nền* *tảng*'],[A('L10','trước'),'trước khi bước vào|*năm* *học* *cuối* *cấp.*'],
[A('L11'),'Xuất phát sớm|*không* có nghĩa là'],[A('L11','phải'),'phải học ngày|học đêm,'],
[A('L12'),'mà là mỗi ngày|chuẩn bị *thêm* *một* *chút*'],[A('L12','để'),'để năm lớp 12|*không* phải'],[A('L12','chạy'),'*chạy* *đua*|với thời gian.'],
[A('L13'),'*Đừng* *đợi* đến khi 2K9'],[A('L13','bước'),'bước vào|_phòng_ _thi_ _ĐGNL_'],[A('L13','rồi'),'rồi mới bắt đầu|*tìm* *hiểu* kỳ thi này.'],
[A('L14'),'Follow *2K10*|*Vừa* *học* *vừa* *chill* nhé!'],[E('L14')+.3,'']];
