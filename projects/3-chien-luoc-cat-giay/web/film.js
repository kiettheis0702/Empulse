// 3 chiến lược chiến tranh, kiểu cắt dán giấy 3D. Engine: skill paper-collage-film của @Aygramm_ (three.js).
// Một ý hình: mỗi chiến lược là tấm áp phích dán tường; thất bại thì bị xé, lộ lỗ thủng đỏ hình Việt Nam, máy quay lao qua lỗ sang chiến lược sau.
import {T,GL,set,put,paper,scrap,card,tear,film,whenReady,tx,seg,io,out,inn,mix,h,wallWithHole,items,clamp} from './engine.js';
const LN=Object.fromEntries(TIMING.lines.map(l=>[l.id,l]));
const nz=s=>s.toLowerCase().replace(/[.,:;?!“”]/g,'');
const A=(l,w,n=1)=>{for(const q of LN[l].words)if(nz(q.w)==w&&--n==0)return q.start;throw Error(l+' '+w)};
const S_=l=>LN[l].start,Z_=l=>LN[l].end,END=Z_('L18')+1.7;
const BB={vn_do:[-12,-1,1869,2112],lao:[-283,118,763,1356],kham:[14,1213,756,1849]};   // khung của ba mảnh bản đồ, do prep.py in ra
const PW=2.4,PH=3.2,DZ=13,K=[],SHARP=[],HITS=[],SFX=[],NORTH=[-.65,.95];
const sfx=(t,id,g=1)=>SFX.push({t:+t.toFixed(3),id,gain:g});
// ---------- máy quay: nội dung đặt quanh (0,0) của mỗi trạm; vùng an toàn TikTok = x ±1,08, y -1,05…1,47 khi d=9
const TR=[[0,0],[3.7,0],[7.4,0],[7.4,-5.4],[3.7,-5.4],[0,-5.4],[-3.7,-5.4]];
const V=(t,z,x,y,d,e)=>{const a=x+.15*d/9,b=y-.29*d/9;K.push([t,a,b,z+d,a,b,d,...(e?[e]:[])])};
let cur=[0,0,0];
const den=(t,z,i,d=9,k=.64)=>{t+=.24;const[x,y]=cur;V(t,z,x,y,cur[2]);[cur[0],cur[1]]=TR[i];cur[2]=d-.55;V(t+k,z,cur[0],cur[1],d);SHARP.push([t,t+k]);sfx(t+.05,'swipe-organic',.5)};
const lao=(t,z,d2=9)=>{V(t,z,cur[0],cur[1],cur[2]);const t1=t+.62,t2=t+1.3;K.push([t1,...NORTH,z+.35,...NORTH,9,inn]);V(t2,z-DZ,0,0,d2,out);cur=[0,0,d2-.55];SHARP.push([t,t2]);sfx(t-.02,'whoosh-deep',.8)};
// ---------- tiện ích dán giấy
// x, y, cao tính theo mặt phẳng tường; mảnh càng gần ống kính thì tự thu lại để trên hình vẫn đúng chỗ (raw: giữ nguyên)
const C=(p,f,hh,x,y,z,r,o={})=>{if(!o.raw){z*=.58;const q=TR.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-y)<Math.hypot(a[0]-x,a[1]-y)?b:a),ax=q[0]+.15,ay=q[1]-.29,k=(8.8-z)/8.8;x=ax+(x-ax)*k;y=ay+(y-ay)*k;hh*=k}return card(p,f+'.png',hh,x,y,z,r,o)};
const tu=(p,pre,text,hh,x,y,z,rong,t0,o={})=>{let i=o.from||0,u=0;const ps=[];for(const c of text){if(c==' '){u+=hh*.3;continue}const cao=hh*(/[ẾẤỆẬỐỚỢỤĐẶỦĨÌÚÂ]/.test(c)?1.1:c=='–'?.5:1),w=cao*KT[pre+i];ps.push([i++,u+w/2,cao]);u+=w*.93}
  const rg=typeof rong=='number'&&rong>1?rong:2.08,q=Math.min(1,rg/u);ps.forEach(([k,v,c],j)=>C(p,pre+k,c*q,x+(v-u/2)*q,y+(h(k+pre.charCodeAt(0))-.5)*.05,z+j*.02,(h(k*3+pre.charCodeAt(1))-.5)*.14,{in:t0+j*(o.st||.05),d:.14,...o}));sfx(t0,'pop-hand',.55);sfx(t0+.1,'card-place',.7)};
const D=(p,f,hh,x,y,z,r,t,o={})=>{sfx(t+.1,'card-place',.9);return C(p,f,hh,x,y,z,r,{in:t,...o})};
const nen=(p,x,y,L,sd)=>{ // giấy nền quanh một trạm
  const P=[[-1.05,1.75,2.5],[1.25,1.95,2.3],[.1,.25,3.1],[-1.1,-1.9,2.4],[1.2,-1.75,2.4],[.2,-2.75,2.6],[1.9,.1,1.9]];
  L.forEach((f,i)=>{if(!f)return;const q=P[i%7];scrap(p,f+'.png',q[2]*(.92+.2*h(sd+i)),x+q[0]+(h(sd+i*3)-.5)*.3,y+q[1]+(h(sd+i*5)-.5)*.3,-.02+.022*i+.004*(sd%5),(h(sd+i*7)-.5)*.3,.05)})};
