// Mốc theo lời đọc: A('L05','video') = lúc bắt đầu từ đó (lần xuất hiện thứ n)
const TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nrm=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
function A(l,w,n=1){const L=TL[l];if(!w)return L.start;for(const q of L.words)if(nrm(q.w)===w&&--n===0)return q.start;throw Error('không thấy từ '+w+' trong '+l)}
const E=l=>TL[l].end,mid=(a,b,k)=>a+(b-a)*k;
const em=document.getElementById('em'),av=document.getElementById('av');const SFX=[],sf=(t,id,gain=1)=>SFX.push({t:+Math.max(0,t).toFixed(3),id,gain});
const SH=[],cam=(x,y,z,r=0)=>{g.setTransform(1,0,0,1,0,0);g.translate(540,960+DY);g.rotate(r);g.scale(z,z);g.translate(-x+Math.sin(T*.9)*3,-y+Math.cos(T*.7)*3)};
// tr: cut | glitch | tear | flip | gog | crt | whip | up ; w: thế giới R | V
const shot=(t0,tr,w,draw,cw)=>SH.push({t0,tr,w,draw,cw});
const sit=(x,o={})=>fig({hip:[x,(o.y||GY)-22],x,y:o.y||GY,...o}); // ngồi bệt

// ===== 1 · ẢO: đỉnh vinh quang  → 2 · THẬT: hai cái ghế nhựa và cây chổi (khớp hình) =====
const PK_={x:490,y:1000};
function hero(o){const u0=cl(T/.42),j=T<.42?Math.sin(u0*Math.PI)*34-lp(70,0,u0):0,q=kick(.42,26,7)*14;return fig({x:PK_.x+(o.dx||0)-lp(170,0,u0),y:PK_.y-j+Math.max(0,q),s:.86,who:'10',vr:1,look:[.5,-.1],hands:[[-118,-96+Math.sin(T*12)*10],{w:[650+(o.dx||0)*.6,742-j]}],feet:T<.42?[[-46,-60],[50,-30]]:[[-44,0],[42,0]],...o})}
{const h=A('L01','nỗ'),n=h+.3;
shot(0,'cut','V',()=>{
  const z=K(0,2.4,eo);cam(lp(520,540,z),lp(900,960,z),lp(1.16,1,z));vbg({floor:false});
  // tia hào quang nhảy nấc
  const st=Math.floor(T*12)*.045;for(let i=0;i<16;i++){const a=i/16*TAU+st;g.save();g.globalAlpha=i%2?.3:.16;g.fillStyle=i%2?'#FF4FA3':'#3CCBFF';g.beginPath();g.moveTo(490,800);g.lineTo(490+Math.cos(a)*1500,800+Math.sin(a)*1500);g.lineTo(490+Math.cos(a+.2)*1500,800+Math.sin(a+.2)*1500);g.fill();g.restore()}
  // núi khối
  const C=['#5A2FB0','#4A2594','#3B1C7A','#2D155F'];for(let c=8;c>=0;c--)for(const d of c?[-1,1]:[1]){const top=1000+(c?c*66-22+(hash(c,d+3)>.5?22:0):0);for(let r=0;r<13;r++){const y=top+r*66;if(y>1960)break;box(490+d*c*66-33,y,66,66,3,{fill:C[Math.min(3,(r+(hash(c*d,r)>.6?1:0))>>1)],w:4,c:'#1A0D3D',j:2.4})}ln(490+d*c*66-33,top,490+d*c*66+33,top,{w:11,c:c%2?PK:BL,j:2})}
  // cờ
  const fl=pop(.46,.4);if(T>.4){ln(650,1118,650,474,{w:11});if(fl>0){const U=[],D=[],w=232*fl;for(let i=0;i<=10;i++){const u=i/10,q=Math.sin(u*5-T*7)*9*u;U.push([650+w*u,482+q]);D.push([650+w*u,592+q])}poly([...U,...D.reverse()],{fill:PK,w:7});if(fl>.8)ptx('VÔ ĐỊCH',766,540+Math.sin(2.5-T*7)*5,1.95,{c:'#FFFDF8',flat:true,r:.02})}}
  for(const[x,y,t,s]of[[206,770,.5,11],[300,1120,.72,0]])if(s)pix('cup',x,y+Math.sin(T*5)*8,s,{k:pop(t,.35)});
  pix('star',852,770,9,{k:pop(.75,.35),r:Math.sin(T*4)*.2});pix('heart',246,1010,9,{k:pop(.9,.3)*(1+.12*Math.sin(T*9))});
  ptx('LÊN CẤP!',236,548,2.6,{k:pop(.62,.3)*(1+.05*Math.sin(T*14)),r:-.1});
  for(let i=0;i<16;i++){const u=((T-.44)*.75+hash(i,2))%1,b=T-.44-u/.75;if(T<.5||b<-1.2)continue;const x=490+(hash(i,4)-.5)*1000*u,y=930-Math.sin(u*2.6)*(420+hash(i,6)*260)+u*u*640;pix('coin',x,y,6,{k:[Math.cos(T*9+i),1]})}
  hero({e:'happy',cape:96,c:INK});
  ptx('+1',790,930-((T*90)%80),2.6,{c:GR,a:1-((T*90)%80)/80});
  lens()});
sf(.0,'whoosh-fast',.5);sf(.42,'sci-fi-powerup',.5);sf(.44,'bass-impact',.55);sf(.62,'coins-drop',.4);sf(.95,'confirm-bright',.35);
shot(h-.06,'glitch','R',()=>{
  const z=K(h,1.6,eo),wb=kick(h+.15,11,1.4)*.05+kick(n,13,2)*.04;cam(540,960,lp(1.05,1,z));page();gnd();
  // phòng học thật
  box(118,560,200,230,8,{w:6});ln(218,560,218,790,{w:5});ln(118,675,318,675,{w:5});box(104,786,228,18,5,{w:6});
  for(let i=0;i<6;i++)bookp(196+(hash(i,2)-.5)*26,GY-i*34,150,34,['#A9C6FF','#FFD27A','#F3F3FA','#FFB3CF'][i%4],{});
  at(PK_.x,GY,1,wb,()=>{stool(0,0,140);stool(4,-157,120,{r:wb*1.6})});
  g.save();g.translate(PK_.x,GY);g.rotate(wb*2.2);g.translate(-PK_.x,-GY);
  // cán chổi + chiếc tất
  ln(650,1004,650,600,{w:12,c:'#8A5A22'});poly(crv([[636,610],[596,470],[650,452],[712,474],[666,610]]),{fill:'#E2B04A',w:6});for(let i=0;i<6;i++)ln(640+i*5,600,606+i*20,474,{w:3.5,c:'#8A5A22'});ln(634,596,668,596,{w:9,c:RED});
  const sw=Math.sin(T*3)*8;ln(655,640,800,628,{w:4});poly(crv([[742,632],[738,700],[750+sw,744],[812+sw,758],[822+sw,722],[782+sw*.6,704],[784,630],[742,632]]),{fill:'#FFB3CF',w:6});ln(742,652,784,650,{w:6});
  hero({e:T>n?'worry':'happy',sweat:T>n});g.restore();
  boba(800,GY,1.0);cat(918,GY,1.05,{f:-1,look:[.6,-1],e:T<n?'':'' });
  for(const[x,y,r]of[[330,1262,28],[704,1266,24],[640,1274,18]])ball(x,y,r,x);
  if(T>n)for(const d of[-1,1])ln(490+d*92,1106,490+d*116,1096,{w:5,c:RED});
});sf(h-.06,'glitch-digital',.55);sf(h+.2,'record-scratch',.45);sf(n,'pop-rubber',.55)}

