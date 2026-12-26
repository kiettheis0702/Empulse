// 6 mốc ASEAN: một tấm bản đồ Đông Nam Á, nước nào gia nhập thì sáng lên. Mọi mốc giờ neo vào từ trong lời đọc.
const G_={bk:[100.5,13.75],ba:[115.2,-8.5],hn:[105.85,21.03],pp:[104.9,11.55],sg:[103.82,1.35],kl:[101.7,3.15]};
const KY={IDN:'id',MYS:'my',PHL:'ph',SGP:'sg',THA:'th',BRN:'bn',VNM:'vn',LAO:'la',MMR:'mm',KHM:'kh'};
// ---- mốc giờ ----
const tE=S('L02')-.12,Z0=S('L03')-.05;
const Z1=S('L04')-.3,N1=A('L04','hiệp')-.12,F1=A('L04','được')-.05,K1=A('L04','băng')-.08,B1=A('L04','với')-.1;
const Z2=S('L05')+.12,N2=A('L05','hội')-.12,K2=A('L05','ký')-.1,H2=A('L05','hay')-.05,X2=A('L05','xác')-.1,Z2b=S('L06')-.1;
const Z3=S('L07')-.25,N3=A('L07','việt')-.08,V3=A('L07','thứ')-.08,D3=A('L07','đánh')-.12,H3=A('L07','hội')-.08;
const Z4=S('L08')-.25,N4=A('L08','cam-pu-chia')-.08,U4=A('L08','nâng')-.1,M4=A('L08','mười')-.08,Z4b=S('L09')-.12;
const Z5=S('L10')-.25,N5=A('L10','hiến')-.1,K5=A('L10','ký')-.08,T5=A('L10','tạo')-.12,P5=A('L10','pháp')-.25,C5=A('L10','thể')-.08,Z5b=S('L11')-.1,Q5=A('L11','có')-.08,R5=A('L11','mười')-.1;
const Z6=S('L12')-.25,N6=A('L12','cộng')-.1,B6=A('L12','với')-.12,C6=[A('L12','trị')-.4,A('L12','kinh')-.1,A('L12','văn')-.1],Z7=S('L13')-.12,L7=A('L13','liên')-.08,T7=A('L13','lên')-.1;
const Z8=S('L14')-.2,Q8=A('L14','hai')-.1,F8=S('L15')-.15,G8=A('L15','follow')-.1,END=E('L15')+1.3,TOTAL=Math.round(END*FPS);
// giờ từng nước sáng lên
const JO={IDN:A('L04','in-đô-nê-xi-a')-.06,MYS:A('L04','ma-lai-xi-a')-.06,PHL:A('L04','phi-líp-pin')-.06,SGP:A('L04','xinh-ga-po')-.06,THA:A('L04','thái',2)-.06,BRN:Z3+.5,VNM:N3,LAO:Z4+.5,MMR:Z4+.8,KHM:N4};
// ---- camera ----
const V={bk:[...G_.bk,40,540,1010],nam:[111.5,7,22.5,540,775],ba:[...G_.ba,46,560,1000],vn:[107,15.6,41,300,820],kh:[104.6,14.2,40,480,960],all:[116.5,8,21.5,540,810],sg:[...G_.sg,60,540,1010],kl:[...G_.kl,46,540,1010]};
const FL=[[N1,B1,'bk','bk',0],[B1-.05,B1+.75,'bk','nam',0],[Z2,N2+.1,'nam','ba',.2],[Z3,N3,'ba','vn',.3],[Z4,N4,'vn','kh',.2],[U4,U4+.9,'kh','all',0],[Z5,N5+.1,'all','sg',0],[Z6,N6+.1,'sg','kl',.35],[Z7-.3,Z7+.1,'kl','all',0]];
function setcam(){let c=T<B1?[116,9,lp(17,40,io(P(Z1,N1-Z1))),540,860].map((v,i)=>i===2?v:lp(v,V.bk[i],io(P(Z1,N1-Z1)))):V.bk;if(T>=N1)for(const[a,b,p,q,d]of FL){if(T<a)break;const u=io(P(a,b-a)),x=V[p],y=V[q];c=x.map((v,i)=>i===2?Math.exp(lp(Math.log(v),Math.log(y[2]),u)-Math.sin(u*Math.PI)*d):lp(v,y[i],u))}cam={lo:c[0],la:c[1],s:c[2],x:c[3],y:c[4]}}
// ---- các nước ----
const NP={};function npath(k){if(NP[k])return NP[k];const p=new Path2D;for(const a of NUOC[k]){for(let i=0;i<a.length;i+=2)p[i?'lineTo':'moveTo'](a[i],my(a[i+1]));p.closePath()}return NP[k]=p}
const TAM={IDN:[113.6,-1],MYS:[102.3,4.2],PHL:[122,12.5],SGP:G_.sg,THA:[101,15.4],BRN:[114.7,4.6],VNM:[107.9,14],LAO:[103,18.6],MMR:[96,21],KHM:[104.9,12.6]};
function nuoc(){const s=cam.s;g.save();g.translate(cam.x-cam.lo*s,cam.y-my(cam.la)*s);g.scale(s,s);g.lineJoin='round';for(const k in JO){const t=T-JO[k],p=npath(k);if(t<=0){g.strokeStyle='rgba(124,148,87,.75)';g.lineWidth=2/s;g.stroke(p);continue}
  g.save();g.clip(p);const u=eo(t/.55),[lo,la]=TAM[k],hd=k==='VNM'?D3+.4-JO[k]:k==='KHM'?U4+.7-JO[k]:1.1;g.fillStyle=t<hd?C.yel:C.g;g.beginPath();g.arc(lo,my(la),u*(k==='IDN'?30:k==='MYS'?19:k==='PHL'||k==='VNM'||k==='THA'||k==='MMR'?14:10),0,TAU);g.fill();if(t>hd-.4&&t<hd){g.globalAlpha=(t-hd+.4)/.4;g.fillStyle=C.g;g.fill()}g.restore();g.strokeStyle=C.w;g.lineWidth=2.6/s;g.stroke(p)}g.restore();
  if(JO.SGP<T){g.fillStyle=T-JO.SGP<1.1?C.yel:C.g;g.beginPath();g.arc(sx(G_.sg[0]),sy(G_.sg[1]),9,0,TAU);g.fill();g.strokeStyle=C.w;g.lineWidth=3;g.stroke()}}
