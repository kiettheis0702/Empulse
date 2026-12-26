/* Video 1: đề án HSA 2027 chính thức. Hướng dẫn khung: ../_kenh-hsa/README.md */
const so=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
const LIN=x=>x,IN=x=>x*x,hit=(t,a,d=.45,m=1)=>t<a?0:m*Math.exp(-(t-a)/d*4)*Math.cos((t-a)*42);   // rung tắt dần sau cú đóng dấu
const vach=(x,y,w)=>`<i class="gach" style="left:${x}px;top:${y}px;width:${w}px"></i>`;
const TICH=(c,s=44)=>`<svg width="${s}" height="${s}" viewBox="0 0 44 44"><path d="M7 23l11 11L37 11" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const NHAN=(c,s=44)=>`<svg width="${s}" height="${s}" viewBox="0 0 44 44"><path d="M9 9l26 26M35 9L9 35" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/></svg>`;
const dong=(e,t,a,r=-9,z=1.6)=>{const k=P(t,a-.2,.22,IN);st(e,{opacity:cl(k*1.6),transform:`rotate(${r}deg) scale(${lerp(z,1,k)+.05*hit(t,a,.3)})`})};

FILM({scenes:()=>{
const D=at('L01','duyệt',1,.12),M2=at('L02'),
 T3=[at('L04','ba'),at('L04','một trăm năm'),at('L04','một trăm chín')],T3e=[at('L04','phần',1,.1),at('L04','câu'),end('L04')],
 dung=at('L07','đúng'),sai=at('L07','sai'),bo=at('L07','bỏ'),toi=at('L07','Tối'),toiE=at('L07','mươi',1,.2),
 g0=at('L08','năm trăm'),g1=at('L08','đồng'),re=at('L08','rẻ'),nop=at('L09','nộp'),hoan=at('L09','không'),
 dot=at('L10','năm'),bay=at('L10','kỳ',1,-.1),tu=at('L10','từ'),den=at('L10','mùng'),haiL=at('L11','hai'),cach=at('L11','cách'),h28=at('L11','hai',2),
 g90=at('L12','chín'),qua=at('L12','giờ'),may=at('L12','máy'),mayE=end('L12'),
 cs=at('L13','chia'),mang=at('L13','mạng'),huy=at('L13','hủy');
sfx(.02,'bass-impact',.5);sfx(.4,'card-slide-1',.5);sfx(D,'thud-dull',.6);sfx(at('L01','hai nghìn'),'shimmer-aha',.25);sfx(M2-.1,'whoosh-fast',.3);for(let i=0;i<5;i++)sfx(at('L02','cần')+i*.12,'pop-organic',.28);
sfx(T3[2],'riser-short-1s',.25);sfx(at('L05','Khoa'),'click-mouse-1',.4);sfx(at('L05','Tiếng'),'click-mouse-1',.4);
sfx(dung+.1,'confirm-bright',.4);sfx(sai+.1,'error-buzzer-clean',.22);sfx(bo+.1,'pluck-soft',.3);sfx(toi,'riser-short-1s',.25);sfx(toiE,'success-studio',.3);
sfx(at('L08','giảm'),'swipe-studio',.35);sfx(g1,'cash-register-coins',.35);sfx(re,'snap-studio',.35);sfx(nop,'coins-drop',.3);sfx(hoan+.25,'thud-dull',.45);
for(let i=0;i<5;i++)sfx(bay+i*.18+.1,'card-place',.3);sfx(haiL,'click-mouse-1',.4);sfx(h28,'confirm-bright',.3);
for(let a=g90+.4;a<qua-.1;a+=.3)sfx(a,'tick-single',.4);sfx(qua,'beep-censor',.15);sfx(mayE-.2,'switch-toggle',.45);
sfx(cs+.1,'click-mouse-1',.45);sfx(cs+.3,'swipe-organic',.35);sfx(mang,'error-buzzer-clean',.25);sfx(huy,'thud-dull',.6);

const X4=d=>73+(d-12.5)*168/14;  // ngày tính từ 1/3
const DOT=[['701','13–14','3',12.5],['702','27–28','3',26.5],['703','10–11','4',40.5],['704','24–25','4',54.5],['705','8–9','5',68.5]];
return[
/* ───── mở */
{id:'mo',from:0,glow:1,html:`
 <div class="crown" id="vm" style="height:112px;left:473px;top:214px"></div>
 <div class="ph" style="left:0;width:1080px;top:340px;text-align:center;font-size:76px">Đề án thi</div>
 <div class="ph gold" id="hsa" style="left:0;width:1080px;top:404px;text-align:center;font-size:330px;line-height:360px;font-weight:900">HSA</div>
 <div class="ph" id="nam" style="left:0;width:1080px;top:754px;text-align:center;font-size:120px;color:#FFF1CC">Năm 2027</div>
 <div id="dau" class="ph dautem" style="left:688px;top:262px;font-size:50px">Chính thức</div>
 <div id="to"><div class="nen"></div><b class="nh" style="left:36px;top:32px;font-size:28px">Đại học Quốc gia Hà Nội</b>
  <b class="ph" style="left:36px;top:78px;font-size:52px">Quyết định 6886/QĐ-ĐHQGHN</b><span class="nh" style="left:36px;top:144px;font-size:30px">Ngày 25/12/2026</span>
  <i class="to-mark"></i><b class="ph" style="left:48px;top:206px;font-size:48px">Phê duyệt đề án thi HSA</b>
  <i class="vach" style="left:36px;top:290px;width:400px"></i><i class="vach" style="left:36px;top:322px;width:360px"></i><i class="vach" style="left:36px;top:354px;width:270px"></i><span class="nh" style="left:36px;top:388px;font-size:22px;opacity:.7">Hình minh họa</span>
  <div id="dau2" class="ph dautem" style="left:460px;top:308px;font-size:46px;border-color:var(--dodam);color:var(--dodam)">Đã phê duyệt</div></div>
 <div class="hop" id="hoi" style="left:108px;top:958px;width:866px;height:222px;text-align:center;padding-top:26px"><div class="ph" style="font-size:54px">2K9 cần nhớ</div><div class="ph" style="font-size:86px;color:var(--vang)">đúng 5 điểm này</div></div>
 <div class="nam5">${['Cấu trúc','Tính điểm','Lệ phí','Lịch thi','Phòng thi'].map((x,i)=>`<div class="o"><div class="so">${i+1}</div><span>${x}</span></div>`).join('')}</div>`,
 tick(t,el){const y=at('L01','hai nghìn'),r=hit(t,.02,.35,7);
  st($('#hsa',el),{transform:`translateY(${r}px) scale(${1+.012*Math.sin(t*2.4)})`});st($('#vm',el),{transform:`rotate(${Math.sin(t*2)*3}deg)`});
  dong($('#dau',el),t,.02,8);
  st($('#nam',el),{transform:`scale(${1+.1*win(t,y,y+.35,.3)})`,textShadow:`0 0 ${40*win(t,y,at('L01','bảy.',1,.3),.3)}px rgba(255,190,80,.9)`});
  const a=P(t,.4,.5),z=P(t,M2-.2,.35,IN),h=hit(t,D,.35,9);
  st($('#to',el),{opacity:a**5*(1-z),transform:`translateY(${(1-a)*60+h+z*40}px) rotate(${lerp(-13,-2,a)+z*5}deg) scale(${lerp(1.3,1,a)-z*.1})`});
  st($('.to-mark',el),{width:P(t,D+.25,.6,EIO)*514+'px'});dong($('#dau2',el),t,D,-6);
  const b=P(t,M2,.45,EB);st($('#hoi',el),{opacity:P(t,M2,.2),transform:`scale(${lerp(.8,1,b)})`});
  $$('.nam5 .o',el).forEach((e,i)=>{const k=P(t,at('L02','cần')+i*.12,.35,EB);st(e,{opacity:cl(k*2),transform:`translateY(${(1-k)*50}px)`})})}},

/* ───── 1. cấu trúc */
{id:'s1',from:at('L03'),kicker:'Thứ nhất',title:['Cấu trúc bài thi','vẫn giữ nguyên'],
 card:{tone:'paper',head:'Bài thi HSA 2027',note:'<span class="o may">Làm trên máy tính</span>',foot:'Mỗi phần 50 câu. Khoa học chọn 3 trong 5 môn.',html:`<div class="ve">
  ${['phần','câu','phút'].map((x,i)=>`<div class="o dem" id="d${i}" style="left:${i*277.5}px"><div class="so">0</div><span>${x}</span></div>`).join('')}
  ${[[0,309],[317,247],[571,247]].map((x,i)=>`<div class="sg" style="left:${x[0]}px;width:${x[1]}px"><i></i><b>${[75,60,60][i]} phút</b></div><div class="o cot" id="p${i+1}" style="left:${x[0]}px;width:${x[1]}px"><b>Phần ${i+1}</b>${['<p>Toán học và<br>xử lí số liệu</p>','<p>Văn học –<br>Ngôn ngữ</p>','<div class="o" id="kh">Khoa học</div><div class="o" id="ta">Tiếng Anh</div>'][i]}</div>`).join('')}</div>`},
 hi:[['#d0',T3[0],T3[1]],['#d1',T3[1],at('L04','làm')],['.may',at('L04','làm'),T3[2]],['#d2',T3[2],at('L05')],['#p3',at('L05','phần'),1e9],['#kh',at('L05','Khoa'),1e9],['#ta',at('L05','Tiếng'),1e9]],
 items:[{at:T3[0],html:'<b>3 phần</b>, <b>150 câu</b>'},{at:at('L04','làm'),html:'Thi máy tính <b>195 phút</b>'},{at:at('L05','em'),html:'Phần 3: <b>em tự chọn</b>'}],
 tick(t,el){const v=[3,150,195].map((n,i)=>Math.round(n*P(t,T3[i],T3e[i]-T3[i],i?EIO:LIN)));
  v.forEach((n,i)=>{const e=$('#d'+i+' .so',el);e.textContent=n;const w=P(t,T3[i]-.15,.35,EB);st($('#d'+i,el),{opacity:cl(w*2),transform:`translateY(${(1-w)*-30}px) scale(${lerp(.85,1,w)})`});st(e,{width:[46,118,118][i]+'px',marginRight:'12px',transform:`scale(${1+.14*win(t,T3e[i]-.05,T3e[i]+.2,.15)})`})});
  const c=[0,75,135,195];$$('.sg i',el).forEach((e,i)=>st(e,{transform:`scaleX(${cl((v[2]-c[i])/(c[i+1]-c[i]))})`}));
  const m=P(t,at('L05'),.4),up=(1-P(t,at('L04')-.1,.45,EIO))*-64;[1,2,3].forEach((n,i)=>{const k=P(t,this.a+.45+i*.18,.4,EB),e=$('#p'+n,el);st(e,{opacity:cl(k*2)*(n<3?1-.55*m:1),transform:`translateY(${(1-k)*40+up}px)`});st($$('.sg',el)[i],{transform:`translateY(${up}px)`,opacity:cl(k*2)*(n<3?1-.55*m:1)})});
  for(const[q,a]of[['#kh',at('L05','Khoa')],['#ta',at('L05','Tiếng')]])st($(q,el),{transform:`scale(${1+.09*win(t,a,a+.25,.2)})`})}},

/* ───── 2. tính điểm */
{id:'s2',from:at('L06'),kicker:'Thứ hai',title:['Cách tính điểm','rất rõ ràng'],
 card:{tone:'dark',head:'Cách chấm điểm',note:'150 câu, tối đa 150 điểm',html:`<div class="ve">
  ${['Câu đúng','Câu sai','Bỏ trống'].map((x,i)=>`<div class="o hangc" id="c${i}" style="top:${i*142}px"><b>${x}</b>${[...'ABCD'].map((c,j)=>`<div class="tron" style="left:${24+j*56}px">${c}</div>`).join('')}<div class="dd" style="left:262px;top:64px">${[TICH('var(--luc)',48),NHAN('var(--do)',48),''][i]}</div><div class="so" style="color:${['var(--luc)','var(--do)','var(--kem)'][i]}">${i?'0':'+1'}</div></div>`).join('')}
  <div class="o bang"><div class="so">0</div><p>điểm</p><div class="o150">${Array.from({length:150},(_,i)=>`<i style="left:${i%15*18}px;top:${(i/15|0)*20}px"></i>`).join('')}</div></div></div>`},
 hi:[...[0,1,2].map(i=>['#c'+i,at('L06','cách')+i*.28,at('L06','cách')+i*.28+.2]),['#c0',dung-.2,sai-.2],['#c1',sai-.2,bo-.2],['#c2',bo-.2,toi],['.bang',toi,1e9]],
 items:[{at:dung,html:'Câu đúng: <b>1 điểm</b>'},{at:sai,html:'Sai, bỏ trống: <b>0 điểm</b>'},{at:toi,html:'Tối đa <b>150 điểm</b>'}],
 tick(t,el){const T=[dung,sai,bo];T.forEach((a,i)=>{const r=$('#c'+i,el),e=P(t,this.a+.4+i*.16,.4);st(r,{transform:`translateX(${(1-e)*-60}px)`,opacity:e});
   if(i<2){const o=$$('.tron',r)[i?3:1],k=P(t,a-.1,.2),col=i?'var(--do)':'var(--luc)';st(o,{background:k>.02?`color-mix(in srgb,${col} ${k*100}%,#0000)`:'none',color:k>.5?'#141008':'',borderColor:k>.5?col:'',transform:`scale(${1+.25*win(t,a-.1,a+.1,.15)})`})}
   const m=P(t,a+.08,.35,EB);st($('.dd',r),{opacity:cl(m*2),transform:`scale(${m})`});const s=P(t,a+.2,.4,EB);st($('.so',r),{opacity:cl(s*2),transform:`scale(${lerp(1.7,1,cl(s))})`})});
  const n=t<toi?(t>=dung+.35?1:0):Math.round(lerp(1,150,P(t,toi,(toiE-toi)*.62,EIO))),b=$('.bang',el);$('.so',b).textContent=n;$('p',b).textContent=n<150?'điểm':'điểm tối đa';st($('.so',b),{transform:`scale(${1+.1*win(t,toiE,toiE+.25,.2)+.12*win(t,dung+.35,dung+.5,.15)})`});
  $$('.o150 i',b).forEach((e,i)=>st(e,{background:i<n?'var(--vang)':''}))}},

