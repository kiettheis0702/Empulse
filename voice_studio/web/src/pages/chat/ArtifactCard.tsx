import { useState } from 'react'
import { FileText } from 'lucide-react'
import type { Artifact } from './events'

export function ArtifactCard({ item }: { item: Artifact }) {
  const src = item.url
  const [gone, setGone] = useState('')
  // Old versions are cleared after a few builds. Other errors keep the player so it can be retried.
  const check = () =>
    fetch(src, { headers: { Range: 'bytes=0-0' } })
      .then((r) => {
        void r.body?.cancel()
        if (r.status === 404) setGone(src)
      })
      .catch(() => {})
  return (
    <figure className="chat-artifact">
      {gone === src ? (
        <p className="meta">Tệp này không còn trên máy. Các bản dựng cũ được dọn bớt sau vài lần dựng mới.</p>
      ) : item.kind === 'video' ? (
        <video
          src={item.at_sec ? src + '#t=' + item.at_sec : src}
          controls
          playsInline
          preload="metadata"
          aria-label={item.title}
          onError={check}
        />
      ) : item.kind === 'image' ? (
        <a href={src} target="_blank" rel="noopener noreferrer">
          <img src={src} alt={item.title} loading="lazy" onError={check} />
        </a>
      ) : item.kind === 'audio' ? (
        <audio src={src} controls preload="metadata" aria-label={item.title} onError={check} />
      ) : (
        <a className="chip" href={src} target="_blank" rel="noopener noreferrer">
          <FileText aria-hidden />
          Mở tệp
        </a>
      )}
      <figcaption className="meta">{item.title}</figcaption>
    </figure>
  )
}