// cờ tròn
function co(k,x,y,r,u=1){if(u<=0)return;at(x,y,bk(u),0,()=>{g.fillStyle='rgba(29,48,22,.28)';g.beginPath();g.arc(r*.1,r*.12,r+5,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,r+5,0,TAU);g.fill();g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.drawImage(IM['co_'+KY[k]],-r,-r,r*2,r*2);g.restore()})}
// thẻ từ khóa: cùng một chỗ ở mọi mốc
function khoa(s,t,b){if(T<t||T>b+.25)return;al(1-P(b,.2),()=>{const u=P(t,.35);at(64,1212,1,0,()=>{strip('TỪ KHÓA',0,0,44,{u,bg:C.yel,fg:C.d,px:.4});strip(s,0,47,76,{u:P(t+.1,.4),bg:C.d,max:826})})})}
// tấm nội dung nở ra từ ghim trên bản đồ rồi thu về
function stage(a,b,geo,f,din=.45){if(T<a||T>b+.4)return;const k=io(P(a,din))*(1-Math.pow(P(b,.4),2.2)),px=sx(geo[0]),py=sy(geo[1]);if(k<=.001)return;g.save();g.translate(px*(1-k),py*(1-k));g.scale(k,k);if(k<.98){g.beginPath();g.rect(BL,BT,BW,BH);g.clip()}f();g.restore()}
const paper=(c=C.w)=>{g.fillStyle=c;g.fillRect(BL,BT,BW,BH)};
let CT={};function contour(col,seed=0,a=.5){const k=col+seed;if(!CT[k]){const p=new Path2D;for(let j=0;j<9;j++){const cx=BL+rnd(j+seed)*BW,cy=BT+rnd(j+seed+40)*BH,n=5+Math.floor(rnd(j+seed+9)*4);for(let r=1;r<=n;r++){for(let i=0;i<=60;i++){const t=i/60*TAU,R=r*46*(1+.22*Math.sin(t*2+j)+.13*Math.sin(t*3+j*2+seed));p[i?'lineTo':'moveTo'](cx+Math.cos(t)*R*1.25,cy+Math.sin(t)*R)}}}CT[k]=p}al(a,()=>{g.translate(Math.sin(T*.42+seed)*26,Math.cos(T*.35+seed)*20);g.strokeStyle=col;g.lineWidth=2.5;g.stroke(CT[k])})}
function fly(a,b,from,to,date,y=640){if(T<a||T>b+.3)return;const out=P(b-.05,.28);al(1-out,()=>{al(P(a,.25),()=>year(from,to,P(a+.02,Math.max(.7,(b-a)*.62)),540,y-out*60,400,C.g,{a:'center',st:C.w,sw:30}));tag(date,540,y+62,P(a+.28,.4),{sz:80,a:'center',bg:C.g,fg:'#fff',r:-.02})})}
// dải trắng trên đỉnh để chữ đứng trên bản đồ vẫn rõ
function dinh(h,a=1){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,C.w);q.addColorStop(.62,'rgba(250,251,245,.94)');q.addColorStop(1,'rgba(250,251,245,0)');al(a,()=>{g.fillStyle=q;g.fillRect(BL,BT,BW,h-BT)})}
// ================= MỞ ĐẦU =================
function s_cover(){if(T>tE+.45)return;const o=io(P(tE,.42)),z=1.02+T*.02;g.save();g.translate(0,-o*BH);paper();contour(C.k,3,.8);
  photo('coi',BL,360,BW,690,{b:0,sh:0,z,fx:.62,fy:0});g.fillStyle=C.g;g.fillRect(BL,350,BW,12);
  big('1 PHÚT NẮM CHẮC',214,322,106,C.g);strip('6 MỐC LỊCH SỬ',60,996,142,{bg:C.g,max:834});strip('ASEAN',60,1130,268,{bg:C.d,fg:C.yel,px:.2});g.restore()}
