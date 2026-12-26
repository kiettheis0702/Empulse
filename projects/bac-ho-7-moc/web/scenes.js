// 7 mốc trên một tấm bản đồ hành quân. Mọi mốc giờ neo vào từ trong lời đọc.
const G_={sg:[106.70,10.77],ver:[2.13,48.8],tours:[.69,47.39],qc:[113.26,23.13],hc:[114.17,22.32],pb:[106.05,22.98],hn:[105.83,21.04]};
const SEA=spl([[106.7,10.77],[107.2,9.9],[105.6,6],[104.3,1.6],[100,4],[95.3,6],[80,5.4],[65,9.5],[52,12.4],[45,12],[42.7,13.6],[38,20],[34,27],[32.6,29.9],[32.3,31.5],[24,34],[15.5,36.4],[11,37.8],[7.5,40],[5.3,43.3],[4.8,45.8],[2.13,48.8]],8);
const LINE=spl([[.69,47.39],[30,50],[70,44],[100,32],[113.26,23.13]],16);
// ---- mốc giờ ----
const t02=A('L02','bảy')-.12,tE=A('L01','chỉ')-.1;
const Z1=S('L03')-.35,N1=A('L03','nguyễn')-.1,B1=A('L03','bắt')-.1;
const Z2=S('L04')-.15,N2=A('L04','nguyễn')-.12,D2=A('L04','bản')-.1,V2=A('L04','tới')-.05,Q2=A('L04','đòi')-.05;
const Z3=S('L05')-.2,N3=A('L05','nguyễn')-.12,F3=A('L05','tìm')-.08,M3=A('L05','cách')-.08;
const Z3b=S('L06')-.12,N3b=A('L06','người')-.08,C3=A('L06','đánh')-.05;
const Z4=S('L07')-.2,N4=A('L07','nguyễn')-.12,Q4=A('L07','tại')-.08,P4=A('L07','chuẩn')-.08;
const Z5=S('L08')-.2,N5=A('L08','nguyễn')-.12,H5=A('L08','hợp')-.08,K5=A('L08','thành')-.08,R5=A('L08','tạo')-.08;
const Z6=S('L09')-.2,N6=A('L09','nguyễn')-.12,L6=A('L09','trực')-.05,Z6b=S('L10')-.15,H6=A('L10','hội')-.1,G6=A('L10','xác')-.06,M6=A('L10','và')+.05;
const Z7=S('L11')-.2,N7=A('L11','tại')-.12,C7=A('L11','chủ')-.1,D7=A('L11','tuyên')-.08,K7=A('L11','khai')-.1;
const Z8=S('L12')-.2,F8=S('L13')-.12,END=E('L13')+1.5,TOTAL=Math.round(END*FPS);
// ---- camera bản đồ: [t0,t1, từ, đến, độ nhún lùi] ----
const V={the:[60,22,6.5,478,830],sg:[...G_.sg,46,620,1085],sea:[72,14,11.5,520,800],ver:[2.13,48.8,34,540,1010],par:[2.35,48.86,54,540,1010],qc:[...G_.qc,44,560,1010],hc:[...G_.hc,92,560,1010],pb:[...G_.pb,66,420,985],hn:[...G_.hn,88,470,1000]};
const FL=[[t02+1.7+0*0,Z1+.9,'the','sg',0],[B1,Z2,'sg','sea',0],[Z2,N2+.1,'sea','ver',.25],[Z3,N3,'ver','par',0],[Z4,N4+.1,'par','qc',1.55],[Z5,N5+.1,'qc','hc',.35],[Z6,N6+.1,'hc','pb',.3],[Z7,N7+.1,'pb','hn',.25]];
FL[0][0]=Z1-.5;
function setcam(){let c=V.the;for(const[a,b,p,q,d]of FL){if(T<a)break;const u=io(P(a,b-a)),x=V[p],y=V[q];c=x.map((v,i)=>i===2?Math.exp(lp(Math.log(v),Math.log(y[2]),u)-Math.sin(u*Math.PI)*d):lp(v,y[i],u));}cam={lo:c[0],la:c[1],s:c[2]*(1+.0),x:c[3],y:c[4]}}
// tấm nội dung nở ra từ ghim trên bản đồ rồi thu về ghim khi rời đi
function stage(a,b,geo,f,din=.5){if(T<a||T>b+.4)return;const k=io(P(a,din))*(1-Math.pow(P(b,.4),2.2)),px=sx(geo[0]),py=sy(geo[1]);if(k<=.001)return;g.save();g.translate(px*(1-k),py*(1-k));g.scale(k,k);if(k<.98){g.beginPath();g.rect(BL,BT,BW,BH);g.clip()}f();g.restore()}
const paper=(c=C.w)=>{g.fillStyle=c;g.fillRect(BL,BT,BW,BH)};
// nền đường đồng mức
let CT={};function contour(col,seed=0,a=.5){const k=col+seed;if(!CT[k]){const p=new Path2D;for(let j=0;j<9;j++){const cx=BL+rnd(j+seed)*BW,cy=BT+rnd(j+seed+40)*BH,n=5+Math.floor(rnd(j+seed+9)*4);for(let r=1;r<=n;r++){for(let i=0;i<=60;i++){const t=i/60*TAU,R=r*46*(1+.22*Math.sin(t*2+j)+.13*Math.sin(t*3+j*2+seed));p[i?'lineTo':'moveTo'](cx+Math.cos(t)*R*1.25,cy+Math.sin(t)*R)}}}CT[k]=p}al(a,()=>{g.strokeStyle=col;g.lineWidth=2.5;g.stroke(CT[k])})}
// năm lớn khi bay trên bản đồ
function fly(a,b,from,to,date,o={}){if(T<a||T>b+.35)return;const out=P(b-.02,.3),y=o.y||660;al(1-out,()=>{const u=P(a+.02,Math.max(.7,(b-a)*.62));if(!(o.giu&&T>=b))al(P(a,.25),()=>year(from,to,u,540,y-out*60,400,C.g,{a:'center',st:C.w,sw:30}));tag(date,540,y+62,P(a+.28,.4),{sz:80,a:'center',bg:C.g,fg:'#fff',r:-.02})})}