// ===== 3 · THẬT, nhìn từ trên: bánh "5 tiếng" bị việc vặt gặm =====
const PZ=[['LƯỚT|ĐIỆN THOẠI',-54,.6],['CHƠI|GAME',18,.62],['ĂN|VẶT',90,.62],['NHẮN|TIN',162,.62],['VUỐT|MÈO',226,.62]];
function wedge(x,y,r,a0,a1,o={}){if(a1-a0<.01)return;const c=(a0+a1)/2,P=[[x,y],...arcP(x,y,r,r,a0,a1,Math.max(3,Math.round((a1-a0)*16))),[x,y]];poly(P,{fill:o.crust||'#E09A3E',w:o.w||7});const x2=x+Math.cos(c)*2,y2=y+Math.sin(c)*2;poly([[x2,y2],...arcP(x,y,r*.86,r*.86,a0+.03,a1-.03,Math.max(3,Math.round((a1-a0)*14))),[x2,y2]],{fill:o.ch||'#FFD95A',w:0});
  if(a1-a0>.8)for(const[q,k,s]of[[.28,.62,.1],[.72,.66,.11],[.5,.36,.085]]){const a=lp(a0,a1,q);circ(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k,r*s,{fill:'#E8574A',w:4.5})}}
{const a=A('L02'),b=A('L02','năm'),c=A('L02','nhưng'),d=A('L02','tập'),e=A('L02','bao');
const G=[0,1,2,3,4].map(i=>mid(c-.1,d-.15,i/5)),cx=500,cy=850,R0=262,rad=q=>q*Math.PI/180;
function phoneS(x,y,r,s=1){at(x,y,s,r,()=>{box(-62,-112,124,224,20,{fill:'#2A2F57',w:7});box(-50,-92,100,176,8,{fill:'#A8E3FF',w:4});heart(0,-6,28,PK);ln(-30,48,30,48,{w:6});ln(-30,64,10,64,{w:6})})}
function pad(x,y,r){at(x,y,1,r,()=>{box(-92,-54,184,108,50,{fill:'#D9C6FF',w:7});ln(-62,0,-30,0,{w:9});ln(-46,-16,-46,16,{w:9});circ(42,-12,11,{fill:RED,w:4});circ(62,12,11,{fill:GR,w:4})})}
function bub(x,y,r){at(x,y,1,r,()=>{poly([[-70,-52],[70,-52],[70,34],[-10,34],[-44,66],[-40,34],[-70,34]],{fill:'#B9F0B4',w:7});for(const q of[-30,0,30])spotc(q,-8,8)})}
function snack(x,y,r){at(x,y,1,r,()=>{poly([[-58,-80],[58,-80],[66,80],[-66,80]],{fill:'#FFB057',w:7});ln(-58,-60,58,-60,{w:4});tx('SNACK',0,4,40,{r:-.1})})}
function paw(x,y,r){at(x,y,1,r,()=>{sk([[0,0],[-420,0]],{w:92});sk([[0,0],[-420,0]],{w:78,c:BG,one:true});circ(6,0,50,{w:7});sk([[-30,0],[-420,0]],{w:78,c:BG,one:true});for(const q of[-22,0,22])ln(34,q,54,q,{w:5});for(const i of[0,1])sk([[-120-i*110,-38],[-150-i*110,38]],{w:20,c:'#C7CDE6'})})}
shot(a-.14,'flip','R',()=>{
  const z=K(a,3,eo);cam(lp(500,540,z),lp(930,960,z),lp(1.12,1,z));page({margin:false});
  // mặt bàn gỗ
  poly([[-160,452],[1240,440],[1260,2100],[-180,2100]],{fill:'#F4D7A3',w:9,flat:true});for(let i=0;i<12;i++){const y=520+i*122;cur([[-100,y+hash(i,1)*30],[260,y+hash(i,2)*50],[700,y+hash(i,3)*30],[1200,y+hash(i,4)*50]],{w:4,c:'#D9AC66',a:.8})}
  sheet(190,1180,250,300,-.3,{grid:22});pen(300,1330,210,.9);sheet(860,1230,230,270,.24,{grid:22});
  circ(cx+8,cy+12,R0+62,{fill:'#C98E45',w:0,flat:true,fa:.35});circ(cx,cy,R0+54,{fill:'#E6B36B',w:8});circ(cx,cy,R0+34,{w:4,c:'#B97F38',fill:null});
  // chữ để lại trong chỗ trống
  PZ.forEach(([t,an,k],i)=>{const u=cl((T-G[i]-.3)/.25);if(u>0){const x=cx+Math.cos(rad(an))*R0*k,y=cy+Math.sin(rad(an))*R0*k;t.split('|').forEach((s,j)=>tx(s,x,y+(j-.5)*46,i===0?44:50,{c:'#A32516',a:u}))}});
  // năm miếng
  const thief=[(x,y)=>phoneS(x+70,y-40,.3),(x,y)=>pad(x+84,y+20,-.2),(x,y)=>snack(x-30,y+90,.2),(x,y)=>bub(x-80,y+20,-.1),(x,y,q)=>paw(x-4,y-10,.55)];
  const out=[[700,-330],[720,250],[60,900],[-760,200],[-640,-430]];
  if(T>c-.3){ // lát mỏng còn lại
    const k=T>d?1+.05*Math.sin(T*10):1;at(cx,cy,k,0,()=>wedge(0,0,R0,rad(254),rad(269),{w:6}))}
  for(let i=0;i<5;i++){const a0=-90+72*i,a1=i===4?254:a0+72,go=ei(cl((T-G[i]-.22)/.36)),grab=eo(cl((T-G[i]+.06)/.26)),ph=back(cl((T-(b-.1)-i*.05)/.3));
    const an=rad((a0+a1)/2),mx=Math.cos(an)*R0*.6,my=Math.sin(an)*R0*.6,dx=out[i][0]*go+Math.cos(an)*(T<c?7*Math.max(0,Math.sin((ph>1?1:ph)*Math.PI)):0),dy=out[i][1]*go;
    if(go<1)at(cx+dx,cy+dy,1,go*(i%2?.3:-.3),()=>wedge(0,0,R0,rad(a0),rad(i===4&&T<c-.3?270:a1)));
    if(grab>0&&go<1)thief[i](lp(cx+out[i][0],cx+mx,grab)+dx,lp(cy+out[i][1],cy+my,grab)+dy)}
  // cờ tăm "5 tiếng"
  const f=pop(b,.35)*(1-K(c-.05,.18));if(f>0){ln(cx,cy-10,cx,cy-150,{w:8,c:'#8A5A22'});tag('5 TIẾNG',cx,cy-150,OR,f,74)}
  // 2K10 nhìn từ đỉnh đầu
  const ex=T<c?Math.sin(T*13)*14:0,sh=T>c?Math.sin(T*30)*3:0,X=cx+sh,Y=1400;for(const d of[-1,1]){const h=[X+d*(T>d&&0?120:216),T<c?1206+d*ex:1236];limb([X+d*70,Y+30],[X+d*230,Y-20],h,{w:13});ln(h[0]+d*4,h[1]+30,h[0]-d*8,h[1]-92,{w:8,c:DIM});if(d<0)for(const q of[-12,0,12])ln(h[0]+8+q,h[1]-92,h[0]+8+q,h[1]-126,{w:6,c:DIM});else poly([[h[0]-14,h[1]-88],[h[0]+4,h[1]-88],[h[0]+2,h[1]-160],[h[0]-16,h[1]-136]],{w:5,fill:'#D8DDF0'});circ(h[0],h[1],13,{fill:INK,w:3})}
  poly(crv([[X-60,Y-60],[X-52,Y-122],[X,Y-142],[X+52,Y-122],[X+60,Y-60]]),{fill:OR2,w:8});circ(X,Y,88,{fill:OR,w:9});for(const q of[-.9,0,.9])cur([[X,Y],[X+Math.sin(q)*50,Y-Math.cos(q)*46],[X+Math.sin(q)*86,Y-Math.cos(q)*80]],{w:4,c:OR2});circ(X,Y,11,{fill:OR2,w:5});
  // kính lúp soi lát mỏng
  const m=spr(e-.32,11,.7);if(m>0){const lx=lp(1300,560,m),ly=lp(500,690,m),r=172;ln(lx+r*.72,ly+r*.72,lx+r*1.75,ly+r*1.75,{w:46});ln(lx+r*.8,ly+r*.8,lx+r*1.75,ly+r*1.75,{w:30,c:OR,one:true});circ(lx,ly,r+15,{fill:'#C9CEE3',w:8});g.save();g.beginPath();g.arc(lx,ly,r,0,TAU);g.clip();g.fillStyle='#FFF6DF';g.fillRect(lx-r,ly-r,2*r,2*r);
      at(lx,ly+366,2.05,.148,()=>{wedge(0,0,R0,rad(253.5),rad(270.5),{w:4});g.rotate(-.148);for(const q of[-1,1])spotc(q*9,-186,4.6);cur([[-7,-166],[0,-173],[7,-166]],{w:3.4});cur([[34,-214],[41,-200],[34,-192],[27,-200],[34,-214]],{fill:BL,w:2,c:'#1C2660'})});g.restore();circ(lx,ly,r,{fill:null,w:8});arc(lx,ly,r*.8,r*.8,-2.7,-2,{c:WH,w:10,one:true});tag('TẬP TRUNG',lx-10,ly+r+6,'#FFFEFA',pop(e-.02,.3),62,{c:'#D22F16'})}
});sf(a-.14,'page-turn-crisp',.6);sf(b,'pop-organic',.55);['swipe-organic','swipe-studio','card-slide-1','card-slide-2','cloth-swoosh'].forEach((q,i)=>sf(G[i]+.15,q,.55));sf(e-.25,'whoosh-fast',.35);sf(e+.05,'question-curious',.45)}

// ===== 4 · ẢO: cung điện tài liệu  → 5 · THẬT: nguyên tem, chỉ có con nhện đọc =====
{const a=A('L03'),b=A('L03','trăm'),c=A('L03','nhưng'),d=A('L03','đọc'),o=A('L03','mở');
const HT=[4,6,7,9,7,6,4];
function folder(x,y,w,h,c,t){poly([[x-w/2,y-h],[x-w*.14,y-h],[x-w*.04,y-h+12],[x+w/2,y-h+12],[x+w/2,y],[x-w/2,y]],{fill:c,w:5});ln(x-w*.34,y-h*.42,x+w*.2,y-h*.42,{w:4,a:.8});if(t)ln(x-w*.34,y-h*.24,x+w*.02,y-h*.24,{w:4,a:.6})}
shot(a-.16,'gog','V',()=>{
  const z=K(a+.35,Math.max(.8,b-a+.35),eio);cam(lp(490,540,z),lp(1080,960,z),lp(1.75,1,z));vbg();
  glow(490,860,620,'#FF4FA3',.42);
  let n=0;for(let r=0;r<9;r++)for(let c_=0;c_<7;c_++){if(r>=HT[c_])continue;const t=a-.25+r*.17+hash(c_,r)*.12,k=pop(t,.26);n++;if(k<=0)continue;const x=490+(c_-3)*114,y=GY-r*80,C=[PK,BL,'#8A5CF0',YE,'#FF9ACB'][Math.floor(hash(c_,r+5)*5)];at(x,y,k,0,()=>folder(0,0,106,76,C,r%2))}
  const tp=GY-9*80;const tb=a-.25+9*.17;if(T>tb){ln(490,tp,490,tp-96*K(tb,.2),{w:8});pix('star',490,tp-104,7,{k:pop(tb+.1)})}
  for(const q of[1,5]){const k=pop(a-.25+HT[q]*.17+.1,.3);const x=490+(q-3)*114,y=GY-HT[q]*80;if(k>0)poly([[x-56,y],[x,y-86*k],[x+56,y]],{fill:PK,w:6})}
  // cổng + 2K10 làm phép
  for(let i=0;i<12;i++){const u=((T-a)*1.15+i/12)%1,d=i%2?-1:1,x0=490+d*560,x=lp(x0,490+d*(60+hash(i,3)*230),u),y=lp(1240,620+hash(i,6)*460,u)-Math.sin(u*Math.PI)*170;at(x,y,.9*(1-u*.5),u*3*d,()=>box(-24,-32,48,64,5,{fill:WH,w:5,c:'#2A1258'}));for(let q=1;q<4;q++){g.fillStyle=q%2?PK:BL;g.globalAlpha=.7-q*.18;g.fillRect(x-d*q*30-6,y+q*12,13,13);g.globalAlpha=1}}
  poly([...arcP(490,GY-150,108,120,Math.PI,TAU,18),[598,GY],[382,GY]],{fill:'#1A0D3D',w:7});
  fig({x:490,y:GY,s:.66,who:'10',vr:1,cape:92,e:'happy',look:[.3,-.3],lean:Math.sin(T*8)*.05,hands:[[-120+Math.sin(T*9)*24,-100],[120+Math.cos(T*9)*24,-104]],feet:[[-36,0],[36,0]]});
  for(const[x,y,i]of[[210,690,0],[800,640,1],[236,930,2],[772,900,3]]){const u=((T-a)*1.3+i*.27)%1;ptx('LƯU!',x,y-u*46,2.7,{k:cl(z*3-1)*(u<.12?u/.12:1),a:1-u*u,c:i%2?YE:GR})}
  lens()});
sf(a-.16,'whoosh-deep',.55);sf(a+.12,'switch-toggle',.6);for(let i=0;i<5;i++)sf(a+.35+i*.22,i%2?'pop-hand':'pop-message',.32);sf(b,'reveal-glass',.4);
shot(c-.08,'glitch','R',()=>{
  const z=K(c,2.2,eo);cam(lp(520,540,z),lp(860,960,z),lp(1.12,1,z));page({tint:'#F1EDE2'});gnd();
  const S=(x,w,n,sd)=>{let y=GY;for(let i=0;i<n;i++){const h=54+Math.floor(hash(i,sd)*3)*10,dx=(hash(i,sd+2)-.5)*30,C=['#FFFEFA','#FFE08A','#C9DBFF','#FFC9DD','#CDEFC9'][Math.floor(hash(i,sd+7)*5)];
      box(x-w/2+dx,y-h,w,h,8,{fill:C,w:6});ln(x+dx,y-h+3,x+dx,y-3,{w:10,c:'#D9A84E',one:true,a:.85});if(i%2===0)at(x+dx-w*.235,y-h/2,1,-.05,()=>{box(-60,-19,120,38,4,{w:3.5,c:RED,fill:BG});tx('NGUYÊN TEM',0,1,23,{c:RED})});else ln(x+dx+w*.14,y-h/2,x+dx+w*.36,y-h/2,{w:5,c:DIM});y-=h}
    // bụi
    for(let i=0;i<7;i++)cur([[x-w/2+i*w/7,y-3],[x-w/2+(i+.5)*w/7,y-15],[x-w/2+(i+1)*w/7,y-3]],{w:4,c:DIM});return y};
  const yl=S(236,270,11,2),yr=S(806,262,12,11);
  // mạng nhện giăng giữa hai chồng
  const wx=520,wy=720,sp=[[372,560],[520,480],[676,520],[690,700],[668,900],[520,960],[366,880],[352,720]],wo={w:3.6,c:'#8D9ACB',one:true};sp.forEach(q=>ln(wx,wy,q[0],q[1],wo));for(const k of[.28,.5,.72,.92])for(let i=0;i<8;i++){const p=mix([wx,wy],sp[i],k),q=mix([wx,wy],sp[(i+1)%8],k),m=mix(mix(p,q,.5),[wx,wy],.13);cur([p,m,q],wo)}
  for(const[x,y]of[[118,yl],[925,yr+20]])for(let i=0;i<3;i++)cur([[x-20+i*8,y+110-i*34],[x+14+i*14,y+56-i*20],[x+66-i*10,y+6]],wo);
  // nhện mọt sách
  const dr=spr(c-.15,9,.5),sy=lp(330,700,dr),rd=K(d-.05,.4);ln(520,434,520,sy-50,wo);tape(520,436,110,-.05);spider(520,sy,1.12,{r:Math.sin(T*1.8)*.05});openbook(520,sy+104,1.0,{flip:T>o?cl((T-o)/.4):0,cv:OR});for(const q of[-1,1])cur([[520+q*48,sy+34],[520+q*96,sy+62],[520+q*88,sy+96]],{w:7});
  const k=pop(d,.3);if(k>0)at(724,sy-74,k,.05,()=>{poly([...rrp(-96,-48,192,92,40)],{w:6});poly([[-70,36],[-34,40],[-92,74]],{w:6});ln(-66,37,-38,39,{c:BG,w:9,one:true});tx('Hay ghê!',0,-2,48)});
  // 2K10 ngủ gục, kính vẫn trên mặt
  const br=Math.sin(T*2.2)*.03;sit(478,{s:.8,who:'10',vr:1,e:'sleep',lean:.16+br,nod:.32,f:1,hands:[[10,120],{w:[566,GY-10]}],feet:[{w:[620,GY-4]},{w:[664,GY-4]}],kn:[-1,-1].map(()=>.2)});zzz(560,1010,1);
  cat(360,GY,.8,{pose:'loaf',e:'sleep'});
});sf(c-.08,'glitch-logo',.45);sf(c+.1,'thud-dull',.5);sf(o,'book-flip-1',.6);sf(d,'pop-organic',.4)}