// nối cột: năm và sự kiện rối tung, rồi được gỡ về thẳng hàng
const NOI=[['1967','Thành lập ASEAN'],['1976','Ký Hiệp ước Bali'],['1995','Việt Nam gia nhập'],['1999','ASEAN 10 thành viên'],['2007','Ký Hiến chương'],['2015','Cộng đồng ASEAN']],ROI=[3,5,1,4,0,2];
function s_noi(){if(T<tE||T>Z1+.4)return;const u=io(P(tE,.42)),o=io(P(Z1,.4));g.save();g.translate(0,(1-u-o)*BH);paper(C.g);contour('#5C7A46',7,.6);
  const n0=A('L02','nhầm')-.55,x0=A('L02','lẫn'),go=A('L03','nhanh')-.2,k=io(P(go,.75)),sk=T>x0&&T<x0+.35?Math.sin((T-x0)*60)*9*(1-P(x0,.35)):0;
  at(540+sk,790,1,0,()=>{g.fillStyle='rgba(20,32,14,.35)';g.fillRect(-462,-428,940,900);g.fillStyle=C.w;g.fillRect(-480,-446,940,900);
    if(k<.5)al(1-k*2,()=>big('NỐI NĂM VỚI SỰ KIỆN',-440,-360,68,C.g));else al(k*2-1,()=>big('6 MỐC CẦN NẮM CHẮC',-440,-360,68,C.g));g.fillStyle=C.g;g.fillRect(-440,-334,860,5);
    NOI.forEach(([y,s],i)=>{const Y=-250+i*124,p=lp(ROI[i],i,k),Ye=-250+p*124,ap=P(tE+.3+i*.07,.3),q0=go+.95+i*(Z1-go-1.1)/6,qs=P(q0,.2)*(1-P(q0+(Z1-go-1.1)/6,.25));if(qs>0)al(qs,()=>{g.fillStyle='#FFE58A';g.fillRect(-458,Y-53,896*ex(P(q0,.3)),106)});al(ap,()=>{big(y,-440,Y+30,88,C.d);g.fillStyle=k>.9?C.g:C.o;g.beginPath();g.arc(-222,Y,11,0,TAU);g.arc(-76,Ye,11,0,TAU);g.fill();txt(s,-50,Ye+15,BF(46,600),C.d)});
      const v=eo(P(n0+i*.1,.35));if(v>0){g.strokeStyle=k>.9?C.g:C.red;g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(-222,Y);g.lineTo(lp(-222,-76,v),lp(Y,Ye,v));g.stroke()}});
    if(T>x0+.1&&k<.6)al(1-k*2,()=>tag('NHẦM LẪN',90,-536,P(x0+.1,.3),{sz:64,bg:C.red,fg:'#fff',r:.07}));
    if(k>=.6)tag('NHỚ NHANH',60,-536,P(go+.6,.3),{sz:64,bg:C.yel,fg:C.d,r:.05})});
  g.restore()}
