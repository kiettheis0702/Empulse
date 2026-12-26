// Phụ đề: [chữ hiện ("|" xuống dòng, *từ khoá*), số từ của `say`]
const CP={L01:[['*Chiến tranh đặc biệt*,',4],['*Chiến tranh cục bộ*',4],['và *Việt Nam hóa chiến tranh*:',6],['3 chiến lược chiến tranh của Mỹ|tưởng *dễ nhớ*,',10],['nhưng lại rất *dễ nhầm lẫn*|khi làm bài thi Lịch sử.',12]],
L02:[['Chỉ cần nắm chắc *thời gian*,|*lực lượng*, *âm mưu*, *thủ đoạn*',12],['và những *thắng lợi tiêu biểu*|dưới đây,',8],['2K9 sẽ dễ dàng *phân biệt*|cả 3 chiến lược.',12]],
L03:[['Chiến lược *Chiến tranh đặc biệt*',7],['*1961 – 1965*',12]],
L04:[['Được triển khai dưới thời|Tổng thống *Kennedy và Johnson*,',10],['Chiến tranh đặc biệt là hình thức|chiến tranh xâm lược *thực dân mới*,',14],['sử dụng *quân đội Sài Gòn*|làm *lực lượng chủ yếu*,',11],['dưới sự chỉ huy của *cố vấn Mỹ*',8],['và dựa vào *vũ khí, phương tiện*|chiến tranh của Mỹ.',11]],
L05:[['Với âm mưu *“dùng người Việt|đánh người Việt”*,',9],['Mỹ thực hiện chính sách *dồn dân*,|lập *“ấp chiến lược”*',11],['và sử dụng các chiến thuật|*“trực thăng vận”*, *“thiết xa vận”*.',12]],
L06:[['Quân dân ta đã từng bước|*đánh bại* chiến lược này',11],['bằng những *thắng lợi tiêu biểu*:',6],['*Ấp Bắc* (1963),',7],['*Bình Giã* (1964 – 1965),',11],['*Ba Gia* (1965) và *Đồng Xoài* (1965).',11]],
L07:[['Chiến lược *Chiến tranh cục bộ*',7],['*1965 – 1968*',12]],
L08:[['Sau thất bại của|Chiến tranh đặc biệt,',8],['dưới thời Tổng thống *Johnson*,',5],['Mỹ chuyển sang thực hiện|chiến lược *Chiến tranh cục bộ*.',11]],
L09:[['Đây là hình thức chiến tranh|xâm lược *thực dân mới*,',11],['được tiến hành bằng *quân Mỹ*,|quân đồng minh của Mỹ',11],['và quân đội Sài Gòn,',5],['trong đó *quân Mỹ*|giữ *vai trò chủ yếu*.',9]],
L10:[['Nhằm nhanh chóng tạo|*ưu thế quân sự*',8],['và giành lại *thế chủ động*|trên chiến trường,',9],['Mỹ tiến hành các cuộc hành quân|*“tìm diệt”*, *“bình định”*,',11],['đồng thời tiến hành',4],['*chiến tranh phá hoại|miền Bắc* lần thứ nhất.',9]],
L11:[['Những *thắng lợi tiêu biểu*|của quân dân ta',9],['trong giai đoạn này là',5],['chiến thắng *Vạn Tường* (1965),',9],['thắng lợi trong *hai mùa khô*|(1965–1966 và 1966–1967),',15],['đặc biệt là cuộc *Tổng tiến công|và nổi dậy Xuân Mậu Thân* (1968).',18]],
L12:[['Chiến lược *Việt Nam hóa|chiến tranh*',8],['*1969 – 1973*',12]],
L13:[['Sau thất bại của|Chiến tranh cục bộ,',8],['dưới thời Tổng thống *Nixon*,',5],['Mỹ chuyển sang chiến lược|*Việt Nam hóa chiến tranh*.',10]],
L14:[['Đây tiếp tục là hình thức|chiến tranh xâm lược *thực dân mới*,',13],['sử dụng *quân đội Sài Gòn*|làm *lực lượng chủ yếu*,',11],['có sự phối hợp về *hỏa lực*,|*không quân*, *hậu cần* và *cố vấn Mỹ*.',15]],
L15:[['Với âm mưu tiếp tục *“dùng người|Việt đánh người Việt”*',11],['và *giảm thương vong*|của quân Mỹ,',7],['Mỹ *từng bước rút quân*,',5],['tăng cường sức mạnh|cho *quân đội Sài Gòn*,',9],['đồng thời mở rộng chiến tranh|sang *Lào* và *Campuchia*.',10]],
L16:[['Những *thắng lợi tiêu biểu*|của quân dân ta',9],['trong giai đoạn này là',5],['chiến thắng *Đường 9 – Nam Lào*|(1971)',11],['và cuộc *Tiến công chiến lược*|năm 1972,',11],['góp phần làm *thất bại* chiến lược|Việt Nam hóa chiến tranh của Mỹ.',14]],
L17:[['Chốt lại bằng *bảng so sánh*',6],['*3 chiến lược*.',3],['Dễ nhầm nhất là *lực lượng chủ yếu*:',8],['Chiến tranh cục bộ là *quân Mỹ*,',7],['hai chiến lược còn lại',5],['là *quân đội Sài Gòn*.',5]],
L18:[['2K9 muốn Empire Team|hệ thống tiếp',9],['*chủ đề Lịch sử nào*?',5],['*Comment* ngay bên dưới nhé!',5]]};
const CUE=[];for(const l of TIMING.lines){let i=0;const w=l.words;CP[l.id].forEach(([s,n])=>{CUE.push({t0:w[i].start-.06,t1:w[i+n-1].end,s});i+=n});if(i!==w.length)throw Error(l.id+' lệch số từ '+i+'/'+w.length)}
CUE.forEach((c,i)=>c.t1=CUE[i+1]&&CUE[i+1].t0-c.t1<.7?CUE[i+1].t0:c.t1+.35);
function capt(){const c=CUE.find(c=>T>=c.t0&&T<c.t1);if(!c)return;const L=c.s.split('|'),sz=48,lh=68;let hot=false,y=(c.t0>=S("L17")-.1&&c.t0<S("L18")-.1?1504:1380)-L.length*lh;g.font=BF(sz,600);
  L.forEach((s,i)=>{const q=s.split('*'),h0=hot;let w=0;q.forEach(p=>w+=mw(p,BF(sz,600)));const u=ex(P(c.t0+i*.05,.22)),Y=y+i*lh;g.save();g.beginPath();g.rect(72,Y,(w+44)*u,lh);g.clip();g.fillStyle=C.d;g.fillRect(72,Y,w+44,lh);let x=94;q.forEach((p,k)=>{if(k)hot=!hot;txt(p,x,Y+50,BF(sz,600),hot?C.yel:'#fff');x+=mw(p,BF(sz,600))});g.restore()})}
