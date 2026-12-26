import*as E from'./engine.js';import{G as GL,R,mix,spl}from'./glyphs.js';import{CP}from'./cap.js';
const{g,cl,lp,ss,eo,io,ex,bk,rnd,tube,ball,slab,sym,W,H}=E,TAU=Math.PI*2;
let T=0,OUT=1;
// ---- mốc lời ----
const LN={};TIMING.lines.forEach(l=>LN[l.id]=l);const nm=w=>w.toLowerCase().replace(/[.,?!:;]/g,'');
const A=(l,w,n=1)=>{for(const q of LN[l].words)if(nm(q.w)===w&&--n===0)return q.start;throw Error('thiếu từ '+l+' '+w)},S=l=>LN[l].start,Z=l=>LN[l].end;
const P=(t,d=.45)=>cl((T-t)/d);
// ---- màu ----
const cream='#FFF3DC',ink='#2A1533',yel='#FFD23F';
const GR=[null,{n:'PHÉP TOÁN|CƠ BẢN',s:'Phép toán cơ bản',bg:'#E8452C',acc:yel,b2:'#FFB199'},{n:'SO SÁNH',s:'So sánh',bg:'#2B50E8',acc:yel,b2:'#A9BCFF'},{n:'TẬP HỢP|VÀ CÁC LOẠI SỐ',s:'Tập hợp và các loại số',bg:'#0A8A5B',acc:yel,b2:'#9CE5C6'},{n:'ĐẠI SỐ|VÀ CĂN THỨC',s:'Đại số và căn thức',bg:'#6D3BE0',acc:yel,b2:'#CDB8FF'},{n:'HÌNH HỌC',s:'Hình học',bg:'#DB2F78',acc:yel,b2:'#FFB3D2'},{n:'THỐNG KÊ|VÀ XÁC SUẤT',s:'Thống kê và xác suất',bg:'#D9600A',acc:yel,b2:'#FFCB9A'}];
// ---- danh sách ký hiệu: [nhóm, nét, tên lớn, tên trong bảng, mốc] ----
const a_=(l,w,n)=>A(l,w,n)-.1,Y0=S('L01');
const LS=[
[1,'cong','Dấu cộng','Cộng',a_('L04','dấu')],[1,'tru','Dấu trừ','Trừ',a_('L04','dấu',2)],[1,'nhan','Dấu nhân','Nhân',a_('L04','dấu',3)],[1,'chia','Dấu chia','Chia',a_('L04','dấu',4)],
[1,'bang','Bằng','Bằng',a_('L05','dấu')],[1,'khac','Khác','Khác',a_('L05','dấu',2)],[1,'xapxi','Xấp xỉ','Xấp xỉ',a_('L06','dấu')],[1,'congtru','Cộng hoặc trừ','Cộng hoặc trừ',a_('L06','còn')],[1,'phantram','Phần trăm','Phần trăm',a_('L07','dấu')],
[2,'lon','Lớn hơn','Lớn hơn',a_('L09','dấu')],[2,'nho','Nhỏ hơn','Nhỏ hơn',a_('L09','dấu',2)],[2,'lonbang','Lớn hơn hoặc bằng','Lớn hơn|hoặc bằng',a_('L09','dấu',3)],[2,'nhobang','Nhỏ hơn hoặc bằng','Nhỏ hơn|hoặc bằng',a_('L09','dấu',4)],
[2,'dongnhat','Đồng nhất','Đồng nhất',a_('L11','ngoài')],[2,'tile','Tỉ lệ thuận','Tỉ lệ thuận',a_('L11','và')],
[3,'N','Số tự nhiên','Tập số|tự nhiên',S('L13')-.1],[3,'Z','Số nguyên','Tập số|nguyên',a_('L13','dét')],[3,'Q','Số hữu tỉ','Tập số|hữu tỉ',a_('L13','quy')],[3,'R_','Số thực','Tập số|thực',a_('L13','và')],
[3,'thuoc','Thuộc','Thuộc',a_('L14','ký')],[3,'kthuoc','Không thuộc','Không thuộc',a_('L14','ký',2)],[3,'tapcon','Tập con','Là tập|con của',a_('L15','ký')],[3,'hop','Hợp','Hợp',a_('L16','dấu')],[3,'giao','Giao','Giao',a_('L16','dấu',2)],[3,'rong','Tập rỗng','Tập rỗng',a_('L16','còn')],
[4,'x','Ẩn số','Ẩn số',S('L18')-.1],[4,'a','Hằng số','Hằng số',a_('L18','a')],[4,'x2','x bình phương','Bình phương',S('L19')-.1],[4,'x3','x lập phương','Lập phương',a_('L19','ích',4)],[4,'an','Lũy thừa','Lũy thừa',S('L20')-.1],
[4,'can2','Căn bậc hai','Căn bậc hai',S('L21')-.1],[4,'can3','Căn bậc ba','Căn bậc ba',a_('L21','căn',2)],[4,'gttd','Giá trị tuyệt đối','Giá trị|tuyệt đối',a_('L21','giá')],[4,'phanso','Phân số','Phân số',a_('L21','và')],[4,'delta','Biệt thức Delta','Biệt thức|Delta',S('L22')-.1],[4,'vocuc','Vô cực','Vô cực',S('L23')-.1],
[5,'doan','Đoạn thẳng','Đoạn thẳng',S('L25')-.1],[5,'goc','Góc','Góc',a_('L25','góc')],[5,'tamgiac','Tam giác','Tam giác',a_('L25','tam')],[5,'songsong','Song song','Song song',S('L26')-.1],[5,'vuonggoc','Vuông góc','Vuông góc',a_('L26','ký',2)],[5,'dongdang','Đồng dạng','Đồng dạng',S('L27')-.1],[5,'bangnhau','Bằng nhau','Hai hình|bằng nhau',a_('L27','còn')],
[5,'bk','Bán kính','Bán kính',S('L28')-.1],[5,'dk','Đường kính','Đường kính',a_('L28','dê')],[5,'pi','Số Pi','Số Pi',a_('L28','và')],[5,'dt','Diện tích','Diện tích',S('L29')-.1],[5,'tt','Thể tích','Thể tích',a_('L29','vê')],[5,'do','Độ','Độ',a_('L29','còn')],
[6,'xbar','Số trung bình','Số|trung bình',S('L31')-.1],[6,'mo','Mốt','Mốt',a_('L31','em')],[6,'me','Trung vị','Trung vị',a_('L31','em',2)],[6,'pa','Xác suất của A','Xác suất|của A',a_('L31','và')],[6,'na','Số phần tử của A','Số phần tử|của A',S('L32')-.1]
].map((q,i)=>({grp:q[0],gl:q[1],name:q[2],sh:q[3],t:q[4],i}));
const NS=LS.length,CH=[0,'L03','L08','L12','L17','L24','L30'].map(l=>l?S(l)-.3:0);
const RC=A('L21','là')-.12,DL=S('L22')-.1,CMP=S('L10')-.1,TB=S('L33')-.25,FL=A('L35','và')-.15,END=TIMING.lines.at(-1).end+1.5,HI=A('L01','nhưng')-.12,RM=S('L02')-.18;
// ---- chữ ----
const F=(s,f='M',w=800)=>f==='P'?`900 ${s}px Phudu,Mont`:`${w} ${s}px Mont,Cambria Math,Segoe UI Symbol`;
const SY={'∠':['goc',.44],'△':['delta',.42],'Δ':['delta',.42],'∽':['dongdang',.4],'∈':['thuoc',.36],'∉':['kthuoc',.36],'⊂':['tapcon',.36],'∪':['hop',.38],'∩':['giao',.38],'∅':['rong',.38],'⊥':['vuonggoc',.4],'≡':['dongnhat',.36],'ℕ':['N',.42],'ℤ':['Z',.42],'ℚ':['Q',.42],'ℝ':['R_',.42]};
const TK=s=>{const o=[];let b='';for(let i=0;i<s.length;i++){const c=s[i];if(SY[c]){if(b)o.push(b);b='';o.push({c})}else if(c==='√'&&s[i+1]==='('){if(b)o.push(b);b='';const j=s.indexOf(')',i);o.push({q:s.slice(i+2,j)});i=j}else b+=c}if(b)o.push(b);return o};
const bw=c=>{const P=GL[SY[c][0]].flatMap(q=>q.p.map(v=>v[0]));return[Math.min(...P),Math.max(...P)]};
const tw=(k,sz)=>typeof k==='string'?g.measureText(k).width:k.q?g.measureText(k.q).width+sz*.62:(bw(k.c)[1]-bw(k.c)[0])*SY[k.c][1]*sz+sz*.2;
const msr=(s,sz)=>TK(s).reduce((q,k)=>q+tw(k,sz),0);
function dt(s,x,sz,col){g.fillStyle=g.strokeStyle=col;g.lineCap=g.lineJoin='round';for(const k of TK(s)){const w=tw(k,sz);if(typeof k==='string')g.fillText(k,x,0);else if(k.q){g.lineWidth=sz*.095;g.beginPath();g.moveTo(x+sz*.06,-sz*.32);g.lineTo(x+sz*.16,-sz*.38);g.lineTo(x+sz*.3,sz*.04);g.lineTo(x+sz*.46,-sz*.88);g.lineTo(x+w-sz*.04,-sz*.88);g.stroke();g.fillText(k.q,x+sz*.54,0)}else{const[n,m]=SY[k.c],L=bw(k.c)[0];g.lineWidth=sz*('ℕℤℚℝ'.includes(k.c)?.092:.115);GL[n].forEach(q=>{if(n==='vuonggoc'&&q.a)return;g.beginPath();q.p.forEach((v,i)=>g[i?'lineTo':'moveTo'](x+sz*.1+(v[0]-L)*m*sz,-sz*.36-v[1]*m*sz));g.stroke()})}x+=w}return x}
function tx(s,x,y,sz,col,{f='M',w=800,a='center',u=1,al=1,ls=0,max,hi=yel}={}){u=Math.min(1,u);if(u<=0||OUT<=0||al<=0)return 0;const seg=String(s).split('*');g.save();g.font=F(sz,f,w);g.letterSpacing=ls+'px';let W0=seg.reduce((q,p)=>q+msr(p,sz),0);if(max&&W0>max){sz*=max/W0;g.font=F(sz,f,w);W0=max}
 g.globalAlpha*=cl(u*1.6)*OUT*al;g.translate(x,y+(1-bk(u))*sz*.45);let q=a==='center'?-W0/2:a==='right'?-W0:0;g.textBaseline='alphabetic';g.textAlign='left';seg.forEach((p,i)=>{q=dt(p,q,sz,i%2?hi:col)});g.restore();return W0}
