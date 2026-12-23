import { afterEach, expect, it, vi } from 'vitest'
import { createMissing } from '../features/voice/api/compare'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('hai bản cùng giọng dùng hai mã việc riêng, lấy đúng kết quả sau khi chờ', async () => {
  vi.useFakeTimers()
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ client_request_id: 'one', job_id: 'first', state: 'queued', progress: { done: 0 } }),
    )
    .mockResolvedValueOnce(
      Response.json({ client_request_id: 'one', state: 'done', result: { history_id: 'h1' } }),
    )
    .mockResolvedValueOnce(
      Response.json({ client_request_id: 'two', state: 'done', result: { history_id: 'h2' } }),
    )
    .mockResolvedValueOnce(Response.json({ session_id: 's' }))
  vi.stubGlobal('fetch', fetch)
  const result = createMissing(
    { needs_creation: true, history_ids: [null, null] },
    ['mai', 'mai'],
    'Chào bạn',
    ['one', 'two'],
    new AbortController().signal,
    vi.fn(),
  )
  await vi.advanceTimersByTimeAsync(1000)
  expect((await result).session_id).toBe('s')
  expect(fetch.mock.calls.map(([path]) => path)).toEqual([
    '/v1/jobs',
    '/v1/jobs/first',
    '/v1/jobs',
    '/v1/compare',
  ])
  expect(
    fetch.mock.calls.filter(([path]) => path === '/v1/jobs').map(([, init]) => JSON.parse(init.body)),
  ).toEqual(
    ['one', 'two'].map((client_request_id) => ({
      kind: 'speak',
      text: 'Chào bạn',
      voice: 'mai',
      overrides: {},
      client_request_id,
    })),
  )
  expect(JSON.parse(fetch.mock.calls[3][1].body)).toEqual({ history_ids: ['h1', 'h2'] })
})