/* ───── 3. lệ phí */
{id:'s3',liTop:1132,liGap:70,from:at('L08'),kicker:'Thứ ba',title:['Lệ phí giảm còn','520.000 đồng'],
 card:{tone:'paper',head:'Lệ phí mỗi lượt thi',note:'So với kỳ 2026',foot:'Mức phí mới đã gồm thuế.',html:`<div class="ve"><div class="gc2">
   <span class="nh" style="left:0;top:22px;font-size:30px">Kỳ 2026</span><div class="ph" id="cu" style="left:140px;top:0;font-size:68px;line-height:76px;color:var(--muc);transform-origin:0 0">600.000<svg style="position:absolute;left:-10px;top:0" width="270" height="76"><path id="gx" d="M4 50L262 30" stroke="var(--dodam)" stroke-width="9" stroke-linecap="round"/></svg></div>
   <div class="nhan" style="right:0;top:6px">Giảm 80.000</div>
   <div class="so" id="moi" style="left:-4px;top:80px;font-size:172px;color:var(--muc)">600.000</div><div class="nh" style="left:634px;top:138px;font:800 38px/44px Mont">đồng<br>một lượt</div>
   <div class="tr" style="left:0;top:252px;width:818px"><i style="position:absolute;inset:0;background:var(--cam);border-right:4px solid var(--muc)"></i></div></div>
  <div class="hd3" style="left:0;top:296px;width:818px;height:112px"><div class="o nut2" style="position:absolute;left:0"><svg width="58" height="46" viewBox="0 0 58 46"><path d="M4 12h46a4 4 0 014 4v24a4 4 0 01-4 4H8a4 4 0 01-4-4V9a5 5 0 015-5h36v8M54 22H42a6 6 0 000 12h12" fill="none" stroke="var(--muc)" stroke-width="5" stroke-linejoin="round"/></svg>Ví của em</div>
   <div class="o nut2" id="nopo" style="position:absolute;right:0"><svg width="58" height="46" viewBox="0 0 58 46"><path d="M4 5h50v11a7 7 0 000 14v11H4V30a7 7 0 000-14zM20 14v18M30 17h12M30 28h12" fill="none" stroke="var(--muc)" stroke-width="5" stroke-linejoin="round"/></svg>Phí đã nộp</div>
   <svg style="position:absolute;left:0;top:0" width="818" height="112"><path id="ve1" d="M212 26H606M592 14l14 12-14 12" fill="none" stroke="var(--vienvang)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path id="ve2" d="M606 84H212" fill="none" stroke="var(--dodam)" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/><g id="xu"><circle r="21" fill="var(--cam)" stroke="var(--vienvang)" stroke-width="4"/><circle r="12" fill="none" stroke="var(--vienvang)" stroke-width="3"/></g></svg>
   <div class="ph" id="khl" style="position:absolute;left:252px;top:50px;width:314px;text-align:center;font-size:36px;line-height:46px;padding:8px 0 12px;border-radius:14px;background:var(--dodam);color:var(--kem)">Không hoàn lại</div></div></div>`},
 hi:[['#nopo',nop+.3,at('L09','chọn')]],
 items:[{at:g0,html:'<b>520.000 đồng</b> một lượt'},{at:re,html:'Rẻ hơn <b>80.000 đồng</b>'},{at:hoan,html:'Nộp rồi <b>không hoàn lại</b>'},{at:at('L09','chọn'),html:'<b>Chọn kỹ</b> rồi hãy nộp'}],
 tick(t,el){const v=lerp(600,520,P(t,g0,g1-g0,EIO)),m=P(t,at('L09'),.5,EIO);$('#moi',el).textContent=so(Math.round(v)*1000);
  st($('.gc2',el),{transform:`translateY(${(1-m)*58}px)`});const g=P(t,at('L08','giảm',1,-.05),.25);st($('#gx',el),{strokeDasharray:'270',strokeDashoffset:270*(1-g),opacity:g>0?1:0});const c=P(t,at('L08','còn',1,-.02),.28,EIO),nw=P(t,g0+.06,.3);st($('#cu',el),{opacity:lerp(1,.62,c),transform:`translate(${(1-c)*-146}px,${(1-c)*74}px) scale(${lerp(2.53,1,c)})`});$('.card .ft',el).style.opacity=.75*(1-m);
  st($('#moi',el),{opacity:nw,transformOrigin:'0 60%',transform:`translateY(${(1-nw)*50}px) scale(${1+.04*win(t,g1-.05,g1+.2,.18)})`});st($('.tr i',el),{width:v/600*818+'px'});
  const n=P(t,re,.4,EB);st($('.nhan',el),{opacity:cl(n*2),transform:`rotate(${3+(1-n)*14}deg) scale(${lerp(.5,1,n)})`});
  st($('.hd3',el),{opacity:m,transform:`translateY(${(1-m)*40}px)`});
  const d=P(t,nop-.1,.6,EIO),b=P(t,hoan-.15,.4),h=hit(t,hoan+.25,.3,10);st($('#ve1',el),{strokeDasharray:'460',strokeDashoffset:460*(1-P(t,at('L09')+.2,.5))});
  const x=lerp(225,590,d)-b*70;$('#xu',el).setAttribute('transform',`translate(${x+h} ${lerp(26,84,b)})`);st($('#xu',el),{opacity:P(t,at('L09')+.3,.2)*(1-P(t,hoan+.08,.15))});st($('#ve2',el),{opacity:b});
  const k=P(t,hoan+.1,.22,IN);st($('#khl',el),{opacity:cl(k*1.6),transform:`translateX(${h}px) scale(${lerp(1.7,1,k)})`})}},