const nen0=(p,L,sd)=>{ // giấy nền quanh áp phích: không được lấn vào lỗ thủng
  const Q=[[-1.15,1,2.4],[1.35,1,2.2],[-1,0,1.7,.35],[1,0,1.7,-.2],[-1.2,-1,2.3],[1.3,-1,2.4],[.2,1,2.2],[.1,-1,2.4]];
  L.forEach((f,i)=>{if(!f)return;const q=Q[i],w=q[2]*(.92+.16*h(sd+i)),t=tx(f+'.png');whenReady(()=>{const hh=w*t.image.height/t.image.width,r=(h(sd+i*7)-.5)*.14,z=-.02+.018*i;const m=paper(t,w,hh,{bend:.05});q[1]?put(p,m,q[0]+(h(sd+i*3)-.5)*.3,q[1]*(1.5+hh/2),z+(i>5?-.03:0),r):put(p,m,q[0]*(1.12+w/2),q[3]+(h(sd+i)-.5)*.4,z,r)})})};
const gan=(p,x,y,f,w,r,z=3.1)=>{const t=tx(f+'.png');whenReady(()=>{const m=paper(t,w,w*t.image.height/t.image.width,{bend:.12});m.castShadow=false;put(p,m,x,y,z,r)})};     // mảnh sát ống kính, nhoè
const tape=(p,x,y,z,r)=>whenReady(()=>{const m=new T.Mesh(new T.PlaneGeometry(.5,.16),new T.MeshStandardMaterial({color:'#e2cf9a',transparent:true,opacity:.7,roughness:.5}));m.receiveShadow=true;put(p,m,x,y,z,r)});
const REDS=[];
const tuong=(z,from,to,ap,atear,opt={})=>{const s=set(0,0,z,from,to);const red=new T.Group();s.add(red);whenReady(()=>put(red,paper(tx('redbg.jpg'),5,5.4),0,0,-.5));
  wallWithHole(s,'#1b1817',1.85,-2.7,-.05,30,26,0,0,PW*.95,PH*.95);const te=tear(s,ap,PW,PH,0,0,.13,atear);for(const[a,b,r]of[[-1.15,1.52,.75],[1.15,1.52,-.7],[-1.15,-1.52,-.8],[1.15,-1.52,.72]])tape(s,a,b,.17,r);REDS.push({red,t:opt.drop??1e9});s.te=te;return s};
const nut=(t,sz=.05)=>HITS.push([t,sz]);
const xong=t=>{nut(t,.05);nut(t+.4,.03);sfx(t-.02,'rip',1.25);sfx(t+.1,'soft-hit-heavy',.8)};

// ================= MỞ ĐẦU
const Z0=0,Z1=-DZ,Z2=-2*DZ,Z3=-3*DZ,Z4=-4*DZ;
const dH=Z_('L02')-.62;
const tear1=Z_('L06')-1.25,tear2=Z_('L11')-1.25,tear3=A('L16','thất')-.1;
const d1=tear1+1.12,d2=tear2+1.12,d3=Math.max(tear3+1.5,Z_('L16')-.75);
const H=tuong(Z0,-9,dH+.72,'a0',{at:-50,startTorn:true},{drop:dH-.1});
nen0(H,['bai0','t_danang','t_star2','red','t_tet3','bai1','red','black'],3);
gan(H,-1.25,-2.0,'t_star2',1.9,.2);gan(H,1.3,2.0,'red',1.5,-.3,2.9);
{const e=A('L01','chiến',2)-.15,o={in:-9,kout:'U',od:.35};
D(H,'d_2k9',.29,-.02,1.3,.55,-.02,-9,{out:A('L01','nhưng')-.1,kout:'U'});D(H,'d_pb',.2,.02,.97,.6,.02,-9,{out:A('L01','nhưng')-.05,kout:'U'});
tu(H,'ba','3',1.02,-.76,.36,.7,.3,-9,{out:e,kout:'fly'});tu(H,'cl','CHIẾN',.42,.4,.6,.75,.27,-9,{out:e,kout:'fly'});tu(H,'cl','LƯỢC',.42,.4,.12,.78,.3,-9,{from:5,out:e+.03,kout:'fly'});
for(const[f,x,k]of[['kennedy2',-.72,0],['johnson',.02,.05],['nixon2',.74,.1]])C(H,f,1.12,x,-1.22,1.1+k*4,(x)*-.05,{in:-9,kin:'none',pivot:'bottom',out:A('L01','cục')-.25+k,kout:'D'});
// ba tấm thẻ chiến lược dán đè lên, rồi tráo nhau
const th=[['the1','đặc',1,.5],['the2','cục',1,-.12],['the3','việt',1,-.74]],tr=A('L01','dễ',2)-.35,Y=[.5,-.12,-.74],P1=[1,2,0],P2=[2,0,1];
th.forEach(([f,w,n,y],i)=>{const t=A('L01',w,n)-(i<2?.32:.08);nut(t+.17,.035);D(H,f,.68,(i-1)*.05,y,.9+i*.12,[-.04,.03,-.02][i],t,{out:S_('L02')-.12+i*.04,kout:i%2?'R':'L',
  live:(m,s)=>{let k1=io(seg(s,tr,tr+.32)),k2=io(seg(s,tr+.4,tr+.72));if(k1<=0)return;const y0=Y[i],y1=Y[P1[i]],y2=Y[P2[i]];m.position.y+=mix(mix(y0,y1,k1),y2,k2)-y0;m.position.x+=.3*(i-1||.6)*Math.sin(Math.PI*k1)-.3*(i-1||-.6)*Math.sin(Math.PI*k2);m.position.z+=.35*i*Math.sin(Math.PI*(k2>0?k2:k1))}})});
sfx(tr,'card-slide-1',.9);sfx(tr+.4,'card-slide-2',.9);
tu(H,'dn','DỄ NHẦM',.52,0,1.14,1.5,.285,A('L01','nhầm')-.1,{out:S_('L02')-.05,kout:'fly'});
D(H,'de',1.35,.5,-.42,1.75,.09,A('L01','bài')-.12,{kin:'right',out:S_('L02')+.02,kout:'R'});tu(H,'ch','9+',.52,.5,-.5,2.0,.38,A('L01','lịch')-.05,{out:S_('L02'),kout:'R'});}
{const L=[['k1','thời',1],['k2','lực',1],['k3','âm',1],['k4','thủ',1],['k5','thắng',1]];L.forEach(([f,w,n],i)=>D(H,f,.4,[-.32,.28,-.25,.3,-.05][i],1.2-i*.5,.5+i*.08,[-.05,.04,.05,-.05,.03][i],A('L02',w,n)-.12,{out:dH-.38+i*.04,kout:i%2?'R':'L'}));}
cur=[0,0,9.2];K.push();V(-.1,Z0,0,0,9.35);cur=[0,0,8.75];lao(dH,Z0);

