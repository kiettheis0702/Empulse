/* Vidempire Studio Hub Client — Neutral Studio Daylight & Screening Desk */
let DATA = null;
let selectedShowcaseIdx = 0;
let selectedProjectSlug = null;
let currentProjectDetail = null;
let projEditScenesMode = false;
let projSelectedSceneIds = new Set();
let activeProjMode = 'all';
let activeTplGroup = 'all';
let activeVoiceAccent = 'all';
let activeVoiceVer = 'all';
let activeSfxCat = 'all';
let activeJobId = null;
let jobPollTimer = null;
let currentSfxAudio = null;
let pinnedVoiceId = 'empire-nam';
try {
  const savedPin = window.localStorage && window.localStorage.getItem('gv_pinned_voice');
  if (savedPin) pinnedVoiceId = savedPin;
} catch (_) {}

const PLAY_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const EXT_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
const UP_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
const DOWN_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = document.getElementById('toastPop');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2600);
}

async function copyText(txt, label = 'Đã sao chép vào bộ nhớ tạm') {
  if (!txt) return;
  try {
    await navigator.clipboard.writeText(txt);
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = txt;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  showToast(label);
}

/* ========================================================================
 * NAVIGATION
 * ======================================================================== */
function switchMainTab(tabId, subId = null) {
  document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.view-panel').forEach(p => p.classList.toggle('active', p.id === 'view-' + tabId));
  if (subId) switchSubTab(tabId, subId);
  if (tabId === 'proedit' && typeof syncProEditToStage === 'function') {
    syncProEditToStage(false);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchSubTab(pillar, subId) {
  const bar = document.getElementById('subtabs-' + pillar);
  if (bar) {
    bar.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b.dataset.sub === subId));
  }
  document.querySelectorAll('.' + pillar + '-sub').forEach(el => {
    el.style.display = (el.id === `${pillar}-${subId}`) ? 'block' : 'none';
  });
}

document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => switchMainTab(btn.dataset.tab));
});

['preprod', 'vidgen', 'voice', 'edit', 'proedit'].forEach(pillar => {
  const bar = document.getElementById('subtabs-' + pillar);
  if (!bar) return;
  bar.querySelectorAll('.sub-tab').forEach(btn => {
    btn.addEventListener('click', () => switchSubTab(pillar, btn.dataset.sub));
  });
});

/* ========================================================================
 * PERSISTENT RIGHT-HAND 9:16 SCREENING STAGE
 * ======================================================================== */
let stageAbSources = [];
let stageActiveAbIdx = 0;

