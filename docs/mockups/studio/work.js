// New pages of the Video group. Same rules as mock.js: look, spacing, copy and markup are the
// reference; this rendering code and its sample state are not.
// States: ?state=loading|empty|error|running|failed|stale|playing on the pages that have them.
const ui = {
  start: 'y-tuong', edit: 'chinh', source: true, scene: 1, step: 'kich-ban', panel: 'doan', clip: 'sfx-1',
  part: 0, shelf: 'am-thanh', cat: '', safe: false, menu: '', from: 'nhac', final: 'cuoi',
  pic: '', dialog: '', where: 'video',
}
const img = (src, pos = '50% 50%') => `<img src="${src}" alt="" style="object-position:${pos}" />`
const still = (src, extra = '', pos) => `<span class="still" ${extra}>${src ? img(src, pos) : icon('image')}</span>`
const pick = (label, options, wide = true, value = 0) => {
  const box = `<span class="select-field ${wide ? 'wide' : ''}"><select class="field" ${label ? '' : 'aria-label="Chọn"'}>${options.map((o, i) => `<option ${i === value ? 'selected' : ''}>${o}</option>`).join('')}</select>${icon('chevron-down')}</span>`
  return label ? `<label><span class="label">${label}</span>${box}</label>` : box
}
const seg = (key, items, extra = '', label = '') =>
  `<div class="segments ${extra}" role="group" ${label ? `aria-label="${label}"` : ''}>${items.map(([id, text]) => `<button data-ui="${key}" data-value="${id}" aria-pressed="${ui[key] === id}">${text}</button>`).join('')}</div>`
const fixed = (items, on = 0, label = '') =>
  `<div class="segments fill" role="group" aria-label="${label}">${items.map((t, i) => `<button aria-pressed="${i === on}">${t}</button>`).join('')}</div>`
const tick = (title, note, on = true) =>
  `<label class="tick"><input class="form-check" type="checkbox" ${on ? 'checked' : ''} /><span>${title}${note ? `<small>${note}</small>` : ''}</span></label>`
const dial = (name, value, at, min = 0, max = 100) =>
  `<label class="dial"><span>${name}</span><output>${value}</output><input type="range" min="${min}" max="${max}" value="${at}" /></label>`
const task = (title, note, share) => `<div class="task" role="status"><span><strong>${title}</strong><br /><span class="meta">${note}</span></span>
  <button class="btn quiet">Dừng</button><progress max="100" ${share ? `value="${share}"` : ''} aria-label="${title}"></progress></div>`
const failed = (title, note, log) => `<div class="task" role="alert" data-failed="true"><span><strong>${title}</strong><br /><span class="meta">${note}</span></span>
  <div class="actions"><button class="btn quiet">${icon('refresh-cw')}Thử lại</button><button class="btn quiet">${icon('message-square')}Nhờ AI xử lý</button></div>
  <details><summary>Chi tiết lỗi</summary><pre>${log}</pre></details></div>`
const bar = (back, to, title, rest) => `<header class="work-bar"><button class="icon-btn" data-go="${to}" title="${back}" aria-label="${back}">${icon('arrow-left')}</button><h1 title="${title}">${title}</h1>${rest}</header>`
const transport = (now, all) => `<div class="transport"><button class="icon-btn" title="Phát" aria-label="Phát">${icon('play')}</button>
  <input type="range" min="0" max="100" value="40" aria-label="Vị trí phát" /><span class="clock">${now} / ${all}</span>
  <button class="icon-btn" title="Tắt tiếng" aria-label="Tắt tiếng">${icon('volume-2')}</button><button class="icon-btn" title="Toàn màn hình" aria-label="Toàn màn hình">${icon('maximize')}</button></div>`
const wave = (n = 150, seed = 1) => {
  let d = ''
  for (let i = 0; i < n; i++) {
    const h = 2 + Math.abs(Math.sin(i * 0.9 * seed) * Math.cos(i * 0.23) * 13) + (i % 17 < 2 ? 0 : 2)
    d += `M${i * 4 + 2} ${16 - h}V${16 + h}`
  }
  return `<svg class="wave" viewBox="0 0 ${n * 4} 32" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="2" /></svg>`
}
const P = (n) => `posters/${n}.jpg`, T = (n) => `stills/${n}`
const LECTURE = T('lecture.jpg')

/* ---------- Dựng mới ---------- */
const recent = (title, rows, empty) => `<aside class="recent" aria-label="${title}"><h2>${title}</h2>${state === 'loading'
  ? '<div role="status" aria-label="Đang đọc">' + '<div class="skeleton" style="height:56px;margin:12px 0"></div>'.repeat(4) + '</div>'
  : state === 'empty' ? `<p class="meta">${empty}</p>`
    : state === 'error' ? `<p class="meta">Chưa đọc được danh sách.</p><button class="btn quiet" style="margin-top:8px">${icon('refresh-cw')}Thử lại</button>`
      : rows.map(([src, name, note, to]) => `<button class="recent-row" data-go="${to}">${still(src)}<span class="min-w-0"><strong title="${name}">${name}</strong><small>${note}</small></span>${icon('chevron-right')}</button>`).join('')}</aside>`

