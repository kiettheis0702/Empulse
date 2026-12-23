import { mapTranscript } from '../features/edit/editJobs'
import { expect, test } from 'vitest'
import {
  layout,
  sourceTime,
  elapsed,
  split,
  remove,
  drag,
  clips,
  empty,
  step,
  type Project,
  type History,
} from '../features/edit/model'
import fixture from './fixtures/edit.json'

// Captured from EditProject.to_dict(), segment_timeline_starts() and edited_duration.
test('source offsets round trip inside overlapping cuts and both speed ramps', () => {
  const { segments, starts, total } = fixture
  expect(layout(segments)).toMatchObject({ starts, total })
  for (const s of segments)
    for (let t = s.start; t < s.end; t += 0.03) expect(sourceTime(s, elapsed(s, t))).toBeCloseTo(t, 6)
})
function project() {
  const first = { ...fixture.segments[0], speed: 1, transition: 'cut', transition_duration: 0 }
  const p: Project = {
    fps: 25,
    width: 1080,
    height: 1920,
    has_audio: true,
    reframe: 'cover',
    caption_style: 'tiktok-pop',
    music_path: '',
    music_volume: 0.24,
    lut: 'none',
    hook_behind_text: '',
    vignette: false,
    source: 'tep:a',
    original_duration: 10,
    segments: [first, { ...first, start: 5, end: 9, index: 2 }],
    callouts: [{ index: 1, title: 'X', subtitle: '', style: 'glass-gold', timeline_start: 5, duration: 1 }],
    captions: [{ t0: 5, t1: 6, words: [{ t0: 5, t1: 6, text: 'Chào' }] }],
    sfx_cues: [{ time: 5, sfx_id: 'x', gain: 0.4 }],
    vfx_cues: [],
    brolls: [],
  }
  return p
}
test('split, delete and trim shift the words, cards and sounds with the source', () => {
  const p = project()
  expect(split(p, 0.1)).toBe(p)
  const cut = split(p, 2)
  expect(cut.segments).toHaveLength(3)
  expect(cut.captions).toEqual(p.captions)
  const next = remove(cut, { lane: 'film', i: 1 })
  expect(next.callouts[0].timeline_start).toBe(3)
  expect(next.sfx_cues[0].time).toBe(3)
  expect(next.captions[0].words[0].t0).toBe(3)
  const clip = clips(next, empty, {})[0]
  const trimmed = drag(next, clip, 'right', -1, {})
  expect(trimmed.captions[0].t0).toBe(2)
  expect(drag(next, clip, 'left', 9, {}).segments[0].start).toBeCloseTo(2.8)
  expect(drag(p, clips(p, empty, {})[0], 'move', 5, {}).captions[0].t0).toBe(1)
})
test('60 undo steps and redo preserve immutable versions', () => {
  const p = project()
  let h: History = { past: [], present: p, future: [] }
  for (let i = 0; i < 60; i++) h = step(h, { ...p, music_volume: i / 100 })
  for (let i = 0; i < 60; i++) h = step(h, 'undo')
  expect(h.present).toBe(p)
  expect(step(h, 'redo').present.music_volume).toBe(0)
})
test('nhận lời sau khi đảo đoạn, đổi tốc độ, ghép chồng hai nguồn', () => {
  const p = project()
  const [first, last] = p.segments
  p.segments = [
    { ...last, speed: 2, transition: 'fade', transition_duration: 0.5 },
    { ...first, source: 'tep:b' },
  ]
  const line = (t: number, text: string) => [{ t0: t, t1: t + 0.4, words: [{ text, t0: t, t1: t + 0.4 }] }]
  const result = mapTranscript(p, { 'tep:a': line(6, 'A'), 'tep:b': line(2, 'B') })
  expect(result.map((c) => [c.words[0].text, c.t0])).toEqual([
    ['A', 0.5],
    ['B', 2.5],
  ])
  expect(result[0].t1).toBeCloseTo(0.7)
})