// ================= khung chung cho ba chiến lược
function chuong(n,z,from,to,ap,te){const s=tuong(z,from,to,ap,{at:te,hand:'hand.png',grip:[-.22,.33]},{drop:te+1.05+(n==3?d3-tear3-1.12:0)});
  const F=[null,[['bai0','t_rao','red','t_lang','bai1','black'],['t_h21d','red','bai2','black','t_ap','bai0'],['red','bai1','t_ap','bai2','red','t_rao'],['bai2','t_chong','black','red','t_h21d','bai1'],['black','bai0','cream','t_rao','red','t_lang']],
    [['t_star2','bai1','red','bai2','t_tet3','black'],['red','t_danang','bai0','t_star2','black','bai1'],['bai1','red','black','t_tet3','bai2','red'],['t_danang','bai2','bai1','red','t_lang','black'],['bai0','black','red','t_star2','bai2','t_tet3']],
    [['bai2','t_lao1','red','black','t_tet3','bai0'],['t_lao1','bai1','black','red','bai2','t_h21d'],['red','t_tet3','bai1','bai0','t_lao1','black'],['bai0','red','cream','t_lao1','bai1','t_star2'],['t_h21d','bai2','red','bai1','black','t_lao1']]][n];
  F.forEach((L,i)=>nen(s,...TR[i+1],L,n*20+i*7));nen(s,...TR[6],['red','bai1','black','bai2','t_lao1','red'],n*9);nen0(s,[['bai1','red','t_rao','black','bai0','t_ap','black','red'],['red','t_danang','bai2','red','t_tet3','bai1','bai0','black'],['bai2','black','red','bai0','red','t_lao1','t_tet3','bai1']][n-1],n*11);
  for(const[i,f,x,y,w,r]of[[0,'red',-1.35,2.05,1.5,.3],[1,'bai1',1.35,-2.05,1.7,-.2],[2,'black',-1.3,-2.05,1.8,.15],[3,'red',1.35,-2.1,1.7,.2],[4,'t_lang',-1.3,-2.1,1.7,-.2],[5,'bai0',1.35,2.0,1.5,.3]])gan(s,TR[i][0]+x,TR[i][1]+y,f,w,r);
  return s}