function loadStage({ badge, title, desc, mp4_url, vtt_url, srt_url, poster_url, project_slug, mp4_rel_path, ab_sources = null, cues = null, autoplay = false, revealStage = false }) {
  if (!mp4_url) return;
  const vid = document.getElementById('stageVideo');
  const staticImg = document.getElementById('stageStaticImg');
  if (staticImg) {
    staticImg.style.display = 'none';
  }
  if (vid) vid.style.display = 'block';

  const stageWrap = vid ? vid.closest('.stage-viewport') : null;
  if (stageWrap && autoplay) {
    stageWrap.classList.add('reel-switching');
    clearTimeout(stageWrap._swTimer);
    stageWrap._swTimer = setTimeout(() => stageWrap.classList.remove('reel-switching'), 260);
  }
  document.getElementById('stageTitle').textContent = title || 'Màn hình kiểm duyệt 9:16';
  document.getElementById('stageBadge').textContent = badge || '1080×1920 · 30fps';
  document.getElementById('stageDesc').textContent = String(desc || '').replace(/`/g, '');

  stageAbSources = Array.isArray(ab_sources) ? ab_sources.filter(s => s && s.url) : [];
  stageActiveAbIdx = 0;
  renderStageAbBar();
  renderStageCueBar(cues);

  vid.pause();
  vid.innerHTML = '';
  if (poster_url) {
    vid.poster = poster_url;
  } else {
    vid.removeAttribute('poster');
  }
  vid.src = autoplay ? mp4_url : (mp4_url + '#t=0.8');
  if (vtt_url) {
    const tr = document.createElement('track');
    tr.kind = 'subtitles';
    tr.label = 'Tiếng Việt';
    tr.srclang = 'vi';
    tr.src = vtt_url;
    tr.default = true;
    vid.appendChild(tr);
  }

  const acts = [];
  if (project_slug) {
    acts.push(`<button type="button" class="stage-btn primary" onclick="jumpToProject('${esc(project_slug)}')">Mở kịch bản</button>`);
  }
  if (mp4_rel_path) {
    acts.push(`<button type="button" class="stage-btn" onclick="sendVideoToEdit('${esc(mp4_rel_path)}','${esc(mp4_url)}')">Đưa sang Hậu kỳ</button>`);
  }
  acts.push(`<a class="stage-btn" href="${esc(mp4_url)}" download>Tải MP4</a>`);
  if (srt_url) {
    acts.push(`<a class="stage-btn" href="${esc(srt_url)}" download>Tải SRT</a>`);
  }
  document.getElementById('stageActions').innerHTML = acts.join('');

  if (autoplay) {
    vid.play().catch(() => {});
  }
  if ((autoplay || revealStage) && window.matchMedia && window.matchMedia('(max-width: 1200px)').matches) {
    const aside = document.querySelector('.screening-aside');
    if (aside) aside.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function toggleStageSafezone(on) {
  document.getElementById('stageSafezone').classList.toggle('visible', !!on);
}

function applyStageLutFilter(cssFilter) {
  document.getElementById('stageVideo').style.filter = cssFilter || 'none';
}

/* ========================================================================
 * BOOTSTRAP & SYSTEM STATE
 * ======================================================================== */
async function loadBootstrap(force = false) {
  const res = await fetch('/api/bootstrap' + (force ? '?force=1' : ''));
  DATA = await res.json();
  renderAll();
  if (force) showToast('Đã cập nhật dữ liệu mới nhất từ ổ đĩa');
}

document.getElementById('btnRefresh').onclick = () => loadBootstrap(true);

async function refreshDoctor() {
  const res = await fetch('/api/doctor');
  DATA.doctor = await res.json();
  renderDoctor();
  updatePortDots(DATA.doctor.ports);
  showToast('Đã kiểm tra lại trạng thái phần cứng & môi trường');
}

function updatePortDots(ports) {
  if (!ports) return;
  // Studio may listen on another port than the default, so show the one the server reports.
  document.querySelectorAll('[data-port]').forEach(el => {
    const port = ports[el.dataset.port]?.port;
    if (port) el.textContent = el.textContent.replace(/ :\d+$/, '') + ' :' + port;
  });
  document.getElementById('dotVoice').classList.toggle('online', !!(ports.voice_gradio && ports.voice_gradio.online));
  const apiDot = document.getElementById('dotVoiceApi');
  if (apiDot) apiDot.classList.toggle('online', !!(ports.voice_api && ports.voice_api.online));
  document.getElementById('dotEdit').classList.toggle('online', !!(ports.edit_timeline && ports.edit_timeline.online));
}

function renderAll() {
  const S = DATA.summary;
  document.getElementById('cntTemplates').textContent = S.templates_count;
  document.getElementById('cntVoices').textContent = S.clone_voices_count;
  document.getElementById('cntSfx').textContent = S.sfx_count;
  const peCnt = document.getElementById('cntProEdit');
  if (peCnt) peCnt.textContent = S.pro_edit_count != null ? S.pro_edit_count : ((DATA.pro_edit && DATA.pro_edit.projects && DATA.pro_edit.projects.length) || 0);
  document.getElementById('cntPreprod').textContent =
    ((DATA.preprod && DATA.preprod.sessions) || []).filter(x => x.has_preprod).length;

  updatePortDots(DATA.doctor.ports);

  const szUrl = DATA.edit_studio.safezone_overlay_url || '';
  if (szUrl) {
    document.getElementById('stageSafezone').src = szUrl;
  }

  const simSel = document.getElementById('stageLutSim');
  simSel.innerHTML = `<option value="none">Màu gốc của bản xuất</option>` +
    DATA.edit_studio.luts.map(l => `<option value="${esc(l.css_filter)}">${esc(l.title)} (${esc(l.id)}.cube)</option>`).join('');

  initPinnedVoiceBar();

  renderHeroStats();
  renderShowcase();
  renderOverviewAudioProof();
  renderStandaloneLinks();
  renderDoctor();

  renderVidgenProjects();
  renderVidgenTemplates();
  populateScaffoldAndDissect();

  renderVoicesTab();
  renderVoiceAbTab();
  populateVoiceWorkbench();

  populateEditWorkbench();
  renderSfxBoard();
  renderEditLooksTab();

  renderSkillsAndPrompts();
  initPreprodTab();
  initProEditTab();
  initShortsTab();

  const vid = document.getElementById('stageVideo');
  if (!vid.getAttribute('src') && DATA.showcase && DATA.showcase.length) {
    selectShowcaseReel(0, false);
  }
}

/* ========================================================================
 * VIEW 0: OVERVIEW & ARCHIVAL REEL STRIP
 * ======================================================================== */
function renderHeroStats() {
  const S = DATA.summary;
  const hw = DATA.doctor.hardware || {};
  const ppCount = ((DATA.preprod && DATA.preprod.sessions) || []).filter(x => x.has_preprod).length;
  const rows = [
    { lbl: 'Phong cách dựng sẵn & hệ Bespoke 3D', val: `${S.templates_count} mẫu · ${S.bespoke_themes_count} hệ` },
    { lbl: 'Dự án phim dọc đã kết xuất MP4', val: `${S.rendered_projects_count} / ${S.projects_count} dự án` },
    { lbl: 'Hồ sơ giọng Clone 48 kHz & nguồn TTS', val: `${S.clone_voices_count} giọng · ${S.tts_providers_count} nguồn` },
    { lbl: 'Kho Foley SFX · 3D LUT · Kiểu phụ đề', val: `${S.sfx_count} SFX · ${S.luts_count} LUT · ${S.caption_styles_count} Sub` },
    { lbl: 'Bàn nháp Tiền kỳ & Animatic cục bộ', val: `${ppCount} phiên · 0đ Offline` },
    { lbl: 'Bộ mã hoá phần cứng & trống ổ D:', val: `${hw.encoder === 'h264_nvenc' ? 'NVENC' : 'x264'} · ${hw.d_free_gb || '?'} GB` },
  ];
  document.getElementById('heroStats').innerHTML = rows.map(r => `
    <div class="spec-row">
      <span class="spec-lbl">${esc(r.lbl)}</span>
      <span class="spec-leader" aria-hidden="true"></span>
      <span class="spec-val">${esc(r.val)}</span>
    </div>
  `).join('');
}

function renderShowcase() {
  const grid = document.getElementById('showcaseGrid');
  grid.innerHTML = (DATA.showcase || []).map((item, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const mbTxt = Number(item.mp4_size_mb || 0).toFixed(1) + ' MB';
    return `
      <button type="button" class="reel-plate ${selectedShowcaseIdx === idx ? 'selected' : ''}" onclick="selectShowcaseReel(${idx}, true)">
        <div class="reel-frame">
          ${item.poster_url
            ? `<img src="${esc(item.poster_url)}" alt="${esc(item.title)}" loading="lazy">`
            : `<video src="${esc(item.mp4_url)}#t=1.2" muted preload="metadata" playsinline></video>`}
          <span class="reel-index">${num}</span>
          <span class="reel-play-badge" aria-hidden="true">${PLAY_SVG}</span>
        </div>
        <div class="reel-caption">
          <div class="reel-title">${esc(item.title)}</div>
          <div class="reel-spec">
            <span class="reel-spec-tag">${esc(item.badge.split('·')[0].trim())}</span>
            <span class="reel-spec-num">${esc(mbTxt)}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

function renderOverviewAudioProof() {
  const vWrap = document.getElementById('overviewVoiceProof');
  const sWrap = document.getElementById('overviewSfxProof');
  if (!vWrap || !sWrap) return;

  const V = DATA.voice_studio || {};
  const E = DATA.edit_studio || {};
  const allVoices = (V.clone_profiles || []).filter(p => p.prompt_audio_url);
  const pickedVoices = [];
  const usedIds = new Set();
  for (const matcher of [/v2|2\.0|voxcpm/i, /v1|1\.0|empire/i, /beta|ngoc|nam|bac/i]) {
    const hit = allVoices.find(p => !usedIds.has(p.voice_id) && (matcher.test(p.voice_id) || matcher.test(p.display_name)));
    if (hit) {
      pickedVoices.push(hit);
      usedIds.add(hit.voice_id);
    }
  }
  for (const p of allVoices) {
    if (pickedVoices.length >= 3) break;
    if (!usedIds.has(p.voice_id)) {
      pickedVoices.push(p);
      usedIds.add(p.voice_id);
    }
  }

  vWrap.innerHTML = `
    <div class="audition-head">
      <div>
        <strong style="font-size:var(--text-sm)">2. Mẫu giọng Clone 48 kHz theo phiên bản</strong>
        <div style="font-size:var(--text-xs);color:var(--color-ink-muted);margin-top:2px">Phân tách rõ 1.0 · 2.0 · Beta · Đã loại <code>marin</code> 03-11</div>
      </div>
      <button type="button" class="btn btn-sm" onclick="switchMainTab('voice','voices')">Mở đủ ${V.clone_count || 0} giọng</button>
    </div>
    ${pickedVoices.map(p => `
      <div class="proof-voice-row">
        <div class="spec-row" style="padding:0">
          <strong style="font-size:var(--text-xs);color:var(--color-ink);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(p.display_name)} (${esc(p.accent)})">${esc(p.display_name)}</strong>
          <span class="spec-leader" aria-hidden="true"></span>
          <span class="spec-val">${(p.sample_rate || 48000) / 1000} kHz · ${p.snr_db} dB · ${p.prompt_duration_sec}s</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <audio class="audio-compact" controls preload="none" src="${esc(p.prompt_audio_url)}" aria-label="Nghe mẫu ${esc(p.display_name)}"></audio>
          <button type="button" class="btn btn-sm" style="flex-shrink:0" onclick="pickCloneVoiceForSynth('${esc(p.voice_id)}')">Đọc thử</button>
        </div>
      </div>
    `).join('') || `<div style="font-size:var(--text-xs);color:var(--color-ink-muted)">Chưa tìm thấy file mẫu WAV trong ổ <code>D:\\AI\\VoiceStudio</code>.</div>`}
  `;

  const allSfx = E.sfx || [];
  const pickedSfx = [];
  const seenCats = new Set();
  for (const s of allSfx) {
    if (pickedSfx.length >= 5) break;
    if (!seenCats.has(s.category)) {
      seenCats.add(s.category);
      pickedSfx.push(s);
    }
  }
  for (const s of allSfx) {
    if (pickedSfx.length >= 5) break;
    if (!pickedSfx.includes(s)) pickedSfx.push(s);
  }

  sWrap.innerHTML = `
    <div class="audition-head">
      <div>
        <strong style="font-size:var(--text-sm)">3. Bàn bấm Foley SFX 48 kHz tức thì</strong>
        <div style="font-size:var(--text-xs);color:var(--color-ink-muted);margin-top:2px">Stereo 48 kHz cục bộ — bấm Nghe để phát ngay</div>
      </div>
      <button type="button" class="btn btn-sm" onclick="switchMainTab('edit','sfx')">Mở đủ ${E.sfx_count || 73} SFX</button>
    </div>
    ${pickedSfx.map(s => `
      <div class="proof-sfx-row">
        <button type="button" class="btn btn-sm btn-primary" style="flex-shrink:0" onclick="playSfxUrl('${esc(s.url)}', ${s.gain})">${PLAY_SVG} Nghe</button>
        <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
          <strong class="mono">${esc(s.id)}</strong>
          <span class="badge" style="margin-left:4px">${esc(s.category)}</span>
        </div>
        <span class="spec-leader" aria-hidden="true"></span>
        <span class="spec-val">${Number(s.duration).toFixed(2)}s · ${Number(s.gain).toFixed(2)}</span>
      </div>
    `).join('')}
  `;
}

function selectShowcaseReel(idx, autoplay = true) {
  const it = DATA.showcase[idx];
  if (!it) return;
  selectedShowcaseIdx = idx;
  document.querySelectorAll('.reel-plate').forEach((el, k) => el.classList.toggle('selected', k === idx));
  loadStage({
    badge: it.badge,
    title: it.title,
    desc: it.desc,
    mp4_url: it.mp4_url,
    vtt_url: it.vtt_url,
    srt_url: it.srt_url,
    poster_url: it.poster_url,
    project_slug: it.project_slug,
    mp4_rel_path: it.mp4_url ? decodeURIComponent(it.mp4_url.replace(/^\/files\/repo\//, '')) : null,
    autoplay,
  });
}

function renderStandaloneLinks() {
  const wrap = document.getElementById('standaloneLinks');
  wrap.innerHTML = (DATA.standalone_pages || []).map(p => `
    <a class="btn btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener">
      <span class="badge">${esc(p.tag)}</span> <span>${esc(p.title)}</span> ${EXT_SVG}
    </a>
  `).join('');
}

function renderDoctor() {
  const D = DATA.doctor;
  const rows = (D.checks || []).map(c => `
    <tr>
      <td style="width:110px"><span class="badge ${c.ok ? 'badge-ok' : 'badge-edit'}">${c.ok ? 'Sẵn sàng' : 'Thiếu'}</span></td>
      <td><strong>${esc(c.label)}</strong></td>
      <td style="color:var(--color-ink-secondary)">${esc(c.detail)}</td>
      <td class="num-col mono" style="color:var(--color-ink-muted)">${esc(c.pillar)}</td>
    </tr>
  `).join('');

  const keyBadges = Object.entries(D.api_keys || {}).map(([k, on]) =>
    `<span class="badge ${on ? 'badge-ok' : ''}">${on ? 'Đã nạp' : 'Chưa đặt'} · ${esc(k)}</span>`
  ).join(' ');

  document.getElementById('doctorGrid').innerHTML = `
    <div class="table-scroll">
      <table class="ruled-table">
        <thead>
          <tr>
            <th>Trạng thái</th>
            <th>Hạng mục kiểm tra</th>
            <th>Chi tiết trên máy</th>
            <th class="num-col">Phân hệ</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          <tr>
            <td><span class="badge">Tuỳ chọn</span></td>
            <td><strong>Biến môi trường API ngoài</strong></td>
            <td colspan="2"><div style="display:flex;flex-wrap:wrap;gap:6px">${keyBadges}</div></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

/* ========================================================================
 * VIEW 1: GEN VIDEO (PROJECTS, 56 TEMPLATES, SCAFFOLD & DISSECT)
 * ======================================================================== */
function renderVidgenProjects() {
  const modes = [
    ['all', 'Tất cả'],
    ['rendered', 'Có MP4'],
    ['bespoke', 'Bespoke'],
    ['empire', 'Empire'],
    ['remotion', 'Remotion'],
  ];
  document.getElementById('projModeChips').innerHTML = modes.map(([k, lbl]) =>
    `<button type="button" class="chip ${activeProjMode === k ? 'active' : ''}" onclick="activeProjMode='${k}';renderVidgenProjects()">${esc(lbl)}</button>`
  ).join('');

  const kw = (document.getElementById('projSearch').value || '').trim().toLowerCase();
  const list = DATA.vidgen.projects.filter(p => {
    if (activeProjMode === 'rendered' && !p.mp4_url) return false;
    if (activeProjMode === 'bespoke' && p.template !== 'bespoke') return false;
    if (activeProjMode === 'empire' && !p.template.startsWith('empire') && !p.slug.startsWith('empire')) return false;
    if (activeProjMode === 'remotion' && p.renderer !== 'remotion') return false;
    if (!kw) return true;
    return p.slug.toLowerCase().includes(kw) || p.title.toLowerCase().includes(kw) || p.template.toLowerCase().includes(kw);
  });

  document.getElementById('projFilteredCount').textContent = list.length;
  document.getElementById('projectList').innerHTML = list.map(p => `
    <button type="button" class="dir-row ${selectedProjectSlug === p.slug ? 'active' : ''}" data-slug="${esc(p.slug)}" onclick="selectProject('${esc(p.slug)}')">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;width:100%">
        <strong style="font-size:var(--text-sm)">${esc(p.title)}</strong>
        ${p.mp4_url ? `<span class="badge badge-ok">${p.is_preview_only ? 'Preview' : 'MP4'}</span>` : ''}
      </div>
      <div style="display:flex;justify-content:space-between;width:100%;font-size:var(--text-xs);color:var(--color-ink-muted)" class="tabular">
        <span>${esc(p.template)}${p.has_film_js ? ' · film.js' : ''}${p.has_visual_js ? ' · visual.js' : ''}</span>
        <span>${p.scene_count} cảnh</span>
      </div>
    </button>
  `).join('');

  if (!selectedProjectSlug && list.length) {
    selectProject(list[0].slug, false);
  }
}

document.getElementById('projSearch').addEventListener('input', renderVidgenProjects);

function jumpToProject(slug) {
  switchMainTab('vidgen', 'projects');
  selectProject(slug, true);
}

async function selectProject(slug, loadToStage = true) {
  selectedProjectSlug = slug;
  projSelectedSceneIds = new Set();
  document.querySelectorAll('#projectList .dir-row').forEach(el => {
    el.classList.toggle('active', el.dataset.slug === slug);
  });
  const box = document.getElementById('projectInspector');
  box.innerHTML = `<p style="margin:0;color:var(--color-ink-muted)">Đang đọc cấu hình <code>${esc(slug)}</code>...</p>`;

  const res = await fetch('/api/project?slug=' + encodeURIComponent(slug));
  const detail = await res.json();
  if (detail.error) {
    box.innerHTML = `<p style="margin:0;color:var(--color-danger)">${esc(detail.error)}</p>`;
    return;
  }
  currentProjectDetail = detail;
  const spec = detail.spec || {};
  const outs = detail.outputs || {};
  const scenes = spec.scenes || [];

  if (loadToStage && outs.mp4_url) {
    loadStage({
      badge: `${spec.template || 'bespoke'} · ${scenes.length} cảnh`,
      title: spec.title || slug,
      desc: detail.path,
      mp4_url: outs.mp4_url,
      vtt_url: outs.vtt_url,
      srt_url: outs.srt_url,
      poster_url: outs.poster_url,
      project_slug: slug,
      mp4_rel_path: outs.mp4_path,
      autoplay: false,
    });
  }
  renderProjectInspectorDOM();
}

function getProjectVoicePair(spec) {
  const v = spec.voice;
  if (typeof v === 'string') {
    const [p, n] = v.includes(':') ? v.split(':', 2) : ['auto', v];
    return { provider: p || 'auto', name: n || 'auto', rate: '+4%', style: '' };
  }
  if (v && typeof v === 'object') {
    return {
      provider: v.provider || 'auto',
      name: v.name || 'auto',
      rate: v.rate || '+4%',
      style: v.style || '',
    };
  }
  return { provider: 'auto', name: 'auto', rate: '+4%', style: '' };
}

function renderProjectInspectorDOM() {
  const detail = currentProjectDetail;
  if (!detail) return;
  const slug = detail.slug;
  const spec = detail.spec || {};
  const outs = detail.outputs || {};
  const scenes = spec.scenes || [];
  const extraFiles = Object.entries(detail.extra_files || {});
  const snaps = detail.snaps || [];
  const vPair = getProjectVoicePair(spec);
  const curMusic = (spec.music && typeof spec.music === 'object') ? (spec.music.file || 'auto') : (typeof spec.music === 'string' ? spec.music : 'auto');
  const curSfx = spec.sfx === false ? 'false' : String(spec.sfx || 'studio');

  const tplList = [{ name: 'bespoke', title: 'bespoke (Tự đạo diễn mở)' }, ...(DATA.vidgen.templates || []).filter(t => t.name !== 'bespoke')];
  const tplOpts = tplList.map(t => `<option value="${esc(t.name)}" ${(spec.template || 'bespoke') === t.name ? 'selected' : ''}>${esc(t.name)} — ${esc(t.title)}</option>`).join('');
  const musicList = (DATA.edit_studio && DATA.edit_studio.music) || [];
  const musicOpts = [
    `<option value="auto" ${curMusic === 'auto' ? 'selected' : ''}>auto (Tự chọn theo chủ đề)</option>`,
    `<option value="none" ${curMusic === 'none' ? 'selected' : ''}>none (Tắt nhạc nền)</option>`,
    ...musicList.map(m => `<option value="assets/music/${esc(m.name)}" ${curMusic.endsWith(m.name) ? 'selected' : ''}>${esc(m.name)} (${m.size_mb} MB)</option>`),
  ].join('');

  const selCnt = projSelectedSceneIds.size;
  const selSuffix = selCnt > 0 ? ` (${selCnt} cảnh)` : '';

  const box = document.getElementById('projectInspector');
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--color-hairline)">
      <div style="min-width:0">
        <h2 style="font-size:var(--text-xl)">${esc(spec.title || slug)}</h2>
        <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <code style="color:var(--color-ink-muted);word-break:break-all">${esc(detail.path)}</code>
          <span class="badge badge-vidgen">${esc(spec.template || 'bespoke')}</span>
          <span class="badge badge-voice">${esc(vPair.provider)}:${esc(vPair.name)}</span>
          <span class="badge tabular">${esc(spec.aspect || '9:16')} · ${spec.fps || 30}fps · ${scenes.length} cảnh</span>
          ${outs.mp4_url ? `<span class="badge badge-ok tabular">MP4 ${outs.mp4_size_mb} MB</span>` : ''}
          ${detail.has_backup ? `<span class="badge" title="Bản dự phòng lúc ${esc(detail.backup_mtime)}">Có .bak dự phòng</span>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${outs.mp4_url ? `<button type="button" class="btn btn-sm btn-signal" onclick="openProjectOnStage('${esc(slug)}')">${PLAY_SVG} Chiếu trên màn 9:16</button>` : ''}
        ${outs.qa_sheet_url ? `<a class="btn btn-sm" href="${esc(outs.qa_sheet_url)}" target="_blank">Bảng ảnh QA ${EXT_SVG}</a>` : ''}
      </div>
    </div>

    <div class="proj-config-zone">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <strong style="font-size:var(--text-sm)">Gắn giọng Clone, phong cách &amp; nhạc nền cho <code>project.json</code></strong>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm" onclick="usePinnedVoiceInProjectForm()">Lấy giọng đang ghim (${esc(pinnedVoiceId)})</button>
          <button type="button" class="btn btn-sm" onclick="saveCurrentProjectConfig(true)">Xem trước Diff</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="saveCurrentProjectConfig(false)">Lưu project.json (tạo .bak)</button>
          ${detail.has_backup ? `<button type="button" class="btn btn-sm" onclick="restoreCurrentProjectBackup()">Khôi phục từ .bak</button>` : ''}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px">
        <div class="field-group">
          <label class="field-label" for="pCfgTitle">Tiêu đề dự án</label>
          <input type="text" id="pCfgTitle" value="${esc(spec.title || '')}">
        </div>
        <div class="field-group">
          <label class="field-label" for="pCfgTemplate">Template / Kiến trúc</label>
          <select id="pCfgTemplate">${tplOpts}</select>
        </div>
        <div class="field-group">
          <label class="field-label" for="pCfgAspect">Khung &amp; Hiệu ứng âm</label>
          <div style="display:grid;grid-template-columns:86px minmax(0,1fr);gap:6px">
            <select id="pCfgAspect" aria-label="Tỷ lệ khung hình project">
              <option value="9:16" ${(spec.aspect || '9:16') === '9:16' ? 'selected' : ''}>9:16</option>
              <option value="16:9" ${spec.aspect === '16:9' ? 'selected' : ''}>16:9</option>
              <option value="1:1" ${spec.aspect === '1:1' ? 'selected' : ''}>1:1</option>
            </select>
            <select id="pCfgSfx" aria-label="Chế độ SFX project">
              <option value="studio" ${curSfx !== 'false' ? 'selected' : ''}>SFX: studio</option>
              <option value="false" ${curSfx === 'false' ? 'selected' : ''}>Tắt SFX</option>
            </select>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="pCfgMusicFile">Nhạc nền</label>
          <select id="pCfgMusicFile">${musicOpts}</select>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:8px;align-items:end">
        <div class="field-group">
          <label class="field-label" for="pCfgVoiceProv">Nguồn giọng (voice.provider)</label>
          <select id="pCfgVoiceProv" onchange="populateProjectVoiceNameSelect()">
            <option value="voxcpm2" ${vPair.provider === 'voxcpm2' ? 'selected' : ''}>voxcpm2 — Clone 48 kHz Local</option>
            <option value="vieneu" ${vPair.provider === 'vieneu' ? 'selected' : ''}>vieneu — VieNeu v3 48 kHz Local</option>
            <option value="edge" ${vPair.provider === 'edge' ? 'selected' : ''}>edge — Miễn phí 0đ (mốc từ)</option>
            <option value="auto" ${vPair.provider === 'auto' ? 'selected' : ''}>auto — Tự chọn theo máy</option>
            <option value="gemini" ${vPair.provider === 'gemini' ? 'selected' : ''}>gemini — Cần GEMINI_API_KEY</option>
            <option value="fpt" ${vPair.provider === 'fpt' ? 'selected' : ''}>fpt — Cần FPT_API_KEY</option>
            <option value="openai" ${vPair.provider === 'openai' ? 'selected' : ''}>openai — Cần OPENAI_API_KEY</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="pCfgVoiceName">Hồ sơ / Tên giọng (voice.name)</label>
          <select id="pCfgVoiceName" data-initial="${esc(vPair.name)}" onchange="updateProjectVoicePreview()"></select>
        </div>
        <div class="field-group">
          <label class="field-label" for="pCfgVoiceRate">Nhịp đọc (rate)</label>
          <input type="text" id="pCfgVoiceRate" class="tabular" value="${esc(vPair.rate || '+4%')}" placeholder="+4%">
        </div>
        <div class="field-group">
          <label class="field-label" for="pCfgVoiceStyle">Chỉ dẫn giọng (style tuỳ chọn)</label>
          <input type="text" id="pCfgVoiceStyle" value="${esc(vPair.style || '')}" placeholder="Ấm áp, rõ chữ...">
        </div>
      </div>

      <div id="pCfgVoicePreviewBox" style="margin-top:8px"></div>
      <div id="pCfgDiffBox" style="display:none;margin-top:10px"></div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--color-hairline)">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn btn-sm" onclick="openProjectInPreprod('${esc(slug)}')">0. Tiền kỳ &amp; Animatic</button>
        <button type="button" class="btn btn-sm" onclick="runJob('vidgen_plan', {project:'${esc(detail.path)}'})">1. Kiểm chi phí (0đ)</button>
        <button type="button" class="btn btn-sm" onclick="runJob('vidgen_compose', {project:'${esc(detail.path)}'}, () => selectProject('${esc(slug)}', false))">2. Compose HTML</button>
        <button type="button" class="btn btn-sm" onclick="runJob('vidgen_qa', {project:'${esc(detail.path)}'}, () => selectProject('${esc(slug)}', false))">3. Kiểm đè chữ (qa)</button>
        <button type="button" class="btn btn-sm btn-primary" onclick="runProjectBuild('vidgen_build_preview')">4. Dựng Preview${selSuffix}</button>
        <button type="button" class="btn btn-sm btn-signal" onclick="runProjectBuild('vidgen_build_full')">5. Dựng Full HD${selSuffix}</button>
        ${spec.hook_variants ? `<button type="button" class="btn btn-sm" onclick="runJob('vidgen_hooks', {project:'${esc(detail.path)}'})">Hook A/B</button>` : ''}
        <button type="button" class="btn btn-sm" onclick="runJob('edit_from_vidgen', {project:'${esc(detail.path)}', format:'capcut', install_capcut:true})">Đẩy sang CapCut</button>
      </div>
      <label style="display:inline-flex;align-items:center;gap:5px;font-size:var(--text-xs);color:var(--color-ink-secondary);cursor:pointer">
        <input type="checkbox" id="pBuildForceChk"> Bỏ cache (<code>--force</code>)
      </label>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--color-hairline)">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
        <strong style="font-size:var(--text-xs)">Soi nhanh 1 khung cảnh 2s (snap):</strong>
        <select id="pSnapSceneSel" aria-label="Cảnh cần chụp thử" style="width:auto;min-height:32px;padding:4px 8px;font-size:var(--text-xs)">
          ${scenes.map((sc, i) => `<option value="${esc(sc.id || 's' + (i + 1))}">#${i + 1} ${esc(sc.id || 's' + (i + 1))}</option>`).join('')}
        </select>
        <input type="text" id="pSnapTimeInp" aria-label="Mốc giây chụp trong cảnh" class="tabular" value="1.2" style="width:66px;min-height:32px;padding:4px 8px;font-size:var(--text-xs)" title="Mốc giây trong cảnh (t)">
        <button type="button" class="btn btn-sm" onclick="runSceneSnap()">Chụp PNG 1080×1920</button>
      </div>
      <button type="button" class="btn btn-sm ${projEditScenesMode ? 'btn-primary' : ''}" onclick="projEditScenesMode=!projEditScenesMode;renderProjectInspectorDOM()">
        ${projEditScenesMode ? 'Đóng chế độ sửa lời' : 'Sửa lời đọc & tiêu đề cảnh'}
      </button>
    </div>

    ${snaps.length ? `
      <div style="padding:8px 0;border-bottom:1px solid var(--color-hairline)">
        <div style="font-size:var(--text-xs);color:var(--color-ink-muted)">Các khung hình vừa chụp kiểm tra (<code>work/${esc(slug)}/snaps/</code> — bấm để phóng to):</div>
        <div class="snap-strip">
          ${snaps.map(sn => `
            <a class="snap-thumb" href="${esc(sn.url)}" target="_blank" title="${esc(sn.name)} (${esc(sn.mtime)})">
              <img src="${esc(sn.url)}" alt="${esc(sn.name)}" loading="lazy">
              <span>${esc(sn.name)}</span>
            </a>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="table-scroll" style="margin-top:4px">
      <table class="ruled-table">
        <thead>
          <tr>
            <th style="width:36px">
              <input type="checkbox" aria-label="Chọn tất cả các cảnh" ${selCnt > 0 && selCnt === scenes.length ? 'checked' : ''} onchange="toggleSelectAllProjectScenes(this.checked)">
            </th>
            <th style="width:96px">Cảnh</th>
            <th style="width:104px">Loại</th>
            <th>Lời đọc &amp; Điểm nhấn${projEditScenesMode ? ' (sửa xong bấm Lưu project.json ở trên)' : ''}</th>
            <th class="num-col" style="width:136px">Thao tác lẻ</th>
          </tr>
        </thead>
        <tbody>
          ${scenes.map((sc, idx) => {
            const sid = sc.id || ('s' + (idx + 1));
            const checked = projSelectedSceneIds.has(sid);
            return `
              <tr data-proj-scene-row="${idx}" data-scene-id="${esc(sid)}">
                <td>
                  <input type="checkbox" aria-label="Chọn cảnh ${esc(sid)}" ${checked ? 'checked' : ''} onchange="toggleProjectSceneCheck('${esc(sid)}', this.checked)">
                </td>
                <td class="mono tabular">#${idx + 1} ${esc(sid)}</td>
                <td><span class="badge">${esc(sc.kind || 'custom')}</span></td>
                <td>
                  ${projEditScenesMode ? `
                    <div style="display:flex;flex-direction:column;gap:6px">
                      <input type="text" class="p-sc-title" value="${esc(sc.title || '')}" placeholder="Tiêu đề ngắn trên cảnh (tuỳ chọn)" style="min-height:32px;padding:4px 8px">
                      <textarea class="p-sc-nar" rows="2" style="min-height:60px;padding:6px 8px">${esc(sc.narration || sc.text || '')}</textarea>
                      <input type="text" class="p-sc-emp" value="${esc((sc.emphasis || []).join(', '))}" placeholder="Từ khoá nhấn mạnh (phẩy ngăn cách)..." style="min-height:30px;padding:4px 8px;font-size:var(--text-xs)">
                    </div>
                  ` : `
                    ${sc.title ? `<div style="font-weight:600;margin-bottom:2px">${esc(sc.title)}</div>` : ''}
                    <div>${esc(sc.narration || sc.text || '(Không lời đọc)')}</div>
                    ${sc.emphasis && sc.emphasis.length ? `<div style="margin-top:4px;font-size:var(--text-xs);color:var(--color-vidgen)">Nhấn: ${sc.emphasis.map(e => `<strong>${esc(e)}</strong>`).join(' · ')}</div>` : ''}
                  `}
                </td>
                <td class="num-col">
                  <div style="display:inline-flex;gap:4px">
                    <button type="button" class="btn btn-sm" onclick="runSceneSnap('${esc(sid)}')" title="Chụp PNG khung cảnh này trong 2 giây">Snap</button>
                    <button type="button" class="btn btn-sm" onclick="runJob('vidgen_build_preview', {project:'${esc(detail.path)}', scene:'${esc(sid)}'})">Preview</button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>

    ${extraFiles.length ? `
      <details style="margin-top:16px;padding-top:12px;border-top:1px solid var(--color-hairline)">
        <summary style="cursor:pointer;font-weight:600;font-size:var(--text-sm)">Xem mã nguồn đạo diễn đi kèm (${extraFiles.map(([f]) => esc(f)).join(', ')})</summary>
        ${extraFiles.map(([fname, content]) => `
          <div style="margin-top:10px">
            <div class="mono" style="color:var(--color-ink-muted);margin-bottom:4px">${esc(fname)}</div>
            <pre class="log-pre" style="height:180px">${esc(content)}</pre>
          </div>
        `).join('')}
      </details>
    ` : ''}
  `;

  populateProjectVoiceNameSelect(vPair.name);
}

function populateProjectVoiceNameSelect(preferredName = null) {
  const provEl = document.getElementById('pCfgVoiceProv');
  const nameEl = document.getElementById('pCfgVoiceName');
  if (!provEl || !nameEl) return;
  const prov = provEl.value;
  const target = preferredName != null ? preferredName : (nameEl.value || nameEl.dataset.initial || 'auto');

  let opts = [];
  if (prov === 'voxcpm2' || prov === 'vieneu' || prov === 'studio') {
    opts = (DATA.voice_studio.clone_profiles || []).map(p => ({
      val: p.voice_id,
      lbl: `${p.display_name} [${p.version_tag || 'Clone'} · ${p.accent}]`,
    }));
  } else if (prov === 'auto') {
    opts = [{ val: 'auto', lbl: 'auto (Mặc định tự chọn)' }];
  } else {
    const cat = (DATA.voice_studio.tts_catalog || []).find(c => c.provider === prov);
    if (cat && cat.voices) {
      opts = cat.voices.map(v => ({ val: v.id, lbl: `${v.id} — ${v.desc}` }));
    }
    if (!opts.some(o => o.val === 'auto')) opts.unshift({ val: 'auto', lbl: 'auto (Mặc định nhà cung cấp)' });
  }
  if (target && !opts.some(o => o.val === target)) {
    opts.unshift({ val: target, lbl: `${target} (Hiện tại trong project)` });
  }
  nameEl.innerHTML = opts.map(o => `<option value="${esc(o.val)}">${esc(o.lbl)}</option>`).join('');
  if (target && [...nameEl.options].some(o => o.value === target)) {
    nameEl.value = target;
  }
  updateProjectVoicePreview();
}

function updateProjectVoicePreview() {
  const provEl = document.getElementById('pCfgVoiceProv');
  const nameEl = document.getElementById('pCfgVoiceName');
  const box = document.getElementById('pCfgVoicePreviewBox');
  if (!provEl || !nameEl || !box) return;
  const prov = provEl.value;
  const vname = nameEl.value;

  if (prov === 'voxcpm2' || prov === 'vieneu' || prov === 'studio') {
    const p = (DATA.voice_studio.clone_profiles || []).find(x => x.voice_id === vname);
    if (p && p.prompt_audio_url) {
      box.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--text-xs)">
          <span><strong>Mẫu nghe đúng bản (${esc(p.display_name)} · ${esc(p.version_tag || '48kHz')}):</strong></span>
          <audio class="audio-compact" controls preload="none" src="${esc(p.prompt_audio_url)}" style="max-width:290px"></audio>
          ${p.official_demo_url ? `<a href="${esc(p.official_demo_url)}" target="_blank" rel="noopener">Mẫu gốc chính thức ${EXT_SVG}</a>` : ''}
        </div>
      `;
      return;
    }
  } else {
    const cat = (DATA.voice_studio.tts_catalog || []).find(c => c.provider === prov);
    const v = cat && (cat.voices || []).find(x => x.id === vname);
    if (v && v.sample_url) {
      box.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--text-xs)">
          <span><strong>Mẫu nghe trực tiếp (${esc(prov)}:${esc(v.id)}):</strong></span>
          <audio class="audio-compact" controls preload="none" src="${esc(v.sample_url)}" style="max-width:290px"></audio>
        </div>
      `;
      return;
    }
    if (cat && cat.requires_key) {
      box.innerHTML = `<div style="font-size:var(--text-xs);color:var(--color-edit)">Lưu ý: Nguồn <code>${esc(prov)}</code> cần biến môi trường <code>${esc(cat.requires_key)}</code> — bấm <strong>1. Kiểm chi phí (0đ)</strong> trước khi render.</div>`;
      return;
    }
  }
  box.innerHTML = '';
}

function usePinnedVoiceInProjectForm() {
  const provEl = document.getElementById('pCfgVoiceProv');
  if (!provEl) return;
  provEl.value = 'voxcpm2';
  populateProjectVoiceNameSelect(pinnedVoiceId);
  showToast(`Đã chọn giọng đang ghim (${pinnedVoiceId}) — bấm Lưu project.json để ghi lại`);
}

function collectProjectFormUpdates() {
  const detail = currentProjectDetail;
  if (!detail) return null;
  const tplVal = document.getElementById('pCfgTemplate').value;
  const updates = {
    title: document.getElementById('pCfgTitle').value.trim(),
    template: tplVal,
    renderer: tplVal === 'empire/remotion' ? 'remotion' : (detail.spec.renderer === 'remotion' && tplVal !== 'empire/remotion' ? 'html' : detail.spec.renderer),
    aspect: document.getElementById('pCfgAspect').value,
    sfx: document.getElementById('pCfgSfx').value === 'false' ? false : 'studio',
    voice: {
      provider: document.getElementById('pCfgVoiceProv').value,
      name: document.getElementById('pCfgVoiceName').value,
      rate: document.getElementById('pCfgVoiceRate').value.trim() || '+4%',
      style: document.getElementById('pCfgVoiceStyle').value.trim(),
    },
    music: {
      file: document.getElementById('pCfgMusicFile').value,
    },
  };
  if (projEditScenesMode) {
    const rows = [...document.querySelectorAll('#projectInspector tr[data-proj-scene-row]')];
    updates.scenes = rows.map((tr, idx) => {
      const orig = (detail.spec.scenes || [])[idx] || {};
      const titleInp = tr.querySelector('.p-sc-title');
      const narInp = tr.querySelector('.p-sc-nar');
      const empInp = tr.querySelector('.p-sc-emp');
      return {
        id: tr.dataset.sceneId || orig.id || ('s' + (idx + 1)),
        kind: orig.kind || 'explain',
        title: titleInp ? titleInp.value : (orig.title || ''),
        narration: narInp ? narInp.value : (orig.narration || ''),
        emphasis: empInp ? empInp.value.split(',').map(x => x.trim()).filter(Boolean) : (orig.emphasis || []),
      };
    });
  }
  return updates;
}

async function saveCurrentProjectConfig(dryRun = false) {
  if (!currentProjectDetail) return;
  const updates = collectProjectFormUpdates();
  const res = await fetch('/api/project/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: currentProjectDetail.slug, dry_run: dryRun, updates }),
  });
  const j = await res.json();
  const diffBox = document.getElementById('pCfgDiffBox');
  if (!j.ok) {
    showToast('Lỗi kiểm tra project.json: ' + (j.error || ''));
    if (diffBox) {
      diffBox.style.display = 'block';
      diffBox.innerHTML = `<div class="pp-alert err" style="margin:0">${esc(j.error)}</div>`;
    }
    return;
  }
  if (dryRun) {
    if (diffBox) {
      diffBox.style.display = 'block';
      diffBox.innerHTML = `
        <div style="font-size:var(--text-xs);font-weight:600;color:var(--color-ink);margin-bottom:4px">${(j.summary || []).map(esc).join(' · ')}</div>
        ${j.unified_diff ? `<pre class="log-pre" style="height:145px">${esc(j.unified_diff)}</pre>` : ''}
      `;
    }
    showToast('Đã tạo bản xem trước Diff (chưa ghi đĩa)');
    return;
  }
  currentProjectDetail = j.detail;
  projEditScenesMode = false;
  await loadBootstrap(false);
  renderProjectInspectorDOM();
  showToast(`Đã lưu project.json & tạo bản dự phòng ${j.backup_path}`);
}

async function restoreCurrentProjectBackup() {
  if (!currentProjectDetail) return;
  const res = await fetch('/api/project/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: currentProjectDetail.slug }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không khôi phục được từ .bak');
    return;
  }
  currentProjectDetail = j.detail;
  await loadBootstrap(false);
  renderProjectInspectorDOM();
  showToast('Đã khôi phục project.json từ bản dự phòng .bak');
}

function toggleProjectSceneCheck(sceneId, checked) {
  if (checked) projSelectedSceneIds.add(sceneId);
  else projSelectedSceneIds.delete(sceneId);
  renderProjectInspectorDOM();
}

function toggleSelectAllProjectScenes(checked) {
  if (!currentProjectDetail) return;
  projSelectedSceneIds = new Set();
  if (checked) {
    ((currentProjectDetail.spec && currentProjectDetail.spec.scenes) || []).forEach((s, i) => {
      projSelectedSceneIds.add(s.id || ('s' + (i + 1)));
    });
  }
  renderProjectInspectorDOM();
}

function runProjectBuild(action) {
  if (!currentProjectDetail) return;
  const force = !!(document.getElementById('pBuildForceChk') && document.getElementById('pBuildForceChk').checked);
  const scene = projSelectedSceneIds.size > 0 ? [...projSelectedSceneIds].join(',') : '';
  runJob(action, { project: currentProjectDetail.path, scene, force }, async (rec) => {
    await loadBootstrap(false);
    await selectProject(currentProjectDetail.slug, true);
    const vidArt = (rec.artifacts || []).find(a => a.kind === 'video');
    if (vidArt) {
      loadStage({
        badge: 'VỪA KẾT XUẤT',
        title: vidArt.name,
        desc: vidArt.path,
        mp4_url: vidArt.url,
        vtt_url: vidArt.vtt_url || '',
        autoplay: true,
        revealStage: true,
      });
    }
  });
}

async function runSceneSnap(explicitSceneId = null) {
  if (!currentProjectDetail) return;
  const scene_id = explicitSceneId || (document.getElementById('pSnapSceneSel') ? document.getElementById('pSnapSceneSel').value : '');
  const t = Number((document.getElementById('pSnapTimeInp') && document.getElementById('pSnapTimeInp').value) || 1.2);
  toggleConsole(true);
  const res = await fetch('/api/vidgen/snap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: currentProjectDetail.slug, scene_id, t }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không chụp được khung cảnh');
    return;
  }
  watchJobById(j.job, () => selectProject(currentProjectDetail.slug, false));
}

function openProjectOnStage(slug) {
  const p = DATA.vidgen.projects.find(x => x.slug === slug);
  if (!p || !p.mp4_url) return;
  loadStage({
    badge: `PROJECT · ${p.template}`,
    title: p.title,
    desc: p.hook_excerpt,
    mp4_url: p.mp4_url,
    vtt_url: p.vtt_url,
    srt_url: p.srt_url,
    poster_url: p.poster_url,
    project_slug: p.slug,
    mp4_rel_path: p.mp4_path,
    autoplay: true,
  });
}

function renderVidgenTemplates() {
  document.getElementById('bespokeThemesGrid').innerHTML = `
    <table class="ruled-table" style="border-top:1px solid var(--color-hairline)">
      <tbody>
        ${(DATA.vidgen.bespoke_themes || []).map(t => `
          <tr>
            <td style="width:190px">
              <strong>${esc(t.title)}</strong>
              <div class="mono" style="color:var(--color-ink-muted)">${esc(t.id)}</div>
            </td>
            <td style="width:90px">
              <div style="display:inline-flex;gap:4px;vertical-align:middle">
                ${t.palette.map(c => `<span style="width:16px;height:16px;border-radius:2px;background:${esc(c)};border:1px solid var(--color-hairline-strong);display:inline-block"></span>`).join('')}
              </div>
            </td>
            <td style="color:var(--color-ink-secondary)">${esc(t.desc)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  const groups = ['all', ...new Set(DATA.vidgen.templates.map(t => t.group))];
  document.getElementById('tplGroupChips').innerHTML = groups.map(g => `
    <button type="button" class="chip ${activeTplGroup === g ? 'active' : ''}" onclick="activeTplGroup='${esc(g)}';renderVidgenTemplates()">
      ${g === 'all' ? 'Tất cả (' + DATA.vidgen.templates.length + ')' : esc(g)}
    </button>
  `).join('');

  const kw = (document.getElementById('tplSearch').value || '').trim().toLowerCase();
  const list = DATA.vidgen.templates.filter(t => {
    if (activeTplGroup !== 'all' && t.group !== activeTplGroup) return false;
    if (!kw) return true;
    return t.name.toLowerCase().includes(kw) || t.title.toLowerCase().includes(kw) ||
           t.description.toLowerCase().includes(kw) || t.kinds.some(k => k.toLowerCase().includes(kw));
  });

  document.getElementById('templatesGrid').innerHTML = list.map(t => `
    <tr>
      <td>
        <strong>${esc(t.title)}</strong>
        <div class="mono" style="color:var(--color-vidgen);margin-top:2px">${esc(t.name)}</div>
      </td>
      <td style="color:var(--color-ink-secondary)">${esc(t.description)}</td>
      <td>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          ${(t.kinds || []).slice(0, 6).map(k => `<span class="badge">${esc(k)}</span>`).join('')}
          ${(t.kinds || []).length > 6 ? `<span class="badge">+${t.kinds.length - 6}</span>` : ''}
        </div>
      </td>
      <td class="num-col">
        <div style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
          ${t.sample_mp4 ? `<button type="button" class="btn btn-sm btn-signal" onclick="loadStage({badge:'TEMPLATE · ${esc(t.name)}',title:'${esc(t.title)}',desc:'${esc(t.description)}',mp4_url:'${esc(t.sample_mp4)}',vtt_url:'${esc(t.sample_vtt || '')}',autoplay:true,revealStage:true})">${PLAY_SVG} Mẫu</button>` : ''}
          <button type="button" class="btn btn-sm" onclick="applyTemplateToOpenProject('${esc(t.name)}')">Áp Project</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function applyTemplateToOpenProject(tplName) {
  switchSubTab('vidgen', 'projects');
  const sel = document.getElementById('pCfgTemplate');
  if (sel) {
    sel.value = tplName;
    showToast(`Đã chọn template '${tplName}' — bấm Lưu project.json để áp dụng`);
  }
}

document.getElementById('tplSearch').addEventListener('input', renderVidgenTemplates);

function populateScaffoldAndDissect() {
  const vids = DATA.edit_studio.source_videos || [];
  const sel = document.getElementById('dissectPick');
  sel.innerHTML = `<option value="">-- Chọn nhanh một file MP4 có sẵn --</option>` +
    vids.map(v => `<option value="${esc(v.path)}">${esc(v.label)}</option>`).join('');
  if (vids.length && !document.getElementById('dissectPath').value) {
    document.getElementById('dissectPath').value = vids[0].path;
  }
}

async function runScaffold() {
  const slug = document.getElementById('scafSlug').value.trim();
  const title = document.getElementById('scafTitle').value.trim();
  const mode = document.getElementById('scafMode').value;
  if (!slug && !title) {
    showToast('Hãy nhập slug hoặc tiêu đề cho dự án mới');
    return;
  }
  await runJob('vidgen_scaffold', { slug: slug || title, title, mode }, async () => {
    await loadBootstrap(false);
    switchSubTab('vidgen', 'projects');
  });
}

function runDissect() {
  const video = document.getElementById('dissectPath').value.trim();
  if (!video) {
    showToast('Hãy chọn hoặc nhập đường dẫn file video mẫu');
    return;
  }
  const threshold = document.getElementById('dissectThresh') ? document.getElementById('dissectThresh').value.trim() : '12.0';
  const max_beats = document.getElementById('dissectMaxBeats') ? document.getElementById('dissectMaxBeats').value.trim() : '24';
  runJob('vidgen_dissect', { video, threshold, max_beats });
}

function runWebsiteShot() {
  const url = (document.getElementById('shotUrl') && document.getElementById('shotUrl').value || '').trim();
  const width = Number((document.getElementById('shotWidth') && document.getElementById('shotWidth').value) || 1080);
  if (!url) {
    showToast('Hãy nhập URL trang web cần chụp');
    return;
  }
  runJob('vidgen_shot', { url, width });
}

/* ========================================================================
 * VIEW 2: VOICE STUDIO (PINNED SELECTOR, LEDGER, PRO SYNTH, LORA, A/B)
 * ======================================================================== */
function initPinnedVoiceBar() {
  const profiles = (DATA && DATA.voice_studio && DATA.voice_studio.clone_profiles) || [];
  const sel = document.getElementById('globalVoicePinSel');
  if (!sel) return;
  if (!profiles.length) {
    sel.innerHTML = `<option value="empire-nam">empire-nam</option>`;
    return;
  }
  if (!profiles.some(p => p.voice_id === pinnedVoiceId)) {
    pinnedVoiceId = profiles[0].voice_id;
  }
  sel.innerHTML = profiles.map(p =>
    `<option value="${esc(p.voice_id)}" ${p.voice_id === pinnedVoiceId ? 'selected' : ''}>${esc(p.display_name)} [${esc(p.version_tag || 'Clone')} · ${esc(p.accent)}]</option>`
  ).join('');
  updatePinnedVoiceUI();
}

function updatePinnedVoiceUI() {
  const profiles = (DATA && DATA.voice_studio && DATA.voice_studio.clone_profiles) || [];
  const p = profiles.find(x => x.voice_id === pinnedVoiceId) || profiles[0];
  const railLbl = document.getElementById('lblRailPinnedVoice');
  if (railLbl) railLbl.textContent = `Giọng: ${p ? p.voice_id : pinnedVoiceId}`;
  if (!p) return;

  const metaEl = document.getElementById('globalVoicePinMeta');
  const specEl = document.getElementById('globalVoicePinSpec');
  const audEl = document.getElementById('globalVoicePinAudio');
  if (metaEl) metaEl.textContent = `${p.display_name} (${p.version_tag || 'Clone'} · ${p.accent})`;
  if (specEl) specEl.textContent = `${(p.sample_rate || 48000) / 1000} kHz · SNR ${p.snr_db} dB · ${p.prompt_duration_sec}s`;
  if (audEl) {
    if (p.prompt_audio_url) {
      audEl.src = p.prompt_audio_url;
      audEl.style.display = 'block';
    } else {
      audEl.removeAttribute('src');
      audEl.style.display = 'none';
    }
  }
}

function setPinnedVoice(voiceId, notify = true) {
  if (!voiceId) return;
  pinnedVoiceId = voiceId;
  try {
    if (window.localStorage) window.localStorage.setItem('gv_pinned_voice', voiceId);
  } catch (_) {}

  ['globalVoicePinSel', 'synCloneVoice', 'vpVoiceSel', 'abRunVoiceSel', 'ppLocalVoiceSel'].forEach(id => {
    const el = document.getElementById(id);
    if (el && [...el.options].some(o => o.value === voiceId)) el.value = voiceId;
  });
  updatePinnedVoiceUI();
  syncSynVoiceSamplePreview();
  renderVoicesTab();
  if (currentProjectDetail) renderProjectInspectorDOM();
  if (notify) showToast(`Đã ghim giọng chuẩn: ${voiceId}`);
}

function auditionPinnedVoice() {
  pickCloneVoiceForSynth(pinnedVoiceId);
}

function applyPinnedVoiceToCurrentProject() {
  switchMainTab('vidgen', 'projects');
  setTimeout(() => usePinnedVoiceInProjectForm(), 60);
}

function renderVoicesTab() {
  const V = DATA.voice_studio;
  document.getElementById('lblCloneCount').textContent = V.clone_count || 0;

  const accents = [['all', 'Mọi vùng'], ['Bắc', 'Miền Bắc'], ['Nam', 'Miền Nam'], ['Trung', 'Miền Trung']];
  const accWrap = document.getElementById('voiceAccentChips');
  if (accWrap) {
    accWrap.innerHTML = accents.map(([k, lbl]) =>
      `<button type="button" class="chip ${activeVoiceAccent === k ? 'active' : ''}" onclick="activeVoiceAccent='${k}';renderVoicesTab()">${esc(lbl)}</button>`
    ).join('');
  }

  const vers = [['all', 'Mọi bản'], ['2.0', 'Bản 2.0'], ['1.0', 'Bản 1.0'], ['Beta', 'Bản Beta'], ['Clone 48kHz', 'Clone 48kHz']];
  const verWrap = document.getElementById('voiceVerChips');
  if (verWrap) {
    verWrap.innerHTML = vers.map(([k, lbl]) =>
      `<button type="button" class="chip ${activeVoiceVer === k ? 'active' : ''}" onclick="activeVoiceVer='${k}';renderVoicesTab()">${esc(lbl)}</button>`
    ).join('');
  }

  const kw = (document.getElementById('voiceSearch').value || '').trim().toLowerCase();
  const profiles = (V.clone_profiles || []).filter(p => {
    if (activeVoiceAccent !== 'all' && !(p.accent || '').toLowerCase().includes(activeVoiceAccent.toLowerCase())) return false;
    if (activeVoiceVer !== 'all' && (p.version_tag || 'Clone 48kHz') !== activeVoiceVer) return false;
    if (!kw) return true;
    return p.voice_id.toLowerCase().includes(kw) ||
           p.display_name.toLowerCase().includes(kw) ||
           p.accent.toLowerCase().includes(kw) ||
           (p.prompt_text || '').toLowerCase().includes(kw);
  });

  document.getElementById('cloneVoicesGrid').innerHTML = profiles.map(p => {
    const isPinned = p.voice_id === pinnedVoiceId;
    return `
      <div class="voice-ledger-row" style="${isPinned ? 'background:var(--color-signal-tint)' : ''}">
        <div style="min-width:0">
          <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">
            <strong>${esc(p.display_name)}</strong>
            <span class="badge badge-voice">${esc(p.version_tag || '48kHz')}</span>
            <span class="badge">${esc(p.accent)}</span>
            ${p.clone_grade ? `<span class="badge badge-ok">Hạng ${esc(p.clone_grade)}</span>` : ''}
          </div>
          <div class="mono tabular" style="color:var(--color-ink-muted);margin-top:2px">
            ${esc(p.voice_id)} · ${(p.sample_rate || 48000) / 1000} kHz · SNR ${p.snr_db} dB · ${p.prompt_duration_sec}s
          </div>
          ${p.prompt_text ? `<div style="font-size:var(--text-xs);color:var(--color-ink-secondary);margin-top:5px">“${esc(p.prompt_text.slice(0, 140))}${p.prompt_text.length > 140 ? '…' : ''}”</div>` : ''}
        </div>

        <div style="min-width:0">
          ${p.prompt_audio_url ? `<audio controls preload="none" src="${esc(p.prompt_audio_url)}" aria-label="Nghe mẫu ${esc(p.display_name)}"></audio>` : ''}
          <div style="display:flex;gap:12px;font-size:var(--text-xs);margin-top:4px;flex-wrap:wrap">
            ${p.reference_audio_url ? `<a href="${esc(p.reference_audio_url)}" target="_blank">Mẫu Timbre (${p.reference_duration_sec}s) ${EXT_SVG}</a>` : ''}
            ${p.official_demo_url ? `<a href="${esc(p.official_demo_url)}" target="_blank" rel="noopener">Mẫu gốc chính thức ${EXT_SVG}</a>` : ''}
          </div>
        </div>

        <div class="num-col">
          <div style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
            <button type="button" class="btn btn-sm ${isPinned ? 'btn-signal' : ''}" onclick="setPinnedVoice('${esc(p.voice_id)}')">${isPinned ? 'Đang ghim' : 'Ghim chọn'}</button>
            <button type="button" class="btn btn-sm btn-primary" onclick="pickCloneVoiceForSynth('${esc(p.voice_id)}')">Đọc thử</button>
          </div>
        </div>
      </div>
    `;
  }).join('') || `<p style="margin:0;color:var(--color-ink-muted)">Không có giọng khớp bộ lọc hiện tại.</p>`;

  document.getElementById('cloudVoicesGrid').innerHTML = (V.tts_catalog || []).map(cat => `
    <div class="sheet-box sheet-pad">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px;flex-wrap:wrap">
        <strong style="font-size:var(--text-sm)">${esc(cat.title)}</strong>
        <span class="badge ${cat.requires_key ? '' : 'badge-ok'}">${cat.requires_key ? esc(cat.requires_key) : '0đ Local/Free'}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${cat.voices.map(v => `
          <div style="padding-top:8px;border-top:1px solid var(--color-hairline)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
              <strong style="font-size:var(--text-xs)">${esc(v.id)} <span class="mono" style="font-weight:400;color:var(--color-ink-muted)">(${esc(v.full_id)})</span></strong>
              <div style="display:inline-flex;gap:4px">
                <button type="button" class="btn btn-sm btn-primary" onclick="pickCloudVoiceForSynth('${esc(cat.provider)}','${esc(v.id)}')">Đọc thử</button>
                <button type="button" class="btn btn-sm" onclick="copyText('${esc(cat.provider)}:${esc(v.id)}', 'Đã chép mã giọng')">Copy ID</button>
              </div>
            </div>
            <div style="font-size:var(--text-xs);color:var(--color-ink-secondary);margin-top:2px">${esc(v.desc)}</div>
            ${v.sample_url
              ? `<audio class="audio-compact" controls preload="none" src="${esc(v.sample_url)}" style="margin-top:6px"></audio>`
              : `<div style="font-size:var(--text-xs);color:var(--color-ink-muted);margin-top:4px">${esc(v.sample_note)}</div>`}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

document.getElementById('voiceSearch').addEventListener('input', renderVoicesTab);

function renderVoiceAbTab() {
  const suites = DATA.voice_studio.ab_suites || [];
  const wrap = document.getElementById('voiceAbContainer');
  if (!suites.length) {
    wrap.innerHTML = `<div class="sheet-box sheet-pad">Chưa có dữ liệu bảng đấu A/B trong <code>D:\\AI\\VoiceStudio\\outputs</code>. Bạn có thể chọn một giọng ở trên và bấm <strong>Chạy bài thi đối chiếu A/B</strong>.</div>`;
    return;
  }
  wrap.innerHTML = suites.map(st => `
    <div class="sheet-box" style="margin-bottom:var(--space-5)">
      <div style="padding-bottom:12px;margin-bottom:8px;border-bottom:1px solid var(--color-hairline);display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:var(--text-lg)">${esc(st.title)}</h2>
          <p style="margin:3px 0 0;font-size:var(--text-xs);color:var(--color-ink-secondary)">${esc(st.subtitle)}</p>
        </div>
        ${st.standalone_html_url ? `<a class="btn btn-sm" href="${esc(st.standalone_html_url)}" target="_blank">Mở báo cáo độc lập ${EXT_SVG}</a>` : ''}
      </div>
      <div class="table-scroll">
        <table class="ruled-table">
          <thead>
            <tr>
              <th style="width:180px">Giọng &amp; Engine</th>
              <th>Bài kiểm tra &amp; Lời đọc</th>
              <th style="width:240px">Bản thu 48 kHz</th>
              <th class="num-col" style="width:125px">Điểm / CER</th>
            </tr>
          </thead>
          <tbody>
            ${st.items.map(r => `
              <tr>
                <td>
                  <strong>${esc(r.voice_id)}</strong>
                  <div class="mono" style="color:var(--color-voice)">${esc(r.engine)}</div>
                  ${r.official_url ? `<a href="${esc(r.official_url)}" target="_blank" rel="noopener" style="font-size:var(--text-xs)">Mẫu gốc (${esc(r.voice_code)}) ${EXT_SVG}</a>` : ''}
                </td>
                <td>
                  <div style="font-weight:600;font-size:var(--text-xs)">${esc(r.label)}</div>
                  <div style="font-size:var(--text-xs);color:var(--color-ink-secondary);margin-top:2px">“${esc(r.script.slice(0, 140))}${r.script.length > 140 ? '…' : ''}”</div>
                </td>
                <td>
                  ${r.audio_url ? `<audio class="audio-compact" controls preload="none" src="${esc(r.audio_url)}"></audio>` : ''}
                </td>
                <td class="num-col mono">
                  <div><strong>${Number(r.mean_score).toFixed(1)}</strong>/100</div>
                  <div style="color:var(--color-ink-muted)">CER ${Number(r.mean_cer).toFixed(3)} · ${Number(r.duration_sec).toFixed(1)}s</div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `).join('');
}

function populateVoiceWorkbench() {
  const V = DATA.voice_studio || {};
  const profiles = V.clone_profiles || [];
  const opts = profiles.map(p => `<option value="${esc(p.voice_id)}" ${p.voice_id === pinnedVoiceId ? 'selected' : ''}>${esc(p.display_name)} [${esc(p.version_tag || 'Clone')} · ${esc(p.accent)}]</option>`).join('');
  ['synCloneVoice', 'vpVoiceSel', 'abRunVoiceSel'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = opts;
  });

  const loraOpts = `<option value="">-- Không dùng LoRA ngoài --</option>` +
    (V.loras || []).map(l => `<option value="${esc(l.path)}">${esc(l.name)}</option>`).join('');
  ['synCloneLora', 'loraWarmStartSel'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = loraOpts;
  });

  const projs = DATA.vidgen.projects || [];
  const vpProj = document.getElementById('vpProjectSel');
  if (vpProj) {
    vpProj.innerHTML = projs.map(p =>
      `<option value="${esc(p.path)}">${esc(p.title)} (${esc(p.slug)})</option>`
    ).join('');
  }

  onChangeSynTtsProvider();
  toggleSynMode();
  renderRecentVoiceTakes();
}

function renderRecentVoiceTakes() {
  const box = document.getElementById('voiceRecentTakesBox');
  if (!box) return;
  const takes = (DATA.voice_studio && DATA.voice_studio.recent_takes) || [];
  if (!takes.length) {
    box.innerHTML = `<div style="font-size:var(--text-xs);color:var(--color-ink-muted)">Chưa có bản thu mới trong <code>D:\\AI\\VoiceStudio\\outputs</code>.</div>`;
    return;
  }
  box.innerHTML = takes.map(t => `
    <div class="proof-voice-row">
      <div class="spec-row" style="padding:0">
        <strong class="mono" style="color:var(--color-ink);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</strong>
        <span class="spec-leader" aria-hidden="true"></span>
        <span class="spec-val">${t.size_mb} MB · ${esc(t.mtime)}</span>
      </div>
      ${t.audio_url ? `<audio class="audio-compact" controls preload="none" src="${esc(t.audio_url)}"></audio>` : ''}
      <div style="display:flex;gap:8px;font-size:var(--text-xs);flex-wrap:wrap">
        ${t.review_html_url ? `<a href="${esc(t.review_html_url)}" target="_blank">Trang duyệt câu ${EXT_SVG}</a>` : ''}
        ${t.srt_url ? `<a href="${esc(t.srt_url)}" download>Tải .SRT</a>` : ''}
      </div>
    </div>
  `).join('');
}

function onChangeSynTtsProvider(preferredVoice = null) {
  const provEl = document.getElementById('synTtsProvider');
  const voiceEl = document.getElementById('synEdgeVoice');
  if (!provEl || !voiceEl) return;
  const prov = provEl.value;
  const cat = (DATA.voice_studio.tts_catalog || []).find(c => c.provider === prov);
  const voices = (cat && cat.voices) || [];
  voiceEl.innerHTML = voices.map(v => `<option value="${esc(v.id)}">${esc(v.id)} — ${esc(v.desc)}</option>`).join('');
  if (preferredVoice && [...voiceEl.options].some(o => o.value === preferredVoice)) {
    voiceEl.value = preferredVoice;
  }
  syncSynVoiceSamplePreview();
}

function syncSynVoiceSamplePreview() {
  const box = document.getElementById('synSelectedSampleBox');
  if (!box || !DATA) return;
  const mode = document.getElementById('synMode').value;
  if (mode === 'clone') {
    const vid = document.getElementById('synCloneVoice').value;
    const p = (DATA.voice_studio.clone_profiles || []).find(x => x.voice_id === vid);
    if (p && p.prompt_audio_url) {
      box.innerHTML = `
        <div class="pp-subbox" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 12px">
          <span style="font-size:var(--text-xs)"><strong>Mẫu gốc đang chọn (${esc(p.display_name)} · ${esc(p.version_tag || '48kHz')}):</strong></span>
          <audio class="audio-compact" controls preload="none" src="${esc(p.prompt_audio_url)}" style="max-width:280px"></audio>
        </div>
      `;
      return;
    }
  }
  box.innerHTML = '';
}

function toggleSynMode() {
  const mode = document.getElementById('synMode').value;
  const isTts = mode === 'tts';
  const isZero = mode === 'zero_shot';
  document.getElementById('synEdgeOpts').style.display = isTts ? 'grid' : 'none';
  document.getElementById('synZeroShotBox').style.display = isZero ? 'block' : 'none';
  document.getElementById('synCloneOpts').style.display = isTts ? 'none' : 'grid';
  document.getElementById('synCloneFlagsRow').style.display = isTts ? 'none' : 'flex';
  const profWrap = document.getElementById('synCloneProfileWrap');
  if (profWrap) profWrap.style.display = mode === 'clone' ? 'flex' : 'none';
  syncSynVoiceSamplePreview();
}

function pickCloneVoiceForSynth(voiceId) {
  setPinnedVoice(voiceId, false);
  switchMainTab('voice', 'synth');
  document.getElementById('synMode').value = 'clone';
  document.getElementById('synCloneVoice').value = voiceId;
  toggleSynMode();
  showToast(`Đã nạp giọng Clone '${voiceId}' vào Bàn thu`);
}

function pickCloudVoiceForSynth(provider, voiceId) {
  switchMainTab('voice', 'synth');
  document.getElementById('synMode').value = 'tts';
  document.getElementById('synTtsProvider').value = provider;
  onChangeSynTtsProvider(voiceId);
  toggleSynMode();
  showToast(`Đã nạp giọng ${provider}:${voiceId} vào Bàn thu`);
}

function fillSampleScript(kind) {
  const samples = {
    pure: 'Cơm vừa chín là... cạch! Nồi cơm điện tự nhảy sang nút ủ, chẳng cần ai bấm cũng không hẹn giờ. Vậy làm sao nó biết hạt gạo đã cạn sạch nước? Bí mật nằm ở một đĩa từ nhạy nhiệt dưới đáy nồi!',
    math: 'Trong chương trình Vật lý THPT, ở nhiệt độ 20°C, âm thanh truyền trong không khí với vận tốc khoảng 343 m/s. Còn với phương trình bậc hai, chỉ cần xét biểu thức <math>b² - 4ac</math> lớn hơn 0 là biết ngay có hai nghiệm phân biệt.',
    bilingual: 'Khi học phần ngữ pháp <en>Present Perfect</en> trong sách Tiếng Anh lớp 9, nhiều bạn hay nhầm lẫn giữa <en>since</en> và <en>for</en>. Hãy nhớ mẹo cực dễ này để không mất điểm bài thi nhé!',
  };
  document.getElementById('synText').value = samples[kind] || samples.pure;
}

function runVoiceSpeak() {
  const mode = document.getElementById('synMode').value;
  const text = document.getElementById('synText').value.trim();
  if (!text) {
    showToast('Hãy nhập văn bản cần đọc thử');
    return;
  }
  const outBox = document.getElementById('synOutputBox');
  outBox.style.display = 'block';
  outBox.innerHTML = `<span style="color:var(--color-ink-secondary);font-size:var(--text-xs)">Đang tổng hợp giọng đọc... tiến trình trực tiếp hiển thị ở thanh Nhật ký bên dưới.</span>`;

  const onDone = async (job) => {
    const audioArt = (job.artifacts || []).find(a => a.kind === 'audio');
    if (audioArt) {
      outBox.innerHTML = `
        <div style="font-weight:600;color:var(--color-ok);font-size:var(--text-xs);margin-bottom:6px">Đã tạo xong bản thu: ${esc(audioArt.name)}</div>
        <audio class="audio-compact" controls autoplay src="${esc(audioArt.url)}"></audio>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
          <a class="btn btn-sm" href="${esc(audioArt.url)}" download>Tải bản thu</a>
          ${(job.artifacts || []).filter(a => a.kind === 'html').map(h => `<a class="btn btn-sm" href="${esc(h.url)}" target="_blank">Trang duyệt từng câu ${EXT_SVG}</a>`).join('')}
        </div>
      `;
      await loadBootstrap(false);
    } else if (job.status === 'failed') {
      outBox.innerHTML = `<span style="color:var(--color-danger);font-size:var(--text-xs)">Lỗi khi chạy tổng hợp giọng. Xem chi tiết ở thanh Nhật ký bên dưới.</span>`;
    }
  };

  if (mode === 'tts') {
    const provider = document.getElementById('synTtsProvider').value;
    runJob('vidgen_tts_preview', {
      provider,
      text,
      voice: document.getElementById('synEdgeVoice').value,
      rate: document.getElementById('synEdgeRate').value,
      style: document.getElementById('synTtsStyle').value.trim(),
    }, onDone);
  } else {
    const voice_file = mode === 'zero_shot' ? document.getElementById('synZeroShotPath').value.trim() : '';
    if (mode === 'zero_shot' && !voice_file) {
      showToast('Hãy chọn hoặc tải lên file mẫu Audio/Video cho chế độ 0-shot');
      return;
    }
    runJob('voice_studio_speak', {
      text,
      voice: document.getElementById('synCloneVoice').value,
      voice_file,
      engine: document.getElementById('synCloneEngine').value,
      preset: document.getElementById('synClonePreset').value,
      tempo: Number(document.getElementById('synCloneTempo').value),
      candidates: Number(document.getElementById('synCloneCand').value),
      steps: Number(document.getElementById('synCloneSteps').value),
      bilingual: document.getElementById('synCloneBilingual').value,
      lora: document.getElementById('synCloneLora').value,
      no_asr: !document.getElementById('synEnableAsr').checked,
      no_master: !document.getElementById('synEnableMaster').checked,
    }, onDone);
  }
}

function runVoiceEnroll() {
  const media = document.getElementById('enrollMediaPath').value.trim();
  const name = document.getElementById('enrollName').value.trim();
  const id = (document.getElementById('enrollId') && document.getElementById('enrollId').value || '').trim();
  const accent = document.getElementById('enrollAccent').value;
  const separate = document.getElementById('enrollSeparate').value;
  const transcript = (document.getElementById('enrollTranscript') && document.getElementById('enrollTranscript').value || '').trim();
  if (!media) {
    showToast('Hãy chọn hoặc nhập đường dẫn file audio/video mẫu');
    return;
  }
  runJob('voice_studio_enroll', { media, name, id, accent, separate, transcript }, () => loadBootstrap(false));
}

function runVoiceForProject() {
  const project = document.getElementById('vpProjectSel').value;
  const voice = document.getElementById('vpVoiceSel').value;
  const engine = document.getElementById('vpEngineSel').value;
  const preset = document.getElementById('vpPresetSel').value;
  const tempo = Number(document.getElementById('vpTempoSel').value || 1.0);
  runJob('voice_studio_project', { project, voice, engine, preset, tempo }, () => loadBootstrap(false));
}

function runVoiceLoraPrep() {
  const inputs = document.getElementById('loraInputsPath').value.trim();
  const name = document.getElementById('loraSpeakerName').value.trim();
  const separate = document.getElementById('loraSeparateSel').value;
  const warm_start_lora = document.getElementById('loraWarmStartSel').value;
  const allow_short_debug = document.getElementById('loraShortDebug').checked;
  if (!inputs || !name) {
    showToast('Hãy nhập đường dẫn thu âm và tên gói LoRA');
    return;
  }
  runJob('voice_studio_lora_prep', { inputs, name, separate, warm_start_lora, allow_short_debug });
}

function runVoiceAbSuite() {
  const voice = document.getElementById('abRunVoiceSel').value;
  const candidates = Number(document.getElementById('abRunCandSel').value || 2);
  runJob('voice_studio_ab', { voice, candidates }, () => loadBootstrap(false));
}

/* ========================================================================
 * VIEW 3: EDIT STUDIO, URL FETCH, KATANA CLONE, MONTAGE & COMPARE A/B
 * ======================================================================== */
function populateEditWorkbench() {
  const E = DATA.edit_studio;
  const vids = E.source_videos || [];
  const vidOpts = `<option value="">-- Chọn một file MP4 trên máy --</option>` +
    vids.map(v => `<option value="${esc(v.path)}" data-url="${esc(v.url || '')}">${esc(v.label)}</option>`).join('');

  ['editVideoPick', 'katRefSel', 'katClipPick', 'monClipPick', 'cmpLeftSel', 'cmpRightSel'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = vidOpts;
  });

  const profOpts = (E.profiles || []).map(p => `<option value="${esc(p.id)}">${esc(p.id)} — ${esc(p.title)}</option>`).join('');
  document.getElementById('editProfileSel').innerHTML = profOpts;
  const katProf = document.getElementById('katProfileSel');
  if (katProf) {
    katProf.innerHTML = profOpts;
    if ([...katProf.options].some(o => o.value === 'katana-velocity')) katProf.value = 'katana-velocity';
  }

  const lSel = document.getElementById('editLutSel');
  lSel.innerHTML = `<option value="">Theo mặc định của Profile</option><option value="none">none — Giữ màu gốc</option>` +
    (E.luts || []).map(l => `<option value="${esc(l.id)}">${esc(l.id)}.cube — ${esc(l.title)}</option>`).join('');

  const cSel = document.getElementById('editCapStyleSel');
  cSel.innerHTML = (E.caption_styles || []).map(c => `<option value="${esc(c.id)}">${esc(c.id)} — ${esc(c.title)}</option>`).join('');

  const musList = E.music || [];
  const editMus = document.getElementById('editMusicSel');
  if (editMus) {
    editMus.innerHTML = `<option value="">Không chèn nhạc nền</option>` +
      musList.map(m => `<option value="assets/music/${esc(m.name)}">${esc(m.name)} (${m.size_mb} MB)</option>`).join('');
  }
  const monMus = document.getElementById('monMusicSel');
  if (monMus) {
    monMus.innerHTML = musList.map(m => `<option value="assets/music/${esc(m.name)}">${esc(m.name)} (${m.size_mb} MB)</option>`).join('') || `<option value="">(Chưa có file nhạc trong assets/music)</option>`;
  }

  if (vids.length && !document.getElementById('editVideoPath').value) {
    const first = vids[0];
    document.getElementById('editVideoPick').value = first.path;
    document.getElementById('editVideoPath').value = first.path;
    if (document.getElementById('katRefPath') && !document.getElementById('katRefPath').value) {
      document.getElementById('katRefPath').value = first.path;
    }
    if (vids.length >= 2) {
      document.getElementById('cmpLeftSel').value = vids[0].path;
      document.getElementById('cmpRightSel').value = vids[1].path;
    }
  }
  onChangeEditProfile();
}

function appendSelectedVideoToField(inputId, selectId) {
  const sel = document.getElementById(selectId);
  const inp = document.getElementById(inputId);
  if (!sel || !inp || !sel.value) return;
  const cur = inp.value.split(';').map(x => x.trim()).filter(Boolean);
  if (!cur.includes(sel.value)) cur.push(sel.value);
  inp.value = cur.join('; ');
}

function runEditFetch() {
  const url = document.getElementById('fetchUrlInput').value.trim();
  const start = document.getElementById('fetchStartInput').value.trim();
  const duration = document.getElementById('fetchDurInput').value.trim();
  if (!url) {
    showToast('Hãy dán URL video cần tải về máy');
    return;
  }
  runJob('edit_fetch', { url, start, duration }, async (rec) => {
    await loadBootstrap(false);
    const vidArt = (rec.artifacts || []).find(a => a.kind === 'video');
    if (vidArt) {
      const rel = decodeURIComponent(vidArt.url.replace(/^\/files\/repo\//, ''));
      document.getElementById('editVideoPath').value = rel;
      loadStage({
        badge: 'FETCHED CLIP',
        title: vidArt.name,
        desc: rel,
        mp4_url: vidArt.url,
        mp4_rel_path: rel,
        autoplay: true,
        revealStage: true,
      });
    }
  });
}

function onPickEditVideo(pathVal) {
  if (!pathVal) return;
  document.getElementById('editVideoPath').value = pathVal;
  const found = (DATA.edit_studio.source_videos || []).find(v => v.path === pathVal);
  if (found && found.url) {
    loadStage({
      badge: 'EDIT SOURCE',
      title: pathVal.split('/').pop(),
      desc: pathVal,
      mp4_url: found.url,
      mp4_rel_path: pathVal,
      autoplay: false,
    });
    updateEditPreviewFilter();
  }
}

function sendVideoToEdit(relPath, mediaUrl) {
  switchMainTab('edit', 'workbench');
  document.getElementById('editVideoPath').value = relPath;
  if (mediaUrl) {
    loadStage({
      badge: 'EDIT SOURCE',
      title: relPath.split('/').pop(),
      desc: relPath,
      mp4_url: mediaUrl,
      mp4_rel_path: relPath,
      autoplay: false,
    });
  }
  showToast('Đã nạp video vào Bàn Hậu Kỳ');
}

function onChangeEditProfile() {
  const pid = document.getElementById('editProfileSel').value;
  const p = (DATA.edit_studio.profiles || []).find(x => x.id === pid);
  if (!p) return;
  document.getElementById('editCapStyleSel').value = p.caption_style || 'tiktok-pop';
  const pack = p.sfx_pack || {};
  document.getElementById('editProfileSummary').innerHTML = `
    Chuẩn âm lượng <strong class="tabular">${p.target_lufs} LUFS</strong> · LUT mặc định <code>${esc(p.lut)}</code> ·
    Zoom cắt <strong class="tabular">${p.punch_zoom}x</strong> · Chuyển cảnh <code>${esc(p.default_transition)}</code> ·
    Bộ SFX tự động: Hook <code>${esc(pack.hook)}</code>, Chuyển cảnh <code>${esc(pack.transition)}</code>, Chốt đáp án <code>${esc(pack.reveal)}</code>.
  `;
  updateEditPreviewFilter();
}

function updateEditPreviewFilter() {
  const lutVal = document.getElementById('editLutSel').value;
  const pid = document.getElementById('editProfileSel').value;
  const prof = (DATA.edit_studio.profiles || []).find(x => x.id === pid);
  const effectiveLut = lutVal === '' ? (prof ? prof.lut : '') : lutVal;
  const lutObj = (DATA.edit_studio.luts || []).find(l => l.id === effectiveLut);
  const cssFilter = (lutObj && lutVal !== 'none') ? lutObj.css_filter : 'none';
  document.getElementById('stageLutSim').value = cssFilter;
  applyStageLutFilter(cssFilter);
}

function runEditAction(action, exportFmt = 'capcut') {
  const video = document.getElementById('editVideoPath').value.trim();
  if (!video) {
    showToast('Hãy chọn hoặc kéo thả file video nguồn trước');
    return;
  }
  runJob(action, {
    video,
    profile: document.getElementById('editProfileSel').value,
    aspect: document.getElementById('editAspectSel').value,
    reframe: document.getElementById('editReframeSel').value,
    music: document.getElementById('editMusicSel').value,
    lut: document.getElementById('editLutSel').value,
    caption_style: document.getElementById('editCapStyleSel').value,
    hook_behind: document.getElementById('editHookBehind').value.trim(),
    script: document.getElementById('editScriptRef').value.trim(),
    name: document.getElementById('editDraftName').value.trim(),
    auto_sub: document.getElementById('editAutoSub').checked,
    no_cut_silence: !document.getElementById('editCutSilence').checked,
    no_sfx: !document.getElementById('editAutoSfx').checked,
    progress_bar: document.getElementById('editProgressBar').checked,
    preview: document.getElementById('editPreviewFast').checked,
    format: exportFmt,
    install_capcut: true,
  }, async (rec) => {
    const vidArt = (rec.artifacts || []).find(a => a.kind === 'video');
    if (vidArt) {
      await loadBootstrap(false);
      loadStage({
        badge: 'EDIT RENDER',
        title: vidArt.name,
        desc: vidArt.path,
        mp4_url: vidArt.url,
        vtt_url: vidArt.vtt_url || '',
        autoplay: true,
        revealStage: true,
      });
    }
  });
}

function runKatanaClone() {
  const reference = document.getElementById('katRefPath').value.trim();
  const clips = document.getElementById('katClipsInput').value.trim() || (document.getElementById('katClipPick') && document.getElementById('katClipPick').value) || '';
  const profile = document.getElementById('katProfileSel').value;
  const duration = document.getElementById('katMaxDur').value.trim();
  if (!reference || !clips) {
    showToast('Hãy chọn video mẫu Reference và ít nhất 1 clip nguồn');
    return;
  }
  runJob('edit_katana', { reference, clips, profile, duration }, async (rec) => {
    await loadBootstrap(false);
    const vidArt = (rec.artifacts || []).find(a => a.kind === 'video');
    if (vidArt) {
      loadStage({ badge: 'KATANA CLONE', title: vidArt.name, desc: vidArt.path, mp4_url: vidArt.url, autoplay: true, revealStage: true });
    }
  });
}

function runBeatMontage() {
  const clips = document.getElementById('monClipsInput').value.trim() || (document.getElementById('monClipPick') && document.getElementById('monClipPick').value) || '';
  const music = document.getElementById('monMusicSel').value;
  const duration = Number(document.getElementById('monDurInput').value || 12);
  if (!clips || !music) {
    showToast('Hãy chọn ít nhất 1 clip và 1 bài nhạc nền');
    return;
  }
  runJob('edit_montage', { clips, music, duration }, async (rec) => {
    await loadBootstrap(false);
    const vidArt = (rec.artifacts || []).find(a => a.kind === 'video');
    if (vidArt) {
      loadStage({ badge: 'BEAT MONTAGE', title: vidArt.name, desc: vidArt.path, mp4_url: vidArt.url, autoplay: true, revealStage: true });
    }
  });
}

function runCompareAb() {
  const left = document.getElementById('cmpLeftSel').value;
  const right = document.getElementById('cmpRightSel').value;
  const left_label = document.getElementById('cmpLeftLbl').value.trim() || 'BẢN GỐC';
  const right_label = document.getElementById('cmpRightLbl').value.trim() || 'BẢN EDIT AI';
  const audio = document.getElementById('cmpAudioSide').value;
  if (!left || !right) {
    showToast('Hãy chọn đủ Video A và Video B để ghép đối chiếu');
    return;
  }
  runJob('edit_compare', { left, right, left_label, right_label, audio }, async (rec) => {
    await loadBootstrap(false);
    const vidArt = (rec.artifacts || []).find(a => a.kind === 'video');
    if (vidArt) {
      loadStage({ badge: 'COMPARE A/B', title: vidArt.name, desc: vidArt.path, mp4_url: vidArt.url, autoplay: true, revealStage: true });
    }
  });
}

function runBrollIndex() {
  const folder = document.getElementById('brollFolderInput').value.trim();
  if (!folder) {
    showToast('Hãy nhập đường dẫn thư mục chứa B-Roll');
    return;
  }
  runJob('edit_broll_index', { folder });
}

async function openLiveTimelineForSelected() {
  const video = document.getElementById('editVideoPath').value.trim();
  const profile = document.getElementById('editProfileSel').value;
  showToast('Đang khởi động Bàn Dựng Live Timeline (:8765)...');
  const res = await fetch('/api/services/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service: 'edit_timeline', params: { video, profile } }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không mở được Live Timeline');
    return;
  }
  updatePortDots({ voice_gradio: DATA.doctor.ports.voice_gradio, edit_timeline: { online: j.online } });
  window.open(j.url, '_blank');
}

function renderSfxBoard() {
  const E = DATA.edit_studio;
  const cats = [['all', `Tất cả (${E.sfx_count})`], ...Object.entries(E.sfx_categories || {})];
  document.getElementById('sfxCatChips').innerHTML = cats.map(([k, desc]) => `
    <button type="button" class="chip ${activeSfxCat === k ? 'active' : ''}" title="${esc(desc)}" onclick="activeSfxCat='${esc(k)}';renderSfxBoard()">
      ${k === 'all' ? esc(desc) : esc(k)}
    </button>
  `).join('');

  const kw = (document.getElementById('sfxSearch').value || '').trim().toLowerCase();
  const list = (E.sfx || []).filter(s => {
    if (activeSfxCat !== 'all' && s.category !== activeSfxCat) return false;
    if (!kw) return true;
    return s.id.toLowerCase().includes(kw) || s.category.toLowerCase().includes(kw) ||
           s.desc.toLowerCase().includes(kw) || (s.tags || []).some(t => t.toLowerCase().includes(kw));
  });

  document.getElementById('sfxGrid').innerHTML = list.map(s => `
    <tr>
      <td>
        <button type="button" class="btn btn-sm btn-primary" onclick="playSfxUrl('${esc(s.url)}', ${s.gain}, 'SFX: ${esc(s.id)}')">${PLAY_SVG} Nghe</button>
      </td>
      <td>
        <strong class="mono">${esc(s.id)}</strong>
        <div style="margin-top:3px"><span class="badge">${esc(s.category)}</span></div>
      </td>
      <td>
        <div>${esc(s.desc)}</div>
        <div style="margin-top:4px;font-size:var(--text-xs);color:var(--color-ink-muted)">${(s.tags || []).map(t => `#${esc(t)}`).join(' · ')}</div>
      </td>
      <td class="num-col mono" style="color:var(--color-ink-secondary)">
        ${s.duration.toFixed(2)}s · ${s.gain}
      </td>
      <td class="num-col">
        <button type="button" class="btn btn-sm" onclick="copyText(JSON.stringify({sfx:'${esc(s.id)}',volume:${s.gain}}), 'Đã chép JSON SFX Cue')">Copy</button>
      </td>
    </tr>
  `).join('');
}

document.getElementById('sfxSearch').addEventListener('input', renderSfxBoard);

function playSfxUrl(url, gain = 0.4, label = '') {
  if (!url) return;
  stopActiveAudition();
  const a = new Audio(url);
  a.volume = Math.max(0.05, Math.min(1.0, (gain || 0.35) * 1.4));
  currentSfxAudio = a;
  bindAuditionMonitor(a, label || decodeURIComponent(url.split('/').pop() || 'SFX'));
  a.play().catch(() => {});
}

function renderEditLooksTab() {
  const E = DATA.edit_studio;
  document.getElementById('lutsGrid').innerHTML = (E.luts || []).map(l => `
    <div class="sheet-box sheet-pad" style="display:flex;flex-direction:column;gap:8px">
      <div style="height:36px;border-radius:var(--radius-sm);background:${l.swatch};border:1px solid var(--color-hairline)"></div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap">
        <strong>${esc(l.title)}</strong>
        <span class="mono" style="color:var(--color-ink-muted)">${esc(l.filename)}</span>
      </div>
      <p style="margin:0;font-size:var(--text-xs);color:var(--color-ink-secondary);flex:1">${esc(l.desc)}</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn btn-sm" onclick="document.getElementById('stageLutSim').value='${esc(l.css_filter)}';applyStageLutFilter('${esc(l.css_filter)}')">Thử trên màn 9:16</button>
        ${l.url ? `<a class="btn btn-sm" href="${esc(l.url)}" download>Tải .cube</a>` : ''}
      </div>
    </div>
  `).join('');

  document.getElementById('captionsGrid').innerHTML = (E.caption_styles || []).map(c => {
    let demoHtml = `<span class="cap-demo-${esc(c.id)}">${esc(c.sample)}</span>`;
    if (c.id === 'tiktok-pop') demoHtml = `<span class="cap-demo-tiktok-pop">TỪ KHOÁ <span>NẢY SÁNG</span></span>`;
    return `
      <div class="sheet-box sheet-pad" style="display:flex;flex-direction:column;gap:8px">
        <div class="cap-specimen">${demoHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px">
          <strong>${esc(c.title)}</strong>
          <code style="color:var(--color-ink-muted)">${esc(c.id)}</code>
        </div>
        <p style="margin:0;font-size:var(--text-xs);color:var(--color-ink-secondary)">${esc(c.desc)}</p>
      </div>
    `;
  }).join('');

  document.getElementById('profilesGrid').innerHTML = `
    <div class="table-scroll">
      <table class="ruled-table">
        <thead>
          <tr>
            <th style="width:185px">Profile</th>
            <th>Phong cách hậu kỳ</th>
            <th style="width:230px">Thông số mặc định</th>
            <th class="num-col" style="width:110px">Áp dụng</th>
          </tr>
        </thead>
        <tbody>
          ${(E.profiles || []).map(p => `
            <tr>
              <td class="mono"><strong>${esc(p.id)}</strong></td>
              <td>${esc(p.title)}</td>
              <td class="mono tabular" style="color:var(--color-ink-secondary)">
                ${p.target_lufs} LUFS · ${esc(p.lut)} · ${esc(p.caption_style)}
              </td>
              <td class="num-col">
                <button type="button" class="btn btn-sm" onclick="switchSubTab('edit','workbench');document.getElementById('editProfileSel').value='${esc(p.id)}';onChangeEditProfile()">Chọn</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  const moCards = [
    ...(E.music || []).map(m => `
      <div class="sheet-box sheet-pad">
        <div style="font-weight:600;font-size:var(--text-xs);margin-bottom:6px">Nhạc nền: <code>${esc(m.name)}</code> (${m.size_mb} MB)</div>
        <audio class="audio-compact" controls preload="none" src="${esc(m.url)}"></audio>
      </div>
    `),
    ...(E.overlays || []).map(o => `
      <div class="sheet-box sheet-pad" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div>
          <div style="font-weight:600;font-size:var(--text-xs)"><code>${esc(o.name)}</code></div>
          <div class="tabular" style="font-size:var(--text-xs);color:var(--color-ink-muted)">${esc(o.kind)} · ${o.size_mb} MB</div>
        </div>
        <a class="btn btn-sm" href="${esc(o.url)}" target="_blank">Xem ${EXT_SVG}</a>
      </div>
    `),
  ];
  document.getElementById('musicOverlaysGrid').innerHTML = moCards.join('');
}

/* ========================================================================
 * VIEW 4: AI SKILLS & PROMPT RECIPES
 * ======================================================================== */
function renderSkillsAndPrompts() {
  const recipes = [
    {
      scope: 'Gen Video · Bespoke',
      title: 'Tạo video mới tự đạo diễn từ ý tưởng / link báo',
      prompt: 'Tạo video dọc 9:16 giải thích vì sao bầu trời ban ngày màu xanh nhưng hoàng hôn lại đỏ cam, tự đạo diễn phong cách Bespoke phù hợp.',
    },
    {
      scope: 'Gen Video · Empire',
      title: 'Làm video giáo dục nối vào Toán / Vật lý phổ thông',
      prompt: 'Làm video cho kênh Empire từ hiện tượng nồi cơm điện tự nhảy nút sang kiến thức Vật lý THPT, kèm link nghe thử giọng trước khi render bản đầy đủ.',
    },
    {
      scope: 'Edit Video · Autopilot',
      title: 'Tự động hậu kỳ clip quay điện thoại từ A–Z',
      prompt: 'Edit cho tôi video D:\\clip-quay-tho.mp4',
    },
    {
      scope: 'Edit Video · Hook Cutout',
      title: 'Đặt chữ lớn sau lưng người nói & phụ đề phát sáng',
      prompt: 'Đặt chữ "SỰ THẬT GÂY SỐC" nằm sau lưng người nói ở 2.4 giây đầu và đổi sang kiểu phụ đề phát sáng neon-glow giúp tôi.',
    },
    {
      scope: 'CapCut Desktop v9.6',
      title: 'Đẩy trọn bộ cảnh + giọng + 73 SFX sang CapCut',
      prompt: 'Đẩy bản dựng này vào thẳng CapCut Desktop để tôi tinh chỉnh tay thêm 30 giây cuối.',
    },
    {
      scope: 'Dissect Video',
      title: 'Giải phẫu nhịp cắt, bảng màu & cấu trúc video mẫu',
      prompt: 'Giải phẫu nhịp dựng của video mẫu D:\\tiktok-ref.mp4 rồi làm một video mới cùng nhịp cắt cho chủ đề Hiệu ứng Dunning-Kruger.',
    },
  ];

  document.getElementById('promptRecipesGrid').innerHTML = `
    <div class="table-scroll">
      <table class="ruled-table">
        <thead>
          <tr>
            <th style="width:230px">Mục tiêu &amp; Phân hệ</th>
            <th>Câu lệnh tiếng Việt mẫu gửi cho AI Agent</th>
            <th class="num-col" style="width:100px">Sao chép</th>
          </tr>
        </thead>
        <tbody>
          ${recipes.map(r => `
            <tr>
              <td>
                <strong>${esc(r.title)}</strong>
                <div style="margin-top:4px"><span class="badge">${esc(r.scope)}</span></div>
              </td>
              <td style="color:var(--color-ink-secondary)">“${esc(r.prompt)}”</td>
              <td class="num-col">
                <button type="button" class="btn btn-sm" onclick="copyText(${JSON.stringify(r.prompt)}, 'Đã chép câu nhắc cho AI')">Copy</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('skillsGrid').innerHTML = `
    <div class="table-scroll">
      <table class="ruled-table">
        <thead>
          <tr>
            <th style="width:175px">Tên Skill</th>
            <th style="width:235px">Đường dẫn gốc</th>
            <th>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          ${(DATA.skills || []).map(sk => `
            <tr>
              <td class="mono"><strong>/${esc(sk.name)}</strong></td>
              <td class="mono" style="color:var(--color-ink-muted)">${esc(sk.path)}</td>
              <td style="color:var(--color-ink-secondary)">${esc(sk.description)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

/* ========================================================================
 * FILE UPLOAD & SUB-SERVICES & ASYNC JOB CONSOLE
 * ======================================================================== */
async function uploadMediaFile(file, targetInputId, previewInEdit = false) {
  if (!file) return;
  showToast(`Đang tải ${file.name} vào work/hub-uploads/...`);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (!j.ok) {
    showToast('Lỗi tải tệp: ' + (j.error || ''));
    return;
  }
  document.getElementById(targetInputId).value = j.path;
  if (previewInEdit && j.url) {
    loadStage({
      badge: 'UPLOADED CLIP',
      title: j.name,
      desc: j.path,
      mp4_url: j.url,
      mp4_rel_path: j.path,
      autoplay: false,
    });
  }
  showToast(`Đã nạp tệp ${j.name}`);
}

[
  ['voiceDropzone', 'enrollMediaPath', false],
  ['editDropzone', 'editVideoPath', true],
].forEach(([zoneId, inpId, prev]) => {
  const z = document.getElementById(zoneId);
  if (!z) return;
  z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('dragover'); });
  z.addEventListener('dragleave', () => z.classList.remove('dragover'));
  z.addEventListener('drop', e => {
    e.preventDefault();
    z.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadMediaFile(e.dataTransfer.files[0], inpId, prev);
    }
  });
});

async function launchSubService(service) {
  const msgMap = {
    voice_gradio: 'Đang mở ViVoice Studio…',
    voice_api: 'Đang bật TTS Server…',
    edit_timeline: 'Đang bật cổng Live Timeline (:8765)...',
  };
  showToast(msgMap[service] || 'Đang khởi động cổng phụ...');
  const res = await fetch('/api/services/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service, params: service === 'voice_gradio' && selectedProjectSlug ? { slug: selectedProjectSlug } : {} }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không khởi động được cổng phụ');
    return;
  }
  if (service === 'voice_gradio' && !j.online) {
    showToast(j.note || 'ViVoice chưa sẵn sàng. Hãy thử lại.');
    return;
  }
  window.open(j.url, '_blank');
  setTimeout(refreshDoctor, 1500);
}

document.getElementById('btnPortVoice').onclick = () => launchSubService('voice_gradio');
const btnApiEl = document.getElementById('btnPortVoiceApi');
if (btnApiEl) btnApiEl.onclick = () => launchSubService('voice_api');
document.getElementById('btnPortEdit').onclick = () => openLiveTimelineForSelected();

function toggleConsole(forceOpen = null) {
  const dock = document.getElementById('consoleDock');
  const willCollapse = forceOpen === null ? !dock.classList.contains('collapsed') : !forceOpen;
  dock.classList.toggle('collapsed', willCollapse);
  document.getElementById('consoleToggleHint').innerHTML = willCollapse ? `Mở rộng ${UP_SVG}` : `Thu gọn ${DOWN_SVG}`;
}

async function runJob(action, params, onComplete = null) {
  toggleConsole(true);
  document.getElementById('consoleLogs').textContent = 'Đang gửi lệnh tới máy chủ cục bộ...';
  const res = await fetch('/api/jobs/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, params }),
  });
  const j = await res.json();
  if (!j.ok) {
    document.getElementById('consoleLogs').textContent = 'LỖI: ' + (j.error || 'Không thể chạy lệnh');
    showToast(j.error || 'Lỗi khởi chạy');
    return;
  }
  activeJobId = j.job.id;
  renderConsoleJob(j.job);
  clearInterval(jobPollTimer);
  jobPollTimer = setInterval(async () => {
    const r = await fetch('/api/jobs?id=' + encodeURIComponent(activeJobId));
    const rec = await r.json();
    renderConsoleJob(rec);
    if (rec.status !== 'running') {
      clearInterval(jobPollTimer);
      showToast(rec.status === 'done' ? `Hoàn tất: ${rec.title}` : `Kết thúc (${rec.status})`);
      if (onComplete) onComplete(rec);
    }
  }, 800);
}

function renderConsoleJob(job) {
  const dot = document.getElementById('consoleDot');
  dot.className = 'status-dot ' + (job.status === 'running' ? 'running' : (job.status === 'done' ? 'online' : ''));
  document.getElementById('consoleTitle').textContent =
    `[${job.id}] ${job.title} — ${job.status.toUpperCase()} (${job.elapsed_sec}s)`;
  const cmdEl = document.getElementById('consoleCmdLine');
  cmdEl.textContent = '$ ' + job.command;
  cmdEl.dataset.raw = job.command;

  document.getElementById('btnCancelJob').style.display = job.status === 'running' ? 'inline-flex' : 'none';

  const pre = document.getElementById('consoleLogs');
  pre.textContent = (job.logs && job.logs.length) ? job.logs.join('\n') : '(Đang chạy...)';
  pre.scrollTop = pre.scrollHeight;

  const artBox = document.getElementById('consoleArtifacts');
  if (!job.artifacts || !job.artifacts.length) {
    artBox.innerHTML = `<div style="color:var(--color-rail-muted);font-size:var(--text-xs)">${job.status === 'running' ? 'Đang xử lý, tệp kết quả sẽ hiện ngay khi hoàn tất...' : 'Hoàn tất (xem kết quả chi tiết trong khung nhật ký).'}</div>`;
    return;
  }
  artBox.innerHTML = job.artifacts.map(a => {
    if (a.kind === 'video') {
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border-radius:var(--radius-sm);background:#12161D;border:1px solid var(--color-rail-border)">
          <strong style="font-size:var(--text-xs)">${esc(a.name)}</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="stage-btn primary" onclick="loadStage({badge:'VỪA KẾT XUẤT',title:'${esc(a.name)}',desc:'${esc(a.path)}',mp4_url:'${esc(a.url)}',vtt_url:'${esc(a.vtt_url || '')}',autoplay:true})">Chiếu ngay</button>
            ${a.safezone_url ? `<a class="stage-btn" href="${esc(a.safezone_url)}" target="_blank">SafeZone JPG</a>` : ''}
            ${a.review_url ? `<a class="stage-btn" href="${esc(a.review_url)}" target="_blank">Review UI</a>` : ''}
          </div>
        </div>`;
    }
    if (a.kind === 'audio') {
      return `
        <div style="padding:6px 8px;border-radius:var(--radius-sm);background:#12161D;border:1px solid var(--color-rail-border)">
          <div style="font-size:var(--text-xs);margin-bottom:4px"><strong>${esc(a.name)}</strong></div>
          <audio class="audio-compact" controls src="${esc(a.url)}"></audio>
        </div>`;
    }
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:var(--radius-sm);background:#12161D;border:1px solid var(--color-rail-border)">
        <code style="font-size:var(--text-xs)">${esc(a.name)}</code>
        <a class="stage-btn" style="flex-shrink:0;padding:4px 8px" href="${esc(a.url)}" target="_blank">Mở tệp ${EXT_SVG}</a>
      </div>`;
  }).join('');
}

function watchJobById(job, onComplete = null) {
  activeJobId = job.id;
  renderConsoleJob(job);
  clearInterval(jobPollTimer);
  jobPollTimer = setInterval(async () => {
    const r = await fetch('/api/jobs?id=' + encodeURIComponent(activeJobId));
    const rec = await r.json();
    renderConsoleJob(rec);
    if (rec.status !== 'running') {
      clearInterval(jobPollTimer);
      showToast(rec.status === 'done' ? `Hoàn tất: ${rec.title}` : `Kết thúc (${rec.status})`);
      if (onComplete) onComplete(rec);
    }
  }, 800);
}

async function cancelActiveJob() {
  if (!activeJobId) return;
  await fetch('/api/jobs/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: activeJobId }),
  });
  showToast('Đã gửi tín hiệu dừng lệnh');
}

/* ========================================================================
 * PREPRODUCTION, STORYBOARD & ANIMATIC REVIEW CONTROLLER
 * ======================================================================== */
let PP_SESSION = null;
let PP_VIEW_REV_ID = null;
let PP_PENDING_SEEK_SEC = null;
let PP_DIRTY = false;

function fmtTc(sec) {
  if (sec == null || Number.isNaN(Number(sec)) || Number(sec) < 0) return '00:00.0';
  const s = Number(sec);
  const m = Math.floor(s / 60);
  const rem = (s - m * 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${rem}`;
}

function estReadSec(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  if (!words) return 3.0;
  return Math.max(2.5, Number((words / 2.75 + 0.55).toFixed(1)));
}

function initPreprodTab() {
  const sel = document.getElementById('ppSessionSelect');
  if (!sel || !DATA || !DATA.preprod) return;
  const sessions = DATA.preprod.sessions || [];
  sel.innerHTML = sessions.map(s => {
    const tag = s.has_preprod
      ? `[Tiền kỳ · ${s.revision_count} bản${s.approved_revision_id ? ' · Đã chốt ' + s.approved_revision_id : ''}]`
      : `[Project sẵn có · ${s.scene_count} cảnh]`;
    return `<option value="${esc(s.slug)}">${esc(s.title)} — ${esc(tag)}</option>`;
  }).join('');

  const vSel = document.getElementById('ppLocalVoiceSel');
  const profiles = (DATA.voice_studio && DATA.voice_studio.clone_profiles) || [];
  vSel.innerHTML = profiles.map(p =>
    `<option value="${esc(p.voice_id)}">${esc(p.display_name)} (${esc(p.accent)} · ${p.prompt_duration_sec}s)</option>`
  ).join('') || `<option value="empire-nam">empire-nam</option>`;

  if (!PP_SESSION && sessions.length) {
    loadPreprodSession(sessions[0].slug);
  } else if (PP_SESSION) {
    sel.value = PP_SESSION.slug;
  }
}

function openProjectInPreprod(slug) {
  switchMainTab('preprod', 'storyboard');
  loadPreprodSession(slug);
}

function togglePreprodDrawer(which) {
  document.getElementById('ppCreateDrawer').style.display = which === 'create' ? 'block' : 'none';
  document.getElementById('ppImportDrawer').style.display = which === 'import' ? 'block' : 'none';
}

async function flushPreprodDirtyDraft() {
  if (!PP_SESSION || !PP_DIRTY) return true;
  const saved = await savePreprodDraft(true);
  return !!saved;
}

async function loadPreprodSession(slug, preferredRevId = null) {
  if (!slug) return;
  const res = await fetch('/api/preprod/session?slug=' + encodeURIComponent(slug));
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không nạp được dự án tiền kỳ');
    return;
  }
  applyPreprodSession(j.session, preferredRevId);
}

function applyPreprodSession(sess, preferredRevId = null) {
  PP_SESSION = sess;
  PP_DIRTY = false;
  document.getElementById('ppSessionSelect').value = sess.slug;
  document.getElementById('ppModeBadge').textContent = `${sess.brand_mode} · ${sess.template}`;
  document.getElementById('ppSourceGuardBadge').textContent = sess.source_project_path
    ? `Source gốc an toàn (${sess.source_project_path})`
    : `Bản nháp mới (${sess.slug})`;

  const revs = sess.revisions || [];
  if (preferredRevId && revs.some(r => r.revision_id === preferredRevId)) {
    PP_VIEW_REV_ID = preferredRevId;
  } else if (PP_VIEW_REV_ID && revs.some(r => r.revision_id === PP_VIEW_REV_ID)) {
    // retain current viewed revision
  } else {
    PP_VIEW_REV_ID = sess.active_revision_id || (revs.length ? revs[revs.length - 1].revision_id : null);
  }

  renderPreprodDiagnostics();
  renderPreprodRevisionStrip();
  renderPreprodPlayerAndTimeline();
  renderPreprodNotes();
  renderPreprodStoryboard();
  renderPreprodBriefAndRefs();
  renderPreprodVoiceConfig();
  renderPreprodHandoffAndMetrics();
}

async function createPreprodFromPilot(presetId) {
  const res = await fetch('/api/preprod/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preset_id: presetId }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Lỗi tạo mẫu pilot');
    return;
  }
  DATA.preprod.sessions = j.sessions || DATA.preprod.sessions;
  document.getElementById('cntPreprod').textContent = (DATA.preprod.sessions || []).filter(x => x.has_preprod).length;
  initPreprodTab();
  PP_VIEW_REV_ID = null;
  applyPreprodSession(j.session);
  showToast('Đã nạp mẫu Pilot vào Bàn Tiền kỳ');
}

async function submitNewPreprodBrief() {
  const title = document.getElementById('ppNewTitle').value.trim();
  const slug = document.getElementById('ppNewSlug').value.trim();
  const brand_mode = document.getElementById('ppNewBrandMode').value;
  const audience = document.getElementById('ppNewAudience').value.trim();
  const target_duration_sec = Number(document.getElementById('ppNewTargetSec').value || 40);
  const message = document.getElementById('ppNewMessage').value.trim();
  if (!title) {
    showToast('Hãy nhập tiêu đề / ý tưởng cho bản tiền kỳ mới');
    return;
  }
  const res = await fetch('/api/preprod/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,
      slug,
      brand_mode,
      brief: { topic: title, audience, message, target_duration_sec },
    }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không tạo được bản tiền kỳ');
    return;
  }
  togglePreprodDrawer(null);
  DATA.preprod.sessions = j.sessions || DATA.preprod.sessions;
  document.getElementById('cntPreprod').textContent = (DATA.preprod.sessions || []).filter(x => x.has_preprod).length;
  initPreprodTab();
  PP_VIEW_REV_ID = null;
  applyPreprodSession(j.session);
  showToast('Đã khởi tạo Storyboard nháp mới');
}

async function submitImportPreprodJson() {
  if (!PP_SESSION) return;
  const raw_json = document.getElementById('ppImportJsonText').value.trim();
  if (!raw_json) {
    showToast('Hãy dán JSON cảnh vào ô nhập');
    return;
  }
  const res = await fetch('/api/preprod/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, raw_json }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast('JSON không hợp lệ: ' + (j.error || ''));
    return;
  }
  togglePreprodDrawer(null);
  applyPreprodSession(j.session);
  showToast('Đã nạp danh sách cảnh vào Storyboard');
}

function renderPreprodDiagnostics() {
  const box = document.getElementById('ppDiagnosticsBox');
  if (!PP_SESSION) {
    box.innerHTML = '';
    return;
  }
  const D = PP_SESSION.diagnostics || {};
  const alerts = [];

  (D.corrupted_media || []).forEach(c => {
    alerts.push(`<div class="pp-alert err"><strong>File media bị hỏng / không đọc được</strong> (${esc(c.scene_id || c.id)} — <code>${esc(c.path)}</code>): ${esc(c.error)}</div>`);
  });

  const vr = D.voice_readiness || {};
  if (PP_SESSION.voice_config && PP_SESSION.voice_config.mode === 'local_clone' && vr.ready === false) {
    alerts.push(`<div class="pp-alert warn"><strong>Thiếu runtime/model giọng Local (${esc(vr.reason_code || 'missing_model')}):</strong> ${esc(vr.message)}<br><span>Hướng xử lý: ${esc(vr.fallback_hint)}</span></div>`);
  }

  const curRev = getViewingRevision();
  if (curRev && curRev.needs_rerender) {
    alerts.push(`<div class="pp-alert warn"><strong>File MP4 nháp của ${esc(curRev.revision_id)} trong <code>work/</code> đã bị dọn:</strong> Toàn bộ ghi chú và mốc cảnh vẫn còn nguyên — bấm <strong>Tạo Animatic</strong> để dựng lại file phát.</div>`);
  }
  if (curRev && curRev.status === 'failed') {
    alerts.push(`<div class="pp-alert err"><strong>Lượt dựng ${esc(curRev.revision_id)} bị lỗi:</strong> ${esc(curRev.error || 'Không rõ nguyên nhân')} — Bạn vẫn mở lại được bản nháp thành công gần nhất trên thanh lịch sử.</div>`);
  }

  if (curRev && curRev.overrun_warnings && curRev.overrun_warnings.length) {
    curRev.overrun_warnings.forEach(w => {
      alerts.push(`<div class="pp-alert info">${esc(w.message)}</div>`);
    });
  }

  if ((D.missing_audio_scenes || []).length) {
    alerts.push(`<div class="pp-alert info"><strong>Chưa có file lời đọc ở ${D.missing_audio_scenes.length} cảnh</strong> (<code>${esc(D.missing_audio_scenes.join(', '))}</code>): Vẫn xem được Storyboard &amp; Animatic theo thời lượng ước tính, hoặc tải file thu ở từng cảnh.</div>`);
  }
  if ((D.placeholder_visual_scenes || []).length) {
    alerts.push(`<div class="pp-alert info"><strong>Cảnh đang dùng ảnh phác thảo tạm</strong> (<code>${esc(D.placeholder_visual_scenes.join(', '))}</code>): Hiện khung Storyboard Sketch trong bản nháp và liệt kê rõ khi bàn giao.</div>`);
  }

  box.innerHTML = alerts.join('');
}

function getViewingRevision() {
  if (!PP_SESSION || !PP_SESSION.revisions) return null;
  return PP_SESSION.revisions.find(r => r.revision_id === PP_VIEW_REV_ID) || null;
}

function renderPreprodRevisionStrip() {
  const strip = document.getElementById('ppRevisionStrip');
  const syncEl = document.getElementById('ppDraftSyncBadge');
  if (!PP_SESSION) return;
  const revs = PP_SESSION.revisions || [];
  if (!revs.length) {
    strip.innerHTML = `<span style="font-size:var(--text-xs);color:var(--color-ink-muted)">Chưa có bản render nào (bấm Tạo Animatic để sinh bản <code>v1</code>)</span>`;
    syncEl.textContent = '';
    return;
  }
  strip.innerHTML = revs.map(r => {
    const isAct = r.revision_id === PP_VIEW_REV_ID;
    const isApp = r.revision_id === PP_SESSION.approved_revision_id;
    const stTag = r.status === 'ready' ? (r.needs_rerender ? 'Cần tạo lại' : '') : (r.status === 'rendering' ? 'Đang dựng' : 'Lỗi');
    const durTxt = r.total_duration_sec ? ` · ${Number(r.total_duration_sec).toFixed(1)}s` : '';
    const extra = isApp ? ' · Đã chốt' : (stTag ? ` · ${stTag}` : '');
    return `<button type="button" class="chip tabular ${isAct ? 'active' : ''}" onclick="switchPreprodRevision('${esc(r.revision_id)}')">${esc(r.revision_id)}${esc(durTxt)}${esc(extra)}</button>`;
  }).join('');

  if (PP_SESSION.approved_revision_id && !PP_DIRTY) {
    syncEl.innerHTML = `<span class="badge badge-ok">Đã chốt bản ${esc(PP_SESSION.approved_revision_id)} sẵn sàng bàn giao</span>`;
  } else if (PP_SESSION.has_unrendered_changes || PP_DIRTY) {
    syncEl.innerHTML = `<span class="badge badge-edit">Có chỉnh sửa mới chưa tạo Animatic</span>`;
  } else {
    syncEl.innerHTML = `<span class="badge badge-ok">Khớp bản nháp mới nhất</span>`;
  }
}

function switchPreprodRevision(revId, seekSec = null) {
  PP_VIEW_REV_ID = revId;
  PP_PENDING_SEEK_SEC = seekSec;
  renderPreprodDiagnostics();
  renderPreprodRevisionStrip();
  renderPreprodPlayerAndTimeline();
  renderPreprodNotes();
}

function getEffectiveTimelineScenes() {
  if (!PP_SESSION) return { scenes: [], total: 1, fromRevision: null };
  const rev = getViewingRevision();
  const statusMap = {};
  const transMap = {};
  (PP_SESSION.scenes || []).forEach(s => {
    statusMap[s.id] = s.review_status || 'pending';
    transMap[s.id] = !!s.transition_check_needed;
  });

  if (rev && rev.scenes && rev.scenes.length) {
    return {
      scenes: rev.scenes.map(rs => ({
        scene_id: rs.scene_id,
        title: rs.title,
        start_sec: Number(rs.start_sec),
        duration_sec: Number(rs.duration_sec),
        end_sec: Number(rs.end_sec),
        review_status: statusMap[rs.scene_id] || 'pending',
        transition_check_needed: !!transMap[rs.scene_id],
      })),
      total: Math.max(0.5, Number(rev.total_duration_sec || 1)),
      fromRevision: rev.revision_id,
    };
  }

  let cur = 0;
  const estScenes = (PP_SESSION.scenes || []).map(s => {
    const d = Math.max(1.5, Number(s.expected_duration_sec || estReadSec(s.narration)));
    const item = {
      scene_id: s.id,
      title: s.title,
      start_sec: cur,
      duration_sec: d,
      end_sec: cur + d,
      review_status: s.review_status || 'pending',
      transition_check_needed: !!s.transition_check_needed,
    };
    cur += d;
    return item;
  });
  return { scenes: estScenes, total: Math.max(0.5, cur), fromRevision: null };
}

async function markRevisionViewedOnServer(revId) {
  if (!PP_SESSION || !revId) return;
  const rev = (PP_SESSION.revisions || []).find(r => r.revision_id === revId);
  if (!rev || rev.is_viewed) return;
  rev.is_viewed = true;
  const res = await fetch('/api/preprod/view', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, revision_id: revId }),
  });
  const j = await res.json();
  if (j.ok && j.session) {
    PP_SESSION.viewed_revisions = j.session.viewed_revisions;
    PP_SESSION.revisions = j.session.revisions;
    updateApproveBarState();
  }
}

function updateApproveBarState() {
  const btn = document.getElementById('btnApproveRev');
  const hint = document.getElementById('ppApproveHint');
  if (!PP_SESSION) return;
  const rev = getViewingRevision();
  if (!rev || rev.status !== 'ready' || !rev.artifact_exists) {
    btn.disabled = true;
    hint.innerHTML = 'Hãy tạo và phát thử một bản nháp Animatic trước khi chốt.';
    return;
  }
  btn.disabled = false;
  const needsCnt = (PP_SESSION.scenes || []).filter(s => s.review_status === 'needs_work').length;
  if (PP_SESSION.approved_revision_id === rev.revision_id && !PP_DIRTY) {
    btn.textContent = `Đã chốt ${rev.revision_id}`;
    hint.innerHTML = `Bản <strong>${esc(rev.revision_id)}</strong> đã được khóa để xuất sang <code>vidgen</code> (Mục 4).`;
  } else {
    btn.textContent = `Chốt bản ${rev.revision_id}`;
    if (needsCnt > 0) {
      hint.innerHTML = `Đang có <strong>${needsCnt} cảnh đánh dấu Cần sửa</strong> — bấm Chốt sẽ xác nhận đã rà soát và khóa bản <strong>${esc(rev.revision_id)}</strong>.`;
    } else if (rev.matches_working_draft && !PP_DIRTY) {
      hint.innerHTML = `Bản <strong>${esc(rev.revision_id)}</strong> khớp với Storyboard hiện tại — bấm để chốt bàn giao.`;
    } else {
      hint.innerHTML = `Lưu ý: Storyboard nháp có sửa đổi mới hơn <strong>${esc(rev.revision_id)}</strong> (có thể chốt ${esc(rev.revision_id)} hoặc tạo bản mới).`;
    }
  }
}

function mirrorAnimaticToRightStage() {
  const rev = getViewingRevision();
  if (!PP_SESSION || !rev || !rev.mp4_url) {
    showToast('Chưa có MP4 Animatic sẵn sàng để đưa sang màn kiểm duyệt 9:16');
    return;
  }
  loadStage({
    badge: `ANIMATIC · ${rev.revision_id.toUpperCase()}`,
    title: PP_SESSION.title || PP_SESSION.slug,
    desc: `${rev.scenes ? rev.scenes.length : 0} cảnh · ${Number(rev.total_duration_sec || 0).toFixed(1)}s`,
    mp4_url: rev.mp4_url,
    vtt_url: rev.vtt_url,
    project_slug: PP_SESSION.source_project_path ? PP_SESSION.slug : null,
    mp4_rel_path: rev.mp4_rel,
    autoplay: true,
    revealStage: true,
  });
}

function renderPreprodPlayerAndTimeline() {
  const vid = document.getElementById('ppPlayerVideo');
  const empty = document.getElementById('ppPlayerEmpty');
  const badge = document.getElementById('ppPlayerRevBadge');
  const pTitle = document.getElementById('ppPlayerTitle');
  const track = document.getElementById('ppTimelineTrack');
  const modeHint = document.getElementById('ppTimelineModeHint');

  if (!PP_SESSION) return;
  const rev = getViewingRevision();
  pTitle.textContent = PP_SESSION.title || PP_SESSION.slug;

  if (rev && rev.status === 'ready' && rev.artifact_exists && rev.mp4_url) {
    empty.style.display = 'none';
    badge.textContent = `ANIMATIC · ${rev.revision_id.toUpperCase()} (${Number(rev.total_duration_sec).toFixed(1)}s)`;
    const curSrc = vid.getAttribute('data-loaded-url');
    if (curSrc !== rev.mp4_url) {
      vid.pause();
      vid.innerHTML = '';
      vid.src = rev.mp4_url;
      vid.setAttribute('data-loaded-url', rev.mp4_url);
      if (rev.vtt_url) {
        const tr = document.createElement('track');
        tr.kind = 'subtitles';
        tr.srclang = 'vi';
        tr.label = 'Lời đọc';
        tr.src = rev.vtt_url;
        tr.default = true;
        vid.appendChild(tr);
      }
    }
    markRevisionViewedOnServer(rev.revision_id);
    if (PP_PENDING_SEEK_SEC != null) {
      const targetT = PP_PENDING_SEEK_SEC;
      PP_PENDING_SEEK_SEC = null;
      const doSeek = () => {
        vid.currentTime = targetT;
        updatePreprodPlayheadUI(targetT);
      };
      if (vid.readyState >= 1) doSeek();
      else vid.addEventListener('loadedmetadata', doSeek, { once: true });
    }
  } else {
    vid.pause();
    vid.removeAttribute('src');
    vid.removeAttribute('data-loaded-url');
    empty.style.display = 'flex';
    badge.textContent = rev ? `${rev.revision_id.toUpperCase()} · ${rev.needs_rerender ? 'CẦN TẠO LẠI' : rev.status.toUpperCase()}` : 'CHƯA RENDER';
  }

  const tl = getEffectiveTimelineScenes();
  track.setAttribute('aria-valuemax', tl.total.toFixed(1));
  modeHint.textContent = tl.fromRevision ? `Mốc thực tế (${tl.fromRevision})` : 'Mốc ước tính';
  const htmlParts = [`<div class="pp-playhead" id="ppPlayhead"></div>`];

  tl.scenes.forEach((s, idx) => {
    const leftPct = (s.start_sec / tl.total) * 100;
    const widthPct = Math.max(1.5, (s.duration_sec / tl.total) * 100);
    const junc = s.transition_check_needed ? '[Δ] ' : '';
    htmlParts.push(`
      <div class="pp-seg st-${esc(s.review_status)}"
           style="left:${leftPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%"
           title="#${idx + 1} ${esc(s.scene_id)} (${fmtTc(s.start_sec)} - ${fmtTc(s.end_sec)}) · ${esc(s.review_status)}"
           onclick="event.stopPropagation();jumpPreprodToTime(${s.start_sec})">
        ${junc}#${idx + 1} ${esc(s.scene_id)}
      </div>
    `);
  });

  const markers = (rev && rev.full_track_markers && rev.full_track_markers.length)
    ? rev.full_track_markers
    : ((PP_SESSION.voice_config && PP_SESSION.voice_config.full_track_markers) || []);
  markers.forEach(mk => {
    if (mk.end_sec != null && tl.total > 0) {
      const mp = Math.min(99.5, (Number(mk.end_sec) / tl.total) * 100);
      htmlParts.push(`<div class="pp-marker-tick" style="left:${mp.toFixed(2)}%" title="Mốc track: ${esc(mk.scene_id)} @ ${mk.end_sec}s"></div>`);
    }
  });

  const notes = getProjectedNotesForViewingRev();
  notes.forEach(n => {
    const posSec = n.viewSec;
    if (posSec != null && tl.total > 0) {
      const lp = Math.max(0.5, Math.min(99.5, (posSec / tl.total) * 100));
      htmlParts.push(`<div class="pp-pin-dot ${n.status === 'resolved' ? 'resolved' : ''}" style="left:${lp.toFixed(2)}%" title="[${esc(n.revision_id)}] ${esc(n.text)}"></div>`);
    }
  });

  track.innerHTML = htmlParts.join('');
  updatePreprodPlayheadUI(vid.currentTime || 0);
  updateApproveBarState();
}

function jumpPreprodToTime(sec) {
  const vid = document.getElementById('ppPlayerVideo');
  const clamped = Math.max(0, Number(sec || 0));
  if (vid && vid.getAttribute('data-loaded-url')) {
    vid.currentTime = clamped;
  }
  updatePreprodPlayheadUI(clamped);
}

function seekPreprodTimeline(ev) {
  const track = document.getElementById('ppTimelineTrack');
  const r = track.getBoundingClientRect();
  const u = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
  const tl = getEffectiveTimelineScenes();
  jumpPreprodToTime(u * tl.total);
}

function onTimelineKeydown(ev) {
  const vid = document.getElementById('ppPlayerVideo');
  const cur = Number((vid && vid.currentTime) || 0);
  const tl = getEffectiveTimelineScenes();
  const step = ev.shiftKey ? 5 : 1;
  if (ev.key === 'ArrowRight') {
    ev.preventDefault();
    jumpPreprodToTime(Math.min(tl.total, cur + step));
  } else if (ev.key === 'ArrowLeft') {
    ev.preventDefault();
    jumpPreprodToTime(Math.max(0, cur - step));
  } else if (ev.key === 'Home') {
    ev.preventDefault();
    jumpPreprodToTime(0);
  } else if (ev.key === 'End') {
    ev.preventDefault();
    jumpPreprodToTime(tl.total);
  }
}

function updatePreprodPlayheadUI(curSec) {
  const tl = getEffectiveTimelineScenes();
  const t = Math.max(0, Number(curSec || 0));
  const pct = Math.min(100, (t / Math.max(0.2, tl.total)) * 100);
  const ph = document.getElementById('ppPlayhead');
  if (ph) ph.style.left = pct.toFixed(2) + '%';
  const track = document.getElementById('ppTimelineTrack');
  if (track) track.setAttribute('aria-valuenow', t.toFixed(1));

  document.getElementById('ppTimeReadout').textContent = `${fmtTc(t)} / ${fmtTc(tl.total)}`;
  const hit = tl.scenes.find(s => t >= s.start_sec && t <= s.end_sec + 0.05) || tl.scenes[tl.scenes.length - 1];
  if (hit) {
    const off = Math.max(0, t - hit.start_sec).toFixed(1);
    document.getElementById('ppActiveSceneReadout').textContent = `Cảnh ${hit.scene_id} (+${off}s)`;
  } else {
    document.getElementById('ppActiveSceneReadout').textContent = '—';
  }
}

document.getElementById('ppPlayerVideo').addEventListener('timeupdate', e => {
  updatePreprodPlayheadUI(e.target.currentTime || 0);
});
document.getElementById('ppPlayerVideo').addEventListener('play', () => {
  if (PP_VIEW_REV_ID) markRevisionViewedOnServer(PP_VIEW_REV_ID);
});
document.getElementById('ppNoteInput').addEventListener('focus', () => {
  const vid = document.getElementById('ppPlayerVideo');
  if (vid && !vid.paused) vid.pause();
});

function getProjectedNotesForViewingRev() {
  if (!PP_SESSION) return [];
  const notes = PP_SESSION.notes_enriched || [];
  const viewRev = getViewingRevision();
  const viewScenes = {};
  if (viewRev && viewRev.scenes) {
    viewRev.scenes.forEach(s => { viewScenes[s.scene_id] = s; });
  }
  return notes.map(n => {
    let viewSec = null;
    const sameRev = !!(viewRev && n.revision_id === viewRev.revision_id);
    if (sameRev) {
      viewSec = Number(n.global_time_sec);
    } else if (viewRev && viewScenes[n.scene_id]) {
      const vs = viewScenes[n.scene_id];
      viewSec = Number((Number(vs.start_sec) + Math.min(Number(n.scene_offset_sec), Number(vs.duration_sec))).toFixed(2));
    }
    return { ...n, viewSec, sameRev };
  });
}

function renderPreprodNotes() {
  const box = document.getElementById('ppNotesList');
  if (!PP_SESSION) return;
  const list = getProjectedNotesForViewingRev();
  if (!list.length) {
    box.innerHTML = `<div style="font-size:var(--text-xs);color:var(--color-ink-muted);padding:4px 0">Chưa có ghi chú nào. Dừng video ở khung hình cần sửa rồi bấm <strong>+ Ghim mốc này</strong>.</div>`;
    return;
  }
  box.innerHTML = list.map(n => {
    const origBadge = `<button type="button" class="btn btn-sm tabular" title="Mở lại đúng bản gốc ${esc(n.revision_id)} tại ${esc(n.global_timecode)}" onclick="switchPreprodRevision('${esc(n.revision_id)}', ${Number(n.global_time_sec)})">Gốc: ${esc(n.revision_id)} @ ${esc(n.global_timecode)}</button>`;
    const projBadge = (!n.sameRev && n.viewSec != null && PP_VIEW_REV_ID)
      ? `<button type="button" class="btn btn-sm tabular" onclick="jumpPreprodToTime(${n.viewSec})">→ ${esc(PP_VIEW_REV_ID)} @ ${fmtTc(n.viewSec)}</button>`
      : (!n.sameRev && n.viewSec == null && PP_VIEW_REV_ID ? `<span class="badge">Cảnh đã lược ở ${esc(PP_VIEW_REV_ID)}</span>` : '');

    return `
      <div class="pp-note-row ${n.status === 'resolved' ? 'resolved' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <code class="tabular" style="color:var(--color-voice);font-weight:600">${esc(n.scene_id)} (+${Number(n.scene_offset_sec).toFixed(1)}s)</code>
            ${origBadge}
            ${projBadge}
          </div>
          <div style="display:flex;gap:4px">
            <button type="button" class="btn btn-sm" onclick="togglePreprodNoteStatus('${esc(n.id)}','${n.status === 'resolved' ? 'open' : 'resolved'}')">${n.status === 'resolved' ? 'Mở lại' : 'Đã xử lý'}</button>
            <button type="button" class="btn btn-sm" aria-label="Xoá ghi chú" onclick="deletePreprodNote('${esc(n.id)}')">Xoá</button>
          </div>
        </div>
        <div style="color:var(--color-ink);white-space:pre-wrap">${esc(n.text)}</div>
      </div>
    `;
  }).join('');
}

async function addPreprodNote() {
  if (!PP_SESSION) return;
  const rev = getViewingRevision();
  if (!rev || rev.status !== 'ready') {
    showToast('Hãy tạo bản nháp Animatic trước khi ghim ghi chú theo timecode');
    return;
  }
  const inp = document.getElementById('ppNoteInput');
  const txt = inp.value.trim();
  if (!txt) {
    showToast('Hãy nhập nội dung góp ý');
    return;
  }
  await flushPreprodDirtyDraft();
  const vid = document.getElementById('ppPlayerVideo');
  const curT = Number((vid.currentTime || 0).toFixed(2));
  const res = await fetch('/api/preprod/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: PP_SESSION.slug,
      op: 'add',
      revision_id: rev.revision_id,
      global_time_sec: curT,
      text: txt,
      mark_scene_needs_work: document.getElementById('ppNoteNeedsWork').checked,
    }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không thêm được ghi chú');
    return;
  }
  inp.value = '';
  applyPreprodSession(j.session, rev.revision_id);
  showToast(`Đã ghim ghi chú tại ${fmtTc(curT)} (${rev.revision_id})`);
}

async function togglePreprodNoteStatus(noteId, status) {
  if (!PP_SESSION) return;
  await flushPreprodDirtyDraft();
  const res = await fetch('/api/preprod/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, op: 'update', note_id: noteId, status }),
  });
  const j = await res.json();
  if (j.ok) applyPreprodSession(j.session, PP_VIEW_REV_ID);
}

async function deletePreprodNote(noteId) {
  if (!PP_SESSION) return;
  await flushPreprodDirtyDraft();
  const res = await fetch('/api/preprod/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, op: 'delete', note_id: noteId }),
  });
  const j = await res.json();
  if (j.ok) applyPreprodSession(j.session, PP_VIEW_REV_ID);
}

function copyOpenNotesForAi() {
  if (!PP_SESSION) return;
  const open = (PP_SESSION.notes_enriched || []).filter(n => n.status === 'open');
  const lines = [
    `Yêu cầu chỉnh sửa bản tiền kỳ dự án "${PP_SESSION.title}" (slug: ${PP_SESSION.slug}):`,
    ...(open.length ? open.map(n => `- ${n.ai_citation}`) : ['- (Hiện không có ghi chú mở)']),
  ];
  copyText(lines.join('\n'), 'Đã chép danh sách ghi chú có mốc cảnh & phiên bản');
}

/* ---------------- Sub-tab 1: Storyboard Cards & Scene Controls ---------------- */
function renderPreprodStoryboard() {
  if (!PP_SESSION) return;
  const scenes = PP_SESSION.scenes || [];
  const tl = getEffectiveTimelineScenes();
  const cntApproved = scenes.filter(s => s.review_status === 'approved').length;
  const cntNeeds = scenes.filter(s => s.review_status === 'needs_work').length;
  const targetDur = Number((PP_SESSION.brief && PP_SESSION.brief.target_duration_sec) || 40);

  document.getElementById('ppStoryboardSummary').innerHTML = `
    <strong class="tabular">${scenes.length} cảnh</strong> · Tổng nhịp <strong class="tabular">${tl.total.toFixed(1)}s</strong> (mục tiêu ~${targetDur}s) ·
    <span class="badge badge-ok tabular">Đã chốt: ${cntApproved}/${scenes.length}</span>
    ${cntNeeds ? ` <span class="badge badge-edit tabular">Cần sửa: ${cntNeeds}</span>` : ''}
  `;

  const sharedOpts = (PP_SESSION.shared_assets || []).map(a =>
    `<option value="${esc(a.id)}">${esc(a.name)} (${esc(a.id)})</option>`
  ).join('');
  const styleRefs = (PP_SESSION.references || []).filter(r => r.role === 'style_sample');

  const wrap = document.getElementById('ppScenesContainer');
  wrap.innerHTML = scenes.map((sc, idx) => {
    const tlItem = tl.scenes[idx] || { start_sec: 0, end_sec: 0, duration_sec: sc.expected_duration_sec };
    const vis = sc.visual_source || {};
    const aud = sc.audio_source || {};
    const st = sc.review_status || 'pending';
    const selectedStyleIds = new Set(sc.style_ref_ids || []);

    return `
      <article class="pp-scene-card st-${esc(st)}" data-scene-idx="${idx}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--color-hairline)">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm tabular" title="Tua Player tới đầu cảnh này" onclick="jumpPreprodToTime(${tlItem.start_sec})">
              ${PLAY_SVG} #${idx + 1} · ${fmtTc(tlItem.start_sec)}–${fmtTc(tlItem.end_sec)}
            </button>
            <input type="text" value="${esc(sc.id)}" aria-label="Mã cảnh #${idx + 1}" class="mono" style="width:140px;min-height:32px;padding:4px 8px"
                   oninput="onEditSceneField(${idx}, 'id', this.value)" title="scene.id ổn định">
            <input type="text" value="${esc(sc.kind)}" aria-label="Loại cảnh #${idx + 1}" style="width:105px;min-height:32px;padding:4px 8px"
                   oninput="onEditSceneField(${idx}, 'kind', this.value)" title="kind (hook, explain, answer, points...)">
            ${sc.transition_check_needed ? `<span class="badge badge-edit">[Δ] Đổi thứ tự: kiểm lại nhịp nối</span>` : ''}
          </div>

          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
            <button type="button" class="pp-status-btn ${st === 'pending' ? 'active-pending' : ''}" onclick="setPreprodSceneStatus('${esc(sc.id)}','pending')">Chờ duyệt</button>
            <button type="button" class="pp-status-btn ${st === 'needs_work' ? 'active-needs_work' : ''}" onclick="setPreprodSceneStatus('${esc(sc.id)}','needs_work')">Cần sửa</button>
            <button type="button" class="pp-status-btn ${st === 'approved' ? 'active-approved' : ''}" onclick="setPreprodSceneStatus('${esc(sc.id)}','approved')">Đã chốt</button>
            <button type="button" class="btn btn-sm" aria-label="Đưa cảnh lên" ${idx === 0 ? 'disabled' : ''} onclick="movePreprodScene(${idx}, -1)" title="Đưa lên">${UP_SVG}</button>
            <button type="button" class="btn btn-sm" aria-label="Đưa cảnh xuống" ${idx === scenes.length - 1 ? 'disabled' : ''} onclick="movePreprodScene(${idx}, 1)" title="Đưa xuống">${DOWN_SVG}</button>
            <button type="button" class="btn btn-sm" aria-label="Xoá cảnh" style="color:var(--color-danger)" ${scenes.length <= 1 ? 'disabled' : ''} onclick="removePreprodScene(${idx})" title="Xoá cảnh">Xoá</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:minmax(0,1fr) 136px;gap:10px;margin-bottom:10px">
          <div class="field-group">
            <label class="field-label" for="ppScTitle_${idx}">Tiêu đề ngắn trên khung hình</label>
            <input type="text" id="ppScTitle_${idx}" value="${esc(sc.title || '')}" oninput="onEditSceneField(${idx}, 'title', this.value)">
          </div>
          <div class="field-group">
            <label class="field-label" for="ppScDur_${idx}">Dự kiến (s)</label>
            <input type="text" id="ppScDur_${idx}" class="tabular" value="${esc(sc.expected_duration_sec)}" oninput="onEditSceneField(${idx}, 'expected_duration_sec', Number(this.value || 5))">
          </div>
        </div>

        <div class="field-group" style="margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <label class="field-label" for="ppScNar_${idx}">Lời đọc (<code>narration</code> — ưu tiên hình minh họa đúng ý đang giải thích)</label>
            <span class="tabular" style="font-size:var(--text-xs);color:var(--color-ink-muted)">~${estReadSec(sc.narration)}s ước tính (${String(sc.narration || '').trim().split(/\s+/).filter(Boolean).length} từ)</span>
          </div>
          <textarea id="ppScNar_${idx}" rows="2" style="min-height:68px" oninput="onEditSceneField(${idx}, 'narration', this.value)">${esc(sc.narration || '')}</textarea>
        </div>

        <div class="pp-scene-grid">
          <div class="pp-subbox">
            <label class="field-label" for="ppScVisNote_${idx}" style="display:block;margin-bottom:6px">Hình đại diện &amp; Mô tả chuyển động cần dựng</label>
            <input type="text" id="ppScVisNote_${idx}" value="${esc(sc.visual_note || '')}" placeholder="Mô tả vật thể & thay đổi nhìn thấy theo lời đọc..."
                   style="margin-bottom:8px" oninput="onEditSceneField(${idx}, 'visual_note', this.value)">
            <div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center">
              <select aria-label="Nguồn hình ảnh cảnh #${idx + 1}" onchange="onEditSceneVisualMode(${idx}, this.value)">
                <option value="sketch_auto" ${vis.mode === 'sketch_auto' ? 'selected' : ''}>Phác thảo tự động (Chờ dựng đồ họa)</option>
                <option value="local_asset" ${vis.mode === 'local_asset' ? 'selected' : ''}>Ảnh / Sơ đồ / Clip Local có sẵn</option>
                <option value="shared_asset" ${vis.mode === 'shared_asset' ? 'selected' : ''}>Dùng Tài sản chung (nhất quán)</option>
                <option value="ai_video_pending" ${vis.mode === 'ai_video_pending' ? 'selected' : ''}>Chờ sinh AI Video/Ảnh (báo giá ở plan)</option>
              </select>
              <label class="btn btn-sm" style="cursor:pointer">
                <span>Chọn hình/clip</span>
                <input type="file" accept=".png,.jpg,.jpeg,.webp,.mp4,.mov,.webm" style="display:none" onchange="uploadSceneVisualFile(${idx}, this.files[0])">
              </label>
            </div>
            ${vis.mode === 'local_asset' ? `
              <input type="text" aria-label="Đường dẫn file hình cảnh #${idx + 1}" value="${esc(vis.path || '')}" placeholder="Đường dẫn file hình/clip local (vd: media/diagram-measure.png)"
                     style="margin-top:6px" oninput="onEditSceneVisualPath(${idx}, this.value)">
              ${vis.preview_url ? `<div style="margin-top:6px;font-size:var(--text-xs)"><a href="${esc(vis.preview_url)}" target="_blank">Xem tệp hình đã gắn (${esc(vis.path)}) ${EXT_SVG}</a></div>` : ''}
            ` : ''}
            ${vis.mode === 'shared_asset' ? `
              <select aria-label="Tài sản dùng chung cho cảnh #${idx + 1}" style="margin-top:6px" onchange="onEditSceneSharedAsset(${idx}, this.value)">
                <option value="">-- Chọn tài sản dùng chung --</option>
                ${sharedOpts}
              </select>
            ` : ''}
            ${vis.mode === 'ai_video_pending' ? `
              <input type="text" aria-label="Prompt AI dự kiến cảnh #${idx + 1}" value="${esc(vis.ai_prompt || '')}" placeholder="Prompt dự kiến (không gọi API ở bước nháp, chỉ báo chi phí ở vidgen plan)"
                     style="margin-top:6px" oninput="onEditSceneAiPrompt(${idx}, this.value)">
            ` : ''}
          </div>

          <div class="pp-subbox">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
              <label class="field-label" for="ppScAud_${idx}">Audio lời đọc của cảnh</label>
              <label class="btn btn-sm" style="cursor:pointer">
                <span>Tải WAV/MP3</span>
                <input type="file" accept=".wav,.mp3,.m4a,.ogg,.flac" style="display:none" onchange="uploadSceneAudioFile(${idx}, this.files[0])">
              </label>
            </div>
            <input type="text" id="ppScAud_${idx}" value="${esc(aud.path || '')}" placeholder="Chưa gắn file thu (báo thiếu audio & dùng nhịp ước tính)"
                   oninput="onEditSceneAudioPath(${idx}, this.value)">
            ${aud.preview_url ? `
              <audio class="audio-compact" controls preload="none" src="${esc(aud.preview_url)}" style="margin-top:6px"></audio>
              <div class="tabular" style="font-size:var(--text-xs);color:var(--color-ok);margin-top:3px">Thời lượng đo thực tế: ${aud.measured_duration_sec ? Number(aud.measured_duration_sec).toFixed(2) + 's' : 'đã gắn'}</div>
            ` : `<div style="font-size:var(--text-xs);color:var(--color-ink-muted);margin-top:5px">Có thể tải file thu riêng cho cảnh này hoặc cấu hình ở Mục 3.</div>`}

            <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--color-hairline)">
              <input type="text" aria-label="Nguồn dẫn chứng cảnh #${idx + 1}" value="${esc((sc.citations || []).join('; '))}" placeholder="Nguồn dẫn chứng cho phát biểu (tuỳ chọn)..."
                     oninput="onEditSceneCitations(${idx}, this.value)">
              ${styleRefs.length ? `
                <div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:var(--text-xs);color:var(--color-ink-secondary)">
                  <span>Học nhịp từ mẫu (không đưa vào media sản xuất):</span>
                  ${styleRefs.map(r => `
                    <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer">
                      <input type="checkbox" ${selectedStyleIds.has(r.id) ? 'checked' : ''} onchange="toggleSceneStyleRef(${idx}, '${esc(r.id)}', this.checked)">
                      <span>${esc((r.title || r.id).slice(0, 28))}</span>
                    </label>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  scenes.forEach((sc, idx) => {
    if (sc.visual_source && sc.visual_source.mode === 'shared_asset') {
      const card = wrap.querySelector(`[data-scene-idx="${idx}"]`);
      const sel = card && card.querySelectorAll('select')[1];
      if (sel) sel.value = sc.visual_source.shared_asset_id || '';
    }
  });
}

function markPreprodDirty() {
  PP_DIRTY = true;
  renderPreprodRevisionStrip();
  updateApproveBarState();
}

function onEditSceneField(idx, key, val) {
  if (!PP_SESSION || !PP_SESSION.scenes[idx]) return;
  PP_SESSION.scenes[idx][key] = val;
  markPreprodDirty();
}

function onEditSceneVisualMode(idx, mode) {
  const sc = PP_SESSION.scenes[idx];
  sc.visual_source = sc.visual_source || {};
  sc.visual_source.mode = mode;
  sc.visual_source.production_status = mode === 'local_asset' || mode === 'shared_asset'
    ? 'ready_local'
    : (mode === 'ai_video_pending' ? 'needs_ai_gen' : 'sketch_placeholder');
  markPreprodDirty();
  renderPreprodStoryboard();
}

function onEditSceneVisualPath(idx, pathVal) {
  const sc = PP_SESSION.scenes[idx];
  sc.visual_source = sc.visual_source || {};
  sc.visual_source.mode = pathVal.trim() ? 'local_asset' : 'sketch_auto';
  sc.visual_source.path = pathVal.trim() || null;
  sc.visual_source.production_status = pathVal.trim() ? 'ready_local' : 'sketch_placeholder';
  markPreprodDirty();
}

function onEditSceneSharedAsset(idx, assetId) {
  const sc = PP_SESSION.scenes[idx];
  sc.visual_source = sc.visual_source || {};
  sc.visual_source.mode = 'shared_asset';
  sc.visual_source.shared_asset_id = assetId || null;
  sc.visual_source.production_status = assetId ? 'ready_local' : 'sketch_placeholder';
  markPreprodDirty();
}

function onEditSceneAiPrompt(idx, promptTxt) {
  const sc = PP_SESSION.scenes[idx];
  sc.visual_source = sc.visual_source || {};
  sc.visual_source.mode = 'ai_video_pending';
  sc.visual_source.ai_prompt = promptTxt;
  sc.visual_source.production_status = 'needs_ai_gen';
  markPreprodDirty();
}

function onEditSceneAudioPath(idx, pathVal) {
  const sc = PP_SESSION.scenes[idx];
  const clean = pathVal.trim();
  sc.audio_source = {
    mode: clean ? 'scene_file' : 'none',
    path: clean || null,
    measured_duration_sec: null,
  };
  markPreprodDirty();
}

function onEditSceneCitations(idx, rawTxt) {
  PP_SESSION.scenes[idx].citations = rawTxt.split(';').map(x => x.trim()).filter(Boolean);
  markPreprodDirty();
}

function toggleSceneStyleRef(idx, refId, checked) {
  const sc = PP_SESSION.scenes[idx];
  const set = new Set(sc.style_ref_ids || []);
  if (checked) set.add(refId);
  else set.delete(refId);
  sc.style_ref_ids = [...set];
  markPreprodDirty();
}

async function uploadSceneVisualFile(idx, file) {
  if (!file || !PP_SESSION) return;
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (!j.ok) {
    showToast('Lỗi tải tệp hình: ' + (j.error || ''));
    return;
  }
  onEditSceneVisualPath(idx, j.path);
  await savePreprodDraft();
}

async function uploadSceneAudioFile(idx, file) {
  if (!file || !PP_SESSION) return;
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (!j.ok) {
    showToast('Lỗi tải tệp audio: ' + (j.error || ''));
    return;
  }
  onEditSceneAudioPath(idx, j.path);
  await savePreprodDraft();
}

function addPreprodScene() {
  if (!PP_SESSION) return;
  const nextNo = (PP_SESSION.scenes || []).length + 1;
  PP_SESSION.scenes.push({
    id: `canh-${nextNo}`,
    kind: 'explain',
    title: `Cảnh mới #${nextNo}`,
    narration: 'Nhập lời đọc cho cảnh mới tại đây.',
    visual_note: 'Mô tả hình minh họa gắn với lời đọc.',
    expected_duration_sec: 6.0,
    visual_source: { mode: 'sketch_auto', path: null, production_status: 'sketch_placeholder' },
    audio_source: { mode: 'none', path: null, measured_duration_sec: null },
    citations: [],
    style_ref_ids: [],
    review_status: 'pending',
  });
  savePreprodDraft();
}

function movePreprodScene(idx, delta) {
  if (!PP_SESSION) return;
  const arr = PP_SESSION.scenes;
  const target = idx + delta;
  if (target < 0 || target >= arr.length) return;
  const tmp = arr[idx];
  arr[idx] = arr[target];
  arr[target] = tmp;
  savePreprodDraft();
}

function removePreprodScene(idx) {
  if (!PP_SESSION || PP_SESSION.scenes.length <= 1) return;
  PP_SESSION.scenes.splice(idx, 1);
  savePreprodDraft();
}

async function setPreprodSceneStatus(sceneId, status) {
  if (!PP_SESSION) return;
  await flushPreprodDirtyDraft();
  const res = await fetch('/api/preprod/scene-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, scene_id: sceneId, status }),
  });
  const j = await res.json();
  if (j.ok) applyPreprodSession(j.session, PP_VIEW_REV_ID);
}

async function savePreprodDraft(silent = false) {
  if (!PP_SESSION) return null;
  const payload = {
    slug: PP_SESSION.slug,
    title: document.getElementById('ppTitle').value.trim() || PP_SESSION.title,
    brand_mode: document.getElementById('ppBrandMode').value || PP_SESSION.brand_mode,
    aspect: document.getElementById('ppAspect').value || PP_SESSION.aspect,
    brief: {
      topic: document.getElementById('ppTopic').value.trim(),
      audience: document.getElementById('ppAudience').value.trim(),
      message: document.getElementById('ppMessage').value.trim(),
      target_duration_sec: Number(document.getElementById('ppTargetDur').value || 40),
      style_notes: document.getElementById('ppStyleNotes').value.trim(),
    },
    references: PP_SESSION.references || [],
    shared_assets: PP_SESSION.shared_assets || [],
    voice_config: PP_SESSION.voice_config || {},
    scenes: PP_SESSION.scenes || [],
  };
  const res = await fetch('/api/preprod/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast('Lỗi lưu bản nháp: ' + (j.error || ''));
    return null;
  }
  DATA.preprod.sessions = j.sessions || DATA.preprod.sessions;
  document.getElementById('cntPreprod').textContent = (DATA.preprod.sessions || []).filter(x => x.has_preprod).length;
  applyPreprodSession(j.session, PP_VIEW_REV_ID);
  if (!silent) showToast('Đã lưu Storyboard & cập nhật trạng thái duyệt');
  return j.session;
}

/* ---------------- Sub-tab 2: Brief, References & Continuity Assets ---------------- */
function renderPreprodBriefAndRefs() {
  if (!PP_SESSION) return;
  const b = PP_SESSION.brief || {};
  document.getElementById('ppTitle').value = PP_SESSION.title || '';
  document.getElementById('ppBrandMode').value = PP_SESSION.brand_mode || 'bespoke';
  document.getElementById('ppAspect').value = PP_SESSION.aspect || '9:16';
  document.getElementById('ppTargetDur').value = b.target_duration_sec || 40;
  document.getElementById('ppTopic').value = b.topic || '';
  document.getElementById('ppAudience').value = b.audience || '';
  document.getElementById('ppMessage').value = b.message || '';
  document.getElementById('ppStyleNotes').value = b.style_notes || '';

  const refs = PP_SESSION.references || [];
  const rBox = document.getElementById('ppRefsContainer');
  rBox.innerHTML = refs.length ? refs.map((r, idx) => {
    const ds = r.dissect_summary;
    return `
      <div class="pp-subbox">
        <div class="pp-ref-top-grid">
          <select aria-label="Vai trò Reference #${idx + 1}" onchange="PP_SESSION.references[${idx}].role=this.value;markPreprodDirty()">
            <option value="content_source" ${r.role === 'content_source' ? 'selected' : ''}>Nguồn nội dung</option>
            <option value="style_sample" ${r.role === 'style_sample' ? 'selected' : ''}>Mẫu dựng / Nhịp</option>
          </select>
          <select aria-label="Độ đầy đủ dữ liệu Reference #${idx + 1}" onchange="PP_SESSION.references[${idx}].data_completeness=this.value;markPreprodDirty()">
            <option value="full" ${r.data_completeness === 'full' ? 'selected' : ''}>Đầy đủ bài / video</option>
            <option value="caption_only" ${r.data_completeness === 'caption_only' ? 'selected' : ''}>Chỉ có caption / phụ đề</option>
            <option value="description_only" ${r.data_completeness === 'description_only' ? 'selected' : ''}>Chỉ có mô tả tóm tắt</option>
            <option value="local_dissect" ${r.data_completeness === 'local_dissect' ? 'selected' : ''}>Đã giải phẫu video local</option>
          </select>
          <input type="text" aria-label="Tên Reference #${idx + 1}" value="${esc(r.title || '')}" placeholder="Tên nguồn / video mẫu..." oninput="PP_SESSION.references[${idx}].title=this.value;markPreprodDirty()">
          <button type="button" class="btn btn-sm" style="color:var(--color-danger)" onclick="PP_SESSION.references.splice(${idx},1);savePreprodDraft()">Xoá</button>
        </div>
        <div class="pp-ref-mid-grid">
          <input type="text" aria-label="Link Reference #${idx + 1}" value="${esc(r.url || '')}" placeholder="Link bài viết / video tham khảo (tuỳ chọn)" oninput="PP_SESSION.references[${idx}].url=this.value;markPreprodDirty()">
          <input type="text" aria-label="Đường dẫn video mẫu local #${idx + 1}" value="${esc(r.local_path || '')}" placeholder="File mẫu local .mp4 (để bóc Beat Sheet dissect)" oninput="PP_SESSION.references[${idx}].local_path=this.value;markPreprodDirty()">
          <button type="button" class="btn btn-sm" onclick="runDissectForPreprodRef(${idx})">Lấy Beat Sheet</button>
        </div>
        <div class="pp-two-col">
          <input type="text" aria-label="Quan sát Reference #${idx + 1}" value="${esc(r.observation || '')}" placeholder="Điều quan sát được / phần muốn học (không bịa chi tiết khi chỉ có caption)..." oninput="PP_SESSION.references[${idx}].observation=this.value;markPreprodDirty()">
          <input type="text" aria-label="Cảnh áp dụng Reference #${idx + 1}" value="${esc((r.apply_to_scenes || []).join(', '))}" placeholder="Cảnh áp dụng (vd: hook, measure)" oninput="PP_SESSION.references[${idx}].apply_to_scenes=this.value.split(',').map(x=>x.trim()).filter(Boolean);markPreprodDirty()">
        </div>
        ${ds ? `
          <div style="margin-top:8px;padding:8px 10px;border-radius:var(--radius-sm);background:var(--color-surface);border:1px solid var(--color-hairline);font-size:var(--text-xs);color:var(--color-ink-secondary);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <span><strong>Beat Sheet:</strong> ${ds.duration_sec}s · <code>${esc(ds.edit_mode)}</code> · ${ds.cuts_per_minute} cuts/phút · ASL ${ds.avg_shot_seconds}s · Bảng màu: ${(ds.palette || []).join(', ')}</span>
            ${ds.contact_sheet_url ? `<a class="btn btn-sm" href="${esc(ds.contact_sheet_url)}" target="_blank">Xem Contact Sheet ${EXT_SVG}</a>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('') : `<div style="font-size:var(--text-xs);color:var(--color-ink-muted)">Chưa gắn Reference nào (Link là tuỳ chọn — có thể thêm nguồn số liệu hoặc video mẫu để học nhịp).</div>`;

  const assets = PP_SESSION.shared_assets || [];
  const aBox = document.getElementById('ppSharedAssetsContainer');
  aBox.innerHTML = assets.length ? assets.map((a, idx) => `
    <div class="pp-shared-row">
      <input type="text" aria-label="Tên tài sản chung #${idx + 1}" value="${esc(a.name || '')}" placeholder="Tên đạo cụ/nhân vật" oninput="PP_SESSION.shared_assets[${idx}].name=this.value;markPreprodDirty()">
      <input type="text" aria-label="Đường dẫn tài sản chung #${idx + 1}" value="${esc(a.path || '')}" placeholder="Đường dẫn file local" oninput="PP_SESSION.shared_assets[${idx}].path=this.value;markPreprodDirty()">
      <input type="text" aria-label="Ghi chú nhất quán #${idx + 1}" value="${esc(a.continuity_note || '')}" placeholder="Điểm phải giữ qua các cảnh (màu đạo cụ, hướng sáng...)" oninput="PP_SESSION.shared_assets[${idx}].continuity_note=this.value;markPreprodDirty()">
      <label class="btn btn-sm" style="cursor:pointer"><span>Chọn tệp</span><input type="file" accept=".png,.jpg,.jpeg,.webp,.mp4" style="display:none" onchange="uploadSharedAssetFile(${idx}, this.files[0])"></label>
      <button type="button" class="btn btn-sm" style="color:var(--color-danger)" onclick="PP_SESSION.shared_assets.splice(${idx},1);savePreprodDraft()">Xoá</button>
    </div>
  `).join('') : `<div style="font-size:var(--text-xs);color:var(--color-ink-muted)">Chưa khai báo tài sản chung (thêm khi nhiều cảnh cùng dùng 1 sơ đồ gốc, đạo cụ hoặc nhân vật).</div>`;
}

function addPreprodRef() {
  if (!PP_SESSION) return;
  PP_SESSION.references = PP_SESSION.references || [];
  PP_SESSION.references.push({
    id: 'ref-' + (PP_SESSION.references.length + 1),
    role: 'style_sample',
    title: '',
    url: '',
    local_path: '',
    data_completeness: 'caption_only',
    observation: '',
    apply_to_scenes: [],
    allowed_in_production: false,
  });
  markPreprodDirty();
  renderPreprodBriefAndRefs();
}

function addPreprodSharedAsset() {
  if (!PP_SESSION) return;
  PP_SESSION.shared_assets = PP_SESSION.shared_assets || [];
  const n = PP_SESSION.shared_assets.length + 1;
  PP_SESSION.shared_assets.push({
    id: 'shared-' + n,
    name: 'Đạo cụ / Sơ đồ #' + n,
    path: '',
    continuity_note: '',
    allowed_in_production: true,
  });
  markPreprodDirty();
  renderPreprodBriefAndRefs();
}

async function uploadSharedAssetFile(idx, file) {
  if (!file || !PP_SESSION) return;
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (j.ok) {
    PP_SESSION.shared_assets[idx].path = j.path;
    await savePreprodDraft();
  }
}

async function savePreprodBriefAndRefs() {
  await savePreprodDraft(false);
}

async function runDissectForPreprodRef(idx) {
  if (!PP_SESSION) return;
  await savePreprodDraft(true);
  const r = PP_SESSION.references[idx];
  if (!r || !r.local_path) {
    showToast('Hãy nhập đường dẫn file video .mp4 local trước khi lấy Beat Sheet');
    return;
  }
  showToast('Đang chạy vidgen dissect phân tích nhịp cắt & bảng màu...');
  const res = await fetch('/api/preprod/dissect-ref', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, ref_id: r.id, video_path: r.local_path }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không phân tích được video mẫu');
    return;
  }
  applyPreprodSession(j.session, PP_VIEW_REV_ID);
  showToast('Đã gắn Beat Sheet vào Reference');
}

function copyPreprodBriefForAi() {
  if (!PP_SESSION) return;
  const b = PP_SESSION.brief || {};
  const refs = (PP_SESSION.references || []).map(r =>
    `- [${r.role} | dữ liệu=${r.data_completeness}] ${r.title} (${r.url || r.local_path || 'không link'}): ${r.observation}`
  ).join('\n');
  const txt = [
    `Hãy viết danh sách cảnh JSON (mảng scenes cho project.json của Vidempire) từ Brief tiền kỳ sau:`,
    `- Tiêu đề: ${PP_SESSION.title}`,
    `- Chế độ: ${PP_SESSION.brand_mode} (template: ${PP_SESSION.template}, khung ${PP_SESSION.aspect})`,
    `- Chủ đề: ${b.topic || ''}`,
    `- Người xem: ${b.audience || ''}`,
    `- Thông điệp cốt lõi: ${b.message || ''}`,
    `- Thời lượng mục tiêu: ~${b.target_duration_sec || 40} giây`,
    refs ? `- Reference tham khảo:\n${refs}` : '',
    `Yêu cầu mỗi phần tử gồm: id, kind, title, narration (tiếng Việt tự nhiên), visual_note (mô tả vật thể & biến đổi khớp lời đọc), expected_duration_sec.`,
  ].filter(Boolean).join('\n');
  copyText(txt, 'Đã chép Brief chuẩn để gửi AI sinh kịch bản phân cảnh');
}

/* ---------------- Sub-tab 3: Scratch Voice & Animatic Trigger ---------------- */
function renderPreprodVoiceConfig() {
  if (!PP_SESSION) return;
  const vc = PP_SESSION.voice_config || {};
  const mode = vc.mode || 'uploaded_per_scene';
  document.getElementById('ppVoiceMode').value = mode;
  document.getElementById('ppFullTrackBox').style.display = mode === 'uploaded_full_track' ? 'block' : 'none';
  document.getElementById('ppLocalVoiceBox').style.display = mode === 'local_clone' ? 'block' : 'none';
  document.getElementById('ppFullTrackPath').value = vc.full_track_path || '';

  if (vc.voice_id) {
    const vs = document.getElementById('ppLocalVoiceSel');
    if ([...vs.options].some(o => o.value === vc.voice_id)) vs.value = vc.voice_id;
  }
  if (vc.engine) document.getElementById('ppLocalEngineSel').value = vc.engine;

  renderFullTrackMarkersEditor();
  if (mode === 'local_clone') {
    checkPreprodLocalVoice();
  }
}

function onChangePreprodVoiceMode() {
  if (!PP_SESSION) return;
  PP_SESSION.voice_config = PP_SESSION.voice_config || {};
  PP_SESSION.voice_config.mode = document.getElementById('ppVoiceMode').value;
  markPreprodDirty();
  renderPreprodVoiceConfig();
  renderPreprodDiagnostics();
}

function onEditFullTrackPath(val) {
  if (!PP_SESSION) return;
  PP_SESSION.voice_config = PP_SESSION.voice_config || {};
  PP_SESSION.voice_config.full_track_path = val.trim() || null;
  markPreprodDirty();
}

function renderFullTrackMarkersEditor() {
  if (!PP_SESSION) return;
  const box = document.getElementById('ppFullTrackMarkersTable');
  const scenes = PP_SESSION.scenes || [];
  const existing = {};
  ((PP_SESSION.voice_config && PP_SESSION.voice_config.full_track_markers) || []).forEach(m => {
    existing[m.scene_id] = m;
  });
  let cur = 0;
  const rows = scenes.map((s, idx) => {
    const d = Number(s.expected_duration_sec || 6);
    const m = existing[s.id] || { start_sec: cur, end_sec: Number((cur + d).toFixed(1)) };
    cur = Number(m.end_sec);
    return `
      <div style="display:grid;grid-template-columns:150px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;margin-top:6px">
        <code class="tabular">${esc(s.id)}</code>
        <input type="text" aria-label="Giây bắt đầu cảnh ${esc(s.id)}" class="tabular" value="${esc(m.start_sec)}" placeholder="Bắt đầu (s)" oninput="updateFullTrackMarker('${esc(s.id)}','start_sec',this.value)">
        <input type="text" aria-label="Giây kết thúc cảnh ${esc(s.id)}" class="tabular" value="${esc(m.end_sec)}" placeholder="Kết thúc (s)" oninput="updateFullTrackMarker('${esc(s.id)}','end_sec',this.value)">
      </div>
    `;
  });
  box.innerHTML = `<div style="font-size:var(--text-xs);color:var(--color-ink-secondary)">Mốc cắt track (giây bắt đầu → giây kết thúc mỗi cảnh; để trống sẽ tự chia theo độ dài lời đọc):</div>` + rows.join('');
}

function updateFullTrackMarker(sceneId, field, val) {
  if (!PP_SESSION) return;
  PP_SESSION.voice_config = PP_SESSION.voice_config || {};
  const list = PP_SESSION.voice_config.full_track_markers || [];
  let item = list.find(x => x.scene_id === sceneId);
  if (!item) {
    item = { scene_id: sceneId, start_sec: 0, end_sec: 5 };
    list.push(item);
  }
  item[field] = Number(val || 0);
  PP_SESSION.voice_config.full_track_markers = list;
  markPreprodDirty();
}

async function uploadPreprodFullTrack(file) {
  if (!file || !PP_SESSION) return;
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (!j.ok) {
    showToast('Lỗi tải track audio: ' + (j.error || ''));
    return;
  }
  PP_SESSION.voice_config = PP_SESSION.voice_config || {};
  PP_SESSION.voice_config.mode = 'uploaded_full_track';
  PP_SESSION.voice_config.full_track_path = j.path;
  document.getElementById('ppFullTrackPath').value = j.path;
  await savePreprodDraft();
}

async function checkPreprodLocalVoice() {
  const voice_id = document.getElementById('ppLocalVoiceSel').value;
  const engine = document.getElementById('ppLocalEngineSel').value;
  if (PP_SESSION) {
    PP_SESSION.voice_config = PP_SESSION.voice_config || {};
    PP_SESSION.voice_config.voice_id = voice_id;
    PP_SESSION.voice_config.engine = engine;
  }

  const profiles = (DATA && DATA.voice_studio && DATA.voice_studio.clone_profiles) || [];
  const p = profiles.find(x => x.voice_id === voice_id);
  const sBox = document.getElementById('ppVoiceSampleBox');
  if (p && p.prompt_audio_url) {
    sBox.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:var(--text-xs)">
        <strong>Mẫu nghe thử trực tiếp (${esc(p.display_name)}):</strong>
        <audio class="audio-compact" controls preload="none" src="${esc(p.prompt_audio_url)}" style="max-width:280px"></audio>
        ${p.official_demo_url ? `<a href="${esc(p.official_demo_url)}" target="_blank" rel="noopener">Mẫu gốc chính thức ${EXT_SVG}</a>` : ''}
      </div>
    `;
  } else {
    sBox.innerHTML = '';
  }

  const res = await fetch(`/api/preprod/voice-check?engine=${encodeURIComponent(engine)}&voice_id=${encodeURIComponent(voice_id)}`);
  const chk = await res.json();
  if (PP_SESSION) {
    PP_SESSION.diagnostics = PP_SESSION.diagnostics || {};
    PP_SESSION.diagnostics.voice_readiness = chk;
    renderPreprodDiagnostics();
  }
  const badge = document.getElementById('ppVoiceCheckBadge');
  if (chk.ready) {
    badge.innerHTML = `<div class="pp-alert info" style="margin:0">${esc(chk.message)}</div>`;
  } else {
    badge.innerHTML = `<div class="pp-alert warn" style="margin:0"><strong>${esc(chk.message)}</strong><br>${esc(chk.fallback_hint || '')}</div>`;
  }
}

async function runPreprodLocalVoiceSynth() {
  if (!PP_SESSION) return;
  await savePreprodDraft(true);
  const voice_id = document.getElementById('ppLocalVoiceSel').value;
  const engine = document.getElementById('ppLocalEngineSel').value;
  toggleConsole(true);
  const res = await fetch('/api/preprod/voice-local', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, voice_id, engine }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Chưa sẵn sàng tổng hợp giọng local');
    checkPreprodLocalVoice();
    return;
  }
  watchJobById(j.job, () => loadPreprodSession(PP_SESSION.slug, PP_VIEW_REV_ID));
}

async function saveAndRenderPreprod() {
  const saved = await savePreprodDraft(true);
  if (saved) await triggerPreprodRender();
}

async function triggerPreprodRender() {
  if (!PP_SESSION) return;
  if (PP_SESSION.voice_config && PP_SESSION.voice_config.mode === 'uploaded_full_track') {
    const fVal = document.getElementById('ppFullTrackPath').value.trim();
    if (fVal) PP_SESSION.voice_config.full_track_path = fVal;
  }
  if (PP_DIRTY) {
    const ok = await savePreprodDraft(true);
    if (!ok) return;
  }
  toggleConsole(true);
  const slug = PP_SESSION.slug;
  const res = await fetch('/api/preprod/render', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không tạo được bản nháp Animatic');
    return;
  }
  const createdRev = j.revision_id;
  if (j.session) applyPreprodSession(j.session, PP_VIEW_REV_ID);
  if (j.job) {
    watchJobById(j.job, async () => {
      await loadPreprodSession(slug, createdRev);
      showToast(`Đã cập nhật kết quả bản nháp ${createdRev}`);
    });
  }
}

/* ---------------- Sub-tab 4: Approval, Handoff Bundle, Diff & Metrics ---------------- */
async function approveCurrentRevision() {
  if (!PP_SESSION || !PP_VIEW_REV_ID) return;
  await flushPreprodDirtyDraft();
  const res = await fetch('/api/preprod/approve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: PP_SESSION.slug, revision_id: PP_VIEW_REV_ID, approve_all_scenes: true }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Chưa thể chốt phiên bản này');
    return;
  }
  DATA.preprod.sessions = j.sessions || DATA.preprod.sessions;
  applyPreprodSession(j.session, PP_VIEW_REV_ID);
  showToast(`Đã chốt bản ${PP_VIEW_REV_ID} — mở Mục 4 để xuất gói bàn giao sang vidgen`);
}

async function runPreprodHandoff(applyToSource = false) {
  if (!PP_SESSION) return;
  await flushPreprodDirtyDraft();
  const res = await fetch('/api/preprod/handoff', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: PP_SESSION.slug,
      revision_id: PP_SESSION.approved_revision_id,
      apply_to_source: applyToSource,
    }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Chưa thể xuất gói bàn giao');
    return;
  }

  const f = j.files || {};
  const pl = j.plan || {};
  const df = j.diff || {};
  const paidWarn = pl.uncached_paid_count > 0
    ? `<div class="pp-alert warn"><strong>Cảnh báo chi phí API (${pl.uncached_paid_count} lượt gọi có tính phí chưa cache):</strong> Cần người dùng phê duyệt riêng trước khi chạy <code>vidgen build</code> thật.</div>`
    : `<div class="pp-alert info"><strong>An toàn chi phí (0đ):</strong> 0 lượt gọi API trả phí mới trong kế hoạch sản xuất.</div>`;

  document.getElementById('ppHandoffResultBox').innerHTML = `
    ${paidWarn}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <a class="btn btn-sm" href="${esc(f.project_json_url || '#')}" target="_blank">project.json (Handoff) ${EXT_SVG}</a>
      <a class="btn btn-sm" href="${esc(f.storyboard_md_url || '#')}" target="_blank">STORYBOARD.md ${EXT_SVG}</a>
      <a class="btn btn-sm" href="${esc(f.open_notes_md_url || '#')}" target="_blank">OPEN-NOTES.md ${EXT_SVG}</a>
      <a class="btn btn-sm" href="${esc(f.plan_json_url || '#')}" target="_blank">plan.json ${EXT_SVG}</a>
      <button type="button" class="btn btn-sm" onclick="copyText(${JSON.stringify(j.storyboard_markdown || '')}, 'Đã chép STORYBOARD.md')">Copy Storyboard MD</button>
    </div>

    <div class="pp-subbox" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
        <strong style="font-size:var(--text-sm)">So sánh thay đổi trước khi ghi vào <code>${esc(j.source_project_path)}</code>:</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${j.applied_to_source
            ? `<span class="badge badge-ok">Đã cập nhật vào ${esc(j.source_project_path)}</span>
               <button type="button" class="btn btn-sm btn-primary" onclick="jumpToProject('${esc(PP_SESSION.slug)}')">Mở trong Bàn Gen Video →</button>`
            : `<button type="button" class="btn btn-ok btn-sm" onclick="runPreprodHandoff(true)">Xác nhận ghi cập nhật vào ${esc(j.source_project_path)}</button>`}
        </div>
      </div>
      <ul style="margin:4px 0 8px;padding-left:18px;font-size:var(--text-xs);color:var(--color-ink-secondary)">
        ${(df.summary || []).map(line => `<li>${esc(line)}</li>`).join('')}
      </ul>
      ${df.unified_diff ? `<details><summary style="cursor:pointer;font-size:var(--text-xs);font-weight:600;color:var(--color-voice)">Xem chi tiết Unified Diff JSON</summary><pre class="log-pre" style="height:160px;margin-top:6px">${esc(df.unified_diff)}</pre></details>` : ''}
    </div>

    <details open>
      <summary style="cursor:pointer;font-weight:600;font-size:var(--text-sm)">Báo cáo <code>vidgen plan</code> trên gói sản xuất</summary>
      <pre class="log-pre" style="height:165px;margin-top:6px">${esc(pl.report_text || '')}</pre>
    </details>
  `;

  if (applyToSource) {
    await loadBootstrap(false);
    await loadPreprodSession(PP_SESSION.slug, PP_VIEW_REV_ID);
    showToast(`Đã cập nhật ${j.source_project_path} và sẵn sàng dựng trong Gen Video`);
  } else {
    showToast(`Đã xuất gói bàn giao từ bản ${j.revision_id} — kiểm tra Diff trước khi ghi vào project nguồn`);
  }
}

function renderPreprodHandoffAndMetrics() {
  if (!PP_SESSION) return;
  const appRev = PP_SESSION.approved_revision_id;
  document.getElementById('ppHandoffStatusLine').innerHTML = appRev
    ? `Đang khóa bản chốt <strong><code>${esc(appRev)}</code></strong> — sẵn sàng xuất gói bàn giao sang <code>vidgen</code>.`
    : `Chưa có bản nháp nào được bấm <strong>Chốt</strong>. Hãy phát kiểm tra bản nháp ở trên rồi bấm <strong>Chốt bản đang xem</strong>.`;

  const m = PP_SESSION.metrics || {};
  const cov = (PP_SESSION.diagnostics && PP_SESSION.diagnostics.coverage) || {};
  document.getElementById('ppMetricsBox').innerHTML = `
    <div class="pp-metrics-grid">
      <div class="pp-subbox">
        <div class="ledger-val">${m.minutes_to_first_animatic != null ? m.minutes_to_first_animatic + ' phút' : '—'}</div>
        <div class="ledger-lbl" style="margin-top:4px">Từ lúc mở Brief tới Animatic đầu tiên</div>
      </div>
      <div class="pp-subbox">
        <div class="ledger-val">${m.render_count || 0} bản</div>
        <div class="ledger-lbl" style="margin-top:4px">Số phiên bản nháp đã dựng</div>
      </div>
      <div class="pp-subbox">
        <div class="ledger-val">${m.post_review_edit_cycles || 0} lượt</div>
        <div class="ledger-lbl" style="margin-top:4px">Lượt quay lại sửa lời/hình sau duyệt</div>
      </div>
      <div class="pp-subbox">
        <div class="ledger-val">${cov.existing_visual_scenes || 0}/${cov.total_scenes || 0} hình · ${cov.existing_audio_scenes || 0}/${cov.total_scenes || 0} voice</div>
        <div class="ledger-lbl" style="margin-top:4px">Cảnh tận dụng hình &amp; voice có sẵn</div>
      </div>
    </div>
  `;
}

/* ========================================================================
 * PERSISTENT LEFT-RAIL AUDIO AUDITION MONITOR & STAGE PRECISION TRANSPORT
 * ======================================================================== */
let activeAuditionEl = null;

function fmtTc(sec, withHundredths = false) {
  const s = Math.max(0, Number(sec) || 0);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = Math.floor(s % 60);
  if (withHundredths) {
    const cs = String(Math.floor((s - Math.floor(s)) * 100)).padStart(2, '0');
    return `${mm}:${String(ss).padStart(2, '0')}.${cs}`;
  }
  return `${mm}:${String(ss).padStart(2, '0')}`;
}

function bindAuditionMonitor(audioEl, label) {
  if (!audioEl) return;
  if (activeAuditionEl && activeAuditionEl !== audioEl) {
    try { activeAuditionEl.pause(); } catch (_) {}
  }
  activeAuditionEl = audioEl;
  const box = document.getElementById('railAudioMonitor');
  const lbl = document.getElementById('railAudioLabel');
  const fill = document.getElementById('railAudioFill');
  const tm = document.getElementById('railAudioTime');
  if (!box) return;

  box.style.display = 'block';
  if (lbl) lbl.textContent = label || 'Đang phát mẫu';
  const upd = () => {
    if (activeAuditionEl !== audioEl) return;
    const cur = audioEl.currentTime || 0;
    const dur = isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
    if (fill) fill.style.width = dur > 0 ? `${Math.min(100, (cur / dur) * 100).toFixed(1)}%` : '0%';
    if (tm) tm.textContent = `${fmtTc(cur)} / ${fmtTc(dur)}`;
  };
  audioEl.addEventListener('timeupdate', upd);
  audioEl.addEventListener('loadedmetadata', upd);
  audioEl.addEventListener('ended', () => {
    if (activeAuditionEl === audioEl) {
      if (fill) fill.style.width = '100%';
      setTimeout(() => {
        if (activeAuditionEl === audioEl && audioEl.paused) box.style.display = 'none';
      }, 900);
    }
  });
  upd();
}

function stopActiveAudition() {
  if (currentSfxAudio) {
    try { currentSfxAudio.pause(); } catch (_) {}
    currentSfxAudio = null;
  }
  if (activeAuditionEl) {
    try { activeAuditionEl.pause(); } catch (_) {}
    activeAuditionEl = null;
  }
  const box = document.getElementById('railAudioMonitor');
  if (box) box.style.display = 'none';
}

function seekActiveAudition(ev) {
  if (!activeAuditionEl || !isFinite(activeAuditionEl.duration) || activeAuditionEl.duration <= 0) return;
  const rect = ev.currentTarget.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
  activeAuditionEl.currentTime = ratio * activeAuditionEl.duration;
}

document.addEventListener('play', (ev) => {
  const t = ev.target;
  if (t && t.tagName === 'AUDIO') {
    if (currentSfxAudio && currentSfxAudio !== t) {
      try { currentSfxAudio.pause(); } catch (_) {}
      currentSfxAudio = null;
    }
    const srcName = decodeURIComponent((t.currentSrc || t.src || '').split('/').pop() || 'Audio mẫu');
    bindAuditionMonitor(t, srcName);
  }
}, true);

function renderStageAbBar() {
  const bar = document.getElementById('stageAbBar');
  if (!bar) return;
  if (!stageAbSources || stageAbSources.length < 2) {
    bar.style.display = 'none';
    bar.innerHTML = '';
    return;
  }
  bar.style.display = 'flex';
  bar.innerHTML = stageAbSources.map((s, idx) => `
    <button type="button" class="stage-ab-pill ${idx === stageActiveAbIdx ? 'active' : ''}" onclick="switchStageAbSource(${idx})">${esc(s.label)}</button>
  `).join('');
}

function switchStageAbSource(idx) {
  const item = stageAbSources[idx];
  if (!item || !item.url) return;
  stageActiveAbIdx = idx;
  renderStageAbBar();

  const vid = document.getElementById('stageVideo');
  const staticImg = document.getElementById('stageStaticImg');
  if (item.is_image) {
    if (vid) {
      vid.pause();
      vid.style.display = 'none';
    }
    if (staticImg) {
      staticImg.src = item.url;
      staticImg.style.display = 'block';
    }
    return;
  }
  if (staticImg) {
    staticImg.style.display = 'none';
  }
  if (vid) {
    const prevTime = vid.currentTime || 0;
    const wasPaused = vid.paused;
    vid.style.display = 'block';
    vid.src = item.url;
    vid.addEventListener('loadedmetadata', function onMeta() {
      vid.removeEventListener('loadedmetadata', onMeta);
      if (item.preserve_time && isFinite(vid.duration) && prevTime < vid.duration) {
        vid.currentTime = prevTime;
      }
      if (!wasPaused) vid.play().catch(() => {});
    });
  }
  renderProQuickSourceSwitch();
}

function renderStageCueBar(cues) {
  const bar = document.getElementById('stageCueBar');
  if (!bar) return;
  if (!Array.isArray(cues) || !cues.length) {
    bar.style.display = 'none';
    bar.innerHTML = '';
    return;
  }
  bar.style.display = 'flex';
  bar.innerHTML = cues.map(c => `
    <button type="button" class="stage-cue-pill tabular" onclick="seekStageTo(${Number(c.time || 0).toFixed(2)}, true)">${esc(c.label)} · ${Number(c.time || 0).toFixed(1)}s</button>
  `).join('');
}

function stepStageFrame(deltaFrames) {
  const vid = document.getElementById('stageVideo');
  if (!vid || !vid.src) return;
  vid.pause();
  const next = Math.max(0, (vid.currentTime || 0) + (deltaFrames / 30));
  vid.currentTime = isFinite(vid.duration) ? Math.min(vid.duration, next) : next;
}

function setStagePlaybackRate(rate) {
  const vid = document.getElementById('stageVideo');
  if (!vid) return;
  vid.playbackRate = rate;
  document.querySelectorAll('.stage-mini-btn[data-rate]').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.rate) === rate);
  });
}