const mw=(s,sz,f='M',w=800)=>{g.font=F(sz,f,w);return msr(s,sz)};
function frac(a,b,x,y,sz,col,u=1){tx(a,x,y-sz*.28,sz*.82,col,{u});tx(b,x,y+sz*.86,sz*.82,col,{u});g.save();g.globalAlpha=cl(u*1.6)*OUT;g.fillStyle=col;const w=Math.max(mw(a,sz*.82),mw(b,sz*.82))+14;g.beginPath();g.roundRect(x-w/2,y-sz*.03,w,sz*.1,sz*.05);g.fill();g.restore();return w}
// mũ góc trên ABC
function hat(s,x,y,sz,col,u=1){const w=tx(s,x,y,sz,col,{u});g.save();g.globalAlpha=cl(u*1.6)*OUT;g.strokeStyle=col;g.lineWidth=sz*.1;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-w*.46,y-sz*.82);g.lineTo(x,y-sz*1.14);g.lineTo(x+w*.46,y-sz*.82);g.stroke();g.restore();return w}
// ---- lớp chữ vẽ sau 3D ----
let OV=[];const ov=f=>{const o=OUT;OV.push(()=>{const k=OUT;OUT=o;f();OUT=k})};
const B=(x,y,r,c,o)=>ball(x,y,r*OUT,c,o),TU=(p,r,c,o)=>tube(p,r*OUT,c,o),SL=(x,y,w,h,d,c,o={})=>slab(x,y,w,h,d,c,{...o,s:(o.s??1)*OUT});
const lab=(s,x,y,sz,c,u=1)=>ov(()=>tx(s,x,y+sz*.36,sz,c,{u}));
const say=(s,y,sz,c=cream,o={})=>ov(()=>tx(s,CX,y,sz,c,{max:800,...o}));
const ring=(x,y,rx,ry,r,c,o={})=>TU(Array.from({length:73},(_,i)=>[x+Math.cos(-TAU/4+i/72*TAU)*rx,y+Math.sin(-TAU/4+i/72*TAU)*ry]),r,c,o);
const line=(x0,y0,x1,y1,r,c,o)=>TU([[x0,y0],[x1,y1]],r,c,o);
function cubes(nx,ny,nz,cx,cy,s,rx,ry,col,o={}){const cr=Math.cos(rx),sr=Math.sin(rx),cY=Math.cos(ry),sY=Math.sin(ry);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const q=o.pop?bk(o.pop(i,j,k)):1;if(q<=0)continue;let x=(i-(nx-1)/2)*s,y=((ny-1)/2-j)*s,z=((nz-1)/2-k)*s,x1=x*cY+z*sY,z1=-x*sY+z*cY,y1=y*cr-z1*sr,z2=y*sr+z1*cr;SL(cx+x1,cy-y1,s*.93,s*.93,s*.93,o.col?o.col(i,j,k):col,{rx,ry,z:z2/100+.2,s:q,r:s*.12})}}
const CX=486;
// trục số
function axis(y,n0,n1,x0,x1,{sz=38,u=1,hide=[],c=cream}={}){line(x0-46,y,lp(x0-46,x1+46,u),y,6,c);const X=v=>lp(x0,x1,(v-n0)/(n1-n0));for(let v=n0;v<=n1;v++){if(X(v)>lp(x0-46,x1+60,u))continue;line(X(v),y-13,X(v),y+13,5,c);if(!hide.includes(v))lab(String(v).replace('-','−'),X(v),y+58,sz,c)}return X}
// ---- phần diễn của từng ký hiệu: d(τ = giây từ lúc hiện, m = màu nhóm) ----
const st=(d,t,k=.45)=>cl((d-t)/k);
const VN={A:[[185,985,'1'],[265,1070,'2']],C:[[486,1015,'3']],B:[[707,985,'4'],[787,1070,'5']]};
function venn(m,on,dy=0){ring(345,1010+dy,235,150,9,cream);ring(627,1010+dy,235,150,9,cream);lab('A',150,878+dy,46,cream);lab('B',822,878+dy,46,cream);for(const k in VN)for(const[x,y,s]of VN[k]){const u=on(k);B(x,y+dy,lp(30,40,cl(u)),u>.5?yel:m.b2);lab(s,x,y+dy,36,ink)}}
const stack=(v,y0,r,gap,X,c)=>{for(let k=0;k<v;k++)B(X,y0-k*gap,r,c)};
const DATA=[2,2,3,5,8],SX=i=>220+i*133;
const TR=(x,y,s,r=0)=>[[0,-1],[-.95,.72],[.95,.72]].map(([a,b])=>[x+(a*Math.cos(r)-b*Math.sin(r))*s,y+(a*Math.sin(r)+b*Math.cos(r))*s]);
const tri=(x,y,s,c,r=11,z=0,rot=0)=>{const p=TR(x,y,s,rot);TU([p[0],p[1],p[2],p[0]],r,c,{z})};
const DM={
 cong(d,m){const k=io(st(d,.15,.5));for(let i=0;i<3;i++)B(lp(140,246,k)+i*120,1010,46*bk(st(d,i*.04,.25)),m.b2);for(let i=0;i<2;i++)B(lp(980,606,k)+i*120,1010,46,yel);say('3 *+* 2 = 5',1172,84,cream,{u:st(d,.25,.3)})},
 tru(d,m){const k=st(d,.3,.7);for(let i=0;i<5;i++){const o=i>2?k*k:0;B(246+i*120+o*150,1010+o*700,46,i>2?yel:m.b2)}say('5 *−* 2 = 3',1172,84,cream,{u:st(d,.2,.3)})},
 nhan(d,m){for(let j=0;j<2;j++)for(let i=0;i<3;i++)B(366+i*120,945+j*112,46*bk(st(d,.1+j*.28+i*.05,.3)),j?yel:m.b2);say('2 *×* 3 = 6',1190,84,cream,{u:st(d,.25,.3)})},
 chia(d,m){const k=io(st(d,.2,.5));for(let i=0;i<6;i++){const n=Math.floor(i/2);B(CX+(i-2.5)*100+(n-1)*64*k,1010,42,n===1?yel:m.b2)}say('6 *÷* 2 = 3',1172,84,cream,{u:st(d,.25,.3)})},
 bang(d,m){for(let i=0;i<5;i++){B(150+i*68,1010,31*bk(st(d,.1+i*.04,.3)),i>2?yel:m.b2);B(550+i*68,1010,31*bk(st(d,.35+i*.04,.3)),m.b2)}say('3 + 2 *=* 5',1172,84,cream,{u:st(d,.4,.35)})},
 khac(d,m){for(let i=0;i<3;i++)B(218+i*68,1010,31,m.b2);for(let i=0;i<5;i++)B(550+i*68,1010,31*bk(st(d,.2+i*.04,.3)),i>2?yel:m.b2);say('3 *≠* 5',1172,84,cream,{u:st(d,.3,.35)})},
 xapxi(d,m){say('3,14159…  *≈*  3,14',1040,92,cream,{u:st(d,.2)});say('chỉ gần bằng, chưa bằng hẳn',1130,42,cream,{u:st(d,.6),w:700})},
 congtru(d,m){const X=axis(1010,-4,4,150,822),k=io(st(d,.7,.8));for(const s of[-1,1]){const x=X(3*s*k);B(x,1010-Math.sin(k*Math.PI)*70,33,yel,{z:.35})}say('x² = 9  thì  x = *±*3',1188,74,cream,{u:st(d,.35)})},
 phantram(d,m){for(let i=0;i<100;i++){const x=i%10,y=Math.floor(i/10),n=y*10+x;B(178+x*30,930+y*30-10,12.5*bk(st(d,n*.003,.2)),n<25&&d>.45+n*.02?yel:m.b2)}ov(()=>{tx('25*%* =',500,1084,80,cream,{a:'left',u:st(d,.3)});frac('25','100',838,1050,76,cream,st(d,.5))})},
 lon(d,m){cols(5,3,d,m);say('5 *>* 3',1172,84,cream,{u:st(d,.1,.3)})},nho(d,m){cols(3,5,d,m);say('3 *<* 5',1172,84,cream,{u:st(d,.1,.3)})},
 lonbang(d,m){cols(5,d>.75?5:3,d,m);say(d>.75?'5 *≥* 5  cũng đúng':'5 *≥* 3',1172,84,cream,{u:st(d,d>.75?.75:.1,.3)})},nhobang(d,m){cols(d>.75?5:3,5,d,m);say(d>.75?'5 *≤* 5  cũng đúng':'3 *≤* 5',1172,84,cream,{u:st(d,d>.75?.75:.1,.3)})},
 dongnhat(d,m){say('(a + b)² *≡* a² + 2ab + b²',1030,74,cream,{u:st(d,.15)});say('luôn đúng với mọi a, b',1120,44,cream,{u:st(d,.4),w:700})},
 tile(d,m){[1,2,3].forEach((n,i)=>{const k=st(d,.1+i*.25,.3),x=216+i*228;for(let j=0;j<n;j++)B(x,1080-j*54,25*bk(k),m.b2);for(let j=0;j<2*n;j++)B(x+64,1080-j*54,25*bk(cl(k*1.4-j*.08)),yel);if(k>0)ov(()=>{tx('x',x,1144,38,m.b2,{u:k});tx('y',x+64,1144,38,yel,{u:k})})});say('y = 2x',1212,54,cream,{u:st(d,.5)})},
 N(d,m){so(0,d,m)},Z(d,m){so(1,d,m)},Q(d,m){so(2,d,m)},R_(d,m){so(3,d,m)},
 thuoc(d,m){ring(CX,985,330,125,11,cream);lab('ℕ',CX-292,872,56,cream);[[0,-190],[1,-70],[2,180]].forEach(([v,x],i)=>{B(CX+x,985+(i%2?26:-18),38,m.b2);lab(v,CX+x,985+(i%2?26:-18),40,ink)});const k=bk(st(d,.35,.6),1.2),x=lp(980,CX+56,k),y=985-Math.sin(cl(k)*Math.PI)*150-6;B(x,y,44,yel,{z:.4});lab(5,x,y,44,ink);say('5 *∈* ℕ',1200,84,cream,{u:st(d,.7)})},
 kthuoc(d,m){ring(CX-50,985,300,125,11,cream);lab('ℕ',CX-318,872,56,cream);[[0,-190],[1,-70],[2,60],[5,150]].forEach(([v,x],i)=>{x-=30;B(CX+x,985+(i%2?26:-18),38,m.b2);lab(v,CX+x,985+(i%2?26:-18),40,ink)});const h=.75,x=d<h?lp(1120,CX+300,Math.pow(d/h,1.4)):CX+300+62*eo((d-h)/.5),y=985+(d<h?-120*(1-d/h):0);B(x,y,44,yel,{z:.4});lab('−3',x,y,38,ink);say('−3 *∉* ℕ',1200,84,cream,{u:st(d,.8)})},
 tapcon(d,m){ring(CX,985,350,145,11,cream);lab('B',CX+338,858,52,cream);const x=lp(-260,CX-130,bk(st(d,.2,.7),.9));ring(x,990,150,88,9,yel);lab('A',x,876,42,yel);[1,2].forEach((v,i)=>{B(x-52+i*104,990,36,yel);lab(v,x-52+i*104,990,38,ink)});[3,4].forEach((v,i)=>{B(CX+110+i*110,960+i*44,36,m.b2);lab(v,CX+110+i*110,960+i*44,38,ink)});say('A *⊂* B',1212,84,cream,{u:st(d,.6)})},
 hop(d,m){venn(m,()=>st(d,.45,.4),-14);say('A *∪* B = {1; 2; 3; 4; 5}',1214,64,cream,{u:st(d,.6)})},giao(d,m){venn(m,k=>k==='C'?st(d,.25):1-st(d,.05,.3),-14);say('A *∩* B = {3}',1214,64,cream,{u:st(d,.5)})},
 rong(d,m){ring(CX,1000,310,135,11,cream);[0,1,2].forEach(i=>{const k=cl((d-.1-i*.12)/.7);B(CX-110+i*110+(i-1)*k*420,1000-Math.sin(k*2.6)*260+k*k*620,38,m.b2)});say('không có phần tử nào',1018,44,cream,{u:st(d,.8),w:700});say('*∅*  =  { }',1212,72,cream,{u:st(d,.6)})},
 x(d,m){const y=d>A('L18','y')-LS[25].t-.1;say(y?'x + *y* = 10':'*x* + 3 = 7',1020,104,cream,{u:1});say(y?'x, y là số chưa biết':'x là số chưa biết',1120,46,cream,{w:700,u:st(d,.3)})},
 a(d,m){const t=LS[26].t+.1,h=T>=A('L18','xê')-.1?2:T>=A('L18','bê')-.1?1:0;ov(()=>{const p=['a','x² + ','b','x + ','c',' = 0'],W0=mw(p.join(''),88);let x=CX-W0/2;p.forEach((s,i)=>{const on=i===h*2;x+=tx(s,x,1030,88,i%2?cream:on?yel:cream,{a:'left',u:st(d,.05,.3)})})});say('a, b, c là số đã cho sẵn',1120,46,cream,{w:700,u:st(d,.4)})},
 x2(d,m){const k=st(d,.5,.5);cubes(3,3,1,CX,985,82,0,0,m.b2,{pop:(i,j)=>j===2?1:cl(k*2-(1-j)*.7),col:(i,j)=>j===2?yel:m.b2});lab('x',CX,1142,50,yel);if(k>.6)lab('x',CX-168,985,50,yel);say('x*²* = x · x',1222,64,cream,{u:st(d,.5)})},
 x3(d,m){const k=st(d,.25,.8),r=io(st(d,.05,.6));cubes(3,3,3,CX,980,lp(82,66,r),.42*r,-.6*r,m.b2,{pop:(i,j,q)=>q===0?1:cl(k*2-(q-1)*.8),col:(i,j,q)=>q===0?yel:q===1?'#FFFFFF':m.b2});say('x*³* = x · x · x',1222,64,cream,{u:st(d,.5)})},
 an(d,m){for(let i=0;i<5;i++){const x=CX+(i-2)*140,u=bk(st(d,.1+i*.08,.3));if(i===3){lab('…',x,985,70,cream,u);continue}B(x,985,50*u,yel);lab('a',x,980,56,ink,u)}say('n thừa số a nhân với nhau',1096,44,cream,{w:700,u:st(d,.4)});say('2*³* = 2 · 2 · 2 = 8',1200,64,cream,{u:st(d,.3)})},
 can2(d,m){cubes(3,3,1,300,1020,74,0,0,m.b2,{col:(i,j)=>j===2&&d>.35?yel:m.b2,pop:()=>st(d,0,.3)});ov(()=>{tx('√(9) = *3*',640,1020,84,cream,{u:st(d,.2,.35)});tx('vì 3² = 9',640,1100,48,cream,{w:700,u:st(d,.45,.35)})})},
 can3(d,m){cubes(3,3,3,300,1010,62,.42,-.6,m.b2,{col:(i,j,k)=>j===2&&k===0&&d>.35?yel:m.b2});ov(()=>{tx('√(27) = *3*',662,1020,84,cream,{u:st(d,.2,.35)});tx('3',506,968,44,cream,{u:st(d,.2,.35)});tx('vì 3³ = 27',650,1100,48,cream,{w:700,u:st(d,.45,.35)})})},
 gttd(d,m){const X=axis(1040,-4,4,150,822),k=io(st(d,.3,.6)),pts=Array.from({length:31},(_,i)=>{const u=i/30*k;return[X(-3+3*u),1025-Math.sin(u*Math.PI)*120]});B(X(-3),1040,30,yel,{z:.3});if(k>.02)TU(pts,9,yel,{z:.3});lab('3 đơn vị',X(1.6),950,42,yel,st(d,.4));say('*|*−3*|* = 3',1200,80,cream,{u:st(d,.35)})},
 phanso(d,m){for(let i=0;i<4;i++)SL(196+i*138,1000,128,128,60,i<3&&d>.25+i*.13?yel:m.b2,{s:bk(st(d,i*.05,.3)),r:18});ov(()=>frac('*3*','4',800,1000,96,cream,st(d,.35)));say('lấy 3 trong 4 phần bằng nhau',1150,44,cream,{w:700,u:st(d,.5)})},
 delta(d,m){say('*Δ* = b² − 4ac',990,96,cream,{u:st(d,.2)});ov(()=>[['Δ > 0','hai nghiệm phân biệt'],['Δ = 0','nghiệm kép'],['Δ < 0','vô nghiệm']].forEach(([a,b],i)=>{const u=st(d,.8+i*.45),y=1076+i*62;tx(a,170,y,48,yel,{a:'left',u});tx(b,360,y,46,cream,{a:'left',u,w:700})}))},
 vocuc(d,m){say('1, 2, 3, 4, 5, …',1040,84,cream,{u:st(d,.3)});say('đếm mãi không hết',1130,46,cream,{w:700,u:st(d,.6)})},
 doan(d){big3('AB','đoạn thẳng AB',d)},goc(d){ov(()=>{tx('*∠*ABC',300,1060,92,cream,{u:st(d,.1)});tx('hay',520,1050,44,cream,{w:700,u:st(d,.25)});hat('ABC',680,1060,92,cream,st(d,.25))});},tamgiac(d){big3('*△*ABC','ba đỉnh A, B, C',d)},
 songsong(d,m){const k=eo(st(d,.1,.9));line(CX-400*k,1040,CX+400*k,960-0,11,m.b2);line(CX-400*k,1120,CX+400*k,1040,11,m.b2);lab('a',842,914,50,cream,st(d,.5));lab('b',842,1086,50,cream,st(d,.5));const q=(d*.35)%1;B(lp(CX-360,CX+360,q),lp(1076,1004,q),24,yel,{z:.3});say('a *//* b :  không bao giờ cắt nhau',1204,48,cream,{u:st(d,.6)})},
 vuonggoc(d,m){line(180,1090,lp(180,790,eo(st(d,.1,.5))),1090,11,m.b2);const k=bk(st(d,.35,.5));line(CX,1090,CX,1090-210*k,11,m.b2);if(d>.7)TU([[CX+52,1086],[CX+52,1038],[CX+4,1038]],7,yel,{z:.1,u:st(d,.7,.3)});lab('90°',CX+118,1010,48,yel,st(d,.8));lab('a',CX-46,900,50,cream,st(d,.6));lab('b',820,1090,50,cream,st(d,.4));say('a *⊥* b',1208,76,cream,{u:st(d,.6)})},
 dongdang(d,m){tri(270,1008,82*bk(st(d,.1)),yel);tri(660,975,138*bk(st(d,.35,.6)),m.b2,12);say('△ABC *∽* △DEF',1156,64,cream,{u:st(d,.5)});say('cùng hình dạng, khác kích thước',1218,40,cream,{w:700,u:st(d,.9)})},
 bangnhau(d,m){const k=io(st(d,.9,.8)),x=lp(270,692,k);tri(692,978,116,m.b2,13);tri(x,978,116,yel,13,.35,k*TAU);say('△ABC *=* △DEF',1156,64,cream,{u:st(d,.4)});say('đặt chồng lên nhau thì trùng khít',1218,40,cream,{w:700,u:st(d,1.1)})},
 bk(d,m){ring(CX,1040,180,180,11,cream);B(CX,1040,17,cream);const k=eo(st(d,.15,.4)),a=-.6;line(CX,1040,CX+Math.cos(a)*172*k,1040+Math.sin(a)*172*k,11,yel,{z:.2});lab('R',CX+62,948,60,yel,st(d,.3))},
 dk(d,m){ring(CX,1040,180,180,11,cream);const k=eo(st(d,.1,.45)),a=lp(-.6,0,ss(d/.6));line(CX-Math.cos(a)*172*k,1040-Math.sin(a)*172*k,CX+Math.cos(a)*172,1040+Math.sin(a)*172,11,yel,{z:.2});B(CX,1040,17,cream,{z:.25});lab('d = 2R',CX,984,60,yel,st(d,.35))},
 pi(d,m){const D_=190,r=D_/2,L_=Math.PI*D_,k=io(st(d,.35,1.6)),x0=CX-L_/2,x=x0+L_*k,y=990;line(x0,y+r+14,x0+L_,y+r+14,6,cream);if(k>.01)line(x0,y+r+14,x,y+r+14,11,yel,{z:.15});ring(x,y,r,r,10,cream,{z:.2});const a=Math.PI/2+k*TAU;line(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,9,yel,{z:.2});for(let i=0;i<=3;i++)line(x0+i*D_,y+r+2,x0+i*D_,y+r+30,5,cream);ov(()=>{for(let i=0;i<3;i++)tx('d',x0+(i+.5)*D_,y+r+66,40,cream,{u:st(d,.5+i*.45)})});say('1 vòng = 3 lần d và một chút nữa',1218,44,cream,{w:700,u:st(d,1.2)});},
 dt(d,m){const k=st(d,.1,.6);cubes(5,3,1,CX,1010,72,0,0,m.b2,{pop:(i,j)=>cl(k*2.4-(i+j)*.22),col:()=>yel});lab('a',CX,1146,46,cream);lab('b',CX+216,1010,46,cream);say('S = a · b',1226,64,cream,{u:st(d,.3)})},
 tt(d,m){const k=st(d,.05,.7);cubes(4,3,3,CX,1000,60,.42,-.6,m.b2,{pop:(i,j,q)=>cl(k*2.4-(2-j)*.6-(q)*.15),col:(i,j,q)=>j===2?yel:m.b2});say('V = a · b · c',1222,64,cream,{u:st(d,.3)})},
 do(d,m){const a=-Math.PI/2*io(st(d,.25,.8)),x=330,y=1110,l=230;line(x,y,x+l+60,y,11,m.b2);line(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,11,m.b2,{z:.1});if(a<-.05)TU(Array.from({length:21},(_,i)=>[x+Math.cos(a*i/20)*96,y+Math.sin(a*i/20)*96]),8,yel,{z:.15});ov(()=>tx(Math.round(-a*180/Math.PI)+'*°*',640,1020,120,cream,{u:st(d,.1)}))},
 xbar(d,m){const k=io(st(d,.7,.8));let id=0;const mv=[];DATA.forEach((v,i)=>{for(let q=4;q<v;q++)mv.push([i,q])});let n=0;DATA.forEach((v,i)=>{for(let q=0;q<Math.min(v,4);q++)B(SX(i),1150-q*46,21*bk(st(d,.02*i,.25)),m.b2)});const hole=[];DATA.forEach((v,i)=>{for(let q=v;q<4;q++)hole.push([i,q])});mv.forEach(([i,q],j)=>{const[hi,hq]=hole[j],u=io(cl(k*1.5-j*.08));B(lp(SX(i),SX(hi),u),1150-lp(q,hq,u)*46-Math.sin(u*Math.PI)*70,21*bk(st(d,.02*i,.25)),yel,{z:.3})});nums(d,k<.5?DATA:[4,4,4,4,4],k>=.5);},
 mo(d,m){DATA.forEach((v,i)=>stack(v,1150,21,46,SX(i),i<2&&d>.2?yel:m.b2));nums(d,DATA,0,[0,1]);ov(()=>tx('2 xuất hiện nhiều nhất',330,960,44,cream,{w:700,u:st(d,.25),max:520}))},
 me(d,m){DATA.forEach((v,i)=>stack(v,1150,21,46,SX(i),i===2&&d>.2?yel:m.b2));nums(d,DATA,0,[2]);ov(()=>tx('3 đứng chính giữa',330,960,44,cream,{w:700,u:st(d,.25)}))},
 pa(d,m){tui(d,m,0);ov(()=>{tx('P(*A*) =',CX-60,1206,72,cream,{u:st(d,.4)});frac('*3*','10',CX+140,1172,68,cream,st(d,.6))});},
 na(d,m){tui(d,m,1);say('n(*A*) = 3',1206,80,cream,{u:st(d,.3)})}
};
function big3(s,n,d){say(s,1050,110,cream,{u:st(d,.1)});say(n,1140,44,cream,{w:700,u:st(d,.3)})}
function cols(a,b,d,m){const u=bk(st(d,0,.25));for(let i=0;i<5;i++){if(i<a)B(150,860-i*84,36,m.b2);if(i<b)B(822,860-i*84,36,yel)}}
function nums(d,v,yes,hi=[]){v.forEach((q,i)=>ov(()=>tx(q,SX(i),1222,52,yes||hi.includes(i)&&d>.2?yel:cream,{})))}
const EL=[[226,120,86,['0','1','2'],[[180,960],[270,962],[226,1030]]],[320,232,132,['−1','−2'],[[420,955],[440,1035]]],[404,330,176,['½','0,7'],[[620,955],[625,1040]]],[CX,412,218,['√2','π'],[[795,935],[800,1050]]]];
function so(n,d,m){const nm_=['ℕ','ℤ','ℚ','ℝ'];for(let i=0;i<=n;i++){const[x,rx,ry,e,pp]=EL[i],u=i===n?bk(st(d,.05,.5),1.1):1,c=i===n?yel:m.b2;ring(x,1000,rx*u,ry*u,i===n?11:8,c);e.forEach((s,j)=>{const v=i===n?st(d,.25+j*.1,.3):1;lab(s,pp[j][0],pp[j][1],i===n?54:46,i===n?yel:cream,v)})}}
function tui(d,m,q){for(let i=0;i<10;i++){const h=i<3,k=q&&h?1:0;const x=150+i*74.6,y=1010-(h?bk(st(d,.25+i*.08,.35))*(q?0:0):0);B(x,y+(h&&(q||d>.3)?-Math.abs(Math.sin(cl((d-.3-i*.1)/.4)*Math.PI))*70:0),33,h?yel:m.b2)}ov(()=>{tx('A: lấy được viên vàng',150,908,42,yel,{a:'left',w:700,u:q?1:st(d,.2)})});if(q)TU([[118,1056],[118,1074],[332,1074],[332,1056]],7,yel,{u:st(d,.2,.4)})}
// ---- sổ khoá: khoảng hiện của từng ký hiệu, thẻ chương ----
LS.forEach((q,i)=>{const n=LS[i+1];q.end=!n?TB:n.grp!==q.grp?CH[n.grp]:n.t;if(q.gl==='nhobang')q.end=CMP;if(q.gl==='phanso')q.end=RC});
const HK=[];for(let c=1;c<=6;c++){HK.push({t:CH[c]+.12,g:'s'+c,x:CX,y:700,s:215,grp:c});LS.filter(q=>q.grp===c).forEach(q=>{HK.push({t:q.t,g:q.gl,x:CX,y:712,s:hs(q),grp:c,q});if(q.gl==='x')HK.push({t:A('L18','y')-.1,g:'y',x:CX,y:690,s:150,grp:c,q});if(q.gl==='a'){HK.push({t:A('L18','bê')-.1,g:'b',x:CX,y:735,s:190,grp:c,q});HK.push({t:A('L18','xê')-.1,g:'c',x:CX,y:712,s:215,grp:c,q})}})}
function hs(q){return{lon:165,nho:165,lonbang:165,nhobang:165,N:112,Z:112,Q:110,R_:112,thuoc:150,kthuoc:118,tapcon:140,hop:140,giao:140,rong:150,pa:165,na:165,gttd:170,x:210,a:220,do:200,bk:116,dk:112,pi:165,xbar:112,mo:130,me:130,delta:165,tile:165,x2:138,x3:138,can2:165,can3:165,vocuc:200}[q.gl]||175}
HK.sort((a,b)=>a.t-b.t);
const hy=k=>['N','Z','Q','R_','bk','dk','mo','me'].includes(k.g)?640:['hop','giao','thuoc','kthuoc','tapcon','x2','x3','xbar'].includes(k.g)?660:k.y;
function heroDraw(){let i=-1;for(let j=0;j<HK.length;j++)if(HK[j].t<=T)i=j;if(i<0)return;const k=HK[i],p=HK[i-1],n=HK[i+1],m=GR[k.grp],d=T-k.t;const cut=T>=CMP&&T<LS[13].t?1-eo((T-CMP)/.25):T>=RC&&T<DL?1-eo((T-RC)/.25):1;let gone=T>=TB?1-eo((T-TB)/.3):1;if(cut*gone<=.01)return;
 const nw=!p||(p.q&&['nhobang','phanso'].includes(p.q.gl)),u=nw?1:bk(d/.5,1.25),e=nw?bk(d/.45):1,s=(nw?k.s:lp(p.s,k.s,cl(eo(d/.45))))*e*cut*gone,y=nw?hy(k):lp(hy(p),hy(k),eo(d/.45));
 const pop=1+.07*Math.sin(cl(d/.5)*Math.PI),st_=nw?R[k.g]:mix(R[p.g],R[k.g],u),ry=-.3+.24*Math.sin(T*1.15)+ (1-eo(d/.7))*.55,rx=.1+.07*Math.sin(T*.9);
 E.drawHero(st_,CX,y+Math.sin(T*1.7)*5,s*pop,cream,m.acc,{ry,rx,z:.45});
 const X=(a,b,z=0)=>{const x=a*Math.cos(ry)+z*Math.sin(ry);return[CX+x*s*pop,y+Math.sin(T*1.7)*5-(b*Math.cos(rx)+a*Math.sin(ry)*Math.sin(rx))*s*pop]};
 if(k.g==='vocuc'){const t=(d*.45)%1,q=R.vocuc[0].p[Math.floor(t*71)],r=R.vocuc[0].p[Math.floor(t*71)+1],f=t*71%1,[bx,by]=X(lp(q[0],r[0],f),lp(q[1],r[1],f));ball(bx,by,s*.24*bk(d/.4),yel,{z:1})}
 if(['doan','goc','tamgiac'].includes(k.g)){const V=[['A',-.05,.85,0,-62],['B',-.85,-.72,-66,20],['C',.9,-.72,66,20]].slice(0,k.g==='doan'?2:3);V.forEach(([l,a,b,ox,oy],j)=>{const v=bk(st(d,(k.g==='goc'&&j===2||k.g==='doan')?.25:0,.3)),[x,yy]=X(a,b);if(k.g!=='doan'&&j<2||v>0){ball(x,yy,40*(k.g==='tamgiac'?1:j===2||k.g==='doan'?v:1),yel,{z:.6});ov(()=>tx(l,x+ox,yy+oy+16,60,cream,{}))}})}}
