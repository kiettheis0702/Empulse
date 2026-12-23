export type Segment = {
  index: number
  start: number
  end: number
  source: string | null
  zoom: number
  motion: string
  transition: string
  transition_duration: number
  focus_x: number
  speed: number
  speed_ramp: string
  note: string
  auto_focus?: boolean
}
export type Caption = {
  t0: number
  t1: number
  words: { text: string; t0: number; t1: number }[]
}
type Overlay = { index: number; timeline_start: number; duration: number }
export type Project = {
  source: string
  original_duration: number
  fps: number
  width: number
  height: number
  has_audio: boolean
  reframe: string
  segments: Segment[]
  brolls: (Overlay & {
    path: string
    mode: string
    label: string
    in_point?: number
  })[]
  callouts: (Overlay & { title: string; subtitle: string; style: string })[]
  vfx_cues: {
    index: number
    time: number
    duration: number
    effect: string
    intensity: number
  }[]
  sfx_cues: { time: number; sfx_id: string; gain: number; duration?: number }[]
  captions: Caption[]
  caption_style: string
  music_path: string
  music_volume: number
  music_start?: number
  music_duration?: number
  lut: string
  hook_behind_text: string
  vignette: boolean
}
export type Lane = 'film' | 'insert' | 'text' | 'fx' | 'sfx' | 'music'
export type Selection = { lane: Lane; i: number }
export type Clip = Selection & {
  start: number
  duration: number
  title: string
}
export type Asset = {
  poster?: string
  url: string | null
  name: string
  duration?: number
  peaks: number[]
  image?: boolean
}
export type Assets = Record<string, Asset>
type Named = { name: string; id: string }
export type Shelf = {
  profiles: Named[]
  sounds: (Named & { url: string; gain: number; duration: number })[]
  music: (Named & { file: string; url: string })[]
  looks: (Named & { matrix?: number[] })[]
  captions: Named[]
}
export type Session = {
  base: string
  title: string
  updated: number
  preparing?: boolean
  poster?: string
  project: Project
  assets: Assets
  pending: string[]
  missing: string[]
  windows: number[][]
}
export const empty: Shelf = {
  profiles: [],
  sounds: [],
  music: [],
  looks: [],
  captions: [],
}
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
const round = (n: number) => Number(n.toFixed(4))
function speeds(s: Segment) {
  const raw = s.end - s.start
  if (s.speed_ramp === 'fast_in_slow') return [raw * 0.45, 2.4, 0.55]
  if (s.speed_ramp === 'slow_in_fast') return [raw * 0.5, 0.6, 2.5]
  const v = clamp(s.speed || 1, 0.25, 4)
  return [raw, v, v]
}
export function elapsed(s: Segment, time: number) {
  const [pivot, a, b] = speeds(s),
    t = time - s.start
  return Math.min(pivot, t) / a + Math.max(0, t - pivot) / b
}
export function sourceTime(s: Segment, offset: number) {
  const [pivot, a, b] = speeds(s)
  return s.start + Math.min(pivot, offset * a) + Math.max(0, offset - pivot / a) * b
}
export function layout(segments: Segment[]) {
  const lengths = segments.map((s) => round(elapsed(s, s.end)))
  let cursor = 0
  const starts = segments.map((s, i) => {
    const start = round(cursor)
    const overlap =
      s.transition === 'cut' || s.transition_duration <= 0.02
        ? 0
        : round(Math.min(s.transition_duration, 0.4 * Math.min(lengths[i], lengths[i + 1] || 0)))
    cursor += lengths[i] - overlap
    return start
  })
  return {
    starts,
    lengths,
    total: segments.length ? round(Math.max(0.05, cursor)) : 0,
  }
}
export function locate(starts: number[], t: number) {
  let i = starts.length - 1
  while (i > 0 && starts[i] > t) i--
  return i
}
export const effects: [string, string][] = [
  ['freeze_cutout', 'Đóng băng, tách nền'],
  ['hud_track', 'Khung ngắm'],
  ['counter_card', 'Thẻ số đếm'],
  ['impact_shake', 'Rung'],
  ['rgb_glitch', 'Lệch màu'],
]
export function clips(p: Project, shelf: Shelf, assets: Assets): Clip[] {
  const { starts, lengths, total } = layout(p.segments)
  const list: Clip[] = []
  p.segments.forEach((s, i) =>
    list.push({
      lane: 'film',
      i,
      start: starts[i],
      duration: lengths[i],
      title: s.note || 'Đoạn ' + (i + 1),
    }),
  )
  p.brolls.forEach((s, i) =>
    list.push({
      lane: 'insert',
      i,
      start: s.timeline_start,
      duration: s.duration,
      title: s.label || assets[s.path]?.name || 'Chèn hình',
    }),
  )
  p.callouts.forEach((s, i) =>
    list.push({
      lane: 'text',
      i,
      start: s.timeline_start,
      duration: s.duration,
      title: s.title || 'Khung chữ',
    }),
  )
  p.vfx_cues.forEach((s, i) =>
    list.push({
      lane: 'fx',
      i,
      start: s.time,
      duration: s.duration,
      title: effects.find(([k]) => k === s.effect)?.[1] || s.effect,
    }),
  )
  p.sfx_cues.forEach((s, i) => {
    const entry = shelf.sounds.find((x) => x.id === s.sfx_id)
    list.push({
      lane: 'sfx',
      i,
      start: s.time,
      duration: s.duration || entry?.duration || 0.2,
      title: entry?.name || s.sfx_id,
    })
  })
  if (p.music_path)
    list.push({
      lane: 'music',
      i: 0,
      start: p.music_start || 0,
      duration: p.music_duration || total,
      title:
        shelf.music.find((m) => 'music:' + m.file === p.music_path)?.name ||
        assets[p.music_path]?.name ||
        'Nhạc nền',
    })
  return list
}
export function replace<T>(xs: T[], i: number, patch: Partial<T>) {
  return xs.map((v, j) => (i === j ? { ...v, ...patch } : v))
}
// Keep layers anchored to the same source frame when a segment moves, changes speed or is trimmed.
function ripple(p: Project, segments: Segment[], ids: number[]): Project {
  const before = layout(p.segments),
    after = layout(segments)
  function map(t: number, end = false) {
    const i = locate(before.starts, t - (end ? 0.00001 : 0))
    const j = ids.indexOf(i)
    if (j < 0) return after.starts[i] ?? after.total
    const source = sourceTime(p.segments[i], t - before.starts[i])
    return round(after.starts[j] + clamp(elapsed(segments[j], source), 0, after.lengths[j]))
  }
  function span<T extends { timeline_start: number; duration: number }>(s: T) {
    const start = map(s.timeline_start)
    return {
      ...s,
      timeline_start: start,
      duration: round(map(s.timeline_start + s.duration, true) - start),
    }
  }
  const keep = (t: number) => ids.includes(locate(before.starts, t))
  const captions = p.captions
    .map((c) => ({
      t0: map(c.t0),
      t1: map(c.t1, true),
      words: c.words.map((w) => ({ ...w, t0: map(w.t0), t1: map(w.t1, true) })).filter((w) => w.t1 > w.t0),
    }))
    .filter((c) => c.t1 > c.t0 && c.words.length)
    .sort((a, b) => a.t0 - b.t0)
  return {
    ...p,
    segments: segments.map((s, i) => ({ ...s, index: i + 1 })),
    captions,
    brolls: p.brolls.map(span).filter((s) => s.duration >= 0.2),
    callouts: p.callouts.map(span).filter((s) => s.duration >= 0.2),
    vfx_cues: p.vfx_cues.filter((s) => keep(s.time)).map((s) => ({ ...s, time: map(s.time) })),
    sfx_cues: p.sfx_cues.filter((s) => keep(s.time)).map((s) => ({ ...s, time: map(s.time) })),
    music_start: p.music_start ? map(p.music_start) : 0,
  }
}
export function changeFilm(p: Project, i: number, patch: Partial<Segment>) {
  const next = replace(p.segments, i, patch)
  return ripple(
    p,
    next,
    next.map((_, j) => j),
  )
}
export function split(p: Project, t: number) {
  const { starts, lengths } = layout(p.segments)
  const i = locate(starts, t),
    s = p.segments[i],
    d = t - starts[i]
  if (d < 0.2 - 1e-6 || lengths[i] - d < 0.2 - 1e-6) return p
  const mid = sourceTime(s, d)
  const segments = p.segments.slice()
  const plain = { ...s, speed_ramp: 'none' }
  segments.splice(
    i,
    1,
    {
      ...plain,
      end: mid,
      transition: 'cut',
      transition_duration: 0,
      speed: (mid - s.start) / d,
    },
    { ...plain, start: mid, speed: (s.end - mid) / (lengths[i] - d) },
  )
  return { ...p, segments: segments.map((s, j) => ({ ...s, index: j + 1 })) }
}
export function remove(p: Project, { lane, i }: Selection) {
  const drop = (_: unknown, j: number) => i !== j
  switch (lane) {
    case 'film':
      return p.segments.length === 1
        ? p
        : ripple(p, p.segments.filter(drop), p.segments.map((_, j) => j).filter(drop))
    case 'insert':
      return { ...p, brolls: p.brolls.filter(drop) }
    case 'text':
      return { ...p, callouts: p.callouts.filter(drop) }
    case 'fx':
      return { ...p, vfx_cues: p.vfx_cues.filter(drop) }
    case 'sfx':
      return { ...p, sfx_cues: p.sfx_cues.filter(drop) }
    case 'music':
      return { ...p, music_path: '', music_duration: 0, music_start: 0 }
  }
}
export type Edge = 'left' | 'right' | 'move'
export function drag(p: Project, c: Clip, edge: Edge, delta: number, assets: Assets) {
  const { i, lane } = c,
    { total, starts } = layout(p.segments)
  if (lane === 'film') {
    const s = p.segments[i]
    if (edge === 'move') {
      const ids = starts.map((_, j) => j)
      ids.splice(i, 1)
      const j = ids.filter((j) => starts[j] < c.start + delta + c.duration / 2).length
      if (i === j) return p
      ids.splice(j, 0, i)
      return ripple(
        p,
        ids.map((j) => p.segments[j]),
        ids,
      )
    }
    const rate = (s.end - s.start) / c.duration
    const max = assets[s.source || p.source]?.duration || Math.max(s.end, p.original_duration)
    return changeFilm(
      p,
      i,
      edge === 'left'
        ? { start: clamp(s.start + delta * rate, 0, s.end - rate * 0.2) }
        : { end: clamp(s.end + delta * rate, s.start + rate * 0.2, max) },
    )
  }
  const end = c.start + c.duration
  const start = round(
    edge === 'right' ? c.start : clamp(c.start + delta, 0, edge === 'left' ? end - 0.2 : total - c.duration),
  )
  const duration = round(
    edge === 'move' ? c.duration : clamp(end + (edge === 'right' ? delta : 0) - start, 0.2, total - start),
  )
  switch (lane) {
    case 'insert':
      return {
        ...p,
        brolls: replace(p.brolls, i, { timeline_start: start, duration }),
      }
    case 'text':
      return {
        ...p,
        callouts: replace(p.callouts, i, { timeline_start: start, duration }),
      }
    case 'fx':
      return {
        ...p,
        vfx_cues: replace(p.vfx_cues, i, { time: start, duration }),
      }
    case 'sfx':
      return {
        ...p,
        sfx_cues: replace(p.sfx_cues, i, { time: start, duration }),
      }
    case 'music':
      return { ...p, music_start: start, music_duration: duration }
  }
}
export type History = { past: Project[]; present: Project; future: Project[] }
export function step(h: History, next: Project | 'undo' | 'redo'): History {
  if (next === 'undo')
    return h.past.length
      ? {
          past: h.past.slice(0, -1),
          present: h.past.at(-1)!,
          future: [h.present, ...h.future],
        }
      : h
  if (next === 'redo')
    return h.future.length
      ? {
          past: [...h.past, h.present],
          present: h.future[0],
          future: h.future.slice(1),
        }
      : h
  return h.present === next ? h : { past: [...h.past.slice(-59), h.present], present: next, future: [] }
}