// ================= 1967 =================
const KYT=[['ky_id',0],['ky_my',1],['ky_ph',2],['ky_sg',3],['ky_th',4]];
function s_67(){fly(Z1+.25,N1,'1945','1967','Ngày 8/8/1967');if(T>N1-.6&&T<N1+.4)pin(...G_.bk,'',1);
  if(T>B1&&T<Z2+.35){const o=1-P(Z2,.3);dinh(560,Math.min(P(B1+.2,.4),o));al(o,()=>{rise('5 QUỐC GIA',64,440,92,C.g,P(B1+.3,.4));rise('SÁNG LẬP',64,530,92,C.d,P(B1+.42,.4));
    {const ks=['IDN','MYS','PHL','SGP','THA'].filter(k=>T>=JO[k]);if(ks.length){const k=ks.at(-1),n=Math.floor((T-JO[k])*12)%26,i=n<14?n:26-n,u=ex(P(JO.IDN,.35));at(700,398,.92*(.7+.3*u)*(1+.05*(1-ex(P(JO[k],.25)))),.02,()=>photo(k+String(i).padStart(2,'0'),-190,-151,380,302,{b:9,sh:10}))}}
    for(const[k,n,dx,dy]of[['IDN','INDONESIA',70,150],['MYS','MALAYSIA',-140,40],['PHL','PHILIPPINES',98,-52],['SGP','SINGAPORE',-150,190],['THA','THÁI LAN',-130,64]]){const u=P(JO[k],.35);if(u<=0)continue;const x=sx(TAM[k][0]),y=sy(TAM[k][1]),e=ex(u);g.strokeStyle=C.d;g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*e,y+dy*e);g.stroke();const w=mw(n,TF(50))+28;at(x+dx,y+dy,lp(1.5,1,e),0,()=>{strip(n,-w/2+38,-26,50,{u:1,bg:C.d});co(k,-w/2+4,0,36)})}})}
  khoa('Thành lập – 5 thành viên',A('L04','sáng')-.1,Z2);
  stage(N1,B1,G_.bk,()=>{paper(C.w);contour(C.k,11,.8);const f=Math.min(PH-1,Math.max(0,Math.floor((T-N1)*12)));photo('p'+String(f).padStart(2,'0'),BL,350,BW,650,{b:0,sh:0,z:1.04,fy:.4});g.fillStyle=C.g;g.fillRect(BL,340,BW,10);credit('Lễ ký Tuyên bố Bangkok, 8/8/1967 · Thai Film Archive / Wikimedia Commons',40,386);
    big('1967',214,330,130,C.g);strip('BĂNG CỐC, THÁI LAN',60,916,72,{u:P(K1,.35),bg:C.yel,fg:C.d});strip('HIỆP HỘI CÁC QUỐC GIA',60,1000,74,{u:P(N1+.1,.4),bg:C.g});strip('ĐÔNG NAM Á',60,1078,112,{u:P(A('L04','đông')-.1,.4),bg:C.d,fg:C.yel});
    g.save();g.beginPath();g.rect(0,1200,40+930*io(P(F1,1.3)),130);g.clip();KYT.forEach(([k,i])=>{const im=IM[k],w=i===4?172:152,h=w*im.height/im.width;g.drawImage(im,60+i*168,1262-h/2,w,h)});g.restore();al(P(F1+.3,.3),()=>txt('Chữ ký các đại diện trên Tuyên bố Bangkok',60,1344,BF(32,500),C.g))})}
// ================= 1976 =================
const NT=['Tôn trọng độc lập, chủ quyền','Không can thiệp nội bộ của nhau','Giải quyết tranh chấp hòa bình','Hợp tác phát triển hiệu quả'];
function s_76(){fly(Z2+.26,N2,'1967','1976','Năm 1976');if(T>N2-.6&&T<N2+.4)pin(...G_.ba,'BALI',1,{dy:120,sz:60});
  stage(N2,Z3,G_.ba,()=>{paper();contour(C.k,21,.8);const k=io(P(K2,.45)),x=io(P(X2,.45));
    if(k<1){g.save();g.translate(0,-k*1500);const f=photo('bali',BL,340,BW,756,{b:0,sh:0,z:1.02+.03*(T-N2)});credit('Hội nghị cấp cao ASEAN lần thứ nhất, Bali, 2/1976 · Wikimedia Commons',40,1096);ring(f.px(.4),f.py(.265),390,108,P(N2+.75,.5),C.yel,10);
      strip('HỘI NGHỊ CẤP CAO ASEAN',60,1124,76,{u:P(N2+.2,.4),bg:C.g});strip('LẦN THỨ NHẤT',60,1208,92,{u:P(A('L05','lần')-.08,.35),bg:C.d,fg:C.yel});g.restore()}
    if(k>0&&x<1)at(lp(1720,480,eo(P(K2,.5)))-x*1500,800,1,lp(.2,-.02,eo(P(K2,.5))),()=>{const w=770,h=790;g.fillStyle='rgba(29,48,22,.28)';g.fillRect(-w/2+16,-h/2+16,w,h);g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);g.strokeStyle=C.g;g.lineWidth=5;g.strokeRect(-w/2+18,-h/2+18,w-36,h-36);
      big('HIỆP ƯỚC',0,-220,130,C.g,{a:'center'});rise('THÂN THIỆN',0,-108,96,C.d,P(A('L05','thân')-.08,.35),{a:'center'});rise('VÀ HỢP TÁC',0,-12,96,C.d,P(A('L05','hợp')-.1,.35),{a:'center'});rise('Ở ĐÔNG NAM Á',0,76,76,C.g,P(A('L05','đông')-.1,.35),{a:'center'});
      g.fillStyle=C.k;for(let i=0;i<5;i++)g.fillRect(-300,140+i*38,600*(i===4?.5:1-.1*rnd(i)),13);
      const u=P(H2,.3);if(u>0)at(40,236,lp(1.6,1,ex(u)),-.07,()=>al(u*3,()=>strip('HIỆP ƯỚC BALI',0,-62,120,{a:'center',u:1,bg:C.yel,fg:C.d})))});
    if(x>0){const m=P(Z2b,.35);g.save();g.translate((1-x)*1400,0);big('1976',210,420,150,C.g);if(m<1)al(1-m,()=>big('NGUYÊN TẮC CƠ BẢN',64,550,96,C.d));if(m>0)rise('BƯỚC PHÁT TRIỂN MỚI',64,550,92,C.g,m);
      NT.forEach((s,i)=>{const u=P(X2+.35+i*.3,.35),y=600+i*142;if(u<=0)return;const e=ex(u);g.fillStyle=i%2?C.d:C.g;g.fillRect(64,y,826*e,124);if(e>.7){g.fillStyle=C.yel;g.fillRect(64,y,100,124);big(String(i+1),114,y+92,90,C.d,{a:'center'});txt(s,188,y+78,BF(45,600),'#fff')}});g.restore()}});
  khoa('Nguyên tắc hoạt động – Tăng cường hợp tác',Z2b+.1,Z3)}
