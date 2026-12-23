import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MessageSquare, Plus, Scissors, Search, Sparkles } from 'lucide-react'
import { useApp } from '../../shell/app'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { api } from '../../shared/api'
import { useShortsDocument } from './useShortsDocument'
import { active, clock, secs, useJobs, SourcePicker, TaskCard, WorkBar, type Job } from '../../shared/work'
import Settings from './ShortsSettings'
import Cutter from './ShortsCutter'
import { type Session } from './ShortsModel'
import './Shorts.css'

const back = () => go('bien-tap', { loai: 'shorts' })
export default function Shorts() {
  const id = useRoute().params.get('shorts')!
  return <Workspace key={id} id={id} />
}
function Workspace({ id }: { id: string }) {
  const path = 'edit/shorts/' + encodeURIComponent(id)
  const jobs = useJobs('shorts:' + id)
  const job = jobs.data?.[0]
  const loading = job?.kind === 'shorts-ingest' && job.state !== 'done'
  const session = useQuery({
    queryKey: [path],
    queryFn: () => api<Session>(path),
    enabled: !!jobs.data && !loading,
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
  })
  const [jobError, setJobError] = useState('')
  const refresh = () => {
    void jobs.refetch()
  }
  useEffect(() => {
    if (job?.kind === 'shorts-export') {
      void session.refetch()
      if (!active(job)) void api('videos-library/refresh', {}).catch(() => {})
    }
  }, [job?.state, job?.step, job?.id])
  const bench = useRef('')
  const exporting = useRef('')
  const [finished, finish] = useState<Job>()
  function track(next: Job) {
    if (next.kind === 'shorts-bench') bench.current = next.id
    if (next.kind === 'shorts-export') {
      exporting.current = next.id
      finish(undefined)
    }
  }
  useEffect(() => {
    if (job?.kind !== 'shorts-export') return
    if (active(job) && jobs.isFetchedAfterMount) track(job)
    else if (job.state === 'done' && job.id === exporting.current) {
      exporting.current = ''
      finish(job)
    }
  }, [job, jobs.isFetchedAfterMount])
  useEffect(() => {
    if (job?.kind === 'shorts-bench' && job.state === 'done' && job.id === bench.current && job.result?.id) {
      bench.current = ''
      go('bien-tap', { ban: String(job.result.id) })
    }
  }, [job])
  const task = job && job.state !== 'done' && (
    <div className="running">
      {jobError && <p role="alert">{jobError}</p>}
      {job.state === 'cancelled' ? (
        <button
          className="btn quiet"
          onClick={() =>
            void api<Job>('work/jobs/' + job.id + '/retry', {})
              .then((next) => {
                setJobError('')
                track(next)
                refresh()
              })
              .catch((e) => setJobError(e.message))
          }
        >
          Thử lại
        </button>
      ) : (
        <TaskCard job={job} onChange={track} />
      )}
    </div>
  )
  if (!session.data)
    return (
      <main className="work" aria-label="Cắt Shorts">
        <WorkBar back="Về Biên tập" title="Cắt Shorts" onBack={back} />
        {task}
        {(jobs.error || session.error) && (
          <p role="alert" className="work-note">
            {(jobs.error || session.error)?.message}
          </p>
        )}
      </main>
    )
  return (
    <Editor
      key={id}
      data={session.data}
      path={path}
      task={
        <>
          {task}
          {finished && <ExportNote job={finished} />}
        </>
      }
      busy={!!job && active(job)}
      onJob={(job) => {
        track(job)
        refresh()
      }}
    />
  )
}