// ===== 6 · THẬT: thời khoá biểu kín màu rồi rụng như lá =====
{const a=A('L04'),b=A('L04','kín'),t=A('L04','tuần'),c=A('L04','nhưng'),d=A('L04','được'),e=A('L04','mấy');
const D=['T2','T3','T4','T5','T6','T7','CN'],M=['TOÁN','LÝ','HOÁ','ANH','VĂN','SINH','SỬ'],bx=124,by=476,cw=114,rh=112,KEEP=[8,18,5];
shot(a-.16,'tear','R',()=>{
  const sh=kick(t+.05,40,7)*8;cam(540,960+sh,1);page({margin:false});gnd();
  const P=[[bx-12,by],[bx+7*cw+12,by],[bx+7*cw+12,by+64+4*rh+14],[bx-12,by+64+4*rh+14]];shade(P,10,12);poly(P,{w:8});poly([[bx-12,by],[bx+7*cw+12,by],[bx+7*cw+12,by+58],[bx-12,by+58]],{fill:'#A9C6FF',w:6});
  for(const q of[2/7,5/7])ln(bx+7*cw*q,by-26,bx+7*cw*q,by+18,{w:9});
  D.forEach((s,i)=>tx(s,bx+(i+.5)*cw,by+31,46,{}));for(let i=1;i<7;i++)ln(bx+i*cw,by+58,bx+i*cw,by+70+4*rh,{w:3.5,c:DIM});for(let i=1;i<4;i++)ln(bx-10,by+62+i*rh,bx+7*cw+10,by+62+i*rh,{w:3.5,c:DIM});
  const cell=i=>[bx+(i%7+.5)*cw,by+64+(Math.floor(i/7)+.5)*rh],t1=i=>mid(a-.05,t+.05,(i+hash(i,3)*2)/29),fl=i=>c+.02+hash(i,21)*Math.max(.35,(d-c)*.95),gx=250,X=T<c?490:490;
  const nt=(i,x,y,r,s=1)=>note(x,y,cw-14,rh-14,NOTE[(i%7+(i/7|0)*2)%6],M[(i*3+(i/7|0))%7],{r,k:s,z:42});
  const land=i=>[170+hash(i,31)*640,GY-14-hash(i,33)*96*(1-Math.abs(hash(i,31)-.5)*1.5)];
  // rơi phía sau 2K10
  const falling=[];for(let i=0;i<28;i++){const[x,y]=cell(i),u=eo(cl((T-t1(i))/.16)),keep=KEEP.includes(i);if(u<=0)continue;if(keep||T<fl(i)){const pre=keep?0:cl((T-fl(i)+.18)/.18);nt(i,lp(gx+230,x,u),lp(1000,y,u),(1-u)*2+(hash(i,8)-.5)*.1+pre*Math.sin(T*50)*.08)}else falling.push(i)}
  const drop=i=>{const[x,y]=cell(i),l=land(i),u=(T-fl(i))/(.55+hash(i,35)*.35),k=cl(u);nt(i,lp(x,l[0],k)+Math.sin(k*9+i)*46*(1-k)*Math.sin(k*3),lp(y,l[1],k*k*.6+k*.4),(hash(i,37)-.5)*(k*3.4))};
  const boss=T<c,wv=Math.sin(T*21);falling.filter(i=>i%3===0).forEach(drop);
  const hs=boss?[[-60-wv*50,20-60*Math.abs(wv)],[70+wv*50,-30-60*Math.abs(Math.cos(T*21))]]:T<e?[[-90,-60+Math.sin(T*16)*20],[90,-50-Math.sin(T*16)*20]]:[[-64,150],[64,150]];
  const F=fig({x:490,y:GY,s:.72,who:'10',e:boss?'happy':T<e?'panic':'flat',look:boss?[.2,-.6]:T<e?[Math.sin(T*9)*.8,-.5]:[0,.1],hands:hs,feet:[[-34,0],[34,0]],sweat:T>c&&T<e,vr:boss?1:'up',bow:0});
  falling.filter(i=>i%3!==0).forEach(drop);
  if(T>e){const k=pop(e,.25);note(F.hd[0]+24,F.hd[1]+20,70,66,NOTE[1],'?',{k,r:.2,z:52})}
  KEEP.forEach((i,j)=>{const[x,y]=cell(i);check(x+26,y+30,20,K(c+.25+j*.1,.2));redring(x,y,66,60,K(e-.1+j*.12,.26))});
  if(T>t-.2&&T<c+.16){ptxR('KÍN LỊCH!',490,770,t-.2)}
});
function ptxR(s,x,y,t0){at(x,y,pop(t0,.25)*(1-K(c+.02,.12)),-.08,()=>{box(-200,-62,400,120,16,{fill:RED,w:8});tx(s,0,0,92,{c:WH})})}
sf(a-.16,'cloth-swoosh',.55);for(let i=0;i<6;i++)sf(mid(a,t,i/6),i%2?'card-place':'pop-hand',.32);sf(t+.03,'wood-hit-medium',.6);sf(c,'whoosh-swish-large',.4);sf(c+.35,'card-slide-2',.45);sf(e,'pop-rubber',.5)}

// ===== 7 · ẢO: nghiện video chữa bài, thanh ĐỘ HIỂU đầy vùn vụt =====
{const a=A('L05'),v=A('L05','chữa'),b=A('L05','cảm'),c=A('L05','hiểu'),d=A('L05','hết'),n0=A('L06');
shot(a-.16,'gog','V',()=>{
  const z=K(a+.3,1.2),q=kick(d,38,6)*12;cam(lp(560,540,z),lp(880,960,z)+q,lp(1.16,1,z));vbg();glow(600,780,560,'#3CCBFF',.3);
  const sx=330,sy=486,sw=430,sh=640,stp=Math.max(.3,(c-a)/6),u=(T-a+.2)/stp,i0=Math.floor(u),off=(i0+eio(cl((u-i0)*2.2)))*330;
  poly([[210,1210],[sx+10,sy+30],[sx+10,sy+sh-30]],{fill:'#3CCBFF',w:0,fa:.12});
  box(sx-22,sy-22,sw+44,sh+44,40,{fill:'#12082C',w:9});inWorld('V',rrp(sx,sy,sw,sh,22),()=>{g.fillStyle='#1B0F40';g.fillRect(sx,sy,sw,sh);
    for(let i=i0-1;i<i0+4;i++){const y=sy+14+(i)*330-off+0,C=['#5B34B8','#1F6FB8','#A8327A','#2F8F6B'][((i%4)+4)%4];if(y>sy+sh||y<sy-330)continue;box(sx+16,y,sw-32,300,16,{fill:C,w:6});
      // thầy que chữa bài
      box(sx+150,y+26,238,160,8,{fill:'#12382E',w:5});const f=((i%3)+3)%3;if(f===0){cur([[sx+176,y+60],[sx+230,y+160],[sx+290,y+60]],{w:5});ln(sx+176,y+150,sx+360,y+150,{w:4})}else if(f===1){poly([[sx+180,y+160],[sx+300,y+160],[sx+180,y+52]],{w:5,fill:null});ln(sx+320,y+80,sx+366,y+80,{w:5});ln(sx+320,y+104,sx+352,y+104,{w:5})}else{tx('x = ?',sx+270,y+106,72)}
      circ(sx+84,y+74,26,{w:6});ln(sx+84,y+100,sx+84,y+176,{w:7});ln(sx+84,y+118,sx+146,y+92+Math.sin(T*9+i)*16,{w:7});ln(sx+84,y+118,sx+52,y+160,{w:7});ln(sx+84,y+176,sx+62,y+214,{w:7});ln(sx+84,y+176,sx+106,y+214,{w:7});
      ln(sx+40,y+256,sx+sw-44,y+256,{w:8,c:'#12082C'});ln(sx+40,y+256,lp(sx+60,sx+sw-60,((T*1.4+i*.3)%1)),y+256,{w:9,c:PK});pix('cur',sx+sw-86,y+240,0)}
  });
  poly(rrp(sx,sy,sw,sh,22),{fill:null,w:6,c:BL});
  // thanh độ hiểu
  const lv=T>d?1:.92*Math.pow(cl((T-a)/(d-a)),.8),N=11;box(818,560,92,566,16,{fill:'#12082C',w:7});for(let i=0;i<N;i++){const on=i/N<lv;box(832,1076-i*49,64,40,5,{fill:on?(i>8?YE:i>4?PK:BL):'#2F1C60',w:on?4:2.5,c:on?'#12082C':'#5B3FA5'})}
  ptx('ĐỘ HIỂU',866,1168,1.55,{});if(T>d-.02)ptx('MAX!',850,520,3.4,{k:pop(d,.25)*(1+.07*Math.sin(T*18)),r:.08,c:YE});
  // 2K10 trên ghế lười, gật như giã gạo
  const nd=Math.max(0,Math.sin(((T-a+.2)/stp)*Math.PI*2-1.2));poly(crv([[60,GY],[36,1180],[120,1120],[230,1150],[320,1210],[330,GY],[60,GY]]),{fill:'#8A5CF0',w:8});
  sit(178,{y:1236,s:.86,who:'10',vr:1,cape:0,e:T>b?'happy':'smile',look:[.6,0],lean:.1,nod:.08+nd*.34,hands:T>d?[[-60,-110],[110,-90]]:[[10,120],[74,60+nd*20]],feet:[{w:[352,GY]},{w:[392,GY]}]});
  // HIỂU RỒI! bật ra theo nhịp vuốt
  for(let i=Math.max(0,i0-1);i<=i0;i++){const t0=a-.2+(i+.35)*stp,w=T-t0;if(w<0||w>.75||T>c+.1)continue;ptx('HIỂU RỒI!',[545,500,560][i%3],[1010,640,820][i%3]-w*50,3.1,{k:pop(t0,.2),a:1-cl((w-.45)/.3),r:[-.1,.09,-.05][i%3],c:[YE,GR,'#FFFDF8'][i%3]})}
  if(T>d)for(let i=0;i<14;i++){const w=(T-d)/.8,an=i/14*TAU;if(w<1)pix(i%2?'star':'coin',540+Math.cos(an)*620*eo(w),820+Math.sin(an)*520*eo(w),5,{a:1-w})}
  lens()});
sf(a-.16,'whoosh-deep',.5);sf(a+.12,'switch-toggle',.5);{const s=Math.max(.3,(c-a)/6);for(let i=0;i<6;i++){sf(a-.2+i*s+.05,'swipe-studio',.28);sf(a-.2+(i+.35)*s,'pop-message',.3)}}sf(d,'success-studio',.5);

// ===== 8 · THẬT: tờ giấy trắng mênh mông =====
const e=A('L06','tự'),f=A('L06','chẳng'),h=A('L06','câu');
shot(n0-.1,'crt','R',()=>{
  const z=K(n0,1.7,eo);cam(540,960,lp(1.3,1,z));page({mx:150});
  const dots=(y,x0=190,x1=1040)=>{g.save();g.fillStyle=INK;g.globalAlpha=.55;for(let x=x0;x<x1;x+=17){g.beginPath();g.arc(x,y+vn(3,x*.05)*1.5,2.6,0,TAU);g.fill()}g.restore()};
  for(const[i,y]of[[1,590],[2,960],[3,1330]]){tx('Câu '+i+'.',250,y-70,86,{al:'center'});dots(y);dots(y+96);if(i<3)dots(y+192)}
  const tx_=lp(1160,-160,(T-n0+.2)/(E('L06')-n0+.9)),ty=640-Math.abs(Math.sin(T*6))*30;at(tx_,ty,1,-T*6,()=>{for(let i=0;i<6;i++)circ(Math.cos(i)*9,Math.sin(i*2)*9,44-i*4,{w:4,c:'#B98A3A',fill:null,j:7})});
  // viết được mỗi chữ "Giải:"
  tx('Giải:',462,1012+4,80,{c:BL2,a:K(e,.15)});
  const wr=cl((T-e)/(f-e)),fall=ei(cl((T-f)/.28)),S=crv([[566,1024],[590,1004],[604,1030],[626,1006],[640,1032],[664,1008],[690,1026]]);sk(S,{c:BL2,w:7,p:wr});
  if(T>f)redring(622,1016,92,40,K(f+.1,.2),{w:6});
  const px=lp(570,694,wr),py=1026+Math.sin(T*26)*(T<f&&T>e?6:0),r=lp(.32+Math.sin(T*22)*.02*(T<f?1:0),1.5,back(fall)>1?1-(back(fall)-1)*.6:back(fall));
  // 2K10 bé xíu ôm cây bút khổng lồ, đứng trên dòng kẻ
  const base=1152,hx=px+Math.sin(r)*230,hy=py-Math.cos(r)*230;
  const drawPen=()=>pen(px,py,400,r,{w:36});if(fall>.05)drawPen();
  const down=K(f+.3,.3);if(T<f+.3)fig({x:lp(px+92,px+92,1),y:base,s:.72,f:-1,who:'10',vr:'up',e:T<e?'smile':T<f?'grit':'wow',sweat:T>e,look:[.3,.1],lean:T<f?.14:-.12,hands:T<f?[{w:[hx,hy]},{w:[px+Math.sin(r)*170,py-Math.cos(r)*170]}]:[[-110,-60],[110,-70]],feet:[[-44,0],[44,0]],over:true});
  if(T<f+.3&&fall<=.05)drawPen();
  if(T>=f+.3)sit(px+92,{y:base,s:.72,f:-1,who:'10',vr:'up',e:'panic',sweat:true,look:[.2,.1],lean:.12,nod:.05,hands:[[36,-52],[-30,-52]],feet:[{w:[px-30,base-2]},{w:[px-66,base-2]}]});
  for(let i=0;i<3;i++){const k=pop(f+.32+i*.12,.25)*1;tx('?',px+60+i*74,730-(i%2)*46,[90,120,84][i],{s:k,c:[RED,INK,BL2][i],r:(i-1)*.2})}
  // cỏ lăn trên câu 1, mèo ngủ ở câu 3
  cat(790,1330,1.0,{pose:'loaf',f:-1,e:T>f?'':'sleep',look:[.5,-1]});
});sf(n0-.1,'tape-stop-brake',.6);sf(e,'typing-burst',.22);sf(f+.26,'thud-dull',.6);sf(h,'question-curious',.35)}