// ================= 1995 =================
function s_95(){fly(Z3+.26,N3,'1976','1995','Ngày 28/7/1995',640);
  if(T>N3-.05&&T<D3+.4){dinh(480);strip('VIỆT NAM',210,262,130,{u:P(N3,.35),bg:C.red,fg:C.yel});co('VNM',sx(105.4)-120,sy(17),74,P(N3+.15,.4));
    al(P(V3-.5,.3),()=>{big('THÀNH VIÊN THỨ',560,520,68,C.g,{st:C.w,sw:16})});const u=P(V3,.35);if(u>0)at(790,690,lp(1.5,1,ex(u)),0,()=>al(u*3,()=>big('7',0,130,460,C.g,{a:'center',st:C.w,sw:26})));
    ['IDN','MYS','PHL','SGP','THA','BRN','VNM'].forEach((k,i)=>{const v=P(N3+.3+i*.07,.35);const y=1196;co(k,112+i*122,y,i===6?58:46,i===6?P(V3,.4):v)});}
  if(T>=D3&&T<Z4+.4)stage(D3,Z4,TAM.VNM,()=>{paper();const p=io(P(D3+.1,1.7));photo('coi',BL,340,BW,860,{b:0,sh:0,z:lp(1.0,2.0,p)+.02*(T-D3),fx:lp(.4,1,p),fy:lp(.5,0,p)});credit('Cờ các nước tại trụ sở ASEAN, Jakarta (2010) · Gunawan Kartapranata / CC BY-SA',40,340+36);
    strip('BƯỚC TIẾN QUAN TRỌNG',60,960,72,{u:P(D3+.35,.35),bg:C.w,fg:C.g});strip('HỘI NHẬP KHU VỰC',60,1040,98,{u:P(H3,.35),bg:C.g})});
  khoa('Việt Nam – Thành viên thứ 7',D3+.55,Z4)}
// ================= 1999 =================
const BAC=[['1967',5],['1984',6],['1995',7],['1997',9],['1999',10]],THEM=[['IDN','MYS','PHL','SGP','THA'],['BRN'],['VNM'],['LAO','MMR'],['KHM']];
function s_99(){fly(Z4+.26,N4,'1995','1999','Ngày 30/4/1999',640);
  if(T>JO.LAO&&T<U4+.3)al(1-P(U4,.25),()=>{for(const[k,n]of[['LAO','LÀO 1997'],['MMR','MYANMAR 1997']])if(T>N4-.1)strip(n,sx(TAM[k][0])+(k==='MMR'?70:0),sy(TAM[k][1])-24,46,{a:'center',u:P(N4+.05,.3),bg:C.w,fg:C.g})});
  if(T>N4&&T<U4+.4)al(1-P(U4,.25),()=>{dinh(480);strip('CAMPUCHIA',210,262,130,{u:P(N4,.35),bg:C.d,fg:C.yel});const x=sx(104.9),y=sy(12.6),u=P(N4+.15,.45),e=bk(u);g.strokeStyle=C.g;g.lineWidth=6;g.beginPath();g.moveTo(x,y);g.lineTo(lp(x,800,eo(u)),lp(y,590,eo(u)));g.stroke();at(800,590,e,0,()=>{g.fillStyle='#fff';g.beginPath();g.arc(0,0,186,0,TAU);g.fill();g.save();g.beginPath();g.arc(0,0,174,0,TAU);g.clip();photo('angkor',-180,-180,360,360,{b:0,sh:0,z:1.1+.05*(T-N4)});g.restore()});co('KHM',650,712,56,P(N4+.35,.4));al(P(N4+.5,.3),()=>txt('Angkor Wat · Mark Fischer / CC BY-SA',594,826,BF(27,400),C.d,{st:C.w,sw:8}))});
  if(T>U4&&T<Z4b+.45){dinh(560,P(U4+.1,.4));const u=P(M4,.35);rise('NÂNG LÊN',210,330,86,C.d,P(U4+.15,.35));if(u>0)at(210,520,lp(1.3,1,ex(u)),0,()=>al(u*3,()=>big('10 QUỐC GIA',0,0,150,C.g,{st:C.w,sw:20})));
    const D={IDN:[0,30],MYS:[-55,40],PHL:[30,0],SGP:[-25,90],THA:[-25,20],BRN:[50,-45],VNM:[50,10],LAO:[0,-25],MMR:[-10,0],KHM:[-5,45]};Object.keys(D).forEach((k,i)=>co(k,sx(TAM[k][0])+D[k][0],sy(TAM[k][1])+D[k][1],37,P(U4+.45+i*.07,.35)))}
  if(T>=Z4b)stage(Z4b,Z5,TAM.IDN,()=>{paper();contour(C.k,41,.8);rise('MỞ RỘNG ASEAN',210,340,108,C.g,P(Z4b+.15,.4));
    BAC.forEach(([y,n],i)=>{const t=Z4b+.3+i*.24,u=ex(P(t,.4)),h=n*52*u,x=64+i*168,Y=1056;if(u<=0)return;g.fillStyle=i===4?C.yel:i%2?C.d:C.g;g.fillRect(x,Y-h,154,h);if(u>.5){big(String(n),x+77,Y-h+104,112,i===4?C.d:'#fff',{a:'center'});big(y,x+77,Y+58,64,C.d,{a:'center'})}
      THEM[i].forEach((k,j)=>{const w=THEM[i].length;co(k,x+77+(w===5?[-44,0,44,-22,22][j]:w===2?(j?36:-36):0),Y-h-(w===5?(j<3?36:104):48),w===5?26:30,P(t+.3+j*.05,.3))})});
    al(P(Z4b+1.6,.4),()=>txt('Từ 26/10/2025: thêm Timor-Leste, thành viên thứ 11',64,1172,BF(33,500),C.g))});
  khoa('Campuchia – ASEAN 10',A('L09','quan')-.1,Z5)}
