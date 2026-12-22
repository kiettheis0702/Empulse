// Phong cảnh mảng phẳng: trời, đồi, cây, mây… Không nét viền; màu theo bảng ánh sáng trong ngày.
// sky: trên→chân trời; L: lớp xa→gần; sun, cloud, fg: tiền cảnh
const P={
 dawn:{sky:['#4B58A6','#9A78B8','#F39A92','#FFD49A'],L:['#C98DB4','#9C74AF','#6E5DA0','#474F8E','#2D3E70'],sun:'#FFF3CC',cloud:'#FFC9A8',fg:'#1F2A56',tree:'#3A447F'},
 noon:{sky:['#2F9FDB','#6CC3E8','#B4E3EE','#EAF7DF'],L:['#A6DCD6','#7FCDB0','#52B48C','#349A74','#1F7F62'],sun:'#FFF8D8',cloud:'#FFFFFF',fg:'#12604F',tree:'#23876A'},
 gold:{sky:['#3EA2B8','#8CCBB9','#F3DD9B','#FFE9B0'],L:['#DCCB86','#BDBB66','#8FA956','#5F8E4E','#3B6E49'],sun:'#FFF6D0',cloud:'#FFF3D6',fg:'#24523F',tree:'#4C7D49'},
 fall:{sky:['#5E86B5','#A9B2BE','#F2C89B','#FFDFA6'],L:['#D9A878','#CF8453','#B5653E','#8E4A37','#5E3336'],sun:'#FFF0C4',cloud:'#FFE6C8',fg:'#40242E',tree:'#C2562F'},
 snow:{sky:['#5F87B8','#97B7D6','#CFE0EC','#F1F3F1'],L:['#D5E1EC','#B9CEE1','#9BB8D3','#7C9DC0','#5C7FA8'],sun:'#FFFFFF',cloud:'#FFFFFF',fg:'#3E5F8A',tree:'#6E93B8'},
 spring:{sky:['#59AEDC','#9ED5EA','#F8D9DF','#FFF0D8'],L:['#CFE0B4','#F0B8C8','#8FCB8B','#5FB077','#3B8F68'],sun:'#FFF8D8',cloud:'#FFFFFF',fg:'#246A55',tree:'#F08FB0'},
 set:{sky:['#4A2F7C','#A63D7C','#F2665A','#FFB65C'],L:['#DD6A6C','#AC4678','#78366F','#4C2A63','#2F1F4C'],sun:'#FFE9A0',cloud:'#FF9A6E',fg:'#231639',tree:'#3D2458'},
 dusk:{sky:['#1D2158','#463A86','#91509A','#F08D7E'],L:['#91588F','#643F82','#443270','#2D2858','#1C1D42'],sun:'#FFD9A0',cloud:'#8E5BA0',fg:'#131431',tree:'#262550'},
 night:{sky:['#0C1440','#15276A','#27488C','#4C78AE'],L:['#35598F','#26457A','#1B3463','#14284F','#0F1E3E'],sun:'#FFF4D4',cloud:'#3A5C98',fg:'#0A1530',tree:'#132A50'},
 pre:{sky:['#1E2C6C','#4E519C','#B779AC','#FFBE94'],L:['#8C6BA6','#665695','#48457F','#313667','#21294F'],sun:'#FFE7B8',cloud:'#C48BB4',fg:'#172043',tree:'#2B3162'},
 rise:{sky:['#3C97CF','#8FCBDD','#FFE3A8','#FFC163'],L:['#F2B98A','#C7A07E','#6FAE8E','#3C9080','#22706F'],sun:'#FFFBE3',cloud:'#FFF6E0',fg:'#155257',tree:'#2B7F74'}};
