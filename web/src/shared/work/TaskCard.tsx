import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { MessageSquare, RefreshCw } from 'lucide-react'
import { useApp } from '../../shell/app'
import { api } from '../api'
import { active, type Job } from './api'

const renderHint = '. Bạn có thể rời trang, việc vẫn chạy.'

function failureNote(job: Job, stage: string, transcribing: boolean) {
  if (job.state === 'interrupted') return 'Bị ngắt'
  if (job.reason) return job.reason
  if (transcribing) return 'Không chép được lời. Mở Chi tiết lỗi để xem nguyên nhân.'
  if (job.kind === 'fetch')
    return 'Video có thể ở chế độ riêng tư hoặc đã bị xóa. Thử link khác hoặc chọn tệp trên máy.'
  return stage ? 'Dừng ở bước «' + stage + '».' : 'Không thực hiện được việc này.'
}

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
  // Older saved render jobs included the running hint in the stage name.
  const render = job.kind === 'edit-render'
  const stage = render ? (job.stage || '').replace(renderHint, '') : job.stage
  const transcribing = job.kind === 'edit-captions' || stage?.startsWith('Đang chép lời')
  const title = job.kind === 'edit-captions' ? 'Tạo phụ đề' : job.title
  const percent =
    job.progress != null && (transcribing || job.kind === 'compare')
      ? ' · ' + Math.round(job.progress) + '%'
      : ''
  if (active(job)) {
    const hint = render && job.state === 'running' ? renderHint : ''
    return (
      <Progress
        title={title}
        note={
          issue ||
          job.reason ||
          bytes ||
          (stage ? stage + percent + hint : job.state === 'queued' ? 'Đang xếp hàng' : '')
        }
        progress={job.progress}
        onStop={() => void act('cancel')}
      />
    )
  }
  if (job.state !== 'failed' && job.state !== 'interrupted') return null
  const failedTitle =
    job.kind === 'fetch' && job.state === 'failed'
      ? 'Không tải được video từ link này'
      : title?.replace(/^Đang (.)/, (_, first: string) => first.toUpperCase())
  return (
    <div className="task" role="alert" data-failed="true">
      <span>
        <strong>{failedTitle}</strong>
        <br />
        <span className="meta">{issue || failureNote(job, stage, transcribing)}</span>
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