function createPage() {
  const idea = `<h1>Video mới nói về gì?</h1>
    <label><span class="sr-only">Nội dung</span><textarea class="field area" rows="6" placeholder="Ví dụ: Vì sao chai nước bỏ ngăn đá lại phình ra? Cho học sinh lớp 8, giọng gần gũi. Có thể dán bài viết, kịch bản hoặc link."></textarea></label>
    <div class="start-fields">
      <div><span class="label">Khung hình</span>${fixed(['Dọc 9:16', 'Ngang 16:9', 'Vuông 1:1'], 0, 'Khung hình')}</div>
      ${pick('Thời lượng', ['Khoảng 30 giây', 'Khoảng 45 giây', 'Khoảng 60 giây', 'Khoảng 90 giây', 'Theo độ dài nội dung'], true, 1)}
      ${pick('Phong cách hình', ['Thiết kế riêng cho video này', 'Chọn từ kho mẫu…'])}
      ${pick('Giọng đọc', ['Ngọc Huyền', 'Empire Nam', 'Thiện Minh', 'Mai Phương', 'Chưa cần giọng'])}
    </div>
    <div class="start-actions"><button class="btn-primary">${icon('sparkles')}Nhờ AI viết kịch bản</button><button class="btn quiet" data-go="dung-moi?du-an=empire-cot-den-bong">Tự viết</button>
      <span class="meta">Bước này chỉ viết kịch bản, chưa dựng hình và không tốn phí dịch vụ.</span></div>`
  const beats = [[1.4, 'thu-bau-troi-xanh'], [2.8, 'nam-sau-gap-lai'], [3.2, 'casio-fx580'], [1.9, 'empire-vl11'], [4.1, 'empire-suez'], [2.2, 'htht-zine'], [3.6, 'mai-quiz'], [2.4, 'ulaw-2027-dgnl'], [5.1, 'tia-nang-cuoi'], [3.3, 'max-dia-ly-suez']]
  const sample = `<h1>Lấy nhịp từ video nào?</h1>
    <p>Studio đo chỗ cắt, độ dài từng cảnh và màu của video mẫu, rồi dựng khung kịch bản cùng nhịp. Nội dung và hình ảnh là của bạn.</p>
    ${state === 'running' ? task('Đang đo nhịp dựng', 'Tìm chỗ cắt cảnh trong mau-tiktok.mp4') : state === 'failed'
      ? failed('Không tải được video từ link này', 'Video có thể ở chế độ riêng tư hoặc đã bị xóa. Thử link khác hoặc chọn tệp trên máy.', 'yt-dlp: ERROR: This video is unavailable')
      : source('mau-tiktok.mp4', '0:30 · 1080 × 1920', P('htht-zine')) + `
    <dl class="beat-facts"><div><dt>Độ dài</dt><dd>30 giây</dd></div><div><dt>Số cảnh</dt><dd>10</dd></div><div><dt>Trung bình mỗi cảnh</dt><dd>3,0 giây</dd></div><div><dt>Nhịp</dt><dd>Nhanh ở đầu, chậm dần</dd></div></dl>
    <div class="beats" aria-label="Các cảnh theo độ dài">${beats.map(([s, p]) => `<span class="still" style="flex-grow:${s * 10}">${img(P(p))}<span>${String(s).replace('.', ',')}s</span></span>`).join('')}</div>
    <label><span class="label">Video của bạn nói về gì?</span><textarea class="field area" rows="3" placeholder="Ví dụ: 3 lỗi hay gặp khi bấm máy tính Casio"></textarea></label>
    <div class="start-actions"><button class="btn-primary">${icon('sparkles')}Viết kịch bản theo nhịp này</button></div>`}`
  return `<main class="work" aria-label="Dựng mới"><div class="work-scroll"><div class="start"><section class="start-form">
    ${seg('start', [['y-tuong', 'Từ ý tưởng'], ['mau', 'Theo nhịp video mẫu']], 'inline', 'Cách bắt đầu')}${ui.start === 'mau' ? sample : idea}</section>
    ${recent('Đang làm', [
      [T('streetlamp-photo.jpg'), 'Đo chiều cao cột đèn bằng bóng', 'Kịch bản · 2/4 cảnh đã chốt', 'dung-moi?du-an=empire-cot-den-bong'],
      ['', 'Vì sao? #03 Chai nước bỏ ngăn đá sao lại phình?', 'Kịch bản · 0/7 cảnh đã chốt', 'dung-moi?du-an=empire-cot-den-bong'],
      [P('thu-bau-troi-xanh'), 'Vì sao bầu trời màu xanh?', 'Bản nháp 2 · 1 ghi chú chưa xong', 'dung-moi?du-an=empire-cot-den-bong&buoc=nhap'],
      ['', 'Tiếng Anh 9 · Tổng ôn Unit 1–3', 'Sẵn sàng dựng', 'dung-moi?du-an=empire-cot-den-bong&buoc=dung'],
    ], 'Kịch bản bạn viết sẽ nằm ở đây để làm tiếp.')}</div></div></main>`
}
const REVIEW = [['circle-check', 'state-ok', 'Đã chốt'], ['triangle-alert', 'state-fix', 'Cần sửa'], ['circle-dashed', 'state-wait', 'Chờ duyệt'], ['circle-check', 'state-ok', 'Đã chốt']]
const secs = (n) => String(n).replace('.', ',') + ' giây'
function projectPage(params) {
  const step = params.get('buoc') ?? 'kich-ban'
  const steps = [['kich-ban', 'Kịch bản', '2/4 cảnh đã chốt'], ['nhap', 'Bản nháp', 'Bản 2'], ['dung', 'Dựng', 'Chưa dựng']]
  const to = (s) => `dung-moi?du-an=empire-cot-den-bong&buoc=${s}`
  const nav = `<nav class="steps" aria-label="Các bước">${steps.map(([id, t, n], i) => `${i ? icon('chevron-right') : ''}<button data-go="${to(id)}" ${id === step ? 'aria-current="step"' : ''}>${t}<small>${n}</small></button>`).join('')}</nav>`
  const action = step === 'kich-ban' ? `<button class="btn-primary" data-go="${to('nhap')}">Dựng bản nháp</button>`
    : step === 'nhap' ? `<button class="btn-primary" data-go="${to('dung')}">Chốt bản này</button>` : ''
  const ask = `<button class="btn quiet" title="Nhờ AI" aria-label="Nhờ AI">${icon('message-square')}<span class="btn-text">Nhờ AI</span></button>`
  return `<main class="work" aria-label="Dựng mới">${bar('Về Dựng mới', 'dung-moi', 'Đo chiều cao cột đèn bằng bóng', nav + ask + action)}${step === 'nhap' ? roughCut() : step === 'dung' ? finalBuild() : script()}</main>`
}
// One choice, one line below it. The line says what will happen or asks for the one thing missing.
function picture(s) {
  const from = ui.pic || (s.img ? 'tep' : 've')
  const rows = [['ve', 'Tự vẽ'], ['tep', 'Tệp của tôi'], ['web', 'Trang web'], ['ai', 'AI tạo']]
  const under = {
    ve: '<div class="under"><span class="meta">Hình được vẽ theo mô tả ở trên khi dựng.</span></div>',
    tep: `<div class="under"><span class="meta truncate">${s.img ? s.img.replace('.jpg', '.png') : 'Chưa chọn tệp'}</span><button class="btn quiet" data-ui="dialog" data-value="kho">${s.img ? 'Đổi tệp' : 'Chọn tệp'}</button></div>`,
    web: '<div class="paste" style="margin-top:8px"><input class="field" aria-label="Link trang web" placeholder="https://…" /><button class="btn quiet">Chụp trang</button></div>',
    ai: '<div class="under"><span class="meta">Dịch vụ tạo video có thể tính phí. Studio luôn hỏi trước khi gọi. Bản nháp dùng hình phác.</span></div>',
  }
  return `<div class="segments fill" role="group" aria-label="Lấy hình từ">${rows.map(([id, t]) => `<button data-ui="pic" data-value="${id}" aria-pressed="${id === from}">${t}</button>`).join('')}</div>${under[from]}`
}
// The only dialog of these pages: choose a file, or look at the frames behind a warning.
function chooser() {
  if (!ui.dialog) return ''
  const shut = `<button class="icon-btn" data-ui="dialog" data-value="" title="Đóng" aria-label="Đóng">${icon('x')}</button>`
  if (ui.dialog === 'loi') return `<dialog class="chooser" open aria-labelledby="chooser-title"><header><h2 id="chooser-title">Chữ đè hình ở cảnh 3</h2>${shut}</header>
    <div class="chooser-body"><div class="frames">${['320', '360', '736'].map((w) => `<figure><span class="still">${img(T('diagram-similar-triangles.jpg'))}</span><figcaption class="meta">Màn rộng ${w} px</figcaption></figure>`).join('')}</div></div></dialog>`
  const list = VIDEOS.filter((v) => v.versions.length).slice(0, 12)
  return `<dialog class="chooser" open aria-labelledby="chooser-title"><header><h2 id="chooser-title">Chọn tệp</h2>${shut}</header>
    <div class="chooser-bar">${seg('where', [['video', 'Kho video'], ['clip', 'Clip minh họa']], '', 'Chọn từ')}<label class="search">${icon('search')}<input type="search" aria-label="Tìm tệp" placeholder="Tìm…" /></label><button class="btn quiet">${icon('upload')}Tệp trên máy</button></div>
    <div class="chooser-body"><div class="video-grid">${list.map((v, i) => `<button class="video-card" aria-pressed="${i === 1}"><span class="video-thumb">${img(P(v.key))}</span><span class="video-name">${esc(v.title)}</span><span class="meta">${clock(v.versions[0].duration)} · ${v.versions[0].width} × ${v.versions[0].height}</span></button>`).join('')}</div></div>
    <footer class="chooser-foot"><button class="btn quiet" data-ui="dialog" data-value="">Hủy</button><button class="btn-primary" data-ui="dialog" data-value="">Dùng tệp này</button></footer></dialog>`
}
function script() {
  const s = SCENES[ui.scene]
  const brief = ui.scene < 0
  const list = SCENES.map((x, i) => {
    const [ic, cls, text] = REVIEW[i]
    return `<button class="scene-row" data-ui="scene" data-value="${i}" ${i === ui.scene ? 'aria-current="true"' : ''}>${still(x.img && T(x.img))}<span class="min-w-0"><strong>${i + 1}. ${x.title}</strong><small>${secs(x.sec)}</small></span>${icon(ic, `class="${cls}" role="img" aria-label="${text}"`)}</button>`
  }).join('')
  const goal = `<div class="scene-form" style="grid-template-columns:minmax(0,680px)"><div>
      <label><span class="label">Tên video</span><input class="field title-field" value="Đo chiều cao cột đèn bằng bóng" /></label>
      <label><span class="label">Điều người xem cần nhớ</span><textarea class="field area" rows="3">Tia nắng gần như song song nên hai tam giác vuông đồng dạng: tỉ lệ chiều cao bằng tỉ lệ độ dài bóng.</textarea></label>
      <label><span class="label">Người xem</span><input class="field wide" value="Học sinh đã học tam giác đồng dạng, Toán 8–9" /></label>
      <div class="pair">${pick('Thời lượng mong muốn', ['Khoảng 40 giây', 'Khoảng 60 giây'])}${pick('Giọng đọc', ['Empire Nam', 'Ngọc Huyền', 'Thiện Minh'])}</div>
      <label><span class="label">Phong cách hình</span><textarea class="field area" rows="2">Nền kem sáng, sơ đồ hình học rõ nét, từng đoạn đo hiện khớp lời đọc.</textarea></label></div></div>`
  const form = brief ? goal : `<div class="scene-form"><div class="scene-pic">${s.img ? still(T(s.img)) : '<span class="still"><p>Chưa có hình. Bản nháp sẽ vẽ phác theo mô tả.</p></span>'}</div><div>
      <label><span class="label">Tên cảnh</span><input class="field title-field" value="${esc(s.title)}" /></label>
      <div><label><span class="label">Lời đọc</span><textarea class="field area" rows="5">${s.text}</textarea></label>
        <div class="under"><span class="meta">${s.text.split(' ').length} từ · khoảng ${secs(s.sec)}</span><button class="btn quiet">${icon('volume-2')}Nghe thử</button></div></div>
      <label><span class="label">Hình trên màn</span><textarea class="field area" rows="3">${s.note}</textarea></label>
      <div><span class="label">Lấy hình từ</span>${picture(s)}</div>
      <label><span class="label">Chữ cần nhấn</span><input class="field wide" value="0,5 mét, 3 mét" /></label>
      <div><span class="label">Duyệt cảnh này</span>${fixed(['Chờ duyệt', 'Cần sửa', 'Đã chốt'], ui.scene === 1 ? 1 : ui.scene === 2 ? 0 : 2, 'Duyệt cảnh này')}</div>
      <div class="start-actions"><button class="btn quiet">${icon('trash-2')}Xóa cảnh</button></div></div></div>`
  return `<div class="script"><section class="scenes" aria-label="Các cảnh"><div class="scene-list">
      <button class="scene-row brief" data-ui="scene" data-value="-1" ${brief ? 'aria-current="true"' : ''}>${icon('flag')}<span><strong>Mục tiêu video</strong></span></button>${list}</div>
      <div class="scenes-foot"><span class="meta">4 cảnh · 43,5 giây<br />Mong muốn 40 giây</span><button class="btn quiet">${icon('plus')}Thêm cảnh</button></div></section>
    <section class="scene-edit" aria-label="${brief ? 'Mục tiêu video' : 'Nội dung cảnh'}">${form}</section></div>`
}
function roughCut() {
  const notes = [['0:18', 'Cảnh 3', 'Đổi màu nét hai tam giác cho tương phản, tô vàng cặp góc nắng bằng nhau.', true], ['0:34', 'Cảnh 4', 'Nối cung “gấp 6 lần” từ tam giác nhỏ sang tam giác lớn đúng lúc đọc tới.', false]]
  if (state === 'empty') return `<div class="library-empty">${icon('film')}<h2>Chưa có bản nháp</h2><p class="meta">Bản nháp ghép hình phác, lời đọc và nhịp cảnh để bạn xem trước. Chạy trên máy, không tốn phí.</p><button class="btn-primary">Dựng bản nháp</button></div>`
  const note = state === 'stale' ? `<div class="work-note" role="status">${icon('circle-alert')}Kịch bản đã đổi sau bản nháp này.<button class="btn quiet">Dựng nháp lại</button></div>`
    : state === 'running' ? `<div class="running">${task('Đang dựng bản nháp 3', 'Ghép cảnh 2 trên 4. Bạn vẫn xem được bản 2 bên dưới.', 45)}</div>` : ''
  return `${note}<div class="review"><section class="review-stage" aria-label="Bản nháp">
      <div class="stage-screen"><div class="stage-frame">${img(T('diagram-similar-triangles.jpg'))}</div></div>
      ${transport('0:21', '0:44')}<div class="scene-strip">${SCENES.map((s, i) => `<button style="flex-grow:${s.sec * 10}" title="${esc(s.title)}" ${i === 2 ? 'aria-current="true"' : ''}><span>${i + 1}. ${s.title}</span></button>`).join('')}<i class="pin" style="left:41%"></i><i class="pin" style="left:79%"></i></div></section>
    <aside class="side" aria-label="Ghi chú"><div class="side-body"><div class="under" style="margin:0 0 12px"><h2 style="margin-right:auto">Ghi chú</h2>${pick('', ['Bản nháp 2, mới nhất', 'Bản nháp 1'], false)}</div>
      ${notes.map(([t, c, x, d]) => `<article class="note" data-done="${d}"><input class="form-check" type="checkbox" ${d ? 'checked' : ''} aria-label="Đã xong" /><div><button title="Tới ${t}">${t} · ${c}</button><p>${x}</p></div></article>`).join('')}</div>
      <div class="side-foot"><label><span class="label">Ghi chú tại 0:21, cảnh 3</span><textarea class="field area" rows="2" placeholder="Cần đổi gì ở đây?"></textarea></label><div class="under"><span class="meta"></span><button class="btn quiet">Thêm ghi chú</button></div></div></aside></div>`
}
function finalBuild() {
  const busy = state === 'running'
  const check = (ic, cls, title, text, button, more = '') => `<div class="check-row">${icon(ic, `class="${cls}"`)}<div><strong>${title}</strong><p class="meta">${text}</p></div>${button ? `<button class="btn quiet" ${busy ? 'disabled' : ''}>${button}</button>` : ''}${more}</div>`
  const doing = `<div class="task" role="status"><span><strong>Đang dựng bản cuối</strong><br /><span class="meta">Bắt đầu lúc 10:42. Bạn có thể rời trang, việc vẫn chạy.</span></span><button class="btn quiet">Dừng</button><progress max="100" value="52" aria-label="Đang dựng bản cuối"></progress>
    <ol class="stages"><li>${icon('check', 'class="state-ok"')}Giọng đọc</li><li aria-current="step">${icon('loader-circle')}Hình từng cảnh, 2 trên 4</li><li>${icon('circle')}Ghép âm thanh và phụ đề</li></ol></div>`
  return `<div class="work-scroll"><div class="final"><div>
      <section aria-label="Kiểm tra trước khi dựng"><h2 style="margin-bottom:10px">Kiểm tra trước khi dựng</h2><div class="checks">
        ${state === 'undrawn' ? check('triangle-alert', 'state-fix', 'Hình chuyển động', 'Video này chưa có hình thật, mới có khung tạm. AI sẽ vẽ hình theo bản nháp đã chốt, xong thì quay lại đây để dựng.', '', `<div class="more"><button class="btn-primary">${icon('message-square')}Nhờ AI vẽ hình</button></div>`)
          : check('circle-check', 'state-ok', 'Hình chuyển động', 'Đã có hình riêng cho cả 4 cảnh.', '')}
        ${state === 'paid' ? check('circle-alert', 'state-fix', 'Chi phí', '2 cảnh cần gọi dịch vụ tính phí: cảnh 1 và cảnh 4 dùng video AI (Higgsfield). Studio không biết trước giá.', 'Tính lại', `<div class="more"><label class="choice"><input class="form-check" type="checkbox" /><span>Tôi đồng ý trả phí cho lần dựng này</span></label></div>`)
          : check('circle-check', 'state-ok', 'Chi phí', 'Không tốn phí. Giọng đọc và hình đều chạy trên máy.', 'Tính lại')}
        ${state === 'failed' ? check('triangle-alert', 'state-fix', 'Chữ và vùng an toàn', 'Cảnh 3: dòng chữ dưới đè lên hình tam giác ở cỡ màn hình nhỏ.', 'Kiểm lại', `<div class="more under"><button class="btn quiet" data-ui="dialog" data-value="loi">${icon('image')}Xem ảnh lỗi</button><button class="btn quiet">${icon('message-square')}Nhờ AI sửa</button></div>`)
          : check('circle-check', 'state-ok', 'Chữ và vùng an toàn', 'Không có chữ đè hình. Đã kiểm 19 khung ở 3 cỡ màn hình.', 'Kiểm lại')}
        ${check('flag', 'state-wait', 'Câu mở đầu', 'Thử vài câu mở đầu khác, phần thân giữ nguyên.', 'Thêm câu', `<div class="more openings">${['Bạn có thể đo chiều cao cột đèn từ dưới đất, chỉ cần một que cao một mét.', 'Không cần leo lên, vẫn biết cột đèn này cao mấy mét.'].map((t, i) => `<label class="choice"><input class="form-check" type="checkbox" ${i ? '' : 'checked'} /><span>${t}</span></label>`).join('')}</div>`)}
      </div></section>
      ${busy ? doing : `<section aria-label="Dựng video"><h2 style="margin-bottom:10px">Dựng video</h2>
        ${state === 'failed' ? `<div style="margin-bottom:12px">${failed('Dựng chưa xong', 'Cảnh 3 báo lỗi khi vẽ hình. Các cảnh khác đã lưu, dựng lại sẽ chạy tiếp từ cảnh 3.', 'compare-shadows: ReferenceError: tri2 is not defined\n  at visual.js:118')}</div>` : ''}
        <div class="choices"><label class="choice"><input class="radio" type="radio" name="kind" /><span><strong>Bản thử</strong><small class="meta" style="display:block">540 × 960, xong nhanh để xem trước</small></span></label>
          <label class="choice"><input class="radio" type="radio" name="kind" checked /><span><strong>Bản cuối</strong><small class="meta" style="display:block">1080 × 1920, để đăng</small></span></label></div>
        <div class="start-actions" style="margin-top:16px"><button class="${state === 'undrawn' ? 'btn quiet' : 'btn-primary'}" ${state === 'undrawn' ? 'disabled' : state === 'paid' ? 'aria-disabled="true"' : ''}>${icon('clapperboard')}Dựng bản cuối</button>${pick('', ['Cả video', 'Chỉ cảnh 1', 'Chỉ cảnh 2', 'Chỉ cảnh 3', 'Chỉ cảnh 4'], false)}</div></section>`}</div>
    <aside aria-label="Bản đã chốt"><h2 style="margin-bottom:10px">Bản nháp đã chốt</h2><div class="stage-frame" style="height:auto;width:100%">${img(T('diagram-measure.jpg'))}<button class="big-play" title="Phát" aria-label="Phát" style="position:absolute;inset:0;margin:auto;width:52px;height:52px;border-radius:50%;color:#f2f0ec;background:rgba(12,11,10,.72)">${icon('play')}</button></div><p class="meta" style="margin-top:8px">Bản 2 · 0:44 · 1 ghi chú chưa xong</p></aside></div></div>`
}

