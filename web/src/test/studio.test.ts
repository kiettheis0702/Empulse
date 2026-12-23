import { it, expect, vi, afterEach } from 'vitest'
import { cardNames, initials, matches, normalize, rankVoices, shortName, statuses, time, type Voice } from '../shared/api'
import { resume, restoreTicket, saveTicket } from '../shared/jobs'
import { usePlayback } from '../shared/Player'
import { voices, job, request } from './fixtures/library'

afterEach(() => vi.unstubAllGlobals())
it('tìm cả tên, biệt danh và đ ở dạng tổ hợp', () => {
  expect(matches(voices[0], 'hai dang')).toBe(true)
  expect(matches(voices[0], 'biet danh 0')).toBe(true)
  expect(normalize('  HẢI-ĐĂNG'.normalize('NFD'))).toBe('hai dang')
  expect(matches(voices[1], 'hai dang')).toBe(false)
})
it('lấy đúng việc đã lưu, chỉ GET khi biết mã việc', async () => {
  const memory = new Map()
  vi.stubGlobal('sessionStorage', {
    getItem: memory.get.bind(memory),
    setItem: memory.set.bind(memory),
    removeItem: memory.delete.bind(memory),
  })
  saveTicket({ job_id: job.job_id, client_request_id: job.client_request_id })
  const fetch = vi.fn().mockResolvedValue(Response.json(job))
  vi.stubGlobal('fetch', fetch)
  expect(await resume(restoreTicket()!, [])).toEqual(job)
  expect(fetch).toHaveBeenCalledWith(
    '/v1/jobs/test-job',
    expect.not.objectContaining({ method: 'POST' }),
  )
  saveTicket(null)
  expect(restoreTicket()).toBeNull()
})
it('khớp UUID trong hàng đợi trước khi gửi lại', async () => {
  vi.stubGlobal('fetch', vi.fn())
  expect(await resume({ client_request_id: job.client_request_id, pending: request }, [job])).toBe(job)
  expect(fetch).not.toHaveBeenCalled()
})
it('khi mất hồi đáp vẫn dùng lại nguyên yêu cầu', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(job))
  vi.stubGlobal('fetch', fetch)
  await resume({ client_request_id: job.client_request_id, pending: request }, [])
  expect(fetch).toHaveBeenCalledWith(
    '/v1/jobs',
    expect.objectContaining({ body: JSON.stringify(request), method: 'POST' }),
  )
})
it('dừng mẫu trước khi chuyển bản tạo', () => {
  const pause = vi.fn()
  usePlayback.setState({
    track: { id: 'a', title: 'A', source: 'Mẫu gốc' },
    player: { pause, playPause: vi.fn() },
    playing: true,
  })
  usePlayback.getState().select({ id: 'b', title: 'B', source: 'Bản tạo' })
  expect(pause).toHaveBeenCalledOnce()
  expect(usePlayback.getState().track?.id).toBe('b')
  expect(usePlayback.getState().playing).toBe(false)
})
it('phân biệt đủ trạng thái, không tự duyệt', () => {
  expect(statuses).toEqual({
    done: 'Đã tạo',
    partial: 'Chưa đủ',
    missing_files: 'Thiếu tệp',
    unreadable: 'Không đọc được',
  })
})

const card = (voice_id: string, display_name: string, status: Voice['status'] = 'draft') =>
  ({ ...voices[0], voice_id, display_name, status }) as Voice
it('tên thẻ ngắn, đọc được, không lộ tiền tố hay mã số', () => {
  expect(shortName(card('vieneu-hai-dang', 'VieNeu · Hải Đăng / Minh Quân Pro (Nam Bắc · Sáng)'))).toBe('Hải Đăng')
  expect(shortName(card('vieneu-quang-son', 'VieNeu · Quang Sơn (Nam Trung · Mộc mạc)'))).toBe('Quang Sơn')
  const nicknamed: Voice = { ...card('a', 'Mai Phương'), aliases: ['Biệt danh 1'] }
  expect(shortName(nicknamed)).toBe('Mai Phương')
  expect(shortName(card('vbee-anh-khoi-beta', 'Vbee Beta · HN Anh Khôi 2.0 (Nam Bắc · Trầm sâu)'))).toBe('Anh Khôi 2.0')
  expect(shortName(card('ngoc-huyen-1-0', 'HN - Ngọc Huyền 1.0 (Vbee Chuẩn · 48k-fhg)'))).toBe('Ngọc Huyền 1.0')
  expect(shortName(card('binh-nam-bac', 'Thanh Bình · Nam miền Bắc (Trẻ, tự nhiên)'))).toBe('Thanh Bình')
  expect(shortName(card('auto-75012--a63a7889', '7501238654557275154-7689 (Auto-Cloned)'))).toBe('Tự clone …3a7889')
  expect(initials('Hải Đăng')).toBe('HĐ')
  expect(initials('Đức Trí'.normalize('NFC'))).toBe('ĐT')
  expect(initials('Adam')).toBe('A')
  expect(time(Math.round(2.98))).toBe('0:03')
})
it('hai giọng đang dùng trùng tên ngắn thì giữ ghi chú để phân biệt', () => {
  const names = cardNames([
    card('co-mai', 'Cô Mai (Tiếng Anh 9)'),
    card('co-mai-thu', 'Cô Mai (thử clone ngắn từ Unit 1)'),
    card('ngoc-nu-bac', 'Ngọc Huyền · Nữ miền Bắc (Kể chuyện)', 'retired'),
    card('vieneu-ngoc-huyen', 'Ngọc Huyền'),
  ])
  expect(names.get('co-mai')).toBe('Cô Mai (Tiếng Anh 9)')
  expect(names.get('co-mai-thu')).toBe('Cô Mai (thử clone ngắn từ Unit 1)')
  expect(names.get('vieneu-ngoc-huyen')).toBe('Ngọc Huyền')
})
it('xếp giọng đã duyệt, đã thử lên đầu; auto-clone và ngừng dùng xuống cuối', () => {
  const ranked = rankVoices([
    card('auto-1--abc', '123456789 (Auto-Cloned)'),
    card('old', 'Cũ', 'retired'),
    card('b', 'Bích', 'draft'),
    card('a', 'An', 'tested'),
    card('z', 'Zen', 'approved'),
  ]).map((v) => v.voice_id)
  expect(ranked).toEqual(['z', 'a', 'b', 'auto-1--abc', 'old'])
})