// ================= 2007 =================
function sach(w,h,op){g.fillStyle='rgba(20,32,14,.35)';g.fillRect(-w/2+18,-h/2+18,w,h);g.fillStyle='#fff';g.fillRect(-w/2+8,-h/2+8,w,h);g.fillStyle=C.d;g.fillRect(-w/2,-h/2,w,h);g.strokeStyle=C.yel;g.lineWidth=5;g.strokeRect(-w/2+26,-h/2+26,w-52,h-52);big('HIẾN CHƯƠNG',0,-h*.12,w*.152,'#fff',{a:'center'});big('ASEAN',0,h*.12,w*.29,C.yel,{a:'center'});
  // mười thân lúa, mỗi nước một thân
  at(0,h*.36,w/560,0,()=>{g.strokeStyle=C.yel;g.lineWidth=5;g.lineCap='round';for(let i=0;i<10;i++){const a=(i-4.5)/4.5;g.beginPath();g.moveTo(a*22,46);g.quadraticCurveTo(a*18,0,a*66,-58);g.stroke();g.fillStyle=C.yel;g.beginPath();g.ellipse(a*70,-66,5,14,a*.6,0,TAU);g.fill()}g.fillStyle=C.yel;g.fillRect(-30,0,60,9)})}
function s_07(){fly(Z5+.26,N5,'1999','2007','Ngày 20/11/2007');if(T>N5-.7&&T<N5+.4)pin(...G_.sg,'SINGAPORE',1,{dy:130,sz:60});
  stage(N5,Z6,G_.sg,()=>{const q=io(P(T5,.5)),r=io(P(Z5b,.4));paper(C.g);contour('#5C7A46',51,.6);big('2007',210,440,190,'#fff');
    g.save();g.translate(-r*1400,0);
    if(q<1)al(1-q,()=>{at(480,830-q*60,lp(.8,1,bk(P(N5+.05,.5)))*(1-.3*q),-.03,()=>sach(620,720));strip('KÝ KẾT TẠI SINGAPORE',60,1190,84,{u:P(K5,.35),bg:C.w,fg:C.g})});
    if(q>0){al(q,()=>{g.save();g.translate(0,(1-q)*200);photo('tru',64,500,826,486,{b:12,sh:14,z:1.04+.02*(T-T5),fy:.5,cr:'Trụ sở ASEAN, Jakarta · Gunawan Kartapranata / CC BY-SA'});g.restore()});
      const a=ex(P(P5,.4)),b=ex(P(C5,.4));if(a>0)at(lp(-1200,52,a),1010,1,0,()=>{g.fillStyle=C.yel;g.fillRect(0,0,850,108);big('CƠ SỞ PHÁP LÝ',425,84,98,C.d,{a:'center'})});if(b>0)at(lp(1400,52,b),1130,1,0,()=>{g.fillStyle=C.w;g.fillRect(0,0,850,108);big('THỂ CHẾ',425,84,98,C.g,{a:'center'})})}
    g.restore();
    if(r>0){g.save();g.translate((1-r)*1400,0);const c=(y,l,d,bg,fg,u,lc)=>{if(u<=0)return;at(477,y+120,lp(1.18,1,ex(u)),0,()=>al(u*3,()=>{g.fillStyle='rgba(20,32,14,.35)';g.fillRect(-399,-106,826,240);g.fillStyle=bg;g.fillRect(-413,-120,826,240);txt(l,-376,-54,BF(46,600),lc);big(d,-376,76,150,fg)}))};
      c(510,'Ký kết',' 20/11/2007'.trim(),C.w,C.g,1,C.o);if(T>Q5)arrow([[477,775],[477,810],[477,850]],eo(P(Q5,.35)),26,34,C.yel);c(890,'Có hiệu lực','15/12/2008',C.yel,C.d,P(R5,.35),C.d);g.restore()}});
  khoa('Hiến chương – Cơ sở pháp lý',R5+.5,Z6)}