// ===== 9 · THẬT, nhìn từ trên: bốn tấm ảnh bằng chứng =====
const mini10=(x,y,s,o={})=>fig({x,y,s,who:'10',...o});
const MINI=[
 ()=>{circ(0,4,98,{fill:'#E6B36B',w:5});at(0,0,1,0,()=>wedge(0,4,84,-1.86,-1.57,{w:4}));for(const[t,x,y]of[['game',34,22],['mèo',-44,-6],['tin nhắn',-20,56]])tx(t,x,y,26,{c:'#A32516',r:-.1})},
 ()=>{for(let i=0;i<5;i++){box(-134,70-i*34,92,34,5,{fill:NOTE[i%6],w:4.5});box(44,70-i*34,92,34,5,{fill:NOTE[(i+3)%6],w:4.5})}for(let i=0;i<6;i++){const a=i/6*TAU;ln(0,-20,Math.cos(a)*62,-20+Math.sin(a)*70,{w:2.6,c:DIM})}for(const k of[.4,.75])sk(arcP(0,-20,62*k,70*k,0,TAU,12),{w:2.6,c:DIM});spider(0,-18,.42)},
 ()=>{box(-124,-88,248,176,6,{w:4.5});for(let i=1;i<5;i++)ln(-124+i*49.6,-88,-124+i*49.6,88,{w:2.6,c:DIM});for(let i=1;i<4;i++)ln(-124,-88+i*44,124,-88+i*44,{w:2.6,c:DIM});for(const[i,j]of[[1,1],[3,2]])box(-120+i*49.6,-85+j*44,42,38,3,{fill:NOTE[i],w:3.5});for(let i=0;i<5;i++)at(-100+i*48,94-(i%2)*8,1,i,()=>box(-18,-16,36,32,3,{fill:NOTE[i],w:3.5}))},
 ()=>{tx('Câu 1.',-74,-62,44);tx('Giải: ~~',-52,-14,40,{c:BL2});for(let i=0;i<3;i++)ln(-120,24+i*30,120,24+i*30,{w:2.6,c:DIM});tx('?',84,-34,92,{c:RED})}];
{const a=A('L07'),b=A('L07','bản'),c=A('L07','tình'),r=A('L07','rất');
const PO=[[312,636,-.06],[702,630,.05],[306,968,.04],[708,972,-.05]],tt=i=>mid(a+.02,c+.1,i/4);
shot(a-.14,'up','R',()=>{
  const z=K(a,2,eo);cam(540,lp(900,960,z),lp(1.08,1,z));page();
  {const P=[[96,452],[930,446],[936,1152],[90,1156]];shade(P,12,16);poly(P,{fill:'#C98E45',w:9,flat:true});const Q=[[122,478],[904,472],[910,1126],[116,1130]];poly(Q,{fill:'#E9C48C',w:6,flat:true});for(let i=0;i<190;i++){g.fillStyle=hash(i,1)>.5?'rgba(150,96,34,.35)':'rgba(255,240,210,.6)';g.beginPath();g.ellipse(134+hash(i,2)*758,490+hash(i,3)*626,3+hash(i,4)*5,2.5,hash(i,5)*3,0,TAU);g.fill()}}
  PO.forEach(([x,y,q],i)=>{const t=tt(i),u=cl((T-t)/.2);if(u<=0)return;const s=lp(1.7,1,eo(u));al(u*1.5,()=>at(x,y,s*.94,q+(1-u)*.3,()=>{sheet(0,0,356,330,0,{w:6});poly([[-156,-144],[156,-144],[156,92],[-156,92]],{fill:'#F1F5FF',w:5,flat:true});g.save();g.beginPath();g.rect(-154,-142,308,232);g.clip();at(0,-26,1,0,MINI[i]);g.restore();tx(['5 tiếng','trăm tài liệu','kín cả tuần','tự làm lại'][i],0,126,42);circ(0,-150,13,{fill:[RED,'#4C8DFF',GR,OR][i],w:5})}))});
  // 2K10 ló đầu ở mép dưới, nhìn từng tấm
  const i=Math.min(3,Math.max(0,Math.floor((T-tt(0))/((tt(3)-tt(0))/3)))),lk=T>c+.35?[.05,.1]:[[-.9,-.9],[.9,-.9],[-1,-.2],[1,-.2]][i],up=spr(a+.05,10,.7),k=K(c+.2,.3);
  fig({x:496,y:lp(2200,1770,up),s:1.12,who:'10',vr:'up',e:T>c+.3?'worry':T>tt(2)?'wow':'flat',sweat:T>c+.3,look:lk,nod:lk[0]*.08,hands:[[-46,160],mix([48,150],[14,34],k)]});
  if(k>0)tx('mình?',712,1262,96,{c:RED,s:pop(c+.32,.25),r:-.12});
});sf(a-.14,'swipe-organic',.45);PO.forEach((_,i)=>sf(tt(i)+.12,i%2?'card-place':'camera-shutter',.5));

// ===== 10 · CÚ LẬT: tháo kính =====
const f=A('L07','rơi'),n=A('L07','nỗ'),pl=n-.34;
const lensIn=(x,y,w,h)=>{g.fillStyle='#1B0F40';g.fillRect(x-w,y-h,2*w,2*h);const fall=T>f?1:0;
  for(let i=0;i<7;i++){const u=((i+(fall?(T-f)*3.2:T*.4))%7)/7,k=u*u*1.3;sk(rrp(x-w*k,y-h*1.2*k,2*w*k+1,2.4*h*k+1,4),{close:true,w:3+6*u,c:i%2?PK:BL,a:.35+.6*u})}
  if(!fall){for(let i=-3;i<=3;i++)box(x+i*24-12,y+42+Math.abs(i)*16,24,80,2,{fill:'#5A2FB0',w:2.5,c:PK});fig({x,y:y+42,s:.18,who:'10',e:'happy',w:16,hands:[[-120,-100],[120,-100]],cape:80});for(let i=0;i<6;i++)pix(i%2?'coin':'star',x+(hash(i,3)-.5)*w*.95,y-h*.4+((T*70+i*37)%(h*.9)),3)}
  else at(x+Math.sin(T*5)*20,y+Math.cos(T*4)*8,1,(T-f)*5,()=>fig({x:0,y:62,s:.25,who:'10',e:'panic',w:15,hands:[[-120,-60],[120,-90]],feet:[[-80,-40],[80,-60]],cape:80}))};
shot(r-.1,'whip','V',()=>{
  const u=T<pl?-.0*0:eio(cl((T-pl)/.55)),z=K(r,1.3,eo),sk_=kick(n+.1,36,6)*10;cam(540+sk_,960,lp(1.1,1,z)+K(n+.1,1,eo)*.03);
  const gx=lp(566,520,u),gy=lp(866,1226,u),gr=lp(0,-.07,u)+Math.sin(T*3)*.01,tug=T>f&&T<pl?Math.sin(T*40)*3:0,yb=lp(300,2300,eio(cl((T-pl)/.5)))-(T<pl?900:0);
  const all=()=>{
    const V=WD==='V';if(V){vbg({floor:false});for(let i=0;i<9;i++)pix(['coin','star','heart'][i%3],110+hash(i,2)*860,520+((hash(i,3)*900+T*(T>f?900:60)*(T>f?-1:1))%900+900)%900,6,{a:.8})}
    else{page({dd:false});box(690,560,220,250,8,{w:6});ln(800,560,800,810,{w:5});ln(690,685,910,685,{w:5});box(676,806,248,18,5,{w:6});cat(858,1400,1.35,{f:-1,look:[.7,-.5]})}
    // vai + thân
    ln(500,1080,500,1900,{w:20});
    head([500,846+tug*.4],236,1,T>f?.06*Math.sin(T*(T<pl?14:2)):0,{who:'10',s:4,look:T<n+.35?[.3,.0]:[.05,.15],e:T<f?'smile':T<pl?'panic':T<n+.16?'grit':T<n+.75?'wow':'worry',sweat:T>f&&T<pl});
    if(T<pl+.1)poly([[264,820],[380,836],[380,900],[270,890]],{fill:'#3B4270',w:10,flat:true});
    at(gx+tug,gy,1,gr,()=>vrBody(0,0,456,224,12,lensIn));
    const hk=cl((T-f-.05)/.25),H=d=>{const c=Math.cos(gr),s=Math.sin(gr);return[gx+tug+d*226*c,gy+d*226*s+14]};
    for(const d of[-1,1]){const h=mix([500+d*250,1500],H(d),eo(hk)),j=ik([500,1140],h,235,235,p=>d*p[0]+p[1]*.3);limb([500,1140],j[0],j[1],{w:19});circ(j[1][0],j[1][1],20,{fill:INK,w:4})}
  };
  world('V');if(T<pl+.5)all();if(T>pl){const P=[[-200,-400],[1300,-400]];for(let i=20;i>=0;i--)P.push([-200+i*75,yb+(hash(i,5)-.5)*70+(i%2?22:-22)]);inWorld('R',P,all);if(T<pl+.5){g.save();g.beginPath();for(let i=0;i<=20;i++){const x=-200+i*75,y=yb+(hash(i,5)-.5)*70+(i%2?22:-22);i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle='#fff';g.lineWidth=16;g.stroke();g.strokeStyle='#FF4FA3';g.lineWidth=5;g.stroke();g.restore()}}
  if(T<pl)lens();
},()=>T>pl+.12?'R':'V');sf(r-.1,'whoosh-fast',.4);sf(f,'riser-short-1s',.4);sf(pl,'suckback-vacuum',.5);sf(n,'sub-boom-cinema',.6);sf(n+.3,'gasp-surprise',.35)}

// ===== 11 · THẬT: chạy trối chết → kéo máy ra: máy chạy bộ, ốc sên vượt mặt =====
{const a=A('L08'),h=A('L08','chăm'),b=A('L09'),t=A('L09','thời'),c=A('L09','nhưng');
function snail(x,y,s){at(x,y,s,0,()=>{const q=Math.sin(T*5)*6;poly(crv([[-70,0],[-40,-22],[40,-24],[62,-60],[88,-64],[92,-30],[84+q,0],[-70,0]]),{fill:'#FFE08A',w:7});ln(70,-60,64,-92,{w:5});ln(84,-62,92,-94,{w:5});spotc(64,-95,6);spotc(92,-97,6);cur([[74,-34],[80,-28],[88,-33]],{w:4});circ(-6,-54,46,{fill:'#FFB3CF',w:7});sk(Array.from({length:26},(_,i)=>[-6+Math.cos(i*.42)*(38-i*1.4),-54+Math.sin(i*.42)*(38-i*1.4)]),{w:5})})}
// nhìn trong kính: đường đua huy hoàng. (sx,sy) tâm trên màn hình, k tỉ lệ
function race(sx,sy,k){g.setTransform(1,0,0,1,0,0);g.translate(sx,sy);g.scale(k,k);g.translate(-540,-960);const y=GY;vbg({floor:false});g.fillStyle='#140A31';g.fillRect(-1500,y,4000,2500);
  for(let i=0;i<9;i++){const u=(((i*190-T*330)%1710)+1710)%1710-300,h=170+hash(i,2)*330;box(u,y-h,150,h,4,{fill:['#3B1C7A','#4A2594','#2D155F'][i%3],w:5,c:'#7B4BD8'});for(let q=0;q<Math.floor(h/60);q++)for(const w of[0,1])if(hash(i,q,w)>.4){g.fillStyle=[PK,BL,YE][(q+w+i)%3];g.globalAlpha=.8;g.fillRect(u+30+w*56,y-h+26+q*58,32,24);g.globalAlpha=1}}
  ln(-300,y,1500,y,{w:9,c:PK});for(let i=0;i<8;i++){const u=(((i*220-T*1500)%1760)+1760)%1760-340;ln(u,y+70,u+110,y+70,{w:12,c:YE});ln(u*1.2-60,y+190,u*1.2+90,y+190,{w:14,c:PK,a:.7})}
  for(let i=0;i<14;i++){const u=(T*2.8+hash(i,1))%1,yy=470+i*58;ln(1150-u*1500,yy,1150-u*1500-120-hash(i,2)*200,yy,{w:7,c:i%2?BL:PK,a:Math.sin(u*Math.PI)*.8})}
  for(let i=0;i<4;i++){const u=(((i*330-T*900)%1320)+1320)%1320-120;pix('coin',u,820+(i%2)*60,8,{k:[Math.cos(T*9+i),1]})}
  const R=run(T*17,112,92);const F=fig({x:460,y:y-6,s:1.12,who:'10',vr:1,cape:130,e:'happy',look:[.7,0],...R});
  for(let i=0;i<5;i++){const u=(T*1.9+i/5)%1;pix('star',F.hd[0]-120-u*260,F.hd[1]+60+hash(i,3)*150-u*40,5,{a:1-u})}
  ptx('SIÊU CHĂM!',690,560,3.3,{k:pop(h-.05,.3)*(1+.05*Math.sin(T*16)),r:-.06});ptx('+1',820,760-((T*150)%90),3,{c:GR,a:1-((T*150)%90)/90})}
shot(a-.16,'gog','V',()=>{
  const e=eio(cl((T-b+.15)/.75));if(e<=0){race(540,960+DY,lp(1.1,1,K(a,1.5,eo)));lens();return}
  world('R');const zz=Math.exp(lp(Math.log(60),0,e)),RN=run(T*17,104,84),HR=64.68,hx=414+Math.sin(.24)*164.64+Math.sin(.14)*(HR+11.76),hy=GY-66-(240-RN.cr)*.98+Math.sin(T*2.4+414)*2.156-Math.cos(.24)*164.64-Math.cos(.14)*(HR+11.76),vx=hx+20.5,vy=hy+12,fo=eio(1-cl((zz-1)/2.6)),cx=lp(vx,540,fo),cy=lp(vy,960,fo);cam(cx,cy,zz);page({tint:'#EEF4FF'});gnd();
  // đích đứng yên một chỗ
  ln(905,GY,905,672,{w:10});{const w=182,U=[],D=[];for(let i=0;i<=8;i++){const u=i/8,q=Math.sin(u*4-T*5)*7*u;U.push([905-w*u,680+q]);D.push([905-w*u,776+q])}poly([...U,...D.reverse()],{fill:GR,w:7});tx('ĐÍCH',816,728,64,{c:WH})}
  poly([[196,GY-60],[650,GY-60],[676,GY-16],[176,GY-16]],{fill:'#B9C3E8',w:8});ln(200,GY-62,648,GY-62,{w:15});for(let i=0;i<9;i++){const u=((i/9-T*1.9)%1+1)%1;ln(214+u*420,GY-62,232+u*420,GY-62,{w:7,c:WH,one:true})}for(const x of[214,634])circ(x,GY-38,17,{w:6});
  ln(646,GY-40,690,GY-330,{w:12});ln(690,GY-318,610,GY-300,{w:12});box(640,GY-430,150,118,16,{fill:'#2A2F57',w:7,flat:true});tx('GIỜ HỌC',715,GY-396,36,{c:'#FFE14D'});for(let i=0;i<5;i++){const on=(Math.floor(T*9)%5)>=i;box(656+i*25,GY-370,18,38,3,{fill:on?OR:'#4A5190',w:3,flat:true})}
  const F=fig({x:414,y:GY-66,s:.98,who:'10',pack:true,vr:1,e:'grit',look:[.7,0],sweat:true,...RN,nod:-.1});
  for(let i=0;i<6;i++){const u=(T*1.9+i/6)%1;const x=F.hd[0]-70-u*170,y=F.hd[1]-20+u*u*190-u*60+hash(i,3)*40;cur([[x,y-15],[x+9,y+3],[x,y+13],[x-9,y+3],[x,y-15]],{fill:BL,w:4,a:1-u})}
  const s=(T-b)/(c-b+.2);const sx_=lp(60,900,cl(s));snail(sx_,GY+6,.95);if(s>.66)tx('hê hê',sx_+4,GY-128,58,{s:pop(b+.66*(c-b+.2),.25),r:-.1});
  const al_=cl((zz-1.25)/1.5);if(al_>0){const lx=540+(vx-cx+Math.sin(T*.9)*3)*zz,ly=960+DY+(vy-cy+Math.cos(T*.7)*3)*zz,w=74*zz,hh=26*zz;g.save();g.setTransform(1,0,0,1,0,0);g.translate(lx,ly);g.rotate(.14);g.beginPath();g.roundRect(-w/2,-hh/2,w,hh,hh*.34);g.rotate(-.14);g.clip();g.globalAlpha=al_;world('V');race(lx,ly,Math.exp(lp(0,Math.log(.1),e)));world('R');g.restore()}
},()=>T>b+.24?'R':'V');sf(a-.16,'whoosh-deep',.45);sf(a+.12,'switch-toggle',.45);for(let i=0;i*.34<b-a;i++)sf(a+i*.34,'soft-hit-heavy',.13);sf(h,'sci-fi-powerup',.35);sf(b-.15,'suckback-vacuum',.5);sf(b+.45,'question-curious',.3);

// ===== 12 · Đồ thị: đường cam vọt lên, 2K10 chạy mãi trên đường nằm ngang =====
const k1=A('L09','kiến'),k2=A('L09','năng'),k3=A('L09','không'),z=E('L09');
shot(c-.12,'whip','R',()=>{
  const u=eio(cl((T-c+.1)/(k3-c)));cam(lp(500,540,K(c,.9)),960,lp(1.12,1,K(c,.9)));page({margin:false,tint:'#FFF3E2'});
  const x0=176,yb=1200,yf=1090,X=lp(220,540,u);
  arrow([[x0,yb+40],[x0,860],[x0,474]],{w:9});arrow([[x0-40,yb],[500,yb],[938,yb]],{w:9});
  // đường cam giờ học
  const f=q=>[lp(x0+14,862,q),yf-26-Math.pow(q,.72)*545],P=[];const m=Math.max(.1,1-Math.pow(1-u,1.7));for(let i=0;i<=30;i++)P.push(f(i/30*Math.max(.05,m)));
  for(let i=1;i<P.length;i++)hl(P[i-1][0],P[i-1][1],P[i][0]+2,P[i][1],38,'#FFD9A0',1,.8);sk(P,{w:13,c:OR});const tip=P[P.length-1];
  const an=Math.atan2(P[30][1]-P[26][1],P[30][0]-P[26][0]);at(tip[0],tip[1],1,an+Math.PI/2,()=>{poly(crv([[0,-70],[28,-26],[24,26],[-24,26],[-28,-26],[0,-70]]),{fill:WH,w:7});circ(0,-18,12,{fill:BL,w:5});poly([[-24,6],[-46,36],[-22,28]],{fill:OR,w:5});poly([[24,6],[46,36],[22,28]],{fill:OR,w:5});poly([[-12,30],[0,58+Math.sin(T*40)*12],[12,30]],{fill:YE,w:4})});
  tag('GIỜ HỌC',340,570,OR,pop(mid(c,k3,.42),.3),66);
  // đường xanh nằm ngang = mặt đường chạy
  const bx=lp(260,872,u);hl(x0,yf+4,bx,yf+4,34,'#BBD6FF',1,.9);ln(x0,yf,bx,yf,{w:12,c:BL2});
  tag('NĂNG LỰC THỰC TẾ',470,yf+62,'#A9C6FF',pop(k2-.05,.3),54);
  const J=T>k3?(T-k3)/.62:0,ju=J>0&&J<1?Math.sin(J*Math.PI)*120:0,on=J>=1,q=T<k3?gait(T*13,60,40):{};
  if(on){sit(X,{y:yf-4,s:.6,who:'10',pack:true,e:'worry',look:[.7,-.9],lean:-.1,nod:-.2,hands:[[-44,150],[30,120]],feet:[{w:[X+100,yf-4]},{w:[X+122,yf-4]}],sweat:true});dust(X,yf,k3+.6,6)}
  else fig({x:X,y:yf-6-ju,s:.6,who:'10',pack:true,e:J>0?'grit':'smile',look:J>0?[.5,-.9]:[.8,-.2],...q,...(J>0?{hands:[[40,-120],[92,-128]],feet:[[-60,-30],[20,-10]],lean:.1}:{lean:.1})});
  const gp=K(k3+.1,.35);if(gp>0){const gx=884;ln(gx,yf-20,gx,lp(yf-20,592,gp),{w:8,c:RED});if(gp>.95){for(const[y,d]of[[592,1],[yf-20,-1]])for(const s of[-1,1])ln(gx,y,gx+s*20,y+d*26,{w:8,c:RED})}at(gx-84,850,pop(k3+.35,.3),0,()=>tx('?',0,0,150,{c:RED}))}
});sf(c-.12,'whoosh-fast',.4);sf(c+.1,'riser-short-1s',.35);sf(k2,'pop-organic',.4);sf(k3+.6,'thud-dull',.55);sf(k3+.35,'pop-rubber',.35)}

// ===== 13 · Sút bay đồng hồ đếm giờ (vật của thế giới ảo) vào sọt =====
{const a=A('L10'),d=A('L10','đếm'),s=A('L10','số'),b=A('L10','hãy'),h=A('L10','học');
const sw=(x,y,r,rot)=>as('V',()=>at(x,y,1,rot,()=>{box(-20,-r-48,40,40,8,{fill:PK,w:7});ln(r*.62,-r*.86,r*.84,-r*1.08,{w:15});circ(0,0,r,{w:10,fill:'#2A1258'});for(let i=0;i<12;i++){const a=i/12*TAU;ln(Math.cos(a)*r*.8,Math.sin(a)*r*.8,Math.cos(a)*r*.9,Math.sin(a)*r*.9,{w:5,c:BL})}ln(0,0,Math.cos(T*14)*r*.62,Math.sin(T*14)*r*.62,{w:8,c:YE});ptx('GIỜ HỌC',0,r*.38,1.32,{flat:true,c:'#FFFDF8'})}));
shot(a-.1,'tear','R',()=>{
  const hit=s,q=kick(hit,44,9)*14;cam(540+q,960,1);page({tint:'#FFEFF4'});gnd();
  const fly=cl((T-hit)/Math.max(.3,(b-hit)*.72)),bx=786,wind=eio(cl((T-a)/(hit-a-.05))),kf_=cl((T-hit+.07)/.1);
  // sọt rác
  const bk=kick(hit+Math.max(.3,(b-hit)*.72),30,6)*.06,X=lp(500,bx,fly),Y=lp(1180,1010,fly)-Math.sin(fly*Math.PI)*430;
  at(bx,GY,1,bk,()=>{poly(arcP(0,-236,112,26,0,TAU,24),{w:7,fill:'#D5DCF3'})});
  sw(X,Y+(fly>=1?70:0),fly>.8?lp(96,78,(fly-.8)*5):96,fly*9);
  at(bx,GY,1,bk,()=>{poly([[-112,-234],[-80,0],[80,0],[112,-234],...arcP(0,-236,112,26,0,Math.PI,14)],{fill:BG,w:8});for(let i=-3;i<=3;i++)ln(i*31,-212,i*23,-6,{w:4,c:DIM});ln(-104,-150,104,-150,{w:4,c:DIM});ln(-94,-80,94,-80,{w:4,c:DIM})});
  if(fly>=1)for(let i=0;i<8;i++){const u=(T-hit-Math.max(.3,(b-hit)*.72))/.5;if(u<1)as('R',()=>box(bx+(i-3.5)*50*u*1.6,1040-Math.sin(u*2.6)*(120+hash(i,2)*120),18,18,2,{fill:i%2?PK:BL,w:4}))}
  const ft=T<hit-.05?[[-6,0],[-lp(10,150,wind),-lp(10,90,wind)]]:[[-6,0],[lp(-100,150,kf_)*(1-K(hit+.35,.3))+30*K(hit+.35,.3),-lp(60,130,kf_)*(1-K(hit+.35,.3))]];
  fig({x:330,y:GY,s:1.02,who:'10',e:T<hit?'grit':'happy',look:[.8,T<hit?.4:-.3],lean:T<hit?lp(0,.12,wind):-.16*(1-K(hit+.4,.3)),feet:ft,hands:T<hit?[[-70,60],[90,40]]:[[-110,20],[70,-70]]});
  if(T>hit&&T<hit+.25)rays(486,1190,70,130,9,{c:RED,w:8});
  cat(922,GY,.9,{f:-1,e:fly>.4?'wow':'',look:[.6,-1]});
});sf(a-.1,'cloth-swoosh',.5);sf(s-.02,'punch-heavy',.6);sf(s+.1,'whoosh-fast',.4);sf(s+Math.max(.3,(b-s)*.72),'wood-hit-medium',.6);

// ===== 14 · Một cú máy dài: ba trạm đếm thật =====
const t1=A('L10','dạng'),t1e=A('L10','thạo'),t2=A('L10','lỗi'),t2e=A('L10','khắc'),t3=A('L10','kiến'),t3e=A('L10','nắm'),z=E('L10'),S1=490,S2=1510,S3=2530;
shot(b-.12,'whip','R',()=>{
  const cx=kf([[t2-.55,S1],[t2+.02,S2],[t3-.55,S2],[t3+.02,S3]]);cam(cx+50,960,lp(1,1.03,K(t3e,.5)));page({margin:false});for(const q of[1020,1020]){g.translate(q,0);doodles(3+q%7)}g.translate(-2040,0);gnd({n:44,x1:4200});
  const mv1=T>t2-.55&&T<t2+.02,mv2=T>t3-.55&&T<t3+.02,note_=(x,y,t,n,k,c)=>note(x,y,184,236,c,'',{r:.03,k,fn:()=>{t.split('|').forEach((s,i)=>tx(s,0,-84+i*42,46));tally(-64,10,n,66,RED)}});
  // Trạm 1: đóng dấu THẠO lên từng dạng bài
  const cx1=i=>S1-304+i*122,ti=i=>mid(t1-.1,t1e+.12,i/4);
  ln(120,520,900,512,{w:5});for(let i=0;i<5;i++){const x=cx1(i),q=kick(ti(i),24,7)*.12;at(x,520,1,q+Math.sin(T*2+i)*.02,()=>{sheet(0,112,112,176,0,{w:5.5,fill:NOTE[i]});box(-10,-14,20,40,4,{fill:OR,w:4});
    at(0,96,1,0,()=>{if(i===0){cur([[-36,-26],[0,40],[36,-26]],{w:6});ln(-44,28,44,28,{w:4})}if(i===1)poly([[-38,34],[38,34],[-16,-36]],{w:6,fill:null});if(i===2){for(const r of[0,1.05,2.1])g.save(),g.rotate(r),sk(arcP(0,0,44,16,0,TAU,24),{w:4.5}),g.restore();spotc(0,0,7)}if(i===3){tx('Aa',0,0,74)}if(i===4){cur([[-42,20],[-20,-28],[4,20],[26,-28],[44,6]],{w:6});ln(-46,34,46,34,{w:4})}});
    const k=T>ti(i)?lp(1.7,1,eo(cl((T-ti(i))/.12))):0;if(k)at(0,170,k,-.14,()=>{box(-57,-25,114,50,8,{w:5,c:GR,fill:'#FFFEFA'});tx('THẠO',0,1,41,{c:GR})})})}
  const done=n=>[0,1,2,3,4].filter(i=>T>ti(i)).length;note_(S1+344,644,'DẠNG|BÀI',done(),pop(b+.05,.3),'#FFE66B');
  // Trạm 2: biến gạch đỏ thành dấu tích
  const mk=i=>[S2-60,660+i*122],tj=i=>mid(t2+.12,t2e+.3,i/3.2),fx=[0,1,2,3].filter(i=>T>tj(i)).length;
  sheet(S2+130,840,490,660,.015,{grid:24});tx('BÀI KIỂM TRA',S2+140,566,52);for(let i=0;i<4;i++){const[x,y]=mk(i);ln(x+66,y-10,x+350,y-12,{w:5,c:DIM});ln(x+66,y+22,x+250+hash(i,2)*90,y+20,{w:5,c:DIM});const k=cl((T-tj(i))/.18);if(k<1)al(1-k,()=>cross(x,y,30));if(k>0){hl(x+60,y+6,x+350,y+4,62,'#C9F5CF',k,.8);check(x,y,38,k)}}
  note_(S2-262,618,'LỖI|ĐÃ SỬA',fx,pop(t2-.25,.3),'#FFB3CF');
  // Trạm 3: gom bóng đèn kiến thức vào lọ, vặn nắp thật chặt
  const jx=S3+90,jw=320,jt=880,tk=i=>mid(t3-.05,t3e-.12,i/6),PB=[[-92,58],[0,54],[94,60],[-50,146],[46,150],[2,236]],lid=K(t3e-.02,.24,eo),gl=K(t3e+.1,.4);
  glow(jx,1090,430,'#FFD23C',.5*gl);const bulb=(x,y,r,k=1)=>at(x,y,k,r,()=>{poly(crv([[-16,30],[-22,12],[-40,-14],[-26,-46],[0,-54],[26,-46],[40,-14],[22,12],[16,30]]),{fill:'#FFE14D',w:5.5});box(-17,28,34,24,5,{fill:'#C9CEE3',w:4.5});cur([[-12,8],[-6,-12],[0,2],[6,-12],[12,8]],{w:3.5})});
  const jar=[[jx-jw/2+34,jt],[jx-jw/2+34,jt+34],[jx-jw/2,jt+84],[jx-jw/2,GY-26],[jx-jw/2+26,GY-2],[jx+jw/2-26,GY-2],[jx+jw/2,GY-26],[jx+jw/2,jt+84],[jx+jw/2-34,jt+34],[jx+jw/2-34,jt]];poly(jar,{fill:'#EAF4FF',w:0,fa:.7,flat:true});
  PB.forEach(([x,y],i)=>{const u=cl((T-tk(i))/.42);if(u<=0)return;const X=lp(S3-150,jx+x,eio(u)),Y=u<1?lp(900,GY-y,u*u)-Math.sin(u*Math.PI)*330:GY-y;bulb(X,Y,(hash(i,4)-.5)*.9+(1-u)*5)});
  sk(jar,{w:9});ln(jx-jw/2+30,jt+120,jx-jw/2+30,jt+300,{w:9,c:WH,one:true});if(lid>0)at(jx,lp(660,jt-12,lid),1,(1-lid)*.5,()=>{box(-jw/2+20,-34,jw-40,56,12,{fill:OR,w:8});for(let i=-5;i<=5;i++)ln(i*22,-24,i*22,12,{w:4,c:OR2})});
  note_(S3-250,618,'KIẾN|THỨC',PB.filter((_,i)=>T>tk(i)+.4).length,pop(t3-.25,.3),'#B9F0B4');if(gl>0)rays(jx,1090,270,lp(270,330,gl),16,{r:T*.3,c:'#F2B21E',w:8});
  // 2K10 đi xuyên cả ba trạm
  let P;const i1=Math.min(4,Math.max(0,done()-0)),near=cx1(Math.min(4,i1));
  if(T<t2-.5){const i=Math.min(4,done()),pr=i?ti(i-1):t1-.5,nx=i<5&&ti(i)>T?ti(i):T+1,u=cl((T-pr)/(Math.max(.1,nx-pr))),X=lp(cx1(Math.max(0,i-1)),cx1(i),eio(u)),j=T<t1-.2?0:Math.abs(Math.cos(u*Math.PI))*54;P={x:Math.max(140,X-84),y:GY-j,s:.94,e:'happy',look:[.6,-.8],hands:[[-60,130],{w:[X+6,744-j*.2]}],feet:j>8?[[-34,-20],[34,-6]]:[[-34,0],[34,0]]}}
  else if(mv1||mv2){const x=mv1?kf([[t2-.55,594],[t2+.02,S2-250]]):kf([[t3-.55,S2-250],[t3+.02,S3-220]]);P={x,y:GY-4,s:.94,e:'happy',look:[.8,0],...run(T*15,96,76)}}
  else if(T<t3-.5){const i=Math.min(3,fx),m=mk(i),pv=mk(Math.max(0,i-1)),u=eio(cl((T-(fx?tj(fx-1):t2))/.3)),tp=mix(pv,m,u);const hd=[tp[0]-104,tp[1]+118];P={x:S2-240,y:GY,s:.94,e:fx>3?'happy':'smile',look:[.7,lp(-.5,.5,i/3)],lean:.12,hands:[[-30,150],{w:hd}],pen:[tp,hd]}}
  else{const hug=T>t3e-.05,u=(T*2.6)%1;P=hug?{x:jx-215,y:GY,s:.94,e:'happy',look:[.6,-.1],lean:.2,hands:[{w:[jx-120,jt+Math.sin(T*18)*5]},{w:[jx-20,jt-26]}],over:true}:{x:S3-190,y:GY,s:.94,e:'smile',look:[.7,-.3],hands:[[-20,120],[70,-60+Math.sin(T*16)*60]]}}
  const F=fig({who:'10',pack:true,...P});if(P.pen){const[tp,hd]=P.pen,r=Math.atan2(hd[0]-tp[0],-(hd[1]-tp[1]));pen(tp[0]-6,tp[1]+4,190,-Math.atan2(tp[0]-hd[0],tp[1]-hd[1])+Math.PI*0,{w:22,c:'#4CCB7D',c2:GR,lw:5})}
});sf(b-.12,'whoosh-fast',.4);for(let i=0;i<5;i++)sf(mid(t1-.1,t1e+.12,i/4),'wood-hit-medium',.38);sf(t2-.5,'swipe-organic',.35);for(let i=0;i<4;i++)sf(mid(t2+.12,t2e+.3,i/3.2),'click-mechanical',.4);sf(t3-.5,'swipe-organic',.35);for(let i=0;i<6;i++)sf(mid(t3-.05,t3e-.12,i/6)+.4,'pluck-soft',.45);sf(t3e+.1,'shimmer-aha',.45)}

// ===== 15 · Ngày nhận điểm → tấm bản đồ đường vòng rơi xuống =====
{const a=A('L11'),b=A('L11','nhận'),m=A('L11','mới'),q=A('L11','mình'),s=A('L11','sai'),z=E('L11');
const LOOP=crv([[250,1130],[330,960],[520,900],[640,1000],[560,1130],[400,1090],[360,900],[470,740],[660,760],[700,930],[600,1090],[440,1010],[430,820],[330,760],[240,900],[262,1090]],8);
shot(a-.14,'flip','R',()=>{
  const dn=K(m-.16,.42,k=>back(k)),sh=kick(m+.2,36,6)*12;cam(540,960+sh,lp(1.06,1,K(a,1.6,eo)));page({tint:'#E9EEF8'});gnd();
  if(dn<1){const P=rrp(150,470,690,430,12);shade(P,10,12);poly(P,{fill:'#EAF0FF',w:9});box(250,440,490,92,14,{fill:RED,w:8});tx('KẾT QUẢ THI',495,487,66,{c:WH});for(let c=0;c<3;c++)at(262+c*234,712,1,(c-1)*.02,()=>{sheet(0,0,200,290,0,{w:5});for(let i=0;i<7;i++){ln(-80,-116+i*36,26,-116+i*36,{w:5,c:DIM});ln(50,-116+i*36,80,-116+i*36,{w:6,c:i%3?DIM:RED})}});
    // đám đông quay lưng
    for(let i=0;i<7;i++){const x=126+i*122,y=GY+30+((i%2)*34),h=Math.abs(Math.sin(T*5+i*1.7))*12,s=.8;if(i===3)continue;const F=fig({x,y:y-h,s,e:'none',f:i%2?1:-1,hands:i%3===0?[[-40,-130],[40,150]]:[[-36,160],[36,160]]});poly(arcP(F.hd[0],F.hd[1],F.R*1.03,F.R*1.03,0,TAU*.99,20),{fill:['#3B4270','#6B5136','#2A2F57','#8A6A44'][i%4],w:6});if(i%3===1)cur([[F.hd[0]-10,F.hd[1]-20],[F.hd[0]-26,F.hd[1]+50],[F.hd[0]-8,F.hd[1]+98]],{w:20,c:'#6B5136'})}
    const w=K(b,.25),tr=T>b+.42,bk=b+.2;const F1=fig({x:lp(700,492,K(a-.05,.55,eo)),y:GY+60,s:1.0,who:'10',pack:!tr,vr:T<bk?1:0,e:T<b?'happy':tr?'panic':'wow',sweat:T>bk,look:tr?[0,0]:[.2,-1],nod:tr?0:-.12,f:1,hands:tr?[[-70,-60],[66,-60]]:[[-34,160],mix([40,140],[70,-110],w)]});if(T>bk){const u=T-bk;at(F1.hd[0]+24+u*150,F1.hd[1]+9-u*260+u*u*1500,1,u*5,()=>vrBody(0,0,94,41,6))}}
  if(T>m-.16){const y=lp(-880,0,dn);g.save();g.beginPath();g.rect(-200,444,1500,1700);g.clip();g.translate(0,y);const P=[[116,474],[902,462],[912,1286],[106,1280]];shade(P,12,16);poly(P,{w:9});for(const x of[210,800])tape(x,474,130,.05);
    const p=cl((T-m-.2)/Math.max(.3,s-m-.1));
    // đường đúng (chấm xanh) và đường đã đi (vòng về chỗ cũ)
    for(let i=0;i<13;i++){const c=mix([300,1080],[716,690],i/12);at(c[0],c[1],1,-.77,()=>box(-15,-5,30,10,3,{fill:GR,c:GR,w:2,flat:true,a:.55}))}
    ln(790,700,790,540,{w:8});poly([[790,540],[690,566],[790,604]],{fill:GR,w:6});tx('MỤC TIÊU',790,742,50,{c:'#14733D'});
    const n=Math.max(2,Math.floor(LOOP.length*p));for(let i=1;i<n;i+=1)if(i%2)hl(LOOP[i-1][0],LOOP[i-1][1],LOOP[Math.min(n-1,i+1)][0],LOOP[Math.min(n-1,i+1)][1],26,'#FFC9C2',1,.8);sk(LOOP.slice(0,n),{w:9,c:RED});
    circ(250,1130,17,{fill:INK,w:5});tx('BẮT ĐẦU',256,1206,50);
    const e=LOOP[n-1];if(p<1)at(e[0],e[1]-8,1,0,()=>fig({x:0,y:0,s:.3,w:13,who:'10',e:'grit',...run(T*18)}));
    if(T>s-.06){redring(252,1118,92,52,K(s-.05,.22),{w:9});tx('về lại chỗ cũ!',548,1204,70,{c:RED,s:pop(s+.12,.28),r:-.03})}g.restore();
    if(T>m+.15)fig({x:838,y:GY+50,s:.8,f:-1,who:'10',e:T>s?'panic':'wow',sweat:T>s,look:[.6,-.5],nod:-.06,hands:T>s?[[-64,-56],[60,-56]]:[[-34,150],[60,-20]]})}
});sf(a-.14,'page-turn-crisp',.45);sf(a+.1,'heartbeat-suspense',.4);sf(b+.4,'gasp-surprise',.3);sf(m-.12,'whoosh-deep',.5);sf(m+.18,'thud-dull',.5);sf(s,'error-buzzer-clean',.28)}

const ZF=E('L12')+1.35;
// ===== 16 · Follow kênh =====
{const a=A('L12'),b=A('L12','vừa'),c=E('L12')+.1,ck=mid(b,c,.45);
shot(a-.14,'whip','R',()=>{
  const kk=kick(ck,34,9),z=K(a,1.4,eo);cam(540,960+kk*9,lp(1.05,1,z));page({tint:'#FFF4CF'});gnd();
  for(let i=0;i<22;i++){const q=i/22*TAU+.1;if(Math.sin(q)<-.72)continue;const r0=lp(430,470,(i%2)),r1=r0+lp(20,150,K(a+.1+(i%5)*.03,.4,eo));hl(584+Math.cos(q)*r0*.86,880+Math.sin(q)*r0,584+Math.cos(q)*r1*.86,880+Math.sin(q)*r1,30,['#FFD84A','#FFB9D2'][i%2],1,.85)}
  const u=spr(a-.1,12,.75),px=584,py=lp(2100,880,u);
  at(px,py,1,.03+kk*.014,()=>{shade(rrp(-238,-402,476,812,56),14,18,.2);box(-238,-402,476,812,56,{fill:'#2A2F57',w:11,flat:true});box(-216,-378,432,764,38,{w:6});box(-54,-366,108,22,11,{w:3,fill:INK});
    circ(0,-206,122,{w:7,fill:WH});g.save();g.beginPath();g.arc(0,-206,117,0,TAU);g.clip();g.drawImage(av,-119,-325,238,238);g.restore();
    tx('2K10 - Vừa Học Vừa Chill',0,-48,42);tx('@2k10.vuahocvuachill',0,-2,35,{c:'#5C6AA5'});
    const on=T>=ck,p=1-.13*Math.exp(-Math.abs(T-ck)*13);at(0,78,p,0,()=>{box(-156,-48,312,96,24,{fill:on?'#EEF1FB':OR,w:7});tx(on?'Đang follow':'+ Follow',on?-22:0,1,on?48:58,{c:on?INK:'#1C1440'});if(on)check(112,0,18,K(ck+.05,.2))});
    ln(-200,148,200,148,{w:4,c:DIM});for(let i=0;i<3;i++){const x=-136+i*136;box(x-62,166,124,188,8,{w:5,fill:['#FFF3D6','#E9F1FF','#2A1258'][i],flat:true})}
    at(-136,262,.52,0,MINI[0]);at(0,262,.5,0,()=>{spider(0,-24,.9);openbook(0,66,.8,{cv:OR})});g.save();g.beginPath();g.rect(76,168,120,184);g.clip();as('V',()=>{at(136,250,1,0,()=>{for(let i=-2;i<=2;i++)box(i*22-11,20+Math.abs(i)*16,22,80,2,{fill:'#5A2FB0',w:2.5,c:PK});fig({x:0,y:20,s:.17,w:14,who:'10',hands:[[-120,-100],[120,-100]]})})});g.restore()});
  // chạy tới, vỗ nút
  const ar=cl((T-a+.05)/(ck-a-.2)),go=ar<1,bk=K(ck+.2,.3),X=lp(-160,196,eo(ar)),rc=K(ck-.24,.2)*(1-bk),bt=[px-128,py+82];
  fig({x:X,y:GY,s:.98,who:'10',pack:true,look:[.8,-.2],e:T>ck?'happy':'smile',...(go?run(T*15,92,70):{lean:.06+rc*.24,feet:[[-34,0],[36,0]]}),...(go?{}:{hands:[T>ck+.25?[-120+Math.sin(T*12)*14,-100]:[-40,150],bk>=1?[34,150]:{w:mix([X+40,1040],bt,rc)}]}),over:true});
  cat(936,GY+20,1.0,{f:-1,look:[.8,-.4],e:T>ck&&T<ck+.7?'wow':''});
  if(T>ck)for(let i=0;i<10;i++){const q=(T-ck-hash(i,2)*.1)/1,an=-Math.PI/2+(i-4.5)*.3;if(q>0&&q<1&&(i<3||i>5))heart(px+Math.cos(an)*lp(120,430,eo(q)),py+60+Math.sin(an)*lp(60,400,eo(q)),28*(1-q*.4),[RED,OR,PK][i%3],1-q*q)}
});sf(a-.14,'whoosh-fast',.4);sf(ck,'click-mouse-1',.8);sf(ck+.03,'ding-notification',.4);sf(ck+.12,'pop-message',.35);

// ===== 18 · THẬT: leo ngọn núi giấy bằng chân mình =====
const Q=E('L12'),v=Q+.14,d=Q+.32,cp=Q+.35,t=Q+1.05,dh=Q+1.2,z=ZF;
shot(v-.12,'tear','R',()=>{
  const zz=K(cp-.1,Math.max(.5,t-cp+.25)),q=kick(dh+.02,32,6)*8;
  const ST=[[64,1476],[166,1346],[252,1238],[342,1128],[470,1000]],ts=i=>mid(d-.12,t+.04,i/4);
  const hop=(lag,s)=>{let i=0;while(i<3&&T>ts(i+1)-.0+lag)i++;const t0=ts(i)+lag,t1_=ts(i+1)+lag,u=cl((T-t0)/(t1_-t0)),e=eio(cl(u*1.25-.1));return{p:mix(ST[i],ST[i+1],e),j:Math.sin(cl(u*1.25-.1)*Math.PI)*64*s,u,end:i===3&&u>=1}};
  const H=hop(0,1),zo=lp(1.42,1,zz);cam(lp(330,540,zz),Math.min(lp(1160,960,zz),H.p[1]-460+440/zo)+q,zo);page({margin:false,tint:'#FFF0E0',dd:false});
  // mặt trời bút dạ
  const sy=lp(1500,806,K(cp,.8,eo)),sg=K(t,.5);for(let i=0;i<9;i++){const h=250*Math.sqrt(1-Math.pow((i-4)/4.6,2));hl(490-h,sy-190+i*48,490+h,sy-198+i*48,54,'#FFE36B',K(cp-.3+i*.03,.3),.95)}
  for(let i=0;i<18;i++){const a=i/18*TAU+T*.1,r1=lp(300,i%2?360:335,K(t,.4,eo));hl(490+Math.cos(a)*296,sy+Math.sin(a)*296,490+Math.cos(a)*r1,sy+Math.sin(a)*r1,20,'#FFC24D',T>t?1:0,.9)}
  // núi gấp từ giấy vở
  const F=(P,c,h)=>{poly(P,{fill:c,w:8,flat:true});g.save();g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();g.strokeStyle='rgba(84,120,200,.32)';g.lineWidth=2;g.beginPath();for(let i=-60;i<90;i++){g.moveTo(i*26,900);g.lineTo(i*26+h*1200,2100)}for(let y=960;y<2100;y+=26){g.moveTo(-300,y);g.lineTo(1500,y+h*120)}g.stroke();g.restore()};
  F([[760,1250],[1010,1120],[1400,1420],[1400,2100],[700,2100]],'#D7E2FA',.2);F([[-300,1420],[60,1240],[330,1500],[330,2100],[-300,2100]],'#D7E2FA',-.2);
  F([[430,1002],[556,1000],[640,1130],[760,1240],[880,1420],[1080,1640],[1200,2100],[520,2100],[560,1500],[500,1240]],'#C4D4F7',.16);
  F([[430,1002],[500,1240],[560,1500],[520,2100],[-200,2100],[-60,1640],[70,1470],[170,1340],[250,1240],[340,1130]],'#FFFEFA',-.12);
  if(T>dh){dust(490,1000,dh,6);for(let i=0;i<34;i++){const u=((T-dh)*.36+hash(i,7))%1,b=(T-dh)*.36-u;if(b<-.9&&u>.6)continue;const x=70+hash(i,3)*900+Math.sin(T*2+i)*26;circ(x,470+u*900,9+hash(i,5)*5,{fill:[OR,'#4C8DFF',PK,GR,YE][i%5],w:4,a:cl((1-u)*5)*cl(u*8)})}}
  // bậc thang bám vào sườn + giấy nhớ
  ST.slice(1,4).forEach(([x,y],i)=>{const k=T>ts(i+1)-.02;if(k)hl(x-46,y+7,x+50,y+5,24,'#FFE352',K(ts(i+1),.12),1);at(x+74,y+76,pop(d-.2+i*.1,.3),-.05+i*.03,()=>note(38,4,176,76,NOTE[[3,1,2][i]],['HIỂU DẠNG BÀI','SỬA LỖI','NẮM VỮNG'][i].replace('HIỂU ',''),{z:36,w:4}))});
  // cờ bút chì
  const fk=pop(dh-.05,.4),pu=back(cl((T-t-.12)/.3)),pxl=640;if(T>t+.1){at(pxl,1128,1,0,()=>{const l=552*pu;box(-11,-l,22,l,4,{fill:'#FFC24D',w:6});poly([[-11,-l],[0,-l-34],[11,-l]],{fill:INK,w:4})});if(fk>0){const w=250*fk,U=[],D=[];for(let i=0;i<=10;i++){const u=i/10,q=Math.sin(u*5-T*6)*8*u;U.push([650+w*u,596+q]);D.push([650+w*u,700+q])}poly([...U,...D.reverse()],{fill:OR,w:7});if(fk>.75)tx('ĐẠI HỌC',776,650+Math.sin(2.5-T*6)*4,68,{c:'#1C1440',r:.01})}}
  // 2K10 leo từng bậc, mèo theo sau
  const W_=T>dh-.02,C=hop(.22,.8),jy=W_?Math.abs(Math.sin((T-dh)*6.4))*30*Math.exp(-(T-dh)*.9):0;
  if(T>ts(0)+.2){const cpz=C.end?[384,1072]:[C.p[0]-56,C.p[1]+34];cat(cpz[0]-(C.end?10:0),cpz[1]-C.j+(C.end?12:0),.62,{e:W_?'':'' ,look:[.8,-.8]})}
  const s=lp(.8,.86,zz);fig({x:H.p[0]+(H.end?20:0),y:H.p[1]-H.j-jy,s,who:'10',pack:true,e:H.end?'happy':'smile',look:[.6,-.4],lean:H.end?0:.12,feet:H.j>10?[[-40,-34],[46,-8]]:[[-34,0],[36,0]],hands:H.end?[[-116,-100+Math.sin(T*8)*8],{w:[pxl,760]}]:[[-54,110],[84,60-H.j]]});
  tag('@2k10.vuahocvuachill',694,1326,OR,pop(z+.15,.35),52,{r:-.02});
});sf(v-.12,'cloth-swoosh',.45);for(let i=1;i<5;i++)sf(mid(d-.12,t+.04,i/4),'soft-hit-heavy',.4);sf(t+.15,'whip-snap',.35);sf(dh,'reveal-glass',.5);sf(dh+.05,'crowd-applause-short',.28);sf(z+.66,'wood-hit-medium',.55);sf(z+.72,'shimmer-aha',.5)}
const END=ZF+2.25;

// biên độ lệch hồng–lam: bùng lên ở các mốc nhiễu
const GP=SH.filter(s=>s.tr==='glitch'||s.tr==='gog'||s.tr==='crt').map(s=>s.t0).concat([.44,A('L07','rơi')]);
const GLI=()=>{let v=0;for(const t of GP){const u=T-t;if(u>-.25&&u<.7)v+=9*Math.exp(-Math.abs(u)*6)}return v+(hash(Math.floor(T*11),9)>.86?4:0)};

// Vương miện Empire: miếng dán nhỏ ở đỉnh khung, cuối bài hạ xuống thành logo kết
let CRW=null;function crownC(){if(CRW)return CRW;const p=60,w=320+2*p,h=266+2*p,mk=c=>{const a=new OffscreenCanvas(w,h),q=a.getContext('2d');q.drawImage(em,0,0,320,266,p,p,320,266);if(c){q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,w,h)}return a},o=new OffscreenCanvas(w,h),q=o.getContext('2d'),W1=mk('#FFFFFF'),B=mk('#7A3E00');
  const ring=(m,r)=>{for(let i=0;i<40;i++){const a=i/40*TAU;q.drawImage(m,Math.cos(a)*r,Math.sin(a)*r)}};ring(W1,30);ring(B,9);q.drawImage(mk(),0,0);return CRW=o}