// tên chiến lược trên áp phích
const thang=(s,l,t1,dy=0)=>{const t=A(l,'thắng')-.1,o={out:t1,kout:'R'};nut(t+.17,.05);sfx(t+.1,'punch-heavy',.45);C(s,'saod',1.15,.02,-.12+dy,.7,-.1,{in:t-.12,...o,live:(m,q)=>{m.rotation.z+=.05*Math.sin(q*3)}});D(s,'d_tl',.24,.02,-.18+dy,1.0,-.02,t+.05,o)};
function ten(s,n,l,pre,dong,yr,ytxt,tout){const w=nz(LN[l].words[0].w);const t=A(l,w);nut(t+.1,.05);sfx(t+.05,'thud-dull',.9);D(s,'so'+n+'0',.52,-.8,1.2,.6,-.08,t-.08,{out:tout});
  n==3?(D(s,'d_cl',.27,.24,1.24,.55,.02,A(l,'chiến')-.1,{out:tout}),D(s,'d_ct2',.21,.57,.24,.9,.02,A(l,'chiến',2)-.1,{out:tout})):D(s,n==2?'d_ct':'d_ct2',.27,.24,1.24,.55,.02,A(l,'chiến',2)-.1,{out:tout});let f=0;dong.forEach((q,i)=>{tu(s,pre,q,.46,q.length<5?-.6:.02,(n==3?.74:.7)-i*.46,.7+i*.1,q.length>7?.285:.3,A(l,{1:'đặc',2:'cục',3:i?'hóa':'nam'}[n])-.12,{from:f,out:tout});f+=q.replace(/ /g,'').length});
  const ty=A(l,'năm',1);tu(s,yr,ytxt,.36,0,-.8,.6,.232,ty+.1,{out:Z_(l)+.9,st:.12})}
// "thực dân mới"
function banchat(s,l,anh){const[x,y]=TR[2];D(s,'d_xl',.2,x-.02,y+1.3,.5,-.02,A(l,'xâm')-.25);const t=A(l,'thực')-.1;nut(t+.2,.04);tu(s,'tm','THỰC DÂN',.46,x,y+.86,.6,.275,t);tu(s,'tm','MỚI',.5,x+.02,y+.36,.7,.36,A(l,'mới')-.1,{from:7});C(s,anh,1.05,x+.02,y-.5,.35,.03,{in:t-1.6,kin:'up',d:.3});}

// ================= 1. ĐẶC BIỆT
const c1=chuong(1,Z1,dH-.15,d1+.72,'a1',tear1);
ten(c1,1,'L03','db',['ĐẶC BIỆT'],'y1','1961–1965',A('L06','ấp',1)-.3);
{const s=c1,[x1,y1]=TR[1];den(A('L04','tổng')-.65,Z1,1);
D(s,'d_tt',.23,x1-.05,y1+1.28,.5,-.02,A('L04','tổng')-.05);for(const[f,g,w,x,z]of[['kennedy2','d_ken','ken-nơ-đi',-.5,.5],['johnson','d_john','giôn-xơn',.5,.95]]){const t=A('L04',w)-.18;sfx(t,'page-turn-crisp',.8);C(s,f,1.98,x1+x,y1-1.0,z,x*-.05,{in:t,kin:'fold',pivot:'bottom',d:.3});D(s,g,.2,x1+x*1.02,y1-.86,z+.6,x*.06,t+.18)}
den(A('L04','chiến')-.5,Z1,2);banchat(s,'L04','p_lang');
const[x3,y3]=TR[3];den(A('L04','sử')-.45,Z1,3);C(s,'p_h21b',1.4,x3,y3-.12,.3,-.02,{in:A('L04','sử')-.4,kin:'none'});D(s,'d_sg',.23,x3,y3+1.28,.55,.015,A('L04','quân')-.1);
tu(s,'cy','CHỦ YẾU',.5,x3,y3+.84,.8,.31,A('L04','chủ')-.1);nut(A('L04','chủ')+.2,.05);D(s,'d_cv',.4,x3-.48,y3-.5,.95,-.06,A('L04','cố')-.12);D(s,'d_vk',.18,x3+.02,y3-.85,1.15,.02,A('L04','vũ')-.1);
const tv=A('L04','vũ')-.1;C(s,'h21d',.62,x3+.35,y3+.12,1.7,.04,{in:tv,kin:'right',d:.7,live:(m,s)=>{m.position.y+=.04*Math.sin(s*5);m.position.x-=.12*(s-tv)}});sfx(tv,'whoosh-swish-large',.5);
const[x4,y4]=TR[4];den(A('L05','với')-.5,Z1,4);D(s,'d_am',.26,x4-.62,y4+1.27,.5,-.05,A('L05','âm')-.12);D(s,'d_nv1',.29,x4-.03,y4+.86,.6,-.015,A('L05','dùng')-.12);D(s,'d_nv2',.29,x4+.03,y4+.5,.7,.02,A('L05','đánh')-.12);nut(A('L05','đánh'),.04);C(s,'p_vnch',1.25,x4,y4-.4,.35,.03,{in:A('L05','âm'),kin:'up',d:.3});
const[x5,y5]=TR[5];den(A('L05','mỹ')-.35,Z1,5);const tb=A('L05','trực')-.2;
C(s,'p_rao',1.3,x5-.02,y5+.3,.3,-.03,{in:A('L05','chính')-.4,kin:'none',out:tb,kout:'U'});D(s,'d_dd',.32,x5-.4,y5+1.22,.6,-.04,A('L05','dồn')-.12,{out:tb,kout:'L'});const ta=A('L05','ấp')-.12;nut(ta+.15,.05);
tu(s,'ac','ẤP CHIẾN',.44,x5,y5+.72,1.0,.275,ta,{out:tb+.02,kout:'fly'});tu(s,'ac','LƯỢC',.44,x5+.1,y5+.26,1.1,.29,ta+.35,{from:7,out:tb+.05,kout:'fly'});C(s,'chong',.95,x5+.02,y5-1.0,.9,0,{in:A('L05','lập')-.1,kin:'fold',pivot:'bottom',d:.28,out:A('L05','thiết')-.25,kout:'D'});C(s,'rao',.62,x5,y5-1.32,1.5,0,{in:ta,kin:'fold',pivot:'bottom',d:.28});sfx(ta-.1,'page-turn-crisp',.8);
C(s,'h21d',.82,x5+.02,y5+.86,1.2,-.03,{in:tb+.02,kin:'right',d:.6,live:(m,s)=>{m.position.y+=.05*Math.sin(s*5)}});sfx(tb,'whoosh-swish-large',.6);D(s,'d_tt1',.27,x5,y5+.36,1.0,.02,A('L05','trực')-.02);
const tx_=A('L05','thiết')-.3;C(s,'xe',.98,x5-.02,y5-.5,1.3,.02,{in:tx_,kin:'left',d:.4,live:(m,s)=>{m.position.y+=.015*Math.sin(s*40)}});D(s,'d_tx',.29,x5+.02,y5+.02,1.55,-.02,A('L05','thiết')-.02);sfx(tx_+.4,'thud-dull',.6);
den(S_('L06'),Z1,0);thang(s,'L06',A('L06','ấp')-.3);for(const[f,w,n,hh,x,y,r]of[['v_ab','ấp',1,.3,.02,1.2,-.03],['v_bg','bình',1,.5,.28,.66,.03],['v_bag','ba',2,.29,.18,.08,-.03],['v_dx','đồng',1,.5,.28,-.46,.03]]){const t=A('L06',w,n)-.12;nut(t+.17,.05);sfx(t+.12,'punch-heavy',.45);D(s,f,hh,x,y,.45+.1*(1.2-y),r,t,{out:tear1+1.0,kout:'R'})}
xong(tear1);V(tear1-.1,Z1,0,0,8.6);cur=[0,0,8.35];lao(d1,Z1);}

