import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Captions,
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
import { usePlayback } from '../../shared/Player'
import { api, ApiError } from '../../shared/api'
import { clock, date, labels, stamp, type Video, type Version } from './api'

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

export function webVtt(srt: string) {
  return (
    'WEBVTT\n\n' +
    srt
      .replace(/^\uFEFF/, '')
      .replace(/\r\n?/g, '\n')
      .replace(/^(\d+:\d\d:\d\d),(\d{3})\s+-->\s+(\d+:\d\d:\d\d),(\d{3})/gm, '$1.$2 --> $3.$4')
  )
}

function useSubtitles(url: string | null) {
  const [source, setSource] = useState('')
  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    let src = ''
    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        if (!text || controller.signal.aborted) return
        src = URL.createObjectURL(new Blob([webVtt(text)], { type: 'text/vtt' }))
        setSource(src)
      })
      .catch(() => setSource(''))
    return () => {
      controller.abort()
      if (src) URL.revokeObjectURL(src)
    }
  }, [url])
  return source
}

interface Props {
  video: Video
  close: () => void
  missing: Set<string>
  markMissing: (x: Version) => void
  chat: (version?: Version) => void
}

export function VideoViewer({ video: v, close, missing, markMissing, chat }: Props) {
  const [id, select] = useState(v.versions[0]?.id)
  const x = v.versions.find((q) => q.id === id) ?? v.versions[0]
  const main = v.versions.filter((q) => q.kind === 'Video')
  const other = v.versions.filter((q) => q.kind !== 'Video')
  const [panel, setPanel] = useState(() => matchMedia('(min-width: 1100px)').matches)
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const media = matchMedia('(min-width: 1100px)')
    function resize() {
      setPanel(media.matches)
    }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])
  useLayoutEffect(() => {
    const modal = dialog.current
    modal?.showModal()
    title.current?.focus()
    usePlayback.getState().player?.pause()
    return () => modal?.close()
  }, [panel])
  useEffect(() => {
    if (!panel) return
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.fullscreenElement) close()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [panel, close])

  function row(q: Version) {
    return (
      <button
        key={q.id}
        className="version"
        data-version={v.versions.indexOf(q)}
        title={q.name}
        aria-current={x === q ? 'true' : undefined}
        onClick={() => select(q.id)}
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
              <button className="btn-primary" data-chat="build" onClick={() => chat()}>
                <MessageSquare aria-hidden />
                Chat để dựng
              </button>
            </div>
          </>
        ) : (
          <>
            <Playback
              key={stamp(x)}
              video={v}
              version={x}
              missing={missing.has(stamp(x))}
              markMissing={() => markMissing(x)}
              edit={() => chat(x)}
            />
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
  const props = {
    className: 'viewer',
    'aria-labelledby': 'viewer-title',
    'data-aspect': x ? (x.width > x.height ? 'wide' : 'tall') : undefined,
  }
  return panel ? (
    <aside {...props}>{content}</aside>
  ) : (
    <dialog
      {...props}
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
  version: Version
  missing: boolean
  markMissing: () => void
  edit: () => void
}
function Playback({ video: v, version: x, missing, markMissing, edit }: PlayerProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const [position, seek] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, mute] = useState(false)
  const [captions, show] = useState(true)
  const source = useSubtitles(x.srt)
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
  }, [missing])
  useEffect(() => {
    const track = ref.current?.textTracks[0]
    if (track) track.mode = captions ? 'showing' : 'disabled'
  }, [captions, source])
  function toggle() {
    const el = ref.current
    if (!el) return
    if (el.paused)
      void el.play().catch(() => {
        if (el.error) markMissing()
      })
    else el.pause()
  }
  async function reveal() {
    try {
      await api('videos-library/media/' + encodeURIComponent(x.id) + '/reveal', {})
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) markMissing()
      else window.alert((e as Error).message)
    }
  }
  async function download(url: string) {
    // Verify the file still exists without buffering the entire MP4 in memory.
    try {
      const res = await fetch(url, { headers: { Range: 'bytes=0-0' } })
      await res.body?.cancel()
      if (res.status === 404) {
        if (url !== x.srt) markMissing()
        else window.alert('Không còn tệp')
        return
      }
      if (!res.ok) throw new Error()
    } catch {
      window.alert('Không tải được tệp. Hãy thử lại.')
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
                onError={markMissing}
              >
                {source && <track kind="subtitles" srcLang="vi" label="Tiếng Việt" src={source} default />}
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
        <button className="icon-btn" title={play} aria-label={play} disabled={missing} onClick={toggle}>
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
        <input
          type="range"
          min="0"
          max={x.duration}
          value={position}
          aria-label="Vị trí phát"
          disabled={missing}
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
          aria-pressed={!!x.srt && captions}
          disabled={!x.srt}
          title={x.srt ? 'Phụ đề' : noSrt}
          aria-label="Phụ đề"
          onClick={() => show(!captions)}
        >
          <Captions aria-hidden />
        </button>
        <button className="icon-btn" title={sound} aria-label={sound} onClick={() => mute(!muted)}>
          {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
        </button>
        <button
          className="icon-btn"
          title="Toàn màn hình"
          aria-label="Toàn màn hình"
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
