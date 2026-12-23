import { useEffect, type ReactNode } from 'react'
import { Film, FolderOpen, RefreshCw } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, normalize } from '../../shared/api'
import { active, clock, TaskCard, useJobs, type Source } from '../../shared/work'

type Choice = { pending: boolean; folder: string | null }
type Index = {
  folder: string | null
  indexed_at: number | null
  items: Source[]
}
const owner = 'shelf:clips'

function indexedAt(seconds: number) {
  const date = new Date(seconds * 1000)
  return date.toDateString() === new Date().toDateString()
    ? 'đọc lúc ' + date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    : 'đọc ngày ' + String(date.getDate()).padStart(2, '0') + '/' + String(date.getMonth() + 1).padStart(2, '0')
}

async function choose() {
  let choice = await api<Choice>('shelf/folder', {})
  while (choice.pending) {
    await new Promise((resolve) => setTimeout(resolve, 500))
    choice = await api<Choice>('shelf/folder')
  }
  return choice.folder
}

export function Clips({ search, empty }: { search: string; empty: ReactNode }) {
  const client = useQueryClient()
  const jobs = useJobs(owner)
  const job = jobs.data?.[0]
  const q = useQuery({
    queryKey: ['shelf', 'clips'],
    queryFn: () => api<Index>('shelf/clips'),
  })
  const read = useMutation({
    mutationFn: async (path?: string) => {
      const folder = path ?? (await choose())
      if (folder) await api('shelf/clips', { folder })
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['work', 'jobs', owner] }),
  })
  useEffect(() => {
    if (job?.state === 'done') void client.invalidateQueries({ queryKey: ['shelf'] })
  }, [client, job?.state, job?.id])
  const busy = read.isPending || (!!job && active(job))
  const items = q.data?.items ?? []
  const matches = items.filter((x) => normalize(x.name).includes(search))
  const folder = q.data?.folder
  const time = q.data?.indexed_at
  const issue = q.error || jobs.error || read.error
  const skipped = Number(job?.result?.skipped)
  const folders = Number(job?.result?.unreadable_folders)
  return (
    <>
      {job && <TaskCard job={job} />}
      {issue && (
        <p className="warn" role="alert">
          {issue.message}
        </p>
      )}
      {skipped > 0 && (
        <p className="warn" role="status">
          Đã bỏ qua {skipped} tệp không đọc được.
        </p>
      )}
      {folders > 0 && (
        <p className="warn" role="status">
          Không đọc được {folders} thư mục.
        </p>
      )}
      {q.isPending ? (
        <p className="meta" role="status">
          Đang đọc clip…
        </p>
      ) : !folder ? (
        <div className="library-empty">
          <Film />
          <h2>Chưa có clip nào</h2>
          <p className="meta">
            Chọn thư mục chứa ảnh và clip bạn hay dùng. Studio đọc một lần để AI tìm đúng clip khi dựng. Tệp
            gốc giữ nguyên chỗ cũ.
          </p>
          <button className="btn-primary" disabled={busy} onClick={() => read.mutate(undefined)}>
            <FolderOpen />
            Chọn thư mục
          </button>
        </div>
      ) : (
        <>
          <div className="under flex-wrap" style={{ margin: '0 0 16px' }}>
            <span className="meta wrap-anywhere">
              {items.length} clip trong {folder}
              {time != null && ' · ' + indexedAt(time)}
            </span>
            <button className="btn quiet" disabled={busy} onClick={() => read.mutate(folder)}>
              <RefreshCw />
              Đọc lại
            </button>
            <button className="btn quiet" disabled={busy} onClick={() => read.mutate(undefined)}>
              <FolderOpen />
              Đổi thư mục
            </button>
          </div>
          {!matches.length && !!search && empty}
          <div className="tiles">
            {matches.map((x) => (
              <article key={x.ref} className="tile">
                <div className="still">{x.poster && <img loading="lazy" src={x.poster} alt="" />}</div>
                <h3 className="wrap-anywhere">{x.name.replace(/\.[^.]+$/, '')}</h3>
                <p>
                  {x.kind === 'image' ? 'Ảnh' : x.duration != null ? clock(Math.round(x.duration)) : null}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  )
}