// ================= 2. CỤC BỘ
const c2=chuong(2,Z2,d1-.2,d2+.72,'a2',tear2);
const guc=(s,l,z,cu)=>{const[x,y]=TR[1];den(S_(l)-.5,z,1);const t=A(l,'thất'),o={out:A(l,'dưới')-.1,kout:'fly'};D(s,cu,.8,x,y+.78,.5,-.04,t-.55,o);tu(s,'tb','THẤT BẠI',.52,x,y+.08,.95,.285,t-.08,{...o,out:o.out+.05});nut(t+.1,.06);sfx(t,'punch-heavy',.6)};
ten(c2,2,'L07','cb',['CỤC BỘ'],'y2','1965–1968',A('L11','vạn',1)-.3);
{const s=c2,[x1,y1]=TR[1];guc(s,'L08',Z2,'the1');
let t=A('L08','tổng')-.1;sfx(t,'page-turn-crisp',.8);C(s,'johnson',1.75,x1,y1-1.0,.7,0,{in:t,kin:'fold',pivot:'bottom',d:.3});D(s,'d_john',.27,x1+.05,y1-.82,1.4,-.03,A('L08','giôn-xơn')-.1);t=A('L08','chiến',2)-.15;nut(t+.17,.05);D(s,'the2',.76,x1,y1+1.08,.6,.02,t);
den(A('L09','đây')-.5,Z2,2);banchat(s,'L09','p_star2');
const[x3,y3]=TR[3],tc=A('L09','quân',4)-.1;den(A('L09','được')-.45,Z2,3);
const to=(m,s)=>{const k=out(seg(s,tc,tc+.25));m.scale.multiplyScalar(1+.16*k);m.position.z+=.3*k};
D(s,'d_qm',.36,x3,y3+1.22,.6,-.02,A('L09','quân',1)-.1);C(s,'linh2',1.5,x3+.32,y3-1.08,.8,0,{in:A('L09','quân',1)-.15,kin:'up',d:.35,pivot:'bottom',live:to});C(s,'linh1',1.45,x3-.55,y3-1.1,.95,0,{in:A('L09','quân',1)+.05,kin:'up',d:.35,pivot:'bottom',live:to});
D(s,'d_dm',.21,x3-.02,y3+.86,.6,.02,A('L09','đồng')-.12,{out:tc-.1,kout:'L'});D(s,'d_sg',.21,x3+.04,y3+.56,.62,-.02,A('L09','sài')-.3,{out:tc-.1,kout:'R'});tu(s,'cy','CHỦ YẾU',.52,x3,y3+.72,1.3,.31,A('L09','chủ')-.15);nut(tc+.2,.05);nut(A('L09','chủ')+.1,.05);
const[x4,y4]=TR[4];den(S_('L10')-.5,Z2,4);C(s,'p_star2',1.2,x4,y4-.1,.3,.025,{in:S_('L10')-.4,kin:'none'});C(s,'tang',.9,x4-.05,y4-1.0,1.0,0,{in:A('L10','tạo')-.1,kin:'left',d:.5,pivot:'bottom'});D(s,'d_ut',.29,x4-.05,y4+1.22,.6,-.02,A('L10','ưu')-.12);D(s,'d_cd',.29,x4+.05,y4+.84,.7,.02,A('L10','thế',2)-.12);
const[x5,y5]=TR[5];den(A('L10','mỹ')-.45,Z2,5);C(s,'p_lang',1.3,x5,y5+.05,.3,-.02,{in:A('L10','mỹ')-.4,kin:'none'});D(s,'d_hq',.24,x5-.5,y5+1.29,.5,-.03,A('L10','hành')-.1);tu(s,'td','TÌM DIỆT',.5,x5,y5+.86,.9,.285,A('L10','tìm')-.12);nut(A('L10','tìm')+.1,.05);C(s,'linh3',1.35,x5-.62,y5-1.12,1.2,0,{in:A('L10','tìm')-.05,kin:'left',d:.4,pivot:'bottom'});
tu(s,'bi','BÌNH ĐỊNH',.5,x5+.02,y5-.42,1.6,.262,A('L10','bình')-.12);nut(A('L10','bình')+.1,.05);
const[x6,y6]=TR[6],tp=A('L10','phá')-.15;den(A('L10','đồng')-.35,Z2,6);C(s,'p_bom',1.62,x6,y6+.1,.3,.02,{in:A('L10','đồng')-.3,kin:'none'});D(s,'d_ph',.27,x6,y6+1.24,.7,-.02,tp+.05);D(s,'d_l1',.23,x6+.1,y6-.77,.8,.03,A('L10','lần')-.12);nut(tp+.2,.06);C(s,'bom',1.5,x6+.05,y6+.1,1.5,0,{in:tp-.35,kin:'up',d:.6,live:(m,s)=>{m.position.y+=.16*(s-tp);m.position.z+=.12*(s-tp)}});sfx(tp-.3,'whoosh-deep',.6);
den(S_('L11')-.1,Z2,0);thang(s,'L11',A('L11','vạn')-.3);{const O={out:tear2+1.0,kout:'R'};t=A('L11','vạn')-.12;nut(t+.17,.05);sfx(t+.12,'punch-heavy',.45);D(s,'v_vt',.5,.12,1.12,.45,-.03,t,O);
t=A('L11','hai')-.12;D(s,'v_mk',.24,.02,.66,.5,.02,t,O);C(s,'mattroi',.5,-.86,.42,.45,0,{in:t+.1,...O,live:(m,s)=>{m.rotation.z+=s*.6}});D(s,'v_k1',.19,.02,.41,.62,-.03,A('L11','sáu',2)-.1,O);D(s,'v_k2',.19,.32,.2,.64,.04,A('L11','sáu',5)-.1,O);
D(s,'v_mt',.34,.1,-.1,.66,-.02,A('L11','tổng')-.12,O);t=A('L11','mậu')-.12;nut(t+.2,.06);sfx(t+.12,'punch-heavy',.5);tu(s,'mt','MẬU THÂN',.42,.02,-.49,.95,.27,t,O);D(s,'v_68',.22,.18,-.82,1.05,.03,A('L11','năm',2)-.05,O);}
xong(tear2);V(tear2-.1,Z2,0,0,8.6);cur=[0,0,8.35];lao(d2,Z2);}