// ---- đống ký hiệu đã học rơi xuống đáy khung ----
const slot=i=>{const c=9,r=Math.floor(i/c),x=70+(i%c)*117+(r%2?34:0)+(rnd(i)-.5)*18;return[Math.min(1035,x),1862-r*84+(rnd(i+50)-.5)*14,(rnd(i+9)-.5)*(['cong','nhan','x'].includes(LS[i].gl)?.3:1.1)]};
const PB=[[1,2],[3],[4],[5,6]],NPg=PB.length,PT=PB.map((_,i)=>TB+(FL-TB)*i/PB.length);
function cell(q){const p=PB.findIndex(v=>v.includes(q.grp)),L=LS.filter(o=>PB[p].includes(o.grp)),i=L.indexOf(q),n=L.length,c=n<12?3:4,rows=Math.ceil(n/c),rh=Math.min(212,(1290-425)/rows),k=Math.min(1.25,rh/172);return{p,k,x:c===3?200+(i%c)*286:176+(i%c)*204,y:425+Math.floor(i/c)*rh+48*k,rh}}
const mini=q=>[96+(q.i%9)*97,356+Math.floor(q.i/9)*80];
const acc=q=>q.grp===6||q.grp===1?'#2B50E8':'#E8452C';
function pile(){const cur=T<TB?curG():0;for(const q of LS){const t0=q.end-.02;if(T<t0)continue;const[sx,sy,sr]=slot(q.i),d=T-t0,k=cl(d/.75);let x=sx,y=sy,s=34,r=sr,z=0,ry=.2;
  if(k<1){const v=k*k,h=hy({g:q.gl,y:712});x=lp(CX,sx,eo(k));const b=k<.72?Math.pow(k/.72,2):1-.09*Math.sin((k-.72)/.28*Math.PI);y=lp(h,sy,b);s=lp(hs(q)*.8,34,eo(k*1.3));r=sr*k+(1-k)*k*5;z=.6*(1-k)}
  let c=q.grp===cur||T<TB&&q.grp===cur?cream:GR[q.grp].bg,a2=q.grp===cur?yel:c;if(T<TB){const w=wipe();if(w.on&&q.grp===w.to)c=a2=cream;else if(q.grp!==cur&&(cur)){c=lite(q.grp);a2=c}}
  if(T>=TB){const C=cell(q),on=PT[C.p]-.05+(q.i%20)*.022,off=C.p<NPg-1?PT[C.p+1]-.1:FL,u=io((T-on)/.55),v=C.p<NPg-1?io((T-off)/.4):0,f=io((T-FL-.05-q.i*.008)/.6);c=GR[q.grp].bg;a2=acc(q);
   if(v>0&&C.p<NPg-1){x=lp(C.x,sx,v);y=lp(C.y,sy,v);s=lp(cs(q)*C.k,34,v);r=sr*v}else{x=lp(sx,C.x,u);y=lp(sy,C.y,u);s=lp(34,cs(q)*C.k,bk(cl((T-on)/.6)));r=sr*(1-u);ry=lp(.2,-.12+.12*Math.sin(T*1.3+q.i),u)}
   if(f>0){const[mx,my]=mini(q);x=lp(x,mx,f);y=lp(y,my,f);s=lp(s,(q.gl==='pa'||q.gl==='na'?24:27)*(1+.3*Math.max(0,1-Math.abs(((T-FL-1.6)*7%26)-(q.i%9)-Math.floor(q.i/9))/2)),f);r*=1-f}}
  sym(q.gl,x,y,s,c,a2,{rz:r,ry,z:z-.62})}}
