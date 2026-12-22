// Hạt giấy: hai lớp sáng/tối vẽ một lần
const grain=new OffscreenCanvas(W,H);{const q=grain.getContext('2d'),im=q.createImageData(W,H),d=im.data;for(let i=0;i<d.length;i+=4){const n=hash(i,77),m=hash((i/4%W)>>2,((i/4/W)|0)>>2,5),v=n*.65+m*.35;d[i]=d[i+1]=d[i+2]=v>.5?255:20;d[i+3]=Math.abs(v-.5)*30}q.putImageData(im,0,0)}
SH.sort((a,b)=>a.t0-b.t0);
const layers=[new OffscreenCanvas(W,H),new OffscreenCanvas(W,H)];
function drawShot(i,buf){const o=buf.getContext('2d');g=o;o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.clearRect(0,0,W,H);SID=i*600;HL=0;o.save();cam(540,960,1);SH[i].draw();o.restore();g=mainG;return buf}
const D={cut:0,whipL:.32,whipR:.32,up:.4,down:.4,iris:.5,cloud:.56,hills:.64,plane:.42,squeeze:.42,flash:.34,fade:.34};
const clipTo=(f,fn)=>{g.save();g.beginPath();f();g.clip();fn();g.restore()};
const up_base=(kind,e,prev,now)=>{const up=kind==='up'||kind==='down',S=up?H:W,d=(kind==='whipR'||kind==='down')?-1:1;g.drawImage(e<.5?prev:now,0,0)};
function trans(kind,u,prev,now,s){const e=eio(u);
  if(kind==='iris'||kind==='flash'){const[x,y]=s.c||[540,1000],r=lp(0,1750,kind==='flash'?eo(u):ei(u)*.35+e*.65);g.drawImage(prev,0,0);for(const[k,c]of s.rings||[[1.24,'#FFB65C'],[1.12,'#FFF0C8']])el(c,x,y,r*k);clipTo(()=>g.arc(x,y,Math.max(.1,r),0,TAU),()=>g.drawImage(now,0,0))}
  else if(kind==='cloud'){ // mây/khói phủ kín rồi tan
    const c=s.col||['#FFE6CF','#FFF7E6'];g.drawImage(u<.5?prev:now,0,0);const m=u<.5?eio(u*2):1-eio((u-.5)*2);for(let r=0;r<7;r++){ // bảy dải mây xếp lớp trên→dưới, lùa so le từ hai bên
      const k=cl(m*1.3-hash(r,3)*.3),dx=(r%2?1:-1)*(1-k)*1720,y=r*318-40,R=175,P=()=>{g.beginPath();for(let i=0;i<8;i++){const x=dx-160+i*200,q=R+(hash(r*9+i,5)-.5)*110,yy=y+(hash(r*9+i,7)-.5)*70;g.moveTo(x+q,yy);g.arc(x,yy,q,0,TAU)}g.roundRect(dx-330,y,1740,440,200)};
      g.fillStyle=mc(c[0],c[1],.95-r*.05-(r%2)*.12);P();g.fill();clipTo(()=>P(),()=>{g.translate(0,46);g.fillStyle=mc(c[0],c[1],.62-r*.05-(r%2)*.12);P();g.fill()})}}
  else if(kind==='hills'){ // ba dải đồi dâng lên che cảnh cũ, hạ xuống lộ cảnh mới
    const c=s.col||['#665695','#48457F','#21294F'];g.drawImage(u<.5?prev:now,0,0);c.forEach((q,i)=>{const k=u<.5?eo(cl(u*2*1.3-i*.15)):1-ei(cl((u-.5)*2*1.3-(2-i)*.15)),y=lp(H+260,[-190,640,1240][i],k),off=T*260*(i%2?1:-1)+3000,Y=hill(40+i,y,120,360,q,{off,mist:mc(q,c[Math.min(2,i+1)],.5),x0:-20,x1:1100,md:700,lit:lt(q,.22)});wood(Y,50+i,130+i*40,c[Math.min(2,i+1)],{s:.8+i*.35,off,skip:.3,no:x=>i===0})})}
  else if(kind==='plane'){const x=lp(-420,1500,e),y=q=>q;g.drawImage(prev,0,0);const pth=()=>{g.moveTo(x-260,-10);g.quadraticCurveTo(x+180,960,x-260,H+10);g.lineTo(-900,H+10);g.lineTo(-900,-10)};clipTo(pth,()=>g.drawImage(now,0,0));for(let k=0;k<4;k++){g.strokeStyle=ca(k%2?'#FFFFFF':s.tint||'#8FD6EE',.85-k*.15);g.lineWidth=26-k*5;g.beginPath();g.moveTo(x-260-k*34,-10);g.quadraticCurveTo(x+180-k*34,960,x-260-k*34,H+10);g.stroke()}SID=8800;plane(x+20,960,0,3.1)}
  else if(kind==='fade'){g.drawImage(prev,0,0);g.globalAlpha=sio(u);g.drawImage(now,0,0);g.globalAlpha=1}
  else if(kind==='squeeze'){g.drawImage(now,0,0)}
  else{up_base(kind,e,prev,now);const v=Math.sin(u*Math.PI),dir=(kind==='whipR'||kind==='down')?-1:1,up=kind==='up'||kind==='down',S=up?H:W,n=27;for(let k=0;k<n;k++){const o=(k-(n-1)/2)*v*7.5;g.globalAlpha=v>.05?1/(k+1):(k===0?1:0);const a=-e*S*dir+o,b=(1-e)*S*dir+o;up?(g.drawImage(prev,0,a),g.drawImage(now,0,b)):(g.drawImage(prev,a,0),g.drawImage(now,b,0))}g.globalAlpha=1}}
