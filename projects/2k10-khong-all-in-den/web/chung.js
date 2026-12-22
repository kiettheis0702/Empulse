// Dùng chung cho 3 video nền đen (4, 5, 6): mốc theo lời, máy quay, đạo cụ thêm, điện thoại Follow, logo kết.
const TL={};TIMING.lines.forEach(l=>TL[l.id]=l);
const nrm=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
function A(l,w,n=1){const L=TL[l];if(!w)return L.start;for(const q of L.words)if(nrm(q.w)===w&&--n===0)return q.start;throw Error('không thấy từ '+w+' trong '+l)}
const E=l=>TL[l].end;
const em=document.getElementById('em'),av=document.getElementById('av');const SFX=[],sf=(t,id,gain=1)=>SFX.push({t:+Math.max(0,t).toFixed(3),id,gain});
const SH=[];
const cam=(x,y,z,r=0)=>{zone();g.translate(540,960+DY);g.rotate(r);g.scale(z,z);g.translate(-x+Math.sin(T*.9)*3,-y+Math.cos(T*.7)*3)};
// tr: chuyển cảnh VÀO cảnh này: cut | fade (mờ chồng, mặc định) | whipL | whipR | wipe | up
const shot=(t0,tr,draw)=>SH.push({t0,tr,draw});
const D1='#14100a',WARM='#7a4306';
const tag=(t,x,y,c,k=1,z=48,o={})=>{if(k>0)at(x,y,k,o.r==null?-.04:o.r,()=>{const w=z*t.length*.5+34;box(-w/2,-z*.62,w,z*1.24,14,{fill:c,w:6});tx(t,0,2,z,{c:o.c||(c===BL2||c===RED?WH:D1)})})};
const word=(t,x,y,z,k,o={})=>{if(k>0)tx(t,x,y,z,{s:k,...o})};
const tick_=(x,y,r,p,c=GR)=>sk([[x-r,y],[x-r*.25,y+r*.7],[x+r,y-r*.8]],{c,w:r*.34+4,p});
const step_=(x,w,h,c,L,k,z=42)=>{if(k<=0)return;at(x+w/2,GY,[1,k],0,()=>{box(-w/2,-h,w,h,8,{fill:c,w:8});if(k>.6)L.forEach((s,i)=>tx(s,0,-h+44+i*(z+4),z,{c:c===BL2||c==='#7d4609'?WH:D1}))})};
const arrow=(x1,y1,x2,y2,o={})=>{const a=Math.atan2(y2-y1,x2-x1),p=o.p==null?1:o.p;ln(x1,y1,x2,y2,{w:8,...o});if(p>.85)for(const d of[-1,1])ln(x2,y2,x2-Math.cos(a+d*.5)*30,y2-Math.sin(a+d*.5)*30,{w:8,...o,p:1})};
const bag=(x,y,k,r=0)=>at(x,y,k,r,()=>{poly(crv([[-40,-112],[-128,-40],[-140,60],[-70,118],[70,118],[140,60],[128,-40],[40,-112]]),{fill:BL2,w:9});poly(crv([[-40,-112],[-66,-150],[0,-136],[66,-150],[40,-112]]),{fill:BL,w:7});tx('ÁP LỰC',0,16,76,{c:WH})});
const heart=(x,y,r,c,a)=>al(a,()=>poly(crv([[x,y+r],[x-r*1.05,y-r*.1],[x-r*.55,y-r*.85],[x,y-r*.35],[x+r*.55,y-r*.85],[x+r*1.05,y-r*.1],[x,y+r]]),{fill:c,c,w:3}));
const fig0=(x,y)=>{circ(x,y-38,20,{w:5});ln(x,y-18,x,y+18,{w:5});ln(x,y+18,x-16,y+48,{w:5});ln(x,y+18,x+16,y+48,{w:5});ln(x,y-4,x-24,y+10,{w:5});ln(x,y-4,x+24,y-22,{w:5})};
function school(x,y,s,o={}){at(x,y,s,0,()=>{box(-190,-210,380,210,6,{p:o.p,w:8});poly([[-215,-210],[0,-320],[215,-210]],{p:o.p,w:8,fill:o.c||OR});box(-42,-110,84,110,6,{p:o.p,w:7,fill:o.on?'#FFD9A0':BG});for(const q of[-130,130])box(q-32,-150,64,60,5,{p:o.p,w:6,fill:o.on?'#FFD9A0':BG});ln(0,-320,0,-400,{w:7,p:o.p});poly([[0,-400],[64,-382],[0,-362]],{fill:o.c||OR,w:5,p:o.p})})}
const avatar=(x,y,r)=>{circ(x,y,r+4,{w:6,fill:INK});g.save();g.beginPath();g.arc(x,y,r-1,0,TAU);g.clip();g.drawImage(av,x-r-2,y-r-2,2*r+4,2*r+4);g.restore()};
// ngồi bàn học
const ghe=()=>chair(262,1096),ngoi={x:262,hip:[268,1086],y:GY,s:1.06,feet:[{w:[330,GY]},{w:[376,GY]}],over:true,bow:14};
// cảnh Follow: hồ sơ TikTok, bấm nút lúc ck
function follow(t0,tr,ck,o={}){shot(t0,tr,()=>{
  const kk=kick(ck,30,9);cam(540,960+kk*5,1);ground();glow(CX+40,880,640,WARM,.45);
  const u=K(t0,.6,eo),px=CX+50,py=lp(1300,886,u);
  al(u*1.5,()=>at(px,py,1,-.03,()=>{box(-232,-390,464,800,54,{w:12,fill:'#1C1A1B'});box(-60,-368,120,22,11,{w:4,fill:INK});avatar(0,-176,132);
    tx('2K10 - Vừa Học Vừa Chill',0,0,41);tx('@2k10.vuahocvuachill',0,48,34,{c:DIM});
    const on=T>=ck,p=1-.1*Math.exp(-Math.abs(T-ck)*14);at(0,136,p,0,()=>{box(-150,-46,300,92,24,{fill:on?BG:OR,w:7,c:on?OR:INK});tx(on?'Đang follow ✓':'+ Follow',0,2,on?46:54,{c:on?OR:D1})});
    for(let i=0;i<3;i++)box(-196+i*134,216,124,150,10,{w:5,c:DIM});fig0(-134,304);book(0,316,.62,{fill:null});tx('+1',134,292,58,{c:OR})}));
  if(T>ck)for(const[i,dx]of[[0,-300],[1,290],[2,-250]]){const q=(T-ck-i*.18)/1.3;if(q>0&&q<1)heart(px+dx,py-60-eo(q)*260-i*40,24,i%2?RED:OR,Math.sin(q*Math.PI))}
  const r=K(ck-.45,.4),bk=K(ck+.2,.4),hd=mix([232,1050],[px-120,py+150],r*(1-bk));
  fig({x:158,y:GY,s:1.0,who:'10',e:T>ck?'happy':'smile',look:[.8,-.2],lean:.08+r*.1*(1-bk),hands:[[-36,160],{w:hd}],over:true});
});sf(ck,'click-mouse-1',.7);sf(ck+.05,'ding-notification',.3)}
// bậc thang nền tảng + cờ. S=[[t,'chữ'],…]; draw thêm người
function podium(S,tf,flagT,o={}){const NN=[[110,870,'#7d4609'],[196,784,OR2],[286,694,OR]],sh=84;let h=0;
  S.forEach(([t0,s],i)=>{const k=cl(back(cl((T-t0)/.5)),0,1.1);if(T<t0)return;const[x0,x1,c]=NN[i],y=GY-h;box(x0,y-sh*k,x1-x0,sh*k,8,{w:9,fill:c});if(k>.6)tx(s,CX,y-sh*k/2+2,50,{c:i===2?D1:WH});h+=sh*k});
  const top=GY-h,k=K(tf,.6,eo);if(k>0)flag(o.fx||700,top+2,lp(40,o.fh||350,k),flagT,{k:cl((k-.5)*2),w:o.w||250,fh:96,z:o.z||52});return top}
const handle=t=>tag('@2k10.vuahocvuachill',CX,1346,OR,pop(t,.35),44);
// phụ đề: *cụm cam* _cụm xanh_ -> tô từng từ
const cues=a=>a.map(([t,s])=>[t,s.replace(/([*_])([^*_|]+)\1/g,(m,q,x)=>x.split(' ').map(w=>q+w+q).join(' '))]);
// Vương miện Empire: nhỏ ở đỉnh khung suốt video, cuối bài hạ xuống thành logo kết. Cần hằng ZF.
function crown(){const t0=ZF,u=cl((T-t0)/.5),land=t0+.5,k=eio(u),x=CX+20,w=lp(108,150,k),h=w*266/320,y=SY+lp(250,452,k)+Math.sin(T*1.8)*3*(1-k);
  if(T>land)for(const[a,b,r,d]of[[-122,-96,17,.05],[126,-70,20,.15],[-104,-14,11,.25],[108,-138,11,.35]])spark(x+a,y+b,r*pop(land+d,.35)*(1+.15*Math.sin(T*5+a)));
  at(x,y,1,Math.sin(T*1.3)*.02*(1-k),()=>g.drawImage(em,0,0,320,266,-w/2,-h,w,h))}