const cs=q=>['pa','na'].includes(q.gl)?40:['mo','me','tile','vocuc'].includes(q.gl)?42:46;
const lite=c=>['','#FF8A73','#8FA6FF','#7FE0B7','#C4A9FF','#FF9CC4','#FFB877'][c];
function curG(){let c=0;for(let i=1;i<=6;i++)if(T>=CH[i])c=i;return c}
// ---- nền ----
function wipe(){for(let c=1;c<=6;c++){const d=T-CH[c];if(d>=0&&d<.7)return{on:1,to:c,u:io(d/.7),x:CX,y:700}}if(T>=RM&&T<RM+.6)return{on:1,u:io((T-RM)/.6),x:540,y:420};if(T>=TB&&T<TB+.6)return{on:1,to:7,u:io((T-TB)/.6),x:540,y:1700};return{}}
function back(){const c=curG(),I='#FFC928',M=cream,at_=c=>c===0?(T>=RM?M:I):GR[c].bg;let col=T>=TB?M:at_(c);const w=wipe();if(w.on){const from=T>=TB?GR[6].bg:c===0?I:c===1?M:GR[c-1].bg;E.bg(from,col,w.u*1750,w.x,w.y)}else E.bg(col)}
// ---- mở đầu ----
const FLO=[['khac',860,610,78,-.2],['pi',880,1090,70,-.1],['can2',175,1480,96,.1],['delta',520,1540,88,-.2],['rong',880,1420,86,.1],['gttd',330,1720,84,.15],['vocuc',760,1730,100,-.1],['lonbang',105,250,70,-.2],['thuoc',560,150,80,.1],['phantram',960,210,72,.2],['congtru',330,205,62,-.15],['songsong',745,300,60,.1],['x2',70,1760,70,.2],['do',1010,1650,60,0]];
function intro(){if(T>RM+.5)return;const k=T<HI?0:io((T-HI)/.45),cc=['#E8452C','#2B50E8','#0A8A5B','#6D3BE0','#DB2F78'];
 FLO.forEach(([n,x,y,s,r],i)=>{const f=k*(i%2?1:-1)*1100,b=Math.sin(T*1.4+i*1.7);const inn=lp(.82,1,bk(cl((T+.12-i*.012)/.5)));sym(n,x+f,y+b*14,s*inn*(1+.16*Math.max(0,Math.sin((T-A('L01','rất')-i*.06)*5))*(T>A('L01','rất')+i*.06&&T<A('L01','rất')+i*.06+.63?1:0)),cc[i%5],ink,{ry:.45*Math.sin(T*.9+i),rz:r+.08*b,z:.3})});
 sym('cong',512-1100*k,452,92*lp(.7,1,bk(cl((T+.2)/.5))),'#E8452C','#E8452C',{ry:.5*Math.sin(T*1.6),z:.4,rad:.24});
 ov(()=>{g.save();g.translate(-1100*k,0);tx('40',62,565,310,'#E8452C',{f:'P',a:'left',ls:-6});tx('KÝ HIỆU',72,735,186,ink,{f:'P',a:'left',max:740});tx('TOÁN HỌC',72,905,186,ink,{f:'P',a:'left',max:800});g.fillStyle=ink;g.beginPath();g.roundRect(72,950,404,96,48);g.fill();tx('LỚP 6 – 9',274,1020,66,'#FFC928',{f:'P'});g.restore()});
 if(k>0){const RW=[['lon','lonbang','x > 3  hay  x ≥ 3 ?'],['hop','giao','hợp  hay  giao ?'],['thuoc','tapcon','thuộc  hay  tập con ?']];RW.forEach(([a,b,s],i)=>{const u=bk(st(T,HI+.15+i*.28,.5)),y=590+i*222,w=T>RM?1-io((T-RM)/.4):1;sym(a,250,y,74*u*w,'#E8452C','#E8452C',{ry:.3*Math.sin(T*2+i)});sym(b,650,y,74*u*w,'#2B50E8','#2B50E8',{ry:-.3*Math.sin(T*2+i)});ov(()=>{const o=OUT;OUT=w;tx(s,450,y+122,42,ink,{w:800,u});OUT=o})});
  ov(()=>{const o=OUT;OUT=T>RM?1-io((T-RM)/.3):1;tx('NHẦM LÀ MẤT ĐIỂM',72,470,104,ink,{f:'P',a:'left',max:810,u:st(T,HI+.1)});OUT=o})}}