function seekStageTo(sec, play = false) {
  const vid = document.getElementById('stageVideo');
  const staticImg = document.getElementById('stageStaticImg');
  if (staticImg && staticImg.style.display !== 'none' && stageAbSources.length) {
    switchStageAbSource(0);
  }
  if (!vid || !vid.src) return;
  const target = Math.max(0, Number(sec) || 0);
  if (vid.readyState >= 1) {
    vid.currentTime = isFinite(vid.duration) ? Math.min(vid.duration, target) : target;
    if (play) vid.play().catch(() => {});
  } else {
    vid.addEventListener('loadedmetadata', function onReady() {
      vid.removeEventListener('loadedmetadata', onReady);
      vid.currentTime = isFinite(vid.duration) ? Math.min(vid.duration, target) : target;
      if (play) vid.play().catch(() => {});
    });
  }
}

(function bindStageVideoTelemetry() {
  const vid = document.getElementById('stageVideo');
  if (!vid) return;
  const onTick = () => {
    const cur = vid.currentTime || 0;
    const dur = isFinite(vid.duration) && vid.duration > 0
      ? vid.duration
      : ((PE_DETAIL && PE_DETAIL.project && PE_DETAIL.project.edited_duration) || 0);
    const tcEl = document.getElementById('stageTimecode');
    if (tcEl) tcEl.textContent = `${fmtTc(cur, true)} / ${fmtTc(dur, true)}`;

    const peReadout = document.getElementById('peTlTimeReadout');
    if (peReadout && PE_DETAIL && PE_DETAIL.project) {
      const peDur = PE_DETAIL.project.edited_duration || dur || 1;
      peReadout.textContent = `${fmtTc(cur, true)} / ${fmtTc(peDur, true)}`;
      const ph = document.getElementById('pePlayhead');
      if (ph) {
        const p = Math.max(0, Math.min(1, cur / Math.max(0.1, peDur)));
        ph.style.setProperty('--pe-progress', p.toFixed(4));
      }
    }
  };
  vid.addEventListener('timeupdate', onTick);
  vid.addEventListener('loadedmetadata', onTick);
  vid.addEventListener('seeked', onTick);
})();

