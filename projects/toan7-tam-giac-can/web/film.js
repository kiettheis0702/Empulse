const C=document.getElementById('c'),c=C.getContext('2d'),TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nm=w=>w.toLowerCase().replace(/[.,:!?]/g,''),A=(l,w,n=1)=>{for(const q of TL[l].words)if(nm(q.w)==w&&--n==0)return q.start;throw Error(l+' '+w)},S=l=>TL[l].start,Z=l=>TL[l].end;
const cl=x=>Math.max(0,Math.min(1,x)),sg=(t,a,d)=>cl((t-a)/d),eo=x=>1-(1-x)**3,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,bk=x=>x<=0?0:x>=1?1:1+2.4*(x-1)**3+1.4*(x-1)**2,mx=(a,b,k)=>a+(b-a)*k,m2=(a,b,k)=>[mx(a[0],b[0],k),mx(a[1],b[1],k)];
const pulse=(t,a,d=.5)=>{const k=(t-a)/d;return k<0||k>1?0:Math.sin(k*Math.PI)};
const D=!!window.TOI,[PAPER,MUC,CAM,CAM2,LAM,LAM2,XANH,XANH2,DO,MO,GIAY,THUOC]=D
 ?['#15161B','#F5F1E6','#FF9A5A','#99482A','#62CCFF','#1E6A90','#5FE6A0','#1F6A4A','#FF6464','#A9ADBA','#2A2C35','#FFC53D']
 :['#FFFDF7',INK,'#E8471C','#FFC4B0','#0B7CBD','#B4DDF5','#0F8A58','#BDEACF','#E03131','#56628A','#FFF3D6','#B97F00'],VANG='#FFC53D',DEN='#17181D';
const END=Z('L18')+1.1;
/* ---------- mốc ---------- */
const M={
 main:S('L03')-.35, veABC:S('L03'), can:A('L03','cân')-.05, trung:A('L03','gọi'), am:A('L04','hai'), q2:A('L04','vuông')-.45, q3:A('L04','tia')-.5,
 s1:S('L05')-.15, tach:A('L05','xét'), ab:S('L06')+.15, mb:S('L07'), chung:S('L08')+.1, gap:S('L09')+.15, khop:A('L09','bằng'), c1:A('L09','cạnh',1),c2:A('L09','cạnh',2),c3:A('L09','cạnh',3), mo:Z('L09')+.12,
 s2:S('L10')-.3, gm:A('L10','góc',1), gm2:A('L10','góc',2), kb:A('L11','kề')-.25, chin:A('L11','mỗi'), vg:S('L12'),
 s3:S('L13')-.3, ga:A('L13','góc',1), ga2:A('L13','góc',2), pg:S('L14'),
 s4:S('L15')-.3, gn:S('L16')-.2, tt:A('L16','trung'), cao:A('L16','cao'), pgi:A('L16','phân'), qt:A('L16','trung')+.5, s5:S('L18')-.3};
/* ---------- chữ ---------- */
const F=(z,w=700,f='Mont')=>{c.font=`${w} ${z}px ${f}`};
function tok(s){return s.split(/(\^[A-Z]+\^|△|⊥|⇒)/).filter(x=>x!=='')}
function rich(s,x,y,z,col,w=700,dry){let X=x;c.textBaseline='alphabetic';c.textAlign='left';F(z,w);c.fillStyle=c.strokeStyle=col;c.lineJoin=c.lineCap='round';
 for(const k of tok(s)){const L=z*.085;
  if(k=='△'){if(!dry){c.lineWidth=L;c.beginPath();c.moveTo(X+z*.36,y-z*.68);c.lineTo(X+z*.68,y-z*.04);c.lineTo(X+z*.04,y-z*.04);c.closePath();c.stroke()}X+=z*.78}
  else if(k=='⊥'){if(!dry){c.lineWidth=L;c.beginPath();c.moveTo(X+z*.04,y-z*.03);c.lineTo(X+z*.66,y-z*.03);c.moveTo(X+z*.35,y-z*.03);c.lineTo(X+z*.35,y-z*.7);c.stroke()}X+=z*.7}
  else if(k=='⇒'){if(!dry){c.lineWidth=L;c.beginPath();c.moveTo(X+z*.02,y-z*.46);c.lineTo(X+z*.56,y-z*.46);c.moveTo(X+z*.02,y-z*.24);c.lineTo(X+z*.56,y-z*.24);c.moveTo(X+z*.46,y-z*.64);c.lineTo(X+z*.76,y-z*.35);c.lineTo(X+z*.46,y-z*.06);c.stroke()}X+=z*.82}
  else if(k[0]=='^'){const u=k.slice(1,-1),W=c.measureText(u).width;if(!dry){c.fillText(u,X,y);c.lineWidth=z*.07;c.beginPath();c.moveTo(X+z*.04,y-z*.8);c.quadraticCurveTo(X+W*.3,y-z*.86,X+W/2,y-z*1.0);c.quadraticCurveTo(X+W*.7,y-z*.86,X+W-z*.04,y-z*.8);c.stroke()}X+=W}
  else{if(!dry)c.fillText(k,X,y);X+=c.measureText(k).width}}
 return X-x}
