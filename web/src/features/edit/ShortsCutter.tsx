import { useRef, useState, useEffect, useMemo, type PointerEvent, type RefObject } from 'react'
import { Play, Pause, TriangleAlert } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api'
import { usePlayback } from '../../shared/Player'
import { clock, secs, Wave } from '../../shared/work'
import { crop, context, rangeWindow, trim, type Edge, type Clip, type Session } from './ShortsModel'

type Props = {
  c: Clip
  data: Session
  path: string
  change: (patch: Partial<Clip>) => void
  preview: RefObject<HTMLCanvasElement>
}

function draw(el: HTMLVideoElement, canvas: HTMLCanvasElement, c: Clip, x: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx || el.readyState < 2) return
  const w = el.videoWidth,
    h = el.videoHeight
  const box = crop(w, h, x)
  const { width: tw, height: th } = canvas
  ctx.clearRect(0, 0, tw, th)
  const cover = () => ctx.drawImage(el, box.x * w, box.y * h, box.w * w, box.h * h, 0, 0, tw, th)
  if (c.framing_mode === 'keep_board_blur') {
    ctx.filter = 'blur(12px)'
    cover()
    ctx.filter = 'none'
    const scale = Math.min(tw / w, th / h)
    ctx.drawImage(el, (tw - w * scale) / 2, (th - h * scale) / 2, w * scale, h * scale)
  } else if (c.framing_mode === 'split_board') {
    const scale = Math.min(tw / (w * 0.65), th / 2 / h)
    ctx.drawImage(
      el,
      (w * 0.35 * (0.76 - 0.25)) / 0.55,
      0,
      w * 0.65,
      h,
      (tw - w * 0.65 * scale) / 2,
      (th / 2 - h * scale) / 2,
      w * 0.65 * scale,
      h * scale,
    )
    ctx.drawImage(
      el,
      box.x * w,
      (box.y + 0.13 * box.h) * h,
      box.w * w,
      (box.h * h) / 2,
      0,
      th / 2,
      tw,
      th / 2,
    )
  } else cover()
}

export default function Cutter({ c, data, path, change, preview }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [time, setTime] = useState(c.start)
  const [playing, setPlaying] = useState(false)
  const [issue, error] = useState('')
  const auto = c.framing_mode === 'auto_focus'
  const [bounds, setBounds] = useState([c.start, c.end])
  useEffect(() => {
    const t = setTimeout(() => setBounds([c.start, c.end]), 300)
    return () => clearTimeout(t)
  }, [c.start, c.end])
  const focus = useQuery({
    queryKey: [path, 'focus', ...bounds],
    enabled: auto && !data.missing,
    staleTime: Infinity,
    queryFn: () =>
      api<{ focus: { time: number; x: number }[] }>(path + '/focus?start=' + bounds[0] + '&end=' + bounds[1]),
  })
  const x = auto
    ? (focus.data?.focus.filter((point) => point.time <= time).at(-1)?.x ?? focus.data?.focus[0]?.x ?? 0.5)
    : c.focus_x
  const box = crop(data.width, data.height, x)
  const locked = box.w === 1 || c.framing_mode === 'keep_board_blur'
  const drag = useRef<{ client: number; x: number; travel: number }>()
  const limit = useRef(c.end)
  useEffect(() => {
    limit.current = c.end
  }, [c.end])
  useEffect(() => {
    const el = video.current!
    const unsubscribe = usePlayback.subscribe((s) => {
      if (s.playing) el.pause()
    })
    return () => {
      unsubscribe()
      el.pause()
    }
  }, [])
  useEffect(() => {
    const el = video.current!
    let frame = 0
    function paint() {
      if (el.currentTime >= limit.current && !el.paused) el.pause()
      if (!el.paused && auto) setTime(el.currentTime)
      if (preview.current) draw(el, preview.current!, c, x)
    }
    function tick() {
      paint()
      if (!el.paused) frame = requestAnimationFrame(tick)
    }
    el.addEventListener('seeked', paint)
    el.addEventListener('loadeddata', paint)
    tick()
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('seeked', paint)
      el.removeEventListener('loadeddata', paint)
    }
  }, [playing, c.framing_mode, x])
  function seek(t: number) {
    const el = video.current!
    el.currentTime = t
    setTime(t)
  }
  function play(t: number) {
    const el = video.current!
    limit.current = t < c.end ? c.end : data.duration
    seek(t)
    usePlayback.getState().player?.pause()
    void el.play().catch((e) => {
      if (e.name !== 'AbortError') error('Không phát được bản này ở đây.')
    })
  }
  function move(value: number) {
    if (!locked)
      change({
        framing_mode: auto ? 'manual_focus' : c.framing_mode,
        focus_x: Math.max(0, Math.min(1, value)),
      })
  }
  const icon = playing ? 'Tạm dừng' : 'Phát đoạn này'
  const rows = context(data.sentences, c.start, c.end)
  return (
    <section className="cutter" aria-label="Đoạn đang chọn">
      <div
        className="shorts-player"
        style={{ maxWidth: 'min(860px, ' + (44 * data.width) / data.height + 'dvh)' }}
      >
        <div
          className="wide-screen"
          style={{ aspectRatio: data.width + '/' + data.height }}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            if (e.target === video.current)
              move(((e.clientX - rect.left) / rect.width - box.w / 2) / (1 - box.w))
          }}
        >
          <video
            ref={video}
            playsInline
            src={'/v1/' + path + '/proxy'}
            poster={'/v1/work/sources/' + data.source + '/poster'}
            onLoadedMetadata={() => seek(c.start)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onError={() => error('Không phát được bản này ở đây.')}
          />
          {c.framing_mode !== 'keep_board_blur' && (
            <span
              className="crop"
              style={{
                left: box.x * 100 + '%',
                top: box.y * 100 + '%',
                width: box.w * 100 + '%',
                height: box.h * 100 + '%',
              }}
              role="slider"
              tabIndex={0}
              aria-label="Khung lấy hình"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(x * 100)}
              aria-disabled={locked}
              onPointerDown={(e) => {
                if (locked) return
                e.currentTarget.setPointerCapture(e.pointerId)
                drag.current = {
                  client: e.clientX,
                  x,
                  travel: e.currentTarget.parentElement!.clientWidth * (1 - box.w),
                }
              }}
              onPointerMove={(e) => {
                const d = drag.current
                if (d && (!auto || e.clientX !== d.client) && e.currentTarget.hasPointerCapture(e.pointerId))
                  move(d.x + (e.clientX - d.client) / d.travel)
              }}
              onKeyDown={(e) => {
                if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                  e.preventDefault()
                  move(x + (e.key === 'ArrowLeft' ? -0.01 : 0.01))
                }
              }}
            />
          )}
        </div>
        <div className="transport">
          <button
            className="icon-btn"
            title={icon}
            aria-label={icon}
            onClick={() => (playing ? video.current?.pause() : play(c.start))}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <span className="clock">{clock(time)}</span>
          {!locked && <span className="ml-auto meta">Kéo khung vàng để chọn phần hình lên Shorts</span>}
        </div>
      </div>
      {issue && <p role="alert">{issue}</p>}
      <Trim c={c} data={data} change={change} seek={seek} />
      {c.warnings.map(({ edge, text, time }) => (
        <p key={text} className="advice">
          <TriangleAlert />
          <span>
            {text}{' '}
            <button
              onClick={() => {
                change({ [edge]: time, warnings: [] })
                seek(time)
              }}
            >
              Kéo dài thêm {secs(Math.abs(c[edge] - time))}
            </button>
          </span>
        </p>
      ))}
      <div className="said" aria-label="Lời nói">
        {rows.map((s) => (
          <button key={s.t0} data-in={s.t1 > c.start && s.t0 < c.end} onClick={() => play(s.t0)}>
            <time>{clock(s.t0)}</time>
            {s.text}
          </button>
        ))}
      </div>
    </section>
  )
}