const MOR=['cong','khac','xapxi','lonbang','thuoc','hop','can2','delta','pi','vocuc','phantram','N','tamgiac','songsong','x2'];function morph0(){if(T>HI+.35)return;const c=.44,i=Math.floor(T/c),u=i?bk(cl((T-i*c)/.26),1.3):1,k=T<HI?1:1-eo((T-HI)/.3);if(k<.02)return;const a=R[MOR[Math.max(0,i-1)%MOR.length]],b=R[MOR[i%MOR.length]];E.drawHero(u>=1?b:mix(a,b,u),470,1172,118*k*(1+.08*Math.sin(cl((T-i*c)/.26)*Math.PI)),'#E8452C','#2B50E8',{ry:.35*Math.sin(T*2),rx:.1,z:.4})}
let LOGO;const CW=294,CHh=246;function crown(x,y,w,sil){const h=w*CHh/CW;if(!sil){g.drawImage(LOGO,0,0,CW,CHh,x,y,w,h);return}crown.c=crown.c||{};let c=crown.c[sil];if(!c){c=document.createElement('canvas');c.width=CW;c.height=CHh;const q=c.getContext('2d');q.drawImage(LOGO,0,0);q.globalCompositeOperation='source-in';q.fillStyle=sil;q.fillRect(0,0,CW,CHh);crown.c[sil]=c}g.drawImage(c,x,y,w,h)}
function road(){if(T<RM||T>CH[1]+.75)return;const o=T>CH[1]?1-io((T-CH[1])/.45):1,O=OUT;OUT=o;
 ov(()=>{const u=bk(st(T,RM+.2,.5));g.save();g.globalAlpha=o*cl(u*2);g.translate(CX,410);g.scale(u,u);crown(-112,-94,224);g.restore()});
 for(let c=1;c<=6;c++){const u=st(T,RM+.3+c*.12,.45),y=560+(c-1)*122;sym('s'+c,128,y,44*bk(u)*o,GR[c].bg,GR[c].bg,{ry:.3*Math.sin(T*2+c)});ov(()=>tx(GR[c].s,208,y+20,58,ink,{a:'left',u,max:680}))}OUT=O}