// ================= 3. VIỆT NAM HÓA
const c3=chuong(3,Z3,d2-.2,d3+.72,'a3',tear3);
ten(c3,3,'L12','vh',['VIỆT NAM','HÓA'],'y3','1969–1973',A('L16','đường',1)-.3);
{const s=c3,[x1,y1]=TR[1];guc(s,'L13',Z3,'the2');
let t=A('L13','tổng')-.1;sfx(t,'page-turn-crisp',.8);C(s,'nixon2',1.72,x1,y1-1.0,.7,0,{in:t,kin:'fold',pivot:'bottom',d:.3});D(s,'d_nix',.32,x1+.05,y1-.82,1.4,-.03,A('L13','ních-xơn')-.1);t=A('L13','việt')-.15;nut(t+.17,.05);D(s,'the3',.76,x1,y1+1.08,.6,.02,t);
den(S_('L14')-.5,Z3,2);banchat(s,'L14','p_lao5');
const[x3,y3]=TR[3];den(A('L14','sử')-.45,Z3,3);C(s,'p_viethoa',1.55,x3,y3-.12,.3,-.02,{in:A('L14','sử')-.4,kin:'none'});D(s,'d_sg',.23,x3,y3+1.28,.55,.015,A('L14','quân')-.1);tu(s,'cy','CHỦ YẾU',.5,x3,y3+.84,.8,.31,A('L14','chủ')-.1);nut(A('L14','chủ')+.2,.05);
for(const[f,w,x,y,r,hh]of[['d_hl','hỏa',-.52,-.42,-.05,.3],['d_kq','không',.5,-.5,.04,.24],['d_hc','hậu',-.55,-.8,.03,.3],['d_cv2','cố',.5,-.83,-.04,.27]])D(s,f,hh,x3+x,y3+y,.9-y*.3,r,A('L14',w)-.12);
const[x4,y4]=TR[4];den(S_('L15')-.5,Z3,4);D(s,'d_am',.26,x4-.62,y4+1.27,.5,-.05,A('L15','âm')-.12);D(s,'d_nv1',.29,x4-.03,y4+.86,.6,-.015,A('L15','dùng')-.12);D(s,'d_nv2',.29,x4+.03,y4+.5,.7,.02,A('L15','đánh')-.12);C(s,'p_m48',1.15,x4,y4-.32,.35,.03,{in:A('L15','âm'),kin:'up',d:.3});D(s,'d_tv',.42,x4+.02,y4-.62,1.0,-.03,A('L15','giảm')-.12);
const[x5,y5]=TR[5],tl=A('L15','từng')-.1,tg=A('L15','tăng')-.15;den(A('L15','mỹ',2)-.5,Z3,5);tu(s,'rq','RÚT QUÂN',.48,x5,y5+1.18,.8,.28,A('L15','rút')-.12,{out:1e3});
[['linh1',-.72],['linh3',-.3],['linh2',.2],['linh3',.68],['linh1',1.0]].forEach(([f,x],i)=>C(s,f,1.35-(i%2)*.1,x5+x,y5-.62-(i%2)*.1,.55+(i%2)*.35,0,{in:-9,kin:'none',pivot:'bottom',out:tl+.25+(4-i)*.27,kout:'R',od:.5,live:(m,s)=>{m.position.y+=.03*Math.abs(Math.sin(s*7+i))}}));
C(s,'xe',1.05,x5,y5-.42,1.1,0,{in:tg+.1,kin:'left',d:.5});D(s,'d_tc',.29,x5,y5+.66,.8,-.02,tg);D(s,'d_sg',.22,x5+.03,y5+.3,.85,.02,A('L15','quân',3)-.1);
const[x6,y6]=TR[6],k=2.0/2113,O=[x6-1.14,y6+1.1];den(A('L15','đồng')-.35,Z3,6);                          // bản đồ: ba nước đặt theo đúng kinh vĩ độ
const dat=(f,b,z,t,o={})=>{const hh=(b[3]-b[1])*k;C(s,f,hh,O[0]+.24+(b[0]+b[2])/2*k,O[1]-(b[1]+b[3])/2*k,z,0,{in:t,...o})};dat('vn_do',BB.vn_do,.4,A('L15','đồng')-.3,{kin:'none'});
t=A('L15','lào')-.12;nut(t+.17,.05);sfx(t+.1,'thud-dull',.8);dat('lao',BB.lao,.55,t);t=A('L15','cam-pu-chia')-.12;nut(t+.17,.05);sfx(t+.1,'thud-dull',.8);dat('kham',BB.kham,.6,t);D(s,'d_mr',.26,x6,y6+1.32,.8,-.015,A('L15','mở')-.12);C(s,'p_nixoncam',.6,x6+.55,y6+.84,.75,.05,{in:A('L15','mở')+.1,kin:'right',d:.3});
D(s,'d_hs',.1,x6+.42,y6+.38,.5,0,A('L15','đồng')-.3,{kin:'none'});D(s,'d_ts',.1,x6+.22,y6-.66,.5,0,A('L15','đồng')-.3,{kin:'none'});
den(S_('L16')-.1,Z3,0);thang(s,'L16',A('L16','đường')-.3,-.32);{const O={out:tear3+1.15,kout:'R'};t=A('L16','đường')-.12;nut(t+.17,.05);sfx(t+.12,'punch-heavy',.45);D(s,'v_d9',.52,.1,1.14,.45,-.03,t,O);t=A('L16','tiến')-.12;nut(t+.17,.05);sfx(t+.12,'punch-heavy',.45);D(s,'v_72',.5,.16,.52,.55,.03,t,O);tu(s,'n72','1972',.58,.2,-.12,.7,.38,A('L16','năm',2)-.05,O);
tu(s,'tb','THẤT BẠI',.52,0,-.74,1.2,.285,A('L16','thất')-.08,{out:d3-.25,kout:'fly'});}
xong(tear3);sfx(tear3,'sub-boom-cinema',.7);V(tear3-.1,Z3,0,0,8.7);cur=[0,0,8.3];lao(d3,Z3,9);}