const wid=(s,z,w)=>rich(s,0,0,z,'#000',w,true);
const HIT=[];
// một dòng bài làm: hiện dần như đang viết
function row(t,t0,y,s,o={}){if(t<t0)return;const z0=o.z||41,mxw=Math.min(o.max||552,o.wide?700:552),x=o.x||84;let z=z0,why=o.why?'('+o.why+')':'';const zz=()=>wid(s,z,o.w||700)+(why?wid(why,z*.74,600)+16:0)+(o.ok?z*1.35:0);while(zz()>mxw)z-=1;
 const W=zz(),w1=wid(s,z,o.w||700),k=io(sg(t,t0,o.d||.5)),kw=io(sg(t,o.tw||t0+.35,.4));
 c.save();c.beginPath();c.rect(x-6,y-z*1.15,(w1+14)*k,z*1.6);c.clip();rich(s,x,y,z,o.col||MUC,o.w||700);c.restore();
 if(why&&kw>0){c.save();c.globalAlpha*=kw;rich(why,x+w1+16-10*(1-kw),y,z*.74,MO,600);c.restore()}
 if(o.ok)tick(x+W-z*.5,y-z*.36,z*.5,bk(sg(t,o.ok,.35)));
 HIT.push([x,y-z,x+W,y+z*.3,s])}
function tick(x,y,r,k){if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=XANH;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle=D?DEN:'#fff';c.lineWidth=r*.26;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-r*.45,0);c.lineTo(-r*.1,r*.36);c.lineTo(r*.48,-r*.36);c.stroke();c.restore()}
function badge(t,t0,y,n,s,o={}){if(t<t0)return;const k=bk(sg(t,t0,.4));c.save();c.translate(108,y-15);c.scale(k,k);c.fillStyle=D?VANG:MUC;c.beginPath();c.arc(0,0,29,0,7);c.fill();c.fillStyle=D?DEN:'#fff';c.textAlign='center';c.textBaseline='alphabetic';F(38,800,'Phudu');c.fillText(n,0,14);c.restore();row(t,t0+.12,y,s,{x:154,z:o.z||42,w:800,wide:1,...o,max:552})}
function big(s,x,y,z,col,al='center',mxw=812,f='Phudu',w=800){F(z,w,f);while(c.measureText(s).width>mxw){z-=1;F(z,w,f)}c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y);const W=c.measureText(s).width;HIT.push([al=='center'?x-W/2:x,y-z*.8,al=='center'?x+W/2:x+W,y+z*.2,s]);return W}
/* ---------- nền: trang vở ô ly dựng trên mặt bàn ---------- */
const BG=document.createElement('canvas');BG.width=1080;BG.height=1920;(()=>{const g=BG.getContext('2d');if(D){nenToi(g);return}g.fillStyle=PAPER;g.fillRect(0,0,1080,1920);
 for(let i=0,x=13;x<1080;x+=18,i++){g.fillStyle=i%4?'#EAF2F8':'#CADFEE';g.fillRect(x,0,i%4?1:2,1360)}for(let i=0,y=4;y<1360;y+=18,i++){g.fillStyle=i%4?'#EAF2F8':'#CADFEE';g.fillRect(0,y,1080,i%4?1:2)}
 g.fillStyle='#F4A3A3';g.fillRect(40,0,3,1360);
 const gr=g.createLinearGradient(0,1300,0,1356);gr.addColorStop(0,'rgba(27,42,91,0)');gr.addColorStop(1,'rgba(27,42,91,.10)');g.fillStyle=gr;g.fillRect(0,1300,1080,56);
 g.fillStyle='#FFCB52';g.fillRect(0,1356,1080,564);g.fillStyle='#F2B230';g.fillRect(0,1356,1080,10);
 g.strokeStyle='rgba(214,146,20,.35)';g.lineWidth=4;g.lineCap='round';[[60,1450,340],[480,1505,300],[820,1440,210],[120,1690,260],[560,1800,420],[40,1860,200]].forEach(([x,y,w])=>{g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y+8,x+w,y);g.stroke()});
 // đồ dùng trên bàn
 g.lineJoin='round';g.strokeStyle=MUC;g.lineWidth=6;
 g.save();g.translate(300,1600);g.rotate(-.12);g.fillStyle='rgba(27,42,91,.14)';g.fillRect(-222,18,470,40);g.fillStyle='#3FA7E0';g.fillRect(-220,-22,350,44);g.strokeRect(-220,-22,350,44);g.fillStyle='#fff';g.globalAlpha=.35;g.fillRect(-216,-14,342,10);g.globalAlpha=1;g.fillStyle='#FFE2B8';g.beginPath();g.moveTo(130,-22);g.lineTo(212,0);g.lineTo(130,22);g.closePath();g.fill();g.stroke();g.fillStyle=MUC;g.beginPath();g.moveTo(186,-7);g.lineTo(212,0);g.lineTo(186,7);g.fill();g.fillStyle='#FF9C86';g.fillRect(-262,-22,42,44);g.strokeRect(-262,-22,42,44);g.restore();
 g.save();g.translate(790,1660);g.rotate(.16);g.fillStyle='rgba(27,42,91,.14)';g.beginPath();g.moveTo(-150,130);g.lineTo(190,130);g.lineTo(-150,-90);g.fill();g.fillStyle='#CFF3E0';g.beginPath();g.moveTo(-170,110);g.lineTo(170,110);g.lineTo(-170,-130);g.closePath();g.moveTo(-122,66);g.lineTo(-122,-38);g.lineTo(26,66);g.closePath();g.fill('evenodd');g.stroke();g.lineWidth=3;for(let i=0;i<15;i++){g.beginPath();g.moveTo(-150+i*18,110);g.lineTo(-150+i*18,i%5?98:90);g.stroke()}g.restore();
})();
function nenToi(g){g.fillStyle=PAPER;g.fillRect(0,0,1080,1920);
 let q=g.createRadialGradient(481,640,60,481,640,900);q.addColorStop(0,'#2B2D37');q.addColorStop(.55,'#1B1C23');q.addColorStop(1,'#121317');g.fillStyle=q;g.fillRect(0,0,1080,1360);
 for(let x=13;x<1080;x+=72){g.fillStyle='rgba(245,241,230,.045)';g.fillRect(x,0,2,1356)}for(let y=4;y<1356;y+=72){g.fillStyle='rgba(245,241,230,.045)';g.fillRect(0,y,1080,2)}
 q=g.createLinearGradient(0,1356,0,1920);q.addColorStop(0,'#24252D');q.addColorStop(1,'#15161B');g.fillStyle=q;g.fillRect(0,1356,1080,564);g.fillStyle='#4A4C58';g.fillRect(0,1354,1080,4);
 g.lineJoin=g.lineCap='round';g.strokeStyle='#4A4C58';g.lineWidth=5;
 g.save();g.translate(300,1600);g.rotate(-.12);g.strokeRect(-220,-22,350,44);g.strokeRect(-262,-22,42,44);g.beginPath();g.moveTo(130,-22);g.lineTo(212,0);g.lineTo(130,22);g.moveTo(-220,-7);g.lineTo(130,-7);g.stroke();g.restore();
 g.save();g.translate(790,1660);g.rotate(.16);g.beginPath();g.moveTo(-170,110);g.lineTo(170,110);g.lineTo(-170,-130);g.closePath();g.moveTo(-122,66);g.lineTo(-122,-38);g.lineTo(26,66);g.closePath();g.stroke();g.lineWidth=3;for(let i=0;i<15;i++){g.beginPath();g.moveTo(-150+i*18,110);g.lineTo(-150+i*18,i%5?98:90);g.stroke()}g.restore()}
