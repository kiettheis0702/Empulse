import { memo, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import {
  Image,
  Type,
  Sparkles,
  Volume2,
  Music2,
  Undo2,
  Redo2,
  Split,
  Trash2,
  TriangleAlert,
  ZoomIn,
  Plus,
  ExternalLink,
  Captions,
  Film,
  Scissors,
} from 'lucide-react'
import { clock, Wave } from '../../shared/work'
import { clamp, drag, type Assets, type Clip, type Edge, type Project, type Selection } from './model'

const lanes = [
  ['film', 'Video', Film],
  ['insert', 'Chèn hình', Image],
  ['text', 'Khung chữ', Type],
  ['fx', 'Hiệu ứng', Sparkles],
  ['sfx', 'Âm thanh', Volume2],
  ['music', 'Nhạc', Music2],
] as const
const addItems = [
  ['insert', Image, 'Hình hoặc clip'],
  ['text', Type, 'Khung chữ'],
  ['sfx', Volume2, 'Âm thanh'],
  ['fx', Sparkles, 'Hiệu ứng'],
] as const
const exportsList = [
  ['capcut', Scissors, 'CapCut', 'Mở tiếp trong CapCut trên máy này'],
  ['xml', Film, 'Premiere', 'Tệp .xml'],
  ['fcpxml', Film, 'DaVinci Resolve', 'Tệp .fcpxml'],
  ['srt', Captions, 'Phụ đề', 'Tệp .srt'],
] as const
export function Menu({ out, choose }: { out?: boolean; choose: (key: string) => void }) {
  const [open, set] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) set(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', key)
    }
  }, [])
  return (
    <div ref={root} className="pop">
      <button
        className="btn quiet"
        aria-label={out ? 'Mở bằng app khác' : 'Thêm'}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {out ? (
          <>
            <ExternalLink />
            <span className="btn-text">Mở bằng app khác</span>
          </>
        ) : (
          <>
            <Plus />
            Thêm
          </>
        )}
      </button>
      {open && (
        <div role="menu" className="menu">
          {(out ? exportsList : addItems).map(([id, Icon, title, note]) => (
            <button
              key={id}
              role="menuitem"
              onClick={() => {
                set(false)
                choose(id)
              }}
            >
              <Icon />
              <span>
                {title}
                {note && <small>{note}</small>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
interface Props {
  p: Project
  assets: Assets
  clips: Clip[]
  selected?: Selection
  total: number
  now: number
  playing: boolean
  windows: number[][]
  seek: (time: number) => void
  select: (s: Selection) => void
  commit: (p: Project) => void
  undo?: () => void
  redo?: () => void
  cut: () => void
  remove: () => void
  add: (key: string) => void
}
const Track = memo(function Track({ peaks, start, end }: { peaks: number[]; start: number; end: number }) {
  const from = Math.round(start * 10),
    to = Math.round(end * 10)
  const step = Math.max(1, Math.ceil((to - from) / 600))
  const values = []
  for (let i = from; i < Math.min(peaks.length, to); i += step) values.push(peaks[i])
  return <Wave peaks={values} />
})
const Blocks = memo(function Blocks({
  clips,
  p,
  assets,
  total,
  selected,
  down,
  select,
  windows,
}: Pick<Props, 'clips' | 'p' | 'assets' | 'total' | 'selected' | 'select' | 'windows'> & {
  down: (e: PointerEvent, c: Clip) => void
}) {
  const pct = (t: number) => (t * 100) / total + '%'
  return (
    <>
      {lanes.map(([lane, name, Icon]) => (
        <div key={lane} className={'lane ' + lane} aria-label={name}>
          {clips
            .filter((c) => c.lane === lane)
            .map((c) => {
              const s = p.segments[c.i]
              let body: ReactNode = (
                <>
                  <Icon />
                  <span>{c.title}</span>
                </>
              )
              if (lane === 'film')
                body = (
                  <>
                    {c.title}
                    <Track start={s.start} end={s.end} peaks={assets[s.source || p.source]?.peaks || []} />
                  </>
                )
              return (
                <button
                  key={c.i}
                  className="clip"
                  title={c.title}
                  aria-pressed={selected?.lane === lane && selected.i === c.i}
                  style={{
                    left: pct(c.start),
                    width: 'calc(' + pct(c.duration) + ' - 2px)',
                    touchAction: 'none',
                  }}
                  onClick={() => select(c)}
                  onPointerDown={(e) => down(e, c)}
                >
                  {body}
                </button>
              )
            })}
          {lane === 'film' &&
            windows.map(([s, e]) => (
              <i key={s} className="idle" style={{ left: pct(s), width: pct(e - s) }} />
            ))}
        </div>
      ))}
    </>
  )
})
export function Timeline(props: Props) {
  const { p, clips, total, now, windows, seek, select, assets, selected } = props
  const [zoom, setZoom] = useState(1)
  const scroller = useRef<HTMLDivElement>(null),
    body = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<Clip>()
  const action = useRef<{
    clip: Clip
    edge: Edge
    x: number
    dx: number
  }>()
  const line = useRef(false)
  const live = useRef(props)
  live.current = props
  const [down] = useState(() => (e: PointerEvent, c: Clip) => {
    if (e.button !== 0) return
    e.stopPropagation()
    const el = e.currentTarget as HTMLElement,
      r = el.getBoundingClientRect()
    const edge = e.clientX - r.left < 6 ? 'left' : r.right - e.clientX < 6 ? 'right' : 'move'
    el.setPointerCapture(e.pointerId)
    action.current = { clip: c, edge, x: e.clientX, dx: 0 }
    live.current.select(c)
  })
  function scrub(e: PointerEvent) {
    const r = body.current!.getBoundingClientRect()
    seek(clamp(((e.clientX - r.left) / r.width) * total, 0, total))
  }
  function move(e: PointerEvent) {
    if (line.current) return scrub(e)
    const a = action.current
    if (!a) return
    const unit = total / body.current!.offsetWidth
    const { clip: c, edge } = a
    let dx = (e.clientX - a.x) * unit
    if (Math.abs(dx) < unit * 2) {
      a.dx = 0
      setPreview(undefined)
      return
    }
    const anchors = [
      now,
      0,
      total,
      ...clips.filter((x) => x !== c).flatMap((x) => [x.start, x.start + x.duration]),
    ]
    const at = c.start + (edge === 'right' ? c.duration : 0)
    const nearest = anchors.reduce((best, v) => (Math.abs(v - at - dx) < Math.abs(best - at - dx) ? v : best))
    if (Math.abs(nearest - at - dx) < unit * 5) dx = nearest - at
    a.dx = dx
    setPreview({
      ...c,
      start: edge === 'right' ? c.start : Math.max(0, c.start + dx),
      duration: Math.max(0.2, c.duration + (edge === 'left' ? -dx : edge === 'right' ? dx : 0)),
    })
  }
  function finish() {
    line.current = false
    const a = action.current
    if (a?.dx) props.commit(drag(p, a.clip, a.edge, a.dx, assets))
    action.current = undefined
    setPreview(undefined)
  }
  useEffect(() => {
    const el = scroller.current
    if (!el || !props.playing) return
    const x = (now / total) * body.current!.offsetWidth
    if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 4) el.scrollLeft = x - el.clientWidth * 0.2
  }, [now, total, props.playing])
  const mark = windows[0]
  const every =
    [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1200].find((v) => total / zoom <= v * 10) ?? 1800
  const ticks = Array.from({ length: Math.max(1, Math.ceil(total / every - 0.25)) }, (_, i) => i * every)
  return (
    <section className="timeline" aria-label="Dòng thời gian">
      <div className="tl-tools">
        <button
          className="icon-btn"
          title="Hoàn tác (Ctrl+Z)"
          aria-label="Hoàn tác"
          disabled={!props.undo}
          onClick={props.undo}
        >
          <Undo2 />
        </button>
        <button
          className="icon-btn"
          title="Làm lại (Ctrl+Y)"
          aria-label="Làm lại"
          disabled={!props.redo}
          onClick={props.redo}
        >
          <Redo2 />
        </button>
        <span className="rule" />
        <button className="btn quiet" title="Cắt tại vạch (S)" onClick={props.cut}>
          <Split />
          Cắt
        </button>
        <button className="btn quiet" title="Xóa phần đang chọn (Delete)" onClick={props.remove}>
          <Trash2 />
          Xóa
        </button>
        <Menu choose={props.add} />
        {mark && (
          <button className="still-note" title="Tới chỗ đó" onClick={() => seek(mark[0])}>
            <TriangleAlert />
            Hình đứng yên {Number((mark[1] - mark[0]).toFixed(1)).toLocaleString('vi-VN')} giây ở{' '}
            {clock(Math.floor(mark[0]))}
          </button>
        )}
        <label className="flex items-center gap-2" title="Phóng dòng thời gian">
          <ZoomIn />
          <input
            type="range"
            min="1"
            max="8"
            value={zoom}
            onChange={(e) => setZoom(e.target.valueAsNumber)}
            aria-label="Phóng dòng thời gian"
          />
        </label>
      </div>
      <div className="tl">
        <div className="tl-names" aria-hidden>
          {lanes.map(([id, n]) => (
            <span key={id}>{n}</span>
          ))}
        </div>
        <div className="tl-scroll" ref={scroller} tabIndex={0} aria-label="Các lớp">
          <div
            className="tl-body"
            style={{ width: zoom * 100 + '%' }}
            onPointerDown={(e) => {
              line.current = true
              e.currentTarget.setPointerCapture(e.pointerId)
              scrub(e)
            }}
            onPointerMove={move}
            onPointerUp={finish}
            onPointerCancel={() => {
              line.current = false
              action.current = undefined
              setPreview(undefined)
            }}
          >
            <div className="ruler">
              {ticks.map((t) => (
                <span key={t} style={{ left: (t / total) * 100 + '%' }}>
                  {clock(t)}
                </span>
              ))}
            </div>
            <div className="lanes" ref={body}>
              <Blocks
                p={p}
                assets={assets}
                clips={preview ? clips.map((c) => (c === action.current?.clip ? preview : c)) : clips}
                total={total}
                selected={selected}
                windows={windows}
                down={down}
                select={select}
              />
              <i className="playhead" style={{ left: (now / total) * 100 + '%' }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
