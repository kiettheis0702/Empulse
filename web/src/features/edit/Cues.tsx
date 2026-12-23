import { memo } from 'react'
import { clock } from '../../shared/work'
import type { Caption } from './model'
export function words(c: Caption, text: string) {
  const tokens = text.split(' ')
  const old = c.words
  return {
    ...c,
    words: tokens.map((text, i) => {
      if (tokens.length > old.length) {
        const boundary = (j: number) => {
          const t = (j * old.length) / tokens.length,
            k = Math.floor(t)
          const w = old[k]
          if (!old.length) return c.t0 + (j * (c.t1 - c.t0)) / tokens.length
          return w ? w.t0 + (w.t1 - w.t0) * (t - k) : old.at(-1)!.t1
        }
        return { text, t0: boundary(i), t1: boundary(i + 1) }
      }
      const pos = Math.floor((i * old.length) / tokens.length)
      const next = Math.floor(((i + 1) * old.length) / tokens.length)
      const t0 = old[pos]?.t0 ?? c.t0,
        t1 = old[Math.max(pos, next - 1)]?.t1 ?? c.t1
      return { text, t0, t1 }
    }),
  }
}
export const Cues = memo(function Cues({
  cues,
  active,
  seek,
  onChange,
}: {
  cues: Caption[]
  active: number
  seek: (time: number) => void
  onChange: (i: number, text: string) => void
}) {
  return (
    <div>
      <span className="label">Sửa lời. Bấm mốc giờ để tới câu đó</span>
      <div className="cues">
        {cues.map((c, i) => {
          const time = clock(Math.floor(c.t0))
          return (
            <div
              key={i}
              className="cue"
              aria-current={active === i || undefined}
              style={{
                contentVisibility: 'auto',
                containIntrinsicSize: 'auto 36px',
              }}
            >
              <button title={'Tới ' + time} onClick={() => seek(c.t0)}>
                {time}
              </button>
              <input
                aria-label={'Phụ đề lúc ' + time}
                value={c.words.map((w) => w.text).join(' ')}
                onChange={(e) => onChange(i, e.target.value)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
})
