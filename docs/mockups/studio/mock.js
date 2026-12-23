// Clickable mockup. Look, spacing, copy and markup are the reference; this rendering code is not.
// index.html?theme=light&state=loading|empty|error|missing|building#/video?key=<key>
const $ = (s, el = document) => el.querySelector(s)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const icon = (n, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${ICONS[n] ?? ''}</svg>`
const query = new URLSearchParams(location.search)
const state = query.get('state') ?? ''
document.documentElement.classList.toggle('dark', query.get('theme') !== 'light')

const NAV = [
  { id: 'tro-chuyen', label: 'Trò chuyện', icon: 'message-square', pages: [['tro-chuyen', 'Trò chuyện']] },
  { id: 'video', label: 'Video', icon: 'clapperboard', pages: [['video', 'Kho video'], ['dung-moi', 'Dựng mới'], ['bien-tap', 'Biên tập'], ['kho-mau', 'Kho mẫu']] },
  {
    id: 'giong-doc', label: 'Giọng đọc', icon: 'mic',
    pages: [['tao-giong', 'Tạo giọng'], ['kho-giong', 'Kho giọng'], ['phat-am', 'Phát âm'], ['hieu-ung', 'Hiệu ứng'], ['long-tieng', 'Lồng tiếng'], ['du-an', 'Dự án giọng']],
  },
  { id: 'cong-cu-nhom', label: 'Công cụ', icon: 'wrench', pages: [['cong-cu', 'Công cụ'], ['mo-hinh', 'Mô hình']] },
  { id: 'cai-dat', label: 'Cài đặt', icon: 'settings', pages: [['cai-dat', 'Cài đặt']] },
]
const remembered = {}
const view = { q: '', status: '', channel: '', sort: 'new', version: 0, captions: true, draft: '' }

function route() {
  const [path, params = ''] = location.hash.replace(/^#\/?/, '').split('?')
  const page = NAV.some((g) => g.pages.some(([id]) => id === path)) ? path : 'tro-chuyen'
  return { page, params: new URLSearchParams(params) }
}
const go = (page, params) => (location.hash = '/' + page + (params ? '?' + new URLSearchParams(params) : ''))
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()
const day = (d) => d.slice(0, 5)

// The existing audio player, unchanged. Shown to fix its place: below everything on desktop, above the tab bar on a phone.
const player = `<footer><button class="btn-primary round" aria-label="Phát">${icon('play', 'style="fill:currentColor"')}</button><div class="now"><strong>Mai Phương</strong><small>Bản tạo</small></div><div class="wave" style="height:36px;background:repeating-linear-gradient(90deg,var(--border-strong) 0 2px,transparent 2px 5px)"></div><span class="clock">0:05 / 0:16</span><button class="icon-btn" aria-label="Đóng">${icon('x')}</button></footer>`
function shell(page, content) {
  const group = NAV.find((g) => g.pages.some(([id]) => id === page))
  remembered[group.id] = page
  const tabs = group.pages.length > 1 && !focused(page, route().params)
    ? `<nav class="page-tabs" aria-label="${group.label}">${group.pages.map(([id, label]) =>
        `<a href="#/${id}" ${id === page ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`
    : ''
  const dark = document.documentElement.classList.contains('dark')
  return `<div class="frame flex flex-col"><div class="workspace flex flex-1 min-h-0">
    <nav class="rail" aria-label="Điều hướng">
      ${icon('audio-lines', 'class="brand"')}
      ${NAV.map((g) => {
        const busy = g.id === 'video' && state === 'building'
        return `<button class="rail-item" data-group="${g.id}" data-busy="${busy}" ${busy ? 'aria-label="Video, đang dựng 1 video"' : ''}
          ${g === group ? 'aria-current="page"' : ''}>${icon(g.icon)}${g.label}</button>`
      }).join('')}
      <button class="theme" title="${dark ? 'Chế độ sáng' : 'Chế độ tối'}" aria-label="${dark ? 'Chế độ sáng' : 'Chế độ tối'}">${icon(dark ? 'sun' : 'moon')}</button>
    </nav>
    <div class="stack">${tabs}${content}</div>
  </div>${state === 'player' ? player : ''}</div>`
}

/* ---------- Video ---------- */
const statusLabel = { done: 'Đã xong', draft: 'Bản nháp', todo: 'Chưa dựng' }
function rows() {
  if (['loading', 'empty', 'error'].includes(state)) return []
  return VIDEOS.map((v, i) => ({
    ...v,
    building: state === 'building' && v.key === 'mai-httd',
    missing: state === 'missing' && i === 0,
  }))
}
function filtered(all) {
  const list = all.filter((v) => (!view.status || v.status === view.status) && (!view.channel || v.channel === view.channel)
    && plain(v.title + ' ' + v.key).includes(plain(view.q)))
  return view.sort === 'name' ? list.sort((a, b) => a.title.localeCompare(b.title, 'vi')) : list
}
function card(v, current) {
  const first = v.versions[0]
  const meta = v.missing ? 'Không còn tệp' : v.building ? 'Đang dựng bản mới'
    : first ? `${day(first.date)} · ${v.versions.length} bản` : v.channel
  const label = [v.title, statusLabel[v.status], first && clock(first.duration), meta].filter(Boolean).join(', ')
  return `<button class="video-card" data-key="${esc(v.key)}" data-missing="${!!v.missing}" ${current ? 'aria-current="true"' : ''} aria-label="${esc(label)}">
    <span class="video-thumb">
      ${v.missing ? icon('file-x-2') : first ? `<img src="posters/${v.key}.jpg" alt="" loading="lazy" />` : icon('clapperboard')}
      ${v.building ? '<span class="thumb-tag state">Đang dựng</span><span class="thumb-progress"><i></i></span>'
        : v.status !== 'done' ? `<span class="thumb-tag state">${statusLabel[v.status]}</span>` : ''}
      ${first && !v.missing && !v.building ? `<span class="thumb-tag time">${clock(first.duration)}</span>` : ''}
    </span>
    <span class="video-name" title="${esc(v.title)}">${esc(v.title)}</span>
    <span class="meta">${meta}</span>
  </button>`
}
function versionName(v, x) {
  // Drop what every row repeats: the project key, the extension and the separators around them.
  const stem = x.name.replace(/\.[^.]+$/, '')
  const rest = stem.startsWith(v.key) ? stem.slice(v.key.length).replace(/^[.\-_ ]+/, '') : stem
  const label = rest || 'Bản gốc'
  // Two folders can hold the same file name: number the older ones so no two rows read alike.
  const same = v.versions.filter((q) => q.kind === x.kind && q.name === x.name)
  return same.indexOf(x) > 0 ? `${label} (${same.indexOf(x) + 1})` : label
}
function viewer(v) {
  const x = v.versions[view.version] ?? v.versions[0]
  const main = v.versions.filter((q) => q.kind === 'Video')
  const other = v.versions.filter((q) => q.kind !== 'Video')
  const row = (q) => {
    const i = v.versions.indexOf(q)
    return `<button class="version" data-version="${i}" title="${esc(q.name)}" ${q === x ? 'aria-current="true"' : ''}>
      ${icon('play')}<span class="min-w-0"><strong>${esc(versionName(v, q))}</strong><small>${clock(q.duration)} · ${String(q.size).replace('.', ',')} MB</small></span>
      <time>${q.date.replace(/\/\d{4}/, '')}</time></button>`
  }
  const wide = x && x.width > x.height
  const tag = innerWidth < 1100 ? 'dialog' : 'aside'
  const head = `<div class="viewer-head"><h2 id="viewer-title" tabindex="-1" autofocus>${esc(v.title)}</h2>
    <button class="icon-btn" data-close title="Đóng" aria-label="Đóng">${icon('x')}</button></div>`
  if (!x) return `<${tag} class="viewer" aria-labelledby="viewer-title">${head}<div class="viewer-body">
    <p>Video này đã có kịch bản nhưng chưa dựng lần nào.</p>
    <div class="viewer-actions main"><button class="btn-primary" data-go="dung-moi?du-an=empire-cot-den-bong">${icon('file-text')}Mở kịch bản</button><button class="btn" data-chat="build">${icon('message-square')}Chat để dựng</button></div></div></${tag}>`
  return `<${tag} class="viewer" data-aspect="${wide ? 'wide' : 'tall'}" aria-labelledby="viewer-title">${head}
    <div class="viewer-body">
      <div class="viewer-top">
        <div class="viewer-screen">${v.missing
          ? `<div class="viewer-missing">${icon('file-x-2')}Không còn tệp này trên máy. Chọn bản khác bên dưới.</div>`
          : `<img src="posters/${v.key}.jpg" alt="" /><button class="big-play" title="Phát" aria-label="Phát">${icon('play')}</button>`}
        </div>
        <dl class="viewer-facts">
          <div><dt>Trạng thái</dt><dd>${statusLabel[v.status]}</dd></div>
          <div><dt>Thời lượng</dt><dd>${clock(x.duration)}</dd></div>
          <div><dt>Khung hình</dt><dd>${x.width} × ${x.height}</dd></div>
          <div><dt>Dung lượng</dt><dd>${String(x.size).replace('.', ',')} MB</dd></div>
          <div><dt>Dựng lúc</dt><dd>${x.date}</dd></div>
          <div><dt>Kênh</dt><dd>${esc(v.channel)}</dd></div>
        </dl>
      </div>
      <div class="transport">
        <button class="icon-btn" title="Phát" aria-label="Phát" ${v.missing ? 'disabled' : ''}>${icon('play')}</button>
        <input type="range" min="0" max="${x.duration}" value="0" aria-label="Vị trí phát" ${v.missing ? 'disabled' : ''} />
        <span class="clock">0:00 / ${clock(x.duration)}</span>
        <button class="icon-btn" data-captions aria-pressed="${x.srt && !v.missing && view.captions}" ${x.srt && !v.missing ? '' : 'disabled'} title="${x.srt ? 'Phụ đề' : 'Bản này không có tệp phụ đề'}" aria-label="Phụ đề">${icon('captions')}</button>
        <button class="icon-btn" title="Tắt tiếng" aria-label="Tắt tiếng" ${v.missing ? 'disabled' : ''}>${icon('volume-2')}</button>
        <button class="icon-btn" title="Toàn màn hình" aria-label="Toàn màn hình" ${v.missing ? 'disabled' : ''}>${icon('maximize')}</button>
      </div>
      <div class="viewer-actions main">
        <button class="btn-primary" ${v.missing ? 'disabled' : ''} data-go="bien-tap?ban=bai-giang">${icon('scissors')}Biên tập</button>
        <button class="btn" data-chat="edit">${icon('message-square')}Chat để sửa</button>
        ${v.key === 'nam-sau-gap-lai' ? '' : `<button class="btn" data-go="dung-moi?du-an=empire-cot-den-bong">${icon('file-text')}Kịch bản</button>
        <button class="btn" data-go="dung-moi?du-an=empire-cot-den-bong&buoc=dung">${icon('clapperboard')}Dựng lại</button>`}
      </div>
      <div class="viewer-actions">
        <button class="btn" ${v.missing ? 'disabled' : ''}>${icon('download')}Tải MP4</button>
        <button class="btn" ${x.srt ? '' : 'disabled title="Bản này không có tệp phụ đề"'}>${icon('download')}Tải SRT</button>
        <button class="btn" ${v.missing ? 'disabled' : ''}>${icon('folder-open')}Mở thư mục</button>
      </div>
      <section class="versions" aria-label="Phiên bản">
        <h3>${main.length ? 'Bản chính' : 'Bản thử'} <span>${(main.length ? main : other).length}</span>${v.versions.length > 1 ? `<button class="btn quiet" data-go="video?key=${v.key}&so=1">${icon('columns-2')}So sánh</button>` : ''}</h3>
        ${(main.length ? main : other).map(row).join('')}
        ${main.length && other.length ? `<details ${view.version >= main.length ? 'open' : ''}><summary>${icon('chevron-right')}Bản thử và so sánh <span>${other.length}</span></summary>${other.map(row).join('')}</details>` : ''}
      </section>
    </div></${tag}>`
}
function videoPage(params) {
  const all = rows()
  const list = filtered(all)
  const open = all.find((v) => v.key === params.get('key'))
  const count = (s) => all.filter((v) => !s || v.status === s).length
  const channels = [...new Set(all.map((v) => v.channel))].sort((a, b) => a.localeCompare(b, 'vi'))
  const body = state === 'loading'
    ? `<div class="video-grid" role="status" aria-label="Đang đọc kho video">${'<div><div class="skeleton video-thumb"></div><div class="skeleton line"></div><div class="skeleton line short"></div></div>'.repeat(14)}</div>`
    : state === 'empty'
      ? `<div class="library-empty">${icon('clapperboard')}<h2>Chưa có video nào</h2><p class="meta">Video dựng xong sẽ tự hiện ở đây. Bắt đầu bằng một ý tưởng, một bài viết hoặc một đoạn quay.</p><button class="btn-primary" data-new>${icon('plus')}Video mới</button></div>`
      : state === 'error'
        ? `<div class="library-empty">${icon('circle-alert')}<h2>Chưa đọc được kho video</h2><p class="meta">Thư mục output đang bị chương trình khác giữ. Đóng chương trình đó rồi thử lại.</p><button class="btn">${icon('refresh-cw')}Thử lại</button></div>`
        : !list.length
          ? `<div class="library-empty">${icon('search')}<h2>Không có video khớp</h2><p class="meta">Thử từ khác hoặc bỏ bớt bộ lọc.</p><button class="btn" data-reset>Xóa bộ lọc</button></div>`
          : `<div class="video-grid">${list.map((v) => card(v, v === open)).join('')}</div>`
  const bare = state === 'loading' || state === 'empty' || state === 'error'
  return `<main class="page-video" aria-label="Video"><section class="library" aria-label="Kho video">
    <h1 class="sr-only">Kho video</h1><div class="library-head">
      <label class="search">${icon('search')}<input id="video-search" type="search" aria-label="Tìm video" placeholder="Tìm video…" autocomplete="off" value="${esc(view.q)}" ${bare ? 'disabled' : ''} /></label>
      ${state === 'empty' ? '' : `<button class="btn-primary" data-new>${icon('plus')}Video mới</button>`}
    </div>
    <div class="library-filters">
      <div class="status-filter" role="group" aria-label="Trạng thái">${[['', 'Tất cả'], ['done', 'Đã xong'], ['draft', 'Bản nháp'], ['todo', 'Chưa dựng']].map(([id, label]) =>
        `<button data-status="${id}" aria-pressed="${view.status === id}" ${bare ? 'disabled' : ''}>${label}${bare ? '' : ` <span>${count(id)}</span>`}</button>`).join('')}</div>
      <span class="select-field"><select class="field" id="channel" aria-label="Kênh" ${bare ? 'disabled' : ''}><option value="">Mọi kênh</option>${channels.map((c) => `<option ${c === view.channel ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>${icon('chevron-down')}</span>
      <span class="select-field"><select class="field" id="sort" aria-label="Sắp xếp" ${bare ? 'disabled' : ''}><option value="new">Mới nhất</option><option value="name" ${view.sort === 'name' ? 'selected' : ''}>Theo tên</option></select>${icon('chevron-down')}</span>
    </div>
    <div class="library-scroll">${body}</div>
  </section>${open ? viewer(open) : ''}</main>`
}

/* ---------- Existing pages, shown in the new shell ---------- */
/* The chat box. ?chat=typing|files|running|codex|login|antigravity & open=tro-ly|quyen */
const AGENTS = [['claude', 'Claude', '', ['Opus', 'Sonnet', 'Haiku']], ['codex', 'Codex', '', ['gpt-6.3-codex', 'gpt-6.3', 'gpt-6.3-mini']], ['antigravity', 'Antigravity', '', ['Gemini 3.5 Pro', 'Gemini 3.5 Flash']]]
const MODES = [
  ['auto', 'wand-sparkles', 'Tự làm', 'Sửa tệp dự án và dựng video luôn. Vẫn hỏi khi tốn phí hoặc cần chạy lệnh riêng.'],
  ['ask', 'hand', 'Hỏi trước', 'Hỏi bạn trước khi sửa, dựng video hoặc chạy lệnh.'],
  ['plan', 'message-square-text', 'Chỉ bàn', 'Chỉ đọc và trao đổi, không sửa gì.'],
]
const EFFORTS = [
  ['', 'Mặc định', ''],
  ['low', 'Thấp', 'Trả lời nhanh, hợp việc đơn giản.'],
  ['medium', 'Vừa', 'Cân bằng giữa nhanh và kỹ.'],
  ['high', 'Cao', 'Nghĩ kỹ hơn, hợp viết kịch bản và sửa lỗi khó.'],
  ['xhigh', 'Rất cao', 'Kỹ hơn nữa, chậm hơn và tốn hạn mức hơn.'],
  ['max', 'Tối đa', 'Kỹ nhất, chậm nhất và tốn hạn mức nhất.'],
]
const chatState = query.get('chat') ?? ''
const chatPick = { agent: chatState === 'login' ? 'codex' : ['codex', 'antigravity'].includes(chatState) ? chatState : 'claude', model: chatState === 'codex' ? 'gpt-6.3-codex' : '', mode: 'auto', effort: query.get('effort') ?? '', open: query.get('open') ?? '' }
function composer() {
  const running = chatState === 'running'
  const [, name, , models] = AGENTS.find(([id]) => id === chatPick.agent)
  const [, modeIcon, modeName] = MODES.find(([id]) => id === chatPick.mode)
  const [, effortName] = EFFORTS.find(([id]) => id === chatPick.effort)
  const text = view.draft || (chatState === 'typing' ? 'Làm video 40 giây giải thích vì sao bầu trời màu xanh, giọng Ngọc Huyền, nền tối.' : '')
  const ready = text || chatState === 'files'
  const login = chatState === 'login'
  // Antigravity puts the level in the model name, so it has no picker.
  const pickEffort = chatPick.agent !== 'antigravity'
  const item = (attr, on, body) => `<button role="menuitemradio" aria-checked="${on}" ${attr}>${body}${on ? icon('check', 'class="check"') : ''}</button>`
  const agentMenu = `<div class="menu chat-menu agent-menu" role="menu" aria-label="Trợ lý và mô hình">
      <div role="group" aria-label="Trợ lý">${AGENTS.map(([id, label]) => `<button role="menuitemradio" aria-checked="${id === chatPick.agent}" data-agent="${id}">${AGENT_MARKS[id]}<span>${label}${login && id === 'codex' ? '<small>Chưa đăng nhập</small>' : ''}</span></button>`).join('')}</div>
      <div role="group" aria-label="Mô hình">${[['', 'Mặc định', `${name} tự chọn mô hình`], ...models.map((m) => [m, m, ''])].map(([id, label, note]) => item(`data-model="${id}"`, id === chatPick.model, `<span>${label}${note ? `<small>${note}</small>` : ''}</span>`)).join('')}</div></div>`
  const effortMenu = `<div class="menu chat-menu" role="menu" aria-label="Mức suy nghĩ">${EFFORTS.map(([id, label, note]) => item(`data-effort="${id}"`, id === chatPick.effort, `<span>${label}<small>${note || `${name} tự chọn mức.`}</small></span>`)).join('')}</div>`
  const modeMenu = `<div class="menu chat-menu" role="menu" aria-label="Quyền">${MODES.map(([id, i, label, note]) => item(`data-mode="${id}"`, id === chatPick.mode, `${icon(i)}<span>${label}<small>${note}</small></span>`)).join('')}</div>`
  return `<div class="chat-compose" style="overflow:visible">
      ${login ? '<p class="meta warn" role="status">Chưa đăng nhập Codex. Chạy <code>codex login</code>. <button class="btn">Kiểm tra lại</button></p>' : ''}
      <div class="chat-box">${chatState === 'files' ? `<div class="chip-group">${['kich-ban-bai-4.docx', 'canh-quay-san-truong.mp4'].map((f) => `<button class="chip" title="Gỡ ${f}"><span>${f}</span>${icon('x')}</button>`).join('')}</div>` : ''}
        <textarea id="chat-input" rows="2" aria-label="Tin nhắn" placeholder="${running ? 'Nhắn tiếp, tin sẽ chờ đến lượt…' : 'Nhắn ý tưởng, dán link hoặc thả tệp…'}">${esc(text)}</textarea>
        <div class="chat-controls">
          <label class="file-picker" title="Đính kèm tệp"><span class="icon-btn">${icon('paperclip')}</span><input type="file" aria-label="Đính kèm tệp" /></label>
          <div class="chat-settings">
            <span class="chat-pop"><button class="chat-pick" data-pop="tro-ly" aria-haspopup="menu" aria-expanded="${chatPick.open === 'tro-ly'}" aria-label="Trợ lý: ${name}, mô hình ${chatPick.model || 'mặc định'}" ${running ? 'disabled' : ''}>${AGENT_MARKS[chatPick.agent]}<span>${chatPick.model && chatPick.agent !== 'claude' ? chatPick.model : name + (chatPick.model ? ' ' + chatPick.model : '')}</span>${icon('chevron-down')}</button>${chatPick.open === 'tro-ly' ? agentMenu : ''}</span>
            ${pickEffort ? `<span class="chat-pop"><button class="chat-pick effort-pick" data-set="${!!chatPick.effort}" data-pop="suy-nghi" aria-haspopup="menu" aria-expanded="${chatPick.open === 'suy-nghi'}" aria-label="Mức suy nghĩ: ${effortName.toLowerCase()}" title="Mức suy nghĩ: ${effortName.toLowerCase()}" ${running ? 'disabled' : ''}>${icon('brain')}<span>${chatPick.effort ? effortName : 'Suy nghĩ'}</span>${icon('chevron-down')}</button>${chatPick.open === 'suy-nghi' ? effortMenu : ''}</span>` : ''}
            <span class="chat-pop"><button class="chat-pick" data-pop="quyen" aria-haspopup="menu" aria-expanded="${chatPick.open === 'quyen'}" aria-label="Quyền: ${modeName}" ${running || chatPick.agent === 'antigravity' ? 'disabled' : ''}>${icon(modeIcon)}<span>${modeName}</span>${icon('chevron-down')}</button>${chatPick.open === 'quyen' ? modeMenu : ''}</span>
          </div>
          ${running ? `<button class="chat-send stop" title="Dừng" aria-label="Dừng">${icon('square')}</button>` : ''}
          ${!running || ready ? `<button class="btn-primary chat-send" title="${running ? 'Xếp hàng' : 'Gửi'}" aria-label="${running ? 'Xếp hàng' : 'Gửi'}" aria-disabled="${!ready}" ${login ? 'disabled' : ''}>${icon('arrow-up')}</button>` : ''}
        </div></div></div>`
}
function chatPage() {
  const chats = ['Bài 4 – Quá khứ hoàn thành', 'Vì sao bầu trời màu xanh?', 'Cắt buổi livestream thành Shorts', 'Tuyển sinh Luật 2027', 'Kênh đào Suez bản ngắn']
  const entries = [['lightbulb', 'Làm video từ ý tưởng'], ['link', 'Từ bài viết hoặc link'], ['pencil', 'Sửa video có sẵn'], ['scissors', 'Cắt video dài thành Shorts'], ['mic', 'Tạo giọng đọc']]
  return `<main class="page chat-page" aria-label="Trò chuyện">
    <aside class="chat-sidebar" aria-label="Hội thoại"><div class="chat-list"><button class="btn">${icon('plus')}Trò chuyện mới</button><h2>Hội thoại</h2>
      ${chats.map((c, i) => `<div class="chat-row" data-selected="false"><button title="${c}"><span>${c}</span>${i === 0 ? '<small class="accent">Đang làm</small>' : ''}</button></div>`).join('')}</div></aside>
    <section class="chat-center"><div class="chat-heading"><button class="icon-btn chat-toggle" title="Danh sách hội thoại" aria-label="Danh sách hội thoại">${icon('panel-left')}</button><h1>Trò chuyện mới</h1><button class="icon-btn" title="Khung xem video" aria-label="Khung xem video">${icon('panel-right')}</button></div>
      <div class="chat-reader"><div class="chat-log"><div class="chat-intro"><h2>Bạn muốn bắt đầu từ đâu?</h2>${entries.map(([i, t]) => `<button>${icon(i)}${t}${icon('arrow-up-left')}</button>`).join('')}</div></div></div>
      ${composer()}
    </section></main>`
}
function voicePage() {
  const names = ['Ngọc Huyền', 'Hải Đăng', 'Thiện Minh', 'Quốc Huy Pro', 'Mai Phương', 'Quỳnh Anh', 'Empire Nam', 'Thanh Hà', 'Hoàng Minh', 'Bảo Ngọc', 'Gia Huy', 'Lan Chi']
  const past = [['Thiện Minh', '0:48', 'Mười năm trước, ai cũng nói rồi sẽ ổn. Một năm sau, mọi thứ khác hẳn.'], ['Ngọc Huyền', '2:06', 'Chào các em, hôm nay mình học thì quá khứ hoàn thành.'], ['Hải Đăng', '0:52', 'Kênh đào Suez rút ngắn đường biển giữa châu Âu và châu Á.'], ['Quốc Huy Pro', '1:13', 'Đừng dồn hết vào một lựa chọn khi em chưa hiểu mình.'], ['Mai Phương', '0:19', 'Ánh sáng xanh tán xạ mạnh hơn ánh sáng đỏ.']]
  return `<main class="grid grid-cols-1 lg:grid-cols-2 lg:gap-6 h-full min-h-0 min-w-0 flex-1 relative" data-history="false">
    <section class="editor flex flex-col min-h-0 min-w-0 relative"><header class="flex items-center gap-2">
      <label class="search flex items-center min-w-0 gap-2">${icon('search')}<input type="search" aria-label="Tìm giọng" placeholder="Tìm giọng…" /></label>
      <button class="tool" title="Chỉ hiện yêu thích" aria-label="Chỉ hiện yêu thích">${icon('heart')}</button><button class="tool" title="Lọc giọng" aria-label="Lọc giọng">${icon('sliders-horizontal')}</button></header>
      <div class="profiles flex-1 min-h-0 overflow-y-auto"><div class="grid gap-3">${names.map((n, i) => `<article class="surface voice" data-selected="${!i}"><button class="selectVoice" aria-pressed="${!i}"><span class="flex items-start gap-2"><strong class="item-title line-clamp-2">${n}</strong>${i ? '' : icon('check', 'class="check"')}</span><span class="voice-meta meta"><span class="truncate">${i % 3 ? 'VieNeu' : 'VoxCPM2'} · ${i % 2 ? 'Nam' : 'Bắc'} · Đã duyệt</span><span class="rights" data-state="confirmed">${icon('shield-check')}</span></span></button><div class="actions flex items-center justify-end"><button class="icon-btn listen" aria-label="Nghe">${icon('play')}</button><button class="icon-btn" aria-label="Yêu thích">${icon('heart')}</button></div></article>`).join('')}</div></div>
      <section class="composer"><div class="flex items-center gap-2">${icon('mic')}<strong>Ngọc Huyền</strong><span class="meta">· Tiếng Việt</span></div><textarea id="script" placeholder="Nhập lời đọc…" aria-label="Lời đọc"></textarea><div class="controls flex items-center gap-2"><span class="select-field"><select class="field"><option>Phòng thu</option></select>${icon('chevron-down')}</span><span class="select-field"><select class="field"><option>1×</option></select>${icon('chevron-down')}</span><button class="tool" aria-label="Cách đọc và thông số">${icon('settings-2')}</button><button class="btn-primary ml-auto" aria-disabled="true">${icon('audio-lines')}Tạo<span> giọng</span></button></div></section>
    </section>
    <section class="history flex flex-col min-h-0 min-w-0"><header class="flex items-center gap-2"><h2 class="flex shrink-0 items-center gap-2">${icon('history')}Lịch sử</h2><span class="select-field flex-1"><select class="field"><option>Tất cả giọng</option></select>${icon('chevron-down')}</span><span class="select-field flex-1"><select class="field"><option>Tất cả dự án</option></select>${icon('chevron-down')}</span><button aria-label="Tải lại">${icon('refresh-cw')}</button></header>
      <div class="records overflow-y-auto flex-1 min-h-0">${past.map(([n, t, x]) => `<article class="surface row record"><button class="icon-btn listen" aria-label="Nghe">${icon('audio-lines')}</button><div class="info"><strong class="item-title">${n}</strong><small>Đã tạo · ${t}</small><small>22/12 17:21</small></div><p class="excerpt line-clamp-3">${x}</p><div class="options flex items-center"><button class="icon-btn" aria-label="Yêu thích">${icon('heart')}</button><button class="icon-btn" aria-label="Thêm thao tác">${icon('ellipsis')}</button></div></article>`).join('')}</div></section>
  </main>`
}
function settingsPage() {
  const dark = document.documentElement.classList.contains('dark')
  return `<main class="page page-settings" aria-label="Cài đặt"><div class="grid max-w-3xl gap-6"><h1>Cài đặt</h1>
    <section class="surface padded setting-row"><div><h3 class="item-title">Màu giao diện</h3><p class="meta">Áp dụng ngay trên trình duyệt này.</p></div>
      <div class="segments" role="group" aria-label="Màu giao diện"><button data-theme="dark" aria-pressed="${dark}">${icon('moon')}Tối</button><button data-theme="light" aria-pressed="${!dark}">${icon('sun')}Sáng</button></div></section>
    <p class="meta">Các mục cài đặt hiện có nằm ở đây, giữ nguyên.</p>${machine()}</div></main>`
}
const oldPage = (label) => `<main class="page" aria-label="${label}"><h2 class="sr-only">${label}</h2><p class="meta">Nội dung trang ${label} giữ như hiện tại. Tiêu đề chỉ còn cho trình đọc màn hình vì tab phía trên đã ghi tên trang. Các nút ở đầu trang giữ nguyên chỗ bên phải.</p></main>`

let lastKey = null
function render(focus) {
  const { page, params } = route()
  const label = NAV.flatMap((g) => g.pages).find(([id]) => id === page)[1]
  const old = $('.library-scroll')?.scrollTop ?? 0
  const content = WORK[page] ? WORK[page](params) : params.get('so') ? comparePage(VIDEOS.find((v) => v.key === params.get('key'))) : page === 'video' ? videoPage(params) : page === 'tro-chuyen' ? chatPage() : page === 'tao-giong' ? voicePage() : page === 'cai-dat' ? settingsPage() : oldPage(label)
  $('#root').innerHTML = shell(page, content)
  document.title = 'ViVoice Studio · ' + label
  if ($('.library-scroll')) $('.library-scroll').scrollTop = old
  const dialog = $('dialog.viewer')
  if (dialog) { dialog.showModal(); dialog.oncancel = (e) => { e.preventDefault(); close() } }
  $('.page-tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  if (focus) { const el = $(focus); el?.focus(); if (el?.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length) }
}
function close() {
  lastKey = route().params.get('key')
  view.version = 0
  go('video')
  setTimeout(() => $(`[data-key="${lastKey}"]`)?.focus())
}
addEventListener('hashchange', () => render())
addEventListener('resize', () => render())
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('aside.viewer')) close() })
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (!el) return
  const d = el.dataset
  if (d.pop) { chatPick.open = chatPick.open === d.pop ? '' : d.pop; return render(`[data-pop="${d.pop}"]`) }
  if (d.agent) { Object.assign(chatPick, { agent: d.agent, model: '', effort: '', mode: d.agent === 'antigravity' ? 'auto' : chatPick.mode }); return render(`[data-agent="${d.agent}"]`) }
  if ('model' in d) { Object.assign(chatPick, { model: d.model, open: '' }); return render('[data-pop="tro-ly"]') }
  if ('effort' in d) { Object.assign(chatPick, { effort: d.effort, open: '' }); return render('[data-pop="suy-nghi"]') }
  if (d.mode) { Object.assign(chatPick, { mode: d.mode, open: '' }); return render('[data-pop="quyen"]') }
  if (d.group) { const g = NAV.find((x) => x.id === d.group); go(remembered[g.id] ?? g.pages[0][0]) }
  else if (el.classList.contains('theme')) { document.documentElement.classList.toggle('dark'); render() }
  else if (d.theme) { document.documentElement.classList.toggle('dark', d.theme === 'dark'); render() }
  else if (d.key) { view.version = 0; go('video', { key: d.key }) }
  else if ('close' in d) close()
  else if (d.version) { view.version = +d.version; render() }
  else if ('captions' in d) { view.captions = !view.captions; render('[data-captions]') }
  else if ('status' in d) { view.status = d.status; render(`[data-status="${d.status}"]`) }
  else if ('reset' in d) { Object.assign(view, { q: '', status: '', channel: '' }); render('#video-search') }
  else if ('new' in d) go('dung-moi')
  else if (d.chat) {
    const v = VIDEOS.find((x) => x.key === route().params.get('key'))
    view.draft = `${d.chat === 'edit' ? 'Sửa' : 'Dựng'} video “${v.title}” (projects/${v.key}): `
    go('tro-chuyen'); setTimeout(() => render('#chat-input'))
  }
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'video-search') { view.q = e.target.value; render('#video-search') }
  if (e.target.id === 'channel') { view.channel = e.target.value; render('#channel') }
  if (e.target.id === 'sort') { view.sort = e.target.value; render('#sort') }
})
render()