// chân dung 1946: nền ảnh tan vào giấy trắng (chỉ làm mờ mép, không sửa người)
let BIA;function bia(){if(BIA)return BIA;const im=IM.bac46,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-over';const w=c.width,h=c.height;for(const[a,b,X,Y,W_,H_]of[[[0,0],[0,h*.13],0,0,w,h*.13],[[0,0],[w*.2,0],0,0,w*.2,h],[[0,h],[0,h*.9],0,h*.9,w,h*.1]]){const q=x.createLinearGradient(...a,...b);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(X,Y,W_,H_)}return BIA=c}
// ================= MỞ ĐẦU =================
function s_cover(){if(T>tE+.45)return;const o=io(P(tE,.42)),z=1+T*.012;g.save();g.translate(0,-o*BH);paper();contour(C.k,3,.8);at(760,760,1,0,()=>{g.scale(1,1.25);const q=g.createRadialGradient(0,0,300,0,0,520);q.addColorStop(0,C.w);q.addColorStop(1,'rgba(250,251,245,0)');g.fillStyle=q;g.fillRect(-520,-520,1040,1040)});
  g.save();g.globalCompositeOperation='multiply';const h=1010*z,w=h*.75;g.drawImage(bia(),1290-w,217-(z-1)*500,w,h);g.restore();
  const s=lp(1.09,1,eo(P(-.1,.8)));at(250,645,s,0,()=>big('7',0,330,960,C.g,{a:'center'}));
  strip('MỐC VÀNG',60,1009,172,{bg:C.d,fg:C.yel,u:1});strip('VỀ CHỦ TỊCH',60,1191,76,{bg:C.g,u:1,px:.42});strip('HỒ CHÍ MINH',60,1271,118,{bg:C.g,u:1});
  g.restore()}
function s_exam(){if(T<tE||T>Z0+.4)return;const u=io(P(tE,.42)),o=io(P(Z0-.02,.4));g.save();g.translate(0,(1-u-o)*BH);paper(C.g);contour('#5C7A46',7,.6);
  const nh=A('L01','nhầm'),mo=A('L01','mốc'),bh=A('L01','bác')-.35,sk=T>mo&&T<mo+.3?Math.sin((T-mo)*60)*9*(1-P(mo,.3)):0;
  at(540+sk,830,1,-.022,()=>{g.fillStyle='rgba(20,32,14,.35)';g.fillRect(-452,-448,930,930);g.fillStyle=C.w;g.fillRect(-470,-466,930,930);
    big('ĐỀ THI MÔN SỬ',-420,-372,64,C.g);g.fillStyle=C.g;g.fillRect(-420,-346,826,5);
    ['Nguyễn Ái Quốc gửi Bản yêu sách của','nhân dân An Nam tới Hội nghị Versailles','vào năm nào?'].forEach((s,i)=>txt(s,-420,-276+i*58,BF(45,500),C.d));
    ['1911','1919','1920','1925'].forEach((s,i)=>{const y=-32+i*122;txt('ABCD'[i]+'.',-396,y,BF(66,700),C.o);big(s,-300,y+4,92,i===1&&T>bh?C.g:C.d)});
    ring(-262,178,176,62,P(nh,.4),C.red,10);
    if(T>mo){g.strokeStyle=C.red;g.lineWidth=20;g.lineCap='round';const c=eo(P(mo,.12)),d=eo(P(mo+.1,.12));g.beginPath();g.moveTo(20,130);g.lineTo(20+92*c,130+92*c);if(d>0){g.moveTo(112,130);g.lineTo(112-92*d,130+92*d)}g.stroke()}
    tag('−0,25 ĐIỂM',-70,254,P(mo+.16,.3),{sz:66,bg:C.red,fg:'#fff',r:-.09});
    if(T>bh){ring(-262,56,176,62,P(bh,.4),C.g,11);strip('ĐÁP ÁN ĐÚNG',0,18,58,{u:P(bh+.15,.3)})}});
  g.restore()}
const Z0=S('L02')-.12;
function s_the(){if(T<Z0||T>Z1+.3)return;{const q=g.createLinearGradient(0,0,0,430);q.addColorStop(0,C.w);q.addColorStop(.6,C.w);q.addColorStop(1,'rgba(250,251,245,0)');al(1-P(Z1-.25,.3),()=>{g.fillStyle=q;g.fillRect(BL,BT,BW,430-BT)})}const L=[[0,'1911','sg',-150,95],[1,'1919','ver',190,-60],[2,'1920','tours',130,110],[3,'1925','qc',-70,-280],[4,'1930','hc',120,-170],[5,'1941','pb',-230,-150],[6,'1945','hn',-300,10]],out=P(Z1-.25,.3);
  al(1-out,()=>{const o=[1,2,6,5,0,3,4],d=Math.min(.24,(E('L02')-t02-1.2)/7);
    for(const[i,y,k,dx,dy]of L){const t=t02+.25+i*d,u=P(t,.35);if(u<=0)continue;const x=sx(G_[k][0]),yy=sy(G_[k][1]);g.strokeStyle=C.g;g.lineWidth=4;g.beginPath();g.moveTo(x,yy);g.lineTo(x+dx*ex(u),yy+dy*ex(u));g.stroke();g.fillStyle=C.g;g.beginPath();g.arc(x,yy,11,0,TAU);g.fill();at(x+dx,yy+dy,lp(1.7,1,ex(u)),0,()=>strip(y,0,-36,70,{a:'center',u:1,bg:i%2?C.g:C.d}))}
    big('CHỈ CẦN NHỚ',70,470,104,C.g,{st:C.w,sw:18});const p=P(t02,.35);at(70,1322,lp(1.25,1,ex(p)),0,()=>al(p*3,()=>big('7 MỐC',0,0,270,C.g,{st:C.w,sw:26})));
  })}
// ================= 1911 =================
function s_11(){fly(Z1+.25,N1,'1890','1911','Ngày 5/6/1911');
  stage(N1,B1,G_.sg,()=>{paper(C.w);contour(C.k,11,.8);const z=1+.10*P(N1,B1-N1+.4),f=photo('nharong',BL,718,BW,622,{b:0,sh:0,fx:.62,fy:.5,z});g.fillStyle=C.g;g.fillRect(BL,702,BW,16);credit('Bến Nhà Rồng, bưu ảnh đầu thế kỷ 20 · Wikimedia Commons',40,1340);
    year('1911','1911',1,64,574,270,C.g);const a=N1+.18;strip('NGUYỄN',612,384,80,{u:P(a,.35),bg:C.d});strip('TẤT THÀNH',612,476,80,{u:P(a+.12,.35),bg:C.d});rise('RA ĐI TÌM ĐƯỜNG CỨU NƯỚC',64,668,82,C.g,P(a+.3,.45));
    const b=A('L03','bến')-.05;ring(f.px(.825),f.py(.325),170,120,P(b,.45),C.yel,12);strip('BẾN NHÀ RỒNG',f.px(.825)-40,f.py(.325)+142,66,{a:'center',u:P(b+.15,.3),bg:C.yel,fg:C.d})});
  if(T>B1&&T<N2+.3){const u=.12+.30*io(P(B1,Z2-B1))+.58*io(P(Z2,N2-Z2)),n=Math.min(SEA.length-1,Math.floor(u*(SEA.length-1))),p=SEA[n],q=SEA[Math.min(SEA.length-1,n+1)];dash(SEA,u,C.g,11);pin(...G_.sg,'BẾN NHÀ RỒNG',1,{dx:-60,dy:-130,sz:44});ship(sx(p[0]),sy(p[1]),q[0]<p[0]?-1:1);
    if(T<Z2+.25)al(1-P(Z2,.2),()=>{const a=A('L03','tìm')-.08,b=A('L03','giải')-.08;rise('HÀNH TRÌNH',70,470,96,C.g,P(B1+.3,.4),{st:C.w,sw:16});strip('TÌM ĐƯỜNG CỨU NƯỚC',70,1090,92,{u:P(a,.4),bg:C.g});strip('GIẢI PHÓNG DÂN TỘC',70,1206,92,{u:P(b,.4),bg:C.d,fg:C.yel})})}}
function ship(x,y,d){at(x,y-20+Math.sin(T*3)*4,1.25,Math.sin(T*2.2)*.03,()=>{g.scale(d,1);g.lineJoin='round';const P2=()=>{g.beginPath();g.moveTo(-74,0);g.lineTo(82,-8);g.lineTo(62,30);g.lineTo(-62,30);g.closePath();g.moveTo(-50,-2);g.lineTo(-50,-26);g.lineTo(44,-26);g.lineTo(44,-6);g.closePath();g.rect(-22,-66,20,40);g.rect(-58,-70,4,60);g.rect(54,-70,4,60)};P2();g.strokeStyle='#fff';g.lineWidth=14;g.stroke();P2();g.fillStyle=C.d;g.fill();for(let i=0;i<5;i++){const u=(T*.45+i/5)%1;al((1-u)*.55,()=>{g.fillStyle=C.o;g.beginPath();g.arc(-14-u*110,-74-u*46,9+u*22,0,TAU);g.fill()})}})}
// ================= 1919 =================
function s_19(){fly(Z2+.1,N2,'1911','1919','Ngày 18/6/1919');if(T>N2-.5&&T<N2+.4)pin(...G_.ver,'',1);
  stage(N2,Z3,G_.ver,()=>{paper(C.g);contour('#5C7A46',21,.6);
    const v=io(P(V2,.5)),fl=io(P(D2,.45)),gl=P(D2,.2);
    // chân dung đứng trước năm 1919
    al(1-P(V2+.1,.3),()=>{big('1919',540,590,270,'#fff');const h=960*(1+.04*P(N2,3)),w=h*IM.naq21.width/IM.naq21.height;g.drawImage(IM.naq21,-70-v*500,1345-h,w,h);strip('NGUYỄN ÁI QUỐC',60,1236,78,{u:P(N2+.3,.35)*(1-fl),bg:C.w,fg:C.g})});
    if(v>0){const H1=560;g.save();g.beginPath();g.rect(BL,340,BW,H1*v);g.clip();photo('ver',BL,340,BW,H1,{b:0,sh:0,z:1.06+.08*P(V2,4),fy:.45});g.restore();if(v>.95){credit('Phòng Gương, Cung điện Versailles, 28/6/1919 · Wikimedia Commons',40,340+H1);al(P(V2+.35,.3),()=>{strip('HỘI NGHỊ VERSAILLES',60,398,78,{u:P(V2+.3,.35),bg:C.d})})}}
    // tờ yêu sách bay từ tay sang Versailles
    if(gl>0){const x=lp(lp(1640,690,fl),850,v),y=lp(lp(880,945,fl),690,v),s=lp(.84,.40,v);at(x,y,s*lp(.7,1,eo(gl)),lp(.25,.05,fl)+v*.08,()=>doc(['BẢN YÊU SÁCH','CỦA NHÂN DÂN AN NAM'],520,690))}
    if(T>V2)[330,480,560].forEach((w,i)=>{const u=ex(P(V2+.45+i*.1,.4));g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;g.setLineDash([14,12]);if(u>0)g.strokeRect(168,946+i*134,w*u,110);g.setLineDash([])});
    if(T>Q2){['TỰ DO','DÂN CHỦ','BÌNH ĐẲNG'].forEach((s,i)=>{const t=A('L04',['tự','dân','bình'][i],i===1?2:1)-.06,u=P(t,.3);if(u>0)at(64+i*0,944+i*134,lp(1.25,1,ex(u)),0,()=>{star(44,58,36*bk(u),C.yel);strip(s,104,0,108,{u:1,bg:C.w,fg:C.g})})})}
  })}
function doc(t,w,h){g.fillStyle='rgba(20,32,14,.35)';g.fillRect(-w/2+14,-h/2+14,w,h);g.fillStyle=C.w;g.fillRect(-w/2,-h/2,w,h);g.strokeStyle=C.g;g.lineWidth=4;g.strokeRect(-w/2+16,-h/2+16,w-32,h-32);t.forEach((s,i)=>big(s,0,-h/2+104+i*56,i?42:66,C.g,{a:'center'}));g.fillStyle=C.g;g.fillRect(-60,-h/2+186,120,5);
  g.fillStyle=C.k;for(let i=0;i<8;i++){const y=-h/2+226+i*44;g.fillRect(-w/2+50,y,(w-100)*(i===7?.6:1-.12*rnd(i)),15)}txt('Nguyễn Ái Quốc',w/2-50,h/2-48,'italic 600 38px Bahnschrift',C.d,{a:'right'})}
// ================= 1920 =================
function s_20(){fly(Z3+.32,N3,'1919','1920','Tháng 7/1920');if(T>N3-.5&&T<N3+.4)pin(2.35,48.86,'',1);
  stage(N3,Z3b,[2.35,48.86],()=>{paper();contour(C.k,31,.8);
    const h=880*(1+.03*P(N3,4)),w=h*IM.lenin.width/IM.lenin.height;g.fillStyle=C.g;g.beginPath();g.arc(800,900,400*eo(P(N3+.1,.5)),0,TAU);g.fill();g.save();g.beginPath();g.rect(BL,BT,BW,1345-BT);g.clip();g.drawImage(IM.lenin,470,1350-h+(1-eo(P(N3+.1,.5)))*200,w,h);g.restore();
    year('1920','1920',1,64,570,250,C.g);
    const lu=A('L05','luận')-.1,u=eo(P(lu,.45)),mv=io(P(F3,.45));
    if(u>0)at(lp(-300,300,u)-mv*20,lp(930,960,mv),1,lp(-.3,-.05,u),()=>{const w=470,h=600;g.fillStyle='rgba(29,48,22,.28)';g.fillRect(-w/2+14,-h/2+14,w,h);g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);g.strokeStyle=C.g;g.lineWidth=4;g.strokeRect(-w/2,-h/2,w,h);txt('V. I. LÊNIN',-w/2+36,-h/2+66,BF(38,700),C.o);
      const hl=P(lu+.35,.6);g.fillStyle='#FFE58A';g.fillRect(-w/2+30,-h/2+92,(w-70)*ex(hl),84);big('LUẬN CƯƠNG',-w/2+36,-h/2+160,71,C.g);['về vấn đề dân tộc','và vấn đề thuộc địa'].forEach((s,i)=>txt(s,-w/2+36,-h/2+222+i*46,BF(38,500),C.d));g.fillStyle=C.k;for(let i=0;i<6;i++)g.fillRect(-w/2+36,-h/2+312+i*42,(w-72)*(i===5?.5:1-.1*rnd(i+3)),14)});
    if(T>F3){strip('TÌM THẤY',64,972,86,{u:P(F3,.35),bg:C.d,fg:C.yel});strip('CON ĐƯỜNG CỨU NƯỚC',64,1074,86,{u:P(F3+.18,.4),bg:C.g})}
    if(T>M3)at(64,1192,lp(1.2,1,ex(P(M3,.3))),0,()=>strip('CÁCH MẠNG VÔ SẢN',0,0,118,{u:1,bg:C.yel,fg:C.d,max:826}))
  });
  if(T>=Z3b&&T<Z4+.4)stage(Z3b,Z4,G_.tours,()=>{paper(C.d);const u=P(Z3b,Z4-Z3b),sp=io(P(N3b,.5)),f=photo('tours',BL,440,BW,700,{b:0,sh:0,fx:lp(.5,.6,sp),fy:lp(.4,.3,sp),z:lp(1.0,1.16,io(P(N3b,1.1)))+.05*u});
    if(sp>0){const X=f.px(.62),Y=f.py(.33);g.save();g.beginPath();g.rect(BL,440,BW,700);g.arc(X,Y,lp(900,284,sp),0,TAU,true);g.fillStyle=`rgba(18,29,15,${.62*sp})`;g.fill();g.restore();ring(X,Y,285,285,P(N3b+.25,.6),C.yel,10)}
    g.fillStyle=C.g;g.fillRect(BL,1140,BW,205);credit('Nguyễn Ái Quốc tại Đại hội Tours, 12/1920 · TTXVN / Wikimedia Commons',40,1140);
    tag('Tháng 12/1920',210,316,P(Z3b+.2,.35),{sz:76,bg:C.w,fg:C.g});
    if(T<C3)al(1-P(C3-.2,.2),()=>{rise('THAM GIA SÁNG LẬP',64,1222,72,'#fff',P(A('L06','tham')-.08,.35));rise('ĐẢNG CỘNG SẢN PHÁP',64,1312,90,C.yel,P(A('L06','đảng')-.08,.35))});
    else{const a=A('L06','từ')-.1,b=A('L06','trở')-.05;al(1-P(a-.1,.2),()=>rise('BƯỚC CHUYỂN',64,1290,130,C.yel,P(C3,.35)));at(64,1168,1,0,()=>{al(1-.45*P(b,.3),()=>strip('NGƯỜI YÊU NƯỚC',0,0,66,{u:P(a,.3),bg:C.w,fg:C.g}))});if(T>b)arrow([[596,1204],[690,1200],[765,1212],[795,1246]],eo(P(b,.4)),14,26,C.yel);strip('NGƯỜI CỘNG SẢN',64,1248,86,{u:P(b+.2,.35),bg:C.yel,fg:C.d})}
  },.4)}
