import { api, type HistoryItem } from '../../../shared/api'
import { uploadSample } from './voices'

export const actions = {
  reuse: 'Dùng lại',
  remix: 'Trộn lại',
  rescore: 'Chấm lại',
  resynth: 'Tạo giọng',
  shorten: 'Nên rút lời',
}
export const decisions = {
  correct: 'Đọc đúng',
  asr_wrong: 'Máy chép sai',
  regenerate: 'Cần tạo lại',
  edit_text: 'Sửa lời',
}
export type Source = {
  voice: string
  project?: string
  project_id?: string
  cues_upload_id: string
  video_upload_id?: string
  resynth_cues: string[]
}
export type DubSubmission = Source & {
  client_request_id: string
  kind: 'dub'
  plan_id: string
  confirmed_cues: string[]
}
export type Audit = {
  plan_id: string
  ok: boolean
  warnings: string[]
  errors: string[]
  plan: {
    cue_id: string
    start: number
    end: number
    text: string
    action: keyof typeof actions
    cache_action?: keyof typeof actions
    reason: string
    available_sec: number
    measured_sec?: number
    forecast_sec?: number
    needed_tempo: number | null
    fits_at_tempo: boolean
  }[]
}
export type Choice = { decision: keyof typeof decisions; note: string }
export type Row = {
  cue_id: string
  script: string
  actual: [number, number]
  natural_sec: number | null
  fitted_sec: number | null
  actual_sec: number
  tempo_used: number | null
  flags: string[]
  clipped: boolean
  clipped_ms: number | null
  overrun_ms: number
  voice_asr: string
  mix_asr: string | null
  voice_asset_id: string | null
  choice: Choice | null
}
export type Report = {
  history_id: string
  revision: string
  assets: HistoryItem['assets']
  cues: Row[]
  license_warning: string | null
  clipped_cues: string[]
  overrun_cues: string[]
  review_required: boolean
  export_ok: boolean
}
export const dubPath = (id: string) => 'dub/' + encodeURIComponent(id)
export async function auditFiles(
  voice: string,
  table: File,
  video?: File,
  resynth_cues: string[] = [],
  prior?: Source,
) {
  const source: Source = prior
    ? { ...prior, resynth_cues }
    : {
        voice,
        resynth_cues,
        cues_upload_id: (await uploadSample(table)).upload_id,
        video_upload_id: video ? (await uploadSample(video)).upload_id : undefined,
      }
  return { source, audit: await api<Audit>('dub/audit', source) }
}
export async function saveChoice(report: Report, cue_id: string, choice: Choice) {
  const response = await fetch('/v1/' + dubPath(report.history_id) + '/decisions', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cue_id, ...choice, revision: report.revision }),
  }).catch(() => {
    throw new Error('Mất kết nối. Hãy thử lưu lại.')
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.decision) throw new Error(data?.detail || 'Chưa lưu được quyết định.')
  return data as Choice
}
