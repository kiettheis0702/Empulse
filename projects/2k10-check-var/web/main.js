// Bản thử: thumb -> câu 1 -> cuộn sang câu 2. ?de=van|toan&d=<4 mốc giây từ lời đọc>. Vùng an toàn: x 72–890, y 306–1400.
const Q=new URLSearchParams(location.search),D=DE[Q.get('de')||'van'],[M0,M1]=(Q.get('d')||'3.4,3').split(',').map(Number);
const cv=document.getElementById('c');let g=cv.getContext('2d');const FPS=30,TAU=Math.PI*2;
const INK='#1E1A12',Y='#FFC20E',YL='#FFE58A',RED='#F0431E',GR='#22A94B',PAPER='#FFFFFF';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,k)=>a+(b-a)*k,eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eo=k=>1-Math.pow(1-k,3),lin=k=>k;
const back=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
let T=0;const K=(t0,d,e=eio)=>e(cl((T-t0)/d)),pop=(t0,d=.32)=>T<t0?0:back(cl((T-t0)/d));
// ---- mốc thời gian ----
const t={mo:.25};t.moE=t.mo+M0;t.cuon=t.moE+.12;t.q=t.cuon+.62;t.qE=t.q+M1;t.dem=t.qE+.25;t.dap=t.dem+3;t.c2=t.dap+1.5;t.q2=t.c2+.55;const END=t.q2+1.5,TOTAL=Math.round(END*FPS);
const SFX=[{t:.02,id:'pop-hand',g:.5},{t:.55,id:'but',g:.5},{t:t.cuon,id:'page-turn-crisp',g:.7},{t:t.q+.1,id:'but',g:.4},...[0,1,2].map(i=>({t:t.dem+i,id:'tick-single',g:1})),{t:t.dap,id:'confirm-bright',g:.8},{t:t.c2,id:'page-turn-crisp',g:.7},{t:t.q2,id:'but',g:.4}];
// ---- vẽ ----
const IMG={};const need=['tay.png','empire-logo.png','avatar.jpg','television_3d.png',D.tv+'.png',D.do+'.png',...D.cau.map(c=>c.hinh+'.png')];
const ready=Promise.all([...need.map(n=>new Promise((ok,er)=>{const i=IMG[n]=new Image();i.onload=ok;i.onerror=()=>er(Error('thiếu '+n));i.src='img/'+n})),document.fonts.load('80px Toon','Ắ')]).then(()=>{L1=but(D.cau[0],t.q+.12,Math.min(M1-.15,2.8));L2=but(D.cau[1],t.q2+.12,1.25);renderAt(0);return TOTAL});
const at=(x,y,s,r,f)=>{if(s<=0)return;g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);f();g.restore()};
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const im=(n,x,y,h)=>{const i=IMG[n],w=h*i.width/i.height;g.drawImage(i,x-w/2,y-h/2,w,h)};
const TF=z=>`${z}px Toon`,BF=(z,w=600)=>`${w} ${z}px Bahnschrift`;
// chữ vàng viền mực: đọc rõ trên nền trắng
const LS=z=>(z*.035).toFixed(1)+'px';
function vang(s,x,y,z,o={}){g.save();g.font=TF(z);g.letterSpacing=z<120?LS(z):'0px';g.textAlign=o.al||'left';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=o.w||z*.135;g.strokeStyle=INK;g.fillStyle=o.c||Y;g.strokeText(s,x,y+(o.sh==null?z*.045:o.sh));g.strokeText(s,x,y);g.fillText(s,x,y);g.restore()}
function chu(s,x,y,z,o={}){g.font=BF(z,o.b||600);g.textAlign=o.al||'left';g.textBaseline='middle';g.fillStyle=o.c||INK;g.fillText(s,x,y)}
// dòng câu hỏi có thể chứa {√81}; trả về bề rộng
function dong(s,x,y,z,ve=true){let w=0;g.save();g.letterSpacing=LS(z);for(const p of s.split(/(\{√[^}]*\})/)){if(!p)continue;g.font=TF(z);
  if(p[0]==='{'){const n=p.slice(2,-1),m=g.measureText(n).width,a=z*.42;if(ve){const X=x+w,pt=()=>{g.beginPath();g.moveTo(X+2,y-z*.3);g.lineTo(X+z*.12,y-z*.36);g.lineTo(X+z*.24,y);g.lineTo(X+z*.4,y-z*.8);g.lineTo(X+a+m+z*.08,y-z*.8);g.stroke()};
      g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=z*.25;pt();vang(n,X+a+z*.03,y,z);g.strokeStyle=Y;g.lineWidth=z*.085;pt()}w+=a+m+z*.1}
  else{if(ve)vang(p,x+w,y,z);w+=g.measureText(p).width}}g.restore();return w}