/* ---------- Biên tập ---------- */
function source(name, note, src) {
  return `<div class="source">${still(src)}<div class="min-w-0"><strong title="${name}">${name}</strong><span class="meta">${note}</span></div><button class="btn quiet" data-ui="source" data-value="">Đổi</button></div>`
}
const drop = (many) => `<div class="drop">${icon('upload')}<p>Thả ${many ? 'các clip' : 'video'} vào đây</p><div><button class="btn quiet" data-ui="source" data-value="1">Chọn tệp</button><button class="btn quiet" data-ui="dialog" data-value="kho">${icon('clapperboard')}Chọn trong kho</button></div></div>
  ${many ? '' : `<div class="paste"><input class="field" aria-label="Link video" placeholder="Hoặc dán link TikTok, YouTube…" /><button class="btn quiet">Tải về</button></div>`}`
function editPage() {
  const file = source('bai-giang-tam-giac-dong-dang.mp4', '12:48 · 1920 × 1080 · 486 MB', LECTURE)
  const src = state === 'running' ? task('Đang tải video từ YouTube', '204 trên 486 MB', 42) : state === 'failed'
    ? failed('Không tải được video từ link này', 'Video có thể ở chế độ riêng tư hoặc đã bị xóa. Thử link khác hoặc chọn tệp trên máy.', 'yt-dlp: ERROR: Private video')
    : ui.source ? file : drop()
  const off = ui.source && !['running', 'failed'].includes(state) ? '' : 'disabled'
  const body = {
    chinh: `<h1>Chỉnh video nào?</h1>${src}
      <fieldset ${off}><legend class="label">Làm sẵn giúp bạn</legend>${tick('Cắt khoảng lặng', 'Bỏ chỗ ngừng nói, giữ nhịp tự nhiên')}${tick('Tạo phụ đề', 'Nghe và chép lời trên máy, sửa lại được sau')}${tick('Thêm âm thanh chuyển cảnh', 'Chọn từ 73 âm thanh có sẵn')}</fieldset>
      <div class="start-fields"><div><span class="label">Khung hình</span>${fixed(['Dọc 9:16', 'Ngang 16:9', 'Vuông 1:1'], 0, 'Khung hình')}</div>${pick('Kiểu dựng', ['Giáo dục, rõ và gọn', 'Nói nhanh, chữ lớn', 'Trầm, ít chữ', 'Phóng sự', 'Điện ảnh', 'Công nghệ', 'Cắt dán'])}</div>
      <div class="start-actions"><button class="btn-primary" ${off} data-go="bien-tap?ban=bai-giang">Mở Bàn dựng</button><span class="meta">Video gốc được giữ nguyên.</span></div>`,
    shorts: `<h1>Cắt Shorts từ video nào?</h1>${src}
      <label><span class="label">Muốn tìm đoạn nói về gì? Để trống nếu muốn tìm mọi đoạn hay</span><input class="field wide" placeholder="Ví dụ: cách nhận ra tam giác đồng dạng" ${off} /></label>
      <div class="start-fields">${pick('Độ dài mỗi đoạn', ['15–30 giây', '30–60 giây', '60–90 giây'], true, 1)}${pick('Số đoạn gợi ý', ['3 đoạn', '5 đoạn', '8 đoạn'], true, 1)}</div>
      <div class="start-actions"><button class="btn-primary" ${off} data-go="bien-tap?shorts=bai-giang">${icon('scissors')}Tìm đoạn hay</button><span class="meta">Chép lời một lần, các lần tìm sau không phải chờ lại.</span></div>`,
    ghep: `<h1>Ghép những clip nào?</h1>${ui.source ? `<div class="sources">${[['san-truong-01.mp4', '0:12 · 1080 × 1920', P('nam-sau-gap-lai')], ['lop-hoc-02.mp4', '0:09 · 1080 × 1920', P('tia-nang-cuoi')], ['thi-nghiem-03.mp4', '0:21 · 1920 × 1080', LECTURE]].map((x) => source(...x).replace('>Đổi<', `title="Bỏ clip" aria-label="Bỏ clip">${icon('x')}<`).replace('btn quiet', 'icon-btn')).join('')}</div><div><button class="btn quiet">${icon('plus')}Thêm clip</button></div>` : drop(true)}
      <div><span class="label">Cắt theo</span>${seg('from', [['nhac', 'Nhịp nhạc'], ['mau', 'Nhịp video mẫu']], 'inline', 'Cắt theo')}</div>
      <div class="start-fields">${ui.from === 'nhac' ? pick('Nhạc nền', ['Tươi sáng, công nghệ', 'Nhẹ nhàng', 'Bản tin', 'Chọn tệp…']) : `<div><span class="label">Video mẫu</span><button class="btn quiet">${icon('film')}Chọn video mẫu</button></div>`}${pick('Độ dài', ['Khoảng 12 giây', 'Khoảng 20 giây', 'Khoảng 30 giây'])}</div>
      <div class="start-actions"><button class="btn-primary" ${ui.source ? '' : 'disabled'} data-go="bien-tap?ban=bai-giang">Ghép và mở Bàn dựng</button></div>`,
  }
  return `<main class="work" aria-label="Biên tập"><div class="work-scroll"><div class="start"><section class="start-form">${seg('edit', [['chinh', 'Chỉnh video'], ['shorts', 'Cắt Shorts'], ['ghep', 'Ghép clip']], 'inline', 'Loại việc')}${body[ui.edit]}</section>
    ${recent('Gần đây', [
      [LECTURE, 'Bài giảng tam giác đồng dạng', 'Cắt Shorts · đã xuất 2 trên 5 đoạn', 'bien-tap?shorts=bai-giang'],
      [T('streetlamp-photo.jpg'), 'Cột đèn cao bao nhiêu?', 'Bàn dựng · sửa lúc 10:42', 'bien-tap?ban=bai-giang'],
      [P('empire-suez'), 'Kênh đào Suez bản ngắn', 'Bàn dựng · đã dựng 21/12', 'bien-tap?ban=bai-giang'],
      [P('nam-sau-gap-lai'), 'Năm sau gặp lại', 'Ghép clip · 20/12', 'bien-tap?ban=bai-giang'],
    ], 'Video bạn chỉnh sẽ nằm ở đây để làm tiếp.')}</div></div></main>`
}