// ================= 2015 =================
function bieu(i){g.lineWidth=10;g.lineCap='round';g.lineJoin='round';g.strokeStyle=C.yel;g.fillStyle=C.yel;g.beginPath();if(i===0){g.moveTo(0,-52);g.lineTo(44,-34);g.lineTo(40,14);g.quadraticCurveTo(28,40,0,54);g.quadraticCurveTo(-28,40,-40,14);g.lineTo(-44,-34);g.closePath();g.stroke();star(0,0,22,C.yel)}else if(i===1){for(let k=0;k<3;k++)g.fillRect(-46+k*36,46-[34,58,86][k],24,[34,58,86][k]);g.moveTo(-48,-8);g.lineTo(-10,-34);g.lineTo(44,-62);g.stroke()}else{for(const[x,y,r]of[[0,-26,20],[-42,-12,15],[42,-12,15]]){g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}g.fill();g.beginPath();g.ellipse(0,44,32,32,0,Math.PI,TAU);g.fill();g.beginPath();g.ellipse(-48,44,20,24,0,Math.PI,TAU);g.ellipse(48,44,20,24,0,Math.PI,TAU);g.fill()}}
function s_15(){fly(Z6+.26,N6,'2007','2015','Ngày 31/12/2015');if(T>N6-.7&&T<N6+.4)pin(...G_.kl,'',1);
  stage(N6,Z7,G_.kl,()=>{paper();contour(C.k,61,.8);const b=io(P(B6,.45));
    if(b<1){g.save();g.translate(0,-b*1500);photo('kl',BL,440,BW,572,{b:0,sh:0,z:1.0+.03*(T-N6),fx:.45,fy:1});credit('Ký Tuyên bố thành lập Cộng đồng ASEAN, Kuala Lumpur, 22/11/2015 · PMO Ấn Độ',40,1012);big('2015',210,400,150,C.g);strip('CỘNG ĐỒNG',60,1050,92,{u:P(N6+.1,.35),bg:C.g});strip('ASEAN',60,1148,150,{u:P(N6+.3,.35),bg:C.d,fg:C.yel});g.restore()}
    if(b>0){g.save();g.translate(0,(1-b)*1900);big('2015',210,400,150,C.g);
      // ngôi nhà chung: mái, ba cột, nền
      g.fillStyle=C.d;g.beginPath();g.moveTo(40,640);g.lineTo(477,456);g.lineTo(914,640);g.closePath();g.fill();big('CỘNG ĐỒNG ASEAN',477,622,74,C.yel,{a:'center'});g.fillStyle=C.d;g.fillRect(40,1240,874,34);
      [['CHÍNH TRỊ','AN NINH'],['KINH TẾ'],['VĂN HÓA','XÃ HỘI']].forEach((s,i)=>{const x=60+i*282,u=ex(P(C6[i],.42));g.strokeStyle=C.o;g.lineWidth=4;g.setLineDash([14,12]);g.strokeRect(x+4,656,262,572);g.setLineDash([]);if(u<=0){big(String(i+1),x+135,1000,200,C.k,{a:'center'});return}g.save();g.beginPath();g.rect(x,1236-590*u,270,590*u);g.clip();g.fillStyle=C.g;g.fillRect(x,646,270,590);g.fillStyle='rgba(255,255,255,.07)';for(let k=0;k<4;k++)g.fillRect(x+24+k*62,646,26,590);at(x+135,790,1.35,0,()=>bieu(i));s.forEach((q,k)=>big(q,x+135,1010+(s.length===1?36:0)+k*74,57,'#fff',{a:'center'}));g.restore()});g.restore()}});
  if(T>Z7&&T<Z8+.4){dinh(560,P(Z7+.1,.3));const Q=['MMR','LAO','VNM','PHL','BRN','IDN','SGP','MYS','THA','KHM'],PT=k=>[sx(TAM[k][0]),sy(TAM[k][1])],u=P(L7,.9);if(u>0){g.strokeStyle=C.yel;g.lineWidth=7;g.lineCap='round';g.beginPath();Q.forEach((k,i)=>{const v=cl(u*Q.length-i),a=PT(k),b=PT(Q[(i+1)%Q.length]);if(v>0){g.moveTo(...a);g.lineTo(lp(a[0],b[0],v),lp(a[1],b[1],v))}});g.stroke()}Q.forEach((k,i)=>co(k,...PT(k),36,P(Z7+.25+i*.05,.3)));
    rise('LIÊN KẾT – HỢP TÁC',210,320,86,C.d,P(L7,.35));const v=P(T7,.35);if(v>0)at(210,470,lp(1.25,1,ex(v)),0,()=>al(v*3,()=>big('TẦM CAO MỚI',0,0,132,C.g,{st:C.w,sw:20})));}
  khoa('Cộng đồng ASEAN – 3 trụ cột',A('L13','quan')-.1,Z8)}
