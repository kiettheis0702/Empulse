import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { MessageSquare, RefreshCw } from 'lucide-react'
import { useApp } from '../../shell/app'
import { api } from '../api'
import { active, type Job } from './api'

export function Progress({
  title,
  note,
  progress,
  onStop,
}: {
  title: string
  note: string
  progress: number | null
  onStop: () => void
}) {
  return (
    <div className="task" role="status">
      <span>
        <strong>{title}</strong>
        <br />
        <span className="meta">{note}</span>
      </span>
      <button type="button" className="btn quiet" onClick={onStop}>
        Dừng
      </button>
      <progress max="100" value={progress ?? undefined} aria-label={title} />
    </div>
  )
}

export function TaskCard({ job, onChange }: { job: Job; onChange?: (job: Job) => void }) {
  const client = useQueryClient()
  const { startChat } = useApp()
  const [issue, setIssue] = useState('')
  const [busy, setBusy] = useState(false)
  async function act(action: 'cancel' | 'retry' | 'chat') {
    if (busy) return
    setBusy(true)
    setIssue('')
    try {
      if (action === 'chat')
        await startChat({
          title: job.title,
          slug: job.owner.startsWith('create:') ? job.owner.slice(7) : undefined,
          text: job.log,
        })
      else {
        const next = await api<Job>('work/jobs/' + job.id + '/' + action, {})
        onChange?.(next)
        await client.invalidateQueries({
          queryKey: ['work', 'jobs', job.owner],
        })
      }
    } catch (err) {
      setIssue((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const bytes =
    job.kind === 'fetch' && job.total > 0
      ? Math.round(job.step / 1048576) + ' trên ' + Math.round(job.total / 1048576) + ' MB'
      : ''
  const transcribing = job.kind === 'edit-captions' || job.stage?.startsWith('Đang chép lời')
  const title = job.kind === 'edit-captions' ? 'Tạo phụ đề' : job.title
  const percent =
    job.progress != null && (transcribing || job.kind === 'compare')
      ? ' · ' + Math.round(job.progress) + '%'
      : ''
  if (active(job))
    return (
      <Progress
        title={title}
        note={
          issue ||
          job.reason ||
          bytes ||
          (job.stage ? job.stage + percent : job.state === 'queued' ? 'Đang xếp hàng' : '')
        }
        progress={job.progress}
        onStop={() => void act('cancel')}
      />
    )
  if (job.state !== 'failed' && job.state !== 'interrupted') return null
  const failed = job.kind === 'fetch' && job.state === 'failed'
  const stopped =
    job.state === 'interrupted'
      ? 'Bị ngắt'
      : transcribing
        ? 'Không chép được lời. Mở Chi tiết lỗi để xem nguyên nhân.'
        : job.stage
          ? 'Dừng ở bước: ' + job.stage
          : failed
            ? 'Video có thể ở chế độ riêng tư hoặc đã bị xóa. Thử link khác hoặc chọn tệp trên máy.'
            : job.reason || 'Không thực hiện được việc này.'
  return (
    <div className="task" role="alert" data-failed="true">
      <span>
        <strong>{failed ? 'Không tải được video từ link này' : title}</strong>
        <br />
        <span className="meta">{issue || stopped}</span>
      </span>
      <div className="actions">
        <button type="button" className="btn quiet" disabled={busy} onClick={() => void act('retry')}>
          <RefreshCw />
          Thử lại
        </button>
        <button type="button" className="btn quiet" disabled={busy} onClick={() => void act('chat')}>
          <MessageSquare />
          Nhờ AI xử lý
        </button>
      </div>
      <details>
        <summary>Chi tiết lỗi</summary>
        <pre>{job.log}</pre>
      </details>
    </div>
  )
}