const LEN = 46
const CLIPS = {
  film: [[0, 6.2, 'Mở đầu', LECTURE], [6.2, 9.4, 'Đặt que cạnh cột'], [15.6, 12.8, 'Hai tam giác'], [28.4, 9.6, 'Lập tỉ lệ'], [38, 8, 'Kết']],
  insert: [[2, 3.6, 'Cột đèn, toàn khung', 'image'], [17.2, 6, 'Sơ đồ, nửa trên', 'image'], [33, 3.4, 'Phép tính, thẻ nổi', 'image']],
  text: [[0.4, 2.6, 'Đo cột đèn từ dưới đất?', 'type'], [28.6, 3.2, 'Bóng gấp 6 lần', 'type'], [40, 4, 'Cột cao 6 mét', 'type']],
  fx: [[0, 0.9, 'Rung', 'sparkles'], [15.6, 1.8, 'Đóng băng, tách nền', 'sparkles']],
  sfx: [[0, 1.4, 'Trống mở màn', 'volume-2'], [15.4, 1.4, 'Lướt nhanh', 'volume-2'], [28.6, 1.4, 'Bật chữ', 'volume-2'], [40, 1.6, 'Chốt ý', 'volume-2']],
  music: [[0, 46, 'Nhẹ nhàng', 'music-2']],
}
const LANES = [['film', 'Video'], ['insert', 'Chèn hình'], ['text', 'Khung chữ'], ['fx', 'Hiệu ứng'], ['sfx', 'Âm thanh'], ['music', 'Nhạc']]
function props() {
  if (ui.panel === 'phu-de') {
    const lines = [['0:00', 'Bạn có thể đo chiều cao cột đèn'], ['0:02', 'từ dưới đất,'], ['0:04', 'chỉ cần một que cao một mét.'], ['0:06', 'Đặt que thẳng đứng'], ['0:08', 'ngay cạnh chân cột đèn.'], ['0:11', 'Bóng que dài đúng nửa mét,'], ['0:14', 'còn bóng cột dài ba mét.'], ['0:16', 'Tia nắng gần như song song,'], ['0:18', 'nên hai tam giác vuông'], ['0:20', 'có cùng góc nghiêng.'], ['0:23', 'Vậy chúng đồng dạng.']]
    return `<div class="props">${pick('Kiểu chữ', ['Từ đang đọc nảy sáng', 'Gọn, học thuật', 'In hoa đậm', 'Phát sáng', 'Quét màu', 'Mảnh, ít chữ', 'Nền thẻ mờ'])}<div><span class="label">Sửa lời. Bấm mốc giờ để tới câu đó</span><div class="cues">${lines.map(([t, x], i) => `<div class="cue" ${i === 7 ? 'aria-current="true"' : ''}><button title="Tới ${t}">${t}</button><input value="${x}" aria-label="Phụ đề lúc ${t}" /></div>`).join('')}</div></div></div>`
  }
  if (ui.panel === 'phong-cach') return `<div class="props"><div><span class="label">Màu</span><div class="looks">${LOOKS.map(([n, f], i) => `<button class="look" aria-pressed="${i === 1}"><span class="still"><img src="${LECTURE}" alt="" style="filter:${f};object-position:12% 50%" /></span>${n}</button>`).join('')}</div></div>
    ${pick('Nhạc nền', ['Nhẹ nhàng', 'Bản tin', 'Tươi sáng, công nghệ', 'Không dùng nhạc', 'Chọn tệp…'])}${dial('Âm lượng nhạc', '24%', 24)}
    <label><span class="label">Chữ lớn sau lưng người nói, trong 2,4 giây đầu</span><input class="field wide" placeholder="Để trống nếu không dùng" /></label>${tick('Tối bốn góc', '', false)}</div>`
  const [lane, n] = ui.clip.split('-'), c = CLIPS[lane][n]
  const at = `<div class="pair"><label><span class="label">Bắt đầu</span><input class="field wide" value="${clock(c[0])},${String(c[0].toFixed(1)).slice(-1)}" /></label><label><span class="label">Dài</span><input class="field wide" value="${secs(c[1])}" /></label></div>`
  const more = {
    film: pick('Chuyển sang đoạn sau', ['Cắt thẳng', 'Lướt sang trái', 'Mờ dần']) + dial('Tốc độ', '1,0×', 30) + dial('Phóng to', '108%', 20) + dial('Khung lấy hình, trái sang phải', '28%', 28) + tick('Tự bám theo mặt người nói', ''),
    insert: pick('Bố cục', ['Toàn khung', 'Nửa trên, giữ người nói bên dưới', 'Thẻ nổi']) + `<div class="under"><span class="meta">streetlamp-photo.png</span><button class="btn quiet">Đổi tệp</button></div>`,
    text: `<label><span class="label">Dòng chính</span><input class="field wide" value="${c[2]}" /></label><label><span class="label">Dòng phụ</span><input class="field wide" /></label>` + pick('Kiểu khung', ['Kính viền vàng', 'Cảnh báo đỏ', 'Viên thuốc gọn', 'Xanh lá']),
    fx: pick('Hiệu ứng', ['Đóng băng, tách nền', 'Khung ngắm', 'Thẻ số đếm', 'Rung', 'Lệch màu']) + dial('Độ mạnh', '60%', 60),
    sfx: `${pick('Âm thanh', ['Trống kép mở màn', 'Lướt nhanh', 'Bật chữ', 'Chốt ý'], true, +n)}<div class="under" style="margin:0"><button class="btn quiet">${icon('play')}Nghe thử</button></div>` + dial('Âm lượng', '38%', 38),
    music: pick('Nhạc nền', ['Nhẹ nhàng', 'Bản tin']) + dial('Âm lượng', '24%', 24),
  }
  return `<div class="props"><h2>${c[2]}</h2>${at}${more[lane]}<div><button class="btn quiet">${icon('trash-2')}Xóa khỏi bàn dựng</button></div></div>`
}
function benchPage() {
  const x = (t) => (t / LEN) * 100
  const lane = ([id, name]) => `<div class="lane ${id}" aria-label="${name}">${CLIPS[id].map(([s, d, t, ic], i) => `<button class="clip" data-ui="clip" data-value="${id}-${i}" aria-pressed="${ui.clip === id + '-' + i}" title="${t}" style="left:${x(s)}%;width:calc(${x(d)}% - 2px)">${id === 'film' ? t + wave(Math.round(d * 7), 1 + i / 3) : `${icon(ic)}<span>${t}</span>`}</button>`).join('')}${id === 'film' ? `<i class="idle" style="left:${x(23.4)}%;width:${x(5)}%"></i>` : ''}</div>`
  const menu = (id, rows, button) => `<div class="pop">${button}${ui.menu === id ? `<div class="menu" role="menu">${rows.map(([ic, t, n]) => `<button role="menuitem">${icon(ic)}<span>${t}${n ? `<small>${n}</small>` : ''}</span></button>`).join('')}</div>` : ''}</div>`
  const toggle = (id) => `data-ui="menu" data-value="${ui.menu === id ? '' : id}" aria-expanded="${ui.menu === id}" aria-haspopup="menu"`
  const out = menu('xuat', [['scissors', 'CapCut', 'Mở tiếp trong CapCut trên máy này'], ['film', 'Premiere', 'Tệp .xml'], ['film', 'DaVinci Resolve', 'Tệp .fcpxml'], ['captions', 'Phụ đề', 'Tệp .srt']], `<button class="btn quiet" ${toggle('xuat')}>${icon('external-link')}<span class="btn-text">Mở bằng app khác</span></button>`)
  const add = menu('them', [['image', 'Hình hoặc clip'], ['type', 'Khung chữ'], ['volume-2', 'Âm thanh'], ['sparkles', 'Hiệu ứng']], `<button class="btn quiet" ${toggle('them')}>${icon('plus')}Thêm</button>`)
  const note = state === 'running' ? `<div class="running">${task('Đang dựng video', 'Khung 640 trên 1.380. Bạn có thể rời trang, việc vẫn chạy.', 46)}</div>`
    : state === 'stale' ? `<div class="work-note" role="status">${icon('sparkles')}AI vừa sửa bản dựng này trong Trò chuyện.<button class="btn quiet">Xem bản mới</button></div>`
    : state === 'done' ? `<div class="work-note" role="status">${icon('circle-check')}Đã dựng xong lúc 10:58.<button class="btn quiet" data-go="video?key=nam-sau-gap-lai">Xem trong Kho video</button></div>`
      : state === 'missing' ? `<div class="work-note" role="alert">${icon('file-x-2')}Không còn tệp gốc bai-giang-tam-giac-dong-dang.mp4. Các chỉnh sửa vẫn được giữ.<button class="btn quiet" data-ui="dialog" data-value="kho">Chọn lại tệp</button></div>` : ''
  return `<main class="work" aria-label="Bàn dựng">${bar('Về Biên tập', 'bien-tap', 'Cột đèn cao bao nhiêu?', `<span class="meta saved" role="status">Đã lưu lúc 10:42</span>
      <button class="btn quiet" title="Nhờ AI" aria-label="Nhờ AI">${icon('message-square')}<span class="btn-text">Nhờ AI</span></button>${out}<button class="btn-primary" ${state === 'running' ? 'disabled' : ''}>Dựng video</button>`)}${note}
    <div class="bench"><section class="bench-stage" aria-label="Xem trước"><div class="stage-screen"><div class="stage-frame">${state === 'missing' ? '<span class="lost">Không còn tệp gốc</span>' : img(LECTURE, '10% 50%')}<span class="caption">Tia nắng gần như song song,</span>${ui.safe ? '<span class="safe"><i></i><i></i><i></i></span>' : ''}</div></div>
        <div class="transport"><button class="icon-btn" title="Về đầu" aria-label="Về đầu">${icon('skip-back')}</button><button class="icon-btn" title="Phát" aria-label="Phát">${icon('play')}</button><span class="clock" style="margin:0 auto">0:16,4 / 0:46,0</span><button class="btn quiet" style="min-height:32px" data-ui="safe" data-value="${ui.safe ? '' : '1'}" aria-pressed="${!!ui.safe}">Vùng an toàn</button><button class="icon-btn" title="Toàn màn hình" aria-label="Toàn màn hình">${icon('maximize')}</button></div></section>
      <aside class="side" aria-label="Thuộc tính">${seg('panel', [['doan', 'Đang chọn'], ['phu-de', 'Phụ đề'], ['phong-cach', 'Phong cách']], 'fill', 'Thuộc tính')}<div class="side-body">${props()}</div></aside>
      <section class="timeline" aria-label="Dòng thời gian"><div class="tl-tools"><button class="icon-btn" title="Hoàn tác (Ctrl+Z)" aria-label="Hoàn tác">${icon('undo-2')}</button><button class="icon-btn" title="Làm lại (Ctrl+Y)" aria-label="Làm lại" disabled>${icon('redo-2')}</button><span class="rule"></span>
          <button class="btn quiet" title="Cắt tại vạch (S)">${icon('split')}Cắt</button><button class="btn quiet" title="Xóa phần đang chọn (Delete)">${icon('trash-2')}Xóa</button>${add}
          <button class="still-note" title="Tới chỗ đó">${icon('triangle-alert')}Hình đứng yên 5 giây ở 0:23</button><label class="flex items-center gap-2" title="Phóng dòng thời gian">${icon('zoom-in')}<input type="range" min="1" max="8" value="1" aria-label="Phóng dòng thời gian" /></label></div>
        <div class="tl"><div class="tl-names" aria-hidden="true">${LANES.map(([, n]) => `<span>${n}</span>`).join('')}</div><div class="tl-scroll" tabindex="0" aria-label="Các lớp"><div class="tl-body" ${innerWidth < 1024 ? 'style="width:900px"' : ''}><div class="ruler">${[0, 5, 10, 15, 20, 25, 30, 35, 40].map((t) => `<span style="left:${x(t)}%">${clock(t)}</span>`).join('')}</div><div class="lanes">${LANES.map(lane).join('')}<i class="playhead" style="left:${x(16.4)}%"></i></div></div></div></div></section></div></main>`
}
const PARTS = [
  ['Đo cột đèn mà không cần leo lên', 72, 118, 'Các em nhìn cột đèn ngoài sân trường. Không leo lên, làm sao biết nó cao bao nhiêu?', 'Đã xuất', true],
  ['Vì sao hai bóng nắng luôn cùng tỉ lệ?', 214, 262, 'Tia nắng chiếu xuống gần như song song, nên cái que và cột đèn cho hai tam giác…', '', true],
  ['Mẹo nhận ra tam giác đồng dạng', 335, 380, 'Chỉ cần hai góc bằng nhau là đủ. Rất nhiều bạn cứ đi tìm đủ ba góc.', '', true],
  ['Lỗi hay gặp khi lập tỉ lệ', 498, 551, 'Bạn nào viết ngược tỉ số thì ra cột đèn cao có mười bảy phân.', '', false],
  ['Bài tập: đo cây bàng trong sân', 640, 684, 'Về nhà các em thử với cây bàng. Nhớ đo hai cái bóng cùng một lúc.', '', false],
]
function shortsPage() {
  const [title, a, b] = PARTS[ui.part]
  const said = [[205, 'Bây giờ thầy hỏi ngược lại một chút.', 0], [210, 'Tại sao phải đo cùng một lúc?', 0], [214, 'Tia nắng chiếu xuống gần như song song,', 1], [219, 'nên cái que và cột đèn cho hai tam giác có cùng góc nghiêng.', 1], [227, 'Hai tam giác vuông, thêm một góc nhọn bằng nhau, vậy là đồng dạng.', 1], [238, 'Mà đã đồng dạng thì các cạnh cùng tỉ lệ.', 1], [246, 'Bóng cột gấp sáu lần bóng que, thì cột cũng cao gấp sáu lần que.', 1], [262, 'Với điều kiện mặt đất phải phẳng nhé.', 0], [266, 'Sang phần tiếp theo.', 0]]
  const list = `<section class="side" aria-label="Các đoạn gợi ý"><div class="side-head"><label class="search">${icon('search')}<input type="search" aria-label="Tìm đoạn khác" placeholder="Tìm đoạn nói về…" /></label></div><div class="side-body">${PARTS.map(([t, s, e, q, d, on], i) => `<div class="part" ${i === ui.part ? 'aria-current="true"' : ''}><input class="form-check" type="checkbox" ${on ? 'checked' : ''} aria-label="Chọn xuất: ${t}" /><button data-ui="part" data-value="${i}"><strong>${t}</strong><p>${q}</p><span class="meta">${clock(s)}–${clock(e)} · ${e - s} giây${d ? ' · ' + d : ''}</span></button></div>`).join('')}<button class="btn quiet" style="margin:8px 12px">${icon('plus')}Tự chọn đoạn</button></div></section>`
  return `<main class="work" aria-label="Cắt Shorts">${bar('Về Biên tập', 'bien-tap', 'Bài giảng tam giác đồng dạng', `<span class="meta saved">12:48 · 5 đoạn gợi ý</span><button class="btn quiet" title="Nhờ AI" aria-label="Nhờ AI">${icon('message-square')}<span class="btn-text">Nhờ AI</span></button><button class="btn-primary" ${state === 'running' ? 'disabled' : ''}>Xuất 3 đoạn</button>`)}
    ${state === 'running' ? `<div class="running">${task('Đang xuất đoạn 2 trên 3', title, 38)}</div>` : ''}
    <div class="shorts">${list}<section class="cutter" aria-label="Đoạn đang chọn"><div class="wide-screen">${img(LECTURE)}<span class="crop" style="left:4%" role="slider" tabindex="0" aria-label="Khung lấy hình" aria-valuemin="0" aria-valuemax="100" aria-valuenow="8"></span></div>
        <div class="transport"><button class="icon-btn" title="Phát đoạn này" aria-label="Phát đoạn này">${icon('play')}</button><span class="clock">${clock(a + 7)}</span><span class="ml-auto meta">Kéo khung vàng để chọn phần hình lên Shorts</span></div>
        <div class="range">${wave(180, 1.3)}<div style="left:24%;width:52%"></div></div><div class="range-facts"><span>Từ ${clock(a)}</span><strong>${b - a} giây</strong><span>Đến ${clock(b)}</span></div>
        ${ui.part === 1 ? `<p class="advice">${icon('triangle-alert')}<span>Ngay sau đoạn này thầy nói thêm điều kiện “mặt đất phải phẳng”. Bỏ đi dễ làm người xem hiểu sai. <button>Kéo dài thêm 4 giây</button></span></p>` : ''}
        <div class="said" aria-label="Lời nói">${said.map(([t, x, on]) => `<button data-in="${!!on}"><time>${clock(t)}</time>${x}</button>`).join('')}</div></section>
      <aside class="side" aria-label="Cách xuất"><div class="side-body"><div class="props"><div class="framed">${still(LECTURE, '', '6% 50%')}</div><label><span class="label">Tên đoạn</span><input class="field wide" value="${title}" /></label>
        ${pick('Lấy hình', ['Bám mặt người nói', 'Giữ khung tôi chọn', 'Cả bảng, nền mờ', 'Bảng ở trên, người ở dưới'])}${pick('Phụ đề', ['Gọn, học thuật', 'Từ đang đọc nảy sáng', 'In hoa đậm', 'Không có phụ đề'])}${pick('Màu', LOOKS.map(([n]) => n), true, 1)}
        <div class="under" style="margin:0"><button class="btn quiet">Mở trong Bàn dựng</button></div></div></div></aside></div></main>`
}