/* ---------- hình tam giác giấy ---------- */
const PI_={A:[322,622],h:330,w:188},PM={A:[481,384],h:452,w:262};
function pose(t){const k=io(sg(t,M.main,.7))*(1-io(sg(t,M.s5,.7)));return{ax:mx(PI_.A[0],PM.A[0],k),ay:mx(PI_.A[1],PM.A[1],k),h:mx(PI_.h,PM.h,k),w:mx(PI_.w,PM.w,k),k}}
let GL=0;const line=(a,b,w,col,k=1)=>{if(k<=0)return;if(GL){c.shadowColor=col;c.shadowBlur=34}c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...m2(a,b,k));c.stroke()};
function ticks(a,b,n,k,col=MUC){if(k<=0)return;const m=m2(a,b,.5),g=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(...m);c.rotate(g);c.scale(k,k);c.strokeStyle='#fff';c.lineCap='round';for(const [w,col2] of[[15,PAPER],[7,col]]){c.strokeStyle=col2;c.lineWidth=w;for(let i=0;i<n;i++){const X=(i-(n-1)/2)*15;c.beginPath();c.moveTo(X,-17);c.lineTo(X,17);c.stroke()}}c.restore()}
function wedge(p,r,a0,a1,k,col,n=1){if(k<=0)return;const b=a0+(a1-a0)*k;c.fillStyle=col+'55';c.beginPath();c.moveTo(...p);c.arc(p[0],p[1],r,Math.min(a0,b),Math.max(a0,b));c.closePath();c.fill();c.strokeStyle=col;c.lineWidth=7;c.lineCap='butt';for(let i=0;i<n;i++){c.beginPath();c.arc(p[0],p[1],r-i*13,Math.min(a0,b),Math.max(a0,b));c.stroke()}}
function lab(s,x,y,k,col=MUC){if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);F(50,800);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=PAPER;c.lineWidth=12;c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
const dot=(p,r,col=MUC)=>{if(r>0){c.fillStyle=col;c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill()}};
function tri(t){const P=pose(t),K=P.k,ax=P.ax,top=P.ay,bot=top+P.h,w=P.w,inPi=t<M.main+.35||t>M.s5+.35;
 // góc gấp: 0 = mở phẳng, PI = úp hẳn sang nửa phải
 let th=0,gap=0;
 if(t<M.main+.4){const u=t%4.4;th=Math.PI*(io(sg(u,.9,.9))-io(sg(u,2.7,.9)));th*=1-io(sg(t,M.main-.5,.5))}
 else if(t>M.s5+.5){const u=t-M.s5-.7;th=Math.PI*(io(sg(u,.5,.9))-io(sg(u,2.6,.9)))}
 else{th=Math.PI*(io(sg(t,M.gap,Math.max(.6,M.khop-M.gap)))-io(sg(t,M.mo,.75)));gap=46*(bk(sg(t,M.tach,.5))-io(sg(t,M.gap-.1,.4)))}
 const flat=th<.02,xl=ax-gap,xr=ax+gap,cs=Math.cos(th),lift=Math.sin(th)*w*.34;
 const Al=[xl,top],Ml=[xl,bot],B=[xl-w*cs,bot-lift*.55],Ar=[xr,top],Mr=[xr,bot],Cc=[xr+w,bot];
 const dt=inPi?1:sg(t,M.am,.4),prov=t>M.khop&&t<M.s5+.3?sg(t,M.mo+.2,.5):0;
 const mau=(a,b)=>prov>0?mixc(a,b,prov):a;const FL=mau(CAM2,XANH2),FR=mau(LAM2,XANH2);
 const paint=!inPi&&t<M.am+.4?dt:1,wh=GIAY,lien=flat&&gap<.5;if(lien){c.save();c.shadowColor=(D?'rgba(0,0,0,.55)':'rgba(27,42,91,.22)');c.shadowBlur=16;c.shadowOffsetY=9;c.fillStyle='#fff';c.beginPath();c.moveTo(ax,top);c.lineTo(ax+w,bot);c.lineTo(ax-w,bot);c.fill();c.restore()}
 const veHalf=(p,f,back)=>{c.beginPath();c.moveTo(...p[0]);c.lineTo(...p[1]);c.lineTo(...p[2]);c.closePath();c.save();if(!lien){c.shadowColor=(D?'rgba(0,0,0,.55)':'rgba(27,42,91,.22)');c.shadowBlur=16;c.shadowOffsetY=9}c.fillStyle=f;c.fill();if(lien&&paint<.05){c.strokeStyle=f;c.lineWidth=3;c.stroke()}c.restore();if(back){c.fillStyle=`rgba(180,60,20,${.18*Math.abs(Math.sin(th))+.1})`;c.fill()}};
 const cr=!inPi?io(sg(t,M.main+.2,.4)):1; // sang phần đề bài: hai nửa về cùng một màu giấy trắng rồi mới có AM
 veHalf([Ar,Mr,Cc],mixc(wh,FR,inPi?1:paint));const over=th>Math.PI/2;
 const edge=(a,b,wd=6,col=MUC)=>line(a,b,wd,col);
 edge(Ar,Cc);edge(Mr,Cc);if(dt>0)edge(Ar,Mr);
 veHalf([Al,Ml,B],mixc(wh,FL,inPi?1:paint),over);
 edge(Al,B);edge(Ml,B);if(dt>0){if(inPi)edge(Al,Ml);else line(Al,Ml,6,MUC,io(sg(t,M.am,.45)))}
 if(inPi){if(Math.abs(cs)<.98||th>3){}return{P,ax,top,bot,w}}
 /* tô sáng cạnh theo lời */
 const hi=(t0,t1,f)=>{const k=eo(sg(t,t0,.45)),o=1-sg(t,t1,.3);if(k>0&&o>0){c.save();c.globalAlpha=o;if(D){c.shadowColor='#fff';c.shadowBlur=0;GL=1}f(k);GL=0;c.restore()}};
 const HW=17;
 hi(M.can-.02,M.trung-.15,k=>{line(Al,B,HW,CAM,k);line(Ar,Cc,HW,CAM,k)});
 hi(M.trung+.45,Z('L03')+.15,k=>{line(Ml,B,HW,LAM,k);line(Mr,Cc,HW,LAM,k)});
 hi(M.am,M.q2-.1,k=>{});
 hi(M.ab,M.mb-.1,k=>{line(Al,B,HW,CAM,k);line(Ar,Cc,HW,CAM,k)});
 hi(M.mb,M.chung-.1,k=>{line(Ml,B,HW,CAM,k);line(Mr,Cc,HW,CAM,k)});
 hi(M.chung,M.gap+.1,k=>{line(Al,Ml,HW,CAM,k);line(Ar,Mr,HW,CAM,k)});
 hi(M.c1,M.mo+.5,k=>line(Ar,Cc,HW,XANH,k));hi(M.c2,M.mo+.5,k=>line(Mr,Cc,HW,XANH,k));hi(M.c3,M.mo+.5,k=>line(Ar,Mr,HW,XANH,k));
 const Ang=Math.atan2(w,P.h),dn=Math.PI/2,MM=[ax,bot],AA=[ax,top];
 if(flat||t>M.mo+.6){
  // câu hỏi trong đề bài
  if(t<M.s1){const q=(x,y,k)=>{if(k>0){c.save();c.translate(x,y);c.scale(k,k);dot([0,0],27,DO);F(40,800);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,2);c.restore()}};
   const o=1;q(ax+44,bot-44,bk(sg(t,M.q2+.1,.35))*(t<M.q3?1:.0001));q(ax,top+118,bk(sg(t,M.q3+.1,.35)))}
  // góc tại M
  const kM=t<M.s3-.05?1:t>M.cao-.1?1:0,r=78;
  if(t>M.gm&&t<M.chin+.25){wedge(MM,r,-dn,-Math.PI,io(sg(t,M.gm,.45)),CAM);wedge(MM,r,-dn,0,io(sg(t,M.gm2,.45)),LAM)}
  if(t>M.kb&&t<M.vg+.2){ // thước đo độ úp lên góc bẹt
   const k=io(sg(t,M.kb,.5)),o=1-sg(t,M.chin+.05,.3),R=196;c.save();c.globalAlpha=k*o;c.translate(ax,bot+30*(1-k));c.fillStyle='rgba(255,197,61,.30)';c.strokeStyle=THUOC;c.lineWidth=5;c.beginPath();c.arc(0,0,R,Math.PI,0);c.closePath();c.fill();c.stroke();
   for(let i=0;i<=18;i++){const a=Math.PI+i*Math.PI/18,l=i%9==0?34:i%3==0?24:14;c.lineWidth=i%9==0?6:3;c.beginPath();c.moveTo(Math.cos(a)*(R-3),Math.sin(a)*(R-3));c.lineTo(Math.cos(a)*(R-l),Math.sin(a)*(R-l));c.stroke()}
   const s=io(sg(t,M.kb+.25,.8));c.strokeStyle=DO;c.lineWidth=9;c.beginPath();c.arc(0,0,R-46,Math.PI,Math.PI+Math.PI*s);c.stroke();c.restore();
   if(s>.2)lab(Math.round(180*s)+'°',ax+92,bot-108,1-sg(t,M.chin,.25),DO)}
  const sq=Math.max(t<M.gn?bk(sg(t,M.chin+.35,.35)):0,bk(sg(t,M.cao,.35)));if(sq>0&&(t<M.s3||t>=M.s4)){const z=44*sq,cc=t>M.vg?XANH:DO;c.fillStyle=cc+'40';c.strokeStyle=cc;c.lineWidth=7;c.lineJoin='miter';for(const u of t<M.gn?[-1,1]:[1]){c.beginPath();c.rect(ax,bot-z,u*z,z);c.fill();c.stroke()}if(t>M.chin&&t<M.s3){lab('90°',ax-92,bot-84,sq,cc);lab('90°',ax+96,bot-84,sq,cc)}}
  hi(M.vg,M.s3,k=>{line(AA,MM,HW,XANH,k);line([ax-w,bot],[ax+w,bot],HW,XANH,k)});
  // góc tại A
  const g1=Math.max(t<M.gn?io(sg(t,M.ga,.45)):0,io(sg(t,M.pgi,.4))),g2=Math.max(t<M.gn?io(sg(t,M.ga2,.45)):0,io(sg(t,M.pgi,.4)));
  if(g1>0){const f=t>M.pg;wedge(AA,118,dn+Ang,dn,g1,f?XANH:CAM,2);wedge(AA,118,dn-Ang,dn,g2,f?XANH:LAM,2)}
  hi(M.pg,M.s4,k=>line(AA,[ax,bot],HW,XANH,k));
  hi(M.tt,M.s5,k=>line(AA,MM,HW,XANH,k));
 }
 const vis=1-sg(Math.sin(th),.05,.3);
 const tk=bk(sg(t,M.can+.25,.35)),tm=bk(sg(t,M.trung+.7,.35));
 if(vis>0&&th<1){ticks(Al,B,1,tk*(1+.5*pulse(t,M.ab+.1)));ticks(Ar,Cc,1,tk*(1+.5*pulse(t,M.ab+.1)));ticks(Ml,B,2,tm*(1+.5*pulse(t,M.mb+.1)));ticks(Mr,Cc,2,tm*(1+.5*pulse(t,M.mb+.1)))}
 // điểm + tên
 const kA=bk(sg(t,A('L03','a',1),.3)),kB=bk(sg(t,A('L03','bê',1),.3)),kC=bk(sg(t,A('L03','xê',1),.3)),kMm=sg(t,M.trung+.1,.45),dy=(1-eo(kMm))*-150;
 [Al,Ar].forEach(p=>dot(p,9));dot(B,9);dot(Cc,9);if(kMm>0){const j=[0,dy+Math.abs(Math.sin(kMm*9))*-14*(1-kMm)];dot([Ml[0],Ml[1]+j[1]],11,DO);if(gap>2)dot([Mr[0],Mr[1]],11,DO)}
 if(gap>12){lab('A',Al[0]-6,top-42,1);lab('A',Ar[0]+6,top-42,1);lab('M',Ml[0]-4,bot+46,1);lab('M',Mr[0]+4,bot+46,1)}else{lab('A',ax,top-42,kA);lab('M',ax,bot+46,bk(kMm))}
 if(th<1.2)lab('B',B[0]-36,B[1]+30,kB);else lab('B',Cc[0]+38,bot-30,sg(th,1.9,.6));lab('C',Cc[0]+36,bot+30,kC);
 // khớp nhau
 const kk=bk(sg(t,M.khop+.05,.35))*(1-sg(t,M.mo,.25));if(kk>0){c.save();c.translate(236,560);c.rotate(-.12);c.scale(kk,kk);big('KHÍT!',0,0,118,XANH,'center',300);c.restore()}
}
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));function mixc(a,b,k){if(a[0]!='#')return b;const A_=hx(a),B_=hx(b);return'#'+A_.map((v,i)=>Math.round(mx(v,B_[i],k)).toString(16).padStart(2,'0')).join('')}
/* ---------- lời trong bong bóng ---------- */
const at=(l,w,n)=>A(l,w,n)-.06;
const BB=[[-1,'Bài này|kinh điển lắm!'],[at('L01','học'),'Lớp 7 nào|cũng phải biết'],[S('L02')-.06,'Xem hết|cùng thầy Văn'],[at('L02','để'),'để nắm chắc|tam giác cân!'],[M.main-.1,null],
 [M.s5+.35,'Lưu video|lại nhé!'],[at('L18','để'),'Còn nhiều|dạng toán hay|đang chờ!'],[END+9,null]];
