/* ---------- mốc lời ---------- */
const LN={};TIMING.lines.forEach(l=>LN[l.id]=l);const nm=w=>w.toLowerCase().replace(/[.,?!:;]/g,''),A=(l,w,n=1)=>{for(const q of LN[l].words)if(nm(q.w)===w&&--n===0)return q.start;throw Error('thiếu từ '+l+' '+w)},S=l=>LN[l].start,Z=l=>LN[l].end;
const GR=[null,{n:'PHÉP TOÁN|CƠ BẢN',s:'Phép toán cơ bản',bg:'#DD5A26',b2:'#FFB08A'},{n:'SO SÁNH',s:'So sánh',bg:'#2B66F0',b2:'#9CC0FF'},{n:'TẬP HỢP|VÀ LOẠI SỐ',s:'Tập hợp và các loại số',bg:'#0C8F63',b2:'#86E3BF'},{n:'ĐẠI SỐ|VÀ CĂN THỨC',s:'Đại số và căn thức',bg:'#7347F2',b2:'#C4B1FF'},{n:'HÌNH HỌC',s:'Hình học',bg:'#D93277',b2:'#FFA6CB'},{n:'THỐNG KÊ|VÀ XÁC SUẤT',s:'Thống kê và xác suất',bg:'#0A86A6',b2:'#8ADDF0'}];
/* ---------- [nhóm, khoá minh họa, ký hiệu trên thẻ, tên lớn, tên trong bảng, mốc] ---------- */
const a_=(l,w,n)=>A(l,w,n)-.12,s_=l=>S(l)-.12;
const LS=[
[1,'cong','+','Cộng','',a_('L04','dấu')],[1,'tru','−','Trừ','',a_('L04','dấu',2)],[1,'nhan','×','Nhân','',a_('L04','dấu',3)],[1,'chia','÷','Chia','',a_('L04','dấu',4)],
[1,'bang','=','Bằng','',a_('L05','dấu')],[1,'khac','≠','Khác','',a_('L05','dấu',2)],[1,'xapxi','≈','Xấp xỉ','',a_('L06','dấu')],[1,'congtru','±','Cộng hoặc trừ','Cộng|hoặc trừ',a_('L06','còn')],[1,'phantram','pt','Phần trăm','',a_('L07','dấu')],
[2,'lon','>','Lớn hơn','',a_('L09','dấu')],[2,'nho','<','Nhỏ hơn','',a_('L09','dấu',2)],[2,'lonbang','≥','Lớn hơn hoặc bằng','Lớn hơn|hoặc bằng',a_('L09','dấu',3)],[2,'nhobang','≤','Nhỏ hơn hoặc bằng','Nhỏ hơn|hoặc bằng',a_('L09','dấu',4)],[2,'dongnhat','≡','Đồng nhất','',a_('L11','ngoài')],[2,'tile','∝','Tỉ lệ thuận','',a_('L11','và')],
[3,'N','ℕ','Số tự nhiên','Số tự nhiên',s_('L13')],[3,'Z','ℤ','Số nguyên','',a_('L13','dét')],[3,'Q','ℚ','Số hữu tỉ','',a_('L13','quy')],[3,'R_','ℝ','Số thực','',a_('L13','và')],
[3,'thuoc','∈','Thuộc','',a_('L14','ký')],[3,'kthuoc','∉','Không thuộc','Không|thuộc',a_('L14','ký',2)],[3,'tapcon','⊂','Tập con','',a_('L15','ký')],[3,'hop','∪','Hợp','',a_('L16','dấu')],[3,'giao','∩','Giao','',a_('L16','dấu',2)],[3,'rong','∅','Tập rỗng','',a_('L16','còn')],
[4,'x','x','Ẩn số','',s_('L18')],[4,'a','a','Hằng số','',a_('L18','a')],[4,'x2','x2','Bình phương','Bình|phương',s_('L19')],[4,'x3','x3','Lập phương','Lập|phương',a_('L19','ích',4)],[4,'an','an','Lũy thừa','',s_('L20')],
[4,'can2','√','Căn bậc hai','Căn|bậc hai',s_('L21')],[4,'can3','∛','Căn bậc ba','Căn|bậc ba',a_('L21','căn',2)],[4,'gttd','|a|','Giá trị tuyệt đối','Giá trị|tuyệt đối',a_('L21','giá')],[4,'phanso','ab','Phân số','',a_('L21','và')],[4,'delta','Δ','Biệt thức Delta','Biệt thức|Delta',s_('L22')],[4,'vocuc','∞','Vô cực','',s_('L23')],
[5,'doan','AB','Đoạn thẳng','',s_('L25')],[5,'goc','∠','Góc','',a_('L25','góc')],[5,'tamgiac','△','Tam giác','',a_('L25','tam')],[5,'songsong','//','Song song','',s_('L26')],[5,'vuonggoc','⊥','Vuông góc','',a_('L26','ký',2)],[5,'dongdang','∽','Đồng dạng','',s_('L27')],[5,'bangnhau','=','Hai hình bằng nhau','Hai hình|bằng nhau',a_('L27','còn')],
[5,'bk','R','Bán kính','',s_('L28')],[5,'dk','d','Đường kính','',a_('L28','dê')],[5,'pi','π','Số Pi','',a_('L28','và')],[5,'dt','S','Diện tích','',s_('L29')],[5,'tt','V','Thể tích','',a_('L29','vê')],[5,'do','°','Độ','',a_('L29','còn')],
[6,'xbar','xbar','Số trung bình','Số|trung bình',s_('L31')],[6,'mo','mo','Mốt','',a_('L31','mờ')],[6,'me','me','Trung vị','',a_('L31','mờ',2)],[6,'pa','P(A)','Xác suất của A','Xác suất|của A',a_('L31','và')],[6,'na','n(A)','Số phần tử của A','Số phần tử|của A',s_('L32')]
].map((q,i)=>({grp:q[0],gl:q[1],k:q[2],name:q[3],sh:q[4]||q[3],t:q[5],i}));
const CH=[0,'L03','L08','L12','L17','L24','L30'].map(l=>l?S(l)-.22:0),CMP=S('L10')-.12,RC=A('L21','là')-.12,TB=S('L33')-.2,FL=S('L35')-.22,END=TIMING.lines.at(-1).end+1.1,VAO=S('L02')-.1;
LS.forEach((q,i)=>{const n=LS[i+1];q.end=!n?TB:n.grp!==q.grp?CH[n.grp]:n.t;if(q.gl==='nhobang')q.end=CMP;if(q.gl==='phanso')q.end=RC});
const chAt=t=>{let k=0;for(let i=1;i<=6;i++)if(t>=CH[i])k=i;return k},FIRST=[0,1,2,3,4,5,6].map(k=>k?LS.find(q=>q.grp===k).t:0);
/* ---------- nền ---------- */
const BG=document.createElement('canvas');BG.width=1080;BG.height=1920;(()=>{const g=BG.getContext('2d');let q=g.createRadialGradient(481,640,60,481,640,900);q.addColorStop(0,'#2B2D37');q.addColorStop(.55,'#1B1C23');q.addColorStop(1,'#121317');g.fillStyle=q;g.fillRect(0,0,1080,1360);
 for(let x=13;x<1080;x+=72){g.fillStyle='rgba(245,241,230,.045)';g.fillRect(x,0,2,1356)}for(let y=4;y<1356;y+=72){g.fillStyle='rgba(245,241,230,.045)';g.fillRect(0,y,1080,2)}
 q=g.createLinearGradient(0,1356,0,1920);q.addColorStop(0,'#24252D');q.addColorStop(1,'#15161B');g.fillStyle=q;g.fillRect(0,1356,1080,564);g.fillStyle='#4A4C58';g.fillRect(0,1354,1080,4)})();
