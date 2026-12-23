import { useState } from 'react'
import { Clapperboard, FileX2 } from 'lucide-react'
import { clock, date, labels, probe, stamp, type Version, type Video } from './api'

interface Props {
  video: Video
  current: boolean
  missing: boolean
  /** When the list was last read. A failed poster is tried again after each read. */
  read: number
  markMissing: (x: Version) => void
  open: () => void
}
export function VideoCard({ video: v, current, missing, read, open, markMissing }: Props) {
  const first = v.versions[0]
  const [failed, setFailed] = useState('')
  // A poster can fail on its own. Only the server can say that the film is gone.
  const attempt = (x: Version) => stamp(x) + ':' + read
  async function diagnose(x: Version) {
    setFailed(attempt(x))
    if ((await probe(x.url)) === 404) markMissing(x)
  }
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
        ) : first?.poster && failed !== attempt(first) ? (
          <img src={first.poster} alt="" loading="lazy" onError={() => diagnose(first)} />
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
