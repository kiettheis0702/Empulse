import { expect, test } from 'vitest'
import { displayScript, joinMeta } from '../shared/display'

test('script previews keep words, punctuation and line breaks', () => {
  expect(displayScript('  Đọc  <en>hello <em>world</em></en>!\n<vi>Xin chào.</vi>')).toBe(
    'Đọc hello world!\nXin chào.',
  )
  expect(displayScript('Câu <lang code="en">one</lang> <break/> tiếp theo')).toBe('Câu one tiếp theo')
  expect(displayScript('Đọc <en>truncated…')).toBe('Đọc truncated…')
  expect(displayScript('2 < 3 và 5 > 4')).toBe('2 < 3 và 5 > 4')
  expect(displayScript(null)).toBe('')
})

test('metadata separates only visible parts', () => {
  expect(joinMeta(null, 'Bản đọc', '   ', undefined, 'Hôm qua', '')).toBe('Bản đọc · Hôm qua')
  expect(joinMeta('23:20:25 1/12/2026', null)).toBe('23:20:25 1/12/2026')
  expect(joinMeta(' ', '')).toBe('')
})
