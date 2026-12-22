import { FileText } from 'lucide-react'
import type { Artifact } from './events'

export function ArtifactCard({ item }: { item: Artifact }) {
  const src = item.url
  return (
    <figure className="chat-artifact">
      {item.kind === 'video' ? (
        <video
          src={item.at_sec ? src + '#t=' + item.at_sec : src}
          controls
          playsInline
          preload="metadata"
          aria-label={item.title}
        />
      ) : item.kind === 'image' ? (
        <a href={src} target="_blank" rel="noopener noreferrer">
          <img src={src} alt={item.title} loading="lazy" />
        </a>
      ) : item.kind === 'audio' ? (
        <audio src={src} controls preload="metadata" aria-label={item.title} />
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
