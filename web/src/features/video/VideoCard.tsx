import { Clapperboard, FileX2 } from 'lucide-react'
import { clock, date, labels, type Version, type Video } from './api'

interface Props {
  video: Video
  current: boolean
  missing: boolean
  markMissing: (x: Version) => void
  open: () => void
}
export function VideoCard({ video: v, current, missing, open, markMissing }: Props) {
  const first = v.versions[0]
  const meta = missing
    ? 'Không còn tệp'
    : v.building
      ? 'Đang dựng bản mới'
      : first
        ? date(first.updated).slice(0, 5) + ' · ' + v.versions.length + ' bản'
        : v.channel
  const label = [v.title, labels[v.status], first && clock(first.duration), meta].filter(Boolean).join(', ')
  return (
    <button
      className="video-card"
      data-key={v.key}
      data-missing={missing}
      aria-current={current ? 'true' : undefined}
      aria-label={label}
      onClick={open}
    >
      <span className="video-thumb">
        {missing ? (
          <FileX2 aria-hidden />
        ) : first?.poster ? (
          <img src={first.poster} alt="" loading="lazy" onError={() => markMissing(first)} />
        ) : (
          <Clapperboard aria-hidden />
        )}
        {v.building ? (
          <>
            <span className="thumb-tag state">Đang dựng</span>
            <span className="thumb-progress">
              <i />
            </span>
          </>
        ) : v.status !== 'done' ? (
          <span className="thumb-tag state">{labels[v.status]}</span>
        ) : null}
        {first && !missing && !v.building && <span className="thumb-tag time">{clock(first.duration)}</span>}
      </span>
      <span className="video-name" title={v.title}>
        {v.title}
      </span>
      <span className="meta">{meta}</span>
    </button>
  )
}