function crown(){const w=112,h=w*246/294,x=70,y=238;g.drawImage(IM.logo,0,0,294,246,x,y,w,h)}
function renderAt(t){T=t;g=mg;g.setTransform(SK,0,0,SK,SX,SY);g.globalAlpha=1;setcam();bando();s_thang1();s_thang2();s_mo();s_thang3();
  s_bai();s_cover();
  s_ch(0,C1,A1);s_tt1();s_bc(0,B1,D1,'h21b',.45,.35,'L04','Lính Sài Gòn xuống trực thăng Mỹ, 4/1963 · NARA');s_doi1();s_am1();s_ap();s_van();
  s_ch(1,C2,A2);s_sang(1,A2,B2,'L08','johnson','JOHNSON','1963 – 1969');s_bc(1,B2,D2,'danang2',.5,.42,'L09','Lính thủy đánh bộ Mỹ vào Đà Nẵng, 3/1965');s_doi2();s_uu();s_tim();s_bom();
  s_ch(2,C3,A3);s_sang(2,A3,B3,'L13','nixon2','NIXON','1969 – 1974');s_vanla();s_doi3();s_am3();s_rut();s_vh();s_bai3();if(T>=Z8&&T<Z9+.45)s_bang();if(T>=Z9)s_end();
  crown();g.setTransform(1,0,0,1,0,0);capt()}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