function bubble(t){let i=-1;BB.forEach((b,j)=>{if(t>=b[0])i=j});if(i<0||!BB[i][1])return;const [t0,s]=BB[i],L=s.split('|'),k=bk(sg(t,t0,.28)+(t<.3?1:0)),z=48,lh=60,H=L.length*lh+56;F(z,800);const W=Math.max(...L.map(l=>c.measureText(l).width))+72,x=314,y=1212;
 c.save();c.translate(x+W/2,y);c.scale(mx(.86,1,k),mx(.86,1,k));c.translate(-x-W/2,-y);c.globalAlpha=cl(k*1.5);const l=x-W/2,r=x+W/2;c.beginPath();c.roundRect(l,y-H/2,W,H,34);c.fillStyle=D?'#F5F1E6':'#fff';c.strokeStyle=D?'#F5F1E6':MUC;c.lineWidth=6;c.lineJoin='round';c.fill();c.stroke();
 c.beginPath();c.moveTo(r-6,y-26);c.lineTo(r+50,y-52);c.lineTo(r-6,y+14);c.fill();c.beginPath();c.moveTo(r,y-28);c.lineTo(r+50,y-52);c.lineTo(r,y+14);c.stroke();
 c.fillStyle=D?DEN:MUC;c.textAlign='center';c.textBaseline='middle';F(z,800);L.forEach((q,j)=>c.fillText(q,x,y+(j-(L.length-1)/2)*lh+3));c.restore();HIT.push([l,y-H/2,r+50,y+H/2,s])}