/* ---------- So sánh hai bản ---------- */
function comparePage(v) {
  const side = (i) => `<div>${pick('', v.versions.map((x) => versionName(v, x)), true, i)}<div class="stage-frame">${img(P(v.key))}</div></div>`
  return `<main class="work" aria-label="So sánh hai bản">${bar('Về Kho video', 'video?key=' + v.key, v.title, `<span class="saved"></span><button class="btn quiet" title="Lưu thành video" aria-label="Lưu thành video">${icon('columns-2')}<span class="btn-text">Lưu thành video</span></button>`)}
    <div class="duel"><div class="duel-pair">${side(0)}${side(1)}</div><div class="transport"><button class="icon-btn" title="Phát cả hai" aria-label="Phát cả hai">${icon('play')}</button><input type="range" value="30" aria-label="Vị trí phát" /><span class="clock">0:18 / ${clock(v.versions[0].duration)}</span><span class="meta">Nghe</span>${fixed(['Trái', 'Phải'], 0, 'Nghe bản nào')}</div></div></main>`
}

/* ---------- Kho mẫu ---------- */
const LOOKS = [['Giữ màu gốc', 'none'], ['Sáng, rõ nét', 'contrast(1.06) saturate(1.10) brightness(1.03)'], ['Rực rỡ', 'contrast(1.12) saturate(1.26) brightness(1.02)'], ['Trầm, ít màu', 'contrast(1.16) saturate(.76) brightness(.92)'], ['Phim ấm', 'contrast(1.08) sepia(.18) saturate(1.12)'], ['Điện ảnh', 'contrast(1.15) saturate(1.18) hue-rotate(-6deg)'], ['Hoài niệm', 'contrast(.97) sepia(.22) brightness(1.04) saturate(.92)']]
const LOOK_NOTES = ['', 'Bảng, phấn và da mặt tự nhiên. Mặc định cho bài giảng.', 'Màu mạnh, tương phản cao cho video nói trực diện.', 'Ít màu, vùng tối sâu cho video bình luận.', 'Màu ấm kiểu phim tài liệu, lịch sử, văn hóa.', 'Vùng tối xanh, da ấm cho cảnh quay ngoài trời.', 'Vùng sáng mềm cho vlog và hồi ức.']
const CATS = { transitions: 'Chuyển cảnh', impacts: 'Nhấn mạnh', risers: 'Đẩy cao trào', pops_clicks: 'Bật chữ, bấm nút', dings_reveals: 'Đáp án, chốt ý', foley_editorial: 'Tiếng đồ vật', tension_quiz: 'Hồi hộp, câu đố', glitches_hooks: 'Ngắt, nhiễu' }
const CAPTIONS = [['Từ đang đọc nảy sáng', 'Chữ trắng viền đen, dễ đọc trên mọi nền.', 'font-weight:800;-webkit-text-stroke:.5px #000;text-shadow:0 2px 6px #000', 'Tia nắng <span style="color:#ffd34d">song song</span>'], ['Phát sáng', 'Hợp nền tối và chủ đề công nghệ.', 'font-weight:700;text-shadow:0 0 12px #48c9ff,0 0 3px #48c9ff', 'Tia nắng song song'], ['In hoa đậm', 'Đổi màu theo cụm, cho video nói nhanh.', 'font-weight:900;text-transform:uppercase;text-shadow:0 2px 5px #000', '<span style="color:#ffe14a">Gấp 6 lần</span>'], ['Gọn, học thuật', 'Giữ nguyên chữ hoa, chữ thường cho công thức.', 'font-weight:600;text-shadow:0 1px 5px #000', 'Lực đẩy Ác-si-mét'], ['Quét màu', 'Màu chạy theo từng chữ đang đọc.', 'font-weight:700;text-shadow:0 1px 5px #000', '<span style="color:#ffb84a">Tia nắng</span> song song'], ['Mảnh, ít chữ', 'Đặt thoáng trên nền tối, không viền.', 'font-weight:300', 'ít chữ, thấm lâu'], ['Nền thẻ mờ', 'Rõ chữ trên cảnh nhiều chi tiết.', 'font-weight:600;background:rgba(12,11,10,.78);border-radius:8px;padding:4px 12px', 'Tia nắng song song']]
const GROUPS = { bespoke: 'Tự do', creative: 'Tự do', empire: 'Empire', education: 'Giáo dục', auto: 'Xe', beauty: 'Làm đẹp', cinema: 'Điện ảnh', cinematic: 'Điện ảnh', compare: 'So sánh', entertainment: 'Giải trí', explainer: 'Giải thích', finance: 'Tài chính', geo: 'Bản đồ', health: 'Sức khỏe', kinetic: 'Chữ chuyển động', mindful: 'Sống chậm', news: 'Tin tức', podcast: 'Podcast', realestate: 'Nhà đất', sports: 'Thể thao', story: 'Kể chuyện', tech: 'Công nghệ', travel: 'Du lịch', whiteboard: 'Bảng vẽ' }
function shelfPage() {
  const tabs = [['am-thanh', 'Âm thanh', 73], ['nhac', 'Nhạc nền', 3], ['phu-de', 'Phụ đề', 7], ['mau', 'Màu', 6], ['clip', 'Clip minh họa', state === 'empty' ? 0 : 6], ['mau-video', 'Mẫu video', TEMPLATES.length]]
  const sound = (use, note, dur, on, extra = '') => `<div class="sound"><button class="icon-btn" data-active="${on}" title="${on ? 'Dừng' : 'Nghe'}" aria-label="${on ? 'Dừng' : 'Nghe'}: ${esc(use)}">${icon(on ? 'pause' : 'play')}</button><div class="min-w-0"><p>${use}</p><span class="meta">${note}</span></div>${extra || `<span class="clock">${dur}</span>`}</div>`
  const views = {
    'am-thanh': () => `<div class="status-filter" role="group" aria-label="Loại âm thanh"><button data-ui="cat" data-value="" aria-pressed="${!ui.cat}">Tất cả</button>${Object.entries(CATS).map(([id, t]) => `<button data-ui="cat" data-value="${id}" aria-pressed="${ui.cat === id}">${t}</button>`).join('')}</div>
      <div class="sounds">${SFX.filter((s) => !ui.cat || s.cat === ui.cat).map((s, i) => sound(s.use, `${CATS[s.cat]} · ${s.id}`, s.dur.toFixed(1).replace('.', ',') + 's', i === 2 && state === 'playing')).join('')}</div>`,
    nhac: () => `<div class="sounds">${[['Nhẹ nhàng', 'calm-synth.mp3', '1:00'], ['Bản tin', 'news-synth.mp3', '1:00'], ['Tươi sáng, công nghệ', 'tech-synth.mp3', '1:00']].map(([a, b, c]) => sound(a, b, c)).join('')}</div><button class="btn quiet" style="margin-top:16px">${icon('plus')}Thêm nhạc của tôi</button>`,
    'phu-de': () => `<div class="tiles">${CAPTIONS.map(([n, d, css, t]) => `<article class="tile"><div class="still">${`<img src="${LECTURE}" alt="" style="filter:brightness(.6)" />`}<span class="sample" style="${css}">${t}</span></div><h3>${n}</h3><p>${d}</p></article>`).join('')}</div>`,
    mau: () => `<p class="meta" style="margin-bottom:12px">Nửa trái là màu gốc, nửa phải là màu đã chỉnh.</p><div class="tiles">${LOOKS.slice(1).map(([n, f], i) => `<article class="tile"><div class="still looks-ab"><img src="${LECTURE}" alt="" /><img src="${LECTURE}" alt="" style="filter:${f}" /></div><h3>${n}</h3><p>${LOOK_NOTES[i + 1]}</p></article>`).join('')}</div>`,
    clip: () => state === 'empty' ? `<div class="library-empty">${icon('film')}<h2>Chưa có clip nào</h2><p class="meta">Chọn thư mục chứa ảnh và clip bạn hay dùng. Studio đọc một lần để AI tìm đúng clip khi dựng. Tệp gốc giữ nguyên chỗ cũ.</p><button class="btn-primary">${icon('folder-open')}Chọn thư mục</button></div>`
      : `<div class="under" style="margin:0 0 16px"><span class="meta">6 clip trong D:\\Clip\\Truong hoc · đọc lúc 09:12</span><button class="btn quiet">${icon('refresh-cw')}Đọc lại</button><button class="btn quiet">${icon('folder-open')}Đổi thư mục</button></div><div class="tiles">${[['Cột đèn chiều', T('streetlamp-photo.jpg'), 'Ảnh'], ['Sơ đồ đo bóng', T('diagram-measure.jpg'), 'Ảnh'], ['Thầy giảng bên bảng', LECTURE, '0:12'], ['Nắng cuối ngày', P('nam-sau-gap-lai'), '0:08'], ['Tia nắng', P('tia-nang-cuoi'), '0:15'], ['Kênh đào nhìn từ trên', P('empire-suez'), '0:09']].map(([n, s, d]) => `<article class="tile"><div class="still">${img(s)}</div><h3>${n}</h3><p>${d}</p></article>`).join('')}</div>`,
    'mau-video': () => {
      const by = {}
      TEMPLATES.forEach((t) => (by[GROUPS[t.id.split('/')[0]] ?? 'Khác'] ??= []).push(t))
      return Object.entries(by).map(([g, list]) => `<h2>${g}</h2>${list.map((t) => `<div class="style-row"><strong>${t.name}</strong><p>${t.desc}</p><button class="btn quiet" data-go="dung-moi">Dựng theo mẫu</button></div>`).join('')}`).join('')
    },
  }
  return `<main class="work" aria-label="Kho mẫu"><div class="shelf-bar">${seg('shelf', tabs.map(([id, t, n]) => [id, `${t} <span>${n}</span>`]), '', 'Loại')}
    <label class="search">${icon('search')}<input type="search" aria-label="Tìm trong kho mẫu" placeholder="Tìm…" /></label></div><div class="shelf">${views[ui.shelf]()}</div></main>`
}

