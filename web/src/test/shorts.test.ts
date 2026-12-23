import { expect, test } from 'vitest'
import { crop, context, trim, type Session, type Clip } from '../features/edit/ShortsModel'

test.each([
  [1920, 1080],
  [1440, 1080],
  [1080, 1920],
  [900, 1920],
])('Khung đúng tỷ lệ với nguồn %i × %i', (w, h) => {
  for (const fx of [0, 0.173, 0.5, 1]) {
    const rect = crop(w, h, fx)
    expect((rect.w * w) / (rect.h * h)).toBeCloseTo(9 / 16)
    expect(rect.x * w).toBeCloseTo((w - rect.w * w) * fx)
    expect(rect.x + rect.w).toBeLessThanOrEqual(1)
  }
})
test('90 phút chỉ lấy hai câu mỗi bên, bám câu, không đảo mốc', () => {
  const sentences = Array.from({ length: 1500 }, (_, i) => ({
    t0: i * 3.6,
    t1: i * 3.6 + 3,
    text: String(i),
  }))
  const data = { duration: 5400, sentences } as Session
  const c = { start: 3600, end: 3636 } as Clip
  const visible = context(sentences, c.start, c.end)
  expect(visible).toHaveLength(14)
  expect(visible[0].text).toBe('998')
  expect(trim('start', 3600.23, c, data, 0.3)).toBe(3600)
  expect(trim('end', 3510, c, data, 0.1)).toBe(3600.5)
  expect(trim('start', 3670, c, data, 0.1)).toBe(3635.5)
})