const RR=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const al=(a,f)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);f();g.restore()};
/* vương miện Empire (chỉ phần vương miện của logo.png, theo ý người dùng 26/12) */
const CR=new Image();CR.src='logo.png';const VMR=CR.decode();function vm(x,y,w,a=1,im=CR){if(a<=0||w<=1)return;c.save();c.globalAlpha*=a;c.imageSmoothingQuality='high';c.drawImage(im,0,0,294,246,x-w/2,y,w,w*.837);c.restore();const m=c.getTransform();if(a>.5)HIT.push([m.a*(x-w/2)+m.e,m.d*y+m.f,m.a*(x+w/2)+m.e,m.d*(y+w*.837)+m.f,'vương miện'])}
let CRK=null;const kem=()=>{if(!CRK){CRK=document.createElement('canvas');CRK.width=294;CRK.height=246;const q=CRK.getContext('2d');q.drawImage(CR,0,0,294,246,0,0,294,246);q.globalCompositeOperation='source-in';q.fillStyle=cream;q.fillRect(0,0,294,246)}return CRK};const GOC=[842,316,92];
/* ---------- thẻ ký hiệu ---------- */
const C0=[72,430,518,372];
function card(q,x,y,w,h,{r=0,s=1,full=1,cu=0}={}){g.save();g.translate(x+w/2,y+h/2);g.rotate(r);g.scale(s,s);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=10;RR(-w/2,-h/2,w,h,26,cu?shade(GR[q.grp].bg,cu):GR[q.grp].bg);g.shadowColor='transparent';if(full){let k=q.k;if(q.gl==='x'&&T>=a_('L18','y'))k='y';if(q.gl==='a')k=T>=a_('L18','xê')?'c':T>=a_('L18','bê')?'b':'a';gl(k,0,-8,w*.62,h*.56,cream);tx(q.i+1,-w/2+26,-h/2+66,54,'rgba(245,241,230,.75)',{f:'P',a:'left'});tx(GR[q.grp].s,-w/2+28,h/2-26,28,'rgba(245,241,230,.8)',{a:'left',w:600})}g.restore()}
const rot=i=>((i*7)%5-2)*.022;
function curSym(){let q=null;for(const o of LS)if(T>=o.t&&T<o.end)q=o;return q}
function symScene(){const ch=chAt(T);if(!ch||T>=TB||T<FIRST[ch]-.02)return;const q=curSym(),cmp=T>=CMP&&T<LS[13].t,rc=T>=RC&&T<LS[34].t;
 // chồng thẻ đã qua
 const cur=q?q.i:0;for(const o of LS.filter(o=>o.grp===ch&&o.i<cur).slice(-3)){card(o,...C0,{r:rot(o.i)*1.3,cu:q&&o.i===q.i-1&&T-q.t<.16?0:.62,full:!!q&&o.i===q.i-1&&T-q.t<.16})}
 panel();vm(...GOC);
 if(q){const d=T-q.t,k=q.t===FIRST[ch]?1:bk(sg(d,0,.24),1.1);al(d>=0?cl(.55+k*4):0,()=>card(q,C0[0]+(1-k)*90,C0[1]-(1-k)*150,C0[2],C0[3],{r:(1-k)*.16,s:lp(1.1,1,k)}));
  tx(q.name,72,393,96,cream,{f:'P',a:'left',max:700,u:q.t===FIRST[ch]?1:sg(d,0,.18)+.2});
  const e=sg(T,q.end-.12,.12);OUT=1-e;g.save();g.translate(CX-486,62);OV=[];g.beginPath();g.rect(76,768,826,512);g.clip();if('N Z Q R_'.includes(q.gl)&&q.grp===3){g.translate(486,1000);g.scale(.93,.93);g.translate(-486,-990)}DM[q.gl](d+.12,GR[q.grp]);OV.forEach(f=>f());OV=[];g.restore();OUT=1}
 else if(cmp)soSanh();else if(rc)thuongGap()}