/* ───── 4. lịch */
{id:'s4',liTop:1132,liGap:70,from:at('L10'),kicker:'Thứ tư',title:['Lịch thi dự kiến','trong năm 2027'],
 card:{tone:'dark',head:'5 đợt thi dự kiến',note:'Tháng 3 đến tháng 5',foot:'Có thể đổi theo lịch thi tốt nghiệp THPT.',html:`<div class="ve">
  ${[[0,3,X4(31)-4],[X4(31)+4,4,X4(61)-4],[X4(61)+4,5,818]].map(m=>`<div class="thg" style="left:${m[0]}px;width:${m[2]-m[0]}px">Tháng ${m[1]}</div>`).join('')}
  <svg style="left:0;top:0" width="818" height="392"><path d="M0 248H818" stroke="#3d4436" stroke-width="4"/><path id="ln" stroke="var(--vang)" stroke-width="6" stroke-linecap="round"/><path id="cung" d="M${X4(12)} 258C${X4(12)+30} 322 ${X4(40)-30} 322 ${X4(40)} 258" fill="none" stroke="var(--vang)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="100 200"/></svg>
  ${DOT.map((d,i)=>`<div class="o dot" id="t${i}" style="left:${X4(d[3])-73}px"><span>Đợt ${d[0]}</span><div class="so">${d[1]}</div><span>tháng ${d[2]}</span></div><i class="cham" style="left:${X4(d[3]-.5)-9}px"></i>`).join('')}
  <div class="luot" style="left:${X4(12.5)-56}px">Lượt 1</div><div class="luot" style="left:${X4(40.5)-56}px">Lượt 2</div>
  <div class="ph" id="kh1" style="left:0;width:818px;top:282px;text-align:center;font-size:80px;color:var(--vang)">13/3 <span style="color:var(--kem);font-size:52px">đến</span> 9/5</div>
  <div class="ph" id="k28" style="left:${X4(26)-150}px;width:300px;top:318px;text-align:center;font-size:60px;line-height:66px;color:var(--vang)"><span>28</span> ngày</div>
  <div class="nh" id="vd" style="left:478px;top:268px;width:340px;font-size:28px;line-height:38px;border-left:4px solid var(--vang);padding-left:22px">Ví dụ: thi ngày 13/3,<br>lượt sau sớm nhất<br>là ngày 10/4</div></div>`},
 hi:[['#t0',at('L10','mười'),den-.2],['#t4',den,at('L11')],['#t0',haiL,1e9],['#t2',haiL+.3,1e9]],
 items:[{at:dot,html:'Dự kiến <b>5 đợt</b>'},{at:tu,html:'Từ <b>13/3</b> đến <b>9/5</b>'},{at:haiL,html:'Tối đa <b>2 lượt</b> mỗi em'},{at:h28,html:'Cách ít nhất <b>28 ngày</b>'}],
 tick(t,el){const m=P(t,haiL,.4),e1=X4(12),e5=X4(68.3);DOT.forEach((d,i)=>{const k=P(t,bay+i*.18,.4,EB),on=i==0||i==2;st($('#t'+i,el),{opacity:cl(k*2)*(on?1:1-.6*m),transform:`translateY(${(1-k)*50}px)`});st($$('.cham',el)[i],{transform:`scale(${k})`,opacity:on?1:1-.6*m})});
  const g=P(t,at('L10','mười'),den+.3-at('L10','mười'),EIO);$('#ln',el).setAttribute('d',`M${e1} 248H${lerp(e1,e5,g)}`);st($('#ln',el),{opacity:g>0?1-.75*m:0});
  st($('#kh1',el),{opacity:P(t,tu,.3)*(1-P(t,haiL-.15,.25)),transform:`translateY(${(1-P(t,tu,.4))*24}px)`});
  $$('.luot',el).forEach((e,i)=>{const k=P(t,haiL+i*.3,.4,EB);st(e,{opacity:cl(k*2),transform:`scale(${k})`})});
  const c=P(t,cach,h28+.3-cach,EIO);st($('#cung',el),{strokeDashoffset:100*(1-c),opacity:c>0?1:0});$('#k28 span',el).textContent=Math.round(28*c);st($('#k28',el),{opacity:P(t,cach,.25),transform:`scale(${1+.12*win(t,h28+.3,h28+.5,.2)})`});rise($('#vd',el),P(t,cach-.1,.35))}},

