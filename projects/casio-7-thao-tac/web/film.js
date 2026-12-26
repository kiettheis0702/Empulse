const C=document.getElementById('c'),c=C.getContext('2d'),TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nm=w=>w.toLowerCase().replace(/[.,:!?]/g,''),A=(l,w,n=1)=>{for(const q of TL[l].words)if(nm(q.w)==w&&--n==0)return q.start;throw Error(l+' '+w)},S=l=>TL[l].start,Z=l=>TL[l].end;
const cl=x=>Math.max(0,Math.min(1,x)),sg=(t,a,d)=>cl((t-a)/d),eo=x=>1-(1-x)**3,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,bk=x=>x<=0?0:x>=1?1:1+2.4*(x-1)**3+1.4*(x-1)**2,mx=(a,b,k)=>a+(b-a)*k,m2=(a,b,k)=>[mx(a[0],b[0],k),mx(a[1],b[1],k)];
const MUC='#F5F1E6',CAM='#FF9A5A',LAM='#62CCFF',XANH='#5FE6A0',DO='#FF6464',MO='#A9ADBA',VANG='#FFC53D',DEN='#17181D',PAPER='#15161B';
const END=Z('L16')+1.1,HIT=[];
/* ---------- bảy mục: [mốc vào, tên, phím ghi nhớ] ---------- */
const g0=l=>S(l)-.42;
const MUCS=[[g0('L03'),'Phân số ↔ số thập phân',['S⇔D']],[g0('L05'),'Phân số thành hỗn số',['SHIFT','S⇔D']],[g0('L06'),'Biểu thức có phân số',['frac']],[g0('L08'),'Căn bậc hai',['√']],[g0('L10'),'Lũy thừa',['x²','xⁿ']],[g0('L12'),'Phần trăm',['SHIFT','Ans']],[g0('L13'),'Số âm và dấu trừ',['(-)']]];
const M={vao:MUCS[0][0],bang:g0('L15'),cuoi:g0('L16')},IDX=t=>{let i=-1;MUCS.forEach((m,j)=>{if(t>=m[0])i=j});return t>=M.bang?7:i};
/* ---------- từng lần bấm: [giây, phím, màn hình sau khi bấm] ---------- */
const F=(a,b)=>({f:[a,b]}),R=(...a)=>({r:a}),P=(...a)=>({s:a});
const B=[];const go=(ts,seq)=>seq.forEach((q,i)=>B.push([typeof ts=='function'?ts(i):ts[i],...q]));
const deu=(a,b,n)=>i=>a+(b-a)*i/(n-1);
const q34=[F(['3'],['4'])];
go(deu(A('L03','với')-.1,A('L03','em')-.1,4),[['3',{expr:['3','|']}],['frac',{expr:[F(['3'],['□','|'])]}],['4',{expr:[F(['3'],['4','|'])]}],['=',{expr:q34,ans:q34}]]);
go([A('L03','ét'),A('L03','qua'),A('L03','lập')],[['S⇔D',{expr:q34,ans:['0.75']}],['S⇔D',{expr:q34,ans:q34}],['S⇔D',{expr:q34,ans:['0.75']}]]);
const q73=[F(['7'],['3'])];
go(deu(S('L05')-.25,A('L05','hỗn')+.2,5),[['AC',{}],['7',{expr:['7','|']}],['frac',{expr:[F(['7'],['□','|'])]}],['3',{expr:[F(['7'],['3','|'])]}],['=',{expr:q73,ans:q73}]]);
go([A('L05','síp'),A('L05','ét')],[['SHIFT',{expr:q73,ans:q73,shift:1}],['S⇔D',{expr:q73,ans:['2',F(['1'],['3'])]}]]);
const h=F(['1'],['2']),k3=F(['1'],['3']),k4=F(['1'],['4']),bt=[h,'+',k3,'−',k4];
B.push([S('L06')-.2,'AC',{}]);
{const s=[['1',{expr:['1','|']}],['frac',{expr:[F(['1'],['□','|'])]}],['2',{expr:[F(['1'],['2','|'])]}],['▶',{expr:[h,'|']}],['+',{expr:[h,'+','|']}],['1',{expr:[h,'+1','|']}],['frac',{expr:[h,'+',F(['1'],['□','|'])]}],['3',{expr:[h,'+',F(['1'],['3','|'])]}],['▶',{expr:[h,'+',k3,'|']}],['−',{expr:[h,'+',k3,'−','|']}],['1',{expr:[h,'+',k3,'−1','|']}],['frac',{expr:[h,'+',k3,'−',F(['1'],['□','|'])]}],['4',{expr:[h,'+',k3,'−',F(['1'],['4','|'])]}]];go(deu(S('L07')-.1,A('L07','bằng',2)-.35,13),s)}
B.push([A('L07','bằng',2),'=',{expr:bt,ans:[F(['7'],['12'])]}]);
go([S('L08')-.25,A('L08','phím')],[['AC',{}],['√',{expr:[R('□','|')]}]]);
go(i=>A('L08','nhập')+i*.28,[['1',{expr:[R('1','|')]}],['4',{expr:[R('14','|')]}],['4',{expr:[R('144','|')]}]]);
B.push([A('L08','bằng'),'=',{expr:[R('144')],ans:['12']}]);
go(deu(S('L09')-.1,Z('L09')-.05,9),[['AC',{}],['√',{expr:[R('□','|')]}],['9',{expr:[R('9','|')]}],['▶',{expr:[R('9'),'|']}],['+',{expr:[R('9'),'+','|']}],['√',{expr:[R('9'),'+',R('□','|')]}],['1',{expr:[R('9'),'+',R('1','|')]}],['6',{expr:[R('9'),'+',R('16','|')]}],['=',{expr:[R('9'),'+',R('16')],ans:['7']}]]);
B.push([S('L10')-.25,'AC',{}]);
go([A('L10','hai',1),A('L10','nhân',1),A('L10','hai',2),A('L10','nhân',2),A('L10','hai',3),A('L10','nhân',3),A('L10','hai',4)],['2','×','2','×','2','×','2'].map((q,i,a)=>[q,{expr:[a.slice(0,i+1).join(''),'|']}]));
go([S('L11')-.1,A('L11','dụng'),A('L11','bình'),A('L11','bình')+.42],[['AC',{}],['5',{expr:['5','|']}],['x²',{expr:['5',P('2'),'|']}],['=',{expr:['5',P('2')],ans:['25']}]]);
go([A('L11','hoặc')-.02,A('L11','phím',2)-.02,A('L11','mũ'),A('L11','mũ')+.3,A('L11','mũ')+.62],[['AC',{}],['2',{expr:['2','|']}],['xⁿ',{expr:['2',P('□','|')]}],['4',{expr:['2',P('4','|')]}],['=',{expr:['2',P('4')],ans:['16']}]]);
const so=(x,n)=>['2','0','0','×',...n].map((q,i,a)=>[q,{expr:[a.slice(0,i+1).join(''),'|']}]);
go(deu(S('L12')-.25,A('L12','ngay')-.1,7),[['AC',{}],...so(0,['8','5'])]);
go([A('L12','phím')-.05,A('L12','phần',2)],[['SHIFT',{expr:['200×85','|'],shift:1}],['Ans',{expr:['200×85%','|']}]]);
B.push([A('L12','để')+.1,'=',{expr:['200×85%'],ans:['170']}]);
{const a=A('L12','giảm')-.1,s=[['AC',{}],...so(0,['1','5']),['SHIFT',{expr:['200×15','|'],shift:1}],['Ans',{expr:['200×15%','|']}],['=',{expr:['200×15%'],ans:['30']}]];go(deu(a,Z('L12')-.3,10),s)}
go([A('L13','dấu'),A('L13','dấu')+.36,A('L13','dấu')+.74],[['−',{expr:['Ans−','|']}],['5',{expr:['Ans−5','|']}],['=',{expr:['Ans−5'],ans:['25']}]]);
go([A('L14','ví')-.1,A('L14','trừ'),A('L14','số',2),Z('L14')+.08],[['AC',{}],['(-)',{expr:['−','|']}],['5',{expr:['−5','|']}],['=',{expr:['−5'],ans:['−5']}]]);
B.sort((a,b)=>a[0]-b[0]);for(let i=1;i<B.length;i++)if(B[i][0]-B[i-1][0]<.1)console.log('phím sát',B[i-1][1],B[i][1],B[i][0].toFixed(2));
/* ---------- ghi chú bên phải: [giây, biểu thức lớn, chữ, màu] ---------- */
const N=[[S('L03')-.2,null,null],[A('L03','ét')+.1,[F(['3'],['4']),' = 0,75'],null,XANH,1],[S('L04'),[F(['3'],['4']),' = 0,75'],'Không cần đổi tay!',XANH,1],
 [g0('L05'),null,null],[A('L05','kết'),null,'Bấm SHIFT trước',VANG],[A('L05','ét')+.15,[F(['7'],['3']),' = 2',F(['1'],['3'])],null,XANH],
 [S('L06')-.1,[h,'+',k3,'−',k4,' = ?'],null,MUC],[A('L07','bằng',2)+.15,[h,'+',k3,'−',k4,' = ',F(['7'],['12'])],null,XANH],
 [S('L08')-.1,null,null],[A('L08','bằng')+.12,[R('144'),' = 12'],null,XANH],[S('L09')-.05,[R('9'),' + ',R('16'),' = ?'],null,MUC],[Z('L09')+.02,[R('9'),' + ',R('16'),' = 7'],null,XANH],
 [S('L10')-.1,null,null],[A('L10','nữa')-.1,null,'Gõ thế này lâu lắm!',DO],[S('L11')-.1,null,null],[A('L11','bình')+.5,['5',P('2'),' = 25'],null,XANH],[A('L11','mũ')+.7,['2',P('4'),' = 16'],null,XANH],
 [S('L12')-.1,['200 giảm 15%'],'Tức là còn 85%',MUC],[A('L12','phím')-.05,['200 giảm 15%'],'Dấu %: SHIFT + Ans',VANG],[A('L12','để')+.22,['200 giảm 15% còn 170'],null,XANH],[A('L12','giảm')-.1,['15% của 200'],null,MUC],[Z('L12')-.2,['15% của 200 = 30'],null,XANH],
 [g0('L13')+.3,null,'Lỗi hay gặp!',DO],[A('L13','dấu')+.8,['30 − 5 = 25'],'Máy hiểu là phép trừ',DO],[A('L14','ví')-.1,['Cần nhập: −5'],null,MUC],[A('L14','trừ')-.1,['Cần nhập: −5'],'Dùng phím (−)',XANH],[M.bang,null,null]];