function panel(){RR(72,826,818,520,26,'#20222B');g.strokeStyle='rgba(245,241,230,.14)';g.lineWidth=2;g.beginPath();g.roundRect(73,827,816,518,25);g.stroke()}
function soSanh(){const d=T-CMP,m=GR[2];tx('Đừng nhầm > với ≥',72,393,92,cream,{f:'P',a:'left',max:700,u:sg(d,0,.2)});const k=bk(sg(d,0,.3),1.1);
 g.save();g.translate(C0[0]+C0[2]/2,C0[1]+C0[3]/2);g.scale(k,k);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;RR(-259,-186,250,372,26,m.bg);RR(9,-186,250,372,26,m.bg);g.shadowColor='transparent';gl('>',-134,0,130,150,cream);gl('≥',134,0,130,170,yel);g.restore();
 const hang=(y,t,lay,txt)=>{const u=sg(d,t,.35);if(u<=0)return;const x0=330,x3=470,x1=846;tx(lay?'x *≥* 3':'x *>* 3',104,y+20,60,cream,{a:'left',u});al(u,()=>{line(x0,y,x1,y,8,'#8E93A6');line(x3+(lay?0:20),y,lp(x3,x1,eo(sg(d,t+.15,.5))),y,16,yel);if(lay)B(x3,y,21,yel);else{g.lineWidth=8;g.strokeStyle=yel;g.fillStyle='#20222B';g.beginPath();g.arc(x3,y,18,0,TAU);g.fill();g.stroke()}});tx('3',x3,y+74,46,cream,{u});tx(txt,x3+44,y+72,38,lay?yel:cream,{a:'left',w:700,u:sg(d,t+.3,.3)})};
 hang(950,A('L10','dấu')-CMP-.1,0,'không lấy số 3');hang(1170,A('L10','với')-CMP-.05,1,'lấy cả số 3')}
