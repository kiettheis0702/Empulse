import { api, type Job } from '../../../shared/api'
import { active, describe } from '../../../shared/jobs'

export type Label = 'A' | 'B'
export type Item = {
  label: Label
  asset_id: string
  gain_db: number
  lufs: number
  duration_sec: number
  voice_name: string | null
}
export interface Session {
  session_id: string
  scope: { project_id: string; scene_id: string; line_id: string } | null
  blind: boolean
  items: Item[]
  choice: { winner: Label; reason: string } | null
}
export interface Plan {
  needs_creation: true
  history_ids: (string | null)[]
}
export const fromHistory = (history_ids: string[]) => api<Session>('compare', { history_ids })
export const checkVoices = (voices: string[], text: string) =>
  api<Session | Plan>('compare', { voices, text })
export const sessionPath = (id: string) => 'compare/' + encodeURIComponent(id)

// Keep the same request IDs on retry after a lost acknowledgement. Polling never creates work.
export async function createMissing(
  plan: Plan,
  voices: string[],
  text: string,
  ids: string[],
  signal: AbortSignal,
  progress: (status: string) => void,
) {
  const history: string[] = []
  for (const [index, hid] of plan.history_ids.entries()) {
    if (hid) {
      history.push(hid)
      continue
    }
    signal.throwIfAborted()
    const client_request_id = ids[index]
    let job = await api<Job>('jobs', {
      kind: 'speak',
      voice: voices[index],
      text,
      overrides: {},
      client_request_id,
    })
    while (active(job)) {
      signal.throwIfAborted()
      progress(describe(job))
      await new Promise((resolve) => setTimeout(resolve, 1000))
      signal.throwIfAborted()
      job = await api<Job>('jobs/' + encodeURIComponent(job.job_id))
    }
    if (job.client_request_id !== client_request_id || job.state !== 'done' || !job.result?.history_id)
      throw new Error(job.error || 'Chưa tạo được bản đọc. Hãy kiểm tra lịch sử rồi so lại.')
    history.push(job.result.history_id)
  }
  signal.throwIfAborted()
  return fromHistory(history)
}