function crown(wd){const t0=ZF+.44,u=cl((T-t0)/.26),land=t0+.26,k=ei(u),q=T>land?Math.exp(-(T-land)*7)*Math.cos((T-land)*24):0,x=540,w=lp(112,164,k),h=w*266/320,y=lp(252,470,k)+Math.sin(T*1.8)*3*(1-k),c=crownC(),s=w/320;
  world(wd);if(T>land)for(const[a,b,r,d]of[[-132,-96,19,.05],[136,-70,22,.12],[-114,-14,13,.2],[118,-142,13,.26]])spark(x+a,y+b,r*pop(land+d,.3)*(1+.22*Math.sin(T*7+a)));
  at(x,y,[1+.16*q,1-.16*q],Math.sin(T*1.3)*.03*(1-k),()=>{g.save();g.shadowColor='rgba(20,16,60,.38)';g.shadowBlur=9;g.shadowOffsetY=5;g.imageSmoothingQuality='high';g.drawImage(c,-w/2-60*s,-h-60*s,c.width*s,c.height*s);g.restore()})}

// ---------- chữ: | xuống dòng, *cam*, _xanh_ (cụm nhiều từ được), ! = cỡ lớn ----------
const CUE=[[0,'Học *5 tiếng*'],[A('L01','mà'),'mà vào đầu|*20 phút?*'],[A('L01','nỗ'),'!*NỖ LỰC ẢO ĐẤY!*'],
[A('L02'),'Ngồi vào bàn học|*5 tiếng* mỗi ngày,'],[A('L02','nhưng'),'nhưng thời gian|thực sự *tập trung*'],[A('L02','được'),'được *bao lâu?*'],
[A('L03'),'Lưu *hàng trăm*|tài liệu ôn thi'],[A('L03','nhưng'),'nhưng *chưa*|*mở ra đọc.*'],
[A('L04'),'Lập thời khóa biểu|*kín cả tuần*'],[A('L04','nhưng'),'nhưng chẳng thực hiện|được *mấy buổi.*'],
[A('L05'),'Xem hàng loạt|_video chữa bài,_'],[A('L05','cảm'),'cảm thấy mình|*đã hiểu hết,*'],
[A('L06'),'nhưng khi|_tự làm lại_'],[A('L06','chẳng'),'chẳng giải được|*câu nào.*'],
[A('L07'),'Nếu thấy bản thân trong|_những tình huống trên,_'],[A('L07','rất'),'rất có thể|*2K10* đang'],[A('L07','rơi'),'*rơi vào*|trạng thái'],[A('L07','nỗ'),'!*NỖ LỰC ẢO!*'],
[A('L08'),'Điều đáng lo nhất|*không phải* là'],[A('L08','các'),'các bạn chưa đủ|_chăm chỉ,_'],
[A('L09'),'mà là dành _rất nhiều_|_thời gian_ học tập'],[A('L09','nhưng'),'nhưng kiến thức và|_năng lực thực tế_'],[A('L09','lại'),'lại *không tiến bộ*|*tương xứng.*'],
[A('L10'),'Thay vì đếm|_số giờ học,_'],[A('L10','hãy'),'hãy đếm *số dạng bài*|đã thành thạo,'],[A('L10','số',3),'*số lỗi sai*|đã khắc phục'],[A('L10','và'),'và *số kiến thức*|thực sự nắm vững.'],
[A('L11'),'Đừng để đến|*ngày nhận điểm*'],[A('L11','sau'),'sau khi thi|mới *nhận ra*'],[A('L11','mình'),'mình đã ôn tập|*sai cách!*'],
[A('L12'),'Follow *2K10*|*Vừa học vừa chill* nhé!'],[E('L12')+.3,'']];
