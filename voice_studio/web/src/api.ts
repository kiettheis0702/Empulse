export interface Voice {
  voice_id: string
  display_name: string
  aliases: string[]
  accent: string
  gender: string
  status: 'draft' | 'tested' | 'approved' | 'retired'
  engine_default: string
  rights: { commercial_ok: boolean; rights_confirmed: boolean; license_warning: string | null }
  samples: {
    asset_id: string
    kind: 'prompt' | 'reference' | 'held_out'
    label: string
    duration_sec: number | null
  }[]
  search_key: string
}

export const presets = {
  studio: 'Phòng thu',
  'tiktok-viral': 'TikTok sôi động',
  'edu-clear': 'Bài giảng',
  'story-podcast': 'Kể chuyện',
}
export interface Settings {
  engine: 'vieneu' | 'voxcpm2'
  pause_scale: number
  style_preset: keyof typeof presets
  candidates_per_chunk: number
  enable_asr_rerank: boolean
  tempo: number
  bilingual_mode?: 'auto_switch' | 'unified_ref' | 'continuation_only'
}
export interface Config extends Settings {
  voice_id: string
  source: Record<string, string>
}
export interface Preview {
  normalized: string
  chunks: { index: number; raw_text: string; normalized_text: string; lang: 'vi' | 'en' | 'mixed' }[]
}
export const statuses = {
  done: 'Đã tạo',
  missing_files: 'Thiếu tệp',
  partial: 'Chưa đủ',
  unreadable: 'Không đọc được',
}
export interface HistoryItem {
  history_id: string
  created_at: string
  voice_id: string | null
  voice_name: string | null
  text: string | null
  text_preview: string
  duration_sec: number | null
  status: keyof typeof statuses
  needs_review_count: number | null
  clipped_cue_count: number | null
  assets: Record<'wav' | 'mp3' | 'srt' | 'review_html' | 'mp4', string | null>
  project_slug: string | null
  job_label: string
}
export interface HistoryPage {
  items: HistoryItem[]
  next_cursor: string | null
  total: number
}
export interface Submission {
  client_request_id: string
  kind: 'speak'
  voice: string
  text: string
  overrides: Partial<Settings> & Pick<Settings, 'engine'>
}
export const stages = {
  waiting_gpu: 'Đang chờ GPU',
  generating: 'Đang tạo giọng',
  checking: 'Đang kiểm tra',
  assembling: 'Đang ghép âm',
}
export const states = {
  queued: 'Đang xếp hàng',
  running: 'Đang xử lý',
  done: 'Đã tạo bản đọc',
  failed: 'Tạo thất bại',
  cancelled: 'Đã hủy',
  interrupted: 'Bị gián đoạn',
}
export interface Job {
  job_id: string
  client_request_id: string
  state: keyof typeof states
  stage: keyof typeof stages | null
  progress: { done: number; total: number | null }
  queue_position: number | null
  error: string | null
  request: Partial<Submission>
  result: { history_id: string | null } | null
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch('/v1/' + path, {
      signal: AbortSignal.timeout(15000),
      ...(body === undefined
        ? {}
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }),
    })
  } catch {
    throw new ApiError('Không kết nối được với ViVoice. Kiểm tra máy chủ và thử lại.', 0)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data)
    throw new ApiError(
      typeof data?.detail === 'string' ? data.detail : 'Máy chủ chưa trả được dữ liệu. Hãy thử lại.',
      response.status,
    )
  return data
}
export const asset = (id: string) => '/v1/assets/' + encodeURIComponent(id)
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/[-_\s]+/g, ' ')
    .trim()
export const matches = (v: Voice, q: string) =>
  normalize([v.display_name, ...v.aliases, v.search_key, v.voice_id].join(' ')).includes(normalize(q))
export function rightsLabel(v: Voice) {
  if (!v.rights.rights_confirmed) return 'Chưa xác nhận'
  return v.rights.commercial_ok ? 'Thương mại' : 'Phi thương mại'
}
export function time(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
