import type { Answer, Message } from '../../api/chat'
export interface Question {
  question: string
  header?: string
  multiSelect?: boolean
  options: { label: string; description?: string }[]
}
export interface Approval {
  request_id: string
  title: string
  detail: string
  reason: string
  risk: string
  can_remember: boolean
}
export interface Step {
  tool_id: string
  label: string
  detail: string
  ok?: boolean
  summary?: string
}
interface End {
  status: 'done' | 'stopped' | 'failed' | 'interrupted'
  error?: string
  retryable?: boolean
  session_lost?: boolean
}
interface Data {
  notice: ({ kind: 'queued' } & Message) | { kind: 'rate_limit'; resets_at: number | null }
  turn_start: Message
  text: { message_id: string; text: string; final?: boolean }
  tool_start: Step
  tool_end: Pick<Step, 'tool_id' | 'ok' | 'summary'>
  approval: Approval
  question: { request_id: string; questions: Question[] }
  answered: Answer & { request_id: string }
  artifact: { artifact_id: string; kind: string; title: string }
  job: { job_id?: string; title?: string; status?: string }
  turn_end: End
}
export type ChatEvent = { seq: number | null; turn_id: string | null } & {
  [K in keyof Data]: { type: K; data: Data[K] }
}[keyof Data]
interface ChatState {
  events: ChatEvent[]
  cursor: number
  running: boolean
}
export const initialChat: ChatState = { events: [], cursor: 0, running: false }

// The SSE cursor is global to the database. Gaps are normal. Live rows don't advance it.
export function reduceChat(state: ChatState, row: ChatEvent): ChatState {
  if (row.seq !== null && row.seq <= state.cursor) return state
  const events = state.events.slice()
  const index =
    row.type === 'text'
      ? events.findIndex(
          (e) => e.type === 'text' && e.turn_id === row.turn_id && e.data.message_id === row.data.message_id,
        )
      : -1
  if (index === -1) events.push(row)
  else events[index] = row
  return {
    events,
    cursor: row.seq ?? state.cursor,
    running: row.type === 'turn_start' || (state.running && row.type !== 'turn_end'),
  }
}
type RequestState = { answer?: Answer; expired?: boolean }
type Card = (({ type: 'question' } & Data['question']) | ({ type: 'approval' } & Approval)) & RequestState
type Item = { key: string } & (
  | ({ type: 'user'; queued: boolean } & Message)
  | ({ type: 'text' } & Data['text'])
  | { type: 'steps'; steps: Step[]; ended?: boolean }
  | Card
  | ({ type: 'artifact' } & Data['artifact'])
  | ({ type: 'job' } & Data['job'])
  | { type: 'limit'; resets_at: number | null }
  | ({ type: 'turn_end'; message?: Message } & End)
)

// Keep each turn together even when a later user message is already queued.
export function threadItems(events: ChatEvent[]): Item[] {
  const turns = new Map<string | null, Item[]>()
  for (const row of events) {
    const items = turns.get(row.turn_id) ?? []
    turns.set(row.turn_id, items)
    const key = row.turn_id + ':' + row.type + ':' + row.seq
    switch (row.type) {
      case 'notice':
        if (row.data.kind === 'rate_limit') items.push({ key, type: 'limit', resets_at: row.data.resets_at })
        else if (row.data.kind === 'queued') items.push({ key, type: 'user', queued: true, ...row.data })
        break
      case 'turn_start': {
        const user = items.find((i) => i.type === 'user')
        if (user?.type === 'user') user.queued = false
        else items.push({ key, type: 'user', queued: false, ...row.data })
        break
      }
      case 'text':
        items.push({ key: row.turn_id + ':text:' + row.data.message_id, type: 'text', ...row.data })
        break
      case 'tool_start': {
        if (row.data.label === 'Hỏi bạn') break
        const last = items.at(-1)
        if (last?.type === 'steps') last.steps.push({ ...row.data })
        else items.push({ key, type: 'steps', steps: [{ ...row.data }] })
        break
      }
      case 'tool_end':
        for (const item of items) {
          if (item.type !== 'steps') continue
          const step = item.steps.find((s) => s.tool_id === row.data.tool_id)
          if (step) {
            Object.assign(step, row.data)
            break
          }
        }
        break
      case 'question':
        items.push({ ...row.data, key, type: 'question' })
        break
      case 'approval':
        items.push({ ...row.data, key, type: 'approval' })
        break
      case 'answered':
        for (const i of items)
          if ((i.type === 'question' || i.type === 'approval') && i.request_id === row.data.request_id)
            i.answer = row.data
        break
      case 'turn_end': {
        const user = items.find((i) => i.type === 'user')
        if (user) user.queued = false
        for (const i of items) {
          if ((i.type === 'question' || i.type === 'approval') && !i.answer) i.expired = true
          if (i.type === 'steps') i.ended = true
        }
        if (row.data.status !== 'done') items.push({ key, type: 'turn_end', message: user, ...row.data })
        break
      }
      case 'artifact':
        items.push({ ...row.data, key, type: 'artifact' })
        break
      case 'job': {
        const job = items.find((i) => i.type === 'job' && i.job_id && i.job_id === row.data.job_id)
        if (job) Object.assign(job, row.data, { key: job.key, type: 'job' })
        else items.push({ ...row.data, key, type: 'job' })
      }
    }
  }
  return Array.from(turns.values()).flat()
}
