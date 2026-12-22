SH.sort((a,b)=>a.t0-b.t0);
const layers=[new OffscreenCanvas(W,H),new OffscreenCanvas(W,H)];
function drawShot(i,buf){const o=buf.getContext('2d');CS=i;g=o;o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;SID=i*700;world(SH[i].w);o.save();SH[i].draw();o.restore();g=mainG;return buf}
const wAt=i=>typeof SH[i].cw==='function'?SH[i].cw():SH[i].w;
// Phụ đề: vở = chữ bút lông, từ khoá quét dạ quang; ảo = chữ khối lệch hồng–lam
function parse(l){const o=[];let c='';for(const w of l.split(' ')){let s=w;if(/^[*_]/.test(s)){c=s[0];s=s.slice(1)}const end=/[*_]([.,!?”]*)$/.test(s);s=s.replace(/[*_]/g,'');o.push({t:s,c,open:c&&!end});if(end)c=''}return o}
function capt(wd,halo){let i=CUE.length-1;while(i>0&&T<CUE[i][0]-.04)i--;const[t0,s]=CUE[i],t1=i+1<CUE.length?CUE[i+1][0]:1e9;if(!s)return;const big=s[0]==='!',R=wd==='R',f=R?'Pen':'Cap';let z=big?(R?148:122):(R?76:66);const lh=z*(R?1.2:1.27);
  world(wd);const L=s.replace(/^!/,'').split('|').map(parse),st=R?z*.055:0;
  g.save();g.setTransform(1,0,0,1,0,0);g.font=`${z}px ${f}`;g.textBaseline='middle';g.textAlign='left';g.lineJoin='round';const sp=z*.27,wd_=l=>l.reduce((a,w)=>a+g.measureText(w.t).width,0)+sp*(l.length-1);
  const mw=Math.max(...L.map(wd_)),k0=Math.min(1,810/mw);let n=0;const out=1-cl((T-(t1-.1))/.08);g.translate(540,DY+(big?318:320));g.scale(k0,k0);if(big){const q=1+.16*Math.exp(-(T-t0)*9);g.scale(q,q)}
  const C={'*':R?'#D22F16':YE,'_':R?'#1C50D8':BL},HL={'*':'#FFE352','_':'#A9DCFF'};
  L.forEach((l,r)=>{const ws=l.map(w=>g.measureText(w.t).width);let x=-wd_(l)/2;const y=-(L.length-1)*lh/2+r*lh,u=k=>i===0?1:cl((T-t0+.05-(n+k)*.03)/.13);
    if(R){let x1=x;l.forEach((w,k)=>{if(w.c){const e=eio(cl((T-t0-.06-(n+k)*.03)/.16)),x2=x1+ws[k]+(w.open?sp+2:0);if(i===0||e>0){g.save();g.globalAlpha=out;g.globalCompositeOperation='multiply';g.fillStyle=HL[w.c];const E=i===0?1:e,a=k&&l[k-1].open?0:9,b=w.open?0:9;g.fillRect(x1-a,y-z*.40+vn(5+r,k)*3,(x2-x1+a+b)*E,z*.86);g.restore()}}x1+=ws[k]+sp})}
    l.forEach((w,k)=>{const e=eo(u(k)),yy=y+(1-e)*18;g.save();g.globalAlpha=e*out;g.fillStyle=w.c?C[w.c]:INK;
      if(R){if(!w.c){g.strokeStyle=halo||'#FDFBF4';g.lineWidth=z*.24;g.strokeText(w.t,x,yy)}g.strokeStyle=g.fillStyle;g.lineWidth=st;g.strokeText(w.t,x,yy);g.fillText(w.t,x,yy)}
      else{const c=g.fillStyle;g.strokeStyle='#12082C';g.lineWidth=z*.24;g.strokeText(w.t,x,yy+2);const d=2.5+GA*.45;g.fillStyle=PK;g.fillText(w.t,x-d,yy+1);g.fillStyle=BL;g.fillText(w.t,x+d,yy-1);g.fillStyle=c;g.fillText(w.t,x,yy)}
      g.restore();x+=ws[k]+sp});n+=l.length});g.restore()}