function thuongGap(){const d=T-RC;tx('Gặp rất thường xuyên!',72,393,92,cream,{f:'P',a:'left',max:700,u:sg(d,0,.2)});const L=[['√','√(16) = *4*'],['∛','∛(8) = *2*'],['|a|','|−5| = *5*'],['ab',null]];
 L.forEach(([k,e],i)=>{const u=bk(sg(d,i*.07,.28),1.1);if(u<=0)return;const x=72+(i%2)*264,y=430+(i>>1)*191;g.save();g.translate(x+127,y+90);g.scale(u,u);RR(-127,-90,254,181,22,GR[4].bg);gl(k,0,0,130,k==='ab'?130:104,cream);g.restore();const X=281+(i%2)*400,Y=985+(i>>1)*210;if(e)tx(e,X,Y,72,cream,{u:sg(d,.25+i*.12,.25)});else{const v=sg(d,.25+i*.12,.25);frac('6','8',X-86,Y-26,66,cream,v);tx('=',X,Y,64,cream,{u:v});frac('*3*','*4*',X+86,Y-26,66,yel,v)}})}
/* ---------- mở nhóm ---------- */
function moNhom(){const ch=chAt(T);if(!ch||T>=TB)return;const a=CH[ch],b=FIRST[ch]-.32;if(T>=FIRST[ch])return;const m=GR[ch],k=io(sg(T,a,.3)),q=io(sg(T,b,.32)),F0=[72,330,818,1016];
 let R=C0.map((v,i)=>lp(F0[i],v,q));if(k<1&&q===0){R=[72,lp(1360,330,eo(sg(T,a,.32))),818,1016]}
 g.save();g.beginPath();g.rect(0,0,1080,1354);g.clip();if(q>0){panel();vm(...GOC,q)}RR(...R,26,m.bg);const o=1-sg(T,b,.14);if(o>0&&sg(T,a+.1,.1)>0){g.globalAlpha=o;const L=m.n.split('|'),dy=R[1]-330;g.save();g.translate(0,dy);
  vm(790,372,132,1,kem());tx(ch,104,610,300,'rgba(245,241,230,.28)',{f:'P',a:'left',u:1});L.forEach((s,i)=>tx(s,104,740+i*116,118,cream,{f:'P',a:'left',max:750,u:sg(T,a+.16+i*.07,.25)}));
  const ks=LS.filter(q=>q.grp===ch);ks.forEach((s,i)=>{const u=bk(sg(T,a+.35+i*.035,.22)),x=150+(i%4)*112,y=L.length*116+740+(i>>2)*104-6;if(u>0&&y<1330){g.save();g.translate(x,y);g.scale(u,u);RR(-46,-42,92,84,16,'rgba(20,20,28,.28)');gl(s.k,0,0,58,s.k==='ab'?62:48,cream);g.restore()}});g.restore()}g.restore();
 if(q>=1)0}
/* ---------- mở bài ---------- */
const CAP=[['∪','Hợp','∩','Giao',3],['>','Lớn hơn','≥','Lớn hơn hoặc bằng',2],['∈','Thuộc','⊂','Tập con',3],['mo','Mốt','me','Trung vị',6]];
function moBai(){if(T>=CH[1]+.3)return;const D=A('L01','đừng')-.08,N=[-1,A('L01','từ')-.05,A('L01','đến')-.05,D+.1];let i=0;N.forEach((v,j)=>{if(T>=v)i=j});const o=1-sg(T,CH[1]-.05,.2);al(o,()=>{
 vm(CX,306,112);tx('40+ KÝ HIỆU TOÁN LỚP 6–9',CX,480,120,cream,{f:'P',max:812});tx('ĐỪNG ĐỂ MẤT ĐIỂM VÌ NHẦM LẪN!',CX,553,80,CAM,{f:'P',max:812});
 const[p,pn,q,qn,gr]=CAP[i],d=T-N[i],u=N[i]<0?1:bk(sg(d,0,.24),1.2);[[p,pn,72],[q,qn,500]].forEach(([k,n,x],j)=>{g.save();g.translate(x+195,688);g.rotate((j?.03:-.03)*(2-u));g.scale(lp(.7,.86,u),lp(.7,.86,u));RR(-195,-128,390,256,24,GR[gr].bg);gl(k,0,-26,220,132,cream);tx(n,0,104,38,cream,{w:700,max:350});g.restore()});
 g.save();g.translate(CX,688);RR(-46,-46,92,92,46,yel);tx('?',0,26,74,ink,{f:'P'});g.restore();
 // điểm bài kiểm tra tụt dần theo từng cặp dễ nhầm
 const X=270,Y=1085,v=[10,9,8,7][i],hot=i&&d<.35;if(T<VAO){g.save();g.translate(X,Y);g.rotate(-.06+(hot?Math.sin(d*60)*.02*(1-d/.35):0));g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=24;RR(-170,-190,340,400,14,'#F7F3E8');g.shadowColor='transparent';tx('BÀI KIỂM TRA',0,-132,34,'#3A3D4A',{w:800});for(let r=0;r<3;r++)line(-130,120+r*28,130-(r===2?90:0),120+r*28,5,'#CBC6B6');g.strokeStyle='#E0383B';g.lineWidth=9;g.beginPath();g.ellipse(0,-8,122,92,-.08,0,TAU);g.stroke();const w=hot?1.18-.18*d/.35:1;g.scale(w,w);tx(v,0,44,150,'#E0383B',{f:'P'});g.restore();if(i){const f=sg(d,0,.7);if(f<1)al(1-f*f,()=>tx('−1',X+20,Y-212-f*36,96,DO,{f:'P'}))}}})}