/* ========================================================================
 * COMMAND PALETTE (Ctrl+K / Quick Search Across All Pillars)
 * ======================================================================== */
let cmdPaletteItems = [];
let cmdActiveIndex = 0;

function buildCommandPaletteCatalog(query = '') {
  if (!DATA) return [];
  const q = query.trim().toLowerCase();
  const all = [];

  const quick = [
    { group: 'Lối tắt bàn làm việc', title: 'Mở Pro Edit Studio (Claude Code × Higgsfield)', sub: 'Pro Edit', run: () => switchMainTab('proedit') },
    { group: 'Lối tắt bàn làm việc', title: 'Mở Tiền kỳ, Storyboard & Animatic 0đ', sub: 'Tiền kỳ', run: () => switchMainTab('preprod') },
    { group: 'Lối tắt bàn làm việc', title: 'Mở Bàn Tạo Video (Gen Video · Bespoke)', sub: '1. Gen Video', run: () => switchMainTab('vidgen', 'projects') },
    { group: 'Lối tắt bàn làm việc', title: 'Mở Phòng Thu Giọng 48 kHz & Clone 0-shot', sub: '2. Phòng thu giọng', run: () => switchMainTab('voice', 'synth') },
    { group: 'Lối tắt bàn làm việc', title: 'Mở Bàn Hậu Kỳ Autopilot & Tải URL', sub: '3. Hậu kỳ & SFX', run: () => switchMainTab('edit', 'workbench') },
    { group: 'Lối tắt bàn làm việc', title: 'Kiểm tra phần cứng & Doctor toàn hệ thống', sub: 'System Doctor', run: () => { switchMainTab('skills'); refreshDoctor(); } },
  ];
  all.push(...quick);

  ((DATA.pro_edit && DATA.pro_edit.projects) || []).forEach(p => {
    const lc = p.layers_count != null ? p.layers_count : p.vfx_count;
    all.push({
      group: 'Dự án Pro Edit (Claude × Higgsfield)',
      title: p.title,
      sub: `${p.profile} · ${lc} lớp`,
      run: () => { switchMainTab('proedit'); loadProEditProject(p.id, true); },
    });
  });

  ((DATA.vidgen && DATA.vidgen.projects) || []).forEach(p => {
    all.push({
      group: 'Dự án Gen Video (projects/*/project.json)',
      title: `${p.title} (${p.slug})`,
      sub: p.template,
      run: () => jumpToProject(p.slug),
    });
  });

  ((DATA.voice_studio && DATA.voice_studio.clone_profiles) || []).forEach(v => {
    all.push({
      group: 'Hồ sơ giọng Clone 48 kHz (Enter để ghim & mở)',
      title: `${v.display_name} (${v.voice_id})`,
      sub: `${v.accent || ''} · ${v.version_tag || '48kHz'}`,
      run: () => { setPinnedVoice(v.voice_id); switchMainTab('voice', 'voices'); },
    });
  });

  ((DATA.edit_studio && DATA.edit_studio.sfx) || []).forEach(s => {
    all.push({
      group: 'Hiệu ứng âm thanh SFX 48 kHz (Enter để nghe)',
      title: `${s.id} — ${s.desc}`,
      sub: `${s.category} · ${s.duration.toFixed(2)}s`,
      run: () => playSfxUrl(s.url, s.gain, `SFX: ${s.id}`),
    });
  });

  const filtered = q
    ? all.filter(it => (`${it.title} ${it.sub} ${it.group}`).toLowerCase().includes(q))
    : all.slice(0, 22);
  return filtered.slice(0, 36);
}