/* ---------- nền ---------- */
const BG=document.createElement('canvas');BG.width=1080;BG.height=1920;(()=>{const g=BG.getContext('2d');let q=g.createRadialGradient(481,640,60,481,640,900);q.addColorStop(0,'#2B2D37');q.addColorStop(.55,'#1B1C23');q.addColorStop(1,'#121317');g.fillStyle=q;g.fillRect(0,0,1080,1360);
 for(let x=13;x<1080;x+=72){g.fillStyle='rgba(245,241,230,.045)';g.fillRect(x,0,2,1356)}for(let y=4;y<1356;y+=72){g.fillStyle='rgba(245,241,230,.045)';g.fillRect(0,y,1080,2)}
 q=g.createLinearGradient(0,1356,0,1920);q.addColorStop(0,'#24252D');q.addColorStop(1,'#15161B');g.fillStyle=q;g.fillRect(0,1356,1080,564);g.fillStyle='#4A4C58';g.fillRect(0,1354,1080,4);
 g.lineJoin=g.lineCap='round';g.strokeStyle='#4A4C58';g.lineWidth=5;g.save();g.translate(300,1600);g.rotate(-.12);g.strokeRect(-220,-22,350,44);g.strokeRect(-262,-22,42,44);g.beginPath();g.moveTo(130,-22);g.lineTo(212,0);g.lineTo(130,22);g.moveTo(-220,-7);g.lineTo(130,-7);g.stroke();g.restore();
 g.save();g.translate(790,1660);g.rotate(.16);g.beginPath();g.moveTo(-170,110);g.lineTo(170,110);g.lineTo(-170,-130);g.closePath();g.moveTo(-122,66);g.lineTo(-122,-38);g.lineTo(26,66);g.closePath();g.stroke();g.restore()})();
