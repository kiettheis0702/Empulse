import { useEffect, useState, useLayoutEffect, useRef } from 'react'
import { VideoViewer } from './VideoViewer'
import { Clapperboard, CircleAlert, RefreshCw, Plus, Search } from 'lucide-react'
import { useApp } from '../../shell/app'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { FieldSelect } from '../../shared/FieldSelect'
import { labels, probe, useLibrary, stamp, type Version } from './api'
import { VideoCard } from './VideoCard'

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()
export default function Videos() {
  const { params } = useRoute()
  const q = params.get('q') ?? ''
  const status = params.get('status') ?? ''
  const channel = params.get('channel') ?? ''
  const sort = params.get('sort') ?? 'new'
  const { data, dataUpdatedAt, error, retry, isPending } = useLibrary()
  const all = data?.items ?? []
  const open = all.find((v) => v.key === params.get('key'))
  const [missing, setMissing] = useState(new Set<string>())
  function markMissing(x: Version) {
    setMissing((prev) => new Set(prev).add(stamp(x)))
  }
  // A film put back in place keeps its date, so ask again for the missing ones after each read.
  useEffect(() => {
    let current = true
    for (const x of all.flatMap((v) => v.versions).filter((x) => missing.has(stamp(x))))
      void probe(x.url).then((status) => {
        if (!current || !status || status >= 400) return
        setMissing((prev) => new Set([...prev].filter((s) => s !== stamp(x))))
      })
    return () => {
      current = false
    }
    // Only a new read is a reason to ask.
  }, [dataUpdatedAt])
  const last = useRef<string>()
  useLayoutEffect(() => {
    if (!open && last.current)
      document
        .querySelector<HTMLButtonElement>('.video-card[data-key="' + CSS.escape(last.current) + '"]')
        ?.focus()
    last.current = open?.key
  }, [open])
  const term = plain(q)
  const list = all.filter(
    (v) =>
      (!status || status === v.status) &&
      (!channel || v.channel === channel) &&
      plain(v.title + ' ' + v.key).includes(term),
  )
  // The API already orders groups by latest update, including trial versions.
  if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  const channels = [...new Set(all.map((v) => v.channel))].sort((a, b) => a.localeCompare(b, 'vi'))
  const bare = !all.length
  const loading = bare && (isPending || data?.refreshing)
  const issue = data?.error || error?.message
  const empty = bare && !issue && !loading
  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch))
      if (value) next.set(key, value)
      else next.delete(key)
    replaceRoute('video', next)
  }
  // Opening adds one history entry, so Back closes the viewer. Closing takes that entry away again
  // and keeps the filters chosen meanwhile. A viewer opened from a link has no entry to go back to.
  const closing = useRef(false)
  function show(key: string) {
    if (open) return update({ key })
    go('video', { ...Object.fromEntries(params), key })
    history.replaceState({ viewer: true }, '')
  }
  function close() {
    if (closing.current) return
    if (!history.state?.viewer) return update({ key: '' })
    closing.current = true
    const rest = new URLSearchParams(params)
    rest.delete('key')
    addEventListener(
      'hashchange',
      () => {
        closing.current = false
        replaceRoute('video', rest)
      },
      { once: true },
    )
    history.back()
  }
  const { newChat } = useApp()
  const starting = useRef(false)
  const [problem, report] = useState('')
  async function start(prefix = '') {
    if (starting.current) return
    starting.current = true
    try {
      await newChat(prefix)
    } finally {
      starting.current = false
    }
  }
  function create() {
    report('')
    start().catch((e: Error) => report(e.message))
  }
  const createButton = (
    <button className="btn-primary" data-new="" onClick={create}>
      <Plus aria-hidden />
      Video mới
    </button>
  )
  return (
    <main className="page-video" aria-label="Video">
      <section className="library" aria-label="Kho video">
        <div className="library-head">
          <h1>Video</h1>
          <label className="search">
            <Search aria-hidden />
            <input
              id="video-search"
              type="search"
              aria-label="Tìm video"
              placeholder="Tìm video…"
              autoComplete="off"
              value={q}
              disabled={bare}
              onChange={(e) => update({ q: e.target.value })}
            />
          </label>
          {!empty && createButton}
        </div>
        <div className="library-filters">
          <div className="status-filter" role="group" aria-label="Trạng thái">
            {Object.entries({ '': 'Tất cả', ...labels }).map(([id, label]) => (
              <button
                key={id}
                data-status={id}
                aria-pressed={status === id}
                disabled={bare}
                onClick={() => update({ status: id })}
              >
                {label}
                {!bare && (
                  <>
                    {' '}
                    <span>{all.filter((v) => !id || v.status === id).length}</span>
                  </>
                )}
              </button>
            ))}
          </div>
          <FieldSelect
            id="channel"
            aria-label="Kênh"
            disabled={bare}
            value={channel}
            onChange={(e) => update({ channel: e.target.value })}
          >
            <option value="">Mọi kênh</option>
            {channels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </FieldSelect>
          <FieldSelect
            id="sort"
            aria-label="Sắp xếp"
            disabled={bare}
            value={sort}
            onChange={(e) => update({ sort: e.target.value })}
          >
            <option value="new">Mới nhất</option>
            <option value="name">Theo tên</option>
          </FieldSelect>
        </div>
        {problem && (
          <div className="library-note" role="alert">
            <CircleAlert aria-hidden />
            {problem}
          </div>
        )}
        {!bare && issue && (
          <div className="library-note" role="alert">
            <CircleAlert aria-hidden />
            {issue}
            <button className="btn" onClick={retry}>
              <RefreshCw aria-hidden />
              Thử lại
            </button>
          </div>
        )}
        <div className="library-scroll">
          {loading ? (
            <div className="video-grid" role="status" aria-label="Đang đọc kho video">
              {Array.from({ length: 14 }, (_, i) => (
                <div key={i}>
                  <div className="skeleton video-thumb" />
                  <div className="skeleton line" />
                  <div className="skeleton line short" />
                </div>
              ))}
            </div>
          ) : empty ? (
            <div className="library-empty">
              <Clapperboard aria-hidden />
              <h2>Chưa có video nào</h2>
              <p className="meta">
                Video dựng xong sẽ tự hiện ở đây. Bắt đầu bằng một ý tưởng, một bài viết hoặc một đoạn quay.
              </p>
              {createButton}
            </div>
          ) : bare ? (
            <div className="library-empty">
              <CircleAlert aria-hidden />
              <h2>Chưa đọc được kho video</h2>
              <p className="meta">{issue}</p>
              <button className="btn" onClick={retry}>
                <RefreshCw aria-hidden />
                Thử lại
              </button>
            </div>
          ) : !list.length ? (
            <div className="library-empty">
              <Search aria-hidden />
              <h2>Không có video khớp</h2>
              <p className="meta">Thử từ khác hoặc bỏ bớt bộ lọc.</p>
              <button
                className="btn"
                data-reset=""
                onClick={() => {
                  update({ q: '', status: '', channel: '' })
                  document.getElementById('video-search')?.focus()
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="video-grid">
              {list.map((v) => (
                <VideoCard
                  key={v.key}
                  video={v}
                  current={v === open}
                  missing={!!v.versions[0] && missing.has(stamp(v.versions[0]))}
                  read={dataUpdatedAt}
                  markMissing={markMissing}
                  open={() => show(v.key)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
      {open && (
        <VideoViewer
          read={dataUpdatedAt}
          key={open.key}
          video={open}
          missing={missing}
          markMissing={markMissing}
          close={close}
          chat={(version) =>
            start(
              (version ? 'Sửa' : 'Dựng') +
                ' video “' +
                open.title +
                '” (' +
                (open.slug ? 'projects/' + open.slug : (version?.name ?? open.title)) +
                '): ',
            )
          }
        />
      )}
    </main>
  )
}
