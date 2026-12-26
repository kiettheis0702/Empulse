// Nét cơ bản: thời gian neo theo từ, bản đồ Mercator, băng chữ, ảnh tư liệu
// Vùng an toàn TikTok: mọi cảnh vẽ qua phép thu nhỏ SK để nội dung nằm trong x 72-884, y 306-1236, phụ đề tới y 1380.
// BL..BB = mép thật của khung hình tính theo toạ độ cảnh; nền và ảnh tràn phải phủ tới đó.
const SK=.835,SX=72-60*SK,SY=306-238*SK,BL=-28,BR=1270,BT=-130,BB=2174,BW=BR-BL,BH=BB-BT;
const W=1080,H=1920,FPS=30,TAU=Math.PI*2,cv=document.getElementById('c'),mg=cv.getContext('2d',{alpha:false});let g=mg,T=0;
const C={w:'#FAFBF5',sea:'#DFE8D1',land:'#FBFCF7',g:'#3E5A2C',d:'#1D3016',o:'#7C9457',k:'#CBD8B5',gold:'#F9A91C',yel:'#FFD54A',red:'#C9281D'};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,u)=>a+(b-a)*u,eo=u=>1-Math.pow(1-cl(u),3),ex=u=>u>=1?1:u<=0?0:1-Math.pow(2,-10*u),io=u=>{u=cl(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2},bk=u=>{u=cl(u);const c=1.6;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const P=(t,d=.45)=>cl((T-t)/d),rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const LN={};TIMING.lines.forEach(l=>LN[l.id]=l);const nm=w=>w.toLowerCase().replace(/[.,?!:;"“”]/g,'');
const A=(l,w,n=1)=>{for(const q of LN[l].words)if(nm(q.w)===w&&--n===0)return q.start;throw Error('thiếu từ '+l+' '+w)},S=l=>LN[l].start,E=l=>LN[l].end;
const IM={},PH=54;const FI={coi:'coi.jpg',bali:'bali.jpg',angkor:'angkor.jpg',tru:'tru.jpg',kl:'kl.jpg',avatar:'avatar.jpg',logo:'logo.png'};for(const k of ['id','my','ph','sg','th'])FI['ky_'+k]='ky_'+k+'.png';for(const k of ['id','my','ph','sg','th','bn','vn','la','mm','kh'])FI['co_'+k]='co_'+k+'.svg';for(let i=0;i<PH;i++){const k='p'+String(i).padStart(2,'0');FI[k]='phim/'+k+'.jpg'}
for(const k of ['IDN','MYS','PHL','SGP','THA'])for(let i=0;i<14;i++){const n=k+String(i).padStart(2,'0');FI[n]='phim/'+n+'.jpg'}
for(const k in FI){IM[k]=new Image;IM[k].src='img/'+FI[k]}
const at=(x,y,s,r,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1)g.scale(s,s);f();g.restore()};
const al=(a,f)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);f();g.restore()};
const TF=(s)=>`${s}px Toony`,BF=(s,w=600)=>`${w} ${s}px Bahnschrift`;
function txt(s,x,y,font,col,{a='left',ls=0,st,sw=0}={}){g.font=font;g.textAlign=a;g.textBaseline='alphabetic';g.letterSpacing=ls+'px';if(st){g.lineJoin='round';g.strokeStyle=st;g.lineWidth=sw;g.strokeText(s,x,y)}g.fillStyle=col;g.fillText(s,x,y);const w=g.measureText(s).width;g.letterSpacing='0px';return w}
const mw=(s,font)=>{g.font=font;return g.measureText(s).width};
// Băng chữ quét ngang (Toony trên nền đặc). y = đỉnh băng. u = tiến độ hiện
function strip(s,x,y,sz,{bg=C.g,fg='#fff',u=1,a='left',r=0,px=.28,max}={}){if(u<=0)return 0;let w=mw(s,TF(sz));if(max&&w+sz*px*2>max){sz*=(max-sz*px*2)/w;w=mw(s,TF(sz))}const bw=w+sz*px*2,bh=sz*1.06,x0=a==='center'?x-bw/2:a==='right'?x-bw:x;
  at(x0,y,1,r,()=>{const e=ex(u);g.beginPath();g.rect(a==='right'?bw*(1-e):0,-40,bw*e,bh+80);g.clip();g.fillStyle=bg;g.fillRect(0,0,bw,bh);txt(s,sz*px,bh*.5+sz*.335,TF(sz),fg)});return bw}
const big=(s,x,y,sz,col,o={})=>txt(s,x,y,TF(sz),col,o);
// chữ bật lên từng dòng sau mặt nạ
function rise(s,x,y,sz,col,u,o={}){if(u<=0)return;g.save();g.beginPath();g.rect(-W,y-sz*1.02,W*3,sz*1.42);g.clip();big(s,x,y+(1-ex(u))*sz*1.1,sz,col,o);g.restore()}
// ảnh tư liệu: cắt đầy khung, viền trắng, bóng in lệch
function photo(k,x,y,w,h,{r=0,fx=.5,fy=.5,z=1,b=14,sh=16,cr,s=1}={}){const im=IM[k],R=Math.max(w/im.width,h/im.height)*z,sw=w/R,shh=h/R,sx=cl(fx*im.width-sw/2,0,im.width-sw),sy=cl(fy*im.height-shh/2,0,im.height-shh);
  at(x+w/2,y+h/2,s,r,()=>{if(sh){g.fillStyle='rgba(29,48,22,.26)';g.fillRect(-w/2-b+sh,-h/2-b+sh,w+2*b,h+2*b)}if(b){g.fillStyle='#fff';g.fillRect(-w/2-b,-h/2-b,w+2*b,h+2*b)}g.drawImage(im,sx,sy,sw,shh,-w/2,-h/2,w,h);if(cr)credit(cr,-w/2,h/2)});
  return{px:u=>x+(u*im.width-sx)*R,py:v=>y+(v*im.height-sy)*R}}
function credit(s,x,y){g.font=BF(23,400);const w=g.measureText(s).width;g.fillStyle='rgba(250,251,245,.9)';g.fillRect(x,y-36,w+24,36);txt(s,x+12,y-11,BF(23,400),C.d)}
// thẻ ngày: nhãn trắng viền xanh, có lỗ đinh
function tag(s,x,y,u,{sz=62,r=-.03,bg=C.w,fg=C.g,a='left'}={}){if(u<=0)return;const w=mw(s,TF(sz))+sz*1.25,h=sz*1.3;at(a==='center'?x:x+w/2,y+h/2,lp(1.5,1,ex(u)),r*ex(u),()=>al(u*4,()=>{g.fillStyle='rgba(29,48,22,.25)';g.fillRect(-w/2+9,-h/2+9,w,h);g.fillStyle=bg;g.fillRect(-w/2,-h/2,w,h);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(-w/2+7,-h/2+7,w-14,h-14);g.beginPath();g.arc(-w/2+sz*.42,0,sz*.13,0,TAU);g.fillStyle=fg;g.fill();txt(s,-w/2+sz*.8,sz*.34,TF(sz),fg)}))}
// vòng khoanh tay, vẽ dần
function ring(x,y,rx,ry,u,col=C.yel,lw=11){if(u<=0)return;g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();const n=70,m=n*1.08*ex(u);for(let i=0;i<=m;i++){const a=-2.3+i/n*TAU,k=1+.05*Math.sin(a*2+1)+i/n*.05;g[i?'lineTo':'moveTo'](x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.stroke()}
// mũi tên hành quân: thân thuôn, đầu nhọn. pts = điểm màn hình
function arrow(pts,u,w0,w1,col){if(u<=.02)return;const q=spl(pts,14),n=Math.max(2,Math.floor((q.length-1)*u)+1),d=q.slice(0,n),L=[],R=[],e=d[n-1],p=d[Math.max(0,n-4)],th=Math.atan2(e[1]-p[1],e[0]-p[0]);
  d.forEach((c,i)=>{const a=d[Math.max(0,i-1)],b=d[Math.min(n-1,i+1)],t=Math.atan2(b[1]-a[1],b[0]-a[0]),w=lp(w0,w1,i/(q.length-1))/2;L.push([c[0]+Math.sin(t)*w,c[1]-Math.cos(t)*w]);R.push([c[0]-Math.sin(t)*w,c[1]+Math.cos(t)*w])});
  const hw=lp(w0,w1,u)*1.15,hl=hw*1.35,h=[[e[0]+Math.sin(th)*hw,e[1]-Math.cos(th)*hw],[e[0]+Math.cos(th)*hl,e[1]+Math.sin(th)*hl],[e[0]-Math.sin(th)*hw,e[1]+Math.cos(th)*hw]];
  g.fillStyle=col;g.beginPath();[...L,...h,...R.reverse()].forEach((c,i)=>g[i?'lineTo':'moveTo'](c[0],c[1]));g.closePath();g.fill()}
function spl(p,n=10){const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
function star(x,y,r,col,rot=0){g.fillStyle=col;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+rot+i*Math.PI/5,q=i%2?r*.4:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
// ---- bản đồ ----
const my=la=>-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI;let LP;const landPath=()=>{if(LP)return LP;LP=new Path2D;for(const a of LAND){for(let i=0;i<a.length;i+=2)LP[i?'lineTo':'moveTo'](a[i],my(a[i+1]));LP.closePath()}return LP};
let cam={lo:106.7,la:10.8,s:40,x:540,y:860};const sx=lo=>(lo-cam.lo)*cam.s+cam.x,sy=la=>(my(la)-my(cam.la))*cam.s+cam.y;
function mapbg(dim=0){const s=cam.s;g.fillStyle=C.sea;g.fillRect(BL,BT,BW,BH);
  g.save();g.translate(cam.x-cam.lo*s,cam.y-my(cam.la)*s);g.scale(s,s);const p=landPath();g.lineJoin='round';
  g.strokeStyle='#CEDBBA';g.lineWidth=34/s;g.stroke(p);g.strokeStyle='#D8E3C8';g.lineWidth=0;g.fillStyle=C.land;g.fill(p,'nonzero');g.strokeStyle=C.o;g.lineWidth=3/s;g.stroke(p);g.restore();
  {const y=sy(72);if(y>-60){const q=g.createLinearGradient(0,y,0,y+110);q.addColorStop(0,C.w);q.addColorStop(1,'rgba(250,251,245,0)');g.fillStyle=q;g.fillRect(BL,BT,BW,y+110-BT)}}
  // lưới toạ độ quân sự
  const st=s>70?1:s>28?2:s>14?5:10;g.strokeStyle='rgba(62,90,44,.17)';g.lineWidth=2;g.beginPath();for(let lo=Math.floor((cam.lo-(cam.x-BL)/s)/st)*st;sx(lo)<BR;lo+=st){g.moveTo(sx(lo),BT);g.lineTo(sx(lo),BB)}for(let la=-60;la<=70;la+=st){const y=sy(la);if(y>BT&&y<BB){g.moveTo(BL,y);g.lineTo(BR,y)}}g.stroke();
  // Hoàng Sa, Trường Sa
  for(const[n,pp]of[['Quần đảo Hoàng Sa',[[111.6,16.5],[112.3,16.8],[111.9,16.1],[112.7,16.4]]],['Quần đảo Trường Sa',[[111.9,8.7],[113.2,9.6],[114.3,10.4],[114.2,11.2],[112.9,8.0]]]]){g.fillStyle=C.g;for(const q of pp){g.beginPath();g.arc(sx(q[0]),sy(q[1]),cl(s*.12,2.2,7),0,TAU);g.fill()}if(s>17)txt(n,sx(pp[2][0]),sy(pp[4%pp.length][1])+cl(s*1.2,34,60),BF(cl(s*.75,20,28),400),C.g,{a:'center'})}
  if(dim>0){g.fillStyle=`rgba(250,251,245,${dim})`;g.fillRect(BL,BT,BW,BH)}}
function pin(lo,la,name,u,{dx=0,dy=-120,sz=46,bg=C.g,fg='#fff'}={}){if(u<=0)return;const x=sx(lo),y=sy(la),e=bk(u);g.strokeStyle=C.g;g.lineWidth=4;const q=(T*.9)%1;al(1-q,()=>{g.beginPath();g.arc(x,y,14+q*46,0,TAU);g.stroke()});g.fillStyle='#fff';g.beginPath();g.arc(x,y,19*e,0,TAU);g.fill();g.fillStyle=C.g;g.beginPath();g.arc(x,y,12*e,0,TAU);g.fill();
  if(name){g.lineWidth=5;g.strokeStyle=C.g;g.beginPath();g.moveTo(x,y-16);g.lineTo(x+dx*e,y+(dy+sz*.6)*e);g.stroke();strip(name,x+dx,y+dy-sz*.5,sz,{u,a:'center',bg,fg})}}
function dash(pts,u,col=C.g,lw=8){if(u<=0)return;const n=Math.floor((pts.length-1)*u);g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.setLineDash([lw*.2,lw*2.2]);g.beginPath();for(let i=0;i<=n;i++)g[i?'lineTo':'moveTo'](sx(pts[i][0]),sy(pts[i][1]));g.stroke();g.setLineDash([])}
// năm cuộn số kiểu đồng hồ công-tơ
function year(from,to,u,x,y,sz,col,{a='left',st,sw=0}={}){const w=sz*.485,f=String(from),t=String(to),x0=a==='center'?x-w*2:x;for(let i=0;i<4;i++){const A_=+f[i],B=+t[i],e=io(cl(u*1.25-i*.06)),n=A_===B?0:((B-A_+10)%10||10)+(i===3?10:0),v=A_+n*e,k=Math.floor(v),q=v-k;g.save();g.beginPath();g.rect(x0+i*w-sw,y-sz*.86,w+sw*2,sz*1.02);g.clip();for(const[d,o]of[[k,0],[k+1,1]]){if(o&&q<.002)continue;big(String(((d%10)+10)%10),x0+i*w+w/2,y-(o-q)*-sz*.95,sz,col,{a:'center',st,sw})}g.restore()}return w*4}