/* ---------- chữ ---------- */
const FT=(z,w=700,f='Mont')=>{c.font=`${w} ${z}px ${f}`};
function big(s,x,y,z,col,al='center',mxw=812,f='Phudu',w=800){FT(z,w,f);while(c.measureText(s).width>mxw){z-=1;FT(z,w,f)}c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y);const W=c.measureText(s).width,m=c.getTransform();const X=al=='center'?x-W/2:x;HIT.push([m.a*X+m.e,m.d*(y-z*.8)+m.f,m.a*(X+W)+m.e,m.d*(y+z*.2)+m.f,s]);return W}
/* ---------- phím vẽ rời ---------- */
const chipW=(k,H)=>k=='frac'?H*.95:k=='SHIFT'?H*1.75:k=='S⇔D'?H*1.45:k=='Ans'?H*1.35:H*.95;
function chip(k,x,y,H,hot,al=1){const w=chipW(k,H);c.save();c.globalAlpha*=al;const f=hot?'#FFC53D':k=='AC'?'#2E63D6':k=='SHIFT'?'#8A6A1E':/^[0-9+×−÷=]$/.test(k)?'#ECE9E1':'#30333E';const dark=hot||/^[0-9+×−÷=]$/.test(k);
 if(hot){c.shadowColor='#FFA21F';c.shadowBlur=26}MAY.rect(c,x,y+5,w,H,H*.2,'rgba(0,0,0,.45)');MAY.rect(c,x,y-(hot?3:0),w,H,H*.2,f,hot?'#FFE096':'#ffffff30',2);c.shadowBlur=0;MAY.glyph(c,k,x+w/2,y+H/2+1-(hot?3:0),H*(k=='frac'?.78:k=='√'?.62:k.length>2?.38:.52),dark?DEN:MUC,w-10);c.restore();return w}
