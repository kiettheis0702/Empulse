import { displayScript } from '../../shared/display'
import { useEffect, useMemo, useState } from 'react'
import { Heart, Ellipsis, Download, FileSearch, RotateCcw, History, RefreshCw } from 'lucide-react'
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
} from '../../shared/api'
import { Listen } from '../../shared/Player'
import { LoadFailure } from '../../shell/PageState'
import { FieldSelect } from '../../shared/FieldSelect'
import { useFavorites } from './api/favorites'
import { go } from '../../shell/route'
import { fromHistory } from './api/compare'
import type { Summary } from './api/projects'
import { describe, type Jobs } from '../../shared/jobs'

const date = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const relative = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' })
const clock = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' })
const day = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

function timestamp(value: string, now: Date) {
  const created = new Date(value)
  if (!Number.isFinite(+created)) return null
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const elapsed = Math.floor((+now - +created) / 60000)
  let label
  if (created.toDateString() === now.toDateString() && elapsed >= 0) {
    label =
      elapsed < 60 ? relative.format(-elapsed, 'minute') : relative.format(-Math.floor(elapsed / 60), 'hour')
  } else {
    const year = created.getFullYear() === now.getFullYear() ? '' : '/' + created.getFullYear()
    const prefix =
      created.toDateString() === yesterday.toDateString() ? 'Hôm qua' : day.format(created).slice(0, 5) + year
    label = prefix + ' ' + clock.format(created)
  }
  return (
    <time dateTime={value} title={date.format(created)}>
      {label}
    </time>
  )
}