const TOTAL=Math.ceil(END*FPS);
const jag=(n,s,a)=>{const P=[];for(let i=0;i<=n;i++)P.push([(hash(i,s)-.5)*a+(i%2?a*.3:-a*.3),i/n]);return P};
const TR={
  cut:[0],
  // nhiễu sóng: đứt lớp giữa hai thế giới
  glitch:[.3,(p,c,u)=>{const st=Math.floor(u*8);g.drawImage(u>.5?c:p,0,0);let y=0,i=0;while(y<H){const h=24+hash(i,st,3)*150,src=hash(i,st,5)<u?c:p,dx=(hash(i,st,7)-.5)*240*Math.sin(u*Math.PI);g.drawImage(src,0,y,W,h,dx,y,W,h);if(hash(i,st,9)>.72){g.fillStyle=['#FF4FA3','#3CCBFF','#FFE14D'][i%3];g.globalAlpha=.75;g.fillRect(hash(i,st,11)*W-100,y,120+hash(i,st,13)*320,10+hash(i,st,15)*26);g.globalAlpha=1}y+=h;i++}}],
  // xé đôi trang vở
  tear:[.46,(p,c,u)=>{g.drawImage(c,0,0);const J=jag(34,6,34),X=k=>lp(690,390,J[k][1])+J[k][0],op=cl(u/.38),e=ei(cl((u-.22)/.78));for(const d of[-1,1]){g.save();g.translate(d*(e*820+op*9)+540,960+e*260+960);g.rotate(d*e*.34);g.translate(-540,-1920);
      g.beginPath();J.forEach((q,k)=>{const y=q[1]*(H+20)-10,x=X(k)+d*0;k?g.lineTo(x,y):g.moveTo(x,y)});g.lineTo(d<0?-60:W+60,H+20);g.lineTo(d<0?-60:W+60,-20);g.closePath();g.save();g.shadowColor='rgba(20,20,60,.45)';g.shadowBlur=30;g.fillStyle='#fff';g.fill();g.restore();g.save();g.clip();g.drawImage(p,0,0);g.strokeStyle='#FFFFFF';g.lineWidth=26;g.beginPath();J.forEach((q,k)=>{if(q[1]>op*1.02)return;const y=q[1]*(H+20)-10;k?g.lineTo(X(k),y):g.moveTo(X(k),y)});g.stroke();g.restore();g.restore()}}],
  // lật trang vở
  flip:[.42,(p,c,u)=>{const e=eio(u),x=lp(W+40,-260,e),fw=Math.min(300,(W+40-x)*.42);g.drawImage(c,0,0);const s=g.createLinearGradient(x+fw*.2,0,x+fw+150,0);s.addColorStop(0,'rgba(20,24,70,.38)');s.addColorStop(1,'rgba(20,24,70,0)');g.fillStyle=s;g.fillRect(x,0,fw+190,H);g.save();g.beginPath();g.moveTo(-10,-10);g.lineTo(x+60,-10);g.lineTo(x-60,H+10);g.lineTo(-10,H+10);g.clip();g.drawImage(p,0,0);g.restore();
    g.beginPath();g.moveTo(x+60,-10);g.lineTo(x+60+fw,-30);g.lineTo(x-60+fw*.8,H+10);g.lineTo(x-60,H+10);g.closePath();const q=g.createLinearGradient(x-20,0,x+fw,0);q.addColorStop(0,'#D8DCEB');q.addColorStop(.35,'#FFFFFF');q.addColorStop(1,'#E9ECF5');g.fillStyle=q;g.fill();g.strokeStyle='#1C2660';g.lineWidth=5;g.stroke()}],
  // nâng kính VR lên mắt (đi từ dưới lên để không quét qua phụ đề)
  gog:[.6,(p,c,u)=>{g.drawImage(p,0,0);const a=back(cl(u/.42)),z=u<.5?1:Math.exp(ei(cl((u-.5)/.5))*2.2),y=u<.5?lp(2500,900,Math.min(1.02,a)):900;g.save();g.translate(540,y);g.scale(z,z);g.fillStyle='#12082C';g.globalAlpha=cl((u-.45)*4)*.9;g.fillRect(-3000,-3000,6000,6000);g.globalAlpha=1;
    const o=WD;world('R');poly([[-560,-60],[-380,-90],[-380,90],[-560,70]],{fill:'#3B4270',w:10,flat:true});poly([[560,-60],[380,-90],[380,90],[560,70]],{fill:'#3B4270',w:10,flat:true});box(-400,-230,800,460,130,{fill:'#2A2F57',w:12,flat:true});world(o);
    const P=()=>{g.beginPath();g.roundRect(-340,-170,680,340,100)};P();g.save();g.clip();const zi=lp(.7,1/z,cl((u-.5)/.5));g.scale(zi,zi);g.translate(-540,-y);g.drawImage(c,0,0);g.restore();P();g.strokeStyle='#FF4FA3';g.lineWidth=9;g.stroke();g.restore()}],
  // màn hình ống tắt phụt
  crt:[.42,(p,c,u)=>{g.drawImage(c,0,0);const a=cl(u/.55),b=cl((u-.55)/.45),h=Math.max(8,H*(1-eo(a))),w=W*(1-ei(b));if(w<4)return;g.save();g.fillStyle='rgba(11,5,34,'+(.85*(1-b))+')';g.fillRect(0,0,W,H);g.drawImage(p,540-w/2,900-h*.47,w,h);g.globalAlpha=ei(a);g.fillStyle='#fff';g.fillRect(540-w/2,900-h*.47,w,h);g.restore()}],
  whip:[.3,(p,c,u)=>slide(p,c,u,1,0)],up:[.34,(p,c,u)=>slide(p,c,u,1,1)]};
function slide(prev,cur_,u,dir,up){const e=eio(u),v=Math.sin(u*Math.PI),S=up?H:W,n=15;for(let k=0;k<n;k++){const o=(k-(n-1)/2)*v*13;g.globalAlpha=v>.05?1/(k+1):(k===0?1:0);const a=-e*S*dir+o,b=(1-e)*S*dir+o;up?(g.drawImage(prev,0,a),g.drawImage(cur_,0,b)):(g.drawImage(prev,a,0),g.drawImage(cur_,b,0))}g.globalAlpha=1}
function renderAt(t){T=t;let i=SH.length-1;while(i>0&&t<SH[i].t0)i--;g=mainG;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const s=SH[i],[d,fn]=TR[s.tr],u=d?cl((t-s.t0)/d):1;
  GA=3+(typeof GLI==='function'?GLI():0);const c=drawShot(i,layers[0]);let w=(world(s.w),wAt(i)),hs=SH[i].halo;
  if(u<1&&i>0){const p=drawShot(i-1,layers[1]);g.setTransform(1,0,0,1,0,0);SID=8000;fn(p,c,u);if(u<.5){w=wAt(i-1);hs=SH[i-1].halo}}else g.drawImage(c,0,0);
  SID=9000;capt(w,hs);SID=9500;crown(w);world('R')}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
window.ready=Promise.all([document.fonts.load('40px Hand','ĐỀ'),document.fonts.load('40px Pen','ĐỀ'),document.fonts.load('40px Cap','ĐỀ'),document.getElementById('av').decode(),document.getElementById('em').decode()]).then(()=>true);
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