/* ---------- khung chính ---------- */
const poseMay=t=>{const k=io(sg(t,M.vao-.1,.65)),r=io(sg(t,M.bang-.05,.5)),q=io(sg(t,M.cuoi-.05,.6));let x=mx(92,72,k),y=mx(566,712,k),s=mx(1.055,.872,k);x=mx(x,-420,r);const b=q;return b>0?{x:mx(-420,92,b),y:566,k:1.055}:{x,y,k:s}};
const scr=t=>{let i=-1;for(let j=0;j<B.length;j++)if(t>=B[j][0])i=j;return i};
const DEMO=['S⇔D','SHIFT','frac','√','xⁿ','Ans','(-)'];
function mayTinh(t){const p=poseMay(t),i=scr(t),intro=t<M.vao-.05,end=t>M.cuoi-.1;let s={},hot=[],vong=[];
 if(intro||end){s={expr:[end?'Follow nhé!':'2K12']};const a=end?M.cuoi+.5:A('L01','bảy')-.1,st=end?.42:.36;const n=Math.floor((t-a)/st);if(t<a){s.ans=null}else{const u=(t-a)-n*st;const m=((n%7)+7)%7;if(n<7||end){hot.push([DEMO[m],1-sg(u,st-.1,.1),u]);s.ans=end?null:[String(m+1)]}else{DEMO.forEach(k=>vong.push([k,VANG,.55+.45*Math.sin(t*5)]));s.ans=['7']}}}
 else if(i>=0){s=B[i][2];const a=t-B[i][0],sp=(B[i+1]?.[0]??1e9)-B[i][0],l=Math.min(.55,sp);const al=cl((l-a)/.1);if(al>0)hot.push([B[i][1],al,a])}
 if(t>A('L13','phím')-.1&&t<A('L14','ví')-.1){const f=.6+.4*Math.sin(t*7);vong.push(['(-)',XANH,f]);if(t>A('L13','dấu')-.1)vong.push(['−',DO,f])}
 if(t>A('L14','dùng')-.1&&t<M.bang)vong.push(['(-)',XANH,.6+.4*Math.sin(t*7)]);
 if(p.x>-400)MAY.may(c,p.x,p.y,p.k,s,t,hot,vong);
 const k=io(sg(t,M.vao+.1,.4))*(1-io(sg(t,M.bang-.05,.3)));if(k>0){c.save();c.globalAlpha=k;c.translate(0,-30*(1-k));c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=26;c.shadowOffsetY=10;MAY.rect(c,72,388,818,304,24,'#0B0D10','#4A4C58',4);c.shadowBlur=0;c.shadowOffsetY=0;MAY.lcd(c,86,402,790,276,s,t);c.restore()}}
