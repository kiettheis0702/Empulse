/* Video 2: HSA 2027 còn 5 đợt thi. Hướng dẫn khung: ../_kenh-hsa/README.md. Số liệu: ../_kenh-hsa/nguon/DU-KIEN.md */
const NGAY=(d,m)=>[0,31,59,90,120][m-1]+d,D0=NGAY(3,3),PX=818/85,TX=(d,m)=>(NGAY(d,m)-D0)*PX;             // trục cảnh 1: 3/3 đến 27/5, đúng tỉ lệ ngày
const D26=[[7,3],[21,3],[4,4],[18,4],[9,5],[23,5]],D27=[[13,3],[27,3],[10,4],[24,4],[8,5]];                    // ngày đầu của từng đợt, mỗi đợt 2 ngày
const LICH=[['701','13–14/3'],['702','27–28/3'],['703','10–11/4'],['704','24–25/4'],['705','8–9/5']];
const NOI=['Hà Nội','Hưng Yên','Ninh Bình','Hải Phòng','Thái Nguyên','Thanh Hóa','Nghệ An'];
const GHIM='<svg class="ghim" viewBox="0 0 40 52"><path d="M20 2C10 2 3 9.500 3 19c0 12 17 31 17 31s17-19 17-31C37 9.500 30 2 20 2z"/><circle cx="20" cy="19" r="6.500"/></svg>';
const KHOA='<svg class="khoa" viewBox="0 0 40 46"><path d="M11 20v-7a9 9 0 0 1 18 0v7" fill="none" stroke-width="5"/><rect x="4" y="19" width="32" height="24" rx="5"/></svg>';
const dau=(ok,s=40)=>`<svg viewBox="0 0 40 40" style="width:${s}px;height:${s}px"><path d="${ok?'M8 21l8 8 16-18':'M10 10l20 20M30 10L10 30'}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const NX=i=>73+i*168;                                                                                       // tâm 5 ô đợt ở cảnh 3
const cung=(id,i,j,y0,h,cls)=>`<path id="${id}" class="${cls}" pathLength="1" d="M${NX(i)} ${y0}C${NX(i)+(j-i)*30} ${y0-h*1.333} ${NX(j)-(j-i)*30} ${y0-h*1.333} ${NX(j)} ${y0}"/>`;
const ve=(e,k)=>st(e,{strokeDasharray:'1 1',strokeDashoffset:1-k,opacity:k>0.01?1:0});

FILM({scenes:()=>{
const bo=at('L01','chỉ còn'),lat=at('L01','năm đợt',1,-.12),giam=at('L01','giảm');
const m4=[at('L04','sáu đợt'),at('L04','mùng bảy'),at('L04','hai mươi bốn')],m5=[at('L05','năm đợt'),at('L05','mười ba'),at('L05','mùng chín')],m6=[at('L06','muộn hơn'),at('L06','sớm hơn')];
const mL=[at('L08','đợt'),at('L08','đợt',2),at('L09','đợt'),at('L09','đợt',2),at('L10','đợt')];
const b28=at('L11','ít nhất'),lien=at('L12','không thi'),t1=at('L12','thi đợt'),t3=at('L12','đợt ba'),c3=at('L13','lượt đầu'),c5=at('L13','đợt ba'),het=at('L13','không còn'),ra=c5-.3;
const mN=NOI.map(n=>at('L15',n)),dk=at('L16');
sfx(bo,'whoosh-fast',.4);sfx(lat+.2,'card-place',.55);sfx(giam,'pop-organic',.45);sfx(at('L02')+.05,'swipe-studio',.35);
m6.forEach(t=>sfx(t,'swipe-studio',.3));mL.forEach(t=>sfx(t,'pop-organic',.4));sfx(t1,'click-mouse-1',.4);mN.forEach(t=>sfx(t,'pop-organic',.36));

return[
{id:'mo',from:0,glow:1,html:`
 <div class="crown" id="vm" style="height:112px;left:473px;top:212px"></div>
 <div class="ph" id="de"><span>HSA 2027</span> giảm số đợt</div>
 <div id="so" data-qa="bo"><div class="gold">6</div><div class="gold">5</div></div>
 <div class="ph nh" id="nh6">đợt ở kỳ 2026</div><div class="ph nh" id="nh5">đợt ở kỳ 2027</div>
 <div class="ph" id="giam">Giảm<br>1&nbsp;đợt</div>
 <div id="ve">${[1,2,3,4,5,6].map(i=>`<div class="to"><small>Đợt</small><b>${i}</b></div>`).join('')}</div>
 <div class="hop" id="hoi"><div class="ph">Ít đợt hơn</div><i></i><div class="ph v">phải chọn lịch khéo hơn</div></div>`,
 tick(t,el){
  const S=$$('#so>div',el),a=P(t,lat-.06,.16,x=>x*x)*90,b=(1-P(t,lat+.1,.42,EB))*90;                         // lật: số 6 gập đi, số 5 bật lên
  st(S[0],{opacity:a<90?1:0,transform:`perspective(1100px) rotateX(${-a}deg)`});st(S[1],{opacity:a<90?0:1,transform:`perspective(1100px) rotateX(${b}deg)`});
  st($('#so',el),{transform:`scale(${1+.05*win(t,lat+.4,lat+.5,.14)+.008*Math.sin(t*2.4)})`});
  st($('#nh6',el),{opacity:1-P(t,lat,.18)});rise($('#nh5',el),P(t,lat+.24,.3),16);
  const g=P(t,giam,.26,x=>x*x);st($('#giam',el),{opacity:g,transform:`rotate(-8deg) scale(${lerp(2.1,1,g)})`});
  const q=P(t,bo+.42,.45,EIO);$$('.to',el).forEach((e,i)=>{const nh=win(t,.25+i*.24,.42+i*.24,.16);
   if(i==5){const f=P(t,bo+.12,.62,x=>x*x),r=Math.sin(t*34)*2.4*win(t,bo-.7,bo+.05,.4);st(e,{transform:`translate(${f*76}px,${f*330-60*Math.sin(f*Math.PI)}px) rotate(${r+f*62}deg)`,opacity:1-cl((f-.3)/.5),'--x':P(t,bo-.7,.4)})}
   else st(e,{transform:`translate(${q*69}px,${-14*nh-10*win(t,lat+.2+i*.05,lat+.32+i*.05,.14)}px)`,'--v':P(t,lat+.2+i*.05,.25)})});
  const h=at('L02');st($('#hoi',el),{opacity:P(t,h,.3),transform:`translateY(${(1-P(t,h,.42))*40}px)`});rise($('#hoi .v',el),P(t,h+.25,.35),18);st($('#hoi i',el),{transform:`scaleX(${P(t,h+.15,.5)})`});st($('#hoi .v',el),{textShadow:`0 0 26px rgba(255,190,80,${.8*P(t,at('L02','phải'),.3)})`})}},

{id:'s1',from:at('L03'),kicker:'Thứ nhất',title:['Kỳ thi 2027','ngắn hơn hẳn'],liTop:1140,liGap:68,
 card:{tone:'dark',head:'So lịch hai kỳ thi',note:'Lịch 2027 là dự kiến',foot:'Mỗi vạch là một đợt thi hai ngày, vẽ đúng tỉ lệ thời gian',html:`<div class="tl">
  ${[['Tháng 3',TX(3,3),TX(1,4)],['Tháng 4',TX(1,4),TX(1,5)],['Tháng 5',TX(1,5),818]].map((m,i)=>`<div class="th" style="left:${m[1]}px;width:${m[2]-m[1]}px;${i?'':'border-left:0'}"><span>${m[0]}</span></div>`).join('')}
  ${[[D26,'a','2026',6],[D27,'b','2027',5]].map(([D,c,n,so])=>`<div class="ray ${c}"></div><div class="dai ${c}" style="left:${TX(...D[0])}px;width:${TX(...D.at(-1))+2*PX-TX(...D[0])}px"></div>${D.map(d=>`<div class="vc ${c}" style="left:${TX(...d)}px;width:${2*PX}px"></div>`).join('')}
  <div class="tn ${c}">Kỳ ${n}: <b>${so} đợt</b></div>`).join('')}
  <div class="ng a" style="left:${TX(7,3)-6}px">7/3</div><div class="ng a" style="right:${818-TX(25,5)-6}px">24/5</div><div class="ng b" style="left:${TX(13,3)-6}px">13/3</div><div class="ng b" style="right:${818-TX(10,5)-6}px">9/5</div>
  <svg class="mt" viewBox="0 0 818 114"><g id="m1"><rect x="${TX(7,3)}" y="0" width="${6*PX}" height="114"/><path d="M${TX(7,3)} 0V114M${TX(13,3)} 0V114"/><path class="ar" d="M${TX(7,3)+5} 30H${TX(13,3)-7}m-13 -11l13 11l-13 11"/></g>
  <g id="m2"><rect x="${TX(10,5)}" y="0" width="${15*PX}" height="114"/><path d="M${TX(10,5)} 0V114M${TX(25,5)} 0V114"/><path class="ar" d="M${TX(25,5)-5} 30H${TX(10,5)+7}m13 -11l-13 11l13 11"/></g></svg>
  <div class="lc" id="l1" style="left:${TX(13,3)+16}px">Muộn hơn <b>6 ngày</b></div><div class="lc" id="l2" style="right:${818-TX(10,5)+16}px">Sớm hơn <b>15 ngày</b></div></div>`},
 items:[{at:m4[0],html:'Kỳ 2026 có <b>6 đợt</b>'},{at:m5[0],html:'Kỳ 2027 còn <b>5 đợt</b>'},{at:m6[0],html:'Bắt đầu muộn hơn <b>6 ngày</b>'},{at:at('L06','nhưng'),html:'Kết thúc sớm hơn <b>15 ngày</b>'}],
 tick(t,el){const s=this.from;$$('.ray',el).forEach((e,i)=>st(e,{transform:`scaleX(${P(t,s+.35+i*.15,.7)})`}));$$('.th',el).forEach((e,i)=>st(e,{opacity:P(t,s+.3+i*.12,.3)}));
  [['a',m4],['b',m5]].forEach(([c,m])=>{st($('.tn.'+c,el),{opacity:P(t,s+.5+(c=='b')*.15,.3)});st($('.tn.'+c+' b',el),{opacity:P(t,m[0],.25),transform:`scale(${lerp(.6,1,P(t,m[0],.35,EB))})`});
   const V=$$('.vc.'+c,el);V.forEach((e,i)=>{const k=P(t,m[0]+.05+i*.11,.34,EB),n=i==0?win(t,m[1],m[1]+.7,.2):i==V.length-1?win(t,m[2],m[2]+.7,.2):0;st(e,{opacity:cl(k*3),transform:`scale(${1+.25*n},${k*(1+.22*n)})`})});
   st($('.dai.'+c,el),{transform:`scaleX(${P(t,m[1],m[2]-m[1]+.3,EIO)})`});
   $$('.ng.'+c,el).forEach((e,i)=>rise(e,P(t,m[i+1],.3),c=='a'?14:-14))});
  m6.forEach((m,i)=>{const k=P(t,m-.1,.45);st($('#m'+(i+1),el),{opacity:k});ve2($('#m'+(i+1)+' .ar',el),P(t,m,.5));const e=$('#l'+(i+1),el);st(e,{opacity:P(t,m+.1,.3),transform:`translateX(${(i?1:-1)*(1-P(t,m+.1,.4))*30}px)`})})}},

{id:'s2',from:at('L07'),kicker:'Thứ hai',title:['Lưu ngay lịch','5 đợt dự kiến'],
 card:{tone:'paper',head:'Lịch thi HSA 2027',note:'Dự kiến',foot:'Có thể điều chỉnh theo lịch thi tốt nghiệp THPT',html:`<div class="lich">
  ${[[3,0,2],[4,2,2],[5,4,1]].map(m=>`<div class="thg" style="top:${m[1]*137}px;height:${m[2]*137-13}px"><small>Tháng</small><b>${m[0]}</b></div>`).join('')}
  ${LICH.map((d,i)=>`<div class="o hg" style="top:${i*137}px"><span class="dt">Đợt ${i+1}</span><span class="nd so">${d[1]}</span><span class="ma"><small>Mã đợt</small>${d[0]}</span></div>`).join('')}</div>`},
 tick(t,el){const s=this.from,xong=at('L10','mùng')+.45;$$('.thg',el).forEach((e,i)=>st(e,{'--t':P(t,mL[i*2],.3)}));
  $$('.hg',el).forEach((e,i)=>{const a=s+.38+i*.12,k=P(t,a,.36),n=mL[i],on=P(t,n,.25),h=Math.max(win(t,n,i<4?mL[i+1]-.05:1e9,.25),i<4?P(t,xong+i*.07,.25):0);st(e,{opacity:cl(k*1.4),transform:`translateX(${(1-k)*50}px)`,'--h':h.toFixed(3)});
   st($('.nd',e),{opacity:lerp(.3,1,on),transform:`scale(${1+.09*win(t,n+.02,n+.16,.14)})`});st($('.dt',e),{opacity:lerp(.45,1,on)});st($('.ma',e),{opacity:lerp(.45,1,on)})})}},

{id:'s3',from:at('L11'),kicker:'Thứ ba',title:['Muốn thi 2 lượt','cách đủ 28 ngày'],liTop:1140,liGap:68,
 card:{tone:'dark',head:'Chọn cặp đợt thi',note:'Lịch dự kiến, tối đa 2 lượt/năm',html:`<div class="cap">
  <svg class="cg" viewBox="0 0 818 200">${[0,1,2,3].map(i=>cung('r'+i,i,i+1,196,62,'do')).join('')}${cung('g1',0,2,196,138,'va')}${cung('g2',2,4,196,138,'va')}</svg>
  <div id="thuoc"><div class="d l"></div><div class="d r"></div><div class="v"></div><span class="lt" style="left:0">Lượt 1</span><span class="lt" style="right:0">Lượt 2</span><div class="ph s"><small>ít nhất</small> <b>0</b> ngày</div></div>
  ${[0,1,2,3].map(i=>`<div class="x" id="x${i}" style="left:${(NX(i)+NX(i+1))/2-22}px">${dau(0,44)}</div>`).join('')}
  <div class="nhan do" id="n1" style="left:${NX(0)+84-80}px">mới 2 tuần</div><div class="nhan va" id="n2" style="left:${NX(1)-110}px">đủ 28 ngày</div><div class="nhan va" id="n3" style="left:${NX(3)-110}px">đủ 28 ngày</div>
  ${LICH.map((d,i)=>`<div class="o dot" style="left:${i*168}px"><b>Đợt ${i+1}</b><span>${d[1]}</span>${i==1?KHOA:''}</div>`).join('')}
  <div id="gc">Hai đợt liền nhau chỉ cách <b>2 tuần</b></div><div class="vai" id="v0">Lượt 1</div><div class="vai" id="v1">Lượt 2</div>
  <div id="ld"><div class="cau">Chọn làm lượt đầu, còn kịp thi lượt sau?</div>${LICH.map((d,i)=>`<div class="kq ${i<3?'ok':'ko'}" style="left:${i*168}px">${dau(i<3,34)}${i<3?'Kịp':'Hết'}</div>`).join('')}</div></div>`},
 items:[{at:b28,html:'Cách nhau <b>ít nhất 28 ngày</b>'},{at:lien,html:'<b>Không thi</b> 2 đợt liền nhau'},{at:t1,html:'Thi đợt 1, lượt sau: <b>đợt 3</b>'},{at:c3,html:'Lượt đầu <b>chậm nhất đợt 3</b>'}],
 tick(t,el){const s=this.from,q=1-P(t,lien-.15,.25);
  $$('.dot',el).forEach((e,i)=>{const k=P(t,s+.4+i*.09,.4,EB);
   const g=Math.max(i==0?win(t,t1,ra):0,i==2?win(t,t3,ra):0,i==2?P(t,c5,.25):0,i==4?win(t,c5+.45,het-.05):0),l=i==1?win(t,t1+.35,ra):0,m=i>2?P(t,het+(i-3)*.18,.3):i<2?.0:0;
   st(e,{opacity:cl(k*2)*lerp(1,.5,Math.max(l*.7,m)),transform:`translateY(${(1-k)*30}px) scale(${1+.05*g})`,'--h':g.toFixed(3)});if(i==1){st($('.khoa',e),{opacity:l,transform:`scale(${lerp(1.8,1,l)})`});st($('span',e),{opacity:1-l})}});
  st($('#thuoc',el),{opacity:Math.min(P(t,s+.6,.3),q)});const c=P(t,b28,at('L11','ngày')+.1-b28,EIO),w=P(t,at('L11','hai đợt',1,-.1),.5);$('#thuoc b',el).textContent=Math.round(28*c);st($('#thuoc .v',el),{transform:`scaleX(${lerp(.0,1,Math.max(w*.35,c))})`});st($('#thuoc .s',el),{opacity:P(t,b28-.1,.25),transform:`translateX(-50%) scale(${1+.1*win(t,at('L11','ngày'),at('L11','ngày')+.15,.15)})`});
  $$('#thuoc .lt',el).forEach((e,i)=>st(e,{opacity:P(t,s+.9+i*.4,.3)}));$$('#thuoc .d',el).forEach((e,i)=>st(e,{opacity:P(t,s+.9+i*.4,.3)}));
  for(let i=0;i<4;i++){const a=lien+.1+i*.16,o=1-P(t,i?t1-.1:ra,.25);const r=$('#r'+i,el);ve(r,P(t,a,.35));r.style.opacity=o*(t>a?1:0);const x=$('#x'+i,el),b=P(t,a+.2,.3,EB);st(x,{opacity:cl(b*2)*(1-P(t,t1-.1,.2)),transform:`scale(${b})`})}
  st($('#n1',el),{opacity:win(t,t1+.35,ra)});ve($('#g1',el),P(t,t3-.1,.55,EIO));$('#g1',el).style.opacity=(t>t3-.1?1:0)*(1-P(t,ra,.25));st($('#n2',el),{opacity:win(t,t3+.25,ra),transform:`scale(${P(t,t3+.25,.35,EB)})`});
  ve($('#g2',el),P(t,c5+.1,.55,EIO));st($('#n3',el),{opacity:P(t,c5+.45,.25),transform:`scale(${P(t,c5+.45,.35,EB)})`});
  const a=[win(t,t1+.1,c3-.1),win(t,t3+.1,c3-.1)],v=[$('#v0',el),$('#v1',el)];v.forEach((e,i)=>st(e,{opacity:a[i],transform:`translateY(${(1-a[i])*-14}px)`}));
  st($('#gc',el),{opacity:win(t,s+1.1,t1-.15,.25)});st($('#ld',el),{opacity:P(t,c3-.02,.3)});$$('.kq',el).forEach((e,i)=>{const k=P(t,i<3?c5-.35+i*.17:het+(i-3)*.18,.34,EB);st(e,{opacity:cl(k*2),transform:`scale(${k})`})})}},

{id:'s4',from:at('L14'),kicker:'Thứ tư',title:['Điểm thi HSA','nằm ở đâu?'],
 card:{tone:'paper',head:'Điểm thi HSA 2027',note:'Theo đề án HSA 2027',foot:'Xem lịch thi công bố tại khaothi.vnu.edu.vn',html:`<div class="noi"><div class="bay"><b class="so">7</b><span>tỉnh,<br>thành phố</span></div>${NOI.map(n=>`<div class="o dd">${GHIM}<b>${n.replace(' ','&nbsp;')}</b><i></i></div>`).join('')}</div>`},
 html:`<div class="hop" id="nhac"><svg viewBox="0 0 120 120"><rect x="10" y="20" width="100" height="90" rx="14" fill="#F5F1E5"/><path d="M10 48V34a14 14 0 0 1 14-14h72a14 14 0 0 1 14 14v14z" fill="#FFCB66"/><path d="M36 10v20M84 10v20" stroke="#F5F1E5" stroke-width="8" stroke-linecap="round"/><g fill="#D3CBB7"><rect x="24" y="60" width="18" height="15" rx="3"/><rect x="51" y="60" width="18" height="15" rx="3"/><rect x="78" y="60" width="18" height="15" rx="3"/><rect x="24" y="84" width="18" height="15" rx="3"/><rect x="51" y="84" width="18" height="15" rx="3"/><rect x="78" y="84" width="18" height="15" rx="3"/></g><rect id="oc" x="22" y="58" width="22" height="19" rx="4" fill="#B4832C"/></svg><div class="ph v">Lịch dự kiến</div><div class="mo">Có thể điều chỉnh theo<br>lịch thi tốt nghiệp</div></div>`,
 tick(t,el){const s=this.from,b=at('L14','bảy');$('.bay b',el).textContent=t<b?'?':'7';st($('.bay b',el),{transform:`scale(${t<b?1:lerp(.5,1,P(t,b,.4,EB))})`});
  $$('.dd',el).forEach((e,i)=>{const k=P(t,s+.4+i*.08,.35),n=mN[i],g=P(t,n,.38,EB);st(e,{opacity:cl(k*1.4),'--h':win(t,n,i<6?mN[i+1]:n+1.1,.22).toFixed(3)});st($('.ghim',e),{opacity:lerp(.22,1,cl(g*2)),transform:`translateY(${t<n?0:-34*(1-g)}px)`});st($('b',e),{opacity:P(t,n,.22),transform:`translateX(${(1-P(t,n,.32))*18}px)`});st($('i',e),{opacity:1-P(t,n-.05,.15)})});
  const h=$('#nhac',el),k=P(t,dk,.42),d=at('L16','điều chỉnh');st(h,{opacity:P(t,dk,.3),transform:`translateY(${(1-k)*40}px)`});st($('.mo',h),{opacity:P(t,at('L16','vẫn'),.3)});
  st($('#oc',h),{transform:`translate(${27*(P(t,d,.35,EIO)+P(t,d+.75,.35,EIO))}px,${24*P(t,d+.75,.35,EIO)}px)`})}},

(()=>{const c=CTA({from:at('L17'),follow:at('L17','phô',1,-.25),title:['Em định thi','đợt mấy?'],note:'Bình luận đợt em chọn nhé!',
 tick(t,el){const a=at('L17','bình luận');$$('.ch',el).forEach((e,i)=>{const k=P(t,at('L17','đợt')+i*.09,.36,EB);st(e,{opacity:cl(k*2),transform:`scale(${k}) translateY(${-8*win(t,a+i*.16,a+.14+i*.16,.14)}px)`,'--h':win(t,a+i*.16,a+.2+i*.16,.14).toFixed(3)})})}});
 c.html+=`<div class="chs dark">${[1,2,3,4,5].map(i=>`<div class="o ch ph">Đợt ${i}</div>`).join('')}</div>`;return c})()
]}});
function ve2(e,k){st(e,{clipPath:e.parentNode.id=='m1'?`inset(-20px ${(1-k)*100}% -20px -20px)`:`inset(-20px -20px -20px ${(1-k)*100}%)`})}
