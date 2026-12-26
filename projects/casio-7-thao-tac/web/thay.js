// Thầy giáo chibi vẽ bằng code: gốc toạ độ ở giữa hai bàn chân, cao ~400. Có ảnh thầy thật thì chỉ thay file này.
const SK='#FFD9BC',SK2='#F4B896',HAIR='#241C2B',INK='#1B2A5B';
function thay(c,x,y,s,o){ // o:{mood,L:[x,y],R:[x,y],talk,blink,look:[x,y],stick:góc|null,lean,hop}
 const m=o.mood||'vui',q=(...a)=>{c.beginPath();a.forEach((f,i)=>f)};
 c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle='rgba(27,42,91,.18)';if(!o.khongBong){c.beginPath();c.ellipse(0,4,86*(1-(o.hop||0)/160),13,0,0,7);c.fill();}
 c.translate(0,-(o.hop||0));c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.lineWidth=6;
 const P=(d,f)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}c.stroke(p)};
 // chân, giày
 P('M-44 -112 L-40 -14 L-6 -14 L0 -84 L6 -14 L40 -14 L44 -112Z','#3A4A86');
 P('M-50 0 Q-52 -22 -24 -22 L-5 -20 L-5 0Z','#5B3A2E');P('M50 0 Q52 -22 24 -22 L5 -20 L5 0Z','#5B3A2E');
 c.rotate(o.lean||0);
 const arm=(sx,h,front)=>{const S=[sx*46,-182],H=h,dx=H[0]-S[0],dy=H[1]-S[1],d=Math.hypot(dx,dy),b=Math.max(0,1-d/125)*46,k=[(S[0]+H[0])/2+sx*b,(S[1]+H[1])/2+b*.55];
  const g=(w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(...S);c.quadraticCurveTo(...k,...H);c.stroke()};
  if(sx<0&&o.stick!=null){c.save();c.translate(...H);c.rotate(o.stick);c.strokeStyle=INK;c.lineWidth=13;c.beginPath();c.moveTo(-14,0);c.lineTo(74,0);c.stroke();c.strokeStyle='#F2A541';c.lineWidth=6;c.beginPath();c.moveTo(-12,0);c.lineTo(72,0);c.stroke();c.fillStyle='#E5383B';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.arc(76,0,8,0,7);c.fill();c.stroke();c.restore()}
  g(37,INK);g(26,'#FFFFFF');
  c.strokeStyle=INK;c.lineWidth=5;c.fillStyle=SK;c.beginPath();c.arc(H[0],H[1],17,0,7);c.fill();c.stroke();
  if(o.thumb&&sx>0){c.beginPath();c.roundRect(H[0]-7,H[1]-34,13,24,6);c.fill();c.stroke()}
 };
 // thân
 c.lineWidth=6;c.strokeStyle=INK;P('M-50 -196 Q0 -212 50 -196 Q58 -150 50 -98 Q0 -90 -50 -98Z','#FFFFFF');
 P('M-49 -108 Q0 -98 49 -108 L49 -94 Q0 -84 -49 -94Z','#6B4A3A');
 c.lineWidth=4;P('M-8 -196 L8 -196 L6 -182 L13 -124 L0 -110 L-13 -124 L-6 -182Z','#E8552F');P('M-26 -203 L-7 -196 L-20 -178Z','#fff');P('M26 -203 L7 -196 L20 -178Z','#fff');
 arm(1,o.R||[72,-118]);
 // đầu
 c.save();c.translate(0,-200);c.rotate(o.tilt||0);c.translate(0,200);c.lineWidth=6;c.strokeStyle=INK;
 P('M-96 -270 a17 20 0 1 0 6 36Z',SK);P('M96 -270 a17 20 0 1 1 -6 36Z',SK);
 P('M-92 -300 Q-100 -206 0 -198 Q100 -206 92 -300 Q88 -372 0 -374 Q-88 -372 -92 -300Z',SK);
 const lk=o.look||[0,0],ex=lk[0]*7,ey=lk[1]*5;
 c.fillStyle='rgba(240,110,90,.32)';for(const u of[-1,1]){c.beginPath();c.ellipse(u*60+ex*.4,-236,15,9,0,0,7);c.fill()}
 // mắt
 for(const u of[-1,1]){const X=u*36+ex*.5,Y=-268+ey*.4;
  if(m=='cuoi'){c.lineWidth=7;c.beginPath();c.arc(X,Y+6,13,Math.PI*1.12,Math.PI*1.88);c.stroke()}
  else{const b=1-(o.blink||0);c.save();c.translate(X,Y);c.scale(1,Math.max(.08,b));c.fillStyle=INK;c.beginPath();c.ellipse(ex*.6,ey*.6,11,15,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ex*.6+4,ey*.6-5,4.6,0,7);c.fill();c.restore()}
  c.lineWidth=5;c.beginPath();c.arc(X,Y,27,0,7);c.fillStyle='rgba(255,255,255,.22)';c.fill();c.stroke();
  const br=m=='nghi'?(u>0?-12:2):m=='cuoi'?-7:m=='wow'?-12:-2;c.lineWidth=7;c.strokeStyle=HAIR;c.beginPath();c.moveTo(X-16,-306+br+(u<0?3:-1));c.quadraticCurveTo(X,-314+br,X+16,-306+br+(u>0?3:-1));c.stroke();c.strokeStyle=INK}
 c.lineWidth=5;c.beginPath();c.moveTo(-9+ex*.5,-270);c.lineTo(9+ex*.5,-270);c.stroke();
 // miệng
 const mo=o.talk||0,mx=ex*.6;
 if(mo>.3){c.lineWidth=5;c.fillStyle='#8E2B32';c.beginPath();c.moveTo(mx-20,-232);c.quadraticCurveTo(mx,-236,mx+20,-232);c.quadraticCurveTo(mx+16,-232+30*mo,mx,-230+32*mo);c.quadraticCurveTo(mx-16,-232+30*mo,mx-20,-232);c.closePath();c.fill();c.save();c.clip();c.fillStyle='#FF8D86';c.beginPath();c.ellipse(mx,-226+32*mo,14,9,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(mx-14,-237,28,7);c.restore();c.stroke()}
 else{c.lineWidth=6;c.beginPath();if(m=='nghi'){c.moveTo(mx-10,-226);c.lineTo(mx+12,-229)}else{c.moveTo(mx-18,-231);c.quadraticCurveTo(mx,-214,mx+18,-231)}c.stroke()}
 // tóc
 c.lineWidth=6;c.strokeStyle='#15101C';
 P('M-98 -262 Q-124 -352 -66 -388 Q-34 -414 6 -404 Q24 -420 44 -412 Q36 -402 38 -398 Q124 -384 98 -262 Q92 -288 80 -306 Q74 -332 52 -340 Q10 -318 -44 -326 Q-34 -334 -32 -342 Q-62 -330 -80 -306 Q-92 -288 -98 -262Z',HAIR);
 c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=8;c.beginPath();c.moveTo(-62,-366);c.quadraticCurveTo(-30,-392,8,-384);c.stroke();
 c.restore();c.strokeStyle=INK;
 arm(-1,o.L||[-72,-118]);
 c.restore();
}