/* ---------- bảng tổng kết ---------- */
const PG_=[TB,TB+(FL-TB)*.5];
function bang(){if(T<TB||T>=FL+.2)return;const p=T>=PG_[1]?1:0,t0=PG_[p],o=p?1-sg(T,FL-.16,.16):1-sg(T,PG_[1]-.12,.12);al(o,()=>{tx('LƯU LẠI ĐỂ ÔN THI',72,392,96,yel,{f:'P',a:'left',max:590,u:p?1:sg(T,TB,.25)});vm(740,316,88);tx((p+1)+'/2',890,388,60,cream,{f:'P',a:'right'});
 LS.slice(p*27,p*27+27).forEach((q,i)=>{const u=bk(sg(T,t0+.02+i*.016,.2),1);if(u<=0)return;const x=72+(i%5)*165.5,y=424+Math.floor(i/5)*162;g.save();g.translate(x+77,y+76);g.scale(u,u);RR(-77,-76,155,152,14,GR[q.grp].bg);gl(q.k,0,-27,q.k.length>2&&!HERO[q.k]?104:84,q.k==='ab'?74:60,cream);const L=q.sh.split('|');L.forEach((s,j)=>tx(s,0,(L.length>1?35:48)+j*27,24.5,cream,{w:700,max:146}));g.restore()})})}
/* ---------- kết ---------- */
function ket(){if(T<FL)return;const k=bk(sg(T,FL+.1,.35)),k2=bk(sg(T,A('L35','thầy')-.06,.35));const pop=(k,y,f)=>{if(k>0){g.save();g.translate(CX,y);g.scale(k,k);f();g.restore()}};pop(bk(sg(T,FL+.02,.35)),350,()=>vm(0,-44,112));pop(k,486,()=>tx('THEO DÕI HỌC TOÁN',0,0,100,cream,{f:'P',max:812}));pop(k2,588,()=>tx('THẦY VĂN ALLANCIA',0,0,104,CAM,{f:'P',max:812}));
 const n=Math.floor((T-FL)/.55),f=((T-FL)/.55)%1;for(let j=4;j>=0;j--){const q=LS[(((n-j)*11)%54+54)%54],u=j===0?bk(cl(f*2.6),1.1):1;if(n-j<-3)continue;al(j===0?cl(u*2):1,()=>card(q,96+(1-u)*70,652-(1-u)*20,360,300,{r:rot(n-j)*2.2+(1-u)*.2,full:j<=1}))}}