function RecordRow({
  now,
  favorites,
  comparison,
  item,
  reuse,
  voice,
}: {
  now: Date
  favorites: ReturnType<typeof useFavorites>
  comparison: { ids: string[]; toggle: (id: string) => void; busy: boolean }
  item: HistoryItem
  reuse: (text: string) => void
  voice?: Voice
}) {
  const { assets, status, voice_name, voice_id, text, created_at, duration_sec } = item
  const title =
    (voice && shortName(voice)) ||
    voice_name ||
    voice_id ||
    item.project_slug ||
    item.job_label ||
    'Chưa rõ giọng'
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
    <article className="surface row record">
      <Listen
        equalizer
        className="icon-btn"
        track={file ? { id: file, source: 'Bản tạo', title } : null}
        label={'bản tạo ' + title}
      />
      <div className="info">
        <strong title={title} className="item-title line-clamp-2">
          {title}
        </strong>
        <small className={status !== 'done' ? 'warn' : ''}>
          {statuses[status]}
          {duration_sec != null && ' · ' + time(Math.round(duration_sec))}
        </small>
        <small className="record-time">
          {timestamp(created_at, now)}
          {!!item.clipped_cue_count && (
            <span className="review-note">{item.clipped_cue_count} câu bị cắt</span>
          )}
          {!!item.needs_review_count && (
            <span className="review-note">{item.needs_review_count} câu cần nghe</span>
          )}
        </small>
      </div>
      <p className="excerpt line-clamp-3" title={displayScript(text || item.text_preview)}>
        {displayScript(item.text_preview || text) || item.job_label || 'Không có lời'}
      </p>
      <div className="options flex items-center">
        {(assets.wav || assets.mp3) && (
          <label
            className="reveal compare-check"
            data-active={comparison.ids.length > 0}
            title="Chọn để so A/B"
          >
            <input
              type="checkbox"
              aria-label={'So A/B · ' + title}
              checked={comparison.ids.includes(item.history_id)}
              disabled={
                comparison.busy || (comparison.ids.length >= 2 && !comparison.ids.includes(item.history_id))
              }
              onChange={() => comparison.toggle(item.history_id)}
            />
          </label>
        )}
        <button
          className="icon-btn"
          aria-label={'Yêu thích bản đọc · ' + title}
          title={favorite ? 'Bỏ yêu thích bản đọc' : 'Yêu thích bản đọc'}
          aria-pressed={favorite}
          disabled={favorite === undefined || favorites.toggle.isPending}
          onClick={() => favorites.toggle.mutate(item.history_id)}
        >
          <Heart aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <Popover.Root>
          <Popover.Trigger className="icon-btn" aria-label="Thêm thao tác" title="Thêm thao tác">
            <Ellipsis />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className="menu"
              collisionPadding={12}
              sideOffset={4}
              align="end"
              aria-label="Thêm thao tác"
              onCloseAutoFocus={(e) => {
                if (document.activeElement?.id === 'script') e.preventDefault()
              }}
            >
              <Popover.Close
                onClick={restore}
                disabled={loading || (!text && !item.text_preview)}
                title="Lấy lại lời"
                aria-label="Lấy lại lời"
              >
                <RotateCcw /> Lấy lại lời
              </Popover.Close>
              {assets.review_html && (
                <a
                  href={asset(assets.review_html)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Mở bản kiểm tra"
                  aria-label="Mở bản kiểm tra"
                >
                  <FileSearch /> Mở bản kiểm tra
                </a>
              )}
              {(file || assets.srt) && (
                <div className="grid" role="group" title="Tải tệp" aria-label="Tải tệp">
                  {(['wav', 'mp3', 'srt', 'mp4'] as const).map(
                    (ext) =>
                      assets[ext] && (
                        <a key={ext} download={title + '.' + ext} href={asset(assets[ext])}>
                          <Download /> Tải {ext.toUpperCase()}
                        </a>
                      ),
                  )}
                </div>
              )}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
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
    <div className="surface row job">
      <div className="w-full min-w-0">
        <strong className="item-title">{describe(job)}</strong>
        <p className="truncate" title={displayScript(job.request.text)}>
          {displayScript(job.request.text)}
        </p>
      </div>
      <button
        className="btn"
        disabled={jobs.control.isPending || job.pause_requested || (pending && !jobs.cancel.isError)}
        onClick={() => jobs.control.mutate({ id: job.job_id, action })}
      >
        {action === 'resume' ? 'Tiếp tục' : action === 'retry' ? 'Chạy lại' : 'Tạm dừng'}
      </button>
      {job.state !== 'interrupted' && (
        <button
          className="btn"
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
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(timer)
  }, [])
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
  const voiceFilter = byId.get(voice)
  const projectDefault = projects.isPending ? 'Đang tải…' : 'Tất cả dự án'
  const projectTitle = projects.data?.projects.find((p) => p.slug === project)?.title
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
        <FieldSelect
          className="flex-1"
          aria-label="Lọc lịch sử theo giọng"
          title={voiceFilter ? shortName(voiceFilter) : 'Tất cả giọng'}
          value={voice}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Tất cả giọng</option>
          {voices.map((v) => (
            <option key={v.voice_id} value={v.voice_id}>
              {shortName(v)}
            </option>
          ))}
        </FieldSelect>
        <FieldSelect
          className="flex-1"
          name="project"
          aria-label="Lọc lịch sử theo dự án"
          title={projectTitle || project || projectDefault}
          value={project}
          disabled={!projects.data?.projects.length && !project}
          onChange={(e) => setProject(e.target.value)}
        >
          <option value="">{projectDefault}</option>
          {project && !projects.data?.projects.some((p) => p.slug === project) && (
            <option value={project}>{project}</option>
          )}
          {projects.data?.projects.map(({ slug, title }) => (
            <option key={slug} value={slug}>
              {title || slug}
            </option>
          ))}
        </FieldSelect>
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
      {!jobs.offline && projects.isError && (
        <p role="alert" className="warn">
          Không tải được danh sách dự án. Hãy làm mới lịch sử.
        </p>
      )}
      {!jobs.offline && favorites.list.isError ? (
        <p className="warn" role="alert">
          Chưa tải được bản yêu thích. <button onClick={() => favorites.list.refetch()}>Thử lại</button>
        </p>
      ) : (
        favorites.toggle.isError && (
          <p className="warn" role="alert">
            Chưa lưu được lựa chọn yêu thích. Hãy thử lại.
          </p>
        )
      )}
      {!!ids.length && (
        <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
          <button
            className="btn"
            disabled={ids.length !== 2 || compare.isPending}
            onClick={() =>
              compare.mutate(ids, {
                onSuccess: (session) => go('so-ab', { session: session.session_id }),
              })
            }
          >
            {compare.isPending ? 'Đang cân độ lớn…' : 'So A/B (' + ids.length + '/2)'}
          </button>
          <button
            disabled={compare.isPending}
            onClick={() => {
              select([])
              compare.reset()
            }}
          >
            Bỏ chọn
          </button>
          {compare.error && (
            <p role="alert" className="warn">
              {compare.error.message}
            </p>
          )}
        </div>
      )}
      <div className="records overflow-y-auto flex-1 min-h-0" key={JSON.stringify([voice, project])}>
        {jobs.control.error && (
          <p role="alert" className="warn">
            {jobs.control.error.message}
          </p>
        )}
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
        ) : history.isError && jobs.offline ? (
          <LoadFailure />
        ) : history.isError ? (
          <p role="alert">
            {history.error.message} <button onClick={() => history.refetch()}>Thử lại</button>
          </p>
        ) : !items.length && !extra ? (
          <p>Chưa có bản đọc nào.</p>
        ) : null}
        {extra && (
          <RecordRow
            now={now}
            favorites={favorites}
            comparison={comparison}
            item={extra}
            reuse={reuse}
            voice={byId.get(extra.voice_id ?? '')}
          />
        )}
        {items.map((item) => (
          <RecordRow
            now={now}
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
