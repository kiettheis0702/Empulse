// BÓNG DÁNG (người có thật chỉ vẽ bóng, không vẽ mặt) và nền ngoài vũ trụ dùng lại
// cùng hệ tọa độ với nguoi(): hông ở gốc, vai (±78,-164), đầu quanh y=-300
const VIEN={r:'#ffc27a',f:'#ff9a6a',z:'#ff9fd0',m:'#9ff0ff'};
function dang(kieu,x,y,s=1,o={}){const {c='#170d33',rim=VIEN[kieu]||'#ffc27a',dir=1,rot=0,lh=[-120,-20],rh=[120,-20],chan=0,hold,rx=-8,ry=-5,t=T,nghieng=0}=o;let L,R;at(x,y,rot,s*dir,s);g.save();g.rotate(nghieng);
  const ve=k=>{if(chan)for(const d of[-1,1]){limb(d*34,-10,d*42,164,90,90,-1,k,54);path(`M${d*42-26} 178V160Q${d*42-10} 146 ${d*42+14} 150Q${d*42+46} 158 ${d*42+50} 178Z`,k)}
    path('M-60-192C-104-184-112-124-108-60C-106-8-96 12-92 30H92C96 12 106-8 108-60C112-124 104-184 60-192Q0-212-60-192Z',k);L=limb(-74,-156,lh[0],lh[1],118,118,1,k,44);dot(L[0],L[1],22,k);R=limb(74,-156,rh[0],rh[1],118,118,-1,k,44);dot(R[0],R[1],22,k);
    box(-24,-236,48,60,k,14);oval(0,-300,90,94,k);const h=3*sin(t*1.3);
    if(kieu==='r'){oval(0,-316,108,96,k);dot(-90,-262+h*.4,34,k);dot(90,-262-h*.4,34,k);path('M-60 10H60L112 178H-112Z',k)}
    else if(kieu==='f'){path('M-96-318C-92-410 40-424 84-380C104-360 100-330 92-306Z',k)}
    else if(kieu==='z'){path('M-124-352Q0-392 124-352Q132-336 118-332Q0-362-118-332Q-132-336-124-352Z',k);path('M-84-350C-84-440-40-452 0-436C40-452 84-440 84-350Z',k)}
    else{for(let i=0;i<9;i++){const a=PI+i/8*PI;dot(cos(a)*78,-326+sin(a)*66,34,k)}}};
  g.save();g.translate(rx*dir,ry);ve(rim);g.restore();ve(c);if(hold)hold(L,R);g.restore();done()}
// mặt tiểu hành tinh / mặt trăng ở mép dưới, y = đỉnh cong
function matDa(y,c,o={}){const {cx=960,rx=1700,ry=700,seed=3,ho=1}=o;oval(cx,y+ry,rx,ry,dark(c,.18));clip(()=>g.ellipse(cx,y+ry,rx,ry,0,0,TAU),()=>{oval(cx-60,y+ry+46,rx,ry,c);if(ho)for(let i=0;i<13;i++){const x=cx+(rand(seed+i)-.5)*2100,d=60+rand(seed+i*3)*260,r=30+70*rand(seed+i*5),yy=y+d+pow((x-cx)/rx,2)*ry*.55;oval(x,yy,r*1.5,r*.42,dark(c,.28));oval(x+5,yy+r*.1,r*1.25,r*.3,dark(c,.14));Q(()=>g.ellipse(x,yy,r*1.5,r*.42,0,.2,PI-.2));pen(lite(c,.22),5)}});Q(()=>g.ellipse(cx,y+ry,rx,ry,0,PI*1.12,PI*1.88));pen(lite(c,.35),9)}
// đá trôi tiền cảnh: vài khối lớn ở mép khung, trôi chậm
function daTroi(t,o={}){const {c='#2a1c4e',n=4,seed=1,v=26}=o;for(let i=0;i<n;i++){const x=frac(rand(seed+i*3)+t*v*(.6+rand(i))/2600)*2600-340,y=i%2?1010+60*rand(i+seed):60+50*rand(i+seed);rock(x,y,80+90*rand(seed+i*7),{c,seed:seed+i,rot:t*.15*(i%2?1:-1)+i})}}
// một hạt nguyên tử vàng có mặt
function hatVang(x,y,r,o={}){const {c='#ffc83a',mat=1,look=[0,0],mood=0,smile=.6,open=0}=o;glow(x,y,r*2,c,.35);dot(x,y,r,dark(c,.28));dot(x-r*.06,y-r*.08,r*.92,c);oval(x-r*.36,y-r*.5,r*.26,r*.14,'#fff6cf',-.6);if(mat&&r>16){eyes(x,y-r*.08,r*.24,{gap:2.6,look,mood});mouth(x,y+r*.38,r*.5,{smile,open})}}
// mũ hầm mỏ có đèn, đội lên đầu ba() (gọi trong mu)
function muHam(y=0,sang=true){g.save();g.translate(0,y);path('M-126-116C-134-338 134-338 126-116Z','#ffb52e');path('M20-280C100-268 128-200 126-116H66C80-190 60-250 20-280Z','#d98a1a');curve(-92,-150,-88,-220,-44,-256,'#ffe39a',11);box(-140,-128,280,26,'#ffcf5a',13);box(-24,-284,48,160,'#ffd667',14);box(-34,-196,68,56,'#5a3a1a',12);dot(0,-168,25,'#fff6cf');if(sang)glow(0,-168,150,'#fff3c0',.9);g.restore()}