function dau(t){const i=IDX(t);if(i<0||i>6)return;const m=MUCS[i],o=1-sg(t,(MUCS[i+1]?.[0]??M.bang)-.18,.18),k=bk(sg(t,m[0]+.12,.4));if(k<=0)return;c.save();c.globalAlpha=o;c.save();c.translate(104,344);c.scale(k,k);c.fillStyle=VANG;c.beginPath();c.arc(0,0,32,0,7);c.fill();FT(44,800,'Phudu');c.fillStyle=DEN;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(i+1,0,16);c.restore();const w=io(sg(t,m[0]+.2,.4));c.beginPath();c.rect(150,290,745*w,90);c.clip();big(m[1],154,362,54,MUC,'left',630,'Mont',800);c.restore()}
function phim(t){const i=IDX(t);if(i<0||i>6)return;const a=MUCS[i][0],j=scr(t);let L=[];for(let q=0;q<=j;q++)if(B[q][0]>=a-.05){if(B[q][1]=='AC')L=[];L.push(q)}
 const H=72,x0=428,x1=890,G=9;const rows=[];let cur=[],w=0;for(const q of L){const W=chipW(B[q][1],H);if(w+W>x1-x0){rows.push(cur);cur=[];w=0}cur.push(q);w+=W+G}if(cur.length)rows.push(cur);const show=rows.slice(-2);const o=1-sg(t,(MUCS[i+1]?.[0]??M.bang)-.18,.18);
 show.forEach((r,ri)=>{let x=x0;for(const q of r){const u=t-B[q][0],pop=bk(sg(u,0,.18)),hot=q==j&&u<.6;c.save();c.globalAlpha=o;const W=chipW(B[q][1],H),y=716+ri*86;c.translate(x+W/2,y+H/2);c.scale(.7+.3*pop,.7+.3*pop);c.translate(-x-W/2,-y-H/2);chip(B[q][1],x,y,H,hot);c.restore();x+=W+G}})}
function ghi(t){let i=-1;N.forEach((n,j)=>{if(t>=n[0])i=j});if(i<0)return;const [t0,E,s,col,nho]=N[i],same=i>0&&JSON.stringify(N[i-1][1])==JSON.stringify(E),k=same?1:bk(sg(t,t0,.3));
 if(E){let z=nho?50:64,b=MAY.box(c,E,z);const Y=nho?920:s?926:946;const chu=typeof E[0]=='string'&&/[a-zà-ỹ]/i.test(E[0]);c.save();c.translate(428,Y);c.scale(.8+.2*k,.8+.2*k);c.globalAlpha=cl(k);if(chu){big(E[0],0,18,52,col,'left',462,'Mont',800)}else{while(b.w>462){z-=1;b=MAY.box(c,E,z)}MAY.draw(c,E,0,0,z,col,false)}c.restore();if(!chu)HIT.push([428,Y-b.up,428+b.w,Y+b.dn,'bt'])}
 if(s){const ks=i>0&&N[i-1][2]==s?1:bk(sg(t,t0,.3));c.save();c.translate(428,E?(nho?1010:1002):938);c.scale(.85+.15*ks,.85+.15*ks);c.globalAlpha=cl(ks);big(s,0,0,40,E?(col==XANH&&s[0]=='D'&&s[1]=='ấ'?VANG:col):col,'left',462,'Mont',700);c.restore()}}
function gach(t){const a=A('L10','nữa')-.1;if(t<a||t>S('L11')-.12)return;const k=eo(sg(t,a,.3));c.save();c.strokeStyle=DO;c.lineWidth=14;c.lineCap='round';c.shadowColor=DO;c.shadowBlur=20;c.beginPath();c.moveTo(108,500);c.lineTo(108+300*k,500-26*k);c.stroke();c.restore()}
/* ---------- bảng tổng kết ---------- */
function bang(t){const o=1-sg(t,M.cuoi-.05,.25);if(t<M.bang||o<=0)return;c.save();c.globalAlpha=o;const k=bk(sg(t,M.bang+.15,.4));c.save();c.translate(84,384);c.scale(k,k);big('LƯU LẠI ĐỂ DÙNG',0,0,96,VANG,'left',690);c.restore();
 const T=['Phân số ↔ thập phân','Phân số → hỗn số','Biểu thức phân số','Căn bậc hai','Bình phương, mũ','Phần trăm %','Nhập số âm'];
 MUCS.forEach((m,i)=>{const u=io(sg(t,M.bang+.35+i*.3,.35));if(u<=0)return;const y=424+i*88;c.save();c.globalAlpha=o*u;c.translate(-30*(1-u),0);MAY.rect(c,72,y,818,76,18,'rgba(245,241,230,.06)');let x=88;for(const q of m[2])x+=chip(q,x,y+8,60,false)+8;big(T[i],330,y+53,43,MUC,'left',545,'Mont',700);c.restore()});c.restore()}
