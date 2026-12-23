import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleCheck, MessageSquare, RefreshCw } from 'lucide-react'
import { go } from '../../shell/route'
import { api } from '../../shared/api'
import type { Render } from './BuildStatus'

type Library = {
  items: { key: string; versions: { id: string }[] }[]
  refreshing: boolean
  error?: string
}

function Finished({ job, scenes }: { job: Render; scenes: string[] }) {
  // The shell already polls this query while the server scans the library.
  const client = useQueryClient()
  const library = useQuery({
    queryKey: ['videos-library'],
    queryFn: () => api<Library>('videos-library'),
    enabled: false,
  })
  const [opening, open] = useState(false)
  const [pending, wait] = useState(false)
  const [issue, error] = useState('')
  const artifact = job.artifact
  async function refresh() {
    wait(true)
    error('')
    try {
      const listing = await api<Library>('videos-library/refresh', {})
      client.setQueryData(['videos-library'], listing)
      open(true)
    } catch (e) {
      error((e as Error).message)
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    const data = library.data
    if (!opening || !artifact || library.isFetching || (data?.refreshing && !library.error)) return
    open(false)
    for (const video of data?.items ?? []) {
      const version = video.versions.find((v) => v.id === (artifact.library_id ?? artifact.id))
      if (version) {
        go('video', { key: video.key, ban: version.id })
        return
      }
    }
    error(data?.error || library.error?.message || 'Không tìm thấy bản vừa dựng trong Kho video.')
  }, [opening, artifact, library.data, library.error, library.isFetching])
  const scene = job.scenes?.length === 1 ? scenes.indexOf(job.scenes[0]) + 1 : 0
  const time = job.finished_at
    ? new Date(job.finished_at * 1000).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : ''
  const text =
    'Đã dựng xong' +
    (job.preview || job.scenes?.length ? ' bản thử' : '') +
    (scene ? ' cảnh ' + scene : '') +
    (time ? ' lúc ' + time : '') +
    '.'
  return (
    <div className="work-note" role="status" style={{ marginBottom: 12 }}>
      <CircleCheck aria-hidden />
      {issue || text}
      {artifact && (
        <button className="btn quiet" disabled={pending || opening} onClick={refresh}>
          Xem trong Kho video
        </button>
      )}
    </div>
  )
}

type Props = {
  job: Render
  scenes: string[]
  ask: (text: string) => void
  retry: () => void
  disabled: boolean
}

export function BuildResult({ job, scenes, ask, retry, disabled }: Props) {
  if (job.state === 'done') return <Finished job={job} scenes={scenes} />
  if (job.state !== 'failed' && job.state !== 'interrupted') return null
  const log = job.log
  const reason = job.state === 'interrupted' ? 'Bị ngắt' : job.reason
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="task" role="alert" data-failed="true">
        <span>
          <strong>Dựng chưa xong</strong>
          <br />
          <span className="meta">{reason}</span>
        </span>
        <div className="actions">
          <button className="btn quiet" onClick={retry} disabled={disabled}>
            <RefreshCw />
            Thử lại
          </button>
          <button className="btn quiet" onClick={() => ask(log ? reason + '\n' + log : reason)}>
            <MessageSquare />
            Nhờ AI xử lý
          </button>
        </div>
        {log && (
          <details>
            <summary>Chi tiết lỗi</summary>
            <pre>{log}</pre>
          </details>
        )}
      </div>
    </div>
  )
}