// ================= 1925 =================
function s_25(){fly(Z4+.32,N4,'1920','1925','Tháng 6/1925',{giu:1});if(T>Z4&&T<Q4+3)dash(LINE,io(P(Z4+.1,N4-Z4)),C.g,11);
  if(T>N4-.3&&T<Z5+.5){const o=P(Z5-.05,.35);al(1-o,()=>{const d=.55*P(N4,.4);g.fillStyle=`rgba(250,251,245,${d*.6})`;g.fillRect(BL,BT,BW,BH);
    const u=eo(P(N4,.5)),w=eo(P(N4+.18,.5)),z=io(P(P4,.5));const yk=io(P(N4,.45));year('1925','1925',1,lp(152,64,yk),lp(660,570,yk),lp(400,250,yk),C.g,{st:C.w,sw:lp(30,20,yk)});
    photo('thanhnien',lp(-600,70,u)-z*560,730,390,540,{r:-.06,b:12,fy:0,cr:'Báo Thanh Niên, 1926'});photo('dkm',lp(1420,500,w),lp(750,690,z),390,540,{r:lp(.05,0,z),b:12,s:1+z*.1,cr:'Đường Kách mệnh, 1927'});
    al(1-z,()=>{const a=A('L07','hội')-.1;strip('HỘI VIỆT NAM CÁCH MẠNG THANH NIÊN',64,592,70,{u:P(a,.6),bg:C.g,max:950})});
    if(T>Q4&&T<P4+.3)al(1-z,()=>at(540,1240,lp(1.4,1,ex(P(Q4,.3))),-.03,()=>{strip('QUẢNG CHÂU',0,-50,130,{a:'center',u:1,bg:C.d})}));
    if(T>P4){const r=A('L07','ra')-.12;['CHUẨN BỊ','ĐIỀU KIỆN'].forEach((s,i)=>rise(s,64,780+i*98,90,C.g,P(P4+i*.15,.4),{st:C.w,sw:16}));arrow([[80,960],[160,1090],[300,1140],[400,1130]],eo(P(P4+.4,.8)),20,54,C.o);strip('CHO SỰ RA ĐỜI CỦA ĐẢNG',64,1240,84,{u:P(r,.4),bg:C.g,max:826})}
  })}}