// ---- tên ký hiệu + số đếm ----
function heads(){for(let c=1;c<=6;c++){const t=CH[c],e=LS.find(q=>q.grp===c).t;if(T>=t+.2&&T<e){const O=OUT;OUT=1-st(T,e-.2,.18);const L=GR[c].n.split('|');ov(()=>{L.forEach((s,i)=>tx(s,72,1072+i*128,132,cream,{f:'P',a:'left',max:810,u:st(T,t+.35+i*.1,.4)}));tx(LS.filter(q=>q.grp===c).length+' ký hiệu',72,410,52,yel,{a:'left',u:st(T,t+.45)})});OUT=O}}
 for(const q of LS){if(T<q.t||T>=q.end+.02)continue;const d=T-q.t;OUT=1-st(T,q.end-.13,.13);ov(()=>{tx(String(q.i+1).padStart(2,'0'),72,354,60,yel,{f:'P',a:'left'});tx(q.name.toUpperCase().replace(/^X /,'x '),72,466,104,cream,{f:'P',a:'left',max:706,u:cl(.3+st(d,0,.3))})});DM[q.gl](d*(q.end-q.t<1.3?1.55:1),GR[q.grp]);OUT=1}}
function compare(){if(T<CMP||T>=LS[13].t+.02)return;const m=GR[2];OUT=1-st(T,LS[13].t-.15,.15);const r=A('L10','dấu')-.15,r2=A('L10','lớn',2)-.15,e=S('L10')-.1;
 ov(()=>tx('COI CHỪNG MẤT ĐIỂM',72,466,104,yel,{f:'P',a:'left',max:706,u:st(T,e,.3)}));
 [[640,'lon','không lấy số 3',r,0],[1010,'lonbang','lấy cả số 3',r2,1]].forEach(([y,s,n,t,f])=>{const u=st(T,e+.05+f*.35,.4);if(u<=0)return;ov(()=>{tx('x',140,y+24,110,cream,{u});tx('3',392,y+24,110,cream,{u});tx(n,480,y+16,50,yel,{a:'left',u:st(T,t+.5),max:400})});sym(s,266,y-10,58*bk(u)*OUT,cream,yel,{ry:-.25+.15*Math.sin(T*2),z:.4});
  const X=axis(y+110,1,6,130,800,{u:eo(st(T,e+.5+f*.35,.6)),sz:40}),k=eo(st(T,t+.3,.6));if(k>0){line(X(3)+(f?0:34),y+110,lp(X(3)+34,868,k),y+110,12,yel,{z:.15});if(k>.9)TU([[838,y+84],[870,y+110],[838,y+136]],10,yel,{z:.15});if(f)B(X(3),y+110,34*bk(k),yel,{z:.3});else ring(X(3),y+110,27*bk(k),27*bk(k),9,yel,{z:.2})}});OUT=1}
