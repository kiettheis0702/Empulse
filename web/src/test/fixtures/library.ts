import type { Voice, HistoryItem, Job, Submission } from '../../shared/api'
export const voices: Voice[] = Array.from({ length: 55 }, (_, i) => ({
  voice_id: 'test-voice-' + i,
  display_name:
    [
      'Hải Đăng',
      'Mai Phương',
      'Thanh Hà',
      'Hoàng Minh',
      'Quốc Bảo',
      'Ngọc Huyền',
      'Nguyễn Thị Ánh Tuyết Phương Nam – Bản phòng thu',
      'Thảo Vy',
      'Hồng Nhung',
    ][i] ?? 'Giọng thử ' + i,
  aliases: ['Biệt danh ' + i],
  accent: ['Bắc', 'Trung', 'Nam'][i % 3],
  gender: '',
  status: i === 54 ? 'retired' : i % 3 === 1 ? 'approved' : i % 3 === 2 ? 'draft' : 'tested',
  engine_default: 'vieneu',
  rights: { commercial_ok: i % 3 === 1, rights_confirmed: i % 3 !== 0, license_warning: null },
  search_key: '',
  samples: [{ asset_id: 'prompt' + i, kind: 'prompt', label: 'Mẫu', duration_sec: 16 }],
}))
export const records: HistoryItem[] = voices.slice(0, 12).map((v, i) => ({
  history_id: 'take-' + i,
  created_at: '2026-12-20T10:21:00Z',
  voice_name: v.display_name,
  voice_id: v.voice_id,
  text: [
    'Một ngày mới bắt đầu từ những âm thanh quen thuộc.',
    'Hôm nay chúng ta cùng tìm hiểu chuyển động của Trái Đất.',
    'Tiếng sóng vỗ nhẹ trên bờ cát lúc bình minh.',
    'Bạn có biết ánh sáng mất bao lâu để đi từ Mặt Trời tới Trái Đất?',
  ][i % 4],
  text_preview: '',
  status: i === 2 ? 'partial' : i === 3 ? 'missing_files' : i === 5 ? 'unreadable' : 'done',
  duration_sec: 16,
  needs_review_count: i === 2 ? 1 : null,
  clipped_cue_count: null,
  project_slug: null,
  job_label: '',
  assets: {
    wav: i === 3 || i === 5 ? null : 'take' + i,
    mp3: null,
    mp4: null,
    srt: null,
    review_html: i % 2 === 0 ? 'review' + i : null,
  },
}))
export const request: Submission = {
  client_request_id: 'persisted-id',
  kind: 'speak',
  text: 'Lời thử',
  voice: voices[0].voice_id,
  overrides: { engine: 'vieneu' },
}
export const job: Job = {
  job_id: 'test-job',
  client_request_id: request.client_request_id,
  state: 'running',
  stage: 'generating',
  progress: { done: 2, total: 9 },
  queue_position: null,
  error: null,
  result: null,
  request,
}
export function wav() {
  const rate = 8000,
    bytes = 16 * rate * 2
  const data = Buffer.alloc(44 + bytes)
  data.write('RIFF')
  data.writeUInt32LE(bytes + 36, 4)
  data.write('WAVEfmt ', 8)
  data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20)
  data.writeUInt16LE(1, 22)
  data.writeUInt32LE(rate, 24)
  data.writeUInt32LE(rate * 2, 28)
  data.writeUInt16LE(2, 32)
  data.writeUInt16LE(16, 34)
  data.write('data', 36)
  data.writeUInt32LE(bytes, 40)
  for (let i = 0; i < bytes / 2; i++)
    data.writeInt16LE(
      Math.floor(3000 * Math.sin(i * 0.28) * Math.sin(i * 0.00082) * Math.sin(0.00037 * i)),
      44 + i * 2,
    )
  return data
}