const PM=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const o={};for(const q in a)o[q]=Array.isArray(a[q])?a[q].map((c,i)=>mc(c,b[q][i],k)):mc(a[q],b[q],k);return o};
function sky(p,o={}){scr(()=>{const hz=o.hz||1250,q=g.createLinearGradient(0,0,0,hz);[0,.36,.74,1].forEach((s,i)=>q.addColorStop(s,p.sky[i]));g.fillStyle=q;g.fillRect(0,0,W,H)})}
function sun(x,y,r,p,o={}){const c=o.c||p.sun;glow(x,y,r*4.6,c,.5*(o.a==null?1:o.a));for(const[k,a]of[[2.5,.13],[1.85,.17],[1.36,.24]])al(a,()=>el(c,x,y,r*k*(1+.012*Math.sin(T*1.6+k*3))));el(c,x,y,r);if(o.band){g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();for(let i=0;i<5;i++)rr(o.band,x-r,y+r*(.18+i*.17),2*r,r*(.03+i*.018));g.restore()}}
function moon(x,y,r,p){glow(x,y,r*4.5,p.sun,.34);al(.12,()=>el(p.sun,x,y,r*1.6));el(p.sun,x,y,r);for(const[a,b,c]of[[-.3,-.2,.2],[.25,.3,.26],[.35,-.35,.12],[-.25,.45,.1]])el(ca('#C9B98E',.4),x+a*r,y+b*r,c*r)}
function stars(n,sd,y1,a=1,o={}){for(let i=0;i<n;i++){const x=hash(i,sd)*1180-50,y=hash(i,sd+1)*y1,r=1.4+hash(i,sd+2)*3,tw_=.55+.45*Math.sin(T*(1+hash(i,sd+3)*2.4)+i);al(a*tw_,()=>i%9===0?star4(x,y,r*4.6,'#FFF7DC'):el('#FFF7DC',x,y,r))}}
// mây phẳng: k = 'tang' cụm tròn đáy bằng | 'dai' các dải dài
function cloud(x,y,s,p,o={}){const c=o.c||p.cloud;al(o.a==null?.95:o.a,()=>at(x,y,s,0,()=>{if(o.dai){rr(c,-170,-14,300,28,14);rr(c,-90,-40,230,28,14);rr(c,-20,12,240,24,12);rr(c,-230,12,150,22,11)}
  else{g.fillStyle=c;g.beginPath();g.roundRect(-170,-46,340,64,32);for(const[a,b,r]of[[-92,-52,54],[-10,-86,76],[86,-54,56]]){g.moveTo(a+r,b);g.arc(a,b,r,0,TAU)}g.fill();g.save();g.clip();g.fillStyle=ca(o.sh||'#6FB6D8',.25);g.beginPath();g.roundRect(-190,-14,380,60,30);g.fill();g.restore()}}))}
const ry=(sd,x,y,am,wl)=>y-am*(.62*vn(sd,x/wl)+.28*vn(sd+9,x/wl*2.3)+.1*vn(sd+17,x/wl*5.1));
// dải đồi. o: off (trượt thị sai), x0,x1, mist (màu sương chân đồi), y1, lit (màu mép sáng)
function hill(sd,y,am,wl,c,o={}){const x0=o.x0==null?-240:o.x0,x1=o.x1==null?1320:o.x1,off=o.off||0,yb=o.y1||H+400,Y=x=>ry(sd,x+off,y,am,wl);
  const q=g.createLinearGradient(0,y-am,0,y+(o.md||420));q.addColorStop(0,c);q.addColorStop(1,o.mist||mc(c,'#FFF1D6',.22));
  const path=d=>{g.beginPath();g.moveTo(x0,yb);for(let x=x0;x<=x1;x+=10)g.lineTo(x,Y(x)+d);g.lineTo(x1,yb);g.closePath()};
  if(o.lit){path(0);g.fillStyle=o.lit;g.fill();path(o.lw||9);g.fillStyle=q;g.fill()}else{path(0);g.fillStyle=q;g.fill()}return Y}
// núi nhọn nhiều mặt sáng/tối. pk: [[x,y đỉnh,nửa rộng]]
function mount(pk,yb,c,o={}){const cd=o.d||dk(c,.24);for(const[x,y,w]of pk){const h=yb-y,z=[[0,0],[.12,.16],[.02,.3],[.2,.46],[.06,.64],[.24,1]];F(c,[[x,y],[x+w*.32,y+h*.3],[x+w*.55,y+h*.52],[x+w,yb],[x-w,yb],[x-w*.6,y+h*.56],[x-w*.28,y+h*.3]]);
    F(cd,[[x,y],...z.map(q=>[x+w*q[0],y+h*q[1]]),[x+w,yb],[x+w*.55,y+h*.52],[x+w*.32,y+h*.3]]);
    if(o.cap){const s=o.cs||.26;F(o.cap,[[x,y],[x+w*s*1.06,y+h*s],[x+w*s*.55,y+h*s*.82],[x+w*s*.2,y+h*s*1.18],[x-w*s*.2,y+h*s*.8],[x-w*s*.62,y+h*s*1.12],[x-w*s*.93,y+h*s]]);F(ca(cd,.35),[[x,y],[x+w*s*1.06,y+h*s],[x+w*s*.55,y+h*s*.82],[x+w*s*.2,y+h*s*1.18],[x+w*.05,y+h*s*.5]])}}}
