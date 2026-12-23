import { api, ApiError } from '../../../shared/api'

export const engines = [
  { id: 'claude', label: 'Claude', login: 'claude auth login', warning: '' },
  {
    id: 'codex',
    label: 'Codex',
    login: 'codex login',
    warning: 'Codex có thể xem ảnh và thực hiện một số thao tác đọc mà không hỏi Studio.',
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    login: 'agy login',
    warning: 'Antigravity có thể tự đọc, ghi tệp và chạy lệnh mà không hỏi trước.',
  },
]
export const effortLabels = {
  low: ['Thấp', 'Trả lời nhanh, hợp việc đơn giản.'],
  medium: ['Vừa', 'Cân bằng giữa nhanh và kỹ.'],
  high: ['Cao', 'Nghĩ kỹ hơn, hợp viết kịch bản và sửa lỗi khó.'],
  xhigh: ['Rất cao', 'Kỹ hơn nữa, chậm hơn và tốn hạn mức hơn.'],
  max: ['Tối đa', 'Kỹ nhất, chậm nhất và tốn hạn mức nhất.'],
} as const
export type Effort = keyof typeof effortLabels
interface Capabilities {
  installed: boolean
  signed_in: boolean | null
  models: string[]
  efforts: Record<string, Effort[]>
  asks_permission: boolean
}
export const probe = (id: string) =>
  request<Capabilities>('studio-chat/engines/' + id, {
    signal: AbortSignal.timeout(40000),
  })
export const modes = { auto: 'Tự làm', ask: 'Hỏi trước', plan: 'Chỉ bàn' }
export interface Conversation {
  id: string
  title: string
  engine: string
  model: string | null
  effort: Effort | null
  mode: keyof typeof modes
  status: string
}
export type Settings = Pick<Conversation, 'engine' | 'model' | 'effort' | 'mode'> & {
  confirm_limited_permissions?: boolean
}
export interface VideoContext {
  slug: string
  scene_id: string
  at_sec: number
  frame_id?: string
  from_sec?: number
  to_sec?: number
}
export interface Message {
  client_id: string
  text: string
  attachments: string[]
  context?: VideoContext
}
export interface Upload {
  id: string
  filename: string
  size: number
}
export type Answer = { allow: false } | { allow: true; always?: true } | { answers: Record<string, string> }
export type Respond = (id: string, answer: Answer) => Promise<unknown>
const root = 'studio-chat/conversations'
const path = (id: string) => root + '/' + encodeURIComponent(id)
export const conversations = () => api<Conversation[]>(root)
export const createChat = (settings: Settings) => api<Conversation>(root, settings)
export const sendMessage = (id: string, msg: Message) => api(path(id) + '/messages', msg)
export const stopChat = (id: string) => api(path(id) + '/stop', {})
export const reply = (id: string, rid: string, body: Answer) =>
  api(path(id) + '/answers/' + encodeURIComponent(rid), body)
export const openStream = (id: string, cursor: number) =>
  new EventSource('/v1/' + path(id) + '/events?after=' + cursor)

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch('/v1/' + url, init).catch(() => {
    throw new ApiError('Mất kết nối với máy chủ. Hãy thử lại.', 0)
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data)
    throw new ApiError(
      typeof data?.detail === 'string' ? data.detail : 'Không thực hiện được. Hãy thử lại.',
      res.status,
    )
  return data
}
export const editChat = (id: string, patch: Partial<Settings & { title: string }>) =>
  request<Conversation>(path(id), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
    signal: AbortSignal.timeout(15000),
  })
export const deleteChat = (id: string) =>
  request(path(id), { method: 'DELETE', signal: AbortSignal.timeout(15000) })
export const upload = (id: string, file: File) =>
  request<Upload>('studio-chat/uploads?' + new URLSearchParams({ conv_id: id, filename: file.name }), {
    method: 'POST',
    body: file,
  })