// ================= 1930 =================
function s_30(){fly(Z5+.34,N5,'1925','1930','Đầu năm 1930');if(T>N5-.5&&T<N5+.4)pin(...G_.hc,'',1);
  stage(N5,Z6,G_.hc,()=>{paper(C.g);contour('#5C7A46',51,.6);const hk=A('L08','hương')-.1,z=1.05+.02*(T-N5);photo('hk',BL,340,BW,470,{b:0,sh:0,z,fy:.5});credit('Hương Cảng những năm 1930 · Wikimedia Commons',40,810);
    big('1930',64,600,260,'#fff',{st:C.d,sw:22});strip('HƯƠNG CẢNG',64,640,84,{u:P(hk,.35),bg:C.yel,fg:C.d});
    // các tổ chức nhập làm một
    const j=io(P(H5,Math.max(.5,A('L08','các')-H5+.35))),k=P(K5,.35);
    if(T<R5+.3)al(1-P(R5,.25),()=>{if(k<=0||k<.4){const X=[[190,930],[770,930],[480,1190]];X.forEach((p,i)=>{const u=bk(P(N5+.35+i*.14,.4));if(u<=0)return;at(lp(p[0],480,j),lp(p[1],1050,j),u*lp(1,1.22,j),0,()=>{g.fillStyle=[C.d,C.o,'#2C4520'][i];g.beginPath();g.arc(0,0,135,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.stroke();al(1-j*1.4,()=>{big('TỔ CHỨC',0,6,54,'#fff',{a:'center'});big('CỘNG SẢN',0,60,54,'#fff',{a:'center'})})})});if(j>.6)al((j-.6)*3,()=>{at(480,1050,1,0,()=>{big('HỢP',0,-8,92,C.yel,{a:'center'});big('NHẤT',0,76,92,C.yel,{a:'center'})})})}
      if(k>0){const e=ex(k);al(1-k,()=>{g.strokeStyle=C.yel;g.lineWidth=16;g.beginPath();g.arc(480,1050,135+e*420,0,TAU);g.stroke()});at(480,1050,lp(.4,1,bk(k)),0,()=>{g.fillStyle=C.w;g.fillRect(-416,-180,832,360);star(0,-104,54,C.red);big('ĐẢNG CỘNG SẢN',0,44,106,C.g,{a:'center'});big('VIỆT NAM',0,148,106,C.g,{a:'center'})})}});
    if(T>R5){const u=eo(P(R5,.9));arrow([[90,1325],[380,1318],[610,1270],[715,1150],[750,1030],[810,930]],u,36,72,C.yel);rise('BƯỚC NGOẶT',64+(T-R5)*5,975,104,'#fff',P(R5+.1,.4));rise('QUAN TRỌNG',64,1080,84,C.yel,P(A('L08','quan')-.1,.4))}
  })}
// ================= 1941 =================
function s_41(){fly(Z6+.36,N6,'1930','1941','Ngày 28/1/1941');if(T>N6-1&&T<N6+.4)pin(...G_.pb,'PÁC BÓ',P(N6-1,.3),{dy:140,sz:60});
  stage(N6,Z6b,G_.pb,()=>{paper();const p=P(N6,Z6b-N6);photo('suoi',BL,340,BW,1005,{b:0,sh:0,z:1.12-.1*p,fx:.35+.12*p,fy:.5});credit('Suối Lê-nin, Pác Bó (Cao Bằng) · Ảnh: Phương Huy / Wikimedia',40,1345);
    big('1941',64,640,320,'#fff',{st:C.g,sw:34});const v=A('L09','trở')-.08;arrow([[1290,1180],[900,1150],[760,1040],[640,985]],eo(P(v-.1,.7)),34,78,C.yel);at(64,770,1,0,()=>{strip('TRỞ VỀ',0,0,150,{u:P(v,.35),bg:C.g});strip('TỔ QUỐC',0,168,150,{u:P(v+.15,.35),bg:C.d,fg:C.yel})});strip('TRỰC TIẾP LÃNH ĐẠO CÁCH MẠNG',64,1216,62,{u:P(L6,.45),bg:C.g,max:826})});
  if(T>=Z6b&&T<Z7+.4)stage(Z6b,Z7,G_.pb,()=>{paper();contour(C.k,61,.8);const m=io(P(M6,.45));
    g.save();g.translate(0,-m*1000);tag('Tháng 5/1941',64,400,P(Z6b+.1,.35),{sz:80,bg:C.g,fg:'#fff'});rise('HỘI NGHỊ',64,650,110,C.g,P(H6,.35));rise('TRUNG ƯƠNG 8',64,776,150,C.g,P(A('L10','trung')-.08,.35));g.restore();
    if(T>Z6b)al(1-m,()=>{const d=A('L10','giải')-.08,n=A('L10','nhiệm')-.08;[0,1,2].forEach(i=>{const u=P(Z6b+.35+i*.12,.4),f=i?0:P(G6,.3),y=[850,1080,1210][i],h=[205,106,106][i];if(u<=0)return;g.fillStyle=C.k;g.fillRect(64,y,826*ex(u),h);g.fillStyle=C.g;g.fillRect(64,y,826*ex(f),h);if(ex(u)>.6){big(String(i+1),118,y+h*.5+(i?26:62),i?76:180,i||f<.2?C.w:C.yel,{a:'center'});if(i){g.fillStyle=C.w;g.fillRect(200,y+h/2-10,(i>1?380:520),20)}}});rise('GIẢI PHÓNG',220,944,100,'#fff',P(d,.3));rise('DÂN TỘC',220,1034,100,'#fff',P(d+.15,.3));at(612,966,lp(1.6,1,ex(P(n,.3))),-.05,()=>al(P(n,.1),()=>strip('HÀNG ĐẦU',0,0,58,{u:1,bg:C.red})))});
    if(m>0){const u=eo(P(M6,.5)),b=A('L10','mặt')-.08;photo('vm',lp(1420,96,u),430,888,660,{r:lp(.15,-.02,u),b:14,z:1.02+.05*P(M6,3),cr:'Chương trình Việt Minh, 1941 · Wikimedia Commons'});if(T>b)at(64,1148,lp(1.25,1,ex(P(b,.3))),0,()=>strip('MẶT TRẬN VIỆT MINH',0,0,132,{u:1,bg:C.g,max:826}))}
  },.35)}
// ================= 1945 =================
function flag(u){const n=54,top=[];for(let i=0;i<=n;i++){const f=i/n,k=io(cl(u*1.6-f*.6));top.push([BL+f*BW,lp(BB+90,BT-60,k)+Math.sin(f*10-T*4.2)*24])}
  g.save();g.beginPath();g.moveTo(BL,BB+10);top.forEach(c=>g.lineTo(c[0],c[1]));g.lineTo(BR,BB+10);g.closePath();g.clip();g.fillStyle=C.red;g.fillRect(BL,BT,BW,BH);const q=g.createLinearGradient(BL,0,BR,W*.25);for(let i=0;i<=30;i++){const v=Math.sin(i/30*10-T*4.2+1.2);q.addColorStop(i/30,v>0?`rgba(255,255,255,${v*.07})`:`rgba(60,0,0,${-v*.17})`)}g.fillStyle=q;g.fillRect(BL,BT,BW,BH);g.restore()}
function s_45(){fly(Z7+.36,N7,'1941','1945','Ngày 2/9/1945');if(T>N7-.9&&T<N7+.4)pin(...G_.hn,'HÀ NỘI',P(N7-.9,.3),{dy:140,sz:60});
  stage(N7,Z8,G_.hn,()=>{paper();contour(C.k,71,.8);const c=io(P(C7,.45));
    if(c<1){photo('ledai',BL,720,BW,625,{b:0,sh:0,z:1.12+.08*P(N7,2.5),fy:.45});credit('Lễ Độc lập, Ba Đình 2/9/1945 · TT Lưu trữ quốc gia III',40,1345);year('1945','1945',1,64,650,320,C.g);strip('QUẢNG TRƯỜNG BA ĐÌNH',64,676,82,{u:P(A('L11','quảng')-.08,.35),bg:C.g})}
    if(c>0){g.save();g.beginPath();g.rect(BL+BW*(1-c),BT,BW,BH);g.clip();const q=P(C7,K7-C7+.5);photo('bac45',BL,300,BW,1050,{b:0,sh:0,z:1.16-.12*q,fy:lp(.2,.42,q)});credit('Lễ đài Ba Đình, 2/9/1945 · Wikimedia Commons',40,1345);strip('CHỦ TỊCH HỒ CHÍ MINH',64,916,76,{u:P(C7+.25,.35),bg:C.w,fg:C.g});at(64,1010,lp(1.2,1,ex(P(D7,.3))),0,()=>al(P(D7,.1),()=>{strip('TUYÊN NGÔN',0,0,122,{u:1,bg:C.g});strip('ĐỘC LẬP',0,136,122,{u:1,bg:C.d,fg:C.yel})}));g.restore()}
    if(T>K7){const u=P(K7,.75);flag(u);const v=P(A('L11','việt')-.1,.35);const s=bk(P(K7+.45,.5));star(540,520,180*s,C.yel,Math.sin(T*1.1)*.02);if(v>0){at(540,806,lp(1.2,1,ex(v)),0,()=>al(v*3,()=>big('VIỆT NAM',0,0,196,'#fff',{a:'center'})));const d=P(A('L11','dân')-.1,.35);rise('DÂN CHỦ CỘNG HÒA',540,912,112,C.yel,d,{a:'center'});al(P(A('L11','dân')+.35,.3),()=>strip('2 / 9 / 1945',540,966,84,{a:'center',u:1,bg:'#fff',fg:C.red}))}}
  })}
// ================= ÔN LẠI + FOLLOW =================
const REC=[['1911','Ra đi tìm đường cứu nước','nharong',.8,.35],['1919','Gửi Bản yêu sách','ver',.5,.5],['1920','Tìm thấy con đường cứu nước','tours',.6,.3],['1925','Lập Hội VN Cách mạng Thanh niên','thanhnien',.5,.08],['1930','Thành lập Đảng','hk',.4,.4],['1941','Trở về Tổ quốc','suoi',.4,.4],['1945','Khai sinh nước VNDCCH','bac45',.6,.42]];
function s_end(){if(T<Z8)return;const o=io(P(Z8,.45));g.save();g.beginPath();g.rect(BL,BT,BW,BH*o);g.clip();paper();contour(C.k,81,.7);
  const y0=372,dy=lp(136,100,io(P(F8-.12,.5)));rise('7 MỐC PHẢI NHỚ',220,330,96,C.g,P(Z8+.15,.4));
  g.fillStyle=C.g;g.fillRect(133,y0+44,10,(dy*6)*eo(P(Z8+.2,1.1)));
  REC.forEach(([y,s,k,fx,fy],i)=>{const u=P(Z8+.2+i*.13,.4),e=ex(u),Y=y0+i*dy;if(u<=0)return;at(138,Y+44,bk(u),0,()=>{g.beginPath();g.arc(0,0,46,0,TAU);g.fillStyle=C.g;g.fill();g.save();g.beginPath();g.arc(0,0,40,0,TAU);g.clip();photo(k,-40,-40,80,80,{b:0,sh:0,fx,fy,z:i===2||i===6?2.2:1.2});g.restore()});al(u*2,()=>{big(y,206+(1-e)*60,Y+74,88,C.g);txt(s,392+(1-e)*90,Y+60,BF(39,600),C.d)})});
  // thẻ kênh
  const u=P(F8,.5),e=bk(u);if(u>0){at(475,1212+(1-e)*300,1,0,()=>{g.fillStyle='rgba(29,48,22,.28)';rr(-405,-108,826,232,28);g.fill();g.fillStyle=C.g;rr(-415,-120,830,232,28);g.fill();g.save();g.beginPath();g.arc(-300,-4,94,0,TAU);g.fillStyle='#fff';g.fill();g.clip();g.drawImage(IM.avatar,-300-97,-4-97,194,194);g.restore();
      big('Luyện Thi ĐGNL QDA',-182,-46,56,'#fff');txt('@dgnlqda.empireteam',-182,-2,BF(36,500),C.k);
      const tp=F8+.95,on=T>tp,pr=1-.09*Math.sin(cl((T-tp+.12)/.24)*Math.PI);at(-20,58,pr,0,()=>{g.fillStyle=on?C.w:C.yel;rr(-162,-36,324,72,14);g.fill();big(on?'ĐÃ FOLLOW':'FOLLOW',0,19,52,on?C.g:C.d,{a:'center'})});
      const hx=lp(330,40,eo(P(tp-.5,.45))),hy=lp(260,74,eo(P(tp-.5,.45)));if(T>tp-.5&&T<tp+1)al(1-P(tp+.55,.3),()=>at(hx,hy,1.5,-.25,()=>{g.beginPath();g.moveTo(0,0);g.lineTo(0,46);g.lineTo(11,36);g.lineTo(19,54);g.lineTo(28,50);g.lineTo(20,33);g.lineTo(35,32);g.closePath();g.fillStyle='#fff';g.strokeStyle=C.d;g.lineWidth=5;g.lineJoin='round';g.stroke();g.fill()}))})}
  g.restore()}
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
