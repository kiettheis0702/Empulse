// Phụ đề: [chữ hiện ("|" xuống dòng, *từ khoá*), số từ của `say`]
const CP={L01:[['Đừng để *mất điểm oan* môn Sử',7],['chỉ vì *nhầm lẫn các mốc*|hoạt động cách mạng của Bác Hồ!',13]],
L02:[['2K9 chỉ cần nhớ *7 mốc* sau',9],['để *tự tin* xử lý các câu hỏi|thường gặp trong đề thi.',13]],
L03:[['Ngày *5/6/1911*,',10],['*Nguyễn Tất Thành*|rời *Bến Nhà Rồng*,',7],['bắt đầu hành trình|*tìm đường cứu nước*,',8],['giải phóng dân tộc.',4]],
L04:[['Ngày *18/6/1919*,',10],['Nguyễn Ái Quốc gửi *Bản yêu sách*|của nhân dân An Nam',12],['tới *Hội nghị Versailles*,',4],['đòi các quyền *tự do*,|*dân chủ* và *bình đẳng*',10],['cho nhân dân Việt Nam.',5]],
L05:[['Tháng *7/1920*,',7],['Nguyễn Ái Quốc đọc|*Luận cương của Lênin*,',8],['tìm thấy *con đường cứu nước*',6],['theo khuynh hướng|*cách mạng vô sản*.',7]],
L06:[['Tháng *12/1920*,',5],['Người tham gia sáng lập|*Đảng Cộng sản Pháp*,',9],['đánh dấu bước chuyển',4],['từ người yêu nước|trở thành *người cộng sản*.',9]],
L07:[['Tháng *6/1925*,',7],['Nguyễn Ái Quốc thành lập *Hội|Việt Nam Cách mạng Thanh niên*',12],['tại *Quảng Châu*,',3],['chuẩn bị những điều kiện cần thiết|cho sự ra đời của Đảng.',13]],
L08:[['Năm *1930*,',5],['Nguyễn Ái Quốc chủ trì Hội nghị|*hợp nhất* các tổ chức cộng sản',14],['tại *Hương Cảng*,',3],['thành lập *Đảng|Cộng sản Việt Nam*,',7],['tạo *bước ngoặt* quan trọng trong|lịch sử cách mạng dân tộc.',12]],
L09:[['Ngày *28/1/1941*,',11],['Nguyễn Ái Quốc *trở về nước*',6],['trực tiếp lãnh đạo cách mạng.',6]],
L10:[['Tháng *5/1941*,',4],['Người chủ trì|*Hội nghị Trung ương 8*,',8],['xác định *giải phóng dân tộc*|là *nhiệm vụ hàng đầu*',11],['và quyết định thành lập|*Mặt trận Việt Minh*.',9]],
L11:[['Ngày *2/9/1945*,',10],['tại *Quảng trường Ba Đình*,',5],['Chủ tịch Hồ Chí Minh|đọc *Tuyên ngôn Độc lập*,',10],['khai sinh nước *Việt Nam|Dân chủ Cộng hòa*.',9]],
L12:[['2K9 muốn ôn Sử *dễ nhớ*,',8],['không cần học vẹt?',4]],L13:[['*Follow Empire* ngay để cùng|hệ thống kiến thức mỗi ngày nhé!',12]]};
const CUE=[];for(const l of TIMING.lines){let i=0;const w=l.words;CP[l.id].forEach(([s,n])=>{CUE.push({t0:w[i].start-.06,t1:w[i+n-1].end,s});i+=n});if(i!==w.length)throw Error(l.id+' lệch số từ '+i+'/'+w.length)}
CUE.forEach((c,i)=>c.t1=CUE[i+1]&&CUE[i+1].t0-c.t1<.7?CUE[i+1].t0:c.t1+.35);
function capt(){const c=CUE.find(c=>T>=c.t0&&T<c.t1);if(!c)return;const L=c.s.split('|'),sz=48,lh=68;let hot=false,y=1380-L.length*lh;g.font=BF(sz,600);
  L.forEach((s,i)=>{const q=s.split('*'),h0=hot;let w=0;q.forEach(p=>w+=mw(p,BF(sz,600)));const u=ex(P(c.t0+i*.05,.22)),Y=y+i*lh;g.save();g.beginPath();g.rect(72,Y,(w+44)*u,lh);g.clip();g.fillStyle=C.d;g.fillRect(72,Y,w+44,lh);let x=94;q.forEach((p,k)=>{if(k)hot=!hot;txt(p,x,Y+50,BF(sz,600),hot?C.yel:'#fff');x+=mw(p,BF(sz,600))});g.restore()})}
