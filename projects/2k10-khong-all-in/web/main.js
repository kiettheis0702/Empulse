SH.sort((a,b)=>a.t0-b.t0);
const layers=[new OffscreenCanvas(W,H),new OffscreenCanvas(W,H)];
const DUR={cut:0,page:.52,pageback:.62,tear:.56,pull:.44,drop:.56,iris:.46,shut:.5,curtain:.9};
function drawShot(i,buf){const o=buf.getContext('2d');g=o;o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.clearRect(0,0,W,H);o.save();cam(540,960,1);SH[i].draw();o.restore();g=mainG;return buf}
// lật trang: chia lát dọc, uốn cong + phối cảnh, gáy ở mép trái
function flip(img,ang){const n=54,w=W/n;let x=0,z=0;const S=[];
  for(let i=0;i<n;i++){const a=cl(ang*(.55+.75*(i/n))+Math.sin(cl(ang/1.57)*Math.PI)*.35*(i/n-.5),0,1.62);x+=Math.cos(a)*w;z+=Math.sin(a)*w;S.push([x,z,a])}
  const pr=(X,Z)=>{const f=1/(1-Z/3000);return[540+(X-540)*f,f]};let px=pr(0,0);
  g.save();g.fillStyle='rgba(40,14,0,.34)';const E_=pr(S[n-1][0],S[n-1][1]);g.filter='blur(26px)';g.fillRect(-60,-20,E_[0]+130,H+60);g.filter='none';g.restore();
  for(let i=0;i<n;i++){const q=pr(S[i][0],S[i][1]),dx=q[0]-px[0];if(dx>0){const h=H*q[1],y=960-h*.5;g.drawImage(img,i*w,0,w,H,px[0],y,dx+1,h);g.fillStyle=`rgba(50,20,0,${.42*Math.sin(S[i][2])})`;g.fillRect(px[0],y,dx+1,h)}px=q}
  g.fillStyle='#FFF9EC';g.fillRect(px[0]-3,960-H*px[1]/2,5,H*px[1])}
const RIP=(()=>{const P=[];for(let i=0;i<=46;i++)P.push([620-i*3.6+(hash(i,31)-.5)*62+Math.sin(i*.7)*22,-30+i*43.5]);return P})();
function transit(s,u,prev,cur_){
  if(s.tr==='page'){g.drawImage(cur_,0,0);flip(prev,eio(u)*1.6)}
  else if(s.tr==='pageback'){g.drawImage(prev,0,0);flip(cur_,(1-eio(u))*1.6)}
  else if(s.tr==='tear'){const p1=cl(u/.38),p2=ei(cl((u-.28)/.72));g.drawImage(cur_,0,0);
    for(const d of[-1,1]){g.save();g.translate(d*(p1*16+p2*760),p2*420);g.translate(540,960);g.rotate(d*(p1*.012+p2*.3));g.translate(-540,-960);
      const edge=o=>[...RIP.map(q=>[q[0]+o,q[1]]),[d<0?-400:W+400,H+60],[d<0?-400:W+400,-60]];
      pa(edge(-d*13),{fill:'#FFFDF6',e:26,rim:0});g.clip(pth(edge(0)));g.drawImage(prev,0,0);g.restore()}}
  else if(s.tr==='pull'){const d=s.o.d||1,x=(1-eo(u))*W*d;g.drawImage(prev,-(W*.3)*d*eio(u),0);g.save();shadow(34,.5);g.fillStyle=KR;g.fillRect(x+(d>0?-16:0),-20,W+16,H+40);g.restore();g.drawImage(cur_,x,0);
    // que đỡ phông
    }
  else if(s.tr==='drop'){const b=u<.62?ei(u/.62):1-Math.sin((u-.62)/.38*Math.PI)*.045,y=-(1-b)*(H+60);g.drawImage(prev,0,0);for(const x of[190,890])thread([[x,-20],[x,Math.max(-20,y)]],{w:9});g.save();shadow(40,.5);g.fillStyle=KR2;g.fillRect(-10,y-30,W+20,H+46);g.restore();g.drawImage(cur_,0,y);if(y<-4){g.fillStyle=KR;g.fillRect(0,y+H-4,W,16)}}
  else if(s.tr==='iris'||s.tr==='shut'){const op=s.tr==='iris',k=op?ei(cl(u*1.02)):1-eo(u),c=s.o.c||[540,960],r=lp(op?30:0,1500,k),big=op?cur_:prev,un=op?prev:cur_;g.drawImage(un,0,0);
    if(r>4){const P=disc(c[0],c[1],r,60);g.save();g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.clip();g.drawImage(big,0,0);g.restore();
      st(P,{c:'rgba(50,18,0,.35)',w:26,close:true});st(P,{c:'#FFF9EC',w:14,close:true,e:8})}}
  else if(s.tr==='curtain'){const c=u<.42?eo(u/.42):u<.52?1:1-eio((u-.52)/.48);g.drawImage(u<.47?prev:cur_,0,0);drape(c)}}