/* ---------- Cài đặt, hai khối thêm vào cuối trang ---------- */
const machine = () => `<section class="surface padded"><div class="flex items-center gap-3"><h3 class="item-title" style="margin-right:auto">Máy này</h3><button class="btn quiet">${icon('refresh-cw')}Kiểm tra lại</button></div><p class="meta">Đủ để dựng video, làm giọng đọc và phụ đề.</p>
    <ul class="health">${[[1, 'Card đồ họa', 'RTX 3060, còn trống 9,2 GB. Dựng video bằng card đồ họa.'], [1, 'Ổ đĩa', 'C còn 118 GB, D còn 342 GB'], [1, 'Chép lời thành phụ đề', 'Chạy trên máy, không tốn phí'], [1, 'CapCut', 'Đã cài bản 10.0'], [0, 'Kho ảnh Pexels', 'Chưa có khóa. Chỉ cần khi muốn tự tìm ảnh nền trên mạng.']].map(([ok, a, b]) => `<li>${icon(ok ? 'circle-check' : 'circle-dashed', `class="${ok ? 'state-ok' : 'state-wait'}"`)}<span>${a}<br /><span class="meta">${b}</span></span></li>`).join('')}</ul></section>
  <section class="surface padded"><h3 class="item-title">Bộ nhớ đệm giọng đọc</h3><p class="meta">Đang dùng 6,4 GB, 12.480 câu. Các câu này giúp dựng lại nhanh. Xóa rồi thì lần sau phải đọc lại, lịch sử giọng vẫn còn.</p>
    <div class="start-actions" style="margin-top:12px">${pick('', ['Cũ hơn 30 ngày', 'Cũ hơn 90 ngày', 'Tất cả'], false)}<button class="btn quiet">${icon('trash-2')}Dọn 2,1 GB</button></div></section>`

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-ui],[data-go]')
  if (!el) return
  if (el.dataset.go) { ui.menu = ''; location.hash = '/' + el.dataset.go; return }
  const { ui: key, value } = el.dataset
  ui[key] = ['scene', 'part'].includes(key) ? +value : value
  if (key === 'clip') ui.panel = 'doan'
  render(`[data-ui="${key}"][data-value="${CSS.escape(value)}"]`)
})
new URLSearchParams(location.search).forEach((v, k) => { if (k in ui) ui[k] = ['scene', 'part'].includes(k) ? +v : v })
window.WORK = {
  'dung-moi': (p) => (p.get('du-an') ? projectPage(p) : createPage()),
  'bien-tap': (p) => (p.get('ban') ? benchPage() : p.get('shorts') ? shortsPage() : editPage()),
  'kho-mau': shelfPage,
}
for (const [id, page] of Object.entries(window.WORK)) window.WORK[id] = (p) => page(p) + chooser()
// These screens replace the tabs with their own bar.
const focused = (page, p) => (page === 'dung-moi' && p.get('du-an')) || (page === 'bien-tap' && (p.get('ban') || p.get('shorts'))) || (page === 'video' && p.get('so'))