function openCommandPalette() {
  const dlg = document.getElementById('cmdPaletteDialog');
  const inp = document.getElementById('cmdPaletteInput');
  if (!dlg) return;
  if (!dlg.open) dlg.showModal();
  if (inp) {
    inp.value = '';
    setTimeout(() => inp.focus(), 10);
  }
  cmdActiveIndex = 0;
  renderCommandPalette('');
}

function closeCommandPalette() {
  const dlg = document.getElementById('cmdPaletteDialog');
  if (dlg && dlg.open) dlg.close();
}

function renderCommandPalette(query = '') {
  cmdPaletteItems = buildCommandPaletteCatalog(query);
  if (cmdActiveIndex >= cmdPaletteItems.length) cmdActiveIndex = 0;
  const box = document.getElementById('cmdPaletteResults');
  if (!box) return;
  if (!cmdPaletteItems.length) {
    box.innerHTML = `<div style="padding:18px 12px;font-size:var(--text-sm);color:var(--color-ink-muted)">Không tìm thấy kết quả khớp từ khoá.</div>`;
    return;
  }
  let lastGrp = '';
  const html = [];
  cmdPaletteItems.forEach((it, idx) => {
    if (it.group !== lastGrp) {
      lastGrp = it.group;
      html.push(`<div class="cmd-group-lbl">${esc(lastGrp)}</div>`);
    }
    html.push(`
      <button type="button" role="option" aria-selected="${idx === cmdActiveIndex}" class="cmd-item ${idx === cmdActiveIndex ? 'active' : ''}" onclick="runCommandPaletteItem(${idx})">
        <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.title)}</span>
        <span class="cmd-item-sub mono">${esc(it.sub)}</span>
      </button>
    `);
  });
  box.innerHTML = html.join('');
}

