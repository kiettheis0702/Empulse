// Phụ đề: [chữ hiện ("|" xuống dòng, *từ khoá*), số từ của `say`]
const CP={L01:[['*ASEAN* là một trong những',5],['nội dung quan trọng',4],['trong chương trình *Lịch sử 12*.',7]],
L02:[['Tuy nhiên, không ít học sinh|vẫn *nhầm lẫn* giữa các mốc',12],['thời gian hình thành|và phát triển của tổ chức này.',11]],
L03:[['Cùng hệ thống nhanh|*6 mốc thời gian* quan trọng',10],['về ASEAN mà 2K9 cần *nắm chắc*|trước khi đi thi nhé!',14]],
L04:[['Ngày *8/8/1967*,',10],['*Hiệp hội các quốc gia|Đông Nam Á* được thành lập',11],['tại *Bangkok, Thái Lan*,',5],['với *5 quốc gia sáng lập*:',6],['Indonesia, Malaysia, Philippines,|Singapore và Thái Lan.',7]],
L05:[['Năm *1976*, tại *Hội nghị cấp cao|ASEAN lần thứ nhất*,',14],['các nước thành viên ký|*Hiệp ước Thân thiện và Hợp tác*',12],['ở Đông Nam Á *(Hiệp ước Bali)*,',8],['xác lập những *nguyên tắc cơ bản*|trong quan hệ giữa các quốc gia.',14]],
L06:[['Sự kiện này đánh dấu|*bước phát triển mới* của ASEAN.',11]],
L07:[['Ngày *28/7/1995*,',11],['Việt Nam chính thức trở thành|*thành viên thứ 7* của ASEAN,',12],['đánh dấu bước tiến quan trọng',6],['trong quá trình|*hội nhập khu vực*.',7]],
L08:[['Ngày *30/4/1999*,',10],['*Campuchia* chính thức|gia nhập ASEAN,',6],['nâng số lượng thành viên|của tổ chức lên *10 quốc gia*.',12]],
L09:[['Sự kiện này đánh dấu|bước tiến quan trọng',9],['trong quá trình *mở rộng ASEAN*.',6]],
L10:[['Ngày *20/11/2007*,',11],['*Hiến chương ASEAN*|được ký kết tại Singapore,',8],['tạo *cơ sở pháp lý và thể chế*|cho hoạt động của tổ chức.',14]],
L11:[['Hiến chương chính thức *có hiệu lực*|vào ngày *15/12/2008*.',19]],
L12:[['Ngày *31/12/2015*,',14],['Cộng đồng ASEAN chính thức|được hình thành với *3 trụ cột*:',12],['Cộng đồng *Chính trị – An ninh*,',6],['Cộng đồng *Kinh tế*,',4],['Cộng đồng *Văn hóa – Xã hội*.',6]],
L13:[['Đây là dấu mốc quan trọng,',6],['đưa quá trình *liên kết và hợp tác|khu vực* lên một *tầm cao mới*.',15]],
L14:[['*6 mốc thời gian*, cả một hành trình|phát triển của ASEAN.',12],['2K9 đã nhớ được|*bao nhiêu mốc* rồi nhỉ?',11]],
L15:[['*Lưu ngay* video này,',4],['và *follow Empire Team*,',4],['để mỗi ngày chinh phục thêm|một chủ đề kiến thức *Lịch sử* nhé!',14]]};
const CUE=[];for(const l of TIMING.lines){let i=0;const w=l.words;CP[l.id].forEach(([s,n])=>{CUE.push({t0:w[i].start-.06,t1:w[i+n-1].end,s});i+=n});if(i!==w.length)throw Error(l.id+' lệch số từ '+i+'/'+w.length)}
CUE.forEach((c,i)=>c.t1=CUE[i+1]&&CUE[i+1].t0-c.t1<.7?CUE[i+1].t0:c.t1+.35);
function capt(){const c=CUE.find(c=>T>=c.t0&&T<c.t1);if(!c)return;const L=c.s.split('|'),sz=48,lh=68;let hot=false,y=1380-L.length*lh;g.font=BF(sz,600);
  L.forEach((s,i)=>{const q=s.split('*'),h0=hot;let w=0;q.forEach(p=>w+=mw(p,BF(sz,600)));const u=ex(P(c.t0+i*.05,.22)),Y=y+i*lh;g.save();g.beginPath();g.rect(72,Y,(w+44)*u,lh);g.clip();g.fillStyle=C.d;g.fillRect(72,Y,w+44,lh);let x=94;q.forEach((p,k)=>{if(k)hot=!hot;txt(p,x,Y+50,BF(sz,600),hot?C.yel:'#fff');x+=mw(p,BF(sz,600))});g.restore()})}
