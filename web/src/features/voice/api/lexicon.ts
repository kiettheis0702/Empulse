import { api, type Preview } from '../../../shared/api'

export const contexts = { any: 'Mọi ngữ cảnh', formula: 'Công thức', text: 'Văn bản' }
export const languages = { any: 'Mọi ngôn ngữ', vi: 'Tiếng Việt', en: 'Tiếng Anh' }
export interface Rule {
  pattern: string
  replacement: string
  regex: boolean
  lang: keyof typeof languages
  context: keyof typeof contexts
  scope: string
  note: string
}
export interface Entry extends Rule {
  id: string
  updated_at: string
}
export type Draft = Rule & Partial<Entry>
export interface Dictionary {
  version: number
  entries: Entry[]
}
interface Result extends Preview {
  applied: { entry_id: string; before: string; after: string }[]
}
interface Impact {
  total: number
  affected: { scene_id: string; index: number; before: string; after: string }[]
}

export const list = () => api<Dictionary>('lexicon')
export const preview = (voice: string, text: string, project: string) =>
  api<Result>('text/preview', { voice, text, project: project.trim() || null })
export const impact = (project: string, entry: Draft) =>
  api<Impact>('lexicon/impact', { project: project.trim(), entry })

async function modify(id: string, entry?: Draft) {
  let response: Response
  try {
    response = await fetch('/v1/lexicon/' + encodeURIComponent(id), {
      method: entry ? 'PUT' : 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
      signal: AbortSignal.timeout(15000),
    })
  } catch {
    throw new Error('Mất kết nối. Hãy tải lại từ điển để kiểm tra thay đổi.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.id)
    throw new Error(typeof data?.detail === 'string' ? data.detail : 'Chưa xác nhận được thay đổi.')
  return data
}
export const save = (entry: Draft) => (entry.id ? modify(entry.id, entry) : api<Entry>('lexicon', entry))
export const remove = (entry: Entry) => modify(entry.id)
export async function restore(file: File) {
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('Không đọc được tệp JSON. Hãy chọn bản sao lưu khác.')
  }
  return api<Dictionary>('lexicon/import', data)
}