function tree(k,x,y,s,c,o={}){const sw=Math.sin(T*1.3+x*.02)*.018;at(x,y,s,sw,()=>{const c2=o.c2||dk(c,.2),tk=o.tk||dk(c,.45);
  if(k==='tron'){rr(tk,-6,-62,12,64,4);el(c,0,-108,56,62);g.save();g.beginPath();g.ellipse(0,-108,56,62,0,0,TAU);g.clip();el(c2,26,-84,58,62);g.restore();el(ca(lt(c,.35),.8),-22,-134,14,18,.5)}
  else if(k==='thong'){rr(tk,-6,-30,12,32,3);for(let i=0;i<3;i++){const w=54-i*12,yy=-22-i*46;F(c,[[0,yy-78],[w,yy],[-w,yy]]);F(c2,[[0,yy-78],[w,yy],[8,yy]])}}
  else if(k==='duong'){rr(tk,-5,-40,10,42,3);el(c,0,-116,30,88);g.save();g.beginPath();g.ellipse(0,-116,30,88,0,0,TAU);g.clip();el(c2,20,-104,30,92);g.restore()}
  else if(k==='bui'){el(c,-34,-20,36,30);el(c,8,-34,42,40);el(c2,44,-16,34,26)}})}
// rải cây dọc sườn: Y từ hill
function wood(Y,sd,gap,c,o={}){const off=o.off||0,x0=o.x0==null?-200:o.x0,x1=o.x1==null?1280:o.x1,i0=Math.floor((x0+off)/gap)-1,i1=Math.ceil((x1+off)/gap)+1,ks=o.ks||['tron','thong','duong'];
  for(let i=i0;i<=i1;i++){if(hash(i,sd)<(o.skip||.2))continue;const x=i*gap+hash(i,sd+1)*gap*.7-off;if(x<x0||x>x1||(o.no&&o.no(x)))continue;const s=(o.s||.6)*(.75+hash(i,sd+2)*.5);tree(ks[Math.floor(hash(i,sd+3)*ks.length)],x,Y(x)+4,s,hash(i,sd+4)<.3&&o.cc?o.cc:c,o)}}
