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

import { costs, type Plan } from './BuildStatus'
it('mô tả tiếng Việt theo nhóm cảnh, giọng cả bài và câu mở đầu', () => {
  const call = (scene_id: string, stage = 'video', provider = 'higgsfield', opening?: number) => ({
    scene_id,
    stage,
    provider,
    model: 'secret',
    detail: 'text',
    opening,
  })
  const price = (...calls: ReturnType<typeof call>[]) =>
    costs({ calls, scenes: ['a', 'b', 'c', 'd', 'e', 'f'] } as Plan)
  const end = ' Studio không biết trước giá.'
  expect(price(call('a'), call('d'))).toBe(
    '2 cảnh cần gọi dịch vụ tính phí: cảnh 1 và cảnh 4 dùng video AI (Higgsfield).' + end,
  )
  expect(price(call('a'), call('d'), call('f'))).toBe(
    '3 cảnh cần gọi dịch vụ tính phí: cảnh 1, 4 và 6 dùng video AI (Higgsfield).' + end,
  )
  expect(price(call('b', 'tts', 'gemini'))).toBe(
    '1 cảnh cần gọi dịch vụ tính phí: cảnh 2 dùng giọng đọc AI (Gemini).' + end,
  )
  expect(
    price(call('all-scenes', 'tts', 'openai'), call('v1', 'tts', 'openai', 2), call('v2', 'tts', 'openai', 3)),
  ).toBe('Cả video dùng giọng đọc AI (OpenAI); câu mở đầu 2 và 3 dùng giọng đọc AI (OpenAI).' + end)
})