// ================= ÔN LẠI + FOLLOW =================
const REC=[['1967','Thành lập – 5 thành viên'],['1976','Ký Hiệp ước Bali'],['1995','Việt Nam – Thành viên thứ 7'],['1999','Campuchia – ASEAN 10'],['2007','Ký Hiến chương ASEAN'],['2015','Cộng đồng – 3 trụ cột']];
function s_end(){if(T<Z8)return;const o=io(P(Z8,.45));g.save();g.beginPath();g.rect(BL,BT,BW,BH*o);g.clip();paper();contour(C.k,81,.7);
  const f=io(P(F8-.1,.5)),y0=372,dy=lp(146,112,f),hoi=P(Q8,.3)*(1-P(F8-.1,.3));al(1-hoi,()=>rise('6 MỐC ASEAN',210,330,104,C.g,P(Z8+.15,.4)));if(hoi>0)al(hoi,()=>big('BẠN NHỚ MẤY MỐC?',210,330,86,C.red));
  g.fillStyle=C.g;g.fillRect(105,y0+44,10,(dy*5)*eo(P(Z8+.2,1.1)));
  REC.forEach(([y,s],i)=>{const u=P(Z8+.2+i*.15,.4),e=ex(u),Y=y0+i*dy;if(u<=0)return;at(110,Y+44,bk(u),0,()=>{g.beginPath();g.arc(0,0,40,0,TAU);g.fillStyle=C.g;g.fill();big(String(i+1),0,20,58,C.yel,{a:'center'})});al(u*2,()=>{big(y,176+(1-e)*60,Y+76,92,C.g);txt(s,398+(1-e)*90,Y+59,BF(40,600),C.d)});
    const c=ex(P(Q8+i*.07,.3)),m=ex(P(F8-.05+i*.09,.3));if(c>0&&m<1){g.fillStyle=C.g;g.fillRect(394+512*m,Y+4,512*c*(1-m),82);if(c>.8&&m<.2)big('?',642,Y+80,100,C.yel,{a:'center'})}});
  // lưu video + thẻ kênh
  const u=P(F8+.1,.5),e=bk(u);if(u>0){at(475,1212+(1-e)*300,1,0,()=>{g.fillStyle='rgba(29,48,22,.28)';rr(-405,-108,826,232,28);g.fill();g.fillStyle=C.g;rr(-415,-120,830,232,28);g.fill();g.save();g.beginPath();g.arc(-300,-4,94,0,TAU);g.fillStyle='#fff';g.fill();g.clip();g.drawImage(IM.avatar,-300-97,-4-97,194,194);g.restore();
      big('Luyện Thi ĐGNL QDA',-182,-46,56,'#fff');txt('@dgnlqda.empireteam',-182,-2,BF(36,500),C.k);
      const ts=A('L15','lưu')+.25,sv=T>ts,sp=1-.12*Math.sin(cl((T-ts+.12)/.24)*Math.PI);at(330,58,sp,0,()=>{g.fillStyle=sv?C.yel:C.w;rr(-46,-36,92,72,14);g.fill();g.fillStyle=C.d;g.beginPath();g.moveTo(-16,-24);g.lineTo(16,-24);g.lineTo(16,24);g.lineTo(0,10);g.lineTo(-16,24);g.closePath();g.fill()});
      const tp=G8+.55,on=T>tp,pr=1-.09*Math.sin(cl((T-tp+.12)/.24)*Math.PI);at(-20,58,pr,0,()=>{g.fillStyle=on?C.w:C.yel;rr(-162,-36,324,72,14);g.fill();big(on?'ĐÃ FOLLOW':'FOLLOW',0,19,52,on?C.g:C.d,{a:'center'})});
      const a=eo(P(ts-.4,.4)),b=io(P(tp-.55,.45)),hx=lp(lp(420,338,a),40,b),hy=lp(lp(300,74,a),74,b);if(T>ts-.4&&T<tp+.9)al(1-P(tp+.5,.3),()=>at(hx,hy,1.5,-.25,()=>{g.beginPath();g.moveTo(0,0);g.lineTo(0,46);g.lineTo(11,36);g.lineTo(19,54);g.lineTo(28,50);g.lineTo(20,33);g.lineTo(35,32);g.closePath();g.fillStyle='#fff';g.strokeStyle=C.d;g.lineWidth=5;g.lineJoin='round';g.stroke();g.fill()}))})}
  g.restore()}
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
