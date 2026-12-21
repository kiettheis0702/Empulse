import { useMemo, useState } from 'react'
import { Heart, Download, FileSearch, RotateCcw, History, RefreshCw } from 'lucide-react'
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import * as Popover from '@radix-ui/react-popover'
import {
  api,
  asset,
  shortName,
  statuses,
  time,
  type HistoryItem,
  type HistoryPage,
  type Voice,
  type Job,
} from './api'
import { Listen } from './Player'
import { useFavorites } from './api/favorites'
import { go } from './app'
import { fromHistory } from './api/compare'
import type { Summary } from './api/projects'
import { describe, type Jobs } from './jobs'

const date = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
function RecordRow({
  favorites,
  comparison,
  item,
  reuse,
  voice,
}: {
  favorites: ReturnType<typeof useFavorites>
  comparison: { ids: string[]; toggle: (id: string) => void; busy: boolean }
  item: HistoryItem
  reuse: (text: string) => void
  voice?: Voice
}) {
  const { assets, status, voice_name, voice_id, text, created_at, duration_sec } = item
  const title =
    (voice && shortName(voice)) || voice_name || voice_id || item.project_slug || item.job_label || 'Chưa rõ giọng'
  const favorite = favorites.list.data?.history_ids.includes(item.history_id)
  const file = assets.mp3 || assets.wav || assets.mp4
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function restore() {
    if (text) return reuse(text)
    setLoading(true)
    try {
      const full = await api<HistoryItem>('history/' + encodeURIComponent(item.history_id))
      if (full.text) reuse(full.text)
      else setError('Bản này không lưu toàn văn.')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <article className="record">
      <Listen track={file ? { id: file, source: 'Bản tạo', title } : null} label={'bản tạo ' + title} />
      <div className="info">
        <strong title={title} className="line-clamp-2">
          {title}
        </strong>
        <small className={status !== 'done' ? 'warn' : ''}>
          {statuses[status]}
          {duration_sec != null && ' · ' + time(Math.round(duration_sec))}
        </small>
        <small>{Number.isFinite(Date.parse(created_at)) && date.format(new Date(created_at))}</small>
        {!!item.clipped_cue_count && <small className="warn">{item.clipped_cue_count} câu bị cắt</small>}
        {!!item.needs_review_count && (
          <small className="warn">{item.needs_review_count} câu cần nghe</small>
        )}
      </div>
      <div className="excerpt">
        <p className="line-clamp-3" title={text || item.text_preview}>
          {item.text_preview || text || item.job_label || 'Không có lời'}
        </p>
      </div>
      <div className="options flex items-center">
        <button
          aria-label={'Yêu thích bản đọc · ' + title}
          title={favorite ? 'Bỏ yêu thích bản đọc' : 'Yêu thích bản đọc'}
          aria-pressed={favorite}
          disabled={favorite === undefined || favorites.toggle.isPending}
          onClick={() => favorites.toggle.mutate(item.history_id)}
        >
          <Heart aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
        </button>
        {(assets.wav || assets.mp3) && (
          <label className="flex size-8 cursor-pointer items-center justify-center" title="Chọn để so A/B">
            <input type="checkbox" aria-label={'So A/B · ' + title}
              checked={comparison.ids.includes(item.history_id)}
              disabled={comparison.busy || (comparison.ids.length >= 2 && !comparison.ids.includes(item.history_id))}
              onChange={() => comparison.toggle(item.history_id)} />
          </label>
        )}
        <button
          onClick={restore}
          disabled={loading || (!text && !item.text_preview)}
          title="Lấy lại lời"
          aria-label="Lấy lại lời"
        >
          <RotateCcw />
        </button>
        {assets.review_html && (
          <a
            href={asset(assets.review_html)}
            target="_blank"
            rel="noopener noreferrer"
            title="Mở bản kiểm tra"
            aria-label="Mở bản kiểm tra"
          >
            <FileSearch />
          </a>
        )}
        {(file || assets.srt) && (
          <Popover.Root>
            <Popover.Trigger title="Tải tệp" aria-label="Tải tệp">
              <Download />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                className="panel downloads"
                collisionPadding={12}
                align="end"
                aria-label="Tải tệp"
              >
                {(['wav', 'mp3', 'srt', 'mp4'] as const).map(
                  (ext) =>
                    assets[ext] && (
                      <a key={ext} download={title + '.' + ext} href={asset(assets[ext])}>
                        Tải {ext.toUpperCase()}
                      </a>
                    ),
                )}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        )}
      </div>
      {error && (
        <small className="col-span-full warn" role="alert">
          {error}
        </small>
      )}
    </article>
  )
}

export function JobRow({ job, jobs }: { job: Job; jobs: Jobs }) {
  const action = job.state === 'paused' ? 'resume' : job.state === 'interrupted' ? 'retry' : 'pause'
  const pending = jobs.cancel.variables === job.job_id
  return (
    <div className="job flex flex-wrap gap-2 items-center">
      <div className="w-full min-w-0">
        <strong>{describe(job)}</strong>
        <p className="truncate">{job.request.text}</p>
      </div>
      <button
        className="tool"
        disabled={jobs.control.isPending || job.pause_requested || (pending && !jobs.cancel.isError)}
        onClick={() => jobs.control.mutate({ id: job.job_id, action })}
      >
        {action === 'resume' ? 'Tiếp tục' : action === 'retry' ? 'Chạy lại' : 'Tạm dừng'}
      </button>
      {job.state !== 'interrupted' && (
        <button
          className="tool"
          title="Hủy sau khi xử lý xong câu hiện tại"
          disabled={jobs.cancel.isPending || (pending && jobs.cancel.isSuccess)}
          onClick={() => jobs.cancel.mutate(job.job_id)}
        >
          {pending && !jobs.cancel.isError ? 'Đang hủy…' : 'Hủy'}
        </button>
      )}
    </div>
  )
}

export function HistoryTable({
  voices,
  jobs,
  reuse,
}: {
  voices: Voice[]
  jobs: Jobs
  reuse: (text: string) => void
}) {
  const [voice, filter] = useState('')
  const [project, setProject] = useState('')
  const projects = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      // A stub or older server can answer without a list: show the inline error, never crash the page.
      // Same cache key and shape as the Projects page.
      const data = await api<{ projects: Summary[] }>('projects')
      if (!Array.isArray(data?.projects)) throw new Error('Không tải được danh sách dự án.')
      return data
    },
  })
  const [ids, select] = useState<string[]>([])
  const favorites = useFavorites()
  const compare = useMutation({ mutationFn: fromHistory })
  const comparison = {
    ids,
    busy: compare.isPending,
    toggle(id: string) {
      compare.reset()
      select(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
    },
  }
  const byId = useMemo(() => new Map(voices.map((v) => [v.voice_id, v])), [voices])
  const history = useInfiniteQuery({
    queryKey: ['history', { voice, project }],
    initialPageParam: '',
    queryFn: ({ pageParam }) =>
      api<HistoryPage>(
        'history?' + new URLSearchParams({ voice_id: voice, project, cursor: pageParam, limit: '50' }),
      ),
    getNextPageParam: (p) => p.next_cursor,
  })
  const items = history.data?.pages.flatMap((p) => p.items) ?? []
  const latest = jobs.last?.result?.history_id
  const result = jobs.result
  const extra =
    result.data &&
    !items.some((i) => i.history_id === latest) &&
    (!voice || result.data.voice_id === voice) &&
    (!project || result.data.project_slug === project)
      ? result.data
      : null
  return (
    <>
      <header className="flex items-center gap-2">
        <h2 className="flex shrink-0 items-center gap-2">
          <History />
          Lịch sử
        </h2>
        <select
          className="flex-1"
          aria-label="Lọc lịch sử theo giọng"
          value={voice}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Tất cả giọng</option>
          {voices.map((v) => (
            <option key={v.voice_id} value={v.voice_id}>
              {shortName(v)}
            </option>
          ))}
        </select>
        <select
          className="flex-1"
          name="project"
          aria-label="Lọc lịch sử theo dự án"
          value={project}
          disabled={!projects.data?.projects.length && !project}
          onChange={(e) => setProject(e.target.value)}
        >
          <option value="">{projects.isPending ? 'Đang tải…' : 'Tất cả dự án'}</option>
          {project && !projects.data?.projects.some((p) => p.slug === project) && (
            <option value={project}>{project}</option>
          )}
          {projects.data?.projects.map(({ slug, title }) => (
            <option key={slug} value={slug}>
              {title || slug}
            </option>
          ))}
        </select>
        <button
          title="Làm mới lịch sử"
          aria-label="Làm mới lịch sử"
          disabled={history.isFetching}
          onClick={() => {
            history.refetch()
            projects.refetch()
          }}
        >
          <RefreshCw />
        </button>
      </header>
      {projects.isError && (
        <p role="alert" className="warn">Không tải được danh sách dự án. Hãy làm mới lịch sử.</p>
      )}
      {favorites.list.isError ? (
        <p className="warn" role="alert">
          Chưa tải được bản yêu thích. <button onClick={() => favorites.list.refetch()}>Thử lại</button>
        </p>
      ) : favorites.toggle.isError && (
        <p className="warn" role="alert">Chưa lưu được lựa chọn yêu thích. Hãy thử lại.</p>
      )}
      {!!ids.length && (
        <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
          <button
            className="primary"
            disabled={ids.length !== 2 || compare.isPending}
            onClick={() => compare.mutate(ids, {
              onSuccess: (session) => go('so-ab', { session: session.session_id }),
            })}
          >
            {compare.isPending ? 'Đang cân độ lớn…' : 'So A/B (' + ids.length + '/2)'}
          </button>
          <button disabled={compare.isPending} onClick={() => { select([]); compare.reset() }}>Bỏ chọn</button>
          {compare.error && <p role="alert" className="warn">{compare.error.message}</p>}
        </div>
      )}
      <div className="records overflow-y-auto flex-1 min-h-0" key={JSON.stringify([voice, project])}>
        {jobs.control.error && <p role="alert" className="warn">{jobs.control.error.message}</p>}
        {jobs.cancel.error && (
          <p role="alert" className="warn">
            {jobs.cancel.error.message}
          </p>
        )}
        {jobs.current && <JobRow job={jobs.current} jobs={jobs} />}
        {jobs.others.map((job) => (
          <JobRow key={job.job_id} job={job} jobs={jobs} />
        ))}
        {history.isPending ? (
          <p role="status">Đang tải lịch sử…</p>
        ) : history.isError ? (
          <p role="alert">
            {history.error.message} <button onClick={() => history.refetch()}>Thử lại</button>
          </p>
        ) : !items.length && !extra ? (
          <p>Chưa có bản đọc nào.</p>
        ) : null}
        {extra && <RecordRow favorites={favorites} comparison={comparison} item={extra} reuse={reuse} voice={byId.get(extra.voice_id ?? '')} />}
        {items.map((item) => (
          <RecordRow
            favorites={favorites}
            comparison={comparison}
            key={item.history_id}
            item={item}
            reuse={reuse}
            voice={byId.get(item.voice_id ?? '')}
          />
        ))}
        {history.hasNextPage && (
          <button
            className="tool w-full"
            disabled={history.isFetching}
            onClick={() => history.fetchNextPage()}
          >
            {history.isFetchingNextPage ? 'Đang tải…' : 'Xem thêm'}
          </button>
        )}
      </div>
    </>
  )
}