function crown(){const w=112,h=w*246/294,x=70,y=238;al(1-P(K7,.3)+P(Z8+.1,.3),()=>g.drawImage(IM.logo,0,0,294,246,x,y,w,h))}
let mapless=0;
function renderAt(t){T=t;g=mg;g.setTransform(SK,0,0,SK,SX,SY);g.globalAlpha=1;setcam();mapbg();s_the();s_11();s_19();s_20();s_25();s_30();s_41();s_45();s_cover();s_exam();s_end();crown();g.setTransform(1,0,0,1,0,0);capt()}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
const SH=[0,tE,Z0,Z1,N1,B1,Z2,N2,V2,Z3,N3,F3,Z3b,C3,Z4,N4,P4,Z5,N5,K5,R5,Z6,N6,Z6b,G6,M6,Z7,N7,C7,K7,Z8,F8].map(t0=>({t0}));
const SFX=[[.05,'soft-hit-heavy',.7],[tE,'page-turn-crisp',.8],[A('L01','nhầm'),'click-mechanical',.6],[A('L01','mốc'),'error-buzzer-clean',.4],[Z0,'whoosh-fast',.5],[t02,'soft-hit-heavy',.7],...[0,1,2,3,4,5,6].map(i=>[t02+.27+i*Math.min(.24,(E('L02')-t02-1.2)/7),'pop-organic',.5]),
...[Z1,Z2,Z4,Z5,Z6,Z7].map(t=>[t+.1,'whoosh-deep',.55]),[N1,'card-place',.7],[A('L03','bến'),'pluck-soft',.6],[N2,'card-place',.7],[D2,'page-turn-crisp',.8],[V2-.12,'swipe-organic',.3],...['tự','dân','bình'].map((w,i)=>[A('L04',w,i===1?2:1)-.05,'thud-dull',.6]),[N3,'card-place',.7],[A('L05','luận'),'book-open',.7],[F3,'shimmer-aha',.5],[M3,'soft-hit-heavy',.6],[Z3b,'camera-shutter',.7],[N3b+.2,'pluck-soft',.5],[A('L06','trở'),'whoosh-fast',.5],[N4,'book-flip-1',.7],[Q4,'thud-dull',.6],[P4,'swipe-organic',.5],[N5,'card-place',.7],[H5,'riser-short-1s',.4],[K5,'bass-impact',.55],[R5,'whoosh-swish-large',.5],[N6,'card-place',.7],[A('L09','trở'),'soft-hit-heavy',.6],[Z6b,'page-turn-crisp',.6],[A('L10','nhiệm'),'thud-dull',.6],[M6,'book-flip-2',.7],[A('L10','mặt'),'soft-hit-heavy',.7],[N7,'card-place',.7],[C7,'swipe-organic',.5],[D7,'soft-hit-heavy',.6],[K7,'cloth-swoosh',.8],[K7+.45,'reveal-cinematic',.45],[Z8,'page-turn-crisp',.7],[F8,'pop-message',.7],[F8+.95,'click-mouse-1',.8],[F8+1.05,'confirm-bright',.4]].map(([t,id,gain])=>({t:+t.toFixed(3),id,gain}));
window.ready=Promise.all([document.fonts.load('40px Toony','ĐỀ'),document.fonts.load('600 40px Bahnschrift','ĐỀ'),...Object.values(IM).map(i=>i.decode())]).then(()=>true);
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
