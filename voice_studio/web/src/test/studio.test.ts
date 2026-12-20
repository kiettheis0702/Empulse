import { it, expect, vi, afterEach } from 'vitest'
import { matches, statuses, normalize } from '../api'
import { resume, restoreTicket, saveTicket } from '../jobs'
import { usePlayback } from '../Player'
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
