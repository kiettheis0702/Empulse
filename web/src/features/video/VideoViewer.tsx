import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Captions,
  CircleAlert,
  ChevronRight,
  Download,
  FileX2,
  FolderOpen,
  Maximize,
  MessageSquare,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { create } from 'zustand'
import { usePlayback } from '../../shared/Player'
import { api, ApiError } from '../../shared/api'
import { clock, date, labels, probe, stamp, type Video, type Version } from './api'

export function versionName(video: Video, version: Version) {
  const stem = version.name.replace(/\.[^.]+$/, '')
  const label =
    (stem.startsWith(video.key) ? stem.slice(video.key.length).replace(/^[.\-_ ]+/, '') : stem) || 'Bản gốc'
  const same = video.versions.filter((v) => v.kind === version.kind && v.name === version.name)
  const index = same.indexOf(version)
  return index > 0 ? label + ' (' + (index + 1) + ')' : label
}
const size = (x: Version) => (x.size_mb === null ? '—' : String(x.size_mb).replace('.', ',') + ' MB')
const noSrt = 'Bản này không có tệp phụ đề'
const lostSrt = 'Không còn tệp phụ đề trên máy.'

export function webVtt(srt: string) {
  return (
    'WEBVTT\n\n' +
    srt
      .replace(/^\uFEFF/, '')
      .replace(/\r\n?/g, '\n')
      .replace(/^(\d+:\d\d:\d\d),(\d{3})\s+-->\s+(\d+:\d\d:\d\d),(\d{3})/gm, '$1.$2 --> $3.$4')
  )
}

// At least one complete time line followed by words. An unfinished file has none.
const cue = /^(\d+:)?\d\d:\d\d\.\d{3}[ \t]+-->[ \t]+(\d+:)?\d\d:\d\d\.\d{3}.*\n.*\S/m

// Sound and captions stay as chosen across versions and videos.
const useChoices = create(() => ({ muted: false, captions: true }))

/** `read` is when the list was last read: captions that failed are tried again after it. */
function useSubtitles(url: string | null, read: number) {
  const [source, setSource] = useState('')
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(read)
  useEffect(() => {
    if (failed) setAttempt(read)
  }, [read])
  useEffect(() => {
    setSource('')
    setFailed(false)
    if (!url) return
    const controller = new AbortController()
    let src = ''
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.text()
      })
      .then((text) => {
        if (controller.signal.aborted) return
        const vtt = webVtt(text)
        if (!cue.test(vtt)) throw new Error()
        src = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }))
        setSource(src)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => {
      controller.abort()
      if (src) URL.revokeObjectURL(src)
    }
  }, [url, attempt])
  return { source, failed }
}

interface Props {
  video: Video
  read: number
  close: () => void
  missing: Set<string>
  markMissing: (x: Version) => void
  chat: (version?: Version) => Promise<void>
}