const BB=[[VAO,'Lướt nhanh|cùng thầy nhé!',300,1090],[CH[1]-.05,null],[TB+.45,'Chụp màn hình|lại nhé!',578,1311,.62],[FL-.05,null],[A('L35','cập')-.05,'Còn nhiều|mẹo giải nhanh!',290,1225],[END+9,null]];
function bubble(){let i=-1;BB.forEach((b,j)=>{if(T>=b[0])i=j});if(i<0||!BB[i][1])return;const[t0,s,x,y,n]=BB[i],L=s.split('|'),k=bk(sg(T,t0,.28)),z=n?34:46,lh=n?42:58,H=L.length*lh+(n?34:52);g.font=F(z);const W=Math.max(...L.map(l=>g.measureText(l).width))+66,r=x+W/2;g.save();g.translate(r,y);g.scale(lp(.86,1,k),lp(.86,1,k));g.translate(-r,-y);g.globalAlpha=cl(k*1.5);RR(x-W/2,y-H/2,W,H,32,cream);g.beginPath();g.moveTo(r-6,y-26);g.lineTo(r+46,y-40);g.lineTo(r-6,y+14);g.fill();L.forEach((q,j)=>tx(q,x,y+(j-(L.length-1)/2)*lh+17,z,ink));g.restore()}
/* ---------- thầy: ba chỗ đứng, chỉ dời và nhún nguyên hình ---------- */
const mk=()=>{const k=document.createElement('canvas');k.width=1080;k.height=1920;return k.getContext('2d')},T1=mk(),T2=mk();
const VT={dau:[738,1.36,1398],nho:[752,.835,824],nhom:[752,1,1346],bang:[812,.385,1392]},MOC=[[-1,'dau'],[CH[1]+.02,'nhom'],...[1,2,3,4,5,6].flatMap(k=>[...(k>1?[[CH[k]+.02,'nhom']]:[]),[FIRST[k]-.32,'nho']]),[TB+.1,'bang'],[FL-.05,'dau']];
function thayAt(){let i=0;MOC.forEach((m,j)=>{if(T>=m[0])i=j});const a=VT[MOC[Math.max(0,i-1)][1]],b=VT[MOC[i][1]],k=i?io(sg(T,MOC[i][0],.34)):1;let[x,s,y]=a.map((v,j)=>lp(v,b[j],k)),alp=1;
 if(T>=TB-.05&&T<TB+.8){alp=T<TB+.1?1-sg(T,TB-.05,.15):sg(T,TB+.4,.25);if(T>=TB+.1)[x,s,y]=VT.bang}
 let hop=0;for(const q of LS){const d=T-q.t;if(d>=0&&d<.26)hop=Math.sin(d/.26*Math.PI)*13}if(T<.0)hop=0;for(const m of[VAO,FL+.3]){const d=T-m;if(d>0&&d<.4)hop=Math.sin(d/.4*Math.PI)*22}
 let talk=0;for(const l of TIMING.lines)if(T>=l.start&&T<=l.end)for(const w of l.words)if(T>=w.start-.02&&T<=w.end)talk=Math.sin(cl((T-w.start)/Math.max(.09,w.end-w.start))*Math.PI);
 const o={hop,talk,tilt:Math.sin(T*1.3)*.02,t:T,hi:0,tren:0,tim:bk(sg(T,FL+.8,.35))};
 {const G=438*s/1150;HIT.push([x-325*G,y-1140*G-hop*s,x+225*G,y-hop*s,'thầy'])}
 T1.clearRect(0,0,1080,1920);thay(T1,x,y,s,o);T2.globalCompositeOperation='source-over';T2.clearRect(0,0,1080,1920);const v=s<.6?3.5:lp(5,7,cl((s-.8)/.5));for(let i=0;i<20;i++)T2.drawImage(T1.canvas,Math.cos(i*Math.PI/10)*v,Math.sin(i*Math.PI/10)*v);T2.globalCompositeOperation='source-in';T2.fillStyle=cream;T2.fillRect(0,0,1080,1920);
 al(alp,()=>{g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(x,y+3,92*s*(1-hop/160),11*s,0,0,7);g.fill();g.drawImage(T2.canvas,0,0);g.drawImage(T1.canvas,0,0)})}
window.renderAt=t=>{T=cl(t,0,END-.001);HIT.length=0;OUT=1;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(BG,0,0);moBai();symScene();moNhom();bang();ket();thayAt();bubble()};
window.INFO=()=>({end:END,m:{vao:CH[1],bang:TB,cuoi:FL,cmp:CMP,rc:RC},muc:CH.slice(1),dau:FIRST.slice(1),ky:LS.map(q=>[q.t,q.gl,q.grp,q.name]),mb:[A('L01','từ')-.05,A('L01','đến')-.05,A('L01','đừng')+.02],trang:PG_});window.HITS=t=>{renderAt(t);return HIT.map(h=>h.slice())};
Promise.all([STK_READY,VMR,...['900 40px Phudu','700 40px Mont','800 40px Mont','600 40px Mont','700 40px Lete'].map(f=>document.fonts.load(f,'Ộ∩'))]).then(()=>{renderAt(0);window.ready=true});