/* vương miện Empire (chỉ phần vương miện của logo.png, theo ý người dùng 26/12) */
const CR=new Image();CR.src='logo.png';const VMR=CR.decode();function vm(x,y,w,a=1,im=CR){if(a<=0||w<=1)return;c.save();c.globalAlpha*=a;c.imageSmoothingQuality='high';c.drawImage(im,0,0,294,246,x-w/2,y,w,w*.837);c.restore();const m=c.getTransform();if(a>.5)HIT.push([m.a*(x-w/2)+m.e,m.d*y+m.f,m.a*(x+w/2)+m.e,m.d*(y+w*.837)+m.f,'vương miện'])}
function vuong(t){const k=io(sg(t,M.vao-.1,.65))*(1-io(sg(t,M.cuoi-.05,.6)));vm(mx(481,842,k),mx(306,312,k),mx(86,84,k))}
/* ---------- tiêu đề đầu, cuối ---------- */
function title(t){const o=io(sg(t,M.vao-.12,.24));if(o<1){c.save();c.globalAlpha=1-o;c.translate(0,-60*o);big('7 THAO TÁC CASIO',481,470,94,MUC);big('2K12 NHẤT ĐỊNH PHẢI BIẾT',481,542,62,CAM);c.restore()}
 const k=bk(sg(t,M.cuoi+.2,.4)),k2=bk(sg(t,A('L16','thầy')-.05,.4));if(k>0){c.save();c.translate(481,452);c.scale(k,k);big('THEO DÕI',0,18,84,MUC);c.restore()}if(k2>0){c.save();c.translate(481,526);c.scale(k2,k2);big('THẦY VĂN ALLANCIA',0,20,82,CAM);c.restore()}}
/* ---------- bong bóng ---------- */
const BB=[[-1,'2K12 ơi,|xem nhanh nè!'],[A('L01','bảy')-.1,'7 thao tác|phải biết!'],[S('L02')-.06,'Cực đơn giản|mà tính|nhanh hẳn!'],[M.vao-.12,null],[M.bang+.5,'Chụp màn hình|lại nhé!',1],[M.cuoi-.1,null],[A('L16','cập')-.05,'Còn nhiều|mẹo Casio lắm!'],[A('L16','tự')-.05,'Tự tin|thi vào lớp 10!'],[END+9,null]];
function bubble(t){let i=-1;BB.forEach((b,j)=>{if(t>=b[0])i=j});if(i<0||!BB[i][1])return;const [t0,s,duoi]=BB[i],L=s.split('|'),k=t0<0?1:bk(sg(t,t0,.28)),z=duoi?44:42,lh=54,H=L.length*lh+44;FT(z,800);const W=Math.max(...L.map(l=>c.measureText(l).width))+58;const x=duoi?330:Math.min(706,892-W/2),y=duoi?1210:L.length>2?657:650;
 c.save();c.translate(x,y);c.scale(mx(.86,1,k),mx(.86,1,k));c.translate(-x,-y);c.globalAlpha=cl(k*1.5);c.fillStyle=MUC;c.beginPath();c.roundRect(x-W/2,y-H/2,W,H,30);c.fill();c.beginPath();if(duoi){c.moveTo(x+W/2-6,y-22);c.lineTo(x+W/2+48,y-6);c.lineTo(x+W/2-6,y+20)}else{c.moveTo(x-6,y+H/2-6);c.lineTo(x+26,y+H/2+44);c.lineTo(x+46,y+H/2-6)}c.fill();
 c.fillStyle=DEN;c.textAlign='center';c.textBaseline='middle';L.forEach((q,j)=>c.fillText(q,x,y+(j-(L.length-1)/2)*lh+3));c.restore();HIT.push([x-W/2,y-H/2,x+W/2,y+H/2,s])}