// ================= BẢNG SO SÁNH + KẾT
const E=tuong(Z4,d3-.2,999,'a0',{at:-50,startTorn:true});
nen0(E,['bai0','t_danang','t_star2','red','t_tet3','bai1','red','black'],3);gan(E,-1.25,-2.05,'t_star2',1.9,.2);gan(E,1.35,2.05,'red',1.5,-.3,2.9);
{const s=E,t0=A('L17','bảng')-.35,off=S_('L18')-.12,tn=A('L17','lực')-.12;D(s,'d_bss',.16,0,1.41,.3,-.01,t0-.25,{out:off,kout:'U'});
['d_cot1','d_cot2','d_cot3'].forEach((f,i)=>D(s,f,[.155,.165,.25][i],(i-1)*.7,1.19,.42+i*.01,0,t0+i*.08,{out:off+i*.03,kout:'U'}));
[1,2,3,4,5,6].forEach((n,i)=>D(s,'h'+n,.328,0,.93-i*.334,.5+i*.02,(i%2?1:-1)*.004,t0+.2+i*.13,{out:off+.06+i*.05,kout:i%2?'R':'L',live:n==3?(m,s)=>{const k=out(seg(s,tn,tn+.2))*(1-seg(s,off-.3,off));m.position.z+=.08*k;m.scale.multiplyScalar(1+.035*k);m.rotation.z+=.012*k*Math.sin(s*9)}:0}));nut(tn+.2,.05);sfx(tn,'soft-hit-heavy',.7);
// mảnh bản đồ màu rơi vào đúng lỗ thủng
const tm=S_('L18')+.42,kk=PW*.93/((115.95-102.1)*.956)/140.468,b=BB.vn_do,hh=(b[3]-b[1])*kk,cx=(b[0]+b[2])/2*kk+PW*.035-PW/2,cy=PH/2-((PH-14.95*kk*140.468)/2+(b[1]+b[3])/2*kk);
C(s,'vn_do',hh,cx,cy,.2,0,{in:tm,d:.3,b:.01,raw:1});nut(tm+.3,.07);sfx(tm+.25,'soft-hit-heavy',1);C(s,'saov',.42,-.66,.94,.34,.05,{in:tm+.35,raw:1});sfx(tm+.45,'pop-hand',.7);D(s,'d_hs',.11,.86,.27,.45,0,tm+.45);D(s,'d_ts',.11,.3,-.86,.45,0,tm+.5);
let t=A('L18','empire')-.1;nut(t+.15,.04);D(s,'vuongmien',.62,.66,1.12,.6,.06,t);sfx(t+.1,'reveal-glass',.5);D(s,'d_hoi',.34,.42,.6,.6,-.02,A('L18','chủ')-.12);
t=A('L18','comment')-.12;nut(t+.2,.05);tu(s,'cm','COMMENT',.4,.3,-.28,1.1,1.5,t);D(s,'d_nd',.17,.34,-.56,1.15,.02,A('L18','ngay')-.1);}
V(END,Z4,0,0,8.45);K.at(-2)[0]<END||0;

