import { ApiError } from '../../shared/api'
export type Scene = {
  id: string
  title: string
  text: string
  note: string
  seconds: number
  review: 'pending' | 'approved' | 'needs_work'
  mode: 've' | 'tep' | 'web' | 'ai'
  emphasis: string
  ref?: string | null
  src?: string
  name?: string
  link?: string
}
export type Revision = {
  id: string
  number: number
  seconds: number
  stale: boolean
  viewed: boolean
  url: string
  poster?: string
  scenes: { id: string; title: string; start: number; seconds: number }[]
}
export type Form = {
  title: string
  brief: {
    topic: string
    message: string
    audience: string
    style_notes: string
    target_duration_sec: number
  }
  voice: string
  scenes: Scene[]
}
export type Session = Form & {
  slug: string
  base: string
  source: string | null
  latest?: string | null
  aspect: string
  template: string
  busy: boolean
  built?: boolean
  trial?: boolean
  changed: boolean
  rhythm?: boolean
  approved?: string
  revisions: Revision[]
  notes: {
    id: string
    revision_id: string
    scene_id: string
    global_time_sec: number
    text: string
    status: string
  }[]
}
export const path = (slug: string) => 'create/sessions/' + encodeURIComponent(slug)
export function estimate(text: string) {
  const count = text.trim().split(/\s+/).filter(Boolean).length
  return {
    count,
    seconds: count ? Math.round(Math.max(2.5, count / 2.75 + 0.55) * 100) / 100 : 3,
  }
}
export function form({ title, brief, voice, scenes }: Session): Form {
  return { title, brief, voice, scenes }
}
export async function patch(slug: string, base: string, doc: Form, leaving: boolean) {
  const body = JSON.stringify({ ...doc, base })
  const keepalive = leaving && new Blob([body]).size < 64000
  const response = await fetch('/v1/' + path(slug), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive,
  })
  if (!response.ok) throw new ApiError('Chưa lưu được', response.status)
  return (await response.json()) as Session
}
export function move<T>(list: T[], from: number, to: number) {
  if (from < 0 || to < 0 || to >= list.length || from === to) return list
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