/* ---------- bài làm ---------- */
const Y=[976,1050,1116,1182,1248,1318];
function block(t,a,b,f){const o=sg(t,b-.16,.2);if(t<a||o>=1)return;c.save();c.globalAlpha=1-o;c.translate(-40*io(o),0);f();c.restore()}
function proof(t){
 block(t,M.main+.3,M.s1,()=>{row(t,A('L03','tam')-.1,Y[0],'△ABC cân tại A',{z:46,w:800,max:560});row(t,M.trung,Y[1],'M là trung điểm của BC',{z:46,max:570});
  row(t,S('L04')-.1,Y[2]+12,'Chứng minh:',{col:DO,w:800,z:42});row(t,M.am,Y[3]+12,'1.  △ABM = △ACM',{z:44});row(t,M.q2,Y[4]+12,'2.  AM ⊥ BC',{z:44});row(t,M.q3,Y[5]+8,'3.  AM là phân giác ^BAC^',{z:44})});
 block(t,M.s1,M.s2,()=>{badge(t,M.s1+.2,Y[0],'1','Chứng minh △ABM = △ACM',{max:560});row(t,M.tach,Y[1],'Xét △ABM và △ACM:');row(t,M.ab,Y[2],'AB = AC',{why:'△ABC cân tại A',tw:A('L06','vì')});row(t,M.mb,Y[3],'MB = MC',{why:'M là trung điểm',tw:A('L07','vì')});row(t,M.chung,Y[4],'AM là cạnh chung');row(t,A('L09','tam'),Y[5],'⇒ △ABM = △ACM',{col:XANH,w:800,why:'c.c.c',tw:M.c1,d:.8,ok:M.c3+.35})});
 block(t,M.s2,M.s3,()=>{badge(t,M.s2+.1,Y[0],'2','Chứng minh AM ⊥ BC',{max:520});row(t,S('L10'),Y[1],'△ABM = △ACM',{why:'câu 1'});row(t,M.gm,Y[2],'⇒ ^AMB^ = ^AMC^',{why:'góc tương ứng',tw:M.gm2,d:1});row(t,M.kb,Y[3],'^AMB^ + ^AMC^ = 180°',{why:'kề bù'});row(t,M.chin,Y[4],'⇒ ^AMB^ = ^AMC^ = 90°',{d:.9});row(t,M.vg,Y[5],'⇒ AM ⊥ BC',{col:XANH,w:800,ok:Z('L12')-.1})});
 block(t,M.s3,M.s4,()=>{badge(t,M.s3+.1,Y[0],'3','AM là tia phân giác của ^BAC^',{max:540});row(t,A('L13','hai')-.1,Y[1]+10,'△ABM = △ACM',{why:'câu 1'});row(t,M.ga,Y[2]+20,'⇒ ^BAM^ = ^MAC^',{why:'góc tương ứng',tw:M.ga2,d:1});row(t,M.pg,Y[3]+34,'⇒ AM là tia phân giác',{col:XANH,w:800,z:44});row(t,A('L14','của'),Y[4]+34,'của ^BAC^',{x:122,col:XANH,w:800,z:44,ok:Z('L14')-.1})});
 block(t,M.s4,M.gn,()=>{const k=bk(sg(t,M.s4+.2,.4));c.save();c.translate(84,Y[0]+20);c.scale(k,k);big('XONG CẢ BA CÂU!',0,0,82,MUC,'left',566);c.restore();['△ABM = △ACM','AM ⊥ BC','AM là phân giác ^BAC^'].forEach((s,i)=>row(t,M.s4+.45+i*.22,Y[2]+18+i*76,s,{z:46,w:800,ok:M.s4+.8+i*.25,max:570}))});
 block(t,M.gn,M.s5,()=>{const k=bk(sg(t,M.gn+.2,.4));c.save();c.translate(84,Y[0]+16);c.scale(k,k);big('GHI NHỚ',0,0,92,DO,'left',566);c.restore();
  [[Y[2]+8,'trung tuyến',36],[Y[4]+4,'đường cao',46],[Y[5]+2,'đường phân giác',46]].forEach(([y,s,z],i)=>{const k=io(sg(t,[M.tt+.5,M.cao+.45,M.pgi+.6][i],.4));if(k>0){const w=wid(s,z*.985,800)*k;c.fillStyle=`rgba(255,197,61,${D?.26:.75})`;c.beginPath();c.roundRect(76,y-z*.86,w+14,z*1.14,8);c.fill()}});
  row(t,A('L16','trong')-.05,Y[1]+14,'Trong tam giác cân, đường',{z:40});row(t,M.tt,Y[2]+8,'trung tuyến ứng với cạnh đáy',{z:36,w:800});row(t,A('L16','đồng')-.05,Y[3]+2,'đồng thời là:',{z:40});row(t,M.cao,Y[4]+4,'đường cao',{x:84,z:46,w:800,col:XANH});row(t,M.pgi,Y[5]+2,'đường phân giác',{x:84,z:46,w:800,col:XANH})});
}
/* vương miện Empire (chỉ phần vương miện của logo.png, theo ý người dùng 26/12) */
const CR=new Image();CR.src='logo.png';const VMR=CR.decode();function vm(x,y,w,a=1,im=CR){if(a<=0||w<=1)return;c.save();c.globalAlpha*=a;c.imageSmoothingQuality='high';c.drawImage(im,0,0,294,246,x-w/2,y,w,w*.837);c.restore();const m=c.getTransform();if(a>.5)HIT.push([m.a*(x-w/2)+m.e,m.d*y+m.f,m.a*(x+w/2)+m.e,m.d*(y+w*.837)+m.f,'vương miện'])}
function vuong(t){const k=pose(t).k;vm(mx(481,842,k),mx(306,316,k),mx(102,92,k))}
/* ---------- tiêu đề đầu, cuối ---------- */
function title(t){c.save();c.translate(0,60);title0(t);c.restore()}
function title0(t){const o=io(sg(t,M.main-.15,.4));if(o<1){c.save();c.globalAlpha=1-o;c.translate(0,-60*o);big('BÀI HÌNH KINH ĐIỂN',481,424,120,MUC);big('LỚP 7 NÀO CŨNG PHẢI BIẾT',481,512,80,CAM);c.restore()}
 const k=bk(sg(t,at('L18','theo'),.45)),k0=bk(sg(t,M.s5+.45,.4));
 if(k0>0){c.save();c.translate(481,400);c.scale(k0,k0);c.translate(-481,-400);big(t<at('L18','theo')?'LƯU LẠI ĐỂ ÔN THI':'THEO DÕI',481,432,100,MUC);c.restore();if(k>0){c.save();c.translate(481,500);c.scale(k,k);big('THẦY VĂN ALLANCIA',0,28,104,CAM);c.restore()}}}