function recap(){if(T<RC||T>=DL+.02)return;const m=GR[4];OUT=1-st(T,DL-.14,.14);ov(()=>tx('GẶP LIÊN TỤC',72,466,104,yel,{f:'P',a:'left',max:706,u:st(T,RC+.05,.3)}));
 [['can2',"√(9) = *3*"],['can3',"√(27) = *3*"],['gttd','|−3| = *3*'],['phanso','']].forEach(([n,t],i)=>{const x=i%2?690:282,y=640+(i>>1)*345,u=st(T,RC+.08+i*.13,.4);if(u<=0)return;SL(x,y+62,384,322,40,'#5A2BC4',{z:-.55,s:bk(u),r:40});sym(n,x,y,78*bk(u)*OUT,cream,yel,{ry:-.2+.25*Math.sin(T*2+i),z:.3});ov(()=>{if(t){tx(t,x+(n==='can3'?12:0),y+178,62,cream,{u});if(n==='can3')tx('3',x+12-mw('√(27) = 3',62)/2+2,y+138,32,cream,{u})}else{tx('b ≠ *0*',x,y+178,62,cream,{u})}})});OUT=1}
// ---- bảng tổng kết + follow ----
function table(){if(T<TB)return;let p=0;PT.forEach((q,i)=>{if(T>=q)p=i});const t=PT[p];
 if(T<FL+.3){const O=OUT;OUT=T>=FL?1-io((T-FL)/.25):p<NPg-1?1-st(T,PT[p+1]-.15,.15):1;if(T>TB+.42)ov(()=>{tx('BẢNG KÝ HIỆU',72,390,92,ink,{f:'P',a:'left'});tx(`${p+1}/${NPg}`,890,390,64,'#E8452C',{f:'P',a:'right'})});LS.forEach(q=>{const C=cell(q);if(C.p!==p)return;const L=q.sh.split('|');ov(()=>L.forEach((s,i)=>tx(s,C.x,C.y+(46*C.k)+36+i*31,30*Math.min(1.12,C.k),ink,{w:700,u:st(T,t+.35+(q.i%20)*.015,.3),max:C.k>1.1?270:200})))});OUT=O}
 if(T>=FL){[['pi',130,1560,92],['can2',420,1690,98],['delta',720,1540,88],['vocuc',930,1720,96],['hop',150,1830,80],['phantram',640,1850,74]].forEach(([n,x,y,s],i)=>sym(n,x,lp(2150,y,bk(st(T,FL+.3+i*.07,.7)))+Math.sin(T*1.5+i*2)*14,s,['#E8452C','#2B50E8','#0A8A5B','#6D3BE0','#DB2F78','#D9600A'][i],ink,{ry:.45*Math.sin(T+i),rz:.12*Math.sin(T*1.2+i*2)}));const u=t=>st(T,FL+t,.45);ov(()=>{tx('HỌC TOÁN',CX,1000,120,'#E8452C',{f:'P',u:u(.6)});tx('THẦY VĂN ALLANCIA',CX,1102,100,ink,{f:'P',max:800,u:u(.72)})});
  const c=A('L35','phô')+.1,pr=1-.08*Math.sin(cl((T-c-.75)/.3)*Math.PI),s=bk(u(.8))*pr;SL(CX,1186,350,96,44,T>c+.9?'#0A8A5B':'#E8452C',{r:52,g:'',s,z:.2});ov(()=>tx(T>c+.9?'Đã follow':'Follow',CX,1204,50,cream,{u:u(.9)}));
 }}
