/* Video 2: HSA 2027 khi nào mở đăng ký. Hướng dẫn khung: ../_kenh-hsa/README.md
   Đề án chỉ ghi "tháng 01"; mọi mốc ngày trong phim là của Kỳ 2026 và luôn có nhãn. */
const LIN=x=>x;
const IC={ve:'<path d="M3 6.500h18v3.500a2 2 0 0 0 0 4v3.500H3V14a2 2 0 0 0 0-4z"/><path d="M9 7v2M9 11v2M9 15v2M13 10.500h4M13 13.500h4"/>',nguoi:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',dt:'<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>',thu:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7l9 6.5L21 7"/>',the:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="8" cy="11" r="2.1"/><path d="M4.8 16c.4-1.8 1.7-2.6 3.2-2.6s2.8.8 3.2 2.6M14.5 10h4.5M14.5 14h4.5"/>',anh:'<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><circle cx="12" cy="9.5" r="3"/><path d="M7 18.5c.4-3 2.4-4.4 5-4.4s4.6 1.4 5 4.4"/>',diem:'<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M8 17v-4M12 17V8M16 17v-6"/>',cau:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 4 6 4 9.500s-1 6.500-4 9.500c-3-3-4-6-4-9.500s1-6.500 4-9.500z"/>',may:'<path d="M3 8.500a2 2 0 0 1 2-2h2.500L9 4h6l1.500 2.500H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.800"/>'};
const ic=(n,s='')=>`<svg class="ic" viewBox="0 0 24 24" style="${s}">${IC[n]}</svg>`;
const ck=(c='')=>`<svg class="ck ${c}" viewBox="0 0 40 40"><circle class="c0" cx="20" cy="20" r="18"/><circle class="c1" cx="20" cy="20" r="19"/><path d="M11 21l6.500 6.500 12.500-14" pathLength="1"/></svg>`;
function tich(e,t,a){const k=P(t,a,.36,EB),d=P(t,a+.1,.26);$('.c1',e).style.transform=`scale(${k})`;st($('path',e),{strokeDashoffset:1-d,opacity:d>.02?1:0})}
const bat=(e,k)=>e.style.setProperty('--h',k.toFixed(3));
const nay=(t,a,g=.1)=>1+g*win(t,a,a+.12,.12);                       // nhún nhẹ khi được chọn
const vao=(e,k,dx=60)=>st(e,{opacity:cl(k*1.6),transform:`translateX(${(1-k)*dx}px)`});
const doi=(e,t,a,b=1e9)=>st(e,{opacity:Math.min(P(t,a,.16,LIN),1-P(t,b-.16,.16,LIN))});   // hiện từ a, tắt hẳn trước b

FILM({scenes:()=>{
/* ---------- mốc theo lời ---------- */
const xe=[at('L01','nghìn'),at('L01','bảy'),at('L01','đăng'),at('L01','theo'),at('L01','vừa'),at('L01','tháng',1,-.12)];
xe.forEach((x,i)=>sfx(x,'page-turn-crisp',i<5?.28:.5));sfx(xe[5]+.12,'reveal-glass',.5);
sfx(at('L02'),'swipe-organic',.35);sfx(at('L02','chưa'),'whip-snap',.45);
const b1=at('L04')-.1,b2=at('L05','đăng'),T1=[at('L04','sơ'),at('L04','thoại'),at('L04','email')],cD=at('L05','đợt'),cN=at('L05','điểm'),cP=at('L05','phí'),cG=at('L05','giữ');
T1.forEach(x=>sfx(x+.05,'click-mouse-2',.3));sfx(b2,'card-slide-1',.4);[cD,cN,cP].forEach(x=>sfx(x,'click-mouse-1',.35));sfx(cG,'click-mechanical',.6);sfx(cG+.12,'confirm-bright',.25);
const n0=at('L06','còn'),n1=at('L06','chưa'),tm=at('L06','tháng'),nhay=[4,19,9,25,13,21,7],m0=at('L06','về'),m1=at('L06','ghi'),nhay0=[6,15,3,22,12];
nhay0.forEach((_,i)=>sfx(lerp(m0,m1,i/nhay0.length),'tick-single',.2));nhay.forEach((_,i)=>sfx(lerp(n0,n1,i/nhay.length),'tick-single',.25));sfx(n1+.3,'question-curious',.3);
const HS=[at('L11','cước'),at('L11','thoại'),at('L11','email'),end('L12')-.1,at('L13','ba')];HS.forEach(x=>sfx(x,'click-mouse-2',.32));
const a3=at('L12')-.1,a4=at('L13')-.1;[a3,a4].forEach(x=>sfx(x,'card-slide-2',.35));sfx(at('L12','chụp'),'camera-shutter',.35);
const ds=[at('L09','mốc'),at('L09','trên'),at('L09','dự')];sfx(ds[2],'wood-hit-medium',.45);sfx(at('L09','thông'),'ding-notification',.3);
const het=at('L14','hết');sfx(het,'thud-dull',.5);sfx(at('L15','lưu'),'camera-shutter',.5);

const oN=d=>{const i=d+3;return[(i%7)*78,34+Math.floor(i/7)*56]};      // 1/1/2027 là thứ Sáu
const X=d=>d/75*818;                                                     // ngày kể từ 25/11/2025 → px, đúng tỉ lệ

return[
/* ================= MỞ ================= */
{id:'mo',from:0,glow:1,html:`
 <div class="crown" id="vm" style="height:88px;left:487px;top:214px"></div>
 <div class="ph gold" style="left:0;width:1080px;top:296px;text-align:center;font-size:182px;line-height:182px;font-weight:900">HSA 2027</div>
 <div class="ph" style="left:0;width:1080px;top:474px;text-align:center;font-size:90px;line-height:104px">Mở đăng ký khi nào?</div>
 <div id="lich"><div class="xep" style="top:122px"></div><div class="xep" style="top:112px"></div>
  <div class="to mot"><div class="so">1</div><div class="nam">2027</div></div>
  ${xe.map((_,i)=>`<div class="to la" data-qa="bo" style="z-index:${9-i}"><div class="so">?</div><div class="nam">2027</div></div>`).join('')}
  <div class="bang" style="z-index:10">Tháng</div>${[90,512].map(x=>`<div class="vong" style="left:${x}px;z-index:11"></div>`).join('')}</div>
 <div class="hop" id="khac"><div class="v v1" style="left:26px">Đăng ký<b>tài khoản</b></div><div class="v v2" style="left:480px">Đăng ký<b>ca thi</b></div>
  <svg viewBox="0 0 80 80" style="left:389px;top:64px;width:88px;overflow:visible" fill="none" stroke-linecap="round" stroke-width="9"><path d="M12 28h56M12 52h56" stroke="#FBF7EE"/><path class="g" d="M58 6L22 74" stroke="#FF8C7A" pathLength="1" stroke-dasharray="1"/></svg></div>`,
 tick(t,el){const m=P(t,at('L02',0,1,-.3),.5,EIO),hit=win(t,xe[5]+.12,xe[5]+.3,.16);
  st($('#vm',el),{transform:`rotate(${Math.sin(t*2)*4}deg)`});
  st($('#lich',el),{transform:`scale(${lerp(1.32,1,m)*(1+hit*.045)})`,filter:`drop-shadow(0 0 ${30+P(t,xe[5],.5)*30}px rgba(240,170,60,${.25+.35*P(t,xe[5],.4)}))`});
  $$('.la',el).forEach((e,i)=>{const k=P(t,xe[i],.6,LIN),d=i%2?1:-1;st(e,{visibility:k>=1?'hidden':'inherit',opacity:1-cl((k-.7)/.3),transform:`translate(${d*k*300}px,${-70*Math.sin(k*Math.PI*.8)+330*k*k}px) rotate(${d*34*k}deg)`});
   $('.so',e).style.transform=`rotate(${Math.sin(t*5)*5}deg) scale(${1+.05*Math.sin(t*5+1)})`});
  const a=at('L02'),k=P(t,a,.4);st($('#khac',el),{opacity:cl(k*1.5),transform:`translateY(${(1-k)*50}px)`});
  const v1=P(t,at('L02','đăng'),.35,EB),v2=P(t,at('L02','đăng',2),.35,EB),g=P(t,at('L02','chưa'),.25);
  st($('.v1',el),{opacity:cl(v1*2),transform:`scale(${lerp(.8,1,v1)})`});st($('.v2',el),{opacity:cl(v2*2),transform:`scale(${lerp(.8,1,v2)})`});
  st($('#khac svg',el),{opacity:P(t,at('L02','đăng'),.3),transform:`scale(${nay(t,at('L02','chưa')+.1,.25)})`});st($('.g',el),{strokeDashoffset:1-g,opacity:g>.02?1:0})}},

/* ================= THỨ NHẤT: hai bước ================= */
{id:'s1',from:at('L03'),kicker:'Thứ nhất',title:['Phân biệt','hai bước đăng ký'],liTop:1136,
 card:{tone:'paper',foot:'Hình minh họa. Đợt thi 2027 theo lịch dự kiến',html:`
 <div class="pan" id="p0" style="top:30px">${[['nguoi','Tài khoản','Làm trước'],['ve','Ca thi','Làm sau']].map((x,i)=>`<div class="o to0" style="left:${i*418}px;top:0;width:400px;height:438px;border-radius:26px"><i>${i+1}</i>${ic(x[0],'left:115px;top:62px;width:170px;height:170px;color:#8a6420;stroke-width:1.500')}<b>${x[1]}</b><small>${x[2]}</small></div>`).join('')}</div>
 <div class="buoc"><div class="o" id="b1"><i>1</i>Tài khoản</div>${`<svg class="ic" viewBox="0 0 24 24" style="width:34px;color:#8a6420"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`}<div class="o" id="b2"><i>2</i>Ca thi</div></div>
 <div class="pan" id="p1" style="top:116px">
  <div class="o" id="hso" style="left:0;top:0;width:230px;height:340px;border-radius:22px"><svg viewBox="0 0 230 340" style="position:absolute;inset:0"><circle cx="115" cy="112" r="66" fill="#eee7d3" stroke="#B4832C" stroke-width="3"/><g id="ng"><circle cx="115" cy="96" r="23" fill="#182019"/><path d="M73 156c4-24 20-34 42-34s38 10 42 34a66 66 0 0 1-84 0z" fill="#182019"/></g>${[[45,212,140],[45,246,140],[45,280,96]].map(r=>`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="14" rx="7" fill="#e4dcc6"/><rect class="dg" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="14" rx="7" fill="#B4832C" style="transform-origin:${r[0]}px 0"/>`).join('')}</svg></div>
  ${[['nguoi','Tạo hồ sơ','Điền thông tin','Đã tạo'],['dt','Số điện thoại','Chờ xác thực','Đã xác thực'],['thu','Email','Chờ xác thực','Đã xác thực']].map((r,i)=>`<div class="o dong" style="left:248px;width:570px;top:${i*118}px">${ic(r[0])}<div class="chu"><b>${r[1]}</b><small class="c">${r[2]}</small><small class="r">${r[3]}</small></div>${ck()}</div>`).join('')}
 </div>
 <div class="pan" id="p2" style="top:116px">
  <div class="o dong" style="left:0;top:0;width:570px"><div class="nhan">Đợt thi</div><div class="chips">${[701,702,703,704,705].map(x=>`<span class="chip d${x}">${x}</span>`).join('')}</div></div>
  <div class="o dong" style="left:0;top:118px;width:570px"><div class="nhan">Địa điểm</div><div class="chips"><span class="chip dn">Hà Nội</span><span class="chip">Hải Phòng</span><span class="chip">+5</span></div></div>
  <div class="o dong" style="left:0;top:236px;width:570px"><div class="nhan">Lệ phí</div><div style="flex:1;font:800 42px/48px Phudu;padding-left:8px">520.000<span style="font:800 32px/40px Mont"> đ</span></div><span class="chip np" style="width:128px;position:relative"><span class="c" style="position:absolute">Nộp</span><span class="r" style="position:absolute">Đã nộp</span></span></div>
  <div class="ve" style="left:588px;top:0;width:230px;height:340px"><div class="chan" style="top:26px">Chỗ thi</div>
   <svg viewBox="0 0 120 140" style="left:50px;top:88px;width:130px;overflow:visible"><path class="quai" d="M36 66V42a24 24 0 0 1 48 0v24" fill="none" stroke="#182019" stroke-width="12" stroke-linecap="round" style="transform-origin:84px 66px"/><rect x="18" y="62" width="84" height="68" rx="14" fill="#182019"/><circle cx="60" cy="91" r="9" fill="#FFCB66"/><path d="M60 94v16" stroke="#FFCB66" stroke-width="7" stroke-linecap="round"/></svg>
   <div class="chan c" style="top:270px;opacity:.7">Chưa giữ</div><div class="chan r" style="top:270px">Đã giữ chỗ</div></div>
 </div>`},
 items:[{at:at('L04','tạo'),html:'Tài khoản: <b>tạo hồ sơ</b>'},{at:at('L04','xác'),html:'<b>Xác thực</b> điện thoại, email'},{at:at('L05','chọn'),html:'Ca thi: <b>chọn đợt, địa điểm</b>'},{at:at('L05','nộp'),html:'<b>Nộp lệ phí</b> mới giữ chỗ'}],
 tick(t,el){const h=at('L03','hai'),z=P(t,b1-.18,.18,LIN),y=P(t,b1,.35);st($('#p0',el),{opacity:1-z,transform:`scale(${1-z*.06})`,visibility:z>=1?'hidden':'inherit'});
  $$('.to0',el).forEach((e,i)=>{const k=P(t,at('L03')+.05+i*.2,.4,EB);st(e,{transform:`translateY(${(1-k)*60}px)`,opacity:cl(k*2)});bat(e,win(t,i?h+.1:at('L03','phân'),i?b1:h+.1))});
  st($('.buoc',el),{opacity:y,transform:`translateY(${(y-1)*20}px)`});bat($('#b1',el),win(t,b1,at('L05')));bat($('#b2',el),P(t,at('L05')-.05,.25));
  const o=P(t,b2-.18,.18,LIN),n=P(t,b2,.4);st($('#p1',el),{opacity:1-o,transform:`translateX(${-o*120}px)`,visibility:o>=1||y<=0?'hidden':'inherit'});[...$('#p1',el).children].forEach((e,i)=>vao(e,P(t,b1+i*.16,.4),50));vao($('#p2',el),n,140);$('#p2',el).style.visibility=n>0?'inherit':'hidden';
  const A=[at('L04','tạo'),at('L04','xác'),at('L04','và')];
  $$('#p1 .dong',el).forEach((e,i)=>{bat(e,win(t,A[i],i<2?A[i+1]:b2));tich($('.ck',e),t,T1[i]);doi($('.c',e),t,-1,T1[i]+.08);doi($('.r',e),t,T1[i]+.08)});
  const pf=P(t,A[0],.4);bat($('#hso',el),win(t,A[0],A[1]));st($('#ng',el),{opacity:lerp(.25,1,pf)});$$('.dg',el).forEach((e,i)=>e.style.transform=`scaleX(${P(t,A[0]+.1+i*.14,.35)})`);
  const R=$$('#p2 .dong',el),B=[at('L05','chọn'),at('L05','chọn',2),at('L05','nộp'),cG];R.forEach((e,i)=>bat(e,win(t,B[i],B[i+1])));
  [['.d702',cD],['.dn',cN],['.np',cP]].forEach(([q,a])=>{const e=$(q,el);e.style.setProperty('--c',P(t,a,.2).toFixed(3));e.style.transform=`scale(${nay(t,a,.14)})`});
  doi($('.np .c',el),t,-1,cP+.05);doi($('.np .r',el),t,cP+.05);
  const g=P(t,cG,.25),ve=$('.ve',el);st($('.quai',el),{transform:`translateY(${lerp(-16,0,g)}px) rotate(${lerp(24,0,g)}deg)`});st(ve,{background:`color-mix(in srgb,var(--vang) ${g*100}%,#eee7d3)`,border:g>.5?'3px solid var(--vienvang)':'3px dashed #a89c7c',transform:`scale(${nay(t,cG+.05,.06)})`,boxShadow:`0 0 ${g*30}px rgba(200,140,40,${g*.6})`});
  doi($('.ve .c',el),t,-1,cG+.05);if(t<cG-.1)$('.ve .c',el).style.opacity=.7;doi($('.ve .r',el),t,cG+.05)}},

/* ================= THỨ HAI a: tháng 1/2027, chưa có ngày ================= */
{id:'s2',from:at('L06'),kicker:'Thứ hai',title:['Ngày mở cổng','chưa công bố'],
 card:{tone:'dark',head:'Tháng 1/2027',note:'Theo đề án HSA 2027',html:`<div class="lich">
 ${['T2','T3','T4','T5','T6','T7','CN'].map((x,i)=>`<div class="thu" style="left:${i*78}px;top:-6px">${x}</div>`).join('')}
 ${Array.from({length:31},(_,i)=>{const[x,y]=oN(i+1);return`<div class="o ng" style="left:${x}px;top:${y}px">${i+1}</div>`}).join('')}
 <div class="o hopp" id="ht" style="top:0"><b>Tháng</b><div class="so" style="right:34px;top:22px;font-size:112px;color:var(--vang)">1</div></div>
 <div class="o hopp" id="hn" style="top:164px"><b>Ngày</b><div style="right:16px;top:25px;width:96px;height:96px;border-radius:50%;border:3px dashed #6d5a30"></div></div>
 <div class="hoi" data-qa="bo">?</div><div class="bao b0">Đăng ký: tháng 1</div><div class="bao b1">Chưa công bố ngày cụ thể</div></div>`},
 items:[{at:tm,html:'Đề án ghi: <b>tháng 1/2027</b>'},{at:at('L06','ngày',2),html:'Ngày cụ thể: <b>chưa công bố</b>'}],
 tick(t,el){const s1=t<n0-.2,D=s1?nhay0:nhay,q0=s1?m0:n0,q1=s1?m1:n1,N=D.length,u=(t-q0)/(q1-q0)*N,i=cl(Math.floor(u),0,N-1),pt=j=>{const[x,y]=oN(D[cl(j,0,N-1)]);return[x+4,y-7]},f=EIO(cl((u-i)/.6)),A=pt(i-1),B=pt(i),k=P(t,n1,.45,EIO);
  let x=lerp(A[0],B[0],f),y=lerp(A[1],B[1],f)-Math.sin(f*Math.PI)*34;x=lerp(x,721,k);y=lerp(y,205,k)-Math.sin(k*Math.PI)*60;const r=s1?Math.min(P(t,m0-.1,.3,EB),1-P(t,tm-.2,.25)):P(t,n0-.12,.3,EB);
  st($('.hoi',el),{left:x+'px',top:y+'px',opacity:cl(r*2),transform:`scale(${r*lerp(1,1.32,k)}) rotate(${Math.sin(t*4)*7}deg)`});
  $$('.ng',el).forEach((e,j)=>{const all=win(t,tm+j*.012,n0-.1,.2)*.95,c=u>=0&&j+1==D[i]?f*(1-k)*cl(r):0,w=P(t,this.a+.25+j*.012,.3);bat(e,Math.max(all,c));st(e,{opacity:w,transform:`translateY(${(1-w)*16}px)`})});
  bat($('#ht',el),win(t,tm,n0));$('#ht .so',el).style.transform=`scale(${P(t,at('L06','một'),.4,EB)})`;bat($('#hn',el),P(t,n1,.3));
  const o0=P(t,at('L06','đề'),.3),b=P(t,n0-.28,.4,EB);st($('.b0',el),{opacity:o0*(1-P(t,n0-.42,.14,LIN)),transform:`translateY(${(1-o0)*20}px)`});st($('.b1',el),{opacity:cl(b*3),transform:`scale(${lerp(.85,1,b)*nay(t,at('L06','công'),.03)})`})}},

/* ================= THỨ HAI b: kỳ 2026 để tham khảo ================= */
{id:'s2b',from:at('L07'),kicker:'Thứ hai',title:['Tham khảo','lịch kỳ 2026'],
 card:{tone:'paper',head:'Kỳ 2026',note:'Lịch kỳ trước, không phải lịch 2027',foot:'Theo thông báo kỳ 2026 trên hsa.edu.vn',html:`<div class="pan" style="top:100px">
 ${[[0,'25/11/2025'],[X(37),'1/1/2026'],[X(68),'1/2']].map(m=>`<div class="moc" style="left:${m[0]}px;top:0">${m[1]}</div>`).join('')}
 <div class="thanh" style="left:0;top:36px;width:${X(68)-3}px"><div class="day d1" style="background:var(--muc);width:100%"></div></div>
 <div class="thanh" style="left:${X(68)+3}px;top:36px;width:${X(7)-3}px"><div class="day d2" style="background:var(--cam);width:100%"></div></div>
 ${[6,37].map(d=>`<div style="left:${X(d)}px;top:36px;width:2px;height:60px;background:#F5F1E5;opacity:.6"></div>`).join('')}
 <svg viewBox="0 0 818 50" style="left:0;top:98px;width:818px;height:50px" fill="none" stroke="#B4832C" stroke-width="3"><path class="n1" d="M240 0V50" pathLength="1" stroke-dasharray="1"/><path class="n2" d="M782 0V50" pathLength="1" stroke-dasharray="1"/></svg>
 <div class="o muc" id="m1" style="left:0;top:148px;width:478px"><small>Kỳ 2026: lập tài khoản</small><div class="so" style="font-size:62px">Hết 31/1/2026</div><em>Bắt đầu từ 25/11/2025</em></div>
 <div class="o muc" id="m2" style="left:494px;top:148px;width:324px"><small>Kỳ 2026: ca thi</small><div class="so" style="font-size:62px">1/2 – 7/2</div><em>Năm 2026, chỉ 7 ngày</em></div></div>`},
 items:[{at:at('L07','lập'),html:'Tài khoản: <b>hết 31/1/2026</b>'},{at:at('L08','ca'),html:'Ca thi: <b>1/2 đến 7/2/2026</b>'}],
 tick(t,el){const a=at('L07','lập'),b=at('L07','một',1,.1),c=at('L08','từ'),d=at('L08','hai',1,.1),k1=P(t,a,b-a,EIO),k2=P(t,c,d-c,EIO);$('.d1',el).style.transform=`translateX(${(k1-1)*100}%)`;$('.d2',el).style.transform=`translateX(${(k2-1)*100}%)`;
  const z=(q,s)=>{const m=P(t,s,.35);$(q[0],el).style.strokeDashoffset=1-m;$(q[0],el).style.opacity=m>.02?1:0;$$('.so,em',$(q[1],el)).forEach((e,i)=>rise(e,P(t,s+.1+i*.12,.35),24))};['#m1','#m2'].forEach((q,i)=>rise($(q,el),P(t,this.a+.4+i*.2,.4),40));z(['.n1','#m1'],a);z(['.n2','#m2'],at('L08','đăng'));
  bat($('#m1',el),win(t,at('L07','hết'),at('L08')));bat($('#m2',el),P(t,c,.25))}},

/* ================= THỨ HAI c: chờ thông báo ================= */
{id:'s2c',from:at('L09'),kicker:'Thứ hai',title:['Chờ thông báo','chính thức'],
 card:{tone:'dark',head:'Kỳ 2027',note:'Tính đến 26/12/2026',html:`<div class="pan" style="top:104px">
 ${[0,1,2].map(i=>`<div class="o bai" style="left:0;top:${i*138}px"><div style="left:20px;top:24px;width:44px;height:44px;border-radius:50%;background:#4a5046"></div><div class="g" style="left:80px;top:26px;width:${[120,96,110][i]}px"></div><div class="g" style="left:80px;top:50px;width:${[84,118,72][i]}px"></div><div class="g" style="left:20px;top:88px;width:${[180,160,190][i]}px;opacity:.6"></div><div class="dk">Dự kiến</div></div>`).join('')}
 <div class="o" id="tb" style="left:404px;top:0;width:414px;height:398px;border-radius:24px"><svg id="chuong" class="ic" viewBox="0 0 24 24" style="position:absolute;left:137px;top:34px;width:140px;height:140px;color:var(--vang);stroke-width:1.500;transform-origin:50% 10%"><path d="M6 9.500a6 6 0 0 1 12 0c0 5 2 6.500 2 7.500H4c0-1 2-2.500 2-7.500zM10 20a2.200 2.200 0 0 0 4 0" fill="rgba(255,203,102,.16)"/></svg>
  <div class="ph" style="position:absolute;left:0;right:0;top:196px;text-align:center;font-size:44px;line-height:54px">Thông báo<br><span style="color:var(--vang)">chính thức</span></div>
  <div class="cho" style="position:absolute;left:112px;top:328px;width:190px;height:36px;display:flex;gap:20px;justify-content:center;align-items:center">${'<i style="width:18px;height:18px;border-radius:50%;background:var(--vang)"></i>'.repeat(3)}</div></div></div>`},
 items:[{at:at('L09','trên'),html:'Mốc trên mạng: <b>dự kiến</b>'},{at:at('L09','chờ'),html:'Chờ <b>nguồn chính thức</b>'}],
 tick(t,el){$$('.bai',el).forEach((e,i)=>{vao(e,P(t,at('L09')+.12+i*.22,.4),-70);const k=P(t,ds[2]+i*.13,.24,x=>x*x);st($('.dk',e),{opacity:k,transform:`rotate(-6deg) scale(${lerp(2,1,k)})`});e.style.filter=`brightness(${1-.25*P(t,at('L09','chờ'),.3)})`});
  const a=at('L09','chờ');bat($('#tb',el),P(t,a,.3));const w=P(t,a,.3)*Math.exp(-Math.max(0,t-a)*.7);$('#chuong',el).style.transform=`rotate(${Math.sin((t-a)*13)*16*w}deg)`;$$('.cho i',el).forEach((e,i)=>st(e,{opacity:.3+.7*Math.max(0,Math.sin(t*5-i*.9)),transform:`translateY(${-8*Math.max(0,Math.sin(t*5-i*.9))}px)`}))}},

/* ================= THỨ BA: hồ sơ ================= */
{id:'s3',from:at('L10'),kicker:'Thứ ba',title:['Chuẩn bị sẵn','hồ sơ từ bây giờ'],liTop:1136,
 card:{tone:'paper',head:'Hồ sơ đăng ký',note:'<b id="dem" style="font:800 30px/30px Mont">0/5</b> mục đã sẵn sàng',html:`<div class="pan" style="top:108px">
 ${[['the','Căn cước'],['dt','Số điện thoại'],['thu','Email'],['anh','Ảnh chân dung'],['diem','Điểm học kỳ']].map((r,i)=>`<div class="o hs" style="left:0;top:${i*80}px">${ic(r[0])}<span>${r[1]}</span>${ck()}</div>`).join('')}
 <div class="khay">
  <div class="lop" id="k1"><svg viewBox="0 0 466 388" style="inset:0"><path d="M93 118h100l26 28h154a14 14 0 0 1 14 14v150H79V132a14 14 0 0 1 14-14z" fill="#B4832C"/><clipPath id="cg"><rect width="466" height="300"/></clipPath><g clip-path="url(#cg)">${[0,1,2].map(i=>`<g class="gi"><rect x="${120+i*26}" y="${92+i*14}" width="190" height="210" rx="10" fill="#fff" stroke="#D3CBB7" stroke-width="3"/><path d="M${144+i*26} ${122+i*14}h120M${144+i*26} ${146+i*14}h84" stroke="#D3CBB7" stroke-width="8" stroke-linecap="round"/></g>`).join('')}</g><path d="M72 184h322a12 12 0 0 1 12 14l-18 118a16 16 0 0 1-16 14H94a16 16 0 0 1-16-14L60 198a12 12 0 0 1 12-14z" fill="#F0B24E" stroke="#B4832C" stroke-width="3"/></svg><div class="ph" style="left:0;right:0;top:228px;text-align:center;font-size:52px;color:var(--muc)">Hồ sơ</div></div>
  <div class="lop" id="k2">
   <svg class="v0" viewBox="0 0 270 176" style="left:20px;top:26px;width:270px"><rect x="2" y="2" width="266" height="172" rx="16" fill="#FDE6A4" stroke="#B4832C" stroke-width="3"/><rect x="18" y="58" width="72" height="92" rx="8" fill="#fff" stroke="#B4832C" stroke-width="2"/><circle cx="54" cy="92" r="15" fill="#182019"/><path d="M27 148c2-22 12-31 27-31s25 9 27 31z" fill="#182019"/><path d="M108 74h130M108 98h100M108 122h118M108 146h70" stroke="#B4832C" stroke-width="8" stroke-linecap="round" opacity=".55"/><text x="135" y="42" text-anchor="middle" font-family="Phudu" font-weight="800" font-size="30" fill="#182019">CĂN CƯỚC</text></svg>
   <svg class="v1" viewBox="0 0 120 210" style="left:322px;top:26px;width:120px"><rect x="4" y="4" width="112" height="202" rx="20" fill="#182019"/><rect x="13" y="22" width="94" height="158" rx="8" fill="#FBF7EE"/><path d="M42 56c-6 4-9 10-6 20 5 16 18 30 34 36 9 3 15 0 19-6l-13-12-9 5c-7-4-12-9-15-16l5-8z" fill="#B4832C" transform="translate(-2 14)"/><circle cx="60" cy="193" r="5" fill="#F0B24E"/></svg>
   <svg class="v2" viewBox="0 0 270 120" style="left:20px;top:222px;width:206px"><rect x="3" y="3" width="264" height="114" rx="14" fill="#fff" stroke="#182019" stroke-width="5"/><path d="M8 10l127 64L262 10" fill="none" stroke="#182019" stroke-width="5" stroke-linejoin="round"/></svg>
   <div class="ce" style="left:20px;right:20px;top:324px;height:50px;border-radius:14px;background:var(--muc);color:var(--vang);text-align:center;font:800 32px/46px Phudu;text-transform:uppercase">Của chính em</div></div>
  <div class="lop" id="k3"><div class="ten">Ảnh chân dung</div><svg viewBox="0 0 190 250" style="left:18px;top:88px;width:168px;overflow:hidden;border-radius:14px"><rect id="nen" width="190" height="250" fill="#8d8672"/><path d="M14 250c4-52 34-68 81-68s77 16 81 68z" fill="#182019"/><path d="M78 184l17 22 17-22v-24H78z" fill="#F0B24E"/><g id="dau"><ellipse cx="95" cy="112" rx="44" ry="54" fill="#FBE09A"/><path d="M48 112c-8-46 14-72 48-72s56 24 47 72c-4-20-12-30-20-36-20 8-46 8-60 2-8 8-13 18-15 34z" fill="#182019"/><g id="mat" fill="#182019"><circle cx="78" cy="114" r="4.500"/><circle cx="112" cy="114" r="4.500"/><path d="M84 143q11 8 22 0" fill="none" stroke="#182019" stroke-width="4" stroke-linecap="round"/></g></g><g id="kinh"><path d="M56 104h34v12a16 16 0 0 1-34 0zM100 104h34v12a16 16 0 0 1-34 0z" fill="#182019"/><path d="M52 106h86" stroke="#182019" stroke-width="5"/><path d="M62 109l10 0M106 109l10 0" stroke="#FBF7EE" stroke-width="3" opacity=".7"/></g><g fill="none" stroke="#B4832C" stroke-width="5"><path d="M8 34V8h26M156 8h26v26M182 216v26h-26M34 242H8v-26"/></g><rect id="fl" width="190" height="250" fill="#fff"/></svg>
   ${['Trong 6 tháng','Nền sáng','Nhìn thẳng','Không kính màu'].map((x,i)=>`<div class="tc" style="top:${86+i*62}px">${ck()}${x}</div>`).join('')}</div>
  <div class="lop" id="k4"><div class="ten">Điểm các học kỳ</div>
   ${[10,11].map((n,i)=>`<div class="lp" style="top:${70+i*90}px">Lớp ${n}</div>`+[0,1].map(j=>`<div class="hk" style="left:${150+j*150}px;top:${70+i*90}px">Kỳ ${j+1}${ck('q'+(i*2+j))}</div>`).join('')).join('')}
   <div class="lp" id="l12" style="top:250px">Lớp 12</div><div class="hk" id="o12" style="left:150px;top:250px;width:292px;border-style:dashed;border-color:#B4832C">Chưa bắt buộc</div>
   <div class="n12" style="left:22px;right:22px;top:338px;font:600 23px/30px Mont;text-align:right">khi đăng ký tài khoản</div></div>
 </div></div>`},
 items:[{at:at('L11'),html:'Căn cước, <b>điện thoại, email</b>'},{at:at('L12','chụp'),html:'Ảnh chụp trong <b>6 tháng</b>'},{at:at('L13','điểm'),html:'Điểm <b>học kỳ cấp ba</b>'},{at:at('L13','lớp'),html:'Lớp 12: <b>chưa bắt buộc</b>'}],
 tick(t,el){const G=[at('L11'),at('L11','số'),at('L11','email'),at('L12'),at('L13'),1e9],k2=at('L11')-.1;$$('.hs',el).forEach((e,i)=>{rise(e,P(t,this.a+.35+i*.12,.35),20);bat(e,win(t,G[i],G[i+1]==1e9?1e9:G[i+1]));tich($('.ck',e),t,HS[i])});$('#dem',el).textContent=HS.filter(x=>t>=x+.1).length+'/5';
  const K=[[-1,k2],[k2,a3],[a3,a4],[a4,1e9]];['#k1','#k2','#k3','#k4'].forEach((q,i)=>{const e=$(q,el),[a,b]=K[i],n=i?P(t,a,.35):1,o=P(t,b-.16,.16,LIN);st(e,{opacity:Math.min(cl(n*1.5),1-o),transform:`translateX(${(1-n)*90-o*70}px)`,visibility:t>=a&&t<b?'inherit':'hidden'})});
  $$('.gi',el).forEach((e,i)=>e.style.transform=`translateY(${(1-P(t,at('L10','chuẩn')+i*.28,.5,EB))*150}px)`);
  [['.v0',G[0]],['.v1',G[1]],['.v2',G[2]],['.ce',G[0]+.1]].forEach(([q,a],i)=>{const k=P(t,a,.4,EB);st($(q,el),{opacity:cl(k*2),transform:`translateY(${(1-k)*50}px) rotate(${(1-k)*(i%2?14:-14)}deg)`})});
  const cm=P(t,at('L11','của'),.2)>.5;st($('.ce',el),{background:cm?'var(--cam)':'var(--muc)',color:cm?'var(--muc)':'var(--vang)'});
  const C=[at('L12','sáu'),at('L12','nền'),at('L12','nhìn'),at('L12','không')];$$('.tc',el).forEach((e,i)=>{tich($('.ck',e),t,C[i]+.22);e.style.opacity=lerp(.5,1,P(t,C[i],.2))});
  $('#nen',el).style.fill=`color-mix(in srgb,#FFFDF6 ${P(t,C[1],.45)*100}%,#8d8672)`;const g=1-P(t,C[2]+.05,.45,EIO);st($('#mat',el),{transform:`translateX(${g*17}px)`});st($('#dau',el),{transform:`rotate(${g*9}deg)`,transformOrigin:'95px 170px'});
  const r=P(t,C[3]+.05,.5,x=>x*x);st($('#kinh',el),{transform:`translate(${g*14+r*30}px,${r*150}px) rotate(${g*9+r*40}deg)`,transformOrigin:'95px 110px',opacity:1-cl((r-.6)/.4)});$('#fl',el).style.opacity=win(t,at('L12','chụp'),at('L12','chụp')+.08,.12)*.85;
  const D=at('L13','điểm');for(let i=0;i<4;i++)tich($('.q'+i,el),t,D+.05+i*.2);const w=P(t,at('L13','mười'),.35,EB),v=P(t,at('L13','lớp'),.3);$('#l12',el).style.opacity=lerp(.35,1,v);st($('#o12',el),{opacity:cl(w*2),background:'var(--to)',transform:`scale(${lerp(.8,1,w)*nay(t,at('L13','bắt'),.05)})`});$('.n12',el).style.opacity=v}},

/* ================= THỨ TƯ a: phương án ================= */
{id:'s4',from:at('L14'),kicker:'Thứ tư',title:['Chốt trước','2–3 phương án'],
 card:{tone:'dark',head:'Phương án của em',note:'',foot:'Hình minh họa, không phải số chỗ thật',html:`<div class="cg" style="position:absolute!important;right:34px;top:32px;height:36px;width:420px;font:700 24px/36px Mont;text-align:right"><span class="c" style="position:absolute;right:0">Cổng đang mở</span><span class="r" style="position:absolute;right:0;color:var(--do)">Có thể đóng sớm</span></div>
 <div class="pan" style="top:102px">${[0,1,2].map(i=>`<div class="o pa" style="left:${i*279}px"><b>Phương án ${i+1}</b><small>Đợt thi + địa điểm</small>${Array.from({length:24},(_,j)=>`<div class="gh" style="left:${25+j%6*36}px;top:${116+Math.floor(j/6)*40}px"></div>`).join('')}<div class="tt c" style="border:2px solid #6d5a30;color:var(--kem)">Còn chỗ</div><div class="tt r" style="border:3px solid var(--do);color:var(--do)">Hết chỗ</div></div>`).join('')}</div>`},
 items:[{at:at('L14','chốt'),html:'Chốt <b>đợt và địa điểm</b>'},{at:at('L14','hết'),html:'Hết chỗ: <b>có thể đóng sớm</b>'}],
 tick(t,el){const a=[at('L14')+.25,at('L14','hai'),at('L14','ba')],s0=at('L14','trước'),H=[het,at('L14','cổng',1,.1),1e9];
  $$('.pa',el).forEach((e,i)=>{const k=P(t,a[i],.4,EB);st(e,{opacity:cl(k*2),transform:`translateY(${(1-k)*50}px)`});const e1=i<2?H[i]:at('L14','sớm'),f=cl((t-s0)/(e1-s0))*(i<2?24:15);
   $$('.gh',e).forEach((g,j)=>{const o=(j*11+i*5)%24,q=cl(f-o);st(g,{background:`rgba(255,203,102,${q*(i<2?.9:.9)})`,transform:`scale(${1+.18*Math.sin(q*Math.PI)})`})});
   const x=H[i];doi($('.tt.c',e),t,-1,x+.02);const r=P(t,x,.25,z=>z*z);st($('.tt.r',e),{opacity:r,transform:`scale(${lerp(1.7,1,r)}) rotate(-4deg)`});if(i<2){const d=P(t,x+.1,.3);e.style.filter=`brightness(${1-.28*d})`}else bat(e,P(t,H[1]+.1,.3))});
  const c=at('L14','vì');doi($('.cg .c',el),t,-1,c);doi($('.cg .r',el),t,c)}},

/* ================= THỨ TƯ b: hai địa chỉ ================= */
{id:'s4b',from:at('L15'),kicker:'Lưu lại ngay',title:['Hai địa chỉ','chính thức'],
 card:{tone:'paper',html:`<div style="padding-top:8px"><div class="o dc" id="d1">${ic('cau')}<small>Đăng ký thi HSA</small><b style="top:82px;font-size:118px;line-height:118px">hsa.edu.vn</b></div>
 <div class="o dc" id="d2">${ic('cau')}<small>Đăng ký và xem lịch thi</small><b style="top:100px;font-size:73px;line-height:90px">khaothi.vnu.edu.vn</b></div></div>`},
 html:`<div class="hop" id="chup" style="left:108px;top:1176px;width:866px;height:150px">${ic('may','position:absolute;left:62px;top:30px;width:86px;height:86px;color:var(--vang)')}<div class="ph" style="position:absolute;left:184px;top:42px;font-size:56px;line-height:62px;white-space:nowrap">Chụp <span style="color:var(--vang)">màn hình</span> để lưu</div></div>
 <svg id="khung" viewBox="0 0 926 596" style="left:77px;top:537px;width:926px;height:596px;z-index:3;overflow:visible" fill="none" stroke="#FFCB66" stroke-width="7" stroke-linecap="round"><path d="M0 70V30A30 30 0 0 1 30 0H70M856 0h40a30 30 0 0 1 30 30v40M926 526v40a30 30 0 0 1-30 30h-40M70 596H30a30 30 0 0 1-30-30v-40"/></svg><div id="loe" style="left:97px;top:557px;width:886px;height:556px;border-radius:44px;background:#fff;z-index:3"></div>`,
 tick(t,el){const a=at('L15','chính'),b=at('L15','địa'),c=at('L15','lưu');[['#d1',this.a+.35],['#d2',a+.2]].forEach(([q,s])=>vao($(q,el),P(t,s,.4),80));bat($('#d1',el),win(t,a,b));bat($('#d2',el),win(t,b,c));if(t>c){const k=P(t,c+.1,.3);bat($('#d1',el),k);bat($('#d2',el),k)}
  const k=P(t,at('L15','em',1,-.1),.4);rise($('#chup',el),k,40);const f=P(t,c-.35,.35,EIO);st($('#khung',el),{opacity:f,transform:`scale(${lerp(1.08,1,f)})`});$('#loe',el).style.opacity=win(t,c,c+.06,.1)*.7}},

/* ================= KẾT ================= */
CTA({from:at('L16'),follow:at('L16')+.95,title:['Có ngày mở cổng','báo em ngay'],note:'Gửi cho bạn cùng thi HSA nhé!'})
]}});