// ---------- phụ đề: dải giấy cắt, chữ mực, từ khoá đỏ
const CUE=[];for(const l of TIMING.lines){let i=0;const w=l.words;CP[l.id].forEach(([s,n])=>{CUE.push({t0:w[i].start-.06,t1:w[i+n-1].end,s});i+=n});if(i!==w.length)throw Error(l.id+' lệch số từ')}
CUE.forEach((c,i)=>c.t1=CUE[i+1]&&CUE[i+1].t0-c.t1<.7?CUE[i+1].t0:c.t1+.35);
const cv=document.getElementById('out');cv.width=GL.width;cv.height=GL.height;const g=cv.getContext('2d'),U=GL.width/1080;
function capt(t){g.setTransform(1,0,0,1,0,0);g.drawImage(GL,0,0);const c=CUE.find(c=>t>=c.t0&&t<c.t1);if(!c)return;g.setTransform(U,0,0,U,0,0);const L=c.s.split('|'),sz=45,lh=68,F=sz+'px PD';g.font=F;g.textBaseline='alphabetic';let hot=false;const y0=1380-L.length*lh,s15=Math.floor(t*15)/15;
  L.forEach((s,i)=>{const q=s.split('*');let w=0;q.forEach(p=>w+=g.measureText(p).width);const W=w+52,x0=481-W/2,Y=y0+i*lh,u=out(clamp((s15-c.t0-i*.05+.066)/.16)),sd=c.t0*7+i*3,j=k=>(h(sd+k)-.5)*9;if(u<=0){if(q.length%2==0)hot=!hot;return}
    g.save();g.translate(481,Y+lh/2+(1-u)*26);g.rotate((h(sd+9)-.5)*.012+(1-u)*.03);g.translate(-481,-Y-lh/2);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=14;g.shadowOffsetY=7;g.fillStyle='#efe6d2';g.beginPath();g.moveTo(x0+j(1),Y+2+j(2)*.4);g.lineTo(x0+W+j(3),Y+2+j(4)*.4);g.lineTo(x0+W+j(5),Y+lh-1+j(6)*.4);g.lineTo(x0+j(7),Y+lh-1+j(8)*.4);g.fill();g.shadowColor='transparent';
    let x=x0+26;q.forEach((p,k)=>{if(k)hot=!hot;g.fillStyle=hot?'#c01a18':'#1c1917';g.fillText(p,x,Y+50);x+=g.measureText(p).width});g.restore()})}
window.INFO=()=>({end:END,sfx:SFX.filter(s=>s.t>0).sort((a,b)=>a.t-b.t),cues:CUE,hits:HITS,tears:[tear1,tear2,tear3],dives:[dH,d1,d2,d3],W:[tm_()]});const tm_=()=>S_('L18');
await document.fonts.load('45px PD','Việt');
film({camera:K,hits:HITS,sharp:SHARP,after:capt,pose:s=>{for(const r of REDS)r.red.position.y=-9*inn(seg(s,r.t,r.t+.4))}});
