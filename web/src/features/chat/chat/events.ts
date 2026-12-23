import type { Answer, Message } from '../api/chat'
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
export interface Artifact {
  id: string
  slug: string
  kind: string
  title: string
  url: string
  at_sec?: number | null
}
export interface Job {
  job_id: string
  slug: string
  preview: boolean
  state: 'queued' | 'running' | 'approval' | 'done' | 'failed' | 'cancelled' | 'interrupted'
  step: number
  total: number
  reason: string
  stage?: string
}
interface Data {
  notice:
    | ({ kind: 'queued'; role?: string } & Message)
    | { kind: 'rate_limit'; resets_at: number | null }
    | { kind: 'engine'; engine: string }
  turn_start: Message
  text: { message_id: string; text: string; final?: boolean }
  tool_start: Step
  tool_end: Pick<Step, 'tool_id' | 'ok' | 'summary'>
  approval: Approval
  // next_message: the turn has ended, so the answer goes back as an ordinary message.
  question: { request_id: string; questions: Question[]; next_message?: boolean }
  answered: Answer & { request_id: string }
  artifact: Artifact
  job: Job
  turn_end: End
}
export type ChatEvent = { seq: number | null; turn_id: string | null } & {
  [K in keyof Data]: { type: K; data: Data[K] }
}[keyof Data]
interface ChatState {
  events: ChatEvent[]
  cursor: number
  running: boolean
  building: boolean
}
export const initialChat: ChatState = { events: [], cursor: 0, running: false, building: false }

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
    building:
      row.type === 'job' ? ['queued', 'running', 'approval'].includes(row.data.state) : state.building,
  }
}
type RequestState = { answer?: Answer; expired?: boolean; standing?: boolean }
type Card = (({ type: 'question' } & Data['question']) | ({ type: 'approval' } & Approval)) & RequestState
type Item = { key: string } & (
  | ({ type: 'user'; queued: boolean; role?: string } & Message)
  | ({ type: 'text' } & Data['text'])
  | { type: 'steps'; steps: Step[]; ended?: boolean }
  | Card
  | ({ type: 'artifact' } & Data['artifact'])
  | ({ type: 'job' } & Data['job'])
  | { type: 'limit'; resets_at: number | null }
  | { type: 'engine'; engine: string }
  | ({ type: 'turn_end'; message?: Message } & End)
)

// Keep each turn together even when a later user message is already queued. Builds report
// without a turn: they belong to the turn that is running, or stand where they happened.
export function threadItems(events: ChatEvent[]): Item[] {
  const groups: Item[][] = []
  const turns = new Map<string, Item[]>()
  const cards = new Map<string, Card>()
  const jobs = new Map<string, Item>()
  let active: Item[] | undefined
  let between: Item[] | undefined
  function group() {
    const items: Item[] = []
    groups.push(items)
    between = undefined
    return items
  }
  for (const row of events) {
    let items = row.turn_id ? turns.get(row.turn_id) : (active ?? between)
    if (!items) {
      items = group()
      if (row.turn_id) turns.set(row.turn_id, items)
      else between = items
    }
    const key = row.turn_id + ':' + row.type + ':' + row.seq
    switch (row.type) {
      case 'notice':
        if (row.data.kind === 'rate_limit') items.push({ key, type: 'limit', resets_at: row.data.resets_at })
        else if (row.data.kind === 'engine') items.push({ key, type: 'engine', engine: row.data.engine })
        else if (row.data.kind === 'queued') {
          if (row.data.role !== 'system')
            for (const card of cards.values())
              if (card.type === 'question' && card.next_message) card.answer ??= { allow: true }
          items.push({ key, type: 'user', queued: true, ...row.data })
        }
        break
      case 'turn_start': {
        active = items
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
      case 'approval': {
        const card = { ...row.data, key, type: row.type, standing: !row.turn_id } as Item & Card
        items.push(card)
        cards.set(card.request_id, card)
        break
      }
      case 'answered': {
        const card = cards.get(row.data.request_id)
        if (card) card.answer = row.data
        break
      }
      case 'turn_end': {
        active = between = undefined
        const user = items.find((i) => i.type === 'user')
        if (user) user.queued = false
        for (const i of items) {
          if ((i.type === 'question' || i.type === 'approval') && !i.answer && !i.standing) i.expired = true
          if (i.type === 'steps') i.ended = true
        }
        if (row.data.status !== 'done') items.push({ key, type: 'turn_end', message: user, ...row.data })
        break
      }
      case 'artifact':
        items.push({ ...row.data, key, type: 'artifact' })
        break
      case 'job': {
        const job = jobs.get(row.data.job_id)
        if (job) Object.assign(job, row.data, { key: job.key, type: 'job' })
        else {
          const item: Item = { ...row.data, key, type: 'job' }
          items.push(item)
          jobs.set(row.data.job_id, item)
        }
      }
    }
  }
  // Changing the assistant before the first message is only a setting, not part of the conversation.
  const items = groups.flat()
  const first = items.findIndex((i) => i.type !== 'engine')
  return first < 0 ? [] : items.slice(first)
}