function Editor({
  data,
  path,
  task,
  busy,
  onJob,
}: {
  data: Session
  path: string
  task: React.ReactNode
  busy: boolean
  onJob: (job: Job) => void
}) {
  const { params } = useRoute()
  const { startChat } = useApp()
  const [issue, error] = useState('')
  const [waiting, wait] = useState('')
  const [topic, setTopic] = useState('')
  const preview = useRef<HTMLCanvasElement>(null)
  const { doc, saved, edit, conflict, accept, run } = useShortsDocument(path, data)
  const previous = useRef<string>()
  const selectedId = params.get('doan') ?? previous.current
  const current = doc.clips.find((c) => c.id === selectedId) ?? doc.clips[0]
  useEffect(() => {
    previous.current = current?.id
  }, [current?.id])
  const selected = doc.clips.filter((c) => c.selected).map((c) => c.id)
  function select(id: string) {
    const next = new URLSearchParams(params)
    next.set('doan', id)
    replaceRoute('bien-tap', next)
  }
  async function action(route: string, body: object) {
    if (waiting) return
    wait(route)
    error('')
    try {
      const result = await run(route, body)
      if (!result) return
      if ('owner' in result) {
        onJob(result)
        return
      }
      if (route === 'add') select(result.clips[result.clips.length - 1].id)
      else if (route === 'search' && result.clips.length) select(result.clips[0].id)
    } catch (e) {
      error((e as Error).message)
    } finally {
      wait('')
    }
  }
  const locked = busy || !!waiting || doc.missing
  const manualStart = Math.min(current?.end ?? 0, Math.max(0, doc.duration - 1))
  const add = () => action('add', { start: manualStart, end: Math.min(doc.duration, manualStart + 30) })
  const noSpeech = doc.sentences.length === 0
  return (
    <main className="work" aria-label="Cắt Shorts">
      <WorkBar back="Về Biên tập" title={doc.title} onBack={back}>
        <span className="meta saved">
          {clock(doc.duration)} · {doc.clips.length} đoạn
        </span>
        <button
          className="btn quiet"
          title="Nhờ AI"
          aria-label="Nhờ AI"
          onClick={() =>
            void startChat({
              title: doc.title,
              text:
                'Giúp tôi chỉnh các đoạn Shorts trong work/shorts/' +
                params.get('shorts') +
                '/session.json. ' +
                (current?.title ?? ''),
            }).catch((e) => error(e.message))
          }
        >
          <MessageSquare />
          <span className="btn-text">Nhờ AI</span>
        </button>
        <button
          className="btn-primary"
          disabled={locked || !selected.length}
          onClick={() => action('export', { ids: selected })}
        >
          {selected.length ? 'Xuất ' + selected.length + ' đoạn' : 'Xuất đoạn đã chọn'}
        </button>
      </WorkBar>
      {task}
      {issue && (
        <p className="work-note" role="alert">
          {issue}
        </p>
      )}
      {saved.status === 'error' && (
        <p className="work-note" role="alert">
          Chưa lưu được
          <button className="btn quiet" onClick={saved.retry}>
            Thử lại
          </button>
        </p>
      )}
      {conflict && (
        <div className="work-note" role="status">
          <Sparkles aria-hidden />
          AI vừa sửa phiên này trong Trò chuyện.
          <button
            className="btn quiet"
            disabled={saved.status === 'saving'}
            onClick={() => void accept().catch((e) => error(e.message))}
          >
            Xem bản mới
          </button>
        </div>
      )}
      {doc.missing && (
        <div className="work-note">
          Không còn tệp gốc
          <SourcePicker value={null} onChange={(s) => s && action('replace', { source: s.ref })} />
        </div>
      )}
      <div
        className="shorts"
        onBlur={() => {
          if (!conflict) void saved.onBlur()
        }}
      >
        <section className="side" aria-label="Các đoạn gợi ý">
          <div className="side-head">
            <label className="search">
              <Search />
              <input
                type="search"
                aria-label="Tìm đoạn khác"
                placeholder="Tìm đoạn nói về…"
                disabled={noSpeech}
                value={topic}
                maxLength={500}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void action('search', { topic })
                }}
              />
            </label>
          </div>
          <div className="side-body">
            {doc.clips.map((c) => (
              <div key={c.id} className="part" aria-current={current === c ? 'true' : undefined}>
                <input
                  className="form-check"
                  type="checkbox"
                  checked={c.selected}
                  aria-label={'Chọn xuất: ' + c.title}
                  onChange={(e) => edit(c, { selected: e.target.checked })}
                />
                <button onClick={() => select(c.id)}>
                  <strong>{c.title}</strong>
                  {c.quote && <p>{c.quote}</p>}
                  <span className="meta">
                    {clock(c.start)}–{clock(c.end)} · {secs(c.end - c.start)}
                    {c.status === 'ready' ? ' · Đã xuất' : ''}
                  </span>
                </button>
                {c.status === 'failed' && (
                  <button
                    className="btn quiet warn"
                    style={{ gridColumn: 2 }}
                    disabled={locked}
                    onClick={() => action('export', { ids: [c.id] })}
                  >
                    Xuất lỗi · Thử lại
                  </button>
                )}
              </div>
            ))}
            {current && (
              <button
                className="btn quiet"
                style={{ margin: '8px 12px' }}
                disabled={!!waiting || doc.duration < 1}
                onClick={add}
              >
                <Plus />
                Tự chọn đoạn
              </button>
            )}
          </div>
        </section>
        {!current ? (
          <div className="library-empty">
            <Scissors aria-hidden />
            <h2>{noSpeech ? 'Chưa có đoạn nào' : 'Không có đoạn phù hợp'}</h2>
            <p className="meta">
              {noSpeech
                ? 'Video này không có lời nói nên Studio không tự gợi ý được. Bạn vẫn có thể tự chọn đoạn.'
                : 'Thử chủ đề khác ở ô tìm đoạn, hoặc tự chọn đoạn.'}
            </p>
            <button className="btn-primary" disabled={!!waiting || doc.duration < 1} onClick={add}>
              Tự chọn đoạn
            </button>
          </div>
        ) : (
          <>
            <Cutter
              key={current.id + ':' + doc.source}
              data={doc}
              c={current}
              path={path}
              preview={preview}
              change={(fields) => edit(current, fields)}
            />
            <Settings
              current={current}
              source={doc.source}
              preview={preview}
              locked={locked}
              edit={edit}
              open={() => action('bench/' + current.id, {})}
            />
          </>
        )}
      </div>
    </main>
  )
}

function ExportNote({ job }: { job: Job }) {
  const clips = (job.result?.clips ?? {}) as Record<string, string>
  const keys = (job.result?.keys ?? {}) as Record<string, string>
  const ready = Object.keys(clips).filter((id) => clips[id] === 'ready')
  const failed = Object.keys(clips).length - ready.length
  const key = ready.length === 1 ? keys[ready[0]] : undefined
  return (
    <div className="work-note" role="status">
      {failed
        ? 'Đã xuất ' + ready.length + ' đoạn, ' + failed + ' đoạn lỗi.'
        : 'Đã xuất ' + ready.length + ' đoạn.'}
      {ready.length > 0 && (
        <button className="btn quiet" onClick={() => go('video', key ? { key } : undefined)}>
          Xem trong Kho video
        </button>
      )}
    </div>
  )
}
