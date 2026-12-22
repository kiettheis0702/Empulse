// Nền phấn: vẽ một lần
const bgC=new OffscreenCanvas(W,H);{const q=bgC.getContext('2d');q.fillStyle=BG;q.fillRect(0,0,W,H);
  for(let i=0;i<26;i++){const x=hash(i,1)*W,y=hash(i,2)*H,r=180+hash(i,3)*330,k=q.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,th('rgba(255,244,225,.022)','rgba(245,196,120,.05)'));k.addColorStop(1,th('rgba(255,244,225,0)','rgba(245,196,120,0)'));q.fillStyle=k;q.fillRect(0,0,W,H)}
  const im=q.getImageData(0,0,W,H),d=im.data;for(let i=0;i<d.length;i+=4){const n=(hash(i,77)-.5)*7;d[i]+=n;d[i+1]+=n;d[i+2]+=n}q.putImageData(im,0,0)}
SH.sort((a,b)=>a.t0-b.t0);
const layers=[new OffscreenCanvas(W,H),new OffscreenCanvas(W,H)];
function drawShot(i,buf){const o=buf.getContext('2d');g=o;o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,W,H);SID=i*500;ZI=i;cam(540,960,1);
  o.save();SH[i].draw();o.restore();g=mainG;return buf}
function capt(){let i=CUE.length-1;while(i>0&&T<CUE[i][0]-.04)i--;const[t0,s]=CUE[i],t1=i+1<CUE.length?CUE[i+1][0]:1e9,big=s[0]==='!';let z=big?112:70;
  const L=s.replace(/^!/,'').split('|').map(l=>l.split(' ').map(w=>({t:w.replace(/[*_]/g,(m,k)=>''),c:w[0]==='*'?ORT:w[0]==='_'?BLT:INK})));
  g.save();g.font=`${z}px Cap`;{const m=Math.max(...L.map(l=>g.measureText(l.map(w=>w.t).join(' ')).width));if(m>850){z*=850/m;g.font=`${z}px Cap`}}const lh=z*1.2;g.textBaseline='middle';g.textAlign='left';const sp=z*.25;let n=0;const out=1-cl((T-(t1-.1))/.08);
  const y0=SY+DY+(big?350:320)-(L.length-1)*lh/2;L.forEach((l,r)=>{const ws=l.map(w=>g.measureText(w.t).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(l.length-1);let x=CX+20-tot/2;
    l.forEach((w,k)=>{const u=i===0?1:cl((T-t0+.04-n*.035)/.16),e=eo(u),yy=y0+r*lh+(1-e)*22,hi=w.c!==INK,sc=hi?lp(.86,1,back(u)):1;g.save();g.globalAlpha=e*out;g.translate(x+ws[k]/2,yy);g.scale(sc,sc);g.fillStyle=w.c;g.shadowColor=th('rgba(0,0,0,.6)','rgba(255,250,240,.95)');g.shadowBlur=14;g.fillText(w.t,-ws[k]/2,0);g.restore();x+=ws[k]+sp;n++})});g.restore();window._capW=0}
const TOTAL=Math.ceil(END*FPS);
function renderAt(t){T=t;let i=SH.length-1;while(i>0&&t<SH[i].t0)i--;g=mainG;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(bgC,0,0);
  const D={whipL:.3,whipR:.3,up:.3,wipe:.34,fade:.45,cut:0},s=SH[i],d=D[s.tr],u=d?cl((t-s.t0)/d):1;const cur_=drawShot(i,layers[0]);
  if(u<1&&i>0){const prev=drawShot(i-1,layers[1]),e=eio(u);
    if(s.tr==='wipe'){ // khăn lau bảng quét chéo
      const x=lp(-260,W+260,e);g.save();g.beginPath();g.moveTo(x-110,-10);g.lineTo(x+110,H+10);g.lineTo(W+400,H+10);g.lineTo(W+400,-10);g.closePath();g.clip();g.drawImage(prev,0,0);g.restore();
      g.save();g.beginPath();g.moveTo(x-110,-10);g.lineTo(x+110,H+10);g.lineTo(-400,H+10);g.lineTo(-400,-10);g.closePath();g.clip();g.drawImage(cur_,0,0);g.restore();
      for(let k=0;k<7;k++){g.strokeStyle=th('rgba(246,241,231,','rgba(255,148,23,')+(.16-k*.02)+')';g.lineWidth=34-k*3;g.beginPath();g.moveTo(x-110-k*30,-10);g.lineTo(x+110-k*30,H+10);g.stroke()}}
    else if(s.tr==='fade'){g.globalAlpha=1-e;g.drawImage(prev,0,0);g.globalAlpha=e;g.drawImage(cur_,0,0);g.globalAlpha=1}
    else{const v=Math.sin(u*Math.PI),dir=s.tr==='whipR'?-1:1,up=s.tr==='up',S=up?H:W,n=17;for(let k=0;k<n;k++){const o=(k-(n-1)/2)*v*13;g.globalAlpha=v>.05?2.2/n:(k===8?1:0);const a=-e*S*dir+o,b=(1-e)*S*dir+o;up?(g.drawImage(prev,0,a),g.drawImage(cur_,0,b)):(g.drawImage(prev,a,0),g.drawImage(cur_,b,0))}g.globalAlpha=1}
  }else g.drawImage(cur_,0,0);
  SID=9000;capt();SID=9500;crown();
  // tối viền
  if(!window._vg){const q=mainG.createRadialGradient(540,900,700,540,960,1250);q.addColorStop(0,th('rgba(0,0,0,0)','rgba(150,96,20,0)'));q.addColorStop(1,th('rgba(0,0,0,.42)','rgba(150,96,20,.13)'));window._vg=q}g.fillStyle=window._vg;g.fillRect(0,0,W,H)}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
window.ready=Promise.all([document.fonts.load('40px Hand','ĐỀ'),document.fonts.load('40px Cap','ĐỀ'),...[...document.images].map(i=>i.decode())]).then(()=>true);
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