function runCommandPaletteItem(idx) {
  const item = cmdPaletteItems[idx];
  closeCommandPalette();
  if (item && typeof item.run === 'function') item.run();
}

(function bindCommandPaletteEvents() {
  const dlg = document.getElementById('cmdPaletteDialog');
  const inp = document.getElementById('cmdPaletteInput');
  if (dlg) {
    dlg.addEventListener('click', (ev) => {
      if (ev.target === dlg) closeCommandPalette();
    });
  }
  if (inp) {
    inp.addEventListener('input', () => {
      cmdActiveIndex = 0;
      renderCommandPalette(inp.value);
    });
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        if (cmdPaletteItems.length) {
          cmdActiveIndex = (cmdActiveIndex + 1) % cmdPaletteItems.length;
          renderCommandPalette(inp.value);
        }
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (cmdPaletteItems.length) {
          cmdActiveIndex = (cmdActiveIndex - 1 + cmdPaletteItems.length) % cmdPaletteItems.length;
          renderCommandPalette(inp.value);
        }
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        runCommandPaletteItem(cmdActiveIndex);
      }
    });
  }
  document.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      openCommandPalette();
    }
  });
})();

/* ========================================================================
 * PRO EDIT STUDIO — CLAUDE CODE HEAVY-VFX × HIGGSFIELD CINEMA STUDIO V4
 * ======================================================================== */
let PE_CURRENT_ID = null;
let PE_DETAIL = null;
let PE_DIRTY = false;

const VFX_EFFECT_OPTIONS = [
  { id: 'hud_track', label: 'hud_track (Khung ngắm AI bám chủ thể)' },
  { id: 'counter_card', label: 'counter_card (Thẻ kính mờ đếm số)' },
  { id: 'freeze_cutout', label: 'freeze_cutout (Tách người + Viền giấy)' },
  { id: 'impact_shake', label: 'impact_shake (Rung chấn dậm nhịp)' },
  { id: 'rgb_glitch', label: 'rgb_glitch (Tách kênh màu RGB)' },
];

const VFX_ACCENTS = ['cyan', 'amber', 'emerald', 'crimson', 'gold', 'violet'];

function setProEditDirty(dirty) {
  PE_DIRTY = !!dirty;
  const b = document.getElementById('peDirtyBadge');
  if (b) b.style.display = PE_DIRTY ? 'inline-flex' : 'none';
}

function initProEditTab() {
  const PE = (DATA && DATA.pro_edit) || { archetypes: [], projects: [], higgsfield: {} };
  const E = (DATA && DATA.edit_studio) || { profiles: [], luts: [], caption_styles: [], source_videos: [] };

  const profSel = document.getElementById('peProfileSel');
  if (profSel) {
    profSel.innerHTML = (E.profiles || []).map(p => `<option value="${esc(p.id)}">${esc(p.id)} — ${esc(p.title)}</option>`).join('');
  }
  const lutSel = document.getElementById('peLutSel');
  if (lutSel) {
    lutSel.innerHTML = (E.luts || []).map(l => `<option value="${esc(l.id)}">${esc(l.title)} (${esc(l.id)}.cube)</option>`).join('');
  }
  const capSel = document.getElementById('peCapSel');
  if (capSel) {
    capSel.innerHTML = (E.caption_styles || []).map(c => `<option value="${esc(c.id)}">${esc(c.title)} (${esc(c.id)})</option>`).join('');
  }

  const archSel = document.getElementById('peNewArchetype');
  if (archSel) {
    archSel.innerHTML = (PE.archetypes || []).map(a => `<option value="${esc(a.id)}">${esc(a.title)} [${esc(a.engine_badge)}]</option>`).join('');
    renderProArchetypeHint();
  }
  const vidPick = document.getElementById('peNewVideoPick');
  if (vidPick) {
    vidPick.innerHTML = `<option value="">— Chọn nhanh video nguồn trên máy —</option>` +
      (E.source_videos || []).map(v => `<option value="${esc(v.path)}">${esc(v.label)}</option>`).join('');
  }

  const hf = PE.higgsfield || {};
  const hfKeyEl = document.getElementById('peHfKeyStatus');
  if (hfKeyEl) {
    hfKeyEl.textContent = `HF_KEY: ${hf.hf_key_ready ? 'Đã cấu hình' : 'Chưa đặt (chạy 0đ Preflight)'} · FAL_KEY: ${hf.fal_key_ready ? 'Đã cấu hình' : 'Chưa đặt'}`;
  }
  const hfMod = document.getElementById('hfModelSel');
  if (hfMod) {
    hfMod.innerHTML = (hf.video_models || []).map(m => `<option value="${esc(m.id)}">${esc(m.id)} (${esc(m.endpoint)})</option>`).join('');
  }
  const hfCam = document.getElementById('hfCameraSel');
  if (hfCam) {
    hfCam.innerHTML = (hf.cameras || []).map(c => `<option value="${esc(c.id)}" ${c.id === 'dolly_in' ? 'selected' : ''}>${esc(c.id)} — ${esc((c.desc || '').slice(0, 44))}</option>`).join('');
  }
  const hfOpt = document.getElementById('hfOpticsSel');
  if (hfOpt) {
    hfOpt.innerHTML = (hf.optics || []).map(o => `<option value="${esc(o.id)}">${esc(o.id)} — ${esc((o.desc || '').slice(0, 40))}</option>`).join('');
  }
  const hfSoul = document.getElementById('hfSoulSel');
  if (hfSoul) {
    hfSoul.innerHTML = (hf.soul_presets || []).map(s => `<option value="${esc(s.id)}">${esc(s.id)}</option>`).join('');
  }
  const hfKat = document.getElementById('hfKatanaSel');
  if (hfKat) {
    hfKat.innerHTML = `<option value="">Không gắn Katana Preset</option>` +
      (hf.katana_presets || []).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  }

  populateProEditProjectList(PE.projects || []);
  if (!PE_CURRENT_ID && PE.projects && PE.projects.length) {
    const preferred = PE.projects.find(x => x.id.includes('iphone-air')) || PE.projects[0];
    loadProEditProject(preferred.id, false);
  }
}

function populateProEditProjectList(projects) {
  const sel = document.getElementById('peProjectSelect');
  const bar = document.getElementById('peCaseStudyBar');
  if (sel) {
    sel.innerHTML = projects.map(p => `
      <option value="${esc(p.id)}" ${p.id === PE_CURRENT_ID ? 'selected' : ''}>
        ${p.is_case_study ? '[Mẫu Chuẩn] ' : ''}${esc(p.title)} (${esc(p.profile)} · ${p.edited_duration}s)
      </option>
    `).join('');
  }
  if (bar) {
    bar.innerHTML = projects.map(p => {
      const lc = p.layers_count != null ? p.layers_count : p.vfx_count;
      return `
      <button type="button" class="filter-chip ${p.id === PE_CURRENT_ID ? 'active' : ''}" onclick="loadProEditProject('${esc(p.id)}', true)">
        <span>${esc(p.title)}</span>
        <span class="mono tabular" style="opacity:0.8">${lc} lớp</span>
      </button>
    `;
    }).join('');
  }
}

function renderProArchetypeHint() {
  const PE = (DATA && DATA.pro_edit) || { archetypes: [] };
  const sel = document.getElementById('peNewArchetype');
  const box = document.getElementById('peArchetypeHint');
  if (!sel || !box) return;
  const a = (PE.archetypes || []).find(x => x.id === sel.value) || PE.archetypes[0];
  if (!a) return;
  box.innerHTML = `<strong>Phù hợp:</strong> ${esc(a.best_for)} — ${esc(a.desc)} <code>[${esc((a.vfx_stack || []).join(' · '))}]</code>`;
}

function toggleProEditCreateDrawer(forceState) {
  const d = document.getElementById('peCreateDrawer');
  if (!d) return;
  const show = typeof forceState === 'boolean' ? forceState : (d.style.display === 'none');
  d.style.display = show ? 'block' : 'none';
}

async function submitCreateProEditProject() {
  const archetype = document.getElementById('peNewArchetype').value;
  const video = document.getElementById('peNewVideoPath').value.trim();
  const title = document.getElementById('peNewTitle').value.trim();
  const seed_cues = document.getElementById('peNewSeedCues').checked;
  if (!video) {
    showToast('Hãy chọn hoặc tải lên 1 file video nguồn trước');
    return;
  }
  const res = await fetch('/api/edit-project/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ video, title, archetype, seed_cues }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không khởi tạo được dự án Pro Edit');
    return;
  }
  if (DATA && DATA.pro_edit) DATA.pro_edit.projects = j.projects || DATA.pro_edit.projects;
  const peCnt = document.getElementById('cntProEdit');
  if (peCnt && j.projects) peCnt.textContent = j.projects.length;
  toggleProEditCreateDrawer(false);
  PE_CURRENT_ID = j.id;
  PE_DETAIL = j.detail;
  setProEditDirty(false);
  populateProEditProjectList((DATA && DATA.pro_edit && DATA.pro_edit.projects) || []);
  renderProEditAll();
  syncProEditToStage(false);
  showToast(`Đã tạo dự án Pro Edit: ${j.id}`);
}

async function loadProEditProject(projId, syncStage = true) {
  if (!projId) return;
  const res = await fetch('/api/edit-project?id=' + encodeURIComponent(projId));
  const j = await res.json();
  if (!j.ok || !j.detail) {
    showToast(j.error || 'Không đọc được edit-project.json');
    return;
  }
  PE_CURRENT_ID = projId;
  PE_DETAIL = j.detail;
  setProEditDirty(false);
  populateProEditProjectList((DATA && DATA.pro_edit && DATA.pro_edit.projects) || []);
  renderProEditAll();
  if (syncStage) syncProEditToStage(false);
}

function buildProEditStageCues() {
  if (!PE_DETAIL || !PE_DETAIL.project) return [];
  const P = PE_DETAIL.project;
  const cues = [];
  if (P.hook_behind_text) {
    cues.push({ time: 0.0, label: `Hook 3D: ${P.hook_behind_text}` });
  }
  (P.vfx_cues || []).forEach(v => {
    cues.push({ time: Number(v.time || 0), label: v.title ? `${v.effect}: ${v.title}` : v.effect });
  });
  (P.callouts || []).forEach(c => {
    cues.push({ time: Number(c.timeline_start || 0), label: `Thẻ: ${c.title || 'Callout'}` });
  });
  (P.brolls || []).forEach(b => {
    cues.push({ time: Number(b.timeline_start || 0), label: `B-Roll (${b.mode})` });
  });
  return cues.sort((a, b) => a.time - b.time);
}

function syncProEditToStage(autoplay = false) {
  if (!PE_DETAIL) return;
  const P = PE_DETAIL.project || {};
  const ab = [];
  if (PE_DETAIL.pro_mp4_url) ab.push({ key: 'pro', label: 'Bản Pro', url: PE_DETAIL.pro_mp4_url, preserve_time: true });
  if (PE_DETAIL.raw_mp4_url) ab.push({ key: 'raw', label: 'Bản Gốc', url: PE_DETAIL.raw_mp4_url, preserve_time: false });
  if (PE_DETAIL.compare_mp4_url) ab.push({ key: 'ab', label: 'Song Song A/B', url: PE_DETAIL.compare_mp4_url, preserve_time: true });
  if (PE_DETAIL.safezone_jpg_url) ab.push({ key: 'sz', label: 'Ảnh Safe-Zone', url: PE_DETAIL.safezone_jpg_url, is_image: true });

  const mainUrl = PE_DETAIL.pro_mp4_url || PE_DETAIL.raw_mp4_url;
  if (!mainUrl) return;
  loadStage({
    badge: `PRO EDIT · ${P.profile || 'heavy'} · ${(P.edited_duration || 0).toFixed(1)}s`,
    title: P.title || PE_DETAIL.id,
    desc: PE_DETAIL.case_study_note || `LUT ${P.lut} · Phụ đề ${P.caption_style} · ${(P.vfx_cues || []).length} khối Claude VFX · ${(P.brolls || []).length} khe B-Roll`,
    mp4_url: mainUrl,
    poster_url: PE_DETAIL.hero_frame_url || '',
    mp4_rel_path: PE_DETAIL.pro_mp4_rel || PE_DETAIL.raw_mp4_rel || '',
    ab_sources: ab,
    cues: buildProEditStageCues(),
    autoplay,
  });
  renderProQuickSourceSwitch();
}

function renderProQuickSourceSwitch() {
  const box = document.getElementById('peQuickSourceSwitch');
  if (!box) return;
  if (!stageAbSources || stageAbSources.length < 2) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = stageAbSources.map((s, idx) => `
    <button type="button" class="stage-ab-pill ${idx === stageActiveAbIdx ? 'active' : ''}" onclick="switchStageAbSource(${idx})">${esc(s.label)}</button>
  `).join('');
}

function recomputeProDerivedLocal() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;
  const segs = P.segments || [];
  const starts = [];
  let cur = 0;
  segs.forEach((s, i) => {
    starts.push(Number(cur.toFixed(3)));
    const raw = Math.max(0.05, Number(s.end || 0) - Number(s.start || 0));
    let dur = raw;
    if (s.speed_ramp === 'fast_in_slow') dur = raw * (0.45 / 2.4 + 0.55 / 0.55);
    else if (s.speed_ramp === 'slow_in_fast') dur = raw * (0.50 / 0.6 + 0.50 / 2.5);
    else dur = raw / Math.max(0.25, Math.min(4.0, Number(s.speed || 1.0)));
    const overlap = (i < segs.length - 1 && s.transition && s.transition !== 'cut') ? Math.min(dur * 0.35, Number(s.transition_duration || 0)) : 0;
    cur += Math.max(0.05, dur - overlap);
  });
  P.edited_duration = Number(Math.max(0.2, cur).toFixed(2));
  PE_DETAIL.segment_starts = starts;

  // Local upper-zone collision check (`heavy-viral-styles-2026.md` Rule 1)
  const wins = [];
  if ((P.hook_behind_text || '').trim()) {
    wins.push([0, 2.4, `hook_behind ('${P.hook_behind_text}')`]);
  }
  (P.callouts || []).forEach(c => {
    const t0 = Number(c.timeline_start || 0);
    wins.push([t0, t0 + Number(c.duration || 2.4), `callout '${c.title || 'thẻ chữ'}'`]);
  });
  (P.vfx_cues || []).forEach(v => {
    if (['hud_track', 'counter_card', 'freeze_cutout'].includes(v.effect)) {
      const t0 = Number(v.time || 0);
      wins.push([t0, t0 + Number(v.duration || 1.0), `${v.effect} ('${v.title || v.effect}')`]);
    }
  });
  wins.sort((a, b) => a[0] - b[0]);
  const warns = [];
  for (let i = 0; i < wins.length; i++) {
    for (let j = i + 1; j < wins.length; j++) {
      if (wins[j][0] < wins[i][1] - 0.08 && wins[i][0] < wins[j][1] - 0.08) {
        warns.push(`Trùng lớp đồ hoạ nửa trên màn hình (${Math.max(wins[i][0], wins[j][0]).toFixed(2)}s–${Math.min(wins[i][1], wins[j][1]).toFixed(2)}s): ${wins[i][2]} đè thời gian với ${wins[j][2]}.`);
      }
    }
  }
  PE_DETAIL.warnings = warns;

  // Local >4.0s dead-zone check
  const evs = [0, P.edited_duration, ...starts];
  (P.brolls || []).forEach(b => {
    evs.push(Number(b.timeline_start || 0), Number(b.timeline_start || 0) + Number(b.duration || 2.4));
  });
  (P.vfx_cues || []).forEach(v => evs.push(Number(v.time || 0)));
  (P.callouts || []).forEach(c => evs.push(Number(c.timeline_start || 0)));
  const sortedEvs = Array.from(new Set(evs.map(x => Math.max(0, Math.min(P.edited_duration, Number(x) || 0))))).sort((a, b) => a - b);
  const dz = [];
  for (let i = 0; i < sortedEvs.length - 1; i++) {
    const gap = sortedEvs[i + 1] - sortedEvs[i];
    if (gap > 4.05) {
      const mid = sortedEvs[i] + gap * 0.42;
      dz.push([Number(mid.toFixed(2)), Number(Math.min(P.edited_duration, mid + 2.4).toFixed(2))]);
    }
  }
  PE_DETAIL.dead_zones = dz;
}

function renderProEditAll() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v != null ? v : ''; };
  setVal('peProfileSel', P.profile || 'claude-hud-tech');
  setVal('peLutSel', P.lut || 'clean-crisp-edu');
  setVal('peCapSel', P.caption_style || 'neon-glow');
  setVal('peReframeSel', P.reframe || 'cover');
  setVal('peHookBehindInput', P.hook_behind_text || '');
  setVal('peMusicInput', P.music_path || '');
  setVal('peMusicVolInput', P.music_volume != null ? P.music_volume : 0.24);
  const af = document.getElementById('peAutoFocusChk');
  if (af) af.checked = !!P.auto_focus;
  const pb = document.getElementById('peProgressBarChk');
  if (pb) pb.checked = !!P.progress_bar;
  const vg = document.getElementById('peVignetteChk');
  if (vg) vg.checked = !!P.vignette;

  const bakBtn = document.getElementById('btnPeRestoreBak');
  if (bakBtn) bakBtn.style.display = PE_DETAIL.has_backup ? 'inline-flex' : 'none';

  renderProMetaSummary();
  renderProGuardBox();
  renderProTimeline();
  renderProVfxAndCallouts();
  renderProSegments();
  renderProHiggsfield();
}

function renderProMetaSummary() {
  const box = document.getElementById('peMetaSummary');
  if (!box || !PE_DETAIL) return;
  const P = PE_DETAIL.project || {};
  box.innerHTML = `
    <div>
      <code>${esc(PE_DETAIL.json_rel_path)}</code> ·
      Thời lượng: <strong class="tabular">${Number(P.original_duration || 0).toFixed(1)}s → ${Number(P.edited_duration || 0).toFixed(1)}s</strong>
      (cô đọng <strong class="tabular">${Number(P.saved_pct || 0).toFixed(1)}%</strong>) ·
      <code>${(P.segments || []).length}</code> đoạn cắt ·
      <code>${(P.vfx_cues || []).length}</code> Claude VFX ·
      <code>${(P.callouts || []).length}</code> Callout ·
      <code>${(P.brolls || []).length}</code> B-Roll
      ${PE_DETAIL.case_study_note ? `<div style="margin-top:4px;color:var(--color-ink)">${esc(PE_DETAIL.case_study_note)}</div>` : ''}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn btn-sm" onclick="syncProEditToStage(true)">${PLAY_SVG} Phát trên màn 9:16</button>
      ${PE_DETAIL.review_html_url ? `<a class="btn btn-sm" href="${esc(PE_DETAIL.review_html_url)}" target="_blank" rel="noopener">Trang Review gắn mốc giây ${EXT_SVG}</a>` : ''}
    </div>
  `;
}

function renderProGuardBox() {
  const box = document.getElementById('peGuardBox');
  if (!box || !PE_DETAIL) return;
  const warns = PE_DETAIL.warnings || [];
  const dz = PE_DETAIL.dead_zones || [];
  const items = [];
  if (warns.length) {
    items.push(`<div class="pp-alert warn"><strong>Cảnh báo đè lớp đồ hoạ (${warns.length}):</strong> ${warns.map(esc).join(' · ')}</div>`);
  } else {
    items.push(`<div class="pp-alert info"><strong>Kiểm tra bố cục Safe-Zone sạch:</strong> Không có cặp khối <code>hud_track / counter_card / freeze_cutout / callouts / hook_behind</code> nào đè thời gian lên nhau ở nửa trên màn hình.</div>`);
  }
  if (dz.length) {
    items.push(`<div class="pp-alert" style="margin-top:6px">Phát hiện <strong class="tabular">${dz.length}</strong> khoảng hình tĩnh &gt; 4.0s (${dz.map(w => `${w[0]}s–${w[1]}s`).join(', ')}) — có thể bấm trực tiếp vào ô viền đỏ trên Timeline để mở trình chèn B-Roll Higgsfield.</div>`);
  }
  box.innerHTML = items.join('');
}

function renderProTimeline() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;
  const dur = Math.max(1.0, Number(P.edited_duration || 1.0));
  const pct = (v) => Math.max(0, Math.min(100, (Number(v || 0) / dur) * 100)).toFixed(2);
  const wPct = (t0, d) => Math.max(1.4, Math.min(100 - (Number(t0 || 0) / dur) * 100, (Number(d || 0.5) / dur) * 100)).toFixed(2);

  const ruler = document.getElementById('peTlRuler');
  if (ruler) {
    const step = dur <= 12 ? 2 : (dur <= 28 ? 4 : (dur <= 60 ? 8 : 15));
    const ticks = [];
    for (let t = 0; t <= dur + 0.01; t += step) {
      ticks.push(`<span class="pe-tl-tick" style="left:${pct(t)}%">${t.toFixed(0)}s</span>`);
    }
    ruler.innerHTML = ticks.join('');
  }

  // Lane V3: Hook Behind + VFX Cues + Callouts
  const v3 = [];
  if ((P.hook_behind_text || '').trim()) {
    v3.push(`<button type="button" class="pe-block vfx" style="left:0%;width:${wPct(0, Math.min(2.4, dur))}%" onclick="event.stopPropagation();seekStageTo(0, true);switchSubTab('proedit','vfx')" title="3D Hook Behind: ${esc(P.hook_behind_text)}">3D: ${esc(P.hook_behind_text)}</button>`);
  }
  (P.vfx_cues || []).forEach((v, idx) => {
    v3.push(`<button type="button" class="pe-block vfx" style="left:${pct(v.time)}%;width:${wPct(v.time, v.duration)}%" onclick="event.stopPropagation();seekStageTo(${Number(v.time || 0)}, true);switchSubTab('proedit','vfx')" title="${esc(v.effect)} @ ${v.time}s">${esc(v.title || v.effect)}</button>`);
  });
  (P.callouts || []).forEach(c => {
    v3.push(`<button type="button" class="pe-block callout" style="left:${pct(c.timeline_start)}%;width:${wPct(c.timeline_start, c.duration)}%" onclick="event.stopPropagation();seekStageTo(${Number(c.timeline_start || 0)}, true);switchSubTab('proedit','vfx')" title="Callout @ ${c.timeline_start}s">${esc(c.title || 'Callout')}</button>`);
  });
  document.getElementById('peLaneVfx').innerHTML = v3.join('');

  // Lane V2: B-Rolls + >4s Dead-Zones
  const v2 = [];
  (PE_DETAIL.dead_zones || []).forEach(w => {
    const d0 = Number(w[0] || 0);
    const dd = Math.max(0.8, Number(w[1] || 0) - d0);
    v2.push(`<button type="button" class="pe-deadzone tabular" style="left:${pct(d0)}%;width:${wPct(d0, dd)}%" onclick="event.stopPropagation();jumpDeadZoneToHiggsfield(${d0}, ${dd})" title="Khoảng hình tĩnh >4s: bấm để biên dịch B-Roll Higgsfield">+HF @${d0.toFixed(1)}s</button>`);
  });
  (P.brolls || []).forEach(b => {
    v2.push(`<button type="button" class="pe-block broll" style="left:${pct(b.timeline_start)}%;width:${wPct(b.timeline_start, b.duration)}%" onclick="event.stopPropagation();seekStageTo(${Number(b.timeline_start || 0)}, true);switchSubTab('proedit','higgsfield')" title="B-Roll (${esc(b.mode)}) @ ${b.timeline_start}s">${esc(b.mode)}: ${esc(b.label || (b.path || '').split('/').pop())}</button>`);
  });
  document.getElementById('peLaneBroll').innerHTML = v2.join('');

  // Lane V1: Non-Linear Segments
  const starts = PE_DETAIL.segment_starts || [];
  const segs = P.segments || [];
  const v1 = segs.map((s, i) => {
    const st = starts[i] != null ? starts[i] : 0;
    const nextSt = i < segs.length - 1 ? (starts[i + 1] || (st + 1)) : dur;
    const len = Math.max(0.2, nextSt - st);
    const hasRamp = s.speed_ramp && s.speed_ramp !== 'none';
    const lbl = `#${i + 1} [${Number(s.start || 0).toFixed(1)}–${Number(s.end || 0).toFixed(1)}s]${hasRamp ? ' ⚡' : ''}`.replace(' ⚡', ' · Ramp');
    return `<button type="button" class="pe-block seg ${hasRamp ? 'ramp' : ''} tabular" style="left:${pct(st)}%;width:${wPct(st, len)}%" onclick="event.stopPropagation();seekStageTo(${st.toFixed(2)}, true);switchSubTab('proedit','segments')" title="Đoạn #${i + 1} (${esc(s.role || 'body')}): nguồn ${s.start}s -> ${s.end}s">${esc(lbl)}</button>`;
  });
  document.getElementById('peLaneSegs').innerHTML = v1.join('');

  // Lane A1: 73 SFX ticks
  const sfxMap = {};
  ((DATA && DATA.edit_studio && DATA.edit_studio.sfx) || []).forEach(s => { sfxMap[s.id] = s; });
  const a1 = (P.sfx_cues || []).map(c => {
    const meta = sfxMap[c.sfx_id];
    const url = meta ? meta.url : '';
    return `<button type="button" class="pe-sfx-tick" style="left:${pct(c.time)}%" onclick="event.stopPropagation();${url ? `playSfxUrl('${esc(url)}', ${c.gain || 0.35}, 'SFX: ${esc(c.sfx_id)}')` : ''};seekStageTo(${Number(c.time || 0).toFixed(2)}, false)" title="${esc(c.sfx_id)} @ ${Number(c.time || 0).toFixed(2)}s (${esc(c.reason || '')})"></button>`;
  });
  document.getElementById('peLaneSfx').innerHTML = a1.join('');
}

function seekProTimelineFromClick(ev) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const dur = Math.max(0.5, Number(PE_DETAIL.project.edited_duration || 1));
  const ruler = document.getElementById('peTlRuler');
  if (!ruler) return;
  const rect = ruler.getBoundingClientRect();
  if (rect.width <= 10) return;
  const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
  seekStageTo(ratio * dur, false);
}

function markProEditGlobalChanged() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;
  P.profile = document.getElementById('peProfileSel').value;
  P.lut = document.getElementById('peLutSel').value;
  P.caption_style = document.getElementById('peCapSel').value;
  P.reframe = document.getElementById('peReframeSel').value;
  P.hook_behind_text = document.getElementById('peHookBehindInput').value.trim();
  P.music_path = document.getElementById('peMusicInput').value.trim();
  P.music_volume = parseFloat(document.getElementById('peMusicVolInput').value) || 0.24;
  P.auto_focus = document.getElementById('peAutoFocusChk').checked;
  P.progress_bar = document.getElementById('peProgressBarChk').checked;
  P.vignette = document.getElementById('peVignetteChk').checked;
  setProEditDirty(true);
  recomputeProDerivedLocal();
  renderProGuardBox();
  renderProTimeline();
  renderStageCueBar(buildProEditStageCues());
}

