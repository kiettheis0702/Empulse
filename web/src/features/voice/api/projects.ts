import { api } from '../../../shared/api'

export type ProjectSubmission = {
  kind: 'project'
  client_request_id: string
  slug: string
  locked: boolean
  plan_id: string
  voice: string
}
export type Summary = { slug: string; title: string; scene_count: number }
export const labels = { reuse: 'Dùng lại', realign: 'Căn lại', remix: 'Trộn lại', resynth: 'Tạo lại' }
export interface Line {
  line_id: string
  text: string
  normalized: string
  asr: string
  action: keyof typeof labels
  reason: string
  start: number
  end: number
  natural: number
  fitted: number
  needs_review: boolean
  marked: boolean
  stale: boolean
  flags: string[]
  take_id: string | null
  pinned: boolean
  asset_id: string | null
}
export interface Scene {
  id: string
  narration: string
  subtitle: string
  start: number
  end: number
  lines: Line[]
}
export interface Project {
  slug: string
  title: string
  voice: string | null
  revision: string
  plan_id: string
  video_id: string | null
  blocked: string | null
  locked: boolean
  scenes: Scene[]
  counts: Partial<Record<keyof typeof labels, number>>
}
export type Edits = Record<string, Partial<Pick<Scene, 'narration' | 'subtitle'>>>
type Scope = { project_id: string; scene_id: string; line_id: string }
type Take = { take_id: string; voice_id: string; assets: { wav: string | null }; duration_sec: number | null }
export const projectPath = (slug: string) => 'projects/' + encodeURIComponent(slug)
export const takes = (scope: Scope) => api<{ takes: Take[] }>('takes?' + new URLSearchParams(scope))
export async function changePin(scope: Scope, id?: string) {
  const response = await fetch(id ? '/v1/pins' : '/v1/pins/undo', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...scope, take_id: id }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => {
    throw new Error('Không kết nối được với kho bản ghim.')
  })
  if (!response.ok)
    throw new Error((await response.json().catch(() => null))?.detail || 'Không đổi được bản ghim.')
}