function gach(x,y,w,p){if(p<=0)return;g.save();g.lineCap='round';g.strokeStyle=RED;g.lineWidth=8;g.beginPath();const n=40;for(let i=0;i<=n*p;i++){const X=x+w*i/n,Yy=y+Math.sin(i*.55)*1.6-i*.06;i?g.lineTo(X,Yy):g.moveTo(X,Yy)}g.stroke();g.restore()}
function tay(x,y,r=0){const s=1.2;at(x,y,s,r,()=>{g.shadowColor='rgba(60,40,10,.28)';g.shadowBlur=34;g.shadowOffsetX=-10;g.shadowOffsetY=26;g.drawImage(IMG['tay.png'],-106,-154)})}
function vuongmien(x,y,w,r=0){at(x,y,1,r,()=>g.drawImage(IMG['empire-logo.png'],0,0,320,266,-w/2,-w*266/320,w,w*266/320))}

const X0=84,Z=62,LH=94,CAO=720,TOP=664; // mỗi câu cao CAO, câu 1 bắt đầu ở TOP của trang giấy
function tieude(y){ // khung tiêu đề kiểu video mẫu: viên trắng, bóng mực
  g.fillStyle=INK;rr(X0-4+9,y+11,796,118,59);g.fill();g.fillStyle='#fff';rr(X0-4,y,796,118,59);g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
  vang('CHECK VAR KIẾN THỨC 2K10',X0+394,y+83,63,{al:'center'});
  g.save();g.translate(X0+394,y+150);g.rotate(-.02);const w=D.mon.length*29+60;g.fillStyle=Y;rr(-w/2,-34,w,72,18);g.fill();g.lineWidth=6;g.stroke();g.font=TF(56);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=INK;g.fillText(D.mon,0,21);g.restore()}
