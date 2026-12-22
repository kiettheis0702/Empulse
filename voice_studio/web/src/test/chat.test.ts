import { expect, it } from 'vitest'
import { reduceChat, initialChat, threadItems, type ChatEvent } from '../pages/chat/events'
import { shortTitle } from '../pages/chat/MessageInput'

function replay(...rows: [string, object, (number | null)?, string?][]) {
  return rows.reduce(
    (state, [type, data, seq, turn_id = 't'], i) =>
      reduceChat(state, { type, data, seq: seq === undefined ? i + 1 : seq, turn_id } as ChatEvent),
    initialChat,
  )
}
const start: [string, object] = ['turn_start', { client_id: 'a', text: 'Xin chào', attachments: [] }]
it('thay cả dòng chữ đang viết tại chỗ, bỏ qua sự kiện cũ khi nối lại', () => {
  const state = replay(
    start,
    ['text', { message_id: 'm', text: 'Đang' }],
    ['artifact', { title: 'Nháp' }],
    ['text', { message_id: 'm', text: 'Đang đọc' }, null],
    ['text', { message_id: 'm', text: 'Đang' }, 2],
  )
  expect(state.cursor).toBe(3)
  expect(state.running).toBe(true)
  expect(threadItems(state.events)).toMatchObject([
    { type: 'user' },
    { type: 'text', text: 'Đang đọc' },
    { type: 'artifact' },
  ])
})
it('ghép sáu bước liên tiếp, giữ kết quả, bỏ bước hỏi và sự kiện chưa biết', () => {
  const rows: [string, object][] = []
  for (let i = 0; i < 6; i++)
    rows.push(
      ['tool_start', { tool_id: String(i), label: 'Đọc tệp' }],
      ['tool_end', { tool_id: String(i), ok: true, summary: 'Xong' }],
    )
  const state = replay(
    start,
    ...rows,
    ['future', {}],
    ['tool_start', { label: 'Hỏi bạn', tool_id: 'q' }],
    ['question', { request_id: 'x' }],
  )
  const items = threadItems(state.events)
  expect(items).toMatchObject([{ type: 'user' }, { type: 'steps' }, { type: 'question' }])
  if (items[1].type !== 'steps') throw Error()
  expect(items[1].steps).toHaveLength(6)
  expect(items[1].steps[5]).toMatchObject({ ok: true, summary: 'Xong' })
})
it('tin xếp hàng chỉ hiện một lần, đóng thẻ đúng lượt kể cả khi bị ngắt', () => {
  const state = replay(
    ['notice', { kind: 'queued', ...start[1] }],
    start,
    ['approval', { request_id: 'a' }],
    ['answered', { request_id: 'a', allow: false }],
    ['question', { request_id: 'q' }],
    ['turn_end', { status: 'interrupted' }],
  )
  expect(state.running).toBe(false)
  expect(threadItems(state.events)).toMatchObject([
    { type: 'user', queued: false },
    { type: 'approval', answer: { allow: false } },
    { type: 'question', expired: true },
    { type: 'turn_end', status: 'interrupted' },
  ])
})
it('giữ tin xếp hàng ở lượt sau khi lượt trước còn phát chữ', () => {
  const state = replay(
    start,
    ['notice', { kind: 'queued', client_id: 'b' }, 2, 't2'],
    ['text', { message_id: 'm', text: 'Xong' }],
    ['turn_end', { status: 'done' }],
  )
  expect(threadItems(state.events)).toMatchObject([
    { type: 'user' },
    { type: 'text' },
    { type: 'user', queued: true },
  ])
})

it('bỏ qua trường phụ của tệp và việc dựng khi phân loại tin', () => {
  const state = replay(
    ['artifact', { artifact_id: 'a', kind: 'video', title: 'Bản nháp', type: 'question' }],
    ['job', { job_id: 'j', type: 'render', status: 'queued' }],
    ['job', { job_id: 'j', status: 'running' }],
  )
  expect(threadItems(state.events)).toMatchObject([
    { type: 'artifact', title: 'Bản nháp' },
    { type: 'job', status: 'running' },
  ])
})
it('đặt tên hội thoại theo câu đầu và không cắt giữa từ', () => {
  expect(shortTitle('Làm video 20 giây về bầu trời. Chưa dựng vội.')).toBe('Làm video 20 giây về bầu trời')
  expect(shortTitle('Bản 2.5 của máy')).toBe('Bản 2.5 của máy')
  const long = shortTitle('Tôi muốn một video thật dài giải thích vì sao bầu trời có màu xanh vào ban ngày')
  expect(long).toBe('Tôi muốn một video thật dài giải thích vì sao bầu trời có…')
  expect(shortTitle('a'.repeat(90))).toHaveLength(61)
})
