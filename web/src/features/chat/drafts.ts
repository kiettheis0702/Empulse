import { createChat, type Upload, type VideoContext } from './api/chat'

export const conversationsKey = ['studio-chat', 'conversations']
export const last = 'viv.chat.active'
export const newConversation = () => createChat({ engine: 'claude', model: null, effort: null, mode: 'auto' })

export interface Draft {
  text: string
  files: Upload[]
  context?: VideoContext
  client_id?: string
}
export const blank: Draft = { text: '', files: [] }
export const draftKey = (id: string) => 'viv.chat.draft.' + id
export function readDraft(id: string): Draft {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey(id)) ?? 'null') ?? blank
  } catch {
    return blank
  }
}
export function persist(id: string, draft: Draft) {
  if (draft === blank) sessionStorage.removeItem(draftKey(id))
  else sessionStorage.setItem(draftKey(id), JSON.stringify(draft))
}

export async function startVideoChat(prefix: string) {
  const previous = readDraft(sessionStorage.getItem(last) ?? '')
  const row = await newConversation()
  // Uploads and message IDs belong to the original conversation. Leave its draft intact.
  persist(row.id, { text: prefix + previous.text, files: [] })
  return row
}