const doan_=c=>c.h.map((s,i)=>({w:dong(s,0,0,Z,false),y:i*LH+22}));
// tiến độ gạch: đi hết dòng 1, nhấc bút, đi dòng 2
function but(c,t0,d){const L=doan_(c),tot=L.reduce((a,l)=>a+l.w,0),nh=.16,run=d-nh*(L.length-1);let a=t0;return L.map(l=>{const dd=run*l.w/tot,r={...l,t0:a,t1:a+dd};a+=dd+nh;return r})}
function cau(c,y,o){ // o: gach [đoạn], dem, dap
  c.h.forEach((s,i)=>dong(s,X0,y+i*LH,Z));
  if(o.g)for(const l of o.g)gach(X0+4,y+l.y,l.w-8,K(l.t0,l.t1-l.t0,lin));
  const dap=o.dap!=null&&T>=o.dap;
  c.a.forEach((s,i)=>{const yy=y+LH+92+i*96,ok=i===c.dung,mo=dap&&!ok?lp(1,.38,K(o.dap,.3)):1;g.save();g.globalAlpha*=mo;
    if(ok&&dap){g.font=BF(60,700);const w=g.measureText(s).width;g.fillStyle=Y;rr(X0+92,yy-40,(w+36)*K(o.dap+.08,.35,eo),78,14);g.fill()}
    g.beginPath();g.arc(X0+38,yy,33,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();chu('ABCD'[i],X0+38,yy+3,42,{al:'center',b:700});
    chu(s,X0+110,yy+3,60,{b:ok&&dap?700:600});g.restore()});
  if(dap){const yy=y+LH+92+c.dung*96,p=K(o.dap,.3,eo),P=[[X0+4,yy-6],[X0+34,yy+28],[X0+92,yy-50]];g.save();g.lineCap=g.lineJoin='round';
    for(const[cc,w]of[['#fff',30],[GR,19]]){g.strokeStyle=cc;g.lineWidth=w;g.beginPath();g.moveTo(...P[0]);const a=cl(p/.35),b=cl((p-.35)/.65);g.lineTo(lp(P[0][0],P[1][0],a),lp(P[0][1],P[1][1],a));if(b>0)g.lineTo(lp(P[1][0],P[2][0],b),lp(P[1][1],P[2][1],b));g.stroke()}g.restore()}
  // hình minh hoạ; khi đếm ngược thì nhường chỗ cho đồng hồ 3-2-1
  const cx=718,cy=y+LH+236,R=142,u=o.dem==null?-1:T-o.dem,on=u>=0&&u<3;
  const an=o.dem==null?1:T<o.dem?1-K(o.dem-.2,.2):T>=o.dap?pop(o.dap+.05):0;
  at(cx,cy,an<.06?0:an,Math.sin(T*2)*.02,()=>im(c.hinh+'.png',0,0,292));
  if(on){const n=Math.floor(u),f=u-n;at(cx,cy,pop(o.dem,.25),0,()=>{g.beginPath();g.arc(0,0,R,0,TAU);g.fillStyle='#fff';g.fill();g.lineWidth=34;g.strokeStyle=INK;g.stroke();g.lineWidth=22;g.strokeStyle='#EDE7D8';g.stroke();
      g.beginPath();g.arc(0,0,R,-Math.PI/2,-Math.PI/2+TAU*(1-u/3));g.strokeStyle=n===2?RED:Y;g.stroke();
      at(0,0,lp(1.35,1,eo(cl(f/.22))),0,()=>vang(String(3-n),0,66,196,{al:'center',w:24,c:n===2?'#FF6A3D':Y}))})}}
function thumb(oy,caption){ // trang bìa: nằm trọn trong vùng an toàn và cả khung 3:4 trên trang cá nhân
  g.save();g.translate(0,oy);const b=Math.sin(T*2.2)*5;
  g.save();g.beginPath();g.rect(0,0,1080,1920);g.clip();for(let i=0;i<18;i++){g.save();g.translate(481,700);g.rotate(i/18*TAU+T*.03);g.fillStyle='#FFF6D6';g.beginPath();g.moveTo(0,0);g.lineTo(-105,1500);g.lineTo(105,1500);g.fill();g.restore()}const q=g.createRadialGradient(481,700,100,481,700,1250);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.4,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,.1)');g.fillStyle=q;g.fillRect(0,0,1080,1920);const q2=g.createLinearGradient(0,1350,0,1900);q2.addColorStop(0,'rgba(255,255,255,0)');q2.addColorStop(1,'#fff');g.fillStyle=q2;g.fillRect(0,1350,1080,570);g.restore();
  vuongmien(481,392,104);
  at(481,0,1,0,()=>{vang('CHECK',-10,560,232,{al:'center',w:34,sh:14});vang('VAR',-150,762,232,{al:'center',w:34,sh:14});
    at(212,672+b,1,.05,()=>{im('television_3d.png',0,0,330);g.save();rr(-92,-64,151,114,10);g.clip();g.fillStyle='#3FB25A';g.fillRect(-140,-80,300,200);g.fillStyle='#4CC067';for(let i=0;i<3;i++)g.fillRect(-92+i*60,-80,30,200);im(D.tv+'.png',-17,-7,80);g.restore()});
    g.font=TF(112);g.textAlign='center';g.fillStyle=INK;g.textBaseline='alphabetic';g.fillText('KIẾN THỨC 2K10',0,930);
    at(0,1055,1,-.025,()=>{g.font=TF(142);const mw=g.measureText(D.mon).width+76;g.fillStyle=INK;rr(-mw/2+10,-92+12,mw,184,34);g.fill();g.fillStyle=Y;rr(-mw/2,-92,mw,184,34);g.fill();g.lineWidth=9;g.strokeStyle=INK;g.stroke();g.fillStyle=INK;g.font=TF(142);g.fillText(D.mon,0,50)});
    at(330,1160+b*.6,1,.12,()=>im(D.do+'.png',0,0,160))});
  if(caption>0){g.globalAlpha=caption;chu(D.mo[0],481,1272,46,{al:'center',b:600});chu(D.mo[1],481,1334,46,{al:'center',b:600})}
  g.restore()}