const SH=[0,Z0,ZT,C1,A1,B1,D1,E1,F1,G1,I1,C2,A2,B2,D2,E2,F2,G2,I2,A('L11','hai')-.1,MT,C3,A3,B3,D3,E3,F3,G3,H3,I3,TC,TB,Z8,LL,Z9].map(t0=>({t0}));
const SFX=[[.05,'soft-hit-heavy',.7],[n1[1],'pop-organic',.5],[n1[2],'pop-organic',.5],[Z0+.1,'page-turn-crisp',.6],[F0,'swipe-organic',.5],[F0+.6,'whoosh-fast',.4],[L0,'error-buzzer-clean',.35],[ZT+.1,'whoosh-fast',.4],...M0.map(t=>[t,'click-mechanical',.5]),[PB,'confirm-bright',.35],
...[C1,C2,C3].flatMap(t=>[[t+.1,'whoosh-deep',.55],[t+.35,'bass-impact',.5]]),[A('L04','ken-nơ-đi')-.1,'card-place',.6],[A('L04','giôn-xơn')-.1,'card-place',.6],[B1,'whoosh-fast',.35],[D1,'swipe-organic',.4],[A('L04','chủ')-.05,'thud-dull',.6],[A('L04','vũ')-.1,'whoosh-deep',.3],[E1,'page-turn-crisp',.4],[F1,'swipe-organic',.4],[A('L05','lập')-.1,'thud-dull',.5],[G1,'whoosh-fast',.4],[A('L05','thiết')-.1,'whoosh-deep',.35],
...['ấp','bình','ba','đồng'].map(w=>[A('L06',w,w==='ba'?2:1)-.1,'soft-hit-heavy',.55]),[A('L08','thất')+.15,'thud-dull',.6],[A('L08','dưới'),'whoosh-fast',.35],[A('L08','mỹ'),'card-place',.6],[B2,'swipe-organic',.4],[D2,'whoosh-fast',.35],[A('L09','trong')+.25,'thud-dull',.65],[E2,'camera-shutter',.4],[F2,'swipe-organic',.4],[A('L10','tìm')-.05,'click-mechanical',.6],[A('L10','bình')-.15,'whoosh-fast',.35],[G2,'whoosh-deep',.5],
[A('L11','vạn')-.1,'soft-hit-heavy',.55],[A('L11','sáu',2)-.1,'card-place',.5],[A('L11','sáu',5)-.1,'card-place',.5],[MT,'whoosh-fast',.4],[A('L11','tổng')-.05,'reveal-cinematic',.5],[A('L11','xuân')-.1,'bass-impact',.5],[A('L13','thất')+.15,'thud-dull',.6],[A('L13','dưới'),'whoosh-fast',.35],[A('L13','mỹ'),'card-place',.6],[B3,'swipe-organic',.4],[D3,'whoosh-fast',.35],[A('L14','chủ')-.05,'thud-dull',.6],...['hỏa','không','hậu','cố'].map(w=>[A('L14',w)-.08,'pop-organic',.5]),
[E3,'page-turn-crisp',.4],[F3,'whoosh-fast',.35],[G3,'camera-shutter',.4],[H3,'whoosh-deep',.4],[A('L15','lào')-.1,'pluck-soft',.5],[A('L15','cam-pu-chia')-.1,'pluck-soft',.5],[A('L16','đường')-.1,'soft-hit-heavy',.55],[TC,'whoosh-fast',.4],[A('L16','tiến')-.1,'reveal-cinematic',.45],[TB,'swipe-organic',.4],[A('L16','thất')+.15,'bass-impact',.55],
[Z8+.1,'page-turn-crisp',.6],[LL,'click-mechanical',.5],[A('L17','cục')-.1,'pluck-soft',.5],[Z9+.1,'whoosh-fast',.4],...[0,1,2].map(i=>[Z9+.9+i*.3,'pop-message',.4]),[A('L18','comment')+1,'click-mouse-1',.7]].map(([t,id,gain])=>({t:+t.toFixed(3),id,gain}));
window.ready=Promise.all([document.fonts.load('40px Toony','ĐỀ'),document.fonts.load('600 40px Bahnschrift','ĐỀ'),...Object.values(IM).map(i=>i.decode())]).then(()=>true);
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