export function VideoViewer({ video: v, read, close, missing, markMissing, chat }: Props) {
  const [id, select] = useState(v.versions[0]?.id)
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
            <div className="viewer-actions">
              <button className="btn-primary" data-chat="build" onClick={() => talk()}>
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

interface PlayerProps {
  video: Video
  read: number
  version: Version
  missing: boolean
  markMissing: () => void
  edit: () => void
  report: (problem: string) => void
}
function Playback({ video: v, read, version: x, missing, markMissing, edit, report }: PlayerProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const [position, seek] = useState(0)
  const [playing, setPlaying] = useState(false)
  const { muted, captions } = useChoices()
  const [broken, setBroken] = useState(false)
  const { source, failed } = useSubtitles(x.srt, read)
  const idle = missing || broken
  const srtProblem = !x.srt ? noSrt : failed ? 'Không đọc được tệp phụ đề' : ''
  const play = playing ? 'Tạm dừng' : 'Phát'
  const sound = muted ? 'Bật tiếng' : 'Tắt tiếng'
  useEffect(() => {
    const el = ref.current
    const stop = usePlayback.subscribe((state) => {
      if (state.playing) el?.pause()
    })
    return () => {
      stop()
      el?.pause()
    }
  }, [missing, broken])
  // Without the `default` attribute, which would show captions again on every new version.
  // A film that comes back has a new element, so its track needs the choice as well.
  useEffect(() => {
    const track = ref.current?.textTracks[0]
    if (track) track.mode = captions ? 'showing' : 'disabled'
  }, [captions, source, idle])
  function toggle() {
    const el = ref.current
    if (!el) return
    if (el.paused)
      // A media error is handled by onError; other rejections only mean that a pause came first.
      void el.play().catch(() => {})
    else el.pause()
  }
  // A lost file and a codec the browser cannot play raise the same media error.
  async function diagnose() {
    const status = await probe(x.url)
    if (status === 404) markMissing()
    else setBroken(true)
  }
  async function reveal() {
    report('')
    try {
      await api('videos-library/media/' + encodeURIComponent(x.id) + '/reveal', {})
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) markMissing()
      else report((e as Error).message)
    }
  }
  async function download(url: string) {
    report('')
    const status = await probe(url)
    if (status === 404) {
      if (url !== x.srt) markMissing()
      else report(lostSrt)
      return
    }
    if (status >= 400 || !status) {
      report('Không tải được tệp. Hãy thử lại.')
      return
    }
    const a = document.createElement('a')
    a.href = url
    a.download = ''
    a.click()
  }
  return (
    <>
      <div className="viewer-top">
        <div className="viewer-screen">
          {missing ? (
            <div className="viewer-missing">
              <FileX2 aria-hidden />
              Không còn tệp này trên máy. Chọn bản khác bên dưới.
            </div>
          ) : broken ? (
            <div className="viewer-missing" role="alert">
              <CircleAlert aria-hidden />
              Không phát được bản này ở đây. Tải về để xem.
            </div>
          ) : (
            <>
              <video
                ref={ref}
                src={x.url}
                poster={x.poster ?? undefined}
                playsInline
                preload="metadata"
                muted={muted}
                onPlay={() => {
                  usePlayback.getState().player?.pause()
                  setPlaying(true)
                }}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
                onError={diagnose}
              >
                {source && <track kind="subtitles" srcLang="vi" label="Tiếng Việt" src={source} />}
              </video>
              {!playing && (
                <button className="big-play" title="Phát" aria-label="Phát" onClick={toggle}>
                  <Play aria-hidden />
                </button>
              )}
            </>
          )}
        </div>
        <dl className="viewer-facts">
          <div>
            <dt>Trạng thái</dt>
            <dd>{labels[v.status]}</dd>
          </div>
          <div>
            <dt>Thời lượng</dt>
            <dd>{clock(x.duration)}</dd>
          </div>
          <div>
            <dt>Khung hình</dt>
            <dd>
              {x.width} × {x.height}
            </dd>
          </div>
          <div>
            <dt>Dung lượng</dt>
            <dd>{size(x)}</dd>
          </div>
          <div>
            <dt>Dựng lúc</dt>
            <dd>{date(x.updated)}</dd>
          </div>
          <div>
            <dt>Kênh</dt>
            <dd>{v.channel}</dd>
          </div>
        </dl>
      </div>
      <div className="transport">
        <button className="icon-btn" title={play} aria-label={play} disabled={idle} onClick={toggle}>
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
        <input
          type="range"
          min="0"
          max={x.duration}
          value={position}
          aria-label="Vị trí phát"
          disabled={idle}
          onChange={(e) => {
            if (ref.current) ref.current.currentTime = +e.target.value
          }}
        />
        <span className="clock">
          {clock(position)} / {clock(x.duration)}
        </span>
        <button
          className="icon-btn"
          data-captions=""
          aria-pressed={!!source && !idle && captions}
          disabled={!source || idle}
          title={srtProblem || 'Phụ đề'}
          aria-label="Phụ đề"
          onClick={() => useChoices.setState({ captions: !captions })}
        >
          <Captions aria-hidden />
        </button>
        <button
          className="icon-btn"
          title={sound}
          aria-label={sound}
          disabled={idle}
          onClick={() => useChoices.setState({ muted: !muted })}
        >
          {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
        </button>
        <button
          className="icon-btn"
          title="Toàn màn hình"
          aria-label="Toàn màn hình"
          disabled={idle}
          onClick={() => ref.current?.requestFullscreen?.().catch(() => {})}
        >
          <Maximize aria-hidden />
        </button>
      </div>
      <div className="viewer-actions">
        <button className="btn-primary" data-chat="edit" onClick={edit}>
          <MessageSquare aria-hidden />
          Chat để sửa
        </button>
        <button className="btn" disabled={missing} onClick={() => download(x.url + '?download=1')}>
          <Download aria-hidden />
          Tải MP4
        </button>
        <button
          className="btn"
          disabled={!x.srt}
          title={x.srt ? undefined : noSrt}
          onClick={() => x.srt && download(x.srt)}
        >
          <Download aria-hidden />
          Tải SRT
        </button>
        <button className="btn" disabled={missing} onClick={reveal}>
          <FolderOpen aria-hidden />
          Mở thư mục
        </button>
      </div>
    </>
  )
}
