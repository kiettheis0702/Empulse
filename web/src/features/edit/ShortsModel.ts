export type Edge = 'start' | 'end'
export type Clip = {
  id: string
  title: string
  start: number
  end: number
  selected: boolean
  quote: string
  status: 'failed' | 'ready' | null
  framing_mode: string
  focus_x: number
  caption_style: string
  lut: string
  warnings: { text: string; edge: Edge; time: number }[]
}
export type Sentence = { t0: number; t1: number; text: string }
export type Session = {
  title: string
  source: string
  missing: boolean
  base: string
  clips: Clip[]
  width: number
  height: number
  duration: number
  peaks: number[]
  sentences: Sentence[]
}

export function crop(width: number, height: number, focus: number) {
  const ratio = width / height
  const w = Math.min(1, 9 / 16 / ratio)
  const h = Math.min(1, (ratio * 16) / 9)
  return { w, h, x: (1 - w) * focus, y: (1 - h) / 2 }
}

export function context(sentences: Sentence[], a: number, b: number) {
  let lo = 0,
    hi = sentences.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (sentences[mid].t1 <= a) lo = mid + 1
    else hi = mid
  }
  let last = lo
  while (last < sentences.length && sentences[last].t0 < b) last++
  return sentences.slice(Math.max(0, lo - 2), last + 2)
}
export function rangeWindow(c: Clip, duration: number) {
  const span = Math.min(duration, (c.end - c.start) / 0.52)
  const start = Math.min(duration - span, Math.max(0, (c.end + c.start - span) / 2))
  return { start, span }
}
export function trim(edge: Edge, raw: number, c: Clip, data: Session, snap: number) {
  const nearest =
    context(data.sentences, raw - snap, raw + snap)
      .flatMap((s) => [s.t0, s.t1])
      .filter((t) => Math.abs(raw - t) <= snap)
      .sort((a, b) => Math.abs(raw - a) - Math.abs(raw - b))[0] ?? raw
  const value = Math.round(nearest * 1000) / 1000
  return edge === 'start'
    ? Math.max(0, Math.min(c.end - 0.5, value))
    : Math.min(data.duration, Math.max(c.start + 0.5, value))
}
export function patch(c: Clip) {
  const { id, title, start, end, framing_mode, focus_x, caption_style, lut, selected } = c
  return {
    id,
    title,
    start,
    end,
    framing_mode,
    focus_x,
    caption_style,
    lut,
    selected,
  }
}