/* ───── 5a. 90 giây */
{id:'s5',from:at('L12'),kicker:'Thứ năm',title:['Có 90 giây','để chọn phần 3'],
 card:{tone:'paper',head:'Trong phòng thi',note:'Trên màn hình máy tính',html:`<div class="ve">
  <svg style="left:4px;top:28px" width="312" height="330" viewBox="0 0 312 330"><path d="M136 4h40M156 4v20M262 52l18 18" stroke="var(--muc)" stroke-width="12" stroke-linecap="round"/><circle cx="156" cy="178" r="140" fill="var(--o)" stroke="var(--vien)" stroke-width="22"/><circle id="vg" cx="156" cy="178" r="140" fill="none" stroke="var(--cam)" stroke-width="22" pathLength="100" stroke-dasharray="100 200" transform="rotate(-90 156 178)"/>${Array.from({length:12},(_,i)=>`<path d="M156 58v12" stroke="var(--vien)" stroke-width="5" transform="rotate(${i*30} 156 178)"/>`).join('')}</svg>
  <div class="so" id="s90" style="left:4px;top:124px;width:312px;text-align:center;font-size:138px;color:var(--muc)">90</div><div class="nh" id="gy" style="left:4px;top:256px;width:312px;text-align:center;font-size:32px">giây</div>
  <div class="man"><div class="ph" style="left:0;width:466px;top:24px;text-align:center;font-size:44px">Chọn phần 3</div><div class="o lc" id="a1" style="left:22px">Khoa<br>học</div><div class="o lc" id="a2" style="left:241px">Tiếng<br>Anh</div>
   <div style="left:22px;top:264px;width:422px;height:16px;border-radius:8px;background:#3a4037;overflow:hidden"><i id="tb" style="display:block;height:100%;background:var(--cam);transform-origin:0 0"></i></div>
   <svg id="tro" style="left:0;top:0" width="46" height="60" viewBox="0 0 46 60"><path d="M4 4v44l11-10 8 18 9-4-8-17h15z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/></svg></div>
  <i style="left:545px;top:306px;width:80px;height:26px;background:var(--muc)"></i><i style="left:485px;top:330px;width:200px;height:12px;border-radius:6px;background:var(--muc)"></i>
  <div class="ph" id="mtc" style="left:352px;width:466px;top:354px;height:62px;text-align:center;font-size:38px;line-height:58px;border-radius:16px;background:var(--dodam);color:var(--kem)">Máy chọn ngẫu nhiên</div></div>`},
 items:[{at:g90,html:'<b>90 giây</b> chọn phần 3'},{at:qua,html:'Quá giờ: <b>máy tự chọn</b>'}],
 tick(t,el){const a=g90+.4,k=cl((t-a)/(qua-.05-a)),n=90*(1-k),het=t>=qua-.05;$('#s90',el).textContent=Math.ceil(n);st($('#s90',el),{color:n<=20?'var(--dodam)':'',transform:`translateX(${hit(t,qua,.4,10)}px) scale(${1+.1*win(t,g90,g90+.3,.2)})`});$('#gy',el).textContent=het?'hết giờ':'giây';
  st($('#vg',el),{strokeDashoffset:100*k,stroke:n<=20?'var(--dodam)':'',opacity:k<1?1:0});st($('#tb',el),{transform:`scaleX(${1-k})`,background:n<=20?'var(--do)':''});
  // con trỏ phân vân giữa hai ô, hết giờ thì máy quay chọn rồi dừng
  const q=(t-this.a)*1.5,mx=.5-.5*Math.cos(q),z=P(t,qua-.1,.25);st($('#tro',el),{opacity:1-z,transform:`translate(${lerp(174,394,EIO(mx))}px,${212+6*Math.sin(q*2)}px)`});
  const e=mayE-.25,u=cl((t-qua)/(e-qua)),b=Math.floor(11*(1-(1-u)**1.8)),s1=t<qua?1-EIO(mx):b%2==1?1:0,on=t<qua?.55:1;
  $('#a1',el).style.setProperty('--h',(s1*on).toFixed(3));$('#a2',el).style.setProperty('--h',((1-s1)*on).toFixed(3));const w=win(t,e,e+.3,.2);st($('#a1',el),{transform:`scale(${1+.08*w})`});st($('#a2',el),{opacity:1-.6*P(t,e,.3)});
  const m=P(t,qua+.15,.4,EB);st($('#mtc',el),{opacity:cl(m*2),transform:`scale(${lerp(.7,1,m)})`})}},