function capt(){let i=CUE.length-1;while(i>0&&T<CUE[i][0]-.05)i--;const[t0,s]=CUE[i];if(!s)return;
  const L=s.split('|').map(l=>l.split(' ').map(w=>({t:w.replace(/[*_]/g,''),c:w[0]==='*'?'#D2440F':w[0]==='_'?'#1C5FA6':INK})));
  g.save();g.textBaseline='middle';g.textAlign='left';let z=64;const meas=()=>{g.font=`${z}px Cap`;return L.map(l=>l.map(w=>g.measureText(w.t).width))};let M=meas();const wmax=()=>Math.max(...M.map((m,k)=>m.reduce((a,b)=>a+b,0)+z*.25*(L[k].length-1)));if(wmax()>772){z=z*772/wmax();M=meas()}
  const h=z*1.42,sp=z*.25,y0=400-(L.length-1)*(h-3)/2;
  L.forEach((l,r)=>{const tot=M[r].reduce((a,b)=>a+b,0)+sp*(l.length-1),u=i===0?1:cl((T-t0+.05-r*.05)/.2),k=u<=0?0:lp(.25,1,back(u));if(k<=0)return;
    at(CX,y0+r*(h-3),[1,k],(hash(i,r,4)-.5)*.022,()=>{const w=tot+56;pa(cut(-w/2,-h/2,w,h,4,i*2+r),{fill:'#FFFAEE',e:9});
      let x=-tot/2;g.font=`${z}px Cap`;l.forEach((q,n)=>{g.fillStyle=q.c;g.fillText(q.t,x,z*.03);x+=M[r][n]+sp})})});g.restore()}
const TOTAL=Math.ceil(END*FPS);let vg;
function renderAt(t){T=t;let i=SH.length-1;while(i>0&&t<SH[i].t0)i--;g=mainG;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';
  const s=SH[i],d=DUR[s.tr],u=d?cl((t-s.t0)/d):1,cur_=drawShot(i,layers[0]);
  if(u<1&&i>0)transit(s,u,drawShot(i-1,layers[1]),cur_);else g.drawImage(cur_,0,0);
  if(!vg){vg=mainG.createRadialGradient(540,900,760,540,960,1240);vg.addColorStop(0,'rgba(60,20,0,0)');vg.addColorStop(1,'rgba(60,20,0,.3)')}g.fillStyle=vg;g.fillRect(0,0,W,H);
  capt();crown()}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
window.ready=Promise.all([...['Hand','Cap','Blk'].map(f=>document.fonts.load(`40px ${f}`,'ĐỀ')),...['av','em','p0','p1','p2'].map(i=>document.getElementById(i).decode())]).then(()=>{mkCrown();return true});
if(location.hash.startsWith('#play'))ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