function Trim({
  c,
  data,
  change,
  seek,
}: Pick<Props, 'c' | 'data' | 'change'> & { seek: (t: number) => void }) {
  const [window, setWindow] = useState(() => rangeWindow(c, data.duration))
  const { start, span } = window
  const peaks = useMemo(
    () =>
      Array.from(
        { length: data.peaks.length ? 180 : 0 },
        (_, i) =>
          data.peaks[Math.floor(((start + (span * i) / 180) * data.peaks.length) / data.duration)] ?? 0,
      ),
    [data.peaks, start, span],
  )
  const drag = useRef<Edge>()
  useEffect(() => {
    if (!drag.current) setWindow(rangeWindow(c, data.duration))
  }, [c.start, c.end, data.duration])
  function apply(edge: Edge, raw: number, snap = 0) {
    const value = trim(edge, raw, c, data, snap)
    change({ [edge]: value, warnings: [] })
    seek(value)
    return value
  }
  function pointer(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const raw = start + (span * (e.clientX - r.left)) / r.width
    const edge = drag.current ?? (raw < (c.start + c.end) / 2 ? 'start' : 'end')
    drag.current = edge
    apply(edge, raw, Math.min(1, (span * 7) / r.width))
  }
  function handle(edge: Edge) {
    return (
      <span
        className={'handle-' + edge}
        tabIndex={0}
        role="slider"
        aria-label={edge === 'start' ? 'Từ' : 'Đến'}
        aria-valuenow={c[edge]}
        aria-valuetext={clock(c[edge])}
        aria-valuemin={edge === 'start' ? 0 : c.start + 0.5}
        aria-valuemax={edge === 'start' ? c.end - 0.5 : data.duration}
        onKeyDown={(e) => {
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
          e.preventDefault()
          const value = apply(
            edge,
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? data.duration
                : c[edge] + (e.shiftKey ? 1 : 0.1) * (e.key === 'ArrowRight' ? 1 : -1),
          )
          setWindow(rangeWindow({ ...c, [edge]: value }, data.duration))
        }}
      />
    )
  }
  return (
    <>
      <div
        className="range"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pointer(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pointer(e)
        }}
        onLostPointerCapture={() => {
          drag.current = undefined
          setWindow(rangeWindow(c, data.duration))
        }}
      >
        <Wave peaks={peaks} />
        <div
          style={{
            left: ((c.start - start) / span) * 100 + '%',
            width: ((c.end - c.start) / span) * 100 + '%',
          }}
        >
          {handle('start')}
          {handle('end')}
        </div>
      </div>
      <div className="range-facts">
        <span>Từ {clock(c.start)}</span>
        <strong>{secs(c.end - c.start)}</strong>
        <span>Đến {clock(c.end)}</span>
      </div>
    </>
  )
}
