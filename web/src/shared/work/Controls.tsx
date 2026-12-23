import type { ReactNode } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  RefreshCw,
  Image,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
} from 'lucide-react'
import { go } from '../../shell/route'
import { clock } from './api'

export function WorkBar({
  back,
  onBack,
  title,
  children,
}: {
  back: string
  onBack: () => void
  title: string
  children?: ReactNode
}) {
  return (
    <header className="work-bar">
      <button
        type="button"
        className="icon-btn"
        onClick={() => (history.state?.workFrom ? history.back() : onBack())}
        title={back}
        aria-label={back}
      >
        <ArrowLeft aria-hidden />
      </button>
      <h1 title={title}>{title}</h1>
      {children}
    </header>
  )
}
export function Segments<T extends string>({
  items,
  value,
  onChange,
  label,
  className = '',
}: {
  items: readonly (readonly [T, ReactNode])[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div className={'segments ' + className} role="group" aria-label={label}>
      {items.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  )
}
export function Tick({
  title,
  note,
  checked,
  onChange,
}: {
  title: string
  note?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="tick">
      <input
        className="form-check"
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        {title}
        {note && <small>{note}</small>}
      </span>
    </label>
  )
}
export function Dial({
  name,
  value,
  display,
  min = 0,
  max = 100,
  step = 1,
  onChange,
}: {
  name: string
  value: number
  display?: string
  min?: number
  max?: number
  step?: number
  onChange: (v: number) => void
}) {
  return (
    <label className="dial">
      <span>{name}</span>
      <output>{display ?? value}</output>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </label>
  )
}
export function Still({ src, position = '50% 50%' }: { src?: string | null; position?: string }) {
  return (
    <span className="still">
      {src ? <img src={src} alt="" style={{ objectPosition: position }} /> : <Image aria-hidden />}
    </span>
  )
}
export function Transport({
  now,
  duration,
  playing,
  muted,
  onPlay,
  onSeek,
  onMute,
  onFullscreen,
}: {
  now: number
  duration: number
  playing: boolean
  muted: boolean
  onPlay: () => void
  onSeek: (time: number) => void
  onMute: () => void
  onFullscreen: () => void
}) {
  const play = playing ? 'Tạm dừng' : 'Phát',
    mute = muted ? 'Bật tiếng' : 'Tắt tiếng'
  return (
    <div className="transport">
      <button type="button" className="icon-btn" title={play} aria-label={play} onClick={onPlay}>
        {playing ? <Pause /> : <Play />}
      </button>
      <input
        type="range"
        min={0}
        max={duration}
        step="any"
        value={now}
        onChange={(e) => onSeek(e.target.valueAsNumber)}
        aria-label="Vị trí phát"
      />
      <span className="clock">
        {clock(now)} / {clock(duration)}
      </span>
      <button type="button" className="icon-btn" title={mute} aria-label={mute} onClick={onMute}>
        {muted ? <VolumeX /> : <Volume2 />}
      </button>
      <button
        type="button"
        className="icon-btn"
        title="Toàn màn hình"
        aria-label="Toàn màn hình"
        onClick={onFullscreen}
      >
        <Maximize />
      </button>
    </div>
  )
}
export function Wave({ peaks }: { peaks: readonly number[] }) {
  if (!peaks.length) return null
  const d = peaks
    .map((peak, i) => {
      const h = 16 * Math.min(1, Math.abs(peak))
      return 'M' + (4 * i + 2) + ' ' + (16 - h) + 'V' + (16 + h)
    })
    .join('')
  return (
    <svg className="wave" viewBox={'0 0 ' + peaks.length * 4 + ' 32'} preserveAspectRatio="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
export function Recent({
  title,
  rows,
  empty,
  loading,
  retry,
}: {
  title: string
  rows: { src?: string | null; name: string; note: string; to: string }[]
  empty: string
  loading?: boolean
  retry?: () => void
}) {
  return (
    <aside className="recent" aria-label={title}>
      <h2>{title}</h2>
      {loading ? (
        <div role="status" aria-label="Đang đọc">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: 56, margin: '12px 0' }} />
          ))}
        </div>
      ) : retry ? (
        <>
          <p className="meta">Chưa đọc được danh sách.</p>
          <button type="button" className="btn quiet" style={{ marginTop: 8 }} onClick={retry}>
            <RefreshCw />
            Thử lại
          </button>
        </>
      ) : rows.length ? (
        rows.map(({ src, name, note, to }) => (
          <button
            type="button"
            key={to}
            className="recent-row"
            onClick={() => {
              const [page, query] = to.split('?')
              go(page, Object.fromEntries(new URLSearchParams(query)))
            }}
          >
            <Still src={src} />
            <span className="min-w-0">
              <strong title={name}>{name}</strong>
              <small>{note}</small>
            </span>
            <ChevronRight />
          </button>
        ))
      ) : (
        <p className="meta">{empty}</p>
      )}
    </aside>
  )
}
