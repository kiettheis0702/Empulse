import { api, type Job } from '../../../shared/api'

export type ModelStatus = {
  id: string
  label: string
  configured: boolean
  files_present: boolean
  loadable: 'loaded' | 'yes' | 'no' | 'unknown'
  reason: string
  languages: string[]
  supports_instructions: boolean
  vram_required_gb: number
  ram_required_gb: number
  resources_ok: boolean | null
  voice_conditions: string
}
export type Inventory = {
  models: ModelStatus[]
  resources: {
    ram_free_gb: number
    ram_total_gb: number
    vram_free_gb: number | null
    vram_total_gb: number | null
  }
  rights_notice: string
}
export type Pool = {
  speakers: { speaker_id: string; minutes: number; clip_count: number; license_note: string }[]
}
export type ToolResult =
  | {
      asset_id: string
      kept_minutes: number
      discarded_minutes: number
      reasons: { reason: string; seconds: number }[]
      target_clips: number
      total_minutes: number
      english_replay_clips: number
    }
  | {
      method: string
      rows: {
        role: 'clone' | 'real' | 'other'
        window_mean: number | null
        full_clip: number
        n_windows: number
        f0_median_hz: number | null
      }[]
    }
export type ToolJob = Omit<Job, 'request' | 'result' | 'stage'> & {
  kind: 'clone_check' | 'lora_prep' | 'lora_pool'
  request: { speaker_name?: string }
  result: ToolResult | null
  stage: string | null
}
export const number = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 4 })

async function upload(file: File, signal: AbortSignal) {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/v1/uploads', { method: 'POST', body, signal }).catch(() => null)
  if (!response)
    throw new Error(signal.aborted ? 'Đã hủy tải tệp.' : 'Không kết nối được với máy chủ.')
  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.upload_id)
    throw new Error(
      typeof data?.detail === 'string'
        ? data.detail
        : 'Không thể tải tệp. Kiểm tra định dạng và dung lượng.',
    )
  return data.upload_id as string
}

export async function startTool(
  data: FormData,
  signal: AbortSignal,
  notify: (message: string) => void,
) {
  const value = (name: string) => String(data.get(name) ?? '').trim()
  const files = (name: string) =>
    data.getAll(name).filter((f): f is File => f instanceof File && !!f.name)
  const all = [...data.values()].filter((f): f is File => f instanceof File && !!f.name)
  if (all.some((f) => !f.size || f.size > 100 * 1024 ** 2))
    throw new Error('Mỗi tệp phải có dữ liệu và không vượt quá 100 MiB.')
  if (new Set(all.map((f) => [f.name, f.size, f.lastModified].join('/'))).size !== all.length)
    throw new Error('Hãy chọn các tệp khác nhau cho từng mẫu.')
  let count = 0
  async function ids(name: string) {
    const result: string[] = []
    for (const file of files(name)) {
      notify('Đang tải tệp ' + ++count + '/' + all.length + '…')
      result.push(await upload(file, signal))
    }
    return result
  }
  const kind = value('kind')
  const body =
    kind === 'clone_check'
      ? {
          clone_id: (await ids('clone'))[0],
          heldout_ids: await ids('heldout'),
          real_ids: await ids('real'),
          other_ids: await ids('other'),
        }
      : {
          speaker_name: value('speaker'),
          target_minutes: Number(value('minutes')),
          ...(kind === 'lora_pool'
            ? { pool_speaker_id: value('pool') }
            : {
                upload_ids: await ids('source'),
                urls: value('urls').split(/\s+/).filter(Boolean),
                separate_vocals: value('separate'),
              }),
        }
  if (signal.aborted) throw new Error('Đã hủy tải tệp.')
  notify('Đang gửi yêu cầu…')
  const client_request_id = crypto.randomUUID()
  const job = await api<ToolJob>('jobs', { kind, client_request_id, ...body })
  if (!job.job_id || job.client_request_id !== client_request_id)
    throw new Error('Không xác định được mã việc.')
  return job
}
