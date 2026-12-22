import { api, type Job, type Voice } from '../../../shared/api'

export type Detail = Pick<Voice, 'voice_id' | 'status'> & {
  rights: Voice['rights'] & { internal_only: boolean; license: string; note: string }
  tuning: { engine: string; steps: number; candidates: number; pause_scale_studio: number | null }
  samples: (Omit<Voice['samples'][number], 'kind'> & {
    kind: Voice['samples'][number]['kind'] | 'style'
    shared_from: string | null
  })[]
  prompt_text: string | null
  projects: string[]
  known_issues: string[]
  mistakes: { expected: string; heard: string; count: number }[]
  verdicts: { date?: string; note?: string; picked?: string; verdict: string }[]
}

export type Upload = { upload_id: string; duration_sec: number }
export type EnrollJob = Pick<Job, 'job_id' | 'state' | 'progress' | 'error' | 'client_request_id'> & {
  kind: 'enroll'
  request: { display_name: string }
  result: { voice_id: string; manual_transcript_ignored: boolean } | null
}

export async function trackEnrollment(ticket: string) {
  if (!ticket.startsWith('pending:')) return api<EnrollJob>('jobs/' + encodeURIComponent(ticket))
  // A lost POST response leaves only the client ID. Look up even completed jobs without resubmitting.
  const { jobs } = await api<{ jobs: EnrollJob[] }>('jobs')
  const found = jobs.find((j) => j.kind === 'enroll' && j.client_request_id === ticket.slice(8))
  if (!found) throw new Error('Chưa tìm thấy yêu cầu lưu giọng. Kiểm tra lại trước khi gửi yêu cầu mới.')
  return found
}

export const voicePath = (id: string) => 'voices/' + encodeURIComponent(id)
export const getVoice = (id: string) => api<Detail>(voicePath(id))

async function send<T>(path: string, init: RequestInit) {
  const response = await fetch('/v1/' + path, init).catch(() => {
    throw new Error('Mất kết nối với ViVoice. Hãy thử lại.')
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data)
    throw new Error(typeof data?.detail === 'string' ? data.detail : 'Không nhận được kết quả. Hãy thử lại.')
  return data as T
}

export function updateVoice(
  id: string,
  status?: Voice['status'],
  rights?: Pick<Detail['rights'], 'commercial_ok' | 'internal_only'>,
) {
  return send<Pick<Detail, 'voice_id' | 'status' | 'rights'>>(voicePath(id), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirm: true, status, rights }),
  })
}

export function uploadSample(file: File) {
  const body = new FormData()
  body.append('file', file)
  return send<Upload>('uploads', { method: 'POST', body })
}
