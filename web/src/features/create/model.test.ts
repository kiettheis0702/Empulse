import { expect, it, vi } from 'vitest'
import { estimate, move, patch, type Form } from './model'

it('đếm như preprod và không đổi danh sách gốc khi chuyển cảnh', () => {
  expect(estimate('  Một    hai ')).toEqual({ count: 2, seconds: 2.5 })
  expect(estimate('từ '.repeat(40)).seconds).toBe(15.1)
  const order = ['a', 'b', 'c']
  expect(move(order, 0, 2)).toEqual(['b', 'c', 'a'])
  expect(move(order, 0, -1)).toBe(order)
  expect(order[0]).toBe('a')
})

it('chỉ dùng keepalive với thân nhỏ, giữ nguyên văn bản dài và gửi base', async () => {
  const send = vi.fn(async (_url: string, _init: RequestInit) => new Response('{"base":"b"}'))
  vi.stubGlobal('fetch', send)
  try {
    for (const text of ['Câu', 'Đề '.repeat(32000)]) {
      await patch('demo', 'a', { title: text } as Form, true)
      const init = send.mock.calls.at(-1)![1]
      expect(init.keepalive).toBe(text.length < 100)
      expect(JSON.parse(String(init.body))).toEqual({ title: text, base: 'a' })
    }
  } finally {
    vi.unstubAllGlobals()
  }
})