function renderProVfxAndCallouts() {
  const P = (PE_DETAIL && PE_DETAIL.project) || {};
  const vBody = document.getElementById('peVfxTableBody');
  if (vBody) {
    const list = P.vfx_cues || [];
    if (!list.length) {
      vBody.innerHTML = `<tr><td colspan="7" style="color:var(--color-ink-muted)">Chưa có khối Heavy-VFX nào. Bấm các nút <strong>+ HUD Track / + Thẻ Đếm Số / + Freeze Cutout</strong> phía trên để chèn.</td></tr>`;
    } else {
      vBody.innerHTML = list.map((v, idx) => `
        <tr>
          <td>
            <select aria-label="Loại hiệu ứng VFX" onchange="updateProVfxCue(${idx}, 'effect', this.value)">
              ${VFX_EFFECT_OPTIONS.map(o => `<option value="${esc(o.id)}" ${o.id === v.effect ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
            </select>
          </td>
          <td><input type="text" class="tabular" aria-label="Mốc giây bắt đầu VFX" value="${Number(v.time || 0).toFixed(2)}" onchange="updateProVfxCue(${idx}, 'time', parseFloat(this.value)||0)"></td>
          <td><input type="text" class="tabular" aria-label="Thời lượng VFX" value="${Number(v.duration || 1.0).toFixed(2)}" onchange="updateProVfxCue(${idx}, 'duration', Math.max(0.2, parseFloat(this.value)||1.0))"></td>
          <td><input type="text" aria-label="Tiêu đề chính VFX" value="${esc(v.title || '')}" placeholder="HARDWARE LAB" onchange="updateProVfxCue(${idx}, 'title', this.value)"></td>
          <td><input type="text" aria-label="Số nhảy hoặc phụ đề VFX" value="${esc(v.subtitle || '')}" placeholder="20,000,000 Đ" onchange="updateProVfxCue(${idx}, 'subtitle', this.value)"></td>
          <td>
            <select aria-label="Màu nhấn VFX" onchange="updateProVfxCue(${idx}, 'accent', this.value)">
              ${VFX_ACCENTS.map(a => `<option value="${a}" ${a === (v.accent || 'cyan') ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
          </td>
          <td class="num-col">
            <div style="display:inline-flex;gap:4px">
              <button type="button" class="btn btn-sm" onclick="seekStageTo(${Number(v.time || 0)}, true)">Xem</button>
              <button type="button" class="btn btn-sm" onclick="removeProVfxCue(${idx})">Xoá</button>
            </div>
          </td>
        </tr>
      `).join('');
    }
  }

  const cBody = document.getElementById('peCalloutsTableBody');
  if (cBody) {
    const calls = P.callouts || [];
    if (!calls.length) {
      cBody.innerHTML = `<tr><td colspan="6" style="color:var(--color-ink-muted)">Chưa có thẻ Callout. Bấm <strong>+ Thêm thẻ Callout</strong> để chèn thẻ chương/cảnh báo trong vùng an toàn.</td></tr>`;
    } else {
      const styles = ['glass-gold', 'alert-red', 'emerald-win', 'clean-pill'];
      cBody.innerHTML = calls.map((c, idx) => `
        <tr>
          <td><input type="text" class="tabular" aria-label="Mốc giây Callout" value="${Number(c.timeline_start || 0).toFixed(2)}" onchange="updateProCallout(${idx}, 'timeline_start', parseFloat(this.value)||0)"></td>
          <td><input type="text" class="tabular" aria-label="Thời lượng Callout" value="${Number(c.duration || 2.5).toFixed(2)}" onchange="updateProCallout(${idx}, 'duration', Math.max(0.5, parseFloat(this.value)||2.5))"></td>
          <td><input type="text" aria-label="Tiêu đề thẻ Callout" value="${esc(c.title || '')}" onchange="updateProCallout(${idx}, 'title', this.value)"></td>
          <td><input type="text" aria-label="Dòng phụ Callout" value="${esc(c.subtitle || '')}" onchange="updateProCallout(${idx}, 'subtitle', this.value)"></td>
          <td>
            <select aria-label="Kiểu thẻ Callout" onchange="updateProCallout(${idx}, 'style', this.value)">
              ${styles.map(st => `<option value="${st}" ${st === (c.style || 'glass-gold') ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </td>
          <td class="num-col">
            <div style="display:inline-flex;gap:4px">
              <button type="button" class="btn btn-sm" onclick="seekStageTo(${Number(c.timeline_start || 0)}, true)">Xem</button>
              <button type="button" class="btn btn-sm" onclick="removeProCallout(${idx})">Xoá</button>
            </div>
          </td>
        </tr>
      `).join('');
    }
  }
}

function addProVfxCue(effect) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;
  P.vfx_cues = P.vfx_cues || [];
  const vid = document.getElementById('stageVideo');
  const curT = (vid && vid.currentTime > 0.1 && vid.currentTime < (P.edited_duration || 60)) ? Number(vid.currentTime.toFixed(2)) : 3.0;
  const presets = {
    hud_track: { duration: 2.6, title: 'TARGET SPEC', subtitle: 'AI TRACKED', accent: 'cyan', intensity: 1.0 },
    counter_card: { duration: 3.2, title: 'CHỈ SỐ THỰC TẾ', subtitle: '20,000,000 Đ', accent: 'emerald', intensity: 1.0 },
    freeze_cutout: { duration: 1.05, title: 'ĐIỂM CHỐT', subtitle: 'CUTOUT POP', accent: 'amber', intensity: 1.0 },
    impact_shake: { duration: 0.42, title: '', subtitle: '', accent: 'cyan', intensity: 1.2 },
    rgb_glitch: { duration: 0.38, title: '', subtitle: '', accent: 'cyan', intensity: 1.15 },
  };
  const def = presets[effect] || presets.hud_track;
  P.vfx_cues.push({ index: P.vfx_cues.length, effect, time: curT, ...def });
  afterProModelMutation();
}

function updateProVfxCue(idx, key, val) {
  if (!PE_DETAIL || !PE_DETAIL.project || !PE_DETAIL.project.vfx_cues[idx]) return;
  PE_DETAIL.project.vfx_cues[idx][key] = val;
  afterProModelMutation();
}

function removeProVfxCue(idx) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  PE_DETAIL.project.vfx_cues.splice(idx, 1);
  afterProModelMutation();
}

function addProCallout() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;
  P.callouts = P.callouts || [];
  const vid = document.getElementById('stageVideo');
  const curT = (vid && vid.currentTime > 0.2) ? Number(vid.currentTime.toFixed(2)) : 2.8;
  P.callouts.push({
    index: P.callouts.length,
    timeline_start: curT,
    duration: 2.6,
    title: 'ĐIỂM NHẤN CHÍNH',
    subtitle: 'Tóm tắt ngắn gọn trong vùng an toàn',
    style: 'glass-gold',
    position: 'top-center',
  });
  afterProModelMutation();
}

function updateProCallout(idx, key, val) {
  if (!PE_DETAIL || !PE_DETAIL.project || !PE_DETAIL.project.callouts[idx]) return;
  PE_DETAIL.project.callouts[idx][key] = val;
  afterProModelMutation();
}

function removeProCallout(idx) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  PE_DETAIL.project.callouts.splice(idx, 1);
  afterProModelMutation();
}

function renderProSegments() {
  const P = (PE_DETAIL && PE_DETAIL.project) || {};
  const sBody = document.getElementById('peSegmentsTableBody');
  if (!sBody) return;
  const segs = P.segments || [];
  const starts = PE_DETAIL.segment_starts || [];
  const roles = ['hook', 'body', 'reveal', 'outro'];
  const motions = ['static', 'push_in', 'pull_out'];
  const ramps = [
    { id: 'none', lbl: '1.0x Chuẩn' },
    { id: 'fast_in_slow', lbl: 'fast_in_slow (2.4x -> 0.55x)' },
    { id: 'slow_in_fast', lbl: 'slow_in_fast (0.6x -> 2.5x)' },
  ];
  sBody.innerHTML = segs.map((s, idx) => `
    <tr>
      <td>
        <div style="display:inline-flex;align-items:center;gap:3px">
          <strong class="mono tabular">#${idx + 1}</strong>
          <button type="button" class="btn btn-sm" style="padding:2px 5px" onclick="moveProSegment(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Đẩy đoạn lên trước">${UP_SVG}</button>
          <button type="button" class="btn btn-sm" style="padding:2px 5px" onclick="moveProSegment(${idx}, 1)" ${idx === segs.length - 1 ? 'disabled' : ''} title="Đẩy đoạn xuống sau">${DOWN_SVG}</button>
        </div>
      </td>
      <td>
        <select aria-label="Vai trò đoạn cắt" onchange="updateProSegment(${idx}, 'role', this.value)">
          ${roles.map(r => `<option value="${r}" ${r === (s.role || 'body') ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
      </td>
      <td><input type="text" class="tabular" aria-label="Giây bắt đầu trên video gốc" value="${Number(s.start || 0).toFixed(2)}" onchange="updateProSegment(${idx}, 'start', parseFloat(this.value)||0)"></td>
      <td><input type="text" class="tabular" aria-label="Giây kết thúc trên video gốc" value="${Number(s.end || 1).toFixed(2)}" onchange="updateProSegment(${idx}, 'end', parseFloat(this.value)||1)"></td>
      <td><input type="text" class="tabular" aria-label="Độ phóng khung Zoom" value="${Number(s.zoom || 1.0).toFixed(2)}" onchange="updateProSegment(${idx}, 'zoom', parseFloat(this.value)||1.0)"></td>
      <td><input type="text" class="tabular" aria-label="Toạ độ tâm ngang Focus X" value="${Number(s.focus_x != null ? s.focus_x : 0.5).toFixed(2)}" onchange="updateProSegment(${idx}, 'focus_x', parseFloat(this.value)||0.5)"></td>
      <td>
        <select aria-label="Chuyển động Zoompan" onchange="updateProSegment(${idx}, 'motion', this.value)">
          ${motions.map(m => `<option value="${m}" ${m === (s.motion === 'none' ? 'static' : (s.motion || 'static')) ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </td>
      <td>
        <select aria-label="Chế độ biến tốc Speed-Ramp" onchange="updateProSegment(${idx}, 'speed_ramp', this.value)">
          ${ramps.map(r => `<option value="${r.id}" ${r.id === (s.speed_ramp || 'none') ? 'selected' : ''}>${esc(r.lbl)}</option>`).join('')}
        </select>
      </td>
      <td class="num-col">
        <div style="display:inline-flex;gap:4px">
          <button type="button" class="btn btn-sm" onclick="seekStageTo(${Number(starts[idx] || 0).toFixed(2)}, true)">Xem</button>
          <button type="button" class="btn btn-sm" onclick="removeProSegment(${idx})" ${segs.length <= 1 ? 'disabled' : ''}>Xoá</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function moveProSegment(idx, dir) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const segs = PE_DETAIL.project.segments || [];
  const target = idx + dir;
  if (target < 0 || target >= segs.length) return;
  const tmp = segs[idx];
  segs[idx] = segs[target];
  segs[target] = tmp;
  segs.forEach((s, i) => { s.index = i; });
  afterProModelMutation();
}

function updateProSegment(idx, key, val) {
  if (!PE_DETAIL || !PE_DETAIL.project || !PE_DETAIL.project.segments[idx]) return;
  PE_DETAIL.project.segments[idx][key] = val;
  afterProModelMutation();
}

function addProSegment() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const segs = PE_DETAIL.project.segments || [];
  const last = segs[segs.length - 1] || { end: 0 };
  const st = Number((Number(last.end || 0) + 0.2).toFixed(2));
  segs.push({
    index: segs.length,
    start: st,
    end: Number((st + 3.0).toFixed(2)),
    zoom: 1.06,
    motion: 'push_in',
    transition: 'cut',
    transition_duration: 0.0,
    focus_x: 0.5,
    speed: 1.0,
    speed_ramp: 'none',
    role: 'body',
    note: '',
  });
  afterProModelMutation();
}

function removeProSegment(idx) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const segs = PE_DETAIL.project.segments || [];
  if (segs.length <= 1) return;
  segs.splice(idx, 1);
  segs.forEach((s, i) => { s.index = i; });
  afterProModelMutation();
}

function renderProHiggsfield() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;

  const bpBox = document.getElementById('peBrollPlanBox');
  if (bpBox) {
    const bp = PE_DETAIL.broll_plan;
    if (!bp || !bp.slots || !bp.slots.length) {
      bpBox.innerHTML = `<div style="font-size:var(--text-xs);color:var(--color-ink-muted)">Chưa chạy <code>broll-plan</code> cho dự án này — bấm <strong>Quét khe tĩnh &amp; Trích Keyframe (0đ)</strong> để hệ thống tự trích ảnh gốc tại từng khe &gt; 4s và gợi ý cảnh quay Higgsfield.</div>`;
    } else {
      bpBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-size:var(--text-xs)">
          <span>Đã trích <strong>${bp.slots.length}</strong> khe B-Roll cục bộ (<code>paid_api_called = false</code>)</span>
          ${bp.storyboard_md_url ? `<a href="${esc(bp.storyboard_md_url)}" target="_blank" rel="noopener">Mở BROLL-STORYBOARD.md ${EXT_SVG}</a>` : ''}
        </div>
        <div class="pe-slot-strip">
          ${bp.slots.map((sl, idx) => `
            <div class="pe-slot-row">
              ${sl.keyframe_url ? `<img class="pe-slot-thumb" src="${esc(sl.keyframe_url)}" alt="Keyframe ${esc(sl.slot_id)}">` : `<div class="pe-slot-thumb"></div>`}
              <div style="min-width:0;font-size:var(--text-xs)">
                <div>
                  <strong class="mono">${esc(sl.slot_id)}</strong> ·
                  <span class="tabular">${Number(sl.timeline_start).toFixed(2)}s (${Number(sl.duration).toFixed(2)}s)</span> ·
                  <span class="badge">${esc(sl.mode)}</span> ·
                  <code>${esc(sl.recommended_model)}</code> · <code>${esc(sl.camera_move)}</code>
                </div>
                <div style="margin-top:3px;color:var(--color-ink)">Lời thoại tại mốc: <em>"${esc(sl.spoken_context || '—')}"</em></div>
                <div style="margin-top:3px;color:var(--color-ink-muted)" class="mono">Pexels 0đ fallback: ${esc(sl.free_stock_query || '')}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px">
                <button type="button" class="btn btn-sm btn-primary" onclick="loadSlotIntoHfCompiler(${idx})">Nạp vào Bộ Biên Dịch</button>
                <button type="button" class="btn btn-sm" onclick="seekStageTo(${Number(sl.timeline_start || 0)}, true)">Xem mốc</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  const brBody = document.getElementById('peBrollsTableBody');
  if (brBody) {
    const brolls = P.brolls || [];
    const modes = [
      { id: 'split_top', lbl: 'split_top (Giữ mặt 50% dưới)' },
      { id: 'pip_card', lbl: 'pip_card (Thẻ nổi phía trên)' },
      { id: 'fullscreen', lbl: 'fullscreen (Toàn khung 9:16)' },
    ];
    if (!brolls.length) {
      brBody.innerHTML = `<tr><td colspan="7" style="color:var(--color-ink-muted)">Chưa gắn file B-Roll nào. Bấm <strong>+ Thêm khe B-Roll</strong> để đắp clip quay thực tế hoặc clip Higgsfield đã tải về.</td></tr>`;
    } else {
      brBody.innerHTML = brolls.map((b, idx) => `
        <tr>
          <td><input type="text" class="tabular" aria-label="Mốc chèn B-Roll" value="${Number(b.timeline_start || 0).toFixed(2)}" onchange="updateProBrollRow(${idx}, 'timeline_start', parseFloat(this.value)||0)"></td>
          <td><input type="text" class="tabular" aria-label="Độ dài B-Roll" value="${Number(b.duration || 2.5).toFixed(2)}" onchange="updateProBrollRow(${idx}, 'duration', Math.max(0.4, parseFloat(this.value)||2.5))"></td>
          <td>
            <select aria-label="Bố cục hiển thị B-Roll" onchange="updateProBrollRow(${idx}, 'mode', this.value)">
              ${modes.map(m => `<option value="${m.id}" ${m.id === (b.mode || 'split_top') ? 'selected' : ''}>${esc(m.lbl)}</option>`).join('')}
            </select>
          </td>
          <td>
            <div style="display:flex;gap:6px;align-items:center">
              <input type="text" aria-label="Đường dẫn file B-Roll" value="${esc(b.path || b.source || '')}" placeholder="work/hub-uploads/higgsfield-shot.mp4" onchange="updateProBrollRow(${idx}, 'path', this.value)">
              <label class="btn btn-sm" style="cursor:pointer;flex-shrink:0">
                <span>Tải</span>
                <input type="file" accept=".mp4,.mov,.webm,.png,.jpg" style="display:none" onchange="uploadProBrollFile(this.files[0], ${idx})">
              </label>
            </div>
          </td>
          <td><input type="text" aria-label="Nhãn mô tả B-Roll" value="${esc(b.label || '')}" placeholder="Mô tả cảnh..." onchange="updateProBrollRow(${idx}, 'label', this.value)"></td>
          <td style="text-align:center"><input type="checkbox" aria-label="Hiệu ứng chớp sáng vào cảnh" ${b.flash_in ? 'checked' : ''} onchange="updateProBrollRow(${idx}, 'flash_in', this.checked)"></td>
          <td class="num-col">
            <div style="display:inline-flex;gap:4px">
              <button type="button" class="btn btn-sm" onclick="seekStageTo(${Number(b.timeline_start || 0)}, true)">Xem</button>
              <button type="button" class="btn btn-sm" onclick="removeProBrollRow(${idx})">Xoá</button>
            </div>
          </td>
        </tr>
      `).join('');
    }
  }
}

function jumpDeadZoneToHiggsfield(t0, dur) {
  switchSubTab('proedit', 'higgsfield');
  const tEl = document.getElementById('hfSlotTime');
  const dEl = document.getElementById('hfSlotDur');
  if (tEl) tEl.value = Number(t0).toFixed(2);
  if (dEl) dEl.value = Number(dur).toFixed(2);
  seekStageTo(t0, false);
  showToast(`Đã nạp mốc cảnh tĩnh ${t0.toFixed(1)}s vào Bộ biên dịch Higgsfield`);
}

function loadSlotIntoHfCompiler(slotIdx) {
  const bp = PE_DETAIL && PE_DETAIL.broll_plan;
  const sl = bp && bp.slots && bp.slots[slotIdx];
  if (!sl) return;
  document.getElementById('hfSubjectInput').value = sl.spoken_context
    ? `Editorial cinematic B-roll anchored on the reference frame illustrating: ${sl.spoken_context}`
    : (sl.compiled_prompt || '');
  document.getElementById('hfSlotTime').value = Number(sl.timeline_start || 0).toFixed(2);
  document.getElementById('hfSlotDur').value = Number(sl.duration || 2.4).toFixed(2);
  document.getElementById('hfKeyframeInput').value = sl.keyframe_path || '';
  if (sl.camera_move) document.getElementById('hfCameraSel').value = sl.camera_move;
  if (sl.optics) document.getElementById('hfOpticsSel').value = sl.optics;
  compileHiggsfieldPrompt();
}

async function compileHiggsfieldPrompt() {
  const payload = {
    subject: document.getElementById('hfSubjectInput').value.trim(),
    model: document.getElementById('hfModelSel').value,
    camera: document.getElementById('hfCameraSel').value,
    optics: document.getElementById('hfOpticsSel').value,
    aperture: document.getElementById('hfApertureSel').value,
    soul_preset: document.getElementById('hfSoulSel').value,
    katana_preset: document.getElementById('hfKatanaSel').value,
    slot_time: parseFloat(document.getElementById('hfSlotTime').value) || 0,
    duration: parseFloat(document.getElementById('hfSlotDur').value) || 2.4,
    keyframe_path: document.getElementById('hfKeyframeInput').value.trim() || 'media/keyframe.jpg',
    has_keyframe: true,
  };
  const res = await fetch('/api/higgsfield/compile-prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không biên dịch được prompt');
    return;
  }
  const box = document.getElementById('hfCompiledOutput');
  box.style.display = 'block';
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <strong style="font-size:var(--text-sm)">Prompt chuẩn hoá Cinema Studio v4 (<code>${esc(j.model_endpoint)}</code> · 0đ local):</strong>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn btn-sm btn-primary" onclick="copyText(${JSON.stringify(j.compiled_prompt)}, 'Đã chép Prompt Higgsfield Cinema v4')">Copy Prompt Higgsfield</button>
        <button type="button" class="btn btn-sm btn-signal" onclick="copyText(${JSON.stringify(j.claude_mcp_prompt)}, 'Đã chép Lệnh giao Claude Code + Higgsfield MCP')">Copy Lệnh Claude + MCP</button>
        <button type="button" class="btn btn-sm" onclick="copyText(${JSON.stringify(j.vidgen_snippet)}, 'Đã chép khối JSON vidgen')">Copy JSON vidgen</button>
      </div>
    </div>
    <pre class="log-pre" style="height:auto;max-height:130px;white-space:pre-wrap">${esc(j.compiled_prompt)}</pre>
  `;
}

function addProBrollRow() {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  const P = PE_DETAIL.project;
  P.brolls = P.brolls || [];
  const t0 = parseFloat(document.getElementById('hfSlotTime').value) || 3.5;
  const dur = parseFloat(document.getElementById('hfSlotDur').value) || 2.6;
  P.brolls.push({
    index: P.brolls.length,
    timeline_start: t0,
    duration: dur,
    path: '',
    mode: 'split_top',
    flash_in: true,
    in_point: 0.0,
    label: 'Cảnh B-Roll minh hoạ',
    ai_prompt: document.getElementById('hfSubjectInput').value.trim(),
  });
  afterProModelMutation();
}

function updateProBrollRow(idx, key, val) {
  if (!PE_DETAIL || !PE_DETAIL.project || !PE_DETAIL.project.brolls[idx]) return;
  PE_DETAIL.project.brolls[idx][key] = val;
  afterProModelMutation();
}

function removeProBrollRow(idx) {
  if (!PE_DETAIL || !PE_DETAIL.project) return;
  PE_DETAIL.project.brolls.splice(idx, 1);
  afterProModelMutation();
}

async function uploadProBrollFile(file, idx) {
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const j = await res.json();
  if (j.ok && j.rel_path) {
    updateProBrollRow(idx, 'path', j.rel_path);
    showToast(`Đã tải B-Roll: ${j.rel_path}`);
  } else {
    showToast(j.error || 'Tải file B-Roll thất bại');
  }
}

function afterProModelMutation() {
  setProEditDirty(true);
  recomputeProDerivedLocal();
  renderProMetaSummary();
  renderProGuardBox();
  renderProTimeline();
  renderProVfxAndCallouts();
  renderProSegments();
  renderProHiggsfield();
  renderStageCueBar(buildProEditStageCues());
}

async function runProBrollPlan() {
  if (!PE_DETAIL) return;
  if (PE_DIRTY) await saveProEditProject(false, true);
  const topic = document.getElementById('peBrollTopicInput').value.trim();
  runJob('edit_broll_plan', { video: PE_DETAIL.json_rel_path, topic }, () => loadProEditProject(PE_CURRENT_ID, false));
}

async function saveProEditProject(dryRun = false, silent = false) {
  if (!PE_CURRENT_ID || !PE_DETAIL || !PE_DETAIL.project) return false;
  const res = await fetch('/api/edit-project/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: PE_CURRENT_ID, dry_run: dryRun, project: PE_DETAIL.project }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Lỗi lưu edit-project.json');
    return false;
  }
  const diffBox = document.getElementById('peDiffOutputBox');
  if (diffBox) {
    diffBox.innerHTML = `
      <div class="pp-alert ${j.warnings && j.warnings.length ? 'warn' : 'info'}">
        <strong>${dryRun ? 'Xem trước thay đổi (chưa ghi đĩa):' : 'Đã lưu vào edit-project.json (kèm bản sao .bak):'}</strong>
        ${(j.summary || []).map(esc).join(' · ')}
      </div>
      ${j.unified_diff ? `<pre class="log-pre" style="height:190px;margin-top:8px">${esc(j.unified_diff)}</pre>` : ''}
    `;
  }
  if (!dryRun) {
    PE_DETAIL = j.detail || PE_DETAIL;
    if (j.projects && DATA && DATA.pro_edit) {
      DATA.pro_edit.projects = j.projects;
      populateProEditProjectList(j.projects);
    }
    setProEditDirty(false);
    renderProEditAll();
    if (!silent) showToast(`Đã lưu ${PE_DETAIL.json_rel_path}`);
  } else if (!silent) {
    switchSubTab('proedit', 'deliver');
    showToast('Đã tạo bảng Unified Diff để kiểm tra trước khi lưu');
  }
  return true;
}

async function restoreProEditBackup() {
  if (!PE_CURRENT_ID) return;
  const res = await fetch('/api/edit-project/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: PE_CURRENT_ID }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không khôi phục được từ .bak');
    return;
  }
  PE_DETAIL = j.detail;
  if (j.projects && DATA && DATA.pro_edit) {
    DATA.pro_edit.projects = j.projects;
    populateProEditProjectList(j.projects);
  }
  setProEditDirty(false);
  renderProEditAll();
  showToast('Đã khôi phục edit-project.json từ bản sao .bak');
}

async function renderCurrentProEdit(preview = false) {
  if (!PE_DETAIL) return;
  if (PE_DIRTY) {
    const ok = await saveProEditProject(false, true);
    if (!ok) return;
  }
  const P = PE_DETAIL.project || {};
  runJob('edit_render', {
    video: PE_DETAIL.json_rel_path,
    profile: P.profile || 'claude-hud-tech',
    aspect: P.aspect || '9:16',
    reframe: P.reframe || 'cover',
    lut: P.lut || '',
    caption_style: P.caption_style || '',
    hook_behind: P.hook_behind_text || '',
    preview,
  }, () => loadProEditProject(PE_CURRENT_ID, true));
}

async function exportCurrentProEdit(format = 'capcut') {
  if (!PE_DETAIL) return;
  if (PE_DIRTY) {
    const ok = await saveProEditProject(false, true);
    if (!ok) return;
  }
  const P = PE_DETAIL.project || {};
  runJob('edit_export', {
    video: PE_DETAIL.json_rel_path,
    profile: P.profile || 'claude-hud-tech',
    aspect: P.aspect || '9:16',
    reframe: P.reframe || 'cover',
    format,
    install_capcut: format === 'capcut',
  });
}

async function compareCurrentProEdit() {
  if (!PE_DETAIL) return;
  if (!PE_DETAIL.raw_mp4_rel || !PE_DETAIL.pro_mp4_rel) {
    showToast('Cần cả video gốc và bản MP4 Pro đã render để ghép đối chiếu A/B');
    return;
  }
  runJob('edit_compare', {
    left: PE_DETAIL.raw_mp4_rel,
    right: PE_DETAIL.pro_mp4_rel,
    left_label: 'BẢN GỐC',
    right_label: 'PRO EDIT CLAUDE × HF',
    audio: 'right',
  }, () => loadProEditProject(PE_CURRENT_ID, true));
}

async function openLiveTimelineForProEdit() {
  if (!PE_DETAIL) return;
  if (PE_DIRTY) await saveProEditProject(false, true);
  const res = await fetch('/api/services/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service: 'edit_timeline', params: { video: PE_DETAIL.json_rel_path } }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không mở được Live Timeline');
    return;
  }
  window.open(j.url, '_blank');
}

/* ========================================================================
 * LONG VIDEO TO SHORTS CONTROLLER (`#view-edit` -> `#edit-shorts`)
 * ======================================================================== */
let SHORTS_SESSION = null;
let SHORTS_ACTIVE_CLIP_ID = null;
let SHORTS_FILTER = 'all';

function initShortsTab() {
  const E = (DATA && DATA.edit_studio) || { profiles: [], caption_styles: [], source_videos: [] };
  const shData = (DATA && DATA.shorts) || { sessions: [] };

  const profSel = document.getElementById('shortsProfileSel');
  if (profSel) {
    profSel.innerHTML = (E.profiles || []).map(p =>
      `<option value="${esc(p.id)}" ${p.id === 'empire-edu' ? 'selected' : ''}>${esc(p.id)} — ${esc(p.title)}</option>`
    ).join('');
  }

  const vPick = document.getElementById('shortsVideoPick');
  if (vPick) {
    const vids = E.source_videos || [];
    vPick.innerHTML = `<option value="">— Chọn nhanh video nguồn trên máy —</option>` +
      vids.map(v => `<option value="${esc(v.path)}">${esc(v.label)}</option>`).join('');
    const pathEl = document.getElementById('shortsVideoPath');
    if (pathEl && !pathEl.value && vids.length) {
      const pilotHit = vids.find(v => String(v.path || '').includes('shorts-pilot')) || vids[0];
      vPick.value = pilotHit.path;
      pathEl.value = pilotHit.path;
    }
  }

  populateShortsSessionSelect(shData.sessions || []);

  const srcVid = document.getElementById('shortsSourceVideo');
  if (srcVid && !srcVid._shortsBound) {
    srcVid._shortsBound = true;
    srcVid.addEventListener('timeupdate', () => {
      const lbl = document.getElementById('shortsSourceTimeTxt');
      if (lbl) {
        lbl.textContent = `${fmtTc(srcVid.currentTime || 0)} / ${fmtTc(srcVid.duration || (SHORTS_SESSION && SHORTS_SESSION.source_duration) || 0)}`;
      }
    });
  }

  if (!SHORTS_SESSION && shData.sessions && shData.sessions.length) {
    loadShortsSession(shData.sessions[0].slug, false);
  } else {
    renderShortsAll();
  }
}

function populateShortsSessionSelect(sessions) {
  const sel = document.getElementById('shortsSessionSel');
  if (!sel) return;
  if (!sessions || !sessions.length) {
    sel.innerHTML = `<option value="">(Chưa có phiên nào — hãy chọn video nguồn và bấm Phân tích)</option>`;
    return;
  }
  sel.innerHTML = sessions.map(s => `
    <option value="${esc(s.slug)}" ${SHORTS_SESSION && SHORTS_SESSION.slug === s.slug ? 'selected' : ''}>
      ${esc(s.title)} (${Number(s.source_duration || 0).toFixed(0)}s · ${s.clip_count} đoạn · xuất ${s.rendered_count})
    </option>
  `).join('');
}

function onPickShortsSourceVideo(pathVal) {
  if (!pathVal) return;
  const inp = document.getElementById('shortsVideoPath');
  if (inp) inp.value = pathVal;
}

async function uploadShortsFile(file, targetInputId) {
  if (!file) return;
  showToast(`Đang tải ${file.name}...`);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Tải tệp thất bại');
    return;
  }
  const inp = document.getElementById(targetInputId);
  if (inp) inp.value = j.path;
  showToast(`Đã nạp ${j.name} (${j.path})`);
}

async function uploadShortsBoardFile(file, clipId) {
  if (!file || !SHORTS_SESSION) return;
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'X-Filename': encodeURIComponent(file.name) },
    body: file,
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Tải ảnh/clip bảng thất bại');
    return;
  }
  await updateShortsClipField(clipId, { board_media_path: j.path });
  showToast(`Đã gắn tư liệu vùng bảng: ${j.name}`);
}

function toggleShortsAdvDrawer(forceState) {
  const d = document.getElementById('shortsAdvDrawer');
  if (!d) return;
  const open = typeof forceState === 'boolean' ? forceState : (d.style.display === 'none');
  d.style.display = open ? 'block' : 'none';
}

function toggleShortsManualDrawer(forceState) {
  const d = document.getElementById('shortsManualDrawer');
  if (!d) return;
  const open = typeof forceState === 'boolean' ? forceState : (d.style.display === 'none');
  d.style.display = open ? 'block' : 'none';
}

async function loadShortsSession(slug, showNotice = true) {
  if (!slug) return;
  const res = await fetch('/api/shorts/session?slug=' + encodeURIComponent(slug));
  const j = await res.json();
  if (!j.ok || !j.session) {
    showToast(j.error || 'Không tải được phiên Shorts');
    return;
  }
  SHORTS_SESSION = j.session;
  if (j.sessions && DATA && DATA.shorts) {
    DATA.shorts.sessions = j.sessions;
    populateShortsSessionSelect(j.sessions);
  }
  const pathEl = document.getElementById('shortsVideoPath');
  if (pathEl && SHORTS_SESSION.source_rel) pathEl.value = SHORTS_SESSION.source_rel;
  const qCfg = SHORTS_SESSION.search_config || {};
  if (qCfg.topic_query != null && document.getElementById('shortsTopicInput')) {
    document.getElementById('shortsTopicInput').value = qCfg.topic_query;
  }
  if (qCfg.min_duration && document.getElementById('shortsMinDur')) {
    document.getElementById('shortsMinDur').value = qCfg.min_duration;
  }
  if (qCfg.max_duration && document.getElementById('shortsMaxDur')) {
    document.getElementById('shortsMaxDur').value = qCfg.max_duration;
  }

  const clips = SHORTS_SESSION.clips || [];
  if (!clips.some(c => c.clip_id === SHORTS_ACTIVE_CLIP_ID)) {
    SHORTS_ACTIVE_CLIP_ID = clips.length ? clips[0].clip_id : null;
  }
  bindShortsSourcePlayer();
  renderShortsAll();
  if (showNotice) showToast(`Đã mở phiên Shorts: ${SHORTS_SESSION.title}`);
}

function bindShortsSourcePlayer() {
  const vid = document.getElementById('shortsSourceVideo');
  const empty = document.getElementById('shortsSourceEmpty');
  if (!vid || !empty) return;
  if (!SHORTS_SESSION || !SHORTS_SESSION.source_video_url || !SHORTS_SESSION.source_exists) {
    vid.removeAttribute('src');
    empty.style.display = 'flex';
    updateShortsCropGuideOverlay();
    return;
  }
  empty.style.display = 'none';
  if (vid.dataset.loadedUrl !== SHORTS_SESSION.source_video_url) {
    vid.dataset.loadedUrl = SHORTS_SESSION.source_video_url;
    vid.src = SHORTS_SESSION.source_video_url;
  }
  const lbl = document.getElementById('shortsSourceTimeTxt');
  if (lbl) lbl.textContent = `${fmtTc(vid.currentTime || 0)} / ${fmtTc(SHORTS_SESSION.source_duration || 0)}`;
  updateShortsCropGuideOverlay();
}

async function submitShortsIngest(forceReindex = false) {
  const video_path = document.getElementById('shortsVideoPath').value.trim();
  const url = document.getElementById('shortsUrlInput').value.trim();
  const srt_path = document.getElementById('shortsSrtPath').value.trim();
  const script_text = document.getElementById('shortsScriptInput').value.trim();
  const topic_query = document.getElementById('shortsTopicInput').value.trim();
  const min_duration = parseFloat(document.getElementById('shortsMinDur').value) || 30;
  const max_duration = parseFloat(document.getElementById('shortsMaxDur').value) || 60;
  const max_candidates = parseInt(document.getElementById('shortsMaxCands').value, 10) || 5;
  const profile = document.getElementById('shortsProfileSel').value || 'empire-edu';
  const fetch_start = document.getElementById('shortsFetchStart').value.trim();
  const fetch_duration = document.getElementById('shortsFetchDur').value.trim();

  if (!video_path && !url) {
    showToast('Hãy chọn file video nguồn trên máy hoặc nhập URL cần tải');
    return;
  }

  toggleConsole(true);
  const res = await fetch('/api/shorts/ingest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      video_path,
      url,
      srt_path,
      script_text,
      topic_query,
      min_duration,
      max_duration,
      max_candidates,
      profile,
      fetch_start: fetch_start || null,
      fetch_duration: fetch_duration || null,
      force_reindex: !!forceReindex,
      session_slug: (forceReindex && SHORTS_SESSION && SHORTS_SESSION.source_rel === video_path) ? SHORTS_SESSION.slug : null,
    }),
  });
  const j = await res.json();
  if (!j.ok) {
    const diag = document.getElementById('shortsDiagBox');
    if (diag) {
      diag.innerHTML = `<div class="pp-alert err"><strong>Không thể nạp video nguồn:</strong> ${esc(j.error || 'Lỗi không xác định')}</div>`;
    }
    showToast(j.error || 'Lỗi phân tích video nguồn');
    return;
  }
  if (j.session) {
    SHORTS_SESSION = j.session;
    if (j.sessions && DATA && DATA.shorts) {
      DATA.shorts.sessions = j.sessions;
      populateShortsSessionSelect(j.sessions);
    }
    SHORTS_ACTIVE_CLIP_ID = (SHORTS_SESSION.clips && SHORTS_SESSION.clips[0] && SHORTS_SESSION.clips[0].clip_id) || null;
    bindShortsSourcePlayer();
    renderShortsAll();
    return;
  }
  if (j.job) {
    watchJobById(j.job, async (rec) => {
      await loadBootstrap(false);
      const doneSlug = rec.result_meta && rec.result_meta.slug;
      if (doneSlug) {
        await loadShortsSession(doneSlug, true);
      }
    });
  }
}

async function requeryShortsTopic() {
  if (!SHORTS_SESSION) {
    await submitShortsIngest(false);
    return;
  }
  const topic_query = document.getElementById('shortsTopicInput').value.trim();
  const min_duration = parseFloat(document.getElementById('shortsMinDur').value) || 30;
  const max_duration = parseFloat(document.getElementById('shortsMaxDur').value) || 60;
  const max_candidates = parseInt(document.getElementById('shortsMaxCands').value, 10) || 5;

  const res = await fetch('/api/shorts/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: SHORTS_SESSION.slug,
      topic_query,
      min_duration,
      max_duration,
      max_candidates,
    }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Lỗi tìm lại ứng viên');
    return;
  }
  SHORTS_SESSION = j.session;
  if (j.sessions && DATA && DATA.shorts) {
    DATA.shorts.sessions = j.sessions;
    populateShortsSessionSelect(j.sessions);
  }
  const clips = SHORTS_SESSION.clips || [];
  if (!clips.some(c => c.clip_id === SHORTS_ACTIVE_CLIP_ID)) {
    SHORTS_ACTIVE_CLIP_ID = clips.length ? clips[0].clip_id : null;
  }
  renderShortsAll();
  showToast('Đã xếp hạng lại ứng viên từ transcript cache (không chạy lại Whisper)');
}

async function applyShortsScriptCorrection(clipId = null) {
  if (!SHORTS_SESSION) {
    showToast('Chưa mở phiên Shorts nào');
    return;
  }
  const inpId = clipId ? `shClipScript_${clipId}` : 'shortsScriptInput';
  const el = document.getElementById(inpId);
  const script_text = el ? el.value.trim() : '';
  if (!script_text) {
    showToast('Hãy nhập văn bản lời chuẩn cần đối chiếu chính tả');
    return;
  }
  const res = await fetch('/api/shorts/script', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: SHORTS_SESSION.slug, script_text, clip_id: clipId }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không áp được lời chuẩn');
    return;
  }
  SHORTS_SESSION = j.session;
  renderShortsAll();
  showToast(clipId ? `Đã soát chính tả cho ${clipId} (0s, không chạy lại Whisper)` : 'Đã cập nhật chính tả transcript toàn phiên');
}

