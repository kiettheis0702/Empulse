import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronRight, Columns2, FileText, MessageSquare, Play, X } from 'lucide-react'
import { go, useRoute } from '../../shell/route'
import { usePlayback } from '../../shared/Player'
import { clock, date, probe, stamp, type Video, type Version } from './api'
import { Playback, versionName, size, lostSrt } from './Playback'
export { webVtt, versionName } from './Playback'
interface Props {
  video: Video
  read: number
  close: () => void
  missing: Set<string>
  markMissing: (x: Version) => void
  chat: (version?: Version) => Promise<void>
}

export function VideoViewer({ video: v, read, close, missing, markMissing, chat }: Props) {
  const { params } = useRoute()
  const requested = params.get('ban')
  const [id, select] = useState(requested)
  useEffect(() => select(requested), [requested])
  const [problem, report] = useState('')
  const x = v.versions.find((q) => q.id === id) ?? v.versions[0]
  const main = v.versions.filter((q) => q.kind === 'Video')
  const other = v.versions.filter((q) => q.kind !== 'Video')
  const [panel, setPanel] = useState(() => matchMedia('(min-width: 1100px)').matches)
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const media = matchMedia('(min-width: 1100px)')
    // A modal dialog would cover a full-screen film, so wait until it is closed.
    function resize() {
      if (!document.fullscreenElement) setPanel(media.matches)
    }
    media.addEventListener('change', resize)
    document.addEventListener('fullscreenchange', resize)
    return () => {
      media.removeEventListener('change', resize)
      document.removeEventListener('fullscreenchange', resize)
    }
  }, [])
  useEffect(() => usePlayback.getState().player?.pause(), [])
  // Take the message back once the lost subtitles can be downloaded again.
  useEffect(() => {
    if (problem !== lostSrt || !x?.srt) return
    let current = true
    void probe(x.srt).then((status) => {
      if (current && status && status < 400) report('')
    })
    return () => {
      current = false
    }
  }, [read])
  // The same element serves as side panel and full-screen dialog, so resizing never restarts the film.
  useLayoutEffect(() => {
    const el = dialog.current!
    const focused = el.contains(document.activeElement) ? document.activeElement : title.current
    if (panel) el.show()
    else el.showModal()
    ;(focused as HTMLElement | null)?.focus()
    return () => el.close()
  }, [panel])
  useEffect(() => {
    if (!panel) return
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.fullscreenElement) close()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [panel, close])

  function talk(version?: Version) {
    report('')
    chat(version).catch((e: Error) => report(e.message))
  }
  const alert = problem && (
    <p role="alert" className="warn mt-3">
      {problem}
    </p>
  )
  function row(q: Version) {
    return (
      <button
        key={q.id}
        className="version"
        data-version={v.versions.indexOf(q)}
        title={q.name}
        aria-current={x === q ? 'true' : undefined}
        onClick={() => {
          report('')
          select(q.id)
        }}
      >
        <Play aria-hidden />
        <span className="min-w-0">
          <strong>{versionName(v, q)}</strong>
          <small>
            {clock(q.duration)} · {size(q)}
          </small>
        </span>
        <time>{date(q.updated).replace(/\/\d{4}/, '')}</time>
      </button>
    )
  }
  const content = (
    <>
      <div className="viewer-head">
        <h2 id="viewer-title" ref={title} tabIndex={-1} autoFocus>
          {v.title}
        </h2>
        <button className="icon-btn" data-close="" title="Đóng" aria-label="Đóng" onClick={close}>
          <X aria-hidden />
        </button>
      </div>
      <div className="viewer-body">
        {!x ? (
          <>
            <p>Video này đã có kịch bản nhưng chưa dựng lần nào.</p>
            <div className="viewer-actions main">
              {v.slug && (
                <button className="btn-primary" onClick={() => go('dung-moi', { 'du-an': v.slug! })}>
                  <FileText aria-hidden />
                  Mở kịch bản
                </button>
              )}
              <button className="btn" data-chat="build" onClick={() => talk()}>
                <MessageSquare aria-hidden />
                Chat để dựng
              </button>
            </div>
            {alert}
          </>
        ) : (
          <>
            <Playback
              read={read}
              key={stamp(x)}
              video={v}
              version={x}
              missing={missing.has(stamp(x))}
              markMissing={() => markMissing(x)}
              edit={() => talk(x)}
              report={report}
            />
            {alert}
            <section className="versions" aria-label="Phiên bản">
              <h3>
                {main.length ? 'Bản chính' : 'Bản thử'} <span>{main.length || other.length}</span>
                {v.versions.length > 1 && (
                  <button
                    className="btn quiet"
                    onClick={() =>
                      go('video', {
                        ...Object.fromEntries(params),
                        so: '1',
                        trai: x.id,
                        phai: v.versions.find((other) => other.id !== x.id)!.id,
                      })
                    }
                  >
                    <Columns2 aria-hidden />
                    So sánh
                  </button>
                )}
              </h3>
              {(main.length ? main : other).map(row)}
              {!!main.length && !!other.length && (
                <details open={other.includes(x)}>
                  <summary>
                    <ChevronRight aria-hidden />
                    Bản thử và so sánh <span>{other.length}</span>
                  </summary>
                  {other.map(row)}
                </details>
              )}
            </section>
          </>
        )}
      </div>
    </>
  )
  return (
    <dialog
      className="viewer"
      aria-labelledby="viewer-title"
      data-aspect={x ? (x.width > x.height ? 'wide' : 'tall') : undefined}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      {content}
    </dialog>
  )
}