// ---- phụ đề ----
const CUE=[];for(const l of TIMING.lines){let i=0;CP[l.id].forEach(([s,n])=>{CUE.push({t0:l.words[i].start-.06,t1:l.words[i+n-1].end,s});i+=n});if(i!==l.words.length)throw Error(l.id+' lệch số từ')}
CUE.forEach((c,i)=>c.t1=CUE[i+1]&&CUE[i+1].t0-c.t1<.7?CUE[i+1].t0:c.t1+.4);
function capt(){const c=CUE.find(c=>T>=c.t0&&T<c.t1);if(!c)return;const L=c.s.split('|'),sz=Math.min(42,42*766/Math.max(...L.map(s=>mw(s.replace(/\*/g,''),42,'M',700)))),lh=56,w=Math.max(...L.map(s=>mw(s.replace(/\*/g,''),sz,'M',700)))+52,h=L.length*lh+18,y=1380-h,u=bk(cl((T-c.t0)/.18)),x=CX-w/2;g.save();g.globalAlpha=cl(u*1.5);g.fillStyle='rgba(42,21,51,.9)';g.beginPath();g.roundRect(x,y,w,h,26);g.fill();g.restore();let hot=false;L.forEach((s,i)=>{const q=s.split('*'),h0=hot;const o=(h0?'*':'')+s;tx(o,x+w/2,y+51+i*lh,sz,cream,{w:700});if((q.length-1)%2)hot=!hot})}
window.renderAt=t=>{T=t;OUT=1;OV=[];E.begin();back();intro();road();compare();recap();const n=OV.length;
 // tên + diễn (đồ 3D vẽ ngay, chữ xếp hàng)
 const crownLater=()=>{if(T>CH[1]+.5&&T<TB)crown(806,312,84,cream)};heads();pile();table();heroDraw();morph0();E.flush();OUT=1;for(const f of OV)f();OUT=1;crownLater();if(T>=FL){const u=bk(st(T,FL+.6,.5));if(u>0)crown(CX-68*u,850-57*u,136*u)};capt()};
const SFX=[];window.INFO=()=>({end:END,cues:CUE,sym:LS.map(q=>[+q.t.toFixed(3),q.gl,q.grp,+q.end.toFixed(3)]),ch:CH.slice(1),tb:PT,cmp:CMP,fl:FL,hi:HI,rm:RM,sfx:SFX});
await Promise.all([document.fonts.load('900 40px Phudu','ĐỀ'),document.fonts.load('800 40px Mont','ĐỀ'),document.fonts.load('700 40px Mont','ĐỀ')]);LOGO=new Image;LOGO.src='logo.png';await LOGO.decode();window.ready=true;
if(location.hash==='#play'){const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()}