function cta(){g.fillStyle='#fff';g.fillRect(0,0,1080,1920);vuongmien(481,396,96);
  D.cta.forEach((s,i)=>vang(s,481,486+i*90,D.cta[0].length>20?59:84,{al:'center'}));
  g.fillStyle=INK;rr(X0+16+10,730+12,762,560,48);g.fill();g.fillStyle='#fff';rr(X0+16,730,762,560,48);g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();
  g.save();g.beginPath();g.arc(481,882,122,0,TAU);g.clip();g.drawImage(IMG['avatar.jpg'],359-3,760-3,250,250);g.restore();
  g.font=TF(66);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=INK;g.fillText('2K10 - Vừa học vừa chill',481,1084);chu('@2k10.vuahocvuachill',481,1122,40,{al:'center',c:'#7A7263',b:500});
  g.fillStyle=Y;rr(311,1162,340,96,26);g.fill();g.lineWidth=6;g.stroke();g.font=TF(66);g.fillStyle=INK;g.textBaseline='alphabetic';g.fillText('+ Follow',481,1233);
  chu(D.cmt,481,650,50,{al:'center',b:700});tay(620,1236)}
let L1,L2; // đo bề rộng chữ sau khi font đã nạp
function ngoi(L,oy,ra=true){ // vị trí đầu bút: bay vào -> gạch -> bay ra
  const V=[1180,oy+1150],n=L.length;let p;const A=l=>[X0+4,oy+l.y],B=l=>[X0+l.w-4,oy+l.y-2],m=(a,b,k)=>[lp(a[0],b[0],k),lp(a[1],b[1],k)];
  if(T<L[0].t0)p=m(V,A(L[0]),eo(cl((T-L[0].t0+.42)/.42)));
  else{for(let i=0;i<n;i++){const l=L[i];if(T<=l.t1){p=m(A(l),B(l),(T-l.t0)/(l.t1-l.t0));break}if(i<n-1&&T<L[i+1].t0){const k=(T-l.t1)/(L[i+1].t0-l.t1);p=m(B(l),A(L[i+1]),eio(k));p[1]-=Math.sin(k*Math.PI)*24;break}}
    if(!p){if(!ra)return B(L[n-1]);const k=cl((T-L[n-1].t1-.06)/.32);p=m(B(L[n-1]),V,k*k)}}return p}
function renderAt(x){T=x;const B=1920; // trang bìa cao 1920, đề nằm ngay bên dưới trên cùng một tờ giấy
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=PAPER;g.fillRect(0,0,1080,1920);
  const s1=K(t.cuon,.6),s2=K(t.c2,.6),sc=s1*B+s2*(CAO-140);const Yt=B-sc;
  if(s1<1)thumb(-sc,K(.2,.25));
  if(s1>0){tieude(Yt+392);if(s2<1)vuongmien(481,Yt+384,92);
    D.cau.forEach((c,i)=>{const y=Yt+TOP+8+i*CAO;if(y<2100&&y>-700)cau(c,y,i===0?{g:L1,dem:t.dem,dap:t.dap}:i===1?{g:L2}:{})})}
  if(s2>0){const q=g.createLinearGradient(0,300,0,430);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.75,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=s2;g.fillStyle=q;g.fillRect(0,0,1080,430);vuongmien(481,384,92);g.globalAlpha=1}
  // tay: gạch "môn" ở bìa, rồi gạch câu 1, câu 2
  if(T<t.cuon+.3){const u=cl((T-.12)/.4),w=cl((T-.55)/.5),k=cl((T-1.15)/.4);if(w>0){g.save();g.translate(481,1186-sc);gach(-262,0,524,w);g.restore()}
    if(k<1)tay(lp(lp(1180,222,eo(u)),lp(222,740,w),u<1?0:1)+k*k*460,lp(2100,1186,eo(u))-sc+k*k*900)}
  if(T>L1[0].t0-.45&&T<t.dem+.3){const p=ngoi(L1,Yt+TOP+8);tay(...p)}
  if(T>L2[0].t0-.42){const p=ngoi(L2,Yt+TOP+8+CAO,false);tay(...p)}}
function frame(f){renderAt(f/FPS);return cv.toDataURL('image/jpeg',.95)}
function anh(k){T=.1;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(0,0,1080,1920);if(k==='thumb'){thumb(0,1);T=1;g.save();g.translate(481,1186);gach(-262,0,524,1);g.restore()}else cta();return cv.toDataURL('image/png')}
if(!navigator.webdriver)ready.then(()=>{const a=performance.now();(function l(n){renderAt(((n-a)/1000)%END);requestAnimationFrame(l)})(a)});
