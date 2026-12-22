import type { Job } from './events'

const labels: Record<Job['state'], string> = {
  queued: 'Đang xếp hàng',
  running: 'Đang dựng',
  approval: 'Chờ bạn duyệt chi phí',
  done: 'Đã dựng xong',
  failed: 'Dựng thất bại',
  interrupted: 'Bị ngắt',
  cancelled: 'Đã hủy',
}
const stages = ['Tạo giọng đọc', 'Canh thời gian', 'Chuẩn bị ảnh và video', 'Chuẩn bị cảnh', 'Dựng hình', 'Ghép âm thanh']
export function JobCard({ job }: { job: Job }) {
  const stage = stages[job.step - 1]
  return (
    <div className="chat-job">
      <p>
        <strong>{labels[job.state] ?? 'Tác vụ video'}</strong>{' '}
        <span className="meta">
          {job.slug} · {job.preview ? 'bản nháp' : 'bản đẹp'}
        </span>
      </p>
      {job.state === 'running' && (
        <>
          <progress value={job.step} max={job.total} aria-label="Tiến độ dựng video" />
          <p className="meta">
            {job.step ? 'Bước ' + job.step + '/' + job.total + (stage ? ' · ' + stage : '') : 'Đang chuẩn bị…'}
          </p>
        </>
      )}
      {job.reason && <p className={job.state === 'failed' ? 'warn' : 'meta'}>{job.reason}</p>}
    </div>
  )
}