function crown(){const w=112,h=w*246/294,x=70,y=238;g.drawImage(IM.logo,0,0,294,246,x,y,w,h)}
let mapless=0;
function renderAt(t){T=t;g=mg;g.setTransform(SK,0,0,SK,SX,SY);g.globalAlpha=1;setcam();mapbg();nuoc();s_67();s_76();s_95();s_99();s_07();s_15();s_noi();s_cover();s_end();crown();g.setTransform(1,0,0,1,0,0);capt()}
const frame=(f,q=.94)=>{renderAt(f/FPS);return cv.toDataURL('image/jpeg',q)};
const SH=[0,tE,Z0,Z1,N1,B1,Z2,N2,K2,X2,Z2b,Z3,N3,D3,Z4,N4,U4,Z4b,Z5,N5,T5,Z5b,Z6,N6,B6,Z7,Z8,Q8,F8].map(t0=>({t0}));
const SFX=[[.05,'soft-hit-heavy',.7],[tE,'page-turn-crisp',.8],[A('L02','lẫn'),'error-buzzer-clean',.4],[A('L03','nhanh')-.2,'whoosh-fast',.5],[A('L03','nhanh')+.5,'confirm-bright',.35],
...[Z1,Z2,Z3,Z4,Z5,Z6].map(t=>[t+.1,'whoosh-deep',.55]),[N1,'card-place',.7],[N1+.1,'camera-shutter',.5],[F1,'swipe-organic',.4],[B1,'whoosh-fast',.45],...['IDN','MYS','PHL','SGP','THA'].map(k=>[JO[k],'pop-organic',.6]),
[N2-.15,'camera-shutter',.3],[K2,'book-flip-1',.7],[H2,'thud-dull',.7],[X2,'swipe-organic',.5],...[0,1,2,3].map(i=>[X2+.37+i*.3,'click-mechanical',.45]),[Z2b,'shimmer-aha',.45],
[N3,'soft-hit-heavy',.7],[V3,'reveal-cinematic',.4],[D3,'card-place',.7],[H3,'thud-dull',.5],[N4,'soft-hit-heavy',.7],[U4,'whoosh-fast',.5],[M4,'bass-impact',.5],[Z4b,'page-turn-crisp',.6],...[0,1,2,3,4].map(i=>[Z4b+.3+i*.24,'pop-organic',.45]),
[N5,'book-open',.7],[K5,'thud-dull',.55],[T5,'swipe-organic',.5],[P5+.15,'thud-dull',.7],[C5+.15,'thud-dull',.7],[Z5b,'whoosh-fast',.4],[R5,'soft-hit-heavy',.6],[N6,'camera-shutter',.7],[B6,'whoosh-swish-large',.45],...C6.map(t=>[t+.02,'thud-dull',.4]),[Z7+.1,'whoosh-fast',.25],[L7,'pluck-soft',.6],[T7,'reveal-cinematic',.45],
[Z8,'page-turn-crisp',.7],[Q8,'book-flip-2',.6],[F8+.1,'pop-message',.7],[A('L15','lưu')+.25,'click-mouse-1',.8],[G8+.55,'click-mouse-1',.8],[G8+.65,'confirm-bright',.4]].map(([t,id,gain])=>({t:+t.toFixed(3),id,gain}));
window.ready=Promise.all([document.fonts.load('40px Toony','ĐỀ'),document.fonts.load('600 40px Bahnschrift','ĐỀ'),...Object.values(IM).map(i=>i.decode())]).then(()=>true);
if(location.hash==='#play')ready.then(()=>{const s=performance.now();(function L(){renderAt(((performance.now()-s)/1000)%END);requestAnimationFrame(L)})()});