const LAY=CUE.map(([t,s])=>s.split('|').map(l=>l.split(' ').filter(Boolean).map(w=>({t:w.replace(/[*_]/g,''),c:w[0]==='*'?'#D94E00':w[0]==='_'?'#067F78':INK}))));
function capt(){let i=CUE.length-1;while(i>0&&T<CUE[i][0]-.04)i--;const t0=CUE[i][0],t1=i+1<CUE.length?CUE[i+1][0]:1e9,L=LAY[i],z=70,lh=88;if(!CUE[i][1])return;
  g.save();g.font=`${z}px Cap`;g.textBaseline='middle';g.textAlign='left';g.lineJoin='round';const sp=z*.27;let n=0;const N=L.reduce((a,l)=>a+l.length,0),st=Math.min(.045,(t1-t0)*.4/N),y0=400-(L.length-1)*lh/2,W_=[];
  L.forEach((l,r)=>{const ws=l.map(w=>g.measureText(w.t).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(l.length-1);if(tot>846&&!window['_w'+i+r]){window['_w'+i+r]=1;console.log('DÒNG DÀI',tot|0,CUE[i][1])}let x=CX+20-tot/2;l.forEach((w,k)=>{const u=i===0?1:cl((T-t0+.05-n*st)/.17);W_.push([w,x+ws[k]/2,y0+r*lh,ws[k],u]);x+=ws[k]+sp;n++})});
  // viền kem của cả câu trước, chữ sau: viền không đè chữ bên cạnh
  for(const p of[0,1])for(const[w,x,y,ww,u]of W_){if(u<=0)continue;g.save();g.globalAlpha=cl(u*2.2);g.translate(x,y);{const q=lp(.55,1,back(u));g.scale(q,q)}g.rotate((1-u)*-.07);if(!p){g.strokeStyle=CRM;g.lineWidth=20;g.shadowColor='rgba(20,18,50,.34)';g.shadowBlur=12;g.shadowOffsetY=5;g.strokeText(w.t,-ww/2,0)}else{g.fillStyle=w.c;g.fillText(w.t,-ww/2,0)}g.restore()}
  g.restore()}
const TOTAL=Math.ceil(END*FPS);
function renderAt(t){T=t;let i=SH.length-1;while(i>0&&t<SH[i].t0)i--;g=mainG;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  const s=SH[i],d=Math.min(s.d||D[s.tr],(i+1<SH.length?SH[i+1].t0:END)-s.t0),u=d?cl((t-s.t0)/d):1;const now=drawShot(i,layers[0]);
  if(u<1&&i>0)trans(s.tr,u,drawShot(i-1,layers[1]),now,s);else g.drawImage(now,0,0);
  g.globalAlpha=1;g.drawImage(grain,0,0);
  if(!window._vg){const q=mainG.createRadialGradient(540,900,760,540,960,1260);q.addColorStop(0,'rgba(20,16,50,0)');q.addColorStop(1,'rgba(20,16,50,.24)');window._vg=q}g.fillStyle=window._vg;g.fillRect(0,0,W,H);
  SID=9000;capt();SID=9500;crown()}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
window.ready=Promise.all([document.fonts.load('40px Sign','ĐỀ'),document.fonts.load('40px Cap','ĐỀ'),document.getElementById('av').decode(),document.getElementById('em').decode()]).then(()=>true);
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