function grass(sd,y,c,o={}){const off=o.off||0,gap=o.gap||34,i0=Math.floor((-260+off)/gap),i1=Math.ceil((1340+off)/gap);g.fillStyle=c;for(let i=i0;i<=i1;i++){const x=i*gap+hash(i,sd)*gap-off,yy=typeof y==='function'?y(x):y,h=(o.h||34)*(.6+hash(i,sd+1)*.8),q=Math.sin(T*2.1+x*.013)*h*.16;for(const d of[-1,0,1]){g.beginPath();g.moveTo(x+d*5-4,yy+4);g.quadraticCurveTo(x+d*9,yy-h*.5,x+d*h*.34+q,yy-h*(d?.72:1));g.quadraticCurveTo(x+d*9+5,yy-h*.4,x+d*5+4,yy+4);g.fill()}}}
function flowers(sd,y,cs,o={}){const off=o.off||0,gap=o.gap||90,i0=Math.floor((-260+off)/gap),i1=Math.ceil((1340+off)/gap);for(let i=i0;i<=i1;i++){const x=i*gap+hash(i,sd)*gap-off,k=o.k?o.k(x):1;if(k<=0)continue;const yy=(typeof y==='function'?y(x):y)+hash(i,sd+2)*(o.dy||0),h=(o.h||44)*(.7+hash(i,sd+1)*.6)*k,q=Math.sin(T*1.9+x*.02)*6,r=(o.r||8)*k;g.strokeStyle=o.st||'#2C7D5A';g.lineWidth=4;g.beginPath();g.moveTo(x,yy+3);g.quadraticCurveTo(x,yy-h*.5,x+q,yy-h);g.stroke();const c=cs[Math.floor(hash(i,sd+3)*cs.length)];for(let p=0;p<5;p++){const a=p/5*TAU+i;el(c,x+q+Math.cos(a)*r,yy-h+Math.sin(a)*r,r*.72)}el('#FFF1B8',x+q,yy-h,r*.6)}}
function birds(x,y,n,s,c,v=40){g.strokeStyle=c;g.lineCap='round';for(let i=0;i<n;i++){const bx=x+T*v+(i%2?-1:1)*i*30*s,by=y+i*17*s+Math.sin(T*1.4+i)*7,f=Math.sin(T*7.5+i*1.7)*9*s;g.lineWidth=5*s;g.beginPath();g.moveTo(bx-20*s,by-f);g.quadraticCurveTo(bx-8*s,by-7*s,bx,by);g.quadraticCurveTo(bx+8*s,by-7*s,bx+20*s,by-f);g.stroke()}}
function water(y,y1,c,p,o={}){const q=g.createLinearGradient(0,y,0,y1);q.addColorStop(0,o.top||mc(c,p.sky[3],.55));q.addColorStop(1,c);g.fillStyle=q;g.fillRect(-400,y,1900,y1-y);const n=o.n||24;for(let i=0;i<n;i++){const u=hash(i,o.sd||5),yy=lp(y+8,y1-10,u*u),w=(40+hash(i,6)*150)*(.35+u*1.1),x=((hash(i,7)*1500+T*(12+u*26)*(i%2?1:-1))%1500+1500)%1500-200;al(.14+.24*hash(i,8),()=>rr(o.hi||p.sun,x-w/2,yy,w,3+u*5,4))}
  if(o.sx!=null)for(let i=0;i<13;i++){const u=i/12,yy=lp(y+4,o.sy1||y1-20,u*u*.96+.02),w=(o.sw||150)*(1.15-.5*u+.35*Math.sin(i*2.3+T*2.2));al(.75-.4*u,()=>rr(p.sun,o.sx-w/2+Math.sin(T*2.6+i*1.7)*12,yy,w,5+u*9,8))}}
function city(x,y,s,c,o={}){at(x,y,s,0,()=>{for(let i=0;i<(o.n||9);i++){const w=46+hash(i,31)*34,h=90+hash(i,32)*210,xx=i*62-(o.n||9)*31;rr(i%2?c:dk(c,.12),xx,-h,w,h+6,i%3===0?[14,14,0,0]:0);if(i%4===1)rr(c,xx+w/2-3,-h-40,6,44);for(let a=0;a<3;a++)for(let b=0;b<Math.floor(h/34);b++)if(hash(i*7+a,b)<(o.on==null?.5:o.on))rr(ca(o.win||'#FFE59A',.9),xx+8+a*(w-16)/3+2,-h+14+b*34,9,14,2)}})}
// khung tiền cảnh: lá sẫm hai góc dưới
function frame_(c,o={}){for(const d of[-1,1]){const x=d<0?-30:1110,s=o.s||1;for(let i=0;i<7;i++){const a=(d<0?-1.35:-1.79)+d*-(i-3)*.27,l=(330+hash(i,d+4)*170)*s,sw=Math.sin(T*1.1+i)*.025;at(x+(i-3)*22*d,(o.y||1960),1,a+Math.PI/2+sw,()=>F(c,crv([[0,0],[46*s,-l*.35],[30*s,-l*.75],[0,-l],[-30*s,-l*.72],[-44*s,-l*.32],[0,0]],6)))}}}
const mist=(y,h,c,a)=>al(a,()=>{const q=g.createLinearGradient(0,y-h,0,y+h);q.addColorStop(0,ca(c,0));q.addColorStop(.5,ca(c,1));q.addColorStop(1,ca(c,0));g.fillStyle=q;g.fillRect(-400,y-h,1900,2*h)});
const shadow=(x,y,w,a=.28,c='#15143A')=>al(a,()=>el(c,x,y,w,w*.14));
