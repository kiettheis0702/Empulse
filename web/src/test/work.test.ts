import { expect, test } from 'vitest'
import { clock, secs, facts } from '../shared/work/api'
test('Thời lượng theo giây và đồng hồ, làm tròn qua phút', () => {
  expect(clock(16.4)).toBe('0:16,4')
  expect(clock(59.99)).toBe('1:00')
  expect(clock(5400)).toBe('90:00')
  expect(secs(13.5)).toBe('13,5 giây')
  expect(secs(4)).toBe('4 giây')
  expect(facts({ duration: 768, width: 1920, height: 1080, size: 486_000_000 })).toBe(
    '12:48 · 1920 × 1080 · 486 MB',
  )
  expect(facts({ duration: 46.3, width: null, height: null, size: null })).toBe('0:46')
  expect(facts({ duration: null, width: null, height: null, size: null })).toBe('')
})
test('Dung lượng tính theo MB thập phân giống Kho video', () => {
  expect(facts({ duration: null, width: null, height: null, size: 44 * 1048576 })).toBe('46,1 MB')
})