async function copyShortsTranscriptForAi() {
  if (!SHORTS_SESSION) {
    showToast('Hãy phân tích video nguồn trước khi xuất transcript');
    return;
  }
  const topic = document.getElementById('shortsTopicInput').value.trim();
  const res = await fetch(`/api/shorts/export-transcript?slug=${encodeURIComponent(SHORTS_SESSION.slug)}&topic=${encodeURIComponent(topic)}`);
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không trích được transcript');
    return;
  }
  copyText(j.text, 'Đã chép Transcript có timecode để gửi cho AI ngoài');
}

async function importShortsExternalJson() {
  if (!SHORTS_SESSION) {
    showToast('Hãy mở phiên Shorts trước khi nhập JSON ứng viên');
    return;
  }
  const raw_json = document.getElementById('shortsExternalJsonInput').value.trim();
  if (!raw_json) {
    showToast('Hãy dán mảng JSON ứng viên');
    return;
  }
  const res = await fetch('/api/shorts/import-candidates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: SHORTS_SESSION.slug, raw_json }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'JSON ứng viên không hợp lệ');
    return;
  }
  SHORTS_SESSION = j.session;
  if (j.sessions) populateShortsSessionSelect(j.sessions);
  renderShortsAll();
  showToast('Đã kiểm chứng mốc & nhập danh sách ứng viên');
}

async function submitShortsManualClip() {
  if (!SHORTS_SESSION) {
    showToast('Hãy nạp hoặc chọn phiên video nguồn trước');
    return;
  }
  const title = document.getElementById('shortsManTitle').value.trim();
  const start = parseFloat(document.getElementById('shortsManStart').value) || 0;
  const end = parseFloat(document.getElementById('shortsManEnd').value) || (start + 35);
  const framing_mode = document.getElementById('shortsManFraming').value;
  const profile = document.getElementById('shortsProfileSel').value || 'empire-edu';

  const res = await fetch('/api/shorts/clip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: SHORTS_SESSION.slug, op: 'add', title, start, end, framing_mode, profile }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không thêm được đoạn thủ công');
    return;
  }
  SHORTS_SESSION = j.session;
  if (j.sessions) populateShortsSessionSelect(j.sessions);
  const clips = SHORTS_SESSION.clips || [];
  if (clips.length) SHORTS_ACTIVE_CLIP_ID = clips[clips.length - 1].clip_id;
  toggleShortsManualDrawer(false);
  renderShortsAll();
  showToast('Đã thêm đoạn cắt thủ công (trạng thái Đã duyệt)');
}

async function updateShortsClipField(clipId, patch) {
  if (!SHORTS_SESSION) return;
  const res = await fetch('/api/shorts/clip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: SHORTS_SESSION.slug, op: 'update', clip_id: clipId, patch }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Cập nhật clip thất bại');
    return;
  }
  SHORTS_SESSION = j.session;
  if (j.sessions) populateShortsSessionSelect(j.sessions);
  SHORTS_ACTIVE_CLIP_ID = clipId;
  renderShortsAll();
}

async function expandShortsClipContext(clipId, edge) {
  if (!SHORTS_SESSION) return;
  const clip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === clipId);
  if (!clip || !clip.context) return;
  if (edge === 'before' && clip.context.before && clip.context.before.length) {
    const prevSent = clip.context.before[clip.context.before.length - 1];
    await updateShortsClipField(clipId, { start: prevSent.t0 });
    seekShortsSource(prevSent.t0, false);
    showToast(`Đã lùi mốc vào về đầu câu #${prevSent.index + 1} (${prevSent.tc})`);
  } else if (edge === 'after' && clip.context.after && clip.context.after.length) {
    const nextSent = clip.context.after[0];
    await updateShortsClipField(clipId, { end: nextSent.t1 });
    seekShortsSource(Math.max(clip.start, nextSent.t1 - 3.0), false);
    showToast(`Đã nới mốc ra tới cuối câu #${nextSent.index + 1} (${fmtTc(nextSent.t1)})`);
  }
}

async function previewShortsClipFraming(clipId) {
  if (!SHORTS_SESSION) return;
  showToast(`Đang trích 3 khung nháp dọc 9:16 cho ${clipId}...`);
  const res = await fetch('/api/shorts/framing-preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: SHORTS_SESSION.slug, clip_id: clipId }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không tạo được ảnh nháp khung 9:16');
    return;
  }
  SHORTS_SESSION = j.session;
  SHORTS_ACTIVE_CLIP_ID = clipId;
  renderShortsAll();
  showToast(`Đã cập nhật dải 3 khung nháp 9:16 cho ${clipId}`);
}

async function renderShortsClips(clipIds) {
  if (!SHORTS_SESSION || !clipIds || !clipIds.length) {
    showToast('Chưa có clip nào được chọn để kết xuất');
    return;
  }
  const preview = !!(document.getElementById('shortsPreviewFast') && document.getElementById('shortsPreviewFast').checked);
  toggleConsole(true);
  const res = await fetch('/api/shorts/render', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: SHORTS_SESSION.slug, clip_ids: clipIds, preview }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không khởi chạy được tiến trình kết xuất Shorts');
    return;
  }
  if (j.session) {
    SHORTS_SESSION = j.session;
    renderShortsAll();
  }
  if (j.job) {
    const slugNow = SHORTS_SESSION.slug;
    watchJobById(j.job, async (rec) => {
      await loadShortsSession(slugNow, false);
      await loadBootstrap(false);
      const rendered = (rec.result_meta && rec.result_meta.rendered_clips) || [];
      const failed = (rec.result_meta && rec.result_meta.failed_clips) || {};
      const failCount = Object.keys(failed).length;
      if (rendered.length) {
        playShortsClipOnStage(rendered[0], true);
      }
      if (failCount > 0 && rendered.length > 0) {
        showToast(`Đã xuất ${rendered.length} clip, ${failCount} clip lỗi (có thể bấm Retry riêng clip lỗi)`);
      }
    });
  }
}

function renderApprovedShortsClips() {
  if (!SHORTS_SESSION) return;
  const approvedIds = (SHORTS_SESSION.clips || [])
    .filter(c => c.review_status === 'approved')
    .map(c => c.clip_id);
  if (!approvedIds.length) {
    showToast('Hãy bấm Duyệt ít nhất 1 đoạn ứng viên trước khi xuất hàng loạt');
    return;
  }
  renderShortsClips(approvedIds);
}

function playShortsClipOnStage(clipId, autoplay = true) {
  if (!SHORTS_SESSION) return;
  const clip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === clipId);
  if (!clip || !clip.latest_mp4_url) {
    showToast('Clip này chưa có bản MP4 đã render');
    return;
  }
  const ab = [{ key: 'short', label: `Short ${clip.latest_ready_revision_id}`, url: clip.latest_mp4_url, preserve_time: true }];
  if (clip.latest_safezone_url) {
    ab.push({ key: 'sz', label: 'Safe-Zone QA', url: clip.latest_safezone_url, is_image: true });
  }
  if (clip.framing_preview_url) {
    ab.push({ key: 'crop', label: '3 Khung Crop', url: clip.framing_preview_url, is_image: true });
  }
  loadStage({
    badge: `SHORT · ${clip.clip_id} · ${clip.latest_ready_revision_id} · ${clip.duration}s`,
    title: clip.title,
    desc: `${clip.start_tc} → ${clip.end_tc} · Bố cục ${clip.framing_mode} · ${clip.profile}`,
    mp4_url: clip.latest_mp4_url,
    vtt_url: clip.latest_vtt_url || '',
    srt_url: clip.latest_srt_url || '',
    ab_sources: ab,
    autoplay,
    revealStage: autoplay,
  });
}

async function exportShortsClipTimeline(clipId, format = 'fcpxml') {
  if (!SHORTS_SESSION) return;
  const res = await fetch('/api/shorts/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: SHORTS_SESSION.slug,
      clip_id: clipId,
      format,
      install_capcut: format === 'capcut',
    }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || `Xuất ${format} thất bại`);
    return;
  }
  if (j.session) {
    SHORTS_SESSION = j.session;
    renderShortsAll();
  }
  if (format === 'capcut') {
    showToast(`Đã xuất bản nháp đa lớp CapCut: ${j.path_rel}`);
  } else if (j.url) {
    const a = document.createElement('a');
    a.href = j.url;
    a.download = String(j.path_rel || '').split('/').pop() || `${clipId}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`Đã tải timeline ${format.toUpperCase()} (${j.path_rel})`);
  }
}

async function openShortsClipLiveTimeline(clipId) {
  if (!SHORTS_SESSION) return;
  let clip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === clipId);
  if (!clip) return;
  let editProjRel = clip.latest_edit_project_rel;
  if (!editProjRel) {
    const expRes = await fetch('/api/shorts/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: SHORTS_SESSION.slug, clip_id: clipId, format: 'fcpxml', install_capcut: false }),
    });
    const expJson = await expRes.json();
    if (expJson.ok && expJson.path_rel) {
      editProjRel = expJson.path_rel.replace(/\/exports\/[^/]+$/, '/edit-project.json');
    }
  }
  if (!editProjRel) {
    showToast('Không xác định được edit-project.json cho clip này');
    return;
  }
  const res = await fetch('/api/services/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service: 'edit_timeline', params: { video: editProjRel } }),
  });
  const j = await res.json();
  if (!j.ok) {
    showToast(j.error || 'Không mở được Live Timeline :8765');
    return;
  }
  window.open(j.url, '_blank');
}

function selectShortsActiveClip(clipId, seekStart = true) {
  SHORTS_ACTIVE_CLIP_ID = clipId;
  renderShortsAll();
  if (seekStart && SHORTS_SESSION) {
    const clip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === clipId);
    if (clip) seekShortsSource(clip.start, false);
  }
}

function seekShortsSource(sec, play = false) {
  const vid = document.getElementById('shortsSourceVideo');
  if (!vid || !vid.getAttribute('src')) return;
  const target = Math.max(0, Number(sec || 0));
  try {
    vid.currentTime = target;
  } catch (_) {}
  if (play) vid.play().catch(() => {});
}

function jumpShortsActiveEdge(mode) {
  if (!SHORTS_SESSION || !SHORTS_ACTIVE_CLIP_ID) return;
  const clip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === SHORTS_ACTIVE_CLIP_ID);
  if (!clip) return;
  if (mode === 'start') {
    seekShortsSource(clip.start, true);
  } else {
    seekShortsSource(Math.max(clip.start, clip.end - 3.0), true);
  }
}

async function setShortsEdgeFromPlayhead(edge) {
  if (!SHORTS_SESSION || !SHORTS_ACTIVE_CLIP_ID) {
    showToast('Hãy chọn 1 clip ứng viên bên dưới trước');
    return;
  }
  const vid = document.getElementById('shortsSourceVideo');
  if (!vid || !vid.getAttribute('src')) return;
  const cur = Number((vid.currentTime || 0).toFixed(2));
  await updateShortsClipField(SHORTS_ACTIVE_CLIP_ID, edge === 'start' ? { start: cur } : { end: cur });
  showToast(`Đã đặt mốc ${edge === 'start' ? 'Vào' : 'Ra'} = ${fmtTc(cur)}`);
}

function updateShortsCropGuideOverlay() {
  const guide = document.getElementById('shortsCropGuide');
  const badge = document.getElementById('shortsActiveClipBadge');
  if (!guide) return;
  if (!SHORTS_SESSION || !SHORTS_ACTIVE_CLIP_ID || !SHORTS_SESSION.source_exists) {
    guide.classList.remove('visible');
    if (badge) badge.textContent = 'Chưa chọn đoạn';
    return;
  }
  const clip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === SHORTS_ACTIVE_CLIP_ID);
  if (!clip) {
    guide.classList.remove('visible');
    return;
  }
  if (badge) {
    badge.textContent = `Đang soi: ${clip.clip_id} (${clip.start_tc} → ${clip.end_tc} · ${clip.framing_mode})`;
  }
  const sw = Number(SHORTS_SESSION.source_width || 1920);
  const sh = Number(SHORTS_SESSION.source_height || 1080);
  if (sw <= sh) {
    guide.classList.remove('visible');
    return;
  }
  const mode = clip.framing_mode || 'auto_focus';
  guide.classList.add('visible');
  if (mode === 'keep_board_blur') {
    guide.style.left = '0%';
    guide.style.width = '100%';
    guide.textContent = 'Giữ trọn ngang 16:9 (không cắt mất bảng)';
  } else if (mode === 'split_board') {
    const fx = Math.max(0, Math.min(1, Number(clip.board_focus_x != null ? clip.board_focus_x : 0.76)));
    const wPct = Math.min(100, ((sh * (1080 / 960)) / sw) * 100);
    const leftPct = (100 - wPct) * fx;
    guide.style.left = `${leftPct.toFixed(1)}%`;
    guide.style.width = `${wPct.toFixed(1)}%`;
    guide.textContent = `Vùng Bảng Top (${fx.toFixed(2)}) + Người nói (${Number(clip.focus_x || 0.5).toFixed(2)})`;
  } else {
    const fx = Math.max(0, Math.min(1, Number(clip.focus_x != null ? clip.focus_x : 0.5)));
    const wPct = Math.min(100, ((sh * (9 / 16)) / sw) * 100);
    const leftPct = (100 - wPct) * fx;
    guide.style.left = `${leftPct.toFixed(1)}%`;
    guide.style.width = `${wPct.toFixed(1)}%`;
    guide.textContent = `9:16 fx=${fx.toFixed(2)}`;
  }
}

function renderShortsAll() {
  renderShortsDiagnostics();
  renderShortsTranscript();
  renderShortsFilterBar();
  renderShortsClipsList();
  updateShortsCropGuideOverlay();
}

function renderShortsDiagnostics() {
  const box = document.getElementById('shortsDiagBox');
  if (!box) return;
  if (!SHORTS_SESSION) {
    box.innerHTML = '';
    return;
  }
  const S = SHORTS_SESSION;
  const alerts = [];
  alerts.push(`
    <div class="pp-alert info">
      <strong>Phiên đang mở:</strong> <code>${esc(S.slug)}</code> · Nguồn <code>${esc(S.source_rel)}</code>
      (<span class="tabular">${S.source_width}×${S.source_height} · ${Number(S.source_duration || 0).toFixed(1)}s</span>) ·
      Chỉ mục transcript: <code>${esc(S.transcript_method)}</code>
      (<span class="tabular">${S.sentence_count} câu · ${S.word_count} từ</span>${S.transcript_reused_from_cache ? ' · Tái sử dụng cache 0s' : ''}).
    </div>
  `);
  (S.diagnostics || []).forEach(d => {
    const cls = d.level === 'err' ? 'err' : (d.level === 'warn' ? 'warn' : 'info');
    alerts.push(`<div class="pp-alert ${cls}">${esc(d.message)}</div>`);
  });
  box.innerHTML = alerts.join('');
}

function renderShortsTranscript() {
  const listEl = document.getElementById('shortsTranscriptList');
  const cntEl = document.getElementById('shortsTrCount');
  if (!listEl) return;
  if (!SHORTS_SESSION || !SHORTS_SESSION.sentences || !SHORTS_SESSION.sentences.length) {
    if (cntEl) cntEl.textContent = '0 câu';
    listEl.innerHTML = `<div style="padding:12px;color:var(--color-ink-muted);font-size:var(--text-xs)">Không có câu thoại tự động (video không tiếng hoặc chưa bóc phụ đề). Bạn vẫn có thể bấm <strong>+ Thêm đoạn cắt thủ công</strong> để dựng theo mốc giây.</div>`;
    return;
  }
  const q = (document.getElementById('shortsTrFilter') ? document.getElementById('shortsTrFilter').value : '').trim().toLowerCase();
  const activeClip = (SHORTS_SESSION.clips || []).find(c => c.clip_id === SHORTS_ACTIVE_CLIP_ID);
  const sents = SHORTS_SESSION.sentences.filter(s => !q || String(s.text || '').toLowerCase().includes(q) || String(s.tc || '').includes(q));
  if (cntEl) cntEl.textContent = `${sents.length} / ${SHORTS_SESSION.sentences.length} câu`;

  listEl.innerHTML = sents.map(s => {
    const inClip = activeClip && s.t1 > activeClip.start + 0.08 && s.t0 < activeClip.end - 0.08;
    return `
      <div class="sh-sent-row ${inClip ? 'in-clip' : ''}" onclick="seekShortsSource(${Number(s.t0)}, true)">
        <span class="mono tabular" style="color:var(--color-ink-secondary)">#${s.index + 1} ${esc(s.tc)}</span>
        <span style="color:var(--color-ink)">${esc(s.text)}</span>
        <span style="display:inline-flex;gap:4px">
          ${SHORTS_ACTIVE_CLIP_ID ? `
            <button type="button" class="btn btn-sm" style="padding:2px 6px" onclick="event.stopPropagation();updateShortsClipField('${esc(SHORTS_ACTIVE_CLIP_ID)}', {start:${Number(s.t0)}})" title="Đặt đầu câu này làm Mốc Vào">Vào</button>
            <button type="button" class="btn btn-sm" style="padding:2px 6px" onclick="event.stopPropagation();updateShortsClipField('${esc(SHORTS_ACTIVE_CLIP_ID)}', {end:${Number(s.t1)}})" title="Đặt cuối câu này làm Mốc Ra">Ra</button>
          ` : ''}
        </span>
      </div>
    `;
  }).join('');
}

function renderShortsFilterBar() {
  const bar = document.getElementById('shortsFilterChips');
  if (!bar) return;
  const clips = (SHORTS_SESSION && SHORTS_SESSION.clips) || [];
  const counts = {
    all: clips.length,
    suggested: clips.filter(c => c.review_status === 'suggested').length,
    approved: clips.filter(c => c.review_status === 'approved').length,
    ready: clips.filter(c => !!c.latest_ready_revision_id).length,
    rejected: clips.filter(c => c.review_status === 'rejected').length,
  };
  const items = [
    ['all', 'Tất cả'],
    ['suggested', 'Đề xuất'],
    ['approved', 'Đã duyệt'],
    ['ready', 'Đã xuất MP4'],
    ['rejected', 'Đã loại'],
  ];
  bar.innerHTML = items.map(([id, lbl]) => `
    <button type="button" class="filter-chip ${SHORTS_FILTER === id ? 'active' : ''}" onclick="SHORTS_FILTER='${id}';renderShortsFilterBar();renderShortsClipsList()">
      <span>${lbl}</span>
      <span class="mono tabular">${counts[id]}</span>
    </button>
  `).join('');
}

function renderShortsClipsList() {
  const box = document.getElementById('shortsClipsList');
  if (!box) return;
  if (!SHORTS_SESSION) {
    box.innerHTML = `<div class="sheet-box sheet-pad" style="color:var(--color-ink-secondary);font-size:var(--text-sm)">Chưa mở phiên Video dài → Shorts nào. Hãy chọn một bài giảng/video dài trên máy rồi bấm <strong>Phân tích &amp; Đề xuất Shorts (0đ)</strong>.</div>`;
    return;
  }
  const E = (DATA && DATA.edit_studio) || { profiles: [], caption_styles: [] };
  const allClips = SHORTS_SESSION.clips || [];
  const filtered = allClips.filter(c => {
    if (SHORTS_FILTER === 'all') return true;
    if (SHORTS_FILTER === 'ready') return !!c.latest_ready_revision_id;
    return c.review_status === SHORTS_FILTER;
  });

  if (!filtered.length) {
    box.innerHTML = `<div class="sheet-box sheet-pad" style="color:var(--color-ink-secondary);font-size:var(--text-sm)">Không có đoạn nào trong bộ lọc hiện tại. Bấm <strong>+ Thêm đoạn cắt thủ công</strong> hoặc đổi từ khoá tìm kiếm.</div>`;
    return;
  }

  box.innerHTML = filtered.map(c => {
    const isAct = c.clip_id === SHORTS_ACTIVE_CLIP_ID;
    const ctx = c.context || { before: [], inside: [], after: [], boundary_warnings: [] };
    const rawWarns = [...(c.warnings || []), ...(ctx.boundary_warnings || [])];
    if (c.framing_probe && c.framing_probe.movement_warning) {
      rawWarns.push(c.framing_probe.movement_warning);
    }
    const allWarns = Array.from(new Set(rawWarns.filter(Boolean)));
    const revs = c.revisions || [];
    const renderingRev = revs.find(r => r.status === 'rendering');
    const epTag = c.episode_start_tc ? ` · Tập gốc: ${c.episode_start_tc} → ${c.episode_end_tc}` : '';

    return `
      <article class="sh-clip-sheet ${isAct ? 'active-clip' : ''} st-${esc(c.review_status)}" id="shCard_${esc(c.clip_id)}">
        <div class="sh-clip-head">
          <div style="min-width:0;flex:1 1 280px">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
              <strong class="mono">${esc(c.clip_id)}</strong>
              <span class="badge badge-edit">${esc(c.role_label_vi || c.role_tag)}</span>
              <span class="mono tabular" style="font-size:var(--text-xs);font-weight:600;color:var(--color-ink)">
                ${esc(c.start_tc)} → ${esc(c.end_tc)} (${Number(c.duration || 0).toFixed(1)}s${esc(epTag)})
              </span>
              ${c.latest_ready_revision_id ? `<span class="badge badge-ok">Đã xuất ${esc(c.latest_ready_revision_id)}</span>` : ''}
              ${c.has_unrendered_spec_edits ? `<span class="badge badge-vidgen">Mốc/bố cục mới v${c.spec_version} chưa xuất lại</span>` : ''}
              ${renderingRev ? `<span class="badge">Đang xuất ${esc(renderingRev.revision_id)}...</span>` : ''}
            </div>
            <input type="text" aria-label="Tiêu đề đoạn Short" value="${esc(c.title || '')}" style="font-weight:600" onchange="updateShortsClipField('${esc(c.clip_id)}', {title: this.value})">
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn btn-sm" onclick="selectShortsActiveClip('${esc(c.clip_id)}', true);seekShortsSource(${Number(c.start)}, true)">Xem trên nguồn</button>
            <button type="button" class="pp-status-btn ${c.review_status === 'suggested' ? 'active-pending' : ''}" onclick="updateShortsClipField('${esc(c.clip_id)}', {review_status:'suggested'})">Đề xuất</button>
            <button type="button" class="pp-status-btn ${c.review_status === 'approved' ? 'active-approved' : ''}" onclick="updateShortsClipField('${esc(c.clip_id)}', {review_status:'approved'})">Duyệt</button>
            <button type="button" class="pp-status-btn ${c.review_status === 'rejected' ? 'active-needs_work' : ''}" onclick="updateShortsClipField('${esc(c.clip_id)}', {review_status:'rejected'})">Loại</button>
          </div>
        </div>

        <div style="margin-top:10px;font-size:var(--text-xs);line-height:1.5;color:var(--color-ink-secondary)">
          <div><strong>Lý do chọn:</strong> ${esc(c.reason || '—')}</div>
          ${c.quote ? `<div style="margin-top:4px;color:var(--color-ink)"><strong>Trích lời mở &amp; chốt:</strong> “${esc(c.quote)}”</div>` : ''}
        </div>

        ${allWarns.length ? `
          <div class="pp-alert warn" style="margin-top:8px;margin-bottom:0">
            ${allWarns.map(w => `<div>• ${esc(w)}</div>`).join('')}
          </div>
        ` : ''}

        ${c.last_error ? `
          <div class="pp-alert err" style="margin-top:8px;margin-bottom:0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span><strong>Lỗi kết xuất trên riêng ${esc(c.clip_id)}:</strong> ${esc(c.last_error)}</span>
            <button type="button" class="btn btn-sm btn-signal" onclick="renderShortsClips(['${esc(c.clip_id)}'])">Thử lại clip này (Retry)</button>
          </div>
        ` : ''}

        <!-- Context Before & After Sentences -->
        <div class="sh-context-grid">
          <div class="pp-subbox">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;font-size:var(--text-xs)">
              <strong>Ngữ cảnh ngay trước Mốc Vào</strong>
              ${ctx.before && ctx.before.length ? `<button type="button" class="btn btn-sm" style="padding:2px 8px" onclick="expandShortsClipContext('${esc(c.clip_id)}', 'before')">Lùi lấy câu trước</button>` : ''}
            </div>
            <div style="font-size:var(--text-xs);color:var(--color-ink-secondary)">
              ${(ctx.before && ctx.before.length)
                ? ctx.before.map(s => `<div style="cursor:pointer" onclick="seekShortsSource(${Number(s.t0)}, true)"><span class="mono tabular">[${esc(s.tc)}]</span> ${esc(s.text)}</div>`).join('')
                : '<span style="color:var(--color-ink-muted)">(Đầu bài giảng hoặc không có câu thoại liền trước)</span>'}
            </div>
          </div>

          <div class="pp-subbox">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;font-size:var(--text-xs)">
              <strong>Ngữ cảnh ngay sau Mốc Ra</strong>
              ${ctx.after && ctx.after.length ? `<button type="button" class="btn btn-sm" style="padding:2px 8px" onclick="expandShortsClipContext('${esc(c.clip_id)}', 'after')">Nới lấy câu sau</button>` : ''}
            </div>
            <div style="font-size:var(--text-xs);color:var(--color-ink-secondary)">
              ${(ctx.after && ctx.after.length)
                ? ctx.after.map(s => `<div style="cursor:pointer" onclick="seekShortsSource(${Number(s.t0)}, true)"><span class="mono tabular">[${esc(s.tc)}]</span> ${esc(s.text)}</div>`).join('')
                : '<span style="color:var(--color-ink-muted)">(Cuối bài giảng hoặc không có câu thoại liền sau)</span>'}
            </div>
          </div>
        </div>

        <!-- Trim & 9:16 Framing Controls -->
        <div class="sh-controls-grid">
          <div class="field-group">
            <label class="field-label">Mốc Vào (s)</label>
            <input type="text" class="tabular" aria-label="Mốc Vào giây" value="${Number(c.start).toFixed(2)}" onchange="updateShortsClipField('${esc(c.clip_id)}', {start: parseFloat(this.value)||0})">
          </div>
          <div class="field-group">
            <label class="field-label">Mốc Ra (s)</label>
            <input type="text" class="tabular" aria-label="Mốc Ra giây" value="${Number(c.end).toFixed(2)}" onchange="updateShortsClipField('${esc(c.clip_id)}', {end: parseFloat(this.value)||1})">
          </div>
          <div class="field-group">
            <label class="field-label">Bố cục dọc 9:16 (Mặt &amp; Bảng)</label>
            <select aria-label="Chế độ bố cục dọc 9:16" onchange="updateShortsClipField('${esc(c.clip_id)}', {framing_mode: this.value})">
              <option value="auto_focus" ${c.framing_mode === 'auto_focus' ? 'selected' : ''}>auto_focus — Tự bám người nói</option>
              <option value="manual_focus" ${c.framing_mode === 'manual_focus' ? 'selected' : ''}>manual_focus — Khóa tâm ngang tay</option>
              <option value="keep_board_blur" ${c.framing_mode === 'keep_board_blur' ? 'selected' : ''}>keep_board_blur — Giữ trọn bảng 16:9 + nền mờ</option>
              <option value="split_board" ${c.framing_mode === 'split_board' ? 'selected' : ''}>split_board — Bảng 50% trên + Người nói 50% dưới</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Tâm người (0–1)</label>
            <input type="text" class="tabular" aria-label="Tâm ngang người nói focus_x" value="${Number(c.focus_x != null ? c.focus_x : 0.5).toFixed(2)}" onchange="updateShortsClipField('${esc(c.clip_id)}', {focus_x: parseFloat(this.value), framing_mode: '${esc(c.framing_mode === 'auto_focus' ? 'manual_focus' : c.framing_mode)}'})">
          </div>
          <div class="field-group">
            <label class="field-label">Profile hậu kỳ</label>
            <select aria-label="Profile hậu kỳ" onchange="updateShortsClipField('${esc(c.clip_id)}', {profile: this.value})">
              ${(E.profiles || []).map(p => `<option value="${esc(p.id)}" ${p.id === c.profile ? 'selected' : ''}>${esc(p.id)}</option>`).join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Kiểu phụ đề</label>
            <select aria-label="Kiểu phụ đề" onchange="updateShortsClipField('${esc(c.clip_id)}', {caption_style: this.value})">
              ${(E.caption_styles || []).map(cs => `<option value="${esc(cs.id)}" ${cs.id === c.caption_style ? 'selected' : ''}>${esc(cs.id)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${c.framing_mode === 'split_board' ? `
          <div class="pp-two-col" style="margin-top:8px">
            <div class="field-group">
              <label class="field-label">Tâm vùng bảng trích từ video gốc (0 = trái, 0.76 = bảng phải)</label>
              <input type="text" class="tabular" aria-label="Tâm ngang vùng bảng" value="${Number(c.board_focus_x != null ? c.board_focus_x : 0.76).toFixed(2)}" onchange="updateShortsClipField('${esc(c.clip_id)}', {board_focus_x: parseFloat(this.value)||0.76})">
            </div>
            <div class="field-group">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <label class="field-label">Hoặc đính kèm ảnh/sơ đồ bảng nét cao (tuỳ chọn)</label>
                <label class="btn btn-sm" style="cursor:pointer;padding:2px 8px">
                  <span>Tải ảnh bảng</span>
                  <input type="file" accept=".png,.jpg,.jpeg,.webp,.mp4" style="display:none" onchange="uploadShortsBoardFile(this.files[0], '${esc(c.clip_id)}')">
                </label>
              </div>
              <input type="text" aria-label="Đường dẫn ảnh hoặc clip bảng" value="${esc(c.board_media_path || '')}" placeholder="Để trống = tự cắt vùng bảng từ video nguồn" onchange="updateShortsClipField('${esc(c.clip_id)}', {board_media_path: this.value})">
            </div>
          </div>
        ` : ''}

        <details style="margin-top:8px;font-size:var(--text-xs);color:var(--color-ink-secondary)">
          <summary style="cursor:pointer;font-weight:600">Tuỳ chọn nâng cao: Tách 2 góc máy giữa đoạn / Soát chính tả riêng đoạn này</summary>
          <div class="pp-two-col" style="margin-top:8px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <div class="field-group">
                <label class="field-label">Mốc đổi góc máy (giây nguồn)</label>
                <input type="text" class="tabular" aria-label="Giây đổi góc máy" value="${c.angle_split_sec != null ? c.angle_split_sec : ''}" placeholder="Để trống = 1 góc" onchange="updateShortsClipField('${esc(c.clip_id)}', {angle_split_sec: this.value === '' ? null : parseFloat(this.value)})">
              </div>
              <div class="field-group">
                <label class="field-label">Tâm ngang sau mốc đổi (0–1)</label>
                <input type="text" class="tabular" aria-label="Focus X sau đổi góc" value="${c.focus_x_after != null ? c.focus_x_after : ''}" placeholder="0.72" onchange="updateShortsClipField('${esc(c.clip_id)}', {focus_x_after: this.value === '' ? null : parseFloat(this.value)})">
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Khóa chính tả riêng đoạn này (<code>--script</code>)</label>
              <div style="display:flex;gap:6px">
                <input type="text" id="shClipScript_${esc(c.clip_id)}" aria-label="Lời chuẩn riêng cho clip" placeholder="Dán câu chuẩn nếu muốn sửa từ chuyên ngành...">
                <button type="button" class="btn btn-sm" onclick="applyShortsScriptCorrection('${esc(c.clip_id)}')">Áp dụng</button>
              </div>
            </div>
          </div>
        </details>

        ${c.framing_preview_url ? `
          <div>
            <img class="sh-framing-strip-img" src="${esc(c.framing_preview_url)}" alt="Dải xem nháp 3 khung dọc 9:16 của ${esc(c.clip_id)}">
          </div>
        ` : ''}

        <!-- Render, Preview & Editable Timeline Delivery Bar -->
        <div class="sh-footer-bar">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm" onclick="previewShortsClipFraming('${esc(c.clip_id)}')">Xem nháp khung 9:16 (3 mốc)</button>
            <button type="button" class="btn btn-signal btn-sm" onclick="renderShortsClips(['${esc(c.clip_id)}'])">
              ${c.latest_ready_revision_id ? 'Kết xuất bản mới' : 'Render MP4 dọc + SRT + Safe-Zone'}
            </button>
            ${c.latest_mp4_url ? `
              <button type="button" class="btn btn-primary btn-sm" onclick="playShortsClipOnStage('${esc(c.clip_id)}', true)">Chiếu trên màn 9:16 phải</button>
              <a class="btn btn-sm" href="${esc(c.latest_mp4_url)}" download="${esc(String(c.latest_mp4_url).split('?')[0].split('/').pop() || (c.clip_id + '.mp4'))}">Tải MP4</a>
            ` : ''}
            ${c.latest_srt_url ? `<a class="btn btn-sm" href="${esc(c.latest_srt_url)}" download="${esc(String(c.latest_srt_url).split('?')[0].split('/').pop() || (c.clip_id + '.srt'))}">Tải .SRT</a>` : ''}
            ${c.latest_safezone_url ? `<a class="btn btn-sm" href="${esc(c.latest_safezone_url)}" target="_blank" rel="noopener">Safe-Zone JPG ${EXT_SVG}</a>` : ''}
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm" onclick="openShortsClipLiveTimeline('${esc(c.clip_id)}')">Mở Timeline :8765</button>
            <button type="button" class="btn btn-sm" onclick="exportShortsClipTimeline('${esc(c.clip_id)}', 'capcut')">Đẩy CapCut</button>
            <button type="button" class="btn btn-sm" onclick="exportShortsClipTimeline('${esc(c.clip_id)}', 'fcpxml')">.FCPXML</button>
            <button type="button" class="btn btn-sm" onclick="exportShortsClipTimeline('${esc(c.clip_id)}', 'xml')">.XML</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

loadBootstrap(false);