/* ---------- thầy ---------- */
const mk=()=>{const k=document.createElement('canvas');k.width=1080;k.height=1920;return k.getContext('2d')},T1=mk(),T2=mk();
function thayAt(t){const k=io(sg(t,M.vao-.1,.65))*(1-io(sg(t,M.cuoi-.05,.6))),x=mx(738,t>M.bang-.3?mx(690,770,io(sg(t,M.bang,.4))):690,k),s=mx(1.36,.83,k),y=1398;let L=[-72,-118],R_=[70,-118],st=null,look=[0,0],mood='vui',hop=0,thumb=0,i=scr(t);
 if(t<M.vao+.2){const w=Math.sin(t*9)*(t<1.4?1:0),p=io(sg(t,1.3,.4));L=m2([-104+w*12,-262+Math.abs(w)*6],[-112,-196],p);look=[-.6*p,-.1]}
 else if(t<M.bang){const b=B[Math.max(0,i)],q=MAY.keys.get(b[1]),p=poseMay(t),a0=Math.atan2(p.y+q.y*p.k-(y-182*s),p.x+q.x*p.k-(x-46*s)),a=Math.PI+Math.max(-.75,Math.min(.55,Math.atan2(Math.sin(a0-Math.PI),Math.cos(a0-Math.PI))));L=[-46+Math.cos(a)*92,-182+Math.sin(a)*92];st=a;look=[-1,(a-Math.PI)*-1];
  const loi=(t>S('L06')-.1&&t<S('L07'))||(t>A('L10','ngồi')&&t<S('L11')-.1)||(t>S('L13')&&t<A('L14','ví'));if(loi){mood='nghi'}else if(B[i]&&B[i][2].ans&&t-B[i][0]<1.1&&t-B[i][0]>.12)mood='cuoi'}
 else if(t<M.cuoi){R_=[92,-200];thumb=1;L=[-104,-196];look=[-.5,-.3];mood=t<M.bang+1?'cuoi':'vui'}
 else{const w=Math.sin(t*7);L=[-104,-236+w*8];R_=[92,-196];thumb=1;look=[-.2,0];if(t>Z('L16')-.3)mood='cuoi'}
 MUCS.forEach(m=>hop=Math.max(hop,(q=>q<0||q>.4?0:Math.sin(q/.4*Math.PI)*16)(t-m[0]-.1)));
 let talk=0;for(const l of TIMING.lines)if(t>=l.start&&t<=l.end)for(const w of l.words)if(t>=w.start-.02&&t<=w.end){const u=(t-w.start)/(Math.max(.09,w.end-w.start));talk=Math.sin(cl(u)*Math.PI)*(.65+.35*Math.abs(Math.sin(w.start*37)))}
 const b=t%3.3,blink=b>3.1?Math.sin((b-3.1)/.2*Math.PI):0,o={L,R:R_,stick:st,look,mood,hop,thumb,tilt:Math.sin(t*1.3)*.022,talk,blink,khongBong:1,t,tim:bk(sg(t,M.cuoi+.7,.35))};
 {const g=438*s/1150;HIT.push([x-325*g,y-1140*g-hop*s,x+225*g,y-hop*s,'thầy'])}
 c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x,y+5,92*s*(1-hop/160),14*s,0,0,7);c.fill();
 T1.clearRect(0,0,1080,1920);thay(T1,x,y,s,o);T2.globalCompositeOperation='source-over';T2.clearRect(0,0,1080,1920);for(let i=0;i<20;i++)T2.drawImage(T1.canvas,Math.cos(i*Math.PI/10)*7,Math.sin(i*Math.PI/10)*7);T2.globalCompositeOperation='source-in';T2.fillStyle=MUC;T2.fillRect(0,0,1080,1920);c.drawImage(T2.canvas,0,0);c.drawImage(T1.canvas,0,0)}
window.renderAt=t=>{t=Math.max(0,Math.min(t,END-.001));HIT.length=0;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(BG,0,0);title(t);vuong(t);dau(t);mayTinh(t);gach(t);phim(t);ghi(t);bang(t);thayAt(t);bubble(t)};
window.INFO=()=>({end:END,m:M,muc:MUCS.map(m=>m[0]),phim:B.map(b=>[b[0],b[1],b[2].ans?1:0])});window.HITS=t=>{renderAt(t);return HIT.map(h=>h.slice())};
Promise.all([STK_READY,VMR,document.fonts.load('800 40px Phudu','Ộ'),document.fonts.load('700 40px Mont','Ộ'),document.fonts.load('800 40px Mont','Ộ')]).then(()=>{renderAt(0);window.ready=true});