/* ---------- thầy ---------- */
const PT=[[M.main,()=>[481,600]],[M.can,()=>[350,610]],[M.trung,()=>[481,836]],[M.q2,()=>[520,790]],[M.q3,()=>[481,460]],[M.tach,()=>[430,640]],[M.ab,()=>[330,610]],[M.mb,()=>[400,836]],[M.chung,()=>[481,610]],[M.gap,()=>[600,680]],[M.gm,()=>[440,800]],[M.gm2,()=>[530,800]],[M.kb,()=>[481,700]],[M.vg,()=>[481,836]],[M.ga,()=>[455,480]],[M.ga2,()=>[510,480]],[M.pg,()=>[481,600]],[M.tt,()=>[481,600]],[M.cao,()=>[500,810]],[M.pgi,()=>[481,480]]];
const mk=()=>{const k=document.createElement('canvas');k.width=1080;k.height=1920;return k.getContext('2d')},T1=mk(),T2=mk();
function thayAt(t){const big_=1-pose(t).k,x=mx(784,738,big_),s=mx(.87,1.42,big_),y=1398;
 let i=-1;PT.forEach((p,j)=>{if(t>=p[0]-.12)i=j});let L,R=[70,-118],st=null,look=[0,0],mood='vui',hop=0,thumb=0,tilt=Math.sin(t*1.3)*.022;
 const cur=PT[Math.max(0,i)][1](),pr=PT[Math.max(0,i-1)][1](),pk=io(sg(t,PT[Math.max(0,i)][0]-.12,.35)),tg=m2(pr,cur,pk);
 if(big_<.5&&!(t>M.s4&&t<M.gn)){const S0=[x-46*s,y-182*s],a0=Math.atan2(tg[1]-S0[1],tg[0]-S0[0]),a=-2.13+.17*Math.max(-1,Math.min(1,(a0+2.2)/.35));L=[-46+Math.cos(a)*92,-182+Math.sin(a)*92];st=a;look=[Math.cos(a),Math.sin(a)]}
 else if(t<M.main+.4){const w=Math.sin(t*9)*(t<1.6?1:0);const p=io(sg(t,1.5,.4));L=m2([-104+w*12,-262+Math.abs(w)*6],[-110,-246],p);look=[-.5*p,-.1];}
 else if(t>M.s4&&t<M.gn){L=[-100,-300];R=[100,-300];mood='cuoi';hop=Math.abs(Math.sin((t-M.s4)*6.2))*34*(1-sg(t,M.gn-.8,.5))}
 else{const w=Math.sin(t*7);L=[-108,-242+w*8];R=[92,-196];thumb=1;look=[-.4,0];if(t>Z('L18')-.3)mood='cuoi'}
 if(t>M.khop&&t<M.mo+.4||t>M.vg+.4&&t<M.s3||t>M.pg+.6&&t<M.s4){mood='cuoi';hop=Math.max(hop,20*pulse(t,t>M.pg?Z('L14')-.1:t>M.vg?Z('L12')-.1:M.c3,.45))}
 if(t>M.q2&&t<M.s1){mood='nghi'}
 // miệng theo từng từ
 let talk=0;for(const l of TIMING.lines)if(t>=l.start&&t<=l.end)for(const w of l.words)if(t>=w.start-.02&&t<=w.end){const u=(t-w.start)/(Math.max(.09,w.end-w.start));talk=Math.sin(cl(u)*Math.PI)*(.65+.35*Math.abs(Math.sin(w.start*37)))}
 const b=t%3.3,blink=b>3.1?Math.sin((b-3.1)/.2*Math.PI):0;
 const o={L,R,stick:st,look,mood,hop,thumb,tilt,talk,blink,t,tren:t>M.gn,hi:t<M.main?1-io(sg(t,M.main-.3,.25)):0,tim:Math.max(t<M.gn?bk(sg(t,M.s4+.1,.35))*(1-sg(t,M.gn-.5,.3)):0,bk(sg(t,M.s5+.9,.35)))};if(!D){thay(c,x,y,s,o);return}
 {const g=438*s/1150;HIT.push([x-325*g,y-1140*g-hop*s,x+225*g,y-hop*s,'thầy'])}
 c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x,y+5,92*s*(1-hop/160),14*s,0,0,7);c.fill();
 T1.setTransform(1,0,0,1,0,0);T1.clearRect(0,0,1080,1920);thay(T1,x,y,s,{...o,khongBong:1});T2.globalCompositeOperation='source-over';T2.clearRect(0,0,1080,1920);
 const v=7;for(let i=0;i<20;i++)T2.drawImage(T1.canvas,Math.cos(i*Math.PI/10)*v,Math.sin(i*Math.PI/10)*v);T2.globalCompositeOperation='source-in';T2.fillStyle='#F5F1E6';T2.fillRect(0,0,1080,1920);c.drawImage(T2.canvas,0,0);c.drawImage(T1.canvas,0,0);
}
function confetti(t){const a=M.s4+.1,q=t-a;if(q<0||q>3.2)return;for(let i=0;i<54;i++){const r=n=>{const v=Math.sin(i*127.1+n*311.7)*43758.5;return v-Math.floor(v)},x=481+(r(1)-.5)*900*eo(cl(q/.7)),y=720-(300+r(2)*380)*eo(cl(q/.6))+q*q*150*(.7+r(3))+Math.sin(q*3+i)*8;c.save();c.globalAlpha=1-sg(q,2.4,.8);c.translate(x,y);c.rotate(q*(r(4)*6-3)+i);c.scale(1,Math.cos(q*(4+r(5)*5)));c.fillStyle=[CAM,LAM,XANH,VANG][i%4];c.beginPath();c.moveTo(0,-15);c.lineTo(13,11);c.lineTo(-13,11);c.fill();c.restore()}}
function bookmark(t){const k=bk(sg(t,M.s5+1,.4))*(1-0);}
window.renderAt=t=>{t=Math.max(0,Math.min(t,END-.001));HIT.length=0;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(BG,0,0);title(t);tri(t);vuong(t);confetti(t);proof(t);bubble(t);thayAt(t)};
window.INFO=()=>({end:END,m:M,bb:BB});window.HITS=t=>{renderAt(t);return HIT.map(h=>h.slice())};
Promise.all([STK_READY,VMR,document.fonts.load('800 40px Phudu','Ộ'),document.fonts.load('700 40px Mont','Ộ'),document.fonts.load('800 40px Mont'),document.fonts.load('600 40px Mont')]).then(()=>{renderAt(0);window.ready=true});