/* ───── 5b. không chia sẻ đề */
{id:'s6',from:at('L13'),kicker:'Thứ năm',title:['Đừng chia sẻ','đề thi lên mạng'],
 card:{tone:'dark',head:'Bảo mật đề thi',note:'Theo đề án HSA 2027',html:`<div class="ve">
  <div class="dt"><b class="ph" style="left:22px;top:30px;font-size:40px;color:var(--muc)">Đề thi</b>${[[22,92,168],[22,118,140],[22,158,168],[22,184,110],[22,224,168],[22,250,130]].map(v=>vach(...v)).join('')}
   <div id="nutcs" class="nh" style="left:20px;top:306px;width:172px;height:62px;border-radius:31px;background:var(--cam);color:#141008;text-align:center;font-size:29px;line-height:58px">Chia sẻ</div></div>
  <svg style="left:0;top:0" width="818" height="422"><g id="mxh"><path d="M660 176L590 96M660 176L738 110M660 176L596 262M660 176L742 250" stroke="#6c705f" stroke-width="6"/><circle cx="660" cy="176" r="52" fill="#2b2713" stroke="var(--vang)" stroke-width="6"/><path d="M608 176h104M660 124c-32 32-32 72 0 104M660 124c32 32 32 72 0 104" fill="none" stroke="var(--vang)" stroke-width="5"/>${[[590,96],[738,110],[596,262],[742,250]].map(c=>`<g transform="translate(${c})"><circle r="29" fill="#181f1a" stroke="#8f6a30" stroke-width="5"/><circle cy="-7" r="8" fill="var(--kem)"/><path d="M-15 16a15 13 0 0130 0z" fill="var(--kem)"/></g>`).join('')}</g><path id="dg" d="M250 337C284 337 262 200 318 200H560" fill="none" stroke="#6c705f" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>
   <g id="mb"><path d="M-28 -4L30 -26 8 28-2 6z" fill="var(--kem)"/><path d="M-2 6L30 -26" stroke="var(--than)" stroke-width="4"/></g>
   <g id="kh6"><path d="M0 -74l62 22v40c0 42-28 68-62 84-34-16-62-42-62-84v-40z" fill="#2b1512" stroke="var(--do)" stroke-width="8" stroke-linejoin="round"/><path d="M-24 -26l48 48M24 -26l-48 48" stroke="var(--do)" stroke-width="12" stroke-linecap="round"/></g></svg>
  <div class="ph" id="bc" style="left:284px;width:200px;top:296px;text-align:center;font-size:40px;color:var(--do)">Đừng gửi!</div>
  <div class="nh" id="mxt" style="left:528px;width:276px;top:308px;text-align:center;font-size:30px">Lên mạng</div>
  <div class="kq"><b class="ph" style="left:24px;top:22px;font-size:40px;color:var(--muc)">Kết quả thi</b>${[[24,90,228],[24,118,180],[24,250,228],[24,278,200],[24,306,150]].map(v=>vach(...v)).join('')}</div>
  <div class="ph dautem" id="dh" style="left:520px;top:158px;font-size:42px;padding:2px 16px 8px;background:var(--giay);border-color:var(--dodam);color:var(--dodam)">Có thể bị hủy</div></div>`},
 items:[{at:cs,html:'<b>Không chia sẻ</b> đề thi'},{at:at('L13','vì'),html:'Có thể bị <b>hủy kết quả</b>'}],
 tick(t,el){st($('#nutcs',el),{transform:`scale(${1-.1*win(t,cs,cs+.12,.1)})`,filter:`grayscale(${P(t,mang,.3)})`});
  const f=P(t,cs+.2,mang-cs-.2,x=>x),p=$('#dg',el),L=p.getTotalLength()*.6,b=P(t,mang,.5),q=p.getPointAtLength(L*f*.66),h=hit(t,mang,.35,12);
  $('#mb',el).setAttribute('transform',`translate(${q.x-b*40} ${q.y+b*b*120}) rotate(${b*150})`);st($('#mb',el),{opacity:P(t,cs+.12,.12)*(1-P(t,mang+.15,.3))});
  const k=P(t,mang-.35,.4,EB);$('#kh6',el).setAttribute('transform',`translate(${384+h} 200) scale(${Math.max(.001,k)})`);st($('#bc',el),{opacity:P(t,mang,.25),transform:`scale(${lerp(1.5,1,P(t,mang,.3))})`});
  const r=P(t,at('L13','vì',1,-.1),.45);for(const q of['#mxh','#mxt'])st($(q,el),{opacity:P(t,this.a+.35,.3)*(1-P(t,at('L13','vì',1,-.3),.25))});st($('.kq',el),{opacity:cl(r*2),transform:`translate(${(1-r)*60}px,${hit(t,huy,.3,8)}px) rotate(3deg)`});dong($('#dh',el),t,huy+.05,-8)}},

CTA({from:at('L14'),follow:at('L14')+.9,title:['Có tin HSA mới','biết ngay lập tức'],note:'Gửi video cho bạn cùng ôn nhé!',
 tick(t,el){const a=at('L14','gửi'),w=win(t,a,a+.45,.25);st($('.nt',el),{color:t>a?'var(--vang)':''});if(t>a-.05)st($('.nt',el),{transform:`scale(${1+.12*w})`})}})
]}});
